#!/usr/bin/env python3
"""Türkçe bir metni kaynakta yenisiyle değiştirir, İngilizcesini yeni anahtarla yazar.
usage: simplify.py <edits.json> <en_NN.json>
edits.json: [{"id": eski_anahtar, "tr": yeni_türkçe, "en": yeni_ingilizce}]  (şablonlarda {} yer tutucuları aynı sayıda ve sırada)"""
import os, re, sys, json, glob, ast
here = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(here, "..", "..", "www", "js")
src_w = open(os.path.join(here, "wrap.py"), encoding="utf-8").read().replace("\nmain()", "\n")
EDITS, ENF = sys.argv[1], sys.argv[2]
sys.argv = [sys.argv[0], JS, "/dev/null"]
g = {"__name__": "w"}; exec(src_w, g)
enp = os.path.join(here, ENF)
en = json.load(open(enp, encoding="utf-8")) if os.path.exists(enp) else {}
def tparts(body):
    """static parts and ${...} expressions of a template body"""
    parts, exprs, cur, k = [], [], "", 0
    while k < len(body):
        if body[k] == "\\": cur += body[k:k + 2]; k += 2; continue
        if body[k:k + 2] == "${":
            parts.append(cur); cur = ""; d = 1; s = k; k += 2
            while d:
                c = body[k]
                if c in "`\"'":
                    m = k + 1
                    while body[m] != c: m += 2 if body[m] == "\\" else 1
                    k = m + 1; continue
                if c == "{": d += 1
                elif c == "}": d -= 1
                k += 1
            exprs.append(body[s:k]); continue
        cur += body[k]; k += 1
    parts.append(cur); return parts, exprs
# eski anahtar -> (dosya, türkçe metin): kaynaktaki _t(...) metinlerinden o an çıkarılır
old = {}
for f in sorted(glob.glob(os.path.join(JS, "*.js"))):
    fn = os.path.basename(f)[:-3]
    if fn + ".js" in g["SKIP_FILES"]: continue
    src = open(f, encoding="utf-8").read()
    for kind, a, b in g["scan"](src):
        before = src[max(0, a - 10):a]
        if kind == "q":
            if not re.search(r"_t\(\s*$", before): continue
            try: t = ast.literal_eval(src[a:b])
            except Exception: continue
        else:
            if not re.search(r"_t\s*$", before): continue
            t = g["cook_template_key"]("{}".join(tparts(src[a + 1:b - 1])[0]))
        old.setdefault(g["key_id"](t), (fn, t))
ok = 0
for e in json.load(open(EDITS, encoding="utf-8")):
    fn, t_old = old[e["id"]] if e["id"] in old else (e.get("file"), e.get("old"))
    p = os.path.join(JS, fn + ".js"); s = open(p, encoding="utf-8").read()
    q = '_t("' + json.dumps(t_old, ensure_ascii=False)[1:-1] + '")'
    if q in s:
        s = s.replace(q, '_t("' + json.dumps(e["tr"], ensure_ascii=False)[1:-1] + '")')
    else:
        done = False
        for kind, a, b in g["scan"](s):
            if kind != "t" or not re.search(r"_t\s*$", s[max(0, a - 5):a]): continue
            body = s[a + 1:b - 1]; parts, exprs = tparts(body)
            if g["cook_template_key"]("{}".join(parts)) != t_old: continue
            new = e["tr"].split("{}")
            if len(new) != len(parts): print("PLACEHOLDER MISMATCH", e["id"]); break
            esc = lambda x: x.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${").replace("\n", "\\n")
            nb = "".join(esc(new[i]) + (exprs[i] if i < len(exprs) else "") for i in range(len(new)))
            s = s[:a + 1] + nb + s[b - 1:]; done = True; break
        if not done: print("NOT FOUND", e["id"], fn); continue
    open(p, "w", encoding="utf-8").write(s)
    en[g["key_id"](e["tr"])] = e["en"]; ok += 1
json.dump(en, open(enp, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("applied", ok)
