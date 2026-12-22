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
export const D = {};   // ulak, cinar, manisa, kabus, at, dede: ruya2.js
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

export const RT = { grad, vignette, glow, stars, ridge, tug, lerp, clamp01, ease };
