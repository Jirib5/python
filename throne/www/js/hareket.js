// Hareketli sahneler (1.16): kapıdan çıkış, koşu, at gezintisi, hediye, tımar ve yatağa uzanma.
// Hepsinde sen ve karşındaki, öteki sahnelerdeki insanlarla aynı çizimle görünürsünüz.
import { _t } from "./i18n.js";
import { ACTION_ANIMS, PARCA, gallopHorse } from "./anim.js";
import { drawFlat, H, PARTS, SEAS } from "./flat.js";
import { person, ME } from "./life.js";
import { drawFace } from "./face.js";
import { drawHand } from "./el.js";
import { kol, KOL } from "./insan.js";
import { daylight } from "./art.js";
import { CHAR } from "./config.js";
import { LOOKS } from "./talker.js";
import { drawEsya } from "./esyaart.js";

const { R, E, poly, seated, dk, sky, hills, TAU, rnd, wrap, castle, castleHill, cypress, tree, house, mosque, birdsV, hooks } = H;
const { bubble, heart, lampGlow, clamp01, ease, lerp } = PARCA;
const G = c => PARTS.grassC(c), SN = c => PARTS.snowC(c);
const gece = (ctx, w, h, m, k = 0.5) => { const d = daylight(m); if (d < 1) { ctx.fillStyle = `rgba(16,18,52,${(1 - d) * k})`; ctx.fillRect(0, 0, w, h); } };

// Portre görünümünü (CHAR/PAŞA look) ayakta duran insana çevirir
export function kisi(L, id) {
  if (id === "sen" || !L) return { ...ME, robe: (L && L.robe) || "#2f6b55", trim: (L && L.trim) || "#E8C27A" };
  if (LOOKS[id]) L = { ...LOOKS[id], robe: L.robe || LOOKS[id].robe, trim: L.trim || LOOKS[id].trim };   // CHAR yalnız renk taşır; başlık, sakal, yüz portredekinin aynı
  const o = { robe: L.robe, trim: L.trim, inner: L.inner, skin: L.skin, sash: L.trim, beard: L.beard, beardLen: L.beardLen, brow: L.brow, eye: L.eye, gozluk: L.gozluk, seed: (id || "").length * 1.7 + ((id || "a").charCodeAt(0) % 9) };
  if (L.woman || L.veil || L.hat === "yasmak" || L.hat === "hotoz") return { ...o, hat: "yasmak", beard: null, hotoz: L.cap || "#a8452f" };
  if (L.hat === "orfi") return { ...o, hat: "sarik", rank: "alim" };
  if (L.hat === "kavuk") return { ...o, hat: "kavuk", rank: L.plume ? (id === "baba" ? "padisah" : "sehzade") : L.rank || "aga" };
  if (L.hat === "takke") return { ...o, hat: "takke", hatColor: L.cap };
  if (L.hat === "kulah") return L.cap && /^#(e|f)/i.test(L.cap) && !/yoruk/.test(id || "") ? { ...o, hat: "bork" } : { ...o, hat: "kulah", hatColor: L.cap };
  if (L.hat === "migfer") return { ...o, hat: "migfer" };
  if (L.hat === "kizilbork") return { ...o, hat: "sarik", rank: "aga", hatColor: "#a8202a" };
  return { ...o, hat: "sarik" };
}

// ---------- kapıdan dışarı: kemerin altından geçip kervan yoluna çıkarsın
function outside(ctx, w, h, m, t, look) {
  const q = clamp01(t / 6);
  drawFlat(ctx, w, h, m, "avlu", { t, zoom: 1.05 + q * 0.12, fx: 0.35 + q * 0.3, fy: 0.62, meWalk: { q: 0.12 + q * 0.8, look } });
}
// ---------- koşu: talim meydanında tur atarsın; kamera seninle gelir
function running(ctx, w, h, m, t, look) {
  const v = t * 0.17, k = v % 2, q = k < 1 ? k : 2 - k, dir = k < 1 ? 1 : -1;
  const M = drawFlat(ctx, w, h, m, "talim", { t, zoom: 1.5, fx: 0.12 + q * 0.76, fy: 0.96, noTalk: true, meWalk: { q, dir, run: true, look } });
  const [x, y] = M.P(170 + 860 * q, 712);
  for (let i = 0; i < 9; i++) { const a = (t * 2.6 + i / 9) % 1; E(ctx, `rgba(200,172,120,${0.42 * (1 - a)})`, x - dir * (24 + a * 90 + rnd(i) * 14) * M.s, y - (4 + a * 22 * rnd(i + 5)) * M.s, (6 + a * 16) * M.s, (4 + a * 10) * M.s); }
  if (daylight(m) < 0.8 || SEAS.snowy) { const a = (t * 1.3) % 1; E(ctx, `rgba(255,255,255,${0.3 * (1 - a)})`, x + dir * (18 + a * 26) * M.s, y - (150 + a * 10) * M.s, (5 + a * 12) * M.s, (4 + a * 8) * M.s); }
}

// ---------- at gezintisi: uzak dağ yavaş, köyler orta hızda, yol kenarı hızlı kayar; hiçbiri titremez
function ride(ctx, w, h, m, t, look, extra) {
  const s = Math.min(w, h), at = (sp, gap, n, i) => wrap(i * gap - t * sp, -gap, n * gap - gap);
  const put = (x, f) => { if (x > -w * 0.4 && x < w * 1.3) { ctx.save(); ctx.translate(x, 0); f(); ctx.restore(); } };
  sky(ctx, m, 0, 0, w, h * 0.62, t); hills(ctx, G("#93a6b0"), 0, h * 0.47, w, h * 0.06, 1, t * w * 0.012); hills(ctx, G("#9fb08c"), 0, h * 0.53, w, h * 0.045, 2.3, t * w * 0.03);
  { const x = wrap(w * 0.86 - t * w * 0.024, -w * 0.5, w * 1.6); put(x, () => { castleHill(ctx, 0, h * 0.45, s * 0.24, h * 0.6, G("#86a07c")); castle(ctx, 0, h * 0.45, s * 0.24, t); }); }
  R(ctx, G("#a3b56a"), 0, h * 0.59, w, h * 0.41);
  // köyler: evler, minare, bağ ve tarlalar
  const vg = w * 0.95, lit = daylight(m) < 0.4;
  for (let i = 0; i < 3; i++) put(at(w * 0.07, vg, 3, i), () => { for (let j = 0; j < 6; j++) { const hw = s * (0.075 + rnd(j + i * 9) * 0.03); house(ctx, j * s * 0.105 + i * 0.01, h * (0.6 + (j % 3) * 0.012), hw, hw * 0.8, ["#a8452f", "#9a3b2e", "#b0553a"][j % 3], lit && j % 2 === 0); } if (i % 2 === 0) mosque(ctx, s * 0.76, h * 0.605, s * 0.2, t); else for (let j = 0; j < 3; j++) tree(ctx, s * (0.72 + j * 0.09), h * 0.606, s * 0.045, t); });
  for (let i = 0; i < 6; i++) put(at(w * 0.12, w * 0.42, 6, i), () => { poly(ctx, G(["#c9b45a", "#8fa84e", "#b8c070"][i % 3]), [[0, h * 0.63], [w * 0.3, h * 0.63], [w * 0.36, h * 0.69], [-w * 0.05, h * 0.69]]); for (let j = 0; j < 7; j++) { ctx.strokeStyle = "rgba(90,80,30,.22)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(w * 0.045 * j, h * 0.63); ctx.lineTo(w * (0.056 * j - 0.03), h * 0.69); ctx.stroke(); } });
  // selviler, çeşme, koyun sürüsü ve çobanı
  for (let i = 0; i < 8; i++) put(at(w * 0.2, w * 0.3, 8, i), () => i % 3 === 2 ? tree(ctx, 0, h * 0.735, s * 0.075, t) : cypress(ctx, i % 2 ? s * 0.05 : 0, h * 0.73, s * (0.2 + (i % 3) * 0.04), t));
  put(at(w * 0.2, w * 2.4, 1, 0) + w * 0.6, () => { const y = h * 0.745; R(ctx, "#efe6d2", 0, y - s * 0.17, s * 0.15, s * 0.17, "#a89268"); poly(ctx, "#8a9aa6", [[-s * 0.015, y - s * 0.17], [s * 0.165, y - s * 0.17], [s * 0.13, y - s * 0.215], [s * 0.02, y - s * 0.215]]); R(ctx, "#1f5fa8", s * 0.03, y - s * 0.145, s * 0.09, s * 0.03); R(ctx, "#c9bda0", s * 0.015, y - s * 0.035, s * 0.12, s * 0.035); E(ctx, "#6a9ab4", s * 0.075, y - s * 0.035, s * 0.05, s * 0.008); R(ctx, "#a9cfe0", s * 0.072, y - s * 0.09, s * 0.006, s * 0.055); });
  if (m > 390 && m < 1170) put(wrap(w * 1.5 - t * w * 0.18, -w * 0.4, w * 3), () => { person(ctx, -s * 0.07, h * 0.77, s * 0.17, { act: "stand", t, robe: "#7a6a4a", hat: "takke", beard: "#8a7a6a", armTo: [0.2, -0.5] }); ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-s * 0.035, h * 0.77); ctx.lineTo(-s * 0.035, h * 0.77 - s * 0.17); ctx.stroke(); for (let j = 0; j < 7; j++) { const x = s * (0.03 + (j % 4) * 0.075 + rnd(j) * 0.02), y = h * 0.765 + (j > 3 ? s * 0.03 : 0); for (const k of [-1, 1]) R(ctx, "#3a2a20", x + k * s * 0.013, y - s * 0.02, s * 0.006, s * 0.02); for (let u = 0; u < 5; u++) E(ctx, "#f4efe4", x + Math.cos(u * 1.3) * s * 0.014, y - s * 0.032 + Math.sin(u * 1.3) * s * 0.008, s * 0.015, s * 0.012); E(ctx, "#3a2a20", x + s * 0.034, y - s * 0.03 + Math.max(0, Math.sin(t + j)) * s * 0.012, s * 0.01, s * 0.008); } });
  // yol: çakıllı, kenarı gelincik ve ot
  R(ctx, SN("#dcc59a"), 0, h * 0.79, w, h * 0.12); R(ctx, "rgba(150,120,70,.35)", 0, h * 0.79, w, 2); R(ctx, "rgba(150,120,70,.35)", 0, h * 0.91, w, 2);
  for (let i = 0; i < 26; i++) { const x = wrap(rnd(i) * w * 1.2 - t * w * 0.42, -30, w * 1.2 - 30); E(ctx, "rgba(140,112,66,.5)", x, h * (0.8 + rnd(i + 40) * 0.1), s * 0.008, s * 0.004); }
  const near = (y, sp, n, sz, sd) => { for (let i = 0; i < n; i++) { const x = wrap(rnd(i + sd) * w * 1.3 - t * w * sp, -w * 0.15, w * 1.15); ctx.strokeStyle = G("#5f8038"); ctx.lineWidth = Math.max(1, sz * 0.12); ctx.beginPath(); for (const d of [-1, -0.3, 0.4, 1]) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + d * sz * 0.2, y - sz * 0.6, x + d * sz * 0.5, y - sz); } ctx.stroke(); if (i % 3 === 0 && !SEAS.bare) { E(ctx, "#c8322a", x + sz * 0.5, y - sz, sz * 0.2, sz * 0.16); E(ctx, "#2a1410", x + sz * 0.5, y - sz, sz * 0.06, sz * 0.05); } } };
  near(h * 0.79, 0.42, 16, s * 0.026, 3);
  if (daylight(m) > 0.3) birdsV(ctx, w * 0.3 + Math.sin(t * 0.2) * w * 0.1, h * 0.17, 5, s * 0.012, t);
  const hd = (extra && extra.horse) || {}, hx = w * 0.44, hy = h * 0.835, hs = s * 0.38;
  E(ctx, "rgba(60,44,20,.25)", hx, hy + hs * 0.2, hs * 0.55, hs * 0.05);
  for (let i = 0; i < 10; i++) { const a = (t * 1.8 + i / 10) % 1; E(ctx, `rgba(205,180,132,${0.45 * (1 - a)})`, hx - hs * (0.35 + a * 0.9), hy + hs * (0.16 - a * 0.12 * rnd(i)), hs * (0.04 + a * 0.1), hs * (0.03 + a * 0.06)); }
  gallopHorse(ctx, hx, hy, hs, t, { k: 1, coat: hd.coat || "#e6e0d4", mane: hd.mane || "#8a8274", tack: hd.tack || { eyer: { col: "#7a1f2b", trim: "#E8C27A" }, yular: { col: "#5a2a1a", metal: "#c9a24a" } }, speed: 9, rider: { ...ME, robe: (look && look.robe) || "#2f6b55", trim: (look && look.trim) || "#E8C27A", plume: true } });
  near(h * 1.0, 0.72, 14, s * 0.06, 60);
  gece(ctx, w, h, m);
}

// ---------- hediye: işlemeli bohça elden ele geçer; karşındaki onu göğsüne alır, düğümünü açar
export function bohca(ctx, x, y, s, open) {
  E(ctx, "rgba(0,0,0,.2)", x, y + s * 0.42, s * 0.5, s * 0.08);
  ctx.fillStyle = "#8a1f2b"; ctx.strokeStyle = "#4a0a14"; ctx.lineWidth = Math.max(1, s * 0.035); ctx.beginPath(); ctx.moveTo(x - s * 0.5, y + s * 0.2); ctx.quadraticCurveTo(x - s * 0.52, y - s * 0.22, x, y - s * 0.26); ctx.quadraticCurveTo(x + s * 0.52, y - s * 0.22, x + s * 0.5, y + s * 0.2); ctx.quadraticCurveTo(x + s * 0.44, y + s * 0.44, x, y + s * 0.44); ctx.quadraticCurveTo(x - s * 0.44, y + s * 0.44, x - s * 0.5, y + s * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#e8c27a"; ctx.lineWidth = Math.max(1, s * 0.03); ctx.beginPath(); ctx.moveTo(x - s * 0.42, y + s * 0.26); ctx.quadraticCurveTo(x, y + s * 0.4, x + s * 0.42, y + s * 0.26); ctx.stroke();
  for (const [a, b] of [[-0.27, 0.05], [0, 0.16], [0.27, 0.05]]) { E(ctx, "#e8c27a", x + a * s, y + b * s, s * 0.055, s * 0.075); E(ctx, "#2f5a9a", x + a * s, y + b * s, s * 0.022, s * 0.034); }
  const k = open; ctx.fillStyle = "#a82a38"; for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y - s * 0.22); ctx.quadraticCurveTo(x + d * s * (0.2 + k * 0.3), y - s * (0.62 - k * 0.3), x + d * s * (0.34 + k * 0.32), y - s * (0.42 - k * 0.32)); ctx.quadraticCurveTo(x + d * s * 0.2, y - s * 0.2, x, y - s * 0.2); ctx.fill(); ctx.stroke(); }
  if (k > 0.3) { E(ctx, "#fff0c0", x, y - s * 0.24, s * 0.24 * k, s * 0.08 * k); } else E(ctx, "#e8c27a", x, y - s * 0.24, s * 0.08, s * 0.07);
}
function giving(ctx, w, h, m, t, look, ex = {}) {
  if (!ex.bg || ex.bg(ctx, w, h, m) === false) drawFlat(ctx, w, h, m, "oda", { t, empty: true, noTalk: true });
  ctx.fillStyle = "rgba(18,6,8,.42)"; ctx.fillRect(0, 0, w, h);
  const ps = Math.min(h * 0.75, w * 0.6), fy = h * 0.985, come = ease(t / 0.8), give = ease((t - 0.8) / 0.7), take = ease((t - 1.6) / 0.6), opened = ease((t - 2.2) / 0.5), joy = ease((t - 2.4) / 0.5);
  const cx = w / 2, gap = ps * lerp(0.52, 0.33, come), hy = 0.57, tr = (L, a, b) => [lerp(L[0], a, give), lerp(L[1], b, give)];
  const L = ex.look || (CHAR[ex.to] && CHAR[ex.to].look), him = kisi(L, ex.to), t2 = Math.max(0, t - 2.4);
  const mine = take < 1 ? [...tr([0.2, -0.52], gap / ps - 0.02, -hy)] : null, his = [lerp(0.12, gap / ps - 0.04, give) * (1 - take) + 0.13 * take, -lerp(lerp(0.4, hy, give), 0.55, take)];
  person(ctx, cx - gap, fy, ps, { ...ME, act: come < 1 ? "walk" : "stand", t, dir: 1, robe: (look && look.robe) || "#2f6b55", trim: (look && look.trim) || "#E8C27A", armTo: mine && come >= 0.2 ? mine : undefined, look: 0.7 });
  person(ctx, cx + gap, fy, ps, { ...him, act: joy > 0.4 && t < 4 ? "talk" : "stand", say: joy > 0.4 && t < 4 ? true : undefined, t, dir: -1, look: 0.7, armTo: his, backTo: take > 0.2 ? [0.04, -0.53] : undefined });
  const bs = ps * 0.17, bx = take > 0 ? lerp(cx, cx + gap - ps * 0.13, take) : lerp(cx - gap + ps * 0.21, cx, give), by = fy - ps * lerp(lerp(0.55, hy + 0.03, give), 0.585, take);
  bohca(ctx, bx, by - bs * 0.32, bs, opened);
  if (ex.item && opened > 0) { const is = ps * 0.24 * opened, iy = by - bs * (0.5 + opened * 0.75); ctx.save(); ctx.globalAlpha = opened; const g = ctx.createRadialGradient(bx, iy, 1, bx, iy, is * 0.8); g.addColorStop(0, "rgba(255,240,190,.75)"); g.addColorStop(1, "rgba(255,240,190,0)"); ctx.fillStyle = g; ctx.fillRect(bx - is, iy - is, is * 2, is * 2); ctx.translate(bx - is / 2, iy - is / 2); drawEsya(ctx, is, is, ex.item); ctx.restore(); }   // bohçadan çıkan hediyenin kendisi
  // önde kalan el: bohçayı alttan tutar
  const hand = (x, y, d, sk) => { ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); drawHand(ctx, 0, 0, -0.15, ps * 0.088, "open", { skin: sk, side: 1 }); ctx.restore(); };
  if (take < 1) hand(bx - bs * 0.42, by + bs * 0.1, 1, "#d9a882"); if (give > 0.9) hand(bx + bs * 0.42, by + bs * 0.1, -1, him.skin || "#d9a882");
  if (opened > 0) { const n = ex.fav ? 14 : ex.taste < 0 ? 3 : 7, al = Math.max(0, 1 - t2 / 1.6); for (let i = 0; i < n; i++) { const a = i / n * TAU + i, r = bs * (0.4 + opened * 0.9 + t2 * 0.5), px = bx + Math.cos(a) * r, py = by - bs * 0.6 + Math.sin(a) * r * 0.6 - t2 * bs * 0.4; if (ex.fav && i % 2) { ctx.fillStyle = `rgba(217,105,90,${al})`; heart(ctx, px, py, bs * 0.2); } else E(ctx, ex.taste < 0 ? `rgba(120,110,100,${al})` : `rgba(244,215,150,${al})`, px, py, bs * 0.05, bs * 0.05); } }
  const fs = Math.max(13, Math.min(w, h) * 0.045), say = ex.taste == null ? (ex.fav ? "♥" : _t("Teşekkürler")) : ex.taste >= 2 ? "♥" : ex.taste === 1 ? _t("Ne güzel!") : ex.taste === 0 ? _t("Teşekkürler") : ex.taste === -1 ? _t("Hmm…") : "!";
  if (joy > 0) bubble(ctx, cx + gap + ps * 0.16, Math.max(fs * 2.2, fy - ps * 1.24), say, joy, fs * 1.1);
}

// ---------- tımar: atın yanında durur, kaşağıyı sağrısında, fırçayı boynunda gezdirirsin; sonra yem kovası
function grooming(ctx, w, h, m, t, look, ex = {}) {
  const fed = clamp01((t - 6.8) / 0.8), M = drawFlat(ctx, w, h, m, "ahir", { t, quiet: true, saddled: false, eat: fed * 0.5, fx: 0.42, horse: ex.horse ? { coat: ex.horse.coat, mane: ex.horse.mane, tack: {} } : null });
  ctx.save(); ctx.translate(M.ox, M.oy); ctx.scale(M.s, M.s);
  const mv = ease((t - 3.6) / 0.9), S = 400, px = lerp(400, 645, mv), py = 764, k = (Math.sin(t * 3.4) + 1) / 2, walking = mv > 0 && mv < 1;
  const a = [lerp(478, 560, k), lerp(408, 432, k)], b = [lerp(735, 772, k), lerp(372, 338, k)], bx = lerp(a[0], b[0], mv), by = lerp(a[1], b[1], mv);
  if (fed <= 0) for (let i = 0; i < 5; i++) E(ctx, `rgba(255,250,235,${0.2 * (1 - i / 5)})`, bx - i * 8 * Math.cos(t * 3.4), by, 26, 9);
  person(ctx, px, py, S, { ...ME, act: walking ? "walk" : "stand", t, dir: 1, robe: (look && look.robe) || "#2f6b55", trim: (look && look.trim) || "#E8C27A", armTo: fed > 0 ? [0.3, -0.5] : [(bx - px) / S, (by - py) / S], look: 0.8 });
  const ox = walking ? 0.08 : KOL.x, dx = bx - px - S * ox, dy = by - py - S * KOL.y, d = Math.hypot(dx, dy), mx = S * (KOL.ust + KOL.on) * 0.985, hx = d > mx ? px + S * ox + dx * mx / d : bx, hy = d > mx ? py + S * KOL.y + dy * mx / d : by;
  if (fed <= 0) {
    ctx.save(); ctx.translate(hx + 12, hy - 4); ctx.rotate(-0.35 + (k - 0.5) * 0.35); ctx.fillStyle = "#7a4a26"; ctx.fillRect(-24, -8, 48, 15); ctx.fillStyle = "#5a3218"; ctx.fillRect(-24, 3, 48, 4); ctx.fillStyle = mv < 0.5 ? "#aeb4ba" : "#e8d8a8"; for (let i = 0; i < 9; i++) ctx.fillRect(-22 + i * 5.2, -17, 2.4, 9); ctx.restore(); drawHand(ctx, hx, hy, -0.7, S * 0.088, "fist", { skin: "#d9a882", side: 1 });
    for (let i = 0; i < 10; i++) { const q = (t * 1.2 + rnd(i)) % 1; E(ctx, `rgba(225,200,155,${0.65 * (1 - q)})`, hx + 12 + (rnd(i + 2) - 0.5) * 54, hy + q * 90, 2 + q * 3, 2 + q * 3); }
  } else {
    const q = fed, kx = 862, ky = 712; ctx.globalAlpha = q; ctx.fillStyle = "#7a5230"; ctx.beginPath(); ctx.moveTo(kx - 48, ky - 72); ctx.lineTo(kx + 48, ky - 72); ctx.lineTo(kx + 38, ky); ctx.lineTo(kx - 38, ky); ctx.fill(); for (const y of [ky - 58, ky - 16]) R(ctx, "#4a4a4e", kx - 46, y, 92, 5); E(ctx, "#4a2c18", kx, ky - 72, 48, 11); E(ctx, ex.oats ? "#d9b860" : "#b8a050", kx, ky - 73, 42, 9); ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (t > 7.6) { const [x, y] = M.P(880, 230); bubble(ctx, x, y, ex.oats ? _t("♥ Kişner!") : _t("Hıhh…"), clamp01((t - 7.6) / 0.5), Math.max(13, Math.min(w, h) * 0.045)); }
}

// ---------- yatağa uzanma: gecelikle yatağın kenarında oturur, uzanır, yorganı elinle göğsüne çekersin
hooks.uyku = (ctx, w, h, m, e, robe, trim) => {
  // dik ekranda resmin yalnız ortası sığar: baş (x 330) ile yorganın kenarı görünsün diye bakış sola kayar
  const z = 1 + e * 0.012, sc = Math.max(w / 1200, h / 800) * z, dar = w / sc, cx = Math.max(dar / 2, Math.min(600, 250 + dar / 2)), fx = 1200 * sc - w > 1 ? Math.max(0, Math.min(1, (cx * sc - w / 2) / (1200 * sc - w))) : 0.5;
  const M = drawFlat(ctx, w, h, m, "yatak", { t: e, zoom: z, fx, robe, trim });
  ctx.save(); ctx.translate(M.ox, M.oy); ctx.scale(M.s, M.s);
  const sit = 1 - ease((e - 0.9) / 0.35), pull = ease((e - 1.5) / 0.9), SK = "#d9a882", GO = "#f4eee0", GL = "#c4b698", br = Math.sin(e * 1.7) * 2.4;
  const quilt = (x0) => {   // çintemani desenli yorgan: ayak ucundan x0'a kadar
    const x1 = 872, top = 520, f = (x) => top - 14 * Math.exp(-(((x - 700) / 70) ** 2)) - 20 * Math.exp(-(((x - 838) / 22) ** 2)) - (x < 520 ? 10 + br : 0);
    ctx.fillStyle = "#8a1f2a"; ctx.beginPath(); ctx.moveTo(x0, f(x0) + 6); for (let x = x0 + 12; x <= x1; x += 12) ctx.lineTo(x, f(x)); ctx.quadraticCurveTo(x1 + 14, top + 8, x1 + 10, 606); ctx.lineTo(x0 - 8, 606); ctx.quadraticCurveTo(x0 - 16, 566, x0, f(x0) + 6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#4a0a14"; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.clip(); for (let x = 316, i = 0; x < x1 + 20; x += 38, i++) for (let y = 528, j = 0; y < 610; y += 30, j++) { const u = x + (j % 2) * 19; for (const [a, b] of [[0, -6], [-6, 4], [6, 4]]) { E(ctx, "#e8c27a", u + a, y + b, 4.2, 4.2); E(ctx, "#8a1f2a", u + a + 1.2, y + b, 1.8, 1.8); } }
    ctx.strokeStyle = "rgba(40,4,10,.35)"; ctx.lineWidth = 3; for (const x of [560, 640, 770]) { ctx.beginPath(); ctx.moveTo(x, 516); ctx.quadraticCurveTo(x - 14, 560, x + 6, 606); ctx.stroke(); }
    R(ctx, "#f4eee0", x0 - 18, 490, 34, 120); R(ctx, "#e8c27a", x0 + 14, 490, 4, 120); ctx.restore();   // katlanmış ak çarşaf kenarı
  };
  if (sit > 0) {
    ctx.globalAlpha = sit; quilt(640); seated(ctx, 480, 566, 270, { robe: GO, inner: "#fffaf0", trim: "#c9b48a", ...ME, rank: null, hat: "takke", hatColor: "#f4efe4", t: e, pose: "lap", dir: 0, cushion: false }); ctx.globalAlpha = 1;
  }
  if (sit < 1) {
    ctx.globalAlpha = 1 - sit;
    // gövde: yastıktan yorganın altına; omuz ve göğüs gecelikli
    ctx.fillStyle = GO; ctx.strokeStyle = GL; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(372, 530); ctx.quadraticCurveTo(386, 498 - br, 432, 500 - br); ctx.quadraticCurveTo(560, 502 - br, 700, 516); ctx.lineTo(850, 520); ctx.lineTo(850, 566); ctx.lineTo(384, 566); ctx.quadraticCurveTo(366, 552, 372, 530); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#e0d4bc"; ctx.beginPath(); ctx.moveTo(388, 536); ctx.quadraticCurveTo(420, 540, 452, 536); ctx.moveTo(470, 512); ctx.quadraticCurveTo(476, 534, 470, 556); ctx.stroke();
    // baş: yastıkta yana dönük, yüz bize bakar; takke ve kısa sakal
    ctx.fillStyle = dk(SK, 0.9); ctx.beginPath(); ctx.moveTo(350, 514); ctx.lineTo(394, 516); ctx.lineTo(394, 552); ctx.lineTo(346, 548); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(330, 528); ctx.rotate(-Math.PI / 2 + 0.28); const hs = 460, hr = hs * 0.072; E(ctx, SK, 0, 0, hr, hr * 1.13); drawFace(ctx, { fx: 0, hc: 0, s: hs, hr, ry: hr * 1.13, ex: hs * 0.006, skin: SK, beard: ME.beard, beardLen: ME.beardLen, brow: ME.brow, t: 0, sd: 0, detail: true });
    ctx.fillStyle = "#f7f2e6"; ctx.strokeStyle = GL; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -hr * 0.42, hr * 1.06, hr * 0.86, 0, Math.PI, TAU); ctx.quadraticCurveTo(0, -hr * 0.22, -hr * 1.06, -hr * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    const x0 = lerp(690, 452, pull); quilt(x0);
    // kol: omuzdan yorganın kenarına; çekerken kavrar, sonra göğüste durur
    const sx = 418, sy = 522 - br, tx = lerp(560, x0 + 6, clamp01((e - 1.3) / 0.4)), ty = 512 - br, ey = Math.min(sy, ty) - (pull < 1 ? 14 : 6);
    kol(ctx, [sx, sy, (sx + tx) / 2 + 4, ey, tx, ty], [16, 14, 13], { fill: GO, line: GL, lw: 1.4, fuse: () => { ctx.beginPath(); ctx.rect(372, 494, 110, 74); }, hand: { skin: SK, len: 34, pose: pull > 0 && pull < 1 ? "fist" : "rest" } });
    ctx.globalAlpha = 1;
  }
  E(ctx, `rgba(255,214,130,${Math.max(0, 1 - e / 2)})`, 100, 556, 7, 12); lampGlow(ctx, 100, 556, 300, Math.max(0, 0.8 - e / 2));
  ctx.restore();
};

Object.assign(ACTION_ANIMS, { disari: outside, kosu: running, binis: ride, hediye: giving, timar: grooming });
