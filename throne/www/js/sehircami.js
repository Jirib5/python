// sehircami.js (2.71): Kütahya Ulu Cami avlusu (sehir_cami) ve caminin içi (sehir_camiic), 1200 × 800.
// Avlunun ölçüsü derin.js'ten: ufuk 477, göz 3 m; y'de 1 m = (y − 477) / 3 birim, ayağı y'de basan yetişkin (y − 477) · 0.6.
// Sıra: gök ve şehir (kutahya.js) · avlu duvarı, cami, medrese, çınar (duran resim) · güvercinler, müezzin · şadırvan · avludakiler (camihalk.js)
import { addFlat, SEAS, sky, KEMER } from "./flat.js";
import * as M from "./mimari.js";
import { derin } from "./derin.js";
import { cami } from "./cami.js";
import { kutahya, mevsimAdi } from "./kutahya.js";
import { cinarGovde } from "./sehzadebahce.js";
import { kalem } from "./sehzadeoda.js";
import { ev } from "./evler.js";
import { mvs } from "./acikart.js";
import { CAMLAR, camOrt } from "./zengin.js";
import { SEHIR, yaklas } from "./sehiran.js";
import { avludakiler, icerdekiler, saf, kurbunda } from "./camihalk.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800, UFUK = 477;
export const B = derin(600, UFUK, 900, 3), P = B.P;
const golge = (c, x, y, a, b = a * 0.18, k = 0.26) => oval(c, `rgba(26,14,6,${k})`, x, y, a, b);
export const CAMI = { x: 450, y: 549, s: 400 }, CINAR = { x: 138, y: 650, h: 500 }, MED = { x0: 772, y: 577, z: 27, e: 2.86, n: 5 };

// ============================================================ yer: kesme taş avlu
function yer(c, s, islak) {
  const kar = s === "kis"; M.tasYer(c, W, 547, H, UFUK, kar ? "#dfe3e6" : "#c9ba97", { vx: 600, sira: 15, en: 190 });
  // kapıdan camiye, camiden şadırvana giden aşınmış yol
  { const r = kar ? "196,204,212" : "240,229,200", yol = (L, a) => { for (let k = 0; k < 7; k++) { const e = (k - 3) * 0.16; cokgen(c, `rgba(${r},${a / 7})`, L.map(([X, Z], i) => P(X + (i === 0 || i === 3 ? -e : e), 0, Z)), null); } }; yol([[-15.6, 36], [-13.6, 36], [-3.4, 29], [-5.4, 28.4]], 0.6); yol([[-6.4, 34], [-4.4, 34], [-1.2, 8.3], [-4.4, 8.3]], 0.4); yol([[-5, 27], [-5, 23.6], [12, 24], [12, 26.6]], 0.3); }
  for (let i = 0; i < 520; i++) { const y = 552 + Math.pow(rs(i * 3), 0.8) * 246, x = rs(i * 7) * W, k = (y - UFUK) / 220; oval(c, i % 2 ? "rgba(255,250,230,.16)" : "rgba(70,46,26,.12)", x, y, (4 + rs(i) * 12) * k, (1 + rs(i) * 1.6) * k); }
  if (!kar) for (let i = 0; i < 54; i++) { const y = 556 + Math.pow(rs(i * 11), 1.5) * 240, x = i % 3 ? rs(i * 5) * W : 20 + rs(i * 5) * 260, k = (y - UFUK) / 200; for (const q of [-1, 0, 1]) cizgi(c, i % 2 ? "rgba(112,128,66,.9)" : "rgba(86,104,50,.9)", 1.2 * k, [x + q * 1.6 * k, y], [x + q * 4 * k, y - (4 + rs(i + q) * 6) * k]); }
  else for (let i = 0; i < 40; i++) { const y = 556 + rs(i * 3) * 240, k = (y - UFUK) / 200; oval(c, "rgba(250,252,254,.75)", rs(i * 7) * W, y, (30 + rs(i) * 80) * k, (4 + rs(i) * 7) * k); }
  if (s === "guz") for (let i = 0; i < 120; i++) { const y = 566 + rs(i * 7 + 4) * 226, x = i % 4 ? rs(i * 13) * 430 : rs(i * 13) * W, k = (y - UFUK) / 190; golge(c, x + 1, y + 1.2, 6 * k, 2 * k, 0.24); oval(c, ["#b8702c", "#dca044", "#8f4a24", "#c98a34"][i % 4], x, y, 5.6 * k, 2.5 * k, rs(i) * 3); }
  if (islak) for (let i = 0; i < 9; i++) { const x = [330, 560, 940, 1090, 480, 250, 800, 1010, 700][i], y = [604, 742, 640, 744, 648, 762, 772, 598, 712][i], k = (y - UFUK) / 180, a = (34 + rs(i) * 34) * k; c.fillStyle = dusey(c, y - a * 0.2, y + a * 0.2, "rgba(140,156,172,.6)", "rgba(196,208,218,.55)"); c.beginPath(); for (let j = 0; j <= 28; j++) { const q = j / 28 * TAU, e = a * (1 + 0.16 * Math.sin(q * 3 + i) + 0.1 * Math.sin(q * 5 + i * 2)); c.lineTo(x + Math.cos(q) * e, y + Math.sin(q) * e * 0.2); } c.closePath(); c.fill(); }
}
// ---------- avlu duvarı ve cümle kapısı (caminin solunda)
function duvar(c, s) {
  const kar = s === "kis", z = 37.5, k = B.m(z), y0 = P(0, 0, z)[1], y1 = P(0, 2.5, z)[1]; M.tasDuvar(c, -10, y1, 330, y0 - y1, "#cdbf9d", 8, 7, { derz: 0.24 }); M.tasDuvar(c, 560, y1, 260, y0 - y1, "#cdbf9d", 8, 9, { derz: 0.24 });
  for (const [a, b] of [[-10, 320], [560, 820]]) { kut(c, dusey(c, y1 - 5, y1 + 2, "#e6dabb", "#a89a78"), a, y1 - 5, b - a, 7); kut(c, dusey(c, y1 + 2, y1 + 14, "rgba(50,30,16,.3)", "rgba(50,30,16,0)"), a, y1 + 2, b - a, 12); if (kar) M.karSer(c, a, y1 - 5, b - a, 4, a); }
  // cümle kapısı: sivri kemer, açık ahşap kanat, üstünde kırma saçak
  const X = 231, w = 1.4 * k, h = 3.9 * k; kut(c, "#d9ccaa", X - w - 12, y0 - h, w * 2 + 24, h); M.tasDuvar(c, X - w - 12, y0 - h, w * 2 + 24, h, "#dccfae", 9, 3); kut(c, yatay(c, X - w - 12, X + w + 12, "rgba(255,248,224,.25)", "rgba(50,24,10,.3)"), X - w - 12, y0 - h, w * 2 + 24, h);
  c.fillStyle = dusey(c, y0 - 70, y0, "#8fa3a0", "#c4b78e"); M.kemerYol(c, X - w, X + w, y0 - h * 0.8, y0 - h * 0.5, y0); c.fill(); kirp(c, () => M.kemerYol(c, X - w, X + w, y0 - h * 0.8, y0 - h * 0.5, y0), () => { kut(c, "#b8a684", X - w, y0 - 12, w * 2, 12); ev(c, X - w - 12, y0 - 10, 40, 34, { toh: 3, kar, mv: mvs(s) }); ev(c, X + 8, y0 - 9, 38, 38, { toh: 6, kar, mv: mvs(s) }); for (const d of [-1, 1]) kut(c, d < 0 ? "#6a4426" : "#573620", d < 0 ? X - w : X + w - 9, y0 - h, 9, h); }); M.kemerTas(c, X - w, X + w, y0 - h * 0.8, y0 - h * 0.5, 7, 11, "#efe4ca", "#b0584a");
  M.cati(c, X - w - 20, X + w + 20, y0 - h, 15, { renk: "#a8553a", gir: 16, b: 6, kar });
}
// ---------- medrese: önü sütunlu revak, ardında talebe hücreleri; hepsi küçük kurşun kubbeli
export const REVAK = { yer: 0.45, ust: 3.9 };
function medrese(c, s) {
  const kar = s === "kis", { x0, y, e, n } = MED, zo = 900 * 3 / (y - UFUK), zb = zo + 2.7, k = B.m(zo), kb = B.m(zb), en = e * k, X = i => x0 + i * en, Xb = x => 600 + (x - 600) * kb / k, yo = h => UFUK + (3 - h) * k, ya = h => UFUK + (3 - h) * kb, T = "#ddd0b0";
  // hücrelerin kubbeleri ve bacaları
  for (let i = 0; i < n; i++) { const a = Xb(X(i)) + en * 0.46, b = ya(4.7); kut(c, yatay(c, a - 5, a + 5, "#e6dabb", "#a89672"), a + en * 0.4 - 5, b - 30, 10, 34); cokgen(c, kar ? "#f2f5f8" : "#8792a0", [[a + en * 0.4 - 7, b - 30], [a + en * 0.4 + 7, b - 30], [a + en * 0.4, b - 42]]); M.kubbe(c, a, b, en * 0.4, { kasnak: 9, y: 0.74, kar, al: 0.26 }); }
  M.tasDuvar(c, Xb(x0) - 4, ya(4.72), W - Xb(x0) + 20, ya(3.7) - ya(4.72), T, 8, 5);
  // revağın içi: gölgeli arka duvar, kapılar, ocak bacalı pencereler, hasır
  kut(c, "#9c8c6c", x0, yo(3.7), W - x0 + 10, yo(0) - yo(3.7)); M.tasDuvar(c, x0, ya(3.8), W - x0 + 10, ya(0.45) - ya(3.8), "#c7b993", 9.6, 8); kut(c, dusey(c, ya(3.8), ya(1), "rgba(40,22,10,.52)", "rgba(40,22,10,.1)"), x0, ya(3.8), W - x0 + 10, ya(1) - ya(3.8));
  for (let i = 0; i < n; i++) { const a = Xb(X(i)) + en * 0.33, w = 0.47 * kb, t = ya(2.35), b = ya(0.45); kut(c, "#e2d6b8", a - w - 5, t - 6, w * 2 + 10, b - t + 6); kut(c, "#2a1810", a - w, t, w * 2, b - t); M.tahta(c, a - w, t, w * 2, b - t, ["#6e4628", "#5e3a20", "#7a4e2c", "#64402a", "#6e4628"][i], w * 0.5, { dik: 1, uzun: 1, toh: i }); for (const v of [0.2, 0.62]) kut(c, "rgba(24,10,4,.5)", a - w, t + (b - t) * v, w * 2, 2); oval(c, "#d8a83e", a + w * 0.6, t + (b - t) * 0.52, 1.8);
    const p = Xb(X(i)) + en * 0.76, q = 0.34 * kb; kut(c, "#e2d6b8", p - q - 4, ya(2.1) - 4, q * 2 + 8, 1.05 * kb + 8); kut(c, "#33404c", p - q, ya(2.1), q * 2, 1.05 * kb); for (let j = 1; j < 4; j++) { kut(c, "#1e1c22", p - q + j * q * 0.5 - 0.6, ya(2.1), 1.2, 1.05 * kb); kut(c, "#1e1c22", p - q, ya(2.1) + j * kb * 0.26, q * 2, 1.1); } }
  // döşeme (yarım metre yüksek) ve basamak
  cokgen(c, dusey(c, ya(0.45), yo(0.45), "#a89674", "#d9ccaa"), [[Xb(x0), ya(0.45)], [W + 10, ya(0.45)], [W + 10, yo(0.45)], [x0 - 8, yo(0.45)]]); cokgen(c, "rgba(40,22,10,.24)", [[Xb(x0), ya(0.45)], [W + 10, ya(0.45)], [W + 10, ya(0.45) + 6], [x0, ya(0.45) + 6]]);
  { const a = X(1) + en * 0.12, b = X(3) + en * 0.02, u = ya(0.45) + 3, v = yo(0.45) - 3; cokgen(c, "#b8985a", [[Xb(a), u], [Xb(b), u], [b, v], [a, v]]); for (let i = 1; i < 34; i++) { const q = i / 34; cizgi(c, "rgba(90,60,24,.34)", 0.7, [Xb(a) + (Xb(b) - Xb(a)) * q, u], [a + (b - a) * q, v]); } cokgen(c, "rgba(122,31,43,.85)", [[Xb(a) + 6, u + 1], [Xb(b) - 6, u + 1], [b - 6, v - 1.4], [a + 6, v - 1.4]]); cokgen(c, "#c9a24a", [[Xb(a) + 11, u + 2.4], [Xb(b) - 11, u + 2.4], [b - 12, v - 3], [a + 12, v - 3]]); cokgen(c, "#274a6e", [[Xb(a) + 14, u + 3.2], [Xb(b) - 14, u + 3.2], [b - 15, v - 3.8], [a + 15, v - 3.8]]); for (let i = 0; i < 12; i++) { const X1 = a + 26 + i * (b - a - 52) / 11; oval(c, i % 2 ? "#c9a24a" : "#b8434a", Xb(X1) * 0.5 + X1 * 0.5, (u + v) / 2, 5, 1.8); } }   // talebenin halısı
  M.tasDuvar(c, x0 - 8, yo(0.45), W - x0 + 20, yo(0) - yo(0.45), "#cfc19e", 8, 4); kut(c, "#ece0c2", x0 - 10, yo(0.45) - 2, W - x0 + 24, 4); for (const [i, h] of [[0, 0.3], [1, 0.15]]) { const a = X(1) + en * 0.18, z = zo - 0.35 * (i + 1), q = B.m(z), Y = v => UFUK + (3 - v) * q; cokgen(c, "#e2d6b8", [[a, Y(h) - 5], [a + en * 0.7, Y(h) - 5], [a + en * 0.7 + 3, Y(h)], [a - 3, Y(h)]]); kut(c, "#b8aa86", a - 3, Y(h), en * 0.7 + 6, Y(0) - Y(h)); }
  // kemerler, sütunlar, saçak, revak kubbeleri
  for (let i = 0; i < n; i++) M.kubbe(c, X(i) + en / 2, yo(4), en * 0.45, { y: 0.56, kar, al: 0.24 });
  c.fillStyle = dusey(c, yo(4), yo(2.6), acik(T, 0.2), koyu(T, 0.08)); c.beginPath(); c.rect(x0 - 8, yo(4), W - x0 + 20, yo(2.4) - yo(4)); for (let i = 0; i < n; i++) M.kemerYol(c, X(i) + 6, X(i + 1) - 6, yo(3.55), yo(2.6), yo(2.4), 1); c.fill("evenodd");
  for (let i = 0; i < n; i++) M.kemerTas(c, X(i) + 6, X(i + 1) - 6, yo(3.55), yo(2.6), 8, 13, "#efe4ca", "#b0584a"); kut(c, dusey(c, yo(4) - 5, yo(4) + 3, "#f0e6cc", "#a89a78"), x0 - 12, yo(4) - 5, W - x0 + 26, 8); if (kar) M.karSer(c, x0 - 12, yo(4) - 5, W - x0 + 26, 4, 5);
  for (let i = 0; i <= n; i++) M.sutun(c, X(i), yo(2.62), yo(0.45), 6.4, { damar: false });
}
// ---------- ulu çınar ve çevresindeki taş seki, altında sohbet kereveti
export const KEREVET = { x0: 196, x1: 388, y: 690, h: 26 };
function cinar(c, s) {
  const { x, y, h } = CINAR, mv = mvs(s), kar = s === "kis"; golge(c, x + 60, y + 34, 250, 40, 0.16); golge(c, x + 20, y + 14, 120, 18, 0.26);
  const sk = (r, yy, k) => { oval(c, k, x, yy, r, r * 0.24); }; sk(112, y + 16, "#8f8060"); kut(c, "#cdbf9c", x - 112, y - 6, 224, 22); M.tasDuvar(c, x - 112, y - 6, 224, 22, "#d2c4a0", 11, 6); kut(c, yatay(c, x - 112, x + 112, "rgba(255,248,224,.2)", "rgba(50,24,10,.4)"), x - 112, y - 6, 224, 22); oval(c, "#cdbf9c", x, y + 15, 112, 21); kut(c, "#cdbf9c", x - 112, y - 6, 224, 1); oval(c, kar ? "#f2f5f8" : "#ece0c2", x, y - 7, 116, 24); oval(c, kar ? "#e6ebf0" : "#7a6a48", x, y - 8, 84, 16); if (!kar) for (let i = 0; i < 30; i++) { const a = rs(i) * TAU, r = Math.sqrt(rs(i * 3)) * 78; oval(c, i % 2 ? "#6f8a42" : "#5a7436", x + Math.cos(a) * r, y - 8 + Math.sin(a) * r * 0.19, 5, 2.4); }
  M.agac(c, x, y, h, mv, 5); cinarGovde(c, x, y - 4, h, s);
}
function kerevet(c, s) {
  const { x0, x1, y, h } = KEREVET, d = 30, kar = s === "kis"; golge(c, (x0 + x1) / 2 + 8, y + 4, (x1 - x0) * 0.56, 12, 0.34); for (const [a, b] of [[x0 + 8, y], [x1 - 8, y], [x0 + 16, y - d], [x1 - 16, y - d]]) kut(c, yatay(c, a - 4, a + 4, "#8a5e38", "#4a2e18"), a - 4, b - h, 8, h);
  cokgen(c, "#a8794a", [[x0 + 10, y - h - d], [x1 - 10, y - h - d], [x1, y - h], [x0, y - h]]); if (kar) cokgen(c, "#f2f5f8", [[x0 + 10, y - h - d - 3], [x1 - 10, y - h - d - 3], [x1, y - h - 2], [x0, y - h - 2]]); else { cokgen(c, "#7a2430", [[x0 + 16, y - h - d + 3], [x1 - 16, y - h - d + 3], [x1 - 8, y - h - 3], [x0 + 8, y - h - 3]]); cokgen(c, "#d8b86a", [[x0 + 22, y - h - d + 6], [x1 - 22, y - h - d + 6], [x1 - 15, y - h - 6], [x0 + 15, y - h - 6]]); cokgen(c, "#274a6e", [[x0 + 26, y - h - d + 8], [x1 - 26, y - h - d + 8], [x1 - 20, y - h - 8], [x0 + 20, y - h - 8]]); for (let i = 0; i < 9; i++) { const a = x0 + 32 + i * (x1 - x0 - 64) / 8; oval(c, i % 2 ? "#d8b86a" : "#b8434a", a, y - h - d / 2, 7, 3.2); oval(c, "#274a6e", a, y - h - d / 2, 3, 1.4); } }
  kut(c, dusey(c, y - h, y - h + 8, "#b98654", "#6a4224"), x0, y - h, x1 - x0, 8);
}
function arkaDur(c, s, islak, cam) {
  duvar(c, s); yer(c, s, islak); medrese(c, s);
  golge(c, CAMI.x + 10, CAMI.y + 4, 215, 9, 0.3); cami(c, CAMI.x, CAMI.y, CAMI.s, { kar: s === "kis", toh: 4, isik: k => { cam.push([CAMI.x + k * CAMI.s - 8, CAMI.y - CAMI.s * 0.326, 16, 28, Math.round(k * 50) + 40]); return false; } });
  { const a = CAMI.x, b = CAMI.y; for (const [i, h] of [[0, 8], [1, 4]]) kut(c, dusey(c, b - h, b + 3 - h * 0.2, "#efe5cb", "#a89a78"), a - 176 - i * 8, b - h + 4, 352 + i * 16, 5); for (let i = 0; i < 9; i++) { const X = a - 34 + (i % 5) * 9 + (i > 4 ? 40 : 0); oval(c, ["#7a2a1e", "#c98a2e", "#5a3a22"][i % 3], X, b - 1, 3, 1.2); oval(c, ["#7a2a1e", "#c98a2e", "#5a3a22"][i % 3], X + 3.6, b - 1, 3, 1.2); } }   // eşikte pabuçlar
  cinar(c, s); kerevet(c, s);
}

// ============================================================ şadırvan: sekizgen mermer hazne, sütunlar üstünde geniş ahşap saçak, kurşun kubbe
export const SAD = { x: 720, z: 14.1 }, SX = (SAD.x - 600) * 14.1 / 900;
const kose = (R, h, i, dz = 0) => { const a = (i + 0.5) * TAU / 8; return P(SX + R * Math.sin(a), h, SAD.z - R * Math.cos(a) + dz); };   // i = 0 ve 7: bize bakan yüz
function sadirvanArka(c, s) {
  const y = P(0, 0, SAD.z)[1]; golge(c, SAD.x + 14, y + 10, 200, 40, 0.24); cokgen(c, "#b8aa88", [0, 1, 2, 3, 4, 5, 6, 7].map(i => kose(2.5, 0.0, i))); cokgen(c, "#dccfae", [0, 1, 2, 3, 4, 5, 6, 7].map(i => kose(2.5, 0.1, i)));
  for (const i of [3, 4, 2, 5]) { const a = kose(1.95, 0.1, i), b = kose(1.95, 2.5, i), k = B.m(SAD.z + 1.4); M.sutun(c, a[0], b[1], a[1], k * 0.1, { damar: false, golge: false }); }
}
function sadirvanHazne(c) {
  const R = 1.35, yuz = [[2, 1], [5, 6], [1, 0], [6, 7], [0, 7]];   // arkadan öne görünen yüzler
  cokgen(c, "#9a8c6c", [0, 1, 2, 3, 4, 5, 6, 7].map(i => kose(R + 0.42, 0.12, i)));   // su oluğu
  cokgen(c, "#6c98a2", [0, 1, 2, 3, 4, 5, 6, 7].map(i => kose(R + 0.36, 0.13, i)));
  for (const [i, j] of yuz) { const a = kose(R, 0.1, i), b = kose(R, 0.1, j), p = kose(R, 1.2, i), q = kose(R, 1.2, j), sol = a[0] < b[0] ? [a, b, q, p] : [b, a, p, q], yan = i === 0 && j === 7 ? 0 : sol[0][0] + sol[1][0] < SAD.x * 2 ? -1 : 1, r = yan === 0 ? "#efe8d6" : yan < 0 ? "#f6f0e0" : "#cfc4aa";
    cokgen(c, dusey(c, sol[3][1], sol[0][1], acik(r, 0.1), koyu(r, 0.1)), sol, "rgba(90,72,48,.5)", 1); const L = (u, v) => [sol[0][0] + (sol[1][0] - sol[0][0]) * u, sol[0][1] + (sol[1][1] - sol[0][1]) * u + ((sol[3][1] + (sol[2][1] - sol[3][1]) * u) - (sol[0][1] + (sol[1][1] - sol[0][1]) * u)) * v], w = Math.abs(sol[1][0] - sol[0][0]);
    if (w > 14) { c.strokeStyle = "rgba(120,98,62,.75)"; c.lineWidth = 1.5; const a1 = L(0.14, 0.1), b1 = L(0.86, 0.1), t = L(0.5, 0.9), u1 = L(0.14, 0.56), u2 = L(0.86, 0.56); c.beginPath(); c.moveTo(...a1); c.lineTo(...u1); c.quadraticCurveTo(u1[0] + w * 0.04, t[1] + 6, ...t); c.quadraticCurveTo(u2[0] - w * 0.04, t[1] + 6, ...u2); c.lineTo(...b1); c.closePath(); c.fillStyle = "rgba(160,136,96,.18)"; c.fill(); c.stroke(); const m = L(0.5, 0.64); for (let k = 0; k < 6; k++) { const g = k / 6 * TAU; oval(c, "rgba(140,112,70,.55)", m[0] + Math.cos(g) * w * 0.07, m[1] + Math.sin(g) * 5, w * 0.035, 2.6); } oval(c, "#c8952e", m[0], m[1], w * 0.03, 2); const l = L(0.5, 0.38); kut(c, "#b0802c", l[0] - 2.4, l[1] - 3, 4.8, 9); oval(c, "#e6bc5a", l[0], l[1] - 4, 4.4, 2.2); } }
  cokgen(c, "#f6f0e2", [0, 1, 2, 3, 4, 5, 6, 7].map(i => kose(R + 0.06, 1.24, i)), "rgba(90,72,48,.5)", 1); cokgen(c, "#4f8ea0", [0, 1, 2, 3, 4, 5, 6, 7].map(i => kose(R - 0.14, 1.22, i)));
  { const k = B.m(SAD.z), [x, y] = P(SX, 1.22, SAD.z); kut(c, yatay(c, x - 8, x + 8, "#f4eedc", "#b8aa88"), x - 7, y - k * 0.42, 14, k * 0.4); oval(c, "#cfc4aa", x, y - k * 0.42, 30, 7); oval(c, "#f2ecdc", x, y - k * 0.45, 30, 7); oval(c, "#6fa8b8", x, y - k * 0.45, 24, 5); }
}
function sadirvanOn(c, s) {
  const kar = s === "kis", K = kar ? "#eef2f6" : "#8792a0"; for (const i of [1, 6, 0, 7]) { const a = kose(1.95, 0.1, i), b = kose(1.95, 2.5, i), k = B.m(SAD.z - 1.6); M.sutun(c, a[0], b[1], a[1], k * 0.1, { golge: false }); }
  // saçağın altı, boyalı alınlık, kurşun örtü
  const S = [0, 1, 2, 3, 4, 5, 6, 7], alt = i => kose(2.55, 2.42, i), ust = i => kose(2.55, 2.66, i), ic = i => kose(1.32, 3.12, i); cokgen(c, "#5a3a20", S.map(alt));
  for (const [i, j] of [[3, 2], [4, 5], [2, 1], [5, 6]]) cokgen(c, koyu(K, i === 3 || i === 2 ? 0.06 : 0.3), [ust(i), ust(j), ic(j), ic(i)]);
  for (const [i, j] of [[1, 0], [6, 7], [0, 7]]) { const a = ust(i), b = ust(j), p = ic(i), q = ic(j), r = i === 0 ? K : i === 1 ? koyu(K, 0.24) : acik(K, 0.2); cokgen(c, r, [a, b, q, p]); for (let n = 1; n < 6; n++) { const u = n / 6; cizgi(c, kar ? "rgba(120,134,152,.35)" : "rgba(38,46,58,.4)", 0.9, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); } }
  for (const [i, j] of [[1, 2], [6, 5], [0, 1], [7, 6], [7, 0]]) { const a = alt(i), b = alt(j), p = ust(i), q = ust(j); cokgen(c, i === 7 && !j ? "#8a5a30" : j === 1 || j === 2 ? "#6a4224" : "#9a6a3a", [a, b, q, p]); const n = Math.max(3, Math.round(Math.abs(b[0] - a[0]) / 13)); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * u, y = (a[1] + (b[1] - a[1]) * u + p[1] + (q[1] - p[1]) * u) / 2; oval(c, k % 2 ? "#e0b04a" : "#2f7f86", x, y, 3.6, 4.4); oval(c, k % 2 ? "#a8323c" : "#f0e2c0", x, y, 1.5, 1.8); } cizgi(c, "#e0b04a", 1.6, a, b); }
  { const [x, y] = P(SX, 3.12, SAD.z), k = B.m(SAD.z); M.kubbe(c, x, y - k * 0.16, k * 1.24, { kasnak: k * 0.26, y: 0.72, kar, al: 0.3 }); }
}
function su(c, t) {   // musluklardan ince ince akan su
  for (const [i, j] of [[1, 0], [6, 7], [0, 7]]) { const a = kose(1.35, 0.52, i), b = kose(1.35, 0.52, j), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, p = kose(1.6, 0.14, i), q = kose(1.6, 0.14, j), X = (p[0] + q[0]) / 2, Y = (p[1] + q[1]) / 2; c.strokeStyle = "rgba(196,228,238,.95)"; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(X, y + 4, X + Math.sin(t * 9 + i) * 0.7, Y); c.stroke(); for (let n = 0; n < 2; n++) { const v = (t * 1.3 + n * 0.5 + i * 0.2) % 1; c.strokeStyle = `rgba(236,248,252,${0.8 * (1 - v)})`; c.lineWidth = 1.1; c.beginPath(); c.ellipse(X, Y, 3 + v * 11, 1 + v * 3, 0, 0, TAU); c.stroke(); } }
  const [x, y] = P(SX, 1.22, SAD.z), k = B.m(SAD.z); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; c.strokeStyle = "rgba(214,238,246,.7)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(x + Math.cos(a) * 26, y - k * 0.45 + Math.sin(a) * 6); c.quadraticCurveTo(x + Math.cos(a) * 36, y - k * 0.4 + Math.sin(a) * 8, x + Math.cos(a) * 40, y + Math.sin(a) * 12); c.stroke(); }
}

// ============================================================ caminin içi: kıble duvarı, mihrap, minber, kandil halkası, saf halıları
export const IC = derin(600, 262, 900, 3.4), ZK = 12.4;   // y'de 1 m = (y − 262) / 3.4 · yetişkin (y − 262) · 0.529
const PEN = [[-5.2, 0.9, 1.15, 2.05], [-2.75, 0.9, 1.15, 2.05], [2.75, 0.9, 1.15, 2.05], [5.2, 0.9, 1.15, 2.05]];
function icDur(c, s, gece) {
  const k = B.m(1) / ZK, X = x => 600 + x * k, Y = h => 262 + (3.4 - h) * k, x0 = X(-7), x1 = X(7), y1 = Y(0), DV = "#e6dcc4", mv = mvs(s);
  // yan duvarlar (kaba), tavan karanlığı
  kut(c, "#d2c5a4", 0, 0, W, H); for (const d of [-1, 1]) { const a = d < 0 ? x0 : x1, b = d < 0 ? 0 : W; c.fillStyle = yatay(c, Math.min(a, b), Math.max(a, b), ...(d < 0 ? ["#a8987a", "#cdbf9d"] : ["#c4b593", "#8f8062"])); c.beginPath(); c.moveTo(a, 0); c.lineTo(b, 0); c.lineTo(b, 262 + (y1 - 262) * (600 / (x1 - 600))); c.lineTo(a, y1); c.closePath(); c.fill(); }
  M.siva(c, x0, 0, x1 - x0, y1, DV, 3, 4); kut(c, dusey(c, 0, 150, "rgba(60,36,20,.42)", "rgba(60,36,20,0)"), x0, 0, x1 - x0, 150);
  // alt kısım: çini, üstünde kuşak
  M.cini(c, x0, Y(2.5), x1 - x0, y1 - Y(2.5), 19, 0, 3); M.ciniBordur(c, x0, Y(2.72), x1 - x0, 0.22 * k); kut(c, "#d8b45a", x0, Y(2.75), x1 - x0, 2.4); M.mermer(c, x0, Y(0.28), x1 - x0, y1 - Y(0.28), "#e2dac8", 3, 4);
  for (const [x, h, w, b] of PEN) M.pencere(c, X(x) - w * k / 2, Y(h + b), w * k, b * k, { mv: gece ? "gece" : mv, toh: Math.round(x * 3 + 20), sove: 7 });
  for (const x of [-5.2, -2.75, 0, 2.75, 5.2]) M.revzen(c, X(x) - 30, 0 - (x ? 0 : 6), 60, 78, Math.round(x + 9), { gece });
  kalem(c, x0, x1, Y(4.66), 22); for (const x of [-4, 4]) { const a = X(x), b = Y(3.66), q = 0.52 * k; for (const [e, f] of [[1.08, "#c9a24a"], [1, "#7a2430"], [0.86, "#e9dcb8"], [0.78, "#1f4f6a"]]) oval(c, f, a, b, q * e, q * e); for (let i = 0; i < 8; i++) { const g = i / 8 * TAU, m = [a + Math.cos(g) * q * 0.5, b + Math.sin(g) * q * 0.5]; oval(c, i % 2 ? "#e9dcb8" : "#c8433e", m[0], m[1], q * 0.15, q * 0.15); oval(c, "#d8b45a", m[0], m[1], q * 0.06, q * 0.06); cizgi(c, "#6fb0a4", 1.6, [a + Math.cos(g + 0.39) * q * 0.22, b + Math.sin(g + 0.39) * q * 0.22], [a + Math.cos(g + 0.39) * q * 0.68, b + Math.sin(g + 0.39) * q * 0.68]); } oval(c, "#e9dcb8", a, b, q * 0.2, q * 0.2); oval(c, "#c8433e", a, b, q * 0.1, q * 0.1); }   // duvarda kalem işi: çiçekli iki göbek ve kuşak
  // mihrap: mermer söve, mukarnaslı niş, çini alınlık, iki yanında şamdan
  { const w = 1.36 * k, t = Y(4.15); kut(c, "rgba(40,20,10,.3)", 600 - w + 5, t + 5, w * 2, y1 - t); M.mermer(c, 600 - w, t, w * 2, y1 - t, "#efe8d8", 3, 7); c.strokeStyle = "#c9a24a"; c.lineWidth = 3; c.strokeRect(600 - w + 7, t + 7, w * 2 - 14, y1 - t); M.cini(c, 600 - w + 14, t + 14, w * 2 - 28, 46, 23, 1, 2); c.strokeStyle = "#d8b45a"; c.lineWidth = 2; c.strokeRect(600 - w + 14, t + 14, w * 2 - 28, 46);
    const n = 0.66 * k, u = Y(3.2), z = Y(2.15); c.fillStyle = yatay(c, 600 - n, 600 + n, "#5a7f86", [0.3, "#a8c4bc"], [0.6, "#7a9f9f"], [1, "#2f5560"]); M.kemerYol(c, 600 - n, 600 + n, u, z, y1); c.fill(); kirp(c, () => M.kemerYol(c, 600 - n, 600 + n, u, z, y1), () => { for (let j = 0; j < 5; j++) { const yy = u + 12 + j * 11, e = 8 + j * 9; for (let i = -Math.floor(e / 10); i <= Math.floor(e / 10); i++) { c.fillStyle = (i + j) % 2 ? "#f0e8d4" : "#d8b45a"; c.beginPath(); c.moveTo(600 + i * 10 - 5, yy); c.quadraticCurveTo(600 + i * 10, yy + 12, 600 + i * 10 + 5, yy); c.closePath(); c.fill(); } } kut(c, yatay(c, 600 - n, 600 + n, "rgba(10,30,40,.45)", [0.35, "rgba(255,255,255,.12)"], [1, "rgba(10,30,40,.5)"]), 600 - n, u, n * 2, y1 - u); const y2 = Y(1.35); for (let i = 0; i < 5; i++) { const q = 600 - n + (i + 0.5) * n * 2 / 5; c.strokeStyle = "rgba(240,226,190,.5)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(q, y1); c.lineTo(q, y2); c.stroke(); } }); c.strokeStyle = "#c9a24a"; c.lineWidth = 2.6; M.kemerYol(c, 600 - n, 600 + n, u, z, y1); c.stroke(); for (const d of [-1, 1]) { const x = 600 + d * (n + 13); kut(c, yatay(c, x - 6, x + 6, "#f6f0e0", "#a89a78"), x - 5, z, 10, y1 - z); kut(c, "#d8b45a", x - 7, z - 5, 14, 7); }
    cokgen(c, dusey(c, t - 34, t, "#f2ecdc", "#cfc4aa"), [[600 - w, t], [600 - w * 0.5, t - 22], [600, t - 40], [600 + w * 0.5, t - 22], [600 + w, t]], "#c9a24a", 2); oval(c, "#1f6f8c", 600, t - 15, 11, 11); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; oval(c, "#f0d68a", 600 + Math.cos(a) * 7, t - 15 + Math.sin(a) * 7, 2, 2); } }
  // minber: sağda, kapısı bize dönük; ardında yükselen basamaklar ve külahı
  { const zA = 8.6, zB = 11.9, xa = 2.95, xb = 4.05, p = (x, h, z) => IC.P(x, h, z), M1 = "#ece4d2"; cokgen(c, "rgba(40,20,10,.26)", [p(xa - 0.1, 0, zA), p(xb + 0.7, 0, zA), p(xb + 0.7, 0, zB), p(xa, 0, zB)]);
    cokgen(c, yatay(c, p(xa, 0, zA)[0], p(xa, 0, zB)[0] + 2, "#dcd2bc", "#f4eee0"), [p(xa, 0, zA), p(xa, 0, zB), p(xa, 3, zB), p(xa, 1.0, zA)], "rgba(120,98,62,.6)", 1.4);
    for (let i = 10; i >= 0; i--) { const u = i / 11, v = (i + 1) / 11, z0 = zA + (zB - zA) * u, z1 = zA + (zB - zA) * v, h0 = 1 + 2 * u, h1 = 1 + 2 * v; cokgen(c, dusey(c, p(0, h1, z1)[1], p(0, h0, z0)[1], "#b9ab8d", "#cfc2a4"), [p(xa, h1, z1), p(xb, h1, z1), p(xb, h1, z0), p(xa, h1, z0)]); cokgen(c, "#eee6d4", [p(xa, h1, z0), p(xb, h1, z0), p(xb, h0, z0), p(xa, h0, z0)], "rgba(110,88,54,.4)", 0.7); }
    { const [a, b] = [p(xa, 0.4, 10.9), p(xa, 0.4, 9.6)]; for (const q of [a, b]) { oval(c, "rgba(31,111,140,.7)", q[0], q[1] - 12, 9, 13); oval(c, "#f0e2bc", q[0], q[1] - 12, 4, 6); } } cokgen(c, "#c9a24a", [p(xa, 1.0, zA), p(xa, 3, zB), p(xa, 3.12, zB), p(xa, 1.12, zA)]); cokgen(c, "rgba(214,204,180,.9)", [p(xa, 1.12, zA), p(xa, 3.12, zB), p(xa, 3.7, zB), p(xa, 1.7, zA)], "rgba(120,98,62,.7)", 1.2); for (let i = 1; i < 12; i++) { const u = i / 12, z = zA + (zB - zA) * u, h = 1.12 + 2 * u; cizgi(c, "rgba(110,88,54,.6)", 1.3, p(xa, h, z), p(xa, h + 0.56, z)); }
    { const a = p(xa, 3, zB), b = p(xb, 3, zB), w = b[0] - a[0], y0 = p(0, 3.78, zB)[1], y1 = p(0, 4.72, zB)[1], y2 = p(0, 5.2, zB)[1], t = p((xa + xb) / 2, 6.25, zB), S = "#7d4a46"; kut(c, "rgba(60,36,20,.2)", a[0] + 5, y2, w + 6, a[1] - y2 + 40); kut(c, dusey(c, y1, y0, "#d8ccb2", "#e8dfca"), a[0], y1, w, y0 - y1);
      M.mermer(c, a[0] - 2, y0, w + 4, a[1] - y0 + 3, "#efe8d8", 2, 5); c.strokeStyle = "#c9a24a"; c.lineWidth = 1.8; c.strokeRect(a[0] + 4, y0 + 6, w - 8, a[1] - y0 - 8); for (let i = 0; i < 3; i++) { const X = a[0] + w * (0.2 + 0.3 * i), Y = (y0 + a[1]) / 2; oval(c, "rgba(31,111,140,.75)", X, Y, 9, 13); oval(c, "#f0e2bc", X, Y, 4, 6); }
      c.fillStyle = dusey(c, y2, y1, "#f4eede", "#dcd0b6"); c.beginPath(); c.rect(a[0] - 3, y2, w + 6, y0 - y2); M.kemerYol(c, a[0] + 5, b[0] - 5, y1 - 14, y1 + 12, y0, 1); c.fill("evenodd"); c.strokeStyle = "#c9a24a"; c.lineWidth = 1.6; M.kemerYol(c, a[0] + 5, b[0] - 5, y1 - 14, y1 + 12, y0); c.stroke(); for (const X of [a[0] + 1, b[0] - 1]) { kut(c, yatay(c, X - 5, X + 5, acik(S, 0.3), [0.4, S], [1, koyu(S, 0.4)]), X - 4.6, y1 + 8, 9.2, y0 - y1 - 8); kut(c, "#d8b45a", X - 6.4, y1 + 5, 12.8, 5); kut(c, "#d8b45a", X - 6, y0 - 4, 12, 4); } M.ciniBordur(c, a[0] - 3, y2, w + 6, 13);
      const A = a[0] - 9, D = b[0] + 9; cokgen(c, yatay(c, A, D, "#3a7f96", [0.3, "#7fc0c8"], [1, "#1d4f66"]), [[A, y2], [D, y2], t]); for (const q of [0.18, 0.34, 0.5, 0.66, 0.82]) cizgi(c, "rgba(240,226,190,.5)", 1.2, [A + (D - A) * q, y2], t); cizgi(c, "#d8b45a", 3, [A - 2, y2], [D + 2, y2]); M.alem(c, t[0], t[1] + 3, 22); }
    { const a = p(xa, 0, zA), b = p(xb, 0, zA), t = p(0, 2.75, zA)[1], w = b[0] - a[0]; M.mermer(c, a[0], t, w, a[1] - t, M1, 3, 9); c.strokeStyle = "#c9a24a"; c.lineWidth = 2.4; c.strokeRect(a[0] + 3, t + 3, w - 6, a[1] - t - 3); c.fillStyle = "#4a3222"; M.kemerYol(c, a[0] + 17, b[0] - 17, t + 40, t + 76, a[1]); c.fill(); kirp(c, () => M.kemerYol(c, a[0] + 17, b[0] - 17, t + 40, t + 76, a[1]), () => { for (let i = 0; i < 6; i++) { const h = 0.24 * i, z = zA + 0.3 * i, q = p(0, h + 0.24, z)[1]; kut(c, dusey(c, q, q + 22, "#f0e8d6", "#a89a7c"), a[0], q, w, 24); } c.fillStyle = yatay(c, a[0], b[0], "#1f5a46", [0.3, "#3a8a68"], [0.6, "#1f5a46"], [1, "#123a2c"]); c.beginPath(); c.moveTo(a[0], t + 30); c.lineTo(b[0], t + 30); c.quadraticCurveTo(b[0] - 14, t + 90, b[0] - 20, a[1] - 34); c.lineTo(b[0], a[1] - 34); c.lineTo(b[0], t); c.lineTo(a[0], t); c.closePath(); c.fill(); }); M.cini(c, a[0] + 14, t + 9, w - 28, 22, 11, 1, 4); cokgen(c, dusey(c, t - 26, t, "#f6f0e2", "#cfc4aa"), [[a[0] - 5, t], [a[0] + w / 2, t - 26], [b[0] + 5, t]], "#c9a24a", 1.8); } }
  // yer: kırmızı saf halıları, her safın ucunda ince bordür
  { const L = [12.4, 11, 9.7, 8.4, 7.2, 6.1, 5.4, 4.6]; kut(c, "#5a1a22", 0, y1, W, H - y1); for (let i = 0; i < L.length - 1; i++) { const a = IC.P(0, 0, L[i])[1], b = IC.P(0, 0, L[i + 1])[1], ka = 900 / L[i], kb = 900 / L[i + 1]; cokgen(c, dusey(c, a, b, i % 2 ? "#7a2430" : "#86283a", i % 2 ? "#8f2c3a" : "#98303f"), [[600 - 7 * ka, a], [600 + 7 * ka, a], [600 + 7 * kb, b], [600 - 7 * kb, b]]); const q = b - (b - a) * 0.16; cokgen(c, "#1f3f66", [[600 - 7 * (ka + (kb - ka) * 0.84), q], [600 + 7 * (ka + (kb - ka) * 0.84), q], [600 + 7 * kb, b], [600 - 7 * kb, b]]); cizgi(c, "#d8b45a", (b - a) * 0.03, [0, q], [W, q]); for (let j = -9; j <= 9; j++) { const x = j * 0.72, u = (ka + kb) / 2; const px = 600 + x * u, py = a + (b - a) * 0.46, w = u * 0.24, h = (b - a) * 0.3; c.fillStyle = "rgba(216,180,90,.55)"; c.beginPath(); c.moveTo(px - w, py + h); c.lineTo(px - w, py - h * 0.2); c.quadraticCurveTo(px - w * 0.6, py - h * 0.9, px, py - h * 1.1); c.quadraticCurveTo(px + w * 0.6, py - h * 0.9, px + w, py - h * 0.2); c.lineTo(px + w, py + h); c.closePath(); c.fill(); c.fillStyle = i % 2 ? "#7f2634" : "#8c2a3b"; c.beginPath(); c.moveTo(px - w * 0.82, py + h); c.lineTo(px - w * 0.82, py - h * 0.12); c.quadraticCurveTo(px - w * 0.5, py - h * 0.76, px, py - h * 0.92); c.quadraticCurveTo(px + w * 0.5, py - h * 0.76, px + w * 0.82, py - h * 0.12); c.lineTo(px + w * 0.82, py + h); c.closePath(); c.fill(); oval(c, "rgba(216,180,90,.6)", px, py + h * 0.1, w * 0.2, h * 0.2); } } }
  // iri sütunlar: kubbeyi taşıyan iki fil ayağı ve kemerin başlangıcı
  for (const d of [-1, 1]) { const z = 8, u = 900 / z, a = 600 + d * 5.3 * u, w = 0.62 * u, yy = IC.P(0, 0, z)[1]; golge(c, a + 16, yy, w * 1.3, 12, 0.36); kut(c, yatay(c, a - w, a + w, "#b8aa88", [0.28, "#f0e6cc"], [0.6, "#dccfae"], [1, "#8f8062"]), a - w, 0, w * 2, yy); M.tasDuvar(c, a - w, 0, w * 2, yy, "#ddd0b0", 26, d + 6); kut(c, yatay(c, a - w, a + w, "rgba(255,248,224,.3)", [0.5, "rgba(50,24,10,0)"], [1, "rgba(50,24,10,.46)"]), a - w, 0, w * 2, yy); M.ciniBordur(c, a - w, yy - 230, w * 2, 26); kut(c, "#e9dfc8", a - w - 7, yy - 26, w * 2 + 14, 27); kut(c, "rgba(50,24,10,.24)", a - w - 7, yy - 3, w * 2 + 14, 4); }
}
export const HALKA = { x: 600, y: 118, a: 250 };
function kandilHalkasi(c, t, gece) {   // demir halkaya dizilmiş cam kandiller; tavandan zincirle iner
  const { x, y, a } = HALKA, q = 0.13, n = 18; for (const i of [2, 7, 11, 16]) { const g = i / n * TAU; cizgi(c, "rgba(60,44,30,.8)", 1.6, [x, -10], [x + Math.cos(g) * a, y + Math.sin(g) * a * q]); }
  const ciz = on => { for (let i = 0; i < n; i++) { const g = i / n * TAU; if ((Math.sin(g) > 0) !== on) continue; const X = x + Math.cos(g) * a, Y = y + Math.sin(g) * a * q, k = 1 + Math.sin(g) * 0.1, f = 0.85 + 0.15 * Math.sin(t * 7 + i * 2.3); cizgi(c, "#3a3030", 1.1, [X, Y], [X, Y + 8 * k]); c.fillStyle = "rgba(196,224,226,.5)"; c.beginPath(); c.moveTo(X - 6 * k, Y + 8 * k); c.quadraticCurveTo(X - 7 * k, Y + 20 * k, X, Y + 24 * k); c.quadraticCurveTo(X + 7 * k, Y + 20 * k, X + 6 * k, Y + 8 * k); c.closePath(); c.fill(); c.strokeStyle = "rgba(240,252,252,.7)"; c.lineWidth = 0.9; c.stroke(); oval(c, `rgba(255,196,96,${f})`, X, Y + 15 * k, 2.6 * k, 4.6 * k); isik(c, X, Y + 15 * k, 26, "255,196,100", (gece ? 0.42 : 0.2) * f); } }; ciz(false); c.strokeStyle = "#3a3030"; c.lineWidth = 3.4; c.beginPath(); c.ellipse(x, y, a, a * q, 0, 0, TAU); c.stroke(); c.strokeStyle = "rgba(216,180,90,.6)"; c.lineWidth = 1; c.stroke(); ciz(true);
}

// ============================================================ sahneler
const FY = 0.95, CAM = {}, YAKIN = { revak: [640, 360, 560, 335], cinar: [20, 415, 600, 385] };
const hedef = () => /^talebe/.test(SEHIR.an) ? { id: "revak", x: 925, yatay: [2.45, 512], dikey: [2.5, 527] } : /^hamdi/.test(SEHIR.an) ? { id: "cinar", x: 318, yatay: [2.05, 562], dikey: [2.1, 606] } : null;
export const kameraCami = (w, h) => yaklas(w, h, hedef(), FY);
addFlat("sehir_cami", c => {
  const { ctx, t, m } = c, s = mevsimAdi(), islak = SEAS.wx === "yagmur", ad = `${s}|${islak}`, yk = hedef(), T = ctx.getTransform(), yakin = yk && T.a * (YAKIN[yk.id][2] - 12) > (ctx.canvas ? ctx.canvas.width : 0) ? YAKIN[yk.id] : null;
  c.T = SEHIR.at ? Math.max(0, t - SEHIR.at) : t; c.s = s; c.yagmur = islak;
  const parca = (ek, x, y, w, h, ciz) => { ctx.save(); ctx.translate(x, y); M.sabit(ctx, ek, w, h, z => { z.translate(-x, -y); ciz(z); }); ctx.restore(); };
  if (yakin) { sky(ctx, m, 0, 0, W, 480, t); kutahya(ctx, { x0: -60, x1: 1260, y: 506, tepe: 330, ev: 40, sira: 3, cami: null, isik: c.day < 0.4, toh: 9 }); parca(`cami|${ad}|${yk.id}`, ...yakin, z => arkaDur(z, s, islak, [])); }
  else {
    sky(ctx, m, 0, 0, W, 500, t); kutahya(ctx, { x0: -60, x1: 1260, y: 506, tepe: 330, ev: 40, sira: 3, cami: null, isik: c.day < 0.4, toh: 9 }); camOrt(ctx, -20, 150, 390, 430); camOrt(ctx, 270, 250, 420, 320); camOrt(ctx, 740, 380, 480, 200); camOrt(ctx, 566, 392, 330, 160);
    M.sabit(ctx, `cami|${ad}`, W, H, z => { const L = []; arkaDur(z, s, islak, L); CAM[s] = L; });
    if (CAMLAR.q && CAM[s]) for (const [x, y, w, h, k] of CAM[s]) CAMLAR.q.push([T.a * x + T.e, T.d * y + T.f, T.a * w, T.d * h, k]);
  }
  kurbunda(c, yakin ? yk.id : "");   // uzaktakiler: kubbedeki güvercinler, müezzin, revaktakiler, camiye girip çıkanlar
  if (!yakin || yk.id === "revak") { if (!yakin) { parca(`camisad1|${s}`, 480, 380, 480, 360, z => { sadirvanArka(z, s); sadirvanHazne(z); }); su(ctx, t); parca(`camisad2|${s}`, 480, 380, 480, 360, z => sadirvanOn(z, s)); } }
  if (c.day < 0.5) { for (const [x, y, r] of [[CAMI.x - 65, 500, 60], [CAMI.x + 65, 500, 60], [MED.x0 + 190, 486, 80], [MED.x0 + 380, 486, 80], [SAD.x, 540, 150]]) { oval(ctx, "#ffd87a", x, y, 4, 6); c.lamps.push([x, y, r]); } }
  avludakiler(c, yakin ? yk.id : "");
}, FY);
addFlat("sehir_camiic", c => {
  const { ctx, t } = c, s = mevsimAdi(), gece = c.day < 0.35; c.T = SEHIR.at ? Math.max(0, t - SEHIR.at) : t; c.s = s;
  M.sabit(ctx, `camiic|${s}|${gece}`, W, H, z => icDur(z, s, gece)); if (!gece) for (const [x, , w] of PEN) { const k = 900 / ZK, X = 600 + x * k; M.huzme(ctx, [X - w * k / 2, X + w * k / 2, 262 + (3.4 - 2.95) * k], [X + 10, X + 150, 640], 0.13); }
  icerdekiler(c); kandilHalkasi(ctx, t, gece); c.lamps.push([600, 130, 330]); if (gece) c.lamps.push([600, 430, 260]);
}, 0.32, true);
KEMER.sehir_camiic = [0, 1200, 0, 100, 330];
