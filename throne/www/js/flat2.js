// Yeni sade mekânlar: hamam, şifahane, mutfak, selamlık. flat.js'in çizim yardımcılarıyla
// aynı 1200×800'lük sanal sahnede çizilir; flat.js bunları kendi sahne listesine ekler.
// Her mekânda içeride biri iş görür: tellak keseler, hekim havanda döver, aşçıbaşı kazanı karıştırır.

import { bather, lyingBather, tas, kurnaCycle } from "./hamamart.js";

export function addScenes(SC, H) {
  const { R, E, poly, archPath, niche, tileBand, rug, seated, person, dk, flicker, smoke, sky, hills, TAU, rnd, wrap, ping, pdir, pamp } = H;

  SC._lying = lying;
  // yatan hasta: döşek, yastık, yorgan altında beden (nefes alır), başında takke
  function lying(ctx, x, y, len, t, o = {}) {
    const s = len, br = Math.sin(t * 1.2 + (o.seed || 0)) * s * 0.008;
    E(ctx, "rgba(0,0,0,.2)", x + s * 0.5, y + s * 0.04, s * 0.56, s * 0.05);
    ctx.fillStyle = o.mat || "#e8dcc4"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y - s * 0.08, s, s * 0.1, s * 0.03) : ctx.rect(x, y - s * 0.08, s, s * 0.1); ctx.fill();
    ctx.strokeStyle = "#b8a888"; ctx.lineWidth = 2; ctx.stroke();
    E(ctx, "#f4efe4", x + s * 0.12, y - s * 0.11, s * 0.1, s * 0.05); ctx.strokeStyle = "#cfc4b0"; ctx.stroke();
    // yorgan: omuzdan ayağa, dizlerde hafif tümsek
    const q = o.quilt || "#7a2a3a";
    ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x + s * 0.2, y - s * 0.06); ctx.quadraticCurveTo(x + s * 0.26, y - s * 0.17 - br, x + s * 0.4, y - s * 0.16 - br);
    ctx.quadraticCurveTo(x + s * 0.62, y - s * 0.15, x + s * 0.7, y - s * 0.17); ctx.quadraticCurveTo(x + s * 0.82, y - s * 0.19, x + s * 0.94, y - s * 0.12);
    ctx.lineTo(x + s * 0.97, y - s * 0.05); ctx.lineTo(x + s * 0.2, y - s * 0.05); ctx.closePath(); ctx.fill(); ctx.strokeStyle = dk(q, 0.6); ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = "rgba(232,194,122,.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + s * 0.22, y - s * 0.12 - br); ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.1, x + s * 0.92, y - s * 0.1); ctx.stroke();
    // baş: yastıkta, gözler kapalı
    const hx = x + s * 0.13, hy = y - s * 0.15, skin = o.skin || "#d9a882";
    E(ctx, skin, hx, hy, s * 0.055, s * 0.05);
    ctx.strokeStyle = "#3a2414"; ctx.lineWidth = Math.max(1, s * 0.006);
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + s * 0.01 + k * s * 0.018, hy - s * 0.002, s * 0.009, 0.2, Math.PI - 0.2); ctx.stroke(); }
    if (o.beard) { ctx.fillStyle = o.beard; ctx.beginPath(); ctx.ellipse(hx + s * 0.04, hy + s * 0.02, s * 0.02, s * 0.03, 0.6, 0, TAU); ctx.fill(); }
    ctx.fillStyle = o.cap || "#f4efe4"; ctx.beginPath(); ctx.ellipse(hx - s * 0.035, hy - s * 0.01, s * 0.035, s * 0.05, 0, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
    // yorganın üstündeki el
    E(ctx, skin, x + s * 0.3, y - s * 0.15 - br, s * 0.022, s * 0.018);
  }

  // ---------- hamam: kubbede yıldız gözler, ışık huzmeleri, göbek taşı, kurnalar, buhar
  SC.hamam = c => {
    const { ctx, t } = c, open = c.m >= 360 && c.m < 1200;
    R(ctx, "#e6ded0", 0, 0, 1200, 800);
    // kubbe
    const dg = ctx.createRadialGradient(600, 360, 60, 600, 360, 640); dg.addColorStop(0, "#efe9de"); dg.addColorStop(1, "#cfc6b4");
    ctx.fillStyle = dg; ctx.beginPath(); ctx.ellipse(600, 360, 640, 360, 0, Math.PI, TAU); ctx.fill();
    ctx.strokeStyle = "#bdb29c"; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = "rgba(160,148,124,.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(600, 360, 640 - i * 120, 360 - i * 70, 0, Math.PI, TAU); ctx.stroke(); }
    // fil gözleri: altıgen ışık delikleri, gündüz parlar
    const lit = Math.max(0.25, c.day);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5 + r * 2; i++) {
      const a = Math.PI * (1.12 + 0.76 * (i + 0.5) / (5 + r * 2)), rx = 160 + r * 150, ry = 90 + r * 85;
      const x = 600 + Math.cos(a) * rx, y = 360 + Math.sin(a) * ry, k = 10 - r * 1.5;
      ctx.fillStyle = `rgba(255,250,220,${0.55 + 0.45 * lit})`; ctx.beginPath();
      for (let j = 0; j < 6; j++) { const b = j * Math.PI / 3; ctx[j ? "lineTo" : "moveTo"](x + Math.cos(b) * k, y + Math.sin(b) * k * 0.8); } ctx.closePath(); ctx.fill();
      E(ctx, `rgba(255,240,200,${0.18 * lit})`, x, y, k * 2.4, k * 2);
    }
    // ışık huzmeleri
    if (c.day > 0.3) for (let i = 0; i < 4; i++) { const x = 380 + i * 150; ctx.fillStyle = `rgba(255,250,230,${0.07 * c.day})`; ctx.beginPath(); ctx.moveTo(x, 120 + i * 10); ctx.lineTo(x + 24, 120 + i * 10); ctx.lineTo(x + 140, 640); ctx.lineTo(x + 70, 640); ctx.closePath(); ctx.fill(); }
    // kurnada yıkananlar: musluğu kendileri açıp kapar (kimse yokken musluklar kapalı)
    const busyH = open && c.awake && !c.o.quiet;
    const KUR = [[40, 240], [290, 450], [750, 910], [960, 1160]];
    // [kurna, x, ayak y, boy, yön, oturur mu, döngü süresi, kayma]
    const BATH = busyH ? [[0, 236, 612, 200, -1, true, 15, 0], [3, 984, 650, 232, 1, false, 13, 6]] : [];
    const cyc = BATH.map(([ki, x, y, s, d, sit, per, off]) => {
      const cx = (KUR[ki][0] + KUR[ki][1]) / 2, U = sit ? s * 0.22 : 0;
      const k = { tap: [cx + 4, 486], water: [cx + 14, 522], rest: [cx + 44, 536], head: [x + d * s * 0.01, y - s * 0.98 + U], idleF: [x + d * s * 0.14, y - s * 0.45 + U], idleB: [x - d * s * 0.13, y - s * 0.46 + U] };
      return { ki, x, y, s, d, sit, cx, st: kurnaCycle(t, per, off, k) };
    });
    // duvar: mermer kemerler ve kurnalar
    R(ctx, "#ddd4c2", 0, 360, 1200, 220); R(ctx, "#c8bea8", 0, 356, 1200, 8);
    KUR.forEach(([x0, x1], i) => {
      ctx.fillStyle = "#cfc5b0"; ctx.beginPath(); archPath(ctx, x0, x1, 380, 440, 580); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#a89c82"; ctx.lineWidth = 3; ctx.stroke();
      const cx = (x0 + x1) / 2, who = cyc.find(q => q.ki === i), on = who && who.st.open;
      // kurna: mermer tekne, pirinç musluk (açıkken kulp yan döner), akan su
      ctx.fillStyle = "#f2eee6"; ctx.beginPath(); ctx.moveTo(cx - 54, 520); ctx.quadraticCurveTo(cx, 590, cx + 54, 520); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#b8ae98"; ctx.lineWidth = 2; ctx.stroke();
      E(ctx, open ? "#9cc4d0" : "#b4ccd2", cx, 524, 46, 7);
      R(ctx, "#c9a24a", cx - 5, 470, 10, 20, "#8a6a2a"); E(ctx, "#c9a24a", cx, 468, 10, 6);
      ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath();
      if (on) { ctx.moveTo(cx - 12, 476); ctx.lineTo(cx + 12, 476); } else { ctx.moveTo(cx, 464); ctx.lineTo(cx, 452); } ctx.stroke();
      if (on) {
        const blocked = who.st.wash ? 506 : who.st.fill ? 510 : 522;
        ctx.strokeStyle = "rgba(170,210,225,.85)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, 490); ctx.quadraticCurveTo(cx + 2 + Math.sin(t * 8 + x0) * 1.5, (490 + blocked) / 2, cx, blocked); ctx.stroke();
        for (let j = 0; j < 3; j++) { const k = (t * 1.5 + j / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, 524, 6 + k * 30, 2 + k * 4, 0, 0, TAU); ctx.stroke(); }
      } else { const k = (t * 0.7 + i * 0.3) % 1; E(ctx, "rgba(170,210,225,.8)", cx, 492 + k * 28, 1.6, 2.4); }   // kapalı muslukta arada bir damla
      if (!(who && who.st.tas)) tas(ctx, cx + 44, 536, 15);
    });
    // zemin: mermer döşeme
    R(ctx, "#ece6da", 0, 580, 1200, 220);
    ctx.strokeStyle = "rgba(170,160,140,.4)"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 600 + i * 38); ctx.lineTo(1200, 600 + i * 38); ctx.stroke(); }
    for (let i = -6; i < 14; i++) { ctx.beginPath(); ctx.moveTo(600 + i * 90, 580); ctx.lineTo(600 + i * 160, 800); ctx.stroke(); }
    if (open) for (const [px, py, r] of [[150, 640, 50], [1080, 690, 60], [600, 720, 80]]) E(ctx, "rgba(170,205,215,.22)", px, py, r, r * 0.16);   // ıslak zemin
    // oturan yıkananı zemin çizildikten sonra seki önüne koy
    for (const q of cyc) if (q.sit) { poly(ctx, "#ddd4c2", [[q.x - 44, q.y - q.s * 0.24], [q.x + 44, q.y - q.s * 0.24], [q.x + 44, q.y], [q.x - 44, q.y]], "#a89c82"); R(ctx, "#ece6da", q.x - 44, q.y - q.s * 0.24 - 6, 88, 8); }
    const drawBath = (q, opt) => {
      const { st, x, y, s, d } = q, loc = P => [(P[0] - x) * d / s, (P[1] - y) / s];
      bather(ctx, x, y, s, { t, dir: d, sit: q.sit, front: loc(st.front), back: loc(st.back), frontPose: st.tas ? "fist" : "open", backPose: "open", tasIn: st.tas, tasTilt: st.tilt, bend: q.sit ? 0.12 : 0.1, ...opt });
      if (st.pour) {   // tastan başa dökülen su, omuzlardan süzülür
        const hx = st.front[0], hy = st.front[1] - 6, hd = y - s * 0.98 + (q.sit ? s * 0.22 : 0);
        ctx.strokeStyle = "rgba(170,210,225,.8)"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + d * 6, (hy + hd) / 2, x, hd); ctx.stroke();
        for (let j = 0; j < 6; j++) { const k = (t * 2 + j / 6) % 1, side = j % 2 ? 1 : -1; E(ctx, `rgba(190,220,232,${0.8 * (1 - k)})`, x + side * s * (0.06 + k * 0.08), hd + 10 + k * s * 0.45, 2, 3.4); }
      }
    };
    for (const q of cyc) drawBath(q, q.sit ? { pest: "#2f6a8a", beard: "#3a2a1a", seed: 3, towel: false } : { pest: "#b8353a", beard: "#6a5a4a", seed: 5, towel: true, skin: "#d4a07c" });
    // göbek taşı: sekizgen, üstü açık mermer, yanları gölgeli
    const top = [[420, 632], [480, 606], [720, 606], [780, 632], [720, 658], [480, 658]];
    poly(ctx, "#d6ccb8", [[420, 632], [420, 676], [480, 704], [720, 704], [780, 676], [780, 632], [720, 658], [480, 658]], "#a89c82");
    poly(ctx, "#f6f2ea", top, "#b8ae98");
    ctx.strokeStyle = "rgba(180,170,150,.5)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(500, 632); ctx.lineTo(700, 632); ctx.stroke();
    if (busyH) {
      // göbek taşında yüzüstü uzanan biri; peştemalli tellak keseyle sırtını keseler
      lyingBather(ctx, 764, 640, 330, t, { flip: true, pest: "#2f6a8a", beard: "#4a3020" });
      const sc = Math.sin(t * 3.2), kx = 640 + sc * 36, ky = 594 + Math.abs(sc) * 3;
      const tx = 840, ty = 716, ts = 240, td = -1;
      bather(ctx, tx, ty, ts, { t, dir: td, bend: 0.62, front: [(kx - tx) * td / ts, (ky - ty) / ts], back: [(kx + 40 - tx) * td / ts, (ky + 6 - ty) / ts], frontPose: "fist", backPose: "open", kese: true, pest: "#7a2a5a", pest2: "#f0d890", beard: "#2a1a10", seed: 1, towel: true, skin: "#c8946a" });
      // keselenen sırtta köpük izi
      for (let j = 0; j < 4; j++) E(ctx, "rgba(255,255,255,.55)", 606 + j * 22 + Math.sin(t + j) * 4, 590 + (j % 2) * 4, 8, 3);
    }
    // buhar
    if (open) for (let i = 0; i < 10; i++) { const k = (t * 0.06 + rnd(i)) % 1; E(ctx, `rgba(255,255,255,${0.16 * Math.sin(k * Math.PI)})`, 120 + rnd(i + 9) * 960 + Math.sin(t * 0.5 + i) * 30, 700 - k * 520, 90 + k * 80, 40 + k * 30); }
  };

  // ---------- şifahane: raflarda kavanozlar, asılı otlar, sedirlerde iki hasta, havanda döven hekim
  SC.sifahane = c => {
    const { ctx, t } = c;
    R(ctx, "#e4dcc6", 0, 0, 1200, 520); R(ctx, "#2f5a4a", 0, 30, 1200, 22); for (let x = 20; x < 1200; x += 40) E(ctx, "#c9a24a", x, 41, 4, 4);
    // pencere
    ctx.save(); ctx.beginPath(); archPath(ctx, 520, 680, 110, 200, 380); ctx.clip(); sky(ctx, c.m, 520, 110, 160, 270, t); hills(ctx, "#7c9a5a", 520, 350, 160, 14, 2, 0, 380); ctx.restore();
    ctx.beginPath(); archPath(ctx, 520, 680, 110, 200, 380); ctx.closePath(); ctx.strokeStyle = "#6a4026"; ctx.lineWidth = 10; ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(600, 110); ctx.lineTo(600, 380); ctx.moveTo(520, 260); ctx.lineTo(680, 260); ctx.stroke();
    // raflar ve kavanozlar
    const jars = ["#7a9a5a", "#c9a24a", "#a8452f", "#6a7a9a", "#b07a3a", "#8a5a7a"];
    for (const x0 of [60, 760]) for (let r = 0; r < 3; r++) {
      const y = 190 + r * 110; R(ctx, "#6a4026", x0, y, 380, 12, "#3a2414");
      for (let i = 0; i < 6; i++) { const x = x0 + 22 + i * 60, col = jars[(i + r * 2 + (x0 > 400 ? 3 : 0)) % 6], hgt = 50 + (i % 3) * 8;
        R(ctx, "rgba(240,236,226,.9)", x, y - hgt, 40, hgt, "#b8ae98"); R(ctx, col, x + 4, y - hgt * 0.7, 32, hgt * 0.66); R(ctx, "#8a5a36", x - 2, y - hgt - 8, 44, 10, "#4a2c18"); }
    }
    // asılı ot demetleri
    R(ctx, "#5a3a20", 0, 70, 1200, 10);
    for (let i = 0; i < 9; i++) { const x = 70 + i * 132, sw = Math.sin(t * 0.8 + i) * 3; ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 80); ctx.lineTo(x + sw, 104); ctx.stroke();
      for (let j = -3; j <= 3; j++) { ctx.strokeStyle = i % 2 ? "#6a8a3a" : "#8a9a4a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sw, 104); ctx.lineTo(x + sw + j * 6, 150 + Math.abs(j) * -4); ctx.stroke(); } }
    tileBand(ctx, 500, 40);
    R(ctx, "#7a5a3a", 0, 540, 1200, 260); ctx.strokeStyle = "rgba(40,24,10,.3)"; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, 580 + i * 50); ctx.lineTo(1200, 580 + i * 50); ctx.stroke(); }
    // sedirler ve hastalar
    lying(ctx, 40, 640, 380, t, { quilt: "#7a2a3a", seed: 0, beard: "#5a4a3a" });
    lying(ctx, 780, 640, 380, t, { quilt: "#2f4a6e", seed: 2, cap: "#a8452f" });
    // ortada masa, havan, şişeler
    R(ctx, "#6a4026", 640, 600, 200, 16, "#3a2414"); R(ctx, "#5a3a20", 656, 616, 12, 100); R(ctx, "#5a3a20", 812, 616, 12, 100);
    poly(ctx, "#b08a3a", [[700, 600], [760, 600], [752, 560], [708, 560]], "#6a4a1a"); R(ctx, "#c9a24a", 704, 556, 52, 8, "#6a4a1a");
    E(ctx, "#4a7a5a", 800, 584, 12, 16); R(ctx, "#4a7a5a", 796, 562, 8, 10); E(ctx, "#a8452f", 668, 588, 10, 12);
    // hekim: havanda döver; tokmak iner kalkar
    const k = Math.abs(Math.sin(t * 3)), px = 730, py = 548 - k * 26;
    if (c.awake && !c.o.quiet) {
      person(ctx, 620, 720, 300, { act: "stand", t, dir: 1, robe: "#2f4a3a", inner: "#e8e0cc", trim: "#e8e0cc", sash: "#c9a24a", hat: "sarik", beard: "#d8d0c0", armTo: [(px - 620) / 300, (py - 720) / 300] });
      ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(px, py - 10); ctx.lineTo(px + 2, py + 36); ctx.stroke();
      if (k < 0.15) for (let i = 0; i < 4; i++) E(ctx, "rgba(200,190,150,.7)", 730 + (rnd(i + Math.floor(t * 3)) - 0.5) * 50, 550 - rnd(i + 7) * 14, 3, 3);
    }
    // tütsü
    E(ctx, "#8a6a3a", 470, 712, 16, 6); smoke(ctx, 470, 704, 30, t, 0.25);
  };

  // ---------- mutfak: üç ocak, bakır kazanlar, kepçe sallayan aşçıbaşı, hamur açan çırak, tepsi taşıyan aşçı
  SC.mutfak = c => {
    const { ctx, t } = c, hot = c.m >= 300 && c.m < 1260, busy = c.awake && !c.o.quiet;
    R(ctx, "#6a5444", 0, 0, 1200, 520); R(ctx, "rgba(0,0,0,.18)", 0, 0, 1200, 120);
    // bakır kapların asıldığı demir
    R(ctx, "#3a2a1a", 60, 92, 1080, 8);
    for (let i = 0; i < 12; i++) { const x = 90 + i * 90, sw = Math.sin(t * 0.7 + i) * 2;
      ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 100); ctx.lineTo(x + sw, 122); ctx.stroke();
      if (i % 3 === 1) { ctx.strokeStyle = "#b86a3a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + sw, 122); ctx.lineTo(x + sw, 170); ctx.stroke(); E(ctx, "#c87a44", x + sw, 176, 16, 9); }
      else { E(ctx, i % 2 ? "#c87a44" : "#b86a3a", x + sw, 140, 22, 18); R(ctx, "#8a4a24", x + sw - 22, 138, 44, 5); } }
    // ocaklar: kemer, ateş, kazan, buhar, üstünde davlumbaz
    for (const cx of [320, 600, 880]) {
      poly(ctx, "#5a4434", [[cx - 120, 200], [cx + 120, 200], [cx + 150, 270], [cx - 150, 270]], "#3a2a1a");
      R(ctx, "#8a7a6a", cx - 130, 270, 260, 200, "#4a3a2a");
      ctx.fillStyle = "#1a0e08"; ctx.beginPath(); archPath(ctx, cx - 95, cx + 95, 300, 350, 470); ctx.closePath(); ctx.fill();
      if (hot) {
        const fl = flicker(t, cx);
        for (let i = 0; i < 6; i++) { const fx = cx - 70 + i * 28, hgt = 40 + Math.sin(t * 9 + i + cx) * 14;
          ctx.fillStyle = i % 2 ? `rgba(255,170,60,${0.9 * fl})` : `rgba(255,220,120,${0.95 * fl})`; ctx.beginPath(); ctx.moveTo(fx - 14, 470); ctx.quadraticCurveTo(fx - 6, 470 - hgt * 0.6, fx, 470 - hgt); ctx.quadraticCurveTo(fx + 6, 470 - hgt * 0.6, fx + 14, 470); ctx.closePath(); ctx.fill(); }
        c.lamps.push([cx, 440, 200]);
      } else for (let i = 0; i < 5; i++) E(ctx, "#5a2a14", cx - 50 + i * 25, 462, 12, 6);
      // kazan
      ctx.fillStyle = "#b86a3a"; ctx.beginPath(); ctx.moveTo(cx - 80, 398); ctx.quadraticCurveTo(cx - 84, 452, cx, 456); ctx.quadraticCurveTo(cx + 84, 452, cx + 80, 398); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#7a3a1a"; ctx.lineWidth = 2; ctx.stroke();
      E(ctx, "#d88a54", cx, 398, 82, 14); E(ctx, hot ? "#e8c890" : "#a87a54", cx, 398, 70, 10);
      if (hot) smoke(ctx, cx, 380, 60, t + cx * 0.01, 0.3);
    }
    tileBand(ctx, 500, 40);
    R(ctx, "#8a7056", 0, 540, 1200, 260); ctx.strokeStyle = "rgba(40,24,10,.25)"; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, 580 + i * 50); ctx.lineTo(1200, 580 + i * 50); ctx.stroke(); }
    // solda tezgâh: pideler, hamur, oklava; sağda un çuvalları
    R(ctx, "#7a4a2a", 40, 610, 300, 22, "#3a2414"); R(ctx, "#5a3a20", 56, 632, 14, 110); R(ctx, "#5a3a20", 310, 632, 14, 110);
    for (let i = 0; i < 3; i++) { E(ctx, "#d8a860", 90 + i * 70, 602, 30, 10); E(ctx, "#e8c078", 90 + i * 70, 598, 24, 6); }
    E(ctx, "#f0e6cc", 280, 604, 36, 8);
    for (let i = 0; i < 3; i++) { const x = 1000 + i * 56; ctx.fillStyle = "#e8dcc0"; ctx.beginPath(); ctx.moveTo(x - 26, 720); ctx.quadraticCurveTo(x - 30, 640, x - 12, 630); ctx.lineTo(x + 12, 630); ctx.quadraticCurveTo(x + 30, 640, x + 26, 720); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#b8a888"; ctx.lineWidth = 2; ctx.stroke(); R(ctx, "#a8452f", x - 14, 636, 28, 6); }
    if (busy && hot) {
      // aşçıbaşı ortadaki kazanı uzun kepçeyle karıştırır
      const a = t * 1.6, hxp = 600 + Math.cos(a) * 34, hyp = 372 + Math.sin(a) * 6, gx = 600 + Math.cos(a) * 14, gy = 500 + Math.sin(a) * 4;   // el omuz hizasında, uzun sapı kazana uzanır
      person(ctx, 520, 760, 330, { act: "stand", t, dir: 1, robe: "#efe8dc", inner: "#d8ccb4", trim: "#a8452f", sash: "#a8452f", hat: "kavuk", hatColor: "#efe8dc", beard: "#3a2a1a", armTo: [(gx - 520) / 330, (gy - 760) / 330], elbowTo: [0.2, -0.6] });
      ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(gx - 8, gy + 14); ctx.lineTo(hxp + 10, hyp + 8); ctx.stroke(); E(ctx, "#b86a3a", hxp + 14, hyp + 6, 12, 6);
      // çırak tezgâhta hamur açar
      person(ctx, 190, 760, 250, { act: "bend", t: t * 1.6, dir: 1, robe: "#8a6a4a", inner: "#efe3c8", hat: "takke", hatColor: "#efe8dc", sash: "#5a3a20", seed: 2 });
      // tepsi taşıyan aşçı gidip gelir
      const v = t * 0.045;
      person(ctx, ping(v, 700, 960), 780, 280, { act: "carry", t, dir: pdir(v), amp: pamp(v), robe: "#e4dccc", inner: "#c8bca4", hat: "takke", hatColor: "#efe8dc", sash: "#7a3a2a", item: "#c9a24a", beard: "#6a4a2a", seed: 3 });
    }
  };

  // ---------- selamlık: divanhanenin kapısı, sorguçlu muhafızlar, yanda rahlesinde kâtip
  SC.baba = c => {
    const { ctx, t } = c, open = !!c.o.open;
    R(ctx, "#5a1a24", 0, 0, 1200, 560);
    R(ctx, "#c9a24a", 0, 40, 1200, 8);
    tileBand(ctx, 90, 44);
    // yanlarda kafesli pencereler
    for (const x0 of [70, 930]) {
      ctx.fillStyle = "#2a1a14"; ctx.beginPath(); archPath(ctx, x0, x0 + 200, 180, 240, 420); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 4; ctx.stroke();
      ctx.save(); ctx.beginPath(); archPath(ctx, x0, x0 + 200, 180, 240, 420); ctx.clip(); ctx.fillStyle = `rgba(255,236,190,${0.25 + 0.35 * c.day})`; ctx.fillRect(x0, 180, 200, 240);
      ctx.strokeStyle = "#6a4026"; ctx.lineWidth = 3; for (let i = -10; i < 12; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 22, 180); ctx.lineTo(x0 + i * 22 + 240, 420); ctx.moveTo(x0 + i * 22 + 240, 180); ctx.lineTo(x0 + i * 22, 420); ctx.stroke(); } ctx.restore();
    }
    // büyük çift kanatlı kapı
    ctx.fillStyle = "#c9a24a"; ctx.beginPath(); archPath(ctx, 440, 760, 160, 250, 560); ctx.closePath(); ctx.fill();
    ctx.fillStyle = open ? "#2a120c" : "#4a2a18"; ctx.beginPath(); archPath(ctx, 456, 744, 176, 258, 560); ctx.closePath(); ctx.fill();
    if (open) { ctx.save(); ctx.beginPath(); archPath(ctx, 456, 744, 176, 258, 560); ctx.clip(); const g = ctx.createRadialGradient(600, 420, 20, 600, 420, 260); g.addColorStop(0, "rgba(255,210,140,.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(456, 176, 288, 384); ctx.restore(); }
    else {
      ctx.strokeStyle = "#2a160c"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(600, 186); ctx.lineTo(600, 560); ctx.stroke();
      for (const x of [480, 620]) for (let r = 0; r < 3; r++) { ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2; ctx.strokeRect(x + 8, 290 + r * 88, 104, 72); }
      E(ctx, "#E8C27A", 584, 420, 8, 8); E(ctx, "#E8C27A", 616, 420, 8, 8);
    }
    R(ctx, "#6a4026", 0, 560, 1200, 240); ctx.strokeStyle = "rgba(30,14,6,.3)"; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, 600 + i * 46); ctx.lineTo(1200, 600 + i * 46); ctx.stroke(); }
    rug(ctx, 380, 600, 440, 200, "#7a1f2b");
    // kâtip: sol duvar dibinde kendi sedirinde, önünde rahlesi; divit, kâğıt tomarları yanında
    if (c.awake && !c.o.quiet) {
      // alçak sedir: duvara dayalı, minderli; arkada yastıklar. Kâtip minderinde, rahlesi ve dividi sedirin üstünde
      E(ctx, "rgba(0,0,0,.25)", 160, 650, 140, 12);
      R(ctx, "#4a2c18", 30, 612, 262, 36, "#2a160a"); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2; ctx.strokeRect(40, 620, 242, 20);
      R(ctx, "#7a1f2b", 34, 596, 254, 20, "#4a1018");
      for (let i = 0; i < 4; i++) { const bx = 38 + i * 62; R(ctx, "#a8402c", bx, 544, 58, 54, "#5a1a10"); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2; ctx.strokeRect(bx + 7, 551, 44, 40); E(ctx, "#c9a24a", bx + 29, 571, 5, 5); }
      seated(ctx, 118, 612, 215, { robe: "#4a5a3a", inner: "#efe3c8", trim: "#c9a24a", hat: "sarik", t, pose: "read", dir: 1, seed: 3, beard: "#5a4a3a", cushion: "#2f5a4a" });
      // sedirin üstünde alçak rahle, açık defter
      const rx = 212, ry = 604;
      ctx.strokeStyle = "#6b3f22"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(rx - 26, ry); ctx.lineTo(rx + 24, ry - 40); ctx.moveTo(rx + 26, ry); ctx.lineTo(rx - 24, ry - 40); ctx.stroke();
      poly(ctx, "#f3e6c4", [[rx - 38, ry - 38], [rx, ry - 30], [rx + 38, ry - 38], [rx + 34, ry - 52], [rx, ry - 44], [rx - 34, ry - 52]], "#8a6a3a");
      ctx.strokeStyle = "rgba(40,30,20,.45)"; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(rx - 28, ry - 45 + i * 4); ctx.lineTo(rx - 6, ry - 40 + i * 4); ctx.stroke(); }
      // divit ve dürülü kâğıtlar
      ctx.save(); ctx.translate(244, 596); ctx.rotate(-0.08); R(ctx, "#2a1a10", 0, -6, 36, 8, "#c9a24a"); E(ctx, "#1a1208", 6, -8, 5, 4); ctx.restore();
      for (let i = 0; i < 2; i++) { const kx = 244 + i * 12, ky = 604 - i * 3; R(ctx, "#efe6cf", kx, ky - 5, 34, 10, "#b8a47a"); E(ctx, "#e4d8b8", kx + 34, ky, 5, 5); }
    }
    // muhafızlar: börklü, sorguçlu, ellerinde teber; çavuş ara sıra eğilir
    const bow = Math.max(0, Math.sin(t * 0.5)) > 0.9;
    for (const [x, d] of [[380, 1], [820, -1]]) {
      person(ctx, x, 720, 320, { act: d < 0 && bow ? "bend" : "stand", t: d < 0 && bow ? 0.3 : t, dir: d, robe: "#2c4f7c", inner: "#e8dcc0", trim: "#c9a24a", sash: "#c9a24a", hat: "bork", plume: "#f4efe4", beard: "#2a1a12", seed: x, armTo: [0.19, -0.53], elbowTo: [0.145, -0.63], teber: true, scan: true, shoe: "#5a2a18" });
    }
  };
}
