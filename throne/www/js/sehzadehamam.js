// sehzadehamam.js (2.71): saray hamamının sıcaklığı, 1200 × 800.
// Kubbenin kesiti görünür: içinde on yedi yıldız göz (places.js'te şehzade bunları sayar). Gün ilerledikçe gözlerden düşen ışık yerde yürür.
// Göz 3.3 m, ufuk 240, odak 1500: döşemenin y noktasında bir metre (y − 240) / 3.3 birim.
import { addFlat, SEAS } from "./flat.js";
import * as M from "./mimari.js";
import { UF } from "./icmekan.js";
import { kundekari } from "./sehzadeoda.js";
import { bather, lyingBather, tas, kurnaCycle } from "./hamamart.js";
import { ME, HAMAM_TALK } from "./life.js";
import { speaker } from "./face.js";
import { sira } from "./yersoz.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800, F0 = 1500, G0 = 3.3;
const P = (X, Y, Z) => [600 + X * F0 / Z, UF + (G0 - Y) * F0 / Z], boy = y => (y - UF) * 0.545;
const golge = (c, x, y, a, b = a * 0.16, k = 0.3) => oval(c, `rgba(30,18,14,${k})`, x, y, a, b);
const MER = "#e4dccd", SIVA = "#e6d3b2", TUG = "#b5654a";

// ---------- kubbe: ortası 13.8 m'de, eteği 4 m yüksekte, yarıçapı 4.8 m; basık
const DZ = 13.8, DR = 4.8, DH = 4, DY = 1.55, yuk = r => DH + DY * Math.sqrt(Math.max(0, 1 - (r / DR) ** 2)), kub = (r, a) => P(r * Math.sin(a), yuk(r), DZ + r * Math.cos(a));
const HALKA = [[4, [-80, -57, -34, -12, 12, 34, 57, 80]], [2.75, [-72, -42, -14, 14, 42, 72]], [1.35, [-62, 0, 62]]];
export const GOZLER = HALKA.flatMap(([r, L]) => L.map(a => kub(r, a * TAU / 360)));   // on yedi göz
export const HKURNA = [[137, 591, 106], [330, 512, 82], [870, 512, 82], [1063, 591, 106]];   // [x, taban y, bir metre]
const KANDIL = [[330, 316, 17, 268, 210], [870, 316, 17, 268, 210], [600, 324, 13, 296, 170]];
export const NALIN = [986, 744], TABURE = [398, 532];
const korn = x => x < 211 ? 190.6 + x / 211 * 17.4 : x > 989 ? 190.6 + (1200 - x) / 211 * 17.4 : 208;   // duvarların üst silmesi
const yildiz = (c, r, x, y, a, b) => { c.fillStyle = r; c.beginPath(); for (let i = 0; i < 16; i++) { const q = i / 16 * TAU + TAU / 32, k = i % 2 ? 0.66 : 1; c.lineTo(x + Math.cos(q) * a * k, y + Math.sin(q) * b * k); } c.closePath(); c.fill(); };
function kubbeCiz(c) {
  kirp(c, () => { c.beginPath(); c.moveTo(0, -2); for (const x of [0, 211, 989, 1200]) c.lineTo(x, korn(x)); c.lineTo(W, -2); c.closePath(); }, () => M.siva(c, 0, 0, W, 216, SIVA, 3, 7)); const dis = [], hal = []; for (let i = 0; i <= 60; i++) dis.push(P(-DR + DR * 2 * i / 60, yuk(DR * Math.abs(i / 30 - 1)), DZ)); for (let i = 0; i <= 40; i++) hal.push(kub(DR, Math.PI / 2 - Math.PI * i / 40));
  // kare odadan yuvarlak kubbeye geçiş: Türk üçgenleri
  const n = 26, T = i => kub(DR, -Math.PI / 2 + Math.PI * i / n), B = i => { const x = 20 + 1160 * i / n; return [x, korn(x)]; }; for (let i = 0; i < n; i++) { cokgen(c, i % 2 ? "#d6bf97" : "#dcc7a1", [T(i), T(i + 1), B(i + 0.5)], "rgba(110,74,44,.4)", 1); cokgen(c, i % 2 ? "#f0e2c6" : "#eadab8", [T(i), B(i - 0.5 < 0 ? 0 : i - 0.5), B(i + 0.5)], "rgba(110,74,44,.4)", 1); }
  kirp(c, () => { c.beginPath(); for (const p of [...dis, ...hal]) c.lineTo(...p); c.closePath(); }, () => {
    const g = c.createRadialGradient(600, 10, 30, 600, 60, 560); g.addColorStop(0, "#f8efda"); g.addColorStop(0.5, "#e6d3ae"); g.addColorStop(1, "#b69a6c"); c.fillStyle = g; c.fillRect(0, -20, W, 220);
    for (let i = 0; i < 30; i++) { const q = kub(1 + rs(i) * 3.6, (rs(i + 40) - 0.5) * 2.8), g2 = c.createRadialGradient(...q, 0, ...q, 60); g2.addColorStop(0, i % 2 ? "rgba(120,84,48,.13)" : "rgba(255,250,232,.2)"); g2.addColorStop(1, "rgba(120,84,48,0)"); c.fillStyle = g2; c.fillRect(q[0] - 60, q[1] - 60, 120, 120); }
    // malakâri dilimler ve halkalar
    for (let a = -82; a <= 82; a += 11.6) for (const [d, r] of [[1.4, "rgba(255,250,234,.7)"], [0, "rgba(128,88,48,.34)"]]) { c.strokeStyle = r; c.lineWidth = 2; c.beginPath(); for (let r2 = DR; r2 >= 0.4; r2 -= 0.3) { const p = kub(r2, a * TAU / 360); c.lineTo(p[0] + d, p[1] + d); } c.stroke(); }
    for (const [r2, w, r] of [[4.62, 7, "#a8503c"], [4.62, 3, "#f1e2c0"], [3.4, 2.4, "rgba(128,88,48,.4)"], [2.05, 2.4, "rgba(128,88,48,.4)"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); for (let a = -90; a <= 90; a += 4) c.lineTo(...kub(r2, a * TAU / 360)); c.stroke(); }
    GOZLER.forEach(([x, y], i) => { const k = i < 8 ? 1 : i < 14 ? 1.1 : 1.2; yildiz(c, "rgba(96,62,34,.5)", x + 1, y + 2, 19 * k, 14 * k); yildiz(c, "#f3e6c8", x, y, 18 * k, 13 * k); yildiz(c, "#c9ac7a", x, y + 1, 14 * k, 9.6 * k); });
    const s = c.createLinearGradient(0, 120, 0, 186); s.addColorStop(0, "rgba(60,34,18,0)"); s.addColorStop(1, "rgba(60,34,18,.34)"); c.fillStyle = s; c.fillRect(0, 120, W, 70);
  });
  for (const [w, r] of [[9, "rgba(70,40,20,.3)"], [6, "#f3e8cf"], [2, "#c9ac7a"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); hal.forEach(p => c.lineTo(p[0], p[1] + (w === 9 ? 3 : 0))); c.stroke(); }
  // öndeki taş kemer: almaşık
  const N = i => { const a = dis[Math.max(0, i - 1)], b = dis[Math.min(60, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }, D = (i, q) => { const [a, b] = N(i); return [dis[i][0] + a * q, dis[i][1] + b * q]; }; for (let i = 0; i < 60; i += 2) { const f = i % 4 ? "#efe3ca" : TUG; cokgen(c, f, [D(i, 0), D(i + 1, 0), D(i + 2, 0), D(i + 2, 25), D(i + 1, 25), D(i, 25)], koyu(f, 0.35), 1); } for (const [q, w, r] of [[0, 3.4, "rgba(50,26,14,.6)"], [27, 4, "#f6ecd4"], [30.5, 2, "rgba(90,54,28,.5)"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(...D(i, q)); c.stroke(); }
  // duvar üstü silme
  for (const [d, w, r] of [[5, 7, "rgba(60,34,18,.3)"], [0, 8, "#efe2c6"], [-3, 2.4, "#fffaf0"], [3, 1.6, "rgba(110,74,44,.6)"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); for (const x of [-2, 211, 989, 1202]) c.lineTo(x, korn(Math.max(0, Math.min(1200, x))) + d); c.stroke(); }
}

// ---------- duvarlar
const levhalar = (c, x, y, w, h, n, toh) => { for (let i = 0; i < n; i++) { const e = w / n, X = x + i * e; M.mermer(c, X, y, e, h, ["#e2d9c9", "#e9e1d3", "#dcd3c3"][(i + toh) % 3], 2.6, i * 7 + toh); kut(c, "rgba(255,255,255,.55)", X + 1, y, 1.6, h); kut(c, "rgba(110,96,82,.5)", X + e - 1.4, y, 1.4, h); } };
function kusak(c, x, y, w, k) { kut(c, "#efe6d2", x, y - 4 * k, w, 4 * k); M.ciniBordur(c, x, y, w, 24 * k); kut(c, "#efe6d2", x, y + 24 * k, w, 4 * k); kut(c, "rgba(60,34,18,.3)", x, y + 28 * k, w, 2 * k); }
export function ayna(c, x, y, w, h) {   // buğulu ayna: yaldızlı çerçeve, buharla donuklaşmış gümüş (ayna.js)
  const yol = q => M.kemerYol(c, x - w / 2 - q, x + w / 2 + q, y - h / 2 - q, y - h * 0.24, y + h / 2 + q); c.save(); c.translate(5, 5); c.fillStyle = "rgba(40,20,10,.3)"; yol(8); c.fill(); c.restore(); c.fillStyle = dusey(c, y - h / 2 - 8, y + h / 2 + 8, "#f4d98e", "#8f6222"); yol(8); c.fill(); c.strokeStyle = "#6a4418"; c.lineWidth = 1; c.stroke(); c.fillStyle = dusey(c, y - h / 2, y + h / 2, "#d3e0e2", "#93aeb6"); yol(0); c.fill();
  kirp(c, () => yol(0), () => { cokgen(c, "rgba(255,255,255,.34)", [[x - w * 0.5, y + h * 0.1], [x + w * 0.2, y - h * 0.5], [x + w * 0.42, y - h * 0.5], [x - w * 0.5, y + h * 0.34]]); const g = c.createLinearGradient(0, y - h * 0.1, 0, y + h / 2); g.addColorStop(0, "rgba(244,248,248,0)"); g.addColorStop(1, "rgba(244,248,248,.8)"); c.fillStyle = g; c.fillRect(x - w, y - h, w * 2, h * 2); for (let i = 0; i < 4; i++) { cizgi(c, "rgba(90,120,130,.4)", 1.2, [x - w * 0.3 + i * w * 0.2, y - h * 0.1 + i * 5], [x - w * 0.3 + i * w * 0.2 + 1, y + h * (0.16 + rs(i) * 0.24)]); } });
}
function kurna(c, x, y, k) {   // dilimli mermer tekne, oymalı ayak
  golge(c, x + 4, y + 1, k * 0.5, k * 0.09, 0.4); const Y = q => y - q * k, r = k * 0.4, e = r * (G0 - 0.62) * k / F0;
  cokgen(c, yatay(c, x - r * 0.6, x + r * 0.6, "#fbf6ea", [0.45, "#ddd3c1"], [1, "#a3988a"]), [[x - r * 0.6, y], [x + r * 0.6, y], [x + r * 0.5, Y(0.07)], [x + r * 0.34, Y(0.12)], [x + r * 0.34, Y(0.26)], [x - r * 0.34, Y(0.26)], [x - r * 0.34, Y(0.12)], [x - r * 0.5, Y(0.07)]], "#a3988a", 1);
  c.fillStyle = yatay(c, x - r, x + r, "#fffcf4", [0.4, "#e6ddcd"], [1, "#a89d8d"]); c.beginPath(); c.moveTo(x - r, Y(0.62)); c.bezierCurveTo(x - r * 0.98, Y(0.4), x - r * 0.6, Y(0.24), x - r * 0.3, Y(0.22)); c.lineTo(x + r * 0.3, Y(0.22)); c.bezierCurveTo(x + r * 0.6, Y(0.24), x + r * 0.98, Y(0.4), x + r, Y(0.62)); c.closePath(); c.fill(); c.strokeStyle = "#a3988a"; c.lineWidth = 1; c.stroke();
  for (let i = -4; i <= 4; i++) { const q = Math.sin(i * 0.33); c.strokeStyle = i > 0 ? "rgba(120,106,92,.5)" : "rgba(150,136,118,.42)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + r * q * 0.96, Y(0.55)); c.quadraticCurveTo(x + r * q * 0.86, Y(0.34), x + r * q * 0.34, Y(0.23)); c.stroke(); }
  c.fillStyle = "#f8f2e6"; c.beginPath(); c.ellipse(x, Y(0.6), r * 1.07, e + k * 0.035, 0, 0, TAU); c.fill(); c.strokeStyle = "#a89d8d"; c.stroke(); oval(c, "#8f867a", x, Y(0.62), r * 0.93, e); oval(c, "#a9cdd6", x, Y(0.605), r * 0.9, e * 0.92); oval(c, "rgba(255,255,255,.55)", x - r * 0.3, Y(0.615), r * 0.34, e * 0.24);
}
function yanDuvar(sag) {   // cm; x = 0 arka köşe
  return (g, e, b) => {
    M.siva(g, 0, 0, e, b, SIVA, 2.4, sag ? 4 : 9); levhalar(g, 0, b - 160, e, 160, 8, sag ? 2 : 0); kusak(g, 0, b - 190, e, 1);
    // halvetin ahşap kapısı
    { const x0 = 74, x1 = 172, t = b - 226, u = b - 168; g.fillStyle = "#f3ead6"; M.kemerYol(g, x0 - 13, x1 + 13, t - 16, u - 4, b); g.fill(); g.strokeStyle = "rgba(110,74,44,.6)"; g.lineWidth = 2; g.stroke(); kirp(g, () => M.kemerYol(g, x0, x1, t, u, b), () => { kut(g, "#4a2a14", x0, t, x1 - x0, b - t); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) kundekari(g, x0 + 4 + i * 46, b - 88 - j * 84, 42, 78, "#7a4626"); }); }
    // kurnanın eyvanı: almaşık kemer, içinde ayna taşı
    { const x0 = 336, x1 = 566, t = b - 306, u = b - 218; g.fillStyle = "#f0e6d2"; M.kemerYol(g, x0, x1, t, u, b); g.fill(); kirp(g, () => M.kemerYol(g, x0, x1, t, u, b), () => { levhalar(g, x0, t, x1 - x0, b - t, 3, 5); kut(g, yatay(g, x0, x0 + 40, "rgba(50,28,16,.36)", "rgba(50,28,16,0)"), x0, t, 40, b - t); kut(g, dusey(g, t, t + 90, "rgba(50,28,16,.34)", "rgba(50,28,16,0)"), x0, t, x1 - x0, 90); }); M.kemerTas(g, x0, x1, t, u, 18, 17, "#f1e7d3", TUG); const x = 450; kut(g, "rgba(60,34,18,.3)", x - 31, b - 158, 70, 88); kut(g, "#f8f1e2", x - 35, b - 162, 70, 88); g.strokeStyle = "#a89d8d"; g.lineWidth = 2; g.strokeRect(x - 30, b - 157, 60, 78); for (let i = 0; i < 8; i++) oval(g, "#c9bda8", x + Math.cos(i * TAU / 8) * 14, b - 124 + Math.sin(i * TAU / 8) * 14, 7, 4, i * TAU / 8); }
    kut(g, dusey(g, 0, 110, "rgba(60,30,14,.36)", "rgba(60,30,14,0)"), 0, 0, e, 110);
  };
}
function zemin(g, e, q) {   // mermer döşeme: göbek taşının çevresinde renkli taş kuşak ve su yolu
  kut(g, "#cfc5b4", 0, 0, e, q); const a = 80; for (let j = 0; j * a < q; j++) for (let i = -1; i * a < e; i++) { const X = i * a + (j % 2) * a / 2, u = rs(i * 13 + j * 7 + 3), f = u > 0.5 ? acik("#e2d9c9", (u - 0.5) * 0.6) : koyu("#e2d9c9", (0.5 - u) * 0.2); kut(g, f, X + 0.9, j * a + 0.9, a - 1.8, a - 1.8); for (let k = 0; k < 3; k++) { const x = X + rs(i + k * 5 + j) * a, y = j * a + rs(i * 3 + k + j * 5) * a; g.strokeStyle = "rgba(130,120,122,.24)"; g.lineWidth = 0.8 + rs(k + i); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 14, y + 8, x + 30, y - 6 + rs(k) * 14); g.stroke(); } }
  const x = e / 2, y = 703, sekiz = (r, f, lw) => { g.beginPath(); for (let i = 0; i < 8; i++) { const t = (i + 0.5) * TAU / 8; g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.closePath(); if (lw) { g.strokeStyle = f; g.lineWidth = lw; g.stroke(); } else { g.fillStyle = f; g.fill(); } }; sekiz(262, "#f0e8da"); sekiz(250, "#8f3f36", 20); sekiz(250, "#d9a85a", 3); sekiz(224, "#3f6a62", 9); sekiz(206, "#6f7f82", 11); sekiz(205, "#a4c6ca", 6);
}
function hamamDur(c) {
  M.odaIci(c, W, H, { x0: 211, x1: 989, y0: 208, y1: 506, uf: UF, en: 653, boy: 370, yan: yanDuvar(0), yan2: yanDuvar(1), yen: 965, yboy: 976, tavan: () => {}, yer: zemin, arka: () => {
    M.siva(c, 211, 208, 778, 150, SIVA, 2.6, 5); levhalar(c, 211, 376, 778, 130, 9, 1); kusak(c, 211, 352, 778, 0.9);
    for (const x of [330, 870]) { const a = x - 78, b = x + 78; c.fillStyle = "#efe5d0"; M.kemerYol(c, a, b, 268, 336, 506); c.fill(); kirp(c, () => M.kemerYol(c, a, b, 268, 336, 506), () => { levhalar(c, a, 268, 156, 238, 3, 4); kut(c, yatay(c, a, a + 34, "rgba(50,28,16,.4)", "rgba(50,28,16,0)"), a, 268, 34, 238); kut(c, dusey(c, 268, 350, "rgba(50,28,16,.4)", "rgba(50,28,16,0)"), a, 268, 156, 82); }); M.kemerTas(c, a, b, 268, 336, 15, 15, "#f1e7d3", TUG); for (const q of [a, b]) M.sutun(c, q, 330, 506, 7, { golge: false }); kut(c, "rgba(60,34,18,.3)", x - 23, 388, 52, 56); kut(c, "#fbf5e8", x - 26, 385, 52, 56); c.strokeStyle = "#a89d8d"; c.lineWidth = 1.4; c.strokeRect(x - 22, 389, 44, 48); for (let i = 0; i < 8; i++) oval(c, "#cdbfa8", x + Math.cos(i * TAU / 8) * 10, 408 + Math.sin(i * TAU / 8) * 10, 5, 3, i * TAU / 8); }
    // soğukluğa açılan kapı: çubuklu perde
    { c.fillStyle = "#f3ead6"; M.kemerYol(c, 532, 668, 276, 340, 506); c.fill(); c.strokeStyle = "rgba(110,74,44,.6)"; c.lineWidth = 1.6; c.stroke(); M.kemerTas(c, 546, 654, 296, 350, 13, 13, "#f1e7d3", TUG); kirp(c, () => M.kemerYol(c, 546, 654, 296, 350, 506), () => { kut(c, "#33180c", 546, 290, 108, 220); kut(c, dusey(c, 344, 506, "#a02c38", "#6e1822"), 546, 344, 108, 160); for (let i = 0; i < 9; i++) { const x = 546 + i * 12.6; kut(c, "rgba(244,222,164,.8)", x + 4, 344, 2.6, 160); kut(c, yatay(c, x, x + 12.6, "rgba(30,4,10,.42)", "rgba(255,220,190,.12)", "rgba(30,4,10,0)"), x, 344, 12.6, 160); } kut(c, "#d9b25a", 546, 486, 108, 5); kut(c, dusey(c, 296, 372, "rgba(20,6,2,.6)", "rgba(20,6,2,0)"), 546, 290, 108, 82); }); kut(c, "#c99a3e", 543, 342, 114, 4); }
    ayna(c, 736, 318, 58, 84);
    // askıda peştemaller, rafta sabun ve lif
    { const x = 466; kut(c, "rgba(40,20,10,.3)", x - 44, 303, 92, 6); kut(c, dusey(c, 294, 302, "#a06a3e", "#5a3218"), x - 46, 294, 92, 8); for (const [i, [r, q]] of [["#b8353a", "#f2ebe0"], ["#f0e6d0", "#b8353a"], ["#2f6a8a", "#f2ebe0"]].entries()) { const X = x - 40 + i * 28, h = 44 - (i % 2) * 6; kut(c, "rgba(40,20,10,.24)", X + 3, 304, 24, h); kut(c, yatay(c, X, X + 24, acik(r, 0.12), koyu(r, 0.2)), X, 301, 24, h); for (let k = 0; k < 4; k++) kut(c, q, X + 3 + k * 6, 301, 1.3, h); kut(c, q, X, 301 + h - 9, 24, 2); kut(c, q, X, 301 + h - 5, 24, 1.4); } }
    kut(c, dusey(c, 208, 280, "rgba(60,30,14,.34)", "rgba(60,30,14,0)"), 211, 208, 778, 72);
  } });
  kubbeCiz(c);
  // ıslak döşeme: duvarların solgun yansıması, su birikintileri
  c.save(); c.globalCompositeOperation = "screen"; for (const [x, w, a] of [[330, 60, 0.1], [600, 50, 0.07], [870, 60, 0.1], [120, 70, 0.1], [1080, 70, 0.1]]) { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "rgba(214,232,236,0)"); g.addColorStop(0.5, `rgba(214,232,236,${a * 1.7})`); g.addColorStop(1, "rgba(214,232,236,0)"); c.fillStyle = g; c.fillRect(x - w, 508, w * 2, 210); } c.restore();
  for (const [x, y, a, b] of [[196, 660, 74, 12], [1000, 690, 90, 14], [470, 764, 96, 13], [332, 536, 60, 7], [866, 538, 64, 7]]) for (const [k, f] of [[1, "rgba(150,186,196,.24)"], [0.7, "rgba(190,218,224,.34)"], [0.3, "rgba(255,255,255,.3)"]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i <= 18; i++) { const q = i / 18 * TAU, r = 1 + 0.16 * Math.sin(q * 3 + x) + 0.1 * Math.sin(q * 5 + y); c.lineTo(x + Math.cos(q) * a * k * r - (1 - k) * a * 0.2, y + Math.sin(q) * b * k * r); } c.fill(); }
  // göbek taşı: sekizgen, kenarları oymalı
  { const R = 1.5, Z = 11.57, h = 0.42, V = i => [Math.cos((i + 0.5) * TAU / 8) * R, Math.sin((i + 0.5) * TAU / 8) * R], U = (i, y, k = 1) => { const [a, b] = V(i); return P(a * k, y, Z + b * k); }; c.fillStyle = "rgba(30,18,14,.34)"; c.beginPath(); for (let i = 0; i < 8; i++) { const p = U(i, 0, 1.06); c.lineTo(p[0] + 5, p[1] + 3); } c.fill();
    for (const [i, f] of [[4, "#cfc4b2"], [7, "#b3a795"], [5, "#ddd3c2"], [6, "#c6bba8"]]) { const a = U(i, h), b = U(i + 1, h), d = U(i + 1, 0), e = U(i, 0); cokgen(c, f, [a, b, d, e], "#8f8474", 1.2); const L = (u, v) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + ((e[1] - a[1]) + ((d[1] - b[1]) - (e[1] - a[1])) * u) * v]; if (Math.abs(b[0] - a[0]) > 30) { cokgen(c, "rgba(255,255,255,.22)", [L(0.08, 0.2), L(0.92, 0.2), L(0.92, 0.84), L(0.08, 0.84)], "rgba(110,96,82,.7)", 1.2); for (const u of [0.3, 0.7]) cokgen(c, TUG, [L(u, 0.34), L(u + 0.07, 0.52), L(u, 0.7), L(u - 0.07, 0.52)], "#7a3a28", 1); } }
    for (const [k, f] of [[1, "#f7f1e5"], [0.86, "#b5654a"], [0.82, "#efe7d8"], [0.42, "#3f6a62"], [0.38, "#f3ecde"]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(...U(i, h, k)); c.closePath(); c.fill(); if (k === 1) { c.strokeStyle = "#a89d8d"; c.lineWidth = 1.4; c.stroke(); } } kirp(c, () => { c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(...U(i, h)); c.closePath(); }, () => { for (let i = 0; i < 16; i++) { const x = 420 + rs(i) * 360, y = 580 + rs(i + 9) * 74; c.strokeStyle = "rgba(130,120,126,.26)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 20, y + 5, x + 40, y - 6, x + 66, y + 4); c.stroke(); } const g = c.createLinearGradient(430, 570, 760, 650); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.45, "rgba(255,255,255,.4)"); g.addColorStop(0.62, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(400, 560, 400, 110); }); }
  for (const [x, y, k] of HKURNA) kurna(c, x, y, k);
  // nişteki kurnanın yanında oturulacak mermer iskemle; göbek taşının üstünde tas, sabun
  { const [x, y] = TABURE, s = boy(y), e = s * 0.17; golge(c, x + 3, y, e * 1.2, 6); kut(c, yatay(c, x - e, x + e, "#efe6d6", "#b3a795"), x - e, y - s * 0.24, e * 2, s * 0.24); kut(c, "#fbf6ea", x - e - 3, y - s * 0.24 - 5, e * 2 + 6, 6); kut(c, "rgba(90,74,60,.4)", x - e - 3, y - s * 0.24 + 1, e * 2 + 6, 1.6); }
  { c.save(); c.globalCompositeOperation = "multiply"; const g = c.createRadialGradient(600, 560, 160, 600, 520, 820); g.addColorStop(0, "#f2e8dc"); g.addColorStop(0.5, "#dccbb9"); g.addColorStop(1, "#b39c8a"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore(); }   // loşluk: ışık huzmeleri seçilsin
  M.kenarGolge(c, W, H, 0.26);
}
const BENK = [232, 376, 764];   // öndeki seki: iki oturanın x'i, ayak hizası
function bankCiz(c) { const [a, b, y] = BENK, s = boy(y), h = s * 0.24, x0 = a - 62, x1 = b + 62; golge(c, (a + b) / 2, y + 3, 150, 9, 0.36); M.mermer(c, x0 + 8, y - h, x1 - x0 - 16, h, "#d3c9b8", 2.6, 3); kut(c, yatay(c, x0, x1, "rgba(255,255,255,.3)", "rgba(80,60,44,.3)"), x0 + 8, y - h, x1 - x0 - 16, h); for (let i = 0; i < 4; i++) { c.strokeStyle = "rgba(110,96,82,.6)"; c.lineWidth = 1.4; c.strokeRect(x0 + 18 + i * 62, y - h + 12, 50, h - 20); } kut(c, "#fbf6ea", x0, y - h - 10, x1 - x0, 12); kut(c, "rgba(90,74,60,.45)", x0, y - h + 2, x1 - x0, 2.4); }
function havlular(c, x, y, e) {   // kolda taşınan katlı peştemaller
  for (const [i, [r, q]] of [["#f2ebe0", "#b8353a"], ["#b8353a", "#f2ebe0"], ["#f2ebe0", "#2f6a8a"]].entries()) { const Y = y - i * e * 0.17, d = (i % 2) * e * 0.03; c.fillStyle = dusey(c, Y - e * 0.17, Y, acik(r, 0.2), koyu(r, 0.24)); c.beginPath(); c.roundRect(x - e / 2 + d, Y - e * 0.17, e, e * 0.17, e * 0.05); c.fill(); c.strokeStyle = koyu(r, 0.45); c.lineWidth = 1; c.stroke(); for (const k of [0.16, 0.22, 0.78, 0.84]) kut(c, q, x - e / 2 + d + e * k, Y - e * 0.16, e * 0.02, e * 0.15); }
}
export const HAMAM = { yuru: 0 };   // takunyalar yürürken (yerdokun.js) yerdeki çift çizilmez
export function nalinTek(c, x, y, k = 1) { c.fillStyle = "#8a5a30"; c.beginPath(); c.roundRect(x - 1, y, 19 * k, 5.4 * k, 2); c.fill(); kut(c, "#5a3818", x + 2 * k, y + 5 * k, 3.4 * k, 8 * k); kut(c, "#5a3818", x + 12 * k, y + 5 * k, 3.4 * k, 8 * k); c.strokeStyle = "#a8323c"; c.lineWidth = 4 * k; c.lineCap = "butt"; c.beginPath(); c.arc(x + 9 * k, y + 1, 6 * k, Math.PI, 0); c.stroke(); }
const nalinCiz = (c, x, y, k = 1) => { for (const d of [0, 24]) { golge(c, x + d * k + 9 * k, y + 13 * k, 12 * k, 2.6 * k); nalinTek(c, x + d * k, y, k); } };

// ---------- canlı katman: akan su, yıkananlar, tellak, sohbet edenler, ışık ve buhar
const YIK = [[1, 398, 532, -1, true, 15, 0, { pest: "#2f6a8a", beard: "#3a2a1a", seed: 3, towel: false }], [3, 990, 642, 1, false, 13, 6, { pest: "#b8353a", beard: "#6a5a4a", seed: 5, towel: true, skin: "#d4a07c" }]];
function musluk(c, i, acik, t) {   // pirinç lüle; yandakiler duvardan uzanır. Dönen: suyun döküldüğü x
  const [x, y, k] = HKURNA[i], yan = i === 0 ? -1 : i === 3 ? 1 : 0, Y = y - k * 1.05, X = x + yan * k * 0.06, r = "#c99a3e";
  if (yan) { const d = x + yan * k * 0.48; kut(c, dusey(c, Y - 4, Y + 4, "#ffe49a", "#8a6222"), Math.min(d, X), Y - 4, Math.abs(d - X), 7); oval(c, "#8a6222", d, Y, 3.4, 9); kut(c, yatay(c, X - 4, X + 4, "#ffe49a", "#8a6222"), X - 4, Y - 3, 8, 13); } else { oval(c, "#8a6222", X, Y - 3, 9, 9); oval(c, r, X, Y - 4, 7.6, 7.6); kut(c, yatay(c, X - 4, X + 4, "#ffe49a", "#8a6222"), X - 4, Y - 2, 8, 14); }
  c.strokeStyle = "#8a6222"; c.lineWidth = 3.6; c.lineCap = "round"; c.beginPath(); if (acik) { c.moveTo(X - 8, Y - 8); c.lineTo(X + 8, Y - 8); } else { c.moveTo(X, Y - 5); c.lineTo(X, Y - 17); } c.stroke(); return [X, Y + 10];
}
function pus(c, t, guc, i0, i1) {   // ağır buhar: yumuşak kenarlı, yavaşça yükselen bulutlar
  for (let i = i0; i < i1; i++) { const k = (t * 0.045 + rs(i + 3)) % 1, x = 90 + rs(i + 9) * 1020 + Math.sin(t * 0.4 + i) * 36, y = 700 - k * 520, r = 130 + k * 130, a = guc * Math.sin(k * Math.PI), g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.55, `rgba(255,255,255,${a * 0.42})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.save(); c.translate(0, y * 0.4); c.scale(1, 0.6); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
}
addFlat("hamam", c => {
  const { ctx, t, m } = c, yogun = sira(4) === 3, open = m >= 360 && m < 1200, dolu = open && c.awake && !c.o.quiet, gun = c.day > 0.4 && SEAS.over < 0.6; M.sabit(ctx, "hamam", W, H, hamamDur);
  // gözlerin camı: gündüz parlar, gece lacivert
  GOZLER.forEach(([x, y], i) => { const k = i < 8 ? 1 : i < 14 ? 1.1 : 1.2; yildiz(ctx, c.day > 0.25 ? `rgba(255,252,232,${0.5 + 0.5 * c.day})` : "#2a3a6a", x, y + 1, 12 * k, 8 * k); if (gun) M.isik(ctx, x, y, 44, "255,246,214", 0.34); });
  if (open) pus(ctx, t, yogun ? 0.8 : 0.42, 0, 7);
  // kandiller: nişlerde ve perdenin üstünde; akşam yanar
  for (const [x, y, k, ip, r] of KANDIL) { const yan = c.day < 0.78; M.kandil(ctx, x, y, k, t, ip, yan ? 1 : 0); if (yan) c.lamps.push([x, y, r]); }
  // yıkananlar musluğu kendileri açıp kapar; kimse yokken lüleler damlar
  const Y = (dolu ? YIK : []).map(([i, x, y, d, sit, per, off, o]) => { const [kx, ky, k] = HKURNA[i], s = boy(y), U = sit ? s * 0.22 : 0, su = kx - d * k * 0.1, K = { tap: [kx + d * k * 0.0 - d * 4, ky - k * 1.05], water: [su, ky - k * 0.62], rest: [kx - d * k * 0.36, ky - k * 0.66], head: [x + d * s * 0.01, y - s * 0.98 + U], idleF: [x + d * s * 0.14, y - s * 0.45 + U], idleB: [x - d * s * 0.13, y - s * 0.46 + U] }; return { i, x, y, s, d, sit, o, st: kurnaCycle(t, per, off, K) }; });
  HKURNA.forEach(([x, y, k], i) => {
    const b = Y.find(q => q.i === i), on = b && b.st.open, [sx, sy] = musluk(ctx, i, on, t), dip = y - k * 0.605;
    if (on) { const e = b.st.wash ? dip - 16 : b.st.fill ? dip - 12 : dip; ctx.strokeStyle = "rgba(186,220,232,.9)"; ctx.lineWidth = 4.4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + Math.sin(t * 8 + x) * 1.4, (sy + e) / 2, sx, e); ctx.stroke(); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 1.4; ctx.stroke(); for (let j = 0; j < 3; j++) { const q = (t * 1.5 + j / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.7 * (1 - q)})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(sx, dip, 5 + q * k * 0.22, 1.6 + q * k * 0.05, 0, 0, TAU); ctx.stroke(); } M.buhar(ctx, x, dip - 4, 66, t, "ak", 0.6, 5); }
    else { const q = (t * 0.7 + i * 0.3) % 1; oval(ctx, "rgba(190,222,232,.9)", sx, sy + q * (dip - sy), 1.7, 2.6); }
    if (!(b && b.st.tas)) tas(ctx, x + (i > 1 ? -1 : 1) * k * 0.36, y - k * 0.66, k * 0.13);
  });
  const ciz = (b, ek) => { const { st, x, y, s, d } = b, yer = q => [(q[0] - x) * d / s, (q[1] - y) / s]; bather(ctx, x, y, s, { t, dir: d, sit: b.sit, front: yer(st.front), back: yer(st.back), frontPose: st.tas ? "fist" : "open", backPose: "open", tasIn: st.tas, tasTilt: st.tilt, bend: b.sit ? 0.12 : 0.1, ...ek }); if (st.pour) { const hx = st.front[0], hy = st.front[1] - 6, hd = y - s * 0.98 + (b.sit ? s * 0.22 : 0); ctx.strokeStyle = "rgba(190,222,232,.85)"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + d * 6, (hy + hd) / 2, x, hd); ctx.stroke(); for (let j = 0; j < 6; j++) { const q = (t * 2 + j / 6) % 1, e = j % 2 ? 1 : -1; oval(ctx, `rgba(206,230,238,${0.85 * (1 - q)})`, x + e * s * (0.06 + q * 0.08), hd + 10 + q * s * 0.45, 2, 3.4); } } };
  for (const b of Y) ciz(b, b.o);
  if (dolu) {
    // göbek taşında yüzüstü uzanan; tellak arkasında diz çökmüş, iki eliyle sırtını keseliyor
    const q = Math.sin(t * 2.6), kx = 622 + q * 15, ky = 583, tx = 614 + q * 4, ty = 668, s = 224, tel = () => bather(ctx, tx, ty, s, { t, on: 0.64, front: [(kx + 17 - tx) / s, (ky - ty) / s], back: [(kx - 21 - tx) / s, (ky + 2 - ty) / s], frontPose: "fist", backPose: "open", kese: true, pest: "#7a2a5a", pest2: "#f0d890", beard: "#2a1a10", seed: 1, towel: true, skin: "#c8946a" });
    golge(ctx, 614, 598, 52, 6, 0.3); kirp(ctx, () => { ctx.beginPath(); ctx.rect(500, 380, 240, 217); }, tel);
    lyingBather(ctx, 712, 617, 236, t, { flip: true, pest: "#2f6a8a", skin: ME.skin, sac: ME.sac }); kirp(ctx, () => { ctx.beginPath(); ctx.rect(570, 556, 96, 40); }, tel);
    for (let j = 0; j < 5; j++) oval(ctx, `rgba(255,255,255,${0.75 - j * 0.07})`, 588 + j * 15 + Math.sin(t + j) * 3, 589 + (j % 2) * 4, 6 - (j % 3), 2.8);
    // peştemalle nalını uzatan hizmetkâr
    { const x = 872, y = 752, S = boy(y); bather(ctx, x, y, S, { t: t + 3, dir: -1, front: [0.15, -0.545], back: [-0.02, -0.535], frontPose: "open", backPose: "open", pest: "#2f6b55", pest2: "#f4e2b0", beard: "#7a5a3a", beardLen: 0.7, seed: 4, towel: true, skin: "#dcae88" }); havlular(ctx, x - S * 0.075, y - S * 0.545, S * 0.22); }
  }
  nalinCiz(ctx, 556, 756, 1.1); if (performance.now() - HAMAM.yuru > 150) nalinCiz(ctx, NALIN[0], NALIN[1], 1.1);
  // öndeki mermer sekide karşılıklı konuşan iki kişi: "sohbet edenlere kulak ver" bunları dinler
  bankCiz(ctx); if (dolu) { const sp = speaker(t, 3), [a, b, y] = BENK, s = boy(y); for (const [i, x, d, o] of [[0, a, 1, { pest: "#2f6b55", beard: "#8a8478", seed: 6, skin: "#d9a882" }], [1, b, -1, { pest: "#a8652a", pest2: "#f4e2b0", beard: "#3a2618", seed: 2, skin: "#cf9a70" }]]) { const on = sp === i, g = on ? Math.sin(t * 2.6) * 0.03 : 0; bather(ctx, x, y, s, { t: t + i * 2, dir: d, sit: true, towel: true, front: on ? [0.21, -0.44 + g] : [0.12, -0.27], back: [-0.1, -0.27], frontPose: "open", backPose: "rest", ...o }); } c.talk.push([HAMAM_TALK, [a, y - s * 0.82], [b, y - s * 0.82], 3]); }
  if (open) pus(ctx, t, yogun ? 0.46 : 0.26, 7, 13);
  // kubbenin gözlerinden inen ışık: gün ilerledikçe yerdeki yuvarlaklar sağa yürür
  if (gun) { const kay = (720 - m) / 420 * 190; for (const [i, y, g] of [[1, 610, 0.5], [2, 690, 1], [4, 560, 0.7], [5, 716, 1], [6, 640, 0.6], [9, 760, 0.9], [12, 742, 0.8]]) { const [x, y0] = GOZLER[i], X = Math.max(60, Math.min(1140, x + (x - 600) * 0.12 - kay)), r = (y - UF) / G0 * 0.22, a = (0.17 + 0.03 * Math.sin(t * 0.7 + i)) * g * c.day; M.huzme(ctx, [x - 8, x + 8, y0 + 4], [X - r, X + r, y], a, "255,246,214"); ctx.save(); ctx.translate(X, y); ctx.scale(1, 0.34); M.isik(ctx, 0, 0, r * 2.4, "255,248,222", 0.62 * g * c.day); ctx.restore(); } }
}, 0.75, true);
