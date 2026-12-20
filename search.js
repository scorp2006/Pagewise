/* The search engine. No dependencies, no network calls: everything runs on the student's device.
 *
 * How a topic finds its section:
 *  1. Words are normalised (accents, British and American spelling, word endings) and typos repaired.
 *  2. Abbreviations are spelled out using pairs found in the books themselves, such as "GDP".
 *  3. Every section is scored on title, key terms, subheadings, learning goals and distinctive words.
 *     Rare words count for more than common ones.
 *  4. All topics of a course vote for the books that fit the whole course, and those books get a lift.
 *  5. A match is only called good when the section covers most of what was asked. Otherwise we say so.
 */
(function (root) {
  "use strict";

  const STOP = new Set(("a an the of and in to for with on by from as is are be its it vs versus or at into using use used how what why their this that these those your you we our " +
    "about between through via per etc eg ie also can will has have had do does not no than then which who when where within without upon " +
    "el la los las un una unos unas y en de del al con por para se su sus que es o a e como entre sobre i w z na do oraz dla od po ze przez jest są").split(" "));
  // Words that appear in course outlines but say little about the subject.
  const SOFT = new Set(("introduction introductory intro basic basics overview concept concepts part parts topic topics unit week module chapter lecture lesson various operation operations " +
    "implementation application applications type types principle principles fundamental fundamentals element elements general theory theories study studies method methods " +
    "understanding representation representations definition definitions meaning nature scope importance advanced review revisited continued implication implications towards toward effect work works working defining exploring getting started key main major selected  related example examples simple different other some more one two three i ii iii iv v vi " +
    "system systems process processes analysis model models approach approaches issue issues role effect effects problem problems structure function functions course summary continued " +
    "introduccion conceptos basicos tema unidad semana wprowadzenie podstawy").split(" "));

  const SPELL = [[/isation/g, "ization"], [/ising\b/g, "izing"], [/ise\b(?=.*)/g, "ise"], [/yse\b/g, "yze"], [/(col|fav|hon|lab|behavi|neighb|hum|rum|vap)our/g, "$1or"],
    [/(fib|cent|met|lit|theat|calib)re\b/g, "$1er"], [/(fib|cent|met|lit)res\b/g, "$1ers"], [/haem/g, "hem"], [/oestr/g, "estr"], [/oedema/g, "edema"], [/oesoph/g, "esoph"], [/foet/g, "fet"],
    [/paed/g, "ped"], [/anaes/g, "anes"], [/sulph/g, "sulf"], [/aluminium/g, "aluminum"], [/defence/g, "defense"], [/programme/g, "program"], [/modell/g, "model"], [/travell/g, "travel"],
    [/labell/g, "label"], [/catalogue/g, "catalog"], [/\bmaths\b/g, "math"], [/organis/g, "organiz"], [/optimis/g, "optimiz"], [/minimis/g, "minimiz"], [/maximis/g, "maximiz"], [/polaris/g, "polariz"], [/ionis/g, "ioniz"]];

  const MAYBE_SPELL = /is(ation|ing|e)|yse|our|re|haem|oe|paed|anaes|sulph|minium|defence|mme|ell|logue|maths|[nmr]is/;
  function fold(text) {
    let t = String(text);
    if (/^[\x20-\x7e]*$/.test(t)) {
      t = t.toLowerCase().replace(/ultrasonics?/g, "ultrasound").replace(/['`]s\b/g, "").replace(/['`]/g, "");
      if (MAYBE_SPELL.test(t)) for (const [a, b] of SPELL) t = t.replace(a, b);
      return t;
    }
    t = t.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[łŁ]/g, "l").replace(/[øØ]/g, "o").replace(/\u043e/g, "o") // a Cyrillic "o" hides in some book titles
      .replace(/ultrasonics?/g, "ultrasound").replace(/[’'`]s\b/g, "").replace(/[’'`]/g, "");
    for (const [a, b] of SPELL) t = t.replace(a, b);
    return t;
  }

  /* Porter's 1980 stemming algorithm, lightly condensed. */
  const C = "[^aeiou][^aeiouy]*", V = "[aeiouy][aeiou]*";
  const m0 = new RegExp("^(" + C + ")?" + V + C), m1 = new RegExp("^(" + C + ")?" + V + C + "(" + V + ")?$"), mm = new RegExp("^(" + C + ")?" + V + C + V + C), vow = new RegExp("^(" + C + ")?[aeiouy]");
  const cvc = new RegExp("^" + C + "[aeiouy][^aeiouwxy]$");
  const porterCache = new Map();
  function porter(w) {
    if (w.length < 4) return w;
    const hit = porterCache.get(w);
    if (hit) return hit;
    const orig = w;
    if (/(ss|i)es$/.test(w)) w = w.replace(/es$/, ""); else if (/[^s]s$/.test(w) && !/(us|is)$/.test(w)) w = w.slice(0, -1);
    let f;
    if ((f = /^(.+?)eed$/.exec(w))) { if (m0.test(f[1])) w = w.slice(0, -1); } else if ((f = /^(.+?)(ed|ing)$/.exec(w)) && vow.test(f[1]) && f[1].length > 2) {
      w = f[1];
      if (/(at|bl|iz)$/.test(w)) w += "e"; else if (/([^aeiouylsz])\1$/.test(w)) w = w.slice(0, -1); else if (cvc.test(w)) w += "e";
    }
    if ((f = /^(.+?)y$/.exec(w)) && vow.test(f[1])) w = f[1] + "i";
    const s2 = { ational: "ate", tional: "tion", enci: "ence", anci: "ance", izer: "ize", bli: "ble", alli: "al", entli: "ent", eli: "e", ousli: "ous", ization: "ize", ation: "ate", ator: "ate", alism: "al", iveness: "ive", fulness: "ful", ousness: "ous", aliti: "al", iviti: "ive", biliti: "ble", logi: "log" };
    if ((f = /^(.+?)(ational|tional|enci|anci|izer|bli|alli|entli|eli|ousli|ization|ation|ator|alism|iveness|fulness|ousness|aliti|iviti|biliti|logi)$/.exec(w)) && m0.test(f[1])) w = f[1] + s2[f[2]];
    const s3 = { icate: "ic", ative: "", alize: "al", iciti: "ic", ical: "ic", ful: "", ness: "" };
    if ((f = /^(.+?)(icate|ative|alize|iciti|ical|ful|ness)$/.exec(w)) && m0.test(f[1])) w = f[1] + s3[f[2]];
    if ((f = /^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/.exec(w)) && mm.test(f[1])) w = f[1];
    else if ((f = /^(.+?[st])(ion)$/.exec(w)) && mm.test(f[1])) w = f[1];
    if ((f = /^(.+?)e$/.exec(w)) && (mm.test(f[1]) || (m1.test(f[1]) && !cvc.test(f[1])))) w = f[1];
    if (/ll$/.test(w) && mm.test(w)) w = w.slice(0, -1);
    porterCache.set(orig, w);
    return w;
  }
  const spanish = (w) => (w.length < 5 ? w : w.replace(/(ciones|cion)$/, "cio").replace(/(idades|idad)$/, "id").replace(/(es|as|os|s|a|o|e)$/, ""));
  const polish = (w) => (w.length < 6 ? w : w.slice(0, Math.max(5, w.length - 3)));
  const STEM = { en: porter, es: spanish, pl: polish };

  const singular = (w) => w.replace(/ies$/, "y").replace(/([^su])s$/, "$1");
  const rawTokens = (text) => fold(text).match(/[\p{L}\p{N}+#]+/gu) || [];

  // Outline leftovers that are not part of the topic: "- Part 2", "-III", "(contd.)", "Week 3:".
  function cleanTopic(text) {
    let t = String(text).replace(/\s+/g, " ").trim();
    t = t.replace(/\((?:contd?\.?|continued|[\d.]+ ?(?:h(?:ou)?rs?|lectures?|periods?|l)\.?|[A-Z]{1,3})\)/gi, " ");
    t = t.replace(/^\s*(?:part|unit|module|week|lecture|session|chapter|topic)[\s-]*(?:\d+|[ivx]+)\s*[:.)–-]\s*/i, "").replace(/^\s*(?:[ivx]{1,4}|[a-z]|\d+(?:\.\d+)*)[.):]\s*(?=\S)/i, "");
    for (let k = 0; k < 3; k++) t = t.replace(/[\s:;,.–-]*\b(?:part|pt|contd|continued|revisited)\.?\s*[:.–-]?\s*(?:\d+(?:\.\d+)*|[ivx]{1,4})?\s*$/i, "").replace(/\s*[-–]+\s*(?:\(?[ivx]{1,4}\)?|\d+(?:\.\d+)*)?\s*$/i, "").replace(/[\s:;,.–-]+$/, "");
    return t.trim() || String(text).trim();
  }
  // Each distinct word is cleaned once and remembered. The books repeat words a lot, so this makes loading several times faster.
  const wordCache = { en: new Map(), es: new Map(), pl: new Map() };
  const WORD = /[\p{L}\p{M}\p{N}+#'’]+/gu;
  function tokens(text, lang) {
    const cache = wordCache[lang] || wordCache.en, stem = STEM[lang] || porter, out = [];
    for (const raw of String(text).match(WORD) || []) {
      let got = cache.get(raw);
      if (!got) {
        got = rawTokens(raw).filter((w) => !STOP.has(w) && w.length > 1 && !/^\d+$/.test(w)).map(stem);
        cache.set(raw, got);
      }
      for (const x of got) out.push(x);
    }
    return out;
  }
  const SOFT_STEMS = { en: new Set([...SOFT].map(porter)), es: new Set([...SOFT].map(spanish)), pl: new Set([...SOFT].map(polish)) };

  const WEIGHT = { title: 5, terms: 3.2, heads: 2.2, chapter: 1.6, goals: 1.2, words: 0.9, book: 0.5 };
  const FULL = 5; // a word found in the title counts as fully covered

  function build(openstax, otl) {
    const docs = [], byChapter = new Map();
    const seen = new Map();
    openstax.books.forEach((b, bi) => b.c.forEach((c) => c[3].forEach(([id, num, page], at) => {
      const m = openstax.mods[id];
      if (/^chapter (summary|review)$/i.test(m[0])) return;
      const doc = { id, b: bi, ch: c, num, page, title: /^(introduction|introducción|wprowadzenie)$/i.test(m[0]) ? m[0] + ": " + c[1] : m[0], terms: m[1], heads: m[2], goals: m[3], words: m[4], intro: m[5], lang: b.l, firstInChapter: at === 0 };
      docs.push(doc);
      byChapter.has(c) ? byChapter.get(c).push(doc) : byChapter.set(c, [doc]);
      if (!seen.has(id)) seen.set(id, []);
      seen.get(id).push(docs.length - 1);
    })));

    const indexes = {};
    for (const lang of ["en", "es", "pl"]) indexes[lang] = { post: new Map(), n: 0, lang };
    const cacheMod = new Map();
    docs.forEach((d, i) => {
      const ix = indexes[d.lang];
      ix.n++;
      let mod = cacheMod.get(d.id);
      if (!mod) {
        const t = tokens(d.title, d.lang);
        const termSeqs = d.terms.map((x) => tokens(x, d.lang).join(" ")).filter(Boolean);
        const headSeqs = d.heads.map((x) => tokens(x, d.lang).join(" ")).filter(Boolean);
        mod = { w: new Map(), title: t.join(" "), tlen: t.length, terms: new Set(termSeqs), blob: "|" + [t.join(" "), ...termSeqs, ...headSeqs].join("|") + "|",
          phrases: [...termSeqs.map((x) => [x.split(" "), 0.86]), ...headSeqs.map((x) => [x.split(" "), 0.8]), ...d.goals.map((x) => [tokens(x, d.lang), 0.62])] };
        mod.t = t;
        const add = (list, k) => { for (const x of list) if ((mod.w.get(x) || 0) < k) mod.w.set(x, k); };
        add(d.words.flatMap((x) => tokens(x, d.lang)), WEIGHT.words);
        add(d.goals.flatMap((x) => tokens(x, d.lang)), WEIGHT.goals);
        add(headSeqs.flatMap((x) => x.split(" ")), WEIGHT.heads);
        add(termSeqs.flatMap((x) => x.split(" ")), WEIGHT.terms);
        add(t, WEIGHT.title);
        cacheMod.set(d.id, mod);
      }
      d.m = mod;
      d.chTokens = new Set(/^Chapter \d+$/.test(d.ch[1]) ? [] : tokens(d.ch[1], d.lang));
      d.chSeq = tokens(d.ch[1], d.lang).join(" ");
      d.chWords = new Set(rawTokens(d.ch[1]).map(singular));
      const all = new Map(mod.w);
      for (const x of d.chTokens) if ((all.get(x) || 0) < WEIGHT.chapter) all.set(x, WEIGHT.chapter);
      for (const [x, k] of all) {
        let p = ix.post.get(x);
        if (!p) ix.post.set(x, (p = []));
        p.push(i, k);
      }
    });
    for (const ix of Object.values(indexes)) {
      ix.idf = new Map();
      for (const [x, p] of ix.post) ix.idf.set(x, Math.log(1 + ix.n / (p.length / 2)));
      ix.maxIdf = Math.log(1 + ix.n);
      ix.byLen = new Map();
      for (const x of ix.post.keys()) { const k = x.length; if (!ix.byLen.has(k)) ix.byLen.set(k, []); ix.byLen.get(k).push(x); }
    }

    // Abbreviations the books define themselves: "gross domestic product (GDP)".
    // Some have two meanings (GDP is also guanosine diphosphate), so keep them all with their books.
    const abbr = new Map();
    for (const d of docs) for (const t of d.terms) {
      const a = /^(.{6,}?)\s*\(([A-Z][A-Za-z]{1,5})\)$/.exec(t);
      if (!a) continue;
      const k = a[2].toLowerCase(), all = abbr.get(k) || [], name = a[1].toLowerCase();
      const same = all.find((x) => x.name === name);
      if (same) same.books.push(d.b); else all.push({ name, books: [d.b] });
      abbr.set(k, all);
    }

    // Whole books, for courses or topics no section covers.
    const whole = { post: new Map(), rows: otl ? otl.books : [] };
    whole.rows.forEach((r, i) => {
      const w = new Map();
      const add = (txt, k) => { for (const x of tokens(txt, r[4] === "es" ? "es" : "en")) if ((w.get(x) || 0) < k) w.set(x, k); };
      add(r[3], 1); add(r[2].join(" "), 2.4); add(r[0], 5);
      for (const [x, k] of w) { if (!whole.post.has(x)) whole.post.set(x, []); whole.post.get(x).push(i, k); }
    });

    return { openstax, docs, byChapter, indexes, abbr, whole, bookTokens: openstax.books.map((b) => new Set(tokens(b.t.replace(/\d+e\b/, ""), b.l).filter((x) => !SOFT_STEMS[b.l].has(x)))) };
  }

  function nearMiss(ix, word) {
    // Typo repair: one edit away, or two for long words, and starting with the same letter.
    if (word.length < 4) return null;
    const max = word.length >= 9 ? 2 : 1;
    let best = null, bestScore = Infinity;
    for (let len = word.length - max; len <= word.length + max; len++) for (const c of ix.byLen.get(len) || []) {
      if (c[0] !== word[0]) continue;
      if (ix.post.get(c).length < 8) continue; // only repair to words the books use often
      const d = edits(word, c, max);
      if (d <= max) { const s = d * 10 + ix.idf.get(c); if (s < bestScore) { bestScore = s; best = c; } }
    }
    return best;
  }
  function edits(a, b, max) {
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i), prev2 = null;
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let low = i;
      for (let j = 1; j <= b.length; j++) {
        let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
        cur.push(v); if (v < low) low = v;
      }
      if (low > max) return max + 1;
      prev2 = prev; prev = cur;
    }
    return prev[b.length];
  }

  function query(index, text, lang, votes) {
    const ix = index.indexes[lang];
    let t = text;
    const spelled = new Set();
    let abbrs = 0;
    const meaning = (k) => index.abbr.get(k).map((a) => [a.name, votes ? Math.max(...a.books.map((b) => votes.get(b) || 0)) : a.books.length]).sort((a, b) => b[1] - a[1])[0][0];
    if (lang === "en") t = t.replace(/\b[A-Za-z]{2,6}\b/g, (w) => {
      const k = w.toLowerCase();
      if (!index.abbr.has(k) || (w !== w.toUpperCase() && ix.idf.has(porter(k)))) return w;
      const name = meaning(k);
      if (index.abbr.get(k).length > 1) abbrs++;
      tokens(name, lang).forEach((x) => spelled.add(x));
      return " " + name + " ";
    });
    const soft = new Set(), hard = new Set();
    for (const w of rawTokens(t)) for (const x of tokens(w, lang)) (SOFT.has(w) ? soft : hard).add(x);
    const isSoft = (x) => soft.has(x) && !hard.has(x);
    const seq = tokens(t, lang).map((x) => {
      if (ix.idf.has(x)) return { x, orig: x };
      const fix = nearMiss(ix, x);
      return fix ? { x: fix, orig: x, fixed: true } : { x, orig: x, unknown: true };
    });
    const seen = new Map();
    for (const q of seq) {
      if (seen.has(q.x)) continue;
      const idf = ix.idf.get(q.x) || ix.maxIdf;
      seen.set(q.x, { ...q, soft: isSoft(q.orig), idf: idf * (isSoft(q.orig) ? 0.12 : 1) * (spelled.has(q.x) ? 0.45 : 1) });
    }
    let words = [...seen.values()];
    if (words.every((w) => isSoft(w.orig))) words = words.map((w) => ({ ...w, idf: ix.idf.get(w.x) || ix.maxIdf }));
    return { words, core: seq.filter((q) => !isSoft(q.orig)).map((q) => q.x).join(" "), abbrs, seq: seq.map((q) => q.x), total: words.reduce((s, w) => s + w.idf, 0) || 1 };
  }

  // The topic as written, and as our books would say it.
  function wordings(text, lang) {
    if (lang !== "en" || !root.PHRASEBOOK) return [text];
    const f = fold(text), out = [text];
    for (const [from, to] of root.PHRASEBOOK) if (from.test(f)) out.push(f.replace(from, " " + to + " "), to);
    return out.slice(0, 5);
  }

  function scoreAll(index, text, lang, votes) {
    const said = wordings(text, lang);
    // "Vitamins - sources, toxicity, stability": the heading matters most. "Reproduction: Mitosis": so can the detail.
    const cut = /^(.{4,}?)(?:\s+[-–]\s+|\s*[–:]\s+)(.{4,})$/.exec(text);
    if (cut) { const n = said.length; for (const side of [cut[1], cut[2]]) if (said.length < n + 2 && rawTokens(side).some((w) => !SOFT.has(w) && !STOP.has(w))) said.push(side); }
    const reworded = wordings(text, lang).length;
    const [first, ...more] = said.map((t) => scoreOne(index, t, lang, votes));
    if (!more.length) return first;
    const best = new Map(first.hits.map((h) => [h.i, h]));
    for (const [k, r] of more.entries()) for (const h of r.hits) {
      const partial = said.some((o) => o.length > said[k + 1].length + 3 && o.includes(" " + said[k + 1] + " "));
      const trust = k + 1 < reworded && !partial ? 0.94 : 0.86; // half of a topic proves less than all of it
      const x = { ...h, s: h.s * trust, cover: h.cover * trust, reworded: true }, old = best.get(h.i);
      // Found both ways is better evidence than found one way.
      if (!old) best.set(h.i, x); else best.set(h.i, { ...(old.s >= x.s ? old : x), s: Math.max(old.s, x.s) + 0.1 * Math.min(old.s, x.s) });
    }
    return { q: first.q, hits: [...best.values()].sort((a, b) => b.s - a.s).slice(0, 200) };
  }

  function scoreOne(index, text, lang, votes) {
    const ix = index.indexes[lang];
    const q = query(index, text, lang, votes);
    const hits = new Map();
    for (const w of q.words) {
      const p = ix.post.get(w.x);
      if (!p) continue;
      for (let k = 0; k < p.length; k += 2) {
        let h = hits.get(p[k]);
        if (!h) hits.set(p[k], (h = [0, 0]));
        const strength = Math.min(1, p[k + 1] / FULL);
        h[0] += w.idf * (0.25 + 0.75 * strength);
        h[1] += w.idf;
      }
    }
    const phrase = q.seq.join(" ");
    const core = q.core;
    // One word must match as written: "differentiation" shares a stem with "Differential Equations".
    const said = rawTokens(text).filter((w) => !SOFT.has(w)).map(singular);
    const coreWords = [...new Set(core.split(" ").filter(Boolean))];
    const asWritten = (d) => core.includes(" ") || said.some((w) => d.chWords.has(w));
    const idf = new Map(q.words.map((w) => [w.x, w.idf]));
    const inPhrase = (list) => { let s = 0; const done = new Set(); for (const x of list) if (idf.has(x) && !done.has(x)) { done.add(x); s += idf.get(x); } return s / q.total; };
    const first = [...hits].map(([i, h]) => ({ i, cover: h[1] / q.total, loose: h[0] / q.total })).sort((a, b) => b.loose - a.loose).slice(0, 400);
    const out = [];
    for (const { i, cover, loose } of first) {
      const d = index.docs[i], m = d.m;
      // "together": the best single title, key term or heading, so scattered words do not add up.
      const inTitle = inPhrase(m.t);
      let chapter = false, named = false;
      let together = inTitle / (1 + 0.05 * Math.max(0, m.tlen - q.words.length));
      if (inTitle > 0) together = Math.max(together, 0.94 * inPhrase([...m.t, ...d.chTokens]) / (1 + 0.025 * Math.max(0, m.tlen - q.words.length)));
      else together = Math.max(together, 0.66 * inPhrase([...d.chTokens]));
      // A broad topic that names a whole chapter starts at the chapter's first page.
      if (d.firstInChapter && d.chTokens.size) {
        const v = inPhrase([...d.chTokens]) / (1 + 0.07 * Math.max(0, d.chTokens.size - q.words.length));
        if (0.95 * v > together) { together = 0.95 * v; chapter = v > 0.75 && asWritten(d); }
        // "Fiscal policy" is chapter 30, "Government Budgets and Fiscal Policy", not a later aside about it.
        if (coreWords.length && coreWords.every((x) => d.chTokens.has(x)) && asWritten(d)) chapter = named = true;
      }
      for (const [list, k] of m.phrases) { const v = k * inPhrase(list) / (1 + 0.03 * Math.max(0, list.length - q.words.length)); if (v > together) together = v; }
      let s = 0.72 * together + 0.28 * (chapter ? Math.max(loose, together) : loose);
      if (phrase && (m.title === phrase || m.title === core)) s += 0.22;
      else if (core && (m.title + " ").startsWith(core + " ")) s += 0.14;
      else if (core && m.terms.has(core)) s += 0.1;
      else if (core.includes(" ") && m.blob.includes(core)) s += 0.1;
      if (chapter) s += d.chSeq === phrase ? 0.38 : named && d.chTokens.size === coreWords.length ? 0.32 : named ? 0.2 : 0.06;
      else if (d.intro) s -= 0.07;
      if (/^(lab|stats lab|connection|case|chapter|regression \(|confidence interval \()/i.test(d.title)) s -= 0.08;
      const hard = q.words.filter((w) => !w.soft);
      if (hard.length > 1 && !inTitle && !chapter) {
        const most = Math.max(0, ...m.phrases.map(([list]) => hard.filter((w) => list.includes(w.x)).length));
        if (most < 2) { together *= 0.8; s *= 0.85; }
      }
      out.push({ i, s, cover: together, chapter });
    }
    out.sort((a, b) => b.s - a.s);
    return { q, hits: out.slice(0, 160) };
  }

  function pickLanguage(index, texts) {
    const score = {};
    for (const lang of ["en", "es", "pl"]) {
      const ix = index.indexes[lang];
      let got = 0, all = 0;
      for (const t of texts) for (const w of rawTokens(t)) {
        if (w.length < 4) continue;
        all++;
        if (ix.idf.has(STEM[lang](w))) got++;
      }
      score[lang] = got / (all || 1);
    }
    // English unless another language clearly fits better.
    const best = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
    return score[best] > score.en + 0.15 ? best : "en";
  }

  const SCHOOL = /\b(ap|a p|high school|secondary|grade|class (9|10|11|12|ix|x|xi|xii)|gcse|a level|igcse)\b/;
  const SCHOOL_BOOKS = new Set(["physics", "statistics", "biology-ap-courses-2e", "college-physics-ap-courses-2e"]);
  const GOOD = 0.66, MAYBE = 0.54;
  const NEAR = 0.3; // how much weaker a page may be and still win because it is in a book the course already uses

  /* course: title (may be empty); groups: [{label, topics: [text]}] */
  function plan(index, course, groups) {
    groups = groups.map((g) => ({ ...g, topics: g.topics.map(cleanTopic) }));
    const flat = groups.flatMap((g) => g.topics);
    const lang = pickLanguage(index, [course, ...flat]);
    const asked = flat.map((t) => (course && /^\W*(course )?(introduction|overview|basics|fundamentals)\W*$/i.test(t) ? t + " " + course : t));
    const scored = asked.map((t) => scoreAll(index, t, lang));
    const votes = new Map();
    for (const r of scored) {
      const best = new Map();
      for (const h of r.hits) { const b = index.docs[h.i].b; if (h.s > 0.45 && h.s > (best.get(b) || 0)) best.set(b, h.s); }
      for (const [b, s] of best) votes.set(b, (votes.get(b) || 0) + Math.min(1, s));
    }
    const courseFold = fold(course || "");
    const named = lang === "en" ? (root.COURSE_NAMES || []).filter(([re]) => re.test(courseFold)).map((x) => x[1]).join(" ") : "";
    const ct = [...new Set(tokens((course || "") + " " + named, lang))].filter((x) => !SOFT_STEMS[lang].has(x));
    index.openstax.books.forEach((b, bi) => {
      if (b.l !== lang || !ct.length) return;
      const overlap = ct.filter((x) => index.bookTokens[bi].has(x)).length / Math.sqrt(ct.length * index.bookTokens[bi].size);
      if (overlap) votes.set(bi, (votes.get(bi) || 0) + overlap * Math.max(2, flat.length * 0.7));
    });
    // Now that the subject is known, read ambiguous abbreviations again.
    scored.forEach((r, i) => { if (r.q.abbrs) scored[i] = scoreAll(index, asked[i], lang, votes); });
    // Two OpenStax titles are for high school and two are for AP. A college course should not land there by accident.
    if (!SCHOOL.test(courseFold)) for (const [b, v] of votes) if (SCHOOL_BOOKS.has(index.openstax.books[b].slug)) votes.set(b, v * 0.7);
    // Volumes 1 to 3 are one textbook: if a course uses one, the others fit it too.
    const series = (b) => seriesOf(index.openstax.books[b]), best = new Map();
    for (const [b, v] of votes) best.set(series(b), Math.max(v, best.get(series(b)) || 0));
    index.openstax.books.forEach((b, i) => { if (/volum(e|en) \d/i.test(b.t) && best.has(series(i))) votes.set(i, Math.max(votes.get(i) || 0, 0.8 * best.get(series(i)))); });
    const top = Math.max(1e-9, ...votes.values());
    const fit = (b) => (votes.get(b) || 0) / top;
    const strength = flat.length > 2 || ct.length ? 0.5 : 0.1;

    let k = 0;
    const result = groups.map((g) => ({ label: g.label, topics: g.topics.map((t) => {
      const whole = rank(index, t, scored[k++], fit, strength);
      const parts = t.split(/\s*(?:,|;|&|\/|\band\b|\by\b|\bi\b)\s*/i).filter((x) => tokens(x, lang).some((w) => !SOFT_STEMS[lang].has(w)));
      // "Unit 4: Money, Banking, and Monetary Policy" lists three things to read, so one page is not enough.
      const list = t.replace(/^[^,:]{3,40}:\s+(?=.*,)/, "").split(/\s*(?:,\s*and\b|,)\s*/i).filter((x) => tokens(x, lang).some((w) => !SOFT_STEMS[lang].has(w)));
      if (whole.level === "good" && list.length > 2 && list.length < 6 && whole.best.cover < 0.9 && list.filter((x) => { const have = new Set(tokens(whole.best.title, lang)); return tokens(x, lang).every((w) => have.has(w)); }).length < 2) {
        const each = list.map((x) => rank(index, x, scoreAll(index, x, lang, votes), fit, strength)).filter((x) => x.level === "good" && x.best.fit > 0.5);
        const picks = each.map((x) => x.best).filter((x, i, a) => a.findIndex((y) => y.url === x.url) === i);
        if (picks.length > 1 && each.length >= list.length - 1) return { ...whole, best: picks[0], others: [...picks.slice(1), whole.best].filter((x, i, a) => x.url !== picks[0].url && a.findIndex((y) => y.url === x.url) === i).slice(0, 4), also: picks.length - 1 };
      }
      if (whole.level === "good" || parts.length < 2 || parts.length > 4) return whole;
      // "A and B": no single section covers both, so find one for each.
      const each = parts.map((x) => rank(index, x, scoreAll(index, x, lang, votes), fit, strength)).filter((x) => x.level === "good").sort((a, b) => b.best.f - a.best.f);
      if (!each.length) return whole;
      const picks = each.map((x) => x.best).filter((x, i, a) => a.findIndex((y) => y.url === x.url) === i);
      return { ...whole, level: each.length === parts.length ? "good" : "maybe", best: picks[0], others: [...picks.slice(1), ...each[0].others].slice(0, 3), also: picks.length - 1, nearest: null, whole: each.length === parts.length ? [] : whole.whole };
    }) }));
    const topics = result.flatMap((g) => g.topics);
    settle(topics);
    // When one book carries the course, a page from an unrelated book is only a possibility.
    const lead = new Map();
    for (const t of topics) if (t.best) lead.set(t.best.book, (lead.get(t.best.book) || 0) + 1);
    if (Math.max(0, ...lead.values()) >= 0.6 * topics.length) for (const t of topics) if (t.level === "good" && t.best.fit < 0.25) t.level = "maybe";
    const used = new Map();
    for (const g of result) for (const t of g.topics) if (t.best) used.set(t.best.book.slug, (used.get(t.best.book.slug) || 0) + 1);
    const books = [...used].sort((a, b) => b[1] - a[1]).map(([slug, n]) => ({ book: index.openstax.books.find((b) => b.slug === slug), n }));
    return { course, lang, groups: result, books, whole: wholeBooks(index, course ? course + " " + named.split(" ")[0] : flat.slice(0, 4).join(" "), 3, flat) };
  }

  /* Fewer books is better for the student. Take the book that covers the most topics well,
   * use it wherever it is nearly as good as the best page, then repeat with the topics left. */
  const seriesOf = (b) => b.t.replace(/,? volum(e|en) \d.*$/i, "");
  function settle(topics) {
    let left = topics.filter((t) => t.pool && t.pool.length && !t.also);
    while (left.length) {
      const count = new Map();
      for (const t of left) for (const [b, f] of new Map(t.pool.map((p) => [seriesOf(p.book), p.f]).reverse())) { const c = count.get(b) || [0, 0]; count.set(b, [c[0] + 1, c[1] + f]); }
      const [one] = [...count].sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1])[0];
      for (const t of left) {
        const p = t.pool.find((x) => seriesOf(x.book) === one);
        if (!p || p === t.best) continue;
        t.others = [t.best, ...t.others.filter((x) => x.url !== p.url)].slice(0, 3);
        t.best = p;
      }
      left = left.filter((t) => seriesOf(t.best.book) !== one);
    }
    for (const t of topics) delete t.pool;
  }

  function rank(index, topic, r, fit, strength) {
    const byMod = new Map();
    for (const h of r.hits) {
      const d = index.docs[h.i];
      const f = h.s * (1 - strength + strength * fit(d.b)) + strength * 0.25 * fit(d.b);
      const old = byMod.get(d.m);
      if (!old || f > old.f) byMod.set(d.m, { f, h, d, fit: fit(d.b) });
    }
    const ranked = [...byMod.values()].sort((a, b) => b.f - a.f);
    const picks = [], titles = new Set();
    for (const x of ranked) {
      const key = x.d.m.title;
      if (titles.has(key)) continue;
      titles.add(key);
      picks.push(describe(index, x, r.q));
      if (picks.length === 12) break;
    }
    // A page from a book that fits the course needs less proof than a stray page elsewhere.
    const conf = (p) => (p ? p.cover * (1 - strength * 0.9 + strength * 1.15 * p.fit) : 0);
    const c = conf(picks[0]);
    const level = c >= GOOD ? "good" : c >= MAYBE ? "maybe" : "none";
    const others = picks.slice(1).filter((p) => conf(p) >= MAYBE).slice(0, 3);
    const pool = level === "good" ? picks.filter((p) => conf(p) >= GOOD && p.f > picks[0].f - NEAR) : [];
    const fixed = r.q.words.filter((w) => w.fixed).map((w) => w.x);
    return { topic, level, best: level === "none" ? null : picks[0], others: level === "none" ? [] : others, nearest: level === "none" ? picks[0] || null : null, fixed, pool, whole: level === "good" ? [] : wholeBooks(index, topic, 2) };
  }

  function describe(index, x, q) {
    const d = x.d, book = index.openstax.books[d.b], want = new Set(q.words.map((w) => w.x));
    const base = "https://openstax.org/books/" + book.slug + "/pages/";
    const extra = {};
    for (const k of Object.keys(d.ch[2])) extra[k] = base + d.ch[2][k];
    const hit = d.terms.map((t) => [t, tokens(t, d.lang).filter((w) => want.has(w)).length]).sort((a, b) => b[1] - a[1]);
    // When the whole chapter is the answer, name it and list what is in it.
    const sections = x.h.chapter ? index.byChapter.get(d.ch).filter((o) => o !== d && o.num && o.page).map((o) => ({ num: o.num, title: o.title, url: base + o.page })) : [];
    return { title: x.h.chapter ? d.ch[1] : d.title, num: x.h.chapter ? "" : d.num, sections, url: base + d.page, book, chapter: d.ch[0], chapterTitle: d.ch[1], extra, goals: d.goals.slice(0, 4), terms: hit.slice(0, 6).map((t) => t[0]), score: x.h.s, cover: x.h.cover, fit: x.fit, f: x.f, wholeChapter: !!x.h.chapter };
  }

  /* Whole free books. text: what to look for. hints: the course's topics, which help rank books on the same subject. */
  function wholeBooks(index, text, limit, hints) {
    const w = index.whole, n = w.rows.length, q = [...new Set(tokens(text, "en"))].filter((x) => !SOFT_STEMS.en.has(x));
    if (!q.length) return [];
    const idf = (x) => Math.log(1 + n / (1 + (w.post.has(x) ? w.post.get(x).length / 2 : 0)));
    const add = (words, into) => { const total = words.reduce((s, x) => s + idf(x), 0) || 1; for (const x of words) { const p = w.post.get(x) || []; for (let k = 0; k < p.length; k += 2) { const o = into.get(p[k]) || [0, 0]; o[0] += (idf(x) * Math.min(1, 0.3 + p[k + 1] / 7)) / total; o[1] += idf(x) / total; into.set(p[k], o); } } return into; };
    const main = add(q, new Map()), also = hints && hints.length ? add([...new Set(tokens(hints.join(" "), "en"))].filter((x) => !SOFT_STEMS.en.has(x)), new Map()) : new Map();
    return [...main].filter(([, o]) => o[1] >= (q.length < 3 ? 0.99 : 0.75) || (hints && o[1] > 0.4))
      .map(([i, o]) => { const r = w.rows[i], len = tokens(r[0], "en").length; return { s: o[0] + 1.2 * (also.get(i) || [0])[0] + (r[8] ? (r[7] - 3) * 0.03 + Math.min(r[8], 10) * 0.008 : 0) - 0.04 * Math.max(0, len - q.length - 1), r }; })
      .filter((a) => a.s > 0.45).sort((a, b) => b.s - a.s).filter((a, i, all) => all.findIndex((x) => x.r[0] === a.r[0]) === i).slice(0, limit)
      .map(({ r, s }) => ({ title: r[0], url: "https://open.umn.edu/opentextbooks/textbooks/" + r[1], subjects: r[2], year: r[5], licence: r[6], rating: r[7], reviews: r[8], s }));
  }

  root.Finder = { build, plan, scoreAll, tokens, fold, porter, wholeBooks, cleanTopic, GOOD, MAYBE };
})(globalThis);
