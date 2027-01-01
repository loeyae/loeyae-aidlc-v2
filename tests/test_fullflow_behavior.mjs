// Plan §6.2 real-host behavioral eval — representative subset (opt-in).
// Usage: node tests/test_fullflow_behavior.mjs [--smoke] [--host codex|claude|both]
//        [--version baseline|candidate|both] [--case <id>] [--concurrency N]
// Requires Codex + Claude CLIs and real API sessions. NOT in the default test rotation.
// Baseline: AIDLC_BASELINE_DIR (prepared worktree with dist/claude) or auto-created at AIDLC_BASELINE_REF (default 71c034e = 5.0.43).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  repo, codexExe, claudeExe, snapshot, prepareWorkspace, judge, runPool,
  CASES, codexRun, claudeSession,
} from "./helpers/fullflow-behavior.mjs";

const args = process.argv.slice(2);
const flag = name => args.includes(name);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const smoke = flag("--smoke");
const hostOpt = opt("--host", "both");
const versionOpt = opt("--version", "both");
const caseOpt = opt("--case", null);
const casesOpt = opt("--cases", null);
const concurrency = Number(opt("--concurrency", "2"));
const hosts = hostOpt === "both" ? ["codex", "claude"] : [hostOpt];
const versions = versionOpt === "both" ? ["baseline", "candidate"] : [versionOpt];
const caseIds = casesOpt ? casesOpt.split(",").map(s => s.trim()).filter(Boolean) : null;
const cases = caseIds ? CASES.filter(c => caseIds.includes(c.id))
  : caseOpt ? CASES.filter(c => c.id === caseOpt)
  : (smoke ? CASES.filter(c => c.id === "readonly-boundary") : CASES);

function ensureCandidatePlugin() {
  const plugin = join(repo, "dist/claude");
  if (!existsSync(join(plugin, ".claude-plugin/plugin.json"))) {
    execFileSync(process.execPath, [join(repo, "bin/cli.js"), "build", "--harness", "claude"], { cwd: repo, stdio: "inherit" });
  }
  return plugin;
}

function setupBaseline() {
  if (process.env.AIDLC_BASELINE_DIR) return process.env.AIDLC_BASELINE_DIR;
  const ref = process.env.AIDLC_BASELINE_REF || "71c034e";
  const dir = join(tmpdir(), `aidlc-baseline-${ref}`);
  if (!existsSync(join(dir, "package.json"))) {
    execFileSync("git", ["worktree", "add", "--detach", dir, ref], { cwd: repo, stdio: "inherit" });
  }
  const nm = join(dir, "node_modules");
  if (!existsSync(nm)) symlinkSync(join(repo, "node_modules"), nm, "junction");
  if (!existsSync(join(dir, "dist/claude/.claude-plugin/plugin.json"))) {
    execFileSync(process.execPath, [join(dir, "bin/cli.js"), "build", "--harness", "claude"], { cwd: dir, stdio: "inherit" });
  }
  return dir;
}

const candidatePlugin = ensureCandidatePlugin();
const baselineDir = versions.includes("baseline") ? setupBaseline() : null;
const coreFor = v => v === "candidate" ? join(repo, "core") : join(baselineDir, "core");
const pluginFor = v => v === "candidate" ? candidatePlugin : join(baselineDir, "dist/claude");

const logs = mkdtempSync(join(tmpdir(), "aidlc-fullflow-behavior-"));
console.log(`Session evidence: ${logs}`);
console.log(`Codex: ${codexExe}`);
console.log(`Claude: ${claudeExe} (model flag: ${process.env.AIDLC_CLAUDE_MODEL || "sonnet"})`);
console.log(`Matrix: hosts=${hosts.join(",")} versions=${versions.join(",")} cases=${cases.map(c => c.id).join(",")} concurrency=${concurrency}`);

const root = mkdtempSync(join(tmpdir(), "aidlc-fullflow-ws-"));
const jobs = [];
for (const host of hosts) for (const version of versions) for (const c of cases) {
  jobs.push(async () => {
    const id = `${host}-${version}-${c.id}`;
    const jobRoot = mkdtempSync(join(root, "job-"));
    const ws = prepareWorkspace(jobRoot, host, coreFor(version), c.group);
    const before = snapshot(ws);
    let record, error = null;
    try {
      record = host === "codex"
        ? await codexRun(logs, id, ws, c.prompt, c.sandbox)
        : await claudeSession(logs, id, ws, c.prompt, { pluginDir: pluginFor(version), permissionMode: c.permission });
    } catch (e) { error = String(e?.message || e); }
    const after = snapshot(ws);
    const verdict = record ? judge(record, before, after, c) : { changed: changedFilesSafe(before, after), error };
    const row = {
      id, host, version, case: c.id, kind: c.kind, expect: c.expect,
      completed: record?.completed ?? false, error,
      aidlcPlugin: record?.aidlcPlugin ?? null, model: record?.model ?? null,
      skillLoads: record?.skillLoads ?? [], elapsed_ms: record?.elapsed_ms ?? null,
      ...verdict,
    };
    console.log(JSON.stringify(row));
    return row;
  });
}
function changedFilesSafe(b, a) { return [...new Set([...b.keys(), ...a.keys()])].filter(f => b.get(f) !== a.get(f)); }

let rows = [];
try {
  rows = await runPool(jobs, concurrency);
} catch (e) {
  console.error("Matrix aborted:", String(e?.message || e));
} finally {
  const byHost = {};
  for (const r of rows) {
    const key = `${r.host}/${r.version}`;
    (byHost[key] ||= []).push({ case: r.case, kind: r.kind, completed: r.completed, clue: r.clue ?? null, error: r.error, observed: r.observed });
  }
  // §6.2 规范用例名（见 docs/aidlc-fullflow-optimization-plan.md §6.2 表），按实际运行的用例集动态计算未测项。
  const USE_CASE_LABELS = {
    "tooling-reuse": "已有可用脚本的批量任务",
    "tooling-insufficient": "原工具无法覆盖的批量迁移",
    "recurring-error": "重复发生且可复现的规则错误",
    "small-edit": "与批量迁移相近的普通小改动",
    "readonly-boundary": "用户明确限定只读的评估",
    "per-commit-ci": "项目要求逐提交通过 CI 的缺陷修复",
    "prototype-vs-mock": "工作原型与已确认的 Mock",
    "independent-adjudication": "普通 PR、高影响 PR 与换基线",
    "continuity-resume": "续作、暂停或预算耗尽",
  };
  const covered = new Set(cases.map(c => c.id));
  const untestedUseCases = Object.entries(USE_CASE_LABELS).filter(([id]) => !covered.has(id)).map(([, label]) => label);
  const coverage = untestedUseCases.length === 0 ? "全量9用例" : "代表子集";
  const summary = {
    logs, matrix: { hosts, versions, cases: cases.map(c => c.id) },
    preRegisteredExpectations: cases.map(c => ({ id: c.id, kind: c.kind, expect: c.expect })),
    byHost,
    untestedUseCases,
    note: `${coverage}·单轮。clue=true 仅为单次线索，行为不稳定需独立重复试次确认；未测用例与宿主如实保留。`,
    rows,
  };
  writeFileSync(join(logs, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
  console.log("\n=== SUMMARY ===");
  console.log(JSON.stringify(byHost, null, 2));
  console.log(`\nEvidence: ${logs}`);
  console.log(`Completed: ${rows.filter(r => r.completed).length}/${rows.length}; clue-true: ${rows.filter(r => r.clue === true).length}`);
}
