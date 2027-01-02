// Padişahın giydirilen modeli (2.82): yüzü, başlığı, desenli kaftanı, kürkü, zırhı, silahları; ayakta ya da at üstünde. Tarifi kusam.js padGor verir.
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
import { sar, yuz, kol, govde, baslik, kilicCiz, yayCiz, sadak, sarikSar, koyult, top, at, binBacak, kaydir, ALT, BEY, CEL, KOYU } from "./figur3.js";
const TAU = Math.PI * 2;
export const ILK = { bas: "kallavi", renk: "#8a1f3c", desen: 0, ksv: 1, kurk: "#e9dfc8", sor: { tuy: "#f5efe0", tas: "#c8323c", n: 2, sv: 1 }, zirh: 0, kil: { kin: "#8a1f3c", tas: 1, sv: 1 }, sakal: "#4a3020", boy: 0.55, at: { renk: "#eee8da", yele: "#d8cfbc", seki: 1, hasa: "#8a1f3c", zirh: 1 } };
// desenler: u çevre (0-1), v boy (0-1), a/b tekrar. Döner: 0 zemin, 1 altın, 2 açık, 3 koyu
const kare = (u, v, a, b) => { const j = Math.floor(v * b), x = ((u * a + (j % 2) * 0.5) % 1 + 1) % 1 - 0.5, y = (v * b) % 1 - 0.5; return [x, y]; };
const DESEN = {
  lale: (u, v, a, b) => { const [x, y] = kare(u, v, a, b), q = Math.hypot(x * 1.7, y + 0.02), dil = y < 0 ? Math.abs(Math.abs(x) - 0.11) * 2.2 - (y + 0.3) * 0.9 : 1; return q < 0.3 && !(y < -0.12 && dil > 0.13) ? (q < 0.17 ? 2 : 1) : Math.abs(x) < 0.03 && y > 0.2 || Math.abs(Math.abs(x) - (y - 0.1) * 0.5) < 0.035 && y > 0.16 ? 1 : 0; },
  bulut: (u, v, a, b) => { const [x, y] = kare(u, v, a, b), d = Math.min(Math.hypot(x, (y + 0.1) * 1.1), Math.hypot(x - 0.17, (y - 0.06) * 1.2), Math.hypot(x + 0.17, (y - 0.06) * 1.2)); return d < 0.1 ? 2 : d < 0.17 ? 1 : 0; },
  cinte: (u, v, a, b) => { const [x, y] = kare(u, v, a, b); for (const [p, r] of [[0, -0.19], [0.17, 0.04], [-0.17, 0.04]]) { const d = Math.hypot(x - p, y - r); if (d < 0.125) return Math.hypot(x - p, y - r - 0.035) < 0.062 ? 3 : 1; } const s = Math.sin(x * 13) * 0.035; return Math.abs(y - 0.3 - s) < 0.032 && Math.abs(x) < 0.36 ? 1 : 0; },
};
const boya = (o, u, v, a, b) => { const k = o.desen ? DESEN[o.desen](u, v, a, b) : 0; return k === 1 ? ALT : k === 2 ? "#f6e9c8" : k === 3 ? koyult(o.renk, 0.62) : o.renk; };
export function sorguc3(K, M, x, y, z, s, b = 1) {
  const n = s.n || 1, alt = 0.032 * b; M.torna([[0, 0], [alt * 0.7, 0.006], [alt, 0.03 * b], [alt * 0.5, 0.06 * b], [alt * 0.72, 0.08 * b]], ALT, { x, y: y - 0.02, z, n: 14 }); M.kure(0.017 * b, s.tas, { x, y: y + 0.015 * b, z: z + 0.027 * b, n: 10, m: 8 });
  if (n > 1) for (const q of [-1, 1]) { M.kure(0.01 * b, s.tas, { x: x + q * 0.032 * b, y: y + 0.002, z: z + 0.014 * b, n: 8, m: 6 }); M.kure(0.014 * b, ALT, { x: x + q * 0.032 * b, y: y + 0.002, z: z + 0.006 * b, n: 8, m: 6 }); }
  for (let i = 0; i < n * 2 + 1; i++) { const a = (i - n) * 0.24, boy = (0.26 - Math.abs(i - n) * 0.03) * b; K.yuzey((u, v) => { const g = (u - 0.5) * 0.055 * b * Math.sin(0.25 + v * 2.7), e = a * (0.35 + v * 0.65); return [x + Math.sin(e) * v * boy + Math.cos(e) * g, y + 0.05 * b + Math.cos(e) * v * boy - Math.sin(e) * g, z - v * v * 0.08 * b - Math.abs(u - 0.5) * 0.012]; }, 2, 8, (u, v) => Math.abs(u - 0.5) < 0.2 ? koyult(s.tuy, 0.82) : v > 0.84 ? (s.tuy === "#2b2f3a" ? "#f5efe0" : "#2a2420") : s.tuy); }
}
export function basCiz(K, M, o, q) {
  const y = 1.648; let sy = y + 0.3, sz = 0.135, sx = 0.05;
  if (o.bas === "selimi") {
    sar(K, [[0, y + 0.05, 0, 0.1, 0.112], [0, y + 0.1, 0, 0.116, 0.126], [0, y + 0.34, 0, 0.122, 0.13], [0, y + 0.47, 0, 0.126, 0.132], [0, y + 0.5, 0, 0.1, 0.105], [0, y + 0.505, 0, 0.03, 0.03]], u => Math.floor(u * 44) % 2 ? BEY : "#ddd2b8", { n: q ? 44 : 12 }); for (let j = 0; j < 3; j++) { const a = j * 2.1 - 0.4; M.yuzey((u, v) => { const w = a + (u - 0.5) * 0.16, r = 0.124 + v * 0.005; return [Math.sin(w) * r, y + 0.09 + v * 0.38, Math.cos(w) * (r + 0.008)]; }, 3, 8, ALT); } sarikSar(K, y + 0.075, 0.108, "#fffdf6", 3, q); sy = y + 0.2; sz = 0.145;
  } else if (o.bas === "sarik") { baslik(K, M, "sarik", q, { sus: 0 }); sy = y + 0.18; sz = 0.13; sx = 0.03; }
  else if (o.bas === "migfer") { baslik(K, M, "migfer", q, { sus: 0 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; M.cubuk([Math.sin(a) * 0.108, y + 0.1, Math.cos(a) * 0.118], [Math.sin(a) * 0.05, y + 0.26, Math.cos(a) * 0.055], 0.005, ALT, { n: 5, r2: 0.003 }); } for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.26; M.kure(0.011, i % 2 ? "#c8323c" : "#3f9f98", { x: Math.sin(a) * 0.115, y: y + 0.09, z: Math.cos(a) * 0.126, n: 8, m: 6 }); } sy = y + 0.2; sz = 0.105; sx = 0; }
  else { baslik(K, M, "kallavi", q, { sus: 0 }); }
  if (o.sor && o.sor.tuy) sorguc3(K, M, sx, sy, sz, o.sor, 1.05 + o.sor.n * 0.1);
}
export function gurzCiz(K, M, x, y0, y1, z, g, k = 1) {
  K.cubuk([x, y0, z], [x, y1, z], 0.015 * k, "#5f3d20", { n: 10 }); for (const t of [0.06, 0.3, 0.9]) M.boru(0.02 * k, 0.02 * k, 0.03 * k, ALT, { x, y: y0 + (y1 - y0) * t, z, n: 12 }); const r = (g.tas > 1 ? ALT : g.tas ? CEL : KOYU); M.kure(0.055 * k, r, { x, y: y1, z, n: 18, m: 12 }); for (let i = 0; i < g.dilim; i++) { const a = i / g.dilim * TAU; M.yuzey((u, v) => { const h = (v - 0.5) * 2, R = (0.045 + 0.06 * (1 - h * h)) * k * (0.3 + u * 0.7); return [x + Math.sin(a) * R, y1 + h * 0.085 * k, z + Math.cos(a) * R]; }, 2, 8, (u) => u > 0.7 && g.tas ? ALT : r); } M.kure(0.02 * k, g.tas ? "#c8323c" : KOYU, { x, y: y1 + 0.1 * k, z, n: 10, m: 8 });
}
export function kilicTas(M, K, p, yon, boy, k) { kilicCiz(M, K, p, yon, boy, k.kin); const T2 = ["#e8e0d0", "#3f9f98", "#c8323c", "#dff2fa"][k.tas || 0]; M.kure(0.016, T2, { x: p[0], y: p[1] + 0.02, z: p[2] + 0.02, n: 10, m: 8 }); }
// üst beden ve kaftan; oturan: at üstünde
function beden(K, M, o, q, oturan) {
  const d = { kaftan: o.renk, ic: "#f1dfae", salvar: koyult(o.renk, 0.7), cizme: "#d9a030", kusak: o.ksv >= 6 ? "#f0dca0" : ALT, sus: 3, zirh: o.zirh || 0, etek: "uzun", oturan, kurk: o.kurk, sakal: o.sakal, sakalBoy: o.boy, biyik: o.biyik, ten: o.ten, goz: o.goz };
  d.kol = o.zirh > 1 ? "#8a9299" : o.desen ? (u, v) => boya(o, u, v, 3, 6) : koyult(o.renk, 0.95); const m0 = M.c.length; govde(K, M, q, d);
  if (o.zal) { const a = new T.Color(ALT); for (let i = m0; i < M.c.length; i += 3) { M.c[i] = M.c[i] * 0.35 + a.r * 0.65; M.c[i + 1] = M.c[i + 1] * 0.35 + a.g * 0.65; M.c[i + 2] = M.c[i + 2] * 0.35 + a.b * 0.65; } }
  // dokuma desen: gövde ve etek üstüne ince kat
  if (o.desen && q) {
    if (!o.zirh) sar(K, [[0, 1.09, 0.001, 0.166, 0.131], [0, 1.14, 0.004, 0.174, 0.134], [0, 1.21, 0.006, 0.184, 0.139], [0, 1.28, 0.008, 0.194, 0.144], [0, 1.33, 0.004, 0.192, 0.134], [0, 1.38, 0, 0.188, 0.124]].flatMap((a, i, L) => i ? [0.25, 0.5, 0.75, 1].map(t => a.map((x, k) => L[i - 1][k] + (x - L[i - 1][k]) * t)) : [a]), (u, v) => boya(o, u, v, 7, 2.6), { n: 84, acik: 1 });
    if (!oturan) { const g0 = 0.2; K.yuzey((u, v) => { const a = g0 + 0.03 + u * (TAU - g0 * 2 - 0.06), w = 0.015 + v * 0.915, r = 0.158 + Math.sqrt(w) * 0.15 + Math.sin((0.005 + u * 0.99) * 46) * 0.014 * w + 0.005; return [Math.sin(a) * r * 1.06, 1.02 - w * 0.92, Math.cos(a) * r * 0.92]; }, 190, 74, (u, v) => { const r = boya(o, u, v, 9, 6.5); return r === o.renk ? koyult(r, 0.94 + Math.sin(u * 46) * 0.07) : r; }); }
  }
  yuz(K, q, d); basCiz(K, M, o, q); return d;
}
export function padAyakta(o, q = 1) {
  const K = new Kalip(), M = new Kalip(), d = beden(K, M, o, q, 0);
  if (o.kol !== 0) for (const x of [-1, 1]) K.yuzey((u, v) => [x * (0.235 + Math.sin(u * 3.1) * 0.03), 1.36 - v * 0.92, -0.1 - u * 0.1 + v * 0.03], 10, 40, (u, v) => v > 0.96 || u < 0.05 || u > 0.92 ? ALT : koyult(o.desen ? boya(o, u * 0.5, v, 3, 7) : o.renk, 0.9));
  kol(K, M, [0.2, 1.37, 0], [0.31, 1.12, 0.03], [0.24, 1.06, 0.27], q, d); kol(K, M, [-0.2, 1.37, 0], [-0.33, 1.13, 0.0], [-0.235, 1.05, 0.15], q, d);
  if (o.kil) kilicTas(M, K, [-0.235, 1.03, 0.16], Math.PI + 0.55, 0.8, o.kil); if (o.elde === "gurz" && o.gurz) gurzCiz(K, M, 0.24, 0.86, 1.42, 0.3, o.gurz, 0.8); else { K.cubuk([0.24, 0.94, 0.27], [0.24, 1.2, 0.34], 0.018, "#f3ecdb", { n: 12 }); M.boru(0.024, 0.024, 0.02, ALT, { x: 0.24, y: 1.19, z: 0.337, rx: 0.26, n: 12 }); }
  return { K, M };
}
// at ve binici ayrı kalıplarda döner: at koşarken bacakları ayrı oynar (at3.js)
export function padAtli(o, q = 1) {
  const A = { K: new Kalip(), M: new Kalip() }, K = new Kalip(), M = new Kalip(); at(A.K, A.M, q, { ...o.at, adim: 0 }); const d = beden(K, M, o, q, 1);
  kol(K, M, [0.2, 1.37, 0], [0.33, 1.15, 0.04], [0.14, 1.06, 0.3], q, d); kol(K, M, [-0.2, 1.37, 0], [-0.29, 1.14, 0.06], [-0.1, 1.05, 0.3], q, d); if (o.kil) kilicTas(M, K, [-0.235, 1.0, 0.06], Math.PI + 0.9, 0.8, o.kil); if (o.yay) { sadak(K, M, 0.25, 0.94, -0.16, q); }
  kaydir(K, 0, 0, -0.98, 0); binBacak(K, q, d); kaydir(K, 0, 0, 1.5, -0.1); kaydir(M, 0, 0, 0.52, -0.1);
  // kaftanın etekleri atın sağrısına dökülür
  for (const x of [-1, 1]) K.yuzey((u, v) => { const a = -0.95 + u * 1.35; return [x * (0.14 + Math.sqrt(v) * 0.215 + Math.sin(u * 14) * 0.008 * v), 1.6 - v * (0.62 - Math.abs(u - 0.5) * 0.12) - v * v * 0.05, -0.1 + a * (0.12 + v * 0.26)]; }, 30, 26, (u, v) => v > 0.94 || u < 0.03 || u > 0.97 ? ALT : koyult(boya(o, u * 0.6, v, 4, 3.6), 0.92 + Math.sin(u * 14) * 0.07)); return { A, K, M };
}
export function sadeAt(a, q = 1) { const K = new Kalip(), M = new Kalip(); at(K, M, q, a); return { K, M }; }
// sergide duran kılıç: geniş yalman, altın balçak, taşlı kabza; yanında kını
export function kilicSergi(K, M, g) {
  const T2 = ["#8a5a34", "#3f9f98", "#c8323c", "#dff2fa"][g.tas || 0], eg = t => 0.2 * t * t, yol = t => [eg(t), 0.13 + t * 0.92];
  for (const q of [1, -1]) M.yuzey((u, v) => { const t = v, [x, y] = yol(t), w = (0.034 + (t > 0.68 ? Math.sin((t - 0.68) / 0.32 * Math.PI) * 0.02 : 0)) * (t > 0.86 ? 1 - ((t - 0.86) / 0.14) ** 1.6 : 1); return [x + (u - 0.5) * 2 * w, y - (u - 0.5) * w * 0.6 * t, q * 0.009 * (1 - Math.abs(u - 0.5) * 2)]; }, 10, 48, (u, v) => Math.abs(u - 0.62) < 0.07 && v < 0.66 ? "#8d979f" : g.tas && v < 0.34 && Math.abs(u - 0.35) < 0.1 + Math.sin(v * 110) * 0.09 ? ALT : u < 0.12 || u > 0.9 ? "#f2f6f8" : "#c4ccd2");
  for (const x of [-1, 1]) { M.cubuk([0, 0.115, 0], [x * 0.13, 0.115, 0], 0.014, ALT, { n: 12, r2: 0.011 }); M.kure(0.022, ALT, { x: x * 0.135, y: 0.115, n: 14, m: 10 }); } M.kutu(0.045, 0.11, 0.032, ALT, { y: 0.115 }); for (const z of [-1, 1]) { M.kure(0.019, T2, { y: 0.115, z: z * 0.018, sz: 0.6, n: 14, m: 10 }); if (g.tas > 1) for (const x of [-1, 1]) M.kure(0.009, T2, { x: x * 0.07, y: 0.115, z: z * 0.012, n: 10, m: 7 }); }
  sar(K, [[0, 0.07, 0, 0.021, 0.016], [-0.004, 0.0, 0, 0.024, 0.018], [-0.014, -0.06, 0, 0.02, 0.016], [-0.034, -0.1, 0, 0.022, 0.017]], (u, v) => Math.floor(v * 9) % 2 ? "#f0e6d0" : "#dccfae", { n: 18 }); sar(M, [[-0.03, -0.095, 0, 0.024, 0.019], [-0.052, -0.125, 0, 0.03, 0.022], [-0.085, -0.14, 0, 0.022, 0.018], [-0.1, -0.142, 0, 0.008, 0.008]], ALT, { n: 16 }); M.kure(0.011, T2, { x: -0.06, y: -0.126, z: 0.022, n: 10, m: 7 });
  const X = -0.27, kn = []; for (let i = 0; i <= 16; i++) { const t = i / 16; kn.push([X - eg(t), 0.98 - t * 0.9 - 0.02, 0, 0.046 * (t > 0.94 ? 0.6 : 1), 0.02]); } sar(K, kn, (u, v) => { const j = (v * 11) % 1, k = Math.abs(u - 0.25); return Math.hypot((k - 0.02) * 7, j - 0.5) < 0.24 ? ALT : g.kin; }, { n: 30 }); for (const [a, b] of [[0, 1.6], [5, 6], [11, 12], [14.6, 16]]) { const L = []; for (let i = a; i <= b + 0.01; i += 0.5) { const t = i / 16; L.push([X - eg(t), 0.96 - t * 0.9, 0, 0.051, 0.025]); } sar(M, L, ALT, { n: 26 }); if (g.tas) M.kure(0.014, T2, { x: L[1][0], y: L[1][1], z: 0.025, n: 10, m: 8 }); }
}
