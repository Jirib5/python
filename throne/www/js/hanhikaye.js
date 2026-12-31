// hanhikaye.js (2.71): kervansarayda anlatılanlar dumanda belirir. Altı haber, beş Nasreddin Hoca hikâyesi: her biri −124…124 × −58…58 birimlik küçük bir resim.
// hikaye(c, ad, x, y, k, a): duman bulutunun içindeki resim; ortası (x, y), boyu k katı, görünürlüğü a. Atlılar ve kervan yürür (kareleri bir kez çizilir), ötekiler durur.
import * as M from "./mimari.js";
import { person } from "./life.js";
import { seated } from "./oturan.js";
import { cadir, sancakCiz, tugCiz } from "./cadirart.js";
import { kalyon } from "./gemi.js";
import { deveCiz, DEVE_TUY } from "./deve.js";
import { gallopHorse } from "./anim.js";
import { siradan } from "./atcins.js";
import { SADE_TAKIM } from "./binici.js";
import { uzakSirt, koy, deniz, sirt } from "./acikart.js";
import { hurma } from "./agacart.js";
import { ev } from "./evler.js";
import { esek } from "./carsihalk.js";
import { katli } from "./carsimal.js";
import { pof } from "./filmkit.js";
import { dongu } from "./katman.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, koyu, acik, rs } = M, TAU = Math.PI * 2;
const gok = (c, a, b, y = 14) => kut(c, dusey(c, -60, y, a, b), -128, -62, 256, y + 63), yerr = (c, y, a, b) => kut(c, dusey(c, y, 60, a, b), -128, y, 256, 62 - y);
const ot = (c, y0, y1, r, n = 60, toh = 1) => { for (let i = 0; i < n; i++) { const x = -126 + rs(i * 7 + toh) * 252, y = y0 + rs(i * 3 + toh) * (y1 - y0); cizgi(c, r, 0.8, [x, y], [x + (rs(i) - 0.5) * 3, y - 1.6 - rs(i * 5) * 2]); } };
const adam = (c, x, y, s, o) => person(c, x, y, s, { act: "stand", t: 0, sade: true, kal: true, ...o }), otur = (c, x, y, s, o) => seated(c, x, y, s, { t: 0.4, cushion: false, kal: true, ...o });
const HOCA = { robe: "#3f6a4a", trim: "#c9b07a", inner: "#efe6d2", hat: "sarik", rank: "alim", beard: "#ece6da", beardLen: 1.1, skin: "#dcae88", seed: 7 };
const duvarOda = (c, r, y = 26) => { M.siva(c, -128, -62, 256, y + 62, r, 1.1, 3); kut(c, "rgba(60,30,12,.34)", -128, y - 5, 256, 5); kut(c, dusey(c, -62, -30, "rgba(40,18,8,.4)", "rgba(40,18,8,0)"), -128, -62, 256, 32); M.tahta(c, -128, y, 256, 62 - y, "#9a7044", 7, { toh: 3 }); };
const kapiK = (c, x, y, w, h, r = "#6a4224") => { kut(c, "#e6d8b8", x - w / 2 - 3, y - h - 3, w + 6, h + 3); M.tahta(c, x - w / 2, y - h, w, h, r, w / 4, { dik: 1, uzun: 1, toh: 2 }); oval(c, "#d8b45a", x + w * 0.3, y - h * 0.46, 1.3); };
const pencereK = (c, x, y, w, h) => { kut(c, "#e9dcbc", x - w / 2 - 3, y - 3, w + 6, h + 6); kut(c, dusey(c, y, y + h, "#8fc0dc", "#e6efe0"), x - w / 2, y, w, h); M.kafes(c, x - w / 2, y, w, h, { adim: 4 }); };

const R = {
  // Zigetvar önü: suyun ortasındaki kale, ovada ordunun çadırları, topların dumanı
  haber0: [1, 0, c => {
    gok(c, "#c3a487", "#f3dfb6"); uzakSirt(c, "yaz", -128, 128, 2, 13, 2); kut(c, dusey(c, 0, 17, "#a3c0c4", "#6d94a4"), -128, 0, 256, 18);
    const sur = (x, y, w, h, r) => { M.tasDuvar(c, x, y - h, w, h, r, 4, Math.round(x + 200)); kut(c, yatay(c, x, x + w, "rgba(255,244,214,.24)", "rgba(40,20,8,.36)"), x, y - h, w, h); for (let i = 0; i < w / 5 - 0.4; i++) kut(c, koyu(r, 0.05), x + 0.6 + i * 5, y - h - 3.2, 3, 3.6); };
    sur(44, -4, 26, 26, "#bfa97e"); cokgen(c, dusey(c, -44, -31, "#8a4a36", "#6a3426"), [[41, -31], [73, -31], [66, -44], [48, -44]]); sur(20, 9, 74, 17, "#c9b58c"); for (const x of [10, 49, 88]) { oval(c, "rgba(30,50,60,.4)", x + 8, 13.6, 13, 3); sur(x, 13, 17, 26, "#d2bf96"); for (let i = 0; i < 3; i++) kut(c, "#3a2a1c", x + 7, -8 + i * 6, 2, 3); }
    for (const [x, y, r, a] of [[-6, 6, 13, 0.85], [12, 0, 10, 0.6], [112, 2, 13, 0.7], [60, -8, 9, 0.5]]) pof(c, x, y, r, a); yerr(c, 16, "#bfa468", "#8d7443"); ot(c, 20, 56, "rgba(96,104,48,.6)", 70); kut(c, dusey(c, 15, 21, "#8a7446", "#bfa468"), -128, 15, 256, 5);
    for (const [x, y, s, a, b] of [[104, 34, 28, "#efe4c8", "#3f6a4a"], [66, 31, 24, "#efe4c8", "#a8872e"], [-22, 32, 26, "#efe4c8", "#4a6a8a"], [86, 50, 36, "#f0e6cf", "#a8323c"], [-108, 40, 36, "#f0e6cf", "#a8323c"], [-62, 50, 50, "#a8303a", "#7a1f2b"]]) cadir(c, x, y, s, { a, b, ...(s === 50 ? { sacak: "#d8b45a" } : null) });
    sancakCiz(c, -88, 54, 48, 1.1); tugCiz(c, -34, 54, 40, 1); for (const [x, y, d] of [[0, 52, 1], [18, 55, 1], [36, 52, 1]]) { adam(c, x, y, 31, { hat: "bork", robe: ["#2a4a7a", "#7a1f2b", "#2a4a7a"][x / 18], beard: null, biyik: "#2a1a10", dir: d, seed: x + 3, armTo: [0.14, -0.62] }); cizgi(c, "#6a4a2a", 1, [x + 4.4, y], [x + 4.4, y - 38]); cokgen(c, "#c8ccd0", [[x + 3, y - 37], [x + 5.8, y - 37], [x + 4.4, y - 43]]); }
  }],
  // Galata rıhtımı: Venedik gemisi demirde, kumaş topları inmiş; tüccarla Frenk defterin başında
  haber1: [1, 0, c => {
    gok(c, "#8dbcd8", "#eef0dc", 2); sirt(c, x => -3 - 17 * Math.exp(-(((x + 74) / 44) ** 2)), -128, 40, 6, "#9aa56c"); koy(c, "yaz", -76, 1, 9.4, { n: 9, en: 11, cami: false, toh: 3 });
    M.tasDuvar(c, -61, -42, 15, 34, "#cfc0a0", 5, 4); kut(c, yatay(c, -61, -46, "rgba(255,248,224,.3)", "rgba(40,20,8,.4)"), -61, -42, 15, 34); kut(c, "#b8a884", -63, -43, 19, 3); cokgen(c, yatay(c, -63, -44, "#8a94a4", "#4a5466"), [[-63, -43], [-44, -43], [-53.5, -57]]); for (const x of [-59, -54.6, -50.2]) kut(c, "#3a2a1c", x, -39, 2.4, 4);
    deniz(c, "yaz", -128, 128, 2, 60); kalyon(c, 40, 22, 66, 1.3, -1, { sarili: 1 }); kut(c, dusey(c, 40, 62, "#d8c8a2", "#97825a"), -128, 40, 256, 22); for (let i = 0; i < 9; i++) cizgi(c, "rgba(80,56,28,.45)", 0.9, [-128 + i * 30, 40], [-140 + i * 34, 62]); kut(c, "#8a7650", -128, 39, 256, 2.4);
    adam(c, -92, 57, 58, { hat: "takke", hatColor: "#1c1c24", robe: "#2a2a36", inner: "#f4ecdc", trim: "#c9a24a", skin: "#e8c4a8", beard: "#6a4a2a", beardLen: 0.3, dir: 1, armTo: [0.155, -0.56], backTo: [0.05, -0.545] }); c.save(); c.translate(-84.6, 24.4); c.rotate(-0.16); kut(c, "#7a2f1c", -6, -3.6, 13, 9); kut(c, "#f4e8cc", -5, -4.6, 11, 8.4); for (let i = 0; i < 4; i++) cizgi(c, "rgba(60,40,24,.7)", 0.6, [-4, -3 + i * 1.9], [4.6 - (i % 2) * 2, -3 + i * 1.9]); c.restore();
    adam(c, -50, 57, 56, { hat: "sarik", robe: "#5a2a4a", trim: "#e3c06a", beard: "#5a4a3a", beardLen: 0.8, dir: -1, armTo: [0.16, -0.55], backTo: [-0.03, -0.495], frontPose: "open" }); for (let i = 0; i < 4; i++) oval(c, i % 2 ? "#f4d47a" : "#d8a83e", -59 + i * 1.4, 25.6 - i * 0.5, 1.7, 1.2);
    for (const [x, y, i] of [[-16, 58, 0], [-16, 50.6, 3], [-16, 43.2, 5], [16, 58, 1], [16, 50.6, 4], [48, 58, 7]]) katli(c, x, y - 7.4, 30, 7.4, i); M.sandikTahta(c, 100, 58, 34, 20, { renk: "#7a4a24" });
  }],
  // bozkırda koşan Kırım atlıları
  haber2: [8, 0.698, (c, u) => {
    gok(c, "#a9c6d8", "#f4e8c6", 10); uzakSirt(c, "yaz", -128, 128, 10, 9, 5); kut(c, dusey(c, 5, 11, "#a8c8d0", "#7ba6b8"), 34, 5, 96, 6); koy(c, "yaz", 92, 7, 4.6, { n: 6, en: 7, cami: false, toh: 5 }); yerr(c, 10, "#cdbd70", "#97863f");
    for (let i = -1; i < 9; i++) for (const [y, q] of [[18, 26], [34, 42], [52, 64]]) { const x = -128 + i * q * 1 - u * q; cizgi(c, "rgba(108,112,48,.55)", y / 26, [x, y], [x + 1.6, y - y / 9]); cizgi(c, "rgba(108,112,48,.55)", y / 26, [x + q * 0.4, y + 3], [x + q * 0.4 - 2, y + 3 - y / 9]); }
    for (const [x, y, s, n, f, r] of [[56, 30, 40, 4, 0, "#5a3a5a"], [-62, 34, 46, 1, 0.36, "#3f5a4a"], [6, 53, 60, 9, 0.68, "#7a3a26"]]) { for (let i = 0; i < 4; i++) pof(c, x - s * (0.7 + ((u + i * 0.25) % 1) * 0.9), y - 3 - ((u + i * 0.25) % 1) * 7, 7 + ((u + i * 0.25) % 1) * 9, 0.4 * (1 - ((u + i * 0.25) % 1)), "214,190,132"); oval(c, "rgba(50,36,10,.3)", x, y + 1, s * 0.6, s * 0.05); gallopHorse(c, x, y, s, ((u + f) % 1) * 0.698, { dir: 1, ...siradan(n), tack: SADE_TAKIM, rider: { robe: r, trim: "#c9a24a", hat: "kalpak", hatColor: "#3a2a20", beard: "#2a1a10", beardLen: 0.2, skin: "#c98f63" } }); }
  }],
  // Tebriz yolunda ipek kervanı, ardında karlı dağ
  haber3: [10, 2.0944, (c, u) => {
    gok(c, "#94bedc", "#f6ecd2", 12); cokgen(c, dusey(c, -48, 10, "#8f9fb0", "#b9bfae"), [[-60, 12], [-24, -22], [-4, -34], [12, -47], [24, -40], [50, -18], [96, 12]]); cokgen(c, "#f6f9fb", [[-20, -24], [-4, -34], [12, -47], [24, -40], [40, -27], [30, -26], [26, -30], [18, -22], [10, -29], [2, -20], [-6, -25], [-12, -18]]); uzakSirt(c, "yaz", -128, 128, 13, 15, 7); yerr(c, 12, "#d3b87c", "#a5834a"); cokgen(c, "rgba(236,214,164,.7)", [[-128, 40], [128, 36], [128, 54], [-128, 58]]);
    const s = 52, adim = 0.484 * s; for (let i = -1; i < 11; i++) { const x = -128 + (i - u) * adim; oval(c, "#8a7048", x, 58, 3, 1.6); oval(c, "#b59a68", x + 12, 36.5, 2, 1); cizgi(c, "#7a8a44", 1, [x + 6, 60], [x + 5, 56.5]); }
    const X = [-88, -14, 60], y = 52, T = u * 2.0944; X.forEach((x, i) => { oval(c, "rgba(60,36,10,.28)", x, y + 1, s * 0.62, 3.4); const [bx, by] = deveCiz(c, x, y, s, T + i * 0.7, { walk: 1, load: 3, coat: DEVE_TUY[i * 2 % 5], bale: ["#7a2430", "#2f5f4a", "#274a6e"][i], bale2: ["#c9a24a", "#a83a30", "#d8b45a"][i], bell: 1 }); c.strokeStyle = "#6a4a26"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + (i < 2 ? 12 : 10), by + 10, i < 2 ? X[i + 1] - s * 0.34 : 109, i < 2 ? y - s * 0.62 : 22); c.stroke(); }); person(c, 112, 54, 50, { act: "walk", t: u * 1.9333, kal: true, sade: true, dir: 1, robe: "#8a5a2a", hat: "sarik", beard: "#3a2414", beardLen: 0.6, seed: 4 });
  }],
  // Nil taşmış: ova göl olmuş, hurmalar ve kerpiç köy suyun ortasında
  haber4: [1, 0, c => {
    gok(c, "#8ec3e2", "#f8eed0", 2); kut(c, "#e0c48a", -128, -4, 256, 9); for (const [x, w, h] of [[70, 50, 34], [30, 30, 20], [106, 24, 15]]) { cokgen(c, "#e6cc92", [[x - w / 2, 1], [x + w * 0.1, 1], [x, 1 - h]]); cokgen(c, "#b0925a", [[x + w * 0.1, 1], [x + w / 2, 1], [x, 1 - h]]); } kut(c, dusey(c, 2, 60, "#c0d2c8", [0.3, "#8db4b4"], [1, "#5a8a92"]), -128, 2, 256, 60);
    for (let i = 0; i < 60; i++) { const u = rs(i * 3), y = 5 + u * 52, x = -126 + rs(i * 7) * 252; oval(c, i % 2 ? "rgba(248,252,246,.34)" : "rgba(30,70,80,.16)", x, y, 3 + u * 9, 0.4 + u * 0.7); } for (const [x, y, w] of [[96, 10, 34], [14, 14, 26], [58, 20, 30]]) { oval(c, "#5f8a4a", x, y, w, 2); oval(c, "#7fa858", x, y - 0.8, w * 0.92, 1.2); }
    oval(c, "#8f6c3c", -78, 22, 54, 9); oval(c, "#b08a52", -78, 19, 52, 8); hurma(c, -116, 20, 54, 1); for (const [x, w, h] of [[-108, 20, 15], [-86, 24, 20], [-60, 20, 14]]) { kut(c, yatay(c, x, x + w, "#dcb87c", "#a37c48"), x, 19 - h, w, h); kut(c, "#e8cc96", x - 1, 18 - h, w + 2, 2); kut(c, "#4a3018", x + w * 0.36, 19 - h * 0.6, w * 0.26, h * 0.6); kut(c, "#4a3018", x + w * 0.74, 19 - h * 0.7, 2.4, 2.8); } hurma(c, -40, 22, 46, 3); oval(c, "#9a7644", 106, 44, 26, 5); hurma(c, 104, 44, 62, 5);
    c.save(); c.translate(28, 40); oval(c, "rgba(20,50,60,.34)", 0, 3, 38, 3.4); cizgi(c, "#6a4424", 1.7, [4, 0], [4, -48]); cizgi(c, "#6a4424", 1.5, [-20, -18], [26, -72]); c.fillStyle = yatay(c, -20, 24, "#fbf4e2", "#d9c8a0"); c.beginPath(); c.moveTo(-20, -18); c.lineTo(25, -70); c.quadraticCurveTo(26, -34, 10, -12); c.quadraticCurveTo(-6, -12, -20, -18); c.fill(); person(c, -20, 0, 30, { act: "stand", t: 0, kal: true, sade: true, robe: "#e8dcc0", hat: "dolama", beard: "#2a1a10", skin: "#8f5c3a", dir: 1, armTo: [0.2, -0.56], backTo: [0.05, -0.5] }); c.fillStyle = dusey(c, -4, 5, "#a5703c", "#5a3418"); c.beginPath(); c.moveTo(-38, -7); c.quadraticCurveTo(0, 2, 38, -9); c.quadraticCurveTo(30, 5, 14, 5); c.lineTo(-22, 5); c.quadraticCurveTo(-34, 4, -38, -7); c.fill(); cizgi(c, "#e0b070", 1, [-36, -5], [0, 0.6], [36, -7]); c.restore();
  }],
  // Gediz'in ötesindeki geçit: aşağıdaki yolda bir kervan, kayaların ardında gözcüler
  haber5: [1, 0, c => {
    gok(c, "#8fb2c8", "#efe4c2", 0); uzakSirt(c, "guz", -128, 128, 2, 40, 3); sirt(c, x => 14 - 30 * Math.exp(-(((x - 104) / 40) ** 2)) - 8 * Math.exp(-(((x + 30) / 60) ** 2)), -128, 128, 40, dusey(c, -20, 40, "#a99a64", "#8a7a4a")); yerr(c, 22, "#a8925a", "#7d683c"); c.strokeStyle = "#e2cd98"; c.lineCap = "round"; for (const [w, r] of [[11, "#c9b07a"], [8.4, "#e4d0a0"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.moveTo(140, 26); c.bezierCurveTo(70, 12, 40, 26, 6, 30); c.bezierCurveTo(-30, 36, 40, 46, 30, 66); c.stroke(); }
    c.strokeStyle = "#7fb0bc"; c.lineWidth = 4; c.beginPath(); c.moveTo(-128, 12); c.bezierCurveTo(-90, 18, -60, 8, -20, 14); c.bezierCurveTo(20, 20, 60, 10, 90, 12); c.stroke(); for (const [x, i] of [[100, 0], [78, 1], [57, 2]]) deveCiz(c, x, 25 + Math.abs(x - 78) * 0.02, 19, 1 + i, { walk: 1, load: 3, dir: -1, coat: DEVE_TUY[i] }); person(c, 40, 27, 17, { act: "walk", t: 0.2, kal: true, sade: true, dir: -1, robe: "#7a3a2a", hat: "sarik", beard: "#2a1a10" });
    for (const [x, y, s, o] of [[-92, 56, 62, { robe: "#5a4632", hat: "dolama", beard: "#2a1a10", beardLen: 0.5, armTo: [0.24, -0.62] }], [-58, 60, 58, { robe: "#3f4a3a", hat: "kulah", hatColor: "#6a4a34", beard: null, biyik: "#1e140e", armTo: [0.2, -0.86], frontPose: "open" }], [104, 66, 58, { robe: "#6a3a2a", hat: "dolama", beard: "#3a2a1a", beardLen: 0.3, dir: -1, armTo: [0.24, -0.62] }]]) { adam(c, x, y, s, { dir: 1, skin: "#b87e56", seed: x, ...o }); if (o.armTo[0] === 0.24) { const X = x + (o.dir || 1) * s * 0.24; cizgi(c, "#5a3a20", 1.7, [X, y], [X, y - s * 1.12]); cokgen(c, "#cdd2d6", [[X - 2.2, y - s * 1.1], [X + 2.2, y - s * 1.1], [X, y - s * 1.25]]); } }
    const kaya = (x, y, w, h, i) => { const L = []; for (let j = 0; j <= 9; j++) { const a = Math.PI * j / 9; L.push([x - Math.cos(a) * w * (0.92 + rs(i + j) * 0.16), y - Math.sin(a) * h * (0.82 + rs(i * 3 + j) * 0.3)]); } cokgen(c, dusey(c, y - h, y, "#b9aa8c", "#6f6048"), L, "rgba(50,34,18,.6)", 0.9); cokgen(c, "rgba(255,246,220,.26)", [L[2], L[3], L[4], [x - w * 0.1, y - h * 0.5]]); cokgen(c, "rgba(40,24,12,.24)", [L[6], L[7], L[8], [x + w * 0.3, y - h * 0.24]]); for (let j = 0; j < 3; j++) cizgi(c, "rgba(50,34,18,.4)", 0.8, [x + (rs(i + j) - 0.5) * w, y - h * 0.7], [x + (rs(i * 5 + j) - 0.5) * w, y - h * 0.2]); };
    kaya(-108, 62, 34, 34, 2); kaya(-66, 64, 32, 28, 5); kaya(108, 66, 34, 32, 9); kaya(-30, 64, 18, 13, 7);
  }],
  // eşeğe ters binmiş: yüzü ardından gelen talebelerine dönük
  fikra0: [1, 0, c => {
    gok(c, "#9cc9e4", "#f6ecd0", 24); for (const [x, w, h, i] of [[-126, 48, 42, 0], [-70, 52, 48, 2], [40, 48, 40, 5], [92, 40, 46, 1]]) ev(c, x, 26, w, h, { toh: i * 3 + 1, tip: i }); M.agac(c, 14, 28, 70, "", 4); yerr(c, 24, "#d6c096", "#a88c5c"); for (let i = 0; i < 40; i++) oval(c, "rgba(120,92,52,.4)", -126 + rs(i * 7) * 252, 28 + rs(i * 3) * 30, 1.6 + rs(i) * 2, 0.8);
    oval(c, "rgba(50,28,10,.3)", 42, 54, 38, 4); esek(c, 40, 54, 56, 1, false); otur(c, 36, 9.6, 58, { ...HOCA, oturus: "dik", dir: -1, expr: "mutlu", say: true, talk: true, tut: [[-0.25, -0.52], [0.1, -0.22], "open", "fist"] });
    for (const [x, i, r, h] of [[-46, 0, "#4a5a3a", "sarik"], [-78, 1, "#6a5a3a", "takke"], [-108, 2, "#5a3f5a", "sarik"]]) adam(c, x, 55 - i, 56, { act: "walk", t: 0.25 + i * 0.4, dir: 1, robe: r, hat: h, hatColor: "#efe6d0", beard: null, biyik: null, genc: true, expr: i === 1 ? "mutlu" : "saskin", seed: i * 5 + 2, skin: ["#d8a47c", "#dcae88", "#c98f63"][i] });
  }],
  // "Kazanın doğurdu": kazanın içinden küçük tencere çıkar
  fikra1: [1, 0, c => {
    duvarOda(c, "#d9c4a0"); kapiK(c, -96, 26, 30, 62); pencereK(c, 98, -40, 34, 32); kut(c, "#7a5230", -56, -30, 84, 3); for (let i = 0; i < 6; i++) { oval(c, koyu("#b8703e", 0.2), -48 + i * 14, -36, 5.4, 6); oval(c, "#d8965a", -49.5 + i * 14, -38, 2.4, 2.6); } oval(c, "rgba(40,18,8,.3)", 0, 57, 44, 5);
    adam(c, -50, 58, 78, { robe: "#8a4a2a", trim: "#c9b07a", hat: "kavuk", beard: "#4a3018", beardLen: 0.6, dir: 1, expr: "mutlu", armTo: [0.3, -0.52], backTo: [0.06, -0.5], frontPose: "open", seed: 12 }); adam(c, 54, 58, 78, { ...HOCA, dir: -1, expr: "saskin", armTo: [0.24, -0.72], backTo: [-0.22, -0.62], frontPose: "open" });
    M.kazan(c, 0, 57, 32, { ic: "#3a2016" }); M.kazan(c, 1, 29.6, 14, { ic: "#6a4a2a", renk: "#c27a48" }); M.kazan(c, 0, 57, 0.01); kut(c, "rgba(0,0,0,0)", 0, 0, 1, 1); for (const a of [-1, 1]) cizgi(c, "#ddd4c8", 2, [a * 26, 25.2], [a * 18, 28.6]);
  }],
  // Hoca kadı: iki davacı iki yanında, karısı kapıda
  fikra2: [1, 0, c => {
    duvarOda(c, "#d2c4a4"); pencereK(c, -98, -42, 32, 36); kapiK(c, 98, 26, 32, 66, "#5a3820"); M.kafes(c, -30, -48, 60, 24, { adim: 5 }); kut(c, "#7a2430", -48, 22, 96, 16); kut(c, "#d8b45a", -48, 22, 96, 2); for (let i = 0; i < 9; i++) oval(c, i % 2 ? "#d8b45a" : "#274a6e", -42 + i * 10.5, 31, 2.8, 2.8); kut(c, "#5a3820", -48, 38, 96, 5); otur(c, 0, 24, 66, { ...HOCA, dir: 0, oturus: "bagdas", expr: "sakin", tut: [[-0.24, -0.44], [0.24, -0.44], "open", "open"] });
    adam(c, 104, 54, 74, { robe: "#5a4a6a", hat: "yasmak", veil: "#f0e6d0", dir: -1, expr: "saskin", armTo: [0.2, -0.86], seed: 5 }); adam(c, -66, 60, 80, { robe: "#7a5a2a", hat: "sarik", beard: "#3a2414", beardLen: 0.5, dir: 1, expr: "ofkeli", armTo: [0.3, -0.66], backTo: [-0.03, -0.495], frontPose: "open", seed: 9 }); adam(c, 52, 61, 80, { robe: "#2f5a6a", hat: "takke", hatColor: "#7a3a2a", beard: null, biyik: "#2a1a10", dir: -1, expr: "ofkeli", armTo: [0.02, -0.665], backTo: [-0.24, -0.6], seed: 14 });
  }],
  // "Ye kürküm ye": kürkün yeni çorba tasında
  fikra3: [1, 0, c => {
    duvarOda(c, "#cdb38c"); M.hali(c, -104, -56, 60, 40, "#7a2430"); pencereK(c, 0, -52, 40, 34); M.hali(c, 46, -56, 60, 40, "#274a6e"); kut(c, "#7a2430", -120, 18, 240, 12); kut(c, "#d8b45a", -120, 18, 240, 1.6);
    for (const [x, d, o] of [[-92, 1, { robe: "#3f5a78", hat: "kavuk", beard: "#7a7068", beardLen: 1 }], [92, -1, { robe: "#5a2a4a", hat: "sarik", beard: "#3a2414", beardLen: 0.7 }], [-52, 1, { robe: "#8a5a32", hat: "takke", hatColor: "#e8dcc0", beard: null, biyik: "#2a1a10" }], [54, -1, { robe: "#4f6a4a", hat: "sarik", beard: "#8a8078", beardLen: 0.6 }]]) otur(c, x, 42 + (Math.abs(x) > 60 ? 8 : 0), 74, { ...o, dir: d, oturus: "diz", expr: "saskin", el: "diz", seed: Math.abs(x) });
    otur(c, 0, 38, 82, { ...HOCA, robe: "#5a2a22", yaka: "devrik", fur: "#8a6a48", dir: 1, oturus: "bagdas", expr: "mutlu", say: true, talk: true, tut: [[-0.2, -0.42], [0.18, -0.16], "open", "fist"] }); oval(c, "rgba(40,18,8,.34)", 0, 58, 66, 8); oval(c, "#8a5a24", 0, 52, 62, 10); oval(c, "#d8a850", 0, 50, 61, 9.4); oval(c, "#c08a3a", 0, 50, 54, 7.6); oval(c, "#e9dcc0", 15, 47, 15, 4.4); cokgen(c, yatay(c, 0, 30, "#f4ead4", "#b8a884"), [[0, 47], [30, 47], [23, 55], [7, 55]]); oval(c, "#b8622a", 15, 47, 12.6, 3.2); oval(c, "#8a6a48", 13.6, 43.6, 7, 5); oval(c, "#6a2f26", 12.4, 39, 6, 5); for (const [x, y] of [[-30, 51], [44, 51], [-6, 55]]) { oval(c, "#c98a3e", x, y, 9, 2.8); oval(c, "#e6b86a", x - 1, y - 0.8, 7, 1.6); }
  }],
  // Hoca göle maya çalıyor; yoldan geçen iki kişi şaşkın
  fikra4: [1, 0, c => {
    gok(c, "#8cc2e2", "#f6ecd2", 2); uzakSirt(c, "yaz", -128, 128, 3, 30, 4); kut(c, dusey(c, 2, 60, "#bcd8dc", [0.3, "#7fb0c0"], [1, "#4a86a0"]), -128, 2, 256, 60); for (let i = 0; i < 70; i++) { const u = rs(i * 3), y = 5 + u * 50; oval(c, i % 2 ? "rgba(250,254,255,.36)" : "rgba(20,60,90,.16)", -126 + rs(i * 7) * 252, y, 3 + u * 10, 0.4 + u * 0.7); }
    cokgen(c, dusey(c, 24, 60, "#a5b06a", "#77813f"), [[-128, 26], [-60, 30], [-10, 40], [20, 52], [34, 62], [-128, 62]]); ot(c, 34, 60, "rgba(70,92,40,.7)", 40, 5); for (let i = 0; i < 16; i++) { const x = 84 + rs(i * 3) * 42, h = 22 + rs(i * 5) * 18; cizgi(c, i % 2 ? "#6a8a44" : "#8aa458", 1.4, [x, 58], [x + (rs(i) - 0.5) * 8, 58 - h]); if (i % 3 === 0) oval(c, "#7a4a26", x + (rs(i) - 0.5) * 8, 58 - h, 1.7, 5); }
    adam(c, -104, 52, 72, { robe: "#8a5a32", hat: "takke", hatColor: "#efe6d0", beard: null, biyik: "#2a1a10", dir: 1, expr: "saskin", armTo: [0.24, -0.7], backTo: [-0.22, -0.6], frontPose: "open", seed: 4 }); adam(c, -74, 55, 74, { robe: "#3f5a78", hat: "sarik", beard: "#4a3018", beardLen: 0.5, dir: 1, expr: "saskin", armTo: [0.02, -0.665], seed: 8 });
    person(c, -8, 58, 84, { act: "bend", t: 0, kal: true, ...HOCA, sade: true, dir: 1, expr: "mutlu", armTo: [0.42, -0.4], backTo: [0.2, -0.36] }); const X = 27.4, Y = 25; cizgi(c, "#8a5a30", 1.7, [X - 3, Y - 1], [X + 14, Y + 13]); oval(c, "#a8703e", X + 15, Y + 14, 4.4, 2.6); oval(c, "#fbf6ea", X + 15, Y + 13.4, 3.4, 1.6); cizgi(c, "#fbf6ea", 1.8, [X + 17, Y + 15], [X + 18, Y + 29]); for (const r of [5, 9, 14]) { c.strokeStyle = `rgba(255,255,255,${0.9 - r * 0.045})`; c.lineWidth = 1; c.beginPath(); c.ellipse(X + 18, Y + 30, r, r * 0.26, 0, 0, TAU); c.stroke(); } M.kazan(c, 9, 57, 17, { ic: "#fbf6ea", renk: "#b8703e" });
  }],
};

// duman bulutu: kenarı kabarık, içi resim; resim kenara doğru dumana karışır
const G = [164, 100, 164, 100], KOSE = [...Array(72)].map((_, i) => { const a = i / 72 * TAU, x = Math.cos(a), y = Math.sin(a), k = Math.pow(Math.abs(x) ** 3.4 + Math.abs(y) ** 3.4, -1 / 3.4); return [x * k, y * k]; });
function bulutta(z, ciz, u) {
  const p = (x, y, r, a) => { const q = z.createRadialGradient(x - r * 0.2, y - r * 0.3, r * 0.1, x, y, r); q.addColorStop(0, `rgba(255,252,244,${a})`); q.addColorStop(0.6, `rgba(247,240,225,${a * 0.88})`); q.addColorStop(1, "rgba(228,216,196,0)"); z.fillStyle = q; z.beginPath(); z.arc(x, y, r, 0, TAU); z.fill(); }, halka = (n, a, b, r, k) => { for (let i = 0; i < n; i++) { const [x, y] = KOSE[Math.round(i / n * 72) % 72]; p(x * a * (0.97 + rs(i * 3 + n) * 0.06), y * b * (0.96 + rs(i * 5 + n) * 0.08), r * (0.8 + rs(i * 7 + n) * 0.44), k); } };
  halka(26, 122, 61, 28, 0.92); z.save(); z.beginPath(); KOSE.forEach(([x, y], i) => z[i ? "lineTo" : "moveTo"](x * 124, y * 60)); z.closePath(); z.clip(); ciz(z, u); z.restore(); halka(44, 127, 63.5, 10.5, 0.96); halka(34, 131, 67.5, 14, 0.9);
}
export function hikaye(c, ad, x, y, k, a, t) {
  const F = R[ad]; if (!F || a <= 0) return; const [n, sure, ciz] = F; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(k, k); dongu(c, "hikaye|" + ad, n, sure ? t / sure : 0, 0, 0, G, (z, u) => bulutta(z, ciz, u)); c.restore();
}
export const HIKAYELER = Object.keys(R);
