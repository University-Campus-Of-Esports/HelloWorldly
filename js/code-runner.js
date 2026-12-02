(function () {
  "use strict";

  const workers = new Map();
  const pending = new Map();
  const PYODIDE_VERSION = "0.27.2";
  const languageNames = { python: "Python", csharp: "C#", cpp: "C++" };
  const aliases = { py: "python", cs: "csharp", "c#": "csharp", "c++": "cpp" };

  function normalise(language) { return aliases[String(language || "").toLowerCase()] || String(language || "").toLowerCase(); }
  function learnerOutput(value) {
    const text = String(value || "");
    const useful = text.split("\n").filter(line => !/^\s*\[(?:simulated|compatibility)\]/i.test(line) && !/^\s*not loaded\.?\s*$/i.test(line) && !/compatibility mode|engine scene state is not loaded|no (?:world|scene).*apis run|lightweight adapter supports short examples|supports short examples/i.test(line));
    return useful.join("\n").trim() || "Program finished without console output.";
  }
  function el(tag, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  }
  function workerFor(key) {
    if (!workers.has(key)) workers.set(key, new Worker("js/code-worker.js?v=11", { type: "module" }));
    return workers.get(key);
  }
  function stopWorker(key, reason = "Execution stopped.") {
    pending.get(key)?.cancel(reason);
    workers.get(key)?.terminate();
    workers.delete(key);
  }
  function dispose() { for (const key of workers.keys()) stopWorker(key); }
  function run(workerKey, language, source, timeout = 5000) {
    const key = normalise(language);
    return new Promise((resolve, reject) => {
      const worker = workerFor(workerKey);
      let finished = false;
      const timer = window.setTimeout(() => {
        if (finished) return;
        stopWorker(workerKey, "Execution stopped after 5 seconds. Check for an infinite loop.");
      }, timeout);
      const complete = (callback, value) => {
        if (finished) return;
        finished = true; window.clearTimeout(timer); pending.delete(workerKey);
        worker.removeEventListener("message", listener);
        worker.removeEventListener("error", onError);
        callback(value);
      };
      const listener = event => {
        if (!event.data || event.data.requestId !== requestId) return;
        if (event.data.error) complete(reject, new Error(event.data.error));
        else complete(resolve, event.data);
      };
      const onError = () => complete(reject, new Error("The browser runtime could not start. Reload this page and try again."));
      const requestId = `${Date.now()}-${Math.random()}`;
      worker.addEventListener("message", listener);
      worker.addEventListener("error", onError);
      pending.set(workerKey, { cancel: reason => complete(reject, new Error(reason)) });
      try { worker.postMessage({ requestId, language: key, source, pyodideVersion: PYODIDE_VERSION }); }
      catch (_) { complete(reject, new Error("The browser runtime could not receive this code.")); }
    });
  }
  function starter(language) {
    if (language === "python") return '# Try changing the value and press Run.\nname = "Ada"\nprint(f"Hello, {name}!")';
    if (language === "csharp") return '// Try changing speed and press Run.\nusing UnityEngine;\n\npublic class LessonExample : MonoBehaviour\n{\n    [SerializeField] private float speed = 3f;\n\n    void Start()\n    {\n        Debug.Log($"Speed: {speed}");\n    }\n}';
    return '// Try changing the message and press Run.\n#include "LessonExample.generated.h"\n\nUCLASS()\nclass ALessonExample : public AActor\n{\n    GENERATED_BODY()\n\n    void BeginPlay()\n    {\n        Super::BeginPlay();\n        UE_LOG(LogTemp, Log, TEXT("Actor ready"));\n    }\n};';
  }
  function addHighlight(editor, textarea, language) {
    const wrap = el("div", "code-input-wrap");
    const highlight = el("pre", "code-highlight"); highlight.setAttribute("aria-hidden", "true");
    const sync = () => { highlight.innerHTML = window.Content.highlightCode(textarea.value, language) + "\n"; highlight.scrollTop = textarea.scrollTop; highlight.scrollLeft = textarea.scrollLeft; };
    textarea.addEventListener("input", sync); textarea.addEventListener("scroll", sync); sync();
    textarea.parentNode.insertBefore(wrap, textarea); wrap.append(highlight, textarea);
  }
  function enhance(container, options = {}) {
    const blocks = Array.from(container.querySelectorAll('pre.code-block[data-runnable="true"]'));
    blocks.forEach(pre => {
      const language = normalise(pre.dataset.language);
      const workerKey = Symbol(language);
      if (!["python", "csharp", "cpp"].includes(language)) return;
      const editor = el("section", "code-editor");
      editor.setAttribute("aria-label", `${languageNames[language]} interactive example`);
      const heading = el("div", "code-editor-heading");
      heading.append(el("strong", "", `${languageNames[language]} example`), el("span", "code-editor-note", language === "csharp" || language === "cpp" ? "Simulated engine mode" : "Runs in your browser"));
      const textarea = el("textarea", "code-input", pre.dataset.source || starter(language));
      textarea.spellcheck = false; textarea.wrap = "off"; textarea.setAttribute("aria-label", `${languageNames[language]} code`);
      editor.append(heading, textarea);
      addHighlight(editor, textarea, language);
      const controls = el("div", "code-editor-controls");
      const runButton = el("button", "button", "Run"); runButton.type = "button";
      const stopButton = el("button", "button button-secondary", "Stop"); stopButton.type = "button"; stopButton.disabled = true;
      const resetButton = el("button", "button button-secondary", "Reset"); resetButton.type = "button";
      const output = el("pre", "code-output"); output.setAttribute("role", "status"); output.setAttribute("aria-live", "polite"); output.textContent = "Output will appear here.";
      let running = false; let runToken = 0;
      runButton.addEventListener("click", async () => {
        if (running) return;
        running = true; runToken += 1; const token = runToken;
        runButton.disabled = true; stopButton.disabled = false; output.className = "code-output"; output.textContent = "Loading the browser runtime…";
        try {
          const result = await run(workerKey, language, textarea.value);
          if (token !== runToken) return;
          output.textContent = learnerOutput(result.output);
        } catch (error) { if (token === runToken) { output.textContent = error.message; output.classList.add("code-output-error"); } }
        finally { if (token === runToken) { running = false; runButton.disabled = false; stopButton.disabled = true; } }
      });
      stopButton.addEventListener("click", () => { runToken += 1; stopWorker(workerKey); running = false; runButton.disabled = false; stopButton.disabled = true; output.textContent = "Execution stopped."; });
      resetButton.addEventListener("click", () => { if (running) { runToken += 1; stopWorker(workerKey); running = false; runButton.disabled = false; stopButton.disabled = true; } textarea.value = pre.dataset.source || starter(language); textarea.dispatchEvent(new Event("input")); output.className = "code-output"; output.textContent = "Output will appear here."; });
      controls.append(runButton, stopButton, resetButton);
      editor.append(controls, output);
      pre.replaceWith(editor);
    });
    return blocks.length;
  }
  function create(options = {}) {
    const language = normalise(options.language || "python");
    const workerKey = Symbol(language);
    const editor = el("section", "code-editor sandbox-editor");
    const sandboxHeading = el("div", "code-editor-heading");
    sandboxHeading.append(el("strong", "", `${languageNames[language]} sandbox`), el("span", "code-editor-note", language === "csharp" || language === "cpp" ? "Simulated engine mode" : "Runs in your browser"));
    editor.append(sandboxHeading);
    const textarea = el("textarea", "code-input", options.source || starter(language)); textarea.spellcheck = false; textarea.wrap = "off"; textarea.setAttribute("aria-label", `${languageNames[language]} sandbox code`);
    editor.append(textarea); addHighlight(editor, textarea, language);
    const controls = el("div", "code-editor-controls"); const runButton = el("button", "button", "Run"); runButton.type = "button"; const stopButton = el("button", "button button-secondary", "Stop"); stopButton.type = "button"; stopButton.disabled = true; const resetButton = el("button", "button button-secondary", "Reset"); resetButton.type = "button";
    const output = el("pre", "code-output", "Output will appear here."); output.setAttribute("role", "status"); output.setAttribute("aria-live", "polite");
    let running = false; let runToken = 0; const original = textarea.value;
    runButton.addEventListener("click", async () => { if (running) return; running = true; const token = ++runToken; runButton.disabled = true; stopButton.disabled = false; output.className = "code-output"; output.textContent = "Loading the browser runtime…"; try { const result = await run(workerKey, language, textarea.value); if (token === runToken) output.textContent = learnerOutput(result.output); } catch (error) { if (token === runToken) { output.textContent = error.message; output.classList.add("code-output-error"); } } finally { if (token === runToken) { running = false; runButton.disabled = false; stopButton.disabled = true; } } });
    stopButton.addEventListener("click", () => { runToken += 1; stopWorker(workerKey); running = false; runButton.disabled = false; stopButton.disabled = true; output.textContent = "Execution stopped."; });
    resetButton.addEventListener("click", () => { if (running) { runToken += 1; stopWorker(workerKey); running = false; runButton.disabled = false; stopButton.disabled = true; } textarea.value = original; textarea.dispatchEvent(new Event("input")); output.className = "code-output"; output.textContent = "Output will appear here."; });
    controls.append(runButton, stopButton, resetButton); editor.append(controls, output); return editor;
  }
  window.CodeRunner = { enhance, create, dispose };
}());
