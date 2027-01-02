// Sefer haritası (2.77): oyunun gerçek şehir yerlerinden kurulan kabartma dünya. Ordular taş, yollar şerit olarak durur.
// Yalnız çizer: kuralı, kaydı ve zamanı bilmez. Ne çizileceğini ordular.js söyler. Ölçü: 1 birim = haritanın 10 pikseli.
import { kaynakKalip, arabaKalip } from "./kaynak3.js";
import * as T from "./three.js";
import { Sahne, HAVA, rasgele, yum, kar } from "./sahne.js";
import { Kalip } from "./kalip.js";
import { asker, atli, kadirga, kalyon } from "./asker3.js";
import { WW, WH, LAND, HOLES, MTN, FORESTS, RIVERS, DESERT } from "../world.js";

HAVA.harita = { ust: "#9cc3cf", orta: "#e9dcb8", alt: "#dccb9f", gr: "#ffe9bd", gun: "#ffe9c4", gk: 2.5, gs: "#f3f6ff", gy: "#a58f62", sk: 1.55, sis: "#dccb9f", sisY: 130, sisU: 330, bulut: 0.3, yon: [-0.62, 0.62, 0.34] };
export const X = x => (x - WW / 2) / 10, Z = y => (y - WH / 2) / 10;
const S = 2, GW = WW / S, GH = Math.ceil(WH / S), TAU = Math.PI * 2, tuval = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const gur = (x, y) => { const a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return kar(kar(h2(a, b), h2(a + 1, b), u), kar(h2(a, b + 1), h2(a + 1, b + 1), u), v); };
const gur3 = (x, y) => gur(x, y) * 0.55 + gur(x * 2.1 + 7, y * 2.1) * 0.3 + gur(x * 4.3, y * 4.3 + 3) * 0.15;
const cizgi = (c, p, k) => { p.forEach(([x, y], i) => i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k)); };

// ---- arazi: kıyıya uzaklık, dağ, şehir düzlüğü
function karaMaske() {
  const cv = tuval(GW, GH), c = cv.getContext("2d", { willReadFrequently: true }); c.fillStyle = "#fff"; c.beginPath(); for (const p of [LAND[0], ...HOLES]) { cizgi(c, p, 1 / S); c.closePath(); } c.fill("evenodd"); c.beginPath(); for (const p of LAND.slice(1)) { cizgi(c, p, 1 / S); c.closePath(); } c.fill();
  const D = c.getImageData(0, 0, GW, GH).data, M = new Uint8Array(GW * GH); for (let i = 0; i < M.length; i++) M[i] = D[i * 4 + 3] > 127 ? 1 : 0; return M;
}
function uzaklik(M, hedef) {
  const D = new Float32Array(M.length), q = 1.4142; for (let i = 0; i < M.length; i++) D[i] = M[i] === hedef ? 0 : 999;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x; let v = D[i]; if (x) v = Math.min(v, D[i - 1] + 1); if (y) { v = Math.min(v, D[i - GW] + 1); if (x) v = Math.min(v, D[i - GW - 1] + q); if (x < GW - 1) v = Math.min(v, D[i - GW + 1] + q); } D[i] = v; }
  for (let y = GH - 1; y >= 0; y--) for (let x = GW - 1; x >= 0; x--) { const i = y * GW + x; let v = D[i]; if (x < GW - 1) v = Math.min(v, D[i + 1] + 1); if (y < GH - 1) { v = Math.min(v, D[i + GW] + 1); if (x) v = Math.min(v, D[i + GW - 1] + q); if (x < GW - 1) v = Math.min(v, D[i + GW + 1] + q); } D[i] = v; }
  return D;
}
function araziKur(sehir) {
  const M = karaMaske(), ic = uzaklik(M, 0), dis = uzaklik(M, 1), U = new Float32Array(M.length), Y = new Float32Array(M.length), DG = new Float32Array(M.length);
  for (const [mx, my] of MTN) { const r = 19, cx = mx / S, cy = my / S; for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(GH, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r * 1.3)); x < Math.min(GW, cx + r * 1.3); x++) { const k = 1 - Math.hypot((x - cx) / 1.3, y - cy) / r; if (k > 0) { const s = Math.pow(1 - Math.abs(gur(x * 0.13, y * 0.13) * 2 - 1), 1.6), v = Math.pow(k, 1.25) * (0.35 + s * 1.9 + gur(x * 0.4, y * 0.4) * 0.45); const i = y * GW + x; DG[i] = Math.max(DG[i], v); } } }
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = y * GW + x, u = U[i] = M[i] ? ic[i] - 0.5 : 0.5 - dis[i]; DG[i] *= yum(u / 6); Y[i] = u > 0 ? 0.06 + 0.3 * yum(u / 5) + gur3(x * 0.055, y * 0.055) * 0.5 * yum(u / 16) + DG[i] : -0.02 - 1.1 * yum(-u / 9); }
  for (const s of sehir) {   // şehrin altı düz olur; küçük adalar da böylece sudan çıkar
    const cx = s.x / S, cy = s.y / S, r = 8, c = Math.min(GW * GH - 1, Math.round(cy) * GW + Math.round(cx)), h = Math.max(0.34, Math.min(0.8, Y[c]));
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(GH - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(GW - 1, cx + r); x++) { const d = Math.hypot(x - cx, y - cy), i = y * GW + x, k = yum(1.45 - d / (U[i] > 0 ? r * 0.72 : 3.4)); Y[i] = kar(Y[i], h, k); DG[i] *= 1 - k; if (k > 0.5 && U[i] < 0.6) U[i] = 0.6; }
  }
  return { U, Y, DG };
}

// ---- boya: iklim, orman, ırmak, yol, sahip rengi
const C3 = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], kr3 = (a, b, k) => [kar(a[0], b[0], k), kar(a[1], b[1], k), kar(a[2], b[2], k)];
const R = { kuzey: C3("#7f9a62"), ilik: C3("#93ab5c"), ege: C3("#a9b16a"), bozkir: C3("#c6bd78"), kum: C3("#e0c48c"), kum2: C3("#d3ad72"), tas: C3("#9c8a72"), kar: C3("#f4f3ee"), kiyi: C3("#ead9a8"), dip: C3("#3f8f88") };
function zeminBoya(A, kenar, yollar) {
  const im = new ImageData(GW, GH), D = im.data, sm = (a, b, v) => yum((v - a) / (b - a));
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const i = y * GW + x, X0 = x * S, Y0 = y * S, n = gur3(x * 0.03, y * 0.03), m = gur3(x * 0.16 + 40, y * 0.16), yy = Y0 + (n - 0.5) * 150; let c = kr3(R.kuzey, R.ilik, sm(120, 330, yy)); c = kr3(c, R.ege, sm(400, 560, yy));
    c = kr3(c, R.bozkir, sm(860, 1150, X0) * sm(250, 370, yy) * (1 - sm(470, 560, yy))); c = kr3(c, R.kum, Math.max(sm(660, 790, yy), sm(1130, 1330, X0 + (n - 0.5) * 160) * sm(470, 600, yy))); c = kr3(c, R.kum2, sm(0.5, 0.75, m) * sm(760, 900, yy) * 0.7);
    const g = A.DG[i]; if (g > 0.12) { c = kr3(c, R.tas, sm(0.12, 0.8, g) * 0.85); c = kr3(c, R.kar, sm(1.15 + yy * 0.0011, 1.75 + yy * 0.0011, g + m * 0.25)); }
    c = kr3(R.kiyi, c, sm(0.2, 3.2, A.U[i])); if (A.U[i] < 0) c = R.dip; const t = 0.9 + m * 0.2; D[i * 4] = c[0] * t; D[i * 4 + 1] = c[1] * t; D[i * 4 + 2] = c[2] * t; D[i * 4 + 3] = 255;
  }
  const kc = tuval(GW, GH); kc.getContext("2d").putImageData(im, 0, 0); const cv = tuval(kenar, Math.round(kenar * WH / WW)), c = cv.getContext("2d"), k = kenar / WW; c.imageSmoothingQuality = "high"; c.drawImage(kc, 0, 0, cv.width, cv.height); c.lineCap = c.lineJoin = "round";
  for (const [w, r] of [[20, "rgba(112,142,66,.2)"], [11, "rgba(104,138,62,.26)"], [4.2, "#4f8f93"], [2.2, "#7fbcb6"]]) { c.strokeStyle = r; c.lineWidth = w * k; for (const p of RIVERS) { c.beginPath(); p.forEach(([x, y], i) => i ? c.quadraticCurveTo(p[i - 1][0] * k, p[i - 1][1] * k, (x + p[i - 1][0]) / 2 * k, (y + p[i - 1][1]) / 2 * k) : c.moveTo(x * k, y * k)); c.lineTo(p[p.length - 1][0] * k, p[p.length - 1][1] * k); c.stroke(); } }
  c.setLineDash([3.2 * k, 3.4 * k]); c.lineWidth = 1.1 * k; c.strokeStyle = "rgba(92,62,34,.5)"; c.beginPath(); for (const [a, b] of yollar) { c.moveTo(a[0] * k, a[1] * k); c.lineTo(b[0] * k, b[1] * k); } c.stroke(); return cv;
}
// sahip(x, y) → { c: renk, b: benim mi, k: anahtar } ya da null
function sahipBoya(hedef, zemin, A, sahip) {
  const im = new ImageData(GW, GH), D = im.data, L = new Array(GW * GH); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) L[y * GW + x] = A.U[y * GW + x] > 0 ? sahip(x * S + 1, y * S + 1) : null;
  for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) { const i = y * GW + x, o = L[i]; if (!o) continue; let sn = false; for (const j of [i - 1, i + 1, i - GW, i + GW]) if (L[j] && L[j].k !== o.k) sn = true; const r = o.c, q = i * 4; if (sn) { D[q] = o.b ? 150 : r[0] * 0.42; D[q + 1] = o.b ? 22 : r[1] * 0.42; D[q + 2] = o.b ? 24 : r[2] * 0.42; D[q + 3] = o.b ? 235 : 190; } else { D[q] = r[0]; D[q + 1] = r[1]; D[q + 2] = r[2]; D[q + 3] = o.b ? 40 : 54; } }
  const kc = tuval(GW, GH); kc.getContext("2d").putImageData(im, 0, 0); const c = hedef.getContext("2d"); c.drawImage(zemin, 0, 0); c.imageSmoothingQuality = "high"; c.drawImage(kc, 0, 0, hedef.width, hedef.height);
}

// ---- kalıplar
const DUVAR = "#efe2c2", DAM = "#b4492f", TAS = "#cdbd98", ALTIN = "#e0b04a", KURSUN = "#7f97a0";
function evler(K, r, n, ic, dis) { for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.5, d = kar(ic, dis, r()), w = 0.13 + r() * 0.06, h = 0.1 + r() * 0.07, o = { x: Math.cos(a) * d, z: Math.sin(a) * d, ry: a + r() }; K.kutu(w, h, w * 1.3, DUVAR, { ...o, y: h / 2 }); K.boru(0.005, w * 0.86, 0.08, r() < 0.3 ? "#9a3d28" : DAM, { ...o, y: h + 0.04, n: 4, ry: o.ry + Math.PI / 4, sz: 1.25 }); } }
function sehirKalip(tur, ince) {
  const K = new Kalip(), r = rasgele(tur.length * 77 + tur.charCodeAt(0)); K.boru(0.56, 0.62, 0.1, "#b9a678", { y: 0, n: ince ? 12 : 8 }); evler(K, r, ince ? 10 : 7, 0.3, 0.46); const y = 0.04;
  if (tur === "islam") { K.kutu(0.3, 0.2, 0.3, "#f3ead2", { y: y + 0.1 }); K.kure(0.155, KURSUN, { y: y + 0.2, n: ince ? 12 : 8, m: ince ? 6 : 3, ust: 1 }); for (const [x, z] of [[-0.17, 0], [0.17, 0]]) K.kure(0.08, KURSUN, { x, z, y: y + 0.17, n: 6, m: 2, ust: 1 }); K.kure(0.022, ALTIN, { y: y + 0.37, n: 4, m: 3 }); K.boru(0.022, 0.03, 0.56, "#f3ead2", { x: 0.2, z: 0.16, y: y + 0.28, n: 5 }); K.boru(0.036, 0.036, 0.03, "#f3ead2", { x: 0.2, z: 0.16, y: y + 0.44, n: 5 }); K.boru(0.002, 0.03, 0.15, KURSUN, { x: 0.2, z: 0.16, y: y + 0.63, n: 5 }); }
  else if (tur === "rus") { K.kutu(0.26, 0.26, 0.26, "#f5f0e2", { y: y + 0.13 }); for (const [x, z, s] of [[0, 0, 1.3], [-0.09, 0.09, 0.8], [0.09, 0.09, 0.8], [-0.09, -0.09, 0.8], [0.09, -0.09, 0.8]]) { K.boru(0.034 * s, 0.034 * s, 0.14 * s, "#f5f0e2", { x, z, y: y + 0.28 + 0.06 * s, n: 7 }); K.torna([[0.03, 0], [0.062, 0.05], [0.05, 0.1], [0.012, 0.16], [0, 0.2]].map(([a, b]) => [a * s, b * s]), s > 1 ? ALTIN : "#4f8a5c", { x, z, y: y + 0.28 + 0.12 * s, n: ince ? 8 : 5 }); } }
  else { K.kutu(0.2, 0.2, 0.4, "#e9dfc8", { y: y + 0.1, z: 0.05 }); K.boru(0.004, 0.16, 0.14, "#7c4434", { y: y + 0.27, z: 0.05, n: 4, ry: Math.PI / 4, sz: 1.9 }); K.kutu(0.14, 0.44, 0.14, "#e0d3b6", { y: y + 0.22, z: -0.2 }); K.boru(0.002, 0.11, 0.3, "#51606a", { y: y + 0.59, z: -0.2, n: 4, ry: Math.PI / 4 }); }
  return K.bitir();
}
function surKalip(ince) { const K = new Kalip(), n = ince ? 8 : 6, r = 0.66; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 0.5) / n * TAU; K.boru(0.085, 0.1, 0.3, TAS, { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.13, n: ince ? 7 : 5 }); if (ince) K.boru(0.1, 0.1, 0.04, "#e3d6b2", { x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.29, n: 7 }); K.kutu(0.05, 0.2, r * (ince ? 0.77 : 1), "#bba981", { x: Math.cos(b) * r * Math.cos(Math.PI / n), z: Math.sin(b) * r * Math.cos(Math.PI / n), y: 0.09, ry: -b }); } return K.bitir(); }
function agacKalip(cam) { const K = new Kalip(); K.boru(0.02, 0.03, 0.1, "#5c4028", { y: 0.05, n: 4 }); if (cam) { K.boru(0.004, 0.12, 0.2, "#3f6b45", { y: 0.19, n: 5 }); K.boru(0.004, 0.09, 0.17, "#4b7a4e", { y: 0.29, n: 5 }); } else K.kure(0.11, "#6f8f45", { y: 0.17, n: 6, m: 4, sy: 0.85 }); return K.bitir(); }
function sancakKalip() { const K = new Kalip(); K.cubuk([0, 0, 0], [0, 4.4, 0], 0.07, "#4a2f1a", { n: 6, r2: 0.055 }); K.kure(0.17, ALTIN, { y: 4.5, n: 7, m: 5 }); K.yuzey((u, v) => [u * 2.3, 4.3 - v * 1.55, 0], 10, 3, "#ffffff", { bol: 14, boya: 1 }); K.yuzey((u, v) => [u * 2.3, 2.86 - v * 0.12, 0.012], 10, 1, ALTIN, { bol: 14 }); return K.bitir(); }
function tasKalip() { const K = new Kalip(); K.boru(1.02, 1.1, 0.18, ALTIN, { y: 0.09, n: 22 }); K.boru(0.94, 0.94, 0.05, "#ffffff", { y: 0.2, n: 22, boya: 1 }); return K.bitir(); }
const PIY = { osm: "yen", saf: "pisaf", rus: "pirus", tatar: "okasi", fas: "pifas", eu: "piyeu", reb: "asi" }, ATL = { osm: "sip", saf: "sutat", rus: "surus", tatar: "aki", fas: "sufas", eu: "sueu", reb: "suasi" };

// ---- şerit (yol, ticaret, ittifak)
const SERIT_V = `attribute vec2 yan; attribute vec3 bil; attribute vec3 renk; uniform float uEn; varying vec3 vB; varying vec3 vR; void main(){ vB = bil; vR = renk; vec3 p = position; p.xz += yan * uEn * bil.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`;
const SERIT_F = `precision highp float; uniform float uT, uTur, uEn, uGor; varying vec3 vB; varying vec3 vR;
void main(){ float u = vB.x / max(0.2, uEn * 2.2), y = abs(vB.y), a; vec3 c = vR; float k = fwidth(vB.y) * 1.2;
  if (uTur < 0.5) { float d = fract(u * 0.55 - uT * 0.55 + y * 0.28); a = smoothstep(0.0, 0.07, d) * (1.0 - smoothstep(0.62, 0.7, d)); c = mix(c * 0.28, c, 1.0 - smoothstep(0.62 - k, 0.62 + k, y)); a = max(a, 0.0) * 0.96 + 0.0; if (y > 0.62) a = max(a, 0.4); }
  else if (uTur < 1.5) { float d = fract(u * 0.5 - uT * 0.22); a = smoothstep(0.0, 0.08, d) * (1.0 - smoothstep(0.5, 0.58, d)) * (1.0 - smoothstep(0.55, 0.62, y)); c = mix(vec3(0.07, 0.2, 0.2), c, step(0.01, a)); a = max(a, 0.3 * (1.0 - smoothstep(0.8, 1.0, y))); }
  else { a = smoothstep(0.34 - k, 0.34 + k, y) * (1.0 - smoothstep(1.0 - k * 2.0, 1.0, y)); c *= 0.86 + 0.24 * sin(u * 0.9 - uT * 2.0); }
  gl_FragColor = vec4(c, a * uGor); if (gl_FragColor.a < 0.02) discard;
#include <colorspace_fragment>
}`;
const YM = new T.Matrix4(), YQ = new T.Quaternion(), YE = new T.Euler(), YP = new T.Vector3(), YS = new T.Vector3(), YC = new T.Color(), SIF = new T.Matrix4().makeScale(0, 0, 0);
const koy = (m, i, x, y, z, s, yon = 0, sy = s, ex = 0, ez = 0) => m.setMatrixAt(i, YM.compose(YP.set(x, y, z), YQ.setFromEuler(YE.set(ex, yon, ez)), YS.set(s, sy, s)));

export class Sefer3 {
  // v: { sehir: [{ id, x, y, bas, tur, sur }], yollar: [[a, b]], sahip(x, y), bak: {x, z, uzak} } · o: { kayip, yavas, az, tut }
  constructor(kap, v, o) {
    this.az = o.az; this.t = 0; this.s = new Sahne(kap, { hava: "harita", kayip: o.kayip, yavas: o.yavas, tut: o.tut, kam: { egim: 0.98, yon: 0, ...v.bak, enaz: 15, encok: 92, egimAz: 0.62, egimCok: 1.35, sinir: [-76, 74, -62, 44] } });
    this.K = this.s.K; this.sehir = v.sehir; this.A = araziKur(v.sehir); this.pencere = { sol: 0, sag: 0, ust: 0, alt: 0 }; this.serit = new Map(); this.ord = []; this.don = [];
    this.sis = new T.Color("#d9c79b"); this.uT = { value: 0 }; this.zeminKur(v); this.sehirKur(); this.agacKur(); this.birlikKur(); this.golgeX = 1e9;
  }
  yuk(x, z) { const a = (x * 10 + WW / 2) / S - 0.5, b = (z * 10 + WH / 2) / S - 0.5, u = Math.max(0, Math.min(GW - 1.001, a)), w = Math.max(0, Math.min(GH - 1.001, b)), i = Math.floor(u), j = Math.floor(w), q = j * GW + i, Y = this.A.Y; return kar(kar(Y[q], Y[q + 1], u - i), kar(Y[q + GW], Y[q + GW + 1], u - i), w - j); }
  disi(M, anahtar) {   // haritanın bittiği yer: bilinmeyen topraklar sisle örtülür; yakında ince doku
    M.onBeforeCompile = s => { s.uniforms.uSis = { value: this.sis }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vYer;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvYer = position.xz;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vYer; uniform vec3 uSis; float _h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float _g(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(_h(i), _h(i + vec2(1, 0)), f.x), mix(_h(i + vec2(0, 1)), _h(i + vec2(1, 1)), f.x), f.y); }`)
        .replace("#include <map_fragment>", "#include <map_fragment>\nfloat _n = _g(vYer * 2.3) * 0.5 + _g(vYer * 6.1) * 0.3 + _g(vYer * 15.0) * 0.2; diffuseColor.rgb *= 0.84 + _n * 0.32;")
        .replace("#include <opaque_fragment>", `vec2 _d = max(abs(vYer) - vec2(${(WW / 20 - 7).toFixed(1)}, ${(WH / 20 - 7).toFixed(1)}), 0.0); outgoingLight = mix(outgoingLight, uSis, smoothstep(0.0, 8.0, length(_d)));\n#include <opaque_fragment>`); }; M.customProgramCacheKey = () => anahtar; return M;
  }
  zeminKur(v) {
    const ince = this.s.kad, kenar = [1600, 2048, 2560][ince], ad = [0.84, 0.6, 0.46][ince], PX = 24, en = WW / 10 + PX * 2, boy = WH / 10 + PX * 2, nx = Math.round(en / ad), ny = Math.round(boy / ad), P = new Float32Array((nx + 1) * (ny + 1) * 3), N = new Float32Array(P.length), UV = new Float32Array((nx + 1) * (ny + 1) * 2), I = [], e = 0.3;
    for (let j = 0, q = 0; j <= ny; j++) for (let i = 0; i <= nx; i++, q++) { const x = -en / 2 + i / nx * en, z = -boy / 2 + j / ny * boy, y = this.yuk(x, z), a = this.yuk(x - e, z) - this.yuk(x + e, z), b = this.yuk(x, z - e) - this.yuk(x, z + e), l = Math.hypot(a, e * 2, b); P.set([x, y, z], q * 3); N.set([a / l, e * 2 / l, b / l], q * 3); UV.set([(x * 10 + WW / 2) / WW, 1 - (z * 10 + WH / 2) / WH], q * 2); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (Math.max(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[d * 3 + 1]) > -0.25) I.push(a, c, b, b, c, d); }
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.BufferAttribute(P, 3)); G.setAttribute("normal", new T.BufferAttribute(N, 3)); G.setAttribute("uv", new T.BufferAttribute(UV, 2)); G.setIndex(new T.BufferAttribute(new Uint32Array(I), 1));
    this.zemin = zeminBoya(this.A, kenar, v.yollar); this.boya = tuval(this.zemin.width, this.zemin.height); sahipBoya(this.boya, this.zemin, this.A, v.sahip); const tx = this.dok = new T.CanvasTexture(this.boya); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
    const m = new T.Mesh(G, this.disi(new T.MeshLambertMaterial({ map: tx }), "sefer-zemin")); m.receiveShadow = true; this.s.s.add(m);
    // deniz: kıyıya uzaklık resmi; sığ su açık, kıyıda köpük
    const im = new ImageData(GW, GH); for (let i = 0; i < GW * GH; i++) { const q = Math.max(0, Math.min(255, 128 + this.A.U[i] * 6)); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = q; im.data[i * 4 + 3] = 255; } const uc = tuval(GW, GH); uc.getContext("2d").putImageData(im, 0, 0); const ut = new T.CanvasTexture(uc); ut.colorSpace = T.NoColorSpace; ut.generateMipmaps = false; ut.minFilter = T.LinearFilter;
    const dm = new T.ShaderMaterial({ uniforms: { uU: { value: ut }, uT: this.uT, uSis: { value: this.sis } }, vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: `uniform sampler2D uU; uniform float uT; uniform vec3 uSis; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float g(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
      void main(){ vec2 p = vP.xz; vec2 uv = (p * 10.0 + vec2(${(WW / 2).toFixed(1)}, ${(WH / 2).toFixed(1)})) / vec2(${WW}.0, ${WH}.0); float d = max(0.0, -(texture2D(uU, vec2(uv.x, 1.0 - uv.y)).r * 255.0 - 128.0) / 6.0);
        vec3 c = mix(vec3(0.20, 0.52, 0.47), vec3(0.055, 0.30, 0.31), smoothstep(0.3, 6.0, d)); c = mix(c, vec3(0.018, 0.145, 0.185), smoothstep(5.0, 20.0, d));
        float n = g(p * 0.9 + vec2(uT * 0.12, uT * 0.07)) * 0.6 + g(p * 2.3 - vec2(uT * 0.16, uT * 0.05)) * 0.4; c *= 0.86 + n * 0.3; float k = smoothstep(0.66, 0.74, n) * (1.0 - smoothstep(0.74, 0.8, n)); c += vec3(0.05, 0.08, 0.075) * k;
        float f = smoothstep(0.72, 0.96, sin(d * 1.7 + uT * 0.9 + g(p * 0.8) * 5.0)) * (1.0 - smoothstep(1.2, 6.5, d)) * 0.34 + (1.0 - smoothstep(0.0, 0.9, d)) * 0.5; c = mix(c, vec3(0.78, 0.86, 0.78), f);
        vec2 s = max(abs(p) - vec2(${(WW / 20 - 7).toFixed(1)}, ${(WH / 20 - 7).toFixed(1)}), 0.0); c = mix(c, uSis, smoothstep(0.0, 8.0, length(s))); gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    const dz = new T.Mesh(new T.PlaneGeometry(620, 620).rotateX(-Math.PI / 2), dm); this.s.s.add(dz);
  }
  sahipTazele(sahip) { sahipBoya(this.boya, this.zemin, this.A, sahip); this.dok.needsUpdate = true; }
  cok(G, n, golge = true, mal) { const m = new T.InstancedMesh(G, mal || this.duz || (this.duz = new T.MeshLambertMaterial({ vertexColors: true })), Math.max(1, n)); m.frustumCulled = false; m.castShadow = golge && !!this.K.golge; m.receiveShadow = true; this.s.s.add(m); return m; }
  sehirKur() {
    const L = {}; for (const s of this.sehir) { (L[s.tur] = L[s.tur] || []).push(s); s.X = X(s.x); s.Z = Z(s.y); s.Y = this.yuk(s.X, s.Z); }
    for (const t in L) { const m = this.cok(sehirKalip(t, this.s.kad > 0), L[t].length); L[t].forEach((s, i) => koy(m, i, s.X, s.Y, s.Z, s.bas ? 1.75 : 1.02, s.x * 7)); }
    this.surM = this.cok(surKalip(this.s.kad > 0), this.sehir.length); this.surYaz();
  }
  surYaz() { this.sehir.forEach((s, i) => s.sur > 0 ? koy(this.surM, i, s.X, s.Y, s.Z, s.bas ? 1.75 : 1.02, 0.3, (s.bas ? 1.3 : 0.8) * (0.55 + s.sur * 0.24)) : this.surM.setMatrixAt(i, SIF)); this.surM.instanceMatrix.needsUpdate = true; }
  agacKur() {
    const r = rasgele(1566), L = [[], []], uygun = (x, y) => { const q = Math.round(y / S) * GW + Math.round(x / S); return this.A.U[q] > 3 && this.A.DG[q] < 0.7 && !this.sehir.some(s => Math.hypot(s.x - x, s.y - y) < 12); }, say = this.K.sik;
    for (const [fx, fy] of FORESTS) for (let i = 0; i < 26 * say; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 46, x = fx + Math.cos(a) * d * 1.3, y = fy + Math.sin(a) * d * 0.7; if (uygun(x, y)) L[0].push([x, y]); }
    for (let i = 0; i < 900 * say; i++) { const x = r() * WW, y = 110 + r() * 610; if (gur3(x * 0.02, y * 0.02) > 0.47 && uygun(x, y) && (x < 1120 || y < 320) && !DESERT.some(d => Math.hypot(d[0] - x, d[1] - y) < 60)) L[y < 370 ? 0 : 1].push([x, y]); }
    L.forEach((l, k) => { const m = this.cok(agacKalip(!k), l.length); l.forEach(([x, y], i) => koy(m, i, X(x), this.yuk(X(x), Z(y)) - 0.01, Z(y), 1.7 + r() * 1.1, r() * 6)); if (!l.length) m.count = 0; });
  }
  // ---- birlikler: taban taşı, sancak, piyade, atlı; renk örneğe göre, kumaş gölgelendiricide dalgalanır
  birlikKur() {
    const M = new T.MeshLambertMaterial({ vertexColors: true }); M.customProgramCacheKey = () => "sefer-birlik"; M.onBeforeCompile = s => { s.uniforms.uT = this.uT; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec2 bb; uniform float uT;").replace("#include <color_vertex>", "vColor = vec4(bb.y > 0.5 ? instanceColor : color, 1.0);").replace("#include <begin_vertex>", "#include <begin_vertex>\nif (bb.x > 13.5) { float _u = position.x / 2.3, _f = uT * 4.2 + instanceMatrix[3][0] * 1.7 - _u * 5.0; transformed.z += sin(_f) * 0.24 * _u; transformed.y -= _u * _u * 0.22; transformed.x *= 0.95; }"); };
    const C = 110, m = G => { const q = this.cok(G, C, true, M); q.setColorAt(0, YC.set("#fff")); q.count = 0; return q; }, ince = this.s.kad > 0; this.bir = { tas: m(tasKalip()), san: m(sancakKalip()), kad: m(kadirga("kad", ince)) }; this.ince = ince; this.birM = m;
    const hl = new T.Mesh(new T.TorusGeometry(1.5, 0.11, 6, 40).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: "#ffe28a" })); hl.visible = false; this.hal = hl; this.s.s.add(hl); const hd = new T.Mesh(new T.TorusGeometry(1.15, 0.08, 6, 36).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: "#8af0dc" })); hd.visible = false; this.hed = hd; this.s.s.add(hd);
    const k = new T.Mesh(kalyon(ince, true), this.duz); k.visible = false; k.castShadow = !!this.K.golge; this.tuc = k; this.s.s.add(k);
  }
  tip(ad, yap) { return this.bir[ad] || (this.bir[ad] = this.birM(yap())); }
  // ord: [{ x, z, yon, n, renk, cult, buyuk, yurur }] (ordu yığınları) · don: [{ x, z, yon, renk, yurur }]
  birlikYaz() {
    const B = this.bir, say = {}, ol = this.olcek(), ek = (ad, m, r, ...a) => { const i = say[ad] = (say[ad] || 0); if (i >= m.instanceMatrix.count) return; say[ad]++; koy(m, i, ...a); m.setColorAt(i, YC.set(r)); };
    for (const o of this.ord) {
      const s = ol * (o.buyuk ? 1 : 0.72) * (o.say || 1), y = Math.max(0.05, this.yuk(o.x, o.z)), c = o.cult, kac = o.n >= 30000 ? 3 : o.n >= 9000 ? 2 : 1, w = o.yurur && !this.az ? this.t * 7 + o.x : 0, zp = w ? Math.abs(Math.sin(w)) * 0.1 * s : 0, yn = o.yon, cs = Math.cos(yn), sn = Math.sin(yn), yer = (a, b) => [o.x + (a * cs + b * sn) * s, o.z + (-a * sn + b * cs) * s];
      ek("tas", B.tas, o.renk, o.x, y, o.z, s * (o.buyuk ? 1 : 0.9)); const py = y + 0.2 * s, p = this.tip("p" + c, () => asker(PIY[c] || "asi", this.ince)), a = this.tip("a" + c, () => atli(ATL[c] || "suasi", this.ince));
      const [x0, z0] = yer(-0.34, -0.5); ek("san", B.san, o.renk, x0, py, z0, 0.62 * s, 0.05);
      const [x1, z1] = yer(kac > 1 ? 0.36 : 0.1, kac > 1 ? 0.28 : 0.2); ek("p" + c, p, o.renk, x1, py + zp, z1, 0.86 * s, yn, 0.86 * s, 0, w ? Math.sin(w) * 0.05 : 0);
      if (kac > 1) { const [x2, z2] = yer(-0.34, 0.08); ek("a" + c, a, o.renk, x2, py + (w ? Math.abs(Math.sin(w + 1)) * 0.13 * s : 0), z2, 0.72 * s, yn, 0.72 * s, w ? Math.sin(w * 2) * 0.05 : 0); }
      if (kac > 2) { const [x3, z3] = yer(0.5, -0.42); ek("p" + c, p, o.renk, x3, py + (w ? Math.abs(Math.sin(w + 2)) * 0.1 * s : 0), z3, 0.8 * s, yn); }
    }
    for (const d of this.don) ek("kad", B.kad, d.renk, d.x, 0.1 * ol + (this.az ? 0 : Math.sin(this.t * 1.3 + d.x) * 0.05), d.z, (d.buyuk ? 0.17 : 0.125) * ol, d.yon, (d.buyuk ? 0.17 : 0.125) * ol, this.az ? 0 : Math.sin(this.t + d.z) * 0.04, this.az ? 0 : Math.sin(this.t * 0.8 + d.x) * 0.06);
    for (const y of this.yat || []) ek("y" + y.t, this.tip("y" + y.t, () => kaynakKalip(y.t)), "#fff", y.x, Math.max(0.05, this.yuk(y.x, y.z)), y.z, ol * 0.82, 0.3);
    for (const k of this.kol || []) { const w = k.yurur && !this.az ? Math.abs(Math.sin(this.t * 8)) * 0.04 : 0; ek("k" + k.t, this.tip("k" + k.t, () => arabaKalip(k.t)), "#fff", k.x, Math.max(0.05, this.yuk(k.x, k.z)) + w, k.z, ol * 0.8, k.yon); }
    for (const ad in B) { const m = B[ad]; m.count = say[ad] || 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }
  }
  olcek() { return Math.max(0.62, Math.min(1.9, this.s.hd.uzak / 34)); }
  sec(x, z) { const h = this.hal; h.visible = x != null; if (h.visible) { h.position.set(x, Math.max(0.1, this.yuk(x, z)) + 0.12, z); } }
  hedef(x, z) { const h = this.hed; h.visible = x != null; if (h.visible) h.position.set(x, Math.max(0.1, this.yuk(x, z)) + 0.12, z); }
  // pts: [[x, z]] sahne birimi · tur 0 yürüyüş, 1 ticaret, 2 ittifak · renkler: nokta başına ya da tek
  yol(ad, pts, o) {
    const e = this.serit.get(ad); if (!pts) { if (e) { this.s.s.remove(e); e.geometry.dispose(); e.material.dispose(); this.serit.delete(ad); } return; }
    const n = pts.length, P = new Float32Array(n * 6), Yn = new Float32Array(n * 4), B = new Float32Array(n * 6), C = new Float32Array(n * 6), I = []; let l = 0;
    for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], u = Math.hypot(dx, dz) || 1, q = pts[i]; if (i) l += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); const y = o.yay ? 0.5 + Math.sin(i / (n - 1) * Math.PI) * o.yay : Math.max(0.05, this.yuk(q[0], q[1])) + 0.13, c = YC.set(Array.isArray(o.renk) ? o.renk[Math.min(i, o.renk.length - 1)] : o.renk); for (const s of [0, 1]) { const k = i * 2 + s; P.set([q[0], y, q[1]], k * 3); Yn.set(s ? [-dz / u, dx / u] : [dz / u, -dx / u], k * 2); B.set([l, s ? 1 : -1, 1], k * 3); C.set([c.r, c.g, c.b], k * 3); } if (i) { const k = i * 2; I.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.BufferAttribute(P, 3)); G.setAttribute("yan", new T.BufferAttribute(Yn, 2)); G.setAttribute("bil", new T.BufferAttribute(B, 3)); G.setAttribute("renk", new T.BufferAttribute(C, 3)); G.setIndex(I.length > 65000 ? new T.BufferAttribute(new Uint32Array(I), 1) : new T.BufferAttribute(new Uint16Array(I), 1));
    if (e) { e.geometry.dispose(); e.geometry = G; e.en = o.en || 0.3; return; }
    const M = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: this.uT, uTur: { value: o.tur || 0 }, uEn: { value: 0.3 }, uGor: { value: 1 } }, vertexShader: SERIT_V, fragmentShader: SERIT_F }), m = new T.Mesh(G, M); m.frustumCulled = false; m.renderOrder = 3 + (o.tur ? 0 : 1); m.en = o.en || 0.3; this.serit.set(ad, m); this.s.s.add(m);
  }
  ticaretYeri(x, z, yon, k) { const t = this.tuc; t.visible = k > 0.01; if (t.visible) { const s = 0.15 * this.olcek() * k; t.position.set(x, 0.1 + (this.az ? 0 : Math.sin(this.t * 1.2) * 0.04), z); t.rotation.set(0, yon, this.az ? 0 : Math.sin(this.t) * 0.05); t.scale.setScalar(s); } }
  ekran(x, y, z) { return this.s.ekran(x, y, z); }
  git(x, z, uzak) { this.s.git({ x, z, ...(uzak ? { uzak } : {}) }); if (this.az) Object.assign(this.s.hd, this.s.g); }
  kare(an) {
    const dt = Math.min(0.1, (an - (this.son || an)) / 1000); this.son = an; if (!this.az) this.t += dt; this.uT.value = this.t % 3600;
    const s = this.s, p = this.pencere; s.olcu(); const k = [s.w, s.h, p.sol, p.sag, p.ust, p.alt].join(); if (k !== this.pk) { this.pk = k; s.k.setViewOffset(s.w, s.h, (p.sag - p.sol) / 2, (p.alt - p.ust) / 2, s.w, s.h); }
    const ol = this.olcek(); for (const m of this.serit.values()) m.material.uniforms.uEn.value = m.en * ol; const n = this.az ? 1 : 1 + Math.sin(this.t * 3.2) * 0.06; this.hal.scale.setScalar(ol * n); this.hed.scale.setScalar(ol * (2 - n));
    if (this.K.golge) { const h = s.hd, r = h.uzak * 1.15; if (Math.hypot(h.x - this.golgeX, h.z - this.golgeZ) > r * 0.1 || Math.abs(r - this.golgeR) > r * 0.08) { this.golgeX = h.x; this.golgeZ = h.z; this.golgeR = r; s.golge(h.x, h.z - r * 0.1, r * 1.5, r * 1.5); } }
    this.birlikYaz(); this.sisYaz(dt); s.kare(an);
  }
  // ---- bilinmeyen diyar: şehirlerin üstünde ağır bulutlar; keşfedilince küçülüp dağılır
  sisKur(L) {   // L: [[id, x, z]]
    const r = rasgele(4242), n = 128, im = new ImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, v = (j + 0.5) / n * 2 - 1, g = gur3(u * 2.6 + 9, v * 2.6 + 4) * 0.65 + gur3(u * 6 + 3, v * 6 + 7) * 0.35, d = Math.hypot(u, v) + (g - 0.5) * 0.75, a = yum((0.95 - d) / 0.6) * yum((1 - Math.hypot(u, v)) / 0.18), q = (j * n + i) * 4, k = 0.58 + g * 0.62; im.data[q] = 246 * Math.min(1, k); im.data[q + 1] = 237 * Math.min(1, k); im.data[q + 2] = 216 * Math.min(1, k * 1.01); im.data[q + 3] = 255 * a; }
    const kc = tuval(n, n); kc.getContext("2d").putImageData(im, 0, 0); const tx = new T.CanvasTexture(kc); tx.colorSpace = T.SRGBColorSpace; const G = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), M = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false });
    this.sisL = []; for (const [id, x, z] of L) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r(), d = i ? 1.7 + r() * 1.8 : 0; this.sisL.push({ id, x: x + Math.cos(a) * d, z: z + Math.sin(a) * d * 0.8, e: 6.2 + r() * 2.8, y: 1.15 + r() * 0.7, f: r() * 6, k: 1 }); }
    this.sisM = this.cok(G, this.sisL.length, false, M); this.sisM.receiveShadow = false; this.sisM.renderOrder = 4; this.sisAc(new Set());
  }
  sisAc(acik) { if (!this.sisL) return; this.sisA = acik; this.sisOyna = true; }
  sisYaz(dt) {
    if (!this.sisL || !this.sisL.length || (!this.sisOyna && this.az)) return; let son = true; const M = this.sisM;
    this.sisL.forEach((s, i) => { const h = this.sisA.has(s.id) ? 0 : 1; if (s.k !== h) { s.k = this.az || this.sisIlk ? h : h ? Math.min(1, s.k + dt * 0.7) : Math.max(0, s.k - dt * 0.7); if (s.k !== h) son = false; } if (s.k <= 0) return M.setMatrixAt(i, SIF); const t = this.az ? 0 : this.t * 0.16 + s.f, b = s.e * s.k; koy(M, i, s.x + Math.sin(t) * 0.5, s.y + Math.cos(t * 0.7) * 0.1, s.z + Math.cos(t) * 0.25, b, s.f, b); });
    M.instanceMatrix.needsUpdate = true; if (son) this.sisOyna = false; this.sisIlk = false;
  }
  rapor() { return { ...this.s.rapor(), serit: this.serit.size }; }
  kapat() { this.s.s.traverse(m => { if (m.isInstancedMesh) m.dispose(); }); this.s.birak(); this.serit.clear(); this.A = this.zemin = this.boya = null; }
}
