const pyodide = new Map();

function simpleExpression(value, variables = {}) {
  let text = value.trim().replace(/;$/, "").replace(/^TEXT\((.*)\)$/, "$1").replace(/^\*(\w+)$/, "$1");
  // Support ordinary numeric casts used in short C# teaching examples.
  text = text.replace(/\((?:double|float|int|long|short|decimal)\)\s*/g, "");
  text = text.replace(/(\d+(?:\.\d+)?)f\b/gi, "$1").replace(/\bTime\.deltaTime\b/g, "0.0167");
  text = text.replace(/\bMathf\.(Abs|Round|Floor|Ceil|Sqrt|Sin|Cos|Min|Max)\s*\(/g, (_, fn) => `Math.${fn === "Abs" ? "abs" : fn === "Round" ? "round" : fn === "Floor" ? "floor" : fn === "Ceil" ? "ceil" : fn === "Sqrt" ? "sqrt" : fn === "Sin" ? "sin" : fn === "Cos" ? "cos" : fn.toLowerCase()}(`);
  text = text.replace(/\bFMath::(Abs|Min|Max|Sqrt)\s*\(/g, (_, fn) => `Math.${fn === "Abs" ? "abs" : fn === "Sqrt" ? "sqrt" : fn.toLowerCase()}(`);
  text = text.replace(/\bRandom\.Range\s*\(([^,]+),\s*([^\)]+)\)/g, "(($1 + $2) / 2)");
  text = text.replace(/\b(\w+)\.Num\(\)/g, (_, name) => variables[`${name}.Num()`] ?? `${name}.Num()`);
  text = text.replace(/\b(\w+)\.size\(\)/g, (_, name) => Array.isArray(variables[name]) || typeof variables[name] === "string" ? String(variables[name].length) : `${name}.size()`);
  text = text.replace(/\b(\w+)\.front\(\)/g, (_, name) => Array.isArray(variables[name]) && variables[name].length ? String(variables[name][0]) : `${name}.front()`);
  if (text.startsWith("(") && text.endsWith(")") && text.includes("?")) text = text.slice(1, -1).trim();
  const printf = text.match(/^FString::Printf\s*\(\s*TEXT\(([^)]*)\)(.*)\)$/);
  if (printf) {
    const args = printf[2].replace(/^\s*,\s*/, "").split(",").filter(Boolean).map(item => simpleExpression(item, variables));
    let index = 0;
    return simpleExpression(printf[1], variables).replace(/%[sdf]/g, () => args[index++] ?? "<missing>");
  }
  if (text.startsWith("$\"") && text.endsWith("\"")) {
    return text.slice(2, -1)
      .replace(/\{typeof\(string\)\.Namespace\}/g, "System")
      .replace(/\{([^{}]+)\}/g, (_, expression) => {
        const result = simpleExpression(expression, variables);
        return result === expression ? `{${expression}}` : result;
      });
  }
  if (/^["'].*["']$/.test(text)) return text.slice(1, -1).replace(/\\n/g, "\n").replace(/\\t/g, "\t");
  const ternary = text.match(/^(.+?)\?\s*("[^"]*"|'[^']*'|[^:]+)\s*:\s*("[^"]*"|'[^']*'|.+)$/);
  if (ternary) {
    const condition = evaluateCondition(ternary[1], variables);
    return simpleExpression(condition ? ternary[2] : ternary[3], variables);
  }
  if (/^new\s+(Vector2|Vector3|Quaternion)\s*\(/.test(text)) return text.replace(/^new\s+/, "");
  const expanded = text.replace(/\b[A-Za-z_]\w*\b/g, token => Object.prototype.hasOwnProperty.call(variables, token) ? String(variables[token]) : token);
  if (/^[\d\s+*/().-]+$/.test(expanded)) {
    try { return String(Function(`"use strict"; return (${expanded})`)()); } catch (_) { return text; }
  }
  return variables[text] ?? text;
}

function evaluateCondition(value, variables = {}) {
  const condition = value.trim().replace(/\((?:double|float|int|long|short|decimal)\)\s*/g, "");
  const comparison = condition.match(/^(.+?)\s*(===|==|!==|!=|>=|<=|>|<)\s*(.+)$/);
  if (!comparison) {
    const result = simpleExpression(condition, variables);
    if (result === "true" || result === true) return true;
    if (result === "false" || result === false) return false;
    if (result === condition && !Object.prototype.hasOwnProperty.call(variables, condition)) throw new Error(`This browser example cannot evaluate condition: ${condition}.`);
    return Boolean(result);
  }
  const left = simpleExpression(comparison[1], variables);
  const right = simpleExpression(comparison[3], variables);
  const numeric = Number(left); const numericRight = Number(right);
  const a = Number.isNaN(numeric) ? left : numeric;
  const b = Number.isNaN(numericRight) ? right : numericRight;
  switch (comparison[2]) {
    case "===": case "==": return a === b;
    case "!==": case "!=": return a !== b;
    case ">=": return a >= b;
    case "<=": return a <= b;
    case ">": return a > b;
    case "<": return a < b;
    default: return false;
  }
}

function outputExpression(expression, variables) {
  const value = simpleExpression(expression, variables);
  const source = expression.trim();
  if ((String(value) === source && !/^(["']|\d|true$|false$)/.test(source)) || /\{[^}]+\}/.test(String(value))) {
    throw new Error(`This browser example cannot evaluate: ${source}. Try a simpler value or expression.`);
  }
  return value;
}

function extractCallArguments(source, callName) {
  const calls = [];
  let searchFrom = 0;
  while (searchFrom < source.length) {
    const start = source.indexOf(callName, searchFrom);
    if (start < 0) break;
    const open = source.indexOf("(", start + callName.length);
    if (open < 0) break;
    let depth = 1; let quote = ""; let escaped = false;
    for (let index = open + 1; index < source.length; index += 1) {
      const character = source[index];
      if (quote) {
        if (escaped) escaped = false;
        else if (character === "\\") escaped = true;
        else if (character === quote) quote = "";
        continue;
      }
      if (character === '"' || character === "'") { quote = character; continue; }
      if (character === "(") depth += 1;
      else if (character === ")") {
        depth -= 1;
        if (depth === 0) { calls.push(source.slice(open + 1, index)); searchFrom = index + 1; break; }
      }
    }
    if (depth !== 0) break;
  }
  return calls;
}

function simulateEngine(language, source) {
  const errors = [];
  if (/^\s*(?:if|else\s+if|while|switch|do|try|catch)\s*[({]/m.test(source)) {
    errors.push("This browser example cannot evaluate this control flow. Use a supported short example or study it as a reading snippet.");
  }
  let depth = 0;
  for (const character of source) { if (character === "{") depth += 1; if (character === "}") depth -= 1; if (depth < 0) errors.push("Compilation error: unexpected closing brace."); }
  if (depth !== 0) errors.push("Compilation error: braces are not balanced.");
  const unity = language === "csharp" && (/using\s+UnityEngine/.test(source) || /MonoBehaviour/.test(source) || /Debug\.Log(?:Warning|Error)?\s*\(/.test(source));
  const unreal = language === "cpp" && (/UE_LOG|UCLASS|GENERATED_BODY|#include\s+["<].*\.generated\.h/.test(source));
  const unsupported = language === "csharp"
    ? [...source.matchAll(/\b(GameObject|GetComponent|Instantiate|Destroy|Physics|Collider|Rigidbody|SceneManager)\b/g)].map(match => match[1])
    : language === "cpp"
      ? [...source.matchAll(/\b(SpawnActor|GetWorld|UWorld|DrawDebug|FHitResult|Cast<)\b/g)].map(match => match[1])
      : [];
  if (unsupported.length) errors.push(`Unsupported engine API in simulator: ${[...new Set(unsupported)].join(", ")}. This editor does not simulate scenes, physics or networking.`);
  if (errors.length) throw new Error(errors.join("\n"));
  const variables = {};
  const collectionValues = {};
  for (const declaration of source.matchAll(/\b(?:string|FString)\[\]\s+(\w+)\s*=\s*\{([^}]*)\}/g)) {
    collectionValues[declaration[1]] = declaration[2].split(",").map(item => simpleExpression(item, variables));
  }
  for (const declaration of source.matchAll(/\bTArray<[^>]+>\s+(\w+)\s*;/g)) collectionValues[declaration[1]] = [];
  for (const declaration of source.matchAll(/\bstd::vector<[^>]+>\s+(\w+)\s*=\s*\{([^}]*)\}/g)) {
    collectionValues[declaration[1]] = declaration[2].split(",").map(item => simpleExpression(item, variables));
  }
  for (const sort of source.matchAll(/std::sort\s*\(\s*(\w+)\.begin\(\),\s*\1\.end\(\)\s*\)/g)) {
    if (collectionValues[sort[1]]) collectionValues[sort[1]].sort((a, b) => Number(a) - Number(b));
  }
  for (const addition of source.matchAll(/\b(\w+)\.Add\s*\(\s*TEXT\(([^)]*)\)\s*\)/g)) if (collectionValues[addition[1]]) collectionValues[addition[1]].push(simpleExpression(addition[2], variables));
  Object.keys(collectionValues).forEach(name => { variables[name] = collectionValues[name]; });
  const returnFunctions = {};
  for (const fn of source.matchAll(/\b(?:int32|int|float|double)\s+(\w+)\s*\(\s*\w+\s+(\w+)\s*,\s*\w+\s+(\w+)\s*\)\s*\{\s*return\s+([^;]+);/g)) returnFunctions[fn[1]] = { parameters: [fn[2], fn[3]], body: fn[4] };
  const variablePattern = /\b(?:int32|uint32|int64|uint64|float|double|int|long|bool|var|string|FString|FName)\s+(\w+)\s*=\s*([^;]+);/g;
  let declaration;
  while ((declaration = variablePattern.exec(source))) {
    const call = declaration[2].trim().match(/^(\w+)\s*\(([^,]+),\s*([^\)]+)\)$/);
    if (call && returnFunctions[call[1]]) {
      const fn = returnFunctions[call[1]];
      const scope = { ...variables, [fn.parameters[0]]: simpleExpression(call[2], variables), [fn.parameters[1]]: simpleExpression(call[3], variables) };
      variables[declaration[1]] = simpleExpression(fn.body, scope);
    } else {
      const value = simpleExpression(declaration[2], variables);
      if (value === declaration[2].trim() && /^\w+(?:\.\w+|::\w+)?\s*\(/.test(value)) {
        throw new Error(`This browser example cannot evaluate: ${declaration[2].trim()}. Try a supported expression.`);
      }
      variables[declaration[1]] = value;
    }
  }
  for (const assignment of source.matchAll(/(?<=^|[;{}])\s*(\w+)\s*(\+=|-=|=)\s*([^;]+);/gm)) {
    if (!Object.prototype.hasOwnProperty.call(variables, assignment[1])) continue;
    const value = outputExpression(assignment[3], variables);
    if (assignment[2] === "=") variables[assignment[1]] = value;
    else {
      const amount = Number(value);
      if (!Number.isFinite(amount)) throw new Error(`This browser example cannot evaluate: ${assignment[0].trim()}.`);
      variables[assignment[1]] = Number(variables[assignment[1]]) + (assignment[2] === "+=" ? amount : -amount);
    }
  }
  for (const alias of source.matchAll(/\b(?:int|float|double|long)\s*&\s*(\w+)\s*=\s*(\w+)\s*;/g)) {
    const update = source.slice(alias.index + alias[0].length).match(new RegExp(`^\\s*${alias[1]}\\s*(\\+=|-=)\\s*([^;]+);`));
    if (!update || !Object.prototype.hasOwnProperty.call(variables, alias[2])) continue;
    const amount = Number(simpleExpression(update[2], variables));
    if (!Number.isFinite(amount)) throw new Error(`This browser example cannot evaluate: ${update[2]}.`);
    variables[alias[2]] = Number(variables[alias[2]]) + (update[1] === "+=" ? amount : -amount);
  }
  for (const loop of source.matchAll(/for\s*\(\s*(?:int|long|float|double)\s+(\w+)\s*=\s*([^;]+);\s*\1\s*(<=|<)\s*([^;]+);\s*(?:\1\+\+|\+\+\1)\s*\)\s*([^{};]+);/g)) {
    const name = loop[1];
    const start = Number(simpleExpression(loop[2], variables));
    const limit = Number(simpleExpression(loop[4], variables));
    const inclusive = loop[3] === "<=";
    const statement = loop[5].trim().match(/^(\w+)\s*(\+=|-=|=)\s*(.+)$/);
    if (!Number.isFinite(start) || !Number.isFinite(limit) || !statement) continue;
    if (limit - start > 10000) throw new Error("This loop is too large for the browser example (maximum 10,000 iterations).");
    for (let value = start; inclusive ? value <= limit : value < limit; value += 1) {
      const evaluated = simpleExpression(statement[3], { ...variables, [name]: value });
      const current = Number(variables[statement[1]] ?? 0);
      const amount = Number(evaluated);
      if (statement[2] === "+=") variables[statement[1]] = current + amount;
      else if (statement[2] === "-=") variables[statement[1]] = current - amount;
      else variables[statement[1]] = evaluated;
    }
  }
  const vectorPattern = /\b(?:Vector2|Vector3|FVector|FRotator)\s+(\w+)\s*=\s*(?:new\s+)?(?:Vector2|Vector3|FVector|FRotator)\s*\(([^)]*)\);/g;
  while ((declaration = vectorPattern.exec(source))) variables[declaration[1]] = `${declaration[0].match(/(?:Vector2|Vector3|FVector|FRotator)/)[0]}(${declaration[2]})`;
  const loopValues = {};
  for (const loop of source.matchAll(/foreach\s*\(\s*\w+\s+(\w+)\s+in\s+(\w+)\s*\)\s*\{([\s\S]*?)\}/g)) {
    if (collectionValues[loop[2]]) loopValues[loop[1]] = collectionValues[loop[2]];
  }
  for (const loop of source.matchAll(/for\s*\(\s*const\s+\w+&?\s+(\w+)\s*:\s*(\w+)\s*\)\s*\{([\s\S]*?)\}/g)) {
    if (collectionValues[loop[2]]) loopValues[loop[1]] = collectionValues[loop[2]];
  }
  for (const [name, values] of Object.entries(collectionValues)) variables[`${name}.Num()`] = values.length;
  const output = [];
  if (language === "csharp" && !unity) {
    extractCallArguments(source, "Console.WriteLine").forEach(expression => output.push(outputExpression(expression, variables)));
    return { output: output.join("\n") || "Program finished without console output." };
  }
  const pattern = unity ? /Debug\.Log(Error|Warning)?\s*\(([^;]*?)\)\s*;/g : unreal ? /UE_LOG\s*\(\s*[^,]+,\s*([^,]+),\s*TEXT\(([^)]*)\)(.*)\)\s*;/g : /std::cout\s*<<\s*([^;]+?)(?:<<\s*std::endl)?\s*;/g;
  let match;
  while ((match = pattern.exec(source))) {
    if (unity) {
      const level = match[1] ? match[1].toUpperCase() : "LOG";
      const expression = match[2].split(/,(?=\s*(?:this|gameObject)\b)/)[0].trim();
      const values = loopValues[expression];
      if (values) values.forEach(value => output.push(`[Unity ${level}] ${simpleExpression(value, variables)}`));
      else output.push(`[Unity ${level}] ${outputExpression(expression, variables)}`);
    }
    else if (unreal) {
      const format = simpleExpression(match[2], variables); const args = match[3].split(",").map(item => item.trim()).filter(Boolean).map(item => outputExpression(item, variables)); let index = 0;
      const values = args.length === 1 && loopValues[args[0]] ? loopValues[args[0]] : null;
      if (values) values.forEach(value => output.push(`[Unreal ${match[1].trim().toUpperCase()}] ${format.replace(/%[sdf]/g, () => simpleExpression(value, variables))}`));
      else output.push(`[Unreal ${match[1].trim().toUpperCase()}] ${format.replace(/%[sdf]/g, () => args[index++] ?? "<missing>")}`);
    } else {
      const expression = (match[1] || "").replace(/<<\s*std::endl/g, "").trim().replace(/\bstd::string\b/g, "string");
      output.push(expression.split(/<<\s*/).map(part => outputExpression(part, variables)).join(""));
    }
  }
  return { output: output.join("\n") || "Program finished without console output." };
}

self.__helloWordlyTest = { simpleExpression, simulateEngine };

async function runPython(source, version) {
  if (!pyodide.has(version)) {
    const module = await import(`https://cdn.jsdelivr.net/pyodide/v${version}/full/pyodide.mjs`);
    pyodide.set(version, await module.loadPyodide({ indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/` }));
  }
  const runtime = pyodide.get(version);
  const output = [];
  runtime.setStdout({ batched: text => output.push(text) });
  runtime.setStderr({ batched: text => output.push(text) });
  await runtime.runPythonAsync(source);
  return { output: output.join("") };
}

self.onmessage = async event => {
  const { requestId, language, source, pyodideVersion } = event.data;
  try {
    const result = language === "python" ? await runPython(source, pyodideVersion) : simulateEngine(language, source);
    self.postMessage({ requestId, ...result });
  } catch (error) { self.postMessage({ requestId, error: error?.message || String(error) }); }
};
