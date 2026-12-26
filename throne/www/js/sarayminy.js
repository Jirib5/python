// Kütahya sarayının haritası, 16. yüzyıl minyatürü gibi (2.67): Matrakçı Nasuh'un şehir tasvirlerindeki usulle
// zemin tepeden, bütün yapılar karşıdan; renkler düz, kenarlar ince mürekkep çizgisi, gölge ve parlaklık yok.
// (Sarayın o günkü görünüşü belgelenemedi; yapı türleri dönemin saray, konak, hamam ve imaretlerine göredir.)
import { PLACES } from "./config.js";
import { shade } from "./art.js";

const TAU = Math.PI * 2, INK = "#3b2a20";
const rnd = n => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
export const PENCERE = [];   // gece yanacak pencereler: [yer, x, y, en, boy]
let c, K = 1, KAR = false, GUZ = false, YER = null;
const col = a => shade(a, K);
const kar = a => KAR ? "#eef1f0" : a;
const cizgi = (lw = 1.3, a = INK) => { c.strokeStyle = col(a); c.lineWidth = lw; c.stroke(); };
const R = (a, x, y, w, h, lw = 1.3) => { c.fillStyle = col(a); c.beginPath(); c.rect(x, y, w, h); c.fill(); if (lw) cizgi(lw); };
const P = (a, pts, lw = 1.3) => { c.fillStyle = col(a); c.beginPath(); pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); c.fill(); if (lw) cizgi(lw); };
const O = (a, x, y, rx, ry = rx, lw = 0) => { c.fillStyle = col(a); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); if (lw) cizgi(lw); };
const L = (a, lw, ...p) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); cizgi(lw, a); };

// ---------- yapı parçaları
// sivri kemer: taban ortası x, taban y
function kemer(a, x, y, w, h, lw = 1.1) {
  const s = y - h + w * 0.62; c.fillStyle = col(a); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, s); c.quadraticCurveTo(x - w / 2, y - h + w * 0.12, x, y - h); c.quadraticCurveTo(x + w / 2, y - h + w * 0.12, x + w / 2, s); c.lineTo(x + w / 2, y); c.closePath(); c.fill(); if (lw) cizgi(lw);
}
function pencere(x, y, w, h, kafes) {
  R("#e9dcc0", x - 1.6, y - 1.6, w + 3.2, h + 3.2, 0.9); R(kafes ? "#8a5a34" : "#38485c", x, y, w, h, 0);
  if (kafes) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = -h; i < w; i += 3.4) { L("#e2c48e", 0.7, [x + i, y + h], [x + i + h, y]); L("#e2c48e", 0.7, [x + i, y], [x + i + h, y + h]); } c.restore(); }
  else { L("#c9b48a", 0.8, [x + w / 2, y], [x + w / 2, y + h]); L("#c9b48a", 0.8, [x, y + h / 2], [x + w, y + h / 2]); }
  PENCERE.push([YER, x, y, w, h]);
}
const pencereler = (x0, x1, y, n, w, h, kafes) => { for (let i = 0; i < n; i++) pencere(x0 + (x1 - x0) * (i + 0.5) / n - w / 2, y, w, h, kafes); };
const kemerPencere = (x, y, w, h) => { kemer("#e9dcc0", x, y + 1.5, w + 4, h + 4, 0.9); kemer("#38485c", x, y, w, h, 0); L("#c9b48a", 0.8, [x, y], [x, y - h + 2]); PENCERE.push([YER, x - w / 2, y - h * 0.8, w, h * 0.8]); };
// kiremit çatı: iki yana kırma, sıra sıra oluklu kiremit
function kiremit(x, y, w, h, ic = 0.16, a = "#b5472f") {
  const q = w * ic, S = [[x, y], [x + q, y - h], [x + w - q, y - h], [x + w, y]]; P(kar(a), S, 0);
  c.save(); c.beginPath(); S.forEach(([X, Y], i) => c[i ? "lineTo" : "moveTo"](X, Y)); c.closePath(); c.clip();
  const n = Math.max(2, Math.round(h / 6)); if (!KAR) for (let j = 0; j < n; j++) { const Y = y - h * j / n, b = h / n; for (let X = x + (j % 2 ? 3 : 0); X < x + w; X += 6) { c.beginPath(); c.moveTo(X, Y - b * 0.2); c.quadraticCurveTo(X + 3, Y - b * 1.1, X + 6, Y - b * 0.2); cizgi(0.8, "#7d2a1c"); } }
  else for (let X = x + 5; X < x + w; X += 11) L("#c3ccd2", 0.9, [X, y], [X, y - 5]);
  c.restore(); c.beginPath(); S.forEach(([X, Y], i) => c[i ? "lineTo" : "moveTo"](X, Y)); c.closePath(); cizgi(1.4); R("#7a4b2c", x - 2, y - 1, w + 4, 3, 0.8);
}
// kurşun kubbe: düz gri mavi, dikey kaburgalar, altın alem
function kubbe(x, y, r, o = {}) {
  const h = r * (o.b || 0.92); if (o.kasnak) { R("#e6d7b4", x - r * 0.98, y - o.kasnak, r * 1.96, o.kasnak, 1.1); for (let i = 0; i < 5; i++) R("#38485c", x - r * 0.78 + i * r * 0.36, y - o.kasnak * 0.78, r * 0.13, o.kasnak * 0.56, 0); y -= o.kasnak; }
  c.fillStyle = col(kar(o.a || "#8b9fb0")); c.beginPath(); c.moveTo(x - r, y); c.bezierCurveTo(x - r, y - h * 0.75, x - r * 0.45, y - h, x, y - h * 1.06); c.bezierCurveTo(x + r * 0.45, y - h, x + r, y - h * 0.75, x + r, y); c.closePath(); c.fill(); cizgi(1.3);
  if (!KAR) for (const u of [-0.6, -0.22, 0.22, 0.6]) { c.beginPath(); c.moveTo(x + r * u, y); c.quadraticCurveTo(x + r * u * 0.95, y - h * 0.7, x + r * u * 0.18, y - h * 1.02); cizgi(0.8, "#5f7285"); }
  if (o.fil) for (const [a, b] of [[-0.5, 0.3], [0, 0.3], [0.5, 0.3], [-0.26, 0.62], [0.26, 0.62]]) O("#f2dc8a", x + r * a, y - h * b, Math.max(1.4, r * 0.09), Math.max(1.4, r * 0.09), 0.7);
  const t = y - h * 1.06, z = Math.max(4, r * 0.24); L("#c8932a", 1.6, [x, t], [x, t - z]); O("#e2b23c", x, t - z * 0.4, z * 0.17); if (!o.sade) { c.beginPath(); c.arc(x, t - z - 2, z * 0.27, -0.3, Math.PI + 0.3); cizgi(1.3, "#c8932a"); }
}
function minare(x, y, h, w = 7) {
  R("#eadfc4", x - w / 2, y - h * 0.7, w, h * 0.7, 1); R("#eadfc4", x - w * 0.85, y - h * 0.73, w * 1.7, h * 0.05, 1); R("#eadfc4", x - w * 0.36, y - h * 0.84, w * 0.72, h * 0.12, 1); P(kar("#8b9fb0"), [[x - w * 0.48, y - h * 0.84], [x, y - h], [x + w * 0.48, y - h * 0.84]], 1); L("#c8932a", 1.2, [x, y - h], [x, y - h - 4]);
}
const tas = (x, y, w, h, a = "#d9c8a0") => { R(a, x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let j = 0, Y = y + 7; Y < y + h; Y += 7, j++) { L("#a8946c", 0.7, [x, Y], [x + w, Y]); for (let X = x + (j % 2 ? 6 : 12); X < x + w; X += 13) L("#a8946c", 0.7, [X, Y], [X, Y - 7]); } c.restore(); };
// çini kuşak: beyaz zemin, lacivert ve firuze baklava
const cini = (x, y, w, h) => { R("#f2efe4", x, y, w, h, 0.9); const n = Math.round(w / h); for (let i = 0; i < n; i++) { const X = x + w * (i + 0.5) / n, Y = y + h / 2, r = h * 0.36; P(i % 2 ? "#1f7f8c" : "#27508f", [[X - r, Y], [X, Y - r], [X + r, Y], [X, Y + r]], 0); } };
const baca = (x, y, h = 12, w = 7) => { R("#cdb48a", x - w / 2, y - h, w, h, 1); P(kar("#9a5a3c"), [[x - w * 0.75, y - h], [x, y - h - 5], [x + w * 0.75, y - h]], 1); };
const kapi = (x, y, w, h) => { kemer("#efe2c2", x, y, w + 6, h + 5, 1); kemer("#7a3f22", x, y, w, h, 0.9); L("#c99a4a", 0.9, [x, y], [x, y - h + 3]); };
const sutunlu = (x0, x1, y, n, h, ic = "#6e5440") => { const g = (x1 - x0) / n; R(ic, x0, y - h, x1 - x0, h, 1); for (let i = 0; i < n; i++) { const X = x0 + g * (i + 0.5); c.fillStyle = col("#eee0bd"); c.beginPath(); c.rect(X - g / 2, y - h, g, h); const w = g * 0.78, s = y - h * 0.92 + w * 0.5; c.moveTo(X - w / 2, y); c.lineTo(X - w / 2, s); c.quadraticCurveTo(X - w / 2, y - h * 0.88, X, y - h * 0.92); c.quadraticCurveTo(X + w / 2, y - h * 0.88, X + w / 2, s); c.lineTo(X + w / 2, y); c.closePath(); c.fill("evenodd"); cizgi(0.8); } };

// ---------- bitkiler
function servi(x, y, h) { L("#5f4028", Math.max(1.4, h * 0.05), [x, y], [x, y - h * 0.16]); c.fillStyle = col(KAR ? "#6d8a7c" : "#2c5a3c"); c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + h * 0.2, y - h * 0.5, x + h * 0.17, y - h * 0.12, x, y - h * 0.12); c.bezierCurveTo(x - h * 0.17, y - h * 0.12, x - h * 0.2, y - h * 0.5, x, y - h); c.fill(); cizgi(1, "#1c3a28"); for (const u of [0.3, 0.48, 0.66]) { c.beginPath(); c.moveTo(x - h * 0.07, y - h * u); c.quadraticCurveTo(x, y - h * (u - 0.07), x + h * 0.07, y - h * u); cizgi(0.8, KAR ? "#eef1f0" : "#5f8f5a"); } }
function agac(x, y, r, i = 0, meyve = null) { L("#6b4a2e", Math.max(1.6, r * 0.24), [x, y], [x, y - r * 1.1]); const a = KAR ? "#dfe6e4" : GUZ ? ["#c98a3a", "#b86a34", "#a8963e"][i % 3] : ["#5f8a44", "#6f9a4c", "#4f7c40"][i % 3]; const Y = y - r * 1.7; for (const [u, v, q] of [[-0.62, 0.22, 0.58], [0.62, 0.22, 0.58], [0, -0.38, 0.72], [0, 0.2, 0.7]]) O(a, x + r * u, Y + r * v, r * q, r * q, 1); for (const [u, v, q] of [[-0.55, 0.2, 0.48], [0.55, 0.2, 0.48], [0, -0.3, 0.6], [0, 0.18, 0.6]]) O(a, x + r * u, Y + r * v, r * q); if (!KAR) for (const [u, v] of [[-0.55, 0.05], [0.1, -0.5], [0.5, 0.25], [-0.1, 0.3]]) O(meyve || (GUZ ? "#e0b060" : "#8fb85e"), x + r * u, Y + r * v, Math.max(1.2, r * 0.13)); }
function ot(x, y, i) { if (KAR) return; for (const d of [-2.6, 0, 2.6]) L("#4f7440", 0.9, [x, y], [x + d, y - 5]); if (i % 3 === 0) O(["#d0453a", "#f0e2c0", "#3f6ea8"][(i / 3 | 0) % 3], x, y - 6.4, 1.8); }

// ---------- şehir evi: taş alt kat, ahşap çıkma üst kat, geniş saçak
export function evCiz(x, y, w, i) {
  const h = w * 0.8, a = ["#eadab4", "#e6bfa0", "#cfd6c6", "#dcc48c", "#d9b3a0"][i % 5]; tas(x + w * 0.08, y - h * 0.4, w * 0.84, h * 0.4, "#cfbd94"); kapi(x + w * (i % 2 ? 0.32 : 0.68), y, w * 0.15, h * 0.28);
  R(a, x, y - h * 0.8, w, h * 0.4, 1.1); for (const u of [0.08, 0.5, 0.92]) L("#9a6a44", 1, [x + w * u, y - h * 0.8], [x + w * u, y - h * 0.4]); YER = null; pencereler(x + w * 0.1, x + w * 0.9, y - h * 0.7, 4, w * 0.09, h * 0.2, i % 3 === 0); kiremit(x - w * 0.09, y - h * 0.8, w * 1.18, h * 0.34, 0.2, ["#b5472f", "#a8402c", "#bf5a38"][i % 3]); if (i % 2) baca(x + w * 0.74, y - h * 1.08, 7, 5);
}
function cami(x, y, s) { minare(x + s * 0.78, y, s * 2.1, s * 0.16); tas(x - s * 0.6, y - s * 0.62, s * 1.2, s * 0.62, "#e6d7b4"); kemerPencere(x - s * 0.38, y - s * 0.2, s * 0.13, s * 0.26); kemerPencere(x + s * 0.38, y - s * 0.2, s * 0.13, s * 0.26); kapi(x, y, s * 0.22, s * 0.38); kubbe(x, y - s * 0.62, s * 0.52, { kasnak: s * 0.14 }); }
function kale(x, y, s) {   // Kütahya kalesi: tepede yuvarlak burçlar
  const bur = (X, h, w) => { tas(X - w / 2, y - h, w, h, "#d3bd92"); for (let i = 0; i < 3; i++) R("#d3bd92", X - w / 2 + i * w * 0.38, y - h - 6 * s, w * 0.24, 6 * s, 1); R(INK, X - 1.5 * s, y - h * 0.62, 3 * s, 8 * s, 0); };
  tas(x - 100 * s, y - 26 * s, 200 * s, 26 * s, "#dcc79c"); for (let i = 0; i < 20; i++) R("#dcc79c", x - 100 * s + i * 10.2 * s, y - 31 * s, 5 * s, 5 * s, 0.9); kapi(x, y, 13 * s, 18 * s); [-100, -62, -24, 24, 62, 100].forEach((d, i) => bur(x + d * s, (i % 2 ? 46 : 38) * s, 20 * s)); L("#7a4b2c", 1.4, [x + 24 * s, y - 38 * s], [x + 24 * s, y - 66 * s]); P("#b3202c", [[x + 24 * s, y - 66 * s], [x + 46 * s, y - 60 * s], [x + 24 * s, y - 53 * s]], 1);
}

// ---------- saray yapıları: kutu içinde, tabanı ad yazısının hemen üstünde
const YAPI = {
  oda(x, y, w) {   // iki katlı köşk: taş alt kat, çıkmalı üst kat
    tas(x + 12, y - 30, w - 24, 30); kapi(x + w / 2, y, 15, 22); for (const u of [0.22, 0.78]) kemerPencere(x + w * u, y - 7, 9, 14);
    R("#efe0ba", x + 4, y - 58, w - 8, 28); R("#e2b58e", x + w * 0.36, y - 61, w * 0.28, 33); pencereler(x + 6, x + w * 0.35, y - 52, 3, 8, 14); pencereler(x + w * 0.37, x + w * 0.63, y - 53, 3, 8, 15); pencereler(x + w * 0.65, x + w - 6, y - 52, 3, 8, 14); kiremit(x - 1, y - 58, w + 2, 17, 0.12); kiremit(x + w * 0.32, y - 61, w * 0.36, 17, 0.3, "#bf5a38"); baca(x + w * 0.86, y - 72, 8);
  },
  ders(x, y, w) {   // mektep: revak önde, üstünde küçük kubbeler
    R("#e8d9b2", x + 5, y - 46, w - 10, 46); cini(x + 5, y - 46, w - 10, 8); sutunlu(x + 8, x + w - 8, y, 6, 36); kapi(x + w / 2, y, 14, 24); for (const u of [0.24, 0.76]) kemerPencere(x + w * u, y - 7, 9, 14); for (let i = 0; i < 4; i++) kubbe(x + w * (i + 0.5) / 4, y - 46, 17, { sade: 1 });
  },
  kutuphane(x, y, w) {   // tek büyük kubbeli kitap evi
    const m = x + w / 2; for (const d of [-1, 1]) { tas(m + d * 52 - 22, y - 34, 44, 34); kemerPencere(m + d * 52, y - 8, 11, 18); kubbe(m + d * 52, y - 34, 15, { sade: 1 }); }
    tas(m - 34, y - 44, 68, 44, "#e6d7b4"); cini(m - 34, y - 44, 68, 7); kapi(m, y, 15, 26); for (const d of [-1, 1]) kemerPencere(m + d * 21, y - 9, 9, 19); kubbe(m, y - 44, 29, { b: 0.72, sade: 1 });
  },
  anne(x, y, w) {   // harem dairesi: kafesli iki kat
    tas(x + 9, y - 34, w - 18, 34); kapi(x + w / 2, y, 15, 24); for (const u of [0.24, 0.76]) pencere(x + w * u - 5, y - 26, 10, 14, 1);
    R("#e9c6ae", x + 3, y - 66, w - 6, 32); cini(x + 3, y - 38, w - 6, 5); pencereler(x + 6, x + w - 6, y - 60, 5, 11, 17, 1); kiremit(x - 1, y - 66, w + 2, 22, 0.16); baca(x + w * 0.24, y - 84, 9); baca(x + w * 0.76, y - 84, 9);
  },
  hamam(x, y, w) {   // iki kubbe, fil gözü camlar, külhan bacası
    tas(x + 6, y - 30, w - 12, 30, "#dccdaa"); kapi(x + 26, y, 13, 21); for (const u of [0.56, 0.78]) kemerPencere(x + w * u, y - 9, 7, 12); kubbe(x + 34, y - 30, 25, { fil: 1, sade: 1 }); kubbe(x + 78, y - 30, 18, { fil: 1, sade: 1 }); baca(x + w - 9, y - 30, 22, 7); duman(x + w - 9, y - 58);
  },
  baba(x, y, w) {   // selamlık: ortada kubbeli divanhane, iki yanda kiremitli kanat
    const m = x + w / 2; for (const d of [-1, 1]) { const X = d < 0 ? x + 8 : x + w - 104; tas(X, y - 44, 96, 44); for (const u of [0.2, 0.5, 0.8]) kemerPencere(X + 96 * u, y - 10, 11, 20); R("#efe0ba", X - 3, y - 80, 102, 36); pencereler(X, X + 96, y - 73, 5, 10, 20); kiremit(X - 9, y - 80, 114, 24, 0.14); baca(X + (d < 0 ? 22 : 74), y - 100, 10, 8); }
    tas(m - 62, y - 92, 124, 92, "#e9dab6"); cini(m - 62, y - 92, 124, 10); for (const d of [-40, 40]) kemerPencere(m + d, y - 58, 11, 18); kemerPencere(m - 14, y - 58, 11, 18); kemerPencere(m + 14, y - 58, 11, 18); sutunlu(m - 66, m + 66, y, 5, 46); kapi(m, y, 19, 32); P(kar("#8b9fb0"), [[m - 74, y - 45], [m - 66, y - 55], [m + 66, y - 55], [m + 74, y - 45]]); kubbe(m, y - 92, 46, { kasnak: 13, b: 0.84 });
    for (const d of [-1, 1]) { const X = m + d * 84; L("#7a4b2c", 2, [X, y], [X, y - 70]); O("#e2b23c", X, y - 72, 3.4, 3.4, 0.9); L("#a83a2c", 3.4, [X, y - 66], [X, y - 50]); L("#3a2418", 1.6, [X - 2, y - 51], [X - 3, y - 40]); L("#3a2418", 1.6, [X + 2, y - 51], [X + 3, y - 40]); L("#3a2418", 1.6, [X, y - 51], [X, y - 38]); }
  },
  mutfak(x, y, w) {   // matbah: sıra kubbeler, üstlerinde ocak bacaları
    tas(x + 6, y - 38, w - 12, 38, "#e2d2aa"); kapi(x + w / 2, y, 17, 27); for (const u of [0.17, 0.83]) kemerPencere(x + w * u, y - 9, 10, 17);
    for (let i = 0; i < 4; i++) { const X = x + 6 + (w - 12) * (i + 0.5) / 4; P(kar("#8b9fb0"), [[X - 16, y - 38], [X - 6, y - 58], [X + 6, y - 58], [X + 16, y - 38]]); R("#d8c79e", X - 5, y - 66, 10, 9, 1); P(kar("#8b9fb0"), [[X - 7, y - 66], [X, y - 74], [X + 7, y - 66]], 1); if (i % 2) duman(X, y - 77); }
  },
  ahir(x, y, w) {   // ahır: uzun, alçak, kemerli bölmelerden atlar bakar
    tas(x + 4, y - 36, w - 8, 36, "#d6c193"); for (let i = 0; i < 4; i++) { const X = x + 4 + (w - 8) * (i + 0.5) / 4; kemer("#4a3322", X, y, 26, 29); if (i === 1) { L("#8a5a34", 2, [X - 12, y - 11], [X + 12, y - 11]); continue; } at(X, y - 11, ["#8a4e2a", "", "#e8dcc4", "#4a3024"][i]); R("#8a5a34", X - 13, y - 11, 26, 11, 1); L(INK, 0.8, [X, y - 11], [X, y]); }
    kiremit(x - 1, y - 36, w + 2, 24, 0.1);
  },
  sifahane(x, y, w) {   // küçük darüşşifa: ortada kubbe, iki yanda oda
    tas(x + 5, y - 24, w - 10, 24, "#e2e0c8"); cini(x + 5, y - 24, w - 10, 5); kapi(x + w / 2, y, 11, 17); for (const u of [0.16, 0.32, 0.68, 0.84]) kemerPencere(x + w * u, y - 6, 6, 10); kubbe(x + w / 2, y - 24, 16, { sade: 1 }); for (const u of [0.2, 0.8]) kubbe(x + w * u, y - 24, 11, { sade: 1 });
  },
};
function duman(x, y) { for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x + 3 + i * 3.2, y - i * 5, 2.6 + i * 0.9, 0.4, Math.PI * 1.7); cizgi(1.1, "#8c8272"); } }
function at(x, y, a) { P(a, [[x - 6, y + 1], [x - 7, y - 9], [x - 4, y - 14], [x - 3, y - 17], [x - 1, y - 14], [x + 7, y - 7], [x + 6, y - 3.5], [x + 1, y - 5], [x + 4, y + 1]], 0.9); L(INK, 1.8, [x - 6, y], [x - 7, y - 9], [x - 4, y - 14]); O(INK, x + 0.5, y - 10, 0.9); }

// ---------- surlar, kapılar
function mazgal(x, y, w, h, a = "#d6c298") { tas(x, y, w, h, a); for (let X = x + 3; X < x + w - 8; X += 16) R(a, X, y - 6, 9, 6, 1); }
function yanSur(x, y0, y1) { tas(x - 7, y0, 14, y1 - y0, "#d6c298"); }
function burc(x, y, w, h) { tas(x - w / 2, y - h, w, h, "#dfcda4"); R("#dfcda4", x - w / 2 - 2, y - h - 4, w + 4, 5, 1); P(kar("#8b9fb0"), [[x - w / 2 - 3, y - h - 4], [x, y - h - 20], [x + w / 2 + 3, y - h - 4]]); L("#c8932a", 1.4, [x, y - h - 20], [x, y - h - 25]); R(INK, x - 1.6, y - h * 0.66, 3.2, 8, 0); }

// Kapılar karşıdan: iki yanında sivri külahlı kuleler
function kapiKule(x, y, g, h, ad) { for (const d of [-1, 1]) burc(x + d * (g / 2 + 8), y, 15, h); tas(x - g / 2, y - h * 0.86, g, h * 0.86, "#e9dab6"); cini(x - g / 2, y - h * 0.86, g, 5); kapi(x, y, g * 0.56, h * 0.62); if (ad) L("#c8932a", 1, [x - g * 0.3, y - h * 0.72], [x + g * 0.3, y - h * 0.72]); }

function bahce(p) {
  const { x, y, w, h } = p, mx = x + w / 2, my = y + h / 2; R(KAR ? "#dfe7e2" : GUZ ? "#a3a35c" : "#86a85e", x, y, w, h, 1.6);
  for (const [a, b, d, e] of [[x, my - 10, w, 20], [mx - 10, y, 20, h]]) R(KAR ? "#d8d5c8" : "#e3cf9e", a, b, d, e, 1);
  R(KAR ? "#d8d5c8" : "#e3cf9e", mx - 9, my - 9, 18, 18, 0);
  for (const [qx, qy, s] of [[x, y, 0], [mx + 10, y, 1], [x, my + 10, 2], [mx + 10, my + 10, 3]]) { const qw = w / 2 - 10, qh = h / 2 - 10; c.save(); c.beginPath(); c.rect(qx, qy, qw, qh); c.clip(); for (let i = 0; i < 16; i++) ot(qx + 8 + rnd(i + s * 20) * (qw - 16), qy + 10 + rnd(i + 50 + s * 20) * (qh - 14), i); c.restore(); for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { const X = qx + qw * (0.12 + i * 0.19), Y = qy + qh * (j ? 0.94 : 0.5); (i + j + s) % 2 ? agac(X, Y, 9.5, i, (i + s) % 3 ? "#d0453a" : "#f0b8c0") : servi(X, Y, 38); } }
  // havuz: sekizgen mermer, düz mavi su, minyatür dalgası
  const g = (rx, ry) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [mx + Math.cos(a) * rx, my + Math.sin(a) * ry]; }); P("#f0e8d4", g(50, 36)); P(KAR ? "#c3d9e2" : "#5f9fb8", g(41, 28), 1.1); for (const [a, b] of [[-22, -9], [2, -13], [16, 1], [-12, 8], [-30, 3]]) { c.beginPath(); c.arc(mx + a, my + b, 5, Math.PI, 0); cizgi(1, "#e4f0f0"); } O("#f0e8d4", mx, my + 2, 6, 4, 1); L("#e4f0f0", 1.6, [mx, my], [mx, my - 12]); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(mx, my - 12); c.quadraticCurveTo(mx + d * 7, my - 13, mx + d * 8, my - 3); cizgi(1.2, "#e4f0f0"); }
}
function meydan(p) {
  const { x, y, w, h } = p; R(KAR ? "#e4e3da" : "#dcbf86", x, y, w, h, 1.6); for (let X = x + 6; X < x + w; X += 13) L("#8a5a34", 1.8, [X, y + 1], [X, y - 9]); L("#8a5a34", 1.4, [x + 2, y - 5], [x + w - 2, y - 5]);
  for (let i = 0; i < 26; i++) ot(x + 12 + rnd(i + 7) * (w - 24), y + 14 + rnd(i + 90) * (h - 22), i + 1);
  for (const [u, v] of [[0.8, 0.5], [0.92, 0.66]]) { const X = x + w * u, Y = y + h * v; L("#7a4b2c", 2.4, [X - 8, Y + 14], [X, Y - 4]); L("#7a4b2c", 2.4, [X + 8, Y + 14], [X, Y - 4]); for (const [r, a] of [[14, "#efe2c2"], [9.6, "#b8322c"], [5.6, "#efe2c2"], [2.4, "#b8322c"]]) O(a, X, Y - 8, r, r, 1); }
  { const X = x + w * 0.12, Y = y + h * 0.62; L("#7a4b2c", 3, [X, Y + 10], [X, Y - 26]); L("#7a4b2c", 2.4, [X - 13, Y - 14], [X + 13, Y - 14]); O("#dcb870", X, Y - 30, 6, 7, 1); R("#c9a25a", X - 7, Y - 18, 14, 20, 1); }   // talim korkuluğu
  { const X = x + w * 0.54, Y = y + h * 0.36; L("#7a4b2c", 2, [X, Y + 8], [X, Y - 16]); L("#7a4b2c", 2, [X + 30, Y + 8], [X + 30, Y - 16]); L("#7a4b2c", 2, [X - 3, Y - 12], [X + 33, Y - 12]); for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(X + 6 + i * 6.5, Y - 4, 8, -1.2, 1.2); cizgi(1.6, "#5a3220"); L("#cdbb90", 0.7, [X + 9 + i * 6.5, Y - 11.4], [X + 9 + i * 6.5, Y + 3.4]); } }   // yay askısı
}
function avlu(p) {
  const { x, y, w, h } = p; R(KAR ? "#e6e6e0" : "#d8c9a4", x, y, w, h, 0); for (let j = 0; j * 20 < h - 10; j++) for (let i = 0; i * 40 < w; i++) { const X = x + 14 + i * 40 + (j % 2) * 20, Y = y + 12 + j * 20; if (X > x + w - 14) continue; c.beginPath(); c.moveTo(X - 7, Y); c.lineTo(X, Y - 4); c.lineTo(X + 7, Y); c.lineTo(X, Y + 4); c.closePath(); cizgi(0.8, KAR ? "#c4c8c4" : "#b09a6c"); }
  { const X = 690, Y = 520; R("#e9dab6", X - 17, Y - 26, 34, 26); cini(X - 17, Y - 26, 34, 5); kemer("#5f9fb8", X, Y - 4, 16, 16); R("#f0e8d4", X - 14, Y - 5, 28, 6, 1); P(kar("#8b9fb0"), [[X - 22, Y - 26], [X, Y - 38], [X + 22, Y - 26]]); L("#c8932a", 1.4, [X, Y - 38], [X, Y - 43]); }   // çeşme
  agac(420, 498, 12, 0); agac(742, 566, 11, 1);
}

// ---------- surların dışı: tepeler, dere, bağlar, kale; aşağıda şehir
function cevre(x0, y0, W, H, B) {
  const x1 = x0 + W, y1 = y0 + H; R(KAR ? "#dce4e2" : GUZ ? "#a9a566" : "#93ad68", x0 - 5, y0 - 5, W + 10, H + 10, 0);
  // minyatür tepeleri: üst üste düz renk kümbetler
  const T = KAR ? ["#cfd9dc", "#e6ebe9", "#d6dfe0"] : GUZ ? ["#b9a45a", "#9c9a58", "#c4ae68"] : ["#7f9f5c", "#a7bd78", "#8fb0a0"];
  const tepe = (x, y, r, i) => { c.fillStyle = col(T[i % 3]); c.beginPath(); c.ellipse(x, y, r, r * 0.62, 0, Math.PI, 0); c.closePath(); c.fill(); cizgi(1.1, KAR ? "#a9b6ba" : "#5c7642"); for (let j = 0; j < 4; j++) ot(x - r * 0.6 + j * r * 0.4, y - r * 0.12 - (j % 2) * r * 0.16, i + j); };
  const bos = (x, y, t = 26) => !(x > 22 - t && x < 978 + t && y > 0 - t && y < B + t);
  for (let r = 0; r * 46 < H + 60; r++) for (let i = 0; i * 118 < W + 120; i++) { const x = x0 + i * 118 + (r % 2) * 59, y = y0 + 40 + r * 46; if ((!bos(x, y - 14, 44)) || y > B + 66) continue; if (rnd(i * 5 + r * 13) > 0.62) continue; tepe(x, y, 46 + rnd(i + r * 7) * 22, i + r); }
  const yol = (pts, w1) => { for (const [a, w] of [[KAR ? "#a9a390" : "#a4895a", w1 + 3], [KAR ? "#efece0" : "#e3cf9e", w1]]) { c.strokeStyle = col(a); c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); c.lineTo(...pts[pts.length - 1]); c.stroke(); } c.lineCap = "butt"; };
  if (y1 > B + 60) { yol([[560, B - 4], [562, B + 60], [520, B + 130], [500, Math.max(B + 210, y1 + 20)]], 20); yol([[548, B + 84], [380, B + 92], [200, B + 78], [x0 - 20, B + 92]], 12); yol([[548, B + 84], [720, B + 94], [860, B + 80], [x1 + 20, B + 96]], 12); }
  if (y0 < -90) {   // dere ve kemerli köprü
    const yy = y0 * 0.42; for (const [a, w] of [["#33617c", 27], [KAR ? "#bcd6e0" : "#6fa8bd", 24]]) { c.strokeStyle = col(a); c.lineWidth = w; c.beginPath(); c.moveTo(x0 - 20, yy + 22); c.bezierCurveTo(x0 + W * 0.3, yy - 26, x0 + W * 0.55, yy + 34, x1 + 20, yy - 12); c.stroke(); }
    const by = u => { const a = yy + 22, b = yy - 26, d = yy + 34, e = yy - 12, q = 1 - u; return q * q * q * a + 3 * q * q * u * b + 3 * q * u * u * d + u * u * u * e; }; for (let i = 1; i < W / 34; i++) { const u = i * 34 / W; c.beginPath(); c.arc(x0 + W * u, by(u) + (i % 2 ? 5 : -3), 5, Math.PI, 0); cizgi(1, "#e8f2f2"); }
    yol([[560, yy + 10], [580, yy * 0.4], [600, 4]], 11); const kx = 556, ky = yy + 15; P("#d9c8a0", [[kx - 44, ky + 8], [kx - 44, ky - 8], [kx, ky - 22], [kx + 44, ky - 8], [kx + 44, ky + 8]]); for (const [d, w, h] of [[-24, 14, 13], [0, 20, 22], [24, 14, 13]]) kemer("#5f9fb8", kx + d, ky + 8.6, w, h);
  }
  const bag = (x, y, w, h) => { R(KAR ? "#e9e7dc" : "#c9b06e", x, y, w, h, 1.4); for (let j = 13; j < h; j += 14) for (let i = 10; i < w - 4; i += 14) { L("#6b4a2e", 1.2, [x + i, y + j], [x + i, y + j - 7]); O(KAR ? "#dfe6e4" : GUZ ? "#b06a34" : "#5f8a44", x + i, y + j - 8, 4.6, 3.6, 0.8); if (!KAR && (i + j) % 3 === 0) O("#6a3a6a", x + i + 2, y + j - 6, 1.6); } };
  if (y0 < -150) { bag(80, -46, 150, 46); bag(756, -46, 140, 46); evCiz(270, 2, 44, 1); evCiz(676, 2, 44, 2); }
  if (y0 < -230) { const s = Math.min(1.25, -y0 / 330); tepe(500, y0 * 0.55 + 22, 210 * s, 1); kale(500, y0 * 0.55 - 88 * s, s); evCiz(170, y0 * 0.6, 48, 3); evCiz(232, y0 * 0.6 + 4, 44, 0); evCiz(760, y0 * 0.62, 48, 4); cami(880, y0 * 0.6, 40); }
  if (y1 > B + 130) {   // mahalle: sıra sıra evler, arada cami
    for (let r = 0; r < 14; r++) { const y = B + 150 + r * 56; if (y > y1 + 50) break; for (let i = 0; i * 66 < W + 40; i++) { const x = x0 - 10 + i * 66 + (r % 2) * 30, m = x + 24; if (Math.abs(m - 508) < 46) continue; if (r % 4 === 1 && Math.abs(m - (x0 + W * 0.26)) < 62) continue; if (r % 4 === 3 && Math.abs(m - (x0 + W * 0.78)) < 62) continue; const z = rnd(i * 3 + r * 17); z > 0.24 ? evCiz(x, y - rnd(i + r) * 5, 46 + rnd(i * 2 + r) * 8, i + r * 2) : z > 0.12 ? servi(m, y, 44) : agac(m, y, 13, i, "#d0453a"); } if (r % 4 === 1) cami(x0 + W * 0.26, y, 46); if (r % 4 === 3) cami(x0 + W * 0.78, y, 42); }
  }
  for (let i = 0, L2 = []; i < 90; i++) { const x = x0 + rnd(i + 3) * W, y = y0 + 20 + rnd(i + 77) * H; if (!bos(x, y - 10, 30) || (y > B + 72 && y1 > B + 130) || (Math.abs(x - 560) < 34 && y > B)) continue; if (y0 < -90 && Math.abs(y - 8 - y0 * 0.42) < 44) continue; if (y0 < -120 && y > -62 && y < 16 && x > 60 && x < 900) continue; if (y0 < -230 && x > 140 && x < 940 && y < y0 * 0.42) continue; if (L2.some(q => Math.hypot(q[0] - x, q[1] - y) < 34)) continue; L2.push([x, y]); i % 3 ? agac(x, y, 11 + rnd(i) * 5, i) : servi(x, y, 40 + rnd(i) * 12); }
}

// Bütün sabit resim; ctx harita birimlerine (1000×620) ölçekli gelir
export function sarayMinyatur(ctx, k, mevsim, x0, y0, W, H) {
  c = ctx; K = k; KAR = mevsim === "kis"; GUZ = mevsim === "guz"; PENCERE.length = 0; c.save(); c.lineJoin = "round";
  const B = 618; cevre(x0, y0, W, H, B); PENCERE.length = 0; R(KAR ? "#e2e3dc" : "#e0cfa2", 40, 40, 920, 566, 0);
  mazgal(40, 24, 920, 24); for (const x of [260, 500, 740]) burc(x, 48, 20, 34);
  R(KAR ? "#dcdcd2" : "#d5bf8e", 58, 58, 510, 350, 1.4);   // iç saray zemini
  avlu(PLACES.avlu); bahce(PLACES.bahce); meydan(PLACES.talim);
  for (const id of ["baba", "oda", "ders", "kutuphane", "anne", "hamam", "mutfak", "ahir", "sifahane"]) { const p = PLACES[id]; YER = id; R(KAR ? "#e6e6de" : { hamam: "#cfd0b8", sifahane: "#c8cf9c", ahir: "#cfae74" }[id] || "#dcc795", p.x + 2, p.y + p.h - 40, p.w - 4, 38, 0); YAPI[id](p.x + 2, p.y + p.h - 33, p.w - 4); } YER = null;
  servi(600, 262, 40); 
  mazgal(58, 404, 510, 12, "#e2cfa4"); kapiKule(365, 420, 26, 32); yanSur(572, 52, 420); kapiKule(572, 218, 18, 30);
  for (const x of [40, 960]) yanSur(x, 40, 600); mazgal(40, 596, 920, 20); for (const [x, y] of [[40, 62], [960, 62], [40, 618], [960, 618]]) burc(x, y, 30, 44); kapiKule(560, 618, 34, 44, 1);
  c.restore();
}
// Köşe burcundaki müneccim kulesi: karşıdan, yarık kubbeli
export function kuleCiz(ctx, k, x, y) { c = ctx; K = k; c.save(); c.lineJoin = "round"; tas(x - 19, y - 34, 38, 34, "#dfcda4"); cini(x - 19, y - 34, 38, 6); YER = null; const n = PENCERE.length; kemerPencere(x, y - 8, 9, 15); PENCERE.length = n; kubbe(x, y - 34, 19, { sade: 1 }); L("#26323c", 4, [x - 6, y - 50], [x + 8, y - 38]); c.restore(); }

// Açılış resmi: aynı yapılar, akşamın koyu renklerinde, saray karşıdan
export function sarayPanoramasi(ctx, w, h, uf) {
  c = ctx; KAR = false; GUZ = true; YER = null; c.save(); c.lineJoin = "round";
  const s = Math.max(0.42, Math.min(w / 1250, h / (w > h ? 760 : 620))), W = w / s, HH = h / s, U = uf / s; c.scale(s, s);
  const sirt = (a, y, b, q) => { c.fillStyle = a; c.beginPath(); c.moveTo(0, HH); for (let x = 0; x <= W + 30; x += 30) c.lineTo(x, y - b * (0.6 * Math.sin(x / 210 + q) + 0.4 * Math.sin(x / 87 + q * 2))); c.lineTo(W + 30, HH); c.closePath(); c.fill(); };
  sirt("#7a4148", U - 34, 26, 0.6); K = 0.4; const kx = W * 0.2; c.fillStyle = "#5a3040"; c.beginPath(); c.ellipse(kx, U - 6, 240, 104, 0, Math.PI, 0); c.fill(); kale(kx, U - 98, 0.86);
  sirt("#4a2a38", U + 6, 16, 2.2); PENCERE.length = 0;
  const n = Math.ceil(W / 62); K = 0.36; for (let r = 0; r < 2; r++) for (let i = -1; i < n; i++) { const x = i * 62 + r * 30, y = U + 4 + r * 34, z = rnd(i * 5 + r * 31); if (Math.abs(x + 26 - W / 2) < 330) continue; z > 0.2 ? evCiz(x, y, 50, i + r * 3 + 9) : servi(x + 26, y, 58); }
  cami(W * 0.84, U + 10, 58);
  const m = W / 2, T = U + 74; K = 0.46; c.fillStyle = "#33202c"; c.fillRect(0, T - 20, W, HH);
  YER = "baba"; YAPI.baba(m - 165, T - 12, 330); YER = "oda"; YAPI.oda(m - 372, T - 8, 176); YER = "kutuphane"; YAPI.kutuphane(m + 196, T - 8, 160); YER = null;
  for (const d of [-186, 186, -392, 372]) servi(m + d, T - 2, 84);
  K = 0.42; mazgal(m - 470, T - 4, 940, 30); for (const d of [-470, -240, 240, 470]) burc(m + d, T + 26, 26, 52); kapiKule(m, T + 26, 40, 58, 1);
  c.fillStyle = "#24161f"; c.beginPath(); c.moveTo(0, T + 24); c.lineTo(W, T + 24); c.lineTo(W, HH + 10); c.lineTo(0, HH + 10); c.closePath(); c.fill(); P("#a4895a", [[m - 14, T + 26], [m + 14, T + 26], [m + 80, HH + 10], [m - 80, HH + 10]], 0);
  K = 0.3; for (let i = 0; i < n + 4; i++) { const x = i * 58 + rnd(i) * 26 - 20, y = T + 66 + rnd(i + 8) * 40; if (Math.abs(x - m) < 90) continue; rnd(i + 30) > 0.45 ? servi(x, y, 88 + rnd(i) * 30) : agac(x, y, 22 + rnd(i + 2) * 8, i); }
  PENCERE.forEach(([yer, x, y, pw, ph], i) => { if (rnd(i + 3) < (yer ? 0.2 : 0.55)) return; c.fillStyle = yer === "baba" ? "#f6c25c" : "#e0a04a"; c.fillRect(x + 0.6, y, pw - 1.2, ph); });
  c.restore();
}
