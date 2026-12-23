// Şehzadelerin sarık süsleri (sarik.js çağırır). Birim: r = yüzün yarıçapı; Y(v) sarığın yüksekliğine göre ölçeklenmiş y.
//   serit  sargıların arasından geçen renkli iplik     uc     omza inen sarık ucu (taylasan)
//   kalem  sarığa sokulu kamış kalem                    cicek  sarığa takılan karanfil
//   tuy    sorguç tüyü: ak balıkçıl | ince (püskül) | kara balıkçıl | gumus (çift tüy) · tas: sorgucun taşı
const TAU = Math.PI * 2;
const E = (c, renk, x, y, a, b, q = 0) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), q, 0, TAU); c.fill(); };
const cizgi = (c, renk, k, ...n) => { c.strokeStyle = renk; c.lineWidth = k; c.beginPath(); c.moveTo(n[0], n[1]); n.length === 6 ? c.quadraticCurveTo(n[2], n[3], n[4], n[5]) : c.lineTo(n[2], n[3]); c.stroke(); };

export function sarikUcu(c, r, Y, w, o, ln, lw, t) {   // omza inen uç: sarıktan önce çizilir, kulağın gerisinden iner
  const q = Math.sin(t * 1.1) * 0.04 * r, x0 = -0.98 * r * w;
  c.beginPath(); c.moveTo(x0, Y(-0.62 * r)); c.bezierCurveTo(x0 - 0.42 * r, Y(-0.3 * r), x0 - 0.3 * r, 0.55 * r, x0 - 0.36 * r + q, 1.5 * r);
  c.lineTo(x0 - 0.02 * r + q, 1.58 * r); c.bezierCurveTo(x0 + 0.04 * r, 0.8 * r, x0 - 0.02 * r, 0.25 * r, x0 + 0.12 * r, Y(-0.2 * r)); c.closePath();
  c.fillStyle = o.color || "#ece5d6"; c.fill(); c.strokeStyle = ln; c.lineWidth = lw * 0.8; c.stroke();
  if (o.serit) { cizgi(c, o.serit, r * 0.05, x0 - 0.33 * r + q, 1.36 * r, x0 - 0.18 * r + q, 1.42 * r, x0 - 0.03 * r + q, 1.43 * r); cizgi(c, o.serit, r * 0.03, x0 - 0.32 * r + q, 1.25 * r, x0 - 0.17 * r + q, 1.31 * r, x0 - 0.03 * r + q, 1.32 * r); }
}
export function sarikSerit(c, r, Y, w, o, lw) {   // gövdenin içine kırpılmış hâlde çağrılır
  c.strokeStyle = o.serit; c.lineWidth = Math.max(0.8, lw * 0.9);
  for (let i = 0; i < 5; i++) { const y = -0.7 * r - i * 0.27 * r, e = (i % 2 ? 1 : -1) * 0.18 * r; c.beginPath(); c.moveTo(-1.45 * r * w, Y(y - e)); c.quadraticCurveTo(0, Y(y + 0.32 * r), 1.45 * r * w, Y(y + e)); c.stroke(); }
}
export function kalem(c, r, Y, w, lw) {   // kamış kalem: sargının arasına sokulu, ucu yukarıda
  const x0 = 0.66 * r * w, y0 = Y(-0.72 * r), x1 = 1.3 * r * w, y1 = Y(-1.62 * r), a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  c.save(); c.translate(x0, y0); c.rotate(a); c.lineCap = "butt";
  c.fillStyle = "#b9803a"; c.strokeStyle = "#6a4218"; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(0, -0.055 * r); c.lineTo(L * 0.86, -0.055 * r); c.lineTo(L, 0.02 * r); c.lineTo(L * 0.9, 0.055 * r); c.lineTo(0, 0.055 * r); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#1c1410"; c.beginPath(); c.moveTo(L * 0.93, -0.02 * r); c.lineTo(L, 0.02 * r); c.lineTo(L * 0.94, 0.035 * r); c.fill(); c.strokeStyle = "rgba(255,232,180,.6)"; c.lineWidth = lw * 0.5; c.beginPath(); c.moveTo(L * 0.1, -0.022 * r); c.lineTo(L * 0.82, -0.022 * r); c.stroke();
  c.strokeStyle = "#8a5a24"; c.lineWidth = lw * 0.8; for (const k of [0.34, 0.68]) { c.beginPath(); c.moveTo(L * k, -0.055 * r); c.lineTo(L * k, 0.055 * r); c.stroke(); }
  c.restore();
  c.strokeStyle = "#f4efe4"; c.lineWidth = r * 0.13; c.lineCap = "round"; c.beginPath(); c.moveTo(0.52 * r * w, Y(-0.9 * r)); c.quadraticCurveTo(0.74 * r * w, Y(-0.78 * r), 0.98 * r * w, Y(-0.82 * r)); c.stroke();   // kalemi tutan sargı
  c.strokeStyle = "#c8baa0"; c.lineWidth = lw * 0.7; c.beginPath(); c.moveTo(0.52 * r * w, Y(-0.96 * r)); c.quadraticCurveTo(0.74 * r * w, Y(-0.85 * r), 0.98 * r * w, Y(-0.89 * r)); c.stroke();
}
export function karanfil(c, r, Y, w, lw, t) {   // kırmızı karanfil: dişli taç yapraklar, yeşil çanak ve sap
  const x = 0.86 * r * w, y = Y(-0.92 * r);
  c.save(); c.translate(x, y); c.rotate(0.62 + Math.sin(t * 1.3) * 0.02); c.lineJoin = "round";
  cizgi(c, "#3d6a34", r * 0.07, 0, 0.5 * r, -0.03 * r, 0.25 * r, 0, 0); cizgi(c, "#4a7c3e", r * 0.045, -0.01 * r, 0.3 * r, 0.16 * r, 0.22 * r, 0.24 * r, 0.06 * r);
  c.beginPath(); c.moveTo(-0.09 * r, 0); const n = 7; for (let i = 0; i <= n; i++) { const a = -Math.PI * (0.93 - 0.86 * i / n), R = 0.44 * r; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); if (i < n) { const b = -Math.PI * (0.93 - 0.86 * (i + 0.5) / n); c.lineTo(Math.cos(b) * R * 0.8, Math.sin(b) * R * 0.8); } } c.lineTo(0.09 * r, 0); c.closePath();
  c.fillStyle = "#c9273a"; c.fill(); c.strokeStyle = "#8a1420"; c.lineWidth = lw * 0.7; c.stroke();
  c.fillStyle = "#e8566a"; c.beginPath(); c.moveTo(-0.05 * r, -0.02 * r); for (let i = 0; i <= 4; i++) { const a = -Math.PI * (0.82 - 0.64 * i / 4), R = 0.28 * r; c.lineTo(Math.cos(a) * R, Math.sin(a) * R); if (i < 4) { const b = -Math.PI * (0.82 - 0.64 * (i + 0.5) / 4); c.lineTo(Math.cos(b) * R * 0.76, Math.sin(b) * R * 0.76); } } c.lineTo(0.05 * r, -0.02 * r); c.fill();
  c.fillStyle = "#4a7c3e"; c.beginPath(); c.moveTo(-0.1 * r, -0.03 * r); c.lineTo(0.1 * r, -0.03 * r); c.lineTo(0.05 * r, 0.16 * r); c.lineTo(-0.05 * r, 0.16 * r); c.closePath(); c.fill(); c.restore();
}
// Sorguç: alında altın yuvada taş, üstünde tüy. (0, py): taşın yeri
export function sorguc(c, r, py, o, lw, detay, t) {
  const s = t ? Math.sin(t * 1.4) * 0.05 * r : 0, tas = o.tas || "#c0392b", y0 = py;
  c.lineJoin = "round"; c.lineCap = "round";
  if (o.buyuk) { inci(c, r, y0, lw, detay); c.save(); c.translate(0, y0); c.scale(1.2, 1.2); c.translate(0, -y0); }   // mücevherli sorguç: iri taş, uzun tüy, iki yana inci dizisi
  if (o.tuy === "ince") {   // ince teller: yelpaze gibi açılır
    for (let i = -3; i <= 3; i++) { const a = i * 0.17, L = (1.55 - Math.abs(i) * 0.13) * r; c.strokeStyle = i % 2 ? "#e6eef4" : "#fbf7ee"; c.lineWidth = r * 0.075; c.beginPath(); c.moveTo(i * 0.02 * r, y0); c.quadraticCurveTo(Math.sin(a) * L * 0.45, y0 - Math.cos(a) * L * 0.6, Math.sin(a) * L * 1.15 + s * (1 + Math.abs(i) * 0.3), y0 - Math.cos(a) * L); c.stroke(); }
    if (detay) { c.strokeStyle = "rgba(150,140,120,.55)"; c.lineWidth = lw * 0.45; for (let i = -3; i <= 3; i++) { const a = i * 0.17, L = (1.5 - Math.abs(i) * 0.13) * r; c.beginPath(); c.moveTo(i * 0.02 * r, y0); c.quadraticCurveTo(Math.sin(a) * L * 0.45 + r * 0.03, y0 - Math.cos(a) * L * 0.6, Math.sin(a) * L * 1.15 + s * (1 + Math.abs(i) * 0.3), y0 - Math.cos(a) * L); c.stroke(); } }
  } else if (o.tuy === "gumus") {   // iki ince gümüş tüy: biri uzun, biri kısa
    for (const [k, L, x] of [[-1, 1.35, -0.02], [1, 1.95, 0.04]]) { c.beginPath(); c.moveTo(x * r - 0.05 * r, y0); c.bezierCurveTo(k * 0.34 * r - 0.08 * r, y0 - L * 0.45 * r, k * 0.16 * r + s, y0 - L * 0.8 * r, k * 0.42 * r + s, y0 - L * r); c.bezierCurveTo(k * 0.42 * r + s, y0 - L * 0.66 * r, k * 0.36 * r, y0 - L * 0.32 * r, x * r + 0.06 * r, y0); c.closePath(); c.fillStyle = k > 0 ? "#d5dae3" : "#b4bac8"; c.fill(); c.strokeStyle = "#7d8496"; c.lineWidth = lw * 0.7; c.stroke(); }
  } else {   // tek dolgun balıkçıl tüyü: ak ya da kara
    const kara = o.tuy === "kara", pc = kara ? "#1d1a22" : typeof o.plume === "string" ? o.plume : "#fbf7ee", e = kara ? 0.34 : 0.2, L = kara ? 1.7 : 1.95, b = kara ? 0.46 : 0.38;
    c.beginPath(); c.moveTo(-0.08 * r, y0); c.bezierCurveTo(-b * r, y0 - 0.9 * r, -0.1 * r + s, y0 - 1.5 * r, e * r + s, y0 - L * r); c.bezierCurveTo((e + 0.1) * r + s, y0 - 1.3 * r, 0.26 * r, y0 - 0.6 * r, 0.08 * r, y0); c.closePath();
    c.fillStyle = pc; c.fill(); c.strokeStyle = kara ? "#4a4656" : "#c8baa0"; c.lineWidth = lw * 0.7; c.stroke();
    if (detay) { c.beginPath(); c.moveTo(0, y0 - 0.05 * r); c.quadraticCurveTo(-0.08 * r, y0 - 1.0 * r, (e - 0.04) * r + s, y0 - (L - 0.15) * r); c.stroke(); if (kara) { c.strokeStyle = "rgba(120,118,150,.5)"; for (let i = 1; i < 6; i++) { const q = y0 - i * 0.27 * r; c.beginPath(); c.moveTo(-0.02 * r, q); c.lineTo(-0.2 * r + i * 0.02 * r, q - 0.16 * r); c.moveTo(0, q); c.lineTo(0.18 * r, q - 0.18 * r); c.stroke(); } } }
  }
  E(c, "#b8862a", 0.01 * r, y0 + 0.05 * r, 0.25 * r, 0.25 * r); E(c, "#e8c27a", 0, y0 + 0.03 * r, 0.2 * r, 0.2 * r); E(c, tas, 0, y0 + 0.03 * r, 0.105 * r, 0.105 * r);
  if (detay) { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; E(c, "#fbf3dc", Math.cos(a) * 0.155 * r, y0 + 0.03 * r + Math.sin(a) * 0.155 * r, 0.025 * r, 0.025 * r); } E(c, "rgba(255,255,255,.75)", -0.035 * r, y0 - 0.01 * r, 0.03 * r, 0.022 * r, -0.5); }
  if (o.buyuk) { c.restore(); E(c, "#b8862a", 0, y0 - 0.3 * r, 0.15 * r, 0.17 * r); E(c, "#f0d590", 0, y0 - 0.31 * r, 0.115 * r, 0.135 * r); E(c, tas, 0, y0 - 0.31 * r, 0.07 * r, 0.09 * r); E(c, "#e8c27a", 0, y0 + 0.36 * r, 0.05 * r, 0.05 * r); E(c, "#fbf7ee", 0, y0 + 0.46 * r, 0.07 * r, 0.095 * r); if (detay) E(c, "rgba(255,255,255,.9)", -0.02 * r, y0 + 0.43 * r, 0.02 * r, 0.03 * r); }
}
function inci(c, r, y0, lw, detay) {   // taştan sarığın iki yanına sarkan inci dizisi
  for (const k of [-1, 1]) { const x2 = k * 0.98 * r, y2 = y0 + 0.1 * r, P = q => { const u = 1 - q; return [2 * u * q * k * 0.5 * r + q * q * x2, u * u * y0 + 2 * u * q * (y0 + 0.62 * r) + q * q * y2]; };
    if (detay) for (let i = 1; i <= 9; i++) { const [x, y] = P(i / 9); E(c, "#cbbf9f", x, y + 0.012 * r, 0.058 * r, 0.058 * r); E(c, "#fdfaf0", x, y, 0.05 * r, 0.05 * r); }
    else { c.strokeStyle = "#f4ecd6"; c.lineWidth = Math.max(0.8, r * 0.08); c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(k * 0.5 * r, y0 + 0.62 * r, x2, y2); c.stroke(); }
    E(c, "#d8b25a", x2, y2, 0.075 * r, 0.075 * r); }
}
