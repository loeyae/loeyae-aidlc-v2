import { execFileSync } from "node:child_process";
import { mkdtempSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { testPython } from "./run-python.mjs";

const [project, revision] = process.argv.slice(2);
if (
	process.argv.length !== 4 ||
	!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision)
)
	throw Error(
		"Usage: npm run test:document-tools -- <project> <trusted commit>",
	);
const output = mkdtempSync(
	join(realpathSync(tmpdir()), "document-tool-integration-"),
);
const env = {
	...process.env,
	AIDLC_TEST_PYTHON: testPython(),
	AIDLC_TEST_ARTIFACT_DIR: output,
	TMPDIR: realpathSync(tmpdir()),
	PYTHONUTF8: "1",
	PYTHONIOENCODING: "utf-8",
};
for (const [suite, extra] of [
	["test_document_export_tool", []],
	["test_docx_tool", [join(output, "document-export.docx")]],
]) {
	execFileSync(
		process.execPath,
		[
			"--import",
			"tsx",
			"tests/" + suite + ".ts",
			resolve(project),
			revision,
			...extra,
		],
		{ stdio: "inherit", env },
	);
}
execFileSync(env.AIDLC_TEST_PYTHON, ["tests/test_export_cli.py"], {
	stdio: "inherit",
	env: {
		...env,
		AIDLC_EXPORT_PROJECT: resolve(project),
		AIDLC_TEST_EXPORT_REVISION: revision,
	},
});
console.log("Verified production document tools; artifacts: " + output);
