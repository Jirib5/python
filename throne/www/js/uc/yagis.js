// Mevsimin havada uçanı (2.83): kışın kar, güzün yaprak, baharda çiçek. Tek çizim çağrısı; kutu kamerayla birlikte gezer.
import * as T from "./three.js";
const TUR = { kis: { c: ["#ffffff", "#eaf2f8"], n: 420, in: 1.5, sav: 0.5, boy: 0.05, tur: 0 }, guz: { c: ["#c9782a", "#d9a03a"], n: 90, in: 1.1, sav: 1.5, boy: 0.11, tur: 1 }, bahar: { c: ["#f6c9d6", "#e48fb4"], n: 110, in: 0.7, sav: 1.1, boy: 0.07, tur: 1 }, gul: { c: ["#d4364e", "#f2b84a"], n: 260, in: 1.2, sav: 0.8, boy: 0.08, tur: 1 } };
const V = `attribute vec3 iS; attribute float iK; uniform float uT, uB, uIn, uSav, uBoy, uTur; uniform vec3 uM; varying vec2 vU; varying float vK, vA;
void main(){ vU = position.xy; vK = iK; float h = 0.7 + iK * 0.6; vec3 p = iS * uB; p.y -= uT * uIn * h; p.x += sin(uT * 0.9 * h + iK * 40.0) * uSav * 0.5 + uT * 0.35; p.z += cos(uT * 0.7 + iK * 31.0) * uSav * 0.3;
  p = mod(p - uM, vec3(uB)) + uM - 0.5 * uB; vec4 m = viewMatrix * vec4(p, 1.0); vec2 q = position.xy; float a = uT * (1.0 + iK * 2.0) + iK * 20.0; if (uTur > 0.5) { q = vec2(q.x * cos(a) - q.y * sin(a), (q.x * sin(a) + q.y * cos(a)) * (0.35 + 0.65 * abs(sin(a * 0.7)))); }
  float d = -m.z; vA = smoothstep(0.03, 0.12, d / uB) * smoothstep(1.3, 0.8, d / uB); m.xy += q * uBoy * uB * 0.055 * (0.7 + iK * 0.6); gl_Position = projectionMatrix * m; }`;
const F = `uniform vec3 uA, uC; uniform float uTur; varying vec2 vU; varying float vK, vA; void main(){ float r = uTur > 0.5 ? length(vec2(vU.x, vU.y * (1.5 + abs(vU.x)))) : length(vU), a = smoothstep(1.0, uTur > 0.5 ? 0.86 : 0.25, r); if (a * vA < 0.02) discard; vec3 c = mix(uA, uC, fract(vK * 7.3)) * (uTur > 0.5 ? 0.82 + 0.3 * vU.x : 1.0); gl_FragColor = vec4(c, a * vA * 0.95); #include <colorspace_fragment>
}`;
export class Yagis {
  // tur: kis | guz | bahar | gul · kutu: kapladığı en; verilmezse kameranın uzaklığından bulunur
  constructor(S, tur, kutu) {
    const o = TUR[tur]; this.S = S; this.kutu = kutu; const n = S.kad ? o.n : Math.round(o.n / 2), G = this.G = new T.InstancedBufferGeometry(), P = new Float32Array(n * 3), K = new Float32Array(n); G.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); G.setIndex([0, 1, 2, 0, 2, 3]);
    for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) P[i * 3 + j] = Math.random(); K[i] = Math.random(); } G.setAttribute("iS", new T.InstancedBufferAttribute(P, 3)); G.setAttribute("iK", new T.InstancedBufferAttribute(K, 1)); G.instanceCount = n;
    this.U = { uT: { value: 0 }, uB: { value: kutu || 40 }, uIn: { value: 1 }, uSav: { value: 1 }, uBoy: { value: o.boy }, uTur: { value: o.tur }, uM: { value: new T.Vector3() }, uA: { value: new T.Color(o.c[0]) }, uC: { value: new T.Color(o.c[1]) } }; this.o = o;
    this.mat = new T.ShaderMaterial({ vertexShader: V, fragmentShader: F.replace("#include <colorspace_fragment>", "\n#include <colorspace_fragment>"), uniforms: this.U, transparent: true, depthWrite: false }); this.m = new T.Mesh(G, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 7; S.s.add(this.m);
  }
  kare(t) { const U = this.U, k = this.S.k, B = this.kutu || Math.max(18, this.S.g.uzak * 1.15), y = U.uM.value; U.uB.value = B; U.uT.value = t; U.uIn.value = this.o.in * B / 26; U.uSav.value = this.o.sav * B / 26; k.getWorldDirection(y); y.multiplyScalar(B * 0.5).add(k.position); }
  birak() { this.S.s.remove(this.m); this.G.dispose(); this.mat.dispose(); }
}
