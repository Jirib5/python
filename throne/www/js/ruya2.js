// Rüya sahneleri (1.16): çınar, otağdaki dede, kâbus, Manisa, gece atlısı ve altın tarla ayrıntılı çizildi.
import { D, RT } from "./dreamart.js";
import { H } from "./flat.js";
import { person, ME } from "./life.js";
import { SADE, ben } from "./sehzadeler.js";
import { gallopHorse } from "./anim.js";
const { E, R, poly, rnd, wrap, seated, castle, castleHill, house, mosque, cypress, tree, birdsV, dk, sprite } = H;
const { grad, vignette, glow, stars, ridge, tug, lerp, clamp01, ease } = RT, TAU = Math.PI * 2;
const at = (ctx, x, f) => { ctx.save(); ctx.translate(x, 0); f(); ctx.restore(); };

// çocukluğun: aynı yüz, evde giyilen sade entari ve takke
const COCUK = () => ({ ...ME, ...SADE, robe: ben().robe, trim: ben().trim, hat: "takke", hatColor: ben().sr.cap });

// ---- çınar: kabuğu çizgili kalın gövde, yere yayılan kökler, damarlı yapraklardan örülü opak taç
const YAPRAK = new Path2D("M0 -10 L2.4 -4.6 L7.4 -6 L5.4 -1.4 L10 2 L4.6 3 L3 7 L0.6 4.4 L0.5 10 L-0.5 10 L-0.6 4.4 L-3 7 L-4.6 3 L-10 2 L-5.4 -1.4 L-7.4 -6 L-2.4 -4.6 Z");
const yaprak = (ctx, x, y, s, a, c, vein) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = c; ctx.fill(YAPRAK); if (vein) { ctx.strokeStyle = vein; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.moveTo(0, 1); ctx.lineTo(6, -3); ctx.moveTo(0, 1); ctx.lineTo(-6, -3); ctx.stroke(); } ctx.restore(); };
const DAL = [[-0.42, -0.46, 0.05], [0.43, -0.47, 0.05], [-0.3, -0.64, 0.048], [0.3, -0.66, 0.048], [-0.13, -0.8, 0.04], [0.14, -0.82, 0.04]];
const TAC = [[0, -0.76, 0.2], [-0.2, -0.72, 0.17], [0.2, -0.73, 0.17], [-0.36, -0.58, 0.155], [0.37, -0.59, 0.155], [-0.47, -0.45, 0.115], [0.48, -0.46, 0.115], [-0.17, -0.53, 0.14], [0.18, -0.54, 0.14], [0, -0.6, 0.15]];
D.cinar = (ctx, w, h, d) => {
  const u = Math.min(w, h), fall = clamp01((d - 3) / 16), gold = clamp01((d - 1) / 10), cx = w * 0.54, base = h * 0.9;
  ctx.fillStyle = grad(ctx, h, [[0, "#20162e"], [0.55, "#5a3a48"], [0.8, "#a8644a"], [1, "#d8a060"]]); ctx.fillRect(0, 0, w, h); stars(ctx, w, h, d, 40, 0.4);
  glow(ctx, w * 0.18, h * 0.72, u * 0.5, "255,190,120", 0.5);
  ridge(ctx, "#5a3f42", w, h * 0.74, u * 0.04, 0.4, 0, h); at(ctx, w * 0.12, () => mosque(ctx, 0, h * 0.77, u * 0.16, d)); for (let i = 0; i < 5; i++) at(ctx, w * (0.76 + i * 0.055), () => house(ctx, i * 0.01, h * 0.785, u * 0.075, u * 0.05, "#7a3a2a", i % 2 === 0)); ctx.fillStyle = "rgba(50,24,40,.45)"; ctx.fillRect(0, h * 0.5, w, h * 0.3);
  ridge(ctx, "#3f3a2c", w, h * 0.82, u * 0.02, 1.7, 0, h); ctx.fillStyle = grad(ctx, h, [[0, "#4a4630"], [1, "#2c2a1e"]], h * 0.84); ctx.fillRect(0, h * 0.86, w, h * 0.14);
  const T0 = "#6a4a34", T1 = "#4a3020", T2 = "#8a6648";
  // kökler
  for (const [a, l] of [[-0.3, 0.05], [-0.2, 0.075], [0.22, 0.07], [0.32, 0.045], [-0.08, 0.09], [0.1, 0.09]]) { ctx.fillStyle = T1; ctx.beginPath(); ctx.moveTo(cx + a * u * 0.3, base - u * 0.1); ctx.quadraticCurveTo(cx + a * u * 0.55, base - u * 0.01, cx + a * u, base + l * u * 0.55); ctx.quadraticCurveTo(cx + a * u * 0.5, base + l * u * 0.6, cx + a * u * 0.1, base + u * 0.01); ctx.fill(); }
  ctx.lineCap = "round";
  for (const [bx, by, lw] of DAL) for (const [c, k, o] of [[T1, 1, 0], [T0, 0.7, -0.006]]) { ctx.strokeStyle = c; ctx.lineWidth = u * lw * k; ctx.beginPath(); ctx.moveTo(cx + bx * u * 0.08, base - u * 0.34); ctx.quadraticCurveTo(cx + bx * u * 0.42, base + by * u * 0.72, cx + bx * u, base + by * u + o * u); ctx.stroke(); }
  ctx.fillStyle = T0; ctx.strokeStyle = T1; ctx.lineWidth = Math.max(1, u * 0.005); ctx.beginPath(); ctx.moveTo(cx - u * 0.13, base + u * 0.012); ctx.quadraticCurveTo(cx - u * 0.07, base - u * 0.08, cx - u * 0.066, base - u * 0.42); ctx.lineTo(cx + u * 0.066, base - u * 0.42); ctx.quadraticCurveTo(cx + u * 0.07, base - u * 0.08, cx + u * 0.13, base + u * 0.012); ctx.closePath(); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 22; i++) { const px = (rnd(i) - 0.5) * u * 0.12, py = base - u * (0.02 + rnd(i + 30) * 0.36); ctx.strokeStyle = i % 3 ? T1 : T2; ctx.lineWidth = u * 0.0035; ctx.beginPath(); ctx.moveTo(cx + px, py); ctx.quadraticCurveTo(cx + px + (rnd(i + 60) - 0.5) * u * 0.02, py - u * 0.025, cx + px * 0.95, py - u * 0.055); ctx.stroke(); }
  E(ctx, "#2a1810", cx + u * 0.012, base - u * 0.21, u * 0.02, u * 0.034); E(ctx, "#8a6648", cx + u * 0.008, base - u * 0.215, u * 0.026, u * 0.041, 0.1); E(ctx, "#2a1810", cx + u * 0.012, base - u * 0.21, u * 0.018, u * 0.032);
  // taç: her kümede önce koyu taban, üstüne tek tek yapraklar; yapraklar birer birer eksilir
  const g0 = [64, 104, 48], g1 = [218, 150, 48], col = (k, m) => `rgb(${[0, 1, 2].map(j => Math.min(255, Math.round(lerp(g0[j], g1[j], k) * m))).join(",")})`, left = 1 - clamp01((fall - 0.2) / 0.85);
  TAC.forEach(([a, b, r], n) => {
    const x = cx + a * u + Math.sin(d * 0.8 + n) * u * 0.004, y = base + b * u, k = clamp01(gold * 1.25 - rnd(n + 7) * 0.25), R0 = r * u, bk = clamp01(left * 1.6 - rnd(n) * 0.4);
    if (bk > 0) { ctx.fillStyle = col(k, 0.5); ctx.beginPath(); for (let i = 0; i <= 18; i++) { const q = i / 18 * TAU, rr = R0 * bk * (0.9 + 0.12 * Math.sin(q * 5 + n)); ctx.lineTo(x + Math.cos(q) * rr, y + Math.sin(q) * rr * 0.76); } ctx.fill(); }
  });
  TAC.forEach(([a, b, r], n) => { const x = cx + a * u + Math.sin(d * 0.8 + n) * u * 0.004, y = base + b * u, k = clamp01(gold * 1.25 - rnd(n + 7) * 0.25);
    for (let i = 0; i < 52; i++) { if (rnd(i + n * 60) > left) continue; const q = i * 2.39996, rr = Math.sqrt((i + 0.5) / 52) * r * u * 1.02, lx = x + Math.cos(q) * rr, ly = y + Math.sin(q) * rr * 0.78, up = (y - ly) / (r * u); yaprak(ctx, lx, ly, u * 0.0033 * (0.85 + rnd(i) * 0.4), q + Math.sin(d * 1.6 + i) * 0.12, col(k, 0.82 + up * 0.32 + rnd(i + 5) * 0.14), col(k, 0.6)); } });
  for (let i = 0; i < 60; i++) if (rnd(i + 200) < fall * 1.1) yaprak(ctx, rnd(i + 300) * w, h * (0.875 + rnd(i + 310) * 0.11), u * 0.0024, i, i % 3 ? "#c9902e" : "#a8642a", "#7a4a1c");
  if (fall > 0.03) for (let i = 0; i < 22; i++) { const k = (d * 0.09 + rnd(i + 400)) % 1; yaprak(ctx, cx + (rnd(i + 410) - 0.5) * u * 0.95 + Math.sin(d * 1.5 + i) * u * 0.05, base - u * 0.7 + k * u * 0.74, u * 0.0028, d * 1.6 + i, i % 2 ? "#dba040" : "#c47e2c", "#8a5420"); }
  const rise = clamp01((d - 12) / 22); if (rise > 0) { const ly = base - u * 0.86 - rise * h * 0.32; glow(ctx, cx, ly, u * 0.16, "255,240,200", 0.5 * (1 - rise * 0.4)); E(ctx, `rgba(255,250,230,${0.9 - rise * 0.4})`, cx, ly, u * 0.03, u * 0.03); }
  person(ctx, cx - u * 0.36, h * 0.97, u * 0.28, { ...ME, t: d, dir: 1, look: 0.6 }); vignette(ctx, w, h, 0.36, "rgba(14,6,16,.75)");
};

// ---- otağın içi: şilteler, sırma direk, şamdanlar; ak sakallı dede (Kanuni) sana bakar, mum söner
D.dede = (ctx, w, h, d) => {
  const u = Math.min(w, h), out = clamp01((d - 13) / 3), lit = 1 - out, cx = w * 0.5, fl = 0.85 + 0.15 * Math.sin(d * 9) * Math.sin(d * 5);
  ctx.fillStyle = "#3a0e16"; ctx.fillRect(0, 0, w, h);
  // çadır bezi: işlemeli dilimler, tepeden iner
  for (let i = -6; i < 6; i++) { poly(ctx, i % 2 ? "#7a1f2b" : "#8f2a34", [[cx, -h * 0.12], [cx + i * w * 0.11, h * 0.68], [cx + (i + 1) * w * 0.11, h * 0.68]]); const mx = cx + (i + 0.5) * w * 0.11, my = h * 0.42; ctx.strokeStyle = "#d9b25a"; ctx.lineWidth = Math.max(1, u * 0.004); ctx.beginPath(); ctx.ellipse(cx + (mx - cx) * 0.68, my, u * 0.022, u * 0.05, 0, 0, TAU); ctx.stroke(); E(ctx, "#d9b25a", cx + (mx - cx) * 0.68, my, u * 0.008, u * 0.022); ctx.beginPath(); ctx.moveTo(cx, -h * 0.12); ctx.lineTo(cx + i * w * 0.11, h * 0.68); ctx.stroke(); }
  // kapı aralığı: gece, çadırlar ve ateşler
  ctx.save(); ctx.beginPath(); ctx.moveTo(w * 0.04, h * 0.7); ctx.lineTo(w * 0.09, h * 0.24); ctx.quadraticCurveTo(w * 0.15, h * 0.18, w * 0.21, h * 0.24); ctx.lineTo(w * 0.26, h * 0.7); ctx.closePath(); ctx.fillStyle = grad(ctx, h * 0.7, [[0, "#070b1c"], [1, "#22304a"]]); ctx.fill(); ctx.clip(); stars(ctx, w * 0.3, h * 0.7, d, 60, 0.8); for (let i = 0; i < 4; i++) { const x = w * (0.05 + i * 0.06), y = h * 0.66; poly(ctx, "#39404e", [[x - u * 0.06, y + u * 0.03], [x, y - u * 0.05], [x + u * 0.06, y + u * 0.03]]); E(ctx, `rgba(255,150,70,${0.6 + 0.3 * Math.sin(d * 7 + i)})`, x + u * 0.05, y + u * 0.02, u * 0.007, u * 0.013); } ctx.restore();
  ctx.strokeStyle = "#d9b25a"; ctx.lineWidth = u * 0.008; ctx.beginPath(); ctx.moveTo(w * 0.04, h * 0.7); ctx.lineTo(w * 0.09, h * 0.24); ctx.quadraticCurveTo(w * 0.15, h * 0.18, w * 0.21, h * 0.24); ctx.lineTo(w * 0.26, h * 0.7); ctx.stroke();
  for (let i = 0; i < 26; i++) poly(ctx, "#d9b25a", [[i * w / 25 - w * 0.02, h * 0.66], [i * w / 25 + w * 0.02, h * 0.66], [i * w / 25, h * 0.695]]);
  R(ctx, "#4a1420", 0, h * 0.7, w, h * 0.3); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const x = (i + (j % 2) * 0.5) * w / 8, y = h * (0.75 + j * 0.09); poly(ctx, "#23406a", [[x - w * 0.045, y], [x, y - h * 0.035], [x + w * 0.045, y], [x, y + h * 0.035]]); poly(ctx, "#d9b25a", [[x - w * 0.018, y], [x, y - h * 0.015], [x + w * 0.018, y], [x, y + h * 0.015]]); }
  R(ctx, "#8a5a2a", cx + w * 0.23, 0, u * 0.03, h * 0.74); for (let i = 0; i < 7; i++) R(ctx, "#e3c06a", cx + w * 0.23 - u * 0.004, h * (0.05 + i * 0.1), u * 0.038, u * 0.012);
  // sedir ve dede
  R(ctx, "#7a1f2b", cx - u * 0.36, h * 0.74, u * 0.72, h * 0.12, "#3a0a12"); R(ctx, "#e3c06a", cx - u * 0.36, h * 0.74, u * 0.72, u * 0.012); for (const k of [-1, 1]) { ctx.fillStyle = "#a83a44"; ctx.beginPath(); ctx.roundRect(cx + k * u * 0.25 - u * 0.075, h * 0.74 - u * 0.17, u * 0.15, u * 0.17, u * 0.03); ctx.fill(); ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = u * 0.004; ctx.stroke(); }
  seated(ctx, cx, h * 0.77, u * 0.6, { robe: "#efe6d2", inner: "#fbf6ea", trim: "#d9b25a", sash: "#d9b25a", hat: "sarik", rank: "padisah", beard: "#f2efe8", beardLen: 1.7, skin: "#d8ab88", brow: "#dcd8d0", eye: "#5a4a34", t: d, pose: "lap", dir: 0, big: true, cushion: "#23406a", seed: 4 });
  if (d > 5 && d < 13) glow(ctx, cx, h * 0.3, u * 0.3, "255,240,200", 0.16 + 0.06 * Math.sin(d));
  // şamdan ve sen
  const mx = cx + u * 0.5; ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.moveTo(mx - u * 0.05, h * 0.92); ctx.lineTo(mx + u * 0.05, h * 0.92); ctx.lineTo(mx + u * 0.012, h * 0.86); ctx.lineTo(mx + u * 0.012, h * 0.74); ctx.lineTo(mx - u * 0.012, h * 0.74); ctx.lineTo(mx - u * 0.012, h * 0.86); ctx.fill(); R(ctx, "#f4ead2", mx - u * 0.012, h * 0.74 - u * 0.1, u * 0.024, u * 0.1);
  if (lit > 0.02) { E(ctx, `rgba(255,214,130,${lit})`, mx + Math.sin(d * 4) * u * 0.004 * (1 + d / 5), h * 0.74 - u * 0.12, u * 0.012, u * 0.026 * fl); } else for (let i = 0; i < 5; i++) E(ctx, "rgba(210,205,200,.2)", mx + Math.sin(d * 2 + i) * u * 0.02, h * 0.74 - u * (0.13 + i * 0.04), u * 0.014, u * 0.02);
  person(ctx, cx - u * 0.52, h * 1.0, u * 0.5, { ...ME, t: d, dir: 1, look: 0.7, armTo: [0.02, -0.55], backTo: [0.05, -0.53] });
  ctx.fillStyle = `rgba(6,3,14,${0.2 + 0.62 * out})`; ctx.fillRect(0, 0, w, h); if (lit > 0) { ctx.globalCompositeOperation = "soft-light"; glow(ctx, mx, h * 0.62, u * 1.0, "255,205,130", 0.75 * lit * fl); ctx.globalCompositeOperation = "source-over"; } vignette(ctx, w, h, 0.34, "rgba(4,1,8,.85)");
};

// ---- kâbus: çinili uzun koridor, tek mum; dilsiz üç gölge ellerinde ipek kementle yaklaşır
D.kabus = (ctx, w, h, d, look, ex = {}) => {
  const u = Math.min(w, h), beat = Math.pow(Math.max(0, Math.sin(d * 3.2)), 8), near = ex.near ?? clamp01(d / 28), vx = w * 0.5, vy = h * 0.42;
  ctx.fillStyle = "#0a0608"; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) { const k = Math.pow(0.72, i), k2 = k * 0.72, a = w * 0.62, b = h * 0.78, c = v => `rgb(${Math.round(v * 1.05 * (0.35 + k * 0.65))},${Math.round(v * 0.82 * (0.35 + k * 0.65))},${Math.round(v * 0.8 * (0.35 + k * 0.65))})`;
    for (const s of [-1, 1]) { poly(ctx, c(i % 2 ? 58 : 66), [[vx + s * a * k, vy - b * k], [vx + s * a * k2, vy - b * k2], [vx + s * a * k2, vy + b * k2 * 0.75], [vx + s * a * k, vy + b * k * 0.75]]); poly(ctx, i % 2 ? "#1c2e48" : "#22385a", [[vx + s * a * k, vy + b * k * 0.12], [vx + s * a * k2, vy + b * k2 * 0.12], [vx + s * a * k2, vy + b * k2 * 0.42], [vx + s * a * k, vy + b * k * 0.42]]); }
    poly(ctx, c(i % 2 ? 46 : 38), [[vx - a * k, vy + b * k * 0.75], [vx + a * k, vy + b * k * 0.75], [vx + a * k2, vy + b * k2 * 0.75], [vx - a * k2, vy + b * k2 * 0.75]]); poly(ctx, i % 2 ? "#4a121c" : "#3c0e16", [[vx - a * k * 0.3, vy + b * k * 0.75], [vx + a * k * 0.3, vy + b * k * 0.75], [vx + a * k2 * 0.3, vy + b * k2 * 0.75], [vx - a * k2 * 0.3, vy + b * k2 * 0.75]]);
    ctx.strokeStyle = c(96); ctx.lineWidth = u * 0.03 * k; ctx.beginPath(); ctx.moveTo(vx - a * k2, vy + b * k2 * 0.75); ctx.lineTo(vx - a * k2, vy - b * k2 * 0.35); ctx.quadraticCurveTo(vx - a * k2 * 0.8, vy - b * k2 * 0.8, vx, vy - b * k2 * 0.95); ctx.quadraticCurveTo(vx + a * k2 * 0.8, vy - b * k2 * 0.8, vx + a * k2, vy - b * k2 * 0.35); ctx.lineTo(vx + a * k2, vy + b * k2 * 0.75); ctx.stroke(); }
  glow(ctx, vx, vy + h * 0.03, u * 0.3, "210,150,100", 0.3 + 0.1 * Math.sin(d * 1.3));
  const s = h * lerp(0.2, 0.56, near), y = vy + h * lerp(0.13, 0.46, near);
  for (const i of [0, 2, 1]) { const x = vx + (i - 1) * s * 0.42; person(ctx, x, y - (i === 1 ? 0 : s * 0.05), s, { act: "walk", amp: 0.35, t: d * 0.8 + i, dir: i === 2 ? -1 : 1, robe: "#1a1418", inner: "#2a2024", trim: "#3a2a2c", sash: "#4a1a20", hat: "bork", beard: "#0c0808", beardLen: 0.3, skin: "#5a4438", seed: i, armTo: i === 1 ? [0.2, -0.5] : undefined, backTo: i === 1 ? [-0.2, -0.5] : undefined }); }
  ctx.strokeStyle = "#d8c8a8"; ctx.lineWidth = Math.max(1.5, s * 0.014); ctx.beginPath(); ctx.moveTo(vx - s * 0.2, y - s * 0.5); ctx.bezierCurveTo(vx - s * 0.1, y - s * (0.28 + 0.04 * Math.sin(d * 2)), vx + s * 0.1, y - s * (0.28 - 0.04 * Math.sin(d * 2)), vx + s * 0.2, y - s * 0.5); ctx.stroke();
  ctx.fillStyle = `rgba(6,2,6,${0.42 - near * 0.14})`; ctx.fillRect(0, 0, w, h);
  const cx = w * 0.13, cy = h * 0.9, fl = 0.7 + 0.3 * Math.sin(d * 11) * Math.sin(d * 7.3); R(ctx, "#b8903e", cx - u * 0.04, cy, u * 0.08, u * 0.015); R(ctx, "#efe2c4", cx - u * 0.014, cy - u * 0.12, u * 0.028, u * 0.12); glow(ctx, cx, cy - u * 0.15, u * 0.42, "255,190,110", 0.34 * fl); E(ctx, `rgba(255,214,140,${fl})`, cx + Math.sin(d * 5) * u * 0.004, cy - u * 0.145, u * 0.012, u * 0.028);
  ctx.fillStyle = `rgba(120,10,20,${0.08 + beat * 0.2 + near * 0.08})`; ctx.fillRect(0, 0, w, h); vignette(ctx, w, h, 0.26 - beat * 0.05, "rgba(0,0,0,.94)");
};

// ---- Manisa sarayı: ağabeyinle tahta kılıç, uçurtma; Murad kapıdan girer, kapı kapanır
D.manisa = (ctx, w, h, d) => {
  const u = Math.min(w, h), go = clamp01((d - 10) / 8), fade = clamp01((d - 16) / 8);
  ctx.fillStyle = grad(ctx, h, [[0, "#3a4a7a"], [0.5, "#c98a6a"], [0.8, "#f0c080"], [1, "#e8b070"]]); ctx.fillRect(0, 0, w, h);
  glow(ctx, w * 0.2, h * 0.5, u * 0.36, "255,220,160", 0.6); E(ctx, "#ffeccc", w * 0.2, h * 0.5, u * 0.06, u * 0.06);
  ridge(ctx, "#8a7a86", w, h * 0.5, u * 0.09, 0.6, 0, h); ridge(ctx, "#8a8a68", w, h * 0.63, u * 0.04, 2.6, 0, h);
  at(ctx, w * 0.36, () => mosque(ctx, 0, h * 0.7, u * 0.26, d)); for (let i = 0; i < 7; i++) at(ctx, w * (0.03 + i * 0.042) + (i > 4 ? w * 0.2 : 0), () => house(ctx, i * 0.01, h * (0.71 + (i % 2) * 0.012), u * 0.085, u * 0.06, ["#a8452f", "#b0553a"][i % 2], true));
  R(ctx, "#8f9c50", 0, h * 0.72, w, h * 0.28); poly(ctx, "#d8c090", [[w * 0.74, h * 0.8], [w * 0.86, h * 0.8], [w * 0.6, h], [w * 0.28, h]]);
  // saray köşkü: revak, kubbe, çini alınlık
  const px = w * 0.8, py = h * 0.8, pw = u * 0.3; R(ctx, "#e2d2b0", px - pw, py - u * 0.3, pw * 2, u * 0.3, "#a8926a"); E(ctx, "#7f93a4", px, py - u * 0.33, u * 0.15, u * 0.14); R(ctx, "#e2d2b0", px - pw, py - u * 0.33, pw * 2, u * 0.05, "#a8926a"); R(ctx, "#1f5fa8", px - pw, py - u * 0.27, pw * 2, u * 0.022); ctx.strokeStyle = "#d9b25a"; ctx.lineWidth = u * 0.006; ctx.beginPath(); ctx.moveTo(px, py - u * 0.47); ctx.lineTo(px, py - u * 0.53); ctx.stroke(); poly(ctx, "#8a4a30", [[px - pw * 1.08, py - u * 0.33], [px + pw * 1.08, py - u * 0.33], [px + pw * 0.98, py - u * 0.36], [px - pw * 0.98, py - u * 0.36]]);
  for (const k of [-0.76, -0.46, 0.46, 0.76]) { ctx.fillStyle = "#ffe0a0"; ctx.beginPath(); const x = px + k * pw, y = py - u * 0.1; ctx.moveTo(x - u * 0.028, y); ctx.lineTo(x - u * 0.028, y - u * 0.07); ctx.quadraticCurveTo(x, y - u * 0.115, x + u * 0.028, y - u * 0.07); ctx.lineTo(x + u * 0.028, y); ctx.fill(); ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = u * 0.004; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - u * 0.09); ctx.moveTo(x - u * 0.028, y - u * 0.045); ctx.lineTo(x + u * 0.028, y - u * 0.045); ctx.stroke(); }
  const door = 1 - clamp01((d - 15) / 2), kapi = (x0, x1) => { ctx.beginPath(); ctx.moveTo(x0, py); ctx.lineTo(x0, py - u * 0.13); ctx.quadraticCurveTo((x0 + x1) / 2, py - u * 0.23, x1, py - u * 0.13); ctx.lineTo(x1, py); ctx.closePath(); };
  kapi(px - u * 0.07, px + u * 0.07); ctx.fillStyle = "#1e120c"; ctx.fill(); ctx.strokeStyle = "#1f5fa8"; ctx.lineWidth = u * 0.014; ctx.stroke(); glow(ctx, px, py - u * 0.08, u * 0.09, "255,220,150", 0.55 * door);
  if (door < 1) { ctx.save(); kapi(px - u * 0.07, px + u * 0.07); ctx.clip(); for (const k of [-1, 1]) { const x = px + k * u * 0.07; R(ctx, "#6a4428", k < 0 ? x : x - u * 0.07 * (1 - door), py - u * 0.2, u * 0.07 * (1 - door), u * 0.2, "#3a2212"); } if (door < 0.1) for (const k of [-1, 1]) E(ctx, "#d9b25a", px + k * u * 0.014, py - u * 0.08, u * 0.007, u * 0.009); ctx.restore(); }
  for (const x of [0.57, 0.965]) cypress(ctx, w * x, h * 0.84, u * 0.4, d); tree(ctx, w * 0.06, h * 0.84, u * 0.13, d);
  for (let i = 0; i < 26; i++) { const x = rnd(i + 9) * w * 0.7, y = h * (0.86 + rnd(i + 40) * 0.13); E(ctx, ["#d8402e", "#f2e9d0", "#e0b040"][i % 3], x, y, u * 0.006, u * 0.006); }
  const kx = w * 0.42 + Math.sin(d * 0.7) * u * 0.06 + Math.max(0, d - 18) * u * 0.05, ky = h * 0.2 + Math.cos(d * 0.9) * u * 0.03 - Math.max(0, d - 18) * u * 0.02, kidX = w * 0.26, kidY = h * 0.96;
  if (d < 18) { ctx.strokeStyle = "rgba(250,240,220,.7)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(kx, ky + u * 0.06); ctx.quadraticCurveTo(lerp(kx, kidX, 0.5), lerp(ky, kidY, 0.6), kidX - u * 0.05, kidY - u * 0.12); ctx.stroke(); }
  ctx.save(); ctx.translate(kx, ky); ctx.rotate(Math.sin(d * 1.3) * 0.2); for (const [c, p] of [["#b0222e", [[0, -0.06], [0.042, 0], [0, 0]]], ["#e3c06a", [[0, -0.06], [-0.042, 0], [0, 0]]], ["#2c4f7c", [[0, 0.07], [0.042, 0], [0, 0]]], ["#2f6b55", [[0, 0.07], [-0.042, 0], [0, 0]]]]) poly(ctx, c, p.map(([a, b]) => [a * u, b * u])); ctx.strokeStyle = "#f0d79a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, u * 0.07); ctx.bezierCurveTo(u * 0.04, u * 0.11, -u * 0.04, u * 0.15, Math.sin(d * 3) * u * 0.02, u * 0.21); ctx.stroke(); for (let i = 1; i < 4; i++) E(ctx, "#b0222e", Math.sin(i * 2) * u * 0.012, u * (0.07 + i * 0.035), u * 0.01, u * 0.005); ctx.restore();
  const play = go < 0.02, mx = lerp(w * 0.42, px, ease(go)), my = lerp(h * 0.96, py, ease(go));
  if (d < 16.5) person(ctx, mx, my, u * 0.3 * (1 - go * 0.45), { t: d * 1.4, act: play ? "talk" : "walk", sword: play, dir: play ? -1 : 1, robe: "#2c4f7c", trim: "#e3c06a", hat: "takke", hatColor: "#1e2e4a", beard: null, seed: 3 });
  person(ctx, kidX, kidY, u * 0.26, { t: d * 1.4, act: play ? "talk" : "stand", sword: play, dir: 1, ...COCUK(), seed: 1, look: 0.6, armTo: play ? undefined : [0.24, -0.86] });
  birdsV(ctx, w * 0.6, h * 0.25, 4, u * 0.014, d); if (fade > 0) { ctx.fillStyle = `rgba(40,36,50,${0.55 * fade})`; ctx.fillRect(0, 0, w, h); } vignette(ctx, w, h, 0.42, "rgba(30,14,10,.6)");
};

// ---- gece atlısı: uyuyan köyler, ay ışığında kale; ufukta kubbeli şehir belirir
D.ulak = (ctx, w, h, d) => {
  const u = Math.min(w, h), city = clamp01((d - 14) / 10), X = (i, gap, n, sp) => wrap(i * gap - d * sp * w, -gap, n * gap - gap);
  ctx.fillStyle = grad(ctx, h * 0.75, [[0, "#070b20"], [0.6, "#16244a"], [1, "#3a4a72"]]); ctx.fillRect(0, 0, w, h); stars(ctx, w, h, d, 90, 0.55);
  glow(ctx, w * 0.78, h * 0.2, u * 0.3, "220,230,255", 0.35); E(ctx, "#eef0f4", w * 0.78, h * 0.2, u * 0.07, u * 0.07); E(ctx, "#d4d9e2", w * 0.765, h * 0.19, u * 0.014, u * 0.012); E(ctx, "#d4d9e2", w * 0.8, h * 0.22, u * 0.02, u * 0.015);
  ridge(ctx, "#1c2a50", w, h * 0.56, u * 0.06, 3, d * w * 0.01, h);
  if (city > 0) { ctx.globalAlpha = city; for (const [x, s] of [[0.62, 0.34], [0.84, 0.24], [0.43, 0.22]]) at(ctx, w * x, () => mosque(ctx, 0, h * 0.62, u * s, 0)); glow(ctx, w * 0.62, h * 0.6, u * 0.6, "255,210,140", 0.25); ctx.globalAlpha = 1; }
  ridge(ctx, "#22334a", w, h * 0.64, u * 0.03, 1.3, d * w * 0.03, h);
  for (let i = 0; i < 9; i++) at(ctx, X(i, w * 0.21, 9, 0.07), () => { if (i % 4 === 3) { cypress(ctx, 0, h * 0.7, u * 0.18, d); cypress(ctx, u * 0.07, h * 0.7, u * 0.14, d); } else for (let j = 0; j < 2; j++) house(ctx, j * u * 0.12, h * (0.695 + j * 0.008), u * 0.11, u * 0.085, "#8a3a2a", (i + j) % 3 !== 1); });
  ctx.fillStyle = "rgba(14,22,56,.55)"; ctx.fillRect(0, h * 0.4, w, h * 0.32); for (let i = 0; i < 9; i++) if (i % 4 !== 3) glow(ctx, X(i, w * 0.21, 9, 0.07), h * 0.66, u * 0.05, "255,200,110", 0.4);
  R(ctx, "#1e2c30", 0, h * 0.7, w, h * 0.3); R(ctx, "#4a4a56", 0, h * 0.79, w, h * 0.13); for (let i = 0; i < 24; i++) E(ctx, "rgba(20,22,34,.5)", wrap(rnd(i) * w * 1.2 - d * w * 0.4, -20, w * 1.2), h * (0.8 + rnd(i + 9) * 0.11), u * 0.008, u * 0.004);
  const hx = w * 0.42, hy = h * 0.81, s = u * 0.36; for (let i = 0; i < 9; i++) { const q = (d * 1.7 + i / 9) % 1; E(ctx, `rgba(120,124,150,${0.35 * (1 - q)})`, hx - s * (0.35 + q * 0.9), hy + s * (0.17 - q * 0.1), s * (0.04 + q * 0.1), s * (0.03 + q * 0.05)); }
  gallopHorse(ctx, hx, hy, s, d, { k: 0.72, coat: "#3a2620", mane: "#160e0a", tack: { eyer: { col: "#7a1f2b", trim: "#c9a24a" } }, speed: 9, rider: { robe: "#2c4f7c", trim: "#c9a24a", beard: "#2a1a10", rank: "aga" } });
  const tx = hx + s * 0.24, ty = hy - s * 0.92; ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = s * 0.026; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(tx - s * 0.05, ty + s * 0.3); ctx.lineTo(tx, ty); ctx.stroke(); const fl = 1 + 0.2 * Math.sin(d * 17); glow(ctx, tx, ty - s * 0.05, s * 0.9 * fl, "255,170,80", 0.42); for (const [c, r] of [["#e8622a", 1], ["#ffb040", 0.68], ["#fff0b0", 0.36]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(tx - s * 0.045 * r, ty); ctx.quadraticCurveTo(tx - s * 0.1 * r, ty - s * 0.08 * r, tx - s * 0.1 * r, ty - s * 0.2 * r * fl); ctx.quadraticCurveTo(tx + s * 0.05 * r, ty - s * 0.12 * r, tx + s * 0.045 * r, ty); ctx.fill(); }
  // göğsünde mühürlü mektup
  ctx.save(); ctx.translate(hx + s * 0.02, hy - s * 0.64); ctx.rotate(-0.3); R(ctx, "#f4e8cc", -s * 0.045, -s * 0.03, s * 0.09, s * 0.06, "#a8905e"); E(ctx, "#b0222e", 0, 0, s * 0.014, s * 0.014); ctx.restore(); vignette(ctx, w, h, 0.4, "rgba(0,2,14,.75)");
};

// ---- altın tarla: başaklar, gelincikler, uzakta köy; atın sana koşar
D.at = (ctx, w, h, d, look, ex = {}) => {
  const u = Math.min(w, h), hz = ex.horse || {}; ctx.fillStyle = grad(ctx, h * 0.6, [[0, "#5a94cc"], [0.7, "#b8d8ea"], [1, "#fbe6b0"]]); ctx.fillRect(0, 0, w, h * 0.62); glow(ctx, w * 0.8, h * 0.18, u * 0.4, "255,240,190", 0.7); E(ctx, "#fff4cf", w * 0.8, h * 0.18, u * 0.06, u * 0.06);
  for (let i = 0; i < 4; i++) { const x = wrap(rnd(i) * w + d * u * 0.02, -u * 0.3, w + u * 0.3), y = h * (0.1 + rnd(i + 4) * 0.2); for (const [a, b, r] of [[-0.07, 0, 0.05], [0, -0.025, 0.065], [0.075, 0, 0.05]]) E(ctx, "rgba(255,255,255,.88)", x + a * u, y + b * u, r * u * 1.3, r * u * 0.75); }
  ridge(ctx, "#9ab2c0", w, h * 0.47, u * 0.06, 2.2, 0, h); ridge(ctx, "#8aa866", w, h * 0.54, u * 0.03, 0.7, 0, h); at(ctx, w * 0.24, () => mosque(ctx, 0, h * 0.565, u * 0.16, d)); for (let i = 0; i < 6; i++) at(ctx, w * (0.32 + i * 0.05), () => house(ctx, i * 0.01, h * (0.566 + (i % 2) * 0.008), u * 0.08, u * 0.055, ["#a8452f", "#b0553a"][i % 2], false)); for (const x of [0.62, 0.68, 0.9, 0.96]) cypress(ctx, w * x, h * 0.575, u * 0.13, d);
  ctx.fillStyle = grad(ctx, h, [[0, "#ecc860"], [1, "#c08e34"]], h * 0.55); ctx.fillRect(0, h * 0.56, w, h * 0.44);
  const ear = i => { const q = rnd(i + 610) ** 0.8, y = h * (0.59 + q * 0.42), x = rnd(i + 600) * w, l = u * (0.028 + q * 0.09), sw = Math.sin(d * 2.2 - x / w * 6) * l * 0.35; ctx.strokeStyle = "#a87a2a"; ctx.lineWidth = Math.max(1, l * 0.05); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * 0.4, y - l * 0.6, x + sw, y - l); ctx.stroke(); for (let j = 0; j < 4; j++) for (const s of [-1, 1]) E(ctx, j % 2 ? "#f2d27a" : "#dcb04c", x + sw * (0.8 + j * 0.07) + s * l * 0.045, y - l * (0.82 + j * 0.075), l * 0.03, l * 0.055, s * 0.5); if (i % 11 === 0) { E(ctx, "#d8362a", x + l * 0.3, y - l * 0.6, l * 0.13, l * 0.1); E(ctx, "#2a1410", x + l * 0.3, y - l * 0.6, l * 0.04, l * 0.035); } };
  const N = 190, ord = D._ord || (D._ord = [...Array(N).keys()].sort((a, b) => rnd(a + 610) - rnd(b + 610))), k = (d * 0.09 + 0.12) % 1, dir = k < 0.5 ? 1 : -1, x = dir > 0 ? lerp(-u * 0.4, w + u * 0.4, k * 2) : lerp(w + u * 0.4, -u * 0.4, (k - 0.5) * 2), y = h * (dir > 0 ? 0.8 : 0.7), cut = dir > 0 ? 0.6 : 0.33;
  ord.forEach((i, n) => n < N * cut && ear(i));
  gallopHorse(ctx, x, y, u * (dir > 0 ? 0.36 : 0.28), d * 1.1, { k: 1, dir, coat: hz.coat || "#e6e0d4", mane: hz.mane || "#8a8274", tack: {} }); for (let i = 0; i < 6; i++) { const q = (d * 0.5 + rnd(i + 700)) % 1; E(ctx, `rgba(240,214,150,${0.4 * (1 - q)})`, x - dir * u * (0.3 + q * 0.3), y - q * u * 0.05, u * (0.02 + q * 0.04), u * (0.01 + q * 0.02)); }
  person(ctx, w * 0.12, h * 0.99, u * 0.42, { ...ME, t: d, dir: 1, look: 0.7, armTo: [0.22, -0.96] }); ord.forEach((i, n) => n >= N * cut && ear(i)); birdsV(ctx, w * 0.6, h * 0.2, 4, u * 0.014, d); vignette(ctx, w, h, 0.5, "rgba(60,40,10,.4)");
};
