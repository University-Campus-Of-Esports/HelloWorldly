# HelloWordly Content Guide

HelloWordly content is a hierarchy of **course → chapter → lesson → activity**. Application source never needs editing for new content. Use unique, lowercase IDs containing letters, numbers and hyphens; IDs are also progress keys and must never be reused.

The current catalogue contains 11 published courses: Programming Foundations I–III, Introduction to AI, Introduction to Computer Networks, Introduction to C#, Introduction to Unity C#, Intermediate Unity C#, Introduction to C++, Introduction to Unreal C++ and Intermediate Unreal C++. The engine courses use the matching language courses as recommended prerequisites.

All paths are relative to the JSON file that contains them. Use forward slashes and never begin a content path with `/`.

## File structure

```text
content/
├── courses.json
└── course-id/
    ├── course.json
    └── 01-chapter-name/
        ├── chapter.json
        ├── lesson-1.json
        └── lesson-1.md
```

## Manifests

`content/courses.json` registers course manifests:

```json
{
  "schemaVersion": 1,
  "courses": [
    { "id": "web-basics", "manifest": "web-basics/course.json" }
  ]
}
```

A course manifest supplies display information and ordered chapter manifests:

```json
{
  "id": "web-basics",
  "title": "Web Basics",
  "icon": "🌍",
  "description": "Learn how simple web pages work.",
  "overview": "A fuller description of the course scope, audience and destination.",
  "categories": ["web development"],
  "topics": ["web", "html"],
  "difficulty": "beginner",
  "series": { "id": "web-development", "part": 1, "label": "I" },
  "estimatedMinutes": 90,
  "prerequisites": ["programming-foundations-1"],
  "tools": ["web browser", "text editor"],
  "status": "published",
  "furtherStudy": [
    {
      "title": "MDN Learn Web Development",
      "url": "https://developer.mozilla.org/en-US/docs/Learn_web_development",
      "description": "Tutorials and reference material for continued study."
    }
  ],
  "chapters": [
    { "id": "html", "manifest": "01-html/chapter.json" }
  ]
}
```

A chapter manifest supplies display information and ordered lesson files:

```json
{
  "id": "html",
  "title": "HTML",
  "description": "Structure content with HTML.",
  "lessons": [
    { "id": "html-elements", "title": "HTML Elements", "file": "lesson-1.json", "version": 1, "estimatedMinutes": 10 }
  ]
}
```

The `id` in every manifest entry must match the `id` inside the referenced file. Increment a lesson's positive integer `version` whenever its activities or completion requirements change. This prevents an older completion record from incorrectly completing revised material.

Give every course a short, recognisable emoji `icon`. Use controlled lowercase values for `categories` and `topics`. Categories name a subject area such as `programming`, `computer networking` or `game development`; do not use the generic `technology` category. Topics should include languages taught, such as `python`, `c#` or `c++`, followed by specific concepts. `difficulty` must be `beginner`, `intermediate` or `advanced`; `status` must be `draft`, `published`, `coming-soon` or `archived`. Each prerequisite is the ID of another course in `content/courses.json`; prerequisites are presented to learners as recommendations rather than access restrictions. Further-study links must use HTTPS and should favour authoritative, stable sources.

A `published` full course must contain at least ten lessons and two further-study resources. Use `draft` while developing a smaller curriculum and publish only after its outcomes cover the stated course scope.

### Interactive code

Use short fenced `python`, `csharp` or `cpp` examples when learners benefit from changing a value and seeing output. These blocks become editable lesson editors automatically only when they contain a recognised output call: `print`, `Debug.Log`, `Debug.LogWarning`, `Debug.LogError`, `Console.WriteLine`, `UE_LOG` or `std::cout`. For authentic language or engine code that the browser adapter cannot evaluate, use a `csharp-static` or `cpp-static` fence. It keeps syntax highlighting without offering a misleading Run button. Keep runnable examples safe, small and relevant. Put the editor beside the concept it demonstrates; do not add a generic sandbox demonstration to the overview page.

Python uses a lazy-loaded Pyodide WebAssembly runtime in a worker. Unity C# and Unreal C++ use an intentionally small browser simulator. It supports common syntax, values, collections, engine types and console logging, but it does not compile a Unity or Unreal project and cannot run scenes, rendering, physics, networking or asset loading. Use editable starter values rather than `input()`, `Console.ReadLine`, `std::cin` or `scanf`; the editor has no stdin prompt. Use an explicit log at the end of an example when the learner needs to observe a result. Do not add boilerplate such as “compatibility mode” or simulated lifecycle messages to learner output.

Run `node scripts/test-code-examples.js`, `node scripts/test-worker-messages.js`, `node scripts/test-code-runner.js`, `node scripts/test-native-introductions.js`, `node scripts/check-cache-versions.js` and `python3 scripts/test-python-examples.py`. Every runnable lesson example must have an exact output expectation in `tests/lesson-outputs.json` or `tests/python-lesson-outputs.json`. The JavaScript tests invoke the browser worker adapter and its message interface; the code-runner test checks editor controls and isolation. The native introduction test compiles standard C# and C++ snippets with .NET 10 and g++; engine snippets remain simulated. Add a deterministic entry in `tests/course-smoke.json` for each new C#/C++ course. Python examples are syntax checked and complete print examples are executed with the local interpreter; stdin examples are rejected.

## Lesson schema

Each lesson JSON file uses this shape:

```json
{
  "id": "html-elements",
  "title": "HTML Elements",
  "introduction": "A one-sentence introduction.",
  "content": "lesson-1.md",
  "learningOutcomes": ["Describe an HTML element."],
  "activities": []
}
```

`content` points to the lesson Markdown in the same directory. Supply at least one learning outcome and two or three activities. A lesson completes only when every activity is correct.

Multiple-choice and true-or-false lesson activities also contribute to that course's daily-quiz pool. The application combines them with general course questions, then deterministically selects and shuffles six questions using the course ID and learner's local date. Activity IDs must therefore remain globally unique, and quiz questions should make sense without the surrounding lesson page; the quiz view displays the source lesson title for context.

## Markdown

Supported syntax is intentionally small:

````markdown
## A heading

Use **strong emphasis**, *emphasis* and `inline code`.

- A list item
- Another item

> A short note.

```text
code or pseudocode
```
````

HTTP and HTTPS links use `[label](https://example.com)`. Raw HTML, tables and nested lists are not supported. Explain one idea at a time, use UK English where appropriate, and put assessed facts in the lesson before asking about them.

Use clear words, active voice and literal language. Aim for no more than 20 words per sentence; the language audit warns above 24. Keep paragraphs to two to four sentences, expand acronyms on first use and define necessary technical terms. Layer each lesson around a short introduction, key idea, concrete example, optional deeper detail and recap. Avoid trick questions and double negatives.

## Key terms and visuals

Lessons may include a `keyTerms` array of `{ "term", "definition" }` objects. These appear as a semantic definition list after the lesson content.

In addition to authored visuals, `js/app.js` adds a lightweight, course-specific concept diagram to every lesson. The diagram stages differ for programming, AI, networking, C#, Unity, C++, and Unreal pathways. Authored diagrams are still preferred when a real relationship, sequence or comparison needs more detail.

Purposeful diagrams use a `visuals` array and a placement token in Markdown. Keep editable Excalidraw sources and exports in an `assets/` directory beside the lesson. See `VISUAL_GUIDE.md` for the full workflow.

```json
"visuals": [{
  "id": "request-flow",
  "kind": "image",
  "src": "assets/request-flow.png",
  "alt": "A browser sends a request to a server and receives a response.",
  "caption": "A web request and response.",
  "description": "The browser sends a request. The server reads it and returns a response."
}]
```

Place it on its own Markdown line with `{{visual:request-flow}}`. Images must be PNG. A `video` visual must use WebM and also provide `poster` and `captions` paths. Visuals never autoplay, and every assessed fact must remain available in text.

## Activity schemas

Every activity requires a globally unique `id`, a supported `type`, a clear `question` and an `explanation` shown after a correct answer.

### Multiple choice

```json
{
  "id": "html-elements-a1",
  "type": "multiple-choice",
  "question": "Which tag creates a paragraph?",
  "options": ["<p>", "<img>", "<title>"],
  "correctIndex": 0,
  "explanation": "The p element represents a paragraph."
}
```

`correctIndex` is zero-based and must identify an existing option. Use one unambiguously best answer.

### True or false

```json
{
  "id": "html-elements-a2",
  "type": "true-false",
  "question": "HTML describes page structure.",
  "correct": true,
  "explanation": "HTML gives content semantic structure."
}
```

`correct` must be a JSON Boolean, not the string `"true"`.

### Fill in the blank

```json
{
  "id": "html-elements-a3",
  "type": "fill-blank",
  "question": "HTML stands for HyperText ___ Language.",
  "acceptedAnswers": ["Markup"],
  "explanation": "HTML is the HyperText Markup Language."
}
```

Answers are compared without case differences and with leading/trailing and repeated whitespace normalised. List genuine variants only; do not include punctuation variants when wording can avoid them.

### Ordering

```json
{
  "id": "html-order-a1",
  "type": "ordering",
  "question": "Arrange the document from outer to inner.",
  "items": [
    { "id": "body", "text": "body" },
    { "id": "html", "text": "html" },
    { "id": "paragraph", "text": "paragraph" }
  ],
  "correctOrder": ["html", "body", "paragraph"],
  "explanation": "The html element contains body, which can contain a paragraph."
}
```

Item IDs must be unique within the activity. `correctOrder` must contain every item ID exactly once. Put `items` in a deliberately incorrect initial order.

## Add content

To add a lesson, create its Markdown and JSON files, then add one `{ "id", "title", "file" }` entry to the chapter's `lessons` array. Ordering in that array controls display and navigation.

To add a chapter, create a directory and `chapter.json`, then add one `{ "id", "manifest" }` entry to the course's `chapters` array.

To add a course, create its directories and manifests, then add one `{ "id", "manifest" }` entry to `content/courses.json`.

## Avoid common errors

- Duplicate or mismatched IDs cause progress and navigation errors.
- A leading `/` breaks project-subdirectory hosting.
- JSON does not allow comments or trailing commas.
- Paths and filenames are case-sensitive on GitHub Pages.
- An out-of-range `correctIndex`, string Boolean or incomplete `correctOrder` cannot be assessed correctly.
- Raw HTML is displayed as text; use supported Markdown.
- Do not put answers only in an explanation or write ambiguous trick questions.
- Do not modify `index.html`, CSS or JavaScript when adding content.

Before publishing, run `node scripts/validate-content.js` and `node scripts/audit-language.js`. Validation follows content and visual paths, checks metadata, ID uniqueness, activities and further-study URLs. The language audit reports editorial warnings rather than rewriting technical prose. Also proofread each activity against its lesson.

For a complete handoff checklist, architecture map and browser smoke-test list, read [AGENTS.md](AGENTS.md). For code changes, also run the JavaScript syntax checks documented there and verify that cache-busting versions are aligned.
