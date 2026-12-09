/** Read-only method catalog, raw lookup, and entry-aware loading. */
import { readFileSync, lstatSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = new URL("../", import.meta.url);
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
  if (!stat.isFile() || stat.size > 64 * 1024) throw Error("Unsafe method file");
  return { id, source, content: readFileSync(file, "utf8") };
}

export function readMethod(id: string) {
  return methodSource(id).content;
}

export function loadMethod(id: string, rulesLoaded = false) {
  const method = methodSource(id);
  method.content = method.content.replace(methodPreambles, "");
  if (rulesLoaded) return { method };
  return { commonRules: { source: commonRulesPath, content: readFileSync(new URL(commonRulesPath, root), "utf8") }, method };
}

export function runMethodsCli(args: string[]) {
  if (!args.length || (args.length === 1 && args[0] === "--help")) return console.log(JSON.stringify(methodCatalog(), null, 2));
  const [command, id, option] = args;
  if (id && args.length <= 3) {
    if (command === "read" && option === undefined) return console.log(readMethod(id));
    if (command === "load" && (option === undefined || option === "--rules-loaded")) {
      return console.log(JSON.stringify(loadMethod(id, option === "--rules-loaded")));
    }
  }
  throw Error(usage);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { runMethodsCli(process.argv.slice(2)); }
  catch (error) { console.error(error instanceof Error ? error.message : String(error)); process.exitCode = 1; }
}
