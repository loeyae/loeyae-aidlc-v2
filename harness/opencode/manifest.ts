/**
 * harness/opencode/manifest.ts — OpenCode distribution.
 *
 * The installer places the OpenCode plugin and shared assets:
 *   - .opencode/plugins/loeyae-aidlc.js as plugin entry
 *   - the plugin adds SKILL.md to config.instructions
 */

import { coreDirs, type HarnessManifest } from "../../scripts/manifest-types.js";

const manifest: HarnessManifest = {
  name: "opencode",
  harnessDir: ".opencode",
  skillEntryPath: ".opencode/SKILL.md",

  coreDirs,

  harnessFiles: [
    { src: "plugins/loeyae-aidlc.js", dst: "plugins/loeyae-aidlc.js" },
    { src: "INSTALL.md", dst: "INSTALL.md" },
  ],

  plugin: { manifestDir: ".opencode-plugin", kind: "opencode" },
};

export default manifest;
