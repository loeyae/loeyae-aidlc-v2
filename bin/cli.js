#!/usr/bin/env node

import "tsx";

const { runCli } = await import("./cli.ts");
await runCli();
