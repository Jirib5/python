// Sarık dışındaki başlıklar: vezir kavuğu, yeniçeri börkü, bostancı baratası, keçe külah, takke, miğfer,
// İran elçisinin on iki dilimli tacı, Frenk elçisinin kadife başlığı ve kolalı yakası.
// (x, y): başın ortası · r: yüzün yatay yarıçapı · o.en: başın kendi eni · o.arka: arkadan görünüş
// Hepsi alına ve şakaklara oturur: alt kenar sarıktaki gibi iki kulağın üstünden alnın ortasına yükselir.
// Konuşan kişiler (talker.js), ayaktaki ve oturan insanlar (life.js, flat.js) aynı çizimi kullanır; küçükte ince ayrıntı atlanır.
import { drawSarik, egikTak, agiz } from "./sarik.js";
const TAU = Math.PI * 2;
const E = (c, f, x, y, a, b, q = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0.05, a), Math.max(0.05, b), q, 0, TAU); c.fill(); };
const koyu = (hex, k) => { if (!hex || hex[0] !== "#") return hex || "#888888"; const n = parseInt(hex.slice(1), 16), v = q => Math.max(0, Math.min(255, Math.round(q * k))); return "#" + ((v(n >> 16) << 16) | (v((n >> 8) & 255) << 8) | v(n & 255)).toString(16).padStart(6, "0"); };
// alın çizgisi (sarik.js ile aynı): solda ve sağda kulağın üstü, ortada alnın tepesi
const alin = (c, B, r, ilk = "moveTo") => { c[ilk](-B, -0.17 * r); c.bezierCurveTo(-B * 0.8, -0.43 * r, -B * 0.4, -0.55 * r, 0, -0.55 * r); c.bezierCurveTo(B * 0.4, -0.55 * r, B * 0.8, -0.43 * r, B, -0.17 * r); };
const alinGolge = (c, B, r, en, ry) => { c.save(); c.beginPath(); c.ellipse(0, 0, r * en, ry, 0, 0, TAU); c.clip(); for (const [k, a] of r > 13 ? [[0.3, 0.09], [0.18, 0.12], [0.09, 0.14]] : [[0.16, 0.2]]) { c.strokeStyle = `rgba(96,48,28,${a})`; c.lineWidth = r * k; c.beginPath(); alin(c, B, r); c.stroke(); } c.restore(); };
const hacim = (c, x0, x1, y0, y1, a = 0.3, b = 0.3) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(0,0,0,${a * 0.28})`); g.addColorStop(0.24, `rgba(255,255,255,${b})`); g.addColorStop(0.55, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); };

// alnı saran tülbent dolaması (külahın, kavuğun dibi): h yüksekliği, n kat
function dolama(c, B, r, h, n, col = "#f2ebdc", ln = "#a3957a") {
  const ince = r > 13, yb = -0.17 * r, dis = B + 0.16 * r, tepe = -0.55 * r - h;
  const yol = () => { c.beginPath(); alin(c, B, r); c.bezierCurveTo(B + 0.05 * r, yb + 0.07 * r, dis - 0.02 * r, yb + 0.05 * r, dis, yb - 0.05 * r); c.bezierCurveTo(dis + 0.04 * r, yb - h * 0.55, dis - 0.02 * r, yb - h * 0.9, B + 0.02 * r, yb - h * 1.05); c.bezierCurveTo(B * 0.72, tepe + 0.1 * r, B * 0.36, tepe, 0, tepe); c.bezierCurveTo(-B * 0.36, tepe, -B * 0.72, tepe + 0.1 * r, -B - 0.02 * r, yb - h * 1.05); c.bezierCurveTo(-dis + 0.02 * r, yb - h * 0.9, -dis - 0.04 * r, yb - h * 0.55, -dis, yb - 0.05 * r); c.bezierCurveTo(-dis + 0.02 * r, yb + 0.05 * r, -B - 0.05 * r, yb + 0.07 * r, -B, yb); c.closePath(); };
  yol(); c.fillStyle = col; c.fill(); c.save(); yol(); c.clip();
  for (let i = 1; i < n; i++) { const q = i / n, e = i % 2 ? 0.05 * r : -0.05 * r, kat = (d = 0) => { c.beginPath(); c.moveTo(-dis - 0.1 * r, yb - h * q * 1.05 + e + d); c.bezierCurveTo(-B * 0.6, -0.5 * r - h * q + d, B * 0.5, -0.56 * r - h * q + d, dis + 0.1 * r, yb - h * q * 1.05 - e + d); };
    if (ince) for (const [d, k, a] of [[-0.03, 0.1, 0.1], [-0.015, 0.05, 0.14]]) { kat(d * r); c.strokeStyle = `rgba(118,96,66,${a})`; c.lineWidth = r * k; c.stroke(); }
    if (ince) { kat(0.045 * r); c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = r * 0.05; c.stroke(); } kat(); c.strokeStyle = "#c0b192"; c.lineWidth = Math.max(0.7, r * (ince ? 0.024 : 0.05)); c.stroke(); }
  if (ince) hacim(c, -dis - 0.05 * r, dis + 0.05 * r, tepe - r, r, 0.26, 0.24); c.restore();
  yol(); c.strokeStyle = ln; c.lineWidth = Math.max(0.7, r * 0.036); c.stroke();
}

// Vezir kavuğu (kallavi): dibi dolama tülbent, yukarı doğru daralan yüksek gövde, önünü çapraz geçen enli altın tel
export function kallavi(c, x, y, r, o = {}) {
  const en = o.en || 1, B = agiz(r, o), ince = r > 13, lw = Math.max(0.8, r * 0.04), U = o.h || 1, T = v => -0.55 * r + (v + 0.55 * r) * U;
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, en, o.ry || r * 1.14);
  const g = () => { c.beginPath(); c.moveTo(-B - 0.1 * r, -0.5 * r); c.bezierCurveTo(-B - 0.13 * r, T(-1.05 * r), -0.84 * r, T(-1.65 * r), -0.74 * r, T(-2.3 * r)); c.bezierCurveTo(-0.7 * r, T(-2.62 * r), -0.4 * r, T(-2.76 * r), 0, T(-2.76 * r)); c.bezierCurveTo(0.4 * r, T(-2.76 * r), 0.7 * r, T(-2.62 * r), 0.74 * r, T(-2.3 * r)); c.bezierCurveTo(0.84 * r, T(-1.65 * r), B + 0.13 * r, T(-1.05 * r), B + 0.1 * r, -0.5 * r); c.closePath(); };
  g(); c.fillStyle = "#f5f0e4"; c.fill(); c.save(); g(); c.clip();
  if (r > 5) {   // gerilmiş tülbendin dik kırmaları
    for (let i = -7; i <= 7; i++) { const q = i / 7.4; c.strokeStyle = i % 2 ? "rgba(150,130,96,.34)" : "rgba(150,130,96,.18)"; c.lineWidth = Math.max(0.5, r * (ince ? 0.018 : 0.03)); if (!ince && i % 3) continue; c.beginPath(); c.moveTo(q * (B + 0.12 * r), -0.4 * r); c.bezierCurveTo(q * (B + 0.1 * r), T(-1.1 * r), q * 0.84 * r, T(-1.6 * r), q * 0.72 * r, T(-2.4 * r)); c.quadraticCurveTo(q * 0.6 * r, T(-2.68 * r), q * 0.3 * r, T(-2.76 * r)); c.stroke(); }
  }
  if (ince) { hacim(c, -B - 0.15 * r, B + 0.15 * r, T(-3 * r), 0, 0.3, 0.4); const q = c.createLinearGradient(0, -1.35 * r, 0, -0.8 * r); q.addColorStop(0, "rgba(110,88,56,0)"); q.addColorStop(1, "rgba(110,88,56,.34)"); c.fillStyle = q; c.fillRect(-1.5 * r, -1.35 * r, 3 * r, r); }
  else { c.fillStyle = "rgba(110,88,56,.14)"; c.fillRect(0.3 * r, T(-3 * r), r, 3 * r); }
  // altın tel: soldan sağa yükselir, gövdenin yuvarlağını izler
  if (!o.arka) { const tel = (d = 0) => { c.beginPath(); c.moveTo(-B - 0.3 * r, T((-0.98 + d) * r)); c.quadraticCurveTo(-0.02 * r, T((-1.42 + d) * r), 1.0 * r, T((-2.42 + d) * r)); };
    if (ince) { tel(0.05); c.strokeStyle = "rgba(90,66,30,.28)"; c.lineWidth = r * 0.27; c.stroke(); }
    tel(); c.strokeStyle = "#a87c24"; c.lineWidth = r * 0.25; c.stroke(); const q = c.createLinearGradient(-B, 0, B, 0); q.addColorStop(0, "#c99a3a"); q.addColorStop(0.35, "#f1d58a"); q.addColorStop(0.7, "#cf9f3e"); q.addColorStop(1, "#96701f"); c.strokeStyle = q; c.lineWidth = r * 0.2; c.stroke();
    if (ince) { c.strokeStyle = "rgba(120,82,20,.6)"; c.lineWidth = r * 0.014; for (const d of [-0.055, 0.055]) { tel(d); c.stroke(); } for (let i = 0; i < 11; i++) { const u = 0.06 + i * 0.085, a = 1 - u, X = a * a * (-B - 0.3 * r) + 2 * a * u * -0.02 * r + u * u * r, Yy = a * a * -0.98 + 2 * a * u * -1.42 + u * u * -2.42; c.save(); c.translate(X, T(Yy * r)); c.rotate(Math.PI / 4 - 0.5); c.fillStyle = i % 2 ? "#a3292f" : "#7a5514"; c.fillRect(-0.028 * r, -0.028 * r, 0.056 * r, 0.056 * r); c.restore(); } } }
  c.restore(); g(); c.strokeStyle = "#a3957a"; c.lineWidth = lw * 0.85; c.stroke();
  dolama(c, B, r, 0.42 * r, 3, "#f3ecdd"); c.restore();
}

// Mücevveze ve selîmî (2.71): divanın öteki kavukları. Mücevveze dik ve silindir gibidir, tepesinden kadife ucu görünür; selîmî yukarı doğru genişler, tülbendi çapraz sarılır.
// o.cap: tepedeki kadifenin rengi
function dikKavuk(c, x, y, r, o, S) {
  const en = o.en || 1, B = agiz(r, o), ince = r > 13, lw = Math.max(0.8, r * 0.04), a0 = B + 0.08 * r, a1 = S.ust * r, H = -S.boy * r, cap = o.cap || "#a8323c";
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, en, o.ry || r * 1.14);
  // tepedeki kadife uç, dilimli
  c.fillStyle = cap; c.beginPath(); c.moveTo(-a1 * S.uc, H + 0.2 * r); c.bezierCurveTo(-a1 * S.uc, H - 0.24 * r, -a1 * 0.2, H - 0.34 * r, 0, H - 0.36 * r); c.bezierCurveTo(a1 * 0.2, H - 0.34 * r, a1 * S.uc, H - 0.24 * r, a1 * S.uc, H + 0.2 * r); c.closePath(); c.fill(); c.strokeStyle = koyu(cap, 0.6); c.lineWidth = lw * 0.8; c.stroke();
  if (ince) { c.lineWidth = r * 0.02; c.strokeStyle = koyu(cap, 0.7); for (const q of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(q * a1 * S.uc * 1.5, H + 0.1 * r); c.quadraticCurveTo(q * a1 * 0.7, H - 0.2 * r, 0, H - 0.35 * r); c.stroke(); } }
  const g = () => { c.beginPath(); c.moveTo(-a0, -0.5 * r); c.bezierCurveTo(-a0 - S.bel * r, -1.1 * r, -a1 - 0.02 * r, H * 0.72, -a1, H + 0.3 * r); c.bezierCurveTo(-a1, H + 0.06 * r, -a1 * 0.72, H, -a1 * 0.4, H - 0.01 * r); c.quadraticCurveTo(0, H + 0.05 * r, a1 * 0.4, H - 0.01 * r); c.bezierCurveTo(a1 * 0.72, H, a1, H + 0.06 * r, a1, H + 0.3 * r); c.bezierCurveTo(a1 + 0.02 * r, H * 0.72, a0 + S.bel * r, -1.1 * r, a0, -0.5 * r); c.closePath(); };
  g(); c.fillStyle = "#f6f1e6"; c.fill(); c.save(); g(); c.clip();
  if (r > 5) for (let i = 0; i < S.kat; i++) { const q = (i + 0.5) / S.kat, Y = -0.62 * r + (H + 0.62 * r) * q, e = S.capraz * (i % 2 ? 1 : -1) * r; if (!ince && i % 2) continue; const yol = (v = 0) => { c.beginPath(); c.moveTo(-1.5 * r, Y + e + v); c.quadraticCurveTo(0, Y - 0.16 * r + v, 1.5 * r, Y - e + v); }; if (ince) { yol(-0.03 * r); c.strokeStyle = "rgba(118,96,66,.12)"; c.lineWidth = r * 0.12; c.stroke(); yol(0.04 * r); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = r * 0.05; c.stroke(); } yol(); c.strokeStyle = "rgba(150,130,96,.6)"; c.lineWidth = Math.max(0.6, r * 0.026); c.stroke(); }
  if (ince) { hacim(c, -a1 - 0.3 * r, a1 + 0.3 * r, H - r, 0, 0.32, 0.4); const q = c.createLinearGradient(0, -1.3 * r, 0, -0.74 * r); q.addColorStop(0, "rgba(110,88,56,0)"); q.addColorStop(1, "rgba(110,88,56,.32)"); c.fillStyle = q; c.fillRect(-1.6 * r, -1.3 * r, 3.2 * r, r); } else { c.fillStyle = "rgba(110,88,56,.14)"; c.fillRect(0.3 * r, H, 1.2 * r, -H); }
  c.restore(); g(); c.strokeStyle = "#a3957a"; c.lineWidth = lw * 0.85; c.stroke(); dolama(c, B, r, 0.4 * r, 3, "#f3ecdd"); c.restore();
}
export const mucevveze = (c, x, y, r, o = {}) => dikKavuk(c, x, y, r, o, { ust: 0.93, boy: 2.42, bel: 0.02, uc: 0.46, kat: 4, capraz: 0.05 });
export const selimi = (c, x, y, r, o = {}) => dikKavuk(c, x, y, r, o, { ust: 1.2, boy: 2.3, bel: 0.0, uc: 0.34, kat: 6, capraz: 0.3 });

// Yeniçeri börkü. borkArka: tepeden arkaya dönüp enseden omuza inen yatırma (baştan ve gövdeden önce çizilir)
export function borkArka(c, x, y, r, o = {}) {
  const d = o.don ? Math.sign(o.don) : o.dir || 1; c.save(); c.translate(x, y); c.scale(d, 1); c.lineJoin = "round";
  const yol = () => { c.beginPath(); c.moveTo(0.5 * r, -2.2 * r); c.bezierCurveTo(-0.5 * r, -2.62 * r, -1.36 * r, -2.2 * r, -1.44 * r, -1.2 * r); c.bezierCurveTo(-1.5 * r, -0.4 * r, -1.42 * r, 0.5 * r, -1.36 * r, 1.12 * r); c.quadraticCurveTo(-0.9 * r, 1.3 * r, -0.4 * r, 1.16 * r); c.lineTo(0.5 * r, 0); c.closePath(); };
  yol(); const g = c.createLinearGradient(-1.5 * r, 0, -0.5 * r, 0); g.addColorStop(0, "#d3c7ab"); g.addColorStop(0.4, "#e9dfc8"); g.addColorStop(1, "#a8997a"); c.fillStyle = g; c.fill(); c.strokeStyle = "#8f8264"; c.lineWidth = Math.max(0.7, r * 0.036); c.stroke();
  if (r > 13) { c.save(); yol(); c.clip(); c.strokeStyle = "rgba(110,92,58,.3)"; c.lineWidth = r * 0.022; for (const k of [-1.24, -1.08]) { c.beginPath(); c.moveTo((k + 0.25) * r, -2.1 * r); c.bezierCurveTo((k - 0.04) * r, -1.4 * r, k * r, -0.4 * r, (k + 0.03) * r, 1.2 * r); c.stroke(); } c.strokeStyle = "#c9a24a"; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(-1.4 * r, 1.0 * r); c.quadraticCurveTo(-0.9 * r, 1.17 * r, -0.4 * r, 1.03 * r); c.stroke(); c.restore(); }
  c.restore();
}
export function bork(c, x, y, r, o = {}) {
  const en = o.en || 1, B = agiz(r, o), ince = r > 13, d = o.don ? Math.sign(o.don) : o.dir || 1, lw = Math.max(0.8, r * 0.04), kay = Math.abs(Math.sin(o.don || 0));
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; if (o.don == null) alinGolge(c, B, r, en, o.ry || r * 1.14); c.scale(d, 1); egikTak(c, Math.abs(o.don || 0));
  const g = () => { c.beginPath(); alin(c, B, r); c.quadraticCurveTo(B + 0.1 * r, -0.2 * r, B + 0.1 * r, -0.34 * r); c.bezierCurveTo(B + 0.1 * r, -1.0 * r, B - 0.02 * r, -1.6 * r, 0.86 * r, -2.12 * r); c.bezierCurveTo(0.74 * r, -2.42 * r, 0.2 * r, -2.54 * r, -0.36 * r, -2.46 * r); c.bezierCurveTo(-0.82 * r, -2.4 * r, -1.02 * r, -2.2 * r, -1.02 * r, -1.9 * r); c.bezierCurveTo(-1.0 * r, -1.4 * r, -B - 0.1 * r, -0.9 * r, -B - 0.1 * r, -0.34 * r); c.quadraticCurveTo(-B - 0.1 * r, -0.2 * r, -B, -0.17 * r); c.closePath(); };
  g(); c.fillStyle = "#f3ecdb"; c.fill(); c.save(); g(); c.clip();
  if (ince) {
    hacim(c, -B - 0.15 * r, B + 0.15 * r, -2.7 * r, 0, 0.26, 0.42);
    c.strokeStyle = "rgba(128,108,72,.22)"; c.lineWidth = r * 0.02; for (const [a, b, e] of [[-0.62, -0.7, -0.8], [0.5, 0.56, 0.5], [0.78, 0.76, 0.66]]) { c.beginPath(); c.moveTo(a * r, -0.7 * r); c.quadraticCurveTo(b * r, -1.6 * r, e * r, -2.4 * r); c.stroke(); }   // keçenin hafif buruşuğu
    for (const [k, a] of [[0.24, 0.1], [0.12, 0.14]]) { c.strokeStyle = `rgba(118,96,60,${a})`; c.lineWidth = r * k; c.beginPath(); c.moveTo(-1.06 * r, -2.0 * r); c.bezierCurveTo(-0.6 * r, -2.24 * r, 0.3 * r, -2.34 * r, 0.9 * r, -2.06 * r); c.stroke(); }   // arkaya dönüş
  } else { c.fillStyle = "rgba(0,0,0,.07)"; c.fillRect(0.36 * r, -2.5 * r, r, 2.4 * r); }
  // sırmalı alınlık
  const al = (q, e = 0) => { c.beginPath(); c.moveTo(-B - 0.12 * r, (-0.24 - q) * r + e); c.bezierCurveTo(-B * 0.72, (-0.48 - q) * r + e, -B * 0.38, (-0.58 - q) * r + e, 0, (-0.58 - q) * r + e); c.bezierCurveTo(B * 0.38, (-0.58 - q) * r + e, B * 0.72, (-0.48 - q) * r + e, B + 0.12 * r, (-0.24 - q) * r + e); };
  al(0.14); c.strokeStyle = "#8f6a1e"; c.lineWidth = r * 0.36; c.stroke(); { const q = c.createLinearGradient(-B, 0, B, 0); q.addColorStop(0, "#b98a2e"); q.addColorStop(0.32, "#efd084"); q.addColorStop(0.68, "#c9983a"); q.addColorStop(1, "#8c6820"); c.strokeStyle = q; } c.lineWidth = r * 0.3; c.stroke();
  if (ince) { c.strokeStyle = "rgba(110,72,16,.7)"; c.lineWidth = r * 0.018; for (const q of [0.045, 0.235]) { al(q); c.stroke(); } for (let i = -5; i <= 5; i++) { const u = i / 5.4, X = u * B, Yy = (-0.72 + 0.31 * Math.pow(Math.abs(u), 2.4)) * r; E(c, i % 2 ? "#8a2028" : "#6e4a12", X, Yy, r * 0.04 * (1 - Math.abs(u) * 0.3), r * 0.05); E(c, "#f7e3aa", X, Yy, r * 0.016, r * 0.02); } }
  // kaşıklık: alnın ortasında pirinç kılıf
  if (kay) { c.translate(kay * 1.04 * r, 0); c.scale(1 - kay * 0.2, 1); }
  { const k = (w, y0, y1, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(-w * r, y0 * r); c.lineTo(w * r, y0 * r); c.lineTo(w * 0.72 * r, y1 * r); c.quadraticCurveTo(0, (y1 - 0.09) * r, -w * 0.72 * r, y1 * r); c.closePath(); c.fill(); }; k(0.13, -0.58, -1.62, "#8f6a1e"); k(0.095, -0.62, -1.58, "#e0b85c"); if (ince) { c.fillStyle = "rgba(255,246,210,.65)"; c.fillRect(-0.06 * r, -1.5 * r, 0.035 * r, 0.86 * r); c.fillStyle = "#8f6a1e"; for (const q of [-0.8, -1.08, -1.36]) c.fillRect(-0.12 * r, q * r, 0.24 * r, 0.035 * r); E(c, "#a3292f", 0, -0.98 * r, 0.045 * r, 0.06 * r); } }
  if (o.plume) { c.fillStyle = o.plume === true ? "#fbf7ee" : o.plume; c.beginPath(); c.moveTo(-0.06 * r, -1.6 * r); c.bezierCurveTo(-0.34 * r, -2.2 * r, -0.16 * r, -2.7 * r, 0.1 * r, -2.95 * r); c.bezierCurveTo(0.26 * r, -2.6 * r, 0.24 * r, -2.1 * r, 0.06 * r, -1.6 * r); c.closePath(); c.fill(); }
  c.restore(); g(); c.strokeStyle = "#9c8d6e"; c.lineWidth = lw * 0.85; c.stroke(); c.restore();
}

// Bostancı baratası: uzun kırmızı çuha; tepesi yana devrilip omuza doğru sarkar
export function barataArka(c, x, y, r, o = {}) {
  const col = o.cap || "#a8282a"; c.save(); c.translate(x, y); if (o.don > 0) c.scale(-1, 1); c.lineJoin = "round"; c.beginPath(); c.moveTo(-0.2 * r, -1.95 * r); c.bezierCurveTo(0.7 * r, -2.3 * r, 1.5 * r, -1.9 * r, 1.52 * r, -1.0 * r); c.bezierCurveTo(1.54 * r, -0.4 * r, 1.44 * r, 0.1 * r, 1.34 * r, 0.42 * r); c.quadraticCurveTo(1.16 * r, 0.54 * r, 0.98 * r, 0.4 * r); c.bezierCurveTo(1.04 * r, -0.2 * r, 1.0 * r, -0.8 * r, 0.6 * r, -1.2 * r); c.closePath();
  const g = c.createLinearGradient(0.6 * r, 0, 1.55 * r, 0); g.addColorStop(0, koyu(col, 0.62)); g.addColorStop(0.55, koyu(col, 0.96)); g.addColorStop(1, koyu(col, 0.72)); c.fillStyle = g; c.fill(); c.strokeStyle = koyu(col, 0.5); c.lineWidth = Math.max(0.7, r * 0.036); c.stroke(); c.restore();
}
export function barata(c, x, y, r, o = {}) {
  const en = o.en || 1, B = agiz(r, o), ince = r > 13, col = o.cap || "#a8282a"; c.save(); c.translate(x, y); if (o.don > 0) c.scale(-1, 1); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don > 0 ? -o.don : o.don); if (o.don == null) alinGolge(c, B, r, en, o.ry || r * 1.14);
  const g = () => { c.beginPath(); alin(c, B, r); c.quadraticCurveTo(B + 0.09 * r, -0.2 * r, B + 0.09 * r, -0.36 * r); c.bezierCurveTo(B + 0.08 * r, -1.0 * r, 0.98 * r, -1.5 * r, 0.9 * r, -1.86 * r); c.bezierCurveTo(0.6 * r, -2.24 * r, -0.2 * r, -2.26 * r, -0.56 * r, -1.94 * r); c.bezierCurveTo(-0.8 * r, -1.7 * r, -B - 0.08 * r, -1.0 * r, -B - 0.09 * r, -0.36 * r); c.quadraticCurveTo(-B - 0.09 * r, -0.2 * r, -B, -0.17 * r); c.closePath(); };
  g(); c.fillStyle = col; c.fill(); c.save(); g(); c.clip(); if (ince) { hacim(c, -B - 0.1 * r, B + 0.1 * r, -2.4 * r, 0, 0.4, 0.22); c.strokeStyle = koyu(col, 0.62); c.lineWidth = r * 0.03; for (const [a, b, e, f] of [[-0.3, -0.24, 0.2, -2.1], [0.2, 0.4, 0.62, -2.05], [0.62, 0.8, 0.86, -1.8]]) { c.beginPath(); c.moveTo(a * r, -0.95 * r); c.quadraticCurveTo(b * r, -1.6 * r, e * r, f * r); c.stroke(); } }
  c.beginPath(); alin(c, B, r); c.lineTo(B + 0.2 * r, -0.36 * r); c.bezierCurveTo(B * 0.8, -0.66 * r, B * 0.4, -0.8 * r, 0, -0.8 * r); c.bezierCurveTo(-B * 0.4, -0.8 * r, -B * 0.8, -0.66 * r, -B - 0.2 * r, -0.36 * r); c.closePath(); c.fillStyle = koyu(col, 0.78); c.fill(); if (ince) { c.strokeStyle = "rgba(232,194,122,.8)"; c.lineWidth = r * 0.03; c.stroke(); }
  c.restore(); g(); c.strokeStyle = koyu(col, 0.5); c.lineWidth = Math.max(0.8, r * 0.036); c.stroke(); c.restore();
}

// Keçe külah: dilimli tepe, alnında dolama tülbent (dol: false ise yalnız kıvrık kenar). egik: tepenin devrildiği yan
export function kulah(c, x, y, r, o = {}) {
  const en = o.en || 1, B = agiz(r, o), ince = r > 13, col = o.cap || "#8a6a40", h = o.h || 1, e = (o.egik ?? 0) * r, T = v => -0.55 * r + (v + 0.55 * r) * h;
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, en, o.ry || r * 1.14);
  const g = () => { c.beginPath(); alin(c, B, r); c.quadraticCurveTo(B + 0.07 * r, -0.22 * r, B + 0.06 * r, -0.4 * r); c.bezierCurveTo(B + 0.04 * r, T(-1.2 * r), 0.62 * r + e * 0.6, T(-1.84 * r), 0.1 * r + e, T(-2.0 * r)); c.quadraticCurveTo(e, T(-2.05 * r), -0.12 * r + e, T(-2.0 * r)); c.bezierCurveTo(-0.6 * r + e * 0.6, T(-1.84 * r), -B - 0.04 * r, T(-1.2 * r), -B - 0.06 * r, -0.4 * r); c.quadraticCurveTo(-B - 0.07 * r, -0.22 * r, -B, -0.17 * r); c.closePath(); };
  g(); c.fillStyle = col; c.fill(); c.save(); g(); c.clip();
  if (r > 5) { c.strokeStyle = koyu(col, 0.7); c.lineWidth = Math.max(0.6, r * 0.028); for (const k of [-0.62, -0.2, 0.2, 0.62]) { c.beginPath(); c.moveTo(k * B, -0.5 * r); c.bezierCurveTo(k * B * 1.02, T(-1.2 * r), k * 0.6 * r + e * 0.6, T(-1.7 * r), e, T(-2.02 * r)); c.stroke(); if (ince) { c.save(); c.translate(-0.025 * r, 0); c.strokeStyle = "rgba(255,255,255,.16)"; c.stroke(); c.restore(); } } }
  if (ince) hacim(c, -B - 0.1 * r, B + 0.1 * r, -2.4 * r * h, 0, 0.34, 0.24); else { c.fillStyle = "rgba(0,0,0,.1)"; c.fillRect(0.34 * r, -2.4 * r * h, r, 2.4 * r * h); }
  c.restore(); g(); c.strokeStyle = koyu(col, 0.56); c.lineWidth = Math.max(0.8, r * 0.036); c.stroke();
  if (o.dol !== false) dolama(c, B, r, 0.34 * r, 3, o.dolRenk || "#efe7d6"); c.restore();
}

// Keçe başlık: alçak, yumuşak tepe; kenarı dışa kıvrılmış
export function keceli(c, x, y, r, o = {}) {
  const B = agiz(r, o), ince = r > 13, col = (o.cap && o.cap[0] === "#" ? o.cap : null) || "#8a6a40", e = (o.egik ?? 0.1) * r; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, o.en || 1, o.ry || r * 1.14);
  const g = () => { c.beginPath(); alin(c, B, r); c.bezierCurveTo(B + 0.06 * r, -0.9 * r, 0.7 * r + e * 0.5, -1.56 * r, 0.1 * r + e, -1.62 * r); c.bezierCurveTo(-0.5 * r + e, -1.68 * r, -B - 0.02 * r, -1.16 * r, -B, -0.17 * r); c.closePath(); };
  g(); c.fillStyle = col; c.fill(); c.save(); g(); c.clip(); if (ince) { hacim(c, -B - 0.1 * r, B + 0.1 * r, -1.9 * r, 0, 0.32, 0.2); for (const [a, b, w, k] of [[-0.5, -0.12, 0.05, 0.16], [0.16, 0.34, 0.04, 0.13], [0.62, 0.5, 0.05, 0.12]]) { c.strokeStyle = `rgba(20,10,4,${k})`; c.lineWidth = w * r; c.beginPath(); c.moveTo(a * r, -0.78 * r); c.quadraticCurveTo((a + b) * 0.5 * r - 0.06 * r, -1.2 * r, b * r + e, -1.5 * r); c.stroke(); } }
  c.restore(); g(); c.strokeStyle = koyu(col, 0.56); c.lineWidth = Math.max(0.8, r * 0.036); c.stroke(); dolama(c, B, r, 0.24 * r, 1, koyu(col, 1.13), koyu(col, 0.58)); c.restore();
}

// Dolama: renkli takkenin çevresine sarılmış çizgili bez, ucu kıvrıma sokulu
export function dolamali(c, x, y, r, o = {}) {
  const B = agiz(r, o), ince = r > 13, col = (o.cap && o.cap[0] === "#" ? o.cap : null) || "#8a3a2a"; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, o.en || 1, o.ry || r * 1.14);
  const g = () => { c.beginPath(); c.moveTo(-0.84 * r, -0.72 * r); c.bezierCurveTo(-0.84 * r, -1.28 * r, -0.44 * r, -1.58 * r, 0, -1.58 * r); c.bezierCurveTo(0.44 * r, -1.58 * r, 0.84 * r, -1.28 * r, 0.84 * r, -0.72 * r); c.closePath(); };
  g(); c.fillStyle = col; c.fill(); if (ince) { c.save(); g(); c.clip(); hacim(c, -0.9 * r, 0.9 * r, -1.8 * r, -0.5 * r, 0.34, 0.22); c.strokeStyle = koyu(col, 0.7); c.lineWidth = r * 0.024; for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(k * r, -0.7 * r); c.quadraticCurveTo(k * 0.9 * r, -1.3 * r, 0, -1.57 * r); c.stroke(); } c.restore(); } g(); c.strokeStyle = koyu(col, 0.54); c.lineWidth = Math.max(0.8, r * 0.036); c.stroke();
  const bez = o.dolRenk || "#eadfc6", uc = () => { c.beginPath(); c.moveTo(-0.5 * r, -0.96 * r); c.bezierCurveTo(-0.62 * r, -1.2 * r, -0.86 * r, -1.36 * r, -1.04 * r, -1.34 * r); c.bezierCurveTo(-1.06 * r, -1.12 * r, -0.98 * r, -0.92 * r, -0.84 * r, -0.78 * r); c.closePath(); };
  uc(); c.fillStyle = koyu(bez, 0.93); c.fill(); c.strokeStyle = "#a3957a"; c.lineWidth = Math.max(0.7, r * 0.034); c.stroke(); dolama(c, B, r, 0.46 * r, 3, bez); c.restore();
}

// Kalpak: çuha tepe, kabarık kürk kenar
export function kalpak(c, x, y, r, o = {}) {
  const B = agiz(r, o), ince = r > 13, col = (o.cap && o.cap[0] === "#" ? o.cap : null) || "#3a2a20", T = "#8a2f2c"; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, o.en || 1, o.ry || r * 1.14);
  const g = () => { c.beginPath(); c.moveTo(-0.9 * r, -0.95 * r); c.bezierCurveTo(-0.84 * r, -1.5 * r, -0.4 * r, -1.78 * r, 0.06 * r, -1.76 * r); c.bezierCurveTo(0.52 * r, -1.74 * r, 0.88 * r, -1.46 * r, 0.9 * r, -0.95 * r); c.closePath(); };
  g(); c.fillStyle = T; c.fill(); if (ince) { c.save(); g(); c.clip(); hacim(c, -r, r, -1.9 * r, -0.6 * r, 0.36, 0.2); c.restore(); } g(); c.strokeStyle = koyu(T, 0.5); c.lineWidth = Math.max(0.8, r * 0.036); c.stroke();
  // kürk: kenarı tüylü
  const dis = B + 0.14 * r, N = ince ? 46 : 18, kur = () => { c.beginPath(); alin(c, B, r); const U = []; for (let i = 0; i <= N; i++) { const a = i / N * Math.PI, q = (i % 2 ? 1.035 : 0.975) + (ince ? 0.02 * Math.sin(i * 2.7) : 0); U.push([Math.cos(a) * dis * q, -0.46 * r - Math.pow(Math.sin(a), 0.62) * 0.74 * r * q]); } for (const [a, b] of U) c.lineTo(a, b); c.closePath(); };
  kur(); c.fillStyle = col; c.fill(); c.strokeStyle = koyu(col, 0.55); c.lineWidth = Math.max(0.7, r * 0.03); c.stroke();
  if (ince) { c.save(); kur(); c.clip(); hacim(c, -dis, dis, -1.4 * r, 0, 0.3, 0.16); for (let i = 0; i < 64; i++) { const u = (i * 0.618) % 1, v = (i * 0.381) % 1, X = (u * 2 - 1) * B, Y = (-0.62 - v * 0.56 + 0.34 * Math.pow(Math.abs(u * 2 - 1), 2.4)) * r; c.strokeStyle = i % 3 ? "rgba(255,236,208,.13)" : "rgba(0,0,0,.22)"; c.lineWidth = r * 0.028; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + (u - 0.5) * 0.1 * r, Y + 0.05 * r, X + (u - 0.5) * 0.16 * r, Y + 0.13 * r); c.stroke(); } c.restore(); }
  c.restore();
}

// Mevlevî sikkesi: uzun, bal rengi dövme keçe; şeyhinkine destar sarılı (o.destar)
export function sikke(c, x, y, r, o = {}) {
  const B = agiz(r, o), ince = r > 13, col = (o.cap && o.cap[0] === "#" ? o.cap : null) || "#b28c56"; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, o.en || 1, o.ry || r * 1.14);
  const g = () => { c.beginPath(); alin(c, B, r); c.bezierCurveTo(B + 0.02 * r, -0.9 * r, 0.84 * r, -1.9 * r, 0.77 * r, -2.34 * r); c.bezierCurveTo(0.72 * r, -2.62 * r, 0.36 * r, -2.7 * r, 0, -2.7 * r); c.bezierCurveTo(-0.36 * r, -2.7 * r, -0.72 * r, -2.62 * r, -0.77 * r, -2.34 * r); c.bezierCurveTo(-0.84 * r, -1.9 * r, -B - 0.02 * r, -0.9 * r, -B, -0.17 * r); c.closePath(); };
  g(); c.fillStyle = col; c.fill(); c.save(); g(); c.clip(); if (ince) { hacim(c, -B, B, -2.8 * r, 0, 0.36, 0.26); const q = c.createLinearGradient(0, -2.72 * r, 0, -2.2 * r); q.addColorStop(0, "rgba(255,244,214,.3)"); q.addColorStop(1, "rgba(255,244,214,0)"); c.fillStyle = q; c.fillRect(-B, -2.8 * r, B * 2, r); c.strokeStyle = "rgba(70,40,14,.2)"; c.lineWidth = r * 0.03; c.beginPath(); c.moveTo(-0.78 * r, -2.28 * r); c.quadraticCurveTo(0, -2.14 * r, 0.78 * r, -2.28 * r); c.stroke(); } else { c.fillStyle = "rgba(60,34,14,.16)"; c.fillRect(0.3 * r, -2.8 * r, r, 2.8 * r); }
  c.restore(); g(); c.strokeStyle = koyu(col, 0.56); c.lineWidth = Math.max(0.8, r * 0.036); c.stroke(); if (o.destar) dolama(c, B, r, 0.72 * r, 4, o.destar); c.restore();
}

// İşlemeli takke: başı saran kubbe, kenarında nakışlı şerit
export function takke(c, x, y, r, o = {}) {
  const en = o.en || 1, B = agiz(r, o), ince = r > 13, col = (o.cap && o.cap[0] === "#" ? o.cap : null) || "#7a5a3a"; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, en, o.ry || r * 1.14);
  const g = () => { c.beginPath(); alin(c, B, r); c.quadraticCurveTo(B + 0.05 * r, -0.2 * r, B + 0.05 * r, -0.34 * r); c.bezierCurveTo(B + 0.04 * r, -1.0 * r, B * 0.62, -1.42 * r, 0, -1.44 * r); c.bezierCurveTo(-B * 0.62, -1.42 * r, -B - 0.04 * r, -1.0 * r, -B - 0.05 * r, -0.34 * r); c.quadraticCurveTo(-B - 0.05 * r, -0.2 * r, -B, -0.17 * r); c.closePath(); };
  g(); c.fillStyle = col; c.fill(); c.save(); g(); c.clip();
  if (r > 5) { c.strokeStyle = koyu(col, 0.74); c.lineWidth = Math.max(0.6, r * 0.024); for (const k of [-0.72, -0.36, 0, 0.36, 0.72]) { c.beginPath(); c.moveTo(k * B, -0.6 * r); c.quadraticCurveTo(k * B * 0.94, -1.16 * r, 0, -1.43 * r); c.stroke(); } }
  if (ince) hacim(c, -B - 0.08 * r, B + 0.08 * r, -1.6 * r, 0, 0.34, 0.22);
  const ser = q => { c.beginPath(); c.moveTo(-B - 0.1 * r, (-0.22 - q) * r); c.bezierCurveTo(-B * 0.74, (-0.47 - q) * r, -B * 0.38, (-0.58 - q) * r, 0, (-0.58 - q) * r); c.bezierCurveTo(B * 0.38, (-0.58 - q) * r, B * 0.74, (-0.47 - q) * r, B + 0.1 * r, (-0.22 - q) * r); };
  ser(0.09); c.strokeStyle = koyu(col, 0.7); c.lineWidth = r * 0.22; c.stroke();
  if (r > 5) for (let i = -6; i <= 6; i++) { const u = i / 6.4, X = u * B, Yy = (-0.67 + 0.33 * Math.pow(Math.abs(u), 2.4)) * r; E(c, "#e3c27a", X, Yy, r * 0.034, r * 0.034); if (ince && i < 6) { const u2 = (i + 0.5) / 6.4; E(c, "rgba(227,194,122,.6)", u2 * B, (-0.67 + 0.33 * Math.pow(Math.abs(u2), 2.4)) * r, r * 0.016, r * 0.03); } }
  c.restore(); g(); c.strokeStyle = koyu(col, 0.54); c.lineWidth = Math.max(0.8, r * 0.036); c.stroke(); c.restore();
}

// Miğfer (çiçak): dilimli çelik kubbe, altın kakma halka, siper, burunluk ve kulaklıklar
export function migfer(c, x, y, r, o = {}) {
  const en = o.en || 1, B = agiz(r, o), ince = r > 13; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, en, o.ry || r * 1.14);
  // kulaklık ve enselik: örme zırh, yüzün iki yanından boyna iner
  const kay = Math.sin(o.don || 0), yn = kay > 0 ? -1 : 1, ic = 0.88 - Math.abs(kay) * 0.34;   // dönünce yakın kulaklık yanağı örter, uzaktaki başın ardında kalır
  for (const k of Math.abs(kay) > 0.12 ? [yn] : [-1, 1]) { const p = () => { c.beginPath(); c.moveTo(k * (B + 0.12 * r), -0.4 * r); c.bezierCurveTo(k * (B + 0.24 * r), 0, k * (B + 0.2 * r), 0.5 * r, k * (B + 0.1 * r), 0.86 * r); c.quadraticCurveTo(k * B * (ic + 0.06), 0.7 * r, k * B * ic, 0.34 * r); c.lineTo(k * B * (ic + 0.06), -0.3 * r); c.closePath(); }; p(); c.fillStyle = "#838a93"; c.fill(); if (ince) { c.save(); p(); c.clip(); c.strokeStyle = "rgba(230,236,242,.5)"; c.lineWidth = r * 0.018; for (let j = 0; j < 12; j++) for (let i = 0; i < (kay ? 6 : 4); i++) { c.beginPath(); c.arc(k * (B * (ic - 0.02) + i * 0.12 * r + (j % 2) * 0.06 * r), -0.4 * r + j * 0.11 * r, 0.05 * r, 0, Math.PI); c.stroke(); } c.restore(); } p(); c.strokeStyle = "#4e555d"; c.lineWidth = Math.max(0.7, r * 0.03); c.stroke(); }
  const g = () => { c.beginPath(); alin(c, B, r); c.quadraticCurveTo(B + 0.14 * r, -0.2 * r, B + 0.13 * r, -0.4 * r); c.bezierCurveTo(B + 0.1 * r, -1.1 * r, 0.5 * r, -1.72 * r, 0.05 * r, -2.12 * r); c.lineTo(-0.05 * r, -2.12 * r); c.bezierCurveTo(-0.5 * r, -1.72 * r, -B - 0.1 * r, -1.1 * r, -B - 0.13 * r, -0.4 * r); c.quadraticCurveTo(-B - 0.14 * r, -0.2 * r, -B, -0.17 * r); c.closePath(); };
  g(); { const q = c.createLinearGradient(-B, 0, B, 0); q.addColorStop(0, "#8b939d"); q.addColorStop(0.28, "#e8edf2"); q.addColorStop(0.55, "#b4bcc6"); q.addColorStop(1, "#666e79"); c.fillStyle = q; } c.fill(); c.save(); g(); c.clip();
  if (r > 5) { c.lineWidth = Math.max(0.6, r * 0.024); for (const k of [-0.75, -0.45, -0.15, 0.15, 0.45, 0.75]) { c.strokeStyle = "rgba(60,68,78,.5)"; c.beginPath(); c.moveTo(k * B, -0.7 * r); c.bezierCurveTo(k * B * 1.02, -1.2 * r, k * 0.42 * r, -1.7 * r, 0, -2.1 * r); c.stroke(); } }
  const ser = q => { c.beginPath(); c.moveTo(-B - 0.2 * r, (-0.26 - q) * r); c.bezierCurveTo(-B * 0.72, (-0.48 - q) * r, -B * 0.38, (-0.58 - q) * r, 0, (-0.58 - q) * r); c.bezierCurveTo(B * 0.38, (-0.58 - q) * r, B * 0.72, (-0.48 - q) * r, B + 0.2 * r, (-0.26 - q) * r); }; ser(0.12); c.strokeStyle = "#8f6a1e"; c.lineWidth = r * 0.3; c.stroke(); c.strokeStyle = "#dcb458"; c.lineWidth = r * 0.24; c.stroke();
  if (ince) { c.strokeStyle = "rgba(110,72,16,.75)"; c.lineWidth = r * 0.024; for (let i = -5; i <= 5; i++) { const u = i / 5.6, X = u * B, Yy = (-0.7 + 0.31 * Math.pow(Math.abs(u), 2.4)) * r; c.beginPath(); c.moveTo(X - 0.06 * r, Yy + 0.03 * r); c.quadraticCurveTo(X, Yy - 0.09 * r, X + 0.06 * r, Yy + 0.03 * r); c.stroke(); } }
  c.restore(); g(); c.strokeStyle = "#4e555d"; c.lineWidth = Math.max(0.8, r * 0.036); c.stroke();
  c.fillStyle = "#d2a244"; c.strokeStyle = "#8f6a1e"; c.lineWidth = Math.max(0.6, r * 0.024); c.beginPath(); c.moveTo(-0.07 * r, -2.06 * r); c.lineTo(-0.045 * r, -2.4 * r); c.lineTo(0, -2.62 * r); c.lineTo(0.045 * r, -2.4 * r); c.lineTo(0.07 * r, -2.06 * r); c.closePath(); c.fill(); c.stroke();
  if (!o.arka) { c.translate(kay * 1.06 * r, 0); c.fillStyle = "#aab2bc"; c.strokeStyle = "#4e555d"; c.beginPath(); c.moveTo(-0.04 * r, -0.98 * r); c.lineTo(0.04 * r, -0.98 * r); c.lineTo(0.034 * r, -0.12 * r); c.quadraticCurveTo(0.12 * r, 0.02 * r, 0, 0.12 * r); c.quadraticCurveTo(-0.12 * r, 0.02 * r, -0.034 * r, -0.12 * r); c.closePath(); c.fill(); c.stroke(); if (ince) E(c, "#dcb458", 0, -0.98 * r, 0.06 * r, 0.06 * r); }
  c.restore();
}

// İran elçisinin tacı: sarığın ortasından yükselen ince kırmızı çubuk (on iki dilim)
export function tac(c, x, y, r, o = {}) {
  c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; const col = o.cap || "#b3262c"; c.beginPath(); c.moveTo(-0.3 * r, -1.55 * r); c.quadraticCurveTo(-0.14 * r, -1.9 * r, -0.1 * r, -2.75 * r); c.quadraticCurveTo(0, -2.88 * r, 0.1 * r, -2.75 * r); c.quadraticCurveTo(0.14 * r, -1.9 * r, 0.3 * r, -1.55 * r); c.closePath(); const g = c.createLinearGradient(-0.2 * r, 0, 0.2 * r, 0); g.addColorStop(0, koyu(col, 1.2)); g.addColorStop(0.5, col); g.addColorStop(1, koyu(col, 0.6)); c.fillStyle = g; c.fill(); c.strokeStyle = koyu(col, 0.5); c.lineWidth = Math.max(0.7, r * 0.03); c.stroke();
  if (r > 13) { c.lineWidth = r * 0.016; for (const k of [-0.05, 0.02]) { c.beginPath(); c.moveTo(k * 2.4 * r, -1.6 * r); c.quadraticCurveTo(k * 1.4 * r, -2.0 * r, k * r, -2.74 * r); c.stroke(); } } c.restore();
  drawSarik(c, x, y, r, { cap: false, w: 1.06, h: 1.02, sar: 1, ...(o.sr || null), en: o.en, ry: o.ry, t: o.t, don: o.don });
}

// Frenk başlığı: kara kadife, dar siper, taşlı şerit ve beyaz tüy
export function frenk(c, x, y, r, o = {}) {
  const en = o.en || 1, B = agiz(r, o), ince = r > 13, col = o.cap && o.cap[0] === "#" ? o.cap : "#221e26"; c.save(); c.translate(x, y); c.lineJoin = c.lineCap = "round"; egikTak(c, o.don); if (!o.arka && o.don == null) alinGolge(c, B, r, en, o.ry || r * 1.14);
  if (o.tuy !== false) { c.beginPath(); c.moveTo(0.6 * r, -0.95 * r); c.bezierCurveTo(1.1 * r, -1.7 * r, 0.7 * r, -2.3 * r, -0.1 * r, -2.3 * r); c.bezierCurveTo(0.1 * r, -2.1 * r, 0.2 * r, -1.96 * r, 0.16 * r, -1.8 * r); c.bezierCurveTo(0.4 * r, -1.7 * r, 0.44 * r, -1.3 * r, 0.42 * r, -0.95 * r); c.closePath(); c.fillStyle = o.tuyRenk || "#f1ece0"; c.fill(); c.strokeStyle = "rgba(120,108,84,.6)"; c.lineWidth = Math.max(0.6, r * 0.026); c.stroke(); }
  const g = () => { c.beginPath(); c.moveTo(-B - 0.02 * r, -0.62 * r); c.bezierCurveTo(-1.16 * r, -1.2 * r, -0.92 * r, -1.76 * r, -0.4 * r, -1.84 * r); c.quadraticCurveTo(0, -1.9 * r, 0.42 * r, -1.8 * r); c.bezierCurveTo(0.96 * r, -1.68 * r, 1.12 * r, -1.2 * r, B + 0.02 * r, -0.62 * r); c.quadraticCurveTo(0, -1.02 * r, -B - 0.02 * r, -0.62 * r); c.closePath(); };
  g(); c.fillStyle = col; c.fill(); if (ince) { c.save(); g(); c.clip(); hacim(c, -1.2 * r, 1.2 * r, -2 * r, 0, 0.4, 0.2); c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = r * 0.05; for (const k of [-0.6, -0.2, 0.25]) { c.beginPath(); c.moveTo(k * 1.2 * r, -0.8 * r); c.quadraticCurveTo(k * 1.5 * r, -1.4 * r, k * 0.8 * r, -1.8 * r); c.stroke(); } c.restore(); } g(); c.strokeStyle = "#0e0c12"; c.lineWidth = Math.max(0.8, r * 0.036); c.stroke();
  // siper alnı izler, şerit taşlı
  c.beginPath(); alin(c, B, r); c.quadraticCurveTo(B + 0.34 * r, -0.2 * r, B + 0.3 * r, -0.34 * r); c.bezierCurveTo(B * 0.9, -0.72 * r, B * 0.4, -0.84 * r, 0, -0.84 * r); c.bezierCurveTo(-B * 0.4, -0.84 * r, -B * 0.9, -0.72 * r, -B - 0.3 * r, -0.34 * r); c.quadraticCurveTo(-B - 0.34 * r, -0.2 * r, -B, -0.17 * r); c.closePath(); c.fillStyle = koyu(col, 1.25); c.fill(); c.stroke();
  c.strokeStyle = "#c9a24a"; c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(-B - 0.02 * r, -0.66 * r); c.quadraticCurveTo(0, -1.08 * r, B + 0.02 * r, -0.66 * r); c.stroke(); if (r > 5) for (const k of [-0.6, -0.2, 0.2, 0.6]) E(c, k < 0 ? "#b0222e" : "#f1ece0", k * B, (-0.88 + 0.5 * k * k * 0.5) * r, r * 0.05, r * 0.05);
  c.restore();
}
// kolalı fırfır yaka: boynun çevresinde kıvrım kıvrım; başın altında kalır
export function firfir(c, x, y, r, o = {}) {
  const n = 15, a = 1.18 * r, b = 0.4 * r; c.save(); c.translate(x, y); c.lineJoin = "round"; c.fillStyle = "rgba(0,0,0,.22)"; c.beginPath(); c.ellipse(0, 0.1 * r, a * 1.02, b * 1.02, 0, 0, TAU); c.fill();
  c.beginPath(); for (let i = 0; i <= n * 2; i++) { const q = i / (n * 2) * TAU, R = i % 2 ? 0.9 : 1.05; c[i ? "lineTo" : "moveTo"](Math.cos(q) * a * R, Math.sin(q) * b * R); } c.closePath(); c.fillStyle = "#f4f0e6"; c.fill(); c.strokeStyle = "#b3aa95"; c.lineWidth = Math.max(0.7, r * 0.03); c.stroke();
  c.lineWidth = Math.max(0.5, r * 0.02); for (let i = 0; i < n * 2; i++) { const q = i / (n * 2) * TAU, R = i % 2 ? 0.9 : 1.05; c.strokeStyle = i % 2 ? "rgba(130,120,98,.6)" : "rgba(130,120,98,.28)"; c.beginPath(); c.moveTo(Math.cos(q) * a * 0.4, Math.sin(q) * b * 0.4); c.lineTo(Math.cos(q) * a * R, Math.sin(q) * b * R); c.stroke(); }
  c.restore();
}

const CIZ = { kallavi, mucevveze, selimi, bork, barata, kulah, takke, migfer, tac, frenk, keceli, dolama: dolamali, kalpak, sikke };
// başın ardında kalan parça (börkün yatırması, baratanın ucu): başı çizmeden önce çağrılır
export function baslikArkasi(c, hat, x, y, r, o = {}) { if (hat === "bork") borkArka(c, x, y, r, o); else if (hat === "barata") barataArka(c, x, y, r, o); }
export const VEZIR = { kallavi: 1, mucevveze: 1, selimi: 1 };   // vezirlerin giydiği kavuklar
export function baslikCiz(c, hat, x, y, r, o = {}) { const f = CIZ[hat]; if (!f) return false; f(c, x, y, r, o); return true; }
// Börk tek çağrıda (atlılar, taşlar): yatırması ve kendisi. o.arka: arkadan, ortada omuza inen yatırma
export function drawBork(c, x, y, r, o = {}) {
  if (!o.arka) { borkArka(c, x, y, r, o); bork(c, x, y, r, o); return; }
  const ln = "#9c8d6e", by = -r * 0.6; c.save(); c.translate(x, y); c.lineJoin = "round"; c.fillStyle = "#f3ecdb"; c.strokeStyle = ln; c.lineWidth = Math.max(0.8, r * 0.04);
  c.beginPath(); c.moveTo(-r * 1.04, by + r * 0.15); c.lineTo(-r * 0.86, by - 1.6 * r); c.quadraticCurveTo(0, by - 2.05 * r, r * 0.86, by - 1.6 * r); c.lineTo(r * 1.04, by + r * 0.15); c.quadraticCurveTo(0, by + r * 0.3, -r * 1.04, by + r * 0.15); c.fill(); c.stroke();
  c.fillStyle = "#d3a748"; c.beginPath(); c.moveTo(-r * 1.02, by + r * 0.12); c.quadraticCurveTo(0, by + r * 0.26, r * 1.02, by + r * 0.12); c.lineTo(r * 0.99, by - r * 0.16); c.quadraticCurveTo(0, by - 0.02 * r, -r * 0.99, by - r * 0.16); c.closePath(); c.fill();
  const g = c.createLinearGradient(-r * 0.8, 0, r * 0.8, 0); g.addColorStop(0, "#d9ceb4"); g.addColorStop(0.35, "#efe6d2"); g.addColorStop(1, "#c4b897"); c.fillStyle = g; c.beginPath(); c.moveTo(-r * 0.74, by - 1.66 * r); c.quadraticCurveTo(0, by - 2.08 * r, r * 0.74, by - 1.66 * r); c.lineTo(r * 0.8, by + 1.85 * r); c.quadraticCurveTo(0, by + 2.1 * r, -r * 0.8, by + 1.85 * r); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = "rgba(120,100,70,.35)"; c.beginPath(); for (const k of [-0.32, 0.3]) { c.moveTo(k * r * 0.9, by - 1.6 * r); c.lineTo(k * r * 1.15, by + 1.8 * r); } c.stroke(); c.restore();
}
