// sehirhan.js (2.71): Kütahya'daki kervansarayın avlusu (sehir_han), 1200 × 800. Büyük kapıdan içeri bakılır.
// Ölçü derin.js'ten: ufuk 424, göz 3.2 m; y'de 1 m = (y − 424) / 3.2 birim, ayağı y'de basan yetişkin (y − 424) · 0.5625.
// Sıra: gök · çatılar, iki katlı revaklar, avlu, köşk mescit (duran resim) · bacaların dumanı · revaktakiler, develer, ocak başı (hanhalk.js)
import { addFlat, SEAS, sky } from "./flat.js";
import * as M from "./mimari.js";
import { derin } from "./derin.js";
import { mevsimAdi } from "./kutahya.js";
import { cesme, cesmeOn } from "./eserart.js";
import { acikCuval, sepet, kup } from "./icmekan.js";
import { deveCiz, DEVE_TUY } from "./deve.js";
import { CAMLAR } from "./zengin.js";
import { SEHIR, yaklas } from "./sehiran.js";
import { hancilar } from "./hanhalk.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800, UFUK = 424;
export const B = derin(600, UFUK, 900, 3.2), P = B.P, BI = derin(600, UFUK, 900, 3.2, 130);   // BI: yakındaki küçük kilimler için ince doku
const ZA = 16.4, ZI = 19.2, XK = 8.1, G = 2.7, kA = 900 / ZA, kI = 900 / ZI, ya = h => UFUK + (3.2 - h) * kA, yi = h => UFUK + (3.2 - h) * kI, xa = X => 600 + X * kA, xi = X => 600 + X * kI;
const golge = (c, x, y, a, b = a * 0.18, k = 0.26) => oval(c, `rgba(26,14,6,${k})`, x, y, a, b), ara = (a, b, u) => a + (b - a) * u;
export const GOZ = [0, 1, 2, 3, 4, 5].map(i => xa(-XK + G * i));   // revağın gözlerinin sol kenarı (her göz 148 birim)
export const BACA = [-6.7, -4, -1.2, 1.5, 4.2, 6.9].map(X => { const p = P(X, 8.7, 17.8); return [p[0], p[1] - 62]; });
export const CESME = [112, 634, 118], OCAK = { x: 770, y: 704 };

// ============================================================ çatı: alaturka kiremit; T(u, v): u boyunca saçak, v saçaktan mahyaya
function kiremit(c, T, n, sira, kar, r = "#a8583a") {
  cokgen(c, dusey(c, Math.min(T(0, 1)[1], T(1, 1)[1]), Math.max(T(0, 0)[1], T(1, 0)[1]), koyu(r, 0.2), acik(r, 0.05)), [T(0, 0), T(1, 0), T(1, 1), T(0, 1)]);
  for (let j = 0; j < n; j++) for (let i = 0; i < sira; i++) { const u = rs(j * 7 + i * 31 + n); if (u > 0.28 && u < 0.72) continue; cokgen(c, u > 0.5 ? `rgba(255,214,170,${(u - 0.6) * 0.5})` : `rgba(60,16,10,${(0.4 - u) * 0.5})`, [T(j / n, i / sira), T((j + 1) / n, i / sira), T((j + 1) / n, (i + 1) / sira), T(j / n, (i + 1) / sira)]); }
  for (let j = 0; j <= n; j++) { cizgi(c, "rgba(60,18,10,.46)", 1.3, T(j / n, 0), T(j / n, 1)); cizgi(c, "rgba(255,216,172,.22)", 1.5, T((j + 0.4) / n, 0), T((j + 0.4) / n, 1)); } for (let i = 1; i < sira; i++) cizgi(c, "rgba(60,18,10,.3)", 1, T(0, i / sira), T(1, i / sira));
  if (kar) { c.fillStyle = "#f3f6f9"; c.beginPath(); c.moveTo(...T(0, 0.1)); for (let j = 0; j < n; j++) c.lineTo(...T((j + 0.5) / n, 0.03 + rs(j * 3) * 0.14)); c.lineTo(...T(1, 0.1)); c.lineTo(...T(1, 1.04)); c.lineTo(...T(0, 1.04)); c.closePath(); c.fill(); }
  for (let j = 0; j < n; j++) { const p = T((j + 0.5) / n, 0); oval(c, koyu(r, 0.5), p[0], p[1] - 0.4, 4.6, 3.2); oval(c, acik(r, 0.12), p[0], p[1] - 1.6, 4.4, 2.6); }
}
function catilar(c, s) {
  const kar = s === "kis", ust = (X, v) => X * (1 + 2.85 / 7.75 * v); kiremit(c, (u, v) => P(ara(-ust(7.75, v), ust(7.75, v), u), 7.75 + 1.45 * v, 16.05 + 2.85 * v), 72, 6, kar);
  for (const [i, [x, y]] of BACA.entries()) { const w = 25, h = 62; kut(c, yatay(c, x - w / 2, x + w / 2, "#e4d3ac", [0.55, "#c9b68c"], [1, "#8f7b56"]), x - w / 2, y + 6, w, h - 4); M.almasik(c, x - w / 2, y + 14, w, h - 14, "#d2c096", 5, i + 2); kut(c, yatay(c, x - w / 2, x + w / 2, "rgba(255,240,206,.2)", [0.5, "rgba(50,24,10,0)"], [1, "rgba(50,24,10,.4)"]), x - w / 2, y + 14, w, h - 14); for (const q of [-6, 0, 6]) kut(c, "#2a1810", x + q - 1.8, y + 5, 3.6, 8); cokgen(c, kar ? "#f2f5f8" : "#a8583a", [[x - w / 2 - 3, y + 4], [x + w / 2 + 3, y + 4], [x, y - 7]]); kut(c, "#7a3a26", x - w / 2 - 3, y + 3, w + 6, 2.4); }
  for (const d of [-1, 1]) kiremit(c, (u, v) => P(d * ust(7.75, v), 7.75 + 1.45 * v, ara(10.4, 16.05 + 2.85 * v, u)), 26, 6, kar, d < 0 ? "#985034" : "#b0603e");
}
// ============================================================ arka kanat: altta ahır ve ambar, üstte yolcu odaları
const KILIM = [["#8a2a34", "#1f4f6a", "#d8b45a"], ["#2f5f4a", "#a83a30", "#e6d2a0"], ["#7a4a1e", "#274a6e", "#e0c890"]];
function kilim(c, x, y, w, h, no) {   // korkuluğa asılmış dokuma: şeritler, baklavalar, saçak
  const [a, b, d] = KILIM[no % 3]; kut(c, "rgba(30,14,6,.34)", x + 4, y + 3, w, h); kut(c, a, x, y, w, h); for (let i = 0; i < 3; i++) { const Y = y + h * (0.16 + i * 0.3); kut(c, b, x, Y, w, h * 0.17); kut(c, d, x, Y - 1.4, w, 1.6); kut(c, d, x, Y + h * 0.17, w, 1.6); for (let j = 0; j < 5; j++) { const X = x + (j + 0.5) * w / 5, q = h * 0.07; cokgen(c, d, [[X - q * 1.1, Y + h * 0.085], [X, Y + h * 0.085 - q], [X + q * 1.1, Y + h * 0.085], [X, Y + h * 0.085 + q]]); cokgen(c, a, [[X - q * 0.5, Y + h * 0.085], [X, Y + h * 0.085 - q * 0.5], [X + q * 0.5, Y + h * 0.085], [X, Y + h * 0.085 + q * 0.5]]); } } kut(c, yatay(c, x, x + w, "rgba(255,240,206,.14)", [0.5, "rgba(20,8,4,0)"], [1, "rgba(20,8,4,.22)"]), x, y, w, h); for (let X = x + 1; X < x + w; X += 3) cizgi(c, "#e6d8b4", 1, [X, y + h], [X + 0.6, y + h + 5]);
}
export function denk(c, x, y, w, h, r, toh = 1) {   // iplerle sarılmış yük balyası; x sol, y taban
  oval(c, "rgba(20,10,4,.3)", x + w / 2, y, w * 0.56, h * 0.1); c.fillStyle = dusey(c, y - h, y, acik(r, 0.24), [0.4, r], [1, koyu(r, 0.4)]); c.strokeStyle = koyu(r, 0.55); c.lineWidth = Math.max(1, h * 0.03); const q = h * 0.16; c.beginPath(); c.moveTo(x + q, y - h); c.quadraticCurveTo(x + w / 2, y - h * 1.07, x + w - q, y - h); c.quadraticCurveTo(x + w * 1.03, y - h * 0.94, x + w, y - h * 0.5); c.quadraticCurveTo(x + w * 1.02, y - h * 0.04, x + w - q, y); c.lineTo(x + q, y); c.quadraticCurveTo(x - w * 0.02, y - h * 0.04, x, y - h * 0.5); c.quadraticCurveTo(x - w * 0.03, y - h * 0.94, x + q, y - h); c.closePath(); c.fill(); c.stroke();
  for (let i = 0; i < 7; i++) cizgi(c, i % 2 ? "rgba(255,240,206,.16)" : "rgba(30,14,6,.16)", h * 0.03, [x + w * (0.1 + rs(i + toh) * 0.8), y - h * 0.9], [x + w * (0.1 + rs(i * 3 + toh) * 0.8), y - h * 0.1]); c.strokeStyle = "#e0cc9c"; c.lineWidth = Math.max(1.2, h * 0.05); c.beginPath(); for (const u of [0.28, 0.72]) { c.moveTo(x + w * u, y - h * 1.02); c.lineTo(x + w * u, y); } c.moveTo(x, y - h * 0.5); c.lineTo(x + w, y - h * 0.5); c.stroke(); oval(c, "#c2a870", x + w * 0.28, y - h * 0.5, h * 0.05, h * 0.05); oval(c, "#c2a870", x + w * 0.72, y - h * 0.5, h * 0.05, h * 0.05);
}
const rulo = (c, x, y, l, r, a, k = 1) => { kut(c, dusey(c, y - r * 2, y, acik(a, 0.3), [0.45, a], [1, koyu(a, 0.45)]), x, y - r * 2, l, r * 2); for (const u of [0.12, 0.3, 0.7, 0.88]) kut(c, "rgba(236,214,160,.75)", x + l * u, y - r * 2, l * 0.03, r * 2); oval(c, koyu(a, 0.3), x + (k > 0 ? l : 0), y - r, r * 0.42, r); oval(c, "#e6d2a0", x + (k > 0 ? l : 0), y - r, r * 0.24, r * 0.6); oval(c, koyu(a, 0.2), x + (k > 0 ? l : 0), y - r, r * 0.1, r * 0.28); };
const kapiBuyuk = (c, x, w, t, b, acikMi, toh) => { kut(c, "#d9c9a2", x - w - 7, t - 8, w * 2 + 14, b - t + 8); kut(c, "#1c100a", x - w, t, w * 2, b - t); if (acikMi) { kut(c, dusey(c, t, b, "#1c100a", "#4a2e1a"), x - w, t, w * 2, b - t); for (const d of [-1, 1]) { const e = w * 0.34, X = d < 0 ? x - w : x + w - e; M.tahta(c, X, t, e, b - t, "#5a3820", e * 0.5, { dik: 1, uzun: 1, toh }); kut(c, "rgba(14,6,2,.34)", X, t, e, b - t); } } else { M.tahta(c, x - w, t, w * 2, b - t, "#6e4628", w * 0.4, { dik: 1, uzun: 1, toh }); kut(c, "#24140c", x - 1, t, 2, b - t); for (const v of [0.16, 0.5, 0.84]) { kut(c, "rgba(24,10,4,.6)", x - w, t + (b - t) * v, w * 2, 3); for (let i = 0; i < 8; i++) oval(c, "#c9a24a", x - w + (i + 0.5) * w / 4, t + (b - t) * v + 1.5, 1.3); } } };
function arkaKanat(c, s) {
  const kar = s === "kis", x0 = xa(-XK), x1 = xa(XK), T = "#d8c79e", duv = "#cdb98c";
  cokgen(c, dusey(c, ya(7.75) - 7, ya(7.75) + 2, "#3a2414", "#6a4628"), [[xa(-7.75) - 8, ya(7.75) - 7], [xa(7.75) + 8, ya(7.75) - 7], [x1, ya(7.75) + 2], [x0, ya(7.75) + 2]]);   // saçağın altı
  // odaların duvarı: üst kat (sıvalı), alt kat (taş)
  kut(c, "#6a4a30", x0, ya(7.1), x1 - x0, 30); M.siva(c, x0, yi(7.2), x1 - x0, yi(4.2) - yi(7.2), "#d9c7a0", 3, 4); kut(c, dusey(c, yi(7.2), yi(5), "rgba(40,20,8,.62)", "rgba(40,20,8,.16)"), x0, yi(7.2) - 22, x1 - x0, yi(4.2) - yi(7.2) + 22); for (let i = 0; i < 34; i++) { const X = -XK + i * 0.49; cizgi(c, "rgba(30,14,6,.7)", 4, [xa(X), ya(7.02)], [xi(X), yi(7.2)]); }
  M.tasDuvar(c, x0, yi(3.7), x1 - x0, yi(0.15) - yi(3.7), duv, 11, 5); kut(c, dusey(c, yi(3.7), yi(0.6), "rgba(40,20,8,.6)", "rgba(40,20,8,.14)"), x0, yi(3.7), x1 - x0, yi(0.15) - yi(3.7));
  cokgen(c, dusey(c, yi(0.15), ya(0.15), "#8f7c58", "#c9b78e"), [[x0, yi(0.15)], [x1, yi(0.15)], [x1, ya(0.15)], [x0, ya(0.15)]]); cokgen(c, "rgba(40,20,8,.3)", [[x0, yi(0.15)], [x1, yi(0.15)], [x1, yi(0.15) + 7], [x0, yi(0.15) + 7]]);
  for (let i = 0; i < 6; i++) {
    const m = ara(GOZ[i] + 74, xi(-XK + G * (i + 0.5)), 0.4), kp = m - 22, pn = m + 34;   // üst katta: oda kapısı ve kafesli pencere
    { const t = yi(6.15), w = 20; c.fillStyle = "#eadfc0"; M.kemerYol(c, kp - w - 6, kp + w + 6, t - 9, t + 8, yi(4.3)); c.fill(); c.fillStyle = ["#4a2c18", "#5e3a20", "#24140c"][i % 3]; M.kemerYol(c, kp - w, kp + w, t - 2, t + 12, yi(4.3)); c.fill(); if (i % 3 !== 2) { cizgi(c, "rgba(20,8,4,.6)", 1.4, [kp, t], [kp, yi(4.3)]); oval(c, "#d8a83e", kp + 5, yi(5.1), 1.7); } M.kafes(c, pn - 10, yi(6), 20, 26, { adim: 5 }); }
    const a = m, t = yi(2.3), b = yi(0.15), w = 33;   // alt katta: ahır ve ambar kapıları, açık dükkân
    if (i === 2) { kut(c, "#24140c", a - 44, yi(2.5), 88, b - yi(2.5)); for (let j = 0; j < 3; j++) { const Y = yi(0.75 + j * 0.62); kut(c, "#7a5232", a - 44, Y, 88, 3); for (let k = 0; k < 6; k++) rulo(c, a - 42 + k * 14.4, Y, 12, 5.4, ["#8a2a34", "#274a6e", "#2f5f4a", "#a87a2e", "#5a2a4a", "#a83a30"][(k + j * 2) % 6]); } kut(c, "#d9c9a2", a - 50, yi(2.5) - 8, 100, 9); } else kapiBuyuk(c, a, w, t, b, i % 2 === 0, i + 3);
    if (i === 0) { kut(c, "#c8a24c", a - 26, b - 20, 52, 20); for (let k = 0; k < 40; k++) cizgi(c, k % 2 ? "#ecd07a" : "#a87f38", 1, [a - 26 + rs(k) * 52, b - rs(k * 3) * 26], [a - 26 + rs(k) * 52 + 8, b - rs(k * 3) * 26 + 4]); }
  }
  // cephe: altta almaşık duvar, üstte kesme taş; sivri kemerler
  const alt = (i, ek) => M.kemerYol(c, GOZ[i] + 17, GOZ[i] + 131, ya(3.45), ya(2.15), ya(0) + 1, ek), ust = (i, ek) => M.kemerYol(c, GOZ[i] + 12, GOZ[i] + 136, ya(7.02), ya(6), ya(4.2), ek);
  c.save(); c.beginPath(); c.rect(x0, ya(4.1), x1 - x0, ya(0) - ya(4.1)); for (let i = 0; i < 6; i++) alt(i, 1); c.clip("evenodd"); M.almasik(c, x0, ya(4.1), x1 - x0, ya(0) - ya(4.1), T, 11.5, 6); kut(c, dusey(c, ya(4.1), ya(3.2), "rgba(40,20,8,.26)", "rgba(40,20,8,0)"), x0, ya(4.1), x1 - x0, ya(3.2) - ya(4.1)); c.restore();
  c.save(); c.beginPath(); c.rect(x0, ya(7.75), x1 - x0, ya(4.1) - ya(7.75)); for (let i = 0; i < 6; i++) ust(i, 1); c.clip("evenodd"); M.tasDuvar(c, x0, ya(7.75), x1 - x0, ya(4.1) - ya(7.75), "#dfd0aa", 11, 8); kut(c, dusey(c, ya(7.75), ya(6.9), "rgba(40,20,8,.42)", "rgba(40,20,8,0)"), x0, ya(7.75), x1 - x0, ya(6.9) - ya(7.75)); c.restore();
  for (let i = 0; i < 6; i++) { M.kemerTas(c, GOZ[i] + 17, GOZ[i] + 131, ya(3.45), ya(2.15), 11, 15, "#efe2c2", "#a8503a"); M.kemerTas(c, GOZ[i] + 12, GOZ[i] + 136, ya(7.02), ya(6), 8, 15, "#efe2c2", "#a8503a"); }
  for (let i = 0; i <= 6; i++) { const X = GOZ[0] + i * (GOZ[1] - GOZ[0]); kut(c, "#e9dcba", X - 20, ya(2.15) - 4, 40, 7); kut(c, "#b3a07a", X - 20, ya(2.15) + 3, 40, 2); kut(c, "#e2d4b0", X - 20, ya(0.3), 40, ya(0) - ya(0.3)); kut(c, "#e9dcba", X - 15, ya(6) - 3, 30, 5); }
  // iki kat arasında silme, saçağın altında kirpi tuğla, taş korkuluk
  kut(c, dusey(c, ya(4.22), ya(4.05), "#f0e4c4", "#a8946c"), x0, ya(4.22), x1 - x0, 11); for (let X = x0; X < x1; X += 9) cokgen(c, "#a8503a", [[X, ya(7.75) + 2], [X + 9, ya(7.75) + 2], [X + 4.5, ya(7.75) + 9]]); kut(c, "rgba(30,14,6,.5)", x0, ya(7.75), x1 - x0, 4);
  for (let i = 0; i < 6; i++) { const a = GOZ[i] + 12, y = ya(5.02), h = ya(4.22) - y; kut(c, dusey(c, y, y + h, "#ece0c0", "#c6b48c"), a, y, 124, h); for (let j = 0; j < 4; j++) { const X = a + 4 + j * 30; c.strokeStyle = "rgba(110,86,50,.6)"; c.lineWidth = 1.2; c.strokeRect(X, y + 8, 26, h - 13); const q = [X + 13, y + 8 + (h - 13) / 2]; for (let k = 0; k < 6; k++) { const g = k / 6 * TAU; oval(c, "rgba(130,102,60,.6)", q[0] + Math.cos(g) * 6, q[1] + Math.sin(g) * 6, 2.6, 2.6); } oval(c, "#c9a24a", q[0], q[1], 2, 2); } kut(c, "#f6ecd2", a - 3, y - 3, 130, 5); kut(c, "rgba(60,36,16,.4)", a, y + 2, 124, 2.4); if (kar) M.karSer(c, a - 2, y - 3, 128, 4, i); }
  kilim(c, GOZ[1] + 36, ya(5.02) - 3, 58, 62, 0); kilim(c, GOZ[3] + 22, ya(5.02) - 3, 46, 54, 1); kilim(c, GOZ[3] + 78, ya(5.02) - 3, 40, 48, 2);
  kut(c, dusey(c, ya(0.15), ya(0), "#d9c9a2", "#9a8862"), x0, ya(0.15), x1 - x0, ya(0) - ya(0.15) + 1); kut(c, "#efe3c4", x0, ya(0.15) - 2, x1 - x0, 3);
}
// ---------- yan kanatlar: derinliğe giden aynı revak
function yanKanat(c, d, s) {
  const kar = s === "kis"; cokgen(c, "#4a2e1a", [P(d * 7.7, 7.75, 10.4), P(d * XK, 7.75, 10.4), P(d * XK, 7.75, ZA), P(d * 7.7, 7.75, 16.05)]); B.yan(c, d * XK, 10.4, ZA, 0, 7.75, (g, en, by) => { const y = h => by - h * 40, n = Math.ceil(en / 108); M.almasik(g, 0, y(4.1), en, y(0) - y(4.1), "#d2c096", 8.4, 4 + d); M.tasDuvar(g, 0, 0, en, y(4.1), "#d9caa2", 8, 7 + d);
    for (let i = 0; i < n; i++) { const b = en - i * 108, a = b - 108; g.fillStyle = dusey(g, y(3.45), y(0), "#1e120a", [0.6, "#4a3420"], [1, "#7a6240"]); M.kemerYol(g, a + 13, b - 13, y(3.45), y(2.15), y(0.15)); g.fill(); kirp(g, () => M.kemerYol(g, a + 13, b - 13, y(3.45), y(2.15), y(0.15)), () => { kut(g, "#5e3a20", a + 30, y(2.2), 44, y(0.15) - y(2.2)); kut(g, "#1c100a", a + 34, y(2.1), 36, y(0.15) - y(2.1)); }); M.kemerTas(g, a + 13, b - 13, y(3.45), y(2.15), 8, 13, "#efe2c2", "#a8503a"); g.fillStyle = dusey(g, y(7), y(5), "#2a180e", "#6a4e30"); M.kemerYol(g, a + 9, b - 9, y(7.02), y(6), y(4.2)); g.fill(); M.kemerTas(g, a + 9, b - 9, y(7.02), y(6), 6, 13, "#efe2c2", "#a8503a"); kut(g, dusey(g, y(5.02), y(4.22), "#ece0c0", "#c6b48c"), a + 6, y(5.02), 96, 32); for (let j = 0; j < 4; j++) { g.strokeStyle = "rgba(110,86,50,.6)"; g.lineWidth = 1; g.strokeRect(a + 10 + j * 23, y(5.02) + 6, 19, 21); } if (i === 0 && d > 0) kilim(g, a + 30, y(5.02) - 2, 40, 46, 2); }
    kut(g, "#f0e4c4", 0, y(4.22), en, 7); kut(g, "#c9b78e", 0, y(0.15), en, 7); if (kar) kut(g, "#f3f6f9", 0, y(5.02) - 4, en, 4); kut(g, d < 0 ? "rgba(30,14,6,.24)" : "rgba(255,236,196,.08)", 0, 0, en, by); kut(g, dusey(g, 0, 40, "rgba(30,14,6,.5)", "rgba(30,14,6,0)"), 0, 0, en, 40); });
}
// ============================================================ avlu: arnavut taşı, saman, tekerlek izi; kışın kürenmiş kar
function yer(c, s, islak) {
  const kar = s === "kis"; M.tasYer(c, W, 594, H, UFUK, kar ? "#dde1e4" : "#b3a489", { vx: 600, sira: 17, en: 84 }); const k = y => (y - UFUK) / 260;
  for (let i = 0; i < 900; i++) { const y = 597 + Math.pow(rs(i * 3), 0.75) * 200, x = rs(i * 7) * W; oval(c, i % 2 ? "rgba(255,246,220,.2)" : "rgba(64,40,20,.14)", x, y, (3 + rs(i) * 9) * k(y), (1 + rs(i) * 1.8) * k(y)); }
  kut(c, dusey(c, 598, 636, "rgba(50,30,16,.4)", "rgba(50,30,16,0)"), 0, 598, W, 38); for (const d of [-1, 1]) cokgen(c, yatay(c, d < 0 ? 0 : W, d < 0 ? 210 : W - 210, "rgba(50,30,16,.42)", "rgba(50,30,16,0)"), [[d < 0 ? 0 : W, 640], [d < 0 ? 150 : W - 150, 598], [d < 0 ? 210 : W - 210, 598], [d < 0 ? 170 : W - 170, 800], [d < 0 ? 0 : W, 800]]);   // kanatların gölgesi
  // kapıdan içeri giden tekerlek izleri ve aşınmış yol
  for (const d of [-0.75, 0.75]) for (let q = 0; q < 5; q++) { c.strokeStyle = kar ? "rgba(120,130,142,.12)" : "rgba(70,46,24,.1)"; c.lineWidth = 1; c.beginPath(); for (let i = 0; i <= 20; i++) { const z = 6.6 + i * 0.48, p = P(-0.6 + d - i * 0.03 + (q - 2) * 0.035 + Math.sin(i * 0.4) * 0.2, 0, z); c[i ? "lineTo" : "moveTo"](...p); } c.lineWidth = 5; c.stroke(); }
  if (kar) { for (let i = 0; i < 30; i++) { const y = 606 + rs(i * 3) * 186; M.karYama(c, rs(i * 7) * W, y, (24 + rs(i) * 62) * k(y), (4 + rs(i) * 6) * k(y), i); } for (const [x, y, a] of [[40, 612, 120], [470, 603, 90], [1130, 616, 130]]) M.karYama(c, x, y, a, 14, a); }
  for (let i = 0; i < 300; i++) { const kume = i % 3, y = kume ? 606 + rs(i * 11) * 184 : 700 + rs(i * 5) * 44, x = kume === 1 ? 60 + rs(i * 13) * 260 : kume === 2 ? 380 + rs(i * 17) * 260 : 150 + rs(i * 19) * 300, q = (6 + rs(i) * 9) * k(y), g = rs(i * 23) * TAU; cizgi(c, i % 3 ? "rgba(226,194,104,.85)" : "rgba(150,112,44,.7)", 1.5 * k(y), [x, y], [x + Math.cos(g) * q, y + Math.sin(g) * q * 0.32]); }
  if (s === "guz") for (let i = 0; i < 40; i++) { const y = 604 + rs(i * 7 + 4) * 188, x = rs(i * 13) * W; golge(c, x + 1, y + 1.2, 6 * k(y), 2 * k(y), 0.24); oval(c, ["#b8702c", "#dca044", "#8f4a24"][i % 3], x, y, 5.4 * k(y), 2.4 * k(y), rs(i) * 3); }
  if (islak) for (let i = 0; i < 9; i++) { const x = [420, 640, 930, 1090, 60, 250, 640, 960, 480][i], y = [616, 740, 660, 752, 690, 772, 640, 776, 700][i], a = (30 + rs(i) * 34) * k(y); c.fillStyle = dusey(c, y - a * 0.2, y + a * 0.2, "rgba(140,156,172,.6)", "rgba(196,208,218,.55)"); c.beginPath(); for (let j = 0; j <= 28; j++) { const q = j / 28 * TAU, e = a * (1 + 0.16 * Math.sin(q * 3 + i) + 0.1 * Math.sin(q * 5 + i * 2)); c.lineTo(x + Math.cos(q) * e, y + Math.sin(q) * e * 0.2); } c.closePath(); c.fill(); }
}
// ============================================================ köşk mescit: dört ayak üstünde küçük mescit, altında şadırvan, yanında taş merdiven
const MZ = 13, MA = 16.2, ML = 3.3, MR = 6.5, km = 900 / MZ, ym = h => UFUK + (3.2 - h) * km, xm = X => 600 + X * km;
function mescit(c, s, cam) {
  const kar = s === "kis", T = "#e2d6b6"; cokgen(c, "rgba(26,14,6,.26)", [P(ML - 0.2, 0, MZ - 0.5), P(MR + 0.5, 0, MZ - 0.5), P(MR + 0.3, 0, MA), P(ML, 0, MA)]);
  // altı: arka ayaklar, mermer şadırvan
  for (const X of [ML + 0.3, MR - 0.3]) { const p = P(X, 0, MA - 0.2), q = P(X, 2.9, MA - 0.2); kut(c, yatay(c, p[0] - 14, p[0] + 14, "#a89674", "#6a5838"), p[0] - 14, q[1], 28, p[1] - q[1]); }
  { const X = (ML + MR) / 2, Z = 14.7, n = 8, R = 0.95, k = (r, h, i) => { const a = (i + 0.5) * TAU / n; return P(X + r * Math.sin(a), h, Z - r * Math.cos(a)); }; for (const [i, j] of [[2, 1], [5, 6], [1, 0], [6, 7], [0, 7]]) { const a = k(R, 0, i), b = k(R, 0, j), p = k(R, 0.85, i), q = k(R, 0.85, j); cokgen(c, i === 0 ? "#e6dcc4" : i < 3 ? "#f0e8d4" : "#b8aa88", [a, b, q, p], "rgba(90,72,48,.5)", 1); } cokgen(c, "#f4ecda", [0, 1, 2, 3, 4, 5, 6, 7].map(i => k(R + 0.06, 0.88, i)), "rgba(90,72,48,.5)", 1); cokgen(c, "#4f8ea0", [0, 1, 2, 3, 4, 5, 6, 7].map(i => k(R - 0.12, 0.86, i))); }
  // sol yüzü: kemer, merdivenin çıktığı kapı
  B.yan(c, ML, MZ, MA, 0, 5.5, (g, en, by) => { const y = h => by - h * 40; g.fillStyle = "#cbbd98"; g.beginPath(); g.rect(0, 0, en, by); M.kemerYol(g, 18, en - 18, y(2.7), y(1.75), by, 1); g.fill("evenodd"); g.save(); g.beginPath(); g.rect(0, 0, en, by); M.kemerYol(g, 18, en - 18, y(2.7), y(1.75), by, 1); g.clip("evenodd"); M.tasDuvar(g, 0, 0, en, by, "#cbbd98", 9, 4); kut(g, "rgba(40,20,8,.2)", 0, 0, en, by); g.restore(); M.kemerTas(g, 18, en - 18, y(2.7), y(1.75), 8, 11, "#e6dab8", "#a8503a"); g.fillStyle = "#e9dfc4"; M.kemerYol(g, 40, 84, y(5.15), y(4.7), y(3.2)); g.fill(); g.fillStyle = "#4a2c18"; M.kemerYol(g, 46, 78, y(5), y(4.6), y(3.2)); g.fill(); kut(g, "#efe3c4", 0, y(3.12), en, 6); kut(g, "#efe3c4", 0, 0, en, 6); });
  // ön yüzü: geniş sivri kemer, üstte iki pencere
  const a = xm(ML), b = xm(MR); c.save(); c.beginPath(); c.rect(a, ym(5.5), b - a, ym(0) - ym(5.5)); M.kemerYol(c, a + 27, b - 27, ym(2.78), ym(1.75), ym(0) + 1, 1); c.clip("evenodd"); M.tasDuvar(c, a, ym(5.5), b - a, ym(0) - ym(5.5), T, 14, 3); kut(c, yatay(c, a, b, "rgba(255,248,224,.24)", [0.5, "rgba(60,36,16,0)"], [1, "rgba(60,36,16,.22)"]), a, ym(5.5), b - a, ym(0) - ym(5.5)); c.restore(); M.kemerTas(c, a + 27, b - 27, ym(2.78), ym(1.75), 13, 15, "#f2e8cc", "#a8503a"); for (const X of [a, b - 27]) { kut(c, "#f0e6ca", X - 3, ym(1.75) - 4, 33, 8); kut(c, "#d2c49e", X - 3, ym(0.28), 33, ym(0) - ym(0.28)); }
  kut(c, dusey(c, ym(3.25), ym(3), "#f6ecd2", "#b8a67e"), a - 5, ym(3.25), b - a + 10, 15); for (const u of [0.27, 0.73]) { const X = a + (b - a) * u, w = 21, t = ym(5), z = ym(3.62); kut(c, "#f2e8d0", X - w - 6, t - 6, w * 2 + 12, z - t + 12); c.fillStyle = "#2c3a46"; M.kemerYol(c, X - w, X + w, t, t + 20, z); c.fill(); for (let i = 1; i < 5; i++) kut(c, "#14161c", X - w + i * w * 0.4 - 0.7, t + 8, 1.5, z - t - 8); for (let i = 1; i < 5; i++) kut(c, "#14161c", X - w, t + 4 + i * (z - t) / 5, w * 2, 1.5); M.kemerTas(c, X - w, X + w, t, t + 20, 6, 9, "#efe2c2", "#a8503a"); cam.push([X - w, t + 4, w * 2, z - t - 6, 70 + Math.round(u * 10)]); }
  kut(c, dusey(c, ym(5.62), ym(5.42), "#f6ecd2", "#a8946c"), a - 8, ym(5.62), b - a + 16, 14); cokgen(c, koyu("#e2d6b6", 0.2), [[a - 8, ym(5.62)], [a - 8, ym(5.42)], [P(ML - 0.1, 5.42, MA)[0], P(0, 5.42, MA)[1]], [P(ML - 0.1, 5.62, MA)[0], P(0, 5.62, MA)[1]]]); if (kar) M.karSer(c, a - 8, ym(5.62), b - a + 16, 6, 3);
  { const p = P((ML + MR) / 2, 5.62, 14.6), k = 900 / 14.6, r = 1.46 * k; M.kubbe(c, p[0] + 8, p[1] - 24, r, { kasnak: 30, y: 0.76, kar, al: 0.28 }); for (const u of [-0.5, -0.17, 0.17, 0.5]) cam.push([p[0] + 8 + r * u - 7, p[1] - 21, 14, 17, 60 + Math.round(u * 20)]); }
  // merdiven: yanı dolu taş, on iki basamak
  { const n = 12, X0 = 0.95, dx = (ML - X0) / n, dh = 3.12 / n, z0 = 13.5, z1 = 14.6, L = [P(X0, 0, z0)]; for (let i = 0; i < n; i++) { L.push(P(X0 + i * dx, (i + 1) * dh, z0)); L.push(P(X0 + (i + 1) * dx, (i + 1) * dh, z0)); } L.push(P(ML, 0, z0)); for (let i = n - 1; i >= 0; i--) { const h = (i + 1) * dh, x = X0 + i * dx; cokgen(c, i % 2 ? "#a8976f" : "#b3a27a", [P(x, h - dh, z0), P(x, h, z0), P(x, h, z1), P(x, h - dh, z1)]); cokgen(c, kar ? "#eef2f5" : i % 2 ? "#efe5c8" : "#e6dab8", [P(x - 0.03, h, z0), P(x + dx, h, z0), P(x + dx, h, z1), P(x - 0.03, h, z1)], "rgba(90,70,40,.5)", 0.8); } c.save(); c.beginPath(); L.forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p)); c.closePath(); c.clip(); const [p, q] = [P(X0, 3.2, z0), P(ML, 0, z0)]; M.tasDuvar(c, p[0], p[1], q[0] - p[0], q[1] - p[1], "#d6c8a2", 11, 9); kut(c, yatay(c, p[0], q[0], "rgba(255,248,224,.14)", "rgba(40,20,8,.26)"), p[0], p[1], q[0] - p[0], q[1] - p[1]); c.restore(); cokgen(c, null, L, "rgba(90,70,40,.6)", 1.2); c.fillStyle = "#3a281a"; const m = P(2.55, 0, z0); M.kemerYol(c, m[0] - 22, m[0] + 22, m[1] - 84, m[1] - 52, m[1]); c.fill(); M.kemerTas(c, m[0] - 22, m[0] + 22, m[1] - 84, m[1] - 52, 6, 9, "#efe2c2", "#a8503a"); }
}
function esya(c, s) {
  const kar = s === "kis"; golge(c, CESME[0], CESME[1] + 2, 80, 10, 0.3); cesmeOn(c, cesme(c, ...CESME, { tas: "#d8cba6", kar }), kar);
  // çuvallar, sepetler; önde bekleyen yükler (revağın önündeki denkler hanhalk.js'te: hamal arkalarından geçer)
  { const y = 640; acikCuval(c, 246, 640, 44, "#d8b45a", "#b89a64", 3); acikCuval(c, 206, 646, 46, "#8a5a34", "#c2a674", 6); sepet(c, 280, 652, 22, 22, "#a8824a"); }
  { const y = 790; denk(c, -26, y - 10, 104, 72, "#a88a56", 9); denk(c, 82, y - 4, 92, 64, "#7a3a2e", 11); rulo(c, -10, y - 80, 142, 11, "#4a5a6a", 1); }
  { kup(c, 1172, 660, 64, "#b8703e"); kup(c, 1138, 668, 50, "#a8623a"); }
}
// ---------- ocak yeri: taş halka, kül, çevresinde kilimler
function ocakYeri(c) {
  const { x, y } = OCAK, q = (a, b, Y0, Y1, r) => { const z1 = 2880 / (Y0 - UFUK), z0 = 2880 / (Y1 - UFUK), m = (Y0 + Y1) / 2 - UFUK, X = v => (v - 600) * 3.2 / m; BI.yer(c, X(a), X(b), z0, z1, (g, en, by) => { kut(g, "#e6d8b4", 0, 0, en, by); M.hali(g, 3, 5, en - 6, by - 10, r, { sacak: false }); }); }; q(700, 840, 660, 686, "#7a2430"); q(636, 730, 692, 726, "#2f5f4a"); q(812, 906, 692, 726, "#274a6e");
  oval(c, "rgba(30,16,8,.3)", x, y + 3, 60, 14); oval(c, "#5a4c40", x, y, 46, 10); oval(c, "#8f8478", x - 6, y + 1, 30, 6); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, X = x + Math.cos(a) * 48, Y = y + Math.sin(a) * 11; oval(c, "rgba(20,10,4,.4)", X, Y + 3, 9, 4); oval(c, ["#b8a888", "#9a8a6c", "#c9ba98"][i % 3], X, Y, 9, 6.4); oval(c, "rgba(255,250,230,.4)", X - 2, Y - 2.4, 4, 2); }
}

// ============================================================ sahne
const FY = 0.9, CAM = {}, YAKIN = { ocak: [380, 376, 650, 424], dervis: [560, 376, 640, 424], deve: [0, 342, 700, 458] };
const hedef = () => { const an = SEHIR.an; return /^haber/.test(an) ? { id: "ocak", x: 700, yatay: [1.95, 592], dikey: [1.95, 598] } : /^fikra/.test(an) ? { id: "dervis", x: 900, yatay: [1.95, 592], dikey: [1.95, 598] } : /^yuk/.test(an) ? { id: "deve", x: 345, yatay: [1.8, 610], dikey: [1.8, 604] } : null; };
export const kameraHan = (w, h) => yaklas(w, h, hedef(), FY);
function dur(c, s, islak, cam) {
  catilar(c, s); arkaKanat(c, s); yanKanat(c, -1, s); yanKanat(c, 1, s); yer(c, s, islak);
  deveCiz(c, 1092, 636, 136, 2, { cok: 1, dur: 1, walk: 0, dir: 1, coat: DEVE_TUY[2], load: 0, bell: 1 }); golge(c, 1096, 638, 86, 9, 0.24);
  mescit(c, s, cam); esya(c, s); ocakYeri(c);
}
addFlat("sehir_han", c => {
  const { ctx, t, m } = c, s = mevsimAdi(), islak = SEAS.wx === "yagmur", yk = hedef(), T = ctx.getTransform(), Y = yk && YAKIN[yk.id], yakin = Y && T.a * (Y[2] - 12) > (ctx.canvas ? ctx.canvas.width : 0) ? Y : null;
  c.T = SEHIR.at ? Math.max(0, t - SEHIR.at) : t; c.s = s; c.yagmur = islak;
  sky(ctx, m, 0, -40, W, 300, t); M.minare(ctx, 246, 420, 46, 390, { kar: s === "kis" });   // Ulu Cami'nin minaresi çatıların ardında
  if (yakin) { const [x, y, w, h] = yakin; ctx.save(); ctx.translate(x, y); M.sabit(ctx, `han|${s}|${islak}|${yk.id}`, w, h, z => { z.translate(-x, -y); dur(z, s, islak, []); }); ctx.restore(); }
  else { M.sabit(ctx, `han|${s}|${islak}`, W, H, z => { const L = []; dur(z, s, islak, L); CAM[s] = L; }); if (CAMLAR.q && CAM[s]) for (const [x, y, w, h, k] of CAM[s]) CAMLAR.q.push([T.a * x + T.e, T.d * y + T.f, T.a * w, T.d * h, k]); BACA.forEach(([x, y], i) => { if (i % 2 === 0) M.buhar(ctx, x, y, 44, t + i * 1.7, "tas", 0.8, 5); }); }
  hancilar(c, yakin ? yk.id : "");
}, FY);
