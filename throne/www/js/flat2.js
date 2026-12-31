// Mutfak sahnesi (duran resmi ve ateşi icmekan.js'te): aşçıbaşı kazanı karıştırır, çırak hamur açar, bir aşçı tepsi taşır.
// 1200 × 800'lük sanal sahnede çizilir; flat.js kendi sahne listesine ekler.

import { SAHNE } from "./life.js";
import * as M from "./mimari.js";
import { AGIZ, mev, mutfakDur, mutfakCanli, mutfakOn } from "./icmekan.js";

const { cizgi } = M;

export function addScenes(SC, H) {
  const { R, E, poly, archPath, niche, tileBand, rug, seated, person, dk, flicker, smoke, sky, hills, TAU, rnd, wrap, ping, pdir, pamp, me } = H;

  // ---------- mutfak (çizimi icmekan.js): üç ocak, bakır kazanlar, kepçe sallayan aşçıbaşı, hamur açan çırak, tepsi taşıyan aşçı
  SC.mutfak = c => {
    const { ctx, t } = c, yak = c.m >= 300 && c.m < 1260, is = c.awake && !c.o.quiet && yak, mv = mev();
    M.sabit(ctx, `mutfak|${mv}|${yak}`, 1200, 800, g => mutfakDur(g, mv, yak)); mutfakCanli(ctx, t, yak, (performance.now() - (SAHNE.tava || -9999)) / 1000);
    for (const x of AGIZ) c.lamps.push(yak ? [x, 580, 170] : [x, 590, 70]);   // gece külün altında kor kalır
    if (is) {
      // aşçıbaşı ortadaki kazanı uzun kepçeyle karıştırır: ocağın bir adım önünde
      if (SAHNE.kim !== "asci") { const a = t * 1.6, kx = 602 + Math.cos(a) * 26, ky = 419 + Math.sin(a) * 5, gx = 576 + Math.cos(a) * 9, gy = 400 + Math.sin(a) * 3, s = 256, u = (gx - kx) / (ky - gy);
        person(ctx, 500, 644, s, { act: "stand", t, dir: 1, robe: "#efe8dc", inner: "#d8ccb4", trim: "#a8452f", sash: "#a8452f", hat: "kavuk", hatColor: "#efe8dc", beard: "#3a2a1a", kilik: "onluk", armTo: [(gx - 500) / s, (gy - 644) / s] });
        for (const [r, w] of [["#3e2412", 7], ["#a87a48", 4]]) cizgi(ctx, r, w, [gx + u * 28, gy - 28], [kx, ky]); }
      // tepsi taşıyan aşçı gidip gelir
      const v = t * 0.05; person(ctx, ping(v, 690, 930), 690, 285, { act: "carry", t, dir: pdir(v), amp: pamp(v), robe: "#e4dccc", inner: "#c8bca4", hat: "takke", hatColor: "#efe8dc", sash: "#7a3a2a", kilik: "onluk", yuk: "tepsi", beard: "#6a4a2a", seed: 3 });
      // çırak tezgâhta hamur açar; oklava ellerinin altında
      const q = Math.sin(t * 3) * 9; person(ctx, 190, 760, 250, { act: "bend", t: t * 1.6, dir: 1, armTo: [0.27 + q / 250, -0.62], backTo: [0.2 + q / 250, -0.625], robe: "#8a6a4a", inner: "#efe3c8", hat: "takke", hatColor: "#efe8dc", sash: "#5a3a20", kilik: "onluk", beard: null, biyik: null, sade: true, seed: 2 });
      cizgi(ctx, "#6a4222", 9, [236 + q, 612], [272 + q, 588]); cizgi(ctx, "#d2a468", 5.4, [236 + q, 611], [272 + q, 587]);
    }
    mutfakOn(ctx);
  };
}
