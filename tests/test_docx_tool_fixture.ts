/** Adversarial locked host fixtures; never counted as production beautification evidence. */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
	mkdtempSync,
	mkdirSync,
	writeFileSync,
	readFileSync,
	rmSync,
	existsSync,
	symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { dispatchDocx } from "../core/tools/aidlc-docx-dispatch.js";
const root = mkdtempSync(join(tmpdir(), "docx-adversarial-")),
	project = join(root, "project"),
	repo = join(project, ".agents/tools/docx");
const input = join(project, "source.docx"),
	spec = join(project, "style.json"),
	output = join(project, "output.docx");
const manifestFile = join(repo, "tool.yaml");
const git = (args: string[]) => {
	const r = spawnSync("git", ["-C", project, ...args], { encoding: "utf8" });
	assert.equal(r.status, 0, r.stderr);
	return r.stdout.trim();
};
try {
	mkdirSync(join(repo, "bin"), { recursive: true });
	const py = spawnSync(
		process.env.AIDLC_TEST_PYTHON || "python3",
		[
			"-c",
			"import sys; from pathlib import Path; sys.path.insert(0,'tests'); from test_docx_inspect import write_docx; write_docx(Path(sys.argv[1]))",
			input,
		],
		{ encoding: "utf8" },
	);
	assert.equal(py.status, 0, py.stderr);
	writeFileSync(spec, "{}");
	const host = `import * as fs from 'node:fs'; import {createHash} from 'node:crypto';
const hash=x=>'sha256:'+createHash('sha256').update(x).digest('hex');
let text='';for await(const b of process.stdin)text+=b;const r=JSON.parse(text),mode=r.recipe.preset || (r.recipe.styleSpec?'style':'ok');
const data=Buffer.from(r.files['input.docx'],'base64');
if(mode==='input')fs.appendFileSync(${JSON.stringify(input)},'changed');
if(mode==='style')fs.appendFileSync(${JSON.stringify(spec)},'changed');
if(mode==='manifest')fs.appendFileSync(${JSON.stringify(manifestFile)},' ');
if(mode==='output')fs.writeFileSync(${JSON.stringify(output)},'concurrent output');
if(mode==='output-link'){const path=await import('node:path'); const parent=path.dirname(r.recipe.output);fs.renameSync(parent,parent+'.saved');fs.mkdirSync(parent+'.redirect');fs.symlinkSync(parent+'.redirect',parent,process.platform==='win32'?'junction':'dir');}
if(mode==='crash')process.exit(9);
if(mode==='timeout'){process.on('message',()=>process.exit(1));setInterval(()=>{},1000);await new Promise(()=>{});}
if(mode==='undeclared')fs.writeFileSync('extra.tmp','extra');
const c={schema:'aidlc.docx-candidate/v1',binding:r.binding,request_digest:hash(JSON.stringify(r)),report:{schema_version:'1',input:{sha256:hash(data).slice(7)},status:'CANDIDATE',invariants:{non_style_parts:'byte-identical'}},artifact:{path:'output.docx',size:data.length,digest:hash(data),data:data.toString('base64')}};
if(mode==='wrong')c.binding={...r.binding,invocation:'wrong'};
if(mode==='tamper')c.artifact.digest='sha256:'+'0'.repeat(64);
process.stdout.write(JSON.stringify(c));if(process.connected)process.disconnect();`;
	writeFileSync(join(repo, "bin/host.mjs"), host);
	writeFileSync(
		manifestFile,
		JSON.stringify({
			operations: {
				"docx.fixture": {
					description: "Document integrity test",
					effect: "write",
					run: { command: "node", script: "bin/host.mjs" },
					document: { protocol: "aidlc.docx-host/v1" },
				},
			},
		}),
	);
	git(["init"]);
	git(["add", "."]);
	git([
		"-c",
		"user.name=Fixture",
		"-c",
		"user.email=fixture@example.invalid",
		"commit",
		"-m",
		"fixture",
	]);
	const ref = git(["rev-parse", "HEAD"]);
	const dispatch = { project, tool: "docx.fixture", revision: ref };
	const original = readFileSync(input),
		originalManifest = readFileSync(manifestFile),
		old = Buffer.from("previous valid output");
	for (const mode of [
		"input",
		"style",
		"manifest",
		"wrong",
		"tamper",
		"crash",
		"undeclared",
		"timeout",
	]) {
		writeFileSync(input, original);
		writeFileSync(manifestFile, originalManifest);
		writeFileSync(spec, "{}");
		writeFileSync(output, old);
		const o = {
			command: "beautify" as const,
			input,
			output,
			dryRun: false,
			force: true,
			...(mode === "style" ? { styleSpecPath: spec } : { preset: mode }),
		};
		const expected = (
			{
				input: /DOCX_INPUT_STALE/,
				style: /DOCX_INPUT_STALE/,
				manifest: /manifest differs from trusted revision/,
				wrong: /binding or invocation/,
				tamper: /artifact digest/,
				crash: /DOCUMENT_TOOL_FAILED/,
				undeclared: /DOCX_UNDECLARED_OUTPUT/,
				timeout: /TIMEOUT/,
			} as Record<string, RegExp>
		)[mode];
		await assert.rejects(
			() =>
				dispatchDocx(o, {
					...dispatch,
					timeout: mode === "timeout" ? 1000 : 15000,
				}),
			expected,
		);
		assert.deepEqual(
			readFileSync(output),
			old,
			mode + " must preserve previous output",
		);
		assert(!existsSync(join(project, "output.docx.tmp")));
	}
	writeFileSync(input, original);
	writeFileSync(manifestFile, originalManifest);
	writeFileSync(output, old);
	await assert.rejects(
		() =>
			dispatchDocx(
				{
					command: "beautify",
					input,
					output,
					dryRun: false,
					force: true,
					preset: "output",
				},
				dispatch,
			),
		/OUTPUT_STALE/,
	);
	assert.equal(readFileSync(output, "utf8"), "concurrent output");
	const subdirectory = join(project, "outputs"),
		suboutput = join(subdirectory, "result.docx");
	mkdirSync(subdirectory);
	writeFileSync(suboutput, old);
	await assert.rejects(
		() =>
			dispatchDocx(
				{
					command: "beautify",
					input,
					output: suboutput,
					dryRun: false,
					force: true,
					preset: "output-link",
				},
				dispatch,
			),
		/PATH_DENIED/,
	);
	assert.deepEqual(
		readFileSync(join(subdirectory + ".saved", "result.docx")),
		old,
	);
	assert(!existsSync(join(subdirectory + ".redirect", "result.docx")));
	const linked = join(root, "linked");
	symlinkSync(
		project,
		linked,
		process.platform === "win32" ? "junction" : "dir",
	);
	await assert.rejects(
		() =>
			dispatchDocx(
				{
					command: "beautify",
					input: join(linked, "source.docx"),
					output,
					dryRun: false,
					force: true,
				},
				dispatch,
			),
		/PATH_DENIED/,
	);
	console.log(
		"Adversarial locked fixtures: input/style/manifest drift, wrong invocation, artifact tampering, crash, undeclared output, cancellation, concurrent output and symlink rejection passed",
	);
} finally {
	rmSync(root, { recursive: true, force: true });
}
