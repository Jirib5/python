// Kütahya sarayının yukarıdan görünen planı (Saray sekmesi). Duran resim sarayplan.js'ten gelir ve saklanır;
// üstünde yürüyenler, duman, gece ışıkları, yer adları, gidilecek yol ve şehzadenin yüzünü taşıyan işaret çizilir.
import { _t } from "./i18n.js";
import { PLACES, walkPath, pathLength } from "./config.js";
import { daylight, lampGlow } from "./art.js";
import { sarayPlan, PEN, DUMAN, YOLU } from "./sarayplan.js";
import { person } from "./life.js";
import { azHareket } from "./canli.js";
import { buhar, rs } from "./mimari.js";
import { sancakCiz } from "./cadirart.js";
import { deveCiz, DEVE_TUY } from "./deve.js";
import { simgeCiz } from "./simge.js";
import { drawTalker, hasTalker, LOOKS } from "./talker.js";

const VW = 1000, VH = 620, TAU = Math.PI * 2, YAZI = "Spectral, Georgia, serif";
let view = { s: 1, ox: 0, oy: 0 };
export const darHarita = () => view.s <= 0.42;   // küçük ekran: levhalar simgesiz, sonradan açılan yapılar yalnız simge
// Sonradan açılan yapılar (vaults.js): { id, visible(), hit(x,y), draw(ctx,mevsim): yapı, yaz(ctx,o): levhası }
export const MAP_EXTRAS = [];
const SIMGE = { oda: "yatak", ders: "kalem", kutuphane: "raf", anne: "sedir", hamam: "hamam", bahce: "lale", baba: "divan", talim: "ok", mutfak: "kazan", ahir: "at", sifahane: "sifa", avlu: "kapi" };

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

// ---------- duran resim: mevsim ve ölçü başına bir kez boyanır
let GUN = null;
const tuval = (w, h) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; };
function duran(w, h, S) {
  const q = Math.min(3, window.devicePixelRatio || 1, Math.sqrt(4.2e6 / (w * h))), W = Math.ceil(w * q), H = Math.ceil(h * q), ky = [W, H, q, S].join("|"); if (GUN?.ky === ky) return GUN.cv;
  const cv = tuval(W, H), c = cv.getContext("2d"); c.scale(q, q); c.translate(view.ox, view.oy); c.scale(view.s, view.s); sarayPlan(c, S, -view.ox / view.s, -view.oy / view.s, w / view.s, h / view.s); GUN = { ky, cv, pen: PEN.slice(), duman: DUMAN.slice(), yol: YOLU.slice() }; return cv;
}
// akşamın rengi: resmin de yürüyenlerin de üstüne birlikte gelir; ışıklar bundan sonra yanar
const TON = [[255, 255, 255], [255, 236, 208], [226, 186, 178], [146, 142, 186], [97, 109, 163]];   // gündüz, altın saat, gün batımı, alaca, gece
function aksam(c, w, h, n) {
  if (n <= 0) return; const i = Math.min(3, n * 4 | 0), k = n * 4 - i, g = -view.oy / view.s; c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = `rgb(${TON[i].map((v, j) => Math.round(v + (TON[i + 1][j] - v) * k)).join()})`; c.fillRect(0, 0, w, h); c.restore();
  if (g < -60 && n > 0.5) for (let i = 0; i < 44; i++) { const r = 0.4 + rs(i) * 0.6; c.fillStyle = `rgba(255,248,222,${(n - 0.5) * 2 * (0.35 + rs(i * 5) * 0.6)})`; c.beginPath(); c.arc(rs(i * 3) * w, rs(i * 7) * view.oy * 0.3, r, 0, TAU); c.fill(); }   // yıldızlar
}

// ---------- haritadaki canlılar: gündüz avluda gidenler, talimde vuruşanlar; gece fenerli bekçi ve ağaçların arasında bir gölge
let golgeYeri = null;
export const golgeNerede = () => golgeYeri && performance.now() - golgeYeri[2] < 200 ? [golgeYeri[0] * view.s + view.ox, golgeYeri[1] * view.s + view.oy] : null;   // denetimler için
export function golgeMi(px, py) { const [x, y] = toMap(px, py); return !!golgeYeri && performance.now() - golgeYeri[2] < 200 && Math.hypot(x - golgeYeri[0], y - golgeYeri[1]) < 46; }
const BOY = 21, yolda = (L, g) => { let i = 1; for (; i < L.length - 1; i++) { const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); if (g <= d) break; g -= d; } const a = L[i - 1], b = L[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = Math.min(1, g / d); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, b[0] - a[0]]; };
// [güzergâh, başladığı yer 0–2, kılık]; adım hızı boya göre (kişi yere kaymadan basar), gidip gelir
const GIDEN = [
  [[[300, 568], [372, 565], [383, 522], [383, 470], [366, 437]], 0.2, { robe: "#4a6a4a", hat: "takke", beard: "#6a4a2a", beardLen: 0.5, yuk: "tepsi", act: "carry" }],
  [[[610, 575], [900, 574]], 0.9, { robe: "#6a4a2e", hat: "keceli", beard: "#3a2414", beardLen: 0.4, yuk: "cuval", act: "carry" }],
  [[[622, 248], [922, 248]], 1.3, { robe: "#7a1f2b", hat: "sarik", beard: "#3a2414", beardLen: 0.6 }],
  [[[640, 478], [400, 470], [232, 474]], 0.7, { robe: "#3a5a6a", hat: "yasmak", sade: true, beard: null, biyik: null, yuk: "sepet", act: "carry" }],
];
function hayat(c, m, dl, t, S) {
  if (azHareket()) t = 3; const v = 0.476 * BOY;
  for (const [id, x, y, r] of GUN.duman) { const oda1 = id !== "mutfak" && id !== "hamam"; if (oda1 ? S !== "kis" : m < 270 || m > (id === "hamam" ? 1200 : 1270)) continue; buhar(c, x, y, r * (oda1 ? 5 : 7), t + x, "tas", 0.55 + 0.25 * dl, 5); }
  sancakCiz(c, 560, 541, 36, t);
  if (GUN.yol.length > 9 && dl > 0.25) {   // kapının önündeki yoldan geçen kervan
    const L = GUN.yol, en = L[L.length - 1][0] - L[0][0], X = L[0][0] + (t * 8) % (en + 160), yer = x => { let i = 1; while (i < L.length - 1 && L[i][0] < x) i++; const a = L[i - 1], b = L[i], k = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0] || 1))); return a[1] + (b[1] - a[1]) * k; }; let bag = null;
    for (let i = 0; i < 3; i++) { const x = X - 24 - i * 29; if (x < L[0][0] || x > L[L.length - 1][0]) { bag = null; continue; } const r = deveCiz(c, x, yer(x) + 3, 22, t + i * 0.37, { cloth: ["#8a2a2a", "#2c4f7c", "#6a5a2a"][i], bale: "#d8c8a0", load: 2, coat: DEVE_TUY[i], rope: bag }); bag = [r[2], r[3]]; } if (X < L[L.length - 1][0]) person(c, X, yer(X) + 3, BOY - 1, { act: "walk", t, robe: "#5a4a3a", hat: "sarik", beard: "#3a2a1a", kal: 1, armTo: [-0.16, -0.56] });
  }
  if (dl > 0.35) {
    const L = GIDEN.map(([yol, f, k], i) => { let T = 0; for (let j = 1; j < yol.length; j++) T += Math.hypot(yol[j][0] - yol[j - 1][0], yol[j][1] - yol[j - 1][1]); const u = (t * v + f * T) % (T * 2), [x, y, dx] = yolda(yol, u < T ? u : T * 2 - u); return [y, x, { ...k, act: k.act || "walk", t: t + i, dir: (u < T ? dx : -dx) >= 0 ? 1 : -1, seed: i + 2, kal: 1 }]; });
    if (S !== "kis") { for (const d of [-1, 1]) L.push([246, 364 + d * 8, { t: t + d, act: "talk", say: Math.sin(t * 0.5) * d > 0, dir: -d, robe: d < 0 ? "#8a4a6a" : "#3a5a7a", trim: "#e8d8b0", hat: "yasmak", sade: true, beard: null, biyik: null, seed: d + 6, kal: 1 }]); L.push([246, 212, { t, act: "bend", dir: 1, robe: "#5a6a3a", hat: "keceli", beard: "#6a5a48", beardLen: 0.5, seed: 8, kal: 1 }]); }
    if (m > 420 && m < 1080) for (const d of [-1, 1]) L.push([386, 716 + d * 10, { t: t * 1.7 + d, act: "talk", say: true, sword: true, sade: true, dir: -d, robe: d < 0 ? "#2f4f8a" : "#8a2a2e", hat: "bork", beard: "#2a1a10", beardLen: 0.3, seed: d + 3, kal: 1 }]);
    for (const [y, x, o] of L.sort((a, b) => a[0] - b[0])) person(c, x, y, BOY, o);
  } else {
    const [x, y, d] = bekci(t); person(c, x, y, BOY, { act: "carry", t, dir: d, robe: "#4a2a2e", hat: "bork", beard: "#3a2414", beardLen: 0.4, yuk: "fener", kal: 1, seed: 5 });
  }
}
// gece yanan pencereler, kapı fenerleri, bekçinin feneri; ağaçların arasında gezen gölge
const bekci = t => { const T = 520, u = (t * 0.476 * BOY * 0.8) % (T * 2), [x, y, dx] = yolda([[240, 470], [560, 468], [760, 470]], u < T ? u : T * 2 - u); return [x, y, (u < T ? dx : -dx) >= 0 ? 1 : -1]; };
function geceIsik(c, dl, o, t) {
  if (azHareket()) t = 3; if (dl <= 0.35) {
    const g = (t % 26) / 7; if (g < 1) { const a = Math.sin(g * Math.PI), X = 200 + g * 330, Y = 268 + Math.sin(g * 5) * 8; golgeYeri = [X, Y - 14, performance.now()]; c.save(); c.globalAlpha = a * 0.92; c.translate(X, Y); c.scale(0.68, 0.68); c.fillStyle = "#07060f"; c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(13, -34, 11, -22); c.quadraticCurveTo(18, -8, 14, 2); c.lineTo(-16 - 3 * Math.sin(t * 6), 2); c.quadraticCurveTo(-15, -16, -10, -24); c.quadraticCurveTo(-11, -36, 0, -42); c.fill(); c.fillStyle = "#e8d27a"; c.fillRect(2, -31, 2.4, 2.2); c.fillRect(6.4, -31, 2.4, 2.2); c.restore(); }
    const [x, y, d] = bekci(t); lampGlow(c, x + d * 5, y - 10, 46, 0.95);
  }
  if (dl >= 0.5) return; const k = (0.5 - dl) * 2, T = o.pulse || 0; c.save(); c.globalCompositeOperation = "lighter";
  for (const [x, y, r] of [[532, 596, 34], [588, 596, 34], [343, 398, 28], [387, 398, 28], [571, 196, 26]]) lampGlow(c, x, y, r, k * (0.8 + 0.12 * Math.sin(T * 1.7 + x)));
  for (const id of ["oda", "anne", "baba", "kutuphane", "mutfak", "sifahane"]) if (id !== "baba" || !o.babaDark) { const p = PLACES[id]; lampGlow(c, p.x + p.w / 2, p.y + p.h - 50, p.w * 0.46, k * 0.4); }
  GUN.pen.forEach(([id, x, y, w, h], i) => { if (id === "ders" || id === "hamam" || (id === "baba" && o.babaDark) || (id !== "sehir" && rs(i * 7 + 3) < 0.22)) return; const f = k * (0.86 + 0.14 * Math.sin(T * 1.3 + i * 2.4)); c.fillStyle = `rgba(255,${196 + rs(i) * 24 | 0},${92 + rs(i * 3) * 40 | 0},${0.86 * f})`; c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + h * 0.3); c.quadraticCurveTo(x + w / 2, y - h * 0.12, x + w, y + h * 0.3); c.lineTo(x + w, y + h); c.closePath(); c.fill(); });
  c.restore();
}

// ---------- yazılar ve işaretler: küçük ekranda da okunacak boyda
let FS = 22;
const adYeri = id => { const p = PLACES[id]; return id === "avlu" ? [470, 505] : [p.x + p.w / 2, id === "bahce" ? p.y + 25 : p.y + p.h - 18]; };   // yer adının ortası
function kutucuk(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
// yer adı levhası: koyu bordo zemin, altın kenar, solda simge (yazi boşsa yalnız simge); vaults.js de bunu kullanır
export function levha(c, yazi, cx, cy, { sec, simge } = {}) {
  const f = FS, h = f * 1.5; c.font = `600 ${f}px ${YAZI}`; const tw = yazi ? c.measureText(yazi).width : -f * 0.26, ic = simge && (!darHarita() || !yazi) ? f * 1.12 : 0, w = tw + ic + f * 0.9, x = Math.max(4 - view.ox / view.s, cx - w / 2), y = cy - h / 2;
  c.fillStyle = "rgba(20,6,10,.28)"; kutucuk(c, x + 1, y + 2.4, w, h, h * 0.32); c.fill(); c.fillStyle = sec ? "#f0c868" : "rgba(52,12,20,.93)"; kutucuk(c, x, y, w, h, h * 0.32); c.fill(); c.strokeStyle = sec ? "#fff0c0" : "#d8a848"; c.lineWidth = f * 0.062; c.stroke();
  if (ic) simgeCiz(c, simge, x + f * 0.36 + ic * 0.44, cy, f * 0.98, sec ? "#fff6d8" : "#ffe0a0"); c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = sec ? "#3a0c12" : "#fbeed0"; c.fillText(yazi, x + f * 0.45 + ic, cy + f * 0.06); c.textAlign = "center"; return w;
}
const YUZ = new Map();   // küçük yuvarlak yüz resimleri; şehzadenin yüzü yaşla ve kaftanla değişir
function yuz(id) {
  const L = LOOKS[id] || {}, ky = id + (id === "sen" ? Object.values(L).filter(v => typeof v !== "object").join() : ""); let k = YUZ.get(ky); if (k) return k; k = tuval(96, 96); const x = k.getContext("2d"), g = x.createRadialGradient(48, 40, 4, 48, 48, 60), s = 172; g.addColorStop(0, "#8a323c"); g.addColorStop(1, "#2a0810"); x.fillStyle = g; x.fillRect(0, 0, 96, 96); try { drawTalker(x, 48, 52 + s * 0.605, s, id, { t: 0.4, expr: "sakin", talk: 0 }); } catch { /* yüz çizilemezse zemin kalır */ } if (YUZ.size > 24) YUZ.clear(); YUZ.set(ky, k); return k;
}
const yuzlu = (c, id, x, y, r) => { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.drawImage(yuz(id), x - r, y - r, r * 2, r * 2); c.restore(); };
// bahçedeki havuzun içinden değil, kenarından yürünür
function yolCiz(from, to) {
  const L = walkPath(from, to), M = [], [cx, cy, a, b] = [364, 285, 58, 31], ic = p => Math.hypot((p[0] - cx) / a, (p[1] - cy) / b) < 0.9;
  L.forEach((p, i) => { if (!ic(p)) return void M.push(p); const o = L[i - 1], s = L[i + 1]; if (o && ic(o)) return; const ac = q => Math.atan2((q[1] - cy) / b, (q[0] - cx) / a), alt = [cx, cy + b], n = i + 1 < L.length && ic(s) ? L[i + 2] : s, A = o ? ac(o) : Math.PI / 2; let B = n ? ac(n) : Math.PI / 2, D = B - A; while (D <= -Math.PI) D += TAU; while (D > Math.PI) D -= TAU; if (!o && !n) return void M.push(alt); for (let j = 0; j <= 10; j++) { const e = A + D * j / 10; M.push([cx + Math.cos(e) * a, cy + Math.sin(e) * b]); } });
  return M;
}
function isaret(c, x, y, T) {   // şehzadenin yüzünü taşıyan iğne; ucu bastığı yeri gösterir
  const r = Math.max(15, 13 / view.s), n = 0.5 + 0.5 * Math.sin(T), Y = y - r * 2.05; c.strokeStyle = `rgba(255,224,140,${0.85 - n * 0.6})`; c.lineWidth = r * 0.14; c.beginPath(); c.ellipse(x, y, r * (0.5 + n * 0.5), r * (0.2 + n * 0.2), 0, 0, TAU); c.stroke();
  c.fillStyle = "rgba(20,6,10,.3)"; c.beginPath(); c.ellipse(x, y, r * 0.34, r * 0.13, 0, 0, TAU); c.fill(); c.fillStyle = "#e8bc58"; c.strokeStyle = "#5a2a10"; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - r * 0.3, y - r * 0.75, x - r * 0.84, Y + r * 0.72); c.arc(x, Y, r * 1.1, Math.PI * 0.77, Math.PI * 0.23); c.quadraticCurveTo(x + r * 0.3, y - r * 0.75, x, y); c.fill(); c.stroke(); yuzlu(c, "sen", x, Y, r * 0.94);
  const f = Math.max(12, 10.5 / view.s); c.font = `700 ${f}px ${YAZI}`; const w = c.measureText(_t("Sen")).width + f * 0.8; c.fillStyle = "#3a0c12"; kutucuk(c, x - w / 2, Y + r * 0.62, w, f * 1.2, f * 0.4); c.fill(); c.strokeStyle = "#e8bc58"; c.lineWidth = f * 0.08; c.stroke(); c.fillStyle = "#ffe9b0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(_t("Sen"), x, Y + r * 0.62 + f * 0.65);
}

export function drawMap(ctx, w, h, m, o = {}) {
  const dl = daylight(m), S = o.mevsim || "yaz", T = o.pulse || 0; view.s = Math.min(w / VW, h / VH); view.ox = (w - VW * view.s) / 2; view.oy = (h - VH * view.s) / 2; FS = Math.max(21, Math.min(32, 11.6 / view.s));
  const olcek = () => { ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.s, view.s); ctx.lineJoin = ctx.lineCap = "round"; };
  ctx.drawImage(duran(w, h, S), 0, 0, w, h); olcek(); for (const e of MAP_EXTRAS) if (e.visible()) { ctx.save(); try { e.draw(ctx, S); } catch (err) { console.warn(err); } ctx.restore(); } hayat(ctx, m, dl, T * 0.3, S); ctx.restore();
  aksam(ctx, w, h, 1 - dl); olcek(); geceIsik(ctx, dl, o, T * 0.3);
  // seçili yerin çerçevesi ve oraya giden yol
  const L = o.travel ? yolCiz(o.travel.from, o.travel.to) : o.sel && PLACES[o.sel] && PLACES[o.player] && o.sel !== o.player ? yolCiz(o.player, o.sel) : null;
  if (o.sel && PLACES[o.sel]) { const p = PLACES[o.sel]; for (const [r, k] of [["rgba(50,16,8,.6)", 5.4], ["#ffe08a", 2.8]]) { ctx.strokeStyle = r; ctx.lineWidth = k; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -T * 1.4; kutucuk(ctx, p.x - 5, p.y - 5, p.w + 10, p.h + 10, 10); ctx.stroke(); } ctx.setLineDash([]); ctx.lineDashOffset = 0; }
  if (L) { for (const [r, k] of [["rgba(50,16,8,.62)", 6.4], ["#ffe08a", 3.6]]) { ctx.strokeStyle = r; ctx.lineWidth = k; ctx.setLineDash([0.1, 10]); ctx.lineDashOffset = -T * 1.6; ctx.beginPath(); L.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); } ctx.setLineDash([]); ctx.lineDashOffset = 0; }
  // yer adları
  for (const id in PLACES) { adEni[id] = levha(ctx, PLACES[id].short, ...adYeri(id), { sec: o.sel === id, simge: SIMGE[id] }); }
  for (const e of MAP_EXTRAS) if (e.visible()) { ctx.save(); e.yaz(ctx, o); ctx.restore(); }
  // ★ o yerde bu saatte bekleyen bir iş var
  for (const id in o.yildiz || {}) { if (!PLACES[id]) continue; const [cx, cy] = adYeri(id), b = Math.max(0.94, 0.56 / view.s), x = cx + adEni[id] / 2 + 9 * b, y = cy - FS * 0.5, n = b * (1 + 0.09 * Math.sin(T * 1.2 + cx)); lampGlow(ctx, x, y, 44, 0.9); ctx.save(); ctx.translate(x, y); ctx.scale(n, n); ctx.fillStyle = "#5a1420"; ctx.strokeStyle = "#ffe6a0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 16, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#ffd766"; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4.6 : 11; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  // kişiler: yüzü ve adı, harfin kim olduğu tahmin edilmesin
  const say = {}, f = FS * 0.9, H = f * 1.36; ctx.textBaseline = "middle";
  for (const k of o.people || []) {
    const p = PLACES[k.loc]; if (!p) continue; const n = say[k.loc] = (say[k.loc] || 0) + 1; ctx.font = `700 ${f}px ${YAZI}`; ctx.textAlign = "left"; const en = ctx.measureText(k.ad).width + H * 1.42, x = p.x + 4, y = p.y + (k.loc === "bahce" ? 34 + FS : k.loc === "oda" ? 2 : 17) + (n - 1) * (H + 3);   // yer adının ve "Sen" işaretinin üstüne binmesin
    ctx.fillStyle = "rgba(26,6,10,.86)"; kutucuk(ctx, x, y - H / 2, en, H, H / 2); ctx.fill(); ctx.strokeStyle = "#e8c27a"; ctx.lineWidth = f * 0.06; ctx.stroke(); const yz = k.id && k.ad !== "?" && hasTalker(k.id); if (yz) yuzlu(ctx, k.id, x + H / 2, y, H * 0.44); else { ctx.fillStyle = k.color; ctx.beginPath(); ctx.arc(x + H / 2, y, H * 0.26, 0, TAU); ctx.fill(); } ctx.strokeStyle = "#f4e8cc"; ctx.lineWidth = f * 0.06; ctx.beginPath(); ctx.arc(x + H / 2, y, H * (yz ? 0.45 : 0.26), 0, TAU); ctx.stroke(); ctx.fillStyle = "#fbeed0"; ctx.fillText(k.ad, x + H * 1.08, y + f * 0.05);
  }
  // oyuncu
  if (o.travel) isaret(ctx, ...yolda(L, pathLength(L) * o.travel.t).slice(0, 2), T); else if (PLACES[o.player]) { const p = PLACES[o.player]; isaret(ctx, ...(o.player === "avlu" ? [560, 500] : o.player === "bahce" ? [364, 330] : [p.x + p.w / 2, p.y + p.h - 23 - FS * 0.75]), T); }
  ctx.restore();
}
