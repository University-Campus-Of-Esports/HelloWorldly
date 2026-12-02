"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class Element {
  constructor(tag) {
    this.tagName = tag;
    this.children = [];
    this.listeners = new Map();
    this.classList = { add: name => { this.className += ` ${name}`; } };
    this.value = "";
    this.textContent = "";
  }
  append(...children) { for (const child of children) { child.parentNode = this; this.children.push(child); } }
  insertBefore(child, sibling) { child.parentNode = this; this.children.splice(this.children.indexOf(sibling), 0, child); }
  addEventListener(type, handler) { this.listeners.set(type, handler); }
  dispatchEvent(event) { this.listeners.get(event.type)?.(event); }
  setAttribute() {}
}

const workers = [];
class Worker {
  constructor() { this.listeners = new Map(); this.terminated = false; workers.push(this); }
  addEventListener(type, handler) { this.listeners.set(type, handler); }
  removeEventListener(type) { this.listeners.delete(type); }
  postMessage(message) { this.request = message; }
  terminate() { this.terminated = true; }
  respond(output) { this.listeners.get("message")?.({ data: { requestId: this.request.requestId, output } }); }
}

const window = { setTimeout, clearTimeout, Content: { highlightCode: source => source } };
const document = { createElement: tag => new Element(tag) };
const source = fs.readFileSync(path.join(__dirname, "..", "js", "code-runner.js"), "utf8");
vm.runInNewContext(source, { window, document, Worker, Event: class { constructor(type) { this.type = type; } } }, { filename: "code-runner.js" });

function find(root, tag, label) {
  if (root.tagName === tag && (label === undefined || root.textContent === label)) return root;
  for (const child of root.children) { const match = find(child, tag, label); if (match) return match; }
  return null;
}
const tick = () => new Promise(resolve => setImmediate(resolve));

(async () => {
  const first = window.CodeRunner.create({ language: "csharp", source: 'Console.WriteLine("first");' });
  const second = window.CodeRunner.create({ language: "csharp", source: 'Console.WriteLine("second");' });
  const firstRun = find(first, "button", "Run");
  const firstReset = find(first, "button", "Reset");
  const firstStop = find(first, "button", "Stop");
  const firstOutput = find(first, "pre", "Output will appear here.");
  const secondRun = find(second, "button", "Run");
  const secondOutput = find(second, "pre", "Output will appear here.");
  firstRun.dispatchEvent({ type: "click" });
  secondRun.dispatchEvent({ type: "click" });
  assert.equal(workers.length, 2, "editors must not share a worker");
  firstStop.dispatchEvent({ type: "click" });
  assert.equal(workers[0].terminated, true);
  assert.equal(workers[1].terminated, false, "stopping one editor must not stop another");
  workers[1].respond("second result");
  await tick();
  assert.equal(secondOutput.textContent, "second result");
  firstRun.dispatchEvent({ type: "click" });
  assert.equal(workers.length, 3);
  firstReset.dispatchEvent({ type: "click" });
  assert.equal(workers[2].terminated, true, "reset must cancel an in-flight run");
  workers[2].respond("stale result");
  await tick();
  assert.equal(firstOutput.textContent, "Output will appear here.");
  assert.equal(firstRun.disabled, false);
  window.CodeRunner.dispose();
  assert.equal(workers[1].terminated, true, "route cleanup must stop remaining workers");
  console.log("Code runner lifecycle tests passed: editors are isolated and stale results are cancelled.");
})().catch(error => { console.error(error); process.exitCode = 1; });
