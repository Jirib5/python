// kosuart.js (2.71): Porsuk çayırının resimleri. At koşusu (race.js), cirit (cirit.js) ve koşu duyurusu (cagriresim.js) aynı yeri gösterir:
// uzakta dağın eteğinde Kütahya, önünde dere ile kavaklar, sonra çiğnenmiş koşu yolu, ip gerili kazıklar, otağlar ve seyirciler. Uzak olan yavaş, yakın olan hızlı kayar.
// b: öndeki atın hizasında bir metrenin boyu (olcu). Durağan olan her şey bir kez boyanır, sonra yalnız kayar.
import * as M from "./mimari.js";
import { kasaba, mevsimAdi } from "./kutahya.js";
import { KIR, mvs, demet, kagni } from "./acikart.js";
import { cadir, sancakCiz, tugCiz } from "./cadirart.js";
import { person } from "./life.js";
import { seated } from "./oturan.js";
import { halktan, TAKIM } from "./filmkit.js";
import { flatHorse } from "./flat.js";
import { daylight } from "./art.js";
import { siradan } from "./atcins.js";
import { kopek, koyun } from "./hayvanart.js";
import { drawHand } from "./el.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, koyu, acik, kat, rs } = M, TAU = Math.PI * 2;
export const olcu = (w, h) => Math.min(h * 0.19, w * (w < 560 ? 0.19 : 0.14)) / 1.88;

// ---------- depo: çizilmiş parçalar; ekranın boyu ya da mevsim değişince boşalır
const DEPO = new Map(); let BOYUT = "";
const sik = () => Math.min(2, window.devicePixelRatio || 1);
const kur = (w, h) => { const a = w + "x" + h + "|" + mevsimAdi(); if (a !== BOYUT) { BOYUT = a; DEPO.clear(); } };
export const bosalt = () => { DEPO.clear(); BOYUT = ""; };
const tuval = (w, h, q, f) => { const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil(w * q)); cv.height = Math.max(1, Math.ceil(h * q)); const g = cv.getContext("2d"); g.scale(q, q); g.lineJoin = g.lineCap = "round"; f(g); return cv; };
const sakla = (ad, f) => { let k = DEPO.get(ad); if (!k) { if (DEPO.size > 170) DEPO.clear(); k = f(); DEPO.set(ad, k); } return k; };
// n kareli parça: g = [sol, üst, sağ, alt] payı; (x, y) kişinin bastığı yer
function kare(c, ad, n, u, x, y, g, ciz) {
  const i = Math.floor((((u % 1) + 1) % 1) * n) % n, w = g[0] + g[2], h = g[1] + g[3], k = sakla(ad + "|" + i + "|" + Math.round(g[1] * 4), () => tuval(w, h, sik() * 1.1, z => { z.translate(g[0], g[1]); ciz(z, i / n); })); c.drawImage(k, x - g[0], y - g[1], w, h);
}
// döner şerit: sağ ucu sol ucuna karışarak biter, böylece dönünce ek yeri görünmez
function serit(W, V, y0, y1, q, ciz, ust) {
  const T = tuval(W + V, y1 - y0, q, g => { g.translate(0, -y0); ciz(g, W + V); }), solma = (g, a, b) => { const r = g.createLinearGradient(0, 0, V, 0); r.addColorStop(0, `rgba(0,0,0,${a})`); r.addColorStop(1, `rgba(0,0,0,${b})`); g.fillStyle = r; g.fillRect(0, 0, V, y1 - y0); };
  const P = tuval(V, y1 - y0, q, g => { g.drawImage(T, -W, 0, W + V, y1 - y0); g.globalCompositeOperation = "destination-in"; solma(g, 1, 0); });
  return tuval(W, y1 - y0, q, g => { g.drawImage(T, 0, 0, W + V, y1 - y0); g.globalCompositeOperation = "destination-out"; solma(g, 1, 0); g.globalCompositeOperation = "lighter"; g.drawImage(P, 0, 0, V, y1 - y0); g.globalCompositeOperation = "source-over"; if (ust) { g.translate(0, -y0); ust(g); } });
}
const kaydir = (c, k, W, H, y, w, off) => { const o = ((off % W) + W) % W; for (let X = -o; X < w + 24; X += W) c.drawImage(k, X, y, W, H); if (o < 24) c.drawImage(k, -o - W, y, W, H); };

// ---------- bitkiler
export function kavak(c, x, y, h, mv, toh) {   // Porsuk kavağı: ince uzun, dalları göğe toplanmış
  const g = "#7a6a56"; c.fillStyle = yatay(c, x - h * 0.016, x + h * 0.016, acik(g, 0.2), koyu(g, 0.3)); c.beginPath(); c.moveTo(x - h * 0.016, y); c.lineTo(x - h * 0.006, y - h * 0.6); c.lineTo(x + h * 0.006, y - h * 0.6); c.lineTo(x + h * 0.016, y); c.fill();
  if (mv === "kis") { c.strokeStyle = g; for (let i = 0; i < 30; i++) { const v = 0.16 + i * 0.027, d = i % 2 ? 1 : -1, L = h * (0.05 + 0.15 * (1 - v)) * (0.8 + rs(i + toh) * 0.4); c.lineWidth = Math.max(0.4, h * 0.006 * (1.3 - v)); c.beginPath(); c.moveTo(x, y - h * v); c.quadraticCurveTo(x + d * L * 0.42, y - h * v - L * 0.35, x + d * L * 0.46, y - h * v - L * 1.1); c.stroke(); } return; }
  const T = mv === "guz" ? ["#8a661c", "#c6962a", "#eccb5e"] : ["#2f5029", "#527d38", "#8db259"], en = v => h * 0.078 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(Math.max(0, (v - 0.1) / 0.9), 0.62))), 0.75);
  c.fillStyle = koyu(T[0], 0.12); c.beginPath(); for (let i = 0; i <= 14; i++) { const v = 0.1 + i * 0.9 / 14; c.lineTo(x - en(v) * (0.9 + rs(i + toh) * 0.14), y - h * v); } for (let i = 14; i >= 0; i--) { const v = 0.1 + i * 0.9 / 14; c.lineTo(x + en(v) * (0.9 + rs(i * 3 + toh) * 0.14), y - h * v); } c.fill();
  for (let k = 0; k < 3; k++) for (let i = 0; i < [70, 84, 52][k]; i++) { const v = 0.13 + rs(i * 3 + k * 41 + toh) * 0.84, X = x + (rs(i * 7 + k * 17 + toh) * 2 - 1) * en(v) * (1 - k * 0.2) - k * en(v) * 0.24; oval(c, kat(T[k], T[Math.min(2, k + 1)], rs(i + k) * 0.5), X, y - h * v, h * 0.011, h * 0.02, rs(i) * 0.5 - 0.25); }
}
const ot = (c, x, y, l, r, n = 4) => { c.strokeStyle = r; c.beginPath(); for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 1.1 + (rs(x + i) - 0.5) * 0.3, L = l * (0.7 + rs(x * 3 + i) * 0.5); c.moveTo(x + (i - n / 2) * l * 0.08, y); c.quadraticCurveTo(x + Math.sin(a) * L * 0.35, y - L * 0.6, x + Math.sin(a) * L, y - Math.cos(a) * L); } c.stroke(); };
const cali = (c, x, y, r, mv, i) => { const kar = mv === "kis", T = kar ? ["#8b97a0", "#dfe7ec", "#ffffff"] : mv === "guz" ? ["#6a4c22", "#a06c2c", "#c8984a"] : ["#33522c", "#4f7a38", "#7fa552"]; oval(c, "rgba(20,26,14,.2)", x + r * 0.2, y + r * 0.1, r * 1.3, r * 0.28); for (let k = 0; k < 3; k++) for (let j = 0; j < 6 - k; j++) { const a = rs(i * 5 + j * 3 + k) * TAU; oval(c, T[k], x + Math.cos(a) * r * (0.6 - k * 0.14) - k * r * 0.1, y - r * (0.46 + k * 0.16) + Math.sin(a) * r * 0.24, r * (0.48 - k * 0.1), r * (0.38 - k * 0.08)); } };

// ---------- uzak ve orta manzara. off: kameranın yerde aldığı yol (birim); uzak şerit onun yüzde yedisi, dere boyu beşte biri kadar kayar
export function ufuk(c, w, h, off, tur = "kosu", hor = 0.525) {
  kur(w, h); const s = mevsimAdi(), kar = s === "kis", mv = mvs(s), R = KIR[s], b = Math.min(w, h), q = sik(), y = h * hor, boy = b * 0.33, E = b * 0.084, alt = h * (hor + 0.075);
  const W = Math.round(Math.max(w * 1.6, b * 3)), V = Math.round(b * 0.42), ust = y - boy * 1.12, tarla = kar ? ["#f4f7f9", "#dbe4ea", "#cbd6de"] : s === "bahar" ? ["#8db861", "#b6cf83", "#a88a5e", "#6f9c4c"] : s === "yaz" ? ["#dcb75c", "#c9a94e", "#a9ad62", "#b89668"] : ["#b98d4e", "#8f6b43", "#c8a45c", "#9a8450"];
  const A = sakla("uzak" + tur, () => serit(W, V, ust, alt, q, (g, X1) => {
    kasaba(g, { x0: -4, x1: X1 + 4, y, tepe: y - boy, ev: E, sira: 3, cami: W * (tur === "cirit" ? 0.66 : 0.5), s, toh: tur === "cirit" ? 5 : 3 });
    kut(g, dusey(g, y, alt, kat(R.cayir[0], R.toprak[0], 0.35), R.cayir[0]), 0, y + 1, X1, alt - y);
    for (let i = 0; i < 44; i++) { const u = rs(i * 3 + 1), Y = y + 2 + u * (alt - y) * 0.7, L = b * (0.14 + rs(i * 7) * 0.3) * (0.6 + u), H = (alt - y) * (0.06 + u * 0.12), X = rs(i * 11 + 5) * X1, r = tarla[i % tarla.length]; cokgen(g, r, [[X, Y], [X + L, Y], [X + L * 1.08, Y + H], [X + L * 0.02, Y + H]]); for (let k = 1; k < 4; k++) cizgi(g, koyu(r, 0.16), 0.5, [X + L * 0.01, Y + H * k / 4], [X + L * 1.04, Y + H * k / 4]); }
    for (let i = 0; i < 70; i++) cali(g, rs(i * 13 + 2) * X1, y + 3 + rs(i * 5) * (alt - y) * 0.5, b * (0.006 + rs(i) * 0.007), mv, i);
  }, g => { for (const [u, k] of [[0.1, 0.2], [0.34, 0.24], [0.62, 0.21], [0.86, 0.18]]) M.agac(g, V * u, y + 3, b * k, mv, 3 + u * 40 | 0); for (let i = 0; i < 9; i++) cali(g, V * (0.02 + i * 0.12), y + 5, b * 0.018, mv, i); }));
  kaydir(c, A, W, alt - ust, ust, w, off * 0.07);
  // dere boyu: Porsuk'un parıltısı, söğütlü kavaklı kıyı
  const W2 = Math.round(Math.max(w * 2.3, b * 3.2)), ya = h * (hor + 0.024), yb = h * (hor + 0.038), u2 = ya - b * 0.36, a2 = h * (hor + 0.085);
  const B = sakla("orta" + tur, () => tuval(W2, a2 - u2, q, g => {
    g.translate(0, -u2); const at = (X, r, f) => { for (const d of [0, -W2, W2]) if (X + d + r > 0 && X + d - r < W2) { g.save(); g.translate(X + d, 0); f(); g.restore(); } }, dal = (x, k, a, f) => Math.sin(x / W2 * TAU * k + f) * a, ky = (Y, f) => { g.beginPath(); g.moveTo(0, a2 + 2); for (let x = 0; x <= W2; x += 5) g.lineTo(x, Y + dal(x, 5, b * 0.0035, f) + dal(x, 13, b * 0.0016, f * 2)); g.lineTo(W2, a2 + 2); g.closePath(); };
    ky(ya, 1); g.fillStyle = kar ? "#dfe8ee" : dusey(g, ya, yb, R.deniz[0], R.deniz[1]); g.fill(); for (let i = 0; i < 150; i++) { const X = rs(i * 3) * W2, Y = ya + b * 0.004 + rs(i * 7) * (yb - ya) * 0.9, L = b * (0.01 + rs(i) * 0.04); cizgi(g, i % 3 ? "rgba(255,255,255,.4)" : "rgba(30,70,86,.3)", 0.8, [X, Y], [X + L, Y]); }
    ky(yb, 4); g.fillStyle = dusey(g, yb, a2, koyu(R.cayir[1], 0.16), [0.25, R.cayir[1]], [1, kat(R.cayir[0], R.cayir[1], 0.55)]); g.fill();
    for (let i = 0; i < 120; i++) { const X = rs(i * 5 + 3) * W2, Y = yb + rs(i * 9) * b * 0.02; g.lineWidth = 0.8; at(X, 12, () => ot(g, 0, Y, b * (0.014 + rs(i) * 0.014), kar ? "#a9a08c" : i % 3 ? R.cayir[1] : koyu(R.cayir[1], 0.3), 4)); }
    const L = []; let X = b * 0.06, i = 0; while (X < W2 - b * 0.1) { const z = rs(i * 7 + (tur === "cirit" ? 50 : 3)); if (z < 0.52) { const n = 3 + (rs(i * 5) * 3 | 0); for (let k = 0; k < n; k++) L.push([X + k * b * 0.052, 0, 0.24 + rs(i * 11 + k * 3) * 0.08, i * 9 + k]); X += b * (0.052 * n + 0.2 + rs(i) * 0.3); } else if (z < 0.8) { L.push([X + b * 0.06, 1, 0.15 + rs(i * 3) * 0.05, i]); X += b * (0.3 + rs(i) * 0.26); } else { L.push([X + b * 0.08, 2, 0.05, i]); X += b * 0.34; } i++; }
    for (const [x, t, k, z] of L) at(x, b * 0.16, () => { const Y = yb + b * (0.008 + rs(z) * 0.012); oval(g, "rgba(24,30,14,.24)", b * 0.01, Y, b * (t ? 0.06 : 0.03), b * 0.006); if (!t) kavak(g, 0, Y, b * k, mv, z); else if (t === 1) M.agac(g, 0, Y, b * k, mv, z); else if (!kar) for (const d of [-0.05, 0, 0.05]) demet(g, b * d, Y + (d ? 0 : b * 0.006), b * k, false); });
    for (let j = 0; j < 60; j++) { const x = rs(j * 17 + 9) * W2; at(x, b * 0.03, () => cali(g, 0, yb + b * (0.008 + rs(j) * 0.02), b * (0.01 + rs(j * 3) * 0.012), mv, j)); }
  }));
  kaydir(c, B, W2, a2 - u2, u2, w, off * 0.2);
}

// yağmurdan kalan su: kıyısı eğri büğrü, çevresi ıslak toprak, içinde göğün ve ağaçların aksi
export function golcuk(g, x, y, a, b, i) {
  const yol = k => { g.beginPath(); for (let j = 0; j <= 18; j++) { const u = j / 18 * Math.PI * 2, q = k * (0.84 + 0.16 * Math.sin(u * 2 + i * 1.7) + 0.13 * Math.sin(u * 3 + i) + 0.05 * Math.sin(u * 7 + i * 2)), X = x + Math.cos(u) * a * q, Y = y + Math.sin(u) * b * q * (Math.sin(u) > 0 ? 1.1 : 0.9); j ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); };
  yol(1.3); g.fillStyle = "rgba(66,42,22,.34)"; g.fill(); yol(1.1); g.fillStyle = "rgba(48,30,16,.5)"; g.fill();
  const r = g.createLinearGradient(0, y - b, 0, y + b); r.addColorStop(0, "#6f6a60"); r.addColorStop(0.35, "#8c9ca6"); r.addColorStop(1, "#b9c8ce"); g.save(); yol(1); g.fillStyle = r; g.fill(); g.clip();
  oval(g, "rgba(244,250,252,.5)", x - a * 0.22, y + b * 0.16, a * 0.46, b * 0.12); oval(g, "rgba(244,250,252,.34)", x + a * 0.3, y + b * 0.5, a * 0.3, b * 0.08); g.restore();
}
// ---------- yer: çayır ve çiğnenmiş toprak yol. ust, alt: yolun kenarları (ekranın boyuna oran); izler: şeritlerin y'si · islak: yağmurda çamur ve su birikintisi
export function zemin(c, w, h, off, o = {}) {
  kur(w, h); const { bas = 0.566, ust = 0.59, alt = 0.885, izler = [], islak = 0 } = o, s = mevsimAdi(), kar = s === "kis", mv = mvs(s), R = KIR[s], b = olcu(w, h), W = Math.round(Math.max(w * 1.25, 900)), y0 = h * bas - b * 0.2, q = sik();
  const k = sakla("yer" + bas + ust + alt + islak, () => tuval(W, h + 30 - y0, q, g => {
    g.translate(0, -y0); const at = (X, r, f) => { for (const d of [0, -W, W]) if (X + d + r > 0 && X + d - r < W) { g.save(); g.translate(X + d, 0); f(); g.restore(); } }, ken = (x, f) => (Math.sin(x / W * TAU * 7 + f) * 0.6 + Math.sin(x / W * TAU * 17 + f * 3) * 0.4) * b * 0.07, [c0, c1] = R.cayir, a = h * ust, e = h * alt, n = W / b;
    const t0 = kar ? "#c9bda8" : islak ? "#a88a62" : kat(R.toprak[0], "#d8b988", 0.3), t1 = kar ? "#a8977e" : islak ? "#7c5e3e" : kat(R.toprak[0], R.toprak[1], 0.42);
    kut(g, dusey(g, h * bas, h, kat(c0, c1, 0.4), [0.3, c1], [1, koyu(c1, 0.14)]), 0, h * bas, W, h + 30 - h * bas);
    for (let i = 0; i < n * 5; i++) { const u = rs(i * 3), ust_ = i % 3 === 0, Y = ust_ ? h * bas + u * (a - h * bas) : e + u * (h - e), r = b * (0.1 + rs(i * 7) * 0.3); at(rs(i * 11 + 2) * W, r * 2, () => oval(g, i % 2 ? `rgba(255,250,190,${kar ? 0.3 : 0.1})` : "rgba(30,50,20,.1)", 0, Y, r * 1.7, r * 0.3)); }
    // yol
    const yol = (p, r) => { g.beginPath(); g.moveTo(-6, a + ken(-6, 1) - p); for (let x = -6; x <= W + 6; x += 4) g.lineTo(x, a + ken(x, 1) - p); for (let x = W + 6; x >= -6; x -= 4) g.lineTo(x, e + ken(x, 4) + p); g.closePath(); g.fillStyle = r; g.fill(); };
    yol(b * 0.05, kar ? "rgba(150,140,126,.6)" : "rgba(90,66,36,.34)"); yol(0, dusey(g, a, e, koyu(t0, 0.06), [0.12, t0], [0.8, kat(t0, t1, 0.6)], [1, t1]));
    g.save(); g.beginPath(); g.rect(0, a - b * 0.1, W, e - a + b * 0.2); g.clip();
    for (let i = 0; i < n * 9; i++) { const u = rs(i * 3 + 1), Y = a + u * (e - a), L = b * (0.4 + rs(i * 5) * 2.4) * (0.7 + u * 0.4); at(rs(i * 7 + 4) * W, L, () => { g.globalAlpha = 0.07 + rs(i) * 0.13; oval(g, i % 2 ? "#fff0cc" : "#4a3018", 0, Y, L / 2, b * (0.012 + rs(i * 9) * 0.035) * (0.7 + u * 0.5)); g.globalAlpha = 1; }); }
    for (const Y0 of izler) for (let i = 0; i < n * 7; i++) { const Y = Y0 + (rs(i * 3 + Y0) - 0.42) * b * 0.34, k2 = 0.7 + (Y - a) / (e - a) * 0.5; at(rs(i * 5 + Y0) * W, 8, () => { oval(g, "rgba(64,40,20,.34)", 0, Y, b * 0.062 * k2, b * 0.03 * k2); oval(g, t0, -b * 0.02 * k2, Y + b * 0.008, b * 0.03 * k2, b * 0.013 * k2); cizgi(g, "rgba(255,240,206,.34)", 0.7, [-b * 0.05 * k2, Y + b * 0.034 * k2], [b * 0.05 * k2, Y + b * 0.034 * k2]); }); }   // nal izleri
    for (let i = 0; i < n * 6; i++) { const u = rs(i * 13), Y = a + u * (e - a), r = b * (0.012 + rs(i * 3) * 0.022) * (0.7 + u * 0.5); at(rs(i * 17 + 6) * W, 6, () => { oval(g, "rgba(50,30,14,.3)", r * 0.4, Y + r * 0.5, r * 1.3, r * 0.5); oval(g, i % 2 ? "#b9ab92" : "#9a8a72", 0, Y, r, r * 0.7); oval(g, "rgba(255,252,236,.5)", -r * 0.3, Y - r * 0.26, r * 0.4, r * 0.24); }); }
    if (kar) for (let i = 0; i < n * 2; i++) at(rs(i * 19) * W, b, () => M.karYama(g, 0, a + rs(i * 7) * (e - a), b * (0.2 + rs(i) * 0.5), b * (0.04 + rs(i * 3) * 0.05), i)); if (islak) for (let i = 0; i < n * 0.5; i++) { const Y = a + (0.1 + rs(i * 7) * 0.8) * (e - a), r = b * (0.3 + rs(i) * 0.5); at(rs(i * 23 + 1) * W, r * 2, () => golcuk(g, 0, Y, r, r * 0.17, i)); }
    g.restore();
    // yolun iki kenarında ot, önde boylu çimen ve çiçek
    for (let i = 0; i < n * 11; i++) { const on = i % 2, X = rs(i * 3 + 8) * W, Y = on ? e + ken(X, 4) + rs(i) * b * 0.1 : a + ken(X, 1) - rs(i) * b * 0.06; g.lineWidth = Math.max(0.7, b * 0.018); at(X, 20, () => ot(g, 0, Y + b * 0.03, b * (on ? 0.16 : 0.1) * (0.7 + rs(i * 5) * 0.6), kar ? (i % 3 ? "#b3a88e" : "#8f856c") : i % 3 === 0 ? koyu(c1, 0.28) : i % 3 === 1 ? c1 : kat(c0, c1, 0.3), 4)); }
    for (let i = 0; i < n * 9; i++) { const u = rs(i * 7 + 1), X = rs(i * 5 + 2) * W, Y = e + b * 0.2 + u * (h - e); g.lineWidth = Math.max(0.8, b * 0.022); at(X, 30, () => { ot(g, 0, Y, b * (0.16 + u * 0.16), kar ? (i % 2 ? "#cfd8de" : "#a89d84") : i % 3 ? kat(c0, c1, rs(i) * 0.7) : koyu(c1, 0.24), 5); if (!kar && mv !== "guz" && i % 5 === 0) { const r = ["#c8322c", "#f4efe0", "#e0b040", "#8a5aa8"][(i / 5 | 0) % 4], yy = Y - b * (0.16 + u * 0.14); oval(g, r, 0, yy, b * 0.042, b * 0.034); oval(g, r === "#f4efe0" ? "#e0b040" : "#2a1a14", 0, yy, b * 0.014); } }); }
  }));
  kaydir(c, k, W, h + 30 - y0, y0, w, off);
}
// ---------- kazıklara gerilmiş ip; kazıkta bir bez şerit. y: kazığın bastığı yer, adim: kazık arası, b: o hizada bir metre
export function ipCek(c, w, y, off, adim, b, t) {
  const H = b * 0.82, o = ((off % adim) + adim) % adim, n0 = Math.floor(off / adim); c.lineCap = "round";
  for (let i = -1; i * adim - o < w + adim; i++) { const x = i * adim - o, x2 = x + adim, yi = y - H * 0.84, s = b * 0.16; for (const [r, e, d] of [["rgba(50,32,16,.5)", 0.05, b * 0.018], ["#d9c49a", 0.034, 0]]) { c.strokeStyle = r; c.lineWidth = Math.max(1, b * e); c.beginPath(); c.moveTo(x, yi + d); c.quadraticCurveTo((x + x2) / 2, yi + s + d, x2, yi + d); c.stroke(); } }
  for (let i = -1; i * adim - o < w + adim; i++) { const x = i * adim - o, k = n0 + i; oval(c, "rgba(20,24,10,.3)", x + b * 0.1, y, b * 0.16, b * 0.035); cizgi(c, "#4e3419", b * 0.1, [x, y], [x, y - H]); cizgi(c, "#a07a4a", b * 0.034, [x - b * 0.022, y - b * 0.06], [x - b * 0.022, y - H * 0.96]); oval(c, "#c9a674", x, y - H, b * 0.05, b * 0.022);
    const r = ["#b02a32", "#2f6a4c", "#d09a34", "#2c4a7c"][((k % 4) + 4) % 4], X = x - b * 0.03, Y = y - H * 0.86, q = t * 5 + k * 1.7; c.fillStyle = r; c.beginPath(); c.moveTo(X, Y - b * 0.05); c.quadraticCurveTo(X - b * 0.16, Y - b * 0.05 + Math.sin(q) * b * 0.05, X - b * 0.34, Y + b * 0.02 + Math.sin(q - 0.8) * b * 0.07); c.lineTo(X - b * 0.32, Y + b * 0.11 + Math.sin(q - 0.8) * b * 0.07); c.quadraticCurveTo(X - b * 0.16, Y + b * 0.06 + Math.sin(q) * b * 0.05, X, Y + b * 0.06); c.fill(); }
}
// ---------- seyirciler
const SEVIN = [4, 7, 1, 10, 11, 0], COCUK = { robe: "#c08a2c", hat: "takke", hatColor: "#a8323c", beard: null, biyik: "", sade: true };
// sevinen kişi: kolları iner kalkar (altı kare)
function sevinen(c, j, x, y, b, t, yon) {
  const cocuk = j === 4, S = b * (cocuk ? 1.24 : 1.8), u = t * (0.85 + j * 0.06) + j * 0.37; kare(c, "sv" + j + yon, 6, u, x, y, [S * 0.42, S * 1.2, S * 0.42, S * 0.08], (z, v) => { const e = 0.5 + 0.5 * Math.sin(v * TAU), e2 = 0.5 + 0.5 * Math.sin(v * TAU + 1.9); person(z, 0, 0, S, { ...halktan(SEVIN[j], 2.2), ...(cocuk ? { ...COCUK, cocuk: true } : {}), dir: yon, t: 2.2, expr: "mutlu", armTo: [0.235 + e * 0.02, -0.86 - e * 0.13], backTo: [-0.2 - e2 * 0.03, -0.84 - e2 * 0.13], frontPose: "open", backPose: "open" }); });
}
// davul ile zurna: bitişte çalarlar
const VUR = v => v < 0.18 ? 1 - v / 0.18 : v > 0.7 ? Math.min(1, (v - 0.7) / 0.2) : 0;
function davulZurna(c, x, y, b, t, yon) {
  const S = b * 1.8; kare(c, "davul" + yon, 6, t / 0.62, x, y, [S * 0.5, S * 1.08, S * 0.6, S * 0.08], (z, v) => { z.scale(yon, 1); const k = VUR(v), ey = -0.62 - 0.14 * (1 - k); person(z, 0, 0, S, { act: "stand", robe: "#b8862e", trim: "#f0d68a", sash: "#2f5a7a", inner: "#efe3c8", hat: "sarik", hatColor: "#a8323c", skin: "#c98f66", beard: "#2a1a10", beardLen: 0.4, sade: true, dir: 1, t: 2, armTo: [0.16, ey], backTo: [0.25, -0.64] });
    const X = 0.2 * S, Y = -0.46 * S, r = 0.165 * S; cizgi(z, "#4a2a18", S * 0.018, [-0.06 * S, -0.78 * S], [X - r * 0.5, Y - r * 0.8]); oval(z, "#7a1f2b", X + S * 0.02, Y, r * 1.05, r * 1.08); oval(z, "#c9a24a", X, Y, r * 1.03, r * 1.06); oval(z, "#f0e4c6", X, Y, r * 0.94); const hx = 0.16 * S, hy = ey * S, tx = X + r * 0.05, ty = Y - r * 1.5 + r * 1.4 * k; cizgi(z, "#5a3418", S * 0.024, [hx, hy], [tx, ty]); oval(z, "#8a5a30", tx, ty, S * 0.034, S * 0.03); drawHand(z, hx, hy, 0.6, S * 0.1, "fist", { skin: "#c98f66", side: 1 }); });
  kare(c, "zurna" + yon, 1, 0, x + yon * b * 1.35, y - b * 0.05, [S * 0.5, S * 1.05, S * 0.5, S * 0.08], z => { z.scale(yon, 1); person(z, 0, 0, S, { act: "stand", robe: "#3f6a4a", ustRenk: "#a8782e", kilik: "yelek", hat: "sarik", hatColor: "#8a2430", beard: "#2a1a10", beardLen: 0.2, dir: 1, t: 2, seed: 63, sade: true, armTo: [0.19, -0.755], backTo: [0.24, -0.71] }); const p = (u, v) => [u * S, v * S]; cizgi(z, "#5a2e14", S * 0.02, p(0.066, -0.872), p(0.27, -0.7)); cizgi(z, "#a8683a", S * 0.011, p(0.066, -0.872), p(0.27, -0.703)); cokgen(z, "#a8683a", [p(0.262, -0.72), p(0.345, -0.69), p(0.3, -0.615), p(0.252, -0.688)]); for (const a of [[0.185, -0.765], [0.236, -0.722]]) drawHand(z, ...p(...a), 0.7, S * 0.085, "fist", { skin: "#c98f66", side: 1 }); });
}
// otağların önünde toplanan halk. x: kümenin ortası · yon: baktıkları yan · son: bitiş (davul zurna, tuğ)
const DURAN = [[-7.3, 0.02, 3], [-5.1, -0.06, 0], [-2.7, -0.08, 6], [-0.5, -0.04, 5], [2.4, -0.08, 2], [4.5, -0.02, 9], [7.2, -0.04, 8]];
export function seyirci(c, x, y, b, t, renk, o = {}) {
  const { yon = 1, son = 0, w = 1e9 } = o, kar = mevsimAdi() === "kis"; if (x < -b * 13 || x > w + b * 13) return;
  kare(c, "halk" + renk + yon, 1, 0, x, y, [b * 9.4, b * 5.4, b * 9.4, b * 0.4], z => {
    cadir(z, -b * 5.5, -b * 0.3, b * 3.5, { a: renk, b: koyu(renk, 0.2), kar }); cadir(z, b * 5.9, -b * 0.3, b * 3.3, { a: "#ece0c6", b: "#d2bf98", kar }); cadir(z, b * 0.2, -b * 0.42, b * 4.8, { a: "#f0e6cf", b: renk, desen: koyu(renk, 0.1), sacak: renk, tente: true, n: 11, kar });
    for (const [X, Y, i] of DURAN) { oval(z, "rgba(20,24,10,.26)", X * b, Y * b, b * 0.34, b * 0.05); person(z, X * b, Y * b, b * 1.8, { ...halktan(i, 2.4), dir: yon, t: 2.4 }); }
    for (const [X, r, d] of [[-6.5, "#3f6a8a", 1], [5.5, "#8a3a5a", -1]]) person(z, X * b, b * 0.08, b * 1.12, { act: "stand", ...COCUK, robe: r, cocuk: true, dir: yon * d, t: 2.4, seed: X }); });
  const P = [-8.3, -4, -1.6, 1.4, 3.5, 6.3]; P.forEach((X, j) => { oval(c, "rgba(20,24,10,.24)", x + X * b, y + b * 0.14, b * 0.34, b * 0.05); sevinen(c, j, x + X * b, y + b * 0.14, b, t, yon); });
  sancakCiz(c, x - b * 9, y, b * 4.4, t, renk, { dir: -1 }); if (son) { tugCiz(c, x - b * 3.1, y - b * 0.1, b * 3.6, t, { al: 1 }); davulZurna(c, x + b * 8.6, y + b * 0.16, b, t, yon); }
}
// yol boyunda tek tük: saman kağnısı, sürü, atlı sipahiler, ağaç altında oturanlar, harman yeri, saka
export const KENAR = 6;
export function kenarda(c, i, x, y, b, t, w = 1e9) {
  const n = ((i % KENAR) + KENAR) % KENAR, s = mevsimAdi(), kar = s === "kis", mv = mvs(s), S = b * 1.8; if (x < -b * 6 || x > w + b * 6) return;
  kare(c, "kenar" + n, 1, 0, x, y, [b * 5.4, b * 6.2, b * 5.4, b * 0.5], z => {
    const kisi = (X, Y, j, o) => { oval(z, "rgba(20,24,10,.26)", X * b, Y * b, b * 0.34, b * 0.05); person(z, X * b, Y * b, S, { ...halktan(j, 2.4), t: 2.4, ...o }); }, koy = (X, Y, j, o) => seated(z, X * b, Y * b, S * 0.82, { ...halktan(j, 2.4), act: undefined, t: 2.4, cushion: false, ...o });
    if (n === 0) { kagni(z, -b * 1.1, 0, b, 0, { yuk: "saman", dur: true, r1: "boz", r2: "kizil" }); kisi(-3.3, 0.06, 8, { dir: 1, armTo: [0.318, -0.755] }); }
    else if (n === 1) { [[-3.3, -0.3, "ak", 1, "otla"], [-1.9, -0.36, "ala", -1, "dur"], [-0.4, -0.3, "ak", 1, "otla"], [1.2, -0.36, "kara", 1, "otla"], [-2.6, 0.06, "ak", -1, "otla"], [-0.9, 0.1, "ak", 1, "dur"], [0.7, 0.08, "ala", -1, "otla"]].forEach(([X, Y, r, d, p], j) => koyun(z, X * b, Y * b, b / 100, j * 0.7, { renk: r, dir: d, poz: p })); kopek(z, 2.3 * b, 0.04 * b, b / 100, 1, { poz: "otur", renk: "karakulak", dir: -1 }); kisi(3.5, 0, 8, { dir: -1, kilik: "aba", ustRenk: "#d8ccb0", armTo: [0.2, -0.62], frontPose: "fist" }); cizgi(z, "#6a4424", b * 0.06, [3.5 * b - S * 0.21, 0], [3.5 * b - S * 0.19, -S * 0.86]); }
    else if (n === 2) for (const [X, k, d, hat, r] of [[-1.7, 3, 1, "sipahi", "#2f5a7a"], [1.7, 7, 1, null, "#7a2430"]]) { oval(z, "rgba(20,24,10,.3)", X * b, 0, b * 1.1, b * 0.1); flatHorse(z, X * b, 0, b * 1.88, 1.2, { ...siradan(k), dir: d, tack: TAKIM.aga, rider: { robe: r, trim: "#e0b64c", sash: "#c8a24a", ...(hat ? { head: hat } : { hat: "sarik" }), beard: "#2a1a10", beardLen: 0.5 } }); }
    else if (n === 3) { M.agac(z, 0, -b * 0.3, b * 5.6, mv, 4); M.hali(z, -b * 2.1, -b * 0.16, b * 4.2, b * 0.42, "#8a2a32", { lac: "#24406e", kenar: 0.2 }); koy(-1.3, 0.1, 5, { dir: 1, pose: "talk" }); koy(0.1, 0.06, 2, { dir: -1 }); koy(1.4, 0.1, 10, { dir: -1, el: "diz" }); }
    else if (n === 4) { if (kar) for (const X of [-2.4, -0.6]) { oval(z, "#c9a860", X * b, -b * 0.5, b * 0.9, b * 0.9); M.karYama(z, X * b, -b * 1.1, b * 0.8, b * 0.34, 3); } else for (const [X, Y] of [[-3.3, -0.3], [-1.9, -0.34], [-2.6, 0.02], [-0.5, -0.1]]) demet(z, X * b, Y * b, b * 1.15, false); kisi(1, 0.04, 6, { dir: -1 }); kisi(2, 0.06, 9, { dir: -1 }); person(z, 2.9 * b, b * 0.1, b * 1.1, { act: "stand", ...COCUK, robe: "#3f6a8a", cocuk: true, dir: -1, t: 2.4 }); }
    else { kisi(-2.1, 0, 7, { act: "carry", amp: 0, yuk: "kirba", dir: 1 }); kisi(-0.7, 0.05, 0, { dir: -1 }); kisi(1.2, 0, 1, { act: "carry", amp: 0, yuk: "tabla", dir: -1 }); kisi(2.6, 0.06, 3, { dir: -1 }); } });
  if (n !== 2) for (const [X, j] of n % 2 ? [[4.4, 0]] : [[3.9, 1], [4.8, 4]]) { oval(c, "rgba(20,24,10,.24)", x + X * b, y + b * 0.1, b * 0.34, b * 0.05); sevinen(c, j, x + X * b, y + b * 0.1, b, t, -1); }
}
// ---------- menzil taşı: kalan arşın yazılı, başı sivri taş
export function menzilTasi(c, x, y, b, yazi) {
  const H = b * 1.05, w = Math.max(b * 0.5, yazi.length * b * 0.15 + b * 0.16); kare(c, "tas" + yazi, 1, 0, x, y, [w, H * 1.1, w, b * 0.2], z => { oval(z, "rgba(20,24,10,.34)", b * 0.1, 0, w * 0.66, b * 0.07); const yol = e => { z.beginPath(); z.moveTo(-w / 2 + e, 0); z.lineTo(-w / 2 + e, -H * 0.72 + e * 0.4); z.quadraticCurveTo(-w * 0.34, -H * 0.9, 0, -H + e); z.quadraticCurveTo(w * 0.34, -H * 0.9, w / 2 - e, -H * 0.72 + e * 0.4); z.lineTo(w / 2 - e, 0); z.closePath(); }; yol(0); z.fillStyle = yatay(z, -w / 2, w / 2, "#f4ead2", [0.7, "#dccfae"], [1, "#a8987a"]); z.fill(); z.strokeStyle = "rgba(90,70,44,.6)"; z.lineWidth = Math.max(0.8, b * 0.02); z.stroke(); yol(b * 0.05); z.strokeStyle = "rgba(120,96,60,.4)"; z.stroke(); for (let i = 0; i < 14; i++) oval(z, "rgba(90,70,40,.16)", (rs(i) - 0.5) * w * 0.8, -rs(i * 3) * H * 0.7, b * 0.02, b * 0.012); for (let i = 0; i < 4; i++) { z.lineWidth = Math.max(0.8, b * 0.02); ot(z, (i - 1.5) * w * 0.3, b * 0.02, b * 0.14, "#6a8444", 3); } z.font = `700 ${b * 0.31}px Spectral, Georgia, serif`; z.textAlign = "center"; z.textBaseline = "middle"; z.fillStyle = "rgba(255,250,232,.8)"; z.fillText(yazi, b * 0.012, -H * 0.49 + b * 0.014); z.fillStyle = "#3a2716"; z.fillText(yazi, 0, -H * 0.49); });
}
// ---------- yere dökülmüş kireç çizgi: (x, y0)'dan öne doğru eğik iner
export function kirec(c, x, y0, y1, egim, b, renk = "rgba(252,248,236,.86)") { c.fillStyle = renk; c.beginPath(); const n = 9, e = b * 0.07; for (let i = 0; i <= n; i++) { const u = i / n; c.lineTo(x + egim * u - e * (0.8 + rs(i * 3) * 0.5), y0 + (y1 - y0) * u); } for (let i = n; i >= 0; i--) { const u = i / n; c.lineTo(x + egim * u + e * (0.8 + rs(i * 5) * 0.5), y0 + (y1 - y0) * u); } c.fill(); }
export function bitisDiregi(c, x, y, b, t) { oval(c, "rgba(20,24,10,.3)", x + b * 0.1, y, b * 0.3, b * 0.05); sancakCiz(c, x, y, b * 4, t, "#b02a32"); }

// ---------- engeller yolu boydan boya keser. X(y): engelin o satırdaki yeri (sıfırdan) · ust, alt: yolun kenarları
// örme çit: kazıklara sarılmış dallar, üstünde çalı ve alacalı bez; hendek: taş kenarlı su. Yolun üst kenarında uyarı flaması: çitte al, hendekte mavi
export function engel(c, x, ust, alt, egim, b, tur, t) {
  const X = v => egim * v, Y = v => ust + (alt - ust) * v, K = v => b * (0.78 + 0.24 * v), s = mevsimAdi(), kar = s === "kis", R = KIR[s];
  kare(c, "engel" + tur, 1, 0, x, ust, [b * 1.2, b * 1.5, egim + b * 1.6, alt - ust + b * 0.5], z => { z.translate(0, -ust);
    if (tur === "hendek") {
      const E = (v, d) => [X(v) + d * K(v), Y(v)], serit = (d0, d1, r) => { z.fillStyle = r; z.beginPath(); for (let i = 0; i <= 14; i++) { const v = i / 14; z.lineTo(...E(v, -d0 - rs(i * 3) * 0.06)); } for (let i = 14; i >= 0; i--) { const v = i / 14; z.lineTo(...E(v, d1 + rs(i * 7) * 0.06)); } z.fill(); };
      serit(0.62, 0.62, "rgba(70,48,24,.55)"); serit(0.5, 0.48, dusey(z, ust, alt, "#5a4226", "#3c2a18")); serit(0.4, 0.36, kar ? dusey(z, ust, alt, "#c8dae4", "#9db6c4") : dusey(z, ust, alt, "#8fb8c4", [0.5, "#4f8a9e"], [1, "#2f6478"])); for (let i = 0; i < 22; i++) { const v = rs(i * 3), d = (rs(i * 7) - 0.5) * 0.5, L = K(v) * (0.08 + rs(i) * 0.14); cizgi(z, i % 3 ? "rgba(255,255,255,.5)" : "rgba(20,50,64,.4)", Math.max(0.8, b * 0.02), [E(v, d)[0], Y(v)], [E(v, d)[0] + L, Y(v)]); }
      for (const d of [-1, 1]) for (let i = 0; i <= 11; i++) { const v = i / 11, k = K(v), [px, py] = E(v, d * 0.5 + (rs(i * 5 + d) - 0.5) * 0.08), r = k * (0.1 + rs(i * 3 + d) * 0.05); oval(z, "rgba(30,18,8,.4)", px + r * 0.2, py + r * 0.4, r * 1.2, r * 0.5); oval(z, kar ? "#eef3f6" : ["#a89c86", "#8f8470", "#bdb198"][(i + (d > 0 ? 1 : 0)) % 3], px, py, r * 1.1, r * 0.72, rs(i) - 0.5); oval(z, "rgba(255,252,236,.5)", px - r * 0.3, py - r * 0.28, r * 0.5, r * 0.2); z.lineWidth = Math.max(0.8, b * 0.02); if (i % 2) ot(z, px + d * k * 0.14, py + k * 0.04, k * 0.16, kar ? "#a89d84" : koyu(R.cayir[1], 0.1), 4); }
    } else {
      const H = v => K(v) * 0.92, P = (v, f, d = 0) => [X(v) + d * K(v), Y(v) - H(v) * f]; z.fillStyle = "rgba(40,26,10,.3)"; z.beginPath(); z.moveTo(...P(0, 0)); z.lineTo(X(0) + b * 0.5, ust + b * 0.05); z.lineTo(X(1) + b * 0.62, alt + b * 0.06); z.lineTo(...P(1, 0)); z.fill();
      for (let r = 0; r < 8; r++) { const f = 0.08 + r * 0.115, N = 16; for (const [renk, e, d] of [["#3a2614", 0.1, 0.012], [["#8a6238", "#a67c4a", "#75502c"][r % 3], 0.074, 0]]) { z.strokeStyle = renk; z.lineWidth = b * e; z.beginPath(); for (let i = 0; i <= N; i++) { const p = P(i / N, f - d, ((i + r) % 2 ? 1 : -1) * 0.035); i ? z.lineTo(...p) : z.moveTo(...p); } z.stroke(); } cizgi(z, "rgba(255,230,180,.34)", b * 0.016, P(0.02, f + 0.03, -0.03), P(0.98, f + 0.03, -0.03)); }
      for (let i = 0; i <= 5; i++) { const v = i / 5; cizgi(z, "#432a14", K(v) * 0.11, P(v, -0.02), P(v, 1.08)); cizgi(z, "#b08a58", K(v) * 0.034, P(v, 0.04, -0.03), P(v, 1.04, -0.03)); oval(z, "#d0ac78", ...P(v, 1.09), K(v) * 0.055, K(v) * 0.028); }
      for (let i = 0; i < 64; i++) { const v = rs(i * 3), k = K(v), [px, py] = P(v, 0.98 + rs(i * 5) * 0.16, (rs(i * 7) - 0.5) * 0.34); if (kar) { z.lineWidth = Math.max(0.7, k * 0.02); ot(z, px, py, k * 0.16, "#6a543c", 3); if (i % 3 === 0) oval(z, "#f8fbfd", px, py - k * 0.02, k * 0.07, k * 0.035); } else oval(z, [koyu(R.cayir[1], 0.34), "#4a7434", "#6f9a48"][i % 3], px, py, k * 0.07, k * 0.045, rs(i) * 3); }
      for (let i = 0; i < 5; i++) { const v = 0.1 + i * 0.2, k = K(v), [px, py] = P(v, 1.02, -0.05); for (const [d, r] of [[0, "#c02c34"], [0.1, "#f6efdd"]]) { z.fillStyle = r; z.beginPath(); z.moveTo(px + d * k, py); z.lineTo(px + d * k + k * 0.09, py); z.lineTo(px + d * k + k * 0.07, py + k * 0.42); z.lineTo(px + d * k + k * 0.03, py + k * 0.36); z.lineTo(px + d * k - k * 0.02, py + k * 0.42); z.fill(); } oval(z, "#8a1f28", px + k * 0.08, py, k * 0.06, k * 0.045); } } });
  const fx = x - b * 0.95, fy = ust - b * 0.06, r = tur === "hendek" ? "#2c5f96" : "#c02c34"; cizgi(c, "#4a2e18", b * 0.06, [fx, fy], [fx, fy - b * 1.5]); oval(c, "#dcae4c", fx, fy - b * 1.54, b * 0.05); c.fillStyle = r; c.beginPath(); c.moveTo(fx, fy - b * 1.46); for (let i = 1; i <= 5; i++) c.lineTo(fx + i * b * 0.15, fy - b * (1.46 - i * 0.045) + Math.sin(t * 7 - i) * b * 0.03); for (let i = 5; i >= 0; i--) c.lineTo(fx + i * b * 0.15, fy - b * (0.92 + i * 0.045) + Math.sin(t * 7 - i) * b * 0.03); c.fill();
}
// ---------- attan düşen: yere oturmuş, eli belinde
export function dusen(c, x, y, s, look, t) { oval(c, "rgba(50,32,14,.3)", x, y, s * 0.34, s * 0.05); seated(c, x, y, s, { ...look, t, oturus: "dik", cushion: false, expr: "uzgun", el: "diz" }); }
// ---------- ikindiden akşama inen ışık; oyunun bütün resmine en son vurur
export function aksamTon(c, w, h, m) { const d = daylight(m); if (d > 0.96) return; const q = (a, b) => Math.round(a + (b - a) * d); c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = `rgb(${q(112, 255)},${q(100, 255)},${q(158, 255)})`; c.fillRect(0, 0, w, h); c.restore(); }
// ---------- geri sayım sürerken parçaları birer birer boyar: koşu başlayınca takılmaz
export function hazirlik(w, h, b, renkler) {
  const k = document.createElement("canvas"); k.width = k.height = 1; const c = k.getContext("2d"), L = []; for (const [r, yon, son] of renkler) L.push(() => seyirci(c, 0, 0, b, 0, r, { yon, son })); for (let i = 0; i < KENAR; i++) L.push(() => kenarda(c, i, 0, 0, b, 0));
  for (const yon of [1, -1]) for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) L.push(() => sevinen(c, j, 0, 0, b, (i / 6 + 0.02 - j * 0.37 + 4) / (0.85 + j * 0.06), yon)); for (let i = 0; i < 6; i++) L.push(() => davulZurna(c, 0, 0, b, (i / 6 + 0.02) * 0.62, -1)); void w; void h; return L;
}
// binicinin adı: küçük koyu levha; ekranın kenarında yarım kalmaz
export function adYaz(ctx, text, x, y, h) {
  const fs = Math.max(10, Math.min(17, Math.round(h * 0.024))), T = ctx.getTransform(), sol = -T.e / T.a, sag = (ctx.canvas.width - T.e) / T.a; ctx.font = `600 ${fs}px Spectral, Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const tw = ctx.measureText(text).width + 10; const x2 = Math.max(sol + tw / 2 + 3, Math.min(sag - tw / 2 - 3, x)); if (Math.abs(x2 - x) > tw * 0.28) return; x = x2;
  ctx.fillStyle = "rgba(18,4,7,.6)"; ctx.beginPath(); ctx.roundRect(x - tw / 2, y - fs * 0.7, tw, fs * 1.4, 3); ctx.fill(); ctx.fillStyle = "#f4e8cc"; ctx.fillText(text, x, y + 0.5);
}
