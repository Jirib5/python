// filmkavga.js (2.71): taht kavgasının üç karşılaşması. Gece yolda atlı, Murad'ın mektubu, Kütahya sarayının avlusunda iki kardeş, zehirli şerbet, verilen karar.
// Kareler filmkit tezgâhında çizilir (1200 × 800). Gündüz renkleriyle boyanır, üstüne gece çarpılır; meşale, mum ve şimşek en son yanar. Yüzler çerçeveye göre yerleşir (f: görünen parça).
// gerilim.js bu dosyayı oyun açıldıktan sonra arkada indirir (filmYukle).
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, kirp, siva, tasDuvar, tahta, cini, ciniBordur, yaziKusak, kemerYol, kemerTas, cati, kafes, pencere, selvi, agac, tasYer, bulutCiz, alevGur, mum } from "./mimari.js";
import { FW, FH, TAU, F, BOY, sahne, tabaka, arasi, orta, TAKIM } from "./filmkit.js";
import { KALE_TUR, surDuvar, surKule } from "./kaleart.js";
import { sirt } from "./acikart.js";
import { drawTalker } from "./talker.js";
import { gallopHorse } from "./anim.js";
import { flatHorse } from "./flat.js";
import { person } from "./life.js";
import { siradan, hasAt } from "./atcins.js";
import { altinTaht } from "./tahtciz.js";
import { princeLook } from "./yillar.js";
import { kapsul } from "./insan.js";
import { drawHand } from "./el.js";
import { hat } from "./hat.js";
import { k01, azHareket } from "./canli.js";
import { seyrek } from "./katman.js";

const P = F.P, M = F.m, yerY = Z => P(0, 0, Z)[1];
export const carp = (c, f, a = 1) => { c.save(); c.globalAlpha *= a; c.globalCompositeOperation = "multiply"; c.fillStyle = f; c.fillRect(0, 0, FW, FH); c.restore(); };
export const parla = (c, x, y, r, rgb, a) => { if (a <= 0.005 || r <= 0) return; c.save(); c.globalCompositeOperation = "lighter"; isik(c, x, y, r, rgb, a); c.restore(); };
export const titre = t => 0.92 + 0.05 * Math.sin(t * 9.3) + 0.03 * Math.sin(t * 21.7);
export const yuva = (c, x, y, r, L) => { const g = c.createRadialGradient(x, y, 0, x, y, r); for (const [k, q] of L) g.addColorStop(k, q); return g; };
export const darMi = f => f.vw < f.vh * 1.1;      // dik ya da kareye yakın çerçeve: yüzler birbirine yaklaşır
export const boyu = (f, q = 0.92) => darMi(f) ? f.vw * q : Math.min(f.vh * (f.vw > f.vh * 1.9 ? 0.99 : 1.12), f.vw * 0.55);      // yarım boyun büyüklüğü: yan telefonda sorguç kesilmesin
export const sen = yas => ({ look: princeLook(yas) });

// ---------- yağmur ve şimşek (ekran üstünde, sahneden sonra)
export function yagmur(c, w, h, t, egim = 0.16, guc = 1) {
  c.save(); c.lineCap = "round"; for (const [n, L, v, a, lw] of [[90, 0.034, 1.5, 0.17, 0.0016], [44, 0.07, 2.2, 0.26, 0.0028]]) { c.strokeStyle = `rgba(196,210,240,${a * guc})`; c.lineWidth = Math.max(0.8, h * lw); c.beginPath(); for (let i = 0; i < n; i++) { const s = 0.8 + rs(i + n) * 0.4, y = ((rs(i * 3 + n) + t * v * s) % 1.12 - 0.08) * h, x = ((rs(i * 7 + n) * 1.4 * w - (y + h * 0.1) * egim) % (w * 1.4) + w * 1.4) % (w * 1.4) - w * 0.1, l = h * L * s; c.moveTo(x, y); c.lineTo(x - l * egim, y + l); } c.stroke(); } c.restore();
}
export const simsek = (t, an) => { const d = t - an; return d < 0 || d > 1 || azHareket() ? 0 : Math.max(Math.exp(-d * 7), d > 0.16 ? 0.7 * Math.exp(-(d - 0.16) * 5) : 0); };
export const cakim = (c, f, a = 0.42) => { if (f <= 0.01) return; c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = `rgba(150,172,232,${a * f})`; c.fillRect(0, 0, FW, FH); c.restore(); };
export function yildirim(c, x, y0, y1, f, toh = 1) {   // bulutun altından inen çatallı çizgi
  if (f < 0.35) return; const yol = (X, Y, son, yn, n, w) => { c.beginPath(); c.moveTo(X, Y); for (let i = 1; i <= n; i++) { X += (rs(toh * 7 + i * 3 + yn) - 0.5 + yn * 0.2) * 44; Y += (son - Y) / (n - i + 1); c.lineTo(X, Y); if (i === 3 && w > 2) DAL.push([X, Y]); } c.lineWidth = w; c.stroke(); }, DAL = [];
  c.save(); c.globalCompositeOperation = "lighter"; c.lineJoin = "miter"; for (const [r, w] of [[`rgba(120,150,255,${0.3 * f})`, 12], [`rgba(236,242,255,${f})`, 3]]) { c.strokeStyle = r; DAL.length = 0; yol(x, y0, y1, 0, 9, w); for (const [a, b] of [...DAL]) yol(a, b, b + (y1 - b) * 0.6, 1, 6, w * 0.5); } c.restore();
}

// ============================================================ 1. Gece yolda atlı
const YOL = 606;      // atın bastığı yer
function gecGok(c, y) { kut(c, dusey(c, 0, y, "#0d1431", [0.5, "#222d5a"], [1, "#525a86"]), 0, 0, FW, y + 2); for (let i = 0; i < 16; i++) bulutCiz(c, (i % 8) * 172 + rs(i * 5) * 90 - 60, (i < 8 ? 60 : 150) + rs(i * 3) * y * 0.16, 84 + rs(i * 7) * 40, i % 3 ? "44,52,92" : "66,74,120", i); kut(c, dusey(c, 0, y * 0.5, "rgba(14,18,44,.62)", "rgba(14,18,44,0)"), 0, 0, FW, y * 0.5); }
function atliDur(c) {
  gecGok(c, 470);
  // uzakta Kütahya: tepede kale, eteğinde şehir
  const T = { ...KALE_TUR.osm, tas: "#474c70", alma: 0 }, tepe = x => 470 - 128 * Math.exp(-Math.pow((x - 880) / 150, 2)) - 46 * Math.exp(-Math.pow((x - 620) / 260, 2)) - 40 * Math.exp(-Math.pow((x - 210) / 230, 2)) - 10;
  sirt(c, x => tepe(x) - 34 * Math.exp(-Math.pow((x - 360) / 300, 2)) + 8 * Math.sin(x / 57), -10, 1210, 480, "#39436c"); sirt(c, tepe, -10, 1210, 480, "#2a3156");
  surDuvar(c, T, 800, 962, 358, 2.6, 9); for (const [x, y, w, h] of [[800, 362, 8, 13], [842, 352, 7, 13], [886, 349, 9, 16], [928, 354, 7, 13], [964, 366, 8, 13]]) surKule(c, T, x, y, 2.6, w, h, { cati: false });
  for (let i = 0; i < 90; i++) { const x = 640 + rs(i * 3) * 430, y = 470 - (470 - tepe(x)) * rs(i * 7) * 0.62 - 2, a = 0.35 + rs(i) * 0.5; oval(c, `rgba(255,196,110,${a * 0.22})`, x, y, 5, 4); kut(c, `rgba(255,214,140,${a})`, x - 1, y - 1.2, 2, 2.6); }
  // yol ve ıslak tarla
  kut(c, dusey(c, 466, FH, "#232a4c", [0.22, "#1d2034"], [0.3, "#262436"], [0.42, "#37313f"], [0.56, "#322c38"], [0.7, "#1c1922"], [1, "#0c0a11"]), 0, 466, FW, FH - 466);
}
const doseme = (c, x, ciz) => { for (const d of [-FW, 0, FW]) if (x + d > -260 && x + d < FW + 260) { c.save(); c.translate(x + d, 0); ciz(c); c.restore(); } };
function gecele(c, ust, alt) { c.save(); c.globalCompositeOperation = "source-atop"; kut(c, dusey(c, 200, 640, ust, alt), 0, 0, FW, FH); c.restore(); }
function ortaSira(c) {      // yan yana dizilince kesintisiz: çıplak sırt, selviler, çınarlar
  const y = x => 512 - 20 * Math.sin(x / FW * TAU * 2 + 1) - 12 * Math.sin(x / FW * TAU * 5); sirt(c, y, 0, FW, 580, "#4c5a48"); for (let i = 0; i < 15; i++) { const x = i * 80 + rs(i * 3) * 50, r = rs(i * 7); doseme(c, x, c => r < 0.6 ? selvi(c, 0, y(x) + 6, 74 + rs(i) * 50, "", i) : agac(c, 0, y(x) + 6, 92 + rs(i) * 30, "guz", i)); } gecele(c, "rgba(18,22,52,.8)", "rgba(12,14,32,.86)");
}
function yakinSira(c) {     // yolun kenarı: çınar, çalı, taş, tahta çit
  for (const [x, b, s] of [[150, 300, 0], [660, 350, 1], [980, 250, 0]]) doseme(c, x, c => (s ? agac : selvi)(c, 0, 572, b, "guz", b)); for (let i = 0; i < 22; i++) { const x = i * 55 + rs(i) * 30; doseme(c, x, c => { if (i % 5 === 2) { oval(c, "#7a7468", 0, 566, 20, 13); oval(c, "#98927f", -4, 561, 12, 7); } else for (let k = 0; k < 7; k++) cizgi(c, k % 2 ? "#4a5a34" : "#5c6a3c", 4, [k * 4 - 12, 574], [k * 7 - 24 + rs(i + k) * 8, 546 - rs(i * 3 + k) * 16]); }); }
  for (let i = 0; i < 6; i++) { const x = 300 + i * 46; kut(c, "#6a4a30", x, 520, 8, 54); if (i < 5) { cizgi(c, "#74543a", 7, [x + 4, 534], [x + 50, 536]); cizgi(c, "#6a4a30", 7, [x + 4, 554], [x + 50, 552]); } }
  gecele(c, "rgba(14,16,38,.84)", "rgba(10,10,22,.86)");
}
export const ULAK = { robe: "#6a2a2e", trim: "#b08a42", inner: "#d6c6a2", sash: "#3f5a4a", hat: "sarik", top: "#cbb891", skin: "#c8946c", beard: "#1e130c", beardLen: 0.36, age: 34, full: true, plume: false, fur: null, des: null, yaka: "dik" };
export function atli(c, w, h, t) {
  const f = simsek(t, 1.5); sahne(c, w, h, { x: 600, y: 400, ust: 0.5, yt: 128 }, "kavgaatli", atliDur, (c, d, f0) => {
    const s = Math.min(0.47 * f0.vh, 0.45 * f0.vw), m = s / 1.9, v = 7.6 * m, x0 = 600 + orta(-46, 34, arasi(t, 0, 4)) * s / 380;
    if (f > 0.02) { parla(c, 800, 150, 620, "150,176,255", 0.5 * f); yildirim(c, 742, 40, 356, f, 3); }
    const kay = (ad, ciz, hiz) => { const k = -((t * hiz) % FW); for (const d2 of [0, FW]) { c.save(); c.translate(k + d2, 0); tabaka(c, ad, ciz); c.restore(); } };
    kay("kavgaorta", ortaSira, v * 0.1); kay("kavgayakin", yakinSira, v * 0.55);
    // ıslak yol: su birikintileri ve izler akar
    for (let i = 0; i < 12; i++) { const X = ((rs(i * 7) * 1600 - t * v) % 1600 + 1600) % 1600 - 200, y = YOL - 26 + rs(i * 3) * 66, a = 50 + rs(i) * 90; oval(c, "rgba(120,140,196,.2)", X, y, a, 6 + rs(i) * 4); oval(c, "rgba(196,210,246,.16)", X - a * 0.2, y - 1.4, a * 0.6, 2); } for (let i = 0; i < 16; i++) { const X = ((rs(i * 11) * 1500 - t * v) % 1500 + 1500) % 1500 - 150; kut(c, "rgba(14,10,16,.34)", X, YOL - 30 + rs(i * 5) * 78, 60 + rs(i) * 120, 2); }
    oval(c, "rgba(4,4,10,.34)", x0, YOL + 6, s * 0.7, s * 0.07); oval(c, "rgba(4,4,10,.4)", x0, YOL + 5, s * 0.5, s * 0.045); { c.save(); c.translate(x0 + s * 0.3, YOL + 4); c.scale(1, 0.22); parla(c, 0, 0, s * 1.1, "255,150,70", 0.3 * titre(t)); c.restore(); }
    gallopHorse(c, x0, YOL - s * 0.37 + 2, s, t * 0.94, { ...siradan(6), k: 0.68 + 0.3 * f, tack: TAKIM.aga, rider: { ...ULAK, cape: "#3a3440", mesale: 1, seed: 3 } });
    const mx = x0 + s * 0.27, my = YOL - s * 1.2; parla(c, mx, my, s * 1.3 * titre(t), "255,150,70", 0.2);
    for (let i = 0; i < 9; i++) { const u = (t * 1.7 + rs(i)) % 1; oval(c, `rgba(255,${170 + rs(i) * 50},90,${(1 - u) * 0.9})`, mx - u * s * (0.5 + rs(i * 3) * 0.6), my - u * s * 0.1 + Math.sin(u * 9 + i) * 5, 2.6 * (1 - u) + 0.6, 2 * (1 - u) + 0.5); }
    // nal suya vurunca sıçrayan damlalar
    for (let n = 0; n < 2; n++) for (let i = 0; i < 9; i++) { const u = (t * 2.7 + n * 0.5 + rs(i + n * 9) * 0.3) % 1, X = x0 + (n ? 0.34 : -0.4) * s - u * s * (0.2 + rs(i * 3 + n) * 0.5), Y = YOL - Math.sin(u * Math.PI) * s * (0.06 + rs(i * 5) * 0.12); oval(c, `rgba(190,206,240,${0.5 * (1 - u)})`, X, Y, 3 - u * 1.6, 3 - u * 1.6); }
    // önden geçen karanlık otlar
    for (let i = 0; i < 3; i++) { const X = ((i * 760 - t * v * 1.7) % 2280 + 2280) % 2280 - 400; c.fillStyle = "rgba(6,6,12,.82)"; c.beginPath(); c.moveTo(X, FH); for (let k = 0; k < 13; k++) { const a = X + k * 22, b = FH - 40 - rs(i * 13 + k) * 90; c.quadraticCurveTo(a + 2, b + 40, a + 6 + rs(k) * 12, b); c.quadraticCurveTo(a + 12, b + 44, a + 22, FH - 10); } c.lineTo(X + 300, FH); c.fill(); }
    cakim(c, f, 0.3);
  }); yagmur(c, w, h, t, 0.42);
}

// ============================================================ gece odası: yüz yakından görünürken arkasındaki duvar
// o: { duvar, tur çini, pen pencerenin x'i, nis, mumY, sicak } · mumların fitil yeri döner
function pencereGece(c, x, y, w, h, kar) { kut(c, dusey(c, y, y + h, "#141c40", [0.6, "#2c3866"], [1, "#4a527c"]), x, y, w, h); for (let i = 0; i < 4; i++) bulutCiz(c, x + rs(i * 3) * w, y + h * (0.2 + rs(i) * 0.3), w * 0.2, "70,80,124", i); for (let i = 0; i < 4; i++) selvi(c, x + w * (0.1 + i * 0.27), y + h, h * (0.42 + rs(i) * 0.2), "", i); kut(c, "rgba(16,20,50,.5)", x, y + h * 0.5, w, h * 0.5); if (kar) for (let i = 0; i < 26; i++) oval(c, "rgba(240,244,255,.8)", x + rs(i * 3) * w, y + rs(i * 7) * h, 2, 2); }
export function odaGece(c, o = {}) {
  const D = o.duvar || "#d8c6a2", tb = 452, X = o.pen === undefined ? 214 : o.pen, N = o.nis === undefined ? 986 : o.nis, sh = o.samdanlar || [];
  siva(c, 0, 0, FW, tb, D, 26, 3); kut(c, dusey(c, 0, tb, "rgba(60,30,20,.34)", [0.4, "rgba(60,30,20,0)"], [1, "rgba(60,30,20,.1)"]), 0, 0, FW, tb);
  tahta(c, 0, 0, FW, 40, "#6a3a20", 40, { toh: 4 }); kut(c, "#c89a48", 0, 38, FW, 5); yaziKusak(c, 0, 43, FW, 44, o.kusak || "#1f3f6a", "#e6c67a", "mulk"); kut(c, "#c89a48", 0, 87, FW, 4);
  cini(c, 0, tb, FW, FH - tb, o.tur === 2 ? 54 : 66, o.tur ?? 0, 5); ciniBordur(c, 0, tb - 30, FW, 30); kut(c, "#efe4cc", 0, tb - 34, FW, 5);
  if (X != null) pencere(c, X - 92, 142, 184, 350, { sove: 18, ahsap: "#6a3c20", nx: 4, dis: (c, x, y, w, h) => pencereGece(c, x, y, w, h, o.kar) });
  if (N != null) {      // kemerli dolap nişi: kitaplar, ibrik, porselen
    c.fillStyle = "#efe6d2"; kemerYol(c, N - 100, N + 100, 128, 214, 418); c.fill(); kirp(c, () => kemerYol(c, N - 84, N + 84, 146, 222, 408), () => { kut(c, dusey(c, 146, 408, "#5a3424", "#7a4c34"), N - 90, 140, 180, 270); for (const y of [282, 404]) { kut(c, "#a87444", N - 90, y, 180, 9); kut(c, "rgba(20,6,4,.35)", N - 90, y + 9, 180, 9); }
      const R = ["#7a2a24", "#3a4a34", "#2f4160", "#8a5a28", "#4e2c40"]; let x = N - 76; for (let i = 0; i < 6; i++) { const e = 12 + rs(i) * 8, b = 52 + rs(i * 3) * 24; kut(c, yatay(c, x, x + e, koyu(R[i % 5], 0.2), acik(R[i % 5], 0.16), koyu(R[i % 5], 0.3)), x, 282 - b, e, b); kut(c, "#d8b25a", x, 282 - b * 0.8, e, 2.4); kut(c, "#d8b25a", x, 282 - b * 0.25, e, 2.4); x += e + 1.5; }
      ibrik(c, N + 46, 282, 82); for (let i = 0; i < 3; i++) kase(c, N - 52 + i * 52, 404, 38, i); });
  }
  for (const [x, y] of sh) duvarMum(c, x, y);
}
export function ibrik(c, x, y, h) { const r = yatay(c, x - h * 0.3, x + h * 0.3, "#7a4a22", [0.32, "#f0c284"], [0.6, "#b8743a"], [1, "#5a3014"]); c.strokeStyle = "#8a5426"; c.lineWidth = h * 0.05; c.beginPath(); c.moveTo(x + h * 0.14, y - h * 0.66); c.bezierCurveTo(x + h * 0.42, y - h * 0.72, x + h * 0.42, y - h * 0.3, x + h * 0.22, y - h * 0.24); c.stroke(); c.lineWidth = h * 0.045; c.beginPath(); c.moveTo(x - h * 0.2, y - h * 0.3); c.quadraticCurveTo(x - h * 0.36, y - h * 0.4, x - h * 0.36, y - h * 0.7); c.stroke(); c.fillStyle = r; c.beginPath(); c.moveTo(x - h * 0.16, y); c.lineTo(x + h * 0.16, y); c.quadraticCurveTo(x + h * 0.12, y - h * 0.06, x + h * 0.2, y - h * 0.12); c.bezierCurveTo(x + h * 0.34, y - h * 0.3, x + h * 0.2, y - h * 0.46, x + h * 0.09, y - h * 0.6); c.lineTo(x + h * 0.12, y - h * 0.78); c.lineTo(x - h * 0.12, y - h * 0.78); c.lineTo(x - h * 0.09, y - h * 0.6); c.bezierCurveTo(x - h * 0.2, y - h * 0.46, x - h * 0.34, y - h * 0.3, x - h * 0.2, y - h * 0.12); c.quadraticCurveTo(x - h * 0.12, y - h * 0.06, x - h * 0.16, y); c.fill(); oval(c, "#d89a58", x, y - h * 0.79, h * 0.13, h * 0.05); oval(c, "#e6b070", x, y - h * 0.9, h * 0.035, h * 0.06); }
// mavi beyaz İznik kâsesi: x orta, y taban, a ağzın yarı eni · ic: içindekinin rengi
export function kase(c, x, y, a, toh = 0, ic) {
  const h = a * 1.12, u = y - h, yol = () => { c.beginPath(); c.moveTo(x - a, u); c.bezierCurveTo(x - a * 0.98, u + h * 0.62, x - a * 0.52, y - h * 0.16, x - a * 0.42, y - h * 0.12); c.lineTo(x - a * 0.46, y); c.lineTo(x + a * 0.46, y); c.lineTo(x + a * 0.42, y - h * 0.12); c.bezierCurveTo(x + a * 0.52, y - h * 0.16, x + a * 0.98, u + h * 0.62, x + a, u); c.closePath(); }; c.fillStyle = yatay(c, x - a, x + a, "#d6dce6", [0.3, "#ffffff"], [0.7, "#eef0f2"], [1, "#a8b2c4"]); yol(); c.fill();
  c.save(); yol(); c.clip(); c.strokeStyle = "#2a5aa0"; c.lineWidth = Math.max(1, a * 0.045); for (const v of [0.1, 0.17]) { c.beginPath(); c.ellipse(x, u + h * v, a * 1.02, a * 0.15, 0, 0, Math.PI); c.stroke(); } for (let i = -2; i < 3; i++) { const X = x + i * a * 0.4, Y = u + h * (0.5 - Math.abs(i) * 0.05); c.strokeStyle = "#2a5aa0"; c.lineWidth = Math.max(0.8, a * 0.03); c.beginPath(); c.moveTo(X, Y + a * 0.26); c.quadraticCurveTo(X + a * 0.05, Y + a * 0.1, X, Y); c.stroke(); oval(c, (i + toh) % 2 ? "#c23a34" : "#2a5aa0", X, Y - a * 0.05, a * 0.07, a * 0.12); oval(c, "#3f8a70", X - a * 0.1, Y + a * 0.14, a * 0.1, a * 0.035, 0.7); oval(c, "#3f8a70", X + a * 0.1, Y + a * 0.12, a * 0.1, a * 0.035, -0.7); } kut(c, "#2a5aa0", x - a * 0.5, y - h * 0.09, a, a * 0.05); c.restore();
  oval(c, "#f8fafc", x, u, a, a * 0.16); oval(c, "#9aa6ba", x, u + a * 0.012, a * 0.93, a * 0.135); if (ic) { oval(c, ic, x, u + a * 0.03, a * 0.87, a * 0.11); oval(c, "rgba(255,220,210,.3)", x - a * 0.3, u + a * 0.01, a * 0.3, a * 0.03); }
}
// duvara çakılı pirinç şamdan: x, y mumun dibi
function duvarMum(c, x, y) { c.strokeStyle = "#8a6222"; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y + 10); c.bezierCurveTo(x, y + 48, x + 34, y + 50, x + 34, y + 20); c.stroke(); c.strokeStyle = "#e6c06a"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 2, y + 10); c.bezierCurveTo(x - 2, y + 44, x + 32, y + 46, x + 33, y + 20); c.stroke(); oval(c, "#c89a42", x + 36, y + 18, 9, 22); oval(c, "#f2d489", x + 33, y + 14, 3.6, 13); mumGovde(c, x, y, 15, 46); }
// x, y: mumun dibi (tasın içi) · fitil y - b
export function mumGovde(c, x, y, a, b) { oval(c, "#8a6222", x, y + 5, a * 1.5, a * 0.5); oval(c, "#e6c06a", x, y + 2, a * 1.5, a * 0.44); kut(c, yatay(c, x - a * 0.6, x + a * 0.6, "#cdb98c", [0.35, "#fff4d6"], [1, "#b8a070"]), x - a * 0.6, y - b, a * 1.2, b); oval(c, "#fff8e2", x, y - b, a * 0.6, a * 0.18); cizgi(c, "#2a1a10", 2, [x, y - b], [x, y - b - 7]); }
// ayaklı pirinç şamdan: y taban, h mumun dibine kadar boy
export function samdan(c, x, y, h, uz) { const r = (a, b) => yatay(c, x - a, x + a, "#6e4a16", [0.32, b || "#ffe39a"], [0.62, "#b88632"], [1, "#4e3010"]); oval(c, "rgba(10,4,4,.4)", x + h * 0.06, y + h * 0.02, h * 0.4, h * 0.09); c.fillStyle = r(h * 0.32); c.beginPath(); c.moveTo(x - h * 0.32, y); c.quadraticCurveTo(x, y + h * 0.1, x + h * 0.32, y); c.quadraticCurveTo(x + h * 0.26, y - h * 0.24, x + h * 0.07, y - h * 0.34); c.lineTo(x + h * 0.05, y - h * 0.86); c.lineTo(x + h * 0.13, y - h); c.lineTo(x - h * 0.13, y - h); c.lineTo(x - h * 0.05, y - h * 0.86); c.lineTo(x - h * 0.07, y - h * 0.34); c.quadraticCurveTo(x - h * 0.26, y - h * 0.24, x - h * 0.32, y); c.fill(); for (const [v, a] of [[0.36, 0.1], [0.6, 0.09], [0.84, 0.08]]) oval(c, r(h * a), x, y - h * v, h * a, h * 0.035); mumGovde(c, x, y - h, h * 0.1, uz ?? h * 0.5); }
// odaya inen gece: ışığın olduğu yer sıcak, uzak köşe lacivert
export function odaKarart(c, L, k = 1) { const [x, y] = L[0]; carp(c, yuva(c, x, y, 860, [[0, "#ffe0b4"], [0.2, "#d8a07c"], [0.46, "#7c5a68"], [0.78, "#38325a"], [1, "#221f42"]]), k); }

// ============================================================ 2. Murad'ın mektubu: şehzadenin elinde; ulak kapının yanında bekler
function mektupDur(c) {
  odaGece(c, { pen: 1010, nis: null, tur: 2, duvar: "#cdb88e" }); // kapı: ulak bunun önünde durur
  c.fillStyle = "#e6dac0"; kemerYol(c, 604, 896, 112, 236, FH); c.fill(); kirp(c, () => kemerYol(c, 626, 874, 134, 244, FH), () => { tahta(c, 620, 120, 262, 690, "#5a3420", 44, { dik: 1, toh: 6 }); kut(c, "#2a140c", 747, 120, 6, 690); for (const x of [646, 768]) for (const y of [262, 420, 578]) { c.strokeStyle = "#c89a48"; c.lineWidth = 3; c.strokeRect(x, y, 88, 134); cokgen(c, "#7a4a2c", [[x + 44, y + 16], [x + 76, y + 67], [x + 44, y + 118], [x + 12, y + 67]], "#d8b25a", 2); } });
  kemerTas(c, 626, 874, 134, 244, 24, 15, "#efe4cc", "#a8564a"); duvarMum(c, 520, 236); return [[520, 183]];
}
// kâğıdın yazısı gerçek Osmanlı Türkçesi: Birader · Babam nereye gitti · Öğrendiğini yalnız bana yaz · Başkasına söylersen bilirim · Murad
export function mektupYazi(c, W, H) {
  const r = "#2c1810"; hat(c, "huve", 0, -H * 0.42, W * 0.1, H * 0.045, r); [["mrd0", 0.16, -0.33, 0.34], ["mrd1", 0, -0.215, 0.78], ["mrd2", 0, -0.1, 0.84], ["mrd3", 0, 0.015, 0.84]].forEach(([ad, x, y, e]) => { c.save(); c.translate(W * x, H * y); c.rotate(0.035); hat(c, ad, 0, 0, W * e, H * 0.088, r); c.restore(); });
  hat(c, "mrd4", -W * 0.2, H * 0.17, W * 0.24, H * 0.075, r); const x = -W * 0.24, y = H * 0.3, a = W * 0.085; c.fillStyle = "rgba(34,22,30,.86)"; c.beginPath(); c.moveTo(x, y - a * 1.2); c.quadraticCurveTo(x + a, y - a * 0.8, x + a, y); c.quadraticCurveTo(x + a, y + a * 0.8, x, y + a * 1.2); c.quadraticCurveTo(x - a, y + a * 0.8, x - a, y); c.quadraticCurveTo(x - a, y - a * 0.8, x, y - a * 1.2); c.fill(); hat(c, "mrd4", x, y, a * 1.3, a * 1.1, "#eadbb6");      // mürekkep mühür
}
export function kagitYuz(c, W, H, yol) {
  c.save(); c.shadowColor = "rgba(8,2,2,.55)"; c.shadowBlur = 26; c.shadowOffsetX = 8; c.shadowOffsetY = 12; c.fillStyle = "#e9d9b4"; yol(); c.fill(); c.restore();
  c.save(); yol(); c.clip(); const g = c.createLinearGradient(-W / 2, -H / 2, W / 2, H / 2); g.addColorStop(0, "#f8eccd"); g.addColorStop(0.5, "#ecdcb6"); g.addColorStop(1, "#d3bc8a"); c.fillStyle = g; c.fillRect(-W, -H, W * 2, H * 2); for (let i = 0; i < 70; i++) cizgi(c, `rgba(150,112,60,${0.05 + rs(i) * 0.07})`, 1, [-W / 2 + rs(i * 3) * W, -H / 2 + rs(i * 7) * H], [-W / 2 + rs(i * 3) * W + 14 + rs(i) * 20, -H / 2 + rs(i * 7) * H + 2]);
  for (let i = 1; i < 7; i++) { const y = -H / 2 + i * H / 7; kut(c, dusey(c, y - 9, y, "rgba(120,84,40,0)", "rgba(120,84,40,.2)"), -W / 2, y - 9, W, 9); kut(c, "rgba(255,250,232,.5)", -W / 2, y, W, 2.4); }      // kat yerleri
}
// yanan kâğıt: k 0–1 dipten yukarı; e(X) yanık kenar
const yanik = (W, H, k, t) => X => H * 0.55 - k * H * 1.2 + Math.sin(X * 0.045 + 1) * H * 0.034 + Math.sin(X * 0.12 + t * 1.3) * H * 0.014 + Math.sin(X * 0.31) * H * 0.01;
export function yananKagit(c, W, H, t, k, yazi) {
  const e = yanik(W, H, k, t), yol = () => { c.beginPath(); c.moveTo(-W / 2, -H / 2); c.quadraticCurveTo(0, -H / 2 - 5, W / 2, -H / 2); for (let i = 30; i >= 0; i--) { const X = -W / 2 + W * i / 30; c.lineTo(X, k > 0 ? Math.max(-H / 2, Math.min(H / 2, e(X))) : H / 2); } c.closePath(); };
  if (k < 1) { kagitYuz(c, W, H, yol); yazi(c, W, H); if (k > 0) for (const [lw, r] of [[H * 0.17, "rgba(70,34,10,.28)"], [H * 0.09, "rgba(30,12,4,.6)"], [H * 0.04, "rgba(14,6,4,.92)"], [H * 0.016, "#ff7a22"], [H * 0.007, "#ffe6a0"]]) { c.strokeStyle = r; c.lineWidth = lw; c.beginPath(); for (let i = 0; i <= 30; i++) { const X = -W / 2 + W * i / 30; c[i ? "lineTo" : "moveTo"](X, e(X)); } c.stroke(); } c.restore(); }
  if (k > 0.01) { const n = Math.max(6, Math.round(W / 46)); for (let i = 0; i < n; i++) { const X = -W * 0.43 + W * 0.86 * i / (n - 1), Y = e(X); if (Y < H * 0.53 && Y > -H * 0.56) alevGur(c, X, Y + H * 0.02, W * 0.78 / n, Math.min(150, H * (0.26 + rs(i) * 0.16)), t + i * 1.7, { n: 3 }); }
    for (let i = 0; i < 26; i++) { const u = (t * (0.24 + rs(i) * 0.26) + rs(i + 8)) % 1, X = (rs(i + 30) - 0.5) * W * 1.1 + Math.sin(t * 2 + i) * 14, Y = Math.max(-H * 0.6, Math.min(H * 0.5, e(X))) - u * H * 0.7, a = (1 - u) * k01(k * 4); if (i % 3) oval(c, `rgba(255,${140 + rs(i) * 90},60,${a * 0.9})`, X, Y, 1.4 + rs(i + 2) * 1.6, 1.4 + rs(i + 2) * 1.4); else cokgen(c, `rgba(26,18,16,${a * 0.8})`, [[X, Y], [X + 7, Y - 3], [X + 11, Y + 4], [X + 4, Y + 7]]); } }      // kıvılcım ve kurum
}
// mektubu tutan el, bakanın kendi eli: d 1 sağ, -1 sol. (0,0) kâğıdın yan kenarı; başparmak kâğıdın üstünde, dört parmak arkasında
export function tutanEl(c, d, R, ten, on) {
  c.save(); c.scale(d, 1); const cz = koyu(ten, 0.42); c.strokeStyle = cz; c.lineWidth = 2; const dol = (r, yol) => { c.fillStyle = r; yol(); c.fill(); c.stroke(); };
  if (!on) { for (let i = 0; i < 4; i++) dol(koyu(ten, 0.16 + i * 0.03), () => { c.beginPath(); kapsul(c, 46, -44 + i * 27, 15, -26, -56 + i * 27, 12.5); }); }
  else {
    dol(yatay(c, 0, 84, acik(ten, 0.08), koyu(ten, 0.16)), () => { c.beginPath(); c.moveTo(16, -56); c.bezierCurveTo(44, -74, 74, -40, 86, 10); c.bezierCurveTo(96, 50, 104, 78, 112, 100); c.lineTo(48, 132); c.bezierCurveTo(26, 96, 8, 60, 6, 22); c.bezierCurveTo(4, -10, 4, -44, 16, -56); });
    dol(ten, () => { c.beginPath(); c.moveTo(58, 34); c.bezierCurveTo(40, 34, 14, 20, -8, 2); c.bezierCurveTo(-26, -12, -48, -20, -58, -14); c.bezierCurveTo(-68, -6, -62, 8, -44, 18); c.bezierCurveTo(-18, 34, 8, 58, 34, 70); }); c.fillStyle = acik(ten, 0.42); c.beginPath(); c.ellipse(-50, -5, 10, 6.6, 0.42, 0, TAU); c.fill(); c.strokeStyle = koyu(ten, 0.24); c.lineWidth = 1.4; c.stroke(); cizgi(c, koyu(ten, 0.26), 1.6, [-20, 2], [-13, 12]);
    // yen: kaftanın kolu, şeritli ağız, içinden entarinin beyazı
    c.strokeStyle = koyu(R.robe, 0.5); c.lineWidth = 2.4; dol(R.ic, () => { c.beginPath(); c.moveTo(36, 118); c.quadraticCurveTo(78, 86, 122, 88); c.lineTo(136, 122); c.quadraticCurveTo(86, 124, 52, 152); c.closePath(); });
    dol(yatay(c, 40, 260, acik(R.robe, 0.1), [0.5, R.robe], [1, koyu(R.robe, 0.34)]), () => { c.beginPath(); c.moveTo(30, 142); c.quadraticCurveTo(84, 104, 144, 104); c.bezierCurveTo(200, 200, 262, 330, 300, 470); c.lineTo(420, 900); c.lineTo(190, 900); c.lineTo(120, 470); c.bezierCurveTo(98, 340, 62, 220, 30, 142); }); c.strokeStyle = R.trim; c.lineWidth = 9; c.beginPath(); c.moveTo(34, 151); c.quadraticCurveTo(86, 114, 147, 114); c.stroke(); c.strokeStyle = koyu(R.robe, 0.3); c.lineWidth = 2; for (const [a, b, e2, f] of [[92, 170, 150, 470], [128, 150, 206, 470]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + 34, b + 130, e2, f); c.stroke(); }
  }
  c.restore();
}
export const mektup = yanar => (c, w, h, t) => {
  sahne(c, w, h, { x: 600, y: 400, ust: 0.5, yt: 96 }, "kavgamektup", mektupDur, (c, L, f) => {
    const q = Math.min(1, f.vh / 800), k = yanar ? k01((t - 0.45) / 2.9) : 0, X = x => 600 + (x - 600) * q, Y = y => f.y + y * q, B = princeLook(16), R = { robe: B.robe, trim: B.trim, ic: B.inner || "#f0e6cc" };
    odaKarart(c, [[520, 183]]); drawTalker(c, X(darMi(f) ? 846 : 838), f.y + 806 * q, 520 * q, null, { look: ULAK, t, seed: 4, dir: -1, gaze: yanar ? 0.7 : 0.4, expr: yanar ? (t < 0.7 ? "sakin" : "saskin") : "endiseli", exprT: yanar ? Math.max(0, t - 0.7) : undefined }); carp(c, yatay(c, X(560), X(1010), "#f0c8a4", "#8a80a8"));
    mum(c, 520, 183, 13, t); parla(c, 520, 170, 420 * titre(t), "255,176,96", 0.3);
    const el = (x, y, d, on, don = 0) => { c.save(); c.translate(x, y); c.rotate(don); tutanEl(c, d, R, B.skin, on); c.restore(); };
    c.save(); c.translate(X(darMi(f) ? (yanar ? 480 : 482) : yanar ? 446 : 440), Y(yanar ? 410 : 372)); { const z = q * (darMi(f) ? 0.9 : 1); c.scale(z, z); } c.rotate(-0.045 + Math.sin(t * 0.8) * 0.007);
    if (!yanar) { el(158, 120, 1, 0); el(-158, 120, -1, 0); yananKagit(c, 316, 500, t, 0, mektupYazi); el(158, 120, 1, 1); el(-158, 120, -1, 1); }
    else {
      const dus = arasi(t, 3.05, 3.4); el(-120, -186, -1, 0, 0.16); if (dus < 1) { c.save(); c.translate(0, dus * 380); yananKagit(c, 300, 470, t, k, mektupYazi); c.restore(); } el(-120, -186, -1, 1, 0.16); parla(c, 0, 235 - k * 520, 460, "255,140,56", 0.24 * k01((t - 0.3) * 2) * (1 - dus * 0.6) * titre(t));
    }
    c.restore(); if (!yanar) parla(c, X(440), Y(400), 360 * q, "255,190,120", 0.08);
  });
};

// ============================================================ 3. Murad, Manisa'daki odasında: verilen cevabı okur
function manisaDur(c) { odaGece(c, { pen: 196, nis: 1010, tur: 1, duvar: "#d6c4a0", kusak: "#5a1f28", samdanlar: [[830, 250]] }); return 0; }
export const muradTek = (o = {}) => (c, w, h, t) => sahne(c, w, h, { x: 600, y: 400, ust: 0.5, yt: 96 }, "kavgamanisa", manisaDur, (c, d, f) => {
  const dar = darMi(f), s = boyu(f), x = dar ? 600 : 560, y = f.y + f.vh * 1.08, ku = o.mx === "gururlu" ? 1 : 0, ok = arasi(t, 0.2, 1);
  odaKarart(c, [[830, 200]]); const eli = [-0.135, orta(-0.1, -0.235, ok), -0.27, -0.16, "fist"]; drawTalker(c, x, y, s, "murad", { t, expr: o.mx || "sogukkanli", gaze: ku ? 0.3 : -0.4, eller: [eli, null] });
  // elindeki kat kat mektup: başparmağın altında durur
  { c.save(); c.translate(x + eli[0] * s, y + eli[1] * s); c.rotate(-0.24); const a = s * 0.075, b = s * 0.2; c.fillStyle = "rgba(20,8,6,.3)"; c.fillRect(-a + 4, -b * 0.92 + 5, a * 2, b); c.fillStyle = yatay(c, -a, a, "#fbf1d6", [0.5, "#ead9b2"], [1, "#cdb482"]); c.fillRect(-a, -b * 0.92, a * 2, b); for (let i = 1; i < 4; i++) kut(c, "rgba(120,84,40,.26)", -a, -b * 0.92 + b * i / 4, a * 2, 1.6); hat(c, "mrd0", 0, -b * 0.7, a * 1.2, b * 0.13, "#2c1810"); for (let i = 0; i < 3; i++) hat(c, "mrd" + (1 + i % 2), 0, -b * (0.52 - i * 0.16), a * 1.7, b * 0.1, "#3a2416"); drawHand(c, 0, s * 0.012, -Math.PI / 2 + 0.3, s * 0.1, "fist", { skin: "#ebc2a0", side: 1 }); c.restore(); }
  carp(c, yatay(c, 200, 1000, "#a39ac0", [0.6, "#f2cfae"], [1, "#ffdcb4"])); mum(c, 830, 197, 14, t); parla(c, 830, 186, 460 * titre(t), "255,170,90", 0.3); { const u = simsek(t, 2); if (u) parla(c, 196, 300, 420, "150,176,255", 0.4 * u); }
});

// ============================================================ 4. Kütahya sarayının avlusu, gece: Murad on atlıyla girer
const AV = { X: 7.6, Z0: 7, Z1: 24 };
function kanatCiz(g, en, boy) {      // avlunun yan kanadı (1 m = 40 birim): altta kemerli taş revak, üstte ahşap çatkılı kat
  const a = 4.25 * 40, n = Math.round(en / a), e = en / n, z = boy - 150; kut(g, "#e2d2ae", 0, 0, en, z); for (let i = 0; i < n * 3; i++) { const x = i * e / 3; kut(g, "#7a5434", x - 3, 0, 6, z); if (i % 3 !== 1) kafes(g, x + e / 6 - 17, z * 0.24, 34, 66, { adim: 7, e: 4, ic: i % 4 ? "#2a1a18" : "#f0b45a" }); else { kut(g, "#7a5434", x, z * 0.5, e / 3, 5); } } kut(g, "#7a5434", 0, 0, en, 9); kut(g, "#8a623e", 0, z - 12, en, 14); kut(g, "rgba(30,12,8,.4)", 0, z + 2, en, 8); for (let i = 0; i < en / 22; i++) kut(g, "#6a4428", i * 22 + 4, z + 1, 9, 9);
  tasDuvar(g, 0, z + 8, en, boy - z, "#cfc0a0", 15, 3); for (let i = 0; i < n; i++) { const x0 = i * e + 15, x1 = (i + 1) * e - 15; g.fillStyle = dusey(g, z + 12, boy, "#2c1c1c", "#4a332a"); kemerYol(g, x0, x1, z + 18, z + 66, boy); g.fill(); kemerTas(g, x0, x1, z + 18, z + 66, 9, 11, "#efe4cc", "#a8564a"); kut(g, "#e6dcc6", i * e - 10, z + 64, 20, boy - z - 64); kut(g, "#f4ecd8", i * e - 14, z + 58, 28, 8); if (i === 1) { kut(g, "#6a3c22", x0 + e * 0.24, z + 74, e * 0.34, boy - z - 74); kut(g, "#c89a48", x0 + e * 0.4, z + 74, 2, boy - z - 74); } }
}
function avluDur(c) {
  const Z = AV.Z1, k = M(Z), y = yerY(Z), T = { ...KALE_TUR.osm, tas: "#4c5276", alma: 0 }; gecGok(c, 330);
  sirt(c, x => 214 - 108 * Math.exp(-Math.pow((x - 830) / 170, 2)) + 12 * Math.sin(x / 70), -10, 1210, 330, "#2f3860"); surDuvar(c, T, 752, 906, 122, 2.4, 9); for (const [x, y2, w2, h2] of [[752, 126, 8, 13], [800, 116, 7, 14], [852, 113, 9, 16], [906, 126, 8, 13]]) surKule(c, T, x, y2, 2.4, w2, h2, { cati: false });
  // arka duvar ve kapı köşkü
  tasDuvar(c, 0, y - 5 * k, FW, 5 * k, "#cbbd9f", 17, 4); cati(c, -10, FW + 10, y - 5 * k, 15, { gir: 0, b: 7 }); const X = m => 600 + m * k; tasDuvar(c, X(-3.5), y - 6.9 * k, 7 * k, 6.9 * k, "#d9cba9", 19, 9); kut(c, "rgba(40,20,14,.3)", X(3.5), y - 5 * k, 14, 5 * k); cati(c, X(-4.2), X(4.2), y - 6.9 * k, 1.5 * k, { gir: 1.5 * k, b: 7 });
  for (const d of [-1, 1]) kafes(c, X(d * 2.5) - 13, y - 6.3 * k, 26, 38, { adim: 6, e: 3, ic: d < 0 ? "#f0b45a" : "#2a1a18" }); yaziKusak(c, X(-1.7), y - 5.95 * k, 3.4 * k, 0.72 * k, "#1f4a3a", "#e6c67a", "bab");
  c.fillStyle = "#141830"; kemerYol(c, X(-1.9), X(1.9), y - 4.7 * k, y - 2.9 * k, y); c.fill(); for (const d of [-1, 1]) cokgen(c, "#4a2c1a", [[X(d * 1.9), y - 3.4 * k], [X(d * 1.25), y - 3.2 * k], [X(d * 1.25), y - 0.16 * k], [X(d * 1.9), y]], "#1e100a", 2); kemerTas(c, X(-1.9), X(1.9), y - 4.7 * k, y - 2.9 * k, 0.5 * k, 13, "#efe4cc", "#a8564a");
  // yan kanatlar ve damları
  for (const d of [-1, 1]) { F.yan(c, d * AV.X, AV.Z0, AV.Z1, 0, 7.4, kanatCiz); const L = [[d * (AV.X - 0.6), 7.35, AV.Z0], [d * (AV.X - 0.6), 7.35, Z], [d * (AV.X + 3), 9.2, Z], [d * (AV.X + 3), 9.2, AV.Z0]].map(q => P(...q)); cokgen(c, "#8a4a34", L); for (let i = 0; i < 22; i++) { const u = i / 22, z = AV.Z0 + (Z - AV.Z0) * u; cizgi(c, "rgba(40,14,10,.34)", 1.4 * M(z) / 60, P(d * (AV.X - 0.6), 7.35, z), P(d * (AV.X + 3), 9.2, z)); } cizgi(c, "#5a2e20", 5, L[0], L[1]); }
  tasYer(c, FW, y, FH, 330, "#b3a488", { sira: 11, en: 230 }); kut(c, dusey(c, y, y + 26, "rgba(30,16,12,.4)", "rgba(30,16,12,0)"), 0, y, FW, 26);
}
const DUVARMES = [[-2.75, 2.5, 23.6], [2.75, 2.5, 23.6], [-7.3, 2.6, 17.6], [7.3, 2.6, 17.6], [-7.3, 2.6, 12], [7.3, 2.6, 12]];
function avluIsik(c, t, g = 1) {
  for (let i = 0; i < DUVARMES.length; i++) { const [x, y] = P(...DUVARMES[i]), m = M(DUVARMES[i][2]), yer = P(DUVARMES[i][0], 0, DUVARMES[i][2])[1]; cizgi(c, "#2a1a12", m * 0.07, [x, y + m * 0.34], [x, y - m * 0.02]); parla(c, x, y - m * 0.25, m * 3.4 * titre(t + i), "255,150,70", 0.36 * g); alevGur(c, x, y, m * 0.09, m * 0.62, t + i * 1.7, { n: 3, kalin: 1.6 }); c.save(); c.translate(x, yer + m * 0.5); c.scale(1, 2.2); parla(c, 0, 0, m * 0.62, "255,160,80", 0.24 * g * titre(t + i)); c.restore(); }      // ıslak taşta yansıma
}
const ATLI = [[-6.5, 15.8, 0], [-4.5, 14.2, 1], [-6.9, 12.2, 2], [-3.1, 17.4, 3]], MUHAFIZ = [[4.4, 16.2, 0], [5.7, 14.2, 1], [6.6, 12.4, 2], [3.2, 18, 3]];
const binici = i => ({ robe: ["#5a2a2e", "#2f4a62", "#4a5a3a", "#6a4a2a", "#3f3550"][i % 5], trim: "#b8923a", sash: ["#c8a24a", "#8a2a30", "#d8c8a0"][i % 3], hat: i % 3 === 1 ? "bork" : "sarik", skin: ["#d29a70", "#b97e56", "#dfac86"][i % 3], beard: i % 4 === 2 ? null : ["#1e130c", "#4a2c18", "#2a1a10"][i % 3], beardLen: 0.3, biyik: "#2a1a10", seed: i + 20, kilic: 1 });
// uzaktaki atlılar ve muhafızlar: iki parça hâlinde, saniyede on bir kez tazelenir
function avluHalk(c, t) { seyrek(c, "kavgaatli", 0, 0, [0, -222, 560, 486], "", c => sirala(c, t, ATLI)); seyrek(c, "kavgamuh", 640, 0, [0, -222, 560, 486], "", c => { c.translate(-640, 0); sirala(c, t, MUHAFIZ.map(q => [...q, 1])); }); }
function sirala(c, t, L) {
  L.slice().sort((a, b) => b[1] - a[1]).forEach(([X, Z, i, asker]) => { const [x, y] = P(X, 0, Z), m = M(Z); oval(c, "rgba(16,8,10,.4)", x, y + 2, m * (asker ? 0.4 : 1.1), m * 0.1); if (asker) person(c, x, y, BOY * m, { act: "stand", dir: -1, robe: ["#7a2430", "#2f5a4a", "#3a4a72", "#7a2430"][i], trim: "#d8b050", sash: "#e8c27a", hat: "barata", hatColor: "#a8262e", skin: ["#d29a70", "#c08a60", "#dfac86", "#b97e56"][i], beard: null, biyik: "#2a1a10", teber: true, t: t + i, seed: i + 5, sade: true }); else flatHorse(c, x, y, 1.9 * m, t + i * 1.3, { ...siradan(i * 2 + 1), dir: 1, tack: TAKIM.sade, rider: { ...binici(i), beardLen: 0.3 } }); });
}
const avluGece = c => { carp(c, yuva(c, 600, 380, 760, [[0, "#c49a94"], [0.3, "#8a748c"], [0.62, "#4d4878"], [1, "#2a2c58"]])); };
// geniş kare: atlılar soldan girip dururlar; sonra Murad yakından
const GELEN = [[0, 8.6, 0], [-2.7, 10.4, 1], [-3.4, 7.4, 2], [-5.2, 9.2, 3], [-1.7, 12.4, 4], [-6.6, 11.6, 5], [-6.9, 7.8, 6], [-4.6, 13.8, 7], [-8.6, 10, 8], [-9.6, 12.8, 9], [-7.4, 14.6, 10]];
function girisi(c, w, h, t) {
  sahne(c, w, h, { x: 600, y: 420, ust: 0.5, yt: 130 }, "kavgaavlu", avluDur, (c, d, f) => {
    const dar = darMi(f), yv = 1 - Math.pow(1 - k01(t / 2.6), 2), x0 = orta(dar ? -4 : -4.6, dar ? -0.7 : -0.6, yv), v = 3.9 * 2 / 2.6 * (1 - k01(t / 2.6)), ben = princeLook(16);
    const L = GELEN.map(([X, Z, i]) => ({ X: x0 + X, Z, i })); L.push({ X: dar ? 2.1 : 3.4, Z: 9.4, i: "ben" }, { X: dar ? 3 : 4.7, Z: 10.4, i: "aga" }); const MES = [];
    L.sort((a, b) => b.Z - a.Z).forEach(({ X, Z, i }) => { const [x, y] = P(X, 0, Z), m = M(Z); if (x < -260 || x > FW + 200) return; oval(c, "rgba(16,8,10,.42)", x, y + 3, m * (i === "ben" || i === "aga" ? 0.34 : 1.15), m * 0.1);
      if (i === "ben") person(c, x, y, 1.72 * m, { act: "stand", dir: -1, rank: "sehzade", hat: "kavuk", plume: true, robe: ben.robe, trim: ben.trim, des: ben.des, skin: ben.skin, beard: null, biyik: "", sr: ben.sr, armTo: [0.1, -0.49], t, seed: 4 }); else if (i === "aga") person(c, x, y, BOY * m, { act: "stand", dir: -1, robe: "#7a1f2b", trim: "#c9a24a", hat: "bork", hatColor: "#a8262e", skin: "#c9926c", beard: "#2a1a10", beardLen: 0.45, armTo: [0.035, -0.5], backTo: [-0.03, -0.495], t, seed: 9, sade: true });
      else { const has = i === 0, R = has ? { robe: "#2c4f7c", trim: "#e3c06a", inner: "#efe4cc", sash: "#a8323c", skin: "#ebc2a0", beard: "#6a3218", beardLen: 0.25, hat: "kavuk", rank: "sehzade", plume: true, gold: 1, cape: "#5a1622", seed: 2 } : { ...binici(i), mesale: i % 3 === 1 }, s = 1.9 * m; flatHorse(c, x, y, s, t + i * 0.9, { ...(has ? hasAt(1) : siradan(i)), dir: 1, walk: v > 0.05 ? Math.min(1.6, v / (0.339 * 1.9)) : 0, tack: has ? TAKIM.has : TAKIM.sade, rider: R }); if (R.mesale) MES.push([x + s * 0.29, y - s * 1.4, m]); }
    });
    avluGece(c); avluIsik(c, t); for (const [x, y, m] of MES) { parla(c, x, y, m * 2.5 * titre(t + x), "255,150,70", 0.24); alevGur(c, x, y + m * 0.1, m * 0.07, m * 0.5, t + x, { n: 3, kalin: 1.8, egim: -0.1 }); } parla(c, P(x0, 0, 8.6)[0], 430, 300, "255,176,110", 0.16);
  }); yagmur(c, w, h, t);
}
// yarım boy: iki kardeş. kn: [sol, sağ] kılıç çekilmesi 0–1
function kilicYari(c, x, y, s, k, t) {      // (x, y) yumruğun yeri; kabza yukarı solda, namlu sağ aşağıdaki kına iner
  c.save(); c.translate(x, y); c.rotate(-0.66); const L = s * 0.42 * k, a = s * 0.021; c.fillStyle = "rgba(10,4,4,.34)"; c.fillRect(-a * 0.6, 0, a * 3, L); const g = c.createLinearGradient(-a, 0, a, 0); g.addColorStop(0, "#8f9cb0"); g.addColorStop(0.36, "#f6faff"); g.addColorStop(0.5, "#aab6c6"); g.addColorStop(1, "#e4ebf4"); c.fillStyle = g; c.beginPath(); c.moveTo(-a, 0); c.quadraticCurveTo(-a * 1.5, L * 0.5, -a * 0.4, L); c.lineTo(a * 1.5, L); c.quadraticCurveTo(a * 0.5, L * 0.5, a, 0); c.fill();
  { const u = (t * 0.9) % 1.6, Y = L * u; if (u < 1) { c.save(); c.globalCompositeOperation = "lighter"; const q = c.createRadialGradient(0, Y, 0, 0, Y, s * 0.06); q.addColorStop(0, "rgba(255,250,230,.95)"); q.addColorStop(1, "rgba(255,240,200,0)"); c.fillStyle = q; c.fillRect(-a * 1.4, Math.max(0, Y - s * 0.06), a * 2.8, Math.min(s * 0.12, L - Math.max(0, Y - s * 0.06))); c.restore(); } }
  // kının ağzı, balçak, kabza, topuz
  c.fillStyle = yatay(c, -a * 1.9, a * 2.4, "#3a0f16", [0.4, "#9a2f3a"], [1, "#30090f"]); c.fillRect(-a * 1.7, L, a * 4, s); kut(c, yatay(c, -a * 2, a * 2.6, "#8a6222", [0.4, "#ffe39a"], [1, "#8a6222"]), -a * 1.9, L - s * 0.004, a * 4.4, s * 0.034); cokgen(c, "#e6c06a", [[-s * 0.075, -s * 0.012], [s * 0.075, -s * 0.012], [s * 0.066, s * 0.012], [-s * 0.066, s * 0.012]], "#6a4414", 1.4); c.restore();
}
function kabza(c, x, y, s) { c.save(); c.translate(x, y); c.rotate(-0.66); const a = s * 0.02; c.fillStyle = yatay(c, -a, a, "#c9b48a", [0.4, "#fff6e0"], [1, "#a08a60"]); c.beginPath(); c.moveTo(-a, 0); c.lineTo(-a * 0.9, -s * 0.13); c.quadraticCurveTo(-a * 2.6, -s * 0.165, -a * 1.2, -s * 0.185); c.quadraticCurveTo(a * 1.4, -s * 0.18, a, -s * 0.12); c.lineTo(a, 0); c.fill(); c.strokeStyle = "#6a4a20"; c.lineWidth = 1.4; c.stroke(); oval(c, "#d8ac48", -a * 0.2, -s * 0.15, a * 0.5, a * 0.5); c.restore(); }
// yumruk kabzayı kavrar: önce namlu ve kabza, üstüne parmaklar
function kilicTut(c, x, y, s, q, k, t, ten) { const a = Math.atan2(q[1] - q[3], q[0] - q[2]), ex = x + q[0] * s + Math.cos(a) * s * 0.066, ey = y + q[1] * s + Math.sin(a) * s * 0.066; kilicYari(c, ex + s * 0.012, ey + s * 0.02, s, k, t); kabza(c, ex, ey, s); drawHand(c, x + q[0] * s, y + q[1] * s, a, s * 0.175, "fist", { skin: ten, side: 1 }); }
export const kardes = (o = {}) => (c, w, h, t) => {
  const sars = o.kilic && !azHareket() ? Math.sin(t * 40) * Math.exp(-t * 5) * 7 : 0, f0 = o.sicak ? 0 : simsek(t, 2.2);
  sahne(c, w, h, { x: 600 + sars, y: 400, ust: 0.5, yt: 96, z: 1 + 0.03 * k01(t / 7), zEn: 1.03 }, "kavgaavlu", avluDur, (c, d, f) => {
    const dar = darMi(f), s = boyu(f), y = f.y + f.vh * 1.08, cx = f.x + f.vw / 2, ger = o.kilic ? arasi(t, 1.5, 2.2) : 0, ac = (o.sicak ? (dar ? 0.27 : 0.175) : dar ? 0.3 : 0.23) * f.vw, xm = o.tek ? cx : cx - ac - ger * s * 0.07, xs = cx + ac;
    if (f0 > 0.02) { c.save(); c.beginPath(); c.rect(300, 0, 146, 186); c.clip(); yildirim(c, 356, 14, 240, f0, 5); c.restore(); } avluHalk(c, t); avluGece(c); avluIsik(c, t, o.sicak ? 1.1 : 0.9); if (o.sicak) carp(c, "#ffe2c0", 0.6);
    const k1 = o.kilic ? arasi(t, 0, 0.32) * (1 - 0.6 * ger) : 0, k2 = o.kilic ? arasi(t, 0.05, 0.36) : 0, yum = k => [0.0 - 0.03 * k, -0.1 - 0.13 * k, -0.25, -0.13, "fist"], kucak = o.sicak && !o.tek;
    const sag = () => { if (o.tek) return; const L = princeLook(o.yas || 16), e = o.kilic ? [yum(k2), null] : undefined; if (o.kilic) { drawTalker(c, xs, y, s, "sen", { t: t + 2, look: L, expr: o.sx || "ofkeli", dir: 1, gaze: -1, eller: e }); kilicTut(c, xs, y, s, yum(k2), k2, t, L.skin); } else drawTalker(c, xs, y, s, "sen", { t: t + 2, look: L, expr: o.sx || "ofkeli", dir: -1, gaze: 1 }); };
    const sol = () => { const uz = (xs - xm) / s; if (o.kilic) { drawTalker(c, xm, y, s, "murad", { t, expr: t > 1.5 ? "saskin" : o.mx || "ofkeli", exprT: t > 1.5 ? t - 1.5 : undefined, dir: 1, gaze: 1, eller: [yum(k1), null] }); kilicTut(c, xm, y, s, yum(k1), k1, t + 0.5, "#ebc2a0"); } else { const u = kucak ? arasi(t, 0.1, 0.9) : 0, wx = orta(0.27, uz - 0.235, u), wy = orta(0.05, -0.478, u), ex = orta(0.25, 0.302, u), ey = orta(-0.12, -0.372, u); drawTalker(c, xm, y, s, "murad", { t, expr: o.mx || "sogukkanli", dir: 1, gaze: 1, eller: kucak ? [null, [wx, wy, ex, ey, "rest", u * (0.3 - Math.atan2(wy - ey, wx - ex))]] : undefined }); } };
    if (kucak) { sag(); sol(); } else { sol(); sag(); }
    carp(c, o.sicak ? yatay(c, f.x, f.x + f.vw, "#f6cfa6", [0.5, "#ffe6c4"], [1, "#f2c8a2"]) : yatay(c, f.x, f.x + f.vw, "#a49cc4", [0.5, "#f0cdb4"], [1, "#a49cc4"])); parla(c, cx, f.y + f.vh * 0.42, f.vh * 0.62 * titre(t), "255,150,70", o.sicak ? 0.2 : 0.13); if (o.kilic) { const p = k01(1 - t / 0.7); parla(c, cx, f.y + f.vh * 0.7, f.vh * 0.6, "255,232,190", 0.4 * p); } cakim(c, f0, 0.3);
  }); if (!o.sicak) yagmur(c, w, h, t);
};
// ikinci karşılaşmanın ilk karesi: önce avluya giriş, sonra Murad yakından
export function muradGelir(c, w, h, t) { if (t < 2.35) girisi(c, w, h, t); else kardes({ tek: "murad", mx: "sogukkanli" })(c, w, h, t); }

// ============================================================ 5. Başucundaki şerbet: gümüş kaşık kararır; Ferhad Ağa uyarır
function serbetDur(c) { odaGece(c, { pen: 214, nis: 1000, tur: 2, duvar: "#d8c49c", kusak: "#23456a" }); }
function siniDur(c) {      // bakır sini ve alçak ayağı; önde yorganın kenarı
  kut(c, dusey(c, 690, FH, "#2a1610", "#120806"), 0, 690, FW, 110); c.fillStyle = yatay(c, 150, 970, "#3a1e10", [0.4, "#7a4a28"], [1, "#2a140a"]); c.beginPath(); c.moveTo(210, 666); c.lineTo(910, 666); c.lineTo(860, FH); c.lineTo(260, FH); c.fill();
  oval(c, "rgba(8,2,2,.5)", 560, 662, 486, 98); oval(c, "#6a3416", 560, 646, 480, 98); oval(c, yatay(c, 80, 1040, "#8a4a22", [0.3, "#f0b478"], [0.6, "#b8703a"], [1, "#6a3416"]), 560, 638, 478, 96); oval(c, "#8a4c24", 560, 640, 452, 86); oval(c, yatay(c, 100, 1010, "#a05c2e", [0.3, "#dd9c62"], [0.7, "#b06a36"], [1, "#7a4420"]), 560, 642, 446, 82);
  c.save(); c.translate(560, 642); c.scale(1, 0.184); c.strokeStyle = "rgba(90,40,14,.5)"; c.lineWidth = 5; for (const q of [420, 396, 230, 150]) { c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); } c.lineWidth = 6; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; c.beginPath(); c.arc(Math.cos(a) * 408, Math.sin(a) * 408, 20, a - 1.6, a + 1.6); c.stroke(); } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 150, Math.sin(a) * 150); c.quadraticCurveTo(Math.cos(a + 0.2) * 200, Math.sin(a + 0.2) * 200, Math.cos(a) * 228, Math.sin(a) * 228); c.quadraticCurveTo(Math.cos(a - 0.2) * 200, Math.sin(a - 0.2) * 200, Math.cos(a) * 150, Math.sin(a) * 150); c.stroke(); } c.restore();
  // yorgan: kıvrımlı, işlemeli kenar
  c.save(); c.translate(0, 26);
  c.fillStyle = dusey(c, 660, FH, "#9a2f3c", "#5a1420"); c.beginPath(); c.moveTo(-10, 690); c.bezierCurveTo(120, 640, 210, 690, 300, 716); c.bezierCurveTo(390, 742, 470, 770, 520, FH + 6); c.lineTo(-10, FH + 6); c.fill(); c.strokeStyle = "#e6c06a"; c.lineWidth = 6; c.beginPath(); c.moveTo(-10, 704); c.bezierCurveTo(120, 654, 206, 704, 292, 730); c.bezierCurveTo(376, 754, 446, 780, 490, FH + 6); c.stroke(); c.strokeStyle = "rgba(40,6,12,.5)"; c.lineWidth = 5; for (const q of [[60, 700, 90, 760], [170, 700, 200, 780], [280, 744, 300, 800]]) { c.beginPath(); c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[0] + 30, (q[1] + q[3]) / 2, q[2], q[3] + 20); c.stroke(); }
  c.restore();
}
function kasik(c, x, y, a, L, kara) {      // (x, y) tutulan yer; a yönünde L ötede kepçesi. kara 0–1: uçtan sapa yürüyen kararma
  c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(L + 24, 0, -L * 0.4, 0), k = 0.02 + kara * 0.62, uc = kat("#e8eef4", "#1c1a1e", kara); g.addColorStop(0, uc); g.addColorStop(Math.min(0.96, k * 0.6), uc); g.addColorStop(Math.min(0.98, k), kat("#dfe6ee", "#7a7478", kara * 0.7)); g.addColorStop(1, "#e4eaf0"); c.fillStyle = "rgba(20,8,8,.3)"; c.beginPath(); c.ellipse(L + 8, 6, 22, 12, 0, 0, TAU); c.fill();
  c.fillStyle = g; c.beginPath(); c.moveTo(-L * 0.42, -3.4); c.quadraticCurveTo(-L * 0.5, 0, -L * 0.42, 3.4); c.lineTo(L * 0.86, 2.6); c.lineTo(L * 0.86, -2.6); c.fill(); c.beginPath(); c.moveTo(L * 0.82, -2.6); c.bezierCurveTo(L * 0.92, -13, L + 22, -14, L + 26, 0); c.bezierCurveTo(L + 22, 14, L * 0.92, 13, L * 0.82, 2.6); c.fill(); c.strokeStyle = "rgba(30,26,34,.5)"; c.lineWidth = 1.2; c.stroke(); c.fillStyle = `rgba(255,255,255,${0.55 * (1 - kara * 0.8)})`; c.beginPath(); c.ellipse(L + 4, -4.5, 9, 2.4, -0.1, 0, TAU); c.fill(); cizgi(c, `rgba(255,255,255,.7)`, 1.1, [-L * 0.38, -1.4], [L * 0.6, -1.2]); c.restore();
}
export function serbet(c, w, h, t) {
  sahne(c, w, h, { x: 575, y: 400, ust: 0.47, yt: 150 }, "kavgaserbet", serbetDur, (c, d, f) => {
    const X = 748, Y = 684, s = 560, u1 = arasi(t, 0.75, 1.45), u2 = arasi(t, 1.95, 2.45), kara = arasi(t, 1.8, 2.8), kx = 486, ky = 604, ka = 66, su = ky - ka * 1.12 + 5;
    odaKarart(c, [[330, 400]], 0.62); parla(c, 330, 420, 520 * titre(t), "255,170,88", 0.16);
    // Ferhad Ağa'nın eli: önce kaşığı daldırır, sonra kaldırıp gösterir
    const q0 = [-0.182, 0.26, -0.228, -0.012], q1 = [-0.262, -0.366, -0.325, -0.225], q2 = [-0.262, -0.478, -0.325, -0.262], q = q0.map((v, i) => orta(orta(v, q1[i], u1), q2[i], u2)); if (u2 >= 1) { q[0] += Math.sin(t * 1.3) * 0.003; q[1] += Math.sin(t * 1.7) * 0.003; }
    drawTalker(c, X, Y, s, "ferhad", { t, expr: "endiseli", talk: t > 4 && t < 5.9 ? 1 : 0, gaze: t > 3.6 ? 0 : -1, gesture: 0, eller: [[...q, "fist"], null] });
    tabaka(c, "kavgasini", siniDur); samdan(c, 330, 602, 118, 46); kase(c, kx, ky, ka, 1, kat("#a8182c", "#4a1220", kara * 0.6));
    { const a0 = Math.atan2(q[1] - q[3], q[0] - q[2]), wx = X + q[0] * s + Math.cos(a0) * s * 0.07, wy = Y + q[1] * s + Math.sin(a0) * s * 0.07, a = orta(orta(2.1, 2.4, u1), 2.82, u2), L = orta(128, 112, u2); if (u1 > 0.02) { c.save(); if (t > 1.05 && t < 2.3) { c.beginPath(); c.rect(0, 0, FW, su); c.clip(); } kasik(c, wx, wy, a, L, kara); c.restore(); drawHand(c, X + q[0] * s, Y + q[1] * s, a0, s * 0.175, "fist", { skin: "#c9926c", side: 1 }); }
      if (t > 2.2 && t < 4.4) for (let i = 0; i < 4; i++) { const z = t - 2.3 - i * 0.42; if (z < 0 || z > 0.5) continue; const bx = wx + Math.cos(a) * (L + 18), by = wy + Math.sin(a) * (L + 18) + 9, D = by + 420 * z * z; if (D < su) oval(c, "#5a1424", bx, D, 2.4, 4); } if (t > 1.3 && t < 3.4) { const z = (t * 1.4) % 1; c.strokeStyle = `rgba(255,210,200,${0.4 * (1 - z)})`; c.lineWidth = 1.6; c.beginPath(); c.ellipse(kx, su, ka * 0.8 * z, ka * 0.1 * z, 0, 0, TAU); c.stroke(); } }
    carp(c, yuva(c, 330, 430, 900, [[0, "#fff2da"], [0.32, "#f2c8a0"], [0.62, "#c0909a"], [1, "#6a587e"]])); mum(c, 330, 433, 15, t); parla(c, 330, 420, 300 * titre(t), "255,176,96", 0.26); parla(c, 360, 606, 190, "255,190,110", 0.16);
  });
}

// ============================================================ 6. Yemin: şehzade gece odasında yalnız; aklındaki taht duvarda belirir
function yeminDur(c) { odaGece(c, { pen: 1010, nis: null, tur: 0, duvar: "#cdb990", kusak: "#1f3f3a" }); }
const HAYAL = (x, y, q) => c => { c.save(); c.translate(x, y); c.scale(q, q); c.translate(-500, -566); altinTaht(c); c.restore(); c.save(); c.globalCompositeOperation = "destination-in"; c.fillStyle = yuva(c, x, y - 150 * q, 330 * q, [[0, "#000"], [0.55, "rgba(0,0,0,.92)"], [1, "rgba(0,0,0,0)"]]); c.fillRect(0, 0, FW, FH); c.restore(); };
export function yemin(c, w, h, t) {
  sahne(c, w, h, { x: 600, y: 400, ust: 0.5, yt: 100 }, "kavgayemin", yeminDur, (c, d, f) => {
    const dar = darMi(f), s = boyu(f, 0.94), x = dar ? 690 : 800, y = f.y + f.vh * 1.08, tx = dar ? 420 : 372, k = arasi(t, 0.1, 1.5), a = azHareket() ? 0.42 : 0.4 + 0.07 * Math.sin(t * 1.7);
    odaKarart(c, [[f.x + f.vw * 0.32, 700]]); parla(c, tx, 330, 420, "255,180,80", 0.17 * k); c.save(); c.globalAlpha *= a * k; c.globalCompositeOperation = "screen"; c.translate(Math.sin(t * 0.7) * 3, Math.sin(t * 0.9) * 3); tabaka(c, dar ? "kavgahayaldar" : "kavgahayal", HAYAL(tx, 560, 1.5)); c.restore();
    for (let i = 0; i < 22; i++) { const u = (t * 0.13 + rs(i)) % 1; oval(c, `rgba(255,214,130,${0.55 * k * Math.sin(u * Math.PI)})`, tx - 190 + rs(i * 3) * 380 + Math.sin(u * 5 + i) * 12, 600 - u * 420, 1.8, 1.8); }
    drawTalker(c, x, y, s, "sen", { t, look: princeLook(16), expr: "dusunceli", dir: -1, gaze: 0.8 }); carp(c, yatay(c, f.x, f.x + f.vw, "#ffdcb0", [0.55, "#e6b496"], [1, "#7a6484"])); parla(c, f.x + f.vw * 0.3, f.y + f.vh * 1.02, f.vh * 0.8 * titre(t), "255,150,64", 0.3);
  });
}
