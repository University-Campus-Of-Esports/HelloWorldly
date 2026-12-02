# HelloWordly agent handoff

This repository is a static, dependency-light learning site. Keep changes understandable to a student-facing web developer and compatible with GitHub Pages.

## Product intent

HelloWordly teaches technical ideas in short steps for young university students, including learners who may benefit from plain language, generous spacing, repetition and immediate checks. Lessons should be approachable, concrete and accessible. Do not add projects, account systems, backend services or paid APIs.

## Architecture

- `index.html` is the application shell and contains cache-busted asset URLs.
- `style.css` contains the responsive layout, themes, code editor, diagrams and completion animation.
- `js/app.js` owns routing, course/lesson/quiz/sandbox screens, generated concept diagrams, lesson practice tasks and completion navigation.
- `js/content.js` fetches versioned JSON/Markdown and renders the intentionally small Markdown subset.
- `js/activities.js` renders and assesses multiple-choice, true/false, fill-blank and ordering activities.
- `js/progress.js` stores completion and daily-practice state in browser `localStorage`.
- `js/settings.js` stores reading preferences such as text size, spacing, theme, width and reduced motion.
- `js/code-runner.js` is the reusable editor UI. `js/code-worker.js` executes Python through lazy Pyodide and simulates the supported Unity C#/Unreal C++ console subset.
- `content/` is the source of truth for courses. New content should not require JavaScript changes.
- `scripts/validate-content.js` validates manifests, IDs, activities, paths, visuals and HTTPS resources. `scripts/audit-language.js` reports readability warnings.

## Content rules

1. Register every course in `content/courses.json` and keep its manifest ID in sync.
2. Use lowercase, globally unique IDs. IDs are progress keys; do not reuse an old ID for different material.
3. A published course needs at least ten lessons and two HTTPS further-study resources.
4. Add at least two activities per lesson. Explain the answer in the lesson before assessing it.
5. Use UK English, short sentences, active voice and literal wording. Avoid trick questions, unexplained acronyms and references to out-of-scope projects.
6. Use `python`, `csharp` or `cpp` fences for interactive examples. Include meaningful output (`print`, `Debug.Log*`, `Console.WriteLine`, `UE_LOG` or `std::cout`) when a learner should run a snippet. Text-only snippets do not need a Run button. Do not use stdin calls such as Python `input()`, `Console.ReadLine`, `std::cin` or `scanf`; provide editable starter values instead.
7. Keep Unity examples honest about simulated engine mode. Use authentic APIs, but do not imply scenes, rendering, physics, networking or full compilation run in the browser.
8. Keep Unreal examples authentic (`UCLASS`, `UPROPERTY`, `UFUNCTION`, `GENERATED_BODY`, `UE_LOG`, `FVector`, `TArray`, etc.) and provide useful log output. Unsupported APIs should produce a clear diagnostic, not fabricated behaviour.
9. For a bespoke diagram, keep the Excalidraw source and PNG/WebM export in the lesson `assets/` folder, add alt text, caption, prose description and exactly one Markdown visual token. Every lesson also receives a lightweight generated concept diagram from `js/app.js`.
10. Preserve prerequisite IDs and further-study links. Prerequisites are recommendations, not access gates.

## Local verification

Run these from the repository root after content or code changes:

```bash
node scripts/validate-content.js
node scripts/audit-language.js
node --check js/app.js
node --check js/content.js
node --check js/activities.js
node --check js/code-runner.js
node --check js/code-worker.js
node scripts/test-code-examples.js
node scripts/test-worker-messages.js
node scripts/test-code-runner.js
node scripts/test-native-introductions.js
node scripts/check-cache-versions.js
python3 scripts/test-python-examples.py
git diff --check
```

For a browser smoke test, serve the root because `fetch()` does not work reliably from `file://`:

```bash
python3 -m http.server 8000
```

Then check home filters, prerequisite links, a lesson's Next/Back flow, completion screen, daily quiz, sandbox, settings, keyboard focus and a runnable example. When testing a new course, clear only the site's local storage if stale completion state hides a lesson; do not change content IDs to work around browser data.

Every runnable C#/C++ lesson example needs an exact output entry in `tests/lesson-outputs.json`; runnable Python examples need one in `tests/python-lesson-outputs.json`. A new C#/C++ course also needs a small course smoke test in `tests/course-smoke.json`. The worker message test checks the same request/response path used in the browser. The code-runner test checks editor isolation, Stop, Reset and route cleanup. The native introduction test compiles standard C# and C++ examples with .NET 10 and g++.

When changing browser-delivered JavaScript, Markdown, JSON or styles, increment the shared cache version in `index.html`, `js/content.js` and `js/code-runner.js`. Run `node scripts/check-cache-versions.js`; do not rely on learners clearing their browser cache manually. This changes fetched asset URLs without deleting local progress.

## Safe change boundaries

- Prefer content-only changes for curriculum work.
- Reuse existing renderer, editor and activity components rather than adding a parallel implementation.
- Use `apply_patch` for edits and preserve unrelated work in a dirty working tree.
- Keep cache-busting versions in `index.html`, `js/content.js` and worker URLs aligned when browser-delivered code changes.
- Do not add npm dependencies or a build step without documenting the GitHub Pages impact.
- If a requirement would need a real Unity/Unreal toolchain, backend execution or user accounts, explain the boundary and implement the smallest honest browser-side alternative.

## Handoff checklist

- What changed and why?
- Which course/content IDs or routes were added?
- Which validation commands passed?
- Did the change alter simulated execution, caching or persistence behaviour?
- Are README, `CONTENT_GUIDE.md` or `VISUAL_GUIDE.md` updates needed?
