/** Read-only method catalog, raw lookup, and entry-aware loading. */
import { readFileSync, lstatSync, realpathSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
const root = new URL("../", import.meta.url);
/** Defined as `true` only inside the self-contained portable bundle, where every module shares one URL. */
const byteLimit = 64 * 1024;
const commonRulesPath = "knowledge/protocols/host-execution.md";
const methodPreambles = /^<!-- aidlc:standalone -->[^\r\n]*(?:\r?\n){1,2}|^未加载时先读\[共用规则\]\(\.\.\/\.\.\/knowledge\/protocols\/host-execution\.md\)，已加载则复用。\r?\n\r?\n/gm;
const usage = "methods [read <method-id> | load <method-id> [--rules-loaded]]";

export function methodCatalog() {
  return JSON.parse(readFileSync(new URL("knowledge/methods.json", root), "utf8")) as { id: string; description: string; path: string }[];
}

function methodSource(id: string) {
  const source = `skills/${id}/SKILL.md`;
  if (!/^aidlc-[a-z-]+$/.test(id) || !methodCatalog().some(method => method.id === id && method.path === source)) {
    throw Error("Unknown method; use methods to inspect the catalog");
  }
  const file = new URL(source, root);
  const stat = lstatSync(file);
  if (!stat.isFile() || stat.size > byteLimit) throw Error("Unsafe method file");
  const content = readFileSync(file, "utf8");
  return { id, source, content };
}

export function readMethod(id: string) {
  return methodSource(id).content;
}

export function loadMethod(id: string, rulesLoaded = false) {
  const method = methodSource(id);
  method.content = method.content.replace(methodPreambles, "");
  if (!method.content.trim()) throw Error(`Method body is empty: ${id}`);
  if (rulesLoaded) return { method };
  return { commonRules: { source: commonRulesPath, content: readFileSync(new URL(commonRulesPath, root), "utf8") }, method };
}

function loadEvidence(declaration: string) {
  const paths: unknown = JSON.parse(declaration);
  if (!Array.isArray(paths) || !paths.every(path => typeof path === "string" && path && !isAbsolute(path))) {
    throw Error("AIDLC_METHOD_EVIDENCE must list workspace-relative files");
  }
  const workspace = realpathSync(process.cwd());
  const inside = (file: string) => {
    const path = relative(workspace, file);
    return path !== ".." && !path.startsWith(".." + sep) && !isAbsolute(path);
  };
  const evidence = new Map<string, { source: string; content: string }>();
  let size = 0;
  for (const path of paths) {
    const requested = resolve(workspace, path);
    if (!inside(requested)) throw Error("Evidence path outside the workspace");
    const file = realpathSync(requested);
    if (!inside(file)) throw Error("Evidence target outside the workspace");
    if (evidence.has(file)) continue;
    const stat = lstatSync(file);
    size += stat.size;
    if (!stat.isFile() || size > byteLimit) throw Error("Unsafe method evidence or evidence exceeds 64 KiB");
    evidence.set(file, { source: relative(workspace, file).split(sep).join("/"), content: readFileSync(file, "utf8") });
  }
  return [...evidence.values()];
}

export function runMethodsCli(args: string[]) {
  if (!args.length || (args.length === 1 && args[0] === "--help")) return console.log(JSON.stringify(methodCatalog(), null, 2));
  const [command, id, option] = args;
  if (id && args.length <= 3) {
    if (command === "read" && option === undefined) return console.log(readMethod(id));
    if (command === "load" && (option === undefined || option === "--rules-loaded")) {
      const bundle = loadMethod(id, option === "--rules-loaded");
      const evidence = process.env.AIDLC_METHOD_EVIDENCE;
      return console.log(JSON.stringify(evidence === undefined ? bundle : { ...bundle, evidence: loadEvidence(evidence) }));
    }
  }
  throw Error(usage);
}

if ((import.meta as ImportMeta & { main: boolean }).main) {
  try { runMethodsCli(process.argv.slice(2)); }
  catch (error) { console.error(error instanceof Error ? error.message : String(error)); process.exitCode = 1; }
}
