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
// ---- Kolun yumuşak yolu (2.71): omuz başı yuvarlak, üst kol dirseğe doğru incelir, dirsek köşesiz döner, yenin ağzı hafif bombelidir.
// Noktalar kolun iki yanında: 0 omuz, 1 üst kolun ortası, 2 dirsek, 3 ön kolun ortası, 4 yen ağzı. Yan çizgiler de aynı noktalardan geçer.
function yanlar([sx, sy, ex, ey, wx, wy], [rs, re, rw]) {
  const au = Math.atan2(ey - sy, ex - sx), af = Math.atan2(wy - ey, wx - ex), b = Math.atan2(Math.sin(af - au), Math.cos(af - au)), am = au + b / 2, k = Math.min(1.25, 1 / Math.max(0.35, Math.cos(b / 2)));
  const yan = g => { const n = (a, q) => [Math.cos(a + g * Math.PI / 2) * q, Math.sin(a + g * Math.PI / 2) * q], dis = b * g < 0, U = n(au, rs), M = n(au, rs * 0.52 + re * 0.5), E = n(am, re * (dis ? k : Math.max(0.55, 1 - Math.abs(b) * 0.3))), F = n(af, re * 0.46 + rw * 0.52), W = n(af, rw);
    return [[sx + U[0], sy + U[1]], [sx + (ex - sx) * 0.52 + M[0], sy + (ey - sy) * 0.52 + M[1]], [ex + E[0], ey + E[1]], [ex + (wx - ex) * 0.52 + F[0], ey + (wy - ey) * 0.52 + F[1]], [wx + W[0], wy + W[1]]]; };
  return { A: yan(1), B: yan(-1), au, af, b };
}
// noktalardan geçen yumuşak çizgi: i0'dan i1'e (komşu noktalar eğimi belirler; parça parça çizilse de aynı eğri)
function egri(ctx, P, i0, i1, ilk) {
  const d = i1 > i0 ? 1 : -1, at = i => P[Math.max(0, Math.min(P.length - 1, i))]; if (ilk) ctx.moveTo(...at(i0));
  for (let i = i0; i !== i1; i += d) { const a = at(i - d), b = at(i), c = at(i + d), e = at(i + 2 * d); ctx.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]); }
}
// Kol: p = [omuz x,y, dirsek x,y, bilek x,y] · r = [omuz, dirsek, bilek yarıçapı]
// o: { fill, line, lw, trim, fuse (gövde yolu), shade, hand: { skin, len, pose, side, simple }, yen: kısa kolun altından çıkan iç kolun rengi, kolcak: bilekteki deri siper }
// Kol gövdeyle tek parçadır: gövdenin üstüne gelen üst kolda dış çizgi yoktur; koltuk altından dirseğe doğru yumuşak bir gölge ve incecik bir kıvrım belirir.
export function kol(ctx, p, r, o = {}) {
  const [sx, sy, ex, ey, wx, wy] = p, [rs, re, rw] = r, lw = o.lw || 1, Y = yanlar(p, r), { A, B, au, af: a, b } = Y, ca = Math.cos(a), sa = Math.sin(a), agiz = [wx + ca * rw * 0.34, wy + sa * rw * 0.34];
  const path = () => { ctx.beginPath(); egri(ctx, A, 0, 4, true); ctx.quadraticCurveTo(...agiz, ...B[4]); egri(ctx, B, 4, 0); ctx.arc(sx, sy, rs, au - Math.PI / 2, au + Math.PI / 2, true); ctx.closePath(); };
  const onKol = () => { ctx.beginPath(); ctx.arc(ex, ey, re * 0.97, 0, TAU); egri(ctx, A, 2, 4, true); ctx.quadraticCurveTo(...agiz, ...B[4]); egri(ctx, B, 4, 2); ctx.closePath(); };
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  const sol = (alfa, u0, u1) => { const g = ctx.createLinearGradient(sx, sy, ex, ey), c = renkUc(o.line || "#000"); g.addColorStop(Math.max(0, u0), `rgba(${c},0)`); g.addColorStop(Math.min(1, u1), `rgba(${c},${alfa})`); return g; };
  const ustYan = () => { ctx.beginPath(); egri(ctx, A, 0, 2, true); egri(ctx, B, 0, 2, true); };
  if (o.fuse && o.shade !== false) {   // kolun gövdeye değdiği yerde yumuşak gölge: koltuk altında başlar, bele doğru belirir
    ctx.save(); o.fuse(); ctx.clip(); for (const [w, q] of [[1.5, 0.05], [0.95, 0.06], [0.5, 0.08]]) { const g = ctx.createLinearGradient(sx, sy, ex, ey); g.addColorStop(0.22, "rgba(20,8,14,0)"); g.addColorStop(0.95, `rgba(20,8,14,${q})`); ctx.strokeStyle = g; ctx.lineWidth = rs * w; ustYan(); ctx.stroke(); ctx.strokeStyle = `rgba(20,8,14,${q})`; onKol(); ctx.stroke(); } ctx.restore();
  }
  const H = o.hand;
  const el = () => {
    if (H.simple) { ctx.fillStyle = H.skin; ctx.beginPath(); ctx.ellipse(wx + ca * H.len * 0.3, wy + sa * H.len * 0.3, H.len * 0.38, H.len * 0.3, a, 0, TAU); ctx.fill(); }
    else drawHand(ctx, wx - ca * H.len * 0.08, wy - sa * H.len * 0.08, a + (H.don || 0), H.len, H.pose || "rest", { skin: H.skin, side: H.side || 1 });
  };
  if (H) el();   // el yenin içinden çıkar: önce el, üstüne yen
  path(); ctx.strokeStyle = o.line; ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = o.fill; ctx.fill();
  if (o.fuse) {   // gövdenin üstünde kalan dış çizgi silinir, üst kol aynı kumaşın devamı olur; ön kolun çizgisi kalır
    ctx.save(); o.fuse(); ctx.clip(); ctx.strokeStyle = o.fill; ctx.lineWidth = lw * 2 + 1.4; ustYan(); ctx.arc(sx, sy, rs, au - Math.PI / 2, au + Math.PI / 2, true); ctx.stroke(); path(); ctx.fillStyle = o.fill; ctx.fill();
    ctx.lineWidth = lw * 1.15; ctx.strokeStyle = sol(0.85, 0.3, 0.92); ustYan(); ctx.stroke(); if (Math.abs(b) > 0.5) { ctx.strokeStyle = o.line; ctx.beginPath(); egri(ctx, A, 2, 4, true); egri(ctx, B, 2, 4, true); ctx.stroke(); } ctx.restore();
  }
  if (o.yen) icKol(ctx, p, r, o, lw, path, onKol);
  if (o.shade !== false) {
    ctx.save(); path(); ctx.clip(); const nx = -sa, ny = ca, k = ny >= 0 ? 1 : -1;
    // yuvarlaklık: alt yanda gölge, üst yanda ışık; omuzda yok ki gövdeden ayrı bir parça gibi durmasın
    if (o.alt !== false) for (const [w, q] of [[1.15, 0.05], [0.6, 0.06]]) { ctx.strokeStyle = `rgba(20,8,14,${q})`; ctx.lineWidth = re * w; ctx.beginPath(); ctx.moveTo(sx + (ex - sx) * 0.8 + nx * k * re, sy + (ey - sy) * 0.8 + ny * k * re); ctx.quadraticCurveTo(ex + nx * k * re, ey + ny * k * re, wx + nx * k * rw, wy + ny * k * rw); ctx.stroke(); }
    // dirsek içinde iki kısa kıvrım; kol düzken görünmez
    const u = au, q = b;
    if (Math.abs(q) > 0.35) { const m = Math.atan2(Math.sin(a) - Math.sin(u), Math.cos(a) - Math.cos(u));
      ctx.strokeStyle = "rgba(20,8,14,.22)"; ctx.lineWidth = Math.max(0.8, lw * 0.75);
      for (const v of [-0.35, 0.3]) { ctx.beginPath(); ctx.moveTo(ex + Math.cos(m + v) * re * 1.05, ey + Math.sin(m + v) * re * 1.05); ctx.quadraticCurveTo(ex + Math.cos(m) * re * 0.5, ey + Math.sin(m) * re * 0.5, ex + Math.cos(m + v * 3.4) * re * 0.3, ey + Math.sin(m + v * 3.4) * re * 0.3); ctx.stroke(); } }
    else if (rs > 6 && !o.yen) { ctx.strokeStyle = "rgba(20,8,14,.16)"; ctx.lineWidth = Math.max(0.7, lw * 0.7); for (const [v, w] of [[0.9, 0.5], [1.06, 0.7]]) { const x = sx + (ex - sx) * v, y = sy + (ey - sy) * v; ctx.beginPath(); ctx.moveTo(x - Math.sin(au) * re * 0.9, y + Math.cos(au) * re * 0.9); ctx.quadraticCurveTo(x + Math.cos(au) * re * 0.35, y + Math.sin(au) * re * 0.35, x + Math.sin(au) * re * w * 0.5, y - Math.cos(au) * re * w * 0.5); ctx.stroke(); } }
    ctx.restore();
  }
  if (o.des && o.des !== "cizgi" && o.des !== "serit") {   // desenli kaftanın kolu: üst kolda iki, ön kolda bir motif
    ctx.save(); path(); ctx.clip(); const m = rs * 0.72, yer = (x0, y0, x1, y1, k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
    motif(ctx, o.des, ...yer(sx, sy, ex, ey, o.yen ? 0.16 : 0.3), m, o.desR, 0); if (!o.yen) { motif(ctx, o.des, ...yer(sx, sy, ex, ey, 0.82), m, o.desR, 1); motif(ctx, o.des, ...yer(ex, ey, wx, wy, 0.42), m, o.desR, 0); } ctx.restore();
  }
  const serit = () => {   // yen ağzında şerit: ağzın bombesini izler
    const n = [-sa, ca], w = rw * 0.36, R = rw * 1.02; ctx.beginPath(); ctx.moveTo(wx + n[0] * R, wy + n[1] * R); ctx.quadraticCurveTo(...agiz, wx - n[0] * R, wy - n[1] * R); ctx.lineTo(wx - n[0] * R - ca * w, wy - n[1] * R - sa * w); ctx.quadraticCurveTo(agiz[0] - ca * w, agiz[1] - sa * w, wx + n[0] * R - ca * w, wy + n[1] * R - sa * w); ctx.closePath(); ctx.fillStyle = o.trim; ctx.fill();
  };
  if (H && !H.simple) {   // dirsek bükülü, el üst kolun önünde kalmışsa üst kol onu örtmüştür: eli ve bilekteki yeni öne yeniden çiz
    const ux = ex - sx, uy = ey - sy, k = cl(((wx - sx) * ux + (wy - sy) * uy) / (ux * ux + uy * uy || 1), 0, 1);
    if (Math.hypot(wx - sx - ux * k, wy - sy - uy * k) < rs + H.len * 0.9 && Math.abs(b) > 1.2) {
      el(); ctx.save(); ctx.beginPath(); ctx.arc(wx - ca * rw * 0.6, wy - sa * rw * 0.6, rw * 1.5, 0, TAU); ctx.clip(); onKol(); ctx.strokeStyle = o.line; ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = o.yen ? o.kolcak || o.yen : o.fill; ctx.fill(); ctx.restore();
    }
  }
  if (o.trim) serit();
  return { a, x: wx, y: wy };
}
const renkUc = h => h[0] === "#" ? [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(",") : (h.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).join(",");
function icKol(ctx, [sx, sy, ex, ey, wx, wy], [rs, re, rw], o, lw, path, onKol) {
  const ux = ex - sx, uy = ey - sy, U = Math.hypot(ux, uy) || 1, nx = -uy / U, ny = ux / U, K = 0.56, kx = sx + ux * K, ky = sy + uy * K, W = rs * 1.7, koyu = ton(o.yen, 0.62);
  ctx.save(); path(); ctx.clip(); ctx.fillStyle = o.yen; ctx.beginPath(); ctx.moveTo(kx + nx * W, ky + ny * W); ctx.quadraticCurveTo(kx + ux / U * rs * 0.3, ky + uy / U * rs * 0.3, kx - nx * W, ky - ny * W); ctx.lineTo(ex - nx * W + ux / U * re * 1.4, ey - ny * W + uy / U * re * 1.4); ctx.lineTo(ex + nx * W + ux / U * re * 1.4, ey + ny * W + uy / U * re * 1.4); ctx.closePath(); ctx.fill();
  const ag = (q, w, st) => { ctx.strokeStyle = st; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(kx + nx * W + ux / U * rs * q, ky + ny * W + uy / U * rs * q); ctx.quadraticCurveTo(kx + ux / U * rs * (q + 0.3), ky + uy / U * rs * (q + 0.3), kx - nx * W + ux / U * rs * q, ky - ny * W + uy / U * rs * q); ctx.stroke(); };
  ag(0.2, rs * 0.34, "rgba(0,0,0,.24)"); ag(0, rs * 0.24, o.trim || o.line); ctx.restore();
  ctx.save(); onKol(); ctx.fillStyle = o.yen; ctx.fill(); ctx.clip();
  const fx = wx - ex, fy = wy - ey, F = Math.hypot(fx, fy) || 1, px = -fy / F, py = fx / F, at = (k, q) => [ex + fx * k + px * q, ey + fy * k + py * q];
  ctx.strokeStyle = koyu; ctx.globalAlpha *= 0.5; ctx.lineWidth = lw * 0.8; for (const k of [0.12, 0.26]) { ctx.beginPath(); ctx.moveTo(...at(k, re)); ctx.quadraticCurveTo(...at(k + 0.08, 0), ...at(k, -re)); ctx.stroke(); } ctx.globalAlpha /= 0.5;
  if (o.kolcak) { ctx.fillStyle = o.kolcak; ctx.beginPath(); ctx.moveTo(...at(0.42, re * 1.3)); ctx.lineTo(...at(1.1, re * 1.3)); ctx.lineTo(...at(1.1, -re * 1.3)); ctx.lineTo(...at(0.42, -re * 1.3)); ctx.closePath(); ctx.fill(); ctx.strokeStyle = o.trim || "#c9a24a"; ctx.lineWidth = Math.max(0.8, re * 0.14); for (const k of [0.45, 0.94]) { ctx.beginPath(); ctx.moveTo(...at(k, re * 1.3)); ctx.lineTo(...at(k, -re * 1.3)); ctx.stroke(); } for (const k of [0.58, 0.7, 0.82]) { ctx.beginPath(); ctx.moveTo(...at(k - 0.03, re * 0.5)); ctx.lineTo(...at(k + 0.03, -re * 0.5)); ctx.stroke(); } }
  ctx.restore(); const buk = Math.abs(Math.atan2(ux * fy - uy * fx, ux * fx + uy * fy)); if (buk > 0.7) { onKol(); ctx.strokeStyle = o.line; ctx.globalAlpha *= 0.55; ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.globalAlpha /= 0.55; }   // yalnız bükülü kolda, üst kolun önüne gelince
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
// Arkadan görünen baş: ten, iki yanda kulak, sarığın altında kısacık tıraşlı ense saçı (yanlardan sarkan saç yoktur)
export function ense(ctx, x, y, r, ry, skin, sac = "#2a1a10") {
  if (/^#[0-9a-f]{6}$/i.test(sac) && parseInt(sac.slice(3, 5), 16) > 140) sac = ton(sac, 0.66);   // ak saç: tenle karışmasın, yüzsüz gibi durmasın
  const e = (f, a, b, p, q) => { ctx.fillStyle = f; ctx.beginPath(); ctx.ellipse(a, b, p, q, 0, 0, Math.PI * 2); ctx.fill(); };
  for (const k of [-1, 1]) e(ton(skin, k < 0 ? 0.9 : 0.78), x + k * r * 0.98, y + r * 0.12, r * 0.17, r * 0.27);
  ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = skin; ctx.fillRect(x - r, y - ry, r * 2, ry * 2);
  const A = ctx.globalAlpha; ctx.globalAlpha = A * 0.5; e(sac, x, y - ry * 0.2, r * 1.02, ry * 0.78); ctx.globalAlpha = A * 0.55; e(sac, x, y - ry * 0.22, r * 0.9, ry * 0.7);
  ctx.globalAlpha = A; ctx.strokeStyle = ton(skin, 0.72); ctx.lineWidth = Math.max(0.6, r * 0.05); ctx.beginPath(); for (const [q, k] of [[0.72, 0.42], [0.88, 0.5]]) { ctx.moveTo(x - r * k, y + ry * q); ctx.quadraticCurveTo(x, y + ry * (q + 0.07), x + r * k, y + ry * q); } ctx.stroke(); const g = ctx.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, "rgba(255,226,190,.1)"); g.addColorStop(0.45, "rgba(60,24,12,0)"); g.addColorStop(1, "rgba(50,20,12,.34)"); ctx.fillStyle = g; ctx.fillRect(x - r, y - ry, r * 2, ry * 2); ctx.restore();
}
