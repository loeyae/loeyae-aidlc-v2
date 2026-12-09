import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { sha256FileDigest } from "../core/tools/aidlc-digest.js";
import { openDocumentTool } from "../core/tools/aidlc-document-tool.js";
import { ProjectRevision } from "../core/tools/aidlc-project-revision.js";

const root = realpathSync(mkdtempSync(join(tmpdir(), "aidlc-project-assets-")));
function write(file: string, value: unknown) {
  const target = join(root, file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, typeof value === "string" ? value : JSON.stringify(value));
}
function cli(args: string[], expected = 0) {
  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", resolve("bin/cli.ts"), ...args, "--project", root],
    {
      cwd: process.cwd(),
      env: { ...process.env, AIDLC_FIXTURE_TOKEN: "test-only" },
      encoding: "utf8",
      timeout: 15000,
    },
  );
  assert.equal(result.status, expected, String(result.error ?? "") + result.stderr + result.stdout);
  return result;
}
function run(name: string, args: string[], expected = 0) {
  // Arguments after -- belong exclusively to the selected native tool.
  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", resolve("bin/cli.ts"), "tools", "run", name, "--project", root, "--", ...args],
    { encoding: "utf8", timeout: 15000 },
  );
  assert.equal(result.status, expected, result.stderr);
  return result.stdout;
}
function git(...args: string[]) {
  return execFileSync("git", ["-C", root, ...args], { encoding: "utf8" }).trim();
}
const operation = {
  description: "Echo literal arguments",
  tasks: ["verify", "deliver"],
  effect: "read",
  run: { command: process.execPath, script: "echo.cjs", args: ["fixed"] },
};
try {
  git("init", "--quiet");
  const tool = ".agents/tools/qa/tool.yaml";
  write(tool, { operations: { "qa.doctor": operation } });
  write(
    ".agents/tools/qa/echo.cjs",
    "console.log(JSON.stringify(process.argv.slice(2))); if (process.argv.includes('fail')) process.exitCode = 7;",
  );
  for (const task of operation.tasks)
    write(
      ".agents/rules/workflows/" + task + ".md",
      "---\ndescription: Project workflow\ntasks: [" +
        task +
        "]\ntools: [qa.doctor]\n---\nRun the selected operation.",
    );
  write(".agents/mcp/servers.json", {
    servers: { fixture: { transport: "stdio", command: "missing-offline" } },
  });
  const literal = ["--usage", "a b", "$(literal)", "x;y", ""];
  for (const task of operation.tasks) {
    const selected = JSON.parse(
      cli(["rules", "select", "--scope", '{"self":[]}', "--tasks", JSON.stringify([task])]).stdout,
    );
    assert.deepEqual(selected.selected[0].tools, ["qa.doctor"]);
    assert.deepEqual(JSON.parse(run(selected.selected[0].tools[0], literal)), ["fixed", ...literal]);
  }
  run("qa.doctor", ["fail"], 7);
  assert.deepEqual(
    JSON.parse(cli(["tools", "list", "--task", "verify"]).stdout).map((item: any) => item.id),
    ["self:qa.doctor"],
  );
  write(
    ".agents/tools/next/tool.yaml",
    "operations:\n  fresh:\n    description: Fresh tool\n    effect: read\n    run: {command: node}\n",
  );
  assert.equal(JSON.parse(cli(["tools", "show", "fresh"]).stdout).id, "fresh");
  write(".agents/tools/next/tool.yaml", { operations: { "qa.doctor": operation } });
  assert.match(cli(["tools", "list"], 1).stderr, /Duplicate/);
  rmSync(join(root, ".agents/tools/next"), { recursive: true });
  write(".agents/tools/sdk/tool.yaml", {
    operations: {
      "test.fetch": {
        description: "Call test service",
        effect: "read",
        mcp: { server: "fixture", tool: "get", arguments: { project_id: 1 } },
      },
    },
  });
  write(
    ".agents/mcp/fixture.cjs",
    `
const lines = require('node:readline').createInterface({input:process.stdin});
const entry = {name:'get', inputSchema:{type:'object', properties:{id:{type:'integer'}}, required:['id']}};
lines.on('line', line => {
  const m=JSON.parse(line); if (!('id' in m)) return;
  const results={
    initialize: {protocolVersion:m.params?.protocolVersion,capabilities:{tools:{},resources:{}},serverInfo:{name:'fixture',version:'1'}},
    'tools/list': m.params?.cursor ? {tools:[entry]} : {tools:[],nextCursor:'again'},
    'resources/list': {resources:[{uri:'fixture://record',name:'record'}]},
    'resources/templates/list': {resourceTemplates:[]},
    'resources/read': {contents:[{uri:'fixture://record',text:'record body'}]},
    'tools/call': {isError:m.params?.arguments?.id === 0,content:[{type:'text',text:String(m.params?.arguments?.id)}]}
  };
  console.log(JSON.stringify({jsonrpc:'2.0',id:m.id,result:results[m.method]}));
});`,
  );
  write(".agents/mcp/servers.json", {
    servers: {
      fixture: { transport: "stdio", command: process.execPath, args: [".agents/mcp/fixture.cjs"] },
    },
  });
  const metadata = JSON.parse(cli(["mcp", "inspect", "fixture"]).stdout);
  assert.equal(metadata.tools[0].name, "get");
  assert.equal(metadata.resources[0].name, "record");
  assert.equal(
    JSON.parse(cli(["mcp", "read", "fixture", "fixture://record"]).stdout).contents[0].text,
    "record body",
  );
  run("test.fetch", ['{"id":12,"project_id":2}'], 1);
  assert.equal(JSON.parse(run("test.fetch", ['{"id":12}'])).content[0].text, "12");
  assert(JSON.parse(run("test.fetch", ['{"id":0}'], 1)).isError);
  assert.match(cli(["mcp", "call", "fixture", "get", '{"id":"invalid"}'], 1).stderr, /Invalid arguments/);

  const chapter = "Pinned required reference";
  write(".agents/skills/policy/SKILL.md", "# Policy");
  const refDir = ".agents/skills/policy/references/";
  write(refDir + "facts.md", chapter);
  write(refDir + "knowledge.json", {
    schema: "aidlc.knowledge-package/v3",
    version: "1",
    topics: [
      {
        capability_id: "knowledge.policy",
        topic: "Policy",
        sections: [
          {
            id: "base",
            path: "facts.md",
            digest: sha256FileDigest(chapter),
            required: true,
            description: "Base",
          },
        ],
      },
    ],
  });
  write(".agents/tools/document/tool.yaml", {
    operations: {
      render: {
        description: "Render",
        effect: "write",
        document: { protocol: "aidlc.document-host/v1", formats: ["svg:png"] },
        run: { command: "node", script: "bin/render.cjs" },
      },
    },
  });
  const renderer = `const fs = require("node:fs");
const { output } = require("./dependency.cjs");
(async () => {
  let body = "";
  for await (const chunk of process.stdin) body += chunk;
  const { change } = JSON.parse(body);
  if (change === "extra") fs.writeFileSync("bin/extra.cjs", "");
  if (change === "modified") fs.appendFileSync("bin/dependency.cjs", "\\n// modified");
  if (change === "missing") fs.unlinkSync("bin/dependency.cjs");
  console.log(JSON.stringify({ output }));
  if (process.connected) process.disconnect();
})().catch(error => { console.error(error); process.exit(1); });`;
  write(".agents/tools/document/bin/render.cjs", renderer);
  write(".agents/tools/document/bin/dependency.cjs", 'module.exports = { output: "pinned runtime" };');
  git("add", ".");
  git(
    "-c",
    "user.name=Fixture",
    "-c",
    "user.email=test@example.invalid",
    "-c",
    "commit.gpgsign=false",
    "commit",
    "-qm",
    "assets",
  );
  const revision = git("rev-parse", "HEAD");
  const pinned = new ProjectRevision(root, revision);
  const rendererPath = ".agents/tools/document/bin/render.cjs";
  const rendererBytes = Buffer.byteLength(renderer);
  assert.equal(pinned.read(rendererPath, rendererBytes).toString(), renderer);
  assert.throws(() => pinned.read(rendererPath, rendererBytes - 1), /Oversized pinned file/);
  write(refDir + "facts.md", "Local uncommitted edit");
  const args = ["policy", "--capability", "knowledge.policy", "--revision", revision];
  assert(!cli(["references", "catalog", ...args]).stdout.includes(chapter));
  assert.equal(JSON.parse(cli(["references", "load", ...args]).stdout).sections[0].content, chapter);
  const source = openDocumentTool(
    root,
    { tool: "render", revision },
    "export",
    "svg:png",
  );
  assert.equal(source.read("bin/render.cjs").toString(), renderer);
  assert.deepEqual(await source.invoke({}, 5000), { output: "pinned runtime" });
  for (const change of ["extra", "modified"]) {
    await assert.rejects(() => source.invoke({ change }, 5000), /EXPORT_UNDECLARED_OUTPUT/);
  }
  await assert.rejects(() => source.invoke({ change: "missing" }, 5000), /EXPORT_PACKAGE_DRIFT/);
  write(".agents/tools/document/bin/render.cjs", "changed");
  assert.throws(source.verify, /trusted revision/);
  git("remote", "add", "origin", "https://example.org/shared.git");
  write("module/.agents/tools/qa/tool.yaml", { operations: { "qa.doctor": operation } });
  git("init", "-q", "module");
  git("-C", "module", "remote", "add", "origin", "https://example.org/module.git");
  write(
    "AGENTS.md",
    [
      "```aidlc-rules",
      "repositories:",
      '  shared: {root: ".", remote: "https://example.org/shared.git"}',
      '  module: {root: "module", remote: "https://example.org/module.git"}',
      "shared: [shared]",
      "```",
    ].join("\n"),
  );
  assert.match(cli(["tools", "show", "qa.doctor", "--repository", "module"], 1).stderr, /Ambiguous/);
  assert.equal(JSON.parse(cli(["tools", "show", "module:qa.doctor"]).stdout).repository, "module");
  const matched = JSON.parse(cli(["tools", "list", "--repository", "module", "--match", "literal"]).stdout);
  assert.deepEqual(matched.map((tool: { id: string }) => tool.id).sort(), [
    "module:qa.doctor",
    "shared:qa.doctor",
  ]);
  git("-C", "module", "remote", "set-url", "origin", "https://example.org/other.git");
  assert.match(cli(["tools", "show", "module:qa.doctor"], 1).stderr, /origin/);
  assert(!existsSync(join(root, ".aidlc")));
  console.log(
    "PASS: offline workflow selection, automatic discovery, literal argv and exit status, direct paginated MCP and resources, pinned skill chapters and document runtime",
  );
} finally {
  rmSync(root, { recursive: true, force: true });
}
