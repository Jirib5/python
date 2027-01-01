// sehzademutfak.js (2.71): mutfakta çalışanlar. Duran resim, ateş ve buhar icmekan.js'te; burada o günün karşılama sözü ne diyorsa o yapılır (yersoz.js):
// 0 çorba karıştırılır · 1 soğan doğranır, usta gözünü siler · 2 bez altında sıcak ekmek gösterilir · 3 zerdeden bir kaşık uzatılır · 4 telaş: herkes koşar, usta alnını siler
import { addFlat } from "./flat.js";
import { SAHNE, person } from "./life.js";
import * as M from "./mimari.js";
import { AGIZ, mev, mutfakDur, mutfakCanli, mutfakOn } from "./icmekan.js";
import { gez } from "./sehzadebahce.js";
import { sira } from "./yersoz.js";

const { cizgi, oval } = M;
const USTA = { act: "stand", robe: "#efe8dc", inner: "#d8ccb4", trim: "#a8452f", sash: "#a8452f", hat: "kavuk", hatColor: "#efe8dc", beard: "#3a2a1a", kilik: "onluk" };
const ASCI = { robe: "#e4dccc", inner: "#c8bca4", hat: "takke", hatColor: "#efe8dc", sash: "#7a3a2a", kilik: "onluk", beard: "#6a4a2a", seed: 3 };
const CIRAK = { robe: "#8a6a4a", inner: "#efe3c8", hat: "takke", hatColor: "#efe8dc", sash: "#5a3a20", kilik: "onluk", beard: null, biyik: null, sade: true, seed: 2 };
const golge = (c, x, y, a) => oval(c, "rgba(18,7,4,.3)", x, y, a, a * 0.15);
const sap = (c, a, b, k = 1) => { for (const [r, w] of [["#3e2412", 7], ["#a87a48", 4]]) cizgi(c, r, w * k, a, b); };

function usta(c, t, g) {
  if (g === 1) { golge(c, 486, 668, 46); person(c, 486, 668, 268, { ...USTA, t, dir: 1, seed: 5, sil: "goz", expr: "uzgun", backTo: [-0.03, -0.5], look: 0 }); return; }   // "Ağlamıyorum şehzadem, soğan!"
  if (g === 4) { golge(c, 478, 660, 45); person(c, 478, 660, 263, { ...USTA, t, dir: 1, seed: 5, sil: "ter", backTo: [-0.03, -0.5], look: 0 }); return; }
  if (g === 2) { golge(c, 430, 690, 50); person(c, 430, 690, 284, { ...USTA, t, dir: -1, seed: 5, armTo: [0.3, -0.585 + Math.sin(t * 1.3) * 0.006], backTo: [-0.03, -0.5], expr: "gururlu", look: 0.1 }); return; }
  if (g === 3) { const s = 274, x = 474, y = 674, a = Math.sin(t * 1.1) * 0.006, h = [x + 0.228 * s, y - (0.6 + a) * s]; golge(c, x, y, 48); person(c, x, y, s, { ...USTA, t, dir: 1, seed: 5, armTo: [0.2, -0.595 - a], backTo: [-0.03, -0.5], expr: "mutlu", look: 0 });
    sap(c, [h[0] - 22, h[1] + 7], [h[0] + 46, h[1] - 12]); oval(c, "#3e2412", h[0] + 60, h[1] - 14, 18, 9); oval(c, "#a87a48", h[0] + 60, h[1] - 15.4, 16.4, 7.6); oval(c, "#f2b51c", h[0] + 60, h[1] - 16.4, 13, 5); oval(c, "#ffe08a", h[0] + 56, h[1] - 18, 5, 1.8); const u = (t * 0.5) % 1; if (u < 0.6) oval(c, `rgba(242,181,28,${1 - u})`, h[0] + 66, h[1] - 6 + u * u * 120, 2.6, 4); M.buhar(c, h[0] + 60, h[1] - 20, 34, t, "ak", 0.5, 4); return; }
  // ortadaki kazanı uzun kepçeyle karıştırır: ocağın bir adım önünde
  const a = t * 1.6, kx = 602 + Math.cos(a) * 26, ky = 419 + Math.sin(a) * 5, gx = 576 + Math.cos(a) * 9, gy = 400 + Math.sin(a) * 3, s = 256, u = (gx - kx) / (ky - gy); golge(c, 500, 644, 44);
  person(c, 500, 644, s, { ...USTA, t, dir: 1, armTo: [(gx - 500) / s, (gy - 644) / s] }); sap(c, [gx + u * 28, gy - 28], [kx, ky]);
}
function cirak(c, t, g) {
  golge(c, 190, 760, 46);
  if (g === 1) {   // bıçak iner kalkar, öteki eli soğanı tutar
    const h = Math.abs(Math.sin(t * 6.4)), kx = 262, ky = 590 - h * 9; person(c, 190, 760, 250, { ...CIRAK, act: "bend", t: t * 0.2, dir: 1, armTo: [0.27, -0.645 - h * 0.036], backTo: [0.2, -0.63] });
    oval(c, "#a8623a", 246, 593, 9.6, 8); oval(c, "#fbf4e6", 249, 592, 7, 7); c.save(); c.translate(kx + 4, ky + 6); c.rotate(0.05 - h * 0.16); M.cokgen(c, "#d5dbe0", [[6, -6], [54, -4], [64, 6], [8, 7]], "#6c747c", 1.2); cizgi(c, "#f6fafc", 1.4, [8, 5.4], [62, 5]); M.cokgen(c, "#4a2c18", [[-20, -6], [7, -6], [7, 4], [-19, 3]]); c.restore(); return;
  }
  if (g === 2) { person(c, 118, 772, 262, { ...CIRAK, act: "stand", t, dir: 1, armTo: [0.24, -0.66], backTo: [0.12, -0.62] }); oval(c, "#94541f", 184, 594, 27, 10); oval(c, "#d4903f", 184, 591.6, 25.6, 9); oval(c, "#efbc72", 181, 589.6, 17, 5); return; }
  const q = Math.sin(t * 3) * 9; person(c, 190, 760, 250, { ...CIRAK, act: "bend", t: t * 1.6, dir: 1, armTo: [0.27 + q / 250, -0.62], backTo: [0.2 + q / 250, -0.625] });   // hamur açar; oklava ellerinin altında
  cizgi(c, "#6a4222", 9, [236 + q, 612], [272 + q, 588]); cizgi(c, "#d2a468", 5.4, [236 + q, 611], [272 + q, 587]);
}

addFlat("mutfak", c => {
  const { ctx, t } = c, yak = c.m >= 300 && c.m < 1260, is = c.awake && !c.o.quiet && yak, mv = mev(), g = yak ? sira(5) : 0;
  M.sabit(ctx, `mutfak|${mv}|${yak}|${g}`, 1200, 800, z => mutfakDur(z, mv, yak, g)); mutfakCanli(ctx, t, yak, (performance.now() - (SAHNE.tava || -9999)) / 1000, g);
  for (const x of AGIZ) c.lamps.push(yak ? [x, 580, 170] : [x, 590, 70]);   // gece külün altında kor kalır
  if (is) {
    if (g === 4) { const [x, d, a] = gez(t + 3, 380, 1000, 128, 0.6); golge(ctx, x, 640, 42); person(ctx, x, 640, 254, { ...ASCI, robe: "#d8cdb6", beard: "#2a1c10", seed: 8, act: "carry", t, dir: d, amp: a, yuk: "cuval" }); }
    if (SAHNE.kim !== "asci") usta(ctx, t, g);
    // tepsi taşıyan aşçı gidip gelir; telaşlı günde koşar adım
    const k = g === 4 ? 1.25 : 0.62, [x, d, a] = gez(t, g === 2 ? 640 : 690, 940, 285 * 0.476 * k, g === 4 ? 0.5 : 3.4); golge(ctx, x, 690, 48); person(ctx, x, 690, 285, { ...ASCI, act: "carry", t: t * k, dir: d, amp: a, yuk: "tepsi" });
    cirak(ctx, t, g);
  }
  mutfakOn(ctx);
}, 0.5, true);
