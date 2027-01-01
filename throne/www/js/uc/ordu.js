// Ordu: kalabalık tek çizim çağrısıyla çizilir. Her birlik dört sayı dizisiyle yönetilir; asker asker hesap yalnız ekran kartında yapılır.
import * as T from "./three.js";
import { asker, atli, top3, kadirga, kalyon } from "./asker3.js";
import { Kalip } from "./kalip.js";
export const AZAMI = 30;
// Köşe gölgelendiricisi: dizi yeri + arazi yüksekliği + yürüyüş, vuruş, düşüş
const PAYLAS = `
attribute vec2 bb; attribute vec4 iA; attribute vec4 iC; uniform vec4 uK[${AZAMI}]; uniform vec4 uD[${AZAMI}]; uniform vec4 uR[${AZAMI}]; uniform vec4 uE[${AZAMI}]; uniform float uT; uniform sampler2D uYuk; uniform vec4 uAlan;
vec3 _p, _n; vec3 _renk; float _par;
void _don(float py, float pz, float a){ float c = cos(a), s = sin(a); vec2 q = vec2(_p.y - py, _p.z - pz); _p.y = py + q.x * c - q.y * s; _p.z = pz + q.x * s + q.y * c; q = _n.yz; _n.y = q.x * c - q.y * s; _n.z = q.x * s + q.y * c; }
void _yan(float px, float py, float a){ float c = cos(a), s = sin(a); vec2 q = vec2(_p.x - px, _p.y - py); _p.x = px + q.x * c - q.y * s; _p.y = py + q.x * s + q.y * c; q = _n.xy; _n.x = q.x * c - q.y * s; _n.y = q.x * s + q.y * c; }
float _arazi(vec2 w){ return texture2D(uYuk, (w - uAlan.xy) / uAlan.zw).r; }
void _kur(vec3 P, vec3 N){
  _p = P; _n = N; int b = int(iC.x + 0.5); vec4 K = uK[b], D = uD[b], R = uR[b], E = uE[b]; float t = uT + iA.w * 1.3, pr = bb.x, yuru = D.x, vur = D.y, sag = D.z, bas = iA.w * 6.283;
  float dus = clamp((iA.z - sag) * 9.0, 0.0, 1.6), olu = clamp(dus, 0.0, 1.0); _par = 0.93 + 0.14 * fract(iA.w * 7.31);
#if TUR == 1
  float w = uT * 8.0 + bas * 0.22;
  if (pr > 0.5 && pr < 2.5) { float s = pr < 1.5 ? 1.0 : -1.0; _don(0.86, 0.0, -sin(w) * 0.62 * yuru * s); if (P.y < 0.4) _p.z -= max(0.0, cos(w) * s) * 0.16 * yuru; }
  if (pr > 2.5 && pr < 3.5) { float h = SILAH == 1 ? 1.15 * vur + 0.06 * sin(t * 1.1) : SILAH == 2 ? 1.2 * vur : SILAH == 3 ? -0.15 + 0.35 * vur : vur * (0.9 + 1.1 * sin(uT * 7.0 + bas)); _don(1.36, 0.0, h + yuru * 0.05 * sin(w * 2.0) - D.w * (0.35 + 0.35 * sin(uT * 6.0 + bas))); }
  if (pr > 3.5 && pr < 4.5) { float a = sin(t * 0.7 + bas) * 0.22 * (1.0 - yuru), c = cos(a), s = sin(a); _p.xz = vec2(_p.x * c + _p.z * s, -_p.x * s + _p.z * c); }
  _p.y += abs(sin(w)) * 0.06 * yuru + D.w * max(0.0, sin(uT * 7.0 + bas)) * 0.28; if (pr < 0.5 || pr > 2.5) _don(0.9, 0.0, yuru * 0.1 + vur * 0.1 * (SILAH == 1 ? 0.4 : 1.0) + sin(t * 1.3) * 0.015);
#elif TUR == 2
  float w = uT * 11.0 + bas; if (pr > 4.5 && pr < 8.5) { float f = pr < 5.5 ? 0.0 : pr < 6.5 ? 0.9 : pr < 7.5 ? 3.3 : 4.2; float z0 = pr < 6.5 ? 0.52 : -0.56; _don(1.02, z0, sin(w + f) * 0.85 * yuru); if (P.y < 0.5) _p.y += max(0.0, cos(w + f)) * 0.22 * yuru; }
  if (pr > 11.5 && pr < 12.5) _don(1.25, 0.55, 0.09 * sin(w + 0.6) * yuru + 0.05 * sin(t * 0.9) * (1.0 - yuru));
  if (pr > 14.5) _don(1.96, 0.0, SILAH == 2 ? 1.32 * max(vur, yuru * 0.35) : SILAH == 3 ? 0.3 * vur : -0.2 + vur * (1.0 + sin(uT * 7.0 + bas)) - D.w * 0.4);
  if (pr > 12.5) _don(1.45, 0.0, 0.06 * sin(w + 1.0) * yuru + 0.14 * yuru);
  _don(0.6, -0.5, sin(w) * 0.06 * yuru); _p.y += (0.5 + 0.5 * sin(w + 1.2)) * 0.16 * yuru + D.w * 0.1 * sin(uT * 5.0 + bas);
#elif TUR == 3
  _p.z -= vur * 0.55; if (pr > 8.5 && pr < 9.5) { _p.z -= vur * 0.25; }
#elif TUR == 4
  float kr = uT * (1.6 + 2.2 * yuru) + bas; if (pr > 9.5 && pr < 11.5) { float s = pr < 10.5 ? -1.0 : 1.0; _yan(s * 1.1, 0.56, s * (sin(kr) * 0.13 + 0.05)); _p.z += cos(kr) * 0.85 * clamp(abs(_p.x) - 1.1, 0.0, 2.4) * 0.42; }
#endif
  float yz = iC.z, cy = cos(yz), sy = sin(yz); _p *= iC.y;
#if TUR == 4
  _yan(0.0, 0.0, sin(uT * 0.9 + bas) * 0.05 + olu * 0.75); _don(0.0, 0.0, sin(uT * 0.7 + bas * 2.0) * 0.025 + olu * 0.3); _p.y += sin(uT * 1.1 + bas) * 0.1 - dus * 4.4;
#else
  if (olu > 0.0) { float e = olu * olu * (3.0 - 2.0 * olu), yon = fract(iA.w * 13.7) < 0.5 ? 1.0 : -1.0;
#if TUR == 2
    _yan(0.0, 0.25, yon * 1.5 * e); _p.y -= 0.1 * e;
#elif TUR == 3
    _yan(0.0, 0.3, yon * 0.5 * e);
#else
    _don(0.1, 0.0, yon * 1.5 * e);
#endif
    _p *= 1.0 - smoothstep(1.15, 1.6, dus); }
#endif
  if (abs(yz) > 0.0001) { _p.xz = vec2(_p.x * cy + _p.z * sy, -_p.x * sy + _p.z * cy); _n.xz = vec2(_n.x * cy + _n.z * sy, -_n.x * sy + _n.z * cy); }
  _p.xz += iA.xy * vec2(1.0, 1.0) * E.x; float c = cos(K.z), s = sin(K.z); _p.xz = vec2(_p.x * c + _p.z * s, -_p.x * s + _p.z * c) * K.w; _n.xz = vec2(_n.x * c + _n.z * s, -_n.x * s + _n.z * c); _p.y *= K.w; _p.xz += K.xy;
  vec2 yer = K.xy + vec2(iA.x * c + iA.y * s, -iA.x * s + iA.y * c) * K.w * E.x;
#if TUR == 4
  _p.y += E.y;
#else
  _p.y += _arazi(yer) + E.y;
#endif
  _renk = bb.y > 0.5 ? R.rgb : vec3(-1.0);
}`;
const SIL = { tufek: 1, mizrak: 2, kargi: 2, yay: 3 };
// yüksekliği örneklenen küçük doku
export function yukDoku(yuk, x0, z0, en, boy, n = 128, m = 64) { const V = new Uint16Array(n * m); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) V[j * n + i] = T.DataUtils.toHalfFloat(yuk(x0 + (i + 0.5) / n * en, z0 + (j + 0.5) / m * boy)); const d = new T.DataTexture(V, n, m, T.RedFormat, T.HalfFloatType); d.minFilter = d.magFilter = T.LinearFilter; d.wrapS = d.wrapT = T.ClampToEdgeWrapping; d.needsUpdate = true; return { d, alan: new T.Vector4(x0, z0, en, boy) }; }
export class Ordu {
  constructor(sahne, Y) {
    this.S = sahne; const V = () => Array.from({ length: AZAMI }, () => new T.Vector4()); this.say = 0; this.L = []; this.er = 0;
    this.U = { uK: { value: V() }, uD: { value: V() }, uR: { value: V() }, uE: { value: V() }, uT: { value: 0 }, uYuk: { value: Y.d }, uAlan: { value: Y.alan } };
    for (const d of this.U.uD.value) d.z = 1; for (const e of this.U.uE.value) e.x = 1; this.tur = new Map();
  }
  // yeni birlik: konum, renk; numarası döner
  birlik({ x = 0, z = 0, yon = 0, olcek = 1, renk = "#a33", y = 0 }) { const i = this.say++; if (i >= AZAMI) throw new Error("birlik sayısı sınırı"); this.U.uK.value[i].set(x, z, yon, olcek); const c = new T.Color(renk); this.U.uR.value[i].set(c.r, c.g, c.b, 1); this.U.uE.value[i].y = y; return i; }
  // birliğe asker ekle: P = [[x, z, sıra?, dönüş?, boy?]]; model örn. "yen", "sip", "top", "kad"
  diz(no, model, P, rnd) { const A = this.tur.get(model) || this.tur.set(model, []).get(model); P.forEach((p, i) => { A.push([p[0], p[1], p[2] != null ? p[2] : (i + 0.5) / P.length, rnd(), no, (p[4] || 1) * (0.96 + rnd() * 0.08), p[3] || 0]); }); }
  // bütün modelleri kur
  bitir(ince) {
    for (const [model, A] of this.tur) {
      const at = /^(sip|aki|su)/.test(model), gemi = /^(kad|bas|kal|kly|mav)$/.test(model), t = model === "top", G0 = t ? top3(ince) : gemi ? (model === "kly" || model === "mav" ? kalyon(ince, model === "mav") : kadirga(model, ince)) : at ? atli(model, ince) : asker(model, ince), G = new T.InstancedBufferGeometry(); for (const k of ["position", "normal", "color", "bb"]) G.setAttribute(k, G0.attributes[k]); G.setIndex(G0.index);
      const a = new Float32Array(A.length * 4), c = new Float32Array(A.length * 4); A.forEach((q, i) => { a.set([q[0], q[1], q[2], q[3]], i * 4); c.set([q[4], q[5], q[6], 0], i * 4); }); G.setAttribute("iA", new T.InstancedBufferAttribute(a, 4)); G.setAttribute("iC", new T.InstancedBufferAttribute(c, 4)); G.instanceCount = A.length; this.er += gemi || t ? 0 : A.length;
      const sil = at ? ({ sip: 2, sufas: 2, sutat: 3 })[model] || 0 : ({ yen: 1, aza: 2, piyeu: 2, tufeu: 1, okrus: 3, pisaf: 2, oksaf: 3, tusaf: 1, oktat: 3, pifas: 2, tufas: 1, okfas: 3, okasi: 3 })[model] || 0, D = { TUR: t ? 3 : gemi ? 4 : at ? 2 : 1, SILAH: sil };
      const M = new T.MeshLambertMaterial({ vertexColors: true }), ek = s => { Object.assign(s.uniforms, this.U); };
      const bas = Object.entries(D).map(([k, v]) => `#define ${k} ${v}`).join("\n") + PAYLAS; M.customProgramCacheKey = () => `ordu${D.TUR}${sil}`;
      // yerleşim renk satırında hesaplanır: gölgelendiricide normalden önce gelen ilk adım odur
      M.onBeforeCompile = s => { ek(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\n" + bas).replace("#include <color_vertex>", "_kur(position, normal); vColor = vec4((_renk.r >= 0.0 ? _renk : color) * _par, 1.0);").replace("#include <beginnormal_vertex>", "vec3 objectNormal = _n;").replace("#include <begin_vertex>", "vec3 transformed = _p;"); };
      const m = new T.Mesh(G, M); m.frustumCulled = false; m.receiveShadow = true; if (this.S.K.golge) { m.castShadow = true; const d = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); d.customProgramCacheKey = () => `orduG${D.TUR}${sil}`; d.onBeforeCompile = s => { ek(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 color;\n" + bas).replace("#include <begin_vertex>", "_kur(position, vec3(0.0, 1.0, 0.0)); vec3 transformed = _p;"); }; m.customDepthMaterial = d; } this.S.s.add(m); this.L.push(m);
    }
  }
  kon(i, x, z, yon) { const k = this.U.uK.value[i]; k.x = x; k.y = z; if (yon != null) k.z = yon; }
  hal(i) { return this.U.uD.value[i]; }   // x yürüyüş, y vuruş, z sağ kalan pay, w sevinç
  ek(i) { return this.U.uE.value[i]; }    // x dizi genişliği, y yükseklik
  // kademe inince asker sayısı seyrelir (sıralar rastgele dağıtıldığı için dizilişin biçimi bozulmaz)
  seyrelt(k) { for (const m of this.L) m.geometry.instanceCount = Math.max(1, Math.ceil(m.geometry.instanceCount * k)); }
}
// Sancaklar: direkler ve dalgalanan kumaşlar, hepsi tek çağrı; resim ülkesine göre
function nakis(c, x, renk, cult) {
  const g = (r, a) => { c.fillStyle = r; c.globalAlpha = a == null ? 1 : a; }; c.save(); c.translate(x, 0); g(renk); c.fillRect(0, 0, 128, 96); const k = c.createLinearGradient(0, 0, 0, 96); k.addColorStop(0, "rgba(255,255,255,.16)"); k.addColorStop(1, "rgba(0,0,0,.2)"); c.fillStyle = k; c.fillRect(0, 0, 128, 96); c.strokeStyle = "#e0b95a"; c.lineWidth = 6; c.strokeRect(4, 4, 120, 88); g("#f6e9c8");
  if (cult === "osm") { c.beginPath(); for (let i = 0; i < 3; i++) { const X = 40 + (i % 2) * 34 - (i === 2 ? 0 : 0), Y = i === 2 ? 68 : 32; c.moveTo(X + 15, Y); c.arc(X, Y, 15, 0, 7); } c.fill(); g(renk); c.beginPath(); for (let i = 0; i < 3; i++) { const X = 46 + (i % 2) * 34, Y = i === 2 ? 68 : 32; c.moveTo(X + 12, Y); c.arc(X, Y, 12, 0, 7); } c.fill(); }
  else if (cult === "tatar" || cult === "fas" || cult === "kir") { c.beginPath(); c.arc(60, 48, 24, 0, 7); c.fill(); g(renk); c.beginPath(); c.arc(70, 48, 19, 0, 7); c.fill(); }
  else if (cult === "saf") { g("#ffd978"); c.beginPath(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 17 : 29; c.lineTo(64 + Math.cos(a) * r, 48 + Math.sin(a) * r); } c.fill(); }
  else if (cult === "eu") { c.fillRect(54, 10, 18, 76); c.fillRect(12, 39, 104, 18); } else if (cult === "rus") { c.fillRect(58, 12, 11, 72); c.fillRect(38, 26, 51, 9); c.fillRect(44, 62, 40, 9); } else { c.fillRect(14, 40, 100, 14); }
  c.restore(); c.globalAlpha = 1;
}
export class Sancak {
  // L = [{ no: birlik numarası, x, z: dizideki yeri, boy, renk, cult }]
  constructor(sahne, ordu, L) {
    this.S = sahne; if (!L.length) return; const cv = document.createElement("canvas"), n = L.length; cv.width = 128 * Math.min(8, n); cv.height = 96 * Math.ceil(n / 8); const c = cv.getContext("2d"); L.forEach((b, i) => { c.save(); c.translate(0, 96 * Math.floor(i / 8)); nakis(c, 128 * (i % 8), b.renk, b.cult); c.restore(); });
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; const K = new Kalip(), nx = 12, ny = 5; K.yuzey((u, v) => [u * 2.5, 4.9 - v * 1.75, 0], nx, ny, "#ffffff", { bol: 14 }); K.cubuk([0, 0, 0], [0, 5, 0], 0.06, "#4a2f1a", { n: 5, r2: 0.045 }); K.kure(0.14, "#e0b95a", { y: 5.1, n: 6, m: 5 }); const G0 = K.bitir(), G = new T.InstancedBufferGeometry(); for (const k of ["position", "normal", "color", "bb"]) G.setAttribute(k, G0.attributes[k]); G.setIndex(G0.index);
    const a = new Float32Array(n * 4), d = new Float32Array(n * 2); L.forEach((b, i) => { a.set([b.x, b.z, b.boy || 1, b.no], i * 4); d.set([i % 8, Math.floor(i / 8)], i * 2); }); G.setAttribute("iA", new T.InstancedBufferAttribute(a, 4)); G.setAttribute("iB", new T.InstancedBufferAttribute(d, 2)); G.instanceCount = n;
    const M = new T.MeshLambertMaterial({ vertexColors: true }), U = { ...ordu.U, uB: { value: tx }, uO: { value: new T.Vector2(Math.min(8, n), Math.ceil(n / 8)) } };
    M.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>
      attribute vec2 bb; attribute vec4 iA; attribute vec2 iB; uniform vec4 uK[${AZAMI}]; uniform vec4 uD[${AZAMI}]; uniform vec4 uE[${AZAMI}]; uniform float uT; uniform sampler2D uYuk; uniform vec4 uAlan; uniform vec2 uO; varying vec2 vB; varying float vBay; vec3 _p, _n;
      void _kur(){ int b = int(iA.w + 0.5); vec4 K = uK[b], D = uD[b], E = uE[b]; _p = position; _n = normal; vBay = bb.x; float u = position.x / 2.5, v = (4.9 - position.y) / 1.75; vB = (iB + vec2(clamp(u, 0.02, 0.98), clamp(v, 0.02, 0.98))) / uO;
        if (bb.x > 13.5) { float f = uT * 5.0 + iA.w * 2.1 - u * 5.5; _p.z += sin(f) * 0.28 * u + sin(f * 0.6 + v * 2.0) * 0.12 * u; _p.y -= u * u * 0.3; _p.x *= 0.94; _n = normalize(vec3(-cos(f) * 0.55 * u, 0.12, sign(normal.z))); }
        _p *= iA.z; float dus = clamp((0.02 - D.z) * 50.0, 0.0, 1.0), ca = cos(dus * 1.45), sa = sin(dus * 1.45); _p.xy = vec2(_p.x * ca + _p.y * sa, -_p.x * sa + _p.y * ca); _p.x += 0.08 * sin(uT * 7.0) * D.x * _p.y * 0.1; float c = cos(K.z), s = sin(K.z); vec2 y = K.xy + vec2(iA.x * c + iA.y * s, -iA.x * s + iA.y * c) * K.w * E.x; _p.xz += y; _p.y += texture2D(uYuk, (y - uAlan.xy) / uAlan.zw).r + E.y; if (dus > 0.99) _p.y -= 9.0; }`).replace("#include <color_vertex>", "_kur(); vColor = vec4(color, 1.0);").replace("#include <beginnormal_vertex>", "vec3 objectNormal = _n;").replace("#include <begin_vertex>", "vec3 transformed = _p;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D uB; varying vec2 vB; varying float vBay;").replace("#include <color_fragment>", "diffuseColor.rgb *= vBay > 13.5 ? texture2D(uB, vec2(vB.x, 1.0 - vB.y)).rgb : vColor.rgb;"); };
    this.m = new T.Mesh(G, M); this.m.frustumCulled = false; sahne.s.add(this.m); this.tx = tx; const b = M.dispose.bind(M); M.dispose = () => { tx.dispose(); b(); };
  }
}
