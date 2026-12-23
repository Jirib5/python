// Dört şehzadenin yüzünü ve kaftanını birbirinden ayıran çizimler (veri: sehzadeler.js).
// Yarım boy yüz (talker.js) da, ayaktaki ve oturan figür (life.js, flat.js) da bunları kullanır; yuz/yaka verilmeyen kişilerde hiçbiri çalışmaz.
const TAU = Math.PI * 2;
const dk = (hex, k) => { if (hex[0] !== "#") return hex; const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
const oval = (c, renk, x, y, a, b, q = 0) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), q, 0, TAU); c.fill(); };

// Yüzün yarı genişliği: q −1 tepe … 1 çene ucu. c çene köşesi, e elmacık kemiği, u çene ucunun genişliği
export function yuzEn(Y, r, q) {
  const e = Math.sqrt(Math.max(0, 1 - q * q)); if (!Y) return r * e;
  const uc = q > 0.5 ? 1 + (Y.u - 0.36) * 1.5 * ((q - 0.5) / 0.5) ** 2 : 1;
  return r * Y.g * e * uc * (1 + Y.c * Math.exp(-(((q - 0.62) / 0.27) ** 2)) + Y.e * Math.exp(-(((q - 0.14) / 0.26) ** 2)));
}
export function kafa(c, x, y, r, ry, Y) {
  c.beginPath(); const N = 26;
  for (let i = 0; i <= N; i++) { const q = -Math.cos(Math.PI * i / N); i ? c.lineTo(x + yuzEn(Y, r, q), y + q * ry) : c.moveTo(x, y - ry); }
  for (let i = N; i >= 0; i--) { const q = -Math.cos(Math.PI * i / N); c.lineTo(x - yuzEn(Y, r, q), y + q * ry); }
  c.closePath();
}

// Şakaktan inen saç: dalga (Korkud), bukle (Ahmed), kisa (Orhan), duz (Yakub). Sarığın altından çıkar, kulağın önünden iner.
export function zulf(c, x, y, r, L, lw) {
  if (!L.zulf || !L.sac) return; const Y = L.yuz, g = r * (Y ? Y.g : 1), k0 = y - r * 0.32, renk = L.sac;
  c.lineCap = "round"; c.lineJoin = "round";
  for (const k of [-1, 1]) {
    const X = v => x + k * g * v; c.fillStyle = renk; c.strokeStyle = dk(renk, 0.62); c.lineWidth = lw * 0.55; c.beginPath();
    if (L.zulf === "dalga") { c.moveTo(X(1.0), k0); c.bezierCurveTo(X(1.12), y - r * 0.02, X(0.94), y + r * 0.12, X(1.05), y + r * 0.34); c.bezierCurveTo(X(1.1), y + r * 0.48, X(0.98), y + r * 0.56, X(0.9), y + r * 0.5); c.bezierCurveTo(X(0.98), y + r * 0.36, X(0.8), y + r * 0.12, X(0.86), y - r * 0.06); c.lineTo(X(0.8), k0); }
    else if (L.zulf === "bukle") { c.moveTo(X(1.02), k0); c.bezierCurveTo(X(1.14), y - r * 0.14, X(1.0), y - r * 0.02, X(1.07), y + r * 0.08); c.bezierCurveTo(X(1.12), y + r * 0.2, X(0.99), y + r * 0.26, X(0.92), y + r * 0.17); c.bezierCurveTo(X(0.88), y + r * 0.09, X(0.95), y + r * 0.06, X(0.92), y - r * 0.02); c.bezierCurveTo(X(0.86), y - r * 0.1, X(0.84), y - r * 0.16, X(0.76), k0); }
    else if (L.zulf === "duz") { c.moveTo(X(1.02), k0); c.lineTo(X(1.03), y + r * 0.12); c.quadraticCurveTo(X(1.0), y + r * 0.3, X(0.93), y + r * 0.4); c.quadraticCurveTo(X(0.92), y + r * 0.16, X(0.87), y - r * 0.04); c.lineTo(X(0.82), k0); }
    else { c.moveTo(X(1.02), k0); c.lineTo(X(1.02), y + r * 0.14); c.lineTo(X(0.86), y + r * 0.2); c.lineTo(X(0.86), y - r * 0.04); c.lineTo(X(0.8), k0); }
    c.closePath(); c.fill(); c.stroke();
    if (r > 14 && L.zulf !== "kisa") { c.strokeStyle = dk(renk, 1.7); c.lineWidth = lw * 0.4; c.beginPath(); c.moveTo(X(0.94), k0 + r * 0.14); c.quadraticCurveTo(X(0.98), y + r * 0.08, X(L.zulf === "duz" ? 0.96 : 1.0), y + r * 0.3); c.stroke(); }
  }
}
// Kaş: iç ucu kalın, dışa doğru incelir. (x0, y0) iç uç, (x1, y1) dış uç
export function kas(c, renk, x0, y0, x1, y1, w, yay) {
  const mx = (x0 + x1) / 2 + (x1 - x0) * 0.1, my = (y0 + y1) / 2 - yay; c.fillStyle = renk; c.beginPath();
  c.moveTo(x0, y0 - w * 0.5); c.quadraticCurveTo(mx, my - w * 0.62, x1, y1 - w * 0.1); c.quadraticCurveTo(mx, my + w * 0.42, x0, y0 + w * 0.5); c.quadraticCurveTo(x0 - Math.sign(x1 - x0) * w * 0.3, y0, x0, y0 - w * 0.5); c.closePath(); c.fill();
}
// Burun: (x, ey) gözlerin arası, y yüzün ortası
export function burun(c, tur, x, y, ey, r, skin, lw) {
  c.strokeStyle = dk(skin, 0.64); c.lineWidth = lw; c.beginPath();
  if (tur === "kalkik") { c.moveTo(x + r * 0.01, ey + r * 0.14); c.quadraticCurveTo(x + r * 0.05, y + r * 0.16, x + r * 0.11, y + r * 0.22); c.quadraticCurveTo(x + r * 0.09, y + r * 0.31, x - r * 0.05, y + r * 0.29); c.stroke(); oval(c, "rgba(255,255,255,.3)", x + r * 0.035, y + r * 0.2, r * 0.03, r * 0.022); }
  else if (tur === "genis") { c.moveTo(x - r * 0.03, ey + r * 0.02); c.quadraticCurveTo(x + r * 0.05, y + r * 0.1, x + r * 0.13, y + r * 0.24); c.quadraticCurveTo(x + r * 0.15, y + r * 0.35, x + r * 0.03, y + r * 0.35); c.quadraticCurveTo(x - r * 0.05, y + r * 0.38, x - r * 0.12, y + r * 0.32); c.stroke(); }
  else if (tur === "kemer") { c.moveTo(x - r * 0.02, ey + r * 0.0); c.quadraticCurveTo(x + r * 0.11, ey + r * 0.13, x + r * 0.1, y + r * 0.18); c.quadraticCurveTo(x + r * 0.13, y + r * 0.36, x - r * 0.05, y + r * 0.34); c.stroke(); }
  else { c.moveTo(x - r * 0.02, ey + r * 0.06); c.quadraticCurveTo(x + r * 0.07, y + r * 0.24, x + r * 0.075, y + r * 0.29); c.quadraticCurveTo(x + r * 0.03, y + r * 0.35, x - r * 0.05, y + r * 0.33); c.stroke(); }
}
// Yüzdeki izler: çil, kaştaki kılıç izi, al yanak
export function izler(c, x, y, r, L, ey, ex) {
  if (L.al) for (const k of [-1, 1]) oval(c, `rgba(226,104,88,${L.al})`, x + k * r * 0.56, y + r * 0.3, r * 0.2, r * 0.13);
  if (L.cil) { c.fillStyle = "rgba(176,104,52,.5)"; for (const [a, b] of [[-0.42, 0.13], [-0.32, 0.2], [-0.52, 0.22], [-0.4, 0.29], [-0.24, 0.1], [0.42, 0.13], [0.32, 0.2], [0.52, 0.22], [0.4, 0.29], [0.24, 0.1], [-0.06, 0.08], [0.1, 0.06]]) { c.beginPath(); c.arc(x + a * r, y + b * r, Math.max(0.5, r * 0.019), 0, TAU); c.fill(); } }
  if (L.yara) { const a = x - ex; c.strokeStyle = dk(L.skin, 1.16); c.lineWidth = r * 0.055; c.lineCap = "round"; c.beginPath(); c.moveTo(a - r * 0.02, ey - r * 0.42); c.lineTo(a - r * 0.1, ey - r * 0.16); c.stroke(); c.strokeStyle = dk(L.skin, 0.74); c.lineWidth = r * 0.018; c.beginPath(); c.moveTo(a + r * 0.015, ey - r * 0.42); c.lineTo(a - r * 0.065, ey - r * 0.16); c.moveTo(a - r * 0.15, ey + r * 0.2); c.lineTo(a - r * 0.18, ey + r * 0.32); c.stroke(); }
}

// ---------- yarım boy kaftanın yakası (talker.js bustBody). top: omuz hizası, sh: omuz genişliği
export function caprast(c, s, sh, top, L, lw) {   // dik yakalı, önü kapalı kaftan: göğüste gümüş çapraz bağlar
  const T = L.trim, D = dk(T, 0.6), ic = L.inner || "#efe3c8";
  c.strokeStyle = "rgba(0,0,0,.34)"; c.lineWidth = lw * 1.2; c.beginPath(); c.moveTo(0, top + s * 0.03); c.lineTo(0, s * 0.02); c.stroke();
  c.lineCap = "round";
  for (let i = 0; i < 6; i++) { const y = top + s * (0.085 + i * 0.062), w = sh * (0.46 - i * 0.012); if (y > -s * 0.012) break;
    for (const [r, k] of [[D, s * 0.017], [T, s * 0.011]]) { c.strokeStyle = r; c.lineWidth = k; c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); }
    for (const q of [-1, 1]) { c.strokeStyle = D; c.lineWidth = s * 0.004; c.fillStyle = T; c.beginPath(); c.moveTo(q * w, y - s * 0.012); c.lineTo(q * (w + s * 0.026), y); c.lineTo(q * w, y + s * 0.012); c.closePath(); c.fill(); c.stroke(); }
    oval(c, D, 0, y, s * 0.014, s * 0.014); oval(c, T, -s * 0.001, y - s * 0.0015, s * 0.0105, s * 0.0105); }
  // boynu saran dik yaka; içinden entarinin ince kenarı görünür
  c.fillStyle = ic; c.beginPath(); c.moveTo(-s * 0.056, top - s * 0.046); c.quadraticCurveTo(0, top - s * 0.018, s * 0.056, top - s * 0.046); c.lineTo(s * 0.05, top - s * 0.01); c.lineTo(-s * 0.05, top - s * 0.01); c.closePath(); c.fill();
  c.fillStyle = dk(L.robe, 0.86); c.strokeStyle = dk(L.robe, 0.5); c.lineWidth = lw; c.beginPath(); c.moveTo(-s * 0.062, top - s * 0.034); c.quadraticCurveTo(-s * 0.03, top - s * 0.012, 0, top - s * 0.006); c.quadraticCurveTo(s * 0.03, top - s * 0.012, s * 0.062, top - s * 0.034); c.lineTo(s * 0.072, top + s * 0.014); c.quadraticCurveTo(0, top + s * 0.05, -s * 0.072, top + s * 0.014); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = T; c.lineWidth = s * 0.007; c.beginPath(); c.moveTo(-s * 0.062, top - s * 0.032); c.quadraticCurveTo(-s * 0.03, top - s * 0.01, 0, top - s * 0.004); c.quadraticCurveTo(s * 0.03, top - s * 0.01, s * 0.062, top - s * 0.032); c.stroke();
}
// ---------- ayaktaki figürde aynı yakalar (life.js person). sh omuz, wy bel, ox kaftanın açık önü, gogus göğüs yolu
export function figurYaka(c, s, o, { sh, wy, ox, gogus, lw }) {
  c.save(); gogus(); c.clip();
  if ((o.yaka === "kurk" || o.yaka === "kakum") && o.fur) { for (const k of [-1, 1]) { c.fillStyle = o.fur; c.beginPath(); c.moveTo(ox + k * s * 0.036, sh - s * 0.03); c.bezierCurveTo(ox + k * s * 0.088, sh - s * 0.01, ox + k * s * 0.082, sh + s * 0.1, ox + k * s * 0.058, wy + s * 0.03); c.lineTo(ox + k * s * 0.03, wy + s * 0.03); c.lineTo(ox + k * s * 0.04, sh); c.closePath(); c.fill(); c.strokeStyle = dk(o.fur, 0.6); c.lineWidth = lw * 0.8; c.stroke(); if (o.yaka === "kakum") for (let i = 0; i < 5; i++) oval(c, "#2a2228", ox + k * s * (i % 2 ? 0.05 : 0.064), sh + s * (0.025 + i * 0.055), s * 0.004, s * 0.0085); } }
  else if (o.yaka === "dik") {
    const T = o.trim || "#cfd3dc"; c.fillStyle = o.fill; c.fillRect(ox - s * 0.05, sh - s * 0.04, s * 0.1, wy - sh + s * 0.08); c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = lw; c.beginPath(); c.moveTo(ox, sh); c.lineTo(ox, wy); c.stroke();
    for (let i = 0; i < 5; i++) { const y = sh + s * (0.045 + i * 0.052), w = s * (0.078 - i * 0.004); c.strokeStyle = dk(T, 0.62); c.lineWidth = Math.max(1.2, s * 0.013); c.beginPath(); c.moveTo(ox - w, y); c.lineTo(ox + w, y); c.stroke(); c.strokeStyle = T; c.lineWidth = Math.max(0.8, s * 0.008); c.stroke(); oval(c, T, ox, y, s * 0.009, s * 0.009); }
  }
  c.restore();
  if (o.yaka === "dik") { c.fillStyle = dk(o.robe, 0.84); c.strokeStyle = dk(o.robe, 0.5); c.lineWidth = lw; const fx = o.fx || 0; c.beginPath(); c.moveTo(fx - s * 0.034, sh - s * 0.05); c.quadraticCurveTo(fx, sh - s * 0.036, fx + s * 0.034, sh - s * 0.05); c.lineTo(s * 0.044, sh - s * 0.008); c.quadraticCurveTo(0, sh + s * 0.014, -s * 0.044, sh - s * 0.008); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = o.trim || "#cfd3dc"; c.lineWidth = Math.max(0.8, s * 0.006); c.beginPath(); c.moveTo(fx - s * 0.034, sh - s * 0.049); c.quadraticCurveTo(fx, sh - s * 0.035, fx + s * 0.034, sh - s * 0.049); c.stroke(); }
}
export function kemer(c, s, wx, wy, lw) {   // enli deri kemer, ortasında gümüş toka
  c.fillStyle = "#d8b25a"; c.strokeStyle = "#7a5a1c"; c.lineWidth = lw; c.beginPath(); c.ellipse(0, wy + s * 0.008, s * 0.03, s * 0.026, 0, 0, TAU); c.fill(); c.stroke(); oval(c, "#2a9aa0", 0, wy + s * 0.008, s * 0.012, s * 0.011);
  for (const k of [-1, 1]) for (const a of [0.45, 0.75]) oval(c, "#d8b25a", k * wx * a, wy + s * 0.003, s * 0.007, s * 0.007);
}
