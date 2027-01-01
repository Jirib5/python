// Giriş ekranı (2.71): 1566 güzü, akşam. Kütahya'ya şehrin dışındaki tümsekten bakılır: arkada dağlar, tepede kale, yamaçta evler ve Ulu Cami;
// önde atının üstünde şehzade, yanında fenerli yaveri. Gök, bulutlar ve yer birer kez boyanır; at, fener, duman, flama, kuşlar ve yapraklar canlıdır.
import { paint } from "./art.js";
import { flatHorse, hilal } from "./flat.js";
import { person, birds } from "./life.js";
import { kasaba, burun } from "./kutahya.js";
import { bayir, sirt } from "./acikart.js";
import { kavak } from "./kosuart.js";
import { aksamBulut, tonla } from "./ruyaart.js";
import { fenerGovde } from "./demirbaykus.js";
import { SADE_TAKIM } from "./binici.js";
import { siradan } from "./atcins.js";
import { ME } from "./sehzadeler.js";
import { horseDraw } from "./horse.js";
import { S } from "./state.js";
import { azHareket, k01, yumusak } from "./canli.js";
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, agac, selvi } from "./mimari.js";

const MV = "guz";
// Yerleşim: yatay ekranda yazının solunda atlı, sağında kale; dikey ekranda ikisi de yazının altında
function yerlesim(w, h, alt = 0) {   // alt: yazıların bittiği yer; atlı onun altında kalır
  const dik = k01((1.2 - w / h) / 0.3), ar = (a, b) => a + (b - a) * dik, y = h * 0.86, tepe = h * ar(0.4, 0.6), boy = y - tepe;
  return { w, h, dik, ar, y, tepe, boy, s: Math.min(h * ar(0.285, 0.2), w * ar(0.2, 0.36), dik > 0.5 && alt ? Math.max(h * 0.13, (h * 0.966 - alt) / 1.38) : 1e9), ax: w * ar(0.14, 0.28), ay: h * ar(0.912, 0.966), kx: w * ar(0.865, 0.75), ky: h * ar(0.5, 0.667), cx: w * ar(0.735, 0.44), gx: w * ar(0.95, 0.94), gy: h * ar(0.57, 0.715), hx: w * ar(0.815, 0.6), hy: h * ar(0.17, 0.078), hr: Math.min(w, h) * 0.034 };
}
const tuval = (w, h, q, f) => { const v = document.createElement("canvas"); v.width = Math.max(1, Math.ceil(w * q)); v.height = Math.max(1, Math.ceil(h * q)); const c = v.getContext("2d"); c.scale(q, q); c.lineJoin = c.lineCap = "round"; f(c); return v; };
// ---------- gök ve bulutlar (yumuşak: yarı çözünürlük yeter)
function gok(c, { w, h, gx, gy }) {
  kut(c, dusey(c, 0, gy, "#120a24", [0.24, "#26143a"], [0.46, "#552644"], [0.66, "#9c4340"], [0.84, "#dd8048"], [1, "#ffd190"]), 0, 0, w + 4, h + 4);
  isik(c, gx, gy, Math.max(w, h) * 0.55, "255,178,96", 0.55); isik(c, gx, gy, Math.min(w, h) * 0.34, "255,232,178", 0.7);
}
function bulutlar(c, { w, gy, dik }) {
  for (const [x, y, e, b, a, n] of [[0.1, 0.13, 0.3, 0.085, 0.5, 1], [0.93, 0.36, 0.3, 0.085, 0.72, 7], [0.63, 0.1, 0.26, 0.06, 0.4, 4], [0.2, 0.43, 0.34, 0.08, 0.72, 9], [0.02, 0.62, 0.26, 0.06, 0.8, 12], [0.72, 0.6, 0.3, 0.06, 0.8, 15], [0.42, 0.74, 0.34, 0.045, 0.8, 17], [0.14, 0.82, 0.24, 0.035, 0.85, 21], [0.97, 0.8, 0.2, 0.03, 0.85, 23]])
    aksamBulut(c, x * w, y * gy, e * w * (1 + dik * 0.7), b * gy * (1 - dik * 0.1), kat("#2c1534", "#7a3040", Math.min(1, y * 1.2)), kat("#6c2e44", "#ffb066", Math.min(1, y * 1.25)), a, n);
}
// ---------- kale: tepeyi dolanan iki kat sur, sık yuvarlak burçlar
function kaleTepesi(c, { kx, ky, boy, y }, uc) {
  const m = boy * 0.0072, TAS = "#b99c76", f = x => { const q = Math.abs(x - kx) / m, sol = x < kx, v = k01((q - 56) / (sol ? 190 : 120)), u = v * (0.62 + 0.38 * v) + (sol ? 0.07 : 0.05) * Math.sin(v * 9.4) * (1 - v); return ky + 4 * m + u * (y - boy * 0.24 - ky) + (Math.sin(x / m * 0.11) + Math.sin(x / m * 0.29 + 2) * 0.5) * m * 1.2 * k01((q - 50) / 20); };
  sirt(c, f, kx - 260 * m, kx + 200 * m, y, dusey(c, ky, y - boy * 0.2, "#a58f66", [0.5, "#8a7a52"], [1, "#7c6e48"])); burun(c, f, 26, kx - 230 * m, kx + 190 * m, boy, 5, "50,36,44", "255,232,184", 2); burun(c, x => f(x) + boy * 0.07, 22, kx - 220 * m, kx + 180 * m, boy, 11, "50,36,44", "255,232,184", 1.6);
  for (let i = 0; i < 70; i++) { const x = kx + (rs(i * 3) - 0.55) * 380 * m, v = f(x) + (5 + rs(i * 7) * 60) * m, r = (1 + rs(i) * 2) * m; oval(c, ["#6e5f34", "#9a682e", "#5f6038"][i % 3], x, v, r * 1.25, r * 0.85); oval(c, "rgba(255,226,170,.22)", x + r * 0.3, v - r * 0.3, r * 0.6, r * 0.35); }
  for (let i = 0; i < 12; i++) { const x = kx + (rs(i * 13 + 1) - 0.5) * 210 * m, v = f(x) + (4 + rs(i * 17) * 9) * m, r = (2 + rs(i * 5) * 3) * m; cokgen(c, yatay(c, x - r, x + r, "#7c6a58", "#b8a486"), [[x - r, v + r * 0.5], [x - r * 0.7, v - r * 0.3], [x - r * 0.1, v - r * 0.6], [x + r * 0.6, v - r * 0.35], [x + r, v + r * 0.5]]); }
  const dis = (x0, y0, x1, y1, a, r) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (2.5 * m))); c.fillStyle = r; for (let i = 0; i < n; i++) { const k = (i + 0.2) / n, q = (i + 0.78) / n; c.beginPath(); c.moveTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + a); c.lineTo(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - 1.5 * m); c.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q - 1.5 * m); c.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + a); c.fill(); } };
  const sur = (a, ya, b, yb, hh, r) => { const X = kx + a * m, Z = kx + b * m; cokgen(c, dusey(c, Math.min(ya, yb) - hh * m, Math.max(ya, yb), acik(r, 0.08), koyu(r, 0.2)), [[X, ya + 3 * m], [X, ya - hh * m], [Z, yb - hh * m], [Z, yb + 3 * m]]); dis(X, ya - hh * m, Z, yb - hh * m, 0.5, r); for (let i = 1; i < hh / 1.8; i++) cizgi(c, "rgba(60,36,34,.16)", m * 0.28, [X, ya - i * 1.8 * m], [Z, yb - i * 1.8 * m]); cizgi(c, "rgba(60,36,34,.35)", m * 0.5, [X, ya - (hh - 0.5) * m], [Z, yb - (hh - 0.5) * m]); };
  const burc = (a, ya, en, hh, r, mazgal = 1) => { const X = kx + a * m, W = en * m / 2, U = ya - hh * m; kut(c, yatay(c, X - W, X + W, koyu(r, 0.34), [0.45, koyu(r, 0.08)], [0.85, acik(r, 0.22)], [1, acik(r, 0.1)]), X - W, U, W * 2, hh * m + 4 * m); kut(c, yatay(c, X - W, X + W, koyu(r, 0.28), [0.5, r], [1, acik(r, 0.28)]), X - W - m * 0.5, U - m * 0.4, W * 2 + m, 2 * m); dis(X - W - m * 0.5, U, X + W + m * 0.5, U, 0.4, r); for (let i = 1; i < hh / 2.4; i++) cizgi(c, "rgba(60,36,34,.18)", m * 0.28, [X - W, U + i * 2.4 * m], [X + W, U + i * 2.4 * m]); if (mazgal) { const v = U + 5.6 * m; kut(c, "#3a2420", X - m * 0.34, v, m * 0.7, m * 2); } };
  const yd = a => ky + 5 * m + Math.pow(Math.abs(a) / 60, 2) * 9 * m, D = [-62, -46, -30, -13, 5, 23, 41, 58], I = [-33, -16, 0, 19, 34];
  // iç kale: kule, mescit, iç sur
  burc(8, ky, 9, 27, acik(TAS, 0.05)); kut(c, dusey(c, ky - 17 * m, ky, acik(TAS, 0.1), TAS), kx - 24 * m, ky - 16.5 * m, 13 * m, 16 * m); c.fillStyle = yatay(c, kx - 25 * m, kx - 10 * m, "#6c7684", "#aeb6bc"); c.beginPath(); c.arc(kx - 17.5 * m, ky - 16.5 * m, 6.4 * m, Math.PI, 0); c.fill();
  for (let i = 0; i < I.length - 1; i++) sur(I[i], ky + 1 * m, I[i + 1], ky + 1 * m, 11, koyu(TAS, 0.05)); for (const a of I) burc(a, ky + 1 * m, 7, 15.5, koyu(TAS, 0.03));
  for (let i = 0; i < D.length - 1; i++) sur(D[i], yd(D[i]), D[i + 1], yd(D[i + 1]), 7.5, TAS); for (const a of D) burc(a, yd(a), 8, 11.5, TAS);
  uc.push(kx + 8 * m, ky - 28.4 * m, m);
}
// ---------- yer: şehir, tarlalar, yol, öndeki tümsek
// şehrin önündeki bağ bahçe: uzaktan yakına genişleyen parçalar, aralarında çit
function tarlalar(c, { w, h }, f) {
  const R = ["#b58d4c", "#96834a", "#c09a56", "#8a7246", "#a98e52"], U = [0, 0.1, 0.25, 0.48, 1]; for (let s = 0; s < 4; s++) { let x = -rs(s * 7) * 0.2; for (let i = 0; x < 1.05; i++) { const e = (0.1 + rs(s * 11 + i * 3) * 0.13) * (0.7 + s * 0.3), P = (q, u) => { const X = 0.5 + (q - 0.5) * (1 + u * 0.5); return [X * w, f(X * w) + (h - f(X * w)) * u]; }, r = R[(i * 3 + s * 2) % 5], A = P(x, U[s]), B = P(x + e, U[s]), C = P(x + e, U[s + 1]), D = P(x, U[s + 1]); cokgen(c, r, [A, B, C, D]);
    const n = 5 + Math.floor(rs(s + i * 5) * 5); for (let k = 1; k < n; k++) cizgi(c, k % 2 ? koyu(r, 0.14) : acik(r, 0.1), Math.max(0.5, h * 0.0011 * (1 + s)), [A[0] + (B[0] - A[0]) * k / n, A[1]], [D[0] + (C[0] - D[0]) * k / n, D[1]]);
    for (let k = 0; k < 14; k++) { const u = k / 14, X = D[0] + (C[0] - D[0]) * u, b = h * (0.0022 + s * 0.0016) * (0.7 + rs(k + i * 9) * 0.8); oval(c, ["#6a5a2e", "#8c6a30", "#5c5a34"][(k + i) % 3], X, D[1] - b * 0.4, b * 1.5, b); } x += e; } }
}
// yol boyu ve çit boyu ağaçlar: öndekiler büyük; yolun üstüne ve öndeki tümseğin ardına düşmez
function agaclar(c, { w, h, dik, boy }, B) {
  const L = []; for (let i = 0; i < 26; i++) { const u = 0.06 + rs(i * 5 + 1) * 0.86, X = (dik > 0.5 ? 0.02 : 0.4) + rs(i * 11 + 4) * (dik > 0.5 ? 1 : 0.62), V = 0.866 + u * (dik > 0.5 ? 0.09 : 0.125); let t = 0; while (t < 1 && B(1, t) > V) t += 0.04; if (Math.abs(X - B(0, t)) < B(2, t) * 0.5 + 0.022) continue; L.push([X * w, V * h, boy * (0.1 + u * 0.17) * (0.8 + rs(i) * 0.5), i]); }
  for (const [x, y, b, i] of L.sort((a, b) => a[1] - b[1])) { oval(c, "rgba(40,26,20,.34)", x - b * 0.2, y + b * 0.01, b * 0.42, b * 0.06); i % 4 === 1 ? selvi(c, x, y, b * 1.25, MV, i) : agac(c, x, y, b, MV, i); }
}
const ot = (c, x, y, b, r, n) => { c.strokeStyle = r; c.lineWidth = Math.max(0.7, b * 0.06); c.beginPath(); for (let i = 0; i < 6; i++) { const q = (i - 2.5) * 0.2 + (rs(n + i) - 0.5) * 0.2; c.moveTo(x + (i - 2.5) * b * 0.06, y); c.quadraticCurveTo(x + (i - 2.5) * b * 0.08, y - b * 0.5, x + q * b, y - b * (0.66 + rs(n * 3 + i) * 0.4)); } c.stroke(); };
function yer(c, Y, q, cam, uc) {
  const { w, h, dik, ar, y, tepe, boy, gx, gy } = Y, ev = boy * ar(0.19, 0.2), koy = (v, f) => { tonla(v, f); c.drawImage(v, 0, 0, w, h); v.width = 0; };
  koy(tuval(w, h, q, g => kasaba(g, { x0: -8, x1: w + 8, y, tepe, ev, sira: 4, cami: Y.cx, s: MV, isik: 1, toh: 3, ara: d => kaleTepesi(d, Y, uc) }, cam)), (g, H) => dusey(g, H * tepe / h, H * y / h, "#b9838c", [0.42, "#8c6682"], [1, "#675078"]));
  // ışıkları yanan evler
  for (const [a, b, e, f] of cam) { isik(c, a + e / 2, b + f / 2, Math.max(e, f) * 3, "255,176,84", 0.34); kut(c, "#ffd68e", a, b, e, f); }
  const f1 = x => y - h * 0.004 + Math.sin(x / w * 5 + 1) * h * 0.005; koy(tuval(w, h, q, g => { bayir(g, MV, f1, -4, w + 4, h + 6, { parsel: 0, cali: 0 }); tarlalar(g, Y, f1);
    const P = ar(1, 0) > 0.5 ? [[0.6, 1.02, 0.07], [0.74, 0.96, 0.036], [0.6, 0.91, 0.02], [0.725, 0.866, 0.008]] : [[0.9, 1.02, 0.16], [0.86, 0.95, 0.08], [0.56, 0.915, 0.045], [0.46, 0.866, 0.018]], B = (k, u) => { const v = 1 - u; return v * v * v * P[0][k] + 3 * v * v * u * P[1][k] + 3 * v * u * u * P[2][k] + u * u * u * P[3][k]; }, L = [], R = []; for (let i = 0; i <= 24; i++) { const u = i / 24, X = B(0, u) * w, V = B(1, u) * h, e = B(2, u) * w / 2; L.push([X - e, V]); R.unshift([X + e, V]); } cokgen(g, "#cbb083", [...L, ...R]); for (let i = 0; i < 46; i++) { const u = Math.pow(rs(i * 7), 1.4), X = B(0, u) * w + (rs(i * 3) - 0.5) * B(2, u) * w * 0.8; oval(g, i % 2 ? "rgba(90,62,40,.4)" : "rgba(255,240,208,.35)", X, B(1, u) * h, (1 - u) * h * 0.006 + 0.5, (1 - u) * h * 0.0022 + 0.3); }
    agaclar(g, Y, B);
  }), (g, H) => dusey(g, H * 0.85, H, "#8e6a80", "#4a3450"));
  kut(c, dusey(c, y - h * 0.05, y + h * 0.06, "rgba(255,186,128,0)", [0.5, "rgba(255,186,128,.14)"], [1, "rgba(255,186,128,0)"]), 0, y - h * 0.05, w, h * 0.11);
  // gurubun ışığı tepeleri ve damları yalar
  c.save(); c.globalCompositeOperation = "source-atop"; isik(c, gx, gy, Math.max(w, h) * 0.34, "255,170,96", 0.2); c.restore();
  // tümsek: üstünde kavaklar, kuru ot, taş
  const f2 = x => { const u = x / w; return h * ar(0.828 + 0.2 * yumusak(k01((u - 0.17) / 0.44)), 0.918 + 0.062 * yumusak(k01((u - 0.34) / 0.6))) + Math.sin(u * 23) * h * 0.0022 + Math.sin(u * 61 + 1) * h * 0.0012; };
  koy(tuval(w, h, q, g => {
    for (const [a, b, n] of dik > 0.5 ? [[0.02, 0.24, 1], [0.1, 0.19, 2]] : [[0.006, 0.5, 1], [0.036, 0.4, 2], [0.062, 0.3, 3]]) kavak(g, a * w, f2(a * w) + h * 0.008, b * h, MV, n);
    sirt(g, f2, -4, w + 4, h + 6, dusey(g, h * 0.82, h, "#b49a5e", [0.5, "#8c7244"], [1, "#5e4a30"])); const al = h - f2(0); for (let i = 0; i < 150; i++) { const X = rs(i * 19 + 7) * w, T = f2(X); if (T < h) ot(g, X, T + h * 0.004, h * (0.009 + rs(i) * 0.014), ["#c2a258", "#8a7038", "#6a6a36"][i % 3], i * 5); }
    for (let i = 0; i < 90; i++) { const X = rs(i * 7) * w * 1.02, T = f2(X), V = T + 2 + Math.pow(rs(i * 5), 1.3) * (h - T), r = (V - T) / al; if (T > h) continue; oval(g, i % 2 ? "rgba(60,40,26,.16)" : "rgba(255,232,170,.14)", X, V, h * (0.02 + r * 0.05), h * (0.003 + r * 0.008)); }
    for (let i = 0; i < 130; i++) { const X = rs(i * 11 + 3) * w, T = f2(X), V = T + 1 + rs(i * 3) * (h - T) * 0.98; if (T > h) continue; ot(g, X, V, h * (0.014 + 0.026 * (V - T) / al), ["#cfae62", "#8c7238", "#a98a48", "#6a6a36"][i % 4], i * 3); }
    for (let i = 0; i < 9; i++) { const X = (0.05 + rs(i * 13 + 2) * 0.4) * w, V = f2(X) + (0.3 + rs(i) * 0.6) * (h - f2(X)), r = h * (0.006 + rs(i * 5) * 0.01); oval(g, "rgba(20,12,16,.4)", X + r * 0.3, V + r * 0.35, r * 1.5, r * 0.5); oval(g, yatay(g, X - r, X + r, "#7c7268", "#c4b8a6"), X, V, r * 1.25, r * 0.72); }
  }), (g, H) => dusey(g, H * 0.5, H, "#a87c80", [0.66, "#96707c"], [0.84, "#6a4a66"], [1, "#2e1c36"]));
  c.save(); c.globalCompositeOperation = "source-atop"; isik(c, gx, gy, Math.max(w, h) * 0.9, "255,160,92", 0.16); c.restore();
}
// ---------- at, şehzade, yaver: akşamın moru üstlerinde, fener ışığı önlerinde, gurubun çizgisi sağ kenarlarında
let A1 = null, A2 = null;
const YAVER = { robe: "#2f5474", trim: "#d0a552", inner: "#efe3c8", sash: "#8a2a30", hat: "kulah", hatColor: "#a8332c", skin: "#c48f68", beard: null, biyik: "#2a1a12", kilik: "cepken", sade: true };
function atli(c, Y, t) {
  const { s, ax, ay } = Y, X0 = ax - s * 0.86, Y0 = ay - s * 1.5, W = s * 2.25, H = s * 1.64, q = c.getTransform().a, pw = Math.ceil(W * q), ph = Math.ceil(H * q), at = S ? horseDraw() : { ...siradan(5) };
  A1 ||= document.createElement("canvas"); A2 ||= document.createElement("canvas"); for (const v of [A1, A2]) if (v.width !== pw || v.height !== ph) { v.width = pw; v.height = ph; }
  const g = A1.getContext("2d"), e = A2.getContext("2d"), bx = ax + s * 0.9, by = ay + s * 0.03, bs = s * 0.95, fx = bx + bs * 0.24, fy = by - bs * 0.79, el = Math.sin(t * 1.1) * 0.004;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, pw, ph); g.setTransform(q, 0, 0, q, -X0 * q, -Y0 * q);
  flatHorse(g, ax, ay, s, t, { coat: at.coat, mane: at.mane, cins: at.cins, tack: at.tack && at.tack.eyer ? at.tack : SADE_TAKIM, rider: { ...ME, plume: true }, dir: 1, golge: false });
  person(g, bx, by, bs, { ...YAVER, golge: false, act: "stand", dir: 1, t, seed: 3, armTo: [0.24, -0.79 + el], backTo: [0.02, -0.5], frontPose: "fist" });
  e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = "source-over"; e.clearRect(0, 0, pw, ph); e.drawImage(A1, 0, 0);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; const u = (fx - X0) * q, v = (fy + bs * 0.12 - Y0) * q, k = g.createRadialGradient(u, v, 0, u, v, s * 1.5 * q); k.addColorStop(0, "#fff2d8"); k.addColorStop(0.22, "#ecc2a2"); k.addColorStop(0.52, "#bb969e"); k.addColorStop(1, "#80668c"); g.fillStyle = k; g.fillRect(0, 0, pw, ph); g.globalCompositeOperation = "destination-in"; g.drawImage(A2, 0, 0);
  const d = Math.max(1, s * 0.0058 * q); e.globalCompositeOperation = "destination-out"; e.drawImage(A1, -d, d * 0.7); e.globalCompositeOperation = "source-in"; e.fillStyle = "#ffbe7e"; e.fillRect(0, 0, pw, ph);
  for (const [x, y, a, b] of [[ax - s * 0.06, ay, 0.62, 0.05], [bx - s * 0.05, by, 0.23, 0.036]]) { const u = c.createRadialGradient(0, 0, 0, 0, 0, 1); u.addColorStop(0, "rgba(14,6,14,.62)"); u.addColorStop(0.6, "rgba(14,6,14,.42)"); u.addColorStop(1, "rgba(14,6,14,0)"); c.save(); c.translate(x, y); c.scale(a * s, b * s); c.fillStyle = u; c.fillRect(-1, -1, 2, 2); c.restore(); }
  c.drawImage(A1, X0, Y0, pw / q, ph / q); c.globalAlpha = 0.66; c.drawImage(A2, X0, Y0, pw / q, ph / q); c.globalAlpha = 1;
  const b = bs * 0.0032; c.save(); c.translate(fx, fy + bs * 0.005); c.rotate(Math.sin(t * 1.9) * 0.05); c.scale(b, b); fenerGovde(c, t); c.restore();
  const tt = 0.9 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 12.1); c.save(); c.globalCompositeOperation = "lighter"; isik(c, fx, fy + 43 * b, s * 0.62, "255,172,84", 0.34 * tt); c.translate(fx - s * 0.04, by + s * 0.015); c.scale(1, 0.2); isik(c, 0, 0, s * 0.85, "255,164,80", 0.34 * tt); c.restore();
}
// yıldızlar: ufka doğru seyrelir ve söner, ayın önüne düşmez
function yildiz(c, t, { w, h, gy, hx, hy, hr, dik }) {
  const b = 0.45 + Math.min(w, h) / 1500; for (let i = 0; i < (dik > 0.5 ? 64 : 84); i++) { const x = rs(i * 7 + 4) * w, v = Math.pow(rs(i * 11 + 6), 1.5), y = v * gy * 0.66; if (Math.hypot(x - hx, y - hy) < hr * 1.7) continue; const p = 0.55 + 0.45 * Math.abs(Math.sin(t * (0.5 + rs(i) * 1.3) + i * 2.1)), r = b * (0.5 + Math.pow(rs(i * 5 + 1), 3) * 1.1); oval(c, `rgba(${i % 5 ? "238,240,255" : "255,230,196"},${p * (1 - v * 0.8) * (0.5 + rs(i * 3) * 0.5)})`, x, y, r, r); }
}
// ---------- kare
let K = null, no = 0;
const birak = () => { if (K) for (const v of [K.gok, K.bul, K.yer]) v.width = 0; for (const v of [A1, A2]) if (v) v.width = 0; K = null; };
function hazirla(w, h, q, alt) {
  const Y = yerlesim(w, h, alt), cam = [], uc = []; return { an: [w, h, q, alt].join(), Y, cam, uc, gok: tuval(w, h, 0.6, c => gok(c, Y)), bul: tuval(w * 1.12, Y.gy * 1.1, 0.75, c => { c.translate(w * 0.06, 0); bulutlar(c, Y); }), yer: tuval(w, h, q, c => yer(c, Y, q, cam, uc)) };
}
export function acilisCiz(c, w, h, t = 4, alt = 0) {
  const q = c.getTransform().a, an = [w, h, q, alt].join(); if (!K || K.an !== an) { birak(); K = hazirla(w, h, q, alt); }
  const { Y, cam, uc } = K, { dik, boy, gy } = Y;
  c.drawImage(K.gok, 0, 0, w, h); yildiz(c, t, Y); c.save(); c.translate(Y.hx, Y.hy); c.scale(-1, 1); hilal(c, 0, 0, Y.hr, 1, 0.24); c.restore(); c.drawImage(K.bul, -w * 0.06 + Math.sin(t * 0.018) * w * 0.05, 0, w * 1.12, gy * 1.1);
  c.drawImage(K.yer, 0, 0, w, h);
  // kalenin flaması
  { const [x, y, m] = uc, L = 11 * m, P = k => Math.sin(t * 3.4 - k * 4.2) * 1.1 * m * k; cizgi(c, "#3c2620", Math.max(0.8, 0.5 * m), [x, y + 2 * m], [x, y - 9 * m]); c.fillStyle = "#b5322c"; c.beginPath(); c.moveTo(x, y - 9 * m); for (let i = 1; i <= 6; i++) c.lineTo(x - L * i / 6, y - 9 * m + i * 0.3 * m + P(i / 6)); for (let i = 6; i >= 0; i--) c.lineTo(x - L * i / 6, y - 4.6 * m - i * 0.32 * m + P(i / 6)); c.fill(); }
  // ocaklar yanıyor: damlardan ince duman
  for (let i = 0; i < 5; i++) { const p = cam[Math.floor((i + 0.4) / 5 * cam.length)]; if (!p) continue; const x = p[0] + p[3] * 0.8, y = p[1] - p[3] * 2.3, b = boy * 0.2; for (let j = 0; j < 14; j++) { const u = (j / 14 + t * 0.05 + i * 0.31) % 1; isik(c, x + (u * u * 0.5 + Math.sin(u * 5 + t * 0.5 + i) * 0.035) * b, y - u * b, b * (0.05 + u * 0.13), "222,184,190", 0.3 * (1 - u) * k01(u * 7)); } }
  birds(c, w * (1.1 - ((t * 0.011 + 0.35) % 1.25)), h * Y.ar(0.45, 0.57), 7, Math.max(2.2, h * 0.006), t * 0.7, -1);
  // kavaklardan kopan yapraklar
  for (let i = 0; i < 11; i++) { const u = (t * (0.03 + rs(i) * 0.02) + rs(i * 7)) % 1, r = h * Y.ar(0.0042, 0.0032) * (0.8 + rs(i * 9) * 0.5), x = (0.01 + u * (0.3 + rs(i * 3) * 0.45)) * w + Math.sin(t * 0.9 + i) * w * 0.012, y = h * Y.ar(0.46 + rs(i * 5) * 0.2, 0.72 + rs(i * 5) * 0.08) + u * h * Y.ar(0.44, 0.24); c.save(); c.translate(x, y); c.rotate(t * (0.9 + rs(i) * 0.8) + i); oval(c, ["#c8863a", "#d9a548", "#a8642c"][i % 3], 0, 0, r, r * (0.2 + 0.6 * Math.abs(Math.sin(t * 1.3 + i)))); c.restore(); }
  atli(c, Y, t);
}
// Giriş ekranı açıkken saniyede on iki kare yeter; kapanınca tuvaller bırakılır
export function acilisAc(cv, acik) {
  const ben = ++no, az = azHareket(); let son = 0; const kare = z => { if (ben !== no) return; if (!acik()) { birak(); return; } if (z - son >= 82) { son = z; const r = [...document.querySelectorAll(".tlinks,.tver")].reduce((a, e) => Math.max(a, e.getBoundingClientRect().bottom), 0); paint(cv, (c, w, h) => acilisCiz(c, w, h, az ? 4 : z / 1000, Math.round(r / 8) * 8)); } if (!az) requestAnimationFrame(kare); }; kare(performance.now());
}
