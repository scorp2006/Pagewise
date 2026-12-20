"""Build data/openstax.js, the section-level index the page searches.

Inputs (both official and public):
  <src>/repos/osbooks-*   OpenStax book sources from https://github.com/openstax
                          (text only: collections/, modules/, META-INF/)
  <src>/sm/*.xml          each book's sitemap from https://openstax.org/rex/sitemaps/

For every section we keep its title, link, key terms, subheadings, learning
goals and a few distinctive words. The book text itself is not copied.

Run:  python scripts/build_openstax.py <src>
"""
import collections
import datetime
import glob
import json
import math
import os
import re
import sys
import unicodedata
import urllib.parse
import xml.etree.ElementTree as ET

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "openstax.js")
EXTRA_WORDS = 16

local = lambda el: el.tag.rsplit("}", 1)[-1] if isinstance(el.tag, str) else ""
squash = lambda t: re.sub(r"\s+", " ", t or "").strip()


def key(text):
    """Letters and digits only, accents removed, so titles and URL slugs compare equal."""
    text = text.translate(str.maketrans("łŁøØ", "lLoO"))
    text = unicodedata.normalize("NFKD", text)
    text = text.lower().replace("\u043e", "o")  # a Cyrillic "o" hides in some titles
    return re.sub(r"[^a-z0-9]", "", text)


def text_of(el):
    return squash("".join(el.itertext())) if el is not None else ""


def child(el, name):
    return next((c for c in el if local(c) == name), None)


def uniq(items, limit):
    seen, out = set(), []
    for i in items:
        if i and i.lower() not in seen:
            seen.add(i.lower())
            out.append(i)
    return out[:limit]


# Books on the website whose sources are not on GitHub. Titles come from the page addresses.
WEB_ONLY = {
    "introduction-computer-science": "Introduction to Computer Science",
    "clinical-nursing-skills": "Clinical Nursing Skills",
    "fundamentals-nursing": "Fundamentals of Nursing",
    "medical-surgical-nursing": "Medical-Surgical Nursing",
    "maternal-newborn-nursing": "Maternal-Newborn Nursing",
    "psychiatric-mental-health": "Psychiatric-Mental Health Nursing",
}


def web_only(slug, title, cache):
    """Chapters and section titles read from a book's sitemap."""
    path = os.path.join(SRC, "sm", slug + ".xml")
    chapters = {}
    for url in re.findall(r"<loc>(.*?)</loc>", open(path, encoding="utf-8").read()):
        page = url.rsplit("/pages/", 1)[-1]
        ch = re.match(r"(\d+)-", page)
        if not ch:
            continue
        n = int(ch.group(1))
        c = chapters.setdefault(n, [n, f"Chapter {n}", {}, []])
        m = re.match(r"(\d+)-(\d+)-(.+)", page)
        if m:
            mid = f"{slug}.{m.group(1)}.{m.group(2)}"
            small = {"a", "an", "and", "as", "for", "in", "of", "on", "or", "the", "to", "with", "by"}
            words = [w if i and w in small else w[:1].upper() + w[1:] for i, w in enumerate(m.group(3).split("-"))]
            cache[mid] = {"title": " ".join(words), "goals": [], "terms": [], "heads": [], "words": [], "intro": False}
            c[3].append({"id": mid, "num": f"{m.group(1)}.{m.group(2)}", "page": page})
        else:
            for label, pat in (("sum", r"summary"), ("key", r"key-terms"), ("ex", r"(review|check-your).*questions|problem-set")):
                if re.search(pat, page):
                    c[2].setdefault(label, page)
    return {"t": title, "slug": slug, "l": "en", "lic": "see book", "c": [{"n": c[0], "t": c[1], "x": c[2], "s": c[3]} for _, c in sorted(chapters.items()) if c[3]]}


SKIP_BODY = {"exercise", "metadata", "glossary", "title", "math", "note"}


def body_words(el, out):
    if local(el) in SKIP_BODY:
        return
    if el.text:
        out.append(el.text)
    for c in el:
        body_words(c, out)
        if c.tail:
            out.append(c.tail)


def module(path):
    root = ET.parse(path).getroot()
    meta, content, glossary = child(root, "metadata"), child(root, "content"), child(root, "glossary")
    abstract = child(meta, "abstract") if meta is not None else None
    goals = [text_of(i) for i in abstract.iter() if local(i) == "item"] if abstract is not None else []
    terms, heads, inline, words = [], [], [], []
    if glossary is not None:
        for d in glossary:
            t = child(d, "term") if local(d) == "definition" else None
            terms.append(text_of(t))
    if content is not None:
        for s in content.iter():
            if local(s) == "section" and not re.search(r"exercise|problem|question|summary|practice|homework|review", s.get("class") or "", re.I):
                t = child(s, "title")
                heads.append(text_of(t))
            elif local(s) == "term":
                inline.append(text_of(s))
        body_words(content, words)
    boiler = re.compile(r"^(learning (objectives|outcomes)|summary|key (concepts|terms|equations)|conceptual questions|problems|glossary|chapter review|"
                        r"homework|practice|references|review|exercises?|footnotes|section summary|resumen|objetivos.*|ejercicios.*|.*questions)$", re.I)
    return {
        "title": text_of(child(root, "title")),
        "goals": uniq([g for g in goals if 8 < len(g) < 220], 5),
        "terms": uniq([t for t in terms + inline if 2 <= len(t) <= 60], 30),
        "heads": uniq([h for h in heads if 2 < len(h) < 90 and not boiler.match(h)], 10),
        "words": re.findall(r"[^\W\d_]{4,}", " ".join(words).lower()),
        "intro": "introduction" in (root.get("class") or ""),
    }


def sitemap(slug):
    path = next((p for p in (os.path.join(SRC, "sm", n + ".xml") for n in (slug, urllib.parse.quote(slug))) if os.path.exists(p)), None)
    if path is None:
        return None
    pages = collections.defaultdict(list)
    for url in re.findall(r"<loc>(.*?)</loc>", open(path, encoding="utf-8").read()):
        page = url.rsplit("/pages/", 1)[-1]
        m = re.match(r"((?:\d+-)*)(.*)", urllib.parse.unquote(page))
        pages[key(m.group(2))].append((m.group(1).strip("-"), page))
        pages[key(urllib.parse.unquote(page))].append((m.group(1).strip("-"), page))
    return pages


def main():
    cache, repos, books, missing, unlinked = {}, {}, [], [], []
    for col in sorted(glob.glob(os.path.join(SRC, "repos", "*", "collections", "*.collection.xml"))):
        repo = os.path.dirname(os.path.dirname(col))
        repos.setdefault(repo, len(repos))
        root = ET.parse(col).getroot()
        meta, content = child(root, "metadata"), child(root, "content")
        m = {local(c): c for c in meta}
        slug, book_title = text_of(m["slug"]), text_of(m["title"])
        pages = sitemap(slug)
        if pages is None and sitemap(re.sub(r"-\d+e$", "", slug)):
            # The newer edition is not on the website yet: link the one that is.
            slug, book_title = re.sub(r"-\d+e$", "", slug), re.sub(r"\s+\d+e$", "", book_title)
            pages = sitemap(slug)
        if pages is None:
            missing.append(slug)
            continue
        chapters = []

        def walk(node, unit=""):
            for sub in node:
                if local(sub) != "subcollection":
                    continue
                title, inner = text_of(child(sub, "title")), child(sub, "content")
                if any(local(x) == "subcollection" for x in inner):
                    walk(inner)
                else:
                    chapters.append((title, [x.get("document") for x in inner if local(x) == "module"]))

        walk(content)
        out = []
        for n, (title, mods) in enumerate(chapters, 1):
            secs = []
            for doc in mods:
                # Document ids repeat between repositories, so prefix them.
                mid = f"{repos[repo]}.{doc[1:].lstrip('0')}"
                if mid not in cache:
                    cache[mid] = module(os.path.join(repo, "modules", doc, "index.cnxml"))
                d = cache[mid]
                hits = pages.get(key(d["title"]), [])
                hit = next((h for h in hits if h[0].split("-")[0] == str(n)), None) or (hits[0] if len(hits) == 1 else None)
                if hit is None and d["intro"]:
                    hit = next((h for k in ("introduction", "introduccion", "wprowadzenie") for h in pages.get(k, []) if h[0] == str(n)), None)
                if hit is None:
                    unlinked.append((slug, n, d["title"]))
                    continue
                secs.append({"id": mid, "num": hit[0].replace("-", ".") if "-" in hit[0] else "", "page": hit[1]})
            if secs:
                extra = {}
                for label, names in (("sum", ("keyconceptsandsummary", "chapterreview", "summary", "keyconcepts", "sectionsummary", "chaptersummary", "resumendelcapitulo", "resumen")),
                                     ("key", ("keyterms", "terminosclave", "kluczowepojecia")),
                                     ("ex", ("reviewquestions", "exercises", "practice", "homework", "problems", "practicetest", "reviewexercises", "conceptualquestions", "ejerciciosderepaso", "problemas"))):
                    for k in names:
                        h = next((h for h in pages.get(k, []) if h[0] == str(n)), None)
                        if h:
                            extra[label] = h[1]
                            break
                out.append({"n": n, "t": title, "x": extra, "s": secs})
        lic = m["license"].get("url", "") if "license" in m else ""
        if not out:
            missing.append(slug)
            continue
        books.append({"t": book_title, "slug": slug, "l": text_of(m["language"]), "lic": "CC BY-NC-SA 4.0" if "nc-sa" in lic else "CC BY 4.0", "c": out})

    books += [web_only(slug, title, cache) for slug, title in WEB_ONLY.items()]

    # A few distinctive body words per section (tf-idf within one language).
    lang_of = {s["id"]: b["l"] for b in books for c in b["c"] for s in c["s"]}
    df, n_docs = collections.defaultdict(collections.Counter), collections.Counter()
    for mid, lang in lang_of.items():
        df[lang].update(set(cache[mid]["words"]))
        n_docs[lang] += 1
    mods = {}
    for mid, lang in lang_of.items():
        d = cache[mid]
        have = {w[:5] for t in [d["title"], *d["terms"], *d["heads"]] for w in re.findall(r"[^\W\d_]{4,}", t.lower())}
        tf = collections.Counter(d["words"])
        scored = sorted(((c ** 0.5 * math.log(n_docs[lang] / df[lang][w]), w) for w, c in tf.items() if c >= 3 and 2 <= df[lang][w] < n_docs[lang] * 0.12), reverse=True)
        extra, used = [], set()
        for _, w in scored:
            if w[:5] in have or w[:5] in used:
                continue
            used.add(w[:5])
            extra.append(w)
            if len(extra) == EXTRA_WORDS:
                break
        mods[mid] = [d["title"], d["terms"], d["heads"], d["goals"], extra, 1 if d["intro"] else 0]

    data = {"built": datetime.date.today().isoformat(), "mods": mods,
            "books": [{**b, "c": [[c["n"], c["t"], c["x"], [[s["id"], s["num"], s["page"]] for s in c["s"]]] for c in b["c"]]} for b in books]}
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("// Titles, key terms and learning goals from OpenStax (openstax.org), CC BY / CC BY-NC-SA 4.0. Built by scripts/build_openstax.py\n")
        f.write("globalThis.OPENSTAX=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(f"{len(books)} books, {len(mods)} sections, {len(unlinked)} without a page link, {os.path.getsize(OUT) // 1024} KB")
    print("no link found:", [u for u in unlinked if not u[2].startswith("Connection for AP")])
    print("no sitemap:", missing)
    print("languages:", collections.Counter(b["l"] for b in books))


if __name__ == "__main__":
    main()
