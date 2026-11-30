import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { parseArgs } from "node:util";
import { constants } from "node:os";
import { z } from "zod";
import { confined, parseProjectYaml, ProjectRules } from "./aidlc-project-rules.js";

const id = z.string().regex(/^[a-z][a-z0-9.-]*$/);
const local = z.strictObject({
  command: z.string().min(1),
  script: z.string().optional(),
  args: z.array(z.string()).default([]),
  repository: id.optional(),
  cwd: z.string().default("."),
});
const remote = z.strictObject({
  server: z.string().regex(/^[a-z][a-z0-9_.-]*$/),
  tool: z.string().min(1),
  arguments: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])).default({}),
});
const fields = {
  description: z.string().min(1),
  tasks: z.array(z.string().min(1)).default([]),
  usage: z.string().optional(),
  category: z.enum(["tool", "workflow"]).optional(),
  effect: z.enum(["read", "write", "mixed"]),
};
const documentHost = z.discriminatedUnion("protocol", [
  z.strictObject({
    protocol: z.literal("aidlc.document-host/v1"),
    formats: z.array(z.enum(["md:docx", "md:pdf", "svg:png"])).min(1),
    platforms: z.array(z.string()).min(1).optional(),
  }),
  z.strictObject({
    protocol: z.literal("aidlc.docx-host/v1"),
    platforms: z.array(z.string()).min(1).optional(),
  }),
]);
const operation = z.union([
  z.strictObject({ ...fields, run: local, document: documentHost.optional() }),
  z.strictObject({ ...fields, mcp: remote }),
]);
const manifest = z.strictObject({ operations: z.record(id, operation) });
type Operation = z.infer<typeof operation>;
type Tool = { id: string; repository: string; source: string; operation: Operation };

export function parseToolManifest(source: string, file: string) {
  return manifest.parse(parseProjectYaml(source, file)).operations;
}

export function projectTools(rules: ProjectRules, repositories: string[]): Tool[] {
  const selected = repositories.length
    ? repositories
    : Object.keys(rules.repositories).filter((key) => rules.repositories[key].root === ".");
  const found = new Map<string, Tool>();
  for (const repo of new Set([...rules.shared, ...selected])) {
    const root = rules.root(repo),
      directory = path.join(root, ".agents/tools");
    if (!existsSync(directory)) continue;
    for (const entry of readdirSync(confined(root, directory), { withFileTypes: true })) {
      if (entry.isSymbolicLink()) throw Error(`Use a canonical tool directory: ${entry.name}`);
      if (!entry.isDirectory()) continue;
      const file = path.join(directory, entry.name, "tool.yaml");
      if (!existsSync(file)) continue;
      const source = confined(directory, file);
      if (source !== file || statSync(source).size > 256 * 1024)
        throw Error(`Invalid tool manifest: ${file}`);
      const operations = parseToolManifest(readFileSync(source, "utf8"), file);
      for (const [name, operation] of Object.entries(operations)) {
        const qualified = repo + ":" + name;
        if (found.has(qualified)) throw Error(`Duplicate tool: ${qualified}`);
        found.set(qualified, { id: name, repository: repo, source, operation });
      }
    }
  }
  return [...found.values()].sort(
    (a, b) => a.id.localeCompare(b.id) || a.repository.localeCompare(b.repository),
  );
}

export function resolveTool(rules: ProjectRules, name: string, repositories: string[]) {
  const parts = name.split(":");
  if (parts.length === 2 && repositories.length && ![...rules.shared, ...repositories].includes(parts[0]))
    throw Error("Tool repository outside the selected scope: " + parts[0]);
  const catalog = projectTools(rules, parts.length === 2 ? [parts[0]] : repositories);
  const matches = catalog.filter((t) =>
    parts.length === 2 ? t.repository + ":" + t.id === name : t.id === name,
  );
  if (!matches.length) throw Error(`Unknown project tool: ${name}`);
  if (matches.length > 1)
    throw Error(`Ambiguous tool: use ${matches.map((t) => t.repository + ":" + t.id).join(" or ")}`);
  return matches[0];
}

export async function runProjectTools(
  args: string[],
  prepareCommand: (
    command: string,
    args: string[],
  ) => {
    command: string;
    args: string[];
    windowsVerbatimArguments?: boolean;
  },
) {
  const usage =
    "tools list [--task <task>] [--match <text>] | show <id> | run <id> [--project <root>] [--repository <id>] -- <arguments>";
  if (!args.length || args[0] === "--help") {
    console.log(usage);
    return;
  }
  const split = args.indexOf("--");
  const forwarded = split < 0 ? [] : args.slice(split + 1);
  const { positionals, values } = parseArgs({
    args: split < 0 ? args : args.slice(0, split),
    allowPositionals: true,
    options: {
      project: { type: "string" },
      repository: { type: "string", multiple: true },
      task: { type: "string" },
      match: { type: "string" },
    },
  });
  const rules = new ProjectRules(values.project ?? process.cwd()),
    repos = values.repository ?? [];
  const [mode, name] = positionals;
  if (mode === "list" && positionals.length === 1 && split < 0) {
    const query = values.match?.toLowerCase();
    const tools = projectTools(rules, repos).filter(
      (t) =>
        (!values.task || t.operation.tasks.includes(values.task)) &&
        (!query ||
          [t.id, t.operation.description, ...t.operation.tasks].some((text) =>
            text.toLowerCase().includes(query),
          )),
    );
    console.log(
      JSON.stringify(
        tools.map((t) => ({
          id: t.repository + ":" + t.id,
          description: t.operation.description,
          tasks: t.operation.tasks,
          effect: t.operation.effect,
        })),
      ),
    );
    return;
  }
  if (
    !["show", "run"].includes(mode) ||
    positionals.length !== 2 ||
    values.task ||
    values.match ||
    (mode === "show" && split >= 0)
  )
    throw Error(usage);
  const tool = resolveTool(rules, name, repos);
  if (mode === "show") {
    console.log(JSON.stringify(tool));
    return;
  }
  if ("mcp" in tool.operation) {
    if (forwarded.length > 1) throw Error("Supply one JSON object to an MCP operation");
    const { inputObject, invokeProjectMcp, printMcpResult } = await import("./aidlc-project-mcp.js");
    const { server, tool: member, arguments: fixed } = tool.operation.mcp;
    const input = inputObject(forwarded[0]);
    for (const [key, value] of Object.entries(fixed)) {
      if (Object.hasOwn(input, key) && input[key] !== value)
        throw Error("Cannot override project MCP argument: " + key);
    }
    printMcpResult(
      await invokeProjectMcp(rules.project, server, {
        kind: "call",
        tool: member,
        input: { ...input, ...fixed },
      }),
    );
    return;
  }
  if (tool.operation.document)
    throw Error(
      "Use " +
        (tool.operation.document.protocol === "aidlc.document-host/v1" ? "export" : "docx") +
        " with --tool " +
        name +
        " --revision <trusted-commit> for this document tool",
    );
  const run = tool.operation.run,
    root = rules.root(run.repository ?? tool.repository);
  const cwd = rules.verifyToolLocation(run.repository ?? tool.repository, path.resolve(root, run.cwd));
  const argv = [...run.args];
  if (run.script)
    argv.unshift(
      rules.verifyToolLocation(tool.repository, path.resolve(path.dirname(tool.source), run.script)),
    );
  const spec = prepareCommand(run.command, [...argv, ...forwarded]);
  const result = spawnSync(spec.command, spec.args, {
    windowsVerbatimArguments: spec.windowsVerbatimArguments,
    cwd,
    shell: false,
    stdio: "inherit",
    windowsHide: true,
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? (result.signal ? 128 + constants.signals[result.signal] : 1);
}
