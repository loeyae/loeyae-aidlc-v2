import { coreDirs, type HarnessManifest } from "../../scripts/manifest-types.js";

const manifest: HarnessManifest = {
  name: "zcode",
  harnessDir: "plugins/loeyae-aidlc",
  skillEntryPath: "plugins/loeyae-aidlc/skills/loeyae-aidlc/SKILL.md",

  coreDirs,

  harnessFiles: [
    { src: "plugin.json", dst: ".zcode-plugin/plugin.json" },
    { src: "README.md", dst: "README.md" },
    { src: "marketplace.json", dst: "marketplace.json", projectRoot: true },
  ],

  plugin: { manifestDir: ".zcode-plugin", kind: "zcode" },
};

export default manifest;
