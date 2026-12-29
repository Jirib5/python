// icoda.js (2.71): konuşma sahnelerinin iki iç mekânı, 1200 × 800 (400 × 267 birimle çizilir, 100 birim ≈ 1 m). Duvar önünde boydan boya sedir: oturma çizgisi y = 640.
// haremDur(c, mv), haremCanli(c, t) : Valide Sultan'ın odası, gündüz · geceDur(c, mv), geceCanli(c, t): Has Oda, gece; ay ışığı, ocak, şamdan
import * as M from "./mimari.js";
import { selatin, cami } from "./cami.js";
import { ev } from "./evler.js";
const { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, rs, kirp } = M, TAU = Math.PI * 2;
// sergen: duvar boyunca giden ahşap raf, üstünde çini tabak, sürahi, leğen
function sergen(c, x0, x1, y, dizi) {
  kut(c, "rgba(30,12,8,.3)", x0, y + 3.4, x1 - x0, 3); kut(c, dusey(c, y, y + 3.6, "#a8713e", "#5e3a1e"), x0, y, x1 - x0, 3.6); kut(c, "#d9b25a", x0, y + 0.3, x1 - x0, 0.6); for (let x = x0 + 14; x < x1; x += 32) cokgen(c, "#6a4022", [[x - 1.6, y + 3.4], [x + 1.6, y + 3.4], [x + 0.8, y + 9], [x - 0.8, y + 9]]);
  dizi.forEach(([x, t], i) => { oval(c, "rgba(30,12,8,.26)", x, y, 6, 1);
    if (t === "tabak") { oval(c, "#cfdbe2", x, y - 7.6, 7.8, 7.8); oval(c, "#f5f7f5", x - 0.3, y - 7.8, 7.2, 7.2); c.strokeStyle = "#1f56a0"; c.lineWidth = 0.9; for (const r of [6.3, 3.9]) { c.beginPath(); c.arc(x - 0.3, y - 7.8, r, 0, TAU); c.stroke(); } for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; oval(c, k % 2 ? "#c8372c" : "#1f7a86", x - 0.3 + Math.cos(a) * 5.1, y - 7.8 + Math.sin(a) * 5.1, 0.9, 0.9); } oval(c, "#1f56a0", x - 0.3, y - 7.8, 1.9, 1.9); oval(c, "#f0d27a", x - 0.3, y - 7.8, 0.8, 0.8); }
    else if (t === "surahi") { c.fillStyle = yatay(c, x - 5, x + 5, "#7ab0c0", [0.3, "#eef8fa"], [1, "#3a7a90"]); c.beginPath(); c.moveTo(x - 2.4, y); c.bezierCurveTo(x - 7, y - 3, x - 5.4, y - 9, x - 1.3, y - 11); c.lineTo(x - 1.1, y - 17); c.lineTo(x + 1.1, y - 17); c.lineTo(x + 1.3, y - 11); c.bezierCurveTo(x + 5.4, y - 9, x + 7, y - 3, x + 2.4, y); c.fill(); oval(c, "#d9b25a", x, y - 17.4, 1.6, 0.9); kut(c, "#d9b25a", x - 1.5, y - 11.6, 3, 0.9); }
    else if (t === "kitap") for (let k = 0; k < 4; k++) { const g = 9 - (k % 2) * 1.4, r = ["#6a2a22", "#2a4a5e", "#3f5a34", "#7a5a24"][(k + i) % 4]; kut(c, r, x - g, y - 2.7 * (k + 1), g * 2, 2.5); kut(c, "#e9dcbc", x + g - 1.4, y - 2.7 * (k + 1) + 0.5, 1.1, 1.5); kut(c, "#d9b25a", x - g + 1.6, y - 2.7 * (k + 1), 0.6, 2.5); }
    else { c.fillStyle = yatay(c, x - 6, x + 6, "#8a5a1e", [0.3, "#ffe49a"], [1, "#8a5a1e"]); c.beginPath(); c.moveTo(x - 3, y); c.quadraticCurveTo(x - 8, y - 6, x - 3, y - 9); c.lineTo(x - 1.4, y - 14); c.lineTo(x + 1.4, y - 14); c.lineTo(x + 3, y - 9); c.quadraticCurveTo(x + 8, y - 6, x + 3, y); c.fill(); cizgi(c, "#c99a3e", 1.2, [x + 5, y - 6], [x + 9, y - 11], [x + 11, y - 11]); oval(c, "#ffe49a", x, y - 14.6, 1, 1); }
  });
}
// sedef kakma dolap kapağı
function dolap(c, x, y, w, h) { M.tahta(c, x, y, w, h, "#5a3018", 12, { dik: 1 }); kut(c, "#c99a3e", x, y, w, 1); for (const X of [x + 2, x + w / 2 + 1]) for (const [a, b] of [[0.03, 0.44], [0.52, 0.44]]) { const Y = y + h * a, H = h * b, W = w / 2 - 3; c.strokeStyle = "#d2a852"; c.lineWidth = 0.9; c.strokeRect(X, Y, W, H); for (let i = 0; i < 3; i++) for (let k = 0; k < 5; k++) { const X2 = X + W * (i + 0.5) / 3, Y2 = Y + H * (k + 0.5) / 5; cokgen(c, (i + k) % 2 ? "#efe7d4" : "#9fc2c0", [[X2, Y2 - H * 0.085], [X2 + W * 0.13, Y2], [X2, Y2 + H * 0.085], [X2 - W * 0.13, Y2]]); } } oval(c, "#f0d27a", x + w / 2 - 1.6, y + h * 0.5, 1.2, 1.2); oval(c, "#f0d27a", x + w / 2 + 1.6, y + h * 0.5, 1.2, 1.2); }
const altin = (c, x, y, w, h = 1) => kut(c, "#d9b25a", x, y, w, h);
// ocağın dibi: döşemeye inen mermer seki, önünde kül taşı
function ocakSeki(c, x, w) { M.mermer(c, x - w * 0.62, 212, w * 1.24, 27, "#d8ccb6", 1, x); kut(c, dusey(c, 212, 239, "rgba(255,250,236,.3)", "rgba(40,16,10,.34)"), x - w * 0.62, 212, w * 1.24, 27); kut(c, "#efe6d2", x - w * 0.66, 212, w * 1.32, 3); kut(c, "rgba(40,16,10,.4)", x - w * 0.62, 215, w * 1.24, 1.2); for (const d of [-0.3, 0.3]) { c.strokeStyle = "rgba(120,96,70,.5)"; c.lineWidth = 0.8; c.strokeRect(x + w * d - w * 0.2, 219, w * 0.4, 14); } }
export function haremDur(c, mv = "") {
  c.save(); c.scale(3, 3); M.siva(c, 0, 0, 400, 214, "#ecdcb8", 1, 4);
  // çini kaplı duvar, mercan kuşak
  M.cini(c, 0, 58, 400, 126, 15, 0, 3); M.ciniBordur(c, 0, 50, 400, 8); altin(c, 0, 49.2, 400); kut(c, "rgba(244,232,204,.3)", 0, 58, 400, 126);
  // üst pencereler, kalem işi
  for (const x of [118, 212, 306]) M.revzen(c, x - 11, 4, 22, 31, x); for (const x of [165, 259, 353]) { oval(c, "#8f3040", x, 14, 9, 11.5); oval(c, "#ecdcb8", x, 14, 7.4, 9.8); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; oval(c, k % 2 ? "#1f6a7a" : "#c8973e", x + Math.cos(a) * 3.8, 14 + Math.sin(a) * 5, 1.7, 2.4, a); } oval(c, "#a8323c", x, 14, 1.7, 2.2); }
  sergen(c, 0, 400, 44, [[14, "tabak"], [40, "surahi"], [96, "tabak"], [141, "tabak"], [163, "ibrik"], [186, "surahi"], [236, "tabak"], [256, "surahi"], [278, "tabak"], [332, "tabak"], [354, "ibrik"], [378, "tabak"]]);
  // alt pencereler bahçeye bakar; aralarında sedefli dolap ve çinili niş
  for (const x of [150, 214, 352]) M.pencere(c, x - 21, 68, 42, 110, { mv, toh: x, kepenk: false, sove: 4.4, nx: 4 });
  dolap(c, 256, 62, 58, 122); { const x = 182; c.fillStyle = "#f3ead6"; M.kemerYol(c, x - 9, x + 9, 76, 88, 172); c.fill(); c.fillStyle = "#7a2433"; M.kemerYol(c, x - 7, x + 7, 79, 90, 172); c.fill(); for (const [y, r] of [[120, "#4f9fb4"], [168, "#c8973e"]]) { kut(c, "#f3ead6", x - 7, y, 14, 1.6); c.fillStyle = yatay(c, x - 4, x + 4, koyu(r, 0.2), [0.35, acik(r, 0.6)], [1, koyu(r, 0.3)]); c.beginPath(); c.moveTo(x - 2.4, y); c.quadraticCurveTo(x - 6, y - 8, x - 1, y - 12); c.lineTo(x - 1, y - 17); c.lineTo(x + 1, y - 17); c.lineTo(x + 1, y - 12); c.quadraticCurveTo(x + 6, y - 8, x + 2.4, y); c.fill(); } }
  // solda ocak
  ocakSeki(c, 74, 74); M.ocakYeri(c, 74, 214, 74, 196, { cini: false });
  M.sedir(c, 112, 402, 213, { d: 17, h: 25, yh: 30, renk: "#8a2f56", yas: ["#1f6a6a", "#b4852c", "#8f3040", "#3a4f86", "#2f6a4c"] }); M.sedir(c, -2, 36, 213, { d: 17, h: 25, yh: 30, renk: "#8a2f56", yas: ["#b4852c"] });
  // döşeme, halı, önde sini
  kut(c, dusey(c, 238, 267, "#8a5c38", "#6a4226"), 0, 238, 400, 29); for (let i = 0; i < 20; i++) cizgi(c, "rgba(30,14,8,.35)", 0.5, [200 + (i - 10) * 22, 238], [200 + (i - 10) * 25, 267]); M.yerHali(c, 44, 356, 243, 269, "#7a2348", 110, 220, 64, { lac: "#1f4a5e" }); kut(c, dusey(c, 238, 246, "rgba(20,6,6,.42)", "rgba(20,6,6,0)"), 0, 238, 400, 8);
  { const x = 252, y = 258; oval(c, "rgba(20,6,6,.34)", x + 1, y + 6, 27, 4.4); for (const d of [-1, 1]) cokgen(c, "#5e3a1e", [[x + d * 14, y], [x + d * 17, y], [x + d * 12, y + 7], [x + d * 9, y + 7]]); oval(c, "#8a5a1e", x, y + 0.8, 26, 5.4); oval(c, yatay(c, x - 26, x + 26, "#c8923a", [0.35, "#ffe9ac"], [1, "#a8742a"]), x, y, 26, 5.2); oval(c, "#d8a64e", x, y - 0.2, 21, 3.8); for (const [d, r] of [[-12, "#c8323a"], [-3, "#d86a8a"], [6, "#d88a2a"]]) { kut(c, "rgba(236,246,248,.75)", x + d - 2.2, y - 8, 4.4, 8); kut(c, r, x + d - 1.9, y - 6, 3.8, 5.7); oval(c, "#fff", x + d, y - 8, 2.2, 0.7); } for (let i = 0; i < 6; i++) cokgen(c, i % 2 ? "#f2c8cc" : "#f6ead0", [[x + 12 + (i % 3) * 3, y - 1.4 - (i > 2 ? 2 : 0)], [x + 14.6 + (i % 3) * 3, y - 1.4 - (i > 2 ? 2 : 0)], [x + 14.6 + (i % 3) * 3, y + 0.8 - (i > 2 ? 2 : 0)], [x + 12 + (i % 3) * 3, y + 0.8 - (i > 2 ? 2 : 0)]]); }
  for (const x of [150, 214, 352]) M.huzme(c, [x - 18, x + 18, 72], [x - 60, x + 4, 262], 0.13); kut(c, dusey(c, 0, 60, "rgba(40,16,10,.3)", "rgba(40,16,10,0)"), 0, 0, 400, 60); M.kenarGolge(c, 400, 267, 0.32); c.restore();
}
export function haremCanli(c, t) { M.alev(c, 222, 632, 40, t, { isik: 3 }); M.kivilcimlar(c, 222, 610, 90, t, 4); M.buhar(c, 222, 560, 40, t, "ak", 0.4, 3); }
// ---------- Has Oda, gece
function geceDis(c, x, y, w, h) {   // Boğaz, karşı kıyı, ay ve ışıklar
  kut(c, dusey(c, y, y + h, "#0c1534", [0.5, "#27396e"], [1, "#53659a"]), x, y, w, h); for (let i = 0; i < 26; i++) oval(c, `rgba(255,250,226,${0.4 + rs(i + x) * 0.5})`, x + rs(i * 3 + x) * w, y + rs(i * 7 + x) * h * 0.5, 0.3 + rs(i) * 0.4);
  const u = y + h * 0.66; c.fillStyle = "#1a2550"; c.beginPath(); c.moveTo(x, u); for (let i = 0; i <= 10; i++) c.lineTo(x + w * i / 10, u - h * 0.07 - Math.sin(i * 0.8 + x) * h * 0.035); c.lineTo(x + w, u); c.fill(); for (let i = 0; i < 12; i++) oval(c, "#ffcf7a", x + rs(i * 5 + x) * w, u - 1 - rs(i * 9 + x) * h * 0.07, 0.42, 0.5);
  kut(c, dusey(c, u, y + h, "#31477e", "#16224a"), x, u, w, h * 0.35); for (let i = 0; i < 22; i++) kut(c, `rgba(214,226,255,${0.1 + rs(i) * 0.3})`, x + w * 0.5 + (rs(i * 3) - 0.5) * w * (0.2 + rs(i * 5) * 0.4), u + 1 + rs(i * 7) * h * 0.3, 2 + rs(i) * 5, 0.5);
}
export function geceDur(c) {
  c.save(); c.scale(3, 3); M.siva(c, 0, 0, 400, 214, "#8a3a3e", 1, 4); M.cini(c, 0, 62, 400, 122, 15, 1, 3); M.ciniBordur(c, 0, 53, 400, 9); altin(c, 0, 52, 400); altin(c, 0, 62, 400, 0.8);
  // ortada üç pencereli cumba: yarım ay Boğaz'ın üstünde
  M.kemerYol(c, 128, 296, -46, 26, 184); c.fillStyle = "#e4d6b6"; c.fill(); kirp(c, () => M.kemerYol(c, 133, 291, -40, 30, 184), () => { kut(c, "#6a4024", 130, -40, 164, 226); for (const x of [139, 188, 237]) { M.pencere(c, x, 34, 40, 136, { kepenk: false, sove: 3.2, nx: 3, mermer: "#b8a68a", dis: geceDis }); } kut(c, "#7a4a2a", 130, 20, 164, 6); altin(c, 130, 19, 164); for (const x of [139, 188, 237]) M.revzen(c, x + 5, -22, 30, 40, x, { gece: true }); }); M.kemerTas(c, 128, 296, -46, 26, 8, 19, "#e4d6b6", "#8a3a34");
  // iki yanda toplanmış kadife perde
  for (const [x, d] of [[128, 1], [296, -1]]) { const g = yatay(c, x, x + d * 22, "#5a1420", [0.4, "#a83444"], [0.7, "#7a1e2c"], [1, "#4a0e18"]); c.fillStyle = g; c.beginPath(); c.moveTo(x - d * 3, -4); c.lineTo(x + d * 34, -4); c.quadraticCurveTo(x + d * 26, 70, x + d * 6, 108); c.quadraticCurveTo(x + d * 14, 150, x + d * 16, 186); c.lineTo(x - d * 5, 186); c.closePath(); c.fill(); for (let i = 1; i < 5; i++) { c.strokeStyle = "rgba(30,4,10,.42)"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x + d * i * 7, -4); c.quadraticCurveTo(x + d * i * 5, 70, x + d * i * 1.4, 107); c.stroke(); } altin(c, Math.min(x - d * 4, x + d * 10), 105, 14, 3.4); oval(c, "#f0d27a", x + d * 3, 112, 2, 4); }
  // sağda yazı dolabı ve kitaplar, solda ocak
  c.save(); c.translate(286, 0); dolap(c, 34, 104, 62, 80); c.fillStyle = "#e4d6b6"; M.kemerYol(c, 38, 92, 2, 26, 98); c.fill(); c.fillStyle = "#3a1218"; M.kemerYol(c, 41, 89, 6, 28, 96); c.fill(); for (const y of [54, 92]) sergen(c, 41, 89, y, y < 60 ? [[53, "kitap"], [76, "surahi"]] : [[52, "ibrik"], [74, "kitap"]]); c.restore();
  ocakSeki(c, 74, 72); M.ocakYeri(c, 74, 214, 72, 190, { cini: false });
  M.sedir(c, 112, 402, 213, { d: 17, h: 25, yh: 30, renk: "#7a1f2c", yas: ["#1f4a6a", "#8f3040", "#2f6a4c", "#a87a2c"] }); M.sedir(c, -2, 36, 213, { d: 17, h: 25, yh: 30, renk: "#7a1f2c", yas: ["#1f4a6a"] });
  kut(c, dusey(c, 238, 267, "#6a4428", "#4a2c1a"), 0, 238, 400, 29); M.yerHali(c, 40, 344, 243, 269, "#6a1a28", 110, 220, 64, { lac: "#1b2f56" }); kut(c, dusey(c, 238, 246, "rgba(20,6,6,.5)", "rgba(20,6,6,0)"), 0, 238, 400, 8);
  // yazı çekmecesi
  { const x = 250, y = 259; oval(c, "rgba(16,4,6,.4)", x, y + 5, 26, 4); M.tahta(c, x - 20, y - 11, 40, 15, "#6a3a1e", 15); kut(c, "#d9b25a", x - 20, y - 11, 40, 1); for (let i = 0; i < 5; i++) cokgen(c, "#efe7d4", [[x - 14 + i * 7, y - 6.6], [x - 11.6 + i * 7, y - 3.4], [x - 14 + i * 7, y - 0.2], [x - 16.4 + i * 7, y - 3.4]]); cokgen(c, "#f4e8cc", [[x - 13, y - 12.6], [x + 6, y - 13.4], [x + 9, y - 10.8], [x - 11, y - 10.2]]); kut(c, "#1f3f66", x + 12, y - 14.6, 4, 4); cizgi(c, "#e9dcbc", 0.8, [x + 14, y - 14], [x + 18, y - 22]); }
  c.restore();
  // karanlık çöker; pencereden ay ışığı girer
  c.save(); c.globalCompositeOperation = "multiply"; kut(c, "#7674a2", 0, 0, 1200, 800); kut(c, dusey(c, 0, 800, "#7a78a8", [0.4, "#ffffff"], [1, "#b8b0c4"]), 0, 0, 1200, 800); c.restore();
  c.save(); c.globalCompositeOperation = "screen"; for (const x of [417, 564, 711]) { const P = (u, v) => { const y = 596 + v * 194, k = 1 + v * 0.35; return [x + 20 - v * 150 + (u - 0.5) * 116 * k + 58, y]; }; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) cokgen(c, `rgba(120,150,230,${0.2 - j * 0.035})`, [P(i / 3 + 0.02, j / 4 + 0.02), P((i + 1) / 3 - 0.02, j / 4 + 0.02), P((i + 1) / 3 - 0.02, (j + 1) / 4 - 0.02), P(i / 3 + 0.02, (j + 1) / 4 - 0.02)]); } c.restore();
  isik(c, 700, 178, 90, "240,240,220", 0.5); oval(c, "#fbf4d8", 700, 178, 21); c.save(); c.beginPath(); c.arc(700, 178, 21, 0, TAU); c.clip(); oval(c, "#1f2d5e", 711, 171, 19); c.restore();
}
const SAMDAN = [[300, 752], [590, 748]];
export function geceCanli(c, t) {
  M.alev(c, 222, 632, 46, t, { isik: 3 }); isik(c, 222, 600, 460, "255,150,70", 0.2 + 0.02 * Math.sin(t * 7)); M.kivilcimlar(c, 222, 606, 90, t, 4);
  // pencerede göz kırpan yıldızlar
  for (let i = 0; i < 16; i++) { const X = [417, 564, 711][i % 3] + rs(i * 3) * 116, Y = 106 + rs(i * 7) * 130; oval(c, `rgba(255,250,225,${0.35 + 0.35 * Math.sin(t * 1.8 + i * 2)})`, X, Y, 1.6, 1.6); }
}
// şamdanlar sedirin önünde, döşemede: oturanlardan sonra çizilir
export function geceOn(c, t) {
  for (const [x, y] of SAMDAN) { oval(c, "rgba(10,2,4,.45)", x, y + 2, 46, 8); c.fillStyle = yatay(c, x - 34, x + 34, "#6a4414", [0.32, "#f2ce78"], [0.6, "#b88632"], [1, "#4e3010"]); c.beginPath(); c.moveTo(x - 38, y); c.quadraticCurveTo(x - 36, y - 22, x - 14, y - 34); c.quadraticCurveTo(x - 7, y - 42, x - 6, y - 60); c.lineTo(x - 6, y - 150); c.quadraticCurveTo(x - 20, y - 158, x - 20, y - 172); c.lineTo(x + 20, y - 172); c.quadraticCurveTo(x + 20, y - 158, x + 6, y - 150); c.lineTo(x + 6, y - 60); c.quadraticCurveTo(x + 7, y - 42, x + 14, y - 34); c.quadraticCurveTo(x + 36, y - 22, x + 38, y); c.quadraticCurveTo(x, y + 9, x - 38, y); c.fill(); for (const [v, r] of [[-52, 11], [-84, 9], [-118, 9], [-146, 11]]) oval(c, yatay(c, x - r, x + r, "#8a5e22", [0.35, "#ffe6a0"], [1, "#7a5018"]), x, y + v, r, 5); kut(c, yatay(c, x - 8, x + 8, "#fff6dc", "#d2bc90"), x - 8, y - 226, 16, 56); M.mum(c, x, y - 226, 17, t); isik(c, x, y - 240, 330, "255,184,96", 0.24 + 0.02 * Math.sin(t * 8 + x)); }
}
