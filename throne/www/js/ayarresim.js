// ayarresim.js (2.72): ayarlar penceresinin küçük resimleri. Her seçenek ne işe yaradığını resmiyle söyler. 100×100 birimde çizilir, bir kez boyanır.
import * as M from "./mimari.js";
import { serce } from "./hayvanart.js";
import { drawSarik } from "./sarik.js";
import { letterScript } from "./lang.js";

const { oval, cokgen, cizgi, dusey, yatay, isik, koyu } = M, TAU = Math.PI * 2;
const kut = (c, r, x, y, w, h, R = 0) => { c.fillStyle = r; if (!R) return c.fillRect(x, y, w, h); c.beginPath(); c.roundRect(x, y, w, h, Math.min(R, w / 2, h / 2)); c.fill(); };
const yay = (c, r, w, x, y, R, a, b) => { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.arc(x, y, R, a, b); c.stroke(); };
const yol = (c, r, w, d) => { const p = new Path2D(d); if (r) { c.fillStyle = r; c.fill(p); } if (w) { c.strokeStyle = w[0]; c.lineWidth = w[1]; c.stroke(p); } return p; };
const ALT = ["#8a5a1c", "#f4d98a", "#d9a441", "#7a4c14"], altin = (c, x0, x1) => yatay(c, x0, x1, ALT[0], [0.3, ALT[1]], [0.6, ALT[2]], [1, ALT[3]]);
const ZEMIN = { uc: ["#c98a4a", "#5a2c22"], ses: ["#8a2f34", "#2b0a11"], duzey: ["#8a2f34", "#2b0a11"], ortam: ["#a9d3e2", "#e9dcb4"], muzik: ["#2f6a66", "#0c2426"], titresim: ["#3c5a86", "#10182c"], yazi: ["#7a4a2a", "#26120a"], dil: ["#2f5f8a", "#0e1e36"], mektup: ["#7a4a2a", "#26120a"], kisa: ["#5a3a6e", "#1a0d26"], guide: ["#8a2f34", "#2b0a11"], kelime: ["#2f6a66", "#0c2426"], ogretici: ["#3c5a86", "#10182c"], preview: ["#7a4a2a", "#26120a"], olcum: ["#c9a46a", "#7a5228"], save: ["#5a3a24", "#1c0e08"], title: ["#f0a860", "#7a3450"], new: ["#8a2f34", "#2b0a11"], nisan: ["#2f5f8a", "#0e1e36"], ihsan: ["#2f6a66", "#0c2426"], premium: ["#6a3a92", "#1f0c30"], oyun: ["#5a3a6e", "#1a0d26"], odul: ["#8a5a1c", "#2c1606"] };

const R = {
  // pirinç boru: ağzından ses halkaları çıkar
  ses(c) {
    for (const [q, a] of [[17, 1], [26, 0.72], [35, 0.44]]) yay(c, `rgba(255,222,150,${a})`, 4, 60, 41, q, -1.02, 0.5);
    c.save(); c.translate(50, 52); c.rotate(-0.28); const G = dusey(c, -17, 17, "#fff0b8", [0.3, "#e9bd58"], [0.62, "#b67c26"], [1, "#6a3f10"]);
    yol(c, G, ["#4a2a0a", 1.6], "M-38 -2.6 L-14 -3.6 C-4 -4.6 4 -8 12 -18 Q15 -19 15 -15 L15 15 Q15 19 12 18 C4 8 -4 4.6 -14 3.6 L-38 2.600Z"); oval(c, "#3a1c08", 13.4, 0, 4.2, 16); oval(c, "rgba(255,214,130,.35)", 12.4, -4, 1.8, 8);
    kut(c, "#7a4c14", -40, -4.2, 4, 8.4); for (const x of [-27, -12]) { kut(c, "#ffe9a8", x, -4.4, 2.4, 8.8); } yol(c, null, ["#b3262f", 2], "M-26 4 Q-22 20 -12 4"); c.restore(); yol(c, "#b3262f", ["#5a0d14", 0.8], "M28 72 l6 0 l2 13 h-10z");
  },
  // yükseklik: küçükten büyüğe davul tokmakları değil, yükselen altın çubuklar
  duzey(c) { [18, 30, 42, 54, 66].forEach((h, i) => { const x = 14 + i * 15; kut(c, "rgba(0,0,0,.35)", x + 1.5, 82 - h + 2, 10, h, 3); kut(c, altin(c, x, x + 10), x, 82 - h, 10, h, 3); }); },
  // bahar dalında serçe
  ortam(c) {
    isik(c, 76, 20, 30, "255,246,206", 0.9); oval(c, "rgba(108,150,110,.5)", 20, 96, 44, 18); oval(c, "rgba(86,128,92,.6)", 84, 100, 40, 20);
    yol(c, null, ["#5a3a22", 5.4], "M-4 78 Q34 70 62 72 Q84 72 104 62"); yol(c, null, ["#8a6038", 1.8], "M-4 76.600 Q34 68.600 62 70.600 Q84 70.600 104 60.600"); yol(c, null, ["#5a3a22", 2.6], "M70 71 Q82 56 92 50 M24 73 Q16 60 8 56");
    for (const [x, y, a] of [[90, 46, 0.5], [97, 54, -0.3], [80, 54, 0.9], [10, 52, 0.2], [20, 60, -0.8], [4, 62, 1.1], [34, 78, 0.6], [84, 76, 0.4]]) { oval(c, "#3f7a3a", x, y, 6.4, 3, a); cizgi(c, "rgba(220,240,180,.55)", 0.8, [x - 4 * Math.cos(a), y - 4 * Math.sin(a)], [x + 4 * Math.cos(a), y + 4 * Math.sin(a)]); }
    for (const [x, y] of [[14, 64], [76, 64]]) { for (let i = 0; i < 5; i++) oval(c, "#fff4f4", x + Math.cos(i * 1.257) * 3.3, y + Math.sin(i * 1.257) * 3.3, 2.7, 2.7); oval(c, "#e8b23a", x, y, 1.7, 1.7); }
    c.save(); c.translate(44, 71); serce(c, 0, 0, 3.3, 0.4, { dir: 1 }); c.restore(); for (const [q, a] of [[9, 0.9], [15, 0.55]]) yay(c, `rgba(110,60,30,${a})`, 2.2, 66, 32, q, -0.9, 0.35);
  },
  // ut: dilimli tekne, oyma kafesli göğüs, arkaya kırık burguluk
  muzik(c) {
    c.save(); c.translate(38, 62); c.rotate(0.78); c.scale(0.86, 0.86); oval(c, "rgba(0,0,0,.35)", 3, 4, 25, 30);
    yol(c, "#6a3a1a", ["#2c1508", 1.6], "M-5 -30 C-22 -24 -27 -4 -24 12 C-20 30 20 30 24 12 C27 -4 22 -24 5 -30Z"); const on = "M-4 -28 C-19 -22 -23 -4 -20.500 11 C-17 25 17 25 20.500 11 C23 -4 19 -22 4 -28Z"; yol(c, yatay(c, -22, 22, "#c98e46", [0.4, "#eec27a"], [1, "#a86a2c"]), ["#5a3214", 1], on);
    for (const x of [-14, -7, 7, 14]) cizgi(c, "rgba(110,60,22,.28)", 0.8, [x, -18 + Math.abs(x) * 0.5], [x * 0.95, 19 - Math.abs(x) * 0.3]);
    oval(c, "#3a1c0a", 0, -4, 8, 8); yay(c, "#ffe2a0", 1.4, 0, -4, 8.400, 0, TAU); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; cizgi(c, "#d9a441", 1.1, [0, -4], [Math.cos(a) * 7.6, -4 + Math.sin(a) * 7.6]); } yay(c, "#d9a441", 1, 0, -4, 4, 0, TAU);
    for (const [x, y] of [[-8, 9], [8, 9]]) { oval(c, "#3a1c0a", x * 1.15, y - 4, 2.2, 2.2); } kut(c, "#3a1c0a", -10, 14.4, 20, 3); yol(c, "#4a2410", ["#2c1508", 1], "M-4 -28 L-3 -52 L3 -52 L4 -28Z"); yol(c, "#3a1c0a", ["#1c0c04", 1], "M-3.400 -52 L-13 -66 L-8 -68.500 L3.400 -54Z");
    for (const [x, y] of [[-6, -56], [-9, -60.5], [-12, -65]]) cizgi(c, "#e8c27a", 2, [x - 3, y + 2.4], [x + 7, y - 3.4]); for (let i = 0; i < 5; i++) cizgi(c, "rgba(255,248,226,.92)", 0.7, [-6 + i * 3, 15], [-2.4 + i * 1.2, -52]); c.restore();
  },
  // telefon: iki yanında titreme çizgileri
  titresim(c) {
    for (const k of [-1, 1]) for (const [q, a] of [[30, 1], [39, 0.55]]) yay(c, `rgba(255,222,150,${a})`, 3.6, 50, 50, q, k > 0 ? -0.55 : Math.PI - 0.55, k > 0 ? 0.55 : Math.PI + 0.55);
    c.save(); c.translate(50, 50); c.rotate(-0.12); kut(c, "rgba(0,0,0,.4)", -17, -29, 37, 64, 7); kut(c, dusey(c, -33, 33, "#4a4e58", "#15171c"), -19, -33, 38, 66, 7); c.save(); c.beginPath(); c.roundRect(-16, -27, 32, 52, 3); c.clip(); kut(c, dusey(c, -27, 25, "#f6c27a", [0.5, "#e07a52"], [1, "#6a2a44"]), -16, -27, 32, 52);
    oval(c, "#fff0c0", 4, -6, 5, 5); c.fillStyle = "#3a1428"; c.beginPath(); c.arc(0, 9, 9, Math.PI, 0); c.fill(); kut(c, "#3a1428", -16, 9, 32, 18); for (const x of [-12.5, 11]) { kut(c, "#3a1428", x, -10, 2, 22); cokgen(c, "#3a1428", [[x - 0.6, -10], [x + 1, -16], [x + 2.6, -10]]); } c.restore(); oval(c, "#8a8f9c", 0, 29, 2, 2); c.restore();
  },
  // kâğıtta büyük A, küçük a
  yazi(c) { kagit(c, 16, 14, 68, 74); c.fillStyle = "#7a1f28"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.font = "700 52px 'Cormorant Garamond', Georgia, serif"; c.fillText("A", 42, 66); c.fillStyle = "#3a2414"; c.font = "700 32px 'Cormorant Garamond', Georgia, serif"; c.fillText("a", 69, 66); cizgi(c, "#c79a4a", 1.6, [26, 76], [74, 76]); },
  // iki konuşma balonu: biri lale, biri gül
  dil(c) {
    yol(c, "#f2e6c8", ["#8a6a34", 1.8], "M12 20 H58 Q64 20 64 26 V48 Q64 54 58 54 H30 L18 66 L19 54 H12 Q6 54 6 48 V26 Q6 20 12 20Z"); c.save(); c.translate(35, 49); lale(c, 0.62); c.restore();
    yol(c, "#e9d3a6", ["#8a6a34", 1.8], "M48 44 H88 Q94 44 94 50 V72 Q94 78 88 78 H84 L85 90 L72 78 H48 Q42 78 42 72 V50 Q42 44 48 44Z"); c.save(); c.translate(68, 61); gul(c, 0.5); c.restore();
  },
  mektup(c) { kagit(c, 14, 12, 66, 78); for (let i = 0; i < 6; i++) cizgi(c, i ? "#5a3a22" : "#8a1f2a", i ? 2.2 : 3, [i ? 23 : 33, 27 + i * 9.4], [i === 5 ? 50 : i ? 71 : 61, 27 + i * 9.4]); oval(c, "#8a2a30", 64, 76, 6, 5); tuy(c, 60, 66, 0.95); },
  // kum saati
  uc(c) {   // üç yüzü ışıklı taş ve üstünde küçük kubbe
    oval(c, "rgba(0,0,0,.3)", 50, 84, 34, 7); yol(c, "#d9c79d", ["#5a3a22", 1.4], "M18 48 L50 62 V88 L18 72Z"); yol(c, "#b89c6c", ["#5a3a22", 1.4], "M82 48 L50 62 V88 L82 72Z"); yol(c, "#f3e6c4", ["#5a3a22", 1.4], "M18 48 L50 35 L82 48 L50 62Z"); yol(c, yatay(c, 32, 68, "#b4c6d2", [0.5, "#8296a6"], [1, "#4f616f"]), ["#3a4650", 1.2], "M32 46 Q32 22 50 20 Q68 22 68 46 Q50 54 32 46Z"); cizgi(c, "#e9be5c", 3, [50, 20], [50, 9]); oval(c, "#f0cf78", 50, 10, 3.4, 3.4);
  },
  kisa(c) {
    oval(c, "rgba(0,0,0,.4)", 51, 90, 28, 5); for (const x of [27, 70]) { kut(c, altin(c, x, x + 4), x, 17, 4, 66); oval(c, "#f4d98a", x + 2, 50, 3.6, 5); }
    const cam = "M34 20 H66 C68 38 56 44 53 50 C56 56 68 62 66 80 H34 C32 62 44 56 47 50 C44 44 32 38 34 20Z"; yol(c, yatay(c, 32, 68, "rgba(214,236,244,.62)", [0.3, "rgba(255,255,255,.5)"], [1, "rgba(150,190,210,.5)"]), ["rgba(240,250,255,.9)", 1.6], cam);
    yol(c, "#e8b75a", null, "M37.500 32 Q50 28 62.500 32 C60 41 54 45 50.800 50 H49.200 C46 45 40 41 37.500 32Z"); yol(c, "#e8b75a", null, "M36 78.500 C37 68 46 64 50 60 C54 64 63 68 64 78.500Z"); cizgi(c, "#e8b75a", 1.6, [50, 50], [50, 62]); cizgi(c, "rgba(255,255,255,.75)", 2.2, [39, 25], [41, 35]);
    for (const y of [11, 80]) { kut(c, "#4a2410", 21, y + 1, 58, 9.6, 3); kut(c, altin(c, 21, 79), 21, y, 58, 8, 3); }
  },
  // görev tomarı: işaretli satırlar
  guide(c) {
    yol(c, yatay(c, 22, 80, "#d8c08c", [0.25, "#fbf0d2"], [1, "#d6bd88"]), ["#7a5a2a", 1.4], "M24 22 H78 V80 H24Z"); for (const y of [16, 74]) { kut(c, dusey(c, y, y + 11, "#fff6de", [0.5, "#e6d0a0"], [1, "#a88a54"]), 18, y, 66, 11, 5.5); for (const x of [14, 82]) kut(c, altin(c, x, x + 6), x, y + 2, 6, 7, 2); }
    [35, 49, 63].forEach((y, i) => { kut(c, "#fffaf0", 31, y - 4.6, 9.4, 9.4, 2); c.strokeStyle = "#7a5a2a"; c.lineWidth = 1.2; c.strokeRect(31, y - 4.6, 9.4, 9.4); cizgi(c, "#6a4a2a", 2.4, [46, y], [i === 1 ? 64 : 71, y]); if (i < 2) { c.strokeStyle = "#2f7a3a"; c.lineWidth = 3; c.beginPath(); c.moveTo(32, y); c.lineTo(35, y + 3.6); c.lineTo(42, y - 6); c.stroke(); } });
  },
  // açık kitap, kırmızı ayraç
  kelime(c) {
    oval(c, "rgba(0,0,0,.38)", 50, 84, 42, 6); yol(c, "#7a1f28", ["#3a0a10", 1.4], "M6 30 Q28 24 50 32 Q72 24 94 30 V80 Q72 75 50 83 Q28 75 6 80Z");
    for (const k of [-1, 1]) { c.save(); c.translate(50, 0); c.scale(k, 1); yol(c, yatay(c, 0, 41, "#cdb98a", [0.16, "#f4e8c8"], [1, "#fbf3dc"]), ["#8a6a3a", 0.9], "M0 31 Q20 22 41 27 V75 Q20 70 0 79Z"); for (let i = 0; i < 5; i++) { const y = 38 + i * 7.4; if (k > 0 || i > 1) yol(c, null, ["rgba(70,44,24,.8)", 1.8], `M6 ${y + 1} Q20 ${y - 5} ${i === 4 ? 26 : 35} ${y - 3}`); } c.restore(); }
    c.fillStyle = "#a8262f"; c.font = "700 19px 'Cormorant Garamond', Georgia, serif"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillText("A", 28, 48); cizgi(c, "#a8262f", 2, [35, 40], [44, 42]); yol(c, "#c9303a", ["#6a0f18", 0.8], "M47.500 31 H52.500 V92 L50 88 L47.500 92Z");
  },
  // dokunan el ve halkası
  ogretici(c) {
    kut(c, "rgba(0,0,0,.35)", 12, 16, 72, 52, 5); kut(c, dusey(c, 13, 65, "#f6e7c2", "#dcc08a"), 10, 13, 72, 52, 5); kut(c, "#7a2a34", 10, 13, 72, 10, 5); kut(c, "#7a2a34", 10, 18, 72, 5); for (const [x, y, w] of [[17, 30, 26], [17, 39, 20], [17, 48, 24]]) kut(c, "rgba(90,58,34,.5)", x, y, w, 4, 2); kut(c, altin(c, 50, 74), 50, 36, 25, 15, 4);
    for (const [q, a] of [[13, 0.95], [20, 0.5]]) yay(c, `rgba(255,250,220,${a})`, 2.6, 62, 44, q, 0, TAU); c.save(); c.translate(62, 44); c.rotate(-0.3); c.scale(2.05, 2.05); el(c); c.restore();
  },
  // minyatürlü levha: gün batımında saray
  preview(c) {
    kut(c, "rgba(0,0,0,.4)", 14, 18, 76, 70, 3); kut(c, altin(c, 10, 88), 11, 13, 77, 70, 3); kut(c, "#5a2a14", 16, 18, 67, 60); c.save(); c.beginPath(); c.rect(19, 21, 61, 54); c.clip(); kut(c, dusey(c, 21, 75, "#3a5a92", [0.5, "#f0b27a"], [0.7, "#f6dca6"]), 19, 21, 61, 54); oval(c, "#fff2c4", 64, 46, 5, 5);
    yol(c, "#6a8a5a", null, "M19 62 Q34 50 50 58 Q66 50 80 60 V76 H19Z"); saray(c, 47, 66, 0.62); kut(c, "#4f7044", 19, 65, 61, 11); c.restore();
  },
  // kumda ayak izleri
  olcum(c) { for (let i = 0; i < 40; i++) oval(c, i % 2 ? "rgba(90,58,24,.25)" : "rgba(255,236,190,.35)", (i * 37) % 100, (i * 61) % 100, 1.1, 0.8); for (const [x, y, a] of [[30, 74, 0.34], [56, 56, 0.2], [46, 30, 0.34], [72, 14, 0.2]]) { c.save(); c.translate(x, y); c.rotate(a); for (const [q, r] of [[1.2, "rgba(255,240,200,.5)"], [0, "#5a3a1c"]]) { c.fillStyle = r; c.beginPath(); c.ellipse(q, -7 + q, 6, 9.4, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(q, 9.4 + q, 4.6, 5.2, 0, 0, TAU); c.fill(); } c.restore(); } },
  // kilitli sandık
  save(c) { isik(c, 50, 40, 46, "255,210,130", 0.3); M.sandikTahta(c, 50, 84, 74, 42, { renk: "#7a4422" }); yol(c, dusey(c, 24, 44, "#9a5c30", "#5a3014"), ["#2c1508", 1.6], "M12 43 Q13 24 28 23 H72 Q87 24 88 43Z"); for (const x of [18, 36, 62, 79]) yol(c, "#7c7c84", ["#3a3a40", 0.6], `M${x} 42 Q${x} 25 ${x + (x < 50 ? 4 : -2)} 23.500 h4 Q${x + 4} 26 ${x + 4} 42Z`); kut(c, "#1c0e08", 12, 42, 76, 2); kut(c, altin(c, 42, 58), 42, 37, 16, 18, 3); oval(c, "#2c1508", 50, 45, 2.6, 2.6); cokgen(c, "#2c1508", [[49, 46], [51, 46], [52, 51], [48, 51]]); },
  // sarayın iki kuleli kapısı
  title(c) { oval(c, "#ffe9b0", 50, 46, 21, 21); isik(c, 50, 46, 44, "255,232,170", 0.6); yol(c, "#6a3a54", null, "M0 76 Q20 62 40 70 Q66 58 100 72 V100 H0Z"); saray(c, 50, 84, 1.12); kut(c, "#4a2a30", 0, 83, 100, 17); cokgen(c, "#b88a5a", [[43, 83], [57, 83], [70, 100], [30, 100]]); },
  // minder üstünde yeni sarık
  new(c) { isik(c, 50, 40, 50, "255,214,140", 0.34); yol(c, dusey(c, 66, 92, "#d24a4e", "#7a141e"), ["#4a0a12", 1.4], "M12 78 Q10 66 24 67 Q50 72 76 67 Q90 66 88 78 Q90 92 76 90 Q50 86 24 90 Q10 92 12 78Z"); for (const [x, y] of [[13, 68], [87, 68], [13, 90], [87, 90]]) oval(c, "#e8c27a", x, y, 3.4, 3.4); drawSarik(c, 50, 71, 21.5, { cap: "#a8202a", plume: true, tas: "#c0392b", ry: 21.5 }); },
  // güneş gibi altın nişan
  nisan(c) {
    for (let i = 0; i < 16; i++) { const a = i * TAU / 16, q = i % 2 ? 34 : 42; cokgen(c, i % 2 ? "#b8852e" : "#f0cf7a", [[50 + Math.cos(a - 0.14) * 22, 50 + Math.sin(a - 0.14) * 22], [50 + Math.cos(a) * q, 50 + Math.sin(a) * q], [50 + Math.cos(a + 0.14) * 22, 50 + Math.sin(a + 0.14) * 22]], "#6a4210", 0.7); }
    oval(c, "#7a4c14", 50, 50, 25, 25); oval(c, altin(c, 26, 74), 50, 50, 23, 23); oval(c, "#14465a", 50, 50, 17, 17); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; oval(c, i % 2 ? "#f4d98a" : "#d2483e", 50 + Math.cos(a) * 9.4, 50 + Math.sin(a) * 9.4, 4.4, 2.6, a); } oval(c, "#fff0c0", 50, 50, 4, 4);
  },
  // ağzı bağlı atlas kese, önünde altın
  ihsan(c) {
    oval(c, "rgba(0,0,0,.38)", 50, 87, 36, 5); yol(c, yatay(c, 20, 76, "#7a1620", [0.35, "#d8434a"], [1, "#5a0d16"]), ["#3a060c", 1.6], "M36 36 C18 50 14 84 32 86 H64 C82 84 78 50 60 36Z"); yol(c, "#c9303a", ["#3a060c", 1.4], "M36 35 L29 17 Q37 24 42 18 Q48 25 54 18 Q59 24 67 17 L60 35Z"); kut(c, altin(c, 33, 63), 33, 32, 30, 6, 3); yol(c, null, ["#f4d98a", 2], "M58 37 Q68 44 64 56"); oval(c, "#f4d98a", 64, 58, 3, 3.6);
    c.save(); c.translate(47, 77); lale(c, 0.52, "#f4d98a"); c.restore(); for (const [x, y] of [[70, 84], [80, 85], [75, 78], [88, 86]]) { oval(c, "#7a4c14", x, y + 1.4, 7.4, 3.8); oval(c, "#f4cf6a", x, y, 7.4, 3.8); yay(c, "#b07c22", 0.9, x, y, 2.3, 0, TAU); }
  },
  // sorguç: elmaslı tuğ
  premium(c) {
    isik(c, 50, 46, 50, "255,224,150", 0.5); for (const [a, L] of [[-0.42, 44], [0.4, 46], [0, 56]]) { c.save(); c.translate(50, 62); c.rotate(a); yol(c, yatay(c, -8, 8, "#d8cdbb", [0.4, "#ffffff"], [1, "#c8bba6"]), ["#8a7a62", 0.9], `M0 0 C-9 ${-L * 0.3} -9 ${-L * 0.8} 1 ${-L} C10 ${-L * 0.82} 8 ${-L * 0.3} 0 0Z`); cizgi(c, "rgba(130,112,86,.7)", 1, [0, 0], [0.6, -L * 0.9]); for (let i = 2; i < 8; i++) for (const k of [-1, 1]) cizgi(c, "rgba(150,132,104,.5)", 0.7, [0, -L * i / 9], [k * 5.4, -L * i / 9 - 4]); c.restore(); }
    yol(c, altin(c, 32, 68), ["#5a3208", 1.4], "M50 52 C62 56 68 66 62 76 C58 84 52 86 50 94 C48 86 42 84 38 76 C32 66 38 56 50 52Z"); oval(c, "#7a0f1c", 50, 69, 9, 10.6); oval(c, "#d8323e", 49, 67.5, 7, 8.4); oval(c, "rgba(255,230,230,.85)", 46.6, 63.6, 2.2, 2.6); for (const [x, y] of [[38.5, 69], [61.5, 69], [43, 79], [57, 79], [43.500, 59.500], [56.500, 59.500]]) oval(c, "#dff4ff", x, y, 2, 2);
  },
  // satranç atı ile zar
  oyun(c) {
    oval(c, "rgba(0,0,0,.4)", 48, 88, 38, 5); const g = yatay(c, 24, 62, "#a8865a", [0.4, "#fff4d8"], [1, "#b8945e"]); yol(c, g, ["#4a2e12", 1.6], "M26 86 H62 V80 L57 76 C58 62 64 54 60 38 C57 26 48 18 38 17 L37 10 L31 18 C24 24 21 33 16 42 C14 46 17 51 21 50 L32 44 C35 47 34 52 30 58 C27 64 29 70 30 76 L26 80Z"); oval(c, "#2c1508", 33, 29, 2, 2.4); yol(c, null, ["#8a6434", 1.8], "M44 22 C52 28 55 38 53 50 M30 76 H57");
    c.save(); c.translate(74, 72); c.rotate(0.16); kut(c, "#7a1620", -13, -13, 28, 28, 5); kut(c, dusey(c, -15, 13, "#e85a5e", "#a8202a"), -15, -15, 28, 28, 5); for (const [x, y] of [[-8, -8], [6, 6], [-1, -1], [6, -8], [-8, 6]]) oval(c, "#fff4dc", x, y, 2.7, 2.7); c.restore();
  },
  odul(c) { R.nisan(c); },
  // kitap sayfasında Türkçe ve İngilizce kartların çiçekleri
  tr(c) { c.save(); c.translate(50, 86); lale(c, 1.5); c.restore(); }, en(c) { c.save(); c.translate(50, 50); gul(c, 1.28); c.restore(); },
};

// ---------- ortak parçalar
function kagit(c, x, y, w, h) { kut(c, "rgba(0,0,0,.35)", x + 3, y + 4, w, h, 2); kut(c, dusey(c, y, y + h, "#fff6dc", [0.6, "#f3e4bd"], [1, "#dcc692"]), x, y, w, h, 2); c.strokeStyle = "#c79a4a"; c.lineWidth = 1.4; c.strokeRect(x + 4, y + 4, w - 8, h - 8); }
function tuy(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(0.62); yol(c, yatay(c, -6, 7, "#e6ded0", [0.5, "#ffffff"], [1, "#bfb39c"]), ["#7a6a4e", 0.9], "M0 0 C-7 -14 -8 -38 2 -56 C10 -40 8 -14 0 0Z"); cizgi(c, "#8a7654", 1.1, [0, 9], [1, -48]); cokgen(c, "#3a2414", [[-1.2, 4], [1.2, 4], [0, 13]]); c.restore(); }
function lale(c, s, r) { c.scale(s, s); const k = r || "#cf3a34"; yol(c, null, [r ? r : "#2f7a46", 3], "M0 0 C-1 -10 1 -18 0 -26"); if (!r) for (const d of [-1, 1]) { c.save(); c.scale(d, 1); yol(c, "#3a8a52", ["#1e5a32", 0.8], "M0 -1 C9 -4 16 -14 17 -27 C9 -22 2 -14 0 -1Z"); c.restore(); } yol(c, k, ["rgba(70,8,8,.6)", r ? 0 : 1], "M0 -24 C-12 -24 -14 -36 -9 -52 L-4 -42 L0 -55 L4 -42 L9 -52 C14 -36 12 -24 0 -24Z"); if (!r) { yol(c, "#f0695a", null, "M0 -26 C-5 -32 -4 -42 0 -52 C4 -42 5 -32 0 -26Z"); } }
function gul(c, s) { c.scale(s, s); for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5 + 0.63); yol(c, "#3a8a52", null, "M0 -12 L-4 -24 L0 -33 L4 -24Z"); c.restore(); } for (const [q, r, rr, n] of [[16, "#b3262f", 10.5, 0], [8.600, "#fff4ec", 6.4, 0.63]]) for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2 + n; oval(c, koyu(r, 0.3), Math.cos(a) * q, Math.sin(a) * q, rr + 0.9, rr + 0.9); oval(c, r, Math.cos(a) * q, Math.sin(a) * q, rr, rr); } oval(c, "#8a5a1c", 0, 0, 5.4, 5.4); oval(c, "#f4cf5a", 0, 0, 4.6, 4.6); for (let i = 0; i < 6; i++) oval(c, "#b07c22", Math.cos(i) * 2.4, Math.sin(i) * 2.4, 0.7, 0.7); }
function el(c) { const P = [[-0.1, 1.9, 0.6, 12, 2.3], [4.3, 11, 4.4, 15, 2.2], [7.5, 11.9, 7.4, 15, 2.1], [10.3, 13.2, 9.9, 16, 1.9], [-3.6, 11.4, 0.4, 16.6, 2.1]], y = d => { for (const [a, b, p, q, r] of P) { c.lineWidth = (r + d) * 2; c.beginPath(); c.moveTo(a, b); c.lineTo(p, q); c.stroke(); } c.beginPath(); c.roundRect(-1.4 - d, 11.6 - d, 13 + d * 2, 10.6 + d * 2, 3.4); c.fill(); }; c.lineCap = "round"; c.strokeStyle = c.fillStyle = "#5a2e18"; y(0.8); c.strokeStyle = c.fillStyle = "#fbe0bc"; y(0); kut(c, "#4e0f1a", -2, 21.4, 14, 8); kut(c, "#a8323a", -1.2, 22, 12.4, 7); kut(c, "#e8c27a", -1.2, 22, 12.4, 1.6); }
function saray(c, x, y, s) {   // orta kapı: iki sivri külahlı kule, arada kemer
  c.save(); c.translate(x, y); c.scale(s, s); kut(c, dusey(c, -26, 0, "#efe0bc", "#c8ab7a"), -36, -24, 72, 24); for (let i = 0; i < 12; i++) kut(c, "#dcc598", -36 + i * 6.2, -27, 3.8, 3.4); yol(c, "#3a1c10", ["#8a6a3a", 1.4], "M-7 0 V-11 Q-7 -18 0 -21 Q7 -18 7 -11 V0Z");
  for (const k of [-1, 1]) { const X = k * 15; kut(c, yatay(c, X - 6, X + 6, "#d8bf8e", [0.35, "#fbf0d2"], [1, "#a88a5a"]), X - 6, -37, 12, 37); for (const v of [-30, -18]) kut(c, "#5a3a22", X - 1.2, v, 2.4, 5); kut(c, "#a88a5a", X - 7, -39, 14, 2.6); cokgen(c, yatay(c, X - 8, X + 8, "#4a6a72", [0.35, "#8fb0b4"], [1, "#2f4a54"]), [[X - 8, -38.5], [X, -58], [X + 8, -38.5]]); oval(c, "#f4d98a", X, -59.5, 1.7, 1.7); }
  c.restore();
}

// ---------- tuvale: zemin, resim, ince altın çerçeve
export function ayarResim(c, w, h, ad) {
  const s = Math.min(w, h) / 100, [a, b] = ZEMIN[ad] || ZEMIN.ses, g = c.createRadialGradient(w * 0.42, h * 0.34, 2, w / 2, h / 2, Math.max(w, h) * 0.78); g.addColorStop(0, a); g.addColorStop(1, b); c.lineJoin = c.lineCap = "round";
  if (ad !== "tr" && ad !== "en") { c.fillStyle = ad === "ortam" ? dusey(c, 0, h, a, b) : g; c.fillRect(0, 0, w, h); }
  c.save(); c.translate((w - 100 * s) / 2, (h - 100 * s) / 2); c.scale(s, s); (R[ad] || R.nisan)(c); c.restore();
}
// seçili dilde mektubun başı: dil değişince kâğıttaki yazı da değişir
export function mektupOrnek(c, w, h, dil) {
  const K = letterScript(dil); kut(c, dusey(c, 0, h, "#fff6dc", [0.6, "#f3e4bd"], [1, "#dfc996"]), 0, 0, w, h); for (let i = 0; i < 46; i++) oval(c, "rgba(196,148,54,.5)", M.rs(i * 3.1) * w, M.rs(i * 7.7 + 2) * h, 0.7, 0.7); c.strokeStyle = "#c79a4a"; c.lineWidth = 1.2; c.strokeRect(4.5, 4.5, w - 9, h - 9); c.textBaseline = "middle"; c.direction = K.rtl ? "rtl" : "ltr";
  const boy = (t, f, kalin) => { let z = f + 0.5; do { z -= 0.5; c.font = `${kalin ? 700 : K.italic ? "italic 600" : 500} ${z}px ${K.font}`; } while (z > 7 && c.measureText(t).width > w - 24); return z; };   // satırların hepsi aynı boyda
  const yaz = (t, y, f, r, kalin) => { boy(t, f, kalin); c.fillStyle = r; c.textAlign = kalin ? "center" : K.rtl ? "right" : "left"; c.fillText(t, kalin ? w / 2 : K.rtl ? w - 12 : 12, y); };
  const U = K.lines.slice(0, 3); yaz(K.head, h * 0.22, h * 0.15, "#8a1f2a", 1); const z = Math.min(...U.map(t => boy(t, h * 0.145))); U.forEach((t, i) => yaz(t, h * (0.44 + i * 0.19), z, "#3a2414"));
}
// penceredeki bütün resimler
export function resimleriBoya(kok) {
  for (const cv of kok.querySelectorAll("canvas[data-ayr]")) {
    const w = cv.clientWidth, h = cv.clientHeight, q = Math.min(3, window.devicePixelRatio || 1), ad = cv.dataset.ayr, an = [ad, w, h, q, cv.dataset.dil || ""].join("|"); if (!w || !h || cv.dataset.an === an) continue;
    cv.width = Math.round(w * q); cv.height = Math.round(h * q); const c = cv.getContext("2d"); c.scale(q, q); try { cv.dataset.dil ? mektupOrnek(c, w, h, cv.dataset.dil) : ayarResim(c, w, h, ad); cv.dataset.an = an; } catch (e) { /* resim olmasa da yazısı okunur */ }
  }
}
