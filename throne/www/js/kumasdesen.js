// Kaftan kumaşlarının desenleri: 16. yüzyıl Osmanlı kumaşlarında gerçekten görülen motifler.
//   cintemani üç benek · kaplan benek ve kaplan çizgisi · yaprak hançer yaprağı · bulut Çin bulutu · hilal ay benek
//   cizgi, nokta, serit, nar, lale çarşı kaftanlarının desenleri
// motif(): tek motif, ortası (x, y), boyu b. kumasDeseni(): alanı şaşırtmalı sıralarla doldurur (çağıran önceden kırpar).
const TAU = Math.PI * 2;
const onb = {};
const saydam = (renk, a) => onb[renk + a] ||= renk[0] === "#" ? (n => `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`)(parseInt(renk.slice(1), 16)) : `rgba(${(renk.match(/[\d.]+/g) || [232, 194, 122]).slice(0, 3).join(",")},${a})`;
const oval = (c, x, y, a, b, q = 0) => { c.beginPath(); c.ellipse(x, y, a, b, q, 0, TAU); c.fill(); };

export function motif(c, ad, x, y, b, trim = "#e8c27a", i = 0, guc = 1) {
  const R = (a) => saydam(trim, Math.min(1, a * guc));
  c.save(); c.translate(x, y); c.lineCap = "round"; c.lineJoin = "round";
  if (ad === "yaprak") {   // hançer yaprağı: kıvrık, dişli, ortası damarlı
    c.rotate(i % 2 ? 0.55 : -0.55); if (i % 2) c.scale(-1, 1);
    c.fillStyle = R(0.42); c.beginPath(); c.moveTo(0, b * 0.62); c.quadraticCurveTo(b * 0.34, b * 0.34, b * 0.24, b * 0.12); c.lineTo(b * 0.36, b * 0.06); c.lineTo(b * 0.2, -b * 0.12); c.lineTo(b * 0.28, -b * 0.22); c.quadraticCurveTo(b * 0.12, -b * 0.42, -b * 0.16, -b * 0.62);
    c.quadraticCurveTo(-b * 0.1, -b * 0.3, -b * 0.2, -b * 0.14); c.lineTo(-b * 0.1, -b * 0.06); c.lineTo(-b * 0.24, b * 0.1); c.lineTo(-b * 0.12, b * 0.18); c.quadraticCurveTo(-b * 0.16, b * 0.4, 0, b * 0.62); c.fill();
    c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = b * 0.05; c.beginPath(); c.moveTo(0, b * 0.5); c.quadraticCurveTo(b * 0.12, b * 0.02, -b * 0.08, -b * 0.42); c.stroke();
  } else if (ad === "bulut") {   // Çin bulutu: üç kıvrım ve savrulan iki uç
    if (i % 2) c.scale(-1, 1);
    c.strokeStyle = R(0.5); c.lineWidth = b * 0.13; c.beginPath(); c.moveTo(-b * 0.78, b * 0.2); c.bezierCurveTo(-b * 0.5, b * 0.34, -b * 0.42, b * 0.06, -b * 0.26, b * 0.12); c.stroke();
    c.beginPath(); c.arc(-b * 0.12, -b * 0.02, b * 0.19, Math.PI * 0.75, Math.PI * 1.95); c.stroke(); c.beginPath(); c.arc(b * 0.18, -b * 0.08, b * 0.17, Math.PI * 1.05, Math.PI * 2.35); c.stroke();
    c.beginPath(); c.moveTo(b * 0.26, b * 0.08); c.bezierCurveTo(b * 0.42, b * 0.22, b * 0.5, -b * 0.06, b * 0.78, b * 0.06); c.stroke(); c.lineWidth = b * 0.09; c.beginPath(); c.moveTo(-b * 0.26, b * 0.12); c.quadraticCurveTo(0, b * 0.26, b * 0.26, b * 0.08); c.stroke();
  } else if (ad === "kaplan" && i % 2) {   // kaplan çizgisi: birbirini izleyen iki dalga
    c.strokeStyle = R(0.55); for (const [dy, k] of [[-0.14, 0.11], [0.14, 0.11]]) { c.lineWidth = b * k; c.beginPath(); c.moveTo(-b * 0.62, b * (dy + 0.1)); c.bezierCurveTo(-b * 0.3, b * (dy - 0.24), b * 0.24, b * (dy + 0.26), b * 0.62, b * (dy - 0.12)); c.stroke(); }
  } else if (ad === "kaplan") {   // pars beneği: içi hilal bırakan üç yuvarlak
    for (const [dx, dy] of [[0, -0.27], [-0.29, 0.2], [0.29, 0.2]]) { c.fillStyle = R(0.62); oval(c, dx * b, dy * b, b * 0.215, b * 0.215); c.fillStyle = "rgba(0,0,0,.3)"; oval(c, dx * b + b * 0.04, dy * b + b * 0.055, b * 0.115, b * 0.115); }
  } else if (ad === "hilal") {
    c.rotate(i % 2 ? -0.35 : 0.35); c.fillStyle = R(0.6); c.beginPath(); c.arc(0, 0, b * 0.42, Math.PI * 0.2, Math.PI * 1.8); c.arc(b * 0.2, 0, b * 0.33, Math.PI * 1.72, Math.PI * 0.28, true); c.closePath(); c.fill(); oval(c, b * 0.34, 0, b * 0.09, b * 0.09);
  } else if (ad === "nokta") { c.fillStyle = R(0.6); oval(c, 0, 0, b * 0.14, b * 0.14); }
  else if (ad === "nar") {
    c.fillStyle = R(0.55); oval(c, 0, b * 0.08, b * 0.4, b * 0.44); c.beginPath(); c.moveTo(-b * 0.18, -b * 0.3); c.lineTo(-b * 0.22, -b * 0.6); c.lineTo(0, -b * 0.44); c.lineTo(b * 0.22, -b * 0.6); c.lineTo(b * 0.18, -b * 0.3); c.fill(); c.fillStyle = "rgba(0,0,0,.24)"; oval(c, 0, b * 0.1, b * 0.22, b * 0.26);
  } else if (ad === "lale") {
    c.fillStyle = "rgba(214,72,58,.8)"; c.beginPath(); c.moveTo(-b * 0.27, b * 0.02); c.quadraticCurveTo(-b * 0.34, -b * 0.4, -b * 0.16, -b * 0.62); c.lineTo(0, -b * 0.32); c.lineTo(b * 0.16, -b * 0.62); c.quadraticCurveTo(b * 0.34, -b * 0.4, b * 0.27, b * 0.02); c.quadraticCurveTo(0, b * 0.2, -b * 0.27, b * 0.02); c.fill();
    c.strokeStyle = R(0.7); c.lineWidth = b * 0.08; c.beginPath(); c.moveTo(0, b * 0.1); c.lineTo(0, b * 0.6); c.moveTo(0, b * 0.44); c.quadraticCurveTo(b * 0.24, b * 0.36, b * 0.28, b * 0.14); c.stroke();
  } else { c.fillStyle = R(0.35); for (const [dx, dy] of [[0, -0.12], [0.3, 0.15], [-0.3, 0.15]]) oval(c, dx * b, dy * b, b * 0.167, b * 0.167); }   // çintemani
  c.restore();
}
const BOY = { yaprak: 1.5, bulut: 1.25, kaplan: 1.3, hilal: 1.05, nar: 1.25, lale: 1.25, nokta: 0.9 };
// alan [x0, y0, x1, y1] · adim: motiflerin arası · b: çintemaninin boyu · gec(px): çizilmeyecek yer (kaftanın açık önü)
export function kumasDeseni(c, ad, [x0, y0, x1, y1], adim, b, trim, gec) {
  if (ad === "yok") return;   // düz kumaş (samur kürk)
  if (ad === "cizgi" || ad === "serit") {
    const kalin = ad === "serit", u = adim * (kalin ? 0.62 : 0.3); c.fillStyle = saydam(trim, kalin ? 0.4 : 0.42);
    for (let x = x0; x < x1; x += u) if (!gec || !gec(x)) c.fillRect(x, y0, kalin ? u * 0.38 : Math.max(0.8, u * 0.12), y1 - y0); return;
  }
  const k = BOY[ad] || 1, sx = ad === "nokta" ? adim * 0.55 : adim, sy = sx;
  for (let y = y0 + sy * 0.6, r = 0; y < y1 + b; y += sy, r++) for (let x = x0, i = 0; x < x1; x += sx, i++) { const p = x + (r % 2 ? sx / 2 : 0); if (!gec || !gec(p)) motif(c, ad, p, y, b * k, trim, r + i); }
}
// yarım boyda üst kolun çizgileri: omuzdan dirseğe, kolun yönünde (gövdedeki aralıkla aynı)
export function kolSerit(c, ad, [x0, y0, x1, y1], r, adim, trim) {
  const kalin = ad === "serit", u = adim * (kalin ? 0.62 : 0.3), n = Math.floor(r * 0.86 / u); c.save(); c.strokeStyle = saydam(trim, kalin ? 0.4 : 0.42); c.lineWidth = kalin ? u * 0.38 : Math.max(0.8, u * 0.12); c.lineCap = "butt";
  for (let i = -n; i <= n; i++) { const q = i * u; c.beginPath(); c.moveTo(x0 + q, y0 - Math.sqrt(Math.max(0, r * r - q * q)) * 0.86); c.lineTo(x1 + q * 0.92, y1); c.stroke(); }
  c.restore();
}
