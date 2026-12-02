"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "js", "code-worker.js"), "utf8");
const messages = [];
const self = { postMessage: message => messages.push(message) };
vm.runInNewContext(source, { self, console }, { filename: "code-worker.js" });

async function run(language, code) {
  const requestId = String(messages.length + 1);
  await self.onmessage({ data: { requestId, language, source: code } });
  const result = messages.at(-1);
  assert.equal(result.requestId, requestId);
  return result;
}

(async () => {
  assert.equal((await run("csharp", 'int score = 0; for (int round = 1; round <= 3; round++) score += round; Console.WriteLine(score >= 6 ? "Pass" : "Try again");')).output, "Pass");
  assert.equal((await run("csharp", 'int score = 0; for (int round = 1; round <= 2; round++) score += round; Console.WriteLine(score >= 6 ? "Pass" : "Try again");')).output, "Try again");
  assert.equal((await run("cpp", 'int score = 0; for (int round = 1; round <= 2; ++round) score += round; std::cout << (score >= 6 ? "Pass" : "Try again");')).output, "Try again");
  assert.equal((await run("cpp", 'bool bAvailable = false; UE_LOG(LogTemp, Display, TEXT("Available: %s"), bAvailable ? TEXT("yes") : TEXT("no"));')).output, "[Unreal DISPLAY] Available: no");
  assert.equal((await run("csharp", "int score = 2; score += 5; Console.WriteLine(score);")).output, "7");
  assert.equal((await run("cpp", "int score = 2; score = score + 5; std::cout << score;")).output, "7");
  assert.match((await run("csharp", "int score = Missing(); Console.WriteLine(score);")).error, /cannot evaluate: Missing\(\)/i);
  assert.match((await run("csharp", "Console.WriteLine(unknownName);")).error, /cannot evaluate/i);
  assert.match((await run("csharp", 'if (false) Console.WriteLine("wrong");')).error, /cannot evaluate this control flow/i);
  assert.match((await run("cpp", 'UE_LOG(LogTemp, Display, TEXT("Count: %d"), MissingValue);')).error, /cannot evaluate/i);
  assert.match((await run("csharp", 'using UnityEngine; Physics.Raycast(); Debug.Log("hit");')).error, /Unsupported engine API/);
  console.log("Worker message tests passed: outputs and diagnostics match the browser message path.");
})().catch(error => { console.error(error); process.exitCode = 1; });
