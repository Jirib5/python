// Sahnelerin ortak parçaları, dönemin Kütahya'sına göre: yuvarlak burçlu kale, cumbalı evler, kurşun kubbeli cami,
// İznik çinisi kuşak, Uşak halısı, yapraklı ağaçlar. flat.js bunları bütün mekânlarda kullanır.
// Çini ve halı bir kez çizilip saklanır (her karede yeniden çizilmez).
import { SEAS, mixc } from "./flat.js";

const TAU = Math.PI * 2;
// Gece yanan pencereler: evler çizilirken yerleri (ekran pikseli) buraya yazılır, karanlık indikten sonra flat.js yakar. Öne gelen ev arkasındakini örter.
export const CAMLAR = { q: null };
const camOrt = (c, x, y, w, h) => { const q = CAMLAR.q; if (!q || !q.length) return; const T = c.getTransform(), a = T.a * x + T.e, b = T.a * (x + w) + T.e, u = T.d * y + T.f, v = T.d * (y + h) + T.f, x0 = Math.min(a, b), x1 = Math.max(a, b); CAMLAR.q = q.filter(p => p[0] + p[2] < x0 || p[0] > x1 || p[1] + p[3] < u || p[1] > v); };
const camYak = (c, x, y, w, h, k) => { const T = c.getTransform(); CAMLAR.q.push([Math.min(T.a * x + T.e, T.a * (x + w) + T.e), T.d * y + T.f, Math.abs(T.a) * w, T.d * h, k]); };
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const E = (c, col, x, y, rx, ry, a = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), a, 0, TAU); c.fill(); };
const R = (c, col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const P = (c, col, pts, line, lw = 1) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.closePath(); c.fill(); if (line) { c.strokeStyle = line; c.lineWidth = lw; c.stroke(); } };
const dk = (c, k) => mixc(c, "#000000", 1 - k), lt = (c, k) => mixc(c, "#ffffff", k);
const arch = (c, x0, x1, top, bot) => { const m = (x0 + x1) / 2, sp = top + (x1 - x0) * 0.62; c.beginPath(); c.moveTo(x0, bot); c.lineTo(x0, sp); c.quadraticCurveTo(x0, top + (sp - top) * 0.25, m, top); c.quadraticCurveTo(x1, top + (sp - top) * 0.25, x1, sp); c.lineTo(x1, bot); c.closePath(); };
const KEEP = new Map();
function cached(key, w, h, draw) {
  let cv = KEEP.get(key);
  if (!cv) { cv = document.createElement("canvas"); cv.width = Math.max(1, Math.ceil(w * 2)); cv.height = Math.max(1, Math.ceil(h * 2)); const g = cv.getContext("2d"); g.scale(2, 2); draw(g); if (KEEP.size > 60) KEEP.clear(); KEEP.set(key, cv); }
  return cv;
}

// ---------- İznik çinisi: beyaz sır, kobalt ve firuze; dönüşümlü lale ve karanfil, kırmızı yalnız çiçekte
function tulipT(g, x, y, s, col) {
  g.strokeStyle = "#1f7a6a"; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(x, y + s * 0.42); g.quadraticCurveTo(x + s * 0.05, y + s * 0.1, x, y - s * 0.05); g.stroke();
  for (const k of [-1, 1]) { g.fillStyle = "#1f7a6a"; g.beginPath(); g.moveTo(x, y + s * 0.4); g.quadraticCurveTo(x + k * s * 0.3, y + s * 0.2, x + k * s * 0.24, y - s * 0.08); g.quadraticCurveTo(x + k * s * 0.1, y + s * 0.16, x, y + s * 0.4); g.fill(); }
  g.fillStyle = col; g.beginPath(); g.moveTo(x, y - s * 0.44); g.quadraticCurveTo(x + s * 0.2, y - s * 0.2, x + s * 0.1, y); g.quadraticCurveTo(x, y + s * 0.08, x - s * 0.1, y); g.quadraticCurveTo(x - s * 0.2, y - s * 0.2, x, y - s * 0.44); g.fill();
  g.strokeStyle = "#1a3f7a"; g.lineWidth = s * 0.02; g.stroke();
}
function carnT(g, x, y, s) {
  g.strokeStyle = "#1f7a6a"; g.lineWidth = s * 0.045; g.beginPath(); g.moveTo(x, y + s * 0.42); g.lineTo(x, y); g.stroke();
  for (const k of [-1, 1]) E(g, "#1f7a6a", x + k * s * 0.13, y + s * 0.22, s * 0.13, s * 0.035, k * -0.7);
  g.fillStyle = "#1f5fa8"; g.beginPath(); g.moveTo(x, y + s * 0.06); for (let i = 0; i <= 6; i++) { const a = Math.PI * (1.12 + i / 6 * 0.76); g.lineTo(x + Math.cos(a) * s * 0.3, y + Math.sin(a) * s * 0.4); if (i < 6) { const b = a + Math.PI * 0.063; g.lineTo(x + Math.cos(b) * s * 0.23, y + Math.sin(b) * s * 0.31); } } g.closePath(); g.fill();
  E(g, "#c8322a", x, y - s * 0.06, s * 0.09, s * 0.09);
}
export function tileBand(ctx, y, h, x0 = 0, x1 = 1200) {
  const n = Math.max(1, Math.round((x1 - x0) / h)), w = (x1 - x0) / n, b = Math.max(2, h * 0.09);
  const cv = cached("tb" + Math.round(h) + "x" + Math.round(w), w * 2, h, g => {
    R(g, "#f4f1e8", 0, 0, w * 2, h);
    for (let i = 0; i < 2; i++) {
      const cx = w * (i + 0.5), cy = h / 2, s = h - b * 2;
      g.strokeStyle = "#1f5fa8"; g.lineWidth = Math.max(1, h * 0.025);
      g.beginPath(); g.moveTo(cx - w * 0.5, cy); g.quadraticCurveTo(cx - w * 0.42, b, cx, b + 1); g.quadraticCurveTo(cx + w * 0.42, b, cx + w * 0.5, cy); g.quadraticCurveTo(cx + w * 0.42, h - b, cx, h - b - 1); g.quadraticCurveTo(cx - w * 0.42, h - b, cx - w * 0.5, cy); g.stroke();
      i ? carnT(g, cx, cy, s * 0.92) : tulipT(g, cx, cy, s * 0.92, "#c8322a");
    }
    for (const x of [0, w, w * 2]) { E(g, "#2a9a9a", x, b * 2.1, h * 0.06, h * 0.06); E(g, "#2a9a9a", x, h - b * 2.1, h * 0.06, h * 0.06); }
    for (const yy of [0, h - b]) { R(g, "#1a4a8a", 0, yy, w * 2, b); for (let k = 0; k < 12; k++) E(g, "#e9f0f2", (k + 0.5) * w / 6, yy + b / 2, b * 0.2, b * 0.2); }
  });
  for (let i = 0; i < n; i += 2) { const last = i + 1 >= n; ctx.drawImage(cv, 0, 0, cv.width / (last ? 2 : 1), cv.height, x0 + i * w, y, last ? w : w * 2, h); }
}
// ---------- Uşak halısı: ortada şemse, köşelerde yarım göbek, üç sıra bordür, iki uçta saçak
export function rug(ctx, x, y, w, h, base = "#8a2430") {
  if (w < 40 || h < 24) { R(ctx, base, x, y, w, h); return; }
  const cv = cached(`rug${Math.round(w)}x${Math.round(h)}${base}`, w, h, g => {
    const navy = "#22355e", gold = "#d9b25a", cream = "#eadfc2", b = Math.min(w, h) * 0.17;
    R(g, dk(base, 0.8), 0, 0, w, h); R(g, navy, b * 0.18, b * 0.18, w - b * 0.36, h - b * 0.36);
    const mot = (px, py, i, r) => { E(g, i % 2 ? gold : "#b8434a", px, py, r, r); E(g, cream, px, py, r * 0.42, r * 0.42); };
    const nx = Math.max(4, Math.round((w - b) / (b * 0.62))), ny = Math.max(2, Math.round((h - b) / (b * 0.62)));
    for (let i = 0; i <= nx; i++) for (const py of [b * 0.55, h - b * 0.55]) mot(b * 0.55 + i * (w - b * 1.1) / nx, py, i, b * 0.15);
    for (let i = 1; i < ny; i++) for (const px of [b * 0.55, w - b * 0.55]) mot(px, b * 0.55 + i * (h - b * 1.1) / ny, i, b * 0.15);
    R(g, gold, b * 0.88, b * 0.88, w - b * 1.76, h - b * 1.76); R(g, base, b, b, w - b * 2, h - b * 2);
    g.save(); g.beginPath(); g.rect(b, b, w - b * 2, h - b * 2); g.clip();
    for (let i = 0; i < 46; i++) { const px = b + rnd(i) * (w - b * 2), py = b + rnd(i + 60) * (h - b * 2), r = b * 0.1; E(g, i % 3 ? lt(base, 0.18) : "#4f7a5a", px, py, r * 1.6, r * 0.6, rnd(i + 9) * 3); E(g, gold, px, py, r * 0.4, r * 0.4); }
    const med = (cx, cy, rx, ry) => { for (const [k, c] of [[1, gold], [0.94, navy], [0.66, "#a8343c"], [0.42, gold], [0.36, cream]]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = k * (1 + 0.09 * Math.cos(a * 8)); g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q); } g.fill(); }
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; E(g, cream, cx + Math.cos(a) * rx * 0.8, cy + Math.sin(a) * ry * 0.8, rx * 0.04, ry * 0.06); } };
    const rx = Math.min(w * 0.17, h * 0.75), ry = h * 0.27;
    med(w / 2, h / 2, rx, ry); for (const cx of [b, w - b]) for (const cy of [b, h - b]) med(cx, cy, rx * 0.6, ry * 0.62);
    if (w > h * 3.4) for (const cx of [w * 0.27, w * 0.73]) med(cx, h / 2, rx * 0.5, ry * 0.7);
    g.restore();
  });
  ctx.drawImage(cv, x, y, w, h);
}
// ---------- ağaçlar
export function cypress(ctx, x, y, h, t = 0) {
  const sw = Math.sin(t * 0.9 + x) * h * 0.02, snow = SEAS.snowy;
  R(ctx, "#5a3a22", x - h * 0.022, y - h * 0.1, h * 0.044, h * 0.1);
  const leaf = (k, col, off = 0) => { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + off - h * 0.1 * k, y - h * 0.09); ctx.bezierCurveTo(x + off - h * 0.17 * k, y - h * 0.4, x + off - h * 0.07 * k, y - h * 0.8, x + sw, y - h * (0.93 + 0.07 * k)); ctx.bezierCurveTo(x + off + h * 0.07 * k, y - h * 0.8, x + off + h * 0.17 * k, y - h * 0.4, x + off + h * 0.1 * k, y - h * 0.09); ctx.closePath(); ctx.fill(); };
  leaf(1, "#1f4428"); leaf(0.78, "#2f5f36", -h * 0.018); leaf(0.42, "#447a44", -h * 0.035);
  if (h > 60) { ctx.strokeStyle = "rgba(16,38,20,.5)"; ctx.lineWidth = Math.max(1, h * 0.007); for (let i = 0; i < 7; i++) { const u = 0.2 + i * 0.1, r = h * 0.09 * (1.15 - u); ctx.beginPath(); ctx.moveTo(x - r, y - h * u); ctx.quadraticCurveTo(x - r * 0.2, y - h * (u + 0.05), x + r, y - h * (u - 0.01)); ctx.stroke(); } }
  if (snow) for (let i = 0; i < 4; i++) E(ctx, "#f2f5f7", x - h * 0.02 + (i % 2) * h * 0.03 + sw * i / 4, y - h * (0.3 + i * 0.17), h * (0.06 - i * 0.01), h * 0.014);
}
export function tree(ctx, x, y, r, t = 0, fruit) {
  const sw = Math.sin(t * 0.8 + x) * r * 0.04, bark = "#64432a";
  ctx.strokeStyle = bark; ctx.lineCap = "round";
  ctx.fillStyle = bark; ctx.beginPath(); ctx.moveTo(x - r * 0.17, y); ctx.quadraticCurveTo(x - r * 0.07, y - r * 0.4, x - r * 0.08, y - r * 0.95); ctx.lineTo(x + r * 0.08, y - r * 0.95); ctx.quadraticCurveTo(x + r * 0.07, y - r * 0.4, x + r * 0.18, y); ctx.fill();
  if (SEAS.bare) {
    for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.36, L = r * (0.8 + 0.3 * rnd(i + x)), bx = x + Math.cos(a) * L + sw, by = y - r * 0.8 + Math.sin(a) * L;
      ctx.lineWidth = Math.max(1.4, r * 0.06); ctx.beginPath(); ctx.moveTo(x, y - r * 0.8); ctx.quadraticCurveTo(x + (bx - x) * 0.3, by + r * 0.3, bx, by); ctx.stroke();
      ctx.lineWidth = Math.max(1, r * 0.028); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo((x + bx) / 2, (y - r * 0.8 + by) / 2); ctx.lineTo(bx + k * r * 0.22, by + r * 0.12); ctx.stroke(); }
      if (SEAS.snowy) E(ctx, "#f4f6f8", bx, by, r * 0.11, r * 0.05); }
    return;
  }
  ctx.lineWidth = Math.max(1.5, r * 0.08); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y - r * 0.8); ctx.lineTo(x + k * r * 0.4 + sw, y - r * 1.2); ctx.stroke(); }
  const f = SEAS.fall, tone = (c, g) => f ? mixc(c, g, f) : c;
  const A = tone("#335c28", "#8a4a20"), B = tone("#4a7a34", "#c06a28"), C = tone("#6a9a48", "#e0a83a");
  const blob = [[0, -1.35, 0.78], [-0.62, -1.15, 0.5], [0.64, -1.12, 0.5], [-0.38, -1.7, 0.48], [0.4, -1.68, 0.46]];
  for (const [a, b, k] of blob) E(ctx, A, x + a * r + sw, y + b * r + r * 0.07, r * k, r * k * 0.82);
  for (const [a, b, k] of blob) E(ctx, B, x + a * r + sw - r * 0.04, y + b * r - r * 0.02, r * k * 0.88, r * k * 0.7);
  if (r > 14) for (let i = 0; i < 15; i++) { const [a, b, k] = blob[i % 5], q = i * 2.4; E(ctx, C, x + a * r + sw - r * 0.12 + Math.cos(q) * r * k * 0.45, y + b * r - r * 0.13 + Math.sin(q) * r * k * 0.34, r * 0.12, r * 0.06, -0.5); }
  if (SEAS.bloom) { for (let i = 0; i < 22; i++) E(ctx, i % 3 ? "#f6d4dc" : "#ffffff", x + sw + (rnd(i + 3 + x) - 0.5) * r * 1.9, y - r * 1.35 + (rnd(i + 17 + x) - 0.5) * r * 1.2, r * 0.07, r * 0.07); return; }
  if (fruit) for (let i = 0; i < 9; i++) { const px = x + sw + (rnd(i + x) - 0.5) * r * 1.7, py = y - r * 1.3 + (rnd(i + 9 + x) - 0.5) * r; E(ctx, fruit, px, py, r * 0.075, r * 0.075); E(ctx, "rgba(255,255,255,.45)", px - r * 0.02, py - r * 0.025, r * 0.022, r * 0.022); }
}
// ---------- Kütahya Kalesi: sık dizilmiş yuvarlak burçlar, moloz taş arasında tuğla hatıllar, mazgallar; sivri külah yok
export function castle(ctx, x, y, s, t = 0, flagOn = true, flag, cami = true) {
  const W = "#cbb488", L = "#7d6846", hat = "#a8654a";
  const cren = (a, b, yy, z) => { for (let q = a; q < b - z * 0.5; q += z * 1.7) { R(ctx, W, q, yy - z, z, z + 1); if (SEAS.snowy) R(ctx, "#f2f5f7", q, yy - z, z, z * 0.3); } };
  // iç kale: arkada daha yüksek sur, küçük mescit
  const iy = y - s * 0.3;
  R(ctx, dk(W, 0.86), x - s * 0.24, iy - s * 0.16, s * 0.5, s * 0.2); cren(x - s * 0.24, x + s * 0.26, iy - s * 0.16, s * 0.026);
  if (s > 60 && cami) { E(ctx, "#8f98a2", x + s * 0.13, iy - s * 0.17, s * 0.06, s * 0.055); R(ctx, "#ece2cc", x + s * 0.205, iy - s * 0.34, s * 0.018, s * 0.2); P(ctx, "#8f98a2", [[x + s * 0.198, iy - s * 0.34], [x + s * 0.23, iy - s * 0.34], [x + s * 0.214, iy - s * 0.4]]); }
  // sur duvarı
  const wt = y - s * 0.27;
  R(ctx, dk(W, 0.94), x - s * 0.5, wt, s, y - wt); cren(x - s * 0.5, x + s * 0.5, wt, s * 0.028);
  ctx.fillStyle = hat; for (const k of [0.32, 0.62]) ctx.fillRect(x - s * 0.5, wt + (y - wt) * k, s, Math.max(1, s * 0.008));
  // burçlar
  const N = 7;
  for (let i = 0; i < N; i++) {
    const bx = x - s * 0.5 + i * s / (N - 1), bw = s * (i === 0 || i === N - 1 ? 0.115 : 0.1), bh = s * (0.36 + [0.1, 0, 0.05, 0.13, 0.04, 0, 0.09][i]), top = y - bh;
    const g = ctx.createLinearGradient(bx - bw / 2, 0, bx + bw / 2, 0); g.addColorStop(0, lt(W, 0.12)); g.addColorStop(0.45, W); g.addColorStop(1, dk(W, 0.62));
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx - bw * 0.5, top); ctx.lineTo(bx + bw * 0.5, top); ctx.lineTo(bx + bw * 0.58, y + s * 0.01); ctx.quadraticCurveTo(bx, y + s * 0.035, bx - bw * 0.58, y + s * 0.01); ctx.closePath(); ctx.fill();
    if (s > 50) { ctx.strokeStyle = L; ctx.lineWidth = Math.max(0.7, s * 0.004); ctx.stroke(); }
    ctx.strokeStyle = hat; ctx.lineWidth = Math.max(1, s * 0.01); for (const k of [0.28, 0.55, 0.8]) { ctx.beginPath(); ctx.moveTo(bx - bw * 0.52, top + bh * k); ctx.quadraticCurveTo(bx, top + bh * k + bw * 0.13, bx + bw * 0.52, top + bh * k); ctx.stroke(); }
    if (s > 110) { ctx.fillStyle = "rgba(80,62,36,.28)"; for (let q = 0; q < 12; q++) ctx.fillRect(bx - bw * 0.42 + rnd(q + i * 9) * bw * 0.78, top + bh * (0.08 + rnd(q + i * 5 + 40) * 0.86), bw * 0.13, Math.max(1, s * 0.007)); }
    { const cw = Math.max(s * 0.012, s > 90 ? 2.8 : 0), ch = Math.max(s * 0.04, s > 90 ? 7 : 0); R(ctx, "#2e2116", bx - cw / 2, top + bh * 0.15, cw, ch); if (CAMLAR.q && rnd(i * 7 + 3) > 0.4) camYak(ctx, bx - cw * 0.55, top + bh * 0.15, cw * 1.1, ch, i); }
    cren(bx - bw * 0.54, bx + bw * 0.56, top, s * 0.024);
  }
  // kapı
  const gx = x - s * 0.083; R(ctx, lt(W, 0.1), gx - s * 0.055, y - s * 0.21, s * 0.11, s * 0.21); ctx.fillStyle = "#3a2414"; arch(ctx, gx - s * 0.032, gx + s * 0.032, y - s * 0.16, y); ctx.fill();
  if (flagOn && flag) flag(ctx, x, y - s * 0.49 - s * 0.05, s * 0.16, t);
}
// ---------- Osmanlı evi: taş zemin kat, ahşap iskeletli çıkmalı üst kat, kafesli pencereler, geniş saçak. Her ev başka.
const SIVA = ["#f3ead6", "#ead2a8", "#e6c4a0", "#dfe0cc", "#efdcc0", "#d9b890", "#cfd6d2"];
export function house(ctx, x, y, w, h, roof = "#a8452f", lit = false) {
  const id = Math.round(x * 7 + y * 3 + w), v = Math.floor(rnd(id) * 4), wall = SIVA[Math.floor(rnd(id + 5) * SIVA.length)], wd = ["#5a3a22", "#6a4426", "#4a3020"][Math.floor(rnd(id + 7) * 3)];
  const big = w > 34, top = y - h, mid = y - h * 0.44, jet = w * (v === 3 ? 0.02 : 0.07), x0 = x - jet, W2 = w + jet * 2;
  camOrt(ctx, x0 - w * 0.08, top - w * 0.3, W2 + w * 0.16, h + w * 0.3);
  R(ctx, "#b5a485", x, mid, w, h * 0.44);
  if (big) { ctx.fillStyle = "rgba(80,64,44,.25)"; for (let i = 0; i < 9; i++) ctx.fillRect(x + rnd(id + i) * w * 0.86, mid + rnd(id + i + 30) * h * 0.4, w * 0.12, 1.4); }
  const dx = x + w * (v % 2 ? 0.14 : 0.62); ctx.fillStyle = wd; arch(ctx, dx, dx + w * 0.2, y - h * 0.33, y); ctx.fill(); if (big) { ctx.strokeStyle = dk(wd, 0.6); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(dx + w * 0.1, y - h * 0.3); ctx.lineTo(dx + w * 0.1, y); ctx.stroke(); }
  R(ctx, "#3a2c20", x + w * (v % 2 ? 0.6 : 0.18), y - h * 0.31, w * 0.12, h * 0.1);
  // üst kat
  R(ctx, wall, x0, top, W2, mid - top); ctx.fillStyle = "rgba(0,0,0,.09)"; ctx.fillRect(x0 + W2 * 0.82, top, W2 * 0.18, mid - top);
  R(ctx, wd, x0, mid - Math.max(1.4, h * 0.03), W2, Math.max(1.4, h * 0.03));
  if (big) { ctx.strokeStyle = wd; ctx.lineWidth = Math.max(1, w * 0.016); ctx.beginPath(); for (const k of [0, 1]) { const px = k ? x0 + W2 : x0; ctx.moveTo(px, top); ctx.lineTo(px, mid); ctx.moveTo(px, mid); ctx.lineTo(k ? x + w : x, mid + h * 0.1); } if (v === 1) { ctx.moveTo(x0, mid); ctx.lineTo(x0 + W2 * 0.2, top); ctx.moveTo(x0 + W2, mid); ctx.lineTo(x0 + W2 * 0.8, top); } ctx.stroke(); }
  const n = v === 2 ? 4 : 3, ph = (mid - top) * (v === 0 ? 0.6 : 0.52), py = top + (mid - top) * 0.24, pw = W2 * (v === 2 ? 0.13 : 0.16);
  for (let i = 0; i < n; i++) {
    const px = x0 + W2 * ((i + 0.5) / n) - pw / 2, on = lit && rnd(id + i * 3) > 0.35;
    if (CAMLAR.q && rnd(id + i * 5 + 2) > (id % 3 ? 0.72 : 0.42)) camYak(ctx, px, py, pw, ph, id + i);
    if (big) R(ctx, wd, px - 1.4, py - 1.4, pw + 2.8, ph + 2.8);
    ctx.fillStyle = on ? "#ffcf6a" : "#4a4038"; if (v === 0) { arch(ctx, px, px + pw, py, py + ph); ctx.fill(); } else ctx.fillRect(px, py, pw, ph);
    if (big) { ctx.strokeStyle = on ? "rgba(120,70,20,.7)" : "rgba(214,184,132,.6)"; ctx.lineWidth = 0.8; ctx.beginPath(); for (let q = 1; q < 4; q++) { ctx.moveTo(px, py + ph * q / 4); ctx.lineTo(px + pw, py + ph * q / 4); } ctx.moveTo(px + pw / 2, py); ctx.lineTo(px + pw / 2, py + ph); ctx.stroke(); if (v === 3) { R(ctx, "#5a7a58", px - pw * 0.42, py, pw * 0.36, ph); R(ctx, "#5a7a58", px + pw * 1.06, py, pw * 0.36, ph); } }
  }
  // çatı: geniş saçak, kiremit sıraları, baca
  const ov = w * 0.13, rh = w * (0.25 + rnd(id + 11) * 0.09), rx0 = x0 - ov, rx1 = x0 + W2 + ov;
  R(ctx, "#c9b390", x0 + W2 * (v % 2 ? 0.24 : 0.68), top - rh * 1.15, w * 0.08, rh * 0.7); R(ctx, "#8a4a34", x0 + W2 * (v % 2 ? 0.24 : 0.68) - 1, top - rh * 1.2, w * 0.08 + 2, Math.max(1.5, rh * 0.1));
  P(ctx, dk(roof, 0.55), [[rx0, top], [rx1, top], [rx1, top + h * 0.035], [rx0, top + h * 0.035]]);
  const ridge0 = x0 + W2 * 0.2, ridge1 = x0 + W2 * 0.8; P(ctx, roof, [[rx0, top], [rx1, top], [ridge1, top - rh], [ridge0, top - rh]]);
  P(ctx, "rgba(0,0,0,.14)", [[ridge1, top - rh], [rx1, top], [x0 + W2 * 0.86, top]]);
  if (big) { ctx.strokeStyle = dk(roof, 0.72); ctx.lineWidth = 0.9; ctx.beginPath(); const m = Math.max(6, Math.round(w / 7)); for (let i = 1; i < m; i++) { ctx.moveTo(rx0 + (rx1 - rx0) * i / m, top); ctx.lineTo(ridge0 + (ridge1 - ridge0) * i / m, top - rh); } for (const k of [0.36, 0.7]) { ctx.moveTo(rx0 + (ridge0 - rx0) * k, top - rh * k); ctx.lineTo(rx1 + (ridge1 - rx1) * k, top - rh * k); } ctx.stroke(); }
  if (SEAS.snowy) P(ctx, "#f2f5f7", [[rx0 + ov * 0.8, top - rh * 0.25], [rx1 - ov * 0.8, top - rh * 0.25], [ridge1, top - rh], [ridge0, top - rh]]);
}
// ---------- Cami: kesme taş gövde, kasnaklı kurşun kubbe, yanlarda küçük kubbeler, son cemaat yeri, şerefeli minare
export function mosque(ctx, x, y, s, t) {
  const st = "#e9dcc0", ln = "#a89268", lead = "#8b95a1", big = s > 55;
  const dome = (cx, cy, r, h2) => { const g = ctx.createLinearGradient(cx - r, 0, cx + r, 0); g.addColorStop(0, lt(lead, 0.3)); g.addColorStop(0.5, lead); g.addColorStop(1, dk(lead, 0.68)); ctx.fillStyle = SEAS.snowy ? "#e9eef2" : g; ctx.beginPath(); ctx.ellipse(cx, cy, r, h2, 0, Math.PI, 0); ctx.fill();
    if (r > 16) { ctx.strokeStyle = "rgba(50,60,72,.35)"; ctx.lineWidth = 1; for (const k of [-0.6, -0.2, 0.2, 0.6]) { ctx.beginPath(); ctx.moveTo(cx + r * k, cy); ctx.quadraticCurveTo(cx + r * k * 0.8, cy - h2 * 0.8, cx, cy - h2); ctx.stroke(); } } };
  const alem = (cx, cy, k) => { ctx.strokeStyle = "#d2a93e"; ctx.lineWidth = Math.max(1, k * 0.12); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - k); ctx.stroke(); E(ctx, "#d2a93e", cx, cy - k * 0.4, k * 0.13, k * 0.15); ctx.beginPath(); ctx.arc(cx, cy - k * 1.12, k * 0.2, -0.9, Math.PI + 0.9); ctx.stroke(); };
  camOrt(ctx, x - s * 0.44, y - s * 0.62, s * 0.88, s * 0.62);
  // minare
  const mx = x + s * 0.5, mw = s * 0.075, mh = s * 1.42;
  const gm = ctx.createLinearGradient(mx - mw / 2, 0, mx + mw / 2, 0); gm.addColorStop(0, lt(st, 0.3)); gm.addColorStop(1, dk(st, 0.74));
  ctx.fillStyle = gm; ctx.fillRect(mx - mw * 0.75, y - s * 0.34, mw * 1.5, s * 0.34); ctx.fillRect(mx - mw / 2, y - mh * 0.78, mw, mh * 0.78);
  P(ctx, dk(st, 0.88), [[mx - mw * 0.5, y - mh * 0.55], [mx + mw * 0.5, y - mh * 0.55], [mx + mw, y - mh * 0.6], [mx - mw, y - mh * 0.6]]); R(ctx, st, mx - mw * 1.05, y - mh * 0.64, mw * 2.1, mh * 0.04);
  P(ctx, SEAS.snowy ? "#e9eef2" : lead, [[mx - mw * 0.68, y - mh * 0.78], [mx + mw * 0.68, y - mh * 0.78], [mx, y - mh * 0.95]]); alem(mx, y - mh * 0.95, s * 0.06);
  // yan kubbeler ve ana kubbe
  dome(x - s * 0.3, y - s * 0.35, s * 0.1, s * 0.09); dome(x + s * 0.3, y - s * 0.35, s * 0.1, s * 0.09);
  R(ctx, st, x - s * 0.27, y - s * 0.45, s * 0.54, s * 0.12); dome(x, y - s * 0.45, s * 0.27, s * 0.25); alem(x, y - s * 0.7, s * 0.1);
  for (let i = 0; i < 7; i++) { ctx.fillStyle = "#4a4a50"; const px = x - s * 0.24 + i * s * 0.074; arch(ctx, px, px + s * 0.034, y - s * 0.43, y - s * 0.36); ctx.fill(); }
  R(ctx, st, x - s * 0.42, y - s * 0.35, s * 0.84, s * 0.35); R(ctx, dk(st, 0.85), x - s * 0.44, y - s * 0.355, s * 0.88, Math.max(1.5, s * 0.016));
  if (CAMLAR.q) { for (const k of [-0.24, 0, 0.24]) camYak(ctx, x + k * s - s * 0.018, y - s * 0.31, s * 0.036, s * 0.055, x + k * 9); for (const i of [1, 3, 5]) camYak(ctx, x - s * 0.24 + i * s * 0.074, y - s * 0.42, s * 0.034, s * 0.055, x + i); camYak(ctx, mx - mw * 0.8, y - mh * 0.655, mw * 1.6, mh * 0.016, x + 4); }
  // son cemaat yeri
  for (let i = 0; i < 5; i++) { const a = x - s * 0.36 + i * s * 0.144; if (big) dome(a + s * 0.072, y - s * 0.205, s * 0.06, s * 0.045); ctx.fillStyle = "#5a4a3a"; arch(ctx, a + s * 0.014, a + s * 0.13, y - s * 0.18, y); ctx.fill(); if (big) { ctx.strokeStyle = "#a8554a"; ctx.lineWidth = Math.max(1, s * 0.01); ctx.setLineDash([s * 0.02, s * 0.02]); ctx.stroke(); ctx.setLineDash([]); } }
  if (big) { for (const k of [-0.24, 0, 0.24]) { ctx.fillStyle = "#3f5a72"; arch(ctx, x + k * s - s * 0.022, x + k * s + s * 0.022, y - s * 0.32, y - s * 0.255); ctx.fill(); } ctx.fillStyle = "#6a4426"; arch(ctx, x - s * 0.03, x + s * 0.03, y - s * 0.12, y); ctx.fill(); ctx.strokeStyle = ln; ctx.lineWidth = 1; ctx.strokeRect(x - s * 0.42, y - s * 0.35, s * 0.84, s * 0.35); }
}
