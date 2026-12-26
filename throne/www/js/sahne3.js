// Padişahlık sahnelerinin arka planları (1.16): Kubbealtı, Harem, Tersane kıyısı, ordugâh, İstanbul sokağı, gece odası, kuyruklu yıldız.
// Her sahne 1200×800 sanal tuvalde: duran parça bir kez çizilip saklanır, canlı parça (insan, alev, deniz) her karede çizilir.
import { H, cypress } from "./flat.js";
import { person, birds } from "./life.js";
import { kadirga2 } from "./sarayart.js";
import { hat } from "./hat.js";
import { karla } from "./sahnehava.js";
const TAU = Math.PI * 2, { R, E, rnd } = H, KEEP = new Map();
const P = (c, col, pts, line, lw = 1.5) => { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0], p[1])); c.closePath(); c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
const L = (c, col, lw, ...pts) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0], p[1])); c.stroke(); };
const grad = (c, x, y, x2, y2, ...s) => { const g = c.createLinearGradient(x, y, x2, y2); s.forEach(([k, v]) => g.addColorStop(k, v)); return g; };
const glow = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, col.replace("A", a)); g.addColorStop(1, col.replace("A", 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
// sivri kemer yolu
const arc = (c, x0, x1, top, bot) => { const m = (x0 + x1) / 2, sp = top + (x1 - x0) * 0.5; c.beginPath(); c.moveTo(x0, bot); c.lineTo(x0, sp); c.quadraticCurveTo(x0, top + (sp - top) * 0.25, m, top); c.quadraticCurveTo(x1, top + (sp - top) * 0.25, x1, sp); c.lineTo(x1, bot); c.closePath(); };
const at = (c, x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
const bulut = c => { for (const [x, y, q] of [[330, 120, 1], [640, 190, 0.7], [930, 110, 1.1]]) { c.fillStyle = "rgba(255,248,232,.5)"; c.beginPath(); for (let i = 0; i < 6; i++) { const X = x + (i - 2.5) * 30 * q, Y = y - Math.sin((i + 0.5) / 6 * Math.PI) * 16 * q; c.moveTo(X + 30 * q, Y); c.ellipse(X, Y, 30 * q, 13 * q, 0, 0, TAU); } c.fill(); } };
const alev = (c, x, y, s, t) => { glow(c, x, y - s, s * 9, "rgba(255,190,90,A)", 0.32 + 0.05 * Math.sin(t * 9 + x)); for (const [k, col] of [[1, "#ff9a3a"], [0.6, "#ffe08a"]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - s * 0.4 * k, y); c.quadraticCurveTo(x - s * 0.5 * k, y - s * 0.8 * k, x + Math.sin(t * 11 + x) * s * 0.18, y - s * 1.7 * k); c.quadraticCurveTo(x + s * 0.5 * k, y - s * 0.8 * k, x + s * 0.4 * k, y); c.fill(); } };

let KAR = false; const KARLI = new Set(["sokak", "sefer", "liman"]);
export const karKoy = v => { KAR = !!v; };   // sonraki çizimde duran resim karlı mı
function sahne(ctx, w, h, key, still, live, t) {
  if (!(w > 0 && h > 0)) return;   // ekran gizliyken tuval 0 boyutlu olur
  const k = Math.max(w / 1200, h / 800), ox = (w - 1200 * k) / 2, oy = h - 800 * k, q = Math.min(2, window.devicePixelRatio || 1), kar = KAR && KARLI.has(key), id = key + (kar ? "*" : "") + Math.round(k * 200) + "|" + q;
  let cv = KEEP.get(id);
  if (!cv) { if (KEEP.size > 8) KEEP.clear(); cv = document.createElement("canvas"); cv.width = Math.ceil(1200 * k * q); cv.height = Math.ceil(800 * k * q); const c = cv.getContext("2d"); c.scale(k * q, k * q); c.lineJoin = c.lineCap = "round"; still(c); if (kar) karla(cv, key); KEEP.set(id, cv); }
  ctx.drawImage(cv, ox, oy, 1200 * k, 800 * k);
  if (live) { ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k); ctx.lineJoin = ctx.lineCap = "round"; live(ctx, t); ctx.restore(); }
}

// ---------- Kubbealtı: kasnak pencereli kubbe, kırmızı-beyaz kemerler, padişahın altın kafesi, çini, dört yanı sedir
function kubbealti(c) {
  R(c, grad(c, 0, 0, 0, 800, [0, "#e9d9b4"], [1, "#cdb486"]), 0, 0, 1200, 800);
  // kubbe içi: kalem işi göbek, dilimler, kasnak pencereleri
  c.save(); c.beginPath(); c.ellipse(600, 170, 520, 235, 0, Math.PI, TAU); c.lineTo(1120, 180); c.lineTo(80, 180); c.clip();
  R(c, "#7a1f26", 0, 0, 1200, 190); for (let i = 0; i <= 24; i++) { const a = Math.PI + i / 24 * Math.PI; L(c, i % 2 ? "#d9b25a" : "#2a4f86", i % 2 ? 3 : 7, [600, -30], [600 + Math.cos(a) * 560, 170 + Math.sin(a) * 250]); }
  for (const [r, col] of [[150, "#22355e"], [140, "#d9b25a"], [128, "#8a2430"], [70, "#d9b25a"], [60, "#22355e"]]) E(c, col, 600, 4, r, r * 0.42);
  for (let i = 0; i < 17; i++) { const a = Math.PI + (i + 0.5) / 17 * Math.PI, x = 600 + Math.cos(a) * 440, y = 172 + Math.sin(a) * 172; c.fillStyle = "#d9b25a"; arc(c, x - 17, x + 17, y - 30, y + 20); c.fill(); c.fillStyle = "#cfe3ea"; arc(c, x - 12, x + 12, y - 24, y + 16); c.fill(); }
  c.restore(); c.strokeStyle = "#d9b25a"; c.lineWidth = 7; c.beginPath(); c.ellipse(600, 170, 520, 235, 0, Math.PI, TAU); c.stroke();
  // duvar: üç sivri kemerli niş, kırmızı-beyaz örgü
  for (const x of [210, 600, 990]) { const a = 150; c.fillStyle = x === 600 ? "#f1e6cc" : "#d8c298"; arc(c, x - a, x + a, 196, 560); c.fill(); for (let i = 0; i < 18; i++) { const pt = (u, r) => { const q = u < 0.5 ? u * 2 : (1 - u) * 2, d = u < 0.5 ? -1 : 1, y0 = 346, cy = 196 + 37.5, X = (1 - q) * (1 - q) * r + 2 * q * (1 - q) * r, Y = (1 - q) * (1 - q) * y0 + 2 * q * (1 - q) * (cy - (r - a)) + q * q * (196 - (r - a)); return [x + d * X, Y]; }, u = i / 18, v = (i + 1) / 18; P(c, i % 2 ? "#f4ead2" : "#a83a2c", [pt(u, a), pt(v, a), pt(v, a + 20), pt(u, a + 20)]); } }
  // yan nişlerde pencere: dışarıda avlunun servileri; alçı vitray
  for (const x of [210, 990]) { c.save(); arc(c, x - 56, x + 56, 262, 440); c.fillStyle = grad(c, 0, 262, 0, 440, [0, "#a8cbdc"], [1, "#e6ecd0"]); c.fill(); c.clip(); at(c, x - 24, 470, () => cypress(c, 0, 0, 150, 0)); at(c, x + 30, 480, () => cypress(c, 0, 0, 120, 0)); c.restore(); L(c, "#6a4426", 5, [x, 264], [x, 440]); for (const y of [320, 380]) L(c, "#6a4426", 4, [x - 55, y], [x + 55, y]); c.strokeStyle = "#7a5228"; c.lineWidth = 9; arc(c, x - 56, x + 56, 262, 440); c.stroke(); }
  // kasr-ı adl penceresi: altın kafes, üstünde tuğralı kitabe
  R(c, "#1f3f6e", 498, 226, 204, 30); R(c, "#d9b25a", 498, 226, 204, 3); R(c, "#d9b25a", 498, 253, 204, 3);
  R(c, "#8a6424", 532, 264, 136, 128); R(c, "#e8c25a", 537, 269, 126, 118); R(c, "#1c0e08", 545, 277, 110, 102); for (let i = 0; i <= 11; i++) { L(c, "#e8c25a", 2.6, [545 + i * 10, 277], [545 + i * 10, 379]); if (i < 11) L(c, "#e8c25a", 2.6, [545, 277 + i * 10.2], [655, 277 + i * 10.2]); } for (let i = 0; i < 5; i++) E(c, "#fff0b8", 556 + i * 22, 268, 3.4, 3.4);
  P(c, "#c8952e", [[526, 264], [674, 264], [650, 252], [550, 252]]);
  H.tileBand(c, 440, 74); R(c, "#7a5228", 0, 514, 1200, 9); R(c, "#d9b25a", 0, 516, 1200, 2);
  // üç yanı dolaşan sedir: çatma yastıklar, püsküller
  R(c, "#8a2430", 0, 570, 1200, 74); R(c, "#6a1a24", 0, 628, 1200, 22); for (let i = 0; i < 60; i++) L(c, "#d9b25a", 2, [i * 20 + 10, 634], [i * 20 + 10, 650]); for (let i = 0; i < 12; i++) { const x = i * 100 + 5, col = ["#1f4f6e", "#8a2f3a", "#2f6a4a", "#b8862e"][i % 4]; c.fillStyle = col; c.beginPath(); c.roundRect(x, 523, 90, 56, 10); c.fill(); c.strokeStyle = "#e3c27a"; c.lineWidth = 2; c.stroke(); for (let k = 0; k < 3; k++) { E(c, "#e3c27a", x + 22 + k * 23, 551, 7, 11); E(c, col, x + 22 + k * 23, 551, 4, 7); } }
  R(c, "#a88a5c", 0, 650, 1200, 150); H.rug(c, 60, 662, 1080, 134, "#8a2430");
}
export function divanBg(ctx, w, h, t) {
  sahne(ctx, w, h, "divan", kubbealti, (c, t) => {
    hat(c, "adl", 600, 241, 180, 21, "#f4dc92");
    // ortadaki kandil halkası ve kapıda çavuşlar, yazıcı kâtip
    L(c, "#6a5228", 2, [600, 20], [600, 128]); c.strokeStyle = "#d9b25a"; c.lineWidth = 5; c.beginPath(); c.ellipse(600, 140, 92, 16, 0, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, x = 600 + Math.cos(a) * 92, y = 140 + Math.sin(a) * 16; L(c, "#d9b25a", 1, [600, 90], [x, y]); E(c, "rgba(190,225,235,.75)", x, y + 13, 8, 11); alev(c, x, y + 14, 5, t + i); }
    for (const [x, d] of [[318, 1], [882, -1]]) person(c, x, 580, 210, { rank: "aga", robe: d > 0 ? "#2a5a4a" : "#6a2a34", hat: "bork", act: "stand", dir: d, look: d * 0.4, t: t + x, seed: x, armTo: [0.2, -0.5], backTo: [0.05, -0.48] }), L(c, "#c9a24a", 5, [x + d * 44, 582], [x + d * 46, 380]), E(c, "#e8c25a", x + d * 46, 376, 9, 9);
    // kafesin ardında bir gölge: padişah dinliyor olabilir
    c.fillStyle = `rgba(255,226,150,${0.1 + 0.05 * Math.sin(t * 0.7)})`; c.beginPath(); c.ellipse(600 + Math.sin(t * 0.3) * 10, 340, 26, 38, 0, 0, TAU); c.fill();
  }, t);
}
// ---------- Harem: Hünkâr Sofası düzeni; çini, çeşme, ocak, sedef dolap
export function haremBg(ctx, w, h, t) {
  sahne(ctx, w, h, "harem", c => {
    R(c, grad(c, 0, 0, 0, 800, [0, "#f1e4c6"], [1, "#d6bf94"]), 0, 0, 1200, 800);
    R(c, "#6a2028", 0, 0, 1200, 46); for (let i = 0; i < 25; i++) { P(c, i % 2 ? "#d9b25a" : "#2a4f86", [[i * 50, 46], [i * 50 + 25, 12], [i * 50 + 50, 46]]); E(c, "#f1e4c6", i * 50 + 25, 34, 4, 4); } R(c, "#d9b25a", 0, 46, 1200, 5);
    H.tileBand(c, 300, 110); H.tileBand(c, 410, 110); R(c, "rgba(206,176,134,.4)", 0, 300, 1200, 220); R(c, "#d9b25a", 0, 296, 1200, 4); R(c, "#7a5228", 0, 520, 1200, 8);
    // çift pencere sırası: üstte vitray, altta kafesli
    for (const x of [300, 460, 740, 900]) { c.fillStyle = "#7a5228"; arc(c, x - 45, x + 45, 70, 190); c.fill(); c.save(); arc(c, x - 36, x + 36, 80, 184); c.clip(); R(c, "#f3e2b8", x - 40, 70, 80, 120); for (let i = 0; i < 12; i++) E(c, ["#c8322a", "#2a6aa8", "#2f8a5a", "#e3a62e"][i % 4], x - 27 + (i % 4) * 18, 112 + Math.floor(i / 4) * 27, 7, 10); c.restore();
      R(c, "#7a4a26", x - 50, 212, 100, 78); R(c, "#bcd6de", x - 42, 220, 84, 62); c.save(); c.beginPath(); c.rect(x - 42, 220, 84, 62); c.clip(); for (let i = -8; i < 12; i++) { L(c, "#8a5a30", 2.4, [x - 42 + i * 12, 220], [x + 20 + i * 12, 282]); L(c, "#8a5a30", 2.4, [x + 42 - i * 12, 220], [x - 20 - i * 12, 282]); } c.restore(); }
    // ocak: çinili davlumbaz
    P(c, "#efe3c8", [[560, 51], [640, 51], [700, 380], [500, 380]], "#c8ab70", 3); H.tileBand(c, 330, 50, 500, 700); c.fillStyle = "#e8d8b4"; c.fillRect(496, 380, 208, 260); c.fillStyle = "#2a130c"; arc(c, 526, 674, 420, 640); c.fill(); for (const x of [508, 692]) { R(c, "#d9b25a", x - 3, 384, 6, 256); }
    // solda selsebil çeşme, sağda sedef kakma dolap
    R(c, "#f2ece0", 60, 330, 130, 300); c.fillStyle = "#c9d6d2"; arc(c, 76, 174, 346, 590); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = "#f7f3ea"; c.beginPath(); c.ellipse(125, 410 + i * 46, 34 + i * 3, 11, 0, 0, Math.PI); c.fill(); c.strokeStyle = "#a9b8b4"; c.lineWidth = 2; c.stroke(); } P(c, "#e9e2d2", [[66, 590], [184, 590], [172, 640], [78, 640]], "#b8ae98");
    R(c, "#4a2616", 1000, 300, 160, 340); for (const [x, y] of [[1010, 312], [1084, 312], [1010, 476], [1084, 476]]) { R(c, "#6a3a20", x, y, 66, 152); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) P(c, "#efe8da", [[x + 17 + j * 32, y + 14 + i * 38 - 9], [x + 27 + j * 32, y + 14 + i * 38 + 3], [x + 17 + j * 32, y + 14 + i * 38 + 15], [x + 7 + j * 32, y + 14 + i * 38 + 3]]); E(c, "#d9b25a", x + 33, y + 146, 4, 4); }
    // sedir
    for (const [a, b] of [[200, 490], [710, 990]]) { R(c, "#7a2a4a", a, 580, b - a, 62); for (let x = a; x < b - 8; x += 12) L(c, "#d9b25a", 2, [x + 6, 634], [x + 6, 648]); for (let i = 0, n = 3; i < n; i++) { const ww = (b - a) / n - 8; c.fillStyle = ["#2f6a5a", "#b8862e", "#3a4f86"][i]; c.beginPath(); c.roundRect(a + 4 + i * (ww + 8), 528, ww, 58, 12); c.fill(); c.strokeStyle = "#f0dca0"; c.lineWidth = 2; c.stroke(); E(c, "#f0dca0", a + 4 + i * (ww + 8) + ww / 2, 557, 12, 12); E(c, "#a8343c", a + 4 + i * (ww + 8) + ww / 2, 557, 7, 7); } }
    R(c, "#b0905e", 0, 648, 1200, 152); H.rug(c, 90, 658, 1020, 138, "#7a2a4a");
    // sini: şerbet, lokum, gül
    E(c, "#8a5a2a", 820, 742, 76, 17); E(c, "#d9a84a", 820, 736, 74, 16); E(c, "#f0cf7a", 820, 735, 62, 12); for (const [x, col] of [[790, "#c8323a"], [822, "#e88aa0"], [850, "#d86a2a"]]) { R(c, "rgba(230,240,240,.8)", x - 8, 706, 16, 26); R(c, col, x - 7, 714, 14, 17); }
  }, (c, t) => {
    for (let i = 0; i < 5; i++) alev(c, 556 + i * 22, 636, 13 + (i % 2) * 6, t + i); R(c, "#4a2a18", 540, 632, 120, 9);
    for (let i = 0; i < 4; i++) L(c, "rgba(150,200,215,.8)", 2, [125 + Math.sin(t * 6 + i) * 3, 380 + i * 46], [125 + Math.sin(t * 6 + i) * 2, 410 + i * 46]);
    for (const x of [400, 800]) { L(c, "#6a5228", 2, [x, 51], [x, 120]); E(c, "rgba(200,60,60,.75)", x, 138, 15, 20); E(c, "#d9b25a", x, 120, 9, 4); alev(c, x, 144, 6, t + x); }
  }, t);
}
// ---------- Haliç: Tersane-i Âmire gözleri, Galata, kadırgalar, iskele
export function limanBg(ctx, w, h, t) {
  sahne(ctx, w, h, "liman", c => {
    R(c, grad(c, 0, 0, 0, 420, [0, "#6fa3c4"], [1, "#f0dcb4"]), 0, 0, 1200, 430); bulut(c);
    c.fillStyle = "#93a89a"; c.beginPath(); c.moveTo(0, 420); for (let i = 0; i <= 24; i++) c.lineTo(i * 50, 310 - Math.sin(i * 0.5) * 34 - Math.sin(i * 1.3) * 10); c.lineTo(1200, 420); c.fill();
    c.fillStyle = "#7f9a72"; c.beginPath(); c.moveTo(0, 430); for (let i = 0; i <= 24; i++) c.lineTo(i * 50, 356 - Math.sin(i * 0.42 + 1) * 22); c.lineTo(1200, 430); c.fill();
    for (let i = 0; i < 34; i++) { const x = 20 + i * 36, y = 372 - Math.sin(x / 119 + 1) * 18 + (i % 3) * 16, ww = 32 + rnd(i) * 10; if (Math.abs(x - 760) < 34) continue; H.house(c, x, y + 8, ww, 34); }
    // Galata kulesi: taş, mazgal, külah
    { const x = 760, y = 380; R(c, grad(c, x - 24, 0, x + 24, 0, [0, "#e0d2b4"], [1, "#a8987a"]), x - 24, y - 150, 48, 160); for (let j = 0; j < 12; j++) L(c, "rgba(90,74,50,.3)", 1, [x - 24, y - 146 + j * 13], [x + 24, y - 146 + j * 13]); R(c, "#c8b896", x - 29, y - 158, 58, 10); for (const d of [-14, 0, 14]) { c.fillStyle = "#3a3428"; arc(c, x + d - 4, x + d + 4, y - 142, y - 122); c.fill(); } P(c, "#5a6a7a", [[x - 32, y - 158], [x + 32, y - 158], [x, y - 222]]); L(c, "#d9b25a", 3, [x, y - 222], [x, y - 238]); }
    at(c, 150, 350, () => H.mosque(c, 0, 0, 130, 0)); at(c, 1070, 352, () => H.mosque(c, 0, 0, 100, 0));
    // tersane gözleri kıyıda
    R(c, "#cdbb98", 330, 372, 350, 58); for (let i = 0; i < 7; i++) { const x = 334 + i * 49; P(c, "#a84a32", [[x - 3, 374], [x + 24, 350], [x + 51, 374]], "#7a3020"); c.fillStyle = "#33261a"; arc(c, x + 5, x + 43, 380, 430); c.fill(); P(c, "#7a4a28", [[x + 12, 422], [x + 36, 422], [x + 31, 430], [x + 16, 430]]); }
    for (let i = 0; i < 9; i++) at(c, 830 + i * 22, 400, () => cypress(c, 0, 0, 44 + rnd(i) * 26, 0));
    R(c, "#b8a47c", 0, 424, 1200, 9); R(c, grad(c, 0, 430, 0, 800, [0, "#5f97a8"], [1, "#1d4a62"]), 0, 432, 1200, 368);
    for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(240,225,190,.13)"; c.fillRect(rnd(i) * 1200, 436 + rnd(i + 50) * 40, 40, 2); }
  }, (c, t) => {
    for (let r = 0; r < 9; r++) { const y = 452 + r * r * 3.6 + r * 6; c.strokeStyle = `rgba(230,244,248,${0.3 - r * 0.02})`; c.lineWidth = 1.5 + r * 0.2; c.beginPath(); for (let x = -20; x <= 1220; x += 20) c.lineTo(x, y + Math.sin(x / (22 + r * 5) + t * 1.5 + r) * (1.5 + r * 0.5)); c.stroke(); }
    kadirga2(c, 300 + Math.sin(t * 0.08) * 30, 484, 78, t, 1); kadirga2(c, 880 - Math.sin(t * 0.07) * 30, 520, 110, t + 2, -1); kadirga2(c, 590 + Math.sin(t * 0.05) * 40, 590, 165, t + 4, 1);
    birds(c, 380, 150, 6, 9, t);
    // iskele: kazıklar, halat, fıçı, gülle, ip taşıyan leventler
    R(c, "#6f4c2a", 0, 706, 1200, 94); for (let i = 0; i < 30; i++) { R(c, "rgba(40,22,10,.4)", i * 40, 706, 2.5, 94); E(c, "#3a2414", i * 40 + 20, 714, 2, 2); } R(c, "#8a6238", 0, 702, 1200, 8); for (const x of [60, 330, 870, 1140]) { R(c, "#4a2e18", x, 660, 24, 60); E(c, "#6f4c2a", x + 12, 660, 12, 5); c.strokeStyle = "#c9a86a"; c.lineWidth = 5; for (const y of [680, 687]) { c.beginPath(); c.moveTo(x - 1, y); c.quadraticCurveTo(x + 12, y + 6, x + 25, y); c.stroke(); } }
    for (const [x, y] of [[960, 706], [1010, 706], [985, 662]]) { c.fillStyle = "#8a5a30"; c.beginPath(); c.moveTo(x - 19, y); c.quadraticCurveTo(x - 26, y - 23, x - 19, y - 46); c.lineTo(x + 19, y - 46); c.quadraticCurveTo(x + 26, y - 23, x + 19, y); c.fill(); for (const k of [10, 36]) L(c, "#3a2a1c", 4, [x - 22, y - k], [x + 22, y - k]); E(c, "#a8743f", x, y - 46, 19, 5); }
    for (const [i, x] of [[0, 170], [1, 700], [2, 1080]]) person(c, x, 712, 150, { robe: ["#2a4f6e", "#8a3a2a", "#3a6a4a"][i], hat: i === 1 ? "sarik" : "takke", act: i === 1 ? "stand" : "carry", dir: i ? -1 : 1, t: t + i, seed: i * 3 + 1 });
  }, t);
}
// ---------- Ordugâh: otağ-ı hümâyun, tuğlar, sancaklar, sıra sıra çadır, topçu bataryası
const cadir = (c, x, y, s, a, b) => { E(c, "rgba(0,0,0,.18)", x, y, s * 0.72, s * 0.07); for (let i = 0; i < 6; i++) P(c, i % 2 ? a : b, [[x - s * 0.62 + i * s * 0.207, y], [x - s * 0.62 + (i + 1) * s * 0.207, y], [x - s * 0.5 + (i + 1) * s * 0.167, y - s * 0.42], [x - s * 0.5 + i * s * 0.167, y - s * 0.42]]); for (let i = 0; i < 6; i++) P(c, i % 2 ? b : a, [[x - s * 0.54 + i * s * 0.18, y - s * 0.42], [x - s * 0.54 + (i + 1) * s * 0.18, y - s * 0.42], [x, y - s]]); for (let i = 0; i < 9; i++) E(c, "#e3b84c", x - s * 0.5 + i * s * 0.125, y - s * 0.4, s * 0.035, s * 0.03); c.fillStyle = "#2a160e"; c.beginPath(); c.moveTo(x - s * 0.1, y); c.quadraticCurveTo(x - s * 0.1, y - s * 0.24, x, y - s * 0.36); c.quadraticCurveTo(x + s * 0.1, y - s * 0.24, x + s * 0.1, y); c.fill(); E(c, "#e3b84c", x, y - s, s * 0.035, s * 0.035); };
export function seferBg(ctx, w, h, t) {
  sahne(ctx, w, h, "sefer", c => {
    R(c, grad(c, 0, 0, 0, 470, [0, "#5a6a94"], [0.55, "#d98a5a"], [1, "#f6d08a"]), 0, 0, 1200, 480); bulut(c); E(c, "rgba(255,236,180,.9)", 860, 380, 46, 46); glow(c, 860, 380, 260, "rgba(255,214,130,A)", 0.5);
    for (const [col, y, a, s] of [["#8a7a94", 410, 36, 1], ["#7d7a62", 446, 22, 4]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, 800); for (let i = 0; i <= 40; i++) c.lineTo(i * 30, y - Math.sin(i * 0.33 + s) * a - Math.sin(i * 0.9 + s) * a * 0.3); c.lineTo(1200, 800); c.fill(); }
    R(c, grad(c, 0, 460, 0, 800, [0, "#8a8a4e"], [1, "#5c5a30"]), 0, 466, 1200, 340); for (let i = 0; i < 160; i++) { const y = 480 + rnd(i) * 310; L(c, "rgba(50,56,22,.35)", 1.5, [rnd(i + 200) * 1200, y], [rnd(i + 200) * 1200 + 3, y - 8]); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 16 - r * 2; i++) cadir(c, 30 + i * (76 + r * 14) + r * 30, 478 + r * 24, 40 + r * 12, "#f0e4c8", i % 3 ? "#dccba4" : "#b0563a");
    P(c, "#a99462", [[540, 800], [690, 800], [622, 520], [604, 520]]);
    // otağ: üç direkli, kırmızı yeşil atlas, altın saçak, zokak perdesi
    { const x = 400, y = 640; E(c, "rgba(0,0,0,.22)", x, y, 270, 18); P(c, "#8f2430", [[x - 250, y], [x + 250, y], [x + 236, y - 104], [x - 236, y - 104]]); for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? "#1f5a44" : "#a42a36"; c.fillRect(x - 244 + i * 37.6, y - 104, 37, 104); c.strokeStyle = "#e3b84c"; c.lineWidth = 2; arc(c, x - 238 + i * 37.6, x - 212 + i * 37.6, y - 92, y - 12); c.stroke(); E(c, "#e3b84c", x - 225 + i * 37.6, y - 50, 5, 9); }
      for (const [d, hh] of [[-140, 210], [140, 210], [0, 262]]) { P(c, "#a42a36", [[x + d - 118, y - 104], [x + d + 118, y - 104], [x + d + 12, y - hh], [x + d - 12, y - hh]], "#7a1c26"); for (const q of [-0.55, -0.1, 0.35]) P(c, "#1f5a44", [[x + d + q * 118, y - 104], [x + d + q * 118 + 26, y - 104], [x + d + q * 12 + 3, y - hh], [x + d + q * 12, y - hh]]); E(c, "#f0cf6a", x + d, y - hh - 6, 10, 10); L(c, "#e3b84c", 3, [x + d, y - hh - 8], [x + d, y - hh - 30]); }
      for (let i = 0; i < 26; i++) { c.fillStyle = "#e3b84c"; c.beginPath(); c.arc(x - 240 + i * 19.2, y - 104, 9.5, 0, Math.PI); c.fill(); } c.fillStyle = "#2a100e"; arc(c, x - 36, x + 36, y - 98, y); c.fill(); P(c, "#c8952e", [[x - 38, y - 60], [x - 38, y], [x - 20, y], [x - 30, y - 80]]); P(c, "#c8952e", [[x + 38, y - 60], [x + 38, y], [x + 20, y], [x + 30, y - 80]]); }
    // top bataryası
    for (const [x, y, s] of [[770, 640, 0.8], [900, 660, 0.95]]) at(c, x, y, () => { c.scale(s, s); E(c, "rgba(0,0,0,.2)", 0, 26, 70, 8); P(c, "#5a3a22", [[-64, 20], [-54, 4], [30, -6], [34, 8]]); c.save(); c.rotate(-0.13); R(c, grad(c, 0, -14, 0, 14, [0, "#e0b45a"], [1, "#7a5420"]), -40, -20, 116, 24); R(c, "#e8c878", 68, -23, 10, 30); R(c, "#c8983e", 6, -22, 7, 28); R(c, "#c8983e", -42, -23, 9, 30); c.restore(); c.strokeStyle = "#3a2414"; c.lineWidth = 6; c.beginPath(); c.arc(4, 8, 22, 0, TAU); c.stroke(); c.lineWidth = 3; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI; L(c, "#3a2414", 3, [4 - Math.cos(a) * 22, 8 - Math.sin(a) * 22], [4 + Math.cos(a) * 22, 8 + Math.sin(a) * 22]); } for (const [a, b] of [[88, 18], [104, 18], [120, 18], [96, 4], [112, 4], [104, -10]]) E(c, "#33302e", a, b, 8, 8); });
  }, (c, t) => {
    // tuğlar ve sancaklar
    for (const [x, y] of [[606, 648], [664, 652]]) { L(c, "#8a2430", 7, [x, y], [x, y - 230]); for (let k = 0; k < 6; k++) L(c, "#e3b84c", 3, [x - 3, y - 30 - k * 34], [x + 3, y - 40 - k * 34]); E(c, "#f0cf6a", x, y - 238, 11, 13); for (let k = 0; k < 9; k++) { c.strokeStyle = k % 2 ? "#2a1a12" : "#4a2e1c"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y - 222); c.quadraticCurveTo(x + (k - 4) * 6, y - 200, x + (k - 4) * 4.5 + Math.sin(t * 2 + k * 0.4) * 5, y - 140); c.stroke(); } }
    const san = (x, y, hh, col) => { L(c, "#6a4a2a", 5, [x, y], [x, y - hh]); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - hh); for (let i = 0; i <= 8; i++) c.lineTo(x + i * 12, y - hh + Math.sin(t * 4 - i * 0.7) * i * 0.9); c.lineTo(x + 76, y - hh + 32 + Math.sin(t * 4 - 5) * 6); for (let i = 8; i >= 0; i--) c.lineTo(x + i * 12, y - hh + 64 + Math.sin(t * 4 - i * 0.7) * i * 0.9); c.fill(); c.strokeStyle = "#f0dca0"; c.lineWidth = 5; c.beginPath(); c.arc(x + 38, y - hh + 33 + Math.sin(t * 4 - 2) * 3, 13, 0.6, TAU - 0.6); c.stroke(); };
    san(735, 600, 220, "#b8202c"); san(1010, 610, 200, "#1f6a48"); 
    // ateş başında askerler, nöbetçi
    for (const [i, x] of [[0, 990], [1, 1100]]) person(c, x, 716, 148, { robe: i ? "#8a2a2a" : "#2a4f7a", hat: "bork", act: "stand", dir: i ? -1 : 1, look: i ? -0.5 : 0.5, t: t + i, seed: i + 7, armTo: [0.26, -0.52] });
    R(c, "#4a2e1a", 1026, 720, 44, 8); alev(c, 1048, 722, 22, t); person(c, 700, 730, 160, { robe: "#8a2430", hat: "bork", act: "stand", dir: 1, t, seed: 4, armTo: [0.22, -0.55] }); L(c, "#6a4a2a", 5, [736, 734], [736, 540]); P(c, "#cfd4d8", [[728, 545], [744, 545], [736, 510]]);
    for (let i = 0; i < 7; i++) { const u = (t * 0.08 + i / 7) % 1; E(c, `rgba(230,220,200,${0.2 * (1 - u)})`, 1048 + Math.sin(u * 7) * 20, 690 - u * 300, 10 + u * 34, 8 + u * 22); }
  }, t);
}
// ---------- İstanbul sokağı: iki yanda cumbalı evler, dükkân sırası, ufukta Süleymaniye
let GECE = false;   // gece sokakta duranların elinde fener var
export function sokakBg(ctx, w, h, t) {
  sahne(ctx, w, h, "sokak", c => {
    R(c, grad(c, 0, 0, 0, 460, [0, "#7fb0d0"], [1, "#f4e4c0"]), 0, 0, 1200, 480); bulut(c);
    c.fillStyle = "#a9b39a"; c.beginPath(); c.moveTo(0, 480); for (let i = 0; i <= 24; i++) c.lineTo(i * 50, 372 - Math.sin(i / 24 * Math.PI) * 56); c.lineTo(1200, 480); c.fill();
    at(c, 600, 350, () => { c.globalAlpha = 0.92; H.mosque(c, 0, 0, 230, 0); c.scale(-1, 1); c.globalAlpha = 1; }); for (let i = 0; i < 16; i++) H.house(c, 330 + i * 34, 396 + (i % 3) * 12, 32, 34);
    // kaldırım: ortası oluklu arnavut taşı
    P(c, "#a9977a", [[430, 440], [770, 440], [1200, 800], [0, 800]]); for (let r = 0; r < 15; r++) { const y = 446 + r * r * 1.62, y2 = 446 + (r + 1) * (r + 1) * 1.62, k = (y - 440) / 360, a = 430 - k * 430, b = 770 + k * 430, n = 15; for (let i = 0; i < n; i++) { const x = a + (b - a) * (i + (r % 2) * 0.5) / n; E(c, ["#b8a68a", "#9d8b70", "#c2b296"][(i * 7 + r * 3) % 3], x, (y + y2) / 2, (b - a) / n * 0.46, (y2 - y) * 0.44); } } P(c, "rgba(80,66,48,.35)", [[596, 440], [604, 440], [622, 800], [578, 800]]);
    // yan evler: arkadan öne büyür
    for (const [k, y, s] of [[0, 470, 96], [1, 520, 130], [2, 600, 184], [3, 720, 268]]) for (const d of [-1, 1]) at(c, d < 0 ? 450 - [0, 74, 176, 330][k] - s * 0.62 : 750 + [0, 74, 176, 330][k] - s * 0.38, y, () => H.house(c, k * 0.37 + (d > 0 ? 3 : 0), 0, s, s * 1.55, d > 0 ? "#a8452f" : "#94402c"));
    // dükkânlar: kepenk tezgâh, tente, mal
    for (const [x, y, s, a, k] of [[266, 640, 1, "#c8762e", 0], [934, 640, 1, "#3a6a8a", 1]]) at(c, x, y, () => { c.scale(s, s); P(c, a, [[-74, -92], [74, -92], [92, -60], [-92, -60]]); for (let i = 0; i < 6; i++) P(c, "#f0e2c0", [[-62 + i * 25, -92], [-50 + i * 25, -92], [-62 + i * 31, -60], [-77 + i * 31, -60]]); L(c, "#5a3a20", 5, [-84, -60], [-84, 0]); L(c, "#5a3a20", 5, [84, -60], [84, 0]); R(c, "#6a4426", -80, -24, 160, 26); R(c, "#8a5e36", -84, -28, 168, 7); for (let i = 0; i < 6; i++) { const X = -64 + i * 25; if (k) { R(c, ["#a8343c", "#2a6a5a", "#d9a83a", "#3a4f86", "#8a4a7a", "#c86a3a"][i], X - 10, -44, 20, 16); R(c, "rgba(255,255,255,.3)", X - 10, -37, 20, 2); } else { E(c, "#d9c49a", X, -30, 11, 9); E(c, ["#c8501e", "#b03a1c", "#7a8a3a", "#d9a83a", "#6a3a1c", "#a8762e"][i], X, -36, 9, 6); } } });
  }, (c, t) => {
    birds(c, 300, 120, 7, 8, t);
    for (let i = 0; i < 5; i++) { const v = t * 0.016 + i / 5, tur = Math.floor(v), n = i + tur * 3, u = v % 1, far = i % 2, y = far ? 520 : 610, s = far ? 92 : 140, d = i % 2 ? 1 : -1, span = far ? 330 : 520; person(c, 600 + d * (u - 0.5) * span, y, s, { robe: ["#3a5a7a", "#7a3a2a", "#4a6a3a", "#8a6a2a", "#5a3a6a"][n % 5], hat: ["sarik", "takke", "yasmak", "sarik", "kavuk"][(n + tur) % 5], act: n % 3 === 1 ? "carry" : "walk", dir: d, t: t + i * 2, seed: n * 5 + 2 }); }   // her geçişte başka biri
    const elf = GECE ? { act: "carry", yuk: "fener", amp: 0 } : { act: "talk" }; person(c, 330, 648, 150, { robe: "#5a4a2a", hat: "sarik", dir: 1, t, seed: 12, ...elf }); person(c, 868, 648, 150, { robe: "#2a5a5a", hat: "sarik", dir: -1, t: t + 3, seed: 15, ...elf });
  }, t);
}
// Aynı sokak, gece: kepenkler inmiş, ay ışığı, tek tük kandil ve pencere
export function sokakGeceBg(ctx, w, h, t) {
  GECE = true; try { sokakBg(ctx, w, h, 0); } finally { GECE = false; }
  ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "#2c3560"; ctx.fillRect(0, 0, w, h); ctx.restore();
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.55); g.addColorStop(0, "rgba(8,12,34,.85)"); g.addColorStop(1, "rgba(8,12,34,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h * 0.55);
  const k = Math.max(w / 1200, h / 800); ctx.save(); ctx.translate((w - 1200 * k) / 2, h - 800 * k); ctx.scale(k, k);
  gok(ctx, t, 60, 1140, 230, 46);
  ctx.fillStyle = "#f4ecd0"; ctx.beginPath(); ctx.arc(860, 120, 30, 0, 7); ctx.fill(); ctx.fillStyle = "#10163a"; ctx.beginPath(); ctx.arc(873, 112, 27, 0, 7); ctx.fill();
  for (const [x, y, r] of [[357, 576, 120], [841, 576, 120], [560, 470, 60], [668, 474, 60]]) { const f = 0.85 + 0.15 * Math.sin(t * 7 + x), q = ctx.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, `rgba(255,196,96,${0.7 * f})`); q.addColorStop(1, "rgba(255,180,80,0)"); ctx.fillStyle = q; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.fillStyle = "#ffe2a0"; ctx.beginPath(); ctx.ellipse(x, y, r * 0.05, r * 0.08, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}
// ---------- Has Oda, gece: pencerede İstanbul ışıkları, şamdan, yazı çekmecesi
const gok = (c, t, x0, x1, y1, n = 40) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,250,225,${0.45 + 0.4 * Math.sin(t * 1.6 + i * 2)})`; const r = 0.8 + rnd(i) * 1.5; c.beginPath(); c.arc(x0 + rnd(i + 9) * (x1 - x0), rnd(i + 70) * y1, r, 0, TAU); c.fill(); } };
export function geceBg(ctx, w, h, t) {
  sahne(ctx, w, h, "gece", c => {
    R(c, grad(c, 0, 0, 0, 800, [0, "#1c1826"], [1, "#2c1c1c"]), 0, 0, 1200, 800); H.tileBand(c, 430, 90); c.fillStyle = "rgba(14,12,30,.62)"; c.fillRect(0, 430, 1200, 92); R(c, "#7a5a2a", 0, 424, 1200, 5); R(c, "#7a5a2a", 0, 521, 1200, 6);
    for (const x of [330, 600, 870]) { c.fillStyle = "#4a3018"; arc(c, x - 98, x + 98, 74, 420); c.fill(); c.save(); arc(c, x - 84, x + 84, 92, 414); c.clip(); R(c, grad(c, 0, 90, 0, 414, [0, "#0e1838"], [1, "#3a4a78"]), x - 90, 80, 180, 340); if (x === 600) { E(c, "#f4ecc8", 640, 160, 25, 25); E(c, "#15204a", 651, 154, 22, 22); }
      c.fillStyle = "#141c38"; c.fillRect(x - 90, 372, 180, 50); at(c, x + (x === 600 ? 0 : 30), 384, () => { c.globalAlpha = 1; H.mosque(c, 0, 0, x === 600 ? 130 : 80, 0); }); c.fillStyle = grad(c, 0, 190, 0, 330, [0, "rgba(16,22,52,0)"], [1, "rgba(16,22,52,.78)"]); c.fillRect(x - 90, 190, 180, 230); for (let i = 0; i < 9; i++) E(c, "#ffc86a", x - 74 + i * 18, 384 + rnd(i + x) * 22, 1.8, 1.8); c.restore(); L(c, "#4a3018", 6, [x, 94], [x, 414]); L(c, "#4a3018", 5, [x - 84, 250], [x + 84, 250]); L(c, "#4a3018", 5, [x - 84, 335], [x + 84, 335]); }
    for (const x of [205, 995]) { P(c, "#5a1a26", [[x - 40, 40], [x + 40, 40], [x + 30, 530], [x - 34, 530]]); for (let i = -2; i < 3; i++) L(c, "rgba(0,0,0,.3)", 3, [x + i * 16, 44], [x + i * 13, 526]); R(c, "#b8903e", x - 38, 330, 74, 9); } R(c, "#6a1e2a", 150, 30, 900, 26); for (let i = 0; i < 45; i++) L(c, "#b8903e", 2.4, [160 + i * 20, 54], [160 + i * 20, 68]);
    R(c, "#4a1a24", 0, 580, 1200, 70); for (let i = 0; i < 12; i++) { c.fillStyle = ["#26405a", "#5a2a34", "#2a4a3a", "#6a5224"][i % 4]; c.beginPath(); c.roundRect(i * 100 + 5, 530, 90, 58, 10); c.fill(); c.strokeStyle = "rgba(220,180,100,.6)"; c.lineWidth = 2; c.stroke(); } R(c, "#241612", 0, 650, 1200, 150); H.rug(c, 120, 660, 960, 134, "#5a1e2a"); c.fillStyle = "rgba(14,8,20,.42)"; c.fillRect(0, 580, 1200, 220);
  }, (c, t) => {
    for (const x of [330, 600, 870]) { c.save(); arc(c, x - 84, x + 84, 92, 414); c.clip(); gok(c, t, x - 84, x + 84, 260, 22); c.restore(); }
    for (const [x, y, s] of [[268, 640, 1], [932, 640, 1]]) { P(c, "#c8952e", [[x - 26, y], [x + 26, y], [x + 8, y - 16], [x + 5, y - 96], [x + 18, y - 104], [x - 18, y - 104], [x - 5, y - 96], [x - 8, y - 16]], "#7a5a1e"); R(c, "#f0e6cc", x - 7, y - 158, 14, 54); alev(c, x, y - 158, 13 * s, t + x); glow(c, x, y - 170, 330, "rgba(255,176,84,A)", 0.24 + 0.02 * Math.sin(t * 8)); }
  }, t);
}
// ---------- Kasım 1577: kuyruklu yıldız Haliç'in üstünde, damlara çıkmış halk
export function kuyrukBg(ctx, w, h, t) {
  sahne(ctx, w, h, "kuyruk", c => {
    R(c, grad(c, 0, 0, 0, 620, [0, "#080d24"], [0.7, "#2a3462"], [1, "#6a5272"]), 0, 0, 1200, 800);
    c.fillStyle = "#1c2440"; c.beginPath(); c.moveTo(0, 800); for (let i = 0; i <= 24; i++) c.lineTo(i * 50, 540 - Math.sin(i / 24 * Math.PI) * 60 - Math.sin(i) * 8); c.lineTo(1200, 800); c.fill();
    at(c, 420, 520, () => H.mosque(c, 0, 0, 230, 0)); at(c, 830, 530, () => H.mosque(c, 0, 0, 170, 0)); for (let i = 0; i < 26; i++) H.house(c, 10 + i * 46, 570 + (i % 3) * 14, 42, 44, "#a8452f", true);
    c.globalCompositeOperation = "multiply"; c.fillStyle = grad(c, 0, 170, 0, 480, [0, "#ffffff"], [1, "#5a6296"]); c.fillRect(0, 170, 1200, 460); c.globalCompositeOperation = "source-over"; for (let i = 0; i < 60; i++) E(c, "#ffc86a", rnd(i) * 1200, 548 + rnd(i + 30) * 50, 2, 2.6);
    R(c, "#1a1a2c", 0, 616, 1200, 184); for (let i = 0; i < 7; i++) H.house(c, -20 + i * 185, 760, 160, 130, "#7a3a2c", true); c.fillStyle = "rgba(14,16,44,.45)"; c.fillRect(0, 580, 1200, 220);
  }, (c, t) => {
    gok(c, t, 0, 1200, 430, 90);
    const x = 350, y = 262, p = 1 + 0.05 * Math.sin(t * 1.4); c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) { const a = -0.42 + (i - 4) * 0.035, l = 470 * (1 - Math.abs(i - 4) * 0.09) * p, g = c.createLinearGradient(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l); g.addColorStop(0, "rgba(210,232,255,.3)"); g.addColorStop(1, "rgba(150,190,255,0)"); P(c, g, [[x, y - 5], [x + Math.cos(a - 0.03) * l, y + Math.sin(a - 0.03) * l], [x + Math.cos(a + 0.03) * l, y + Math.sin(a + 0.03) * l], [x, y + 5]]); } glow(c, x, y, 90, "rgba(230,240,255,A)", 0.8); c.restore(); E(c, "#ffffff", x, y, 9, 9);
    for (const [i, X] of [[0, 260], [1, 370], [2, 700], [3, 850], [4, 965]]) person(c, X, 790, 150, { robe: ["#3a3a5a", "#5a2a34", "#2a4a4a", "#4a3a2a", "#3a2a4a"][i], hat: ["sarik", "yasmak", "kavuk", "takke", "sarik"][i], act: "stand", dir: X > 600 ? -1 : 1, look: X > 600 ? -0.6 : 0.6, t: t + i, seed: i * 4 + 1, armTo: i % 2 ? [0.05, -0.5] : [0.3, -0.95] });
  }, t);
}
