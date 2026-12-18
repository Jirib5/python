#!/usr/bin/env python3
"""Türkçe→İngilizce çiftlerini bir en_NN.json dosyasına ekler. usage: add.py en_NN.json < pairs.tsv  (her satır: türkçe<TAB>english, \\n kaçışlı)"""
import sys, json, os
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, "wrap.py"), encoding="utf-8").read()
ns = {}; exec(src[src.index("def fnv"):src.index("def natural")], ns)
p = os.path.join(here, sys.argv[1])
d = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
n = 0
for line in sys.stdin.read().split("\n"):
    if "\t" not in line: continue
    tr, en = line.split("\t", 1)
    tr = tr.replace("\\n", "\n"); en = en.replace("\\n", "\n")
    d[ns["key_id"](tr)] = en; n += 1
json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("added", n, "->", len(d))
