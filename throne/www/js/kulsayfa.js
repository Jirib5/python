// Adına külliye (2.18): padişahın kendi eseri, kendi çizimiyle. Şehri seçersin, temel atılır, bina ay ay yükselir.
// Vinçteki taşı çizgiye gelince bırakmak ustaları hızlandırır (ayda üç taş). Cami bitince süsler açılır: 2, 4, 6 minare, çini rengi, beş ek yapı.
// Kayıt G.court.kul = { p, parts, prog, start, done, min: 2|4|6, cini: 0..3, ek: { id: ay }, tasAy, tas, car }; bitip yenisine geçilenler G.court.kulEs dizisindedir.
import { kesifCiz } from "./kazi.js";
import { yagis } from "./sahnehava.js";
import { _t } from "./i18n.js";
import { esc, clamp, sayi } from "./util.js";
import { sozSure } from "./sozsure.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { PROV } from "./world.js";
import { KULLIYE, KUL_CITY, ocakAct } from "./ocak.js";
import { person, bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01, has } from "./canli.js";
import { kut, oval, ciz, cokgen, kutu, dusey, isik } from "./mektepsayfa.js";

const W = 400, H = 300, TAU = Math.PI * 2, YER = 232;
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const EK = {
  sebil: { n: () => _t("Sebil"), s: "sifa", c: 20, e: () => _t("Halk sevinir"), son: g => adl(g, "reaya", 6) },
  lale: { n: () => _t("Lale bahçesi"), s: "lale", c: 25, e: () => _t("Şehir sakinleşir"), son: g => fx.unrest(g, -0.04) },
  kutup: { n: () => _t("Kütüphane"), s: "kitap", c: 35, e: () => _t("Ulema sevinir"), son: g => { adl(g, "ulema", 7); fx.pres(g, 3); } },
  turbe: { n: () => _t("Türbe"), s: "yildiz", c: 45, e: () => _t("Şan artar"), son: g => fx.pres(g, 9) },
  arasta: { n: () => _t("Arasta"), s: "kese", c: 60, e: () => _t("Her ay gelir"), son: g => adl(g, "esnaf", 6), mo: g => fx.gold(g, 0.5) },
};
const MIN = { 2: 0, 4: 50, 6: 120 }, CINI = [["#2f6fb0", () => _t("Mavi")], ["#2aa39a", () => _t("Turkuaz")], ["#b8383a", () => _t("Mercan")], ["#4a8a4a", () => _t("Yeşil")]];
const kul = g => g.court && g.court.kul, eski = g => (g.court && g.court.kulEs) || [], bos = g => KUL_CITY.filter(p => g.owner[p] === "osm" && PROV[p] && !eski(g).some(k => k.p === p) && !(kul(g) && kul(g).p === p));
export const kulCarpan = n => 1 + 0.6 * n;
const bakK = g => (U.bak && eski(g).find(k => k.p === U.bak)) || kul(g);   // sayfada görünen külliye: süren ya da eskilerden biri
const bedel = (g, v) => scaledCost(g, v * ((bakK(g) || {}).car || 1)), toplam = (g, n) => KULLIYE.reduce((s, x) => s + scaledCost(g, x.cost * kulCarpan(n)), 0);
const siradaki = K => KULLIYE.find(x => !K.parts[x.id]);
export function kulFirsat(g) {
  const K = kul(g), k = g.c.osm; if (!K) return k.gold > toplam(g, 0) * 0.9 ? _t("Adına bir külliye yaptır") : null;
  if (!K.done) return null; const b = Object.keys(EK).find(e => !(K.ek || {})[e] && bedel(g, EK[e].c) < k.gold * 0.3); if (b) return _t`Külliyene ek yapı: ${EK[b].n()}`; return bos(g).length && k.gold > toplam(g, eski(g).length + 1) ? _t("Yeni bir külliyenin temelini at") : null;
}
export function kulMonth(g) {
  if (!g.court || g.player !== "osm" || g.court.collapsed) return;
  for (const K of [kul(g), ...eski(g)]) if (K) for (const e in K.ek || {}) if (EK[e] && EK[e].mo) EK[e].mo(g);
  for (const K of eski(g)) if (K.done) { adl(g, "reaya", 0.08); adl(g, "ulema", 0.08); }
}

// ============================================================ resim
const U = { sec: null, m: null, soz: null, taslar: [], at: {}, tab: "ins", toz: [] };
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const TAS = "#efe4c8", KOYU = "#cbb78e", KUR = "#7f93a8", KURA = "#a9bccc", KURK = "#5c7088";
const GOK = { istanbul: ["#5aa6d8", "#bfe0ea", "#fbeccb"], edirne: ["#6fb0d6", "#cfe6e2", "#f6efcf"], bursa: ["#5c9cd0", "#b8d8ea", "#eef2e4"], konya: ["#e59a5a", "#f3c98c", "#fbe8c0"] };
// kışın gök boz, çayır ve tepeler ak olur; mermer avlu kürenmiş kalır
function yer(c, p, t, kis) {
  const G = kis ? ["#8ea2ba", "#c3cfdc", "#e8edf2"] : GOK[p] || GOK.istanbul; kut(c, dusey(c, G, 0, 190), 0, 0, W, 200); isik(c, 330, 44, 74, "255,246,206", kis ? 0.3 : 0.8); if (!kis) oval(c, "#fff8dc", 330, 44, 14);
  for (let i = 0; i < 4; i++) { const x = (i * 130 + t * (2 + i)) % 520 - 60, y = 26 + (i * 23) % 50; for (const [a, b, r] of [[-14, 2, 8], [0, -3, 12], [15, 2, 8]]) oval(c, "rgba(255,255,255,.7)", x + a, y + b, r * 1.4, r * 0.62); }
  if (p === "bursa") { cokgen(c, "#7d98b4", [[-20, 196], [70, 74], [130, 112], [210, 52], [300, 116], [420, 196]]); cokgen(c, "#eef5fb", [[70, 74], [48, 104], [66, 98], [80, 108], [100, 92]]); cokgen(c, "#eef5fb", [[210, 52], [176, 84], [196, 78], [212, 92], [234, 78], [256, 86]]); }
  else if (p === "konya") { for (let i = 0; i < 5; i++) oval(c, kis ? (i % 2 ? "#e2e8f0" : "#d2dae6") : i % 2 ? "#d8a868" : "#cc9858", i * 100, 204, 110, 26 + has(i) * 14); kutu(c, "#d8c49a", 34, 150, 40, 44, 2); for (let i = 0; i < 8; i++) kutu(c, i % 2 ? "#2a9a90" : "#38b0a4", 38 + i * 4, 122, 4, 30, 1); cokgen(c, "#2a9a90", [[38, 122], [54, 96], [70, 122]]); }
  else if (p === "edirne") { for (let i = 0; i < 8; i++) oval(c, kis ? (i % 2 ? "#dde5ee" : "#cfd9e4") : i % 2 ? "#7fae7a" : "#94bc86", i * 60, 200, 52, 20 + has(i) * 14); kut(c, "#7ec0d4", 0, 186, W, 12); for (let i = 0; i < 7; i++) { c.fillStyle = "#d9c8a0"; c.beginPath(); c.moveTo(i * 58 - 4, 192); c.lineTo(i * 58 + 54, 192); c.lineTo(i * 58 + 54, 200); c.arc(i * 58 + 25, 202, 17, 0, Math.PI, true); c.lineTo(i * 58 - 4, 202); c.fill(); } }
  else { kut(c, dusey(c, ["#3f95bc", "#79c4d8"], 168, 200), 0, 168, W, 32); for (let i = 0; i < 14; i++) kut(c, "rgba(255,255,255,.5)", (i * 33 + t * 3) % 420 - 10, 172 + (i % 5) * 5, 12, 1); for (let i = 0; i < 24; i++) kut(c, i % 3 ? "#9fb0b8" : "#b4a69a", i * 17, 160 - has(i) * 9 - Math.sin(i / 23 * Math.PI) * 9, 13, 22); for (const x of [60, 340]) { oval(c, "#8fa4b2", x, 152, 13, 11); kut(c, "#a9b8c0", x + 15, 128, 3, 34); } const q = (t * 6) % 480 - 40; cokgen(c, "#fff4e0", [[q, 182], [q, 164], [q + 15, 180]]); cokgen(c, "#7a4a28", [[q - 9, 182], [q + 17, 182], [q + 11, 188], [q - 5, 188]]); }
  kut(c, dusey(c, kis ? ["#eaf0f6", "#c6d2e0"] : p === "konya" ? ["#d6b070", "#b98a4c"] : ["#94b568", "#6b9148"], 196, H), 0, 196, W, 110);
  cokgen(c, "#e4d6b0", [[36, YER + 8], [364, YER + 8], [396, H], [4, H]]); for (let i = 1; i < 5; i++) { const y = YER + 8 + i * i * 4.2; ciz(c, "rgba(140,110,60,.28)", 1, [[0, y], [W, y]]); } for (let i = 0; i <= 10; i++) ciz(c, "rgba(140,110,60,.2)", 1, [[36 + i * 32.8, YER + 8], [4 + i * 39.2, H]]);
}
const kubbe = (c, x, y, r, h = r * 0.86) => { c.fillStyle = KUR; c.beginPath(); c.ellipse(x, y, r, h, 0, Math.PI, 0); c.closePath(); c.fill(); c.save(); c.clip(); oval(c, KURA, x - r * 0.42, y - h * 0.42, r * 0.44, h * 0.62); oval(c, KURK, x + r * 0.96, y - h * 0.1, r * 0.46, h * 0.95); c.restore(); if (r > 12) for (const q of [-0.5, 0, 0.5]) { c.strokeStyle = "rgba(40,56,76,.28)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x + r * q, y); c.quadraticCurveTo(x + r * q * 0.9, y - h * 0.7, x, y - h); c.stroke(); } ciz(c, "#e8bc4a", Math.max(1, r * 0.05), [[x, y - h], [x, y - h - r * 0.26 - 2]]); oval(c, "#ffd968", x, y - h - r * 0.14 - 1, Math.max(1.1, r * 0.06), Math.max(1.1, r * 0.06)); };
const kemerli = (c, r, x, y, w, h) => { c.fillStyle = r; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w / 2); c.quadraticCurveTo(x - w / 2, y - h, x, y - h - w * 0.12); c.quadraticCurveTo(x + w / 2, y - h, x + w / 2, y - h + w / 2); c.lineTo(x + w / 2, y); c.fill(); };
const minare = (c, x, y, h, cn, u = 1) => { const T = y - h * u; kutu(c, KOYU, x - 6, y - 26 * Math.min(1, u * 3), 12, 26 * Math.min(1, u * 3), 1); kut(c, TAS, x - 3.6, T, 7.2, h * u); kut(c, "rgba(255,255,255,.55)", x - 3, T, 2, h * u); kut(c, "rgba(120,96,52,.32)", x + 1.6, T, 2, h * u); for (const q of [0.52, 0.74]) if (u > q + 0.04) { const Y = y - h * q; cokgen(c, KOYU, [[x - 3.6, Y + 5], [x + 3.6, Y + 5], [x + 7, Y], [x - 7, Y]]); kut(c, TAS, x - 7, Y - 4, 14, 4); kut(c, cn, x - 7, Y - 1.4, 14, 1.6); } if (u >= 1) { cokgen(c, KUR, [[x - 5, T], [x + 5, T], [x, T - 25]]); cokgen(c, KURK, [[x + 1, T], [x + 5, T], [x, T - 25]]); ciz(c, "#ffd968", 1.3, [[x, T - 25], [x, T - 32]]); } };
function kesik(c, x0, x1, y0, y1, u, f) { if (u <= 0) return; if (u >= 1) return f(); c.save(); c.beginPath(); c.rect(x0, y1 - (y1 - y0) * u, x1 - x0, (y1 - y0) * u + 6); c.clip(); f(); c.restore(); }
function cami(c, cn) {
  kut(c, TAS, 128, 160, 144, YER - 160 + 4); kut(c, KOYU, 128, 160, 144, 4); for (const s of [-1, 1]) { kut(c, TAS, 200 + s * 88 - 17, 178, 34, YER - 174); kut(c, KOYU, 200 + s * 88 - 17, 178, 34, 3); kubbe(c, 200 + s * 88, 178, 15); kut(c, "#ddcda2", 200 + s * 70 - 5, 134, 10, 30); kubbe(c, 200 + s * 70, 135, 7.5); }
  kut(c, TAS, 140, 138, 120, 26); for (const s of [-1, 1]) kubbe(c, 200 + s * 40, 140, 25, 21); kut(c, TAS, 158, 112, 84, 14); for (let i = 0; i < 8; i++) kemerli(c, "#3a5878", 164 + i * 10.3, 125, 5, 9); kut(c, cn, 158, 110, 84, 3); kubbe(c, 200, 111, 44, 40);
  c.strokeStyle = KOYU; c.lineWidth = 3; c.beginPath(); c.arc(200, 172, 33, Math.PI, 0); c.stroke(); c.fillStyle = "#f8f0da"; c.beginPath(); c.arc(200, 172, 32, Math.PI, 0); c.fill(); for (let i = 0; i < 5; i++) kemerli(c, "#38587c", 178 + i * 11, 169, 6.4, i === 2 ? 22 : i % 2 ? 18 : 11);
  kut(c, cn, 128, 175, 144, 5); for (let i = 0; i < 18; i++) oval(c, "rgba(255,255,255,.75)", 132 + i * 8, 177.5, 1.6, 1.2); for (let i = 0; i < 7; i++) if (i !== 3) { kemerli(c, i % 2 ? "#6b5a48" : "#7a6650", 138 + i * 20.7, YER + 3, 14, 36); c.strokeStyle = i % 2 ? "#b8443a" : "#f4ead0"; c.lineWidth = 2.2; c.beginPath(); c.arc(138 + i * 20.7, YER - 26, 7.6, Math.PI, 0); c.stroke(); kubbe(c, 138 + i * 20.7, YER - 41, 9, 7); }
  kut(c, "#f8f0da", 186, 184, 28, YER - 180); kemerli(c, cn, 200, YER + 3, 20, 42); kemerli(c, "#4a2c1c", 200, YER + 3, 13, 32); ciz(c, "#e8bc4a", 1, [[200, YER + 2], [200, YER - 26]]);
}
const YAPI = {   // yan yapılar: x, y (taban), boy
  medrese: [44, YER + 6, c => { kut(c, "#e9d9b4", 4, YER - 24, 84, 30); for (let i = 0; i < 6; i++) { kubbe(c, 12 + i * 14, YER - 24, 6.6, 6); kemerli(c, "#7a6248", 12 + i * 14, YER + 5, 8, 19); } }],
  imaret: [356, YER + 6, c => { kut(c, "#e2cfa6", 314, YER - 24, 82, 30); for (let i = 0; i < 3; i++) { kubbe(c, 328 + i * 27, YER - 24, 12, 10); kutu(c, "#a88a64", 338 + i * 25, YER - 54, 6, 20, 1); kemerli(c, "#6e563e", 328 + i * 27, YER + 5, 14, 20); } }],
  darussifa: [66, 196, c => { kut(c, "#dccba2", 28, 174, 76, 34); kubbe(c, 66, 174, 18, 15); for (const x of [38, 94]) kubbe(c, x, 176, 8, 7); for (let i = 0; i < 6; i++) kemerli(c, "#5a7490", 36 + i * 12, 200, 6, 13); }],
  hamam: [340, 196, c => { kut(c, "#d6c298", 300, 176, 80, 32); kubbe(c, 322, 177, 17, 14); kubbe(c, 356, 178, 14, 12); for (const [x, y] of [[316, 170], [326, 168], [352, 172], [361, 172]]) oval(c, "#fffbe0", x, y, 1.7, 1.7); }],
};
const EKC = {
  turbe: (c, t, cn) => { cokgen(c, TAS, [[296, YER + 14], [296, 210], [302, 204], [324, 204], [330, 210], [330, YER + 14]]); kut(c, cn, 296, 213, 34, 4); for (const x of [303, 313, 323]) kemerli(c, "#38587c", x, YER + 6, 5, 16); kubbe(c, 313, 205, 16, 16); },
  kutup: (c, t, cn) => { kut(c, "#f0e6cc", 72, 210, 36, 36); kut(c, cn, 72, 211, 36, 3); kubbe(c, 90, 210, 17, 14); for (const x of [81, 99]) kemerli(c, "#38587c", x, 236, 8, 16); kut(c, "#a8432f", 86, 238, 8, 8); },
  sebil: (c, t, cn) => { cokgen(c, "#f6eed8", [[118, 262], [118, 246], [124, 240], [142, 240], [148, 246], [148, 262]]); for (const x of [125, 133, 141]) kemerli(c, "#c89a3a", x, 260, 5, 12); kut(c, cn, 116, 242, 34, 3); cokgen(c, KUR, [[112, 242], [133, 226], [154, 242]]); for (let i = 0; i < 4; i++) { const q = (t * 1.6 + i / 4) % 1; oval(c, "rgba(140,210,235,.9)", 133 + (i - 1.5) * 3, 258 + q * 9, 1.3, 2); } oval(c, "#6ac0dc", 133, 267, 15, 3); },
  lale: (c, t) => { for (const [x0, y0, n] of [[250, 268, 9], [30, 268, 8]]) { oval(c, "#5f9446", x0 + n * 5, y0 + 6, n * 6.6, 11); for (let i = 0; i < n * 2; i++) { const x = x0 + (i % n) * 10 + (i >= n ? 5 : 0), y = y0 + (i >= n ? 11 : 3), e = Math.sin(t * 1.4 + i) * 1.2; ciz(c, "#2f6a2f", 1.2, [[x, y + 2], [x + e, y - 7]]); cokgen(c, ["#e0383a", "#f2c230", "#d8488a", "#f4f0ea"][i % 4], [[x + e - 3, y - 13], [x + e - 1, y - 10], [x + e, y - 14], [x + e + 1, y - 10], [x + e + 3, y - 13], [x + e + 2, y - 7], [x + e - 2, y - 7]]); } } },
  arasta: c => { for (const s of [0, 1]) for (let i = 0; i < 4; i++) { const x = s ? 292 + i * 27 : 2 + i * 27, y = 286; kut(c, "#c8a878", x, y - 24, 25, 28); kut(c, "#5a3a24", x + 3, y - 14, 19, 18); cokgen(c, ["#b8383a", "#2f6fb0", "#d8a23a", "#4a8a4a"][i], [[x - 1, y - 15], [x + 26, y - 15], [x + 29, y - 8], [x - 4, y - 8]]); for (let q = 0; q < 3; q++) oval(c, ["#e8b04a", "#d85a3a", "#7ab04a"][(q + i) % 3], x + 7 + q * 5.5, y - 2, 2.6, 2.6); } },
};
const MX = { 2: [118, 282], 4: [118, 282, 142, 258], 6: [118, 282, 142, 258, 98, 302] };
const vinc = t => { const s = Math.sin(t * 1.9); return { a: s * 0.62, x: 200 + Math.sin(s * 0.62) * 86, y: 22 + Math.cos(s * 0.62) * 50 }; };
export function kulResim(c, K, p, t, ek = {}) {
  yer(c, p, t, ek.kis); if (!K) { const Q = [[74, YER + 2], [326, YER + 2], [326, YER + 18], [74, YER + 18]]; c.setLineDash([6, 5]); ciz(c, "#fffbe8", 2, [...Q, Q[0]]); c.setLineDash([]); for (const [x, y] of Q) { ciz(c, "#8a5a2c", 3, [[x, y + 3], [x, y - 13]]); cokgen(c, "#c0212e", [[x, y - 13], [x + 10, y - 10], [x, y - 7]]); } kesifCiz(c, t); return; }
  const cn = CINI[K.cini || 0][0], sir = K.done ? null : siradaki(K), u = id => K.parts[id] != null ? 1 : sir && sir.id === id ? clamp((K.prog || 0) / sir.mo, 0.05, 0.97) : 0, uc = u("cami");
  for (const id of ["darussifa", "hamam"]) kesik(c, 0, W, 158, 206, u(id), () => YAPI[id][2](c)); const M = MX[K.min || 2]; for (const x of M.slice(2)) if (uc >= 1) minare(c, x, YER - 6, x === 98 || x === 302 ? 132 : 146, cn, ek.min != null && ek.min[0].includes(x) ? ek.min[1] : 1);
  kesik(c, 0, W, 58, YER + 4, uc, () => cami(c, cn)); for (const x of M.slice(0, 2)) if (uc > 0.25) minare(c, x, YER + 2, 172, cn, uc >= 1 ? 1 : (uc - 0.25) * 1.1);
  for (const id of ["medrese", "imaret"]) kesik(c, 0, W, 176, YER + 6, u(id), () => YAPI[id][2](c));
  for (const e of ["turbe", "kutup", "sebil", "lale", "arasta"]) if ((K.ek || {})[e] != null) { const q = ek.yeni && ek.yeni[0] === e ? ek.yeni[1] : 1; c.save(); if (q < 1) { c.globalAlpha = Math.min(1, q * 2); c.translate(0, (1 - q) * (1 - q) * -60); } EKC[e](c, t, cn); c.restore(); }
  if (sir) {   // iskele ve ustalar
    const [x, w, y0] = sir.id === "cami" ? [200, 100, YER - 4 - (YER - 62) * u("cami")] : sir.id === "medrese" ? [46, 42, YER - 48 * u(sir.id)] : sir.id === "imaret" ? [355, 42, YER - 48 * u(sir.id)] : [sir.id === "hamam" ? 340 : 66, 40, 206 - 44 * u(sir.id)], y1 = sir.id === "hamam" || sir.id === "darussifa" ? 206 : YER + 4;
    for (let i = 0; i <= 4; i++) ciz(c, "#8a5c30", 2.2, [[x - w + i * w / 2, y1], [x - w + i * w / 2, y0 - 12]]); for (let y = y1 - 16; y > y0 - 14; y -= 20) ciz(c, "#a87440", 2, [[x - w - 4, y], [x + w + 4, y]]); kut(c, "#b98a50", x - w - 6, y0, w * 2 + 12, 3.4);
    const n = sir.id === "cami" ? 4 : 2; for (let i = 0; i < n; i++) person(c, x - w * 0.8 + i * (w * 1.6) / (n - 1), y0 + 1, 27, { act: i % 2 ? "bend" : "carry", robe: ["#8a5a34", "#5a6a7a", "#a8703a", "#6a7a4a"][i], hat: "takke", dir: i % 2 ? 1 : -1, t: t + i, seed: i + 2, kal: 1 });
  }
  if (K.parts.cami != null) for (let i = 0; i < (K.done ? 7 : 3); i++) { const q = (t * (0.022 + has(i) * 0.012) + i * 0.29) % 2, f = q < 1 ? q : 2 - q; person(c, 26 + f * 348, 256 + (i % 3) * 13, 32 + (i % 3) * 4, { act: "walk", robe: ["#a02a34", "#2f5a86", "#4a7a4a", "#8a5a9a", "#c08a3a"][i % 5], hat: ["sarik", "yasmak", "takke", "kavuk"][i % 4], dir: q < 1 ? 1 : -1, t: t + i, seed: i + 5, kal: 1 }); }
}
const tasVar = (g, K) => !!(K && !K.done && (K.tasAy !== monthIdx(g) || (K.tas || 0) < 3));
export function kulCiz(cv, c, w, h, t, g, ac) {
  const K = bakK(g), now = performance.now(), az = azHareket(), p = K && !U.yeni ? K.p : U.sec || bos(g)[0] || "istanbul", o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o; if (az) t = 1.3; U.m = { s: o, ox, oy, g, ac, K: U.yeni ? null : K, ust: -oy / o };
  c.save(); c.translate(ox, oy); c.scale(o, o); c.beginPath(); c.rect(-9, 0, W + 18, H + 2); c.clip(); const ek = { kis: g.m === 11 || g.m <= 1 }, y = U.at.yeni; if (y && now - y[1] < 700 && !az) { if (y[0] === "min") ek.min = [MX[K.min].slice(K.min - 2), k01((now - y[1]) / 700)]; else ek.yeni = [y[0], k01((now - y[1]) / 700)]; }
  kulResim(c, U.m.K, p, t, ek); if (ek.kis) yagis(c, W, H, t, "kar");
  if (U.m.K && tasVar(g, K)) {   // vinç ve sallanan taş
    c.save(); c.translate(0, U.m.ust); const v = vinc(az ? 0.2 : now / 1000); U.vinc = v; ciz(c, "#6a4420", 5, [[128, 8], [272, 8]]); c.setLineDash([4, 4]); ciz(c, "rgba(255,240,180,.95)", 1.6, [[190, 26], [190, 92]]); ciz(c, "rgba(255,240,180,.95)", 1.6, [[210, 26], [210, 92]]); c.setLineDash([]); isik(c, 200, 74, 30, "255,226,120", 0.5);
    ciz(c, "#e2c88a", 2.4, [[200, 10], [v.x, v.y - 10]]); c.save(); c.translate(v.x, v.y); c.rotate(-v.a); const iyi = Math.abs(v.x - 200) < 10; kutu(c, iyi ? "#fff0b8" : "#e6d6ac", -14, -10, 28, 20, 2); kut(c, "rgba(120,90,40,.35)", -14, 5, 28, 5); ciz(c, "#8a6a3a", 1.4, [[-14, -10], [0, -18], [14, -10]]); c.restore(); c.restore(); }
  U.taslar = U.taslar.filter(q => now - q.t < 620); for (const q of U.taslar) { const v = (now - q.t) / 420, Y = q.y + (150 - q.y) * Math.min(1, v * v); if (v < 1) kutu(c, "#e6d6ac", q.x - 14, Y - 10, 28, 20, 2); else for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = (v - 1) * 60; oval(c, q.iyi ? "#ffe27a" : "#cbb78e", q.x + Math.cos(a) * r, 150 + Math.sin(a) * r * 0.6, 3.4 * (1.5 - v), 3.4 * (1.5 - v)); } }
  const Z = U.soz; if (Z) { const v = now - Z.t; if (v > Z.n) U.soz = null; else bubble(c, clamp(Z.x, 90, 310), Math.max(U.m.ust + 42, Z.y), Z.s, Math.min(1, v / 160, (Z.n - v) / 300), 13); } c.restore();
  if (!cv.dataset.kul) { cv.dataset.kul = 1; cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(), m = U.m; dokun((e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s); }); }
}
export function kulTas() {   // taşı bırak → çizgideyse iş hızlanır
  const { g, K, ac } = U.m || {}; if (!K || !tasVar(g, K) || U.taslar.length) return false; const v = U.vinc || vinc(performance.now() / 1000), f = Math.abs(v.x - 200), iyi = f < 10, now = monthIdx(g), sir = siradaki(K);
  if (K.tasAy !== now) { K.tasAy = now; K.tas = 0; } K.tas++; U.taslar.push({ x: v.x, y: v.y + U.m.ust, t: performance.now(), iyi }); titre(iyi ? 30 : 10); sound("tap"); setTimeout(() => { sound(iyi ? "gorev" : "stone"); de(200, 150, f < 4 ? _t("Tam yerine oturdu!") : iyi ? _t("Güzel, oturdu.") : _t("Kaydı! Yeniden yontacağız.")); }, 420);
  if (iyi && sir) K.prog = Math.min(sir.mo - 0.05, (K.prog || 0) + (f < 4 ? 0.5 : 0.3)); setTimeout(() => ac("kul-ver", "yaz"), 700); return true;
}
function dokun(x, y) {
  const { g, K } = U.m; if (K && tasVar(g, K) && y < U.m.ust + 118) return kulTas(); sound(y < 190 ? "nefes" : "tap");
  if (!K) return de(200, 200, _t("Temel nereye, hünkârım?")); if (!K.done && !K.parts.cami) return de(200, 150, [_t("Mermer Marmara'dan geliyor."), _t("Kubbe için kurşun döküyoruz."), _t("Her taş besmeleyle konur.")][Math.floor(x) % 3]);
  if ((K.ek || {}).arasta && y > 262 && (x < 112 || x > 290)) return de(x, 250, _t("Buyurun, taze hurma!")); if ((K.ek || {}).sebil && Math.abs(x - 133) < 22 && y > 222) { sound("pour"); return de(133, 222, _t("Su gibi aziz ol!")); }
  if (Math.abs(x - 200) < 90 && y < YER) return de(200, 60, K.min === 6 ? _t("Altı minare! Bütün dünya bunu konuşuyor.") : _t("Kubbesi gökle yarışıyor.")); if (x < 110) return de(70, 170, _t("Medresede ders var, sessiz olun.")); if (x > 300) return de(330, 170, _t("İmarette bugün pilav günü!")); de(x, y - 24, _t("Allah yaptırandan razı olsun."));
}

// ============================================================ sayfa
const dg = (d, s, b, u, off, ana) => `<button type="button" class="al-d${ana ? " ana" : ""}" data-rw="kul-ver" data-arg="${d}"${off ? " disabled" : ""}>${simgeSvg(s)}<b>${esc(b)}</b>${u ? `<u>${u}</u>` : ""}</button>`;
export function kulSayfa(g) {
  const K = bakK(g), al = g.c.osm.gold, hep = [kul(g), ...eski(g)].filter(Boolean); let h = "";
  if (!K || U.yeni) {
    const B = bos(g), n = hep.length, s = B.includes(U.sec) ? U.sec : (U.sec = B[0] || null);
    h = `<p class="cz-r">${esc(B.length ? _t("Şehri seç, temeli at. Cami, medrese, imaret, darüşşifa ve hamam sırayla yükselir.") : _t("Boş şehir kalmadı."))}</p><div class="kul-se">${B.map(p => `<button type="button" class="${p === s ? "on" : ""}" data-rw="kul-ver" data-arg="sec:${p}">${esc(PROV[p].name)}</button>`).join("")}</div>`
      + (s ? `<small class="kz-e">${esc(_t`Toplam ${sayi(toplam(g, n))} altın. Her bölümün parası bitince ödenir.`)}</small><div class="al-ds">${dg("temel:" + s, "cekic", _t("Temeli at"), "", 0, 1)}${K ? dg("vaz", "geri", _t("Vazgeç")) : ""}</div>` : K ? `<div class="al-ds">${dg("vaz", "geri", _t("Vazgeç"))}</div>` : "");
  } else {
    const sir = K.done ? null : siradaki(K), sus = K.parts.cami != null, tab = sus && (U.tab === "sus" || K.done) ? "sus" : "ins", kal = K.tasAy === monthIdx(g) ? 3 - (K.tas || 0) : 3;
    h = hep.length > 1 ? `<div class="kul-tb">${hep.map(k => `<button type="button" class="${k === K ? "on" : ""}" data-rw="kul-ver" data-arg="bak:${k.p}">${esc(PROV[k.p] ? PROV[k.p].name : k.p)}</button>`).join("")}</div>` : `<h3 class="kul-b${sus && !K.done ? " ks" : ""}">${esc(PROV[K.p] ? PROV[K.p].name : K.p)}${K.done ? `<em>${esc(_t("Tamamlandı"))}</em>` : ""}</h3>`;
    if (sus && !K.done) h += `<div class="kul-tb"><button type="button" data-rw="kul-ver" data-arg="tab:ins" class="${tab === "ins" ? "on" : ""}">${esc(_t("İnşaat"))}</button><button type="button" data-rw="kul-ver" data-arg="tab:sus" class="${tab === "sus" ? "on" : ""}">${esc(_t("Süsler"))}</button></div>`;
    if (tab === "ins") h += `<div class="kul-ps">${KULLIYE.map(x => `<span class="${K.parts[x.id] != null ? "ok" : x === sir ? "is" : ""}" style="--k:${x === sir ? Math.round((K.prog || 0) / x.mo * 100) : 0}%">${esc(x.t)}</span>`).join("")}</div>`
      + (K.wait && sir && K.prog >= sir.mo ? `<p class="kz-kum">${esc(_t`${sir.t} bitti sayılır. Hazinede ${sayi(bedel(g, sir.cost))} altın bekleniyor.`)}</p>` : `<small class="kz-e">${esc(_t("Taş iki çizginin arasındayken bırak: ustalar hızlanır."))}</small>`) + `<div class="al-ds">${dg("tas", "cekic", _t("Taşı bırak") + " · " + kal, "", kal <= 0, 1)}</div>`;
    else {
      const m = K.min || 2, y = m < 6 ? m + 2 : 0, mb = y ? bedel(g, MIN[y]) : 0;
      h += `<div class="kul-ci" role="group" aria-label="${esc(_t("Çini rengi"))}"><b>${esc(_t("Çini"))}</b>${CINI.map(([r, a], i) => `<button type="button" class="${(K.cini || 0) === i ? "on" : ""}" style="--r:${r}" data-rw="kul-ver" data-arg="cini:${i}" aria-label="${esc(a())}"></button>`).join("")}</div><div class="kul-ek">`
        + `<button type="button" data-rw="kul-ver" data-arg="min" class="${y ? "" : "ok"}"${y && al >= mb ? "" : " disabled"}>${simgeSvg("cami")}<b>${esc(_t`${m} minare`)}</b><small>${y ? esc(_t`${y} olsun · ${sayi(mb)}`) : "✓"}</small></button>`
        + Object.entries(EK).map(([id, e]) => { const v = (K.ek || {})[id] != null, b = bedel(g, e.c); return `<button type="button" data-rw="kul-ver" data-arg="ek:${id}" class="${v ? "ok" : ""}"${v || al < b ? " disabled" : ""}>${simgeSvg(e.s)}<b>${esc(e.n())}</b><small>${v ? "✓" : esc(e.e()) + "<br>" + sayi(b)}</small></button>`; }).join("") + `</div>`;
      if (K === kul(g) && K.done && bos(g).length) h += `<div class="al-ds">${dg("yeni", "geri", _t("Başka şehirde yeni külliye"))}</div>`;
    }
  }
  return `<div class="im al kz kul"><div class="im-l"><canvas id="kul-cv" aria-label="${esc(_t("Külliye"))}"></canvas></div><div class="im-r"><div class="al-k">${h}</div></div></div>`;
}
// → { yaz: 1 kaydet ve yenile, ses, soz }
export function kulVer(g, arg) {
  const [k, v] = String(arg || "").split(":"), K = bakK(g), al = g.c.osm;
  if (k === "sec") { U.sec = v; return { ses: "page" }; } if (k === "bak") { U.bak = eski(g).some(x => x.p === v) ? v : null; U.soz = null; return { ses: "page" }; } if (k === "tab") { U.tab = v; return { ses: "page" }; } if (k === "yeni") { U.yeni = 1; U.sec = null; return { ses: "page" }; } if (k === "vaz") { U.yeni = 0; return { ses: "page" }; } if (k === "tas") { kulTas(); return { bekle: 1 }; } if (k === "yaz") return { yaz: 1 };
  if (k === "temel") { if (!bos(g).includes(v)) return { soz: _t("Burası senin toprağın değil."), ses: "olmaz" }; { const Z = kul(g); if (Z && Z.done) { (g.court.kulEs = g.court.kulEs || []).push(Z); g.court.kul = null; } } const r = ocakAct(g, "kulliye", v); if (r.err) return { soz: r.err, ses: "olmaz" }; g.court.kul.car = kulCarpan(eski(g).length); U.yeni = 0; U.tab = "ins"; U.bak = null; de(200, 190, _t("Temel atıldı!")); return { yaz: 1, ses: "stone" }; }
  if (!K || K.parts.cami == null) return {}; if (k === "cini") { K.cini = clamp(+v || 0, 0, 3); return { yaz: 1, ses: "tik" }; }
  if (k === "min") { const y = (K.min || 2) + 2; if (y > 6) return {}; const b = bedel(g, MIN[y]); if (al.gold < b) return { soz: _t("Hazine yetmiyor."), ses: "olmaz" }; al.gold -= b; K.min = y; U.at.yeni = ["min", performance.now()]; fx.pres(g, y === 6 ? 14 : 6); logEv(g, _t`${y} minare`, y === 6 ? _t("Mekke'den itiraz geldi: altı minare yalnız Harem-i Şerif'te vardı. Oraya yedinci minareyi sen yaptırdın.") : _t`${PROV[K.p].name} camisine iki minare daha eklendi.`, "buyuk", ["osm"]); return { yaz: 1, ses: "gorev", soz: y === 6 ? _t("Mekke itiraz etti; oraya yedinci minareyi sen yaptırdın.") : "" }; }
  if (k === "ek" && EK[v] && (K.ek || {})[v] == null) { const b = bedel(g, EK[v].c); if (al.gold < b) return { soz: _t("Hazine yetmiyor."), ses: "olmaz" }; al.gold -= b; (K.ek = K.ek || {})[v] = monthIdx(g); EK[v].son(g); U.at.yeni = [v, performance.now()]; logEv(g, _t`Külliye: ${EK[v].n()}`, _t`${PROV[K.p].name} külliyene ek yapı: ${EK[v].n()}.`, "olay", ["osm"]); return { yaz: 1, ses: "gorev" }; }
  return {};
}
export const kulBirak = () => { U.soz = null; U.yeni = 0; U.bak = null; U.taslar = []; };
window.__kul = { U, vinc, EK };
