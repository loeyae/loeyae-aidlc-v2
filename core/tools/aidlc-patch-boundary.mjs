/** Session-local Codex hooks for a repair whose successful patch ends tool use. */
import { appendFileSync, existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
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

export function patchBoundary(event, { directory, target, announce = true }) {
  const { hook_event_name: phase, session_id: session, turn_id: turn, tool_use_id: id, tool_name: tool } = event;
  if (!session || !turn || !id || !tool) throw Error("Missing Codex tool identity");
  const closed = join(directory, "closed.json");
  const active = join(directory, "active.json");
  const audit = (action, reason) => appendFileSync(join(directory, "audit.jsonl"), JSON.stringify({ action, session, turn, id, tool, reason }) + "\n");
  const deny = (reason, action = "denied") => { audit(action, reason); return denied(reason); };

  if (phase === "PreToolUse") {
    if (existsSync(closed)) return deny(sealedReason, "deniedAfterPatch");
    const patch = isTargetPatch(event, target);
    if (tool === "apply_patch" && !patch) return deny("Only an update to the authorized target is allowed in this repair.");
    try {
      writeFileSync(active, JSON.stringify({ session, turn, id, patch }), { flag: "wx" });
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      return deny("Wait for the current repair tool to complete before another tool call.");
    }
    if (existsSync(closed)) {
      unlinkSync(active);
      return deny(sealedReason, "deniedAfterPatch");
    }
    return;
  }

  if (phase !== "PostToolUse") throw Error("Unexpected patch boundary hook event");
  const pending = JSON.parse(readFileSync(active, "utf8"));
  if (pending.session !== session || pending.turn !== turn || pending.id !== id) throw Error("Unmatched repair tool completion");
  if (!pending.patch) {
    unlinkSync(active);
    return;
  }

  const status = typeof event.tool_response === "string" && event.tool_response.match(/^Exit code: (-?\d+)\b/);
  if (!status) throw Error("Unknown patch result; further tool calls remain closed");
  if (Number(status[1]) !== 0) {
    audit("patchFailed");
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
