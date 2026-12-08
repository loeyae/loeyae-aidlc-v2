/** Read-only method catalog, raw lookup, and entry-aware loading. */
import { readFileSync, lstatSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const commonRulesPath = "knowledge/protocols/host-execution.md";
const commonRulePreamble = "未加载时先读[共用规则](../../knowledge/protocols/host-execution.md)，已加载则复用。";
const usage = "methods [read <method-id> | load <method-id> [--rules-loaded]]";

export function methodCatalog() {
  return JSON.parse(readFileSync(resolve(root, "knowledge/methods.json"), "utf8")) as { id: string; description: string; path: string }[];
}

function methodSource(id: string) {
  const source = `skills/${id}/SKILL.md`;
  if (!/^aidlc-[a-z-]+$/.test(id) || !methodCatalog().some(method => method.id === id && method.path === source)) {
    throw Error("Unknown method; use methods to inspect the catalog");
  }
  const file = resolve(root, source);
  const stat = lstatSync(file);
  if (!stat.isFile() || stat.size > 64 * 1024) throw Error("Unsafe method file");
  return { id, source, content: readFileSync(file, "utf8") };
}

export function readMethod(id: string) {
  return methodSource(id).content;
}

export function loadMethod(id: string, rulesLoaded = false) {
  const method = methodSource(id);
  // Directly discovered SKILL files carry lookup instructions. The bundle already did that work.
  method.content = method.content
    .replace(/^<!-- aidlc:standalone -->[^\r\n]*(?:\r?\n){1,2}/m, "")
    .replace(commonRulePreamble + "\r\n\r\n", "")
    .replace(commonRulePreamble + "\n\n", "");
  if (rulesLoaded) return { method };
  return { commonRules: { source: commonRulesPath, content: readFileSync(resolve(root, commonRulesPath), "utf8") }, method };
}

export function runMethodsCli(args: string[]) {
  if (!args.length || (args.length === 1 && args[0] === "--help")) { console.log(JSON.stringify(methodCatalog(), null, 2)); return; }
  const [command, id, ...options] = args;
  if (command === "read" && id && options.length === 0) {
    console.log(readMethod(id));
    return;
  }
  if (command === "load" && id && (options.length === 0 || (options.length === 1 && options[0] === "--rules-loaded"))) {
    console.log(JSON.stringify(loadMethod(id, options.length === 1)));
    return;
  }
  throw Error(usage);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { runMethodsCli(process.argv.slice(2)); }
  catch (error) { console.error(error instanceof Error ? error.message : String(error)); process.exitCode = 1; }
}
