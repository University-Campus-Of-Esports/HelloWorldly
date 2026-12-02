"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const diagrams = [
  { dir: "content/networking-introduction/01-network-basics/assets", name: "network-roles", title: "How a network shares a service", nodes: ["Laptop\nclient", "Wi-Fi / cable\nconnection", "Server\nprovides page"], note: "The client asks. The server responds." },
  { dir: "content/networking-introduction/02-layers-and-protocols/assets", name: "network-layers", animate: true, title: "The same message passes through four layers", nodes: ["Application\nHTTP message", "Transport\nTCP delivery", "Internet\nIP routing", "Link\nWi-Fi or Ethernet"], note: "Each layer has one clear job." },
  { dir: "content/networking-introduction/03-addressing-and-delivery/assets", name: "local-or-remote", title: "A host chooses local delivery or its gateway", nodes: ["Destination\nIP address", "Same subnet?\nCompare prefix", "Local device\nor default gateway"], note: "Remote packets go to the default gateway." },
  { dir: "content/networking-introduction/04-web-and-diagnostics/assets", name: "web-request", animate: true, title: "From a domain name to a web page", nodes: ["Browser asks\nfor example.com", "DNS returns\nan IP address", "HTTPS request\nto server", "Server returns\nthe page"], note: "DNS finds the address. HTTPS carries the request." },
  { dir: "content/networking-introduction/05-network-security/assets", name: "defence-in-depth", title: "Several controls protect a network together", nodes: ["Updates\nremove known flaws", "Authentication\nchecks identity", "Firewall\nfilters traffic", "Backups\nsupport recovery"], note: "One control can fail. Layers reduce the risk." },
  { dir: "content/programming-foundations-1/01-programs-and-problems/assets", name: "input-process-output", animate: true, title: "A program transforms input into output", nodes: ["Input\nplayer command", "Process\napply game rules", "Output\nupdated score"], note: "Be precise about what enters, changes and leaves." },
  { dir: "content/programming-foundations-1/02-values-and-expressions/assets", name: "variable-state", title: "A variable links a name to a current value", nodes: ["Name\nscore", "Current value\n10", "Assignment\nscore = 15"], note: "Assignment replaces the current value." },
  { dir: "content/programming-foundations-1/03-control-and-functions/assets", name: "branching", title: "A condition selects one path", nodes: ["Check\nhealth > 0", "True\nkeep playing", "False\nshow game over"], note: "Only the matching branch runs." },
  { dir: "content/programming-foundations-1/04-debugging-and-projects/assets", name: "debug-cycle", animate: true, title: "Debugging is an evidence cycle", nodes: ["Observe\nthe failure", "Form\na hypothesis", "Test one\nsmall change", "Compare\nthe result"], note: "Repeat with new evidence until the cause is clear." },
  { dir: "content/programming-foundations-1/06-collections-and-state/assets", name: "collection", title: "A collection groups related values", nodes: ["Inventory", "Item 0\nkey", "Item 1\npotion", "Item 2\nmap"], note: "One name gives access to several related items." },
  { dir: "content/ai-fundamentals/03-how-ai-works/assets", name: "spam-classifier", animate: true, title: "How an email spam classifier learns", nodes: ["Label example\nemails", "Train model\non patterns", "Check with\nunseen emails", "Classify a\nnew email"], note: "Real examples connect training, evaluation and use." },
  { dir: "content/programming-foundations-2/04-tests-version-control-project/assets", name: "basket-test", animate: true, title: "A test checks a shopping basket rule", nodes: ["Arrange\nempty basket", "Act\nadd £5 item", "Assert\ntotal is £5"], note: "A real example turns a requirement into evidence." },
  { dir: "content/programming-foundations-3/03-apis-async-and-security/assets", name: "api-request", animate: true, title: "A weather app calls an API", nodes: ["App sends\ncity request", "API validates\nthe request", "Service reads\nweather data", "App receives\nJSON response"], note: "Clear boundaries make failures easier to locate." },
  { dir: "content/cpp-fundamentals/04-gameplay-classes/assets", name: "damage-event", animate: true, title: "An Unreal character receives damage", nodes: ["Collision\noccurs", "Damage event\nis raised", "Health component\nupdates", "UI shows\nnew health"], note: "Each gameplay object has one focused job." },
  { dir: "content/unity-csharp-fundamentals/04-unity-gameplay-scripts/assets", name: "coin-collection", animate: true, title: "A Unity player collects a coin", nodes: ["Player enters\ntrigger", "Script checks\ncoin tag", "Score\nincreases", "Coin object\nis removed"], note: "One player action becomes a clear event sequence." }
];

function escapeXml(value) { return value.replace(/[&<>]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[char]); }

function svg(diagram, visibleCount = diagram.nodes.length) {
  const width = 1200; const height = 520; const count = diagram.nodes.length;
  if (diagram.name === "branching") {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 1200 520"><style>.title{font:700 38px Arial,sans-serif;fill:#17201e}.node{font:600 24px Arial,sans-serif;fill:#17201e}.label,.note{font:22px Arial,sans-serif;fill:#314843}.box{fill:#dff2ec;stroke:#176b59;stroke-width:4}.arrow{stroke:#176b59;stroke-width:6;fill:none}</style><rect width="1200" height="520" fill="#fff"/><text x="600" y="70" text-anchor="middle" class="title">A condition selects one path</text><rect x="90" y="180" width="280" height="130" rx="22" class="box"/><text x="230" y="230" text-anchor="middle" class="node">Check</text><text x="230" y="268" text-anchor="middle" class="node">health &gt; 0</text><path d="M370 245 L505 155" class="arrow"/><polygon points="495,151 520,145 506,167" fill="#176b59"/><path d="M370 245 L505 335" class="arrow"/><polygon points="506,323 520,345 495,339" fill="#176b59"/><text x="430" y="170" class="label">True</text><text x="430" y="330" class="label">False</text><rect x="520" y="90" width="310" height="120" rx="22" class="box"/><text x="675" y="160" text-anchor="middle" class="node">Keep playing</text><rect x="520" y="285" width="310" height="120" rx="22" class="box"/><text x="675" y="355" text-anchor="middle" class="node">Show game over</text><text x="600" y="470" text-anchor="middle" class="note">Only the matching branch runs.</text></svg>`;
  }
  const boxWidth = count === 4 ? 235 : 285; const gap = count === 4 ? 55 : 100;
  const total = count * boxWidth + (count - 1) * gap; const start = (width - total) / 2;
  const boxes = diagram.nodes.map((label, index) => {
    if (index >= visibleCount) return "";
    const x = start + index * (boxWidth + gap); const lines = label.split("\n");
    const text = lines.map((line, lineIndex) => `<text x="${x + boxWidth / 2}" y="${235 + lineIndex * 34}" text-anchor="middle" class="node">${escapeXml(line)}</text>`).join("");
    const arrow = index < count - 1 ? `<line x1="${x + boxWidth}" y1="235" x2="${x + boxWidth + gap - 18}" y2="235" class="arrow"/><polygon points="${x + boxWidth + gap - 18},226 ${x + boxWidth + gap},235 ${x + boxWidth + gap - 18},244" fill="#176b59"/>` : "";
    return `<rect x="${x}" y="170" width="${boxWidth}" height="130" rx="22" class="box"/>${text}${arrow}`;
  }).join("");
  const note = visibleCount === diagram.nodes.length ? `<text x="600" y="410" text-anchor="middle" class="note">${escapeXml(diagram.note)}</text>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><style>.title{font:700 38px Arial,sans-serif;fill:#17201e}.node{font:600 24px Arial,sans-serif;fill:#17201e}.note{font:24px Arial,sans-serif;fill:#314843}.box{fill:#dff2ec;stroke:#176b59;stroke-width:4}.arrow{stroke:#176b59;stroke-width:6}</style><rect width="1200" height="520" fill="#fff"/><text x="600" y="75" text-anchor="middle" class="title">${escapeXml(diagram.title)}</text>${boxes}${note}</svg>`;
}

function excalidraw(diagram) {
  const count = diagram.nodes.length; const width = count === 4 ? 235 : 285; const gap = count === 4 ? 55 : 100; const total = count * width + (count - 1) * gap; const start = (1200 - total) / 2;
  const elements = [{ id: "title", type: "text", x: 250, y: 35, width: 700, height: 50, angle: 0, strokeColor: "#17201e", backgroundColor: "transparent", fillStyle: "solid", strokeWidth: 1, strokeStyle: "solid", roughness: 0, opacity: 100, groupIds: [], frameId: null, roundness: null, seed: 1, version: 1, versionNonce: 1, isDeleted: false, boundElements: null, updated: 1, link: null, locked: false, text: diagram.title, fontSize: 36, fontFamily: 2, textAlign: "center", verticalAlign: "top", containerId: null, originalText: diagram.title, autoResize: true, lineHeight: 1.25 }];
  diagram.nodes.forEach((label, index) => { const x = start + index * (width + gap); elements.push({ id: `box-${index}`, type: "rectangle", x, y: 170, width, height: 130, angle: 0, strokeColor: "#176b59", backgroundColor: "#dff2ec", fillStyle: "solid", strokeWidth: 3, strokeStyle: "solid", roughness: 0, opacity: 100, groupIds: [], frameId: null, roundness: { type: 3 }, seed: 100 + index, version: 1, versionNonce: 100 + index, isDeleted: false, boundElements: null, updated: 1, link: null, locked: false }); elements.push({ id: `label-${index}`, type: "text", x: x + 20, y: 205, width: width - 40, height: 60, angle: 0, strokeColor: "#17201e", backgroundColor: "transparent", fillStyle: "solid", strokeWidth: 1, strokeStyle: "solid", roughness: 0, opacity: 100, groupIds: [], frameId: null, roundness: null, seed: 200 + index, version: 1, versionNonce: 200 + index, isDeleted: false, boundElements: null, updated: 1, link: null, locked: false, text: label, fontSize: 24, fontFamily: 2, textAlign: "center", verticalAlign: "middle", containerId: null, originalText: label, autoResize: true, lineHeight: 1.25 }); });
  return JSON.stringify({ type: "excalidraw", version: 2, source: "HelloWordly", elements, appState: { viewBackgroundColor: "#ffffff", gridSize: null }, files: {} }, null, 2) + "\n";
}

diagrams.forEach(diagram => {
  const directory = path.join(root, diagram.dir); fs.mkdirSync(directory, { recursive: true });
  const svgFile = path.join(directory, `${diagram.name}.svg`); const pngFile = path.join(directory, `${diagram.name}.png`);
  fs.writeFileSync(svgFile, svg(diagram));
  fs.writeFileSync(path.join(directory, `${diagram.name}.excalidraw`), excalidraw(diagram));
  try {
    execFileSync("magick", [svgFile, "-background", "white", "-alpha", "remove", "-strip", "-resize", "1200x", pngFile]);
  } catch (error) {
    // Some managed shells report EPERM after ImageMagick exits successfully.
    if (!fs.existsSync(pngFile) || fs.statSync(pngFile).size === 0) throw error;
  }
  fs.unlinkSync(svgFile);
  if (diagram.animate) {
    const stageDirectory = path.join(directory, `.stages-${diagram.name}`); fs.mkdirSync(stageDirectory, { recursive: true });
    diagram.nodes.forEach((_, index) => {
      const stageSvg = path.join(stageDirectory, `stage-${String(index).padStart(2, "0")}.svg`);
      const stagePng = path.join(stageDirectory, `stage-${String(index).padStart(2, "0")}.png`);
      fs.writeFileSync(stageSvg, svg(diagram, index + 1));
      try { execFileSync("magick", [stageSvg, "-background", "white", "-alpha", "remove", "-strip", "-resize", "1200x", stagePng]); }
      catch (error) { if (!fs.existsSync(stagePng) || fs.statSync(stagePng).size === 0) throw error; }
    });
    const videoFile = path.join(directory, `${diagram.name}.webm`);
    try { execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "0.75", "-i", path.join(stageDirectory, "stage-%02d.png"), "-vf", "fps=24,format=yuv420p", "-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", videoFile]); }
    catch (error) { if (!fs.existsSync(videoFile) || fs.statSync(videoFile).size === 0) throw error; }
    const cueLength = 1.333;
    const cues = diagram.nodes.map((label, index) => `${index + 1}\n00:00:${String((index * cueLength).toFixed(3)).padStart(6, "0")} --> 00:00:${String(((index + 1) * cueLength).toFixed(3)).padStart(6, "0")}\n${label.replace("\n", ": ")}\n`).join("\n");
    fs.writeFileSync(path.join(directory, `${diagram.name}.vtt`), `WEBVTT\n\n${cues}`);
    fs.rmSync(stageDirectory, { recursive: true });
  }
});

console.log(`Generated ${diagrams.length} editable diagrams and PNG exports.`);
