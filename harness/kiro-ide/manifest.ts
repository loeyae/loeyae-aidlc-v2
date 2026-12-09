/**
 * harness/kiro-ide/manifest.ts — Kiro IDE Agent Skill distribution.
 *
 * Kiro IDE and Kiro CLI discover the same global Skill layout:
 *   - SKILL.md as entry point
 *   - tools/, knowledge/ and skills/ are available on demand
 */

import { coreDirs, type HarnessManifest } from "../../scripts/manifest-types.js";

const manifest: HarnessManifest = {
  name: "kiro-ide",
  harnessDir: ".",
  skillEntryPath: "SKILL.md",

  coreDirs,

  harnessFiles: [
    { src: "README.md", dst: "README.md" },
  ],
};

export default manifest;
