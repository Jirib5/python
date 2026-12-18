// Yeni mekânların resimleri: ders odası, kütüphane, talim, ahır, hamam, avlu, selamlık.
import { daylight, drawSky, drawHills, archPath, tiles, lampGlow, nightVeil, shade, drawFigure } from "./art.js";

const R = (ctx, col, x, y, w, h) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
const E = (ctx, col, x, y, rx, ry) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, Math.max(rx, .5), Math.max(ry, .5), 0, 0, Math.PI * 2); ctx.fill(); };

// İç mekân zemini: duvar, kalem işi, çini, ahşap döşeme
function interior(ctx, w, h, m, wall = "#6b2430") {
  const lit = 0.45 + 0.55 * daylight(m);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, shade(wall, lit)); g.addColorStop(1, shade(wall, lit * 0.6));
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  R(ctx, shade("#c9a24a", lit * 0.9), 0, h * 0.07, w, Math.max(2, h * 0.012));
  return lit;
}
function windowArch(ctx, x, y, ww, wh, m, lit) {
  ctx.save(); archPath(ctx, x, y, ww, wh); ctx.clip();
  drawSky(ctx, x, y, ww, wh, m); drawHills(ctx, x, y + wh * 0.4, ww, wh * 0.6, m);
  ctx.restore();
  ctx.strokeStyle = shade("#c9a24a", lit); ctx.lineWidth = Math.max(2, ww * 0.04);
  archPath(ctx, x, y, ww, wh); ctx.stroke();
}
function floor(ctx, w, h, y, lit, col = "#5a3a22") {
  R(ctx, shade(col, lit), 0, y, w, h - y);
  ctx.strokeStyle = shade("#3a2414", lit); ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) { const yy = y + (h - y) * (i / 6) ** 1.3; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w, yy); ctx.stroke(); }
}
function rug(ctx, x, y, w, h, lit) {
  R(ctx, shade("#8a1f2a", lit), x, y, w, h);
  ctx.strokeStyle = shade("#d0a656", lit); ctx.lineWidth = 2; ctx.strokeRect(x + w * 0.04, y + h * 0.1, w * 0.92, h * 0.8);
  R(ctx, shade("#5a1018", lit), x + w * 0.1, y + h * 0.25, w * 0.8, h * 0.5);
}

// ---------- ders odası: rahleler, hoca minderi, pencere
export function drawClassroom(ctx, w, h, m, o = {}) {
  const lit = interior(ctx, w, h, m, "#5e2a2c");
  for (const fx of [0.18, 0.82]) windowArch(ctx, w * fx - w * 0.08, h * 0.13, w * 0.16, h * 0.36, m, lit);
  // yazı levhası
  R(ctx, shade("#1f3f3a", lit), w * 0.36, h * 0.14, w * 0.28, h * 0.16);
  ctx.strokeStyle = shade("#c9a24a", lit); ctx.lineWidth = 2; ctx.strokeRect(w * 0.36, h * 0.14, w * 0.28, h * 0.16);
  ctx.strokeStyle = shade("#e9dcb2", lit); ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(w * (0.39 + i * 0.075), h * 0.22); ctx.bezierCurveTo(w * (0.41 + i * 0.075), h * 0.17, w * (0.43 + i * 0.075), h * 0.27, w * (0.45 + i * 0.075), h * 0.21); ctx.stroke(); }
  tiles(ctx, 0, h * 0.52, w, h * 0.08, lit);
  floor(ctx, w, h, h * 0.6, lit);
  rug(ctx, w * 0.1, h * 0.66, w * 0.8, h * 0.3, lit);
  if (o.hoca) drawFigure(ctx, w * 0.5, h * 0.72, Math.min(w, h) * 0.17, o.hoca);
  // rahleler
  for (const fx of [0.3, 0.7]) {
    const x = w * fx, y = h * 0.86, s = Math.min(w, h) * 0.08;
    ctx.fillStyle = shade("#6a4020", lit);
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 0.7); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s * 0.3); ctx.fill();
    R(ctx, shade("#f1e6c8", lit), x - s * 0.6, y - s * 0.55, s * 1.2, s * 0.45);
  }
  nightVeil(ctx, w, h, m, 0.55);
  if (daylight(m) < 0.6) lampGlow(ctx, w * 0.5, h * 0.4, Math.max(w, h) * 0.5, 1 - daylight(m));
}

// ---------- kütüphane: raflar, kitaplar, okuma köşesi
export function drawLibrary(ctx, w, h, m) {
  const lit = interior(ctx, w, h, m, "#4e2626");
  const cols = ["#7a1f2b", "#2c4f7c", "#2f6b55", "#8a6a2c", "#5a3a6a", "#6e2a1a"];
  for (const [sx, sw] of [[0.04, 0.34], [0.62, 0.34]]) {
    R(ctx, shade("#3a2414", lit), w * sx, h * 0.12, w * sw, h * 0.6);
    for (let r = 0; r < 4; r++) {
      const sy = h * (0.15 + r * 0.145);
      R(ctx, shade("#6a4020", lit), w * sx, sy + h * 0.12, w * sw, h * 0.012);
      let x = w * sx + 4, i = r * 3;
      while (x < w * (sx + sw) - 8) {
        const bw = Math.max(4, w * (0.012 + ((i * 7) % 5) * 0.003)), bh = h * (0.08 + ((i * 3) % 4) * 0.008);
        R(ctx, shade(cols[i % cols.length], lit), x, sy + h * 0.12 - bh, bw, bh);
        R(ctx, shade("#e3c06a", lit * 0.8), x, sy + h * 0.12 - bh * 0.8, bw, 1.5);
        x += bw + 1.5; i++;
      }
    }
  }
  windowArch(ctx, w * 0.42, h * 0.12, w * 0.16, h * 0.4, m, lit);
  floor(ctx, w, h, h * 0.72, lit);
  rug(ctx, w * 0.2, h * 0.76, w * 0.6, h * 0.2, lit);
  // açık kitap ve rahle
  const x = w * 0.5, y = h * 0.84, s = Math.min(w, h) * 0.1;
  ctx.fillStyle = shade("#6a4020", lit); ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 0.6); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s * 0.35); ctx.fill();
  E(ctx, shade("#f4ead0", lit), x - s * 0.33, y - s * 0.45, s * 0.38, s * 0.16); E(ctx, shade("#f4ead0", lit), x + s * 0.33, y - s * 0.45, s * 0.38, s * 0.16);
  nightVeil(ctx, w, h, m, 0.6);
  lampGlow(ctx, x + s * 1.3, y - s * 0.9, Math.max(w, h) * 0.35, 0.6 + 0.4 * (1 - daylight(m)));
  E(ctx, "#ffd98a", x + s * 1.3, y - s * 0.95, 2.5, 5);
}

// ---------- talim meydanı: hedefler, çit, gökyüzü
export function drawTraining(ctx, w, h, m, o = {}) {
  const dl = daylight(m), k = 0.35 + 0.65 * dl, hz = h * 0.45;
  drawSky(ctx, 0, 0, w, hz, m);
  drawHills(ctx, 0, hz * 0.3, w, hz * 0.7, m);
  const g = ctx.createLinearGradient(0, hz, 0, h);
  g.addColorStop(0, shade("#b89a62", k)); g.addColorStop(1, shade("#8a6e44", k));
  ctx.fillStyle = g; ctx.fillRect(0, hz, w, h - hz);
  // çit
  ctx.strokeStyle = shade("#5a3a22", k); ctx.lineWidth = 3;
  for (let x = 0; x <= w; x += w / 14) { ctx.beginPath(); ctx.moveTo(x, hz + h * 0.02); ctx.lineTo(x, hz - h * 0.05); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, hz - h * 0.03); ctx.lineTo(w, hz - h * 0.03); ctx.moveTo(0, hz); ctx.lineTo(w, hz); ctx.stroke();
  if (!o.noTargets) {
    for (const [fx, fy, s] of [[0.78, 0.58, 1], [0.6, 0.52, 0.6]]) target(ctx, w * fx, h * fy, Math.min(w, h) * 0.09 * s, k);
    // saman kuklası
    const dx = w * 0.22, dy = h * 0.72, s = Math.min(w, h) * 0.06;
    R(ctx, shade("#5a3a22", k), dx - 2, dy - s * 2, 4, s * 2.6);
    E(ctx, shade("#d8c07a", k), dx, dy - s * 1.2, s * 0.7, s);
    E(ctx, shade("#d8c07a", k), dx, dy - s * 2.4, s * 0.45, s * 0.45);
  }
  if (o.ferhad) drawFigure(ctx, w * 0.4, h * 0.82, Math.min(w, h) * 0.13, o.ferhad, false);
  nightVeil(ctx, w, h, m);
}
// Osmanlı okmeydanında hedef: toprak yığını (puta) üstünde deri kaplı yuvarlak nişan
export function target(ctx, x, y, r, k = 1) {
  ctx.fillStyle = shade("#8a6a44", k);
  ctx.beginPath(); ctx.ellipse(x, y + r * 1.2, r * 1.25, r * 0.75, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = shade("#6e5234", k);
  ctx.beginPath(); ctx.ellipse(x + r * 0.3, y + r * 1.2, r * 0.75, r * 0.38, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  const rings = ["#e8d6a8", "#9a5a30", "#e8d6a8", "#5a3a1e", "#b0222e"];
  rings.forEach((c, i) => E(ctx, shade(c, k), x, y, r * (1 - i * 0.19), r * (1 - i * 0.19)));
  ctx.strokeStyle = shade("#4a2e18", k); ctx.lineWidth = Math.max(1.5, r * 0.04);
  ctx.beginPath(); ctx.ellipse(x, y, r, r, 0, 0, Math.PI * 2); ctx.stroke();
}

// ---------- ahır: bölmeler, saman, at
export function drawStable(ctx, w, h, m, o = {}) {
  const lit = 0.4 + 0.6 * daylight(m);
  R(ctx, shade("#6a4a2c", lit), 0, 0, w, h);
  for (let x = 0; x < w; x += w / 9) R(ctx, shade("#55391f", lit), x, 0, 3, h * 0.7);
  for (let y = h * 0.08; y < h * 0.7; y += h * 0.09) R(ctx, shade("#7a5634", lit), 0, y, w, 2);
  // açık kapı: dışarısı
  ctx.save(); ctx.beginPath(); ctx.rect(w * 0.06, h * 0.12, w * 0.18, h * 0.48); ctx.clip();
  drawSky(ctx, w * 0.06, h * 0.12, w * 0.18, h * 0.48, m); drawHills(ctx, w * 0.06, h * 0.3, w * 0.18, h * 0.3, m); ctx.restore();
  ctx.strokeStyle = shade("#3a2414", lit); ctx.lineWidth = 4; ctx.strokeRect(w * 0.06, h * 0.12, w * 0.18, h * 0.48);
  // zemin ve saman
  R(ctx, shade("#8a6a3a", lit), 0, h * 0.7, w, h * 0.3);
  ctx.strokeStyle = shade("#d8b860", lit); ctx.lineWidth = 1;
  for (let i = 0; i < 70; i++) { const x = (i * 97) % w, y = h * 0.72 + ((i * 53) % (h * 0.26)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 8, y - 3); ctx.stroke(); }
  // bölme kapısı
  R(ctx, shade("#4a3018", lit), w * 0.3, h * 0.5, w * 0.62, h * 0.06);
  // at
  horse(ctx, w * 0.62, h * 0.68, Math.min(w, h) * 0.32, lit, o.saddled);
  nightVeil(ctx, w, h, m, 0.6);
  if (daylight(m) < 0.6) lampGlow(ctx, w * 0.3, h * 0.25, Math.max(w, h) * 0.4, 1 - daylight(m));
}
export function horse(ctx, x, y, s, k = 1, saddle = false) {
  const body = shade("#e6e0d4", k), dark = shade("#b8b0a2", k);
  // bacaklar
  for (const dx of [-0.42, -0.28, 0.26, 0.4]) R(ctx, dark, x + s * dx, y - s * 0.12, s * 0.07, s * 0.42);
  E(ctx, body, x, y - s * 0.25, s * 0.55, s * 0.22);
  // boyun ve baş
  ctx.fillStyle = body; ctx.beginPath();
  ctx.moveTo(x + s * 0.3, y - s * 0.38); ctx.lineTo(x + s * 0.55, y - s * 0.85); ctx.lineTo(x + s * 0.72, y - s * 0.78); ctx.lineTo(x + s * 0.5, y - s * 0.25); ctx.fill();
  E(ctx, body, x + s * 0.72, y - s * 0.72, s * 0.17, s * 0.1);
  ctx.fillStyle = shade("#8a8274", k); ctx.beginPath(); ctx.moveTo(x + s * 0.55, y - s * 0.86); ctx.lineTo(x + s * 0.32, y - s * 0.4); ctx.lineTo(x + s * 0.4, y - s * 0.38); ctx.lineTo(x + s * 0.6, y - s * 0.8); ctx.fill();
  E(ctx, "#1a1410", x + s * 0.74, y - s * 0.76, s * 0.02, s * 0.02);
  // kuyruk
  ctx.strokeStyle = shade("#8a8274", k); ctx.lineWidth = s * 0.06; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - s * 0.52, y - s * 0.32); ctx.quadraticCurveTo(x - s * 0.72, y - s * 0.1, x - s * 0.62, y + s * 0.1); ctx.stroke(); ctx.lineCap = "butt";
  if (saddle) { E(ctx, shade("#7a1f2b", k), x - s * 0.02, y - s * 0.42, s * 0.2, s * 0.09); R(ctx, shade("#c9a24a", k), x - s * 0.2, y - s * 0.38, s * 0.36, s * 0.03); }
}

// ---------- hamam: kubbe, fil gözleri, kurna, buhar
export function drawBath(ctx, w, h, m, t = 0) {
  const lit = 0.55 + 0.45 * daylight(m);
  R(ctx, shade("#d8d0c0", lit), 0, 0, w, h);
  // kubbe
  ctx.fillStyle = shade("#c4baa6", lit);
  ctx.beginPath(); ctx.ellipse(w / 2, h * 0.42, w * 0.55, h * 0.42, 0, Math.PI, 0); ctx.fill();
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7 - r; i++) {
    const a = Math.PI + (i + 0.5) * Math.PI / (7 - r), rx = w * (0.42 - r * 0.12), ry = h * (0.32 - r * 0.09);
    const x = w / 2 + Math.cos(a) * rx, y = h * 0.42 + Math.sin(a) * ry;
    E(ctx, daylight(m) > 0.2 ? "rgba(255,248,220,.95)" : "rgba(120,130,170,.6)", x, y, 4, 4);
  }
  // mermer göbek taşı ve kurnalar
  R(ctx, shade("#efe9de", lit), 0, h * 0.62, w, h * 0.38);
  ctx.strokeStyle = shade("#c8beac", lit); ctx.lineWidth = 1;
  for (let x = 0; x < w; x += w / 10) { ctx.beginPath(); ctx.moveTo(x, h * 0.62); ctx.lineTo(x - w * 0.05, h); ctx.stroke(); }
  E(ctx, shade("#e4ddd0", lit), w * 0.5, h * 0.8, w * 0.22, h * 0.06);
  for (const fx of [0.12, 0.88]) {
    ctx.save(); archPath(ctx, w * fx - w * 0.08, h * 0.38, w * 0.16, h * 0.26); ctx.fillStyle = shade("#b8ad98", lit); ctx.fill(); ctx.restore();
    E(ctx, shade("#f4f0e8", lit), w * fx, h * 0.62, w * 0.06, h * 0.025);
    R(ctx, shade("#c9a24a", lit), w * fx - 2, h * 0.5, 4, h * 0.08);
  }
  // buhar
  for (let i = 0; i < 9; i++) {
    const x = w * (0.1 + i * 0.1) + Math.sin(t / 900 + i) * 12, y = h * (0.55 - ((t / 40 + i * 37) % 100) / 300);
    const g = ctx.createRadialGradient(x, y, 0, x, y, w * 0.12);
    g.addColorStop(0, "rgba(255,255,255,.22)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(x - w * 0.12, y - w * 0.12, w * 0.24, w * 0.24);
  }
  nightVeil(ctx, w, h, m, 0.35);
}

// ---------- avlu ve kapı
export function drawCourtyard(ctx, w, h, m, o = {}) {
  const dl = daylight(m), k = 0.35 + 0.65 * dl, hz = h * 0.42;
  drawSky(ctx, 0, 0, w, hz, m);
  // sur duvarı ve kapı
  R(ctx, shade("#b9a582", k), 0, h * 0.18, w, h * 0.5);
  for (let x = 0; x < w; x += w / 16) R(ctx, shade("#a8946f", k), x, h * 0.14, w / 26, h * 0.05);
  const gx = w * 0.38, gw = w * 0.24;
  ctx.save(); archPath(ctx, gx, h * 0.24, gw, h * 0.44); ctx.clip();
  drawSky(ctx, gx, h * 0.24, gw, h * 0.44, m); drawHills(ctx, gx, h * 0.38, gw, h * 0.3, m); ctx.restore();
  if (!o.open) { ctx.save(); archPath(ctx, gx, h * 0.24, gw, h * 0.44); ctx.clip(); R(ctx, shade("#5a3a22", k), gx, h * 0.24, gw, h * 0.44);
    ctx.strokeStyle = shade("#3a2414", k); ctx.lineWidth = 2; for (let x = gx; x < gx + gw; x += gw / 6) { ctx.beginPath(); ctx.moveTo(x, h * 0.24); ctx.lineTo(x, h * 0.7); ctx.stroke(); }
    ctx.fillStyle = shade("#c9a24a", k); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) E(ctx, shade("#c9a24a", k), gx + gw * (0.15 + i * 0.23), h * (0.32 + j * 0.08), 2.5, 2.5); ctx.restore(); }
  ctx.strokeStyle = shade("#8a6a2c", k); ctx.lineWidth = 4; archPath(ctx, gx, h * 0.24, gw, h * 0.44); ctx.stroke();
  // kaldırım taşı
  R(ctx, shade("#a89c86", k), 0, h * 0.68, w, h * 0.32);
  ctx.strokeStyle = shade("#8c806a", k); ctx.lineWidth = 1;
  for (let y = h * 0.7; y < h; y += h * 0.05) for (let x = ((y / (h * 0.05)) % 2) * 15; x < w; x += 30) ctx.strokeRect(x, y, 30, h * 0.05);
  // muhafızlar
  const guard = { robe: "#7a1f2b", trim: "#c9a24a", head: "kavuk" };
  for (const fx of [0.3, 0.7]) {
    drawFigure(ctx, w * fx, h * 0.86, Math.min(w, h) * 0.12, guard, false);
    ctx.strokeStyle = shade("#8a8a8a", k); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * fx + w * 0.04, h * 0.88); ctx.lineTo(w * fx + w * 0.04, h * 0.5); ctx.stroke();
  }
  nightVeil(ctx, w, h, m);
  if (dl < 0.5) for (const fx of [0.33, 0.67]) lampGlow(ctx, w * fx, h * 0.3, Math.max(w, h) * 0.25, (0.5 - dl) * 2);
}

// ---------- selamlık kapısı
export function drawSelamlik(ctx, w, h, m, o = {}) {
  const lit = interior(ctx, w, h, m, "#5a1a24");
  tiles(ctx, 0, h * 0.18, w, h * 0.08, lit);
  // büyük kapı
  const dx = w * 0.34, dw = w * 0.32;
  ctx.fillStyle = shade("#3a1a0e", lit); archPath(ctx, dx, h * 0.3, dw, h * 0.52); ctx.fill();
  ctx.strokeStyle = shade("#c9a24a", lit); ctx.lineWidth = 3; archPath(ctx, dx, h * 0.3, dw, h * 0.52); ctx.stroke();
  R(ctx, shade("#c9a24a", lit), w / 2 - 1, h * 0.42, 2, h * 0.4);
  for (const s of [-1, 1]) E(ctx, shade("#e3c06a", lit), w / 2 + s * w * 0.03, h * 0.6, 4, 4);
  floor(ctx, w, h, h * 0.82, lit, "#4a2a1a");
  const guard = { robe: "#2c4f7c", trim: "#c9a24a", head: "kavuk" };
  for (const fx of [0.22, 0.78]) drawFigure(ctx, w * fx, h * 0.95, Math.min(w, h) * 0.14, guard, false);
  if (o.empty) { ctx.fillStyle = "rgba(10,4,8,.25)"; ctx.fillRect(0, 0, w, h); }
  nightVeil(ctx, w, h, m, 0.5);
  if (daylight(m) < 0.7) for (const fx of [0.3, 0.7]) lampGlow(ctx, w * fx, h * 0.35, Math.max(w, h) * 0.3, 1 - daylight(m));
}

// ---------- şifahane: raflarda ot kavanozları, sedirler, havan, hekim
export function drawInfirmary(ctx, w, h, m, o = {}) {
  const lit = interior(ctx, w, h, m, "#3e4a3a");
  windowArch(ctx, w * 0.42, h * 0.12, w * 0.16, h * 0.32, m, lit);
  // raflar ve kavanozlar
  const jars = ["#7a9a5a", "#b8862a", "#8a3a2a", "#c9b98a", "#5a7a8a", "#9a6a8a", "#6a8a4a", "#c47a3a"];
  for (const [sx, sw] of [[0.04, 0.32], [0.64, 0.32]]) {
    for (let row = 0; row < 3; row++) {
      const y = h * (0.2 + row * 0.12);
      R(ctx, shade("#5a3a22", lit), w * sx, y + h * 0.075, w * sw, h * 0.014);
      for (let i = 0; i < 5; i++) {
        const jx = w * (sx + 0.03 + i * sw / 5.2), jw = w * 0.04, jh = h * (0.055 + ((i + row) % 3) * 0.008);
        const col = jars[(i * 3 + row * 2 + (sx > .5 ? 1 : 0)) % jars.length];
        ctx.fillStyle = shade("#e8e2d0", lit * 0.9);
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(jx, y + h * 0.075 - jh, jw, jh, 3) : ctx.rect(jx, y + h * 0.075 - jh, jw, jh); ctx.fill();
        R(ctx, shade(col, lit), jx + jw * 0.12, y + h * 0.075 - jh * 0.65, jw * 0.76, jh * 0.6);
        R(ctx, shade("#6a4020", lit), jx + jw * 0.2, y + h * 0.075 - jh - h * 0.008, jw * 0.6, h * 0.01);
      }
    }
  }
  // kurutulan ot demetleri
  ctx.strokeStyle = shade("#6a7a3a", lit); ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const x = w * (0.08 + i * 0.17), y = h * 0.09;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h * 0.03); ctx.stroke();
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x, y + h * 0.03); ctx.lineTo(x + k * w * 0.008, y + h * 0.08); ctx.stroke(); }
  }
  tiles(ctx, 0, h * 0.56, w, h * 0.06, lit);
  floor(ctx, w, h, h * 0.62, lit, "#6a4a2a");
  // sedirler: hastaların yattığı minderler
  for (const fx of [0.02, 0.7]) {
    R(ctx, shade("#7a2a2a", lit), w * fx, h * 0.66, w * 0.28, h * 0.1);
    R(ctx, shade("#e8dcc0", lit), w * fx + w * 0.01, h * 0.64, w * 0.26, h * 0.035);
    E(ctx, shade("#f0e6cc", lit), w * fx + w * 0.05, h * 0.645, w * 0.035, h * 0.02);
  }
  // havan ve buhurdan
  const hx = w * 0.66, hy = h * 0.88;
  ctx.fillStyle = shade("#8a7a5a", lit); ctx.beginPath(); ctx.moveTo(hx - w * 0.03, hy - h * 0.05); ctx.lineTo(hx + w * 0.03, hy - h * 0.05); ctx.lineTo(hx + w * 0.02, hy); ctx.lineTo(hx - w * 0.02, hy); ctx.fill();
  R(ctx, shade("#5a4a3a", lit), hx + w * 0.005, hy - h * 0.1, w * 0.008, h * 0.07);
  const t = (o.t || 0) / 1000;
  for (let i = 0; i < 4; i++) {
    const sx = w * 0.32 + Math.sin(t + i) * 6, sy = h * (0.84 - ((t * 30 + i * 25) % 100) / 400);
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, w * 0.05);
    g.addColorStop(0, "rgba(240,240,230,.25)"); g.addColorStop(1, "rgba(240,240,230,0)");
    ctx.fillStyle = g; ctx.fillRect(sx - w * 0.05, sy - w * 0.05, w * 0.1, w * 0.1);
  }
  E(ctx, shade("#c9a24a", lit), w * 0.32, h * 0.88, w * 0.025, h * 0.015);
  if (o.hekim) drawFigure(ctx, w * 0.5, h * 0.8, Math.min(w, h) * 0.18, o.hekim);
  nightVeil(ctx, w, h, m, 0.5);
  if (daylight(m) < 0.6) lampGlow(ctx, w * 0.5, h * 0.45, Math.max(w, h) * 0.5, 1 - daylight(m));
}

// Saray mutfağı: kubbeli ocaklar, bakır kazanlar, ekmek tezgâhı, aşçıbaşı
export function drawKitchen(ctx, w, h, m, o = {}) {
  const lit = interior(ctx, w, h, m, "#5a4030");
  const t = (o.t || 0) / 1000;
  // arka duvarda üç ocak ağzı
  for (const fx of [0.1, 0.4, 0.7]) {
    const x = w * fx, y = h * 0.22, ow = w * 0.2, oh = h * 0.3;
    R(ctx, shade("#8a7a62", lit), x - w * 0.01, y - h * 0.02, ow + w * 0.02, oh + h * 0.04);
    ctx.save(); archPath(ctx, x, y, ow, oh); ctx.clip();
    R(ctx, "#1a0c06", x, y, ow, oh);
    // ateş
    for (let i = 0; i < 5; i++) {
      const fxp = x + ow * (0.2 + i * 0.15), fl = oh * (0.3 + 0.12 * Math.sin(t * 6 + i * 1.7 + fx * 9));
      const g = ctx.createLinearGradient(0, y + oh, 0, y + oh - fl);
      g.addColorStop(0, "#ffcf5a"); g.addColorStop(0.6, "#e0602a"); g.addColorStop(1, "rgba(200,40,20,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fxp - ow * 0.08, y + oh); ctx.quadraticCurveTo(fxp, y + oh - fl * 1.2, fxp + ow * 0.08, y + oh); ctx.fill();
    }
    ctx.restore();
    lampGlow(ctx, x + ow / 2, y + oh * 0.8, ow * 0.9, 0.55);
    // ocağın üstünde bakır kazan
    E(ctx, shade("#b8683a", lit), x + ow / 2, y + oh * 0.62, ow * 0.34, oh * 0.16);
    E(ctx, shade("#e09a5a", lit), x + ow / 2, y + oh * 0.52, ow * 0.3, oh * 0.05);
  }
  // asılı kepçeler ve kevgirler
  ctx.strokeStyle = shade("#3a2a1a", lit); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(w * 0.04, h * 0.12); ctx.lineTo(w * 0.96, h * 0.12); ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const x = w * (0.08 + i * 0.105);
    ctx.strokeStyle = shade("#8a5a3a", lit); ctx.beginPath(); ctx.moveTo(x, h * 0.12); ctx.lineTo(x, h * 0.17); ctx.stroke();
    E(ctx, shade(i % 2 ? "#c47a4a" : "#a8a8a0", lit), x, h * 0.18, w * 0.014, h * 0.012);
  }
  tiles(ctx, 0, h * 0.56, w, h * 0.06, lit);
  floor(ctx, w, h, h * 0.62, lit, "#7a6448");
  // buhar
  for (let i = 0; i < 6; i++) {
    const sx = w * (0.2 + (i % 3) * 0.3) + Math.sin(t + i) * 8, sy = h * (0.3 - ((t * 25 + i * 30) % 120) / 500);
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, w * 0.05);
    g.addColorStop(0, "rgba(245,240,230,.22)"); g.addColorStop(1, "rgba(245,240,230,0)");
    ctx.fillStyle = g; ctx.fillRect(sx - w * 0.05, sy - w * 0.05, w * 0.1, w * 0.1);
  }
  // tezgâh: ekmekler, soğan, tepsi
  R(ctx, shade("#6a4426", lit), w * 0.05, h * 0.72, w * 0.36, h * 0.05);
  R(ctx, shade("#4a2e18", lit), w * 0.07, h * 0.77, w * 0.03, h * 0.13); R(ctx, shade("#4a2e18", lit), w * 0.36, h * 0.77, w * 0.03, h * 0.13);
  for (let i = 0; i < 4; i++) E(ctx, shade("#d8a45a", lit), w * (0.1 + i * 0.075), h * 0.71, w * 0.03, h * 0.018);
  E(ctx, shade("#c9a24a", lit), w * 0.78, h * 0.76, w * 0.1, h * 0.03);
  for (let i = 0; i < 5; i++) E(ctx, shade(i % 2 ? "#b8322c" : "#e8d070", lit), w * (0.72 + i * 0.03), h * 0.75, w * 0.012, h * 0.01);
  if (o.asci) drawFigure(ctx, w * 0.55, h * 0.86, Math.min(w, h) * 0.18, o.asci);
  nightVeil(ctx, w, h, m, 0.45);
}
