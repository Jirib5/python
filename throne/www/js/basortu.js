// Osmanlı hanımının başlığı (16. yüzyıl saray minyatürleri): alnı, kulakları ve boynu saran ince ak tülbent; üstünde
// altın şeritli hotoz; hotozun tepesinden omuzların ARKASINA, sırta dökülen örtü. Omuzlar ve kollar örtünün önünde kalır.
//  ortuArka  : sırta dökülen örtü (gövdeden önce çizilir)
//  ortuGerdan: boynu saran tülbentin yakaya giren kısmı (gövdeden sonra, kollardan önce)
//  basortuFront: yüz çerçevesi, hotoz ve örtünün tepeden inen ön kenarı (yüzden sonra)
// fx, hc: yüz merkezi · hr, ry: yüzün yarı eni ve yarı boyu
import { ton } from "./insan.js";
import { egikTak } from "./sarik.js";
import { gecis } from "./surat.js";
const TAU = Math.PI * 2, TUL = "#f8f3e8"; let GOL, GOL1;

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
// o.D: başın dönmüş düzeni (surat.js duzen); verilince yüz açıklığı, hotoz ve örtü başla birlikte döner
export function basortuFront(ctx, fx, hc, hr, ry, o = {}) {
  if (o.D) { ortuYuz(ctx, fx, hc, hr, o); return; }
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

// Dönmüş başta örtü: açıklık tenin üstünde izdüşürülür, uzak yanda yüzün dış çizgisini izler. Birim ölçek: r = 1
function ortuYuz(c, fx, hc, r, o) {
  if (!GOL) { GOL = gecis(9, 0.42, 0.24, 1.5); GOL1 = gecis(2, 0.24, 0.16, 1.2); }
  const D = o.D, k = D.yon, A = Math.min(1.5, D.A / 0.44), psi = Math.asin(D.si), s = D.Y.y, col = o.color || "#efe6d6", tul = o.tul || TUL, cap = o.cap, lw = (o.lw ?? Math.max(1, r * 0.05)) / r * ((o.R || r) > 13 ? 0.52 : 0.8), buyuk = (o.R || r) > 13;
  c.save(); c.translate(fx, hc); c.scale(r, r); c.lineJoin = c.lineCap = "round";
  // açıklık: yakın ve uzak yanağın arasına oturan yumuşak oval; çeneye doğru hafifçe uzak yana kayar
  const N = 30, L = [], orta = 0.2 * s, alt = D.H - orta - 0.03, vU = D.uzak(orta) - 0.045, vY = D.yakin(orta) + 0.13, cx = (vU + vY) / 2, rx = (vU - vY) / 2;
  for (let i = 0; i < N; i++) { const a = i / N * TAU, ca = Math.cos(a), sa = Math.sin(a), v = orta + sa * (sa < 0 ? 0.9 : alt), a1 = cx + rx * ca * (1 - 0.05 * sa) + (D.e(v) - D.e(orta)) * D.A * 0.5, b1 = D.uzak(v) - 0.03, n = 12; L.push([-k * Math.log(Math.exp(-n * a1) + Math.exp(-n * b1)) / n, D.yd(v)]); }
  const agiz = () => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; c.moveTo(...m(L[N - 1], L[0])); for (let i = 0; i < N; i++) c.quadraticCurveTo(...L[i], ...m(L[i], L[(i + 1) % N])); c.closePath(); };
  c.save(); c.beginPath(); agiz(); c.clip(); for (const [w, a] of buyuk ? GOL : GOL1) { c.strokeStyle = `rgba(90,40,20,${a.toFixed(3)})`; c.lineWidth = w; c.beginPath(); agiz(); c.stroke(); } c.restore();
  // ak tülbent: yüzü, çeneyi ve boynu saran ince bez
  const ak = (a = 0, b = TAU) => c.ellipse(0.03 * k * A, 0.03, 1.0, 1.17 * (0.3 + s * 0.7), 0, a, b);
  c.beginPath(); ak(); agiz(); c.fillStyle = tul; c.fill("evenodd");
  if (buyuk) { c.strokeStyle = ton(tul, 0.86); c.lineWidth = 0.02; for (const q of [0.075, 0.16]) { c.beginPath(); for (let i = 0; i < N; i++) { const [x, y] = L[i], n = Math.hypot(x + 0.02 * k, y - orta) || 1; if (x * k > 0.1 || y > 0.95) { c.moveTo(x, y); continue; } const X = x + (x - 0.1 * k) / n * q * 1.1, Yy = y + (y - orta) / n * q; if (i && L[i - 1][0] * k <= 0.1 && L[i - 1][1] <= 0.95) c.lineTo(X, Yy); else c.moveTo(X, Yy); } c.stroke(); } }
  c.strokeStyle = ton(tul, 0.76); c.lineWidth = lw * 0.9; c.beginPath(); agiz(); c.stroke();
  c.beginPath(); ak(-Math.PI * 0.14, Math.PI * 1.14); c.stroke();
  c.save(); egikTak(c, psi);
  if (cap) {   // hotoz: alından yükselen, tepesi yuvarlak kumaş başlık; altında sırma şerit
    const y0 = -0.64, y1 = -1.7, W = 0.95, by = x => y0 - 0.02 - 0.2 * Math.sqrt(Math.max(0, 1 - (x / W) ** 2));
    const g = () => { c.beginPath(); c.moveTo(-W, y0); c.bezierCurveTo(-W * 1.04, y0 - 0.5, -0.78, y1, 0, y1); c.bezierCurveTo(0.78, y1, W * 1.04, y0 - 0.5, W, y0); c.bezierCurveTo(W * 0.8, y0 - 0.15, W * 0.4, y0 - 0.2, 0, y0 - 0.2); c.bezierCurveTo(-W * 0.4, y0 - 0.2, -W * 0.8, y0 - 0.15, -W, y0); c.closePath(); };
    g(); c.fillStyle = cap; c.fill(); if (buyuk) { c.save(); g(); c.clip(); const q = c.createLinearGradient(-W, 0, W, 0); q.addColorStop(0, "rgba(0,0,0,.12)"); q.addColorStop(0.3, "rgba(255,255,255,.2)"); q.addColorStop(0.6, "rgba(255,255,255,0)"); q.addColorStop(1, "rgba(0,0,0,.3)"); c.fillStyle = q; c.fillRect(-W - 0.1, y1 - 0.1, 2 * W + 0.2, 1.4); c.restore(); }
    g(); c.strokeStyle = ton(cap, 0.55); c.lineWidth = lw; c.stroke();
    const bant = d => { c.beginPath(); c.moveTo(-W * 0.99, y0 - 0.06 - d); c.bezierCurveTo(-W * 0.8, y0 - 0.21 - d, -W * 0.4, y0 - 0.265 - d, 0, y0 - 0.265 - d); c.bezierCurveTo(W * 0.4, y0 - 0.265 - d, W * 0.8, y0 - 0.21 - d, W * 0.99, y0 - 0.06 - d); };
    bant(0); c.strokeStyle = "#8a6a2a"; c.lineWidth = 0.19; c.stroke(); c.strokeStyle = "#e3bd66"; c.lineWidth = 0.135; c.stroke();
    const nk = (x, y, q, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); };
    if (o.jewel) {
      for (let i = -4; i <= 4; i++) { const f = i * 0.34 + psi; if (Math.abs(f) > 1.36) continue; const x = Math.sin(f) * W; nk(x, by(x) - 0.055, 0.056 * (0.6 + 0.4 * Math.cos(f)), i % 2 ? "#b0222e" : "#fbf6ea"); }
      const x = Math.sin(psi) * W * 0.94; c.fillStyle = "#2a8f9a"; c.strokeStyle = "#e3bd66"; c.lineWidth = Math.max(lw, 0.035); c.beginPath(); c.ellipse(x, -1.27, 0.115, 0.145, 0, 0, TAU); c.fill(); c.stroke(); if (buyuk) nk(x - 0.03, -1.32, 0.026, "rgba(255,255,255,.7)");
    } else for (const f of [-0.5, 0, 0.5]) nk(Math.sin(f + psi) * W * 0.95, -1.28 + Math.abs(f) * 0.14, 0.05, "#e3bd66");
  }
  // örtü: tepeden iki yana iner; yakın yanda yanağın yanına gelir, uzak yanda başın ardına geçer
  const H = cap ? 1.84 : 1.34, tI = cap ? 1.56 : 1.02, yB = 1.17, n = A * 0.17, dis = q => [q * 0.94, -H, q * 1.25, -0.86, q * 1.27, 0.5], ic = (q, kay) => [q * (0.98 - kay), 0.7, q * (1.05 - kay), 0.1, q * (1.0 - kay), -0.44], ust = (q, kay) => cap ? [q * (0.95 - kay * 0.9), -1.1, q * (0.66 - kay * 0.4), -tI, 0, -tI] : [q * (0.95 - kay), -0.76, q * 0.58, -tI, 0, -tI];
  const kl = k > 0 ? n : 0, kr = k > 0 ? 0 : n;   // sol ve sağ iç kenarın öne kayışı
  const icYol = ilk => { const a = ic(-1, kl), b = ust(-1, kl), e = ic(1, kr), f = ust(1, kr); c[ilk](-1.14, yB); c.bezierCurveTo(...a); c.bezierCurveTo(...b); c.bezierCurveTo(f[2], f[3], f[0], f[1], e[4], e[5]); c.bezierCurveTo(e[2], e[3], e[0], e[1], 1.14, yB); };
  c.restore(); c.save(); egikTak(c, psi * 0.5);
  const p = () => { c.beginPath(); icYol("moveTo"); c.lineTo(1.27, 0.5); c.bezierCurveTo(1.25, -0.86, 0.94, -H, 0, -H); c.bezierCurveTo(...dis(-1)); c.closePath(); };
  p(); c.fillStyle = col; c.fill();
  if (buyuk) { c.save(); p(); c.clip(); c.strokeStyle = ton(col, 0.82); c.lineWidth = 0.025; for (const q of [-1, 1]) for (const [a, b] of [[1.1, 0.55], [1.18, 0.8]]) { c.beginPath(); c.moveTo(q * b * 0.5, -H + 0.06); c.bezierCurveTo(q * (b + 0.2), -H * 0.86, q * a, -0.7, q * a, 1.0); c.stroke(); } c.restore(); }
  c.strokeStyle = ton(col, 0.7); c.lineWidth = lw; c.beginPath(); icYol("moveTo"); c.stroke(); c.beginPath(); c.moveTo(0, -H); c.bezierCurveTo(...dis(-1)); c.moveTo(0, -H); c.bezierCurveTo(...dis(1)); c.stroke();
  c.restore(); c.restore();
}
