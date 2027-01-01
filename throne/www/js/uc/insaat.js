// Yapı takımı: her parça bir "sıra" (0–1) taşır; iş ilerledikçe sırası gelen parça yerine konur. Aynı ilerleme hep aynı resmi verir.
// Duvar tek tek taştan (kopya), kemer, kubbe, minare ve çatı birleşik kalıptan çıkar. Ölçü metre; ön yüz +z.
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
import { rasgele, k01 } from "./sahne.js";
const TAU = Math.PI * 2, TAS = ["#e3d3ac", "#d9c79d", "#eadcb8", "#d2be92", "#dfcda4"], KURSUN = "#8296a6", KURSUN2 = "#93a7b6", ALTIN = "#e0b04a", TUGLA = "#b9764f", AHSAP = "#8a5a30", CAM = "#37454f", KIREMIT = "#a2523c", KOYU = "#3a2c22";
let DOKU = null, DOKU_S = null;
// taşın kenarındaki derz ve ince pürüz; renk kopyadan gelir
function tasDoku(S) {
  if (DOKU && DOKU_S === S) return DOKU; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = rasgele(5); g.fillStyle = "#fff"; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 260; i++) { const v = 215 + r() * 40; g.fillStyle = `rgba(${v},${v},${v},.7)`; g.fillRect(r() * 64, r() * 64, 2 + r() * 6, 1 + r() * 3); } g.strokeStyle = "rgba(96,76,52,.62)"; g.lineWidth = 3; g.strokeRect(0.5, 0.5, 63, 63); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; DOKU_S = S; return (DOKU = t);
}
export class Insaat {
  // p: ilerleme 0–1; bit: bitti (iskele kalkar, kaplama tamam); kis: kar; kaba: zayıf telefonda iri taş
  constructor(p, { bit = false, kis = false, kaba = false, td = 1, ol = 1 } = {}) { this.p = bit ? 2 : p; this.bit = bit; this.kis = kis; this.kaba = kaba; this.r = rasgele(td); this.K = new Kalip(); this.B = []; this.isk = []; this.yer = []; this.ol = ol; this.M = new T.Matrix4(); this.D = [0, 0, 0, 0]; }
  var(t) { return this.p >= t; }
  // t0–t1 arasında ne kadarı yapıldı
  k(t0, t1) { return this.p >= t1 ? 1 : this.p <= t0 ? 0 : (this.p - t0) / (t1 - t0); }
  // ara iş: yalnız yapım sürerken görünen parça (iskele, kalıp)
  ara(t0, t1) { return !this.bit && this.p >= t0 && this.p < t1; }
  // Duvar: a[x,z] → b[x,z]; delik: { u (ortası, m), w, y, h, kemer } taşsız kalır. dis: dışa bakan yan (+1 sağ)
  duvar(a, b, y0, y1, t0, t1, { kal = 1.2, delik = [], renk = TAS, en = 1.7, boy = 0.86, cam = 1, disli = 0.35, seri = null } = {}) {
    if (this.p < t0) return this; if (this.kaba) { en *= 1.5; boy *= 1.5; } const L = Math.hypot(b[0] - a[0], b[1] - a[1]), yn = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, sira = Math.max(1, Math.round((y1 - y0) / boy)), h = (y1 - y0) / sira, n = Math.max(1, Math.round(L / en)), w = L / n;
    // ilerleyen duvarın başı düz değildir: kolon kolon alçalır yükselir
    const dal = u => 0.5 + 0.5 * Math.sin(u * 0.33 + a[0] * 1.7 + a[1]) * Math.cos(u * 0.13 + 2);
    for (let j = 0; j < sira; j++) for (let i = j % 2 ? 0 : -1; i < n; i++) {
      let x0 = (i + (j % 2 ? 0 : 0.5)) * w, x1 = x0 + w; x0 = Math.max(0, x0); x1 = Math.min(L, x1); if (x1 - x0 < 0.1) continue; const r = this.r(), y = y0 + (j + 0.5) * h, kk = this.parcala(x0, x1, y, h, delik), sr = j / sira;
      if (this.p < t0 + (t1 - t0) * k01(sr * (1 - disli) + dal((x0 + x1) / 2) * disli * Math.min(1, sr * 4 + 0.15) + r * 0.03)) continue;
      for (const [q0, q1] of kk) { const m = (q0 + q1) / 2; this.B.push([a[0] + ux * m, y, a[1] + uz * m, yn, q1 - q0, h, kal * (0.985 + r * 0.03), seri && j % 3 === 2 ? seri[Math.floor(r * seri.length)] : renk[Math.floor(r * renk.length)]]); }
    }
    for (const d of delik) if (cam && this.p >= t1 + 0.12 * (1 - t1)) { const m = d.u; this.parca(a[0] + ux * m, 0, a[1] + uz * m, yn, K => { if (d.w < 3.2) { K.kutu(d.w * 1.02, d.h - (d.kemer ? d.w * 0.42 : 0), kal * 0.25, d.kapi ? "#5b3418" : CAM, { y: d.y + (d.h - (d.kemer ? d.w * 0.42 : 0)) / 2 }); if (d.kemer) K.ekle(new T.CylinderGeometry(d.w * 0.5, d.w * 0.5, kal * 0.25, 10), d.kapi ? "#5b3418" : CAM, { y: d.y + d.h - d.w * 0.5, rx: Math.PI / 2 }); } }); }
    return this;
  }
  // taşı açıklıktan artan parçalara böler
  parcala(x0, x1, y, h, delik) { let L = [[x0, x1]]; for (const d of delik) { const ust = d.y + d.h; if (y + h * 0.3 < d.y || y - h * 0.3 > ust) continue; let g = d.w / 2; if (d.kemer) { const e = y - (ust - g); if (e > 0) g = Math.sqrt(Math.max(0, g * g - e * e)); } if (g < 0.15) continue; const C = []; for (const [a, b] of L) { if (b <= d.u - g || a >= d.u + g) C.push([a, b]); else { if (d.u - g - a > 0.12) C.push([a, d.u - g]); if (b - d.u - g > 0.12) C.push([d.u + g, b]); } } L = C; } return L; }
  // yerel parça: f kalıba orijinde çizer, sonra taşınır
  parca(x, y, z, yn, f) { const K = new Kalip(); f(K); const c = Math.cos(yn), s = Math.sin(yn), t0 = this.K.p.length / 3, H = this.K; for (let i = 0; i < K.p.length; i += 3) { const a = K.p[i], b = K.p[i + 2], n = K.n[i], m = K.n[i + 2]; H.p.push(x + a * c + b * s, y + K.p[i + 1], z - a * s + b * c); H.n.push(n * c + m * s, K.n[i + 1], m * c - n * s); H.c.push(K.c[i], K.c[i + 1], K.c[i + 2]); } for (const v of K.b) H.b.push(v); for (const v of K.i) H.i.push(v + t0); return this; }
  // Kutu gövdeli dört duvar; yüz: { on, arka, sag, sol } açıklıkları
  oda(x, z, w, d, y0, y1, t0, t1, o = {}) { const g = w / 2, e = d / 2, F = o.yuz || {}, q = { ...o }; delete q.yuz; this.duvar([x - g, z + e], [x + g, z + e], y0, y1, t0, t1, { ...q, delik: F.on || [] }); this.duvar([x + g, z + e], [x + g, z - e], y0, y1, t0 + 0.01, t1, { ...q, delik: F.sag || [] }); this.duvar([x + g, z - e], [x - g, z - e], y0, y1, t0 + 0.02, t1, { ...q, delik: F.arka || [] }); this.duvar([x - g, z - e], [x - g, z + e], y0, y1, t0 + 0.01, t1, { ...q, delik: F.sol || [] }); if (this.var(t1)) this.silme(x, y1, z, w + 1.6, d + 1.6); return this; }
  silme(x, y, z, w, d, yn = 0) { return this.parca(x, y, z, yn, K => { const q = 1.9, L = d > 7 ? [[w, q, 0, (d - q) / 2], [w, q, 0, (q - d) / 2], [q, d - q * 2, (w - q) / 2, 0], [q, d - q * 2, (q - w) / 2, 0]] : [[w, d, 0, 0]]; for (const [a, b, X, Z] of L) { K.kutu(a, 0.5, b, "#efe3c4", { y: 0.1, x: X, z: Z }); if (this.kis) K.kutu(a * 0.99, 0.24, b * 0.99, "#f3f7fa", { y: 0.42, x: X, z: Z }); } }); }
  dam(x, y, z, w, d, t) { if (this.var(t)) this.parca(x, y, z, 0, K => K.kutu(w, 0.5, d, this.kis ? "#eef3f6" : KURSUN)); return this; }
  // Kemer: taş taş iki yandan kapanır; altında ahşap kalıp durur
  kemer(x, y, z, r, yn, t0, t1, { kal = 1.3, der = 1.5, renk = null, kalip = true } = {}) {
    if (this.p < t0 - 0.05) return this; const n = Math.max(7, Math.round(r * 2.6)) | 1, k = this.k(t0, t1); this.parca(x, y, z, yn, K => {
      if (kalip && this.ara(t0 - 0.05, t1 + 0.06)) { for (let i = 0; i < 8; i++) { const a = Math.PI * i / 8, b = Math.PI * (i + 1) / 8, R = r * 0.96; K.cubuk([Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos(b) * R, Math.sin(b) * R, 0], 0.16, AHSAP, { n: 4 }); K.cubuk([0, 0, 0], [Math.cos(a) * R, Math.sin(a) * R, 0], 0.1, "#7a4f2a", { n: 4 }); } K.cubuk([-r, 0, 0], [r, 0, 0], 0.17, AHSAP, { n: 4 }); }
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, s = Math.min(u, 1 - u) * 2; if (s > k && k < 1) continue; const a = Math.PI * u, R = r + kal / 2; K.kutu(Math.PI * (r + kal * 0.6) / n * 0.985, kal, der, renk ? renk[i % 2] : TAS[i * 3 % 5], { x: Math.cos(a) * R, y: Math.sin(a) * R, rz: a - Math.PI / 2 }); }
    }); return this;
  }
  // Yuvarlak kasnak: pencereli; n köşeli
  kasnak(x, y, z, r, h, t0, t1, { n = 24, pen = 1, renk = TAS } = {}) {
    const k = this.k(t0, t1); if (!k) return this; const s = Math.max(2, Math.round(h / 0.9)), e = Math.max(1, Math.round(s * k)); this.parca(x, y, z, 0, K => { for (let j = 0; j < e; j++) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, w = TAU * r / n, pc = pen && i % 2 === 0 && j > s * 0.12 && j < s * 0.82; if (pc && !this.var(t1)) continue; K.kutu(w * 1.03, h / s * 1.005, 1, pc ? CAM : renk[(i * 7 + j * 3) % renk.length], { x: Math.sin(a) * (r - (pc ? 0.25 : 0)), z: Math.cos(a) * (r - (pc ? 0.25 : 0)), y: (j + 0.5) * h / s, ry: a }); } if (k >= 1) { K.boru(r + 0.8, r + 0.7, 0.45, "#efe3c4", { y: h, n }); } }); return this;
  }
  // Kubbe: önce tuğla halka halka kapanır (t0–t1), sonra kurşun iner (t1–t2), en son alem. yar: yarım kubbe (arkası düz), yn baktığı yön
  kubbe(x, y, z, r, t0, t1, t2, { bas = 0.86, n = 24, yar = 0, yn = 0, alem = 1 } = {}) {
    const k = this.k(t0, t1); if (!k) return this; const ks = this.k(t1, t2), hal = Math.max(5, Math.round(r * 0.9)), e = Math.max(1, Math.ceil(hal * k)), A = yar ? Math.PI : TAU, a0 = yar ? -Math.PI / 2 : 0, N = yar ? Math.ceil(n / 2) : n;
    this.parca(x, y, z, yn, K => { for (let j = 0; j < e; j++) { const f0 = Math.PI / 2 * j / hal, f1 = Math.PI / 2 * (j + 1) / hal, kr = j / hal < ks, R = r * (kr ? 1.012 : 1), kar = this.kis && kr && j > hal * 0.42; for (const ton of [0, 1]) K.ekle(dilim(R, bas, f0, f1, a0, A, N, ton), kar ? "#f1f6fa" : kr ? (ton ? KURSUN2 : KURSUN) : ton ? "#c28259" : TUGLA); }
      if (r > 5 && this.ara(t0, t1 + 0.02)) { for (let i = 0; i < (yar ? 5 : 8); i++) { const a = a0 + A * i / (yar ? 4 : 8); K.cubuk([0, 0, 0], [Math.sin(a) * r * 0.5, r * bas * 0.8, Math.cos(a) * r * 0.5], 0.13, AHSAP, { n: 4 }); } if (!yar) K.cubuk([0, 0, 0], [0, r * bas * 1.06, 0], 0.2, AHSAP, { n: 5 }); }
      if (!yar && alem && ks >= 1) this.alem(K, 0, r * bas, 0, Math.max(0.5, r * 0.16)); }); return this;
  }
  alem(K, x, y, z, s) { K.boru(0.07 * s, 0.12 * s, 2.2 * s, ALTIN, { x, y: y + 1.0 * s, z, n: 6 }); for (const [h, r] of [[0.5, 0.36], [1.15, 0.25], [1.65, 0.17]]) K.kure(r * s, ALTIN, { x, y: y + h * s, z, n: 8, m: 6 }); K.ekle(new T.TorusGeometry(0.34 * s, 0.07 * s, 5, 12, TAU * 0.8), ALTIN, { x, y: y + 2.45 * s, z, rz: Math.PI * 0.6 }); }
  // Minare: kaide, pabuç, yivli gövde, şerefeler, petek, külah
  minare(x, z, r, h, t0, t1, { ser = 2, n = 12 } = {}) {
    const k = this.k(t0, t1); if (!k) return this; const ust = h * k, kaide = h * 0.2, pab = h * 0.26, pe = h * 0.84; this.minH = Math.max(this.minH || 0, ust); this.parca(x, 0, z, 0, K => {
      const sr = 1.15; for (let y = 0, i = 0; y < Math.min(ust, kaide); y += sr, i++) K.kutu(r * 2.9, sr * 0.99, r * 2.9, TAS[i * 3 % 5], { y: y + sr / 2 }); if (ust > kaide) K.boru(r, r * 2.05, pab - kaide, TAS[2], { y: (kaide + pab) / 2, n: 4 * 2, ry: 0 });
      const serY = Array.from({ length: ser }, (_, i) => pab + (pe - pab) * (i + 1) / ser - (i === ser - 1 ? 1 : 0)); for (let y = pab, i = 0; y < Math.min(ust, pe); y += sr, i++) K.boru(r * 0.98, r, sr * 1.01, i % 2 ? "#e3d4ae" : "#ddcca4", { y: y + sr / 2, n });
      for (const y of serY) if (ust > y) { K.boru(r * 1.85, r * 1.0, 1.5, "#efe3c4", { y: y - 0.6, n }); K.boru(r * 1.85, r * 1.85, 0.95, "#f3e9cf", { y: y + 0.62, n, acik: 1 }); K.boru(r * 1.7, r * 1.7, 0.1, "#d8c69c", { y: y + 0.2, n }); }
      if (ust > pe) for (let y = pe, i = 0; y < Math.min(ust, h); y += sr, i++) K.boru(r * 0.76, r * 0.78, sr * 1.01, i % 2 ? "#e3d4ae" : "#ddcca4", { y: y + sr / 2, n }); if (k >= 1) { K.boru(0.05, r * 1.12, h * 0.17, this.kis ? "#dfe8ee" : KURSUN, { y: h + h * 0.085, n }); this.alem(K, 0, h * 1.165, 0, r * 0.5); }
    });
    if (this.ara(t0 + 0.03, t1)) { const y0 = Math.max(0, ust - 9), g = r * 2.6, y1 = ust + 2.6; this.parca(x, 0, z, 0, K => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.39, a2 = (i + 1) / 8 * TAU + 0.39; K.cubuk([Math.cos(a) * g, y0, Math.sin(a) * g], [Math.cos(a) * g, y1 + this.r() * 1.2, Math.sin(a) * g], 0.09, AHSAP, { n: 4 }); for (let y = y0 + 0.6; y < y1; y += 2.9) K.cubuk([Math.cos(a) * g, y, Math.sin(a) * g], [Math.cos(a2) * g, y, Math.sin(a2) * g], 0.07, "#7a4f2a", { n: 4 }); } for (let y = y0 + 0.7; y < y1 - 1; y += 2.9) K.ekle(new T.CylinderGeometry(g * 1.04, g * 1.04, 0.12, 8, 1), "#a8743f", { y }); }); this.yer.push([x + g * 0.8, y1 - 2.6, z + g * 0.55, 1], [x - g * 0.6, y1 - 2.6, z + g * 0.75, 1]); } return this;
  }
  // Sütun dizisi ve üstünde küçük kemerler (revak); yön x boyunca
  revak(x0, x1, z, y, n, t0, t1, { h = 5.2, der = 4.6, kub = 1, yn = 0, cx = 0, cz = 0 } = {}) {
    if (this.p < t0) return this; const a = (x1 - x0) / n, R = a / 2 - 0.35, say = Math.ceil((n + 1) * this.k(t0, t0 + (t1 - t0) * 0.35)); this.parca(cx, y, cz, yn, K => { for (let i = 0; i < say; i++) { const X = x0 + i * a; K.boru(0.3, 0.34, h, "#eef0ec", { x: X, y: h / 2, z, n: 9 }); K.kutu(0.95, 0.5, 0.95, "#f5f0df", { x: X, y: h + 0.1, z }); K.kutu(0.9, 0.35, 0.9, "#d8cba6", { x: X, y: 0.17, z }); } });
    for (let i = 0; i < n; i++) { const X = x0 + (i + 0.5) * a, c = Math.cos(yn), s = Math.sin(yn), P = [cx + X * c + z * s, cz - X * s + z * c], Q = [cx + X * c + (z - der / 2) * s, cz - X * s + (z - der / 2) * c]; this.kemer(P[0], y + h + 0.3, P[1], R, yn, t0 + (t1 - t0) * 0.35, t0 + (t1 - t0) * 0.7, { kal: 0.55, der: 0.8, renk: ["#efe6cf", "#b8604a"], kalip: !this.kaba }); if (kub) { if (this.var(t0 + (t1 - t0) * 0.72)) this.parca(Q[0], y + h + R + 1.15, Q[1], yn, K => K.kutu(a, 0.9, der + 0.4, TAS[i % 5])); this.kubbe(Q[0], y + h + R + 1.5, Q[1], Math.min(a, der) * 0.46, t0 + (t1 - t0) * 0.75, t0 + (t1 - t0) * 0.9, t1, { n: 14, bas: 0.72, alem: 0 }); } } return this;
  }
  // Kırma çatı: önce mertekler, sonra kiremit
  cati(x, y, z, w, d, h, t0, t1, { yn = 0, renk = KIREMIT, sac = 1, kir = 0.5 } = {}) {
    if (this.p < t0) return this; const k = this.k(t0, t1), g = w / 2 + sac, e = d / 2 + sac, m = Math.max(0.06, g - e * 2 * kir), tm = this.kis ? ["#eef3f6", "#e2eaef"] : [renk, "#" + new T.Color(renk).multiplyScalar(0.86).getHexString()];
    this.parca(x, y, z, yn, K => { const n = Math.max(3, Math.round(w / 1.6)); if (k < 1) for (let i = 0; i <= n; i++) { const X = -g + 2 * g * i / n, X2 = Math.max(-m, Math.min(m, X)), H = h; for (const s of [-1, 1]) K.cubuk([X, 0, s * e], [X2, H, 0], 0.11, AHSAP, { n: 4 }); } if (k < 1) K.cubuk([-m, h, 0], [m, h, 0], 0.15, AHSAP, { n: 4 });
      if (k > 0.3) { const q = k01((k - 0.3) / 0.7), U = (a, b, c, d2, t) => K.yuzey((u, v) => { const f = v * q, s = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], o = [d2[0] + (c[0] - d2[0]) * u, d2[1] + (c[1] - d2[1]) * u, d2[2] + (c[2] - d2[2]) * u]; return [s[0] + (o[0] - s[0]) * f, s[1] + (o[1] - s[1]) * f, s[2] + (o[2] - s[2]) * f]; }, Math.max(2, n), 3, (u, v) => tm[(Math.round(u * n) + Math.round(v * 3)) % 2]); U([-g, 0, e], [g, 0, e], [m, h, 0], [-m, h, 0]); U([g, 0, -e], [-g, 0, -e], [-m, h, 0], [m, h, 0]); U([g, 0, e], [g, 0, -e], [m, h, -0.05], [m, h, 0.05]); U([-g, 0, -e], [-g, 0, e], [-m, h, 0.05], [-m, h, -0.05]); K.kutu(w + sac * 2, 0.24, d + sac * 2, "#6b4527", { y: -0.06 }); } }); return this;
  }
  baca(x, y, z, r, h, t0, t1, renk = "#d8c8a4") { const k = this.k(t0, t1); if (k) { this.parca(x, y, z, 0, K => { K.boru(r * 0.75, r, h * k, renk, { y: h * k / 2, n: 8 }); if (k >= 1) { K.boru(r * 1.05, r * 0.95, 0.5, "#efe3c4", { y: h, n: 8 }); K.boru(0.05, r * 1.1, r * 1.9, this.kis ? "#eef3f6" : KURSUN, { y: h + r * 1.5, n: 8 }); } }); if (k >= 1) (this.bacalar = this.bacalar || []).push([x, y + h + r, z, r]); } return this; }
  // İskele: a→b cephesinin önünde, duvarla birlikte yükselir. hh(u): o anki boy
  iskele(a, b, h, t0, t1, { uz = 1.5, kat = 3, sik = 3.1 } = {}) {
    if (!this.ara(t0 + 0.015, 1) || this.bit) return this; if (this.p > t1 + 0.14) return this; const H = Math.min(h + 2, 2.5 + (h + 1) * this.k(t0, t1)), L = Math.hypot(b[0] - a[0], b[1] - a[1]), yn = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), n = Math.max(1, Math.round(L / sik)), w = L / n, ks = Math.max(1, Math.floor(H / kat)), c = Math.cos(yn), s = Math.sin(yn);
    this.parca(a[0], 0, a[1], yn, K => { for (let i = 0; i <= n; i++) { K.cubuk([i * w, 0, uz + 1.3], [i * w + (this.r() - 0.5) * 0.2, H + 0.6 + this.r() * 1.4, uz + 1.3], 0.085, AHSAP, { n: 4 }); K.cubuk([i * w, 0, uz], [i * w, H + this.r() * 0.8, uz], 0.075, "#7a4f2a", { n: 4 }); if (!this.kaba) for (let j = 1; j <= ks; j++) K.cubuk([i * w, j * kat - 0.15, uz - 0.7], [i * w, j * kat - 0.15, uz + 1.6], 0.06, "#7a4f2a", { n: 4 }); }
      for (let j = 1; j <= ks; j++) { const a0 = this.r() < 0.25 ? w : 0, b0 = this.r() < 0.25 ? L - w : L; K.kutu(b0 - a0, 0.13, 1.35, j % 2 ? "#a8743f" : "#9a6836", { x: (a0 + b0) / 2, y: j * kat, z: uz + 0.65 }); K.cubuk([0, j * kat + 1, uz + 1.35], [L, j * kat + 1, uz + 1.35], 0.05, AHSAP, { n: 4 }); }
      for (let i = 0; i < n; i += 2) for (let j = 0; j < ks; j += 1) if ((i / 2 + j) % 2 === 0) K.cubuk([i * w, j * kat, uz + 1.42], [Math.min(L, (i + 1) * w), (j + 1) * kat, uz + 1.42], 0.05, "#7a4f2a", { n: 4 });
      if (n > 2) for (let j = 0; j < ks; j++) { const x = (j % 2 ? 0.7 : 0.35) * L; for (const q of [-0.22, 0.22]) K.cubuk([x + q, j * kat, uz + 1.9], [x + q + 0.5, (j + 1) * kat + 0.7, uz + 1.5], 0.045, "#c08a4c", { n: 4 }); } });
    for (let j = 1; j <= ks; j++) for (let q = 0; q < (L > 12 ? 2 : 1); q++) { const u = (0.12 + this.r() * 0.76) * L, z = uz + 0.7; this.yer.push([a[0] + u * c + z * s, j * kat + 0.07, a[1] - u * s + z * c, 1]); } return this;
  }
  // vinç: iki bacaklı direk, makara; ipi sahne sallar
  vinc(x, z, h, yn, t0, t1) { if (!this.ara(t0, t1)) return this; this.parca(x, 0, z, yn, K => { for (const s of [-1, 1]) K.cubuk([s * 2.1, 0, 0], [0, h, 3.2], 0.17, AHSAP, { n: 5 }); for (let i = 1; i < 6; i++) { const k = i / 6; K.cubuk([-2.1 * (1 - k), h * k, 3.2 * k], [2.1 * (1 - k), h * k, 3.2 * k], 0.09, "#7a4f2a", { n: 4 }); } K.cubuk([0, h, 3.2], [0, 0, -6.5], 0.05, "#c9b283", { n: 3 }); K.cubuk([-0.9, 0.9, -1], [0.9, 0.9, -1], 0.3, "#9a6836", { n: 7 }); for (const s of [-1, 1]) K.ekle(new T.TorusGeometry(0.95, 0.09, 4, 12), AHSAP, { x: s * 1.05, y: 0.95, z: -1, ry: Math.PI / 2 }); K.kure(0.28, KOYU, { y: h - 0.2, z: 3.2, n: 6, m: 5 }); }); const c = Math.cos(yn), s = Math.sin(yn); (this.ipler = this.ipler || []).push([x + 3.2 * s, h - 0.3, z + 3.2 * c]); this.yer.push([x - 1.6 * c - 1.4 * s, 0, z + 1.6 * s - 1.4 * c, 2]); return this; }
  // sahneye koyar; dönen kök kaldırılınca hepsi gider
  koy(S) {
    const g = new T.Group(), B = this.B, gl = !!S.K.golge; if (B.length) { const G = new T.BoxGeometry(1, 1, 1), m = new T.InstancedMesh(G, new T.MeshLambertMaterial({ map: tasDoku(S) }), B.length), X = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), C = new T.Color(), P = new T.Vector3(), O = new T.Vector3(); B.forEach((b, i) => { X.compose(P.set(b[0], b[1], b[2]), q.setFromEuler(e.set(0, b[3], 0)), O.set(b[4], b[5], b[6])); m.setMatrixAt(i, X); m.setColorAt(i, C.set(b[7])); }); m.castShadow = m.receiveShadow = gl; m.frustumCulled = false; g.add(m); }
    if (this.K.p.length) { const m = new T.Mesh(this.K.bitir(), new T.MeshLambertMaterial({ vertexColors: true })); m.castShadow = m.receiveShadow = gl; m.frustumCulled = false; g.add(m); } S.s.add(g); g.at = () => { S.s.remove(g); g.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) { n.material.map = null; n.material.dispose(); } if (n.isInstancedMesh) n.dispose(); }); }; return g;
  }
}
// kubbe halkasının iki tonlu dilimleri (kurşun şeritleri gibi görünür)
function dilim(r, bas, f0, f1, a0, A, n, ton) { const P = [], N = [], I = []; for (let i = ton; i < n; i += 2) { const b0 = a0 + A * i / n, b1 = a0 + A * (i + 1) / n, t = P.length / 3; for (const f of [f0, f1]) for (const b of [b0, b1]) { const c = Math.cos(f), s = Math.sin(f); P.push(Math.sin(b) * c * r, s * r * bas, Math.cos(b) * c * r); N.push(Math.sin(b) * c, s / bas, Math.cos(b) * c); } I.push(t, t + 1, t + 2, t + 2, t + 1, t + 3); } const G = new T.BufferGeometry(); G.setAttribute("position", new T.BufferAttribute(new Float32Array(P), 3)); G.setAttribute("normal", new T.BufferAttribute(new Float32Array(N), 3)); G.setIndex(I); return G; }
