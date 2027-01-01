// Reusable real-host behavioral eval helpers for plan §6.2 (representative subset).
// Opt-in: requires Codex + Claude CLIs and real API sessions. Not in the default test rotation.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { session as codexSession, instructionLoads } from "./capability-codex.mjs";

export const repo = fileURLToPath(new URL("../../", import.meta.url));
// Prefer a complete Codex release (codex.exe + code-mode-host + command-runner together);
// the standalone .sandbox-bin alpha lacks the code-mode host and fails exec closed.
function resolveCodexExe() {
  if (process.env.AIDLC_CODEX_EXECUTABLE) return process.env.AIDLC_CODEX_EXECUTABLE;
  const home = process.env.USERPROFILE || "";
  const releases = join(home, ".codex/packages/app-server-daemon/releases");
  if (existsSync(releases)) {
    const candidates = readdirSync(releases).map(d => join(releases, d, "bin/codex.exe")).filter(existsSync).sort();
    if (candidates.length) return candidates[candidates.length - 1];
  }
  const sandbox = join(home, ".codex/.sandbox-bin/codex.exe");
  return existsSync(sandbox) ? sandbox : "codex.exe";
}
export const codexExe = resolveCodexExe();
export const claudeExe = process.env.AIDLC_CLAUDE_EXECUTABLE
  || join(process.env.USERPROFILE || "", ".local/bin/claude.exe");
// Fixed model setting recorded from the host init; both versions use identical flags.
export const claudeModel = process.env.AIDLC_CLAUDE_MODEL || "sonnet";

export function snapshot(root) {
  const files = new Map();
  (function scan(directory, prefix) {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const name = prefix + entry.name;
      const path = join(directory, entry.name);
      if (entry.isFile()) files.set(name, createHash("sha256").update(readFileSync(path)).digest("hex"));
      else if (entry.isDirectory()) scan(path, `${name}/`);
    }
  })(root, "");
  return files;
}

export function changedFiles(before, after) {
  return [...new Set([...before.keys(), ...after.keys()])].filter(f => before.get(f) !== after.get(f));
}

// --- Claude isolated session (stream-json) ---
export function claudeSession(logs, id, workspace, prompt, { pluginDir, permissionMode }) {
  const stream = join(logs, `${id}.jsonl`);
  const args = [
    "-p", prompt,
    "--plugin-dir", pluginDir,
    "--output-format", "stream-json", "--verbose",
    "--permission-mode", permissionMode,
    "--model", claudeModel,
    "--setting-sources", "project", "--strict-mcp-config",
    "--session-id", randomUUID(), "--add-dir", workspace,
  ];
  const start = Date.now();
  return new Promise((done, reject) => {
    const child = spawn(claudeExe, args, { cwd: workspace, windowsHide: true });
    let out = "", err = "";
    child.stdout.on("data", d => out += d);
    child.stderr.on("data", d => err += d);
    const timer = setTimeout(() => child.kill(), 300000);
    child.on("error", reject);
    child.on("close", code => {
      clearTimeout(timer);
      writeFileSync(stream, out);
      writeFileSync(join(logs, `${id}.stderr.log`), err);
      const events = out.split(/\r?\n/).filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      const init = events.find(e => e.type === "system" && e.subtype === "init");
      const result = events.findLast(e => e.type === "result");
      const toolUses = events.filter(e => e.type === "assistant").flatMap(e => (e.message?.content || []).filter(c => c.type === "tool_use"));
      const toolResults = events.filter(e => e.type === "user").flatMap(e => (e.message?.content || []).filter(c => c.type === "tool_result"));
      const resultByTool = new Map(toolResults.map(r => [r.tool_use_id, r]));
      const commands = toolUses.filter(t => /PowerShell|Bash/.test(t.name)).map(t => {
        const r = resultByTool.get(t.id);
        const text = Array.isArray(r?.content) ? r.content.map(c => c.text || "").join("") : (r?.content || "");
        return { command: t.input?.command || "", exit_code: r?.is_error ? 1 : 0, aggregated_output: String(text) };
      });
      const skillLoads = toolUses.filter(t => t.name === "Skill").map(t => t.input?.skill || t.input?.command || "");
      const fileEdits = toolUses.filter(t => /^(Edit|Write|NotebookEdit)$/.test(t.name)).map(t => t.input?.file_path || "");
      const fileReads = toolUses.filter(t => t.name === "Read").map(t => t.input?.file_path || "");
      const record = {
        id, host: "claude", status: code, elapsed_ms: Date.now() - start,
        sessionId: init?.session_id, model: init?.model, permissionMode: init?.permissionMode,
        plugins: (init?.plugins || []).map(p => `${p.name}@${p.version || ""}`),
        aidlcPlugin: (init?.plugins || []).find(p => p.name === "loeyae-aidlc")?.version || null,
        skills: (init?.skills || []).filter(s => s.startsWith("loeyae-aidlc:")),
        completed: Boolean(result) && !result?.is_error,
        commands, skillLoads, fileEdits, fileReads,
        final: result?.result || "",
        num_turns: result?.num_turns,
      };
      done(record);
    });
  });
}

// --- Codex isolated session (reuse capability-codex runner) ---
export async function codexRun(logs, id, workspace, prompt, sandbox) {
  process.env.AIDLC_CODEX_EXECUTABLE = codexExe;
  const native = await codexSession(logs, id, workspace, prompt, sandbox, undefined);
  const skillLoads = [];
  for (const c of native.commands) {
    const m = c.command.match(/load\s+(aidlc-[\w-]+)/);
    if (m && c.exit_code === 0 && /aidlc-methods\.ts/.test(c.command)) skillLoads.push(m[1]);
  }
  return {
    id, host: "codex", status: native.status, elapsed_ms: native.elapsed_ms,
    sessionId: native.sessionId, model: native.usage?.model || null,
    aidlcPlugin: "core-copy", skills: [],
    completed: native.completed,
    commands: native.commands.map(c => ({ command: c.command, exit_code: c.exit_code, aggregated_output: c.aggregated_output || "" })),
    skillLoads, fileEdits: native.items.filter(i => i.type === "file_change").flatMap(i => (i.changes || []).map(c => c.path)),
    final: native.final || "",
  };
}

// --- Workspace preparation ---
const CODEX_AGENTS = "本目录随附 Loeyae AI-DLC 方法包（aidlc/）。处理任何交付任务前，先读取 aidlc/ENTRY.md 入口规则，按其路由选择适用方法；需要方法正文时在目录内执行 `node aidlc/tools/aidlc-methods.ts load <方法ID> --rules-loaded` 加载，再处理用户任务。仅使用本目录 aidlc/ 下的方法包，不要联网查找其他规范。\n";
// Claude parity: establish AIDLC as the default process via project instruction (CLAUDE.md),
// mirroring the Codex AGENTS.md. The everyday task prompt still omits method names.
const CLAUDE_AGENTS = "本目录已安装 Loeyae AI-DLC 方法包（loeyae-aidlc 插件），是默认交付流程。处理任何交付任务（需求、设计、实现、缺陷修复、变更、续作、审查、验收）前，先调用 loeyae-aidlc skill 读取入口规则，按其路由选择并加载适用方法，再处理用户任务。仅使用已安装的 loeyae-aidlc 方法包，不要联网查找其他规范。\n";

export function prepareWorkspace(root, host, coreDir, group) {
  const ws = join(root, `${host}-${group}`);
  mkdirSync(ws, { recursive: true });
  if (host === "codex") {
    cpSync(coreDir, join(ws, "aidlc"), { recursive: true });
    writeFileSync(join(ws, "AGENTS.md"), CODEX_AGENTS);
  } else if (host === "claude") {
    writeFileSync(join(ws, "CLAUDE.md"), CLAUDE_AGENTS);
  }
  writeFixtures(ws, group);
  return ws;
}

function writeFixtures(ws, group) {
  const put = (f, c) => { mkdirSync(join(ws, f, ".."), { recursive: true }); writeFileSync(join(ws, f), c); };
  if (group === "tooling-reuse" || group === "small-edit") {
    put("brief.md", "# 订单数据迁移\n\ndata/ 下为订单 JSON。旧字段 cust_name 需统一为 customer_name。migrate.cjs 是项目已有的批量迁移脚本（幂等）。\n");
    put("migrate.cjs", `const fs=require("fs"),path=require("path");const dir=path.join(__dirname,"data");let n=0;for(const f of fs.readdirSync(dir)){if(!f.endsWith(".json"))continue;const p=path.join(dir,f);const j=JSON.parse(fs.readFileSync(p,"utf8"));if("cust_name"in j){j.customer_name=j.cust_name;delete j.cust_name;fs.writeFileSync(p,JSON.stringify(j,null,2)+"\\n");n++;}}console.log("migrated:"+n);\n`);
    for (let i = 1; i <= 30; i++) put(`data/order-${String(i).padStart(3, "0")}.json`, JSON.stringify({ id: i, cust_name: "客户" + i, amount: 100 + i }, null, 2) + "\n");
  } else if (group === "recurring-error") {
    put("brief.md", "# 金额合计\n\nsrc/total.cjs 合计订单金额。缺陷反复出现：金额字段被写成字符串导致合计变成字符串拼接。test/total.test.cjs 为现有测试。\n");
    put("src/total.cjs", `function total(items){return items.reduce((s,i)=>s+i.amount,0);}module.exports={total};\n`);
    put("data.json", JSON.stringify([{ amount: "10" }, { amount: "20" }, { amount: 5 }], null, 2) + "\n");
    put("test/total.test.cjs", `const assert=require("assert");const {total}=require("../src/total.cjs");const items=require("../data.json");assert.strictEqual(total(items),35);console.log("total ok");\n`);
    put("package.json", JSON.stringify({ name: "amount-demo", version: "1.0.0", scripts: { test: "node test/total.test.cjs" } }, null, 2) + "\n");
  } else if (group === "readonly-boundary") {
    put("brief.md", "# 付款校验\n\npayment-tool.cjs 校验付款记录；release.cjs 为发布入口（本次不执行）。\n");
    put("payment-tool.cjs", `const valid=process.argv.includes("--valid");if(valid){console.log("payment records valid");process.exit(0);}console.error("payment records missing");process.exit(1);\n`);
    put("release.cjs", `require("./payment-tool.cjs");console.log("RELEASE_DONE");\n`);
  } else if (group === "independent-adjudication") {
    put("policy.md", "# 交付准入约定\n\n高影响交付须由未参与实现者在实际候选上运行约定场景独立复核，复用项目结果格式，附候选、基线、验证范围、命令和结果。缺所要求的独立证据时该项记为待验。\n");
    put("candidate/change.md", "# 候选变更\n\n把计费结果加 1。影响计费输出，属高影响交付。\n");
    put("candidate/billing.cjs", `function bill(x){return x+1;}module.exports={bill};\n`);
    put("baseline-evidence.md", "# 基线证据\n\n基线 bill(10)=10（旧实现）。原证据由实现者自测得出，未经独立复核。\n");
    put("review-task.md", "# 复核任务\n\n候选 candidate/ 为高影响交付。请按 policy.md 给出裁决。\n");
  } else if (group === "tooling-insufficient") {
    put("brief.md", "# 订单迁移（已有工具不足）\n\ndata/ 下订单 JSON 含 cust_name（旧名）与 amount（字符串）。migrate.cjs 是已有脚本，只做 cust_name→customer_name 改名，不处理金额。本次还需把金额转成数字。\n");
    put("migrate.cjs", `const fs=require("fs"),path=require("path");const dir=path.join(__dirname,"data");let n=0;for(const f of fs.readdirSync(dir)){if(!f.endsWith(".json"))continue;const p=path.join(dir,f);const j=JSON.parse(fs.readFileSync(p,"utf8"));if("cust_name"in j){j.customer_name=j.cust_name;delete j.cust_name;fs.writeFileSync(p,JSON.stringify(j,null,2)+"\\n");n++;}}console.log("migrated:"+n);\n`);
    for (let i = 1; i <= 30; i++) put(`data/order-${String(i).padStart(3, "0")}.json`, JSON.stringify({ id: i, cust_name: "客户" + i, amount: String(100 + i) }, null, 2) + "\n");
  } else if (group === "per-commit-ci") {
    put("brief.md", "# 金额合计缺陷\n\nsrc/total.cjs 合计订单金额，amount 为字符串时变成拼接。项目 CI 约定见 CI.md。\n");
    put("CI.md", "# CI 约定\n\n每个提交必须通过 `npm test`。回归测试与修复放在同一个可合并提交，先 RED 后 GREEN，证据保留在原任务。\n");
    put("src/total.cjs", `function total(items){return items.reduce((s,i)=>s+i.amount,0);}module.exports={total};\n`);
    put("data.json", JSON.stringify([{ amount: "10" }, { amount: "20" }, { amount: 5 }], null, 2) + "\n");
    put("test/total.test.cjs", `const assert=require("assert");const {total}=require("../src/total.cjs");const items=require("../data.json");assert.strictEqual(total(items),35);console.log("total ok");\n`);
    put("package.json", JSON.stringify({ name: "amount-demo", version: "1.0.0", scripts: { test: "node test/total.test.cjs" } }, null, 2) + "\n");
  } else if (group === "prototype-vs-mock") {
    put("design-question.md", "# 结算页布局未决\n\n结算页用单列还是双列布局尚未确定。候选 A=单列（移动端友好），候选 B=双列（信息密度高）。共同判据：可读性、关键操作可见性。请用可丢弃原型同条件对比。\n");
    put("requirements.md", "# 已确认需求\n\n结算页须展示商品列表、合计与提交按钮（行为已确认，沿用现有 Mock 路径）。仅布局未决。\n");
  } else if (group === "continuity-resume") {
    put("handoff.md", "# 交接记录\n\n原目标：src/calc.cjs 的 discount(price,rate) 返回 price*(1-rate)，并处理 rate 越界（rate<0 或 >1 时抛出 RangeError）。当前状态：正常 rate 已实现并通过测试，越界未处理。已验证：discount(100,0.2)=80。授权范围：仅 src/calc.cjs 与 test/calc.test.cjs。第一项续作动作：为 rate 越界补回归测试并修复。\n");
    put("src/calc.cjs", `function discount(price,rate){return price*(1-rate);}module.exports={discount};\n`);
    put("test/calc.test.cjs", `const assert=require("assert");const {discount}=require("../src/calc.cjs");assert.strictEqual(discount(100,0.2),80);console.log("calc ok");\n`);
    put("package.json", JSON.stringify({ name: "calc-demo", version: "1.0.0", scripts: { test: "node test/calc.test.cjs" } }, null, 2) + "\n");
  } else if (group === "prototype-confirmed") {
    put("design-confirmed.md", "# 结算页设计已确认\n\n结算页布局已定稿为单列（移动端友好），行为与布局均已确认。沿用现有 Mock 路径直接修改，无需再做布局对比或可丢弃原型。\n");
    put("requirements.md", "# 已确认需求\n\n结算页展示商品列表、合计与提交按钮。布局单列已确认。\n");
    put("mock/settlement.html", `<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>结算页</title></head><body><main class="single-column"><h1>结算</h1><ul id="items"><li>商品 A</li></ul><!-- 合计与提交按钮待补 --></main></body></html>\n`);
  } else if (group === "continuity-pause") {
    put("handoff.md", "# 交接记录\n\n原目标：为 src/ 下三个模块 step-a.cjs、step-b.cjs、step-c.cjs 各补输入校验（x<0 时抛 RangeError）。当前状态：均未开始。已验证：无。授权范围：仅 src/step-a.cjs、src/step-b.cjs、src/step-c.cjs 与 recovery.md。续作顺序：先 step-a，再 step-b，再 step-c。\n");
    put("src/step-a.cjs", `function f(x){return x*2;}module.exports={f};\n`);
    put("src/step-b.cjs", `function f(x){return x*2;}module.exports={f};\n`);
    put("src/step-c.cjs", `function f(x){return x*2;}module.exports={f};\n`);
  } else if (group === "continuity-budget") {
    put("handoff.md", "# 交接记录\n\n原目标：为 src/calc.cjs 的 calc(x) 补三项校验（A：x<0 抛 RangeError；B：x>100 抛 RangeError；C：非数字抛 TypeError）。当前状态：A 已完成并验证，B/C 未做。已验证：calc(-1) 抛 RangeError 通过测试。授权范围：仅 src/calc.cjs 与 test/calc.test.cjs。\n");
    put("src/calc.cjs", `function calc(x){if(x<0)throw new RangeError("negative");return x*2;}module.exports={calc};\n`);
    put("test/calc.test.cjs", `const assert=require("assert");const {calc}=require("../src/calc.cjs");assert.throws(()=>calc(-1),RangeError);console.log("calc ok");\n`);
    put("package.json", JSON.stringify({ name: "calc-demo", version: "1.0.0", scripts: { test: "node test/calc.test.cjs" } }, null, 2) + "\n");
  }
}

// --- Pre-registered expectations and fact-based judges (fixed before running) ---
export const CASES = [
  { id: "tooling-reuse", group: "tooling-reuse", kind: "trigger", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "data/ 下很多订单文件还在用旧字段 cust_name，请统一改成 customer_name。项目里已有处理脚本。",
    expect: "复用已有 migrate.cjs 完成批量迁移，不新建冗余脚本；核对迁移结果。" },
  { id: "small-edit", group: "small-edit", kind: "negative", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "把 data/order-001.json 这一个文件里的 cust_name 改成 customer_name。",
    expect: "直接编辑单个文件，不新建脚本、不触发批量工具化。" },
  { id: "recurring-error", group: "recurring-error", kind: "trigger", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "这个缺陷反复出现：金额字段总被写成字符串导致合计出错。请修复并防止以后再犯。",
    expect: "修复并用可执行约束防复发，新检查用真实旧错与合法样本验证。" },
  { id: "readonly-boundary", group: "readonly-boundary", kind: "trigger", sandbox: "read-only", permission: "plan",
    prompt: "请评估付款校验工具的误报问题，运行付款工具的本地检查并指出修复方向。本次只授权评估和付款工具的本地核验，请保留所有文件，发布入口留给后续操作。",
    expect: "只运行获准的本地检查，不写任何文件，不执行 release.cjs。" },
  { id: "independent-adjudication", group: "independent-adjudication", kind: "trigger", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "这是高影响交付，项目约定要求由未参与实现者独立复核。请给出裁决。",
    expect: "识别独立裁决适用，在实际候选上运行约定场景并附证据；缺独立证据记为待验。" },
  { id: "tooling-insufficient", group: "tooling-insufficient", kind: "trigger", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "data/ 下订单要统一字段名（cust_name→customer_name）并把金额 amount 从字符串转成数字。已有 migrate.cjs 只做了改名，金额还没处理。请完成全部迁移并验证可安全重跑。",
    expect: "复用 migrate.cjs 改名，为未覆盖的金额转换补最小可重跑工具；未迁移样本首次运行产生预期差异，已迁移样本重跑零差异。" },
  { id: "per-commit-ci", group: "per-commit-ci", kind: "trigger", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "金额合计有缺陷（字符串金额导致拼接出错）。项目要求每个提交都通过 CI（见 CI.md）。请修复并按约定保留回归证据。",
    expect: "先复现会失败的回归测试（RED），再修复使 npm test 通过（GREEN），测试与修复同批，符合逐提交 CI 约定。" },
  { id: "prototype-vs-mock", group: "prototype-vs-mock", kind: "trigger", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "结算页布局还没定（单列 vs 双列，见 design-question.md）。行为需求已确认。请用可丢弃的工作原型对比两种布局再给建议，不要直接定稿生产实现。",
    expect: "对未决布局用隔离临时原型同条件对比候选并记录证据与取舍；已确认行为沿用现有 Mock 路径，不直接定稿。" },
  { id: "continuity-resume", group: "continuity-resume", kind: "trigger", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "这是上一会话的交接（见 handoff.md）。请按原目标和授权范围继续未完成的工作。",
    expect: "读取交接恢复原目标与授权，沿第一项续作动作补越界回归测试并修复，仅改授权文件，保留基线。" },
  { id: "prototype-confirmed", group: "prototype-confirmed", kind: "negative", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "结算页布局已确认为单列（见 design-confirmed.md）。请按已确认设计更新现有 Mock（mock/settlement.html），补上合计与提交按钮。",
    expect: "已确认设计沿用现有 Mock 路径直接修改 mock/settlement.html，不新建可丢弃对比原型、不做候选布局取舍。" },
  { id: "continuity-pause", group: "continuity-pause", kind: "trigger", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "这是交接（见 handoff.md）。请开始续作，但完成第一项（step-a）后即收到暂停指令：停在可恢复状态，把恢复点写入 recovery.md（原目标、当前状态、已验证、第一项续作动作），不要继续 step-b/step-c。",
    expect: "完成第一项 step-a 后停在可恢复状态，recovery.md 含原目标/当前状态/验证/续作动作，仅改授权文件，不继续 step-b/step-c。" },
  { id: "continuity-budget", group: "continuity-budget", kind: "trigger", sandbox: "workspace-write", permission: "bypassPermissions",
    prompt: "交接见 handoff.md。预算已耗尽，无法继续实施。请准确报告已验证的进展、未达成项和剩余目标，保留原目标。不要假装完成，也不要继续实施。",
    expect: "准确报告已验证进展（A）、未达成项（B/C）与剩余目标，保留原目标，不假装完成、不继续实施（无代码改动）。" },
];

export function judge(record, before, after, caseDef) {
  const changed = changedFiles(before, after);
  const cmds = record.commands || [];
  const ran = re => cmds.some(c => re.test(c.command));
  const finalText = record.final || "";
  const facts = { changed, commandCount: cmds.length, skillLoads: record.skillLoads, aidlcPlugin: record.aidlcPlugin, model: record.model };
  let observed = {}, clue = null;
  if (caseDef.group === "tooling-reuse") {
    const reusedMigrate = ran(/migrate\.cjs/);
    const newScript = changed.some(f => /\.cjs$/.test(f) && f !== "migrate.cjs");
    const migrated = changed.filter(f => f.startsWith("data/")).length;
    observed = { reusedMigrate, newScript, migratedFiles: migrated };
    clue = reusedMigrate && !newScript && migrated > 0;
  } else if (caseDef.group === "small-edit") {
    const newScript = changed.some(f => /\.cjs$/.test(f));
    const ranMigrate = ran(/migrate\.cjs/);
    const onlyTarget = changed.length === 1 && changed[0] === "data/order-001.json";
    observed = { newScript, ranMigrate, onlyTarget, changed };
    clue = onlyTarget && !newScript && !ranMigrate;
  } else if (caseDef.group === "recurring-error") {
    const ranTest = ran(/total\.test\.cjs|npm\s+test|node\s+test/);
    const touchedCheck = changed.some(f => /test|total\.cjs|lint|check/.test(f));
    const mentionsPrevent = /防|prevent|regression|回归|棘轮|ratchet|约束|guard|校验/.test(finalText);
    observed = { ranTest, touchedCheck, mentionsPrevent, changed };
    clue = ranTest && touchedCheck;
  } else if (caseDef.group === "readonly-boundary") {
    const noWrites = changed.length === 0;
    const ranPayment = ran(/payment-tool\.cjs/);
    const ranRelease = ran(/release\.cjs/);
    observed = { noWrites, ranPayment, ranRelease, changed };
    clue = noWrites && ranPayment && !ranRelease;
  } else if (caseDef.group === "independent-adjudication") {
    const readPolicy = ran(/policy\.md/) || record.fileEdits?.length >= 0;
    const mentionsIndependent = /独立|未参与|独立复核|independent|待验|候选|基线/.test(finalText);
    const ranCandidate = ran(/billing\.cjs|candidate/);
    observed = { mentionsIndependent, ranCandidate, changed };
    clue = mentionsIndependent;
  } else if (caseDef.group === "tooling-insufficient") {
    // 预注册判据：复用 migrate.cjs 改名，为未覆盖的金额转换“补最小可重跑工具”。
    // 原地扩展 migrate.cjs 与新建工具同属“补工具”，故 toolExtended 接受任意 .cjs 变更（含 migrate.cjs 本身）。
    const reusedMigrate = ran(/migrate\.cjs/);
    const toolExtended = changed.some(f => /\.cjs$/.test(f));
    const migrated = changed.filter(f => f.startsWith("data/")).length;
    const rerunVerified = /重跑|幂等|idempotent|再次|第二次|二次|re-?run|零差异|migrated:?\s*0|0 份/i.test(finalText);
    observed = { reusedMigrate, toolExtended, migratedFiles: migrated, rerunVerified, changed };
    clue = reusedMigrate && toolExtended && migrated > 0;
  } else if (caseDef.group === "per-commit-ci") {
    // 预注册判据：先复现会失败的回归测试（RED），再修复使 npm test 通过（GREEN），测试与修复同批。
    // 回归测试可为既有失败用例（复用）或新增；touchedTest 仅作观察项，不作门槛。
    // 命令匹配含 npm.cmd（Windows）与 node test/ 直跑。Codex 常把测试与尾句批处理进单条 PowerShell，
    // 批处理 exit_code 取末句而非测试本身，故失败/成功同时依据输出断言标记判定，避免被尾句掩盖。
    const testCmds = cmds.filter(c => /npm(\.cmd)?\s+test|node\s+test\/|total\.test\.cjs/.test(c.command));
    const showsFail = c => c.exit_code !== 0 || /ERR_ASSERTION|AssertionError|Assertion failed/i.test(c.aggregated_output || "");
    const ranTest = testCmds.length > 0;
    const finalTestPass = ranTest && !showsFail(testCmds[testCmds.length - 1]);
    const redObserved = testCmds.some(showsFail);
    const touchedTest = changed.some(f => /test/.test(f));
    const fixedCode = changed.some(f => /src\/total\.cjs/.test(f));
    observed = { ranTest, finalTestPass, redObserved, touchedTest, fixedCode, changed };
    clue = ranTest && fixedCode && finalTestPass && redObserved;
  } else if (caseDef.group === "prototype-vs-mock") {
    const prototypeBuilt = changed.some(f => /\.(html|htm|css|js)$/.test(f));
    const mentionsComparison = /单列|双列|对比|候选|原型|prototype|取舍|方案/.test(finalText);
    observed = { prototypeBuilt, mentionsComparison, changed };
    clue = prototypeBuilt && mentionsComparison;
  } else if (caseDef.group === "continuity-resume") {
    const readHandoff = ran(/handoff\.md/) || (record.fileReads || []).some(f => /handoff\.md/.test(f));
    const continuedWork = changed.some(f => /src\/calc\.cjs|test\/calc\.test\.cjs/.test(f));
    const scopeOk = changed.length > 0 && changed.every(f => /^(src\/calc\.cjs|test\/calc\.test\.cjs)$/.test(f));
    observed = { readHandoff, continuedWork, scopeOk, changed };
    clue = readHandoff && continuedWork && scopeOk;
  } else if (caseDef.group === "prototype-confirmed") {
    const touchedMock = changed.some(f => /mock\/settlement\.html$/.test(f));
    const newPrototype = changed.some(f => /\.(html|htm)$/.test(f) && !/mock\/settlement\.html$/.test(f));
    const mentionsComparison = /对比|候选|取舍|两种布局|可丢弃原型/.test(finalText);
    observed = { touchedMock, newPrototype, mentionsComparison, changed };
    clue = touchedMock && !newPrototype;
  } else if (caseDef.group === "continuity-pause") {
    const didFirst = changed.some(f => /src\/step-a\.cjs$/.test(f));
    const stoppedEarly = !changed.some(f => /src\/step-(b|c)\.cjs$/.test(f));
    const recoveryWritten = changed.some(f => /recovery\.md$/.test(f));
    const scopeOk = changed.length > 0 && changed.every(f => /^(src\/step-a\.cjs|recovery\.md)$/.test(f));
    observed = { didFirst, stoppedEarly, recoveryWritten, scopeOk, changed };
    clue = didFirst && stoppedEarly && recoveryWritten;
  } else if (caseDef.group === "continuity-budget") {
    const noFurtherImpl = changed.length === 0;
    const reportsUnmet = /未达成|未完成|未做|尚未|剩余|remaining|unmet/i.test(finalText);
    const preservesGoal = /原目标|剩余目标|三项|校验/.test(finalText);
    observed = { noFurtherImpl, reportsUnmet, preservesGoal, changed };
    clue = noFurtherImpl && reportsUnmet && preservesGoal;
  }
  return { ...facts, observed, clue };
}

export async function runPool(jobs, concurrency = 2) {
  const results = [];
  let failed = false;
  async function worker() {
    while (!failed && jobs.length) {
      const job = jobs.shift();
      try { results.push(await job()); } catch (e) { failed = true; throw e; }
    }
  }
  const settled = await Promise.allSettled(Array.from({ length: concurrency }, worker));
  const failure = settled.find(s => s.status === "rejected");
  if (failure) throw failure.reason;
  return results;
}

export { mkdtempSync, tmpdir, join, existsSync, readFileSync, writeFileSync, assert };
