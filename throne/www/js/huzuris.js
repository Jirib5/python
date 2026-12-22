// Padişahın elinden gelen işler (1.31): 8–12 saniyelik dört dokunma oyunu. Kaybetmek yoktur; ne kadar iyi, o kadar çok kazanç.
// yangin: alevlere dokun · tugra: noktaların üstünden parmağını sür · altin: sandığı sürükle · talim: testileri vur
import { _t } from "./i18n.js";
import { simge, sehirSahne, k01, rs } from "./huzurart.js";
import { person } from "./life.js";

const TAU = Math.PI * 2;
export const ISLER = {
  yangin: { o: "h", im: "🔥", ip: _t("Yangın var! Alevlere dokun!"), sure: 11, iyi: _t("Yangın söndü. Mahalle adını duaya kattı."), az: _t("Yangın söndü ama birkaç ev gitti.") },
  tugra: { o: "s", im: "✒️", ip: _t("Tuğranı çek: noktaların üstünden geç."), sure: 14, iyi: _t("Ne güzel tuğra! Ferman yola çıktı."), az: _t("Biraz eğri oldu ama senin tuğran.") },
  altin: { o: "p", im: "💰", ip: _t("Sandığı sürükle, altınları tut!"), sure: 10, iyi: _t("Sandık doldu, defterdar gülüyor!"), az: _t("Yere düşenleri çocuklar topladı.") },
  talim: { o: "o", im: "🎯", ip: _t("Yeniçerilerle talim: testileri vur!"), sure: 10, iyi: _t("Padişahımız hepimizden iyi atıyor!"), az: _t("Testiler rahat bir nefes aldı.") },
};
export const IS_ID = Object.keys(ISLER);
// tuğra yolu (0..1 kutu içinde): üç tuğ, iki beyze, kol
const YOL = (() => { const P = [], ek = (n, f) => { for (let i = 0; i < n; i++) P.push(f(i / (n - 1))); }; ek(7, u => [0.4, 0.78 - u * 0.62]); ek(7, u => [0.5, 0.12 + u * 0.62]); ek(7, u => [0.6, 0.78 - u * 0.62]); ek(17, u => { const a = Math.PI * 0.42 + u * TAU * 0.86; return [0.27 + Math.cos(a) * 0.21, 0.62 + Math.sin(a) * 0.2]; }); ek(8, u => [0.36 + u * 0.56, 0.84 - Math.sin(u * Math.PI) * 0.1]); return P; })();
const KES = [7, 14, 21, 38];   // kalemin kalktığı yerler

export function isKur(tip, g = 0) {
  const D = { tip, g, u: 0, sure: ISLER[tip].sure, puan: 0, bitti: 0, iz: [], x: 0.5 };
  if (tip === "yangin") { D.H = Array.from({ length: 10 + g * 3 }, (_, i) => ({ x: 0.1 + ((i * 0.37 + rs(i + g * 9) * 0.12) % 0.82), y: rs(i + 3 + g), d: i < 4 ? 0 : (i - 3) * (0.75 - g * 0.12), s: 0 })); }
  else if (tip === "talim") { D.H = Array.from({ length: 10 + g * 3 }, (_, i) => ({ x: [0.2, 0.36, 0.5, 0.64, 0.8][Math.floor(rs(i * 3 + g) * 5)], d: 0.3 + i * (0.82 - g * 0.13), r: rs(i), s: 0 })); }
  else if (tip === "altin") { D.H = Array.from({ length: 16 + g * 5 }, (_, i) => ({ x: 0.14 + 0.72 * (0.5 + 0.5 * Math.sin(i * 0.75 + g * 2) * (0.6 + rs(i) * 0.4)), d: 0.4 + i * (0.48 - g * 0.09), s: 0 })); }
  else D.H = YOL.map(([x, y]) => ({ x, y, s: 0 }));
  return D;
}
export const isOran = D => D.puan / D.H.length;
const kagit = (w, h) => { const s = Math.min(w * 0.88, (h - 146) * 1.35, 560), b = s / 1.35; return { x: w / 2 - s / 2, y: (h + 94) / 2 - b / 2, s, b }; };
const sandikY = (w, h) => w < h ? h * 0.84 : h * 0.9;
const alevYeri = (a, w, h) => { const dik = w < h; return [a.x * w, h * (dik ? 0.44 : 0.46) + a.y * h * (dik ? 0.16 : 0.2)]; };
const testi = (a, D, w, h) => { const v = D.u - a.d, om = 1.75 - D.g * 0.2, y = k01(v / 0.2) * k01((om - v) / 0.2); return { v, om, acik: v > 0.05 && v < om, x: a.x * w, y: h * 0.6 - y * Math.min(w, h) * 0.13, s: Math.min(w, h) * 0.15 }; };
// zaman; iş bitince true döner
export function isIle(D, dt) {
  D.u += dt; if (D.tip === "altin") for (const a of D.H) { const v = (D.u - a.d) / (1.65 - D.g * 0.2); if (!a.s && v > 1) { if (Math.abs(a.x - D.x) < 0.13) { a.s = 1; a.t = D.u; D.puan++; D.ses = "coin"; } else { a.s = -1; a.t = D.u; } } }
  const kalan = D.H.some(a => !a.s && !(D.tip === "talim" && D.u > a.d + 1.75)); if (!D.bitti && (D.u > D.sure + (D.tip === "talim" || D.tip === "altin" ? 2 : 0) || !kalan)) D.bitti = D.u; return D.bitti && D.u - D.bitti > 0.7;
}
export function isBas(D, x, y, w, h) {
  if (D.bitti) return; if (D.tip === "tugra" || D.tip === "altin") return isSur(D, x, y, w, h);
  if (D.tip === "yangin") { let en = null, m = Math.max(46, Math.min(w, h) * 0.14); for (const a of D.H) if (!a.s && D.u > a.d) { const [ax, ay] = alevYeri(a, w, h), q = Math.hypot(ax - x, ay - y - 6); if (q < m) { m = q; en = a; } } D.iz.push({ x, y, t: D.u, k: "su" }); if (en) { en.s = 1; en.t = D.u; D.puan++; D.ses = "water"; } return; }
  let en = null; for (const a of D.H) { const T = testi(a, D, w, h); if (!a.s && T.acik && Math.hypot(T.x - x, T.y - T.s * 0.3 - y) < Math.max(48, T.s * 0.75)) en = a; } D.iz.push({ x, y, t: D.u, k: "ok" }); if (en) { en.s = 1; en.t = D.u; en.v = D.u - en.d; D.puan++; D.ses = "stone"; } else D.ses = "wood";
}
export function isSur(D, x, y, w, h) {
  if (D.bitti) return; if (D.tip === "altin") { D.x = Math.max(0.08, Math.min(0.92, x / w)); return; } if (D.tip !== "tugra") return;
  const K = kagit(w, h), r = Math.max(22, K.s * 0.052); let n = 0; for (const a of D.H) if (!a.s && Math.hypot(K.x + a.x * K.s - x, K.y + a.y * K.b - y) < r) { a.s = 1; a.t = D.u; D.puan++; n++; } if (n && D.u - (D.sn || 0) > 0.14) { D.sn = D.u; D.ses = "kalem"; } D.kx = x; D.ky = y; D.kt = D.u;
}

export function isCiz(c, w, h, t, D, yapi) {
  const m = Math.min(w, h), O = (r, x, y, a, b = a) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
  if (D.tip === "yangin") {
    sehirSahne(c, w, h, t, yapi, { kis: 0 }); const kal = D.H.filter(a => !a.s && D.u > a.d).length; c.fillStyle = "rgba(20,8,40,.55)"; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, w * 0.6); g.addColorStop(0, `rgba(255,110,30,${Math.min(0.5, kal * 0.09 + Math.sin(t * 7) * 0.02)})`); g.addColorStop(1, "rgba(255,80,20,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (const a of D.H) { const v = D.u - a.d; if (v < 0) continue; const [x, y] = alevYeri(a, w, h), b = a.s ? k01(1 - (D.u - a.t) / 0.25) : 0.5 + Math.min(0.75, v * 0.2); if (b > 0) simge(c, "ates", x, y - m * 0.02, m * 0.19 * b, t * 1.6 + a.x * 9); if (a.s) { const q = D.u - a.t; if (q < 1.3) { c.globalAlpha = 0.6 * (1 - q / 1.3); for (let i = 0; i < 4; i++) O("#dfe6ee", x + Math.sin(i * 2 + q * 3) * m * 0.03, y - q * m * (0.12 + i * 0.03), m * (0.02 + q * 0.03)); c.globalAlpha = 1; } } }
    for (let i = 0; i < 26; i++) { const v = (t * (0.1 + rs(i) * 0.12) + rs(i + 2)) % 1; O(`rgba(255,${150 + i * 3},70,${Math.min(1, kal * 0.3) * (1 - v)})`, rs(i + 5) * w + Math.sin(t + i) * 14, h * (0.66 - v * 0.6), 2); }
  } else if (D.tip === "talim") {
    const g = c.createLinearGradient(0, 0, 0, h * 0.62); g.addColorStop(0, "#6fb2d6"); g.addColorStop(1, "#fbe6bc"); c.fillStyle = g; c.fillRect(0, 0, w, h); O("#fff4cc", w * 0.82, h * 0.24, m * 0.06); c.fillStyle = "#86a869"; c.beginPath(); c.moveTo(0, h * 0.56); c.quadraticCurveTo(w * 0.3, h * 0.4, w * 0.6, h * 0.54); c.quadraticCurveTo(w * 0.8, h * 0.46, w, h * 0.52); c.lineTo(w, h * 0.7); c.lineTo(0, h * 0.7); c.fill();
    for (const a of D.H) { const T = testi(a, D, w, h); if (a.s) { const q = D.u - a.t, s = T.s; if (q < 0.8) for (let i = 0; i < 9; i++) { const z = i / 9 * TAU; c.save(); c.translate(T.x + Math.cos(z) * q * s * 1.6, h * 0.6 - m * 0.13 - s * 0.3 + Math.sin(z) * q * s * 1.3 + q * q * s * 2.4); c.rotate(q * 9 + i); c.fillStyle = i % 2 ? "#c9713a" : "#8f4720"; c.fillRect(-s * 0.08, -s * 0.06, s * 0.16, s * 0.12); c.restore(); } continue; } if (!T.acik) continue; const s = T.s; c.save(); c.translate(T.x, T.y); c.rotate(Math.sin(t * 6 + a.r * 9) * 0.05); O("#b8612e", 0, -s * 0.28, s * 0.27, s * 0.3); O("#d5834a", -s * 0.07, -s * 0.34, s * 0.12, s * 0.17); c.fillStyle = "#a4521f"; c.fillRect(-s * 0.1, -s * 0.68, s * 0.2, s * 0.16); O("#7a3a14", 0, -s * 0.68, s * 0.14, s * 0.045); c.strokeStyle = "#a4521f"; c.lineWidth = s * 0.06; c.beginPath(); c.arc(s * 0.2, -s * 0.5, s * 0.14, -1.6, 1.4); c.stroke(); c.strokeStyle = "#f3e2b8"; c.lineWidth = s * 0.035; c.beginPath(); c.moveTo(-s * 0.26, -s * 0.26); c.lineTo(s * 0.26, -s * 0.26); c.stroke(); c.restore(); }
    c.fillStyle = "#c2a878"; c.fillRect(0, h * 0.6, w, h * 0.14); c.fillStyle = "#a88c5c"; for (let r = 0; r < 3; r++) for (let i = -1; i < w / (m * 0.13) + 1; i++) c.fillRect((i + (r % 2) * 0.5) * m * 0.13, h * (0.6 + r * 0.047), m * 0.125, 2); for (let i = 0; i < w / (m * 0.13); i++) c.fillRect(i * m * 0.13, h * 0.6, 2, h * 0.14); c.fillStyle = "#dcc596"; c.fillRect(0, h * 0.592, w, h * 0.018); c.fillStyle = "#6f8f4c"; c.fillRect(0, h * 0.74, w, h * 0.26);
    for (let i = 0; i < 6; i++) { const x = w * (0.08 + i * 0.168); person(c, x, h * 0.98, m * 0.3, { t: t + i, act: "stand", dir: i < 3 ? 1 : -1, robe: i % 2 ? "#a8282e" : "#234a86", hat: "bork", sash: "#c9a24a", seed: i }); }
  } else if (D.tip === "altin") {
    for (const a of D.H) { const v = (D.u - a.d) / (1.65 - D.g * 0.2), y1 = sandikY(w, h) - m * 0.13; if (v < 0) continue; if (a.s === 1) { const q = D.u - a.t; if (q < 0.4) { c.strokeStyle = `rgba(255,240,170,${1 - q / 0.4})`; c.lineWidth = 3; c.beginPath(); c.arc(D.x * w, y1, m * (0.05 + q * 0.3), 0, TAU); c.stroke(); } continue; } if (a.s < 0 && D.u - a.t > 0.8) continue; const y = a.s < 0 ? sandikY(w, h) + m * 0.03 - Math.abs(Math.sin((D.u - a.t) * 8)) * m * 0.05 * (1 - (D.u - a.t)) : h * 0.1 + (y1 - h * 0.1) * v * v; c.save(); c.translate(a.x * w + (a.s < 0 ? (D.u - a.t) * m * 0.2 : 0), y); c.scale(Math.cos(t * 6 + a.d * 5), 1); O("#b87d14", 0, 0, m * 0.042); O("#ffd766", 0, 0, m * 0.034); O("#c98d1c", 0, 0, m * 0.012); c.restore(); }
    const x = D.x * w, y = sandikY(w, h), s = m * 0.27; O("rgba(0,0,0,.35)", x, y + s * 0.03, s * 0.66, s * 0.1); c.fillStyle = "#4a2410"; c.beginPath(); c.moveTo(x - s * 0.5, y - s * 0.42); c.lineTo(x - s * 0.44, y - s * 0.76); c.lineTo(x + s * 0.44, y - s * 0.76); c.lineTo(x + s * 0.5, y - s * 0.42); c.fill(); const n = Math.min(20, D.puan * 1.3); for (let i = 0; i < n; i++) O(i % 2 ? "#ffd766" : "#e2a92e", x + (rs(i) - 0.5) * s * 0.8, y - s * 0.44 - rs(i + 4) * s * (0.05 + n * 0.007), s * 0.085, s * 0.045); c.fillStyle = "#7a4218"; c.fillRect(x - s * 0.52, y - s * 0.44, s * 1.04, s * 0.44); c.fillStyle = "#d9a53a"; for (const q of [-0.52, -0.05, 0.42]) c.fillRect(x + q * s, y - s * 0.44, s * 0.1, s * 0.44); O("#3a1c0a", x, y - s * 0.24, s * 0.03);
    if (D.u < 2.2) { c.globalAlpha = k01(2.2 - D.u); c.strokeStyle = "#fff0c0"; c.lineWidth = 4; c.lineCap = "round"; for (const d of [-1, 1]) { const q = Math.sin(t * 6) * 5; c.beginPath(); c.moveTo(x + d * (s * 0.72 + q), y - s * 0.4); c.lineTo(x + d * (s * 0.88 + q), y - s * 0.24); c.lineTo(x + d * (s * 0.72 + q), y - s * 0.08); c.stroke(); } c.globalAlpha = 1; }
  } else {
    const K = kagit(w, h), X = a => K.x + a.x * K.s, Y = a => K.y + a.y * K.b; c.fillStyle = "rgba(20,4,8,.62)"; c.fillRect(0, 0, w, h); c.save(); c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 24; c.fillStyle = "#f6e8c4"; c.beginPath(); c.roundRect(K.x, K.y, K.s, K.b, 10); c.fill(); c.restore(); c.strokeStyle = "#c39a48"; c.lineWidth = 3; c.strokeRect(K.x + 9, K.y + 9, K.s - 18, K.b - 18);
    const son = D.bitti ? k01((D.u - D.bitti) / 0.5) : 0; c.lineCap = c.lineJoin = "round"; const ciz = (r, q) => { c.strokeStyle = r; c.lineWidth = q; let b = 0; for (const e of [...KES, D.H.length]) { for (let i = b + 1; i < e; i++) { const A = D.H[i - 1], B = D.H[i]; if (!(A.s && B.s) && !D.bitti) continue; c.beginPath(); c.moveTo(X(A), Y(A)); c.lineTo(X(B), Y(B)); c.stroke(); } b = e; } };
    if (son) { c.save(); c.globalAlpha = son; c.strokeStyle = "#4f9a86"; c.lineWidth = K.s * 0.005; for (let i = 0; i < 9; i++) { const X0 = K.x + K.s * (0.12 + i * 0.1), Y0 = K.y + K.b * (i % 2 ? 0.92 : 0.1 + (i % 3) * 0.05), z = i % 2 ? -1 : 1; if (i > 2 && i < 6 && z > 0) continue; c.beginPath(); c.arc(X0, Y0, K.s * 0.045 * son, 0, Math.PI * 1.4); c.stroke(); for (let q = 0; q < 5; q++) { const a = q / 5 * TAU + i; O(i % 2 ? "#c8323c" : "#2f62b4", X0 + Math.cos(a) * K.s * 0.017 * son, Y0 + Math.sin(a) * K.s * 0.017 * son, K.s * 0.0125 * son); } O("#f4c85a", X0, Y0, K.s * 0.01); } c.restore(); }
    ciz("#1d2f6a", K.s * 0.026); ciz(son ? `rgba(244,200,90,${son})` : "#3b55a8", K.s * 0.013);
    D.H.forEach((a, i) => { if (a.s || D.bitti) return; const q = 1 + Math.sin(t * 5 - i * 0.5) * 0.25; O("#a8202c", X(a), Y(a), K.s * 0.0095 * q); });
    if (D.kx != null && D.u - D.kt < 0.6) { c.save(); c.translate(D.kx, D.ky); c.rotate(0.6); c.fillStyle = "#5a2c14"; c.fillRect(-4, -K.s * 0.24, 8, K.s * 0.19); c.fillStyle = "#1d1a22"; c.beginPath(); c.moveTo(-4, -K.s * 0.05); c.lineTo(4, -K.s * 0.05); c.lineTo(0, 0); c.fill(); c.restore(); }
  }
  for (const z of D.iz) { const q = D.u - z.t; if (q > 0.5) continue; if (z.k === "su") for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = q * m * 0.32; O(`rgba(130,205,255,${1 - q * 2})`, z.x + Math.cos(a) * r, z.y + Math.sin(a) * r * 0.7 + q * q * m * 0.5, m * 0.012); } else { const bx = w * (0.08 + Math.max(0, Math.min(5, Math.round((z.x / w - 0.08) / 0.168))) * 0.168), by = h * 0.8, v = k01(q / 0.14); if (v < 1) { const x = bx + (z.x - bx) * v, y = by + (z.y - by) * v, a = Math.atan2(z.y - by, z.x - bx); c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = "#6a4726"; c.fillRect(-m * 0.11, -1.5, m * 0.11, 3); c.fillStyle = "#e6ecf2"; c.beginPath(); c.moveTo(m * 0.02, 0); c.lineTo(-4, -5); c.lineTo(-4, 5); c.fill(); c.fillStyle = "#c8323c"; c.fillRect(-m * 0.11, -4, m * 0.025, 8); c.restore(); } c.strokeStyle = `rgba(255,250,220,${1 - q * 2})`; c.lineWidth = 3; c.beginPath(); c.arc(z.x, z.y, 6 + q * m * 0.2, 0, TAU); c.stroke(); } }
}
