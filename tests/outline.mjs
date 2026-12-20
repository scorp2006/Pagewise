// Run:  node tests/outline.mjs      Checks that messy pasted outlines become the right weeks and topics.
import assert from "node:assert/strict";
import "../outline.js";
const { parse } = globalThis.Outline;
const flat = (t) => parse(t).groups.map((g) => [g.label, ...g.topics]);

// Indian university style: unit paragraphs, capitals, hours, textbooks at the end.
let r = parse(`ENGINEERING PHYSICS (PH101)
UNIT I: INTERFERENCE (8 hrs): Introduction – Interference in thin films by reflection – Newton's rings
UNIT II: LASERS AND FIBER OPTICS: Characteristics; Einstein coefficients; Ruby laser; Numerical aperture
Text Books:
1. A Textbook of Engineering Physics, Avadhanulu
2. Optics, Ghatak`);
assert.equal(r.course, "Engineering physics");
assert.deepEqual(r.groups.map((g) => g.label), ["Unit I: Interference", "Unit II: Lasers and fiber optics"]);
assert.deepEqual(r.groups[0].topics, ["Interference in thin films by reflection", "Newton's rings"]);
assert.deepEqual(r.groups[1].topics, ["Einstein coefficients", "Ruby laser", "Numerical aperture"]);

// Week list with exams and admin lines.
r = parse(`Course: Principles of Economics
Instructor: Dr. A. Person
Week 1: Scarcity and opportunity cost
Week 2 - Supply and demand (Ch. 3)
Week 3: Midterm exam
Week 4: Monopoly, Oligopoly
Grading:
Homework 30%
Final 70%`);
assert.equal(r.course, "Principles of Economics");
assert.deepEqual(r.groups.map((g) => [g.label, ...g.topics]), [["Week 1", "Scarcity and opportunity cost"], ["Week 2", "Supply and demand"], ["Week 4", "Monopoly, Oligopoly"]]);

// Plain list, no weeks.
assert.deepEqual(flat("Photosynthesis\n• Cell division\n3. Meiosis"), [["", "Photosynthesis", "Cell division", "Meiosis"]]);
// Table pasted from a web page or Word.
assert.deepEqual(flat("Week\tTopic\tReading\n1\tIntroduction to psychology\tCh. 1\n2\tMemory\tCh. 8"), [["Week 1", "Introduction to psychology"], ["Week 2", "Memory"]]);
// One topic only.
assert.deepEqual(flat("central limit theorem"), [["", "central limit theorem"]]);
// Nothing useful.
assert.deepEqual(flat("   \n\n"), []);
// Long comma lists split, short ones stay together.
assert.deepEqual(flat("Week 3: Linked lists, stacks, queues, trees"), [["Week 3", "Linked lists", "stacks", "queues", "trees"]]);
assert.deepEqual(flat("Week 3: Acids, bases and salts"), [["Week 3", "Acids, bases and salts"]]);
console.log("outline tests passed");
