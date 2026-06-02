#!/usr/bin/env node
import { relative } from "node:path";
import { captureAll } from "../src/capture.js";
import { parseCli } from "../src/cli.js";

const parsed = parseCli(process.argv.slice(2));

if (parsed.help) {
  process.stdout.write(parsed.help);
  process.exit(0);
}

if (parsed.error) {
  process.stderr.write(`${parsed.error}\n`);
  process.exit(1);
}

const { urls, options } = parsed;

console.log(
  `Capturing ${urls.length} URL${urls.length === 1 ? "" : "s"} ` +
    `at ${options.width}×${options.height}@${options.scale}x (${options.theme})…\n`,
);

const results = await captureAll(urls, options);

let failures = 0;
for (const r of results) {
  if (r.error) {
    failures++;
    console.error(`  ✗ ${r.url}\n    ${r.error}`);
  } else {
    console.log(`  ✓ ${r.url}\n    → ${relative(process.cwd(), r.path)}`);
  }
}

console.log(
  `\nDone: ${results.length - failures} captured, ${failures} failed.`,
);
process.exit(failures > 0 ? 1 : 0);
