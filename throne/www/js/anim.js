// Faaliyet animasyonları: bir şey yaptığında gerçekten görürsün.
// drawAction(ctx, w, h, m, id, t, look): t = animasyonun başından beri geçen saniye.
import { drawSky, drawHills, daylight, shade, nightVeil, drawFigure, lampGlow } from "./art.js";
import { paintingImg, coverImage } from "./paint.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);

// ---------- koşan at (bacaklar dörtnal döngüsünde)
export function gallopHorse(ctx, x, y, s, t, o = {}) {
  const k = o.k ?? 1, dir = o.dir || 1, coat = o.coat || "#7a4a2a", dark = shade(o.mane || "#2a1a10", k);
  const ph = t * (o.speed || 9);
  const bob = Math.sin(ph * 2) * s * 0.03;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(dir, 1);
  const body = shade(coat, k), leg = shade(coat, k * 0.8);
  // bacaklar: önler ve arkalar ters fazda
  ctx.strokeStyle = leg; ctx.lineCap = "round"; ctx.lineWidth = s * 0.07;
  const legAt = (bx, p) => {
    const a = Math.sin(p) * 0.7, kx = bx + Math.sin(p) * s * 0.18, ky = -s * 0.05;
    ctx.beginPath(); ctx.moveTo(bx, -s * 0.22); ctx.lineTo(kx, ky + s * 0.05);
    ctx.lineTo(kx + Math.sin(p + a) * s * 0.12, s * 0.2 - Math.max(0, Math.cos(p)) * s * 0.1); ctx.stroke();
  };
  legAt(-s * 0.38, ph); legAt(-s * 0.3, ph + 0.6); legAt(s * 0.3, ph + Math.PI); legAt(s * 0.38, ph + Math.PI + 0.6);
  // gövde
  E(ctx, body, 0, -s * 0.28, s * 0.52, s * 0.2);
  // boyun ve baş
  ctx.fillStyle = body; ctx.beginPath();
  ctx.moveTo(s * 0.3, -s * 0.4); ctx.lineTo(s * 0.62, -s * 0.78); ctx.lineTo(s * 0.78, -s * 0.7); ctx.lineTo(s * 0.5, -s * 0.24); ctx.fill();
  E(ctx, body, s * 0.8, -s * 0.66, s * 0.17, s * 0.09);
  // yele ve kuyruk dalgalanır
  ctx.strokeStyle = dark; ctx.lineWidth = s * 0.07;
  ctx.beginPath(); ctx.moveTo(s * 0.62, -s * 0.8);
  ctx.quadraticCurveTo(s * 0.4, -s * 0.62 + Math.sin(ph) * s * 0.05, s * 0.28, -s * 0.42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.34);
  ctx.quadraticCurveTo(-s * 0.78, -s * 0.38 + Math.sin(ph * 1.3) * s * 0.1, -s * 0.9, -s * 0.22 + Math.sin(ph) * s * 0.08); ctx.stroke();
  E(ctx, "#140c08", s * 0.84, -s * 0.7, s * 0.02, s * 0.02);
  // binici
  if (o.rider) {
    const r = o.rider;
    ctx.fillStyle = shade(r.robe, k);
    ctx.beginPath(); ctx.moveTo(-s * 0.18, -s * 0.42); ctx.lineTo(s * 0.12, -s * 0.42); ctx.lineTo(s * 0.08, -s * 0.85); ctx.lineTo(-s * 0.1, -s * 0.85); ctx.fill();
    ctx.strokeStyle = shade(r.trim || "#e3c06a", k); ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.6); ctx.lineTo(s * 0.1, -s * 0.6); ctx.stroke();
    E(ctx, shade("#d9b48f", k), 0, -s * 0.94, s * 0.09, s * 0.09);
    E(ctx, shade(r.head === "sipahi" ? "#b8b8c0" : "#f2ead8", k), 0, -s * 1.03, s * 0.12, s * 0.08);
    if (r.head === "sipahi") { ctx.fillStyle = shade("#b8b8c0", k); ctx.fillRect(-s * 0.01, -s * 1.2, s * 0.02, s * 0.12); }
    if (r.plume) E(ctx, "#f4efe4", s * 0.03, -s * 1.15, s * 0.03, s * 0.08);
    // pelerin uçuşur
    ctx.fillStyle = shade(r.cape || r.robe, k * 0.8);
    ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.85); ctx.quadraticCurveTo(-s * 0.4, -s * 0.8 + Math.sin(ph) * s * 0.05, -s * 0.55, -s * 0.6 + Math.sin(ph * 1.2) * s * 0.06); ctx.lineTo(-s * 0.15, -s * 0.5); ctx.fill();
    if (r.lance) { ctx.strokeStyle = shade("#6b4a2a", k); ctx.lineWidth = s * 0.025; ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.5); ctx.lineTo(s * 0.5, -s * 1.4); ctx.stroke();
      ctx.fillStyle = shade("#a8122a", k); ctx.beginPath(); ctx.moveTo(s * 0.46, -s * 1.34); ctx.lineTo(s * 0.3, -s * 1.3); ctx.lineTo(s * 0.4, -s * 1.22); ctx.fill(); }
  }
  ctx.restore();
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
  ctx.font = `500 ${fs}px Spectral, Georgia, serif`;
  const tw = ctx.measureText(text).width, pw = tw + fs * 1.1, ph = fs * 1.7;
  const bx = Math.max(4, Math.min(ctx.canvas.clientWidth - pw - 4, x - pw / 2)), by = y - ph - fs * 0.6;
  ctx.fillStyle = "rgba(251,246,234,.96)"; ctx.strokeStyle = "rgba(90,60,30,.55)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, pw, ph, fs * 0.5) : ctx.rect(bx, by, pw, ph); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - fs * 0.3, by + ph); ctx.lineTo(x, by + ph + fs * 0.6); ctx.lineTo(x + fs * 0.3, by + ph); ctx.fill();
  ctx.fillStyle = "#3a2414"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(text, bx + fs * 0.55, by + ph / 2);
  ctx.restore();
}

const TALK = [
  ["Zigetvar'dan haber var mı?", "Ulaklar susuyor, kardeş."],
  ["Narh yine arttı, bir okka et kaç oldu!", "Kadı efendi duysun bunu."],
  ["Kervan Bursa'dan ipek getirmiş!", "Hacı Ömer hepsini alır."],
  ["Şehzademizi gördün mü?", "Kapıda, bize bakıyor!"],
  ["Çömlekçiler fırınları yaktı.", "Bu yıl çini bol olacak."],
];
const PEOPLE = [
  { robe: "#6b3a2a", trim: "#d9b48f", head: "sarik" },
  { robe: "#3c5a6e", trim: "#e3c06a", head: "sarik" },
  { robe: "#8a6a3a", trim: "#f0e0b0", head: "sarik" },
  { robe: "#5a2a4a", trim: "#e3c06a", head: "sarik" },
];

// ============================================================ kapıdan dışarısı
function outside(ctx, w, h, m, t) {
  const k = 0.35 + 0.65 * daylight(m), night = daylight(m) < 0.25;
  const hor = h * 0.5;
  drawSky(ctx, 0, 0, w, hor + 4, m);
  drawHills(ctx, 0, h * 0.12, w, hor - h * 0.12 + 2, m);
  // ova ve yol
  const g = ctx.createLinearGradient(0, hor, 0, h);
  g.addColorStop(0, shade("#b39a6a", k)); g.addColorStop(1, shade("#8f7a4e", k));
  ctx.fillStyle = g; ctx.fillRect(0, hor, w, h - hor);
  ctx.fillStyle = shade("#cdb68a", k);
  ctx.beginPath(); ctx.moveTo(0, h * 0.66); ctx.quadraticCurveTo(w * 0.5, h * 0.6, w, h * 0.68); ctx.lineTo(w, h * 0.8); ctx.quadraticCurveTo(w * 0.5, h * 0.72, 0, h * 0.8); ctx.fill();
  // uzakta selviler
  for (let i = 0; i < 8; i++) { const cx = w * (0.06 + i * 0.13), cy = hor + h * 0.04; ctx.fillStyle = shade("#3e5a3a", k); ctx.beginPath(); ctx.ellipse(cx, cy - h * 0.04, w * 0.008, h * 0.05, 0, 0, TAU); ctx.fill(); }
  const s = Math.min(w, h);
  if (!night) {
    birds(ctx, wrap(t * w * 0.07, -w * 0.2, w * 1.2), h * 0.16, 5, s * 0.012, t, k);
    birds(ctx, wrap(w - t * w * 0.05, -w * 0.2, w * 1.2), h * 0.26, 3, s * 0.009, t + 1, k, -1);
    // kervan: develer yavaşça soldan sağa
    const cx = wrap(t * w * 0.035 - w * 0.1, -w * 0.4, w * 1.1);
    for (let i = 0; i < 4; i++) camel(ctx, cx - i * s * 0.14, h * 0.63, s * 0.11, t + i * 0.4, k, ["#7a1f2b", "#2f6b55", "#c9a24a", "#5a3a2a"][i]);
    walker(ctx, cx + s * 0.08, h * 0.63, s * 0.09, t, { robe: "#5a4a3a", trim: "#d9b48f", head: "sarik" }, true);
    // atlılar dörtnala sağdan sola
    const rx = wrap(w * 1.2 - t * w * 0.28, -w * 0.3, w * 1.3);
    gallopHorse(ctx, rx, h * 0.73, s * 0.14, t, { k, dir: -1, coat: "#6a3a22", rider: { robe: "#7a1424", head: "sipahi", lance: true } });
    gallopHorse(ctx, rx + s * 0.2, h * 0.75, s * 0.13, t + 0.3, { k, dir: -1, coat: "#d8d0c0", mane: "#8a8274", rider: { robe: "#24406e", head: "sipahi" } });
    // toz
    for (let i = 0; i < 10; i++) { const a = (1 - i / 10) * 0.25; E(ctx, `rgba(205,182,138,${a})`, rx + s * 0.28 + i * s * 0.05, h * 0.75 - Math.sin(t * 3 + i) * s * 0.01, s * (0.03 + i * 0.006), s * (0.02 + i * 0.004)); }
  }
  // kapı kemeri (önde, iki yandan)
  const pw = w * 0.11;
  ctx.fillStyle = shade("#c9b48c", k);
  ctx.fillRect(0, 0, pw, h); ctx.fillRect(w - pw, 0, pw, h);
  ctx.beginPath(); ctx.moveTo(pw, 0); ctx.lineTo(pw, h * 0.22); ctx.quadraticCurveTo(w * 0.5, -h * 0.12, w - pw, h * 0.22); ctx.lineTo(w - pw, 0); ctx.fill();
  ctx.strokeStyle = shade("#8a6a3a", k); ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(pw, h); ctx.lineTo(pw, h * 0.22); ctx.quadraticCurveTo(w * 0.5, -h * 0.12, w - pw, h * 0.22); ctx.lineTo(w - pw, h); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? shade("#7a1f2b", k) : shade("#e3c06a", k); ctx.fillRect(pw * 0.25, h * (0.3 + i * 0.1), pw * 0.5, h * 0.04); ctx.fillRect(w - pw * 0.75, h * (0.3 + i * 0.1), pw * 0.5, h * 0.04); }
  // konuşan insanlar (önde)
  const fs = Math.max(11, Math.min(16, w * 0.018));
  const pair = TALK[Math.floor(t / 7) % TALK.length], lt = t % 7;
  if (!night) {
    walker(ctx, w * 0.62, h * 0.98, s * 0.15, t, PEOPLE[0], false);
    walker(ctx, w * 0.7, h * 0.98, s * 0.15, t, PEOPLE[1], false);
    bubble(ctx, w * 0.62, h * 0.98 - s * 0.26, pair[0], Math.min(1, lt * 2) * (lt < 3.4 ? 1 : 0), fs);
    bubble(ctx, w * 0.7, h * 0.98 - s * 0.26, pair[1], lt > 3.4 ? Math.min(1, (lt - 3.4) * 2) * (lt < 6.7 ? 1 : 0) : 0, fs);
    walker(ctx, wrap(w * 0.2 + t * w * 0.03, w * 0.14, w * 0.52), h * 0.95, s * 0.13, t, PEOPLE[2], true);
  }
  // nöbetçi muhafızlar
  walker(ctx, pw * 1.35, h * 0.99, s * 0.24, 0, { robe: "#7a1424", trim: "#e3c06a", head: "sarik" }, false);
  walker(ctx, w - pw * 1.35, h * 0.99, s * 0.24, 0, { robe: "#7a1424", trim: "#e3c06a", head: "sarik" }, false);
  if (night) { nightVeil(ctx, w, h, m, 0.5); lampGlow(ctx, pw * 1.1, h * 0.45, s * 0.15, 0.9); lampGlow(ctx, w - pw * 1.1, h * 0.45, s * 0.15, 0.9); }
}

// ============================================================ pencereden kale
function windowView(ctx, w, h, m, t) {
  const k = 0.35 + 0.65 * daylight(m);
  drawSky(ctx, 0, 0, w, h * 0.7, m);
  drawHills(ctx, 0, h * 0.18, w, h * 0.6, m);
  ctx.fillStyle = shade("#8f7a4e", k); ctx.fillRect(0, h * 0.76, w, h * 0.24);
  // çömlekçi fırınlarından duman
  for (const fx of [0.18, 0.34, 0.78]) {
    for (let i = 0; i < 8; i++) {
      const p = ((t * 0.25 + i / 8) % 1);
      E(ctx, `rgba(225,220,210,${0.35 * (1 - p)})`, w * fx + Math.sin(p * 6 + fx * 10) * w * 0.012 + p * w * 0.03, h * 0.72 - p * h * 0.3, w * (0.01 + p * 0.025), w * (0.008 + p * 0.02));
    }
  }
  if (daylight(m) > 0.25) {
    birds(ctx, wrap(t * w * 0.06, -w * 0.2, w * 1.2), h * 0.22, 4, Math.min(w, h) * 0.014, t, k);
    birds(ctx, wrap(w * 0.6 - t * w * 0.04, -w * 0.2, w * 1.2), h * 0.12, 2, Math.min(w, h) * 0.01, t + 2, k, -1);
  }
  nightVeil(ctx, w, h, m, 0.45);
  // pencere çerçevesi: sivri kemer, parmaklık
  const fw = w * 0.07;
  ctx.fillStyle = "#3a2418";
  ctx.fillRect(0, 0, fw, h); ctx.fillRect(w - fw, 0, fw, h); ctx.fillRect(0, h - fw * 0.8, w, fw * 0.8);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.3); ctx.quadraticCurveTo(w * 0.5, -h * 0.15, 0, h * 0.3); ctx.fill();
  ctx.strokeStyle = "rgba(58,36,24,.85)"; ctx.lineWidth = Math.max(2, w * 0.005);
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(w * i / 4, h * 0.12); ctx.lineTo(w * i / 4, h); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, h * 0.55); ctx.lineTo(w, h * 0.55); ctx.stroke();
  ctx.fillStyle = "#c9a24a"; ctx.fillRect(0, h - fw * 0.8, w, 3);
}

// ============================================================ at binişi: kayan manzara
function ride(ctx, w, h, m, t, look, extra) {
  const k = 0.35 + 0.65 * daylight(m), s = Math.min(w, h);
  drawSky(ctx, 0, 0, w, h * 0.6, m);
  ctx.save(); ctx.translate(-((t * w * 0.03) % (w * 0.5)), 0);
  drawHills(ctx, 0, h * 0.2, w * 1.5, h * 0.42, m);
  ctx.restore();
  ctx.fillStyle = shade("#9fae6a", k); ctx.fillRect(0, h * 0.6, w, h * 0.4);
  // hızla geçen çalılar ve taşlar
  for (let i = 0; i < 9; i++) {
    const x = wrap(w - t * w * 0.6 - i * w * 0.17, -w * 0.1, w * 1.1);
    E(ctx, shade("#5e7a3a", k), x, h * (0.68 + (i % 3) * 0.1), s * 0.04, s * 0.025);
  }
  ctx.fillStyle = shade("#c8b080", k); ctx.fillRect(0, h * 0.82, w, h * 0.05);
  for (let i = 0; i < 14; i++) { const x = wrap(w - t * w * 0.9 - i * w * 0.09, -20, w + 20); ctx.fillStyle = shade("#a89060", k); ctx.fillRect(x, h * 0.84, s * 0.02, 2); }
  gallopHorse(ctx, w * 0.45, h * 0.84, s * 0.32, t, { k, coat: "#e6e0d4", mane: "#8a8274", speed: 11, rider: { robe: look.robe, trim: look.trim, plume: look.plume } });
  for (let i = 0; i < 8; i++) E(ctx, `rgba(200,176,128,${0.3 * (1 - i / 8)})`, w * 0.45 - s * 0.3 - i * s * 0.06, h * 0.84 - s * 0.02, s * (0.03 + i * 0.008), s * 0.02);
  if (extra === "seyis") walker(ctx, w * 0.86, h * 0.9, s * 0.2, t, { robe: "#5a4a3a", trim: "#d9b48f", head: "sarik" }, false);
  nightVeil(ctx, w, h, m, 0.4);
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
function framedFace(ctx, x, y, w, h, key, look, glow, label, fs) {
  ctx.save();
  if (glow > 0) { ctx.shadowColor = `rgba(232,194,122,${glow})`; ctx.shadowBlur = 28; }
  ctx.fillStyle = "#2a0a10"; ctx.fillRect(x, y, w, h); ctx.shadowBlur = 0;
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const im = key && paintingImg(key);
  if (im) coverImage(ctx, im, x, y, w, h, key.startsWith("e/") ? 0.4 : 0.22);
  else { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#4a1420"); g.addColorStop(1, "#1d0609"); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); drawFigure(ctx, x + w / 2, y + h * 1.04, h * 0.5, look, true); }
  ctx.restore();
  ctx.strokeStyle = "#E8C27A"; ctx.lineWidth = 1.5; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.font = `600 ${fs}px "Cormorant Garamond", Georgia, serif`; ctx.textAlign = "center"; ctx.fillStyle = "#F4E7CC";
  ctx.fillText(label, x + w / 2, y + h + fs * 1.2);
}
function giving(ctx, w, h, m, t, look, ex = {}) {
  if (!ex.bg || ex.bg(ctx, w, h, m) === false) { ctx.fillStyle = "#3E0A17"; ctx.fillRect(0, 0, w, h); }
  ctx.fillStyle = "rgba(18,4,7,.62)"; ctx.fillRect(0, 0, w, h);
  const s = Math.min(w, h), fw = Math.min(w * 0.26, s * 0.42), fh = fw * 1.25, fy = h * 0.42 - fh / 2, fs = Math.max(13, s * 0.045);
  const lx = w * 0.2 - fw / 2, rx = w * 0.8 - fw / 2;
  const ease = v => v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v);
  const fly = ease((t - 0.5) / 1.4), opened = ease((t - 2.1) / 0.5), joy = ease((t - 2.3) / 0.6);
  const face = ex.face ? (joy > 0.5 ? ex.faceAfter : ex.face) : null;
  framedFace(ctx, lx, fy, fw, fh, "p/sen", look, 0, "Sen", fs);
  framedFace(ctx, rx, fy, fw, fh, face ? "e/" + face : "p/" + ex.to, ex.look, joy * (ex.fav ? 0.9 : 0.4), ex.name || "", fs);
  // kutu yay çizerek süzülür
  const bx = w * 0.2 + (w * 0.6) * fly, by = h * 0.62 - Math.sin(fly * Math.PI) * h * 0.28 + Math.sin(t * 5) * (1 - fly) * 2;
  const bs = s * 0.14;
  if (opened < 1 || !ex.fav) giftBox(ctx, bx, by, bs, opened, "#E8C27A");
  // ışıltı ve kalpler
  if (opened > 0) {
    const n = ex.fav ? 14 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + i, r = bs * (0.4 + opened * 1.6 + (t - 2.1) * 0.5);
      const px = bx + Math.cos(a) * r, py = by - bs * 0.3 + Math.sin(a) * r * 0.7 - (t - 2.1) * s * 0.06;
      const al = Math.max(0, 1 - (t - 2.1) / 1.6);
      ctx.fillStyle = `rgba(244,215,150,${al})`;
      if (ex.fav && i % 2) { ctx.fillStyle = `rgba(217,105,90,${al})`; heart(ctx, px, py, bs * 0.18); }
      else { ctx.beginPath(); ctx.arc(px, py, Math.max(1.5, bs * 0.05), 0, Math.PI * 2); ctx.fill(); }
    }
  }
  if (joy > 0) bubble(ctx, w * 0.8, fy - fs * 0.6, ex.fav ? "♥" : "Teşekkürler", joy, fs * 1.1);
}

// ---------- canlı sahne: animasyonu olmayan her iş için tablo yavaşça yaklaşır, işe göre ayrıntı eklenir
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TALK_WORDS = ["…", "Öyle mi?", "Anlat bakalım.", "Hmm…", "Doğru söylersin.", "Bilmem ki…", "Evet, evet.", "Sonra?"];
const INK = ["ا", "ب", "ت", "ج", "د", "ر", "س", "ع", "ق", "ل", "م", "ن", "و", "ه", "ی"];
function life(ctx, w, h, m, t, look, ex = {}) {
  const mode = ex.mode || "toz", s = Math.min(w, h), dur = ex.dur || 6, p = Math.min(1, t / dur);
  ctx.save();
  if (mode === "yuru") { const z = 1.14; ctx.translate(-w * (z - 1) * p, -h * (z - 1) * 0.5); ctx.scale(z, z); }
  else { const z = 1 + 0.07 * p; ctx.translate(w * 0.5, h * 0.55); ctx.scale(z, z); ctx.translate(-w * 0.5, -h * 0.55); }
  if (!ex.bg || ex.bg(ctx, w, h, m) === false) { ctx.fillStyle = "#3E0A17"; ctx.fillRect(0, 0, w, h); }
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
  if (mode === "konus") {
    const i = Math.floor(t / 1.7), k = (t % 1.7) / 1.7, a = k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1;
    const left = i % 2 === 0, word = TALK_WORDS[Math.floor(rnd(i + (ex.seed || 0)) * TALK_WORDS.length)];
    bubble(ctx, left ? w * 0.32 : w * 0.68, h * (left ? 0.5 : 0.44), word, a, Math.max(13, s * 0.042));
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
      ctx.font = `${Math.round(s * (0.05 + rnd(i + 7) * 0.04))}px serif`; ctx.fillText(INK[(i + Math.floor(t / 3)) % INK.length], x, y);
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

export const ACTION_ANIMS = { disari: outside, pencere: windowView, binis: ride, okuma: reading, hediye: giving, sahne: life };
export function drawAction(ctx, w, h, m, id, t, look, extra) {
  const f = ACTION_ANIMS[id]; if (!f) return false;
  f(ctx, w, h, m, t, look, extra); return true;
}
