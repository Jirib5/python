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

// ---------- yarım boy kaftanın yakası (talker.js bustBody). top: omuz hizası, sh: omuz genişliği
export function caprast(c, s, sh, top, L, lw) {   // dik yakalı, önü kapalı kaftan: göğüste gümüş çapraz bağlar
  const T = L.trim, D = dk(T, 0.6);
  c.strokeStyle = "rgba(0,0,0,.34)"; c.lineWidth = lw * 1.2; c.beginPath(); c.moveTo(0, top + s * 0.03); c.lineTo(0, s * 0.02); c.stroke();
  c.lineCap = "round";
  for (let i = 0; i < 6; i++) { const y = top + s * (0.085 + i * 0.062), w = sh * (0.46 - i * 0.012); if (y > -s * 0.012) break;
    for (const [r, k] of [[D, s * 0.017], [T, s * 0.011]]) { c.strokeStyle = r; c.lineWidth = k; c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); }
    for (const q of [-1, 1]) { c.strokeStyle = D; c.lineWidth = s * 0.004; c.fillStyle = T; c.beginPath(); c.moveTo(q * w, y - s * 0.012); c.lineTo(q * (w + s * 0.026), y); c.lineTo(q * w, y + s * 0.012); c.closePath(); c.fill(); c.stroke(); }
    oval(c, D, 0, y, s * 0.014, s * 0.014); oval(c, T, -s * 0.001, y - s * 0.0015, s * 0.0105, s * 0.0105); }
}
// boynu saran dik yaka: boyundan sonra, baştan önce çizilir; boyun yakanın içinde kalır, çene üstüne gelir
export function dikYaka(c, s, top, L, lw) {
  const T = L.trim;
  c.fillStyle = dk(L.robe, 0.86); c.strokeStyle = dk(L.robe, 0.5); c.lineWidth = lw; c.beginPath(); c.moveTo(-s * 0.071, top - s * 0.034); c.quadraticCurveTo(-s * 0.034, top - s * 0.004, 0, top + s * 0.002); c.quadraticCurveTo(s * 0.034, top - s * 0.004, s * 0.065, top - s * 0.034); c.lineTo(s * 0.072, top + s * 0.014); c.quadraticCurveTo(0, top + s * 0.05, -s * 0.072, top + s * 0.014); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = T; c.lineWidth = s * 0.007; c.beginPath(); c.moveTo(-s * 0.052, top - s * 0.016); c.quadraticCurveTo(-s * 0.03, top + s * 0.001, 0, top + s * 0.005); c.quadraticCurveTo(s * 0.03, top + s * 0.001, s * 0.05, top - s * 0.016); c.stroke();
}
// ---------- ayaktaki figürde aynı yakalar (life.js person). sh omuz, wy bel, ox kaftanın açık önü, gogus göğüs yolu
export function figurYaka(c, s, o, { sh, wy, ox, gogus, lw }) {
  c.save(); gogus(); c.clip();
  if ((o.yaka === "kurk" || o.yaka === "kakum") && o.fur) { for (const k of [-1, 1]) { c.fillStyle = o.fur; c.beginPath(); c.moveTo(ox + k * s * 0.036, sh - s * 0.03); c.bezierCurveTo(ox + k * s * 0.088, sh - s * 0.01, ox + k * s * 0.082, sh + s * 0.1, ox + k * s * 0.058, wy + s * 0.03); c.lineTo(ox + k * s * 0.03, wy + s * 0.03); c.lineTo(ox + k * s * 0.04, sh); c.closePath(); c.fill(); c.strokeStyle = dk(o.fur, 0.6); c.lineWidth = lw * 0.8; c.stroke(); if (o.yaka === "kakum") for (let i = 0; i < 5; i++) oval(c, "#2a2228", ox + k * s * (i % 2 ? 0.05 : 0.064), sh + s * (0.025 + i * 0.055), s * 0.004, s * 0.0085); } }
  else if (o.yaka === "cubbe") for (const k of [-1, 1]) {   // devrik yaka: astarın rengi görünür
    c.fillStyle = o.astar || dk(o.robe, 1.3); c.strokeStyle = dk(o.robe, 0.5); c.lineWidth = lw * 0.8; c.beginPath(); c.moveTo(ox + k * s * 0.034, sh - s * 0.03); c.bezierCurveTo(ox + k * s * 0.09, sh - s * 0.012, ox + k * s * 0.088, sh + s * 0.09, ox + k * s * 0.05, wy + s * 0.03); c.lineTo(ox + k * s * 0.028, wy + s * 0.03); c.lineTo(ox + k * s * 0.04, sh); c.closePath(); c.fill(); c.stroke(); }
  else if (o.yaka === "capraz") {   // çapraz kapanan mintan: boyunda gömlek üçgeni, kenar şeridi yandan beline iner
    const T = o.trim || dk(o.robe, 1.35), ay = sh + s * 0.088; c.fillStyle = o.fill; c.fillRect(ox - s * 0.06, sh - s * 0.04, s * 0.12, wy - sh + s * 0.08); c.fillStyle = o.inner || "#e6dcc6"; c.beginPath(); c.moveTo(ox - s * 0.044, sh - s * 0.03); c.lineTo(ox - s * 0.006, ay); c.lineTo(ox + s * 0.044, sh - s * 0.03); c.closePath(); c.fill();
    const yol = () => { c.beginPath(); c.moveTo(ox - s * 0.046, sh - s * 0.03); c.quadraticCurveTo(ox - s * 0.034, sh + s * 0.04, ox - s * 0.006, ay); c.moveTo(ox + s * 0.046, sh - s * 0.03); c.quadraticCurveTo(ox + s * 0.03, sh + s * 0.05, ox - s * 0.006, ay); c.quadraticCurveTo(ox - s * 0.034, sh + s * 0.18, ox - s * 0.07, wy + s * 0.03); };
    yol(); c.strokeStyle = dk(o.robe, 0.55); c.lineWidth = Math.max(1.6, s * 0.018); c.stroke(); c.strokeStyle = T; c.lineWidth = Math.max(1, s * 0.011); c.stroke(); }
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
