// Baş ve yüz (2.72): gerçekten dönen baş. Gözler, kaş, burun, ağız, bıyık, sakal ve kulak üç boyutlu yerlerinden izdüşürülür;
// baş yana dönünce uzak göz daralır, burun yanağın önüne geçer, sakal çeneyle birlikte döner. Üslup 16. yüzyıl minyatürü: dörtte üç bakış,
// ince kontur, badem göz, iri koyu iris, az gölge. Yarım boy portre (talker.js), sahnedeki iri baş (basciz.js) ve küçük insanlar (face.js) bunu kullanır.
// Birim: r başın yarıçapı; başlangıç başın ortası; x sağa, y aşağı, z bakana doğru.
import { yuzEn } from "./sehzadeciz.js";
import { golge, koy, kar } from "./yuzboya.js";
import { goz as kirp, bakis, agiz } from "./canli.js";
import { egikTak } from "./sarik.js";
import { yasCiz, terCiz } from "./jest.js";
const TAU = Math.PI * 2, DAR = 0.9, N = 2.2, EM = N / (N - 1), DUZ = { g: 1, y: 1, c: 0, e: 0, u: 0.36 };
const K1 = "104,46,24", ISIK = "255,243,224";
const sin = Math.sin, cos = Math.cos, abs = Math.abs, pow = Math.pow, min = Math.min, max = Math.max;
const gs = (v, m, s) => Math.exp(-(((v - m) / s) ** 2));
const ara = (T, v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) { const [a, p] = T[i - 1], [b, q] = T[i], k = (v - a) / (b - a); return p + (q - p) * k * k * (3 - 2 * k); } return T[T.length - 1][1]; };
// yüzün önden derinliği (burunsuz) ve çeneye doğru öne kayan eksen
const DERIN = [[-1.14, 0], [-1.08, 0.36], [-1.0, 0.55], [-0.9, 0.7], [-0.6, 0.92], [-0.3, 0.99], [-0.17, 1.0], [-0.05, 0.98], [0.12, 0.98], [0.4, 0.99], [0.58, 1.0], [0.72, 0.97], [0.85, 0.94], [0.98, 0.93], [1.08, 0.88], [1.14, 0.78]];
const EKSEN = [[0.3, 0], [0.56, 0.05], [0.8, 0.18], [0.98, 0.34], [1.08, 0.44], [1.14, 0.5]];
// kişinin yüz ölçüleri yumuşatılır: çene sivri ya da köşeli, elmacık çıkık durmaz; kimin kim olduğu yine belli olur
const YUM = new WeakMap(), yum = Y => { let q = YUM.get(Y); if (!q) { q = { ...Y, y: 1 + (Y.y - 1) * 0.72, c: Y.c * 0.42 + 0.012, e: Y.e * 0.4 + 0.008, u: 0.45 + (Y.u - 0.45) * 0.45 }; YUM.set(Y, q); } return q; };

// Dönmüş başın düzeni. psi: sağa dönüş, th: öne eğiliş (radyan). q(u, v, dz): yüzün önden görünüşündeki noktanın ekrandaki yeri; p(x, y, z): uzaydaki nokta
// çene köşesi: sakallı yetişkinde dolgun; gençte, çocukta ve hanımda ince
export const ceneli = L => (L.beard && L.beardLen > 0.2 ? 0.05 : L.woman ? -0.06 : L.age < 15 ? -0.07 : L.age < 27 ? -0.1 : -0.03);
export function duzen(Y, psi, th = 0, cene = 0.05) {   // cene: ceneli(L)
  Y = yum(Y || DUZ); cene *= 0.85; const H = 1.1 * Y.y, co = cos(psi), si = sin(psi), A = abs(si), yon = si < 0 ? -1 : 1, ct = cos(th), st = sin(th), n = v => v > 0 ? v / Y.y : v;
  const w = v => DAR * yuzEn(Y, 1, max(-0.9995, min(0.9995, v / H))) * (1 + cene * gs(v, (cene < 0 ? 0.74 : 0.62) * Y.y, cene < 0 ? 0.32 : 0.17)), f = v => ara(DERIN, n(v)), e = v => ara(EKSEN, n(v));
  const kabar = v => (-0.026 * gs(v, -0.04, 0.16) + 0.014 * gs(v, 0.26, 0.22)) * min(1, A * 1.9);
  const p = (x, y, z) => { const z1 = -x * si + z * co; return [x * co + z * si, y * ct + z1 * st]; };
  const uzak = v => { const a = w(v) * co, b = max(0, f(v) - e(v)) * A; return e(v) * A + pow(pow(a, EM) + pow(b, EM), 1 / EM) + kabar(v); };   // uzak yanın dış çizgisi
  const yakin = (v, g = 0) => { const a = w(v) * co - (cene < -0.05 ? 0.05 * A * gs(v, 0.86 * Y.y, 0.24) : 0), b = g * A; return e(v) * A - Math.sqrt(a * a + b * b); };                                       // yakın yan: g kafatasının arkaya derinliği
  const yd = v => v * ct + e(v) * co * st;
  const q = (u, v, dz = 0) => { const W = max(0.02, w(v)), F = f(v), E = e(v), a = W * co, b = max(0.001, F - E) * A, S = pow(pow(a, EM) + pow(b, EM), 1 / EM), ut = A < 0.01 ? W : W * pow(a / S, EM - 1); let k = u * yon; k = max(-W * 0.9995, min(ut, k)); const z = E + (F - E) * pow(max(0, 1 - pow(abs(k) / W, N)), 1 / N) + dz - 0.05 * gs(v, -0.04, 0.1) * gs(abs(k), 0.36, 0.2); return p(k * yon, v, z); };
  return { Y, H, co, si, A, yon, st, ct, w, f, e, p, q, uzak, yakin, yd, x: (v, yan, g) => yan === yon ? yon * uzak(v) : yon * yakin(v, g) };
}

// eğri çizen kalem: noktaları önden görünüşte (u, v) alır, dönmüş yere çizer
const kalem = (c, D) => { const t = a => D.q(a[0], a[1], a[2] || 0); return {
  m: a => c.moveTo(...t(a)), l: a => c.lineTo(...t(a)), k: (a, b) => c.quadraticCurveTo(...t(a), ...t(b)), b: (a, b, d) => c.bezierCurveTo(...t(a), ...t(b), ...t(d)) }; };
// noktalardan geçen yumuşak çizgi
const yumusat = (c, L, ilk = true) => { const n = L.length; if (ilk) c.moveTo(...L[0]); else c.lineTo(...L[0]); for (let i = 1; i < n - 1; i++) c.quadraticCurveTo(L[i][0], L[i][1], (L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2); c.lineTo(...L[n - 1]); };
const oval = (c, f, x, y, a, b, q = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, max(0.001, a), max(0.001, b), q, 0, TAU); c.fill(); };
const leke = (c, x, y, r, renk, a, qx = 1, qy = 1, don = 0) => { if (a < 0.004) return; c.save(); c.translate(x, y); if (don) c.rotate(don); c.scale(qx, qy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(0.5, `rgba(${renk},${(a * 0.5).toFixed(3)})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };

// Kenardan içeri yumuşak geçiş: üst üste binen n çizginin [kalınlık, saydamlık] listesi; toplamı T'ye basamaksız yükselir
export const gecis = (n, w, T, p = 1.8) => { const L = []; let t = 0; for (let i = 0; i < n; i++) { const q = T * ((i + 1) / n) ** p; L.push([w * (1 - i / n) + 0.008, 1 - (1 - q) / (1 - t)]); t = q; } return L; };
const TUY = gecis(12, 0.27, 0.88, 2.1), TUY1 = gecis(4, 0.16, 0.5, 1.8), ALIN = gecis(9, 0.5, 0.25, 1.5), ALIN1 = [[0.2, 0.15]];
// başın ten çizgisi
export function basYol(c, D, n = 26) {
  const L = [], H = D.H, Q = i => -cos(Math.PI * i / n) * H * 0.9999;
  for (let i = 0; i <= n; i++) { const v = Q(i); L.push([D.x(v, 1), D.yd(v)]); } for (let i = n; i >= 0; i--) { const v = Q(i); L.push([D.x(v, -1), D.yd(v)]); }
  c.beginPath(); yumusat(c, L); c.closePath();
}

// İfadeler: göz (o açıklık, tilt eğim, low gülen alt kapak, side/up bakış, asym kısık göz, iris), kaş [iç ucun inişi, yükseklik, kavis], gül (ağız)
const GOZ = { ofkeli: { o: 0.8, tilt: 0.2 }, saskin: { o: 1.42, iris: 0.94 }, uzgun: { o: 0.84, tilt: -0.2, up: 0.02 }, supheli: { o: 0.94, asym: 0.66, side: 0.04 }, mutlu: { o: 0.84, low: 0.42 }, endiseli: { o: 1.16, tilt: -0.1 }, duygulu: { o: 0.96, low: 0.3, tilt: -0.1 }, sogukkanli: { o: 0.84 }, gururlu: { o: 0.86, up: 0.012 }, dusunceli: { o: 0.94, side: 0.035, up: -0.03 } };
const KAS = { ofkeli: [0.3, 0.05, -0.02], endiseli: [-0.26, -0.04, 0.02], duygulu: [-0.2, -0.05, 0.04], uzgun: [-0.32, 0, 0.03], saskin: [0, -0.07, 0.045], supheli: [0.15, 0.02, 0], mutlu: [-0.04, -0.05, 0.05], gururlu: [-0.02, -0.04, 0.03], sogukkanli: [0.06, 0.01, 0], dusunceli: [-0.1, -0.03, 0.02] };
const GUL = { mutlu: 0.16, duygulu: 0.08, gururlu: 0.06, ofkeli: -0.1, uzgun: -0.13, endiseli: -0.06, saskin: 0, supheli: -0.015, sogukkanli: 0, dusunceli: -0.01 };
// Burunlar: [kanat, ucun yüksekliği, ucun öne çıkışı, kemer, uç kalınlığı]
const BRN = { ince: [0.13, 0.305, 1.18, -0.004, 0.062], kalkik: [0.132, 0.272, 1.17, -0.02, 0.066], genis: [0.172, 0.315, 1.18, 0.004, 0.084], kemer: [0.148, 0.325, 1.2, 0.024, 0.068], duz: [0.146, 0.31, 1.185, 0.004, 0.07] };

// Başın bütünü: L görünüş (skin, beard, beardLen, age, yuz, ks, gz, brn, dd, …), o: { psi, th, t, talk, seed, expr, exprT, gaze, goz, kis, yas, ter, silen, R (ekrandaki yarıçap), kadin, sac }
// Çizim birim ölçektedir: çağıran translate + scale(r) yapar. ortu: kulak ve saç görünmez (başörtülü)
function tenCiz(c, D, L, o) {
  const R = o.R || 40, px = w => max(w, 0.62 / R), sk = L.skin, k = D.yon;
  c.lineCap = c.lineJoin = "round";
  // ten
  const g = c.createLinearGradient(-0.95 * k, 0, 0.98 * k, 0); g.addColorStop(0, golge(sk, 0.86)); g.addColorStop(0.14, golge(sk, 0.945)); g.addColorStop(0.32, koy(sk, 1.0)); g.addColorStop(0.5, koy(sk, 1.035)); g.addColorStop(0.74, sk); g.addColorStop(1, golge(sk, 0.91));
  basYol(c, D); c.fillStyle = g; c.fill();
  if (orta(R)) { c.save(); basYol(c, D); c.clip(); boya(c, D, L, R); c.restore(); }
  basYol(c, D); c.strokeStyle = golge(sk, 0.68); c.lineWidth = px(0.021); c.stroke();
}
// yüzün hafif gölgesi: göz çukuru, elmacık, burun yanı, alt dudağın dibi, çene altı
function boya(c, D, L, R) {
  const yas = L.age || 30, k = D.yon, Q = D.q, s = D.Y.y, l = (u, v, r, f, a, x, y, d) => { const [X, Yy] = Q(u, v); leke(c, X, Yy, r, f, a, x, y, d); };
  l(-0.1 * k, -0.34, 0.5, ISIK, 0.2, 1.2, 0.62);
  for (const e of [-1, 1]) { const uz = e === k ? D.co : 1; l(e * 0.35, -0.1, 0.27, K1, 0.085, 1.15 * uz, 0.72); l(e * 0.51, 0.3 * s, 0.37, "214,92,72", L.al ?? (L.woman ? 0.2 : yas < 24 ? 0.17 : yas < 50 ? 0.13 : 0.1), 1.05 * uz, 0.8); }
  l(-0.5 * k, 0.13, 0.26, ISIK, 0.2, 1.25, 0.6);
  if (!L.woman && yas > 34) l(-0.56 * k, 0.52 * s, 0.36, K1, 0.05, 0.9, 1.1, 0.5 * k);
  l(-0.15 * k, 0.26 * s, 0.19, K1, 0.09, 0.62, 1.35); l(0, 0.845 * s, 0.17, K1, 0.11, 1.3, 0.46); l(0.02 * k, 1.0 * s, 0.22, ISIK, 0.12, 1.2, 0.7);
  const [x, y] = Q(-0.3 * k, 1.1 * s); leke(c, x, y + 0.05, 0.75, K1, 0.17, 1.1, 0.32, 0.3 * k);   // çene altı
  leke(c, D.x(0.3, -k), D.yd(0.34), 0.42, K1, 0.12, 0.62, 1.5);
}
// yakın kulak: baş döndükçe açılır
function kulak(c, D, s, sk, R, px) {
  const on = s === -D.yon, a = on ? 0.072 + 0.17 * D.A : 0.072 - 0.42 * D.A, b = 0.235; if (a < 0.012) return;
  const x = D.x(0.06, s) - s * 0.03 + s * a * 0.55, y = D.yd(0.09); c.save(); c.translate(x, y); c.scale(s, 1); c.rotate(0.12);
  const yol = () => { c.beginPath(); c.moveTo(-a * 0.7, -b * 0.62); c.bezierCurveTo(-a * 0.42, -b * 1.18, a * 0.9, -b * 1.22, a * 1.04, -b * 0.42); c.bezierCurveTo(a * 1.1, b * 0.1, a * 0.62, b * 0.36, a * 0.46, b * 0.72); c.bezierCurveTo(a * 0.3, b * 1.12, -a * 0.4, b * 1.14, -a * 0.72, b * 0.66); c.closePath(); };
  yol(); c.fillStyle = golge(sk, 0.95); c.fill(); c.strokeStyle = golge(sk, 0.66); c.lineWidth = px(0.02); c.stroke();
  if (R > 13) { c.strokeStyle = golge(sk, 0.74); c.lineWidth = px(0.016); c.beginPath(); c.moveTo(-a * 0.5, -b * 0.5); c.bezierCurveTo(-a * 0.1, -b * 0.98, a * 0.66, -b * 0.92, a * 0.7, -b * 0.36); c.quadraticCurveTo(a * 0.66, b * 0.0, a * 0.3, b * 0.3); c.stroke();
    c.beginPath(); c.moveTo(a * 0.3, -b * 0.42); c.bezierCurveTo(-a * 0.1, -b * 0.36, -a * 0.02, b * 0.1, a * 0.12, b * 0.2); c.stroke(); oval(c, `rgba(${K1},.2)`, -a * 0.34, b * 0.02, a * 0.26, b * 0.24); c.beginPath(); c.moveTo(-a * 0.72, -b * 0.12); c.quadraticCurveTo(-a * 0.36, b * 0.04, -a * 0.62, b * 0.26); c.stroke(); }
  c.restore();
}

// Göz: badem biçimi, ağır üst kapak, iri koyu iris. e: −1 | 1 (önden görünüşteki yan)
function goz(c, D, L, o, e, E, acik, R, px) {
  const Y = D.Y, GZ = L.gz || { w: 1, h: 1, eg: 0, kr: 0 }, sk = L.skin, cocuk = L.age < 15, yakin = R > 22, kadin = L.woman, yan = D.yon;
  const ex = 0.355 * (0.4 + Y.g * 0.6), ey = gozY(L), rw = 0.184 * (0.4 + GZ.w * 0.6) * (cocuk ? 1.06 : 1), h0 = (cocuk ? 0.094 : kadin ? 0.087 : 0.083) * (0.62 + 0.38 * GZ.h) * E.o * (E.asym && e < 0 ? E.asym : 1), h = h0 * acik;
  const eg = (E.tilt || 0) * 0.55 + GZ.eg * 0.45 + 0.01, ca = cos(eg), sa = sin(eg), P = (a, b) => { const U = a * rw; return [e * (ex + U * ca + b * sa), ey - U * sa + b * ca]; }, K = kalem(c, D);
  const kapk = golge(sk, 0.3), cizgi = golge(sk, 0.66), dal = (0.024 + (kadin ? 0.007 : 0)) * (E.o < 0.8 ? 1.1 : 1);
  if (o.goz === "kapali" || h < 0.012) {   // kapalı göz: kapak iner, kirpik çizgisi aşağı kavis yapar
    c.strokeStyle = kapk; c.lineWidth = px(0.03); c.beginPath(); K.m(P(-0.98, h0 * 0.3)); K.b(P(-0.5, h0 * 1.02 + 0.016), P(0.45, h0 * 1.02 + 0.016), P(1.1, h0 * 0.1)); c.stroke();
    if (R > 13) { c.strokeStyle = golge(sk, 0.78); c.lineWidth = px(0.014); c.beginPath(); K.m(P(-0.84, -h0 * 0.7)); K.b(P(-0.45, -h0 * 1.25), P(0.4, -h0 * 1.3), P(1.02, -h0 * 0.5)); c.stroke(); } return;
  }
  const ic = P(-1, h * 0.3 + 0.004), dis = P(1, -h * 0.06), ust = (q = 0) => K.b(P(-0.66, -h * 1.02 - q), P(0.3, -h * 1.62 - q), dis), alt = () => K.b(P(0.56, h * 0.86), P(-0.36, h * 1.14), ic);
  const badem = () => { c.beginPath(); K.m(ic); ust(); alt(); c.closePath(); };
  const kor = o.goz === "kor", bak = kor ? 0 : o.bak * yan, [A0x] = D.q(...P(-0.35, 0)), [A1x] = D.q(...P(0.35, 0)), kis = max(0.35, min(1, abs(A1x - A0x) / (0.7 * rw)));   // uzak gözün irisi de daralır
  const ir = (cocuk ? 0.107 : 0.1) * (E.iris || 1), iyb = min(h * 0.8 - ir + 0.012, 0.012) + (E.up || 0) + (o.yuk || 0), [ix0, iy] = D.q(...P(0, iyb)), ix = ix0 + bak * kis, renk = kor ? "#b9c4c2" : kar(L.eye && L.eye.length === 7 ? L.eye : "#4a3020", "#26140a", 0.34);
  badem(); c.fillStyle = kar(kadin || cocuk ? "#f8f0e4" : "#f5ebdd", sk, 0.18); c.fill(); c.save(); badem(); c.clip();
  if (yakin) { const [x, y] = D.q(...P(-0.94, h * 0.26)); oval(c, "rgba(206,126,104,.4)", x, y, 0.028 * kis, 0.022); }
  if (yakin && !kor) { const g = c.createRadialGradient(ix, iy + ir * 0.42, ir * 0.15, ix, iy, ir * 1.02); g.addColorStop(0, koy(renk, 1.5)); g.addColorStop(0.55, koy(renk, 1.1)); g.addColorStop(0.86, koy(renk, 0.84)); g.addColorStop(1, koy(renk, 0.62)); oval(c, g, ix, iy, ir * kis, ir); } else oval(c, renk, ix, iy, ir * kis, ir);
  oval(c, kor ? "rgba(232,238,236,.8)" : "#21130a", ix, iy, ir * kis * (kor ? 0.6 : 0.46), ir * (kor ? 0.6 : 0.46));
  c.strokeStyle = "rgba(72,34,18,.2)"; c.lineWidth = 0.07; c.beginPath(); K.m(ic); ust(-0.012); c.stroke();   // üst kapağın gölgesi
  c.restore();
  if (!kor && R > 9) oval(c, "rgba(255,252,244,.86)", ix - ir * 0.3 * kis, iy - min(ir * 0.34, h * 0.5), 0.0175 * max(0.7, kis), 0.0175);
  if (E.low) { c.fillStyle = golge(sk, 0.98); c.beginPath(); K.m(ic); K.b(P(-0.4, h * (1.1 - E.low * 1.5)), P(0.5, h * (0.86 - E.low * 1.3)), dis); K.b(P(0.6, h * 1.3), P(-0.4, h * 1.5), ic); c.closePath(); c.fill(); }   // gülen göz: alt kapak yukarı kalkar
  c.strokeStyle = cizgi; c.lineWidth = px(0.012); c.globalAlpha *= 0.6; c.beginPath(); K.m(dis); if (E.low) K.b(P(0.5, h * (0.86 - E.low * 1.3)), P(-0.4, h * (1.1 - E.low * 1.5)), ic); else K.b(P(0.56, h * 0.86), P(-0.1, h * 1.08), P(-0.62, h * 0.78)); c.stroke(); c.globalAlpha /= 0.6;
  // üst kapağın kalın çizgisi: içte ince, dışa doğru kalınlaşır, dış ucu hafifçe taşar
  c.fillStyle = kapk; c.beginPath(); K.m(ic); ust(-0.004); K.l(P(1.07, -h * 0.02 - 0.004 - (kadin ? 0.012 : 0))); K.b(P(0.46, -h * 1.62 - dal * 1.55), P(-0.62, -h * 1.02 - dal * 1.05), ic); c.closePath(); c.fill(); if (!orta(R)) { c.strokeStyle = kapk; c.lineWidth = px(0.02); c.stroke(); }
  if (R > 13) {
    const kv = 0.04 + h0 * 0.22; c.strokeStyle = golge(sk, 0.76); c.lineWidth = px(0.014); c.beginPath(); K.m(P(-0.84, -h * 0.5 - kv * 0.8)); K.b(P(-0.55, -h * 1.1 - kv * 1.05), P(0.36, -h * 1.66 - kv * 1.1), P(1.1, -h * 0.34 - kv)); c.stroke();   // kapak kıvrımı
    if (L.age > 46) { c.strokeStyle = golge(sk, 0.84); c.lineWidth = px(0.014); c.beginPath(); K.m(P(-0.6, h0 * 0.95 + 0.05)); K.b(P(-0.1, h0 * 1.3 + 0.07), P(0.5, h0 * 1.15 + 0.055), P(0.95, h0 * 0.5 + 0.04)); c.stroke();
      if (L.age > 58) for (const [a, b, d] of [[1.3, -0.03, 1.56], [1.3, 0.035, 1.58]]) { c.beginPath(); K.m(P(a, b)); K.l(P(d, b * 1.5 + 0.004)); c.stroke(); } }
  }
}
const orta = R => R > 11, gozY = L => (L.age < 15 ? 0.03 : -0.015);
// Kaş: yumuşak bir yay; iç ucu yuvarlak ve açık, ortası dolgun, dışa incelir; kenarı tüy gibi dağılır
function kas(c, D, L, e, B, renk, R) {
  const KS = L.ks || { w: 0.08, u: 1, y: 0.02, eg: 0, al: 0 }, ey = gozY(L), g = 0.4 + D.Y.g * 0.6, [be, bh, bk] = B, al = KS.al || 0, w = KS.w * (L.woman ? 0.6 : 0.56) + (L.woman ? 0.016 : 0.026), ga = c.globalAlpha;
  const u0 = (0.135 - (KS.u - 1) * 0.1) * g, u1 = (0.615 + (KS.u - 1) * 0.24) * g, v0 = ey - 0.222 + bh + be * 0.34 + al * 0.4 + KS.eg * 0.06, v1 = ey - 0.19 + bh - be * 0.3 + al * 0.3 - KS.eg * 0.1, um = u0 + (u1 - u0) * 0.52, vm = (v0 + v1) / 2 - 0.062 - bk - KS.y * 0.6;
  const n = 10, yol = q => { const p = 1 - q, cu = (um - (u0 + u1) * 0.25) * 2, cv = (vm - (v0 + v1) * 0.25) * 2; return [p * p * u0 + 2 * p * q * cu + q * q * u1, p * p * v0 + 2 * p * q * cv + q * q * v1]; }, kal = q => w * 0.5 * (q < 0.34 ? 0.6 + 0.4 * sin(q / 0.34 * 1.5708) : 1 - 0.72 * pow((q - 0.34) / 0.66, 1.25));
  const sekil = m => { const O = [], A = []; for (let i = 0; i <= n; i++) { const q = i / n, [u, v] = yol(q), t = kal(q) * m; O.push(D.q(e * u, v - t)); A.unshift(D.q(e * u, v + t)); } const [a, b] = yol(0), [x, y] = yol(1); c.beginPath(); yumusat(c, O); c.quadraticCurveTo(...D.q(e * (x + kal(1) * 1.1 * m), y), ...A[0]); yumusat(c, A, false); c.quadraticCurveTo(...D.q(e * (a - kal(0) * 1.2 * m), b), ...O[0]); c.closePath(); c.fill(); };
  c.fillStyle = renk; if (!orta(R)) { c.globalAlpha = ga * 0.86; sekil(1); c.strokeStyle = renk; c.lineWidth = 0.4 / R; c.stroke(); c.globalAlpha = ga; return; }
  for (const [m, a] of [[1.5, 0.16], [1.22, 0.3], [0.94, 0.66]]) { c.globalAlpha = ga * a; sekil(m); }
  if (R > 22) { c.lineCap = "round"; for (let i = 0; i < 9; i++) { const q = 0.04 + i * 0.09, [u, v] = yol(q), t = kal(q); c.strokeStyle = i % 2 ? koy(renk, 1.18) : koy(renk, 0.9); c.globalAlpha = ga * 0.34; c.lineWidth = max(0.01, 0.5 / R); c.beginPath(); c.moveTo(...D.q(e * u, v + t * 0.6)); c.quadraticCurveTo(...D.q(e * (u + 0.02), v), ...D.q(e * (u + 0.055), v - t * 0.7 + 0.03 * q)); c.stroke(); } }
  c.globalAlpha = ga;
}
// Burun: sırtının dış çizgisi uzak yanda, tek kalem; yakın yanda kanat ve delik
function burun(c, D, L, R, px) {
  const [kw0, tv0, tz, km, tk] = BRN[L.brn] || BRN.duz, s = D.Y.y, k = D.yon, cc = L.age < 15 ? 0.84 : L.woman ? 0.9 : 1, kw = kw0 * cc, tv = tv0 * 0.95 - (1 - cc) * 0.2, tzz = tz - (1 - cc) * 0.25, sk = L.skin, p = (x, y, z) => D.p(x * k, y * (y > 0 ? s : 1), z), ey = gozY(L), on = 1 - min(1, D.A / 0.22);
  const A0 = p(0.12, ey - 0.17, 0.965), A1 = p(0.052, ey - 0.03, 0.955), A2 = p(0.05, ey + 0.16, 1.055 + km * cc), A3 = p(tk * 0.95, tv - 0.035, tzz), A4 = p(tk * 0.7, tv + 0.052, tzz - 0.02), A5 = p(0.005, tv + 0.085, 1.07), Ao = p(-0.03, ey - 0.05, 0.965), Am = p(-0.035, ey + 0.16, 1.05 + km), At = p(-0.02, tv, tzz);
  const koy1 = golge(sk, 0.62), cz = (w, a) => { c.globalAlpha = ga * a; c.lineWidth = px(w); c.stroke(); c.globalAlpha = ga; }, ga = c.globalAlpha;
  // uzak kanat: yalnız baş öne dönükken görünür
  const Fx = p(kw * 1.16, tv + 0.03, 0.985); if (Fx[0] * k > (A3[0]) * k + 0.012) { c.strokeStyle = koy1; c.beginPath(); c.moveTo(...p(kw * 0.66, tv - 0.045, 1.02)); c.bezierCurveTo(...p(kw * 1.22, tv - 0.035, 0.985), ...p(kw * 1.24, tv + 0.06, 0.975), ...p(kw * 0.6, tv + 0.078, 1.03)); cz(0.017, 0.55); }
  // sırt: uzak göz pınarını örten dar şerit, üstünde ışık
  if (R > 9) { c.beginPath(); c.moveTo(...A1); c.quadraticCurveTo(...A2, ...A3); c.quadraticCurveTo(...p(tk * 1.25, tv + 0.02, tzz), ...A4); c.lineTo(...At); c.lineTo(...Am); c.lineTo(...Ao); c.closePath(); c.fillStyle = koy(sk, 1.035); c.fill(); }
  if (R > 13) { const [hx, hy] = p(0.01, tv - 0.035, tzz); leke(c, hx, hy, 0.085, ISIK, 0.36); c.strokeStyle = `rgba(${ISIK},.2)`; c.lineWidth = 0.03; c.beginPath(); c.moveTo(...p(0.005, ey, 0.96)); c.quadraticCurveTo(...p(0.005, ey + 0.16, 1.055 + km), ...p(0.005, tv - 0.08, tzz - 0.02)); c.stroke();
    const [gx, gy] = p(-kw * 0.9, tv - 0.03, 0.99); leke(c, gx, gy, 0.13, K1, 0.08, 0.8, 1.2); const [ax, ay] = p(0, tv + 0.13, 1.0); leke(c, ax, ay, 0.13, K1, 0.12, 1.3, 0.5); }
  c.strokeStyle = koy1; c.beginPath(); c.moveTo(...A0); c.quadraticCurveTo(...p(0.045, ey - 0.1, 0.96), ...A1); c.quadraticCurveTo(...A2, ...A3); cz(0.016, 0.2 - on * 0.1);   // sırt çizgisi: belli belirsiz
  if (R > 11) { const [ux, uy] = p(tk + 0.1, ey + 0.2, 1.02); leke(c, ux, uy, 0.15, K1, 0.13, 0.5, 1.3); }   // uzak yanın gölgesi
  c.beginPath(); c.moveTo(...p(tk * 0.82, tv - 0.1, tzz - 0.045)); c.quadraticCurveTo(...p(tk * 0.98, tv - 0.07, tzz - 0.01), ...A3); c.quadraticCurveTo(...p(tk * 1.25, tv + 0.02, tzz), ...A4); c.quadraticCurveTo(...p(tk * 0.25, tv + 0.1, tzz - 0.07), ...A5); cz(0.02, 0.8 - on * 0.3);
  // yakın kanat ve delik
  c.beginPath(); c.moveTo(...p(-kw * 0.72, tv - 0.05, 1.02)); c.bezierCurveTo(...p(-kw * 1.22, tv - 0.045, 0.985), ...p(-kw * 1.26, tv + 0.062, 0.975), ...p(-kw * 0.66, tv + 0.08, 1.03)); cz(0.019, 0.72);
  c.beginPath(); c.moveTo(...p(-kw * 0.66, tv + 0.08, 1.03)); c.quadraticCurveTo(...p(-kw * 0.42, tv + 0.048, 1.1), ...A5); cz(0.017, 0.62);
  if (R > 13) { const [nx, ny] = p(-kw * 0.42, tv + 0.072, 1.07); oval(c, "rgba(92,40,24,.44)", nx, ny, 0.036 * cc, 0.013, 0.18 * k); }
}
const karis = (ten, renk, k) => kar(ten, renk, k);
// Ağız: dudak çizgisi, üst dudağın iki kavisi, dolgun alt dudak. Konuşurken açılır
function agizCiz(c, D, L, b, R, px) {
  const { w, gul, ac, yan = 0, biyik } = b, my = b.my, g = max(-0.085, min(0.17, gul)), W = w * (1 + max(0, g) * 0.55 - ac * 0.16), sk = L.skin, ks = -g * 0.6, kadin = L.woman, dus = ac * 0.19, P = (x, y) => [x, my + y, 0.045 * (1 - min(1, (x / W) ** 2))], K = kalem(c, D);
  const ust = karis(sk, kadin ? "#a8484a" : "#9a4e3c", kadin ? 0.54 : 0.32), alt = karis(sk, kadin ? "#b85450" : "#a85444", kadin ? 0.55 : 0.28), cz = golge(karis(sk, "#8a3a2c", 0.42), 0.58), uh = kadin ? 0.056 : 0.04, ah = (kadin ? 0.07 : 0.05) * (0.7 + (L.dd ? L.dd.alt : 0.42) * 0.7);
  const Ls = P(-W, ks + yan * 0.3), Rs = P(W, ks - yan);
  if (ac > 0.04) { const ic = () => { c.beginPath(); K.m(P(-W * 0.9, ks)); K.k(P(0, -0.03), P(W * 0.9, ks)); K.b(P(W * 0.6, dus * 1.25), P(-W * 0.6, dus * 1.25), P(-W * 0.9, ks)); c.closePath(); }; ic(); c.fillStyle = "#4a1713"; c.fill(); c.save(); ic(); c.clip(); const [tx, ty] = D.q(...P(0, -0.02)), [dx, dy] = D.q(...P(0, dus * 1.02)); oval(c, "#efe4d4", tx, ty, W * 0.62 * D.co, 0.028 + dus * 0.2); oval(c, "#a85450", dx, dy, W * 0.44 * D.co, dus * 0.32); c.restore(); }
  c.fillStyle = alt; c.beginPath(); K.m(P(-W * 0.86, ks * 0.86 + 0.004)); K.b(P(-W * 0.48, dus + ah * 1.52), P(W * 0.48, dus + ah * 1.52), P(W * 0.86, ks * 0.86 + 0.004)); if (ac > 0.04) K.b(P(W * 0.56, dus * 1.16), P(-W * 0.56, dus * 1.16), P(-W * 0.86, ks * 0.86)); else K.k(P(0, g * 0.2), P(-W * 0.86, ks * 0.86)); c.closePath(); c.fill();
  if (R > 16) { const [x, y] = D.q(...P(-W * 0.1 * D.yon, dus + ah * 0.6)); oval(c, "rgba(255,232,216,.26)", x, y, W * 0.26, ah * 0.18); }
  if (!biyik) { c.fillStyle = ust; c.beginPath(); K.m(Ls); K.b(P(-W * 0.6, -uh * 0.9), P(-W * 0.34, -uh * 1.75), P(-W * 0.15, -uh * 1.5)); K.k(P(0, -uh * 1.0), P(W * 0.15, -uh * 1.5)); K.b(P(W * 0.34, -uh * 1.75), P(W * 0.6, -uh * 0.9), Rs); K.k(P(W * 0.4, 0.012), P(0, -0.004)); K.k(P(-W * 0.4, 0.012), Ls); c.closePath(); c.fill(); }
  c.strokeStyle = cz; c.lineWidth = px(0.019); c.beginPath(); K.m(Ls); K.b(P(-W * 0.55, 0.02), P(-W * 0.2, 0.012 - (ac > 0.04 ? 0.02 : 0)), P(0, -0.003)); K.b(P(W * 0.2, 0.012 - (ac > 0.04 ? 0.02 : 0)), P(W * 0.55, 0.02), Rs); c.stroke();
  if (R > 13) { c.strokeStyle = `rgba(${K1},.14)`; c.lineWidth = px(0.026); c.beginPath(); K.m(P(-W * 0.36, dus + ah * 1.5)); K.k(P(0, dus + ah * 1.86), P(W * 0.36, dus + ah * 1.5)); c.stroke(); }
}

// Kısa saç: kulağın gerisinde ense (baştan önce) ve kulağın önünde şakak (tenden sonra). Yandan sarkmaz, başın çizgisini izler
function ense(c, D, renk, acik) {
  const G = [[-1.14, 0], [-1.06, 0.5], [-0.92, 0.84], [-0.7, 1.05], [-0.2, 1.16], [0.1, 1.1], [0.3, 0.96], [0.46, 0.72], [0.62, 0.35]], s = D.Y.y;
  for (const y of [-D.yon, D.yon]) { if (y === D.yon && D.A > 0.17) continue; const L = []; const v0 = acik ? -1.13 : -0.62, n = acik ? 15 : 9; for (let i = 0; i <= n; i++) { const v = v0 + (0.54 - v0) * i / n; L.push([D.x(v * (v > 0 ? s : 1), y, ara(G, v)) + y * (0.045 - max(0, v) * 0.05), D.yd(v * (v > 0 ? s : 1))]); }
    c.fillStyle = koy(renk, 0.74); c.beginPath(); yumusat(c, L); c.lineTo(D.x(0.5, y) * 0.5, D.yd(0.72 * s)); c.lineTo(0, -0.5); c.closePath(); c.fill(); }
}
// Başı açık olanın tepesi: kısa saç (ya da yeni kazınmış başın gölgesi), alnın üstünde yumuşak bir çizgiyle biter
function tepe(c, D, renk, R, kazi) {
  const hv = u => -0.68 + 0.42 * pow(max(0, (abs(u) - 0.5) / 0.46), 1.6), L = []; for (let i = 0; i <= 12; i++) { const u = 0.96 - 1.92 * i / 12; L.push(D.q(u, hv(u))); }
  c.save(); basYol(c, D); c.clip(); if (kazi) c.globalAlpha *= 0.3; const yol = (q = 0) => { c.beginPath(); c.moveTo(-1.5, -1.6); c.lineTo(1.5, -1.6); c.lineTo(1.5, D.yd(-0.26)); yumusat(c, L.map(([x, y]) => [x, y + q]), false); c.lineTo(-1.5, D.yd(-0.26)); c.closePath(); };
  const g = c.createLinearGradient(-0.9, -1.1, 0.9, -0.2); g.addColorStop(0, koy(renk, 1.3)); g.addColorStop(0.5, renk); g.addColorStop(1, koy(renk, 0.72)); c.fillStyle = g; yol(); c.fill();
  if (R > 9) { c.fillStyle = renk; for (const [q, a] of [[0.05, 0.3], [0.1, 0.16]]) { c.globalAlpha *= a; yol(q); c.fill(); c.globalAlpha /= a; } }
  if (R > 20 && !kazi) for (let i = 0; i < 15; i++) { const u = -0.84 + i * 0.12, v = hv(u), [x0, y0] = D.q(u * 0.72, v - 0.36), [x1, y1] = D.q(u, v + 0.02); c.strokeStyle = i % 2 ? koy(renk, 1.34) : koy(renk, 0.7); c.lineWidth = max(0.012, 0.5 / R); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + u * 0.06, (y0 + y1) / 2 - 0.03, x1, y1); c.stroke(); }
  c.restore();
}
function sakak(c, D, renk, alt, kal, R) {
  const N0 = 10, v0 = -0.66, w = D.w;
  const en = v => { const q = max(0, min(1, (v - v0) / (alt - v0))); return kal * (0.085 + 0.12 * Math.sqrt(1 - q) + 0.015 * sin(q * 3.1)) * Math.sqrt(1 - pow(q, 7)); };
  for (const y of [-D.yon, D.yon]) {
    if (y === D.yon && D.A > 0.62) continue; const V = i => v0 + (alt - v0) * i / N0, O = [], I = []; for (let i = 0; i <= N0; i++) { const v = V(i); O.push([D.x(v, y) + y * 0.02, D.yd(v)]); I.unshift(D.q(y * (w(v) - en(v)), v - (i === N0 ? 0.03 : 0))); }
    c.fillStyle = renk; c.beginPath(); yumusat(c, O); yumusat(c, I, false); c.closePath(); c.fill();
    if (R > 13) { c.strokeStyle = renk; for (const [k, a] of [[0.09, 0.13], [0.045, 0.22]]) { c.globalAlpha *= a; c.lineWidth = k; c.beginPath(); yumusat(c, I.slice(0, N0 - 2)); c.stroke(); c.globalAlpha /= a; } }
    if (R > 22) for (let i = 0; i < 9; i++) { const f = 0.14 + (i % 5) * 0.19, q0 = 0.3 + (i % 3) * 0.13 + (i > 4 ? 0.2 : 0), q1 = min(0.97, q0 + 0.33), P = (q, e = 0) => { const v = v0 + (alt - v0) * q; return D.q(y * (w(v) - en(v) * f + e), v); }; c.strokeStyle = i % 2 ? koy(renk, 1.14) : koy(renk, 0.86); c.lineWidth = max(0.012, 0.5 / R); c.beginPath(); c.moveTo(...P(q0)); c.quadraticCurveTo(...P((q0 + q1) / 2, -0.012), ...P(q1)); c.stroke(); }
  }
}
// Sakal: yakın yanda kulağın önünden çene boyunca, uzak yanda yanağın dış çizgisinden iner; ucu çenenin baktığı yerde toplanır
function sakal(c, D, L, jaw, my, R, px) {
  const bl = L.beardLen, col = L.beard, s = D.Y.y, H = D.H, k = D.yon, uc = 0.55 + D.Y.u * 1.1, ka = 0.02 + 0.055 * min(1, bl), ga = c.globalAlpha, inc = R > 13;
  const ceneIn = v => jaw * max(0, min(1, (v / s - 0.5) / 0.5)), T = D.p(0, H + 0.1 + bl * 0.5 + jaw, 0.92 - bl * 0.06), v1 = 0.9 * s;
  const dis = y => { const L0 = []; for (let i = 0; i <= 9; i++) { const v = -0.16 + (v1 + 0.16) * i / 9; L0.push([D.x(v, y) * (y === -k && v < 0.34 ? 0.97 : 1) + y * ka * max(0, min(1, (v - 0.2) / 0.5)), D.yd(v) + ceneIn(v)]); }
    const J = L0[9], a = [J[0] + (T[0] - J[0]) * 0.1, J[1] + (T[1] - J[1]) * 0.6], e = [T[0] + y * 0.34 * uc * (y === k ? 0.72 : 1.05), T[1] - 0.015]; for (let i = 1; i <= 8; i++) { const q = i / 8, p = 1 - q; L0.push([p * p * p * J[0] + 3 * p * p * q * a[0] + 3 * p * q * q * e[0] + q * q * q * T[0], p * p * p * J[1] + 3 * p * p * q * a[1] + 3 * p * q * q * e[1] + q * q * q * T[1]]); } return L0; };
  const icI = y => { const w = D.w, g = 0.4 + D.Y.g * 0.6; return [[w(-0.16) * 0.83, -0.16], [w(0.1) * 0.81, 0.1 * s], [w(0.34) * 0.72, 0.34 * s], [0.5 * g, 0.47 * s], [0.385 * g, 0.55 * s], [0.325, my], [0.28, my + 0.09 + jaw], [0.15, my + 0.16 + jaw], [0, my + 0.145 + jaw]].map(([u, v]) => D.q(y * u, v, 0.015)); };
  const Oy = dis(-k), Ou = dis(k), Iy = icI(-k), Iu = icI(k), sekil = () => { c.beginPath(); yumusat(c, Oy); yumusat(c, [...Ou].reverse(), false); yumusat(c, Iu, false); yumusat(c, [...Iy].reverse(), false); c.closePath(); };
  const yer = (A, q) => { const t = max(0, min(0.9999, q)) * (A.length - 1), i = Math.floor(t), f = t - i; return [A[i][0] + (A[i + 1][0] - A[i][0]) * f, A[i][1] + (A[i + 1][1] - A[i][1]) * f]; };
  if (orta(R)) leke(c, T[0] - k * 0.05, T[1] - 0.04, 0.56, "24,10,6", 0.3, 1, 0.46); else { c.fillStyle = "rgba(0,0,0,.14)"; c.beginPath(); c.ellipse(T[0] - k * 0.06, T[1] - 0.05, 0.36, 0.14, 0, 0, TAU); c.fill(); }   // boyna ve yakaya düşen gölge
  if (R > 9) { c.save(); basYol(c, D); c.clip(); c.strokeStyle = col; for (const [w, a] of R > 17 ? TUY : TUY1) { c.globalAlpha = a * ga; c.lineWidth = w; for (const A of [Iy, Iu]) { c.beginPath(); yumusat(c, A.slice(0, 6)); c.stroke(); } } c.restore(); }   // ayva tüyü: yanakta tene yumuşak geçiş
  if (inc) { c.strokeStyle = col; c.lineWidth = px(0.024); for (const [A, y] of [[Oy, -k], [Ou, k]]) for (let i = 0; i < 13; i++) { const q = 0.42 + i * 0.044, [ax, ay] = yer(A, q), [bx, by] = yer(A, min(1, q + 0.08)), n = (0.018 + (i * 7 % 5) * 0.006) * (0.7 + bl * 0.4); c.beginPath(); c.moveTo(ax - y * 0.02, ay - 0.02); c.quadraticCurveTo((ax + bx) / 2 + y * n * 0.8, (ay + by) / 2 + n * 0.4, bx + y * n * 0.5, by + n * 1.1); c.stroke(); } }   // kenarda dağınık teller
  sekil(); { const g = c.createLinearGradient(-0.85 * k, 0.1, 0.9 * k, 0.9); g.addColorStop(0, koy(col, 0.9)); g.addColorStop(0.28, koy(col, 1.1)); g.addColorStop(0.62, koy(col, 0.98)); g.addColorStop(1, koy(col, 0.74)); c.fillStyle = g; } c.fill();
  c.save(); sekil(); c.clip();
  leke(c, T[0] + k * 0.1, T[1], 0.75 + bl * 0.3, "0,0,0", 0.15); { const [x, y] = D.q(0, my + 0.2 + jaw); leke(c, x, y, 0.3, "0,0,0", 0.13, 1.2, 0.5); }
  leke(c, D.x(0.5, -k), D.yd(0.42), 0.34, "0,0,0", 0.1, 0.7, 1.2);
  const say = inc ? 19 : R > 7 ? 5 : 0; c.lineWidth = px(inc ? 0.0155 : 0.028);
  for (const [A, I, y] of [[Oy, Iy, -k], [Ou, Iu, k]]) for (let i = 0; i < say; i++) { const q = 0.03 + i / say * 0.96, a = yer(I, q), b = yer(A, min(1, q * 0.92 + 0.13 + (i % 3) * 0.05)), d = i % 2; c.strokeStyle = d ? koy(col, 1.22) : koy(col, 0.76); c.globalAlpha = ga * (d ? 0.42 : 0.42); const m = yer(A, min(1, q * 0.8 + 0.04)); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2 + (m[0] - (a[0] + b[0]) / 2) * 0.42, a[1] * 0.42 + b[1] * 0.58, ...b); c.stroke(); }
  c.restore();
  c.strokeStyle = koy(col, 0.72); c.lineWidth = px(0.018); c.globalAlpha = ga * (inc ? 0.38 : 0.8); c.beginPath(); yumusat(c, Oy); yumusat(c, [...Ou].reverse(), false); c.stroke(); c.globalAlpha = ga;
}
// Bıyık: burnun altından iki yana; uzak yarısı kısalır. tur: "sakalli" | "ince" | "pala"
function biyik(c, D, L, my, R, px, tur) {
  const col = L.beard || "#2a1a10", ga = c.globalAlpha, [en, ucY, ub] = tur === "sakalli" ? [0.37, 0.115, 0.15] : tur === "ince" ? [0.3, 0.015, 0.1] : [0.47, 0.05, 0.155], dz = 0.045;
  const P = (e, u, v) => D.q(e * u, my + v, dz), yol = () => { c.beginPath(); for (const e of [-1, 1]) { if (tur === "ince") { c.moveTo(...P(e, 0.025, -0.1)); c.bezierCurveTo(...P(e, 0.11, -0.13), ...P(e, 0.21, -0.095), ...P(e, en, ucY)); c.bezierCurveTo(...P(e, 0.2, -0.04), ...P(e, 0.11, -0.055), ...P(e, 0.025, -0.062)); }
    else { c.moveTo(...P(e, 0, -ub + 0.022)); c.bezierCurveTo(...P(e, 0.09, -ub - 0.04), ...P(e, 0.27, -ub - 0.015), ...P(e, en, ucY)); if (tur === "pala") c.quadraticCurveTo(...P(e, en * 0.92, ucY + 0.035), ...P(e, en * 0.8, ucY + 0.02)); c.bezierCurveTo(...P(e, 0.27, -0.008), ...P(e, 0.13, -0.03), ...P(e, 0, -0.016)); } c.closePath(); } };
  if (tur === "ince") c.globalAlpha = ga * 0.74; yol(); c.fillStyle = koy(col, 0.96); c.fill(); if (!orta(R)) { c.strokeStyle = col; c.lineWidth = 0.5 / R; c.stroke(); }
  if (R > 13 && tur !== "ince") { c.save(); yol(); c.clip(); for (const e of [-1, 1]) for (let i = 0; i < 10; i++) { const q = i / 9; c.strokeStyle = koy(col, i % 2 ? 0.8 : 1.2); c.lineWidth = px(0.0145); c.beginPath(); c.moveTo(...P(e, 0.015 + q * 0.17, -ub - 0.01 + q * 0.03)); c.quadraticCurveTo(...P(e, 0.11 + q * 0.18, -0.09 + q * 0.03), ...P(e, 0.18 + q * (en - 0.15), ucY * q - 0.01 + q * 0.012)); c.stroke(); } c.restore(); }
  c.globalAlpha = ga;
}
// Yaş ve duygu çizgileri
function cizgiler(c, D, L, expr, my, R, px) {
  if (R < 12) return; const yas = L.age || 30, s = D.Y.y, K = kalem(c, D), ey = gozY(L), d = min(1, max(0, (yas - 44) / 26)), renk = golge(L.skin, 0.77); c.strokeStyle = renk;
  const hf = L.woman ? 0.55 : 1, aln = (v, e, a) => { a *= hf; c.globalAlpha *= a; c.lineWidth = px(0.018); c.beginPath(); K.m([-0.3, v + 0.02]); K.k([0, v + e], [0.3, v + 0.02]); c.stroke(); c.globalAlpha /= a; };
  if (yas > 44) { aln(ey - 0.395, -0.05, 0.45 + d * 0.4); if (yas > 58) aln(ey - 0.47, -0.05, 0.6);
    for (const e of [-1, 1]) { c.globalAlpha *= hf * (0.5 + d * 0.45); c.lineWidth = px(0.018); c.beginPath(); K.m([e * 0.2, 0.39 * s]); K.k([e * 0.325, 0.47 * s], [e * 0.35, my - 0.01]); c.stroke(); c.globalAlpha /= hf * (0.5 + d * 0.45); } }
  if (expr === "ofkeli") for (const e of [-1, 1]) { c.lineWidth = px(0.02); c.beginPath(); K.m([e * 0.055, ey - 0.3]); K.l([e * 0.045, ey - 0.16]); c.stroke(); }
  if (yas >= 24 && (expr === "endiseli" || expr === "saskin" || expr === "uzgun")) { aln(ey - 0.36, expr === "saskin" ? -0.05 : 0.03, 0.8); if (expr !== "uzgun") aln(ey - 0.44, expr === "saskin" ? -0.05 : 0.03, 0.6); }
  if (expr === "mutlu" && !L.woman) for (const e of [-1, 1]) { c.globalAlpha *= yas > 30 ? 0.8 : 0.45; c.lineWidth = px(0.018); c.beginPath(); K.m([e * 0.22, 0.4 * s]); K.k([e * 0.37, 0.48 * s], [e * 0.38, my - 0.02]); c.stroke(); c.globalAlpha /= yas > 30 ? 0.8 : 0.45; }
}
// Çil, kaştaki kılıç izi
function izler(c, D, L, R) {
  const ey = gozY(L);
  if (L.cil && R > 8) for (const [a, b, k] of [[-0.42, 0.15, 1], [-0.32, 0.22, 0.8], [-0.52, 0.24, 0.7], [-0.39, 0.31, 0.9], [-0.25, 0.14, 0.8], [-0.22, 0.27, 0.6], [-0.48, 0.09, 0.6], [0.42, 0.15, 0.9], [0.33, 0.22, 0.8], [0.5, 0.26, 0.8], [0.4, 0.32, 0.7], [0.25, 0.13, 0.9], [0.21, 0.27, 0.6], [-0.05, 0.1, 0.7], [0.03, 0.17, 0.8]]) { const [x, y] = D.q(a, b, abs(a) < 0.1 ? 0.12 : 0); oval(c, `rgba(172,98,54,${(0.2 + k * 0.24).toFixed(2)})`, x, y, max(0.016 * k, 0.5 / R), max(0.013 * k, 0.45 / R)); }
  if (L.yara && R > 8) { const K = kalem(c, D), a = -0.37; c.strokeStyle = kar(L.skin, "#fff0e2", 0.22); c.lineWidth = max(0.026, 0.7 / R); c.beginPath(); K.m([a + 0.01, ey - 0.335]); K.l([a - 0.045, ey - 0.185]); c.stroke(); if (R > 13) { c.globalAlpha *= 0.5; c.strokeStyle = golge(L.skin, 0.72); c.lineWidth = max(0.013, 0.5 / R); c.beginPath(); K.m([a - 0.1, ey + 0.2]); K.l([a - 0.125, ey + 0.3]); c.stroke(); c.globalAlpha /= 0.5; } }
}

// Saç ve kulakla birlikte bütün baş. L: { skin, age, beard, beardLen, mustache, brow, sac, eye, yuz, ks, gz, brn, dd, cil, al, yara, genc, woman, gozluk }
// o: { R: ekrandaki yarıçap (piksel), t, talk, seed, expr, exprT, gaze (yana −1…1 ya da [yana, aşağı]), goz: "kapali" | "kor", kis, ortu: saç ve kulak örtülü, ara(c): yüzden sonra, kulaktan önce çizilecek }
export function suratCiz(c, D, L, o) {
  const R = o.R, px = w => max(w, 0.62 / R), t = o.t || 0, seed = o.seed || 0, expr = o.expr || "sakin", s = D.Y.y, k = D.yon, sac = o.sac || "#2e1c12", dolu = L.beard && L.beardLen > 0.2, gur = L.mustache || dolu;
  c.save(); c.lineCap = c.lineJoin = "round";
  if (!o.ortu) ense(c, D, sac, o.acik);
  tenCiz(c, D, L, o);
  if (o.acik && !o.ortu) tepe(c, D, sac, R, o.acik === "kazi");
  if (!o.ortu) sakak(c, D, dolu ? L.beard : sac, dolu ? 0.02 : L.age < 15 ? 0.06 : 0.17, L.age > 60 ? 0.8 : 1, R);
  izler(c, D, { ...L, yara: false }, R);
  if (!o.ortu && !o.acik) alinGolge(c, D, R);
  const acik = min(kirp(t, seed), o.exprT != null && o.exprT < 0.2 ? max(0.1, o.exprT / 0.2) : 1) * (o.kis || 1), E = GOZ[expr] || { o: 1 }, E0 = { ...E, o: E.o * (L.age > 58 ? 0.92 : 1) }, kas0 = KAS[expr] || [-0.02, -0.01, 0.01], kr = L.brow || (L.beard ? (L.age > 55 ? kar("#a8a197", L.beard.length === 7 ? L.beard : "#a8a197", 0.3) : L.beard) : L.sac || "#2a160c"), my = (L.age < 15 ? 0.6 : 0.635) * s;
  const [gx, gy] = Array.isArray(o.gaze) ? o.gaze : [o.gaze, 0], bak = (gx ? gx * 0.05 : bakis(t, seed) * 0.03) + 0.012 + (E.side || 0) * 0.8, ag = o.talk > 0 ? agiz(t, seed) * min(1, o.talk * 1.6) : 0, saskin = expr === "saskin", jaw = ag * 0.085 + (saskin ? 0.05 : 0);
  cizgiler(c, D, L, expr, my, R, px);
  for (const e of [k, -k]) { goz(c, D, L, { goz: o.goz, bak, yuk: gy * 0.045 }, e, E0, acik, R, px); kas(c, D, L, e, expr === "supheli" && e > 0 ? [-0.02, -0.11, 0.07] : kas0, kr, R); }
  if (L.yara) izler(c, D, { ...L, cil: false }, R);
  if (orta(R) && (expr === "mutlu" || expr === "duygulu" || expr === "ofkeli")) for (const e of [-1, 1]) { const [x, y] = D.q(e * 0.5, 0.28 * s); leke(c, x, y, 0.27, expr === "ofkeli" ? "196,58,44" : "216,92,78", 0.26, e === k ? D.co : 1, 0.75); }
  const DD = L.dd || { w: 1, alt: 0.42, gul: 0, yan: 0 }, gul = (GUL[expr] ?? 0.045) + (DD.gul || 0), mw = (saskin ? 0.15 : 0.25) * DD.w * (L.age < 15 ? 0.9 : 1);
  if (dolu) { if (L.genc) { c.save(); c.globalAlpha *= 0.62; } sakal(c, D, L, jaw, my, R, px); if (L.genc) c.restore(); }
  agizCiz(c, D, L, { my: my + (gur ? 0.02 : 0), w: gur ? min(mw, 0.215) : mw * (L.woman ? 0.9 : 1), gul: gur ? max(-0.05, min(gul, 0.07)) : gul, ac: saskin ? (gur ? 0.6 : 0.9) : ag * (gur ? 0.75 : 1), yan: gur ? 0 : DD.yan, biyik: gur }, R, px);
  burun(c, D, L, R, px);
  if (gur) biyik(c, D, L, my, R, px, dolu ? "sakalli" : L.beardLen < 0.12 && L.age < 21 ? "ince" : "pala");
  const yas = max(o.yas || 0, expr === "duygulu" ? 0.42 : expr === "uzgun" ? 0.24 : 0); if (yas && R > 8) yasCiz(c, D, { my, ey: gozY(L), t, mik: yas, seed, silen: o.silen, R });   // dolan göz, süzülen yaş (jest.js)
  if (o.ter && R > 8) terCiz(c, D, gozY(L), o.ter, t, R);
  if (L.gozluk) gozlukCiz(c, D, R, px);
  if (!o.ortu) for (const y of [k, -k]) if (y === -k || D.A < 0.17) kulak(c, D, y, L.skin, R, px);
  c.restore();
}

// Başlığın alına ve şakağa düşen gölgesi: yüzün çizgisinden taşmaz
export function alinGolge(c, D, R) {
  c.save(); basYol(c, D); c.clip(); egikTak(c, Math.asin(D.si)); c.lineCap = "round";
  for (const [w, a] of orta(R) ? ALIN : ALIN1) { c.strokeStyle = `rgba(96,48,28,${a.toFixed(3)})`; c.lineWidth = w; c.beginPath(); c.moveTo(-1.12, -0.06); c.bezierCurveTo(-0.84, -0.42, -0.4, -0.55, 0, -0.55); c.bezierCurveTo(0.4, -0.55, 0.84, -0.42, 1.12, -0.06); c.stroke(); } c.restore();
}
// Burun gözlüğü: iki yuvarlak çerçeve, burnun üstünde köprü, yakın camdan kulağa giden ip. Gözler üstünden bakar
function gozlukCiz(c, D, R, px) {
  const k = D.yon, v = 0.215, r = 0.185, cam = e => { const [x, y] = D.q(e * 0.325, v, 0.1), [a] = D.q(e * 0.225, v, 0.1), [b] = D.q(e * 0.425, v, 0.1); return [x, y, r * max(0.42, min(1, abs(b - a) / 0.2))]; }, Y = cam(-k), U = cam(k);
  c.lineCap = "round"; c.strokeStyle = "rgba(58,36,20,.8)"; c.lineWidth = px(0.022); c.beginPath(); c.moveTo(Y[0] - k * Y[2], Y[1] - 0.04); c.lineTo(D.x(0.0, -k) + k * 0.02, D.yd(-0.02)); c.stroke();
  for (const [x, y, a] of [U, Y]) { const g = (q = 0) => { c.beginPath(); c.ellipse(x, y, a + q, r + q, 0, 0, TAU); };
    g(); c.fillStyle = "rgba(226,240,244,.2)"; c.fill(); c.strokeStyle = "#4a2e18"; c.lineWidth = px(0.042); g(); c.stroke();
    if (R > 22) { c.strokeStyle = "rgba(214,170,96,.8)"; c.lineWidth = px(0.014); c.beginPath(); c.ellipse(x, y, a + 0.006, r + 0.006, 0, Math.PI * 1.1, Math.PI * 1.75); c.stroke(); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = px(0.016); c.beginPath(); c.moveTo(x - a * 0.42, y + r * 0.2); c.lineTo(x - a * 0.02, y - r * 0.38); c.moveTo(x - a * 0.12, y + r * 0.3); c.lineTo(x + a * 0.16, y - r * 0.1); c.stroke(); } }
  const [nx, ny] = D.p(0.02 * k, 0.1, 1.08); c.strokeStyle = "#4a2e18"; c.lineWidth = px(0.042); c.beginPath(); c.moveTo(Y[0] + k * Y[2] * 0.92, Y[1] - r * 0.3); c.quadraticCurveTo(nx, ny - 0.09, U[0] - k * U[2] * 0.92, U[1] - r * 0.3); c.stroke();
}
// Boyun: yakın kenarı kulağın gerisinden, uzak kenarı çenenin altından iner; çenenin gölgesi düşer. alt: boynun bittiği yer (r'ye göre), kal: kalınlık
export function boyunCiz(c, D, L, R, alt, kal = 1) {
  const k = D.yon, a = D.A / 0.44, sk = L.skin, px = w => max(w, 0.62 / R), n = -0.5 * kal - 0.07 * a, u = 0.5 * kal - 0.07 * a, m = (n + u) / 2, nb = -0.56 * kal, ub = 0.53 * kal;
  const yol = () => { c.beginPath(); c.moveTo(k * n, 0.3); c.bezierCurveTo(k * (n + 0.03), 0.7, k * (n + 0.04), alt - 0.3, k * nb, alt - 0.02); c.quadraticCurveTo(0, alt + 0.2, k * ub, alt - 0.02); c.bezierCurveTo(k * u, alt - 0.3, k * (u - 0.02), 0.95, k * u, 0.6); c.closePath(); };
  c.save(); yol(); const g = c.createLinearGradient(k * n, 0, k * u, 0); g.addColorStop(0, golge(sk, 0.84)); g.addColorStop(0.35, golge(sk, 0.97)); g.addColorStop(1, golge(sk, 0.78)); c.fillStyle = g; c.fill();
  c.strokeStyle = golge(sk, 0.68); c.lineWidth = px(0.02); c.beginPath(); c.moveTo(k * n, 0.3); c.bezierCurveTo(k * (n + 0.03), 0.7, k * (n + 0.04), alt - 0.3, k * nb, alt - 0.02); c.moveTo(k * ub, alt - 0.02); c.bezierCurveTo(k * u, alt - 0.3, k * (u - 0.02), 0.95, k * u, 0.6); c.stroke();
  yol(); c.clip(); for (const [dx, dy, q] of orta(R) ? [[-0.07, 0.34, 0.08], [-0.06, 0.25, 0.09], [-0.05, 0.17, 0.1], [-0.03, 0.09, 0.11]] : [[-0.05, 0.16, 0.24]]) { c.save(); c.translate(dx * k, dy); basYol(c, D, 14); c.restore(); c.fillStyle = `rgba(78,30,16,${q})`; c.fill(); }
  if (R > 20) { c.strokeStyle = golge(sk, 0.8); c.lineWidth = px(0.018); c.lineCap = "round"; c.beginPath(); c.moveTo(k * (n + 0.1), 0.62); c.quadraticCurveTo(k * (n + 0.24), alt - 0.22, k * (m + 0.1), alt + 0.02); c.stroke(); if (!L.woman && L.age > 17) { c.globalAlpha *= 0.6; c.beginPath(); c.moveTo(k * (u - 0.1), alt - 0.3); c.quadraticCurveTo(k * (u - 0.01), alt - 0.22, k * (u - 0.1), alt - 0.14); c.stroke(); } }
  c.restore();
}
