import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { selectSuites, runTests } from '../scripts/test-current.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'aidlc verification '));
const catalog = [['node', 'tests/first.mjs'], ['node', 'tests/second.mjs']];
const task = (name, code, extra = {}) => ({ name, command: [process.execPath, '-e', code], ...extra });
const quiet = { log() {}, error() {} };
try {
  assert.deepEqual(selectSuites(catalog, []).selected, catalog, 'default still includes every suite');
  assert.equal(selectSuites(catalog, []).failFast, false, 'independent full-suite checks still run by default');
  const selected = selectSuites(catalog, ['--suite', 'second', '--suite', 'second', '--fail-fast']);
  assert.deepEqual(selected.selected, [catalog[1]]); assert.equal(selected.scope, 'selected'); assert.equal(selected.available, 2); assert(selected.failFast);
  for (const args of [['--suite', 'missing'], ['--suite'], ['--suite', '--fail-fast'], ['--unknown']]) assert.throws(() => selectSuites(catalog, args));
  assert.throws(() => selectSuites([], []), /empty run/);

  const failing = task('first', 'process.stdout.write("ORIGINAL_FAILURE:" + "x".repeat(5000));process.stderr.write("ORIGINAL_DIAGNOSTIC");process.exitCode=7');
  const subsequent = task('second', 'require("node:fs").writeFileSync("second-ran", "yes")');
  const fastOutput = path.join(root, 'fast');
  const fast = await runTests({ tasks: [failing, subsequent], cwd: root, output: fastOutput, failFast: true, selection: { scope: 'selected', available: 9, suites: ['first', 'second'] }, ...quiet });
  assert.equal(fast.exit, 1); assert.equal(fast.records[0].exit, 7);
  assert.deepEqual(fast.not_run, ['second']); assert(!fs.existsSync(path.join(root, 'second-ran')));
  const raw = fs.readFileSync(path.join(fastOutput, 'first.json'));
  const failureEvidence = JSON.parse(raw);
  assert.deepEqual(failureEvidence.command, failing.command);
  assert.equal(failureEvidence.exit, 7);
  assert.equal(failureEvidence.stdout, 'ORIGINAL_FAILURE:' + 'x'.repeat(5000), 'full failed output survives the console tail');
  assert.equal(failureEvidence.stderr, 'ORIGINAL_DIAGNOSTIC');
  const fastSummary = JSON.parse(fs.readFileSync(path.join(fastOutput, 'results.json')));
  assert.equal(fastSummary.exit, 1); assert.equal(fastSummary.selection.scope, 'selected'); assert.deepEqual(fastSummary.not_run, ['second']);
  await assert.rejects(runTests({ tasks: [subsequent], cwd: root, output: fastOutput, ...quiet }), /EEXIST/);
  assert.deepEqual(fs.readFileSync(path.join(fastOutput, 'first.json')), raw, 'retry must preserve original evidence');
  assert(!fs.existsSync(path.join(root, 'second-ran')), 'output reuse must fail before executing tasks');

  const normal = await runTests({ tasks: [failing, subsequent], cwd: root, output: path.join(root, 'normal'), ...quiet });
  assert.equal(normal.exit, 1);
  assert.deepEqual(normal.records.map(({name, exit}) => [name, exit]), [['first', 7], ['second', 0]]);
  assert.deepEqual(normal.not_run, []);
  assert(fs.existsSync(path.join(root, 'second-ran')), 'an independent check still runs without fail-fast');
  const buildFail = await runTests({ tasks: [{ ...failing, name: 'build', stopOnFailure: true }, task('blocked', 'throw Error("must not run")')], cwd: root, output: path.join(root, 'build-fail'), ...quiet });
  assert.deepEqual(buildFail.not_run, ['blocked']); assert.equal(buildFail.exit, 1);
  const missing = await runTests({ tasks: [{ name: 'missing', command: [path.join(root, 'no-such-executable')] }, subsequent], cwd: root, output: path.join(root, 'missing'), failFast: true, ...quiet });
  assert.equal(missing.exit, 1); assert.notEqual(missing.records[0].exit, 0); assert.deepEqual(missing.not_run, ['second']);
  const pass = await runTests({ tasks: [task('one', 'console.log("actual pass")')], cwd: root, output: path.join(root, 'pass'), selection: { scope: 'selected', available: 9, suites: ['one'] }, ...quiet });
  assert.equal(pass.exit, 0); assert.equal(pass.selection.scope, 'selected'); assert.equal(pass.selection.available, 9);

  const originalArgs = ['--case', '原始参数 with spaces', '--', 'literal value'];
  const input = 'repair input.txt';
  const original = task('repair', 'const [input, ...args] = process.argv.slice(1); console.log(JSON.stringify(args)); if (require("node:fs").readFileSync(input, "utf8") !== "fixed") { console.error("ORIGINAL_ASSERTION"); process.exitCode = 9; }');
  original.command.push('--', input, ...originalArgs);
  const failedRepair = path.join(root, 'repair-before');
  fs.writeFileSync(path.join(root, input), 'broken');
  const before = await runTests({ tasks: [original], cwd: root, output: failedRepair, ...quiet });
  assert.equal(before.records[0].exit, 9);
  const beforeLog = fs.readFileSync(path.join(failedRepair, 'repair.json'));
  const failedRecord = JSON.parse(beforeLog);
  assert.equal(failedRecord.stderr.trim(), 'ORIGINAL_ASSERTION');
  assert.deepEqual(JSON.parse(failedRecord.stdout), originalArgs);
  fs.writeFileSync(path.join(root, input), 'fixed');
  const repairedOutput = path.join(root, 'repair-after');
  const after = await runTests({ tasks: [original], cwd: root, output: repairedOutput, ...quiet });
  assert.equal(after.exit, 0);
  assert.deepEqual(after.records[0].command, before.records[0].command);
  const repairedRecord = JSON.parse(fs.readFileSync(path.join(repairedOutput, 'repair.json')));
  assert.deepEqual(JSON.parse(repairedRecord.stdout), originalArgs);
  assert.deepEqual(fs.readFileSync(path.join(failedRepair, 'repair.json')), beforeLog, 'a passing replay preserves the failed evidence');
  await assert.rejects(runTests({ tasks: [], cwd: root, output: path.join(root, 'empty'), ...quiet }), /nonempty/);
  assert(!fs.existsSync(path.join(root, 'empty')));

  const listed = spawnSync(process.execPath, ['scripts/test-core.mjs', '--list'], { encoding: 'utf8', windowsHide: true, env: { ...process.env, AIDLC_TEST_PYTHON: path.join(root, 'missing-python') } });
  assert.equal(listed.status, 0, listed.stderr); assert(listed.stdout.includes('test_verification_runner'));
  const bad = spawnSync(process.execPath, ['scripts/test-core.mjs', '--suite', 'not-a-suite'], { encoding: 'utf8', windowsHide: true });
  assert.equal(bad.status, 1); assert(bad.stderr.includes('Unknown suite')); assert(!bad.stdout.includes('PASS'));

  const withoutPython = { ...process.env, AIDLC_TEST_PYTHON: path.join(root, 'missing-python') };
  const nodeOutput = path.join(root, 'node-only');
  const nodeOnly = spawnSync(process.execPath, ['scripts/test-core.mjs', '--suite', 'test_host_detection', '--suite', 'test_current_distribution', '--fail-fast'], {
    encoding: 'utf8', windowsHide: true, env: { ...withoutPython, AIDLC_TEST_OUTPUT: nodeOutput },
  });
  assert.equal(nodeOnly.status, 0, `A Node-only selection must run without Python: ${nodeOnly.stdout}${nodeOnly.stderr}`);
  const nodeSummary = JSON.parse(fs.readFileSync(path.join(nodeOutput, 'results.json'), 'utf8'));
  assert.equal(nodeSummary.exit, 0); assert.equal(nodeSummary.selection.scope, 'selected');
  assert.deepEqual(nodeSummary.selection.suites, ['test_host_detection', 'test_current_distribution']);
  assert.deepEqual(nodeSummary.records.map(r => [r.name, r.exit]), [['build', 0], ['test_host_detection', 0], ['test_current_distribution', 0]]);
  assert.deepEqual(nodeSummary.not_run, []);

  for (const [name, args] of [
    ['python-direct', ['--suite', 'test_docx_inspect']],
    ['python-fixture', ['--suite', 'test_docx_tool_fixture']],
    ['python-mixed', ['--suite', 'test_host_detection', '--suite', 'test_docx_tool_fixture']],
    ['python-full', []],
  ]) {
    const output = path.join(root, name);
    const result = spawnSync(process.execPath, ['scripts/test-core.mjs', ...args], {
      encoding: 'utf8', windowsHide: true, env: { ...withoutPython, AIDLC_TEST_OUTPUT: output },
    });
    assert.equal(result.status, 1, `${name}: missing Python must not become a pass`);
    assert.match(result.stderr, /Python 3 unavailable/);
    assert(!result.stdout.includes('PASS'), `${name}: dependency failure must precede build and test execution`);
    assert(!fs.existsSync(output), `${name}: an unstarted selection must not claim verification evidence`);
  }
  console.log('PASS verification runner: exact selection, owned short-run stop, independent checks, truthful not-run results, original evidence preservation, empty/invalid-run rejection and scoped direct/indirect Python requirements');
} finally {
  assert(path.resolve(root).startsWith(path.resolve(os.tmpdir()) + path.sep));
  fs.rmSync(root, { recursive: true, force: true });
}
