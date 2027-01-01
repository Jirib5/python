// Ortak sarık (kavuk) çizimi: başı saran yuvarlak kavuk. Alt kenarı alnı ve şakakları izler,
// başın üstünde havada durmaz; alında hafif gölge, tepede renkli külah, üstünde eğri sargı çizgileri,
// sağda gölge, solda ışık. İstenirse ortada sorguç (tüy ve mücevher).
// Konuşan kişiler (talker.js), sahne insanları (flat.js, life.js) ve küçük figürler (art.js) bunu kullanır.
// 2.72: baş yana dönünce sarık da döner. o.don: başın dönüşü (radyan, + sağ). Alın kenarı uzak yanda kalkar, yakın yanda kulağın gerisine iner;
// sorguç ve kalem dönen sarığın üstünde kayar. Aynı eğimi öteki başlıklar da (basliklar.js, halk.js) kullanır: egikTak.
import { sarikUcu, sarikSerit, kalem, karanfil, sorguc } from "./sariksus.js";
export const egikTak = (c, don) => { if (don) { const q = Math.sin(don); c.transform(1, -0.36 * q, 0.12 * q, 1, 0, 0); } };
export const agiz = (r, o) => r * (o.en || 1) * (o.don == null ? 1.01 : 0.935 + 0.1 * Math.abs(Math.sin(o.don)));   // başlığın ağzının yarı eni
const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry, a = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, TAU); ctx.fill(); };
function dk(hex, f) {
  const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * f)));
  return "#" + ((c(n >> 16) << 16) | (c((n >> 8) & 255) << 8) | c(n & 255)).toString(16).padStart(6, "0");
}

// (x, y): başın (yüz elipsinin) ortası; r: yüzün yatay yarıçapı.
// o.cap: tepedeki külahın rengi (false: külah yok) · o.w / o.h: genişlik ve yükseklik çarpanı · o.en: başın kendi eni (dar yüzde sarığın ağzı da daralır)
// o.plume: sorguç (true ya da tüy rengi) · o.ry: yüzün dikey yarıçapı (alın gölgesi için) · o.color: sarık bezi
// o.sar: sarım biçimi 0…3 (dolamaların yönü ve sıklığı); verilmezse 0
// Şehzadelerin kendi sarıkları (sehzadeler.js, sariksus.js): o.kap külahın boyu · o.serit · o.uc · o.kalem · o.cicek · o.tuy · o.tas
// 2.71: sarığın ağzı alnın ve şakakların eninde başlar, alt dolama kulağın üstünü sarıp yuvarlanır (köşesi dışarıda asılı kalmaz); yakında her dolamanın kendi gölgesi var.
const SARIM = [
  [[-1, 0.34, 0.92], [1, 0.36, 0.86], [-1, 0.66, 1.2], [1, 0.78, 1.26], [-1, 1.06, 1.52], [1, 1.24, 1.6]],
  [[1, 0.32, 0.8], [1, 0.58, 1.08], [-1, 0.46, 1.06], [-1, 0.78, 1.36], [1, 0.98, 1.5], [-1, 1.2, 1.64]],
  [[-1, 0.36, 0.7], [-1, 0.6, 0.98], [-1, 0.86, 1.24], [1, 0.72, 1.3], [-1, 1.12, 1.46], [1, 1.16, 1.62]],
  [[1, 0.4, 1.0], [-1, 0.36, 0.98], [1, 0.74, 1.34], [-1, 0.72, 1.34], [1, 1.1, 1.62], [-1, 1.1, 1.62]],
];
export function drawSarik(ctx, x, y, r, o = {}) {
  const w = o.w || 1, h = o.h || 1, en = o.en || 1, don = o.don || 0, sD = Math.sin(don), ry = o.ry || r * 1.12, col = o.color || "#f4efe4", ln = o.line || "#c8baa0";
  const detail = r > 5, ince = r > 13, lw = Math.max(0.8, r * 0.045);
  // yükseklik: alın çizgisinin (−0.18r) üstü h kadar uzar
  const Y = v => -0.18 * r + (v + 0.18 * r) * h, B = agiz(r, o), yb = -0.17 * r, X = v => v * r * w;
  ctx.save(); ctx.translate(x, y); egikTak(ctx, don); ctx.lineJoin = "round"; ctx.lineCap = "round";
  const alin = () => {   // alın kenarı: iki kulağın üstünden alnın ortasına yükselir
    ctx.moveTo(-B, yb); ctx.bezierCurveTo(-B * 0.8, -0.43 * r, -B * 0.4, -0.55 * r, 0, -0.55 * r); ctx.bezierCurveTo(B * 0.4, -0.55 * r, B * 0.8, -0.43 * r, B, yb);
  };
  const yan = Math.max(B + 0.2 * r, X(1.22));
  const body = () => {
    ctx.beginPath(); alin();
    ctx.bezierCurveTo(B + 0.04 * r, yb + 0.07 * r, B + 0.12 * r, yb + 0.06 * r, B + 0.17 * r, yb - 0.02 * r);   // alt dolama yuvarlanıp kulağın üstünü örter
    ctx.bezierCurveTo(yan - 0.02 * r, yb - 0.1 * r, X(1.37), Y(-0.62 * r), X(1.34), Y(-1.02 * r));
    ctx.bezierCurveTo(X(1.31), Y(-1.4 * r), X(1.08), Y(-1.62 * r), X(0.8), Y(-1.74 * r)); ctx.bezierCurveTo(X(0.45), Y(-1.9 * r), X(-0.45), Y(-1.9 * r), X(-0.8), Y(-1.74 * r));
    ctx.bezierCurveTo(X(-1.08), Y(-1.62 * r), X(-1.3), Y(-1.42 * r), X(-1.34), Y(-1.02 * r)); ctx.bezierCurveTo(X(-1.37), Y(-0.62 * r), -yan + 0.02 * r, yb - 0.1 * r, -B - 0.17 * r, yb - 0.02 * r);
    ctx.bezierCurveTo(-B - 0.12 * r, yb + 0.06 * r, -B - 0.04 * r, yb + 0.07 * r, -B, yb); ctx.closePath();
  };
  if (o.uc) { ctx.save(); if (don < 0) ctx.scale(-1, 1); sarikUcu(ctx, r, Y, w, o, ln, lw, o.t || 0); ctx.restore(); }
  // tepedeki külah (sarığın ardından görünür); yakında dilim dikişleri
  if (o.cap !== false) {
    const cp = o.cap || "#a8452f", uzun = o.kap > 1.3, ky = Y(-1.7 * r), kh = uzun ? 0.48 * r * o.kap : 0, k2 = 0.3 * r * Math.min(h, 1.3) * (o.kap || 1);
    ctx.beginPath(); if (uzun) { ctx.moveTo(-0.56 * r * w, ky); ctx.bezierCurveTo(-0.56 * r * w, ky - 0.3 * r * o.kap, -0.4 * r * w, ky - 0.46 * r * o.kap, 0, ky - kh); ctx.bezierCurveTo(0.4 * r * w, ky - 0.46 * r * o.kap, 0.56 * r * w, ky - 0.3 * r * o.kap, 0.56 * r * w, ky); ctx.closePath(); } else ctx.ellipse(0, Y(-1.82 * r), 0.54 * r * w, k2, 0, 0, TAU);
    ctx.fillStyle = cp; ctx.fill();
    if (ince && cp[0] === "#") {
      ctx.save(); ctx.clip(); const ty = uzun ? ky - kh : Y(-1.82 * r) - k2; ctx.strokeStyle = dk(cp, 0.68); ctx.lineWidth = Math.max(0.7, r * 0.026);
      for (const q of [-0.62, -0.22, 0.22, 0.62]) { ctx.beginPath(); ctx.moveTo(q * 0.6 * r * w, Y(-1.6 * r)); ctx.quadraticCurveTo(q * 0.66 * r * w, (Y(-1.6 * r) + ty) / 2, 0, ty); ctx.stroke(); }
      const g = ctx.createLinearGradient(-0.56 * r * w, 0, 0.56 * r * w, 0); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(0.45, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.3)"); ctx.fillStyle = g; ctx.fillRect(-r * w, ty - r, 2 * r * w, r * 3); ctx.restore();
    }
    if (detail) { ctx.strokeStyle = dk(cp, 0.6); ctx.lineWidth = lw * 0.7; ctx.stroke(); }
  }
  // alında sarığın düşürdüğü gölge (yüzün içinde kalır)
  if (detail && o.don == null) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, r * en, ry, 0, 0, TAU); ctx.clip();
    for (const [k, a] of ince ? [[0.3, 0.09], [0.18, 0.12], [0.09, 0.14]] : [[0.16, 0.22]]) { ctx.strokeStyle = `rgba(96,48,28,${a})`; ctx.lineWidth = r * k; ctx.beginPath(); alin(); ctx.stroke(); } ctx.restore();
  }
  body(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); body(); ctx.clip();
  if (ince) {   // yakından: üst üste binen dolamalar; her birinin üstü ışık, altı gölge
    const S = SARIM[(o.sar || 0) % SARIM.length], gol = o.golge || "118,96,66", bant = [];
    for (const [d, a, u] of S) bant.push([-d * X(1.5), Y(-a * r), d * X(1.5), Y(-u * r), d]);
    // önce arkadakiler (yukarıdakiler): aşağıya doğru üst üste gelir
    for (let i = bant.length - 1; i >= 0; i--) {
      const [x0, y0, x1, y1, d] = bant[i], my = (y0 + y1) / 2 - 0.17 * r * h, egri = (q = 0) => { ctx.beginPath(); ctx.moveTo(x0, y0 + q); ctx.quadraticCurveTo(-d * 0.3 * r * w, my + q, x1, y1 + q); };
      for (const [q, k, a] of [[-0.13, 0.25, 0.035], [-0.1, 0.19, 0.04], [-0.07, 0.13, 0.05], [-0.045, 0.085, 0.06], [-0.022, 0.045, 0.08]]) { egri(q * r); ctx.strokeStyle = `rgba(${gol},${a})`; ctx.lineWidth = r * k; ctx.stroke(); }   // üstteki dolamanın dibine düşen gölge
      for (const [q, k, a] of [[0.1, 0.13, 0.22], [0.07, 0.07, 0.38]]) { egri(q * r); ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = r * k; ctx.stroke(); }
      egri(0); ctx.strokeStyle = ln; ctx.lineWidth = lw * 0.62; ctx.stroke();
      if (o.serit && i % 2 === 0) { egri(0.055 * r); ctx.strokeStyle = o.serit; ctx.lineWidth = Math.max(0.7, r * 0.036); ctx.stroke(); egri(0.12 * r); ctx.globalAlpha *= 0.6; ctx.lineWidth = Math.max(0.5, r * 0.016); ctx.stroke(); ctx.globalAlpha /= 0.6; }
    }
    // bütünün hacmi: ışık sol üstten
    let g = ctx.createRadialGradient(X(-0.5), Y(-1.35 * r), 0.1 * r, X(-0.12), Y(-1.0 * r), 1.75 * r * Math.max(w, h * 0.9));
    g.addColorStop(0, "rgba(255,255,255,.42)"); g.addColorStop(0.38, "rgba(255,255,255,.08)"); g.addColorStop(0.62, `rgba(${gol},.06)`); g.addColorStop(1, `rgba(${gol},.42)`); ctx.fillStyle = g; ctx.fillRect(-2 * r * w, Y(-2.2 * r), 4 * r * w, 2.6 * r * h);
    g = ctx.createLinearGradient(0, Y(-0.62 * r), 0, yb + 0.1 * r); g.addColorStop(0, `rgba(${gol},0)`); g.addColorStop(1, `rgba(${gol},.26)`); ctx.fillStyle = g; ctx.fillRect(-2 * r * w, Y(-0.62 * r), 4 * r * w, r);
  } else {
    if (detail) {   // sargı çizgileri: sağa sola eğik, birbirini çaprazlar
      ctx.strokeStyle = ln; ctx.lineWidth = lw * 0.9;
      for (let i = 0; i < 5; i++) { const yy = -0.6 * r - i * 0.27 * r, tilt = (i % 2 ? 1 : -1) * 0.2 * r; ctx.beginPath(); ctx.moveTo(-1.45 * r * w, Y(yy - tilt)); ctx.quadraticCurveTo(0, Y(yy - 0.06 * r), 1.45 * r * w, Y(yy + tilt)); ctx.stroke(); }
    } else { ctx.strokeStyle = ln; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.moveTo(-1.4 * r * w, Y(-0.8 * r)); ctx.quadraticCurveTo(0, Y(-0.92 * r), 1.4 * r * w, Y(-1.2 * r)); ctx.stroke(); }
    if (o.serit && detail) sarikSerit(ctx, r, Y, w, o, lw);
    ctx.fillStyle = "rgba(90,70,44,.09)"; ctx.beginPath(); ctx.ellipse(1.1 * r * w, Y(-1.0 * r), 0.55 * r * w, 1.1 * r * h, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.beginPath(); ctx.ellipse(-0.55 * r * w, Y(-1.35 * r), 0.45 * r * w, 0.22 * r * h, -0.3, 0, TAU); ctx.fill();
  }
  ctx.restore();
  body(); ctx.strokeStyle = ince ? dk(ln, 0.82) : ln; ctx.lineWidth = lw * 0.8; ctx.stroke();
  ctx.strokeStyle = dk(ln, 0.74); ctx.lineWidth = lw * (ince ? 0.8 : 1.1); ctx.beginPath(); alin(); ctx.stroke();
  const yanTak = f => { ctx.save(); if (don > 0.02) ctx.scale(-1, 1); ctx.translate(-Math.abs(sD) * 0.45 * r, 0); f(); ctx.restore(); };   // kalem ve karanfil yakın yanda durur
  if (o.kalem && r > 3) yanTak(() => kalem(ctx, r, Y, w, lw));
  if (o.cicek && r > 3) yanTak(() => karanfil(ctx, r, Y, w, lw, o.t || 0));
  // sorguç: ortada tüy, altında altın yuvada yakut; baş dönünce alnın üstünde kalır
  if (o.plume && don) ctx.translate(sD * 1.2 * r * w, 0);
  if (o.plume && o.tuy) sorguc(ctx, r, Y(-1.22 * r), o, lw, detail, o.t || 0);
  else if (o.plume) {
    const pc = typeof o.plume === "string" ? o.plume : "#fbf7ee", px = 0, py = Y(-1.22 * r), sway = o.t ? Math.sin(o.t * 1.4) * 0.05 * r : 0;
    ctx.beginPath(); ctx.moveTo(px - 0.08 * r, py); ctx.bezierCurveTo(px - 0.38 * r, py - 0.9 * r, px - 0.1 * r + sway, py - 1.5 * r, px + 0.2 * r + sway, py - 1.95 * r);
    ctx.bezierCurveTo(px + 0.28 * r + sway, py - 1.3 * r, px + 0.24 * r, py - 0.6 * r, px + 0.08 * r, py); ctx.closePath();
    ctx.fillStyle = pc; ctx.fill(); ctx.strokeStyle = ln; ctx.lineWidth = lw * 0.7; ctx.stroke();
    if (detail) { ctx.beginPath(); ctx.moveTo(px, py - 0.05 * r); ctx.quadraticCurveTo(px - 0.08 * r, py - 1.0 * r, px + 0.16 * r + sway, py - 1.8 * r); ctx.stroke(); }
    E(ctx, "#b8862a", px + 0.01 * r, py + 0.05 * r, 0.25 * r, 0.25 * r); E(ctx, "#e8c27a", px, py + 0.03 * r, 0.2 * r, 0.2 * r); E(ctx, "#c0392b", px, py + 0.03 * r, 0.095 * r, 0.095 * r);
    if (detail) for (let i = 0; i < 6; i++) { const a = i * TAU / 6; E(ctx, "#fbf3dc", px + Math.cos(a) * 0.15 * r, py + 0.03 * r + Math.sin(a) * 0.15 * r, 0.025 * r, 0.025 * r); }
  }
  ctx.restore();
}
