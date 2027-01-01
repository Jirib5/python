// Tuval çizimleri: saate göre gökyüzü, oda penceresi, bahçe, sofra, portreler.
import { posmod } from "./util.js";

// ---------- renk yardımcıları
export const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const shade = (h, k) => css(hex(h).map(v => v * k));

function keyed(keys, m) {
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, a] = keys[i], [fb, b] = keys[i + 1];
    if (m >= fa && m <= fb) return mixA(hex(a), hex(b), (m - fa) / (fb - fa || 1));
  }
  return hex(keys[0][1]);
}
const SKY_TOP = [[0, "#070b22"], [300, "#121a44"], [360, "#2f4a86"], [480, "#5f97d0"], [720, "#4f8fd6"], [1020, "#5f8fc4"], [1110, "#3a4c86"], [1170, "#20285a"], [1260, "#0c1233"], [1440, "#070b22"]];
const SKY_BOT = [[0, "#141a3d"], [300, "#3a3060"], [360, "#f0a067"], [450, "#f4d6b0"], [720, "#cfe4f2"], [1020, "#f2d9a6"], [1110, "#f0864a"], [1170, "#7a3f5a"], [1260, "#1e2250"], [1440, "#141a3d"]];

// Güneşin doğuşu ve batışı mevsime göre kayar (mevsimart.js her gün ayarlar). Renk tabloları
// 06:15 doğan, 18:45 batan bir güne göre yazıldı; saat bu güne göre esnetilir.
export const SUN_T = { rise: 375, set: 1125 };
const REF_R = 375, REF_S = 1125;
export function sunWarp(m) {
  const r = SUN_T.rise, s = SUN_T.set;
  if (m < r) return m * REF_R / r;
  if (m < s) return REF_R + (m - r) * (REF_S - REF_R) / (s - r);
  return REF_S + (m - s) * (1440 - REF_S) / (1440 - s);
}
// 0 gece … 1 tam gündüz
export function daylight(m) {
  m = sunWarp(m);
  if (m < 300 || m >= 1260) return 0;
  if (m < 450) return (m - 300) / 150;
  if (m < 1050) return 1;
  return 1 - (m - 1050) / 210;
}

// Sabit tohumlu yıldızlar
const STARS = Array.from({ length: 70 }, (_, i) => {
  const s = Math.sin(i * 127.1) * 43758.5453;
  const r = s - Math.floor(s), q = Math.sin(i * 311.7) * 9631.3;
  return [r, q - Math.floor(q), 0.4 + ((i * 7) % 10) / 14];
});

export function drawSky(ctx, x, y, w, h, m) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, css(keyed(SKY_TOP, sunWarp(m))));
  g.addColorStop(1, css(keyed(SKY_BOT, sunWarp(m))));
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const dl = daylight(m);
  if (dl < 0.6) {
    const a = (0.6 - dl) / 0.6;
    for (const [sx, sy, sz] of STARS) {
      ctx.fillStyle = `rgba(255,248,225,${a * sz * 0.9})`;
      ctx.fillRect(x + sx * w, y + sy * h * 0.75, sz * 1.6, sz * 1.6);
    }
  }
  // güneş
  if (m > 320 && m < 1180) {
    const t = (m - 320) / 860;
    const sx = x + w * (0.08 + 0.84 * t), sy = y + h * (0.95 - 0.8 * Math.sin(Math.PI * t));
    const r = Math.max(6, Math.min(w, h) * 0.05);
    const glow = ctx.createRadialGradient(sx, sy, r * 0.5, sx, sy, r * 4);
    glow.addColorStop(0, "rgba(255,236,180,.55)"); glow.addColorStop(1, "rgba(255,236,180,0)");
    ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = t < 0.15 || t > 0.85 ? "#ffc27a" : "#fff3cf";
    ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
  }
  // ay
  const nt = posmod(m - 1170, 1440) / 600;
  if (nt >= 0 && nt <= 1) {
    const mx = x + w * (0.12 + 0.76 * nt), my = y + h * (0.9 - 0.7 * Math.sin(Math.PI * nt));
    const r = Math.max(5, Math.min(w, h) * 0.04);
    ctx.fillStyle = "rgba(245,240,220,.95)";
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = css(keyed(SKY_TOP, sunWarp(m)));
    ctx.beginPath(); ctx.arc(mx + r * 0.45, my - r * 0.2, r * 0.85, 0, Math.PI * 2); ctx.fill();
  }
}

// Kütahya: tepeler ve tepede kale
export function drawHills(ctx, x, y, w, h, m) {
  const k = 0.35 + 0.65 * daylight(m);
  ctx.fillStyle = shade("#7d8a9e", k);
  ctx.beginPath(); ctx.moveTo(x, y + h);
  for (let i = 0; i <= 20; i++) { const px = x + (w * i) / 20; ctx.lineTo(px, y + h * (0.45 + 0.12 * Math.sin(i * 0.9) + 0.06 * Math.sin(i * 2.3))); }
  ctx.lineTo(x + w, y + h); ctx.fill();
  // kale tepesi
  const cx = x + w * 0.62, top = y + h * 0.28;
  ctx.fillStyle = shade("#5d6a52", k);
  ctx.beginPath(); ctx.moveTo(x + w * 0.25, y + h);
  ctx.quadraticCurveTo(cx - w * 0.12, top + h * 0.05, cx, top + h * 0.06);
  ctx.quadraticCurveTo(cx + w * 0.14, top + h * 0.05, x + w * 0.98, y + h);
  ctx.fill();
  // kale duvarı ve kuleler
  ctx.fillStyle = shade("#8c7f6a", k);
  const wx = cx - w * 0.1, ww = w * 0.2, wy = top - h * 0.02, wh = h * 0.1;
  ctx.fillRect(wx, wy, ww, wh);
  const tw = ww / 9;
  for (let i = 0; i < 9; i += 2) ctx.fillRect(wx + i * tw, wy - wh * 0.25, tw, wh * 0.25);
  for (const f of [0, 0.5, 1]) ctx.fillRect(wx + ww * f - tw * 0.8, wy - wh * 0.5, tw * 1.6, wh * 1.5);
  // şehir: yamaçtaki evler
  ctx.fillStyle = shade("#b89a7a", k);
  for (let i = 0; i < 14; i++) {
    const hx = x + w * (0.05 + i * 0.065), hy = y + h * (0.74 + 0.08 * Math.sin(i * 1.7));
    ctx.fillRect(hx, hy, w * 0.035, h * 0.05);
    ctx.fillStyle = shade("#9a4a38", k);
    ctx.beginPath(); ctx.moveTo(hx - 2, hy); ctx.lineTo(hx + w * 0.0175, hy - h * 0.025); ctx.lineTo(hx + w * 0.035 + 2, hy); ctx.fill();
    ctx.fillStyle = shade("#b89a7a", k);
  }
  // minare
  const mx = x + w * 0.2, my = y + h * 0.5;
  ctx.fillStyle = shade("#d8cbb2", k);
  ctx.fillRect(mx, my, w * 0.012, h * 0.3);
  ctx.beginPath(); ctx.moveTo(mx - 2, my); ctx.lineTo(mx + w * 0.006, my - h * 0.08); ctx.lineTo(mx + w * 0.012 + 2, my); ctx.fill();
  if (daylight(m) < 0.4) {
    ctx.fillStyle = "rgba(255,200,110,.85)";
    for (let i = 0; i < 9; i++) ctx.fillRect(x + w * (0.07 + i * 0.1), y + h * (0.77 + 0.07 * Math.sin(i * 1.7)), 2.5, 2.5);
  }
}

// Sivri kemer yolu
export function lampGlow(ctx, x, y, r, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,210,130,${0.55 * a})`);
  g.addColorStop(0.4, `rgba(255,170,80,${0.22 * a})`);
  g.addColorStop(1, "rgba(255,160,60,0)");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function nightVeil(ctx, w, h, m, max = 0.62) {
  const a = (1 - daylight(m)) * max;
  if (a > 0.01) { ctx.fillStyle = `rgba(10,6,24,${a})`; ctx.fillRect(0, 0, w, h); }
}

// Tuvali kutusunun boyuna getirip verilen çizimi yapar.
export function paint(cv, fn) {
  if (!cv) return;
  const box = cv.getBoundingClientRect();
  const w = Math.max(1, Math.round(box.width)), h = Math.max(1, Math.round(box.height));
  if (w < 4 || h < 4) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ctx = cv.getContext && cv.getContext("2d"); if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  fn(ctx, w, h);
}
