// Kale: surlar, külahlı burçlar, kapı ve arkasındaki evler. Gedik ayrı taş bloklarla kurulur, toplar dövdükçe yıkılır.
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
import { k01 } from "./sahne.js";
const TAS = ["#c9bb98", "#bfae8a", "#d3c6a6", "#b5a582"];
export const SUR = { z: -14, yuk: 7, kal: 2.6, gedik: [-9.5, -1.5], uc: 46 };
function disler(K, x0, x1, y, z, r) { for (let x = x0 + 0.7; x < x1 - 0.3; x += 1.7) K.kutu(1, 1.1, 0.7, TAS[Math.floor(r() * 4)], { x, y: y + 0.55, z }); }
function burc(K, x, z, R, Y, r, ince, cat = "#a5392c") {
  const n = ince ? 14 : 9; K.boru(R, R * 1.14, Y, TAS[0], { x, y: Y / 2, z, n, tonu: 0.012 }); K.boru(R * 1.16, R * 1.02, 0.8, TAS[2], { x, y: Y + 0.1, z, n }); K.boru(R * 1.16, R * 1.16, 0.8, TAS[1], { x, y: Y + 0.8, z, n });
  for (let i = 0; i < n; i += 2) { const a = i / n * 6.283; K.kutu(0.8, 0.9, 0.5, TAS[2], { x: x + Math.sin(a) * R * 1.1, y: Y + 1.6, z: z + Math.cos(a) * R * 1.1, ry: a }); }
  if (cat) { K.boru(R * 0.94, R * 0.94, 1.6, TAS[1], { x, y: Y + 1.9, z, n }); K.boru(0.05, R * 1.3, R * 1.75, cat, { x, y: Y + 2.7 + R * 0.87, z, n }); K.kure(0.2, "#e0b95a", { x, y: Y + 2.7 + R * 1.78, z, n: 6, m: 5 }); }
  for (let i = 0; i < 3; i++) { const a = (i - 1) * 0.8; for (const y of [Y * 0.4, Y * 0.7]) K.kutu(0.22, 1, 0.16, "#3a2c20", { x: x + Math.sin(a) * R * 1.09, y, z: z + Math.cos(a) * R * 1.09, ry: a }); }
}
const EV = ["#e9dcc0", "#dfc9a2", "#efe6d2", "#d8b98e"], CATI = ["#a8472f", "#b65a38", "#96402c"];
// dost: kaleyi alan değil, kalenin şimdiki sahibi (kubbe mi kule mi)
export function kale(S, r, { islam, kis, ince, kesit = [SUR.gedik] }) {
  const K = new Kalip(), G = SUR, h = G.yuk, d = G.kal;
  const ara = []; { let x = -G.uc; for (const [a, b] of [...kesit, [5, 11]].sort((p, q) => p[0] - q[0])) { ara.push([x, a]); x = b; } ara.push([x, G.uc]); }
  for (const [a, b] of ara) { K.kutu(b - a, h, d, TAS[1], { x: (a + b) / 2, y: h / 2 - 0.4, z: G.z }); K.kutu(b - a, 0.35, d + 0.5, TAS[2], { x: (a + b) / 2, y: h - 0.55, z: G.z }); K.kutu(b - a, 1.4, d + 0.9, TAS[3], { x: (a + b) / 2, y: 0.3, z: G.z }); disler(K, a, b, h - 0.4, G.z + d / 2 - 0.3, r); for (let i = 0, n = (b - a) * (ince ? 1.5 : 0.7); i < n; i++) K.kutu(0.9 + r() * 0.7, 0.45, 0.08, TAS[Math.floor(r() * 4)], { x: a + 0.8 + r() * (b - a - 1.6), y: 1.2 + Math.floor(r() * 9) * 0.56, z: G.z + d / 2 + 0.03 }); }
  // kapı: iki kare kule, kemerli karanlık, asma kanat
  for (const x of [4.6, 11.4]) { K.kutu(3, h + 2.6, 4.4, TAS[0], { x, y: (h + 2.6) / 2 - 0.4, z: G.z + 0.4 }); disler(K, x - 1.5, x + 1.7, h + 2.1, G.z + 2.3, r); K.kutu(0.24, 1.1, 0.1, "#3a2c20", { x, y: h * 0.75, z: G.z + 2.64 }); }
  K.kutu(4.2, h - 3.3, 3, TAS[1], { x: 8, y: h - 1.4, z: G.z }); K.kutu(3.8, 3.9, 0.3, "#4b2f1a", { x: 8, y: 1.6, z: G.z + 1.2 }); K.boru(1.9, 1.9, 0.3, "#4b2f1a", { x: 8, y: 3.5, z: G.z + 1.2, n: 14, rx: Math.PI / 2 }); for (let i = 0; i < 4; i++) K.kutu(0.14, 4.6, 0.12, "#8a6a3a", { x: 6.7 + i * 0.87, y: 2, z: G.z + 1.4 });
  for (const [x, R] of [[-44, 4], [-28, 3.6], [-14.5, 3.8], [22, 3.6], [38, 4]]) burc(K, x, G.z + 0.6, R, h + 3, r, ince);
  // şehir: evler ve ortada büyük yapı
  for (let i = 0; i < (ince ? 54 : 30); i++) { const x = (r() - 0.5) * 92, z = G.z - 9 - r() * 34, w = 2.4 + r() * 2.2, y = 2 + r() * 2.4, q = r() * 0.6 - 0.3; if (Math.abs(x - 2) < 10 && z < -28 && z > -46) continue; K.kutu(w, y, w * 0.9, EV[Math.floor(r() * 4)], { x, y: y / 2, z, ry: q }); K.boru(0.06, w * 0.86, 1.5, kis ? "#e6ecee" : CATI[Math.floor(r() * 3)], { x, y: y + 0.72, z, n: 4, ry: q + Math.PI / 4 }); }
  const ks = kis ? "#dfe7ea" : "#7d8f96";
  if (islam) { K.kutu(12, 7, 12, "#ddd0b2", { x: 2, y: 3.5, z: -37 }); K.boru(5.2, 5.6, 1.6, "#d3c6a6", { x: 2, y: 7.6, z: -37, n: 16 }); K.kure(5.1, ks, { x: 2, y: 8.2, z: -37, n: 18, m: 9, ust: 1 }); K.cubuk([2, 13, -37], [2, 14.8, -37], 0.09, "#e0b95a", { n: 5 }); for (const [x, z] of [[-3, -32], [7, -32], [-3, -42], [7, -42]]) K.kure(1.5, ks, { x, y: 7, z, n: 10, m: 6, ust: 1 }); for (const x of [-5.5, 9.5]) { K.boru(0.5, 0.62, 15, "#e5dabf", { x, y: 7.5, z: -32, n: 8 }); K.boru(0.85, 0.6, 0.6, "#cfc09c", { x, y: 11.5, z: -32, n: 8 }); K.boru(0.03, 0.58, 3, ks, { x, y: 16.5, z: -32, n: 8 }); } }
  else { K.kutu(8, 8, 15, "#ddd0b2", { x: 2, y: 4, z: -38 }); K.boru(0.1, 6.2, 4, CATI[0], { x: 2, y: 9.8, z: -38, n: 4, ry: Math.PI / 4, sz: 1.7 }); K.kutu(4.4, 16, 4.4, "#d3c6a6", { x: 2, y: 8, z: -29 }); K.boru(0.05, 3.5, 6.5, "#8c3a2a", { x: 2, y: 19.2, z: -29, n: 4, ry: Math.PI / 4 }); for (const y of [9, 13]) K.kutu(0.9, 2, 0.2, "#3a2c20", { x: 2, y, z: -26.75 }); }
  const m = new T.Mesh(K.bitir(), new T.MeshLambertMaterial({ vertexColors: true })); m.castShadow = !!S.K.golge; m.receiveShadow = true; S.s.add(m);
  // gedik bölümü: tek tek taşlar. Yeri zamanın fonksiyonudur, atlanınca da aynı yığına oturur
  const parca = kesit.map(KS => {
  const [g0, g1] = KS, B = [], nx = 6, ny = 7, bw = (g1 - g0) / nx, bh = h / ny; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const ox = (i + 0.5) / nx - 0.5; B.push({ x: g0 + (i + 0.5) * bw, y: (j + 0.5) * bh - 0.4, z: G.z, t: 0.75 + (1 - j / ny) * 0.5 + Math.abs(ox) * 1.5 + r() * 0.5, kal: j === 0 || (Math.abs(ox) > 0.34 && j < 3 + r() * 2), hx: (r() - 0.5) * 3.4, hz: 1.6 + r() * 4.6, yo: 0.25 + r() * 1.1, d: (r() - 0.5) * 7, e: (r() - 0.5) * 6, c: TAS[Math.floor(r() * 4)] }); }
  const bl = new T.InstancedMesh(new T.BoxGeometry(bw * 0.99, bh * 0.99, d), new T.MeshLambertMaterial({}), B.length), X = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), b = new T.Vector3(), C = new T.Color(); B.forEach((p, i) => bl.setColorAt(i, C.set(p.c))); bl.castShadow = !!S.K.golge; bl.receiveShadow = true; bl.frustumCulled = false; S.s.add(bl);
  return { uz: [g0, g1], yik(t) { B.forEach((p, i) => { const k = p.kal ? 0 : k01((t - p.t) / 0.75), y = p.y * (1 - k * k) + p.yo * k * k; X.compose(v.set(p.x + p.hx * k, y, p.z + p.hz * k), q.setFromEuler(e.set(p.d * k, p.e * k * 0.4, p.e * k)), b.set(1 - 0.35 * k, 1, 1 - 0.55 * k)); bl.setMatrixAt(i, X); }); bl.instanceMatrix.needsUpdate = true; } };
  });
  return { uz: kesit[0], yik(t) { for (const q of parca) q.yik(t); }, parca };
}
// Merdiven ve hendek çitleri
export function merdiven() { const K = new Kalip(); for (const s of [-0.45, 0.45]) K.cubuk([s, 0, 0], [s, 8.6, -3.2], 0.09, "#7a552d", { n: 5 }); for (let i = 1; i < 12; i++) K.cubuk([-0.45, i * 0.7, -i * 0.26], [0.45, i * 0.7, -i * 0.26], 0.055, "#8f673a", { n: 4 }); return K.bitir(); }
export function tabya() { const K = new Kalip(); for (let i = 0; i < 5; i++) { K.boru(0.62, 0.66, 1.5, i % 2 ? "#8a6a3c" : "#7a5c32", { x: (i - 2) * 1.32, y: 0.7, n: 9 }); K.boru(0.55, 0.55, 0.1, "#9c8352", { x: (i - 2) * 1.32, y: 1.46, n: 9 }); } return K.bitir(); }
