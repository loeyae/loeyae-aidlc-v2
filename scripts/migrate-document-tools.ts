/** One-time import from the document package checkout into standard project tools. */
import { parseArgs, isDeepStrictEqual } from "node:util";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { ProjectRevision } from "../core/tools/aidlc-project-revision.js";
import { parseProjectYaml, confined } from "../core/tools/aidlc-project-rules.js";
import { parseToolManifest } from "../core/tools/aidlc-project-tools.js";
import { sha256FileDigest } from "../core/tools/aidlc-digest.js";

const packages = [
  {
    folder: "document-render",
    id: "document.render",
    extension: "aidlc.document",
    protocol: "aidlc.document-host/v1",
  },
  {
    folder: "docx-style",
    id: "document.docx-style",
    extension: "aidlc.docx-style",
    protocol: "aidlc.docx-host/v1",
  },
];
const extensionSchema = z.object({
  schema: z.string(),
  execution: z.literal("explicit-trusted-host"),
  version: z.string(),
  platforms: z.array(z.string()).min(1),
  formats: z.array(z.string()).optional(),
  files: z.record(z.string(), z.string().regex(/^sha256:[a-f0-9]{64}$/)),
});
const packageSchema = z.object({
  schema: z.literal("aidlc.provider/v1.1"),
  version: z.string(),
  name: z.string(),
  capabilities: z.array(z.string()),
  entrypoint: z.object({ path: z.string() }),
  extensions: z.record(z.string(), z.unknown()),
});

function importContents(pinned: ProjectRevision, pkg: (typeof packages)[number]) {
  const prefix = "providers/" + pkg.folder + "/";
  const raw = pinned.read(prefix + "provider.yaml", 256 * 1024);
  const manifest = packageSchema.parse(parseProjectYaml(raw.toString("utf8"), prefix + "provider.yaml"));
  const host = extensionSchema.parse(manifest.extensions[pkg.extension]);
  if (
    host.schema !== pkg.protocol ||
    host.version !== manifest.version ||
    !manifest.capabilities.includes(pkg.id) ||
    !Object.hasOwn(host.files, manifest.entrypoint.path)
  )
    throw Error("Invalid document host declaration: " + pkg.folder);
  const entries = Object.keys(host.files);
  if (
    entries.length < 1 ||
    entries.length > 16 ||
    !entries.every((name) => /^bin\/[a-zA-Z0-9_.-]+$/.test(name))
  )
    throw Error("Unexpected document runtime file set");
  const files = new Map<string, Buffer>();
  for (const name of entries) {
    const bytes = pinned.read(prefix + name, 16 * 1024 * 1024);
    if (sha256FileDigest(bytes) !== host.files[name])
      throw Error("Document package digest mismatch: " + name);
    files.set(name, bytes);
  }
  const tool =
    JSON.stringify(
      {
        operations: {
          [pkg.id]: {
            description: manifest.name,
            tasks: ["document-export"],
            effect: "mixed",
            run: { command: "node", script: manifest.entrypoint.path },
            document: {
              protocol: host.schema,
              platforms: host.platforms,
              ...(host.formats && { formats: host.formats }),
            },
          },
        },
      },
      null,
      2,
    ) + "\n";
  parseToolManifest(tool, pkg.folder);
  files.set("tool.yaml", Buffer.from(tool));
  files.set(
    "UPSTREAM.md",
    Buffer.from("Imported from `" + prefix + "` at Git commit `" + pinned.revision + "`.\n"),
  );
  files.set("sbom.spdx.json", pinned.read(prefix + "sbom.spdx.json", 4 * 1024 * 1024));
  if (pkg.folder === "document-render")
    files.set("THIRD-PARTY-NOTICES.txt", pinned.read(prefix + "THIRD-PARTY-NOTICES.txt", 4 * 1024 * 1024));
  return files;
}

function sameDirectory(target: string, expected: Map<string, Buffer>): boolean {
  const rootEntries = [...new Set([...expected.keys()].map((name) => name.split("/")[0]))].sort();
  if (
    !lstatSync(target).isDirectory() ||
    !isDeepStrictEqual(readdirSync(target).sort(), rootEntries) ||
    !lstatSync(join(target, "bin")).isDirectory() ||
    readdirSync(join(target, "bin")).length + rootEntries.length - 1 !== expected.size
  )
    return false;
  return [...expected].every(([name, bytes]) => {
    const file = join(target, name);
    return existsSync(file) && lstatSync(file).isFile() && readFileSync(file).equals(bytes);
  });
}

export function importDocumentTools(checkout: string, revision: string, project: string) {
  const pinned = new ProjectRevision(realpathSync(checkout), revision);
  const plans = packages.map((pkg) => ({ folder: pkg.folder, files: importContents(pinned, pkg) }));
  const root = realpathSync(project);
  for (const dir of [join(root, ".agents"), join(root, ".agents", "tools")]) {
    if (!existsSync(dir)) mkdirSync(dir);
    if (!lstatSync(dir).isDirectory() || confined(root, dir) !== dir)
      throw Error("Expected a canonical project tools directory");
  }
  const directory = join(root, ".agents", "tools");
  for (const { folder, files } of plans) {
    const target = join(directory, folder);
    if (existsSync(target) && !sameDirectory(target, files)) throw Error("Existing tool differs: " + target);
  }
  // Stage outside discovery. Identical imports may be safely retried.
  const stage = mkdtempSync(join(root, ".aidlc-document-import-"));
  try {
    for (const { folder, files } of plans) {
      const target = join(directory, folder);
      if (existsSync(target) && sameDirectory(target, files)) continue;
      const next = join(stage, folder);
      mkdirSync(join(next, "bin"), { recursive: true });
      for (const [name, bytes] of files) writeFileSync(join(next, name), bytes, { flag: "wx" });
      try {
        renameSync(next, target);
      } catch (error) {
        if (!existsSync(target) || !sameDirectory(target, files)) throw error;
      }
    }
  } finally {
    rmSync(stage, { force: true, recursive: true });
  }
  return plans.map(({ folder }) => join(directory, folder));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { values } = parseArgs({
      options: { checkout: { type: "string" }, revision: { type: "string" }, project: { type: "string" } },
    });
    if (!values.checkout || !values.project || !values.revision)
      throw Error("Supply --checkout <source> --revision <trusted commit> --project <target>");
    console.log(JSON.stringify(importDocumentTools(values.checkout, values.revision, values.project)));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
