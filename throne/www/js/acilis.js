// Eser açılışları (1.45): biten her büyük yapı kendi sahnesiyle açılır, işareti padişah verir.
//  kubbe kilit taşı · suyun gelişi · geminin inişi · top dökümü · kapının açılışı
import { _t } from "./i18n.js";
import { courtFx as fx } from "./court.js";
import { clamp } from "./util.js";
import { galley } from "./worldmap.js";
import { cannon } from "./battle.js";
import { person, birds } from "./life.js";
import { cypress } from "./zengin.js";
import { k01, yumusak, cik } from "./canli.js";
import { rs } from "./istanbul.js";

const TAU = Math.PI * 2;
// ara sahnelerin ortak parçaları: kenar karartması ve halktan biri
export const golge = (c, w, h) => { const v = c.createRadialGradient(w / 2, h * 0.5, h * 0.3, w / 2, h * 0.5, Math.max(w, h) * 0.75); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(12,4,2,.6)"); c.fillStyle = v; c.fillRect(0, 0, w, h); };
const HALK = ["#5a6a4a", "#7a5232", "#3f5a72", "#84603a", "#6a3f4a", "#4a5a5e", "#8a6a3a"];
export function halk(c, x, y, s, i, t, o = {}) { person(c, x, y, s, { t: t + i * 1.7, seed: i * 2.3, act: "stand", robe: HALK[i % 7], sash: "#d8c08a", hat: i % 5 === 3 ? "yasmak" : i % 2 ? "sarik" : "takke", beard: i % 5 === 3 ? null : ["#2a1a10", "#8a8078", "#4a3018"][i % 3], dir: 1, ...o }); }
const TUR = { selimiye: "kubbe", yenicami: "kubbe", selatin: "kubbe", kirkcesme: "su", kasimpasa: "kizak", tophane: "dokum" };
const MIN = { selimiye: 4, yenicami: 2, selatin: 6 };
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
// ad ve soz padisah.js PROJ tablosundan gelir
export const acilisScene = (id, ad, soz) => ({
  bg: "sehir", film: "acilis", eser: id, t: ad, who: ["hasoda"], x: _t("Kapının üstündeki kitabe boş. Ne yazılsın?") + " " + soz,
  ch: [
    { t: _t("Halka aş ve bahşiş dağıtılsın"), cost: 12, main: true, fx: g => { fx.unrest(g, -0.05); adl(g, "reaya", 6); return _t("Kazanlar akşama kadar kaynadı. Kitabeye halkın duası yazıldı."); } },
    { t: _t("Mimarın adı da yazılsın"), fx: g => { fx.pres(g, 3); adl(g, "esnaf", 7); g.court.nizam = clamp((g.court.nizam || 50) + 1, 0, 100); return _t("Mimarbaşı elini öptü. Ustalar bunu unutmayacak."); } },
    { t: _t("Yalnız benim adım yazılsın"), fx: g => { fx.pres(g, 8); adl(g, "esnaf", -4); return _t("Altın harfler güneşte parladı. Ustalar başını eğdi."); } },
  ],
});

const gok = (c, w, h, a, b, d) => { const g = c.createLinearGradient(0, 0, 0, h * 0.8); g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, d); c.fillStyle = g; c.fillRect(0, 0, w, h); };
const yer = (c, w, h, y, a, b) => { const g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, y, w, h - y); };
const isik = (c, x, y, r, renk, a) => { c.save(); c.globalCompositeOperation = "screen"; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
const toz = (c, x, y, r, a, renk = "226,206,168") => { if (a > 0) for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; c.fillStyle = `rgba(${renk},${a * 0.55})`; c.beginPath(); c.arc(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.45, r * 0.34, 0, TAU); c.fill(); } };
// öndeki kalabalık; sevinc 0..1 kollar havaya
const kalabalik = (c, w, h, t, sevinc, n = 9) => { const s = Math.min(h * 0.34, w * 0.36); for (let i = 0; i < n; i++) halk(c, w * ((i + 0.5) / n), h * (0.98 + (i % 2) * 0.05), s, i, t, { dir: i < n / 2 ? 1 : -1, armTo: sevinc && Math.sin(t * 4 + i * 1.9) > -0.4 ? [0.1, -1.02 - 0.05 * Math.sin(t * 6 + i)] : undefined }); };
const padisah = (c, x, y, s, t, o = {}) => person(c, x, y, s, { t, act: "stand", dir: 1, robe: "#a8202e", trim: "#e8c27a", inner: "#f0e4c8", rank: "padisah", hat: "kavuk", plume: true, beard: "#4a2a16", beardLen: 0.5, mustache: true, seed: 4.2, ...o });

// ---- büyük cami: kapak 0 açık kubbe, 1 kapanmış; isk 1 iskele duruyor, 0 kalkmış
function cami(c, x, y, s, t, mn, kapak, isk) {
  const T = "#e6d9bd", G = "#c4b18a", K = "#6f8791", K2 = "#8ea5ac", yarim = (cx, cy, rx, ry, r) => { const g = c.createLinearGradient(cx - rx, 0, cx + rx, 0); g.addColorStop(0, r || K2); g.addColorStop(0.45, r || "#a9bcc0"); g.addColorStop(1, r || K); c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, Math.PI, 0); c.fill(); };
  const minare = (mx, b) => { const e = s * 0.034 * b, H = s * 1.02 * b; c.fillStyle = G; c.fillRect(mx - e / 2, y - H, e, H); c.fillStyle = "rgba(255,248,226,.45)"; c.fillRect(mx - e / 2, y - H, e * 0.35, H); c.fillStyle = T; for (const q of [0.5, 0.66, 0.82]) c.fillRect(mx - e * 0.95, y - H * q, e * 1.9, e * 0.6); c.fillStyle = K; c.beginPath(); c.moveTo(mx - e * 0.7, y - H); c.lineTo(mx, y - H * 1.17); c.lineTo(mx + e * 0.7, y - H); c.fill(); c.fillStyle = "#e3b54a"; c.beginPath(); c.arc(mx, y - H * 1.185, e * 0.2, 0, TAU); c.fill(); };
  const yan = mn === 2 ? [[0.62, 1]] : mn === 4 ? [[0.52, 0.94], [0.7, 1.04]] : [[0.5, 0.9], [0.66, 1.02], [0.84, 0.86]]; for (const [d, b] of yan) for (const q of [-1, 1]) minare(x + q * s * d, b);
  c.fillStyle = G; c.fillRect(x - s * 0.52, y - s * 0.24, s * 1.04, s * 0.24); c.fillStyle = T; c.fillRect(x - s * 0.52, y - s * 0.24, s * 1.04, s * 0.02);
  for (let i = 0; i < 9; i++) { const ax = x - s * 0.47 + i * s * 0.1175; yarim(ax, y - s * 0.24, s * 0.05, s * 0.045); c.fillStyle = "#4a3a32"; c.beginPath(); c.moveTo(ax - s * 0.034, y); c.lineTo(ax - s * 0.034, y - s * 0.1); c.quadraticCurveTo(ax - s * 0.03, y - s * 0.15, ax, y - s * 0.17); c.quadraticCurveTo(ax + s * 0.03, y - s * 0.15, ax + s * 0.034, y - s * 0.1); c.lineTo(ax + s * 0.034, y); c.fill(); }
  c.fillStyle = T; c.fillRect(x - s * 0.36, y - s * 0.42, s * 0.72, s * 0.2); for (const q of [-1, 1]) { yarim(x + q * s * 0.27, y - s * 0.42, s * 0.11, s * 0.1); c.fillStyle = "#6a5a4a"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + q * s * (0.12 + i * 0.09), y - s * 0.33, s * 0.018, 0, TAU); c.fill(); } }
  c.fillStyle = G; c.fillRect(x - s * 0.27, y - s * 0.54, s * 0.54, s * 0.13); c.fillStyle = "#54708a"; for (let i = 0; i < 9; i++) { const ax = x - s * 0.235 + i * s * 0.0588; c.fillRect(ax - s * 0.012, y - s * 0.52, s * 0.024, s * 0.07); }
  const R = s * 0.255, dy = y - s * 0.54, H = s * 0.25; yarim(x, dy, R, H); c.strokeStyle = "rgba(60,80,90,.35)"; c.lineWidth = 1.2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(x, dy, Math.abs(i) * R / 4 + 0.1, H, 0, i < 0 ? Math.PI : -Math.PI / 2, i < 0 ? -Math.PI / 2 : 0); c.stroke(); }
  if (kapak < 1) { c.fillStyle = "#2c2430"; c.beginPath(); c.ellipse(x, dy - H * 0.96, R * 0.2, H * 0.09, 0, 0, TAU); c.fill(); }
  else { c.fillStyle = "#e3b54a"; c.fillRect(x - s * 0.004, dy - H - s * 0.09, s * 0.008, s * 0.09); for (const [q, r] of [[0.03, 0.014], [0.055, 0.01]]) { c.beginPath(); c.arc(x, dy - H - s * q, s * r, 0, TAU); c.fill(); } c.strokeStyle = "#e3b54a"; c.lineWidth = s * 0.008; c.beginPath(); c.arc(x, dy - H - s * 0.1, s * 0.018, -0.9, Math.PI + 0.9); c.stroke(); }
  if (isk > 0) { c.save(); c.globalAlpha *= isk; c.translate(0, (1 - isk) * s * 0.3); c.strokeStyle = "#8a5c30"; c.lineWidth = s * 0.009; c.beginPath(); for (let i = 0; i <= 6; i++) { const ax = x - s * 0.33 + i * s * 0.11; c.moveTo(ax, y); c.lineTo(ax, y - s * (0.6 + 0.2 * Math.sin(i / 6 * Math.PI))); } for (let r = 1; r <= 6; r++) { c.moveTo(x - s * 0.35, y - r * s * 0.105); c.lineTo(x + s * 0.35, y - r * s * 0.105); } c.stroke(); c.lineWidth = s * 0.005; c.beginPath(); for (let i = 0; i < 6; i++) { const ax = x - s * 0.33 + i * s * 0.11; c.moveTo(ax, y - s * 0.105); c.lineTo(ax + s * 0.11, y - s * 0.42); } c.stroke(); c.restore(); }
  return { tx: x, ty: dy - H * 0.98 };
}
function kubbe(c, w, h, t, mn, basla) {
  const k = basla ? yumusak(k01(t / 1.5)) : 0, ot = basla && t > 1.5, s = Math.min(h * 0.57, w * (mn === 6 ? 0.52 : 0.62)), x = w / 2, y = h * 0.8;
  gok(c, w, h, "#5f9cc4", "#bcdbe0", "#f8e6b8"); if (ot) isik(c, x, y - s * 0.6, s * (0.5 + k01((t - 1.5) / 0.8) * 1.1), "255,232,160", 0.75 - 0.35 * k01((t - 1.5) / 2)); birds(c, w * (0.1 + (basla ? t : 0) * 0.09), h * 0.16, 6, h * 0.02, t);
  yer(c, w, h, y - 2, "#cdb78a", "#8a7048"); for (const q of [0.04, 0.12, 0.88, 0.96]) cypress(c, w * q, y + h * 0.02, Math.min(h * 0.3, w * 0.22), t);
  const P = cami(c, x, y, s, t, mn, ot ? 1 : 0, basla ? 1 - k01((t - 2) / 1.1) : 1);
  if (!ot) { const ky = P.ty - s * 0.2 * (1 - k) - s * 0.02, dx = x + s * 0.24, sal = Math.sin(t * 1.6) * s * 0.012 * (1 - k); c.strokeStyle = "#6a4422"; c.lineWidth = s * 0.016; c.beginPath(); c.moveTo(dx, y - s * 0.5); c.lineTo(dx, P.ty - s * 0.3); c.lineTo(x - s * 0.03, P.ty - s * 0.3); c.stroke(); c.strokeStyle = "#d8c49a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, P.ty - s * 0.3); c.lineTo(x + sal, ky - s * 0.03); c.stroke(); c.fillStyle = "#f2e8cf"; c.strokeStyle = "#8a7a5a"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + sal - s * 0.045, ky - s * 0.03); c.lineTo(x + sal + s * 0.045, ky - s * 0.03); c.lineTo(x + sal + s * 0.03, ky + s * 0.03); c.lineTo(x + sal - s * 0.03, ky + s * 0.03); c.closePath(); c.fill(); c.stroke(); }
  if (ot) { toz(c, P.tx, P.ty, s * 0.16 * cik((t - 1.5) / 0.8), 1 - (t - 1.5) / 0.9); if (t > 2) toz(c, x, y, s * 0.5 * cik((t - 2) / 1), 1 - (t - 2) / 1.3); }
  kalabalik(c, w, h, t, ot ? 1 : 0); golge(c, w, h);
}
// ---- su kemeri: su soldan kemerin üstünden koşar, çeşmeden dökülür
function su(c, w, h, t, basla) {
  gok(c, w, h, "#6aa8cc", "#cfe6e2", "#f3ecc8"); const y = h * 0.34, z = h * 0.8, u = basla ? k01(t / 2.2) : 0, cx = w * 0.8; c.fillStyle = "#7f9a68"; c.beginPath(); c.moveTo(0, h * 0.6); for (let i = 0; i <= 20; i++) c.lineTo(i / 20 * w, h * (0.56 - 0.07 * Math.sin(i * 0.6))); c.lineTo(w, z); c.lineTo(0, z); c.fill(); yer(c, w, h, z - 2, "#b9a878", "#7a6844");
  const n = 6, aw = w * 0.76 / n; c.fillStyle = "#d9c79c"; c.fillRect(0, y, w * 0.78, z - y); c.fillStyle = "#c0ab7c"; for (let r = 0; r < 11; r++) for (let i = 0; i < 22; i++) if ((i * 7 + r * 5) % 4 === 0) c.fillRect(i * w * 0.036, y + r * (z - y) / 11, w * 0.03, (z - y) / 13);
  for (let i = 0; i < n; i++) for (const [a, b, d] of [[y + h * 0.07, y + h * 0.2, 0.62], [y + h * 0.25, z, 0.66]]) { const ax = aw * (i + 0.5), r = aw * d / 2, bb = Math.min(r, (b - a) * 0.6); const g = c.createLinearGradient(0, a, 0, b); g.addColorStop(0, "#a9ccd0"); g.addColorStop(1, "#8faa72"); c.fillStyle = g; c.beginPath(); c.moveTo(ax - r, b); c.lineTo(ax - r, a + bb); c.ellipse(ax, a + bb, r, bb, 0, Math.PI, 0); c.lineTo(ax + r, b); c.fill(); }
  c.fillStyle = "#b39d6c"; c.fillRect(0, y - h * 0.012, w * 0.79, h * 0.022); c.fillStyle = "#6a5a3c"; c.fillRect(0, y - h * 0.03, w * 0.785, h * 0.018);
  if (u > 0) { const X = w * 0.785 * k01(u / 0.72); c.fillStyle = "#4fb0d0"; c.beginPath(); c.moveTo(0, y - h * 0.012); for (let i = 0; i <= 30; i++) c.lineTo(X * i / 30, y - h * (0.036 + 0.006 * Math.sin(i * 1.3 - t * 14))); c.lineTo(X, y - h * 0.012); c.fill(); if (u < 0.72) for (let i = 0; i < 8; i++) { c.fillStyle = "rgba(240,252,255,.85)"; c.beginPath(); c.arc(X + rs(i + Math.floor(t * 18)) * h * 0.03, y - h * 0.03 - rs(i + 7 + Math.floor(t * 18)) * h * 0.035, h * 0.006, 0, TAU); c.fill(); } }
  // çeşme
  const W = Math.min(w * 0.22, h * 0.5), fy = z + h * 0.04; c.fillStyle = "#efe4c8"; c.fillRect(cx - W / 2, y + h * 0.1, W, fy - y - h * 0.1); c.fillStyle = "#6f8791"; c.beginPath(); c.moveTo(cx - W * 0.62, y + h * 0.11); c.quadraticCurveTo(cx, y - h * 0.05, cx + W * 0.62, y + h * 0.11); c.fill(); c.fillStyle = "#2f6f92"; c.fillRect(cx - W * 0.42, y + h * 0.13, W * 0.84, h * 0.05); c.fillStyle = "#e3b54a"; for (let i = 0; i < 7; i++) c.fillRect(cx - W * 0.37 + i * W * 0.11, y + h * 0.148, W * 0.06, h * 0.014); c.fillStyle = "#c9b78c"; c.beginPath(); c.moveTo(cx - W * 0.32, fy); c.lineTo(cx - W * 0.32, y + h * 0.29); c.quadraticCurveTo(cx, y + h * 0.17, cx + W * 0.32, y + h * 0.29); c.lineTo(cx + W * 0.32, fy); c.fill();
  c.fillStyle = "#a8956a"; c.fillRect(cx - W * 0.44, fy - h * 0.08, W * 0.88, h * 0.08); const dol = k01((u - 0.8) / 0.2); c.fillStyle = "#c98f2c"; c.beginPath(); c.arc(cx, y + h * 0.31, h * 0.012, 0, TAU); c.fill();
  if (dol > 0) { c.strokeStyle = "rgba(120,205,232,.95)"; c.lineWidth = h * 0.016; c.beginPath(); c.moveTo(cx, y + h * 0.315); c.quadraticCurveTo(cx + h * 0.006 * Math.sin(t * 9), h * 0.7, cx, y + h * 0.315 + (fy - h * 0.08 - y - h * 0.315) * dol); c.stroke(); c.fillStyle = "#4fb0d0"; c.fillRect(cx - W * 0.4, fy - h * 0.086, W * 0.8, h * 0.012); for (let i = 0; i < 9; i++) { const q = (t * 1.7 + rs(i)) % 1; c.fillStyle = `rgba(235,250,255,${0.9 * (1 - q)})`; c.beginPath(); c.arc(cx + (rs(i + 4) - 0.5) * W * 0.8 * q, fy - h * 0.085 - Math.sin(q * Math.PI) * h * 0.06, h * 0.006, 0, TAU); c.fill(); } }
  kalabalik(c, w * 0.66, h, t, dol > 0.5 ? 1 : 0, 6); golge(c, w, h);
}
// ---- kızaktan inen kadırga
function kizak(c, w, h, t, basla) {
  const k = basla ? Math.pow(k01((t - 0.25) / 1.7), 2) : 0, su0 = h * 0.7; gok(c, w, h, "#6a9cc0", "#d2e2dc", "#f7dfae"); c.fillStyle = "#8a9a92"; c.beginPath(); c.moveTo(0, h * 0.58); for (let i = 0; i <= 24; i++) c.lineTo(i / 24 * w, h * (0.52 - 0.05 * Math.abs(Math.sin(i * 0.8)))); c.lineTo(w, su0); c.lineTo(0, su0); c.fill();
  const g = c.createLinearGradient(0, su0 - h * 0.06, 0, h); g.addColorStop(0, "#5fa3b4"); g.addColorStop(1, "#1f566e"); c.fillStyle = g; c.fillRect(0, h * 0.62, w, h); c.strokeStyle = "rgba(240,252,252,.4)"; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 18; i++) { const x = w * (0.5 + rs(i) * 0.5), y = h * (0.66 + rs(i + 9) * 0.3); c.moveTo(x - 12, y); c.quadraticCurveTo(x, y - 4 - 2 * Math.sin(t * 2 + i), x + 12, y); } c.stroke();
  // tersane gözleri
  for (let i = 0; i < 3; i++) { const x = w * (0.0 + i * 0.15), W = w * 0.145; c.fillStyle = "#d9c7a0"; c.fillRect(x, h * 0.34, W, h * 0.34); c.fillStyle = "#a4452f"; c.beginPath(); c.moveTo(x - W * 0.05, h * 0.35); c.lineTo(x + W / 2, h * 0.22); c.lineTo(x + W * 1.05, h * 0.35); c.fill(); c.fillStyle = "#3a2a26"; c.beginPath(); c.moveTo(x + W * 0.12, h * 0.68); c.lineTo(x + W * 0.12, h * 0.48); c.quadraticCurveTo(x + W / 2, h * 0.36, x + W * 0.88, h * 0.48); c.lineTo(x + W * 0.88, h * 0.68); c.fill(); }
  c.fillStyle = "#b39a6c"; c.beginPath(); c.moveTo(0, h * 0.66); c.lineTo(w * 0.44, h * 0.66); c.lineTo(w * 0.62, h * 0.82); c.lineTo(w * 0.5, h); c.lineTo(0, h); c.fill(); c.strokeStyle = "#6a4422"; c.lineWidth = h * 0.014; for (const q of [0, h * 0.06]) { c.beginPath(); c.moveTo(w * 0.08, h * 0.63 + q); c.lineTo(w * 0.62, h * 0.8 + q); c.stroke(); } c.lineWidth = h * 0.012; for (let i = 0; i < 9; i++) { const u = i / 8, x = w * (0.08 + u * 0.54), y = h * (0.63 + u * 0.17); c.beginPath(); c.moveTo(x - h * 0.02, y - h * 0.01); c.lineTo(x + h * 0.02, y + h * 0.075); c.stroke(); }
  const s = Math.min(h * 0.42, w * 0.26), X = w * (0.3 + 0.44 * k), Y = h * (0.665 + 0.09 * Math.min(1, k / 0.72)), suda = k01((k - 0.6) / 0.25), yuz = basla ? k01((t - 2) / 0.8) : 0; c.save(); c.translate(X, Y + (suda ? Math.sin(t * 5) * h * 0.012 * (1 - yuz) : 0)); c.rotate(0.3 * Math.min(1, (h * 0.17) / (w * 0.54)) * (1 - suda) + suda * (1 - yuz) * 0.06 * Math.sin(t * 6)); galley(c, 0, 0, s, "#b8202c", t, 1, { tempo: yuz ? 1 : 0.01 }); c.restore();
  if (!basla || t < 0.3) { c.fillStyle = "#5a3218"; c.beginPath(); c.moveTo(X + s * 0.55, Y + h * 0.075); c.lineTo(X + s * 0.72, Y + h * 0.075); c.lineTo(X + s * 0.55, Y); c.fill(); }
  if (suda > 0 && t < 3.4) { const a = k01((t - 1.55) / 1.4); for (let i = 0; i < 40; i++) { const v = 0.4 + rs(i) * 0.9, q = a * 1.5; c.fillStyle = `rgba(240,252,255,${0.9 * (1 - a)})`; c.beginPath(); c.arc(w * 0.68 + (rs(i + 5) - 0.45) * s * 2.2 * q, h * 0.78 - v * s * 0.95 * q + s * 0.95 * q * q, h * (0.006 + rs(i + 2) * 0.012), 0, TAU); c.fill(); } }
  kalabalik(c, w * 0.62, h, t, suda > 0.3 ? 1 : 0, 6); golge(c, w, h);
}
// ---- tophane: eriyen tunç kalıba akar
function dokum(c, w, h, t, basla) {
  const u = basla ? k01(t / 2.4) : 0, ox = w * 0.24, oy = h * 0.5, kx = w * 0.62, ky = h * 0.83; c.fillStyle = "#1e1214"; c.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { c.strokeStyle = "rgba(90,56,46,.35)"; const r = Math.floor(i / 10); c.strokeRect((i % 10 + (r % 2) * 0.5 - 0.5) * w / 9, r * h / 8, w / 9, h / 8); }
  isik(c, ox, oy, h * 1.1, "255,130,50", 0.5 + 0.06 * Math.sin(t * 9)); yer(c, w, h, h * 0.8, "#4a3026", "#1c100c");
  c.fillStyle = "#8a5a40"; c.beginPath(); c.moveTo(ox - h * 0.27, h * 0.82); c.lineTo(ox - h * 0.23, h * 0.3); c.quadraticCurveTo(ox, h * 0.04, ox + h * 0.23, h * 0.3); c.lineTo(ox + h * 0.27, h * 0.82); c.fill(); c.strokeStyle = "rgba(40,16,10,.5)"; c.lineWidth = 1.5; for (let r = 0; r < 9; r++) { c.beginPath(); c.moveTo(ox - h * 0.24, h * (0.3 + r * 0.058)); c.lineTo(ox + h * 0.24, h * (0.3 + r * 0.058)); c.stroke(); }
  c.fillStyle = "#ffcf6a"; c.beginPath(); c.moveTo(ox - h * 0.1, h * 0.66); c.lineTo(ox - h * 0.1, h * 0.5); c.quadraticCurveTo(ox, h * 0.37, ox + h * 0.1, h * 0.5); c.lineTo(ox + h * 0.1, h * 0.66); c.fill(); for (let i = 0; i < 6; i++) { const f = Math.abs(Math.sin(t * 7 + i * 1.7)); c.fillStyle = i % 2 ? "#ff8a2a" : "#ffe9a0"; c.beginPath(); c.ellipse(ox + (i - 2.5) * h * 0.032, h * 0.64 - f * h * 0.04, h * 0.016, h * (0.03 + f * 0.05), 0, 0, TAU); c.fill(); } isik(c, ox, h * 0.56, h * 0.34, "255,190,90", 0.8);
  const yol = q => [ox + h * 0.1 + (kx - ox - h * 0.1) * q, h * 0.665 + (ky - h * 0.1 - h * 0.665) * q * q]; c.strokeStyle = "#5a3a2a"; c.lineWidth = h * 0.05; c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo(...yol(i / 20)); c.stroke();
  if (u > 0) { const q = k01(u / 0.4); c.lineCap = "round"; for (const [r, l] of [["#ff7a1e", 0.032], ["#ffe08a", 0.014]]) { c.strokeStyle = r; c.lineWidth = h * l; c.beginPath(); for (let i = 0; i <= 20; i++) if (i / 20 <= q) c.lineTo(...yol(i / 20)); c.stroke(); } const [ux, uy] = yol(q); isik(c, ux, uy, h * 0.3, "255,180,80", 0.8); for (let i = 0; i < 14; i++) { const z = (t * 1.6 + rs(i)) % 1; c.fillStyle = `rgba(255,226,140,${1 - z})`; c.fillRect(ux + (rs(i + 3) - 0.5) * h * 0.4 * z, uy - z * h * 0.3 * rs(i + 8) + z * z * h * 0.1, 3, 3); } }
  // top kalıbı: doldukça kızarır
  const L = Math.min(h * 0.62, w * 0.34), dol = k01((u - 0.4) / 0.6); c.fillStyle = "#6a4a36"; c.fillRect(kx - h * 0.06, ky - h * 0.1, L + h * 0.12, h * 0.17); const g = c.createLinearGradient(kx, 0, kx + L, 0), r = `rgb(${120 + 135 * dol | 0},${80 + 90 * dol | 0},${50 + 20 * dol | 0})`; g.addColorStop(0, r); g.addColorStop(Math.max(0.01, Math.min(0.99, dol)), r); g.addColorStop(1, dol >= 1 ? r : "#33201a"); c.fillStyle = g; c.beginPath(); c.moveTo(kx, ky - h * 0.055); c.lineTo(kx + L, ky - h * 0.035); c.lineTo(kx + L, ky + h * 0.022); c.lineTo(kx, ky + h * 0.042); c.closePath(); c.fill(); if (dol) isik(c, kx + L * dol * 0.6, ky, h * 0.45, "255,150,60", 0.5 * dol);
  const s = Math.min(h * 0.36, w * 0.34); person(c, w * 0.47, h * 0.9, s, { t, act: "stand", dir: -1, robe: "#6a4a2a", hat: "takke", sash: "#b8923a", mustache: true, beard: "#2a1a10", beardLen: 0.2, seed: 3, armTo: [0.3, -0.5 + 0.05 * Math.sin(t * 3)] }); padisah(c, w * 0.93, h * 0.97, s * 1.08, t, { dir: -1 }); golge(c, w, h);
}
function ilkTop(c, w, h, t) {   // dökülen ilk top Tophane rıhtımından atılır
  gok(c, w, h, "#6a9cc0", "#d2e2dc", "#f7dfae"); const g = c.createLinearGradient(0, h * 0.6, 0, h); g.addColorStop(0, "#5fa3b4"); g.addColorStop(1, "#1f566e"); c.fillStyle = g; c.fillRect(0, h * 0.6, w, h * 0.4); yer(c, w, h, h * 0.8, "#c4ae7e", "#7a6442"); const a = t > 0.9 ? k01(1 - (t - 0.9) / 0.35) : 0, s = Math.min(h * 0.46, w * 0.4), x = w * 0.42, y = h * 0.86; cannon(c, x - a * s * 0.1, y, s, 1, a);
  if (t > 0.9) { isik(c, x + s * 0.75, y - s * 0.35, s * 1.3, "255,214,130", a); for (let i = 0; i < 7; i++) { const u = k01((t - 0.9) / 2.2); c.fillStyle = `rgba(240,234,220,${0.8 * (1 - u)})`; c.beginPath(); c.arc(x + s * (0.75 + u * 0.9 + rs(i) * 0.4), y - s * (0.35 + rs(i + 3) * 0.3 + u * 0.2), s * (0.1 + u * 0.2), 0, TAU); c.fill(); } const q = k01((t - 1.7) / 0.9); if (q > 0 && q < 1) { c.fillStyle = `rgba(245,252,255,${1 - q})`; c.beginPath(); c.moveTo(w * 0.88 - h * 0.03, h * 0.68); c.quadraticCurveTo(w * 0.88, h * (0.68 - 0.3 * Math.sin(q * Math.PI)), w * 0.88 + h * 0.03, h * 0.68); c.fill(); } }
  padisah(c, w * 0.16, h * 0.96, s * 0.85, t, { armTo: t < 1.1 && t > 0.5 ? [0.3, -1] : undefined }); golge(c, w, h);
}
// ---- kapı açılışı: darüşşifa, kışla, harem
function kapi(c, w, h, t, basla) {
  const k = basla ? yumusak(k01((t - 0.2) / 1.1)) : 0, W = Math.min(w * 0.34, h * 0.56), x = w / 2, y = h * 0.84, ust = h * 0.2; gok(c, w, h, "#6aa2c8", "#cfe2e0", "#f7e6ba"); c.fillStyle = "#e2d3ae"; c.fillRect(0, h * 0.28, w, h); c.fillStyle = "#cbb88c"; for (let r = 0; r < 10; r++) for (let i = 0; i < 20; i++) if ((i * 5 + r * 3) % 4 === 0) c.fillRect(i * w * 0.052, h * (0.31 + r * 0.056), w * 0.045, h * 0.046);
  for (let i = 0; i < 9; i++) { const ax = w * (i + 0.5) / 9; c.fillStyle = i % 2 ? "#7f969e" : "#93a9b0"; c.beginPath(); c.ellipse(ax, h * 0.285, w * 0.05, h * 0.075, 0, Math.PI, 0); c.fill(); } for (const q of [0.12, 0.24, 0.76, 0.88]) { c.fillStyle = "#3d3230"; c.fillRect(w * q - h * 0.035, h * 0.48, h * 0.07, h * 0.15); c.strokeStyle = "#c9a24a"; c.lineWidth = 2; c.strokeRect(w * q - h * 0.035, h * 0.48, h * 0.07, h * 0.15); }
  yer(c, w, h, y - 2, "#c9b482", "#846c46"); c.fillStyle = "#f1e7cc"; c.fillRect(x - W * 0.78, ust, W * 1.56, y - ust); c.fillStyle = "#2f6f92"; c.fillRect(x - W * 0.7, ust + h * 0.03, W * 1.4, h * 0.075); c.fillStyle = "#e3b54a"; for (let i = 0; i < 12; i++) c.fillRect(x - W * 0.64 + i * W * 0.11, ust + h * 0.055 + (i % 2) * h * 0.008, W * 0.07, h * 0.012);
  const yolu = () => { c.beginPath(); c.moveTo(x - W / 2, y); c.lineTo(x - W / 2, h * 0.5); c.quadraticCurveTo(x - W * 0.48, h * 0.36, x, h * 0.33); c.quadraticCurveTo(x + W * 0.48, h * 0.36, x + W / 2, h * 0.5); c.lineTo(x + W / 2, y); c.closePath(); }; c.save(); yolu(); c.clip(); const g = c.createRadialGradient(x, y - h * 0.15, 0, x, y - h * 0.2, h * 0.5); g.addColorStop(0, "#fff6d2"); g.addColorStop(1, "#d99a4a"); c.fillStyle = g; c.fillRect(x - W, 0, W * 2, h);
  c.fillStyle = "#4f86a0"; c.fillRect(x - W * 0.1, y - h * 0.09, W * 0.2, h * 0.09); c.fillStyle = "rgba(240,252,255,.9)"; for (let i = 0; i < 7; i++) { const q = (t * 1.2 + i / 7) % 1; c.beginPath(); c.arc(x + (rs(i) - 0.5) * W * 0.3 * q, y - h * 0.1 - Math.sin(q * Math.PI) * h * 0.13, h * 0.007, 0, TAU); c.fill(); } for (const q of [-1, 1]) cypress(c, x + q * W * 0.32, y, h * 0.27, t);
  for (const q of [-1, 1]) { const o = W / 2 * (1 - k * 0.86), sol = q < 0 ? x - W / 2 : x + W / 2 - o; c.fillStyle = "#6a3a1c"; c.fillRect(sol, 0, o, h); c.strokeStyle = "#c9973c"; c.lineWidth = Math.max(1, h * 0.006); for (let r = 0; r < 4; r++) c.strokeRect(sol + o * 0.14, h * (0.42 + r * 0.11), o * 0.72, h * 0.085); c.fillStyle = "#e3b54a"; c.beginPath(); c.arc(q < 0 ? sol + o * 0.93 : sol + o * 0.07, h * 0.64, h * 0.012, 0, TAU); c.fill(); } c.restore(); yolu(); c.strokeStyle = "#c9973c"; c.lineWidth = h * 0.012; c.stroke();
  if (k > 0) { isik(c, x, h * 0.62, W * (0.6 + k * 1.3), "255,226,150", 0.6 * k); }
  kalabalik(c, w, h, t, k > 0.7 ? 1 : 0, 8); golge(c, w, h);
}
// dikey ekranda sahne uzamasın: sinema şeridi gibi ortada, üstü altı koyu
const serit = f => (c, w, h, t, b) => { const H = w * 1.3; if (h <= H) return f(c, w, h, t, b); c.fillStyle = "#0c0608"; c.fillRect(0, 0, w, h); c.save(); c.translate(0, (h - H) * 0.42); c.beginPath(); c.rect(0, 0, w, H); c.clip(); f(c, w, H, t, b); c.restore(); };
const bekle = (dugme, soz, ciz) => ({ len: 1.1, yazi: [[0.15, soz]], ses: [[0.1, "kalabalik"]], sec: () => [{ t: dugme, fn: () => null }], ciz: (c, w, h, t) => serit(ciz)(c, w, h, t, false) });
const oyna = (len, at, soz, ses, ciz) => ({ len, yazi: [[at, soz]], ses, ciz: (c, w, h, t) => serit(ciz)(c, w, h, t, true) });
export const FILM3 = {
  acilis: (g, s) => {
    const T = TUR[s.eser] || "kapi", mn = MIN[s.eser] || 4, K = (c, w, h, t, b) => kubbe(c, w, h, t, mn, b);
    if (T === "kubbe") return [bekle(_t("Kilit taşını koy"), _t("Son taş kaldı."), K), oyna(5, 1.8, _t("Kubbe kapandı."), [[0.2, "wood"], [1.45, "stone"], [1.8, "alkis"], [2.1, "wood"]], K)];
    if (T === "su") return [bekle(_t("Suyu aç"), _t("Şehir susuz bekliyor."), su), oyna(5, 2.3, _t("Su geldi!"), [[0, "kapi"], [0.3, "water"], [1.8, "water"], [2.4, "alkis"]], su)];
    if (T === "kizak") return [bekle(_t("Takozu çek"), _t("Kadırga kızakta."), kizak), oyna(5, 2, _t("Denize indi!"), [[0.1, "wood"], [0.6, "tasi"], [1.6, "water"], [2.1, "alkis"]], kizak)];
    if (T === "dokum") return [bekle(_t("Tuncu akıt"), _t("Ocak üç gündür yanıyor."), dokum), oyna(3.6, 1.2, _t("Kalıp doldu."), [[0, "kapi"], [0.3, "ates"], [1.6, "ates"]], dokum), { len: 3.6, yazi: [[1.3, _t("İlk top Tophane'den.")]], ses: [[0.9, "gok"], [1.9, "water"], [2.1, "alkis"]], ciz: serit(ilkTop) }];
    return [bekle(_t("Kapıyı aç"), _t("Herkes kapıda."), kapi), oyna(4.4, 1.2, _t("Kapılar açıldı."), [[0.1, "kapi"], [1.2, "alkis"], [1.6, "water"]], kapi)];
  },
};
