// İnsan gövdesinin ortak parçaları: kol, bacak, ayak. Bütün çizerler (ayaktaki, oturan, konuşan, hamamdaki) bunları kullanır.
// Kural: kol gövdeye yapıştırılmaz. Omuz başı yuvarlaktır, kol gövdeyle aynı kumaş dolgusunu kullanır ve
// omuz çevresindeki dış çizgi gövdenin içinde silinir (fuse); böylece omuz ile gövde tek parça olur.
import { drawHand } from "./el.js";
import { motif } from "./kumasdesen.js";

const TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export function ton(hex, k) {
  const c = v => cl(Math.round(v * k), 0, 255);
  if (hex[0] !== "#") return `rgb(${(hex.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(v => c(+v)).join(",")})`;
  const n = parseInt(hex.slice(1), 16); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
// Ayaktaki insanın kol ölçüsü (boyun katı): omuz ekleminin yeri, üst kol, ön kol
export const KOL = { x: 0.112, y: -0.755, ust: 0.165, on: 0.155 };
// Kumaş dolgusu: ışık soldan. Gövde ile kol aynı dolguyu kullanınca aralarında renk farkı kalmaz.
export function kumas(ctx, robe, x0, x1) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, ton(robe, 1.06)); g.addColorStop(0.5, ton(robe, 1)); g.addColorStop(1, ton(robe, 0.8)); return g;
}
// İki yuvarlak eklemi birleştiren etli parça (daralan kapsül). flat: ucu düz kesilir (yen ağzı)
export function kapsul(ctx, x0, y0, r0, x1, y1, r1, flat = false) {
  const d = Math.hypot(x1 - x0, y1 - y0) || 0.001, a = Math.atan2(y1 - y0, x1 - x0), b = Math.acos(cl((r0 - r1) / d, -1, 1));
  ctx.moveTo(x0 + Math.cos(a + b) * r0, y0 + Math.sin(a + b) * r0); ctx.arc(x0, y0, r0, a + b, a - b + TAU);
  if (flat) { ctx.lineTo(x1 + Math.cos(a - Math.PI / 2) * r1, y1 + Math.sin(a - Math.PI / 2) * r1); ctx.lineTo(x1 + Math.cos(a + Math.PI / 2) * r1, y1 + Math.sin(a + Math.PI / 2) * r1); }
  else ctx.arc(x1, y1, r1, a - b, a + b);
  ctx.closePath();
}
// Kol: p = [omuz x,y, dirsek x,y, bilek x,y] · r = [omuz, dirsek, bilek yarıçapı]
// o: { fill, line, lw, trim, fuse (gövde yolu), shade, hand: { skin, len, pose, side, simple }, yen: kısa kolun altından çıkan iç kolun rengi, kolcak: bilekteki deri siper }
export function kol(ctx, p, r, o = {}) {
  const [sx, sy, ex, ey, wx, wy] = p, [rs, re, rw] = r, lw = o.lw || 1, a = Math.atan2(wy - ey, wx - ex);
  const path = () => { ctx.beginPath(); kapsul(ctx, sx, sy, rs, ex, ey, re); kapsul(ctx, ex, ey, re, wx, wy, rw, true); };
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  if (o.fuse && o.shade !== false) {   // kolun gövdeye düşürdüğü yumuşak gölge
    ctx.save(); o.fuse(); ctx.clip(); ctx.translate(rs * 0.12, rs * 0.3); path(); ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fill(); ctx.restore();
  }
  const H = o.hand;
  const el = () => {
    if (H.simple) { ctx.fillStyle = H.skin; ctx.beginPath(); ctx.ellipse(wx + Math.cos(a) * H.len * 0.3, wy + Math.sin(a) * H.len * 0.3, H.len * 0.38, H.len * 0.3, a, 0, TAU); ctx.fill(); }
    else drawHand(ctx, wx - Math.cos(a) * H.len * 0.08, wy - Math.sin(a) * H.len * 0.08, a, H.len, H.pose || "rest", { skin: H.skin, side: H.side || 1 });
  };
  if (H) el();   // el yenin içinden çıkar: önce el, üstüne yen
  path(); ctx.strokeStyle = o.line; ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = o.fill; ctx.fill();
  if (o.yen) icKol(ctx, p, r, o, lw);
  if (o.fuse) {   // omuz başı gövdeye kaynar: gövdenin içinde kalan dış çizgi silinir
    ctx.save(); o.fuse(); ctx.clip(); ctx.beginPath(); ctx.arc(sx, sy, rs * (o.fuseR || 1.42), 0, TAU); ctx.fillStyle = o.fill; ctx.fill(); ctx.restore();
  }
  if (o.shade !== false) {
    ctx.save(); path(); ctx.clip();
    // alt kenar gölgesi dirsekten bileğe; omuzda yok ki yama gibi görünmesin
    const nx = -Math.sin(a), ny = Math.cos(a), k = ny >= 0 ? 1 : -1;
    ctx.strokeStyle = o.alt === false ? "rgba(0,0,0,0)" : "rgba(0,0,0,.1)"; ctx.lineWidth = re * 1.1; ctx.beginPath();
    ctx.moveTo(sx + (ex - sx) * 0.75 + nx * k * re * 0.9, sy + (ey - sy) * 0.75 + ny * k * re * 0.9); ctx.lineTo(ex + nx * k * re * 0.95, ey + ny * k * re * 0.95); ctx.lineTo(wx + nx * k * rw * 0.95, wy + ny * k * rw * 0.95); ctx.stroke();
    // dirsek içinde iki kısa kıvrım; kol düzken görünmez
    const u = Math.atan2(ey - sy, ex - sx), q = Math.atan2(Math.sin(a - u), Math.cos(a - u));
    if (Math.abs(q) > 0.35) { const m = Math.atan2(Math.sin(a) - Math.sin(u), Math.cos(a) - Math.cos(u));
      ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = Math.max(1, lw * 0.8);
      for (const v of [-0.35, 0.3]) { ctx.beginPath(); ctx.moveTo(ex + Math.cos(m + v) * re * 1.05, ey + Math.sin(m + v) * re * 1.05); ctx.quadraticCurveTo(ex + Math.cos(m) * re * 0.5, ey + Math.sin(m) * re * 0.5, ex + Math.cos(m + v * 3.4) * re * 0.3, ey + Math.sin(m + v * 3.4) * re * 0.3); ctx.stroke(); } }
    ctx.restore();
  }
  if (o.des && o.des !== "cizgi" && o.des !== "serit") {   // desenli kaftanın kolu: üst kolda iki, ön kolda bir motif
    ctx.save(); path(); ctx.clip(); const b = rs * 0.72, yer = (x0, y0, x1, y1, k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
    motif(ctx, o.des, ...yer(sx, sy, ex, ey, o.yen ? 0.16 : 0.3), b, o.desR, 0); if (!o.yen) { motif(ctx, o.des, ...yer(sx, sy, ex, ey, 0.82), b, o.desR, 1); motif(ctx, o.des, ...yer(ex, ey, wx, wy, 0.42), b, o.desR, 0); } ctx.restore();
  }
  if (H && !H.simple) {   // dirsek bükülü, el üst kolun önünde kalmışsa üst kol onu örtmüştür: eli ve bilekteki yeni öne yeniden çiz
    const ux = ex - sx, uy = ey - sy, k = cl(((wx - sx) * ux + (wy - sy) * uy) / (ux * ux + uy * uy || 1), 0, 1);
    if (Math.hypot(wx - sx - ux * k, wy - sy - uy * k) < rs + H.len * 0.9 && Math.abs(Math.atan2(Math.sin(a - Math.atan2(uy, ux)), Math.cos(a - Math.atan2(uy, ux)))) > 1.2) {
      el(); ctx.save(); ctx.beginPath(); ctx.arc(wx - Math.cos(a) * rw * 0.6, wy - Math.sin(a) * rw * 0.6, rw * 1.5, 0, TAU); ctx.clip(); ctx.beginPath(); kapsul(ctx, ex, ey, re, wx, wy, rw, true); ctx.strokeStyle = o.line; ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = o.yen ? o.kolcak || o.yen : o.fill; ctx.fill(); ctx.restore();
    }
  }
  if (o.trim) {   // yen ağzında şerit
    const c = Math.cos(a), n = Math.sin(a), w = rw * 0.34, R = rw;
    ctx.beginPath(); ctx.moveTo(wx - n * R, wy + c * R); ctx.lineTo(wx + n * R, wy - c * R); ctx.lineTo(wx + n * R - c * w, wy - c * R - n * w); ctx.lineTo(wx - n * R - c * w, wy + c * R - n * w); ctx.closePath(); ctx.fillStyle = o.trim; ctx.fill();
  }
  return { a, x: wx, y: wy };
}
function icKol(ctx, [sx, sy, ex, ey, wx, wy], [rs, re, rw], o, lw) {
  const ux = ex - sx, uy = ey - sy, U = Math.hypot(ux, uy) || 1, nx = -uy / U, ny = ux / U, K = 0.56, kx = sx + ux * K, ky = sy + uy * K, W = rs * 1.7, koyu = ton(o.yen, 0.62);
  ctx.save(); ctx.beginPath(); kapsul(ctx, sx, sy, rs, ex, ey, re); ctx.clip(); ctx.fillStyle = o.yen; ctx.beginPath(); ctx.moveTo(kx + nx * W, ky + ny * W); ctx.lineTo(kx - nx * W, ky - ny * W); ctx.lineTo(ex - nx * W + ux / U * re * 1.4, ey - ny * W + uy / U * re * 1.4); ctx.lineTo(ex + nx * W + ux / U * re * 1.4, ey + ny * W + uy / U * re * 1.4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.24)"; ctx.lineWidth = rs * 0.34; ctx.beginPath(); ctx.moveTo(kx + nx * W + ux / U * rs * 0.2, ky + ny * W + uy / U * rs * 0.2); ctx.lineTo(kx - nx * W + ux / U * rs * 0.2, ky - ny * W + uy / U * rs * 0.2); ctx.stroke();
  ctx.strokeStyle = o.trim || o.line; ctx.lineWidth = rs * 0.24; ctx.beginPath(); ctx.moveTo(kx + nx * W, ky + ny * W); ctx.lineTo(kx - nx * W, ky - ny * W); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.beginPath(); kapsul(ctx, ex, ey, re, wx, wy, rw, true); ctx.fillStyle = o.yen; ctx.fill(); ctx.clip();
  const fx = wx - ex, fy = wy - ey, F = Math.hypot(fx, fy) || 1, px = -fy / F, py = fx / F, at = (k, q) => [ex + fx * k + px * q, ey + fy * k + py * q];
  ctx.strokeStyle = koyu; ctx.globalAlpha *= 0.5; ctx.lineWidth = lw * 0.8; for (const k of [0.12, 0.26]) { ctx.beginPath(); ctx.moveTo(...at(k, re)); ctx.quadraticCurveTo(...at(k + 0.08, 0), ...at(k, -re)); ctx.stroke(); } ctx.globalAlpha /= 0.5;
  if (o.kolcak) { ctx.fillStyle = o.kolcak; ctx.beginPath(); ctx.moveTo(...at(0.42, re * 1.3)); ctx.lineTo(...at(0.97, re * 1.3)); ctx.lineTo(...at(0.97, -re * 1.3)); ctx.lineTo(...at(0.42, -re * 1.3)); ctx.closePath(); ctx.fill(); ctx.strokeStyle = o.trim || "#c9a24a"; ctx.lineWidth = Math.max(0.8, re * 0.14); for (const k of [0.45, 0.94]) { ctx.beginPath(); ctx.moveTo(...at(k, re * 1.3)); ctx.lineTo(...at(k, -re * 1.3)); ctx.stroke(); } for (const k of [0.58, 0.7, 0.82]) { ctx.beginPath(); ctx.moveTo(...at(k - 0.03, re * 0.5)); ctx.lineTo(...at(k + 0.03, -re * 0.5)); ctx.stroke(); } }
  ctx.restore(); const buk = Math.abs(Math.atan2(ux * fy - uy * fx, ux * fx + uy * fy)); if (buk > 0.7) { ctx.beginPath(); kapsul(ctx, ex, ey, re, wx, wy, rw, true); ctx.strokeStyle = o.line; ctx.globalAlpha *= 0.55; ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.globalAlpha /= 0.55; }   // yalnız bükülü kolda, üst kolun önüne gelince
}
// Dirseğin yeri (ters kinematik). side: 1 sağ kol, -1 sol kol, 0 yandan görünüş (dirsek hep geride).
// Karşıdan bakışta: el öne/ortaya gelince dirsek dışa açılır, el yana açılınca dirsek gövdenin yanında kalır.
export function dirsek(sx, sy, hx, hy, LU, LF, side = 0) {
  let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 0.001; const max = (LU + LF) * 0.985, min = Math.abs(LU - LF) + (LU + LF) * 0.12;
  if (d > max) { dx *= max / d; dy *= max / d; d = max; } else if (d < min) d = min;
  const m = side < 0 ? -1 : 1, phi = Math.atan2(dx * m, dy), al = Math.acos(cl((LU * LU + d * d - LF * LF) / (2 * LU * d), -1, 1));
  const at = a => [Math.sin(a) * LU, Math.cos(a) * LU], ic = at(phi - al), dis = at(phi + al);
  let k = 0;
  if (side) { ic[0] = Math.max(ic[0], -LU * 0.05); k = cl(0.5 - dx * m / (LU * 0.7), 0, 1); k = k * k * (3 - 2 * k); }
  const e = [ic[0] + (dis[0] - ic[0]) * k, ic[1] + (dis[1] - ic[1]) * k];
  return [sx + e[0] * m, sy + e[1], sx + dx, sy + dy];
}
// Karşıdan görünen ayak: burnu dışa ve öne bakan pabuç, üstünde şalvarın büzgülü paçası
export function ayakOn(ctx, x, y, s, side, pabuc, salvar, detail) {
  const ln = ton(pabuc, 0.55), lw = Math.max(0.8, s * 0.006);
  ctx.save(); ctx.translate(x, y); ctx.scale(side, 1);
  if (detail) { ctx.beginPath(); kapsul(ctx, 0, -s * 0.1, s * 0.04, s * 0.002, -s * 0.034, s * 0.024); ctx.strokeStyle = ton(salvar, 0.62); ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = salvar; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-s * 0.024, -s * 0.03); ctx.bezierCurveTo(-s * 0.036, -s * 0.012, -s * 0.026, s * 0.006, 0, s * 0.01);
  ctx.bezierCurveTo(s * 0.026, s * 0.016, s * 0.058, s * 0.014, s * 0.058, s * 0.002); ctx.bezierCurveTo(s * 0.056, -s * 0.012, s * 0.034, -s * 0.018, s * 0.026, -s * 0.032); ctx.quadraticCurveTo(0, -s * 0.042, -s * 0.024, -s * 0.03); ctx.closePath();
  ctx.fillStyle = pabuc; ctx.fill(); ctx.strokeStyle = ln; ctx.lineWidth = lw; ctx.stroke();
  if (detail) { ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.beginPath(); ctx.moveTo(-s * 0.008, -s * 0.014); ctx.quadraticCurveTo(s * 0.014, -s * 0.004, s * 0.042, -s * 0.001); ctx.stroke(); }
  ctx.restore();
}
