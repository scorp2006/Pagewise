"""Build data/otl.js, the list of whole free textbooks, from the Open Textbook Library.

The library publishes its catalogue as JSON under CC BY 4.0, and its robots.txt asks for
120 seconds between requests. This script waits that long, so a full refresh of about
207 pages takes roughly 7 hours. Run it overnight, and only when you need newer data.

Run:  python scripts/build_otl.py
"""
import datetime
import html
import json
import os
import re
import time
import urllib.request

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "otl.js")
API = "https://open.umn.edu/opentextbooks/textbooks.json?page="
LANG = {"eng": "en", "spa": "es", "pol": "pl"}


def clean(text):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", text or ""))).strip()


def get(page):
    with urllib.request.urlopen(API + str(page), timeout=90) as r:
        return json.load(r)


page, pages, rows = 1, 1, {}
while page <= pages:
    data = get(page)
    pages = data["links"]["total_pages"]
    for b in data["data"]:
        n = b.get("textbook_reviews_count") or 0
        rows[b["id"]] = [clean(b["title"]), b["url"].rsplit("/", 1)[-1], [s["name"] for s in b.get("subjects") or []], clean(b.get("description"))[:420],
                         LANG.get(b.get("language"), b.get("language") or ""), b.get("copyright_year"), b.get("license") or "", float(b.get("rating") or 0) if n else 0, n]
    print(f"page {page} of {pages}")
    page += 1
    if page <= pages:
        time.sleep(120)

with open(OUT, "w", encoding="utf-8") as f:
    f.write("// Book list from the Open Textbook Library (open.umn.edu/opentextbooks), CC BY 4.0. Built by scripts/build_otl.py\n")
    f.write("globalThis.OTL=" + json.dumps({"built": datetime.date.today().isoformat(), "books": list(rows.values())}, ensure_ascii=False, separators=(",", ":")) + ";\n")
