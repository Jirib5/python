// Arazi, ağaçlar, çadırlar, kareler ve emir şeritleri
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
import { k01, kar } from "./sahne.js";
// kesintisiz gürültü (tohumlu)
export function gurultu(td) { const h = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + td * 0.137) * 43758.5453; return s - Math.floor(s); }; return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return kar(kar(h(X, Y), h(X + 1, Y), a), kar(h(X, Y + 1), h(X + 1, Y + 1), a), b); }; }
let DOKU = null;
function cimDoku() {   // ince doku: çim telleri, çakıl; ton bilgisi köşe renginden gelir
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#e6e6e6"; g.fillRect(0, 0, 256, 256); let n = 11; const r = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) { const x = r() * 256, y = r() * 256, v = 120 + r() * 135; g.strokeStyle = `rgba(${v},${v},${v * 0.96},.6)`; g.lineWidth = 0.8 + r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 5, y - 2 - r() * 5); g.stroke(); } for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(70,62,50,${0.1 + r() * 0.25})`; g.beginPath(); g.arc(r() * 256, r() * 256, 0.6 + r() * 1.6, 0, 7); g.fill(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}
// yuk(x,z): yükseklik; boya(x,z,y,egim,C): renk yazar
export function arazi(S, { en, boy, yuk, boya, nx = 150, nz = 100, kare = 5 }) {
  const G = new T.PlaneGeometry(en, boy, nx, nz); G.rotateX(-Math.PI / 2); const P = G.attributes.position, c = new Float32Array(P.count * 3), C = new T.Color(), U = G.attributes.uv; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = yuk(x, z); P.setY(i, y); boya(x, z, y, C); c.set([C.r, C.g, C.b], i * 3); U.setXY(i, x / kare, z / kare); } G.setAttribute("color", new T.BufferAttribute(c, 3)); G.computeVertexNormals();
  const M = new T.MeshLambertMaterial({ vertexColors: true, map: cimDoku() }), m = new T.Mesh(G, M); m.receiveShadow = true; S.s.add(m); return m;
}
// kis: true/false ya da mevsimin adı; baharda erguvan ve ak çiçek, güzde sarı ve kızıl
const MVR = { erguvan: ["#b04a86", "#c9649c", "#dd8cb6"], cicek: ["#e9c3cf", "#f5dde3", "#fbf0f1"], sari: ["#b98a2e", "#d0a23a", "#e0ba52"], kizil: ["#9c4a22", "#b8602a", "#cd7a35"] };
export function agac(tur, kis, ince) {
  const K = new Kalip(), y = MVR[kis] ? MVR[kis] : kis === true || kis === "kis" ? ["#dfe7e8", "#c9d4d6", "#eef3f3"] : tur === "cam" ? ["#35502f", "#3f5c36", "#4b6a3e"] : tur === "kavak" ? ["#6d8038", "#7f9142", "#93a24c"] : ["#5d7333", "#73873c", "#8b9a48"], n = ince ? 7 : 5;
  if (tur === "cam") { K.cubuk([0, 0, 0], [0, 1.6, 0], 0.16, "#5a3d25", { n: 4 }); for (const [r, h, a] of [[1.35, 1.9, 1.9], [1.05, 1.7, 3.0], [0.7, 1.5, 4.1]]) K.ekle(new T.ConeGeometry(r, h, n + 1), y[a < 2 ? 0 : a < 4 ? 1 : 2], { y: a, ry: a }); }
  else if (tur === "kavak") { K.cubuk([0, 0, 0], [0, 2, 0], 0.15, "#7a6a50", { n: 4 }); K.kure(0.85, y[0], { y: 3.1, n, m: 5, sy: 2.1 }); K.kure(0.6, y[1], { y: 4.9, x: 0.1, n, m: 4, sy: 1.9 }); K.kure(0.34, y[2], { y: 6.3, n: 5, m: 4, sy: 1.8 }); }
  else { K.cubuk([0, 0, 0], [0.1, 1.8, 0], 0.24, "#5f4329", { n: 5, r2: 0.15 }); for (const [x, Y, z, r, k] of [[0, 2.9, 0, 1.35, 1], [0.95, 2.4, 0.3, 0.95, 0], [-0.85, 2.5, -0.35, 1.0, 0], [0.1, 3.7, -0.2, 0.9, 2], [-0.3, 2.3, 0.85, 0.8, 1]]) K.ekle(new T.IcosahedronGeometry(r, 1), y[k], { x, y: Y, z, sy: 0.85 }); }
  return K.bitir();
}
export function cadir(renk, buyuk) { const K = new Kalip(), n = 12; K.ekle(new T.CylinderGeometry(1.7, 1.85, 1.5, n, 1, true), "#e9dfc6", { y: 0.75 }); K.ekle(new T.ConeGeometry(2.05, buyuk ? 2.3 : 1.7, n, 1, true), renk, { y: buyuk ? 2.65 : 2.35 }); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; K.kutu(0.5, 0.34, 0.05, i % 2 ? "#d9ab45" : renk, { x: Math.sin(a) * 1.96, z: Math.cos(a) * 1.96, y: 1.42, ry: a }); } K.kutu(0.85, 1.25, 0.1, "#3b1d16", { y: 0.62, z: 1.79 }); K.kure(0.14, "#e0b95a", { y: buyuk ? 3.9 : 3.3, n: 6, m: 5 }); return K.bitir(); }
// aynı modelin çok kopyası: L = [[x, y, z, dönüş, boy, ton?]]
// yapraklı ağaçları mevsimin renklerine böler: her renk tek çizim
export function koru(S, tur, mv, L, ince, o = { koseli: 1 }) { const B = mv === "bahar" ? [null, "erguvan", null, "cicek", null] : mv === "guz" ? ["sari", "kizil", null] : [mv === "kis" ? "kis" : null], D = {}; L.forEach((p, i) => { const k = B[(i * 7 + (i >> 3)) % B.length] || ""; (D[k] = D[k] || []).push(p); }); return Object.entries(D).map(([k, l]) => { const m = kopya(S, agac(tur, k || false, ince), l, o); m.L = l; return m; }); }
export function kopya(S, G, L, o = {}) {
  const M = new T.MeshLambertMaterial({ vertexColors: true, flatShading: !!o.koseli, side: o.iki ? T.DoubleSide : 0 }), m = new T.InstancedMesh(G, M, Math.max(1, L.length)), X = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), C = new T.Color(); L.forEach((p, i) => { X.compose(new T.Vector3(p[0], p[1], p[2]), q.setFromEuler(e.set(0, p[3] || 0, 0)), new T.Vector3(1, 1, 1).multiplyScalar(p[4] || 1)); m.setMatrixAt(i, X); const t = p[5] == null ? 1 : p[5]; m.setColorAt(i, C.setRGB(t, t, t * 0.98)); });
  m.count = L.length; m.frustumCulled = false; if (S.K.golge && o.golge !== false) m.castShadow = true; m.receiveShadow = true; S.s.add(m); return m;
}
// Su yüzeyi: iki dalga, köpüklü kıyı için derinlik köşe renginden gelir
export function su(S, { x = 0, z = 0, en, boy, y = 0, nx = 40, nz = 40, derin = "#1e5f78", sig = "#5fb0ae", dalga = 0.12, parla = "#ffe2b0", kiyi = null, akis = [0, 0], olc = 1 }) {
  const G = new T.PlaneGeometry(en, boy, nx, nz); G.rotateX(-Math.PI / 2); G.translate(x, 0, z); const P = G.attributes.position, k = new Float32Array(P.count); for (let i = 0; i < P.count; i++) k[i] = kiyi ? k01(kiyi(P.getX(i), P.getZ(i))) : 0; G.setAttribute("kiyi", new T.BufferAttribute(k, 1)); const H = S.H;
  const U = { uT: { value: 0 }, uD: { value: new T.Color(derin) }, uS: { value: new T.Color(sig) }, uP: { value: new T.Color(parla) }, uG: { value: S.gyon }, uGk: { value: new T.Color(H.orta) }, uUs: { value: new T.Color(H.ust) }, uSis: { value: new T.Color(H.sis) }, uSS: { value: new T.Vector2(H.sisY || 90, H.sisU || 420) }, uA: { value: dalga }, uAk: { value: new T.Vector2(...akis) } };
  const m = new T.Mesh(G, new T.ShaderMaterial({ uniforms: U, vertexShader: `attribute float kiyi; uniform float uT, uA; varying vec3 vW; varying float vK, vZ; float d(vec2 p){ return sin(p.x * 0.35 + uT * 1.1) * 0.5 + sin(p.y * 0.5 - uT * 0.9 + p.x * 0.12) * 0.5; } void main(){ vec3 p = position; p.y += ${y.toFixed(3)} + d(p.xz) * uA * (1.0 - kiyi); vW = p; vK = kiyi; vec4 v = viewMatrix * vec4(p, 1.0); vZ = -v.z; gl_Position = projectionMatrix * v; }`,
    // Dalga: altı yönlü sinüsün eğimi, tek gürültüyle bozulur; uzakta ince dalgalar söner (kaynama olmaz). Yansıma göğün o yönündeki rengidir, güneş ince parıltılarla düşer.
    fragmentShader: `uniform float uT; uniform vec3 uD, uS, uP, uG, uGk, uUs, uSis; uniform vec2 uSS, uAk; varying vec3 vW; varying float vK, vZ;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float g(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec2 p = (vW.xz + uAk * uT) * ${olc.toFixed(2)}; float n = g(p * 0.16 + uT * 0.05), b = g(p * 0.7 - uT * 0.16), te = 0.0, k = 0.72, am = 0.115, yn = 0.5; vec2 e = vec2(0.0);
  for (int i = 0; i < 7; i++) { vec2 d = vec2(cos(yn), sin(yn)); float z = dot(p, d) * k + uT * sqrt(k) * 1.5 + n * (5.0 + float(i) * 2.3) + b * 1.6, s = am * (1.0 - smoothstep(38.0, 150.0, vZ * ${olc.toFixed(2)} * k)); e += d * cos(z) * s; te += sin(z) * s; k *= 1.62; am *= 0.9; yn += i == 1 ? -2.1 : 1.13; }
  vec3 N = normalize(vec3(-e.x, 1.0, -e.y)), V = normalize(cameraPosition - vW), R = reflect(-V, N); float f = 0.05 + 0.6 * pow(1.0 - max(0.0, dot(N, V)), 4.0), gs = max(0.0, dot(R, uG)), s = pow(gs, 220.0) * 2.2 + pow(gs, 26.0) * 0.16;
  vec3 c = mix(uD, uS, clamp(vK * 1.1 + te * 0.34 + (n - 0.5) * 0.2, 0.0, 1.0)); c = mix(c, mix(uGk, uUs, smoothstep(0.02, 0.5, R.y)), f) + uP * s;
  c = mix(c, vec3(0.93, 0.96, 0.93), smoothstep(0.3, 0.5, te) * smoothstep(0.5, 0.75, g(p * 1.9 + uT * 0.2)) * 0.42 * (1.0 - vK)); float kp = smoothstep(0.62, 0.85, vK + (b - 0.5) * 0.3 + 0.08 * sin(uT * 1.4 + vK * 9.0)); c = mix(c, vec3(0.93, 0.96, 0.93), kp * 0.6 * step(0.01, vK)); c = mix(c, uSis, smoothstep(uSS.x, uSS.y, vZ)); gl_FragColor = vec4(c, 1.0);
#include <tonemapping_fragment>
  #include <colorspace_fragment>
}` })); S.s.add(m); m.zaman = t => { U.uT.value = t; }; return m;
}
// Kareler: seçim, erişim ve hedef ışıkları araziye oturur. renk(i, hex, güç) ile boyanır
export class Kareler {
  constructor(S, n, m, B, x0, z0, yuk) {
    this.n = n; const q = 7, P = [], U = [], I = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const t0 = P.length / 3; for (let b = 0; b <= q; b++) for (let a = 0; a <= q; a++) { const x = x0 + (i + a / q) * B, z = z0 + (j + b / q) * B; P.push(x, yuk(x, z) + 0.12, z); U.push(a / q, b / q); } for (let b = 0; b < q; b++) for (let a = 0; a < q; a++) { const k = t0 + b * (q + 1) + a; I.push(k, k + q + 1, k + 1, k + 1, k + q + 1, k + q + 2); } }
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3)); G.setAttribute("uv", new T.BufferAttribute(new Float32Array(U), 2)); G.setIndex(I); this.kv = (q + 1) ** 2; this.a = new T.BufferAttribute(new Float32Array(P.length / 3 * 4), 4); this.a.setUsage(T.DynamicDrawUsage); G.setAttribute("isik", this.a); this.son = []; this.U = { uT: { value: 0 } };
    this.m = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: this.U, vertexShader: "attribute vec4 isik; varying vec4 vI; varying vec2 vU; void main(){ vI = isik; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform float uT; varying vec4 vI; varying vec2 vU; void main(){ vec2 d = min(vU, 1.0 - vU); float k = min(d.x, d.y), ince = (1.0 - smoothstep(0.004, 0.014, k)) * 0.16, c = smoothstep(0.02, 0.04, k), ken = c * (1.0 - smoothstep(0.055, 0.085, k)), nab = 0.82 + 0.18 * sin(uT * 4.0); float a = vI.a * nab * (ken * 0.95 + c * (0.2 + 0.3 * smoothstep(0.3, 0.04, k))); vec3 r = mix(vec3(0.13, 0.08, 0.02), vI.rgb, step(ince * 0.5, a)); gl_FragColor = vec4(r, max(a, ince)); }" })); this.m.renderOrder = 2; S.s.add(this.m); this.C = new T.Color();
  }
  renk(i, hex, g) { const k = hex + g; if (this.son[i] === k) return; this.son[i] = k; const c = this.C.set(hex || "#000"); for (let v = i * this.kv; v < (i + 1) * this.kv; v++) this.a.setXYZW(v, c.r, c.g, c.b, hex ? g : 0); this.a.needsUpdate = true; }
}
// Emir şeridi: kırmızı deri, altın kenar, ucu ok
export function serit(S, N, yuk, { renk = "#a3201c", kenar = "#e3b84c", gen = 1.1, yay = 0, don = true } = {}) {
  const Q = []; for (let i = 0; i < N.length - 1; i++) { const a = N[Math.max(0, i - 1)], b = N[i], c = N[i + 1], d = N[Math.min(N.length - 1, i + 2)]; for (let k = 0; k < 8; k++) { const t = k / 8, t2 = t * t, t3 = t2 * t, f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); Q.push([f(0), f(1)]); } } Q.push(N[N.length - 1]);
  let L = 0; const uz = [0]; for (let i = 1; i < Q.length; i++) uz.push(L += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const ucu = Math.min(3.2 * gen, L * 0.5), P = [], U = [], I = [];
  for (let i = 0; i < Q.length; i++) { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, kal = L - uz[i], w = kal < ucu ? gen * 2.1 * kal / ucu : gen * (0.7 + 0.3 * Math.min(1, uz[i] / 3)); for (const s of [-1, 1]) { const x = Q[i][0] + nx * w * s, z = Q[i][1] + nz * w * s; P.push(x, yuk(x, z) + 0.35 + yay * Math.sin(Math.PI * uz[i] / L), z); U.push(s, uz[i]); } if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } }
  const G = new T.BufferGeometry(); G.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3)); G.setAttribute("uv", new T.BufferAttribute(new Float32Array(U), 2)); G.setIndex(I); const u = { uT: { value: 0 }, uR: { value: new T.Color(renk) }, uK: { value: new T.Color(kenar) }, uA: { value: 1 }, uAk: { value: don ? 1 : 0 } };
  const m = new T.Mesh(G, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, uniforms: u, vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: `uniform float uT, uA, uAk; uniform vec3 uR, uK; varying vec2 vU; void main(){ float e = abs(vU.x), k = smoothstep(0.72, 0.78, e) * (1.0 - smoothstep(0.93, 1.0, e)), s = fract(vU.y * 0.28 - uT * 0.55 - abs(vU.x) * 0.22), v = smoothstep(0.0, 0.1, s) * (1.0 - smoothstep(0.34, 0.44, s)); vec3 c = mix(uR * (0.8 + 0.25 * (1.0 - e)), uK, max(k, v * 0.38 * uAk)); gl_FragColor = vec4(c, uA * 0.9 * (1.0 - smoothstep(0.96, 1.0, e)));
#include <colorspace_fragment>
}` })); m.frustumCulled = false; m.renderOrder = 3; S.s.add(m); m.zaman = t => { u.uT.value = t; }; m.sol = a => { u.uA.value = a; }; m.at = () => { S.s.remove(m); G.dispose(); m.material.dispose(); }; return m;
}
