// Kuşam sahnesi (2.82): çinili has odada giyinen padişah, silah sehpası, minderde yoldaş; taş kemerli ahırda at. Kural bilmez, kusamsayfa.js ne derse onu gösterir.
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
import { Cihan3 } from "./cihan3.js";
import { yayCiz, sadak, ALT, CEL } from "./figur3.js";
import { padAyakta, padAtli, sadeAt, basCiz, sorguc3, gurzCiz, kilicSergi } from "./padfig3.js";
import { yoldas3, BOY3 } from "./yoldas3.js";
import { rasgele } from "./sahne.js";
export { Gezinti3 } from "./gezinti3.js";
const TAU = Math.PI * 2, AH = "#6b4527";
export class Kusam3 extends Cihan3 {
  zemin() { const C = this.S.s.children, n = C.length; super.zemin(); super.cevre(); this.oda = C.slice(n + 2); }
  cevre() {
    const S = this.S, C = S.s.children, n = C.length, K = new Kalip(), M = new Kalip(), Z = -6.6, W = 11, r = rasgele(31); this.ates = [[-5.6, 0.7, -5.4], [5.6, 0.7, -5.4]];
    // ahır: taş döşeme, kemerli arka duvar, bölmeler, içerdeki atlar
    K.kutu(60, 0.2, 40, "#a8977a", { y: -0.11, z: 8 }); for (let i = 0; i < 210; i++) { const x = (i % 21 - 10) * 1.06 + (Math.floor(i / 21) % 2) * 0.5, z = -6 + Math.floor(i / 21) * 1.15; K.kutu(1.02, 0.04, 1.1, ["#b3a284", "#a9987a", "#bcab8d", "#a08f72"][Math.floor(r() * 4)], { x, y: 0.005 + r() * 0.008, z }); }
    K.kutu(W * 2, 7.4, 0.6, "#cbbd9e", { y: 3.7, z: Z - 2.7 }); for (const x of [-1, 1]) K.kutu(0.6, 7.4, 20, "#d3c6a8", { x: x * W, y: 3.7, z: 2 });
    for (let i = 0; i < 90; i++) K.kutu(0.9 + r() * 0.5, 0.42, 0.06, ["#d6c9ab", "#c2b394", "#cdbf9f"][Math.floor(r() * 3)], { x: (r() - 0.5) * W * 2, y: 0.3 + Math.floor(r() * 15) * 0.47, z: Z - 2.4 });
    const G = 3.5, yar = 1.5; for (let j = -3; j <= 2; j++) { const a = j * G + G / 2; K.boru(0.26, 0.3, 2.9, "#c8b9a4", { x: a - G / 2, y: 1.75, z: Z, n: 18 }); K.boru(0.44, 0.48, 0.3, "#e6dcc6", { x: a - G / 2, y: 0.15, z: Z, n: 8 }); K.torna([[0.26, 0], [0.3, 0.16], [0.46, 0.4], [0.48, 0.5]], "#e6dcc6", { x: a - G / 2, y: 3.15, z: Z, n: 10 });
      K.yuzey((u, v) => { const q = Math.PI * u; return v < 0.5 ? [a + Math.cos(q) * yar, 3.65 + Math.sin(q) * yar, Z + 0.3] : [a + (0.5 - u) * -2 * G / 2 * -1, 7.4, Z + 0.3]; }, 28, 1, "#dccfb1"); for (let i = 0; i < 15; i++) { const q = Math.PI * (i + 0.5) / 15; K.kutu(0.36, 0.34, 0.34, i % 2 ? "#b5543f" : "#eee4cd", { x: a + Math.cos(q) * (yar + 0.1), y: 3.65 + Math.sin(q) * (yar + 0.1), z: Z + 0.22, rz: q }); }
      // bölme tahtaları ve yemlik
      for (let i = 0; i < 4; i++) K.kutu(0.1, 0.28, 2.6, i % 2 ? "#7a5230" : "#855b36", { x: a - G / 2, y: 0.45 + i * 0.32, z: Z - 1.2 }); K.kutu(G - 0.5, 0.5, 0.62, "#7a5230", { x: a, y: 0.95, z: Z - 2.15 }); for (let i = 0; i < 26; i++) K.cubuk([a + (r() - 0.5) * 2.4, 1.18, Z - 2.1 + (r() - 0.5) * 0.4], [a + (r() - 0.5) * 2.7, 1.34 + r() * 0.16, Z - 1.95 + (r() - 0.5) * 0.5], 0.012, r() < 0.5 ? "#d9bb62" : "#c5a24c", { n: 3 });
      K.kutu(G - 0.46, 0.05, 2.1, "#c9ab5a", { x: a, y: 0.05, z: Z - 1 }); }
    K.boru(0.26, 0.3, 2.9, "#c8b9a4", { x: 3 * G, y: 1.75, z: Z, n: 18 });
    // saman balyaları, kova, eyer askısı, nallar
    for (const [x, y, z, a] of [[-6.6, 0.32, -3.4, 0.2], [-7.9, 0.32, -3, -0.15], [-7.2, 0.94, -3.3, 0.08], [6.9, 0.32, -3.6, -0.3]]) { K.kutu(1.15, 0.62, 0.72, "#cfae58", { x, y, z, ry: a }); for (const q of [-0.3, 0.3]) K.kutu(0.05, 0.64, 0.74, "#8a6236", { x: x + Math.cos(a) * q, y, z: z - Math.sin(a) * q, ry: a }); for (let i = 0; i < 24; i++) { const X = x + (r() - 0.5) * 1.3, Q = z + (r() - 0.5) * 0.9; K.cubuk([X, y + 0.28, Q], [X + (r() - 0.5) * 0.3, y + 0.38, Q + (r() - 0.5) * 0.3], 0.01, "#e0c472", { n: 3 }); } }
    K.torna([[0.2, 0], [0.27, 0.42]], "#8a6236", { x: 5.2, y: 0, z: -3, n: 18 }); M.ekle(new T.TorusGeometry(0.25, 0.014, 5, 24), CEL, { x: 5.2, y: 0.3, z: -3, rx: Math.PI / 2 }); K.boru(0.24, 0.24, 0.02, "#5d93a4", { x: 5.2, y: 0.36, z: -3, n: 18 });
    for (const x of [-3.3, 3.3]) { K.cubuk([x - 0.5, 0, -4.3], [x - 0.5, 1.15, -4.3], 0.05, AH, { n: 8 }); K.cubuk([x + 0.5, 0, -4.3], [x + 0.5, 1.15, -4.3], 0.05, AH, { n: 8 }); K.cubuk([x - 0.65, 1.15, -4.3], [x + 0.65, 1.15, -4.3], 0.07, AH, { n: 10 }); K.yuzey((u, v) => { const a = (v - 0.5) * 3.4; return [x + (u - 0.5) * 0.9, 1.12 + Math.cos(a) * 0.16 - Math.max(0, Math.abs(a) - 0.9) * 0.35, -4.3 + Math.sin(a) * 0.2]; }, 18, 18, (u, v) => { const k = Math.min(u, 1 - u, v, 1 - v); return k < 0.07 ? ALT : Math.hypot(((u * 4) % 1) - 0.5, ((v * 5) % 1) - 0.5) < 0.22 ? ALT : x < 0 ? "#8a1f3c" : "#1f5a5c"; }); }
    for (const x of [-5.25, -1.75, 1.75, 5.25]) { M.cubuk([x, 5.1, Z + 0.5], [x, 7, Z + 0.5], 0.015, "#4a4038", { n: 4 }); M.torna([[0.05, 0], [0.16, 0.05], [0.18, 0.3], [0.1, 0.42], [0.02, 0.5]], "#f0c869", { x, y: 4.62, z: Z + 0.5, n: 6 }); }
    this.koyM(S.s, K, M); const D = [["#8a5228", "#2a1a10"], ["#e6dece", "#c9bda4"], ["#33282a", "#15100f"], ["#a8682c", "#e2d2b0"], ["#6b3d20", "#1d140e"]]; [-2, -1, 0, 1].forEach((j, i) => { const F = sadeAt({ renk: D[i][0], yele: D[i][1], sakar: i % 2, hasa: ["#1f5a5c", "#8a1f3c", "#35618a", "#4b2a66"][i] }, 0), g = new T.Group(); g.position.set(j * G + G / 2 - 0.1, 0.05, Z - 1.15); g.rotation.y = 0.25 - i * 0.16; g.scale.setScalar(0.95); S.s.add(g); this.koyM(g, F.K, F.M); });
    this.ahr = C.slice(n); this.yer = ""; this.yerKoy("oda");
  }
  yerKoy(y) { if (this.yer === y) return; this.yer = y; for (const m of this.oda) m.visible = y === "oda"; for (const m of this.ahr) m.visible = y === "ahir"; }
  // ortaya alıp istenen boya getirir
  sigdir(F, boy, y = 0) { let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const k of [F.K, F.M]) for (let i = 0; i < k.p.length; i += 3) for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], k.p[i + j]); b[j] = Math.max(b[j], k.p[i + j]); } const s = boy / Math.max(b[1] - a[1], (b[0] - a[0]) * 1.06, (b[2] - a[2]) * 0.75), c = [0, 1, 2].map(j => (a[j] + b[j]) / 2); for (const k of [F.K, F.M]) for (let i = 0; i < k.p.length; i += 3) for (let j = 0; j < 3; j++) k.p[i + j] = (k.p[i + j] - c[j]) * s + (j === 1 ? y : 0); return F; }
  silah(y, g) {
    const K = new Kalip(), M = new Kalip(); if (y === "kilic") kilicSergi(K, M, g);
    else if (y === "gurz") gurzCiz(K, M, 0, 0, 0.62, 0, g, 1.3); else { yayCiz(K, M, 0, 0, 0, 1); for (let i = 0; i < K.c.length; i += 3) { /* sırlı yay kolu */ const c = new T.Color(g.sir); if (K.p[i + 2] > -0.06 && Math.abs(K.p[i + 1]) < 0.5) { K.c[i] = K.c[i] * 0.3 + c.r * 0.7; K.c[i + 1] = K.c[i + 1] * 0.3 + c.g * 0.7; K.c[i + 2] = K.c[i + 2] * 0.3 + c.b * 0.7; } } if (g.tas) for (const q of [-0.5, -0.18, 0.18, 0.5]) M.boru(0.019, 0.019, 0.03, ALT, { y: q * 0.8, z: -0.02, n: 12 }); sadak(K, M, 0.3, -0.05, -0.05, 1); for (const k of [K, M]) for (const L of [k.p, k.n]) for (let i = 0; i < L.length; i += 3) { const x = L[i]; L[i] = L[i + 2] * 0.94 + x * 0.34; L[i + 2] = L[i + 2] * 0.34 - x * 0.94; } }
    return { K, M };
  }
  parca(t, g, o) {
    const K = new Kalip(), M = new Kalip(); if (t === "bas") basCiz(K, M, { bas: g.bas, sor: { ...o.sor } }, 1); else if (t === "sorguc") sorguc3(K, M, 0, 0, 0, g, 2);
    else if (t === "kurk") { const F = padAyakta({ ...o, kurk: g.kurk, desen: 0, renk: "#5a2030", kil: null, kol: 0, zirh: 0 }, 1); return this.kirp(F, 1.02, 1.5); } else if (t === "kaftan") return this.kirp(padAyakta({ ...o, ...g, kil: null, zirh: 0, kurk: 0 }, 1), 0, 1.47); else if (t === "zirh") return this.kirp(padAyakta({ ...o, zirh: g.zirh, zal: g.altin, kil: null, kurk: 0, desen: 0, kol: 0 }, 1), 0.72, 1.47); else return this.silah(t, g);
    return { K, M };
  }
  // yalnız iki yükseklik arasındaki üçgenleri bırakır
  kirp(F, a, b) { for (const k of [F.K, F.M]) { const I = []; for (let i = 0; i < k.i.length; i += 3) { const y = (k.p[k.i[i] * 3 + 1] + k.p[k.i[i + 1] * 3 + 1] + k.p[k.i[i + 2] * 3 + 1]) / 3; if (y >= a && y <= b) I.push(k.i[i], k.i[i + 1], k.i[i + 2]); } k.i = I; for (let i = 1; i < k.p.length; i += 3) k.p[i] = Math.max(a - 0.03, Math.min(b + 0.03, k.p[i])); } return F; }
  resimEsya(t, g, o) { return this.resim({ zemin: o.zemin, hazir: () => this.sigdir(this.parca(t, g, o), 0.74, 1.6) }); }
  resimAt(a, zemin) { return this.resim({ zemin, hazir: () => this.sigdir(sadeAt(a), 0.86, 1.58) }); }
  resimYol(id, zemin) { return this.resim({ zemin, hazir: () => this.sigdir(yoldas3(id), 0.78, 1.6) }); }
  goster(o) {
    const no = JSON.stringify(o); if (no === this.no) return; const ilk = !this.no || this.tur !== o.tur; this.no = no; this.tur = o.tur; this.bosalt(); this.gir = this.az || !ilk && o.tur !== "silah" ? 1 : 0; this.yerKoy(o.tur === "ahir" ? "ahir" : "oda"); const kay = o.sag || 0, K = new Kalip(), M = new Kalip(), kah = F => this.G.push(...this.koyM(this.kah, F.K, F.M)), son = (u, e, y, d, x = {}) => { this.G.push(...this.koyM(this.S.s, K, M)); this.gorus({ uzak: u, egim: e, y, x: kay * u, golge: 8, ...x }); if (ilk) this.don = this.donH = d; };
    if (o.tur === "giy" || o.tur === "yuz") {
      kah(padAyakta(o.gor, 1)); if (o.gor.yol && o.tur === "giy") { const F = yoldas3(o.gor.yol), b = BOY3[o.gor.yol], x = new T.Group(); x.position.set(0.86, 0.212, 0.5); x.scale.setScalar(b); x.rotation.y = -0.25; this.S.s.add(x); this.G.push(...this.koyM(x, F.K, F.M)); }
      for (const x of [-1, 1]) this.bayrak(K, M, x * 2.1 - (x > 0 ? 0 : 1.15), -1.8, "#a2263f"); if (o.tur === "yuz") son(1.9, 0.05, 1.86, 0.3); else if (o.yak) son(2.5, 0.06, 1.78, 0.3); else son(4.7, 0.08, 1.2, 0.3);
    } else if (o.tur === "silah") {
      const F = this.sigdir(this.silah(o.y, o.g), 1.25, 1.32), T1 = new Kalip(), M1 = new Kalip(); T1.boru(0.34, 0.42, 0.1, "#8a1f3c", { y: 0.06, n: 40 }); M1.ekle(new T.TorusGeometry(0.38, 0.02, 8, 48), ALT, { y: 0.1, rx: Math.PI / 2 }); M1.torna([[0.13, 0.1], [0.05, 0.16], [0.03, 0.3], [0.03, 0.52], [0.09, 0.58], [0.1, 0.62], [0.02, 0.64]], ALT, { n: 22 }); kah(F); kah({ K: T1, M: M1 });
      // dökümhane köşesi: örs, çekiç, mangal
      K.boru(0.34, 0.4, 0.62, AH, { x: -2.6, y: 0.31, z: -1.2, n: 16 }); M.kutu(0.66, 0.2, 0.26, "#565d64", { x: -2.6, y: 0.74, z: -1.2, ry: 0.3 }); M.ekle(new T.ConeGeometry(0.1, 0.4, 14), "#565d64", { x: -3.04, y: 0.76, z: -1.06, rz: Math.PI / 2, rx: 0.3 }); K.cubuk([-2.5, 0.9, -1.1], [-2.0, 0.98, -0.95], 0.02, "#8a6236", { n: 8 }); M.kutu(0.12, 0.13, 0.24, "#4a5157", { x: -2.52, y: 0.92, z: -1.1, ry: 0.4 }); M.torna([[0.42, 0.34], [0.5, 0.56], [0.52, 0.6]], "#b0733a", { x: 2.7, y: 0, z: -1.3, n: 26 }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; M.cubuk([2.7 + Math.sin(a) * 0.4, 0, -1.3 + Math.cos(a) * 0.4], [2.7 + Math.sin(a) * 0.36, 0.4, -1.3 + Math.cos(a) * 0.36], 0.03, "#8a5a2c", { n: 7 }); } const r = rasgele(5); for (let i = 0; i < 34; i++) { const a = r() * TAU, b = Math.sqrt(r()) * 0.42; K.kure(0.07, ["#ff7a2a", "#3a2a24", "#ffb648", "#5a2a1c"][i % 4], { x: 2.7 + Math.sin(a) * b, y: 0.56 + r() * 0.05, z: -1.3 + Math.cos(a) * b, n: 7, m: 5 }); } son(4.1, 0.1, 1.24, 0.2);
    } else if (o.tur === "ahir") { if (o.bin) { const F = padAtli({ ...o.gor, at: o.at }, 1); kah(F.A); kah(F); son(6.3, 0.12, 1.5, 1.15); } else { kah(sadeAt({ ...o.at, adim: 1 })); son(5.5, 0.12, 1.24, 1.15); } }
    else if (o.tur === "yoldas") {
      const F = yoldas3(o.id), b = BOY3[o.id] * 1.5, L = this.koyM(this.kah, F.K, F.M); for (const m of L) { m.scale.setScalar(b * 0.92); m.position.y = o.id === "sahin" ? 0 : 0.16; } this.G.push(...L);
      if (o.id !== "sahin") { const T1 = new Kalip(), M1 = new Kalip(); T1.kure(0.78, "#8a1f3c", { y: 0.1, sy: 0.14, n: 44, m: 16 }); M1.ekle(new T.TorusGeometry(0.775, 0.018, 8, 64), ALT, { y: 0.1, rx: Math.PI / 2 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + 0.78; M1.kure(0.045, ALT, { x: Math.sin(a) * 0.8, y: 0.09, z: Math.cos(a) * 0.8, n: 12, m: 9 }); for (let j = 0; j < 7; j++) M1.cubuk([Math.sin(a) * 0.82, 0.08, Math.cos(a) * 0.82], [Math.sin(a + (j - 3) * 0.03) * 0.95, 0.02, Math.cos(a + (j - 3) * 0.03) * 0.95], 0.006, ALT, { n: 4 }); } kah({ K: T1, M: M1 }); } else { const T1 = new Kalip(), M1 = new Kalip(); T1.boru(0.4, 0.44, 0.02, "#1f5a5c", { y: 0.01, n: 40 }); kah({ K: T1, M: M1 }); }
      son({ kedi: 3.3, pars: 4.2, tazi: 4.1, sahin: 3.7 }[o.id], 0.13, { kedi: 0.86, pars: 1.1, tazi: 1.05, sahin: 1.05 }[o.id], 0.45);
    }
  }
}
