// El ("kürek"): avuç ve parmaklar tek parça, yanda küçük bir başparmak çıkıntısı. Ayrı parmak yok;
// her duruş tek bir yumuşak çizgi. Bilek (wx, wy) yenin ucundadır; ang elin uzandığı yön (radyan).
// pose: "rest" (dinlenen, parmaklar hafif kıvrık) · "open" (konuşurken açık) · "fist" (bir şey tutan)
// side: 1 ya da -1, başparmağın hangi yanda kalacağı · len: bilekten parmak ucuna boy
const hx = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const dk = (h, k) => h[0] === "#" ? "rgb(" + hx(h).map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(",") + ")" : h;

const SHAPE = {
  open: c => { c.moveTo(-0.19, 0); c.bezierCurveTo(-0.2, -0.3, -0.25, -0.6, -0.23, -0.8); c.bezierCurveTo(-0.21, -1.0, 0.19, -1.0, 0.21, -0.8);
    c.bezierCurveTo(0.22, -0.65, 0.2, -0.55, 0.2, -0.48); c.bezierCurveTo(0.3, -0.56, 0.42, -0.54, 0.38, -0.44); c.bezierCurveTo(0.34, -0.34, 0.24, -0.2, 0.19, 0); c.closePath(); },
  rest: c => { c.moveTo(-0.19, 0); c.bezierCurveTo(-0.21, -0.25, -0.25, -0.5, -0.2, -0.64); c.bezierCurveTo(-0.14, -0.78, 0.16, -0.78, 0.2, -0.6);
    c.bezierCurveTo(0.28, -0.56, 0.32, -0.46, 0.28, -0.38); c.bezierCurveTo(0.25, -0.28, 0.21, -0.15, 0.19, 0); c.closePath(); },
  fist: c => { c.moveTo(-0.2, 0); c.bezierCurveTo(-0.24, -0.2, -0.27, -0.45, -0.18, -0.55); c.bezierCurveTo(-0.08, -0.62, 0.16, -0.62, 0.24, -0.5);
    c.bezierCurveTo(0.3, -0.36, 0.26, -0.2, 0.2, 0); c.closePath(); },
};

export function drawHand(ctx, wx, wy, ang, len, pose = "rest", o = {}) {
  const skin = o.skin || "#dcaa84", side = o.side || 1;
  ctx.save(); ctx.translate(wx, wy); ctx.rotate(ang + Math.PI / 2); ctx.scale(len * side, len);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath(); (SHAPE[pose] || SHAPE.rest)(ctx);
  ctx.fillStyle = skin; ctx.fill();
  ctx.strokeStyle = o.line || dk(skin, 0.72); ctx.lineWidth = Math.max(1, len * 0.05) / len; ctx.stroke();
  // büyükçe çizilen elde tek ince iç çizgi: kapalı elde parmak kıvrımı, dinlenen elde başparmağın yeri
  if (len >= 14) {
    ctx.strokeStyle = dk(skin, 0.8); ctx.lineWidth = Math.max(0.8, len * 0.035) / len; ctx.beginPath();
    if (pose === "open" && len > 34) { for (const x of [-0.115, 0, 0.11]) { ctx.moveTo(x, -0.9 + Math.abs(x) * 0.4); ctx.lineTo(x * 0.92, -0.62); } ctx.stroke(); }   // büyük elde parmak araları
    if (pose === "fist") { ctx.moveTo(-0.17, -0.42); ctx.quadraticCurveTo(0.02, -0.36, 0.18, -0.44); ctx.stroke(); }
    else if (pose === "rest") { ctx.moveTo(0.16, -0.5); ctx.quadraticCurveTo(0.08, -0.4, 0.14, -0.28); ctx.stroke(); }
  }
  ctx.restore();
}
