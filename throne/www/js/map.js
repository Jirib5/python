// Kütahya sarayının kuşbakışı haritası.
import { _t } from "./i18n.js";
import { PLACES, WALK_NODES, WALK_EDGES, walkPath, pathLength } from "./config.js";
import { daylight, shade, lampGlow } from "./art.js";
import { yapiResmi } from "./sarayart.js";
import { H } from "./flat.js";
import { person } from "./life.js";
import { azHareket } from "./canli.js";

const VW = 1000, VH = 620;
let view = { s: 1, ox: 0, oy: 0 };
// Sonradan açılan yapılar (vaults.js): { id, visible(), hit(x,y), draw(ctx,k,o) }
export const MAP_EXTRAS = [];

// Ekran noktası → harita birimi
export function toMap(px, py) { return [(px - view.ox) / view.s, (py - view.oy) / view.s]; }
// Bir yapının ekrandaki kutusu (öğretici gösterir)
const adEni = {};   // yer adının haritadaki eni: ad odadan genişse ışık çerçevesi adı da içine alır
export function mapRect(id, cv) {
  const p = PLACES[id]; if (!p || !cv) return null; const r = cv.getBoundingClientRect(), tas = Math.max(0, ((adEni[id] || 0) - p.w) / 2), w = (p.w + tas * 2) * view.s, left = r.left + view.ox + (p.x - tas) * view.s, top = r.top + view.oy + p.y * view.s;
  return { left, top, width: w, height: p.h * view.s, right: left + w, bottom: top + p.h * view.s };
}
export function hitPlace(px, py) {
  const [x, y] = toMap(px, py);
  for (const e of MAP_EXTRAS) if (e.visible() && e.hit(x, y)) return e.id;
  // iç içe alanlarda (avlu içindeki mutfak, ahır) en küçük kutu kazanır
  let best = null, area = Infinity;
  for (const id in PLACES) { const p = PLACES[id]; if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h && p.w * p.h < area) { best = id; area = p.w * p.h; } }
  return best;
}

// Yapılar karşıdan görünür (2.17): resimleri büyük saraydaki yapı resimlerinden gelir, yeri ve yürüme yolu değişmez
const RESIM = { oda: "arz", ders: "enderun", kutuphane: "nakkas", anne: "harem", hamam: "darphane", baba: "divan", mutfak: "matbah", ahir: "ocak", sifahane: "darussifa" }, ACIK = new Proxy({}, { get: () => 1 });

function stoneRect(ctx, x, y, w, h, k) {
  ctx.fillStyle = shade("#d9c7a2", k); ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = shade("#9c8660", k); ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}
function dome(ctx, x, y, r, k) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, shade("#c8ccd2", k)); g.addColorStop(1, shade("#6f747c", k));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade("#c9a24a", k); ctx.beginPath(); ctx.arc(x, y, Math.max(2, r * 0.12), 0, Math.PI * 2); ctx.fill();
}
function building(ctx, id, p, k, q, S) {
  const zem = { hamam: "#b9c4c0", sifahane: "#c4cba0", ahir: "#c0a070", mutfak: "#c8a880" }[id] || "#d8c496"; stoneRect(ctx, p.x, p.y, p.w, p.h, k); ctx.fillStyle = shade(zem, k); ctx.fillRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8);
  const im = yapiResmi(RESIM[id], (p.w - 12) * q, (p.h - 38) * q, { S, PD: {}, dr: ACIK }), w = im.w / q, h = im.h / q, x = p.x + (p.w - w) / 2, y = p.y + p.h - 32 - h;
  ctx.fillStyle = "rgba(20,14,34,.28)"; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2 + 3, y + h - 1, w * 0.54, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.drawImage(im.cv, x, y, w, h);
}

function garden(ctx, p, k) {
  ctx.fillStyle = shade("#567a3a", k); ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = shade("#8a6a3a", k); ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y, p.w, p.h);
  // çapraz yollar
  ctx.fillStyle = shade("#d8c49a", k);
  ctx.fillRect(p.x, p.y + p.h / 2 - 9, p.w, 18); ctx.fillRect(p.x + p.w / 2 - 9, p.y, 18, p.h);
  // havuz
  ctx.fillStyle = shade("#e4ddd0", k); ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, 46, 32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade("#3f6f8f", k); ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, 38, 25, 0, 0, Math.PI * 2); ctx.fill();
  // tarhlar ve ağaçlar
  const quads = [[p.x, p.y], [p.x + p.w / 2 + 9, p.y], [p.x, p.y + p.h / 2 + 9], [p.x + p.w / 2 + 9, p.y + p.h / 2 + 9]];
  quads.forEach(([qx, qy], qi) => {
    const qw = p.w / 2 - 9, qh = p.h / 2 - 9;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const tx = qx + qw * (0.12 + i * 0.19), ty = qy + qh * (0.2 + j * 0.3);
      const nar = (i + j + qi) % 3 === 0;
      ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(tx + 3, ty + 9, 8, 3.4, 0, 0, Math.PI * 2); ctx.fill();
      if (!nar) { H.cypress(ctx, tx, ty + 10, 34, 0); continue; }
      ctx.fillStyle = shade("#6a4426", k); ctx.fillRect(tx - 1.6, ty, 3.2, 10); ctx.fillStyle = shade("#4f7a34", k); ctx.beginPath(); ctx.arc(tx, ty - 4, 10, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = shade("#d0402f", k); for (const [a, b] of [[-4, -6], [3, -2], [2, -9]]) { ctx.beginPath(); ctx.arc(tx + a, ty + b, 1.9, 0, Math.PI * 2); ctx.fill(); }
    }
  });
}
function field(ctx, p, k) {
  ctx.fillStyle = shade("#c2a46c", k); ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = shade("#6a4a2a", k); ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.strokeRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8); ctx.setLineDash([]);
  for (const [fx, fy] of [[0.82, 0.3], [0.82, 0.7]]) {
    const x = p.x + p.w * fx, y = p.y + p.h * fy;
    for (const [r, c] of [[13, "#f2ead6"], [9, "#c62f2f"], [5, "#f2ead6"], [2.5, "#e3b23c"]]) { ctx.fillStyle = shade(c, k); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.strokeStyle = shade("#8a6e44", k); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(p.x + p.w * 0.35, p.y + p.h / 2, p.w * 0.22, p.h * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
}
function courtyard(ctx, p, k) {
  ctx.fillStyle = shade("#b0a48c", k); ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "rgba(0,0,0,.1)"; ctx.lineWidth = 1;
  for (let y = p.y; y < p.y + p.h; y += 12) for (let x = p.x + ((y / 12) % 2) * 8; x < p.x + p.w; x += 16) ctx.strokeRect(x, y, 16, 12);
}
// kapı: duvar üzerinde kemerli geçit
function gate(ctx, x, y, vert, k) {
  ctx.fillStyle = shade("#a8946f", k); vert ? ctx.fillRect(x - 12, y - 26, 24, 52) : ctx.fillRect(x - 26, y - 12, 52, 24);
  ctx.fillStyle = shade("#5a3a22", k); vert ? ctx.fillRect(x - 7, y - 13, 14, 26) : ctx.fillRect(x - 13, y - 7, 26, 14);
  ctx.fillStyle = shade("#e3b23c", k); ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
}

// Surların dışı: Porsuk'a inen dere, köprü, bağlar, yollar ve Kütahya evleri (kuşbakışı)
const rnd = n => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
function cevre(ctx, k, x0, y0, W, H) {
  const x1 = x0 + W, y1 = y0 + H, B = VH, dolu = (x, y, p = 24) => x > 14 - p && x < VW - 14 + p && y > 14 - p && y < B + 20 + p;
  // yamaç lekeleri
  for (let i = 0; i < 26; i++) { const x = x0 + rnd(i) * W, y = y0 + rnd(i + 40) * H; ctx.fillStyle = shade(i % 2 ? "#7d8a50" : "#5c6b3a", k); ctx.globalAlpha = .35; ctx.beginPath(); ctx.ellipse(x, y, 60 + rnd(i + 9) * 90, 26 + rnd(i + 5) * 30, rnd(i) * 3, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  // ana kapıdan şehre inen taş yol
  const yol = (pts, w1) => { for (const [c, w] of [["#8a7650", w1 + 5], ["#c9b383", w1]]) { ctx.strokeStyle = shade(c, k); ctx.lineWidth = w; ctx.lineJoin = ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); ctx.lineTo(...pts[pts.length - 1]); ctx.stroke(); } };
  if (y1 > B + 60) {
    yol([[560, B - 6], [562, B + 60], [520, B + 130], [500, Math.max(B + 210, y1 + 20)]], 20);
    yol([[548, B + 84], [380, B + 96], [200, B + 74], [x0 - 20, B + 100]], 12);
    yol([[548, B + 84], [720, B + 104], [860, B + 80], [x1 + 20, B + 110]], 12);
  }
  // dere: üst yamaçta, taş köprüsüyle
  if (y0 < -90) { const yy = y0 * .52; for (const [c, w] of [["#4f6f6a", 26], ["#6fa3b0", 20], ["#9cc7cf", 5]]) { ctx.strokeStyle = shade(c, k); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0 - 20, yy + 26); ctx.bezierCurveTo(x0 + W * .3, yy - 34, x0 + W * .55, yy + 44, x1 + 20, yy - 16); ctx.stroke(); }
    ctx.fillStyle = shade("#b9a888", k); ctx.fillRect(610, yy - 20, 24, 54); ctx.fillStyle = shade("#8c7a58", k); ctx.fillRect(608, yy - 20, 4, 54); ctx.fillRect(632, yy - 20, 4, 54); yol([[622, yy + 34], [640, yy * .4], [600, 6]], 10); }
  const ev = (x, y, s, i) => { const w = 34 * s, h = 26 * s; ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(x + 4, y + 5, w, h); const c = ["#b0543a", "#a34a34", "#bb6244"][i % 3]; ctx.fillStyle = shade(c, k); ctx.fillRect(x, y, w, h); ctx.fillStyle = shade("#8c3b2a", k); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w * .28, y + h / 2); ctx.lineTo(x + w * .72, y + h / 2); ctx.lineTo(x + w, y + h); ctx.fill(); ctx.strokeStyle = shade("#6e2c20", k); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * .28, y + h / 2); ctx.lineTo(x + w * .72, y + h / 2); ctx.lineTo(x + w, y); ctx.stroke(); ctx.fillStyle = shade("#d9c9a4", k); ctx.fillRect(x + w * .6, y + h * .2, 5 * s, 5 * s); };
  const agac = (x, y, r, i) => { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.arc(x + 4, y + 5, r, 0, 7); ctx.fill(); ctx.fillStyle = shade(["#3f5a2c", "#4d6b34", "#35502c"][i % 3], k); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = shade("#6d8a44", k); ctx.beginPath(); ctx.arc(x - r * .3, y - r * .3, r * .45, 0, 7); ctx.fill(); };
  const bag = (x, y, w, h) => { ctx.fillStyle = shade("#8a7a48", k); ctx.fillRect(x, y, w, h); ctx.fillStyle = shade("#4f6b30", k); for (let j = 8; j < h; j += 13) for (let i = 8; i < w; i += 12) { ctx.beginPath(); ctx.arc(x + i, y + j, 4, 0, 7); ctx.fill(); } ctx.strokeStyle = shade("#a8946f", k); ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h); };
  // şehir: kapının altında, yol boyunca mahalle ve küçük cami
  if (y1 > B + 130) {
    for (let r = 0; r < 6; r++) for (let i = 0; i < 16; i++) { const x = x0 + 14 + i * (W / 16) + rnd(i * 7 + r) * 14, y = B + 128 + r * 48 + rnd(i + r * 11) * 14; if (y > y1 + 20 || Math.abs(x + 17 - 508) < 48) continue; if (r === 1 && i > 3 && i < 6) continue; rnd(i * 3 + r * 17) > .26 ? ev(x, y, .85 + rnd(i + r) * .35, i + r) : agac(x + 16, y + 14, 10 + rnd(i) * 5, i); }
    const cx = x0 + 14 + 4.9 * (W / 16), cy = B + 196; ctx.fillStyle = shade("#d9ccab", k); ctx.fillRect(cx - 26, cy - 24, 52, 48); dome(ctx, cx, cy, 22, k); ctx.fillStyle = shade("#efe4c8", k); ctx.beginPath(); ctx.arc(cx + 34, cy + 16, 6, 0, 7); ctx.fill(); ctx.fillStyle = shade("#6d7683", k); ctx.beginPath(); ctx.arc(cx + 34, cy + 16, 3, 0, 7); ctx.fill();
  }
  if (y0 < -120) { bag(120, y0 * .3 - 20, 150, 56); bag(330, y0 * .84 - 20, 170, 56); bag(720, y0 * .82 - 24, 130, 60); ev(290, y0 * .3, 1, 1); ev(690, y0 * .3, 1, 2); ev(520, y0 * .86, 1, 0); }
  // yan boşluklar geniş ekranda: bağ ve ağaç
  for (let i = 0; i < 70; i++) { const x = x0 + rnd(i + 3) * W, y = y0 + rnd(i + 77) * H; if (dolu(x, y) || (y > B + 40 && y1 > B + 130)) continue; if (y0 < -90 && Math.abs(y - y0 * .52) < 46) continue; agac(x, y, 8 + rnd(i) * 8, i); }
}

// Haritadaki canlılar: gündüz avluda gidenler, talimde vuruşanlar; gece fenerli bekçi ve ağaçların arasında bir gölge
let golgeYeri = null;
export const golgeNerede = () => golgeYeri && performance.now() - golgeYeri[2] < 200 ? [golgeYeri[0] * view.s + view.ox, golgeYeri[1] * view.s + view.oy] : null;   // denetimler için
export function golgeMi(px, py) { const [x, y] = toMap(px, py); return !!golgeYeri && performance.now() - golgeYeri[2] < 200 && Math.hypot(x - golgeYeri[0], y - golgeYeri[1]) < 46; }
function hayat(c, m, dl, t) {
  if (azHareket()) t = 3;
  const yur = (x0, x1, y, b, hiz, i, k) => { const u = (t * hiz + i * 0.7) % 2, f = u < 1 ? u : 2 - u; person(c, x0 + (x1 - x0) * f, y, b, { t: t + i, act: "walk", dir: (u < 1) === (x1 > x0) ? 1 : -1, seed: i, kal: 1, ...k }); };
  if (dl > 0.35) {
    yur(400, 760, 580, 40, 0.045, 1, { robe: "#7a1f2b", hat: "sarik", beard: "#3a2414", beardLen: 0.6 }); yur(740, 410, 540, 38, 0.035, 2, { robe: "#4a6a4a", hat: "takke", beard: "#6a4a2a", beardLen: 0.5, act: "carry", item: "#d9c290" });
    if (m > 420 && m < 1080) { const v = Math.sin(t * 5); for (const d of [-1, 1]) person(c, 716 + d * (17 + 3 * v), 386, 40, { t, act: "stand", dir: -d, robe: d < 0 ? "#2f4f8a" : "#8a2a2e", hat: "bork", beard: "#2a1a10", beardLen: 0.3, seed: d + 3, kal: 1 }); c.strokeStyle = "#eef2f4"; c.lineWidth = 2; c.beginPath(); c.moveTo(708, 366); c.lineTo(722, 350 + v * 6); c.moveTo(724, 366); c.lineTo(710, 350 - v * 6); c.stroke(); }
  } else {
    const u = (t * 0.03) % 2, f = u < 1 ? u : 2 - u, x = 400 + 360 * f, d = u < 1 ? 1 : -1; lampGlow(c, x + d * 14, 566, 62, 0.95); yur(400, 760, 584, 42, 0.03, 0, { robe: "#4a2a2e", hat: "bork", beard: "#3a2414", beardLen: 0.4 }); c.fillStyle = "#ffdf8a"; c.fillRect(x + d * 14 - 2.5, 562, 5, 8);
    const g = (t % 26) / 7; if (g < 1) { const a = Math.sin(g * Math.PI), X = 200 + g * 330, Y = 268 + Math.sin(g * 5) * 8; golgeYeri = [X, Y - 20, performance.now()]; c.save(); c.globalAlpha = a * 0.92; c.translate(X, Y); c.fillStyle = "#07060f"; c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(13, -34, 11, -22); c.quadraticCurveTo(18, -8, 14, 2); c.lineTo(-16 - 3 * Math.sin(t * 6), 2); c.quadraticCurveTo(-15, -16, -10, -24); c.quadraticCurveTo(-11, -36, 0, -42); c.fill(); c.fillStyle = "#e8d27a"; c.fillRect(2, -31, 2, 1.8); c.fillRect(6, -31, 2, 1.8); c.restore(); }
  }
}
let KAT = null;
export function drawMap(asil, w, h, m, o = {}) {
  const dl = daylight(m), k = 0.72 + 0.28 * Math.round(dl * 12) / 12, S = o.mevsim || "yaz", q0 = Math.min(2, window.devicePixelRatio || 1), ky = [w | 0, h | 0, k, q0, S, Math.round(dl * 12)].join("|");
  let ctx = asil, yeni = !KAT || KAT.ky !== ky; if (yeni) { const cv = document.createElement("canvas"); cv.width = Math.ceil(w * q0); cv.height = Math.ceil(h * q0); ctx = cv.getContext("2d"); ctx.scale(q0, q0); KAT = { ky, cv }; }
  // dış zemin: Kütahya'nın yamaçları
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, shade("#6f7a4a", k)); bg.addColorStop(1, shade("#4d5a32", k));
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  view.s = Math.min(w / VW, h / VH); view.ox = (w - VW * view.s) / 2; view.oy = (h - VH * view.s) / 2;
  if (yeni) {   // zemin, yapılar ve gece ışıkları bir kez boyanır
  ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.s, view.s);
  cevre(ctx, k, -view.ox / view.s, -view.oy / view.s, w / view.s, h / view.s);
  // sur içi zemin
  ctx.fillStyle = shade("#cdb98e", k); ctx.fillRect(40, 40, VW - 80, VH - 50);
  // iç saray: tek bina, ortada revaklı bahçe
  ctx.fillStyle = shade("#bfae86", k); ctx.fillRect(56, 56, 512, 352);
  // dış avlu ve talim meydanı
  courtyard(ctx, PLACES.avlu, k);
  field(ctx, PLACES.talim, k);
  garden(ctx, PLACES.bahce, k);
  // revak: bahçeyi çeviren sütunlu yol
  ctx.strokeStyle = shade("#8a6a3a", k); ctx.lineWidth = 3; ctx.setLineDash([4, 7]); ctx.strokeRect(168, 168, 392, 232); ctx.setLineDash([]);
  ctx.fillStyle = shade("#efe4c8", k);
  for (let x = 172; x <= 556; x += 24) { ctx.beginPath(); ctx.arc(x, 404, 2.5, 0, Math.PI * 2); ctx.fill(); }
  if (S === "kis") {   // kış: mavi gölgeli kar; yapılar üstünde seçilir
    ctx.fillStyle = "rgba(96,140,196,.5)"; ctx.fillRect(-view.ox / view.s, -view.oy / view.s, w / view.s, h / view.s); ctx.fillStyle = "rgba(240,247,255,.4)"; for (let i = 0; i < 60; i++) { ctx.beginPath(); ctx.ellipse(50 + rnd(i) * 900, 50 + rnd(i + 31) * 540, 12 + rnd(i + 7) * 26, 4 + rnd(i + 3) * 6, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  // binalar
  for (const id in PLACES) if (!["bahce", "talim", "avlu"].includes(id)) building(ctx, id, PLACES[id], k, view.s * q0, S);
  // iç saray duvarı ve kapıları
  ctx.strokeStyle = shade("#8c7a58", k); ctx.lineWidth = 8; ctx.strokeRect(56, 56, 512, 352);
  gate(ctx, 365, 412, false, k);   // Saadet kapısı: iç saraydan dış avluya
  gate(ctx, 570, 200, true, k);    // selamlığa yan kapı
  // yürüme yolları
  ctx.strokeStyle = `rgba(236,208,140,${0.35 + 0.4 * k})`; ctx.lineWidth = 3; ctx.setLineDash([2, 8]); ctx.lineCap = "round";
  for (const [a, b] of WALK_EDGES) { const p = WALK_NODES[a], q = WALK_NODES[b]; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
  for (const id in PLACES) { const p = PLACES[id], n = WALK_NODES[p.node]; ctx.beginPath(); ctx.moveTo(p.door[0], p.door[1]); ctx.lineTo(n[0], n[1]); ctx.stroke(); }
  ctx.setLineDash([]); ctx.lineCap = "butt";
  // sur duvarı, burçlar ve ana kapı
  ctx.strokeStyle = shade("#a8946f", k); ctx.lineWidth = 14; ctx.strokeRect(40, 40, VW - 80, VH - 50);
  ctx.fillStyle = shade("#bba985", k);
  for (const [x, y] of [[40, 40], [VW - 40, 40], [40, VH - 10], [VW - 40, VH - 10], [VW / 2, 40]]) { ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = shade("#8c7a58", k);
  for (let x = 60; x < VW - 50; x += 22) ctx.fillRect(x, 34, 10, 6);
  gate(ctx, 560, 610, false, k);
  // gece: ay ışığı mavisi; ışıklar aşağıda, saatine göre yanar
  if (dl < 0.75) { ctx.fillStyle = `rgba(16,24,78,${(0.75 - dl) * 0.62})`; ctx.fillRect(-view.ox / view.s, -view.oy / view.s, w / view.s, h / view.s); }
  ctx.restore(); }
  ctx = asil; ctx.drawImage(KAT.cv, 0, 0, w, h); ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.s, view.s);
  if (dl < 0.5) { ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const id of ["oda", "anne", "baba", "kutuphane", "mutfak", "sifahane", "ahir"]) {
    if (id === "baba" && o.babaDark) continue; const p = PLACES[id], a = (0.5 - dl) * 2 * (0.85 + 0.15 * Math.sin((o.pulse || 0) * 1.3 + p.x)), y = p.y + p.h - 54; lampGlow(ctx, p.x + p.w / 2, y, p.w * 0.55, a); ctx.fillStyle = `rgba(255,214,120,${0.8 * a})`; for (const d of [-0.26, -0.09, 0.09, 0.26]) ctx.fillRect(p.x + p.w * (0.5 + d) - 2.4, y - 5, 4.8, 9);
  } ctx.restore(); }
  hayat(ctx, m, dl, (o.pulse || 0) * 0.3);
  // seçim
  if (o.sel && PLACES[o.sel]) {
    const p = PLACES[o.sel];
    ctx.strokeStyle = "#ecd08c"; ctx.lineWidth = 4; ctx.setLineDash([10, 6]); ctx.strokeRect(p.x - 6, p.y - 6, p.w + 12, p.h + 12); ctx.setLineDash([]);
  }
  // etiketler
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = _t`600 ${Math.round(22)}px Spectral, Georgia, serif`;
  for (const id in PLACES) {
    const p = PLACES[id], cx = id === "avlu" ? 470 : p.x + p.w / 2, cy = id === "bahce" ? p.y + 22 : id === "avlu" ? 505 : p.y + p.h - 18;
    const tw = adEni[id] = ctx.measureText(p.short).width + 18;
    ctx.fillStyle = o.sel === id ? "rgba(236,208,140,.95)" : "rgba(28,6,10,.78)";
    roundRect(ctx, cx - tw / 2, cy - 15, tw, 30, 8); ctx.fill();
    ctx.fillStyle = o.sel === id ? "#2a0810" : "#f4e8cc"; ctx.fillText(p.short, cx, cy + 1);
  }
  for (const e of MAP_EXTRAS) if (e.visible()) { ctx.save(); try { e.draw(ctx, k, o); } catch (err) { console.warn(err); } ctx.restore(); }
  // ★ o yerde bu saatte bekleyen bir iş var
  for (const id in o.yildiz || {}) { const p = PLACES[id]; if (!p) continue; const x = id === "avlu" ? 470 + (adEni.avlu || 70) / 2 + 22 : p.x + p.w - 20, y = id === "avlu" ? 505 : p.y + 20, n = 1 + 0.09 * Math.sin((o.pulse || 0) * 1.2 + p.x); lampGlow(ctx, x, y, 44, 0.9); ctx.save(); ctx.translate(x, y); ctx.scale(n, n); ctx.fillStyle = "#3a0c14"; ctx.strokeStyle = "#ffe6a0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#ffd766"; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.6 : 11; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  // kişiler
  const counts = {};
  for (const pe of o.people || []) {
    const p = PLACES[pe.loc]; if (!p) continue;
    const n = counts[pe.loc] = (counts[pe.loc] || 0) + 1;
    // renkli nokta ve ad: harfin kim olduğu tahmin edilmesin
    ctx.font = "700 20px Spectral, Georgia, serif"; ctx.textAlign = "left";
    const w = ctx.measureText(pe.ad).width + 32, x = p.x + 5, y = p.y + (pe.loc === "bahce" ? 56 : pe.loc === "oda" ? 2 : 19) + (n - 1) * 30;   // yer adının ve "Sen" işaretinin üstüne binmesin
    ctx.fillStyle = "rgba(26,6,10,.84)"; roundRect(ctx, x, y - 14, w, 28, 14); ctx.fill(); ctx.strokeStyle = "#e8c27a"; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = pe.color; ctx.beginPath(); ctx.arc(x + 14, y, 7, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#f4e8cc"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = "#f4e8cc"; ctx.fillText(pe.ad, x + 25, y + 1); ctx.textAlign = "center";
  }
  // oyuncu
  let pp = null;
  if (o.travel) {
    const pts = walkPath(o.travel.from, o.travel.to);
    let left = pathLength(pts) * o.travel.t; pp = pts[pts.length - 1];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (left <= d) { const f = d ? left / d : 0; pp = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; break; }
      left -= d;
    }
  } else if (PLACES[o.player]) { const p = PLACES[o.player]; pp = o.player === "avlu" ? [560, 500] : [p.x + p.w / 2, p.y + p.h / 2 - (o.player === "bahce" ? 0 : 6)]; }
  if (pp) {
    const [x, y] = pp, pulse = o.pulse || 0;
    ctx.fillStyle = `rgba(236,208,140,${0.25 + 0.15 * Math.sin(pulse)})`; ctx.beginPath(); ctx.arc(x, y, 26 + 4 * Math.sin(pulse), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a0810"; ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.arc(x, y - 16, 14, Math.PI * 0.8, Math.PI * 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ecd08c"; ctx.beginPath(); ctx.arc(x, y - 18, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a0810"; ctx.font = "700 13px Spectral, Georgia, serif"; ctx.fillText(_t("Sen"), x, y - 17);
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
