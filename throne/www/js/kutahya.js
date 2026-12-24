// Kütahya sarayından görünen manzara: arkada Yellice Dağı'nın sırtları, yamaca sıra sıra yaslanmış evler,
// ortada Ulu Cami, aralarda selviler. Saray içinden kale görünmez; kale yalnız şehrin dışından bakınca tepededir.
// (Sarayın 16. yüzyıldaki tam yeri belgelenemedi; manzara şehrin bugünkü yerleşimine göre kuruldu.)
import { H, PARTS } from "./flat.js";
import { CAMLAR } from "./zengin.js";
const onbellek = new Map();
const ROOFS = ["#a8452f", "#9a3b2e", "#b0553a", "#a24a30"];
// o: x0,x1 yatay sınırlar; y: en öndeki evlerin yere bastığı çizgi; tepe: dağın üst çizgisi; ev: ön sıranın ev genişliği; sira: sıra sayısı; cami: Ulu Cami'nin x'i
function ciz(c, o) {
  const { hills, house, mosque, cypress, tree, rnd } = H, G = PARTS.grassC, { x0, x1, y, tepe, ev, sira, cami, isik, kar } = o, W = x1 - x0, boy = y - tepe;
  hills(c, kar ? "#d6dee6" : "#8c9fb4", x0, tepe + boy * 0.16, W, boy * 0.2, 1.1, 0, y + 6);
  hills(c, kar ? "#e2e8ec" : "#7f9690", x0, tepe + boy * 0.34, W, boy * 0.12, 2.6, 0, y + 6);
  hills(c, G("#86a070"), x0, tepe + boy * 0.5, W, boy * 0.06, 0.4, 0, y + 6);
  // sıralar arkadan öne: her sıranın kendi düz sekisi var, evler sekiye basar, aralık eşit
  for (let r = 0; r < sira; r++) {
    const k = sira > 1 ? r / (sira - 1) : 1, w = ev * (0.56 + 0.44 * k), yy = y - boy * 0.36 * Math.pow(1 - k, 0.9), ad = w * 1.42, h = w * 0.72;
    c.fillStyle = G(r % 2 ? "#8fa862" : "#87a05c"); c.fillRect(x0, yy - h * 0.12, W, y + 6 - yy + h * 0.12);
    c.fillStyle = kar ? "#e6e2d8" : "#cdbb90"; c.fillRect(x0, yy - 1, W, Math.max(2, h * 0.09));
    for (let i = 0, x = x0 + ad * (r % 2 ? 0.55 : 0.1); x < x1; x += ad, i++) {
      const orta = Math.abs(x + w / 2 - cami);
      if (r === sira - 1 && orta < ev * 1.55) continue;
      if (r === sira - 2 && orta < ev * 0.75) continue;
      if (i % 5 === 3) { cypress(c, x + w * 0.24, yy, h * 1.5, 0); tree(c, x + w * 0.76, yy, w * 0.26, 0); continue; }
      house(c, x, yy, w, h, ROOFS[(i + r) % 4], isik && (i * 7 + r * 3) % 4 < 2);
    }
  }
  mosque(c, cami, y, ev * 1.9, 0);
}
export function kutahya(ctx, o) {
  const kar = PARTS.snowC("#808080") !== "#808080", a = { sira: 3, ev: 70, cami: 600, x0: 0, x1: 1200, isik: false, ...o, kar }, pay = 6, q = Math.min(2, Math.max(1, (ctx.getTransform ? Math.abs(ctx.getTransform().a) : 1))), Q = q > 1.4 ? 2 : q > 1 ? 1.4 : 1;
  const key = [a.x0, a.x1, a.y, a.tepe, a.ev, a.sira, a.cami, a.isik, !!CAMLAR.q, PARTS.grassC("#86a070"), Q].join("|");
  let k = onbellek.get(key); const ust = a.tepe - a.ev * 1.6, hh = a.y + pay - ust, ww = a.x1 - a.x0;
  if (!k) {
    k = document.createElement("canvas"); k.width = Math.ceil(ww * Q); k.height = Math.ceil(hh * Q); const c = k.getContext("2d"); c.scale(Q, Q); c.translate(-a.x0, -ust);
    const eski = CAMLAR.q; CAMLAR.q = []; try { ciz(c, a); k.cam = CAMLAR.q.map(p => [p[0] / Q + a.x0, p[1] / Q + ust, p[2] / Q, p[3] / Q, p[4]]); } finally { CAMLAR.q = eski; }   // yanan pencerelerin yeri saklanır
    if (onbellek.size > 5) onbellek.delete(onbellek.keys().next().value); onbellek.set(key, k);
  }
  ctx.drawImage(k, a.x0, ust, ww, hh);
  if (CAMLAR.q) { const T = ctx.getTransform(), [c0, c1] = a.camX || [a.x0, a.x1]; for (const [x, y, w, h, n] of k.cam) if (x > c0 && x + w < c1) CAMLAR.q.push([T.a * x + T.e, T.d * y + T.f, T.a * w, T.d * h, n]); }
}
