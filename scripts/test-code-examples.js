"use strict";

// Browser execution remains dependency-free. This test loads the pure C#/C++
// compatibility adapter in a VM and syntax-checks Python with the local
// interpreter. It does not pretend to compile Unity or Unreal projects.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const workerSource = fs.readFileSync(path.join(root, "js", "code-worker.js"), "utf8");
const context = { self: {}, console };
vm.runInNewContext(workerSource, context, { filename: "code-worker.js" });
const adapter = context.self.__helloWordlyTest;
if (!adapter) throw new Error("code-worker.js did not expose its test adapter");

function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const target = path.join(directory, entry.name);
    return entry.isDirectory() ? files(target) : [target];
  });
}

const failures = [];
let checked = 0;
const smokeTests = JSON.parse(fs.readFileSync(path.join(root, "tests", "course-smoke.json"), "utf8"));
const lessonOutputs = JSON.parse(fs.readFileSync(path.join(root, "tests", "lesson-outputs.json"), "utf8"));
const expectedByKey = new Map(lessonOutputs.map(entry => [`${entry.file}#${entry.block}`, entry]));
const seenExpected = new Set();
const courseIndex = JSON.parse(fs.readFileSync(path.join(root, "content", "courses.json"), "utf8"));
const courseIds = new Set(courseIndex.courses.map(course => course.id));
const smokeCourseIds = new Set(smokeTests.map(test => test.courseId));
for (const test of smokeTests) {
  if (!courseIds.has(test.courseId)) failures.push(`smoke test references unknown course: ${test.courseId}`);
  try {
    const result = adapter.simulateEngine(test.language, test.source);
    if (result.output !== test.expectedOutput) failures.push(`${test.courseId} smoke test: expected "${test.expectedOutput}" but got "${result.output}"`);
  } catch (error) { failures.push(`${test.courseId} smoke test: ${error.message}`); }
}
for (const file of files(path.join(root, "content")).filter(item => item.endsWith(".md"))) {
  const markdown = fs.readFileSync(file, "utf8");
  const fences = /```(python|csharp|cpp)\s*\n([\s\S]*?)```/gi;
  const courseId = path.relative(path.join(root, "content"), file).split(path.sep)[0];
  let runnableIndex = 0;
  let match;
  while ((match = fences.exec(markdown))) {
    checked += 1;
    const language = match[1].toLowerCase();
    const source = match[2];
    const label = `${path.relative(root, file)} (${language})`;
    if ((language === "csharp" || language === "cpp") && !smokeCourseIds.has(courseId)) {
      failures.push(`${label}: add an exact-output entry to tests/course-smoke.json for ${courseId}`);
    }
    if (language === "python") {
      if (/\b(?:input|raw_input)\s*\(/.test(source)) failures.push(`${label}: interactive stdin is not supported`);
      continue;
    }
    const hasOutputCall = /\b(?:Debug\.Log|Console\.WriteLine|UE_LOG|std::cout)\b/.test(source);
    if (!hasOutputCall) continue;
    runnableIndex += 1;
    const key = `${path.relative(root, file)}#${runnableIndex}`;
    const expected = expectedByKey.get(key);
    if (!expected) failures.push(`${label}: missing exact output expectation ${key}`);
    else { seenExpected.add(key); if (expected.language !== language) failures.push(`${key}: expected language ${expected.language}, found ${language}`); }
    const hasUnsupportedEngineApi = language === "csharp"
      ? /\b(GameObject|GetComponent|Instantiate|Destroy|Physics|Collider|Rigidbody|SceneManager)\b/.test(source)
      : /\b(SpawnActor|GetWorld|UWorld|DrawDebug|FHitResult|Cast<)\b/.test(source);
    try {
      const result = adapter.simulateEngine(language, source);
      if (!result.output || result.output === "Program finished without console output.") {
        failures.push(`${label}: output call produced no output`);
      }
      if (expected && result.output !== expected.expectedOutput) failures.push(`${key}: expected ${JSON.stringify(expected.expectedOutput)}, got ${JSON.stringify(result.output)}`);
      if (/[?]|\b(?:Console\.WriteLine|Debug\.Log|UE_LOG|std::cout)\b|\s(?:>=|<=|==)\s/.test(result.output)) {
        failures.push(`${label}: output contains an unevaluated source expression: ${result.output}`);
      }
      if (hasUnsupportedEngineApi) failures.push(`${label}: unsupported API should produce a diagnostic`);
    } catch (error) {
      if (!hasUnsupportedEngineApi) failures.push(`${label}: ${error.message}`);
    }
  }
}
for (const entry of lessonOutputs) {
  const key = `${entry.file}#${entry.block}`;
  if (!seenExpected.has(key)) failures.push(`${key}: expectation no longer matches a runnable example`);
}

const regression = adapter.simulateEngine("csharp", 'using System; Console.WriteLine($"Namespace: {typeof(string).Namespace}");');
if (regression.output !== "Namespace: System") failures.push(`nested C# call regression: got ${regression.output}`);
const castRegression = adapter.simulateEngine("csharp", 'int wholeNumber = 7; double preciseNumber = (double)wholeNumber / 2; Console.WriteLine($"Converted value: {preciseNumber}");');
if (castRegression.output !== "Converted value: 3.5") failures.push(`C# cast/interpolation regression: got ${castRegression.output}`);
const controlFlowRegression = adapter.simulateEngine("csharp", 'int score = 0; for (int round = 1; round <= 3; round++) score += round; Console.WriteLine(score >= 6 ? "Pass" : "Try again");');
if (controlFlowRegression.output !== "Pass") failures.push(`C# loop/ternary regression: got ${controlFlowRegression.output}`);
const cppRegression = adapter.simulateEngine("cpp", '#include <iostream>\nint total = 7; std::cout << "Total: " << total << \'\\n\';');
if (cppRegression.output !== "Total: 7\n") failures.push(`C++ stream regression: got ${cppRegression.output}`);

if (failures.length) {
  console.error(`Code example tests failed (${failures.length}):`);
  failures.forEach(failure => console.error(`- ${failure}`));
  process.exitCode = 1;
} else {
  console.log(`Code example tests passed: ${lessonOutputs.length} runnable C#/C++ examples matched exact output; ${smokeTests.length} course smoke tests executed.`);
}
