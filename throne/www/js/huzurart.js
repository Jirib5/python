// Sade saltanatın çizimleri (1.29): taht odası (padişahın gözünden), simgeler, İstanbul silueti, sefer sahneleri.
import { asker } from "./asker.js";
import { galley, banner } from "./worldmap.js";
import { person } from "./life.js";

const TAU = Math.PI * 2;
export const rs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const k01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const lin = (c, y0, y1, ...st) => { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach(([o, r]) => g.addColorStop(o, r)); return g; };
const isik = (c, x, y, r, renk, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const P = (c, renk, ...n) => { c.fillStyle = renk; c.beginPath(); n.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const O = (c, renk, x, y, a, b = a) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };

// ============================================================ taht odası
let oda = null, odaK = "";
export const kapiYeri = (w, h) => { const H = Math.min(h, w * 1.05), fy = w < h ? h * 0.5 : h * 0.66, dh = H * 0.5, dw = dh * 0.62; return { x: w / 2, fy, dh, dw }; };
function kemer(c, x, y, w, h) { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h * 0.6); c.quadraticCurveTo(x - w / 2, y - h * 0.86, x, y - h); c.quadraticCurveTo(x + w / 2, y - h * 0.86, x + w / 2, y - h * 0.6); c.lineTo(x + w / 2, y); c.closePath(); }
function cini(c, x, y, s, i) {
  c.fillStyle = i & 1 ? "#f3f1e8" : "#e9eee9"; c.fillRect(x, y, s, s); c.save(); c.translate(x + s / 2, y + s / 2);
  c.strokeStyle = "#2a7a64"; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(0, s * 0.4); c.quadraticCurveTo(s * 0.08, 0, 0, -s * 0.05); c.stroke();
  for (const d of [-1, 1]) { c.fillStyle = "#2a7a64"; c.beginPath(); c.moveTo(0, s * 0.38); c.quadraticCurveTo(d * s * 0.4, s * 0.2, d * s * 0.32, -s * 0.18); c.quadraticCurveTo(d * s * 0.12, s * 0.08, 0, s * 0.38); c.fill(); }
  c.fillStyle = i % 3 ? "#b52e2a" : "#1f56a0"; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-s * 0.24, -s * 0.02, -s * 0.18, -s * 0.28, -s * 0.13, -s * 0.4); c.lineTo(-s * 0.05, -s * 0.24); c.lineTo(0, -s * 0.44); c.lineTo(s * 0.05, -s * 0.24); c.lineTo(s * 0.13, -s * 0.4); c.bezierCurveTo(s * 0.18, -s * 0.28, s * 0.24, -s * 0.02, 0, 0); c.fill();
  c.restore();
}
function odaCiz(c, w, h, kis) {
  const K = kapiYeri(w, h), { x, fy, dh, dw } = K, u = dh / 200;
  // duvar: sırmalı kadife, altta çini
  c.fillStyle = lin(c, 0, fy, [0, "#3a0f16"], [0.5, "#6b1c24"], [1, "#7e2a2c"]); c.fillRect(0, 0, w, fy);
  c.strokeStyle = "rgba(236,196,110,.2)"; c.lineWidth = 1.2 * u; const a = 34 * u;
  for (let r = 0; r * a * 0.9 < fy; r++) for (let q = -1; q * a < w + a; q++) { const px = q * a + (r % 2 ? a / 2 : 0), py = r * a * 0.9; c.beginPath(); c.moveTo(px, py - a * 0.4); c.quadraticCurveTo(px + a * 0.34, py, px, py + a * 0.4); c.quadraticCurveTo(px - a * 0.34, py, px, py - a * 0.4); c.stroke(); }
  const ts = 27 * u, ty = fy - ts * 4; let i = 0;
  for (let q = -Math.ceil(x / ts); x + q * ts < w; q++) for (let r = 0; r < 4; r++) cini(c, x + q * ts, ty + r * ts, ts, (i++, q * 3 + r + 90));
  c.strokeStyle = "rgba(60,80,120,.25)"; c.lineWidth = 0.8; for (let q = -Math.ceil(x / ts); x + q * ts < w; q++) { c.beginPath(); c.moveTo(x + q * ts, ty); c.lineTo(x + q * ts, fy); c.stroke(); }
  for (const [yy, hh, r] of [[ty - 9 * u, 9 * u, "#1b4a8c"], [ty - 12 * u, 3 * u, "#d8aa4c"], [ty, 2 * u, "#d8aa4c"], [fy - 4 * u, 4 * u, "#b98a34"]]) { c.fillStyle = r; c.fillRect(0, yy, w, hh); }
  // kafesli pencereler
  for (const d of [-1, 1]) for (const n of [1, 2]) {
    const px = x + d * (dw * 0.5 + 78 * u * n + (n - 1) * 34 * u), py = ty - 24 * u, ww = 52 * u, wh = 84 * u; if (px < -ww || px > w + ww || py - wh < 0) continue;
    kemer(c, px, py, ww + 10 * u, wh + 9 * u); c.fillStyle = "#c79a45"; c.fill(); kemer(c, px, py, ww, wh); c.fillStyle = lin(c, py - wh, py, [0, kis ? "#aebfd0" : "#8ecbe6"], [1, kis ? "#dfe6ea" : "#fbe3a6"]); c.fill();
    c.save(); kemer(c, px, py, ww, wh); c.clip(); c.strokeStyle = "#8a6426"; c.lineWidth = 2 * u; for (let q = -6; q < 7; q++) { c.beginPath(); c.moveTo(px + q * 12 * u - wh / 2, py); c.lineTo(px + q * 12 * u + wh / 2, py - wh); c.moveTo(px + q * 12 * u + wh / 2, py); c.lineTo(px + q * 12 * u - wh / 2, py - wh); c.stroke(); } c.restore();
  }
  // kapı: mermer söve, altın kitabe, dışarıda avlu
  kemer(c, x, fy, dw + 40 * u, dh + 26 * u); c.fillStyle = "#cdbfa2"; c.fill(); kemer(c, x, fy, dw + 26 * u, dh + 17 * u); c.fillStyle = lin(c, fy - dh, fy, [0, "#fbf6ea"], [1, "#d9cdb4"]); c.fill();
  c.save(); kemer(c, x, fy, dw, dh); c.clip();
  c.fillStyle = lin(c, fy - dh, fy, [0, kis ? "#93a8bc" : "#58acd8"], [0.62, kis ? "#dbe4ea" : "#fdeab8"]); c.fillRect(x - dw, fy - dh, dw * 2, dh);
  const hy = fy - dh * 0.34;
  O(c, kis ? "#e6ecf0" : "#7fa365", x - dw * 0.3, hy + dh * 0.1, dw * 0.6, dh * 0.16); O(c, kis ? "#d6dfe6" : "#6a9155", x + dw * 0.4, hy + dh * 0.12, dw * 0.6, dh * 0.18);
  c.fillStyle = kis ? "#b9b2a8" : "#e4d4b0"; c.fillRect(x - dw * 0.15, hy - dh * 0.1, dw * 0.3, dh * 0.16); O(c, kis ? "#c9d2da" : "#8593a3", x, hy - dh * 0.1, dw * 0.12, dh * 0.09); c.fillRect(x + dw * 0.2, hy - dh * 0.3, dw * 0.035, dh * 0.34); P(c, "#6d7a88", [x + dw * 0.19, hy - dh * 0.3], [x + dw * 0.245, hy - dh * 0.3], [x + dw * 0.217, hy - dh * 0.4]);
  c.fillStyle = kis ? "#eef3f6" : "#97b46c"; c.fillRect(x - dw, hy + dh * 0.07, dw * 2, dh); P(c, kis ? "#dcdfe0" : "#e9d9b4", [x - dw * 0.07, hy + dh * 0.07], [x + dw * 0.07, hy + dh * 0.07], [x + dw * 0.32, fy], [x - dw * 0.32, fy]);
  for (const d of [-1, 1]) { P(c, kis ? "#4c6a5c" : "#2f5f3c", [x + d * dw * 0.33, fy - dh * 0.75], [x + d * dw * 0.42, fy - dh * 0.14], [x + d * dw * 0.24, fy - dh * 0.14]); if (kis) P(c, "rgba(255,255,255,.7)", [x + d * dw * 0.33, fy - dh * 0.75], [x + d * dw * 0.36, fy - dh * 0.5], [x + d * dw * 0.3, fy - dh * 0.5]); }
  c.restore();
  // zemin: mermer, ortada kırmızı yol halısı
  c.fillStyle = lin(c, fy, h, [0, "#5a2420"], [0.3, "#6e2b24"], [1, "#2c0e10"]); c.fillRect(0, fy, w, h - fy);
  c.strokeStyle = "rgba(240,200,120,.13)"; c.lineWidth = 1.4; for (let q = -12; q <= 12; q++) { c.beginPath(); c.moveTo(x + q * dw * 0.5, fy); c.lineTo(x + q * dw * 2.1, h); c.stroke(); } for (let q = 1; q < 7; q++) { const yy = fy + (h - fy) * (q / 7) ** 1.7; c.beginPath(); c.moveTo(0, yy); c.lineTo(w, yy); c.stroke(); }
  const h1 = dw * 0.42, h2 = dw * 1.15; P(c, "#d2a248", [x - h1 - 5 * u, fy], [x + h1 + 5 * u, fy], [x + h2 + 16 * u, h], [x - h2 - 16 * u, h]); c.fillStyle = lin(c, fy, h, [0, "#b22a30"], [1, "#6e1218"]); c.beginPath(); c.moveTo(x - h1, fy); c.lineTo(x + h1, fy); c.lineTo(x + h2, h); c.lineTo(x - h2, h); c.closePath(); c.fill();
  for (let q = 0; q < 5; q++) { const v = (q + 0.5) / 5, yy = fy + (h - fy) * v ** 1.5, r = (0.3 + v * 0.7) * dw * 0.2; c.strokeStyle = "rgba(244,208,130,.6)"; c.lineWidth = 1.4 * u; c.beginPath(); c.ellipse(x, yy, r * 1.6, r * 0.42, 0, 0, TAU); c.stroke(); O(c, "rgba(244,208,130,.35)", x, yy, r * 0.7, r * 0.18); }
  // sütunlar ve perdeler
  for (const d of [-1, 1]) {
    const px = x + d * Math.min(w * 0.5 - 20 * u, dw * 0.5 + 172 * u), pw = 26 * u; if (w > h) { const g = c.createLinearGradient(px - pw / 2, 0, px + pw / 2, 0); g.addColorStop(0, "#8f7f63"); g.addColorStop(0.4, "#f4ebd6"); g.addColorStop(1, "#94835f"); c.fillStyle = g; c.fillRect(px - pw / 2, 0, pw, fy + 22 * u); c.fillStyle = "#cf9f45"; c.fillRect(px - pw * 0.75, fy + 14 * u, pw * 1.5, 12 * u); c.fillRect(px - pw * 0.7, 30 * u, pw * 1.4, 9 * u); }
    const ex = d < 0 ? 0 : w; c.fillStyle = lin(c, 0, h, [0, "#8e1b26"], [1, "#4a0c14"]); c.beginPath(); c.moveTo(ex, 0); c.lineTo(ex - d * w * 0.2, 0); c.quadraticCurveTo(ex - d * w * 0.17, h * 0.3, ex - d * w * 0.035, h * 0.44); c.quadraticCurveTo(ex - d * w * 0.06, h * 0.75, ex - d * w * 0.05, h); c.lineTo(ex, h); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,190,150,.16)"; c.lineWidth = 3 * u; for (let q = 1; q < 5; q++) { c.beginPath(); c.moveTo(ex - d * w * 0.04 * q, 0); c.quadraticCurveTo(ex - d * w * 0.034 * q, h * 0.28, ex - d * w * 0.03, h * 0.44); c.stroke(); }
    c.strokeStyle = "#e0b356"; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(ex, h * 0.45); c.lineTo(ex - d * w * 0.045, h * 0.435); c.stroke();
  }
}
export function odaSahne(ctx, w, h, t, kis, dpr = 1) {
  const k = [w, h, kis, dpr].join();
  if (k !== odaK) { odaK = k; oda = document.createElement("canvas"); oda.width = w * dpr; oda.height = h * dpr; const c = oda.getContext("2d"); c.scale(dpr, dpr); odaCiz(c, w, h, kis); }
  ctx.drawImage(oda, 0, 0, w, h);
  const { x, fy, dh, dw } = kapiYeri(w, h), u = dh / 200;
  // kapıdan görünen: kışın kar, yazın kuşlar
  ctx.save(); kemer(ctx, x, fy, dw, dh); ctx.clip();
  if (kis) for (let i = 0; i < 40; i++) O(ctx, "rgba(255,255,255,.9)", x - dw / 2 + rs(i) * dw + Math.sin(t + i) * 4, fy - dh + ((rs(i + 9) + t * (0.07 + rs(i) * 0.08)) % 1) * dh, 1.6 * u * (0.5 + rs(i + 3)));
  else for (let i = 0; i < 4; i++) { const px = x - dw / 2 + ((rs(i) + t * 0.05) % 1) * dw, py = fy - dh * (0.6 + rs(i + 5) * 0.2), q = Math.sin(t * 9 + i) * 2.5 * u; ctx.strokeStyle = "#33414e"; ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.moveTo(px - 5 * u, py - q); ctx.lineTo(px, py); ctx.lineTo(px + 5 * u, py - q); ctx.stroke(); }
  ctx.restore();
  // ışık hüzmesi ve tozlar
  ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.fillStyle = lin(ctx, fy - dh, h, [0, `rgba(255,232,170,${kis ? 0.12 : 0.26})`], [1, "rgba(255,220,150,0)"]); ctx.beginPath(); ctx.moveTo(x - dw / 2, fy - dh * 0.8); ctx.lineTo(x + dw / 2, fy - dh * 0.8); ctx.lineTo(x + dw * 1.6, h); ctx.lineTo(x - dw * 1.6, h); ctx.fill();
  for (let i = 0; i < 26; i++) { const v = (rs(i) + t * 0.02 * (1 + rs(i + 2))) % 1; O(ctx, `rgba(255,236,180,${0.5 * Math.sin(v * Math.PI)})`, x + (rs(i + 7) - 0.5) * dw * 2.4 + Math.sin(t * 0.5 + i) * 9, h - v * h * 0.9, 1.3 * u); }
  ctx.restore();
  // kapı nöbetçileri
  for (const d of [-1, 1]) { const px = x + d * (dw * 0.5 + 42 * u); person(ctx, px, fy + 16 * u, 122 * u, { t: t * 0.25, act: "stand", dir: -d, robe: d < 0 ? "#234a86" : "#7a1f2b", hat: "bork", sash: "#c9a24a", seed: d + 3, kal: true }); ctx.strokeStyle = "#6a4726"; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(px + d * 20 * u, fy + 18 * u); ctx.lineTo(px + d * 20 * u, fy - 118 * u); ctx.stroke(); P(ctx, "#e6ebef", [px + d * 20 * u - 5 * u, fy - 116 * u], [px + d * 20 * u, fy - 142 * u], [px + d * 20 * u + 5 * u, fy - 116 * u]); }
  // şamdanlar
  for (const d of [-1, 1]) { const px = x + d * dw * 1.02, py = fy + 34 * u; ctx.fillStyle = "#c4963c"; ctx.fillRect(px - 2.5 * u, py - 58 * u, 5 * u, 58 * u); O(ctx, "#a87b2a", px, py, 15 * u, 4 * u); ctx.fillStyle = "#f3ead2"; ctx.fillRect(px - 4 * u, py - 76 * u, 8 * u, 19 * u); const f = 1 + Math.sin(t * 11 + d) * 0.12; O(ctx, "#ffb43c", px, py - 83 * u, 4 * u, 9 * u * f); O(ctx, "#fff3c0", px, py - 81 * u, 2 * u, 5 * u * f); ctx.save(); ctx.globalCompositeOperation = "screen"; isik(ctx, px, py - 82 * u, 90 * u * f, "255,170,70", 0.34); ctx.restore(); }
}

// ============================================================ simgeler (seçenek kartları)
export function simge(c, id, x, y, s, t = 0) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.lineJoin = c.lineCap = "round";
  c.save(); c.globalCompositeOperation = "screen"; isik(c, 0, 0, 74, "255,205,120", 0.3 + Math.sin(t * 2) * 0.05); c.restore();
  if (id === "altin") {
    for (let i = 0; i < 9; i++) { const px = [-26, 0, 26, -14, 14, 0, -30, 30, 0][i], py = [30, 32, 30, 18, 18, 5, 14, 15, -8][i]; O(c, "#8a5a10", px, py + 4, 18, 9); O(c, "#e9b83c", px, py, 18, 9); O(c, "#ffe08a", px, py - 1, 12, 5.5); }
    const q = (t * 0.8) % 1; c.save(); c.translate(0, -34 - Math.sin(q * Math.PI) * 10); c.scale(Math.cos(t * 3), 1); O(c, "#c98d1c", 0, 0, 16); O(c, "#ffd766", 0, 0, 12); O(c, "#c98d1c", 0, 0, 5); c.restore();
  } else if (id === "gul") {
    c.strokeStyle = "#2f7a45"; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 44); c.quadraticCurveTo(6, 20, 0, -4); c.stroke(); for (const d of [-1, 1]) { c.fillStyle = "#3b9155"; c.beginPath(); c.moveTo(2, 32); c.quadraticCurveTo(d * 30, 26, d * 32, 4); c.quadraticCurveTo(d * 10, 8, 2, 32); c.fill(); }
    const b = 1 + Math.sin(t * 2) * 0.04; c.save(); c.translate(0, -18); c.scale(b, b); for (let i = 0; i < 7; i++) { const a = i * TAU / 7; O(c, i % 2 ? "#d8344a" : "#c32540", Math.cos(a) * 15, Math.sin(a) * 13, 14, 13); } O(c, "#ef5a6c", 0, 0, 15, 13); c.strokeStyle = "#a01c32"; c.lineWidth = 3; c.beginPath(); for (let a = 0; a < 9; a += 0.3) c.lineTo(Math.cos(a) * a * 1.3, Math.sin(a) * a * 1.2); c.stroke(); c.restore();
  } else if (id === "kilic") {
    for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.rotate(0.62 + Math.sin(t * 1.6) * 0.03); c.fillStyle = "#dfe7ee"; c.beginPath(); c.moveTo(-5, 22); c.quadraticCurveTo(-9, -20, 7, -56); c.quadraticCurveTo(9, -18, 5, 22); c.closePath(); c.fill(); c.strokeStyle = "#7d8b98"; c.lineWidth = 2; c.stroke(); c.fillStyle = "#d9a53a"; c.fillRect(-16, 20, 32, 7); c.fillStyle = "#5a2c18"; c.fillRect(-5, 27, 10, 20); O(c, "#d9a53a", 0, 49, 7); c.restore(); }
    const g = (t * 0.5) % 1; if (g < 0.3) { c.strokeStyle = `rgba(255,255,255,${1 - g / 0.3})`; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -14); c.lineTo(12, -14); c.moveTo(0, -26); c.lineTo(0, -2); c.stroke(); }
  } else if (id === "muhur") {
    c.fillStyle = "#c9ab6e"; c.fillRect(-32, -42, 66, 86); c.fillStyle = "#f6ebcd"; c.fillRect(-35, -46, 66, 86); O(c, "#e0c88e", -2, -46, 38, 7); O(c, "#e0c88e", -2, 41, 38, 7); c.strokeStyle = "#9a7f52"; c.lineWidth = 3; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-24, -28 + i * 11); c.lineTo(20 - (i % 2) * 10, -28 + i * 11); c.stroke(); }
    c.strokeStyle = "#1f56a0"; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, 24); c.quadraticCurveTo(-8, 6, 0, 26); c.quadraticCurveTo(-14, 34, -18, 24); c.stroke(); O(c, "#8e1520", 17, 26, 14); O(c, "#c42a34", 16, 24, 11); O(c, "#f0c35a", 16, 24, 4);
  } else if (id === "yildiz") {
    c.save(); c.rotate(Math.sin(t * 0.8) * 0.12); for (const [r, k, f] of [[48, 21, "#c98d1c"], [42, 18, "#ffd766"]]) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, q = i % 2 ? k : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); } O(c, "rgba(255,250,220,.6)", -8, -10, 10, 8); c.restore();
    for (let i = 0; i < 4; i++) { const a = t + i * 1.57, q = Math.abs(Math.sin(t * 2 + i)); O(c, `rgba(255,240,180,${q})`, Math.cos(a) * 50, Math.sin(a) * 46, 3.4); }
  } else if (id === "ates") {
    for (const [r, k] of [["#d8361c", 1], ["#ff8a24", 0.7], ["#ffe07a", 0.4]]) { c.fillStyle = r; const f = Math.sin(t * 9 + k * 5) * 5; c.beginPath(); c.moveTo(-32 * k, 40); c.bezierCurveTo(-46 * k, 6, -10 * k + f, 2, f, 40 - 92 * k); c.bezierCurveTo(12 * k, 0, 46 * k, 10, 32 * k, 40); c.closePath(); c.fill(); }
  } else if (id === "kar") {
    c.save(); c.rotate(t * 0.25); c.strokeStyle = "#dff1fb"; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -44); c.moveTo(-12, -36); c.lineTo(0, -24); c.lineTo(12, -36); c.stroke(); } c.restore();
  } else if (YAPI[id]) { c.translate(0, 42); YAPI[id](c, 88, t); }
  c.restore();
}

// ============================================================ İstanbul'un eserleri (0,0: taban ortası; s: genişlik)
const kubbe = (c, x, y, r, renk = "#7f8fa3") => { c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill(); c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.arc(x - r * 0.25, y, r * 0.55, Math.PI, Math.PI * 1.6); c.lineTo(x - r * 0.25, y); c.fill(); c.strokeStyle = "#e0b04a"; c.lineWidth = Math.max(1, r * 0.09); c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y - r * 1.3); c.stroke(); };
const minare = (c, x, y, w, h) => { c.fillStyle = "#efe4cc"; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = "#cdbd98"; c.fillRect(x, y - h, w / 2, h); c.fillStyle = "#dccca6"; c.fillRect(x - w, y - h * 0.72, w * 2, h * 0.035); P(c, "#66768a", [x - w * 0.7, y - h], [x + w * 0.7, y - h], [x, y - h * 1.24]); };
const duvar = (c, x, y, w, h, r = "#e9dcbf") => { c.fillStyle = r; c.fillRect(x, y - h, w, h); c.fillStyle = "rgba(90,60,30,.14)"; c.fillRect(x + w * 0.6, y - h, w * 0.4, h); };
const pencere = (c, x, y, w, h, n, r = "#5a6a7a") => { for (let i = 0; i < n; i++) { const a = w / n, px = x + a * (i + 0.5); c.fillStyle = r; c.beginPath(); c.moveTo(px - a * 0.24, y); c.lineTo(px - a * 0.24, y - h * 0.6); c.quadraticCurveTo(px, y - h * 1.2, px + a * 0.24, y - h * 0.6); c.lineTo(px + a * 0.24, y); c.fill(); } };
export const YAPI = {
  cami(c, s) { for (const d of [-0.46, 0.46]) minare(c, d * s, 0, s * 0.045, s * 0.82); duvar(c, -s * 0.36, 0, s * 0.72, s * 0.24); pencere(c, -s * 0.34, -s * 0.04, s * 0.68, s * 0.12, 7); for (const d of [-0.25, 0.25]) kubbe(c, d * s, -s * 0.24, s * 0.12); duvar(c, -s * 0.24, -s * 0.24, s * 0.48, s * 0.1, "#ddcfae"); kubbe(c, 0, -s * 0.33, s * 0.23); for (const d of [-0.32, 0.32]) minare(c, d * s, 0, s * 0.04, s * 0.68); },
  carsi(c, s) { duvar(c, -s * 0.48, 0, s * 0.96, s * 0.22, "#d8bd8c"); for (let i = 0; i < 6; i++) kubbe(c, -s * 0.4 + i * s * 0.16, -s * 0.22, s * 0.08, "#a86a4a"); for (let i = 0; i < 5; i++) { c.fillStyle = ["#b8302c", "#2a6a9a", "#d8a43a", "#3a8a5a", "#8a3a7a"][i]; P(c, c.fillStyle, [-s * 0.45 + i * s * 0.19, -s * 0.13], [-s * 0.3 + i * s * 0.19, -s * 0.13], [-s * 0.28 + i * s * 0.19, -s * 0.06], [-s * 0.47 + i * s * 0.19, -s * 0.06]); } },
  kisla(c, s, t = 0) { duvar(c, -s * 0.46, 0, s * 0.92, s * 0.28, "#d6c4a0"); pencere(c, -s * 0.44, -s * 0.12, s * 0.88, s * 0.1, 8, "#6a3a2a"); P(c, "#a4492f", [-s * 0.5, -s * 0.28], [s * 0.5, -s * 0.28], [s * 0.4, -s * 0.4], [-s * 0.4, -s * 0.4]); duvar(c, -s * 0.09, 0, s * 0.18, s * 0.46, "#e9dcbf"); banner(c, 0, -s * 0.45, s * 0.2, "#b3312c", t, "osm"); },
  medrese(c, s) { duvar(c, -s * 0.44, 0, s * 0.88, s * 0.2); pencere(c, -s * 0.42, 0, s * 0.84, s * 0.13, 6); for (let i = 0; i < 6; i++) kubbe(c, -s * 0.36 + i * s * 0.144, -s * 0.2, s * 0.065); duvar(c, -s * 0.13, 0, s * 0.26, s * 0.33, "#f3e8cf"); pencere(c, -s * 0.13, 0, s * 0.26, s * 0.24, 1, "#2f6a8a"); kubbe(c, 0, -s * 0.33, s * 0.12); },
  kopru(c, s) { c.fillStyle = "#c9b48c"; c.beginPath(); c.moveTo(-s * 0.5, 0); c.lineTo(-s * 0.5, -s * 0.1); c.quadraticCurveTo(0, -s * 0.38, s * 0.5, -s * 0.1); c.lineTo(s * 0.5, 0); for (let i = 3; i >= 0; i--) { const x0 = -s * 0.44 + i * s * 0.22, k = i === 1 || i === 2 ? 0.2 : 0.12; c.lineTo(x0 + s * 0.2, 0); c.quadraticCurveTo(x0 + s * 0.1, -s * k * 1.7, x0, 0); } c.closePath(); c.fill(); c.strokeStyle = "#8a7448"; c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(-s * 0.5, -s * 0.11); c.quadraticCurveTo(0, -s * 0.39, s * 0.5, -s * 0.11); c.stroke(); },
  tersane(c, s, t = 0) { for (let i = 0; i < 3; i++) { const x = -s * 0.32 + i * s * 0.32; c.fillStyle = "#c8a878"; c.beginPath(); c.moveTo(x - s * 0.15, 0); c.lineTo(x - s * 0.15, -s * 0.2); c.quadraticCurveTo(x, -s * 0.42, x + s * 0.15, -s * 0.2); c.lineTo(x + s * 0.15, 0); c.fill(); c.fillStyle = "#3a2618"; c.beginPath(); c.moveTo(x - s * 0.11, 0); c.lineTo(x - s * 0.11, -s * 0.17); c.quadraticCurveTo(x, -s * 0.33, x + s * 0.11, -s * 0.17); c.lineTo(x + s * 0.11, 0); c.fill(); } galley(c, 0, -s * 0.02, s * 0.42, "#b3312c", t, 1); },
  sifahane(c, s) { duvar(c, -s * 0.4, 0, s * 0.8, s * 0.26, "#f1ead9"); pencere(c, -s * 0.38, -s * 0.05, s * 0.76, s * 0.12, 6, "#4a8a7a"); P(c, "#4f8f82", [-s * 0.45, -s * 0.26], [s * 0.45, -s * 0.26], [s * 0.36, -s * 0.35], [-s * 0.36, -s * 0.35]); kubbe(c, 0, -s * 0.35, s * 0.15, "#5fa394"); },
  kosk(c, s) { duvar(c, -s * 0.3, 0, s * 0.6, s * 0.12, "#cdbd98"); duvar(c, -s * 0.36, -s * 0.12, s * 0.72, s * 0.24, "#a83a34"); pencere(c, -s * 0.35, -s * 0.15, s * 0.7, s * 0.16, 7, "#ffe2a0"); P(c, "#5a6b7e", [-s * 0.48, -s * 0.36], [s * 0.48, -s * 0.36], [s * 0.14, -s * 0.52], [-s * 0.14, -s * 0.52]); c.fillStyle = "#e0b04a"; c.fillRect(-s * 0.012, -s * 0.62, s * 0.024, s * 0.1); },
  kemer(c, s) { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = -s * 0.5 + i * s / 6, y = -r * s * 0.21; c.fillStyle = r ? "#d8c498" : "#c9b286"; c.beginPath(); c.rect(x, y - s * 0.22, s / 6 + 0.5, s * 0.22); c.moveTo(x + s * 0.13, y); c.lineTo(x + s * 0.13, y - s * 0.1); c.quadraticCurveTo(x + s * 0.083, y - s * 0.21, x + s * 0.036, y - s * 0.1); c.lineTo(x + s * 0.036, y); c.closePath(); c.fill("evenodd"); } c.fillStyle = "#5aa6c8"; c.fillRect(-s * 0.5, -s * 0.445, s, s * 0.025); },
  kule(c, s, t = 0) { duvar(c, -s * 0.09, 0, s * 0.18, s * 0.56, "#e4d3ae"); duvar(c, -s * 0.13, -s * 0.54, s * 0.26, s * 0.07, "#cbb88e"); c.save(); c.globalCompositeOperation = "screen"; isik(c, 0, -s * 0.66, s * (0.32 + Math.sin(t * 4) * 0.03), "255,200,90", 0.8); c.restore(); c.fillStyle = "#ffd76a"; c.fillRect(-s * 0.06, -s * 0.7, s * 0.12, s * 0.1); P(c, "#8a3a2a", [-s * 0.11, -s * 0.7], [s * 0.11, -s * 0.7], [0, -s * 0.86]); },
};
export const YERLER = [[0.5, 0.5, 1.15], [0.24, 0.53, 1], [0.76, 0.52, 1], [0.38, 0.6, 0.8], [0.63, 0.61, 0.8], [0.1, 0.6, 0.85], [0.9, 0.6, 0.85], [0.5, 0.68, 0.7], [0.25, 0.7, 0.75], [0.76, 0.7, 0.75]];
// yeni: { id, k } yapılmakta olan eser
export function sehirSahne(c, w, h, t, yapi, o = {}) {
  const kis = o.kis, su = h * 0.72, sx = w < h ? 0.42 : 0.24, S = w * sx;
  c.fillStyle = lin(c, 0, su, [0, kis ? "#7f97b5" : "#e98a52"], [0.45, kis ? "#c4d0dc" : "#f8c67e"], [1, kis ? "#eef2f4" : "#fdebc0"]); c.fillRect(0, 0, w, su);
  O(c, "rgba(255,246,214,.95)", w * 0.72, h * 0.3, h * 0.055); c.save(); c.globalCompositeOperation = "screen"; isik(c, w * 0.72, h * 0.3, h * 0.42, "255,214,140", 0.7); c.restore();
  for (let i = 0; i < 5; i++) { const x = ((rs(i) + t * 0.004) % 1.2 - 0.1) * w, y = h * (0.12 + rs(i + 4) * 0.2); for (const q of [-1, 0, 1]) O(c, "rgba(255,240,220,.4)", x + q * h * 0.08, y, h * 0.1, h * 0.025); }
  c.fillStyle = kis ? "#a9b7c4" : "#c0906a"; c.beginPath(); c.moveTo(0, su); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * w, h * (0.5 - 0.06 * Math.sin(i * 0.33) - 0.03 * Math.sin(i * 0.9))); c.lineTo(w, su); c.fill();
  c.fillStyle = kis ? "#dfe7ec" : "#8d8a56"; c.beginPath(); c.moveTo(0, su); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * w, h * (0.56 - 0.05 * Math.sin(i * 0.26 + 0.6))); c.lineTo(w, su); c.fill();
  // evler
  const ev = Math.round(w / 20); for (let r = 0; r < 3; r++) for (let i = 0; i < ev; i++) { const x = (i + rs(i + r * 50)) / ev * w, y = h * (0.585 + r * 0.052), e = h * (0.035 + rs(i + r * 9) * 0.02); c.fillStyle = ["#e8d6b4", "#d8b890", "#c99c78", "#efe2c8"][(i + r) % 4]; c.fillRect(x, y - e, e * 1.1, e * 1.1); P(c, kis ? "#f2f5f7" : "#a5452e", [x - e * 0.15, y - e], [x + e * 1.25, y - e], [x + e * 0.85, y - e * 1.5], [x + e * 0.25, y - e * 1.5]); if (rs(i * 3 + r) > 0.6) { c.fillStyle = "#6b4a2a"; c.fillRect(x + e * 0.4, y - e * 0.7, e * 0.25, e * 0.35); } if (rs(i * 7 + r) > 0.86) P(c, "#33553a", [x + e * 1.5, y - e * 2.2], [x + e * 1.8, y], [x + e * 1.2, y]); }
  yapi.forEach((id, i) => { const [x, y, k] = YERLER[i % 10]; c.save(); c.translate(x * w, y * h + h * 0.03); (YAPI[id] || YAPI.cami)(c, S * k * 0.62, t); c.restore(); });
  if (o.yeni) { const [x, y, k] = YERLER[yapi.length % 10], s = S * k * 0.62, X = x * w, Y = y * h + h * 0.03, u = o.yeni.k; c.save(); c.translate(X, Y); c.save(); c.beginPath(); c.rect(-s, -s * 1.15 * u, s * 2, s * 1.2); c.clip(); YAPI[o.yeni.id](c, s, t); c.restore();
    if (u < 1) { c.strokeStyle = "#7a5228"; c.lineWidth = Math.max(1.5, s * 0.014); for (let q = -2; q <= 2; q++) { c.beginPath(); c.moveTo(q * s * 0.24, 0); c.lineTo(q * s * 0.24, -s * (u + 0.14)); c.stroke(); } for (let q = 0; q <= u * 5 + 0.6; q++) { c.beginPath(); c.moveTo(-s * 0.52, -q * s * 0.2); c.lineTo(s * 0.52, -q * s * 0.2); c.stroke(); } for (let q = 0; q < 3; q++) person(c, (q - 1) * s * 0.3, -Math.floor(u * 5) * s * 0.2, s * 0.2, { t, act: "carry", dir: q % 2 ? 1 : -1, robe: ["#8a4a2a", "#3a6a7a", "#7a6a3a"][q], seed: q, kal: true }); }
    c.restore(); }
  // deniz
  c.fillStyle = lin(c, su, h, [0, kis ? "#86a3b5" : "#d99a62"], [0.3, kis ? "#567d94" : "#6a8f96"], [1, "#1f4a5e"]); c.fillRect(0, su, w, h - su);
  c.strokeStyle = "rgba(255,240,205,.5)"; c.lineWidth = 1.5; for (let i = 0; i < 46; i++) { const y = su + (h - su) * rs(i) ** 1.3, x = (rs(i + 8) * w + Math.sin(t * 0.7 + i) * 14), l = 8 + rs(i + 5) * 26 * ((y - su) / (h - su) + 0.3); c.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t + i)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); } c.globalAlpha = 1;
  galley(c, ((t * 0.016 + 0.1) % 1.3 - 0.15) * w, su + (h - su) * 0.45, h * 0.13, "#b3312c", t, 1);
}

// ============================================================ sefer sahneleri. D: { can, max, atis:{t0,x1,ok}, col, cult, bit }
export function kusatma(c, w, h, t, D) {
  const g = h * 0.66, sx = w * 0.62, sw = w * 0.42;
  c.fillStyle = lin(c, 0, g, [0, "#33466e"], [0.6, "#d88a5a"], [1, "#f6c98a"]); c.fillRect(0, 0, w, g); c.save(); c.globalCompositeOperation = "screen"; isik(c, w * 0.3, g, h * 0.55, "255,170,90", 0.5); c.restore();
  c.fillStyle = "#7a5a58"; c.beginPath(); c.moveTo(0, g); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * w, g - h * (0.1 + 0.07 * Math.sin(i * 0.5) + 0.03 * Math.sin(i * 1.3))); c.lineTo(w, g); c.fill();
  c.fillStyle = lin(c, g, h, [0, "#9a7a48"], [1, "#4a3420"]); c.fillRect(0, g, w, h - g);
  const hasar = 1 - D.can / D.max, by = g + h * 0.03;
  // şehir ve sur
  for (let i = 0; i < 7; i++) { const x = sx + rs(i) * sw * 0.9, e = h * (0.07 + rs(i + 3) * 0.05); c.fillStyle = "#c9b394"; c.fillRect(x, by - h * 0.32 - e, e, h * 0.32 + e); if (D.cult === "eu" || D.cult === "rus") P(c, "#8a4a3a", [x - 2, by - h * 0.32 - e], [x + e + 2, by - h * 0.32 - e], [x + e / 2, by - h * 0.32 - e * 2.1]); else { c.fillStyle = "#4f8f88"; c.beginPath(); c.arc(x + e / 2, by - h * 0.32 - e, e * 0.5, Math.PI, 0); c.fill(); } }
  const n = 9, bw = sw / n;
  for (let i = 0; i < n; i++) { const kir = i > 0 && i < n - 1 ? k01(hasar * 1.5 - Math.abs(i - 3) * 0.17) : 0, hh = h * 0.3 * (1 - kir * 0.88), x = sx + i * bw; c.fillStyle = i % 2 ? "#b7a284" : "#ae997b"; c.beginPath(); c.moveTo(x, by); c.lineTo(x, by - hh); if (kir > 0) { c.lineTo(x + bw * 0.4, by - hh * (0.8 + rs(i) * 0.3)); c.lineTo(x + bw * 0.7, by - hh * 0.75); } c.lineTo(x + bw + 0.6, by - hh); c.lineTo(x + bw + 0.6, by); c.fill(); if (kir === 0) for (let q = 0; q < 2; q++) c.fillRect(x + q * bw * 0.5, by - hh - h * 0.03, bw * 0.3, h * 0.035); c.strokeStyle = "rgba(70,50,30,.25)"; c.lineWidth = 1; for (let q = 1; q < 6; q++) if (q * h * 0.05 < hh) { c.beginPath(); c.moveTo(x, by - q * h * 0.05); c.lineTo(x + bw, by - q * h * 0.05); c.stroke(); } if (kir > 0.2) for (let q = 0; q < 6; q++) O(c, "#8f7b5f", x + rs(q + i * 7) * bw, by + rs(q + i) * h * 0.03, h * 0.02 * kir * (1 + rs(q))); }
  for (const x of [sx, sx + sw]) { c.fillStyle = "#c2ad8e"; c.fillRect(x - bw * 0.5, by - h * 0.42, bw, h * 0.42); c.fillStyle = "rgba(60,40,20,.2)"; c.fillRect(x, by - h * 0.42, bw * 0.5, h * 0.42); for (let q = 0; q < 3; q++) { c.fillStyle = "#c2ad8e"; c.fillRect(x - bw * 0.58 + q * bw * 0.43, by - h * 0.455, bw * 0.28, h * 0.04); } }
  banner(c, sx + sw - (w < h ? bw * 0.2 : 0), by - h * 0.45, h * 0.11, D.bit === 1 ? "#b3312c" : D.col, t, D.bit === 1 ? "osm" : D.cult); banner(c, sx, by - h * 0.45, h * 0.11, D.bit === 1 ? "#b3312c" : D.col, t, D.bit === 1 ? "osm" : D.cult);
  // asker safı: kazanınca gediğe koşar
  const kos = D.bit === 1 ? k01((t - D.bitT) / 2) : 0;
  for (let i = 0; i < 16; i++) { const r = i % 2, x = w * (0.02 + (i >> 1) * 0.048) + kos * w * 0.52, y = g + h * (0.1 + r * 0.06) - kos * h * 0.04; asker(c, x, y, h * 0.15, r ? "#a8282e" : "#234a86", { cult: "osm", t: t + rs(i), walk: kos > 0 && kos < 1 ? 1 : 0, silah: "tufek" }); }
  // top
  const tx = w * 0.4, tyy = g + h * 0.13, A = D.atis, at = A ? t - A.t0 : 9, gt = at < 0.25 ? (0.25 - at) * h * 0.16 : 0, T = h * 0.1;
  c.save(); c.translate(tx - gt, tyy); c.rotate(-0.38); c.fillStyle = "#7a5a26"; c.fillRect(-T * 0.8, -T * 0.28, T * 2.1, T * 0.56); c.fillStyle = "#c08a34"; c.fillRect(-T * 0.8, -T * 0.28, T * 2.1, T * 0.2); c.fillStyle = "#e0ae4e"; for (const q of [-0.8, 0, 1.18]) c.fillRect(T * q, -T * 0.34, T * 0.16, T * 0.68); c.restore();
  c.strokeStyle = "#4a2c14"; c.lineWidth = T * 0.14; c.beginPath(); c.arc(tx - gt, tyy + T * 0.35, T * 0.46, 0, TAU); c.stroke(); for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo(tx - gt - Math.cos(q * 1.05) * T * 0.44, tyy + T * 0.35 - Math.sin(q * 1.05) * T * 0.44); c.lineTo(tx - gt + Math.cos(q * 1.05) * T * 0.44, tyy + T * 0.35 + Math.sin(q * 1.05) * T * 0.44); c.stroke(); }
  person(c, tx - T * 1.5, tyy + T * 0.8, h * 0.2, { t, act: "stand", robe: "#7a3a1a", hat: "bork", armTo: [0.5, -0.2], kal: true });
  if (A) atisCiz(c, h, at, tx + T, tyy - T * 0.55, A.ok ? sx + bw * 3.6 : sx + bw * (rs(A.t0) > 0.5 ? -2.4 : 4), A.ok ? by - h * 0.16 : rs(A.t0) > 0.5 ? by + h * 0.03 : -h * 0.1, A.ok, h * 0.34);
}
function atisCiz(c, h, at, x0, y0, x1, y1, ok, tepe) {
  if (at < 0.3) { c.save(); c.globalCompositeOperation = "screen"; isik(c, x0, y0, h * 0.2 * (1 - at), "255,210,110", 1); c.restore(); }
  for (let i = 0; i < 9 && at < 1.4; i++) O(c, `rgba(235,225,210,${0.5 * k01(1 - at / 1.4)})`, x0 + rs(i) * h * 0.14 * (0.4 + at), y0 - rs(i + 4) * h * 0.08 * (1 + at), h * (0.02 + at * 0.03));
  const v = at / 0.55; if (v < 1) O(c, "#1d1712", x0 + (x1 - x0) * v, y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * tepe, h * 0.018);
  else if (at < 1.7) { const e = at - 0.55; if (ok) { c.save(); c.globalCompositeOperation = "screen"; isik(c, x1, y1, h * (0.12 + e * 0.35), "255,150,50", k01(1 - e * 1.4)); c.restore(); } for (let i = 0; i < 22; i++) { const a = -Math.PI * rs(i), q = h * (0.2 + rs(i + 5) * 0.5) * e; O(c, ok ? `rgba(${120 + i * 3},${95 + i * 2},70,${k01(1.3 - e)})` : `rgba(160,130,90,${k01(0.8 - e)})`, x1 + Math.cos(a) * q, y1 + Math.sin(a) * q + e * e * h * 0.45, h * 0.012 * (0.6 + rs(i + 2)) * (ok ? 1.5 : 0.8)); } }
}
export const dusmanX = (t, hiz) => 0.72 + Math.sin(t * hiz) * 0.17;
export function denizSavasi(c, w, h, t, D) {
  const u = h * 0.42; c.fillStyle = lin(c, 0, u, [0, "#4a86b8"], [1, "#d8ecee"]); c.fillRect(0, 0, w, u); for (let i = 0; i < 6; i++) for (const q of [-1, 0, 1]) O(c, "rgba(255,255,255,.55)", ((rs(i) + t * 0.008) % 1.2 - 0.1) * w + q * h * 0.06, h * (0.08 + rs(i + 3) * 0.2), h * 0.08, h * 0.03);
  c.fillStyle = "#8fa58a"; c.beginPath(); c.moveTo(w * 0.5, u); for (let i = 0; i <= 20; i++) c.lineTo(w * (0.5 + i / 40), u - h * 0.09 * Math.sin(i / 20 * Math.PI)); c.fill();
  c.fillStyle = lin(c, u, h, [0, "#4a9ab0"], [1, "#0f3a56"]); c.fillRect(0, u, w, h - u);
  for (let r = 0; r < 6; r++) { const y = u + (h - u) * ((r + 0.5) / 6) ** 1.3; c.strokeStyle = `rgba(230,248,250,${0.2 + r * 0.05})`; c.lineWidth = 1.5 + r * 0.4; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * w, y + Math.sin(i * 0.9 + t * 1.6 + r * 2) * h * 0.007 * (1 + r * 0.4)); c.stroke(); }
  for (const [x, y, s] of [[0.08, 0.5, 0.13], [0.42, 0.47, 0.1], [0.93, 0.49, 0.11]]) galley(c, x * w, y * h, h * s, x < 0.5 ? "#b3312c" : D.col, t + x * 9, x < 0.5 ? 1 : -1);
  const dx = dusmanX(D.donuk != null ? D.donuk : t, D.hiz) * w, dy = h * 0.62, b = D.bit === 1 ? k01((t - D.bitT) / 2.6) : 0, S = Math.min(h * 0.36, w * 0.24);
  c.save(); c.beginPath(); c.rect(0, 0, w, dy + S * 0.25); c.clip(); galley(c, dx, dy + b * S * 0.7, S, D.col, t, -1, { sink: b, alpha: 1 - b * 0.4 }); const hs = 1 - D.can / D.max; for (let i = 0; i < 12 * hs; i++) { const v = (t * 0.4 + rs(i)) % 1; O(c, `rgba(50,45,45,${0.45 * (1 - v)})`, dx + (rs(i + 3) - 0.5) * S * 0.7, dy - v * S * 0.9, S * 0.05 * (1 + v * 2)); if (i % 3 === 0) O(c, "#ff8a2a", dx + (rs(i + 3) - 0.5) * S * 0.7, dy - S * 0.1 + b * S * 0.6, S * 0.03, S * (0.06 + 0.02 * Math.sin(t * 12 + i))); } c.restore();
  const bx = w * 0.24, by = h * 0.82; galley(c, bx, by, S * 1.35, D.biz || "#b3312c", t, 1);
  // nişan
  if (!D.bit) { const cx = w * 0.72, r = S * 0.34; c.strokeStyle = "rgba(255,226,140,.95)"; c.lineWidth = 3; c.setLineDash([r * 0.4, r * 0.24]); c.lineDashOffset = -t * 14; c.beginPath(); c.arc(cx, dy - S * 0.12, r, 0, TAU); c.stroke(); c.setLineDash([]); for (const [a, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.beginPath(); c.moveTo(cx + a * r * 0.75, dy - S * 0.12 + q * r * 0.75); c.lineTo(cx + a * r * 1.25, dy - S * 0.12 + q * r * 1.25); c.stroke(); } }
  if (D.atis) atisCiz(c, h, t - D.atis.t0, bx + S * 0.8, by - S * 0.12, D.atis.ok ? dx : w * 0.72, D.atis.ok ? dy - S * 0.12 : dy + S * 0.2, D.atis.ok, h * 0.2);
}
// meydan: hat 0 (bozgun) – 1 (zafer)
// kalabalık ordu: her asker sekiz karelik hazır resimden yürür
const AK = new Map();
export function askerR(c, s, renk, o) {
  const d = Math.min(3, c.getTransform().d || 1), f = Math.floor(o.t * 9 / TAU * 8) & 7, k = [Math.round(s * 2), renk, o.cult, o.walk, o.silah, f, d].join(); let r = AK.get(k);
  if (!r) { if (AK.size > 260) AK.clear(); r = document.createElement("canvas"); r.width = Math.ceil(s * 1.7 * d); r.height = Math.ceil(s * 2 * d); const g = r.getContext("2d"); g.scale(d, d); g.translate(s * 0.85, s * 1.7); asker(g, 0, 0, s, renk, { ...o, t: f / 8 * TAU / 9 }); AK.set(k, r); }
  c.drawImage(r, -s * 0.85, -s * 1.7, r.width / d, r.height / d);
}
export function meydan(c, w, h, t, D) {
  const g = h * 0.5; c.fillStyle = lin(c, 0, g, [0, "#6aa4c8"], [1, "#f2e2b4"]); c.fillRect(0, 0, w, g); c.fillStyle = "#8ba06a"; c.beginPath(); c.moveTo(0, g + 4); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * w, g - h * 0.05 * (1 + Math.sin(i * 0.45))); c.lineTo(w, g + 4); c.fill(); c.fillStyle = lin(c, g, h, [0, "#a9ae62"], [1, "#5a6a34"]); c.fillRect(0, g, w, h - g);
  const X = w * (0.2 + D.hat * 0.6), L = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const y = h * (0.6 + r * 0.095), s = h * (0.15 + r * 0.022), a = w * 0.05; L.push([y, s, X - a * (i + 0.45) - r * 7, 1, r, i], [y, s, X + a * (i + 0.45) + r * 7, -1, r, i]); }
  L.sort((p, q) => p[0] - q[0]);
  for (const [y, s, x, d, r, i] of L) { if (x < -s || x > w + s) continue; const k = i < 2 ? 1 : 0.4, kac = D.bit && (D.bit === 1) === (d < 0) ? (t - D.bitT) * w * 0.32 : 0; c.save(); c.translate(x + Math.sin(t * 7 + i * 2 + r) * s * 0.05 * k - d * kac, y); c.scale(kac ? -d : d, 1); askerR(c, s, d > 0 ? D.biz || (r % 2 ? "#a8282e" : "#234a86") : D.col, { cult: d > 0 ? "osm" : D.cult, t: t + rs(i + r * 7), walk: D.bit ? 1 : 0.6, silah: i < 2 ? "kilic" : "mizrak" }); c.restore(); if (i === 4 && r % 2) banner(c, x, y - s * 0.8, s * 0.6, d > 0 ? D.biz || "#b3312c" : D.col, t, d > 0 ? "osm" : D.cult); }
  for (let i = 0; i < 26; i++) { const v = (t * 0.7 + rs(i)) % 1; O(c, `rgba(214,196,150,${0.3 * (1 - v)})`, X + (rs(i + 2) - 0.5) * w * 0.26, h * (0.64 + rs(i + 5) * 0.32) - v * h * 0.08, h * (0.02 + v * 0.045)); }
  if (!D.bit) for (let i = 0; i < 5; i++) { const q = (t * 3 + i * 0.37) % 1; if (q < 0.35) { c.strokeStyle = `rgba(255,245,200,${1 - q / 0.35})`; c.lineWidth = 2.5; const x = X + (rs(i + Math.floor(t * 3)) - 0.5) * w * 0.07, y = h * (0.55 + rs(i + 9) * 0.32), r = h * 0.03; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x + r, y); c.moveTo(x, y - r); c.lineTo(x, y + r); c.stroke(); } }
}

// ============================================================ salon göstergeleri anlatır (1.30): hazine sandığı, güller, nöbetçiler, tuğlar
export function salonHal(c, w, h, t, S) {
  const { x, fy, dw, dh } = kapiYeri(w, h), u = dh / 200, dar = w < h;
  // şan: altın alemli tuğlar
  const nt = S.s > 74 ? 3 : S.s > 48 ? 2 : S.s > 22 ? 1 : 0;
  for (const d of [-1, 1]) for (let i = 0; i < Math.min(nt, dar ? 2 : 3); i++) { const px = x + d * (dw * 1.2 + i * 17 * u), py = fy + 12 * u, H = (136 - i * 14) * u; c.fillStyle = "#8a5a24"; c.fillRect(px - 1.6 * u, py - H, 3.2 * u, H); c.fillStyle = i % 2 ? "#a8202c" : "#1d1a22"; for (let q = 0; q < 5; q++) { const s = Math.sin(t * 1.6 + q * 0.5 + i) * 2.5 * u; c.beginPath(); c.moveTo(px + (q - 2) * 1.6 * u, py - H + 8 * u); c.quadraticCurveTo(px + (q - 2) * 4 * u, py - H + 26 * u, px + (q - 2) * 3 * u + s, py - H + (46 + (q % 2) * 5) * u); c.lineTo(px + (q - 2) * 3 * u + s + 3 * u, py - H + 42 * u); c.quadraticCurveTo(px + (q - 2) * 4 * u + 3 * u, py - H + 24 * u, px + (q - 2) * 1.6 * u + 2 * u, py - H + 8 * u); c.fill(); } O(c, "#c98d1c", px, py - H, 6 * u); O(c, "#ffdf80", px - 1.5 * u, py - H - 1.5 * u, 3 * u); }
  // ordu: güçlendikçe nöbetçi çoğalır
  const na = S.o > 78 ? 3 : S.o > 60 ? 2 : S.o > 42 ? 1 : 0; if (!dar) for (const d of [-1, 1]) for (let i = na - 1; i >= 0; i--) { const px = x + d * (dw * 0.5 + (128 + i * 34) * u), py = fy + 22 * u; person(c, px, py, 108 * u, { t: t * 0.25 + i, act: "stand", dir: -d, robe: i % 2 ? "#7a1f2b" : "#234a86", hat: "bork", sash: "#c9a24a", seed: d * 5 + i, kal: true }); c.strokeStyle = "#6a4726"; c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(px + d * 14 * u, py); c.lineTo(px + d * 14 * u, py - 122 * u); c.stroke(); P(c, "#dfe6ec", [px + d * 14 * u - 4 * u, py - 120 * u], [px + d * 14 * u, py - 138 * u], [px + d * 14 * u + 4 * u, py - 120 * u]); }
  // hazine: sandık ve altın yığını (boşken kapak kapalı, örümcek ağı)
  { const px = x - dw * (dar ? 1.0 : 1.12), py = fy + (dar ? 92 : 62) * u, s = 46 * u, n = Math.round(S.p / 100 * 26); O(c, "rgba(0,0,0,.3)", px, py + 2 * u, s * 0.9, s * 0.16); const ac = S.p > 22;
    if (ac) { P(c, "#5a2f12", [px - s * 0.5, py - s * 0.44], [px - s * 0.44, py - s * 0.86], [px + s * 0.44, py - s * 0.86], [px + s * 0.5, py - s * 0.44]); P(c, "#3a1c0a", [px - s * 0.43, py - s * 0.46], [px - s * 0.38, py - s * 0.8], [px + s * 0.38, py - s * 0.8], [px + s * 0.43, py - s * 0.46]); for (let i = 0; i < Math.min(14, n); i++) O(c, i % 2 ? "#ffd766" : "#e2a92e", px + (rs(i) - 0.5) * s * 0.78, py - s * 0.46 - rs(i + 4) * s * 0.1 - S.p / 100 * s * 0.12, s * 0.1, s * 0.055); }
    c.fillStyle = "#7a4218"; c.fillRect(px - s * 0.5, py - s * 0.46, s, s * 0.46); c.fillStyle = "#d9a53a"; for (const q of [-0.5, -0.05, 0.42]) c.fillRect(px + q * s, py - s * 0.46, s * 0.08, s * 0.46);
    if (!ac) { c.fillStyle = "#6a3814"; c.beginPath(); c.moveTo(px - s * 0.52, py - s * 0.44); c.quadraticCurveTo(px, py - s * 0.86, px + s * 0.52, py - s * 0.44); c.fill(); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = u; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(px + s * 0.5, py - s * 0.46); c.lineTo(px + s * (0.5 - i * 0.11), py - s * (0.1 + (3 - i) * -0.02)); } c.arc(px + s * 0.5, py - s * 0.46, s * 0.2, Math.PI * 0.5, Math.PI * 0.95); c.stroke(); }
    for (let i = 14; i < n; i++) O(c, i % 2 ? "#ffd766" : "#dca22a", px + (rs(i) - 0.5) * s * 1.7, py + (rs(i + 5) - 0.2) * s * 0.18, s * 0.1, s * 0.05); if (ac) { const g = (t * 0.7) % 1; if (g < 0.35) { c.strokeStyle = `rgba(255,255,230,${1 - g / 0.35})`; c.lineWidth = 1.6 * u; const a = px - s * 0.12, b = py - s * 0.62; c.beginPath(); c.moveTo(a - 6 * u, b); c.lineTo(a + 6 * u, b); c.moveTo(a, b - 6 * u); c.lineTo(a, b + 6 * u); c.stroke(); } } }
  // halk: gül sepeti; sevgi azsa solar
  { const px = x + dw * (dar ? 1.0 : 1.12), py = fy + (dar ? 92 : 62) * u, s = 44 * u, n = Math.round(3 + S.h / 100 * 15), sol = S.h < 25; O(c, "rgba(0,0,0,.3)", px, py + 2 * u, s * 0.7, s * 0.14); for (let i = 0; i < n; i++) { const a = -Math.PI * (0.12 + 0.76 * (i + 0.5) / n), r = s * (0.42 + rs(i + 2) * 0.38), gx = px + Math.cos(a) * r * 0.95, gy = py - s * 0.36 + Math.sin(a) * r * 0.85 + (sol ? s * 0.16 : 0); c.strokeStyle = sol ? "#7a6a3a" : "#2f7a45"; c.lineWidth = 1.8 * u; c.beginPath(); c.moveTo(px, py - s * 0.3); c.lineTo(gx, gy); c.stroke(); O(c, sol ? "#8a5a4a" : ["#d8344a", "#ef6a7c", "#fff0e6"][i % 3], gx, gy, s * 0.105); O(c, "rgba(90,10,24,.45)", gx + u, gy, s * 0.045); } P(c, "#a87236", [px - s * 0.44, py - s * 0.4], [px + s * 0.44, py - s * 0.4], [px + s * 0.32, py], [px - s * 0.32, py]); c.strokeStyle = "#7a4c1c"; c.lineWidth = 1.6 * u; c.beginPath(); for (const q of [0.3, 0.2, 0.1]) { c.moveTo(px - s * (0.32 + q * 0.3), py - s * q); c.lineTo(px + s * (0.32 + q * 0.3), py - s * q); } c.stroke(); }
}
// gagasında hediye taşıyan beyaz güvercin
export function guvercin(c, x, y, s, t, id) {
  const k = Math.sin(t * 13); c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.save(); c.globalCompositeOperation = "screen"; isik(c, 0, 6, 92, "255,226,150", 0.55 + Math.sin(t * 5) * 0.12); c.restore();
  const kanat = (r, d) => { c.fillStyle = r; c.beginPath(); c.moveTo(-14, -6); c.quadraticCurveTo(-34 + d, -20 - k * 40, -46 + d, -20 - k * 58); c.quadraticCurveTo(-2 + d, -22 - k * 34, 14, -6); c.closePath(); c.fill(); };
  kanat("#cfd6e2", 12); P(c, "#e6eaf2", [-24, 0], [-56, -8], [-52, 2], [-58, 10], [-24, 8]); O(c, "#fbfcff", 0, 2, 28, 14); O(c, "#fbfcff", 26, -8, 11, 10); P(c, "#e89a3a", [35, -9], [46, -5], [35, -3]); O(c, "#26222c", 29, -10, 2); kanat("#ffffff", 0);
  c.strokeStyle = "#a8202c"; c.lineWidth = 2; c.beginPath(); c.moveTo(43, -5); c.lineTo(38, 22); c.stroke(); simge(c, id, 38, 46, 50, t); c.restore();
}
