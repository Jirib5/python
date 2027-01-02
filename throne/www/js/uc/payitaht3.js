// Payitaht sahnesi: yükseltilen şehir. Kayıttaki listeyi çizer, kuralları bilmez; ne kurulacağını payitaht.js, ekranı payitahtsayfa.js söyler.
import * as T from "./three.js";
import { Sahne, rasgele, k01, yum } from "./sahne.js";
import { arazi, agac, koru, kopya, su, gurultu, Kareler } from "./zemin.js";
import { Kalip } from "./kalip.js";
import { Insaat } from "./insaat.js";
import { Yagis } from "./yagis.js";
import { Efekt } from "./efekt.js";
import { Kisiler, selvi, yolYap } from "./yapi3.js";
import { kadirga } from "./cevre3.js";
import { Sis } from "./sis3.js";
import { PAY3, ESER3, surKur, kapiKanat, kilik, tekne } from "./payyapi.js";
export const KB = 10, GX = 99, GZ = 84, KX = 5;   // kare boyu, surların yarı eni ve boyu, kapının yeri
const TAU = Math.PI * 2, EN = 18, BOY = 15, X0 = -90, Z0 = -75, KIYI = -116, DERE = 138;
const ESYER = { kemer: [-108, 0, -34, 0], kopru: [DERE, 0, 34, 0], liman: [38, 0, KIYI, 0], kule: [-44, -1.2, KIYI - 54, 0] };
const KAF = ["#a33b2c", "#35618a", "#4f7040", "#b8862e", "#6a4a7a", "#8a5a3a", "#2f6a6a"];
export const merkez = (b, w, d) => [X0 + (b.x + w / 2) * KB, Z0 + (b.z + d / 2) * KB];

export class Payitaht3 {
  // o: { az, mv: bahar|yaz|guz|kis, tut, kayip, yavas }
  constructor(kap, o) {
    this.az = o.az; this.mv = o.mv; this.kis = o.mv === "kis"; this.t = 0; this.B = new Map(); this.E = new Map(); this.sayac = 0;
    const S = this.S = new Sahne(kap, { hava: this.kis ? "kis" : o.mv === "guz" ? "ikindi" : o.mv === "bahar" ? "bahar" : "gun", kayip: o.kayip, yavas: o.yavas, tut: o.tut, kam: { x: 2, z: -8, uzak: 190, egim: 0.72, yon: 0.42, enaz: 42, encok: 330, egimAz: 0.4, egimCok: 1.3, sinir: [-150, 170, -170, 110] }, boyut: (w, h) => ({ uzak: w / h > 1.5 ? 204 : 240 }) });
    S.k.fov = 32; S.k.near = 3; S.k.far = 2200; S.k.updateProjectionMatrix(); S.s.fog.near = 330; S.s.fog.far = 950; S.H = { ...S.H, sisY: 420, sisU: 1150 }; this.zemin(); this.cevre(); this.ef = new Efekt(S, 260); this.ef.m.renderOrder = 8; if (!this.az && this.mv !== "yaz") this.yag = new Yagis(S, this.mv);
    this.kar = new Kareler(S, EN, BOY, KB, X0, Z0, () => 0.16); this.kar.m.visible = false; if (S.golge(0, -6, 250, 200)) { const g = S.gunes; g.position.copy(S.gyon).multiplyScalar(300); g.shadow.camera.far = 640; g.shadow.camera.updateProjectionMatrix(); g.shadow.bias = -0.002; g.shadow.normalBias = 0.6; }
    this.halka = this.cember(); this.semtler = null;
  }
  yuk(x, z) { const g = this.gr, q = Math.max((Math.abs(x) - 112) / 190, (z - 100) / 170, 0), d = Math.abs(x - DERE) - 9; let y = yum(q) * (g(x * 0.011 + 5, z * 0.011) * 42 - 4) + (q > 0 ? g(x * 0.05, z * 0.05) * 3 * k01(q * 5) : 0); if (z < KIYI + 12) y = y * yum((z - KIYI) / 12) - 5 * yum((KIYI + 1 - z) / 9); if (d < 9) y = Math.min(y, y * yum(d / 9) - 4.4 * (1 - yum((d + 4) / 8))); return y; }
  zemin() {
    const S = this.S; this.gr = gurultu(3100); const g = this.gr, R = this.kis ? ["#eef2f4", "#dfe7ea", "#d8dcd8", "#c9c2b0"] : this.mv === "guz" ? ["#a59a56", "#8f8a4a", "#b89c58", "#bfab7c"] : this.mv === "bahar" ? ["#8aa44c", "#769442", "#a3b05c", "#c6b47e"] : ["#94a24e", "#82943f", "#aaac5a", "#c9b27a"], C2 = new T.Color();
    arazi(S, { en: 1300, boy: 1100, nx: S.kad ? 230 : 150, nz: S.kad ? 196 : 130, kare: 9, yuk: (x, z) => this.yuk(x, z), boya: (x, z, y, C) => { const a = g(x * 0.024, z * 0.024), b = g(x * 0.11 + 7, z * 0.11); C.set(R[0]).lerp(C2.set(R[1]), a).lerp(C2.set(R[2]), b * 0.5); if (Math.abs(x) < GX && Math.abs(z) < GZ) C.lerp(C2.set(R[3]), 0.22 + 0.5 * k01(g(x * 0.05 + 3, z * 0.05 + 9) * 1.7 - 0.5)); if (z < KIYI + 9 || Math.abs(x - DERE) < 14) C.lerp(C2.set(this.kis ? "#cfc8b8" : "#c2a878"), 0.85); if (y > 14) C.lerp(C2.set(this.kis ? "#f4f7f8" : "#76863c"), k01((y - 14) / 24) * 0.6); } });
    // yollar: kapıdan saraya cadde, kapıdan dışarı yol, köprüye sapan yol
    const K = new Kalip(), r = rasgele(8), T1 = this.kis ? ["#d9d3c4", "#cfc8b6", "#e3ddd0"] : ["#c9b88e", "#bba97e", "#d4c49c"]; for (let z = -24; z < GZ + 4; z += 2) for (let i = 0; i < 4; i++) K.kutu(2 + r() * 0.1, 0.16, 1.9, T1[Math.floor(r() * 3)], { x: KX - 3.1 + i * 2.08, y: 0.1, z: z + (i % 2) * 0.9 }); for (const q of [-1, 1]) K.kutu(0.5, 0.34, GZ + 26, "#efe3c4", { x: KX + q * 4.4, y: 0.14, z: (GZ - 24) / 2 });
    const yolCiz = P => { for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 4), yn = Math.atan2(bx - ax, bz - az); for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u; K.kutu(6.4, 1.2, L / n + 1, T1[j % 3], { x, y: this.yuk(x, z) - 0.42, z, ry: yn }); } } }; yolCiz([[KX, GZ + 3], [KX + 2, 112], [-8, 150], [4, 200], [-20, 260]]); yolCiz([[KX + 2, 112], [70, 104], [108, 66], [110, 34], [DERE - 26, 34]]); yolCiz([[DERE + 26, 34], [200, 40], [270, 20]]); yolCiz([[38, -GZ - 3], [38, KIYI + 8]]);
    const m = new T.Mesh(K.bitir(), new T.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; S.s.add(m);
    this.SU = [su(S, { z: KIYI - 290, en: 1400, boy: 584, y: -1.5, nx: 70, nz: 60, dalga: 0.18, derin: "#23798c", sig: "#5fb0ac", olc: 0.3, kiyi: (x, z) => 1 - (KIYI - z) / 14 }), su(S, { x: DERE, z: 190, en: 22, boy: 620, y: -1.7, nx: 14, nz: 90, dalga: 0.05, derin: "#2f6a6c", sig: "#5d9a90", kiyi: x => (Math.abs(x - DERE) - 6) / 6, akis: [0, 0.8] })];
  }
  cevre() {
    const S = this.S, r = rasgele(77), L = { yap: [], cam: [], kavak: [], sel: [] }, bos = (x, z) => !(Math.abs(x) < GX + 10 && Math.abs(z) < GZ + 10) && z > KIYI + 14 && Math.abs(x - DERE) > 15 && !(Math.abs(x) < 20 && z > 80) && !(x < -92 && Math.abs(z + 34) < 9) && !(x > 30 && x < 132 && z > 20 && z < 124 && Math.abs(x + z - 170) < 22) && !(x > DERE && Math.abs(z - 34) < 12);
    for (let i = 0; i < (S.kad ? 1900 : 1000); i++) { const a = r() * TAU, u = 110 + Math.pow(r(), 1.5) * 300, x = Math.cos(a) * u * 1.15, z = Math.sin(a) * u; if (!bos(x, z)) continue; const k = this.gr(x * 0.02 + 30, z * 0.02); if (k < 0.42) continue; L[k > 0.6 ? "cam" : r() < 0.3 ? "kavak" : r() < 0.25 ? "sel" : r() < 0.45 ? "yap" : "cam"].push([x, this.yuk(x, z) - 0.2, z, r() * 6, 1.3 + r() * 0.9, 0.86 + r() * 0.24]); }
    for (const t of ["yap", "kavak"]) if (L[t].length) koru(S, t, this.mv, L[t], S.kad > 1); if (L.cam.length) kopya(S, agac("cam", this.kis, S.kad > 1), L.cam, { koseli: 1 }); if (L.sel.length) kopya(S, selvi(this.kis), L.sel);
    const M = () => new T.MeshLambertMaterial({ vertexColors: true }); this.TEK = []; for (const [x, z, b, yn, tur] of [[-120, -210, 1.5, 0.2, 1], [60, -186, 1.1, -0.3, 0], [150, -240, 1.9, 2.9, 1], [-20, -250, 1.3, 0.1, 0], [110, -150, 0.9, 3, 0]]) { const m = new T.Mesh(tur ? kadirga(b) : tekne(new Kalip(), 0, 0, 0, b, 1, true).bitir(), M()); m.position.set(x, -1.2, z); m.rotation.y = yn; S.s.add(m); this.TEK.push([m, yn, x]); }
  }
  cember() { const K = new Kalip(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, b = (i + 1) / 40 * TAU; K.yuzey((u, v) => { const q = a + (b - a) * u, R = 1 + v * 0.1; return [Math.cos(q) * R, 0, Math.sin(q) * R]; }, 1, 1, "#ffd76a"); } const m = new T.Mesh(K.bitir(), new T.MeshBasicMaterial({ color: "#ffd25a", transparent: true, opacity: 0.9, depthWrite: false, side: T.DoubleSide })); m.visible = false; m.renderOrder = 4; this.S.s.add(m); return m; }
  // ---- kayıttaki şehir: yalnız değişen yapı yeniden kurulur. L: [{id,t,w,d,x,z,r,sv,p}] p: süren işin oranı ya da null
  kur(L, o = {}) {
    const S = this.S, var_ = new Set(); let d = false; for (const b of L) { var_.add(b.id); const no = [b.t, b.x, b.z, b.r, b.sv, b.p == null ? "" : Math.round(b.p * 8), b.hasar || ""].join(), e = this.B.get(b.id); if (e && e.no === no) continue; d = true; const ilk = !e; if (e) this.sok(e); const y = b.t === "sur" ? this.surYap(b) : this.yapiYap(b); y.no = no; y.ilk = ilk; this.B.set(b.id, y); } for (const [id, e] of this.B) if (!var_.has(id)) { this.sok(e); this.B.delete(id); d = true; }
    for (const k in ESER3) { const e = (o.es || {})[k], p = e ? k01((e.a + (e.p || 0)) / 4) : 0, no = e && (e.a || e.p != null) ? `${e.a},${e.p == null ? "" : Math.round(e.p * 4)}` : "", v = this.E.get(k); if ((v ? v.no : "") === no) continue; d = true; if (v) this.sok(v); if (!no) { this.E.delete(k); continue; } const Y = new Insaat(Math.max(0.03, p), { bit: e.a >= 4, kis: this.kis, kaba: true, td: 21 }), h = ESER3[k](Y), q = ESYER[k], g = Y.koy(S); g.position.set(q[0], q[1], q[2]); g.rotation.y = q[3]; this.E.set(k, { no, g, Y, x: q[0], z: q[2], h, is: e.p != null }); }
    if (o.semt) this.semtKur(o.semt); if (o.kapi != null) this.kapiK = o.kapi ? 1 : 0; if (d || (o.semt && Object.keys(o.semt).length !== this.semtSay)) { this.semtSay = Object.keys(o.semt || {}).length; this.otKur(L, o.semt || {}); } if (d) { this.halkKur(); S.r.shadowMap.needsUpdate = true; } return d;
  }
  sok(e) { e.g.at(); (e.ek || []).forEach(m => { this.S.s.remove(m); m.geometry.dispose(); m.material.dispose(); }); }
  yapiYap(b, hayal) {
    const S = this.S, [W, D] = [b.w * KB, b.d * KB], don = b.r % 4, ters = don % 2, W0 = ters ? D : W, D0 = ters ? W : D, [x, z] = merkez(b, b.w, b.d), is = b.p != null, yeni = is && !b.sv, sus = !["saray", "ev", "carsi", "kereste", "tasocagi", "demirhane", "ciftlik", "ambar", "kisla", "talimhane", "cami", "medrese", "sifahane", "ahir"].includes(b.t);
    const Y = new Insaat(yeni ? Math.max(0.06, b.p * 0.95) : 1, { bit: !yeni, kis: this.kis, kaba: true, td: b.id * 7 + 3 }), iw = sus ? W0 : W0 - 1.6, id = sus ? D0 : D0 - 1.6, h = PAY3[b.t](Y, iw, id, { sv: Math.max(1, b.sv), mv: this.mv, td: b.id + 2 }) || 10;
    if (!sus) Y.parca(0, 0, 0, 0, K => { K.kutu(W0 - 0.8, 0.14, D0 - 0.8, this.kis ? "#dcdcd4" : b.t === "ciftlik" ? "#a59a58" : "#c8b68c", { y: 0.03 }); });
    if (is && b.sv) this.iskele(Y, iw, id, Math.min(h * 0.62, 15), b.p); const g = Y.koy(S), u = b.sv >= 7 ? (b.sv - 7) / 3 : ((b.sv - 1) % 3) / 2, olc = sus ? 1 : 0.9 + u * 0.08; g.position.set(x, 0.05, z); g.rotation.y = don * Math.PI / 2; g.scale.set(Math.min(1, olc + 0.02), olc + u * 0.06, Math.min(1, olc + 0.02)); void hayal;
    return { g, Y, x, z, w: W, d: D, h: h * olc, is, t: b.t, sus, sv: b.sv, yn: g.rotation.y };
  }
  // yükseltme sürerken eski yapı durur, çevresinde iskele yükselir
  iskele(Y, W, D, h, p) { const s = Y.ara, b = Y.bit, P = Y.p; Y.bit = false; Y.p = 0.35 + p * 0.5; const w = W * 0.4, d = D * 0.34; Y.iskele([-w, d], [w, d], h, 0.05, 0.8); Y.iskele([w, d], [w, -d], h, 0.05, 0.8); Y.iskele([-w, -d], [-w, d], h, 0.05, 0.8); Y.bit = b; Y.p = P; void s; Y.parca(0, 0, D / 2 - 1.8, 0, K => { for (let i = 0; i < 8; i++) K.kutu(1.5, 0.8, 1, ["#d8c49a", "#cdb88c", "#e0cfa8"][i % 3], { x: -W * 0.3 + (i % 4) * 1.7, y: 0.5 + (i > 3 ? 0.85 : 0) }); for (let i = 0; i < 5; i++) K.cubuk([W * 0.1, 0.3 + (i > 2 ? 0.4 : 0), -0.6 + (i % 3) * 0.5], [W * 0.1 + 6, 0.3 + (i > 2 ? 0.4 : 0), -0.6 + (i % 3) * 0.5], 0.22, "#a5612c", { n: 6 }); }); }
  surYap(b) {
    const S = this.S, Y = new Insaat(1, { bit: true, kis: this.kis, kaba: true, td: 5 }), h = surKur(Y, Math.max(1, b.sv), GX, GZ, KX); if (b.p != null) { Y.bit = false; Y.p = 0.35 + b.p * 0.5; Y.iskele([-60, GZ], [-30, GZ], h, 0.05, 0.8); Y.iskele([40, GZ], [72, GZ], h, 0.05, 0.8); Y.bit = true; Y.p = 2; } if (b.hasar) { const r = rasgele(5 + b.hasar); for (let i = 0; i < b.hasar * 3; i++) { const q = i % 3, x = q ? (q === 1 ? -GX : GX) : -80 + r() * 160, z = q ? -70 + r() * 140 : GZ; if (!q && Math.abs(x - KX) < 18) continue; Y.parca(x, 0, z, 0, K => { for (let j = 0; j < 9; j++) K.kutu(1.4 + r(), 0.9 + r() * 0.6, 1.2, ["#c6b083", "#a8946c", "#d8c49a"][j % 3], { x: (r() - 0.5) * 8, y: 0.5 + (j > 5 ? 0.8 : 0), z: 2.6 + r() * 3, ry: r() * 3, rz: r() * 0.6 }); K.kutu(5, 3.6, 0.3, "#3a2c22", { y: h - 2.2, z: 1.5 }); K.kutu(0.3, 3.6, 5, "#3a2c22", { y: h - 2.2, x: 1.5 }); }); } } const g = Y.koy(S), ek = []; for (const q of [0, 1]) { const m = new T.Mesh(kapiKanat(new Kalip()).bitir(), new T.MeshLambertMaterial({ vertexColors: true })); m.position.set(KX + (q ? 2.8 : -2.8), 0, GZ + 0.6); m.castShadow = !!S.K.golge; S.s.add(m); ek.push(m); } this.kanat = ek; this.kapiA = null;
    return { g, ek, Y, x: KX, z: GZ, w: 22, d: 8, h: h + 8, is: b.p != null, t: "sur", sv: b.sv, sur: 1 };
  }
  semtKur(ac) {
    const S = this.S; if (!this.semtler) { const L = [], A = []; this.semtler = true; const r = rasgele(31); for (let n = 0; n < 9; n++) { const x = X0 + (n % 3 * 6 + 3) * KB, z = Z0 + (Math.floor(n / 3) * 5 + 2.5) * KB; L.push([n, x, z, 62, 52]); if (ac[n]) continue; for (let i = 0; i < 16; i++) { const q = [x + (r() - 0.5) * 52, 0, z + (r() - 0.5) * 42, r() * 6, 1.3 + r() * 0.7, 0.8 + r() * 0.2]; q.n = n; A.push(q); } } this.sis = new Sis(S, L, { ton: this.kis ? [238, 242, 246] : [248, 240, 222] }); this.ag = A; this.agM = koru(S, "yap", this.mv, A, false); }
    const k = Object.keys(ac).filter(n => ac[n]).map(Number), s = k.join(); if (s === this.semtNo) return; this.semtNo = s; this.sis.acik(new Set(k)); const X = new T.Matrix4(); for (const m of this.agM) { m.L.forEach((q, i) => { if (ac[q.n]) m.setMatrixAt(i, X.makeScale(0, 0, 0)); }); m.instanceMatrix.needsUpdate = true; }
  }
  semtYer(n) { return [X0 + (n % 3 * 6 + 3) * KB, 9, Z0 + (Math.floor(n / 3) * 5 + 2.5) * KB]; }
  // halk: caddede yürüyenler, kapı nöbetçileri, iş yerinde ustalar
  halkKur() {
    if (this.kisi) this.kisi.at(); const S = this.S, r = rasgele(44), c = () => KAF[Math.floor(r() * 7)], L = [], BB = 1.5; S.yuk3 = (x, z) => this.yuk(x, z) + 0.15; const yurut = (P, n, m = "isci") => { const Y = yolYap(P); for (let i = 0; i < n; i++) L.push({ m, yol: Y, v: 2.2 + r() * 1.2, f: r() * 2, r: c(), b: BB }); };
    const n = [5, 9, 14][S.kad]; for (const q of [-2.4, -0.8, 0.8, 2.4]) yurut([[KX + q, GZ + 30], [KX + q, 40], [KX + q * 1.1, 0], [KX + q, -24]], Math.ceil(n / 2), q > 2 ? "usta" : "isci"); for (const q of [-1, 1]) L.push({ m: "yen", x: KX + q * 5, y: 0.1, z: GZ + 5.4, yn: 0, r: "#a82b28", f: r(), b: BB });
    for (const e of this.B.values()) { if (e.sur || e.sus) continue; if (e.is) { const Q = e.Y.yer, a = Math.min(Q.length, 5), co = Math.cos(e.yn), si = Math.sin(e.yn); for (let i = 0; i < a; i++) { const q = Q[Math.floor(i * Q.length / a)]; L.push({ m: "isci", x: e.x + (q[0] * co + q[2] * si) * 0.94, y: q[1] * 0.94, z: e.z + (-q[0] * si + q[2] * co) * 0.94, yn: r() * 6, vur: 0.9, r: c(), f: r(), b: 1.35 }); } } const g = e.w / 2 - 0.2, h = e.d / 2 - 0.2; if (r() < 0.75) yurut([[e.x - g, e.z + h], [e.x + g, e.z + h], [e.x + g, e.z - h]], e.t === "ev" ? 1 : 2, e.t === "kisla" ? "yen" : "isci"); }
    if (this.E.size) for (const k of ["liman", "kopru"]) { const e = this.E.get(k); if (e && !e.is && e.Y.bit) for (let i = 0; i < 4; i++) k === "liman" ? L.push({ m: "isci", x: e.x - 14 + i * 9, y: 1.1, z: e.z - 3, yn: r() * 6, r: c(), f: r(), b: BB }) : 0; }
    this.kisi = new Kisiler(S, L);
  }
  // boş karelerdeki ot, çalı ve taşlar; üstüne yapı gelince kalkar
  otKur(L, ac) {
    const S = this.S; if (!this.ot) { const r = rasgele(515), K = new Kalip(), K2 = new Kalip(), y = this.kis ? ["#dfe7e8", "#b9b49c"] : this.mv === "guz" ? ["#a8913f", "#b9762e"] : ["#8a9a48", "#a3b05a"]; for (let i = 0; i < 9; i++) { const a = i * 0.8, e = 0.5 + (i % 3) * 0.3; K.yuzey((u, v) => [Math.sin(a) * e * (0.4 + v) + (u - 0.5) * 0.24 * (1 - v), v * (1 + (i % 3) * 0.3), Math.cos(a) * e * (0.4 + v)], 1, 2, (u, v) => y[v > 0.5 ? 1 : 0]); } K2.ekle(new T.IcosahedronGeometry(0.9, 1), y[0], { y: 0.55, sy: 0.75 }); K2.ekle(new T.IcosahedronGeometry(0.6, 1), y[1], { x: 0.8, y: 0.4, z: 0.2, sy: 0.75 }); this.otL = [[], []]; for (let j = 0; j < BOY; j++) for (let i = 0; i < EN; i++) for (let k = 0; k < 2; k++) this.otL[k ? 0 : 1].push([X0 + (i + 0.1 + r() * 0.8) * KB, 0, Z0 + (j + 0.1 + r() * 0.8) * KB, r() * 6, k ? 0.6 + r() * 0.6 : r() < 0.45 ? 0.8 + r() * 0.7 : 0, 0.8 + r() * 0.3, i, j]); this.ot = [kopya(S, K.bitir(), this.otL[0], { iki: 1, golge: false }), kopya(S, K2.bitir(), this.otL[1], { koseli: 1 })]; }
    const D = new Set(); for (const b of L) if (b.t !== "sur") for (let i = 0; i < b.w; i++) for (let j = 0; j < b.d; j++) D.add((b.x + i) + "," + (b.z + j)); const X = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), P = new T.Vector3(), O = new T.Vector3(); this.otL.forEach((A, n) => { A.forEach((o, i) => { const g = D.has(o[6] + "," + o[7]) || o[6] === 9 || !ac[Math.floor(o[7] / 5) * 3 + Math.floor(o[6] / 6)] ? 0 : o[4]; this.ot[n].setMatrixAt(i, X.compose(P.set(o[0], 0.05, o[2]), q.setFromEuler(e.set(0, o[3], 0)), O.set(g, g, g))); }); this.ot[n].instanceMatrix.needsUpdate = true; });
  }
  // ---- dokunuş: ışın yapı kutularına çarpar
  bul(cx, cy) {
    const S = this.S, y = S.yer(cx, cy); if (!S.nd) return null; const o = S.nd.ray.origin, d = S.nd.ray.direction; let en = null, u = 1e9; const dene = (id, x, z, w, D, h) => { let a = 0, b = 1e9; for (const [p, v, l, m] of [[o.x, d.x, x - w / 2, x + w / 2], [o.y, d.y, 0, h], [o.z, d.z, z - D / 2, z + D / 2]]) { if (Math.abs(v) < 1e-6) { if (p < l || p > m) return; continue; } const q = (l - p) / v, s = (m - p) / v; a = Math.max(a, Math.min(q, s)); b = Math.min(b, Math.max(q, s)); } if (a <= b && a < u) { u = a; en = id; } };
    for (const [id, e] of this.B) dene(id, e.x, e.z, e.sur ? e.w : e.w * 0.92, e.sur ? e.d : e.d * 0.92, Math.min(e.h, e.sus ? 6 : 14)); for (const [k, e] of this.E) { const [w, D] = { kemer: [76, 6], kopru: [50, 10], liman: [56, 30], kule: [22, 22] }[k]; dene(k, k === "kemer" ? e.x - 36 : e.x, e.z, w, D, e.h); } return { id: en, x: y && y.x, z: y && y.z };
  }
  kare(x, z) { return [Math.floor((x - X0) / KB), Math.floor((z - Z0) / KB)]; }
  eserYer(k) { const q = ESYER[k]; return [q[0] + (k === "kemer" ? -36 : 0), 12, q[2]]; }
  sec(id) { this.secili = id; const e = this.B.get(id); this.halka.visible = !!e; if (e) { this.halka.position.set(e.x, 0.5, e.z); this.halka.scale.set(e.w * 0.66, 1, e.d * 0.66); } }
  // ---- yerleştirme: bos(x, z) kare boş mu; yapı hayali parmağın altında durur
  hayal(b, bos) {
    if (!b) { if (this.hay) { this.hay.g.at(); this.hay = null; } this.kar.m.visible = false; if (this.gizli != null) { const e = this.B.get(this.gizli); if (e) e.g.visible = true; this.gizli = null; } return; } const no = `${b.t}${b.r}`; if (!this.hay || this.hay.no !== no) { if (this.hay) this.hay.g.at(); this.hay = this.yapiYap({ ...b, id: b.id || 1, sv: b.sv || 1, p: null }); this.hay.no = no; } if (b.id && b.tasi) { const e = this.B.get(b.id); if (e) { e.g.visible = false; this.gizli = b.id; } }
    const [x, z] = merkez(b, b.w, b.d); this.hay.hx = x; this.hay.hz = z; if (this.az) this.hay.g.position.set(x, 1.2, z); this.kar.m.visible = true; for (let j = 0; j < BOY; j++) for (let i = 0; i < EN; i++) { const ic = i >= b.x && i < b.x + b.w && j >= b.z && j < b.z + b.d, bo = bos(i, j); this.kar.renk(j * EN + i, ic ? (b.ok ? "#58d06a" : "#e0483a") : bo ? "#ffe2a0" : "", ic ? 0.75 : 0.2); }
  }
  // seviye yükseldi: altın ışık ve kıvılcım
  parla(id) { const e = this.B.get(id) || this.E.get(id); if (!e || this.az) return; const t = this.t; for (let i = 0; i < 4; i++) this.ef.sac(t + i * 0.16, e.x + (i % 2 ? 1 : -1) * (e.w || 20) * 0.25, e.h * 0.5 + i, e.z + (i > 1 ? 1 : -1) * 4, 13, 2.6, i % 2 ? "#ffd25a" : "#fff0b8"); for (let i = 0; i < 6; i++) this.ef.at(t + i * 0.07, e.x, 3 + i * e.h * 0.2, e.z, { renk: "#ffd878", isik: 1.5, a: 0.4, boy: (e.w || 20) * 0.34, sure: 1.3, hy: 5, buyu: 1.3 }); }
  tozla(id) { const e = this.B.get(id); if (e && !this.az) this.ef.toz(this.t, e.x, 0.6, e.z, 14, e.w * 0.24); }
  git(id, uzak, sag = 0) { const e = this.B.get(id) || this.E.get(id); if (e) this.yana(e.x, e.z, uzak || Math.min(this.S.g.uzak, 130), sag); }
  // sag: sağdaki levha yüzünden hedef, ekranın boş kalan sol yarısının ortasına gelir
  yana(x, z, uzak, sag) { const g = this.S.g, u = uzak || g.uzak, a = u * sag; this.S.git({ x: x + Math.cos(g.yon) * a, z: z - Math.sin(g.yon) * a, uzak: u }); }
  ekran(id) { const e = this.B.get(id) || this.E.get(id); return e ? this.S.ekran(e.x + (id === "kemer" ? -36 : 0), e.h + 2, e.z) : null; }
  ciz(dt, an) {
    const S = this.S; this.t += this.az ? 0 : dt; const t = this.t; for (const s of this.SU) s.zaman(t); this.ef.U.uT.value = t; if (this.sis) this.sis.ciz(dt, this.az); if (this.kisi) this.kisi.ciz(t, this.az ? 0 : 1); if (this.kar.U && this.kar.U.uT) this.kar.U.uT.value = t;
    for (const [m, yn, x] of this.TEK) { m.rotation.z = Math.sin(t * 0.8 + x) * 0.03; m.position.x = x + Math.sin(t * 0.03 + x) * 26; m.rotation.y = yn; }
    if (this.hay && !this.az) { const g = this.hay.g, a = 1 - Math.exp(-dt * 16); g.position.x += (this.hay.hx - g.position.x) * a; g.position.z += (this.hay.hz - g.position.z) * a; g.position.y = 1.3 + Math.sin(t * 4) * 0.25; }
    if (this.halka.visible) this.halka.material.opacity = 0.65 + Math.sin(t * 4) * 0.25; if (this.kanat) { const h = this.kapiK ? 1 : 0; this.kapiA = this.kapiA == null || this.az ? h : this.kapiA + (h - this.kapiA) * (1 - Math.exp(-dt * 2.4)); this.kanat[0].rotation.y = this.kapiA * 1.75; this.kanat[1].rotation.y = Math.PI - this.kapiA * 1.75; }
    if (!this.az && t > this.sayac) { this.sayac = t + 0.34; const r = Math.random; for (const e of this.B.values()) { const b = e.Y.bacalar; if (b && b.length && !e.is && r() < 0.5) { const q = b[Math.floor(r() * b.length)], c = Math.cos(e.yn), s = Math.sin(e.yn); this.ef.at(t, e.x + q[0] * c + q[2] * s, q[1] + 1.4, e.z - q[0] * s + q[2] * c, { renk: "#d9d3c6", a: 0.4, boy: 1.1, sure: 3.4, hx: 1.1, hy: 1.9, hz: 0.3, buyu: 2.6 }); } if (e.is && r() < 0.3) this.ef.toz(t, e.x + (r() - 0.5) * e.w * 0.7, 0.5, e.z + e.d * 0.4, 2, 1.6); } }
    if (this.yag) this.yag.kare(this.t); S.kare(an);
  }
  // yapı kartının resmi: aynı motorla tuvalin köşesine çizilir, kopyası alınır; ana kare hemen üstüne gelir
  resim(t, sv, w, d, eser) {
    const S = this.S, en = 264, boy = 190, R = S.r; if (S.cv.width < en || S.cv.height < boy) return null; if (!this.rs) { const s = this.rs = new T.Scene(); s.add(new T.HemisphereLight("#fff4dc", "#9a8258", 2.1)); const g = new T.DirectionalLight("#ffe6b4", 2.6); g.position.set(-40, 70, 60); s.add(g); this.rk = new T.PerspectiveCamera(26, en / boy, 1, 900); }
    const Y = new Insaat(1, { bit: true, kis: false, kaba: true, td: 11 }), h = (eser ? ESER3[t](Y) : PAY3[t] ? PAY3[t](Y, w * KB - 1, d * KB - 1, { sv, mv: "yaz", td: 5 }) : surKur(Y, sv, 30, 16, 0)) || 10, g = Y.koy({ s: this.rs, K: {} }), e = eser ? { kemer: 78, kopru: 56, liman: 64, kule: 44 }[t] : PAY3[t] ? Math.max(w * KB, d * KB * 1.1, h * 1.5) : 62, c = this.rk, q = e * 2.25; if (t === "kemer") g.position.x = 36; c.position.set(q * 0.46, q * 0.5, q * 0.78); c.lookAt(0, h * 0.34, 0);
    const o = R.getPixelRatio(), gl = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setViewport(0, 0, en / o, boy / o); R.setScissor(0, 0, en / o, boy / o); R.setScissorTest(true); R.setClearColor("#3d6e66", 1); R.clear(); R.render(this.rs, c); const k = document.createElement("canvas"); k.width = en; k.height = boy; k.getContext("2d").drawImage(S.cv, 0, S.cv.height - boy, en, boy, 0, 0, en, boy); R.setScissorTest(false); R.setViewport(0, 0, S.w, S.h); R.shadowMap.autoUpdate = gl; g.at(); return k.toDataURL("image/jpeg", 0.86);
  }
  rapor() { return { ...this.S.rapor(), yapi: this.B.size }; }
  kapat() { if (this.kisi) this.kisi.at(); this.S.s.traverse(m => { if (m.isInstancedMesh) m.dispose(); }); if (this.sis) this.sis.tx.dispose(); this.S.birak(); this.B.clear(); this.E.clear(); }
}
export { kilik };
