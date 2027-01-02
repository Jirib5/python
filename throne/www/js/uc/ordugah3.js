// Ordugâh sahnesi (2.79): çadırların önünde seçilen asker, komutan ya da kurulan ordu durur. Kuralları bilmez; ne gösterileceğini ordugahsayfa.js söyler.
import * as T from "./three.js";
import { Sahne, rasgele, yum, k01 } from "./sahne.js";
import { Yagis } from "./yagis.js";
import { arazi, agac, koru, kopya, gurultu, cadir } from "./zemin.js";
import { Gures, pehParca } from "./pehlivan3.js";
import { Kalip } from "./kalip.js";
import { Efekt } from "./efekt.js";
import { selvi } from "./yapi3.js";
import { otag, sancak, kazan, otTutam } from "./cevre3.js";
import { birlik, buyuk, topCiz, ALT } from "./figur3.js";
const TAU = Math.PI * 2;
export class Ordugah3 {
  constructor(kap, o) {
    this.az = o.az; this.mv = o.mv; this.kis = o.mv === "kis"; this.t = 0; this.don = 0.25; this.donH = 0.25; this.say = 0; this.G = [];
    const S = this.S = new Sahne(kap, { hava: this.kis ? "kis" : o.mv === "bahar" ? "bahar" : "ikindi", kayip: o.kayip, yavas: o.yavas, tut: o.tut, kam: { x: 0, z: 0, uzak: 6.4, egim: 0.13, yon: 0, enaz: 3.2, encok: 60, egimAz: 0.06, egimCok: 0.9, sinir: [0, 0, 0, 0] } });
    S.k.fov = 30; S.k.near = 0.2; S.k.far = 1500; S.k.updateProjectionMatrix(); S.s.fog.near = 30; S.s.fog.far = 330; S.H = { ...S.H, sisY: 30, sisU: 330 };
    this.mK = new T.MeshLambertMaterial({ vertexColors: true }); this.mM = new T.MeshPhongMaterial({ vertexColors: true, specular: "#fff0d0", shininess: 46 }); this.ortak = new Set([this.mK, this.mM]);
    this.zemin(); this.cevre(); this.ef = new Efekt(S, 160); this.ef.m.renderOrder = 8; this.kah = new T.Group(); S.s.add(this.kah);
  }
  yuk(x, z) { const d = Math.max(0, Math.hypot(x, z + 8) - 34) / 120; return yum(d) * (this.gr(x * 0.014 + 3, z * 0.014) * 46 - 3) + Math.min(1, d * 20) * this.gr(x * 0.12, z * 0.12) * 0.5; }
  zemin() {
    const S = this.S, g = this.gr = gurultu(707), R = this.kis ? ["#eef2f4", "#dde5e8", "#cfc6b0"] : this.mv === "guz" ? ["#a89a55", "#8f8446", "#bfa778"] : ["#8fa04a", "#7a8c3c", "#c4ab78"], C2 = new T.Color();
    arazi(S, { en: 620, boy: 620, nx: S.kad ? 210 : 130, nz: S.kad ? 210 : 130, kare: 1.5, yuk: (x, z) => this.yuk(x, z), boya: (x, z, y, C) => { const a = g(x * 0.07, z * 0.07), b = g(x * 0.5 + 9, z * 0.5); C.set(R[0]).lerp(C2.set(R[1]), a * 0.7 + b * 0.3); const r = Math.hypot(x * 0.8, z + 6); C.lerp(C2.set(R[2]), k01(1.25 - r / 22 + (b - 0.5) * 0.7) * 0.85); } });
    this.seki();
  }
  // taş seki ve halı
  seki() {
    const K = new Kalip(), M = new Kalip(), n = 48; K.torna([[1.74, -0.1], [1.72, 0.03], [1.56, 0.031], [1.56, 0.17], [1.5, 0.2], [0, 0.201]], "#d9ccae", { n }); const H = ["#8a1f3c", "#1f5a5c", "#a2263f", "#e2c27a", "#a2263f", "#7a1836", "#e2b04a", "#5a1220"]; K.yuzey((u, v) => { const a = u * TAU, r = 0.02 + v * 1.32; return [Math.sin(a) * r, 0.212, Math.cos(a) * r]; }, 72, 24, (u, v) => { const r = v * 8, k = Math.floor(r), s = Math.sin(u * TAU * (k === 4 || k === 2 ? 16 : 24)); return k < 1 ? (r < 0.5 ? "#a2263f" : "#e2b04a") : (k === 2 || k === 4) && s > 0.55 ? "#e9dcc0" : k === 5 && s > 0.8 ? "#e2b04a" : H[Math.min(7, k)]; }); M.ekle(new T.TorusGeometry(1.345, 0.014, 5, n), ALT, { y: 0.212, rx: Math.PI / 2 });
    this.koyM(this.S.s, K, M);
  }
  koyM(ana, K, M) { const L = []; for (const [k, m] of [[K, this.mK], [M, this.mM]]) if (k && k.p.length) { const x = new T.Mesh(k.bitir(), m); x.castShadow = !!this.S.K.golge; x.receiveShadow = true; ana.add(x); L.push(x); } return L; }
  cevre() {
    const S = this.S, r = rasgele(61), K = new Kalip(), M = new Kalip(); otag(K, 0, -25, 2.1, "#a2263f", "#d9a552"); otag(K, -15, -21, 1.25, "#1f6c67", "#e9dcc0", 0.5); otag(K, 15.5, -22, 1.25, "#35618a", "#e9dcc0", -0.5);
    const C = [[], [], []]; for (let i = 0; i < 90; i++) { const a = -Math.PI * 0.5 + (r() - 0.5) * 3.3, u = 30 + r() * 62, x = Math.cos(a) * u * 1.25, z = -6 + Math.sin(a) * u; if (Math.abs(x) < 7 && z > -34 || z > -14 && Math.abs(x) < 24) continue; C[i % 3].push([x, this.yuk(x, z), z, Math.atan2(-x, -z) + (r() - 0.5) * 0.5, 0.95 + r() * 0.5]); } [["#a2263f", 0], ["#d9cba6", 1], ["#4f7040", 0]].forEach(([c, b], i) => kopya(S, cadir(c, b), C[i], { iki: 1 }));
    for (const [x, z, h, c] of [[-4.6, -12, 6.4, "#a2263f"], [4.4, -12, 6.4, "#1f6c67"], [-9.5, -14, 5.4, "#d9a552"], [9.3, -14, 5.4, "#a2263f"], [-20, -15, 5, "#a2263f"], [20, -16, 5, "#35618a"]]) sancak(K, x, z, h, c, 0.62); kazan(K, -11, -11.5, 0.62); kazan(K, 12, -12.5, 0.62);
    for (const [x, z, d] of [[-7.4, -6.6, 0], [7.6, -7, 0], [-10.6, -6.8, 1]]) topCiz(K, M, d, x, z, 0); for (const [x, z] of [[6.2, -4.4], [-6, -4.2]]) { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; K.cubuk([x + Math.sin(a) * 0.35, 0, z + Math.cos(a) * 0.35], [x - Math.sin(a) * 0.05, 1.5, z - Math.cos(a) * 0.05], 0.022, "#6b4527", { n: 6 }); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; K.cubuk([x + Math.sin(a) * 0.55, 0, z + Math.cos(a) * 0.55], [x + Math.sin(a + 0.4) * 0.12, 1.9, z + Math.cos(a + 0.4) * 0.12], 0.016, "#8a6236", { n: 5 }); } }
    this.koyM(S.s, K, M); this.ates = [[-11, 0.6, -11.5], [12, 0.6, -12.5]];
    const L = { cam: [], yap: [], sel: [] }; for (let i = 0; i < (S.kad ? 620 : 320); i++) { const a = r() * TAU, u = 62 + r() * 190, x = Math.cos(a) * u, z = Math.sin(a) * u; if (z > 20) continue; if (this.gr(x * 0.03 + 8, z * 0.03) < 0.42) continue; L[r() < 0.5 ? "cam" : r() < 0.5 ? "sel" : "yap"].push([x, this.yuk(x, z) - 0.1, z, r() * 6, 1.1 + r() * 0.8, 0.85 + r() * 0.3]); } koru(S, "yap", this.mv, L.yap, false, { koseli: 1, golge: false }); kopya(S, agac("cam", this.kis, false), L.cam, { koseli: 1, golge: false }); if (!this.az && this.mv !== "yaz") this.yag = new Yagis(S, this.mv, 16); kopya(S, selvi(this.kis), L.sel, { golge: false });
    const O = []; for (let i = 0; i < (S.kad ? 900 : 400); i++) { const x = (r() - 0.5) * 60, z = -3 - r() * 40, d = Math.hypot(x * 0.8, z + 6); if (d < 9 || r() > d / 26) continue; O.push([x, this.yuk(x, z), z, r() * 6, 0.35 + r() * 0.45, 0.8 + r() * 0.4]); } kopya(S, otTutam(this.kis), O, { iki: 1, golge: false });
  }
  bosalt() { if (this.gu) { this.gu.birak(); this.gu = null; } for (const m of this.G) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); if (m.material && !this.ortak.has(m.material)) m.material.dispose(); } this.G = []; }
  gorus(o) { const S = this.S; S.o.kam.sinir = [o.x || 0, o.x || 0, o.z || 0, o.z || 0]; S.o.kam.enaz = o.uzak * 0.62; S.o.kam.encok = o.uzak * 1.5; S.git({ x: 0, z: 0, yon: 0, ...o }); S.o.bak = (o.y || 1.4) - 1.4; const r = o.golge || 7; if (S.golge(0, -r * 0.3, r, r)) { const g = S.gunes; g.shadow.bias = -0.0004; g.shadow.normalBias = 0.012 * r / 7; S.r.shadowMap.needsUpdate = true; } }
  // arkada dizili saf: aynı birliğin sade modeli
  saf(F, L) { for (const k of [F.K, F.M]) if (k.p.length) { const m = kopya(this.S, k.bitir(), L, {}); this.G.push(m); } }
  goster(o) {
    const no = JSON.stringify(o); if (no === this.no) return; const ilk = !this.no || this.tur !== o.tur; this.no = no; this.tur = o.tur; this.bosalt(); this.gir = this.az ? 1 : 0; const en = this.S.w / Math.max(1, this.S.h), kay = o.sag || 0;
    if (o.tur === "birlik") {
      const F = birlik(o.u, o.k, o.s, o.z, 1), L = [], at = o.u === "sip", ar = at ? 2.3 : 1.15; if (o.u === "top") topCiz(F.K, F.M, o.s, -1.55, -0.3, 1); this.G.push(...this.koyM(this.kah, F.K, F.M)); const sut = at ? 7 : 13; for (let j = 0; j < 3; j++) for (let i = 0; i < sut; i++) { const x = (i - (sut - 1) / 2) * ar + (j % 2) * ar * 0.5; L.push([x, 0, -4.6 - j * (at ? 3.2 : 1.5), ((i * 7 + j) % 5 - 2) * 0.03, 0.98 + ((i * 3 + j) % 4) * 0.012]); } this.saf(birlik(o.u, o.k, o.s, o.z, 0), L);
      const u = at ? 7.6 : o.u === "top" ? 6.4 : 5; this.gorus({ uzak: u, egim: 0.13, y: at ? 1.3 : 1.08, x: kay * u, golge: 9 }); if (ilk) this.don = this.donH = at ? 0.75 : 0.3;
    } else if (o.tur === "komutan") {
      const F = buyuk(o.look, o.kil || "pasa", o.yl || 1, 1); this.G.push(...this.koyM(this.kah, F.K, F.M)); const L = []; for (const x of [-1, 1]) for (let i = 0; i < 6; i++) L.push([x * (2.5 + i * 0.1), 0, -2.6 - i * 1.5, -x * 1.35, 1]); this.saf(birlik("yen", 3, 1, 1, 0), L); this.gorus({ uzak: 4.9, egim: 0.08, y: 1.16, x: kay * 4.9, golge: 9 }); if (ilk) this.don = this.donH = 0.3;
    } else if (o.tur === "ordu") {
      const blok = (u, n, x0, z0, sut, a) => { const B = o.S[u] || 0; if (!B) return; const k = Math.max(1, Math.min(5, Math.round(o.kad[u] || 1))), say = Math.max(3, Math.min(n, Math.round(B / (u === "top" ? 60 : 180)))), L = []; for (let i = 0; i < say; i++) { const s = Math.floor(i / sut), c = i % sut, v = Math.min(sut, say - s * sut); L.push([x0 + (c - (v - 1) / 2) * a, 0, z0 - s * a * 1.15, ((i * 7) % 5 - 2) * 0.03, 1]); } this.saf(birlik(u, k, o.sil[u], o.zir[u], 0), L); if (u === "top") { const K = new Kalip(), M = new Kalip(); for (let i = 0; i < Math.min(5, Math.ceil(say / 4)); i++) topCiz(K, M, o.sil.top, x0 + (i - 2) * 3.1, z0 + 2.2, 0); this.G.push(...this.koyM(this.S.s, K, M)); } };
      blok("aza", 54, 0, -3.6, 18, 0.95); blok("yen", 60, 0, -7.4, 20, 0.95); blok("top", 20, 0, -14, 10, 1.5); for (const x of [-1, 1]) { const S2 = { ...o.S, sip: (o.S.sip || 0) / 2 }, es = o.S; o.S = S2; blok("sip", 15, x * (4.5 + Math.min(10.1, Math.max(o.S.yen || 0, o.S.aza || 0) / 180 * 0.55)), -4.2, 5, 1.7); o.S = es; }
      const D = [[o.kom, "pasa", o.yrd ? -0.75 : 0], [o.yrd, o.yrd && o.yrd.kil, 0.75]]; for (const [c, kil, x] of D) if (c) { const F = buyuk(c.look, kil, c.yl || 1, 1), g = new T.Group(); g.position.set(x, 0.2, 0); this.S.s.add(g); this.G.push(...this.koyM(g, F.K, F.M)); } const B = o.S, nn = (B.yen || 0) + (B.sip || 0) + (B.aza || 0), u = Math.min(1, nn / 9000) * 10 + 11 + (B.sip ? 2 : 0); this.gorus({ uzak: u, egim: 0.24, y: 0.9, x: kay * u, z: -3.4, golge: 36 });
    } else if (o.tur === "gures") {
      // çayırda er meydanı: halka olmuş seyirci, davul ve zurna, ortada iki pehlivan
      this.gu = new Gures(this.S, this.mM, o.a, o.b); this.gu.ana.position.set(0, 0.212, 0); const r = rasgele(9), L = [[], [], [], []], T2 = ["aza", "yen", "aza", "sey"]; for (let j = 0; j < 3; j++) for (let i = 0; i < 26 + j * 5; i++) { const a = Math.PI * (0.53 + i / (25 + j * 5) * 0.94) , R2 = 4.4 + j * 1.05; L[Math.floor(r() * 3)].push([Math.sin(a) * R2 * 1.25, 0, Math.cos(a) * R2 - 0.6, a + Math.PI + (r() - 0.5) * 0.3, 0.96 + r() * 0.08]); }
      this.saf(birlik("aza", 1, 1, 0, 0), L[0]); this.saf(birlik("yen", 2, 1, 0, 0), L[1]); this.saf(birlik("aza", 3, 1, 0, 0), L[2]); const K = new Kalip(), M = new Kalip(); for (const x of [-1, 1]) { K.boru(0.3, 0.3, 0.34, "#a2263f", { x: x * 2.9, y: 0.95, z: -2.6, rx: Math.PI / 2, n: 20 }); K.boru(0.285, 0.285, 0.36, "#f3ecdb", { x: x * 2.9, y: 0.95, z: -2.6, rx: Math.PI / 2, n: 20 }); for (let i = 0; i < 3; i++) K.cubuk([x * 2.9 + (i - 1) * 0.28, 0, -2.6 + (i === 1 ? -0.3 : 0.15)], [x * 2.9, 0.75, -2.6], 0.025, "#6b4527", { n: 6 }); } M.torna([[0.001, 0], [0.12, 0], [0.24, 0.12], [0.26, 0.26], [0.2, 0.36], [0.215, 0.38]], "#b87333", { x: 2.05, y: 0, z: 0.7, n: 20 }); this.G.push(...this.koyM(this.S.s, K, M)); const u = Math.max(4.7, 5.4 / Math.max(1, en * 0.62)); this.gorus({ uzak: u, egim: 0.13, y: 1.12, x: kay * u, golge: 7 });
    } else if (o.tur === "sifa") {
      const F = buyuk({ robe: "#2f6a6a", beard: "#d8d4cc", beardLen: 1, fur: "#e8e0cc" }, "hekim", 2, 1); this.G.push(...this.koyM(this.kah, F.K, F.M)); const K = new Kalip(), M = new Kalip(), n = Math.min(12, Math.ceil(o.n / 250)); for (let i = 0; i < 12; i++) { const x = (i % 6 - 2.5) * 1.75, z = -3.6 - Math.floor(i / 6) * 2.9; K.kutu(0.86, 0.26, 2, "#8a6236", { x, y: 0.2, z }); K.kutu(0.8, 0.14, 1.92, "#f3ecdb", { x, y: 0.39, z }); K.kutu(0.6, 0.13, 0.3, "#fffaf0", { x, y: 0.5, z: z - 0.76 }); if (i < n) { K.kure(0.11, "#d09a70", { x, y: 0.6, z: z - 0.72, n: 12, m: 9 }); K.ekle(new T.TorusGeometry(0.1, 0.03, 6, 14), "#f6f2e8", { x, y: 0.63, z: z - 0.76, rx: 0.5 }); K.kure(0.5, ["#a2263f", "#35618a", "#4f7040", "#b8862e"][i % 4], { x, y: 0.43, z: z + 0.16, sx: 0.66, sy: 0.38, sz: 1.35, n: 16, m: 10 }); } }
      for (const x of [-1, 1]) for (let i = 0; i < 2; i++) { K.cubuk([x * 5.9, 0, -2.2 - i * 6], [x * 5.9, 3, -2.2 - i * 6], 0.06, "#6b4527", { n: 8 }); M.kure(0.1, ALT, { x: x * 5.9, y: 3.05, z: -2.2 - i * 6, n: 10, m: 7 }); } K.yuzey((u, v) => [(u - 0.5) * 11.8, 3 - Math.sin(u * Math.PI) * 0.3 + Math.sin(v * Math.PI) * 0.5, -2.2 - v * 6], 16, 8, (u) => Math.floor(u * 16) % 2 ? "#f3ecdb" : "#1f6c67"); this.G.push(...this.koyM(this.S.s, K, M)); this.gorus({ uzak: 8.6, egim: 0.17, y: 1.1, x: kay * 8.6, golge: 12 }); if (ilk) this.don = this.donH = 0.3;
    }
  }
  cevir(dx) { if (this.gu) { this.gu.el = (this.gu.el || 0) + dx * 0.011; return; } this.donH += dx * 0.011; this.elle = this.t + 6; }
  ciz(dt, an) {
    const S = this.S; this.t += this.az ? 0 : dt; const t = this.t; this.ef.U.uT.value = t; if (!this.az && t > (this.elle || 0) && this.tur !== "ordu") this.donH += (0.3 + Math.sin(t * 0.22) * 0.5 - this.donH) * Math.min(1, dt * 0.4); this.don += (this.donH - this.don) * (this.az ? 1 : 1 - Math.exp(-dt * 9)); this.gir = Math.min(1, this.gir + dt * 2.6); const g = yum(this.gir);
    if (this.gu) this.gu.ciz(dt, this.az); this.kah.position.y = 0.212 + (1 - g) * 0.18; this.kah.rotation.y = this.don + (1 - g) * 1.3; const s = 0.94 + g * 0.06; this.kah.scale.set(s, s * (1 + (this.az ? 0 : Math.sin(t * 1.7) * 0.0025)), s);
    if (!this.az && t > this.say) { this.say = t + 0.16; const q = this.ates[Math.floor(Math.random() * 2)]; this.ef.at(t, q[0], q[1] + 0.6, q[2], { renk: "#d8d0c4", a: 0.32, boy: 0.6, sure: 3.6, hx: 0.5, hy: 1.3, hz: -0.2, buyu: 2.4 }); }
    if (this.yag) this.yag.kare(t); S.kare(an); S.r.shadowMap.needsUpdate = true;
  }
  // kartların küçük resmi: aynı motorla köşeye çizilir, kopyalanır
  resim(o) {
    const S = this.S, R = S.r, f = Math.min(1, S.cv.width / 200, S.cv.height / 220), en = Math.round(200 * f), boy = Math.round(220 * f); if (f < 0.2) return null; if (!this.rs) { const s = this.rs = new T.Scene(); s.add(new T.HemisphereLight("#fff4dc", "#8a7250", 2.2)); const g = new T.DirectionalLight("#ffe2b0", 3); g.position.set(-3, 4, 5); s.add(g); this.rk = new T.PerspectiveCamera(22, en / boy, 0.1, 60); }
    const F = o.hazir ? o.hazir() : o.peh ? this.pehF(o.peh) : o.look ? buyuk(o.look, o.kil || "pasa", o.yl || 1, 1) : birlik(o.u, o.k, o.s || 0, o.z || 0, 1), G = new T.Group(), M = []; for (const [k, m] of [[F.K, this.mK], [F.M, this.mM]]) if (k.p.length) { const x = new T.Mesh(k.bitir(), m); G.add(x); M.push(x); } this.rs.add(G); const c = this.rk; if (o.look || o.peh || o.hazir) { G.rotation.y = 0.32; c.position.set(0, 1.64, 2.35); c.lookAt(0, 1.6, 0); } else if (o.u === "sip") { G.rotation.y = 0.75; c.position.set(0, 1.7, 7.6); c.lookAt(0, 1.5, 0); } else { G.rotation.y = 0.35; c.position.set(0, 1.45, 3.5); c.lookAt(0, 1.38, 0); }
    const p = R.getPixelRatio(); R.setViewport(0, 0, en / p, boy / p); R.setScissor(0, 0, en / p, boy / p); R.setScissorTest(true); const ot = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setClearColor(o.zemin || "#3b1420", 1); R.clear(); R.render(this.rs, c); const k = document.createElement("canvas"); k.width = en; k.height = boy; k.getContext("2d").drawImage(S.cv, 0, S.cv.height - boy, en, boy, 0, 0, en, boy); R.setScissorTest(false); R.setViewport(0, 0, S.w, S.h); R.shadowMap.autoUpdate = ot; this.rs.remove(G); M.forEach(m => m.geometry.dispose()); return k;
  }
  pehF(a) { const K = new Kalip(), L = pehParca(a, 1); for (const [ad, [k]] of Object.entries(L)) if (/govde|kol/.test(ad)) { const t = K.p.length / 3; for (const x of ['p', 'n', 'c', 'b']) for (const v of k[x]) K[x].push(v); for (const v of k.i) K.i.push(v + t); } return { K, M: new Kalip() }; }
  rapor() { return this.S.rapor(); }
  kapat() { this.bosalt(); this.S.s.traverse(m => { if (m.isInstancedMesh) m.dispose(); }); this.mK.dispose(); this.mM.dispose(); this.S.birak(); }
}
