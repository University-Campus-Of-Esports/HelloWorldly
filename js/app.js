(function () {
  "use strict";
  const app = document.querySelector("#app");
  const resetButton = document.querySelector("#reset-progress");
  let loadedCourses = [];
  let renderNumber = 0;

  function node(tag, className, text) {
    const result = document.createElement(tag);
    if (className) result.className = className;
    if (text !== undefined) result.textContent = text;
    return result;
  }
  function link(text, href) { const result = node("a", "", text); result.href = href; return result; }
  function showStatus(text, error) { app.replaceChildren(node("p", error ? "error" : "status", text)); }
  function allLessonEntries(course) { return course.chapters.flatMap(chapter => chapter.lessons); }
  function courseById(id) { return loadedCourses.find(course => course.id === id); }
  function courseLanguage(course) {
    const topics = new Set(course.topics || []);
    if (topics.has("c++") || topics.has("unreal engine") || course.id === "cpp-fundamentals") return "cpp";
    if (topics.has("c#") || topics.has("unity") || course.id === "unity-csharp-fundamentals") return "csharp";
    return "python";
  }
  const courseDiagramMap = {
    "programming-foundations-1": { steps: ["Problem", "Algorithm", "Code", "Test"], caption: "Turn a problem into a tested program." },
    "programming-foundations-2": { steps: ["Data", "Object", "Transform", "Verify"], caption: "Represent data, change it, then check the result." },
    "programming-foundations-3": { steps: ["Design", "Boundary", "Async work", "Secure result"], caption: "Design a boundary before data moves through a system." },
    "ai-fundamentals": { steps: ["Examples", "Model", "Evaluation", "Human decision"], caption: "AI systems learn from examples and need human evaluation." },
    "networking-introduction": { steps: ["Device", "Address", "Protocol", "Delivery"], caption: "Networks deliver messages between addressed devices." },
    "csharp-introduction": { steps: ["C# syntax", ".NET types", "Library API", "Application"], caption: "C# language features combine with .NET libraries to build applications." },
    "unity-csharp-fundamentals": { steps: ["C# script", "Component", "Lifecycle", "GameObject"], caption: "Unity attaches C# components to GameObjects and calls lifecycle methods." },
    "unity-csharp-intermediate": { steps: ["Serialized data", "Component", "Frame time", "Debug output"], caption: "Tune reusable Unity components, update them safely and inspect their output." },
    "cpp-introduction": { steps: ["Source", "Compiler", "Standard library", "Native program"], caption: "C++ source is compiled with standard-library building blocks into a native program." },
    "cpp-fundamentals": { steps: ["C++ class", "Unreal reflection", "Actor lifecycle", "UE_LOG"], caption: "Unreal extends C++ classes with reflection, lifecycle hooks and logging." },
    "unreal-cpp-intermediate": { steps: ["Component", "Reflection", "Container", "Runtime system"], caption: "Compose Unreal systems from reflected components, data containers and runtime services." }
  };
  function conceptDiagram(course, lesson) {
    const diagram = node("figure", "concept-diagram");
    diagram.setAttribute("role", "img");
    const definition = courseDiagramMap[course.id] || { steps: (course.topics || [course.title]).slice(0, 4), caption: `${course.title}: connect the listed topics to the lesson example.` };
    const steps = definition.steps;
    diagram.setAttribute("aria-label", `${steps.join(", then ")}. Concept map for ${lesson.title}.`);
    const flow = node("div", "concept-diagram-flow");
    steps.forEach((step, index) => { flow.append(node("span", "concept-diagram-step", step)); if (index < steps.length - 1) flow.append(node("span", "concept-diagram-arrow", "→")); });
    diagram.append(flow, node("figcaption", "", definition.caption));
    return diagram;
  }
  function minutesLabel(minutes) {
    if (!minutes) return "";
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
  }
  function addBadges(parent, values) {
    const badges = node("div", "badges");
    values.filter(Boolean).forEach(value => {
      const label = typeof value === "string" ? value : value.label;
      const kind = typeof value === "string" ? "" : value.kind;
      const slug = String(label).toLocaleLowerCase("en-GB").replace(/[^a-z0-9+#]+/g, "-").replace(/^-|-$/g, "");
      badges.append(node("span", `badge ${kind ? `badge-${kind}` : ""} tag-${slug}`, label));
    });
    if (badges.children.length) parent.append(badges);
  }
  function progressBar(done, total, label) {
    const percent = total ? Math.round(done / total * 100) : 0;
    const wrap = node("div");
    const bar = node("div", "progress");
    bar.setAttribute("role", "progressbar");
    bar.setAttribute("aria-valuenow", String(percent));
    bar.setAttribute("aria-valuemin", "0");
    bar.setAttribute("aria-valuemax", "100");
    bar.setAttribute("aria-label", label || "Course progress");
    const fill = node("span"); fill.style.width = `${percent}%`; bar.append(fill);
    wrap.append(bar, node("p", "progress-label", `${percent}% complete (${done} of ${total} lessons)`));
    return wrap;
  }

  function localDateKey() {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${today.getFullYear()}-${month}-${day}`;
  }

  function seededRandom(seedText) {
    let seed = 2166136261;
    for (let index = 0; index < seedText.length; index += 1) {
      seed ^= seedText.charCodeAt(index);
      seed = Math.imul(seed, 16777619);
    }
    return function random() {
      seed += 0x6D2B79F5;
      let value = seed;
      value = Math.imul(value ^ value >>> 15, value | 1);
      value ^= value + Math.imul(value ^ value >>> 7, value | 61);
      return ((value ^ value >>> 14) >>> 0) / 4294967296;
    };
  }

  function shuffle(values, random) {
    const result = values.slice();
    for (let index = result.length - 1; index > 0; index -= 1) {
      const target = Math.floor(random() * (index + 1));
      [result[index], result[target]] = [result[target], result[index]];
    }
    return result;
  }

  function dailyActivity(source, date, random) {
    const activity = JSON.parse(JSON.stringify(source));
    activity.id = `daily-${date}-${source.id}`;
    if (activity.type === "multiple-choice") {
      const options = activity.options.map((text, index) => ({ text, correct: index === activity.correctIndex }));
      const shuffled = shuffle(options, random);
      activity.options = shuffled.map(option => option.text);
      activity.correctIndex = shuffled.findIndex(option => option.correct);
    } else if (activity.type === "ordering") {
      activity.items = shuffle(activity.items, random);
      if (activity.items.every((item, index) => item.id === activity.correctOrder[index])) {
        activity.items.push(activity.items.shift());
      }
    }
    return activity;
  }

  function genericQuizQuestions(course) {
    const primaryTopic = (course.topics && course.topics[0]) || "the course subject";
    return [
      {
        id: `generic-${course.id}-topic`, type: "multiple-choice",
        question: `Which topic is central to ${course.title}?`,
        options: [primaryTopic, "creative writing", "music theory", "ancient history"], correctIndex: 0,
        explanation: `${course.title} lists ${primaryTopic} as a core topic.`
      },
      {
        id: `generic-${course.id}-level`, type: "multiple-choice",
        question: `What difficulty level is ${course.title}?`,
        options: [course.difficulty, ...["beginner", "intermediate", "advanced"].filter(level => level !== course.difficulty)], correctIndex: 0,
        explanation: `${course.title} is marked as a ${course.difficulty} course.`
      },
      {
        id: `generic-${course.id}-practice`, type: "true-false",
        question: `Reviewing explanations after answering questions can reinforce ideas from ${course.title}.`,
        correct: true,
        explanation: "Active recall followed by feedback helps you check and strengthen your understanding."
      }
    ];
  }

  async function initialise() {
    const indexUrl = new URL("content/courses.json", document.baseURI).href;
    const index = await Content.loadJSON(indexUrl);
    loadedCourses = await Promise.all(index.courses.map(course => Content.loadCourse(course, indexUrl)));
  }

  function courseCard(course) {
    const lessons = allLessonEntries(course);
    const card = link("", `#/course/${encodeURIComponent(course.id)}`);
    card.className = "card card-link";
    card.dataset.search = [
      course.title, course.description, course.overview,
      ...(course.categories || []), ...(course.topics || []), ...(course.tools || [])
    ].join(" ").toLocaleLowerCase("en-GB");
    card.dataset.category = (course.categories || []).join("|");
    card.dataset.topic = (course.topics || []).join("|");
    card.dataset.difficulty = course.difficulty || "";
    card.append(node("p", "course-icon", course.icon || "📘"));
    card.append(node("p", "eyebrow", `${lessons.length} lessons · ${minutesLabel(course.estimatedMinutes)}`));
    card.append(node("h3", "", course.title), node("p", "", course.description));
    addBadges(card, [{ label: course.difficulty, kind: "difficulty" }, ...(course.topics || []).slice(0, 3).map(label => ({ label, kind: "topic" }))]);
    card.append(progressBar(Progress.countLessons(lessons), lessons.length));
    return card;
  }

  function renderHome() {
    const fragment = document.createDocumentFragment();
    fragment.append(
      node("h1", "", "Learn technical ideas, one step at a time."),
      node("p", "lede", "Follow structured learning paths, practise each idea and continue at your own pace.")
    );

    const last = Progress.lastVisited();
    if (last) {
      const course = courseById(last.courseId);
      const lesson = course && allLessonEntries(course).find(entry => entry.id === last.lessonId);
      if (course && lesson) {
        const continueCard = node("section", "continue-card");
        continueCard.append(node("p", "eyebrow", "Continue learning"), node("h2", "", lesson.title));
        continueCard.append(node("p", "", course.title));
        const resume = link("Resume lesson →", `#/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(lesson.id)}`);
        resume.className = "button inline-button"; continueCard.append(resume); fragment.append(continueCard);
      }
    }

    fragment.append(node("h2", "", "Explore courses"));
    const sandboxLink = link("Open the code sandbox →", "#/sandbox"); sandboxLink.className = "button button-secondary inline-button"; fragment.append(sandboxLink);
    const filters = node("form", "filters");
    filters.addEventListener("submit", event => event.preventDefault());
    const searchLabel = node("label", "", "Search");
    const search = node("input", "text-answer"); search.type = "search"; search.placeholder = "Course, topic or tool";
    searchLabel.append(search);
    function selectFilter(labelText, className, options) {
      const label = node("label", "", labelText);
      const select = node("select", className);
      select.append(new Option(`All ${labelText.toLocaleLowerCase("en-GB")}`, ""));
      options.forEach(option => select.append(new Option(option, option)));
      label.append(select); return { label, select };
    }
    const categories = [...new Set(loadedCourses.flatMap(course => course.categories || []))].sort();
    const topics = [...new Set(loadedCourses.flatMap(course => course.topics || []))].sort();
    const difficulties = [...new Set(loadedCourses.map(course => course.difficulty).filter(Boolean))];
    const category = selectFilter("Categories", "filter-select", categories);
    const topic = selectFilter("Topics", "filter-select", topics);
    const difficulty = selectFilter("Difficulties", "filter-select", difficulties);
    filters.append(searchLabel, category.label, topic.label, difficulty.label);
    const count = node("p", "filter-count");
    const cards = node("div", "cards");
    loadedCourses.filter(course => course.status === "published").forEach(course => cards.append(courseCard(course)));
    function applyFilters() {
      let visible = 0;
      Array.from(cards.children).forEach(card => {
        const matches = card.dataset.search.includes(search.value.trim().toLocaleLowerCase("en-GB"))
          && (!category.select.value || card.dataset.category.split("|").includes(category.select.value))
          && (!topic.select.value || card.dataset.topic.split("|").includes(topic.select.value))
          && (!difficulty.select.value || card.dataset.difficulty === difficulty.select.value);
        card.hidden = !matches;
        if (matches) visible += 1;
      });
      count.textContent = `${visible} course${visible === 1 ? "" : "s"} shown`;
    }
    [search, category.select, topic.select, difficulty.select].forEach(control => control.addEventListener("input", applyFilters));
    applyFilters();
    fragment.append(filters, count, cards); app.replaceChildren(fragment);
    document.title = "HelloWordly";
  }

  function renderCourse(courseId) {
    const course = courseById(courseId);
    if (!course) throw new Error("That course could not be found.");
    const lessonEntries = allLessonEntries(course);
    const fragment = document.createDocumentFragment();
    const crumbs = node("nav", "breadcrumbs"); crumbs.setAttribute("aria-label", "Breadcrumb");
    crumbs.append(link("Home", "#/"), document.createTextNode(" / Course"));
    const seriesName = course.series && course.series.id.replace(/-/g, " ");
    fragment.append(crumbs, node("p", "course-icon course-icon-large", course.icon || "📘"), node("p", "eyebrow", course.series ? `${seriesName} · Part ${course.series.label}` : "Course"), node("h1", "", course.title), node("p", "lede", course.description));
    addBadges(fragment, [{ label: course.difficulty, kind: "difficulty" }, ...(course.topics || []).map(label => ({ label, kind: "topic" })), { label: minutesLabel(course.estimatedMinutes), kind: "time" }]);
    if (course.overview) {
      const overview = node("section", "course-overview");
      overview.append(node("h2", "", "About this course"), node("p", "", course.overview));
      if (course.tools && course.tools.length) overview.append(node("p", "", `Useful tools: ${course.tools.join(", ")}.`));
      fragment.append(overview);
    }
    if (course.prerequisites && course.prerequisites.length) {
      const prerequisite = node("aside", "prerequisite-card");
      prerequisite.append(node("p", "eyebrow", "Recommended first"), node("h2", "", "Prepare for this course"), node("p", "", "These courses introduce ideas used here. They are recommended, not required."));
      const links = node("div", "prerequisite-links");
      course.prerequisites.forEach(id => {
        const requiredCourse = courseById(id);
        if (!requiredCourse) return;
        const prerequisiteLink = link(`${requiredCourse.icon || "📘"} ${requiredCourse.title} →`, `#/course/${encodeURIComponent(requiredCourse.id)}`);
        prerequisiteLink.className = "button button-secondary inline-button";
        links.append(prerequisiteLink);
      });
      prerequisite.append(links); fragment.append(prerequisite);
    }
    fragment.append(progressBar(Progress.countLessons(lessonEntries), lessonEntries.length));
    const nextLesson = lessonEntries.find(entry => !Progress.isLessonComplete(entry.id, entry.version));
    if (nextLesson) {
      const continueLink = link("Continue next incomplete lesson →", `#/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(nextLesson.id)}`);
      continueLink.className = "button inline-button";
      fragment.append(continueLink);
    }
    const practiceLink = link("Take today’s quiz →", `#/course/${encodeURIComponent(course.id)}/quiz`);
    practiceLink.className = "button button-secondary inline-button daily-practice-link";
    fragment.append(practiceLink);
    course.chapters.forEach((chapter, chapterIndex) => {
      const section = node("section", "chapter");
      const done = Progress.countLessons(chapter.lessons);
      section.append(node("p", "eyebrow", `Chapter ${chapterIndex + 1} · ${done}/${chapter.lessons.length} complete`), node("h2", "", chapter.title), node("p", "", chapter.description));
      const list = node("ol", "lesson-list");
      chapter.lessons.forEach(lesson => {
        const row = node("li");
        const details = node("span", "lesson-details");
        details.append(link(lesson.title, `#/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(lesson.id)}`));
        if (lesson.estimatedMinutes) details.append(node("small", "", minutesLabel(lesson.estimatedMinutes)));
        row.append(details);
        if (Progress.isLessonComplete(lesson.id, lesson.version)) row.append(node("span", "complete-mark", "Complete"));
        list.append(row);
      });
      section.append(list); fragment.append(section);
    });
    if (course.furtherStudy && course.furtherStudy.length) {
      const further = node("section", "further-study");
      further.append(node("h2", "", "Further study"), node("p", "", "Use these external resources to practise or explore beyond this course."));
      const list = node("ul");
      course.furtherStudy.forEach(resource => {
        const item = node("li"); const anchor = link(resource.title, resource.url);
        anchor.target = "_blank"; anchor.rel = "noopener noreferrer";
        item.append(anchor);
        if (resource.description) item.append(document.createTextNode(` — ${resource.description}`));
        list.append(item);
      });
      further.append(list); fragment.append(further);
    }
    const actions = node("div", "actions");
    const reset = node("button", "button button-secondary", "Reset this course");
    reset.type = "button";
    reset.addEventListener("click", () => {
      if (window.confirm(`Reset progress for ${course.title}?`)) { Progress.resetCourse(lessonEntries.map(item => item.id), course.id); renderCourse(course.id); }
    });
    actions.append(reset); fragment.append(actions);
    app.replaceChildren(fragment); document.title = `${course.title} — HelloWordly`;
  }

  async function renderLesson(courseId, lessonId, currentRender) {
    const course = courseById(courseId);
    if (!course) throw new Error("That course could not be found.");
    let targetChapter; let targetEntry;
    course.chapters.some(chapter => {
      const found = chapter.lessons.find(lesson => lesson.id === lessonId);
      if (found) { targetChapter = chapter; targetEntry = found; return true; }
      return false;
    });
    if (!targetEntry) throw new Error("That lesson could not be found.");
    const lesson = await Content.loadLesson(targetChapter, targetEntry);
    if (currentRender !== renderNumber) return;
    Progress.visit(course.id, lesson.id);
    const allLessons = course.chapters.flatMap(chapter => chapter.lessons.map(entry => ({ chapter, entry })));
    const position = allLessons.findIndex(item => item.entry.id === lessonId);
    function showCompletion() {
      const screen = node("section", "completion-screen");
      screen.setAttribute("role", "status");
      screen.setAttribute("aria-labelledby", "completion-title");
      const burst = node("div", "completion-burst", "★"); burst.setAttribute("aria-hidden", "true");
      const heading = node("h1", "", "Lesson complete!"); heading.id = "completion-title";
      const next = allLessons[position + 1];
      const message = next ? `You finished ${targetEntry.title}. Ready for the next small step?` : `You finished every lesson in ${course.title}.`;
      const actions = node("div", "completion-actions");
      const home = node("a", "button", "Back to main menu"); home.href = "#/";
      const nextLink = node("a", "button", next ? "Next lesson →" : "Back to course →"); nextLink.href = next ? `#/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(next.entry.id)}` : `#/course/${encodeURIComponent(course.id)}`;
      actions.append(home, nextLink);
      screen.append(burst, heading, node("p", "lede", message), node("p", "completion-note", "Your progress is saved on this device."), actions);
      app.replaceChildren(screen); document.title = `Lesson complete — ${course.title}`;
      heading.tabIndex = -1; heading.focus();
    }
    const fragment = document.createDocumentFragment();
    const crumbs = node("nav", "breadcrumbs"); crumbs.setAttribute("aria-label", "Breadcrumb");
    crumbs.append(link("Home", "#/"), document.createTextNode(" / "), link(course.title, `#/course/${encodeURIComponent(course.id)}`), document.createTextNode(` / ${targetChapter.title}`));
    const status = node("p", "complete-mark", Progress.isLessonComplete(lesson.id, targetEntry.version) ? "Lesson complete" : "Complete every activity to finish this lesson.");
    status.id = "lesson-status"; status.setAttribute("aria-live", "polite");
    fragment.append(crumbs, node("p", "eyebrow", `Lesson ${position + 1} of ${allLessons.length} · ${minutesLabel(targetEntry.estimatedMinutes)}`), node("h1", "", lesson.title));
    const stage = node("section", "lesson-stage");
    const stepStatus = node("p", "step-status"); stepStatus.setAttribute("aria-live", "polite");
    const stepProgress = node("div", "step-progress"); stepProgress.setAttribute("aria-hidden", "true");
    const pages = [];
    const overviewPage = node("section", "lesson-page");
    overviewPage.append(node("p", "eyebrow", "Lesson overview"), node("p", "lede", lesson.introduction), node("h2", "", "What you will learn"));
    const outcomes = node("ul", "outcomes"); lesson.learningOutcomes.forEach(outcome => outcomes.append(node("li", "", outcome)));
    overviewPage.append(outcomes); pages.push({ element: overviewPage, activities: [] });
    overviewPage.append(conceptDiagram(course, lesson));
    const rendered = node("article", "lesson-content"); rendered.innerHTML = Content.renderMarkdown(lesson.markdown, lesson.visuals, lesson.lessonUrl);
    let currentPage;
    Array.from(rendered.childNodes).forEach(child => {
      if (!currentPage || child.nodeName === "H2") {
        currentPage = node("section", "lesson-page lesson-content");
        pages.push({ element: currentPage, activities: [] });
      }
      currentPage.append(child);
    });
    pages.forEach(page => CodeRunner.enhance(page.element));
    if (lesson.keyTerms && lesson.keyTerms.length) {
      const termsSection = node("section", "key-terms");
      termsSection.append(node("h2", "", "Key terms"));
      const terms = node("dl");
      lesson.keyTerms.forEach(item => terms.append(node("dt", "", item.term), node("dd", "", item.definition)));
      termsSection.append(terms); pages[pages.length - 1].element.append(termsSection);
    }
    lesson.activities.forEach((activity, index) => {
      const pageIndex = Math.max(1, Math.round(((index + 1) * (pages.length - 1)) / lesson.activities.length));
      const check = node("section", "page-check");
      check.append(node("h2", "", "Check your understanding"), Activities.render(activity, lesson.id, targetEntry.version));
      pages[pageIndex].element.append(check); pages[pageIndex].activities.push(activity);
    });
    pages.forEach((page, index) => { page.element.hidden = index !== 0; stage.append(page.element); });
    const stepControls = node("nav", "step-controls"); stepControls.setAttribute("aria-label", "Lesson steps");
    const previousStep = node("button", "button button-secondary", "← Back"); previousStep.type = "button";
    const nextStep = node("button", "button", "Next →"); nextStep.type = "button";
    let pageIndex = 0;
    function pageComplete(page) { return page.activities.every(activity => Progress.isActivityComplete(activity.id, targetEntry.version)); }
    function showPage(index) {
      pageIndex = Math.max(0, Math.min(index, pages.length - 1));
      pages.forEach((page, itemIndex) => { page.element.hidden = itemIndex !== pageIndex; });
      stepStatus.textContent = `Step ${pageIndex + 1} of ${pages.length}`;
      stepProgress.style.setProperty("--step-progress", `${((pageIndex + 1) / pages.length) * 100}%`);
      previousStep.disabled = pageIndex === 0;
      nextStep.textContent = pageIndex === pages.length - 1 ? "Finish lesson" : "Next →";
      nextStep.disabled = !pageComplete(pages[pageIndex]);
      const heading = pages[pageIndex].element.querySelector("h2");
      if (heading && index !== 0) { heading.tabIndex = -1; heading.focus(); }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    function updateCompletion() {
      if (lesson.activities.every(activity => Progress.isActivityComplete(activity.id, targetEntry.version))) {
        Progress.completeLesson(lesson.id, targetEntry.version); status.textContent = "Lesson complete";
      }
      nextStep.disabled = !pageComplete(pages[pageIndex]);
    }
    stage.addEventListener("activitycomplete", updateCompletion);
    previousStep.addEventListener("click", () => showPage(pageIndex - 1));
    nextStep.addEventListener("click", () => {
      if (pageIndex < pages.length - 1) showPage(pageIndex + 1);
      else {
        updateCompletion();
        showCompletion();
      }
    });
    stepControls.append(previousStep, nextStep); stage.prepend(stepStatus, stepProgress); stage.append(stepControls);
    updateCompletion(); showPage(0);
    const nav = node("nav", "lesson-nav"); nav.setAttribute("aria-label", "Lesson navigation");
    if (position > 0) nav.append(link(`← ${allLessons[position - 1].entry.title}`, `#/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(allLessons[position - 1].entry.id)}`)); else nav.append(node("span"));
    if (position < allLessons.length - 1) nav.append(link(`${allLessons[position + 1].entry.title} →`, `#/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(allLessons[position + 1].entry.id)}`));
    else nav.append(link("Back to course →", `#/course/${encodeURIComponent(course.id)}`));
    status.tabIndex = -1;
    fragment.append(stage, status, nav);
    app.replaceChildren(fragment); document.title = `${lesson.title} — HelloWordly`;
  }

  async function renderDailyQuiz(courseId, currentRender) {
    const course = courseById(courseId);
    if (!course) throw new Error("That course could not be found.");
    const date = localDateKey();
    const random = seededRandom(`${course.id}:${date}`);
    const lessonSources = await Promise.all(course.chapters.flatMap(chapter => chapter.lessons.map(async entry => ({
      entry,
      lesson: await Content.loadLesson(chapter, entry)
    }))));
    if (currentRender !== renderNumber) return;
    const quizTypes = new Set(["multiple-choice", "true-false"]);
    const lessonPool = lessonSources.flatMap(source => source.lesson.activities
      .filter(activity => quizTypes.has(activity.type))
      .map(activity => ({ activity, title: source.lesson.title })));
    const genericPool = genericQuizQuestions(course).map(activity => ({ activity, title: "Course overview" }));
    const pool = [...lessonPool, ...genericPool];
    const selected = shuffle(pool, random).slice(0, Math.min(6, pool.length)).map(source => ({
      title: source.title,
      activity: dailyActivity(source.activity, date, random)
    }));
    const fragment = document.createDocumentFragment();
    const crumbs = node("nav", "breadcrumbs"); crumbs.setAttribute("aria-label", "Breadcrumb");
    crumbs.append(link("Home", "#/"), document.createTextNode(" / "), link(course.title, `#/course/${encodeURIComponent(course.id)}`), document.createTextNode(" / Daily quiz"));
    fragment.append(crumbs, node("p", "eyebrow", date), node("h1", "", `${course.title}: daily quiz`));
    fragment.append(node("p", "lede", "Six quiz questions are selected from this course and its overview. The quiz stays consistent today and changes on your next local calendar day."));
    const status = node("p", "practice-status"); status.setAttribute("role", "status");
    const area = node("div", "practice-area");
    selected.forEach(source => {
      const wrapper = node("div", "practice-question");
      wrapper.append(node("p", "practice-source", `From: ${source.title}`), Activities.render(source.activity, `daily:${course.id}:${date}`, 1));
      area.append(wrapper);
    });
    function updateStatus() {
      const completed = selected.filter(source => Progress.isActivityComplete(source.activity.id, 1)).length;
      status.textContent = completed === selected.length
        ? `Daily quiz complete: ${completed} of ${selected.length}. Come back tomorrow for a new quiz.`
        : `${completed} of ${selected.length} quiz questions correct.`;
      status.className = completed === selected.length ? "practice-status complete-mark" : "practice-status";
    }
    area.addEventListener("activitycomplete", updateStatus); updateStatus();
    fragment.append(status, area);
    const back = link("Back to course →", `#/course/${encodeURIComponent(course.id)}`); back.className = "button inline-button";
    fragment.append(back);
    app.replaceChildren(fragment); document.title = `Daily quiz: ${course.title} — HelloWordly`;
  }

  function renderSandbox() {
    const fragment = document.createDocumentFragment();
    const crumbs = node("nav", "breadcrumbs"); crumbs.setAttribute("aria-label", "Breadcrumb"); crumbs.append(link("Home", "#/"), document.createTextNode(" / Sandbox"));
    fragment.append(crumbs, node("p", "eyebrow", "Open practice"), node("h1", "", "Code sandbox"), node("p", "lede", "Choose a language, write a short program and run it in your browser. Nothing is uploaded or saved."));
    const controls = node("div", "sandbox-language"); const label = node("label", "", "Language"); const select = node("select", "filter-select");
    [["python", "Python"], ["csharp", "C#"], ["cpp", "C++"]].forEach(([value, text]) => select.append(new Option(text, value)));
    label.append(select); controls.append(label); fragment.append(controls);
    const host = node("div"); host.append(CodeRunner.create({ language: "python" }));
    select.addEventListener("change", () => { CodeRunner.dispose(); host.replaceChildren(CodeRunner.create({ language: select.value })); });
    fragment.append(host, node("p", "sandbox-note", "Python uses a Pyodide WebAssembly runtime loaded only when you run Python. C# and C++ support short console examples in the lightweight browser adapter; full toolchains are not downloaded into the page."));
    app.replaceChildren(fragment); document.title = "Code sandbox — HelloWordly";
  }

  async function route() {
    const currentRender = ++renderNumber;
    CodeRunner.dispose();
    showStatus("Loading…");
    try {
      if (!loadedCourses.length) await initialise();
      if (currentRender !== renderNumber) return;
      const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
      if (!parts.length) renderHome();
      else if (parts[0] === "sandbox" && parts.length === 1) renderSandbox();
      else if (parts[0] === "course" && parts.length === 2) renderCourse(parts[1]);
      else if (parts[0] === "course" && ["quiz", "practice"].includes(parts[2]) && parts.length === 3) await renderDailyQuiz(parts[1], currentRender);
      else if (parts[0] === "course" && parts[2] === "lesson" && parts.length === 4) await renderLesson(parts[1], parts[3], currentRender);
      else throw new Error("This page does not exist.");
      const heading = app.querySelector("h1");
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
      else app.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } catch (error) { if (currentRender === renderNumber) showStatus(error.message || "Something went wrong while loading the content.", true); }
  }

  resetButton.addEventListener("click", () => {
    if (window.confirm("Reset all completed lessons and activities on this device?")) { Progress.reset(); route(); }
  });
  window.addEventListener("hashchange", route);
  route();
}());
