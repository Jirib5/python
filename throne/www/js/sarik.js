// Ortak sarık (kavuk) çizimi: başı saran yuvarlak kavuk. Alt kenarı alnı ve şakakları izler,
// başın üstünde havada durmaz; alında hafif gölge, tepede renkli külah, üstünde eğri sargı çizgileri,
// sağda gölge, solda ışık. İstenirse ortada sorguç (tüy ve mücevher).
// Konuşan kişiler (talker.js), sahne insanları (flat.js, life.js) ve küçük figürler (art.js) bunu kullanır.
import { sarikUcu, sarikSerit, kalem, karanfil, sorguc } from "./sariksus.js";
const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry, a = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, TAU); ctx.fill(); };
function dk(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * f)));
  return "#" + ((c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, "0");
}

// (x, y): başın (yüz elipsinin) ortası; r: yüzün yatay yarıçapı.
// o.cap: tepedeki külahın rengi (false: külah yok) · o.w / o.h: genişlik ve yükseklik çarpanı
// o.plume: sorguç (true ya da tüy rengi) · o.ry: yüzün dikey yarıçapı (alın gölgesi için) · o.color: sarık bezi
// Şehzadelerin kendi sarıkları (sehzadeler.js, sariksus.js): o.kap külahın boyu · o.serit · o.uc · o.kalem · o.cicek · o.tuy · o.tas
export function drawSarik(ctx, x, y, r, o = {}) {
  const w = o.w || 1, h = o.h || 1, ry = o.ry || r * 1.12, col = o.color || "#f4efe4", ln = o.line || "#c8baa0";
  const detail = r > 5, lw = Math.max(0.8, r * 0.045);
  // yükseklik: alın çizgisinin (−0.18r) üstü h kadar uzar
  const Y = v => -0.18 * r + (v + 0.18 * r) * h;
  ctx.save(); ctx.translate(x, y); ctx.lineJoin = "round"; ctx.lineCap = "round";
  const brim = () => {
    ctx.moveTo(-1.04 * r * w, Y(-0.18 * r)); ctx.bezierCurveTo(-0.7 * r * w, Y(-0.5 * r), -0.3 * r * w, -0.56 * r, 0, -0.56 * r);
    ctx.bezierCurveTo(0.3 * r * w, -0.56 * r, 0.7 * r * w, Y(-0.5 * r), 1.04 * r * w, Y(-0.18 * r));
  };
  const body = () => {
    ctx.beginPath(); brim();
    ctx.bezierCurveTo(1.38 * r * w, Y(-0.55 * r), 1.42 * r * w, Y(-1.25 * r), 1.05 * r * w, Y(-1.62 * r));
    ctx.bezierCurveTo(0.7 * r * w, Y(-1.95 * r), -0.7 * r * w, Y(-1.95 * r), -1.05 * r * w, Y(-1.62 * r));
    ctx.bezierCurveTo(-1.42 * r * w, Y(-1.25 * r), -1.38 * r * w, Y(-0.55 * r), -1.04 * r * w, Y(-0.18 * r)); ctx.closePath();
  };
  if (o.uc) sarikUcu(ctx, r, Y, w, o, ln, lw, o.t || 0);
  // tepedeki külah (sarığın ardından görünür)
  if (o.cap !== false) { ctx.beginPath(); if (o.kap > 1.3) { const ky = Y(-1.7 * r); ctx.moveTo(-0.56 * r * w, ky); ctx.bezierCurveTo(-0.56 * r * w, ky - 0.3 * r * o.kap, -0.4 * r * w, ky - 0.46 * r * o.kap, 0, ky - 0.48 * r * o.kap); ctx.bezierCurveTo(0.4 * r * w, ky - 0.46 * r * o.kap, 0.56 * r * w, ky - 0.3 * r * o.kap, 0.56 * r * w, ky); ctx.closePath(); } else ctx.ellipse(0, Y(-1.86 * r), 0.5 * r * w, 0.3 * r * Math.min(h, 1.3) * (o.kap || 1), 0, 0, TAU); ctx.fillStyle = o.cap || "#a8452f"; ctx.fill(); if (detail) { ctx.strokeStyle = dk(o.cap || "#a8452f", 0.65); ctx.lineWidth = lw * 0.7; ctx.stroke(); } }
  // alında sarığın düşürdüğü gölge (yüzün içinde kalır)
  if (detail) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r, ry, 0, 0, TAU); ctx.clip();
    ctx.strokeStyle = "rgba(110,60,40,.22)"; ctx.lineWidth = r * 0.16; ctx.beginPath(); brim(); ctx.stroke(); ctx.restore();
  }
  body(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = ln; ctx.lineWidth = lw * 0.8; ctx.stroke();
  ctx.save(); body(); ctx.clip();
  if (detail) {   // sargı çizgileri: sağa sola eğik, birbirini çaprazlar
    ctx.strokeStyle = ln; ctx.lineWidth = lw * 0.9;
    for (let i = 0; i < 5; i++) {
      const yy = -0.62 * r - i * 0.27 * r, tilt = (i % 2 ? 1 : -1) * 0.18 * r;
      ctx.beginPath(); ctx.moveTo(-1.45 * r * w, Y(yy - tilt)); ctx.quadraticCurveTo(0, Y(yy + 0.32 * r), 1.45 * r * w, Y(yy + tilt)); ctx.stroke();
    }
  } else { ctx.strokeStyle = ln; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(-1.4 * r * w, Y(-1.0 * r)); ctx.quadraticCurveTo(0, Y(-0.7 * r), 1.4 * r * w, Y(-1.15 * r)); ctx.stroke(); }
  if (o.serit && detail) sarikSerit(ctx, r, Y, w, o, lw);
  ctx.fillStyle = "rgba(0,0,0,.07)"; ctx.beginPath(); ctx.ellipse(1.1 * r * w, Y(-1.0 * r), 0.55 * r * w, 1.1 * r * h, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.ellipse(-0.55 * r * w, Y(-1.35 * r), 0.45 * r * w, 0.22 * r * h, -0.3, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = dk(ln, 0.85); ctx.lineWidth = lw * 1.1; ctx.beginPath(); brim(); ctx.stroke();
  if (o.kalem && r > 3) kalem(ctx, r, Y, w, lw);
  if (o.cicek && r > 3) karanfil(ctx, r, Y, w, lw, o.t || 0);
  // sorguç: ortada tüy, altında altın yuvada yakut
  if (o.plume && o.tuy) sorguc(ctx, r, Y(-1.38 * r), o, lw, detail, o.t || 0);
  else if (o.plume) {
    const pc = typeof o.plume === "string" ? o.plume : "#fbf7ee", px = 0, py = Y(-1.38 * r), sway = o.t ? Math.sin(o.t * 1.4) * 0.05 * r : 0;
    ctx.beginPath(); ctx.moveTo(px - 0.08 * r, py); ctx.bezierCurveTo(px - 0.38 * r, py - 0.9 * r, px - 0.1 * r + sway, py - 1.5 * r, px + 0.2 * r + sway, py - 1.95 * r);
    ctx.bezierCurveTo(px + 0.28 * r + sway, py - 1.3 * r, px + 0.24 * r, py - 0.6 * r, px + 0.08 * r, py); ctx.closePath();
    ctx.fillStyle = pc; ctx.fill(); ctx.strokeStyle = ln; ctx.lineWidth = lw * 0.7; ctx.stroke();
    if (detail) { ctx.beginPath(); ctx.moveTo(px, py - 0.05 * r); ctx.quadraticCurveTo(px - 0.08 * r, py - 1.0 * r, px + 0.16 * r + sway, py - 1.8 * r); ctx.stroke(); }
    E(ctx, "#b8862a", px + 0.01 * r, py + 0.05 * r, 0.25 * r, 0.25 * r); E(ctx, "#e8c27a", px, py + 0.03 * r, 0.2 * r, 0.2 * r); E(ctx, "#c0392b", px, py + 0.03 * r, 0.095 * r, 0.095 * r);
    if (detail) for (let i = 0; i < 6; i++) { const a = i * TAU / 6; E(ctx, "#fbf3dc", px + Math.cos(a) * 0.15 * r, py + 0.03 * r + Math.sin(a) * 0.15 * r, 0.025 * r, 0.025 * r); }
  }
  ctx.restore();
}

// Yeniçeri börkü: ak keçe, altın alınlık, önde altın kaşıklık, arkaya sarkan yatırma.
// (x, y): başın ortası; r: yüzün yarıçapı; d: bakış yönü (1 sağa)
export function drawBork(ctx, x, y, r, o = {}) {
  const d = o.dir || 1, ln = o.line || "#c8baa0", lw = Math.max(0.8, r * 0.04), by = y - r * 0.6;
  ctx.save(); ctx.lineJoin = "round";
  if (o.arka) {   // arkadan: ak keçe ve ortada omuza inen yatırma
    ctx.fillStyle = o.color || "#f4efe4"; ctx.strokeStyle = ln; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x - r * 0.98, by + r * 0.15); ctx.lineTo(x - r * 0.7, by - 2.25 * r); ctx.quadraticCurveTo(x, by - 2.6 * r, x + r * 0.7, by - 2.25 * r); ctx.lineTo(x + r * 0.98, by + r * 0.15); ctx.quadraticCurveTo(x, by + r * 0.3, x - r * 0.98, by + r * 0.15); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#e8c27a"; ctx.beginPath(); ctx.moveTo(x - r * 0.96, by + r * 0.08); ctx.quadraticCurveTo(x, by + r * 0.22, x + r * 0.96, by + r * 0.08); ctx.lineTo(x + r * 0.9, by - r * 0.12); ctx.quadraticCurveTo(x, by + r * 0.02, x - r * 0.9, by - r * 0.12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ebe2d2"; ctx.beginPath(); ctx.moveTo(x - r * 0.6, by - 2.28 * r); ctx.quadraticCurveTo(x, by - 2.62 * r, x + r * 0.6, by - 2.28 * r); ctx.lineTo(x + r * 0.78, by + 1.85 * r); ctx.quadraticCurveTo(x, by + 2.15 * r, x - r * 0.78, by + 1.85 * r); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(120,100,70,.35)"; ctx.beginPath(); for (const k of [-0.3, 0.3]) { ctx.moveTo(x + k * r * 0.8, by - 2.1 * r); ctx.lineTo(x + k * r * 1.15, by + 1.75 * r); } ctx.stroke(); ctx.restore(); return;
  }
  // yatırma: arkaya, omuza doğru sarkan keçe
  ctx.fillStyle = "#e6dccb"; ctx.beginPath(); ctx.moveTo(x - d * 0.25 * r, by - 2.1 * r); ctx.quadraticCurveTo(x - d * 1.6 * r, by - 1.8 * r, x - d * 1.5 * r, by + 0.6 * r);
  ctx.lineTo(x - d * 1.0 * r, by + 0.5 * r); ctx.quadraticCurveTo(x - d * 1.0 * r, by - 1.4 * r, x + d * 0.1 * r, by - 1.8 * r); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - r * 0.98, by + r * 0.15); ctx.lineTo(x - r * 0.7, by - 2.25 * r); ctx.quadraticCurveTo(x, by - 2.6 * r, x + r * 0.7, by - 2.25 * r); ctx.lineTo(x + r * 0.98, by + r * 0.15);
  ctx.quadraticCurveTo(x, by + r * 0.3, x - r * 0.98, by + r * 0.15); ctx.fillStyle = o.color || "#f4efe4"; ctx.fill(); ctx.strokeStyle = ln; ctx.lineWidth = lw; ctx.stroke();
  ctx.fillStyle = "rgba(0,0,0,.07)"; ctx.fillRect(x + r * 0.35, by - 2.2 * r, r * 0.55, 2.35 * r);
  ctx.fillStyle = "#e8c27a"; ctx.beginPath(); ctx.moveTo(x - r * 0.96, by + r * 0.08); ctx.quadraticCurveTo(x, by + r * 0.22, x + r * 0.96, by + r * 0.08); ctx.lineTo(x + r * 0.9, by - r * 0.12); ctx.quadraticCurveTo(x, by + r * 0.02, x - r * 0.9, by - r * 0.12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b8862a"; ctx.beginPath(); ctx.moveTo(x - r * 0.2, by - r * 0.05); ctx.lineTo(x, by - r * 0.75); ctx.lineTo(x + r * 0.2, by - r * 0.05); ctx.closePath(); ctx.fill();
  if (o.plume) E(ctx, o.plume, x, by - r * 1.0, r * 0.12, r * 0.4);
  ctx.restore();
}
