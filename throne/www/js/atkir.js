// atkir.js (2.71): tımar edilmemiş atın tozu ve çamuru. Ahır sahnesi, tımar oyunu (groom.js) ve tımar filmi aynı lekeleri kullanır.
// Ölçü birimi atın boyudur (s): (0, 0) ayaklarının ortası, baş +x, sırt −y (flat.js flatHorse).
import { S, dayIndex } from "./state.js";
import { cinsOf } from "./atcins.js";

const TAU = Math.PI * 2, rs = n => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
export const ATYERI = { x: 560, y: 690, s: 420 };   // tımar oyununda ve filminde atın yeri
export const kirli = () => !!(S && S.w && S.w.horse && S.w.horse.fed !== dayIndex());   // bugün tımar edilmedi

// o günün lekeleri: gövdede altı, bacaklarda iki
export function lekeler(gun = 0) {
  const L = []; for (let i = 0; i < 6; i++) { const u = rs(gun * 7 + i), v = rs(gun * 13 + i * 3 + 5), a = i / 6 * TAU + u * 0.5, k = 0.35 + v * 0.45; L.push({ x: Math.cos(a) * 0.52 * k - 0.02, y: -0.585 + Math.sin(a) * 0.15 * k, r: 0.034 + rs(gun + i * 11) ** 1.5 * 0.03, seed: rs(gun * 3 + i * 17) * 9 }); }
  return L.concat({ x: -0.28, y: -0.27, r: 0.028, seed: 3, leg: 1 }, { x: 0.386, y: -0.24, r: 0.028, seed: 7, leg: 1 });
}
// Kurumuş çamur: kenarı tüye karışan, ortası çatlak leke; çevresinde serpinti. a (1 … 0) ovaladıkça küçülür
// Her leke bir kez küçük bir tuvale boyanır, sonra o basılır (at her karede yeniden çizilir)
const LEKE = new Map();
export function camur(c, x, y, r, sd, a = 1) {
  const m = c.getTransform(), k = Math.min(3, Math.hypot(m.a, m.b) || 1), d = Math.max(0, Math.min(12, Math.round(a * 12))), an = `${sd}|${r.toFixed(1)}|${d}|${Math.round(k * 12)}`, R = r * 4.1; let cv = LEKE.get(an);
  if (!cv) { if (LEKE.size > 40) LEKE.delete(LEKE.keys().next().value); cv = document.createElement("canvas"); cv.width = cv.height = Math.max(2, Math.ceil(R * 2 * k)); const g = cv.getContext("2d"); g.scale(cv.width / (R * 2), cv.height / (R * 2)); lekeCiz(g, R, R, r, sd, d / 12); LEKE.set(an, cv); }
  c.drawImage(cv, x - R, y - R, R * 2, R * 2);
}
function lekeCiz(c, x, y, r, sd, a) {
  const q = 0.5 + 0.5 * a, N = 15, u = i => rs(sd * 31.7 + i * 7.3); c.save(); c.translate(x, y); c.scale(1.26, 0.8); c.rotate((u(90) - 0.5) * 0.7); c.globalAlpha *= 0.25 + 0.75 * a;
  const leke = (X, Y, R0, j, col) => { const T = i => { const k = ((i % N) + N) % N, d = R0 * q * (0.68 + 0.5 * u(j * 20 + k)); return [X * r + Math.cos(k / N * TAU) * d, Y * r + Math.sin(k / N * TAU) * d]; }, o = (p, e) => [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2]; c.fillStyle = col; c.beginPath(); c.moveTo(...o(T(N - 1), T(0))); for (let i = 0; i < N; i++) c.quadraticCurveTo(...T(i), ...o(T(i), T(i + 1))); c.fill(); };
  { const g = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.9 * q); g.addColorStop(0, "rgba(120,90,52,.6)"); g.addColorStop(0.5, "rgba(120,90,52,.3)"); g.addColorStop(1, "rgba(120,90,52,0)"); c.fillStyle = g; c.fillRect(-r * 2, -r * 2, r * 4, r * 4); }
  for (let j = 0; j < 5; j++) { const b = u(j + 40) * TAU, d = 0.5 + u(j + 50) * 0.42; leke(Math.cos(b) * d, Math.sin(b) * d, r * (0.24 + u(j + 60) * 0.24), j + 2, "rgba(108,79,45,.8)"); }
  leke(0, 0, r * 0.94, 0, "rgba(104,75,42,.92)"); leke(-0.06, -0.1, r * 0.62, 1, "rgba(130,98,58,.7)"); leke(0.2, 0.16, r * 0.3, 8, "rgba(84,58,30,.5)"); leke(-0.24, -0.26, r * 0.24, 9, "rgba(168,136,92,.5)");
  c.strokeStyle = "rgba(48,28,10,.32)"; c.lineWidth = r * 0.028; for (let i = 0; i < 5; i++) { const b = u(i + 3) * TAU, d = r * 0.6 * q; c.beginPath(); c.moveTo(Math.cos(b) * d * 0.2, Math.sin(b) * d * 0.2); c.lineTo(Math.cos(b + 0.5) * d * 0.6, Math.sin(b + 0.5) * d * 0.6); c.lineTo(Math.cos(b + 0.1) * d, Math.sin(b + 0.1) * d); c.stroke(); }
  for (let i = 0; i < 26; i++) { const b = rs(sd * 5 + i * 3) * TAU, d = r * (1 + rs(sd * 9 + i * 5) ** 1.6 * 1.7), e = r * (0.03 + rs(sd * 3 + i * 7) ** 3 * 0.16); c.fillStyle = i % 3 ? "rgba(104,75,42,.9)" : "rgba(130,98,58,.7)"; c.beginPath(); c.ellipse(Math.cos(b) * d, Math.sin(b) * d, e * 1.4, e, b, 0, TAU); c.fill(); }
  c.restore();
}
// kurumuş toz: bir kez boyanır, sonra resmi basılır. k: 1 kirli … 0 temiz
let TOZ = null;
export function toz(c, s, k = 1) {
  if (k <= 0) return; const m = c.getTransform(), q = Math.min(3, Math.hypot(m.a, m.b) || 1), an = Math.round(s) + "|" + Math.round(q * 20);
  if (!TOZ || TOZ.an !== an) {
    const cv = document.createElement("canvas"); cv.width = Math.ceil(1.46 * s * q); cv.height = Math.ceil(0.78 * s * q); const g = cv.getContext("2d"); g.scale(q, q); g.translate(0.56 * s, 1.14 * s); g.lineCap = "round"; const b = s / 420;
    for (let i = 0; i < 420; i++) { const x = (-0.5 + (i * 0.6180339 % 1) * 1.36) * s, y = (-1.12 + (i * 0.7548776 % 1) * 0.72) * s; if (i % 6 === 0) { const R = 46 * b, d = g.createRadialGradient(x, y, 2 * b, x, y, R); d.addColorStop(0, "rgba(132,102,62,.36)"); d.addColorStop(1, "rgba(140,112,74,0)"); g.fillStyle = d; g.fillRect(x - R, y - R, R * 2, R * 2); } else { g.strokeStyle = `rgba(112,88,56,${0.12 + rs(i) * 0.16})`; g.lineWidth = (1 + rs(i * 3) * 1.4) * b; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 7 * b, y + 3 * b); g.stroke(); } }
    // karnı ve göğsü çamurlu yoldan sıçramış
    for (let i = 0; i < 90; i++) { const u = rs(i * 5 + 2), x = (-0.44 + u * 0.92) * s, y = (-0.405 - rs(i * 3) ** 2 * 0.17) * s, r = (1.2 + rs(i * 7) * 3.4) * b; g.fillStyle = `rgba(92,64,34,${0.45 + rs(i) * 0.4})`; g.beginPath(); g.ellipse(x, y, r * 1.2, r, 0, 0, TAU); g.fill(); }
    TOZ = { an, cv };
  }
  c.save(); c.globalAlpha *= k; c.drawImage(TOZ.cv, -0.56 * s, -1.14 * s, 1.46 * s, 0.78 * s); c.restore();
}
// flatHorse'un overlay'i: tozlu, lekeli gövde
export const kirKat = (gun = 0) => { const L = lekeler(gun).filter(p => !p.leg); return (c, s) => { toz(c, s, 1); for (const p of L) camur(c, p.x * s, p.y * s, p.r * 1.25 * s, p.seed); }; };
// temiz at: sağrısında ve omzunda ışıltı
export function parilti(c, s, k = 1) {
  c.save(); c.translate(0, -0.7 * s); c.scale(1, 0.24); for (const [X, r, a] of [[-0.22, 0.22, 0.3], [0.16, 0.26, 0.24]]) { const g = c.createRadialGradient(X * s, 0, 2, X * s, 0, r * s); g.addColorStop(0, `rgba(255,246,220,${a * k})`); g.addColorStop(1, "rgba(255,246,220,0)"); c.fillStyle = g; c.fillRect((X - r) * s, -r * s, r * 2 * s, r * 2 * s); } c.restore();
}
// bacaklar gövdenin dışında kaldığı için çamurları attan sonra çizilir; (x, y) ayakların ortası, a (1 … 0) ya da [uzak arka, uzak ön, yakın arka, yakın ön]
const BACAK = new Map();
export function bacakKir(c, x, y, s, gun = 0, cins = null, a = 1) {
  const L = (Array.isArray(a) ? a : [a, a, a, a]).map(v => Math.round(Math.max(0, Math.min(1, v)) * 12) / 12); if (!L.some(v => v > 0)) return; const C = cinsOf(cins), en = C.en || 1, yk = C.yk || 1, m = c.getTransform(), k = Math.min(3, Math.hypot(m.a, m.b) || 1), W = 0.96 * s * en, H = 0.36 * s * yk, an = [gun, en, yk, C.ky || 1, Math.round(s), Math.round(k * 20), ...L].join("|"); let cv = BACAK.get(an);
  if (!cv) { if (BACAK.size > 5) BACAK.delete(BACAK.keys().next().value); cv = document.createElement("canvas"); cv.width = Math.max(2, Math.ceil(W * k)); cv.height = Math.max(2, Math.ceil(H * k)); const g = cv.getContext("2d"); g.scale(cv.width / W, cv.height / H); g.translate(0.44 * s * en, 0.34 * s * yk); g.scale(en, yk); bacakCiz(g, s, gun, C.ky || 1, L); BACAK.set(an, cv); }
  c.drawImage(cv, x - 0.44 * s * en, y - 0.34 * s * yk, W, H);
}
function bacakCiz(c, s, gun, ky, L) {
  c.lineCap = "round";
  [[-0.36, 0.76], [0.3, 0.76], [-0.27, 1], [0.39, 1]].forEach(([h, k], j) => {
    const X = v => (h + v * ky) * s, u = i => rs(gun * 5 + j * 11 + i * 3), yol = () => { c.beginPath(); c.moveTo(X(-0.029), -0.3 * s); c.lineTo(X(-0.029), -0.12 * s); c.lineTo(X(-0.027), -0.09 * s); c.lineTo(X(-0.02), -0.036 * s); c.lineTo(X(-0.023), -0.003 * s); c.lineTo(X(0.047), -0.003 * s); c.lineTo(X(0.033), -0.036 * s); c.lineTo(X(0.02), -0.09 * s); c.lineTo(X(0.021), -0.12 * s); c.lineTo(X(0.021), -0.3 * s); c.closePath(); };
    const kr = (r, f) => { const n = parseInt(r.slice(1), 16); return `rgba(${Math.round((n >> 16) * k)},${Math.round((n >> 8 & 255) * k)},${Math.round((n & 255) * k)},${f})`; };
    if (L[j] <= 0) return; c.save(); c.globalAlpha *= L[j]; yol(); c.clip(); const ust = -0.13 - u(0) * 0.05, g = c.createLinearGradient(0, (ust - 0.05) * s, 0, 0); g.addColorStop(0, kr("#7a5a35", 0)); g.addColorStop(0.3, kr("#7a5a35", 0.62)); g.addColorStop(0.7, kr("#654727", 0.86)); g.addColorStop(1, kr("#573b1e", 0.95)); c.fillStyle = g; c.fillRect(X(-0.06), (ust - 0.05) * s, 0.13 * s, (0.05 - ust) * s);
    for (let i = 0; i < 9; i++) { c.strokeStyle = kr(i % 3 ? "#654727" : "#8f6f44", 0.75); c.lineWidth = (0.004 + u(i) * 0.006) * s; const e = -0.026 + u(i + 9) * 0.046, y0 = (-0.1 - u(i + 20) * 0.13) * s; c.beginPath(); c.moveTo(X(e), y0); c.lineTo(X(e + 0.002), y0 + (0.03 + u(i + 5) * 0.05) * s); c.stroke(); }
    for (let i = 0; i < 12; i++) { c.fillStyle = kr("#654727", 0.85); c.beginPath(); c.arc(X(-0.026 + u(i * 5) * 0.044), (-0.14 - u(i * 7 + 2) ** 1.6 * 0.16) * s, (0.0022 + u(i + 31) * 0.0045) * s, 0, TAU); c.fill(); } c.restore();
  });
}
