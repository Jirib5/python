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
// sarığa sokulan şey (kalem, çiçek sapı): dibi bir dolamanın altında kalır. kat: dolamanın kenarı [x0, y0, kx, ky, x1, y1]
function sokulu(c, r, lw, kat, ciz) {
  const [x0, y0, kx, ky, x1, y1] = kat, kenar = (q = 0) => { c.beginPath(); c.moveTo(x0, y0 + q); c.quadraticCurveTo(kx, ky + q, x1, y1 + q); };
  c.save(); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(kx, ky, x1, y1); c.lineTo(x1 + r, y1 - 4 * r); c.lineTo(x0 - r, y0 - 4 * r); c.closePath(); c.clip(); ciz(); c.restore();
  c.lineCap = "round"; if (r > 13) for (const [q, k, a, f] of [[-0.03, 0.07, 0.12, "118,96,66"], [0.055, 0.08, 0.6, "255,255,255"]]) { kenar(q * r); c.strokeStyle = `rgba(${f},${a})`; c.lineWidth = r * k; c.stroke(); }
  kenar(0); c.strokeStyle = "#b5a585"; c.lineWidth = lw * 0.62; c.stroke();
}
export function kalem(c, r, Y, w, lw) {   // kamış kalem: ucu yukarıda, dibi dolamanın altında
  const x0 = 0.56 * r * w, y0 = Y(-0.6 * r), x1 = 1.22 * r * w, y1 = Y(-1.68 * r), a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
  sokulu(c, r, lw, [0.4 * r * w, Y(-0.8 * r), 0.78 * r * w, Y(-0.86 * r), 1.12 * r * w, Y(-0.72 * r)], () => {
    c.translate(x0, y0); c.rotate(a); c.lineCap = "butt";
    c.fillStyle = "rgba(70,50,26,.22)"; c.fillRect(0, 0.05 * r, L * 0.86, 0.045 * r);   // sarığa düşen gölgesi
    const g = c.createLinearGradient(0, -0.055 * r, 0, 0.055 * r); g.addColorStop(0, "#d9a45a"); g.addColorStop(0.5, "#b9803a"); g.addColorStop(1, "#7a4c1e");
    c.fillStyle = g; c.strokeStyle = "#5e3a16"; c.lineWidth = lw * 0.55; c.beginPath(); c.moveTo(0, -0.05 * r); c.lineTo(L * 0.86, -0.05 * r); c.lineTo(L, 0.018 * r); c.lineTo(L * 0.9, 0.05 * r); c.lineTo(0, 0.05 * r); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#1c1410"; c.beginPath(); c.moveTo(L * 0.93, -0.018 * r); c.lineTo(L, 0.018 * r); c.lineTo(L * 0.94, 0.033 * r); c.fill();
    c.strokeStyle = "#7a4c1e"; c.lineWidth = lw * 0.7; for (const k of [0.46, 0.72]) { c.beginPath(); c.moveTo(L * k, -0.05 * r); c.lineTo(L * k, 0.05 * r); c.stroke(); }
  });
}
export function karanfil(c, r, Y, w, lw, t) {   // kırmızı karanfil: dişli taç yapraklar kat kat, yeşil çanak; sapı dolamanın altına girer
  sokulu(c, r, lw, [0.34 * r * w, Y(-0.66 * r), 0.74 * r * w, Y(-0.72 * r), 1.14 * r * w, Y(-0.58 * r)], () => {
    c.translate(0.84 * r * w, Y(-1.0 * r)); c.rotate(0.5 + Math.sin(t * 1.3) * 0.02); c.lineJoin = "round";
    cizgi(c, "#35602d", r * 0.062, 0, 0.62 * r, -0.03 * r, 0.3 * r, 0, 0.08 * r); if (r > 13) cizgi(c, "#6a9a58", r * 0.018, -0.012 * r, 0.6 * r, -0.04 * r, 0.3 * r, -0.012 * r, 0.1 * r);
    c.fillStyle = "#4a7c3e"; c.beginPath(); c.moveTo(-0.01 * r, 0.34 * r); c.quadraticCurveTo(0.16 * r, 0.3 * r, 0.27 * r, 0.1 * r); c.quadraticCurveTo(0.1 * r, 0.16 * r, -0.01 * r, 0.34 * r); c.fill();
    const dis = (R, n, a0, renk, ck) => { c.beginPath(); c.moveTo(-0.08 * r * R / 0.44, -0.02 * r); for (let i = 0; i <= n; i++) { const a = -Math.PI * (1 - a0 - (1 - 2 * a0) * i / n), q = R * r * (1 + Math.sin(i * 2.7) * 0.05); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); if (i < n) { const b = -Math.PI * (1 - a0 - (1 - 2 * a0) * (i + 0.5) / n); c.lineTo(Math.cos(b) * q * 0.84, Math.sin(b) * q * 0.84); } } c.lineTo(0.08 * r * R / 0.44, -0.02 * r); c.closePath(); c.fillStyle = renk; c.fill(); if (ck) { c.strokeStyle = ck; c.lineWidth = lw * 0.55; c.stroke(); } };
    dis(0.44, 9, 0.06, "#b81f33", "#7d1220"); dis(0.35, 7, 0.12, "#d2344a", r > 13 ? "rgba(125,18,32,.55)" : null); dis(0.23, 5, 0.2, "#e8606f", r > 13 ? "rgba(150,24,42,.5)" : null);
    c.fillStyle = "#4a7c3e"; c.beginPath(); c.moveTo(-0.1 * r, -0.05 * r); c.quadraticCurveTo(0, 0.0, 0.1 * r, -0.05 * r); c.quadraticCurveTo(0.09 * r, 0.1 * r, 0.03 * r, 0.16 * r); c.lineTo(-0.03 * r, 0.16 * r); c.quadraticCurveTo(-0.09 * r, 0.1 * r, -0.1 * r, -0.05 * r); c.fill(); if (r > 13) { c.strokeStyle = "#35602d"; c.lineWidth = lw * 0.5; c.stroke(); }
  });
}
// Sorguç: alında altın yuvada taş, üstünde tüy. (0, py): taşın yeri
export function sorguc(c, r, py, o, lw, detay, t) {
  const s = t ? Math.sin(t * 1.4) * 0.05 * r : 0, tas = o.tas || "#c0392b", y0 = py;
  c.lineJoin = "round"; c.lineCap = "round";
  if (o.buyuk) { inci(c, r, y0, lw, detay, o.don || 0); c.save(); c.translate(0, y0); c.scale(1.2, 1.2); c.translate(0, -y0); }   // mücevherli sorguç: iri taş, uzun tüy, iki yana inci dizisi
  if (o.tuy === "ince") {   // balıkçıl teli: ince teller bir demet hâlinde yükselir, uçları dışa kıvrılır
    const tel = (i, n, on) => { const q = i / (n - 1) * 2 - 1, L = (1.72 - Math.abs(q) * 0.42 + Math.sin(i * 5.1) * 0.08) * r, a = q * 0.42, x2 = Math.sin(a) * L * 1.12 + s * (1 + Math.abs(q)), y2 = y0 - Math.cos(a) * L; c.beginPath(); c.moveTo(q * 0.05 * r, y0); c.bezierCurveTo(q * 0.1 * r, y0 - L * 0.55, Math.sin(a) * L * 0.72, y0 - L * 1.02, x2 + q * 0.16 * r, y2 + 0.05 * r * Math.abs(q)); c.strokeStyle = on; c.stroke(); };
    if (detay && r > 13) { c.lineWidth = r * 0.034; for (let i = 0; i < 15; i++) tel(i, 15, i % 2 ? "rgba(214,222,230,.9)" : "rgba(188,180,164,.75)"); c.lineWidth = r * 0.03; for (let i = 0; i < 12; i++) tel(i, 12, i % 3 ? "#fdfaf2" : "#e6eef6"); }
    else { c.lineWidth = r * 0.07; for (let i = 0; i < 7; i++) tel(i, 7, i % 2 ? "#e6eef4" : "#fbf7ee"); }
  } else if (o.tuy === "gumus") {   // iki ince gümüş tüy üst üste: ikisi de aynı yana yatar, biri uzun biri kısa
    for (const [L, e, ka, f1, f2] of [[1.42, 0.62, 0.11, "#9aa1b2", "#6d7488"], [1.92, 0.4, 0.13, "#d8dde6", "#868da0"]]) { const x2 = e * r + s, y2 = y0 - L * r;
      c.beginPath(); c.moveTo(-0.05 * r, y0); c.bezierCurveTo((-ka - 0.1) * r, y0 - L * 0.42 * r, (-ka + 0.02) * r + s * 0.5, y0 - L * 0.82 * r, x2, y2); c.bezierCurveTo((ka + 0.12) * r + s * 0.5, y0 - L * 0.74 * r, (ka + 0.06) * r, y0 - L * 0.34 * r, 0.06 * r, y0); c.closePath(); c.fillStyle = f1; c.fill(); c.strokeStyle = f2; c.lineWidth = lw * 0.6; c.stroke();
      if (detay && r > 13) { c.save(); c.clip(); c.lineWidth = Math.max(0.5, r * 0.014); c.beginPath(); c.moveTo(0, y0); c.bezierCurveTo(-0.02 * r, y0 - L * 0.42 * r, 0.03 * r + s * 0.5, y0 - L * 0.78 * r, x2, y2); c.stroke(); for (let i = 1; i < 14; i++) { const q = i / 14, X = q * q * q * x2, Yq = y0 - L * r * q; c.beginPath(); c.moveTo(X, Yq); c.lineTo(X - 0.2 * r, Yq - 0.16 * r); c.moveTo(X, Yq); c.lineTo(X + 0.2 * r, Yq - 0.16 * r); c.stroke(); } c.restore(); } }
  } else {   // tek dolgun balıkçıl tüyü: ak ya da kara; ortasında sapı, iki yana ince telleri
    const kara = o.tuy === "kara", pc = kara ? "#1d1a22" : typeof o.plume === "string" ? o.plume : "#fbf7ee", e = kara ? 0.34 : 0.26, L = kara ? 1.72 : 1.95, b = kara ? 0.46 : 0.4;
    const yol = () => { c.beginPath(); c.moveTo(-0.07 * r, y0); c.bezierCurveTo(-b * r, y0 - 0.86 * r, -0.12 * r + s, y0 - 1.5 * r, e * r + s, y0 - L * r); c.bezierCurveTo((e + 0.14) * r + s, y0 - 1.34 * r, 0.3 * r, y0 - 0.6 * r, 0.07 * r, y0); c.closePath(); };
    yol(); c.fillStyle = pc; c.fill(); c.strokeStyle = kara ? "#4a4656" : "#bfb094"; c.lineWidth = lw * 0.65; c.stroke();
    if (detay) { c.save(); yol(); c.clip(); c.strokeStyle = kara ? "rgba(128,126,160,.5)" : "rgba(170,154,122,.42)"; c.lineWidth = Math.max(0.5, r * 0.016); const n = r > 13 ? 15 : 6;
      for (let i = 1; i < n; i++) { const q = i / n, X = (-0.02 - 0.16 * q * (1 - q) * 2 + (e - 0.02) * q * q) * r + s * q, Yq = y0 - L * r * q * 0.96; c.beginPath(); c.moveTo(X, Yq); c.quadraticCurveTo(X - 0.16 * r, Yq - 0.06 * r, X - 0.32 * r, Yq - 0.24 * r); c.moveTo(X, Yq); c.quadraticCurveTo(X + 0.16 * r, Yq - 0.06 * r, X + 0.34 * r, Yq - 0.24 * r); c.stroke(); }
      if (r > 13) { const g = c.createLinearGradient(-0.3 * r, 0, 0.36 * r, 0); g.addColorStop(0, kara ? "rgba(150,148,190,.28)" : "rgba(255,255,255,.5)"); g.addColorStop(0.5, "rgba(0,0,0,0)"); g.addColorStop(1, kara ? "rgba(0,0,0,.4)" : "rgba(130,110,76,.3)"); c.fillStyle = g; c.fillRect(-r, y0 - L * r, 2 * r, L * r); } c.restore();
      c.strokeStyle = kara ? "#6a667e" : "#c2b496"; c.lineWidth = lw * 0.6; c.beginPath(); c.moveTo(0, y0 - 0.05 * r); c.quadraticCurveTo(-0.12 * r, y0 - 1.0 * r, (e - 0.03) * r + s, y0 - (L - 0.12) * r); c.stroke(); }
  }
  E(c, "#b8862a", 0.01 * r, y0 + 0.05 * r, 0.25 * r, 0.25 * r); E(c, "#e8c27a", 0, y0 + 0.03 * r, 0.2 * r, 0.2 * r); E(c, tas, 0, y0 + 0.03 * r, 0.105 * r, 0.105 * r);
  if (detay) { for (let i = 0; i < 6; i++) { const a = i * TAU / 6; E(c, "#fbf3dc", Math.cos(a) * 0.155 * r, y0 + 0.03 * r + Math.sin(a) * 0.155 * r, 0.025 * r, 0.025 * r); } E(c, "rgba(255,255,255,.75)", -0.035 * r, y0 - 0.01 * r, 0.03 * r, 0.022 * r, -0.5); }
  if (o.buyuk) { c.restore(); E(c, "#b8862a", 0, y0 - 0.3 * r, 0.15 * r, 0.17 * r); E(c, "#f0d590", 0, y0 - 0.31 * r, 0.115 * r, 0.135 * r); E(c, tas, 0, y0 - 0.31 * r, 0.07 * r, 0.09 * r); E(c, "#e8c27a", 0, y0 + 0.36 * r, 0.05 * r, 0.05 * r); E(c, "#fbf7ee", 0, y0 + 0.46 * r, 0.07 * r, 0.095 * r); if (detay) E(c, "rgba(255,255,255,.9)", -0.02 * r, y0 + 0.43 * r, 0.02 * r, 0.03 * r); }
}
function inci(c, r, y0, lw, detay, don) {   // taştan sarığın iki yanına sarkan inci dizisi
  for (const k of [-1, 1]) { const x2 = don ? (Math.sin(k * 0.92 + don) - Math.sin(don)) * 1.22 * r : k * 0.98 * r, y2 = y0 + 0.1 * r, P = q => { const u = 1 - q; return [2 * u * q * x2 * 0.51 + q * q * x2, u * u * y0 + 2 * u * q * (y0 + 0.62 * r) + q * q * y2]; };
    if (detay) for (let i = 1; i <= 9; i++) { const [x, y] = P(i / 9); E(c, "#cbbf9f", x, y + 0.012 * r, 0.058 * r, 0.058 * r); E(c, "#fdfaf0", x, y, 0.05 * r, 0.05 * r); }
    else { c.strokeStyle = "#f4ecd6"; c.lineWidth = Math.max(0.8, r * 0.08); c.beginPath(); c.moveTo(0, y0); c.quadraticCurveTo(x2 * 0.51, y0 + 0.62 * r, x2, y2); c.stroke(); }
    E(c, "#d8b25a", x2, y2, 0.075 * r, 0.075 * r); }
}
