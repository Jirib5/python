// Osmanlı hanımının başlığı (16. yüzyıl saray minyatürleri): alnı, kulakları ve boynu saran ince ak tülbent; üstünde
// altın şeritli hotoz; hotozun tepesinden omuzların ARKASINA, sırta dökülen örtü. Omuzlar ve kollar örtünün önünde kalır.
//  ortuArka  : sırta dökülen örtü (gövdeden önce çizilir)
//  ortuGerdan: boynu saran tülbentin yakaya giren kısmı (gövdeden sonra, kollardan önce)
//  basortuFront: yüz çerçevesi, hotoz ve örtünün tepeden inen ön kenarı (yüzden sonra)
// fx, hc: yüz merkezi · hr, ry: yüzün yarı eni ve yarı boyu
import { ton } from "./insan.js";
const TAU = Math.PI * 2, TUL = "#f8f3e8";

// o: { color, sh: omuz yarı genişliği, shY: omuz hizası, drop: omuzdan sonra sırtta inen boy, sway: uçların salınımı, lw }
export function ortuArka(ctx, fx, hc, hr, ry, o = {}) {
  const col = o.color || "#efe6d6", sh = o.sh ?? hr * 2.1, shY = o.shY ?? hc + ry * 1.5, D = o.drop ?? ry * 4, lw = o.lw ?? Math.max(1, hr * 0.06), sw = o.sway || 0, L = o.lean || 0, S1 = sh * (o.on || 1);   // on: yandan bakışta öndeki yarı daralır
  const p = () => { ctx.beginPath(); ctx.moveTo(fx, hc - ry * 1.62);
    ctx.bezierCurveTo(fx + hr * 1.15, hc - ry * 1.62, fx + hr * 1.3, hc - ry * 0.5, fx + hr * 1.32, hc + ry * 0.45);
    ctx.bezierCurveTo(fx + hr * 1.36, shY - ry * 0.2, fx + S1 * 0.9, shY + ry * 0.15, fx + S1 * 1.02, shY + D * 0.45);
    ctx.quadraticCurveTo(fx + S1 * 1.06, shY + D * 0.8, fx + S1 * 0.92 + sw, shY + D);
    ctx.quadraticCurveTo(fx + sw * 0.5, shY + D * 1.08, fx - sh * 0.92 - L + sw, shY + D * 0.98);
    ctx.quadraticCurveTo(fx - sh * 1.06 - L * 0.8, shY + D * 0.8, fx - sh * 1.02 - L * 0.35, shY + D * 0.45);
    ctx.bezierCurveTo(fx - sh * 0.9, shY + ry * 0.15, fx - hr * 1.36, shY - ry * 0.2, fx - hr * 1.32, hc + ry * 0.45);
    ctx.bezierCurveTo(fx - hr * 1.3, hc - ry * 0.5, fx - hr * 1.15, hc - ry * 1.62, fx, hc - ry * 1.62); ctx.closePath(); };
  ctx.save(); ctx.lineJoin = "round"; p(); ctx.strokeStyle = ton(col, 0.62); ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = ton(col, 0.9); ctx.fill();
  p(); ctx.clip(); ctx.strokeStyle = ton(col, 0.76); ctx.lineWidth = lw;
  for (const k of [-1, 1]) for (const u of [0.55, 0.85]) { ctx.beginPath(); ctx.moveTo(fx + k * hr * 1.2, hc + ry * 0.7); ctx.bezierCurveTo(fx + k * hr * 1.3, shY, fx + k * sh * u, shY + D * 0.3, fx + k * sh * u + (k < 0 ? -L * 0.7 : 0) + sw, shY + D); ctx.stroke(); }
  ctx.restore();
}

export function ortuGerdan(ctx, fx, hc, hr, ry, o = {}) {
  const shY = o.shY ?? hc + ry * 1.5, lw = o.lw ?? Math.max(1, hr * 0.05), w = o.w ?? hr * 0.72, d = o.d ?? ry * 1.1, c = o.tul || TUL;
  ctx.save(); ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(fx - hr * 0.86, hc + ry * 0.35);
  ctx.bezierCurveTo(fx - hr * 0.72, hc + ry * 0.95, fx - w * 0.95, shY - ry * 0.35, fx - w, shY);
  ctx.quadraticCurveTo(fx - w * 0.6, shY + d * 0.65, fx, shY + d); ctx.quadraticCurveTo(fx + w * 0.6, shY + d * 0.65, fx + w, shY);
  ctx.bezierCurveTo(fx + w * 0.95, shY - ry * 0.35, fx + hr * 0.72, hc + ry * 0.95, fx + hr * 0.86, hc + ry * 0.35); ctx.closePath();
  ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = ton(c, 0.72); ctx.lineWidth = lw; ctx.stroke(); ctx.clip();
  ctx.fillStyle = "rgba(70,40,20,.13)"; ctx.beginPath(); ctx.ellipse(fx, hc + ry * 1.12, hr * 0.8, ry * 0.26, 0, 0, TAU); ctx.fill();   // çenenin gölgesi
  ctx.strokeStyle = ton(c, 0.84); for (const u of [0.25, 0.7]) { ctx.beginPath(); ctx.moveTo(fx - w, shY - ry * 0.2 + d * u * 0.3); ctx.quadraticCurveTo(fx, shY + d * (0.1 + u * 0.75), fx + w, shY - ry * 0.2 + d * u * 0.3); ctx.stroke(); }
  ctx.restore();
}

// o: { color (örtü), cap: hotoz rengi (false: hotozsuz, örtü doğrudan başta), jewel, lw, tul }
export function basortuFront(ctx, fx, hc, hr, ry, o = {}) {
  const col = o.color || "#efe6d6", lw = o.lw ?? Math.max(1, hr * 0.05), tul = o.tul || TUL, cap = o.cap;
  const oy = hc + ry * 0.06, orx = hr * 0.88, ory = ry * 0.93, H = cap ? 1.62 : 1.24;
  ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.save(); ctx.beginPath(); ctx.ellipse(fx, oy, orx, ory, 0, 0, TAU); ctx.clip(); ctx.strokeStyle = "rgba(90,40,20,.18)"; ctx.lineWidth = hr * 0.16; ctx.stroke(); ctx.restore();
  // ak tülbent: yüzü saran ince çerçeve
  const ring = () => { ctx.beginPath(); ctx.ellipse(fx, hc + ry * 0.02, hr * 1.12, ry * 1.13, 0, 0, TAU); ctx.ellipse(fx, oy, orx, ory, 0, 0, TAU); };
  ring(); ctx.fillStyle = tul; ctx.fill("evenodd");
  ctx.strokeStyle = ton(tul, 0.7); ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(fx, oy, orx, ory, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(fx, hc + ry * 0.02, hr * 1.12, ry * 1.13, 0, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
  if (cap) {   // hotoz: alından yükselen, tepesi yuvarlak kumaş başlık; altında sırma şerit
    const y0 = hc - ry * 0.66, y1 = hc - ry * 1.52;
    ctx.beginPath(); ctx.moveTo(fx - hr * 0.98, y0); ctx.bezierCurveTo(fx - hr * 1.02, y0 - ry * 0.45, fx - hr * 0.8, y1, fx, y1); ctx.bezierCurveTo(fx + hr * 0.8, y1, fx + hr * 1.02, y0 - ry * 0.45, fx + hr * 0.98, y0); ctx.quadraticCurveTo(fx, y0 - ry * 0.34, fx - hr * 0.98, y0); ctx.closePath();
    ctx.fillStyle = cap; ctx.fill(); ctx.strokeStyle = ton(cap, 0.55); ctx.stroke();
    ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = ry * 0.17; ctx.beginPath(); ctx.moveTo(fx - hr * 0.9, y0 - ry * 0.05); ctx.quadraticCurveTo(fx, y0 - ry * 0.36, fx + hr * 0.9, y0 - ry * 0.05); ctx.stroke();
    ctx.strokeStyle = "#e3bd66"; ctx.lineWidth = ry * 0.12; ctx.stroke();
    if (o.jewel) {
      for (let i = -3; i <= 3; i++) { const u = i / 3.4; ctx.fillStyle = i % 2 ? "#b0222e" : "#fbf6ea"; ctx.beginPath(); ctx.arc(fx + u * hr * 0.88, y0 - ry * (0.205 - 0.15 * u * u), hr * 0.055, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#2a8f9a"; ctx.strokeStyle = "#e3bd66"; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(fx, hc - ry * 1.12, hr * 0.12, ry * 0.13, 0, 0, TAU); ctx.fill(); ctx.stroke();
    } else { ctx.fillStyle = "#e3bd66"; for (const u of [-0.42, 0, 0.42]) { ctx.beginPath(); ctx.arc(fx + u * hr, hc - ry * (1.16 - Math.abs(u) * 0.12), hr * 0.05, 0, TAU); ctx.fill(); } }
  }
  // örtü: tepeden iki yana iner, yanakların yanından omuzların arkasına geçer
  const out = k => [fx + k * hr * 0.98, hc - ry * H, fx + k * hr * 1.32, hc - ry * 0.75, fx + k * hr * 1.33, hc + ry * 0.45];
  const topI = cap ? 1.38 : 0.98, x1 = hr * 1.2, yB = hc + ry * 1.02;
  ctx.beginPath(); ctx.moveTo(fx, hc - ry * H); ctx.bezierCurveTo(...out(1)); ctx.lineTo(fx + x1, yB);
  ctx.bezierCurveTo(fx + hr * 1.02, hc + ry * 0.62, fx + hr * 1.13, hc + ry * 0.1, fx + hr * 1.08, hc - ry * 0.4); ctx.bezierCurveTo(fx + hr * 1.02, hc - ry * 1.0, fx + hr * 0.7, hc - ry * topI, fx, hc - ry * topI);
  ctx.bezierCurveTo(fx - hr * 0.7, hc - ry * topI, fx - hr * 1.02, hc - ry * 1.0, fx - hr * 1.08, hc - ry * 0.4); ctx.bezierCurveTo(fx - hr * 1.13, hc + ry * 0.1, fx - hr * 1.02, hc + ry * 0.62, fx - x1, yB);
  const l = out(-1); ctx.lineTo(l[4], l[5]); ctx.bezierCurveTo(l[2], l[3], l[0], l[1], fx, hc - ry * H); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  ctx.strokeStyle = ton(col, 0.66); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(fx - x1, yB); ctx.bezierCurveTo(fx - hr * 1.02, hc + ry * 0.62, fx - hr * 1.13, hc + ry * 0.1, fx - hr * 1.08, hc - ry * 0.4); ctx.bezierCurveTo(fx - hr * 1.02, hc - ry * 1.0, fx - hr * 0.7, hc - ry * topI, fx, hc - ry * topI);
  ctx.bezierCurveTo(fx + hr * 0.7, hc - ry * topI, fx + hr * 1.02, hc - ry * 1.0, fx + hr * 1.08, hc - ry * 0.4); ctx.bezierCurveTo(fx + hr * 1.13, hc + ry * 0.1, fx + hr * 1.02, hc + ry * 0.62, fx + x1, yB); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(l[4], l[5]); ctx.bezierCurveTo(l[2], l[3], l[0], l[1], fx, hc - ry * H); ctx.bezierCurveTo(...out(1)); ctx.stroke();
  ctx.restore();
}
