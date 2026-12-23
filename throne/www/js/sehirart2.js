// Kütahya Ulu Cami avlusu (1.16): kesme taş cami, kubbeli şadırvan, medrese hücreleri, ulu çınar, cemaat.
import { addFlat, H } from "./flat.js";
import { speaker } from "./face.js";
import { CAMI_TALK } from "./sehirart.js";
import { CAMLAR } from "./zengin.js";
const { R, E, person, seated, sky, hills, wrap, TAU, cypress, tree, house, mosque, castle, castleHill, rnd } = H;
const kemer = (c, x0, x1, top, bot) => { const m = (x0 + x1) / 2, sp = top + (x1 - x0) * 0.55; c.beginPath(); c.moveTo(x0, bot); c.lineTo(x0, sp); c.quadraticCurveTo(x0, top + (sp - top) * 0.25, m, top); c.quadraticCurveTo(x1, top + (sp - top) * 0.25, x1, sp); c.lineTo(x1, bot); c.closePath(); };
const kubbe = (c, x, y, r) => { const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, "#b9c1ca"); g.addColorStop(0.5, "#8b95a1"); g.addColorStop(1, "#5e6873"); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, Math.PI, TAU); c.fill(); c.strokeStyle = "rgba(50,60,72,.35)"; c.lineWidth = 1.2; for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x + r * k, y); c.quadraticCurveTo(x + r * k * 0.8, y - r * 0.5, x, y - r * 0.8); c.stroke(); } c.strokeStyle = "#d2a93e"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y - r * 0.8); c.lineTo(x, y - r * 0.8 - 14); c.stroke(); E(c, "#d2a93e", x, y - r * 0.8 - 16, 3.4, 3.4); };
const still = {};
function zemin(ctx) {
  const at = (x, y, f) => { ctx.save(); ctx.translate(x, y); f(); ctx.restore(); };
  hills(ctx, "#93a6a8", 0, 420, 1200, 40, 5); castleHill(ctx, 1010, 372, 170, 600, "#8ba374"); castle(ctx, 1010, 372, 170, 0);
  hills(ctx, "#8aa06a", 0, 500, 1200, 16, 2); for (let i = 0; i < 12; i++) if (i < 3 || i > 7) at(18 + i * 104, 556 + (i % 2) * 10, () => house(ctx, i * 0.7, 0, 84, 84));
  R(ctx, "#8aa06a", 0, 540, 1200, 66);
  // cami: ana kubbe, yan kubbeler, minare
  at(560, 606, () => mosque(ctx, 0, 0, 425, 0));
  // medrese: kubbeli hücreler, revak
  for (const [x0, n] of [[0, 3], [885, 4]]) { const w = 80; for (let i = 0; i < n; i++) kubbe(ctx, x0 + i * w + w / 2, 484, 32); R(ctx, "#e4d6b8", x0, 484, n * w, 122); R(ctx, "#b8a47c", x0, 480, n * w, 7); for (let j = 0; j < 7; j++) R(ctx, "rgba(120,98,62,.22)", x0, 500 + j * 16, n * w, 1.4); for (let i = 0; i < n; i++) { ctx.fillStyle = "#4a3a2a"; kemer(ctx, x0 + i * w + 10, x0 + i * w + 70, 502, 604); ctx.fill(); ctx.strokeStyle = "#a8453a"; ctx.lineWidth = 5; ctx.setLineDash([11, 11]); kemer(ctx, x0 + i * w + 10, x0 + i * w + 70, 502, 604); ctx.stroke(); ctx.setLineDash([]); R(ctx, "#6a4426", x0 + i * w + 27, 548, 26, 56); R(ctx, "#8a5e36", x0 + i * w + 30, 552, 20, 22); E(ctx, "#d2a93e", x0 + i * w + 47, 580, 2, 2); } }
  // döşeme: şaşırtmalı kesme taş, ortada kapıya giden yol
  R(ctx, "#d9cba8", 0, 604, 1200, 196); for (let r = 0; r < 6; r++) { const y = 606 + r * r * 4.2 + r * 12, y2 = 606 + (r + 1) * (r + 1) * 4.2 + (r + 1) * 12; for (let i = -1; i < 14; i++) { const k = 1 + r * 0.05, x = 600 + (i * 96 + (r % 2) * 48 - 600) * k; ctx.fillStyle = ["#e2d5b4", "#d3c49e", "#dccfac", "#cfbf98"][(i * 3 + r * 5 + 8) % 4]; ctx.fillRect(x, y, 96 * k - 3, y2 - y - 2.5); } }
  // ulu çınar ve etrafındaki sedir taşı
  tree(ctx, 150, 640, 118, 0); E(ctx, "rgba(0,0,0,.16)", 150, 668, 120, 16); R(ctx, "#cdbd98", 66, 636, 168, 24); R(ctx, "#e9dcc0", 60, 630, 180, 9);
  cypress(ctx, 850, 612, 190, 0); cypress(ctx, 270, 612, 170, 0);
}
addFlat("sehir_cami", c => {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, 1200, 600, t);
  if (!still.cv) { still.cv = document.createElement("canvas"); still.cv.width = 2400; still.cv.height = 1600; const g = still.cv.getContext("2d"); g.scale(2, 2); g.lineJoin = g.lineCap = "round";
    const q = CAMLAR.q; CAMLAR.q = []; zemin(g); still.cam = CAMLAR.q.map(k => [k[0] / 2, k[1] / 2, k[2] / 2, k[3] / 2, k[4]]).filter(([x, y]) => !((x < 245 || x > 880) && y > 440) && !(Math.abs(x - 560) < 105 && y > 440)); CAMLAR.q = q; }   // zemin bir kez çizilir; pencerelerin yeri saklanır ki gece yansın (medresenin ve şadırvanın ardında kalanlar atılır)
  ctx.drawImage(still.cv, 0, 0, 1200, 800);
  if (CAMLAR.q) { const T = ctx.getTransform(); for (const [x, y, w, h, k] of still.cam) CAMLAR.q.push([T.a * x + T.e, T.d * y + T.f, T.a * w, T.d * h, k]); }
  // müezzin: ezan vakitlerinde şerefede
  if ([[300, 330], [740, 770], [930, 960], [1110, 1140], [1200, 1230]].some(([a, b]) => m >= a && m < b)) person(ctx, 773, 226, 40, { act: "talk", t, dir: -1, robe: "#e8e0cc", hat: "sarik" });
  // şadırvan: mermer çokgen hazne, musluklar, sütunlar, kurşun kubbe
  const x = 560, y = 742; E(ctx, "rgba(0,0,0,.18)", x, y + 12, 176, 22); for (let i = 0; i < 4; i++) R(ctx, "#cfc4aa", x - 96 + i * 64 - 5, y - 150, 10, 120);
  E(ctx, "#c9bda0", x, y, 164, 26); R(ctx, "#efe8d6", x - 118, y - 58, 236, 54); E(ctx, "#efe8d6", x, y - 6, 118, 15); E(ctx, "#dfe9ea", x, y - 58, 118, 15); E(ctx, "#6fa3b4", x, y - 58, 104, 11);
  for (let i = 0; i < 7; i++) { const a = x - 99 + i * 33; ctx.strokeStyle = "#c2b48e"; ctx.lineWidth = 2; kemer(ctx, a - 12, a + 12, y - 48, y - 8); ctx.stroke(); E(ctx, "#c8952e", a, y - 26, 4, 4); ctx.strokeStyle = "rgba(190,225,238,.95)"; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(a, y - 23); ctx.lineTo(a + Math.sin(t * 9 + i) * 0.8, y + 4); ctx.stroke(); E(ctx, "rgba(230,244,248,.8)", a, y + 6, 5 + Math.sin(t * 7 + i), 2); }
  for (const k of [-1, 1]) { R(ctx, "#f2ecdc", x + k * 142 - 7, y - 168, 14, 172); R(ctx, "#cbbd9a", x + k * 142 - 10, y - 172, 20, 9); R(ctx, "#cbbd9a", x + k * 142 - 10, y - 4, 20, 9); }
  R(ctx, "#8a5a30", x - 176, y - 184, 352, 14); for (let i = 0; i < 22; i++) R(ctx, i % 2 ? "#c8952e" : "#2a6a6a", x - 174 + i * 16, y - 172, 12, 6); ctx.fillStyle = "#8b95a1"; ctx.beginPath(); ctx.moveTo(x - 184, y - 184); ctx.lineTo(x + 184, y - 184); ctx.lineTo(x + 96, y - 216); ctx.lineTo(x - 96, y - 216); ctx.fill(); kubbe(ctx, x, y - 214, 92);
  // güvercinler
  for (let i = 0; i < 12; i++) { const fly = Math.sin(t * 0.5 + i) > 0.92, gx = 260 + ((i * 113) % 860) + Math.sin(t * 0.7 + i) * 18, gy = 786 - (i % 4) * 9 - (fly ? 40 + Math.sin(t * 9 + i) * 6 : 0), d = i % 2 ? 1 : -1; E(ctx, i % 3 ? "#8a8e96" : "#ece8e0", gx, gy, 9, 5.5); E(ctx, i % 3 ? "#5f6670" : "#d8d2c6", gx + d * 7, gy - 5, 4, 4); E(ctx, "#c8702a", gx + d * 11, gy - 5, 1.6, 1); if (fly) { ctx.strokeStyle = "#6a6e76"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx - 11, gy - 6 - Math.sin(t * 14 + i) * 6); ctx.lineTo(gx, gy); ctx.lineTo(gx + 11, gy - 6 - Math.sin(t * 14 + i) * 6); ctx.stroke(); } }
  if (c.awake) {
    person(ctx, 398, 760, 134, { act: "bend", t, dir: 1, robe: "#3c5a6e", hat: "sarik", beard: "#4a3020" });
    person(ctx, wrap(980 - t * 22, 300, 1240), 676, 112, { act: "walk", t, dir: -1, robe: "#e8e0cc", hat: "sarik", beard: "#8a7a6a" });
    seated(ctx, 112, 634, 92, { robe: "#4a5a3a", t, hat: "sarik", beard: "#e4e0d8", seed: 9, cushion: false }); seated(ctx, 190, 634, 92, { robe: "#6a3a3a", t: t + 1, hat: "takke", seed: 11, cushion: false, talk: true });
    const sp = speaker(t, 1);
    person(ctx, 1010, 752, 146, { act: "talk", t, dir: -1, robe: "#2f4a3a", hat: "sarik", seed: 5, say: sp === 1 }); person(ctx, 930, 752, 146, { act: "talk", t: t + 1.1, dir: 1, robe: "#6a4a2a", hat: "takke", seed: 6, say: sp === 0 });
    c.talk.push([CAMI_TALK, [930, 586], [1010, 586], 1]);
  }
  if (c.day < 0.5) c.lamps.push([560, 560, 150], [773, 226, 60], [120, 560, 60], [1040, 560, 60]);
}, 0.75);
// ---------- Kervansarayın üst katı: yolcu odaları, ahşap korkuluk, asılı kilim ve çamaşır, bakan yolcular
export function hanUst(ctx, x0, x1, bot, i, t, gece) {
  const m = (x0 + x1) / 2; ctx.save(); kemer(ctx, x0 + 3, x1 - 3, 193, bot); ctx.clip();
  R(ctx, "#c9b48a", x0, 190, x1 - x0, 180); for (let j = 0; j < 9; j++) R(ctx, "rgba(110,86,50,.2)", x0, 210 + j * 18, x1 - x0, 1.5);
  const d = i % 2 ? x0 + 16 : x1 - 54; R(ctx, "#4a2e1a", d - 4, 256, 46, 110); R(ctx, "#7a4f2c", d, 260, 38, 106); for (const k of [12, 25]) R(ctx, "rgba(40,20,8,.35)", d + k, 260, 1.6, 106); E(ctx, "#d2a93e", d + 32, 314, 2.6, 2.6);
  const w = i % 2 ? x1 - 48 : x0 + 14; R(ctx, "#4a2e1a", w - 3, 262, 36, 42); R(ctx, gece ? "#ffcf6a" : "#3a3a40", w, 265, 30, 36); for (const k of [10, 20]) { R(ctx, "#4a2e1a", w + k, 265, 1.8, 36); R(ctx, "#4a2e1a", w, 265 + k + 2, 30, 1.8); }
  if (i % 3 === 1) person(ctx, m, 380, 122, { act: i % 2 ? "talk" : "stand", t: t + i, dir: i % 2 ? 1 : -1, look: -0.2, robe: ["#3a5a6e", "#7a3a2a", "#4a5a2a"][i % 3], hat: i % 2 ? "sarik" : "kavuk", seed: i * 3 + 2, beard: "#3a2414" });
  ctx.restore();
  R(ctx, "#6a4224", x0 - 2, 326, x1 - x0 + 4, 7); for (let j = 0; j < 10; j++) { R(ctx, "#8a5a32", x0 + 4 + j * (x1 - x0 - 12) / 9, 332, 5, 28); } R(ctx, "#6a4224", x0 - 2, 354, x1 - x0 + 4, 6);
  if (i % 4 === 0 || i === 5) { const a = ["#9a2430", "#23507a", "#2f6a4a"][i % 3], s = Math.sin(t + i) * 1.5; ctx.fillStyle = a; ctx.beginPath(); ctx.moveTo(m - 32, 322); ctx.lineTo(m + 32, 322); ctx.lineTo(m + 32 + s, 396); ctx.lineTo(m - 32 + s, 396); ctx.fill(); for (let j = 0; j < 3; j++) { ctx.fillStyle = j % 2 ? "#f0e2c0" : "#e3a83a"; ctx.beginPath(); ctx.moveTo(m, 330 + j * 21); ctx.lineTo(m + 24, 341 + j * 21); ctx.lineTo(m, 352 + j * 21); ctx.lineTo(m - 24, 341 + j * 21); ctx.fill(); E(ctx, a, m, 341 + j * 21, 7, 5); } for (let j = 0; j < 9; j++) R(ctx, "#f0e2c0", m - 31 + j * 7.4 + s, 396, 2.4, 8); }
  else if (i === 2 || i === 7) for (let j = 0; j < 3; j++) { const X = x0 + 18 + j * 30, s = Math.sin(t * 1.4 + j + i) * 2; ctx.fillStyle = ["#f0e8d6", "#b8c8d4", "#e8d0b0"][j]; ctx.beginPath(); ctx.moveTo(X, 324); ctx.lineTo(X + 24, 324); ctx.lineTo(X + 23 + s, 366); ctx.lineTo(X + 1 + s, 366); ctx.fill(); }
}
