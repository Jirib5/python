// Boyalı resimler: mekân tabloları, portreler ve annenin yüz ifadeleri.
// Resim yüklenmemişse çağıran kendi tuval çizimine döner (false döner).
import { daylight, nightVeil, lampGlow, drawPortrait } from "./art.js";

const SCENES = ["acilis"];   // mekânlar artık flat.js'te sade çiziliyor; tablo yalnızca açılışta
const PORTRAITS = ["baba", "anne", "sen", "murad", "ismihan", "sokollu", "bostanci", "hoca", "ferhad", "kethuda", "abdi", "bali", "ali", "katip", "omer"];

const IMG = {};
const ready = [];
let pending = 0;
function load(key, src) {
  const im = new Image();
  im.decoding = "async";
  im.onload = () => { IMG[key] = im; queue(); };
  im.src = src;
}
function queue() {
  if (pending) return;
  pending = setTimeout(() => { pending = 0; ready.forEach(f => { try { f(); } catch (e) {} }); }, 60);
}
export function onPaintings(fn) { ready.push(fn); }
export function preloadPaintings() {
  SCENES.forEach(k => load("s/" + k, "img/s/" + k + ".jpg"));
  PORTRAITS.forEach(k => load("p/" + k, "img/p/" + k + ".jpg"));
}

// Resmi kutuya taşırmadan doldurur (cover). fy: dikey odak (0 üst, 1 alt).
function cover(ctx, im, x, y, w, h, fy = 0.5, zoom = 1) {
  const s = Math.max(w / im.width, h / im.height) * zoom;
  const dw = im.width * s, dh = im.height * s;
  ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) * fy, dw, dh);
}

function vignette(ctx, w, h, a = 0.55) {
  const g = ctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
  g.addColorStop(0, "rgba(20,4,8,0)"); g.addColorStop(1, `rgba(20,4,8,${a})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

// Günün saatine göre ışık: gündüz sıcak, akşam kehribar, gece mavi örtü.
function timeTint(ctx, w, h, m, opt) {
  const dl = daylight(m);
  if (dl > 0.05 && dl < 0.95) {
    ctx.fillStyle = `rgba(200,110,40,${0.18 * (1 - Math.abs(dl - 0.5) * 2)})`;
    ctx.globalCompositeOperation = "soft-light"; ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
  }
  if (!opt.noVeil) nightVeil(ctx, w, h, m, opt.veil ?? 0.5);
  if (dl < 0.6 && opt.lamp) lampGlow(ctx, w * opt.lamp[0], h * opt.lamp[1], Math.max(w, h) * 0.45, (0.6 - dl) / 0.6 * 0.8);
}

// Açılış tablosu (saatten bağımsız)
export function drawOpening(ctx, w, h) {
  const im = IMG["s/acilis"]; if (!im) return false;
  cover(ctx, im, 0, 0, w, h, 0.5);
  vignette(ctx, w, h, 0.7);
  return true;
}

// Portre: tablo varsa tablo, yoksa tuval figürü. face: annenin ifadesi.
export function portrait(cv, id, look, m, face) {
  const im = (face && IMG["e/" + face]) || IMG["p/" + id];
  if (!im) return drawPortrait(cv, look, m);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = cv.clientWidth || 64, h = cv.clientHeight || 76;
  if (cv.width !== w * dpr || cv.height !== h * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
  const ctx = cv.getContext("2d"); if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#2a0a10"; ctx.fillRect(0, 0, w, h);
  cover(ctx, im, 0, 0, w, h, face ? 0.4 : 0.22);
}

// Animasyonların kullanması için: kutuya sığdırma
export { cover as coverImage };

