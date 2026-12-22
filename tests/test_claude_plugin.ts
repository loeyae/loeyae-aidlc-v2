// Claude Code / Claude Desktop plugin: release metadata, default-entry hook, shared tool layout.
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist/claude");
const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));

// Release metadata follows package.json; Claude Desktop refuses plugins with a top-level bin/.
const plugin = JSON.parse(readFileSync(path.join(dist, ".claude-plugin/plugin.json"), "utf8"));
assert.equal(plugin.name, "loeyae-aidlc");
assert.equal(plugin.version, pkg.version);
assert(!existsSync(path.join(dist, "bin")), "top-level bin/ blocks Claude Desktop installs");
assert(!existsSync(path.join(dist, "CLAUDE.md")), "plugin-root CLAUDE.md is not loaded by Claude");

// SessionStart pointer: exec-free echo, no runtime needed, never blocks.
const hooks = JSON.parse(readFileSync(path.join(dist, "hooks/hooks.json"), "utf8"));
const [group] = hooks.hooks.SessionStart;
assert.equal(group.matcher, "startup|clear|compact");
assert.deepEqual(Object.keys(hooks.hooks), ["SessionStart"], "only a context hook; no blocking events");
const [hook] = group.hooks;
assert.equal(hook.type, "command");
assert(!hook.onFailure && !hook.args, "the pointer hook must stay fail-open shell echo");
assert.match(hook.command, /^echo '[^']*loeyae-aidlc skill first[^']*'$/);

// Entry and methods keep the shared layout: relative tools under <入口目录>, global CLI for npm-dependent commands.
const skills = readdirSync(path.join(dist, "skills"));
const entry = readFileSync(path.join(dist, "skills/loeyae-aidlc/SKILL.md"), "utf8");
assert.match(entry, /^description: ".*(开发需求|缺陷修复).*"$/m, "entry description must say when to use it");
assert.match(entry, /node "<入口目录>\/\.\.\/\.\.\/tools\/aidlc-methods\.ts" load <方法ID> --rules-loaded/);
assert.match(entry, /node "<入口目录>\/\.\.\/\.\.\/tools\/aidlc-query\.mjs" protocol/);
assert.match(entry, /`tools\/` 的父目录是 `<分发根>`/);
assert(!existsSync(path.join(dist, "tools/aidlc.mjs")), "tools stay unbundled, as for every other host");
for (const id of skills) {
  const text = readFileSync(path.join(dist, "skills", id, "SKILL.md"), "utf8");
  assert(!/\$\{CLAUDE_PLUGIN_ROOT\}/.test(text), `${id}: no Claude-only path variable`);
  const source = path.join(root, "core/skills", id, "SKILL.md");
  if (!existsSync(source)) continue;
  const original = readFileSync(source, "utf8");
  if (/^triggers:/m.test(original)) assert.match(text, /^when_to_use: "/m, id);
  assert.equal(text, original.replace(/^triggers:[ \t]*(.+?)[ \t]*$/m, (_l, p) => `when_to_use: ${JSON.stringify(`用户提到以下内容时使用：${p}`)}`), `${id}: only front matter may differ from core`);
}

// Plugin root layout: Claude reads .claude-plugin/plugin.json and hooks/hooks.json from there; no node_modules expected.
assert(!existsSync(path.join(dist, "node_modules")));
assert(readdirSync(path.join(dist, "skills")).includes("loeyae-aidlc"));
console.log(`PASS claude plugin: v${plugin.version}, ${skills.length} skills, fail-open SessionStart pointer, unchanged tool layout`);
