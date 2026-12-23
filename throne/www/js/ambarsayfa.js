// Ambar sayfası (1.95): iskeledeki devlet ambarı. Çuvalı fakire ya da tüccara, keseyi gemiye sürüklersin; mevsim, tarla ve ekmek sırası canlı görünür.
// Kurallar mevsim.js'te; burası yalnız sahne ve sayfa.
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
import { konus, sus } from "./konus.js";
import { azHareket, k01, cik, has } from "./canli.js";

const TAU = Math.PI * 2, W = 400, H = 300;
const U = { m: null, el: null, at: {}, soz: null, kus: -9e9, ogr: 0 };
const KOY = { full: true, age: 48, skin: "#b9805a", robe: "#6a5038", trim: "#8a7050", inner: "#d8c8a8", hat: "takke", cap: "#5a4030", mustache: true, beard: "#4a3a2a", beardLen: 0.5, plume: null };
const SES_KOY = { id: "koylu", bak: { age: 48 } }, SES_TUC = { id: "tuccar", bak: { age: 40 } }, SES_KADIN = { id: "kadin", bak: { age: 34, woman: true } };

// ---------- küçük çizim araçları
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const cokgen = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const dusey = (c, L, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => q.addColorStop(i / (L.length - 1), r)); return q; };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

const RENK = {
  kis: { gok: ["#7f93ad", "#dfe5ea"], tepe: ["#c4d0da", "#e9eff2"], tarla: "#eef3f5", basak: "#b8a888", deniz: ["#6f93a6", "#a8c2cc"], yer: ["#e6ecef", "#b9c4cc"], agac: null },
  bahar: { gok: ["#7fc0dc", "#f4ecd0"], tepe: ["#7fae7a", "#9cc47c"], tarla: "#7ab055", basak: "#5f9a42", deniz: ["#3f93a8", "#8ccac8"], yer: ["#c9b184", "#8f7450"], agac: "#f2b8c8" },
  yaz: { gok: ["#5fb0dc", "#fdebb8"], tepe: ["#8fae68", "#b8bc6c"], tarla: "#e2b548", basak: "#f0c860", deniz: ["#2f8cb0", "#84cfd2"], yer: ["#d8ba86", "#a07c50"], agac: "#4e8a4a" },
  guz: { gok: ["#8a8fb0", "#f6cf9a"], tepe: ["#a08a5c", "#b89458"], tarla: "#a8773e", basak: "#8a5c30", deniz: ["#4a7f92", "#a8bcae"], yer: ["#c09a6c", "#80603e"], agac: "#c8662c" },
};
let ARKA = null;
function arka(s, kot, lvl) {
  const key = s + Math.round(kot * 2) + lvl; if (ARKA && ARKA.key === key) return ARKA.cv;
  const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"), R = RENK[s]; c.scale(3, 3);
  kut(c, dusey(c, R.gok, 0, 160), 0, 0, W, 170);
  c.fillStyle = R.tepe[0]; c.beginPath(); c.moveTo(0, 128); c.bezierCurveTo(40, 92, 90, 104, 140, 126); c.bezierCurveTo(200, 104, 260, 122, 400, 132); c.lineTo(400, 170); c.lineTo(0, 170); c.fill();
  for (const [x, k] of [[318, 1], [366, 0.8]]) { const y = 136, r = 15 * k; kut(c, "rgba(70,60,90,.5)", x - r, y - 4, r * 2, 18); c.fillStyle = "rgba(70,60,90,.5)"; c.beginPath(); c.arc(x, y - 4, r, Math.PI, 0); c.fill(); for (const d of [-1, 1]) { kut(c, "rgba(70,60,90,.5)", x + d * r * 1.35 - 1.2, y - r * 2.1, 2.4, r * 2.6); cokgen(c, "rgba(70,60,90,.5)", [[x + d * r * 1.35 - 2, y - r * 2.1], [x + d * r * 1.35, y - r * 2.7], [x + d * r * 1.35 + 2, y - r * 2.1]]); } }
  kut(c, dusey(c, R.deniz, 150, 212), 236, 150, 164, 64);
  // tarla: harman beklentisi boyundan ve renginden okunur
  const kuru = clamp(kot / 2.5, 0, 1); c.fillStyle = R.tepe[1]; c.beginPath(); c.moveTo(0, 150); c.quadraticCurveTo(70, 132, 260, 152); c.lineTo(260, 220); c.lineTo(0, 220); c.fill();
  c.fillStyle = kuru > 0.4 && s !== "kis" ? "#b08a58" : R.tarla; c.beginPath(); c.moveTo(0, 158); c.quadraticCurveTo(60, 146, 120, 156); c.lineTo(120, 214); c.lineTo(0, 214); c.fill();
  for (let r = 0; r < 9; r++) for (let i = 0; i < 26; i++) { const x = i * 4.8 + has(r * 31 + i) * 3, y = 164 + r * 5.6; if (has(r * 7 + i * 3) < kuru * 0.7) { if (i % 4 === 0) ciz(c, "rgba(90,58,30,.5)", 0.7, [[x, y], [x + 3, y + 2]]); continue; } const b = s === "kis" ? 2 : (s === "guz" ? 3 : s === "bahar" ? 5 : 8) * (1 - kuru * 0.5) + clamp(-kot, 0, 2); ciz(c, kuru > 0.4 ? "#a07a44" : R.basak, 1, [[x, y], [x + 0.8, y - b]]); if (s === "yaz") oval(c, "#ffe08a", x + 0.9, y - b, 0.9, 1.9, 0.2); }
  for (const [x, y, r] of [[14, 150, 11], [92, 150, 9]]) { ciz(c, "#5a3a24", 2.6, [[x, y + 12], [x, y - 4]]); if (R.agac) { oval(c, R.agac, x, y - 9, r, r * 0.95); oval(c, "rgba(255,255,255,.2)", x - r * 0.3, y - 12, r * 0.5, r * 0.4); } else for (const d of [-1, 0, 1]) ciz(c, "#5a3a24", 1.3, [[x, y], [x + d * 7, y - 14 + Math.abs(d) * 3]]); }
  // iskele
  kut(c, dusey(c, R.yer, 206, 300), 0, 208, W, 92); if (s !== "kis") for (let i = 0; i < 70; i++) oval(c, i % 2 ? "rgba(70,40,20,.13)" : "rgba(255,240,210,.16)", has(i * 3) * W, 214 + has(i * 7) * 84, 5 + has(i) * 8, 2 + has(i + 4) * 2); else for (let i = 0; i < 26; i++) oval(c, "rgba(255,255,255,.55)", has(i * 3) * W, 214 + has(i * 7) * 84, 14 + has(i) * 16, 3 + has(i + 4) * 3);
  kut(c, "#6a452c", 270, 204, 130, 9); for (let x = 272; x < 400; x += 13) { ciz(c, "rgba(30,12,4,.5)", 0.8, [[x, 204], [x, 213]]); } for (const x of [284, 340, 392]) { kutu(c, "#4a2c1a", x - 4, 194, 8, 24, 2); oval(c, "#7a5434", x, 194, 4, 1.7); }
  // ambar binası
  kut(c, "rgba(30,14,6,.28)", 98, 216, 176, 8); kutu(c, "#8f8272", 100, 208, 168, 14, 2); for (let i = 0; i < 9; i++) kut(c, "rgba(40,28,20,.28)", 118 + i * 18, 208, 1, 14);
  kut(c, dusey(c, ["#7c4d2a", "#93602f"], 88, 210), 104, 88, 160, 122); kut(c, dusey(c, ["#1a0d08", "#3a2012"], 92, 210), 116, 94, 136, 116); for (let x = 122; x < 252; x += 13) ciz(c, "rgba(130,80,40,.28)", 1, [[x, 94], [x, 210]]);
  cokgen(c, "#7e2f22", [[90, 94], [128, 46], [240, 46], [278, 94]]); for (let r = 0; r < 6; r++) { const y = 52 + r * 8, a = 128 - (y - 46) * 0.79, b = 240 + (y - 46) * 0.79; for (let x = a; x < b; x += 8) oval(c, (r + Math.round(x / 8)) % 2 ? "#b4513a" : "#9c4230", x + 4, y, 4.4, 4.2); } kutu(c, "#6a2a1e", 124, 42, 120, 6, 3); if (s === "kis") for (const [r, l] of [["#c8d6e2", 3], ["#f8fbfd", 0]]) { c.fillStyle = r; c.beginPath(); c.moveTo(92, 90 + l); c.lineTo(124, 44); c.bezierCurveTo(130, 34, 238, 34, 244, 44); c.lineTo(276, 90 + l); for (let i = 1; i <= 12; i++) { const x = 276 - i * 15.33; c.quadraticCurveTo(x + 7.6, 74 + l + has(i * 5) * 16, x, 74 + l - (i % 12 ? 0 : -16)); } c.closePath(); c.fill(); }
  for (const x of [108, 252]) { kut(c, "#a8703a", x, 90, 8, 120); kut(c, "rgba(255,220,160,.25)", x + 1, 90, 2, 120); } kut(c, "#a8703a", 104, 90, 160, 6);
  for (let i = 0; i < lvl; i++) { const x = i ? 284 : 86, y = 216; c.fillStyle = "#a8583a"; c.beginPath(); c.moveTo(x - 6, y - 34); c.bezierCurveTo(x - 20, y - 24, x - 12, y - 4, x - 6, y); c.lineTo(x + 6, y); c.bezierCurveTo(x + 12, y - 4, x + 20, y - 24, x + 6, y - 34); c.fill(); kutu(c, "#c87850", x - 8, y - 37, 16, 5, 2); oval(c, "rgba(255,220,180,.3)", x - 6, y - 20, 2.4, 8); }
  ARKA = { key, cv }; return cv;
}
function cuval(c, x, y, s, q = 0) {
  c.save(); c.translate(x, y); c.rotate(q); c.scale(s, s); oval(c, "rgba(30,12,4,.25)", 0, 1, 15, 3); c.fillStyle = "#b98a50"; c.beginPath(); c.moveTo(-6, -24); c.bezierCurveTo(-17, -18, -16, -2, -12, 0); c.lineTo(12, 0); c.bezierCurveTo(16, -2, 17, -18, 6, -24); c.closePath(); c.fill(); c.fillStyle = "#d8ac6c"; c.beginPath(); c.moveTo(-6, -23); c.bezierCurveTo(-14, -16, -13, -5, -9, -2); c.lineTo(5, -2); c.bezierCurveTo(8, -8, 5, -18, 1, -23); c.fill();
  oval(c, "#f2cf70", 0, -25, 6.4, 3.4); oval(c, "#d8ac3c", 1, -24.4, 4, 1.8); ciz(c, "#7a4e22", 1.4, [[-7, -22], [7, -22]]); for (let i = -1; i < 2; i++) { ciz(c, "#8a5a28", 1, [[0, -7], [i * 4, -14]]); oval(c, "#8a5a28", i * 4, -15, 1.4, 2.4, i * 0.3); } c.restore();
}
function kese(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); oval(c, "rgba(30,12,4,.3)", 0, 1, 11, 2.6); c.fillStyle = "#8a2430"; c.beginPath(); c.moveTo(-4, -15); c.bezierCurveTo(-14, -9, -12, 0, -7, 0); c.lineTo(7, 0); c.bezierCurveTo(12, 0, 14, -9, 4, -15); c.closePath(); c.fill(); oval(c, "#b43c46", -3, -7, 3, 5, 0.3); cokgen(c, "#a83440", [[-4, -15], [-7, -20], [0, -18], [7, -20], [4, -15]]); ciz(c, "#f0c860", 1.8, [[-5, -15], [5, -15]]); oval(c, "#f0c860", 2, -6, 3.4); oval(c, "#a86a14", 2, -6, 1.6); c.restore(); }
const ekmek = (c, x, y, s) => { oval(c, "#8a4e1c", x, y + s * 0.12, s, s * 0.6); oval(c, "#d8923c", x, y, s, s * 0.56); for (const d of [-0.4, 0, 0.4]) ciz(c, "#f6d08a", s * 0.14, [[x + d * s - s * 0.08, y + s * 0.2], [x + d * s + s * 0.1, y - s * 0.22]]); };
function deve(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s); oval(c, "rgba(30,12,4,.25)", 0, 0, 36, 5); for (const [q, r] of [[-17, "#8a5a2c"], [13, "#8a5a2c"], [-22, "#b07a40"], [18, "#b07a40"]]) { ciz(c, r, 5, [[q, -28], [q + 1, -14], [q, -2]]); oval(c, "#5a3818", q + 1, -1.5, 3.6, 2); }
  c.fillStyle = "#c08a4a"; c.beginPath(); c.moveTo(-27, -30); c.bezierCurveTo(-28, -44, -16, -46, -10, -46); c.bezierCurveTo(-5, -62, 5, -62, 9, -46); c.bezierCurveTo(20, -46, 26, -40, 25, -31); c.bezierCurveTo(16, -21, -18, -21, -27, -30); c.fill(); ciz(c, "#8a5a2c", 1.8, [[-27, -36], [-31, -26 + Math.sin(t * 2) * 1.5]]);
  const b = Math.sin(t * 0.9) * 2; c.strokeStyle = "#c08a4a"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(21, -34); c.bezierCurveTo(34, -30, 33, -48, 35 + b * 0.4, -58 + b); c.stroke(); c.save(); c.translate(38 + b * 0.4, -61 + b); oval(c, "#c08a4a", 0, 0, 8, 5.4, 0.15); oval(c, "#d8a868", 6, 2 + Math.sin(t * 3) * 0.5, 4.4, 3.4); oval(c, "#a87038", -4, -5, 1.8, 3); oval(c, "#2a1408", 1, -1.6, 1.3, Math.sin(t * 1.3) > 0.96 ? 0.3 : 1.3); ciz(c, "#b8323a", 1.4, [[3, -5], [4, 5]]); c.restore();
  c.fillStyle = "#b8323a"; c.beginPath(); c.moveTo(-15, -47); c.quadraticCurveTo(0, -66, 14, -47); c.lineTo(17, -28); c.lineTo(-18, -28); c.closePath(); c.fill(); ciz(c, "#f0c860", 1.6, [[-17, -31], [16, -31]]); ciz(c, "#f0c860", 1.2, [[-14, -45], [13, -45]]); for (let i = -16; i < 17; i += 5) ciz(c, "#f0c860", 1, [[i, -28], [i, -25]]); c.restore();
}
function gemi(c, x, y, s, t, yuk) {   // Mısır'ın iki direkli zahire gemisi
  c.save(); c.translate(x, y + Math.sin(t * 1.3) * 1.4); c.rotate(Math.sin(t * 0.9) * 0.018); c.scale(s, s); oval(c, "rgba(255,255,255,.4)", 0, 3, 50, 3.4);
  for (const [q, h] of [[-15, 60], [16, 52]]) { ciz(c, "#4a2a16", 2.6, [[q, -8], [q, -h - 6]]); const k = Math.sin(t * 1.5 + q) * 2; c.fillStyle = "#f2e6c8"; c.beginPath(); c.moveTo(q - 16, -h + 2); c.quadraticCurveTo(q + 6 + k, -h * 0.6, q - 14, -20); c.lineTo(q + 17, -20); c.quadraticCurveTo(q + 26 + k, -h * 0.6, q + 15, -h + 2); c.closePath(); c.fill(); c.fillStyle = "rgba(200,60,60,.75)"; c.beginPath(); c.moveTo(q - 4, -h + 2); c.quadraticCurveTo(q + 14 + k, -h * 0.6, q - 2, -20); c.lineTo(q + 7, -20); c.quadraticCurveTo(q + 20 + k, -h * 0.6, q + 5, -h + 2); c.closePath(); c.fill(); ciz(c, "#4a2a16", 1.8, [[q - 18, -h + 2], [q + 17, -h + 2]]); cokgen(c, "#c8283a", [[q, -h - 6], [q + 13, -h - 3 + k * 0.6], [q, -h]]); }
  if (yuk) for (let i = 0; i < 6; i++) cuval(c, -22 + i * 9, -9, 0.5); c.fillStyle = "#7a4524"; c.beginPath(); c.moveTo(-47, -19); c.quadraticCurveTo(-36, -9, 0, -9); c.quadraticCurveTo(32, -9, 50, -17); c.quadraticCurveTo(43, 4, 28, 4); c.lineTo(-30, 4); c.quadraticCurveTo(-42, 2, -47, -19); c.fill(); ciz(c, "#e0b050", 1.6, [[-44, -12], [-30, -4], [0, -3], [30, -5], [46, -11]]); for (let i = -28; i < 33; i += 10) oval(c, "#2a1208", i, 0, 1.7); c.restore();
}
const serce = (c, x, y, d, t, ucar) => { c.save(); c.translate(x, y); c.scale(d, 1); const g = ucar ? 0 : Math.max(0, Math.sin(t * 5 + x)) > 0.6 ? 0.5 : 0; if (!ucar) for (const q of [-1, 1.4]) ciz(c, "#4a2c1a", 0.6, [[q, 1], [q, 4]]); c.rotate(g); oval(c, "#7a5236", 0, 0, 5, 3.4); oval(c, "#d8c0a0", 1, 1, 3.4, 2); cokgen(c, "#5a3a24", [[-4, -1], [-9, -2.4], [-4, 1.4]]); oval(c, "#8a5a38", 4, -2.6, 2.6, 2.4); oval(c, "#140a06", 4.8, -3, 0.6); cokgen(c, "#e0a040", [[6.2, -2.8], [8.6, -2], [6.2, -1.6]]); if (ucar) cokgen(c, "#5a3a24", [[-2, -1], [0, -2 - Math.sin(t * 34) * 8], [3, -1]]); else oval(c, "#5a3a24", -1, -0.6, 3, 1.8, 0.2); c.restore(); };
function hava(c, s, kot, t) {
  if (s === "kis") for (let i = 0; i < 46; i++) { const u = (t * (0.07 + has(i) * 0.05) + has(i * 3)) % 1; oval(c, "rgba(255,255,255,.9)", (has(i * 5) * 430 + Math.sin(t + i) * 9 - u * 24 + 400) % 400, u * 300, 1 + has(i + 2) * 1.5); }
  else if (s === "bahar" && kot < 1) { for (let i = 0; i < (kot < -0.5 ? 44 : 18); i++) { const u = (t * 0.9 + has(i * 3)) % 1, x = has(i * 5) * 420 - u * 14, y = u * 290; ciz(c, "rgba(230,244,255,.45)", 0.9, [[x, y], [x - 2, y + 9]]); } }
  else if (s === "guz") for (let i = 0; i < 15; i++) { const u = (t * 0.06 + has(i * 3)) % 1; oval(c, ["#c8662c", "#e0a040", "#a8442c"][i % 3], (has(i * 5) * 400 + Math.sin(t * 1.2 + i) * 18 + u * 60) % 400, u * 300, 3, 1.6, t * 2 + i); }
}
const DURAK = { fakir: [44, 238, 56], tuccar: [346, 250, 54], gemi: [332, 160, 52] };
const YER = { cuval: [184, 284], kese: [246, 286] };
const ada = (g, k) => { const M = ensureMev(g); return k === "cuval" ? M.ambar >= 2 : seasonOf(g.m).id !== "kis"; };
const de = (x, y, s, who, d, yan) => { const n = konus(s, who, { duygu: d, yan }); U.soz = { x, y, s, t: performance.now(), n: sozSure(s, n) }; };

export function ambarCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), M = ensureMev(g), s = seasonOf(g.m).id, kot = g.m >= 2 && g.m <= 7 ? M.kot : 0, R = RENK[s]; if (azHareket()) t = 1.7;
  const o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o; U.m = { s: o, ox, oy, g, ac, kus: [] }; const gec = k => (now - (U.at[k] || -9e9)) / 1000; c.save(); c.translate(ox, oy); c.scale(o, o); c.drawImage(arka(s, kot, M.lvl), 0, 0, W, H);
  if (s === "yaz" || (s === "bahar" && kot > 0.8)) { isik(c, 320, 40, 66, "255,236,170", 0.75); oval(c, "#fff2c0", 320, 40, 12); } else for (let i = 0; i < 4; i++) { const x = (i * 130 + t * 4) % 480 - 40, y = 24 + (i % 2) * 20; for (const [a, b, r] of [[0, 0, 17], [16, 3, 12], [-16, 4, 12]]) oval(c, s === "kis" ? "rgba(236,240,246,.8)" : "rgba(255,250,240,.7)", x + a, y + b, r, r * 0.62); }
  for (let i = 0; i < 9; i++) { const x = 244 + ((has(i) * 160 + t * 5) % 156), y = 156 + i * 5.4; ciz(c, "rgba(255,255,255,.34)", 1.1, [[x, y], [x + 7, y - 1], [x + 14, y]]); }
  // Mısır gemisi: kışın yerinde buz var
  const gm = gec("misir"); if (s === "kis") for (const [x, y, r] of [[292, 186, 17], [334, 176, 22], [376, 192, 15]]) { cokgen(c, "#a8c4d4", [[x - r, y + 3], [x - r * 0.5, y - 3], [x + r * 0.6, y - 2], [x + r, y + 4], [x + r * 0.2, y + 8]]); cokgen(c, "#f2f8fa", [[x - r, y], [x - r * 0.5, y - 6], [x + r * 0.6, y - 5], [x + r, y + 1], [x + r * 0.2, y + 5]]); } else { const u = gm < 9 ? cik(k01(gm / 2.4)) : 1; gemi(c, 334 + (1 - u) * 110, 196, 0.9, t, gm < 9); }
  // zahire yığını
  const cap = ambarCap(M), hed = clamp(M.ambar / cap, 0, 1); U.sev = U.sev == null || U.gg !== g ? hed : U.sev + (hed - U.sev) * 0.05; U.gg = g; const k = U.sev, top = 210 - k * 108;
  c.save(); c.beginPath(); c.rect(116, 96, 136, 114); c.clip(); if (k > 0.004) { isik(c, 184, top + 12, 80, "255,200,90", 0.25); c.fillStyle = dusey(c, ["#ffdc7a", "#e0a838", "#a86c1c"], top - 8, 210); c.beginPath(); c.moveTo(114, 212); c.lineTo(114, top + 6); c.bezierCurveTo(140, top + 4, 160, top - 9, 184, top - 9); c.bezierCurveTo(208, top - 9, 228, top + 4, 254, top + 6); c.lineTo(254, 212); c.fill(); for (let i = 0; i < 150; i++) { const y = top - 4 + has(i * 3) * 112; if (y > 210) continue; oval(c, i % 3 ? "rgba(255,240,170,.5)" : "rgba(130,76,14,.4)", 118 + has(i * 7) * 132, y, 1.9, 1, has(i) * 3); } }
  const dol = Math.min(gm - 2.4, gec("harman")); if (dol > 0 && dol < 5) { c.fillStyle = "rgba(255,214,110,.75)"; c.beginPath(); c.moveTo(179, 94); c.lineTo(189, 94); c.lineTo(192, top - 6); c.lineTo(176, top - 6); c.fill(); for (let i = 0; i < 22; i++) { const u = (t * 2 + has(i)) % 1; oval(c, "#fff0b0", 184 + (has(i * 3) - 0.5) * (10 + u * 34), 94 + u * (top - 98), 1.3); } } c.restore();
  if (hed < 0.12) { c.strokeStyle = "rgba(230,220,220,.4)"; c.lineWidth = 0.7; for (let r = 7; r < 40; r += 8) { c.beginPath(); c.arc(117, 97, r, 0, Math.PI / 2); c.stroke(); } for (const a of [0.3, 0.8, 1.25]) ciz(c, "rgba(230,220,220,.4)", 0.7, [[117, 97], [117 + Math.cos(a) * 40, 97 + Math.sin(a) * 40]]); }
  // kaç aylık zahire: levha
  const ay = Math.floor(M.ambar / ihtiyac(g)), az = M.ambar < 4, yz = ay ? _t`${ay} ay yeter` : _t("Ambar boş!"); c.font = "700 17px Cormorant Garamond, Georgia, serif"; const lw = c.measureText(yz).width + 26; ciz(c, "#4a2a16", 1.4, [[184 - lw * 0.32, 74], [184 - lw * 0.32, 82]]); ciz(c, "#4a2a16", 1.4, [[184 + lw * 0.32, 74], [184 + lw * 0.32, 82]]); kutu(c, "#e8c67a", 184 - lw / 2 - 1.5, 52.5, lw + 3, 25, 6); kutu(c, az ? "#7a1a1a" : "#3a1a10", 184 - lw / 2, 54, lw, 22, 5); c.fillStyle = az ? "#ffd8b0" : "#ffe9b0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, 184, 64);
  // serçeler: taneyi gagalar, dokununca kaçar
  const kc = (now - U.kus) / 1000; if (kc < 1.6) for (let i = 0; i < 4; i++) serce(c, U.kx + (i - 1.5) * (14 + kc * 60), 220 - kc * (120 + i * 18), i < 2 ? -1 : 1, t + i, true); else if (kc > 12 && hed > 0.05) for (let i = 0; i < 4; i++) { const q = Math.floor(t * 0.5 + i * 0.3), x = 128 + i * 32 + has(q + i) * 9; serce(c, x, 226 + (i % 2) * 5, has(q * 3 + i) > 0.5 ? 1 : -1, t); oval(c, "#f2cf70", x + 8, 231 + (i % 2) * 5, 1.3, 0.8); U.m.kus.push([x, 226]); }
  // ekmek sırası: ambar boşaldıkça uzar
  const dg = gec("dagit"), tok = dg < 9, n = az ? 4 : 3; for (let i = n - 1; i >= 0; i--) { const x = 78 - i * 23, y = 262 + (i % 2) * 12 + (i === 3 ? -8 : 0), L = [{ robe: "#6a5a4a", hat: "yasmak", sash: "#a89878" }, { robe: "#7a5a3a", hat: "takke", beard: "#c8c0b0" }, { robe: "#5a6a52", hat: "sarik", beard: "#3a2414" }, { robe: "#8a5a4a", hat: "yasmak" }][i]; const zip = tok ? Math.abs(Math.sin(t * 5 + i * 2)) * 4 * (1 - dg / 9) : 0; person(c, x, y - zip, i === 1 ? 72 : 78, { act: tok ? "talk" : "stand", t: t + i, seed: i * 3 + 1, dir: 1, kal: 1, ...L }); if (tok) ekmek(c, x + 13, y - 38 - zip, 6.4); else { oval(c, "#8a5a34", x + 12, y - 34, 6, 2.4); oval(c, "#3a1c0c", x + 12, y - 35, 4.6, 1.5); } }
  if (dg < 1.3) for (let i = 0; i < 6; i++) { const u = k01(dg * 1.1 - i * 0.06); if (u > 0 && u < 1) ekmek(c, 60 + (i % 3) * -18 + (1 - u) * 60, 224 - Math.sin(u * Math.PI) * 46, 6); }
  if (!tok && !U.soz && Math.sin(t * 0.6) > 0.2) { const y = 172 + Math.sin(t * 2) * 1.5; oval(c, "rgba(255,248,230,.94)", 40, y, 15, 11); oval(c, "rgba(255,248,230,.94)", 50, y + 14, 2.6); ekmek(c, 40, y, 8); }
  // tüccar ve devesi
  const st = gec("sat"), git = st < 6 ? cik(k01(st / 3)) * 90 : 0; deve(c, 310 + git, 262, 0.92, t); if (st < 6) { cuval(c, 298 + git, 226, 0.62); cuval(c, 318 + git, 226, 0.62); } person(c, 364, 288, 86, { act: "stand", t, dir: -1, seed: 5, kal: 1, robe: "#2a6a5a", trim: "#e8c27a", hat: "sarik", beard: "#3a2414" });
  // sürüklenecekler
  const E = U.el, sur = E && E.mov ? E.k : null, ns = clamp(Math.ceil(M.ambar / 3), M.ambar >= 2 ? 1 : 0, 6); for (let i = 1; i < ns; i++) cuval(c, 184 + [0, -23, 23, -34, 34, 0][i], 272 + (i > 2 ? 6 : 0), 0.95);
  kutu(c, "#7a4e2a", 228, 284, 36, 14, 2); kut(c, "#9a6a3c", 228, 284, 36, 4); for (const [k, L] of Object.entries(YER)) { if (sur === k || !ada(g, k)) continue; const p = 0.5 + 0.5 * Math.sin(t * 3); isik(c, L[0], L[1] - 12, 26, "255,226,140", 0.25 + p * 0.3); (k === "cuval" ? cuval : kese)(c, L[0], L[1], k === "cuval" ? 1.12 : 1.15); }
  if (sur) { for (const k of sur === "cuval" ? ["fakir", "tuccar"] : ["gemi"]) { const [x, y, r] = DURAK[k], yk = Math.hypot(E.x - x, E.y - y) < r; c.strokeStyle = yk ? "#ffe48a" : "rgba(255,228,138,.6)"; c.lineWidth = yk ? 4 : 2.4; c.setLineDash([9, 7]); c.lineDashOffset = -t * 16; c.beginPath(); c.ellipse(x, y, r * 0.88, r * 0.8, 0, 0, TAU); c.stroke(); c.setLineDash([]); if (yk) isik(c, x, y, r, "255,228,138", 0.3); } (sur === "cuval" ? cuval : kese)(c, E.x, E.y + 14, 1.35, Math.sin(t * 9) * 0.06); }
  else if (!U.ogr && ada(g, "cuval")) { const u = (t * 0.4) % 1, x = 184 - cik(u) * 126, y = 272 - Math.sin(u * Math.PI) * 26; c.globalAlpha = Math.sin(u * Math.PI); oval(c, "#fff6e0", x + 5, y + 8, 6, 7, -0.4); ciz(c, "#fff6e0", 5, [[x + 1, y + 5], [x - 3, y - 6]]); oval(c, "rgba(255,230,150,.5)", x - 3, y - 7, 8); c.globalAlpha = 1; }
  hava(c, s, kot, t);
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, Z.x, Z.y, Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.am) { cv.dataset.am = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, k: Object.keys(YER).find(k => ada(U.m.g, k) && Math.hypot(x - YER[k][0], y - YER[k][1] + 12) < 25) }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 6) { E.mov = 1; U.ogr = 1; sound(E.k === "kese" ? "coin" : "wood"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e); if (!E.mov) return dokun(x, y); const d = (E.k === "cuval" ? ["fakir", "tuccar"] : ["gemi"]).find(k => Math.hypot(x - DURAK[k][0], y - DURAK[k][1]) < DURAK[k][2]); if (d) U.m.ac("am-ver", { fakir: "dagit", tuccar: "sat", gemi: "misir" }[d]); else sound("wood"); }); }
}
function dokun(x, y) {
  const { g, ac, kus } = U.m, M = ensureMev(g), now = performance.now();
  if (kus.some(([a, b]) => Math.hypot(a - x, b - y) < 20)) { U.kx = x; U.kus = now; sound("page"); return ac("am-kus"); }
  if (x < 104 && y > 176) return de(92, 178, M.ambar < 4 ? _t("İki gündür ekmek yok…") : now - (U.at.dagit || -9e9) < 9000 ? _t("Allah padişahımıza ömür versin!") : _t("Bir çuval buğday, bir mahalle doyurur."), SES_KADIN, M.ambar < 4 ? "uzgun" : "mutlu", -0.6);
  if (x > 280 && y > 206) return de(306, 190, M.fiyat > 1.4 ? _t("Buğday altın oldu, hünkârım. Satacaksan şimdi sat.") : _t("Fazlan varsa ben alırım, hünkârım."), SES_TUC, "sakin", 0.6);
  if (x > 262 && y > 104 && y < 206) { sound("yel"); return seasonOf(g.m).id === "kis" ? de(300, 140, _t("Deniz buz tuttu. Baharı bekle."), SES_TUC, "sakin", 0.6) : de(300, 120, _t("Kesemi doldur, Mısır'ı getireyim!"), SES_TUC, "mutlu", 0.6); }
  if (x > 104 && x < 264 && y > 84 && y < 214) { U.at.harman = now - 3600; return sound("page"); }
  if (x < 104 && y > 120) return de(110, 130, tahmin(g), SES_KOY, "sakin", -0.4);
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
    <div class="al-k"><div class="am-k"><img src="${yuz(az || M.kot > 0.5 ? "endiseli" : "sakin")}" alt=""><div><b class="al-b">${esc(S.t)}</b><p class="cz-r">${esc(tahmin(g))}</p></div></div></div>
    <div class="al-k">${o("basak", _t("Ambar"), M.ambar / cap * 100, az, `${Math.round(M.ambar * 10)}/${cap * 10}`)}<div class="al-ds">${d("dagit", "sofra", _t("Yoksula dağıt"), { ana: az && M.dag !== now && M.ambar >= 2, k: M.dag === now ? _t("Bu ay dağıtım yapıldı.") : M.ambar < 2 ? _t("Ambarda dağıtacak buğday yok.") : "", x: _t("Halk sevinir, huzursuzluk azalır. Ayda bir kez.") })}${d("sat", "kese", _t("Tüccara sat"), { c: M.ambar < 8 ? 0 : "+" + Math.round(5 * M.fiyat * goldScale(g)), k: M.ambar < 8 && _t("Satacak kadar fazla buğday yok.") })}${d("misir", "gemi", _t("Mısır'dan getir"), { ana: az && !kis, c: Math.round(scaledCost(g, 10) * M.fiyat), k: kis && _t("Kışın deniz kapalı; Mısır'dan gemi gelmez.") })}${M.lvl < 2 ? d("insa", "cekic", _t("Ambarı büyüt"), { c: scaledCost(g, 25 + M.lvl * 15) }) : ""}</div></div>
    <div class="al-k"><div class="am-k"><img src="${para(M.ayar)}" alt=""><div>${o("yildiz", _t("Akçenin ayarı"), M.ayar, M.ayar < 75)}${o("kese", _t("Pahalılık"), (M.fiyat - 1) * 60, M.fiyat > 1.6)}</div></div><div class="al-ds">${d("narh", "terazi", M.narh ? _t("Narhı kaldır") : _t("Narh koy"), { on: M.narh, x: _t("Fiyatlar yavaşlar, halk sevinir; esnaf kızar, muhtesiplerin rüşveti artar.") })}${d("tagsis", "kazan", _t("Akçeyi hafiflet"), { c: "+" + Math.round(incomeBase(g, "osm") * 2.5), k: now - M.ownTag < 24 && _t("Akçenin ayarı yakın zamanda düşürüldü. Bir daha denemek kıyamet koparır."), x: _t("Ama fiyatlar hızlanır; esnaf ve asker kızar, nizam düşer.") })}${M.ayar < 100 ? d("tashih", "cekic", _t("Akçeyi düzelt"), { c: scaledCost(g, 30), k: now - M.tasT < 12 && _t("Darphane hâlâ eski akçeleri topluyor. Biraz bekle."), x: _t("Esnaf ve asker rahatlar, nizam artar.") }) : ""}</div></div>
  </div></div>`;
}
export const ambarTut = () => !!(U.el && U.el.mov);
export const ambarBirak = () => { U.el = null; if (U.soz) { U.soz = null; sus(); } };
export const ambarOldu = k => { U.at[k] = performance.now(); };
// serçeleri kovmak: ayda bir kez biraz tane kurtarır
export function ambarKus(g) { const M = ensureMev(g), now = monthIdx(g); if (M.kusAt === now || M.ambar >= ambarCap(M)) return null; M.kusAt = now; M.ambar = Math.min(ambarCap(M), M.ambar + 0.2); return _t("Serçeler kaçtı: 2 bin kile buğday kurtuldu."); }
window.__am = { U, DURAK, YER };
