// Haritadaki gibi sade mekânlar: düz renkler, ince konturlar, az ayrıntı.
// Her sahne 1200×800'lük sanal bir sahnede çizilir, ekranı kaplayacak biçimde ölçeklenir.
// Arka planda hayat hep akar: insanlar yürür, konuşur, çalışır; su halkalanır, kuşlar uçar.
import { ortuArka, ortuGerdan, basortuFront } from "./basortu.js";
import { kol, kumas } from "./insan.js";
import { addScenes } from "./flat2.js";
import { daylight, lampGlow, sunWarp } from "./art.js";
import { drawFace, speaker } from "./face.js";
import { person, baslik, chat, shadeHex, flicker, GARDEN_TALK, YARD_TALK, GATE_TALK, ME, RANK, SAHNE } from "./life.js";
import { gallopHorse } from "./anim.js";
import { hooks } from "./state.js";
import { hat } from "./hat.js";
import { kitaplik } from "./kitaplik.js";
import { _t } from "./i18n.js";
import { drawSarik } from "./sarik.js";
import { kafa, zulf, figurYaka, kemer } from "./sehzadeciz.js";
import { kumasDeseni } from "./kumasdesen.js";
import { cypress as zCypress, tree as zTree, castle as zCastle, house as zHouse, mosque as zMosque, tileBand as zTile, rug as zRug, CAMLAR } from "./zengin.js";
import { roseBush, tulip, carnation, hyacinth, birdhouse, birdsToHouses, mosque as cami, palaceWing, lantern, kup, seki, treeRow, pomegranate } from "./bahceart.js";

export const VW = 1200, VH = 800;
const TAU = Math.PI * 2;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);
// gidip gelen yürüyüş: uçlarda yavaşlar, bir an durur, sonra döner
const sstep = u => { const q = Math.max(0, Math.min(1, (u - 0.06) / 0.88)); return q * q * (3 - 2 * q); };
const ping = (t, a, b) => { const u = ((t % 2) + 2) % 2, k = u < 1 ? sstep(u) : sstep(2 - u); return a + (b - a) * k; };
const pdir = t => (((t % 2) + 2) % 2 < 1 ? 1 : -1);
const pamp = t => { const u = ((t % 2) + 2) % 2 % 1, q = Math.max(0, Math.min(1, (u - 0.06) / 0.88)); return Math.min(1, 6 * q * (1 - q) * 1.2); };
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mixc = (a, b, k) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, "0")).join(""); };
const dk = (c, k = 0.7) => shadeHex(c, k);

const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
function R(ctx, c, x, y, w, h, line) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); } }
function poly(ctx, c, pts, line) { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.stroke(); } }
// sivri kemer yolu (Osmanlı kemeri)
function archPath(ctx, x0, x1, top, spring, bot) {
  const cx = (x0 + x1) / 2;
  ctx.moveTo(x0, bot); ctx.lineTo(x0, spring);
  ctx.quadraticCurveTo(x0, top + (spring - top) * 0.25, cx, top);
  ctx.quadraticCurveTo(x1, top + (spring - top) * 0.25, x1, spring);
  ctx.lineTo(x1, bot);
}

const STONE = "#dccaa4", STONE_L = "#9c8660", ROOF = "#a8452f", GRASS = "#6f9a4a", SAND = "#dcc59a", WOOD = "#7a4a2a";

// ---------- çerçeve: sanal sahne → ekran
export function frame(w, h, o = {}) {
  const z = o.zoom || 1, s = Math.max(w / VW, h / VH) * z, fx = o.fx ?? 0.5, fy = o.fy ?? 0.5;
  const ox = (w - VW * s) * fx, oy = (h - VH * s) * fy;
  const M = (u, v) => [ox + u * VW * s, oy + v * VH * s];
  M.P = (x, y) => [ox + x * s, oy + y * s]; M.s = s; M.scale = VW * s; M.ox = ox; M.oy = oy;
  return M;
}

// ---------- gök
function dusk(m) { m = sunWarp(m); return m >= 1020 && m < 1230 ? Math.sin(Math.PI * (m - 1020) / 210) : m >= 300 && m < 480 ? Math.sin(Math.PI * (m - 300) / 180) : 0; }
export function skyColors(m) {
  const d = daylight(m), u = dusk(m);
  return [mixc(mixc("#141c3c", "#79b2d4", d), "#8a6a9a", u * 0.45), mixc(mixc("#2a3462", "#d4e8ee", d), "#f2a874", u * 0.85)];
}
// over: kapalı hava (0 açık … 1 yağmur/kar): gök griye çalar, güneş görünmez, bulutlar koyulaşır
const SUN = { x: 0, y: 0, r: 0 };
// mevsim ve günün havası (mevsimart.js her karede doldurur): ağaç yaprağı, çiçek, damda kar, kapalı gök
// fall 0..1 sararma, bloom 0..1 çiçek, bare: yapraksız kış ağacı, snowy: yerde ve damda kar, over: gök kapalılığı
export const SEAS = { fall: 0, bloom: 0, bare: false, snowy: false, over: 0, wx: "acik", lock: false };
const SNOW = "#eef2f4";
const snowC = col => SEAS.snowy ? mixc(col, SNOW, 0.82) : col;                                         // kum, toprak: karla örtülür
const grassC = col => SEAS.snowy ? mixc(col, SNOW, 0.85) : SEAS.fall ? mixc(col, "#a8a052", SEAS.fall * 0.55) : col;   // çimen: güzün sararır
const leafC = col => SEAS.bare ? mixc(col, SEAS.snowy ? SNOW : "#7a6a50", 0.6) : SEAS.fall ? mixc(col, "#c06a28", SEAS.fall) : col;   // çalı, ağaç kümesi
export function sky(ctx, m, x, y, w, h, t = 0, over = SEAS.over) {
  let [a, b] = skyColors(m); const d = daylight(m); SUN.r = 0;
  if (over > 0) { a = mixc(a, mixc("#3a4048", "#8f979c", d), over * 0.85); b = mixc(b, mixc("#4a5058", "#b9bec0", d), over * 0.85); }
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  if (d > 0.05 && over < 0.5) { // güneş
    const p = Math.max(0, Math.min(1, (sunWarp(m) - 330) / 840)), sx = x + w * (0.12 + 0.76 * p), sy = y + h * (0.85 - Math.sin(p * Math.PI) * 0.62);
    E(ctx, `rgba(255,236,180,${0.25 * d})`, sx, sy, h * 0.13, h * 0.13);
    E(ctx, mixc("#ffd27a", "#fff4c8", d), sx, sy, h * 0.07, h * 0.07); SUN.x = sx; SUN.y = sy; SUN.r = h * 0.13;
  }
  if (d < 0.6 && over < 0.5) { // ay ve yıldızlar
    const a2 = 1 - d / 0.6;
    for (let i = 0; i < 44; i++) { const X = x + w * rnd(i), Y = y + h * 0.75 * rnd(i + 50), A = a2 * (0.3 + 0.5 * rnd(i + 3)) * (0.7 + 0.3 * Math.sin(t * (1 + rnd(i + 9) * 2) + i)), z = i % 9 ? 1 + rnd(i + 20) : 2.3; E(ctx, `rgba(255,250,230,${A})`, X, Y, z, z); if (i % 9 === 0 && h > 300) { E(ctx, `rgba(200,220,255,${A * 0.5})`, X, Y, z * 4, 0.6); E(ctx, `rgba(200,220,255,${A * 0.5})`, X, Y, 0.6, z * 4); } }
    hilal(ctx, x + w * 0.8, y + h * 0.22, h * 0.062, a2); if (h > 300 && CAMLAR.q) CAMLAR.ay = [x + w * 0.8, y + h * 0.22, h * 0.062, a2];
    if (h > 300) { const k = (t % 19) / 0.9; if (k < 1) { const X = x + w * (0.15 + 0.5 * rnd(Math.floor(t / 19))) + k * 190, Y = y + h * 0.1 + k * 80, g = ctx.createLinearGradient(X - 90, Y - 38, X, Y); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, `rgba(255,255,255,${a2 * Math.sin(k * Math.PI)})`); ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(X - 90, Y - 38); ctx.lineTo(X, Y); ctx.stroke(); } }   // kayan yıldız
  }
  if (over > 0) { // kalın, gri bulut örtüsü
    for (let i = 0; i < 7; i++) { ctx.save(); ctx.globalAlpha = 0.55 + 0.3 * over; ctx.filter = "none"; cloud(ctx, x + wrap(w * (0.05 + i * 0.17) + t * 9, -w * 0.15, w * 1.15), y + h * (0.1 + (i % 3) * 0.09), h * (0.12 + (i % 2) * 0.05), 1); ctx.restore(); }
    ctx.fillStyle = `rgba(70,76,84,${0.25 * over})`; ctx.fillRect(x, y, w, h);
  } else if (d > 0.2) for (let i = 0; i < 3; i++) cloud(ctx, x + wrap(w * (0.15 + i * 0.37) + t * 6, -w * 0.15, w * 1.15), y + h * (0.16 + (i % 2) * 0.14), h * (0.09 + (i % 2) * 0.03), d);
}
function hilal(ctx, x, y, r, a, hale = 0.34) {
  const g = ctx.createRadialGradient(x, y, r * 0.6, x, y, r * 4.2); g.addColorStop(0, `rgba(196,212,255,${hale * a})`); g.addColorStop(0.4, `rgba(180,200,255,${hale * 0.3 * a})`); g.addColorStop(1, "rgba(160,186,255,0)"); ctx.fillStyle = g; ctx.fillRect(x - r * 4.2, y - r * 4.2, r * 8.4, r * 8.4);
  E(ctx, `rgba(210,220,255,${0.07 * a})`, x, y, r, r); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.5); ctx.fillStyle = `rgba(250,244,222,${a})`; ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.44, Math.PI * 1.56); ctx.quadraticCurveTo(-r * 0.98, 0, Math.cos(Math.PI * 0.44) * r, Math.sin(Math.PI * 0.44) * r); ctx.fill(); ctx.restore();
}
// Gecenin canlıları: yanan pencereler, yarasalar, yerdeki sis, karanlıkta kırpılan gözler
const GOZ = { bahce: [[1118, 318], [96, 322]], talim: [[70, 208]], avlu: [[322, 646]], okmeydani: [[60, 430], [1010, 452]], sehir_cami: [[846, 596]], sehir_carsi: [[596, 806 - 40]], ulak: [[40, 300]] };
const YARASA = { avlu: [330, 830, 170], bahce: [-60, 1260, 70], kale: [-60, 1260, 150], okmeydani: [-60, 1260, 130], talim: [-60, 1260, 90], sehir_cami: [-60, 1260, 120], sehir_carsi: [-60, 1260, 60], sehir_han: [-60, 1260, 44], ulak: [-60, 1000, 90] };
function yarasa(ctx, x, y, s, t) {
  const k = Math.sin(t * 17) * 0.55; ctx.fillStyle = "#05050f"; ctx.beginPath(); ctx.moveTo(x, y - s * 0.12); for (const d of [1, -1]) { const q = d > 0 ? [[0.45, -0.5 - k], [1, -k], [0.72, 0.06 - k * 0.5], [0.5, 0.22 - k * 0.4], [0.28, 0.1], [0, 0.26]] : [[-0.28, 0.1], [-0.5, 0.22 - k * 0.4], [-0.72, 0.06 - k * 0.5], [-1, -k], [-0.45, -0.5 - k], [0, -0.12]]; ctx.quadraticCurveTo(x + q[0][0] * s, y + q[0][1] * s, x + q[1][0] * s, y + q[1][1] * s); ctx.quadraticCurveTo(x + q[2][0] * s, y + q[2][1] * s, x + q[3][0] * s, y + q[3][1] * s); ctx.quadraticCurveTo(x + q[4][0] * s, y + q[4][1] * s, x + q[5][0] * s, y + q[5][1] * s); } ctx.fill();
}
function geceCani(ctx, c, id, indoor, kirp) {
  const a = Math.min(1, (0.5 - c.day) / 0.3), t = c.t, q = CAMLAR.q; CAMLAR.q = null; if (a <= 0) return;
  if (q && q.length) {
    ctx.save(); if (kirp) { ctx.beginPath(); archPath(ctx, ...kirp); ctx.clip(); } const T = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const [x, y, w, h, k] of q) { const f = a * (0.82 + 0.18 * Math.sin(t * 3 + k * 1.7)) * (Math.sin(t * 0.13 + k * 2.3) > -0.85 ? 1 : 0.12), r = Math.max(w, h) * 2.1, X = x + w / 2, Y = y + h / 2, g = ctx.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, `rgba(255,176,74,${0.42 * f})`); g.addColorStop(1, "rgba(255,150,50,0)"); ctx.fillStyle = g; ctx.fillRect(X - r, Y - r, r * 2, r * 2); ctx.fillStyle = `rgba(255,${200 + (k % 3) * 10 | 0},110,${0.92 * f})`; ctx.fillRect(x, y, w, h); if (w > 7) { ctx.fillStyle = `rgba(90,46,16,${0.7 * a})`; ctx.fillRect(X - w * 0.05, y, w * 0.1, h); ctx.fillRect(x, Y - w * 0.05, w, w * 0.1); } }
    ctx.setTransform(T); ctx.restore();
  }
  const A = CAMLAR.ay; CAMLAR.ay = null; if (indoor) return;
  if (A && id !== "avlu" && id !== "bahce") hilal(ctx, ...A, 0.2);   // karanlık indikten sonra ay yeniden parlar
  const Y = YARASA[id]; if (Y && !SEAS.snowy && SEAS.over < 0.8) for (let i = 0; i < 4; i++) { const p = ((t * (0.05 + i * 0.013) + i * 0.29) % 1.5); if (p > 1) continue; const x = Y[0] + (Y[1] - Y[0]) * (i % 2 ? 1 - p : p), z = 11 + i * 3; ctx.save(); ctx.globalAlpha = a * Math.min(1, Math.sin(p * Math.PI) * 5); yarasa(ctx, x, Y[2] + i * 26 + Math.sin(t * 1.9 + i * 2) * 26, z, t + i); ctx.restore(); }
  for (const [i, [x, y]] of (GOZ[id] || []).entries()) { const k = (t + i * 5.5) % 11; if (k > 5) continue; const ac = Math.min(1, k * 2, (5 - k) * 2) * (Math.abs(k - 2.4) < 0.09 ? 0.1 : 1); for (const d of [-7, 7]) { const g = ctx.createRadialGradient(x + d, y, 0, x + d, y, 11); g.addColorStop(0, `rgba(180,255,140,${0.5 * a * ac})`); g.addColorStop(1, "rgba(150,255,110,0)"); ctx.fillStyle = g; ctx.fillRect(x + d - 11, y - 11, 22, 22); E(ctx, `rgba(226,255,170,${a * ac})`, x + d, y, 3.6, 3 * ac); E(ctx, `rgba(10,20,10,${a * ac})`, x + d, y, 0.9, 2.4 * ac); } }
  for (let i = 0; i < 6; i++) { const x = wrap(i * 250 + t * (7 + i * 2), -260, 1460), y = 600 + (i % 3) * 62; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.16); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 250); g.addColorStop(0, `rgba(178,196,240,${0.17 * a})`); g.addColorStop(1, "rgba(178,196,240,0)"); ctx.fillStyle = g; ctx.fillRect(-250, -250, 500, 500); ctx.restore(); }
}
// ocak ateşi: üst üste üç alev katı, kopan diller ve kıvılcım
export function ates(ctx, x, y, w, h, t) {
  [["#b8281a", 1, 1], ["#f07a22", 0.76, 0.78], ["#ffc24a", 0.5, 0.56], ["#fff0b0", 0.26, 0.34]].forEach(([r, kw, kh], L) => {
    const n = 5, W = w * kw, b = x - W / 2, T = i => h * kh * (0.52 + 0.48 * Math.sin(Math.PI * (i + 0.5) / n)) * (0.78 + 0.22 * Math.sin(t * (6 + L) + i * 2.1 + L)), S = i => Math.sin(t * 4.2 + i * 1.7 + L) * w * 0.05; ctx.fillStyle = r; ctx.beginPath(); ctx.moveTo(b, y); ctx.quadraticCurveTo(b - W * 0.05, y - h * kh * 0.2, b + W * 0.03, y - h * kh * 0.3);
    for (let i = 0; i < n; i++) { const X = b + W * (i + 0.5) / n + S(i), Z = b + W * (i + 1) / n; ctx.quadraticCurveTo(X - W * 0.09, y - T(i) * 0.7, X, y - T(i)); ctx.quadraticCurveTo(X + W * 0.02, y - T(i) * 0.62, i < n - 1 ? Z : b + W * 0.98, y - h * kh * (i < n - 1 ? 0.36 : 0.26)); } ctx.quadraticCurveTo(b + W * 1.05, y - h * kh * 0.16, b + W, y); ctx.fill(); });
  for (let i = 0; i < 6; i++) { const k = (t * (0.5 + i * 0.07) + i * 0.31) % 1; E(ctx, `rgba(255,${190 - k * 90 | 0},80,${1 - k})`, x + Math.sin(i * 2.4 + t * 2) * w * 0.34, y - h * (0.4 + k * 0.85), 1.8, 1.8); }
}
function cloud(ctx, x, y, s, a) {
  ctx.fillStyle = `rgba(255,255,255,${0.75 * a})`; ctx.beginPath();
  ctx.arc(x - s * 0.9, y, s * 0.5, 0, TAU); ctx.arc(x, y - s * 0.3, s * 0.75, 0, TAU); ctx.arc(x + s, y, s * 0.55, 0, TAU);
  ctx.rect(x - s * 0.9, y - s * 0.1, s * 1.9, s * 0.6); ctx.fill();   // tek yol: üst üste binen yerler koyulaşmaz
}
// kesintisiz, yumuşak tepeler (rastgele değil: sinüslerin toplamı)
export function hills(ctx, col, x, y, w, amp, seed = 0, off = 0, bottom) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, bottom ?? y + amp * 3);
  for (let i = 0; i <= 48; i++) { const u = i / 48, q = (x + u * w + off) / 180; ctx.lineTo(x + u * w, y - amp * (0.55 * Math.sin(q + seed) + 0.3 * Math.sin(q * 2.3 + seed * 2) + 0.15 * Math.sin(q * 4.1 + seed))); }
  ctx.lineTo(x + w, bottom ?? y + amp * 3); ctx.closePath(); ctx.fill();
}
export const cypress = zCypress, tree = zTree;
export const castle = (ctx, x, y, s, t = 0, flagOn = true) => zCastle(ctx, x, y, s, t, flagOn, flag);
const house = zHouse, mosque = zMosque, tileBand = zTile, rug = zRug;
// kalenin oturduğu geniş, düz tepeli sırt: yamaçlar yumuşakça yayılır, kapıdan aşağı kıvrılan bir yol iner
export function castleHill(ctx, x, y, s, bottom, col = "#7c8f56") {
  col = grassC(col);
  const half = s * 0.62, d = bottom - y, spread = Math.max(d * 1.7, s * 0.9);
  ctx.fillStyle = col; ctx.beginPath();
  ctx.moveTo(x - half - spread, bottom);
  ctx.bezierCurveTo(x - half - spread * 0.45, bottom - d * 0.2, x - half - d * 0.35, y + d * 0.05, x - half, y);
  ctx.lineTo(x + half, y);
  ctx.bezierCurveTo(x + half + d * 0.35, y + d * 0.05, x + half + spread * 0.45, bottom - d * 0.2, x + half + spread, bottom);
  ctx.closePath(); ctx.fill();
  // gölgeli sağ yamaç
  ctx.fillStyle = dk(col, 0.86); ctx.beginPath();
  ctx.moveTo(x + half * 0.4, y); ctx.lineTo(x + half, y);
  ctx.bezierCurveTo(x + half + d * 0.35, y + d * 0.05, x + half + spread * 0.45, bottom - d * 0.2, x + half + spread, bottom);
  ctx.lineTo(x + half * 0.9, bottom); ctx.quadraticCurveTo(x + half * 0.9, y + d * 0.4, x + half * 0.4, y); ctx.fill();
  // kalenin oturduğu taş kaide (sur eteği)
  poly(ctx, "#c8b48c", [[x - s * 0.5, y - 2], [x + s * 0.5, y - 2], [x + s * 0.58, y + s * 0.07], [x - s * 0.58, y + s * 0.07]], "#8a7450");
  // kapıdan inen yol
  ctx.strokeStyle = "#d8c49a"; ctx.lineWidth = Math.max(2, s * 0.035); ctx.lineCap = "round"; ctx.beginPath();
  ctx.moveTo(x - s * 0.13, y + s * 0.07); ctx.quadraticCurveTo(x + s * 0.3, y + d * 0.35, x - s * 0.1, y + d * 0.6); ctx.quadraticCurveTo(x - s * 0.6, y + d * 0.85, x - s * 0.3, bottom); ctx.stroke();
  for (let i = 0; i < 5; i++) E(ctx, dk(col, 0.8), x - spread * 0.6 + i * spread * 0.3, y + d * (0.55 + (i % 2) * 0.2), s * 0.06, s * 0.035);
}
export function flag(ctx, x, y, s, t) {
  ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = Math.max(1, s * 0.05); ctx.beginPath(); ctx.moveTo(x, y + s * 0.2); ctx.lineTo(x, y - s * 0.6); ctx.stroke();
  ctx.fillStyle = "#b0222e"; ctx.beginPath(); ctx.moveTo(x, y - s * 0.6);
  for (let i = 0; i <= 8; i++) ctx.lineTo(x + i * s * 0.1, y - s * 0.6 + Math.sin(t * 5 - i * 0.8) * s * 0.06);
  for (let i = 8; i >= 0; i--) ctx.lineTo(x + i * s * 0.1, y - s * 0.15 + Math.sin(t * 5 - i * 0.8) * s * 0.06);
  ctx.fill();
}
function birdsV(ctx, x0, y0, n, s, t, dir = 1) {
  ctx.strokeStyle = "rgba(40,32,28,.7)"; ctx.lineWidth = Math.max(1.5, s * 0.15); ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = x0 - i * s * 2.6 * dir, y = y0 + Math.sin(i * 1.7) * s * 1.4, f = Math.sin(t * 9 + i) * s * 0.5;
    if (SEAS.over > 0.5) return;   // yağmurda, karda kuş uçmaz
    if (SUN.r && Math.hypot(x - SUN.x, y - SUN.y) < SUN.r + s * 1.5) continue;   // güneşin önünden geçen kuş surat gibi görünür
    ctx.beginPath(); ctx.moveTo(x - s, y - f); ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.2, x, y); ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.2, x + s, y - f); ctx.stroke();
  }
}
function smoke(ctx, x, y, s, t, a = 0.35) {
  for (let i = 0; i < 6; i++) { const p = (t * 0.2 + i / 6) % 1; E(ctx, `rgba(236,232,224,${a * (1 - p)})`, x + Math.sin(p * 5 + x) * s * 0.2 + p * s * 0.6, y - p * s * 2.4, s * (0.12 + p * 0.35), s * (0.1 + p * 0.28)); }
}
function wallCren(ctx, x0, x1, top, bot) {
  R(ctx, STONE, x0, top, x1 - x0, bot - top);
  ctx.strokeStyle = STONE_L; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x1, top); ctx.stroke();
  for (let x = x0; x < x1; x += 46) R(ctx, STONE, x + 6, top - 20, 26, 20, STONE_L);
  R(ctx, "rgba(0,0,0,.06)", x0, bot - 16, x1 - x0, 16);
}
function niche(ctx, x0, x1, top, bot, inner = "#7a2a30") {
  ctx.fillStyle = inner; ctx.beginPath(); archPath(ctx, x0, x1, top, top + (x1 - x0) * 0.6, bot); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 4; ctx.stroke();
}
function hangingLamp(ctx, x, y, t) {
  ctx.strokeStyle = "#5a4020"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 20); ctx.stroke();
  poly(ctx, "#c9a24a", [[x - 22, y - 20], [x + 22, y - 20], [x + 12, y + 14], [x - 12, y + 14]], "#8a6a2a");
  E(ctx, `rgba(255,214,130,${0.9 * flicker(t)})`, x, y, 9, 11);
}
function lampOn(ctx, x, y, r, t, a) { lampGlow(ctx, x, y, r, a * flicker(t, x)); }
function veil(ctx, day, max) { const a = (1 - day) * max; if (a > 0.01) R(ctx, `rgba(12,16,44,${a})`, 0, 0, VW, VH); }
// gece: gri perde yerine renkleri koyulaştıran çarpma; içeride sıcak, dışarıda ay mavisi. Gün batarken (w) içerisi kehribar, dışarısı gül kızılı. Kandiller renkleri geri getirir.
function gece(ctx, day, ic) {
  const a = (1 - day) * 0.92; if (a < 0.01) return; const w = 4 * day * (1 - day), S = ic ? [226, 140, 72] : [214, 128, 122], K = (ic ? [92, 80, 112] : [74, 88, 150]).map((v, i) => v + (S[i] - v) * w), f = v => Math.round(255 - (255 - v) * a);
  ctx.save(); ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = `rgb(${K.map(f).join()})`; ctx.fillRect(0, 0, VW, VH); ctx.restore();
}
function isikSer(ctx, L, day) {   // kandilin çevresi gece aydınlanır
  const a = 1 - day; if (a < 0.1) return; ctx.save(); ctx.globalCompositeOperation = "soft-light";
  for (const [x, y, r] of L) { const q = Math.max(r * 1.9, 170), g = ctx.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, `rgba(255,226,160,${0.95 * a})`); g.addColorStop(1, "rgba(255,200,120,0)"); ctx.fillStyle = g; ctx.fillRect(x - q, y - q, q * 2, q * 2); }
  ctx.restore();
}
// kendi ışığı olmayan odalar: gece duvarda küçük yağ kandili, ocakta köz
const GECE_KANDIL = { mutfak: [[320, 462, 150, 1], [600, 462, 150, 1], [880, 462, 150, 1], [460, 330, 120], [740, 330, 120]], hamam: [[245, 395, 170], [955, 395, 170], [600, 330, 200]], sifahane: [[478, 330, 190], [722, 330, 190]] };
function kandil(ctx, x, y) { R(ctx, "#6a4a22", x - 2, y, 4, 22); poly(ctx, "#c9a24a", [[x - 16, y], [x + 16, y], [x + 9, y + 11], [x - 9, y + 11]], "#6a4a1a"); E(ctx, "#ffd98a", x, y - 9, 5, 10); }
// son çizilen sahne: dokunma (yerdokun.js) aynı ölçüyü kullanır
export const SON = { id: null, M: null };

// ---------- sade hayvanlar ve oturan insan
// Yumuşak kapalı eğri: noktalardan geçen Catmull-Rom; [x, y, 1] köşe noktasıdır (toynak gibi)
export function smoothPath(ctx, pts, s, closed = true) {
  const n = pts.length, P = i => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  ctx.beginPath(); ctx.moveTo(pts[0][0] * s, pts[0][1] * s);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p1 = P(i), p2 = P(i + 1), p0 = p1[2] ? p1 : P(i - 1), p3 = p2[2] ? p2 : P(i + 2);
    ctx.bezierCurveTo((p1[0] + (p2[0] - p0[0]) / 6) * s, (p1[1] + (p2[1] - p0[1]) / 6) * s, (p2[0] - (p3[0] - p1[0]) / 6) * s, (p2[1] - (p3[1] - p1[1]) / 6) * s, p2[0] * s, p2[1] * s);
  }
  if (closed) ctx.closePath();
}
// Duran at, yandan: gerçek oranlar — omuz yüksekliği gövde boyu kadar, ince uzun bacak, dizli ön bacak,
// geriye kırılan arka diz (aşık), eğik bilek, kama gibi baş, kavisli boyun. Toynak yerleri tımar oyunuyla aynı.
export function flatHorse(ctx, x, y, s, t, o = {}) {
  const coat = o.coat || "#ece6da", line = dk(coat, 0.62), mane = o.mane || "#8a8274";
  ctx.save(); ctx.translate(x, y); ctx.scale(o.dir || 1, 1);
  E(ctx, "rgba(0,0,0,.2)", 0, 0, s * 0.56, s * 0.045);
  const breathe = Math.sin(t * 1.6) * 0.006;
  const fill = (col, pts, stroke = line) => { ctx.fillStyle = col; smoothPath(ctx, pts, s); ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = Math.max(1.2, s * 0.004); ctx.lineJoin = "round"; ctx.stroke(); } };
  const stroke = (col, pts, w) => { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, s * w); ctx.lineCap = "round"; smoothPath(ctx, pts, s, false); ctx.stroke(); };
  const hoof = (pts) => { ctx.fillStyle = "#2e2218"; ctx.beginPath(); pts.forEach(([a, b], i) => ctx[i ? "lineTo" : "moveTo"](a * s, b * s)); ctx.closePath(); ctx.fill(); };
  const front = (h, k) => {
    const col = dk(coat, k);
    fill(col, [[h - 0.055, -0.52], [h - 0.042, -0.4], [h - 0.033, -0.31], [h - 0.027, -0.22], [h - 0.03, -0.105], [h - 0.012, -0.06], [h - 0.02, -0.01, 1], [h + 0.042, -0.01, 1], [h + 0.03, -0.05, 1], [h + 0.013, -0.085], [h + 0.018, -0.115], [h + 0.022, -0.22], [h + 0.03, -0.31], [h + 0.042, -0.41], [h + 0.05, -0.53]], dk(coat, k * 0.62));
    hoof([[h - 0.022, -0.035], [h + 0.034, -0.035], [h + 0.048, 0], [h - 0.024, 0]]);
  };
  const hind = (h, k) => {   // dik duran arka bacak: kalça gövdenin içinden iner, aşık hafifçe geride
    const col = dk(coat, k);
    fill(col, [[h + 0.06, -0.56], [h + 0.05, -0.42], [h + 0.032, -0.31], [h + 0.022, -0.22], [h + 0.02, -0.115], [h + 0.026, -0.08], [h + 0.04, -0.035, 1], [h - 0.022, -0.035, 1], [h - 0.03, -0.1], [h - 0.03, -0.22], [h - 0.042, -0.29], [h - 0.05, -0.33], [h - 0.055, -0.42], [h - 0.07, -0.56]], dk(coat, k * 0.62));
    hoof([[h - 0.022, -0.035], [h + 0.036, -0.035], [h + 0.05, 0], [h - 0.024, 0]]);
  };

  // uzaktaki iki bacak koyu, yakındakiler açık
  hind(-0.36, 0.8); front(0.3, 0.8);
  // kuyruk: sağrıdan kavisle çıkar, gür iner, ucu sallanır
  const sw = Math.sin(t * 2.3) * (Math.sin(t * 0.5) > 0.3 ? 0.03 : 0.008);
  fill(mane, [[-0.45, -0.79], [-0.53, -0.79], [-0.585, -0.68], [-0.6 + sw * 0.5, -0.52], [-0.6 + sw, -0.36], [-0.575 + sw, -0.3, 1], [-0.55 + sw, -0.36], [-0.54 + sw * 0.5, -0.52], [-0.51, -0.66], [-0.47, -0.73]], dk(mane, 0.7));
  for (let i = 0; i < 4; i++) stroke(dk(mane, 0.75), [[-0.5 - i * 0.01, -0.76], [-0.56 - i * 0.008, -0.62], [-0.565 + sw * 0.7 - i * 0.008, -0.45], [-0.575 + sw - i * 0.005, -0.33]], 0.003);
  hind(-0.27, 1); front(0.39, 1);
  // gövde: göğüs, karın, böğür, sağrı, bel, sırt, cidago
  const g = coat;
  // gövde, boyun ve baş tek bir siluet: dikiş yok. Boyun noktaları başın sallanışıyla birlikte döner.
  const nod = Math.sin(t * 0.7) * 0.05 + (Math.sin(t * 0.23) > 0.85 ? 0.18 : 0) + (o.eat || 0), cn = Math.cos(nod), sn = Math.sin(nod);
  const tf = ([a, b]) => [0.36 + a * cn - b * sn, -0.7 + a * sn + b * cn];
  const NK = [[-0.14, -0.18], [0.0, -0.27], [0.12, -0.35], [0.2, -0.387], [0.27, -0.372], [0.35, -0.282], [0.42, -0.182], [0.465, -0.125], [0.478, -0.09], [0.46, -0.062], [0.42, -0.06], [0.36, -0.1], [0.29, -0.15], [0.225, -0.19], [0.17, -0.14], [0.14, -0.06], [0.13, 0.0]].map(tf);
  const GV = [[0.47, -0.62], [0.445, -0.53], [0.37, -0.455], [0.25, -0.402 - breathe], [0.08, -0.405 - breathe], [-0.08, -0.432], [-0.2, -0.476], [-0.27, -0.5], [-0.35, -0.485], [-0.43, -0.53], [-0.485, -0.59], [-0.515, -0.67], [-0.47, -0.785], [-0.32, -0.825], [-0.15, -0.795], [0.02, -0.775], [0.13, -0.81], ...NK];
  fill(g, GV); smoothPath(ctx, GV, s);
  { // gövdeye hacim: karın gölgesi, sırt ışığı, omuz ve sağrı kası
    ctx.save(); ctx.clip(); const L = ctx.createLinearGradient(0, -s * 0.8, 0, -s * 0.4); L.addColorStop(0, "rgba(255,255,255,0)"); const pr = hx(coat).reduce((q, v) => q + v, 0) / 765; L.addColorStop(0.12, `rgba(255,255,255,${0.05 + 0.15 * pr})`); L.addColorStop(0.42, "rgba(255,255,255,0)"); L.addColorStop(0.62, "rgba(40,24,30,0)"); L.addColorStop(1, "rgba(40,24,30,.36)"); ctx.fillStyle = L; ctx.fillRect(-s * 0.6, -s * 0.8, s * 1.12, s * 0.42);
    const top = (X, Y, A, B, k, c0) => { ctx.save(); ctx.translate(X * s, Y * s); ctx.scale(A / B, 1); const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, B * s); g2.addColorStop(0, `rgba(${c0},${k})`); g2.addColorStop(1, `rgba(${c0},0)`); ctx.fillStyle = g2; ctx.fillRect(-B * s, -B * s, B * s * 2, B * s * 2); ctx.restore(); };
    top(-0.36, -0.68, 0.15, 0.14, 0.05 + 0.2 * pr, "255,255,255"); top(0.35, -0.62, 0.11, 0.15, 0.05 + 0.18 * pr, "255,255,255"); top(-0.2, -0.56, 0.07, 0.13, 0.2, "40,24,30"); top(0.21, -0.56, 0.05, 0.15, 0.16, "40,24,30"); top(0.46, -0.86, 0.06, 0.2, 0.12, "40,24,30");
    ctx.globalAlpha = 0.4; stroke(line, [[-0.24, -0.72], [-0.19, -0.63], [-0.215, -0.54], [-0.26, -0.49]], 0.004); stroke(line, [[0.27, -0.75], [0.23, -0.64], [0.265, -0.54], [0.33, -0.48]], 0.004); stroke(line, [[0.44, -0.6], [0.4, -0.565], [0.385, -0.52]], 0.0035); ctx.restore();
    // bacakların gövdeye dikişsiz kaynaması
    const q = (K, y0, y1) => { const g3 = ctx.createLinearGradient(0, y0 * s, 0, y1 * s); g3.addColorStop(0, mixc(coat, coat, 0) + "00"); g3.addColorStop(1, mixc(coat, coat, 0)); fill(g3, K, null); };
    q([[-0.37, -0.56, 1], [-0.215, -0.56, 1], [-0.222, -0.47], [-0.224, -0.425, 1], [-0.32, -0.425, 1], [-0.335, -0.475]], -0.555, -0.505); q([[0.342, -0.5, 1], [0.436, -0.53, 1], [0.427, -0.42, 1], [0.352, -0.41, 1]], -0.5, -0.45); }
  if (o.overlay) { smoothPath(ctx, GV, s); ctx.save(); ctx.clip(); o.overlay(ctx, s); ctx.restore(); }   // tüyün üstündeki çamur ve toz: gövdenin dışına taşmaz
  const tk = o.tack || (o.saddle ? { eyer: { col: "#7a1f2b", trim: "#E8C27A" } } : {});
  standTackBody(ctx, s, t, tk, breathe * s);
  // boyun ve baş: ara sıra başını sallar; yemlikte başını eğer
  ctx.save(); ctx.translate(s * 0.36, -s * 0.7); ctx.rotate(nod);
  // yanak, burun deliği, ağız
  E(ctx, dk(coat, 0.5), s * 0.455, -s * 0.105, s * 0.011, s * 0.007, -0.6);
  stroke(dk(coat, 0.55), [[0.462, -0.07], [0.44, -0.074], [0.42, -0.078]], 0.003);
  // kulaklar
  const ear = (col, pts) => { fill(col, pts, null); ctx.strokeStyle = line; ctx.lineWidth = Math.max(1.2, s * 0.004); smoothPath(ctx, pts.slice(0, -1), s, false); ctx.stroke(); };
  ear(dk(coat, 0.88), [[0.17, -0.375], [0.16, -0.44], [0.168, -0.47, 1], [0.193, -0.43], [0.2, -0.38]]);
  ear(coat, [[0.195, -0.385], [0.195, -0.445], [0.205, -0.48, 1], [0.222, -0.44], [0.232, -0.38]]);
  // göz
  ctx.fillStyle = "#1c120a"; ctx.beginPath(); ctx.ellipse(s * 0.262, -s * 0.318, s * 0.016, s * 0.012, 0.4, 0, TAU); ctx.fill();
  E(ctx, "rgba(255,255,255,.75)", s * 0.267, -s * 0.322, s * 0.004, s * 0.003);
  // yele: yelenin kökünden boynun yanına dökülür; alında perçem
  { const w = k => Math.sin(t * 1.6 + k) * 0.006;
    fill(mane, [[0.2, -0.398], [0.1, -0.352], [-0.0, -0.29], [-0.1, -0.222], [-0.2, -0.15], [-0.27, -0.1], [-0.25, -0.06, 1], [-0.2, -0.095 + w(1)], [-0.14, -0.13 + w(2)], [-0.08, -0.17 + w(3)], [-0.02, -0.215 + w(4)], [0.04, -0.255 + w(5)], [0.1, -0.29 + w(6)], [0.16, -0.33]], dk(mane, 0.75));
    for (let i = 0; i < 7; i++) { const u = i / 6, x0 = 0.17 - u * 0.4, y0 = -0.375 + u * 0.25; stroke(dk(mane, 0.8), [[x0, y0], [x0 - 0.03, y0 + 0.035], [x0 - 0.045, y0 + 0.07 + w(i)]], 0.003); }
    fill(mane, [[0.2, -0.395], [0.24, -0.38], [0.255, -0.345 + w(7), 1], [0.225, -0.36]], null); }
  standTackHead(ctx, s, t, tk);
  ctx.restore();
  if (tk.gogus) { // göğüslük: göğsü saran gümüş kayış ve nazarlık
    ctx.strokeStyle = tk.gogus.metal; ctx.lineWidth = s * 0.02; ctx.beginPath(); ctx.moveTo(s * 0.18, -s * 0.78); ctx.quadraticCurveTo(s * 0.5, -s * 0.7, s * 0.44, -s * 0.52); ctx.stroke();
    E(ctx, tk.gogus.metal, s * 0.465, -s * 0.62, s * 0.036, s * 0.036); E(ctx, tk.gogus.bead, s * 0.465, -s * 0.62, s * 0.022, s * 0.022); E(ctx, "#f4f4f4", s * 0.465, -s * 0.62, s * 0.008, s * 0.008);
  }
  ctx.restore();
}
// duran atın gövdesindeki takım: çul, eyer, üzengi
function standTackBody(ctx, s, t, tk, breathe = 0) {
  if (tk.cul) {
    const c = tk.cul, top = -s * 0.8 - breathe;
    poly(ctx, c.col, [[-s * 0.3, top + s * 0.02], [s * 0.2, top + s * 0.02], [s * 0.24, -s * 0.5], [-s * 0.34, -s * 0.5]], dk(c.col, 0.6));
    R(ctx, c.trim, -s * 0.34, -s * 0.53, s * 0.58, s * 0.03);
    if (c.gold) for (let i = 0; i < 5; i++) E(ctx, c.trim, -s * 0.24 + i * s * 0.1, -s * 0.66, s * 0.022, s * 0.03);
    ctx.strokeStyle = c.trim; ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) { const x = -s * 0.33 + i * s * 0.05, sw = Math.sin(t * 2 + i) * s * 0.006; ctx.beginPath(); ctx.moveTo(x, -s * 0.5); ctx.lineTo(x + sw, -s * 0.46); ctx.stroke(); }
  }
  if (tk.eyer) {
    const e = tk.eyer, y = -s * 0.8 - breathe;
    ctx.fillStyle = e.col; ctx.beginPath(); ctx.moveTo(-s * 0.16, y - s * 0.06); ctx.quadraticCurveTo(-s * 0.02, y + s * 0.03, s * 0.12, y - s * 0.05);
    ctx.lineTo(s * 0.14, y - s * 0.11); ctx.lineTo(s * 0.1, y - s * 0.08); ctx.quadraticCurveTo(-s * 0.02, y - s * 0.02, -s * 0.13, y - s * 0.09); ctx.lineTo(-s * 0.17, y - s * 0.1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = e.trim; ctx.lineWidth = 2; ctx.stroke();
    R(ctx, e.col, -s * 0.12, y - s * 0.03, s * 0.22, s * 0.16, dk(e.col, 0.6)); R(ctx, e.trim, -s * 0.12, y + s * 0.11, s * 0.22, s * 0.02);
    ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-s * 0.01, y + s * 0.13); ctx.lineTo(-s * 0.01, -s * 0.44); ctx.stroke();
    ctx.strokeStyle = e.gold ? "#f0cf6a" : "#9aa0a8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-s * 0.04, -s * 0.44); ctx.lineTo(s * 0.02, -s * 0.44); ctx.stroke();
    R(ctx, "#4a2e18", -s * 0.2, -s * 0.66, s * 0.42, s * 0.02);
  }
}
// duran atın başındaki takım (dönmüş baş koordinatlarında): yular, dizgin, alınlık
function standTackHead(ctx, s, t, tk) {
  const y = tk.yular;
  if (y) {
    ctx.strokeStyle = y.col; ctx.lineWidth = s * (y.rope ? 0.01 : 0.014); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(s * 0.22, -s * 0.37); ctx.lineTo(s * 0.37, -s * 0.11); ctx.stroke();           // yanak kayışı
    ctx.beginPath(); ctx.moveTo(s * 0.36, -s * 0.09); ctx.lineTo(s * 0.43, -s * 0.17); ctx.stroke();          // burunluk
    if (!y.rope) { ctx.beginPath(); ctx.moveTo(s * 0.19, -s * 0.38); ctx.lineTo(s * 0.27, -s * 0.365); ctx.stroke(); E(ctx, y.metal, s * 0.37, -s * 0.105, s * 0.013, s * 0.013); }
    ctx.beginPath(); ctx.moveTo(s * 0.37, -s * 0.1); ctx.quadraticCurveTo(s * 0.12, s * 0.05 + Math.sin(t * 1.4) * s * 0.01, -s * 0.16, -s * 0.03); ctx.stroke(); // dizgin
  }
  if (tk.alin) {
    E(ctx, tk.alin.gem, s * 0.235, -s * 0.385, s * 0.017, s * 0.017);
    ctx.fillStyle = tk.alin.col; ctx.beginPath(); ctx.moveTo(s * 0.22, -s * 0.4);
    ctx.quadraticCurveTo(s * 0.16 + Math.sin(t * 2) * s * 0.01, -s * 0.5, s * 0.19, -s * 0.59); ctx.quadraticCurveTo(s * 0.25, -s * 0.5, s * 0.25, -s * 0.4); ctx.fill();
  }
}
// Oturan insan: minderde bağdaş kurmuş; omuzlu kaftan, iç entari, kuşak, iki kol, yüz ve başlık.
// o.dir: -1 sola, 1 sağa, 0 karşıya bakar · o.pose: "lap" (eller dizde), "talk" (bir el göğüs hizasında, ağır ağır),
// "read" (eller önündeki rahleye/işe uzanır), "sew" (elinde kasnak) · o.hat: sarik | yasmak · o.big: kallavi kavuk
export function seated(ctx, x, y, s, o = {}) {
  if (SAHNE.bos && !o.kal) return;
  const robe = o.robe || "#5a3a2a", t = o.t || 0, skin = o.skin || "#dcaa84", dir = o.dir || 0, line = dk(robe, 0.55);
  const inner = o.inner || "#efe3c8", sash = o.sash || o.trim || "#c9a24a", serit = o.trim || "#c9a24a", pose = o.pose || (o.talk ? "talk" : "lap"), sd = o.seed || 0;
  const breathe = Math.sin(t * 1.4 + sd) * s * 0.004;
  const talking = o.say ?? (pose === "talk" && Math.sin(t * 0.9 + sd) > 0);
  ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
  // minder: köşelerinde püskül
  E(ctx, "rgba(0,0,0,.2)", x, y + s * 0.015, s * 0.46, s * 0.05);
  if (o.cushion !== false) {
  ctx.fillStyle = o.cushion || "#7a1f2b"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - s * 0.42, y - s * 0.11, s * 0.84, s * 0.13, s * 0.05) : ctx.rect(x - s * 0.42, y - s * 0.11, s * 0.84, s * 0.13); ctx.fill();
  ctx.strokeStyle = dk(o.cushion || "#7a1f2b", 0.6); ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(232,194,122,.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - s * 0.38, y - s * 0.045); ctx.lineTo(x + s * 0.38, y - s * 0.045); ctx.stroke();
  for (const k of [-1, 1]) E(ctx, "#c9a24a", x + k * s * 0.42, y - s * 0.03, s * 0.016, s * 0.022);
  }
  if (o.yalnizMinder || (o.kim && o.kim === SAHNE.kim)) { ctx.restore(); return; }   // yeri hazır, kendisi henüz gelmemiş (duyuru resimleri)
  // gövde ve bağdaş tek parça: omuzlar boyundan eğimle iner, bel incelir, kalçadan dizlere doğal bir
  // eğriyle açılır; kaftanın eteği dizlerin üstüne yayılır (üst ve alt ayrı parça gibi durmaz)
  const top = y - s * 0.62 - breathe, wy = y - s * 0.33;
  const sil = () => { ctx.beginPath();
    ctx.moveTo(x - s * 0.3, y - s * 0.05);
    ctx.bezierCurveTo(x - s * 0.32, y - s * 0.13, x - s * 0.26, y - s * 0.2, x - s * 0.17, y - s * 0.23);   // diz → kalça
    ctx.bezierCurveTo(x - s * 0.15, y - s * 0.27, x - s * 0.145, wy + s * 0.02, x - s * 0.148, wy);           // bel
    ctx.bezierCurveTo(x - s * 0.155, top + s * 0.2, x - s * 0.165, top + s * 0.09, x - s * 0.155, top + s * 0.05);   // göğüs
    ctx.quadraticCurveTo(x - s * 0.12, top + s * 0.005, x - s * 0.055, top);                                     // eğimli omuz
    ctx.lineTo(x + s * 0.055, top);
    ctx.quadraticCurveTo(x + s * 0.12, top + s * 0.005, x + s * 0.155, top + s * 0.05);
    ctx.bezierCurveTo(x + s * 0.165, top + s * 0.09, x + s * 0.155, top + s * 0.2, x + s * 0.148, wy);
    ctx.bezierCurveTo(x + s * 0.145, wy + s * 0.02, x + s * 0.15, y - s * 0.27, x + s * 0.17, y - s * 0.23);
    ctx.bezierCurveTo(x + s * 0.26, y - s * 0.2, x + s * 0.32, y - s * 0.13, x + s * 0.3, y - s * 0.05);
    ctx.quadraticCurveTo(x, y - s * 0.02, x - s * 0.3, y - s * 0.05); ctx.closePath(); };
  const kadin = o.hat === "yasmak", fill = kumas(ctx, robe, x - s * 0.2, x + s * 0.24);
  if (kadin) ortuArka(ctx, x, top - s * 0.1, s * 0.072, s * 0.085, { color: o.veil || "#f3ece0", sh: s * 0.155, shY: top + s * 0.02, drop: s * 0.36, sway: Math.sin(t * 1.1 + sd) * s * 0.004 });   // örtü sırttan iner
  if (o.gen) { ctx.translate(x, 0); ctx.scale(o.gen, 1); ctx.translate(-x, 0); }   // omuz genişliği (şehzadeler); baş aşağıda kendi ölçüsüne döner
  sil(); ctx.strokeStyle = line; ctx.lineWidth = 2.8; ctx.stroke(); ctx.fillStyle = fill; ctx.fill();
  ctx.save(); sil(); ctx.clip();
  if (o.des && s >= 110) kumasDeseni(ctx, o.des, [x - s * 0.32, top + s * 0.02, x + s * 0.32, y - s * 0.03], s * 0.075, s * 0.033, serit, px => Math.abs(px - x) < s * (o.yaka === "dik" ? 0.09 : 0.05));
  ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.ellipse(x, wy + s * 0.03, s * 0.2, s * 0.03, 0, 0, TAU); ctx.fill();   // kuşak altı gölge
  ctx.restore();
  // dizlerdeki kumaş kıvrımı ve eteğin önü (kuşaktan aşağı inen kaftan açıklığı dizlerde ikiye ayrılır)
  ctx.strokeStyle = dk(robe, 0.72); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - s * 0.26, y - s * 0.1); ctx.quadraticCurveTo(x - s * 0.14, y - s * 0.16, x - s * 0.03, y - s * 0.12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + s * 0.26, y - s * 0.1); ctx.quadraticCurveTo(x + s * 0.14, y - s * 0.16, x + s * 0.03, y - s * 0.12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 0.01, wy + s * 0.04); ctx.quadraticCurveTo(x - s * 0.02, y - s * 0.16, x - s * 0.05, y - s * 0.04); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + s * 0.01, wy + s * 0.04); ctx.quadraticCurveTo(x + s * 0.02, y - s * 0.16, x + s * 0.05, y - s * 0.04); ctx.stroke();
  // iç entari (V yaka), kaftanın önü, kuşak
  if (o.yaka) { ctx.save(); ctx.translate(x, 0); if (o.yaka !== "dik") poly(ctx, inner, [[-s * 0.05, top], [s * 0.05, top], [s * 0.032, wy], [-s * 0.032, wy]]);
    if (o.yaka === "kol") { ctx.strokeStyle = serit; ctx.lineWidth = Math.max(1.5, s * 0.013); ctx.beginPath(); ctx.moveTo(-s * 0.05, top); ctx.lineTo(-s * 0.032, wy); ctx.moveTo(s * 0.05, top); ctx.lineTo(s * 0.032, wy); ctx.stroke(); }
    if (o.yaka !== "dik") for (let i = 0; i < 4; i++) E(ctx, serit, 0, top + s * (0.06 + i * 0.055), s * 0.009, s * 0.009);
    figurYaka(ctx, s, { ...o, robe, fill, fx: dir * s * 0.012 }, { sh: top + s * 0.02, wy, ox: 0, gogus: () => { ctx.beginPath(); ctx.rect(-s * 0.16, top - s * 0.02, s * 0.32, wy - top + s * 0.02); }, lw: 1.4 }); ctx.restore(); }
  else {
  poly(ctx, inner, [[x - s * 0.06, top + s * 0.005], [x + s * 0.06, top + s * 0.005], [x, top + s * 0.17]]);
  ctx.strokeStyle = serit; ctx.lineWidth = Math.max(1.5, s * 0.012);
  ctx.beginPath(); ctx.moveTo(x - s * 0.06, top + s * 0.005); ctx.lineTo(x, top + s * 0.17); ctx.lineTo(x + s * 0.06, top + s * 0.005); ctx.moveTo(x, top + s * 0.17); ctx.lineTo(x, wy); ctx.stroke(); }
  // kuşak: bele sarılı, kenarları gövdenin eğrisini izler
  ctx.fillStyle = sash; ctx.beginPath(); ctx.moveTo(x - s * 0.152, wy - s * 0.035); ctx.quadraticCurveTo(x, wy - s * 0.02, x + s * 0.152, wy - s * 0.035);
  ctx.lineTo(x + s * 0.148, wy + s * 0.005); ctx.quadraticCurveTo(x, wy + s * 0.02, x - s * 0.148, wy + s * 0.005); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = dk(sash, 0.72); ctx.lineWidth = 1; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 0.15, wy - s * 0.012); ctx.quadraticCurveTo(x, wy + s * 0.002, x + s * 0.15, wy - s * 0.012); ctx.stroke();
  if (o.kemer) { ctx.save(); ctx.translate(x, 0); kemer(ctx, s, s * 0.15, wy - s * 0.014, 1.2); ctx.restore(); }
  // kollar: omuz başı gövdeye kaynar, dirsek belli, el yenin içinden çıkar (insan.js)
  if (kadin) ortuGerdan(ctx, x, top - s * 0.1, s * 0.072, s * 0.085, { shY: top + s * 0.012, w: s * 0.056, d: s * 0.08, lw: 1 });
  const arm = (sx, sy, ex, ey, hx, hy, p = "rest") => kol(ctx, [sx, sy, ex, ey, hx, hy], [s * 0.048, s * 0.041, s * 0.043], { fill, line, lw: 1.4, trim: serit, yen: o.yaka === "kol" ? o.yen : null, kolcak: o.yaka === "kol" ? "#5a3420" : null, des: o.des && s >= 110 ? o.des : null, desR: serit, fuse: sil, hand: { skin, len: s * 0.095, pose: p, side: sx < x ? -1 : 1 } });
  const sL = [x - s * 0.114, top + s * 0.052], sR = [x + s * 0.114, top + s * 0.052];
  if (pose === "read" || pose === "sew") {
    const f = dir || 1, k = Math.sin(t * 1.1 + sd) * s * 0.006;
    arm(...sL, x - s * 0.18, y - s * 0.36, x + f * s * 0.05 - s * 0.04, y - s * 0.31 + k);
    arm(...sR, x + s * 0.18, y - s * 0.36, x + f * s * 0.05 + s * 0.06, y - s * 0.31 - k);
    if (pose === "sew") { ctx.strokeStyle = "#a8763a"; ctx.lineWidth = s * 0.014; ctx.beginPath(); ctx.ellipse(x + f * s * 0.06, y - s * 0.33, s * 0.075, s * 0.05, 0, 0, TAU); ctx.stroke(); E(ctx, "#f4ecd8", x + f * s * 0.06, y - s * 0.33, s * 0.065, s * 0.042); E(ctx, "#b8323a", x + f * s * 0.05, y - s * 0.335, s * 0.02, s * 0.014); }
  } else {
    // sol el dizde; sağ el konuşurken göğüs hizasına kalkar, ağır ağır iner
    arm(...sL, x - s * 0.19, y - s * 0.38, x - s * 0.2, y - s * 0.19);
    const g = pose !== "talk" || o.say === false ? 0 : o.say ? 0.55 + 0.45 * Math.sin(t * 1.7 + sd) : Math.max(0, Math.sin(t * 0.9 + sd)), gg = g * g * (3 - 2 * g);
    const beat = talking ? Math.sin(t * 6 + sd) * s * 0.012 * gg : 0;
    const hx = x + s * (0.2 - gg * 0.06) + dir * gg * s * 0.04, hy = y - s * (0.19 + gg * 0.26) + beat;
    arm(...sR, x + s * (0.19 + gg * 0.03), y - s * (0.38 + gg * 0.02), hx, hy, gg > 0.35 ? "open" : "rest");
  }
  // boyun, yüz
  const hy0 = top - s * 0.1, fx = x + dir * s * 0.012;
  if (!kadin) R(ctx, dk(skin, 0.9), x - s * 0.028, top - s * 0.04, s * 0.056, s * 0.044);
  const nod = talking ? Math.sin(t * 2.1 + sd) * s * 0.003 : o.say === false ? Math.pow(Math.max(0, Math.sin(t * 1.5 + sd)), 6) * s * 0.012 : 0;
  ctx.save(); ctx.translate(0, nod); if (o.gen) { ctx.translate(fx, 0); ctx.scale(1 / o.gen, 1); ctx.translate(-fx, 0); }
  if (o.yuz) { const kr = s * 0.072; for (const k of [-1, 1]) E(ctx, dk(skin, 0.9), fx + k * kr * o.yuz.g * 0.98, hy0 + kr * 0.08, kr * 0.15, kr * 0.24); kafa(ctx, fx, hy0, kr, s * 0.085 * o.yuz.y, o.yuz); ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = dk(skin, 0.74); ctx.lineWidth = Math.max(0.6, s * 0.0035); ctx.stroke(); zulf(ctx, fx, hy0, kr, o, Math.max(0.8, s * 0.004)); }
  else E(ctx, skin, fx, hy0, s * 0.072, s * 0.085);
  drawFace(ctx, { eye: o.eye, fx, hc: hy0, s, hr: s * 0.072, ry: s * 0.085, ex: dir * s * 0.018, skin, beard: o.beard, beardLen: o.beardLen ?? (o.big ? 1.6 : 1), brow: o.brow, ks: o.ks, gz: o.gz, yuz: o.yuz, dd: o.dd, cil: o.cil, al: o.al, yara: o.yara, t, sd, talking, female: o.hat === "yasmak", gozluk: o.gozluk });
  // başlık
  if (o.hat === "yasmak") {
    basortuFront(ctx, fx, hy0, s * 0.072, s * 0.085, { color: o.veil || "#f3ece0", cap: o.hotoz === false ? false : (o.hotoz || dk(robe, 0.85)) });
  } else if (o.hat === "takke" || o.hat === "kulah" || o.hat === "migfer") baslik(ctx, o.hat, fx, hy0, s * 0.072, o);
  else {
    const rk = RANK[o.rank];
    drawSarik(ctx, fx, hy0, s * 0.072, { cap: o.cap === false ? false : (o.cap || (rk && rk.cap) || "#a8452f"), w: rk ? rk.w : o.big ? 1.2 : 1, h: rk ? rk.h : o.big ? 1.25 : 0.95, ...(o.sr || null), plume: o.plume || (rk && rk.plume), t, ry: s * 0.085 });
  }
  if (o.plume && o.hat === "yasmak") { E(ctx, o.plume, fx + s * 0.04, hy0 - s * 0.2, s * 0.02, s * 0.07); E(ctx, "#E8C27A", fx + s * 0.04, hy0 - s * 0.13, s * 0.014, s * 0.014); }
  ctx.restore();   // baş
  ctx.restore();
}
// Şehzadenin kendisi: giydiği kaftanla oturur (sofrada, rahlede, kütüphanede)
export const YERIN = { bos: false };   // true: yalnız minderi çizilir, seni bekliyor (cagriresim.js)
function me(ctx, x, y, s, t, extra = {}) {
  if (YERIN.bos || SAHNE.kim) return void seated(ctx, x, y, s, { cushion: extra.cushion, yalnizMinder: true });
  const lk = (hooks.playerLook && hooks.playerLook()) || {};
  seated(ctx, x, y, s, { ...ME, hat: undefined, plume: lk.plume, t, ...extra });
}
function camel(ctx, x, y, s, t, load) {
  const ph = t * 3.2, body = "#c49a64";
  ctx.strokeStyle = "#a07a4a"; ctx.lineWidth = s * 0.06; ctx.lineCap = "round";
  for (const [bx, p] of [[-0.32, 0], [-0.22, Math.PI], [0.22, Math.PI * 0.5], [0.32, Math.PI * 1.5]]) { ctx.beginPath(); ctx.moveTo(x + s * bx, y - s * 0.4); ctx.lineTo(x + s * bx + Math.sin(ph + p) * s * 0.08, y); ctx.stroke(); }
  E(ctx, body, x, y - s * 0.48, s * 0.42, s * 0.16); E(ctx, body, x - s * 0.05, y - s * 0.62, s * 0.2, s * 0.14);
  ctx.strokeStyle = body; ctx.lineWidth = s * 0.1; ctx.beginPath(); ctx.moveTo(x + s * 0.35, y - s * 0.5); ctx.quadraticCurveTo(x + s * 0.55, y - s * 0.6, x + s * 0.52, y - s * 0.85); ctx.stroke();
  E(ctx, body, x + s * 0.58, y - s * 0.86, s * 0.1, s * 0.06);
  if (load) { R(ctx, load, x - s * 0.28, y - s * 0.74, s * 0.2, s * 0.22); R(ctx, load, x + s * 0.02, y - s * 0.72, s * 0.18, s * 0.2); }
}
// Ayrıntılı deve (tek hörgüçlü): dizli bacaklar, havut, kilim örtü, iple bağlı denkler, yular.
// Döndürdüğü nokta: burnu (yular ipi buradan çıkar). o: { load: 0..3, cloth, bell, rope: [x,y] öndeki devenin semeri }
function camel2(ctx, x, y, s, t, o = {}) {
  const ph = t * 3.0, body = o.coat || "#c39a62", dark = mixc(body, "#3a2410", 0.35), lw = Math.max(1, s * 0.012);
  const leg = (bx, p, back) => {   // uyluk → diz → incik → taban
    const sw = Math.sin(ph + p), hx = x + s * bx, hy = y - s * 0.5;
    const kx = hx + sw * s * 0.06 + (back ? -s * 0.02 : s * 0.02), ky = y - s * 0.26, fx = hx + sw * s * 0.12, fy = y - Math.max(0, Math.cos(ph + p)) * s * 0.03;
    ctx.strokeStyle = back ? dark : mixc(body, "#3a2410", 0.15); ctx.lineCap = "round";
    ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.lineWidth = s * 0.045; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
    E(ctx, dark, kx, ky, s * 0.03, s * 0.03); E(ctx, "#5a4632", fx + s * 0.012, fy - s * 0.008, s * 0.035, s * 0.014);
  };
  leg(-0.3, Math.PI, true); leg(0.24, 0, true);
  // gövde: kuyruktan hörgüce, omuza, göğse, karın altı
  ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(x - s * 0.42, y - s * 0.6);
  ctx.bezierCurveTo(x - s * 0.36, y - s * 0.8, x - s * 0.22, y - s * 0.98, x - s * 0.04, y - s * 0.98);
  ctx.bezierCurveTo(x + s * 0.14, y - s * 0.98, x + s * 0.24, y - s * 0.74, x + s * 0.34, y - s * 0.68);
  ctx.quadraticCurveTo(x + s * 0.42, y - s * 0.6, x + s * 0.36, y - s * 0.46);
  ctx.quadraticCurveTo(x, y - s * 0.4, x - s * 0.36, y - s * 0.46);
  ctx.quadraticCurveTo(x - s * 0.44, y - s * 0.5, x - s * 0.42, y - s * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  // kuyruk
  ctx.strokeStyle = dark; ctx.lineWidth = s * 0.025; ctx.beginPath(); ctx.moveTo(x - s * 0.42, y - s * 0.6); ctx.quadraticCurveTo(x - s * 0.5, y - s * 0.52, x - s * 0.47, y - s * 0.42); ctx.stroke();
  // boyun ve baş
  ctx.strokeStyle = body; ctx.lineWidth = s * 0.13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x + s * 0.3, y - s * 0.62); ctx.quadraticCurveTo(x + s * 0.56, y - s * 0.58, x + s * 0.58, y - s * 0.9); ctx.stroke();
  ctx.strokeStyle = dark; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x + s * 0.36, y - s * 0.56); ctx.quadraticCurveTo(x + s * 0.6, y - s * 0.52, x + s * 0.64, y - s * 0.86); ctx.stroke();
  const hb = Math.sin(ph * 2) * s * 0.012, nx = x + s * 0.76, ny = y - s * 0.93 + hb;
  ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(x + s * 0.64, y - s * 0.96 + hb, s * 0.1, s * 0.065, -0.15, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + s * 0.73, y - s * 0.93 + hb, s * 0.06, s * 0.045, 0.2, 0, TAU); ctx.fill();
  E(ctx, dark, x + s * 0.58, y - s * 1.02 + hb, s * 0.02, s * 0.03);                               // kulak
  E(ctx, "#1a120a", x + s * 0.65, y - s * 0.98 + hb, s * 0.012, s * 0.012);                       // göz
  ctx.strokeStyle = "#2a1a0e"; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(nx - s * 0.02, ny + s * 0.01); ctx.lineTo(nx + s * 0.01, ny + s * 0.015); ctx.stroke();
  // yular: kırmızı yünlü, püsküllü
  ctx.strokeStyle = "#a8282a"; ctx.lineWidth = Math.max(1, s * 0.018);
  ctx.beginPath(); ctx.moveTo(x + s * 0.6, y - s * 0.9 + hb); ctx.lineTo(x + s * 0.74, y - s * 0.9 + hb); ctx.moveTo(x + s * 0.62, y - s * 1.0 + hb); ctx.lineTo(x + s * 0.62, y - s * 0.88 + hb); ctx.stroke();
  E(ctx, "#e8c27a", x + s * 0.6, y - s * 0.86 + hb, s * 0.015, s * 0.025);
  // ön bacaklar gövdenin önünde
  leg(-0.22, 0, false); leg(0.3, Math.PI, false);
  // havut ve kilim örtü
  const cl = o.cloth || "#8a2a2a";
  ctx.fillStyle = cl; ctx.beginPath(); ctx.moveTo(x - s * 0.3, y - s * 0.86); ctx.quadraticCurveTo(x - s * 0.04, y - s * 1.1, x + s * 0.22, y - s * 0.84);
  ctx.lineTo(x + s * 0.2, y - s * 0.6); ctx.lineTo(x - s * 0.28, y - s * 0.6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e8c27a"; ctx.lineWidth = Math.max(1, s * 0.014);
  for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x - s * 0.28, y - s * (0.66 + k * 0.06)); ctx.lineTo(x + s * 0.2, y - s * (0.66 + k * 0.06)); ctx.stroke(); }
  ctx.fillStyle = "#e8c27a"; for (let k = 0; k < 6; k++) E(ctx, "#e8c27a", x - s * 0.26 + k * s * 0.09, y - s * 0.585, s * 0.01, s * 0.02);   // püsküller
  // denkler: iple çaprazlanmış balyalar, üstte rulo halı, yanda bakır güğüm
  const ld = o.load ?? 2;
  if (ld >= 1) {
    const bale = (bx, by, bw, bh, c) => { ctx.fillStyle = c; ctx.strokeStyle = mixc(c, "#000000", 0.45); ctx.lineWidth = lw; ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh);
      ctx.strokeStyle = "#d8c49a"; ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by + bh); ctx.moveTo(bx + bw, by); ctx.lineTo(bx, by + bh); ctx.moveTo(bx + bw / 2, by); ctx.lineTo(bx + bw / 2, by + bh); ctx.stroke(); };
    bale(x - s * 0.3, y - s * 0.86, s * 0.22, s * 0.24, o.bale || "#d8c8a0");
    bale(x + s * 0.0, y - s * 0.84, s * 0.2, s * 0.22, o.bale2 || "#8a6a44");
  }
  if (ld >= 2) {   // rulo halı
    ctx.fillStyle = o.rug || "#7a1f2b"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - s * 0.24, y - s * 1.12, s * 0.4, s * 0.09, s * 0.045) : ctx.rect(x - s * 0.24, y - s * 1.12, s * 0.4, s * 0.09); ctx.fill();
    ctx.strokeStyle = "#e8c27a"; ctx.lineWidth = Math.max(1, s * 0.01); for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - s * 0.24 + k * s * 0.1, y - s * 1.12); ctx.lineTo(x - s * 0.24 + k * s * 0.1, y - s * 1.03); ctx.stroke(); }
    E(ctx, "#2c4f7c", x + s * 0.16, y - s * 1.075, s * 0.02, s * 0.045);
  }
  if (ld >= 3) {   // bakır güğüm
    ctx.fillStyle = "#b8682a"; ctx.beginPath(); ctx.ellipse(x + s * 0.24, y - s * 0.64, s * 0.05, s * 0.065, 0, 0, TAU); ctx.fill();
    ctx.fillRect(x + s * 0.225, y - s * 0.74, s * 0.03, s * 0.04); E(ctx, "#e8a060", x + s * 0.225, y - s * 0.66, s * 0.012, s * 0.025);
  }
  if (o.bell) { ctx.strokeStyle = "#5a4632"; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x + s * 0.5, y - s * 0.62); ctx.lineTo(x + s * 0.5, y - s * 0.52); ctx.stroke();
    const bs = Math.sin(t * 6) * s * 0.02; ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.moveTo(x + s * 0.47 + bs, y - s * 0.44); ctx.lineTo(x + s * 0.53 + bs, y - s * 0.44); ctx.lineTo(x + s * 0.51 + bs, y - s * 0.52); ctx.lineTo(x + s * 0.49 + bs, y - s * 0.52); ctx.closePath(); ctx.fill(); }
  // öndeki devenin semerinden gelen bağ ipi bu devenin yularına
  if (o.rope) { ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.moveTo(o.rope[0], o.rope[1]); ctx.quadraticCurveTo((o.rope[0] + nx) / 2, Math.max(o.rope[1], ny) + s * 0.12, nx, ny); ctx.stroke(); }
  return [nx, ny, x - s * 0.36, y - s * 0.66];   // burun, kuyruk tarafı bağ yeri
}
// çeşme: sivri kemerli niş, kitabe, oluk ve yalak
function cesme(ctx, x, y, s, t) {
  R(ctx, "#e6ddc8", x - s * 0.5, y - s * 1.1, s, s * 1.1); R(ctx, mixc("#e6ddc8", "#000000", 0.12), x - s * 0.56, y - s * 1.18, s * 1.12, s * 0.1);
  ctx.fillStyle = mixc("#e6ddc8", "#000000", 0.25); ctx.beginPath(); ctx.moveTo(x - s * 0.3, y - s * 0.2); ctx.lineTo(x - s * 0.3, y - s * 0.62); ctx.quadraticCurveTo(x - s * 0.3, y - s * 0.86, x, y - s * 0.96); ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.86, x + s * 0.3, y - s * 0.62); ctx.lineTo(x + s * 0.3, y - s * 0.2); ctx.closePath(); ctx.fill();
  R(ctx, "#2a4a6a", x - s * 0.2, y - s * 0.84, s * 0.4, s * 0.12);                                      // kitabe
  ctx.fillStyle = "#e8c27a"; for (let k = 0; k < 4; k++) ctx.fillRect(x - s * 0.16 + k * s * 0.09, y - s * 0.79, s * 0.05, s * 0.015);
  R(ctx, "#8a8a90", x - s * 0.03, y - s * 0.48, s * 0.06, s * 0.05);                                   // lüle
  const fl = 0.6 + 0.4 * Math.sin(t * 9); ctx.strokeStyle = `rgba(170,210,240,${0.7 * fl + 0.2})`; ctx.lineWidth = Math.max(1, s * 0.03); ctx.beginPath(); ctx.moveTo(x, y - s * 0.43); ctx.lineTo(x, y - s * 0.18); ctx.stroke();
  R(ctx, mixc("#e6ddc8", "#000000", 0.18), x - s * 0.44, y - s * 0.2, s * 0.88, s * 0.2); R(ctx, "#7aa8c8", x - s * 0.38, y - s * 0.19, s * 0.76, s * 0.05);   // yalak
}
// gül fidanı
function gul(ctx, x, y, s, c = "#c8384a") {
  E(ctx, "#3f6e34", x, y - s * 0.35, s * 0.42, s * 0.35); E(ctx, "#4f8040", x - s * 0.18, y - s * 0.45, s * 0.25, s * 0.22); E(ctx, "#4f8040", x + s * 0.2, y - s * 0.4, s * 0.22, s * 0.2);
  for (let k = 0; k < 6; k++) { const a = k * 1.7, rx = x + Math.cos(a) * s * 0.28, ry = y - s * 0.38 + Math.sin(a) * s * 0.22; E(ctx, c, rx, ry, s * 0.07, s * 0.07); E(ctx, mixc(c, "#ffffff", 0.35), rx - s * 0.015, ry - s * 0.015, s * 0.03, s * 0.03); }
}
function rahle(ctx, x, y, s) {
  ctx.strokeStyle = "#6b3f22"; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(x - s * 0.3, y); ctx.lineTo(x + s * 0.3, y - s * 0.4); ctx.moveTo(x + s * 0.3, y); ctx.lineTo(x - s * 0.3, y - s * 0.4); ctx.stroke();
  poly(ctx, "#f3e6c4", [[x - s * 0.34, y - s * 0.38], [x, y - s * 0.3], [x + s * 0.34, y - s * 0.38], [x + s * 0.32, y - s * 0.5], [x, y - s * 0.44], [x - s * 0.32, y - s * 0.5]], "#8a6a3a");
}

// ============================================================ sahneler (sanal 1200×800)
const SC = {};
SC.bahce = c => {
  const { ctx, t, m } = c;
  if (c.day < 0.5) for (const [x, y, r] of [[98, 214, 46], [235, 214, 46], [302, 214, 46], [436, 214, 46], [958, 203, 54], [900, 150, 26], [1016, 150, 26]]) c.lamps.push([x, y, r]);   // köşkte ve camide kandiller
  sky(ctx, m, 0, 0, VW, 300, t);
  // arkada: yan yana ağaçlar, solda süslü saray kanadı, sağda cami (minaresiyle)
  treeRow(ctx, 470, 760, 290, t, { leaf: leafC("#3f6e34"), leaf2: leafC("#4f8040") });
  palaceWing(ctx, 70, 470, 122, 280, { n: 7, door: false, skip: 3, snowy: SEAS.snowy });
  cami(ctx, 960, 282, 230, { snowy: SEAS.snowy, mh: 1.02 });   // minarenin külahı ve alemi görünsün
  // kuş köşkleri: pencerelerin üstüne değil, aralarındaki duvar ayaklarına; cami duvarında iki pencere arasında
  const holes = [[127.1, 214, 20], [412.9, 214, 20], [1029, 196, 17], [891, 196, 17], [270, 224, 34]];
  holes.forEach(([x, y, z], i) => birdhouse(ctx, x, y, z, i !== 1));
  wallCren(ctx, 0, VW, 262, 350);
  [30, 1170].forEach(x => cypress(ctx, x, 360, 250, t));
  // zemin: taş döşeli yollar ve meydan; ağaç altı dar çimen; yeşil az
  R(ctx, snowC("#d8c8a0"), 0, 350, VW, 450);
  ctx.strokeStyle = "rgba(120,100,60,.16)"; ctx.lineWidth = 1.5;
  for (let y = 380; y < 800; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VW, y); ctx.stroke(); }
  for (let y = 380, r = 0; y < 800; y += 34, r++) for (let x = (r % 2) * 30; x < VW; x += 60) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34); ctx.stroke(); }
  R(ctx, grassC("#5a8a40"), 0, 350, VW, 62);
  // arka sırada nar ağaçları ve serviler, duvar dibinde
  for (const [x, k] of [[90, 0], [250, 1], [950, 2], [1110, 3]]) pomegranate(ctx, x, 410, 120, t, { bare: SEAS.bare, fall: SEAS.fall > 0.5, bloom: SEAS.bloom, fruit: !SEAS.bloom && !SEAS.bare && SEAS.fall > 0.2 });
  for (const x of [400, 800]) cypress(ctx, x, 412, 170, t);
  R(ctx, snowC("#cbb98c"), 0, 412, VW, 6);
  // tarhlar: koyu toprak, şimşir kenar; solda güller, sağda lale, sümbül, karanfil
  const bed = (x0, x1, kind) => {
    R(ctx, SEAS.snowy ? "#eef2f3" : "#6a4a30", x0, 500, x1 - x0, 260);
    ctx.fillStyle = SEAS.snowy ? "#dfe6e8" : SEAS.bare ? "#5a6a40" : "#3f6e2e";
    for (let x = x0; x <= x1; x += 18) { E(ctx, ctx.fillStyle, x, 500, 11, 8); E(ctx, ctx.fillStyle, x, 760, 11, 8); }
    for (let y = 500; y <= 760; y += 18) { E(ctx, ctx.fillStyle, x0, y, 8, 10); E(ctx, ctx.fillStyle, x1, y, 8, 10); }
    if (SEAS.bare) return;   // kışın tarhlar boş
    if (kind === "gul") {
      const cols = ["#b3122b", "#d0314a", "#e8798f", "#f2b4c0", "#f6e7c8", "#e9c44a", "#c2185b", "#a0102a"];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) roseBush(ctx, x0 + 40 + i * ((x1 - x0 - 80) / 4) + (j % 2) * 20, 590 + j * 72, 74, i * 13 + j * 7 + 1, t, cols);
    } else {
      const tl = ["#c0392b", "#e8c04a", "#d8402a", "#f4efe4", "#8a2a6a", "#e86a2a"];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) {
        const fx = x0 + 30 + i * ((x1 - x0 - 60) / 8) + (j % 2) * 12, fy = 570 + j * 78;
        if (j === 1) hyacinth(ctx, fx, fy, 48, ["#5a4aa8", "#7a5ab8", "#e8a0c8", "#f4efe4"][(i + j) % 4], i * 3 + j, t);
        else tulip(ctx, fx, fy, 56, tl[(i * 5 + j) % tl.length], i * 7 + j * 3, t);
      }
      for (let i = 0; i < 14; i++) carnation(ctx, x0 + 24 + i * ((x1 - x0 - 48) / 13), 736, 7, ["#e86a8a", "#c0392b", "#f4efe4", "#d0507a"][i % 4], i, t);
    }
  };
  bed(30, 400, "gul"); bed(800, 1170, "lale");
  seki(ctx, 470, 440, 110); seki(ctx, 620, 440, 110);
  if (hooks.kisiArka) hooks.kisiArka(c, "bahce");   // havuzun gerisinde oturanlar (kimvar.js)
  // fıskiye: yolun ortasında, sekizgen mermer havuz; tarhlara taşmaz
  const fx0 = 600, fy0 = 630, prx = 150, pry = 54;
  const oct = (rx, ry) => { const pts = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; pts.push([fx0 + Math.cos(a) * rx, fy0 + Math.sin(a) * ry]); } return pts; };
  poly(ctx, "#ece6d8", oct(prx + 16, pry + 8), "#a8a090"); poly(ctx, SEAS.snowy ? "#cfe0e8" : "#3f7fa0", oct(prx, pry), "#2a5a74");
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { const k = (t * 0.35 + i / 4) % 1; ctx.strokeStyle = `rgba(225,240,250,${0.7 * (1 - k)})`; ctx.beginPath(); ctx.ellipse(fx0, fy0 + 4, 24 + k * (prx - 30), 7 + k * (pry - 12), 0, 0, TAU); ctx.stroke(); }
  R(ctx, "#ece6d8", fx0 - 9, fy0 - 54, 18, 54, "#a8a090"); E(ctx, "#ece6d8", fx0, fy0 - 54, 34, 9); ctx.strokeStyle = "#a8a090"; ctx.stroke(); E(ctx, "#ece6d8", fx0, fy0 - 74, 9, 18);
  if (!SEAS.snowy) for (let i = 0; i < 14; i++) { const k = (t * 1.1 + rnd(i)) % 1, a = rnd(i + 9) * TAU; E(ctx, `rgba(230,244,255,${0.9 * (1 - k)})`, fx0 + Math.cos(a) * 40 * k, fy0 - 92 - 40 * Math.sin(k * Math.PI) + 60 * k, 3, 4); }
  // Osmanlı bahçe eşyaları: fenerler, çiçekli küpler, mermer seki
  const lit = c.day < 0.5;
  for (const x of [430, 770]) { const L = lantern(ctx, x, 520, 70, lit); if (lit) c.lamps.push([L[0], L[1], 90]); }
  kup(ctx, 420, 790, 52, "#4a7a36", "#e8c04a"); kup(ctx, 780, 790, 52, "#4a7a36", "#c0392b");
  birdsToHouses(ctx, t, holes);
  if (c.day > 0.3) {
    birdsV(ctx, wrap(t * 50, -100, 1300), 80, 4, 10, t);
    if (!SEAS.bare && SEAS.fall < 0.6 && SEAS.over < 0.5) for (let i = 0; i < 3; i++) { const x = 220 + 760 * (0.5 + 0.5 * Math.sin(t * 0.3 + i * 2.1)), y = 540 + 60 * Math.sin(t * 0.8 + i), f = Math.abs(Math.sin(t * 12 + i)) * 9; E(ctx, ["#f6e7a8", "#f2b0c0", "#ffffff"][i], x - f * 0.6, y, f, 6); E(ctx, ["#f6e7a8", "#f2b0c0", "#ffffff"][i], x + f * 0.6, y, f, 6); }
  }
  if (!c.awake || c.o.quiet) return;
  const k = c.kv || { hanimlar: true, bostanci: "is", ali: "is" };   // kim ortada: kimvar.js
  if (k.hanimlar) {
    const u = t * 0.028, ax = ping(u, k.bekleyen && k.bekleyen.length ? 430 : 300, 900), d = pdir(u), sp = speaker(t, 0);   // ağacın dibinde bekleyenin önünde durmasınlar
    person(ctx, ax, 466, 112, { act: "walk", t, dir: d, robe: "#7a2a3a", hat: "yasmak", veil: "#efe3cf", say: sp === 0 });
    person(ctx, ax - 42 * d, 470, 108, { act: "walk", t: t + 0.4, dir: d, robe: "#2f4a6e", hat: "yasmak", say: sp === 1 });
    c.talk.push([GARDEN_TALK, [ax, 466 - 128], [ax - 42 * d, 470 - 124], 0]);
  }
  if (k.bostanci === "is") {
    person(ctx, 1010, 740, 140, { kim: "bostanci", act: "bend", t, dir: -1, robe: "#5a4630", hat: "sarik", sash: "#8a6a3a", beard: "#d8d0c0" });
    if (Math.sin(t * 4) > 0.7 && SAHNE.kim !== "bostanci") for (let i = 0; i < 3; i++) E(ctx, "#5a8a3a", 950 - i * 8, 690 + Math.sin(t * 9 + i) * 6, 5, 3);
  }
  if (k.ali === "is") { const v = t * 0.04 + 0.3; person(ctx, ping(v, k.bostanci === "kar" ? 610 : 480, 720), 760, 126, { robe: "#6a7a4a", hat: "takke", ...(c.kv ? hooks.kucuk("ali") : null), kim: "ali", act: "carry", t: t + 1, dir: pdir(v), amp: pamp(v), item: "#a8743a" }); }   // çırak Ali su ve toprak taşır
};
SC.talim = c => {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, VW, 330, t);
  for (let i = 0; i < 9; i++) E(ctx, leafC(i % 2 ? "#3e6a34" : "#4a7a3a"), 60 + i * 140, 236, 70, 52);
  wallCren(ctx, 0, VW, 250, 372);
  R(ctx, STONE, 525, 120, 150, 252, STONE_L);
  poly(ctx, ROOF, [[505, 122], [695, 122], [600, 40]], "#6a2418");
  flag(ctx, 600, 30, 60, t);
  ctx.fillStyle = "#6a4426"; ctx.beginPath(); archPath(ctx, 562, 638, 285, 310, 372); ctx.fill(); ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(600, 290); ctx.lineTo(600, 372); ctx.stroke();
  R(ctx, snowC(SAND), 0, 372, VW, 428);
  for (let i = 0; i < 8; i++) E(ctx, "rgba(150,120,70,.14)", 80 + i * 150, 470 + (i % 3) * 110, 90, 16);
  // talim kuklası, silah sehpası, hedef
  R(ctx, WOOD, 162, 430, 16, 200); R(ctx, WOOD, 118, 470, 104, 12);
  R(ctx, "#c9a85a", 142, 482, 56, 92, "#8a6a2a"); E(ctx, "#c9a85a", 170, 456, 20, 22);
  R(ctx, WOOD, 975, 420, 12, 130); R(ctx, WOOD, 1125, 420, 12, 130); R(ctx, WOOD, 965, 430, 180, 10);
  for (let i = 0; i < 6; i++) { ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(990 + i * 24, 550); ctx.lineTo(1000 + i * 24, 380); ctx.stroke(); poly(ctx, "#cfd6dc", [[1000 + i * 24, 380], [994 + i * 24, 394], [1006 + i * 24, 394]]); }
  E(ctx, "#b0222e", 1000, 500, 22, 22); E(ctx, "#E8C27A", 1000, 500, 8, 8); E(ctx, "#2f5a4a", 1110, 500, 22, 22); E(ctx, "#E8C27A", 1110, 500, 8, 8);
  for (const [x, y, r] of [[330, 430, 34], [420, 418, 26]]) {   // ok hedefleri: kuklanın yanında, kimsenin arkasında değil
    R(ctx, WOOD, x - 16, y, 6, r * 2.4); R(ctx, WOOD, x + 10, y, 6, r * 2.4);
    E(ctx, "#e8dcc0", x, y, r, r); E(ctx, "#b0222e", x, y, r * 0.65, r * 0.65); E(ctx, "#e8dcc0", x, y, r * 0.32, r * 0.32); E(ctx, "#b0222e", x, y, r * 0.12, r * 0.12);
  }
  if (c.day > 0.3) birdsV(ctx, wrap(t * 40, -100, 1300), 70, 3, 9, t);
  if (!c.awake || c.o.quiet) { if (c.day < 0.5) [[520, 250], [680, 250]].forEach(([x, y]) => { E(ctx, "#ffb04a", x, y, 8, 12); c.lamps.push([x, y, 110]); }); return; }
  const lunge = Math.sin(t * 2.4) * 18;
  if (SAHNE.kim !== "ferhad") { person(ctx, 545 + lunge, 660, 170, { act: "talk", t: t * 1.8, dir: 1, robe: "#7a1f2b", hat: "bork", seed: 1, sword: true, beard: "#2a1a12" });
  person(ctx, 655 + lunge * 0.6, 660, 170, { act: "talk", t: t * 1.8 + 1.6, dir: -1, robe: "#3a4a6a", hat: "bork", seed: 2, sword: true, beard: "#5a3a22" });
  if (Math.abs(Math.sin(t * 2.4)) > 0.95) for (let i = 0; i < 6; i++) E(ctx, "#ffe6a0", 600 + lunge + (rnd(i + Math.floor(t * 3)) - 0.5) * 50, 540 + (rnd(i + 5) - 0.5) * 30, 3, 3); }
  const v = t * 0.05;
  person(ctx, ping(v, 120, 1080), 728, 170, { act: "walk", t: t * 1.6, dir: pdir(v), amp: pamp(v), robe: "#6a5a3a", hat: "takke" });
  const sp = speaker(t, 1.7);
  person(ctx, 800, 590, 140, { act: "talk", t, dir: 1, robe: "#5a2a2a", hat: "bork", seed: 3, beard: "#3a2414", say: sp === 0 });
  person(ctx, 858, 590, 140, { act: "talk", t, dir: -1, robe: "#2a4a3a", hat: "sarik", seed: 8, beard: "#6a5a4a", say: sp === 1 });
  c.talk.push([YARD_TALK, [800, 590 - 160], [858, 590 - 160], 1.7]);
};
// kapıdan dışarısı: kemerin ardında kasaba, tepede tek kale, meydanda hayat
SC.avlu = c => {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, VW, 470, t);
  hills(ctx, "#93a6b0", 0, 380, VW, 36, 1);
  castleHill(ctx, 770, 340, 190, 480, "#7d9a5a");
  castle(ctx, 770, 340, 190, t);
  for (let i = 0; i < 10; i++) house(ctx, 160 + i * 92 + (i % 2) * 14, 478 - (i % 2) * 8, 66 + (i % 3) * 8, 46, ["#a8452f", "#9a3b2e", "#b0553a"][i % 3], c.day < 0.4 && i % 3 === 0);
  mosque(ctx, 330, 470, 110, t);
  // yeşil Anadolu: tarlalar, kavaklar, yol kenarında güller ve bir çeşme
  R(ctx, snowC("#8aa85a"), 0, 478, VW, 322);
  for (let k = 0; k < 5; k++) poly(ctx, snowC(k % 2 ? "#9ab466" : "#7f9c50"), [[k * 260 - 60, 478], [k * 260 + 200, 478], [k * 300 + 120, 540], [k * 300 - 140, 540]]);
  for (let k = 0; k < 7; k++) cypress(ctx, 140 + k * 150 + (k % 2) * 30, 488, 46 + (k % 3) * 8, t);
  poly(ctx, snowC("#e4d4ae"), [[520, 478], [680, 478], [860, 800], [340, 800]]);
  R(ctx, snowC("#d8c49a"), 0, 520, VW, 26);   // kervan yolu
  if (c.day > 0.3) { birdsV(ctx, wrap(t * 60, -100, 1300), 120, 5, 11, t); birdsV(ctx, wrap(1100 - t * 40, -100, 1300), 170, 3, 9, t + 1, -1); }
  if (c.awake && !c.o.quiet) {
    ctx.save(); ctx.beginPath(); archPath(ctx, 262, 938, 90, 250, 800); ctx.clip();
    if (!SEAS.snowy) { gul(ctx, 330, 610, 46); gul(ctx, 395, 640, 40, "#e87a8a"); gul(ctx, 880, 640, 44, "#f0e0e0"); gul(ctx, 820, 612, 38); }
    cesme(ctx, 790, 590, 74, t);
    // kervan: önde deveci, elinde ilk devenin yuları; develer birbirine bağlı, sonuncusunda çan
    const cx = wrap(t * 26, 150, 1500), cs = 92;
    const CLOTH = ["#8a2a2a", "#2c4f7c", "#6a5a2a", "#2f6b55", "#7a1f2b"], BALE = ["#d8c8a0", "#c4a878", "#e0d4b4", "#b89868", "#d0bc90"];
    let tie = null, lead = null;
    for (let i = 0; i < 5; i++) {
      const r = camel2(ctx, cx - i * cs * 1.25, 538, cs, t + i * 0.37, { cloth: CLOTH[i], bale: BALE[i], bale2: ["#8a6a44", "#6a5a3a", "#7a4a2a", "#5a4a3a", "#8a7a5a"][i], load: [3, 2, 2, 1, 2][i], rug: ["#7a1f2b", "#2c4f7c", "#6a2a5a", "#7a1f2b", "#2a5a4a"][i], rope: tie, bell: i === 4 });
      if (!i) lead = r; tie = [r[2], r[3]];
    }
    const dx = lead[0] + 46;
    person(ctx, dx, 540, 72, { act: "walk", t, robe: "#5a4a3a", hat: "sarik", beard: "#3a2a1a", armTo: [-0.16, -0.56] });
    ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(dx - 72 * 0.16, 540 - 72 * 0.56); ctx.quadraticCurveTo((dx + lead[0]) / 2 - 6, lead[1] + 14, lead[0], lead[1]); ctx.stroke();
    person(ctx, wrap(900 - t * 34, 200, 1000), 566, 90, { act: "walk", t, dir: -1, robe: "#5a2a4a", hat: "yasmak" });
    person(ctx, wrap(300 + t * 26, 200, 1000), 578, 94, { act: "carry", t: t + 0.5, robe: "#8a6a3a", hat: "takke", item: "#7a5a3a" });
    const rx = wrap(1300 - t * 130, -300, 1600);
    gallopHorse(ctx, rx, 612, 110, t, { dir: -1, coat: "#6a3a22", rider: { robe: "#7a1424", head: "sipahi", lance: true } });
    for (let i = 0; i < 8; i++) E(ctx, `rgba(225,205,165,${(1 - i / 8) * 0.3})`, rx + 60 + i * 16, 616 - Math.sin(t * 3 + i) * 4, 10 + i * 3, 7 + i * 2);
    const sp = speaker(t, 0);
    person(ctx, 600, 672, 150, { act: "talk", t, dir: 1, robe: "#6b3a2a", seed: 1, sash: "#c9a24a", say: sp === 0 });
    person(ctx, 672, 672, 150, { act: "talk", t, dir: -1, robe: "#3c5a6e", hat: "sarik", seed: 6, beard: "#4a3020", say: sp === 1 });
    c.talk.push([GATE_TALK, [600, 672 - 168], [672, 672 - 168], 0]);
    ctx.restore();
  }
  // ön planda kapı: alacalı taş kemer, çini panolar, kitabe
  ctx.fillStyle = STONE; ctx.beginPath(); ctx.rect(0, 0, VW, VH); archPath(ctx, 262, 938, 90, 250, 800); ctx.closePath(); ctx.fill("evenodd");
  ctx.beginPath(); archPath(ctx, 262, 938, 90, 250, 800);
  ctx.lineWidth = 30; ctx.strokeStyle = "#a8453a"; ctx.stroke(); ctx.setLineDash([34, 34]); ctx.strokeStyle = "#efe2c6"; ctx.stroke(); ctx.setLineDash([]);
  ctx.lineWidth = 3; ctx.strokeStyle = STONE_L; ctx.beginPath(); archPath(ctx, 238, 962, 60, 250, 800); ctx.stroke();
  for (const x0 of [60, 1040]) { R(ctx, "#f1ebe0", x0, 300, 100, 380, "#1f5f9a"); for (let j = 0; j < 7; j++) tileBand(ctx, 304 + j * 53.4, 52, x0 + 2, x0 + 98); }
  R(ctx, "#2f6b55", 480, 8, 240, 44, "#c9a24a"); R(ctx, "#c9a24a", 510, 28, 180, 4);
  if (c.day < 0.5) [[262, 330], [938, 330]].forEach(([x, y]) => { E(ctx, "#ffcf6a", x, y, 9, 13); c.lamps.push([x, y, 130]); });
  if (!c.awake && !c.o.quiet) {   // gece: kapıda iki nöbetçi, ortada mangal ateşi
    c.ben();
    E(ctx, "#2a1a12", 600, 704, 46, 12); R(ctx, "#4a3626", 560, 690, 80, 14); for (let i = 0; i < 7; i++) E(ctx, i % 2 ? "#ff8a2a" : "#ffd060", 572 + i * 9.4, 684 - flicker(t + i) * 9, 6, 11 + Math.sin(t * 9 + i) * 3); c.lamps.push([600, 676, 190]);
    for (const [x, d] of [[430, 1], [770, -1]]) { person(ctx, x, 728, 190, { act: "stand", t: t + x, dir: d, robe: "#24406e", hat: "bork", sash: "#c9a24a", beard: "#2a1a10", seed: x, armTo: [0.24, -0.62] }); const px = x + d * 46; R(ctx, "#5a3a20", px - 3, 520, 6, 210); poly(ctx, "#dfe4ea", [[px, 488], [px - 8, 522], [px + 8, 522]]); }
  }
};
// pencereden kale: tek kale tepede, altta kasaba, nehir, duman, kuşlar
SC.kale = c => {
  const { ctx, t, m } = c, lit = c.day < 0.4;
  sky(ctx, m, 0, 0, VW, 540, t);
  R(ctx, grassC("#86a07c"), 0, 430, VW, 370);
  hills(ctx, SEAS.snowy ? "#c8d2dc" : "#90a2b6", 0, 380, VW, 50, 1);
  hills(ctx, grassC("#86a07c"), 0, 440, VW, 30, 2.4);
  castleHill(ctx, 430, 336, 260, 560);
  castle(ctx, 430, 336, 260, t);
  ctx.fillStyle = "#6a9ab4"; ctx.beginPath(); ctx.moveTo(0, 560); ctx.bezierCurveTo(300, 530, 700, 600, 1200, 548); ctx.lineTo(1200, 580); ctx.bezierCurveTo(700, 632, 300, 562, 0, 592); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const x = wrap(i * 260 + t * 20, -40, 1240); ctx.beginPath(); ctx.moveTo(x, 568 + Math.sin(x / 200) * 10); ctx.lineTo(x + 34, 568 + Math.sin(x / 200) * 10); ctx.stroke(); }
  R(ctx, grassC("#8aa860"), 0, 585, VW, 215);
  // sokaklar kaleye doğru kıvrılır
  ctx.strokeStyle = snowC("#d8c49a"); ctx.lineCap = "round"; for (const [a, b, d, w] of [[250, 330, 380, 26], [720, 640, 560, 24], [1120, 1040, 960, 20]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a, 810); ctx.bezierCurveTo(a + 60, 740, b - 50, 690, d, 600); ctx.stroke(); }
  if (c.awake && !c.o.quiet) { // nehir kıyısında yürüyen küçük insanlar ve bir atlı
    person(ctx, wrap(t * 14, -40, 1240), 604, 30, { act: "walk", t, robe: "#5a2a2a" });
    person(ctx, wrap(1000 - t * 11, -40, 1240), 606, 30, { act: "carry", t, dir: -1, robe: "#2f4a6e", hat: "yasmak" });
  }
  if (hooks.mahalle) hooks.mahalle(ctx, c, 0, 1200, 622, 790, 44, 84, (x, y, w) => (y < 690 && x > 800 && x < 1040) || Math.abs(x + w / 2 - 300) < 34 || Math.abs(x + w / 2 - 660) < 34);
  mosque(ctx, 900, 676, 140, t);
  if (c.awake) [[200, 600], [520, 660], [760, 590], [1080, 655]].forEach(([x, y]) => smoke(ctx, x, y - 50, 18, t + x));
  if (c.day > 0.3) { birdsV(ctx, wrap(t * 45, -100, 1300), 180, 4, 12, t); birdsV(ctx, wrap(900 - t * 30, -100, 1300), 110, 3, 9, t + 2, -1); }
};
// oda: kalenin göründüğü sivri kemerli pencere, sedir, çini kuşak
SC.oda = c => {
  const { ctx, t } = c;
  cityView(c);
  veil(ctx, c.day, 0.35);
  ctx.fillStyle = "#eadfc6"; ctx.beginPath(); ctx.rect(0, 0, VW, VH); archPath(ctx, 410, 790, 110, 260, 540); ctx.closePath(); ctx.fill("evenodd");
  ctx.beginPath(); archPath(ctx, 410, 790, 110, 260, 540); ctx.closePath(); ctx.strokeStyle = "#6a4026"; ctx.lineWidth = 16; ctx.stroke();
  ctx.save(); ctx.beginPath(); archPath(ctx, 410, 790, 110, 260, 540); ctx.clip();
  ctx.strokeStyle = "#4a2c18"; ctx.lineWidth = 6; ctx.beginPath(); for (const x of [505, 600, 695]) { ctx.moveTo(x, 100); ctx.lineTo(x, 540); } ctx.moveTo(400, 400); ctx.lineTo(800, 400); ctx.stroke(); ctx.restore();
  R(ctx, "#6a4026", 390, 538, 420, 24);
  R(ctx, "#7a1f2b", 0, 0, VW, 34); for (let x = 20; x < VW; x += 40) E(ctx, "#c9a24a", x, 17, 4, 4);
  niche(ctx, 100, 260, 200, 470); R(ctx, "#6a4026", 100, 440, 160, 10);
  poly(ctx, "#c9a24a", [[160, 440], [200, 440], [190, 420], [170, 420]]); E(ctx, `rgba(255,214,130,${flicker(t)})`, 180, 410, 5, 9); c.lamps.push([180, 410, c.day < 0.5 ? 260 : 90]);
  wallMap(ctx, 818, 110, 292, 360, t);
  // duvarda çapraz asılı kılıç ve yay, altında kalkan; nişte kavukluk
  ctx.save(); ctx.translate(335, 250);
  for (const a of [-0.6, 0.6]) { ctx.save(); ctx.rotate(a); ctx.strokeStyle = "#c8ccd0"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, -110); ctx.quadraticCurveTo(10, -20, 0, 60); ctx.stroke(); R(ctx, "#c9a24a", -16, 60, 32, 6); R(ctx, "#4a2414", -4, 66, 8, 34); E(ctx, "#c9a24a", 0, 102, 6, 6); ctx.restore(); }
  E(ctx, "#8a6a3a", 0, 40, 40, 40); E(ctx, "#c9a24a", 0, 40, 32, 32); E(ctx, "#7a1f2b", 0, 40, 22, 22); E(ctx, "#E8C27A", 0, 40, 7, 7);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; E(ctx, "#E8C27A", Math.cos(a) * 27, 40 + Math.sin(a) * 27, 2.5, 2.5); }
  ctx.restore();
  ctx.strokeStyle = "#6a3a1a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(335, 410, 60, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.strokeStyle = "#f4efe4"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(335 + 60 * Math.cos(Math.PI * 1.15), 410 + 60 * Math.sin(Math.PI * 1.15)); ctx.lineTo(335 + 60 * Math.cos(Math.PI * 1.85), 410 + 60 * Math.sin(Math.PI * 1.85)); ctx.stroke();
  R(ctx, "#5a3420", 130, 330, 100, 8); ctx.fillStyle = "#f4efe4"; ctx.beginPath(); ctx.ellipse(180, 316, 26, 16, 0, Math.PI, 0); ctx.fill(); E(ctx, "#a8202a", 180, 302, 12, 8); E(ctx, "#E8C27A", 180, 310, 4, 4);
  tileBand(ctx, 562, 40);
  R(ctx, "#9a2a34", 0, 602, VW, 40); for (let x = 30; x < VW; x += 130) { ctx.fillStyle = "#7a1f2b"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, 590, 110, 56, 14) : ctx.rect(x, 590, 110, 56); ctx.fill(); }
  R(ctx, "#8a2430", 0, 642, VW, 80); R(ctx, "#E8C27A", 0, 642, VW, 5); R(ctx, "#E8C27A", 0, 716, VW, 3);
  rug(ctx, 0, 722, VW, 120, "#6a1a24");
  // yatak: halının üstüne serilmiş döşek, yastık ve yorgan; gece içinde sen uyursun
  const lk = (hooks.playerLook && hooks.playerLook()) || {};
  const asleep = c.o.asleep === undefined ? !c.awake : c.o.asleep;   // gece uyanıksan sedirde, uyuyorsan yatakta
  if (c.o.room) { /* yatak bu odaya sahne2.js'te serilir */ }
  else if (asleep && !c.o.empty) SC._lying(ctx, 760, 790, 400, t, { quilt: "#2f4a6e", mat: "#efe6d2", cap: ME.sr.cap, skin: ME.skin, beard: ME.beard, brow: ME.brow, ben: true });
  // yerde: rahle, kitaplar, mangal, ibrik-leğen, sandık
  if (!c.o.room) {
    if (!asleep) { rahle(ctx, 500, 786, 120); for (let i = 0; i < 4; i++) R(ctx, ["#7a1f2b", "#2f5a4a", "#24406e", "#8a6a3a"][i], 384 + (i % 2) * 4, 768 - i * 11, 58, 10, "rgba(0,0,0,.35)"); }
    E(ctx, "rgba(0,0,0,.25)", 700, 786, 56, 7); poly(ctx, "#b8782e", [[652, 742], [748, 742], [730, 774], [670, 774]], "#6a4014"); E(ctx, "#d9a24a", 700, 742, 52, 12); E(ctx, "#3a2a22", 700, 742, 42, 9); for (let i = 0; i < 8; i++) E(ctx, `rgba(255,${110 + i * 14},40,${0.6 + 0.35 * flicker(t, i)})`, 670 + i * 8.6, 741 + (i % 2) * 3, 5, 3); for (const x of [670, 730]) R(ctx, "#8a5a1e", x - 4, 772, 8, 14);
    if (!asleep) { // alçak sehpa: şerbet sürahisi, meyve tabağı
    E(ctx, "rgba(0,0,0,.25)", 930, 786, 74, 7); for (const x of [884, 930, 976]) R(ctx, "#5a3420", x - 6, 748, 12, 36); R(ctx, "#6a4026", 862, 736, 136, 14, "#3a2010"); for (let i = 0; i < 9; i++) poly(ctx, "#f0e8d8", [[872 + i * 14.6, 743], [876 + i * 14.6, 739], [880 + i * 14.6, 743], [876 + i * 14.6, 747]]);
    ctx.fillStyle = "#2a6fa0"; ctx.beginPath(); ctx.moveTo(888, 736); ctx.quadraticCurveTo(872, 712, 890, 702); ctx.lineTo(891, 688); ctx.lineTo(903, 688); ctx.lineTo(904, 702); ctx.quadraticCurveTo(922, 712, 906, 736); ctx.fill(); for (const y of [712, 722]) E(ctx, "#f4efe4", 897, y, 4, 3); E(ctx, "#f4efe4", 954, 732, 30, 7); for (const [a, b, q] of [[936, 724, "#c8322a"], [952, 721, "#d8862e"], [968, 724, "#8a9a3a"], [945, 714, "#d8a040"], [960, 713, "#c8322a"]]) E(ctx, q, a, b, 8, 7.5); }
    E(ctx, "#b8683a", 1100, 712, 34, 10); ctx.fillStyle = "#c97a4a"; ctx.beginPath(); ctx.ellipse(1100, 690, 12, 18, 0, 0, TAU); ctx.fill(); R(ctx, "#a85a2e", 1095, 664, 10, 12);
    R(ctx, "#5a2c18", 40, 690, 150, 86, "#2a1408"); R(ctx, "#6a3820", 34, 680, 162, 16, "#2a1408"); R(ctx, "#c9a24a", 104, 706, 22, 26, "#8a6a2a"); for (let i = 0; i < 6; i++) poly(ctx, "rgba(240,236,226,.85)", [[56 + i * 24, 746], [63 + i * 24, 754], [56 + i * 24, 762], [49 + i * 24, 754]]);
  }
  if (!asleep && !c.o.empty) me(ctx, 300, 662, 200, t, { cushion: "#7a1f2b" });   // sedirde sen
};
// Duvardaki harita: babanın hediyesi. Kütahya'da yanıp sönen bir işaret, Zigetvar'a akan yol, Akdeniz'de bir kadırga.
function wallMap(ctx, x, y, w, h, t) {
  const X = u => x + u * w, Y = v => y + v * h;
  ctx.save();
  R(ctx, "rgba(30,16,8,.35)", x + 8, y + 12, w, h);
  R(ctx, "#e9d9b0", x, y, w, h);
  // denizler
  const sea = "#8fb3c0";
  E(ctx, sea, X(.66), Y(.27), w * .2, h * .085);
  poly(ctx, sea, [[0, .72], [.25, .66], [.42, .72], [.5, .62], [.58, .66], [.7, .64], [.85, .7], [1, .68], [1, 1], [0, 1]].map(([u, v]) => [X(u), Y(v)]));
  poly(ctx, sea, [[.42, .72], [.44, .5], [.5, .46], [.52, .58], [.5, .62]].map(([u, v]) => [X(u), Y(v)]));
  poly(ctx, sea, [[.1, .7], [.05, .42], [.12, .43], [.2, .67]].map(([u, v]) => [X(u), Y(v)]));
  // Âl-i Osman'ın memleketleri
  ctx.globalAlpha = .22;
  poly(ctx, "#a8222e", [[.15, .2], [.4, .14], [.52, .3], [.98, .36], [.98, .64], [.58, .66], [.5, .62], [.2, .66]].map(([u, v]) => [X(u), Y(v)]));
  ctx.globalAlpha = 1;
  // dalgacıklar
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) { const u = .1 + i * .15, v = .84 + (i % 2) * .06, o = Math.sin(t * 1.5 + i) * 3; ctx.beginPath(); ctx.moveTo(X(u) + o, Y(v)); ctx.quadraticCurveTo(X(u) + 7 + o, Y(v) - 5, X(u) + 14 + o, Y(v)); ctx.stroke(); }
  // yol: Kütahya → İstanbul → Zigetvar, akan kesik çizgi
  const KU = [X(.58), Y(.52)], IS = [X(.52), Y(.42)], ZI = [X(.18), Y(.26)];
  ctx.setLineDash([7, 7]); ctx.lineDashOffset = -t * 18; ctx.strokeStyle = "#7a1f2b"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(...KU); ctx.lineTo(...IS); ctx.quadraticCurveTo(X(.34), Y(.24), ...ZI); ctx.stroke(); ctx.setLineDash([]);
  // şehirler
  for (const [px, py] of [IS, ZI, [X(.95), Y(.55)]]) { E(ctx, "#5a2a1a", px, py, 4.5, 4.5); }
  const pulse = (Math.sin(t * 3) + 1) / 2;
  ctx.strokeStyle = `rgba(176,34,46,${0.8 - pulse * .6})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(...KU, 7 + pulse * 10, 0, TAU); ctx.stroke();
  E(ctx, "#b0222e", KU[0], KU[1], 6, 6); E(ctx, "#f6e2a0", KU[0], KU[1], 2.5, 2.5);
  // Zigetvar'da dalgalanan sancak
  R(ctx, "#4a2c18", ZI[0] - 1, ZI[1] - 22, 2, 22); poly(ctx, "#b0222e", [[ZI[0] + 1, ZI[1] - 22], [ZI[0] + 16 + Math.sin(t * 4) * 2, ZI[1] - 18], [ZI[0] + 1, ZI[1] - 13]]);
  // kadırga
  const sx = X(.12 + ((t * .02) % .76)), sy = Y(.8) + Math.sin(t * 2) * 1.5;
  poly(ctx, "#5a3a20", [[sx - 12, sy], [sx + 12, sy], [sx + 8, sy + 5], [sx - 8, sy + 5]]); R(ctx, "#4a2c18", sx - 1, sy - 16, 2, 16); poly(ctx, "#f3ead6", [[sx + 1, sy - 15], [sx + 10, sy - 6], [sx + 1, sy - 4]]);
  // pusula
  const cx = X(.86), cy = Y(.12);
  ctx.strokeStyle = "#7a5a2a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, 16, 0, TAU); ctx.stroke();
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * .8) * .25); poly(ctx, "#b0222e", [[0, -14], [4, 0], [-4, 0]]); poly(ctx, "#5a3a20", [[0, 14], [4, 0], [-4, 0]]); ctx.restore();
  // yazılar
  ctx.fillStyle = "#4a2414"; ctx.font = "italic 600 15px 'Cormorant Garamond', Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(_t("Kütahya"), KU[0] + 4, KU[1] + 22); ctx.fillText(_t("İstanbul"), IS[0] - 2, IS[1] - 10); ctx.fillText(_t("Zigetvar"), ZI[0] + 6, ZI[1] + 18);
  ctx.font = "600 13px 'Cormorant Garamond', Georgia, serif"; ctx.fillStyle = "rgba(40,60,80,.8)"; ctx.fillText(_t("Bahr-i Sefid"), X(.3), Y(.92)); ctx.fillText(_t("Karadeniz"), X(.66), Y(.28));
  // çerçeve ve çubuklar
  ctx.strokeStyle = "#7a5a2a"; ctx.lineWidth = 3; ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  R(ctx, "#5a3a1a", x - 14, y - 12, w + 28, 14); R(ctx, "#5a3a1a", x - 14, y + h - 2, w + 28, 14);
  for (const ex of [x - 18, x + w + 10]) { E(ctx, "#c9a24a", ex + 4, y - 5, 7, 9); E(ctx, "#c9a24a", ex + 4, y + h + 5, 7, 9); }
  // kandil ışığı titreşimi
  ctx.fillStyle = `rgba(255,210,140,${0.05 + Math.sin(t * 7) * 0.02})`; ctx.fillRect(x, y, w, h);
  ctx.restore();
}
SC.okmeydani = c => {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, VW, 470, t);
  hills(ctx, grassC("#98ac86"), 0, 420, VW, 40, 0.7);
  castleHill(ctx, 1020, 404, 120, 470, "#8aa070");
  castle(ctx, 1020, 404, 120, t);
  R(ctx, grassC("#a7b46a"), 0, 462, VW, 338);
  for (let i = 0; i < 4; i++) R(ctx, "rgba(255,255,255,.06)", 0, 520 + i * 70, VW, 34);
  for (let i = 0; i < 9; i++) if (i !== 7) (i % 2 ? tree(ctx, 70 + i * 130, 470, 30, t) : cypress(ctx, 70 + i * 130, 470, 120, t));
  // okçuların gölgeliği: ahşap direkli, kiremit örtülü çardak; yanında namazgâh taşı
  R(ctx, "#5a3a20", 72, 420, 10, 62); R(ctx, "#5a3a20", 218, 420, 10, 62); R(ctx, "#5a3a20", 145, 424, 8, 58);
  poly(ctx, "#a4492e", [[56, 424], [244, 424], [214, 396], [86, 396]], "#6a2a1a");
  for (let x = 96; x < 210; x += 16) R(ctx, "rgba(0,0,0,.12)", x, 400, 3, 22);
  R(ctx, "#d9cfb8", 84, 476, 132, 8, "#a89a80");
  R(ctx, "#efe8da", 262, 456, 30, 26, "#a89a80"); poly(ctx, "#efe8da", [[262, 456], [292, 456], [277, 440]], "#a89a80");
  flag(ctx, 150, 386, 30, t);
  // nişan taşları: uzun atışların hatırasına dikilen ince mermer sütunlar
  for (const [x, hh] of [[1080, 64], [1124, 52], [1162, 58]]) { R(ctx, "#efe8da", x, 524 - hh, 14, hh, "#a89a80"); poly(ctx, "#efe8da", [[x - 2, 524 - hh], [x + 16, 524 - hh], [x + 7, 510 - hh]], "#a89a80"); }
  if (c.day > 0.3) birdsV(ctx, wrap(t * 40, -100, 1300), 90, 3, 9, t);
  if (c.awake && !c.o.quiet) { person(ctx, 270, 500, 64, { act: "talk", t, robe: "#5a2a2a", hat: "bork" }); person(ctx, 300, 502, 64, { act: "stand", t, dir: -1, robe: "#2f4a6e" }); }
};
SC.ahir = c => {
  const { ctx, t } = c;
  R(ctx, "#8a5a34", 0, 0, VW, 560);
  ctx.strokeStyle = "rgba(60,36,18,.35)"; ctx.lineWidth = 2; for (let x = 0; x < VW; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 560); ctx.stroke(); }
  R(ctx, "#5a3a20", 0, 60, VW, 36);
  // pencere ve içeri düşen ışık
  ctx.save(); ctx.beginPath(); ctx.rect(960, 140, 180, 160); ctx.clip(); sky(ctx, c.m, 960, 140, 180, 160, t); R(ctx, "#7c9a5a", 960, 260, 180, 40); ctx.restore();
  ctx.strokeStyle = "#4a2c18"; ctx.lineWidth = 10; ctx.strokeRect(960, 140, 180, 160); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(1050, 140); ctx.lineTo(1050, 300); ctx.moveTo(960, 220); ctx.lineTo(1140, 220); ctx.stroke();
  R(ctx, "#5a3a20", 220, 0, 30, 640); R(ctx, "#5a3a20", 900, 0, 30, 640);
  if (!c.o.more) R(ctx, "#6a4426", 300, 230, 200, 70, "#3a2414"); if (!c.o.more) for (let i = 0; i < 10; i++) { ctx.strokeStyle = "#d9b860"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(310 + i * 19, 232); ctx.lineTo(304 + i * 19 + Math.sin(t + i) * 2, 212); ctx.stroke(); }
  if (c.o.more) c.o.more();
  R(ctx, "#c9a65a", 0, 560, VW, 240);
  for (let i = 0; i < 40; i++) { ctx.strokeStyle = "rgba(150,110,40,.5)"; ctx.lineWidth = 2; const x = rnd(i) * VW, y = 580 + rnd(i + 40) * 210; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18, y - 4); ctx.stroke(); }
  R(ctx, "#d9b860", 960, 600, 200, 100, "#a8883a"); R(ctx, "#d9b860", 990, 540, 150, 62, "#a8883a");
  R(ctx, "#5a3a20", 1040, 400, 12, 160); poly(ctx, "#7a1f2b", [[1000, 420], [1092, 420], [1080, 480], [1012, 480]]); R(ctx, "#E8C27A", 1012, 474, 68, 4);
  ctx.fillStyle = "rgba(255,236,180,.13)"; ctx.beginPath(); ctx.moveTo(960, 140); ctx.lineTo(1140, 300); ctx.lineTo(820, 790); ctx.lineTo(520, 790); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 16; i++) { const k = (t * 0.05 + rnd(i)) % 1; E(ctx, `rgba(255,236,180,${0.6 * Math.sin(k * Math.PI)})`, 700 + rnd(i + 3) * 280 + Math.sin(t + i) * 10, 760 - k * 560, 2, 2); }
  flatHorse(ctx, 560, 690, 420, t, { saddle: c.o.saddled, eat: c.o.eat, ...(c.o.horse || {}) });
  if (c.awake && !c.o.quiet) { const v = t * 0.04; person(ctx, ping(v, 80, 300), 792, 290, { kim: "seyis", act: "carry", t, dir: pdir(v), amp: pamp(v), robe: "#5a4a34", skin: "#b87c52", hat: "sarik", item: "#d9b860", beard: "#4a3422", beardLen: 0.6 }); }
};
function roomBase(ctx, wall = "#ecdcc0", floor = "#8a2430") {
  R(ctx, wall, 0, 0, VW, 520); R(ctx, "#7a1f2b", 0, 30, VW, 26); for (let x = 20; x < VW; x += 40) E(ctx, "#c9a24a", x, 43, 4, 4);
  tileBand(ctx, 500, 44); rug(ctx, 0, 544, VW, 256, floor);
}
function windowArch(ctx, c, x0, x1, top, bot) {
  ctx.save(); ctx.beginPath(); archPath(ctx, x0, x1, top, top + (x1 - x0) * 0.55, bot); ctx.clip(); sky(ctx, c.m, x0, top, x1 - x0, bot - top, c.t);
  hills(ctx, "#7c9a5a", x0, bot - 30, x1 - x0, 12, 1, 0, bot); ctx.restore();
  ctx.beginPath(); archPath(ctx, x0, x1, top, top + (x1 - x0) * 0.55, bot); ctx.closePath(); ctx.strokeStyle = "#6a4026"; ctx.lineWidth = 10; ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo((x0 + x1) / 2, top); ctx.lineTo((x0 + x1) / 2, bot); ctx.stroke();
}
// Pencereden Kütahya: yamaca yaslanmış ahşap evler, bir cami kubbesi ve minaresi, selviler.
function cityView(c) {
  const { ctx, m, t } = c, lit = c.day < 0.45;
  sky(ctx, m, 0, 0, VW, 560, t);
  hills(ctx, SEAS.snowy ? "#c8d2dc" : "#93a6b0", 0, 300, VW, 40, 1.2);
  hills(ctx, SEAS.snowy ? "#dfe6ea" : "#8aa070", 0, 360, VW, 30, 2.1, 0, 800);
  mosque(ctx, 690, 330, 130, t);
  if (hooks.mahalle) hooks.mahalle(ctx, { ...c, day: lit ? 0.2 : 1 }, 340, 860, 318, 520, 46, 92, (x, y, w) => y < 350 && x > 610 && x < 800);
}
function sedirSeat(ctx, t, x0, x1, FL = 566) {
    R(ctx, "#7a1f2b", x0, FL - 66, x1 - x0, 66, "#4a0a14");
    for (let x = x0 + 8; x < x1 - 4; x += 14) { ctx.strokeStyle = "#E8C27A"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, FL - 8); ctx.lineTo(x + Math.sin(t + x) * 1.2, FL + 2); ctx.stroke(); }
    R(ctx, "#c9a24a", x0, FL - 66, x1 - x0, 6); R(ctx, "#a8452f", x0, FL - 76, x1 - x0, 12, "#6a1a10");
    const cols = [["#2f5a4a", "#E8C27A"], ["#c9a24a", "#7a1f2b"], ["#3a4a7a", "#e8d8b0"], ["#a8452f", "#E8C27A"]];
    const n = Math.max(2, Math.round((x1 - x0) / 66)), w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const [bc, pc] = cols[(i + (x0 > 600 ? 2 : 0)) % 4], cx = x0 + w * i + w / 2;
      ctx.fillStyle = bc; ctx.beginPath(); ctx.moveTo(cx - w * 0.44, FL - 74); ctx.quadraticCurveTo(cx - w * 0.5, FL - 150, cx - w * 0.36, FL - 156); ctx.quadraticCurveTo(cx, FL - 164, cx + w * 0.36, FL - 156); ctx.quadraticCurveTo(cx + w * 0.5, FL - 150, cx + w * 0.44, FL - 74); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = pc; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(cx, FL - 116, w * 0.18, 22, 0, 0, TAU); ctx.stroke(); E(ctx, pc, cx, FL - 116, 4, 6);
      for (const sx of [-1, 1]) { E(ctx, pc, cx + sx * w * 0.42, FL - 154, 4, 4); ctx.strokeStyle = pc; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + sx * w * 0.42, FL - 152); ctx.lineTo(cx + sx * w * 0.44, FL - 138); ctx.stroke(); }
    }
  }
function anneRoom(c) {
  const { ctx, t } = c, FL = 566;   // FL: eşyaların durduğu zemin çizgisi (duvar dibi)
  roomBase(ctx);
  windowArch(ctx, c, 520, 680, 120, 380);
  hangingLamp(ctx, 600, 120, t); c.lamps.push([600, 120, c.day < 0.5 ? 380 : 160]);
  const shadow = (x0, x1) => { ctx.fillStyle = "rgba(40,10,10,.28)"; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, FL, (x1 - x0) / 2 + 10, 9, 0, 0, TAU); ctx.fill(); };
  // Osmanlı harem odası: duvar dibinde boydan boya sedir ve yaslanma yastıkları, solda külahlı ocak,
  // sağda kalem işi yüklük ve önünde sedef kakmalı, püsküllü çeyiz sandığı. Pencerelerde kafes.
  ctx.save(); ctx.beginPath(); archPath(ctx, 520, 680, 120, 120 + 160 * 0.55, 380); ctx.clip();
  ctx.strokeStyle = "rgba(90,58,30,.75)"; ctx.lineWidth = 3;
  for (let k = -300; k < 300; k += 18) { ctx.beginPath(); ctx.moveTo(520 + k, 120); ctx.lineTo(680 + k, 380); ctx.stroke(); ctx.beginPath(); ctx.moveTo(680 - k, 120); ctx.lineTo(520 - k, 380); ctx.stroke(); }
  ctx.restore();
  // külahlı ocak
  shadow(80, 260);
  R(ctx, "#e4d6b8", 90, FL - 250, 160, 250, "#a89474");
  poly(ctx, "#d8c8a6", [[80, FL - 250], [260, FL - 250], [196, FL - 470], [144, FL - 470]], "#a89474");
  for (let i = 1; i < 6; i++) { const y = FL - 250 - i * 37, k = i / 6; ctx.strokeStyle = "rgba(140,110,70,.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(80 + 64 * k, y); ctx.lineTo(260 - 64 * k, y); ctx.stroke(); }
  R(ctx, "#c9a24a", 80, FL - 258, 180, 10, "#8a6a2a");
  ctx.fillStyle = "#2a1a10"; ctx.beginPath(); archPath(ctx, 118, 222, FL - 200, FL - 150, FL - 10); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.beginPath(); archPath(ctx, 118, 222, FL - 200, FL - 150, FL - 10); ctx.clip(); { const g = ctx.createRadialGradient(170, FL - 40, 8, 170, FL - 40, 110); g.addColorStop(0, "rgba(255,120,40,.6)"); g.addColorStop(1, "rgba(160,40,10,0)"); ctx.fillStyle = g; ctx.fillRect(100, FL - 210, 140, 210); } ates(ctx, 170, FL - 16, 74, 118, t); ctx.restore(); for (const q of [-1, 1]) { ctx.save(); ctx.translate(170, FL - 20); ctx.rotate(q * 0.16); R(ctx, "#3a2214", -42, -6, 84, 12); E(ctx, "#c89a68", q * 42, 0, 4, 6); ctx.restore(); }
  R(ctx, "#4a2c18", 130, FL - 18, 80, 8); c.lamps.push([170, FL - 50, 140]);
  // ocak yanında bakır ibrik
  ctx.fillStyle = "#b8683a"; ctx.beginPath(); ctx.ellipse(278, FL - 22, 16, 20, 0, 0, TAU); ctx.fill(); R(ctx, "#a85a2e", 272, FL - 52, 12, 14); ctx.strokeStyle = "#a85a2e"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(292, FL - 28); ctx.quadraticCurveTo(306, FL - 44, 304, FL - 58); ctx.stroke();
  // sedir: pencerenin iki yanında, duvar dibinde
  // sedirlerin üstünde nişler: solda gülabdan ve buhurdan, sağda renkli ıtır şişeleri ve çini tabak
  niche(ctx, 336, 476, 210, 380);
  R(ctx, "#c9a24a", 340, 330, 132, 5);
  ctx.fillStyle = "#d8dce0"; ctx.beginPath(); ctx.moveTo(368, 330); ctx.quadraticCurveTo(352, 308, 366, 294); ctx.lineTo(368, 262); ctx.quadraticCurveTo(366, 250, 372, 246); ctx.quadraticCurveTo(378, 250, 376, 262); ctx.lineTo(378, 294); ctx.quadraticCurveTo(392, 308, 376, 330); ctx.fill(); E(ctx, "#a8b0b8", 372, 312, 6, 8);
  ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.moveTo(420, 330); ctx.lineTo(412, 316); ctx.quadraticCurveTo(430, 296, 448, 316); ctx.lineTo(440, 330); ctx.fill(); poly(ctx, "#b8903a", [[422, 302], [438, 302], [434, 290], [426, 290]]); E(ctx, "#c9a24a", 430, 288, 4, 4);
  smoke(ctx, 430, 280, 10, t, 0.25);
  niche(ctx, 724, 864, 210, 380);
  R(ctx, "#c9a24a", 728, 330, 132, 5);
  [[748, "#b83a5a", 18], [774, "#2a7a8a", 24], [800, "#c9a24a", 16], [826, "#6a3a9a", 22], [848, "#3a8a4a", 14]].forEach(([x, col, hh]) => { ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(x, 330 - hh * 0.5, 8, hh * 0.5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; R(ctx, col, x - 2.5, 330 - hh - 10, 5, 12); E(ctx, "#E8C27A", x, 330 - hh - 12, 4, 3); E(ctx, "rgba(255,255,255,.45)", x - 3, 330 - hh * 0.6, 2, hh * 0.2); });
  E(ctx, "#f4efe4", 794, 262, 30, 30); ctx.strokeStyle = "#2a6fa0"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(794, 262, 22, 0, TAU); ctx.stroke(); E(ctx, "#c0392b", 794, 262, 8, 8); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; E(ctx, "#2a8f9a", 794 + Math.cos(a) * 14, 262 + Math.sin(a) * 14, 4, 4); }
  shadow(320, 500); sedirSeat(ctx, t, 320, 500);
  shadow(700, 900); sedirSeat(ctx, t, 700, 900);
  // sağ: duvara gömülü kalem işi yüklük ve önünde sedef kakmalı çeyiz sandığı (püsküllü)
  R(ctx, "#5a3420", 930, FL - 430, 220, 430, "#2a1408");
  for (const x of [944, 1044]) {
    R(ctx, "#e8d8b0", x, FL - 414, 92, 280, "#6a4026");
    ctx.strokeStyle = "#7a1f2b"; ctx.lineWidth = 2; ctx.beginPath(); archPath(ctx, x + 10, x + 82, FL - 400, FL - 360, FL - 146); ctx.closePath(); ctx.stroke();
    const vx = x + 46; ctx.strokeStyle = "#3a6a3a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(vx, FL - 160); ctx.quadraticCurveTo(vx - 8, FL - 240, vx, FL - 330); ctx.stroke();
    [[-16, 300, "#c0392b"], [14, 270, "#2a6fa0"], [-12, 230, "#c9a24a"], [12, 200, "#c0392b"]].forEach(([dx, dy, col]) => { ctx.strokeStyle = "#3a6a3a"; ctx.beginPath(); ctx.moveTo(vx, FL - dy + 10); ctx.lineTo(vx + dx, FL - dy); ctx.stroke(); E(ctx, col, vx + dx, FL - dy, 7, 9); E(ctx, "#f4efe4", vx + dx, FL - dy - 2, 2, 3); });
    ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.moveTo(vx, FL - 330); ctx.quadraticCurveTo(vx - 12, FL - 350, vx - 6, FL - 366); ctx.lineTo(vx, FL - 356); ctx.lineTo(vx + 6, FL - 366); ctx.quadraticCurveTo(vx + 12, FL - 350, vx, FL - 330); ctx.fill();
    E(ctx, "#c9a24a", x + (x < 1000 ? 84 : 8), FL - 270, 5, 5);
  }
  R(ctx, "#6a4026", 944, FL - 126, 192, 10);
  shadow(950, 1130);
  R(ctx, "#4a2414", 956, FL - 104, 170, 104, "#1a0a04");
  ctx.fillStyle = "#5a2c18"; ctx.beginPath(); ctx.moveTo(952, FL - 104); ctx.quadraticCurveTo(1041, FL - 140, 1130, FL - 104); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#1a0a04"; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) { const px = 972 + i * 23 + (j % 2) * 11, py = FL - 84 + j * 26; poly(ctx, "rgba(240,236,226,.85)", [[px, py - 7], [px + 6, py], [px, py + 7], [px - 6, py]]); }
  R(ctx, "#c9a24a", 1028, FL - 74, 26, 30, "#8a6a2a"); E(ctx, "#1a0a04", 1041, FL - 60, 4, 6);
  for (const x of [962, 1120]) {
    const sw = Math.sin(t * 1.3 + x) * 3;
    ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, FL - 76, 8, 0.2, Math.PI - 0.2); ctx.stroke();
    E(ctx, "#c9a24a", x, FL - 62, 5, 5); E(ctx, "#a8202a", x + sw * 0.3, FL - 54, 6, 6);
    ctx.fillStyle = "#a8202a"; ctx.beginPath(); ctx.moveTo(x - 5 + sw * 0.3, FL - 50); ctx.lineTo(x - 9 + sw, FL - 22); ctx.lineTo(x + 9 + sw, FL - 22); ctx.lineTo(x + 5 + sw * 0.3, FL - 50); ctx.fill();
    ctx.strokeStyle = "#E8C27A"; ctx.lineWidth = 1; for (let k = -7; k <= 7; k += 3.5) { ctx.beginPath(); ctx.moveTo(x + k * 0.6 + sw * 0.5, FL - 44); ctx.lineTo(x + k + sw, FL - 23); ctx.stroke(); }
  }
  if (c.o.sofra) return;
  // yerde iki minder ve bir puf
  E(ctx, "#2f5a4a", 470, 610, 46, 14); E(ctx, "#E8C27A", 470, 607, 30, 6);
  E(ctx, "#a8452f", 1060, 640, 40, 18); E(ctx, "#c9a24a", 1060, 634, 26, 8);
}
SC.sofra = c => {
  const { ctx, t } = c, o = c.o;
  anneRoom({ ...c, o: { ...o, sofra: true } });
  if (o.anne !== false) seated(ctx, 330, 700, 220, { kim: "anne", robe: (o.anne && o.anne.robe) || "#6a2a5a", hat: "yasmak", t, talk: true, seed: 1, dir: 1, cushion: "#a8452f" });
  if (o.baba) seated(ctx, 870, 700, 240, { kim: "baba", robe: o.baba.robe || "#7a1f2b", trim: "#E8C27A", big: true, rank: "padisah", beard: "#a8562e", brow: "#8a4a26", eye: "#5a7488", beardLen: 1.2, t, talk: true, seed: 2.6, dir: -1, cushion: "#2f5a4a" });
  me(ctx, 600, 618, 190, t, { talk: true, seed: 5.1, cushion: "#c9a24a" });
  if (hooks.sini) hooks.sini(ctx, 600, 656, 500, t);
};
// Annenin dairesi: sofra vaktinde sofra kurulur; gündüz annen işlemesini işler, sen karşısında oturursun.
// Eşyalar duvarın dibinde, aynı zemin çizgisinde durur: dolap insan boyundan uzun, sandık diz hizası, konsol bel hizası.
SC.anne = c => {
  if (c.m >= 1110 && c.m < 1260) return SC.sofra({ ...c, o: { ...c.o, baba: c.kv && c.kv.baba ? {} : null } });
  const { ctx, t } = c, o = c.o;
  anneRoom(c);
  // önde: annen işleme kasnağıyla, sen karşısında; aralarında sehpada şerbet
  E(ctx, "#a8452f", 360, 706, 80, 22); E(ctx, "#2f5a4a", 760, 706, 80, 22);
  if (o.anne !== false) seated(ctx, 360, 700, 225, { kim: "anne", robe: (o.anne && o.anne.robe) || "#6a2a5a", hat: "yasmak", t, pose: "read", seed: 1, dir: 1, cushion: "#a8452f" });
  // elinde bir mektup, yanında mühürlü mektuplar ve hesap defteri
  ctx.save(); ctx.translate(384, 628); ctx.rotate(-0.12); R(ctx, "#f4ecd8", -22, -16, 44, 30, "#b8a47a"); ctx.strokeStyle = "rgba(60,40,20,.5)"; ctx.lineWidth = 1.5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-16, -8 + i * 6); ctx.lineTo(14 - (i % 2) * 8, -8 + i * 6); ctx.stroke(); } ctx.restore();
  R(ctx, "#7a1f2b", 228, 690, 46, 12, "#3a0a10"); R(ctx, "#f4ecd8", 234, 676, 34, 14, "#b8a47a"); E(ctx, "#b8322c", 251, 683, 5, 5);
  // sini: ahşap ayak üstünde pirinç tepsi; lokum, şerbet, incir ve nar
  ctx.strokeStyle = "#5a3420"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(540, 716); ctx.lineTo(610, 672); ctx.moveTo(610, 716); ctx.lineTo(540, 672); ctx.stroke();
  E(ctx, "#8a6a2a", 575, 672, 76, 16); E(ctx, "#d8b45a", 575, 668, 72, 14); ctx.strokeStyle = "#a8843a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(575, 668, 56, 10, 0, 0, TAU); ctx.stroke();
  E(ctx, "#f4efe4", 548, 664, 20, 6); for (let i = 0; i < 5; i++) { const lx = 538 + (i % 3) * 9, ly = 658 - Math.floor(i / 3) * 6; R(ctx, i % 2 ? "#e8a8b8" : "#f4efe4", lx, ly, 8, 7, "rgba(160,120,120,.5)"); }
  for (const gx of [590, 610]) { ctx.fillStyle = "rgba(240,248,255,.7)"; ctx.beginPath(); ctx.moveTo(gx - 6, 646); ctx.lineTo(gx - 4, 666); ctx.lineTo(gx + 4, 666); ctx.lineTo(gx + 6, 646); ctx.fill(); R(ctx, "#c8384a", gx - 5, 652, 10, 12); }
  E(ctx, "#a8202a", 572, 658, 8, 8); E(ctx, "#6a3a5a", 628, 664, 6, 6); E(ctx, "#6a3a5a", 636, 666, 6, 6);
  me(ctx, 760, 700, 215, t, { talk: true, seed: 5.1, dir: -1, cushion: "#2f5a4a" });
};
// Mektep: duvarda hat levhası, nişlerde yatık duran yazmalar; hoca postta oturur, sen diz dize karşısındasın,
// aradaki rahlede açık kitap. Hoca ince yapılı, ilmiye kavuğu yüksek ve beyaz.
SC.ders = c => {
  const { ctx, t } = c, o = c.o;
  roomBase(ctx, "#e6d8bc", "#2f5a4a");
  // yazmalar nişte yatık durur (Osmanlı kitaplığı): sırtı değil, ağzı dışa bakar
  niche(ctx, 60, 330, 120, 470, "#5a3420");
  for (let j = 0; j < 3; j++) { R(ctx, "#4a2c18", 64, 220 + j * 92, 262, 8); for (let i = 0; i < 5; i++) { let y = 220 + j * 92; for (let k = 0; k < 3 + ((i + j) % 3); k++) { const hh = 10 + ((i + k) % 2) * 3; y -= hh; R(ctx, ["#7a1f2b", "#2f5a4a", "#3a4a6e", "#8a6a3a", "#5a2a4a"][(i + k + j) % 5], 74 + i * 50, y, 44, hh, "rgba(0,0,0,.3)"); R(ctx, "#efe2c0", 76 + i * 50, y + 2, 40, 1.5); } } }
  // hat levhası: yeşil zemin, altın çerçeve; derse başlarken okunan dua
  R(ctx, "#c9a24a", 430, 120, 300, 130); R(ctx, "#1f4a3a", 440, 130, 280, 110);
  hat(ctx, "rabbi", 580, 185, 240, 72);
  windowArch(ctx, c, 880, 1060, 110, 380);
  ctx.save(); ctx.beginPath(); archPath(ctx, 880, 1060, 110, 110 + 180 * 0.55, 380); ctx.clip(); ctx.strokeStyle = "rgba(90,58,30,.6)"; ctx.lineWidth = 2.5; for (let k = -300; k < 300; k += 20) { ctx.beginPath(); ctx.moveTo(880 + k, 110); ctx.lineTo(1060 + k, 380); ctx.stroke(); } ctx.restore();
  if (o.more) o.more();
  // hocanın postu, rahle, yazı takımı (divit), kum serpme kutusu
  E(ctx, "#efe6d2", 770, 716, 110, 26); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; E(ctx, "#e4d8c0", 770 + Math.cos(a) * 104, 716 + Math.sin(a) * 24, 10, 6); }
  if (o.hoca) seated(ctx, 770, 712, 230, { kim: "hoca", robe: (o.hoca && o.hoca.robe) || "#3b3a4a", inner: "#e8e0cc", trim: "#d8cfa8", rank: "alim", gozluk: 1, beard: "#e4ddd0", beardLen: 1.4, brow: "#cfc6b6", cap: false, t, talk: true, seed: 1, dir: -1, cushion: false });
  me(ctx, 480, 760, 210, t, { pose: "read", dir: 1, seed: 5.1, cushion: "#7a1f2b" });
  rahle(ctx, 625, 760, 150);
  R(ctx, "#6a4026", 880, 740, 60, 12, "#3a2414"); E(ctx, "#2a1a10", 896, 738, 8, 5); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(910, 742); ctx.lineTo(936, 724); ctx.stroke();
  if (c.day < 0.5) { c.lamps.push([625, 560, 220]); poly(ctx, "#c9a24a", [[610, 600], [640, 600], [632, 584], [618, 584]]); E(ctx, "#ffcf6a", 625, 576, 6, 10); }
};
SC.kutuphane = c => {
  const { ctx, t } = c;
  kitaplik(ctx);
  ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(880, 520); ctx.lineTo(950, 60); ctx.moveTo(930, 520); ctx.lineTo(1000, 60); ctx.stroke();
  ctx.lineWidth = 6; for (let i = 1; i < 8; i++) { const k = i / 8; ctx.beginPath(); ctx.moveTo(880 + 70 * k, 520 - 460 * k); ctx.lineTo(930 + 70 * k, 520 - 460 * k); ctx.stroke(); }
  rug(ctx, 0, 520, VW, 280, "#7a2a30");
  if (c.awake && !c.o.quiet) { const v = t * 0.035; person(ctx, ping(v, 120, c.kv && c.kv.hoca ? 760 : 1080), 660, 170, { kim: "abdi", act: "carry", t, dir: pdir(v), amp: pamp(v), robe: "#5a3a22", skin: "#d6a684", hat: "sarik", kitap: ["#7a1f2b", "#2f5a4a", "#8a6a3a"], beard: "#f0ece4", beardLen: 1, gozluk: 1, seed: 2 }); }
  me(ctx, 600, 690, 210, t, { cushion: "#3a4a6e" });
  R(ctx, "#6a4026", 420, 640, 360, 26, "#3a2414"); R(ctx, "#4a2c18", 440, 666, 16, 90); R(ctx, "#4a2c18", 744, 666, 16, 90);
  poly(ctx, "#f3e6c4", [[520, 640], [600, 630], [680, 640], [680, 628], [600, 618], [520, 628]], "#8a6a3a");
  R(ctx, "#efe6d6", 726, 600, 12, 40); E(ctx, `rgba(255,214,130,${flicker(t)})`, 732, 594, 6, 10); c.lamps.push([732, 594, c.day < 0.5 ? 300 : 120]);
};
SC.ruya = c => {
  const { ctx, t } = c;
  const g = ctx.createLinearGradient(0, 0, 0, 600); g.addColorStop(0, "#2a0a14"); g.addColorStop(0.6, "#9a3a24"); g.addColorStop(1, "#e08a44");
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, 600);
  E(ctx, "rgba(255,190,110,.5)", 860, 500, 130, 130); E(ctx, "#f0a860", 860, 500, 90, 90);
  hills(ctx, "#5a2018", 0, 520, VW, 40, 2);
  for (let i = 0; i < 6; i++) { const x = 120 + i * 190; poly(ctx, "#3a1410", [[x - 40, 560], [x + 40, 560], [x, 500]]); flag(ctx, x, 494, 26, t + i); }
  R(ctx, "#4a2a1a", 0, 580, VW, 220);
  R(ctx, "rgba(0,0,0,.15)", 0, 680, VW, 120);
};
SC.masa = c => {
  const { ctx, t } = c;
  R(ctx, "#6a4026", 0, 0, VW, VH);
  for (let y = 0; y < VH; y += 130) { R(ctx, "#5a3620", 0, y, VW, 3); }
  ctx.strokeStyle = "rgba(40,20,10,.18)"; ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, 40 + i * 64); ctx.bezierCurveTo(400, 30 + i * 64, 800, 60 + i * 64, VW, 44 + i * 64); ctx.stroke(); }
  R(ctx, "rgba(0,0,0,.3)", 276, 110, 648, 624); R(ctx, "#efe2c0", 264, 96, 648, 624, "#c8b48a");
  E(ctx, "#c9a24a", 1060, 190, 46, 46); E(ctx, "#1a0e08", 1060, 190, 30, 30); E(ctx, "rgba(255,255,255,.2)", 1052, 182, 8, 6);
  ctx.strokeStyle = "#a8763a"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(990, 330); ctx.lineTo(1150, 370); ctx.moveTo(1000, 360); ctx.lineTo(1140, 410); ctx.stroke();
  R(ctx, "#2f5a4a", 990, 470, 130, 200, "#1a3a2a"); R(ctx, "#c9a24a", 1000, 480, 110, 6);
  E(ctx, "#c9a24a", 130, 620, 64, 64); E(ctx, "#efe6d6", 130, 620, 22, 22); E(ctx, `rgba(255,214,130,${flicker(t)})`, 130, 620, 10, 10);
  c.lamps.push([130, 620, 340]);
};
SC.ulak = c => {
  const { ctx, t, m } = c, u = c.o.ulak;
  if (c.o.bg) c.o.bg(c);
  if (!u) {   // eski, durağan hâl
    flatHorse(ctx, 1180, 740, 400, t, { dir: -1, saddle: true, coat: "#6a3a22", mane: "#2a1a10" });
    person(ctx, 990, 812, 520, { act: "stand", t, dir: -1, robe: "#3a5a6e", hat: "bork", sash: "#c9a24a", armTo: [0.17, -0.57], beard: "#4a3020" });
    return;
  }
  // at: koşarken sallanır; heybe eyerin arkasında
  const hx = u.hx, hy = 740 - (u.gallop ? Math.abs(Math.sin(t * 9)) * 18 : 0), hd = u.hdir || -1;
  ctx.save(); if (u.gallop) { ctx.translate(hx, hy); ctx.rotate(Math.sin(t * 9) * 0.03 * hd); ctx.translate(-hx, -hy); }
  // atlı, atın gövdesinin arkasında: bacakları gövdeyle örtülür, ata binmiş görünür
  if (u.rider) person(ctx, hx + 10 * hd, hy - 215, 340, { act: "stand", t, dir: hd, robe: "#3a5a6e", hat: "bork", sash: "#c9a24a", armTo: [0.3, -0.5] });
  flatHorse(ctx, hx, hy, 400, t, { dir: hd, saddle: true, coat: "#6a3a22", mane: "#2a1a10" });
  const bx = hd < 0 ? hx + 30 : hx - 94;
  R(ctx, "#7a4a24", bx, hy - 236, 64, 58, "#3a2010"); R(ctx, "#8a5a2e", bx, hy - 236, 64, 20, "#3a2010"); E(ctx, "#c9a24a", bx + 32, hy - 214, 6, 6);
  ctx.restore();
  if (u.cx != null) person(ctx, u.cx, 812, 520, { act: u.cact || "stand", t, dir: u.cdir || -1, robe: "#3a5a6e", hat: "bork", sash: "#c9a24a", armTo: u.carm, beard: "#4a3020" });
  // sen
  person(ctx, u.mx, 820, 500, { ...ME, t, dir: 1, armTo: u.marm, act: u.mact || "stand" });
};
export const H = { R, E, poly, archPath, niche, tileBand, rug, seated, person, dk, flicker, smoke, sky, hills, TAU, rnd, wrap, ping, pdir, pamp,
  castle, castleHill, cypress, tree, house, mosque, camel, birdsV, mixc, STONE, STONE_L, ROOF, WOOD, me, hooks };
addScenes(SC, H);
// Başka dosyalardan sade mekân eklemek için (sehirart.js): fy = geniş ekranda görünen yükseklik, indoor = gece karartması
const INDOOR_EXTRA = new Set();
// sahne2.js için: eski çizim (genişletmek üzere) ve ortak parçalar
export const scene = id => SC[id];
export const PARTS = { grassC, snowC, wallCren, sedirSeat, rahle, cityView };
export function addFlat(id, f, fy = 0.5, indoor = false) { SC[id] = f; DEF_FY[id] = fy; if (indoor) INDOOR_EXTRA.add(id); }
// geniş ekranda sahnenin hangi yüksekliği görünsün (0 üst … 1 alt)
const DEF_FY = { bahce: 0.85, talim: 0.7, avlu: 0.5, kale: 0.28, oda: 0.5, okmeydani: 0.6, ahir: 0.75, sofra: 0.9, anne: 0.9, ders: 0.9, kutuphane: 0.85, yatak: 0.9, ruya: 0.6, masa: 0.5, ulak: 0.5, hamam: 0.75, sifahane: 0.8, mutfak: 0.8, baba: 0.7 };
export const hasFlat = id => !!SC[id];
export const flatIds = () => Object.keys(SC);

// Sahneyi çizer; mekânın hayatı, konuşma balonları ve gece kandilleri dahil.
// Şehzade sahnenin içinde yürür (bahçeyi keşfet, koşu, ok toplama): sahnenin kendi yolunda, öteki insanlarla aynı boyda
export const MEWALK = { on: false, q: 0, look: null };
const WALKPATH = { bahce: [190, 1010, 478, 120], talim: [170, 1030, 712, 168], okmeydani: [160, 1040, 720, 160], avlu: [230, 970, 716, 160], sehir_carsi: [60, 1140, 760, 170], sehir_cami: [80, 1120, 760, 170], sehir_han: [60, 1100, 690, 150] };
function meWalking(ctx, id, t, mw, kv) {
  const P = id === "bahce" && kv && kv.baba ? [190, 1010, 462, 112] : WALKPATH[id]; if (!P) return false;   // baban gölgelikteyken şehzade arkasındaki yoldan geçer
  const lk = mw.look || (hooks.playerLook && hooks.playerLook()) || { robe: "#2f6b55", trim: "#E8C27A" };
  const q = Math.max(0, Math.min(1, mw.q)), x = P[0] + (P[1] - P[0]) * q, s = P[3];
  person(ctx, x, P[2], s, { ...ME, act: "walk", t: mw.run ? t * 1.75 : t, run: mw.run, dir: mw.dir || 1, plume: lk.plume });
  return true;
}
export function drawFlat(ctx, w, h, m, id, o = {}) {
  const f = SC[id]; if (!f) return null;
  const M = frame(w, h, { fy: DEF_FY[id] ?? 0.5, ...o }), t = o.t ?? performance.now() / 1000, day = daylight(m);
  const kv = hooks.kimVar ? hooks.kimVar(id, m) : null;   // burada kim var (kimvar.js): menü ve metinle aynı kural
  const c = { ctx, m, t, day, awake: kv && kv.acik != null ? kv.acik : m >= 390 && m < 1170, kv, o, talk: [], lamps: [] };
  const indoor = ["oda", "sofra", "anne", "ders", "kutuphane", "ahir", "yatak", "masa", "hamam", "sifahane", "mutfak", "baba"].includes(id) || INDOOR_EXTRA.has(id);
  if (hooks.flatSeason && !SEAS.lock) hooks.flatSeason();
  ctx.save(); ctx.translate(M.ox, M.oy); ctx.scale(M.s, M.s);
  // yürüyen şehzade kendi sırasında çizilir: önündekiler onu örter (sahneler c.ben() ile sırasını verir), sırası gelmezse en öne
  const mw = o.meWalk || (MEWALK.on ? MEWALK : null); c.ben = () => { if (mw && !c.gecti) { c.gecti = true; MEWALK.drawn = meWalking(ctx, id, t, mw, kv); } };
  CAMLAR.q = day < 0.5 && id !== "ruya" && id !== "masa" ? [] : null; try { f(c); if (kv && hooks.kisiCiz) hooks.kisiCiz(c, id); } catch (e) { CAMLAR.q = null; throw e; }
  c.ben();
  if (!indoor && id !== "ruya" && id !== "ulak" && hooks.flatWeather) hooks.flatWeather(ctx, c, id);
  if (id !== "ruya" && id !== "masa") { if (day < 0.78) (GECE_KANDIL[id] || []).forEach(([x, y, r, kor], i) => { if (kor && c.m >= 300 && c.m < 1260) return;   // ocak yanıyorsa kendi ışığı yeter
      if (!kor) kandil(ctx, x, y); else E(ctx, `rgba(255,120,40,${0.5 + 0.2 * flicker(t, i)})`, x, y, 60, 9); c.lamps.push([x, y, r]); });
    gece(ctx, day, indoor); isikSer(ctx, c.lamps, day); geceCani(ctx, c, id, indoor, { oda: [410, 790, 110, 260, 540], yatak: [410, 790, 110, 260, 540], avlu: [278, 922, 106, 262, 800], okmeydani: [348, 1200, -400, -300, 800] }[id]); }
  CAMLAR.q = null;
  SON.id = id; SON.M = M;
  c.lamps.forEach(([x, y, r], i) => lampOn(ctx, x, y, r, t + i, 0.9));
  ctx.restore();
  if (!o.noTalk && !SAHNE.bos && !SAHNE.sus) { const fs = Math.max(11, Math.min(15, Math.min(w, h) * 0.04)); c.talk.forEach(([pairs, a, b, seed]) => chat(ctx, t, pairs, M.P(...a), M.P(...b), fs, seed)); }
  return M;
}
