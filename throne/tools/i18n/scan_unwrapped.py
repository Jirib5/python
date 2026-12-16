#!/usr/bin/env python3
"""Sarılmamış (_t olmadan) kalan görünür Türkçe metinleri listeler. usage: scan_unwrapped.py <js_dir>"""
import os, re, sys
src_w = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "wrap.py"), encoding="utf-8").read()
src_w = src_w.replace("\nmain()", "\n")
sys.argv = [sys.argv[0], sys.argv[1], "/dev/null"]
g = {"__name__": "wrapmod"}; exec(src_w, g)
DIR = sys.argv[1]
for f in sorted(os.listdir(DIR)):
    if not f.endswith(".js") or f in g["SKIP_FILES"]: continue
    src = open(os.path.join(DIR, f), encoding="utf-8").read()
    skip = []
    if f == "lang.js":
        a = src.index("const L = {"); skip.append((a, src.index("\n};", a)))
    for kind, s, e in g["scan"](src):
        if any(a <= s < b for a, b in skip): continue
        body = src[s + 1:e - 1]
        attrs = " ".join(re.findall(r'(?:title|aria-label|placeholder|alt)="([^"$]*)"', body))
        if not g["natural"](body) and not g["natural"](attrs): continue
        before = src[max(0, s - 60):s]
        if g["CODE_BEFORE"].search(before): continue
        if re.match(r"\s*:", src[e:e + 3]) and not re.search(r"\?\s*$", before) and re.search(r"[{,]\s*$", before): continue
        if kind == "t" and g["is_tagged"](src, s): continue
        if kind == "q" and re.search(r"_t\(\s*$", before): continue
        if kind == "t":
            # only report if static text (outside ${}) is natural
            stat = re.sub(r"\$\{[^`]*?\}", " ", body)
            if not g["natural"](stat) and not g["natural"](attrs): continue
        line = src.count("\n", 0, s) + 1
        print(f"{f}:{line}: {body[:110]!r}")
