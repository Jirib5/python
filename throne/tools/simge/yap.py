#!/usr/bin/env python3
"""Emoji yerine oyunun kendi simgeleri: cizim.py'deki 24x24 çizgi resimleri küçük bir yazı tipine çevirir (www/simge.woff2) ve
kod listesini style.css'teki @font-face'e yazar.
Kullanım:  pip install fonttools brotli picosvg skia-pathops ;  python3 tools/simge/yap.py
Yazı tipi yalnız listedeki kodlara uygulanır (unicode-range); metindeki emoji her telefonda aynı altın çizgili simge olur.
Yeni bir emoji kullanıldıysa bu betik "ÇİZİMİ YOK" diye haber verir; cizim.py'ye bir satır eklenir."""
import glob, io, os, re, sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
from picosvg.svg_types import SVGPath, SVGCircle
from picosvg import svg_pathops as sp
from cizim import CIZIM, DAR
KOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "www")
CIZGI, BOY, EN, DAR_BOY, DAR_EN = 1.65, 1120, 1240, 980, 960                     # çizgi kalınlığı (24'lük kutuda), simge boyu ve genişliği (binde em)
src = io.open(KOK + "/js/simge.js", encoding="utf8").read()
Y = {m[1]: m[2] for m in re.finditer(r"^  ([a-z]+): '(.*)',$", src, re.M)}
def yollar(s):                                        # -> [("s"|"f", komutlar)]
    if s.startswith("="):
        out = []
        for m in re.finditer(r'<path d="([^"]+)"|<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"', Y[s[1:]]):
            out.append(("s", SVGPath(d=m[1])) if m[1] else ("s", SVGCircle(cx=float(m[2]), cy=float(m[3]), r=float(m[4])).as_path()))
        return out
    out = []
    for p in s.split(";"):
        k, v = p[0], p[1:].strip()
        if k in "cd": x, y, r = map(float, v.split(",")); out.append(("s" if k == "c" else "f", SVGCircle(cx=x, cy=y, r=r).as_path()))
        else: out.append(("s" if k == "p" else "f", SVGPath(d=v)))
    return out
def govde(s):                                         # bütün parçaların birleşik dış çizgisi
    P = []
    for k, y in yollar(s):
        c = tuple(y.explicit_lines().expand_shorthand(inplace=False).absolute().arcs_to_cubics().as_cmd_seq())
        if k == "s": P.append(tuple(sp.stroke(c, "round", "round", CIZGI, 4, .02)))
        else: P += [c, tuple(sp.stroke(c, "round", "round", .7, 4, .02))]
    return tuple(sp.union(P, ["nonzero"] * len(P)))
def harf(cmds, dar=False):                            # dar: yazı işareti, bir harf kadar yer kaplar
    en, boy = (DAR_EN, DAR_BOY) if dar else (EN, BOY)
    pen = T2CharStringPen(en, None); q = boy / 24; X = lambda x: (en - boy) / 2 + x * q; Y_ = lambda y: 350 + boy / 2 - y * q; acik = False
    for k, a in cmds:
        p = [(X(a[i]), Y_(a[i + 1])) for i in range(0, len(a), 2)]
        if k == "M":
            if acik: pen.closePath()
            pen.moveTo(p[0]); acik = True
        elif k == "L": pen.lineTo(p[0])
        elif k == "Q": son0 = son; pen.curveTo(tuple(son0[i] + (p[0][i] - son0[i]) * 2 / 3 for i in (0, 1)), tuple(p[1][i] + (p[0][i] - p[1][i]) * 2 / 3 for i in (0, 1)), p[1])
        elif k == "C": pen.curveTo(*p)
        elif k == "Z": pen.closePath(); acik = False
        else: raise SystemExit("bilinmeyen komut " + k)
        if p: son = p[-1]
    if acik: pen.closePath()
    return pen.getCharString()
ad = lambda k: "u%04X" % ord(k) if len(k) == 1 else k
G, C = {}, {}
for k, s in CIZIM.items():
    G[ad(k)] = harf(govde(s), k in DAR)
    if len(k) == 1: C[ord(k)] = ad(k)
bos = T2CharStringPen(0, None).getCharString(); sira = [".notdef", "uni200D", "uniFE0F"] + sorted(G)
C.update({0x200D: "uni200D", 0xFE0F: "uniFE0F"}); G.update({".notdef": bos, "uni200D": T2CharStringPen(0, None).getCharString(), "uniFE0F": T2CharStringPen(0, None).getCharString()})
fb = FontBuilder(1000, isTTF=False); fb.setupGlyphOrder(sira); fb.setupCharacterMap(C); fb.setupCFF("EmpeiraSimge", {"FullName": "Empeira Simge"}, G, {})
fb.setupHorizontalMetrics({g: (0 if g in (".notdef", "uni200D", "uniFE0F") else DAR_EN if g in {ad(k) for k in DAR} else EN, 0) for g in sira}); fb.setupHorizontalHeader(ascent=900, descent=-250)
fb.setupNameTable({"familyName": "Empeira Simge", "styleName": "Regular"}); fb.setupOS2(sTypoAscender=900, sTypoDescender=-250, usWinAscent=950, usWinDescent=300); fb.setupPost()
uvs = CmapSubtable.newSubtable(14); uvs.platformID, uvs.platEncID, uvs.language, uvs.cmap = 0, 5, 0, {}; uvs.uvsDict = {0xFE0F: [(c, None) for c in sorted(C) if c not in (0x200D, 0xFE0F)]}; fb.font["cmap"].tables.append(uvs)
addOpenTypeFeaturesFromString(fb.font, "feature ccmp { sub u1F3F4 uni200D u2620 by korsan; sub u1F3F4 uni200D u2620 uniFE0F by korsan; } ccmp;")
fb.font.flavor = "woff2"; cikti = io.BytesIO(); fb.save(cikti); veri = cikti.getvalue()
K = sorted(c for c in C); ar, i = [], 0
while i < len(K):
    j = i
    while j + 1 < len(K) and K[j + 1] == K[j] + 1: j += 1
    ar.append("U+%X" % K[i] if i == j else "U+%X-%X" % (K[i], K[j])); i = j + 1
io.open(KOK + "/simge.woff2", "wb").write(veri)
yuz = '@font-face { font-family: "Empeira Simge"; font-weight: 100 900; font-display: block; src: url("simge.woff2") format("woff2"); unicode-range: ' + ", ".join(ar) + "; }"
css = io.open(KOK + "/style.css", encoding="utf8").read(); css, n = re.subn(r"/\* simge>> .*?/\* <<simge \*/", lambda m: "/* simge>> tools/simge/yap.py yazar; elle değiştirme */\n" + yuz + "\n/* <<simge */", css, flags=re.S)
if n != 1: raise SystemExit("style.css içinde simge>> … <<simge yeri yok")
io.open(KOK + "/style.css", "w", encoding="utf8").write(css)
print(len(CIZIM), "simge,", len(veri), "bayt")
# metinlerde olup çizimi olmayan emoji
eksik = {}
for f in glob.glob(KOK + "/js/*.js") + glob.glob(KOK + "/js/i18n/*.js") + [KOK + "/index.html", KOK + "/style.css", KOK + "/oyunlar.css"]:
    for l in io.open(f, encoding="utf8"):
        for m in re.findall("[\U0001F000-\U0001FAFF\u23E9-\u23FA\u2600-\u26FF\u2702-\u27BF\u2B00-\u2B55]", re.sub(r"(^|\s)//.*$", "", l)):
            if ord(m) not in C and m not in "✪♜♞♝♚◆◇⚐⚘❧☙" and m not in "♔♕♖♗♘♙": eksik.setdefault(m, set()).add(os.path.basename(f))
for k, v in eksik.items(): print("ÇİZİMİ YOK", k, "U+%X" % ord(k), sorted(v)[:4])
sys.exit(1 if eksik else 0)
