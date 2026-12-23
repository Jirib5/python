import { _t } from "./i18n.js";
import { hat } from "./hat.js";
// Yeni sade mekânlar: hamam, şifahane, mutfak, selamlık. flat.js'in çizim yardımcılarıyla
// aynı 1200×800'lük sanal sahnede çizilir; flat.js bunları kendi sahne listesine ekler.
// Her mekânda içeride biri iş görür: tellak keseler, hekim havanda döver, aşçıbaşı kazanı karıştırır.

import { bather, lyingBather, tas, kurnaCycle } from "./hamamart.js";
import { ME, SAHNE } from "./life.js";
import { zulf } from "./sehzadeciz.js";
import { kol } from "./insan.js";
import { S } from "./state.js";

export function addScenes(SC, H) {
  const { R, E, poly, archPath, niche, tileBand, rug, seated, person, dk, flicker, smoke, sky, hills, TAU, rnd, wrap, ping, pdir, pamp, me } = H;

  SC._lying = lying;
  // yatan hasta: döşek, yastık, yorgan altında beden (nefes alır), başında takke
  function lying(ctx, x, y, len, t, o = {}) {
    const s = len, br = Math.sin(t * 1.2 + (o.seed || 0)) * s * 0.008;
    E(ctx, "rgba(0,0,0,.2)", x + s * 0.5, y + s * 0.04, s * 0.56, s * 0.05);
    ctx.fillStyle = o.mat || "#e8dcc4"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y - s * 0.08, s, s * 0.1, s * 0.03) : ctx.rect(x, y - s * 0.08, s, s * 0.1); ctx.fill();
    ctx.strokeStyle = "#b8a888"; ctx.lineWidth = 2; ctx.stroke();
    E(ctx, "#f4efe4", x + s * 0.12, y - s * 0.11, s * 0.1, s * 0.05); ctx.strokeStyle = "#cfc4b0"; ctx.stroke();
    // sırtüstü yatan insan: başı yastıkta, yüzü yukarı ve bize dönük; boyun, omuz ve göğüs entariden görünür, yorgan göğse kadar çekili,
    // yakın kol omuzdan çıkar, yorganın üstünde karnına uzanır (insan.js)
    const q = o.quilt || "#7a2a3a", skin = o.skin || "#d9a882", gom = o.shirt || "#f1e8d4", gl = dk(gom, 0.62), X = v => x + s * v, Y = v => y - s * v;
    const hx = X(0.125), hy = Y(0.168), r = s * 0.052;
    ctx.save(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.fillStyle = dk(skin, 0.88); ctx.beginPath(); ctx.moveTo(X(0.15), Y(0.2)); ctx.lineTo(X(0.215), Y(0.19)); ctx.lineTo(X(0.215), Y(0.11)); ctx.lineTo(X(0.155), Y(0.125)); ctx.closePath(); ctx.fill();   // boyun
    const omuz = () => { ctx.beginPath(); ctx.moveTo(X(0.19), Y(0.075)); ctx.bezierCurveTo(X(0.18), Y(0.15), X(0.195), Y(0.205) - br, X(0.25), Y(0.208) - br); ctx.lineTo(X(0.4), Y(0.2) - br); ctx.lineTo(X(0.4), Y(0.06)); ctx.closePath(); };
    omuz(); ctx.strokeStyle = gl; ctx.lineWidth = 2.6; ctx.stroke(); ctx.fillStyle = gom; ctx.fill();
    ctx.strokeStyle = dk(gom, 0.8); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X(0.215), Y(0.2)); ctx.quadraticCurveTo(X(0.235), Y(0.165), X(0.215), Y(0.13)); ctx.stroke();   // yaka
    // yorgan: göğüsten ayağa; dizler ve ayak uçları kumaşı kaldırır
    const yor = () => { ctx.beginPath(); ctx.moveTo(X(0.315), Y(0.05)); ctx.quadraticCurveTo(X(0.3), Y(0.14), X(0.32), Y(0.214) - br); ctx.bezierCurveTo(X(0.42), Y(0.222) - br, X(0.52), Y(0.18), X(0.6), Y(0.186)); ctx.bezierCurveTo(X(0.68), Y(0.2), X(0.74), Y(0.168), X(0.82), Y(0.16));
      ctx.bezierCurveTo(X(0.87), Y(0.16), X(0.88), Y(0.205), X(0.92), Y(0.2)); ctx.quadraticCurveTo(X(0.97), Y(0.185), X(0.985), Y(0.05)); ctx.closePath(); };
    yor(); ctx.strokeStyle = dk(q, 0.55); ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = q; ctx.fill();
    ctx.save(); yor(); ctx.clip(); ctx.fillStyle = "rgba(0,0,0,.14)"; ctx.fillRect(X(0.3), Y(0.095), s * 0.7, s * 0.05);
    for (let i = 0; i < 9; i++) for (let j2 = 0; j2 < 2; j2++) { const px = X(0.4 + i * 0.066 + j2 * 0.033), py = Y(0.15 - j2 * 0.045); for (const [a, b] of [[0, -3], [-3.4, 2.4], [3.4, 2.4]]) E(ctx, "rgba(232,194,122,.6)", px + a, py + b, 1.9, 1.9); }
    ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = 2; for (const [a, b] of [[0.6, 0.57], [0.74, 0.7], [0.88, 0.9]]) { ctx.beginPath(); ctx.moveTo(X(a), Y(0.18)); ctx.quadraticCurveTo(X(b), Y(0.12), X(b + 0.02), Y(0.06)); ctx.stroke(); }
    ctx.fillStyle = "#f4eee0"; ctx.beginPath(); ctx.moveTo(X(0.3), Y(0.04)); ctx.quadraticCurveTo(X(0.29), Y(0.14), X(0.312), Y(0.23)); ctx.lineTo(X(0.352), Y(0.23)); ctx.quadraticCurveTo(X(0.33), Y(0.14), X(0.342), Y(0.04)); ctx.closePath(); ctx.fill(); ctx.restore();   // katlı çarşaf
    kol(ctx, [X(0.232), Y(0.135), X(0.335), Y(0.098), X(0.44), Y(0.16) - br], [s * 0.034, s * 0.03, s * 0.029], { fill: gom, line: gl, lw: 1.3, fuse: omuz, hand: { skin, len: s * 0.068, pose: "rest", side: -1 } });
    // baş
    if (o.ben) { ctx.save(); ctx.translate(hx, hy); ctx.rotate(-1.15); zulf(ctx, 0, 0, r, { ...ME, yuz: null }, 1.2); ctx.restore(); }   // yatan şehzadenin saçı takkenin altından görünür
    E(ctx, skin, hx, hy, r, r * 1.1); ctx.strokeStyle = dk(skin, 0.66); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(hx, hy, r, r * 1.1, 0, 0, TAU); ctx.stroke();
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-1.15);
    if (o.beard && !o.ben) { ctx.fillStyle = o.beard; ctx.beginPath(); ctx.moveTo(-r * 0.96, r * 0.05); ctx.bezierCurveTo(-r * 0.95, r * 1.0, -r * 0.5, r * 1.5, 0, r * 1.5); ctx.bezierCurveTo(r * 0.5, r * 1.5, r * 0.95, r * 1.0, r * 0.96, r * 0.05); ctx.bezierCurveTo(r * 0.7, r * 0.5, r * 0.45, r * 0.42, 0, r * 0.42); ctx.bezierCurveTo(-r * 0.45, r * 0.42, -r * 0.7, r * 0.5, -r * 0.96, r * 0.05); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = o.ben ? o.brow : "#4a2a1a"; ctx.lineWidth = Math.max(1.2, s * 0.005);
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * r * 0.4 - r * 0.2, -r * 0.05); ctx.quadraticCurveTo(k * r * 0.4, r * 0.12, k * r * 0.4 + r * 0.2, -r * 0.05); ctx.moveTo(k * r * 0.4 - r * 0.2, -r * 0.34); ctx.quadraticCurveTo(k * r * 0.4, -r * 0.44, k * r * 0.4 + r * 0.2, -r * 0.32); ctx.stroke(); }
    ctx.strokeStyle = dk(skin, 0.66); ctx.beginPath(); ctx.moveTo(0, -r * 0.05); ctx.quadraticCurveTo(r * 0.16, r * 0.22, -r * 0.04, r * 0.28); ctx.stroke(); ctx.strokeStyle = "#8a4038"; ctx.beginPath(); ctx.moveTo(-r * 0.2, r * 0.58); ctx.quadraticCurveTo(0, r * 0.64, r * 0.2, r * 0.58); ctx.stroke();
    ctx.fillStyle = o.cap || "#f4efe4"; ctx.beginPath(); ctx.moveTo(-r * 1.03, -r * 0.42); ctx.bezierCurveTo(-r * 1.05, -r * 1.35, r * 1.05, -r * 1.35, r * 1.03, -r * 0.42); ctx.quadraticCurveTo(0, -r * 0.72, -r * 1.03, -r * 0.42); ctx.closePath(); ctx.fill(); ctx.strokeStyle = dk(o.cap || "#f4efe4", 0.65); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.restore(); ctx.restore();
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
    // kubbe eteği: mukarnas sırası ve malakâri dilimler
    for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI; ctx.strokeStyle = "rgba(168,150,116,.32)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(600 + Math.cos(a) * 110, 360 + Math.sin(a) * 60); ctx.lineTo(600 + Math.cos(a) * 640, 360 + Math.sin(a) * 360); ctx.stroke(); }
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
      const k = { tap: [cx + 4, 486], water: [cx + 14, 522], rest: [cx + 40, 516], head: [x + d * s * 0.01, y - s * 0.98 + U], idleF: [x + d * s * 0.14, y - s * 0.45 + U], idleB: [x - d * s * 0.13, y - s * 0.46 + U] };
      return { ki, x, y, s, d, sit, cx, st: kurnaCycle(t, per, off, k) };
    });
    // duvar: mermer kemerler ve kurnalar
    R(ctx, "#ddd4c2", 0, 360, 1200, 220); R(ctx, "#c8bea8", 0, 356, 1200, 8);
    H.tileBand(ctx, 300, 56); R(ctx, "#b8a884", 0, 296, 1200, 5);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 31; i++) { const x = i * 40 + (r ? 20 : 0) - 10, y = 262 + r * 17; ctx.fillStyle = r ? "#e9e1d0" : "#d9cdb4"; ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x + 20, y); ctx.quadraticCurveTo(x + 16, y + 15, x, y + 19); ctx.quadraticCurveTo(x - 16, y + 15, x - 20, y); ctx.fill(); ctx.strokeStyle = "rgba(150,132,98,.5)"; ctx.lineWidth = 1.4; ctx.stroke(); }
    for (let i = 0; i < 26; i++) { const x = rnd(i + 40) * 1200, y = 370 + rnd(i + 80) * 200; ctx.strokeStyle = "rgba(150,146,140,.28)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 26, y - 14, x + 34, y + 20, x + 66, y + 4); ctx.stroke(); }
    // kemerler arasında mermer sütunlar, ortada tellak odasının kapısı
    for (const x of [18, 262, 472, 728, 934, 1182]) { R(ctx, "#f4efe4", x - 9, 392, 18, 176, "#b8ae98"); R(ctx, "#cfc3a8", x - 14, 380, 28, 14, "#a89c82"); R(ctx, "#cfc3a8", x - 14, 566, 28, 14, "#a89c82"); for (const k of [-3, 2]) R(ctx, "rgba(150,146,140,.3)", x + k, 394, 1.5, 172); }
    ctx.fillStyle = "#b8a884"; ctx.beginPath(); archPath(ctx, 540, 660, 392, 446, 580); ctx.fill(); ctx.fillStyle = "#5a4632"; ctx.beginPath(); archPath(ctx, 550, 650, 402, 452, 580); ctx.fill(); ctx.fillStyle = "#b23a3e"; ctx.beginPath(); ctx.moveTo(552, 442); ctx.lineTo(648, 442); ctx.lineTo(644, 572); ctx.quadraticCurveTo(610, 560, 600 + Math.sin(t) * 3, 574); ctx.quadraticCurveTo(580, 562, 556, 572); ctx.fill(); for (let i = 0; i < 8; i++) R(ctx, "rgba(240,216,144,.75)", 558 + i * 12, 444, 2.4, 122);
    for (const x of [500, 700]) { R(ctx, "#8a5a30", x - 26, 430, 52, 7); for (let j = 0; j < 3; j++) R(ctx, ["#b8353a", "#f0e6d0", "#2f6a8a"][j], x - 22 + j * 15, 437, 13, 42 + j * 5); }
    KUR.forEach(([x0, x1], i) => {
      ctx.fillStyle = "#cfc5b0"; ctx.beginPath(); archPath(ctx, x0, x1, 380, 440, 580); ctx.closePath(); ctx.fill(); for (let j = 0; j < 14; j++) { const a0 = Math.PI + j / 14 * Math.PI, rx = (x1 - x0) / 2, cx0 = (x0 + x1) / 2; ctx.strokeStyle = j % 2 ? "#f2ece0" : "#b0584a"; ctx.lineWidth = 11; ctx.beginPath(); ctx.ellipse(cx0, 440, rx, 60, 0, a0, a0 + Math.PI / 14); ctx.stroke(); }
      const cx = (x0 + x1) / 2, who = cyc.find(q => q.ki === i), on = who && who.st.open;
      // kurna: mermer tekne, pirinç musluk (açıkken kulp yan döner), akan su
      // kurnanın taş ayağı: oyma gövde, yere oturan geniş kaide
      poly(ctx, "#e6e0d2", [[cx - 16, 548], [cx + 16, 548], [cx + 12, 568], [cx + 26, 580], [cx - 26, 580], [cx - 12, 568]], "#b8ae98");
      ctx.strokeStyle = "rgba(160,150,130,.6)"; ctx.lineWidth = 1.5; for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(cx + dx, 550); ctx.lineTo(cx + dx * 0.8, 566); ctx.stroke(); }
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
      if (!(who && who.st.tas)) tas(ctx, cx + 40, 516, 15);
    });
    // zemin: mermer döşeme
    R(ctx, "#ece6da", 0, 580, 1200, 220);
    ctx.strokeStyle = "rgba(170,160,140,.4)"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, 600 + i * 38); ctx.lineTo(1200, 600 + i * 38); ctx.stroke(); }
    for (let i = -6; i < 14; i++) { ctx.beginPath(); ctx.moveTo(600 + i * 90, 580); ctx.lineTo(600 + i * 160, 800); ctx.stroke(); }
    if (open) for (const [px, py, r] of [[150, 640, 50], [1080, 690, 60], [600, 720, 80]]) E(ctx, "rgba(170,205,215,.22)", px, py, r, r * 0.16);   // ıslak zemin
    for (const [px, py] of [[352, 726], [884, 742], [70, 716]]) for (const k of [0, 22]) { R(ctx, "#8a5a30", px + k, py, 16, 6); R(ctx, "#5a3818", px + k + 2, py + 6, 3, 7); R(ctx, "#5a3818", px + k + 11, py + 6, 3, 7); ctx.strokeStyle = "#e3c27a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px + k + 8, py, 6, Math.PI, 0); ctx.stroke(); }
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
    poly(ctx, "#f6f2ea", top, "#b8ae98"); poly(ctx, "#b0584a", [[446, 632], [494, 612], [706, 612], [754, 632], [706, 652], [494, 652]]); poly(ctx, "#e4ddce", [[454, 632], [498, 614], [702, 614], [746, 632], [702, 650], [498, 650]]); for (let i = 0; i < 5; i++) R(ctx, "rgba(168,156,130,.6)", 492 + i * 48, 674, 26, 3);
    ctx.strokeStyle = "rgba(180,170,150,.5)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(500, 632); ctx.lineTo(700, 632); ctx.stroke();
    if (busyH) {
      // göbek taşında yüzüstü uzanan biri; peştemalli tellak keseyle sırtını keseler
      lyingBather(ctx, 764, 640, 330, t, { flip: true, pest: "#2f6a8a", skin: ME.skin, sac: ME.sac });
      const sc = Math.sin(t * 3.2), kx = 640 + sc * 36, ky = 594 + Math.abs(sc) * 3;
      const tx = 840, ty = 716, ts = 240, td = -1;
      bather(ctx, tx, ty, ts, { t, dir: td, bend: 0.62, front: [(kx - tx) * td / ts, (ky - ty) / ts], back: [(kx + 40 - tx) * td / ts, (ky + 6 - ty) / ts], frontPose: "fist", backPose: "open", kese: true, pest: "#7a2a5a", pest2: "#f0d890", beard: "#2a1a10", seed: 1, towel: true, skin: "#c8946a" });
      // keselenen sırtta köpük izi
      for (let j = 0; j < 4; j++) E(ctx, "rgba(255,255,255,.55)", 606 + j * 22 + Math.sin(t + j) * 4, 590 + (j % 2) * 4, 8, 3);
    }
    // buhar
    if (open) for (let i = 0; i < 10; i++) { const k = (t * 0.06 + rnd(i)) % 1; E(ctx, `rgba(255,255,255,${0.16 * Math.sin(k * Math.PI)})`, 120 + rnd(i + 9) * 960 + Math.sin(t * 0.5 + i) * 30, 700 - k * 520, 90 + k * 80, 40 + k * 30); }
  };

  // kavanoz etiketleri: dönemin eczanesinde bulunan deva adları
  const DEVA = [_t("Tiryak"), _t("Ravend"), _t("Sinameki"), _t("Zencefil"), _t("Çörekotu"), _t("Hindiba"), _t("Anason"), _t("Kantaron"), _t("Ebegümeci"), _t("Ihlamur"), _t("Meyan"), _t("Afyon"), _t("Kekik"), _t("Adaçayı"), _t("Mürver"), _t("Ödağacı"), _t("Mersin"), _t("Sakız"), _t("Gülyağı"), _t("Papatya"), _t("Rezene"), _t("Biberiye"), _t("Kafur"), _t("Macun")];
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
        R(ctx, "rgba(240,236,226,.9)", x, y - hgt, 40, hgt, "#b8ae98"); R(ctx, col, x + 4, y - hgt * 0.7, 32, hgt * 0.66); R(ctx, "#8a5a36", x - 2, y - hgt - 8, 44, 10, "#4a2c18");
        const nm = DEVA[(i + r * 6 + (x0 > 400 ? 18 : 0)) % DEVA.length];   // etikete sığmayan ad küçülür
        R(ctx, "#f6efdc", x + 1, y - hgt * 0.52, 38, 14, "#8a6a3a"); ctx.fillStyle = "#3a2414"; ctx.font = "600 8.5px Spectral, Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(nm, x + 20, y - hgt * 0.52 + 7.5, 35); }
    }
    // asılı ot demetleri
    R(ctx, "#5a3a20", 0, 70, 1200, 10);
    for (let i = 0; i < 9; i++) { const x = 70 + i * 132, sw = Math.sin(t * 0.8 + i) * 3; ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 80); ctx.lineTo(x + sw, 104); ctx.stroke();
      for (let j = -3; j <= 3; j++) { ctx.strokeStyle = i % 2 ? "#6a8a3a" : "#8a9a4a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sw, 104); ctx.lineTo(x + sw + j * 6, 150 + Math.abs(j) * -4); ctx.stroke(); } }
    tileBand(ctx, 500, 40);
    R(ctx, "#7a5a3a", 0, 540, 1200, 260); ctx.strokeStyle = "rgba(40,24,10,.3)"; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, 580 + i * 50); ctx.lineTo(1200, 580 + i * 50); ctx.stroke(); }
    // sedirler ve hastalar
    lying(ctx, 40, 640, 380, t, { quilt: "#7a2a3a", seed: 0, beard: "#5a4a3a" });
    lying(ctx, 850, 640, 340, t, { quilt: "#2f4a6e", seed: 2, cap: "#a8452f" });
    // ortada masa, havan, şişeler
    R(ctx, "#6a4026", 640, 600, 200, 16, "#3a2414"); R(ctx, "#5a3a20", 656, 616, 12, 100); R(ctx, "#5a3a20", 812, 616, 12, 100);
    poly(ctx, "#b08a3a", [[680, 600], [720, 600], [714, 576], [686, 576]], "#6a4a1a"); R(ctx, "#7a5a3a", 694, 560, 6, 20);   // havan, tokmağı içinde
    E(ctx, "#4a7a5a", 810, 584, 12, 16); R(ctx, "#4a7a5a", 806, 562, 8, 10); E(ctx, "#8a6a3a", 790, 592, 12, 8); E(ctx, "#5a8a3a", 790, 588, 9, 4); E(ctx, "#a8452f", 668, 588, 10, 12);
    // hekim: sol elinde kâse, sağ elindeki kaşıkla karıştırır; arada kavanozdan bir tutam ot atar, şişeden şurup döker, yine karıştırır
    if (c.awake && !c.o.quiet) {
      if (SAHNE.kim !== "hekim") {   // hekim öne gelip konuşuyorsa burada bir daha çizilmez
      const P = 9, ph = (t % P) / P, bx = 742, by = 586;   // kâsenin yeri (masanın üstünde, göğüs önünde)
      let hand, act = "stir";
      if (ph > 0.55 && ph < 0.7) { act = "herb"; const u = (ph - 0.55) / 0.15, k = Math.sin(u * Math.PI); hand = [bx + 48 * k, by - 28 - 8 * k]; }
      else if (ph > 0.72 && ph < 0.88) { act = "pour"; const u = (ph - 0.72) / 0.16; hand = [bx + 24, by - 44 - Math.sin(u * Math.PI) * 6]; }
      else { const a2 = t * 4; hand = [bx + Math.cos(a2) * 14, by - 22 + Math.sin(a2) * 4]; }
      person(ctx, 640, 720, 300, { act: "stand", t, dir: 1, robe: "#2f4a3a", inner: "#e8e0cc", trim: "#e8e0cc", sash: "#c9a24a", hat: "sarik", rank: "alim", beard: "#d8d0c0",
        armTo: [(hand[0] - 640) / 300, (hand[1] - 720) / 300], backTo: [(bx - 30 - 640) / 300, (by + 6 - 720) / 300], backPose: "fist" });
      // kâse (sol elde): bakır, içinde koyu şurup
      ctx.fillStyle = "#b8683a"; ctx.beginPath(); ctx.moveTo(bx - 34, by - 8); ctx.quadraticCurveTo(bx, by + 30, bx + 34, by - 8); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#7a3a1a"; ctx.lineWidth = 2; ctx.stroke();
      E(ctx, "#d88a54", bx, by - 8, 34, 7); E(ctx, act === "pour" || ph > 0.88 ? "#8a3a4a" : "#6a5a2a", bx, by - 8, 28, 5);
      if (act === "stir") { ctx.strokeStyle = "#c9b890"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(hand[0] + 2, hand[1] - 4); ctx.lineTo(bx + (hand[0] - bx) * 0.3, by - 6); ctx.stroke(); for (let i = 0; i < 3; i++) { const a3 = t * 4 + i * 2; E(ctx, "rgba(255,240,200,.5)", bx + Math.cos(a3) * 16, by - 8 + Math.sin(a3) * 3, 3, 1.5); } }
      if (act === "herb") { const u = (ph - 0.55) / 0.15; if (u > 0.5) for (let i = 0; i < 6; i++) { const k2 = ((t * 2 + i / 6) % 1); E(ctx, "#5a8a3a", hand[0] - 6 + i * 3 - k2 * 10, hand[1] + 8 + k2 * (by - hand[1] - 14), 2.5, 1.5); } E(ctx, "#5a8a3a", hand[0], hand[1] + 2, 6, 4); }
      if (act === "pour") { ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(-2.1); ctx.fillStyle = "rgba(120,40,60,.85)"; ctx.beginPath(); ctx.ellipse(0, 0, 8, 14, 0, 0, TAU); ctx.fill(); R(ctx, "#6a3a2a", -3, -22, 6, 10); ctx.restore(); ctx.strokeStyle = "rgba(120,40,60,.85)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hand[0] - 16, hand[1] - 6); ctx.quadraticCurveTo(hand[0] - 20, hand[1] + 12, bx + 4, by - 8); ctx.stroke(); }
      }
      // ziyaretçiler: soldaki hastanın başucunda oturan bir kadın, sağdakinin yanında ayakta bir adam elinde çorba tası
      if (!c.kv || c.kv.ziyaret) {   // ziyaret gündüzdür; gece hastaların yanında yalnız hekim kalır
      seated(ctx, 330, 782, 230, { robe: "#5a3a6a", hat: "yasmak", veil: "#efe6d6", t, talk: true, seed: 7, dir: -1, cushion: "#a8452f" });
      person(ctx, 1100, 785, 300, { act: "stand", t: t + 2, dir: -1, robe: "#6a4a2a", hat: "sarik", beard: "#3a2a1a", seed: 9, armTo: [0.16, -0.5] });
      ctx.fillStyle = "#c97a4a"; ctx.beginPath(); ctx.moveTo(1100 - 0.17 * 300 - 20, 785 - 0.53 * 300 - 6); ctx.quadraticCurveTo(1100 - 0.17 * 300, 785 - 0.53 * 300 + 14, 1100 - 0.17 * 300 + 20, 785 - 0.53 * 300 - 6); ctx.closePath(); ctx.fill();
      smoke(ctx, 1100 - 0.17 * 300, 785 - 0.53 * 300 - 14, 12, t, 0.2);
      }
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
    // yan duvarlarda raflar: üst üste seladon ve mavi-beyaz Çin tabakları, bakır sahanlar; askıda soğan ve sarımsak dizileri
    for (const x0 of [14, 1046]) {
      for (let r = 0; r < 3; r++) {
        const y = 250 + r * 90; R(ctx, "#5a3a20", x0, y, 140, 8, "#2a1a0a");
        for (let i = 0; i < 3; i++) { const px = x0 + 24 + i * 46, kind = (i + r + (x0 > 600 ? 1 : 0)) % 3;
          for (let k = 0; k < 4; k++) { const col = kind === 0 ? "#a8c8b0" : kind === 1 ? "#f2f2f4" : "#c87a44"; E(ctx, col, px, y - 4 - k * 6, 20, 4); ctx.strokeStyle = kind === 1 ? "#2a5a9a" : "rgba(0,0,0,.25)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(px, y - 4 - k * 6, 20, 4, 0, 0, TAU); ctx.stroke(); }
        }
      }
      for (let i = 0; i < 2; i++) { const sx = x0 + 40 + i * 60, sw = Math.sin(t * 0.6 + i + x0) * 2; ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, 132); ctx.lineTo(sx + sw, 220); ctx.stroke();
        for (let k = 0; k < 6; k++) E(ctx, i ? "#efe6d8" : "#b8743a", sx + sw * k / 6 + (k % 2 ? 5 : -5), 146 + k * 12, 7, 6); }
    }
    tileBand(ctx, 500, 40);
    R(ctx, "#8a7056", 0, 540, 1200, 260); ctx.strokeStyle = "rgba(40,24,10,.25)"; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, 580 + i * 50); ctx.lineTo(1200, 580 + i * 50); ctx.stroke(); }
    // solda tezgâh: pideler, hamur, oklava; sağda un çuvalları
    R(ctx, "#7a4a2a", 40, 610, 300, 22, "#3a2414"); R(ctx, "#5a3a20", 56, 632, 14, 110); R(ctx, "#5a3a20", 310, 632, 14, 110);
    for (let i = 0; i < 3; i++) { E(ctx, "#d8a860", 90 + i * 70, 602, 30, 10); E(ctx, "#e8c078", 90 + i * 70, 598, 24, 6); }
    E(ctx, "#f0e6cc", 280, 604, 36, 8);
    // çuvallar: ağzı kıvrık, adı yazılı; önlerine dökülmüş tane
    [[1000, _t("Pirinç"), "#f4efe4"], [1056, _t("Bulgur"), "#c8a060"], [1112, _t("Mercimek"), "#c8582a"], [944, _t("Un"), "#f8f4ec"]].forEach(([x, nm, gr], i) => {
      ctx.fillStyle = "#e0d2b0"; ctx.beginPath(); ctx.moveTo(x - 26, 720); ctx.quadraticCurveTo(x - 32, 650, x - 20, 636); ctx.lineTo(x + 20, 636); ctx.quadraticCurveTo(x + 32, 650, x + 26, 720); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#9a8a6a"; ctx.lineWidth = 2; ctx.stroke();
      E(ctx, "#d4c4a0", x, 636, 22, 6); E(ctx, gr, x, 634, 16, 4);
      R(ctx, "#f6efdc", x - 22, 668, 44, 14, "#8a6a3a"); ctx.fillStyle = "#3a2414"; ctx.font = "600 9px Spectral, Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(nm, x, 675.5);
      for (let k = 0; k < 9; k++) E(ctx, gr, x - 16 + rnd(k + i * 9) * 40, 724 + rnd(k + 3 + i) * 10, 2.4, 1.6);
    });
    if (busy && hot) {
      // aşçıbaşı ortadaki kazanı uzun kepçeyle karıştırır
      if (SAHNE.kim !== "asci") { const a = t * 1.6, hxp = 600 + Math.cos(a) * 34, hyp = 372 + Math.sin(a) * 6, gx = 600 + Math.cos(a) * 14, gy = 500 + Math.sin(a) * 4;   // el omuz hizasında, uzun sapı kazana uzanır
      person(ctx, 520, 760, 330, { act: "stand", t, dir: 1, robe: "#efe8dc", inner: "#d8ccb4", trim: "#a8452f", sash: "#a8452f", hat: "kavuk", hatColor: "#efe8dc", beard: "#3a2a1a", armTo: [(gx - 520) / 330, (gy - 760) / 330], elbowTo: [0.2, -0.6] });
      ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(gx - 8, gy + 14); ctx.lineTo(hxp + 10, hyp + 8); ctx.stroke(); E(ctx, "#b86a3a", hxp + 14, hyp + 6, 12, 6); }
      // çırak tezgâhta hamur açar
      person(ctx, 190, 760, 250, { act: "bend", t: t * 1.6, dir: 1, armTo: [0.27 + Math.sin(t * 3) * 0.035, -0.6], backTo: [0.17 + Math.sin(t * 3 + 0.8) * 0.035, -0.6], robe: "#8a6a4a", inner: "#efe3c8", hat: "takke", hatColor: "#efe8dc", sash: "#5a3a20", seed: 2 });
      // tepsi taşıyan aşçı gidip gelir
      const v = t * 0.045;
      person(ctx, ping(v, 700, 960), 780, 280, { act: "carry", t, dir: pdir(v), amp: pamp(v), robe: "#e4dccc", inner: "#c8bca4", hat: "takke", hatColor: "#efe8dc", sash: "#7a3a2a", item: "#c9a24a", beard: "#6a4a2a", seed: 3 });
    }
  };

  // ---------- selamlık: divanhanenin kapısı, sorguçlu muhafızlar, yanda rahlesinde kâtip
  // Divan: selamlığın meclis odası. Başköşede baban (yoksa kethüda), yanında sen; iki yanda sedirde kethüda, kadı, alaybeyi, subaşı;
  // önde kâtip rahlesinde. Hepsi aynı ölçekte oturur; konuşanın başında söz balonu belirir.
  const DV = {
    bayram: { robe: "#5a2a3a", rank: "vezir", beard: "#7a6a5a", name: _t("Kethüda") },
    kadi: { robe: "#2a3a5a", rank: "alim", beard: "#d8d0c0", name: _t("Kadı"), inner: "#efe8d8" },
    alaybey: { robe: "#7a2a1e", rank: "aga", beard: "#2a1a10", name: _t("Alaybeyi") },
    subasi: { robe: "#3a4a2a", rank: "aga", beard: "#4a3020", name: _t("Subaşı") },
    katip: { robe: "#24325a", rank: "alim", beard: "#14100c", name: _t("Kâtip") },
  };
  function divanRoom(c, dv) {
    const { ctx, t } = c, s = 150;
    R(ctx, "#ece0c4", 0, 0, 1200, 520); R(ctx, "#7a1f2b", 0, 30, 1200, 24); for (let x = 20; x < 1200; x += 40) E(ctx, "#c9a24a", x, 42, 4, 4);
    // kubbeye geçiş kemerleri ve pencereler (kafesli)
    for (const x0 of [90, 330, 750, 990]) {
      ctx.fillStyle = "#2a1a14"; ctx.beginPath(); archPath(ctx, x0, x0 + 120, 130, 170, 330); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.beginPath(); archPath(ctx, x0, x0 + 120, 130, 170, 330); ctx.clip(); ctx.fillStyle = `rgba(255,236,190,${0.3 + 0.4 * c.day})`; ctx.fillRect(x0, 130, 120, 200);
      ctx.strokeStyle = "#6a4026"; ctx.lineWidth = 2; for (let i = -8; i < 10; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 16, 130); ctx.lineTo(x0 + i * 16 + 200, 330); ctx.moveTo(x0 + i * 16 + 200, 130); ctx.lineTo(x0 + i * 16, 330); ctx.stroke(); } ctx.restore();
    }
    // başköşenin üstünde hat levhası: "Adalet mülkün temelidir"
    R(ctx, "#c9a24a", 500, 120, 200, 90); R(ctx, "#1f4a3a", 508, 128, 184, 74);
    hat(ctx, "adl", 600, 165, 164, 50);
    tileBand(ctx, 340, 36);
    // duvar boyu sedir: kırmızı örtü, yaslanma yastıkları
    R(ctx, "#7a1f2b", 0, 470, 1200, 60, "#4a0a14"); R(ctx, "#c9a24a", 0, 470, 1200, 5);
    for (let x = 6; x < 1200; x += 100) { ctx.fillStyle = ["#2f5a4a", "#c9a24a", "#3a4a7a", "#a8452f"][Math.floor(x / 100) % 4]; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, 380, 88, 94, 16) : ctx.rect(x, 380, 88, 94); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 2; ctx.stroke(); E(ctx, "#E8C27A", x + 44, 427, 8, 12); }
    R(ctx, "#6a4026", 0, 530, 1200, 270); rug(ctx, 60, 560, 1080, 240, "#7a1f2b");
    // oturanlar: başköşe ortada; sağında sen; iki yanda üyeler
    const pres = dv.pres === "baba" ? "baba" : "bayram";
    const seats = [[600, pres], [740, "sen"], [440, pres === "baba" ? "bayram" : null], [300, "kadi"], [880, "alaybey"], [1020, "subasi"]];
    const pos = {};
    for (const [x, id] of seats) {
      if (!id) { E(ctx, "#a8452f", x, 528, 62, 14); continue; }
      const sz = id === pres ? s * 1.12 : s;
      pos[id] = [x, 528 - sz * 1.05];
      if (id === "sen") { me(ctx, x, 528, sz, t, { talk: dv.talk === "sen", dir: -1, seed: 5.1, cushion: "#c9a24a" }); continue; }
      if (id === "baba") { seated(ctx, x, 528, sz, { robe: "#7a1f2b", trim: "#E8C27A", rank: "padisah", beard: "#a8562e", brow: "#8a4a26", eye: "#5a7488", beardLen: 1.2, t, talk: dv.talk === "baba", seed: 2.6, dir: 1, cushion: "#2f5a4a" }); continue; }
      const L = DV[id];
      seated(ctx, x, 528, sz, { robe: L.robe, inner: L.inner, trim: "#c9a24a", rank: L.rank, beard: L.beard, t, talk: dv.talk === id, say: dv.talk === id ? undefined : false, seed: x * 0.01, dir: x < 600 ? 1 : -1, cushion: "#a8452f" });
    }
    // kâtip önde, sol köşede rahlesiyle; defter açık
    seated(ctx, 210, 700, s * 1.05, { robe: DV.katip.robe, inner: "#efe3c8", trim: "#c9a24a", rank: "alim", beard: DV.katip.beard, brow: "#14100c", eye: "#1a1210", t, pose: "read", dir: 1, seed: 3, cushion: "#2f5a4a", talk: dv.talk === "katip" });
    pos.katip = [210, 700 - s * 1.1];
    const rx = 300, ry = 706; ctx.strokeStyle = "#6b3f22"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(rx - 26, ry); ctx.lineTo(rx + 24, ry - 40); ctx.moveTo(rx + 26, ry); ctx.lineTo(rx - 24, ry - 40); ctx.stroke();
    poly(ctx, "#f3e6c4", [[rx - 38, ry - 38], [rx, ry - 30], [rx + 38, ry - 38], [rx + 34, ry - 52], [rx, ry - 44], [rx - 34, ry - 52]], "#8a6a3a");
    // arzuhal sahibi köylü, ortada ayakta, elinde dilekçe; kapı yanında çavuş
    person(ctx, 640, 770, 210, { act: "stand", t, dir: -1, robe: "#7a6a4a", hat: "takke", beard: "#5a4a3a", seed: 11, armTo: [0.16, -0.52] });
    R(ctx, "#f4ecd8", 640 - 0.16 * 210 - 12, 770 - 0.52 * 210 - 14, 22, 16, "#b8a47a");
    person(ctx, 1100, 780, 220, { act: "stand", t, dir: -1, robe: "#2c4f7c", inner: "#e8dcc0", trim: "#c9a24a", sash: "#c9a24a", hat: "bork", plume: "#f4efe4", beard: "#2a1a12", seed: 4 });
    // konuşanın başında söz balonu
    const tk = dv.talk && pos[dv.talk];
    if (tk) { const [bx, by] = tk, k = 0.5 + 0.5 * Math.sin(t * 3); ctx.fillStyle = "rgba(250,244,230,.95)"; ctx.beginPath(); ctx.ellipse(bx, by - 26, 26, 16, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx - 4, by - 12); ctx.lineTo(bx + 4, by - 12); ctx.lineTo(bx, by - 2); ctx.fill();
      for (let i = 0; i < 3; i++) E(ctx, `rgba(60,40,30,${0.4 + 0.5 * ((Math.floor(t * 3) + i) % 3 === 0 ? 1 : 0)})`, bx - 10 + i * 10, by - 26, 3.4, 3.4); }
  }
  // aralık kapıdan görünen divanhane: halı yolu, sütunlar, dipte baban
  const babaUzakta = (ctx, t) => {
    ctx.fillStyle = "#3a1218"; ctx.fillRect(456, 176, 288, 384); ctx.fillStyle = "#5a1f26"; ctx.fillRect(520, 230, 160, 250); ctx.fillStyle = "#1f567c"; ctx.fillRect(520, 390, 160, 90);
    ctx.fillStyle = "#33190f"; ctx.beginPath(); ctx.moveTo(520, 480); ctx.lineTo(680, 480); ctx.lineTo(756, 562); ctx.lineTo(444, 562); ctx.fill(); ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.moveTo(570, 480); ctx.lineTo(630, 480); ctx.lineTo(664, 562); ctx.lineTo(536, 562); ctx.fill(); ctx.fillStyle = "#8a1f2b"; ctx.beginPath(); ctx.moveTo(574, 480); ctx.lineTo(626, 480); ctx.lineTo(657, 562); ctx.lineTo(543, 562); ctx.fill();
    const g = ctx.createRadialGradient(600, 400, 4, 600, 400, 130); g.addColorStop(0, "rgba(255,190,100,.75)"); g.addColorStop(1, "rgba(255,150,60,0)"); ctx.fillStyle = g; ctx.fillRect(456, 270, 288, 260);
    ctx.fillStyle = "#e3bd5c"; ctx.beginPath(); ctx.moveTo(538, 322); ctx.quadraticCurveTo(560, 284, 600, 270); ctx.quadraticCurveTo(640, 284, 662, 322); ctx.fill(); for (const x of [540, 656]) ctx.fillRect(x, 320, 5, 160);
    seated(ctx, 600, 478, 128, { kim: "baba", robe: "#7a1f2b", trim: "#E8C27A", rank: "padisah", beard: "#a8562e", beardLen: 1.2, t, seed: 2.6, dir: 0, cushion: "#a8402c" });
    for (const x of [488, 712]) { ctx.fillStyle = "#6a2c2c"; ctx.fillRect(x - 13, 200, 26, 340); ctx.fillStyle = "#b8893a"; ctx.fillRect(x - 18, 526, 36, 14); ctx.fillRect(x - 17, 226, 34, 9); const f = Math.sin(t * 9 + x) * 2; ctx.fillStyle = "#ffb43a"; ctx.beginPath(); ctx.ellipse(x + (x < 600 ? 30 : -30) + f * 0.4, 400, 4, 9, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#b8893a"; ctx.fillRect(x + (x < 600 ? 28 : -32), 410, 4, 130); }
  };
  SC.baba = c => {
    const { ctx, t } = c, ic = !!(H.hooks && H.hooks.babaIceride && H.hooks.babaIceride()), open = ic || !!c.o.open;
    if (H.hooks && H.hooks.divan) return divanRoom(c, H.hooks.divan);
    c.o.bg ? c.o.bg(c) : R(ctx, "#5a1a24", 0, 0, 1200, 560);
    // yanlarda kafesli pencereler
    for (const x0 of [70, 930]) {
      ctx.fillStyle = "#2a1a14"; ctx.beginPath(); archPath(ctx, x0, x0 + 200, 180, 240, 420); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 4; ctx.stroke();
      ctx.save(); ctx.beginPath(); archPath(ctx, x0, x0 + 200, 180, 240, 420); ctx.clip(); ctx.fillStyle = `rgba(255,236,190,${0.25 + 0.35 * c.day})`; ctx.fillRect(x0, 180, 200, 240);
      ctx.strokeStyle = "#6a4026"; ctx.lineWidth = 3; for (let i = -10; i < 12; i++) { ctx.beginPath(); ctx.moveTo(x0 + i * 22, 180); ctx.lineTo(x0 + i * 22 + 240, 420); ctx.moveTo(x0 + i * 22 + 240, 180); ctx.lineTo(x0 + i * 22, 420); ctx.stroke(); } ctx.restore();
    }
    // büyük çift kanatlı kapı
    ctx.fillStyle = "#c9a24a"; ctx.beginPath(); archPath(ctx, 440, 760, 160, 250, 560); ctx.closePath(); ctx.fill();
    ctx.fillStyle = open ? "#2a120c" : "#4a2a18"; ctx.beginPath(); archPath(ctx, 456, 744, 176, 258, 560); ctx.closePath(); ctx.fill();
    if (open) { ctx.save(); ctx.beginPath(); archPath(ctx, 456, 744, 176, 258, 560); ctx.clip(); const g = ctx.createRadialGradient(600, 420, 20, 600, 420, 260); g.addColorStop(0, "rgba(255,210,140,.35)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(456, 176, 288, 384); if (ic) babaUzakta(ctx, t); ctx.restore(); }
    else {
      ctx.strokeStyle = "#2a160c"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(600, 186); ctx.lineTo(600, 560); ctx.stroke();
      for (const x of [480, 620]) for (let r = 0; r < 3; r++) { ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2; ctx.strokeRect(x + 8, 290 + r * 88, 104, 72); }
      E(ctx, "#E8C27A", 584, 420, 8, 8); E(ctx, "#E8C27A", 616, 420, 8, 8);
    }
    if (c.o.front) c.o.front(c);
    R(ctx, "#6a4026", 0, 560, 1200, 240); ctx.strokeStyle = "rgba(30,14,6,.3)"; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(0, 600 + i * 46); ctx.lineTo(1200, 600 + i * 46); ctx.stroke(); }
    rug(ctx, 380, 600, 440, 200, "#7a1f2b");
    // kâtip: sol duvar dibinde kendi sedirinde, önünde rahlesi; divit, kâğıt tomarları yanında
    if (c.awake && !c.o.quiet) {
      // alçak sedir: duvara dayalı, minderli; arkada yastıklar. Kâtip minderinde, rahlesi ve dividi sedirin üstünde
      ctx.save(); ctx.translate(58, 0);   // yatay telefonda kenarda kesilmesin
      E(ctx, "rgba(0,0,0,.25)", 160, 650, 140, 12);
      R(ctx, "#4a2c18", 30, 612, 262, 36, "#2a160a"); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2; ctx.strokeRect(40, 620, 242, 20);
      R(ctx, "#7a1f2b", 34, 596, 254, 20, "#4a1018");
      for (let i = 0; i < 4; i++) { const bx = 38 + i * 62; R(ctx, "#a8402c", bx, 544, 58, 54, "#5a1a10"); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2; ctx.strokeRect(bx + 7, 551, 44, 40); E(ctx, "#c9a24a", bx + 29, 571, 5, 5); }
      seated(ctx, 118, 612, 215, { kim: "katip", robe: "#24325a", inner: "#efe3c8", trim: "#c9a24a", hat: "sarik", t, pose: "read", dir: 1, seed: 3, beard: "#14100c", brow: "#14100c", eye: "#1a1210", cushion: "#2f5a4a" });
      // sedirin üstünde alçak rahle, açık defter
      const rx = 212, ry = 604;
      ctx.strokeStyle = "#6b3f22"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(rx - 26, ry); ctx.lineTo(rx + 24, ry - 40); ctx.moveTo(rx + 26, ry); ctx.lineTo(rx - 24, ry - 40); ctx.stroke();
      poly(ctx, "#f3e6c4", [[rx - 38, ry - 38], [rx, ry - 30], [rx + 38, ry - 38], [rx + 34, ry - 52], [rx, ry - 44], [rx - 34, ry - 52]], "#8a6a3a");
      ctx.strokeStyle = "rgba(40,30,20,.45)"; ctx.lineWidth = 1.2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(rx - 28, ry - 45 + i * 4); ctx.lineTo(rx - 6, ry - 40 + i * 4); ctx.stroke(); }
      if (c.day < 0.5) { R(ctx, "#c9a24a", 54, 588, 16, 6); R(ctx, "#efe6d6", 58, 562, 8, 27); E(ctx, `rgba(255,214,130,${flicker(t, 5)})`, 62, 555, 5, 9); c.lamps.push([120, 556, 170]); }   // akşam mumla yazar
      // divit ve dürülü kâğıtlar
      ctx.save(); ctx.translate(244, 596); ctx.rotate(-0.08); R(ctx, "#2a1a10", 0, -6, 36, 8, "#c9a24a"); E(ctx, "#1a1208", 6, -8, 5, 4); ctx.restore();
      for (let i = 0; i < 2; i++) { const kx = 244 + i * 12, ky = 604 - i * 3; R(ctx, "#efe6cf", kx, ky - 5, 34, 10, "#b8a47a"); E(ctx, "#e4d8b8", kx + 34, ky, 5, 5); }
      ctx.restore();
      // kâtibin çırağı Yahya: yerde minderinde, dizinde kâğıt; ustasından genç ve küçük
      const ca = S.w && S.w.arcs && S.w.arcs.casus;
      if ((!c.kv || c.kv.yahya) && !(ca && ca.st >= 4 && (ca.son === "teslim" || ca.nasil === "kacti"))) {
        E(ctx, "rgba(0,0,0,.22)", 236, 752, 62, 10);
        seated(ctx, 236, 750, 165, { kim: "yahya", robe: "#5a4a6a", inner: "#e8e0cc", trim: "#a8885a", hat: "takke", hatColor: "#efe8dc", skin: "#e0b090", t, pose: "read", dir: -1, seed: 7, cushion: "#a8402c" });
      }
    }
    // muhafızlar: börklü, sorguçlu, ellerinde teber
        for (const [x, d] of [[380, 1], [820, -1]]) {
      person(ctx, x, 720, 320, { act: "stand", t: t + (d < 0 ? 1.7 : 0), dir: d, robe: "#2c4f7c", inner: "#e8dcc0", trim: "#c9a24a", sash: "#c9a24a", hat: "bork", plume: "#f4efe4", beard: "#2a1a12", seed: x, armTo: [0.19, -0.53], elbowTo: [0.145, -0.63], teber: true, scan: true, shoe: "#5a2a18" });
    }
  };
}
