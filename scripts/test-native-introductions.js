"use strict";

// Check the language introduction examples against real local compilers.
// Browser execution is separately checked against the same worker adapter.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const expected = JSON.parse(fs.readFileSync(path.join(root, "tests", "lesson-outputs.json"), "utf8"));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "hellowordly-native-"));
const failures = [];
let checked = 0;
let attempt = 0;

function execute(command, args) {
  const result = spawnSync(command, args, {
    encoding: "utf8", timeout: 30000,
    env: { ...process.env, DOTNET_CLI_HOME: temp, DOTNET_SKIP_FIRST_TIME_EXPERIENCE: "1", DOTNET_NOLOGO: "1", DOTNET_CLI_WORKLOAD_UPDATE_NOTIFY_DISABLE: "true" }
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error([result.stdout, result.stderr].filter(Boolean).join("\n").trim());
  return result.stdout;
}

function csharpCompiler() {
  const sdk = execute("dotnet", ["--list-sdks"]).trim().split("\n").at(-1)?.match(/^([\d.]+) \[([^\]]+)\]$/);
  if (!sdk) throw new Error("A .NET SDK is required for native C# checks.");
  const dotnetRoot = path.resolve(sdk[2], "..");
  const packRoot = path.join(dotnetRoot, "packs", "Microsoft.NETCore.App.Ref");
  const packVersion = fs.readdirSync(packRoot).filter(name => /^\d+\.\d+\.\d+$/.test(name)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).at(-1);
  if (!packVersion) throw new Error("The .NET core reference pack is required for native C# checks.");
  const framework = `net${packVersion.split(".").slice(0, 2).join(".")}`;
  const refs = fs.readdirSync(path.join(packRoot, packVersion, "ref", framework)).filter(name => name.endsWith(".dll"))
    .map(name => `-r:${path.join(packRoot, packVersion, "ref", framework, name)}`);
  return { csc: path.join(sdk[2], sdk[1], "Roslyn", "bincore", "csc.dll"), frameworkVersion: packVersion, refs };
}

const compiler = csharpCompiler();

try {
  for (const entry of expected.filter(item => item.file.startsWith("content/cpp-introduction/") || item.file.startsWith("content/csharp-introduction/"))) {
    const exampleId = attempt++;
    console.log(`Compiling ${entry.file}#${entry.block}...`);
    const markdown = fs.readFileSync(path.join(root, entry.file), "utf8");
    const snippets = [...markdown.matchAll(/```(cpp|csharp)\s*\n([\s\S]*?)```/g)]
      .filter(match => /\b(?:std::cout|Console\.WriteLine|UE_LOG)\b/.test(match[2]));
    const source = snippets[entry.block - 1]?.[2];
    if (!source) { failures.push(`${entry.file}#${entry.block}: source block missing`); continue; }
    if (entry.language === "cpp" && !source.includes("UE_LOG")) {
      const headers = [...source.matchAll(/^#include .+$/gm)].map(match => match[0]).join("\n");
      let body = source.replace(/^#include .+$/gm, "");
      const functionMatch = body.match(/\bint\s+Add\s*\([^)]*\)\s*\{[^{}]*\}/);
      const functionSource = functionMatch?.[0] || "";
      if (functionMatch) body = body.replace(functionSource, "");
      const program = `${headers}\n${functionSource}\nint main() {\n${body}\nreturn 0;\n}\n`;
      const binary = path.join(temp, `example-${exampleId}`);
      const sourceFile = `${binary}.cpp`;
      fs.writeFileSync(sourceFile, program);
      try {
        execute("g++", ["-std=c++17", sourceFile, "-o", binary]);
        const actual = execute(binary, []);
        if (actual !== entry.expectedOutput) failures.push(`${entry.file}#${entry.block}: native C++ output ${JSON.stringify(actual)} differs from browser expectation ${JSON.stringify(entry.expectedOutput)}`);
        checked += 1;
      } catch (error) { failures.push(`${entry.file}#${entry.block}: ${error.message}`); }
    }
    if (entry.language === "csharp") {
      const directory = path.join(temp, `csharp-${exampleId}`);
      fs.mkdirSync(directory);
      const sourceFile = path.join(directory, "Program.cs");
      const outputFile = path.join(directory, "Example.dll");
      fs.writeFileSync(sourceFile, `using System;\nusing System.Collections.Generic;\n${source}`);
      fs.writeFileSync(path.join(directory, "Example.runtimeconfig.json"), JSON.stringify({ runtimeOptions: { tfm: `net${compiler.frameworkVersion.split(".").slice(0, 2).join(".")}`, framework: { name: "Microsoft.NETCore.App", version: compiler.frameworkVersion } } }));
      try {
        execute("dotnet", [compiler.csc, "-noconfig", "-nostdlib+", "-target:exe", `-out:${outputFile}`, ...compiler.refs, sourceFile]);
        const actual = execute("dotnet", [outputFile]);
        if (actual.trimEnd() !== entry.expectedOutput.trimEnd()) failures.push(`${entry.file}#${entry.block}: native C# output ${JSON.stringify(actual)} differs from browser expectation ${JSON.stringify(entry.expectedOutput)}`);
        checked += 1;
      } catch (error) { failures.push(`${entry.file}#${entry.block}: ${error.message}`); }
    }
  }
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`Native introduction tests failed (${failures.length}):`);
  failures.forEach(failure => console.error(`- ${failure}`));
  process.exitCode = 1;
} else console.log(`Native introduction tests passed: ${checked} C#/C++ examples compiled and matched browser output.`);
