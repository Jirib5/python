// sehzadeahir.js (2.71): sarayın ahırı, 1200 × 800. Önde şehzadenin atı, taş kemerlerin ardında yemliğe durmuş sıra atları, solda nalbant köşesi, sağda avlu kapısı.
// Göz 2.5 m, ufuk 130, odak 1300: döşemenin y noktasında bir metre (y − 130) / 2.5 birim, ayakta adam (y − 130) · 0.72, atın boyu (y − 130) · 0.752.
// Resim o günün karşılama sözüne uyar (yersoz.js): 1 yemlikler yeni dolmuş, 2 taşlar yıkanmış ve koşumlar yağlanmış, 3 köşede kızgın nal soğuyor.
// Tımar edilmemiş at tozlu ve çamurludur (atkir.js); tımardan sonra pırıl pırıl durur.
import { addFlat, sky, flatHorse, KEMER, SEAS, H as F } from "./flat.js";
import * as M from "./mimari.js";
import { mev, acikCuval } from "./icmekan.js";
import { bahceGor } from "./sehzadeselam.js";
import { eyerCiz } from "./binici.js";
import { siradan } from "./atcins.js";
import { serce } from "./hayvanart.js";
import { SAHNE } from "./life.js";
import { dayIndex } from "./state.js";
import { sira } from "./yersoz.js";
import { ATYERI, kirli, kirKat, bacakKir, parilti, toz } from "./atkir.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik, kat, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800;
const UF = 130, GOZ = 2.5, FO = 1300, P = (X, Y, Z) => [600 + X * FO / Z, UF + (GOZ - Y) * FO / Z];
const golge = (c, x, y, a, b = a * 0.16, k = 0.34) => oval(c, `rgba(22,10,4,${k})`, x, y, a, b);
const KEM = [[300, 575], [640, 915], [980, 1255]], KT = 44, KU = 182, KA = 480, ARKA = 390, KAPI = [1000, 1180, 92, 168], PEN = [362, 498, 708, 846];
export const BURUN = [1062, 312], FENER = [607, 250], SAMAN = [1104, 600];   // yerdokun.js: atın burnu, fener, saman yığını
const kapiYol = c => { const [a, b, t, u] = KAPI; c.beginPath(); F.archPath(c, a, b, t, u, ARKA); };
KEMER.ahir = kapiYol;
const kemerler = (c, k = 1) => { for (const [a, b] of KEM) M.kemerYol(c, 600 + (a - 600) * k, 600 + (b - 600) * k, UF + (KT - UF) * k, UF + (KU - UF) * k, UF + (KA - UF) * k, true); };

// ---------- saman, taş
const SAP = ["#d9b45a", "#b98d3a", "#ecd189", "#9a7430", "#caa04a"];
function saplar(c, n, yer, sd = 1) { c.lineCap = "round"; for (let i = 0; i < n; i++) { const [x, y, k] = yer(rs(i * 7 + sd), rs(i * 11 + sd + 3), i), a = (rs(i * 13 + sd) - 0.5) * 2.4, L = (12 + rs(i * 17 + sd) * 20) * k; c.strokeStyle = SAP[i % 5]; c.lineWidth = Math.max(0.8, 1.9 * k); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * L * 0.5, y + Math.sin(a) * L * 0.2 - L * 0.08, x + Math.cos(a) * L, y + Math.sin(a) * L * 0.4); c.stroke(); } }
function arnavut(islak) {   // Arnavut kaldırımı, ortasında su yolu; santimetre
  return (g, e, q) => {
    kut(g, islak ? "#2e261e" : "#54432f", 0, 0, e, q); for (let j = 0; j * 13 < q + 13; j++) for (let i = 0; i * 17 < e + 17; i++) {
      const u = rs(i * 13 + j * 31), v = rs(i * 5 + j * 17 + 3), x = i * 17 + (j % 2 ? 8.5 : 0) + (u - 0.5) * 3, y = j * 13 + (v - 0.5) * 2.6, w = 7.3 + v * 1, h = 5.5 + u * 0.8, r = islak ? kat("#4a4238", "#776a58", u) : kat("#83735a", "#b0a084", u);
      g.fillStyle = koyu(r, 0.42); g.beginPath(); g.roundRect(x - w + 0.4, y - h + 1.2, w * 2, h * 2, 4.4); g.fill(); g.fillStyle = r; g.beginPath(); g.roundRect(x - w, y - h, w * 2, h * 2 - 0.8, 4.2); g.fill(); g.fillStyle = islak ? `rgba(214,226,236,${0.1 + v * 0.26})` : `rgba(255,244,214,${0.1 + v * 0.16})`; g.beginPath(); g.ellipse(x - w * 0.2, y - h * 0.42, w * 0.6, h * 0.3, 0, 0, TAU); g.fill();
    }
    kut(g, islak ? "#38302a" : "#5e4e3a", 0, 164, e, 34); for (let i = 0; i * 52 < e + 52; i++) for (const y of [165, 187]) { const r = islak ? kat("#5a5146", "#7e7262", rs(i + y)) : kat("#9a8a6e", "#beae90", rs(i + y)); g.fillStyle = r; g.fillRect(i * 52 - rs(y) * 30 + 1, y, 50, 10); g.fillStyle = "rgba(255,248,224,.2)"; g.fillRect(i * 52 - rs(y) * 30 + 1, y, 50, 1.6); } kut(g, islak ? "rgba(120,150,170,.5)" : "rgba(30,20,10,.5)", 0, 176, e, 10);
  };
}
// ---------- kemerlerin ardı: atların durduğu göz ile avlu kapısına giden geçit
function arkaKat(c) {
  M.siva(c, 280, -4, 1000, 396, "#cdb88f", 3, 7); M.tasDuvar(c, 280, 338, 1000, 54, "#b39d77", 18, 3, { derz: 0.3 });
  for (const x of PEN) { kut(c, "rgba(60,36,14,.35)", x - 32, 150, 66, 8); c.fillStyle = "#e2d3ae"; c.beginPath(); F.archPath(c, x - 31, x + 31, 58, 84, 151); c.fill(); }
  kut(c, dusey(c, 0, 392, "rgba(46,24,8,.5)", [0.4, "rgba(46,24,8,.12)"], [1, "rgba(46,24,8,.34)"]), 280, -4, 1000, 396);
  // kapı: tuğla kemer, içeri açılmış iki kanat
  { const [a, b, t, u] = KAPI; c.fillStyle = "#d8c7a0"; c.beginPath(); F.archPath(c, a - 17, b + 17, t - 18, u - 4, ARKA); c.fill(); M.kemerTas(c, a, b, t, u, 15, 15, "#d8b98c", "#a9664a"); }
  c.save(); c.globalCompositeOperation = "destination-out"; for (const x of PEN) { c.beginPath(); F.archPath(c, x - 22, x + 22, 70, 92, 144); c.fill(); } kapiYol(c); c.fill(); c.restore();
  for (const x of PEN) { for (const [w, r] of [[4.4, "#3a2415"], [1.6, "#7a5230"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.moveTo(x, 70); c.lineTo(x, 144); c.moveTo(x - 22, 108); c.lineTo(x + 22, 108); F.archPath(c, x - 22, x + 22, 70, 92, 144); c.stroke(); } kut(c, "#e8dab6", x - 28, 144, 56, 6); }
  const kanat = (X, Z0, Z1) => { const L = [P(X, 2.32, Z0), P(X, 2.32, Z1), P(X, 0, Z1), P(X, 0, Z0)]; cokgen(c, yatay(c, L[0][0], L[1][0], "#4a2c17", "#7a4c2a"), L, "#24130a", 2); for (let i = 1; i < 4; i++) { const x = L[0][0] + (L[1][0] - L[0][0]) * i / 4, k = i / 4; cizgi(c, "rgba(20,8,2,.6)", 1.2, [x, L[0][1] + (L[1][1] - L[0][1]) * k], [x, L[3][1] + (L[2][1] - L[3][1]) * k]); } for (const v of [0.18, 0.5, 0.82]) { const y0 = L[0][1] + (L[3][1] - L[0][1]) * v, y1 = L[1][1] + (L[2][1] - L[1][1]) * v; cizgi(c, "#2a1c14", 5, [L[0][0], y0], [L[1][0], y1]); for (let i = 0; i < 4; i++) oval(c, "#8a7a62", L[0][0] + (L[1][0] - L[0][0]) * (i + 0.5) / 4, y0 + (y1 - y0) * (i + 0.5) / 4, 1.4, 1.6); } };
  kanat(3.846, 12.5, 11.62); kanat(5.577, 12.5, 11.62);
  // zemin: atların altında saman, geçitte taş
  kut(c, dusey(c, ARKA, KA, "#86632c", [0.5, "#b88e44"], [1, "#c79f54"]), 280, ARKA, 700, KA - ARKA + 4); saplar(c, 420, (u, v) => { const y = ARKA + 3 + v * 90; return [280 + u * 690, y, 0.34 + (y - ARKA) / 90 * 0.36]; }, 3);
  M.yerYuz(c, [ARKA, 600 + 2.5 * 104, 600 + 6.2 * 104], [KA + 4, 600 + 2.5 * 141.6, 600 + 6.2 * 141.6], 370, 318, (g, e, q) => { kut(g, "#5c4a34", 0, 0, e, q); for (let j = 0; j * 13 < q; j++) for (let i = 0; i * 17 < e + 17; i++) { const u = rs(i * 13 + j * 31 + 7), r = kat("#8a7a60", "#b8a88a", u); g.fillStyle = r; g.beginPath(); g.roundRect(i * 17 - 7 + (j % 2) * 8, j * 13 - 5, 14.6, 10.6, 4); g.fill(); } });
  kut(c, dusey(c, ARKA, ARKA + 26, "rgba(30,14,4,.4)", "rgba(30,14,4,0)"), 280, ARKA, 692, 26);
}
function yemlik(c, sag, dolu) {   // taş yalak, üstünde ot sepeti; sag: ortadaki ayağın sağ yanı
  const X0 = sag ? 0.107 : -0.89, X1 = sag ? 0.607 : -0.39, Z0 = 9.8, Z1 = 11.4, h = 0.88, A = P(X0, h, Z0), B = P(X1, h, Z0), D = P(X1, h, Z1), E = P(X0, h, Z1), y = P(0, 0, Z0)[1];
  golge(c, (A[0] + B[0]) / 2, y, 44, 6, 0.4); M.tasDuvar(c, A[0], A[1], B[0] - A[0], y - A[1], "#b7a78a", 24, sag ? 3 : 8, { derz: 0.3 }); kut(c, yatay(c, A[0], B[0], sag ? "rgba(255,240,206,.16)" : "rgba(30,14,4,.3)", sag ? "rgba(30,14,4,.3)" : "rgba(255,240,206,.1)"), A[0], A[1], B[0] - A[0], y - A[1]);
  cokgen(c, "#cdbfa2", [A, B, D, E], "#5a4a34", 1.4); const ic = (k, u) => [600 + ((X0 + (X1 - X0) * k)) * FO / (Z0 + (Z1 - Z0) * u), UF + (GOZ - h) * FO / (Z0 + (Z1 - Z0) * u)]; cokgen(c, "#3a2a18", [ic(0.16, 0.08), ic(0.84, 0.08), ic(0.84, 0.94), ic(0.16, 0.94)]);
  // içi: arpa ile ot; yeni dolduysa tepeleme
  const mx = (A[0] + B[0]) / 2, my = (A[1] + E[1]) / 2, t = dolu ? 24 : 11; c.fillStyle = dusey(c, my - t, A[1], "#d9b45a", "#94702e"); c.beginPath(); c.moveTo(A[0] + 9, A[1] - 3); c.quadraticCurveTo(mx - 24, my - t, mx + 2, my - t); c.quadraticCurveTo(mx + 30, my - t * 0.9, B[0] - 7, A[1] - 3); c.closePath(); c.fill(); saplar(c, dolu ? 70 : 34, (u, v) => { const x = A[0] + 8 + u * (B[0] - A[0] - 18), k = 1 - Math.abs(u - 0.5) * 1.6; return [x, A[1] - 4 - v * (A[1] - my + t) * k, 0.62]; }, sag ? 5 : 9);
}
function otSepeti(c, x, y, d, dolu) {   // ayağa bağlı ahşap ızgara; d: eğildiği yön
  const w = 54; c.fillStyle = dusey(c, y - 58, y + 8, "#c9a24a", "#7a5a24"); c.beginPath(); c.moveTo(x, y + 6); c.quadraticCurveTo(x + d * 16, y - 10, x + d * w * 0.98, y - 52); c.quadraticCurveTo(x + d * w * 0.6, y - (dolu ? 84 : 66), x, y - (dolu ? 74 : 58)); c.closePath(); c.fill(); saplar(c, dolu ? 90 : 60, (u, v) => { const k = v * 0.98; return [x + d * (2 + u * w * k), y - 4 - k * (dolu ? 70 : 54) + u * 4, 0.6]; }, d > 0 ? 21 : 27);
  for (let i = 0; i < 6; i++) { const k = i / 5; cizgi(c, "#2c190c", 4.6, [x + d * k * 8, y + 6 - k * 4], [x + d * k * w, y - 66 + k * 16]); cizgi(c, "#8a5c34", 2.6, [x + d * k * 8, y + 6 - k * 4], [x + d * k * w, y - 66 + k * 16]); } cizgi(c, "#4a2c17", 6, [x, y - 66], [x + d * w, y - 50]); cizgi(c, "#8f6238", 3, [x, y - 67], [x + d * w, y - 51]);
}
// ---------- kemerli duvar ile nalbant köşesi
function dizgin(c, x, y, r, parlak, i = 0) {   // çividen sarkan başlık: yanaklık kayışları, altında demir gem, arkasında halka halka dizgin
  cizgi(c, "#2a1a10", 5, [x, y - 8], [x, y + 3]); c.lineCap = c.lineJoin = "round"; const kayis = (en, yol) => { for (const [w, f, d] of [[en + 2, koyu(r, 0.5), 0], [en, r, 0], ...(parlak ? [[1, "rgba(255,240,206,.85)", -0.8]] : [])]) { c.strokeStyle = f; c.lineWidth = w; c.save(); c.translate(d, 0); c.beginPath(); yol(); c.stroke(); c.restore(); } };
  kayis(2.4, () => { c.moveTo(x + 1, y + 1); c.bezierCurveTo(x + 22, y + 34, x + 20, y + 98 + i * 8, x + 5, y + 112 + i * 8); c.bezierCurveTo(x - 9, y + 104 + i * 8, x - 5, y + 52, x + 1, y + 1); c.moveTo(x + 1, y + 1); c.bezierCurveTo(x + 13, y + 30, x + 14, y + 74, x + 3, y + 90 + i * 6); });
  kayis(3.4, () => { c.moveTo(x, y); c.bezierCurveTo(x - 9, y + 18, x - 11, y + 44, x - 9, y + 66); c.moveTo(x, y); c.bezierCurveTo(x + 8, y + 18, x + 9, y + 44, x + 8, y + 66); c.moveTo(x - 7, y + 20); c.quadraticCurveTo(x, y + 27, x + 6, y + 20); });
  cizgi(c, "#3a3c40", 4.4, [x - 13, y + 69], [x + 12, y + 69]); cizgi(c, "#aeb4ba", 1.8, [x - 13, y + 68], [x + 12, y + 68]); for (const d of [-1, 1]) { c.strokeStyle = "#d8b45e"; c.lineWidth = 2; c.beginPath(); c.arc(x + d * 11 - 0.5, y + 70, 4.4, 0, TAU); c.stroke(); oval(c, "#d8b45e", x + d * 6.4 - 0.5, y + 21, 2.2, 2.2); } c.strokeStyle = "#a8323a"; c.lineWidth = 2; for (let k = -1; k < 2; k++) { c.beginPath(); c.moveTo(x, y + 25); c.lineTo(x + k * 2.6, y + 36); c.stroke(); }
}
const nal = (c, x, y, k, r = "#5c5f64", don = 0, isin = 0) => { c.save(); c.translate(x, y); c.rotate(don); c.scale(k, k); c.lineCap = "round"; for (const [w, f] of [[4.6, isin ? "#a82a0c" : "#26282c"], [3.2, r], ...(isin ? [[1.4, "#ffe6a0"]] : [[0.9, "rgba(255,255,255,.4)"]])]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(-6, 9); c.bezierCurveTo(-11, 0, -8, -10, 0, -10); c.bezierCurveTo(8, -10, 11, 0, 6, 9); c.stroke(); } if (!isin) for (const d of [-1, 1]) for (const v of [-3, 2]) oval(c, "#17181a", d * 8, v, 0.8, 0.9); c.restore(); };
function nalbantDur(c, parlak) {
  // is: davlumbazın altındaki duvar karardı
  { const g = c.createRadialGradient(95, 330, 10, 95, 330, 120); g.addColorStop(0, "rgba(16,8,4,.82)"); g.addColorStop(0.6, "rgba(20,10,4,.44)"); g.addColorStop(1, "rgba(20,10,4,0)"); c.fillStyle = g; c.fillRect(-30, 200, 260, 250); }
  // davlumbaz ile baca
  M.siva(c, 56, -6, 78, 134, "#cbb994", 2.4, 5); kut(c, yatay(c, 56, 134, "rgba(30,14,4,.34)", [0.4, "rgba(255,246,220,.1)"], [1, "rgba(30,14,4,.2)"]), 56, -6, 78, 134);
  kirp(c, () => { c.beginPath(); c.moveTo(56, 124); c.lineTo(134, 124); c.quadraticCurveTo(146, 200, 180, 262); c.lineTo(10, 262); c.quadraticCurveTo(44, 200, 56, 124); c.closePath(); }, () => { M.siva(c, 4, 120, 184, 146, "#d6c6a2", 2.4, 8); kut(c, yatay(c, 10, 180, "rgba(30,14,4,.4)", [0.36, "rgba(255,246,220,.14)"], [1, "rgba(30,14,4,.3)"]), 4, 120, 184, 146); const g = c.createRadialGradient(95, 272, 6, 95, 272, 88); g.addColorStop(0, "rgba(16,8,4,.7)"); g.addColorStop(1, "rgba(16,8,4,0)"); c.fillStyle = g; c.fillRect(0, 170, 190, 100); });
  M.tahta(c, 2, 260, 186, 15, "#6a4426", 15, { toh: 3 }); kut(c, "rgba(16,6,2,.5)", 6, 275, 178, 6);
  // ocağın gövdesi
  golge(c, 98, 497, 92, 8, 0.4); M.tasDuvar(c, 22, 394, 148, 102, "#a3907a", 20, 13, { derz: 0.32 }); c.fillStyle = "#150a06"; M.kemerYol(c, 66, 124, 428, 456, 496); c.fill(); for (let i = 0; i < 16; i++) oval(c, i % 4 ? "#2a211d" : "#4a3c34", 72 + rs(i) * 46, 492 - rs(i * 3) * 20, 5, 3.6); cokgen(c, "#b9a88c", [[26, 382], [166, 382], [176, 396], [16, 396]], "#4a3a28", 1.4); kut(c, "#8a7960", 16, 396, 160, 5);
  for (let i = 0; i < 40; i++) { const u = rs(i * 3) * 2 - 1, y = 390 - rs(i * 7) * 10 * (1 - u * u); oval(c, ["#1a1310", "#2c221d", "#3a2c24"][i % 3], 92 + u * 40, y, 5.4, 4); }
  // askılar: koşumlar, nallar, kıskaç
  M.tahta(c, 190, 168, 88, 11, "#6a4426", 11, { toh: 8 }); [["#7a3a1e", 208], ["#4a2a18", 236], ["#8a4a26", 263]].forEach(([r, x], i) => dizgin(c, x, 182, r, parlak, i));
  M.tahta(c, 194, 330, 80, 8, "#6a4426", 8, { toh: 5 }); for (let i = 0; i < 4; i++) { cizgi(c, "#1c1410", 2.4, [204 + i * 20, 336], [204 + i * 20, 344]); nal(c, 204 + i * 20, 352 + (i % 2) * 2, 0.86 + (i % 3) * 0.08); }
}
function orsCiz(c, x, y) {   // meşe kütüğün üstünde örs; y yer
  golge(c, x + 4, y + 2, 52, 9, 0.42); const g = yatay(c, x - 38, x + 38, "#5c3e24", [0.3, "#94683e"], [0.7, "#6a4628"], [1, "#352012"]); c.fillStyle = g; c.beginPath(); c.moveTo(x - 36, y - 92); c.lineTo(x - 39, y - 4); c.quadraticCurveTo(x, y + 9, x + 39, y - 4); c.lineTo(x + 36, y - 92); c.closePath(); c.fill(); for (let i = 0; i < 9; i++) cizgi(c, "rgba(30,14,4,.4)", 1.6, [x - 33 + i * 8.2 + rs(i) * 3, y - 84], [x - 35 + i * 8.6, y - 6 - rs(i) * 30]);
  for (const Y of [y - 72, y - 22]) { c.strokeStyle = "#2a2624"; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 38, Y); c.quadraticCurveTo(x, Y + 9, x + 38, Y); c.stroke(); c.strokeStyle = "rgba(190,190,196,.4)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 38, Y - 2.6); c.quadraticCurveTo(x, Y + 6.4, x + 38, Y - 2.6); c.stroke(); } oval(c, "#b98d5a", x, y - 92, 36, 9); oval(c, "rgba(90,52,20,.5)", x, y - 92, 24, 5.6); oval(c, "#a87a48", x, y - 92, 14, 3.2);
  const d = dusey(c, y - 137, y - 92, "#c3c8ce", [0.2, "#747a82"], [1, "#2c2f34"]); c.fillStyle = d; c.strokeStyle = "#1a1c20"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 26, y - 91); c.lineTo(x + 24, y - 91); c.quadraticCurveTo(x + 13, y - 102, x + 15, y - 114); c.lineTo(x + 32, y - 118); c.quadraticCurveTo(x + 56, y - 124, x + 62, y - 133); c.lineTo(x + 32, y - 136); c.lineTo(x - 38, y - 136); c.lineTo(x - 36, y - 118); c.lineTo(x - 17, y - 114); c.quadraticCurveTo(x - 14, y - 102, x - 26, y - 91); c.closePath(); c.fill(); c.stroke(); cizgi(c, "rgba(255,255,255,.7)", 2, [x - 37, y - 135], [x + 32, y - 135]);
}
export function tekne(c, x, y, a, h, yem = null, yer = true) {   // su teknesi: kesik fıçı; yem: içindeki tanenin rengi (hareket.js, yem kovası)
  if (yer) golge(c, x + 4, y + 2, a * 1.16, a * 0.22, 0.4); const yol = () => { c.beginPath(); c.moveTo(x - a, y - h); c.quadraticCurveTo(x - a * 1.02, y - h * 0.4, x - a * 0.86, y); c.quadraticCurveTo(x, y + a * 0.2, x + a * 0.86, y); c.quadraticCurveTo(x + a * 1.02, y - h * 0.4, x + a, y - h); c.closePath(); }; yol(); c.fillStyle = yatay(c, x - a, x + a, "#5a3a20", [0.3, "#a87846"], [0.65, "#80552e"], [1, "#3a2212"]); c.fill();
  kirp(c, yol, () => { for (let i = -5; i < 6; i++) cizgi(c, "rgba(34,16,6,.5)", 1.6, [x + i * a * 0.19, y - h], [x + i * a * 0.165, y + a * 0.2]); for (const v of [0.76, 0.22]) { c.strokeStyle = "#2e2a28"; c.lineWidth = h * 0.1; c.beginPath(); c.moveTo(x - a * 1.05, y - h * v); c.quadraticCurveTo(x, y - h * v + a * 0.24, x + a * 1.05, y - h * v); c.stroke(); } });
  oval(c, "#6a4426", x, y - h, a, a * 0.2); oval(c, "#2a1a10", x, y - h + 1, a * 0.9, a * 0.165); if (!yem) { oval(c, dusey(c, y - h - 4, y - h + 14, "#5f7f8c", "#2c4450"), x, y - h + 3, a * 0.87, a * 0.145); return; }
  oval(c, yem, x, y - h, a * 0.86, a * 0.16); for (let i = 0; i < 46; i++) { const b = rs(i) * TAU, d = Math.sqrt(rs(i * 3)) * 0.8; oval(c, i % 3 ? acik(yem, 0.25) : koyu(yem, 0.25), x + Math.cos(b) * d * a, y - h + Math.sin(b) * d * a * 0.15, 1.9, 1.2); }
}
function sehpaEyer(c, x, y, k) {   // eyer sehpası; k: bir metre
  const h = 0.92 * k, w = 0.66 * k; golge(c, x, y + 2, w * 0.66, 9, 0.36); for (const [d, r] of [[0.1, "#4a2c17"], [0, "#7a5230"]]) for (const s of [-1, 1]) { const X = x + s * w * 0.42; for (const q of [-1, 1]) cizgi(c, r, 9, [X + d * 40, y - h + 6], [X + q * 0.12 * k + d * 40, y - (d ? 8 : 0)]); } cizgi(c, "#5a3a20", 6, [x - w * 0.42, y - h * 0.3], [x + w * 0.42, y - h * 0.3]); cizgi(c, "#3a2212", 13, [x - w * 0.54, y - h + 2], [x + w * 0.54, y - h + 2]); cizgi(c, "#8f6238", 8, [x - w * 0.54, y - h], [x + w * 0.54, y - h]);
  c.save(); c.translate(x, y - h - 4); eyerCiz(c, 1.86 * k, { col: "#8a2c22", trim: "#d8b25a" }, { karin: 0.28 }); c.restore();
}
function fenerCiz(c) {   // ayağa çakılı demir kolda asılı fener
  const [x, y] = FENER; cizgi(c, "#1e1814", 5, [x - 20, y - 56], [x + 2, y - 56]); cizgi(c, "#1e1814", 3.4, [x - 20, y - 40], [x - 4, y - 55]); cizgi(c, "#1e1814", 2.4, [x, y - 56], [x, y - 40]); cokgen(c, yatay(c, x - 18, x + 18, "#4a3218", [0.35, "#c79a4a"], [1, "#4a3218"]), [[x - 5, y - 41], [x + 5, y - 41], [x + 19, y - 25], [x - 19, y - 25]], "#1e1006", 1.4); kut(c, "rgba(255,236,190,.3)", x - 15, y - 25, 30, 44); cokgen(c, "#6a4a22", [[x - 19, y + 19], [x + 19, y + 19], [x + 14, y + 28], [x - 14, y + 28]], "#1e1006", 1.4);
}
const fenerTel = c => { const [x, y] = FENER; for (const X of [x - 16, x, x + 16]) cizgi(c, "#3a2812", X === x ? 1.6 : 3, [X, y - 25], [X, y + 20]); cizgi(c, "#3a2812", 1.4, [x - 16, y - 3], [x + 16, y - 3]); };
function onKat(c, v) {
  yemlik(c, false, v === 1); yemlik(c, true, v === 1); otSepeti(c, 570, 236, -1, v === 1); otSepeti(c, 645, 236, 1, v === 1);
  // atın önündeki sırık: iplerle asılı
  for (const [a, b] of KEM.slice(0, 2)) { for (const x of [a + 12, b - 6]) cizgi(c, "#a58a5a", 3, [x, KU + 6], [x, 372]); cizgi(c, "#2c190c", 12, [a - 6, 372], [b + 8, 378]); cizgi(c, "#8a5c34", 8, [a - 6, 371], [b + 8, 377]); cizgi(c, "rgba(255,226,170,.4)", 2, [a - 6, 368.6], [b + 8, 374.6]); for (const x of [a + 12, b - 6]) cizgi(c, "#c9ad78", 13, [x - 4, 374], [x + 4, 374]); }
  // kemerin kalınlığı: sağdan gelen ışık sola bakan yüzü karanlıkta bırakır
  kirp(c, () => { c.beginPath(); kemerler(c); }, () => { c.save(); c.beginPath(); c.rect(-100, -20, 1400, 540); kemerler(c, 0.944); c.clip("evenodd"); M.tasDuvar(c, -100, -20, 1400, 540, "#a8946e", 27, 9, { derz: 0.24 }); kut(c, dusey(c, 40, 190, "rgba(24,10,2,.62)", "rgba(24,10,2,0)"), -100, -20, 1400, 210); for (const [a, b] of KEM) { kut(c, "rgba(255,232,180,.2)", a - 2, KU, 24, 280); kut(c, "rgba(24,10,2,.5)", b - 24, KT, 26, 420); } c.restore(); });
  // duvar
  c.save(); c.beginPath(); c.rect(-100, -20, 1400, KA + 20); kemerler(c); c.clip("evenodd"); M.almasik(c, -100, -24, 1400, KA + 30, "#c5b38d", 27, 5, "#a9664a"); kut(c, dusey(c, 0, KA, "rgba(40,20,6,.34)", [0.3, "rgba(40,20,6,.04)"], [0.8, "rgba(40,20,6,.06)"], [1, "rgba(40,20,6,.4)"]), -100, -20, 1400, KA + 20); kut(c, yatay(c, 0, W, "rgba(40,20,6,.3)", [0.4, "rgba(40,20,6,.08)"], [1, "rgba(255,238,196,.12)"]), -100, -20, 1400, KA + 20); c.restore();
  for (const [a, b] of KEM) { M.kemerTas(c, a, b, KT, KU, 23, 17, "#dcc79c", "#a9664a"); cizgi(c, "#241c18", 6, [a - 2, KU + 6], [b + 2, KU + 6]); cizgi(c, "rgba(214,214,220,.4)", 1.6, [a - 2, KU + 4], [b + 2, KU + 4]); }
  for (const [a, b] of [[270, 304], [571, 644], [911, 984]]) { kut(c, dusey(c, KU - 6, KU + 8, "#e6d6b0", "#9c8a66"), a, KU - 6, b - a, 13); kut(c, "rgba(30,14,4,.36)", a, KU + 7, b - a, 5); }
  nalbantDur(c, v === 2); fenerCiz(c); if (v === 2) dizgin(c, 607, 300, "#7a3a1e", true, 1);
  // döşeme
  M.yerYuz(c, [KA, -100, 1300], [H, 600 - 1340, 600 + 1340], 1000, 443, arnavut(v === 2)); kut(c, dusey(c, KA, KA + 40, "rgba(24,10,2,.46)", "rgba(24,10,2,0)"), -100, KA, 1055, 40);
  if (v === 2) { for (const [x, y, a, b] of [[430, 700, 96, 13], [690, 746, 130, 16], [930, 640, 60, 9], [230, 668, 60, 8]]) { const g = c.createRadialGradient(0, 0, 0, 0, 0, a); g.addColorStop(0, "rgba(196,214,226,.42)"); g.addColorStop(0.7, "rgba(176,198,212,.24)"); g.addColorStop(1, "rgba(176,198,212,0)"); c.save(); c.translate(x, y); c.scale(1, b / a); c.fillStyle = g; c.fillRect(-a, -a, a * 2, a * 2); c.restore(); } }
  else { saplar(c, 210, (u, w) => { const y = KA + 6 + Math.pow(w, 0.8) * 310, k = (y - UF) / 560; return [u * 1400 - 100, y, k]; }, 41); saplar(c, 130, (u, w) => { const y = KA + 2 + w * 34; return [300 + u * 640, y, 0.6]; }, 47); }
  orsCiz(c, 262, 602); tekne(c, 92, 652, 60, 78);
  if (v === 2) { for (const [w, r] of [[7, "#3a2212"], [4, "#a87846"]]) cizgi(c, r, w, [318, 470], [330, 262]); for (let i = 0; i < 16; i++) cizgi(c, i % 2 ? "#a88a4a" : "#7a5f2c", 2.6, [319 + (rs(i) - 0.5) * 8, 466], [300 + i * 2.6, 520 + rs(i * 3) * 9]); cizgi(c, "#8a2f2a", 4, [309, 474], [329, 476]); }
}
function samanYigini(c) {   // önde ot yığını, saplı ahşap yaba
  for (const [w, r] of [[9, "#4a2e18"], [5.6, "#b08a54"]]) { cizgi(c, r, w, [1164, 560], [1186, 338]); } golge(c, 1112, 676, 140, 15, 0.42);
  const yol = () => { c.beginPath(); c.moveTo(986, 680); c.quadraticCurveTo(996, 640, 1030, 612); c.quadraticCurveTo(1050, 566, 1096, 552); c.quadraticCurveTo(1140, 528, 1178, 552); c.quadraticCurveTo(1216, 566, 1236, 610); c.lineTo(1240, 684); c.quadraticCurveTo(1110, 694, 986, 680); c.closePath(); };
  yol(); c.fillStyle = dusey(c, 540, 690, "#dfbd66", [0.5, "#c19a44"], [1, "#7e5c22"]); c.fill(); kirp(c, yol, () => { saplar(c, 520, (u, w) => [976 + u * 270, 548 + w * 140, 0.78 + w * 0.34], 61); const g = c.createLinearGradient(980, 0, 1240, 0); g.addColorStop(0, "rgba(40,18,2,.34)"); g.addColorStop(0.4, "rgba(40,18,2,0)"); c.fillStyle = g; c.fillRect(970, 530, 270, 160); kut(c, dusey(c, 630, 690, "rgba(40,18,2,0)", "rgba(40,18,2,.4)"), 970, 630, 280, 60); });
  saplar(c, 90, (u, w, i) => { const q = i / 90 * Math.PI, x = 1112 - Math.cos(q) * 130; return [x - 8, 684 - Math.pow(Math.sin(q), 0.7) * 132 + w * 10, 0.9]; }, 71); saplar(c, 40, (u, w) => [950 + u * 270, 676 + w * 20, 0.9], 77);
}

// ---------- canlı: atlar, nalbant, seyis, ocak
const cik = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
function nalbant(c, t, suda) {
  const X = 175, Y = 600, B = 338, o = { act: "stand", t, robe: "#46535c", inner: "#d8c8a8", trim: "#8a7a5a", sash: "#33241a", kilik: "onluk", onlukRenk: "#5e3d24", hat: "keceli", hatColor: "#8a6a48", skin: "#a86f48", beard: "#8a8078", beardLen: 0.6, brow: "#6a6058", seed: 14, yav: "nalbant" };
  if (suda) {   // kızgın nal suya girer, buğusu kalkar, geri çıkar
    const u = (t % 9) / 9, d = cik(0.3, 0.38, u) * (1 - cik(0.78, 0.86, u)), hx = 0.19 - d * 0.02, hy = -0.545 + d * 0.06, isi = u < 0.3 ? 1 : u > 0.86 ? 0.5 : 1 - cik(0.3, 0.6, u) * 0.6; F.person(c, X, Y, B, { ...o, dir: -1, armTo: [hx, hy], backTo: [0.1, -0.5], backPose: "fist" });
    const h = [X - hx * B, Y + hy * B], uc = [98, 500 + d * 82]; kiskac(c, h, uc); if (d < 0.9) { isik(c, uc[0] - 2, uc[1] + 9, 44, "255,120,40", 0.5 * isi); nal(c, uc[0] - 2, uc[1] + 10, 1.02, isi > 0.7 ? "#ff8a2c" : "#c8481c", 0.2, 1); }
    if (d > 0.4) M.buhar(c, 92, 576, 92, t * 2.4, "ak", Math.min(1, d) * (1 - cik(0.6, 0.82, u) * 0.7), 9); return;
  }
  const u = (t * 0.9) % 1, k = u < 0.5 ? cik(0, 0.42, u) : 1 - Math.pow(Math.min(1, (u - 0.5) / 0.12), 2), vur = u > 0.6 && u < 0.86 ? (u - 0.6) / 0.26 : -1, hx = 0.205 + k * 0.045, hy = -0.5 - k * 0.37;
  F.person(c, X, Y, B, { ...o, dir: 1, armTo: [hx, hy], backTo: [0.115, -0.465], backPose: "fist" }); kiskac(c, [X + 0.115 * B + 2, Y - 0.465 * B], [256, 461]); nal(c, 270, 462, 0.94, "#ff8a2c", 1.5, 1); isik(c, 268, 460, vur >= 0 ? 74 - vur * 30 : 40, "255,150,60", vur >= 0 ? 0.62 - vur * 0.2 : 0.4);
  { const x = X + hx * B + 3, y = Y + hy * B, a = 0.42 - k * 1.95; c.save(); c.translate(x, y); c.rotate(a); cizgi(c, "#3a2212", 8, [-12, 0], [42, 0]); cizgi(c, "#a87846", 5, [-12, 0], [42, 0]); c.fillStyle = dusey(c, -18, 18, "#9aa0a8", "#3a3e44"); c.strokeStyle = "#17191c"; c.lineWidth = 1.4; c.beginPath(); c.roundRect(34, -17, 17, 34, 3); c.fill(); c.stroke(); c.restore(); }
  if (vur >= 0) for (let i = 0; i < 14; i++) { const q = rs(i + Math.floor(t * 0.9) * 7), a = -Math.PI * (0.06 + q * 0.88), L = 24 + rs(i * 3) * 74, x = 268 + Math.cos(a) * L * vur * 1.3, y = 460 + Math.sin(a) * L * vur + 62 * vur * vur; cizgi(c, `rgba(255,${190 + (i % 3) * 25},${90 + (i % 2) * 80},${1 - vur})`, 2.4, [x, y], [x - Math.cos(a) * 9, y - Math.sin(a) * 9]); }
}
function kiskac(c, h, uc) { for (const [w, r] of [[6, "#1c1e22"], [2.6, "#7e848c"]]) { cizgi(c, r, w, [h[0] - 3, h[1] - 6], [uc[0], uc[1] + 2]); cizgi(c, r, w, [h[0] + 3, h[1] + 5], [uc[0] + 2, uc[1] - 3]); } }
function seyis(c, t, v, ferhad) {
  const o = { kim: "seyis", t, robe: "#5a4a34", inner: "#d8c8a8", trim: "#8a6a3a", sash: "#8a3a2a", skin: "#b87c52", hat: "sarik", beard: "#4a3422", beardLen: 0.45, brow: "#3a281a", seed: 6, yav: "seyis" };
  if (v === 1) {   // ölçekle arpa döker
    const X = 462, Y = 502, B = 268, u = (t % 7) / 7, d = cik(0.1, 0.22, u) * (1 - cik(0.7, 0.82, u)), hx = 0.235, hy = -0.6; F.person(c, X, Y, B, { ...o, act: "stand", dir: 1, armTo: [hx, hy], backTo: [0.13, -0.575] }); const x = X + 0.2 * B, y = Y - 0.6 * B; c.save(); c.translate(x, y); c.rotate(0.14 + d * 0.7); cokgen(c, yatay(c, -19, 19, "#5a3a20", [0.35, "#b08350"], [1, "#4a2e18"]), [[-20, -17], [20, -17], [16, 15], [-16, 15]], "#2a170a", 1.4); kut(c, "#2e2a28", -19, -12, 38, 3); kut(c, "#2e2a28", -17, 8, 34, 3); oval(c, "#d9b45a", 0, -17, 19, 4.6); c.restore();
    if (d > 0.5) for (let i = 0; i < 26; i++) { const q = (t * 1.9 + rs(i)) % 1; oval(c, i % 3 ? "#e2bf66" : "#b08a3a", x + 19 + q * 7 + (rs(i * 3) - 0.5) * 9, y - 4 + q * q * 46 + q * 6, 1.8, 2.6); } return;
  }
  if (v === 2) {   // koşumu yağlı bezle ovar
    const X = 530, Y = 506, B = 271, k = Math.sin(t * 3.2), hy = -0.55 + k * 0.045; F.person(c, X, Y, B, { ...o, act: "stand", dir: 1, armTo: [0.268, hy], backTo: [0.2, -0.68], backPose: "fist" }); const x = X + 0.268 * B + 5, y = Y + hy * B; c.fillStyle = "#d8c49a"; c.beginPath(); c.moveTo(x - 9, y - 7); c.quadraticCurveTo(x + 8, y - 11, x + 11, y - 1); c.quadraticCurveTo(x + 13, y + 11, x + 1, y + 17); c.quadraticCurveTo(x - 9, y + 11, x - 9, y - 7); c.fill(); return;
  }
  if (v === 3 || ferhad) { F.person(c, ferhad ? 508 : 470, 502, 268, { ...o, act: "stand", dir: ferhad ? -1 : 1, armTo: ferhad ? [0.035, -0.5] : [0.24, -0.7], backTo: ferhad ? [-0.03, -0.495] : [-0.03, -0.5] }); return; }
  // yabayla yemliğe ot atar
  const X = 440, Y = 504, B = 269, u = (t % 6) / 6, d = cik(0.12, 0.34, u) * (1 - cik(0.62, 0.8, u)), a = [X + (0.15 + d * 0.05) * B, Y - (0.56 + d * 0.08) * B], b = [X - 0.02 * B, Y - (0.47 + d * 0.02) * B]; F.person(c, X, Y, B, { ...o, act: "stand", dir: 1, armTo: [(a[0] - X) / B, (a[1] - Y) / B], backTo: [(b[0] - X) / B, (b[1] - Y) / B], backPose: "fist" });
  const A = Math.atan2(a[1] - b[1], a[0] - b[0]); c.save(); c.translate(a[0], a[1]); c.rotate(A); for (const [w, r] of [[6, "#4a2e18"], [3.4, "#b08a54"]]) { cizgi(c, r, w, [-104, 0], [44, 0]); for (const q of [-1, 0, 1]) { c.strokeStyle = r; c.lineWidth = w * 0.7; c.beginPath(); c.moveTo(42, 0); c.quadraticCurveTo(50, q * 11, 78, q * 11 - 4); c.stroke(); } } if (u < 0.52) { oval(c, "#c19a44", 64, -9, 23, 11); saplar(c, 34, (p, q) => [44 + p * 34, -18 + q * 18, 0.72], 91); } c.restore();
  if (u > 0.5 && u < 0.66) saplar(c, 16, (p, q) => [a[0] + 52 + p * 34, a[1] + 6 + q * 16 + (u - 0.5) * 220, 0.7], 95);
}
// Ferhad Ağa dizginleri, nalları yoklar
function ferhad(c, t) { const k = Math.sin(t * 1.3), n = Math.sin(t * 0.23) > 0; F.person(c, 352, 516, 278, { ...F.hooks.kucuk("ferhad"), kim: "ferhad", act: "stand", t, dir: -1, seed: 4, armTo: n ? [0.31, -0.82 + k * 0.02] : [0.29, -0.66 + k * 0.012], backTo: [-0.03, -0.5] }); }
const yer = (t, f) => { const s = Math.sin(t * 0.21 + f); return 0.24 + 0.24 * Math.max(-1, Math.min(1, s * 2.6)); };   // başını yemliğe eğer, arada kaldırır
// atı büyük gösteren geniş ekranlar (groom.js) resmin iki yanını da görür: duvar ile döşeme yüzer birim taşar
const genis = (c, ad, f) => { c.save(); c.translate(-100, 0); M.sabit(c, ad, W + 200, H, g => { g.translate(100, 0); f(g); }); c.restore(); };
addFlat("ahir", c => {
  const { ctx, t, m } = c, o = c.o, mv = mev(), v = sira(4), is = c.awake && !o.quiet, gun = c.day > 0.4 && SEAS.over < 0.6, yan = c.day < 0.78, fer = !!(c.kv && c.kv.ferhad && is), D = dayIndex();
  // dışarısı: pencerelerde gök, kapıda avlu
  sky(ctx, m, 330, 40, 900, 340, t); ctx.save(); kapiYol(ctx); ctx.clip(); M.sabit(ctx, `ahirdis|${mv}`, W, H, g => bahceGor(g, [[KAPI[0], KAPI[1], KAPI[2], ARKA]], mv)); ctx.fillStyle = `rgba(255,246,222,${0.14 * c.day})`; ctx.fillRect(1000, 80, 200, 320); ctx.restore();
  genis(ctx, "ahirarka", arkaKat);
  // yemlikteki atlar
  const uy = c.awake ? 0 : 0.3; flatHorse(ctx, 405, 420, 218, t + 3, { ...siradan(D + 2), eat: uy || (v === 1 ? 0.46 : yer(t, 0.6)), tack: { yular: { col: "#c9ad78", rope: true } } }); flatHorse(ctx, 809, 420, 218, t + 11, { ...siradan(D * 5 + 4 + (D % 3)), dir: -1, eat: uy || (v === 1 ? 0.45 : yer(t, 3.4)), tack: { yular: { col: "#8a3a2a", rope: true } } });
  ctx.save(); ctx.beginPath(); kemerler(ctx, 0.944); ctx.clip(); ctx.fillStyle = `rgba(44,22,6,${o.quiet ? 0.36 : 0.2})`; ctx.fillRect(300, 40, 680, 440); ctx.restore();
  genis(ctx, `ahiron|${v}`, g => onKat(g, v));
  const kisi = is && !SAHNE.bos; if (kisi && SAHNE.kim !== "seyis") seyis(ctx, t, fer ? 3 : v, fer); if (fer) ferhad(ctx, t);
  M.sabit(ctx, "ahirorta", W, H, g => { acikCuval(g, 338, 556, 78, "#d9b45a", "#c4ad84", 4); sehpaEyer(g, 440, 614, 192); });
  // ocak
  const guc = is ? 1 : 0.3; for (let i = 0; i < 12; i++) oval(ctx, `rgba(255,${90 + (i % 3) * 40},30,${0.45 + 0.3 * Math.sin(t * 2.4 + i * 1.7)})`, 66 + rs(i * 3) * 52, 388 - rs(i * 7) * 7, 4.4, 3); if (is) M.alevGur(ctx, 92, 389, 24, 44 * guc, t, { n: 4 }); isik(ctx, 92, 372, 120, "255,140,50", 0.3 * guc + 0.04 * Math.sin(t * 11)); c.lamps.push([92, 372, is ? 190 : 90]);
  if (yan) { isik(ctx, ...FENER, 60, "255,206,120", 0.5); oval(ctx, "#ffdf96", FENER[0], FENER[1] + 2, 5, 10); oval(ctx, "#fffbe8", FENER[0], FENER[1] + 5, 2.4, 5.4); c.lamps.push([...FENER, 300]); } fenerTel(ctx);
  if (kisi) nalbant(ctx, t, v === 3);
  // şehzadenin atı
  const A = o.quiet ? ATYERI : { ...ATYERI, x: 775 }, at = o.horse || {}, kir = kirli() && o.kir == null, ov = at.overlay || (o.kir > 0 ? (g, s) => toz(g, s, o.kir) : kir ? kirKat(D) : (g, s) => parilti(g, s)); flatHorse(ctx, A.x, A.y, A.s, t, { saddle: o.saddled, eat: o.eat, ...at, overlay: ov }); if (!at.overlay && kir) bacakKir(ctx, A.x, A.y, A.s, D, at.cins);
  genis(ctx, "ahirsaman", samanYigini);
  serce(ctx, 1040, KU + 2, 0.72, t, { dir: 1 }); serce(ctx, 1062, KU + 2, 0.7, t + 2, { dir: -1 });
  // kapıdan giren ışık, içinde uçuşan toz
  if (gun) { for (const [k, a] of [[0, 0.09], [22, 0.07], [44, 0.05]]) M.huzme(ctx, [1000 + k * 0.6, 1180 - k * 0.6, 150], [500 + k, 930 - k, 800], a * c.day, "255,240,200"); for (let i = 0; i < 18; i++) { const k = (t * 0.045 + rs(i)) % 1; oval(ctx, `rgba(255,240,200,${0.55 * Math.sin(k * Math.PI) * c.day})`, 660 + rs(i + 3) * 400 + Math.sin(t * 0.7 + i) * 14, 740 - k * 520, 1.8, 1.8); } }
}, 0.7, true);
