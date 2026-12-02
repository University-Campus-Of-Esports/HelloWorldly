"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const index = fs.readFileSync(path.join(root, "index.html"), "utf8");
const content = fs.readFileSync(path.join(root, "js", "content.js"), "utf8");
const runner = fs.readFileSync(path.join(root, "js", "code-runner.js"), "utf8");
const versions = [
  ...[...index.matchAll(/(?:src|href)="[^"]+\?v=(\d+)"/g)].map(match => Number(match[1])),
  Number(content.match(/CONTENT_VERSION\s*=\s*["'](\d+)["']/)?.[1]),
  Number(runner.match(/code-worker\.js\?v=(\d+)/)?.[1])
];
if (versions.some(version => !Number.isInteger(version))) {
  console.error("Cache version check failed: every browser asset needs a numeric ?v= version.");
  process.exit(1);
}
const unique = [...new Set(versions)];
if (unique.length !== 1) {
  console.error(`Cache version check failed: found versions ${unique.join(", ")}. Align index.html, content.js and code-worker.js.`);
  process.exit(1);
}
console.log(`Cache version check passed: v${unique[0]} is aligned across browser assets.`);
