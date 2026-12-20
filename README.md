# Pagewise

**Paste your syllabus. Get the exact free pages to read for every topic.**

**[Try the live demo](https://scorp2006.github.io/Pagewise/)** or [jump straight to a finished plan](https://scorp2006.github.io/Pagewise/?example=econ). **[Watch the 2-minute video](https://youtu.be/DxEFawJwsks)**.

A lecturer sets a textbook you can't afford. Free, peer-reviewed textbooks cover much of the same ground, but nobody tells you which book, which chapter, or which page matches week 6. Pagewise does that.

![The Pagewise start page](screenshots/1-start.png)

## Run it

1. Download this folder.
2. Open `index.html` in a browser.

There is nothing to install and no server, account or API key. If you would rather serve it, run `python -m http.server 8765` and open http://localhost:8765.

To see a finished plan straight away, add `?example=econ`, `?example=physics` or `?example=anatomy` to the address.

You need internet to open the textbook pages. The search itself runs on your device, and your syllabus is never uploaded. If no free page is found, the plan offers search links to other libraries. Clicking one sends that single topic to that site.

## What you get

- The chapter or section to read for each topic, in free textbooks. If a topic is a whole chapter, you get a link to every section in it.
- As few books as possible, so you aren't learning from six authors at once.
- Links to key terms, practice questions and the chapter summary, where the book has them.
- "Possible match: check it" when the search is unsure, and "No free section found" when there is nothing good.
- Other pages to swap in if the first one is wrong.
- Reading progress, printing, and ready-made references.

## How the search works

Everything is plain HTML, CSS and JavaScript with no libraries. `search.js` is the search.

1. `outline.js` turns a messy paste (weeks, units, bullets, tables) into a list of topics and drops parts such as grading rules and reading lists.
2. Each topic is compared with 8,664 textbook sections by title, key terms, headings and learning goals. Rare words count for more than common ones.
3. The whole course votes on which books fit, so "interference" in a physics course goes to waves and not to statistics.
4. Course wording is translated into textbook wording (`phrasebook.js`): "alimentary tract" finds the digestive system. Spelling variants, typos and abbreviations are handled too.
5. A final pass uses fewer books wherever another book is nearly as good.

`phrasebook.js` is the easiest file to improve for your country or subject: each line is one pair of phrases.

## How accurate is it?

We chose ten university courses before opening their outlines, froze the search, wrote down the right answers from the books' contents pages, and then ran the search once.

| 84 topics, 10 courses, first run | Right |
|---|---|
| Pagewise, first answer | **67 (80%)** |
| Pagewise, right page in the first three | **73 (87%)** |
| Searching section titles for the same words | 40 (48%) |

Results marked as good matches were right 62 times out of 73. The full output of that run is in `tests/results/held-first-run.txt`, misses included.

What to know about that number:

- An AI model (Claude) wrote the answer key, and no lecturer has checked it.
- All ten outlines come from one provider, Saylor Academy. Other outlines may be messier.
- On a few topics "nothing found" counts as right, because our books don't cover them well.
- An earlier version scored 61 of 80 (76%) on ten other courses the first time it saw them.
- We made a few small changes after the run. The same 84 topics now score 69, but that isn't a fair test any more, so we don't claim it.

Run the tests yourself (we used Node 23):

```
node tests/accuracy.mjs
node tests/search.mjs
node tests/outline.mjs
```

## Accessibility

Checked on 21 December 2026 in Chromium browsers:

- Text contrast is at least 6.4:1 in the light theme and 7.2:1 in the dark theme (measured by script on a full plan).
- The main path works by keyboard alone: skip link, form, submit, then focus moves to the plan.
- It fits a 375 px wide phone with no sideways scrolling.
- Form fields have labels, results are announced to screen readers, and animation stops if you ask your device for reduced motion.
- The typeface is Lexend, which was designed to make reading easier.

**Not checked yet:** a real screen reader, Safari or Firefox, and use by students with disabilities.

## Limits

- It is strongest for first and second year science, maths, economics, business, psychology and nursing. Advanced, local and literature topics often have no match.
- About one first answer in five was wrong in our test. Check that the page fits what your lecturer expects.
- The books are 72 in English, 11 in Spanish and 5 in Polish. Only a few Spanish topics have been tested, and no Polish ones.
- Most OpenStax books are written for US courses, so examples and units may differ from yours.
- The catalogue is a snapshot from December 2026. Links can change.

## Where the data comes from

| Source | What we use | Licence |
|---|---|---|
| [OpenStax](https://openstax.org), Rice University: 88 books | Titles, key terms, headings and learning goals, read from their public GitHub repositories and sitemaps | CC BY 4.0 or CC BY-NC-SA 4.0, depending on the book |
| [Open Textbook Library](https://open.umn.edu/opentextbooks), University of Minnesota: 1,932 books | Titles, subjects, descriptions and review scores | CC BY 4.0 |
| [Lexend](https://github.com/googlefonts/lexend) | Typeface | SIL Open Font License 1.1 |

Pagewise links to the books and doesn't copy their text. Access for free at [openstax.org](https://openstax.org). This is a student project and isn't affiliated with either publisher.

For six OpenStax books that aren't on GitHub, we only have section titles. `scripts/build_openstax.py` and `scripts/build_otl.py` rebuild the data files.

## How AI was used

Claude (Anthropic) wrote the code, the drawings, the test answer key and the first drafts of the text, directed by the team. The app itself contains no AI model. It is a search that runs in the browser, so it can't make up a book or a page.
