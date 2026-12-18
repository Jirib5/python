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
export function archPath(ctx, x, y, w, h) {
  const r = h * 0.32;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y + r * 0.2, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y + r * 0.2, x + w, y + r);
  ctx.lineTo(x + w, y + h); ctx.closePath();
}

// Çini şeridi
export function tiles(ctx, x, y, w, h, dim) {
  ctx.fillStyle = shade("#f1ebe0", dim); ctx.fillRect(x, y, w, h);
  const s = h / 2;
  for (let i = 0; i * s < w + s; i++) for (let j = 0; j < 2; j++) {
    const cx = x + i * s + s / 2, cy = y + j * s + s / 2;
    ctx.fillStyle = shade((i + j) % 2 ? "#1f5f9a" : "#2a8f9a", dim);
    ctx.beginPath(); ctx.ellipse(cx, cy, s * 0.36, s * 0.36, Math.PI / 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade("#c0392b", dim);
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.12, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = shade("#1f5f9a", dim);
  ctx.fillRect(x, y, w, Math.max(2, h * 0.06)); ctx.fillRect(x, y + h - Math.max(2, h * 0.06), w, Math.max(2, h * 0.06));
}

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

// ---------- figürler
export function drawFigure(ctx, x, y, s, look, seated = true) {
  const bodyH = s * (seated ? 1.1 : 1.6), bodyW = s * 0.8;
  // gövde (kaftan): dar omuz, ince bel, aşağı doğru hafifçe açılan etek
  ctx.fillStyle = look.robe;
  ctx.beginPath();
  ctx.moveTo(x - bodyW * 0.3, y - bodyH);
  ctx.lineTo(x + bodyW * 0.3, y - bodyH);
  ctx.quadraticCurveTo(x + bodyW * 0.3, y - bodyH * 0.55, x + bodyW * 0.25, y - bodyH * 0.45);
  ctx.lineTo(x + bodyW * 0.42, y);
  ctx.lineTo(x - bodyW * 0.42, y);
  ctx.lineTo(x - bodyW * 0.25, y - bodyH * 0.45);
  ctx.quadraticCurveTo(x - bodyW * 0.3, y - bodyH * 0.55, x - bodyW * 0.3, y - bodyH);
  ctx.fill();
  ctx.strokeStyle = look.trim; ctx.lineWidth = Math.max(1, s * 0.05);
  ctx.beginPath(); ctx.moveTo(x, y - bodyH); ctx.lineTo(x, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - bodyW * 0.26, y - bodyH * 0.45); ctx.lineTo(x + bodyW * 0.26, y - bodyH * 0.45); ctx.stroke();
  // baş
  const hr = s * 0.2, hy = y - bodyH - hr * 0.85;
  ctx.fillStyle = "#e2b98f";
  ctx.beginPath(); ctx.arc(x, hy, hr, 0, Math.PI * 2); ctx.fill();
  if (look.head === "kavuk") {
    ctx.fillStyle = "#f4efe4";
    ctx.beginPath(); ctx.ellipse(x, hy - hr * 0.95, hr * 1.15, hr * 0.85, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = look.robe;
    ctx.beginPath(); ctx.ellipse(x, hy - hr * 1.55, hr * 0.38, hr * 0.42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = look.trim; ctx.fillRect(x - hr * 0.12, hy - hr * 1.6, hr * 0.24, hr * 0.5);
    if (look.plume) {
      // sorguç: tüy ve yakut
      ctx.fillStyle = look.plume;
      ctx.beginPath(); ctx.ellipse(x + hr * 0.35, hy - hr * 2.2, hr * 0.16, hr * 0.75, 0.35, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#b3122e"; ctx.beginPath(); ctx.arc(x + hr * 0.15, hy - hr * 1.45, hr * 0.17, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = Math.max(1, hr * 0.06); ctx.stroke();
    }
  } else if (look.head === "hotoz") {
    ctx.fillStyle = look.trim;
    ctx.beginPath(); ctx.moveTo(x - hr * 0.8, hy - hr * 0.5); ctx.lineTo(x - hr * 0.5, hy - hr * 2.1); ctx.lineTo(x + hr * 0.5, hy - hr * 2.1); ctx.lineTo(x + hr * 0.8, hy - hr * 0.5); ctx.fill();
    ctx.fillStyle = "rgba(250,245,235,.55)";
    ctx.beginPath(); ctx.moveTo(x - hr * 0.5, hy - hr * 2); ctx.quadraticCurveTo(x - hr * 1.6, hy, x - hr * 1.2, y - bodyH * 0.5); ctx.lineTo(x - hr * 0.7, y - bodyH * 0.6); ctx.quadraticCurveTo(x - hr, hy, x - hr * 0.3, hy - hr * 1.9); ctx.fill();
    ctx.fillStyle = "#b8324a"; ctx.beginPath(); ctx.arc(x, hy - hr * 1.3, hr * 0.18, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = look.trim;
    ctx.beginPath(); ctx.ellipse(x, hy - hr * 0.65, hr * 0.95, hr * 0.5, 0, Math.PI, 0); ctx.fill();
  }
}

export function drawPortrait(cv, look, m) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = cv.clientWidth || 64, h = cv.clientHeight || 76;
  cv.width = w * dpr; cv.height = h * dpr;
  const ctx = cv.getContext("2d"); if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#4a1420"); g.addColorStop(1, "#1d0609");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  drawFigure(ctx, w / 2, h * 1.04, h * 0.5, look, true);
}

// ---------- oda (Bugün ekranı)
export function drawRoom(ctx, w, h, m, opt = {}) {
  const dl = daylight(m), lit = 0.45 + 0.55 * dl;
  // duvar
  const wall = ctx.createLinearGradient(0, 0, 0, h);
  wall.addColorStop(0, shade("#6b2430", lit)); wall.addColorStop(1, shade("#3c121a", lit));
  ctx.fillStyle = wall; ctx.fillRect(0, 0, w, h);
  // kalem işi bordür
  ctx.fillStyle = shade("#c9a24a", lit * 0.9); ctx.fillRect(0, h * 0.07, w, Math.max(2, h * 0.012));
  for (let i = 0; i < w; i += 18) { ctx.beginPath(); ctx.arc(i + 9, h * 0.05, 3, 0, Math.PI * 2); ctx.fill(); }
  // pencere
  const ww = w * 0.46, wh = h * 0.56, wx = (w - ww) / 2, wy = h * 0.12;
  ctx.save(); archPath(ctx, wx, wy, ww, wh); ctx.clip();
  drawSky(ctx, wx, wy, ww, wh, m);
  drawHills(ctx, wx, wy + wh * 0.35, ww, wh * 0.65, m);
  ctx.restore();
  // kafes ve çerçeve
  ctx.strokeStyle = shade("#2a120c", 1); ctx.lineWidth = Math.max(2, w * 0.006);
  ctx.save(); archPath(ctx, wx, wy, ww, wh); ctx.clip();
  ctx.globalAlpha = 0.35;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(wx + (ww * i) / 4, wy); ctx.lineTo(wx + (ww * i) / 4, wy + wh); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(wx, wy + wh * 0.55); ctx.lineTo(wx + ww, wy + wh * 0.55); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = shade("#c9a24a", lit); ctx.lineWidth = Math.max(3, w * 0.012);
  archPath(ctx, wx, wy, ww, wh); ctx.stroke();
  // pencereden düşen ışık
  if (dl > 0.1) {
    const beam = ctx.createLinearGradient(0, wy + wh, 0, h);
    beam.addColorStop(0, `rgba(255,236,190,${0.18 * dl})`); beam.addColorStop(1, "rgba(255,236,190,0)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx + ww * 1.3, h); ctx.lineTo(wx - ww * 0.3, h); ctx.fill();
  }
  // çini
  tiles(ctx, 0, h * 0.7, w, h * 0.12, lit);
  // sedir
  ctx.fillStyle = shade("#8e1f2e", lit); ctx.fillRect(0, h * 0.8, w, h * 0.2);
  ctx.fillStyle = shade("#b8324a", lit);
  for (let i = 0; i < 5; i++) {
    const cx = w * (0.12 + i * 0.19);
    ctx.beginPath(); ctx.ellipse(cx, h * 0.8, w * 0.07, h * 0.06, 0, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = shade("#c9a24a", lit); ctx.fillRect(0, h * 0.8, w, Math.max(2, h * 0.01));
  // kandil
  const lx = w * 0.84, ly = h * 0.3;
  ctx.strokeStyle = shade("#c9a24a", lit); ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - h * 0.04); ctx.stroke();
  // cam kandil: altın kapak, şişkin gövde, alt püskül
  const lr = Math.max(6, w * 0.022);
  ctx.fillStyle = shade("#c9a24a", lit);
  ctx.fillRect(lx - lr * 0.5, ly - h * 0.04 - lr * 0.3, lr, lr * 0.35);
  ctx.fillStyle = shade("#3f7f8a", lit * 0.9);
  ctx.beginPath(); ctx.moveTo(lx - lr * 0.5, ly - h * 0.04); ctx.quadraticCurveTo(lx - lr * 1.3, ly, lx, ly + lr * 0.9); ctx.quadraticCurveTo(lx + lr * 1.3, ly, lx + lr * 0.5, ly - h * 0.04); ctx.fill();
  ctx.strokeStyle = shade("#c9a24a", lit); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(lx, ly + lr * 0.9); ctx.lineTo(lx, ly + lr * 1.6); ctx.stroke();
  nightVeil(ctx, w, h, m, opt.asleep ? 0.75 : 0.55);
  if (dl < 0.7 && !opt.asleep) {
    const a = (0.7 - dl) / 0.7;
    lampGlow(ctx, lx, ly, Math.max(w, h) * 0.5, a);
    ctx.fillStyle = `rgba(255,220,140,${a})`; ctx.beginPath(); ctx.arc(lx, ly, 3.5, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- bahçe
export function drawGarden(ctx, w, h, m) {
  const dl = daylight(m), k = 0.35 + 0.65 * dl;
  const horizon = h * 0.5;
  drawSky(ctx, 0, 0, w, horizon, m);
  drawHills(ctx, 0, horizon * 0.35, w, horizon * 0.65, m);
  // saray duvarı, revaklı
  const wy = horizon * 0.86, wh = horizon * 0.2;
  ctx.fillStyle = shade("#d9c7a5", k); ctx.fillRect(0, wy, w, wh);
  ctx.fillStyle = shade("#6b2430", k);
  const n = Math.max(5, Math.round(w / 60)), aw = w / n;
  for (let i = 0; i < n; i++) { archPath(ctx, i * aw + aw * 0.18, wy + wh * 0.25, aw * 0.64, wh * 0.75); ctx.fill(); }
  ctx.fillStyle = shade("#a8352f", k); ctx.fillRect(0, wy - wh * 0.12, w, wh * 0.14);
  // çimen
  const grass = ctx.createLinearGradient(0, horizon, 0, h);
  grass.addColorStop(0, shade("#4f7a3a", k)); grass.addColorStop(1, shade("#2f4f24", k));
  ctx.fillStyle = grass; ctx.fillRect(0, horizon, w, h - horizon);
  // yol
  ctx.fillStyle = shade("#d8c49a", k);
  ctx.beginPath(); ctx.moveTo(w * 0.44, horizon); ctx.lineTo(w * 0.56, horizon); ctx.lineTo(w * 0.86, h); ctx.lineTo(w * 0.14, h); ctx.fill();
  ctx.strokeStyle = shade("#b9a37a", k); ctx.lineWidth = 1;
  for (let i = 1; i < 7; i++) { const y = horizon + (h - horizon) * (i / 7) ** 1.4; ctx.beginPath(); ctx.moveTo(w * 0.5 - (w * 0.06 + w * 0.3 * (y - horizon) / (h - horizon)), y); ctx.lineTo(w * 0.5 + (w * 0.06 + w * 0.3 * (y - horizon) / (h - horizon)), y); ctx.stroke(); }
  // serviler
  const cypress = (x, base, ht) => {
    ctx.fillStyle = shade("#1d3b24", k);
    ctx.beginPath(); ctx.moveTo(x, base - ht);
    ctx.quadraticCurveTo(x + ht * 0.13, base - ht * 0.55, x + ht * 0.07, base);
    ctx.lineTo(x - ht * 0.07, base);
    ctx.quadraticCurveTo(x - ht * 0.13, base - ht * 0.55, x, base - ht); ctx.fill();
    ctx.fillStyle = shade("#2c5233", k);
    ctx.beginPath(); ctx.moveTo(x, base - ht); ctx.quadraticCurveTo(x - ht * 0.11, base - ht * 0.5, x - ht * 0.05, base); ctx.lineTo(x, base); ctx.fill();
  };
  cypress(w * 0.06, h * 0.86, h * 0.62); cypress(w * 0.18, h * 0.72, h * 0.44);
  cypress(w * 0.94, h * 0.86, h * 0.62); cypress(w * 0.82, h * 0.72, h * 0.44);
  // nar ağaçları (meyveli)
  const u = Math.min(w, h) / 100;
  for (const fx of [0.3, 0.7]) {
    const tx = w * fx, ty = h * 0.6;
    ctx.fillStyle = shade("#4a3020", k); ctx.fillRect(tx - u, ty, 2 * u, h * 0.09);
    ctx.fillStyle = shade("#3e5f2c", k); ctx.beginPath(); ctx.ellipse(tx, ty - u, 10 * u, 6.5 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade("#4f7436", k); ctx.beginPath(); ctx.ellipse(tx - 3 * u, ty - 3 * u, 6 * u, 4 * u, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade("#b8322c", k);
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(tx + Math.cos(i * 1.7) * 7 * u, ty - u + Math.sin(i * 2.3) * 3.5 * u, 1.4 * u, 0, Math.PI * 2); ctx.fill(); }
  }
  // güz gülleri
  for (let i = 0; i < 6; i++) {
    const px = w * (0.04 + i * 0.035), py = h * (0.9 + (i % 2) * 0.035);
    for (const [x, col] of [[px, "#c2364a"], [w - px, "#e6b44c"]]) {
      ctx.fillStyle = shade("#2f4a22", k); ctx.beginPath(); ctx.ellipse(x, py, 2.8 * u, 1.9 * u, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shade(col, k); ctx.beginPath(); ctx.arc(x, py - u, 1.3 * u, 0, Math.PI * 2); ctx.fill();
    }
  }
  // havuz ve fıskiye
  const cx = w * 0.5, cy = h * 0.72;
  ctx.fillStyle = "rgba(20,30,20,.3)"; ctx.beginPath(); ctx.ellipse(cx, cy + u, w * 0.19, h * 0.07, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade("#e4ddd0", k); ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.19, h * 0.07, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade("#3f6f8f", k); ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.165, h * 0.055, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.beginPath(); ctx.ellipse(cx - w * 0.04, cy - h * 0.015, w * 0.06, h * 0.012, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade("#e4ddd0", k); ctx.fillRect(cx - 1.4 * u, cy - h * 0.12, 2.8 * u, h * 0.12);
  ctx.beginPath(); ctx.ellipse(cx, cy - h * 0.12, 4 * u, 1.4 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(220,235,245,.8)"; ctx.lineWidth = Math.max(1, 0.6 * u);
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx, cy - h * 0.13); ctx.quadraticCurveTo(cx + d * 5 * u, cy - h * 0.19, cx + d * 8 * u, cy - h * 0.12); ctx.stroke(); }
  nightVeil(ctx, w, h, m);
  if (dl < 0.5) {
    const a = (0.5 - dl) / 0.5;
    for (const lx of [0.3, 0.7]) lampGlow(ctx, w * lx, horizon * 0.98, Math.max(w, h) * 0.2, a);
  }
}

// ---------- akşam sofrası
export function drawDinner(ctx, w, h, m, people = {}) {
  const lit = 0.7 + 0.3 * daylight(m);
  ctx.fillStyle = shade("#5a1a24", lit); ctx.fillRect(0, 0, w, h);
  // pencereler
  for (const fx of [0.14, 0.86]) {
    const ww = w * 0.16, wh = h * 0.34, wx = w * fx - ww / 2, wy = h * 0.06;
    ctx.save(); archPath(ctx, wx, wy, ww, wh); ctx.clip(); drawSky(ctx, wx, wy, ww, wh, m); ctx.restore();
    ctx.strokeStyle = shade("#c9a24a", lit); ctx.lineWidth = 3; archPath(ctx, wx, wy, ww, wh); ctx.stroke();
  }
  // ocak / niş
  ctx.fillStyle = shade("#3a0f17", lit); archPath(ctx, w * 0.42, h * 0.08, w * 0.16, h * 0.3); ctx.fill();
  ctx.strokeStyle = shade("#c9a24a", lit); ctx.lineWidth = 2; archPath(ctx, w * 0.42, h * 0.08, w * 0.16, h * 0.3); ctx.stroke();
  tiles(ctx, 0, h * 0.4, w, h * 0.09, lit);
  // sedir
  ctx.fillStyle = shade("#8e1f2e", lit); ctx.fillRect(0, h * 0.49, w, h * 0.16);
  ctx.fillStyle = shade("#c9a24a", lit); ctx.fillRect(0, h * 0.49, w, 2);
  // halı
  ctx.fillStyle = shade("#7a2230", lit); ctx.fillRect(0, h * 0.65, w, h * 0.35);
  ctx.strokeStyle = shade("#d0a656", lit); ctx.lineWidth = 2; ctx.strokeRect(w * 0.04, h * 0.68, w * 0.92, h * 0.3);
  // insanlar
  const s = Math.min(w, h) * 0.17;
  if (people.anne) drawFigure(ctx, w * 0.27, h * 0.7, s, people.anne);
  if (people.baba) drawFigure(ctx, w * 0.73, h * 0.7, s, people.baba);
  // sini
  const cx = w * 0.5, cy = h * 0.8;
  ctx.fillStyle = shade("#3a1a0e", lit); ctx.fillRect(cx - w * 0.06, cy, w * 0.12, h * 0.12);
  ctx.fillStyle = shade("#b8742e", lit); ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.25, h * 0.08, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade("#d9963f", lit); ctx.beginPath(); ctx.ellipse(cx, cy - 2, w * 0.22, h * 0.065, 0, 0, Math.PI * 2); ctx.fill();
  const dish = (dx, dy, r, c) => { ctx.fillStyle = shade("#f2ece0", lit); ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r, r * 0.45, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = shade(c, lit); ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy - 1, r * 0.7, r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); };
  const u = w * 0.04;
  dish(-u * 2.6, 0, u * 1.1, "#e7d9a8"); dish(0, -u * 0.4, u * 1.3, "#9a4a24"); dish(u * 2.6, 0, u * 1.1, "#c9302c"); dish(-u, u * 0.9, u * 0.8, "#6f8f3a"); dish(u * 1.2, u * 0.9, u * 0.8, "#e0b040");
  // şamdanlar
  const candles = [[0.08, 0.6], [0.92, 0.6]];
  for (const [fx, fy] of candles) {
    ctx.fillStyle = shade("#b8893a", lit); ctx.fillRect(w * fx - 3, h * fy - h * 0.1, 6, h * 0.1);
    ctx.fillStyle = "#f6ecd0"; ctx.fillRect(w * fx - 2, h * fy - h * 0.15, 4, h * 0.05);
  }
  const dark = 1 - daylight(m);
  if (dark > 0.05) { ctx.fillStyle = `rgba(14,6,20,${dark * 0.45})`; ctx.fillRect(0, 0, w, h); }
  for (const [fx, fy] of candles) {
    lampGlow(ctx, w * fx, h * fy - h * 0.16, Math.max(w, h) * 0.32, 0.6 + 0.4 * dark);
    ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.ellipse(w * fx, h * fy - h * 0.165, 2.5, 5, 0, 0, Math.PI * 2); ctx.fill();
  }
  lampGlow(ctx, cx, cy - h * 0.1, Math.max(w, h) * 0.4, 0.35 + 0.4 * dark);
}

// Tuvali kutusunun boyuna getirip verilen çizimi yapar.
export function paint(cv, fn) {
  if (!cv) return;
  const box = cv.getBoundingClientRect();
  const w = Math.max(1, Math.round(box.width)), h = Math.max(1, Math.round(box.height));
  if (w < 4 || h < 4) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  const ctx = cv.getContext && cv.getContext("2d"); if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  fn(ctx, w, h);
}
