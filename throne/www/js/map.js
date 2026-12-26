// Kütahya sarayının kuşbakışı haritası.
import { _t } from "./i18n.js";
import { PLACES, WALK_NODES, WALK_EDGES, walkPath, pathLength } from "./config.js";
import { daylight, shade, lampGlow } from "./art.js";
import { sarayMinyatur, PENCERE } from "./sarayminy.js";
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
  view.s = Math.min(w / VW, h / VH); view.ox = (w - VW * view.s) / 2; view.oy = (h - VH * view.s) / 2;
  if (yeni) {   // zemin, yapılar ve gece ışıkları bir kez boyanır
  ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.s, view.s);
  sarayMinyatur(ctx, k, S, -view.ox / view.s, -view.oy / view.s, w / view.s, h / view.s); KAT.cam = PENCERE.slice();
  // yürüme yolları
  ctx.strokeStyle = shade("#8c2f22", k); ctx.lineWidth = 2.6; ctx.setLineDash([1, 8]); ctx.lineCap = "round";
  for (const [a, b] of WALK_EDGES) { const p = WALK_NODES[a], q = WALK_NODES[b]; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
  for (const id in PLACES) { const p = PLACES[id], n = WALK_NODES[p.node]; ctx.beginPath(); ctx.moveTo(p.door[0], p.door[1]); ctx.lineTo(n[0], n[1]); ctx.stroke(); }
  ctx.setLineDash([]); ctx.lineCap = "butt";
  // gece: ay ışığı mavisi; ışıklar aşağıda, saatine göre yanar
  if (dl < 0.75) { ctx.fillStyle = `rgba(16,24,78,${(0.75 - dl) * 0.62})`; ctx.fillRect(-view.ox / view.s, -view.oy / view.s, w / view.s, h / view.s); }
  ctx.restore(); }
  ctx = asil; ctx.drawImage(KAT.cv, 0, 0, w, h); ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.s, view.s);
  if (dl < 0.5) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const A = id => (0.5 - dl) * 2 * (0.85 + 0.15 * Math.sin((o.pulse || 0) * 1.3 + PLACES[id].x));
    for (const id of ["oda", "anne", "baba", "kutuphane", "mutfak", "sifahane"]) if (id !== "baba" || !o.babaDark) { const p = PLACES[id]; lampGlow(ctx, p.x + p.w / 2, p.y + p.h - 64, p.w * 0.5, A(id) * 0.55); }
    for (const [id, x, y, pw, ph] of KAT.cam || []) if (id && id !== "ders" && id !== "hamam" && !(id === "baba" && o.babaDark)) { ctx.fillStyle = `rgba(255,206,110,${0.85 * A(id)})`; ctx.fillRect(x, y, pw, ph); }
  ctx.restore(); }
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
