# HelloWordly Visual Guide

Visuals must teach a relationship that prose alone makes harder to understand. Good uses include a sequence, branch, hierarchy, transformation, comparison or system boundary. Do not add decorative images.

Every lesson also receives a small generated concept diagram from its course-specific mapping in `js/app.js`. Use an authored visual when the learner needs a specific relationship, API flow or state change that the generated overview cannot show.

## Required files

Keep the editable `.excalidraw` source and exported `.png` together in the lesson's `assets/` directory. A video also needs a static PNG poster and English WebVTT captions. The site never loads the Excalidraw editor at runtime.

Use a white canvas, `#17201e` text, `#176b59` strokes and `#dff2ec` fills. Colour must reinforce meaning rather than carry it alone. Prefer a left-to-right flow, short labels, generous spacing and at least 24 px text at a 1200 px export width.

Every visual needs concise alternative text, a visible caption and a full prose description. The prose description must communicate every assessed fact. Link to the full-size PNG and check the export at a 320 px viewport and 200% browser zoom.

## Workflow

1. Identify the exact relationship the learner needs to see.
2. Sketch the simplest suitable flow, branch, timeline, tree or comparison.
3. Create and retain the Excalidraw source.
4. Export a 1200 px-wide PNG and keep it below 250 KB.
5. Inspect the PNG for clipping, overlap, crossed arrows and reading order.
6. Add the visual metadata and one `{{visual:id}}` token to the lesson.
7. Run `node scripts/validate-content.js` and `node scripts/audit-language.js`.

Animation is optional. Use WebM only when staged change teaches something the static image cannot. Never autoplay or loop it. Include controls, captions, a static poster and the same complete prose description.

The repository's `scripts/generate-diagrams.js` creates the current Excalidraw sources and learner-facing exports. It requires ImageMagick for PNG conversion and FFmpeg for animated WebM output. These are authoring tools only; the deployed site loads the generated assets and has no Excalidraw runtime dependency.
