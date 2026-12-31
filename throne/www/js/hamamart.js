// Hamam insanları: peştemalli yıkananlar, göbek taşında uzanan, kese süren tellak, tas ve nalın.
// Sade düz çizim; kollar omuzdan çıkan tek parça ten (insan.js kol), eller el.js drawHand ile.
import { drawFace } from "./face.js";
import { drawHand } from "./el.js";
import { kol, kapsul, dirsek } from "./insan.js";

const TAU = Math.PI * 2;
const hx = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const dk = (h, k) => "rgb(" + hx(h).map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(",") + ")";
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); ctx.fill(); };
const ease = k => k * k * (3 - 2 * k);

// pirinç tas: ağzı yukarı, tilt ile döker
export function tas(ctx, x, y, r, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.fillStyle = "#c9a24a"; ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = Math.max(1, r * 0.1);
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r * 0.9, r * 0.75, 0, r * 0.8); ctx.quadraticCurveTo(r * 0.9, r * 0.75, r, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  E(ctx, "#e2c47a", 0, 0, r, r * 0.28); ctx.strokeStyle = "#8a6a2a"; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.28, 0, 0, TAU); ctx.stroke();
  E(ctx, "#9cc4d0", 0, r * 0.03, r * 0.78, r * 0.18);
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.35); ctx.quadraticCurveTo(-r * 0.3, r * 0.6, r * 0.1, r * 0.62); ctx.stroke();
  ctx.restore();
}

// peştemal deseni: kırmızı zemin, ince ak çubuklar, etekte çift şerit
function pestemal(ctx, path, c1, c2, x0, x1, y0, y1) {
  ctx.save(); path(); ctx.fillStyle = c1; ctx.fill(); ctx.clip();
  ctx.strokeStyle = c2; ctx.globalAlpha = 0.55;
  const w = (x1 - x0) / 9; ctx.lineWidth = Math.max(1, w * 0.18);
  for (let x = x0 + w * 0.5; x < x1; x += w) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  ctx.globalAlpha = 0.9; ctx.lineWidth = Math.max(1.5, (y1 - y0) * 0.035);
  for (const k of [0.86, 0.93]) { ctx.beginPath(); ctx.moveTo(x0, y0 + (y1 - y0) * k); ctx.lineTo(x1, y0 + (y1 - y0) * k); ctx.stroke(); }
  ctx.restore();
  path(); ctx.strokeStyle = dk(c1, 0.6); ctx.lineWidth = Math.max(1, (x1 - x0) * 0.02); ctx.stroke();
}

// ayaktaki ya da oturan yıkanan. x,y ayak hizası, s boy. o.front / o.back: el hedefi [x, y] (eğilmeden önceki yerel ölçü, s katı)
// o.frontPose / o.backPose: "rest" | "open" | "fist" · o.tasIn: tas öndeki elde, o.tasTilt · o.sit: alçak taşta oturur · o.bend: belden eğilme (radyan)
export function bather(ctx, x, y, s, o = {}) {
  const t = o.t || 0, sd = o.seed || 0, skin = o.skin || "#d9a882", sk2 = dk(skin, 0.9), line = dk(skin, 0.68);
  const pc = o.pest || "#b8353a", pc2 = o.pest2 || "#f2ebe0", sit = !!o.sit, U = sit ? s * 0.22 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.dir || 1, 1); ctx.lineCap = "round"; ctx.lineJoin = "round";
  E(ctx, "rgba(0,0,0,.18)", 0, 0, s * 0.2, s * 0.03);
  const G = o.on || 1, yW = -s * 0.5 + U, sh = yW - s * 0.29 * G, hc = sh - s * 0.115 * (0.6 + 0.4 * G), hr = s * 0.072;   // o.on: bize doğru eğilince gövde kısalır, baş öne iner
  // bacaklar ve nalınlar
  const nalin = (fx) => {
    ctx.fillStyle = "#6a4426"; ctx.strokeStyle = "#3a2414"; ctx.lineWidth = Math.max(1, s * 0.005);
    ctx.beginPath(); ctx.rect(fx - s * 0.035, -s * 0.022, s * 0.08, s * 0.014); ctx.fill(); ctx.stroke();
    ctx.fillRect(fx - s * 0.03, -s * 0.009, s * 0.012, s * 0.009); ctx.fillRect(fx + s * 0.03, -s * 0.009, s * 0.012, s * 0.009);
    E(ctx, sk2, fx + s * 0.008, -s * 0.03, s * 0.04, s * 0.013);
    ctx.fillStyle = "#8a2a1e"; ctx.fillRect(fx - s * 0.01, -s * 0.038, s * 0.04, s * 0.012);   // kayış
  };
  const bacak = (k, x0, y0, r0, x1, y1, r1, x2, y2, r2) => { ctx.beginPath(); kapsul(ctx, x0, y0, r0, x1, y1, r1); kapsul(ctx, x1, y1, r1, x2, y2, r2); ctx.strokeStyle = line; ctx.lineWidth = Math.max(1.4, s * 0.01); ctx.stroke(); ctx.fillStyle = k < 0 ? sk2 : skin; ctx.fill();
    ctx.strokeStyle = dk(skin, 0.8); ctx.lineWidth = Math.max(1, s * 0.005); ctx.beginPath(); ctx.moveTo(x1 - s * 0.018, y1 + s * 0.012); ctx.quadraticCurveTo(x1, y1 + s * 0.022, x1 + s * 0.018, y1 + s * 0.012); ctx.stroke(); };
  if (!sit) {
    for (const k of [-1, 1]) {
      bacak(k, k * s * 0.052, -s * 0.44, s * 0.05, k * s * 0.054, -s * 0.24, s * 0.035, k * s * 0.05, -s * 0.045, s * 0.022);
      nalin(k * s * 0.05);
    }
  } else {
    for (const k of [-1, 1]) {   // dizler öne, baldırlar aşağı
      bacak(k, k * s * 0.09, -s * 0.24, s * 0.046, k * s * 0.09, -s * 0.15, s * 0.034, k * s * 0.08, -s * 0.045, s * 0.022);
      nalin(k * s * 0.08);
    }
  }
  // gövde (eğilme belden)
  ctx.save();
  if (o.bend) { ctx.translate(0, yW); ctx.rotate(o.bend); ctx.translate(0, -yW); }
  const toLocal = p => { if (!o.bend) return [p[0] * s, p[1] * s]; const X = p[0] * s, Y = p[1] * s - yW, c = Math.cos(-o.bend), n = Math.sin(-o.bend); return [X * c - Y * n, X * n + Y * c + yW]; };
  const govde = () => { ctx.beginPath(); ctx.moveTo(-s * 0.105, yW + s * 0.06);
    ctx.quadraticCurveTo(-s * 0.09, yW - s * 0.06, -s * 0.105, sh + s * 0.16); ctx.bezierCurveTo(-s * 0.118, sh + s * 0.1, -s * 0.13, sh + s * 0.03, -s * 0.108, sh + s * 0.004);
    ctx.quadraticCurveTo(-s * 0.05, sh - s * 0.008, -s * 0.03, sh - s * 0.045); ctx.lineTo(s * 0.03, sh - s * 0.045); ctx.quadraticCurveTo(s * 0.05, sh - s * 0.008, s * 0.108, sh + s * 0.004);
    ctx.bezierCurveTo(s * 0.13, sh + s * 0.03, s * 0.118, sh + s * 0.1, s * 0.105, sh + s * 0.16); ctx.quadraticCurveTo(s * 0.09, yW - s * 0.06, s * 0.105, yW + s * 0.06); ctx.closePath(); };
  // kol: omuz başı ten rengiyle gövdeye kaynar; pazı, dirsek ve bilek kendi kalınlığında
  const limb = (side, tgt, pose) => {
    const sx = side * s * 0.106, sy = sh + s * 0.042, [tx, ty] = tgt ? toLocal(tgt) : [side * s * 0.128, sh + s * 0.36];
    const e = dirsek(sx, sy, tx, ty, s * 0.165, s * 0.155, side), L = s * 0.088;
    const w = kol(ctx, [sx, sy, ...e], [s * 0.038, s * 0.027, s * 0.02], { fill: skin, line, lw: Math.max(0.8, s * 0.005), fuse: govde, fuseR: 1.3, hand: { skin, len: L, pose: pose || "rest", side } });
    return [w.x + Math.cos(w.a) * L * 0.4, w.y + Math.sin(w.a) * L * 0.4];
  };
  govde(); ctx.strokeStyle = line; ctx.lineWidth = Math.max(1.6, s * 0.01); ctx.stroke(); ctx.fillStyle = skin; ctx.fill();
  // göğüs, karın çizgisi, göbek
  ctx.strokeStyle = dk(skin, 0.8); ctx.lineWidth = Math.max(1, s * 0.005);
  ctx.beginPath(); ctx.moveTo(-s * 0.075, sh + s * 0.1); ctx.quadraticCurveTo(-s * 0.035, sh + s * 0.125, -s * 0.004, sh + s * 0.1);
  ctx.moveTo(s * 0.075, sh + s * 0.1); ctx.quadraticCurveTo(s * 0.035, sh + s * 0.125, s * 0.004, sh + s * 0.1); ctx.stroke();
  E(ctx, dk(skin, 0.7), 0, yW - s * 0.04, s * 0.006, s * 0.008);
  if (o.hair !== false) { ctx.strokeStyle = "rgba(60,40,25,.35)"; ctx.beginPath(); ctx.moveTo(0, sh + s * 0.06); ctx.lineTo(0, sh + s * 0.13); ctx.stroke(); }
  // ıslak parıltı
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = Math.max(1, s * 0.008); ctx.beginPath(); ctx.moveTo(s * 0.09, sh + s * 0.05); ctx.quadraticCurveTo(s * 0.1, sh + s * 0.12, s * 0.085, sh + s * 0.2); ctx.stroke();
  // boyun ve baş
  ctx.fillStyle = sk2; ctx.fillRect(-s * 0.026, sh - s * 0.05, s * 0.052, s * 0.056);
  E(ctx, skin, s * 0.01, hc, hr, hr * 1.13);
  drawFace(ctx, { eye: o.eye, fx: s * 0.01, hc, s, hr, ry: hr * 1.13, ex: s * 0.016, skin, beard: o.beard, beardLen: o.beardLen ?? 0.9, t, sd, talking: false, detail: true });
  if (o.towel) {   // başa sarılı ak havlu
    ctx.fillStyle = "#f4efe4"; ctx.strokeStyle = "#c8bea8"; ctx.lineWidth = Math.max(1, s * 0.005);
    ctx.beginPath(); ctx.ellipse(s * 0.01, hc - hr * 0.55, hr * 1.08, hr * 0.62, 0, Math.PI, TAU); ctx.lineTo(s * 0.01 + hr * 1.08, hc - hr * 0.45); ctx.quadraticCurveTo(s * 0.01, hc - hr * 0.25, s * 0.01 - hr * 1.08, hc - hr * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.01 - hr * 0.8, hc - hr * 0.9); ctx.quadraticCurveTo(s * 0.01, hc - hr * 0.7, s * 0.01 + hr * 0.9, hc - hr * 1.0); ctx.stroke();
  } else {   // kazınmış baş: hafif gölge
    ctx.fillStyle = "rgba(70,50,35,.28)"; ctx.beginPath(); ctx.ellipse(s * 0.01, hc - hr * 0.35, hr * 0.98, hr * 0.8, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  }
  ctx.restore();
  // peştemal: belde sarılı, dize iner; oturanda uylukların üstünü örtüp dizlerin altına sarkar
  const top = yW - s * 0.015, bot = sit ? -s * 0.112 : -s * 0.24;
  const etek = () => {
    ctx.beginPath(); ctx.moveTo(-s * 0.108, top); ctx.quadraticCurveTo(0, top + s * 0.016, s * 0.108, top);
    if (sit) { ctx.bezierCurveTo(s * 0.15, top + s * 0.02, s * 0.156, -s * 0.21, s * 0.148, bot - s * 0.012); ctx.quadraticCurveTo(s * 0.1, bot + s * 0.012, s * 0.05, bot - s * 0.004); ctx.quadraticCurveTo(0, bot + s * 0.03, -s * 0.05, bot - s * 0.004); ctx.quadraticCurveTo(-s * 0.1, bot + s * 0.012, -s * 0.148, bot - s * 0.012); ctx.bezierCurveTo(-s * 0.156, -s * 0.21, -s * 0.15, top + s * 0.02, -s * 0.108, top); }
    else { ctx.quadraticCurveTo(s * 0.125, top + s * 0.1, s * 0.12, bot); ctx.quadraticCurveTo(0, bot + s * 0.02, -s * 0.12, bot); ctx.quadraticCurveTo(-s * 0.125, top + s * 0.1, -s * 0.108, top); }
    ctx.closePath();
  };
  pestemal(ctx, etek, pc, pc2, -s * 0.15, s * 0.15, top, bot + (sit ? s * 0.012 : 0));
  { ctx.save(); etek(); ctx.clip();   // kumaşın ışığı ve kıvrımları
    if (sit) { for (const k of [-1, 1]) { const g = ctx.createRadialGradient(k * s * 0.088, -s * 0.2, s * 0.005, k * s * 0.088, -s * 0.18, s * 0.085); g.addColorStop(0, "rgba(255,255,255,.26)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(-s * 0.2, top, s * 0.4, s * 0.3); } const g = ctx.createLinearGradient(-s * 0.05, 0, s * 0.05, 0); g.addColorStop(0, "rgba(20,6,6,0)"); g.addColorStop(0.5, "rgba(20,6,6,.34)"); g.addColorStop(1, "rgba(20,6,6,0)"); ctx.fillStyle = g; ctx.fillRect(-s * 0.05, top + s * 0.06, s * 0.1, s * 0.2); const u = ctx.createLinearGradient(0, top, 0, top + s * 0.07); u.addColorStop(0, "rgba(20,6,6,.3)"); u.addColorStop(1, "rgba(20,6,6,0)"); ctx.fillStyle = u; ctx.fillRect(-s * 0.2, top, s * 0.4, s * 0.07); }
    else { const g = ctx.createLinearGradient(-s * 0.13, 0, s * 0.13, 0); g.addColorStop(0, "rgba(20,6,6,.3)"); g.addColorStop(0.3, "rgba(255,255,255,.12)"); g.addColorStop(0.55, "rgba(20,6,6,.16)"); g.addColorStop(0.72, "rgba(255,255,255,.1)"); g.addColorStop(1, "rgba(20,6,6,.34)"); ctx.fillStyle = g; ctx.fillRect(-s * 0.15, top, s * 0.3, s * 0.32); }
    ctx.restore(); }
  ctx.strokeStyle = dk(pc, 0.7); ctx.lineWidth = Math.max(1.5, s * 0.012); ctx.beginPath(); ctx.moveTo(-s * 0.1, top + s * 0.006); ctx.quadraticCurveTo(0, top + s * 0.022, s * 0.1, top + s * 0.006); ctx.stroke();   // belde kıvrılan kenar
  ctx.strokeStyle = dk(pc, 0.6); ctx.lineWidth = Math.max(1, s * 0.005); ctx.beginPath(); ctx.moveTo(s * 0.03, top + s * 0.016); if (sit) ctx.quadraticCurveTo(s * 0.046, top + s * 0.06, s * 0.02, bot - s * 0.02); else ctx.quadraticCurveTo(s * 0.05, top + s * 0.1, s * 0.035, bot - s * 0.01); ctx.stroke();   // katlanan ucun izi
  // ön kol en son (gövdenin önünde)
  ctx.save();
  if (o.bend) { ctx.translate(0, yW); ctx.rotate(o.bend); ctx.translate(0, -yW); }
  limb(-1, o.back, o.backPose); const hand = limb(1, o.front, o.frontPose);
  if (o.tasIn) tas(ctx, hand[0], hand[1] - s * 0.01, s * 0.05, o.tasTilt || 0);
  if (o.kese) { ctx.fillStyle = "#5a3a2a"; ctx.beginPath(); ctx.ellipse(hand[0], hand[1], s * 0.03, s * 0.022, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.restore();
}

// göbek taşında yüzüstü uzanan, başı kollarının üstünde. x baş ucu, y taşın üstü, L boy. o.flip: baş sağda
export function lyingBather(ctx, x, y, L, t, o = {}) {
  const skin = o.skin || "#d9a882", line = dk(skin, 0.68), br = Math.sin(t * 1.1) * L * 0.004, pc = o.pest || "#2f6a8a";
  ctx.save(); ctx.translate(x, y); if (o.flip) ctx.scale(-1, 1); ctx.save(); ctx.scale(1, 1.45); ctx.lineJoin = "round"; ctx.lineCap = "round";
  E(ctx, "rgba(0,0,0,.12)", L * 0.5, 0, L * 0.5, L * 0.025);
  // altına serili havlu
  ctx.fillStyle = "#f4efe4"; ctx.fillRect(L * 0.02, -L * 0.012, L * 0.94, L * 0.014);
  // bacaklar
  ctx.fillStyle = dk(skin, 0.92); ctx.strokeStyle = line; ctx.lineWidth = Math.max(1, L * 0.004);
  ctx.beginPath(); ctx.moveTo(L * 0.64, -L * 0.075); ctx.quadraticCurveTo(L * 0.78, -L * 0.07, L * 0.8, -L * 0.06); ctx.quadraticCurveTo(L * 0.9, -L * 0.05, L * 0.95, -L * 0.04);
  ctx.lineTo(L * 0.96, -L * 0.012); ctx.lineTo(L * 0.64, -L * 0.012); ctx.closePath(); ctx.fill(); ctx.stroke();
  E(ctx, dk(skin, 0.85), L * 0.965, -L * 0.035, L * 0.012, L * 0.022);   // taban
  // sırt: omuzdan bele, kürek kemikleri
  ctx.fillStyle = skin; ctx.beginPath(); ctx.moveTo(L * 0.14, -L * 0.012);
  ctx.quadraticCurveTo(L * 0.13, -L * 0.08, L * 0.2, -L * 0.1 - br); ctx.quadraticCurveTo(L * 0.3, -L * 0.115 - br, L * 0.4, -L * 0.09 - br);
  ctx.quadraticCurveTo(L * 0.47, -L * 0.078, L * 0.52, -L * 0.085); ctx.lineTo(L * 0.56, -L * 0.012); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = dk(skin, 0.8); ctx.beginPath(); ctx.moveTo(L * 0.22, -L * 0.085 - br); ctx.quadraticCurveTo(L * 0.27, -L * 0.07, L * 0.3, -L * 0.088 - br); ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = Math.max(1, L * 0.006); ctx.beginPath(); ctx.moveTo(L * 0.24, -L * 0.105 - br); ctx.quadraticCurveTo(L * 0.33, -L * 0.11, L * 0.4, -L * 0.09); ctx.stroke();
  // peştemal kalçada
  pestemal(ctx, () => { ctx.beginPath(); ctx.moveTo(L * 0.5, -L * 0.012); ctx.lineTo(L * 0.5, -L * 0.08); ctx.quadraticCurveTo(L * 0.57, -L * 0.12, L * 0.64, -L * 0.095); ctx.quadraticCurveTo(L * 0.69, -L * 0.07, L * 0.7, -L * 0.012); ctx.closePath(); }, pc, "#f2ebe0", L * 0.5, L * 0.7, -L * 0.12, -L * 0.012);
  ctx.restore();   // gövde ölçeği bitti; kollar ve baş gerçek oranda
  const Y = 1.45;
  ctx.fillStyle = dk(skin, 0.95); ctx.strokeStyle = line; ctx.lineWidth = Math.max(1, L * 0.004);
  ctx.beginPath(); ctx.ellipse(L * 0.09, -L * 0.03 * Y, L * 0.1, L * 0.03, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(L * 0.17, -L * 0.05 * Y, L * 0.06, L * 0.03, -0.35, 0, TAU); ctx.fill(); ctx.stroke();
  // baş yana dönük, yanağı kolda; gözler kapalı, sakal çeneden aşağı
  const hx2 = L * 0.095, hy2 = -L * 0.09 * Y, r = L * 0.058;
  ctx.fillStyle = skin; ctx.strokeStyle = line; ctx.beginPath(); ctx.moveTo(hx2 + r * 0.2, hy2 - r * 0.75);   // boyun ve omuz: baş sırta bağlanır
  ctx.quadraticCurveTo(L * 0.15, -L * 0.15 * Y, L * 0.21, -L * 0.1 * Y); ctx.lineTo(L * 0.22, -L * 0.012); ctx.lineTo(hx2 + r * 0.4, -L * 0.03); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(hx2 + r * 0.2, hy2 - r * 0.75); ctx.quadraticCurveTo(L * 0.15, -L * 0.15 * Y, L * 0.21, -L * 0.1 * Y); ctx.stroke();
  E(ctx, skin, hx2, hy2, r, r * 1.05);
  ctx.strokeStyle = line; ctx.beginPath(); ctx.ellipse(hx2, hy2, r, r * 1.05, 0, 0, TAU); ctx.stroke();
  ctx.fillStyle = o.sac || "rgba(70,50,35,.28)"; ctx.beginPath(); ctx.ellipse(hx2 + r * 0.1, hy2 - r * 0.25, r * 0.9, r * 0.75, 0, Math.PI * 0.95, Math.PI * 1.95); ctx.fill();
  if (o.beard) { ctx.fillStyle = o.beard; ctx.beginPath(); ctx.moveTo(hx2 - r * 0.85, hy2 + r * 0.2); ctx.quadraticCurveTo(hx2 - r * 0.9, hy2 + r * 1.25, hx2 - r * 0.1, hy2 + r * 1.15); ctx.quadraticCurveTo(hx2 + r * 0.6, hy2 + r * 1.05, hx2 + r * 0.85, hy2 + r * 0.3); ctx.quadraticCurveTo(hx2 + r * 0.3, hy2 + r * 0.55, hx2 - r * 0.2, hy2 + r * 0.5); ctx.quadraticCurveTo(hx2 - r * 0.6, hy2 + r * 0.5, hx2 - r * 0.85, hy2 + r * 0.2); ctx.fill(); }
  ctx.strokeStyle = "#3a2414"; ctx.lineWidth = Math.max(1, L * 0.005);
  for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(hx2 + k * r * 0.38 - r * 0.16, hy2 - r * 0.02); ctx.quadraticCurveTo(hx2 + k * r * 0.38, hy2 + r * 0.1, hx2 + k * r * 0.38 + r * 0.16, hy2 - r * 0.02); ctx.stroke(); }
  ctx.strokeStyle = dk(skin, 0.7); ctx.beginPath(); ctx.moveTo(hx2, hy2 + r * 0.05); ctx.lineTo(hx2 - r * 0.06, hy2 + r * 0.3); ctx.stroke();   // burun
  ctx.restore();
}

// kurnada yıkanma döngüsü: musluğu aç, el yıka, tası doldur, başından dök, tası bırak, musluğu kapa.
// Dönüş: { open (musluk açık mı), front, back (dünya koordinatı el yerleri), tas (elde mi), tilt, pour (su dökülüyor mu) }
export function kurnaCycle(t, period, off, k) {
  // k: { tap:[x,y], water:[x,y], rest:[x,y] (tasın kurna kenarındaki yeri), head:[x,y], idleF, idleB }
  const p = (((t + off) / period) % 1 + 1) % 1;
  const fw = Math.sign(k.tap[0] - k.head[0]) || 1;   // kurnaya dönük yön: tas başın önünde, alın hizasının biraz üstünde tutulur
  const PF = [k.head[0] + fw * 30, k.head[1] - 6], PB = [k.head[0] - fw * 4, k.head[1] + 4];
  const keys = [
    [0.00, k.idleF, k.idleB, 0, 0],
    [0.06, k.tap, k.idleB, 0, 0],
    [0.12, [k.water[0] + 6, k.water[1] - 18], [k.water[0] - 10, k.water[1] - 14], 0, 0],
    [0.40, [k.water[0] + 6, k.water[1] - 18], [k.water[0] - 10, k.water[1] - 14], 0, 0],
    [0.46, k.rest, k.idleB, 1, 0],
    [0.52, [k.tap[0], k.tap[1] + 26], k.idleB, 1, 0],
    [0.60, PF, PB, 1, 0],
    [0.74, PF, PB, 1, 1],
    [0.82, k.rest, k.idleB, 1, 0],
    [0.86, k.tap, k.idleB, 0, 0],
    [0.92, k.idleF, k.idleB, 0, 0],
    [1.00, k.idleF, k.idleB, 0, 0],
  ];
  let i = 0; while (i < keys.length - 2 && p >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], u = ease(Math.min(1, (p - a[0]) / (b[0] - a[0] || 1)));
  const L = (P, Q) => [P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u];
  const rub = p > 0.14 && p < 0.4 ? Math.sin(t * 9) * 5 : 0;
  const front = L(a[1], b[1]), back = L(a[2], b[2]); front[0] += rub; back[0] -= rub;
  const pourK = p > 0.62 && p < 0.74 ? 1 : 0;
  return { p, open: p > 0.07 && p < 0.87, front, back, tas: p >= 0.46 && p < 0.82, tilt: pourK ? -0.9 : 0, pour: !!pourK, wash: p > 0.12 && p < 0.4, fill: p > 0.5 && p < 0.56 };
}
