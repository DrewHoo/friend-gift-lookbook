#!/usr/bin/env python3
"""Inline data.js + copy.json into template.html -> index.html (one self-contained page)."""
import html, json, pathlib

root = pathlib.Path(__file__).parent
tpl = (root / "template.html").read_text()
data = (root / "data.js").read_text()
copy = json.loads((root / "copy.json").read_text())
# only ship the notes for cards that are on the page (copy.json keeps the struck ones)
import re
live = set(re.findall(r'"id": "([^"]+)"', data))
copy["notes"] = {k: v for k, v in copy["notes"].items() if k in live}
copy["sections"] = {k: v for k, v in copy["sections"].items() if '"sec": "%s"' % k in data}

out = tpl.replace("/*DATA*/", data).replace("/*COPY*/", json.dumps(copy, ensure_ascii=False))
for key in ("title", "meta_description"):
    out = out.replace("{{" + key + "}}", html.escape(copy[key], quote=True))
(root / "index.html").write_text(out)
print("wrote index.html", len(out), "bytes")
