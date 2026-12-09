import { coreDirs, type HarnessManifest } from "../../scripts/manifest-types.js";

const manifest: HarnessManifest = {
  name: "qoder",
  harnessDir: ".",
  skillEntryPath: "skills/loeyae-aidlc/SKILL.md",

  coreDirs,

  harnessFiles: [
    { src: "plugin.json", dst: ".qoder-plugin/plugin.json" },
    { src: "README.md", dst: "README.md" },
  ],

  plugin: { manifestDir: ".qoder-plugin", kind: "qoder-cli" },
};

export default manifest;
