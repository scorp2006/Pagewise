/* Turns a pasted course outline into weeks and topics. Handles week lists, unit paragraphs, tables and plain lists. */
(function (root) {
  "use strict";

  const NUM = "(?:\\d{1,2}|[ivx]{1,5}|one|two|three|four|five|six|seven|eight|nine|ten)";
  const MARK = new RegExp("^(week|unit|module|chapter|lecture|session|block|lesson|part|topic|semana|unidad|tema|tydzień)s?\\s*[-–:.#]?\\s*(" + NUM + "(?:\\s*(?:[-–&]|to|and)\\s*" + NUM + ")?)\\b\\s*[:.)\\]|–-]*\\s*(.*)$", "i");
  const COURSE = /^(?:course|subject|paper|module)?\s*(?:name|title)\s*[:–-]\s*(.+)$|^(?:course|subject|paper)\s*[:–-]\s*(.+)$/i;
  // Headings whose whole block is not about topics.
  const SKIP_BLOCK = /^(text ?books?|reference(s| books?)?|suggested (readings?|books?)|recommended (readings?|books?|texts?)|further reading|required (texts?|materials?)|course (outcomes?|objectives?|polic\w+|description|requirements?)|learning (outcomes?|objectives?)|objectives?|outcomes?|assessments?|grading|evaluation|marking|attendance|academic integrity|office hours|prerequisites?|e-?resources|web ?links?|online resources)\b[^a-z]*/i;
  const SKIP_LINE = /^(instructors?|lecturers?|professors?|faculty|teachers?|e-?mail|phone|room|venue|credits?|semester|term|code|course code|total|marks|hours|l\s*t\s*p|mid-?\s?terms?|final exams?|exams?|examinations?|tests?|quiz(zes)?|assignments?|homework|holidays?|no class(es)?|reading week|study week|revision|spring break|thanksgiving|break|course summary|summary|recap|syllabus|course outline|course schedule|contents?|weeks?|topics?|dates?|s\.? ?no\.?)\b[\s\d:.–-]*(exam|week|due|test|period|break|hours?|\d+)?\s*[:.]?.{0,12}$/i;
  const GENERIC = /^(introduction|overview|basics?|definitions?|types?|examples?|applications?|problems?|properties|characteristics|advantages|disadvantages|uses|importance|scope|nature|meaning|classification|concepts?|principles?|theory|numericals?|derivation|features|functions?|structure|representation|operations?|case stud(y|ies)|review)( and (applications?|uses|examples?|types|scope|operations?|disadvantages|properties|functions?|problems|importance))?$/i;

  function tidy(t) {
    t = t.replace(/\((?:[\d.]+\s*(?:h(?:ou)?rs?|lectures?|periods?|classes|l|marks?)\.?|ch(?:ap(?:ter)?)?s?\.?[^)]*|pp?\.?[^)]*|co\s?\d+)\)/gi, " ")
      .replace(/\[(?:[\d.]+\s*(?:h(?:ou)?rs?|lectures?|l)?|co\s?\d+[^\]]*)\]/gi, " ")
      .replace(/\b\d+\s*(?:hours|hrs|lectures|periods)\b\.?/gi, " ")
      .replace(/\b(?:ch(?:apter|ap)?s?\.?\s*\d+(?:\s*[-–,&]\s*\d+)*|pp?\.\s*\d+(?:\s*[-–]\s*\d+)?)\s*$/i, "")
      .replace(/^\s*(?:(?:mon|tue|wed|thu|fri|sat|sun)\w*\.?,?\s*)?(?:\d{1,2}[/.-]\d{1,2}(?:[/.-]\d{2,4})?|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}(?:\s*[-–]\s*\d{1,2})?)\s*[:.–-]?\s+/i, "")
      .replace(/^[\s•●▪◦‣·*»>–—-]+/, "").replace(/^\(?(?:\d{1,2}(?:\.\d{1,2}){0,2}|[a-z]|[ivx]{1,4})[.):]\s+/i, "").replace(/^\d{1,2}(?:\.\d{1,2})+\s+/, "")
      .replace(/\s+/g, " ").replace(/^(?:and|&)\s+/i, "").replace(/[\s,;:.–—-]+$/, "").trim();
    const letters = t.replace(/[^\p{L}]/gu, "");
    // ALL CAPS headings are hard to read, so use sentence case.
    if (letters.length > 6 && letters === letters.toUpperCase()) t = t.charAt(0) + t.slice(1).toLowerCase();
    return t;
  }

  const words = (t) => (t.match(/[\p{L}\p{N}]+/gu) || []).length;

  function split(text) {
    let parts = text.split(/\s*[;•●▪|]\s*|\s+[–—]\s+|\s+-\s+|\.\s+(?=\p{Lu})/u).map((x) => x.trim()).filter(Boolean);
    parts = parts.flatMap((p) => {
      const c = p.split(/,\s+(?![^(]*\))/);
      // A short list such as "Acids, bases and salts" reads better as one topic.
      return c.length > 1 && (c.length > 3 || words(p) > 8) && c.every((x) => words(x) <= 9) ? c : [p];
    });
    return parts.map(tidy).filter((x) => words(x) && /\p{L}{2}/u.test(x));
  }

  function topicsFrom(text) {
    text = text.trim();
    if (!text) return { heading: "", topics: [] };
    // "INTERFERENCE: Introduction - thin films - Newton's rings"
    const h = /^([^:;.]{3,70}):\s+(.{3,})$/.exec(text);
    if (h && words(h[1]) <= 8) {
      const list = split(h[2]), head = tidy(h[1]);
      if (list.length > 1) {
        const useful = list.filter((x) => !GENERIC.test(x));
        return { heading: head, topics: useful.length ? useful : [head] };
      }
      return { heading: "", topics: [tidy(text)] };
    }
    const list = split(text);
    if (list.length > 1) { const useful = list.filter((x) => !GENERIC.test(x)); return { heading: "", topics: useful.length ? useful : list }; }
    return { heading: "", topics: list };
  }

  function parse(text) {
    const lines = String(text).replace(/\r/g, "").split("\n").map((l) => l.replace(/\u00a0/g, " "));
    const marked = lines.filter((l) => MARK.test(tabless(l))).length;
    const groups = [];
    let course = "", cur = null, skipping = false, seenTopic = false;
    const group = (label) => { cur = { label, topics: [] }; groups.push(cur); };

    for (const raw of lines) {
      if (!raw.trim()) { if (skipping && !marked) skipping = false; continue; }
      let line = tabless(raw);
      const m = MARK.exec(line);
      if (m) {
        skipping = false; seenTopic = true;
        const { heading, topics } = topicsFrom(tidyMark(m[3]));
        group(m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() + " " + (/^[ivx]+$/i.test(m[2]) ? m[2].toUpperCase() : m[2]) + (heading ? ": " + heading : ""));
        cur.topics.push(...topics.filter((t) => !SKIP_LINE.test(t)));
        continue;
      }
      const c = COURSE.exec(line);
      if (c && !course && !seenTopic) { course = tidy(c[1] || c[2]); continue; }
      if (SKIP_BLOCK.test(line) && words(line) <= 6) { skipping = true; continue; }
      if (SKIP_BLOCK.test(line) && /^[^:]{3,30}:/.test(line)) continue;
      if (skipping) continue;
      if (SKIP_LINE.test(tidy(line)) || /@|https?:\/\//.test(line)) continue;
      // A first line on its own, before the weeks start, is the course name.
      if (!course && !seenTopic && marked && words(line) <= 12 && !cur) { course = tidy(line).replace(/\s*\([A-Z]{2,5}[\s-]?\d{2,5}\w?\)\s*|^[A-Z]{2,5}[\s-]?\d{2,5}\w?\s*[:–-]?\s+/g, " ").trim(); continue; }
      if (marked && !cur) continue;
      if (!cur) group("");
      seenTopic = true;
      const { heading, topics } = topicsFrom(line);
      if (heading && !topics.includes(heading)) {
        if (cur.topics.length || cur.label.includes(":") || !cur.label) group(heading); else cur.label += ": " + heading;
      }
      cur.topics.push(...topics.filter((t) => !SKIP_LINE.test(t)));
    }

    const seen = new Set();
    let total = 0;
    for (const g of groups) {
      g.topics = g.topics.filter((t) => { const k = t.toLowerCase(); if (seen.has(k) || total >= 120) return false; seen.add(k); total++; return true; });
      // A week with only a heading still has one topic: the heading.
      if (!g.topics.length && g.label.includes(": ")) g.topics.push(g.label.split(": ").slice(1).join(": "));
    }
    return { course, groups: groups.filter((g) => g.topics.length) };
  }

  const tidyMark = (t) => t.replace(/^\(?\s*[\d.]+\s*(?:h(?:ou)?rs?|lectures?|periods?)\.?\s*\)?\s*[:.–-]?\s*/i, "");
  // Pasted table row: keep the cell with the most words, and turn a leading number into a week.
  function tabless(l) {
    const cells = l.split("\t").map((x) => x.trim()).filter(Boolean);
    if (cells.length < 2) return l.trim();
    const n = /^(?:week\s*)?(\d{1,2})$/i.exec(cells[0]);
    const main = cells.filter((x) => !/^(ch|pp?|read|due)\b/i.test(x)).sort((a, b) => (b.match(/\p{L}/gu) || []).length - (a.match(/\p{L}/gu) || []).length)[0] || cells[0];
    return n ? "Week " + n[1] + ": " + main : main;
  }

  root.Outline = { parse };
})(globalThis);
