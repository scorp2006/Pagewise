// Run:  node tests/accuracy.mjs [--all] [--tune]
import "../data/openstax.js";
import "../data/otl.js";
import "../phrasebook.js";
import "../search.js";
import { TUNE, SEEN, FRESH, HELD } from "./courses.mjs";

const { Finder, OPENSTAX, OTL } = globalThis;
const t0 = performance.now();
const index = Finder.build(OPENSTAX, OTL);
const built = performance.now() - t0;
const verbose = process.argv.includes("--all");
const only = process.argv.includes("--tune");

// Baseline: plain keyword match on section titles, no course context. This was our first version.
function baseline(topic) {
  const q = new Set(Finder.tokens(topic, "en"));
  let best = null, bs = 0;
  for (const d of index.docs) {
    const t = Finder.tokens(d.title, "en");
    const s = t.filter((x) => q.has(x)).length / Math.max(1, q.size) - 0.01 * t.length;
    if (s > bs) { bs = s; best = d; }
  }
  return bs >= 0.45 ? best : null;
}
const nameOf = (p) => `${p.book.t} | ${p.chapterTitle} > ${p.num} ${p.title}`;
const docName = (d) => `${OPENSTAX.books[d.b].t} | ${d.ch[1]} > ${d.num} ${d.title}`;

function judge(label, name) {
  const re = Array.isArray(label) ? label[0] : label;
  if (!name) return label === null || Array.isArray(label) ? "right" : "missed";
  return re && re.test(name) ? "right" : "wrong";
}

function run(title, set) {
  const tally = { new: {}, old: {} }, level = {};
  let n = 0, top3 = 0, ms = 0;
  for (const c of set) {
    const s = performance.now();
    const p = Finder.plan(index, c.course, [{ label: "", topics: c.topics.map((t) => t[0]) }]);
    ms += performance.now() - s;
    if (verbose) console.log(`\n# ${c.course}  [${p.books.slice(0, 3).map((b) => `${b.book.t} ${b.n}`).join(", ")}]`);
    p.groups[0].topics.forEach((r, i) => {
      const [topic, label] = c.topics[i];
      n++;
      const a = judge(label, r.best && nameOf(r.best)), b = baseline(topic), o = judge(label, b && docName(b));
      tally.new[a] = (tally.new[a] || 0) + 1;
      tally.old[o] = (tally.old[o] || 0) + 1;
      const any = a === "right" || r.others.slice(0, 2).some((x) => judge(label, nameOf(x)) === "right");
      if (any) top3++;
      level[r.level] = level[r.level] || { right: 0, n: 0 };
      level[r.level].n++;
      if (a === "right") level[r.level].right++;
      if (verbose || a !== "right") console.log(`${a === "right" ? "  ok " : a === "wrong" ? " BAD " : "MISS "} ${r.level.padEnd(5)} ${topic.slice(0, 48).padEnd(48)} -> ${r.best ? nameOf(r.best) : "nothing found" + (r.nearest ? ` (nearest ${nameOf(r.nearest)} ${r.nearest.cover.toFixed(2)}/${r.nearest.score.toFixed(2)})` : "")}`);
    });
  }
  const pct = (x) => `${x || 0}/${n} (${Math.round((100 * (x || 0)) / n)}%)`;
  console.log(`\n${title}: ${n} topics from ${set.length} courses, ${Math.round(ms / set.length)} ms per course`);
  console.log(`  title-only keyword search : right ${pct(tally.old.right)}, wrong ${tally.old.wrong || 0}, missed ${tally.old.missed || 0}`);
  console.log(`  this search               : right ${pct(tally.new.right)}, wrong ${tally.new.wrong || 0}, missed ${tally.new.missed || 0}`);
  console.log(`  right answer in first 3   : ${pct(top3)}`);
  console.log(`  by label                  : ${Object.entries(level).map(([k, v]) => `${k} ${v.right}/${v.n}`).join(", ")}`);
}
console.log(`index: ${index.docs.length} sections, built in ${Math.round(built)} ms`);
run("TUNE (used while building)", TUNE);
run("SEEN (used while building)", SEEN);
if (!only) run("FRESH (61 of 80 right on its first run; used for tuning since)", FRESH);
if (!only) run("HELD (67 of 84 right on its first run, the score we report; small changes since)", HELD);
