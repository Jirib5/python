// 3B şantiye: eser.js'in sahnesi. Yalnız gösterir; ilerleme, durma ve mevsim dışarıdan gelir, buradan oyuna hiçbir şey yazılmaz.
import * as T from "./three.js";
import { Sahne, rasgele, zar, k01, yum, kar } from "./sahne.js";
import { arazi, agac, kopya, gurultu, su } from "./zemin.js";
import { Efekt } from "./efekt.js";
import { Kalip } from "./kalip.js";
import { asker } from "./asker3.js";
import { Insaat } from "./insaat.js";
import { ESER, YER3 } from "./eser3.js";
const TAU = Math.PI * 2, AHSAP = "#8a5a30";

// ---------- küçük modeller
export function selvi(kis) { const K = new Kalip(), y = kis ? ["#55685a", "#6d7f72", "#8d9c92"] : ["#2b4128", "#34502e", "#3f5d36"]; K.cubuk([0, 0, 0], [0, 1.4, 0], 0.2, "#5a3d25", { n: 5 }); K.torna([[0, 0.8], [0.75, 1.5], [1.05, 3.2], [0.95, 5.4], [0.6, 7.6], [0.22, 9.3], [0, 10]], y[0], { n: 7 }); K.torna([[0, 1.2], [0.7, 2.2], [0.95, 4.2], [0.5, 7.2], [0, 9.2]], y[1], { n: 5, x: 0.18, z: 0.16, ry: 0.5 }); K.torna([[0, 2], [0.6, 3], [0.7, 4.6], [0.3, 7], [0, 8.4]], y[2], { n: 5, x: -0.22, z: 0.26 }); return K.bitir(); }
export function ev(tur, kis) {
  const K = new Kalip(), w = [7, 8.4, 6, 9][tur], d = [6, 6.4, 5.4, 7][tur], h = [4.6, 6, 3.6, 5.2][tur], s = ["#efe3c9", "#ead2b0", "#f2e9d6", "#dfc7a4"][tur], dam = kis ? "#eef3f6" : ["#a84a34", "#b0553c", "#9c4430", "#a54d38"][tur], g = w / 2 + 0.7, e = d / 2 + 0.7, c = h + 2.1, m = w / 2 - d / 2 + 0.6;
  K.kutu(w, h, d, s, { y: h / 2 }); if (tur % 2) K.kutu(w * 0.92, h * 0.42, 1.1, "#d9b98c", { y: h * 0.74, z: d / 2 + 0.5 }); const U = (a, b, q, p) => K.yuzey((u, v) => [0, 1, 2].map(i => (a[i] + (b[i] - a[i]) * u) * (1 - v) + (p[i] + (q[i] - p[i]) * u) * v), 1, 1, dam); U([-g, h, e], [g, h, e], [m, c, 0], [-m, c, 0]); U([g, h, -e], [-g, h, -e], [-m, c, 0], [m, c, 0]); U([g, h, e], [g, h, -e], [m, c, -0.05], [m, c, 0.05]); U([-g, h, -e], [-g, h, e], [-m, c, 0.05], [-m, c, -0.05]);
  const on = tur % 2 ? d / 2 + 1.08 : d / 2 + 0.03; for (const x of [-0.3, 0, 0.3]) K.kutu(0.8, 1.2, 0.06, "#4a382c", { x: x * w, y: h * 0.74, z: on }); K.kutu(1.1, 2, 0.06, "#5b3418", { x: w * 0.2, y: 1, z: d / 2 + 0.03 }); for (const z of [-0.25, 0.25]) for (const q of [-1, 1]) K.kutu(0.06, 1.1, 0.8, "#4a382c", { x: q * (w / 2 + 0.03), y: h * 0.72, z: z * d }); K.kutu(0.7, 1.9, 0.7, "#d8c8a4", { x: -w * 0.25, y: c - 0.2, z: -0.8 }); return K.bitir();
}
export function camiKucuk(kis) { const Y = new Insaat(1, { bit: true, kis, kaba: true, td: 5 }); Y.parca(0, 0, 0, 0, K => { K.kutu(15, 9, 15, "#e6d8b6", { y: 4.5 }); for (const x of [-4.5, 0, 4.5]) for (const y of [3, 6.4]) K.kutu(1.2, 2, 0.1, "#37454f", { x, y, z: 7.55 }); }); Y.kasnak(0, 9, 0, 6.7, 2, 0, 0.1, { n: 16 }); Y.kubbe(0, 11.1, 0, 6.6, 0, 0.1, 0.2, { n: 20 }); Y.minare(8.6, 7, 1, 25, 0, 0.1, { ser: 1, n: 8 }); return Y.K.bitir(); }
// öküz arabası: iki öküz, iki teker, kasada taş
function kagni() {
  const K = new Kalip(); for (const s of [-1, 1]) { K.ekle(new T.CylinderGeometry(1, 1, 0.16, 14), "#a5612c", { x: s * 1.05, y: 1, rz: Math.PI / 2 }); K.ekle(new T.TorusGeometry(0.98, 0.1, 5, 14), "#6b3b1c", { x: s * 1.05, y: 1, ry: Math.PI / 2 }); K.cubuk([s * 0.85, 1.25, -2.1], [s * 0.35, 1.2, 5.2], 0.09, AHSAP, { n: 5 }); } K.kutu(1.9, 0.14, 3.9, "#9a6836", { y: 1.35 }); for (const s of [-1, 1]) for (const z of [-1.7, -0.6, 0.6, 1.7]) K.cubuk([s * 0.92, 1.35, z], [s * 1.02, 2.1, z], 0.06, AHSAP, { n: 4 });
  K.kutu(1.5, 0.75, 1.6, "#e3d3ac", { y: 1.8, z: -0.9 }); K.kutu(1.4, 0.7, 1.4, "#d9c79d", { y: 1.78, z: 0.9 }); K.kutu(1.3, 0.65, 1.3, "#eadcb8", { y: 2.5, z: -0.2 }); K.cubuk([-1.5, 1.66, 4.7], [1.5, 1.66, 4.7], 0.1, AHSAP, { n: 5 });
  for (const s of [-1, 1]) { const X = s * 0.85, r = s > 0 ? "#6e4a30" : "#80583a"; K.torna([[0, -1.25], [0.42, -1.1], [0.58, -0.4], [0.56, 0.5], [0.36, 1.15], [0, 1.3]], r, { n: 8, x: X, y: 1.25, z: 4.2, rx: Math.PI / 2 }); K.cubuk([X, 1.45, 5.2], [X, 1.3, 6], 0.27, r, { n: 7, r2: 0.17 }); K.kutu(0.24, 0.2, 0.28, "#3a281c", { x: X, y: 1.22, z: 6.1 }); for (const q of [-1, 1]) { K.cubuk([X + q * 0.14, 1.55, 5.65], [X + q * 0.5, 1.9, 5.8], 0.055, "#efe6d0", { n: 4, r2: 0.02 }); K.cubuk([X + q * 0.3, 1, 3.3], [X + q * 0.3, 0, 3.3], 0.11, r, { n: 5, r2: 0.08, bol: q * s > 0 ? 1 : 2 }); K.cubuk([X + q * 0.3, 1, 5], [X + q * 0.3, 0, 5], 0.11, r, { n: 5, r2: 0.08, bol: q * s > 0 ? 2 : 1 }); } K.cubuk([X, 1.5, 3], [X, 0.7, 2.85], 0.04, "#3a281c", { n: 4 }); }
  return K.bitir();
}
// istifler, sundurma, mermer direkler, tomruklar, kızakta taş, kireç teknesi
function malzeme(az) {
  const K = new Kalip(), r = rasgele(9), R = ["#e3d3ac", "#d9c79d", "#eadcb8", "#d2be92"], istif = (x, z, n, m, k) => { for (let j = 0; j < k; j++) for (let i = 0; i < n - j; i++) for (let q = 0; q < m; q++) if (r() > 0.1 + j * 0.16) K.kutu(1.75, 0.85, 1.05, R[Math.floor(r() * 4)], { x: x + (i + j * 0.5) * 1.82 + (r() - 0.5) * 0.14, y: 0.43 + j * 0.87, z: z + q * 1.12, ry: (r() - 0.5) * 0.09 }); };
  istif(-15, 33, 6, 2, 3); if (!az) istif(-46, 32, 7, 2, 3); istif(19, 37, 5, 1, 2);
  for (let i = 0; i < 4; i++) K.ekle(new T.CylinderGeometry(0.62, 0.68, 11, 14), i % 2 ? "#eceef0" : "#dfe3e6", { x: -2 + (i % 2) * 1, y: 0.68 + (i > 2 ? 1.2 : 0), z: 45 + (i > 2 ? 1 : i) * 1.5, rz: Math.PI / 2, ry: 0.03 * i }); for (const x of [-5.4, 1.8]) K.kutu(0.5, 0.25, 6, AHSAP, { x, y: 0.1, z: 46.2 });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5 - j; i++) K.ekle(new T.CylinderGeometry(0.3, 0.33, 13, 8), i % 2 ? "#a5612c" : "#8f5226", { x: 32, y: 0.34 + j * 0.56, z: 38 + (i + j * 0.5) * 0.68, rz: Math.PI / 2, ry: (r() - 0.5) * 0.03 });
  const sx = -41, sz = 40; for (const x of [-8, 0, 8]) for (const z of [-3.6, 3.6]) K.cubuk([sx + x, 0, sz + z], [sx + x, z > 0 ? 4.4 : 6.2, sz + z], 0.2, "#6b4527", { n: 6 }); for (let i = 0; i < 20; i++) { const x = sx - 9.5 + i; K.kutu(0.97, 0.16, 10.6, i % 3 ? i % 2 ? "#a06a3c" : "#945f34" : "#ad7646", { x, y: 5.35 + (i % 2) * 0.05, z: sz, rx: 0.225 }); }
  for (const x of [-5, 0, 5]) { K.kutu(2.2, 1, 1.2, R[(x + 5) / 5], { x: sx + x, y: 0.85, z: sz + 1.4 }); K.kutu(2.6, 0.3, 1.5, "#5b3820", { x: sx + x, y: 0.2, z: sz + 1.4 }); } for (const [x, z] of [[-24, 46], [9, 41]]) { K.kutu(2.5, 1.05, 1.4, R[1], { x, y: 1, z, ry: 0.12 }); for (const q of [-0.7, 0.7]) K.cubuk([x + q, 0.25, z - 0.9], [x + q, 0.25, z + 0.9], 0.24, "#5b3820", { n: 7 }); }
  K.kutu(4.4, 0.7, 3, "#7a4f2a", { x: 24, y: 0.35, z: 30 }); K.kutu(4, 0.1, 2.6, "#f4f1e6", { x: 24, y: 0.72, z: 30 }); K.ekle(new T.ConeGeometry(1.8, 1.5, 9), "#d8c294", { x: 29.5, y: 0.7, z: 30 }); return K.bitir();
}
// ---------- insanlar: küçük kalabalık, yürüyüş ve çekiç kolu ekran kartında
export class Kisiler {
  constructor(S, L) {
    this.L = L; this.g = []; const tur = [...new Set(L.map(k => k.m))]; this.U = { uT: { value: 0 } };
    for (const ad of tur) { const Q = L.filter(k => k.m === ad), G = asker(ad, S.kad > 0), A = new T.InstancedBufferAttribute(new Float32Array(Q.length * 4), 4); G.setAttribute("iA", A); const M = new T.MeshLambertMaterial({ vertexColors: true }), U = this.U; M.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 bb; attribute vec4 iA; uniform float uT; attribute vec3 iR;\nvoid _d(inout vec3 p, float y, float a){ float c = cos(a), s = sin(a); vec2 q = vec2(p.y - y, p.z); p.y = y + q.x * c - q.y * s; p.z = q.x * s + q.y * c; }").replace("#include <color_vertex>", "#include <color_vertex>\nif (bb.y > 0.5) vColor.rgb = iR;").replace("#include <begin_vertex>", "#include <begin_vertex>\nfloat w = uT * 5.5 + iA.x; if (bb.x > 0.5 && bb.x < 2.5) _d(transformed, 0.86, -sin(w) * 0.5 * iA.y * (bb.x < 1.5 ? 1.0 : -1.0)); if (bb.x > 2.5 && bb.x < 3.5) _d(transformed, 1.36, -iA.z * (0.55 + 0.75 * max(0.0, sin(uT * 6.0 + iA.x)))); if (bb.x < 0.5 || bb.x > 2.5) _d(transformed, 0.9, iA.w + iA.z * 0.18 * max(0.0, sin(uT * 6.0 + iA.x))); transformed.y += abs(sin(w)) * 0.05 * iA.y;"); };
      const R = new T.InstancedBufferAttribute(new Float32Array(Q.length * 3), 3), C = new T.Color(); Q.forEach((k, i) => { C.set(k.r); R.setXYZ(i, C.r, C.g, C.b); }); G.setAttribute("iR", R); A.setUsage(T.DynamicDrawUsage); const m = new T.InstancedMesh(G, M, Q.length); m.frustumCulled = false; m.castShadow = !!S.K.golge; S.s.add(m); this.g.push({ m, Q, A }); } this.X = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler(); this.P = new T.Vector3(); this.O = new T.Vector3(); this.S = S;
  }
  ciz(t, hiz) {
    this.U.uT.value = t; for (const { m, Q, A } of this.g) { Q.forEach((k, i) => {
      let { x, y, z, yn = 0, yuru = 0, vur = 0 } = k; if (k.yol) { const Y = k.yol, L = Y.u, d = ((t * k.v + k.f * L) % (L * 2) + L * 2) % (L * 2), g = d < L ? d : L * 2 - d; let a = 0; while (a < Y.length - 2 && Y[a + 1][2] < g) a++; const P = Y[a], R = Y[a + 1], u = k01((g - P[2]) / (R[2] - P[2] || 1)); x = kar(P[0], R[0], u); z = kar(P[1], R[1], u); yn = Math.atan2((R[0] - P[0]) * (d < L ? 1 : -1), (R[1] - P[1]) * (d < L ? 1 : -1)); yuru = hiz; y = this.S.yuk3(x, z); }
      this.X.compose(this.P.set(x, y, z), this.q.setFromEuler(this.e.set(0, yn, 0)), this.O.setScalar(k.b || 1.25)); m.setMatrixAt(i, this.X); A.setXYZW(i, k.f * TAU, yuru, vur * hiz, k.eg || 0); }); m.instanceMatrix.needsUpdate = true; A.needsUpdate = true; }
  }
  at() { for (const { m } of this.g) { this.S.s.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose(); } }
}
export const yolYap = P => { let u = 0; const L = P.map((p, i) => { if (i) u += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); return [p[0], p[1], u]; }); L.u = u; return L; };

// ---------- sahne
const HAVASI = { bahar: "gun", yaz: "ikindi", guz: "ikindi", kis: "kis" };
const ZEMIN = { bahar: ["#8fa04e", "#7d9644", "#b5ab66"], yaz: ["#b3a552", "#a59a4a", "#c8ac66"], guz: ["#b59a50", "#a88a46", "#c79f58"], kis: ["#eef2f4", "#dfe7ea", "#e6e9e6"] };
// o: { id, mevsim, hal: "yok"|"is"|"dur"|"bit", p, kayip, yavas }
export function yapi3(kap, o) {
  const Z = YER3[o.id], kis = o.mevsim === "kis", r = rasgele(Z.td * 977), gr = gurultu(Z.td), YR = ZEMIN[o.mevsim] || ZEMIN.yaz; let t = 0, son = 0, hal = null, no = "", kok = null, kisi = null, ip = null, B = { uzak: 90, boy: 40, en: 40 };
  const deniz = Z.deniz || 0, dereZ = (x, z) => Z.dere ? Math.abs(x + Math.sin(z * 0.06) * 5) : 99;
  const yuk = (x, z) => { const d = Math.hypot(x * 0.9, z + 4), a = yum((d - 78) / 120), arka = yum((-z - 70) / 150); let y = a * (gr(x * 0.012 + 4, z * 0.012) * 9 - 2.4) * Z.tepe + arka * (14 + gr(x * 0.008, z * 0.01 + 9) * 26) * Z.tepe + (d > 50 ? (gr(x * 0.07, z * 0.07) - 0.5) * 0.9 : 0);
    if (Z.dere) { y += yum((Math.abs(x) - 30) / 34) * 13 * (1 - yum((Math.abs(z) - 90) / 60) * 0.4); y -= (1 - yum((dereZ(x, z) - 3) / 5)) * 1.9; } if (deniz) { y = kar(y, -3.2, yum((z - deniz) / 7)); if (z > deniz - 8) y = Math.min(y, 0.4); } return y; };
  const S = new Sahne(kap, { hava: HAVASI[o.mevsim] || "aksam", kayip: o.kayip, yavas: o.yavas, dinle: o.dinle, don: true, yuk: (x, z) => Math.max(0, yuk(x, z)), kam: { egimAz: 0.1, egimCok: 1.15, enaz: 34, encok: 200, sinir: [-26, 26, -16, 22], yon: -0.38, egim: 0.2 }, bak: 0, boyut: w => ({}) }); S.yuk3 = yuk; S.k.fov = 32;
  const santiye = (x, z) => 1 - yum((Math.hypot((x + 3) / 1.25, z - 16) - 38) / 14), C2 = new T.Color(), topr = kis ? (o.bitti ? "#dfe3e2" : "#b9b1a4") : o.bitti ? "#cdbd98" : "#7c6148";
  arazi(S, { en: 560, boy: 460, nx: S.kad ? 130 : 90, nz: S.kad ? 110 : 76, kare: 7, yuk, boya: (x, z, y, C) => { const g = gr(x * 0.03, z * 0.03), q = gr(x * 0.15 + 7, z * 0.15); C.set(YR[0]).lerp(C2.set(YR[1]), g).lerp(C2.set(YR[2]), q * 0.55); if (z < -60) { const s = Math.floor(gr(x * 0.02 + 40, z * 0.03) * 7) % 3; C.lerp(C2.set(YR[s]), 0.5); } C.lerp(C2.set(topr).lerp(C2, 0), santiye(x, z) * (0.72 + q * 0.28)); if (deniz && z > deniz - 7 + q * 5) C.set("#b89c6c"); if (Z.dere && dereZ(x, z) < 6) C.lerp(C2.set("#6d5c40"), 0.6); } });
  const SU = []; if (deniz) SU.push(su(S, { z: deniz + 130, en: 560, boy: 262, y: -0.75, nx: 50, nz: 40, dalga: 0.14, derin: "#215a6c", sig: "#3f8a92", kiyi: (x, z) => 0.8 - (z - deniz - 3) / 7 })); if (Z.dere) SU.push(su(S, { en: 30, boy: 240, y: -0.7, nx: 10, nz: 40, dalga: 0.04, sig: "#5d9a90", derin: "#2f6a6c", kiyi: (x, z) => (dereZ(x, z) - 4.5) / 6, akis: [0, -0.8] }));
  // şehir, ağaçlar
  const bos = (x, z) => z < (deniz || 999) - 6 && dereZ(x, z) > 9, ins = (f, n, G, L = []) => { for (let i = 0, d = 0; i < n && d < n * 12; d++) { const p = f(); if (!p || !bos(p[0], p[1])) continue; L.push([p[0], yuk(p[0], p[1]) - 0.1, p[1], p[2], p[3], 0.9 + r() * 0.18]); i++; } return L; };
  const sk = S.K.sik, EV = []; for (let tur = 0; tur < 4; tur++) { const L = ins(() => { const a = (r() - 0.5) * 2.9, d = 74 + Math.pow(r(), 1.5) * 66, x = Math.sin(a) * d * 1.15, z = -Math.cos(a) * d * 0.9 + 6; return [x, z, (r() < 0.5 ? 0 : Math.PI / 2) + (r() - 0.5) * 0.4, 0.95 + r() * 0.35]; }, Math.round(44 * Z.sehir * sk)); EV.push(...L); if (L.length) kopya(S, ev(tur, kis), L); }
  if (Z.sehir > 0.2) kopya(S, camiKucuk(kis), [[-58, yuk(-58, -74), -74, 0.3, 1.1], [92, yuk(92, -62), -62, -0.4, 1.25]].slice(0, Z.sehir > 0.5 ? 2 : 1));
  const yer = (az, cok) => () => { const a = r() * TAU, d = az + r() * (cok - az), x = Math.sin(a) * d * 1.2, z = Math.cos(a) * d * 0.95 - 6; if (Z.dere && Math.abs(z) < 12 || z > 24 && Math.abs(x) < 30 + z * 0.55) return null; return [x, z, r() * 6, 0.8 + r() * 0.5]; };
  kopya(S, selvi(kis), [[36, yuk(36, 20), 20, 0, 1.25], [41, yuk(41, 24), 24, 1, 1.5], [44, yuk(44, 17), 17, 2, 1.1], [47, yuk(47, 23), 23, 2, 1.25], ...(o.id === "kirkcesme" || deniz && deniz < 30 ? [] : [[-52, yuk(-52, 6), 6, 1, 1.2], [-55, yuk(-55, 1), 1, 2, 1]]), ...ins(yer(70, 150), Math.round(26 * sk))].filter(p => bos(p[0], p[2])));
  kopya(S, agac(o.id === "kirkcesme" ? "kavak" : "cinar", kis, S.kad > 0), ins(yer(Z.orman ? 46 : 62, 170), Math.round((Z.orman ? 190 * Z.orman : 54) * sk))); if (Z.orman) kopya(S, agac("cam", kis), ins(yer(54, 170), Math.round(90 * Z.orman * sk)));
  { const G = new T.BoxGeometry(0.55, 0.3, 0.4), n = G.attributes.position.count; G.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3).fill(0.82), 3)); const mol = ins(() => { const a = r() * TAU, d = 24 + r() * 26; return [Math.sin(a) * d * 1.1, Math.cos(a) * d * 0.5 + 34, r() * 6, 0.5 + r() * 1.1]; }, Math.round(150 * sk)); S.moloz = kopya(S, G, mol, { golge: false }); }
  const mal = new T.Mesh(malzeme(S.kad === 0), new T.MeshLambertMaterial({ vertexColors: true })); mal.castShadow = mal.receiveShadow = !!S.K.golge; S.s.add(mal); if (deniz && deniz < 55) mal.position.set(0, 0, deniz < 30 ? -200 : -6);
  const ar = new T.Mesh(kagni(), new T.MeshLambertMaterial({ vertexColors: true })); ar.castShadow = !!S.K.golge; S.s.add(ar); ar.scale.setScalar(1.3); const kirli = deniz && deniz < 30, arYol = kirli ? yolYap([[-70, -24], [-40, -22], [-34, 8]]) : yolYap([[78, 30], [40, 33], [14, 31], [6, 27]]);
  const ef = new Efekt(S, 240); S.golge(0, 4, 110, 96);
  // parlayan taş: eser ayda bir taş isterse
  const tas = new T.Mesh(new T.BoxGeometry(3.4, 1.9, 2.1), new T.MeshLambertMaterial({ color: "#fff0c4", emissive: "#d8922c" })); const tasY = kirli ? [-34, 14] : [4, 38]; tas.position.set(tasY[0], 1, tasY[1]); tas.rotation.y = 0.3; S.s.add(tas); tas.visible = false;
  const KAF = ["#a8432e", "#35618a", "#4f7040", "#c08a3a", "#7c4a68", "#8a6a3c", "#b9a06c"], rk = () => KAF[Math.floor(r() * KAF.length)];
  function halk() {
    if (kisi) kisi.at(); const L = [], is = hal === "is", on = kirli ? -2 : 0, k = (m, x, z, e = {}) => (e.yol || bos(x, z + on)) && L.push({ m, x, z: z + on, y: yuk(x, z + on), r: rk(), f: r(), ...e });
    if (hal === "bit") { const nz = B.on || 27; for (let i = 0; i < 26; i++) { const a = (r() - 0.5) * 46, z = nz + r() * 16; if (i % 3 || !bos(a, z)) { if (bos(a, z)) k(i % 4 ? "isci" : "usta", a, z, { yn: Math.PI + (r() - 0.5) * 1.4, vur: i % 5 ? 0 : 0.5 }); } else k("isci", 0, 0, { yol: yolYap([[a, z + 6], [a * 0.5, nz - 1]]), v: 1.4 }); } }
    else { k("usta", 21, 42, { yn: -2.5, r: "#1f5a48", vur: 0.35 }); k("usta", 23, 43.4, { yn: -2.2, r: "#7a3e2a" }); k("usta", 26, 43, { yn: -2, r: "#2e62a0" }); k("isci", -20, 42, { yol: yolYap([[-20, 48], [-9, 40], [-6, 26]]), v: 1.3 });
      if (is) { for (const [x, z, y] of [[-46, 43.6, 3.1], [-41, 43.6, 3.1], [-36, 43.6, 3.1], [-24, 48.2, 3.1], [9, 43.2, 3.1]]) k("isci", x, z, { yn: y, vur: 1 }); for (let i = 0; i < 9; i++) { const x = -26 + r() * 52; k("isci", 0, 0, { yol: yolYap(kirli ? [[x, 18], [x * 0.9 + 3, 12], [x * 0.8, -20]] : [[x, 40 + r() * 8], [x * 0.7 + 4, 30], [x * 0.5, 24]]), v: 1.1 + r() * 0.7, eg: 0.14 }); } k("isci", 22, 31, { yn: 1.4, vur: 0.8 }); k("isci", 27, 32, { yn: -1.5, vur: 0.7 }); const Q = B.Y.yer, n = Math.min(Q.length, S.kad ? 26 : 16), ad = Math.max(1, Q.length / n); for (let i = 0; i < n; i++) { const q = Q[Math.floor(i * ad)]; L.push({ m: "isci", x: q[0], y: q[1], z: q[2] + (B.dz || 0), yn: r() * 6, vur: i % 3 ? 0.9 : 0, r: rk(), f: r(), b: 1.15 }); } }
      else if (hal === "dur") { k("isci", -33, 46, { yn: 0.4 }); k("isci", -35, 46.6, { yn: 1.3 }); } } kisi = new Kisiler(S, L);
  }
  const A = {
    S, get surdu() { return S.surdu; },
    // durum değişince yapı yeniden kurulur; aynı durumda hiçbir iş yapılmaz
    durum(h, p) {
      const n = h + "|" + Math.round(p * 100); if (n === no) return; no = n; hal = h; if (kok) kok.at(); const Y = new Insaat(h === "yok" ? -1 : Math.max(0.035, p), { bit: h === "bit", kis, kaba: S.kad === 0, td: Z.td }); B = ESER[o.id](Y); B.Y = Y; kok = Y.koy(S); kok.position.z = B.dz || 0;
      if (ip) { S.s.remove(ip); ip.geometry.dispose(); ip.material.dispose(); ip = null; } if (Y.ipler) { const K = new Kalip(), q = Y.ipler[0], L = q[1] * 0.5; K.cubuk([0, 0, 0], [0, -L, 0], 0.05, "#c9b283", { n: 3 }); K.kutu(2, 1.1, 1.3, "#e3d3ac", { y: -L - 0.6 }); for (const s of [-1, 1]) K.cubuk([0, -L + 1, 0], [s * 0.9, -L, 0], 0.05, "#c9b283", { n: 3 }); ip = new T.Mesh(K.bitir(), new T.MeshLambertMaterial({ vertexColors: true })); ip.position.set(q[0], q[1], q[2] + (B.dz || 0)); ip.castShadow = !!S.K.golge; S.s.add(ip); }
      mal.visible = h !== "bit"; S.moloz.visible = h !== "bit"; ar.visible = h === "is" || h === "dur"; halk();
      const ust = Math.max(B.boy * (h === "bit" ? 1 : 0.5 + 0.5 * p), (Y.minH || 0) * (h === "bit" ? 1.22 : 1.06), 16); S.o.boyut = (w, hh) => { const as = w / hh, tg = Math.tan(S.k.fov * Math.PI / 360), ilk = h === "yok" ? 0.72 : 1; return { x: B.x || 0, z: (B.z || 0) + 4, uzak: Math.min(190, Math.max((B.en + 9) / (tg * as), (ust * 0.6 + 7) / tg) * ilk), egim: B.egim || 0.15, yon: B.yon != null ? B.yon : -0.36 }; }; S.o.bak = h === "yok" ? 4 : ust * 0.42; S.w = 0;
    },
    parla(a) { tas.visible = !!a; }, tasYeri: () => tas.visible ? S.ekran(tas.position.x, 2, tas.position.z) : null,
    vur() { ef.toz(t, tasY[0], 1, tasY[1], 16, 1.8, "#efe4c6"); ef.sac(t, tasY[0], 1.6, tasY[1], 16, 1.3, "#f3e6c0"); },
    ciz(simdi, sakin) {
      const dt = son ? Math.min(0.1, (simdi - son) / 1000) : 0; son = simdi; if (!sakin) t += dt; const h = hal === "is" ? 1 : 0; ef.U.uT.value = t; for (const s of SU) s.zaman(t); kisi.ciz(t, hal === "bit" ? 0.8 : hal === "dur" ? 0.35 : 1);
      if (ip) { ip.rotation.z = Math.sin(t * 0.9) * 0.05 * h; ip.rotation.x = Math.sin(t * 0.7) * 0.04 * h; ip.scale.y = 1 + 0.35 * Math.sin(t * 0.25) * h; }
      { const L = arYol.u, g = h ? Math.min(L, (t * 2.4) % (L * 1.35)) : L * 0.86; let a = 0; while (a < arYol.length - 2 && arYol[a + 1][2] < g) a++; const P = arYol[a], R = arYol[a + 1], u = k01((g - P[2]) / (R[2] - P[2])), x = kar(P[0], R[0], u), z = kar(P[1], R[1], u); ar.position.set(x, yuk(x, z), z); ar.rotation.y = Math.atan2(R[0] - P[0], R[1] - P[1]); if (h && !sakin && zar() < dt * 3 && g < L) ef.toz(t, x, 0.2, z, 1, 1.3, "#c8ab80"); }
      if (h && !sakin) { if (zar() < dt * 1.6) { const q = B.Y.yer.length ? B.Y.yer[Math.floor(zar() * B.Y.yer.length)] : [0, 1, 20]; ef.toz(t, q[0], q[1] + 0.6, q[2], 3, 1, "#e9dcc0"); } if (zar() < dt * 1.5) ef.sac(t, -46 + Math.floor(zar() * 3) * 5, 1.2, 41.6, 3, 0.5, "#efe2c0"); }
      if (hal === "bit" && B.Y.bacalar && !sakin && zar() < dt * 5) { const q = B.Y.bacalar[Math.floor(zar() * B.Y.bacalar.length)]; ef.at(t, q[0], q[1] + 1, q[2], { renk: "#d8d4cc", a: 0.4, boy: q[3] * 1.3, sure: 4, hy: 1.5, hx: 0.9, buyu: 2.6 }); }
      if (tas.visible) { const q = 0.5 + 0.5 * Math.sin(t * 4); tas.material.emissiveIntensity = 0.35 + q * 0.75; tas.position.y = 1 + (sakin ? 0 : q * 0.12); }
      S.kare(simdi);
    },
    merkez() { S.merkez(); }, rapor: () => ({ ...S.rapor(), tas: B.Y.B.length, isci: kisi.L.length, ev: EV.length }), kap(y) { if (S.kap !== y || S.cv.parentNode !== y) { S.kap = y; y.prepend(S.cv); S.w = 0; } },
    birak() { S.birak(); }, dinleyici(cv) { if (S.o.dinle === cv) return; S.ac.abort(); S.par.clear(); S.o.dinle = cv; S.dinle(); },
  };
  return A;
}
