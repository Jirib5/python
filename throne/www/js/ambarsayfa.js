// Ambar sayfası (1.95, resmi 2.71): iskeledeki devlet ambarı. Çuvalı fakire ya da tüccara, keseyi gemiye sürüklersin; mevsim, tarla ve ekmek sırası canlı görünür.
// Kurallar mevsim.js'te, resim ambarart.js'te; burada insanlar, sürükleme ve sayfa var.
import { ipucuEl } from "./el.js";
import { deveCiz } from "./deve.js";
import { serce } from "./hayvanart.js";
import { yagis, pencereden } from "./sahnehava.js";
import { isik } from "./mimari.js";
import { W, H, B, ambarArka, gokCanli, ekinCanli, denizAmbar, zahire, levha, cuvalCiz, kese, ekmek, canak, kile, sehpa } from "./ambarart.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx, incomeBase } from "./realm.js";
import { scaledCost, goldScale } from "./court.js";
import { ensureMev, ambarCap, seasonOf, ihtiyac, HASAT } from "./mevsim.js";
import { person, bubble } from "./life.js";
import { drawTalker } from "./talker.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik, has, yumusak } from "./canli.js";

const TAU = Math.PI * 2;
const U = { m: null, el: null, at: {}, soz: null, kus: -9e9, ogr: 0 };
const KOY = { full: true, age: 48, skin: "#b9805a", robe: "#6a5038", trim: "#8a7050", inner: "#d8c8a8", hat: "takke", cap: "#5a4030", mustache: true, beard: "#4a3a2a", beardLen: 0.5, plume: null };

// ---------- küçük çizim araçları (resmin kendisi ambarart.js'te)
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const boyu = (y, met = 1.8) => B.boy(y, met);   // ayağı y'de basan kişinin resimdeki boyu
// ekmek bekleyenler: elde ağaç çanak; ekmek gelince öpüp başına koyar
const SIRA = [{ robe: "#6a5a4a", hat: "yasmak", veil: "#e6dcc8", kilik: "ferace", ustRenk: "#5b4a3e", sash: "#a89878", beard: null }, { robe: "#7a5a3a", hat: "takke", beard: "#c8c0b0", beardLen: 0.9, kilik: "aba", met: 1.68 }, { robe: "#5a6a52", hat: "sarik", beard: "#3a2414", kilik: "yelek" }, { robe: "#8a5a4a", hat: "yasmak", veil: "#d8c4b0", kilik: "ferace", ustRenk: "#7a4a44", beard: null }];
// ön yığındaki çuvallar: ortadaki sürüklenir
const YIGIN = [[-31, -7, 34], [-14, -17, 32], [19, -17, 32], [-48, -15, 33], [-33, -25, 30]];
const DURAK = { fakir: [44, 238, 56], tuccar: [346, 250, 54], gemi: [332, 160, 52] };
const YER = { cuval: [184, 284], kese: [246, 280] };
const ada = (g, k) => { const M = ensureMev(g); return k === "cuval" ? M.ambar >= 2 : seasonOf(g.m).id !== "kis"; };
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };

export function ambarCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), M = ensureMev(g), s = seasonOf(g.m).id, kot = g.m >= 2 && g.m <= 7 ? M.kot : 0; if (azHareket()) t = 1.7;
  const o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o, gec = k => (now - (U.at[k] || -9e9)) / 1000; U.m = { s: o, ox, oy, g, ac, kus: [] }; c.save(); c.translate(ox, oy); c.scale(o, o);
  ambarArka(c, s, kot, M.lvl, g.m, M.hasat); gokCanli(c, t, s, kot); ekinCanli(c, t, s, kot, g.m, M.lvl); const gm = gec("misir"); denizAmbar(c, t, s, gm < 9 ? cik(k01(gm / 2.4)) : 1, gm < 2.4);
  // buğday yığını ve kaç aylık zahire olduğunu söyleyen levha
  const hed = clamp(M.ambar / ambarCap(M), 0, 1); U.sev = U.sev == null || U.gg !== g ? hed : U.sev + (hed - U.sev) * 0.05; U.gg = g; const dol = Math.min(gm - 2.4, gec("harman")); zahire(c, t, U.sev, dol > 0 && dol < 5 ? dol : -1, hed < 0.12);
  const ay = Math.floor(M.ambar / ihtiyac(g)), az = M.ambar < 4; levha(c, 184, 75, ay ? _t`${ay} ay yeter` : _t("Ambar boş!"), az);
  // hamal: gözden çuvalı doldurur, sırtlar, fırına götürür, boş döner
  if (hed > 0.04) { const v = t % 17, y = 224, S = boyu(y, 1.74), L = { t, seed: 11, kal: 1, robe: "#8a6a42", hat: "takke", hatColor: "#c9b48e", kilik: "yelek", beard: null, biyik: "#3a2616", sash: "#8a2a30" }; if (v < 6.4) person(c, 168 - v * 32, y, S, { ...L, act: "carry", yuk: "cuval", dir: -1 }); else if (v < 12.4) person(c, -37 + (v - 6.4) * 34.2, y, S, { ...L, act: "walk", dir: 1 }); else { cuvalCiz(c, 184, y + 1, 21, 0, 1); person(c, 168, y, S, { ...L, act: "bend", dir: 1 }); } }
  // serçeler: dökülen taneyi gagalar, dokununca kaçar
  const kc = (now - U.kus) / 1000; if (kc < 1.8) for (let i = 0; i < 5; i++) { const d = i % 2 ? 1 : -1; serce(c, U.kx + (i - 2) * 9 + d * kc * (50 + i * 16), U.ky - kc * (86 + i * 17) + kc * kc * 8, 0.62, t + i, { uc: 1, dir: d }); } else if (kc > 12 && hed > 0.05) for (let i = 0; i < 5; i++) { const v = t * 0.42 + i * 0.37, q = Math.floor(v), f = v - q, hop = k => 138 + i * 27 + has(k * 3 + i * 7) * 17, z = k01(f * 5), x = hop(q - 1) + (hop(q) - hop(q - 1)) * z, y = 235 + (i * 5) % 11 + (i % 2) * 4, d = hop(q) >= hop(q - 1) ? 1 : -1, gag = z >= 1 && Math.sin(t * 9 + i * 2) > 0.2; c.save(); c.translate(x, y - Math.sin(z * Math.PI) * 3.4); if (gag) c.rotate(0.42 * d); serce(c, 0, 0, 0.6, t, { dir: d }); c.restore(); if (i % 2) for (const e of [4, 7, 10]) oval(c, "#e2b858", x + e * d, y + 0.8 + (e % 3) * 0.6, 0.8, 0.45); U.m.kus.push([x, y - 4]); }
  // ekmek sırası: ambar boşaldıkça uzar
  const dg = gec("dagit"), tok = dg < 9, n = az ? 4 : 3; for (let i = n - 1; i >= 0; i--) { const x = 80 - i * 23, y = [262, 273, 261, 252][i], { met = 1.74, ...L } = SIRA[i], S = boyu(y, met), op = tok ? Math.pow(Math.max(0, Math.sin(t * 1.3 + i * 1.4)), 3) : 0, ey = tok ? 0.56 + op * 0.26 : 0.52; person(c, x, y, S, { act: "stand", t: t + i, seed: i * 3 + 1, dir: 1, kal: 1, yav: "am" + i, armTo: [0.095 - op * 0.03, -ey], backTo: [-0.005, -ey], ...L }); if (tok) ekmek(c, x + S * 0.045, y - S * (ey + 0.015), S * 0.075); else canak(c, x + S * 0.045, y - S * 0.535, S * 0.068); }
  if (dg < 1.5) for (let i = 0; i < 4; i++) { const u = k01(dg * 0.95 - i * 0.12); if (u > 0 && u < 1) ekmek(c, 176 + (84 - i * 23 - 176) * u, 250 - (250 - 222) * u - Math.sin(u * Math.PI) * 34, 5.6); }
  if (!tok && !U.soz && Math.sin(t * 0.6) > 0.2) { const y = 166 + Math.sin(t * 2) * 1.2, k = k01((Math.sin(t * 0.6) - 0.2) * 5); c.globalAlpha = k; for (const [x, q, r] of [[43, 0, 15], [31, 4, 10], [55, 4, 10], [43, 6, 12], [58, 18, 3.4], [64, 24, 2]]) oval(c, "rgba(255,250,236,.95)", x, y + q, r, r * 0.74); ekmek(c, 43, y + 2, 9); c.globalAlpha = 1; }
  // tüccar ve devesi: alınca deveyi yükleyip gider, sonra yeni kervan gelir
  const st = gec("sat"), gid = st < 3.4 ? k01(st / 3.4) : -1, gel = st >= 7 && st < 13 ? (st - 7) / 6 : -1; if (st >= 13 || st < 3.4 || gel >= 0) { const X = gid >= 0 ? 294 + gid * gid * 170 : gel >= 0 ? -70 + yumusak(gel) * 364 : 294, y = 247, S = boyu(y, 2.15), yur = gid >= 0 || gel >= 0; oval(c, "rgba(30,12,4,.25)", X, y, S * 0.5, S * 0.06); deveCiz(c, X, y, S, t, { walk: yur ? 1 : 0, dur: !yur, hiz: 4.6, load: gid >= 0 ? 1 : 0, bale: "#d8c08a", bale2: "#b98a50", cloth: "#a8323a", bell: true }); if (!yur) { c.strokeStyle = "#8a6a3e"; c.lineWidth = 1; c.beginPath(); c.moveTo(X + S * 0.74, y - S * 0.92); c.quadraticCurveTo(X + S * 0.7, y - S * 0.34, 357, 241); c.stroke(); } }
  person(c, 366, 288, boyu(288, 1.8), { act: "stand", t, dir: -1, seed: 5, kal: 1, yav: "amk", robe: "#2a6a5a", trim: "#e8c27a", inner: "#efe2c4", sash: "#a8323a", hat: "sarik", kilik: "cubbe", ustRenk: "#7a3a2a", beard: "#3a2414", armTo: [0.1, -0.49], backTo: [-0.035, -0.5] });
  // sürüklenecekler: yerdeki çuvallar, sandığın üstünde kese
  const E = U.el, sur = E && E.mov ? E.k : null, ns = clamp(Math.ceil(M.ambar / 3), M.ambar >= 2 ? 1 : 0, 6); for (let i = Math.min(5, ns - 1) - 1; i >= 0; i--) { const [a, b, S] = YIGIN[i]; cuvalCiz(c, YER.cuval[0] + a, YER.cuval[1] + b, S, 0, i === 0); }
  kile(c, 213, 280, 17); sehpa(c, 246, 281); for (const [k, L] of Object.entries(YER)) { if (sur === k || !ada(g, k)) continue; const p = 0.5 + 0.5 * Math.sin(t * 3); isik(c, L[0], L[1] - 15, 30, "255,226,140", 0.24 + p * 0.3); if (k === "cuval") cuvalCiz(c, L[0], L[1], 37); else kese(c, L[0], L[1], 24); }
  if (sur) { for (const k of sur === "cuval" ? ["fakir", "tuccar"] : ["gemi"]) { const [x, y, r] = DURAK[k], yk = Math.hypot(E.x - x, E.y - y) < r; c.strokeStyle = yk ? "#ffe48a" : "rgba(255,228,138,.6)"; c.lineWidth = yk ? 4 : 2.4; c.setLineDash([9, 7]); c.lineDashOffset = -t * 16; c.beginPath(); c.ellipse(x, y, r * 0.88, r * 0.8, 0, 0, TAU); c.stroke(); c.setLineDash([]); if (yk) isik(c, x, y, r, "255,228,138", 0.3); } if (sur === "cuval") cuvalCiz(c, E.x, E.y + 20, 42, Math.sin(t * 9) * 0.05); else kese(c, E.x, E.y + 14, 29, Math.sin(t * 9) * 0.06); }
  else if (!U.ogr && ada(g, "cuval")) { const u = (t * 0.4) % 1, x = 184 - cik(u) * 126, y = 268 - Math.sin(u * Math.PI) * 26; c.globalAlpha = Math.sin(u * Math.PI); ipucuEl(c, x, y); c.globalAlpha = 1; }
  if (s === "bahar" && kot < -0.5) yagis(c, W, H, t, "yagmur"); else pencereden(c, t, s === "kis" ? "kis" : s === "guz" ? "guz" : "", c => c.rect(0, 0, W, H), 0, 0, W, H, 60);
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, Z.x, Z.y, Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.am) { cv.dataset.am = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, k: Object.keys(YER).find(k => ada(U.m.g, k) && Math.hypot(x - YER[k][0], y - YER[k][1] + 12) < 25) }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 6) { E.mov = 1; U.ogr = 1; sound(E.k === "kese" ? "coin" : "wood"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e); if (!E.mov) return dokun(x, y); const d = (E.k === "cuval" ? ["fakir", "tuccar"] : ["gemi"]).find(k => Math.hypot(x - DURAK[k][0], y - DURAK[k][1]) < DURAK[k][2]); if (d) U.m.ac("am-ver", { fakir: "dagit", tuccar: "sat", gemi: "misir" }[d]); else sound("wood"); }); }
}
function dokun(x, y) {
  const { g, ac, kus } = U.m, M = ensureMev(g), now = performance.now();
  if (kus.some(([a, b]) => Math.hypot(a - x, b - y) < 20)) { U.kx = x; U.ky = y; U.kus = now; sound("page"); return ac("am-kus"); }
  if (x < 104 && y > 176) return de(92, 178, M.ambar < 4 ? _t("İki gündür ekmek yok…") : now - (U.at.dagit || -9e9) < 9000 ? _t("Allah padişahımıza ömür versin!") : _t("Bir çuval buğday, bir mahalle doyurur."));
  if (x > 280 && y > 206 || x > 262 && x < 354 && y > 178) return de(318, 186, M.fiyat > 1.4 ? _t("Buğday altın oldu, hünkârım. Satacaksan şimdi sat.") : _t("Fazlan varsa ben alırım, hünkârım."));
  if (x > 262 && y > 104 && y < 206) { sound("yel"); return seasonOf(g.m).id === "kis" ? de(300, 140, _t("Deniz buz tuttu. Baharı bekle.")) : de(300, 120, _t("Kesemi doldur, Mısır'ı getireyim!")); }
  if (x > 104 && x < 264 && y > 84 && y < 214) { U.at.harman = now - 3600; return sound("page"); }
  if (x < 104 && y > 120) return de(110, 130, tahmin(g));
  if (y > 214) sound(seasonOf(g.m).id === "kis" ? "page" : "step");
}

// ============================================================ sağ taraf
const tahmin = g => { const M = ensureMev(g), s = seasonOf(g.m).id; if (g.m >= 3 && g.m <= 6) return M.kot > 1.2 ? _t("Tarla çatladı. Bu yıl harman zayıf olacak.") : M.kot > 0.5 ? _t("Yağmur az düştü, padişahım. Ambarı sıkı tut.") : M.kot < -0.5 ? _t("Ekin diz boyu! Bereketli bir harman geliyor.") : _t("Ekin iyi. Ağustosta harman kalkar."); return s === "kis" ? _t("Kış uzun. Harman ağustosta; ambar o güne yetmeli.") : s === "bahar" ? _t("Tohumu attık. Gözümüz bulutta.") : M.hasat ? _t`Harman kalktı: bu yıl ${HASAT[M.hasat].t}.` : _t("Ambarı kıştan önce doldur, padişahım."); };
const YUZ = {};
function yuz(e) { if (YUZ[e]) return YUZ[e]; const c = document.createElement("canvas"); c.width = c.height = 112; const x = c.getContext("2d"), q = x.createRadialGradient(56, 42, 4, 56, 56, 72); q.addColorStop(0, "#d8b05a"); q.addColorStop(1, "#5a3a18"); x.fillStyle = q; x.fillRect(0, 0, 112, 112); drawTalker(x, 56, 63 + 196 * 0.605, 196, "sen", { t: 0.4, expr: e, look: KOY }); return (YUZ[e] = c.toDataURL()); }
const PARA = {};
function para(ayar) {   // ayarı düştükçe bakıra çalan akçe
  const k = Math.round(ayar / 5); if (PARA[k]) return PARA[k]; const c = document.createElement("canvas"); c.width = c.height = 112; const x = c.getContext("2d"), b = 1 - clamp((ayar - 40) / 60, 0, 1), m = (p, q) => Math.round(p + (q - p) * b), R = (l, d) => `rgb(${m(236, 214) * l},${m(238, 138) * l},${m(242, 84) * l})`;
  x.translate(56, 56); oval(x, R(0.45), 1, 3, 50); oval(x, R(0.92), 0, 0, 49); oval(x, R(0.72), 0, 0, 42); oval(x, R(0.86), 0, 0, 39); x.strokeStyle = R(0.45); x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); for (const d of [-15, 0, 15]) { x.moveTo(d - 6, 14); x.quadraticCurveTo(d - 8, -8, d, -24); } x.moveTo(-26, 14); x.quadraticCurveTo(0, 24, 27, 6); x.moveTo(-28, 2); x.bezierCurveTo(-38, -20, -8, -26, 24, -10); x.stroke(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; oval(x, R(0.5), Math.cos(a) * 45.5, Math.sin(a) * 45.5, 1.6); } for (let i = 0; i < b * 16; i++) oval(x, "rgba(110,50,20,.45)", (has(i * 3) - 0.5) * 74, (has(i * 7) - 0.5) * 74, 3 + has(i) * 5, 2 + has(i + 1) * 3, i); oval(x, "rgba(255,255,255,.35)", -18, -22, 13, 7, -0.6); return (PARA[k] = c.toDataURL());
}
export function ambarSayfa(g) {
  const M = ensureMev(g), now = monthIdx(g), cap = ambarCap(M), S = seasonOf(g.m), kis = S.id === "kis", az = M.ambar < 4;
  const d = (k, ic, ad, o = {}) => `<button type="button" class="al-d${o.ana ? " ana" : ""}${o.on ? " on" : ""}" data-mev="${k}" title="${esc(o.k || o.x || "")}"${o.k ? " disabled" : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${o.c ? `<u>${sayi(o.c)}</u>` : ""}</button>`;
  const o = (ic, ad, v, kir, son) => `<div class="al-o${kir ? " kirik" : ""}">${simgeSvg(ic)}<span>${esc(ad)}</span><i style="--k:${Math.round(clamp(v, 0, 100))}%"></i>${son ? `<em>${esc(son)}</em>` : ""}</div>`;
  return `<div class="im al am"><div class="im-l"><canvas id="am-cv" aria-label="${esc(_t("Devlet ambarı"))}"></canvas><button type="button" class="ks-ay" data-rw="mevsim-tam">${simgeSvg("kitap")}${esc(_t("Defter"))}</button></div><div class="im-r">
    <div class="al-k" data-bl="${esc(_t("Buğday"))}" data-bi="basak"><div class="am-k"><img src="${yuz(az || M.kot > 0.5 ? "endiseli" : "sakin")}" alt=""><div><b class="al-b">${esc(S.t)}</b><p class="cz-r">${esc(tahmin(g))}</p></div></div></div>
    <div class="al-k" data-bl="${esc(_t("Buğday"))}" data-bi="basak">${o("basak", _t("Ambar"), M.ambar / cap * 100, az, `${Math.round(M.ambar * 10)}/${cap * 10}`)}<div class="al-ds">${d("dagit", "sofra", _t("Yoksula dağıt"), { ana: az && M.dag !== now && M.ambar >= 2, k: M.dag === now ? _t("Bu ay dağıtım yapıldı.") : M.ambar < 2 ? _t("Ambarda dağıtacak buğday yok.") : "", x: _t("Halk sevinir, huzursuzluk azalır. Ayda bir kez.") })}${d("sat", "kese", _t("Tüccara sat"), { c: M.ambar < 8 ? 0 : "+" + Math.round(5 * M.fiyat * goldScale(g)), k: M.ambar < 8 && _t("Satacak kadar fazla buğday yok.") })}${d("misir", "gemi", _t("Mısır'dan getir"), { ana: az && !kis, c: Math.round(scaledCost(g, 10) * M.fiyat), k: kis && _t("Kışın deniz kapalı; Mısır'dan gemi gelmez.") })}${M.lvl < 2 ? d("insa", "cekic", _t("Ambarı büyüt"), { c: scaledCost(g, 25 + M.lvl * 15) }) : ""}</div></div>
    <div class="al-k" data-bl="${esc(_t("Akçe"))}" data-bi="kese"><div class="am-k"><img src="${para(M.ayar)}" alt=""><div>${o("yildiz", _t("Akçenin ayarı"), M.ayar, M.ayar < 75)}${o("kese", _t("Pahalılık"), (M.fiyat - 1) * 60, M.fiyat > 1.6)}</div></div><div class="al-ds">${d("narh", "terazi", M.narh ? _t("Narhı kaldır") : _t("Narh koy"), { on: M.narh, x: _t("Fiyatlar yavaşlar, halk sevinir; esnaf kızar, muhtesiplerin rüşveti artar.") })}${d("tagsis", "kazan", _t("Akçeyi hafiflet"), { c: "+" + Math.round(incomeBase(g, "osm") * 2.5), k: now - M.ownTag < 24 && _t("Akçenin ayarı yakın zamanda düşürüldü. Bir daha denemek kıyamet koparır."), x: _t("Ama fiyatlar hızlanır; esnaf ve asker kızar, düzen düşer.") })}${M.ayar < 100 ? d("tashih", "cekic", _t("Akçeyi düzelt"), { c: scaledCost(g, 30), k: now - M.tasT < 12 && _t("Darphane hâlâ eski akçeleri topluyor. Biraz bekle."), x: _t("Esnaf ve asker rahatlar, düzen artar.") }) : ""}</div></div>
  </div></div>`;
}
export const ambarTut = () => !!(U.el && U.el.mov);
export const ambarBirak = () => { U.el = null; U.soz = null; };
export const ambarOldu = k => { U.at[k] = performance.now(); };
// serçeleri kovmak: ayda bir kez biraz tane kurtarır
export function ambarKus(g) { const M = ensureMev(g), now = monthIdx(g); if (M.kusAt === now || M.ambar >= ambarCap(M)) return null; M.kusAt = now; M.ambar = Math.min(ambarCap(M), M.ambar + 0.2); return _t("Serçeler kaçtı: 2 bin kile buğday kurtuldu."); }
window.__am = { U, DURAK, YER };
