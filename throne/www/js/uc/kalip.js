// Kalıp: basit şekilleri renk ve hareket bilgisiyle tek geometride birleştirir (bir model = bir çizim çağrısı).
// bol: hangi parça oynar (ordu.js köşe gölgelendiricisi), boya: 1 ise birliğin rengi, 2 ise ikinci renk giyer.
import * as T from "./three.js";
const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), N = new T.Vector3(), V = new T.Vector3(), C = new T.Color(), MN = new T.Matrix4();
export class Kalip {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.i = []; }
  // o: { y, x, z, rx, ry, rz, s | sx, sy, sz, bol, boya }
  ekle(g, renk, o = {}) {
    const s = o.s || 1, P = g.attributes.position, G = g.attributes.normal, t0 = this.p.length / 3; M.compose(V.set(o.x || 0, o.y || 0, o.z || 0), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0)), N.set((o.sx || 1) * s, (o.sy || 1) * s, (o.sz || 1) * s)); MN.copy(M).invert().transpose(); C.set(renk);
    for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).applyMatrix4(M); N.fromBufferAttribute(G, i).transformDirection(MN); this.p.push(V.x, V.y, V.z); this.n.push(N.x, N.y, N.z); const k = o.tonu ? 1 + o.tonu * (V.y - (o.y || 0)) : 1; this.c.push(C.r * k, C.g * k, C.b * k); this.b.push(o.bol || 0, o.boya || 0); }
    const I = g.index; if (I) for (let i = 0; i < I.count; i++) this.i.push(I.getX(i) + t0); else for (let i = 0; i < P.count; i++) this.i.push(i + t0); g.dispose(); return this;
  }
  kutu(w, h, d, renk, o) { return this.ekle(new T.BoxGeometry(w, h, d), renk, o); }
  boru(u, a, h, renk, o = {}) { return this.ekle(new T.CylinderGeometry(u, a, h, o.n || 7, 1, !!o.acik), renk, o); }
  kure(r, renk, o = {}) { return this.ekle(new T.SphereGeometry(r, o.n || 8, o.m || 6, 0, Math.PI * 2, 0, o.ust ? Math.PI / 2 : Math.PI), renk, o); }
  torna(L, renk, o = {}) { return this.ekle(new T.LatheGeometry(L.map(([r, y]) => new T.Vector2(r, y)), o.n || 8), renk, o); }
  // iki nokta arasına boru
  cubuk(a, b, r, renk, o = {}) { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), h = d.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), e = new T.Euler().setFromQuaternion(q); return this.ekle(new T.CylinderGeometry(o.r2 != null ? o.r2 : r, r, h, o.n || 5), renk, { ...o, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, rx: e.x, ry: e.y, rz: e.z }); }
  // düz ya da bükük yüzey: köşe ızgarası f(u,v) -> [x,y,z], iki yüzü de görünür
  yuzey(f, nu, nv, renk, o = {}) {
    const t0 = this.p.length / 3, P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
    for (const yuz of [1, -1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = P[j * (nu + 1) + i], b = P[j * (nu + 1) + Math.min(nu, i + 1)], b0 = P[j * (nu + 1) + Math.max(0, i - 1)], c = P[Math.min(nv, j + 1) * (nu + 1) + i], c0 = P[Math.max(0, j - 1) * (nu + 1) + i]; N.set(b[0] - b0[0], b[1] - b0[1], b[2] - b0[2]).cross(V.set(c[0] - c0[0], c[1] - c0[1], c[2] - c0[2])).normalize().multiplyScalar(yuz); C.set(typeof renk === "function" ? renk(i / nu, j / nv) : renk); this.p.push(...a); this.n.push(N.x, N.y, N.z); this.c.push(C.r, C.g, C.b); this.b.push(o.bol || 0, typeof o.boya === "function" ? o.boya(i / nu, j / nv) : o.boya || 0); }
    const say = (nu + 1) * (nv + 1); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = t0 + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; this.i.push(a, b, d, a, d, c, a + say, d + say, b + say, a + say, c + say, d + say); } return this;
  }
  bitir(G = new T.BufferGeometry()) { const A = (L, n) => new T.BufferAttribute(new Float32Array(L), n); G.setAttribute("position", A(this.p, 3)); G.setAttribute("normal", A(this.n, 3)); G.setAttribute("color", A(this.c, 3)); G.setAttribute("bb", A(this.b, 2)); G.setIndex(new T.BufferAttribute(this.p.length / 3 > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1)); return G; }
}
