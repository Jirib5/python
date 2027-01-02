// Yağlı güreş (2.80): iki pehlivan, ayrı ayrı oynayan kol, bacak ve gövdeyle. Hamleyi pehlivan.js söyler, burası oynatır.
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
import { sar, yuz, el } from "./figur3.js";
import { yum, k01 } from "./sahne.js";
const TAU = Math.PI * 2, koy = (c, k) => "#" + new T.Color(c).multiplyScalar(k).getHexString();
// parçalar gövde ölçüsünde çizilir, sonra eklem yerine taşınır
function parcalar(o, q) {
  const t = o.ten, n = q ? 22 : 10, G = new Kalip(), L = {}, ten = (u, v) => koy(t, 1 - Math.max(0, Math.cos(u * TAU * 2)) * 0.03);
  sar(G, [[0, 0.9, 0, 0.17, 0.14], [0, 1.0, 0.005, 0.182, 0.15], [0, 1.1, 0.008, 0.19, 0.155], [0, 1.24, 0.008, 0.222, 0.162], [0, 1.35, 0, 0.226, 0.142], [0, 1.43, -0.008, 0.16, 0.105], [0, 1.5, -0.01, 0.08, 0.08]], ten, { n }); for (const x of [-1, 1]) { G.kure(0.085, koy(t, 1.02), { x: x * 0.09, y: 1.3, z: 0.098, sx: 1.12, sy: 0.72, sz: 0.5, n: 14, m: 9 }); G.kure(0.1, t, { x: x * 0.2, y: 1.37, z: -0.005, sy: 0.9, n: 14, m: 10 }); if (q) for (let i = 0; i < 3; i++) G.kure(0.04, koy(t, 1.015), { x: x * 0.042, y: 1.19 - i * 0.062, z: 0.137, sy: 0.66, sz: 0.45, n: 10, m: 7 }); }
  yuz(G, q, { ten: t, sakal: o.sak, sakalBoy: o.sb || 0, biyik: 1 }); sar(G, [[0, 1.66, -0.02, 0.085, 0.095], [0, 1.72, -0.015, 0.079, 0.088], [0, 1.765, -0.012, 0.045, 0.05]], koy(o.sak, 0.9), { n });
  // kispet: deri, belden dizin altına, kasnağı kalın
  sar(G, [[0, 0.84, 0, 0.17, 0.145], [0, 0.93, 0, 0.186, 0.156], [0, 1.0, 0, 0.19, 0.16]], koy(o.kis, 1.1), { n }); G.ekle(new T.TorusGeometry(0.183, 0.016, 8, 28), koy(o.kis, 0.7), { y: 1.0, rx: Math.PI / 2, sy: 0.86 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; G.kure(0.007, "#d8b060", { x: Math.sin(a) * 0.192, y: 0.96, z: Math.cos(a) * 0.162, n: 6, m: 5 }); }
  L.govde = [G, [0, 0.92, 0]];
  for (const x of [-1, 1]) { const K = new Kalip(), B = new Kalip(), D = new Kalip(), A = new Kalip(); sar(K, [[x * 0.22, 1.4, 0, 0.07, 0.075], [x * 0.235, 1.32, 0, 0.077, 0.08], [x * 0.24, 1.2, 0.006, 0.068, 0.074], [x * 0.24, 1.1, 0, 0.05, 0.054]], ten, { n: q ? 14 : 7 }); L["kol" + x] = [K, [x * 0.22, 1.38, 0]];
    sar(D, [[x * 0.24, 1.13, 0, 0.05, 0.054], [x * 0.24, 1.03, 0.004, 0.06, 0.058], [x * 0.24, 0.9, 0, 0.042, 0.042], [x * 0.24, 0.84, 0, 0.034, 0.034]], ten, { n: q ? 12 : 6 }); el(D, x * 0.24, 0.8, 0, q, x, t); L["dir" + x] = [D, [x * 0.24, 1.11, 0], "kol" + x];
    sar(B, [[x * 0.09, 0.93, 0, 0.1, 0.125], [x * 0.105, 0.78, 0.006, 0.108, 0.12], [x * 0.11, 0.62, 0.004, 0.088, 0.098], [x * 0.11, 0.5, 0, 0.076, 0.082]], (u, v) => koy(o.kis, 1 + Math.cos(u * TAU) * 0.18), { n: q ? 16 : 7, kiv: q ? 0.018 : 0, kat: 5 }); L["bac" + x] = [B, [x * 0.1, 0.9, 0]];
    sar(A, [[x * 0.11, 0.53, 0, 0.076, 0.082], [x * 0.11, 0.42, 0, 0.073, 0.08], [x * 0.11, 0.37, 0, 0.077, 0.084], [x * 0.11, 0.36, 0, 0.056, 0.06]], koy(o.kis, 1.05), { n: q ? 14 : 7 }); sar(A, [[x * 0.11, 0.38, -0.004, 0.056, 0.064], [x * 0.11, 0.3, -0.012, 0.058, 0.068], [x * 0.11, 0.16, -0.006, 0.038, 0.042], [x * 0.11, 0.07, 0, 0.036, 0.044]], t, { n: q ? 12 : 6 }); sar(A, [[x * 0.11, 0.035, -0.045, 0.028, 0.03], [x * 0.11, 0.045, 0.01, 0.038, 0.04], [x * 0.115, 0.03, 0.1, 0.043, 0.026], [x * 0.115, 0.022, 0.155, 0.03, 0.016]], t, { n: q ? 12 : 6 }); L["bal" + x] = [A, [x * 0.11, 0.51, 0], "bac" + x]; }
  return L;
}
export class Gures {
  constructor(S, mat, a, b) { this.S = S; this.mat = mat; this.ana = new T.Group(); S.s.add(this.ana); this.m = []; this.P = [a, b].map((o, i) => this.adam(o, i)); this.t = 0; this.ev = null; this.son = null; this.don = 0; }
  adam(o, i) { const ana = new T.Group(), L = parcalar(o, 1), E = { ana }; this.ana.add(ana); for (const [ad, [K, p, ust]] of Object.entries(L)) { const g = new T.Group(), m = new T.Mesh(K.bitir(), this.mat), u = ust ? L[ust][1] : [0, 0, 0]; m.geometry.translate(-p[0], -p[1], -p[2]); m.castShadow = m.receiveShadow = true; this.m.push(m); g.add(m); g.position.set(p[0] - u[0], p[1] - u[1], p[2] - u[2]); g.userData.y = g.position.y; E[ad] = g; if (ust) E[ust].add(g); else if (ad.startsWith("kol")) { g.position.sub(new T.Vector3(...L.govde[1])); E.govde.add(g); } else ana.add(g); } E.z = i ? -1 : 1; E.p = {}; return E; }
  // duruş: eğ gövde, çök, kol ileri, dir dirsek, aç kolların yanı, ayak önü
  duz(E, H, dt) {
    const k = 1 - Math.exp(-dt * 11), p = E.p; for (const x in H) p[x] = p[x] == null ? H[x] : p[x] + (H[x] - p[x]) * k; const c = p.cok, dz = Math.acos(Math.max(0.3, 1 - c / 0.84)); E.govde.rotation.x = p.eg; E.govde.rotation.z = p.yan || 0; E.govde.position.y = 0.92 - c; E.govde.position.z = -p.eg * 0.12;
    for (const x of [-1, 1]) { const on = x === 1 ? p.adim : -p.adim; E["kol" + x].rotation.set(-p.kol - (x === 1 ? p.fark || 0 : 0), 0, x * p.ac); E["dir" + x].rotation.x = -p.dir; E["bac" + x].position.y = 0.9 - c; E["bac" + x].rotation.set(-dz - on * 0.45, 0, x * 0.16); E["bal" + x].rotation.x = dz * 1.9 + Math.max(0, -on) * 0.5; }
    E.ana.position.set(p.px || 0, p.yuk || 0, E.z * p.uz); E.ana.rotation.set(-(p.dev || 0), E.z > 0 ? Math.PI : 0, 0, "YXZ");
  }
  olay(e) { this.ev = { ...e, t0: this.t }; }
  sonuc(kaz) { this.son = { kaz, t0: this.t }; }
  ciz(dt, sakin) {
    this.t += dt; const t = this.t, s = sakin ? 0 : 1, BAS = (f) => ({ eg: 0.66 + Math.sin(t * 2.1 + f) * 0.035 * s, cok: 0.13 + Math.sin(t * 2.6 + f) * 0.018 * s, kol: 1.02, dir: 0.5 + Math.sin(t * 3 + f) * 0.06 * s, ac: -0.12, adim: Math.sin(t * 1.5 + f) * 0.35 * s, uz: 0.62, px: 0, yuk: 0, dev: 0, yan: Math.sin(t * 1.3 + f) * 0.05 * s, fark: 0.25 }), H = [BAS(0), BAS(1.7)], e = this.ev;
    if (e) { const u = t - e.t0, v = Math.sin(Math.PI * k01(u / 1.15)), ben = e.s >= 0 ? 0 : 1, k = e.s > 0 ? e.k : e.s < 0 ? e.d : e.k, A = H[ben], B = H[1 - ben]; if (u > 1.25) this.ev = null; else if (e.s === 0) for (const h of H) { h.eg += v * 0.12; h.uz -= v * 0.05; h.yan += Math.sin(u * 22) * 0.07 * v; h.cok += v * 0.06; } else if (k === "paca") { A.eg += v * 0.62; A.cok += v * 0.27; A.kol = 1.02 - v * 0.1; A.dir -= v * 0.35; A.uz -= v * 0.06; B.eg -= v * 0.3; B.yuk = v * 0.13; B.adim = v * 1.6; B.kol += v * 0.5; } else if (k === "boyun") { A.eg -= v * 0.3; A.dir += v * 1.15; A.ac = -0.12 - v * 0.34; A.uz -= v * 0.1; B.eg += v * 0.52; B.cok += v * 0.1; B.kol -= v * 0.5; B.uz -= v * 0.06; B.yan += Math.sin(u * 16) * 0.08 * v; } else { A.dir += v * 0.7; A.kol += v * 0.25; A.fark = 0.25 + v * 0.4; A.uz += v * 0.06; B.eg += v * 0.36; B.px = v * 0.16; B.adim = Math.sin(u * 12) * v; } }
    if (this.son) { const u = t - this.son.t0, y = this.son.kaz ? 1 : 0, A = H[1 - y], B = H[y], v = yum(u / 0.9), w = yum((u - 1.1) / 0.8); Object.assign(B, { eg: 0.66 * (1 - v) + 0.05 * v, dev: v * 1.5, yuk: Math.sin(Math.PI * k01(u / 0.9)) * 0.5 + v * 0.13, cok: 0.13 * (1 - v) + 0.3 * v, uz: 0.62 - v * 0.95, kol: 1 - v * 0.6, ac: v * 0.9, adim: 0, yan: 0 }); Object.assign(A, { eg: 0.66 - w * 0.68 + (v - w) * 0.35, cok: 0.13 - w * 0.12 + (v - w) * 0.2, kol: 1.02 + w * 1.75, dir: 0.5 - w * 0.3, ac: w * 0.35, fark: 0, adim: 0, uz: 0.62 + w * 0.15, yan: Math.sin(t * 4) * 0.06 * w * s }); }
    for (let i = 0; i < 2; i++) this.duz(this.P[i], H[i], sakin ? 1 : dt); this.don += s * dt * 0.1; this.ana.rotation.y = Math.PI / 2 + Math.sin(this.don * 2) * 0.35 + (this.el || 0);
  }
  birak() { this.S.s.remove(this.ana); for (const m of this.m) m.geometry.dispose(); this.m = []; }
}
export { parcalar as pehParca };
