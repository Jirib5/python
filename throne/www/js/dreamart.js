// Rüya sahneleri: uykunun karanlığından sonra gelen düşler. drawDream(ctx, w, h, id, d, look, ex): d = rüyanın başından beri saniye.
import { _t } from "./i18n.js";
import { gallopHorse } from "./anim.js";
import { person, birds, ME } from "./life.js";
import { cypress } from "./flat.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);
function grad(ctx, h, stops, y0 = 0) { const g = ctx.createLinearGradient(0, y0, 0, h); stops.forEach(([k, c]) => g.addColorStop(k, c)); return g; }
function vignette(ctx, w, h, inner, col = "rgba(20,2,8,.85)") {
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * inner, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, col); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}
function glow(ctx, x, y, r, col, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), 0, TAU); ctx.fill();
}
function stars(ctx, w, h, d, n = 70, top = 0.65) {
  for (let i = 0; i < n; i++) { const a = 0.35 + 0.65 * Math.abs(Math.sin(d * (0.6 + rnd(i) * 1.6) + i)); E(ctx, `rgba(255,248,225,${a * 0.85})`, rnd(i + 3) * w, rnd(i + 7) * h * top, 0.7 + rnd(i + 11) * 1.3, 0.7 + rnd(i + 11) * 1.3); }
}
// sırtın o noktadaki yüksekliği: üstünde duran saflar ve tuğlar aynı çizgiye basar
const ridgeAt = (x, w, y, amp, seed, off = 0) => { const q = (x + off) / (w * 0.16); return y - amp * (0.55 * Math.sin(q + seed) + 0.3 * Math.sin(q * 2.3 + seed * 2) + 0.15 * Math.sin(q * 4.7 + seed)); };
function ridge(ctx, col, w, y, amp, seed, off = 0, bottom) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, bottom);
  for (let i = 0; i <= 60; i++) { const u = i / 60, q = (u * w + off) / (w * 0.16); ctx.lineTo(u * w, y - amp * (0.55 * Math.sin(q + seed) + 0.3 * Math.sin(q * 2.3 + seed * 2) + 0.15 * Math.sin(q * 4.7 + seed))); }
  ctx.lineTo(w, bottom); ctx.closePath(); ctx.fill();
}
// at kuyruğundan tuğ: direk, altın top, sallanan kıl
function tug(ctx, x, y, s, t, col = "#2a1a10") {
  ctx.strokeStyle = "#3a2414"; ctx.lineWidth = Math.max(1, s * 0.04); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s); ctx.stroke();
  E(ctx, "#e3c06a", x, y - s, s * 0.06, s * 0.06);
  ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, s * 0.05); ctx.lineCap = "round";
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * s * 0.02, y - s * 0.95); ctx.quadraticCurveTo(x + i * s * 0.05 + Math.sin(t * 3 + i) * s * 0.05, y - s * 0.75, x + i * s * 0.06 + Math.sin(t * 2.4 + i) * s * 0.08, y - s * 0.55); ctx.stroke(); }
}
function sancak(ctx, x, y, top, u, d, col = "#b0222e") {
  ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = u * 0.03; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, top); ctx.stroke();
  E(ctx, "#e3c06a", x, top, u * 0.03, u * 0.03);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, top);
  for (let i = 0; i <= 10; i++) ctx.lineTo(x + i * u * 0.09, top + Math.sin(d * 4 - i * 0.6) * u * 0.05);
  for (let i = 10; i >= 0; i--) ctx.lineTo(x + i * u * 0.09, top + u * 0.55 + Math.sin(d * 4 - i * 0.6) * u * 0.05);
  ctx.fill();
  ctx.fillStyle = "#f4efe4"; ctx.beginPath(); ctx.arc(x + u * 0.42, top + u * 0.28 + Math.sin(d * 4 - 4.6) * u * 0.05, u * 0.12, 0.6, TAU - 0.6); ctx.arc(x + u * 0.46, top + u * 0.28 + Math.sin(d * 4 - 5.1) * u * 0.05, u * 0.1, TAU - 0.7, 0.7, true); ctx.fill();
}
function soldier(ctx, x, y, s, side, t, fight, look, opt = {}) {
  const walk = Math.sin(t * 7), swing = fight ? Math.sin(t * 6 + x * 0.05) : 0.2;
  ctx.save(); ctx.translate(x, y); ctx.scale(side, 1);
  const robe = look ? look.robe : side > 0 ? "#7a1f2b" : "#3a3f48", dark = side > 0 ? "#3a1016" : "#1e2228";
  ctx.strokeStyle = dark; ctx.lineWidth = s * 0.09; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -s * 0.45); ctx.lineTo(walk * s * 0.14, 0); ctx.moveTo(0, -s * 0.45); ctx.lineTo(-walk * s * 0.14, 0); ctx.stroke();
  ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(-s * 0.13, -s * 0.95); ctx.lineTo(s * 0.13, -s * 0.95); ctx.lineTo(s * 0.18, -s * 0.38); ctx.lineTo(-s * 0.18, -s * 0.38); ctx.fill();
  if (look) { ctx.fillStyle = look.trim || "#E8C27A"; ctx.fillRect(-s * 0.15, -s * 0.66, s * 0.3, s * 0.04); }
  E(ctx, "#c99a74", 0, -s * 1.05, s * 0.09, s * 0.1);
  if (look) {   // şehzade: başının arkasına sarkan börk değil, başına oturan sarık ve sorguç
    E(ctx, "#a8452f", 0, -s * 1.2, s * 0.06, s * 0.05);
    E(ctx, "#f4efe4", 0, -s * 1.15, s * 0.13, s * 0.075);
    ctx.strokeStyle = "#cbbca0"; ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.ellipse(0, -s * 1.14, s * 0.125, s * 0.035, 0, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    if (look.plume) { E(ctx, look.plume, s * 0.05, -s * 1.27, s * 0.022, s * 0.08); E(ctx, "#E8C27A", s * 0.05, -s * 1.2, s * 0.018, s * 0.018); }
  } else if (side > 0) {
    ctx.fillStyle = "#f2ece0"; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 1.1); ctx.lineTo(s * 0.1, -s * 1.1); ctx.quadraticCurveTo(s * 0.02, -s * 1.4, -s * 0.22, -s * 1.38); ctx.quadraticCurveTo(-s * 0.08, -s * 1.3, -s * 0.1, -s * 1.1); ctx.fill();
  } else { ctx.fillStyle = "#9aa4b0"; ctx.beginPath(); ctx.arc(0, -s * 1.12, s * 0.11, Math.PI, 0); ctx.fill(); ctx.fillRect(-s * 0.16, -s * 1.13, s * 0.32, s * 0.025); }
  const a = -0.4 - swing * 1.1, hx = s * 0.12 + Math.cos(a) * s * 0.3, hy = -s * 0.85 + Math.sin(a) * s * 0.3;
  ctx.strokeStyle = robe; ctx.lineWidth = s * 0.08; ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.88); ctx.lineTo(hx, hy); ctx.stroke();
  if (opt.bearer) {   // sancaktar: kılıç yerine sancağı taşır
    ctx.restore();
    const px = x + side * s * 0.2, top = y - s * 2.6;
    ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(px, y - s * 0.1); ctx.lineTo(px, top); ctx.stroke();
    E(ctx, "#e3c06a", px, top, s * 0.05, s * 0.05);
    const fw = s * 1.1, fh = s * 0.62;
    ctx.fillStyle = "#b0222e"; ctx.beginPath(); ctx.moveTo(px, top + s * 0.04);
    for (let i = 0; i <= 10; i++) ctx.lineTo(px + side * i * fw / 10, top + s * 0.04 + Math.sin(t * 4 - i * 0.6) * s * 0.05);
    for (let i = 10; i >= 0; i--) ctx.lineTo(px + side * i * fw / 10, top + s * 0.04 + fh + Math.sin(t * 4 - i * 0.6) * s * 0.05);
    ctx.fill();
    const wy = Math.sin(t * 4 - 5) * s * 0.05, cx = px + side * fw * 0.5, cy = top + s * 0.04 + fh / 2 + wy;
    ctx.fillStyle = "#f4efe4"; ctx.beginPath(); ctx.arc(cx, cy, fh * 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = "#b0222e"; ctx.beginPath(); ctx.arc(cx + side * fh * 0.1, cy, fh * 0.25, 0, TAU); ctx.fill();
    return;
  }
  // düz kılıç: namlu, siper ve kabza; senin elinde ucu çatal Zülfikâr
  const ba = a - 0.25, L = s * (opt.zulf ? 0.68 : 0.6), ex = hx + Math.cos(ba) * L, ey = hy + Math.sin(ba) * L, nx = -Math.sin(ba), ny = Math.cos(ba);
  ctx.strokeStyle = "#dfe4ea"; ctx.lineWidth = s * (opt.zulf ? 0.05 : 0.035); ctx.lineCap = "butt";
  if (opt.zulf) {
    const sx = hx + Math.cos(ba) * L * 0.62, sy = hy + Math.sin(ba) * L * 0.62, w2 = s * 0.07;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(sx, sy); ctx.stroke();
    ctx.lineWidth = s * 0.026; ctx.beginPath();
    ctx.moveTo(sx + nx * w2 * 0.5, sy + ny * w2 * 0.5); ctx.lineTo(ex + nx * w2, ey + ny * w2);
    ctx.moveTo(sx - nx * w2 * 0.5, sy - ny * w2 * 0.5); ctx.lineTo(ex - nx * w2, ey - ny * w2); ctx.stroke();
  } else { ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ex, ey); ctx.stroke(); }
  ctx.strokeStyle = opt.zulf ? "#e3c06a" : "#8a7a5a"; ctx.lineWidth = s * 0.03; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(hx + nx * s * 0.08, hy + ny * s * 0.08); ctx.lineTo(hx - nx * s * 0.08, hy - ny * s * 0.08); ctx.stroke();
  ctx.restore();
}
// uzak saflar: mızrak ormanı ve sancaklar
function ranks(ctx, x0, x1, y0, s, col, d, seed, side, yAt) {
  const n = Math.max(6, Math.round((x1 - x0) / (s * 0.22)));
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, i / (n - 1)) + Math.sin(d * 2 + i * 1.7 + seed) * s * 0.03, y = yAt ? yAt(x) + s * 0.04 : y0, bob = Math.abs(Math.sin(d * 3 + i)) * s * 0.03;
    E(ctx, col, x, y - s * 0.35 - bob, s * 0.08, s * 0.32);
    E(ctx, side > 0 ? "#efe6d6" : "#8a94a0", x, y - s * 0.72 - bob, s * 0.07, s * 0.06);
    if (i % 2 === 0) { ctx.strokeStyle = "rgba(40,24,14,.8)"; ctx.lineWidth = Math.max(1, s * 0.025); ctx.beginPath(); ctx.moveTo(x + s * 0.06, y - s * 0.3); ctx.lineTo(x + s * 0.12 * side, y - s * 1.25 - bob); ctx.stroke(); }
  }
}
// kadırga: gövde, kürekler, latin yelkeni
function galley(ctx, x, y, s, d, col = "#5a3218", sail = "#efe2c0", seed = 0) {
  const row = Math.sin(d * 2.6 + seed);
  ctx.strokeStyle = "#3a2010"; ctx.lineWidth = Math.max(1, s * 0.012);
  for (let i = 0; i < 12; i++) { const ox = x - s * 0.42 + i * s * 0.075; ctx.beginPath(); ctx.moveTo(ox, y - s * 0.02); ctx.lineTo(ox - s * 0.06 - row * s * 0.05, y + s * 0.1 + Math.max(0, row) * s * 0.02); ctx.stroke(); }
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s * 0.55, y - s * 0.08); ctx.lineTo(x + s * 0.48, y - s * 0.08); ctx.quadraticCurveTo(x + s * 0.62, y - s * 0.1, x + s * 0.7, y - s * 0.16);
  ctx.lineTo(x + s * 0.44, y + s * 0.02); ctx.lineTo(x - s * 0.48, y + s * 0.02); ctx.quadraticCurveTo(x - s * 0.58, y - s * 0.02, x - s * 0.55, y - s * 0.08); ctx.fill();
  ctx.fillStyle = "#c9a24a"; ctx.fillRect(x - s * 0.5, y - s * 0.07, s * 0.95, s * 0.012);
  ctx.strokeStyle = "#3a2010"; ctx.lineWidth = Math.max(1, s * 0.015); ctx.beginPath(); ctx.moveTo(x, y - s * 0.08); ctx.lineTo(x, y - s * 0.62); ctx.stroke();
  ctx.fillStyle = sail; ctx.beginPath(); ctx.moveTo(x - s * 0.36, y - s * 0.2); ctx.lineTo(x + s * 0.28, y - s * 0.7); ctx.quadraticCurveTo(x + s * 0.1 + Math.sin(d * 1.3 + seed) * s * 0.02, y - s * 0.3, x - s * 0.36, y - s * 0.2); ctx.fill();
  ctx.fillStyle = "#b0222e"; ctx.beginPath(); ctx.moveTo(x, y - s * 0.62); ctx.lineTo(x + s * 0.14, y - s * 0.6 + Math.sin(d * 5 + seed) * s * 0.015); ctx.lineTo(x, y - s * 0.56); ctx.fill();
}

// ============================================================ rüyalar
const D = {};
// Savaş meydanı: gün batımında iki ordu, toplar, ok yağmuru, sipahi akını; önde sen
D.savas = (ctx, w, h, d, look) => {
  const u = Math.min(w, h), zoom = 1 + Math.min(d, 30) * 0.003;
  ctx.save(); ctx.translate(w / 2, h * 0.7); ctx.scale(zoom, zoom); ctx.translate(-w / 2 + Math.sin(d * 0.15) * u * 0.02, -h * 0.7);
  ctx.fillStyle = grad(ctx, h * 0.72, [[0, "#1e0610"], [0.45, "#6e1e1e"], [0.75, "#c4542c"], [1, "#f0a656"]]); ctx.fillRect(-w * 0.1, -h * 0.1, w * 1.2, h * 0.85);
  glow(ctx, w * 0.7, h * 0.6, u * 0.42, "255,196,120", 0.55); E(ctx, "#ffcf86", w * 0.7, h * 0.6, u * 0.12, u * 0.12);
  ridge(ctx, "#6a2618", w, h * 0.6, u * 0.04, 1.3, 0, h);
  // uzak kale yanıyor
  const kx = w * 0.18, ky = h * 0.58;
  ctx.fillStyle = "#3a1410"; ctx.fillRect(kx - u * 0.12, ky - u * 0.08, u * 0.24, u * 0.08);
  for (const [dx, th] of [[-0.12, 0.16], [0, 0.22], [0.12, 0.14]]) ctx.fillRect(kx + dx * u - u * 0.025, ky - th * u, u * 0.05, th * u);
  for (let i = 0; i < 7; i++) { const k = (d * 0.12 + rnd(i)) % 1; E(ctx, `rgba(60,30,26,${0.5 * (1 - k)})`, kx + (rnd(i + 2) - 0.5) * u * 0.1 + k * u * 0.15, ky - u * 0.2 - k * u * 0.4, u * (0.04 + k * 0.1), u * (0.03 + k * 0.07)); }
  E(ctx, `rgba(255,140,60,${0.5 + 0.3 * Math.sin(d * 9)})`, kx, ky - u * 0.2, u * 0.03, u * 0.04);
  // iki ordunun safları: hepsi aynı sırtın üstüne basar (biri havada, biri gömülü durmasın)
  const RY = x => ridgeAt(x, w, h * 0.68, u * 0.02, 3.1);
  ranks(ctx, -w * 0.05, w * 0.42, 0, u * 0.13, "#5a1418", d, 1, 1, RY);
  ranks(ctx, w * 0.58, w * 1.05, 0, u * 0.13, "#22262e", d, 4, -1, RY);
  ridge(ctx, "#4a1a12", w, h * 0.68, u * 0.02, 3.1, 0, h);
  tug(ctx, w * 0.12, RY(w * 0.12) + u * 0.02, u * 0.24, d); tug(ctx, w * 0.32, RY(w * 0.32) + u * 0.02, u * 0.22, d + 1);
  // toplar: ateş, alev, duman halkası
  for (let c = 0; c < 2; c++) {
    const cx = w * (0.22 + c * 0.14), cy = h * 0.76, per = 3.4, k = ((d + c * 1.7) % per) / per;
    ctx.fillStyle = "#2a1a10"; ctx.fillRect(cx - u * 0.05, cy - u * 0.02, u * 0.1, u * 0.025);
    E(ctx, "#3a2414", cx - u * 0.03, cy + u * 0.01, u * 0.02, u * 0.02); E(ctx, "#3a2414", cx + u * 0.03, cy + u * 0.01, u * 0.02, u * 0.02);
    if (k < 0.08) E(ctx, `rgba(255,230,150,${1 - k / 0.08})`, cx + u * 0.08, cy - u * 0.01, u * 0.05, u * 0.03);
    for (let j = 0; j < 4; j++) { const q = clamp01(k * 1.3 - j * 0.05); if (q > 0 && q < 1) E(ctx, `rgba(225,215,200,${0.45 * (1 - q)})`, cx + u * (0.08 + q * 0.18 + j * 0.03), cy - u * (0.02 + q * 0.12), u * (0.03 + q * 0.07), u * (0.02 + q * 0.05)); }
  }
  // ok yağmuru: kavis çizerek karşı safa iner
  for (let v = 0; v < 2; v++) {
    const k = ((d * 0.45 + v * 0.5) % 1);
    for (let i = 0; i < 14; i++) {
      const q = clamp01(k + rnd(i + v * 30) * 0.08), x = lerp(w * 0.3, w * 0.78, q) + (rnd(i) - 0.5) * u * 0.25, y = h * 0.66 - Math.sin(q * Math.PI) * h * 0.3 + (rnd(i + 5) - 0.5) * u * 0.06;
      const ang = Math.atan2(-Math.cos(q * Math.PI) * h * 0.3 * Math.PI, w * 0.48);
      ctx.save(); ctx.translate(x, y); ctx.rotate(-ang); ctx.strokeStyle = "rgba(30,16,10,.75)"; ctx.lineWidth = Math.max(1, u * 0.004); ctx.beginPath(); ctx.moveTo(-u * 0.025, 0); ctx.lineTo(u * 0.025, 0); ctx.stroke(); ctx.restore();
    }
  }
  // ön saflar yürür, ortada çarpışır
  const ground = h * 0.88, s0 = u * 0.2, meet = ease(d / 4);
  // senin başının arkası boş kalsın: sana yakın geçen asker ve atlılar silikleşir
  const heroX = w * 0.36, heroClear = x => clamp01((Math.abs(x - heroX) - s0 * 0.3) / (s0 * 0.35)) * 0.85 + 0.15;
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) {
    const sz = s0 * (0.55 + r * 0.25), y = ground - (1 - r) * s0 * 0.25;
    const lx = lerp(-s0 * 0.6, w * 0.46, meet) - i * s0 * 0.42 - r * s0 * 0.2, rx = lerp(w + s0 * 0.6, w * 0.54, meet) + i * s0 * 0.42 + r * s0 * 0.2;
    ctx.globalAlpha = heroClear(lx); soldier(ctx, lx, y, sz, 1, d + i * 0.7 + r, meet > 0.9);
    ctx.globalAlpha = heroClear(rx); soldier(ctx, rx, y, sz, -1, d + i * 0.9 + r * 2, meet > 0.9);
    ctx.globalAlpha = 1;
  }
  if (meet > 0.9) for (let i = 0; i < 12; i++) {
    const k = (d * 2.2 + rnd(i + 40)) % 1;
    ctx.fillStyle = `rgba(255,${200 + 50 * rnd(i)},120,${1 - k})`;
    ctx.beginPath(); ctx.arc(w * 0.5 + (rnd(i) - 0.5) * s0 * 1.2 + k * s0 * (rnd(i + 3) - 0.5), ground - s0 * 0.7 - k * s0 * 0.5 + (rnd(i + 8) - 0.5) * s0 * 0.4, 1.5 + 2 * (1 - k), 0, TAU); ctx.fill();
  }
  // sipahi akını: üç atlı dörtnala
  for (let i = 0; i < 3; i++) { const hx = wrap(d * w * 0.22 - w * 0.25 - i * u * 0.32, -w * 0.3, w * 1.3); ctx.globalAlpha = heroClear(hx); gallopHorse(ctx, hx, ground - s0 * 0.5 + i * s0 * 0.08, s0 * (0.55 + i * 0.05), d + i * 0.3, { k: 0.72 + i * 0.05, dir: 1, coat: ["#3a2a20", "#6a4026", "#2a1e18"][i], rider: { robe: "#7a1424", head: "sipahi", lance: true } }); ctx.globalAlpha = 1; }
  // toz ve yükselen közler
  for (let i = 0; i < 26; i++) { const k = (d * 0.08 + rnd(i + 70)) % 1; E(ctx, `rgba(255,${150 + 80 * rnd(i)},90,${0.7 * Math.sin(k * Math.PI)})`, rnd(i + 90) * w + Math.sin(d + i) * u * 0.02, h * (0.95 - k * 0.8), 1 + rnd(i) * 1.6, 1 + rnd(i) * 1.6); }
  // sen: önde, bir tümseğin üstünde, kılıcın havada
  E(ctx, "#3a160e", w * 0.36, h * 1.04, u * 0.45, u * 0.12);
  // arkanda Osmanlı sancağını taşıyan sancaktar
  soldier(ctx, w * 0.17, h * 0.98, s0 * 1.15, 1, d * 0.5, false, null, { bearer: true });
  soldier(ctx, w * 0.36 + Math.sin(d * 0.8) * s0 * 0.05, h * 1.0, s0 * 1.35, 1, d, true, look || { robe: "#2f6b55", trim: "#E8C27A" }, { zulf: true });
  ctx.restore();
  vignette(ctx, w, h, 0.3);
};

// Gece atlısı: ay ışığında mühürlü mektupla yol alan bir ulak; ufukta kubbeli bir şehir belirir
D.ulak = (ctx, w, h, d) => {
  const u = Math.min(w, h);
  ctx.fillStyle = grad(ctx, h, [[0, "#070b1e"], [0.6, "#1c2546"], [0.85, "#3a3550"], [1, "#4a3a3e"]]); ctx.fillRect(0, 0, w, h);
  stars(ctx, w, h, d, 90, 0.6);
  glow(ctx, w * 0.78, h * 0.2, u * 0.26, "220,230,255", 0.22); E(ctx, "#eef0ff", w * 0.78, h * 0.2, u * 0.07, u * 0.07); E(ctx, "rgba(170,180,210,.35)", w * 0.765, h * 0.19, u * 0.02, u * 0.015);
  // ufukta şafak ve kubbeli şehir (gittikçe belirir)
  const city = clamp01((d - 9) / 10);
  if (city > 0) {
    ctx.save(); ctx.scale(1, 0.35); glow(ctx, w * 0.9, h * 0.62 / 0.35, u * 0.55, "240,150,90", 0.45 * city); ctx.restore();
    ctx.fillStyle = `rgba(30,24,44,${0.85 * city})`;
    const bx = w * 0.82, by = h * 0.62;
    ctx.beginPath(); ctx.arc(bx, by, u * 0.06, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(bx - u * 0.1, by, u * 0.035, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(bx + u * 0.1, by, u * 0.04, Math.PI, 0); ctx.fill();
    for (const mx of [-0.16, -0.06, 0.06, 0.16]) ctx.fillRect(bx + mx * u - u * 0.005, by - u * 0.12, u * 0.01, u * 0.12);
    ctx.fillRect(bx - u * 0.2, by - u * 0.01, u * 0.4, u * 0.02);
  }
  ridge(ctx, "#141a30", w, h * 0.64, u * 0.05, 2, d * u * 0.05, h);
  ridge(ctx, "#0e1222", w, h * 0.74, u * 0.04, 5, d * u * 0.15, h);
  // yol ve kilometre taşları
  ctx.fillStyle = "#2a2630"; ctx.fillRect(0, h * 0.8, w, h * 0.2);
  ctx.fillStyle = "#3a3440"; ctx.fillRect(0, h * 0.82, w, h * 0.06);
  for (let i = 0; i < 4; i++) { const x = wrap(-d * w * 0.5 + i * w * 0.4, -u * 0.1, w + u * 0.1); ctx.fillStyle = "#7a7468"; ctx.fillRect(x, h * 0.78, u * 0.025, u * 0.05); }
  // rüzgâr çizgileri
  ctx.strokeStyle = "rgba(200,210,240,.18)"; ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) { const x = wrap(-d * w * 0.9 + rnd(i) * w * 2, -w * 0.2, w * 1.2), y = h * (0.3 + rnd(i + 4) * 0.45); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + u * 0.12, y); ctx.stroke(); }
  // atlı ve meşale
  const hx = w * 0.38 + Math.sin(d * 0.5) * u * 0.03, hy = h * 0.86, s = u * 0.32;
  gallopHorse(ctx, hx, hy, s, d * 1.15, { k: 0.75, dir: 1, coat: "#2a1e1a", mane: "#100a08", rider: { robe: "#2a3a4e", cape: "#1a2230", head: "kavuk" } });
  const tx = hx + s * 0.34, ty = hy - s * 1.22;
  ctx.strokeStyle = "#4a3020"; ctx.lineWidth = Math.max(2, s * 0.02); ctx.beginPath(); ctx.moveTo(hx + s * 0.05, hy - s * 0.75); ctx.lineTo(tx, ty); ctx.stroke();
  for (let i = 0; i < 5; i++) E(ctx, `rgba(255,${160 + i * 15},80,${0.55 - i * 0.08})`, tx - i * s * 0.03 - Math.sin(d * 9 + i) * s * 0.01, ty - i * s * 0.02, s * (0.04 - i * 0.004), s * (0.06 - i * 0.006));
  glow(ctx, tx, ty, s * 0.55, "255,170,90", 0.28);
  // mühürlü mektup kucağında parlar
  E(ctx, `rgba(255,220,150,${0.5 + 0.3 * Math.sin(d * 3)})`, hx - s * 0.02, hy - s * 0.62, s * 0.03, s * 0.025);
  vignette(ctx, w, h, 0.32, "rgba(4,6,16,.85)");
};

// Koca çınar: yaprakları dökülür, dalları çıplak kalır, tepesinden bir ışık göğe yükselir
D.cinar = (ctx, w, h, d) => {
  const u = Math.min(w, h), fall = clamp01((d - 3) / 16), gold = clamp01((d - 1) / 10);
  ctx.fillStyle = grad(ctx, h, [[0, "#20162e"], [0.55, "#5a3a48"], [0.8, "#a8644a"], [1, "#d8a060"]]); ctx.fillRect(0, 0, w, h);
  stars(ctx, w, h, d, 40, 0.4);
  ridge(ctx, "#3a2a2c", w, h * 0.78, u * 0.03, 1.7, 0, h);
  ctx.fillStyle = "#2a1e1c"; ctx.fillRect(0, h * 0.86, w, h * 0.14);
  // dökülen yapraklar yerde birikir
  for (let i = 0; i < 40; i++) if (rnd(i + 200) < fall) E(ctx, i % 3 ? "#c9902e" : "#a8642a", rnd(i + 300) * w, h * (0.87 + rnd(i + 310) * 0.1), u * 0.012, u * 0.006);
  // gövde ve dallar
  const cx = w * 0.5, base = h * 0.88, trunk = "#4a3226";
  ctx.fillStyle = trunk; ctx.beginPath(); ctx.moveTo(cx - u * 0.09, base); ctx.quadraticCurveTo(cx - u * 0.05, base - u * 0.25, cx - u * 0.04, base - u * 0.42); ctx.lineTo(cx + u * 0.04, base - u * 0.42); ctx.quadraticCurveTo(cx + u * 0.05, base - u * 0.25, cx + u * 0.09, base); ctx.fill();
  ctx.strokeStyle = trunk; ctx.lineCap = "round";
  const br = [[-0.32, -0.62, 0.035], [0.3, -0.66, 0.035], [-0.16, -0.78, 0.025], [0.14, -0.82, 0.025], [-0.42, -0.5, 0.02], [0.44, -0.52, 0.02], [0, -0.86, 0.03]];
  for (const [bx, by, lw] of br) { ctx.lineWidth = u * lw; ctx.beginPath(); ctx.moveTo(cx, base - u * 0.4); ctx.quadraticCurveTo(cx + bx * u * 0.4, base + by * u * 0.6, cx + bx * u, base + by * u); ctx.stroke(); }
  // yaprak kümeleri: yeşilden altına döner, sonra seyrelir
  const leafA = 1 - clamp01((fall - 0.35) / 0.65);
  // yapraklar opak kümeler halinde katman katman: önce gölge tonu, sonra asıl ton, en son ışık alan uçlar
  // (yarı saydam üst üste binen yuvarlaklar değil; bir taç gibi tek gövde görünür)
  const LV = [];
  for (let i = 0; i < 46; i++) {
    const a = rnd(i) * TAU, r = Math.sqrt(rnd(i + 50)) * u * 0.42;
    if (rnd(i + 99) > leafA) continue;
    LV.push({ i, x: cx + Math.cos(a) * r * 1.1 + Math.sin(d * 0.8 + i) * u * 0.003, y: base - u * 0.64 + Math.sin(a) * r * 0.5, k: clamp01(gold * 1.2 - rnd(i + 7) * 0.3) });
  }
  LV.sort((p, q) => p.y - q.y);
  const g0 = [62, 96, 52], g1 = [214, 156, 60], col = (k, m) => `rgb(${Math.round(lerp(g0[0], g1[0], k) * m)},${Math.round(lerp(g0[1], g1[1], k) * m)},${Math.round(lerp(g0[2], g1[2], k) * m)})`;
  for (const L of LV) E(ctx, col(L.k, 0.6), L.x + u * 0.008, L.y + u * 0.014, u * 0.1, u * 0.068);
  for (const L of LV) E(ctx, col(L.k, 0.82), L.x, L.y, u * 0.08, u * 0.055);
  for (const L of LV) { E(ctx, col(L.k, 1.05), L.x - u * 0.018, L.y - u * 0.016, u * 0.034, u * 0.022);
    for (let j = 0; j < 3; j++) { const la = rnd(L.i * 3 + j) * TAU; ctx.save(); ctx.translate(L.x + Math.cos(la) * u * 0.06, L.y + Math.sin(la) * u * 0.042); ctx.rotate(la); ctx.fillStyle = col(L.k, 0.95); ctx.beginPath(); for (let q = 0; q < 5; q++) { const qa = q / 5 * TAU; ctx.lineTo(Math.cos(qa) * u * 0.014, Math.sin(qa) * u * 0.014); ctx.lineTo(Math.cos(qa + 0.63) * u * 0.006, Math.sin(qa + 0.63) * u * 0.006); } ctx.fill(); ctx.restore(); }
  }
  // düşen yapraklar
  for (let i = 0; i < 24; i++) { const k = (d * 0.09 + rnd(i + 400)) % 1; if (fall < 0.05) continue; const x = cx + (rnd(i + 410) - 0.5) * u * 0.9 + Math.sin(d * 1.5 + i) * u * 0.05, y = base - u * 0.75 + k * u * 0.8;
    ctx.save(); ctx.translate(x, y); ctx.rotate(d * 2 + i); E(ctx, `rgba(214,150,50,${0.9 * Math.sin(k * Math.PI)})`, 0, 0, u * 0.012, u * 0.006); ctx.restore(); }
  // tepeden yükselen ışık
  const rise = clamp01((d - 12) / 22);
  if (rise > 0) { const ly = base - u * 0.86 - rise * h * 0.32; glow(ctx, cx, ly, u * 0.16, "255,240,200", 0.5 * (1 - rise * 0.4)); E(ctx, `rgba(255,250,230,${0.9 - rise * 0.4})`, cx, ly, u * 0.03, u * 0.03); }
  // sen: ağacın dibinde, yukarı bakıyorsun
  person(ctx, w * 0.34, h * 0.97, u * 0.26, { ...ME, t: d, dir: 1, robe: "#2f6b55", trim: "#e3c06a" });
  vignette(ctx, w, h, 0.3, "rgba(14,6,16,.8)");
};

// Manisa: ağabeyinle çocukken tahta kılıçlarla oyun; sonra Murad bir kapıdan girer, kapı kapanır, uçurtma kopar
D.manisa = (ctx, w, h, d) => {
  const u = Math.min(w, h), go = clamp01((d - 10) / 8), fade = clamp01((d - 16) / 8);
  ctx.fillStyle = grad(ctx, h, [[0, "#3a4a7a"], [0.5, "#c98a6a"], [0.8, "#f0c080"], [1, "#e8b070"]]); ctx.fillRect(0, 0, w, h);
  glow(ctx, w * 0.2, h * 0.55, u * 0.36, "255,220,160", 0.6); E(ctx, "rgba(255,236,200,.9)", w * 0.2, h * 0.55, u * 0.07, u * 0.07);
  ridge(ctx, "#7a6a5a", w, h * 0.62, u * 0.06, 0.6, 0, h);
  // saray ve kapı
  const px = w * 0.8, py = h * 0.8;
  ctx.fillStyle = "#d8c4a0"; ctx.fillRect(px - u * 0.2, py - u * 0.28, u * 0.4, u * 0.28);
  ctx.beginPath(); ctx.arc(px, py - u * 0.28, u * 0.12, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#8a6a4a"; ctx.fillRect(px - u * 0.005, py - u * 0.48, u * 0.01, u * 0.08);
  const door = 1 - clamp01((d - 15) / 2);
  ctx.fillStyle = "#1e120c"; ctx.beginPath(); ctx.moveTo(px - u * 0.05, py); ctx.lineTo(px - u * 0.05, py - u * 0.12); ctx.arc(px, py - u * 0.12, u * 0.05, Math.PI, 0); ctx.lineTo(px + u * 0.05, py); ctx.fill();
  if (door < 1) { ctx.fillStyle = "#6a4a2a"; ctx.fillRect(px - u * 0.05, py - u * 0.15, u * 0.1 * (1 - door), u * 0.15); }
  glow(ctx, px, py - u * 0.08, u * 0.08, "255,220,150", 0.5 * door);
  for (const x of [0.1, 0.62, 0.95]) cypress(ctx, w * x, h * 0.86, u * 0.4, d);
  ctx.fillStyle = "#7a8a4a"; ctx.fillRect(0, h * 0.84, w, h * 0.16);
  // uçurtma ve ipi
  const kiteX = w * 0.42 + Math.sin(d * 0.7) * u * 0.06 + (d > 18 ? (d - 18) * u * 0.05 : 0), kiteY = h * 0.2 + Math.cos(d * 0.9) * u * 0.03 - (d > 18 ? (d - 18) * u * 0.02 : 0);
  ctx.save(); ctx.translate(kiteX, kiteY); ctx.rotate(Math.sin(d * 1.3) * 0.2);
  ctx.fillStyle = "#b0222e"; ctx.beginPath(); ctx.moveTo(0, -u * 0.05); ctx.lineTo(u * 0.035, 0); ctx.lineTo(0, u * 0.06); ctx.lineTo(-u * 0.035, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#f0d79a"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, u * 0.06); ctx.quadraticCurveTo(u * 0.02, u * 0.12, -u * 0.01, u * 0.18); ctx.stroke(); ctx.restore();
  const kidX = w * 0.32, kidY = h * 0.92;
  if (d < 18) { ctx.strokeStyle = "rgba(250,240,220,.6)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(kiteX, kiteY + u * 0.06); ctx.quadraticCurveTo(lerp(kiteX, kidX, 0.5), lerp(kiteY, kidY, 0.6), kidX + u * 0.02, kidY - u * 0.12); ctx.stroke(); }
  // iki çocuk: tahta kılıçlarla oynuyor; sonra ağabey kapıya yürür
  const play = 1 - go, mx = lerp(w * 0.46, px, ease(go)), my = lerp(h * 0.92, py, ease(go));
  person(ctx, kidX, kidY, u * 0.2, { t: d * 1.4, act: play > 0.5 ? "talk" : undefined, sword: play > 0.5, dir: 1, robe: "#2f6b55", trim: "#e3c06a", hat: "takke", hatColor: "#2f4a3a", seed: 1 });
  if (d < 16.5) person(ctx, mx, my, u * 0.23 * (1 - go * 0.35), { t: d * 1.4, act: go > 0.02 ? "walk" : "talk", sword: go < 0.02, dir: go > 0.02 ? 1 : -1, robe: "#2c4f7c", trim: "#e3c06a", hat: "takke", hatColor: "#1e2e4a", seed: 3 });
  birds(ctx, w * 0.6, h * 0.25, 3, u * 0.02, d, -1);
  if (fade > 0) { ctx.fillStyle = `rgba(40,36,50,${0.55 * fade})`; ctx.fillRect(0, 0, w, h); }
  vignette(ctx, w, h, 0.35, "rgba(30,14,10,.75)");
};

// Deniz: şafakta kürek çeken kadırgalar, martılar; sen bir geminin burnundasın
D.deniz = (ctx, w, h, d) => {
  const u = Math.min(w, h), sea = h * 0.6;
  ctx.fillStyle = grad(ctx, sea, [[0, "#2a3e6a"], [0.55, "#c88a9a"], [1, "#f6c890"]]); ctx.fillRect(0, 0, w, sea);
  const sun = clamp01(d / 20);
  glow(ctx, w * 0.62, sea - sun * u * 0.08, u * 0.3, "255,210,150", 0.55); E(ctx, "#ffd9a0", w * 0.62, sea - sun * u * 0.08, u * 0.06, u * 0.06);
  ctx.fillStyle = "#4a4a68"; ctx.beginPath(); ctx.moveTo(0, sea); for (let i = 0; i <= 20; i++) ctx.lineTo(i / 20 * w * 0.4, sea - u * 0.03 - Math.sin(i * 0.9) * u * 0.015); ctx.lineTo(w * 0.4, sea); ctx.fill();
  ctx.fillStyle = "#3a3a54"; ctx.fillRect(w * 0.08, sea - u * 0.1, u * 0.025, u * 0.08); E(ctx, `rgba(255,230,160,${0.6 + 0.4 * Math.sin(d * 2)})`, w * 0.08 + u * 0.012, sea - u * 0.105, u * 0.012, u * 0.012);
  ctx.fillStyle = grad(ctx, h, [[0, "#3a5070"], [0.4, "#24385a"], [1, "#101a30"]], sea); ctx.fillRect(0, sea, w, h - sea);
  for (let i = 0; i < 9; i++) { const y = sea + u * (0.01 + i * 0.022), hw = u * (0.07 - i * 0.005) * (0.7 + 0.3 * Math.sin(d * 2 + i)); ctx.fillStyle = `rgba(255,214,150,${0.5 - i * 0.045})`; ctx.fillRect(w * 0.62 - hw + Math.sin(d * 1.7 + i * 2) * u * 0.01, y, hw * 2, Math.max(1, u * 0.005)); }
  ctx.strokeStyle = "rgba(230,220,255,.22)"; ctx.lineWidth = 1;
  for (let i = 0; i < 26; i++) { const y = sea + (rnd(i) ** 1.6) * (h - sea), x = wrap(rnd(i + 2) * w - d * u * (0.02 + rnd(i) * 0.03), -u * 0.1, w); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + u * (0.04 + (y - sea) / h * 0.2), y); ctx.stroke(); }
  galley(ctx, w * 0.78 - d * u * 0.006, sea + u * 0.03, u * 0.28, d, "#4a2a18", "#e8d8b8", 2);
  galley(ctx, w * 0.42 - d * u * 0.01, sea + u * 0.08, u * 0.42, d + 0.6, "#5a3218", "#efe2c0", 5);
  birds(ctx, w * 0.3 + Math.sin(d * 0.3) * u * 0.1, h * 0.25, 4, u * 0.025, d, 1);
  // sen: geminin burnunda
  const bob = Math.sin(d * 1.2) * u * 0.01;
  ctx.fillStyle = "#3a2010"; ctx.beginPath(); ctx.moveTo(w * 0.05, h); ctx.lineTo(w * 0.05, h * 0.9 + bob); ctx.quadraticCurveTo(w * 0.3, h * 0.86 + bob, w * 0.42, h * 0.8 + bob); ctx.lineTo(w * 0.36, h); ctx.fill();
  ctx.fillStyle = "#c9a24a"; ctx.fillRect(w * 0.05, h * 0.9 + bob, w * 0.3, u * 0.008);
  person(ctx, w * 0.27, h * 0.87 + bob, u * 0.3, { ...ME, t: d, robe: "#2f6b55", trim: "#e3c06a", dir: 1, armTo: [0.3, -0.85] });
  vignette(ctx, w, h, 0.4, "rgba(10,10,30,.6)");
};

// Harfler: açık bir kitaptan altın harfler yükselir, kuşa dönüşüp göğe dağılır
const GLYPH = ["ا", "ب", "ت", "ث", "ج", "ح", "د", "ر", "س", "ص", "ع", "ق", "ك", "ل", "م", "ن", "و", "ه", "ی"];
D.harfler = (ctx, w, h, d) => {
  const u = Math.min(w, h);
  ctx.fillStyle = grad(ctx, h, [[0, "#0c0a24"], [0.6, "#2a1e4a"], [1, "#3a2440"]]); ctx.fillRect(0, 0, w, h);
  stars(ctx, w, h, d, 110, 0.9);
  // gökte altın bir satır yazılır
  const line = clamp01((d - 4) / 14);
  if (line > 0) { ctx.strokeStyle = "rgba(240,210,130,.75)"; ctx.lineWidth = Math.max(2, u * 0.006); ctx.lineCap = "round"; ctx.beginPath();
    for (let i = 0; i <= 60 * line; i++) { const k = i / 60, x = w * (0.85 - k * 0.7), y = h * 0.22 + Math.sin(k * 14) * u * 0.02 + Math.sin(k * 5) * u * 0.03; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    const k = line, qx = w * (0.85 - k * 0.7), qy = h * 0.22 + Math.sin(k * 14) * u * 0.02 + Math.sin(k * 5) * u * 0.03;
    ctx.save(); ctx.translate(qx, qy); ctx.rotate(-0.7); ctx.fillStyle = "#f4efe4"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(u * 0.02, -u * 0.06, u * 0.01, -u * 0.13); ctx.quadraticCurveTo(-u * 0.01, -u * 0.06, 0, 0); ctx.fill(); ctx.restore(); }
  // açık kitap
  const bx = w * 0.5, by = h * 0.86;
  ctx.save(); ctx.scale(1, 0.45); glow(ctx, bx, (by - u * 0.04) / 0.45, u * 0.42, "255,214,130", 0.45 + 0.1 * Math.sin(d * 2)); ctx.restore();
  ctx.fillStyle = "#efe2c0"; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - u * 0.15, by - u * 0.06, bx - u * 0.3, by - u * 0.02); ctx.lineTo(bx - u * 0.3, by + u * 0.06); ctx.quadraticCurveTo(bx - u * 0.15, by + u * 0.02, bx, by + u * 0.08); ctx.fill();
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + u * 0.15, by - u * 0.06, bx + u * 0.3, by - u * 0.02); ctx.lineTo(bx + u * 0.3, by + u * 0.06); ctx.quadraticCurveTo(bx + u * 0.15, by + u * 0.02, bx, by + u * 0.08); ctx.fill();
  ctx.fillStyle = "#6a2a20"; ctx.fillRect(bx - u * 0.31, by + u * 0.06, u * 0.62, u * 0.02);
  // yükselen harfler → kuşlar
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (let i = 0; i < 22; i++) {
    const k = (d * 0.07 + rnd(i + 500)) % 1, x = bx + (rnd(i + 510) - 0.5) * u * 0.5 + Math.sin(d * 0.8 + i) * u * 0.06 * k + (rnd(i + 520) - 0.5) * k * w * 0.7, y = by - u * 0.05 - k * h * 0.75;
    const a = Math.sin(k * Math.PI);
    if (k < 0.55) { ctx.fillStyle = `rgba(245,210,120,${a})`; ctx.font = _t`${Math.round(u * (0.04 + k * 0.03))}px "Amiri", "Noto Naskh Arabic", serif`; ctx.fillText(GLYPH[i % GLYPH.length], x, y); }
    else { const f = Math.sin(d * 8 + i) * u * 0.012; ctx.strokeStyle = `rgba(245,225,170,${a})`; ctx.lineWidth = Math.max(1, u * 0.004); ctx.beginPath(); ctx.moveTo(x - u * 0.02, y - f); ctx.quadraticCurveTo(x - u * 0.01, y - u * 0.01, x, y); ctx.quadraticCurveTo(x + u * 0.01, y - u * 0.01, x + u * 0.02, y - f); ctx.stroke(); }
  }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  vignette(ctx, w, h, 0.35, "rgba(6,4,18,.8)");
};

// Kâbus: dar bir koridor, tek bir mum; uçta gölgeler yaklaşır, elinde ipek bir kement
D.kabus = (ctx, w, h, d) => {
  const u = Math.min(w, h), beat = Math.pow(Math.max(0, Math.sin(d * 3.2)), 8);
  ctx.fillStyle = "#08050a"; ctx.fillRect(0, 0, w, h);
  const vx = w * 0.5, vy = h * 0.45;
  // kemerler derinleşir
  for (let i = 7; i >= 0; i--) {
    const k = Math.pow(0.72, i), aw = w * 0.42 * k, ah = h * 0.62 * k, c = Math.round(18 + 40 * k);
    ctx.fillStyle = `rgb(${c},${Math.round(c * 0.8)},${Math.round(c * 0.75)})`; ctx.fillRect(vx - aw, vy - ah, aw * 2, ah * 1.65);
    ctx.fillStyle = "#08050a"; ctx.beginPath(); ctx.moveTo(vx - aw * 0.78, vy + ah * 0.65); ctx.lineTo(vx - aw * 0.78, vy - ah * 0.3); ctx.arc(vx, vy - ah * 0.3, aw * 0.78, Math.PI, 0); ctx.lineTo(vx + aw * 0.78, vy + ah * 0.65); ctx.fill();
  }
  // uçtaki gölgeler yaklaşır
  const near = clamp01(d / 28);
  glow(ctx, vx, vy + h * 0.06, u * 0.16, "190,150,110", 0.35 + 0.1 * Math.sin(d * 1.3));
  for (let i = 0; i < 3; i++) {
    const k = 0.12 + near * 0.35 + i * 0.02, sx = vx + (i - 1) * u * 0.12 * k * 3, sy = vy + h * 0.5 * k, s = h * 0.9 * k;
    ctx.fillStyle = `rgba(0,0,0,${0.6 + near * 0.35})`; ctx.beginPath(); ctx.moveTo(sx - s * 0.16, sy); ctx.lineTo(sx - s * 0.11, sy - s * 0.75); ctx.lineTo(sx + s * 0.11, sy - s * 0.75); ctx.lineTo(sx + s * 0.16, sy); ctx.fill();
    E(ctx, `rgba(0,0,0,${0.7 + near * 0.3})`, sx, sy - s * 0.86, s * 0.09, s * 0.11);
    if (i === 1) { ctx.strokeStyle = `rgba(200,190,170,${0.25 + near * 0.4})`; ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.moveTo(sx + s * 0.1, sy - s * 0.6); ctx.quadraticCurveTo(sx + s * 0.22, sy - s * 0.3 + Math.sin(d * 2) * s * 0.03, sx + s * 0.12, sy - s * 0.1); ctx.stroke(); }
  }
  // mum titrer; nefesin hızlandıkça koridor kızarır
  const cx = w * 0.16, cy = h * 0.82;
  ctx.fillStyle = "#e8dcc0"; ctx.fillRect(cx - u * 0.012, cy - u * 0.08, u * 0.024, u * 0.08);
  const fl = 0.7 + 0.3 * Math.sin(d * 11) * Math.sin(d * 7.3);
  glow(ctx, cx, cy - u * 0.1, u * 0.32, "255,190,110", 0.3 * fl); E(ctx, `rgba(255,214,140,${fl})`, cx + Math.sin(d * 5) * u * 0.004, cy - u * 0.1, u * 0.01, u * 0.022);
  ctx.fillStyle = `rgba(120,10,20,${0.12 + beat * 0.22 + near * 0.1})`; ctx.fillRect(0, 0, w, h);
  vignette(ctx, w, h, 0.18 - beat * 0.05, "rgba(0,0,0,.95)");
};

// At: altın bir ekin tarlasında atın özgürce koşuyor; rüzgâr başakları dalgalandırıyor
D.at = (ctx, w, h, d, look, ex = {}) => {
  const u = Math.min(w, h), hz = ex.horse || {};
  ctx.fillStyle = grad(ctx, h * 0.6, [[0, "#5a88c0"], [0.7, "#b8d0e0"], [1, "#f0dca8"]]); ctx.fillRect(0, 0, w, h * 0.6);
  for (let i = 0; i < 5; i++) { const x = wrap(rnd(i) * w + d * u * 0.02, -u * 0.3, w + u * 0.3), y = h * (0.1 + rnd(i + 4) * 0.25); E(ctx, "rgba(255,255,255,.75)", x, y, u * 0.12, u * 0.035); E(ctx, "rgba(255,255,255,.65)", x + u * 0.06, y - u * 0.02, u * 0.07, u * 0.03); }
  ridge(ctx, "#8aa070", w, h * 0.58, u * 0.04, 2.2, 0, h);
  ctx.fillStyle = grad(ctx, h, [[0, "#e8c060"], [1, "#b08a3a"]], h * 0.55); ctx.fillRect(0, h * 0.56, w, h * 0.44);
  // başaklar: rüzgârla dalgalanır
  ctx.strokeStyle = "rgba(150,110,40,.55)"; ctx.lineWidth = Math.max(1, u * 0.003);
  for (let i = 0; i < 140; i++) { const x = rnd(i + 600) * w, y = h * (0.6 + rnd(i + 610) ** 0.7 * 0.4), l = u * (0.02 + (y / h - 0.6) * 0.12), sw = Math.sin(d * 2.2 - x / w * 6) * l * 0.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * 0.4, y - l * 0.6, x + sw, y - l); ctx.stroke(); }
  // at tarlada daireler çizerek koşar
  const k = (d * 0.09) % 1, dir = k < 0.5 ? 1 : -1, x = dir > 0 ? lerp(-u * 0.4, w + u * 0.4, k * 2) : lerp(w + u * 0.4, -u * 0.4, (k - 0.5) * 2), y = h * (dir > 0 ? 0.8 : 0.7);
  gallopHorse(ctx, x, y, u * (dir > 0 ? 0.34 : 0.26), d * 1.1, { k: 1, dir, coat: hz.coat || "#c8c0b4", mane: hz.mane || "#4a3a30", tack: {} });
  for (let i = 0; i < 6; i++) { const q = (d * 0.5 + rnd(i + 700)) % 1; E(ctx, `rgba(230,200,140,${0.4 * (1 - q)})`, x - dir * u * (0.3 + q * 0.3), y - q * u * 0.05, u * (0.02 + q * 0.04), u * (0.01 + q * 0.02)); }
  birds(ctx, w * 0.7, h * 0.18, 3, u * 0.02, d, -1);
  person(ctx, w * 0.12, h * 1.02, u * 0.32, { ...ME, t: d, robe: (look && look.robe) || "#2f6b55", trim: "#e3c06a", dir: 1, armTo: [0.25, -1.05] });
  vignette(ctx, w, h, 0.45, "rgba(60,40,10,.45)");
};

// Otağ: gece ordugâhı; padişah çadırında ak sakallı bir hükümdar mum ışığında sana bakıyor; rüzgâr mumu söndürür
D.dede = (ctx, w, h, d) => {
  const u = Math.min(w, h), out = clamp01((d - 13) / 3);
  ctx.fillStyle = grad(ctx, h, [[0, "#050814"], [0.7, "#141c30"], [1, "#2a2a30"]]); ctx.fillRect(0, 0, w, h);
  stars(ctx, w, h, d, 120, 0.7);
  if (d > 16 && d < 19) { const q = (d - 16) / 3; ctx.strokeStyle = `rgba(255,255,240,${1 - q})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * (0.2 + q * 0.3), h * (0.1 + q * 0.15)); ctx.lineTo(w * (0.15 + q * 0.3), h * (0.07 + q * 0.15)); ctx.stroke(); }
  ridge(ctx, "#10141e", w, h * 0.66, u * 0.03, 4, 0, h);
  // uzak çadırlar ve ateşler
  for (let i = 0; i < 9; i++) { const x = w * (0.05 + i * 0.11), y = h * 0.7 + (i % 2) * u * 0.02, s = u * 0.06; ctx.fillStyle = "#1e2230"; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 0.9); ctx.lineTo(x + s, y); ctx.fill(); if (i % 3 === 0) E(ctx, `rgba(255,150,70,${0.5 + 0.3 * Math.sin(d * 7 + i)})`, x + s * 1.3, y - s * 0.1, s * 0.12, s * 0.16); }
  ctx.fillStyle = "#16141c"; ctx.fillRect(0, h * 0.74, w, h * 0.26);
  // otağ
  const cx = w * 0.5, cy = h * 0.92, tw = u * 0.62, th = u * 0.5;
  ctx.fillStyle = "#7a1f2b"; ctx.beginPath(); ctx.moveTo(cx - tw / 2, cy); ctx.lineTo(cx - tw * 0.42, cy - th * 0.62); ctx.quadraticCurveTo(cx, cy - th * 1.12, cx + tw * 0.42, cy - th * 0.62); ctx.lineTo(cx + tw / 2, cy); ctx.fill();
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = Math.max(1, u * 0.006); ctx.beginPath(); ctx.moveTo(cx - tw * 0.42, cy - th * 0.62); ctx.quadraticCurveTo(cx, cy - th * 1.12, cx + tw * 0.42, cy - th * 0.62); ctx.stroke();
  E(ctx, "#e3c06a", cx, cy - th * 0.96, u * 0.015, u * 0.015);
  // içerisi: mum ışığı ve oturan ihtiyar
  const lit = 1 - out;
  ctx.fillStyle = `rgb(${Math.round(30 + 150 * lit)},${Math.round(20 + 100 * lit)},${Math.round(16 + 50 * lit)})`;
  ctx.beginPath(); ctx.moveTo(cx - tw * 0.18, cy); ctx.lineTo(cx - tw * 0.12, cy - th * 0.52); ctx.lineTo(cx + tw * 0.12, cy - th * 0.52); ctx.lineTo(cx + tw * 0.18, cy); ctx.fill();
  if (lit > 0.05) {
    glow(ctx, cx + tw * 0.08, cy - th * 0.12, tw * 0.32, "255,200,130", 0.45 * lit);
    ctx.fillStyle = `rgba(240,236,226,${0.9 * lit + 0.1})`; ctx.beginPath(); ctx.moveTo(cx - u * 0.06, cy - u * 0.01); ctx.quadraticCurveTo(cx - u * 0.07, cy - u * 0.12, cx, cy - u * 0.15); ctx.quadraticCurveTo(cx + u * 0.07, cy - u * 0.12, cx + u * 0.06, cy - u * 0.01); ctx.fill();
    E(ctx, `rgba(217,168,130,${lit})`, cx, cy - u * 0.18, u * 0.026, u * 0.03);
    E(ctx, `rgba(244,239,228,${lit})`, cx, cy - u * 0.205, u * 0.045, u * 0.03);
    ctx.fillStyle = `rgba(244,239,228,${lit})`; ctx.beginPath(); ctx.moveTo(cx - u * 0.018, cy - u * 0.17); ctx.lineTo(cx + u * 0.018, cy - u * 0.17); ctx.lineTo(cx, cy - u * 0.12); ctx.fill();
    ctx.fillStyle = "#e8dcc0"; ctx.fillRect(cx + tw * 0.08, cy - u * 0.05, u * 0.012, u * 0.05);
    E(ctx, `rgba(255,214,140,${lit * (0.7 + 0.3 * Math.sin(d * 9))})`, cx + tw * 0.08 + u * 0.006 + Math.sin(d * 4) * u * 0.003 * (1 + d / 4), cy - u * 0.062, u * 0.008, u * 0.016);
  }
  if (out > 0 && out < 1) for (let i = 0; i < 4; i++) E(ctx, `rgba(200,200,200,${0.3 * (1 - out)})`, cx + tw * 0.08 + i * u * 0.01, cy - u * 0.08 - out * u * 0.1 - i * u * 0.015, u * 0.008, u * 0.012);
  // otağ kapısının kanatları rüzgârla dalgalanır
  ctx.fillStyle = "#5a1420"; ctx.beginPath(); ctx.moveTo(cx - tw * 0.12, cy - th * 0.52); ctx.quadraticCurveTo(cx - tw * 0.22 - Math.sin(d * 1.4) * u * 0.02, cy - th * 0.25, cx - tw * 0.2, cy); ctx.lineTo(cx - tw * 0.18, cy); ctx.lineTo(cx - tw * 0.12, cy - th * 0.52); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx + tw * 0.12, cy - th * 0.52); ctx.quadraticCurveTo(cx + tw * 0.22 + Math.sin(d * 1.4 + 1) * u * 0.02, cy - th * 0.25, cx + tw * 0.2, cy); ctx.lineTo(cx + tw * 0.18, cy); ctx.lineTo(cx + tw * 0.12, cy - th * 0.52); ctx.fill();
  tug(ctx, cx - tw * 0.58, cy, u * 0.36, d); tug(ctx, cx + tw * 0.58, cy, u * 0.36, d + 2);
  vignette(ctx, w, h, 0.3, "rgba(0,0,6,.85)");
};

// Rüyasız gece: kapkaranlık oda, pencereden süzülen ay ışığı, yavaş bir nefes
function dreamless(ctx, w, h, d) {
  const u = Math.min(w, h);
  ctx.fillStyle = "#050206"; ctx.fillRect(0, 0, w, h);
  const br = 0.5 + 0.5 * Math.sin(d * 0.9);
  ctx.fillStyle = `rgba(120,140,200,${0.05 + 0.03 * br})`; ctx.beginPath(); ctx.moveTo(w * 0.62, 0); ctx.lineTo(w * 0.8, 0); ctx.lineTo(w * 0.55, h); ctx.lineTo(w * 0.3, h); ctx.fill();
  for (let i = 0; i < 18; i++) { const k = (d * 0.03 + rnd(i + 800)) % 1; E(ctx, `rgba(200,210,240,${0.25 * Math.sin(k * Math.PI)})`, w * (0.45 + rnd(i + 810) * 0.25) - k * u * 0.1, h * (1 - k), 1, 1); }
  for (let i = 0; i < 3; i++) {
    const k = ((d * 0.25) + i / 3) % 1;
    ctx.fillStyle = `rgba(232,194,122,${0.35 * Math.sin(k * Math.PI)})`; ctx.font = _t`600 ${Math.round(u * (0.05 + k * 0.04))}px "Cormorant Garamond", serif`;
    ctx.fillText("z", w * 0.55 + k * u * 0.15, h * 0.62 - k * u * 0.25);
  }
}

export function drawDream(ctx, w, h, id, d, look, ex) {
  const f = id && D[id];
  if (!f) { dreamless(ctx, w, h, d); return; }
  ctx.save();
  try { f(ctx, w, h, d, look, ex); } finally { ctx.restore(); }
}
