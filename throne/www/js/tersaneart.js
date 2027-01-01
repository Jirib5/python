// tersaneart.js (2.72): Tersâne-i Amire'nin resmi, 1200 × 900. Kasımpaşa kıyısında, kaptan paşanın köşkünden Haliç'e bakılır:
// kızaklarda burnu bize dönük gövdeler (omurga, kaburga, kaplama, güverte), karşıda İstanbul sırtları, solda Haliç'in ağzını kapatan zincir, sağda tersane gözleri.
// Ölçü: göz 20 m yukarıda, ufuk 262'de (B); rıhtımın ucu 74 m ötede. Önde model tezgâhı. Kurallar ve dokunma tersanesayfa.js'te.
import { kut, oval, cokgen, cizgi, dusey, yatay, koyu, acik, kat, rs, gok, selvi, agac, tasDuvar, kemerYol, cati, karYama, buhar, alev } from "./mimari.js";
import { mvs, KIR, yamac, uzakSirt, deniz, denizCanli, buzlar } from "./acikart.js";
import { cami, selatin } from "./cami.js";
import { ayasofya } from "./filmsaray.js";
import { ev } from "./evler.js";
import { baba, fici } from "./limanart.js";
import { derin } from "./derin.js";
import { dongu } from "./katman.js";
import { person } from "./life.js";
import { kadirga, kalyon, kayik } from "./gemi.js";
import { simgeCiz } from "./simge.js";

export const W = 1200, H = 900, B = derin(600, 262, 900, 20), RIHTIM = 74;
const TAU = Math.PI * 2, kar = s => s === "kis", m = y => (y - 262) / 20, k01 = v => Math.max(0, Math.min(1, v)), KY = 262 + 18000 / RIHTIM;   // KY: rıhtımın kenarı
export const KULE = [[34, 520, 1], [236, 322, 0.34]], KERESTE = [134, 584], KAZAN = [1050, 606], KAPTAN = [104, 796], MASA = 786;
// kızaklar: n tanesi yan yana; [X metre, yakın ucun resimdeki yeri]
const ARA = n => Math.min(9.7, 40 / n), Z0 = 46;
export const kizakX = (n, i) => (i - (n - 1) / 2) * ARA(n);
export const kizakYer = (n, i) => { const [x, y] = B.P(kizakX(n, i), 0, Z0); return [x, y]; };
export const dar = n => Math.min(1, ARA(n) / 8.2);   // çok kızak olunca gövdeler de biraz incelir

// ---------- gemiler yandan: demirde yelkenler sarılı
export function gemiCiz(c, x, y, s, t, id, dir = 1, o = {}) {
  if (id === "kal") return kalyon(c, x, y, s, t, dir, o);
  kadirga(c, x, y, s * (id === "bas" ? 1.08 : 1), t, dir, { ...o, ...(id === "bas" ? { hull: "#8a4a1a", band: "#d8a02c", n: 17 } : id === "mav" ? { hull: "#4a2c18", band: "#2f5a6a", n: 11 } : {}) });
}

// ============================================================ kızaktaki gövde: üç boyutlu tel kafes, uzaktan yakına boyanır
const DIZ = { kad: { b: 2.6, h: 2.5, r: "#b07c46", bant: "#a8242e" }, bas: { b: 2.9, h: 2.8, r: "#b8843e", bant: "#d8a02c" }, mav: { b: 3.6, h: 3.4, r: "#96683c", bant: "#2f5a6a" }, kal: { b: 3.9, h: 5.2, r: "#a5743f", bant: "#b02a34" } }, BOY = 26, N = 14, J = 7;
const en = q => q < 0.5 ? 1 - Math.pow(1 - q / 0.5, 2.3) : 1 - 0.42 * Math.pow((q - 0.5) / 0.5, 2.6), LX = [-0.46, 0.78, -0.42];
const ton = (r, k) => k < 1 ? koyu(r, Math.min(0.8, 1 - k)) : acik(r, Math.min(0.5, (k - 1) * 0.8));
// u: 0 omurga … 1 bitmiş · o.dz ileri kayma (suya inerken) · o.dy · o.k incelik
export function govde(c, X, u, id, o = {}) {
  const D = DIZ[id], k = o.k || 1, b = D.b * k, h = D.h, kal = id === "kal", dz = o.dz || 0, dy = o.dy || 0, d1 = X > 0.01 ? 1 : -1, su = o.su, alt = q => 0.9 + 1.5 * Math.pow(Math.max(0, 0.14 - q) / 0.14, 2) + 0.7 * Math.pow(Math.max(0, q - 0.84) / 0.16, 2);
  const ust = q => 0.9 + h + 0.9 * Math.pow(1 - q, 3) + 1.1 * Math.pow(q, 4) + (kal ? (q > 0.7 ? 1.9 : q < 0.2 ? 1.1 : 0) : 0), Q = i => i / N;
  const P3 = (q, a, d, disa = 0) => { const y0 = alt(q), y1 = ust(q); return [X + d * (en(q) * b * Math.pow(Math.sin(a * Math.PI / 2), 0.72) + disa), dy + y0 + (y1 - y0) * Math.pow(a, 1.45), Z0 + dz + q * BOY]; }, pr = p => B.P(...p), kab = k01(u / 0.42), kap = k01((u - 0.28) / 0.46), gv = u > 0.74, bit = u > 0.88, KH = 20;
  const yuz = (i, j, d) => { const a = P3(Q(i), j / J, d), e = P3(Q(i), (j + 1) / J, d), f = P3(Q(i + 1), (j + 1) / J, d), g = P3(Q(i + 1), j / J, d); if (su !== undefined && Math.max(e[1], f[1]) < su) return; let nx = (e[1] - a[1]) * (g[2] - a[2]) - (e[2] - a[2]) * (g[1] - a[1]), ny = (e[2] - a[2]) * (g[0] - a[0]) - (e[0] - a[0]) * (g[2] - a[2]), nz = (e[0] - a[0]) * (g[1] - a[1]) - (e[1] - a[1]) * (g[0] - a[0]); const L = Math.hypot(nx, ny, nz) || 1; if (nx * d - ny * 0.25 < 0) { nx = -nx; ny = -ny; nz = -nz; } nx /= L; ny /= L; nz /= L; const dis = nx * (0 - a[0]) + ny * (KH - a[1]) + nz * (0 - a[2]) > 0, lam = Math.max(0, (dis ? 1 : -1) * (nx * LX[0] + ny * LX[1] + nz * LX[2]));
    const boya = bit && j === J - 1 && dis ? D.bant : bit && dis && j < 3 ? "#d8c9a2" : D.r; cokgen(c, ton(boya, (dis ? 0.62 : 0.5) + lam * 0.56 + (rs(i * 7 + j * 3) - 0.5) * 0.07), [pr(a), pr(e), pr(f), pr(g)], "rgba(50,26,10,.34)", 0.6); };
  const kaburga = (i, d) => { const L = []; for (let j = 0; j <= 8; j++) L.push(pr(P3(Q(i), j / 8, d))); const w = B.m(Z0 + dz + Q(i) * BOY) * 0.2; cizgi(c, koyu(D.r, 0.5), w * 1.5, ...L); cizgi(c, acik(D.r, 0.12), w * 0.8, ...L.map(p => [p[0] - w * 0.2, p[1] - w * 0.1])); };
  const dayak = d => { if (o.payandasiz) return; for (const q of [0.84, 0.6, 0.36, 0.16]) { const e = P3(q, 0.62, d), a = [X + d * (en(q) * b + 1.5), 0, Z0 + q * BOY], w = B.m(a[2]) * 0.15; cizgi(c, "#5a381e", w * 1.5, pr(a), pr(e)); cizgi(c, "#a0703e", w * 0.8, pr(a), pr(e)); } };
  c.save(); c.lineJoin = "round"; c.lineCap = "round";
  if (!o.payandasiz) { const G = []; for (let i = 0; i <= N; i++) G.push(B.P(X + en(Q(i)) * b * 0.96 + 0.3, 0, Z0 + Q(i) * BOY)); for (let i = N; i >= 0; i--) G.push(B.P(X - en(Q(i)) * b * 0.96 + 0.1, 0, Z0 + Q(i) * BOY)); cokgen(c, "rgba(34,20,10,.42)", G); for (let i = N; i >= 1; i -= 2) { const [x, y] = B.P(X, 0, Z0 + Q(i) * BOY), q = B.m(Z0 + Q(i) * BOY); kut(c, "#4a2c16", x - q * 0.7, y - q * 0.9, q * 1.4, q * 0.9); kut(c, "#8a5f36", x - q * 0.7, y - q * 0.9, q * 1.4, q * 0.34); } dayak(d1); }
  { const L = []; for (let i = N; i >= 0; i--) L.push(pr([X, dy + alt(Q(i)), Z0 + dz + Q(i) * BOY])); if (su === undefined) { cizgi(c, koyu(D.r, 0.6), B.m(Z0 + 10) * 0.46, ...L); cizgi(c, koyu(D.r, 0.2), B.m(Z0 + 10) * 0.26, ...L); } }
  const nk = Math.round(kab * N), strip = Math.round(kap * J);
  for (let i = N - 1; i >= 0; i--) { const var_ = N - 1 - i < nk || kap > 0; if (!var_) continue;
    kaburga(i + 1, d1); for (let j = 0; j < strip; j++) yuz(i, j, d1);
    if (gv) { const q0 = Math.max(0.05, Q(i)), q1 = Math.min(0.97, Q(i + 1)), F = q => (en(q) * b - 0.16) * 0.97, yd = q => dy + ust(q) - 0.55, r = [[X - F(q0), yd(q0), q0], [X + F(q0), yd(q0), q0], [X + F(q1), yd(q1), q1], [X - F(q1), yd(q1), q1]].map(([x, y, q]) => B.P(x, y, Z0 + dz + q * BOY)); cokgen(c, i % 2 ? "#c9a06a" : "#d3ab74", r, "rgba(70,40,18,.4)", 0.6);
      if (!kal && i > 1 && i < N - 1) { for (const d of [-1, 1]) cizgi(c, "#8a5f36", B.m(Z0 + q0 * BOY) * 0.16, B.P(X + d * 0.5, yd(q0) + 0.3, Z0 + dz + q0 * BOY + 0.5), B.P(X + d * F(q0) * 0.95, yd(q0) + 0.3, Z0 + dz + q0 * BOY)); } const g = [[-0.34, q0], [0.34, q0], [0.34, q1], [-0.34, q1]].map(([x, q]) => B.P(X + x, yd(q) + 0.3, Z0 + dz + q * BOY)); cokgen(c, "#a87a46", g, "rgba(60,32,14,.5)", 0.6); }
    for (let j = 0; j < strip; j++) yuz(i, j, -d1); if (strip < J) { kaburga(i, d1); kaburga(i, -d1); }
    if (bit && i === Math.round(N * 0.42)) { const q = Q(i), z = Z0 + dz + q * BOY, a = B.P(X, dy + ust(q) - 0.5, z), e = B.P(X, dy + ust(q) + (kal ? 11 : 9), z), w = B.m(z) * 0.34; cizgi(c, "#4a2c16", w, a, e); cizgi(c, "#8f6238", w * 0.5, [a[0] - w * 0.14, a[1]], [e[0] - w * 0.14, e[1]]); cokgen(c, "#b8242e", [[e[0], e[1]], [e[0] - w * 7, e[1] + w * 1.2], [e[0], e[1] + w * 2.4]]); }
    if (kal && kap >= 1 && i > 2 && i < N - 2) { const a = pr(P3(Q(i) + 0.012, 0.8, -d1, 0.02)), e = pr(P3(Q(i) + 0.05, 0.9, -d1, 0.02)); cokgen(c, "#2a1710", [[a[0], a[1]], [a[0], e[1]], [e[0], e[1]], [e[0], a[1]]]); } }
  if (u > 0.06) { const a = pr([X, dy + alt(0), Z0 + dz]), e = pr([X, dy + ust(0) + 0.5, Z0 + dz - 0.3]), w = B.m(Z0) * 0.3; cizgi(c, koyu(D.r, 0.55), w * 1.4, a, e); cizgi(c, acik(D.r, 0.1), w * 0.7, [a[0] - w * 0.2, a[1]], [e[0] - w * 0.2, e[1]]); if (gv && !kal) { const t = pr([X, dy + ust(0) + 0.2, Z0 + dz - 3.6]), y = pr([X, dy + ust(0) - 0.1, Z0 + dz + 1]); cizgi(c, koyu(D.r, 0.55), w * 1.3, y, t); cizgi(c, acik(D.r, 0.06), w * 0.6, [y[0] - w * 0.2, y[1] - w * 0.2], [t[0] - w * 0.16, t[1] - w * 0.16]); if (bit) oval(c, "#e0b04e", t[0], t[1], w * 0.9, w * 0.9); } }
  if (bit && !kal) for (const d of [d1, -d1]) { const L = [0.16, 0.5, 0.86].map(q => B.P(X + d * (b + 0.9), dy + ust(0.5) + 0.25, Z0 + dz + q * BOY)); cizgi(c, "#4a2c16", B.m(Z0 + 10) * 0.2, ...L); cizgi(c, "#b98a54", B.m(Z0 + 10) * 0.1, ...L); for (let i = 0; i < 9; i++) { const q = 0.18 + i * 0.08; cizgi(c, "#7a5230", 1, B.P(X + d * en(q) * b * 0.96, dy + ust(q), Z0 + dz + q * BOY), B.P(X + d * (b + 0.9), dy + ust(0.5) + 0.25, Z0 + dz + q * BOY)); } }
  if (!o.payandasiz) dayak(-d1); c.restore();
}
export function kizakta(c, n, i, id, u) {   // duran gövde küçük bir resimde saklanır; iş ilerledikçe yenilenir
  const X = kizakX(n, i), [x, y] = B.P(X, 0, Z0), k = dar(n), K = Math.round(u * 16) / 16;
  dongu(c, "tkz" + id + K + "|" + n + "|" + i, 1, 0, x, y, [170, 360, 170, 34], g => { g.translate(-x, -y); govde(g, X, K, id, { k }); });
}

// ============================================================ duran arka
export function tersaneDur(c, s, n, baskent = true) {
  const k = kar(s), mv = mvs(s), R = KIR[s]; c.lineJoin = "round"; c.lineCap = "butt"; gok(c, W, 300, mv, { bulut: 5, toh: 9 });
  uzakSirt(c, s, -10, 330, 276, 30, 4); kut(c, dusey(c, 210, 300, `rgba(${R.pus},0)`, `rgba(${R.pus},.6)`), 0, 210, W, 92);
  deniz(c, s, 0, W, 272, 540, { n: 260, b: 1.5 }); if (baskent) istanbul(c, s, k, mv, R); else kasaba(c, s, k, mv, R);
  { const x0 = baskent ? 222 : 120; for (let i = 0; i < 14; i++) kut(c, dusey(c, 306, 322 + i * 4, `rgba(50,58,52,${0.34 * (i + 1) / 14})`, "rgba(50,58,52,0)"), x0 + i * 12, 306, i === 13 ? W : 12, 74); } if (k) buzlar(c, 300, 700, 440, 500, 300);
  // bizim kıyı: toprak, yonga, taş rıhtım
  kut(c, dusey(c, KY, 900, kat(R.toprak[0], "#cbb58c", 0.5), R.toprak[1]), 0, KY, W, 900 - KY); for (let i = 0; i < 260; i++) { const u = Math.pow(rs(i * 3), 1.4), y = KY + 14 + u * 300, q = m(y) / 20, x = rs(i * 7) * W; if (i % 3) oval(c, i % 2 ? "rgba(255,244,214,.16)" : "rgba(66,42,22,.13)", x, y, 30 * q, 6 * q); else if (!k) cokgen(c, i % 2 ? "#e6c892" : "#cfa96c", [[x, y], [x + 9 * q, y - 2 * q], [x + 10 * q, y + q], [x + 1, y + 2.6 * q]]); }
  rihtim(c, k); for (let i = 0; i < n; i++) kizakYolu(c, kizakX(n, i), n, k); gozler(c, k); kiyiEsya(c, k);
  if (k) for (const [x, y, a] of [[250, 640, 70], [960, 700, 90], [420, 740, 60], [1120, 740, 70], [60, 700, 60]]) karYama(c, x, y, a, a * 0.2, x);
}
function istanbul(c, s, k, mv, R) {   // Sarayburnu'ndan Fatih'e İstanbul sırtları
  const T = x => 292 - 30 * k01((x - 206) / 70) - 12 * Math.sin((x - 206) * 0.012) - 38 * Math.exp(-Math.pow((x - 770) / 130, 2)) - 30 * Math.exp(-Math.pow((x - 1120) / 110, 2)) + 12 * Math.exp(-Math.pow((x - 965) / 60, 2));
  yamac(c, s, 206, W + 10, T, 306, 13, { sira: 4, boy: 74 });
  // saray burnu: ağaçlar, adalet kulesi, mutfak bacaları
  for (let i = 0; i < 26; i++) { const x = 212 + i * 7 + rs(i) * 4; (i % 3 ? selvi : agac)(c, x, T(x) + 16, (i % 3 ? 22 : 18) + rs(i * 3) * 8, mv, i); } kut(c, "#dccdaa", 268, T(268) - 34, 12, 40); cokgen(c, k ? "#eef3f7" : "#73839a", [[265, T(268) - 34], [283, T(268) - 34], [274, T(268) - 48]]); for (let i = 0; i < 6; i++) { const x = 292 + i * 9; kut(c, "#d8caa8", x, T(x) - 8, 6, 14); c.fillStyle = k ? "#eef3f7" : "#8292a6"; c.beginPath(); c.arc(x + 3, T(x) - 8, 4.4, Math.PI, 0); c.fill(); kut(c, "#c8b895", x + 2, T(x) - 18, 2.4, 8); }
  ayasofya(c, 424, T(424) + 8, 1.06, k); cami(c, 560, T(560) + 4, 34, { kar: k }); selatin(c, 772, T(772) + 8, 104, { minare: 4, kar: k }); cami(c, 918, T(918) + 4, 40, { kar: k }); cami(c, 1118, T(1118) + 6, 62, { kar: k });
  for (const [x, h] of [[486, 30], [640, 34], [694, 30], [850, 32], [1010, 30], [1180, 34]]) selvi(c, x, T(x) + 12, h, mv, x);
  // Haliç surları ve iskeleler
  tasDuvar(c, 226, 292, W, 15, "#cbb994", 5, 3, {}); for (let x = 226; x < W; x += 9) kut(c, "#d2c19c", x, 288, 5.400, 5); for (let i = 0; i < 9; i++) { const x = 300 + i * 104; kut(c, "#c2b08a", x, 284, 13, 23); kut(c, k ? "#eef3f7" : "#dccba6", x - 1, 282, 15, 3); if (i % 2) { c.fillStyle = "#3a2a20"; kemerYol(c, x + 40, x + 47, 296, 300, 307); c.fill(); } }
  for (let i = 0; i < 8; i++) { const x = 330 + i * 110 + rs(i) * 30; kut(c, "#6a4a30", x, 305, 30, 3); ev(c, x + 2, 306, 11, 9, { toh: i, kar: k, mv }); }
  kut(c, dusey(c, 214, 308, `rgba(${R.pus},0)`, `rgba(${R.pus},.4)`), 206, 214, W, 94);
}
function kasaba(c, s, k, mv, R) {   // taşra tersanesinin karşısı: yamaçta kasaba, burunda kale
  const T = x => 296 - 44 * k01((x - 110) / 160) - 20 * Math.sin(x * 0.006) - 40 * Math.exp(-Math.pow((x - 980) / 170, 2)); yamac(c, s, 112, W + 10, T, 306, 15, { sira: 4, boy: 90 }); cami(c, 640, T(640) + 12, 56, { kar: k }); cami(c, 860, T(860) + 6, 38, { kar: k });
  { const y = T(1010) + 8; tasDuvar(c, 930, y - 40, 170, 40, "#cdbb95", 8, 5, {}); for (let x = 930; x < 1096; x += 13) kut(c, "#d6c5a0", x, y - 46, 7, 7); for (const x of [918, 1002, 1090]) { tasDuvar(c, x, y - 62, 28, 64, "#d2c19c", 8, x & 7, {}); for (let i = 0; i < 3; i++) kut(c, "#dccba6", x - 1 + i * 11, y - 69, 7, 8); } } for (const [x, h] of [[240, 34], [330, 40], [700, 34], [780, 38], [1150, 36]]) selvi(c, x, T(x) + 14, h, mv, x); kut(c, dusey(c, 200, 308, `rgba(${R.pus},0)`, `rgba(${R.pus},.4)`), 112, 200, W, 108);
}
function rihtim(c, k) { tasDuvar(c, 0, KY - 3, W, 16, "#d3c4a0", 8, 4, { derz: 0.3 }); kut(c, k ? "#f4f7fa" : "#e6d9b8", 0, KY - 6, W, 5); kut(c, "rgba(30,18,10,.34)", 0, KY + 12, W, 4); kut(c, "rgba(16,34,44,.4)", 0, KY - 12, W, 6); for (const x of [286, 352, 404, 800]) baba(c, [x, KY + 4], 30, k); }
function kizakYolu(c, X, n, k) {   // taş döşeli yatak, üstünde yağlı kızak ağaçları; suya kadar iner
  const g = Math.min(2.9, ARA(n) * 0.36), P = (x, z, y = 0) => B.P(X + x, y, z); cokgen(c, k ? "#dbe2e8" : "#bba884", [P(-g, 44), P(g, 44), P(g, 76), P(-g, 76)]); cokgen(c, dusey(c, KY - 8, 690, "rgba(50,32,16,.34)", "rgba(50,32,16,.08)"), [P(-g, 44), P(g, 44), P(g, 76), P(-g, 76)]);
  for (let i = 0; i < 20; i++) { const z = 76 - i * 1.66, q = B.m(z), [x, y] = P(-g * 0.86, z), [x1] = P(g * 0.86, z); kut(c, i % 2 ? "#7d5430" : "#8d623a", x, y - q * 0.22, x1 - x, q * 0.34); kut(c, "rgba(255,232,190,.26)", x, y - q * 0.22, x1 - x, q * 0.08); } for (const d of [-0.9, 0.9]) { const w = Math.min(1, g / 2.9); cokgen(c, "#4e3018", [P(d * w - 0.2, 43), P(d * w + 0.2, 43), P(d * w + 0.2, 78, -0.6), P(d * w - 0.2, 78, -0.6)]); cokgen(c, "#b98a54", [P(d * w - 0.14, 43), P(d * w + 0.05, 43), P(d * w + 0.05, 78, -0.6), P(d * w - 0.14, 78, -0.6)]); }
}
function gozler(c, k) {   // tersane gözleri: taş ayaklar, sivri kemerler, kiremit çatılar; içlerinde kızakta tekneler
  const ge = 122, gy = KY + 22, h = 92; for (let i = 0; i < 3; i++) { const x = 856 + i * ge; kut(c, i % 2 ? "#cfbf98" : "#d8c9a4", x, gy - h, ge, h); tasDuvar(c, x, gy - h, 16, h, "#dccdaa", 8, i); tasDuvar(c, x + ge - 16, gy - h, 16, h, "#c9b990", 8, i + 4); c.fillStyle = dusey(c, gy - h, gy, "#1d1411", [0.6, "#3a2a1e"], [1, "#5a4430"]); kemerYol(c, x + 15, x + ge - 15, gy - h - 2, gy - h * 0.5, gy); c.fill(); const a = x + ge / 2;
    if (i !== 1) { for (const d of [-1, 1]) { cizgi(c, "#8a5f36", 3, [a + d * 42, gy], [a + d * 26, gy - 30]); } c.fillStyle = yatay(c, a - 34, a + 34, "#9a6a3c", [0.5, "#c28e54"], [1, "#6a4324"]); c.beginPath(); c.moveTo(a - 33, gy - 46); c.quadraticCurveTo(a - 30, gy - 8, a, gy - 5); c.quadraticCurveTo(a + 30, gy - 8, a + 33, gy - 46); c.quadraticCurveTo(a, gy - 34, a - 33, gy - 46); c.fill(); for (const q of [0.3, 0.55, 0.8]) { c.strokeStyle = "rgba(60,32,14,.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(a - 33 * (1 - q * 0.3), gy - 46 + 36 * q); c.quadraticCurveTo(a, gy - 34 + 29 * q, a + 33 * (1 - q * 0.3), gy - 46 + 36 * q); c.stroke(); } cizgi(c, "#4e2e18", 3, [a, gy - 44], [a, gy - 4]); cizgi(c, i ? "#2f5a6a" : "#a8302c", 2.6, [a - 32, gy - 43], [a, gy - 33], [a + 32, gy - 43]); }
    else for (let j = 0; j < 9; j++) { const r = j < 4 ? 0 : j < 7 ? 1 : 2, X = a - 30 + r * 8 + (j - [0, 4, 7][r]) * 17, Y = gy - 9 - r * 14; oval(c, "#6a4424", X, Y, 8.4, 8.4); oval(c, "#dcb784", X, Y, 6.8, 6.8); oval(c, "rgba(120,78,40,.5)", X, Y, 3.4, 3.4); }
    cati(c, x - 3, x + ge + 3, gy - h + 3, 52, { gir: ge * 0.46, b: 7, kar: k }); } kut(c, dusey(c, gy - 2, gy + 30, "rgba(40,24,12,.42)", "rgba(40,24,12,0)"), 850, gy, 360, 30);
}
function kiyiEsya(c, k) {   // kıyının duran eşyası: çapalar, halatlar, fıçılar, kürekler, zift ocağının duvarı
  const [fx, fy] = KAZAN; oval(c, "rgba(24,14,8,.36)", fx + 6, fy + 2, 92, 13); tasDuvar(c, fx - 78, fy - 42, 156, 44, "#a8755a", 8, 6, { derz: 0.3 }); kut(c, k ? "#f4f7fa" : "#c9a088", fx - 82, fy - 47, 164, 7); for (const d of [-38, 38]) { c.fillStyle = "#1c1210"; kemerYol(c, fx + d - 20, fx + d + 20, fy - 34, fy - 22, fy); c.fill(); }
  for (const [x, y, q] of [[1180, 648, 0.5], [1196, 664, 0.54], [1152, 672, 0.52]]) fici(c, x, y, q, k);
  const capa = (x, y, q, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(q, q); oval(c, "rgba(24,14,8,.3)", 4, 8, 52, 8, -a); c.strokeStyle = "#2f2b2a"; c.lineWidth = 7; c.beginPath(); c.moveTo(-40, 0); c.lineTo(40, 0); c.moveTo(28, -30); c.quadraticCurveTo(56, 0, 28, 30); c.stroke(); cokgen(c, "#2f2b2a", [[20, -36], [34, -38], [32, -22]]); cokgen(c, "#2f2b2a", [[20, 36], [34, 38], [32, 22]]); c.strokeStyle = "#6a625e"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-38, -2); c.lineTo(38, -2); c.stroke(); c.lineWidth = 4; c.strokeStyle = "#2f2b2a"; c.beginPath(); c.arc(-46, 0, 7, 0, TAU); c.stroke(); kut(c, "#7a5230", -36, -26, 8, 52); c.restore(); };
  capa(1112, 704, 0.86, 0.5); capa(1040, 734, 0.7, -0.24); for (const [x, y, q] of [[1168, 744, 1.2], [1088, 760, 0.9], [318, 560, 0.7]]) for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? "#cdb27a" : "#b0935c"; c.lineWidth = 7 * q; c.beginPath(); c.ellipse(x, y - i * 5.4 * q, 24 * q, 8 * q, 0, 0, TAU); c.stroke(); }
  // tersane gözlerinin önünde sehpaya dizilmiş kürekler
  for (const x of [896, 966]) { cizgi(c, "#4a2c16", 4, [x - 7, 552], [x, 534]); cizgi(c, "#4a2c16", 4, [x + 7, 552], [x, 534]); } for (let i = 0; i < 6; i++) { const y = 535 - i * 3, x = 878 + rs(i) * 7; cizgi(c, i % 2 ? "#c49a62" : "#a87a46", 2.6, [x, y], [x + 100, y - 1]); cokgen(c, i % 2 ? "#d2aa72" : "#b88c54", [[x + 96, y - 2], [x + 124, y - 3.4], [x + 124, y + 1.6], [x + 96, y + 0.8]]); }
}
export function hizarci(c, t, az) {   // hızarcılar: kalın kalası sehpanın üstünde, biri altta biri üstte, uzun hızarla biçerler
  const x = 214, y = 690, s = m(y) * 1.8; dongu(c, "tnhizar", 10, az ? 0.1 : t * 0.34, x, y, [74, 104, 74, 12], (g, u) => { const v = Math.sin(u * TAU) * 7, H = -44; oval(g, "rgba(24,14,8,.32)", 2, 2, 66, 8); for (const d of [-46, 46]) { cizgi(g, "#4a2c16", 5, [d - 13, 2], [d, H + 4]); cizgi(g, "#4a2c16", 5, [d + 13, 2], [d, H + 4]); cizgi(g, "#8a5f36", 2, [d - 14, 1], [d - 1, H + 4]); }
    person(g, 17, 1, s * 0.98, { act: "stand", t: 1, seed: 3, dir: -1, robe: "#7a6a4a", inner: "#e6dac0", hat: "takke", hatColor: "#e8dcc0", kilik: "yelek", ustRenk: "#5a4a7a", salvar: "#4a5560", beard: "#2a1a10", armTo: [0.25, -0.83 + v * 0.012], backTo: [0.2, -0.8 + v * 0.012], frontPose: "fist", backPose: "fist", kal: true, top: false });
    kut(g, "#c79c62", -62, H - 10, 124, 14); kut(g, "#e2bd84", -62, H - 10, 124, 4); cizgi(g, "#8a5f36", 1, [-62, H - 3], [62, H - 3]); kut(g, "#a87a46", 58, H - 10, 5, 14); kut(g, "#5a381e", -8, H - 10, 70, 1.6);
    cokgen(g, "#9aa4ac", [[4, H - 30 + v], [9, H - 30 + v], [8, 0 - 8 + v], [5, 0 - 8 + v]]); cizgi(g, "#5f6a72", 0.8, [4.400, H - 30 + v], [5, -8 + v]); cizgi(g, "#6a4424", 3, [-3, H - 30 + v], [15, H - 30 + v]); cizgi(g, "#6a4424", 3, [1, -8 + v], [13, -8 + v]);
    person(g, -10, H - 9, s, { act: "bend", t: 1, seed: 8, dir: 1, robe: "#8a4a3a", inner: "#e6dac0", hat: "dolama", kilik: "onluk", onlukRenk: "#a88a62", salvar: "#3f4a56", beard: "#5a4a3a", beardLen: 0.4, armTo: [0.36, -0.52 + v * 0.02], backTo: [0.3, -0.5 + v * 0.02], frontPose: "fist", backPose: "fist", kal: true }); });
}

// ============================================================ canlı parçalar
export function kuleler(c, k) {   // zincirin iki ucundaki kuleler
  for (const [x, y, q] of KULE) dongu(c, "tkule" + q + (k ? "k" : ""), 1, 0, x, y, [90 * q, 250 * q, 90 * q, 20], g => { g.scale(q, q); oval(g, "rgba(20,34,40,.34)", 0, 4, 84, 12); tasDuvar(g, -60, -40, 120, 44, "#a5946e", 11, 5, {}); tasDuvar(g, -44, -168, 88, 130, "#cdbb95", 12, 7, { derz: 0.26 }); kut(g, yatay(g, -44, 44, "rgba(255,246,216,.34)", [0.4, "rgba(255,246,216,0)"], [1, "rgba(40,26,20,.4)"]), -44, -168, 88, 130); for (let i = 0; i < 5; i++) kut(g, "#b9a67e", -50 + i * 21, -178, 8, 12); tasDuvar(g, -52, -196, 104, 20, "#d6c5a0", 10, 3, {}); for (let i = 0; i < 5; i++) { kut(g, "#d6c5a0", -52 + i * 22.6, -212, 13.6, 17); if (k) kut(g, "#f6f9fb", -53 + i * 22.6, -215, 15.6, 5); } g.fillStyle = "#2a1c16"; kemerYol(g, -11, 11, -150, -138, -118); g.fill(); kut(g, "#2a1c16", -3, -92, 6, 22); g.fillStyle = "#1c1210"; kemerYol(g, 14, 40, -62, -48, -32); g.fill(); });
}
export function zincir(c, acik_, t) {   // kapalıyken dubalar üstünde gerili; açıkken iki ucu kulelerden suya iner, ortası dipte
  const [a, b] = KULE, x0 = a[0] + 30, y0 = a[1] - 46, x1 = b[0] - 8, y1 = b[1] - 12; const halka = (x, y, q, i, aci) => { c.strokeStyle = i % 2 ? "#26211f" : "#4a423e"; c.lineWidth = 4.6 * q; c.beginPath(); c.ellipse(x, y, 11 * q, (i % 2 ? 3 : 6.4) * q, aci, 0, TAU); c.stroke(); };
  if (acik_) { for (let i = 0; i < 5; i++) halka(x0 + i * 10.5, y0 - 2 + i * i * 1.1, 0.96 - i * 0.02, i, 0.1 + i * 0.16); for (let i = 0; i < 4; i++) halka(x1 - i * 3, y1 + i * i * 1.3, 0.34, i, 2 - i * 0.1); for (const [x, y, q] of [[x0 + 46, y0 + 20, 1], [x1 - 9, y1 + 14, 0.34]]) for (let k = 0; k < 2; k++) { const u = (t * 0.5 + k / 2) % 1; c.strokeStyle = `rgba(236,248,250,${0.5 * (1 - u)})`; c.lineWidth = 1.6 * q + 0.3; c.beginPath(); c.ellipse(x, y, (6 + u * 22) * q, (2 + u * 5) * q, 0, 0, TAU); c.stroke(); } return; }
  for (let i = 0, n = 34; i <= n; i++) { const u = 1 - Math.pow(1 - i / n, 1.7), q = a[2] + (b[2] - a[2]) * u, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 26 + Math.sin(t * 1.5 + i) * 1.2 * q; if (i % 6 === 3) { oval(c, "rgba(16,34,44,.3)", x, y + 9 * q, 26 * q, 5 * q); kut(c, yatay(c, x - 22 * q, x + 22 * q, "#8a5f36", "#4a2c16"), x - 22 * q, y - 1, 44 * q, 11 * q); } halka(x, y, q, i, -0.72); }
}
export const suCanli = (c, t) => denizCanli(c, t, 240, 850, 322, 496, { n: 22, b: 2 });
export function keresteCiz(c, kn, dus) {   // tomruk istifi; yeni alınan yukarıdan iner
  const [x, y] = KERESTE; oval(c, "rgba(24,14,8,.34)", x + 4, y + 5, 104, 12); for (const d of [-84, 84]) { cizgi(c, "#4a2c16", 7, [x + d, y + 4], [x + d, y - 66]); cizgi(c, "#8a5f36", 3, [x + d - 1, y + 2], [x + d - 1, y - 64]); }
  for (let i = 0; i < kn; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, q = i - [0, 4, 7][r], X = x - 57 + r * 19 + q * 38, Y = y - 16 - r * 31 - dus(i); dongu(c, "tkut" + i % 3, 1, 0, X, Y, [22, 40, 44, 22], g => { for (let j = 5; j >= 0; j--) oval(g, j ? ["#7a5230", "#6e4828"][j % 2] : "#7a5230", j * 3.6, -j * 4.2, 18, 18); oval(g, "#c99a62", 0, 0, 16, 16); oval(g, "#e6c492", -1, -1, 14.4, 14.4); g.strokeStyle = "rgba(140,92,48,.6)"; g.lineWidth = 1.3; for (const R of [4, 7.6, 11]) { g.beginPath(); g.ellipse(-0.6 + i % 3, -0.6, R, R * 0.94, 0, 0, TAU); g.stroke(); } cizgi(g, "rgba(110,66,32,.5)", 1.2, [0, 0], [9, 7 - i % 3 * 5]); }); }
}
export function ocakCiz(c, t, gur) {   // zift ocağı: iki kazan, karıştıran usta
  const [x, y] = KAZAN; for (const d of [-38, 38]) { alev(c, x + d, y - 1, 26, t + d, { odun: false, isik: gur ? 3.4 : 2.2 }); dongu(c, "tkzn", 1, 0, x + d, y - 46, [40, 44, 40, 10], g => { g.fillStyle = yatay(g, -32, 32, "#57504c", [0.3, "#7c736e"], [0.6, "#332e2c"], [1, "#171413"]); g.beginPath(); g.moveTo(-31, -24); g.bezierCurveTo(-34, 2, -20, 8, 0, 8); g.bezierCurveTo(20, 8, 34, 2, 31, -24); g.closePath(); g.fill(); oval(g, "#6a625e", 0, -24, 33, 8); oval(g, "#0d0a09", 0, -24, 28, 6); oval(g, "rgba(255,190,120,.3)", -9, -25, 9, 2); }); buhar(c, x + d, y - 74, 34, t + d, "kara", gur ? 0.9 : 0.6, 5); }
  const u = Math.sin(t * 1.6); cizgi(c, "#8a5f36", 4, [x + 84 + u * 3, y - 96], [x + 42 + u * 9, y - 68]); person(c, x + 100, y + 2, 74, { act: "stand", t, seed: 4, dir: -1, robe: "#6a4a36", inner: "#d8ccb0", hat: "keceli", kilik: "onluk", onlukRenk: "#7a5a3c", sash: "#8a3a2a", salvar: "#3f4a56", beard: "#2a1a10", beardLen: 0.5, armTo: [0.24 - u * 0.02, -0.62], backTo: [0.16 - u * 0.02, -0.56], frontPose: "fist", backPose: "fist", kal: true, yav: "tnzift" });
}
const USTA = [{ robe: "#8a5a2a", hat: "takke", hatColor: "#e8dcc0", beard: "#3a2414" }, { robe: "#4a6a5a", hat: "keceli", beard: null, biyik: "#2a1a10", sade: true }, { robe: "#7a3a3a", hat: "dolama", beard: "#6a5a48" }, { robe: "#3a5a7a", hat: "kulah", beard: null, biyik: "#5a3a20", sade: true }, { robe: "#6a5a3a", hat: "takke", hatColor: "#a8323a", beard: "#1e140e" }];
export function marangoz(c, n, i, t, az) {   // kızağın başında iki usta: biri keserle yontar, öteki kaplama tahtasını çakar
  const X = kizakX(n, i), g = 2.9 * dar(n) + 0.9; for (const [d, z, j] of [[-1, 47.5, 0], [1, 53, 1]]) { const [x, y] = B.P(X + d * g, 0, z), s = B.m(z) * 1.8, v = az ? 0.4 : Math.abs(Math.sin(t * 3.4 + i * 1.7 + j * 2)), L = USTA[(i * 2 + j) % 5]; person(c, x, y, s, { act: j ? "stand" : "bend", t: t + i + j, seed: i * 5 + j, dir: -d, inner: "#e6dac0", kilik: "onluk", onlukRenk: "#a88a62", salvar: "#4a5560", ...L, armTo: j ? [0.25, -0.66 - v * 0.14] : [0.3, -0.3 - v * 0.16], backTo: j ? [0.2, -0.56] : [0.22, -0.4], frontPose: "fist", kal: true, kare: 1, yav: "tnu" + i + j }); }
}
export function tasiyanlar(c, t, az) {   // kızakların önünden kereste taşıyanlar
  for (const [i, dir, y, v, f] of [[0, 1, 724, 20, 0.15], [1, -1, 744, 22, 0.62]]) { const yol = 1400, u = (t * v / yol + f) % 1, x = dir > 0 ? -60 + u * yol : 1260 - u * yol, s = m(y) * 1.8; if (x > 1000 && x < 1220) continue; person(c, x, y, s, { act: az ? "stand" : "carry", yuk: "odun", t: t * v / (0.476 * s), seed: 20 + i, dir, inner: "#e6dac0", salvar: "#4a5560", ...USTA[i + 2], kal: true, kare: 1 }); }
}
export const kayiklar = (c, t) => { for (const [v, y, s, f, dir] of [[9, 326, 17, 0.2, 1], [12, 352, 24, 0.7, -1]]) { const u = (t * v / 1100 + f) % 1, x = dir > 0 ? 250 + u * 640 : 890 - u * 640; kayik(c, x, y, s, t, dir, { renk: dir > 0 ? "#3f6a7a" : "#8a4a3a", toh: y }); } };

// ============================================================ ön: kaptan köşkünün model tezgâhı
export function masaDur(c) {
  kut(c, dusey(c, MASA - 20, MASA, "rgba(30,14,6,0)", "rgba(30,14,6,.5)"), 0, MASA - 20, W, 20); const r = "#7a4727"; cokgen(c, dusey(c, MASA, MASA + 52, acik(r, 0.16), r), [[-10, MASA], [W + 10, MASA], [W + 10, MASA + 52], [-10, MASA + 52]]); for (let i = 0; i < 26; i++) cizgi(c, i % 2 ? "rgba(40,16,4,.16)" : "rgba(255,220,170,.1)", 1, [rs(i) * W - 80, MASA + 5 + rs(i * 3) * 44], [rs(i) * W + 140, MASA + 5 + rs(i * 3) * 44]);
  // tezgâhın üstünde modellerin arasında duran iş: gemi planı, pergel, cetvel, hokka
  for (const [x, w, a] of [[430, 74, 0.02], [912, 66, -0.03]]) { c.save(); c.translate(x, MASA + 24); c.rotate(a); cokgen(c, "rgba(20,8,2,.34)", [[-w * 0.9 + 4, -14], [w * 0.9 + 4, -14], [w + 5, 19], [-w + 3, 19]]); cokgen(c, "#efe0ba", [[-w * 0.9, -17], [w * 0.9, -17], [w, 15], [-w, 15]], "#c2a670", 1); c.strokeStyle = "rgba(90,52,26,.75)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-w * 0.7, -3); c.quadraticCurveTo(-w * 0.5, 9, 0, 9); c.quadraticCurveTo(w * 0.56, 9, w * 0.74, -5); c.lineTo(-w * 0.7, -3); c.stroke(); for (let k = -4; k <= 4; k++) cizgi(c, "rgba(90,52,26,.5)", 0.9, [k * w * 0.13, -3.6], [k * w * 0.14, 8 - Math.abs(k) * 0.7]); cizgi(c, "rgba(160,50,40,.7)", 1, [-w * 0.8, -10], [w * 0.5, -10]); c.restore(); }
  cizgi(c, "#c9973c", 3, [646, MASA + 34], [662, MASA + 8]); cizgi(c, "#c9973c", 3, [680, MASA + 36], [662, MASA + 8]); oval(c, "#ecc566", 662, MASA + 8, 4.4, 4); cokgen(c, "#d8b06a", [[1120, MASA + 14], [1192, MASA + 9], [1193, MASA + 15], [1121, MASA + 21]]); for (let i = 0; i < 9; i++) cizgi(c, "#6a3f1c", 0.9, [1126 + i * 7.6, MASA + 14 - i * 0.5], [1126.5 + i * 7.6, MASA + 18 - i * 0.5]);
  kut(c, dusey(c, MASA + 50, 900, koyu(r, 0.1), koyu(r, 0.5)), -10, MASA + 50, W + 20, 70); kut(c, acik(r, 0.3), -10, MASA + 50, W + 20, 3); kut(c, "rgba(20,6,2,.4)", -10, MASA + 53, W + 20, 5); for (let i = 0; i < 8; i++) { const x = 6 + i * 150; c.strokeStyle = "rgba(226,178,96,.3)"; c.lineWidth = 2; c.strokeRect(x, MASA + 64, 138, 40); }
}
export const model = (c, id, x, alindi) => { const s = id === "kal" ? 93 : 105; if (!alindi) dongu(c, "tnmdl" + id, 1, 0, x - 6, 799, [s, s * 1.16, s, 36], g => gemiCiz(g, 0, 0, s, 1.3, id, 1, { kara: true, model: true })); kizakAyak(c, x, 824); };
export function kizakAyak(c, x, y) {   // tezgâhtaki modelin altlığı: gövdeyi iki çatal tutar (modelden sonra çizilir)
  dongu(c, "tnayak", 1, 0, x, y, [90, 30, 90, 12], g => { for (const d of [-38, 34]) { cokgen(g, "#4a2814", [[d - 7, 4], [d + 7, 4], [d + 10, -17], [d + 5, -17], [d, -7], [d - 5, -17], [d - 10, -17]]); cokgen(g, "#a8743f", [[d - 7, 4], [d + 1, 4], [d, -6], [d - 5, -16], [d - 9, -16]]); } kut(g, "rgba(20,8,2,.4)", -56, 8, 118, 4); kut(g, "#5f3619", -58, 2, 116, 7); kut(g, "#b98448", -58, 2, 116, 2.4); });
}
export function kilit(c, x, y, r) { oval(c, "rgba(30,10,8,.82)", x, y, r, r); c.strokeStyle = "#e0b050"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r - 2, 0, TAU); c.stroke(); simgeCiz(c, "kilit", x, y, r * 1.3, "#ffe08a"); }
export function sicrama(c, x, y, v) { if (v <= 0 || v >= 1) return; for (let i = 0; i < 16; i++) { const a = rs(i * 3) * Math.PI, R = 30 + rs(i) * 60; oval(c, `rgba(240,250,255,${0.85 * (1 - v)})`, x + Math.cos(a) * R * v * 1.5, y - Math.sin(v * Math.PI) * (30 + rs(i * 5) * 60) * Math.sin(a), 7 * (1 - v) + 2, 7 * (1 - v) + 2); } oval(c, `rgba(240,250,255,${0.5 * (1 - v)})`, x, y, 60 + v * 60, 10 + v * 8); }
