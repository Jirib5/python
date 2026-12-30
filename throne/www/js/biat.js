// biat.js (2.71): yandan görünen, öne eğilen ve diz çöken insan: padişahın eteğini öpen paşa, arzuhalini uzatan köylü.
// egilen(c, x, y, s, o): (x, y) bastığı yer · s ayaktaki boyu · o: hareket.js kisi() görünüşü · o.q 0 ayakta → 1 dizlerinin üstünde · o.b gövdenin öne eğimi (radyan)
//   o.bas başın gövdeye göre ek eğimi · o.dir yönü · o.el, o.el2 yakın ve uzak elin tuttuğu yer (s birimi, kendi yönünde) · o.poz elin duruşu
// yanBas(c, x, y, r, a, o): yandan baş (sağa bakar), a kadar öne eğik; sakal eğilince yere doğru sarkar
import { ton, kol, kapsul } from "./insan.js";
import { baslikCiz, baslikArkasi, VEZIR } from "./basliklar.js";
import { drawSarik } from "./sarik.js";
import { RANK } from "./life.js";
import { kumasDeseni } from "./kumasdesen.js";

const ara = (a, b, k) => a + (b - a) * k, sac = o => { const h = typeof o.beard === "string" && o.beard[0] === "#" ? o.beard : "#2a1a10", n = parseInt(h.slice(1), 16); return `${n >> 16},${(n >> 8) & 255},${n & 255}`; };
export function yanBas(c, x, y, r, a, o = {}) {
  const C = Math.cos(a), N = Math.sin(a), R = (u, v) => [x + (u * C - v * N) * r, y + (u * N + v * C) * r], skin = o.skin || "#d8a884", lw = Math.max(0.6, r * 0.055), ln = ton(skin, 0.58), hat = o.hat || "sarik";
  c.save(); c.lineJoin = c.lineCap = "round";
  c.save(); c.translate(x, y); c.rotate(a); baslikArkasi(c, hat, 0, 0, r, { cap: o.hatColor }); c.restore();
  // yüz: alın, burun, dudak, çene
  c.beginPath(); c.moveTo(...R(-0.3, -1)); c.bezierCurveTo(...R(0.4, -1.12), ...R(0.86, -0.86), ...R(0.9, -0.34)); c.quadraticCurveTo(...R(0.86, -0.2), ...R(0.95, -0.06)); c.quadraticCurveTo(...R(1.12, 0.12), ...R(1.22, 0.3)); c.quadraticCurveTo(...R(1.2, 0.42), ...R(0.98, 0.42));
  c.quadraticCurveTo(...R(1.02, 0.5), ...R(1.05, 0.56)); c.quadraticCurveTo(...R(1.04, 0.64), ...R(0.96, 0.65)); c.quadraticCurveTo(...R(1.03, 0.72), ...R(0.95, 0.8)); c.quadraticCurveTo(...R(0.98, 1.02), ...R(0.76, 1.08)); c.quadraticCurveTo(...R(0.3, 1.06), ...R(-0.16, 0.74)); c.bezierCurveTo(...R(-0.6, 0.56), ...R(-0.94, 0.2), ...R(-0.9, -0.3)); c.quadraticCurveTo(...R(-0.8, -0.86), ...R(-0.3, -1)); c.closePath();
  const g = c.createLinearGradient(...R(0.9, -0.3), ...R(-0.7, 0.5)); g.addColorStop(0, ton(skin, 1.05)); g.addColorStop(1, ton(skin, 0.84)); c.fillStyle = g; c.fill(); c.strokeStyle = ln; c.lineWidth = lw; c.stroke();
  c.fillStyle = "rgba(196,80,60,.16)"; c.beginPath(); c.arc(...R(0.5, 0.3), r * 0.3, 0, 7); c.fill();
  // ense: kısa tıraşlı saç
  { const k = sac(o); c.save(); c.clip(); const G = c.createLinearGradient(...R(-0.9, -0.1), ...R(-0.02, 0.1)); G.addColorStop(0, `rgba(${k},.6)`); G.addColorStop(0.7, `rgba(${k},.42)`); G.addColorStop(1, `rgba(${k},0)`); c.fillStyle = G; c.beginPath(); c.ellipse(...R(-0.6, -0.12), r * 0.66, r * 0.62, a, 0, 7); c.fill(); c.restore(); }
  // kulak
  c.fillStyle = ton(skin, 0.94); c.beginPath(); c.ellipse(...R(-0.12, 0.08), r * 0.15, r * 0.25, a - 0.15, 0, 7); c.fill(); c.strokeStyle = ln; c.lineWidth = lw * 0.8; c.stroke(); c.beginPath(); c.ellipse(...R(-0.1, 0.08), r * 0.07, r * 0.15, a - 0.15, 1.2, 4.6); c.stroke();
  // sakal: kökü yüzde, ucu yere doğru
  const sk = o.beard; if (sk) {
    const L = 0.34 + (o.beardLen ?? 0.6) * 0.72, U = R(0.62, 0.95), tx = U[0] + (0.1 + N * 0.12) * r * L * 2, ty = U[1] + (0.5 + 0.62 * L) * r, z = ton(sk, 0.6);
    const yol = () => { c.beginPath(); c.moveTo(...R(0.02, -0.06)); c.quadraticCurveTo(...R(0.1, 0.32), ...R(0.5, 0.44)); c.quadraticCurveTo(...R(0.78, 0.36), ...R(1, 0.44)); c.quadraticCurveTo(...R(1.12, 0.56), ...R(1.06, 0.7)); c.quadraticCurveTo(...R(1.14, 0.9), (tx + R(1.06, 1)[0]) / 2 + r * 0.16, (ty + R(1.06, 1)[1]) / 2 + r * 0.08); c.quadraticCurveTo(tx + r * 0.1, ty - r * 0.02, tx, ty); c.quadraticCurveTo(tx - r * 0.16, ty - r * 0.12, ...R(0.24, 1.12)); c.quadraticCurveTo(...R(-0.2, 0.78), ...R(-0.02, 0.3)); c.closePath(); };
    yol(); c.fillStyle = sk; c.fill(); c.strokeStyle = z; c.lineWidth = lw; c.stroke(); c.save(); yol(); c.clip(); c.strokeStyle = z; c.globalAlpha = 0.4; c.lineWidth = lw * 0.7; for (const [u, v] of [[0.1, 0.6], [0.34, 0.66], [0.58, 0.68], [0.82, 0.7]]) { c.beginPath(); c.moveTo(...R(u, v)); c.quadraticCurveTo(...R(u + 0.1, v + 0.4), tx + (u - 0.6) * r * 0.24, ty); c.stroke(); } c.restore();
    c.strokeStyle = ton(sk, 0.8); c.lineWidth = r * 0.15; c.beginPath(); c.moveTo(...R(0.62, 0.52)); c.quadraticCurveTo(...R(0.86, 0.42), ...R(1.02, 0.5)); c.stroke();
  } else if (o.biyik) { c.strokeStyle = o.biyik; c.lineWidth = r * 0.17; c.beginPath(); c.moveTo(...R(0.5, 0.58)); c.quadraticCurveTo(...R(0.82, 0.42), ...R(1.03, 0.5)); c.stroke(); }
  // yere bakan göz, kaş
  c.strokeStyle = "#3a2214"; c.lineWidth = lw * 1.15; c.beginPath(); c.moveTo(...R(0.42, 0.02)); c.quadraticCurveTo(...R(0.6, 0.12), ...R(0.78, 0.02)); c.stroke(); c.strokeStyle = o.brow || (sk ? ton(sk, 0.8) : "#3a2418"); c.lineWidth = r * 0.1; c.beginPath(); c.moveTo(...R(0.36, -0.2)); c.quadraticCurveTo(...R(0.6, -0.34), ...R(0.86, -0.22)); c.stroke();
  // başlık
  c.save(); c.translate(x, y); c.rotate(a); c.translate(-r * 0.05, r * 0.1); const RK = RANK[o.rank] || { w: 1, h: hat === "kavuk" ? 1 : 0.85 };
  if (hat === "sarik" || hat === "kavuk") drawSarik(c, 0, 0, r, { cap: o.hatColor === "none" ? false : o.hatColor || RK.cap || "#a8452f", w: RK.w, h: RK.h, ...(o.sr || null), plume: o.plume || null, t: 0, ry: r * 1.13, kalem: false, cicek: null }); else baslikCiz(c, VEZIR[hat] ? hat : hat, 0, 0, r, { cap: o.hatColor, en: 1, ry: r * 1.13 });
  c.restore(); c.restore();
}
export function egilen(c, x, y, s, o = {}) {
  const q = o.q ?? 1, b = o.b ?? 1, robe = o.robe || "#3d5a44", line = ton(robe, 0.5), trim = o.trim || ton(robe, 1.35), skin = o.skin || "#d8a884", lw = Math.max(0.7, s * 0.006), hx = ara(0, -0.05, q), hy = ara(-0.475, -0.225, q), u = Math.sin(b), v = Math.cos(b);
  const T = (a, n) => [(hx + u * a + v * n) * s, (hy - v * a + u * n) * s], Q = (A, B) => [ara(A[0], B[0], q) * s, ara(A[1], B[1], q) * s], G = (a, n) => [hx + u * a + v * n, hy - v * a + u * n];
  c.save(); c.translate(x, y); c.scale(o.dir || 1, 1); c.lineJoin = c.lineCap = "round";
  c.fillStyle = "rgba(20,8,8,.26)"; c.beginPath(); c.ellipse(ara(0.01, -0.03, q) * s, s * 0.004, ara(0.19, 0.33, q) * s, s * 0.036, 0, 0, 7); c.fill();
  const govde = () => { c.beginPath(); c.moveTo(...T(-0.04, -0.072)); c.bezierCurveTo(...T(0.07, -0.088), ...T(0.17, -0.108), ...T(0.248, -0.08)); c.bezierCurveTo(...T(0.284, -0.066), ...T(0.304, -0.036), ...T(0.312, -0.014)); c.lineTo(...T(0.304, 0.034)); c.bezierCurveTo(...T(0.27, 0.068), ...T(0.2, 0.086), ...T(0.13, 0.082)); c.bezierCurveTo(...T(0.07, 0.08), ...T(0.02, 0.078), ...T(-0.04, 0.078)); c.closePath(); };
  const etek = () => { c.beginPath(); c.moveTo(...T(0.02, -0.074)); c.bezierCurveTo(...Q([-0.085, -0.34], G(-0.06, -0.135)), ...Q([-0.128, -0.17], [-0.27, -0.14]), ...Q([-0.142, -0.045], [-0.335, -0.004])); c.quadraticCurveTo(...Q([0, -0.018], [-0.08, 0.012]), ...Q([0.152, -0.045], [0.166, 0])); c.bezierCurveTo(...Q([0.13, -0.17], [0.232, -0.012]), ...Q([0.092, -0.34], [0.205, -0.125]), ...T(0.02, 0.078)); c.closePath(); };
  // ayaklar: ayakta iki pabuç, dizüstünde arkadan görünen burun
  const pab = o.shoe || "#7a2a1e"; c.fillStyle = pab; c.strokeStyle = ton(pab, 0.55); c.lineWidth = lw; if (q < 0.7) for (const k of [0.045, -0.035]) { c.beginPath(); c.moveTo((k - 0.03) * s, 0); c.lineTo((k + 0.06) * s, 0); c.quadraticCurveTo((k + 0.085) * s, -0.012 * s, (k + 0.07) * s, -0.024 * s); c.quadraticCurveTo((k + 0.03) * s, -0.03 * s, (k + 0.012) * s, -0.06 * s); c.lineTo((k - 0.034) * s, -0.06 * s); c.quadraticCurveTo((k - 0.05) * s, -0.02 * s, (k - 0.03) * s, 0); c.fill(); c.stroke(); } else { c.beginPath(); c.ellipse(-0.338 * s, -0.02 * s, 0.03 * s, 0.02 * s, 0.3, 0, 7); c.fill(); c.stroke(); }
  // kollar: dirsek aşağıda kalır
  const LU = 0.165 * s, LF = 0.155 * s, kolla = (S, h, uzak) => { let dx = h[0] * s - S[0], dy = h[1] * s - S[1], d = Math.hypot(dx, dy) || 1; const M = (LU + LF) * 0.985; if (d > M) { dx *= M / d; dy *= M / d; d = M; } d = Math.max(d, (LU + LF) * 0.3); const f = Math.atan2(dy, dx), al = Math.acos(Math.max(-1, Math.min(1, (LU * LU + d * d - LF * LF) / (2 * LU * d)))), e1 = [Math.cos(f + al) * LU, Math.sin(f + al) * LU], e2 = [Math.cos(f - al) * LU, Math.sin(f - al) * LU], e = e1[1] > e2[1] ? e1 : e2;
    kol(c, [S[0], S[1], S[0] + e[0], S[1] + e[1], S[0] + dx, S[1] + dy], [s * 0.047, s * 0.039, s * 0.033], { fill: uzak ? ton(robe, 0.72) : dolgu, line, lw, trim: uzak ? ton(trim, 0.78) : trim, fuse: uzak ? null : govde, hand: { skin: uzak ? ton(skin, 0.85) : skin, len: s * 0.1, pose: o.poz || "rest", side: 1 } }); };
  const dolgu = (() => { const g = c.createLinearGradient(...T(0.12, -0.1), ...T(0.12, 0.1)); g.addColorStop(0, ton(robe, 1.12)); g.addColorStop(0.5, robe); g.addColorStop(1, ton(robe, 0.78)); return g; })(), el = o.el || [0.42, -0.24], el2 = o.el2 || [el[0] + 0.012, el[1] - 0.03];
  kolla(T(0.25, 0.026), el2, true);
  const ciz = (yol, f) => { yol(); c.strokeStyle = line; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = f; c.fill(); }, eg = c.createLinearGradient(-0.3 * s, 0, 0.24 * s, 0); eg.addColorStop(0, ton(robe, 1.08)); eg.addColorStop(0.55, robe); eg.addColorStop(1, ton(robe, 0.76));
  ciz(etek, eg); c.save(); etek(); c.clip(); if (o.des && s >= 90) kumasDeseni(c, o.des, [-0.36 * s, -0.42 * s, 0.24 * s, 0.02 * s], s * 0.072, s * 0.032, trim, null); c.strokeStyle = "rgba(20,8,14,.2)"; c.lineWidth = Math.max(0.8, s * 0.007);
  for (const [n, X, Y] of [[-0.05, -0.27, -0.24], [-0.025, -0.17, -0.12], [0.005, -0.06, -0.02], [0.03, 0.05, 0.05], [0.055, 0.14, 0.11]]) { c.beginPath(); c.moveTo(...T(0.01, n)); c.quadraticCurveTo(...Q([n * 1.6, -0.25], [X * 0.7, -0.14]), ara(Y * 0.6 + n * 1.2, X, q) * s, 0); c.stroke(); }
  { const g = c.createLinearGradient(0, -0.16 * s, 0, 0); g.addColorStop(0, "rgba(20,8,14,0)"); g.addColorStop(1, "rgba(20,8,14,.24)"); c.fillStyle = g; c.fillRect(-0.4 * s, -0.16 * s, 0.7 * s, 0.18 * s); } c.restore();
  c.strokeStyle = trim; c.lineWidth = Math.max(1, s * 0.013); c.beginPath(); c.moveTo(...T(0.02, 0.07)); c.bezierCurveTo(...Q([0.084, -0.34], [0.192, -0.122]), ...Q([0.122, -0.17], [0.222, -0.014]), ...Q([0.143, -0.05], [0.16, -0.006])); c.stroke();
  // boyun, gövde, yaka
  const bs = b + (o.bas ?? 0.26), B0 = T(0.3, 0.004), hc = [B0[0] + Math.sin(bs) * s * 0.098, B0[1] - Math.cos(bs) * s * 0.098], hr = s * 0.072;
  c.beginPath(); kapsul(c, ...T(0.262, -0.004), s * 0.044, hc[0] - Math.cos(bs) * hr * 0.22, hc[1] - Math.sin(bs) * hr * 0.22, s * 0.045); c.fillStyle = ton(skin, 0.82); c.fill();
  ciz(govde, dolgu); if (o.des && s >= 90) { c.save(); govde(); c.clip(); c.translate(hx * s, hy * s); c.rotate(b); kumasDeseni(c, o.des, [-0.11 * s, -0.33 * s, 0.1 * s, 0.03 * s], s * 0.072, s * 0.032, trim, null); c.restore(); }
  c.save(); govde(); c.clip(); c.strokeStyle = trim; c.lineWidth = Math.max(1.4, s * 0.02); c.beginPath(); c.moveTo(...T(0.304, 0.034)); c.bezierCurveTo(...T(0.27, 0.068), ...T(0.2, 0.086), ...T(0.13, 0.082)); c.lineTo(...T(-0.04, 0.078)); c.stroke(); c.restore();
  if (o.yaka === "kurk" || o.yaka === "kakum") { const f = o.fur || (o.yaka === "kakum" ? "#efe8da" : "#5a3a22"); for (const [r, w] of [[ton(f, 0.62), 0.05], [f, 0.038]]) { c.strokeStyle = r; c.lineWidth = s * w; c.beginPath(); c.moveTo(...T(0.292, -0.052)); c.quadraticCurveTo(...T(0.322, 0.012), ...T(0.24, 0.07)); c.stroke(); } } else { c.strokeStyle = trim; c.lineWidth = s * 0.018; c.beginPath(); c.moveTo(...T(0.306, -0.03)); c.quadraticCurveTo(...T(0.318, 0.006), ...T(0.298, 0.038)); c.stroke(); }
  // kuşak
  const ks = o.sash || ton(robe, 0.7); c.beginPath(); c.moveTo(...T(-0.022, -0.078)); c.quadraticCurveTo(...T(-0.036, 0), ...T(-0.022, 0.082)); c.lineTo(...T(0.026, 0.083)); c.quadraticCurveTo(...T(0.012, 0), ...T(0.026, -0.08)); c.closePath(); c.fillStyle = ks; c.fill(); c.strokeStyle = ton(ks, 0.6); c.lineWidth = lw; c.stroke(); c.beginPath(); c.moveTo(...T(0.002, -0.078)); c.quadraticCurveTo(...T(-0.012, 0), ...T(0.002, 0.082)); c.stroke();
  { const [X, Y] = T(-0.014, 0.034); c.beginPath(); c.moveTo(X - s * 0.014, Y); c.lineTo(X + s * 0.014, Y); c.lineTo(X + s * 0.012, Y + s * 0.09); c.lineTo(X - s * 0.018, Y + s * 0.094); c.closePath(); c.fillStyle = ton(ks, 0.92); c.fill(); c.stroke(); }
  yanBas(c, hc[0], hc[1], hr, bs * 0.94, o);
  kolla(T(0.245, -0.004), el, false);
  c.restore();
}
