// sehzadekitap.js (2.71): dershane (ders) ve kütüphane (kutuphane), 1200 × 800.
// Göz ve ufuk icmekan.js'teki gibidir (UF = 240); arka duvarda bir metre 104.5 birim. Dershane taş kemerli, kütüphanenin rafları tavana kadar.
import { addFlat, KEMER, SEAS, H as F, sky } from "./flat.js";
import * as M from "./mimari.js";
import { UF, mev } from "./icmekan.js";
import { kundekari, kalem, semadan, mangalKoy } from "./sehzadeoda.js";
import { yaziMasasi } from "./sehzadeanne.js";
import { bahceGor, defterler, TV } from "./sehzadeselam.js";
import { hooks } from "./state.js";
import { _t } from "./i18n.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800;
const golge = (c, x, y, a, b = a * 0.16, k = 0.34) => oval(c, `rgba(18,7,4,${k})`, x, y, a, b);
// yerler (yerdokun.js ve yeran.js buradan okur): dershanenin penceresi, levhası, küresi, kitap nişi; kütüphanenin mumu ve merdiveni
export const DPEN = [904, 1026, 226, 386], LEVHA = { x: 560, y: 178, w: 330, h: 84 }, KURE = [916, 396, 25], KNIS = [258, 316], KMUM = [716, 606], MERD = y => 905 + (548 - y) * 0.154;
const DP = c => { c.beginPath(); c.rect(DPEN[0], DPEN[2], DPEN[1] - DPEN[0], DPEN[3] - DPEN[2]); };
KEMER.ders = DP;

// ---------- yazma kitaplar: raflarda üst üste yatık durur; kiminin cildi, kiminin kâğıt kenarı görünür
const CILT = ["#7a1f2b", "#23503f", "#2c426e", "#7a5228", "#5a2a4a", "#8a3a24", "#3a2a24", "#1f4a5e"];
function yigin(c, x, w, taban, boy, s) {
  let y = taban;
  for (let i = 0; i < 12; i++) {
    const h = 5.6 + rs(s + i * 3) * 3.6; if (taban - y + h > boy) return; const en = w - rs(s + i * 7 + 2) * w * 0.2, a = x + (w - en) * rs(s + i * 5 + 1), r = CILT[Math.floor(rs(s * 3 + i * 11) * CILT.length)]; y -= h;
    kut(c, dusey(c, y, y + h, acik(r, 0.22), koyu(r, 0.32)), a, y, en, h - 0.5); kut(c, "rgba(255,240,210,.18)", a, y, en, 0.8);
    if (rs(s + i * 13 + 4) < 0.5) { kut(c, "#e9dab6", a + 1.6, y + h * 0.24, en - 2.6, h * 0.48); kut(c, "rgba(120,88,48,.42)", a + 1.6, y + h * 0.44, en - 2.6, h * 0.1); } else { kut(c, "#d0a650", a + en * 0.13, y, 1.4, h - 0.5); kut(c, "#d0a650", a + en * 0.84, y, 1.4, h - 0.5); oval(c, "#d0a650", a + en / 2, y + h * 0.46, h * 0.5, h * 0.2); }
  }
}
function tomarlar(c, x, y, s) {   // üç tomar, yanında silindir tomar kutusu
  for (const [dx, dy] of [[7, 7], [21, 7], [14, 18.4]]) { oval(c, "#a98d58", x + dx, y - dy + 0.8, 7, 7); oval(c, "#efdcae", x + dx, y - dy, 6.4, 6.4); oval(c, "#b89458", x + dx, y - dy, 3.8, 3.8); oval(c, "#5a3a20", x + dx, y - dy, 1.6, 1.6); }
  const r = CILT[Math.floor(rs(s) * 5)]; kut(c, yatay(c, x + 32, x + 44, acik(r, 0.24), koyu(r, 0.4)), x + 32, y - 31, 12, 31); for (const q of [3, 15, 27]) kut(c, "#d0a650", x + 31.4, y - 31 + q, 13.2, 2); oval(c, "#d0a650", x + 38, y - 31.4, 6.6, 2.4);
}
// raf dizisi: [x0, x1] arası, alt raf `alt`; kesim(x): üstteki kemerin o noktadaki yüksekliği
function raflar(c, x0, x1, ust, alt, adim, s, kesim) {
  kut(c, dusey(c, ust, alt, "#120804", "#2c170b"), x0, ust, x1 - x0, alt - ust);
  for (let y = alt, j = 0; y > ust + 14; y -= adim, j++) {
    let x = x0 + 5, i = 0;
    while (x < x1 - 26) { const q = s * 97 + j * 31 + i * 7.3, w = Math.min(x1 - 5 - x, 38 + rs(q) * 24), boy = Math.min(adim - 10, y - Math.max(kesim(x), kesim(x + w)) - 7); if (rs(q + 5) < 0.12 && w > 45 && boy > 32) tomarlar(c, x, y, q); else if (boy > 9) yigin(c, x, w, y, boy * (0.6 + rs(q + 9) * 0.4), q); x += w + 5 + rs(q + 3) * 7; i++; }
    kut(c, dusey(c, y - adim + 6, y - adim + 27, "rgba(8,3,1,.62)", "rgba(8,3,1,0)"), x0, y - adim + 6, x1 - x0, 21); kut(c, dusey(c, y, y + 6, "#a87848", "#4a2a14"), x0, y, x1 - x0, 6);
  }
}
const kesimi = (x0, x1, tepe, uz) => { const m = (x0 + x1) / 2, a = (x1 - x0) / 2; return x => tepe + (uz - tepe) * Math.pow(Math.min(1, Math.abs(x - m) / a), 1.7); };

// geçme rahle: oymalı iki tahta çapraz durur, üstünde açık yazma; (x, y) taban
export function acikRahle(c, x, y, s) {
  golge(c, x, y, s * 0.36, s * 0.05); const r = "#6b3a1e", T = y - s * 0.42;
  for (const q of [-1, 1]) { const w = s * 0.05, A = [x - q * s * 0.29, y], B = [x + q * s * 0.29, T]; cokgen(c, yatay(c, x - s * 0.3, x + s * 0.3, acik(r, q > 0 ? 0.24 : 0.02), koyu(r, q > 0 ? 0.16 : 0.42)), [[A[0] - w, A[1]], [A[0] + w, A[1]], [B[0] + w, B[1]], [B[0] - w, B[1]]], koyu(r, 0.55), s * 0.009); for (let i = 1; i < 6; i++) { const k = i / 6, X = A[0] + (B[0] - A[0]) * k, Y = A[1] + (B[1] - A[1]) * k; cokgen(c, i % 2 ? "#efe2c2" : "#d0a650", [[X, Y - s * 0.018], [X + s * 0.016, Y], [X, Y + s * 0.018], [X - s * 0.016, Y]]); } }
  cokgen(c, "#6a1a26", [[x - s * 0.37, T - s * 0.03], [x, T + s * 0.05], [x + s * 0.37, T - s * 0.03], [x + s * 0.37, T + s * 0.005], [x, T + s * 0.09], [x - s * 0.37, T + s * 0.005]], "#2a0a10", s * 0.008);
  for (const d of [-1, 1]) { const P = (a, b) => [x + d * a * s, T + b * s]; c.fillStyle = "#cbb488"; c.beginPath(); c.moveTo(...P(0, 0.065)); c.quadraticCurveTo(...P(0.17, -0.02), ...P(0.355, -0.03)); c.lineTo(...P(0.355, -0.045)); c.quadraticCurveTo(...P(0.17, -0.05), ...P(0, 0.045)); c.fill(); c.fillStyle = yatay(c, x, x + d * s * 0.35, "#d9c69a", [0.3, "#fbf1d8"], [1, "#f0e2bf"]); c.beginPath(); c.moveTo(...P(0, 0.048)); c.quadraticCurveTo(...P(0.17, -0.04), ...P(0.35, -0.045)); c.lineTo(...P(0.32, -0.15)); c.quadraticCurveTo(...P(0.16, -0.14), ...P(0, -0.075)); c.closePath(); c.fill(); c.strokeStyle = "rgba(110,76,40,.5)"; c.lineWidth = s * 0.006; c.stroke(); c.strokeStyle = "rgba(60,36,24,.62)"; c.lineWidth = s * 0.0085; for (let i = 0; i < 5; i++) { const k = i / 5; c.beginPath(); c.moveTo(...P(0.045, -0.055 + k * 0.1)); c.quadraticCurveTo(...P(0.17, -0.115 + k * 0.088), ...P(0.29 - (i % 2) * 0.05, -0.122 + k * 0.088)); c.stroke(); } }
  cizgi(c, "#a8323c", s * 0.012, [x, T - s * 0.07], [x + s * 0.01, T + s * 0.05], [x + s * 0.03, T + s * 0.13]);
}
// küre: pirinç çemberler içinde, döndükçe karaları gelip geçen dünya; (x, y) merkez, ayak alt'a iner. dön: 0–1
const KARA = [[-17, 15, -10, 30, -5, 36, 10, 37, 20, 32, 32, 31, 35, 25, 43, 12, 51, 12, 42, 0, 40, -10, 35, -20, 32, -28, 26, -34, 18, -34, 12, -18, 13, -5, 9, 4, -5, 5, -13, 9], [-9, 37, -9, 43, -1, 44, -4, 48, 3, 51, 8, 55, 10, 58, 6, 61, 15, 69, 28, 71, 40, 67, 60, 69, 80, 73, 105, 77, 140, 73, 170, 69, 178, 66, 162, 59, 155, 52, 142, 54, 135, 44, 128, 38, 121, 38, 121, 30, 115, 22, 108, 20, 106, 10, 102, 4, 100, 10, 95, 16, 88, 22, 80, 13, 77, 8, 73, 18, 66, 25, 57, 26, 55, 22, 45, 13, 43, 15, 35, 28, 35, 36, 27, 37, 26, 40, 23, 38, 19, 41, 13, 45, 18, 40, 15, 38, 9, 44, 3, 43, -1, 37], [-165, 65, -130, 70, -95, 70, -80, 62, -65, 58, -55, 52, -66, 44, -75, 38, -81, 27, -90, 30, -97, 26, -95, 18, -88, 16, -83, 9, -95, 16, -105, 20, -115, 30, -124, 40, -125, 48, -135, 58, -155, 58], [-78, 8, -62, 10, -50, 0, -35, -7, -39, -18, -48, -27, -58, -38, -68, -54, -74, -48, -71, -30, -70, -18, -81, -5], [-20, 70, -44, 60, -52, 66, -58, 76, -30, 83], [96, 5, 105, -6, 115, -8, 118, 5, 108, 2], [44, -15, 49, -14, 47, -25, 43, -23]];
export function kure(c, x, y, r, alt, don = 0) {
  kut(c, yatay(c, x - r * 0.12, x + r * 0.12, "#6a4418", [0.4, "#f0cf82"], [1, "#6a4418"]), x - r * 0.12, y + r, r * 0.24, alt - y - r); oval(c, "#5a3818", x, alt - 1, r * 0.72, r * 0.16); oval(c, "#c99a3e", x, alt - r * 0.12, r * 0.6, r * 0.14);
  const top = (q, w) => { const g = c.createRadialGradient(x - r * 0.36, y - r * 0.4, r * q, x, y, r); for (const [k, f] of w) g.addColorStop(k, f); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }, L0 = 28 * TAU / 360 - don * TAU, F0 = 0.36, S = Math.sin(F0), K = Math.cos(F0);
  top(0.1, [[0, "#9ccbd8"], [0.55, "#4584a2"], [1, "#1d425e"]]);
  const nok = (bo, en) => { const a = bo * TAU / 360 - L0, f = en * TAU / 360, X = Math.cos(f) * Math.sin(a), Y = K * Math.sin(f) - S * Math.cos(f) * Math.cos(a), Z = S * Math.sin(f) + K * Math.cos(f) * Math.cos(a), h = Z > 0 ? 1 : 1 / Math.max(0.02, Math.hypot(X, Y)); return [x + X * h * r, y - Y * h * r, Z]; };
  c.strokeStyle = "rgba(240,226,180,.34)"; c.lineWidth = Math.max(0.5, r * 0.018); for (let m = 0; m < 180; m += 30) { c.beginPath(); let v = 0; for (let e = -90; e <= 270; e += 10) { const q = nok(e > 90 ? m + 180 : m, e > 90 ? 180 - e : e); if (q[2] > 0) { v ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); v = 1; } else v = 0; } c.stroke(); }
  for (const P of KARA) { const N = []; let on = 0; for (let i = 0; i < P.length; i += 2) { const q = nok(P[i], P[i + 1]); if (q[2] > 0) on++; N.push(q); } if (on > 1) { cokgen(c, "#dcbb78", N, "#7a5a2a", Math.max(0.5, r * 0.022)); } }
  top(0.2, [[0, "rgba(255,255,240,.3)"], [0.6, "rgba(10,20,40,0)"], [1, "rgba(8,14,30,.6)"]]);
  c.strokeStyle = "#8a6222"; c.lineWidth = r * 0.17; c.beginPath(); c.arc(x, y, r * 1.12, -0.5 * Math.PI, 0.5 * Math.PI); c.stroke(); c.strokeStyle = "#f0cf82"; c.lineWidth = r * 0.08; c.stroke(); c.strokeStyle = "#c99a3e"; c.lineWidth = r * 0.1; c.beginPath(); c.ellipse(x, y, r * 1.2, r * 0.26, 0, 0, Math.PI); c.stroke();
}

// ============================================================ dershane
const YAZI = '"Cormorant Garamond", Georgia, serif', SOZ = () => _t("İlim kendin bilmektir");
export function levhaYazi(c, renk) { const { x, y, w } = LEVHA, s = SOZ(); c.font = `700 40px ${YAZI}`; const k = Math.min(1, (w - 66) / c.measureText(s).width); c.font = `700 ${40 * k}px ${YAZI}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = renk; c.fillText(s, x, y + 2); }
function levha(c) {   // yaldız çerçeveli ders levhası: koyu yeşil zeminde altın yazı, köşelerde rumi
  const { x, y, w, h } = LEVHA, X = x - w / 2, Y = y - h / 2; kut(c, "rgba(24,10,4,.34)", X - 6, Y - 4, w + 20, h + 22); kut(c, dusey(c, Y - 10, Y + h + 10, "#f4d98e", "#9a6c26"), X - 10, Y - 10, w + 20, h + 20); kut(c, "#6a4418", X - 5, Y - 5, w + 10, h + 10); kut(c, "#e8c674", X - 3, Y - 3, w + 6, h + 6); kut(c, dusey(c, Y, Y + h, "#12382c", "#1d5040"), X, Y, w, h); c.strokeStyle = "#d9b25a"; c.lineWidth = 1.4; c.strokeRect(X + 6, Y + 6, w - 12, h - 12);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = x + a * (w / 2 - 20), q = y + b * (h / 2 - 20); c.strokeStyle = "#d9b25a"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(p + a * 9, q - b * 14); c.quadraticCurveTo(p + a * 8, q + b * 8, p - a * 14, q + b * 9); c.stroke(); oval(c, "#d9b25a", p - a * 4, q - b * 3, 4.4, 3); oval(c, "#a8323c", p - a * 4, q - b * 3, 1.8, 1.4); }
  levhaYazi(c, "#f2d692");
}
function felekler(c, x, y) {   // tomar üstünde iç içe gök daireleri: ortada yer, çevresinde ay, güneş ve yıldızlar
  kut(c, "rgba(24,10,4,.3)", x - 42, y - 62, 96, 134); kut(c, dusey(c, y - 66, y + 66, "#f3e4bd", "#dcc592"), x - 47, y - 64, 94, 128); for (const d of [-1, 1]) { kut(c, dusey(c, y + d * 66 - 5, y + d * 66 + 5, "#a8703c", "#4e2a12"), x - 53, y + d * 66 - 4.4, 106, 8.8); for (const e of [-1, 1]) oval(c, "#d9b25a", x + e * 55, y + d * 66, 5, 6); }
  oval(c, "#24406e", x, y, 40, 40); for (const [r, f] of [[34, "#2f5a86"], [28, "#3a6a94"], [22, "#4a7aa0"], [16, "#6a96b4"], [10, "#a8c8d4"]]) { oval(c, f, x, y, r, r); c.strokeStyle = "#d9b25a"; c.lineWidth = 0.9; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); } oval(c, "#5a7a3a", x, y, 5, 5); oval(c, "#ffd764", x + 19 * Math.cos(-0.7), y + 19 * Math.sin(-0.7), 4.6, 4.6); oval(c, "#f4f0e0", x + 13 * Math.cos(2.5), y + 13 * Math.sin(2.5), 3, 3); for (const [r, a, f] of [[25, 1.2, "#e08a4a"], [31, 3.6, "#d8584a"], [37, 5.2, "#e8d8a0"]]) oval(c, f, x + r * Math.cos(a), y + r * Math.sin(a), 2.6, 2.6); for (let i = 0; i < 12; i++) oval(c, "#f2dc9a", x + 37.4 * Math.cos(i * 0.52 + 0.2), y + 37.4 * Math.sin(i * 0.52 + 0.2), 1, 1);
}
function hasir(g, e, q) {   // örme hasır döşeme; arada boyalı kuşaklar
  kut(g, "#a9834c", 0, 0, e, q); for (let j = 0; j * 8 < q; j++) { const z = j % 13 === 6 ? "#8a3a2c" : j % 13 === 7 ? "#3f5a4a" : null; for (let i = -1; i * 18 < e; i++) { const X = i * 18 + (j % 2) * 9, u = rs(i * 7 + j * 13); kut(g, z ? acik(z, u * 0.16) : u > 0.5 ? acik("#c4a062", (u - 0.5) * 0.4) : koyu("#c4a062", (0.5 - u) * 0.3), X, j * 8, 16.8, 6.9); } } kut(g, "rgba(60,30,10,.1)", 0, 0, e, q);
}
const TAS = "#cbb48c";
function dersSol(g, e, b) {   // sol duvar: iki göz yazma nişi
  M.tasDuvar(g, 0, 0, e, b, TAS, 30, 5, { derz: 0.24 }); for (const [x0, x1] of [[16, 80], [96, 160]]) { g.fillStyle = "#efe2c8"; M.kemerYol(g, x0 - 7, x1 + 7, b - 382, b - 338, b - 122); g.fill(); g.strokeStyle = "rgba(90,58,30,.5)"; g.lineWidth = 1.6; g.stroke(); kirp(g, () => M.kemerYol(g, x0, x1, b - 374, b - 334, b - 128), () => raflar(g, x0, x1, b - 376, b - 134, 50, x0, kesimi(x0, x1, b - 372, b - 334))); } kut(g, dusey(g, 0, 160, "rgba(30,14,6,.44)", "rgba(30,14,6,0)"), 0, 0, e, 160);
}
function dersSag(g, e, b) {   // sağ duvar: taş kemerli, demir kabaralı kapı
  M.tasDuvar(g, 0, 0, e, b, TAS, 30, 9, { derz: 0.24 }); const x0 = 52, x1 = 140, t = b - 236, u = b - 176; g.fillStyle = "#efe2c8"; M.kemerYol(g, x0 - 12, x1 + 12, t - 15, u - 4, b); g.fill(); g.strokeStyle = "rgba(90,58,30,.5)"; g.lineWidth = 1.6; g.stroke(); kirp(g, () => M.kemerYol(g, x0, x1, t, u, b), () => { M.tahta(g, x0, t, x1 - x0, b - t, "#6a4224", 15, { dik: 1, uzun: 1, toh: 3 }); for (const y of [b - 190, b - 118, b - 46]) { kut(g, "#33302e", x0, y, x1 - x0, 7); for (let x = x0 + 5; x < x1; x += 9.6) oval(g, "#8a8680", x, y + 3.4, 2, 2); } g.strokeStyle = "#33302e"; g.lineWidth = 3; g.beginPath(); g.arc(x0 + 14, b - 92, 7, 0, TAU); g.stroke(); }); kut(g, dusey(g, 0, 160, "rgba(30,14,6,.44)", "rgba(30,14,6,0)"), 0, 0, e, 160);
}
function dersDur(c, mv, gun) {
  M.odaIci(c, W, H, { x0: 130, x1: 1070, y0: -30, y1: 540, uf: UF, en: 172, boy: 545, yan: dersSol, yan2: dersSag, yen: 900, yboy: 420, yer: hasir, arka: () => {
    M.siva(c, 130, -30, 940, 570, "#e2d2ae", 2.8, 5); for (const d of [-1, 1]) { const x = 600 + d * 408, y = 74; oval(c, "#a8483a", x, y, 26, 26); oval(c, "#e2d2ae", x, y, 21, 21); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; oval(c, i % 2 ? "#1f4f78" : "#a8483a", x + Math.cos(a) * 13, y + Math.sin(a) * 13, 5.4, 3, a); } oval(c, "#d9b25a", x, y, 5, 5); }
    kirp(c, () => M.kemerYol(c, 156, 1044, 40, 214, 540), () => { M.tasDuvar(c, 130, 0, 940, 540, TAS, 31, 3, { derz: 0.24 }); kut(c, dusey(c, 30, 200, "rgba(34,16,6,.5)", "rgba(34,16,6,0)"), 130, 0, 940, 200); for (const [a, b] of [[156, 210], [1044, 990]]) kut(c, yatay(c, Math.min(a, b), Math.max(a, b), ...(a < b ? ["rgba(34,16,6,.34)", "rgba(34,16,6,0)"] : ["rgba(34,16,6,0)", "rgba(34,16,6,.34)"])), Math.min(a, b), 0, 54, 540); });
    M.kemerTas(c, 156, 1044, 40, 214, 27, 31, "#eadfc6", "#ae5a40"); for (const d of [-1, 1]) { const x = 600 + d * 457; kut(c, "#eadfc6", x - 17, 208, 34, 12); kut(c, "rgba(60,30,12,.4)", x - 17, 220, 34, 3); }
  } });
  // kitap nişi: taş söveli sivri kemer, dört raf
  { const [a, b, t, u, v] = [180, 336, 150, 218, 452]; c.fillStyle = "rgba(30,12,4,.3)"; M.kemerYol(c, a - 10, b + 20, t - 12, u, v + 14); c.fill(); c.fillStyle = "#efe4cc"; M.kemerYol(c, a - 14, b + 14, t - 18, u - 4, v + 12); c.fill(); c.strokeStyle = "#a88a5a"; c.lineWidth = 1.8; c.stroke(); M.kemerYol(c, a - 5, b + 5, t - 6, u - 2, v + 3); c.stroke(); kirp(c, () => M.kemerYol(c, a, b, t, u, v), () => raflar(c, a, b, t - 4, v - 8, 56, 4, kesimi(a, b, t, u))); kut(c, "#efe4cc", a - 20, v + 6, b - a + 40, 10); kut(c, "rgba(30,12,4,.34)", a - 18, v + 16, b - a + 36, 5); }
  levha(c); felekler(c, 802, 190);
  // duvardaki kancalarda talebelerin kitap keseleri
  for (const [i, r] of ["#7a1f2b", "#1f4a5e", "#8a6a2a", "#2f5a3a"].entries()) { const x = 398 + i * 108, y = 268; oval(c, "#3a2414", x, y, 4, 4); c.strokeStyle = "#d9b25a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 15, y + 34); c.quadraticCurveTo(x - 8, y + 6, x, y); c.quadraticCurveTo(x + 8, y + 6, x + 15, y + 34); c.stroke(); kut(c, "rgba(30,12,4,.26)", x - 17, y + 34, 42, 50); c.fillStyle = dusey(c, y + 30, y + 80, acik(r, 0.2), koyu(r, 0.2)); c.beginPath(); c.moveTo(x - 21, y + 32); c.lineTo(x + 21, y + 32); c.lineTo(x + 21, y + 74); c.quadraticCurveTo(x, y + 86, x - 21, y + 74); c.closePath(); c.fill(); c.fillStyle = koyu(r, 0.24); c.beginPath(); c.moveTo(x - 21, y + 32); c.lineTo(x + 21, y + 32); c.lineTo(x, y + 58); c.closePath(); c.fill(); c.strokeStyle = "#d9b25a"; c.lineWidth = 1.4; c.stroke(); oval(c, "#d9b25a", x, y + 58, 3, 3); }
  // pencere: taş söve, tepesinde renkli cam, altta demir parmaklık
  { const [a, b, u, v] = DPEN; c.fillStyle = "rgba(30,12,4,.3)"; M.kemerYol(c, a - 14, b + 26, 146, 212, v + 18); c.fill(); c.fillStyle = "#efe4cc"; M.kemerYol(c, a - 20, b + 20, 138, 208, v + 12); c.fill(); c.strokeStyle = "#a88a5a"; c.lineWidth = 1.8; c.stroke(); kirp(c, () => M.kemerYol(c, a, b, 154, 214, v), () => { kut(c, "#fff0c0", a, 150, b - a, 80); const X = (a + b) / 2; for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const z = Math.PI + (i + 0.5) / 9 * Math.PI, r = 18 + j * 17; oval(c, ["#c8372c", "#1f6f9c", "#2c8a5e", "#e0a52e"][(i + j) % 4], X + Math.cos(z) * r, 222 + Math.sin(z) * r, 3 + j * 1.6, 6.6, z + Math.PI / 2); } oval(c, "#c8372c", X, 219, 9, 9); }); kut(c, "#e4d6b8", a, 218, b - a, 9); kut(c, "rgba(60,30,12,.3)", a, 226, b - a, 2); c.globalCompositeOperation = "destination-out"; kut(c, "#000", a, u, b - a, v - u); c.globalCompositeOperation = "source-over"; for (let i = 1; i < 5; i++) kut(c, "#2a2628", a + i * (b - a) / 5 - 1.6, u, 3.2, v - u); for (let j = 1; j < 4; j++) { kut(c, "#2a2628", a, u + j * (v - u) / 4 - 1.6, b - a, 3.2); for (let i = 1; i < 5; i++) oval(c, "#4a4446", a + i * (b - a) / 5, u + j * (v - u) / 4, 3.6, 3.6); } kut(c, "rgba(30,14,10,.4)", a, u, 7, v - u); kut(c, "#f2e8d2", a - 24, v + 2, b - a + 48, 10); kut(c, "rgba(30,12,4,.34)", a - 22, v + 12, b - a + 44, 5); }
  // alçak dolap: üstünde küre, usturlap, kum saati
  kut(c, "rgba(24,10,4,.4)", 872, 440, 208, 98); M.tahta(c, 868, 440, 200, 98, "#6a3c20", 50, { dik: 1, toh: 7 }); for (let i = 0; i < 3; i++) kundekari(c, 876 + i * 63, 450, 58, 74, "#6b3a1e"); kut(c, dusey(c, 428, 442, "#a06a3e", "#5a3218"), 860, 430, 216, 11); kut(c, "rgba(255,226,170,.4)", 860, 430, 216, 1.6);
  { const x = 984, y = 398; kut(c, "#6a4418", x - 1.6, y + 22, 3.2, 10); oval(c, "#8a6222", x, 429, 13, 3); oval(c, "#6a4a18", x + 1.4, y + 1.4, 25, 25); oval(c, "#d9ac4e", x, y, 24, 24); oval(c, "#a87a2c", x, y, 18, 18); c.strokeStyle = "#ffe9a8"; c.lineWidth = 1.5; for (const [a, b, r] of [[0, 0, 14], [3, -3, 8], [-4, 3, 6]]) { c.beginPath(); c.arc(x + a, y + b, r, 0, TAU); c.stroke(); } cizgi(c, "#ffe9a8", 2, [x - 17, y + 9], [x + 17, y - 9]); oval(c, "#ffe9a8", x, y, 2.4, 2.4); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; cizgi(c, "#7a5418", 1, [x + Math.cos(a) * 19.4, y + Math.sin(a) * 19.4], [x + Math.cos(a) * 23, y + Math.sin(a) * 23]); } oval(c, "#d9ac4e", x, y - 27, 4.4, 4.4); oval(c, "#a87a2c", x, y - 27, 2, 2); }
  { const x = 1040, y = 429; for (const q of [0, -52]) kut(c, dusey(c, y + q - 5, y + q, "#a8703c", "#5a3018"), x - 17, y + q - 5, 34, 6); for (const d of [-1, 1]) kut(c, "#7a4826", x + d * 14 - 1.6, y - 52, 3.2, 48); c.fillStyle = "rgba(222,238,242,.8)"; c.beginPath(); c.moveTo(x - 11, y - 52); c.lineTo(x + 11, y - 52); c.quadraticCurveTo(x + 11, y - 34, x + 1.4, y - 29); c.quadraticCurveTo(x + 11, y - 24, x + 11, y - 5); c.lineTo(x - 11, y - 5); c.quadraticCurveTo(x - 11, y - 24, x - 1.4, y - 29); c.quadraticCurveTo(x - 11, y - 34, x - 11, y - 52); c.fill(); cokgen(c, "#d9a85a", [[x - 8.6, y - 42], [x + 8.6, y - 42], [x + 1, y - 30], [x - 1, y - 30]]); cokgen(c, "#d9a85a", [[x - 10, y - 5], [x + 10, y - 5], [x, y - 17]]); cizgi(c, "#d9a85a", 1.2, [x, y - 30], [x, y - 14]); }
  // duvar dibinde talebelerin minderi ve yastıkları
  for (let i = 0; i < 9; i++) M.yastik(c, 152 + i * 78, 484 + (i % 2) * 2, 75, 44, ["#8f2f36", "#1f4a5e", "#b4852c", "#2f6a4c"][(i * 3) % 4], i); cokgen(c, dusey(c, 528, 566, "#7a2430", "#a8323c"), [[152, 528], [852, 528], [872, 566], [118, 566]]); kut(c, dusey(c, 566, 582, "#8a2430", "#4e1018"), 118, 566, 754, 15); kut(c, "#d9b25a", 118, 566, 754, 2); kut(c, dusey(c, 581, 596, "rgba(20,8,4,.4)", "rgba(20,8,4,0)"), 118, 581, 754, 15);
  M.yerHali(c, 404, 862, 632, 812, "#23503f", UF, 360, 270, { vx: 600, kenar: 0.15, lac: "#8a2430" });
  // hocanın postu: ak koyun postu, kenarı kıvır kıvır
  golge(c, 772, 724, 122, 22, 0.3); for (const [q, f] of [[1, "#d6c8aa"], [0.93, "#ece2cc"]]) for (let i = 0; i < 74; i++) { const a = (i + rs(i) * 0.7) / 74 * TAU, k = q * (0.95 + rs(i * 3 + 1) * 0.1); oval(c, f, 770 + Math.cos(a) * 108 * k, 717 + Math.sin(a) * 22 * k, 7 + rs(i * 5) * 3, 5 + rs(i * 7) * 2); } oval(c, "#f2ead8", 770, 716, 104, 21); for (let i = 0; i < 90; i++) { const a = rs(i) * TAU, q = Math.sqrt(rs(i + 40)); c.strokeStyle = i % 3 ? "rgba(186,168,132,.42)" : "rgba(255,255,250,.8)"; c.lineWidth = 1.3; c.beginPath(); c.arc(770 + Math.cos(a) * 98 * q, 716 + Math.sin(a) * 19 * q, 3.4, 0.4 + a, 2.8 + a); c.stroke(); }
  // sağda alçak çekmece: hokka, kamış kalemler, rıhdan, kâğıtlar
  { const x = 958, y = 768; golge(c, x, y, 78, 10); kundekari(c, x - 68, y - 38, 136, 38, "#6b3a1e"); cokgen(c, dusey(c, y - 62, y - 38, "#8a5430", "#a06a40"), [[x - 58, y - 60], [x + 58, y - 60], [x + 72, y - 38], [x - 72, y - 38]], "#d9b25a", 1.4); cokgen(c, "#fbf2da", [[x - 34, y - 57], [x + 8, y - 57], [x + 10, y - 42], [x - 40, y - 42]], "#c9b48c", 0.8); for (let i = 0; i < 4; i++) cizgi(c, "rgba(60,36,24,.6)", 1, [x - 32 - i, y - 54 + i * 3.2], [x + 3 - (i % 2) * 9, y - 54 + i * 3.2]); c.fillStyle = yatay(c, x + 18, x + 42, "#dfe8ee", "#ffffff", "#9ab0c2"); c.beginPath(); c.moveTo(x + 20, y - 44); c.lineTo(x + 40, y - 44); c.lineTo(x + 38, y - 64); c.lineTo(x + 22, y - 64); c.fill(); kut(c, "#1f5a9c", x + 20.6, y - 56, 18.8, 5); oval(c, "#14100e", x + 30, y - 64, 8, 2.6); cizgi(c, "#a8763c", 2.4, [x + 32, y - 64], [x + 46, y - 96]); cizgi(c, "#7a4a24", 2.4, [x + 28, y - 64], [x + 24, y - 94]); oval(c, "#b9793e", x + 54, y - 46, 8, 5); kut(c, "#b9793e", x + 46, y - 56, 16, 10); oval(c, "#e8d8b0", x + 54, y - 56, 8, 3); }
  defterler(c, 900, 700, 1, 5, 1); defterler(c, 84, 716, 1.15, 6, 3);
  if (gun) for (const k of [0, 10, 20]) M.huzme(c, [908 + k, 1022 - k, 392], [650 + k * 2, 878 - k * 2, 800], 0.055); M.kenarGolge(c, W, H, 0.42);
}
const TALEBE = [[208, "#4a5a7a", "#e8dcc0", 1], [352, "#6a3a3a", "#efe3c8", 1], [636, "#3f6a4a", "#efe3c8", -1], [1006, "#7a5a3a", "#e8dcc0", -1]];
addFlat("ders", c => {
  const { ctx, t, m } = c, o = c.o, mv = mev(), gun = c.day > 0.45 && SEAS.over < 0.5 ? 1 : 0;
  ctx.save(); DP(ctx); ctx.clip(); sky(ctx, m, 860, 150, 200, 260, t); M.sabit(ctx, `dersdis|${mv}`, W, H, g => bahceGor(g, [DPEN], mv)); ctx.fillStyle = `rgba(255,246,222,${0.1 * c.day})`; ctx.fillRect(860, 200, 200, 200); ctx.restore();
  M.sabit(ctx, `dershane|${gun}|${SOZ()}`, W, H, g => dersDur(g, mv, gun)); kure(ctx, ...KURE, 430, (t * 0.004) % 1);
  // arka sırada talebeler, önlerinde küçük rahleler (kimvar.js: hocayla gelir giderler, cuma günü yoklar)
  if ((c.kv ? o.hoca && c.kv.talebe !== false : c.awake) && !o.quiet) for (const [i, [x, rb, ic, d]] of TALEBE.entries()) { F.seated(ctx, x, 606, 172, { robe: rb, inner: ic, trim: "#c9a24a", hat: i % 2 ? "takke" : "sarik", hatColor: "#efe8dc", skin: ["#d8a47c", "#c08a60", "#e4b892", "#b87c52"][i], brow: ["#2a1a10", "#1a120c", "#8a5a30", "#14100c"][i], t: t + x, pose: "read", dir: d * 0.5, seed: x, cushion: false }); acikRahle(ctx, x + d * 14, 634, 112); }
  if (o.hoca) F.seated(ctx, 770, 714, 238, { kim: "hoca", robe: (o.hoca && o.hoca.robe) || "#3b3a4a", inner: "#e8e0cc", trim: "#d8cfa8", rank: "alim", gozluk: 1, beard: "#e4ddd0", beardLen: 1.4, brow: "#cfc6b6", cap: false, t, talk: true, seed: 1, dir: -1, cushion: false });
  F.me(ctx, 480, 760, 214, t, { pose: "read", dir: 1, seed: 5.1, cushion: "#7a1f2b" }); acikRahle(ctx, 622, 776, 168);
  if (mv === "kis") { mangalKoy(ctx, 1096, 744, t); c.lamps.push([1096, 690, 110]); }
  if (c.day < 0.5) { semadan(ctx, 906, 732, 66); M.mum(ctx, 906, 666, 6.4, t); c.lamps.push([906, 660, 230]); }
}, 0.9, true);

// ============================================================ kütüphane
const GOZ = [[124, 396], [412, 788], [804, 1076]];
function kitapDur(c, gun, resim) {
  const yan = (toh, cam) => (g, e, b) => {
    M.tahta(g, 0, 0, e, b, "#6a3c20", 50, { dik: 1, uzun: 1, toh }); raflar(g, 8, cam ? 84 : e - 4, 20, b - 88, 52, toh, () => 22); for (const x of [8, 86, e - 4]) kut(g, yatay(g, x - 4, x + 4, "#8a5430", "#3a1e0e"), x - 4, 14, 8, b - 92); for (let i = 0; i < 2; i++) kundekari(g, 14 + i * 80, b - 78, 72, 66); kut(g, "#d9b25a", 0, 14, e, 2.4);
    // soldaki pencere: okuyanın ışığı buradan gelir
    if (cam) { const [p, q, t, u, v] = [100, 158, b - 372, b - 322, b - 108]; g.fillStyle = "#efe4cc"; M.kemerYol(g, p - 9, q + 9, t - 13, u - 4, v + 9); g.fill(); g.strokeStyle = "#a88a5a"; g.lineWidth = 1.6; g.stroke(); kirp(g, () => M.kemerYol(g, p, q, t, u, v), () => { kut(g, dusey(g, t, v, "#a9cfe0", "#dcecec", "#f8f0d2"), p, t, q - p, v - t); for (const [x, y, r] of [[p + 6, v - 34, 20], [p + 30, v - 24, 24], [q - 4, v - 40, 22]]) { oval(g, "#5f8a4c", x, y + 12, r, r * 1.2); oval(g, "#7ba45e", x - 4, y + 4, r * 0.6, r * 0.6); } for (let i = 1; i < 5; i++) kut(g, "#2a2628", p + i * (q - p) / 5 - 1, t, 2, v - t); for (let y = v - 26; y > t; y -= 27) kut(g, "#2a2628", p, y, q - p, 2); }); kut(g, "#f6ecd4", p - 14, v + 8, q - p + 28, 7); kut(g, "rgba(30,12,4,.4)", p - 12, v + 15, q - p + 24, 4); }
  };
  M.odaIci(c, W, H, { x0: 104, x1: 1096, y0: 22, y1: 540, uf: UF, en: 172, boy: 496, yan: yan(3, 1), yan2: yan(8), yen: 950, yboy: 420, tavan: TV, yer: (g, e, q) => { M.tahta(g, 0, 0, e, q, "#7a4a2a", 24, { dik: 1, toh: 6 }); kut(g, "rgba(40,18,8,.16)", 0, 0, e, q); }, arka: () => {
    M.tahta(c, 104, 22, 992, 518, "#6a3c20", 66, { dik: 1, uzun: 1, toh: 2 }); kalem(c, 104, 1096, 22, 24);
    for (const [g, [a, b]] of GOZ.entries()) {
      const yol = () => M.kemerYol(c, a, b, 58, 134, 452); kirp(c, yol, () => raflar(c, a, b, 54, 446, 54, g * 5 + 2, kesimi(a, b, 58, 134)));
      c.strokeStyle = "#2a1409"; c.lineWidth = 8; M.kemerYol(c, a - 1, b + 1, 57, 134, 453); c.stroke(); c.strokeStyle = "#8a5430"; c.lineWidth = 4.4; c.stroke(); c.strokeStyle = "#e0b85c"; c.lineWidth = 1.5; M.kemerYol(c, a - 5, b + 5, 52, 132, 453); c.stroke();
      for (const d of [-1, 1]) { const x = d < 0 ? a + 22 : b - 22; oval(c, "#d9b25a", x, 74, 11, 11); oval(c, "#7a2430", x, 74, 8.4, 8.4); for (let i = 0; i < 6; i++) oval(c, "#f2dc9a", x + Math.cos(i * 1.047) * 4.8, 74 + Math.sin(i * 1.047) * 4.8, 1.8, 1.8); }
      const n = g === 1 ? 5 : 4, w = (b - a) / n; for (let i = 0; i < n; i++) kundekari(c, a + i * w + 3, 466, w - 6, 62, "#7a4626"); }
    for (const x of [404, 796]) { kut(c, yatay(c, x - 7, x + 7, "#a87240", [0.4, "#7a4826"], [1, "#3a1e0e"]), x - 7, 60, 14, 476); for (const y of [60, 452]) { kut(c, "#d9b25a", x - 9, y, 18, 6); } }
    kut(c, dusey(c, 452, 464, "#a87240", "#4a2814"), 104, 453, 992, 9); kut(c, "#d9b25a", 104, 453, 992, 1.6); kut(c, "#2a1409", 104, 530, 992, 10); kut(c, dusey(c, 46, 90, "rgba(16,6,2,.5)", "rgba(16,6,2,0)"), 104, 46, 992, 44); } });
  // orta gözde boyalı dolap kapağı: her gece biraz değişen resim (minyatur.js)
  if (resim) { const [x, y, w, h] = [600, 246, 146, 117]; kut(c, "rgba(8,3,1,.55)", x - w / 2 - 14, y - h / 2 - 10, w + 36, h + 36); kundekari(c, x - w / 2 - 19, y - h / 2 - 18, w + 38, h + 36, "#6b3a1e"); kut(c, dusey(c, y - h / 2 - 8, y + h / 2 + 8, "#f4d98e", "#9a6c26"), x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16); kut(c, "#3a1a0c", x - w / 2 - 3, y - h / 2 - 3, w + 6, h + 6); c.save(); c.translate(x - w / 2, y - h / 2); c.scale(w / 300, h / 240); resim(c); c.restore(); }
  // merdiven: sağ gözün raflarına dayalı
  for (const [dx, q] of [[7, 1], [0, 0]]) { for (const d of [-26, 26]) cizgi(c, q ? "rgba(10,4,2,.42)" : "#4a2a12", q ? 11 : 10, [MERD(552) + d + dx, 552 + q * 3], [MERD(84) + d * 0.86 + dx, 84]); if (!q) for (const d of [-26, 26]) cizgi(c, "#a87240", 5, [MERD(552) + d - 1.6, 552], [MERD(84) + d * 0.86 - 1.6, 84]); } for (let i = 0; i < 9; i++) { const y = 508 - i * 48, x = MERD(y), k = 1 - 0.14 * (552 - y) / 468; cizgi(c, "rgba(10,4,2,.4)", 6, [x - 24 * k + 5, y + 4], [x + 24 * k + 5, y + 4]); cizgi(c, "#4a2a12", 6.6, [x - 26 * k, y], [x + 26 * k, y]); cizgi(c, "#b9824a", 3, [x - 26 * k, y - 1.4], [x + 26 * k, y - 1.4]); }
  M.yerHali(c, 286, 914, 590, 816, "#7a1f2b", UF, 520, 330, { vx: 600, kenar: 0.13, lac: "#1f3f6e" });
  // önde: yerdeki ciltler, içinde haritalar duran küp, sandık
  defterler(c, 196, 762, 1.35, 8, 2); defterler(c, 116, 742, 1.2, 5, 5); golge(c, 60, 700, 44, 8); for (const [dx, h, r] of [[-16, 74, "#efdcae"], [2, 92, "#e2cc98"], [18, 66, "#f3e4bd"]]) { c.save(); c.translate(60 + dx, 640); c.rotate(dx * 0.008); kut(c, yatay(c, -7, 7, acik(r, 0.2), koyu(r, 0.24)), -7, -h, 14, h + 14); oval(c, koyu(r, 0.3), 0, -h, 7, 3); oval(c, "#7a5a2a", 0, -h, 3, 1.4); c.restore(); } c.fillStyle = yatay(c, 22, 98, "#7a4320", [0.3, "#e0a468"], [1, "#54290f"]); c.beginPath(); c.moveTo(34, 634); c.lineTo(86, 634); c.bezierCurveTo(104, 660, 100, 690, 82, 700); c.lineTo(38, 700); c.bezierCurveTo(20, 690, 16, 660, 34, 634); c.fill(); oval(c, "#54290f", 60, 634, 27, 6); for (const y of [648, 682]) { c.strokeStyle = "rgba(60,26,8,.5)"; c.lineWidth = 2; c.beginPath(); c.ellipse(60, y, 37, 5, 0, 0.1, Math.PI - 0.1); c.stroke(); }
  if (gun) for (const k of [0, 14, 28]) M.huzme(c, [4, 34, 250 + k], [150 + k * 3, 470 - k * 3, 800], 0.075); M.kenarGolge(c, W, H, 0.46);
}
const kitapMasa = ctx => M.sabit(ctx, "kitapmasa", W, H, g => { g.save(); g.translate(600, 774); g.scale(1.42, 1.42); yaziMasasi(g, 0, 0); g.restore(); defterler(g, 468, 688, 0.95, 4, 6); semadan(g, KMUM[0], 676, 62); });
addFlat("kutuphane", c => {
  const { ctx, t } = c, R = hooks.duvarResmi, gun = c.day > 0.45 && SEAS.over < 0.5 ? 1 : 0; M.sabit(ctx, `kitaplik|${gun}|${R ? R() : -1}`, W, H, g => kitapDur(g, gun, R)); kure(ctx, 1118, 640, 44, 742, (t * 0.004) % 1);
  for (const x of [404, 796]) { M.kandil(ctx, x, 214, 25, t + x, 0); c.lamps.push([x, 214, c.day < 0.5 ? 240 : 130]); }
  if (c.awake && !c.o.quiet) { const v = t * 0.03; F.person(ctx, F.ping(v, 150, c.kv && c.kv.hoca ? 800 : 1040), 614, 238, { kim: "abdi", act: "carry", t, dir: F.pdir(v), amp: F.pamp(v), robe: "#5a3a22", skin: "#d6a684", hat: "sarik", kitap: ["#7a1f2b", "#2f5a4a", "#8a6a3a"], beard: "#f0ece4", beardLen: 1, gozluk: 1, seed: 2 }); }
  F.me(ctx, 600, 704, 222, t, { cushion: "#3a4a6e" }); kitapMasa(ctx); M.mum(ctx, ...KMUM, 6.4, t); c.lamps.push([KMUM[0], KMUM[1] - 4, c.day < 0.5 ? 300 : 120]);
}, 0.85, true);
