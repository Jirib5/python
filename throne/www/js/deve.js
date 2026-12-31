// Deve (2.71): tek hörgüçlü kervan devesi, yandan. Kervan yolu, han avlusu, ambar kapısı, Süveyş ve haritadaki yollar aynı deveyi çizer.
// Ölçüler gerçek hayvanınki: karın yerden boyunun yarısında, bacak uzun ve ince, boyun göğüsten aşağı sarkıp yukarı kıvrılır, taban geniş.
// Yürürken bir yanın iki bacağı birlikte gider (deve yürüyüşü). s: hörgüç tepesinin yüksekliği, (x, y) yer. Dönen: [burun x, y, semerin arkası x, y].
// o.cok: 0 ayakta … 1 çökmüş (bacakları altında katlı). Kalkarken önce arkası, sonra önü yükselir; çökerken tersi.
import { smoothPath } from "./flat.js";
import { shadeHex as dk } from "./life.js";

const TAU = Math.PI * 2;
export const DEVE_TUY = ["#c39a62", "#b1854e", "#d2b182", "#977045", "#a8824f"];
const E = (c, f, x, y, rx, ry, q = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), q, 0, TAU); c.fill(); };
// gövde ve boyun tek parça: kuyruk sokumu, sağrı, hörgüç, cidago, boynun üstü, ense; boğaz, göğüs, karın, böğür, but
const GOVDE = [[-0.455, -0.63], [-0.43, -0.735], [-0.33, -0.785], [-0.22, -0.86], [-0.115, -0.975], [-0.03, -1.0], [0.07, -0.945], [0.17, -0.825], [0.27, -0.775], [0.37, -0.735], [0.46, -0.685], [0.535, -0.735], [0.575, -0.84], [0.595, -0.935], [0.63, -1.0], [0.69, -0.97], [0.69, -0.88], [0.675, -0.76], [0.64, -0.645], [0.56, -0.565], [0.45, -0.535], [0.375, -0.49], [0.27, -0.43], [0.1, -0.425], [-0.1, -0.455], [-0.25, -0.52], [-0.35, -0.5], [-0.43, -0.52]];

export function deveCiz(c, x, y, s, t = 0, o = {}) {
  const k = o.k ?? 1, tuy = o.coat || DEVE_TUY[0], S = (h, q = 1) => dk(h, k * q), B = S(tuy), U = S(tuy, 0.74), L = S(tuy, 0.46), yur = o.walk ?? 1, ph = t * (o.hiz || 3), iri = s > 60, lw = Math.max(0.6, s * 0.0065), bk = o.dur ? 0 : yur;
  c.save(); c.translate(x, y); if (o.dir < 0) c.scale(-1, 1); c.lineCap = c.lineJoin = "round";
  const cok = Math.max(0, Math.min(1, o.cok || 0)), yum = v => (v = Math.max(0, Math.min(1, v)), v * v * (3 - 2 * v)), Da = 0.375 * yum((cok - 0.4) / 0.6), Do = 0.27 * yum(cok / 0.45) + 0.105 * yum((cok - 0.6) / 0.4), eg = Math.asin((Do - Da) / 0.67), ce = Math.cos(eg), se = Math.sin(eg);   // Da, Do: sağrının ve göğsün indiği pay
  const yer = (X, Y) => [-0.36 + (X + 0.36) * ce - Y * se, Da + (X + 0.36) * se + Y * ce];
  const sal = Math.sin(ph) * 0.012 * bk;
  // bacak: kalça/omuz → diz → bilek → geniş taban; yere basarken taban kaymaz
  const bacak = (bx0, p, arka, uzak) => {
    const [bx, by] = cok ? yer(bx0, -0.52) : [bx0, -0.52], u = (((ph + p) / TAU) % 1 + 1) % 1, bas = 0.62, A = 0.15 * bk; let fx, fy = -0.05 + cok * 0.012;
    if (cok) fx = bx0; else if (u < bas) fx = bx + A - 2 * A * (u / bas); else { const q = (u - bas) / (1 - bas); fx = bx - A + 2 * A * (0.5 - Math.cos(q * Math.PI) / 2); fy -= Math.sin(q * Math.PI) * 0.07 * bk; }
    const u1 = 0.25, v1 = 0.235, dx = fx - bx, dy = fy - by, d = Math.min(u1 + v1 - 0.003, Math.hypot(dx, dy)), a = Math.acos(Math.max(-1, Math.min(1, (u1 * u1 + d * d - v1 * v1) / (2 * u1 * d)))), q = Math.atan2(dy, dx) + (arka ? a * 0.9 : -a * 0.9), yk = arka ? -1 : 1; let kx = bx + Math.cos(q) * u1, ky = by + Math.sin(q) * u1;
    if (cok && ky > -0.036) { ky = -0.036; kx = bx + yk * Math.sqrt(Math.max(0, u1 * u1 - (ky - by) ** 2)); fx = kx - yk * v1 * 0.97; fy = -0.042; }   // diz yere değince taban altına katlanır
    const yol = e => { const n = Math.atan2(ky - by, kx - bx) + Math.PI / 2, m = Math.atan2(fy - ky, fx - kx) + Math.PI / 2, P = (X, Y, r, g) => [X * s + Math.cos(g) * (r * s + e), Y * s + Math.sin(g) * (r * s + e)], w = arka ? 0.075 : 0.05; c.beginPath(); c.moveTo(...P(bx, by, w, n)); c.quadraticCurveTo(...P((bx + kx) / 2, (by + ky) / 2, w * 0.8, n), ...P(kx, ky, 0.032, n)); c.lineTo(...P(fx, fy, 0.02, m)); c.lineTo(...P(fx, fy, 0.02, m + Math.PI)); c.lineTo(...P(kx, ky, 0.032, m + Math.PI)); c.quadraticCurveTo(...P((bx + kx) / 2, (by + ky) / 2, w * 0.7, n + Math.PI), ...P(bx, by, w, n + Math.PI)); c.closePath(); c.fill(); c.beginPath(); c.arc(kx * s, ky * s, 0.034 * s + e, 0, TAU); c.fill(); };
    const f = uzak ? U : B; if (iri) { c.fillStyle = L; yol(lw); } c.fillStyle = f; yol(0); if (iri) E(c, S(tuy, uzak ? 0.62 : 0.84), kx * s, ky * s, s * 0.02, s * 0.024);
    c.fillStyle = S("#6a5236", uzak ? 0.8 : 1); c.beginPath(); c.moveTo((fx - 0.03) * s, (fy + 0.012) * s); c.quadraticCurveTo((fx + 0.02) * s, (fy - 0.008) * s, (fx + 0.052) * s, (fy + 0.03) * s); c.quadraticCurveTo((fx + 0.062) * s, (fy + 0.05) * s, (fx + 0.045) * s, (fy + 0.05) * s); c.lineTo((fx - 0.034) * s, (fy + 0.05) * s); c.closePath(); c.fill();
  };
  bacak(-0.31, 2.8, true, true); bacak(0.27, 2.8 + 0.35, false, true);
  c.save(); if (cok) { c.translate(-0.36 * s, Da * s); c.rotate(eg); c.translate(0.36 * s, 0); }
  c.translate(0, sal * s * 0.4);
  // kuyruk: ucu püsküllü
  c.strokeStyle = U; c.lineWidth = s * 0.024; const kq = Math.sin(t * 1.7) * 0.02; c.beginPath(); c.moveTo(-0.44 * s, -0.68 * s); c.quadraticCurveTo((-0.5 + kq) * s, -0.6 * s, (-0.475 + kq) * s, -0.46 * s); c.stroke(); E(c, S(tuy, 0.4), (-0.475 + kq) * s, -0.435 * s, s * 0.016, s * 0.036);
  // gövde, boyun
  // çöküp kalkarken gövde öne eğilir ama deve başını dik tutar: boyun dibinden geri kalkar
  const boyn = (a, b) => { const w = cok && eg > 0 ? yum((a - 0.34) / 0.24) : 0; if (!w) return [a, b]; const q = -eg * 0.92 * w, X = a - 0.4, Y = b + 0.64, cq = Math.cos(q), sq = Math.sin(q); return [0.4 + X * cq - Y * sq, -0.64 + X * sq + Y * cq]; };
  const Bg = GOVDE.map(([a, b]) => a > 0.42 ? boyn(a + sal * 0.8, b + sal * (a - 0.42) * 6) : boyn(a, b));
  smoothPath(c, Bg, s); if (iri) { c.strokeStyle = L; c.lineWidth = lw * 2; c.stroke(); } const g = c.createLinearGradient(0, -s, 0, -s * 0.42); g.addColorStop(0, S(tuy, 1.12)); g.addColorStop(0.5, B); g.addColorStop(1, S(tuy, 0.7)); c.fillStyle = g; c.fill();
  if (iri) { c.save(); smoothPath(c, Bg, s); c.clip(); const kas = (X, Y, A, H, r) => { c.save(); c.translate(X * s, Y * s); c.scale(A / H, 1); const q = c.createRadialGradient(0, 0, 0, 0, 0, H * s); q.addColorStop(0, r); q.addColorStop(1, r.replace(/[\d.]+\)$/, "0)")); c.fillStyle = q; c.fillRect(-H * s, -H * s, H * 2 * s, H * 2 * s); c.restore(); }; kas(0.24, -0.58, 0.09, 0.17, "rgba(60,34,14,.3)"); kas(-0.21, -0.58, 0.08, 0.15, "rgba(60,34,14,.26)"); kas(-0.34, -0.68, 0.13, 0.12, "rgba(255,240,206,.26)"); kas(-0.02, -0.92, 0.14, 0.1, "rgba(255,240,206,.2)"); kas(0.6, -0.8, 0.04, 0.16, "rgba(255,240,206,.2)"); c.strokeStyle = S(tuy, 0.62); c.lineWidth = lw; c.beginPath(); c.moveTo(0.2 * s, -0.72 * s); c.quadraticCurveTo(0.17 * s, -0.58 * s, 0.25 * s, -0.47 * s); c.moveTo(-0.27 * s, -0.7 * s); c.quadraticCurveTo(-0.2 * s, -0.6 * s, -0.27 * s, -0.52 * s); c.stroke();
    c.strokeStyle = S(tuy, 0.62); c.lineWidth = Math.max(0.7, s * 0.006); c.beginPath(); for (let i = 0; i < 16; i++) { const u = i / 15, a = 0.44 + u * 0.23, b = -0.55 - u * u * 0.21, L = 0.034 + 0.016 * Math.sin(i * 2.3); c.moveTo((a - 0.02) * s, (b - L * 0.8) * s); c.quadraticCurveTo((a - 0.004) * s, (b - L * 0.2) * s, (a + 0.004 + (i % 3) * 0.004) * s, (b + 0.012) * s); } c.stroke(); c.restore(); }   // boğaz altındaki uzun tüyler
  // baş: yatay tutulur; sarkık dudak, küçük kulak, uzun kirpikli yarı kapalı göz
  const hb = Math.sin(ph * 2) * 0.006 * bk + sal * 1.4, [hx, hy] = boyn(0.645 + sal * 0.8, -0.955 + hb), N = [hx + 0.152, hy + 0.03];
  c.save(); c.translate(hx * s, hy * s); c.rotate(0.05 - eg * 0.8 + Math.sin(t * 0.8) * 0.03);
  c.fillStyle = S(tuy, 0.8); c.beginPath(); c.moveTo(-0.05 * s, -0.045 * s); c.quadraticCurveTo(-0.085 * s, -0.085 * s, -0.055 * s, -0.095 * s); c.quadraticCurveTo(-0.028 * s, -0.08 * s, -0.028 * s, -0.05 * s); c.fill();
  c.beginPath(); c.moveTo(-0.055 * s, -0.035 * s); c.bezierCurveTo(-0.02 * s, -0.075 * s, 0.04 * s, -0.066 * s, 0.085 * s, -0.036 * s); c.bezierCurveTo(0.13 * s, -0.026 * s, 0.158 * s, -0.008 * s, 0.158 * s, 0.018 * s); c.quadraticCurveTo(0.158 * s, 0.05 * s, 0.128 * s, 0.046 * s); c.quadraticCurveTo(0.11 * s, 0.07 * s, 0.085 * s, 0.056 * s); c.bezierCurveTo(0.03 * s, 0.05 * s, -0.01 * s, 0.07 * s, -0.045 * s, 0.05 * s); c.closePath();
  if (iri) { c.strokeStyle = L; c.lineWidth = lw * 2; c.stroke(); } const g2 = c.createLinearGradient(-0.05 * s, 0, 0.16 * s, 0); g2.addColorStop(0, B); g2.addColorStop(1, S(tuy, 1.1)); c.fillStyle = g2; c.fill(); E(c, B, -0.045 * s, 0.0, s * 0.045, s * 0.05);
  c.strokeStyle = S("#3a2414"); c.lineWidth = Math.max(0.6, s * 0.007); c.beginPath(); c.moveTo(0.15 * s, 0.03 * s); c.quadraticCurveTo(0.115 * s, 0.034 * s, 0.085 * s, 0.026 * s); c.moveTo(0.134 * s, -0.008 * s); c.lineTo(0.147 * s, 0.002 * s); c.stroke(); E(c, S("#1c100a"), 0.03 * s, -0.024 * s, s * 0.0125, s * 0.011); if (iri) { E(c, "rgba(255,255,255,.7)", 0.033 * s, -0.028 * s, s * 0.003, s * 0.003); c.strokeStyle = S(tuy, 0.45); c.lineWidth = Math.max(0.8, s * 0.008); c.beginPath(); c.moveTo(0.012 * s, -0.032 * s); c.quadraticCurveTo(0.032 * s, -0.045 * s, 0.052 * s, -0.024 * s); c.stroke(); }
  // yular: kırmızı yünden, püsküllü
  if (o.yular !== false) { c.strokeStyle = S("#a8282a"); c.lineWidth = Math.max(0.8, s * 0.014); c.beginPath(); c.moveTo(0.078 * s, -0.036 * s); c.quadraticCurveTo(0.088 * s, 0.01 * s, 0.076 * s, 0.054 * s); c.moveTo(0.08 * s, 0.004 * s); c.lineTo(-0.04 * s, -0.012 * s); c.stroke(); if (iri) { E(c, S("#e8c27a"), -0.035 * s, 0.03 * s, s * 0.01, s * 0.024); E(c, S("#a8282a"), -0.035 * s, 0.062 * s, s * 0.012, s * 0.018); } }
  c.restore();
  c.restore(); bacak(-0.36, 2.8 + Math.PI, true, false); bacak(0.31, 2.8 + Math.PI + 0.35, false, false); c.save(); if (cok) { c.translate(-0.36 * s, Da * s); c.rotate(eg); c.translate(0.36 * s, 0); } c.translate(0, sal * s * 0.4);
  if (iri) for (const [X, Y, r] of [[-0.355, -0.55, 0.1], [0.31, -0.54, 0.075]]) { const q = c.createRadialGradient(X * s, Y * s, r * s * 0.55, X * s, Y * s, r * s), v = (B.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).join(","); q.addColorStop(0, `rgba(${v},1)`); q.addColorStop(1, `rgba(${v},0)`); c.fillStyle = q; c.beginPath(); c.arc(X * s, Y * s, r * s, 0, TAU); c.fill(); }
  // havut, kilim, iki yana denk yük
  const yuk = o.load ?? 2, ort = S(o.cloth || "#8a2a2a"), sr = S("#e8c27a");
  if (yuk > 0 || o.cloth) {
    c.beginPath(); c.moveTo(-0.275 * s, -0.84 * s); c.quadraticCurveTo(-0.14 * s, -1.03 * s, -0.03 * s, -1.045 * s); c.quadraticCurveTo(0.09 * s, -1.03 * s, 0.215 * s, -0.815 * s); c.quadraticCurveTo(0.226 * s, -0.68 * s, 0.205 * s, -0.56 * s); c.quadraticCurveTo(-0.03 * s, -0.535 * s, -0.26 * s, -0.57 * s); c.quadraticCurveTo(-0.29 * s, -0.7 * s, -0.275 * s, -0.84 * s); c.closePath(); c.fillStyle = ort; c.fill(); if (iri) { c.strokeStyle = S(o.cloth || "#8a2a2a", 0.5); c.lineWidth = lw; c.stroke(); }
    c.strokeStyle = sr; c.lineWidth = Math.max(0.8, s * 0.011); for (const d of [0, 0.045]) { c.beginPath(); c.moveTo(-0.265 * s, (-0.59 - d) * s); c.quadraticCurveTo(-0.03 * s, (-0.555 - d) * s, 0.208 * s, (-0.58 - d) * s); c.stroke(); }
    if (iri) { c.fillStyle = sr; for (let i = 0; i < 9; i++) { const u = i / 8, a = -0.255 + u * 0.455, b = -0.563 + Math.sin(u * Math.PI) * 0.014; E(c, i % 2 ? sr : ort, a * s, (b + 0.014) * s, s * 0.008, s * 0.018); } }
  }
  if (yuk > 0) {
    const denk = (bx, by, bw, bh, renk) => { c.fillStyle = S(renk); c.strokeStyle = S(renk, 0.5); c.lineWidth = lw; c.beginPath(); c.moveTo((bx + 0.012) * s, by * s); c.quadraticCurveTo((bx + bw / 2) * s, (by - 0.02) * s, (bx + bw - 0.012) * s, by * s); c.quadraticCurveTo((bx + bw + 0.018) * s, (by + bh / 2) * s, (bx + bw - 0.008) * s, (by + bh) * s); c.quadraticCurveTo((bx + bw / 2) * s, (by + bh + 0.024) * s, (bx + 0.008) * s, (by + bh) * s); c.quadraticCurveTo((bx - 0.018) * s, (by + bh / 2) * s, (bx + 0.012) * s, by * s); c.closePath(); c.fill(); if (s > 26) c.stroke();
      const g = c.createLinearGradient(0, by * s, 0, (by + bh) * s); g.addColorStop(0, "rgba(255,244,214,.18)"); g.addColorStop(1, "rgba(40,20,8,.26)"); c.fillStyle = g; c.fill(); if (s > 26) { c.strokeStyle = S("#d8c49a"); c.lineWidth = Math.max(0.7, s * 0.009); c.beginPath(); for (const q of [0.3, 0.7]) { c.moveTo((bx + bw * q) * s, (by - 0.008) * s); c.lineTo((bx + bw * q) * s, (by + bh + 0.012) * s); } c.moveTo((bx - 0.004) * s, (by + bh / 2) * s); c.lineTo((bx + bw + 0.004) * s, (by + bh / 2) * s); c.stroke(); } };
    denk(-0.255, -0.89, 0.225, 0.25, o.bale || "#d8c8a0"); denk(-0.015, -0.88, 0.205, 0.235, o.bale2 || "#8a6a44");
    if (yuk >= 2) { const rg = o.rug || "#7a1f2b"; c.fillStyle = S(rg); c.beginPath(); c.moveTo(-0.215 * s, -1.0 * s); c.lineTo(0.15 * s, -1.0 * s); c.arc(0.15 * s, -0.955 * s, 0.045 * s, -Math.PI / 2, Math.PI / 2); c.lineTo(-0.215 * s, -0.91 * s); c.arc(-0.215 * s, -0.955 * s, 0.045 * s, Math.PI / 2, -Math.PI / 2); c.fill(); if (iri) { c.strokeStyle = S(rg, 0.5); c.lineWidth = lw; c.stroke(); } c.strokeStyle = sr; c.lineWidth = Math.max(0.7, s * 0.009); for (const q of [-0.15, -0.03, 0.09]) { c.beginPath(); c.moveTo(q * s, -1.0 * s); c.lineTo(q * s, -0.91 * s); c.stroke(); } E(c, S(rg, 0.7), 0.152 * s, -0.955 * s, s * 0.02, s * 0.042); }
    if (yuk >= 3) { c.fillStyle = S("#b8682a"); c.beginPath(); c.ellipse(0.232 * s, -0.66 * s, s * 0.044, s * 0.058, 0, 0, TAU); c.fill(); c.fillRect(0.219 * s, -0.75 * s, s * 0.026, s * 0.04); E(c, S("#e8a060"), 0.217 * s, -0.675 * s, s * 0.01, s * 0.022); }
  }
  if (o.bell) { const bs = Math.sin(ph * 2) * 0.012; c.strokeStyle = S("#5a4632"); c.lineWidth = lw; c.beginPath(); c.moveTo(0.52 * s, -0.6 * s); c.lineTo(0.52 * s, -0.53 * s); c.stroke(); c.fillStyle = S("#c9a24a"); c.beginPath(); c.moveTo((0.49 + bs) * s, -0.45 * s); c.lineTo((0.55 + bs) * s, -0.45 * s); c.lineTo((0.533 + bs) * s, -0.53 * s); c.lineTo((0.507 + bs) * s, -0.53 * s); c.closePath(); c.fill(); }
  c.restore(); c.restore();
  const d = o.dir < 0 ? -1 : 1, [n0, n1] = cok ? yer(N[0], N[1]) : N, nx = x + d * n0 * s, ny = y + n1 * s;
  if (o.rope) { c.strokeStyle = dk("#6a4a2a", k); c.lineWidth = Math.max(1, s * 0.012); c.beginPath(); c.moveTo(o.rope[0], o.rope[1]); c.quadraticCurveTo((o.rope[0] + nx) / 2, Math.max(o.rope[1], ny) + s * 0.12, nx, ny); c.stroke(); }
  return [nx, ny, x - d * s * 0.3, y - s * 0.78];
}
