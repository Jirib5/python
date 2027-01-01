// Padişahlık sahnelerinin arka planları (1.16, 2.71'de baştan): Kubbealtı, harem, Haliç kıyısı, ordugâh, İstanbul caddesi, gece odası, kuyruklu yıldız.
// Her sahne 1200×800 sanal tuvalde: duran parça bir kez çizilip saklanır, canlı parça (insan, alev, deniz) her karede çizilir. Çizimlerin kendisi
// kubbeart, icoda, limanart, ordugahart, sokakart, kuyrukart dosyalarında; burada yalnız ölçek, mevsim, hava ve sokakta yürüyenler var.
import { person, birds } from "./life.js";
import { kut, oval, dusey, isik, kandil, rs } from "./mimari.js";
import { divanDur, kafesCita, KANDIL } from "./kubbeart.js";
import { haremDur, haremCanli, geceDur, geceCanli, geceOn } from "./icoda.js";
import { limanDur, limanCanli } from "./limanart.js";
import { ordugahDur, ordugahCanli } from "./ordugahart.js";
import { sokakDur, sokakIsik, yerde } from "./sokakart.js";
import { kuyrukDur, kuyrukCanli } from "./kuyrukart.js";
import { tabutDur, tabutCanli, kardesDur, kardesCanli } from "./tabutart.js";

const KEEP = new Map(), DIS = new Set(["sokak", "sokakgece", "sefer", "liman"]);
let HAVA = "", MV = "";   // sonraki çizimin havası ("" | kar | yagmur) ve pencereden görünen mevsim ("" | kis | guz)
export const havaKoy = (h = "", mv = "") => { HAVA = h || ""; MV = mv || ""; };
// 1200×800 sahnenin ekrandaki yeri: alt kenara oturur, enine ortalanır
export const olcu = (w, h) => { const k = Math.max(w / 1200, h / 800); return { k, x: (w - 1200 * k) / 2, y: h - 800 * k }; };
function sahne(ctx, w, h, key, still, live, t) {
  if (!(w > 0 && h > 0)) return;   // ekran gizliyken tuval 0 boyutlu olur
  const { k, x, y } = olcu(w, h), q = Math.min(2, window.devicePixelRatio || 1), hava = DIS.has(key) ? HAVA : "", id = [key, hava || (key === "harem" ? MV : ""), Math.round(k * 200), q].join("|");
  let e = KEEP.get(id);
  if (!e) {
    if (KEEP.size > 7) KEEP.delete(KEEP.keys().next().value); const cv = document.createElement("canvas"); cv.width = Math.ceil(1200 * k * q); cv.height = Math.ceil(800 * k * q); const c = cv.getContext("2d"); c.scale(k * q, k * q); c.lineJoin = c.lineCap = "round";
    e = { cv, d: still(c, { kar: hava === "kar", mv: MV }) }; if (hava === "yagmur") islat(c); KEEP.set(id, e);
  } else { KEEP.delete(id); KEEP.set(id, e); }
  ctx.drawImage(e.cv, x, y, 1200 * k, 800 * k);
  if (live) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = ctx.lineCap = "round"; live(ctx, t, e.d, hava); ctx.restore(); }
}
// yağmur: gök kapanır, renkler söner, yer ıslanıp parlar
function islat(c) {
  c.save(); c.globalCompositeOperation = "saturation"; kut(c, "rgba(128,128,128,.42)", 0, 0, 1200, 800); c.globalCompositeOperation = "multiply"; kut(c, dusey(c, 0, 800, "#8792a6", [0.42, "#a9b2c2"], [1, "#9aa4b6"]), 0, 0, 1200, 800);
  c.globalCompositeOperation = "screen"; for (let i = 0; i < 130; i++) { const u = rs(i * 3), y = 400 + u * u * 390, k = (y - 338) / 460; oval(c, `rgba(170,190,215,${0.08 + rs(i) * 0.14})`, rs(i * 7) * 1200, y, 14 + k * 90 * rs(i * 5), 1.4 + k * 7); } c.restore();
}

export function divanBg(ctx, w, h, t) {
  sahne(ctx, w, h, "divan", c => { c.save(); c.translate(-200, -96); c.scale(4, 4); divanDur(c); c.restore(); }, (c, t) => {
    c.save(); c.translate(-200, -96); c.scale(4, 4); kafesCita(c, t, Math.sin(t * 0.6) > 0.2 && (Math.sin(t * 2.3) > 0.96 ? 0.1 : 1)); for (const [x, y] of KANDIL) kandil(c, x + Math.sin(t * 0.7 + x) * 0.6, y, 7, t + x, 0); c.restore();
  }, t);
}
export function haremBg(ctx, w, h, t) { sahne(ctx, w, h, "harem", (c, o) => haremDur(c, o.mv), haremCanli, t); }
export function geceBg(ctx, w, h, t) { sahne(ctx, w, h, "gece", geceDur, geceCanli, t); }
// sahnenin önünde duran eşya: oturanlardan sonra çizilir
export function onPlan(ctx, w, h, bg, t) { if (bg !== "gece") return; const { k, x, y } = olcu(w, h); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); geceOn(ctx, t); ctx.restore(); }
export function limanBg(ctx, w, h, t) { sahne(ctx, w, h, "liman", limanDur, limanCanli, t); }
export function seferBg(ctx, w, h, t) { sahne(ctx, w, h, "sefer", ordugahDur, ordugahCanli, t); }
export function kuyrukBg(ctx, w, h, t) { sahne(ctx, w, h, "kuyruk", kuyrukDur, kuyrukCanli, t); }
export function tabutBg(ctx, w, h, t) { sahne(ctx, w, h, "tabut", tabutDur, tabutCanli, t); }
export function kardesBg(ctx, w, h, t) { sahne(ctx, w, h, "kardes", kardesDur, kardesCanli, t); }

// ---------- cadde: gelip geçenler karşıdan karşıya yürür, dükkânın önünde pazarlık edenler durur
const YOLCU = [["#3a5a7a", "sarik", "walk"], ["#7a3a2a", "takke", "carry", "sepet"], ["#5a3a6a", "yasmak", "walk"], ["#4a6a3a", "kavuk", "walk"], ["#8a6a2a", "takke", "carry", "cuval"], ["#2f5a56", "yasmak", "walk"], ["#6a5a3a", "sarik", "carry", "kirba"], ["#8a4a5a", "yasmak", "carry", "bohca"]];
export function gecenler(c, t, L, fener) {
  L.map(([z, v, ofs], i) => { const u = t * v + ofs, n = Math.floor(u), q = u - n, d = (i + n) % 2 ? -1 : 1, Y = YOLCU[(i * 3 + n * 5) % YOLCU.length], [x, y, k] = yerde(d * (q - 0.5) * 11.6, z); return { x, y, k, d, Y, q, n: i * 7 + n }; }).sort((a, b) => a.k - b.k)
    .forEach(({ x, y, k, d, Y, q, n }) => { c.save(); c.globalAlpha *= Math.min(1, q * 22, (1 - q) * 22); person(c, x, y, k * 1.8, { robe: Y[0], hat: Y[1], act: fener ? "carry" : Y[2], ...(fener ? { yuk: "fener" } : Y[3] ? { yuk: Y[3] } : {}), dir: d, t: t + n, seed: n * 5 + 1 }); c.restore(); });
}
export const dur = (c, X, Z, o) => { const [x, y, k] = yerde(X, Z); person(c, x, y, k * 1.8, o); };
export function sokakBg(ctx, w, h, t) {
  sahne(ctx, w, h, "sokak", sokakDur, (c, t) => {
    birds(c, 620, 70, 6, 7, t); gecenler(c, t, [[19, 0.03, 0.2], [14.5, 0.038, 0.62]]);
    dur(c, -4.9, 14.2, { robe: "#5a4a2a", hat: "sarik", act: "talk", dir: -1, t, seed: 12, beard: "#cfc6b4" }); dur(c, -4.1, 13.6, { robe: "#2f4f72", hat: "takke", act: "stand", dir: -1, t: t + 2, seed: 21 }); dur(c, 4.8, 13.2, { robe: "#2a5a5a", hat: "sarik", act: "talk", dir: 1, t: t + 3, seed: 15 }); dur(c, 3.9, 13.8, { robe: "#7a3040", hat: "yasmak", act: "stand", dir: 1, t: t + 1, seed: 8 });
    gecenler(c, t, [[10.2, 0.045, 0.12]]);
  }, t);
}
// Aynı cadde, gece: kepenkler inmiş, ay ışığı, tek tük pencere, elinde feneriyle geçenler
export function sokakGeceDur(c, kar) {
  const d = sokakDur(c, { gece: true, kar }); c.save(); c.globalCompositeOperation = "multiply"; kut(c, dusey(c, 0, 800, "#27346c", [0.45, "#434e86"], [1, "#363f70"]), 0, 0, 1200, 800); c.restore();
  for (let i = 0; i < 120; i++) { const x = 330 + rs(i) * 480, y = rs(i * 3) * 170 * (1 - Math.abs(x - 590) / 420); oval(c, `rgba(255,250,226,${0.3 + rs(i * 5) * 0.6})`, x, y, 0.7 + rs(i * 7) * 1); }
  isik(c, 700, 66, 120, "230,232,214", 0.42); oval(c, "#f6efd4", 700, 66, 19); c.save(); c.beginPath(); c.arc(700, 66, 19, 0, 7); c.clip(); oval(c, "#1c2858", 711, 60, 17); c.restore(); return d;
}
export function sokakGeceCanli(c, t, d) {
  sokakIsik(c, t, d); gecenler(c, t, [[15.5, 0.026, 0.3]], true); for (const [X, Z, o] of [[-3.6, 12.6, { robe: "#4a4632", hat: "sarik", dir: 1, seed: 12 }], [3.4, 13.4, { robe: "#2a4a52", hat: "kavuk", dir: -1, seed: 15 }]]) { const [x, y, k] = yerde(X, Z); isik(c, x + o.dir * k * 0.4, y - k * 0.5, k * 2.4, "255,186,92", 0.4); person(c, x, y, k * 1.8, { ...o, act: "carry", yuk: "fener", amp: 0, t: t + X }); }
}
export function sokakGeceBg(ctx, w, h, t) { sahne(ctx, w, h, "sokakgece", (c, o) => sokakGeceDur(c, o.kar), sokakGeceCanli, t); }
