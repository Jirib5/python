// Bulut örtüsü: kapalı yerlerin üstünde duran, açılınca dağılan yumuşak bulutlar. Payitahtın kapalı semtleri bunu kullanır.
import * as T from "./three.js";
import { rasgele, yum } from "./sahne.js";
import { gurultu } from "./zemin.js";
const TAU = Math.PI * 2, X = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), O = new T.Vector3();
export class Sis {
  // L: [[kimlik, x, z, en, boy]]
  constructor(S, L, { adet = 9, y = 5, td = 4242, ton = [246, 237, 216] } = {}) {
    const r = rasgele(td), g3 = gurultu(td), n = 128, im = new ImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, v = (j + 0.5) / n * 2 - 1, g = g3(u * 2.6 + 9, v * 2.6 + 4) * 0.65 + g3(u * 6 + 3, v * 6 + 7) * 0.35, d = Math.hypot(u, v) + (g - 0.5) * 0.75, q = (j * n + i) * 4, k = Math.min(1, 0.6 + g * 0.6); for (let c = 0; c < 3; c++) im.data[q + c] = ton[c] * k; im.data[q + 3] = 255 * yum((0.95 - d) / 0.6) * yum((1 - Math.hypot(u, v)) / 0.18); }
    const c = document.createElement("canvas"); c.width = c.height = n; c.getContext("2d").putImageData(im, 0, 0); this.tx = new T.CanvasTexture(c); this.tx.colorSpace = T.SRGBColorSpace; this.L = [];
    for (const [id, x, z, w, d] of L) for (let i = 0; i < adet; i++) { const a = i % 3 - 1, b = Math.floor(i / 3) % 3 - 1; this.L.push({ id, x: x + a * w * 0.29 + (r() - 0.5) * w * 0.1, z: z + b * d * 0.28 + (r() - 0.5) * d * 0.1, e: w * (0.4 + r() * 0.12), y: y + r() * 3, f: r() * TAU, k: 1 }); }
    this.m = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: this.tx, transparent: true, depthWrite: false }), Math.max(1, this.L.length)); this.m.frustumCulled = false; this.m.renderOrder = 5; S.s.add(this.m); this.ac = new Set(); this.ilk = true; this.t = 0;
  }
  acik(k) { this.ac = k; this.oyna = true; }
  ciz(dt, az) {
    if (!this.L.length || (az && !this.ilk && !this.oyna)) return; this.t += dt; let son = true; this.L.forEach((s, i) => { const h = this.ac.has(s.id) ? 0 : 1; if (s.k !== h) { s.k = az || this.ilk ? h : h ? Math.min(1, s.k + dt * 0.6) : Math.max(0, s.k - dt * 0.6); if (s.k !== h) son = false; } const t = az ? 0 : this.t * 0.14 + s.f, b = s.k <= 0 ? 0 : s.e * (1.3 - s.k * 0.3) * Math.min(1, s.k * 1.6); this.m.setMatrixAt(i, X.compose(P.set(s.x + Math.sin(t) * 2, s.y + (1 - s.k) * 14, s.z + Math.cos(t) * 1.4), Q.setFromEuler(E.set(0, s.f + (1 - s.k), 0)), O.set(b, 1, b))); });
    this.m.instanceMatrix.needsUpdate = true; if (son) this.oyna = false; this.ilk = false;
  }
}
