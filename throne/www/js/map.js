// Kütahya sarayının kuşbakışı haritası.
import { _t } from "./i18n.js";
import { PLACES, WALK_NODES, WALK_EDGES, walkPath, pathLength } from "./config.js";
import { daylight, shade, lampGlow } from "./art.js";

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

const ROOF = { mutfak: "#8a5a3a", oda: "#9a3b2e", anne: "#a84a3a", hamam: "#8c9096", ders: "#9a3b2e", kutuphane: "#9a3b2e", baba: "#7d2a24", ahir: "#7a5634", sifahane: "#4f6a48", avlu: null, bahce: null, talim: null };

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
function building(ctx, id, p, k) {
  // gölge
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(p.x + 5, p.y + 6, p.w, p.h);
  stoneRect(ctx, p.x, p.y, p.w, p.h, k);
  const roof = ROOF[id];
  if (!roof) return;
  if (id === "hamam") {
    // kubbeler
    dome(ctx, p.x + p.w * 0.3, p.y + p.h * 0.38, 18, k); dome(ctx, p.x + p.w * 0.67, p.y + p.h * 0.5, 24, k); dome(ctx, p.x + p.w * 0.37, p.y + p.h * 0.78, 12, k);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.fillStyle = shade("#f2eedc", k); ctx.beginPath(); ctx.arc(p.x + p.w * 0.67 + Math.cos(a) * 13, p.y + p.h * 0.5 + Math.sin(a) * 13, 2, 0, Math.PI * 2); ctx.fill(); }
    return;
  }
  // kırma çatı: kenardan merkeze dört üçgen
  const inset = 8, x0 = p.x + inset, y0 = p.y + inset, x1 = p.x + p.w - inset, y1 = p.y + p.h - inset;
  const rx = (x1 - x0) * 0.22, ridgeA = [x0 + rx, (y0 + y1) / 2], ridgeB = [x1 - rx, (y0 + y1) / 2];
  const faces = [
    [[x0, y0], [x1, y0], ridgeB, ridgeA, 1.0],
    [[x1, y0], [x1, y1], ridgeB, null, 0.82],
    [[x0, y1], [x1, y1], ridgeB, ridgeA, 0.7],
    [[x0, y0], [x0, y1], ridgeA, null, 0.9],
  ];
  for (const [a, b, c, d, l] of faces) {
    ctx.fillStyle = shade(roof, k * l); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); if (d) ctx.lineTo(...d); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = shade("#5a1a14", k); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...ridgeA); ctx.lineTo(...ridgeB); ctx.stroke();
  // kiremit çizgileri
  ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 1;
  for (let y = y0 + 8; y < (y0 + y1) / 2; y += 8) { ctx.beginPath(); ctx.moveTo(x0 + (y - y0) * 0.6, y); ctx.lineTo(x1 - (y - y0) * 0.6, y); ctx.stroke(); }
  if (id === "baba") dome(ctx, p.x + p.w * 0.78, p.y + p.h * 0.3, 34, k);   // divanhanenin kubbesi
  if (id === "mutfak") {
    // ocak bacaları ve duman
    for (const fx of [0.2, 0.45, 0.7]) {
      const x = p.x + p.w * fx;
      ctx.fillStyle = shade("#6a5a48", k); ctx.fillRect(x, p.y + 12, 12, 20);
      ctx.fillStyle = "rgba(225,225,220,.45)"; ctx.beginPath(); ctx.arc(x + 6, p.y + 6, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (id === "sifahane") { ctx.fillStyle = shade("#f4e8cc", k); ctx.fillRect(p.x + p.w / 2 - 6, p.y + 18, 12, 30); ctx.fillRect(p.x + p.w / 2 - 15, p.y + 27, 30, 12); }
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
      ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.arc(tx + 3, ty + 4, nar ? 9 : 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shade(nar ? "#3e5f2c" : "#1d3b24", k); ctx.beginPath(); ctx.arc(tx, ty, nar ? 9 : 6, 0, Math.PI * 2); ctx.fill();
      if (nar) { ctx.fillStyle = shade("#b8322c", k); ctx.beginPath(); ctx.arc(tx + 3, ty - 2, 2, 0, Math.PI * 2); ctx.fill(); }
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
function zoneName(ctx, t, x, y, k) {
  ctx.font = "italic 700 17px Spectral, Georgia, serif"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = `rgba(60,20,14,${0.45 + 0.3 * k})`; ctx.fillText(t, x, y);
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

export function drawMap(ctx, w, h, m, o = {}) {
  const dl = daylight(m), k = 0.42 + 0.58 * dl;
  // dış zemin: Kütahya'nın yamaçları
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, shade("#6f7a4a", k)); bg.addColorStop(1, shade("#4d5a32", k));
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  view.s = Math.min(w / VW, h / VH); view.ox = (w - VW * view.s) / 2; view.oy = (h - VH * view.s) / 2;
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
  // binalar
  for (const id in PLACES) if (!["bahce", "talim", "avlu"].includes(id)) building(ctx, id, PLACES[id], k);
  // iç saray duvarı ve kapıları
  ctx.strokeStyle = shade("#8c7a58", k); ctx.lineWidth = 8; ctx.strokeRect(56, 56, 512, 352);
  gate(ctx, 365, 412, false, k);   // Saadet kapısı: iç saraydan dış avluya
  gate(ctx, 570, 200, true, k);    // selamlığa yan kapı
  // yürüme yolları
  ctx.strokeStyle = `rgba(236,208,140,${0.35 + 0.4 * k})`; ctx.lineWidth = 3; ctx.setLineDash([2, 8]); ctx.lineCap = "round";
  for (const [a, b] of WALK_EDGES) { const p = WALK_NODES[a], q = WALK_NODES[b]; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
  for (const id in PLACES) { const p = PLACES[id], n = WALK_NODES[p.node]; ctx.beginPath(); ctx.moveTo(p.door[0], p.door[1]); ctx.lineTo(n[0], n[1]); ctx.stroke(); }
  ctx.setLineDash([]); ctx.lineCap = "butt";
  // bölge adları
  zoneName(ctx, _t("İÇ SARAY · Harem"), 186, 386, k);
  zoneName(ctx, _t("SELAMLIK"), 620, 285, k);
  zoneName(ctx, _t("DIŞ AVLU · Birun"), 400, 592, k);
  // sur duvarı, burçlar ve ana kapı
  ctx.strokeStyle = shade("#a8946f", k); ctx.lineWidth = 14; ctx.strokeRect(40, 40, VW - 80, VH - 50);
  ctx.fillStyle = shade("#bba985", k);
  for (const [x, y] of [[40, 40], [VW - 40, 40], [40, VH - 10], [VW - 40, VH - 10], [VW / 2, 40]]) { ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = shade("#8c7a58", k);
  for (let x = 60; x < VW - 50; x += 22) ctx.fillRect(x, 34, 10, 6);
  gate(ctx, 560, 610, false, k);
  // gece: pencere ışıkları
  if (dl < 0.5) {
    ctx.fillStyle = `rgba(10,6,24,${(0.5 - dl) * 0.9})`; ctx.fillRect(-view.ox / view.s, -view.oy / view.s, w / view.s, h / view.s);
    for (const id of ["oda", "anne", "baba", "kutuphane", "mutfak", "avlu"]) {
      if (id === "baba" && o.babaDark) continue;
      const p = PLACES[id]; lampGlow(ctx, p.door[0], p.door[1], 60, (0.5 - dl) * 2);
    }
  }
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
