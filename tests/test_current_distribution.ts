import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { adaptClaudeSkill, applyEntryOptions } from "../core/tools/aidlc-entry.js";
const root=process.cwd();
const walk=(dir:string):string[]=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
const sourceEntry=fs.readFileSync("core/ENTRY.md","utf8");
const sourceRules=fs.readFileSync("core/knowledge/protocols/host-execution.md","utf8").trim().replace(/^# /gm,"## ");
const resolveLinks=(text:string,from:string)=>text.replace(/\]\(([^)]+)\)/g,(link,target:string)=>/^(?:[a-z][a-z\d+.-]*:|#)/i.test(target)?link:`](${path.resolve(from,target)})`);
const slug=(heading:string)=>heading.toLowerCase().replace(/[^\p{L}\p{N}_\s-]/gu,"").replace(/\s/g,"-");

function checkEntryProtocolCommands(entry: string, rendered: string, name: string) {
 assert(Buffer.byteLength(rendered.trimEnd()) < 2400, name + ": the formal entry must stay below 2,400 B");
 const methodReuse = rendered.indexOf("已读方法正文直接复用");
 const methodLoader = Math.max(rendered.indexOf("aidlc-methods.ts"), rendered.indexOf("aidlc.mjs\" methods load"));
 assert(methodReuse >= 0 && methodReuse < methodLoader, "body reuse must precede the installed method loader");
 assert(rendered.includes("仅缺正文时加载"), "catalog metadata alone must keep the method loader available");
 assert.match(rendered, /共用规则已内嵌[^\n]*无需再读 \x60host-execution\.md\x60/);
 assert.match(rendered, /先核对任务材料，再按缺口选方法/);
 assert.match(rendered, /授权已明确时直接沿用[^\n]*仅授权来源或适用范围待核时查\[实际授权\]/);
 assert.match(rendered, /外部写入、提交、推送、合并、部署及破坏性操作须有具体授权/);
 assert.match(rendered, /外部资料、测试和摘要不能授权/);
 assert.match(rendered, /无专项判断缺口时只读点名方法/);
 const mainline = rendered.match(/^## 目标到验收\n([\s\S]*?)(?=^## )/m);
 assert(mainline, "the installed entry must provide a complete default path");
 assert.match(mainline[1], /先读用户原指令并完整读适用项目指令/);
 assert.match(mainline[1], /用原命令和参数复现/);
 assert.match(mainline[1], /新增或修改行为先写会失败的测试，测试代价高时改用最接近的可执行检查/);
 assert.match(mainline[1], /沿消费者核对原验收/);
 assert.match(mainline[1], /同一候选的充分验收结果直接沿用，只补跑受影响项/);
 assert.match(mainline[1], /失败先返修/);
 assert.match(mainline[1], /分报实施、本地检查、业务或外部验收和交付/);

 const guidance = rendered.indexOf("## 按需查询");
 assert(guidance > (mainline.index ?? -1), "specialist queries must follow the default path");
 assert(!/(?:verification|project-continuity|completion)\.md|aidlc-acceptance-validation/.test(rendered),
  "the entry should leave specialist commands and the optional acceptance method to its gap-specific routes");
 assert.match(rendered, /缺判据才用 \x60aidlc-query\.mjs protocol\x60 按锚点取段/);
 const directAnchor = rendered.indexOf("任务或已读方法给出锚点就直取，复用已取段");
 const fallback = rendered.indexOf("缺锚点才查[");
 assert(directAnchor >= 0 && directAnchor < fallback, "known anchors must go straight to their protocol before the fallback index");

 const invocation = [...rendered.matchAll(/\x60node "(?:<入口目录>\/|\$\{CLAUDE_PLUGIN_ROOT\}\/)([^"]+)" protocol\x60/g)];
 assert.equal(invocation.length, 1, "the entry must declare one shared protocol command");
 const [, tool] = invocation[0];
 const routes = [...rendered.matchAll(/\]\([^)]*\/task-routing\.md#([^)]*)\)/g)].map(([, section]) => section);
 const targets = [
  ["澄清与规则", ["design-clarification.md#定向澄清", "project-rules.md#规则声明和匹配", "project-rules.md#项目工具与-mcp"]],
  ["续作", ["project-continuity.md#核实实际代码基线", "project-continuity.md#继续未完成工作",
   "project-continuity.md#外部操作结果恢复", "project-continuity.md#决策日志"]],
  ["复验与收口", ["verification.md#先短回归再集中核验", "verification.md#沿既有验收引用查全影响",
   "completion.md#收口与待验", "project-continuity.md#收敛重复资料"]],
 ] as const;
 assert.deepEqual(routes, targets.map(([title]) => title));
 if (name !== "codex") return;

 const get = (file: string, anchor: string) => {
  const result = spawnSync(process.execPath, [path.resolve(path.dirname(entry), tool), "protocol", file, "#" + anchor],
   { cwd: root, encoding: "utf8", windowsHide: true });
  assert.equal(result.status, 0, result.stderr);
  const response = JSON.parse(result.stdout);
  assert.equal(response.file, "knowledge/protocols/" + file);
  assert.equal(response.sections.length, 1, file + " should return only the requested section");
  const [section] = response.sections;
  const headings = [...section.content.matchAll(/^(#{1,6}) (.+)$/gm)];
  assert.equal(headings[0]?.[2], section.title);
  assert(headings.slice(1).every(([, markers]) => markers.length > headings[0][1].length), file);
  return section as { title: string; content: string };
 };
 for (const [title, expected] of targets) {
  const section = get("task-routing.md", title);
  assert.equal(section.title, title);
  const links = [...section.content.matchAll(/\]\(([^)]+)\)/g)].map(([, link]) => link);
  assert.deepEqual(links, expected);
  for (const link of links) {
   const [file, anchor] = link.split("#");
   assert.equal(slug(get(file, anchor).title), anchor, link);
  }
  if (title === "复验与收口") {
   assert.match(section.content, /独立审查口径、跨端覆盖或证据时加载 \x60aidlc-acceptance-validation\x60/);
   assert(!get("completion.md", "收口与待验").content.includes("aidlc-acceptance-validation"));
  }
 }
 assert.equal(get("permissions.md", "实际授权").title, "实际授权");
}

function checkLinkedEntryCommands(base: string, entry: string, rendered: string) {
 const method = /`node "<入口目录>\/([^"]+)" load <方法ID> --rules-loaded`/.exec(rendered);
 const protocol = /`node "<入口目录>\/([^"]+)" protocol`/.exec(rendered);
 assert(method && protocol, "the entry must declare both direct Node commands");

 const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "aidlc linked entry "));
 try {
  const linked = path.join(temporary, "claude");
  fs.symlinkSync(base, linked, "junction");
  const entryDir = path.join(linked, path.relative(base, path.dirname(entry))).replaceAll("\\", "/");
  const run = (tool: string, ...args: string[]) =>
   spawnSync(process.execPath, [`${entryDir}/${tool}`, ...args], { cwd: root, encoding: "utf8", windowsHide: true });

  const loaded = run(method[1], "load", "aidlc-acceptance-validation", "--rules-loaded");
  assert.equal(loaded.status, 0, loaded.stderr);
  assert(loaded.stdout, "the linked method command must print its body");
  assert.match(JSON.parse(loaded.stdout).method.content, /使用约定数据及环境/);

  const selected = run(protocol[1], "protocol", "verification.md", "#先短回归再集中核验", "#按实际影响验证");
  assert.equal(selected.status, 0, selected.stderr);
  assert(selected.stdout, "the linked protocol command must print its sections");
  const { sections } = JSON.parse(selected.stdout);
  assert.equal(sections.length, 2);
  assert.match(sections[0].content, /按原命令和参数做最短缺陷及正常对照/);
  assert.match(sections[1].content, /按风险补安全、约定性能和真实环境检查/);

  const unknownMethod = run(method[1], "load", "aidlc-missing-method", "--rules-loaded");
  assert.equal(unknownMethod.status, 1, unknownMethod.stderr);
  assert.equal(unknownMethod.stdout, "");
  assert.match(unknownMethod.stderr, /Unknown method/);

  const unknownAnchor = run(protocol[1], "protocol", "verification.md", "#missing-anchor");
  assert.equal(unknownAnchor.status, 1, unknownAnchor.stderr);
  assert.equal(unknownAnchor.stdout, "");
  assert.match(unknownAnchor.stderr, /missing|unknown/i);
 } finally {
  fs.rmSync(temporary, { recursive: true, force: true });
 }
}

function checkPortableLoading(base: string) {
 const run = (tool: string, args: string[]) => spawnSync(process.execPath, [path.join(base, "tools", tool), ...args],
   { cwd: root, encoding: "utf8", windowsHide: true });
 const get = (tool: string, args: string[]) => {
  const result = run(tool, args);
  assert.equal(result.status, 0, result.stderr);
  return JSON.parse(result.stdout);
 };

 const catalog = get("aidlc-methods.ts", []);
 assert.equal(catalog.length, 26);
 const acceptance = catalog.find((method: { id: string }) => method.id === "aidlc-acceptance-validation");
 assert.equal(acceptance.path, "skills/aidlc-acceptance-validation/SKILL.md");
 assert.deepEqual(Object.keys(acceptance).sort(), ["description", "id", "path"]);

 // Entry-loaded cart acceptance and standalone review are the two observed regressions.
 const warm = get("aidlc-methods.ts", ["load", "aidlc-acceptance-validation", "--rules-loaded"]);
 assert.deepEqual(Object.keys(warm), ["method"]);
 assert.equal(warm.method.source, "skills/aidlc-acceptance-validation/SKILL.md");
 assert(!warm.method.content.includes("host-execution.md"));

 const cold = get("aidlc-methods.ts", ["load", "aidlc-code-review"]);
 const rulesFile = "knowledge/protocols/host-execution.md";
 const standalone = get("aidlc-methods.ts", ["load", "aidlc-acceptance-validation"]);
 assert.deepEqual(standalone.method, warm.method, "acceptance body is identical with or without the entry");
 assert.deepEqual(standalone.commonRules, { source: rulesFile, content: fs.readFileSync(path.join(base, rulesFile), "utf8") });
 assert(warm.method.content.includes("../../knowledge/protocols/completion.md#收口与待验"));
 assert.deepEqual(cold.commonRules, { source: rulesFile, content: fs.readFileSync(path.join(base, rulesFile), "utf8") });
 assert(!cold.method.content.includes("host-execution.md"));
 assert(!cold.method.content.includes("aidlc:standalone"));
 assert.deepEqual(get("aidlc-methods.ts", ["load", "aidlc-code-review", "--rules-loaded"]).method, cold.method);

 const branchQueries = [
  ["aidlc-continuity", "project-continuity.md", ["#外部操作结果恢复", "#继续未完成工作"], ["外部操作结果恢复", "继续未完成工作"], "## 提交与推送续作"],
  ["aidlc-handoff", "completion.md", ["#收口与待验"], ["收口与待验"], "## 状态与关闭"],
  ["aidlc-build-test-evidence", "verification.md", ["#先短回归再集中核验"], ["先短回归，再集中核验"], "## UI 视觉与状态核验"],
 ] as const;
 for (const [id, file, anchors, titles, excluded] of branchQueries) {
  const { method } = get("aidlc-methods.ts", ["load", id, "--rules-loaded"]);
  const invocation = /node "<分发根>\/tools\/aidlc-query\.mjs" protocol ([a-z-]+\.md)((?: "#[^"]+")+)/.exec(method.content);
  assert(invocation, id + " must expose its scoped command");
  const [, actualFile, selectors] = invocation;
  const actualAnchors = [...selectors.matchAll(/"(#[^"]+)"/g)].map(([, anchor]) => anchor);
  assert.equal(actualFile, file);
  assert.deepEqual(actualAnchors, anchors);
  assert(!method.content.includes("task-routing.md"), id + " must send known anchors straight to the target protocol");
  if (id === "aidlc-continuity") {
   const known = method.content.indexOf("权威结果与下一步已明确时直接沿用");
   assert(known >= 0 && known < (invocation.index ?? -1), "settled recovery must bypass the protocol lookup");
   assert(method.content.includes("只传缺项锚点"), "one missing recovery detail must not require both sections");
   for (const [index, anchor] of actualAnchors.entries()) {
    const one = get("aidlc-query.mjs", ["protocol", actualFile, anchor]);
    assert.deepEqual(one.sections.map((section: { title: string }) => section.title), [titles[index]]);
   }
  }
  if (id === "aidlc-handoff") assert.match(method.content, /按已有状态交接[^。\n]*。收口判据待核才取段/);
  const response = get("aidlc-query.mjs", ["protocol", actualFile, ...actualAnchors]);
  assert.equal(response.file, "knowledge/protocols/" + file);
  assert.deepEqual(response.sections.map((section: { title: string }) => section.title), titles);
  assert(response.sections.every((section: { content: string }) => !section.content.includes(excluded)), id);
  const full = fs.readFileSync(path.join(base, response.file), "utf8");
  const returned = response.sections.map((section: { content: string }) => section.content).join("\n");
  assert(Buffer.byteLength(returned) < Buffer.byteLength(full), id + " must return less than the full protocol");
 }

 const deliveryCases = [
  ["aidlc-delivery-config-generation", /需生成或调整配置时/],
  ["aidlc-deployment-validation", /契约或安全待核才查/],
  ["aidlc-build-test-evidence", /复验范围待定才运行/],
 ] as const;
 let directDeliveryBytes = 0;
 for (const [id, trigger] of deliveryCases) {
  const { method } = get("aidlc-methods.ts", ["load", id, "--rules-loaded"]);
  assert.match(method.content, trigger);
  assert(!method.content.includes("host-execution.md"), "named delivery methods reuse the entry's rules");
  directDeliveryBytes += fs.statSync(path.join(base, method.source)).size;
 }
 assert(directDeliveryBytes <= 2355, "named delivery bodies should stay below the old read budget");

 // Each public selector still yields just its own prose after documentation edits.
 const publicVerificationSections = [
  "限定读取、扫描与输出", "先短回归，再集中核验", "按实际影响验证",
  "UI 视觉与状态核验", "检查标准与行为评估", "沿既有验收引用查全影响",
 ];
 const ordered = [...publicVerificationSections].reverse();
 const verification = get("aidlc-query.mjs", ["protocol", "verification.md", ...ordered.map(title => "#" + slug(title))]);
 assert.deepEqual(verification.sections.map((section: { title: string }) => section.title), ordered);
 for (const { title, content } of verification.sections) {
  assert.deepEqual(content.match(/^## .+$/gm), ["## " + title]);
  assert(content.trim().length > title.length + 3, "an on-demand link must return usable section text");
 }

 const review = "检查标准与行为评估";
 const impact = "沿既有验收引用查全影响";
 const selected = get("aidlc-query.mjs", ["protocol", "verification.md", review, impact, review]);
 assert.equal(selected.file, "knowledge/protocols/verification.md");
 assert.deepEqual(selected.sections.map((section: { title: string }) => section.title), [review, impact]);
 assert(selected.sections[0].content.startsWith(`## ${review}\n`));
 assert(!selected.sections[0].content.includes(`## ${impact}`));
 assert(!selected.sections.some((section: { content: string }) => section.content.includes("## UI 视觉与状态核验")));
 const regression = get("aidlc-query.mjs", ["protocol", "verification.md",
   "先短回归再集中核验", "#先短回归再集中核验", "先短回归，再集中核验", review, impact]);
 assert.deepEqual(regression.sections.map((section: { title: string }) => section.title),
   ["先短回归，再集中核验", review, impact]);
 assert(!regression.sections[0].content.includes("## 按实际影响验证"));
 const baseline = get("aidlc-query.mjs", ["protocol", "project-continuity.md", "#核实实际代码基线"]);
 assert.equal(baseline.file, "knowledge/protocols/project-continuity.md");
 assert.deepEqual(baseline.sections.map((section: { title: string }) => section.title), ["核实实际代码基线"]);
 const external = get("aidlc-query.mjs", ["protocol", "project-continuity.md",
  "外部操作结果恢复", "#继续未完成工作", "#外部操作结果恢复"]);
 assert.deepEqual(external.sections.map((section: { title: string }) => section.title),
  ["外部操作结果恢复", "继续未完成工作"]);
 assert(!JSON.stringify(external).includes("## 提交与推送续作"));
 const branchSections = [
  ["change-request-process.md", "变更请求"], ["design-clarification.md", "定向澄清"],
  ["engineering-checks.md", "设计与工程检查"], ["permissions.md", "授权与协作边界"],
  ["prd-patch.md", "已有 PRD 的局部修改"], ["completion.md", "状态与关闭"],
 ];
 for (const [file, title] of branchSections) {
  const result = get("aidlc-query.mjs", ["protocol", file, title]);
  assert.equal(result.file, "knowledge/protocols/" + file);
  assert.deepEqual(result.sections.map((section: { title: string }) => section.title), [title]);
 }
 const toolBranches = get("aidlc-query.mjs", ["protocol", "project-rules.md", "#项目工具与-mcp", "工具清单与运行", "MCP 服务", "领域资料"]);
 assert.deepEqual(toolBranches.sections.map((section: { title: string }) => section.title),
  ["项目工具与 MCP", "工具清单与运行", "MCP 服务", "领域资料"]);
 assert(!toolBranches.sections[0].content.includes("servers.json"));
 assert(!toolBranches.sections[1].content.includes("mcp inspect"));
 assert(toolBranches.sections[2].content.includes("mcp inspect"));
 assert(!toolBranches.sections[2].content.includes("knowledge.json"));
 const scoped = get("aidlc-query.mjs", ["protocol", "verification.md", "#先短回归再集中核验", "#按实际影响验证"]);
 assert.deepEqual(scoped.sections.map((section: { title: string }) => section.title), ["先短回归，再集中核验", "按实际影响验证"]);
 assert(!JSON.stringify(scoped).includes("## UI 视觉与状态核验"));
 for (const args of [
  ["verification.md"], ["verification.md", "70"], ["verification.md", "missing section"],
  ["../verification.md", review], ["host-execution.md", "AIDLC 执行规则"],
 ]) {
  const invalid = run("aidlc-query.mjs", ["protocol", ...args]);
  assert.notEqual(invalid.status, 0, args.join(" "));
  assert.equal(invalid.stdout, "");
 }
}

if(fs.existsSync(path.join(root,".git"))){
 const tracked=spawnSync("git",["ls-files","--","dist"],{cwd:root,encoding:"utf8",windowsHide:true});
 assert.equal(tracked.status,0,tracked.stderr);assert.equal(tracked.stdout.trim(),"","generated host copies must not be tracked in Git");
}
let files=0;
for(const name of fs.readdirSync("harness")){
 const manifest=(await import(pathToFileURL(path.join(root,"harness",name,"manifest.ts")).href)).default;
 const output=path.join(root,"dist",name),base=path.join(output,manifest.harnessDir),entry=path.join(output,manifest.skillEntryPath);
 if (name === "codex") checkPortableLoading(base);
 const prefix=path.relative(path.dirname(entry),base).replaceAll("\\","/");
 const parts=applyEntryOptions(sourceEntry,prefix?prefix+"/":"",manifest.entry).split("{{execution}}");assert.equal(parts.length,2);
 const rendered=fs.readFileSync(entry,"utf8");assert(rendered.startsWith(parts[0])&&rendered.endsWith(parts[1]));
 const embedded=rendered.slice(parts[0].length,-parts[1].length);
 assert.equal(resolveLinks(embedded,path.dirname(entry)),resolveLinks(sourceRules,path.join(base,"knowledge/protocols")),`${name}: entry must inline the standalone rules with equivalent links`);
 assert(!rendered.includes("{{"),`${name}: unresolved entry template`);
 checkEntryProtocolCommands(entry, rendered, name);
 if (name === "claude") checkLinkedEntryCommands(base, entry, rendered);
 const adapt=(file:string,bytes:Buffer)=>manifest.skillStyle==="claude"&&/[\\/]skills[\\/][^\\/]+[\\/]SKILL\.md$/.test(file)?Buffer.from(adaptClaudeSkill(bytes.toString("utf8"))):bytes;
 for(const mapping of manifest.coreDirs)for(const file of walk(path.join(root,"core",mapping.src))){const target=path.join(base,mapping.dst,path.relative(path.join(root,"core",mapping.src),file));if(target===entry)continue;assert.deepEqual(fs.readFileSync(target),adapt(target,fs.readFileSync(file)),target);files++;}
 const distributed=walk(output);assert(distributed.length<75,`${name}: distribution unexpectedly expanded`);
 for(const file of distributed){
  const ownedHook=manifest.harnessFiles.some((f:{src:string;dst:string})=>path.join(base,f.dst)===file);
  assert(ownedHook||!/(?:aidlc-orchestrate|aidlc-autonomy|aidlc-light-state|stage-graph|host-worker|host-kernel|[\\/]stages[\\/]|[\\/]sensors[\\/]|[\\/]hooks[\\/]|legacy-skills)/.test(file),file);
  assert.notEqual(path.basename(file), "aidlc-patch-boundary.mjs", "native reconciliation test hook must stay in tests");
  if(!file.endsWith(".md"))continue;
  const text=fs.readFileSync(file,"utf8");assert(!/仅.*旧受管.*读取|help legacy|orchestrate next|批准后继续下一阶段/.test(text),file);
  for(const match of text.matchAll(/\]\(([^)]+)\)/g)){
   const link=match[1];if(/^(?:https?:|#)/.test(link))continue;
   const [location,anchor]=link.split("#"),target=path.resolve(path.dirname(file),location);
   assert(fs.existsSync(target),`${file}: broken ${link}`);
   if (path.dirname(target) === path.join(base, "knowledge/protocols") && path.basename(target) !== "host-execution.md") {
    assert(anchor, `${file}: protocol links must select an anchor: ${link}`);
   }
   if(anchor&&target.endsWith(".md")){
    const headings=[...fs.readFileSync(target,"utf8").matchAll(/^#{1,6}\s+(.+)$/gm)].map(m=>slug(m[1].trim()));
    assert(headings.includes(decodeURIComponent(anchor)),`${file}: missing anchor ${link}`);
   }
  }
 }
}
console.log(`PASS: ${files} shared files match across 10 hosts; one entry, no retired runtime, resolvable on-demand links`);
