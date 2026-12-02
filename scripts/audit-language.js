"use strict";

const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const findings = [];
let filesChecked = 0;

function walk(directory) {
  fs.readdirSync(directory, { withFileTypes: true }).forEach(entry => {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(target);
    else if (entry.name.endsWith(".md")) audit(target);
  });
}

function audit(file) {
  filesChecked += 1;
  const relative = path.relative(root, file);
  const text = fs.readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
  text.split(/\n\s*\n/).forEach((paragraph, index) => {
    const plain = paragraph.replace(/^#+\s+/gm, "").replace(/\{\{visual:[^}]+\}\}/g, "").replace(/(?:^|\n)[-*]\s+/g, ". ");
    const paragraphWords = plain.match(/\b[\w'-]+\b/g) || [];
    if (paragraphWords.length > 90) findings.push(`${relative}: paragraph ${index + 1} has ${paragraphWords.length} words (preferred maximum: 90)`);
    plain.split(/[.!?]+(?:\s|$)/).forEach(sentence => {
      const words = sentence.match(/\b[\w'-]+\b/g) || [];
      if (words.length > 24) findings.push(`${relative}: sentence has ${words.length} words: ${sentence.trim().slice(0, 100)}…`);
    });
  });
}

walk(path.join(root, "content"));
console.log(`Language audit checked ${filesChecked} lesson files.`);
if (findings.length) {
  console.log(`${findings.length} editorial warning(s) require review:`);
  findings.forEach(finding => console.log(`- ${finding}`));
} else console.log("No editorial warnings found.");
