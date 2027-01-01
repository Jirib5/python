// Ortak 3B sahne: çizici, ışık, gök, kamera, kalite kademesi ve temizlik. Savaşlar ve şantiyeler bunu kullanır.
// Kendi döngüsü yoktur: sahneyi açan taraf her karede kare(simdi) çağırır (tek requestAnimationFrame kalır).
import * as T from "./three.js";

export const rasgele = n => { n = Math.abs(Math.floor(n)) % 2147483646 + 1; return () => (n = (n * 16807) % 2147483647) / 2147483647; };   // tohumlu: aynı tohum aynı sahne
// süs zarı: duman, toz, sıçrama. Oyunun Math.random'una dokunmaz, böylece 3B açıkken de kapalıyken de savaşın zarları aynı düşer
export const zar = rasgele(20261566);
export const tohum = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647; return h; };
export const k01 = v => v < 0 ? 0 : v > 1 ? 1 : v, yum = v => { v = k01(v); return v * v * (3 - 2 * v); }, kar = (a, b, k) => a + (b - a) * k;
// kademe 0: zayıf telefon, 1: orta, 2: güçlü
export const KADEME = [{ oran: 1, golge: 0, sik: 0.5, ot: 0, aa: false }, { oran: 1.5, golge: 1024, sik: 0.8, ot: 260, aa: true }, { oran: 2, golge: 2048, sik: 1, ot: 700, aa: true }];
function ilkKademe(gl) {
  try { const z = localStorage.getItem("empeira_uc_kademe"); if (z != null && KADEME[+z]) return +z; } catch (e) { /* kayıt kapalı */ }
  const u = gl.getExtension("WEBGL_debug_renderer_info"), ad = u ? String(gl.getParameter(u.UNMASKED_RENDERER_WEBGL)) : "";
  if (/swiftshader|llvmpipe|software|basic render/i.test(ad)) return 0;
  const b = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4; return b <= 3 || c <= 4 ? 0 : b >= 8 && c >= 8 ? 2 : 1;
}

const GOK_V = "varying vec3 vY; void main(){ vY = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const GOK_F = `varying vec3 vY; uniform vec3 uUst, uOrta, uAlt, uGunes, uGR; uniform float uBulut;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float g(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ vec3 d = normalize(vY); float y = d.y; vec3 c = y < 0.0 ? uAlt : mix(mix(uAlt, uOrta, smoothstep(0.0, 0.16, y)), uUst, smoothstep(0.12, 0.75, y));
  float s = max(0.0, dot(d, uGunes)); c += uGR * (pow(s, 350.0) * 1.6 + pow(s, 24.0) * 0.32 + pow(s, 5.0) * 0.16);
  if (y > 0.02) { vec2 p = d.xz / (y + 0.16) * 1.5; float b = g(p) * 0.5 + g(p * 2.1 + 3.0) * 0.3 + g(p * 4.3) * 0.2; b = smoothstep(0.62 - uBulut * 0.35, 0.9 - uBulut * 0.3, b) * smoothstep(0.02, 0.2, y); float gl = smoothstep(0.3, 0.75, g(p * 1.6 + vec2(0.35, -0.5))); c = mix(c, mix(uOrta * 1.12 + uGR * pow(s, 3.0) * 0.25, uUst * 0.86, 0.1 + gl * 0.34), b * 0.8); }
  gl_FragColor = vec4(c, 1.0);
#include <colorspace_fragment>
}`;
export const HAVA = {
  aksam: { ust: "#6f8fb0", orta: "#f0cf9a", alt: "#e6b57c", gr: "#ffcf8a", gun: "#ffd9a0", gk: 3.1, gs: "#fff0d8", gy: "#9c8a5e", sk: 1.7, sis: "#e0c096", bulut: 0.35, yon: [-0.62, 0.52, 0.42] },
  ikindi: { ust: "#6385b2", orta: "#e2ccab", alt: "#e6c493", gr: "#ffd9a0", gun: "#ffdcaa", gk: 3, gs: "#f4ecdf", gy: "#94845f", sk: 1.55, sis: "#dcc39c", sisY: 120, sisU: 520, bulut: 0.72, yon: [-0.66, 0.5, 0.5] },
  gun: { ust: "#5f93c6", orta: "#cfe0e6", alt: "#dcdccb", gr: "#fff2cf", gun: "#fff1d2", gk: 2.6, gs: "#f2f6ff", gy: "#8f8a5a", sk: 1.35, sis: "#cfd3c2", bulut: 0.3, yon: [-0.5, 0.75, 0.42] },
  kapali: { ust: "#5f6d78", orta: "#98a3a6", alt: "#8d968f", gr: "#c9d2d2", gun: "#dfe6e6", gk: 1.25, gs: "#dfe8ee", gy: "#6a6c55", sk: 1.5, sis: "#8f9a98", bulut: 0.95, yon: [-0.35, 0.85, 0.35] },
  kis: { ust: "#8aa0b4", orta: "#dfe6ea", alt: "#dde3e4", gr: "#fff0da", gun: "#fff0dd", gk: 1.9, gs: "#eaf2ff", gy: "#b4bcc2", sk: 1.5, sis: "#d3dbde", bulut: 0.7, yon: [-0.6, 0.5, 0.45] },
  bahar: { ust: "#5f9ad2", orta: "#d3e3ec", alt: "#e4e6d4", gr: "#fff4dc", gun: "#fff3de", gk: 2.25, gs: "#f4f8ff", gy: "#98a065", sk: 1.75, sis: "#dbe2d8", sisY: 110, sisU: 520, bulut: 0.5, yon: [-0.5, 0.75, 0.5] },
  yagmur: { ust: "#717f89", orta: "#b9bfbc", alt: "#a8ada7", gr: "#cfd4d2", gun: "#e8ebe8", gk: 1.3, gs: "#e4ecef", gy: "#857d68", sk: 2.15, sis: "#aab1ae", sisY: 110, sisU: 330, bulut: 0.95, yon: [-0.4, 0.8, 0.45] },
  ocak: { ust: "#62708e", orta: "#eeb478", alt: "#dc945c", gr: "#ffc27a", gun: "#ffc890", gk: 2.1, gs: "#e6dce6", gy: "#7a6650", sk: 1.3, sis: "#cf9d72", sisY: 120, sisU: 470, bulut: 0.62, yon: [-0.82, 0.3, 0.1] },
  batim: { ust: "#46587e", orta: "#f0a860", alt: "#e88d4c", gr: "#ffb35e", gun: "#ffc080", gk: 2.3, gs: "#ffe2c4", gy: "#5d6a78", sk: 1.2, sis: "#dd9a66", bulut: 0.45, yon: [-0.7, 0.3, -0.55] },
};
const GV = new T.Vector3(), DZ = new T.Plane();

export class Sahne {
  // kap: içine tuval konan öğe; o: { hava, kayip, yavas, kam:{x,z,uzak,egim,yon,enaz,encok,sinir} }
  constructor(kap, o) {
    this.kap = kap; this.o = o; this.cv = document.createElement("canvas"); this.cv.setAttribute("aria-hidden", "true"); this.cv.className = "uc-cv"; kap.prepend(this.cv);
    const gl = this.cv.getContext("webgl2", { antialias: this.sakli() !== "0", alpha: false, powerPreference: "high-performance" }); if (!gl) { this.cv.remove(); throw new Error("WebGL2 yok"); }
    this.sabit = window.__uckad; this.kad = this.sabit != null ? this.sabit : ilkKademe(gl); const K = KADEME[this.kad];
    this.r = new T.WebGLRenderer({ canvas: this.cv, context: gl }); this.r.toneMapping = T.ACESFilmicToneMapping; this.r.toneMappingExposure = 1.15; this.r.outputColorSpace = T.SRGBColorSpace; this.r.info.autoReset = true;
    this.s = new T.Scene(); this.k = new T.PerspectiveCamera(38, 2, 0.5, 900); this.K = K; this.w = this.h = 0;
    this.havaKur(HAVA[o.hava] || HAVA.aksam); this.g = { x: 0, z: 0, uzak: 60, egim: 0.9, yon: 0, ...o.kam }; this.hd = { ...this.g }; this.ilk = { ...this.g };
    this.par = new Map(); this.surdu = false; this.bitti = false; this.olc = { n: 0, top: 0, en: [], kotu: 0, son: 0, ince: 0 }; this.sar = 0; this.dinle();
  }
  sakli() { try { return localStorage.getItem("empeira_uc_kademe"); } catch (e) { return null; } }
  havaKur(H) {
    const r = c => new T.Color(c); this.H = H; this.s.fog = new T.Fog(H.sis, H.sisY || 90, H.sisU || 420); this.s.background = null;
    const gy = new T.Vector3(...H.yon).normalize();
    this.gok = new T.Mesh(new T.SphereGeometry(700, 24, 14), new T.ShaderMaterial({ vertexShader: GOK_V, fragmentShader: GOK_F, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { uUst: { value: r(H.ust) }, uOrta: { value: r(H.orta) }, uAlt: { value: r(H.alt) }, uGunes: { value: gy }, uGR: { value: r(H.gr) }, uBulut: { value: H.bulut } } })); this.gok.renderOrder = -10; this.gok.frustumCulled = false; this.s.add(this.gok);
    this.s.add(new T.HemisphereLight(H.gs, H.gy, H.sk)); const g = this.gunes = new T.DirectionalLight(H.gun, H.gk); this.gyon = gy; g.position.copy(gy).multiplyScalar(140); this.s.add(g, g.target);
  }
  // gölge alanı: sahnenin oynanan kısmı
  golge(x, z, en, boy) {
    const n = this.K.golge; if (!n) return false; const g = this.gunes, r = Math.max(en, boy) * 0.62; this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap; g.castShadow = true; g.shadow.mapSize.set(n, n); g.target.position.set(x, 0, z); g.position.copy(this.gyon).multiplyScalar(160).add(g.target.position);
    Object.assign(g.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 20, far: 330 }); g.shadow.camera.updateProjectionMatrix(); g.shadow.bias = -0.0016; g.shadow.normalBias = 0.25; g.shadow.radius = 2; return true;
  }
  olcu() {
    const w = this.kap.clientWidth || 1, h = this.kap.clientHeight || 1, q = Math.min(this.K.oran, devicePixelRatio || 1); if (w === this.w && h === this.h && q === this.q) return;
    const ilk = !this.w, dik = h > w, don = !ilk && dik !== this.h > this.w; this.w = w; this.h = h; this.q = q; this.r.setPixelRatio(q); this.r.setSize(w, h, false); this.k.aspect = w / h; this.k.updateProjectionMatrix();
    if ((ilk || don) && this.o.boyut) { this.ilk = { ...this.g, ...this.o.boyut(w, h, this.k) }; if (ilk || !this.elle) { this.g = { ...this.ilk }; if (ilk) this.hd = { ...this.g }; } }
  }
  // ---- kamera: sürükle = kaydır, iki parmak = yakınlaş ve çevir, tekerlek = yakınlaş
  dinle() {
    const c = this.o.dinle || this.cv, P = this.par, A = this.ac = new AbortController(), sg = { signal: A.signal }, olc = () => { const L = [...P.values()]; return L.length < 2 ? null : { d: Math.hypot(L[0].x - L[1].x, L[0].y - L[1].y), a: Math.atan2(L[1].y - L[0].y, L[1].x - L[0].x), x: (L[0].x + L[1].x) / 2, y: (L[0].y + L[1].y) / 2 }; };
    c.addEventListener("pointerdown", e => { if (this.o.tut && !this.o.tut(e)) return; if (!P.size) { this.surdu = false; } P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, sag: e.button === 2 || e.shiftKey }); this.iki = olc(); if (P.size > 1) this.surdu = true; }, sg);
    addEventListener("pointermove", e => {
      const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (!this.surdu && Math.hypot(p.x - p.x0, p.y - p.y0) < 9) return; if (!this.surdu) { this.surdu = true; }
      if (P.size > 1) { const b = olc(), a = this.iki; if (a && b && a.d > 4) { this.yaklas(a.d / b.d); let da = b.a - a.a; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; this.g.yon += da; this.kaydir(b.x - a.x, b.y - a.y); } this.iki = b; }
      else if (p.sag || this.o.don) { this.g.yon -= dx * 0.006; this.egimKoy(this.g.egim + dy * 0.004); } else this.kaydir(dx, dy); this.elle = true;
    }, sg);
    const bit = e => { if (P.delete(e.pointerId)) this.iki = olc(); }; addEventListener("pointerup", bit, sg); addEventListener("pointercancel", bit, sg);
    c.addEventListener("wheel", e => { e.preventDefault(); this.yaklas(Math.exp(Math.max(-1, Math.min(1, e.deltaY * 0.0016)))); this.elle = true; }, { passive: false, signal: A.signal }); c.addEventListener("contextmenu", e => e.preventDefault(), sg);
    this.cv.addEventListener("webglcontextlost", e => { e.preventDefault(); if (!this.bitti && this.o.kayip) this.o.kayip(new Error("WebGL bağlamı koptu")); }, sg);
  }
  egimKoy(a) { this.g.egim = Math.max((this.o.kam || {}).egimAz || 0.16, Math.min((this.o.kam || {}).egimCok || 1.5, a)); }
  yaklas(k) { const o = this.o.kam || {}; this.g.uzak = Math.max(o.enaz || 12, Math.min(o.encok || 150, this.g.uzak * k)); }
  kaydir(dx, dy) { const b = this.g.uzak * 2 * Math.tan(this.k.fov * Math.PI / 360) / this.h, s = Math.sin(this.g.yon), c = Math.cos(this.g.yon), f = dy / Math.max(0.35, Math.sin(this.g.egim)); this.g.x -= (dx * c + f * s) * b; this.g.z -= (f * c - dx * s) * b; this.sinirla(); }
  sinirla() { const S = (this.o.kam || {}).sinir; if (S) { this.g.x = Math.max(S[0], Math.min(S[1], this.g.x)); this.g.z = Math.max(S[2], Math.min(S[3], this.g.z)); } }
  git(h) { Object.assign(this.g, h); this.sinirla(); }
  merkez() { this.elle = false; this.g = { ...this.ilk }; }
  kusbakisi() { this.g = { ...this.ilk, egim: 1.48, uzak: this.ilk.uzak * 1.08 }; }
  sars(g) { this.sar = Math.max(this.sar, g); }
  kameraKoy(dt) {
    const a = 1 - Math.exp(-dt * 7), h = this.hd, g = this.g; for (const k of ["x", "z", "uzak", "egim", "yon"]) h[k] += (g[k] - h[k]) * a;
    const y = this.o.yuk ? Math.max(0, this.o.yuk(h.x, h.z)) * 0.7 : 0, ce = Math.cos(h.egim), se = Math.sin(h.egim), px = h.x + Math.sin(h.yon) * ce * h.uzak, pz = h.z + Math.cos(h.yon) * ce * h.uzak; let py = y + 1.4 + se * h.uzak; if (this.o.yuk) py = Math.max(py, this.o.yuk(px, pz) + 1.6);
    this.k.position.set(px, py, pz); this.k.lookAt(h.x, y + 1.4 + (this.o.bak || 0), h.z);
    if (this.sar > 0.01) { const t = performance.now(), s = this.sar * h.uzak * 0.006; this.k.position.x += Math.sin(t * 0.047) * s; this.k.position.y += Math.sin(t * 0.061 + 1) * s; this.sar *= Math.exp(-dt * 5); }
    this.gok.position.copy(this.k.position); this.k.updateMatrixWorld();
  }
  // ekrandaki noktanın yerdeki karşılığı (ışın; engebeli yerde iki adımda oturur)
  yer(cx, cy, kalk = 0) {
    const b = this.cv.getBoundingClientRect(), n = this.nd = this.nd || new T.Raycaster(), v = new T.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2), q = new T.Vector3(); n.setFromCamera(v, this.k); let y = kalk;
    for (let i = 0; i < 5; i++) { DZ.set(GV.set(0, 1, 0), -y); if (!n.ray.intersectPlane(DZ, q)) return null; if (!this.o.yuk) break; y = (y + this.o.yuk(q.x, q.z) + kalk) / 2; } return { x: q.x, z: q.z };
  }
  ekran(x, y, z) { GV.set(x, y, z).project(this.k); return [(GV.x * 0.5 + 0.5) * this.w, (0.5 - GV.y * 0.5) * this.h, GV.z]; }
  // bir kare; dt sahnenin kendi saniyesi (durunca 0), ölçüm gerçek zamanla yapılır
  kare(simdi) {
    if (this.bitti) return; const O = this.olc, g = O.son ? simdi - O.son : 16; O.son = simdi; this.olcu(); this.kameraKoy(Math.min(0.1, g / 1000)); const a = performance.now(); this.r.render(this.s, this.k); const b = performance.now() - a;
    if (g > 0 && g < 1000) { O.n++; O.en.push(g); O.js = (O.js || b) * 0.95 + b * 0.05; if (O.en.length > 600) O.en.shift(); O.top += g; O.say = (O.say || 0) + 1; if (O.top >= 1000) { const f = O.say * 1000 / O.top; O.fps = f; O.top = O.say = 0; O.kotu = f < 24 ? O.kotu + 1 : 0; if (O.kotu >= 5) { O.kotu = 0; this.dusur(); } } }
  }
  // beş saniye boyunca saniyede 24 karenin altında kaldıysa kademe iner; en altta da yetmezse oyuna haber verilir
  dusur() {
    if (this.sabit != null) return;
    if (this.kad > 0) { this.kad--; this.K = KADEME[this.kad]; try { localStorage.setItem("empeira_uc_kademe", this.kad); } catch (e) { /* kayıt kapalı */ } if (!this.K.golge) { this.gunes.castShadow = false; } this.q = 0; if (this.o.kademeIndi) this.o.kademeIndi(this.K); return; }
    if (this.q > 0.7 && this.r.getPixelRatio() > 0.7) { this.K = { ...this.K, oran: 0.7 }; this.q = 0; return; }
    if (!this.dedi && this.o.yavas) { this.dedi = true; this.o.yavas(); }
  }
  rapor() { const L = [...this.olc.en].sort((a, b) => a - b), i = this.r.info; return { kademe: this.kad, fps: Math.round(this.olc.fps || 0), orta: Math.round(L[L.length >> 1] || 0), p95: Math.round(L[Math.floor(L.length * 0.95)] || 0), js: +(this.olc.js || 0).toFixed(2), cagri: i.render.calls, ucgen: i.render.triangles, geo: i.memory.geometries, doku: i.memory.textures }; }
  birak() {
    if (this.bitti) return; this.bitti = true; this.ac.abort(); const G = new Set(); this.s.traverse(n => { if (n.geometry) G.add(n.geometry); for (const m of [].concat(n.material || [], n.customDepthMaterial || [])) { for (const k of Object.values(m)) if (k && k.isTexture) G.add(k); for (const u of Object.values(m.uniforms || {})) if (u.value && u.value.isTexture) G.add(u.value); G.add(m); } if (n.isLight && n.shadow && n.shadow.map) G.add(n.shadow.map); });
    for (const g of G) g.dispose(); this.s.clear(); this.r.dispose(); const e = this.r.getContext().getExtension("WEBGL_lose_context"); if (e) try { e.loseContext(); } catch (x) { /* zaten kopmuş */ } this.cv.remove(); this.par.clear();
  }
}
