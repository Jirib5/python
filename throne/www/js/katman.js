// katman.js (2.13.0): resmin kıpırdamayan kısmı bir kez boyanır, sonraki karelerde hazır resim basılır.
//  katman(yuva, ctx, w, h, anahtar, ciz): yuva çağıranın sakladığı boş nesne; anahtar ya da tuvalin boyu değişince yeniden boyanır.
import { hatSonra } from "./hat.js";
let yaziNo = 0; hatSonra(() => { yaziNo++; });   // hat yazı tipi inince duran resimler bir kez daha boyanır
export function katman(yuva, ctx, w, h, anahtar, ciz) {
  const cv = ctx.canvas, q = Math.max(1, Math.min(2, cv.width / w)), W = Math.max(1, Math.round(w * q)), H = Math.max(1, Math.round(h * q)), a = W + "x" + H + "|" + yaziNo + "|" + anahtar;
  if (yuva.a !== a) {
    const k = yuva.cv || (yuva.cv = document.createElement("canvas")); k.width = W; k.height = H; const c = k.getContext("2d");
    c.setTransform(q, 0, 0, q, 0, 0); ciz(c); yuva.a = a;
  }
  ctx.drawImage(yuva.cv, 0, 0, w, h);
}
// Parmak ya da fare son 1,2 saniyede ekrandaysa resimler tam hızda akar; kimse dokunmuyorsa saniyede 30 kare yeter (göz ayırt etmez, telefon ısınmaz).
let dokunus = -9e9; const isaret = () => { dokunus = performance.now(); };
if (typeof window !== "undefined") for (const e of ["pointerdown", "pointermove", "wheel", "keydown"]) window.addEventListener(e, isaret, { capture: true, passive: true });
export const sakin = now => now - dokunus > 1200;
// Büyük hazırlanmış arka resim (3 kat keskin) her karede küçültülmesin: ekrandaki boyunda bir kopyası tutulur (2.14.0).
const KOPYA = new WeakMap();
export function zemin(c, src, W, H) {
  const m = c.getTransform(), w = Math.round(W * m.a), h = Math.round(H * m.d); if (m.b || m.c || w < 2 || h < 2 || w >= src.width) { c.drawImage(src, 0, 0, W, H); return; }
  let k = KOPYA.get(src); if (!k || k.width !== w || k.height !== h) { k = document.createElement("canvas"); k.width = w; k.height = h; const x = k.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, w, h); KOPYA.set(src, k); }
  c.drawImage(k, 0, 0, W, H);
}
// Seyrek tazelenen parça (2.14.0): duran kişi gibi az kıpırdayan ağır bir çizim kendi tuvalinde saniyede on iki kez yenilenir, yeri her karede kayar.
//  ad: sahnede tek; (x, y): çizimin dayanağı; g: [sol, üst, sağ, alt] dayanaktan taşma payı; an değişince hemen yenilenir. Yavaş telefonda bir karede en çok dörtte biri yenilenir.
const PARCA = new Map(); let saat = -1, say = 0, kareNo = 0, enSon = 1;
export function seyrek(ctx, ad, x, y, g, an, ciz, ara = 80) {
  const m = ctx.getTransform(), k = Math.ceil(Math.hypot(m.a, m.b) * 4) / 4, w = g[0] + g[2], h = g[1] + g[3], W = Math.ceil(w * k), H = Math.ceil(h * k); if (W * H > 640000 || W < 2) { ctx.save(); ctx.translate(x, y); ciz(ctx); ctx.restore(); return; }
  const z = document.timeline.currentTime; if (z !== saat) { saat = z; enSon = say || 1; say = 0; kareNo++; } say++;
  let q = PARCA.get(ad); if (!q) { if (PARCA.size > 60) PARCA.clear(); PARCA.set(ad, q = { cv: document.createElement("canvas"), an: null, at: 0, no: 0 }); } const now = performance.now(), a = an + "|" + k;
  if (q.an !== a || (now - q.at > ara && kareNo - q.no >= Math.ceil(enSon / 4))) {
    const v = q.cv; if (v.width !== W || v.height !== H) { v.width = W; v.height = H; } const c = v.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.scale(k, k); c.translate(g[0], g[1]); ciz(c); q.an = a; q.at = now; q.no = kareNo;
  }
  ctx.drawImage(q.cv, x - g[0], y - g[1], W / k, H / k);
}
// Dönüp duran hareket (kazma sallayan, kürek atan): turun n karesi bir kez çizilir, sonra sıradaki kare basılır. ad sahnede tek; u: turun neresi (0..1); g: [sol, üst, sağ, alt] pay; yon -1 aynalar.
//  ciz(c, i / n): dayanağı (0, 0) olan çizim
const DONGU = new Map();
export function dongu(ctx, ad, n, u, x, y, g, ciz, yon = 1) {
  const m = ctx.getTransform(), k = Math.ceil(Math.hypot(m.a, m.b) * 4) / 4, i = Math.floor((((u % 1) + 1) % 1) * n) % n, a = ad + "|" + i + "|" + k + "|" + Math.round(g[1]), w = g[0] + g[2], h = g[1] + g[3]; let v = DONGU.get(a);
  if (!v) { if (DONGU.size > 420) DONGU.clear(); v = document.createElement("canvas"); v.width = Math.max(1, Math.ceil(w * k)); v.height = Math.max(1, Math.ceil(h * k)); const c = v.getContext("2d"); c.scale(k, k); c.translate(g[0], g[1]); ciz(c, i / n); DONGU.set(a, v); }
  if (yon < 0) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(v, -g[0], -g[1], w, h); ctx.restore(); } else ctx.drawImage(v, x - g[0], y - g[1], w, h);
}

// Büyüyüp küçülen bir çizimin durağan parçası: ekrandaki boya en yakın √2 basamağında bir kez boyanır. [x0, y0, x1, y1]: çizenin kendi biriminde kapladığı yer
const KAD = new Map();
export function adimli(c, ad, [x0, y0, x1, y1], ciz, en = 2200) {
  const m = c.getTransform(), q = Math.min(en / Math.max(x1 - x0, y1 - y0), Math.max(90 / Math.max(x1 - x0, y1 - y0), Math.hypot(m.a, m.b))), k = Math.pow(2, Math.ceil(Math.log2(q) * 2 - 0.02) / 2), key = ad + "|" + Math.round(k * 100); let p = KAD.get(key);
  if (!p) { p = document.createElement("canvas"); p.width = Math.max(1, Math.ceil((x1 - x0) * k)); p.height = Math.max(1, Math.ceil((y1 - y0) * k)); const g = p.getContext("2d"); g.scale(p.width / (x1 - x0), p.height / (y1 - y0)); g.translate(-x0, -y0); g.lineJoin = g.lineCap = "round"; ciz(g); if (KAD.size > 150) KAD.clear(); KAD.set(key, p); }
  c.drawImage(p, x0, y0, x1 - x0, y1 - y0);
}
