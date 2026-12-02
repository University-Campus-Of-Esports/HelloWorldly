# HelloWordly

Short, interactive lessons for learning technical subjects one step at a time.

[![Deploy to GitHub Pages](https://github.com/University-Campus-Of-Esports/HelloWorldly/actions/workflows/deploy.yml/badge.svg)](https://github.com/University-Campus-Of-Esports/HelloWorldly/actions/workflows/deploy.yml)

[View the live site](https://university-campus-of-esports.github.io/HelloWorldly/) · [Create course content](CONTENT_GUIDE.md) · [Report an issue](https://github.com/University-Campus-Of-Esports/HelloWorldly/issues)

HelloWordly is a mobile-first learning app built for concise explanations and hands-on activities. It includes 110 lessons across 11 structured courses: **Programming Foundations I–III**, **Introduction to AI**, **Introduction to Computer Networks**, **Introduction to C#**, **Introduction to Unity C#**, **Intermediate Unity C#**, **Introduction to C++**, **Introduction to Unreal C++** and **Intermediate Unreal C++**.

The app runs entirely in the browser. There are no accounts, backend services, npm build dependencies or paid APIs, and learning progress stays on the user's device. Python execution lazy-loads Pyodide from its public WebAssembly CDN when used.

## What you can do

- Work through short, paged lesson steps instead of a long wall of text.
- Practise with multiple-choice, true-or-false, fill-in-the-blank, and ordering activities.
- Get immediate feedback, retry activities, and track lesson and course completion.
- Resume where you left off with progress saved in browser storage.
- Search and filter courses by category, topic and difficulty.
- See course prerequisites, tools, time estimates and curated further-study links.
- Follow recommended prerequisite links and language-labelled pathways from beginner through advanced material.
- Complete a date-seeded daily practice mix drawn from every course's activity pool.
- Navigate by keyboard and use visible focus states and semantic controls.
- Adjust text size, spacing, reading width, colour theme and motion preferences.
- Use accessible diagrams with captions and complete text descriptions.
- Edit and run short Python, Unity C# and Unreal C++ examples in lessons.
- Use the [code sandbox](#/sandbox) for open-ended browser practice.
- Reach the intermediate Unity and Unreal pathways through their recommended beginner prerequisites.
- Share or refresh lesson URLs without losing your place.

## Run locally

Because lesson content is loaded with `fetch`, serve the repository through a local web server instead of opening `index.html` directly.

```bash
git clone https://github.com/University-Campus-Of-Esports/HelloWorldly.git
cd HelloWorldly
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000). Depending on your Python installation, the command may be `python3 -m http.server 8000` or `py -m http.server 8000`.

## Create or edit a course

Application code and learning content are kept separate. Course metadata and activities use JSON, while lesson explanations use Markdown.

```text
content/
├── courses.json
└── ai-fundamentals/
    ├── course.json
    └── 01-what-is-ai/
        ├── chapter.json
        ├── lesson-1-1.json
        └── lesson-1-1.md
```

To add content:

1. Add a lesson's JSON metadata and Markdown content to a chapter directory.
2. Register the lesson in the chapter's `chapter.json` manifest.
3. Register new chapters in `course.json` and new courses in `content/courses.json`.
4. Run `node scripts/validate-content.js` and `node scripts/audit-language.js` before publishing.
5. Add an exact output expectation for every runnable example in `tests/lesson-outputs.json` or `tests/python-lesson-outputs.json`. New C#/C++ courses also need a representative fixture in `tests/course-smoke.json`. Run the code example, worker message, code-runner lifecycle, native introduction and cache version checks before publishing.

See the [content authoring guide](CONTENT_GUIDE.md) for schemas and examples. The [content prompt](CONTENT_PROMPT.md) is also available as a reusable brief for generating a complete chapter with an AI assistant.

### Diagram authoring

Editable Excalidraw sources and their learner-facing PNG/WebM exports live beside lesson content. Read [VISUAL_GUIDE.md](VISUAL_GUIDE.md) before adding or changing a diagram. The included generator needs ImageMagick and FFmpeg, but those tools are used only by authors; learners receive ordinary static assets with no runtime package dependency.

```bash
node scripts/generate-diagrams.js
node scripts/validate-content.js
```

## Project structure

```text
├── .github/workflows/   # GitHub Pages deployment
├── content/             # Course, chapter, and lesson content
├── js/                  # Navigation, activities, content, and progress logic
├── scripts/             # Content validation, language audit and diagram generation
├── index.html           # Application shell
└── style.css            # Responsive interface and theme
```

HelloWordly uses HTML, CSS, and vanilla JavaScript. Its deliberately limited Markdown renderer escapes raw HTML and supports headings, paragraphs, emphasis, lists, blockquotes, fenced code blocks, and HTTP(S) links. Lesson routes, completion screens, quizzes and code editors are rendered by `js/app.js`; content loading and Markdown rendering live in `js/content.js`; activity assessment and browser progress are kept in separate modules.

## Browser code execution

Fenced `python`, `csharp` and `cpp` examples become shared code editors when they contain a supported output call. Python loads Pyodide WebAssembly on first run inside a Web Worker, with a five-second timeout and Stop control. C# and C++ use a small browser compatibility simulator; unsupported syntax and engine APIs produce diagnostics. The editor labels simulated execution clearly. Authentic examples outside the supported subset use `csharp-static` or `cpp-static` fences, retaining syntax highlighting without a Run button.

The deployment checks every runnable lesson example against an exact expected output, verifies the worker message path and editor lifecycle, and checks regression cases. It compiles the standard language introduction examples with .NET and g++, and syntax-checks and executes runnable Python examples. Unity and Unreal examples remain simulations of the console subset.

## Deploy

The included GitHub Actions workflow deploys the static site to GitHub Pages whenever a change reaches `main`.

For a fork or new repository:

1. Open **Settings → Pages** in the GitHub repository.
2. Under **Build and deployment**, select **GitHub Actions** as the source.
3. Push to `main` or manually run the **Deploy HelloWordly to GitHub Pages** workflow.

Relative URLs are resolved from `document.baseURI`, so the app works as either an account site or a project site hosted below a repository path.

## Contributing

Contributions are welcome. Before opening a pull request, please:

- Keep the app dependency-free unless a change clearly justifies otherwise.
- Follow the existing content manifests and naming conventions.
- Test navigation, activities, progress persistence, and keyboard interaction locally.
- Keep lessons concise, approachable, and suitable for their stated audience.
- Run the content, language and JavaScript checks listed in [AGENTS.md](AGENTS.md).
- Update documentation when changing a learner-facing route, content schema, execution adapter or authoring workflow.

If you are proposing a substantial feature or content change, open an issue first so the approach can be discussed.

## Current limitations

- Progress is specific to one browser and device and is removed when site storage is cleared.
- Activities use fixed answers; the app does not use AI-based assessment. Code execution is limited to the documented browser runtimes and simulators above.
- Daily practice changes on the learner's local calendar day and retains recent results on the device.
- There is currently no account synchronisation or offline mode.
- Unity C# and Unreal C++ are syntax-and-console simulations, not full engine compilation; scene rendering, physics, networking and asset loading are intentionally outside scope.
