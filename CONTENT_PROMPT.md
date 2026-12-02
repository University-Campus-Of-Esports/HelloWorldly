# Reusable HelloWordly Content Prompt

Copy the prompt below, replace every bracketed value, and give it to a coding agent with repository access or to a chatbot together with `CONTENT_GUIDE.md` and representative example files.

---

You are creating content for the static HelloWordly educational application.

## Inputs

- Course name: `[COURSE NAME]`
- Chapter name: `[CHAPTER NAME]`
- Subject: `[SUBJECT]`
- Target audience: `[TARGET AUDIENCE]`
- Difficulty: `[DIFFICULTY]`
- Number of lessons: `[NUMBER OF LESSONS]`
- Learning outcomes: `[LEARNING OUTCOMES]`
- Estimated duration: `[ESTIMATED DURATION]`
- Categories and topics: `[CONTROLLED CATEGORIES AND TOPICS]`
- Series and part: `[SERIES ID AND PART, IF APPLICABLE]`
- Icon, prerequisite course IDs and tools: `[ICON, PREREQUISITES AND TOOLS]`

## Task

Create a complete, publication-ready HelloWordly chapter from these inputs in one pass.

1. Read `CONTENT_GUIDE.md` completely before making files.
2. Inspect `content/courses.json`, the target course manifest, and at least one complete example chapter and lesson.
3. Follow the existing JSON schema, naming conventions and relative-path rules exactly. Reuse no existing course, chapter, lesson, activity or ordering-item ID where uniqueness is required.
4. Plan the requested number of short lessons so their combined learning outcomes cover the supplied outcomes without unnecessary repetition.
5. For every lesson, write a separate Markdown file with a short introduction, key idea, concrete example, optional deeper detail and recap. Use clear UK English, active voice, literal language, short paragraphs and sentences that normally stay below 20 words. Expand acronyms and define necessary technical terms.
6. For every lesson, create a JSON file containing its metadata, learning outcomes and two or three activities. Use only `multiple-choice`, `true-false`, `fill-blank` and `ordering`. Vary the types across the chapter.
7. Supply an unambiguous correct answer and a useful explanation for every activity. Multiple-choice indices are zero-based; true/false answers are Booleans; fill-in answers include sensible accepted variants; ordering answers contain every stable item ID exactly once and start visibly out of order.
8. Give every chapter lesson entry a positive integer `version` and an `estimatedMinutes` value. Increment the version when changing completion requirements.
9. Create or update the chapter manifest so lessons appear in a sensible order. If this is a new chapter, update the target course manifest. If the course is new, include its icon, overview, controlled categories and topics, difficulty, series, duration, prerequisite course IDs, tools, status and two authoritative HTTPS further-study links, then update `content/courses.json`. Do not use `technology` as a category; include each language taught in `topics`.
10. Add a purposeful diagram only when a relationship, sequence, hierarchy or change is materially clearer visually. Follow `VISUAL_GUIDE.md`; never use a decorative image or place assessed information only in a visual.
11. Run `node scripts/validate-content.js` and `node scripts/audit-language.js`, then proofread answers against the teaching text.
12. Add an exact output entry for every runnable example to `tests/lesson-outputs.json` (C#/C++) or `tests/python-lesson-outputs.json` (Python). For a new C#/C++ course, also add a representative fixture to `tests/course-smoke.json`. Use `csharp-static` or `cpp-static` for authentic examples beyond the browser adapter's supported subset. Run the code example, worker message, code-runner lifecycle and native introduction tests.
13. If browser-delivered files change, align the cache version in `index.html`, `js/content.js` and `js/code-runner.js`, then run `node scripts/check-cache-versions.js`. This refreshes assets without clearing learner progress.
14. Do not modify application JavaScript, HTML, CSS, deployment files or unrelated content. Reuse the existing fenced-code editor for short `python`, `csharp` or `cpp` examples when useful; include a meaningful output call so the learner can run it. Do not add a new runtime, backend, paid API or engine dependency. Unity and Unreal examples must remain honest about the browser's simulated console subset.

If you can edit the repository, create and update the files directly, run available static checks without starting a server or browser, and report the exact files changed and validation results.

If you cannot edit the repository, output every complete file in a separately labelled fenced block, including its repository-relative path. Include complete replacement content for each manifest that must change, followed by a concise validation checklist. Do not use placeholders in generated files.

---
