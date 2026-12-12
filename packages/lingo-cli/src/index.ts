#!/usr/bin/env node
import { run } from "./commands.js";

const [command = "help", ...args] = process.argv.slice(2);
run(command, args).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`LINGO CLI error: ${message}`);
  process.exitCode = 1;
});
