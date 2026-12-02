(function () {
  "use strict";
  const KEY = "hellowordly-reading-v1";
  const defaults = { textSize: "100", spacing: "standard", width: "65", theme: "system", motion: "system" };
  const controls = {
    textSize: document.querySelector("#setting-text-size"),
    spacing: document.querySelector("#setting-spacing"),
    width: document.querySelector("#setting-width"),
    theme: document.querySelector("#setting-theme"),
    motion: document.querySelector("#setting-motion")
  };
  const dialog = document.querySelector("#settings-dialog");
  const opener = document.querySelector("#reading-settings");

  function read() {
    try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY)) }; }
    catch (_) { return { ...defaults }; }
  }

  function apply(settings) {
    const root = document.documentElement;
    root.dataset.textSize = settings.textSize;
    root.dataset.spacing = settings.spacing;
    root.dataset.readingWidth = settings.width;
    root.dataset.theme = settings.theme;
    root.dataset.motion = settings.motion;
    Object.keys(controls).forEach(key => { controls[key].value = settings[key]; });
  }

  function save() {
    const settings = Object.fromEntries(Object.entries(controls).map(([key, control]) => [key, control.value]));
    try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (_) {}
    apply(settings);
  }

  Object.values(controls).forEach(control => control.addEventListener("change", save));
  opener.addEventListener("click", () => dialog.showModal());
  dialog.addEventListener("close", () => opener.focus());
  document.querySelector("#reset-settings").addEventListener("click", () => {
    try { localStorage.removeItem(KEY); } catch (_) {}
    apply(defaults);
  });
  apply(read());
}());
