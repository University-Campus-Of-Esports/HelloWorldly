(function () {
  "use strict";

  const cache = new Map();
  const CONTENT_VERSION = "11";

  function resolve(path, base) {
    return new URL(path, base || document.baseURI).href;
  }

  function versioned(url) {
    const result = new URL(url, document.baseURI);
    result.searchParams.set("v", CONTENT_VERSION);
    return result.href;
  }

  async function loadJSON(path, base) {
    const url = versioned(resolve(path, base));
    if (cache.has(url)) return cache.get(url);
    const request = fetch(url).then(async response => {
      if (!response.ok) throw new Error(`Could not load ${path} (${response.status}).`);
      try { return await response.json(); }
      catch (_) { throw new Error(`The JSON in ${path} is not valid.`); }
    });
    cache.set(url, request);
    return request;
  }

  async function loadText(path, base) {
    const url = versioned(resolve(path, base));
    if (cache.has(url)) return cache.get(url);
    const request = fetch(url).then(response => {
      if (!response.ok) throw new Error(`Could not load ${path} (${response.status}).`);
      return response.text();
    });
    cache.set(url, request);
    return request;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function inline(text) {
    let safe = escapeHTML(text);
    safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    safe = safe.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noopener noreferrer">$1</a>');
    return safe;
  }

  function highlightCode(source, language) {
    const aliases = { cs: "csharp", "c#": "csharp", "c++": "cpp", "csharp-static": "csharp", "cpp-static": "cpp", sh: "bash", shell: "bash", js: "javascript" };
    const name = aliases[language] || language || "text";
    const keywords = {
      cpp: "alignas alignof auto bool break case catch char class const constexpr continue default delete do double else enum explicit false float for friend if inline int long namespace new nullptr operator private protected public return short signed sizeof static struct switch template this throw true try typedef typename union unsigned using virtual void volatile while",
      csharp: "abstract as base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using virtual void volatile while async await var",
      javascript: "async await break case catch class const continue debugger default delete do else export extends false finally for function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield",
      python: "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield",
      bash: "case do done elif else esac fi for function if in local return then until while",
      json: "true false null"
    };
    const engineTypes = new Set((name === "csharp"
      ? "UnityEngine MonoBehaviour SerializeField Header Range Debug Vector2 Vector3 Quaternion Mathf Transform Time Random GameObject Awake Start Update FixedUpdate"
      : name === "cpp"
        ? "UCLASS USTRUCT UPROPERTY UFUNCTION GENERATED_BODY TEXT UE_LOG AActor UObject APawn FString FName FVector FRotator TArray TMap FMath BeginPlay Tick LogTemp Super"
        : "").split(" "));
    if (!keywords[name]) return escapeHTML(source);
    const keywordSet = new Set(keywords[name].split(" "));
    const pattern = name === "bash" || name === "python"
      ? /#[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][\w]*\b/g
      : /\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][\w]*\b/g;
    let output = "";
    let lastIndex = 0;
    source.replace(pattern, (token, offset) => {
      output += escapeHTML(source.slice(lastIndex, offset));
      let kind = "";
      if (token.startsWith("//") || token.startsWith("/*") || ((name === "bash" || name === "python") && token.startsWith("#"))) kind = "comment";
      else if (token.startsWith("\"") || token.startsWith("'")) kind = "string";
      else if (/^\d/.test(token)) kind = "number";
      else if (engineTypes.has(token)) kind = "engine";
      else if (keywordSet.has(token)) kind = "keyword";
      output += kind ? `<span class="syntax-${kind}">${escapeHTML(token)}</span>` : escapeHTML(token);
      lastIndex = offset + token.length;
      return token;
    });
    return output + escapeHTML(source.slice(lastIndex));
  }

  function isRunnableExample(source, language) {
    const name = String(language || "").toLowerCase();
    if (name === "python" || name === "py") return /\bprint\s*\(/.test(source);
    if (name === "csharp" || name === "cs" || name === "c#") return /\b(?:Debug\.Log(?:Warning|Error)?|Console\.WriteLine)\s*\(/.test(source);
    if (name === "cpp" || name === "c++") return /\b(?:UE_LOG|std::cout)\s*[(<]/.test(source);
    return false;
  }

  // A deliberately small renderer: raw HTML is escaped before supported Markdown is added.
  function renderVisual(visual, base) {
    const captionId = `visual-${escapeHTML(visual.id)}-caption`;
    const source = escapeHTML(resolve(visual.src, base));
    const caption = `<figcaption id="${captionId}">${escapeHTML(visual.caption)}</figcaption>`;
    const description = `<details class="visual-description"><summary>Diagram explained in words</summary><p>${escapeHTML(visual.description)}</p></details>`;
    if (visual.kind === "video") {
      const poster = escapeHTML(resolve(visual.poster, base));
      const captions = escapeHTML(resolve(visual.captions, base));
      return `<figure class="lesson-visual lesson-animation"><video controls preload="none" poster="${poster}" aria-label="${escapeHTML(visual.alt)}" aria-describedby="${captionId}"><source src="${source}" type="video/webm"><track kind="captions" src="${captions}" srclang="en" label="English" default><p>Your browser cannot play this animation. <a href="${source}">Download the animation</a>.</p></video>${caption}${description}</figure>`;
    }
    return `<figure class="lesson-visual"><a href="${source}" target="_blank" rel="noopener"><img src="${source}" alt="${escapeHTML(visual.alt)}" loading="lazy" decoding="async"></a>${caption}${description}</figure>`;
  }

  function renderMarkdown(markdown, visuals, base) {
    const lines = String(markdown).replace(/\r/g, "").split("\n");
    const visualMap = new Map((visuals || []).map(visual => [visual.id, visual]));
    const output = [];
    let paragraph = [];
    let list = null;
    let code = null;

    function flushParagraph() {
      if (paragraph.length) output.push(`<p>${inline(paragraph.join(" "))}</p>`);
      paragraph = [];
    }
    function flushList() {
      if (list) output.push(`<${list.type}>${list.items.map(item => `<li>${inline(item)}</li>`).join("")}</${list.type}>`);
      list = null;
    }

    lines.forEach(line => {
      if (code !== null) {
        if (/^```/.test(line)) {
          const source = code.lines.join("\n");
          const runnable = isRunnableExample(source, code.language);
          output.push(`<pre class="code-block" data-language="${escapeHTML(code.language)}" data-runnable="${runnable}" data-source="${escapeHTML(source)}"><code class="language-${escapeHTML(code.language)}">${highlightCode(source, code.language)}</code></pre>`);
          code = null;
        } else code.lines.push(line);
        return;
      }
      const fence = line.match(/^```\s*([\w#+-]*)/);
      if (fence) { flushParagraph(); flushList(); code = { language: (fence[1] || "text").toLocaleLowerCase("en-GB"), lines: [] }; return; }
      const heading = line.match(/^(#{1,3})\s+(.+)$/);
      const visualToken = line.match(/^\{\{visual:([a-z0-9-]+)\}\}$/);
      const bullet = line.match(/^[-*]\s+(.+)$/);
      const numbered = line.match(/^\d+\.\s+(.+)$/);
      const quote = line.match(/^>\s?(.*)$/);
      if (visualToken) {
        flushParagraph(); flushList();
        const visual = visualMap.get(visualToken[1]);
        if (visual) output.push(renderVisual(visual, base));
      } else if (heading) { flushParagraph(); flushList(); const level = heading[1].length; output.push(`<h${level}>${inline(heading[2])}</h${level}>`); }
      else if (bullet || numbered) {
        flushParagraph();
        const type = bullet ? "ul" : "ol";
        if (list && list.type !== type) flushList();
        if (!list) list = { type, items: [] };
        list.items.push((bullet || numbered)[1]);
      } else if (quote) { flushParagraph(); flushList(); output.push(`<blockquote>${inline(quote[1])}</blockquote>`); }
      else if (!line.trim()) { flushParagraph(); flushList(); }
      else { if (list) flushList(); paragraph.push(line.trim()); }
    });
    flushParagraph(); flushList();
    if (code !== null) {
      const source = code.lines.join("\n");
      const runnable = isRunnableExample(source, code.language);
      output.push(`<pre class="code-block" data-language="${escapeHTML(code.language)}" data-runnable="${runnable}" data-source="${escapeHTML(source)}"><code class="language-${escapeHTML(code.language)}">${highlightCode(source, code.language)}</code></pre>`);
    }
    return output.join("\n");
  }

  async function loadCourse(courseEntry, indexUrl) {
    const manifestUrl = resolve(courseEntry.manifest, indexUrl);
    const course = await loadJSON(manifestUrl);
    const chapters = await Promise.all(course.chapters.map(async chapterEntry => {
      const chapterUrl = resolve(chapterEntry.manifest, manifestUrl);
      const chapter = await loadJSON(chapterUrl);
      return { ...chapter, manifestUrl: chapterUrl };
    }));
    return { ...course, manifestUrl, chapters };
  }

  async function loadLesson(chapter, lessonEntry) {
    const lessonUrl = resolve(lessonEntry.file, chapter.manifestUrl);
    const lesson = await loadJSON(lessonUrl);
    const markdown = await loadText(lesson.content, lessonUrl);
    return { ...lesson, markdown, lessonUrl };
  }

  window.Content = { loadJSON, loadCourse, loadLesson, renderMarkdown, escapeHTML, highlightCode };
}());
