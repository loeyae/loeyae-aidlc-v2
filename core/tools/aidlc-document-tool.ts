import { ProjectRevision } from "./aidlc-project-revision.js";
import { randomUUID } from "node:crypto";
import { lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { ProjectRules, confined } from "./aidlc-project-rules.js";
import { resolveTool, parseToolManifest } from "./aidlc-project-tools.js";
import { sha256FileDigest, jsonDigest } from "./aidlc-digest.js";
import { runTrustedHost } from "./aidlc-trusted-host.js";

export interface DocumentSourceOptions {
  tool?: string;
  revision?: string;
}

export function documentArgValue(argv: string[], index: number): string {
  const value = argv[index + 1];
  if (!value || value.startsWith("--")) throw Error(`${argv[index]} requires a value`);
  return value;
}

export function documentArgs(argv: string[], extra: string[] = []) {
  const keys = ["--tool", "--revision", "--project", ...extra];
  const args: string[] = [], dispatch: Record<string, string> = {};
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    if (keys.includes(key)) {
      if (dispatch[key]) throw Error(`duplicate option: ${key}`);
      dispatch[key] = documentArgValue(argv, i);
      i++;
    } else args.push(key);
  }
  return { args, dispatch };
}

// Existing document packages use a self-contained Node entry in bin/ and emit a candidate on stdout.
export function openDocumentTool(
  project: string,
  { tool: name, revision }: DocumentSourceOptions,
  kind: "export" | "docx",
  format?: string,
) {
  if (!name || !revision) throw Error("NEEDS_CAPABILITY: explicitly authorize --tool <id> --revision <trusted-commit>");
  const rules = new ProjectRules(project),
    tool = resolveTool(rules, name, []);
  const root = rules.root(tool.repository),
    directory = path.dirname(tool.source);
  const pinned = new ProjectRevision(root, revision);
  const prefix = path.relative(root, directory).split(path.sep).join("/") + "/";
  const manifest = pinned.read(prefix + "tool.yaml", 256 * 1024);
  const operation = parseToolManifest(manifest.toString("utf8"), tool.source)[tool.id];
  const host = operation && "run" in operation ? operation.document : undefined;
  if (
    !host ||
    host.protocol !== (kind === "export" ? "aidlc.document-host/v1" : "aidlc.docx-host/v1") ||
    (host.platforms && !host.platforms.includes(process.platform + "-" + process.arch)) ||
    (host.protocol === "aidlc.document-host/v1" && !host.formats.some((value) => value === format))
  )
    throw Error("NEEDS_CAPABILITY: unsupported document tool, platform or format");
  const run = "run" in operation ? operation.run : undefined;
  if (
    !run ||
    run.command !== "node" ||
    !run.script?.match(/^bin\/[a-zA-Z0-9_-]+\.(js|cjs|mjs)$/) ||
    run.args.length ||
    run.repository ||
    run.cwd !== "."
  )
    throw Error("Unsupported document tool entry");
  const entries = pinned.files(prefix + "bin");
  if (!entries.length || entries.length > 16) throw Error("Unexpected document runtime file count");
  const bytes = new Map<string, Buffer>();
  for (const file of entries) bytes.set("bin/" + file, pinned.read(prefix + "bin/" + file, 16 * 1024 * 1024));
  if (!bytes.has(run.script)) throw Error("Document tool entry is absent in pinned revision");
  const verify = () => {
    if (!readFileSync(confined(root, tool.source)).equals(manifest))
      throw Error("Document tool manifest differs from trusted revision");
    const bin = confined(directory, path.join(directory, "bin"));
    if (bin !== path.join(directory, "bin") || readdirSync(bin).length !== bytes.size)
      throw Error("Document tool runtime drift");
    for (const [name, data] of bytes) {
      const file = path.join(directory, name);
      if (!lstatSync(file).isFile() || !readFileSync(file).equals(data))
        throw Error("Document tool runtime differs from trusted revision");
    }
  };
  verify();
  const files = Object.fromEntries([...bytes].map(([name, data]) => [name, sha256FileDigest(data)]));
  const digest = jsonDigest({ revision, files, manifest: sha256FileDigest(manifest) });
  return {
    name,
    entrypoint: run.script,
    files,
    digest,
    revision,
    read: (file: string) => bytes.get(file)!,
    verify,
    binding(context: { project_id: string; stage: string; scope: string }, inputs: Record<string, string>) {
      return { ...context, invocation: randomUUID(), tool: name, tool_digest: digest, source_commit: revision, inputs };
    },
    async invoke(request: unknown, timeout: number) {
      const docx = kind === "docx";
      const label = docx ? "DOCX" : "EXPORT";
      if (docx && bytes.size !== 1) throw Error("DOCX_PACKAGE_INVALID: expected one self-contained runtime");
      const session = mkdtempSync(path.join(realpathSync(tmpdir()), `aidlc-${docx ? "docx" : "document"}-host-`));
      try {
        const bin = path.join(session, "bin");
        mkdirSync(bin);
        for (const [file, data] of bytes) {
          if (sha256FileDigest(data) !== files[file]) throw Error(`${label}_PACKAGE_DRIFT`);
          writeFileSync(path.join(session, file), data, { flag: "wx" });
        }
        const { stdout } = await runTrustedHost(path.join(session, run.script!), session, JSON.stringify(request), timeout);
        const rootEntries = readdirSync(session, { withFileTypes: true });
        if (rootEntries.length !== 1 || rootEntries[0].name !== "bin" || !rootEntries[0].isDirectory()) {
          if (!docx && !rootEntries.length) throw Error("EXPORT_PACKAGE_DRIFT: missing runtime file");
          throw Error(`${label}_UNDECLARED_OUTPUT`);
        }
        const staged = readdirSync(bin);
        if (docx && staged.length !== bytes.size) throw Error("DOCX_UNDECLARED_OUTPUT");
        for (const entry of staged) {
          const expected = bytes.get(`bin/${entry}`);
          const file = path.join(bin, entry), stat = lstatSync(file);
          if (!expected || !stat.isFile() || stat.size !== expected.length || !readFileSync(file).equals(expected)) {
            throw Error(docx ? "DOCX_PACKAGE_DRIFT" : "EXPORT_UNDECLARED_OUTPUT");
          }
        }
        if (staged.length !== bytes.size) throw Error("EXPORT_PACKAGE_DRIFT: missing runtime file");
        return JSON.parse(stdout);
      } finally {
        rmSync(session, { recursive: true, force: true });
      }
    },
  };
}
