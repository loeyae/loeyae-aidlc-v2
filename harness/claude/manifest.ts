/**
 * harness/claude/manifest.ts — Claude Code and Claude Desktop plugin.
 *
 * One plugin directory serves the Claude Code CLI (marketplace install), Claude Desktop
 * Code sessions, and Claude Desktop tasks/chats (Plugins → Upload plugin, an organization
 * marketplace, or org-plugins/):
 *   - skills/ hold the entry and methods, laid out like the other skill hosts
 *   - hooks/hooks.json echoes a short SessionStart pointer to the default delivery entry; it
 *     needs no runtime (Claude Desktop runs hooks on the device, outside the task VM)
 * A top-level bin/ directory must never be added: Claude Desktop refuses such plugins.
 */

import { coreDirs, type HarnessManifest } from "../../scripts/manifest-types.js";

const manifest: HarnessManifest = {
  name: "claude",
  // Claude plugins resolve skills and plugin files from the plugin root;
  // unlike project instructions, they must not be nested under .claude/.
  harnessDir: ".",
  skillEntryPath: "skills/loeyae-aidlc/SKILL.md",

  coreDirs,

  harnessFiles: [
    { src: "plugin.json", dst: ".claude-plugin/plugin.json" },
    { src: "hooks/hooks.json", dst: "hooks/hooks.json" },
  ],

  entry: {
    description: "默认交付流程：按目标设计、实现、测试、审查、返修至验收。开发需求、缺陷修复、CR、续作、设计或验收时先用。",
  },
  skillStyle: "claude",
  versionedFiles: [".claude-plugin/plugin.json"],

  plugin: { manifestDir: ".claude-plugin", kind: "claude" },
};

export default manifest;
