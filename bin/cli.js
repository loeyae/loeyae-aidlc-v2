#!/usr/bin/env node

import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tsx = pathToFileURL(require.resolve("tsx")).href;
const cli = resolve(root, "bin/cli.ts");
const cliArgs = process.argv.slice(2);
const result = spawnSync(process.execPath, ["--import", tsx, cli, ...cliArgs], {
  stdio: "inherit",
  windowsHide: true,
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
