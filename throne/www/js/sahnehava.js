// Padişahlık sahnelerinde hava (2.14): dışarıda geçen sahne ayın mevsimine uyar; kışın dam, tepe ve yol kar tutar, güzde yağmur yağar.
// Kar, sahnenin saklanan duran resmine bir kez işlenir (karla); yağış ve ışık her karede üstüne çizilir (isik, yagis).
const TAU = Math.PI * 2, DIS = new Set(["sehir", "sefer", "liman", "sokakgece"]);
export function havaBul(scene, g) {
  if (!scene || !DIS.has(scene.bg)) return "";
  if (scene.hava !== undefined) return scene.hava;
  const m = g && g.m; if (m == null) return "";
  if (m === 11 || m <= 1) return "kar";
  return (m === 10 || m === 2) && (g.y + (scene.t || "").length) % 2 ? "yagmur" : "";
}
// Duran resme kar: kiremit, çim ve toprak renkleri beyaza çekilir; kumaş (çadır, sancak, tente) olduğu gibi kalır
export function karla(cv, key) {
  const c = cv.getContext("2d"), W = cv.width, H = cv.height, im = c.getImageData(0, 0, W, H), d = im.data, sefer = key === "sefer";
  for (let y = 0; y < H; y++) {
    const v = y / H * 800;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2]; let k = 0;
      if (g > r * 0.98 && g > b * 1.04 && r > g * 0.6 && v > 180 && (v > 400 || g < 186)) k = 0.8;                                               // çim, uzak tepe
      else if (!sefer && r > g * 1.7 && r > b * 1.9 && r > 70 && r < 225 && v > 180) k = 0.82;           // kiremit
      else if (v > 430 && r > g && g > b && r - b > 22 && r - b < 90 && r > 90) k = sefer ? 0.7 : 0.55;  // toprak ve taş yol
      if (k) { const L = (r * 0.3 + g * 0.59 + b * 0.11) / 255, s = 0.55 + L * 0.5; d[i] = r + (Math.min(255, 236 * s + 20) - r) * k; d[i + 1] = g + (Math.min(255, 241 * s + 20) - g) * k; d[i + 2] = b + (Math.min(255, 250 * s + 22) - b) * k; }
    }
  }
  c.putImageData(im, 0, 0);
}
// Gökyüzünün ve yerin ışığı: insanların arkasına
export function isik(ctx, w, h, tur, gece) {
  if (!tur) return;
  if (gece) { ctx.fillStyle = tur === "kar" ? "rgba(70,82,124,.34)" : "rgba(28,34,60,.42)"; ctx.fillRect(0, 0, w, h * 0.7); return; }
  ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = tur === "kar" ? "#d3dcec" : "#8f9cb4"; ctx.fillRect(0, 0, w, h); ctx.restore();
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.62); g.addColorStop(0, tur === "kar" ? "rgba(196,206,222,.85)" : "rgba(84,96,120,.88)"); g.addColorStop(1, tur === "kar" ? "rgba(214,220,232,0)" : "rgba(110,120,140,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h * 0.62);
}
// Yağış: insanların önüne
export function yagis(ctx, w, h, t, tur) {
  if (tur === "kar") {
    ctx.fillStyle = "rgba(255,255,255,.88)";
    ctx.beginPath();
    for (let i = 0; i < 90; i++) { const s = 0.5 + (i % 5) * 0.28, x = ((i * 0.7549 % 1) * w + Math.sin(t * 0.7 + i) * w * 0.015 + t * w * 0.012 * s) % w, y = ((i * 0.5698 % 1) * h + t * h * 0.075 * s) % h, r = h * 0.0024 * s + 0.6; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
    ctx.fill();
  } else if (tur === "yagmur") {
    ctx.strokeStyle = "rgba(214,226,244,.42)"; ctx.lineWidth = Math.max(1, h * 0.0022); ctx.beginPath();
    for (let i = 0; i < 110; i++) { const s = 0.8 + (i % 4) * 0.18, y = ((i * 0.5698 % 1) * h + t * h * 1.7 * s) % (h * 1.1) - h * 0.05, x = ((i * 0.7549 % 1) * w * 1.1 - y * 0.12 + w * 0.1) % (w * 1.1), l = h * 0.045 * s; ctx.moveTo(x, y); ctx.lineTo(x - l * 0.14, y + l); }
    ctx.stroke();
  }
}
// ---- 2.32: iç sayfaların penceresinden görünen dışarısı da mevsime uyar
export const disari = g => { const m = g && g.m; return m === 11 || m <= 1 ? "kis" : m === 9 || m === 10 ? "guz" : ""; };
export const DIS_RENK = {   // gök (üst, ufuk) · uzak tepe · yakın tepe · selvi
  kis: ["#94a6ba", "#e6ebef", "#d3dde4", "#f3f6f8", "#47645a"], guz: ["#8fa9bc", "#f2d3a0", "#b8935a", "#c98f45", "#5a6238"], "": ["#7ab8dc", "#fbe6bc", "#8aa87a", "#6a9060", "#2f5a3e"],
};
// yol: kırpma yolunu çizen işlev; x, y, w, h: pencerenin kutusu. Kışın iri taneler ağır ağır iner, güzde birkaç yaprak döner.
export function pencereden(c, t, mv, yol, x, y, w, h, n = 14) {
  if (!mv) return; c.save(); c.beginPath(); yol(c); c.clip();
  for (let i = 0; i < (mv === "kis" ? n : Math.ceil(n / 4)); i++) {
    const s = 0.6 + (i * 0.37 % 1) * 0.8, u = (i * 0.618 + t * 0.055 * s) % 1, X = x + ((i * 0.7549 + Math.sin(t * 0.6 * s + i) * 0.05 + 1) % 1) * w, Y = y + u * h;
    if (mv === "kis") { c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); c.arc(X, Y, 0.7 + s * 0.75, 0, TAU); c.fill(); }
    else { c.fillStyle = ["#c8542a", "#e0a03a", "#a8702c"][i % 3]; c.beginPath(); c.ellipse(X, Y, 2.6, 1.3 * Math.abs(Math.cos(t * 1.8 + i)) + 0.4, t * 0.9 + i, 0, TAU); c.fill(); }
  }
  c.restore();
}
