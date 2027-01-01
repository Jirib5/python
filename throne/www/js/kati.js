// kati.js (2.72): üç boyutta düşünülen küçük katı cisimler: top namlusu, kundak, teker, kalıp, pota, yuvarlak ocak. Yüzeyleri tek tek ışıklandırılır;
// bir kez boyanıp saklanan resimler içindir (katman, dongu). B: derin(...) ölçüsü · noktalar [X, Y, Z] metre · iki ışık: gün (serin) ve kor (turuncu).
import { cokgen } from "./mimari.js";
export const birim = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
export const capraz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const ic = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const ekle = (p, ...L) => { const r = p.slice(); for (const [v, k] of L) { r[0] += v[0] * k; r[1] += v[1] * k; r[2] += v[2] * k; } return r; };
const hx = r => [1, 3, 5].map(i => parseInt(r.slice(i, i + 2), 16)), HX = new Map(), renkOku = r => { let q = HX.get(r); if (!q) HX.set(r, q = hx(r)); return q; };
// ışıklar: o.gun / o.kor [yön, şiddet, renk]; o.parlak: madenin parıltısı; o.ortam: gölgenin açıklığı
const GUN = [birim([0.5, 0.72, -0.2]), 0.78, [1, 0.97, 0.9]], KOR = [birim([-0.92, 0.16, -0.1]), 0.34, [1, 0.56, 0.24]];
export function boya(r, n, v, o = {}) {
  const b = renkOku(r), G = o.gun || GUN, K = o.kor || KOR, a = (o.ortam ?? 0.36) + 0.12 * n[1], g = Math.max(0, ic(n, G[0])) * G[1], k = Math.max(0, ic(n, K[0])) * K[1]; let s = 0, sk = 0;
  if (o.parlak) { const h = birim([G[0][0] + v[0], G[0][1] + v[1], G[0][2] + v[2]]); s = Math.pow(Math.max(0, ic(n, h)), o.sert || 22) * o.parlak; const q = birim([K[0][0] + v[0], K[0][1] + v[1], K[0][2] + v[2]]); sk = Math.pow(Math.max(0, ic(n, q)), (o.sert || 22) * 0.6) * o.parlak * 0.6; }
  return `rgb(${[0, 1, 2].map(i => Math.round(Math.min(255, b[i] * (a + g * G[2][i] + k * K[2][i]) + 255 * (s * [1, 0.94, 0.78][i] + sk * [1, 0.6, 0.3][i])))).join(",")})`;
}
const goz = (B, p) => birim([-p[0], B.goz - p[1], -p[2]]);
// düz yüzey: L köşeler, n dışa bakan dikme (verilmezse köşelerden); o.ters: arkası da çizilir
export function yuz(c, B, L, r, o = {}) {
  let n = o.n || birim(capraz([L[1][0] - L[0][0], L[1][1] - L[0][1], L[1][2] - L[0][2]], [L[2][0] - L[0][0], L[2][1] - L[0][1], L[2][2] - L[0][2]])); const v = goz(B, L[0]); if (ic(n, v) < 0) { if (o.n && !o.ters) return false; n = [-n[0], -n[1], -n[2]]; }
  const f = o.duz || boya(r, n, v, o); cokgen(c, f, L.map(p => B.P(p[0], p[1], p[2])), o.kenar || f, o.kalin || 0.7); return true;
}
// dönel cisim: P başlangıç, a eksen (birim), profil [[boy, yarıçap, renk?, parlak?], …] boyu artan sırayla
export function donel(c, B, P, a, profil, r, o = {}) {
  const e1 = birim(capraz(a, Math.abs(a[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), e2 = capraz(e1, a), K = o.dilim || 30, S = []; for (let i = 0; i < profil.length - 1; i++) { const m = (profil[i][0] + profil[i + 1][0]) / 2, p = ekle(P, [a, m]); S.push([Math.hypot(p[0], p[1] - B.goz, p[2]), i]); } S.sort((x, y) => y[0] - x[0]);
  for (const [, i] of S) { const A = profil[i], D = profil[i + 1], ds = D[0] - A[0], dr = D[1] - A[1], rk = A[2] || r, q = A[3] === undefined ? o : { ...o, parlak: A[3] };
    for (let k = 0; k < K; k++) { const t0 = k / K * 6.28319, t1 = (k + 1) / K * 6.28319, tm = (t0 + t1) / 2, d = t => [e1[0] * Math.cos(t) + e2[0] * Math.sin(t), e1[1] * Math.cos(t) + e2[1] * Math.sin(t), e1[2] * Math.cos(t) + e2[2] * Math.sin(t)], m = d(tm), n = birim([m[0] * ds - a[0] * dr, m[1] * ds - a[1] * dr, m[2] * ds - a[2] * dr]), d0 = d(t0), d1 = d(t1), p = [ekle(P, [a, A[0]], [d0, A[1]]), ekle(P, [a, A[0]], [d1, A[1]]), ekle(P, [a, D[0]], [d1, D[1]]), ekle(P, [a, D[0]], [d0, D[1]])];
      const v = goz(B, p[0]); if (ic(n, v) < -0.02) continue; const f = boya(rk, n, v, q); cokgen(c, f, p.map(z => B.P(z[0], z[1], z[2])), f, 0.8); } }
}
// duran teker: M göbek, R yarıçap, u tekerin baktığı yatay yön (birim), o.en kalınlık, o.parmak, o.ahsap, o.demir
export function teker(c, B, M, R, u, o = {}) {
  const v = [u[2], 0, -u[0]], en = o.en || 0.08, d = ic(v, goz(B, M)) > 0 ? 1 : -1, N = 32, ah = o.ahsap || "#8a5a30", de = o.demir || "#4a4a52", ri = R * 0.82, P = (t, r, z) => ekle(M, [u, Math.cos(t) * r], [[0, 1, 0], Math.sin(t) * r], [v, z * d * en / 2]), q = { ortam: 0.4 };
  const dis = (r, z0, z1, ters, rk) => { for (let k = 0; k < N; k++) { const a = k / N * 6.28319, b = (k + 1) / N * 6.28319, m = (a + b) / 2, n = [u[0] * Math.cos(m), Math.sin(m), u[2] * Math.cos(m)], nn = ters ? n.map(x => -x) : n; yuz(c, B, [P(a, r, z0), P(b, r, z0), P(b, r, z1), P(a, r, z1)], rk, { ...q, n: nn }); } };
  dis(ri, -1, 1, true, ah); const pn = o.parmak || 10; for (let i = 0; i < pn; i++) { const a = i / pn * 6.28319 + 0.2, w = R * 0.045, s = [-Math.sin(a) * w, Math.cos(a) * w], K = (r, k, z) => ekle(M, [u, Math.cos(a) * r + s[0] * k], [[0, 1, 0], Math.sin(a) * r + s[1] * k], [v, z * d * en / 2]); yuz(c, B, [K(R * 0.12, -1, -0.3), K(ri, -1, -0.3), K(ri, 1, -0.3), K(R * 0.12, 1, -0.3)], "#4a2c16", { ters: true, duz: "#3a2212" }); yuz(c, B, [K(R * 0.12, -1, 0.5), K(ri, -1, 0.5), K(ri, 1, 0.5), K(R * 0.12, 1, 0.5)], ah, { ...q, n: v.map(x => x * d), kenar: "rgba(40,20,8,.5)" }); }
  dis(R, -1, 1, false, de); for (let k = 0; k < N; k++) { const a = k / N * 6.28319, b = (k + 1) / N * 6.28319; yuz(c, B, [P(a, ri, 1), P(b, ri, 1), P(b, R * 0.96, 1), P(a, R * 0.96, 1)], k % 4 ? ah : "#744822", { ...q, n: v.map(x => x * d) }); yuz(c, B, [P(a, R * 0.96, 1), P(b, R * 0.96, 1), P(b, R, 1), P(a, R, 1)], de, { ...q, n: v.map(x => x * d), parlak: 0.2 }); }
  donel(c, B, ekle(M, [v, d * en * 0.2]), v.map(x => x * d), [[0, R * 0.15, ah], [en * 0.7, R * 0.14, ah], [en * 0.7 + 0.001, R * 0.1, de], [en * 1.05, R * 0.08, de, 0.4], [en * 1.06, 0, de]], ah, { dilim: 14 });
}
// kutu: O köşe, üç kenar vektörü [yön, boy]
export function kutu3(c, B, O, [a, A], [b, D], [e, E], r, o = {}) {
  const p = (i, j, k) => ekle(O, [a, A * i], [b, D * j], [e, E * k]), Y = [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], e, -1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1], e, 1], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], a, -1], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1], a, 1], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1], b, -1], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], b, 1]];
  for (const q of Y) yuz(c, B, q.slice(0, 4).map(z => p(...z)), r, { ...o, n: q[4].map(z => z * q[5]) });
}
// kalın levha: L [boy, yükseklik] köşeleri (u yönü ve düşey), yanal yeri s, kalınlığı en; kundağın yanakları
export function levha3(c, B, O, u, L, s, en, r, o = {}) {
  const v = [u[2], 0, -u[0]], P = (q, k) => ekle(O, [u, q[0]], [[0, 1, 0], q[1]], [v, s + k * en / 2]), n = L.length; let al = 0; for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n]; al += a[0] * b[1] - b[0] * a[1]; } const yon = al > 0 ? 1 : -1;
  for (const k of [-1, 1]) yuz(c, B, L.map(q => P(q, k)), r, { ...o, n: v.map(x => x * k), kenar: o.cizgi });
  for (let i = 0; i < n; i++) { const a = L[i], b = L[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], N = birim([u[0] * dy * yon, -dx * yon, u[2] * dy * yon]); yuz(c, B, [P(a, -1), P(b, -1), P(b, 1), P(a, 1)], r, { ...o, n: N, kenar: o.cizgi }); }
}
