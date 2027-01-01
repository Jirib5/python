// eserart.js (2.71): mimarbaşının büyük eserleri, karşıdan. Hem açılış filmleri (filmacilis.js) hem Yapılar sayfası (eser.js) buradan çizer.
// x orta, y yer çizgisi, s birimin boyu (her yapının başında yazar). Ölçüler gerçek yapılardan: Selimiye'nin kubbesi 31 m, minaresi 71 m.
import { kut, oval, cokgen, cizgi, dusey, yatay, koyu, acik, kat, rs, kirp, tasDuvar, kemerYol, kemerTas, kubbe, minare, pencere, karSer } from "./mimari.js";
const olcek = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b) || 1; };
const pen = (c, x, y, w, h, r = "#38424e") => { c.fillStyle = r; kemerYol(c, x - w / 2, x + w / 2, y - h, y - h * 0.62, y); c.fill(); };
const TAS = "#e2d6b8";

// Edirne Selimiye'si: tek büyük kubbe, sekiz ağırlık kulesi, dört köşede ince uzun dört minare. s: yapının 72 metresi
export function selimiye(c, x, y, s, o = {}) {
  const px = s * olcek(c), kar = o.kar, T = o.tas || TAS, M = (d, h, k) => minare(c, x + d * s, y - s * (1 - k) * 0.1, s * 0.058 * k, s * h, { renk: koyu(T, (1 - k) * 0.4), kar, serefe: px > 100 ? 3 : 1 }), kb = (X, Y, r, ks, y0 = 0.8) => kubbe(c, x + X * s, y - Y * s, r * s, { kasnak: ks * s, y: y0, kar, al: 0.26, alem: px > 60 });
  for (const d of [-0.345, 0.345]) M(d, 0.99, 0.9);
  // sekizgen gövde, ağırlık kuleleri, kasnağında kırk pencereli büyük kubbe
  kut(c, dusey(c, y - s * 0.46, y - s * 0.3, acik(T, 0.24), koyu(T, 0.06)), x - s * 0.262, y - s * 0.43, s * 0.524, s * 0.16); for (let i = 0; i < 9; i++) pen(c, x + (i - 4) * s * 0.053, y - s * 0.352, s * 0.02, s * 0.042, o.isik && o.isik(i + 40) ? "#ffcf7a" : "#434f5c");
  if (o.kubbe !== false) kb(0, 0.475, 0.226, 0.05, 0.84); else { kut(c, yatay(c, x - s * 0.23, x + s * 0.23, "#cdbf9f", [0.3, "#f3e8cd"], [1, "#a8946e"]), x - s * 0.23, y - s * 0.475, s * 0.46, s * 0.05); }
  for (const d of [-0.272, -0.19, -0.068, 0.068, 0.19, 0.272]) { const X = x + d * s, k = 1 - Math.abs(Math.abs(d) - 0.19) * 0.6, e = s * 0.021 * k, uy = y - s * (0.475 + 0.05 * k - Math.abs(d) * 0.06); if (Math.abs(d) < 0.1 && o.kubbe !== false) continue; kut(c, yatay(c, X - e, X + e, acik(T, 0.4), [0.5, T], [1, koyu(T, 0.32)]), X - e, uy, e * 2, y - s * 0.3 - uy); kubbe(c, X, uy, e * 1.12, { kar, y: 1.15, al: 0.7, alem: px > 160 }); }
  // eksedralar, omuz kurşunları
  for (const d of [-1, 1]) { kb(d * 0.232, 0.345, 0.082, 0.026, 0.7); cokgen(c, kar ? "#eef2f6" : dusey(c, y - s * 0.34, y - s * 0.285, "#97a2ae", "#66717d"), [[x + d * s * 0.15, y - s * 0.33], [x + d * s * 0.33, y - s * 0.33], [x + d * s * 0.405, y - s * 0.283], [x + d * s * 0.15, y - s * 0.283]]); }
  // cephe: iki sıra pencere, ortada büyük alınlık kemeri
  const g = s * 0.285; if (px > 60) tasDuvar(c, x - s * 0.405, y - g, s * 0.81, g, T, s * 0.019, 7); else kut(c, T, x - s * 0.405, y - g, s * 0.81, g); kut(c, yatay(c, x - s * 0.405, x + s * 0.405, "rgba(255,248,226,.24)", [0.55, "rgba(60,36,20,0)"], [1, "rgba(60,36,20,.3)"]), x - s * 0.405, y - g, s * 0.81, g); kut(c, kar ? "#f2f5f8" : acik(T, 0.42), x - s * 0.415, y - g - s * 0.007, s * 0.83, s * 0.013);
  c.fillStyle = acik(T, 0.2); kemerYol(c, x - s * 0.13, x + s * 0.13, y - s * 0.375, y - s * 0.27, y - s * 0.2); c.fill(); if (px > 90) kemerTas(c, x - s * 0.118, x + s * 0.118, y - s * 0.36, y - s * 0.265, s * 0.014, 21, "#f0e6cc", "#a8584a"); for (const [Y, n] of [[0.305, 1], [0.262, 2], [0.215, 3]]) for (let i = -n; i <= n; i++) pen(c, x + i * s * 0.036, y - s * (Y - 0.012), s * 0.021, s * 0.036, o.isik && o.isik(i + 60) ? "#ffcf7a" : "#3e4a57");
  for (let i = 0; i < 12; i++) { const X = x - s * 0.367 + i * s * 0.0667; if (Math.abs(X - x) > s * 0.14) pen(c, X, y - s * 0.196, s * 0.026, s * 0.048, o.isik && o.isik(i) ? "#ffcf7a" : "#434f5c"); pen(c, X, y - s * 0.118, s * 0.028, s * 0.052, o.isik && o.isik(i + 20) ? "#ffcf7a" : "#3a434e"); }
  revak(c, x, y, s, T, kar, 15); for (const d of [-0.43, 0.43]) M(d, 1.04, 1);
}
// avlunun ön yüzü: kubbeli revak, ortada taç kapı
function revak(c, x, y, s, T, kar, n) {
  const e = s * 0.8 / n, x0 = x - s * 0.4; for (let i = 0; i < n; i++) kubbe(c, x0 + (i + 0.5) * e, y - s * 0.084, e * 0.46, { y: 0.6, kar, alem: false, ince: 6 }); kut(c, koyu(T, 0.05), x0 - s * 0.008, y - s * 0.086, s * 0.816, s * 0.086); kut(c, acik(T, 0.35), x0 - s * 0.012, y - s * 0.09, s * 0.824, s * 0.008);
  for (let i = 0; i < n; i++) if (Math.abs(i - (n - 1) / 2) > 0.6) { pen(c, x0 + (i + 0.5) * e, y - s * 0.01, e * 0.46, s * 0.052, "#4a4a50"); }
  kut(c, acik(T, 0.18), x - s * 0.046, y - s * 0.128, s * 0.092, s * 0.128); kut(c, acik(T, 0.5), x - s * 0.05, y - s * 0.132, s * 0.1, s * 0.008); c.fillStyle = koyu(T, 0.14); kemerYol(c, x - s * 0.033, x + s * 0.033, y - s * 0.112, y - s * 0.074, y); c.fill(); c.fillStyle = "#33241c"; kemerYol(c, x - s * 0.02, x + s * 0.02, y - s * 0.07, y - s * 0.05, y); c.fill();
}
// ahşap iskele: cephenin ve kubbenin önünde direkler, kuşaklar, çaprazlar, kalas döşemeler. ust(x): iskelenin tepesi · k: sökülme (1 tam, 0 yok; tepeden iner)
export function iskele(c, x0, x1, y, ust, o = {}) {
  const en = o.en || 30, kt = o.kt || 28, lw = o.lw || 2, n = Math.max(2, Math.round((x1 - x0) / en)), e = (x1 - x0) / n, A = "#a9773f", K = "#6e4a26", D = i => { const X = x0 + i * e; return y - (y - ust(X)) * (o.k ?? 1); };
  for (let i = 0; i < n; i++) { const a = x0 + i * e, b = a + e, t = Math.max(D(i), D(i + 1)); for (let Y = y - kt, j = 0; Y > t; Y -= kt, j++) { if ((i + j) % 3 === 0) cizgi(c, koyu(K, 0.1), lw * 0.62, [a, Y + kt], [b, Y]); kut(c, "rgba(40,22,10,.28)", a, Y + lw * 0.9, e, lw * 1.3); kut(c, dusey(c, Y - lw * 0.7, Y + lw * 0.9, acik(A, 0.3), koyu(A, 0.2)), a - lw, Y - lw * 0.7, e + lw * 2, lw * 1.6); if (j % 2 === i % 2) cizgi(c, K, lw * 0.7, [a, Y - kt * 0.42], [b, Y - kt * 0.42]); } }
  for (let i = 0; i <= n; i++) { const X = x0 + i * e, Y = D(i); if (y - Y < kt * 0.4) continue; kut(c, yatay(c, X - lw * 0.75, X + lw * 0.75, acik(A, 0.24), [0.5, A], [1, koyu(K, 0.3)]), X - lw * 0.75, Y - kt * 0.3, lw * 1.5, y - Y + kt * 0.3); if (lw > 1.4) for (let q = y - kt; q > Y; q -= kt) cizgi(c, "#d9c08a", lw * 0.7, [X - lw, q - lw * 0.8], [X + lw, q + lw * 0.8]); }
}
// taş su kemeri: iki kat sivri kemer, ayaklarda mahmuz, üstünde su yolu. yer(x): vadinin tabanı · k: kemer aralığı (px)
export function suKemeri(c, x0, x1, ust, yer, o = {}) {
  const k = o.k || 92, T = o.tas || "#d8caa4", ara = ust + k * (o.kat || 1.06), n = Math.round((x1 - x0) / k), e = (x1 - x0) / n, kal = e * 0.13, alt = Math.max(yer(x0), yer((x0 + x1) / 2), yer(x1)) + 20;
  const buyuk = i => { const m = x0 + (i + 0.5) * e, w = e * 0.33, dip = yer(m), tepe = ara + e * 0.12; return dip - tepe > e * 0.5 ? [m - w, m + w, tepe, Math.min(tepe + e * 0.42, dip - e * 0.1), dip + 24] : null; }, kucuk = i => { const m = x0 + (i + 0.5) * e, w = e * 0.27, tepe = ust + e * 0.2; return yer(m) - tepe > e * 0.55 ? [m - w, m + w, tepe, tepe + e * 0.34, Math.min(ara - e * 0.07, yer(m) + 20)] : null; }, L = []; for (let i = 0; i < n; i++) { const a = kucuk(i), b = buyuk(i); if (a) L.push(a); if (b) L.push(b); }
  const govde = () => { c.beginPath(); c.moveTo(x0, ust); c.lineTo(x1, ust); for (let X = x1; X >= x0; X -= 12) c.lineTo(X, yer(X) + 3); c.closePath(); for (const q of L) kemerYol(c, ...q, 1); };
  c.save(); govde(); c.clip("evenodd"); tasDuvar(c, x0, ust, x1 - x0, alt - ust, T, o.sira || k * 0.1, 11); kut(c, dusey(c, ust, alt, "rgba(255,246,220,.16)", [0.5, "rgba(80,56,30,0)"], [1, "rgba(70,56,30,.34)"]), x0, ust, x1 - x0, alt - ust);
  for (let i = 0; i < 26; i++) { const X = x0 + rs(i * 3) * (x1 - x0), Y = ust + rs(i * 5) * k * 1.9; kut(c, `rgba(70,64,36,${0.05 + rs(i) * 0.08})`, X, Y, k * (0.03 + rs(i * 7) * 0.05), k * (0.2 + rs(i * 9) * 0.5)); } c.restore();
  // kemer içlerinin kalınlığı (sağ yanakta gölge), kemer taşları
  for (const [a, b, t, u, d] of L) { c.save(); kemerYol(c, a, b, t, u, d); c.clip(); c.beginPath(); c.rect(a - 2, t - 2, b - a + 4, d - t + 4); kemerYol(c, a - kal, b - kal, t + kal * 0.35, u + kal * 0.2, d + 2, 1); c.fillStyle = yatay(c, b - kal, b, koyu(T, 0.5), koyu(T, 0.3)); c.fill("evenodd"); c.restore(); kemerTas(c, a, b, t, u, e * 0.07, 15, acik(T, 0.24), koyu(T, 0.1)); }
  // ayakların mahmuzları
  for (let i = 0; i <= n; i++) { const X = x0 + i * e, d = yer(X), t = ara + e * 0.34; if (d - t < e * 0.3) continue; const w = e * 0.1; cokgen(c, yatay(c, X - w, X + w, acik(T, 0.3), [0.45, T], [1, koyu(T, 0.36)]), [[X - w * 0.6, t], [X, t - w * 1.5], [X + w * 0.6, t], [X + w * 1.15, d + 6], [X - w * 1.15, d + 6]]); for (let Y = t + e * 0.12; Y < d; Y += e * 0.11) cizgi(c, "rgba(70,50,28,.3)", 0.8, [X - w * 0.9, Y], [X + w * 0.95, Y]); }
  // kat silmesi ve su yolunun korkuluğu
  kut(c, acik(T, 0.34), x0, ara - e * 0.035, x1 - x0, e * 0.03); kut(c, koyu(T, 0.42), x0, ara - e * 0.005, x1 - x0, e * 0.02); kut(c, dusey(c, ust - e * 0.07, ust + e * 0.05, acik(T, 0.5), T), x0, ust - e * 0.05, x1 - x0, e * 0.1); kut(c, koyu(T, 0.45), x0, ust + e * 0.05, x1 - x0, e * 0.022); if (o.kar) karSer(c, x0, ust - e * 0.05, x1 - x0, e * 0.03, 3);
  return { e, n };
}
// 16. yüzyıl duvar çeşmesi: düz taş gövde, sivri kemerli niş, ayna taşı, tunç lüle, kitabe, taş tekne. s: gövdenin boyu (3.4 m)
export function cesme(c, x, y, s, o = {}) {
  const T = o.tas || "#ddd0b0", w = s * 0.52, kar = o.kar, H = s; oval(c, "rgba(30,18,10,.28)", x + s * 0.06, y, w * 1.24, s * 0.035);
  tasDuvar(c, x - w, y - H, w * 2, H, T, s * 0.105, 5); kut(c, yatay(c, x - w, x + w, "rgba(255,248,226,.2)", [0.6, "rgba(60,36,20,0)"], [1, "rgba(60,36,20,.3)"]), x - w, y - H, w * 2, H);
  // saçak silmesi ve kurşun örtü
  cokgen(c, kar ? "#f2f5f8" : dusey(c, y - H * 1.16, y - H * 1.04, "#98a3af", "#69747f"), [[x - w * 0.6, y - H * 1.15], [x + w * 0.6, y - H * 1.15], [x + w * 1.13, y - H * 1.045], [x - w * 1.13, y - H * 1.045]]); for (let i = -3; i <= 3; i++) cizgi(c, "rgba(40,48,58,.35)", s * 0.005, [x + i * w * 0.17, y - H * 1.15], [x + i * w * 0.32, y - H * 1.045]); kut(c, acik(T, 0.4), x - w * 1.12, y - H * 1.05, w * 2.24, s * 0.03); kut(c, acik(T, 0.15), x - w * 1.06, y - H * 1.02, w * 2.12, s * 0.03); kut(c, "rgba(50,30,18,.32)", x - w, y - H * 0.99, w * 2, s * 0.022);
  // niş
  const a = x - w * 0.62, b = x + w * 0.62, tp = y - H * 0.7, uz = y - H * 0.44; c.fillStyle = dusey(c, tp, y, koyu(T, 0.44), [0.5, koyu(T, 0.28)], [1, koyu(T, 0.34)]); kemerYol(c, a, b, tp, uz, y); c.fill(); kirp(c, () => kemerYol(c, a, b, tp, uz, y), () => { kut(c, "rgba(40,24,14,.28)", b - s * 0.05, tp, s * 0.05, H); for (let i = 1; i < 7; i++) cizgi(c, "rgba(60,40,24,.28)", s * 0.004, [a, y - i * H * 0.105], [b, y - i * H * 0.105]); });
  kemerTas(c, a, b, tp, uz, s * 0.062, 13, "#ece1c4", "#b86a54"); for (const X of [a - s * 0.06, b]) kut(c, acik(T, 0.18), X, uz, s * 0.06, y - uz);
  // ayna taşı: yalın çerçeve, kabartma servi yok, tek gül; tunç lüle
  kut(c, dusey(c, y - H * 0.58, y - H * 0.16, "#efe8d8", "#cfc5b0"), x - w * 0.36, y - H * 0.56, w * 0.72, H * 0.4); c.strokeStyle = "rgba(110,90,64,.6)"; c.lineWidth = s * 0.007; c.strokeRect(x - w * 0.31, y - H * 0.53, w * 0.62, H * 0.35); c.beginPath(); for (let i = 0; i <= 60; i++) { const q = i / 60 * Math.PI * 2, r = s * 0.036 * (1 + 0.24 * Math.cos(q * 6)); c.lineTo(x + Math.cos(q) * r, y - H * 0.45 + Math.sin(q) * r); } c.fillStyle = "rgba(255,252,240,.8)"; c.fill(); c.stroke(); oval(c, "rgba(120,96,66,.6)", x, y - H * 0.45, s * 0.009, s * 0.009);
  const ly = y - H * 0.33; oval(c, "#8a6420", x, ly, s * 0.024, s * 0.024); oval(c, "#e2b652", x - s * 0.003, ly - s * 0.003, s * 0.017, s * 0.017); kut(c, dusey(c, ly - s * 0.004, ly + s * 0.03, "#f0cc70", "#7a5418"), x - s * 0.009, ly - s * 0.002, s * 0.018, s * 0.03);
  // tekne (yalak) ve iki yanında taş oturak
  for (const d of [-1, 1]) { const X = d < 0 ? x - w * 1.0 : x + w * 0.62; kut(c, dusey(c, y - H * 0.13, y, acik(T, 0.3), koyu(T, 0.12)), X, y - H * 0.12, w * 0.38, H * 0.12); kut(c, acik(T, 0.5), X - s * 0.006, y - H * 0.13, w * 0.38 + s * 0.012, s * 0.016); if (kar) karSer(c, X, y - H * 0.128, w * 0.38, s * 0.014, d + 4); }
  const tw = w * 0.58, ty = y - H * 0.17; kut(c, "#4a4038", x - tw, ty, tw * 2, s * 0.03);
  return { lule: [x, ly + s * 0.028], tekne: [x - tw, x + tw, ty, y + s * 0.02], s, T };
}
// teknenin ön yüzü sudan sonra çizilir (su içeride kalır)
export function cesmeOn(c, C, kar) { const [a, b, t, y] = C.tekne, s = C.s, T = C.T; kut(c, dusey(c, t, y, acik(T, 0.34), [0.6, T], [1, koyu(T, 0.2)]), a - s * 0.025, t + s * 0.018, b - a + s * 0.05, y - t - s * 0.018); kut(c, acik(T, 0.6), a - s * 0.035, t + s * 0.008, b - a + s * 0.07, s * 0.02); kut(c, "rgba(60,40,24,.24)", a - s * 0.025, t + s * 0.03, b - a + s * 0.05, s * 0.008); for (const q of [0.25, 0.5, 0.75]) cizgi(c, "rgba(80,60,40,.24)", s * 0.004, [a + (b - a) * q, t + s * 0.04], [a + (b - a) * q, y]); if (kar) karSer(c, a - s * 0.03, t + s * 0.01, b - a + s * 0.06, s * 0.01, 7); }
