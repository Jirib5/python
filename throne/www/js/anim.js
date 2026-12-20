// Faaliyet animasyonları: bir şey yaptığında gerçekten görürsün.
// drawAction(ctx, w, h, m, id, t, look): t = animasyonun başından beri geçen saniye.
import { _t } from "./i18n.js";
import { drawSky, drawHills, daylight, shade, nightVeil, drawFigure, lampGlow } from "./art.js";
import { drawTalker, nameTag } from "./talker.js";
import { drawFlat, MEWALK, frame, sky, hills, castle, castleHill, cypress, flatHorse, smoothPath, VW, VH } from "./flat.js";
import { letterScript } from "./lang.js";
import { person, ME } from "./life.js";
import { bather } from "./hamamart.js";
import { drawDream } from "./dreamart.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);

// ---------- koşan at (bacaklar dörtnal döngüsünde)
export function gallopHorse(ctx, x, y, s, t, o = {}) {
  const k = o.k ?? 1, dir = o.dir || 1, coat = o.coat || "#7a4a2a", dark = shade(o.mane || "#2a1a10", k);
  const ph = t * (o.speed || 9);
  const bob = Math.sin(ph * 2) * s * 0.03;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(dir, 1);
  const body = shade(coat, k), leg = shade(coat, k * 0.8), edge = shade(coat, k * 0.62);
  const shp = (col, pts, st) => { ctx.fillStyle = col; smoothPath(ctx, pts, s); ctx.fill(); if (st && s > 40) { ctx.strokeStyle = st; ctx.lineWidth = Math.max(1, s * 0.006); ctx.stroke(); } };
  // bacaklar: önler ve arkalar ters fazda; kalın üst bacak, ince incik, bilek ve toynak
  ctx.lineCap = "round";
  const legAt = (bx, p, near, hindLeg) => {
    const a = Math.sin(p) * 0.7, kx = bx + Math.sin(p) * s * 0.18, ky = s * 0.02;
    const fx = kx + Math.sin(p + a) * s * 0.12, fy = s * 0.2 - Math.max(0, Math.cos(p)) * s * 0.1;
    const col = near ? body : leg;
    ctx.strokeStyle = col; ctx.lineWidth = s * (hindLeg ? 0.1 : 0.08); ctx.beginPath(); ctx.moveTo(bx, -s * 0.22); ctx.lineTo(kx, ky); ctx.stroke();
    ctx.lineWidth = s * 0.042; ctx.beginPath(); ctx.moveTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
    E(ctx, col, kx, ky, s * 0.035, s * 0.035);
    E(ctx, shade("#2e2218", k), fx + s * 0.012, fy + s * 0.005, s * 0.03, s * 0.022);
  };
  legAt(-s * 0.38, ph, false, true); legAt(s * 0.3, ph + Math.PI, false, false);
  // kuyruk: rüzgârda geriye akar
  const tw = Math.sin(ph * 1.3) * 0.05;
  shp(dark, [[-0.5, -0.42], [-0.66, -0.46 + tw * 0.5], [-0.84, -0.36 + tw], [-0.94, -0.26 + tw, 1], [-0.8, -0.3 + tw], [-0.64, -0.34 + tw * 0.5], [-0.52, -0.34]]);
  // gövde: göğüs, karın, sağrı, sırt
  shp(body, [[0.5, -0.36], [0.44, -0.18], [0.28, -0.11], [0.02, -0.09], [-0.25, -0.12], [-0.43, -0.17], [-0.55, -0.29], [-0.52, -0.42], [-0.36, -0.5], [-0.15, -0.46], [0.08, -0.47], [0.25, -0.5], [0.4, -0.47]], edge);
  legAt(-s * 0.3, ph + 0.6, true, true); legAt(s * 0.38, ph + Math.PI + 0.6, true, false);
  // boyun ve baş: ileri uzanmış, kama gibi baş
  shp(body, [[0.2, -0.47], [0.44, -0.68], [0.6, -0.81], [0.68, -0.845], [0.745, -0.82], [0.85, -0.71], [0.935, -0.63], [0.945, -0.58], [0.91, -0.555], [0.84, -0.58], [0.76, -0.62], [0.68, -0.65], [0.6, -0.6], [0.52, -0.46], [0.49, -0.32], [0.3, -0.3]], edge);
  // kulaklar, göz, burun deliği
  shp(shade(coat, k * 0.9), [[0.655, -0.835], [0.64, -0.92, 1], [0.69, -0.85]]);
  shp(body, [[0.685, -0.84], [0.68, -0.93, 1], [0.72, -0.84]]);
  E(ctx, "#140c08", s * 0.735, -s * 0.765, s * 0.018, s * 0.013, 0.5);
  E(ctx, shade(coat, k * 0.55), s * 0.925, -s * 0.6, s * 0.011, s * 0.008, -0.6);
  // yele: rüzgârda geriye dalgalanır
  const w1 = Math.sin(ph) * 0.02, w2 = Math.sin(ph + 1.5) * 0.02;
  shp(dark, [[0.67, -0.86], [0.58, -0.83], [0.5, -0.8 + w1], [0.4, -0.72 + w2], [0.3, -0.64 + w1], [0.2, -0.56], [0.17, -0.5, 1], [0.27, -0.56], [0.38, -0.64], [0.48, -0.72], [0.58, -0.8]]);
  ctx.strokeStyle = shade(o.mane || "#2a1a10", k * 1.25); ctx.lineWidth = Math.max(1, s * 0.006);
  for (let i = 0; i < 5; i++) { const u = i / 4, cx = 0.6 - u * 0.34, cy = -0.82 + u * 0.28; ctx.beginPath(); ctx.moveTo(cx * s, cy * s); ctx.quadraticCurveTo((cx - 0.06) * s, (cy + 0.0 + w1) * s, (cx - 0.1) * s, (cy + 0.05 + w2) * s); ctx.stroke(); }
  if (o.tack) gallopTack(ctx, s, ph, k, o.tack, !!o.rider);
  // binici
  if (o.rider) {
    const r = o.rider;
    const robe = shade(r.robe, k), skin = shade("#d9a882", k), dkr = shade(r.robe, k * 0.7);
    // bacak: eyerden atın böğrüne iner, çizme üzengide
    ctx.fillStyle = dkr; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.5); ctx.quadraticCurveTo(s * 0.1, -s * 0.46, s * 0.08, -s * 0.3); ctx.lineTo(s * 0.0, -s * 0.28); ctx.quadraticCurveTo(-s * 0.02, -s * 0.4, -s * 0.14, -s * 0.42); ctx.fill();
    ctx.fillStyle = shade("#7a2a1a", k); ctx.beginPath(); ctx.ellipse(s * 0.06, -s * 0.27, s * 0.06, s * 0.03, 0.2, 0, Math.PI * 2); ctx.fill();
    // gövde: öne eğik, omuzlu kaftan
    ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(-s * 0.17, -s * 0.44); ctx.quadraticCurveTo(-s * 0.16, -s * 0.72, -s * 0.06, -s * 0.84);
    ctx.quadraticCurveTo(s * 0.04, -s * 0.88, s * 0.1, -s * 0.82); ctx.quadraticCurveTo(s * 0.13, -s * 0.62, s * 0.1, -s * 0.44); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(r.trim || "#e3c06a", k); ctx.lineWidth = s * 0.028;
    ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.56); ctx.lineTo(s * 0.11, -s * 0.56); ctx.stroke();
    ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(s * 0.06, -s * 0.84); ctx.lineTo(s * 0.1, -s * 0.46); ctx.stroke();
    // kol: dizgini tutar
    ctx.strokeStyle = robe; ctx.lineWidth = s * 0.06; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(s * 0.02, -s * 0.78); ctx.quadraticCurveTo(s * 0.12, -s * 0.66, s * 0.24, -s * 0.62); ctx.stroke();
    E(ctx, skin, s * 0.26, -s * 0.62, s * 0.03, s * 0.028);
    // boyun, baş ve yüz: göz, kaş, burun, bıyık ve sakal
    E(ctx, skin, s * 0.02, -s * 0.87, s * 0.035, s * 0.03);
    const hx = s * 0.03, hy = -s * 0.95, hr = s * 0.085;
    E(ctx, skin, hx, hy, hr, hr * 1.08);
    E(ctx, skin, hx + hr * 0.95, hy + hr * 0.1, hr * 0.18, hr * 0.22);   // burun
    ctx.fillStyle = "#1a100a"; ctx.beginPath(); ctx.ellipse(hx + hr * 0.5, hy - hr * 0.08, hr * 0.12, hr * 0.15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#3a2414"; ctx.lineWidth = Math.max(1, hr * 0.14); ctx.beginPath(); ctx.moveTo(hx + hr * 0.3, hy - hr * 0.35); ctx.lineTo(hx + hr * 0.75, hy - hr * 0.3); ctx.stroke();
    ctx.fillStyle = shade(r.beard || "#3a2414", k); ctx.beginPath(); ctx.moveTo(hx - hr * 0.55, hy + hr * 0.1); ctx.quadraticCurveTo(hx - hr * 0.4, hy + hr * 1.25, hx + hr * 0.35, hy + hr * 1.1);
    ctx.quadraticCurveTo(hx + hr * 0.95, hy + hr * 0.75, hx + hr * 0.95, hy + hr * 0.45); ctx.quadraticCurveTo(hx + hr * 0.5, hy + hr * 0.55, hx + hr * 0.2, hy + hr * 0.4); ctx.quadraticCurveTo(hx - hr * 0.1, hy + hr * 0.5, hx - hr * 0.55, hy + hr * 0.1); ctx.fill();
    E(ctx, shade("#a8452f", k), hx + hr * 0.62, hy + hr * 0.56, hr * 0.18, hr * 0.07);   // ağız
    // başlık: sipahi tolgası (kulaklık ve tepelik) ya da sarık
    if (r.head === "sipahi") {
      const m = shade("#b8bcc4", k);
      ctx.fillStyle = m; ctx.beginPath(); ctx.ellipse(hx - hr * 0.05, hy - hr * 0.35, hr * 1.12, hr * 0.95, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(hx - hr * 0.2, hy - hr * 1.2); ctx.lineTo(hx + hr * 0.05, hy - hr * 2.2); ctx.lineTo(hx + hr * 0.25, hy - hr * 1.2); ctx.fill();
      ctx.fillRect(hx - hr * 1.15, hy - hr * 0.4, hr * 0.55, hr * 1.1);      // ense lamı
      ctx.fillStyle = shade("#8a9098", k); ctx.fillRect(hx - hr * 1.17, hy - hr * 0.45, hr * 2.3, hr * 0.18);
      ctx.fillRect(hx + hr * 0.72, hy - hr * 0.4, hr * 0.12, hr * 0.85);     // burunluk
    } else {
      ctx.fillStyle = shade("#f2ead8", k); ctx.beginPath(); ctx.ellipse(hx - hr * 0.05, hy - hr * 0.55, hr * 1.25, hr * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = shade("#d8ccb4", k); ctx.lineWidth = Math.max(1, hr * 0.1); ctx.beginPath(); ctx.moveTo(hx - hr, hy - hr * 0.3); ctx.quadraticCurveTo(hx, hy - hr, hx + hr, hy - hr * 0.6); ctx.stroke();
    }
    if (r.plume) E(ctx, "#f4efe4", hx + hr * 0.2, hy - hr * 1.9, hr * 0.3, hr * 0.85);
    // pelerin uçuşur
    ctx.fillStyle = shade(r.cape || r.robe, k * 0.8);
    ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.85); ctx.quadraticCurveTo(-s * 0.4, -s * 0.8 + Math.sin(ph) * s * 0.05, -s * 0.55, -s * 0.6 + Math.sin(ph * 1.2) * s * 0.06); ctx.lineTo(-s * 0.15, -s * 0.5); ctx.fill();
    if (r.lance) { ctx.strokeStyle = shade("#6b4a2a", k); ctx.lineWidth = s * 0.025; ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.5); ctx.lineTo(s * 0.5, -s * 1.4); ctx.stroke();
      ctx.fillStyle = shade("#a8122a", k); ctx.beginPath(); ctx.moveTo(s * 0.46, -s * 1.34); ctx.lineTo(s * 0.3, -s * 1.3); ctx.lineTo(s * 0.4, -s * 1.22); ctx.fill(); }
  }
  ctx.restore();
}

// koşan atın takımı: çul, eyer, göğüslük, yular ve dizgin, alınlık
export function gallopTack(ctx, s, ph, k, tk, rider) {
  const L = c => shade(c, k);
  if (tk.cul) {
    const c = tk.cul, fl = Math.sin(ph) * s * 0.015;
    ctx.fillStyle = L(c.col); ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.45); ctx.quadraticCurveTo(-s * 0.05, -s * 0.52, s * 0.2, -s * 0.46);
    ctx.lineTo(s * 0.22, -s * 0.24 + fl); ctx.lineTo(-s * 0.32, -s * 0.24 + fl); ctx.closePath(); ctx.fill();
    ctx.fillStyle = L(c.trim); ctx.fillRect(-s * 0.32, -s * 0.27 + fl, s * 0.54, s * 0.03);
    if (c.gold) for (let i = 0; i < 4; i++) E(ctx, L(c.trim), -s * 0.22 + i * s * 0.12, -s * 0.36, s * 0.025, s * 0.03);
    ctx.strokeStyle = L(c.trim); ctx.lineWidth = Math.max(1, s * 0.008);
    for (let i = 0; i < 10; i++) { const x = -s * 0.31 + i * s * 0.058; ctx.beginPath(); ctx.moveTo(x, -s * 0.24 + fl); ctx.lineTo(x - s * 0.02 - Math.abs(Math.sin(ph + i)) * s * 0.02, -s * 0.2 + fl); ctx.stroke(); }
  }
  if (tk.eyer) {
    const e = tk.eyer;
    ctx.fillStyle = L(e.col); ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.5); ctx.lineTo(-s * 0.22, -s * 0.57); ctx.quadraticCurveTo(-s * 0.04, -s * 0.47, s * 0.12, -s * 0.54);
    ctx.lineTo(s * 0.16, -s * 0.6); ctx.lineTo(s * 0.17, -s * 0.48); ctx.quadraticCurveTo(-s * 0.02, -s * 0.42, -s * 0.2, -s * 0.5); ctx.fill();
    ctx.strokeStyle = L(e.trim); ctx.lineWidth = Math.max(1, s * 0.015); ctx.stroke();
    if (!rider) { ctx.strokeStyle = L("#3a2a1a"); ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.moveTo(-s * 0.02, -s * 0.45); ctx.lineTo(-s * 0.02 + Math.sin(ph) * s * 0.02, -s * 0.28); ctx.stroke();
      ctx.fillStyle = L(e.gold ? "#f0cf6a" : "#9aa0a8"); ctx.fillRect(-s * 0.05 + Math.sin(ph) * s * 0.02, -s * 0.29, s * 0.06, s * 0.018); }
  }
  if (tk.gogus) {
    ctx.strokeStyle = L(tk.gogus.metal); ctx.lineWidth = Math.max(1, s * 0.02);
    ctx.beginPath(); ctx.moveTo(s * 0.16, -s * 0.44); ctx.quadraticCurveTo(s * 0.52, -s * 0.46, s * 0.56, -s * 0.24); ctx.stroke();
    E(ctx, L(tk.gogus.metal), s * 0.5, -s * 0.36, s * 0.04, s * 0.04); E(ctx, L(tk.gogus.bead), s * 0.5, -s * 0.36, s * 0.026, s * 0.026);
  }
  const y = tk.yular;
  if (y) {
    ctx.strokeStyle = L(y.col); ctx.lineWidth = Math.max(1, s * (y.rope ? 0.012 : 0.018)); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(s * 0.7, -s * 0.76); ctx.lineTo(s * 0.86, -s * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.86, -s * 0.73); ctx.lineTo(s * 0.92, -s * 0.6); ctx.stroke();
    if (!y.rope) { ctx.beginPath(); ctx.moveTo(s * 0.66, -s * 0.78); ctx.lineTo(s * 0.76, -s * 0.76); ctx.stroke(); E(ctx, L(y.metal), s * 0.84, -s * 0.62, s * 0.018, s * 0.018); }
    ctx.beginPath(); ctx.moveTo(s * 0.88, -s * 0.6); ctx.quadraticCurveTo(s * 0.5, -s * 0.5 + Math.sin(ph) * s * 0.03, rider ? s * 0.12 : s * 0.2, rider ? -s * 0.62 : -s * 0.5); ctx.stroke();
  }
  if (tk.alin) {
    E(ctx, L(tk.alin.gem), s * 0.69, -s * 0.8, s * 0.022, s * 0.022);
    ctx.fillStyle = L(tk.alin.col); ctx.beginPath(); ctx.moveTo(s * 0.68, -s * 0.82);
    ctx.quadraticCurveTo(s * 0.6 - Math.sin(ph) * s * 0.02, -s * 0.92, s * 0.56, -s * 1.02); ctx.quadraticCurveTo(s * 0.68, -s * 0.94, s * 0.71, -s * 0.82); ctx.fill();
  }
}

// ---------- deve
function camel(ctx, x, y, s, t, k, load) {
  const ph = t * 3.2;
  const body = shade("#b98d5a", k), leg = shade("#9a7148", k);
  ctx.strokeStyle = leg; ctx.lineWidth = s * 0.06; ctx.lineCap = "round";
  for (const [bx, p] of [[-0.32, 0], [-0.22, Math.PI], [0.22, Math.PI * .5], [0.32, Math.PI * 1.5]]) {
    ctx.beginPath(); ctx.moveTo(x + s * bx, y - s * 0.4); ctx.lineTo(x + s * bx + Math.sin(ph + p) * s * 0.08, y); ctx.stroke();
  }
  E(ctx, body, x, y - s * 0.48, s * 0.42, s * 0.16);
  E(ctx, body, x - s * 0.05, y - s * 0.62, s * 0.2, s * 0.14);
  ctx.strokeStyle = body; ctx.lineWidth = s * 0.1;
  ctx.beginPath(); ctx.moveTo(x + s * 0.35, y - s * 0.5); ctx.quadraticCurveTo(x + s * 0.55, y - s * 0.6, x + s * 0.52, y - s * 0.85); ctx.stroke();
  E(ctx, body, x + s * 0.58, y - s * 0.86, s * 0.1, s * 0.06);
  if (load) { ctx.fillStyle = shade(load, k); ctx.fillRect(x - s * 0.28, y - s * 0.74, s * 0.2, s * 0.22); ctx.fillRect(x + s * 0.02, y - s * 0.72, s * 0.18, s * 0.2);
    ctx.strokeStyle = shade("#3a2a1a", k); ctx.lineWidth = 1; ctx.strokeRect(x - s * 0.28, y - s * 0.74, s * 0.2, s * 0.22); }
}

// ---------- kuş sürüsü
function birds(ctx, x0, y0, n, s, t, k, dir = 1) {
  ctx.strokeStyle = `rgba(30,24,20,${0.55 * k + 0.2})`; ctx.lineWidth = Math.max(1, s * 0.12); ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const bx = x0 + dir * (-Math.abs(i - n / 2) * s * 2.2) , by = y0 + Math.abs(i - (n - 1) / 2) * s * 1.1 + Math.sin(t * 2 + i) * s * 0.4;
    const f = Math.sin(t * 9 + i * 1.3) * s * 0.6;
    ctx.beginPath(); ctx.moveTo(bx - s, by - f); ctx.quadraticCurveTo(bx - s * 0.4, by - s * 0.2, bx, by); ctx.quadraticCurveTo(bx + s * 0.4, by - s * 0.2, bx + s, by - f); ctx.stroke();
  }
}

// ---------- yürüyen ya da duran insan (ayakta)
function walker(ctx, x, y, s, t, look, walking) {
  const sw = walking ? Math.sin(t * 6) * s * 0.12 : 0;
  ctx.strokeStyle = shade(look.robe, 0.6); ctx.lineWidth = s * 0.12; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.4); ctx.lineTo(x - sw, y); ctx.moveTo(x, y - s * 0.4); ctx.lineTo(x + sw, y); ctx.stroke();
  drawFigure(ctx, x, y - s * 0.15, s * 0.55, look, false);
}

function bubble(ctx, x, y, text, a, fs) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = _t`500 ${fs}px Spectral, Georgia, serif`;
  const tw = ctx.measureText(text).width, pw = tw + fs * 1.1, ph = fs * 1.7;
  const M = ctx.getTransform(), x0 = (0 - M.e) / M.a, x1 = (ctx.canvas.width - M.e) / M.a, pad = fs * 0.4;
  const bx = Math.max(x0 + pad, Math.min(x1 - pw - pad, x - pw / 2)), by = y - ph - fs * 0.6;
  ctx.fillStyle = "rgba(251,246,234,.96)"; ctx.strokeStyle = "rgba(90,60,30,.55)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, pw, ph, fs * 0.5) : ctx.rect(bx, by, pw, ph); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - fs * 0.3, by + ph); ctx.lineTo(x, by + ph + fs * 0.6); ctx.lineTo(x + fs * 0.3, by + ph); ctx.fill();
  ctx.fillStyle = "#3a2414"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(text, bx + fs * 0.55, by + ph / 2);
  ctx.restore();
}

const TALK = [
  [_t("Zigetvar'dan haber var mı?"), _t("Ulaklar susuyor, kardeş.")],
  [_t("Narh yine arttı, bir okka et kaç oldu!"), _t("Kadı efendi duysun bunu.")],
  [_t("Kervan Bursa'dan ipek getirmiş!"), _t("Hacı Ömer hepsini alır.")],
  [_t("Şehzademizi gördün mü?"), _t("Kapıda, bize bakıyor!")],
  [_t("Çömlekçiler fırınları yaktı."), _t("Bu yıl çini bol olacak.")],
];
const PEOPLE = [
  { robe: "#6b3a2a", trim: "#d9b48f", head: "sarik" },
  { robe: "#3c5a6e", trim: "#e3c06a", head: "sarik" },
  { robe: "#8a6a3a", trim: "#f0e0b0", head: "sarik" },
  { robe: "#5a2a4a", trim: "#e3c06a", head: "sarik" },
];

// ============================================================ kapıdan dışarısı: sade avlu kapısı, ardında akan hayat
function outside(ctx, w, h, m, t, look) {
  // Kapının kemerinin içinden dışarısı: yol kasabaya iner; kervan, atlı ulak ve köylüler geçer.
  const k = 0.35 + 0.65 * daylight(m), s = Math.min(w, h), open = m >= 360 && m < 1260;
  sky(ctx, m, 0, 0, w, h * 0.62, t);
  hills(ctx, "#93a6b0", 0, h * 0.44, w, h * 0.05, 1, 0);
  castleHill(ctx, w * 0.78, h * 0.42, s * 0.22, h * 0.56, "#86a07c"); castle(ctx, w * 0.78, h * 0.42, s * 0.22, t);
  hills(ctx, "#86a07c", 0, h * 0.54, w, h * 0.035, 2.2, 0);
  ctx.fillStyle = shade("#a7b46a", k); ctx.fillRect(0, h * 0.56, w, h * 0.44);
  // kasabanın damları
  for (let i = 0; i < 9; i++) { const x = w * (0.05 + i * 0.1), y = h * 0.56, hw = s * 0.05; ctx.fillStyle = shade(i % 2 ? "#d8c4a0" : "#cbb48c", k); ctx.fillRect(x, y - hw * 0.7, hw, hw * 0.7); ctx.fillStyle = shade("#9a3b2e", k); ctx.beginPath(); ctx.moveTo(x - 3, y - hw * 0.7); ctx.lineTo(x + hw / 2, y - hw * 1.1); ctx.lineTo(x + hw + 3, y - hw * 0.7); ctx.fill(); }
  cypress(ctx, w * 0.2, h * 0.6, s * 0.16, t); cypress(ctx, w * 0.66, h * 0.6, s * 0.14, t);
  // kıvrılarak inen yol
  ctx.fillStyle = shade("#dcc59a", k);
  ctx.beginPath(); ctx.moveTo(w * 0.36, h); ctx.quadraticCurveTo(w * 0.44, h * 0.75, w * 0.5, h * 0.6); ctx.lineTo(w * 0.54, h * 0.6); ctx.quadraticCurveTo(w * 0.6, h * 0.78, w * 0.7, h); ctx.fill();
  // ana yol: soldan sağa geçen hayat
  ctx.fillStyle = shade("#d2b98a", k); ctx.fillRect(0, h * 0.68, w, h * 0.06);
  if (open) {
    // kervan: develer
    for (let i = 0; i < 4; i++) {
      const x = wrap(t * w * 0.035 - i * s * 0.16, -s * 0.3, w + s * 0.3), y = h * 0.71, cs = s * 0.09, bob = Math.sin(t * 3 + i) * cs * 0.04;
      ctx.fillStyle = shade("#b8935a", k);
      E(ctx, ctx.fillStyle, x, y - cs * 0.55 + bob, cs * 0.5, cs * 0.25); E(ctx, ctx.fillStyle, x, y - cs * 0.78 + bob, cs * 0.18, cs * 0.18);
      ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = cs * 0.1; ctx.beginPath(); ctx.moveTo(x + cs * 0.45, y - cs * 0.6 + bob); ctx.lineTo(x + cs * 0.65, y - cs * 0.95 + bob); ctx.stroke();
      E(ctx, ctx.fillStyle, x + cs * 0.72, y - cs * 0.98 + bob, cs * 0.12, cs * 0.07);
      for (const lx of [-0.3, -0.15, 0.2, 0.35]) { ctx.beginPath(); ctx.moveTo(x + lx * cs, y - cs * 0.4); ctx.lineTo(x + lx * cs + Math.sin(t * 6 + lx * 9 + i) * cs * 0.08, y); ctx.stroke(); }
      ctx.fillStyle = shade(["#8a2a2a", "#2c4f7c", "#6a5a2a", "#4a2a5a"][i], k); ctx.fillRect(x - cs * 0.3, y - cs * 0.95 + bob, cs * 0.5, cs * 0.18);
    }
    // ulak: dörtnala sağdan sola
    const ux = wrap(w * 1.3 - ((t * w * 0.28) % (w * 3)), -w * 0.5, w * 2.5);
    if (ux > -s * 0.3 && ux < w + s * 0.3) gallopHorse(ctx, ux, h * 0.8, s * 0.16, t, { k, coat: "#5a3a22", mane: "#2a1a10", speed: 12, dir: -1, rider: { robe: "#7a4a22", trim: "#8a6a3a" } });
    // köylüler: sepetli, yürüyerek
    for (let i = 0; i < 3; i++) {
      const x = wrap(w - t * w * (0.03 + i * 0.008) - i * w * 0.33, -s * 0.1, w + s * 0.1);
      walker(ctx, x, h * 0.95, s * 0.2, t + i, PEOPLE[i % PEOPLE.length], true);
    }
    birds(ctx, wrap(t * w * 0.05, -50, w + 50), h * 0.18, 5, s * 0.012, t, k);
    const i = Math.floor(t / 4), a = Math.min(1, (t % 4) * 2, (4 - (t % 4)) * 2), pair = TALK[i % TALK.length];
    bubble(ctx, w * 0.3, h * 0.82, pair[(Math.floor(t / 2)) % 2], a * 0.95, Math.max(12, s * 0.035));
  }
  // kapının taş kemeri (önde) ve açık kanatlar
  const aw = w * 0.84, ax = (w - aw) / 2, ah = h * 0.96;
  ctx.fillStyle = shade("#b9a582", k);
  ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.moveTo(ax, h); ctx.lineTo(ax, h * 0.42); ctx.quadraticCurveTo(ax, h - ah, w / 2, h - ah); ctx.quadraticCurveTo(ax + aw, h - ah, ax + aw, h * 0.42); ctx.lineTo(ax + aw, h); ctx.closePath(); ctx.fill("evenodd");
  ctx.strokeStyle = shade("#8a6a2c", k); ctx.lineWidth = Math.max(3, s * 0.012);
  ctx.beginPath(); ctx.moveTo(ax, h); ctx.lineTo(ax, h * 0.42); ctx.quadraticCurveTo(ax, h - ah, w / 2, h - ah); ctx.quadraticCurveTo(ax + aw, h - ah, ax + aw, h * 0.42); ctx.lineTo(ax + aw, h); ctx.stroke();
  for (let y = h * 0.1; y < h; y += h * 0.12) { ctx.strokeStyle = shade("#9c8660", k); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ax, y); ctx.moveTo(ax + aw, y); ctx.lineTo(w, y); ctx.stroke(); }
  const dw = open ? w * 0.05 : aw / 2;
  ctx.fillStyle = shade("#5a3a22", k); ctx.fillRect(ax, h * 0.42, dw, h * 0.58); ctx.fillRect(ax + aw - dw, h * 0.42, dw, h * 0.58);
  ctx.fillStyle = shade("#c9a24a", k); for (let j = 0; j < 6; j++) { E(ctx, ctx.fillStyle, ax + dw * 0.5, h * (0.48 + j * 0.09), 2.5, 2.5); E(ctx, ctx.fillStyle, ax + aw - dw * 0.5, h * (0.48 + j * 0.09), 2.5, 2.5); }
  // nöbetçiler kemerin iki yanında
  walker(ctx, ax + dw + s * 0.06, h * 0.99, s * 0.3, 0, { robe: "#7a1f2b", trim: "#c9a24a", head: "kavuk" }, false);
  walker(ctx, ax + aw - dw - s * 0.06, h * 0.99, s * 0.3, 0, { robe: "#7a1f2b", trim: "#c9a24a", head: "kavuk" }, false);
  nightVeil(ctx, w, h, m, 0.5);
  if (!open || daylight(m) < 0.4) { lampGlow(ctx, ax + s * 0.04, h * 0.4, s * 0.3, 0.8 + 0.2 * Math.sin(t * 7)); lampGlow(ctx, ax + aw - s * 0.04, h * 0.4, s * 0.3, 0.8 + 0.2 * Math.sin(t * 5)); }
}

// ============================================================ koşu: birinci ağızdan; yer koşarak yaklaşır, kollar sallanır, nefes buharlaşır
function running(ctx, w, h, m, t, look) {
  const k = 0.35 + 0.65 * daylight(m), s = Math.min(w, h), step = t * 2.6 * Math.PI;
  const bob = Math.abs(Math.sin(step)) * h * 0.025, sway = Math.sin(step / 2) * w * 0.012;
  ctx.save(); ctx.translate(sway, -bob);
  const hz = h * 0.45;
  sky(ctx, m, -w * 0.05, -h * 0.05, w * 1.1, hz + h * 0.06, t);
  hills(ctx, "#93a6b0", -w * 0.05, hz - h * 0.04, w * 1.1, h * 0.04, 1, t * w * 0.004);
  castleHill(ctx, w * 0.25 - t * w * 0.004, hz, s * 0.2, h * 0.5, "#86a07c"); castle(ctx, w * 0.25 - t * w * 0.004, hz, s * 0.2, t);
  // meydan: perspektifli toprak, yaklaşan çizgiler
  ctx.fillStyle = shade("#c9ad78", k); ctx.fillRect(-w * 0.05, hz, w * 1.1, h * 0.6);
  for (let i = 0; i < 12; i++) {
    const z = ((i / 12) + t * 0.55) % 1, y = hz + (h - hz) * z * z * 1.05, a = z * 0.5;
    ctx.fillStyle = `rgba(120,90,50,${a})`; ctx.fillRect(-w * 0.05, y, w * 1.1, Math.max(1, z * h * 0.012));
  }
  // kenardaki direkler ve hedef taburları yaklaşır
  for (let i = 0; i < 4; i++) {
    const z = ((i / 4) + t * 0.32) % 1, zz = z * z, y = hz + (h - hz) * zz, sc2 = 0.03 + zz * 0.5;
    for (const sd of [-1, 1]) {
      const x = w / 2 + sd * (w * 0.08 + zz * w * 0.9), ph = s * sc2;
      ctx.fillStyle = shade("#6a4020", k); ctx.fillRect(x - ph * 0.06, y - ph, ph * 0.12, ph);
      if (i % 2 === 0 && sd === 1) { E(ctx, shade("#f0e6cc", k), x, y - ph, ph * 0.28, ph * 0.28); E(ctx, shade("#a8282a", k), x, y - ph, ph * 0.17, ph * 0.17); E(ctx, shade("#f0e6cc", k), x, y - ph, ph * 0.07, ph * 0.07); }
    }
  }
  ctx.restore();
  // kollar: aşağı köşelerden sallanan kaftan kolları ve yumruklar
  for (const sd of [-1, 1]) {
    const ph = Math.sin(step + (sd > 0 ? Math.PI : 0)), x = w / 2 + sd * w * 0.3, y = h * (0.98 - Math.max(0, ph) * 0.18);
    ctx.save(); ctx.translate(x, y); ctx.rotate(sd * (0.35 - ph * 0.25));
    ctx.fillStyle = shade(look.robe || "#2f6b55", 0.75); ctx.beginPath(); ctx.ellipse(0, s * 0.18, s * 0.09, s * 0.22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = shade(look.trim || "#E8C27A", 0.9); ctx.fillRect(-s * 0.07, -s * 0.02, s * 0.14, s * 0.025);
    E(ctx, "#e6b896", 0, -s * 0.05, s * 0.055, s * 0.05);
    ctx.restore();
  }
  // nefes: soğukta buhar
  const br = (t * 1.3) % 1;
  if (daylight(m) < 0.8) { const g = ctx.createRadialGradient(w / 2, h * 0.7 - br * h * 0.1, 0, w / 2, h * 0.7 - br * h * 0.1, s * (0.05 + br * 0.12)); g.addColorStop(0, `rgba(255,255,255,${0.25 * (1 - br)})`); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
  // kenarlarda hız bulanıklığı ve yorgunlukla kararan görüş
  const v = ctx.createRadialGradient(w / 2, h / 2, s * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, `rgba(20,8,4,${0.35 + Math.min(0.3, t * 0.03)})`);
  ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
  nightVeil(ctx, w, h, m, 0.45);
}

// ============================================================ pencereden kale: kamera yavaşça gezinir, pencere kemeri önde
function windowView(ctx, w, h, m, t) {
  drawFlat(ctx, w, h, m, "kale", { t, zoom: 1.12, fx: 0.5 + 0.45 * Math.sin(t * 0.07), fy: 0.45 });
  const fw = Math.max(14, w * 0.045);
  ctx.fillStyle = "#4a2c18";
  ctx.fillRect(0, 0, fw, h); ctx.fillRect(w - fw, 0, fw, h); ctx.fillRect(0, h - fw * 0.7, w, fw * 0.7);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.32); ctx.quadraticCurveTo(w - fw, h * 0.04, w / 2, 0); ctx.quadraticCurveTo(fw, h * 0.04, 0, h * 0.32); ctx.fill();
  ctx.fillStyle = "#c9a24a"; ctx.fillRect(0, h - fw * 0.7, w, 3);
}

// ============================================================ at binişi: kayan manzara
function ride(ctx, w, h, m, t, look, extra) {
  const k = 0.35 + 0.65 * daylight(m), s = Math.min(w, h);
  // sade, kesintisiz manzara: uzak dağlar yavaş, yakın selviler hızlı kayar; tek kale uzakta bir kez geçer
  sky(ctx, m, 0, 0, w, h * 0.7, t);
  hills(ctx, "#93a6b0", 0, h * 0.5, w, h * 0.05, 1, t * w * 0.02);
  const kx = w * 0.95 - t * w * 0.018;
  if (kx > -w * 0.4) { castleHill(ctx, kx, h * 0.47, s * 0.3, h * 0.62, "#86a07c"); castle(ctx, kx, h * 0.47, s * 0.3, t); }
  hills(ctx, "#86a07c", 0, h * 0.6, w, h * 0.04, 2.4, t * w * 0.08);
  const gap = w * 0.24;
  for (let i = 0; i < 6; i++) cypress(ctx, wrap(w - t * w * 0.25 + i * gap, -gap, w + gap * 0.5), h * 0.68, s * 0.22, t);
  ctx.fillStyle = "#a7b46a"; ctx.fillRect(0, h * 0.67, w, h * 0.34);
  // hızla geçen çalılar ve taşlar
  for (let i = 0; i < 9; i++) {
    const x = wrap(w - t * w * 0.6 - i * w * 0.17, -w * 0.1, w * 1.1);
    E(ctx, "#5e8a3a", x, h * (0.7 + (i % 3) * 0.09), s * 0.04, s * 0.022);
  }
  ctx.fillStyle = "#dcc59a"; ctx.fillRect(0, h * 0.82, w, h * 0.05);
  for (let i = 0; i < 14; i++) { const x = wrap(w - t * w * 0.9 - i * w * 0.09, -20, w + 20); ctx.fillStyle = "#b8a070"; ctx.fillRect(x, h * 0.84, s * 0.02, 2); }
  const hd = (extra && extra.horse) || {};
  gallopHorse(ctx, w * 0.45, h * 0.84, s * 0.32, t, { k, coat: hd.coat || "#e6e0d4", mane: hd.mane || "#8a8274", tack: hd.tack, speed: 11, rider: { robe: look.robe, trim: look.trim, plume: look.plume } });
  for (let i = 0; i < 8; i++) E(ctx, `rgba(200,176,128,${0.3 * (1 - i / 8)})`, w * 0.45 - s * 0.3 - i * s * 0.06, h * 0.84 - s * 0.02, s * (0.03 + i * 0.008), s * 0.02);
  nightVeil(ctx, w, h, m, 0.45);
}

// ============================================================ okuma: rahle, açık kitap, sayfa çevirme, kandil
function reading(ctx, w, h, m, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#3a2418"); g.addColorStop(1, "#1e120b");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const s = Math.min(w, h), cx = w / 2, cy = h * 0.6;
  lampGlow(ctx, cx + s * 0.45, cy - s * 0.25, s * 0.6, 0.55 + Math.sin(t * 7) * 0.05);
  // rahle
  ctx.fillStyle = "#6b3f22";
  ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy + s * 0.32); ctx.lineTo(cx, cy - s * 0.02); ctx.lineTo(cx + s * 0.5, cy + s * 0.32); ctx.lineTo(cx + s * 0.44, cy + s * 0.36); ctx.lineTo(cx, cy + s * 0.08); ctx.lineTo(cx - s * 0.44, cy + s * 0.36); ctx.fill();
  // kitap: iki sayfa
  const pw = s * 0.36, ph = s * 0.42;
  const page = (x0, flip) => {
    ctx.fillStyle = "#f3e6c4"; ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + (x0 - cx) * 0.5, cy - s * 0.04, x0, cy - s * 0.01);
    ctx.lineTo(x0, cy - ph); ctx.quadraticCurveTo(cx + (x0 - cx) * 0.5, cy - ph - s * 0.04, cx, cy - ph); ctx.fill();
    // satırlar
    ctx.strokeStyle = "rgba(60,36,20,.55)"; ctx.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) { const yy = cy - ph + s * 0.05 + i * s * 0.035; ctx.beginPath(); ctx.moveTo(cx + (x0 - cx) * 0.12, yy); ctx.lineTo(cx + (x0 - cx) * (0.85 - (i % 3) * 0.08), yy); ctx.stroke(); }
    ctx.strokeStyle = "rgba(160,30,40,.6)"; ctx.beginPath(); ctx.moveTo(cx + (x0 - cx) * 0.12, cy - ph + s * 0.03); ctx.lineTo(cx + (x0 - cx) * 0.5, cy - ph + s * 0.03); ctx.stroke();
  };
  page(cx - pw, 0); page(cx + pw, 0);
  // çevrilen sayfa: her 3 saniyede bir
  const p = (t % 3) / 3;
  if (p < 0.4) {
    const a = p / 0.4, x = cx + pw * Math.cos(a * Math.PI);
    ctx.fillStyle = `rgba(250,240,214,.95)`;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo((cx + x) / 2, cy - s * 0.08 * Math.sin(a * Math.PI), x, cy - s * 0.01);
    ctx.lineTo(x, cy - ph); ctx.quadraticCurveTo((cx + x) / 2, cy - ph - s * 0.1 * Math.sin(a * Math.PI), cx, cy - ph); ctx.fill();
    ctx.strokeStyle = "rgba(90,60,30,.4)"; ctx.stroke();
  }
  // kandil
  const lx = cx + s * 0.55, ly = cy - s * 0.05;
  ctx.fillStyle = "#b8892e"; ctx.beginPath(); ctx.ellipse(lx, ly, s * 0.06, s * 0.025, 0, 0, TAU); ctx.fill();
  E(ctx, "rgba(255,210,120,.95)", lx + s * 0.05, ly - s * 0.04 + Math.sin(t * 9) * 1.5, s * 0.012, s * 0.03);
  E(ctx, "rgba(255,250,220,.95)", lx + s * 0.05, ly - s * 0.035, s * 0.005, s * 0.012);
}

// ---------- hediye verme: kutu senden ona süzülür, açılır; sevdiği şeyse kalpler ve ışıltı
function giftBox(ctx, x, y, s, open, ribbon) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(0, s * 0.62, s * 0.55, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(0, -s * 0.4, 0, s * 0.55);
  g.addColorStop(0, "#9a2a34"); g.addColorStop(1, "#5a1020");
  ctx.fillStyle = g; ctx.fillRect(-s * 0.45, -s * 0.15, s * 0.9, s * 0.7);
  ctx.fillStyle = ribbon; ctx.fillRect(-s * 0.07, -s * 0.15, s * 0.14, s * 0.7);
  ctx.save(); ctx.translate(0, -s * 0.15 - open * s * 0.5); ctx.rotate(-open * 0.6);
  ctx.fillStyle = "#b0323e"; ctx.fillRect(-s * 0.5, -s * 0.16, s * 1, s * 0.18);
  ctx.fillStyle = ribbon; ctx.fillRect(-s * 0.07, -s * 0.16, s * 0.14, s * 0.18);
  ctx.beginPath(); ctx.ellipse(-s * 0.13, -s * 0.22, s * 0.14, s * 0.08, -0.5, 0, Math.PI * 2); ctx.ellipse(s * 0.13, -s * 0.22, s * 0.14, s * 0.08, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); ctx.restore();
}
function heart(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.4);
  ctx.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.3); ctx.fill();
}
function giving(ctx, w, h, m, t, look, ex = {}) {
  if (!ex.bg || ex.bg(ctx, w, h, m) === false) { ctx.fillStyle = "#3E0A17"; ctx.fillRect(0, 0, w, h); }
  ctx.fillStyle = "rgba(18,4,7,.35)"; ctx.fillRect(0, 0, w, h);
  const s = Math.min(w, h), fs = Math.max(13, s * 0.045);
  const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
  const fly = ease((t - 0.5) / 1.4), opened = ease((t - 2.1) / 0.5), joy = ease((t - 2.3) / 0.6);
  // sen solda hediyeyi uzatırsın; karşındaki sağda, hediye açılınca yüzü değişir
  const ts = Math.min(h * 0.85, w * 0.42), fy = h - ts * 0.9;
  drawTalker(ctx, w * 0.2, h + ts * 0.03, ts, "sen", { t, look, expr: "mutlu", gesture: t < 1.2 ? 1 : 1 - fly, seed: 1 });
  drawTalker(ctx, w * 0.8, h + ts * 0.03, ts, ex.to, { t, dir: -1, expr: joy > 0.5 ? ex.faceAfter || "mutlu" : ex.face || "dusunceli", talk: joy > 0.4 && t < 3.4 ? 1 : 0, gesture: fly > 0.55 ? 1 : 0, seed: 3 });
  nameTag(ctx, w * 0.2, h - fs * 2.1, _t("Sen"), fs); nameTag(ctx, w * 0.8, h - fs * 2.1, ex.name || "", fs);
  // kutu elden ele geçer: senin elinden onun eline, el hizasında (atılmaz)
  const bx = w * 0.32 + (w * 0.36) * fly, by = h - ts * 0.3 - Math.sin(fly * Math.PI) * ts * 0.04 + Math.sin(t * 5) * (1 - fly) * 1.5;
  const bs = s * 0.14;
  if (opened < 1 || !ex.fav) giftBox(ctx, bx, by, bs, opened, "#E8C27A");
  // ışıltı ve kalpler
  if (opened > 0) {
    const n = ex.fav ? 14 : ex.taste < 0 ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + i, r = bs * (0.4 + opened * 1.6 + (t - 2.1) * 0.5);
      const px = bx + Math.cos(a) * r, py = by - bs * 0.3 + Math.sin(a) * r * 0.7 - (t - 2.1) * s * 0.06;
      const al = Math.max(0, 1 - (t - 2.1) / 1.6);
      ctx.fillStyle = ex.taste < 0 ? `rgba(120,110,100,${al})` : `rgba(244,215,150,${al})`;
      if (ex.fav && i % 2) { ctx.fillStyle = `rgba(217,105,90,${al})`; heart(ctx, px, py, bs * 0.18); }
      else { ctx.beginPath(); ctx.arc(px, py, Math.max(1.5, bs * 0.05), 0, Math.PI * 2); ctx.fill(); }
    }
  }
  const say = ex.taste == null ? (ex.fav ? "♥" : _t("Teşekkürler")) : ex.taste >= 2 ? "♥" : ex.taste === 1 ? _t("Ne güzel!") : ex.taste === 0 ? _t("Teşekkürler") : ex.taste === -1 ? _t("Hmm…") : "!";
  if (joy > 0) bubble(ctx, w * 0.8, fy - fs * 0.6, say, joy, fs * 1.1);
}

// ---------- canlı sahne: animasyonu olmayan her iş için tablo yavaşça yaklaşır, işe göre ayrıntı eklenir
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TALK_WORDS = ["…", _t("Öyle mi?"), _t("Anlat bakalım."), _t("Hmm…"), _t("Doğru söylersin."), _t("Bilmem ki…"), _t("Evet, evet."), _t("Sonra?")];
const INK = ["ا", "ب", "ت", "ج", "د", "ر", "س", "ع", "ق", "ل", "م", "ن", "و", "ه", "ی"];
function life(ctx, w, h, m, t, look, ex = {}) {
  const mode = ex.mode || "toz", s = Math.min(w, h), dur = ex.dur || 6, p = Math.min(1, t / dur);
  ctx.save();
  if (mode === "yuru") { const z = 1.14; ctx.translate(-w * (z - 1) * p, -h * (z - 1) * 0.5); ctx.scale(z, z); }
  else { const z = 1 + 0.07 * p; ctx.translate(w * 0.5, h * 0.55); ctx.scale(z, z); ctx.translate(-w * 0.5, -h * 0.55); }
  const walkMe = mode === "yuru" && look;
  if (walkMe) { MEWALK.on = true; MEWALK.q = clamp01(t / dur); MEWALK.look = look; MEWALK.drawn = false; }
  if (!ex.bg || ex.bg(ctx, w, h, m) === false) { ctx.fillStyle = "#3E0A17"; ctx.fillRect(0, 0, w, h); }
  MEWALK.on = false;
  ctx.restore();
  const day = daylight(m);
  if (mode === "havuz") {
    const cx = w * 0.2, cy = h * 0.74;
    ctx.lineWidth = Math.max(1, s * 0.004);
    for (let i = 0; i < 4; i++) {
      const k = ((t * 0.45 + i / 4) % 1);
      ctx.strokeStyle = `rgba(235,245,255,${0.8 * (1 - k)})`;
      ctx.beginPath(); ctx.ellipse(cx, cy, s * (0.03 + k * 0.16), s * (0.01 + k * 0.045), 0, 0, TAU); ctx.stroke();
    }
    for (let i = 0; i < 9; i++) { // fıskiye damlaları
      const k = (t * 1.3 + rnd(i)) % 1, a = rnd(i + 9) * TAU;
      E(ctx, `rgba(230,240,255,${0.8 * (1 - k)})`, cx + Math.cos(a) * s * 0.05 * k, cy - s * 0.2 + s * 0.24 * k * k - s * 0.08 * Math.sin(k * Math.PI), s * 0.004, s * 0.006);
    }
  }
  if (mode === "havuz" || mode === "yuru") { // süzülen gül yaprakları ve yapraklar
    for (let i = 0; i < 10; i++) {
      const y = ((t * 0.07 + rnd(i)) % 1) * h * 1.1 - h * 0.05, x = w * rnd(i + 3) + Math.sin(t * 1.4 + i) * s * 0.04;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * (0.8 + rnd(i))); E(ctx, i % 3 ? "rgba(200,70,80,.75)" : "rgba(170,150,60,.75)", 0, 0, s * 0.012, s * 0.006); ctx.restore();
    }
    if (day > 0.4) for (let i = 0; i < 2; i++) { // kelebek
      const x = w * (0.45 + 0.3 * Math.sin(t * 0.4 + i * 2)), y = h * (0.45 + 0.12 * Math.sin(t * 0.9 + i)), f = Math.abs(Math.sin(t * 12 + i)) * s * 0.012;
      E(ctx, "rgba(250,236,190,.9)", x - f * 0.6, y, f, s * 0.008); E(ctx, "rgba(250,236,190,.9)", x + f * 0.6, y, f, s * 0.008);
    }
  }
  if (mode === "tasi") {
    // sen: sırtında denk, bir uçtan öbür uca taşırsın; boş dönüşte yığından yenisini alırsın; yanında bir hamal
    const ps = Math.min(h * 0.6, w * 0.3), fy = h * 1.0, per = 4, k = (t % per) / per, loaded = k < 0.5, q = loaded ? k * 2 : (1 - k) * 2;
    const x0 = w * 0.18, x1 = w * 0.78, x = x0 + (x1 - x0) * q;
    for (let i = 0; i < 4; i++) { ctx.fillStyle = ["#8a6a3a", "#7a5a2a", "#a08050"][i % 3]; ctx.fillRect(w * 0.04 + (i % 2) * ps * 0.2, fy - ps * 0.14 * (1 + Math.floor(i / 2)), ps * 0.19, ps * 0.13); }
    const done = Math.floor(t / per); for (let i = 0; i < Math.min(5, done); i++) { ctx.fillStyle = ["#8a6a3a", "#a08050"][i % 2]; ctx.fillRect(w * 0.84 + (i % 2) * ps * 0.2, fy - ps * 0.14 * (1 + Math.floor(i / 2)), ps * 0.19, ps * 0.13); }
    // yüklüyken denk sırtta, omzun arkasında (gövdenin arkasında çizilir), kollar öne eğik tutar
    if (loaded) { ctx.fillStyle = "#c8b080"; ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x - ps * 0.13, fy - ps * 0.72, ps * 0.13, ps * 0.16, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - ps * 0.2, fy - ps * 0.86); ctx.lineTo(x - ps * 0.06, fy - ps * 0.6); ctx.stroke(); }
    person(ctx, x, fy, ps, { ...ME, act: "walk", t: t * 1.4, dir: loaded ? 1 : -1, robe: (look && look.robe) || "#2f6b55", trim: (look && look.trim) || "#E8C27A", armTo: loaded ? [0.02, -0.86] : undefined });
    const hx = w * 0.5 + Math.sin(t * 0.8) * w * 0.25;
    person(ctx, hx, fy + ps * 0.02, ps * 0.92, { act: "carry", t: t * 1.3 + 2, dir: Math.cos(t * 0.8) > 0 ? 1 : -1, robe: "#6a5a3a", hat: "takke", beard: "#3a2a1a", item: "#a08050", seed: 6 });
  }
  if (mode === "konus") {
    const i = Math.floor(t / 1.7), k = (t % 1.7) / 1.7, a = k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1;
    const left = i % 2 === 0, word = TALK_WORDS[Math.floor(rnd(i + (ex.seed || 0)) * TALK_WORDS.length)];
    // konuşanlar ön planda görünür: hamamda peştemallı iki kişi, başka yerde kaftanlı iki kişi; balon konuşanın başında
    const ps = Math.min(h * 0.66, w * 0.34), fy = h * 1.02, xs = [w * 0.3, w * 0.7], sd = ex.seed || 0;
    const ROBES = ["#5a2a2a", "#2a4a3a", "#3a4a6a", "#6a4a2a", "#4a2a4a"], BEARDS = ["#3a2414", "#6a5a4a", "#2a1a10", "#8a7a6a"];
    xs.forEach((x, j) => {
      const dir = j ? -1 : 1, talking = (j === 0) === left, sw = talking ? Math.sin(t * 6) * 0.03 : 0;
      if (ex.place === "hamam") bather(ctx, x, fy, ps, { t, dir, pest: j ? "#2f6a8a" : "#b8353a", beard: BEARDS[(sd + j) % 4], seed: sd + j * 3, towel: true, front: [0.2, -0.62 + sw - (talking ? 0.06 : 0)], frontPose: talking ? "open" : "rest" });
      else person(ctx, x, fy, ps, { act: talking ? "talk" : "stand", t: t + j, dir, robe: ROBES[(sd + j) % 5], hat: j ? "sarik" : "kavuk", beard: BEARDS[(sd + j * 2) % 4], seed: sd + j * 3 });
    });
    bubble(ctx, xs[left ? 0 : 1], fy - ps * 1.08, word, a, Math.max(13, s * 0.042));
  }
  if (mode === "buhar") {
    for (let i = 0; i < 14; i++) {
      const k = (t * 0.12 + rnd(i)) % 1, x = w * rnd(i + 5) + Math.sin(t + i) * s * 0.05;
      const g = ctx.createRadialGradient(x, h * (1 - k), 0, x, h * (1 - k), s * (0.08 + k * 0.15));
      g.addColorStop(0, `rgba(255,255,255,${0.22 * Math.sin(k * Math.PI)})`); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
  }
  if (mode === "kalem") {
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let i = 0; i < 8; i++) {
      const k = (t * 0.18 + rnd(i)) % 1, x = w * (0.15 + 0.7 * rnd(i + 2)), y = h * (0.75 - k * 0.45);
      ctx.fillStyle = `rgba(244,215,150,${0.55 * Math.sin(k * Math.PI)})`;
      ctx.font = _t`${Math.round(s * (0.05 + rnd(i + 7) * 0.04))}px serif`; ctx.fillText(INK[(i + Math.floor(t / 3)) % INK.length], x, y);
    }
  }
  if (mode === "toz" || mode === "kalem") { // ışıkta uçuşan toz
    for (let i = 0; i < 18; i++) {
      const k = (t * 0.05 + rnd(i)) % 1, x = w * rnd(i + 11) + Math.sin(t * 0.7 + i) * s * 0.03;
      E(ctx, `rgba(255,228,170,${0.5 * Math.sin(k * Math.PI)})`, x, h * (1 - k), s * 0.003, s * 0.003);
    }
  }
  if (day < 0.5) lampGlow(ctx, w * 0.5, h * 0.45, s * 0.6, (0.5 - day) * (0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 3.1)));
}

// ============================================================ mektup: birinci ağızdan yazma, mühürleme, ulağa verme
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
// Sağdan sola akan divanî benzeri satır: kelimeler, ilmekler, noktalar
function inkLine(ctx, xr, xl, y, amp, seed, p) {
  const len = xr - xl, end = xr - len * p;
  ctx.beginPath(); let pen = false, x = xr;
  for (let i = 0; x > end; i++) {
    const wordLen = len * (0.08 + rnd(seed + i) * 0.12), gap = len * 0.025;
    const x0 = x, x1 = Math.max(end, x - wordLen);
    for (let xx = x0; xx >= x1; xx -= 1.5) {
      const ph = (x0 - xx) / amp;
      const yy = y - Math.abs(Math.sin(ph * 1.3 + seed)) * amp * (0.4 + 0.6 * rnd(seed + i * 3 + Math.floor(ph))) + Math.sin(ph * 2.6) * amp * 0.15;
      if (!pen) { ctx.moveTo(xx, yy); pen = true; } else ctx.lineTo(xx, yy);
    }
    pen = false;
    if (x1 > end && rnd(seed + i * 7) > 0.5) { ctx.moveTo(x1 + wordLen * 0.4 + 1.5, y - amp * 1.5); ctx.arc(x1 + wordLen * 0.4, y - amp * 1.5, 1.2, 0, TAU); }
    x = x1 - gap;
  }
  ctx.stroke();
  return [end, y];
}
function hand(ctx, x, y, s, robe, angle = -0.6, pen = true) {
  ctx.save(); ctx.translate(x, y);
  if (pen) { ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = s * 0.05; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.9 * Math.cos(angle + 1.2), s * 0.9 * Math.sin(angle + 1.2) - s * 0.9); ctx.stroke(); }
  ctx.rotate(angle);
  E(ctx, "#d9a882", s * 0.2, s * 0.25, s * 0.28, s * 0.2);
  E(ctx, "#c9946c", s * 0.02, s * 0.1, s * 0.09, s * 0.06);
  ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(s * 0.3, s * 0.15); ctx.lineTo(s * 1.6, s * 0.2); ctx.lineTo(s * 1.6, s * 0.9); ctx.lineTo(s * 0.35, s * 0.5); ctx.fill();
  ctx.fillStyle = "#E8C27A"; ctx.fillRect(s * 0.33, s * 0.12, s * 0.08, s * 0.42);
  ctx.restore();
}
function foldedLetter(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = s * 0.3;
  ctx.fillStyle = "#efe2c0"; ctx.fillRect(-s, -s * 0.6, s * 2, s * 1.2); ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(120,90,50,.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-s, -s * 0.6); ctx.lineTo(0, s * 0.1); ctx.lineTo(s, -s * 0.6); ctx.stroke();
  E(ctx, "#8a1420", 0, s * 0.1, s * 0.28, s * 0.28); E(ctx, "#b0323e", -s * 0.06, s * 0.04, s * 0.12, s * 0.1);
  ctx.restore();
}
// mektubun satırları oyuncunun seçtiği dilde (lang.js)
// Kalemi tutan el: sağ alttan gelen yen, altın kenar, parmaklar ve kamış kalem
function writingHand(ctx, x, y, s, robe) {
  const L = s * 0.32;
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = Math.max(2, s * 0.008); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.55, -L * 0.62); ctx.stroke();               // kamış kalem
  ctx.strokeStyle = "#1a0a04"; ctx.lineWidth = Math.max(1.5, s * 0.005); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.05, -L * 0.06); ctx.stroke();
  const g = ctx.createLinearGradient(L * 0.2, 0, L * 0.6, 0); g.addColorStop(0, "#e6b48e"); g.addColorStop(1, "#b98260");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(L * 0.2, -L * 0.2, L * 0.09, L * 0.045, -0.85, 0, TAU); ctx.fill();          // işaret parmağı
  ctx.beginPath(); ctx.ellipse(L * 0.13, -L * 0.1, L * 0.08, L * 0.04, -0.4, 0, TAU); ctx.fill();          // başparmak
  ctx.beginPath(); ctx.ellipse(L * 0.36, -L * 0.18, L * 0.17, L * 0.12, -0.5, 0, TAU); ctx.fill();         // el
  ctx.beginPath(); ctx.ellipse(L * 0.3, -L * 0.06, L * 0.09, L * 0.045, -0.2, 0, TAU); ctx.fill();         // kıvrık parmaklar
  const sg = ctx.createLinearGradient(L * 0.5, 0, L * 1.4, 0); sg.addColorStop(0, shadeC(robe, 1.15)); sg.addColorStop(1, shadeC(robe, 0.6));
  ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(L * 0.44, -L * 0.34); ctx.lineTo(L * 1.6, -L * 0.1); ctx.lineTo(L * 1.6, L * 0.6); ctx.lineTo(L * 0.5, -L * 0.02); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#E8C27A"; ctx.lineWidth = L * 0.05; ctx.beginPath(); ctx.moveTo(L * 0.46, -L * 0.33); ctx.lineTo(L * 0.52, -L * 0.03); ctx.stroke();
  ctx.restore();
}
function writing(ctx, w, h, m, t, look, ex = {}) {
  const robe = (look && look.robe) || "#2f6b55", sMin = Math.min(w, h);
  const WRITE = 5.2, FOLD = 6.2, SWITCH = 6.8;
  if (t < SWITCH) {
    const M = drawFlat(ctx, w, h, m, "masa", { t, zoom: 1.04 + t * 0.006 });
    const [pl, pt] = M(0.22, 0.12), [pr, pb] = M(0.76, 0.9);
    const fold = ease((t - WRITE) / (FOLD - WRITE - 0.3));
    const cx = (pl + pr) / 2, cy = (pt + pb) / 2;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1 - fold * 0.75, 1 - fold * 0.82); ctx.translate(-cx, -cy);
    if (fold > 0) { ctx.fillStyle = `rgba(236,224,196,${fold})`; ctx.fillRect(pl, pt, pr - pl, pb - pt); }
    // satırlar seçilen dilde; sağdan sola ya da soldan sağa, kalemin ucu ilerledikçe görünür
    const L = letterScript(), LINES = L.lines;
    const pw = pr - pl, ph = pb - pt, lines = LINES.length, lh = ph * 0.74 / (lines + 1);
    const fsz = Math.max(9, Math.min(lh * 0.62, pw * 0.055));
    const prog = clamp01(t / WRITE) * (lines + 0.4);
    ctx.direction = L.rtl ? "rtl" : "ltr"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    let tip = [L.rtl ? pr - pw * 0.1 : pl + pw * 0.1, pt + lh * 1.5];
    for (let i = 0; i <= lines; i++) {
      const p = clamp01(prog - i), y = pt + ph * 0.1 + lh * (i + 0.9);
      if (p <= 0) break;
      const head = i === 0, txt = head ? L.head : LINES[i - 1];
      ctx.font = `${L.italic && !head ? "italic " : ""}${head ? 700 : 400} ${Math.round(fsz * (head ? 0.95 : 1))}px ${L.font}`;
      const full = ctx.measureText(txt).width, tw = Math.min(full, pw * 0.82), sc = tw / full;
      // satırın sol kenarı: başlık ortada, diğerleri dile göre sağa ya da sola yaslı
      const left = head ? cx - tw / 2 : L.rtl ? pr - pw * 0.09 - tw : pl + pw * 0.09;
      const a = L.rtl ? left + tw * (1 - p) : left, b = L.rtl ? left + tw : left + tw * p;
      ctx.save(); ctx.beginPath(); ctx.rect(a - 1, y - fsz * 1.4, b - a + 2, fsz * 2); ctx.clip();
      ctx.translate(left, y); ctx.scale(sc, 1); ctx.direction = L.rtl ? "rtl" : "ltr"; ctx.textAlign = "left";
      ctx.fillStyle = head ? "#8a1f2e" : "#24130a"; ctx.fillText(txt, 0, 0); ctx.restore();
      tip = [L.rtl ? a : b, y - fsz * 0.3];
    }
    ctx.direction = "ltr"; ctx.textAlign = "left";
    ctx.restore();
    if (fold > 0.95) { // mühür basılır
      const k = ease((t - FOLD + 0.3) / 0.4);
      foldedLetter(ctx, cx, cy, sMin * 0.12 * (1 + (1 - k) * 0.4), 0);
      if (k < 1) { ctx.fillStyle = `rgba(255,230,180,${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(cx, cy + sMin * 0.012, sMin * 0.08 * (1 + k), 0, TAU); ctx.fill(); }
    }
    if (t < WRITE) writingHand(ctx, tip[0], tip[1] + Math.sin(t * 14) * 1.2, sMin, robe);
    if (t > SWITCH - 0.6) { ctx.fillStyle = `rgba(18,4,7,${(t - SWITCH + 0.6) / 0.6})`; ctx.fillRect(0, 0, w, h); }
    return;
  }
  // ulağa verme: avluya çıkar, ulağa yürür, mektubu eline verirsin; ulak heybeye koyup yola çıkar
  const u = t - SWITCH;
  const walkK = ease((u - 0.2) / 1.5), give = clamp01((u - 1.75) / 0.45), bag = clamp01((u - 2.3) / 0.6);
  const st = { robe, trim: (look && look.trim) || "#E8C27A", mx: lerp(-80, 660, walkK), mact: u > 0.2 && u < 1.7 ? "walk" : "stand", cx: 860, hx: 1010 };
  st.marm = u < 2.25 ? [0.2, -0.57] : null;          // mektubu tutan el öne uzanır
  st.carm = u < 1.6 ? null : u < 2.3 ? [0.17, -0.57] : u < 3 ? [-0.1, -0.62] : null;
  if (u > 2.3 && u < 3) st.cdir = 1;                  // heybeye döner
  const fast = !!ex.fast;
  if (u > 3.3) {
    // at sağa döner; hızlı ulak atlanıp dörtnala, ötekisi atını yedeğine alıp yürüyerek çıkar
    st.hdir = 1;
    if (fast) { st.cx = null; st.rider = true; if (u > 3.6) { st.gallop = true; st.hx = 1010 + Math.pow(u - 3.6, 1.6) * 520; } }
    else { st.cact = u > 3.8 ? "walk" : "bend"; st.cdir = u > 3.8 ? 1 : -1; if (u > 3.8) { const d = (u - 3.8) * 260; st.cx = 860 + d; st.hx = 1010 + d; } }
  }
  const M = drawFlat(ctx, w, h, m, "ulak", { t, fx: 0.8, ulak: st });
  // mektup: önce senin elinde, sonra ulağın elinde, sonra heybeye
  const meHand = M.P(st.mx + 0.2 * 500, 820 - 0.57 * 500), cHand = M.P(860 - 0.17 * 520, 812 - 0.57 * 520), bagP = M.P(1010 + 62, 740 - 210);
  if (bag < 1) {
    let [lx, ly] = give < 1 ? [lerp(meHand[0], cHand[0], ease(give)), lerp(meHand[1], cHand[1], ease(give))] : [lerp(cHand[0], bagP[0], ease(bag)), lerp(cHand[1], bagP[1], ease(bag)) - Math.sin(bag * Math.PI) * sMin * 0.05];
    foldedLetter(ctx, lx, ly, sMin * 0.045 * (1 - bag * 0.5), -0.15 + give * 0.15);
  }
  if (u < 0.5) { ctx.fillStyle = `rgba(18,4,7,${1 - u / 0.5})`; ctx.fillRect(0, 0, w, h); }
  if (u > 3.1) {
    const [bx, by] = fast ? M.P(Math.min(st.hx + 10, 1300), 740 - 215 - 1.15 * 340) : M.P(Math.min(st.cx, 1300), 812 - 1.15 * 520);
    bubble(ctx, bx, by, fast ? _t("Hemen yola çıkıyorum, şehzadem!") : _t("Emredersiniz, şehzadem."), clamp01((u - 3.1) * 3) * (1 - clamp01((u - 5.6) * 2)), Math.max(13, sMin * 0.042));
  }
}

// Uyuyan şehzade: beyaz entari, açık başta kara saç, kapalı gözler; kol yorganın üstünde
function sleeper(ctx, hx, hy, ang, lie, q, e) {
  const SK = "#e0b08a", SKD = "#c08a66", GOWN = "#f2ece0", GL = "#c8bca4", HAIR = "#2a1a10", TL = 150;
  // bacaklar: kalçadan ayağa, dizler hafif kalkık (yorgan altında da şekli belli)
  ctx.fillStyle = GOWN; ctx.strokeStyle = GL; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(hx - 6, hy - 30); ctx.quadraticCurveTo(hx + 110, hy - 46, hx + 230, hy - 22); ctx.lineTo(hx + 250, hy - 14);
  ctx.quadraticCurveTo(hx + 262, hy - 40, hx + 272, hy - 12); ctx.lineTo(hx + 270, hy + 10); ctx.lineTo(hx - 6, hy + 12); ctx.closePath(); ctx.fill(); ctx.stroke();
  // gövde, boyun, baş: kalçadan döner (yerel x gövde boyunca, +y yüzün baktığı yan)
  ctx.save(); ctx.translate(hx, hy - 8); ctx.rotate(ang);
  ctx.fillStyle = GOWN; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(TL - 18, -38); ctx.quadraticCurveTo(TL + 4, -36, TL + 4, -10); ctx.lineTo(TL + 4, 16); ctx.quadraticCurveTo(TL + 4, 38, TL - 18, 36); ctx.lineTo(0, 32); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#d8ccb0"; ctx.beginPath(); ctx.moveTo(TL - 6, 4); ctx.lineTo(TL - 40, 6); ctx.stroke();   // yaka yırtmacı
  E(ctx, SK, TL + 14, 0, 14, 12);                                    // boyun
  const H = TL + 46;
  E(ctx, SK, H, 2, 33, 30);                                          // baş
  ctx.fillStyle = HAIR; ctx.beginPath(); ctx.ellipse(H + 4, -8, 34, 26, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();   // saç, ensede
  E(ctx, SKD, H - 6, -30, 7, 10);                                    // kulak
  ctx.fillStyle = ME.beard; ctx.beginPath(); ctx.moveTo(H - 4, -6); ctx.quadraticCurveTo(H - 30, 4, H - 26, 26); ctx.quadraticCurveTo(H - 14, 38, H + 2, 30); ctx.quadraticCurveTo(H - 10, 22, H - 8, 4); ctx.closePath(); ctx.fill();   // kısa sakal: kulaktan çeneye
  ctx.strokeStyle = "#4a2a18"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(H + 6, 14, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();          // kapalı göz
  ctx.beginPath(); ctx.moveTo(H + 1, 6); ctx.lineTo(H + 13, 5); ctx.stroke();                      // kaş
  ctx.fillStyle = SK; ctx.beginPath(); ctx.moveTo(H + 20, 24); ctx.quadraticCurveTo(H + 26, 36, H + 16, 34); ctx.fill();   // burun
  ctx.strokeStyle = "#8a4a3a"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(H + 26, 20); ctx.quadraticCurveTo(H + 30, 24, H + 28, 28); ctx.stroke();   // dudak
  ctx.restore();
  // yorgan: ayak ucundan göğse doğru çekilir; çintemani benekli, sırmalı kenar
  if (lie > 0.5) {
    const x0 = hx + 286, x1 = lerp(hx - 10, hx - TL * 0.72, q), top = hy - 50;   // yorgan bacakların üstünde durur; elinle kenarından tutup göğsüne çekersin
    ctx.fillStyle = "#8a1f2a"; ctx.beginPath(); ctx.moveTo(x0, hy + 40); ctx.lineTo(x0, top + 22);
    ctx.quadraticCurveTo(hx + 262, top - 6, hx + 230, top + 14); ctx.quadraticCurveTo(hx + 120, top - 2, Math.max(x1, hx) , top + 8);
    if (x1 < hx) ctx.quadraticCurveTo(lerp(hx, x1, 0.5), top - 8, x1, top + 6);
    ctx.lineTo(x1 - 6, hy + 40); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#E8C27A"; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = "rgba(232,194,122,.55)";
    for (let x = x1; x < x0; x += 40) for (let y = top + 18; y < hy + 40; y += 26) { E(ctx, "rgba(232,194,122,.5)", x + ((y / 26) % 2) * 20, y, 4, 4); E(ctx, "rgba(232,194,122,.5)", x + 8 + ((y / 26) % 2) * 20, y, 4, 4); }
    ctx.restore();
    ctx.strokeStyle = "#E8C27A"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x1 + 4, top + 8); ctx.lineTo(x1 - 2, hy + 38); ctx.stroke();   // katlanmış kenar
  }
  // kol: omuzdan yorganın üstüne uzanır, el göğüste; nefesle hafifçe iner kalkar
  if (lie > 0.6) {
    // el yorganın kenarını kavrar ve çeker; bitince göğüste durur
    const br = Math.sin(e * 1.6) * 2, sx = hx - TL + 20, sy = hy - 36 + br;
    const x1 = lerp(hx - 10, hx - TL * 0.72, q), tx = q < 1 ? x1 + 4 : sx + 104, ty = q < 1 ? hy - 44 : sy - 6;
    const mx = (sx + tx) / 2, my = Math.min(sy, ty) - 22;
    ctx.strokeStyle = GOWN; ctx.lineWidth = 22; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, tx - 8, ty); ctx.stroke();
    ctx.strokeStyle = GL; ctx.lineWidth = 1.5; ctx.stroke();
    E(ctx, SK, tx, ty, 13, 10);
    if (q < 1) { ctx.strokeStyle = SKD; ctx.lineWidth = 2; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(tx - 4 + i * 5, ty - 6); ctx.lineTo(tx - 2 + i * 5, ty + 8); ctx.stroke(); } }
  }
}

// ============================================================ uyku: yatağa uzanma, kararma, sonra rüya (dreamart.js)
export function drawSleep(ctx, w, h, m, e, look, dream, ex) {
  const sMin = Math.min(w, h), robe = (look && look.robe) || "#2f6b55";
  if (e < 4.2) {
    const M = drawFlat(ctx, w, h, m, "yatak", { t: e, zoom: 1 + e * 0.01, robe, trim: (look && look.trim) || "#E8C27A" });
    ctx.save(); ctx.translate(M.ox, M.oy); ctx.scale(M.s, M.s);
    // yatağın kenarında oturur, sonra yavaşça uzanır; yorgan göğsüne kadar çekilir
    const lie = ease(e / 1.5), hx = 540, hy = 548, ang = lerp(-Math.PI / 2 - 0.15, -Math.PI + 0.06, lie), q = ease((e - 1.3) / 0.9);
    sleeper(ctx, hx, hy, ang, lie, q, e);
    E(ctx, `rgba(255,214,130,${Math.max(0, 1 - e / 2)})`, 100, 556, 7, 12);
    lampGlow(ctx, 100, 556, 300, Math.max(0, 0.8 - e / 2));
    ctx.restore();
    // mum söner, oda kararır
    const dark = clamp01((e - 1.9) / 2.1);
    ctx.fillStyle = `rgba(4,2,6,${dark})`; ctx.fillRect(0, 0, w, h);
    return;
  }
  ctx.fillStyle = "#050206"; ctx.fillRect(0, 0, w, h);
  // karanlıkta "z" harfleri
  if (e < 6.5) for (let i = 0; i < 3; i++) {
    const k = ((e - 4.2) * 0.6 + i / 3) % 1;
    ctx.fillStyle = `rgba(232,194,122,${0.5 * Math.sin(k * Math.PI)})`; ctx.font = _t`600 ${Math.round(sMin * (0.05 + k * 0.04))}px "Cormorant Garamond", serif`;
    ctx.fillText("z", w * 0.55 + k * sMin * 0.15, h * 0.62 - k * sMin * 0.25);
  }
  if (e < 5.2) return;
  // rüya (ya da rüyasız, deliksiz bir uyku)
  const a = ease((e - 5.2) / 1.6);
  ctx.save(); ctx.globalAlpha = a;
  drawDream(ctx, w, h, dream, e - 5.2, look, ex);
  ctx.restore();
}

// ============================================================ at tımarı: ahırda Kırat durur, kaşağı böğründe ve boynunda gidip gelir
function grooming(ctx, w, h, m, t, look, ex = {}) {
  const eat = t > 7 ? Math.min(1, (t - 7) / 0.8) * 0.5 : 0;
  const M = drawFlat(ctx, w, h, m, "ahir", { t, quiet: true, saddled: false, eat, fx: 0.4, horse: ex.horse ? { coat: ex.horse.coat, mane: ex.horse.mane, tack: {} } : null });
  const s = Math.min(w, h), robe = (look && look.robe) || "#2f6b55";
  // atın yeri: sanal (560,690), boy 420 → böğür ve boyun bölgeleri
  const zone = t < 4 ? [[440, 420], [590, 445]] : [[730, 360], [770, 315]];
  const at = q => M.P(zone[0][0] + (zone[1][0] - zone[0][0]) * q, zone[0][1] + (zone[1][1] - zone[0][1]) * q);
  const k = (Math.sin(t * 3.4) + 1) / 2, [bx, by] = at(k);
  for (let i = 0; i < 6; i++) { const [gx, gy] = at((Math.sin(t * 3.4 - i * 0.25) + 1) / 2); E(ctx, `rgba(255,250,235,${0.35 * (1 - i / 6)})`, gx, gy, s * 0.05, s * 0.016); }
  // sen: atın yanında, sırtın bize dönük; omzundan kaşağıya uzanan kol
  const px = bx - s * 0.16, py = h + s * 0.02, ps = Math.min(s * 0.62, (py - by) * 1.15);
  ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(px - ps * 0.17, py - ps * 0.78); ctx.quadraticCurveTo(px, py - ps * 0.86, px + ps * 0.17, py - ps * 0.78); ctx.lineTo(px + ps * 0.24, py); ctx.lineTo(px - ps * 0.24, py); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shadeC(robe, 0.55); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#E8C27A"; ctx.fillRect(px - ps * 0.2, py - ps * 0.42, ps * 0.4, ps * 0.03);
  E(ctx, "#c9946c", px, py - ps * 0.86, ps * 0.07, ps * 0.07);
  E(ctx, "#f2ece0", px, py - ps * 0.94, ps * 0.11, ps * 0.08);
  const shx = px + ps * 0.13, shy = py - ps * 0.74;
  ctx.strokeStyle = robe; ctx.lineWidth = ps * 0.09; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(shx, shy); ctx.lineTo(bx + s * 0.025, by + s * 0.025); ctx.stroke();
  E(ctx, "#d9a882", bx + s * 0.02, by + s * 0.025, s * 0.024, s * 0.02);
  ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.3 + (k - 0.5) * 0.4);
  ctx.fillStyle = "#5a3a20"; ctx.fillRect(-s * 0.035, -s * 0.018, s * 0.07, s * 0.032);
  ctx.fillStyle = "#c9a24a"; for (let i = 0; i < 6; i++) ctx.fillRect(-s * 0.032 + i * s * 0.012, -s * 0.03, s * 0.004, s * 0.013);
  ctx.restore();
  for (let i = 0; i < 9; i++) { const q = (t * 1.3 + rnd(i)) % 1; E(ctx, `rgba(235,215,175,${0.6 * (1 - q)})`, bx + (rnd(i + 2) - 0.5) * s * 0.1, by + q * s * 0.18, 1.4 + q * 2.4, 1.4 + q * 2.4); }
  if (t > 7) { // yem kovası konur, Kırat başını eğip yer
    const q = Math.min(1, (t - 7) / 0.6), [kx, ky] = M.P(860, 700), u = M.s;
    ctx.fillStyle = "#6a4a2a"; ctx.beginPath(); ctx.moveTo(kx - 50 * u, ky - 70 * u * q); ctx.lineTo(kx + 50 * u, ky - 70 * u * q); ctx.lineTo(kx + 40 * u, ky); ctx.lineTo(kx - 40 * u, ky); ctx.fill();
    E(ctx, ex.oats ? "#d9b860" : "#c8a868", kx, ky - 70 * u * q, 46 * u, 12 * u);
    const [hx2, hy2] = M.P(880, 230);
    bubble(ctx, hx2, hy2, ex.oats ? _t("♥ Kişner!") : _t("Hıhh…"), q, Math.max(13, s * 0.045));
  }
}
function shadeC(hex, k) { const n = parseInt(hex.slice(1), 16), c = v => Math.round(Math.min(255, v * k)); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; }

export const ACTION_ANIMS = { disari: outside, kosu: running, pencere: windowView, binis: ride, okuma: reading, hediye: giving, sahne: life, mektup: writing, timar: grooming };
export function drawAction(ctx, w, h, m, id, t, look, extra) {
  const f = ACTION_ANIMS[id]; if (!f) return false;
  f(ctx, w, h, m, t, look, extra); return true;
}
