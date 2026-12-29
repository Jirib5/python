// Padişahlık sahnelerinde hava (2.14): dışarıda geçen sahne ayın mevsimine uyar; kışın dam, tepe ve yol kar tutar, güzde yağmur yağar.
// Karlı ve ıslak hâl sahnenin kendi resmindedir (sahne3.js); yağış her karede üstüne çizilir (yagis).
const TAU = Math.PI * 2, DIS = new Set(["sehir", "sefer", "liman", "sokakgece"]);
export function havaBul(scene, g) {
  if (!scene || !DIS.has(scene.bg)) return "";
  if (scene.hava !== undefined) return scene.hava;
  const m = g && g.m; if (m == null) return "";
  if (m === 11 || m <= 1) return "kar";
  return (m === 10 || m === 2) && (g.y + (scene.t || "").length) % 2 ? "yagmur" : "";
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
