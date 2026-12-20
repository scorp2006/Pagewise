(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const KEY = "pagewise.plan";
  // Book colours. Dark text on each has a contrast of at least 7:1.
  const SPINES = ["#7fb2ff", "#ff8f78", "#6fd6a6", "#c3aeff", "#ffd75e", "#ffa9cf", "#8fdcec", "#c9dd74"];
  const FACE = '<svg viewBox="0 0 52 24" aria-hidden="true" focusable="false"><g fill="#22232b"><circle cx="12" cy="7" r="4"/><circle cx="40" cy="7" r="4"/></g><path d="M16 14q10 10 20 0" fill="none" stroke="#22232b" stroke-width="3" stroke-linecap="round"/></svg>';
  const EXAMPLES = {
    econ: { course: "Principles of Macroeconomics", text: "Unit 1: Introduction to Economics\nUnit 2: Macroeconomics: Gross Domestic Product, Inflation, and Unemployment\nUnit 3: Aggregate Demand, Supply, and Equilibrium\nUnit 4: Money, Banking, and Monetary Policy\nUnit 5: Fiscal Policy\nUnit 6: International Trade and Finance" },
    physics: { course: "Engineering Physics I", text: "Unit 1: Polarization\nUnit 2: Acoustics\nUnit 3: Interference\nUnit 4: Diffraction\nUnit 5: Thermal Physics\nUnit 6: Fluid Mechanics\nUnit 7: Special Relativity\nUnit 8: Geometrical Optics" },
    anatomy: { course: "Human Anatomy", text: "Week 1: Cell membrane transport\nWeek 2: Skeletal muscle contraction\nWeek 3: Action potentials in neurons\nWeek 4: Cardiac cycle\nWeek 5: Gas exchange in the lungs\nWeek 6: Kidney filtration and urine formation\nWeek 7: Endocrine glands" },
  };

  let index = null, plan = null, waiting = false;
  let state = { course: "", text: "", done: {}, swap: {} };

  function el(tag, props, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v; else if (k === "style") for (const [p, x] of Object.entries(v)) n.style.setProperty(p, x);
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c);
    return n;
  }
  const out = (url, ...kids) => el("a", { href: url, target: "_blank", rel: "noopener" }, ...kids);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode: the plan just won't be remembered */ } };

  /* ---- loading the catalogue ---- */
  let libraryGone = false;
  function ready() {
    if (index || !globalThis.OPENSTAX || (!globalThis.OTL && !libraryGone)) return;
    setTimeout(() => {
      index = Finder.build(OPENSTAX, globalThis.OTL);
      if (waiting) { waiting = false; run(false); }
    }, 30);
  }
  $("books-data").addEventListener("load", ready);
  $("library-data").addEventListener("load", ready);
  $("library-data").addEventListener("error", () => { libraryGone = true; ready(); });
  $("books-data").addEventListener("error", () => { $("go").disabled = false; waiting = false; $("status").textContent = "The book catalogue didn't load. Check your connection and reload the page."; });

  /* ---- making a plan ---- */
  function run(focus) {
    const text = $("outline").value, parsed = Outline.parse(text);
    if (!parsed.groups.length) {
      $("outline-error").textContent = "No topics found. Paste your outline, or type one topic such as \"supply and demand\".";
      $("outline").setAttribute("aria-invalid", "true");
      $("outline").focus();
      return;
    }
    $("outline-error").textContent = "";
    $("outline").removeAttribute("aria-invalid");
    if (!index) { waiting = true; $("go").disabled = true; $("status").textContent = "Loading the book catalogue. This takes a few seconds the first time."; return; }
    $("go").disabled = false;
    const course = $("course").value.trim() || parsed.course;
    if (state.text !== text || state.course !== course) { state.done = {}; state.swap = {}; }
    state.course = course; state.text = text;
    plan = Finder.plan(index, course, parsed.groups);
    save();
    draw();
    if (focus !== false) { $("plan-title").focus({ preventScroll: true }); $("plan").scrollIntoView(); }
  }

  const all = () => plan.groups.flatMap((g) => g.topics);
  // The student's own choice, if they swapped the page.
  function chosen(t) {
    const url = state.swap[t.topic];
    return (url && [t.best, ...t.others].find((p) => p && p.url === url)) || t.best;
  }
  function shelf() {
    const n = new Map();
    for (const t of all()) { const p = chosen(t); if (p) n.set(p.book, (n.get(p.book) || 0) + 1); }
    return [...n].sort((a, b) => b[1] - a[1]);
  }

  function draw() {
    const books = shelf(), colour = new Map(books.map(([b], i) => [b, SPINES[i % SPINES.length]]));
    const topics = all(), found = topics.filter((t) => t.best), sure = found.filter((t) => t.level === "good").length;
    $("plan").hidden = false;
    $("plan-title").textContent = plan.course ? plan.course + ": your free reading plan" : "Your free reading plan";
    let sum = found.length ? `Free pages found for ${found.length} of ${s(topics.length, "topic")}.` : "No free section covers " + (topics.length === 1 ? "this topic" : "these topics") + " yet. The links below are the best places to look.";
    if (found.length - sure) sum += ` ${s(found.length - sure, "result")} ${found.length - sure === 1 ? "is a possible match, so check it" : "are possible matches, so check them"} first.`;
    $("plan-sum").textContent = sum;
    $("status").textContent = "";

    $("stack-title").hidden = $("stack-note").hidden = !books.length;
    const most = books.length ? books[0][1] : 1;
    $("stack").replaceChildren(...[...books].reverse().map(([b, n]) =>
      el("li", { style: { "--n": n, "--wide": 74 + (26 * n) / most + "%" } },
        el("a", { href: "https://openstax.org/details/books/" + b.slug, target: "_blank", rel: "noopener", style: { "--spine": colour.get(b) } }, el("span", { class: "t" }, b.t), el("span", { class: "c" }, s(n, "topic"))))));
    // The book that does the most work gets a face.
    if (books.length) $("stack").lastElementChild.firstElementChild.insertAdjacentHTML("afterbegin", FACE);
    $("whole").replaceChildren(...(plan.whole.length ? [el("h3", {}, "Other whole books"), el("p", { class: "quiet" }, "Free books on this subject from the Open Textbook Library."), el("ul", {}, plan.whole.map(bookItem))] : []));

    count();
    let id = 0;
    $("weeks").replaceChildren(...plan.groups.map((g) => el("section", { class: "week" },
      g.label ? el("h3", {}, g.label) : el("h3", {}, "Topics"),
      el("ul", { class: "topics" }, g.topics.map((t) => topicItem(t, colour, "t" + id++))))));
  }

  function count() {
    const withPage = all().filter((t) => chosen(t)), read = withPage.filter((t) => state.done[t.topic]).length;
    $("bar").max = withPage.length || 1;
    $("bar").value = read;
    $("bar").parentElement.hidden = !withPage.length;
    $("bar-text").textContent = !read ? "Tick a topic when you've read it." : read === withPage.length ? "All read. Well done!" : `${read} of ${withPage.length} read`;
  }

  const s = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  const place = (p) => (p.num ? p.num + " " : p.sections.length ? "Chapter " + p.chapter + ": " : "");

  const bookItem = (b) => el("li", {}, out(b.url, b.title), b.reviews ? ` (rated ${b.rating} of 5 by ${b.reviews} ${b.reviews === 1 ? "lecturer" : "lecturers"})` : "");

  function topicItem(t, colour, id) {
    const p = chosen(t);
    const li = el("li", { class: "topic" + (state.done[t.topic] ? " done" : "") });
    const tick = el("input", { type: "checkbox", id, checked: !!state.done[t.topic], onchange: (e) => { state.done[t.topic] = e.target.checked; li.classList.toggle("done", e.target.checked); save(); count(); } });
    const body = el("div", { class: "body" }, el("label", { for: id, class: "asked" }, t.topic));
    if (p) {
      const url = p.url;
      body.append(el("a", { class: "page", href: url, target: "_blank", rel: "noopener" }, p.title));
      body.append(el("p", { class: "from", style: { "--spine": colour.get(p.book) } }, el("span", { class: "num" }, p.num ? "Section " + p.num : "Chapter " + p.chapter), p.book.t,
        t.level === "maybe" && el("span", { class: "maybe" }, "Possible match: check it")));
      if (p.sections.length) body.append(el("details", { open: true }, el("summary", {}, `Read this chapter: ${s(p.sections.length, "section")}`),
        el("ul", { class: "toc" }, p.sections.map((x) => el("li", {}, out(x.url, x.num + " " + x.title))))));
      const more = [["key", "Key terms"], ["ex", "Practice questions"], ["sum", "Chapter summary"]].filter(([k]) => p.extra[k]);
      if (more.length) body.append(el("p", { class: "extras" }, more.map(([k, label]) => out(p.extra[k], label))));
      if (p.goals.length) body.append(el("details", {}, el("summary", {}, "What you'll learn"), el("ul", {}, p.goals.map((g) => el("li", {}, g)))));
      const rest = [t.best, ...t.others].filter((x) => x && x.url !== url);
      if (rest.length) body.append(el("details", { open: !!t.also, class: t.also ? "keep" : "more" }, el("summary", {}, t.also ? "More pages for this topic" : "Not right? Other pages"),
        el("ul", {}, rest.map((x) => el("li", {}, out(x.url, place(x) + x.title), `, ${x.book.t}`, el("button", { type: "button", class: "swap", "aria-label": `Use ${x.title} for ${t.topic}`, onclick: () => swap(t, x, id) }, "Use this"))))));
    } else {
      body.append(el("p", { class: "none" }, "No free section found"));
    }
    if (t.level !== "good") {
      if (t.whole.length) body.append(el("p", { class: "quiet" }, "Whole free books that may cover it:"), el("ul", {}, t.whole.map(bookItem)));
      const q = encodeURIComponent(t.topic);
      if (!p) body.append(el("p", { class: "extras" }, "Search: ", out("https://open.umn.edu/opentextbooks/textbooks?q=" + q, "Open Textbook Library"), out("https://en.wikibooks.org/w/index.php?ns0=1&search=" + q, "Wikibooks"), out("https://ocw.mit.edu/search/?q=" + q, "MIT OpenCourseWare")));
    }
    if (t.fixed.length && p) body.append(el("p", { class: "quiet" }, "We guessed a spelling in this topic. If the page looks wrong, check it."));
    li.append(tick, body);
    if (state.done[t.topic]) tick.checked = true;
    return li;
  }

  function swap(t, page, id) {
    state.swap[t.topic] = page.url;
    save();
    draw();
    document.getElementById(id).focus();
    $("status").textContent = `Changed the page for ${t.topic} to ${page.title}.`;
  }

  /* ---- taking the plan away ---- */
  function planText() {
    const lines = [$("plan-title").textContent, ""];
    for (const g of plan.groups) {
      if (g.label) lines.push(g.label);
      for (const t of g.topics) { const p = chosen(t); lines.push(`- ${t.topic}: ` + (p ? `${place(p)}${p.title} (${p.book.t})${t.level === "maybe" ? " [possible match]" : ""}\n  ${p.url}` : "no free section found")); }
      lines.push("");
    }
    return lines.join("\n").trim();
  }
  function references() {
    const day = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), seen = new Set(), rows = [];
    for (const t of all()) {
      const p = chosen(t);
      if (!p || seen.has(p.url)) continue;
      seen.add(p.url);
      rows.push(`OpenStax. ${p.book.t}, ${p.num ? "section " + p.num + ", " : p.sections.length ? "chapter " + p.chapter + ", " : ""}"${p.title}". Rice University. Accessed ${day}. ${p.url}`);
    }
    return rows.join("\n");
  }
  async function copy(button, text) {
    const label = button.dataset.label || (button.dataset.label = button.textContent);
    try { await navigator.clipboard.writeText(text); } catch {
      const a = el("textarea", { class: "skip" }); a.value = text; document.body.append(a); a.select();
      const ok = document.execCommand("copy"); a.remove(); button.focus();
      if (!ok) { $("status").textContent = "Your browser blocked copying. Use Print or save as PDF instead."; return; }
    }
    button.textContent = "Copied";
    $("status").textContent = label.replace("Copy ", "").replace(/^./, (c) => c.toUpperCase()) + " copied.";
    setTimeout(() => { button.textContent = label; }, 2000);
  }

  $("form").addEventListener("submit", (e) => { e.preventDefault(); run(); });
  $("copy").addEventListener("click", (e) => copy(e.currentTarget, planText()));
  $("cite").addEventListener("click", (e) => copy(e.currentTarget, references()));
  $("print").addEventListener("click", () => window.print());
  $("clear").addEventListener("click", () => {
    state = { course: "", text: "", done: {}, swap: {} };
    try { localStorage.removeItem(KEY); } catch { /* nothing saved */ }
    $("course").value = $("outline").value = ""; $("plan").hidden = true; $("outline").focus(); window.scrollTo(0, 0);
  });
  document.querySelectorAll("[data-example]").forEach((b) => b.addEventListener("click", () => { const x = EXAMPLES[b.dataset.example]; $("course").value = x.course; $("outline").value = x.text; run(); }));

  // index.html?example=physics opens with an example filled in, for demos.
  const demo = EXAMPLES[new URLSearchParams(location.search).get("example")];
  if (demo) { $("course").value = demo.course; $("outline").value = demo.text; waiting = true; }
  else try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old && old.text) { state = { done: {}, swap: {}, ...old }; $("course").value = old.course || ""; $("outline").value = old.text; waiting = true; }
  } catch { /* start fresh */ }
  ready();
})();
