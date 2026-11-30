import { ProjectRevision } from "./aidlc-project-revision.js";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { ProjectRules, confined } from "./aidlc-project-rules.js";
import { resolveTool, parseToolManifest } from "./aidlc-project-tools.js";
import { sha256FileDigest, jsonDigest } from "./aidlc-digest.js";

export interface DocumentSourceOptions {
  tool?: string;
  revision?: string;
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
  return {
    name,
    entrypoint: run.script,
    files,
    digest: jsonDigest({ revision, files, manifest: sha256FileDigest(manifest) }),
    revision,
    read: (file: string) => bytes.get(file)!,
    verify,
  };
}
