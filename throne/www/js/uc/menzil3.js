// Saltanat yolu sahnesi (2.83): açık kitabın üstünde bölümün küçük dünyası, üç sandık, zafer köşesi. Kural bilmez, menzilsayfa.js ne derse onu gösterir.
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
import { Cihan3 } from "./cihan3.js";
import { Insaat } from "./insaat.js";
import { PAY3, ESER3 } from "./payyapi.js";
import { birlik, topCiz, kalkanCiz, sar, ALT, CEL } from "./figur3.js";
import { padAtli, ILK } from "./padfig3.js";
import { kadirga, kalyon } from "./asker3.js";
import { otag, sancak, kazan } from "./cevre3.js";
import { koru, kopya } from "./zemin.js";
import { rasgele, yum, k01 } from "./sahne.js";
export { Meydan88 } from "./alay3.js";
const TAU = Math.PI * 2, TUNC = "#b06a34", GUM = "#c3ccd2", AH = "#6b4527", DENIZ = "#3f8c9c";
const MAD = [["#8a5a34", TUNC, "#6e4426"], ["#5b3a2a", GUM, "#7f8b93"], ["#7a1f30", "#f0c04a", "#b8832a"]];
const geri = v => { const c = 1.5, q = v - 1; return 1 + (c + 1) * q * q * q + c * q * q; };   // hafifçe taşıp oturur
const daire = (K, r, y, renk) => K.ekle(new T.CircleGeometry(r, 48), renk, { y, rx: -Math.PI / 2 });

// bölümlerin küçük dünyası: Y(tür, x, z, en, derin, seviye, dönüş) yapı koyar; K, M boyalı ve parlak parça
const DUNYA = {
  culus: d => { d.Y("saray", 0, -3, 46, 34, 8); d.agac([[-24, 6], [24, 4], [-20, -18], [22, -16], [-14, 20], [15, 19]], 1.5); sancak(d.K, -9, 15, 9, "#a2263f", 1); sancak(d.K, 9, 15, 9, "#1f6c67", 1); },
  payitaht: d => { d.Y("ev", -14, -12, 17, 17, 5, 0.2); d.Y("ev", 8, -16, 17, 17, 2, -0.2); d.Y("ciftlik", 13, 8, 24, 16, 5, -0.1); d.Y("ambar", -14, 11, 16, 16, 4, 0.3); d.Y("cesme", 0, 0, 7, 7, 1); d.agac([[-26, 0], [26, -6], [0, 24], [-2, -26]], 1.4); },
  ocak: d => { d.Y("kisla", 0, -12, 32, 18, 8); d.saf("yen", 3, -9, 8, 5, 3, 3.1); d.saf("aza", 3, 9, 8, 5, 3, 3.1); kazan(d.K, 0, 17, 1.5); for (const x of [-22, 22]) sancak(d.K, x, 6, 10, "#a2263f", 1); },
  kilic: d => { d.tepe(15, 4.4); d.kisi(padAtli(d.o.gor && d.o.gor.at ? d.o.gor : ILK, 1), 0, 4.2, 0, 0.5, 8.6); d.agac([[-20, -10], [21, -8], [-22, 10], [20, 12]], 1.4); for (const [x, z, c] of [[-11, -9, "#a2263f"], [11, -9, "#1f6c67"], [-15, 4, "#d9a552"]]) sancak(d.K, x, z, 12, c, 1.1); },
  zafer: d => { otag(d.K, 0, -15, 2.2, "#a2263f", "#d9a552"); otag(d.K, -17, -10, 1.3, "#1f6c67", "#e9dcc0", 0.4); otag(d.K, 17, -10, 1.3, "#35618a", "#e9dcc0", -0.4); d.saf("yen", 4, 0, 2, 8, 2, 3); d.saf("sip", 3, -14, 13, 3, 1, 5.4); const F = { K: new Kalip(), M: new Kalip() }; topCiz(F.K, F.M, 1, 0, 0, 1); for (const x of [6, 15, 24 - 2]) d.kisi(F, x, 0, 13, 0.25, 2.6, 1); },
  kalem: d => { d.Y("medrese", 0, -12, 30, 24, 8); const K = d.K, M = d.M; K.kutu(13, 2.4, 9, "#7a1f30", { x: -9, y: 1.4, z: 13, ry: 0.3 }); K.kutu(12.4, 1.8, 8.6, "#f3e8cc", { x: -9, y: 1.4, z: 13.4, ry: 0.3 }); K.kutu(11, 2.2, 8, "#1f5a5c", { x: -8.6, y: 3.7, z: 13, ry: 0.05 }); K.kutu(10.4, 1.7, 7.6, "#f3e8cc", { x: -8.6, y: 3.7, z: 13.3, ry: 0.05 }); M.torna([[0.01, 0], [3.4, 0], [3.9, 2], [3.2, 4.4], [1.7, 5], [2, 5.6], [0.01, 5.6]], "#c9a24a", { x: 8, z: 13, n: 24 }); sar(K, [[8.4, 4, 13, 0.3], [10, 10, 12, 0.34], [12.6, 17, 10.6, 0.1]], "#8a5c34", { n: 8 }); K.yuzey((u, v) => [9.6 + v * 3.4 + (u - 0.5) * 3.4 * Math.sin(v * 3), 8 + v * 9.5, 12.2 - v * 1.9 + (u - 0.5)], 6, 12, "#f4efe2"); },
  ufuk: d => { d.deniz(); d.Y3("kule", 15, -11, 0.62); d.gemi("kalyon", -5, 5, 2.1, -0.9); d.gemi("kadirga", 15, 13, 1.1, -0.5); },
  kubbe: d => { d.Y("cami", 0, -4, 42, 40, 10); d.agac([[-24, 12], [25, 11], [-26, -10], [26, -12], [-9, 24], [10, 24]], 1.5); },
  cihan: d => { const K = d.K, M = d.M; M.torna([[0.01, 0], [9, 0], [8.4, 1.2], [3, 2.4], [1.6, 6], [2.6, 7.6], [0.01, 7.8]], "#c9a24a", { n: 28 }); K.kure(11, "#3f8796", { y: 19, n: 40, m: 28 }); const r = rasgele(1453); for (const [b, e, n, k] of [[0.35, 0.6, 9, 1.5], [0.8, 0.25, 8, 1.3], [0.2, 0.05, 9, 1.7], [1.5, 0.6, 9, 1.8], [2.3, 0.35, 8, 1.6], [-0.9, 0.5, 7, 1.4], [-1.6, 0.1, 8, 1.5], [3.3, 0.1, 7, 1.5], [0.5, -0.6, 7, 1.2], [-1.3, -0.5, 6, 1.2]]) for (let i = 0; i < n * 3; i++) { const B = b + (r() - 0.5) * 0.62, E = e + (r() - 0.5) * 0.44; K.kure(k * (0.6 + r() * 0.5), ["#c9b26a", "#a9a452", "#8f9a48", "#b9965a"][i % 4], { x: Math.sin(B) * Math.cos(E) * 10.5, y: 19 + Math.sin(E) * 10.5, z: Math.cos(B) * Math.cos(E) * 10.5, n: 9, m: 6 }); } M.ekle(new T.TorusGeometry(12.4, 0.42, 10, 64), ALT, { y: 19, rz: 0.4 }); M.ekle(new T.TorusGeometry(12.4, 0.3, 8, 64), ALT, { y: 19, rx: Math.PI / 2 }); for (const [x, c] of [[-17, "#a2263f"], [17, "#1f6c67"]]) sancak(K, x, 0, 16, c, 1.5); },
  zirve: d => { d.Y("cami", -12, -11, 32, 30, 10, 0.15); d.Y("saray", 12, 3, 34, 26, 10, -0.15); d.agac([[-26, 8], [-18, 18], [27, -14]], 1.4); sancak(d.K, -8, 17, 12, "#a2263f", 1.3); },
};
export class Menzil3 extends Cihan3 {
  bosalt() { if (this.Yp) for (const g of this.Yp) g.at(); this.Yp = []; if (this.Kop) for (const m of this.Kop) { m.parent && m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); m.dispose(); } this.Kop = []; if (this.grup) for (const g of this.grup) g.parent && g.parent.remove(g); this.grup = []; this.dio = this.yap = this.snd = null; super.bosalt(); }
  grupla(ana) { const g = new T.Group(); ana.add(g); this.grup.push(g); return g; }
  // ---- kitap
  kitap(ana) {
    const K = new Kalip(), M = new Kalip(); K.kutu(3.14, 0.05, 2.12, "#6e1a2c", { y: 0.26 }); for (const x of [-1, 1]) for (const z of [-1, 1]) M.kutu(0.3, 0.06, 0.3, ALT, { x: x * 1.43, y: 0.262, z: z * 0.92 }); K.kutu(0.16, 0.07, 2.12, "#54121f", { y: 0.255 });
    const sayfa = (q, kat) => K.yuzey((u, v) => [q * u * 1.47, 0.3 + Math.sin(Math.min(1, u * 1.25) * Math.PI) * 0.055 + kat * 0.012 * (1 - u * 0.3), (v - 0.5) * 1.98], 40, 48, (u, v) => { const a = Math.min(u, 1 - u) * 1.47, b = Math.min(v, 1 - v) * 1.98, e = Math.min(a, b); return e < 0.05 || kat < 3 ? "#f1e5c8" : e < 0.075 ? "#c9a24a" : e < 0.15 ? (Math.sin(u * 62) * Math.sin(v * 84) > 0.1 ? "#2c5f86" : Math.sin(u * 62 + 2) * Math.sin(v * 84) > 0.55 ? "#a2263f" : "#1b3f6a") : e < 0.17 ? "#c9a24a" : "#f5ecd4"; });
    for (const q of [-1, 1]) for (const k of [0, 2, 3]) sayfa(q, k); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) K.kutu(1.42, 0.008, 0.01, i % 2 ? "#d9caa4" : "#efe2c2", { x: q * 0.74, y: 0.285 + i * 0.009, z: 1.0 }); this.G.push(...this.koyM(ana, K, M));
    const Y = new Kalip(); Y.yuzey((u, v) => [u * 1.46, Math.sin(u * Math.PI) * 0.06, (v - 0.5) * 1.96], 24, 4, (u) => u > 0.05 && u < 0.95 ? "#f5ecd4" : "#e9dbb8"); this.yap = this.grupla(ana); this.yap.position.y = 0.36; this.G.push(...this.koyM(this.yap, Y, null));
  }
  dunya(id, ana) {
    const dio = this.dio = this.grupla(ana), K = new Kalip(), M = new Kalip(), self = this, S = this.S, olc = 1.02 / 31, r = rasgele(id.length * 97 + 5); dio.position.y = 0.405; let su = 0;
    const d = { K, M, o: this.o, deniz: () => { su = 1; }, tepe: (R, h) => K.yuzey((u, v) => { const a = u * TAU, q = v * R; return [Math.sin(a) * q, h * yum(1 - v), Math.cos(a) * q]; }, 36, 10, (u, v) => v < 0.35 ? "#98a850" : "#8fa04a"),
      Y(t, x, z, w, e, sv, yn = 0) { if (!PAY3[t]) return; const Y = new Insaat(1, { bit: true, kis: self.kis, kaba: true, td: w + sv }); PAY3[t](Y, w, e, { sv, mv: self.mv, td: 5 }); this.kon(Y, x, z, yn, 1); }, Y3(t, x, z, s) { const Y = new Insaat(1, { bit: true, kis: self.kis, kaba: true, td: 11 }); ESER3[t](Y); this.kon(Y, x, z, 0, s); },
      kon(Y, x, z, yn, s) { const g = self.grupla(dio); g.position.set(x, 0, z); g.rotation.y = yn; g.scale.setScalar(s); self.Yp.push(Y.koy({ s: g, K: S.K })); },
      kisi(F, x, y, z, yn, s, tut) { const g = self.grupla(dio); g.position.set(x, y, z); g.rotation.y = yn; g.scale.setScalar(s); self.G.push(...self.koyM(g, F.K, F.M)); if (F.A) self.G.push(...self.koyM(g, F.A.K, F.A.M)); },
      saf(u, k, x0, z0, sut, sira, ar) { const F = birlik(u, k, 1, 1, 0), L = []; for (let j = 0; j < sira; j++) for (let i = 0; i < sut; i++) L.push([x0 + (i - (sut - 1) / 2) * ar, 0, z0 - j * ar * 1.2, 0, 2.6]); this.cog([F.K.bitir(), F.M.p.length ? F.M.bitir() : null], L); },
      cog(G, L) { for (const g of G) if (g) { const m = kopya({ s: dio, K: S.K }, g, L, {}); self.Kop.push(m); } },
      agac(L, s) { const B = koru({ s: dio, K: S.K }, "yap", self.mv, L.map(([x, z], i) => [x, 0, z, i, s * (0.9 + r() * 0.35)]), true); self.Kop.push(...B); },
      gemi(t, x, z, s, yn) { const G = t === "kalyon" ? kalyon(true, false) : kadirga("bas", true), m = new T.Mesh(G, self.mK), g = self.grupla(dio); g.position.set(x, 0.4, z); g.rotation.y = yn; g.scale.setScalar(s); m.castShadow = !!S.K.golge; g.add(m); self.G.push(m); } };
    DUNYA[id](d); const c = this.kis && !su ? "#eef2f4" : su ? DENIZ : this.mv === "guz" ? "#b3a050" : "#93a64c";   // sayfadan kabaran ada
    K.torna([[28.5, -1.1], [30.5, -0.5], [31, 0], [30, 0.12], [0.01, 0.12]], c, { y: -0.16, n: 72 }); K.torna([[27, -1.6], [29, -1.2], [30.6, -0.4]], su ? "#2c6472" : "#8a6a42", { y: -0.1, n: 72 }); if (su) for (let i = 0; i < 46; i++) { const a = r() * TAU, q = 4 + r() * 24; K.ekle(new T.TorusGeometry(0.9 + r() * 1.5, 0.1, 4, 14, 1.9), "#a9dbe0", { x: Math.sin(a) * q, y: -0.05, z: Math.cos(a) * q, rx: Math.PI / 2, rz: r() * 6 }); } else for (let i = 0; i < 260; i++) { const a = r() * TAU, q = Math.sqrt(r()) * 29; K.ekle(new T.ConeGeometry(0.16, 0.7 + r() * 0.6, 4), this.kis ? "#d5dde0" : r() < 0.5 ? "#7f9440" : "#a8b45c", { x: Math.sin(a) * q, y: 0.2, z: Math.cos(a) * q }); }
    this.G.push(...this.koyM(dio, K, M)); this.olc = olc; dio.scale.setScalar(olc);
  }
  // ---- sandıklar
  sandikKur(i, hal) {
    const [TH, MT, KY] = MAD[i], g = this.grupla(this.S.s), K = new Kalip(), M = new Kalip(), w = 1.02, h = 0.5, d = 0.66, s = 0.86 + i * 0.12, x = (i - 1) * 1.62, kp = this.grupla(g), KK = new Kalip(), KM = new Kalip(); g.position.set(x, i === 1 ? 0.5 : 0.42, i === 1 ? 0.06 : 0.26); g.scale.setScalar(s); g.rotation.y = -(i - 1) * 0.2;
    for (const q of [-1, 1]) { K.kutu(w, h, 0.05, TH, { y: h / 2, z: q * (d / 2 - 0.025) }); K.kutu(0.05, h, d, TH, { x: q * (w / 2 - 0.025), y: h / 2 }); } K.kutu(w, 0.05, d, TH, { y: 0.025 }); K.kutu(w - 0.1, 0.02, d - 0.1, "#5a1220", { y: 0.2 }); for (let j = 1; j < 4; j++) for (const q of [-1, 1]) K.kutu(w, 0.01, 0.004, "#2e1a10", { y: j * h / 4, z: q * (d / 2 + 0.001) });
    for (const a of [-0.44, -0.15, 0.15, 0.44]) { M.kutu(0.085, h + 0.01, d + 0.03, MT, { x: a, y: h / 2 }); for (let j = 0; j < 4; j++) M.kure(0.017, KY, { x: a, y: 0.07 + j * 0.12, z: d / 2 + 0.016, n: 8, m: 6 }); } M.kutu(w + 0.05, 0.07, d + 0.05, MT, { y: 0.035 }); M.kutu(w + 0.03, 0.045, 0.05, MT, { y: h - 0.02, z: d / 2 - 0.01 }); M.kutu(w + 0.03, 0.045, 0.05, MT, { y: h - 0.02, z: 0.01 - d / 2 }); for (const q of [-1, 1]) { M.kutu(0.05, 0.045, d, MT, { x: q * (w / 2 - 0.01), y: h - 0.02 }); M.ekle(new T.TorusGeometry(0.1, 0.018, 8, 20, Math.PI), KY, { x: q * (w / 2 + 0.03), y: 0.33, ry: Math.PI / 2, rz: Math.PI }); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) M.kure(0.07, MT, { x: a * (w / 2 - 0.04), y: -0.02, z: b * (d / 2 - 0.04), n: 12, m: 8 });
    // kapak: kavisli, menteşesi arkada
    KK.yuzey((u, v) => { const a = v * Math.PI; return [(u - 0.5) * w, Math.sin(a) * 0.27, d / 2 - Math.cos(a) * d / 2 + 0]; }, 2, 18, TH); for (const q of [-1, 1]) KK.yuzey((u, v) => { const a = u * Math.PI; return [q * (w / 2 - 0.005), Math.sin(a) * 0.27 * v, d / 2 - Math.cos(a) * d / 2]; }, 18, 1, TH);
    for (const a of [-0.44, -0.15, 0.15, 0.44]) KM.yuzey((u, v) => { const q = v * Math.PI; return [a + (u - 0.5) * 0.085, Math.sin(q) * 0.29, d / 2 - Math.cos(q) * (d / 2 + 0.015)]; }, 1, 18, MT); KM.kutu(0.2, 0.2, 0.05, KY, { y: -0.01, z: d + 0.02 }); KM.torna([[0.01, 0], [0.07, 0], [0.085, 0.02], [0.05, 0.04], [0.01, 0.045]], MT, { y: 0, z: d + 0.045, rx: Math.PI / 2, n: 18 }); KM.kutu(0.022, 0.06, 0.01, "#2a1a10", { y: -0.015, z: d + 0.094 }); if (i === 2) for (const a of [-0.3, 0, 0.3]) KM.kure(0.042, a ? "#3f9f98" : "#c8323c", { x: a, y: 0.285, z: d / 2, n: 14, m: 10 });
    kp.position.set(0, h, -d / 2); this.G.push(...this.koyM(g, K, M), ...this.koyM(kp, KK, KM)); const ic = this.grupla(g), P = new Kalip(), Q = new Kalip(), r = rasgele(17 + i);
    for (let j = 0; j < 150 + i * 50; j++) { const a = (r() - 0.5) * (w - 0.18), b = (r() - 0.5) * (d - 0.16), y = 0.3 + (1 - (a / 0.5) ** 2) * (1 - (b / 0.33) ** 2) * (0.16 + i * 0.05) + r() * 0.02; P.boru(0.036, 0.036, 0.009, r() < (i ? 0.25 : 0.5) && i < 2 ? "#cfd6da" : r() < 0.5 ? "#f2c650" : "#dba533", { x: a, y, z: b, rx: (r() - 0.5) * 1.2, rz: (r() - 0.5) * 1.2, n: 12 }); } for (let j = 0; j < 3 + i * 5; j++) Q.ekle(new T.IcosahedronGeometry(0.03 + r() * 0.02, 0), ["#c8323c", "#2f8f6a", "#3a6ec0", "#e9e2d0"][j % 4], { x: (r() - 0.5) * 0.7, y: 0.5 + i * 0.05 - r() * 0.03, z: (r() - 0.5) * 0.34 + 0.08, ry: r() * 3 });
    const top = new Kalip(); Object.assign(top, { p: [...P.p, ...Q.p], n: [...P.n, ...Q.n], c: [...P.c, ...Q.c], b: [...P.b, ...Q.b], i: [...P.i, ...Q.i.map(v => v + P.p.length / 3)] }); this.G.push(...this.koyM(ic, null, top)); const s0 = { g, kp, ic, x, s, hal, a: hal === 2 ? 1 : 0, y: g.position.y }; ic.visible = hal === 2; if (hal === 2) ic.scale.set(1, 0.7, 1); return s0;
  }
  ac(i) { const s = this.snd && this.snd[i]; if (!s || s.hal === 2) return; s.hal = 2; s.t = 0; s.ic.visible = true; s.ic.scale.set(1, 1, 1); }
  // ---- zafer köşesi
  zaferKur(o, K, M) {
    const t = o.t; M.torna([[1.02, 0.2], [1.04, 0.26], [0.9, 0.3], [0.01, 0.3]], "#c9a24a", { n: 44 }); K.boru(0.94, 0.98, 0.16, "#7a1f30", { y: 0.38, n: 44 }); M.ekle(new T.TorusGeometry(0.94, 0.02, 8, 60), ALT, { y: 0.46, rx: Math.PI / 2 });
    if (t === "fetih") {
      // şehrin anahtarı sırma yastıkta
      K.ekle(new T.SphereGeometry(0.5, 32, 20), "#a2263f", { y: 0.62, sy: 0.34, sx: 1.25, sz: 0.95 }); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { M.kure(0.05, ALT, { x: x * 0.5, y: 0.6, z: z * 0.36, n: 12, m: 8 }); for (let i = 0; i < 6; i++) M.cubuk([x * 0.5, 0.58, z * 0.36], [x * (0.52 + Math.cos(i) * 0.03), 0.44, z * 0.38 + Math.sin(i) * 0.03], 0.008, "#d9a552", { n: 4 }); }
      const y = 0.95; M.cubuk([-0.42, y, 0], [0.38, y, 0], 0.045, ALT, { n: 16 }); for (const x of [-0.36, -0.2, 0.3]) M.ekle(new T.TorusGeometry(0.055, 0.018, 8, 22), "#c98f2c", { x, y, ry: Math.PI / 2 }); M.ekle(new T.TorusGeometry(0.17, 0.042, 12, 36), ALT, { x: -0.62, y }); M.ekle(new T.TorusGeometry(0.075, 0.03, 10, 24), ALT, { x: -0.62, y: y + 0.245 }); M.kure(0.05, "#c8323c", { x: -0.62, y, n: 14, m: 10 }); for (const a of [0, 1, 2, 3]) M.cubuk([-0.62, y, 0], [-0.62 + Math.cos(a * Math.PI / 2 + 0.78) * 0.16, y + Math.sin(a * Math.PI / 2 + 0.78) * 0.16, 0], 0.016, ALT, { n: 8 }); M.kutu(0.2, 0.24, 0.05, ALT, { x: 0.28, y: y - 0.14 }); M.kutu(0.05, 0.1, 0.06, "#8a5c1a", { x: 0.28, y: y - 0.22 }); M.kutu(0.07, 0.05, 0.06, "#8a5c1a", { x: 0.36, y: y - 0.1 });
    } else if (t === "deniz") {
      const G = kadirga("bas", true), g = this.grupla(this.kah), m = new T.Mesh(G, this.mK); g.scale.setScalar(0.17); g.rotation.y = 0.9; g.position.set(0, 0.64, 0); m.castShadow = !!this.S.K.golge; g.add(m); this.G.push(m); K.torna([[0.9, 0.46], [0.86, 0.56], [0.7, 0.53], [0.5, 0.57], [0.3, 0.54], [0.01, 0.56]], DENIZ, { n: 44 }); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; K.ekle(new T.TorusGeometry(0.09, 0.012, 5, 12, 2.6), "#dff2f2", { x: Math.sin(a) * 0.74, y: 0.55, z: Math.cos(a) * 0.74, rx: 1.2, ry: a }); }
    } else {
      // kılıçlar, kalkan, tuğ ve kazanılan sancaklar
      for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) M.cubuk([q * 0.1 * i, 0.46, -0.1 - i * 0.05], [q * (0.34 + i * 0.3), 2.55 - i * 0.16, -0.28 - i * 0.05], 0.018, i ? "#7a4a28" : ALT, { n: 8 }); M.ekle(new T.ConeGeometry(0.045, 0.24, 8), CEL, { x: q * 0.345, y: 2.66, z: -0.28 }); } const R = ["#d9a552", "#35618a", "#a2263f", "#3f6a3a"]; [[-1, 1, 0.64, 2.39], [1, 1, 0.64, 2.39], [-1, 2, 0.94, 2.23], [1, 2, 0.94, 2.23]].forEach(([q, k, x, y], i) => K.yuzey((u, v) => [q * (x + u * 0.62 - v * 0.14), y - 0.05 - v * 0.62 - u * 0.1, -0.3 - k * 0.03 + Math.sin(u * 5 + i) * 0.05], 16, 10, (u, v) => u > 0.9 || v < 0.06 || v > 0.94 ? "#ead9ae" : R[i]));
      const KL = { K: new Kalip(), M: new Kalip() }; kalkanCiz(KL.K, KL.M, 0, 0, 0, 0.5, 1); const kg = this.grupla(this.kah); kg.position.set(0, 1.5, 0.06); this.G.push(...this.koyM(kg, KL.K, KL.M)); for (const x of [-0.48, 0.48]) { K.boru(0.3, 0.3, 0.4, "#8a1f3c", { x, y: 0.72, z: 0.36, rx: 0.25, n: 26 }); K.boru(0.285, 0.285, 0.42, "#f3ecdb", { x, y: 0.72, z: 0.36, rx: 0.25, n: 26 }); for (const k of [-0.2, 0.2]) M.ekle(new T.TorusGeometry(0.305, 0.022, 8, 32), ALT, { x, y: 0.72 + k * 0.97, z: 0.36 + k * 0.25, rx: Math.PI / 2 + 0.25 }); }
      M.kure(0.12, CEL, { y: 0.6, z: 0.66, n: 18, m: 12, sy: 1.1 }); M.cubuk([0, 0.7, 0.66], [0, 0.86, 0.66], 0.014, ALT, { n: 6 });
    }
  }
  goster(o) {
    if (o.tur === "sandik" && this.tur === "sandik" && this.snd) { o.hal.forEach((h, i) => { const s = this.snd[i]; if (s.hal !== 2) s.hal = h; }); return; }
    const no = JSON.stringify(o); if (no === this.no) return; this.no = no; const ilk = this.tur !== o.tur; this.tur = o.tur; this.o = o; this.bosalt(); this.gir = this.az ? 1 : 0; const kay = o.sag || 0, K = new Kalip(), M = new Kalip();
    if (o.tur === "bolum") { this.kitap(this.kah); this.dunya(o.id, this.kah); for (const x of [-1, 1]) this.bayrak(K, M, x * 2.3 - (x > 0 ? 0 : 1.15), -1.9, x < 0 ? "#a2263f" : "#1f6c67"); this.koyG(K, M); this.gorus({ uzak: 4.9, egim: 0.42, y: 0.8, x: kay * 4.9, golge: 5 }); if (ilk) this.don = this.donH = 0.25; }
    else if (o.tur === "sandik") {
      K.kutu(5.2, 0.2, 1.7, "#7a4a28", { y: 0.31, z: 0.1 }); K.kutu(5.3, 0.03, 1.8, "#a2263f", { y: 0.425, z: 0.1 }); K.kutu(5.1, 0.032, 1.6, "#7a1f30", { y: 0.427, z: 0.1 }); M.kutu(5.34, 0.05, 0.04, ALT, { y: 0.41, z: 1.0 }); for (let i = 0; i < 40; i++) K.cubuk([-2.6 + i * 0.1335, 0.4, 1.01], [-2.6 + i * 0.1335, 0.2, 1.03], 0.012, i % 2 ? "#d9a552" : "#f0cf7a", { n: 4 }); this.koyG(K, M); this.snd = o.hal.map((h, i) => this.sandikKur(i, h)); this.snd.forEach(s => { s.g.position.y = s.y = 0.5; }); for (const x of [-1, 1]) { const K2 = new Kalip(), M2 = new Kalip(); this.bayrak(K2, M2, x * 3.1 - (x > 0 ? 0 : 1.15), -1.9, "#a2263f"); this.koyG(K2, M2); }
      const en = this.kap ? this.kap.clientWidth / Math.max(1, this.kap.clientHeight) : 2, uz = 6.4 * Math.min(1.35, Math.max(1, 2.85 / en)); this.gorus({ uzak: uz, egim: 0.24, y: 0.98, x: kay * uz, golge: 6 });
    } else { this.zaferKur(o, K, M); this.G.push(...this.koyM(this.kah, K, M)); const K2 = new Kalip(), M2 = new Kalip(); for (const x of [-1, 1]) this.bayrak(K2, M2, x * 2.2 - (x > 0 ? 0 : 1.15), -1.8, x < 0 ? "#a2263f" : "#1f6c67"); this.koyG(K2, M2); this.gorus({ uzak: o.t === "meydan" ? 5.6 : 4.4, egim: 0.17, y: o.t === "meydan" ? 1.35 : 0.96, x: kay * (o.t === "meydan" ? 5.6 : 4.4), golge: 6 }); if (ilk) this.don = this.donH = 0.3; }
  }
  koyG(K, M) { this.G.push(...this.koyM(this.S.s, K, M)); }
  ciz(dt, an) {
    const t = this.t, S = this.S; if (this.dio) { const g = this.az ? 1 : geri(k01(this.gir * 1.15)), s = this.olc; this.dio.scale.set(s, s * Math.max(0.001, g), s); this.dio.visible = this.gir > 0.03; } if (this.yap) { const q = k01(this.gir * 1.3); this.yap.rotation.z = q * Math.PI; this.yap.visible = q < 1; }
    if (this.snd) for (const s of this.snd) {
      const kalk = s.hal === 1 && !this.az ? Math.max(0, Math.sin(t * 4.4 + s.x)) * 0.045 : 0; s.g.position.y = s.y + kalk; s.g.rotation.z = s.hal === 1 && !this.az ? Math.sin(t * 8.8 + s.x) * 0.012 : 0;
      if (s.hal === 2) { if (s.a < 1) { const e = s.a; s.a = this.az ? 1 : Math.min(1, s.a + dt * 1.25); if (e < 0.35 && s.a >= 0.35 && !this.az) for (let i = 0; i < 4; i++) this.ef.sac(t + i * 0.07, s.x * 0.98, 1.2, 0.3, 16, 0.55, i % 2 ? "#fff0a8" : "#ffc832"); } } s.kp.rotation.x = -(s.hal === 2 ? geri(yum(s.a)) * 1.95 : kalk * 2.2);
      if (!this.az && s.hal >= 1 && Math.random() < dt * (s.hal === 1 ? 5 : 2.5)) this.ef.at(t, s.x + (Math.random() - 0.5) * 0.9, s.y + 0.55 + Math.random() * 0.3, 0.45, { renk: "#ffe08a", isik: 1.6, a: 1, boy: 0.045, sure: 0.9, hy: 0.4, buyu: 0.2 });
    }
    super.ciz(dt, an);
  }
  hangi(cx, cy) { const k = this.S.k, r = this.S.cv.getBoundingClientRect(), V = new T.Vector3(); let e = -1, u = 1e9; if (this.snd) this.snd.forEach((s, i) => { V.set(s.x, 0.85, 0.3).project(k); const d = Math.hypot((V.x + 1) / 2 * r.width + r.left - cx, (1 - V.y) / 2 * r.height + r.top - cy); if (d < u) { u = d; e = i; } }); return u < r.height * 0.2 ? e : -1; }
  kapat() { super.kapat(); }
}
