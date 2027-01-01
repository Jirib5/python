// mimari.js (2.71): padişahlık resimlerinin yapı taşları. Sıva, kesme taş, tahta, mermer, İznik çinisi, halı; kemer, sütun, pencere, vitray, sedir, ocak,
// kurşun kubbe, ağaç, gök, taş döşeme, alev, buhar. Ölçüler çağıranın birimiyledir (saray odaları 400×200, sahneler 1200×800).
// Duran resim ekrandaki büyüklüğünde bir kez boyanır (sabit). Derinliği olan yüzeyler düz boyanır, yamuğa oturtulur: yan duvar yanYuz, döşeme ve tavan yerYuz.
import { hat, hatSonra } from "./hat.js";
const TAU = Math.PI * 2, PI = Math.PI;
export const rs = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const kat = (a, b, k) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join(""); };
export const koyu = (c, k) => kat(c, "#16080a", k), acik = (c, k) => kat(c, "#fff4dc", k);

// ---------- temel fırçalar
export const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
export const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
export const cokgen = (c, r, L, kenar, lw = 1) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); if (r) { c.fillStyle = r; c.fill(); } if (kenar) { c.strokeStyle = kenar; c.lineWidth = lw; c.stroke(); } };
export const cizgi = (c, r, w, ...L) => { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
const durak = (g, s) => { s.forEach((v, i) => Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(s.length < 2 ? 0 : i / (s.length - 1), v)); return g; };
export const dusey = (c, y0, y1, ...s) => durak(c.createLinearGradient(0, y0, 0, y1), s);
export const yatay = (c, x0, x1, ...s) => durak(c.createLinearGradient(x0, 0, x1, 0), s);
export const isik = (c, x, y, r, rgb, a) => { const g = c.createRadialGradient(x, y, r * 0.02, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.42})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
export const kirp = (c, yol, f) => { c.save(); yol(); c.clip(); f(); c.restore(); };
const kutuYol = (c, x, y, w, h, r = 0) => { c.beginPath(); r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };

// ---------- duran resim: tuvalin o anki büyütmesinde bir kez boyanır, sonra basılır
// Kamera yaklaşırken (film, tımar oyunu) her karede yeniden boyanmaz: eldeki resim büyütülür, kamera durunca keskini boyanır
const SAKLI = new Map(), ISTEK = new Map(); hatSonra(() => SAKLI.clear());
export function sabit(c, ad, W, H, ciz) {
  const m = c.getTransform(), q = Math.min(Math.hypot(m.a, m.b) || 1, 2600 / W), an = performance.now(), on = ISTEK.get(ad), oran = on && an - on.at < 300 ? Math.abs(on.q / q - 1) : 0; ISTEK.set(ad, { q, at: an });
  let e = null, ea = ""; for (const [a, k] of SAKLI) if (k.ad === ad && k.W === W && (!e || Math.abs(k.q / q - 1) < Math.abs(e.q / q - 1))) { e = k; ea = a; }
  if (!e || Math.abs(e.q / q - 1) > (oran > 0.003 && oran < 0.12 ? 0.7 : oran > 0 ? 0.04 : 0.012)) {
    let top = 0; for (const k of SAKLI.values()) top += k.cv.width * k.cv.height;
    for (const [a, k] of SAKLI) if (an - k.son > 150 && (k.ad === ad || SAKLI.size > 9 || top > 3e7)) { SAKLI.delete(a); top -= k.cv.width * k.cv.height; }
    const cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(W * q)); cv.height = Math.max(1, Math.round(H * q)); const g = cv.getContext("2d"); g.scale(cv.width / W, cv.height / H); g.lineJoin = g.lineCap = "round"; ciz(g); e = { ad, W, q, cv }; ea = `${ad}|${W}|${q}`;
  } else SAKLI.delete(ea);
  e.son = an; SAKLI.set(ea, e); c.drawImage(e.cv, 0, 0, W, H);
}
// ---------- derinlik: düz boyanan yüzey ince şeritlerle yamuğa oturur; uzaktaki parça gerçek oranla sıkışır
const yuzey = (c, en, boy, yuk, ciz, ters) => { const k = Math.hypot(c.getTransform().a, c.getTransform().b) || 1, q = Math.min(k * yuk / boy, 3000 / en, 3000 / boy), cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(en * q)); cv.height = Math.max(1, Math.round(boy * q)); const g = cv.getContext("2d"); g.scale(cv.width / en, cv.height / boy); g.lineJoin = g.lineCap = "round"; g.ters = ters; ciz(g, en, boy); return [cv, k]; };   // g.ters: resim aynada görünecek, yazı ona göre çevrilir (hat.js)
export function yanYuz(c, [xa, ta, ba], [xb, tb, bb], en, boy, ciz) {   // iki dik kenar: [x, üst, alt]
  const ha = ba - ta, hb = bb - tb, m = c.getTransform(), [cv, k] = yuzey(c, en, boy, Math.max(ha, hb), ciz, (xb < xa) !== (m.a * m.d - m.b * m.c < 0) !== !!c.ters), n = Math.max(2, Math.ceil(Math.abs(xb - xa) * k)), u = s => s * hb / (ha + (hb - ha) * s) * cv.width, pay = 0.7 / k;
  for (let i = 0; i < n; i++) { const s = i / n, z = (i + 1) / n, o = (s + z) / 2, X = xa + (xb - xa) * s, Y = xa + (xb - xa) * z, t = ta + (tb - ta) * o, a = Math.min(u(s), cv.width - 1); c.drawImage(cv, a, 0, Math.max(0.5, Math.min(cv.width - a, u(z) - u(s))), cv.height, Math.min(X, Y), t, Math.abs(Y - X) + pay, ba + (bb - ba) * o - t); }
}
export function yerYuz(c, [ya, la, ra], [yb, lb, rb], en, boy, ciz) {   // iki yatay kenar: [y, sol, sağ]
  const wa = ra - la, wb = rb - lb, k0 = Math.max(wa, wb) / en * boy, [cv, k] = yuzey(c, en, boy, k0, ciz), n = Math.max(2, Math.ceil(Math.abs(yb - ya) * k)), v = s => s * wb / (wa + (wb - wa) * s) * cv.height, pay = 0.7 / k;
  for (let i = 0; i < n; i++) { const s = i / n, z = (i + 1) / n, o = (s + z) / 2, X = ya + (yb - ya) * s, Y = ya + (yb - ya) * z, l = la + (lb - la) * o, a = Math.min(v(s), cv.height - 1); c.drawImage(cv, 0, a, cv.width, Math.max(0.5, Math.min(cv.height - a, v(z) - v(s))), l, Math.min(X, Y), ra + (rb - ra) * o - l, Math.abs(Y - X) + pay); }
}

// ---------- yüzeyler (b: ayrıntının birimi; 400×200 odada 1)
export function siva(c, x, y, w, h, r, b = 1, toh = 1) {   // el sıvası: hafif lekeler, mala izi
  kut(c, r, x, y, w, h); kirp(c, () => kutuYol(c, x, y, w, h), () => {
    const n = Math.min(90, 10 + Math.round(w * h / (b * b * 260))); for (let i = 0; i < n; i++) { const A = b * (8 + rs(i * 7 + toh) * 26), g = c.createRadialGradient(0, 0, 0, 0, 0, A), f = i % 2 ? "255,244,216" : "70,30,16"; g.addColorStop(0, `rgba(${f},.055)`); g.addColorStop(0.5, `rgba(${f},.028)`); g.addColorStop(1, `rgba(${f},0)`); c.save(); c.translate(x + rs(i + toh) * w, y + rs(i * 3 + toh + 40) * h); c.rotate(rs(i + 9) * 0.6 - 0.3); c.scale(1, 0.42 + rs(i * 5 + toh) * 0.2); c.fillStyle = g; c.fillRect(-A, -A, A * 2, A * 2); c.restore(); }   // kenarı yumuşak
    for (let i = 0; i < n * 0.6; i++) { const X = x + rs(i * 11 + toh) * w, Y = y + rs(i * 13 + toh) * h; cizgi(c, "rgba(70,34,20,.05)", b * 0.4, [X, Y], [X + b * (4 + rs(i) * 9), Y + b * (rs(i + 3) - 0.5) * 2]); }
  });
}
export function tasDuvar(c, x, y, w, h, r, sira, toh = 1, o = {}) {   // kesme taş: şaşırtmalı derz, her taş ayrı ton
  kirp(c, () => kutuYol(c, x, y, w, h), () => {
    kut(c, koyu(r, o.derz ?? 0.26), x, y, w, h); const d = sira * 0.045, n = Math.ceil(h / sira);
    for (let j = 0; j < n; j++) { let X = x - sira * rs(j * 5 + toh) * 2.2, i = 0; while (X < x + w) { const e = sira * (1.5 + rs(j * 31 + i * 7 + toh) * 1.4), u = rs(j * 17 + i * 13 + toh * 3), Y = y + j * sira; kut(c, u > 0.5 ? acik(r, (u - 0.5) * 0.34) : koyu(r, (0.5 - u) * 0.26), X + d, Y + d, e - d * 2, sira - d * 2); kut(c, "rgba(255,248,226,.22)", X + d, Y + d, e - d * 2, sira * 0.07); kut(c, "rgba(40,20,12,.1)", X + d, Y + sira * 0.86, e - d * 2, sira * 0.09); for (let k = 0; k < 3; k++) oval(c, "rgba(60,36,20,.09)", X + e * rs(i * 9 + k + j), Y + sira * rs(i * 5 + k * 3 + j), sira * (0.05 + rs(k + i) * 0.1), sira * 0.04); X += e; i++; } }
  });
}
export function almasik(c, x, y, w, h, r, sira, toh = 1, tugla = "#a85a40") {   // taş ile iki sıra tuğla
  tasDuvar(c, x, y, w, h, r, sira, toh); kirp(c, () => kutuYol(c, x, y, w, h), () => { for (let j = 1; j * sira * 2 < h + sira; j++) { const Y = y + j * sira * 2 - sira * 0.44; kut(c, koyu(tugla, 0.3), x, Y, w, sira * 0.44); for (let k = 0; k < 2; k++) for (let X = x - rs(j + k) * sira, i = 0; X < x + w; X += sira * 0.62, i++) kut(c, kat(tugla, i % 3 ? "#c87a58" : "#7a3a2a", rs(i * 3 + j * 7 + k) * 0.4), X, Y + k * sira * 0.22 + sira * 0.02, sira * 0.56, sira * 0.17); } });
}
export function tahta(c, x, y, w, h, r, en, o = {}) {   // en: tahtanın genişliği · o.dik: dikey döşenmiş
  kirp(c, () => kutuYol(c, x, y, w, h), () => {
    const D = o.dik, U = D ? w : h, V = D ? h : w, n = Math.ceil(U / en), R = (a, b, p, q, f) => D ? kut(c, f, x + a, y + b, p, q) : kut(c, f, x + b, y + a, q, p);
    for (let i = 0; i < n; i++) { const u = rs(i * 7 + (o.toh || 1)); R(i * en, 0, en, V, u > 0.5 ? acik(r, (u - 0.5) * 0.2) : koyu(r, (0.5 - u) * 0.3)); for (let k = 0; k < 4; k++) R(i * en + en * (0.14 + 0.2 * k + rs(i + k) * 0.1), V * rs(i * 3 + k) * 0.5, en * 0.035, V * (0.3 + rs(k + i) * 0.5), "rgba(30,10,4,.12)"); R(i * en, 0, en * 0.06, V, "rgba(20,6,2,.42)"); R(i * en + en * 0.06, 0, en * 0.05, V, "rgba(255,226,180,.12)");
      if (!o.uzun) { const e = V * (0.2 + rs(i * 13) * 0.6); R(i * en, e, en, en * 0.05, "rgba(20,6,2,.4)"); } }
  });
}
export function mermer(c, x, y, w, h, r = "#e6dfd2", b = 1, toh = 1) {
  kut(c, r, x, y, w, h); kirp(c, () => kutuYol(c, x, y, w, h), () => { const n = Math.min(26, 4 + Math.round(w * h / (b * b * 160))); for (let i = 0; i < n; i++) { const X = x + rs(i * 3 + toh) * w, Y = y + rs(i * 7 + toh) * h, e = b * (10 + rs(i) * 22); c.strokeStyle = i % 3 ? "rgba(120,116,124,.2)" : "rgba(255,255,255,.4)"; c.lineWidth = b * (0.35 + rs(i + 5) * 0.7); c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + e * 0.3, Y + b * 4, X + e * 0.6, Y - b * 3, X + e, Y + b * (rs(i + 8) - 0.3) * 8); c.stroke(); } });
}

// ---------- İznik çinisi
const KOB = "#1c4f96", FIR = "#1f8f96", DOM = "#c0392b", SIR = "#f3f1ea", YES = "#2a7d5c";
const yaprak = (c, x, y, s, a, r = FIR) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = r; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 0.18, -s * 0.24, s * 0.7, -s * 0.26, s, 0); c.bezierCurveTo(s * 0.62, s * 0.02, s * 0.3, s * 0.1, 0, 0); c.fill(); c.strokeStyle = KOB; c.lineWidth = s * 0.05; c.stroke(); c.restore(); };
const lale = (c, x, y, s, a = 0, r = DOM) => { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = YES; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(0, s * 0.5); c.quadraticCurveTo(s * 0.05, s * 0.2, 0, 0); c.stroke(); c.fillStyle = r; c.beginPath(); c.moveTo(0, -s * 0.5); c.quadraticCurveTo(s * 0.12, -s * 0.24, s * 0.2, -s * 0.36); c.quadraticCurveTo(s * 0.22, -s * 0.06, 0, s * 0.06); c.quadraticCurveTo(-s * 0.22, -s * 0.06, -s * 0.2, -s * 0.36); c.quadraticCurveTo(-s * 0.12, -s * 0.24, 0, -s * 0.5); c.fill(); c.strokeStyle = KOB; c.lineWidth = s * 0.035; c.stroke(); c.restore(); };
const karanfil = (c, x, y, s, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = YES; c.lineWidth = s * 0.06; c.beginPath(); c.moveTo(0, s * 0.5); c.lineTo(0, 0); c.stroke(); c.fillStyle = KOB; c.beginPath(); c.moveTo(0, s * 0.08); for (let i = 0; i <= 5; i++) { const q = PI * (1.12 + i / 5 * 0.76), z = q + PI * 0.076; c.lineTo(Math.cos(q) * s * 0.34, Math.sin(q) * s * 0.4); if (i < 5) c.lineTo(Math.cos(z) * s * 0.25, Math.sin(z) * s * 0.3); } c.closePath(); c.fill(); oval(c, DOM, 0, -s * 0.06, s * 0.1, s * 0.1); c.restore(); };
const hatayi = (c, x, y, s) => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = i % 2 ? KOB : FIR; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 0.2, -s * 0.24, 0, -s * 0.5); c.quadraticCurveTo(-s * 0.2, -s * 0.24, 0, 0); c.fill(); c.restore(); } oval(c, SIR, x, y, s * 0.2, s * 0.2); oval(c, DOM, x, y, s * 0.13, s * 0.13); };
// tur 0: beyzî kafes içinde hatayi (Rüstem Paşa düzeni) · 1: lale-karanfil dalları · 2: firuze-lacivert altıgen · s: karonun eni
export function cini(c, x, y, w, h, s, tur = 0, toh = 1) {
  kirp(c, () => kutuYol(c, x, y, w, h), () => {
    kut(c, tur === 2 ? "#17697a" : SIR, x, y, w, h); const nx = Math.ceil(w / s) + 1, ny = Math.ceil(h / s) + 1;
    for (let j = -1; j < ny; j++) for (let i = -1; i < nx; i++) {
      const X = x + (i + (tur === 0 && j % 2 ? 0.5 : 0) + 0.5) * s, Y = y + (j + 0.5) * s;
      if (tur === 0) { c.strokeStyle = KOB; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(X, Y - s); c.bezierCurveTo(X + s * 0.16, Y - s * 0.6, X + s * 0.5, Y - s * 0.4, X + s * 0.5, Y); c.bezierCurveTo(X + s * 0.5, Y + s * 0.4, X + s * 0.16, Y + s * 0.6, X, Y + s); c.stroke(); hatayi(c, X, Y, s * 0.62); lale(c, X, Y - s * 0.52, s * 0.3, 0); yaprak(c, X + s * 0.05, Y + s * 0.4, s * 0.3, -0.7); yaprak(c, X - s * 0.05, Y + s * 0.4, s * 0.3, PI + 0.7, FIR); }
      else if (tur === 1) { (i + j) % 2 ? lale(c, X, Y, s * 0.8, 0.12 * (j % 2 ? 1 : -1)) : karanfil(c, X, Y, s * 0.8, 0.1); yaprak(c, X, Y + s * 0.32, s * 0.42, -0.62); yaprak(c, X, Y + s * 0.34, s * 0.42, PI + 0.62, FIR); }
      else { const X2 = X + (j % 2 ? s * 0.5 : 0); c.beginPath(); for (let k = 0; k < 6; k++) { const a = PI / 6 + k * PI / 3; c[k ? "lineTo" : "moveTo"](X2 + Math.cos(a) * s * 0.52, Y + Math.sin(a) * s * 0.56); } c.closePath(); c.fillStyle = ["#1d7f8c", "#1a6f86", "#22909a"][Math.floor(rs(i * 7 + j * 11 + toh) * 3)]; c.fill(); c.strokeStyle = "#cfa94e"; c.lineWidth = s * 0.05; c.stroke(); }
    }
    if (tur !== 2) { c.strokeStyle = "rgba(90,104,120,.3)"; c.lineWidth = s * 0.018; c.beginPath(); for (let i = 0; i <= nx; i++) { c.moveTo(x + i * s, y); c.lineTo(x + i * s, y + h); } for (let j = 0; j <= ny; j++) { c.moveTo(x, y + j * s); c.lineTo(x + w, y + j * s); } c.stroke(); }
    for (let i = 0; i < nx * ny * 0.35; i++) kut(c, i % 2 ? "rgba(255,255,255,.12)" : "rgba(20,50,80,.05)", x + Math.floor(rs(i * 3 + toh) * nx) * s, y + Math.floor(rs(i * 5 + toh) * ny) * s, s, s);
  });
}
export function ciniBordur(c, x, y, w, h, r = KOB) {   // lacivert kuşak: beyaz çiçek, kırmızı gonca
  kut(c, r, x, y, w, h); const n = Math.max(2, Math.round(w / (h * 1.5))), a = w / n; kut(c, FIR, x, y, w, h * 0.12); kut(c, FIR, x, y + h * 0.88, w, h * 0.12); kut(c, SIR, x, y + h * 0.12, w, h * 0.05); kut(c, SIR, x, y + h * 0.83, w, h * 0.05);
  c.strokeStyle = "#8fc4c8"; c.lineWidth = h * 0.05; c.beginPath(); for (let i = 0; i <= n * 6; i++) { const X = x + i * a / 6, Y = y + h * 0.5 + Math.sin(i / 6 * TAU) * h * 0.16; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke();
  for (let i = 0; i < n; i++) { const X = x + (i + 0.25) * a; for (let k = 0; k < 5; k++) { const q = k / 5 * TAU; oval(c, SIR, X + Math.cos(q) * h * 0.13, y + h * 0.5 + Math.sin(q) * h * 0.13, h * 0.09, h * 0.09); } oval(c, DOM, X, y + h * 0.5, h * 0.07, h * 0.07); oval(c, DOM, X + a * 0.5, y + h * 0.5, h * 0.1, h * 0.08); }
}
export function yaziKusak(c, x, y, w, h, zem = "#173a6a", alt = "#f0d68a", ad = "mulk") {   // yazı kuşağı (sözler hat.js'de). mulk, mulk1, mulk2: çini kuşağında sözler çiçekle ayrılıp yan yana gider · sus: yazısız, yalnız yaldız dal · öbürleri tek söz, ortada
  kut(c, zem, x, y, w, h); kut(c, "#d9b25a", x, y, w, h * 0.08); kut(c, "#d9b25a", x, y + h * 0.92, w, h * 0.08); const cicek = (X, k) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; oval(c, alt, X + Math.cos(a) * h * 0.11 * k, y + h * 0.5 + Math.sin(a) * h * 0.11 * k, h * 0.075 * k, h * 0.075 * k); } oval(c, zem, X, y + h * 0.5, h * 0.05 * k, h * 0.05 * k); };
  if (ad === "sus") { const n = Math.max(2, Math.round(w / (h * 1.5))), e = w / n; c.strokeStyle = alt; c.lineWidth = h * 0.05; c.beginPath(); for (let i = 0; i < n; i++) { const X = x + i * e, d = i % 2 ? 1 : -1; c.moveTo(X, y + h * 0.5); c.quadraticCurveTo(X + e * 0.5, y + h * (0.5 + d * 0.5), X + e, y + h * 0.5); c.moveTo(X + e * 0.24, y + h * (0.5 + d * 0.17)); c.quadraticCurveTo(X + e * 0.3, y + h * (0.5 - d * 0.16), X + e * 0.54, y + h * (0.5 - d * 0.12)); } c.stroke(); for (let i = 0; i < n; i++) cicek(x + (i + 0.5) * e, i % 2 ? 1.1 : 1.5); return; }
  const k = /^mulk(\d?)$/.exec(ad); if (!k) return hat(c, ad, x + w / 2, y + h * 0.5, w * 0.94, h * 0.74, alt);
  const n = Math.max(1, Math.round(w / (h * 11.5))), e = w / n; for (let i = 0; i < n; i++) { hat(c, ["insan", "adl", "halk"][(i + +k[1]) % 3], x + (i + 0.5) * e, y + h * 0.5, e * 0.86, h * 0.74, alt); if (i) cicek(x + i * e, 1.5); }
}

// ---------- Uşak halısı (düz; döşemeye yerYuz ile serilir)
export function hali(c, x, y, w, h, r = "#8a2430", o = {}) {
  const lac = o.lac || "#1f2f57", al = "#d2a950", kr = "#e9dcbb", b = Math.min(w, h) * (o.kenar || 0.15); kut(c, koyu(r, 0.25), x, y, w, h); if (o.sacak !== false) { c.strokeStyle = kr; c.lineWidth = b * 0.05; c.beginPath(); for (let i = 0; i < h / (b * 0.12); i++) { const Y = y + i * b * 0.12; c.moveTo(x, Y); c.lineTo(x - b * 0.32, Y + b * 0.03); c.moveTo(x + w, Y); c.lineTo(x + w + b * 0.32, Y + b * 0.03); } c.stroke(); }
  kut(c, al, x + b * 0.1, y + b * 0.1, w - b * 0.2, h - b * 0.2); kut(c, lac, x + b * 0.16, y + b * 0.16, w - b * 0.32, h - b * 0.32);
  const gul = (X, Y, q, i) => { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; oval(c, i % 2 ? al : "#b8434a", X + Math.cos(a) * q * 0.55, Y + Math.sin(a) * q * 0.55, q * 0.4, q * 0.4); } oval(c, kr, X, Y, q * 0.34, q * 0.34); };
  const nx = Math.max(4, Math.round((w - b) / (b * 0.72))), ny = Math.max(3, Math.round((h - b) / (b * 0.72))); for (let i = 0; i <= nx; i++) for (const Y of [y + b * 0.56, y + h - b * 0.56]) gul(x + b * 0.56 + i * (w - b * 1.12) / nx, Y, b * 0.2, i); for (let i = 1; i < ny; i++) for (const X of [x + b * 0.56, x + w - b * 0.56]) gul(X, y + b * 0.56 + i * (h - b * 1.12) / ny, b * 0.2, i);
  kut(c, al, x + b * 0.94, y + b * 0.94, w - b * 1.88, h - b * 1.88); kut(c, r, x + b, y + b, w - b * 2, h - b * 2);
  kirp(c, () => kutuYol(c, x + b, y + b, w - b * 2, h - b * 2), () => {
    for (let i = 0; i < 70; i++) { const X = x + b + rs(i + 3) * (w - b * 2), Y = y + b + rs(i + 77) * (h - b * 2), q = b * 0.13; c.strokeStyle = "rgba(210,169,80,.5)"; c.lineWidth = q * 0.16; c.beginPath(); c.arc(X, Y, q * 1.7, rs(i) * 6, rs(i) * 6 + 3.4); c.stroke(); oval(c, i % 3 ? "#c9606a" : "#4f7a6a", X, Y, q * 0.5, q * 0.5); }
    const semse = (X, Y, a, d) => { for (const [k, f] of [[1.06, al], [1, lac], [0.72, "#a8323c"], [0.66, r], [0.4, al], [0.36, kr], [0.2, lac]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i <= 64; i++) { const q = i / 64 * TAU, z = k * (1 + 0.075 * Math.cos(q * 12)) * (1 + 0.14 * Math.pow(Math.abs(Math.cos(q)), 6)); c[i ? "lineTo" : "moveTo"](X + Math.cos(q) * a * z, Y + Math.sin(q) * d * z); } c.fill(); } for (let i = 0; i < 10; i++) { const q = i / 10 * TAU; oval(c, i % 2 ? al : kr, X + Math.cos(q) * a * 0.86, Y + Math.sin(q) * d * 0.86, a * 0.045, a * 0.045); } };
    const a = Math.min(w * 0.2, (h - b * 2) * 0.62), d = Math.min(h * 0.3, a * 1.1); semse(x + w / 2, y + h / 2, a, d); for (const X of [x + b, x + w - b]) for (const Y of [y + b, y + h - b]) semse(X, Y, a * 0.62, d * 0.62); if (w > h * 2.6) for (const X of [x + w * 0.27, x + w * 0.73]) semse(X, y + h / 2, a * 0.62, d * 0.7);
  });
  c.strokeStyle = "rgba(20,4,8,.05)"; c.lineWidth = b * 0.05; c.beginPath(); for (let i = 0; i < h / (b * 0.16); i++) { c.moveTo(x, y + i * b * 0.16); c.lineTo(x + w, y + i * b * 0.16); } c.stroke();
}

// ---------- kemerler: x0, x1 iki ayak · tepe · uz: kemerin başladığı yükseklik · alt
export function kemerYol(c, x0, x1, tepe, uz, alt, ekle) { const m = (x0 + x1) / 2, H = uz - tepe, W = m - x0; if (!ekle) c.beginPath(); c.moveTo(x0, alt); c.lineTo(x0, uz); c.bezierCurveTo(x0, uz - H * 0.6, x0 + W * 0.42, tepe + H * 0.13, m, tepe); c.bezierCurveTo(x1 - W * 0.42, tepe + H * 0.13, x1, uz - H * 0.6, x1, uz); c.lineTo(x1, alt); c.closePath(); }
export const kemerUc = (x0, x1, tepe, uz, u, d) => {   // kemer boyunca u (0 sol ayak … 1 sağ ayak), dışa doğru d
  const m = (x0 + x1) / 2, H = uz - tepe, W = m - x0, sag = u > 0.5, s = sag ? (1 - u) * 2 : u * 2, a = 1 - s, X = a * a * a * x0 + 3 * a * a * s * x0 + 3 * a * s * s * (x0 + W * 0.42) + s * s * s * m, Y = a * a * a * uz + 3 * a * a * s * (uz - H * 0.6) + 3 * a * s * s * (tepe + H * 0.13) + s * s * s * tepe;
  let dx = 3 * a * a * 0 + 6 * a * s * W * 0.42 + 3 * s * s * W * 0.58, dy = 3 * a * a * -H * 0.6 + 6 * a * s * (tepe + H * 0.13 - uz + H * 0.6) + 3 * s * s * -H * 0.13; const L = Math.hypot(dx, dy) || 1, X2 = X + dy / L * d, Y2 = Y - dx / L * d; return [sag ? 2 * m - X2 : X2, Y2]; };
export function kemerTas(c, x0, x1, tepe, uz, kal, n = 13, r1 = "#efe4cc", r2 = "#a8483a") {   // almaşık taşlı kemer
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, o = (a + b) / 2, f = i % 2 ? r1 : r2; cokgen(c, f, [kemerUc(x0, x1, tepe, uz, a, 0), kemerUc(x0, x1, tepe, uz, o, 0), kemerUc(x0, x1, tepe, uz, b, 0), kemerUc(x0, x1, tepe, uz, b, kal), kemerUc(x0, x1, tepe, uz, o, kal), kemerUc(x0, x1, tepe, uz, a, kal)], koyu(f, 0.35), kal * 0.045); }
  c.strokeStyle = "rgba(40,20,12,.45)"; c.lineWidth = kal * 0.1; c.beginPath(); for (let i = 0; i <= 40; i++) { const p = kemerUc(x0, x1, tepe, uz, i / 40, 0); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
  c.strokeStyle = "rgba(255,246,220,.5)"; c.lineWidth = kal * 0.1; c.beginPath(); for (let i = 0; i <= 40; i++) { const p = kemerUc(x0, x1, tepe, uz, i / 40, kal * 0.96); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke();
}
export function sutun(c, x, ust, alt, r, o = {}) {   // mermer sütun: baklavalı başlık, tunç bilezik, kaide
  const m = o.renk || "#e4dccb", bh = r * 2.1, kh = r * 1.1, g = (a, b) => yatay(c, x - a, x + a, koyu(b, 0.14), [0.28, acik(b, 0.55)], [0.55, b], [1, koyu(b, 0.45)]);
  if (o.golge !== false) oval(c, "rgba(24,10,8,.3)", x + r * 0.7, alt, r * 2.1, r * 0.42);
  kut(c, g(r * 0.86, m), x - r * 0.86, ust + bh, r * 1.72, alt - ust - bh - kh); if (o.damar !== false) kirp(c, () => kutuYol(c, x - r * 0.86, ust + bh, r * 1.72, alt - ust - bh - kh), () => { for (let i = 0; i < 6; i++) { const Y = ust + bh + (alt - ust - bh) * rs(i + x); c.strokeStyle = "rgba(110,104,112,.24)"; c.lineWidth = r * 0.09; c.beginPath(); c.moveTo(x - r, Y); c.quadraticCurveTo(x, Y + r * 1.4, x + r, Y - r * 0.4); c.stroke(); } });
  cokgen(c, g(r * 1.7, m), [[x - r * 0.9, ust + bh], [x + r * 0.9, ust + bh], [x + r * 1.55, ust + r * 0.55], [x - r * 1.55, ust + r * 0.55]]); for (let i = -1; i <= 1; i++) cokgen(c, "rgba(90,66,40,.22)", [[x + i * r * 0.92, ust + r * 0.7], [x + i * r * 0.76 + r * 0.36, ust + r * 1.24], [x + i * r * 0.62, ust + r * 1.9], [x + i * r * 0.76 - r * 0.36, ust + r * 1.24]]);
  kut(c, g(r * 1.75, acik(m, 0.2)), x - r * 1.75, ust, r * 3.5, r * 0.6); kut(c, "rgba(40,20,12,.3)", x - r * 1.75, ust + r * 0.52, r * 3.5, r * 0.12);
  for (const Y of [ust + bh, alt - kh - r * 0.36]) kut(c, g(r, "#b0863c"), x - r, Y, r * 2, r * 0.36);
  kut(c, g(r * 1.3, m), x - r * 1.3, alt - kh, r * 2.6, kh * 0.45); kut(c, g(r * 1.6, m), x - r * 1.6, alt - kh * 0.6, r * 3.2, kh * 0.6);
}

// ---------- pencereler
const GOK = { "": ["#79aed0", "#dfe9dc"], guz: ["#8fa9bc", "#f0d4a4"], kis: ["#93a5b9", "#e8edf1"], gece: ["#0f1a38", "#2a3860"] };
export function disGor(c, x, y, w, h, mv = "", toh = 1) {   // pencereden görünen bahçe: gök, uzak ağaçlar, selvi
  kut(c, dusey(c, y, y + h, ...(GOK[mv] || GOK[""])), x, y, w, h); const k = mv === "kis", G = mv === "guz";
  for (let i = 0; i < 7; i++) oval(c, k ? "#c9d4da" : G ? kat("#b98a4a", "#8a8a50", rs(i + toh)) : kat("#7fa07a", "#5f8a62", rs(i + toh)), x + w * (i / 6), y + h * 0.86, w * 0.17, h * (0.14 + rs(i * 3 + toh) * 0.12));
  for (const q of [0.24 + rs(toh) * 0.1, 0.78 - rs(toh + 4) * 0.1]) selvi(c, x + w * q, y + h * 1.05, h * (0.62 + rs(toh + q * 9) * 0.2), mv, toh);
}
export function pencere(c, x, y, w, h, o = {}) {   // alt pencere: mermer söve, derin içerlek, demir lokma parmaklık, açık ahşap kepenk
  const s = o.sove ?? w * 0.1, m = o.mermer || "#ddd3c0"; if (o.kepenk !== false) for (const d of [-1, 1]) { const kx = d < 0 ? x - s - w * 0.36 : x + w + s, r = o.ahsap || "#6a3c20"; kut(c, yatay(c, kx, kx + w * 0.36, koyu(r, d < 0 ? 0.1 : 0.35), acik(r, 0.1), koyu(r, d < 0 ? 0.35 : 0.1)), kx, y - s * 0.4, w * 0.36, h + s * 0.8); for (const v of [0.06, 0.53]) { const Y = y + h * v; c.strokeStyle = "#caa04c"; c.lineWidth = w * 0.022; c.strokeRect(kx + w * 0.06, Y, w * 0.24, h * 0.41); cokgen(c, "#e2d6bc", [[kx + w * 0.18, Y + h * 0.1], [kx + w * 0.25, Y + h * 0.205], [kx + w * 0.18, Y + h * 0.31], [kx + w * 0.11, Y + h * 0.205]]); } }
  kut(c, m, x - s, y - s, w + s * 2, h + s * 2); kut(c, "rgba(255,255,255,.4)", x - s, y - s, w + s * 2, s * 0.24); kut(c, "rgba(40,20,14,.3)", x - s, y + h + s * 0.7, w + s * 2, s * 0.3);
  kirp(c, () => kutuYol(c, x, y, w, h), () => { o.dis ? o.dis(c, x, y, w, h) : disGor(c, x, y, w, h, o.mv, o.toh || 1); kut(c, "rgba(30,14,10,.42)", x, y, w * 0.1, h); kut(c, "rgba(30,14,10,.34)", x, y, w, h * 0.07); kut(c, "rgba(255,246,220,.3)", x + w * 0.93, y, w * 0.07, h); });
  c.strokeStyle = "#2c2a30"; c.lineWidth = Math.max(w * 0.035, 0.3); const nx = o.nx || 4, ny = Math.max(2, Math.round(h / (w / nx))); c.beginPath(); for (let i = 1; i < nx; i++) { c.moveTo(x + w * i / nx, y); c.lineTo(x + w * i / nx, y + h); } for (let j = 1; j < ny; j++) { c.moveTo(x, y + h * j / ny); c.lineTo(x + w, y + h * j / ny); } c.stroke(); for (let i = 1; i < nx; i++) for (let j = 1; j < ny; j++) oval(c, "#3a3840", x + w * i / nx, y + h * j / ny, w * 0.032, w * 0.032);
}
export function revzen(c, x, y, w, h, toh = 1, o = {}) {   // üst pencere: alçı kafes içinde renkli cam
  const uz = y + w * 0.62; c.fillStyle = "#efe6d2"; kemerYol(c, x - w * 0.12, x + w * 1.12, y - w * 0.16, uz, y + h + w * 0.1); c.fill(); c.strokeStyle = "rgba(90,60,36,.5)"; c.lineWidth = w * 0.03; c.stroke();
  kirp(c, () => kemerYol(c, x, x + w, y, uz, y + h), () => {
    kut(c, o.gece ? "#1a2544" : dusey(c, y, y + h, "#fff1c4", "#f4d795"), x, y, w, h); const L = [["#c8372c", "#1f6f9c", "#e0a52e", "#2c8a5e"], ["#1f5f9c", "#c8372c", "#2c8a5e", "#e0a52e"], ["#2c8a5e", "#e0a52e", "#c8372c", "#1f6f9c"]][Math.floor(toh) % 3], al = o.gece ? 0.5 : 0.86; c.globalAlpha *= al; const s = w / 4;
    for (let j = 0; j < h / s + 1; j++) for (let i = -1; i < 5; i++) { const X = x + (i + (j % 2 ? 0.5 : 0) + 0.5) * s, Y = y + (j + 0.4) * s; if (Math.abs(X - x - w / 2) < w * 0.2 && j % 4 === 2) continue; oval(c, L[(i + j * 2 + 8) % 4], X, Y, s * 0.36, s * 0.42); }
    const m = [x + w / 2, y + h * 0.56]; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; oval(c, L[i % 2], m[0] + Math.cos(a) * s * 0.72, m[1] + Math.sin(a) * s * 0.72, s * 0.34, s * 0.34); } oval(c, L[2], m[0], m[1], s * 0.36, s * 0.36); c.globalAlpha /= al;
    c.strokeStyle = "rgba(246,238,216,.95)"; c.lineWidth = w * 0.035; kemerYol(c, x + w * 0.05, x + w * 0.95, y + w * 0.06, uz, y + h - w * 0.05); c.stroke();
  });
  if (!o.gece) isik(c, x + w / 2, y + h * 0.5, h * 0.95, "255,232,170", 0.16);
}
export function huzme(c, [x0, x1, y], [X0, X1, Y], a = 0.16, r = "255,236,190") {   // pencereden döşemeye inen ışık
  c.save(); c.globalCompositeOperation = "screen"; const g = c.createLinearGradient(0, y, 0, Y); g.addColorStop(0, `rgba(${r},${a})`); g.addColorStop(0.72, `rgba(${r},${a * 0.42})`); g.addColorStop(1, `rgba(${r},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(X1, Y); c.lineTo(X0, Y); c.closePath(); c.fill(); c.restore();
}

// ---------- içerinin eşyası
export function yastik(c, x, y, w, h, r, m = 0) {   // çatma yastık: köşesi püsküllü, üstünde çintemani ya da lale
  const g = dusey(c, y, y + h, acik(r, 0.24), [0.4, r], [1, koyu(r, 0.42)]); c.fillStyle = g; c.strokeStyle = koyu(r, 0.5); c.lineWidth = h * 0.045; c.beginPath(); c.moveTo(x + w * 0.05, y + h * 0.05); c.quadraticCurveTo(x + w * 0.5, y - h * 0.04, x + w * 0.95, y + h * 0.05); c.quadraticCurveTo(x + w * 1.03, y + h * 0.5, x + w * 0.96, y + h * 0.97); c.quadraticCurveTo(x + w * 0.5, y + h * 1.03, x + w * 0.04, y + h * 0.97); c.quadraticCurveTo(x - w * 0.03, y + h * 0.5, x + w * 0.05, y + h * 0.05); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = "rgba(226,190,112,.85)"; c.lineWidth = h * 0.045; c.strokeRect(x + w * 0.12, y + h * 0.15, w * 0.76, h * 0.7); const X = x + w / 2, Y = y + h / 2, q = Math.min(w, h) * 0.15;
  if (m % 3 === 0) for (const [a, b] of [[0, -1], [-1, 0.7], [1, 0.7]]) { oval(c, "#e7cf94", X + a * q * 1.05, Y + b * q * 0.9, q * 0.72); oval(c, r, X + a * q * 1.05 + q * 0.14, Y + b * q * 0.9 + q * 0.14, q * 0.42); }
  else if (m % 3 === 1) { oval(c, "#e7cf94", X, Y, q * 1.15, q * 1.5); oval(c, koyu(r, 0.2), X, Y, q * 0.72, q * 1.02); oval(c, "#e7cf94", X, Y, q * 0.3, q * 0.5); }
  else { c.strokeStyle = "#e7cf94"; c.lineWidth = q * 0.42; for (const d of [-0.8, 0.5]) { c.beginPath(); c.moveTo(X - q * 2, Y + q * d); c.quadraticCurveTo(X - q, Y + q * (d - 0.9), X, Y + q * d); c.quadraticCurveTo(X + q, Y + q * (d + 0.9), X + q * 2, Y + q * d); c.stroke(); } }
}
export function sedir(c, x0, x1, y, o = {}) {   // duvar boyu sedir: y ön kenar · d görünen oturma derinliği · h ön yüz · yh yastık boyu
  const d = o.d ?? 9, h = o.h ?? 13, yh = o.yh ?? 17, r = o.renk || "#8c2632", W = x1 - x0, L = o.yas || ["#1f5068", "#8f3040", "#2f6a4c", "#b4852c", "#5a3a70"], n = Math.max(1, Math.round(W / (yh * 1.55))), a = W / n;
  if (yh) { kut(c, "rgba(20,6,8,.28)", x0, y - d - yh * 0.92, W, yh); for (let i = 0; i < n; i++) yastik(c, x0 + i * a + a * 0.03, y - d - yh + 1.2 * (yh / 17), a * 0.94, yh, L[(i * (o.adim || 1) + (o.bas || 0)) % L.length], i); }
  kut(c, dusey(c, y - d, y, koyu(r, 0.34), [0.35, r], [1, acik(r, 0.16)]), x0, y - d, W, d + 0.4); kut(c, "#d9b25a", x0, y - 0.5 * (h / 13), W, h * 0.07); kut(c, dusey(c, y, y + h, r, koyu(r, 0.42)), x0, y + h * 0.05, W, h * 0.95);
  const m = Math.max(2, Math.round(W / (h * 1.5))); for (let i = 0; i < m; i++) { const X = x0 + (i + 0.5) * W / m; cokgen(c, "rgba(224,186,104,.72)", [[X, y + h * 0.14], [X + h * 0.32, y + h * 0.4], [X, y + h * 0.66], [X - h * 0.32, y + h * 0.4]]); oval(c, koyu(r, 0.2), X, y + h * 0.4, h * 0.13); }
  c.strokeStyle = "#cfa34c"; c.lineWidth = h * 0.045; c.beginPath(); for (let i = 0; i <= W / (h * 0.16); i++) { const X = x0 + i * h * 0.16; c.moveTo(X, y + h * 0.78); c.lineTo(X, y + h * 0.97); } c.stroke(); kut(c, "rgba(14,4,6,.32)", x0, y + h, W, h * 0.22);
}
export function ocakYeri(c, x, y, w, h, o = {}) {   // duvar ocağı: y taban · yaşmak (davlumbaz) yaldızlı, çevresi çini
  const m = "#ded3bf", r = o.renk || "#c99a3e", az = y - h * 0.4, W2 = w * 0.5; if (o.cini !== false) cini(c, x - w * 0.72, y - h * 0.56, w * 1.44, h * 0.56, w * 0.24, 1, 3);
  mermer(c, x - w * 0.56, az - h * 0.02, w * 1.12, h * 0.42, m, w / 34, 5); c.fillStyle = "#1c0b08"; kemerYol(c, x - W2 * 0.76, x + W2 * 0.76, az + h * 0.04, az + h * 0.17, y); c.fill(); kirp(c, () => kemerYol(c, x - W2 * 0.76, x + W2 * 0.76, az + h * 0.04, az + h * 0.17, y), () => { isik(c, x, y, w * 0.6, "255,140,50", 0.5); tasDuvar(c, x - W2, az, w, h * 0.12, "#3a201a", h * 0.05); });
  const g = yatay(c, x - W2 * 1.1, x + W2 * 1.1, koyu(r, 0.4), [0.3, acik(r, 0.4)], [0.55, r], [1, koyu(r, 0.5)]); c.fillStyle = g; c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + W2 * 0.2, y - h * 0.86, x + W2 * 0.6, y - h * 0.62, x + W2 * 1.08, az); c.lineTo(x - W2 * 1.08, az); c.bezierCurveTo(x - W2 * 0.6, y - h * 0.62, x - W2 * 0.2, y - h * 0.86, x, y - h); c.closePath(); c.fill();
  c.strokeStyle = "rgba(60,30,8,.42)"; c.lineWidth = w * 0.016; for (const k of [-0.75, -0.42, -0.12, 0.2, 0.5, 0.78]) { c.beginPath(); c.moveTo(x + W2 * 1.08 * k, az); c.quadraticCurveTo(x + W2 * 0.62 * k, y - h * 0.7, x, y - h * 0.98); c.stroke(); } kut(c, acik(r, 0.3), x - W2 * 1.16, az - h * 0.02, w * 1.16, h * 0.035); kut(c, koyu(r, 0.45), x - W2 * 1.16, az + h * 0.012, w * 1.16, h * 0.012); oval(c, acik(r, 0.4), x, y - h * 1.01, w * 0.03, w * 0.045); mermer(c, x - w * 0.62, y - h * 0.02, w * 1.24, h * 0.05, m, w / 34, 9);
}
export function rahle(c, x, y, s, o = {}) {   // önünde oturulan alçak yazı rahlesi: iki ayak, eğik tabla, üstünde kâğıt
  const r = o.renk || "#7a4826"; oval(c, "rgba(20,8,6,.26)", x, y + s * 0.02, s * 0.62, s * 0.09); for (const d of [-1, 1]) cokgen(c, yatay(c, x + d * s * 0.5 - s * 0.05, x + d * s * 0.5 + s * 0.05, acik(r, 0.14), koyu(r, 0.4)), [[x + d * s * 0.46, y - s * 0.34], [x + d * s * 0.56, y - s * 0.34], [x + d * s * 0.54, y], [x + d * s * 0.42, y]]);
  cokgen(c, dusey(c, y - s * 0.5, y - s * 0.32, acik(r, 0.22), r), [[x - s * 0.5, y - s * 0.48], [x + s * 0.5, y - s * 0.48], [x + s * 0.62, y - s * 0.34], [x - s * 0.62, y - s * 0.34]], koyu(r, 0.5), s * 0.014); kut(c, koyu(r, 0.3), x - s * 0.62, y - s * 0.34, s * 1.24, s * 0.055); for (let i = 0; i < 7; i++) oval(c, "#e2d6bc", x - s * 0.52 + i * s * 0.173, y - s * 0.313, s * 0.016);
  if (o.kagit !== false) { cokgen(c, "#fbf3dc", [[x - s * 0.24, y - s * 0.475], [x + s * 0.24, y - s * 0.475], [x + s * 0.29, y - s * 0.36], [x - s * 0.29, y - s * 0.36]], "#c9b48c", s * 0.01); for (let i = 0; i < 4; i++) cizgi(c, "rgba(60,40,30,.6)", s * 0.009, [x - s * (0.2 + i * 0.012), y - s * (0.455 - i * 0.024)], [x + s * (0.18 - (i % 2) * 0.09), y - s * (0.455 - i * 0.024)]); }
  if (o.divit !== false) { kut(c, "#c99a3e", x + s * 0.36, y - s * 0.44, s * 0.17, s * 0.035); oval(c, "#1c1210", x + s * 0.37, y - s * 0.43, s * 0.04, s * 0.03); }
}
export function sandikTahta(c, x, y, w, h, o = {}) {   // demir kuşaklı sandık (x orta, y taban); o.acik: kapağı açık, içi altın; o.dolu 0–1; o.bos: içinde hiçbir şey yok
  const r = o.renk || "#6b3a1c"; oval(c, "rgba(16,6,4,.34)", x + w * 0.04, y + h * 0.02, w * 0.6, h * 0.12);
  if (o.acik) { cokgen(c, dusey(c, y - h * 1.75, y - h, koyu(r, 0.2), koyu(r, 0.55)), [[x - w * 0.46, y - h * 1.72], [x + w * 0.46, y - h * 1.72], [x + w * 0.5, y - h], [x - w * 0.5, y - h]], koyu(r, 0.6), h * 0.03); kut(c, "#8a7a5a", x - w * 0.46, y - h * 1.74, w * 0.92, h * 0.07); }
  tahta(c, x - w / 2, y - h, w, h, r, h * 0.26, { uzun: 1, toh: 3 }); kut(c, yatay(c, x - w / 2, x + w / 2, "rgba(255,226,170,.14)", "rgba(255,226,170,0)", "rgba(16,4,2,.4)"), x - w / 2, y - h, w, h);
  for (const k of [-0.47, -0.22, 0.17, 0.42]) { kut(c, yatay(c, x + w * k, x + w * (k + 0.05), "#5a5a62", "#8c8c94", "#45454c"), x + w * k, y - h, w * 0.05, h); for (const v of [0.12, 0.5, 0.88]) oval(c, "#b4b4bc", x + w * (k + 0.025), y - h * v, w * 0.012); } for (const v of [0, 0.93]) kut(c, "#5a5a62", x - w / 2, y - h * (1 - v), w, h * 0.07);
  kut(c, "#c99a3e", x - w * 0.07, y - h * 0.98, w * 0.14, h * 0.34); oval(c, "#1c0e08", x, y - h * 0.82, w * 0.018, h * 0.05); kut(c, "#1c0e08", x - w * 0.008, y - h * 0.82, w * 0.016, h * 0.1);
  if (o.acik) { const D = o.dolu ?? 1; kut(c, "#1a0a06", x - w * 0.47, y - h * 1.02, w * 0.94, h * 0.05); for (let i = 0; i < (o.bos ? 0 : 6 + 54 * D); i++) { const X = x + (rs(i * 3) - 0.5) * w * 0.9, k = 1 - Math.pow(Math.abs(X - x) / (w * 0.5), 2); oval(c, ["#f2c94c", "#d8a02e", "#ffe79a", "#b87f22"][i % 4], X, y - h * (0.99 + rs(i * 5) * 0.35 * k * D), w * 0.052, w * 0.028, rs(i) - 0.5); } }
}
export function cuval(c, x, y, s, r = "#c4a878", toh = 1) { oval(c, "rgba(16,6,4,.28)", x, y, s * 0.6, s * 0.12); c.fillStyle = yatay(c, x - s * 0.5, x + s * 0.5, koyu(r, 0.12), [0.32, acik(r, 0.3)], [1, koyu(r, 0.45)]); c.strokeStyle = koyu(r, 0.5); c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(x - s * 0.14, y - s * 0.86); c.bezierCurveTo(x - s * 0.5, y - s * 0.72, x - s * 0.62, y - s * 0.08, x - s * 0.4, y); c.quadraticCurveTo(x, y + s * 0.05, x + s * 0.4, y); c.bezierCurveTo(x + s * 0.62, y - s * 0.08, x + s * 0.5, y - s * 0.72, x + s * 0.14, y - s * 0.86); c.closePath(); c.fill(); c.stroke(); cokgen(c, r, [[x - s * 0.13, y - s * 0.85], [x - s * 0.2, y - s * 1.02], [x, y - s * 0.96], [x + s * 0.2, y - s * 1.02], [x + s * 0.13, y - s * 0.85]], koyu(r, 0.5), s * 0.02); kut(c, "#7a5228", x - s * 0.15, y - s * 0.88, s * 0.3, s * 0.05); for (let i = 0; i < 3; i++) { c.strokeStyle = koyu(r, 0.28); c.beginPath(); c.moveTo(x + (rs(toh + i) - 0.5) * s * 0.2, y - s * 0.8); c.quadraticCurveTo(x + (i - 1) * s * 0.3, y - s * 0.5, x + (i - 1) * s * 0.26, y - s * 0.14); c.stroke(); } }

export function kazan(c, x, y, s, o = {}) {   // bakır kazan: y taban · s yükseklik; altı isli, ağzı kalaylı; o.ic: içindekinin rengi
  const r = o.renk || "#a85a34", a = s * (o.en || 0.92), yol = () => { c.beginPath(); c.moveTo(x - a * 0.9, y - s); c.bezierCurveTo(x - a * 1.12, y - s * 0.55, x - a * 0.92, y - s * 0.03, x - a * 0.42, y); c.lineTo(x + a * 0.42, y); c.bezierCurveTo(x + a * 0.92, y - s * 0.03, x + a * 1.12, y - s * 0.55, x + a * 0.9, y - s); c.closePath(); };
  yol(); c.fillStyle = yatay(c, x - a, x + a, koyu(r, 0.15), [0.28, acik(r, 0.42)], [0.58, r], [1, koyu(r, 0.55)]); c.fill(); c.fillStyle = dusey(c, y - s * 0.55, y, "rgba(18,8,6,0)", "rgba(18,8,6,.8)"); c.fill();
  for (const d of [-1, 1]) { c.strokeStyle = koyu(r, 0.4); c.lineWidth = s * 0.07; c.beginPath(); c.arc(x + d * a * 1.02, y - s * 0.7, s * 0.12, 0, TAU); c.stroke(); } oval(c, koyu(r, 0.34), x, y - s, a * 0.97, s * 0.2); oval(c, "#ddd4c8", x, y - s * 1.012, a * 0.93, s * 0.172); oval(c, koyu(o.ic || "#e6d29a", 0.3), x, y - s * 0.985, a * 0.82, s * 0.135); oval(c, o.ic || "#e6d29a", x, y - s * 0.97, a * 0.79, s * 0.112); for (let i = 0; i < 9; i++) oval(c, i % 2 ? acik(o.ic || "#e6d29a", 0.4) : koyu(o.ic || "#e6d29a", 0.2), x + (rs(i * 3) - 0.5) * a * 1.2, y - s * (0.97 + (rs(i * 5) - 0.5) * 0.12), a * 0.07, s * 0.02);
}
export function direk(c, x, ust, alt, w, r = "#7a4a28") {   // ahşap direk: altta taş kürsü, üstte yastık başlık
  kut(c, yatay(c, x - w / 2, x + w / 2, acik(r, 0.2), [0.5, r], [1, koyu(r, 0.5)]), x - w / 2, ust, w, alt - ust); cokgen(c, dusey(c, ust, ust + w * 1.4, acik(r, 0.12), koyu(r, 0.3)), [[x - w * 1.9, ust], [x + w * 1.9, ust], [x + w * 0.6, ust + w * 1.4], [x - w * 0.6, ust + w * 1.4]]); kut(c, yatay(c, x - w, x + w, "#d9cdb4", "#8f8268"), x - w * 0.8, alt - w * 0.7, w * 1.6, w * 0.7);
}

// ---------- dışarısı
export function cati(c, x0, x1, y, h, o = {}) {   // alaturka kiremit çatı: y saçağın altı · h yükseklik · o.gir: tepenin iki yandan çekilmesi · o.b: kiremidin eni · o.kar
  const r = o.renk || "#a9603f", g = o.gir ?? h * 0.8, b = o.b || 3.2, en = x1 - x0, m = Math.max(2, Math.round(en / b)), n = Math.max(1, Math.round(h / (b * 1.25))), T = (u, v) => [x0 + g * v + u * (en - 2 * g * v), y - h * v]; kut(c, "rgba(30,12,8,.3)", x0 + b, y, en - b * 2, b * 0.7);
  cokgen(c, dusey(c, y - h, y, koyu(r, 0.16), acik(r, 0.05)), [T(0, 0), T(0, 1), T(1, 1), T(1, 0)]);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const u = rs(j * 7 + i * 31 + x0); if (u > 0.3 && u < 0.7) continue; cokgen(c, u > 0.5 ? `rgba(255,214,170,${(u - 0.6) * 0.5})` : `rgba(60,16,10,${(0.4 - u) * 0.5})`, [T(j / m, i / n), T(j / m, (i + 1) / n), T((j + 1) / m, (i + 1) / n), T((j + 1) / m, i / n)]); }
  for (let j = 0; j <= m; j++) { cizgi(c, "rgba(60,18,10,.5)", b * 0.13, T(j / m, 0), T(j / m, 1)); if (j < m) cizgi(c, "rgba(255,216,172,.24)", b * 0.16, T((j + 0.4) / m, 0), T((j + 0.4) / m, 1)); } for (let i = 1; i < n; i++) cizgi(c, "rgba(60,18,10,.34)", b * 0.1, T(0, i / n), T(1, i / n));
  if (o.kar) { c.fillStyle = "#f4f7fa"; c.beginPath(); c.moveTo(...T(0.005, 0.1)); for (let j = 0; j < m; j++) { const v = 0.04 + rs(j * 3 + x1) * 0.16; c.lineTo(...T((j + 0.5) / m, v)); } c.lineTo(...T(1, 0.1)); c.lineTo(...T(1, 1.05)); c.lineTo(...T(0, 1.05)); c.closePath(); c.fill(); cizgi(c, "rgba(120,140,168,.3)", b * 0.2, T(0.02, 0.34), T(0.98, 0.3)); }
  else { cizgi(c, acik(r, 0.1), b * 0.5, T(0, 1), T(1, 1)); cizgi(c, koyu(r, 0.35), b * 0.12, [T(0, 1)[0], y - h + b * 0.28], [T(1, 1)[0], y - h + b * 0.28]); }
  for (let j = 0; j < m; j++) { oval(c, koyu(r, 0.5), x0 + (j + 0.5) * en / m, y - b * 0.06, b * 0.4, b * 0.3); oval(c, acik(r, 0.12), x0 + (j + 0.5) * en / m, y - b * 0.18, b * 0.4, b * 0.26); }
}
export function kafes(c, x, y, w, h, o = {}) {   // ahşap kafesli pencere: çerçeve, içi karanlık, çapraz çıtalar
  const r = o.renk || "#7a4a28", e = o.e || w * 0.09; kut(c, koyu(r, 0.3), x - e, y - e, w + e * 2, h + e * 2); kut(c, acik(r, 0.12), x - e, y - e, w + e * 2, e * 0.6); kut(c, o.ic || "#1e100c", x, y, w, h); kirp(c, () => { c.beginPath(); c.rect(x, y, w, h); }, () => { const a = o.adim || w / 5; c.strokeStyle = acik(r, 0.18); c.lineWidth = a * 0.22; c.beginPath(); for (let i = -Math.ceil(h / a); i <= Math.ceil(w / a); i++) { c.moveTo(x + i * a, y); c.lineTo(x + i * a + h, y + h); c.moveTo(x + i * a + h, y); c.lineTo(x + i * a, y + h); } c.stroke(); });
}
export function gok(c, W, h, mv = "", o = {}) {
  const T = { "": ["#5f9cc6", "#a9d0de", "#f2ead0"], guz: ["#7d9ab4", "#c8c9bc", "#f3cf98"], kis: ["#8a9cb2", "#bcc8d4", "#e9eef2"], aksam: ["#4a5a86", "#c98a6a", "#f6cf90"], gece: ["#0b1230", "#1c2a54", "#3a4a78"] }[o.vakit || mv] || ["#5f9cc6", "#a9d0de", "#f2ead0"]; kut(c, dusey(c, 0, h, ...T), 0, 0, W, h);
  const b = W / 400; if (o.vakit === "gece") { for (let i = 0; i < 90; i++) oval(c, `rgba(255,250,226,${0.3 + rs(i) * 0.6})`, rs(i * 3) * W, rs(i * 7) * h * 0.86, b * (0.3 + rs(i * 5) * 0.7)); return; }
  for (let i = 0; i < (o.bulut ?? 4); i++) bulutCiz(c, W * (0.1 + 0.27 * i + rs(i + (o.toh || 1)) * 0.1), h * (0.16 + rs(i * 5 + (o.toh || 1)) * 0.34), b * (13 + rs(i * 3) * 12), mv === "kis" ? "232,238,244" : o.vakit === "aksam" ? "255,214,180" : "255,252,242", i);
}
// küme bulut: altı düz ve serin gölgeli, üstü kabarık. s: boyu (eni ≈ 4·s); y: taban çizgisinin biraz üstü
export function bulutCiz(c, x, y, s, rgb = "255,252,242", toh = 0) {
  const [r, g, b] = rgb.split(",").map(Number), golge = `${Math.round(r * 0.8)},${Math.round(g * 0.84)},${Math.round(b * 0.92)}`, puf = (X, Y, q, renk, a) => { const G = c.createRadialGradient(X, Y - q * 0.1, q * 0.12, X, Y, q); G.addColorStop(0, `rgba(${renk},${a})`); G.addColorStop(0.55, `rgba(${renk},${a * 0.72})`); G.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = G; c.beginPath(); c.arc(X, Y, q, 0, TAU); c.fill(); };
  c.save(); c.beginPath(); c.rect(x - s * 3, y - s * 3, s * 6, s * 3.28); c.clip();
  for (const [renk, a, dy, kk, n] of [[golge, 0.34, 0.1, 1.08, 20], [rgb, 0.4, -0.04, 1, 24], [rgb, 0.42, -0.2, 0.74, 20]]) for (let i = 0; i < n; i++) { const u = ((i + rs(i * 3 + toh * 17)) / n - 0.5) * 2, kab = Math.pow(1 - Math.abs(u), 0.65) * (0.62 + 0.38 * Math.sin(u * 5 + toh * 2.2)), q = s * (0.22 + kab * 0.5 * (0.62 + rs(i * 7 + toh) * 0.5)) * kk; puf(x + u * s * 1.95, y + s * 0.2 - q * 0.62 - rs(i * 5 + toh) * kab * s * 0.62 + dy * s, q, renk, a); }
  c.restore();
}
export function kubbe(c, x, y, r, o = {}) {   // kurşun kubbe: y kasnağın üstü · o.y: basıklık · o.kasnak: kasnak boyu · o.kar
  const h = r * (o.y || 0.86), kr = o.kar, L = o.renk || "#7f8a97"; if (o.kasnak) { const k = o.kasnak; kut(c, yatay(c, x - r, x + r, "#cdbf9f", [0.3, "#f3e8cd"], [1, "#a8946e"]), x - r * 1.02, y, r * 2.04, k); const n = Math.max(3, Math.round(r / (k * 0.5))); for (let i = 0; i < n; i++) { const a = PI * (0.08 + 0.84 * i / (n - 1)), X = x - Math.cos(a) * r * 0.94, e = k * 0.3 * Math.sin(a) + k * 0.05; c.fillStyle = "#3a3038"; kemerYol(c, X - e, X + e, y + k * 0.16, y + k * 0.42, y + k * 0.84); c.fill(); } kut(c, "rgba(40,24,14,.32)", x - r * 1.02, y + k * 0.93, r * 2.04, k * 0.1); }
  const Y = y + r * 0.02; c.fillStyle = kr ? yatay(c, x - r, x + r, "#dfe6ee", [0.3, "#ffffff"], [1, "#a9b6c6"]) : yatay(c, x - r, x + r, koyu(L, 0.12), [0.28, acik(L, 0.5)], [0.6, L], [1, koyu(L, 0.5)]); c.beginPath(); c.ellipse(x, Y, r, h, 0, PI, 0); c.closePath(); c.fill();
  if (r > (o.ince || 4)) { c.strokeStyle = kr ? "rgba(120,134,152,.35)" : "rgba(38,46,58,.36)"; c.lineWidth = r * 0.018; for (const k of [-0.78, -0.5, -0.2, 0.12, 0.42, 0.72]) { c.beginPath(); c.moveTo(x + r * k, Y); c.quadraticCurveTo(x + r * k * 0.86, Y - h * 0.74, x, Y - h * 0.985); c.stroke(); } }
  kut(c, kr ? "#eef2f6" : koyu(L, 0.18), x - r * 1.06, y - r * 0.03, r * 2.12, r * 0.07); if (o.alem !== false) alem(c, x, Y - h, r * (o.al || 0.34));
}
export function alem(c, x, y, h) {   // tunç alem: küp, boğum, ağzı yukarı dönük hilal
  const g = yatay(c, x - h * 0.16, x + h * 0.16, "#f6dd94", [0.4, "#dcb04a"], [1, "#8e6420"]); cizgi(c, "#c99a3a", h * 0.07, [x, y + h * 0.05], [x, y - h * 0.62]); oval(c, g, x, y - h * 0.1, h * 0.11, h * 0.08); oval(c, g, x, y - h * 0.32, h * 0.13, h * 0.14); oval(c, g, x, y - h * 0.52, h * 0.07, h * 0.06);
  const Y = y - h * 0.79, r = h * 0.17; c.fillStyle = g; c.beginPath(); c.arc(x, Y, r, -PI / 2 + 0.62, -PI / 2 - 0.62 + TAU); c.arc(x, Y - r * 0.3, r * 0.76, -PI / 2 - 0.86 + TAU, -PI / 2 + 0.86, true); c.closePath(); c.fill();
}
export function minare(c, x, y, w, h, o = {}) {   // kesme taş minare: kürsü, pabuç, çokgen gövde, mukarnaslı şerefe, kurşun külah
  const s = o.renk || "#e3d6b8", g = (a, r = s) => yatay(c, x - a, x + a, koyu(r, 0.06), [0.3, acik(r, 0.45)], [0.6, r], [1, koyu(r, 0.42)]), gw = w * 0.34, top = y - h * 0.8, se = o.serefe || 1;
  kut(c, g(w / 2), x - w / 2, y - h * 0.2, w, h * 0.2); cokgen(c, g(w / 2), [[x - w / 2, y - h * 0.2], [x + w / 2, y - h * 0.2], [x + gw, y - h * 0.26], [x - gw, y - h * 0.26]]); kut(c, g(gw), x - gw, top, gw * 2, h * 0.54 + 0.2); c.strokeStyle = "rgba(90,70,44,.24)"; c.lineWidth = w * 0.03; c.beginPath(); for (const k of [-0.5, 0, 0.5]) { c.moveTo(x + gw * k, top); c.lineTo(x + gw * k, y - h * 0.26); } c.stroke();
  for (let i = 0; i < se; i++) { const Y = y - h * (0.62 - i * 0.17); cokgen(c, g(w * 0.6, koyu(s, 0.12)), [[x - gw, Y + h * 0.045], [x + gw, Y + h * 0.045], [x + w * 0.6, Y], [x - w * 0.6, Y]]); kut(c, g(w * 0.62), x - w * 0.62, Y - h * 0.03, w * 1.24, h * 0.032); if (o.cini) { kut(c, g(gw, o.cini), x - gw, Y + h * 0.045, gw * 2, h * 0.018); kut(c, "#f4ead0", x - gw, Y + h * 0.063, gw * 2, h * 0.003); } c.strokeStyle = "rgba(90,70,44,.5)"; c.lineWidth = w * 0.03; c.beginPath(); for (let k = 0; k <= 8; k++) { const X = x - w * 0.6 + k * w * 0.15; c.moveTo(X, Y - h * 0.028); c.lineTo(X, Y); } c.stroke(); }
  cokgen(c, o.kar ? "#f2f5f8" : g(gw * 1.3, "#6d7886"), [[x - gw * 1.3, top + h * 0.004], [x + gw * 1.3, top + h * 0.004], [x, y - h * 0.97]]); alem(c, x, y - h * 0.965, h * 0.05);
}
export function selvi(c, x, y, h, mv = "", toh = 1) {   // koyu, sivri; dalları yukarı toplanmış
  const r = mv === "kis" ? "#2c4a40" : mv === "guz" ? "#3a5030" : "#27492f", w = h * 0.105; kut(c, "#4a3020", x - h * 0.014, y - h * 0.09, h * 0.028, h * 0.09);
  const g = yatay(c, x - w, x + w, acik(r, 0.14), [0.35, r], [1, koyu(r, 0.5)]); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.5, y - h * 0.07); c.bezierCurveTo(x - w * 1.5, y - h * 0.26, x - w * 0.95, y - h * 0.72, x, y - h); c.bezierCurveTo(x + w * 0.95, y - h * 0.72, x + w * 1.5, y - h * 0.26, x + w * 0.5, y - h * 0.07); c.quadraticCurveTo(x, y - h * 0.036, x - w * 0.5, y - h * 0.07); c.fill();
  c.lineWidth = Math.max(h * 0.006, 0.12); const n = h > 24 ? 34 : 12; for (let i = 0; i < n; i++) { const v = 0.1 + rs(i * 3 + toh) * 0.76, e = w * 1.05 * Math.min(1, (1 - v) * 1.9) * (rs(i * 7 + toh) * 2 - 1); c.strokeStyle = i % 3 ? "rgba(12,30,18,.42)" : "rgba(150,186,130,.3)"; c.beginPath(); c.moveTo(x + e, y - h * v); c.quadraticCurveTo(x + e * 0.9, y - h * (v + 0.05), x + e * 0.6, y - h * (v + 0.09)); c.stroke(); }
  if (mv === "kis") for (let i = 0; i < 8; i++) { const v = 0.18 + i * 0.095, e = w * Math.min(1, (1 - v) * 1.7); oval(c, "rgba(246,250,253,.92)", x - e * 0.35 + (i % 2) * e * 0.5, y - h * v, e * 0.5, h * 0.012); }
}
// kışın çıplak ağaç: kollar gövdeden, çatallar kollardan, ince uçlar çatallardan çıkar; kalın kolların üstünde kar durur
function ciplakDal(c, x, y, h, r, toh) {
  const L = [[], [], [], [], []]; let n = 0;
  const dal = (X, Y, a, l, e, d) => { const q = rs(toh * 13 + n++ * 3.7), k = (q - 0.5) * 0.34, bx = X + Math.cos(a - k) * l * 0.55, by = Y + Math.sin(a - k) * l * 0.55, x2 = X + Math.cos(a + k * 0.6) * l, y2 = Y + Math.sin(a + k * 0.6) * l; L[d].push([X, Y, bx, by, x2, y2, e]); if (d > 3) return; const m = d < 2 ? 3 : 2; for (let i = 0; i < m; i++) { const u = i / (m - 1) * 2 - 1, g = i % 2 ? 1 : 0.8 + q * 0.2, sx = X + (x2 - X) * g, sy = Y + (y2 - Y) * g; let b = a + u * (0.5 + rs(n * 2.3 + toh) * 0.24) + k * 0.4; b += (-PI / 2 - b) * 0.12; dal(sx, sy, b, l * (0.6 + rs(n * 5.1 + toh) * 0.16), e * 0.6, d + 1); } };
  for (const [a, b, l] of [[-0.74, 0.35, 0.21], [-0.3, 0.4, 0.23], [0.12, 0.42, 0.24], [0.5, 0.38, 0.22], [0.86, 0.33, 0.19]]) dal(x + a * h * 0.03, y - h * b, -PI / 2 + a, h * l, h * 0.03, 0);
  c.lineCap = "round"; for (let d = 4; d >= 0; d--) { c.strokeStyle = [r, r, acik(r, 0.06), acik(r, 0.14), acik(r, 0.2)][d]; for (const [X, Y, bx, by, x2, y2, e] of L[d]) { c.lineWidth = Math.max(0.5, e); c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(bx, by, x2, y2); c.stroke(); } }
  c.strokeStyle = "rgba(247,251,254,.92)"; for (const d of [0, 1, 2]) for (const [X, Y, bx, by, x2, y2, e] of L[d]) { if (Math.abs(x2 - X) < Math.abs(y2 - Y) * 0.45) continue; c.lineWidth = Math.max(0.5, e * 0.46); c.beginPath(); c.moveTo(X + (x2 - X) * 0.12, Y + (y2 - Y) * 0.12 - e * 0.42); c.quadraticCurveTo(bx, by - e * 0.5, X + (x2 - X) * 0.86, Y + (y2 - Y) * 0.86 - e * 0.4); c.stroke(); }
}
export function agac(c, x, y, h, mv = "", toh = 1) {   // çınar: kalın çatallı gövde, küme küme yaprak
  const kab = "#6b5240", R = h * 0.34; c.fillStyle = yatay(c, x - h * 0.07, x + h * 0.07, acik(kab, 0.16), kab, koyu(kab, 0.45)); c.beginPath(); c.moveTo(x - h * 0.075, y); c.quadraticCurveTo(x - h * 0.036, y - h * 0.2, x - h * 0.034, y - h * 0.42); c.lineTo(x + h * 0.034, y - h * 0.42); c.quadraticCurveTo(x + h * 0.036, y - h * 0.2, x + h * 0.085, y); c.closePath(); c.fill();
  c.strokeStyle = kab; for (const [a, b, l] of [[-0.55, 0.3, 0.034], [0.6, 0.32, 0.034], [-0.2, 0.42, 0.028], [0.25, 0.44, 0.028]]) { c.lineWidth = h * l; c.beginPath(); c.moveTo(x, y - h * 0.38); c.quadraticCurveTo(x + a * h * 0.18, y - h * 0.5, x + a * h * 0.44, y - h * (0.42 + b * 0.6)); c.stroke(); }
  if (mv === "kis") { ciplakDal(c, x, y, h, kab, toh); return; }
  const T = mv === "guz" ? ["#7a4a20", "#b8702c", "#dca044"] : ["#2f5230", "#4c7a3c", "#83a858"], m = c.getTransform(), px = h * (Math.hypot(m.a, m.b) || 1);
  if (px > 150) { iriTac(c, x, y - h * 0.66, R, T, px, toh); return; }   // yakında: küme küme, küçük yapraklı taç
  // uzakta: beş altı kümeden oluşan taç; kümelerin altı koyu, ışık sol üstten vurur, ağaçtan ağaca ton değişir
  const ton = r => kat(r, mv === "guz" ? "#8f6a2c" : ["#5f7434", "#3d5f3c", "#7d8a46"][Math.abs(Math.floor(toh)) % 3], 0.12 + rs(toh + 3) * 0.34), sik = px > 40, n = sik ? 17 : 7, e = sik ? 0.115 : 0.17;
  for (let k = 0; k < 7; k++) { const q = k / 7 * TAU + rs(toh) * 3, m = k ? 0.56 : 0, X = x + Math.cos(q) * R * m * 1.06, Y = y - h * 0.66 + Math.sin(q) * R * m * 0.74, r = R * (k ? 0.42 + rs(k + toh) * 0.12 : 0.56); oval(c, koyu(ton(T[0]), 0.22), X + r * 0.06, Y + r * 0.12, r, r * 0.86); for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const a = rs(i * 3 + toh + k * 50 + j * 17) * TAU, u = Math.sqrt(rs(i * 5 + toh + k * 90 + j * 31)) * (1 - j * 0.16); oval(c, kat(ton(T[j]), T[Math.min(2, j + 1)], rs(i + k + j) * 0.4), X + Math.cos(a) * u * r * 0.98 - j * r * 0.1, Y + Math.sin(a) * u * r * 0.84 - j * r * 0.16, R * e * (1 - j * 0.16), R * e * 0.76 * (1 - j * 0.16), rs(i) * 2); } }
}
// yakından ağaç tacı: on beş yaprak kümesi; her kümenin altı gölgede, üst solu ışıkta. px: ağacın ekrandaki boyu
function iriTac(c, x, y, R, T, px, toh) {
  const K = []; for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + rs(i * 7 + toh) * 0.5, q = i < 11 ? 0.74 + rs(i * 3 + toh) * 0.22 : rs(i * 5 + toh) * 0.42; K.push([x + Math.cos(a) * q * R * 1.04, y + Math.sin(a) * q * R * 0.78, R * (0.3 + rs(i * 11 + toh) * 0.15)]); } K.sort((a, b) => b[1] - a[1]);
  const n = Math.min(120, Math.round(26 + px * 0.13)), e = Math.max(R * 0.018, R * 0.044 * Math.min(1, 320 / px)); for (const [X, Y, r] of K) oval(c, koyu(T[0], 0.24), X, Y + r * 0.12, r * 1.02, r * 0.86);
  K.forEach(([X, Y, r], j) => { for (let k = 0; k < 4; k++) { const f = [koyu(T[0], 0.08), T[0], T[1], T[2]][k], m = [1, 0.92, 0.74, 0.5][k], N = Math.round(n * [0.9, 1, 0.9, 0.62][k]); for (let i = 0; i < N; i++) { const a = rs(i * 3 + j * 41 + k * 97 + toh) * TAU, q = Math.sqrt(rs(i * 5 + j * 23 + k * 61 + toh)) * m, X2 = X + Math.cos(a) * q * r - k * r * 0.11, Y2 = Y + Math.sin(a) * q * r * 0.8 - k * r * 0.13 + r * 0.08, b = e * (1.5 - k * 0.17) * (0.7 + rs(i * 7 + j) * 0.6); oval(c, kat(f, k < 3 ? [T[0], T[1], T[2]][k] : acik(T[2], 0.3), rs(i * 13 + j) * 0.5), X2, Y2, b * 1.25, b * 0.8, a); } } });
}
export function tasYer(c, W, y0, y1, ufuk, r, o = {}) {   // taş döşeli avlu: derzler ufukta birleşir, sıralar uzaklaştıkça sıklaşır
  const vx = o.vx ?? W / 2, n = o.sira || 9, en = o.en || W * 0.12; kut(c, dusey(c, y0, y1, acik(r, 0.12), koyu(r, 0.12)), 0, y0, W, y1 - y0); const Y = i => { const z0 = 1 / (y1 - ufuk), z1 = 1 / (y0 - ufuk); return ufuk + 1 / (z0 + (z1 - z0) * i / n); };
  for (let i = 0; i < n; i++) { const a = Y(i), b = Y(i + 1), ka = (a - ufuk) / (y1 - ufuk), kb = (b - ufuk) / (y1 - ufuk), kay = rs(i * 5) * en; for (let j = Math.floor((0 - vx) / (kb * en)) - 1; j * en * kb + vx < W + en; j++) { const u = rs(i * 13 + j * 7 + 90), X = j * en + kay, f = u > 0.5 ? `rgba(255,248,226,${(u - 0.5) * 0.36})` : `rgba(50,30,20,${(0.5 - u) * 0.24})`; cokgen(c, f, [[vx + X * ka, a], [vx + (X + en) * ka, a], [vx + (X + en) * kb, b], [vx + X * kb, b]]); cizgi(c, "rgba(60,40,28,.32)", Math.max(0.2, ka * W * 0.0024), [vx + X * ka, a], [vx + X * kb, b]); } cizgi(c, "rgba(60,40,28,.34)", Math.max(0.2, ka * W * 0.0026), [0, a], [W, a]); }
}
export function istanbul(c, W, y, s, r, o = {}) {   // ufukta şehir: üst üste evler, büyük kubbeler, minareler; tek renk pus içinde
  c.fillStyle = r; const n = Math.round(W / (s * 0.16)); for (let i = 0; i < n; i++) { const X = i * W / n, h = s * (0.07 + rs(i * 3 + (o.toh || 1)) * 0.12), e = W / n * 1.15; c.fillRect(X, y - h, e, h + 1); c.beginPath(); c.moveTo(X - e * 0.12, y - h); c.lineTo(X + e * 0.5, y - h - s * 0.045); c.lineTo(X + e * 1.12, y - h); c.fill(); }
  for (const [k, b] of o.cami || [[0.2, 1], [0.52, 0.8], [0.8, 1.15]]) { const X = W * k, q = s * b; c.fillStyle = r; c.beginPath(); c.ellipse(X, y - q * 0.3, q * 0.24, q * 0.22, 0, PI, 0); c.fill(); c.fillRect(X - q * 0.3, y - q * 0.3, q * 0.6, q * 0.3 + 1); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(X + d * q * 0.28, y - q * 0.2, q * 0.12, q * 0.11, 0, PI, 0); c.fill(); for (const [m, h] of [[0.42, 0.86], [0.56, 0.72]]) { c.fillRect(X + d * q * m - q * 0.017, y - q * h, q * 0.034, q * h); c.fillRect(X + d * q * m - q * 0.032, y - q * h * 0.76, q * 0.064, q * 0.02); c.beginPath(); c.moveTo(X + d * q * m - q * 0.022, y - q * h); c.lineTo(X + d * q * m, y - q * (h + 0.13)); c.lineTo(X + d * q * m + q * 0.022, y - q * h); c.fill(); } } }
}
export function karSer(c, x, y, w, k, toh = 1) {   // düz kenarın üstünde kar: x, y sol uç · k kalınlık
  c.fillStyle = "#f5f8fb"; c.beginPath(); c.moveTo(x - k * 0.3, y + k * 0.2); const n = Math.max(2, Math.round(w / (k * 3.2))); for (let i = 0; i < n; i++) c.quadraticCurveTo(x + (i + 0.5) * w / n, y + k * (0.5 + rs(i * 3 + toh) * 0.8), x + (i + 1) * w / n, y + k * 0.2); c.lineTo(x + w + k * 0.3, y - k * 0.6); c.quadraticCurveTo(x + w / 2, y - k * 1.1, x - k * 0.3, y - k * 0.6); c.closePath(); c.fill(); c.strokeStyle = "rgba(120,140,168,.4)"; c.lineWidth = k * 0.14; c.stroke();
}

export function karYama(c, x, y, a, b, toh = 1) {   // yerde kalmış kar: kenarı eğri büğrü, altı mavimsi gölgeli
  const yol = (dx, dy, k) => { c.beginPath(); for (let i = 0; i <= 30; i++) { const q = i / 30 * TAU, e = k * (1 + 0.17 * Math.sin(q * 3 + toh) + 0.1 * Math.sin(q * 5 + toh * 2.3) + 0.06 * Math.sin(q * 9 + toh)); c.lineTo(x + dx + Math.cos(q) * a * e, y + dy + Math.sin(q) * b * e); } c.closePath(); };
  yol(1, b * 0.3, 1); c.fillStyle = "rgba(142,160,184,.42)"; c.fill(); yol(0, 0, 0.98); const g = c.createRadialGradient(x, y - b * 0.3, a * 0.1, x, y, a * 1.15); g.addColorStop(0, "rgba(252,253,255,.96)"); g.addColorStop(0.7, "rgba(244,248,252,.9)"); g.addColorStop(1, "rgba(232,239,247,.5)"); c.fillStyle = g; c.fill();
}

// ---------- canlı parçalar
let PUF = null; const puf = () => { if (PUF) return PUF; PUF = {}; for (const [ad, r] of [["ak", "255,252,246"], ["kara", "58,48,46"], ["tas", "214,200,176"]]) { const v = document.createElement("canvas"); v.width = v.height = 64; const x = v.getContext("2d"), g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, `rgba(${r},.62)`); g.addColorStop(0.5, `rgba(${r},.26)`); g.addColorStop(1, `rgba(${r},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); PUF[ad] = v; } return PUF; };
export function buhar(c, x, y, s, t, ad = "ak", guc = 1, n = 6) {   // yukarı çıktıkça açılıp dağılan yumuşak duman
  const im = puf()[ad], e = c.globalAlpha; for (let i = 0; i < n; i++) { const u = (t * 0.22 + i / n) % 1, q = s * (0.16 + u * 0.42), X = x + Math.sin(u * 4 + i * 2.1 + t * 0.3) * s * 0.13 * (0.3 + u) + u * s * 0.12, Y = y - u * s * 1.15; c.globalAlpha = e * guc * Math.min(1, u * 5) * (1 - u) * 0.95; c.drawImage(im, X - q, Y - q, q * 2, q * 2); } c.globalAlpha = e;
}
export function alev(c, x, y, s, t, o = {}) {   // odun ateşi: dipte kor, üst üste diller, çevresinde titreyen ışık
  if (o.isik !== 0) isik(c, x, y - s * 0.4, s * (o.isik || 2.6), "255,168,74", 0.34 + 0.05 * Math.sin(t * 9 + x) + 0.03 * Math.sin(t * 23));
  const dil = (dx, w, h, r, f) => { const a = Math.sin(t * 7.3 * f + dx * 9 + x) * 0.16 + Math.sin(t * 12.7 + dx * 5) * 0.07, b = 1 + 0.16 * Math.sin(t * 10.1 * f + dx * 13), X = x + dx * s, H = h * s * b, W = w * s; c.fillStyle = r; c.beginPath(); c.moveTo(X - W, y); c.bezierCurveTo(X - W * 1.15, y - H * 0.42, X - W * 0.2 + a * H * 0.3, y - H * 0.55, X + a * H, y - H); c.bezierCurveTo(X + W * 0.34 + a * H * 0.4, y - H * 0.6, X + W * 1.2, y - H * 0.36, X + W, y); c.closePath(); c.fill(); };
  if (o.odun !== false) for (const [a, b, q] of [[-0.42, 0.04, 0.12], [0.4, 0.05, -0.14], [0, 0.09, 0.02]]) { c.save(); c.translate(x + a * s, y + b * s); c.rotate(q); kut(c, "#3a1c10", -s * 0.4, -s * 0.06, s * 0.8, s * 0.12); kut(c, "#a83a18", -s * 0.3, -s * 0.06, s * 0.5, s * 0.03); c.restore(); }
  dil(-0.3, 0.16, 0.72, "rgba(226,84,28,.9)", 1); dil(0.32, 0.15, 0.64, "rgba(226,84,28,.9)", 1.2); dil(0, 0.27, 1.05, "rgba(236,106,32,.94)", 0.9); dil(-0.15, 0.14, 0.72, "#f8a636", 1.3); dil(0.15, 0.13, 0.66, "#f8a636", 1.1); dil(0, 0.13, 0.62, "#ffe08a", 1.5); oval(c, "rgba(255,244,190,.9)", x, y - s * 0.05, s * 0.2, s * 0.07);
}
// yakından görünen alev: dibi beyaza çalan sarı, ucu eriyen kızıl. x, y dibin ortası · w yarı en · s boy · o.n dil sayısı, o.egim ucun yatması, o.kalin dillerin dolgunluğu
export function alevGur(c, x, y, w, s, t, o = {}) {
  const n = o.n || 5, eg = o.egim || 0; c.save(); c.globalCompositeOperation = "lighter"; for (const [kat2, r] of [[1, ["255,150,44", "232,72,18", "150,16,6"]], [0.62, ["255,214,110", "255,142,36", "220,60,14"]], [0.34, ["255,250,214", "255,222,120", "255,150,40"]]]) for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, X = x + u * w * 0.78, uc = 1 - Math.abs(u) * 0.5, H = s * kat2 * uc * (0.82 + 0.22 * Math.sin(t * (7 + i * 1.3) + i * 2.1) + 0.1 * Math.sin(t * 17 + i * 5)), W = w * (n > 1 ? 1.5 / n : 0.8) * (0.62 + kat2 * 0.5) * (o.kalin || 1), a = (Math.sin(t * 5.3 + i * 1.7) * 0.13 + Math.sin(t * 11 + i) * 0.05 + eg) * H - u * H * 0.12;
    const g = c.createLinearGradient(0, y, 0, y - H); g.addColorStop(0, `rgba(${r[0]},.1)`); g.addColorStop(0.17, `rgba(${r[0]},.58)`); g.addColorStop(0.44, `rgba(${r[1]},.48)`); g.addColorStop(1, `rgba(${r[2]},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(X - W * 0.5, y + W * 0.14); c.bezierCurveTo(X - W * 1.05, y - H * 0.3, X - W * 0.34 + a * 0.3, y - H * 0.56, X + a, y - H); c.bezierCurveTo(X + W * 0.42 + a * 0.45, y - H * 0.6, X + W * 1.05, y - H * 0.3, X + W * 0.5, y + W * 0.14); c.quadraticCurveTo(X, y + W * 0.34, X - W * 0.5, y + W * 0.14); c.fill();
  } c.restore();
}
export const kivilcimlar = (c, x, y, s, t, n = 5) => { for (let i = 0; i < n; i++) { const u = (t * 0.6 + rs(i * 7)) % 1; oval(c, `rgba(255,${190 + (i % 3) * 20},100,${1 - u})`, x + Math.sin(u * 7 + i * 2) * s * 0.3 + (rs(i) - 0.5) * s * 0.4, y - u * s, s * 0.02 * (1.2 - u) + 0.12); } };
export function mum(c, x, y, s, t) { isik(c, x, y, s * 7, "255,206,120", 0.26 + 0.03 * Math.sin(t * 8 + x)); const a = Math.sin(t * 9 + x) * s * 0.14; c.fillStyle = "#ffb54a"; c.beginPath(); c.moveTo(x - s * 0.34, y); c.quadraticCurveTo(x - s * 0.42, y - s * 0.7, x + a, y - s * 1.5); c.quadraticCurveTo(x + s * 0.42, y - s * 0.7, x + s * 0.34, y); c.closePath(); c.fill(); c.fillStyle = "#fff3bc"; c.beginPath(); c.ellipse(x + a * 0.2, y - s * 0.4, s * 0.16, s * 0.42, 0, 0, TAU); c.fill(); }
export function kandil(c, x, y, s, t, ip, yan = 1) {   // zincirle asılı cam kandil; ip: zincirin üst ucu; yan 0: sönük
  if (ip != null) for (const d of [-1, 0, 1]) cizgi(c, "#8a6a34", s * 0.07, [x, ip], [x + d * s * 0.5, y - s * 0.5]); if (yan) isik(c, x, y, s * 6, "255,210,128", 0.24 + 0.03 * Math.sin(t * 7 + x)); c.fillStyle = yan ? "rgba(236,228,190,.82)" : "rgba(150,160,160,.7)"; c.strokeStyle = "#b98a34"; c.lineWidth = s * 0.09; c.beginPath(); c.moveTo(x - s * 0.56, y - s * 0.55); c.quadraticCurveTo(x - s * 0.3, y - s * 0.2, x - s * 0.52, y + s * 0.12); c.quadraticCurveTo(x - s * 0.4, y + s * 0.6, x, y + s * 0.66); c.quadraticCurveTo(x + s * 0.4, y + s * 0.6, x + s * 0.52, y + s * 0.12); c.quadraticCurveTo(x + s * 0.3, y - s * 0.2, x + s * 0.56, y - s * 0.55); c.closePath(); c.fill(); c.stroke(); kut(c, KOB, x - s * 0.44, y - s * 0.02, s * 0.88, s * 0.14); if (yan) oval(c, "#fff0b0", x, y + s * 0.1, s * 0.12, s * (0.26 + 0.03 * Math.sin(t * 11 + x)));
}
// Kenarların kararması: gözü ortaya toplar
// ---------- kapalı oda: arka duvar [x0, x1] × [y0, y1], kaçış noktası (vx, uf). yan(g, en, boy): yan duvarın düz resmi; yer(g, en, boy): döşeme; tavan(g, en, boy)
export function odaIci(c, W, H, o) {
  const k = W / 400, { x0 = 40 * k, x1 = 360 * k, y0 = 12 * k, y1 = 116 * k, uf = 24 * k, ren = "#8a3038", vx = W / 2 } = o, T = (x, y) => X => uf + (y - uf) * (X - vx) / (x - vx), en = o.en || 90, boy = o.boy || y1 - y0, yuk = y1 - y0;
  const tl = T(x0, y0), bl = T(x0, y1), tr = T(x1, y0), br = T(x1, y1), yan = o.yan || ((g, e, b) => siva(g, 0, 0, e, b, ren));
  const yn = Math.min(0, tl(0)) - 1, tk = Math.min(6, (uf - yn) / Math.max(1, uf - y0));   // tavanın yanı, duvarın üst kenarıyla aynı çizgide
  yerYuz(c, [y0, x0, x1], [yn, vx + (x0 - vx) * tk, vx + (x1 - vx) * tk], 160, 40, o.tavan || ((g, e, b) => { tahta(g, 0, 0, e, b, "#5a3420", 8, { dik: 1, uzun: 1 }); kut(g, "rgba(16,4,2,.35)", 0, 0, e, b); }));
  const w1 = (H - uf) / (y1 - uf); yerYuz(c, [y1, x0, x1], [H, vx + (x0 - vx) * w1, vx + (x1 - vx) * w1], o.yen || 170, o.yboy || 90, o.yer || ((g, e, b) => tahta(g, 0, 0, e, b, "#7a4a2c", 7, { dik: 1 })));
  if (x0 > 6) { yanYuz(c, [x0, y0, y1], [0, tl(0), bl(0)], en, boy, yan); cokgen(c, yatay(c, 0, x0, "rgba(20,6,8,.12)", "rgba(20,6,8,.34)"), [[0, tl(0)], [x0, y0], [x0, y1], [0, bl(0)]]); }
  if (x1 < W - 6) { c.save(); c.translate(W, 0); c.scale(-1, 1); yanYuz(c, [W - x1, y0, y1], [0, tr(W), br(W)], en, boy, o.yan2 || yan); cokgen(c, yatay(c, 0, W - x1, "rgba(20,6,8,.06)", "rgba(20,6,8,.26)"), [[0, tr(W)], [W - x1, y0], [W - x1, y1], [0, br(W)]]); c.restore(); }
  // yan duvarın dibindeki döşeme yeniden kararır: gölge içeride toplanır
  c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, yuk); c.clip(); (o.arka || (() => siva(c, x0, y0, x1 - x0, yuk, ren)))(c); c.restore();
  const g = c.createLinearGradient(0, y1, 0, y1 + 22 * k); g.addColorStop(0, "rgba(16,4,6,.42)"); g.addColorStop(1, "rgba(16,4,6,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x0, y1); c.lineTo(x1, y1); c.lineTo(x1 + 34 * k, y1 + 22 * k); c.lineTo(x0 - 34 * k, y1 + 22 * k); c.closePath(); c.fill();
  for (const [a, b] of [[x0, 9 * k], [x1, -9 * k]]) { const q = c.createLinearGradient(a, 0, a + b, 0); q.addColorStop(0, "rgba(16,4,6,.34)"); q.addColorStop(1, "rgba(16,4,6,0)"); c.fillStyle = q; c.fillRect(Math.min(a, a + b), y0, Math.abs(b), yuk); }
}
// döşemeye serili halı: y uzak kenar, Y yakın kenar; kenarları kaçış noktasına (o.vx, uf) gider
export function yerHali(c, x0, x1, y, Y, r, uf, en = 150, boy = 70, o = {}) { const vx = o.vx ?? 200, k = (Y - uf) / (y - uf), P = x => vx + (x - vx) * k; c.fillStyle = "rgba(14,4,6,.28)"; c.beginPath(); c.moveTo(x0 - 1, y); c.lineTo(x1 + 1, y); c.lineTo(P(x1) + 2, Y + 1.6); c.lineTo(P(x0) - 2, Y + 1.6); c.fill(); yerYuz(c, [y, x0, x1], [Y, P(x0), P(x1)], en, boy, (g, e, b) => hali(g, 0, 0, e, b, r, { sacak: false, ...o })); }
export function kenarGolge(c, W, H, a = 0.34) { const g = c.createRadialGradient(W / 2, H * 0.56, H * 0.42, W / 2, H * 0.56, W * 0.62); g.addColorStop(0, "rgba(18,6,8,0)"); g.addColorStop(1, `rgba(18,6,8,${a})`); c.fillStyle = g; c.fillRect(0, 0, W, H); }
