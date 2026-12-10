import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { evaluateCompletion, type CompletionInput } from "../core/tools/aidlc-completion.js";
import { loadMethod, methodCatalog, readMethod } from "../core/tools/aidlc-methods.js";
const met = (id: string) => ({id, status: "met" as const, evidence: `actual-output:${id}`});
const complete = (): CompletionInput => ({scope:"CR:form-validation",coverage:"complete",implementation:[met("field")],verification:[met("valid-invalid-boundary")],acceptance:[met("behavior")]});
assert.equal(evaluateCompletion().overall,"not_evaluated");
assert.equal(evaluateCompletion({...complete(),implementation:[],verification:[],acceptance:[]}).overall,"not_evaluated");
assert.equal(evaluateCompletion(complete()).overall,"complete");
const localParts = ["implementation", "verification", "acceptance"] as const;
for (const [index, group] of localParts.entries()) {
 for (const status of ["unknown", "unmet", "stale"] as const) {
  const input = complete();
  input[group][0].status = status;
  const result = evaluateCompletion(input);
  const expected = status === "unknown" ? "not_evaluated" : "incomplete";
  for (const downstream of localParts.slice(index)) assert.equal(result[downstream], expected, [group, status, downstream].join(" "));
  assert.equal(result.overall, expected);
  assert.equal(result.permissions_granted, false);
 }
}
for(const coverage of ["partial","unknown"] as const){const result=evaluateCompletion({...complete(),coverage,closure:[met("close")]});assert.notEqual(result.overall,"complete");assert.notEqual(result.closure,"complete");}
const missing=complete();delete missing.verification[0].evidence;assert.equal(evaluateCompletion(missing).verification,"not_evaluated");
const external=complete();external.acceptance=[{id:"real-environment",status:"unknown"}];const waiting=evaluateCompletion(external);assert.equal(waiting.verification,"complete");assert.equal(waiting.acceptance,"not_evaluated");
const delivery={...complete(),delivery:[{id:"push",status:"unknown" as const}]};assert.notEqual(evaluateCompletion(delivery).overall,"complete");
const pendingClosure = evaluateCompletion({ ...delivery, closure: [met("close")] });
assert.equal(pendingClosure.acceptance, "complete");
assert.equal(pendingClosure.delivery, "not_evaluated");
assert.equal(pendingClosure.closure, "not_evaluated", "pending delivery prevents closure even when acceptance passed");
const closed = evaluateCompletion({ ...complete(), delivery: [met("push")], closure: [met("close")] });
assert.equal(closed.closure, "complete");
assert.equal(closed.authoritative, false);
assert.equal(closed.permissions_granted, false);
assert.equal(evaluateCompletion({...complete(),unresolved:["known defect"],closure:[met("archive")]}).closure,"incomplete");
assert.equal(evaluateCompletion(complete()).permissions_granted,false);
assert.throws(()=>evaluateCompletion({...complete(),approved:true}),/Unknown/);
assert.throws(()=>evaluateCompletion({...complete(),verification:[met("dup"),met("dup")]}),/duplicate/);
const catalog=methodCatalog();assert.equal(catalog.length,23);assert(catalog.every(m=>!Object.hasOwn(m,"content")));
const index = fs.readFileSync("core/knowledge/methods.md", "utf8");
const links = index.split(/\r?\n/).filter(line => line.startsWith("- [aidlc-"));
assert.deepEqual(links, catalog.map(({id, path, description}) => "- [" + id + "](../" + path + ")：" + description));
const commonRules = { source: "knowledge/protocols/host-execution.md", content: fs.readFileSync("core/knowledge/protocols/host-execution.md", "utf8") };
for (const { id, path } of catalog) {
 const warm = loadMethod(id, true);
 assert.deepEqual(Object.keys(warm), ["method"]);
 assert.equal(warm.method.id, id);
 assert.equal(warm.method.source, path);
 assert(!/^(?:<!-- aidlc:standalone -->|未加载时先读\[共用规则\])/m.test(warm.method.content));
 const direct = readMethod(id);
 assert.equal(direct.split("../../knowledge/protocols/host-execution.md").length - 1, 1, id + " standalone uses one shared-rule source");
 assert.match(direct, /^<!-- aidlc:standalone -->[^\n]*仅独立调用且缺共用规则时补读/m, id + " must not reread the entry's rules");
 assert(!warm.method.content.includes("../../knowledge/protocols/host-execution.md"), id + " loaded method reuses the active rules");
 assert.deepEqual(loadMethod(id), { commonRules, ...warm });
}
for (const id of ["aidlc-requirement-estimation", "aidlc-release-forecast", "aidlc-code-review"]) {
 const direct = readMethod(id);
 const guidance = direct.match(/^<!-- aidlc:standalone -->.*$/m)?.[0];
 assert(guidance && guidance.includes("本方法正文已读，直接使用"), id + " should reuse the directly opened body");
 assert(!guidance.includes("aidlc-methods.ts"), id + " must not instruct a second method load");
 assert(!loadMethod(id, true).method.content.includes(guidance), id + " should omit standalone guidance in the loader");
}
const method=readMethod("aidlc-application-design");assert(method.includes("组件"));assert(!method.includes("aidlc-figma-design"));
assert.equal(catalog.find(m=>m.id==="aidlc-acceptance-validation")?.path,"skills/aidlc-acceptance-validation/SKILL.md");
assert(readMethod("aidlc-acceptance-validation").includes("../../knowledge/protocols/completion.md"));
assert.throws(()=>readMethod("../../package.json"),/Unknown/);
const project=fs.mkdtempSync(path.join(os.tmpdir(),"aidlc-current-")),repo=process.cwd();
function cli(args:string[]){return spawnSync(process.execPath,[path.join(repo,"bin/cli.js"),...args],{cwd:project,encoding:"utf8",timeout:20000,windowsHide:true,env:{...process.env,AIDLC_SESSION_BINDING:"obsolete",AIDLC_EXECUTION_GRANT:"invalid"}});}
try{
 fs.mkdirSync(path.join(project,"aidlc/active"),{recursive:true});fs.writeFileSync(path.join(project,"aidlc/active/aidlc-state.md"),"historical completed stage; keep unchanged");
 const before=fs.readFileSync(path.join(project,"aidlc/active/aidlc-state.md"));
 for(const command of ["orchestrate","module","autonomy","runtime","agent","evidence","worktree","attest","approve","cr","check","graph","hook"]){const result=cli([command]);assert.notEqual(result.status,0,command);assert(result.stderr.includes("Unsupported command"),result.stderr);}
 const help=cli(["help"]);assert.equal(help.status,0,help.stderr);assert(help.stdout.includes("methods"));assert(!help.stdout.includes("orchestrate next"));
 const optimizationId = "aidlc-capability-optimization";
 const methods = cli(["methods"]);
 assert.equal(methods.status, 0, methods.stderr);
 assert.equal(JSON.parse(methods.stdout).find((entry: { id: string }) => entry.id === optimizationId)?.path,
   `skills/${optimizationId}/SKILL.md`);
 const optimization = cli(["methods", "read", optimizationId]);
 assert.equal(optimization.status, 0, optimization.stderr);
 assert.equal(optimization.stdout.trimEnd(), readMethod(optimizationId).trimEnd());
 const loaded = cli(["methods", "load", optimizationId, "--rules-loaded"]);
 assert.equal(loaded.status, 0, loaded.stderr);
 const bundle = JSON.parse(loaded.stdout);
 assert.equal(bundle.method.id, optimizationId);
 assert(!Object.hasOwn(bundle, "commonRules"), "an already-loaded entry receives only the method");
 assert(!bundle.method.content.includes("protocols/host-execution.md"), "the legacy common-rule preamble is omitted from the bundle");
 // A known method loads from the executable catalog without opening the Markdown index.
 const portable = path.join(project, "method-only");
 for (const file of ["tools/aidlc-methods.ts", "knowledge/methods.json", "skills/" + optimizationId + "/SKILL.md"]) {
  const destination = path.join(portable, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(repo, "core", file), destination);
 }
 assert(!fs.existsSync(path.join(portable, "knowledge/methods.md")));
 const direct = spawnSync(process.execPath, [path.join(portable, "tools/aidlc-methods.ts"), "load", optimizationId, "--rules-loaded"],
   { cwd: project, encoding: "utf8", timeout: 20000, windowsHide: true });
 assert.equal(direct.status, 0, direct.stderr);
 assert.deepEqual(JSON.parse(direct.stdout), bundle);
 assert.notEqual(cli(["methods", "load", optimizationId, "--unknown"]).status, 0);
 assert.notEqual(cli(["help","legacy"]).status,0);
 const work=cli(["work"]);assert.equal(work.status,0,work.stderr);assert.equal(JSON.parse(work.stdout).completion.overall,"not_evaluated");
 // Actual local form change: failed input boundary, repair, then real assertions.
 fs.writeFileSync(path.join(project,"form.cjs"),"module.exports=n=>n>=0;\n");
 fs.writeFileSync(path.join(project,"form.test.cjs"),"const assert=require('node:assert/strict');const valid=require('./form.cjs');assert.equal(valid(0),false);assert.equal(valid(-1),false);assert.equal(valid(1),true);\n");
 const run=()=>spawnSync(process.execPath,["form.test.cjs"],{cwd:project,encoding:"utf8",windowsHide:true});
 assert.notEqual(run().status,0);fs.writeFileSync(path.join(project,"form.cjs"),"module.exports=n=>Number.isFinite(n)&&n>0;\n");const check=run();assert.equal(check.status,0,check.stderr);
 fs.writeFileSync(path.join(project,"validation.log"),`node form.test.cjs\nexit=${check.status}\n${check.stdout}${check.stderr}`);
 const input=complete();input.verification[0].evidence="validation.log";fs.writeFileSync(path.join(project,"result.json"),JSON.stringify(input));
 const result=cli(["assess","--input","result.json"]);assert.equal(result.status,0,result.stderr);assert.equal(JSON.parse(result.stdout).overall,"complete");
 fs.writeFileSync(path.join(project,"handoff.md"),"actual verification: validation.log; existing authorization reused");
 assert.equal(cli(["assess","--input","result.json"]).stdout,result.stdout,"a pure delivery record does not change the supplied validation facts");
 // Projection reports supplied facts without executing their evidence or changing the project.
 fs.writeFileSync(path.join(project,"projection-probe.cjs"),"require('node:fs').writeFileSync('projection-ran', 'bad');\n");
 input.verification[0].evidence="node projection-probe.cjs";
 fs.writeFileSync(path.join(project,"result.json"),JSON.stringify(input));
 const retainedFacts = fs.readFileSync(path.join(project,"result.json"));
 for (const args of [["assess","--input","result.json"],["work"]]) {
  const readOnly=cli(args);
  assert.equal(readOnly.status,0,readOnly.stderr);
  const view=JSON.parse(readOnly.stdout);
  const projection=args[0]==="work"?view.completion:view;
  assert.equal(projection.authoritative,false);
  assert.equal(projection.permissions_granted,false);
  assert.equal(projection.overall,args[0]==="work"?"not_evaluated":"complete");
 }
 assert.deepEqual(fs.readFileSync(path.join(project,"result.json")),retainedFacts);
 assert(!fs.existsSync(path.join(project,"projection-ran")));
 input.verification[0].status="stale";fs.writeFileSync(path.join(project,"result.json"),JSON.stringify(input));assert.equal(JSON.parse(cli(["assess","--input","result.json"]).stdout).overall,"incomplete");
 assert.notEqual(cli(["assess","--input","../outside.json"]).status,0);
 assert.deepEqual(fs.readFileSync(path.join(project,"aidlc/active/aidlc-state.md")),before);assert(!fs.existsSync(path.join(project,".aidlc")),"read-only helpers do not create workflow, grants or receipts");
 console.log("PASS: completion boundaries, scoped methods, retired commands, actual form repair, record reuse, preserved history and no permission grants");
}finally{fs.rmSync(project,{recursive:true,force:true});}
