import { coreDirs, type HarnessManifest } from "../../scripts/manifest-types.js";

const manifest: HarnessManifest = {
  name: "kiro-cli",
  harnessDir: ".",
  skillEntryPath: "SKILL.md",

  coreDirs,

  harnessFiles: [
    { src: "../kiro-ide/README.md", dst: "README.md" },
  ],
};

export default manifest;
