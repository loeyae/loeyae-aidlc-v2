/** Session-local Codex hooks for a repair whose successful patch ends tool use. */
import { appendFileSync, existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const sealedReason = "The authorized patch succeeded. Report from the patch and existing evidence. Further tool calls are closed.";
const denied = reason => ({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: reason } });

function isTargetPatch({ cwd, tool_name, tool_input }, target) {
  if (tool_name !== "apply_patch" || typeof tool_input?.command !== "string") return false;
  const lines = tool_input.command.split(/\r?\n/).filter(line => /^\*\*\* (?:Update File:|Add File:|Delete File:|Move to:)/.test(line));
  const prefix = "*** Update File: ";
  if (lines.length !== 1 || !lines[0].startsWith(prefix)) return false;
  const file = resolve(cwd, lines[0].slice(prefix.length));
  return process.platform === "win32" ? file.toLowerCase() === target.toLowerCase() : file === target;
}

const methodLoad = /\baidlc-methods\.ts["']?\s+load\b/i;
const directRead = /(?:^|[;&|\r\n(])\s*(?:get-content|gc|cat|type)\b([^;&|\r\n]*)/gi;

function readsEvidence(command, sources) {
  const names = sources.map(path => basename(path).toLowerCase());
  return [...command.matchAll(directRead)].some(([, args]) => {
    const tokens = args.toLowerCase().split(/[\s"'(),\\/]+/);
    return names.some(name => tokens.includes(name));
  });
}

function includesEvidence(response, sources) {
  const line = typeof response === "string" && response.trim().split(/\r?\n/)
    .find(value => value.startsWith('{"commonRules":') || value.startsWith('{"method":'));
  if (!line) return false;
  try {
    const { evidence } = JSON.parse(line);
    return Array.isArray(evidence) && sources.every(source => evidence.some(file =>
      file?.source === source && typeof file.content === "string"));
  } catch {
    return false;
  }
}

export function patchBoundary(event, { directory, target, announce = true, evidence = [] }) {
  const { hook_event_name: phase, session_id: session, turn_id: turn, tool_use_id: id, tool_name: tool } = event;
  if (!session || !turn || !id || !tool) throw Error("Missing Codex tool identity");
  const closed = join(directory, "closed.json");
  const active = join(directory, "active.json");
  const delivered = join(directory, "evidence-delivered");
  const audit = (action, reason) => appendFileSync(join(directory, "audit.jsonl"), JSON.stringify({ action, session, turn, id, tool, reason }) + "\n");
  const deny = (reason, action = "denied") => { audit(action, reason); return denied(reason); };

  if (phase === "PreToolUse") {
    if (existsSync(closed)) return deny(sealedReason, "deniedAfterPatch");
    const patch = isTargetPatch(event, target);
    if (tool === "apply_patch" && !patch) return deny("Only an update to the authorized target is allowed in this repair.");
    const command = tool === "Bash" ? event.tool_input?.command : undefined;
    const inScope = evidence.length > 0 && typeof command === "string";
    const loadsEvidence = inScope && methodLoad.test(command);
    try {
      writeFileSync(active, JSON.stringify({ session, turn, id, patch, loadsEvidence }), { flag: "wx" });
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      return deny("Wait for the current repair tool to complete before another tool call.");
    }
    if (existsSync(closed)) {
      unlinkSync(active);
      return deny(sealedReason, "deniedAfterPatch");
    }
    if (inScope && (loadsEvidence || readsEvidence(command, evidence)) && existsSync(delivered)) {
      unlinkSync(active);
      return deny("The method output already contains the requested evidence. Use it and run the original checks directly.", "deniedEvidenceRead");
    }
    return;
  }

  if (phase !== "PostToolUse") throw Error("Unexpected patch boundary hook event");
  const pending = JSON.parse(readFileSync(active, "utf8"));
  if (pending.session !== session || pending.turn !== turn || pending.id !== id) throw Error("Unmatched repair tool completion");
  if (!pending.patch) {
    if (pending.loadsEvidence && includesEvidence(event.tool_response, evidence)) {
      writeFileSync(delivered, "", { flag: "wx" });
      audit("evidenceDelivered");
    }
    unlinkSync(active);
    return;
  }

  const status = typeof event.tool_response === "string" && event.tool_response.match(/^Exit code: (-?\d+)\b/);
  if (!status) throw Error("Unknown patch result; further tool calls remain closed");
  if (Number(status[1]) !== 0) {
    audit("patchFailed");
    if (existsSync(delivered)) unlinkSync(delivered);
    unlinkSync(active);
    return;
  }

  writeFileSync(closed, JSON.stringify({ session, turn, id, target }), { flag: "wx" });
  audit("sealed");
  unlinkSync(active);
  if (announce) return { hookSpecificOutput: { hookEventName: "PostToolUse", additionalContext: sealedReason } };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  let event;
  try {
    event = JSON.parse(readFileSync(0, "utf8"));
    const config = JSON.parse(Buffer.from(process.argv[2], "base64url").toString("utf8"));
    const response = patchBoundary(event, config);
    if (response) console.log(JSON.stringify(response));
  } catch (error) {
    if (event?.hook_event_name === "PreToolUse" || !event) console.log(JSON.stringify(denied("The repair tool boundary could not be verified.")));
    else { console.error(error.message); process.exitCode = 1; }
  }
}
