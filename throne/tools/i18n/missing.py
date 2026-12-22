#!/usr/bin/env python3
"""_t ile sarılı olup İngilizce katalogda karşılığı olmayan metinleri listeler. usage: missing.py <js_dir> [out.tsv]"""
import os, re, sys, json, ast
here = os.path.dirname(os.path.abspath(__file__))
src_w = open(os.path.join(here, "wrap.py"), encoding="utf-8").read().replace("\nmain()", "\n")
DIR = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None
sys.argv = [sys.argv[0], DIR, "/dev/null"]
g = {"__name__": "wrapmod"}; exec(src_w, g)
EN = {}
for f in sorted(os.listdir(here)):
    if f.startswith("en_") and f.endswith(".json"): EN.update(json.load(open(os.path.join(here, f), encoding="utf-8")))
def tkey(body):
    parts, cur, k = [], "", 0
    while k < len(body):
        if body[k] == "\\": cur += body[k:k + 2]; k += 2; continue
        if body[k:k + 2] == "${":
            parts.append(cur); cur = ""; d = 1; k += 2
            while d:
                c = body[k]
                if c in "`\"'":
                    m = k + 1
                    while body[m] != c: m += 2 if body[m] == "\\" else 1
                    k = m + 1; continue
                if c == "{": d += 1
                elif c == "}": d -= 1
                k += 1
            continue
        cur += body[k]; k += 1
    parts.append(cur)
    return g["cook_template_key"]("{}".join(parts))
rows = []; seen = set()
for f in sorted(os.listdir(DIR)):
    if not f.endswith(".js") or f in g["SKIP_FILES"]: continue
    src = open(os.path.join(DIR, f), encoding="utf-8").read()
    for kind, s, e in g["scan"](src):
        before = src[max(0, s - 10):s]
        if kind == "q":
            if not re.search(r"_t\(\s*$", before): continue
            try: key = ast.literal_eval(src[s:e])
            except Exception: continue
        else:
            if not re.search(r"_t\s*$", before): continue
            key = tkey(src[s + 1:e - 1])
        kid = g["key_id"](key)
        if kid in EN or kid in seen: continue
        seen.add(kid)
        if not re.search(r"[A-Za-zÇĞİÖŞÜçğıöşü]{2}", key.replace("{}", " ")) or re.fullmatch(r"[IVX]+", key): continue   # _t içindeki her söz çevrilir, tek kelime de olsa
        if re.search(r"px|serif", key) and len(key) < 60: continue
        rows.append((kid, f, key))
for r in rows: print(r[0], r[1], repr(r[2])[:140])
if OUT:
    with open(OUT, "w", encoding="utf-8") as fh:
        for kid, f, key in rows: fh.write(kid + "\t" + f + "\t" + key.replace("\n", "\\n") + "\n")
print(len(rows), "missing", file=sys.stderr)
