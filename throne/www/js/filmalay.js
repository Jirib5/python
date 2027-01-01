// filmalay.js (2.71): saltanatın alayları. Kılıç kuşanma (Eyüp yolu, türbenin içi), Cuma selamlığı, sefere çıkış.
// Her kare (c, w, h, t, g) ile çizilir; ölçü metredir (filmkit F): at 1.9 m, insan 1.8 m, yürüyüş saniyede bir metre kadar.
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, kirp, gok, selvi, agac, istanbul, tasDuvar, tasYer, almasik, kemerYol, kemerTas, minare, cini, ciniBordur, yaziKusak, siva, revzen, hali, kandil, mum, huzme } from "./mimari.js";
import { mvs, KIR, karsiKiyi, deniz, denizCanli, bayir, sirt, bulutlar } from "./acikart.js";
import { FW, FH, TAU, F, sahne, mevsimi, arasi, orta, yuru, atliYuru, kalabalik, halktan, elKaldir, pof, BOY, TAKIM } from "./filmkit.js";
import { tugCiz, sancakCiz } from "./cadirart.js";
import { cami, selatin } from "./cami.js";
import { ev } from "./evler.js";
import { person, birds } from "./life.js";
import { drawHand } from "./el.js";
import { deveCiz } from "./deve.js";
import { hasAt, siradan } from "./atcins.js";
import { padisahFigur } from "./sehzadeler.js";
import { kisi } from "./hareket.js";
import { PASHA_LOOK } from "./court.js";
import { tufek } from "./odalar.js";
import { k01, yumusak } from "./canli.js";
import { guvercin } from "./hayvanart.js";

// ---------- ortak zemin parçaları
// yandan geçen toprak yol: kenarı otlara karışır, üstünde teker izi, çakıl
function yandanYol(c, s, y0, y1, o = {}) {
  const [a, b] = KIR[s].toprak, kar = s === "kis", E = (y, q) => x => y + Math.sin(x * 0.013 + q) * 3.4 + Math.sin(x * 0.047 + q * 3) * 1.8 + Math.sin(x * 0.21 + q) * 0.8, u = E(y0, 1), d = E(y1, 4), yol = k => { c.beginPath(); for (let x = -10; x <= FW + 10; x += 10) c.lineTo(x, u(x) - k); for (let x = FW + 10; x >= -10; x -= 10) c.lineTo(x, d(x) + k); c.closePath(); };
  for (const [k, al] of [[9, 0.3], [4, 0.5], [0, 1]]) { c.globalAlpha = al; c.fillStyle = dusey(c, y0, y1, acik(a, 0.1), [0.4, a], [1, kat(a, b, 0.62)]); yol(k); c.fill(); } c.globalAlpha = 1;
  kirp(c, () => yol(0), () => {
    for (let i = 0; i < 6; i++) { const y = y0 + (y1 - y0) * (0.2 + i * 0.13), k = (y - F.vy) / 200; c.strokeStyle = i % 2 ? `rgba(255,244,214,.2)` : "rgba(70,44,24,.2)"; c.lineWidth = 4.5 * k; c.beginPath(); for (let x = -10; x <= FW + 10; x += 24) c.lineTo(x, y + Math.sin(x * 0.009 + i) * 3 + Math.sin(x * 0.05 + i * 2) * 1.2); c.stroke(); }
    for (let i = 0; i < 520; i++) { const v = rs(i * 3), y = y0 + v * (y1 - y0), k = (y - F.vy) / 200, x = rs(i * 7 + 1) * FW, r = k * (1.1 + rs(i * 5) * 3.2); if (i % 3) oval(c, i % 2 ? "rgba(255,246,222,.2)" : "rgba(72,46,26,.15)", x, y, r * 4.4, r * 0.8); else { oval(c, "rgba(40,24,12,.26)", x + r * 0.3, y + r * 0.35, r * 1.1, r * 0.55); oval(c, kar ? "#c6ced6" : [acik(a, 0.3), kat(a, b, 0.7), "#b9ad98"][i % 9 / 3 | 0], x, y, r, r * 0.62); } }
    kut(c, dusey(c, y0, y0 + 26, "rgba(60,40,20,.2)", "rgba(60,40,20,0)"), 0, y0 - 8, FW, 34);
  });
}
// çimen: seyrekten sıkıya, yakında iri; bos(x, y) doğruysa ot çıkmaz
function ot(c, s, y0, y1, n, o = {}) {
  const kar = s === "kis", R = kar ? ["rgba(120,118,96,.6)", "rgba(168,160,128,.5)"] : s === "bahar" ? ["rgba(62,104,44,.7)", "rgba(126,164,74,.7)", "rgba(88,132,58,.7)"] : s === "yaz" ? ["rgba(122,118,52,.7)", "rgba(196,180,104,.7)", "rgba(96,108,52,.7)"] : ["rgba(120,92,42,.7)", "rgba(178,142,72,.7)", "rgba(104,94,44,.7)"];
  for (let i = 0; i < n; i++) { const v = Math.pow(rs(i * 3 + 2), 0.8), y = y0 + v * (y1 - y0), x = rs(i * 7 + 5) * FW, k = (y - F.vy) / 1.65, h = k * (0.05 + rs(i * 5) * 0.11); if (kar && rs(i * 9) > 0.34 || o.bos && o.bos(x, y)) continue; c.strokeStyle = R[i % R.length]; c.lineWidth = Math.max(0.7, k * 0.009); c.beginPath(); for (const d of [-0.8, -0.3, 0.2, 0.7]) { c.moveTo(x + d * h * 0.3, y); c.quadraticCurveTo(x + d * h * 0.45, y - h * 0.6, x + d * h * 1, y - h * (1 - Math.abs(d) * 0.3)); } c.stroke(); }
  if (s === "bahar") for (let i = 0; i < (o.cicek ?? n * 0.09); i++) { const q = Math.floor(i / 7), v = Math.pow(rs(q * 11 + 4), 0.8), y = Math.min(y1, y0 + v * (y1 - y0) + (rs(i * 5) - 0.5) * 44 * (0.3 + v)), x = rs(q * 13 + 9) * FW + (rs(i * 3 + 1) - 0.5) * 150 * (0.4 + v), k = (y - F.vy) / 1.65; if (y < y0 + 4 || o.bos && o.bos(x, y)) continue; const r = k * 0.0125 * (0.8 + rs(i) * 0.6), Y = y - k * (0.05 + rs(i * 3) * 0.05); cizgi(c, "rgba(70,110,50,.8)", k * 0.007, [x, y], [x, Y]); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; oval(c, ["#d8433a", "#f4eee0", "#e8c04a", "#b85a9c"][q % 4], x + Math.cos(a) * r, Y + Math.sin(a) * r * 0.7, r * 0.75, r * 0.6); } oval(c, q % 4 ? "#d89a34" : "#2a1612", x, Y, r * 0.5, r * 0.4); }
}
// erguvan: çok gövdeli, dalları çiçek içinde (baharda); öbür mevsimlerde yuvarlak yapraklı küçük ağaç
function erguvan(c, x, y, h, s, toh = 1) {
  if (s !== "bahar") { agac(c, x, y, h * 0.9, mvs(s), toh); return; }
  oval(c, "rgba(24,14,10,.2)", x, y, h * 0.3, h * 0.03); const uc = []; for (const [a, l] of [[-0.62, 0.62], [-0.28, 0.78], [0.08, 0.84], [0.42, 0.72], [0.78, 0.56]]) { const X = x + a * h * 0.46, Y = y - l * h; c.strokeStyle = "#5a4034"; c.lineWidth = h * 0.035; c.beginPath(); c.moveTo(x + a * h * 0.05, y); c.bezierCurveTo(x + a * h * 0.1, y - h * 0.24, x + a * h * 0.3, y - h * 0.4, X, Y); c.stroke(); uc.push([X, Y]); for (const q of [-1, 1]) { c.lineWidth = h * 0.014; const Z = [X + q * h * 0.13, Y + h * 0.05]; c.beginPath(); c.moveTo(x + a * h * 0.3, y - l * h * 0.62); c.quadraticCurveTo(X + q * h * 0.02, Y + h * 0.16, ...Z); c.stroke(); uc.push(Z); } }
  const T = ["#8e2f6a", "#b8488c", "#d873ae", "#eda3cc"]; for (let k = 0; k < 4; k++) uc.forEach(([X, Y], i) => { for (let j = 0; j < 15; j++) { const a = rs(i * 31 + j * 7 + k * 101 + toh) * TAU, q = Math.sqrt(rs(i * 17 + j * 5 + k * 57 + toh)) * h * (0.15 - k * 0.014); oval(c, T[k], X + Math.cos(a) * q - k * h * 0.008, Y + Math.sin(a) * q * 0.8 - k * h * 0.012, h * (0.026 - k * 0.004) * (0.7 + rs(j + i) * 0.6), h * (0.02 - k * 0.003), a); } });
}
// uzak dağ sırası: dalgası uzun, tekrarı sezilmez; üç kat, uzaktaki açık
export function daglar(c, s, x0, x1, y, b, toh = 1) {
  const R = KIR[s], f = (k, q) => x => y - b * k * (0.5 + 0.26 * Math.sin(x * 0.0047 + q) + 0.17 * Math.sin(x * 0.0113 + q * 2.3) + 0.09 * Math.sin(x * 0.029 + q * 4.1) + 0.035 * Math.sin(x * 0.083 + q * 7)); [[1, toh, 0.34], [0.72, toh + 2.1, 0.2], [0.46, toh + 4.4, 0.06]].forEach(([k, q, a], i) => { const r = kat(R.uzak, R.orta, i * 0.3); sirt(c, f(k, q), x0, x1, y, dusey(c, y - b * k, y, acik(r, a), acik(r, a + 0.32))); });
}
// kavuklu mezar taşı
function mezarTasi(c, x, y, h, i, kar) {
  const T = ["#d8cfbc", "#c9bfa8", "#e2dac8"][i % 3]; c.save(); c.translate(x, y); c.rotate((rs(i * 7) - 0.5) * 0.16); oval(c, "rgba(24,20,14,.24)", h * 0.1, 0, h * 0.3, h * 0.05); c.fillStyle = yatay(c, -h * 0.13, h * 0.13, acik(T, 0.3), [0.6, T], [1, koyu(T, 0.3)]); c.beginPath(); c.moveTo(-h * 0.085, 0); c.lineTo(-h * 0.135, -h * 0.72); if (i % 4 === 1) { c.quadraticCurveTo(0, -h * 1.02, h * 0.135, -h * 0.72); } else c.lineTo(h * 0.135, -h * 0.72); c.lineTo(h * 0.085, 0); c.fill();
  if (i % 4 !== 1) { kut(c, koyu(T, 0.12), -h * 0.045, -h * 0.79, h * 0.09, h * 0.08); oval(c, yatay(c, -h * 0.13, h * 0.13, acik(T, 0.4), koyu(T, 0.2)), 0, -h * 0.87, h * 0.135, h * 0.095); oval(c, koyu(T, 0.1), 0, -h * 0.95, h * 0.07, h * 0.055); } if (h > 12) for (let k = 0; k < 4; k++) cizgi(c, "rgba(80,66,46,.45)", h * 0.018, [-h * 0.085, -h * (0.24 + k * 0.12)], [h * 0.085, -h * (0.26 + k * 0.12)]); if (kar) oval(c, "#fbfdfe", 0, -h * (i % 4 === 1 ? 0.86 : 0.98), h * 0.1, h * 0.035); c.restore();
}
// alayın adamları: önde çavuşlar, atın başında solaklar, arkada ağalar
const CAVUS = { robe: "#7a2a3a", trim: "#e0b85a", inner: "#efe3c8", sash: "#e8c050", hat: "mucevveze", rank: "aga", asa: true, asaR: "#d9dee4", beard: "#2a1a10", beardLen: 0.5, skin: "#d29a70" };
const SOLAK = { robe: "#b8342e", trim: "#e6c06a", inner: "#f0e6cc", sash: "#e8d8a0", hat: "bork", plume: "#f6f2e8", beard: null, biyik: "#2a1a10", skin: "#cf9468", sade: true };
export function padisahAlayi(c, t, x, y, m, v, d, o = {}) {
  const Y = y - m * 0.16, n = m * 0.965, X = q => x + d * q * m; const F0 = padisahFigur();
  // uzak sıra
  yuru(c, X(1.55), Y, n, v, t + 0.4, { ...SOLAK, dir: d, seed: 11, faz: 0.3 }); yuru(c, X(-1.75), Y, n, v, t, { ...SOLAK, dir: d, seed: 12, robe: "#2f5a7a", skin: "#dba67e", faz: 1.1 }); yuru(c, X(4.3), Y, n, v, t, { ...CAVUS, dir: d, seed: 13, robe: "#2f6248", faz: 0.8 });
  // arkadan gelen iki atlı: silahtar ve çuhadar
  atliYuru(c, X(-6.1), Y + m * 0.04, n, v, t + 1.3, { ...hasAt(3), dir: d, tack: TAKIM.aga, rider: { robe: "#3a4f86", trim: "#d8b050", inner: "#efe3c8", sash: "#a8323c", skin: "#c98f66", hat: "kulah", hatColor: "#c9a24a", beard: "#241610", beardLen: 0.4, seed: 5 } });
  atliYuru(c, X(-3.35), y + m * 0.02, m, v, t + 0.6, { ...hasAt(2), dir: d, tack: TAKIM.aga, rider: { robe: "#6a4a2c", trim: "#e0b85a", inner: "#efe3c8", sash: "#e8c050", skin: "#dba67e", hat: "kulah", hatColor: "#b8323c", beard: null, biyik: "#3a2416", kilic: 1, seed: 6 } });
  atliYuru(c, x, y, m, v, t, { ...hasAt(1), dir: d, tack: TAKIM.has, rider: { ...F0, gold: 1 } });
  // yakın sıra: atın başının önünde, sağrının gerisinde; hiçbiri padişahı kapatmaz
  yuru(c, X(3.35), y + m * 0.1, m * 1.02, v, t, { ...CAVUS, dir: d, seed: 21 }); yuru(c, X(1.98), y + m * 0.13, m * 1.03, v, t + 0.2, { ...SOLAK, dir: d, seed: 22, robe: "#2f6248", skin: "#b97e56", faz: 0.6 }); if (o.son !== false) yuru(c, X(-4.95), y + m * 0.13, m * 1.03, v, t, { ...SOLAK, dir: d, seed: 23, robe: "#8a4a22", faz: 1.7 });
}

// ============================================================ 1. kılıç kuşanma: alay Haliç kıyısından Eyüp'e
const TEPE = x => 452 - 168 * yumusak(k01((x - 430) / 560)) - 10 * Math.sin(x * 0.012 + 1) - 5 * Math.sin(x * 0.041);
function eyupDur(c, s) {
  const kar = s === "kis", mv = mvs(s); gok(c, FW, 350, mv, { bulut: 0 }); daglar(c, s, 0, FW, 344, 96, 2); karsiKiyi(c, s, 0, 760, 344, 64, { toh: 5, cami: [[0.32, 1.1], [0.7, 0.75]] });
  deniz(c, s, 0, 820, 343, 470, { b: 2.6, n: 620 }); for (const [x, y, w] of [[150, 344, 260], [430, 344, 240]]) kut(c, dusey(c, y, y + 34, `rgba(${KIR[s].pus},.42)`, `rgba(${KIR[s].pus},0)`), x - w / 2, y, w, 34);
  // Eyüp sırtı: çınarlar, selviler, mezar taşları, evler, ortada cami
  bayir(c, s, TEPE, 430, FW + 4, 486, { parsel: 0, cali: 34 }); for (let i = 0; i < 16; i++) { const x = 640 + rs(i * 5) * 560, y = TEPE(x) + 3; (i % 3 ? selvi : agac)(c, x, y, i % 3 ? 54 + rs(i) * 34 : 46, mv, i); }
  for (let i = 0; i < 9; i++) { const x = 598 + i * 27 + rs(i) * 8, y = TEPE(x) + 46 + rs(i * 3) * 10; ev(c, x, y, 34 + rs(i * 7) * 8, 31 + rs(i * 5) * 8, { toh: i * 5 + 2, kar }); }
  minare(c, 868, TEPE(868) + 14, 17, 205, { kar }); cami(c, 962, TEPE(962) + 18, 168, { kar }); for (const [x, h] of [[846, 92], [884, 78], [1058, 98], [1082, 82], [1106, 104], [1152, 88]]) selvi(c, x, TEPE(x) + 28, h, mv, x);
  for (let i = 0; i < 58; i++) { const v = rs(i * 3), x = 800 + rs(i * 7) * 400, y = TEPE(x) + 40 + v * (430 - TEPE(x)); if (y > 452) continue; mezarTasi(c, x, y, 13 + v * 15, i, kar); if (i % 9 === 4) selvi(c, x + 12, y + 2, 64 + v * 34, mv, i); }
  for (const [x, y, h] of [[560, 456, 88], [742, 446, 96], [1144, 456, 118]]) erguvan(c, x, y, h, s, x);
  // yolun gerisi: alçak ot bankı
  const [ca, cb] = KIR[s].cayir; c.fillStyle = dusey(c, 452, 500, ca, cb); c.beginPath(); c.moveTo(-5, 510); for (let x = -5; x <= FW + 5; x += 15) c.lineTo(x, 461 + Math.sin(x * 0.011) * 5 + Math.sin(x * 0.037) * 2); c.lineTo(FW + 5, 510); c.fill(); ot(c, s, 462, 492, 260, { cicek: 40 });
  kut(c, dusey(c, 560, FH, ca, koyu(cb, 0.28)), 0, 560, FW, FH - 560); yandanYol(c, s, 482, 612); ot(c, s, 606, 830, 1500);
  for (const [x, y, r] of [[92, 706, 26], [130, 716, 15], [930, 690, 20], [1010, 760, 34], [420, 764, 18]]) { oval(c, "rgba(24,16,10,.28)", x + r * 0.2, y + r * 0.3, r * 1.3, r * 0.4); oval(c, dusey(c, y - r, y + r * 0.6, "#c8bda6", "#7d7260"), x, y, r * 1.15, r * 0.72); oval(c, kar ? "#fafcfd" : "rgba(255,250,230,.35)", x - r * 0.2, y - r * 0.38, r * 0.7, r * 0.24); }
}
const EYUP_HALK = [[26, 474], [74, 470], [128, 476], [188, 471], [236, 477], [330, 470], [378, 476], [432, 472], [486, 477], [596, 471], [640, 476], [700, 471], [752, 477], [838, 471], [884, 476], [938, 472], [1004, 477], [1058, 471], [1112, 476], [1166, 472]].map(([x, y], i) => [x, y, (y - 330) / 1.65, i * 5 + (i % 3)]);
export function kilicYol(c, w, h, t, g) {
  const s = mevsimi(g), v = 1.06, m = 112, x = 205 + v * m * t, dik = w < h * 1.1;
  sahne(c, w, h, { x: dik ? orta(x, 600, 0.12) + 24 : 600, y: 366, ust: 0.44 }, "eyup" + s, c => eyupDur(c, s), c => {
    if (s !== "kis") bulutlar(c, t * 6, FW, 60, 4, 0.9); denizCanli(c, t, 0, 560, 350, 452, { b: 2.6, n: 22 }); birds(c, 300 + t * 9, 196, 6, 10, t);
    kalabalik(c, EYUP_HALK.map(([x, y, k, i], j) => { const el = j % 3 === 1, kadin = [3, 6, 9].includes(i % 12); return [x, y, k, i, { dir: x < 560 ? 1 : -1, ...(el && !kadin ? { can: 1, armTo: elKaldir(t, j), expr: "mutlu" } : j % 4 === 2 ? { act: "talk" } : {}) }]; }), t);
    padisahAlayi(c, t, x, 522, m, v, 1);
    if (s === "bahar") for (let i = 0; i < 26; i++) { const u = (t * (0.07 + rs(i) * 0.06) + rs(i + 40)) % 1; c.save(); c.translate(((rs(i + 7) + u * 0.16 + Math.sin(t + i) * 0.006) % 1) * FW, 250 + u * 330); c.rotate(t * 1.4 + i); c.fillStyle = ["#d873ae", "#eda3cc", "#b8488c"][i % 3]; c.beginPath(); c.ellipse(0, 0, 4.4, 2.4, 0, 0, TAU); c.fill(); c.restore(); }
  });
}

// ============================================================ 2. kılıç kuşanma: türbenin içi, şeyh kılıcı uzatır
const KU = 300, km = y => (y - KU) / 1.65;   // göz hizası, y'de bir metrenin boyu
function samdan(c, x, y, h) { oval(c, "rgba(16,8,6,.36)", x + h * 0.05, y, h * 0.24, h * 0.05); const g = (a, r) => yatay(c, x - a, x + a, koyu(r, 0.2), [0.3, acik(r, 0.55)], [0.6, r], [1, koyu(r, 0.5)]), R = "#c08a3a"; c.fillStyle = g(h * 0.2, R); c.beginPath(); c.moveTo(x - h * 0.2, y); c.quadraticCurveTo(x - h * 0.17, y - h * 0.16, x - h * 0.05, y - h * 0.22); c.lineTo(x - h * 0.05, y - h * 0.4); c.quadraticCurveTo(x - h * 0.13, y - h * 0.44, x - h * 0.13, y - h * 0.5); c.lineTo(x + h * 0.13, y - h * 0.5); c.quadraticCurveTo(x + h * 0.13, y - h * 0.44, x + h * 0.05, y - h * 0.4); c.lineTo(x + h * 0.05, y - h * 0.22); c.quadraticCurveTo(x + h * 0.17, y - h * 0.16, x + h * 0.2, y); c.closePath(); c.fill(); for (const v of [0.06, 0.24, 0.4]) kut(c, "rgba(60,30,8,.4)", x - h * (v < 0.1 ? 0.185 : 0.055), y - h * v, h * (v < 0.1 ? 0.37 : 0.11), h * 0.012); kut(c, yatay(c, x - h * 0.075, x + h * 0.075, "#d8c49a", [0.35, "#fbf2da"], [1, "#b89c6c"]), x - h * 0.075, y - h, h * 0.15, h * 0.51); oval(c, "#fff4d8", x, y - h, h * 0.075, h * 0.018); return [x, y - h]; }
function kusanDur(c, s) {
  const mv = mvs(s), D = 566; siva(c, 0, 0, FW, 170, "#e6d6b6", 5, 3);
  for (let i = -1; i < 6; i++) { const x = 60 + i * 236; c.fillStyle = "#a8483a"; kemerYol(c, x - 92, x + 92, -78, 34, 130); c.lineWidth = 7; c.strokeStyle = "#a8483a"; c.stroke(); c.lineWidth = 2; c.strokeStyle = "#e8c27a"; c.stroke(); revzen(c, x - 32, 12, 64, 88, i + 5); } yaziKusak(c, 0, 122, FW, 44, "#173a6a", "#f0d68a", "mulk");
  cini(c, 0, 170, FW, D - 170, 46, 0, 4); for (const x of [96, 384, 600, 816, 1104]) { kut(c, "#e8dfca", x - 10, 170, 20, D - 170); kut(c, "rgba(60,40,30,.24)", x + 8, 170, 3, D - 170); } ciniBordur(c, 0, D - 34, FW, 34);
  for (const x of [172, 892]) { const w = 136; kut(c, "#e6dcc6", x - 26, 212, w + 52, D - 212 - 34); c.fillStyle = "#d8ccb0"; c.fillRect(x - 14, 226, w + 28, 292); kirp(c, () => { c.beginPath(); c.rect(x, 240, w, 268); }, () => { kut(c, dusey(c, 240, 508, ...(s === "kis" ? ["#9fb0c0", "#e6ebef"] : s === "guz" ? ["#93abbc", "#f0d6a8"] : ["#86b6d2", "#e4ecda"])), x, 240, w, 268); for (let i = 0; i < 5; i++) selvi(c, x + 14 + i * 28, 520, 120 + rs(i + x) * 90, mv, i + x); kut(c, "rgba(255,250,230,.16)", x, 240, w, 268); }); c.strokeStyle = "#3a3436"; c.lineWidth = 5; c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(x + w * i / 4, 240); c.lineTo(x + w * i / 4, 508); } for (let i = 1; i < 8; i++) { c.moveTo(x, 240 + i * 33.5); c.lineTo(x + w, 240 + i * 33.5); } c.stroke(); kut(c, "rgba(30,16,12,.3)", x, 240, 12, 268); }
  // döşeme: taş, üstünde kırmızı halı; yanlarda hasır
  tasYer(c, FW, D, FH, KU, "#b9a888", { vx: 600, sira: 4, en: 210 }); c.save(); { const P = (X, y) => 600 + X * km(y); const y0 = 584, y1 = 806; cokgen(c, "rgba(24,8,6,.35)", [[P(-2.5, y0) - 6, y0 - 2], [P(2.5, y0) + 6, y0 - 2], [P(2.5, y1) + 14, y1], [P(-2.5, y1) - 14, y1]]); } c.restore();
  haliSer(c, -2.45, 2.45, 586, 812, "#8a2430");
  // sanduka: yeşil atlas puşide, sırmalı yazı kuşağı, başında sarık
  const y = 604, k = km(y), L = 2.44 * k, x0 = 600 - L / 2, H = 1.12 * k; oval(c, "rgba(16,6,6,.42)", 606, y + 2, L * 0.55, 15); c.fillStyle = dusey(c, y - H, y, "#2f7a58", [0.4, "#1f6044"], [1, "#0f3a28"]); c.beginPath(); c.moveTo(x0 - 8, y); c.lineTo(x0 + 6, y - H * 0.76); c.lineTo(x0 + 34, y - H); c.lineTo(x0 + L - 34, y - H * 0.94); c.lineTo(x0 + L - 6, y - H * 0.72); c.lineTo(x0 + L + 8, y); c.quadraticCurveTo(600, y + 7, x0 - 8, y); c.fill(); c.fillStyle = "rgba(255,255,230,.14)"; c.beginPath(); c.moveTo(x0 + 6, y - H * 0.76); c.lineTo(x0 + 34, y - H); c.lineTo(x0 + L - 34, y - H * 0.94); c.lineTo(x0 + L - 6, y - H * 0.72); c.closePath(); c.fill();
  for (let i = 0; i < 22; i++) { const X = x0 + 6 + (L - 12) * (i + 0.5) / 22; cizgi(c, i % 2 ? "rgba(8,30,20,.3)" : "rgba(180,226,190,.13)", 5, [X, y - H * 0.7], [X + (rs(i) - 0.5) * 8, y - 3]); } yaziKusak(c, x0 - 1, y - H * 0.6, L + 2, H * 0.27, "#14402e", "#f0d68a", "besmele"); for (const v of [0.12, 0.7]) kut(c, "#d8ac48", x0 - (v < 0.5 ? 5 : 0), y - H * v, L + (v < 0.5 ? 10 : 0), 3.4); for (let i = 0; i < 40; i++) cizgi(c, "#e0b85a", 2, [x0 - 6 + i * (L + 12) / 39, y - H * 0.02], [x0 - 6 + i * (L + 12) / 39, y + 5]);
  const uc = [samdan(c, x0 - 62, y + 8, 236), samdan(c, x0 + L + 62, y + 8, 236)];
  kut(c, dusey(c, 0, 210, "rgba(30,12,10,.36)", "rgba(30,12,10,0)"), 0, 0, FW, 210); kut(c, dusey(c, D, D + 60, "rgba(24,8,8,.4)", "rgba(24,8,8,0)"), 0, D, FW, 60); for (const [x, a] of [[240, 1], [960, -1]]) for (let i = 0; i < 4; i++) huzme(c, [x - 60 + i * 8, x + 60 - i * 8, 250], [x + a * 130 - 90 + i * 12, x + a * 130 + 90 - i * 12, 800], 0.045); return uc;
}
// yere serili halı: X metre aralığı, y uzak ve yakın kenar (filmin iç mekânlarında göz hizası 300)
function haliSer(c, X0, X1, y0, y1, r, o = {}) { const P = (X, y) => 600 + X * km(y), en = (X1 - X0) * 60, D = (y0 - KU) / (y1 - KU), n = Math.round((y1 - y0) * 1.2), boy = en * 0.62, Z = y => 1 / (y - KU), z0 = Z(y1), z1 = Z(y0), cv = document.createElement("canvas"), q = 3; cv.width = en * q; cv.height = boy * q; const g = cv.getContext("2d"); g.scale(q, q); hali(g, 0, 0, en, boy, r, o); for (let i = 0; i < n; i++) { const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n, va = (z1 - Z(a)) / (z1 - z0), vb = (z1 - Z(b)) / (z1 - z0); c.drawImage(cv, 0, va * cv.height, cv.width, Math.max(1, (vb - va) * cv.height), P(X0, (a + b) / 2), a, (X1 - X0) * km((a + b) / 2), b - a + 0.7); } }
// kılıç: (x, y) kının ağzı · L kının boyu (kın d yönüne uzar) · cek: namlunun kından çıkan boyu
function kilicKin(c, x, y, L, d, a, cek) {
  c.save(); c.translate(x, y); c.scale(d, 1); c.rotate(a); c.lineJoin = c.lineCap = "round"; const Y = u => -L * 0.085 * u * u, e = L * 0.026;
  if (cek > 0.5) { c.fillStyle = dusey(c, -e, e, "#f6fafd", [0.45, "#aebbc8"], [0.5, "#e8eff5"], [1, "#7c8b9a"]); c.beginPath(); c.moveTo(-cek, -e * 0.82); c.lineTo(3, -e * 0.82); c.lineTo(3, e * 0.86); c.lineTo(-cek, e * 0.86); c.closePath(); c.fill(); cizgi(c, "rgba(255,255,255,.9)", e * 0.16, [-cek, -e * 0.44], [2, -e * 0.44]); cizgi(c, "rgba(214,172,72,.9)", e * 0.2, [-cek + 2, e * 0.1], [Math.min(-1, -cek + L * 0.16), e * 0.1]); }
  c.fillStyle = dusey(c, -L * 0.1, e * 1.2, "#5a2430", [0.7, "#3a1018"], [1, "#1c070c"]); c.beginPath(); c.moveTo(0, -e); for (let i = 0; i <= 14; i++) { const u = i / 14; c.lineTo(u * L, Y(u) - e * (1 - 0.35 * u)); } c.quadraticCurveTo(L * 1.025, Y(1), L, Y(1) + e * 0.62); for (let i = 14; i >= 0; i--) { const u = i / 14; c.lineTo(u * L, Y(u) + e * (1.05 - 0.4 * u)); } c.closePath(); c.fill(); c.strokeStyle = "rgba(255,226,190,.28)"; c.lineWidth = e * 0.24; c.beginPath(); for (let i = 1; i < 14; i++) c.lineTo(i / 14 * L, Y(i / 14) - e * 0.45); c.stroke();
  const al = dusey(c, -e * 2, e * 1.6, "#fff0b8", [0.4, "#e0b04a"], [1, "#8a5e1c"]); for (const [u, w] of [[0, 0.075], [0.24, 0.05], [0.56, 0.05], [0.9, 0.11]]) { c.save(); c.translate(u * L, Y(u)); c.rotate(-u * 0.17); c.fillStyle = al; c.fillRect(0, -e * 1.25, w * L, e * 2.55); c.fillStyle = "#b8242e"; c.beginPath(); c.arc(w * L / 2, 0, e * 0.42, 0, TAU); c.fill(); if (u === 0.24 || u === 0.56) { c.strokeStyle = "#d8a840"; c.lineWidth = e * 0.34; c.beginPath(); c.arc(w * L / 2, -e * 1.9, e * 0.62, 0, TAU); c.stroke(); } c.restore(); }
  // kabza: balçak, sarılı tutamak, öne kıvrık tepelik
  c.translate(-cek, 0); c.fillStyle = al; c.beginPath(); c.moveTo(1, -e * 3.4); c.quadraticCurveTo(-e * 1.3, -e * 3.6, -e * 1.2, -e * 2.2); c.lineTo(-e * 1.2, e * 2.2); c.quadraticCurveTo(-e * 1.3, e * 3.6, 1, e * 3.4); c.quadraticCurveTo(e * 0.7, 0, 1, -e * 3.4); c.fill(); c.strokeStyle = "#2a1410"; c.lineWidth = e * 1.75; c.beginPath(); c.moveTo(-e * 1.4, 0); c.quadraticCurveTo(-L * 0.11, -e * 0.2, -L * 0.155, e * 0.9); c.stroke(); c.strokeStyle = "rgba(220,176,84,.85)"; c.lineWidth = e * 0.22; for (let i = 0; i < 5; i++) { const X = -e * 2.1 - i * L * 0.024; c.beginPath(); c.moveTo(X, -e * 0.85); c.lineTo(X - e * 0.4, e * 0.85); c.stroke(); } c.fillStyle = al; c.beginPath(); c.ellipse(-L * 0.168, e * 1.3, e * 1.1, e * 0.95, -0.6, 0, TAU); c.fill(); c.restore();
}
export function kilicKusan(c, w, h, t, g) {
  const s = mevsimi(g), dik = w < h * 1.1, z = orta(1, dik || w > h * 1.75 ? 1.1 : 1.22, arasi(t, 0.2, 4.2)), zEn = dik || w > h * 1.75 ? 1.1 : 1.22;
  sahne(c, w, h, { x: 618, y: 404, ust: 0.44, yt: 110, z, zEn }, "kusan" + s, c => kusanDur(c, s), (c, uc) => {
    for (const [x, y] of uc) mum(c, x, y, 13, t); for (const x of [508, 600, 692]) kandil(c, x, 206, 17, t + x, -10);
    // geride bir derviş ile çuhadar
    person(c, 150, 652, BOY * km(652), { robe: "#3f5a4a", trim: "#7a8a64", inner: "#e6dcc4", hat: "sikke", hatColor: "#a8844e", sash: "#8a7a5a", beard: "#3a2414", beardLen: 0.6, skin: "#c98f66", dir: 1, t, seed: 3, armTo: [0.035, -0.5], backTo: [-0.03, -0.495], act: "stand", yav: "ku1" });
    person(c, 1062, 652, BOY * km(652), { robe: "#3a4f86", trim: "#d8b050", inner: "#efe3c8", hat: "kulah", hatColor: "#b8323c", sash: "#a8323c", beard: null, biyik: "#241610", skin: "#dba67e", dir: -1, t: t + 2, seed: 8, armTo: [0.035, -0.5], backTo: [-0.03, -0.495], act: "stand", yav: "ku2" });
    const S = 438, Y = 706, xs = 438, xp = 806, el = arasi(t, 0.3, 1.15), ck = (0.055 * arasi(t, 1.45, 1.62) + 0.075 * arasi(t, 1.62, 2.3)) * S, sal = Math.sin(t * 1.1) * 1.4, L = 200, mx = 676, my = Y - S * 0.556 + sal;
    const DV = { ...kisi(PASHA_LOOK("dervis"), "dervis"), robe: "#5c4a3a", hat: "sikke", hatColor: "#b8925a", destar: "#f0e9d8" }, P0 = padisahFigur(), E1 = [xs + 0.112 * S + 8, my + 9], E2 = [xs + 0.37 * S, my + 8], kb = [mx + ck + 17, my + 1], bos = [xp - 0.16 * S, Y - S * 0.44], eh = [orta(bos[0], kb[0], el), orta(bos[1], kb[1], el) - Math.sin(el * Math.PI) * 16];
    person(c, xs, Y, S, { ...DV, dir: 1, t, act: "stand", kal: 1, sade: true, armTo: [(E2[0] - xs) / S, (E2[1] - Y) / S], backTo: [(E1[0] - xs) / S, (E1[1] - Y) / S], expr: "sakin", look: 0.5 });
    person(c, xp, Y, S * 1.01, { ...P0, dir: -1, t: t + 1, act: "stand", kal: 1, armTo: [(xp - eh[0]) / S, (eh[1] - Y) / S], backTo: [-0.1, -0.49], expr: "gururlu", look: 0.5 });
    kilicKin(c, mx, my, L, -1, 0, ck);
    for (const [X, q] of [[E1[0], 0], [E2[0], 1]]) { c.fillStyle = q ? DV.skin : koyu(DV.skin, 0.12); c.strokeStyle = koyu(DV.skin, 0.4); c.lineWidth = 1.1; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(X - 9 + i * 6.4, my + 6.5 - (i === 0 || i === 3 ? 0 : 1), 3.1, 5, 0, 0, TAU); c.fill(); c.stroke(); } }
    if (el > 0.86) drawHand(c, eh[0] + 3, eh[1] + 9, -Math.PI / 2 - 0.16, S * 0.1, "fist", { skin: P0.skin, side: -1 });
    const p = (t - 1.72) / 0.62; if (p > 0 && p < 1) { const X = mx + ck * (1 - p); c.save(); c.globalCompositeOperation = "lighter"; isik(c, X, my - 2, 40, "255,250,226", 0.9 * Math.sin(p * Math.PI)); c.restore(); }
    const q = t - 2.36; if (q > 0 && q < 1.3) { const a = Math.exp(-q * 2.6), X = mx + ck * 0.3, r = 40 * (0.7 + a * 0.5); c.save(); c.globalCompositeOperation = "lighter"; isik(c, X, my - 3, 62, "255,238,186", 0.6 * a); c.fillStyle = `rgba(255,252,236,${a})`; c.translate(X, my - 3); for (const [u, k] of [[0, 1], [Math.PI / 2, 0.72], [Math.PI / 4, 0.4], [-Math.PI / 4, 0.4]]) { c.save(); c.rotate(u + q * 0.25); c.beginPath(); c.moveTo(-r * k, 0); c.quadraticCurveTo(0, -1.4, r * k, 0); c.quadraticCurveTo(0, 1.4, -r * k, 0); c.fill(); c.restore(); } c.restore(); }
    c.save(); c.globalCompositeOperation = "lighter"; isik(c, 600, 330, 620, "255,190,110", 0.1 + 0.012 * Math.sin(t * 7)); c.restore();
  });
}

// ============================================================ 3. Cuma selamlığı: caminin önündeki meydan, uzanan kâğıtlar
function camiDur(c, s) {
  const kar = s === "kis", mv = mvs(s); gok(c, FW, 352, mv, { bulut: 0 }); daglar(c, s, 700, FW, 350, 40, 5); istanbul(c, FW, 352, 60, kat(KIR[s].uzak, "#7d8292", 0.2), { toh: 9, cami: [[0.9, 0.9]] });
  c.fillStyle = dusey(c, 344, 360, KIR[s].cayir[0], KIR[s].cayir[1]); c.fillRect(0, 348, FW, 12); selatin(c, 372, 356, 330, { kar }); for (const [x, h] of [[150, 120], [176, 96], [560, 124], [590, 100], [622, 132], [664, 92]]) selvi(c, x, 372, h, mv, x);
  kut(c, kar ? "#dfe5ea" : s === "guz" ? "#b9a37e" : "#c0ac84", 0, 351, FW, 80); { const [a, b] = KIR[s].cayir; c.fillStyle = dusey(c, 352, 430, a, b); c.fillRect(0, 351, FW, 82); }
  // sağda evler, solda çınar; önlerinde dış avlu duvarı ve kapısı
  for (const [x, w, h, k, r] of [[842, 74, 78, 3, 0], [908, 84, 92, 8, 1], [984, 92, 100, 12, 0], [1068, 104, 112, 6, 1], [1160, 110, 118, 17, 0]]) ev(c, x, 404, w, h, { toh: k, tip: [1, 0, 3, 2, 1][k % 5], kar }); agac(c, 772, 412, 190, mv, 3); agac(c, 48, 424, 224, mv, 7);
  const D0 = 372, D1 = 430; tasDuvar(c, 92, D0, 624, D1 - D0, "#d8caa8", 14, 3); kut(c, kar ? "#f6f9fb" : "#8d8577", 86, D0 - 7, 636, 8); kut(c, "rgba(50,34,22,.28)", 92, D0 + 1, 624, 4); for (let i = 0; i < 9; i++) { const x = 122 + i * 68; if (i === 4) continue; kut(c, "#bfb08e", x - 3, D0 + 12, 32, 38); kut(c, "#4a4438", x, D0 + 15, 26, 32); c.strokeStyle = "#2a2626"; c.lineWidth = 1.6; c.beginPath(); for (const q of [6.5, 13, 19.5]) { c.moveTo(x + q, D0 + 15); c.lineTo(x + q, D0 + 47); } for (const q of [8, 16, 24]) { c.moveTo(x, D0 + 15 + q); c.lineTo(x + 26, D0 + 15 + q); } c.stroke(); }
  { const x = 407; kut(c, yatay(c, x - 44, x + 44, "#efe4c8", [0.5, "#dccda8"], [1, "#b8a680"]), x - 42, D0 - 38, 84, 96); kut(c, kar ? "#f6f9fb" : "#857d70", x - 48, D0 - 44, 96, 8); c.fillStyle = "#2e2018"; kemerYol(c, x - 23, x + 23, D0 - 20, D0 + 8, D1); c.fill(); kemerTas(c, x - 23, x + 23, D0 - 20, D0 + 8, 7, 11, "#efe4cc", "#a8584a"); kut(c, "#1f4a78", x - 26, D0 - 34, 52, 9); kut(c, dusey(c, D0 - 6, D1, "rgba(206,180,130,.0)", "rgba(206,180,130,.5)"), x - 20, D0 + 4, 40, D1 - D0 - 4); }
  tasYer(c, FW, 428, FH, F.vy, kar ? "#d5dbe0" : s === "guz" ? "#bba888" : "#c4b28e", { vx: 600, sira: 13, en: 150 }); if (kar) for (let i = 0; i < 60; i++) { const y = 440 + Math.pow(rs(i), 1.4) * 360, k = (y - F.vy) / 200; oval(c, "rgba(255,255,255,.55)", rs(i * 7) * FW, y, 60 * k, 7 * k); }
  if (s === "guz") for (let i = 0; i < 90; i++) { const y = 440 + Math.pow(rs(i * 3), 1.3) * 350, k = (y - F.vy) / 200; oval(c, ["#b8702c", "#8a5a24", "#d0963a"][i % 3], rs(i * 7) * FW, y, 6 * k, 2.6 * k, rs(i) * 3); }
  kut(c, dusey(c, 428, 452, "rgba(60,40,24,.24)", "rgba(60,40,24,0)"), 0, 428, FW, 24);
}
const kagitCiz = (c, x, y, k, a) => { c.save(); c.translate(x, y); c.rotate(a); kut(c, "rgba(60,30,14,.2)", -k * 0.09, -k * 0.27, k * 0.2, k * 0.28); kut(c, dusey(c, -k * 0.28, 0, "#fdf6e2", "#e9d9b4"), -k * 0.1, -k * 0.28, k * 0.2, k * 0.28); c.strokeStyle = "rgba(60,36,20,.62)"; c.lineWidth = k * 0.012; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(-k * 0.07, -k * (0.23 - i * 0.045)); c.lineTo(k * (i === 3 ? 0.01 : 0.07), -k * (0.232 - i * 0.045)); } c.stroke(); kut(c, "rgba(120,80,40,.3)", -k * 0.1, -k * 0.142, k * 0.2, k * 0.008); oval(c, "#a8242e", k * 0.045, -k * 0.045, k * 0.018); c.restore(); };
const CUMA_HALK = [[40, 476], [96, 471], [150, 478], [214, 472], [268, 477], [322, 471], [384, 478], [440, 472], [498, 477], [556, 471], [612, 478], [668, 472], [724, 477], [784, 471], [842, 478], [898, 472], [958, 477], [1018, 471], [1078, 478], [1140, 472]];
export function cumaAlayi(c, w, h, t, g) {
  const s = mevsimi(g), v = 0.98, m = 112, x = 1010 - v * m * t, dik = w < h * 1.1;
  sahne(c, w, h, { x: dik ? x - 30 : 600, y: 366, ust: 0.44, yt: 108 }, "cuma" + s, c => camiDur(c, s), c => {
    if (s !== "kis") bulutlar(c, t * 6 + 60, FW, 70, 4, 0.9); for (let i = 0; i < 7; i++) { const a = t * 0.55 + i * 0.9, X = 372 + Math.cos(a) * (170 + i * 14), Y = 150 + Math.sin(a * 1.3 + i) * 34; c.strokeStyle = "#4a4e5a"; c.lineWidth = 1.7; const k = Math.sin(t * 9 + i * 2) * 4; c.beginPath(); c.moveTo(X - 7, Y - k); c.quadraticCurveTo(X - 3, Y - 2, X, Y); c.quadraticCurveTo(X + 3, Y - 2, X + 7, Y - k); c.stroke(); }
    CUMA_HALK.forEach(([X, y], j) => { const k = (y - F.vy) / 1.65, S = k * BOY * (0.94 + rs(j * 3) * 0.1), i = j * 7 + 1, dir = X > x + 40 ? 1 : X < x - 40 ? -1 : (j % 2 ? 1 : -1), yon = -dir, kagit = j % 3 !== 2, u = 0.5 + 0.5 * Math.sin(t * 2.1 + j * 1.7), A = [0.2, -0.95 - u * 0.09];
      person(c, X, y, S, halktan(i, t, { dir: yon * -1 === 1 ? 1 : -1, ...(kagit ? { armTo: A, expr: "dusunceli" } : { act: "talk", yav: "ch" + j }) })); if (kagit) { const d = yon * -1 === 1 ? 1 : -1; kagitCiz(c, X + d * A[0] * S, y + A[1] * S - S * 0.015, S * 0.62, d * (0.1 + (u - 0.5) * 0.24)); } });
    padisahAlayi(c, t, x, 522, m, v, -1);
    for (const [X, y, i] of GUV) { const k = (y - F.vy) / 165, kac = i === 2 ? t - 2.7 : i === 5 ? t - 4.1 : -1; if (kac > 0) { if (kac < 2.4) guvercin(c, X + kac * 190 * (i === 2 ? 1 : -1), y - kac * 120 - kac * kac * 60, k, t * 1.5, { uc: 1, dir: i === 2 ? 1 : -1, renk: i % 2 ? "gok" : "beyaz" }); } else guvercin(c, X, y, k, t + i * 1.7, { dir: i % 2 ? 1 : -1, renk: i === 4 ? "beyaz" : "gok" }); }
  });
}
const GUV = [[212, 640, 1], [262, 668, 2], [428, 622, 3], [706, 690, 4], [772, 652, 5], [960, 634, 6], [598, 724, 7]];

// ============================================================ 4. sefere çıkış: surların önünde tuğlar dikilir, ordu kapıdan akar
function burc(c, x, y, w, h, tek, kar) { almasik(c, x - w / 2, y - h, w, h, "#d2c4a2", 5.4, x); kut(c, yatay(c, x - w / 2, x + w / 2, "rgba(255,246,220,.24)", [0.45, "rgba(60,36,20,0)"], [1, "rgba(50,28,16,.42)"]), x - w / 2, y - h, w, h); if (tek > 1) for (const [a, b] of [[-0.26, 0.72], [0.26, 0.72], [0, 0.46]]) { c.fillStyle = "#3a2c26"; kemerYol(c, x + a * w - 4, x + a * w + 4, y - h * b - 12, y - h * b - 7, y - h * b + 2); c.fill(); } mazgal(c, x - w / 2 - 1, y - h, w + 2, kar); }
function mazgal(c, x, y, w, kar) { const n = Math.max(3, Math.round(w / 13)), e = w / n; for (let i = 0; i < n; i++) { const X = x + i * e + e * 0.18; kut(c, "#cbbd9a", X, y - 8, e * 0.64, 9); kut(c, "rgba(50,28,16,.26)", X + e * 0.46, y - 8, e * 0.18, 9); if (kar) kut(c, "#f8fbfc", X - 0.6, y - 9.6, e * 0.64 + 1.2, 2.4); } }
function surDur(c, s) {
  const kar = s === "kis", mv = mvs(s), [ca, cb] = KIR[s].cayir; gok(c, FW, 350, mv, { bulut: 0 }); istanbul(c, FW, 262, 104, kat(KIR[s].uzak, "#7d8292", 0.24), { toh: 14, cami: [[0.16, 1], [0.44, 1.2]] }); kut(c, dusey(c, 170, 262, `rgba(${KIR[s].pus},0)`, `rgba(${KIR[s].pus},.55)`), 0, 170, FW, 92);
  for (let i = 0; i < 22; i++) { const x = 20 + i * 56 + rs(i) * 20; if (i % 4 === 2) selvi(c, x, 262, 60 + rs(i) * 22, mv, i); else ev(c, x, 262, 40 + rs(i * 3) * 12, 36 + rs(i * 5) * 10, { toh: i * 3 + 1, kar }); } selatin(c, 246, 254, 214, { kar, minare: 2 }); cami(c, 964, 256, 168, { kar });
  // iç sur ile kuleleri, önünde alçak dış sur, hendek
  almasik(c, 0, 240, FW, 108, "#cfc09d", 5.4, 2); kut(c, dusey(c, 240, 348, "rgba(255,246,220,.14)", "rgba(50,28,16,.2)"), 0, 240, FW, 108); mazgal(c, 0, 240, FW, kar); for (const x of [96, 400, 1130]) burc(c, x, 348, 92, 168, 2, kar); for (const x of [686, 866]) burc(c, x, 348, 78, 158, 2, kar);
  almasik(c, 0, 284, 716, 68, "#c4b490", 5.4, 7); almasik(c, 836, 284, FW - 836, 68, "#c4b490", 5.4, 8); mazgal(c, 0, 284, 716, kar); mazgal(c, 836, 284, FW - 836, kar); kut(c, dusey(c, 284, 352, "rgba(50,28,16,.02)", "rgba(50,28,16,.26)"), 0, 284, FW, 68); for (const x of [236, 560, 992]) burc(c, x, 353, 48, 86, 1, kar);
  { const x = 776; almasik(c, x - 60, 236, 120, 116, "#d6c8a6", 5.4, 5); mazgal(c, x - 62, 236, 124, kar); c.fillStyle = "#e4dac0"; kemerYol(c, x - 36, x + 36, 262, 300, 354); c.fill(); kemerTas(c, x - 28, x + 28, 270, 302, 8, 13, "#efe4cc", "#a8483a"); c.fillStyle = dusey(c, 268, 354, "#1c1210", "#4a3626"); kemerYol(c, x - 28, x + 28, 270, 302, 356); c.fill(); kut(c, "#e8dfc8", x - 26, 246, 52, 12); kut(c, "#1f4a78", x - 24, 248, 48, 8); }
  for (const [x, y, h] of [[34, 354, 30], [168, 356, 24], [330, 355, 32], [492, 356, 26], [620, 354, 22], [930, 356, 26], [1066, 355, 34], [1180, 356, 28]]) oval(c, kar ? "#e6edf1" : kat("#5f7a44", "#86924c", rs(x)), x, y, h * 1.2, h * 0.34);
  c.fillStyle = dusey(c, 350, FH, ca, [0.35, kat(ca, cb, 0.6)], [1, koyu(cb, 0.3)]); c.fillRect(0, 350, FW, FH);
  // kapıdan çıkıp sola kıvrılan yol
  const [ta, tb] = KIR[s].toprak, U = [], D = []; for (let i = 0; i <= 60; i++) { const u = i / 60, y = 352 + Math.pow(u, 1.7) * 118, k = (y - F.vy) / 1.65, mx = 776 - 940 * Math.pow(u, 1.35) + Math.sin(u * 9) * 5, e = (3.2 + u * 2.6) * k * (1 + u * 1.6); U.push([mx - e * 0.4, y - k * 0.5 * u]); D.push([mx + e * 1.5, y + k * 0.9 * u]); } for (const [q, a] of [[5, 0.35], [0, 1]]) { c.globalAlpha = a; cokgen(c, dusey(c, 350, 480, acik(ta, 0.1), kat(ta, tb, 0.4)), [...U.map(p => [p[0] - q, p[1] - q * 0.4]), ...D.reverse().map(p => [p[0] + q, p[1] + q * 0.4])]); D.reverse(); } c.globalAlpha = 1;
  yandanYol(c, s, 466, 640); ot(c, s, 392, 462, 300, { cicek: 30, bos: (x, y) => y < 440 && x > 300 }); ot(c, s, 636, 830, 1300); for (const [x, y, r] of [[250, 726, 24], [288, 738, 14], [980, 706, 22], [700, 772, 30]]) { oval(c, "rgba(24,16,10,.28)", x + r * 0.2, y + r * 0.3, r * 1.3, r * 0.4); oval(c, dusey(c, y - r, y + r * 0.6, "#c8bda6", "#7d7260"), x, y, r * 1.15, r * 0.72); oval(c, kar ? "#fafcfd" : "rgba(255,250,230,.35)", x - r * 0.2, y - r * 0.38, r * 0.7, r * 0.24); }
}
const TUGCU = [{ robe: "#2f5a7a", hat: "bork", skin: "#d29a70", biyik: "#2a1a10" }, { robe: "#8a2430", hat: "bork", skin: "#b97e56", biyik: "#1a100c" }, { robe: "#2f6248", hat: "bork", skin: "#dfac86", biyik: "#5a3a20" }, { robe: "#8a4a22", hat: "bork", skin: "#c98f66", biyik: "#241610" }];
// tuğ dikilir: adam direği elleriyle iter, dibe doğru yürüdükçe direk doğrulur
function tugDik(c, x, y, m, t, i) {
  const an = 0.3 + i * 0.6, u = k01((t - an) / 0.75), k = yumusak(u), th = (1 - k) * 0.8, S = BOY * m, G = TUGCU[i], d1 = orta(1.72, 1.24, k), d2 = d1 - 0.3, el = d => [x - Math.sin(th) * d * m, y - Math.cos(th) * d * m], A = el(d1), B = el(d2), px = (A[0] + B[0]) / 2 - 0.29 * m, L = q => [(q[0] - px) / S, (q[1] - y) / S], yur = u > 0.02 && u < 0.98, sal = u >= 1 ? Math.sin((t - an - 0.75) * 9) * Math.exp(-(t - an - 0.75) * 3) * 0.02 : 0;
  oval(c, "rgba(20,10,8,.3)", x, y, m * 0.16, m * 0.035); c.save(); c.translate(x, y); c.rotate(-th + sal); tugCiz(c, 0, 0, m * 3.02, t + i, { al: i % 2 === 0 }); c.restore();
  const O = { ...G, sash: "#e8c050", inner: "#efe3c8", beard: null, dir: 1, seed: i + 31, sade: true, kal: 1, armTo: L(B), backTo: L(A), t }; person(c, px, y, S, yur ? { ...O, act: "walk", t: (t - an) * 1.5, amp: 0.9, armTo: [Math.min(0.168, L(B)[0]), L(B)[1]] } : { ...O, act: "stand" });
  for (const [q, z] of [[A, 0], [B, 1]]) drawHand(c, q[0] - m * 0.01, q[1] + m * 0.02, -0.5 + th * 0.4, S * 0.1, "fist", { skin: z ? G.skin : koyu(G.skin, 0.1), side: 1 });
}
// yürüyen tüfekçi: tüfek omzunda; davulcu: iri davul önünde, tokmak vuruşta iner
function yuruyenAsker(c, x, y, m, v, t, i, d) {
  const S = BOY * 0.98 * m, R = ["#2f5a7a", "#8a2430", "#2f6248", "#8a4a22", "#5a3a6a", "#3f6a72"][i % 6], sk = ["#d29a70", "#b97e56", "#dfac86", "#c98f66"][i % 4]; yuru(c, x, y, m, v, t, { b: 0.98, robe: R, trim: "#d8b050", sash: "#e8c050", inner: "#efe3c8", hat: "bork", skin: sk, beard: null, biyik: ["#2a1a10", "#5a3a20", "#8a8078"][i % 3], dir: d, seed: i + 40, sade: true, faz: (i % 2) * 0.24 + rs(i) * 0.1, armTo: [0.06, -0.47] });
  c.save(); c.translate(x, y - Math.abs(Math.sin((t * 1.4 + i) * 6.5)) * S * 0.006); c.scale(d, 1); tufek(c, 0.07 * S, -0.45 * S, -0.2 * S, -1.16 * S, S * 0.0125); drawHand(c, 0.062 * S, -0.47 * S, 0.3, S * 0.1, "fist", { skin: sk, side: 1 }); c.restore();
}
function davulcu(c, x, y, m, v, t, i, d, vur) {
  const S = BOY * m, sk = ["#d29a70", "#b97e56"][i % 2], el = [0.2, -0.62 - 0.12 * (1 - vur)]; yuru(c, x, y, m, v, t, { robe: i % 2 ? "#a8323c" : "#b8862e", trim: "#f0d68a", sash: "#2f5a7a", inner: "#efe3c8", hat: "sarik", hatColor: "#a8323c", skin: sk, beard: i % 2 ? "#2a1a10" : null, biyik: i % 2 ? "" : "#3a2414", beardLen: 0.4, dir: d, seed: i + 60, faz: i * 0.3, armTo: [0.16, el[1]], backTo: [0.25, -0.64] });
  c.save(); c.translate(x, y); c.scale(d, 1); const X = 0.2 * S, Y = -0.46 * S, r = 0.165 * S; cizgi(c, "#4a2a18", S * 0.018, [-0.06 * S, -0.78 * S], [X - r * 0.5, Y - r * 0.8]); oval(c, "#7a1f2b", X + S * 0.02, Y, r * 1.05, r * 1.08); oval(c, "#c9a24a", X, Y, r * 1.03, r * 1.06); c.fillStyle = "#f0e4c6"; c.beginPath(); c.arc(X, Y, r * 0.94, 0, TAU); c.fill(); const g = c.createRadialGradient(X - r * 0.3, Y - r * 0.3, 0, X, Y, r); g.addColorStop(0, "rgba(255,255,255,.4)"); g.addColorStop(1, "rgba(120,80,40,.3)"); c.fillStyle = g; c.fill();
  const hx = 0.16 * S, hy = el[1] * S, tx = X + r * 0.05, ty = orta(Y - r * 1.5, Y - r * 0.1, vur); cizgi(c, "#5a3418", S * 0.024, [hx, hy], [tx, ty]); oval(c, "#8a5a30", tx, ty, S * 0.034, S * 0.03); drawHand(c, hx, hy, 0.6, S * 0.1, "fist", { skin: sk, side: 1 }); c.restore();
}
const VURUS = t => { const u = ((t - 0.1) % 0.9 + 0.9) % 0.9; return u < 0.16 ? 1 - u / 0.16 : u > 0.72 ? yumusak((u - 0.72) / 0.18) : 0; };
export function seferAlayi(c, w, h, t, g) {
  const s = mevsimi(g), dik = w < h * 1.1; sahne(c, w, h, { x: dik ? orta(500, 610, arasi(t, 0.2, 3.4)) : 600, y: 366, ust: 0.44, yt: 108 }, "sefer" + s, c => surDur(c, s), c => {
    if (s !== "kis") bulutlar(c, t * 6 + 20, FW, 50, 4, 0.9); birds(c, 480 - t * 12, 150, 5, 9, t);
    for (const [x, h2, r, i] of [[96, 60, "#a8242e", 0], [400, 60, "#1f6a48", 1], [686, 56, "#a8242e", 2], [866, 56, "#a8242e", 3]]) sancakCiz(c, x, 348 - (i > 1 ? 158 : 168), h2, t + i, r, { dir: -1 });
    // uzakta: kapıdan çıkan kol (yaya, atlı, deve) yolla birlikte kıvrılıp yaklaşır
    for (let i = 26; i >= 0; i--) { const u = 0.03 + (i + t * 0.62) / 27 * 0.66; if (u > 0.74) continue; const y = 353 + Math.pow(u, 1.7) * 112, k = (y - F.vy) / 1.65, x = 776 - 940 * Math.pow(u, 1.35) + 12; if (i % 9 === 4) deveCiz(c, x, y, k * 2.1, t + i, { walk: 1, dir: -1, load: 1 + i % 2 }); else if (i % 5 === 2) atliYuru(c, x, y, k, 1, t + i * 0.7, { ...siradan(i), dir: -1, tack: TAKIM.sade, rider: { robe: ["#5a3a26", "#3f5a78", "#6a2a34"][i % 3], hat: "migfer", head: "sipahi", skin: "#c98f66", beard: "#2a1a10", beardLen: 0.3, lance: 1, seed: i } }); else person(c, x, y, Math.min(48, k * 1.78), { robe: ["#2f5a7a", "#8a2430", "#2f6248"][i % 3], hat: "bork", act: "walk", dir: -1, t: t + (i % 2) * 0.24, seed: i % 6, beard: null }); }
    // orta sıra: önde mehter, ardında tüfekçiler
    const v = 1.12, m = 72, y = 449, x0 = 300 + v * m * t, V = VURUS(t); for (let i = 12; i >= 0; i--) yuruyenAsker(c, x0 - 330 - i * 84, y - 9, m * 0.96, v * 1.04, t, i + 3, 1); for (let i = 0; i < 12; i++) yuruyenAsker(c, x0 - 372 - i * 84, y, m, v, t, i, 1);
    for (const [q, i] of [[0, 0], [-86, 1], [-172, 2]]) davulcu(c, x0 + 40 + q, y + (i % 2) * 8, m * 1.02, v, t, i, 1, V); for (const [q, i] of [[150, 0], [226, 1], [302, 2]]) zurnaci(c, x0 + q, y + (i % 2) * 7, m, v, t, i);
    [318, 506, 694, 882].forEach((x, i) => tugDik(c, x, 548 - (i % 2) * 8, 112, t, i));
    for (let i = 0; i < 10; i++) { const a = (t * 0.5 + i / 10) % 1; pof(c, x0 - 700 + i * 128 - a * 30, 470 - a * 14, 18 + a * 30, 0.16 * (1 - a), s === "kis" ? "250,252,254" : "214,186,142"); }
  });
}
// zurna ile boru üfleyen: iki el sazda, ağzı bakır
function zurnaci(c, x, y, m, v, t, i) {
  const S = BOY * m, sk = ["#c98f66", "#dfac86", "#b97e56"][i % 3], boru = i === 2, uc = boru ? [0.62, -0.98] : [0.33, -0.7]; yuru(c, x, y, m, v, t, { robe: ["#2f6248", "#a8323c", "#3a4f86"][i % 3], trim: "#f0d68a", sash: "#e8c050", inner: "#efe3c8", hat: "sarik", hatColor: "#a8323c", skin: sk, beard: i === 1 ? "#6a5a4a" : "#2a1a10", beardLen: 0.3, dir: 1, seed: i + 70, faz: 0.2 + i * 0.3, look: 0.8, armTo: boru ? [0.168, -0.86] : [0.165, -0.76], backTo: boru ? [0.3, -0.9] : [0.24, -0.74] });
  c.save(); c.translate(x, y - Math.abs(Math.sin(t * 8.6 + i)) * S * 0.004); const a = [0.082 * S, -0.868 * S], b = [uc[0] * S, uc[1] * S]; cizgi(c, boru ? "#a8742a" : "#4a2a16", S * 0.02, a, b); if (boru) cizgi(c, "#f0cc7a", S * 0.008, [a[0], a[1] - S * 0.004], [b[0], b[1] - S * 0.004]); c.save(); c.translate(...b); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); c.fillStyle = boru ? "#d8a84a" : "#7a4a26"; c.beginPath(); c.moveTo(-S * 0.03, -S * 0.01); c.quadraticCurveTo(S * 0.03, -S * 0.014, S * 0.052, -S * (boru ? 0.052 : 0.036)); c.lineTo(S * 0.052, S * (boru ? 0.052 : 0.036)); c.quadraticCurveTo(S * 0.03, S * 0.014, -S * 0.03, S * 0.01); c.fill(); oval(c, "#2a1610", S * 0.052, 0, S * 0.008, S * (boru ? 0.042 : 0.028)); c.restore(); for (const [q, z] of boru ? [[0.168, -0.88], [0.3, -0.915]] : [[0.165, -0.81], [0.24, -0.755]]) drawHand(c, q * S, z * S + S * 0.012, -0.9, S * 0.085, "fist", { skin: sk, side: 1 }); c.restore();
}
