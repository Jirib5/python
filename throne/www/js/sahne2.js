// Zenginleştirilmiş sade mekânlar (1.16): okmeydanı, talim, yatak odası, selamlık, ders, ahır, yazı masası, ulak avlusu,
// ve sofradaki yemekler. flat.js'teki eski hâllerinin yerine geçer; aynı 1200×800'lük sanal sahneyi kullanır.
import { _t } from "./i18n.js";
import { addFlat, H, flatHorse, flag, SEAS, scene, PARTS } from "./flat.js";
import { speaker } from "./face.js";
import { ME, YARD_TALK, SAHNE } from "./life.js";

const { R, E, poly, archPath, niche, tileBand, rug, seated, person, dk, flicker, smoke, sky, hills, TAU, rnd, wrap, ping, pdir, pamp, castle, castleHill, cypress, tree, house, mosque, birdsV, mixc, me, hooks } = H;
hooks.sini = (...a) => sini(...a);
const line = (c, col, w, ...p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); p.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.stroke(); };
const arch = (c, col, x0, x1, top, sp, bot, ln, lw = 3) => { c.fillStyle = col; c.beginPath(); archPath(c, x0, x1, top, sp, bot); c.closePath(); c.fill(); if (ln) { c.strokeStyle = ln; c.lineWidth = lw; c.stroke(); } };

// ---------- yemekler: kalaylı bakır sahanlar. Her biri uzaktan da ne olduğu anlaşılacak biçimde.
export function yemek(ctx, x, y, s, kind, t = 0) {
  const pl = (rim = "#d8d4cc", w = 1) => { E(ctx, "rgba(40,16,8,.28)", x, y + s * 0.1, s * 0.54 * w, s * 0.19); E(ctx, dk(rim, 0.72), x, y + s * 0.04, s * 0.5 * w, s * 0.18); E(ctx, rim, x, y, s * 0.5 * w, s * 0.17); E(ctx, dk(rim, 0.86), x, y, s * 0.41 * w, s * 0.13); };
  const steam = () => { for (let i = 0; i < 3; i++) { const k = (t * 0.32 + i / 3 + x * 0.01) % 1; E(ctx, `rgba(255,255,255,${0.26 * (1 - k)})`, x + Math.sin(t * 1.8 + i * 2) * s * 0.08, y - s * 0.2 - k * s * 0.7, s * (0.05 + k * 0.1), s * (0.06 + k * 0.1)); } };
  if (kind === "pilav") { pl(); E(ctx, "#efdfae", x, y - s * 0.05, s * 0.37, s * 0.14); E(ctx, "#fbf1cf", x - s * 0.04, y - s * 0.1, s * 0.27, s * 0.11); for (let i = 0; i < 26; i++) { const a = rnd(i) * TAU, r = rnd(i + 30); E(ctx, i % 4 ? "#fffaf0" : "#d9b35a", x + Math.cos(a) * s * 0.32 * r, y - s * 0.09 + Math.sin(a) * s * 0.1 * r, s * 0.026, s * 0.011); } for (let i = 0; i < 6; i++) E(ctx, "#d8a848", x - s * 0.2 + i * s * 0.08, y - s * 0.1 + (i % 3) * s * 0.03, s * 0.025, s * 0.021); steam(); }
  else if (kind === "kuzu") { pl("#c98a52", 1.12); for (const k of [-1, 0, 1]) { E(ctx, "#7a3a1e", x + k * s * 0.17, y - s * 0.06, s * 0.15, s * 0.11, 0); E(ctx, "#a8582c", x + k * s * 0.17 - s * 0.03, y - s * 0.1, s * 0.1, s * 0.055); line(ctx, "#f1e6cf", s * 0.045, [x + k * s * 0.2, y - s * 0.12], [x + k * s * 0.28, y - s * 0.26]); E(ctx, "#f1e6cf", x + k * s * 0.285, y - s * 0.27, s * 0.03, s * 0.025); } for (let i = 0; i < 7; i++) E(ctx, i % 2 ? "#5f8a3a" : "#c8862e", x - s * 0.3 + i * s * 0.1, y + s * 0.055, s * 0.04, s * 0.022); steam(); }
  else if (kind === "dolma") { pl(); for (let i = 0; i < 9; i++) { const r = i < 5 ? 0 : 1, px = x + (r ? (i - 6.5) * 0.15 : (i - 2) * 0.145) * s, py = y - s * (0.02 + r * 0.075); ctx.save(); ctx.translate(px, py); ctx.rotate(-0.25); E(ctx, "#3f5a26", 0, 0, s * 0.085, s * 0.042); E(ctx, "#64803a", -s * 0.01, -s * 0.012, s * 0.062, s * 0.022); ctx.restore(); } E(ctx, "#f3efe4", x + s * 0.27, y - s * 0.01, s * 0.08, s * 0.035); }
  else if (kind === "corba") { pl("#c98a52"); E(ctx, "#d9a03c", x, y - s * 0.02, s * 0.35, s * 0.11); E(ctx, "#eabb5a", x - s * 0.05, y - s * 0.035, s * 0.24, s * 0.065); for (let i = 0; i < 5; i++) E(ctx, "#a8322a", x - s * 0.13 + i * s * 0.065, y - s * 0.035 + Math.sin(i * 2) * s * 0.025, s * 0.024, s * 0.009); steam(); }
  else if (kind === "baklava") { pl("#c98a52"); for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - (r % 2); i++) { const px = x + (i - (3 - (r % 2)) / 2) * s * 0.17, py = y - s * 0.07 + r * s * 0.055; poly(ctx, "#b8782a", [[px - s * 0.085, py + s * 0.02], [px, py - s * 0.03], [px + s * 0.085, py + s * 0.02], [px, py + s * 0.07]]); poly(ctx, "#e2ab4c", [[px - s * 0.08, py + s * 0.01], [px, py - s * 0.04], [px + s * 0.08, py + s * 0.01], [px, py + s * 0.05]]); E(ctx, "#7a9a3a", px, py + s * 0.004, s * 0.022, s * 0.014); } }
  else if (kind === "hosaf") { pl("#f2efe6", 0.86); E(ctx, "#8a2a3a", x, y - s * 0.02, s * 0.3, s * 0.095); for (let i = 0; i < 6; i++) E(ctx, ["#d8862e", "#4a1a2a", "#c8503a"][i % 3], x - s * 0.18 + i * s * 0.07, y - s * 0.02 + (i % 2) * s * 0.03, s * 0.036, s * 0.026); ctx.strokeStyle = "#2a5a9a"; ctx.lineWidth = s * 0.016; ctx.beginPath(); ctx.ellipse(x, y, s * 0.42, s * 0.14, 0, 0, TAU); ctx.stroke(); }
  else if (kind === "ekmek") { for (const [dx, dy] of [[-0.16, 0.02], [0.16, 0.04], [0, -0.06]]) { E(ctx, "#8a5424", x + dx * s, y + dy * s, s * 0.25, s * 0.1); E(ctx, "#cf9040", x + dx * s, y + (dy - 0.025) * s, s * 0.23, s * 0.08); for (const k of [-1, 0, 1]) line(ctx, "#f0cf8c", s * 0.013, [x + (dx + k * 0.08) * s - s * 0.03, y + (dy - 0.06) * s], [x + (dx + k * 0.08) * s + s * 0.03, y + dy * s]); } }
  else if (kind === "yogurt") { pl("#c98a52", 0.8); E(ctx, "#fbf8f0", x, y - s * 0.03, s * 0.28, s * 0.09); line(ctx, "#e2dccb", s * 0.014, [x - s * 0.12, y - s * 0.03], [x, y - s * 0.05], [x + s * 0.12, y - s * 0.02]); for (let i = 0; i < 4; i++) E(ctx, "#5f8a3a", x - s * 0.08 + i * s * 0.05, y - s * 0.035, s * 0.014, s * 0.01); }
}
// Sini: kabartma işlemeli bakır tepsi, ortada kuzu; kaşıklar ve peşkir
export function sini(ctx, x, y, w, t) {
  const h = w * 0.235;
  R(ctx, "#6a4026", x - w * 0.17, y, w * 0.34, h * 0.95); for (let i = 0; i < 5; i++) arch(ctx, "#3a2010", x - w * 0.15 + i * w * 0.062, x - w * 0.105 + i * w * 0.062, y + h * 0.35, y + h * 0.5, y + h * 0.95);
  E(ctx, "rgba(30,8,6,.3)", x, y + h * 0.95, w * 0.42, h * 0.2);
  E(ctx, "#8a5a24", x, y + h * 0.1, w * 0.5, h * 0.5); E(ctx, "#d3a24a", x, y, w * 0.5, h * 0.49); E(ctx, "#e3bb68", x, y - h * 0.02, w * 0.46, h * 0.44);
  ctx.strokeStyle = "#a8782c"; ctx.lineWidth = 1.6; for (const k of [0.47, 0.43]) { ctx.beginPath(); ctx.ellipse(x, y - h * 0.01, w * k, h * k * 0.94, 0, 0, TAU); ctx.stroke(); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; E(ctx, "#a8782c", x + Math.cos(a) * w * 0.45, y - h * 0.01 + Math.sin(a) * h * 0.42, 2.4, 1.6); }
  const D = [["corba", -0.3, -0.13], ["pilav", 0, -0.24], ["dolma", 0.3, -0.13], ["ekmek", -0.33, 0.14], ["yogurt", 0.34, 0.13], ["baklava", -0.13, 0.27], ["hosaf", 0.14, 0.27]];
  for (const [k, a, b] of D) yemek(ctx, x + a * w, y + b * h, w * 0.165, k, t); yemek(ctx, x, y + h * 0.01, w * 0.25, "kuzu", t);
  for (const [a, b, r] of [[-0.22, 0.3, 0.5], [0.24, 0.31, -0.4], [-0.16, -0.36, 2.6], [0.17, -0.36, 0.4]]) { ctx.save(); ctx.translate(x + a * w, y + b * h); ctx.rotate(r); E(ctx, "#c98a3c", 0, 0, w * 0.018, w * 0.009); R(ctx, "#7a4a20", w * 0.012, -1.5, w * 0.055, 3); ctx.restore(); }
}

// ---------- hedefler: armut biçimli deri puta ve mermer nişan taşı (halkalı yuvarlak tahta yok)
export function puta(ctx, x, y, s) {
  line(ctx, "#5a3a20", s * 0.07, [x - s * 0.34, y], [x - s * 0.1, y - s * 1.35]); line(ctx, "#5a3a20", s * 0.07, [x + s * 0.34, y], [x + s * 0.1, y - s * 1.35]); line(ctx, "#5a3a20", s * 0.05, [x - s * 0.3, y - s * 0.4], [x + s * 0.3, y - s * 0.4]);
  const p = k => { ctx.beginPath(); ctx.moveTo(x, y - s * 0.8 - s * 0.56 * k); ctx.bezierCurveTo(x + s * 0.2 * k, y - s * 0.8 - s * 0.5 * k, x + s * 0.13 * k, y - s * 0.8 - s * 0.1 * k, x + s * 0.32 * k, y - s * 0.8 + s * 0.14 * k); ctx.bezierCurveTo(x + s * 0.42 * k, y - s * 0.8 + s * 0.42 * k, x + s * 0.2 * k, y - s * 0.8 + s * 0.52 * k, x, y - s * 0.8 + s * 0.52 * k); ctx.bezierCurveTo(x - s * 0.2 * k, y - s * 0.8 + s * 0.52 * k, x - s * 0.42 * k, y - s * 0.8 + s * 0.42 * k, x - s * 0.32 * k, y - s * 0.8 + s * 0.14 * k); ctx.bezierCurveTo(x - s * 0.13 * k, y - s * 0.8 - s * 0.1 * k, x - s * 0.2 * k, y - s * 0.8 - s * 0.5 * k, x, y - s * 0.8 - s * 0.56 * k); ctx.closePath(); };
  ctx.fillStyle = "#7a4a26"; p(1); ctx.fill(); ctx.strokeStyle = "#3a2010"; ctx.lineWidth = Math.max(1, s * 0.03); ctx.stroke();
  ctx.fillStyle = "#c8975a"; p(0.84); ctx.fill(); ctx.setLineDash([s * 0.06, s * 0.045]); ctx.strokeStyle = "#f1dcb2"; ctx.lineWidth = Math.max(0.8, s * 0.018); p(0.74); ctx.stroke(); ctx.setLineDash([]);
  E(ctx, "#8a1f2b", x, y - s * 0.62, s * 0.12, s * 0.15); E(ctx, "#e8c27a", x, y - s * 0.62, s * 0.045, s * 0.06);
  for (const [a, b] of [[0.1, -0.72], [-0.07, -0.5]]) { line(ctx, "#d8c49a", s * 0.022, [x + a * s, y + b * s], [x + (a + 0.3) * s, y + (b - 0.1) * s]); poly(ctx, "#f4efe4", [[x + (a + 0.3) * s, y + (b - 0.14) * s], [x + (a + 0.38) * s, y + (b - 0.16) * s], [x + (a + 0.37) * s, y + (b - 0.08) * s], [x + (a + 0.3) * s, y + (b - 0.06) * s]]); }
}
export function nisanTasi(ctx, x, y, s, i = 0) {
  E(ctx, "rgba(40,50,20,.22)", x + s * 0.1, y, s * 0.3, s * 0.05); R(ctx, "#d6ccb6", x - s * 0.17, y - s * 0.1, s * 0.34, s * 0.1); R(ctx, "#f0eadc", x - s * 0.09, y - s * 0.95, s * 0.18, s * 0.86); R(ctx, "#cfc5b0", x + s * 0.04, y - s * 0.95, s * 0.05, s * 0.86);
  if (i % 2) { E(ctx, "#f0eadc", x, y - s * 1.06, s * 0.12, s * 0.11); line(ctx, "#cfc5b0", s * 0.02, [x - s * 0.1, y - s * 1.06], [x + s * 0.1, y - s * 1.02]); } else poly(ctx, "#f0eadc", [[x - s * 0.11, y - s * 0.95], [x + s * 0.11, y - s * 0.95], [x, y - s * 1.2]]);
  for (let k = 0; k < 4; k++) R(ctx, "rgba(90,78,56,.55)", x - s * 0.055, y - s * (0.82 - k * 0.12), s * (0.08 + (k % 2) * 0.025), s * 0.025);
}
function otag(ctx, x, y, s, col, t) {   // çadır: dilimli, saçaklı
  const w = s * 0.62; for (let i = 0; i < 6; i++) poly(ctx, i % 2 ? col : "#eee2c6", [[x, y - s], [x - w + i * w / 3, y - s * 0.42], [x - w + (i + 1) * w / 3, y - s * 0.42]]);
  for (let i = 0; i < 6; i++) R(ctx, i % 2 ? dk(col, 0.88) : "#e0d3b4", x - w * 0.94 + i * w * 0.94 / 3, y - s * 0.42, w * 0.94 / 3 + 1, s * 0.42);
  arch(ctx, "#2a1a14", x - s * 0.1, x + s * 0.1, y - s * 0.34, y - s * 0.22, y); for (let i = 0; i < 12; i++) E(ctx, "#c9a24a", x - w + (i + 0.5) * w / 6, y - s * 0.4, w / 13, s * 0.035); flag(ctx, x, y - s * 1.05, s * 0.18, t);
}
const grassTufts = (ctx, y0, y1, n, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < n; i++) { const x = rnd(i) * 1200, y = y0 + rnd(i + 70) * (y1 - y0), k = 0.5 + (y - y0) / (y1 - y0); for (const d of [-1, 0, 1]) { ctx.moveTo(x, y); ctx.lineTo(x + d * 5 * k, y - 11 * k); } } ctx.stroke(); };

addFlat("okmeydani", c => {
  const { ctx, t, m } = c, G = PARTS.grassC;
  sky(ctx, m, 0, 0, 1200, 470, t); hills(ctx, G("#8fa2ae"), 0, 380, 1200, 44, 2.1); hills(ctx, G("#98ac86"), 0, 420, 1200, 40, 0.7);
  castleHill(ctx, 930, 396, 170, 474, "#8aa070"); castle(ctx, 930, 396, 170, t);
  for (let i = 0; i < 8; i++) if (i !== 5 && i !== 6) house(ctx, 280 + i * 66, 470 - (i % 2) * 7, 50, 38, ["#a8452f", "#9a3b2e", "#b0553a"][i % 3], c.day < 0.4);
  mosque(ctx, 640, 470, 104, t);
  R(ctx, G("#93a85c"), 0, 466, 1200, 334); for (let i = 0; i < 7; i++) R(ctx, i % 2 ? "rgba(255,255,255,.07)" : "rgba(40,70,20,.07)", 0, 480 + i * 46, 1200, 23 + i * 4);
  grassTufts(ctx, 490, 790, 110, G("#6d8a3e")); if (!SEAS.bare) for (let i = 0; i < 44; i++) E(ctx, ["#c8322a", "#f4efe4", "#e8c04a"][i % 3], rnd(i + 5) * 1200, 500 + rnd(i + 90) * 290, 3, 2.6);
  // atış yolu: çakıl serpilmiş, iki yanı ipli; ucunda putalar
  poly(ctx, PARTS.snowC("#dccb9e"), [[520, 500], [640, 500], [900, 800], [300, 800]]); for (const [a, b] of [[520, 300], [640, 900]]) { for (let i = 0; i < 6; i++) { const k = i / 5, x = a + (b - a) * k * k, y = 500 + 300 * k * k; line(ctx, "#6a4426", 2 + k * 4, [x, y], [x, y - 16 - 26 * k]); } }
  puta(ctx, 545, 536, 42); puta(ctx, 612, 536, 42);
  for (const [i, [x, y, s]] of [[1096, 548, 84], [1150, 566, 98], [1040, 536, 66], [90, 560, 78]].entries()) nisanTasi(ctx, x, y, s, i);
  // okçular tekkesi: kemerli taş yapı, önünde çardak
  R(ctx, "#e4d6b6", 130, 372, 196, 108, "#a08a62"); for (let i = 0; i < 4; i++) arch(ctx, "#4a3a2c", 144 + i * 46, 176 + i * 46, 404, 420, 480, "#a8554a", 3); poly(ctx, "#a4492e", [[112, 374], [344, 374], [316, 334], [140, 334]], "#6a2a1a"); for (let x = 128; x < 334; x += 13) line(ctx, "rgba(70,20,10,.35)", 1.4, [x, 372], [140 + (x - 112) * 0.76, 336]); flag(ctx, 228, 322, 38, t);
  cypress(ctx, 102, 486, 130, t); cypress(ctx, 356, 482, 116, t); tree(ctx, 1010, 500, 36, t); tree(ctx, 60, 498, 34, t); otag(ctx, 790, 512, 92, "#7a1f2b", t);
  // yay ve sadak sehpası
  R(ctx, "#5a3a20", 176, 560, 8, 92); R(ctx, "#5a3a20", 318, 560, 8, 92); R(ctx, "#6a4426", 168, 566, 166, 9);
  for (let i = 0; i < 4; i++) { const x = 198 + i * 32; ctx.strokeStyle = "#8a3a1e"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + 6, 576); ctx.quadraticCurveTo(x - 14, 590, x, 604); ctx.quadraticCurveTo(x - 14, 620, x + 6, 634); ctx.stroke(); line(ctx, "#f1ead8", 1.4, [x + 6, 576], [x + 6, 634]); }
  if (c.day > 0.3) birdsV(ctx, wrap(t * 40, -100, 1300), 90, 5, 9, t);
  if (c.awake && !c.o.quiet) {
    person(ctx, 400, 596, 116, { act: "stand", t, robe: "#5a2a2a", hat: "bork", armTo: [0.3, -0.74], backTo: [0.02, -0.76], beard: "#2a1a10" }); bowIn(ctx, 400 + 116 * 0.31, 596 - 116 * 0.74, 34, t);
    const sp = speaker(t, 1.7); person(ctx, 250, 700, 134, { act: "talk", t, dir: 1, robe: "#2f4a6e", hat: "sarik", seed: 3, beard: "#8a7a6a", say: sp === 0 }); person(ctx, 312, 700, 134, { act: "talk", t, dir: -1, robe: "#6a5a2a", hat: "bork", seed: 8, beard: "#3a2414", say: sp === 1 });
    person(ctx, wrap(1180 - t * 16, 640, 1180), 600, 104, { act: "carry", t, dir: -1, robe: "#6a7a4a", hat: "takke", item: "#8a3a2a" }); flatHorse(ctx, 1000, 690, 150, t, { coat: "#7a4a2a", mane: "#2a1a10", dir: -1, saddle: true });
  }
}, 0.6);
function bowIn(ctx, x, y, s) { ctx.strokeStyle = "#7a3a1e"; ctx.lineWidth = s * 0.1; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x - s * 0.3, y - s); ctx.quadraticCurveTo(x + s * 0.3, y - s * 0.5, x, y); ctx.quadraticCurveTo(x + s * 0.3, y + s * 0.5, x - s * 0.3, y + s); ctx.stroke(); line(ctx, "#f4ecd8", 1.2, [x - s * 0.3, y - s], [x - s * 0.95, y], [x - s * 0.3, y + s]); line(ctx, "#d8c49a", 2, [x - s * 0.95, y], [x + s * 0.5, y]); }

addFlat("talim", c => {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, 1200, 330, t); hills(ctx, PARTS.grassC("#8fa58a"), 0, 230, 1200, 30, 1);
  for (let i = 0; i < 9; i++) (i % 3 ? tree : cypress)(ctx, 50 + i * 142, 262, i % 3 ? 42 : 150, t);
  PARTS.wallCren(ctx, 0, 1200, 236, 372); ctx.strokeStyle = "rgba(120,96,60,.3)"; ctx.lineWidth = 1.4; ctx.beginPath(); for (let r = 0; r < 5; r++) for (let x = (r % 2) * 32; x < 1200; x += 64) { ctx.moveTo(x, 246 + r * 25); ctx.lineTo(x, 271 + r * 25); if (!x || x < 40) { ctx.moveTo(0, 246 + r * 25); ctx.lineTo(1200, 246 + r * 25); } } ctx.stroke();
  // kapı kulesi: mazgallı düz tepe, tuğla hatıllı; kemerin üstünde kitabe
  R(ctx, "#dccaa4", 505, 104, 190, 268, "#8a7450"); for (const y of [160, 226]) R(ctx, "#b06a4c", 505, y, 190, 6); for (let i = 0; i < 6; i++) R(ctx, "#dccaa4", 500 + i * 34, 82, 22, 24, "#8a7450"); for (const x of [548, 630]) arch(ctx, "#3a2a1a", x, x + 22, 122, 134, 156);
  R(ctx, "#1f4a3a", 548, 240, 104, 26, "#c9a24a"); for (let i = 0; i < 5; i++) line(ctx, "#e8c27a", 2.4, [560 + i * 19, 258], [566 + i * 19, 246], [572 + i * 19, 258]);
  arch(ctx, "#6a4426", 556, 644, 278, 306, 372, "#a8554a", 7); line(ctx, "#2a160a", 3, [600, 284], [600, 372]); for (let r = 0; r < 4; r++) for (const x of [572, 588, 612, 628]) E(ctx, "#c9a24a", x, 306 + r * 18, 2.6, 2.6); flag(ctx, 600, 80, 60, t);
  // duvar dibinde kemerli silah odaları
  for (const x0 of [40, 170, 300, 770, 900, 1030]) { arch(ctx, "#4a3a2c", x0, x0 + 104, 288, 316, 372, "#a89268", 4); const k = x0 / 130 | 0; if (k % 3 === 0) for (let i = 0; i < 3; i++) { E(ctx, ["#7a1f2b", "#2f5a4a", "#24406e"][i], x0 + 24 + i * 28, 346, 13, 13); E(ctx, "#e8c27a", x0 + 24 + i * 28, 346, 4, 4); } else if (k % 3 === 1) for (let i = 0; i < 5; i++) line(ctx, "#cfd6dc", 3, [x0 + 20 + i * 15, 366], [x0 + 24 + i * 15, 318]); else for (let i = 0; i < 3; i++) { R(ctx, "#8a5a34", x0 + 14 + i * 28, 346, 25, 26, "#4a2a14"); } }
  R(ctx, PARTS.snowC("#dcc59a"), 0, 372, 1200, 428); for (let i = 0; i < 26; i++) E(ctx, "rgba(150,120,70,.16)", rnd(i) * 1200, 400 + rnd(i + 30) * 380, 34 + rnd(i + 9) * 50, 7); for (let i = 0; i < 60; i++) E(ctx, "rgba(110,84,46,.4)", rnd(i + 11) * 1200, 390 + rnd(i + 77) * 400, 2.4, 1.6);
  // talim kuklası: saman dolgulu, hasır zırhlı; yanında matrak
  E(ctx, "rgba(0,0,0,.2)", 170, 632, 60, 9); { const u = (performance.now() - (SAHNE.kukla || -9999)) / 1000; ctx.save(); ctx.translate(170, 630); if (u < 2) ctx.rotate(Math.sin(u * 11) * 0.085 * (2 - u)); ctx.translate(-170, -630); }   // dokununca (yerdokun.js) bütünüyle sallanır
  R(ctx, "#6a4426", 162, 430, 16, 200); R(ctx, "#6a4426", 108, 482, 124, 12);
  ctx.fillStyle = "#c9a85a"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(136, 474, 68, 104, 16) : ctx.rect(136, 474, 68, 104); ctx.fill(); ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = 2; ctx.stroke(); for (let i = 0; i < 4; i++) line(ctx, "#8a4a2a", 4, [138, 492 + i * 22], [202, 492 + i * 22]); E(ctx, "#d8ba70", 170, 448, 22, 25); E(ctx, "#8a8f96", 170, 430, 24, 13); poly(ctx, "#8a8f96", [[148, 432], [192, 432], [170, 400]]); for (let i = 0; i < 7; i++) line(ctx, "#d9b860", 2, [110, 484 + i], [96 - i * 2, 474 + i * 5]); ctx.restore();
  // mızrak ve kalkan sehpası
  R(ctx, "#6a4426", 975, 420, 12, 132); R(ctx, "#6a4426", 1135, 420, 12, 132); R(ctx, "#6a4426", 965, 432, 192, 10); R(ctx, "#6a4426", 965, 524, 192, 8);
  for (let i = 0; i < 6; i++) { line(ctx, "#5a3a20", 4, [992 + i * 26, 552], [1000 + i * 26, 376]); poly(ctx, "#dfe4ea", [[1000 + i * 26, 352], [994 + i * 26, 378], [1006 + i * 26, 378]]); E(ctx, "#a8202a", 1000 + i * 26, 384, 4, 8); }
  for (const [x, a] of [[1016, "#b0222e"], [1106, "#2f5a4a"]]) { E(ctx, dk(a, 0.6), x, 500, 28, 28); E(ctx, a, x, 500, 24, 24); ctx.strokeStyle = "#e8c27a"; ctx.lineWidth = 2; for (const r of [8, 16]) { ctx.beginPath(); ctx.arc(x, 500, r, 0, TAU); ctx.stroke(); } E(ctx, "#e8c27a", x, 500, 6, 6); }
  puta(ctx, 330, 512, 72); puta(ctx, 420, 498, 58);
  R(ctx, "#8a5a34", 868, 442, 54, 46, "#4a2a14"); R(ctx, "#5a3a20", 866, 452, 58, 5); R(ctx, "#5a3a20", 866, 474, 58, 5); E(ctx, "#6a9ab4", 895, 442, 27, 7);   // su fıçısı
  if (c.day > 0.3) birdsV(ctx, wrap(t * 40, -100, 1300), 70, 3, 9, t);
  if (!c.awake || c.o.quiet) { if (c.day < 0.5) [[520, 250], [680, 250]].forEach(([x, y]) => { E(ctx, "#ffb04a", x, y, 8, 12); c.lamps.push([x, y, 110]); }); return; }
  const lunge = Math.sin(t * 2.4) * 18;
  person(ctx, 545 + lunge, 660, 170, { act: "talk", t: t * 1.8, dir: 1, robe: "#4a5a2e", hat: "bork", seed: 1, sword: true, beard: "#2a1a12" });
  person(ctx, 655 + lunge * 0.6, 660, 170, { act: "talk", t: t * 1.8 + 1.6, dir: -1, robe: "#3a4a6a", hat: "bork", seed: 2, sword: true, beard: "#5a3a22" });
  if (Math.abs(Math.sin(t * 2.4)) > 0.95 && !SAHNE.bos) for (let i = 0; i < 6; i++) E(ctx, "#ffe6a0", 600 + lunge + (rnd(i + Math.floor(t * 3)) - 0.5) * 50, 540 + (rnd(i + 5) - 0.5) * 30, 3, 3);
  const v = t * 0.05; person(ctx, ping(v, 120, 1080), 728, 170, { act: "walk", t, dir: pdir(v), amp: pamp(v), robe: "#6a5a3a", hat: "takke" });
  const sp = speaker(t, 1.7); person(ctx, 780, 590, 140, { act: "talk", t, dir: 1, robe: "#5a2a2a", hat: "bork", seed: 3, beard: "#3a2414", say: sp === 0 }); person(ctx, 838, 590, 140, { act: "talk", t, dir: -1, robe: "#2a4a3a", hat: "sarik", seed: 8, beard: "#6a5a4a", say: sp === 1 });
  c.talk.push([YARD_TALK, [780, 430], [838, 430], 1.7]);
}, 0.7);

// ---------- yatak odası = gündüzki odan: aynı pencere, aynı harita, aynı niş; gündüz yüklüğe kaldırılan yatak pencerenin önüne serilir
const odaScene = scene("oda");
addFlat("yatak", c => {
  const { ctx } = c;
  odaScene({ ...c, o: { ...c.o, empty: true, asleep: true, room: true } });
  // yatak: kalın iki döşek, işlemeli çarşaf eteği; saçaklı kilimin üstünde
  E(ctx, "rgba(20,4,4,.35)", 560, 690, 350, 16);
  R(ctx, "#7a1f2b", 226, 636, 668, 46, "#3a0a10"); for (let x = 236; x < 884; x += 46) { poly(ctx, "#c9a24a", [[x + 23, 640], [x + 40, 659], [x + 23, 678], [x + 6, 659]]); poly(ctx, "#2f4a6e", [[x + 23, 647], [x + 33, 659], [x + 23, 671], [x + 13, 659]]); }
  const mat = (y, h, col, ln) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(236, y, 650, h, 14) : ctx.rect(236, y, 650, h); ctx.fill(); ctx.strokeStyle = ln; ctx.lineWidth = 2; ctx.stroke(); };
  mat(598, 40, "#e4d6b4", "#b8a47a"); mat(560, 42, "#f6f0e2", "#c8b898"); for (let x = 250; x < 876; x += 26) { E(ctx, "#b8323a", x, 594, 3.4, 3.4); line(ctx, "#4a7a4a", 1.6, [x + 6, 594], [x + 20, 594]); }
  ctx.fillStyle = "#8a2a3a"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(236, 478, 66, 96, 18) : ctx.rect(236, 478, 66, 96); ctx.fill(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3; ctx.stroke(); E(ctx, "#c9a24a", 269, 526, 10, 16);
  E(ctx, "#f9f4e8", 330, 550, 64, 23); ctx.strokeStyle = "#c8b898"; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = "#8ab0c8"; ctx.beginPath(); ctx.ellipse(330, 550, 53, 15, 0, 0, TAU); ctx.stroke();
  // şamdan (mumu drawSleep söndürür), terlikler
  E(ctx, "#a8843a", 100, 700, 30, 8); poly(ctx, "#c9a24a", [[90, 698], [110, 698], [104, 640], [96, 640]], "#8a6a2a"); E(ctx, "#c9a24a", 100, 612, 16, 5); R(ctx, "#c9a24a", 96, 612, 8, 30); R(ctx, "#efe6d6", 95, 566, 10, 46);
  for (const x of [560, 612]) { E(ctx, "#8a1f2b", x, 744, 34, 12); E(ctx, "#b8323a", x - 4, 741, 28, 9); E(ctx, "#e3c06a", x - 12, 739, 10, 5); }
}, 0.9, true);

// ---------- selamlık kapısı: kalem işi duvar, hat levhası, kandiller, sedir ve pencere perdeleri
const babaScene = scene("baba");
addFlat("baba", c => {
  babaScene({ ...c, o: { ...c.o, bg: selamlikWall, front: selamlikFront } });
}, 0.7, true);
function selamlikWall(c) {
  const { ctx, t } = c;
  const g = ctx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, "#6a1c28"); g.addColorStop(1, "#4e141e"); ctx.fillStyle = g; ctx.fillRect(0, 0, 1200, 560);
  R(ctx, "#1f4a3a", 0, 0, 1200, 42); for (let i = 0; i < 30; i++) { const x = 20 + i * 40; E(ctx, "#c9a24a", x, 21, 13, 13); E(ctx, "#8a1f2b", x, 21, 8, 8); E(ctx, "#e8c27a", x, 21, 3, 3); } R(ctx, "#c9a24a", 0, 42, 1200, 6);
  // duvar göbekleri: şemse ve kıvrım dal
  for (const x of [330, 870]) { ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2.4; for (const r of [1, 0.8]) { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (1 + 0.1 * Math.cos(a * 8)); ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * 44 * q, 292 + Math.sin(a) * 82 * q); } ctx.stroke(); } E(ctx, "#8a2a34", x, 292, 24, 46); E(ctx, "#c9a24a", x, 292, 9, 16); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, 292 + k * 90); ctx.quadraticCurveTo(x + 16, 292 + k * 108, x, 292 + k * 126); ctx.quadraticCurveTo(x - 16, 292 + k * 108, x, 292 + k * 90); ctx.stroke(); } }
  tileBand(ctx, 500, 60);
}
export function selamlikFront(c) {   // kapının üstünde levha, pencerelerde perde, tavanda iki kandil
  const { ctx, t } = c;
  R(ctx, "#c9a24a", 470, 56, 260, 78); R(ctx, "#16382c", 478, 64, 244, 62); ctx.strokeStyle = "#e8c27a"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(700, 100); ctx.quadraticCurveTo(672, 72, 648, 102); ctx.quadraticCurveTo(620, 122, 598, 92); ctx.moveTo(582, 110); ctx.lineTo(582, 74); ctx.moveTo(566, 110); ctx.lineTo(566, 78); ctx.moveTo(548, 108); ctx.quadraticCurveTo(524, 88, 548, 78); ctx.moveTo(530, 112); ctx.quadraticCurveTo(505, 116, 498, 92); ctx.stroke(); for (const [x, y] of [[660, 80], [610, 116], [520, 76]]) E(ctx, "#e8c27a", x, y, 3.4, 3.4);
  for (const x0 of [70, 930]) { R(ctx, "#c9a24a", x0 - 20, 168, 240, 7); for (const k of [0, 1]) { const x = k ? x0 + 212 : x0 - 12, d = k ? -1 : 1; ctx.fillStyle = "#2f5a4a"; ctx.beginPath(); ctx.moveTo(x - d * 6, 174); ctx.lineTo(x + d * 62, 174); ctx.quadraticCurveTo(x + d * 30, 290, x + d * 8, 330); ctx.lineTo(x + d * 14, 440); ctx.lineTo(x - d * 8, 440); ctx.closePath(); ctx.fill(); line(ctx, "#1e4034", 2, [x + d * 14, 178], [x + d * 4, 330], [x + d * 4, 436]); line(ctx, "#1e4034", 2, [x + d * 34, 178], [x + d * 8, 322]); E(ctx, "#c9a24a", x + d * 2, 332, 10, 6); line(ctx, "#c9a24a", 3, [x + d * 2, 336], [x + d * 2, 356]); } }
  for (const x of [330, 870]) { line(ctx, "#c9a24a", 2, [x, 48], [x, 118]); ctx.fillStyle = "rgba(210,232,236,.8)"; ctx.beginPath(); ctx.moveTo(x - 12, 118); ctx.lineTo(x + 12, 118); ctx.lineTo(x + 8, 130); ctx.quadraticCurveTo(x + 26, 150, x + 6, 170); ctx.lineTo(x - 6, 170); ctx.quadraticCurveTo(x - 26, 150, x - 8, 130); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#1f5fa8"; ctx.lineWidth = 2; ctx.stroke(); E(ctx, `rgba(255,214,130,${flicker(t, x)})`, x, 150, 6, 10); c.lamps.push([x, 150, c.day < 0.5 ? 240 : 110]); }
}

// ---------- ders odası: rasat aletleri, kürre, öteki iç oğlanları; hoca karşında
const dersScene = scene("ders");
addFlat("ders", c => {
  const { ctx, t } = c, o = c.o;
  dersScene({ ...c, o: { ...o, more: () => {
    // sağda alçak dolap: kürre, usturlap, kum saati, kalemdan
    R(ctx, "#5a3420", 866, 412, 214, 94, "#2a1408"); for (const x of [876, 950, 1024]) { R(ctx, "#6a4026", x, 424, 48, 72, "#3a2010"); poly(ctx, "#c9a24a", [[x + 24, 440], [x + 38, 460], [x + 24, 480], [x + 10, 460]]); }
    line(ctx, "#6a4026", 6, [908, 412], [908, 392]); E(ctx, "#3f7a9a", 908, 366, 28, 28); ctx.fillStyle = "#c8a45a"; for (const [a, b, p, q] of [[-8, -8, 12, 8], [9, 6, 9, 7], [-10, 10, 6, 5]]) E(ctx, "#c8a45a", 908 + a, 366 + b, p, q); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(908, 366, 33, 33, 0, 0, TAU); ctx.moveTo(938, 352); ctx.lineTo(878, 380); ctx.stroke();
    E(ctx, "#c9a24a", 984, 382, 26, 26); E(ctx, "#8a6a2a", 984, 382, 20, 20); ctx.strokeStyle = "#f0d88a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(984, 382, 14, 0, TAU); ctx.arc(988, 378, 8, 0, TAU); ctx.moveTo(966, 392); ctx.lineTo(1002, 370); ctx.stroke(); ctx.beginPath(); ctx.arc(984, 351, 6, 0, TAU); ctx.stroke();
    R(ctx, "#6a4026", 1034, 406, 34, 6); R(ctx, "#6a4026", 1034, 356, 34, 6); poly(ctx, "rgba(220,236,240,.85)", [[1038, 362], [1064, 362], [1052, 384], [1064, 406], [1038, 406], [1050, 384]]); poly(ctx, "#d9a85a", [[1041, 406], [1061, 406], [1051, 394]]); line(ctx, "#d9a85a", 1.6, [1051, 384], [1051, 394]);
    // duvarda kıbleyi gösteren şema ve küçük harita; alçak sedir ve minderler
    R(ctx, "#c9a24a", 762, 150, 92, 112); R(ctx, "#efe2c0", 768, 156, 80, 100); ctx.strokeStyle = "#1f5fa8"; ctx.lineWidth = 2; for (const r of [32, 22]) { ctx.beginPath(); ctx.arc(808, 206, r, 0, TAU); ctx.stroke(); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line(ctx, i % 3 ? "#8a7a5a" : "#c8322a", 1.6, [808 + Math.cos(a) * 22, 206 + Math.sin(a) * 22], [808 + Math.cos(a) * 32, 206 + Math.sin(a) * 32]); }
    PARTS.sedirSeat(ctx, t, 360, 840, 500 + 66);
    // arka sırada iki iç oğlanı, önlerinde küçük rahleler (kimvar.js: hocayla gelir giderler, cuma günü yoklar)
    if ((c.kv ? o.hoca && c.kv.talebe !== false : c.awake) && !o.quiet) for (const [x, rb, d] of [[150, "#4a5a7a", 1], [1050, "#7a5a3a", -1]]) { seated(ctx, x, 690, 150, { robe: rb, trim: "#c9a24a", hat: "sarik", t: t + x, pose: "read", dir: d, seed: x, cushion: "#a8452f" }); PARTS.rahle(ctx, x + d * 84, 694, 84); }
  } } });
}, 0.9, true);

// ---------- ahır: bölmelerde öteki atlar, eyerler, yem çuvalları, fener; seyis çalışır
const ahirScene = scene("ahir");
addFlat("ahir", c => {
  const { ctx, t } = c, o = c.o;
  ahirScene({ ...c, o: { ...o, more: () => {
    // taş duvar etekliği, kemerli iki bölme ve içindeki atlar
    R(ctx, "#b8a47e", 0, 430, 1200, 130); ctx.strokeStyle = "rgba(80,60,34,.45)"; ctx.lineWidth = 2; ctx.beginPath(); for (let r = 0; r < 4; r++) { ctx.moveTo(0, 430 + r * 33); ctx.lineTo(1200, 430 + r * 33); for (let x = (r % 2) * 40; x < 1200; x += 80) { ctx.moveTo(x, 430 + r * 33); ctx.lineTo(x, 463 + r * 33); } } ctx.stroke();
    for (const [x0, ct, mn] of [[14, "#5a3420", "#1e120a"], [262, "#a8733e", "#4a2a12"], [640, "#2e2620", "#120c08"]]) { arch(ctx, "#2e1e12", x0, x0 + 200, 130, 210, 560, "#5a3a20", 12); ctx.save(); ctx.beginPath(); archPath(ctx, x0, x0 + 200, 130, 210, 560); ctx.clip(); R(ctx, "#8a6a34", x0, 500, 200, 60); flatHorse(ctx, x0 + 44, 556, 250, t + x0, { coat: ct, mane: mn }); ctx.restore(); for (const y of [424, 476, 526]) R(ctx, "#6a4426", x0, y, 200, 14, "#3a2010"); }
    // üst rafta eyerler, koşum takımları
    for (let i = 0; i < 3; i++) { const x = 500 + i * 46; line(ctx, "#3a2010", 5, [x, 150], [x, 170]); ctx.strokeStyle = ["#7a2a1e", "#3a2414", "#8a5a2a"][i]; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, 214, 15, 44, 0, 0, TAU); ctx.stroke(); E(ctx, "#c9a24a", x, 258, 5, 5); }
    line(ctx, "#3a2010", 3, [860, 96], [860, 150]); R(ctx, "#6a4a1a", 846, 150, 28, 40, "#2a1a0a"); E(ctx, `rgba(255,206,110,${0.7 + 0.3 * flicker(t)})`, 860, 171, 9, 13); c.lamps.push([860, 171, c.day < 0.5 ? 260 : 90]);
    // yem çuvalları, su kovası, yaba, kaşağı rafı
    for (const [x, col] of [[1096, "#d9b45a"], [1150, "#c8c08a"]]) { ctx.fillStyle = "#b89a68"; ctx.beginPath(); ctx.moveTo(x - 26, 612); ctx.quadraticCurveTo(x - 36, 560, x - 20, 540); ctx.lineTo(x + 20, 540); ctx.quadraticCurveTo(x + 36, 560, x + 26, 612); ctx.fill(); ctx.strokeStyle = "#7a6040"; ctx.lineWidth = 2; ctx.stroke(); E(ctx, "#a88a5a", x, 540, 23, 8); E(ctx, col, x, 537, 19, 7); }
    line(ctx, "#7a5230", 7, [928, 600], [946, 380]); for (const k of [-10, 0, 10]) line(ctx, "#9aa0a8", 3, [946 + k, 380], [948 + k, 346]); line(ctx, "#9aa0a8", 3, [936, 380], [956, 380]);
  } } });
}, 0.75, true);

// ---------- yazı masası: işlemeli örtü, hokka takımı, mühür, kum kabı, mum
const masaScene = scene("masa");
addFlat("masa", c => {
  const { ctx, t } = c;
  masaScene(c);
  rug(ctx, 0, 0, 250, 800, "#7a2430"); rug(ctx, 936, 0, 264, 800, "#7a2430");
  // tezhipli kâğıt kenarı
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3; ctx.strokeRect(280, 112, 616, 592); ctx.lineWidth = 1; ctx.strokeRect(288, 120, 600, 576);
  for (const [x, y] of [[280, 112], [896, 112], [280, 704], [896, 704]]) { E(ctx, "#1f5fa8", x, y, 17, 17); E(ctx, "#c9a24a", x, y, 11, 11); E(ctx, "#a8322a", x, y, 5, 5); }
  // divit: pirinç kalemlik ve hokka
  ctx.save(); ctx.translate(1064, 210); ctx.rotate(-0.12); R(ctx, "#a8843a", -86, -16, 150, 32, "#6a4e1a"); R(ctx, "#d9b45a", -82, -12, 142, 8); for (let i = 0; i < 8; i++) E(ctx, "#6a4e1a", -72 + i * 18, 4, 4, 4); E(ctx, "#a8843a", 74, 0, 30, 30); E(ctx, "#d9b45a", 74, 0, 24, 24); E(ctx, "#140c08", 74, 0, 16, 16); E(ctx, "rgba(255,255,255,.3)", 68, -6, 5, 3); ctx.restore();
  for (const [x, y, a] of [[1000, 330, 0.16], [1010, 366, 0.26], [1004, 402, 0.1]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); R(ctx, "#a8763a", 0, -4, 140, 8, "#6a4420"); poly(ctx, "#e8d2a0", [[0, -4], [-24, 0], [0, 4]]); E(ctx, "#140c08", -20, 0, 5, 2); ctx.restore(); }
  R(ctx, "#1f4a3a", 986, 470, 150, 200, "#0e2a20"); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3; ctx.strokeRect(998, 482, 126, 176); ctx.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * TAU, q = 1 + 0.12 * Math.cos(a * 8); ctx[i ? "lineTo" : "moveTo"](1061 + Math.cos(a) * 28 * q, 570 + Math.sin(a) * 46 * q); } ctx.stroke(); E(ctx, "#c9a24a", 1061, 570, 10, 16);
  // mühür, kırmızı mum ve kum kabı
  E(ctx, "#8a6a2a", 130, 250, 26, 26); E(ctx, "#d9b45a", 130, 246, 20, 20); E(ctx, "#1f4a3a", 130, 246, 11, 11); R(ctx, "#b8323a", 78, 330, 100, 16, "#6a1018"); R(ctx, "#b8323a", 88, 352, 84, 14, "#6a1018"); E(ctx, "#6a4026", 130, 440, 40, 40); E(ctx, "#8a5a34", 130, 436, 34, 34); for (let i = 0; i < 9; i++) E(ctx, "#2a1408", 130 + Math.cos(i / 9 * TAU) * 20, 436 + Math.sin(i / 9 * TAU) * 20, 3, 3);
  E(ctx, "#a8843a", 130, 620, 66, 66); E(ctx, "#d9b45a", 130, 616, 58, 58); E(ctx, "#a8843a", 130, 616, 34, 34); E(ctx, "#f4ead2", 130, 616, 22, 22); E(ctx, `rgba(255,214,130,${flicker(t)})`, 130, 614, 9, 13);
}, 0.5, true);

// ---------- ulak avlusu: saray kanadı, revak, ağaçlar, meşaleler, nöbetçiler
const ulakScene = scene("ulak");
addFlat("ulak", c => ulakScene({ ...c, o: { ...c.o, bg: avluBack } }), 0.5);
export function avluBack(c) {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, 1200, 400, t); hills(ctx, PARTS.grassC("#8aa070"), 0, 270, 1200, 30, 2); cypress(ctx, 60, 330, 220, t); cypress(ctx, 1150, 330, 240, t); tree(ctx, 1080, 330, 60, t); mosque(ctx, 920, 300, 170, t);
  PARTS.wallCren(ctx, 0, 1200, 290, 462); ctx.strokeStyle = "rgba(120,96,60,.3)"; ctx.lineWidth = 1.4; ctx.beginPath(); for (let r = 0; r < 6; r++) { ctx.moveTo(0, 298 + r * 27); ctx.lineTo(1200, 298 + r * 27); for (let x = (r % 2) * 36; x < 1200; x += 72) { ctx.moveTo(x, 298 + r * 27); ctx.lineTo(x, 325 + r * 27); } } ctx.stroke();
  // revaklı saray kanadı
  R(ctx, "#eee0c2", 380, 176, 460, 284, "#a89268"); poly(ctx, "#a4492e", [[352, 180], [868, 180], [820, 118], [400, 118]], "#6a2a1a"); for (let i = 1; i < 30; i++) line(ctx, "rgba(70,20,10,.3)", 1.4, [352 + i * 17.2, 180], [400 + i * 14, 120]);
  tileBand(ctx, 190, 26, 380, 840); for (let i = 0; i < 6; i++) { arch(ctx, c.day < 0.45 ? "#ffcf6a" : "#4a5a64", 402 + i * 74, 442 + i * 74, 226, 244, 296, "#6a4426", 4); line(ctx, "#6a4426", 2, [422 + i * 74, 230], [422 + i * 74, 296]); }
  for (let i = 0; i < 5; i++) { arch(ctx, "#5a4632", 392 + i * 90, 472 + i * 90, 318, 352, 460, "#a8554a", 5); R(ctx, "#f4ecd8", 472 + i * 90, 352, 10, 108, "#b8a47a"); }
  arch(ctx, "#4a2c18", 120, 300, 296, 356, 462, "#a8554a", 9); line(ctx, "#2a160a", 4, [210, 302], [210, 462]); for (let r = 0; r < 5; r++) for (const x of [146, 176, 244, 274]) E(ctx, "#c9a24a", x, 350 + r * 24, 4, 4);
  R(ctx, PARTS.snowC("#d8c49a"), 0, 460, 1200, 340); ctx.strokeStyle = "rgba(120,96,56,.3)"; ctx.lineWidth = 2; ctx.beginPath(); for (let r = 0; r < 8; r++) { const y = 460 + r * r * 5.6; ctx.moveTo(0, y); ctx.lineTo(1200, y); } for (let i = -8; i <= 20; i++) { ctx.moveTo(600 + (i - 6) * 70, 460); ctx.lineTo(600 + (i - 6) * 190, 800); } ctx.stroke();
  for (const x of [96, 324, 862]) { line(ctx, "#3a2412", 7, [x, 470], [x, 372]); E(ctx, "#5a3a1a", x, 370, 11, 7); if (c.day < 0.55) { for (let i = 0; i < 3; i++) { const f = Math.sin(t * 11 + i * 2 + x) * 5; E(ctx, ["#d8501e", "#ff9a34", "#ffe08a"][i], x + f * 0.3, 356 - i * 3, 11 - i * 3, 20 - i * 5 + f * 0.6); } c.lamps.push([x, 356, 190]); } }
  if (!c.o.quiet) for (const x of [146, 276]) person(ctx, x, 498, 128, { act: "stand", t, dir: x < 200 ? 1 : -1, robe: "#2c4f7c", hat: "bork", sash: "#c9a24a", beard: "#2a1a12", seed: x, armTo: [0.19, -0.53], elbowTo: [0.145, -0.63], teber: true });
}

// ---------- Kütahya mahallesi: sokaklar arasında irili ufaklı evler, avlu duvarları, ağaçlar, küçük mescitler (sıra sıra dizilmiş ev yok)
hooks.mahalle = (ctx, c, x0, x1, y0, y1, s0, s1, skip) => {
  const lit = c.day < 0.4, L = [], rows = 6;
  for (let r = 0; r < rows; r++) { const k = r / (rows - 1), y = y0 + (y1 - y0) * k, w = s0 + (s1 - s0) * k; let x = x0 - w * rnd(r + 3) * 1.4, i = 0; while (x < x1) { const q = rnd(r * 41 + i * 7), ww = w * (0.78 + rnd(r * 17 + i) * 0.5), yy = y + (rnd(r * 29 + i * 3) - 0.5) * (y1 - y0) / rows * 0.9; if (!(skip && skip(x, yy, ww))) L.push([yy, x, ww, q, r * 31 + i]); x += ww * (1.12 + (q > 0.72 ? 0.9 : rnd(i + r) * 0.25)); i++; } }
  L.sort((a, b) => a[0] - b[0]).forEach(([y, x, w, q, id]) => {
    if (q > 0.86) { tree(ctx, x + w * 0.5, y, w * 0.42, c.t); cypress(ctx, x + w * 1.05, y + 2, w * 1.25, c.t + x); return; }
    if (q > 0.72) { R(ctx, "#cbbd9c", x + w * 1.05, y - w * 0.22, w * 0.72, w * 0.22, "rgba(90,70,44,.5)"); R(ctx, "#a4492e", x + w * 1.03, y - w * 0.26, w * 0.76, w * 0.05); tree(ctx, x + w * 1.4, y - w * 0.18, w * 0.3, c.t); }
    house(ctx, x, y, w, w * (0.68 + rnd(id) * 0.24), ["#a8452f", "#9a3b2e", "#b0553a", "#92402c"][id % 4], lit && id % 3 === 0);
  });
};
