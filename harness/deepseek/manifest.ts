import type { HarnessManifest } from "../../scripts/manifest-types.ts";

// DeepSeek Harness discovers directory bundles directly under .dsh/skills.
// Keep tools, knowledge and subordinate skills in the bundle for on-demand use.
const manifest: HarnessManifest = {
  name: "deepseek",
  harnessDir: ".",
  skillEntryPath: "SKILL.md",
  coreDirs: [
    { src: "tools", dst: "tools" },
    { src: "knowledge", dst: "knowledge" },
    { src: "skills", dst: "skills" },
  ],
  harnessFiles: [
    { src: "README.md", dst: "README.md" },
  ],
};

export default manifest;
