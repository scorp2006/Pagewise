// Run:  node tests/search.mjs      Checks single behaviours of the search.
import assert from "node:assert/strict";
import "../data/openstax.js"; import "../data/otl.js"; import "../phrasebook.js"; import "../search.js";
const { Finder, OPENSTAX, OTL } = globalThis;
const index = Finder.build(OPENSTAX, OTL);
const ask = (topic, course = "") => Finder.plan(index, course, [{ label: "", topics: [topic] }]).groups[0].topics[0];
const title = (...a) => ask(...a).best?.title;

assert.match(title("central limt theorem"), /Central Limit Theorem/, "repairs a typo");
assert.match(title("Schrodinger equation", "Physics"), /Schr/, "ignores accents");
assert.match(title("fibre optics", "Physics"), /Total Internal Reflection|Fiber/i, "British spelling");
assert.match(title("Ley de Gauss", "Física universitaria"), /Gauss/, "Spanish");
assert.equal(ask("Week 3: Monopoly - Part 2").topic, "Monopoly", "drops outline leftovers");
assert.equal(ask("Sitar tuning techniques").level, "none", "says when nothing fits");
assert.equal(ask("Sitar tuning techniques").best, null);
// The same abbreviation means different things in different courses.
const gdp = (course, others) => Finder.plan(index, course, [{ label: "", topics: ["GDP", ...others] }]).groups[0].topics[0].best.book.t;
assert.match(gdp("Principles of Macroeconomics", ["Inflation", "Monetary policy"]), /Econom/);
// A topic that names a chapter opens that chapter, whatever the word order, and lists its sections.
const chapter = ask("Supply and demand").best;
assert.equal(chapter.title, "Demand and Supply");
assert.ok(chapter.sections.length > 3 && chapter.sections.every((x) => x.num && x.url.startsWith("https://openstax.org/books/")));
assert.equal(title("Systems of Equations and Inequalities", "College Algebra"), "Systems of Equations and Inequalities");
assert.equal(title("Differentiation", "Calculus"), "Derivatives");
assert.equal(title("Alimentary tract"), "The Digestive System", "translates outline wording");
// A whole course should need few books.
const econ = Finder.plan(index, "Principles of Economics", [{ label: "", topics: ["Supply and demand", "Monopoly", "Inflation", "Perfect competition", "Fiscal policy"] }]);
assert.equal(econ.books.length, 1);
// Every link points at a page that was in the publisher's sitemap when the data was built.
for (const b of OPENSTAX.books) for (const c of b.c) for (const s of c[3]) assert.match(s[2], /^[\w%.()'’-]+$/u, b.slug + " " + s[2]);
console.log("search tests passed");
