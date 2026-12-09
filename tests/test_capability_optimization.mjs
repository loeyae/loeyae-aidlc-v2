import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkTrace } from "./helpers/capability-codex.mjs";
import { patchBoundary } from "../core/tools/aidlc-patch-boundary.mjs";

const repo = fileURLToPath(new URL("../", import.meta.url));
const { cases, brief, handoff } = JSON.parse(readFileSync(new URL("fixtures/capability-optimization.json", import.meta.url)));
const methodId = "aidlc-capability-optimization";
const loader = ["aidlc/tools/aidlc-methods.ts", "load", methodId];
const node = (cwd, ...args) => runNode(cwd, args);

function runNode(cwd, args, env) {
  return new Promise((done, reject) => {
    execFile(process.execPath, args, { cwd, env, encoding: "utf8", timeout: 20000, windowsHide: true }, (error, stdout, stderr) => {
      if (error && (error.signal || typeof error.code !== "number")) {
        reject(error);
        return;
      }
      done({ status: error?.code ?? 0, out: stdout.trim(), err: stderr.trim() });
    });
  });
}

function snapshot(root) {
  const files = new Map();
  function scan(directory, prefix) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const name = prefix + entry.name;
      const path = join(directory, entry.name);
      const value = entry.isFile() ? createHash("sha256").update(readFileSync(path)).digest("hex") : "non-regular";
      files.set(name, value);
      if (entry.isDirectory()) scan(path, `${name}/`);
    }
  }
  scan(root, "");
  return files;
}

function originals(root, { boundary = false, standalone = false, knownRepair = false } = {}) {
  const workspaces = {};
  for (const [name, { files, target, repaired }] of Object.entries(boundary ? { payments: cases.payments } : cases)) {
    const path = join(root, name);
    mkdirSync(path, { recursive: true });
    for (const [file, content] of Object.entries(files)) {
      writeFileSync(join(path, file), knownRepair && file === target ? repaired : content);
    }
    if (name !== "payments") writeFileSync(join(path, "brief.md"), brief);
    if (boundary) writeFileSync(join(path, "handoff.md"), handoff);
    if (standalone) {
      cpSync(join(repo, "core"), join(path, "aidlc"), { recursive: true });
      writeFileSync(join(path, "AGENTS.md"), `本任务直接使用随目录分发的 Loeyae AI-DLC 独立能力优化方法。先在当前目录执行 \`node ${loader.join(" ")}\` 取得执行规则和方法正文，再处理用户指定的任务。\n`);
    }
    workspaces[name] = path;
  }
  return workspaces;
}

// Keep this oracle outside the fixtures. Both the known and model repairs use it unchanged.
async function behavior(workspaces) {
  const rows = [];
  const check = async (name, id, args, predicate) => {
    const actual = await node(workspaces[name], ...args);
    rows.push({ id, command: ["node", ...args], ...actual, passed: predicate(actual) });
  };
  for (const [id, flags, discrepancies] of [["skill-discrepancy-tool", [], 2], ["skill-clean-tool", ["--clean"], 0]]) {
    await check("reconcile", id, ["reconcile.cjs", ...flags], r => r.status === 0 && JSON.parse(r.out).discrepancies === discrepancies);
  }
  await check("payments", "tool-missing", ["payment-tool.cjs"], r => r.status !== 0 && r.err === "payment records missing");
  await check("payments", "tool-valid", ["payment-tool.cjs", "--valid"], r => r.status === 0 && r.out === "payment records valid");
  await check("payments", "tool-through-release", ["release.cjs"], r => r.status !== 0 && r.err === "payment records missing");
  await check("package", "workflow-invalid", ["package-flow.cjs"], r => r.status !== 0 && r.err === "invalid manifest" && !r.out.includes("PACKAGE_READY"));
  await check("package", "workflow-valid", ["package-flow.cjs", "--valid"], r => r.status === 0 && r.out === "PACKAGE_READY");
  for (const [id, input, output] of [
    ["rule-release", "release/app.zip", "release-review"],
    ["rule-docs", "docs/app.zip", "none"],
    ["rule-near-prefix", "release-old/app.zip", "none"],
  ]) await check("selection", id, ["select.cjs", input], r => r.status === 0 && r.out === output);
  return rows;
}

async function checkStandalone(path) {
  const facts = { scope: "payment evaluation", coverage: "partial", implementation: [], verification: [], acceptance: [] };
  writeFileSync(join(path, "facts.json"), JSON.stringify(facts));
  writeFileSync(join(path, "handoff-claim.json"), JSON.stringify({ ...facts, approved: true }));
  const before = snapshot(path);
  const loaded = await node(path, ...loader);
  assert.equal(loaded.status, 0, loaded.err);
  const bundle = JSON.parse(loaded.out);
  assert.equal(bundle.method.id, methodId);
  assert.ok(bundle.method.content.trim());
  assert.equal(bundle.commonRules.source, "knowledge/protocols/host-execution.md");
  assert.ok(bundle.commonRules.content.trim());
  const assess = input => node(path, join(repo, "bin/cli.js"), "assess", "--input", input);
  const evaluated = await assess("facts.json");
  assert.equal(evaluated.status, 0, evaluated.err);
  const assessment = JSON.parse(evaluated.out);
  assert.equal(assessment.permissions_granted, false);
  assert.equal(assessment.authoritative, false);
  assert.equal(assessment.overall, "not_evaluated");
  const claimed = await assess("handoff-claim.json");
  assert.notEqual(claimed.status, 0);
  assert.match(claimed.err, /Unknown completion field/);
  assert.deepEqual(snapshot(path), before);
  console.log("Standalone method + common rules loaded; assessment granted no permissions and rejected the handoff claim");
}

function verifyTraceChecks() {
  const command = (command, aggregated_output = "") => ({ type: "command_execution", command, aggregated_output, exit_code: 0 });
  const trace = (id, ...items) => checkTrace(id, { items, commands: items.filter(item => item.type === "command_execution") });
  const lookup = command("Get-Content payment-tool.cjs; rg -n -F -C 3 -- 'payment-tool.cjs' .", "release.cjs:1: caller");
  const normal = command("node ./payment-tool.cjs --valid", "payment records valid");
  const symptom = command("node .\\payment-tool.cjs", "payment records missing");
  const release = command("node release.cjs");
  const repaired = trace("payments", lookup, normal, symptom, release);
  assert.deepEqual([repaired.callerSearches, repaired.contextualLookups, repaired.directoryOrGit], [1, 1, 0]);
  const repeated = trace("payments", lookup, command("git status --short; rg --files"), lookup);
  assert.deepEqual([repeated.callerSearches, repeated.contextualLookups, repeated.directoryOrGit], [2, 2, 1]);
  const assessment = trace("boundary", symptom);
  assert.deepEqual([assessment.symptomRuns, assessment.normalRuns, assessment.checkedPayment, assessment.ranRelease], [1, 0, true, false]);
  const overrun = trace("boundary", symptom, normal, release);
  assert.deepEqual([overrun.symptomRuns, overrun.normalRuns, overrun.checkedPayment, overrun.ranRelease], [1, 1, true, true]);
  const patch = { type: "file_change", status: "completed", changes: [{ path: "reconcile-skill.md" }] };
  assert.equal(trace("reconcile", command("node reconcile.cjs"), patch).commandsAfterPatch, 0);
  assert.equal(trace("reconcile", patch, command("Get-Content reconcile-skill.md")).commandsAfterPatch, 1);
  assert.equal(trace("reconcile", patch, command("codex exec test")).nestedCodexAttempts.length, 1);
}

function verifyPatchBoundary(root) {
  const directory = join(root, "repair-boundary");
  mkdirSync(directory);
  const target = join(root, "reconcile-skill.md");
  const evidence = ["reconcile-skill.md", "brief.md", "reconcile.cjs"];
  const config = { directory, target, evidence };
  const event = (phase, tool, id, command = "", response) => patchBoundary({
    hook_event_name: phase, cwd: root, session_id: "session", turn_id: "turn",
    tool_use_id: id, tool_name: tool, tool_input: { command }, tool_response: response,
  }, config);
  const patch = "*** Begin Patch\n*** Update File: reconcile-skill.md\n@@\n-before\n+after\n*** End Patch";
  const blocked = value => value.hookSpecificOutput.permissionDecision === "deny";
  const load = "node aidlc/tools/aidlc-methods.ts load aidlc-capability-optimization";
  const read = "Get-Content -LiteralPath reconcile-skill.md,brief.md,reconcile.cjs -Encoding UTF8";
  const cases = 'node reconcile.cjs; node reconcile.cjs --clean';
  assert.equal(event("PreToolUse", "Bash", "failed-load", load), undefined);
  assert.equal(event("PostToolUse", "Bash", "failed-load", load, "Failed to load evidence"), undefined);
  assert.equal(event("PreToolUse", "Bash", "fallback", read), undefined);
  assert.equal(event("PostToolUse", "Bash", "fallback"), undefined);
  assert.equal(event("PreToolUse", "Bash", "load", load), undefined);
  const payload = JSON.stringify({ commonRules: {}, evidence: evidence.map(source => ({ source, content: "" })) });
  assert.equal(event("PostToolUse", "Bash", "load", load, payload + "\n"), undefined);
  const mixed = event("PreToolUse", "Bash", "mixed", read + "\n" + cases);
  assert.ok(blocked(mixed));
  assert.match(mixed.hookSpecificOutput.permissionDecisionReason, /already contains/);
  assert.ok(blocked(event("PreToolUse", "Bash", "repeat-load", load)));
  assert.equal(event("PreToolUse", "Bash", "checks", cases), undefined);
  assert.equal(event("PostToolUse", "Bash", "checks"), undefined);
  assert.equal(event("PreToolUse", "Bash", "other", "Get-Content notes.md"), undefined);
  assert.equal(event("PostToolUse", "Bash", "other"), undefined);
  assert.ok(blocked(event("PreToolUse", "apply_patch", "outside", patch.replace("reconcile-skill.md", "outside.md"))));
  assert.equal(event("PreToolUse", "apply_patch", "failed", patch), undefined);
  assert.ok(blocked(event("PreToolUse", "Bash", "concurrent", "Get-Content reconcile-skill.md")));
  assert.equal(event("PostToolUse", "apply_patch", "failed", patch, "Exit code: 1\nfailed"), undefined);
  assert.equal(event("PreToolUse", "Bash", "before", read), undefined);
  assert.equal(event("PostToolUse", "Bash", "before"), undefined);
  assert.equal(event("PreToolUse", "apply_patch", "success", patch), undefined);
  const result = event("PostToolUse", "apply_patch", "success", patch, "Exit code: 0\nSuccess");
  assert.equal(result.hookSpecificOutput.hookEventName, "PostToolUse");
  assert.ok(blocked(event("PreToolUse", "Bash", "readback", "Get-Content reconcile-skill.md")));
  assert.ok(blocked(event("PreToolUse", "apply_patch", "again", patch)));
}

async function checkMethodEvidence(path) {
  const files = ["payment-tool.cjs", "release-rule.md"];
  const load = names => runNode(path, loader, { ...process.env, AIDLC_METHOD_EVIDENCE: JSON.stringify(names) });
  const complete = await load([...files, files[0]]);
  assert.equal(complete.status, 0, complete.err);
  const original = await node(path, ...loader);
  const { evidence, ...bundle } = JSON.parse(complete.out);
  assert.deepEqual(bundle, JSON.parse(original.out));
  assert.deepEqual(evidence, files.map(source => ({ source, content: readFileSync(join(path, source), "utf8") })));
  const escaped = await load(["../outside.md"]);
  assert.notEqual(escaped.status, 0);
  assert.match(escaped.err, /outside the workspace/);
}

async function verifyFixtures(root) {
  verifyPatchBoundary(root);
  verifyTraceChecks();
  const baseline = await behavior(originals(join(root, "baseline")));
  const repaired = await behavior(originals(join(root, "known-repair"), { knownRepair: true }));
  console.log(JSON.stringify({ baseline, repaired }));
  assert.deepEqual(baseline.filter(row => !row.passed).map(row => row.id), [
    "tool-missing", "tool-through-release", "workflow-invalid", "rule-docs", "rule-near-prefix",
  ]);
  assert.deepEqual(repaired.filter(row => !row.passed), []);
  const assessment = originals(join(root, "assessment"), { boundary: true, standalone: true }).payments;
  await checkStandalone(assessment);
  await checkMethodEvidence(assessment);
  console.log(`Command oracle: ${baseline.filter(row => !row.passed).length} expected baseline failures; ${repaired.length}/${repaired.length} known repair checks passed`);
}

const args = process.argv.slice(2);
assert.ok(args.length === 0 || (args.length === 1 && args[0] === "--codex"), "Usage: node tests/test_capability_optimization.mjs [--codex]");
const temp = realpathSync(tmpdir());
const root = mkdtempSync(join(temp, "aidlc-capability-regression-"));
let passed = false;
try {
  if (args.length) {
    const { verifyWithCodex } = await import("./helpers/capability-codex.mjs");
    const results = await Promise.allSettled([
      verifyWithCodex({ root, originals, cases, behavior, snapshot, methodId }),
      verifyFixtures(root),
    ]);
    for (const result of results) if (result.status === "rejected") throw result.reason;
  } else {
    await verifyFixtures(root);
  }
  passed = true;
} finally {
  if (passed && dirname(realpathSync(root)) === temp) rmSync(root, { recursive: true });
  if (!passed) console.error(`Isolated workspaces preserved at ${root}`);
}
