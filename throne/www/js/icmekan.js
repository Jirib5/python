// icmekan.js (2.71): şehzade sarayının içi, 1200 × 800. Duran kısım bir kez boyanır (mimari.js sabit), ateş, buhar ve ışık her karede çizilir.
// Göz 2.87 m yüksekte, ufuk UF; döşemedeki y noktasında bir metre (y - UF) / 2.87 birimdir, ayaktaki kişi (y - UF) * 0.634 birim boyundadır.
import * as M from "./mimari.js";
import { SEAS } from "./flat.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik, kat, rs } = M, TAU = Math.PI * 2;
export const UF = 240, W = 1200, H = 800;
export const boyu = y => (y - UF) * 0.634;            // y noktasında ayakta duran yetişkinin boyu
export const metre = y => (y - UF) / 2.87;            // y noktasında bir metre
export const mev = () => SEAS.snowy ? "kis" : SEAS.bare || SEAS.fall > 0.4 ? "guz" : "";
const golge = (c, x, y, a, b = a * 0.16, k = 0.34) => oval(c, `rgba(18,7,4,${k})`, x, y, a, b);

// Bakır sahan ve tepsi yığını, küp, sepet, odun: odalarda ortak
export function bakirTas(c, x, y, a, r = "#c07a48", ic = "#ead9c2") {   // yandan görünen kalaylı bakır tas; y taban, a yarı en
  c.fillStyle = yatay(c, x - a, x + a, koyu(r, 0.2), [0.3, acik(r, 0.4)], [0.62, r], [1, koyu(r, 0.5)]); c.beginPath(); c.moveTo(x - a, y - a * 0.62); c.quadraticCurveTo(x - a * 0.86, y, x - a * 0.4, y); c.lineTo(x + a * 0.4, y); c.quadraticCurveTo(x + a * 0.86, y, x + a, y - a * 0.62); c.closePath(); c.fill(); oval(c, koyu(r, 0.3), x, y - a * 0.62, a * 1.02, a * 0.2); oval(c, ic, x, y - a * 0.63, a * 0.9, a * 0.15);
}
export function kup(c, x, y, h, r = "#a86a42") {   // toprak küp: y taban
  golge(c, x + h * 0.06, y, h * 0.36, h * 0.07); const g = yatay(c, x - h * 0.36, x + h * 0.36, koyu(r, 0.18), [0.3, acik(r, 0.3)], [0.6, r], [1, koyu(r, 0.55)]); c.fillStyle = g; c.beginPath(); c.moveTo(x - h * 0.17, y - h * 0.9); c.bezierCurveTo(x - h * 0.46, y - h * 0.74, x - h * 0.36, y - h * 0.2, x - h * 0.13, y); c.lineTo(x + h * 0.13, y); c.bezierCurveTo(x + h * 0.36, y - h * 0.2, x + h * 0.46, y - h * 0.74, x + h * 0.17, y - h * 0.9); c.closePath(); c.fill();
  c.strokeStyle = koyu(r, 0.34); c.lineWidth = h * 0.012; for (const v of [0.7, 0.66]) { c.beginPath(); c.ellipse(x, y - h * v, h * 0.345, h * 0.05, 0, 0.1, Math.PI - 0.1); c.stroke(); } oval(c, koyu(r, 0.25), x, y - h * 0.9, h * 0.2, h * 0.055); oval(c, acik(r, 0.2), x, y - h * 0.92, h * 0.2, h * 0.05); oval(c, "#2a1610", x, y - h * 0.92, h * 0.155, h * 0.035);
}
export function sepet(c, x, y, a, h, r = "#b58a4e") {   // hasır sepet: a yarı en, y taban
  golge(c, x, y, a * 1.2, a * 0.2); const g = yatay(c, x - a, x + a, koyu(r, 0.24), [0.32, acik(r, 0.24)], [1, koyu(r, 0.5)]); cokgen(c, g, [[x - a, y - h], [x + a, y - h], [x + a * 0.82, y], [x - a * 0.82, y]]);
  const n = Math.max(3, Math.round(h / (a * 0.16))); for (let j = 0; j < n; j++) for (let i = -5; i < 6; i++) { const v = (j + 0.5) / n, e = a * (0.82 + 0.18 * v); if ((i + j) % 2) oval(c, "rgba(70,40,16,.34)", x + i * e / 5.5, y - h * v, a * 0.085, h / n * 0.42); else oval(c, "rgba(255,236,190,.26)", x + i * e / 5.5, y - h * v, a * 0.08, h / n * 0.36); }
  oval(c, koyu(r, 0.44), x, y - h, a * 1.04, a * 0.22); oval(c, koyu(r, 0.7), x, y - h, a * 0.92, a * 0.17);
}
export function odunYigin(c, x, y, q, sira = 4, en = 5, toh = 1) {   // kesilmiş odun yığını: yuvarlak başları görünür
  golge(c, x, y, q * en * 1.06, q * 0.7); for (let j = 0; j < sira; j++) for (let i = 0; i < en - (j % 2); i++) { const u = rs(i * 7 + j * 13 + toh), X = x + (i - (en - 1 - (j % 2)) / 2) * q * 1.94 + (u - 0.5) * q * 0.24, Y = y - q * (0.92 + j * 1.7), r = q * (0.88 + u * 0.18), k = ["#7a4c2a", "#6a4024", "#855632"][(i + j * 2) % 3]; oval(c, koyu(k, 0.46), X, Y, r, r * 0.97); oval(c, "#d8b07a", X - r * 0.04, Y - r * 0.04, r * 0.8, r * 0.77); c.strokeStyle = "rgba(130,80,36,.55)"; c.lineWidth = q * 0.06; for (const z of [0.56, 0.32]) { c.beginPath(); c.ellipse(X, Y, r * z, r * z * 0.94, 0, 0, TAU); c.stroke(); } cizgi(c, "rgba(110,60,26,.5)", q * 0.05, [X, Y], [X + r * 0.6 * Math.cos(u * 6), Y + r * 0.6 * Math.sin(u * 6)]); }
}
// ağzı kıvrık çuval, içindeki görünür: y taban, s boy
export function acikCuval(c, x, y, s, tane, r = "#cbb48a", toh = 1) {
  golge(c, x + s * 0.04, y, s * 0.5, s * 0.09); const g = yatay(c, x - s * 0.44, x + s * 0.44, koyu(r, 0.2), [0.3, acik(r, 0.32)], [0.6, r], [1, koyu(r, 0.5)]); c.fillStyle = g; c.beginPath(); c.moveTo(x - s * 0.31, y - s * 0.86); c.bezierCurveTo(x - s * 0.42, y - s * 0.6, x - s * 0.52, y - s * 0.12, x - s * 0.36, y - s * 0.01); c.quadraticCurveTo(x, y + s * 0.045, x + s * 0.36, y - s * 0.01); c.bezierCurveTo(x + s * 0.52, y - s * 0.12, x + s * 0.42, y - s * 0.6, x + s * 0.31, y - s * 0.86); c.closePath(); c.fill();
  c.strokeStyle = "rgba(90,60,26,.3)"; c.lineWidth = s * 0.016; for (let i = 0; i < 5; i++) { const a = -0.8 + i * 0.4 + (rs(i + toh) - 0.5) * 0.2; c.beginPath(); c.moveTo(x + a * s * 0.3, y - s * 0.76); c.quadraticCurveTo(x + a * s * 0.5, y - s * 0.45, x + a * s * 0.42, y - s * (0.1 + rs(i * 3 + toh) * 0.2)); c.stroke(); }
  c.fillStyle = yatay(c, x - s * 0.36, x + s * 0.36, koyu(r, 0.1), [0.3, acik(r, 0.46)], [1, koyu(r, 0.36)]); c.beginPath(); c.ellipse(x, y - s * 0.84, s * 0.365, s * 0.125, 0, 0, TAU); c.fill(); c.strokeStyle = koyu(r, 0.4); c.lineWidth = s * 0.014; c.stroke();
  kirp(c, () => { c.beginPath(); c.ellipse(x, y - s * 0.86, s * 0.3, s * 0.09, 0, 0, TAU); c.rect(x - s * 0.3, y - s * 1.2, s * 0.6, s * 0.34); }, () => { oval(c, koyu(tane, 0.34), x, y - s * 0.85, s * 0.3, s * 0.09); oval(c, tane, x, y - s * 0.865, s * 0.27, s * 0.095); oval(c, acik(tane, 0.24), x - s * 0.05, y - s * 0.895, s * 0.17, s * 0.05); for (let i = 0; i < 44; i++) { const a = rs(i * 3 + toh) * TAU, q = Math.sqrt(rs(i * 5 + toh)); oval(c, i % 2 ? koyu(tane, 0.26) : acik(tane, 0.4), x + Math.cos(a) * q * s * 0.27, y - s * 0.87 + Math.sin(a) * q * s * 0.08, s * 0.013, s * 0.009, a); } });
}

// ============================================================ mutfak: üç ocaklı seki, kâgir davlumbazlar, taş döşeme
export const OCAK = [313, 600, 887], AGIZ = [295, 600, 905], KAZ = [320, 600, 880], IC = ["#c8742c", "#efe2bc", "#a8b45a"];
const LAMBA = [[456, 316], [744, 316]];
function davlumbaz(c, x) {
  const g = yatay(c, x - 124, x + 124, koyu("#d9c49c", 0.32), [0.3, "#eddcb6"], [0.62, "#d2ba8e"], [1, koyu("#c9b084", 0.42)]), L = [[x - 46, -6], [x + 46, -6], [x + 50, 74], [x + 122, 336], [x - 122, 336], [x - 50, 74]];
  cokgen(c, "rgba(24,10,6,.26)", [[x - 40, -6], [x + 62, -6], [x + 66, 80], [x + 142, 350], [x - 110, 350]]); cokgen(c, g, L);
  kirp(c, () => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); }, () => {
    for (let i = 0; i < 70; i++) oval(c, i % 2 ? "rgba(255,246,220,.06)" : "rgba(90,54,28,.05)", x - 120 + rs(i * 3 + x) * 240, rs(i * 7 + x) * 340, 6 + rs(i) * 20, 3 + rs(i + 4) * 7, rs(i * 5) - 0.5);
    for (let j = 1; j < 8; j++) { const y = j * 44 - 6, e = y < 74 ? 50 : 50 + (y - 74) * 0.275; cizgi(c, "rgba(84,52,28,.2)", 1.4, [x - e, y], [x + e, y]); for (let i = -2; i < 3; i++) cizgi(c, "rgba(84,52,28,.15)", 1.2, [x + (i + (j % 2 ? 0.5 : 0)) * e * 0.5, y], [x + (i + (j % 2 ? 0.5 : 0)) * (e + 12) * 0.5, y + 44]); }
    const is = c.createRadialGradient(x, 350, 10, x, 350, 190); is.addColorStop(0, "rgba(28,12,6,.6)"); is.addColorStop(0.5, "rgba(28,12,6,.2)"); is.addColorStop(1, "rgba(28,12,6,0)"); c.fillStyle = is; c.fillRect(x - 140, 150, 280, 200);   // is
  });
  // alın kirişi: kalın meşe, demir çengelli
  M.tahta(c, x - 130, 332, 260, 20, "#6b4426", 20, { uzun: 1, toh: x }); kut(c, "rgba(255,226,170,.2)", x - 130, 332, 260, 2.4); kut(c, "rgba(16,6,2,.5)", x - 130, 350, 260, 4); for (const d of [-1, 1]) cokgen(c, yatay(c, x + d * 118 - 12, x + d * 118 + 12, "#cdb78e", "#8e7852"), [[x + d * 106, 352], [x + d * 130, 352], [x + d * 124, 384], [x + d * 112, 384]]);
}
function sekiYuz(c) {   // ocak sekisi: üstü düz taş, önünde üç ateş ağzı
  const x0 = 176, x1 = 1024;
  cokgen(c, dusey(c, 462, 508, "#a99570", "#dccaa2"), [[x0 + 36, 464], [x1 - 36, 464], [x1, 508], [x0, 508]]); for (let i = 1; i < 12; i++) { const u = i / 12; cizgi(c, "rgba(70,44,24,.26)", 1.4, [x0 + 36 + (x1 - x0 - 72) * u, 464], [x0 + (x1 - x0) * u, 508]); } cizgi(c, "rgba(70,44,24,.24)", 1.2, [x0 + 20, 483], [x1 - 20, 483]);
  for (const x of KAZ) { const g = c.createRadialGradient(x, 482, 20, x, 482, 110); g.addColorStop(0, "rgba(22,10,6,.72)"); g.addColorStop(1, "rgba(22,10,6,0)"); c.save(); c.beginPath(); c.rect(x0, 464, x1 - x0, 44); c.clip(); c.fillStyle = g; c.fillRect(x - 110, 440, 220, 80); c.restore(); }
  M.tasDuvar(c, x0, 512, x1 - x0, 90, "#b9a27a", 30, 7, { derz: 0.4 }); kut(c, dusey(c, 504, 516, "#efe0ba", "#b59c70"), x0 - 6, 504, x1 - x0 + 12, 12); kut(c, "rgba(30,14,8,.42)", x0, 516, x1 - x0, 5); kut(c, dusey(c, 560, 602, "rgba(24,10,6,0)", "rgba(24,10,6,.32)"), x0, 560, x1 - x0, 42);
  for (const x of AGIZ) {
    const is = c.createRadialGradient(x, 540, 20, x, 540, 74); is.addColorStop(0, "rgba(22,10,6,.7)"); is.addColorStop(1, "rgba(22,10,6,0)"); c.fillStyle = is; c.fillRect(x - 74, 517, 148, 60);
    c.fillStyle = "#150805"; M.kemerYol(c, x - 38, x + 38, 532, 560, 602); c.fill(); kirp(c, () => M.kemerYol(c, x - 38, x + 38, 532, 560, 602), () => { cokgen(c, "#4a2a1c", [[x - 38, 602], [x + 38, 602], [x + 26, 590], [x - 26, 590]]); kut(c, "rgba(120,60,34,.34)", x - 38, 540, 12, 62); });
    M.kemerTas(c, x - 38, x + 38, 532, 560, 11, 11, "#c9b084", "#9a5a40");
  }
}
// gun: o günün karşılama sözü (yersoz.js); 1 soğan doğranır, 2 ekmekler bez altında, 3 zerde kaynar, 4 orta kazan büyük
export const KAZB = gun => gun === 4 ? 92 : 66;
export function mutfakDur(c, mv, yak, gun = 0) {
  M.tasYer(c, W, 540, H, UF, "#a8916c", { sira: 8, en: 132 });
  for (let i = 0; i < 30; i++) oval(c, i % 3 ? "rgba(60,36,20,.07)" : "rgba(255,244,214,.08)", rs(i * 3) * W, 556 + rs(i * 7) * 240, 26 + rs(i) * 60, 5 + rs(i + 3) * 10);
  M.odaIci(c, W, H, { x0: 118, x1: 1082, y0: 0, y1: 545, uf: UF, en: 250, boy: 552, yer: () => {},
    yan: (g, e, b) => { M.siva(g, 0, 0, e, b, "#cbb389", 3, 3); M.tasDuvar(g, 0, b - 170, e, 170, "#b29a72", 34, 5, { derz: 0.36 }); M.pencere(g, 70, 196, 92, 124, { mv, kepenk: false, nx: 3 }); kut(g, "rgba(60,34,18,.3)", 0, b - 172, e, 3); },
    yan2: (g, e, b) => { M.siva(g, 0, 0, e, b, "#c6ad82", 3, 9); M.tasDuvar(g, 0, b - 170, e, 170, "#ab936c", 34, 8, { derz: 0.36 }); for (const [j, y] of [196, 268, 340].entries()) { kut(g, "rgba(24,10,6,.24)", 26, y + 9, 196, 10); kut(g, "#6b4426", 20, y, 206, 10); kut(g, "rgba(255,226,170,.24)", 20, y, 206, 2); for (let i = 0; i < 4; i++) { const X = 48 + i * 50; if (j === 1) for (let k = 0; k < 5; k++) { oval(g, "#8fa9b6", X, y - 4 - k * 5.4, 22, 4.6); oval(g, k % 2 ? "#f2f3f2" : "#dfe8ec", X, y - 5.4 - k * 5.4, 21, 4); } else if ((i + j) % 2) bakirTas(g, X, y, 22); else for (let k = 0; k < 4; k++) { oval(g, "#7c4a2a", X, y - 4 - k * 6, 23, 5); oval(g, "#cf8a56", X, y - 5.6 - k * 6, 22, 4.4); } } } },
    arka: () => {
      M.siva(c, 118, 0, 964, 545, "#d0b98f", 2.6, 5); for (const x of [342, 600, 858]) {   // ocağın arkası: tuğla örülü, isli
        kirp(c, () => { c.beginPath(); c.rect(x - 104, 316, 208, 152); }, () => { kut(c, "#4a2a1e", x - 104, 316, 208, 152); for (let j = 0; j < 13; j++) for (let i = -1; i < 8; i++) kut(c, kat("#7c4630", "#4c2a20", rs(i * 7 + j * 13 + x)), x - 104 + i * 30 + (j % 2) * 15, 316 + j * 12, 28, 10.4); kut(c, dusey(c, 316, 468, "rgba(10,4,2,.86)", [0.5, "rgba(14,6,3,.6)"], [1, "rgba(20,9,5,.3)"]), x - 104, 316, 208, 152); if (yak) isik(c, x, 468, 130, "255,130,50", 0.3); });
      }
      for (const [x, e] of [[118, 120], [446, 50], [704, 50], [962, 120]]) { M.tasDuvar(c, x, 316, e, 229, "#bba47c", 26, x, { derz: 0.36 }); kut(c, yatay(c, x, x + e, "rgba(20,8,4,.34)", "rgba(20,8,4,0)", "rgba(20,8,4,.34)"), x, 316, e, 229); }
    } });
  for (const x of OCAK) davlumbaz(c, x);
  // iki davlumbaz arasında bakır askısı: demir çubuk; tavalar canlı çizilir (dokununca sallanır)
  for (const x of [456, 744]) { for (const d of [-38, 38]) { cizgi(c, "#2c2420", 4, [x + d, 96], [x + d, 122]); oval(c, "#4a403a", x + d, 96, 5); } cizgi(c, "#3a302a", 6, [x - 50, 122], [x + 50, 122]); cizgi(c, "rgba(255,240,214,.24)", 1.6, [x - 50, 120.4], [x + 50, 120.4]); }
  // soğan ve sarımsak dizileri, duvarın iki ucunda
  for (const [x, r, r2] of [[146, "#b9723a", "#d99a58"], [172, "#e8dfca", "#fbf6e8"], [1030, "#e8dfca", "#fbf6e8"], [1056, "#b9723a", "#d99a58"]]) { oval(c, "#3a302a", x, 172, 4); cizgi(c, "#8a6a3a", 3, [x, 172], [x, 284]); for (let k = 0; k < 13; k++) { const X = x + (k % 2 ? 7 : -7), Y = 190 + k * 8; oval(c, "rgba(24,10,6,.3)", X + 2, Y + 3, 9, 8); oval(c, r, X, Y, 8.6, 7.8); oval(c, r2, X - 2, Y - 2.4, 4.4, 3.4); cizgi(c, "rgba(90,50,20,.4)", 0.9, [X, Y - 7], [X + 1, Y + 6]); } }
  sekiYuz(c); for (const x of KAZ) for (const d of [-1, 0, 1]) cizgi(c, "#241c1a", 6, [x + d * 50, 462 + (d ? 0 : 6)], [x + d * 58, 492 + (d ? 0 : 6)]);   // demir sacayak
  for (const [i, x] of KAZ.entries()) M.kazan(c, x, 482, i === 1 ? KAZB(gun) : 66, { ic: !yak ? "#5a3626" : i === 1 && gun === 3 ? "#f0ae14" : IC[i] });
  // sekinin üstünde: güğüm, tuz kabı, kepçelik
  for (const [x, h] of [[452, 52], [752, 46]]) { c.fillStyle = yatay(c, x - h * 0.3, x + h * 0.3, "#6e3c20", [0.32, "#e0a070"], [0.62, "#b06a3c"], [1, "#55290f"]); c.beginPath(); c.moveTo(x - h * 0.13, 494 - h); c.quadraticCurveTo(x - h * 0.1, 494 - h * 0.72, x - h * 0.34, 494 - h * 0.44); c.quadraticCurveTo(x - h * 0.4, 494 - h * 0.1, x - h * 0.2, 494); c.lineTo(x + h * 0.2, 494); c.quadraticCurveTo(x + h * 0.4, 494 - h * 0.1, x + h * 0.34, 494 - h * 0.44); c.quadraticCurveTo(x + h * 0.1, 494 - h * 0.72, x + h * 0.13, 494 - h); c.closePath(); c.fill(); c.strokeStyle = "#7a4526"; c.lineWidth = h * 0.07; c.beginPath(); c.moveTo(x + h * 0.12, 494 - h * 0.92); c.quadraticCurveTo(x + h * 0.56, 494 - h * 0.8, x + h * 0.32, 494 - h * 0.36); c.stroke(); oval(c, "#d8925c", x, 494 - h * 1.01, h * 0.15, h * 0.05); }
  // odun yığını sağda, su küpleri solda
  odunYigin(c, 1092, 622, 14, 5, 5, 3); kup(c, 128, 612, 122); kup(c, 74, 640, 104, "#8f5a3c"); oval(c, "#caa46a", 128, 500, 26, 7); oval(c, "#a8804a", 128, 498, 24, 5.6);   // ağzında hasır kapak
  // tezgâh: kalın tahta, üstünde un serili
  golge(c, 190, 746, 190, 18, 0.32); for (const [x, y, w] of [[64, 600, 13], [306, 600, 13]]) kut(c, "#3e2414", x, y, w, 118); kut(c, "#4a2c18", 58, 690, 268, 10);
  M.tahta(c, 34, 574, 312, 34, "#a97a4c", 17, { uzun: 1, toh: 4 }); cokgen(c, "rgba(255,238,200,.12)", [[60, 574], [320, 574], [346, 608], [34, 608]]); kut(c, dusey(c, 608, 632, "#8a5c34", "#5a3720"), 34, 608, 312, 24); kut(c, "rgba(255,228,180,.3)", 34, 608, 312, 2.4); kut(c, "rgba(16,6,2,.42)", 46, 632, 288, 7); for (const x of [46, 316]) kut(c, yatay(c, x, x + 18, "#8f6238", [0.4, "#74492a"], [1, "#40240f"]), x, 632, 18, 114);
  if (yak && gun === 1) {   // doğrama tahtası: yarım soğanlar, halkalar, doğranmış yığın
    cokgen(c, "rgba(40,18,6,.34)", [[150, 594], [334, 594], [346, 612], [138, 612]]); M.tahta(c, 148, 582, 190, 20, "#d3a66c", 20, { uzun: 1, toh: 9 }); kut(c, dusey(c, 602, 610, "#a87a46", "#7a5228"), 148, 602, 190, 8); kut(c, "rgba(255,240,206,.36)", 148, 582, 190, 2);
    for (const [x, y, r] of [[172, 586, 13], [198, 592, 12]]) { oval(c, "rgba(60,34,16,.36)", x + 2, y + 4, r, r * 0.62); oval(c, "#a8623a", x, y, r, r * 0.76); oval(c, "#fbf4e6", x, y - 1.4, r * 0.88, r * 0.62); for (const q of [0.68, 0.46, 0.24]) { c.strokeStyle = "rgba(168,150,176,.7)"; c.lineWidth = 1.1; c.beginPath(); c.ellipse(x, y - 1.4, r * 0.88 * q, r * 0.62 * q, 0, 0, TAU); c.stroke(); } }
    oval(c, "rgba(60,34,16,.26)", 306, 598, 28, 6); for (let i = 0; i < 90; i++) { const a = rs(i * 3) * TAU, q = Math.sqrt(rs(i * 7)), X = 306 + Math.cos(a) * q * 25, Y = 596 - (1 - q) * 11 + Math.sin(a) * q * 4; kut(c, ["#fdf8ec", "#f1e8d4", "#e4dcc8", "#f6eef2"][i % 4], X - 2, Y - 1.4, 4, 2.6); }
    for (const [x, y] of [[104, 562], [126, 566], [84, 570], [112, 576]]) { oval(c, "rgba(40,18,6,.3)", x + 2, y + 9, 12, 5); oval(c, "#8f4c2a", x, y, 11.6, 10.6); oval(c, "#c87a4a", x - 1.6, y - 1.6, 9, 8); oval(c, "rgba(255,226,190,.6)", x - 4, y - 4, 3, 2.4); cizgi(c, "#a87a46", 2, [x + 1, y - 9], [x + 3, y - 15]); }
  } else if (yak && gun === 2) {   // fırından yeni çıkmış ekmekler, üstünde çizgili keten bez
    M.tahta(c, 176, 586, 152, 14, "#c99a62", 14, { uzun: 1, toh: 5 }); oval(c, "rgba(40,18,6,.34)", 252, 600, 78, 10);
    for (const [x, y] of [[206, 584], [252, 588], [298, 584], [230, 566], [276, 566]]) { oval(c, "#94541f", x, y + 3, 33, 13); oval(c, "#d4903f", x, y, 31.5, 12); oval(c, "#efbc72", x - 3, y - 3, 21, 6.6); }
    c.beginPath(); c.moveTo(168, 594); c.bezierCurveTo(176, 566, 196, 548, 228, 546); c.bezierCurveTo(262, 541, 290, 546, 306, 560); c.bezierCurveTo(316, 570, 318, 580, 322, 588); c.quadraticCurveTo(306, 584, 298, 594); c.quadraticCurveTo(284, 590, 274, 600); c.quadraticCurveTo(256, 594, 244, 602); c.quadraticCurveTo(226, 594, 212, 601); c.quadraticCurveTo(196, 592, 182, 599); c.closePath(); c.fillStyle = dusey(c, 544, 602, "#fdf8ec", [0.5, "#efe4cc"], [1, "#cdbd98"]); c.fill(); c.strokeStyle = "#a8946a"; c.lineWidth = 1.4; c.stroke();
    for (const [a, b, d] of [[196, 206, 186], [214, 222, 208], [290, 284, 300]]) { c.strokeStyle = "rgba(38,74,128,.72)"; c.lineWidth = 3; c.beginPath(); c.moveTo(a, 556); c.quadraticCurveTo(b, 572, d, 594); c.stroke(); } for (const [x, y, e] of [[236, 556, 20], [262, 562, 26], [250, 578, 22]]) { c.strokeStyle = "rgba(120,96,56,.4)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - e, y + 6); c.quadraticCurveTo(x, y - 4, x + e, y + 5); c.stroke(); }
  } else {
  for (let i = 0; i < 40; i++) oval(c, `rgba(252,246,230,${0.24 + rs(i) * 0.4})`, 196 + rs(i * 3) * 140, 580 + rs(i * 5) * 24, 3 + rs(i * 7) * 13, 1.4 + rs(i + 5) * 3.4);
  oval(c, "rgba(60,34,16,.3)", 256, 600, 56, 9); oval(c, "#e6d7b0", 256, 597, 54, 9); oval(c, "#f7edd0", 254, 595, 50, 7.6);   // açılan hamur
  }
  for (const [x, y, r] of [[92, 590, 34], [148, 584, 32], [118, 576, 32]]) { oval(c, "rgba(40,18,6,.3)", x + 3, y + 6, r, r * 0.32); oval(c, "#a4642c", x, y + 2, r, r * 0.34); oval(c, "#d99a4e", x, y - 1.4, r * 0.94, r * 0.3); oval(c, "#efbd74", x - r * 0.1, y - 3.4, r * 0.62, r * 0.17); for (let k = -2; k < 3; k++) cizgi(c, "rgba(150,88,34,.6)", 1.6, [x + k * r * 0.3 - 5, y - 5], [x + k * r * 0.3 + 6, y + 4]); for (let k = 0; k < 9; k++) oval(c, "#fbf0d0", x + (rs(k + x) - 0.5) * r * 1.4, y - 1 + (rs(k * 3 + x) - 0.5) * r * 0.36, 1.3, 0.9); }
  // tezgâhın önünde sebze sepetleri
  sepet(c, 66, 782, 48, 40); for (const [x, y, r, k] of [[42, 736, 15, "#8a2f62"], [66, 730, 17, "#7d2857"], [92, 737, 15, "#8f3468"], [54, 742, 13, "#7d2857"], [80, 743, 14, "#8a2f62"]]) { oval(c, koyu(k, 0.4), x, y + 2, r, r * 0.8); oval(c, k, x, y, r * 0.96, r * 0.76); oval(c, "rgba(255,226,240,.4)", x - r * 0.3, y - r * 0.3, r * 0.3, r * 0.16, -0.4); cizgi(c, "#5d7a34", 3, [x + r * 0.2, y - r * 0.62], [x + r * 0.34, y - r]); }
  if (yak) for (const x of AGIZ) { c.save(); c.globalCompositeOperation = "screen"; const g = c.createRadialGradient(x, 606, 6, x, 606, 150); g.addColorStop(0, "rgba(255,150,64,.34)"); g.addColorStop(1, "rgba(255,120,40,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(x, 622, 150, 46, 0, 0, TAU); c.fill(); c.restore(); }
  for (const k of [0, 9, 18]) M.huzme(c, [54 + k, 102 - k, 262], [236 + k * 2, 440 - k * 2, 790], 0.05); M.kenarGolge(c, W, H, 0.4);
}
// askıdaki bakır: tip 0 tava, 1 kepçe, 2 kevgir; (x, 122) çubukta, a sallanma açısı
export function askiBakir(c, x, tip, a) {
  c.save(); c.translate(x, 122); c.rotate(a); c.lineCap = "round"; c.strokeStyle = "#2c2420"; c.lineWidth = 2.6; c.beginPath(); c.arc(0, 3, 4, 0, TAU); c.stroke();
  if (tip) { cizgi(c, "#5a2f18", 6, [0, 8], [0, 62]); cizgi(c, "#c98552", 3, [-0.6, 8], [-0.6, 62]); oval(c, "#5a2f18", 0, 74, 17, 15); oval(c, "#d08a56", -1, 73, 15, 13); oval(c, "#f0c39a", -5, 69, 5, 4); if (tip === 2) for (let i = 0; i < 9; i++) oval(c, "#5a2f18", -8 + (i % 3) * 7.6, 66 + (i / 3 | 0) * 7, 1.5); }
  else { kut(c, "#6a3a1e", -4, 8, 8, 24); oval(c, "#4e2712", 1.5, 52, 25, 25.5); oval(c, "#c47a46", 0, 50, 24, 24.4); oval(c, "#e3a878", -3, 46, 17, 17); oval(c, "#b86c3c", -1, 49, 15, 15.4); oval(c, "rgba(255,240,216,.5)", -9, 40, 5, 3, -0.7); }
  c.restore();
}
const ASKI = [[420, 1], [456, 0], [494, 2], [706, 2], [744, 0], [780, 1]];
export function mutfakCanli(c, t, yak, vur = 9, gun = 0) {
  for (const [i, [x, tip]] of ASKI.entries()) askiBakir(c, x, tip, Math.sin(t * 0.7 + i) * 0.012 + (vur < 2.6 ? Math.sin(vur * 8 - i * 0.8) * 0.36 * Math.max(0, 1 - vur / 2.6) : 0));
  if (!yak) { for (const [i, x] of AGIZ.entries()) if (i) for (let k = 0; k < 7; k++) oval(c, `rgba(${210 + (k % 2) * 40},${70 + (k % 3) * 24},24,${0.5 + 0.25 * Math.sin(t * 1.6 + k + i)})`, x - 22 + k * 7.2, 594 - (k % 2) * 3, 4.6, 2.6); return; }
  for (const [i, x] of AGIZ.entries()) { kirp(c, () => M.kemerYol(c, x - 37, x + 37, 533, 560, 602), () => { if (!i) { c.beginPath(); c.rect(200, 500, 200, 74); c.clip(); } M.alev(c, x, 598, 40, t + x, { isik: 2.4 }); }); isik(c, x, 596, 96, "255,150,60", 0.15 + 0.03 * Math.sin(t * 9 + i * 2)); }
  if (gun === 2) M.buhar(c, 244, 548, 66, t, "ak", 0.62, 6);
  for (const [i, x] of KAZ.entries()) { const f = i === 1 ? KAZB(gun) / 66 : 1, yu = 482 - 64 * f; for (let k = 0; k < 5; k++) { const u = (t * 1.3 + k * 0.23 + i * 0.4) % 1; c.strokeStyle = `rgba(255,250,230,${0.7 * (1 - u)})`; c.lineWidth = 1.4; c.beginPath(); c.ellipse(x + (rs(k + i * 5) - 0.5) * 74 * f, yu + (rs(k * 3 + i) - 0.5) * 7, 2 + u * 8, 1 + u * 2.6, 0, 0, TAU); c.stroke(); } M.buhar(c, x, yu - 10, 108, t + i * 1.7, "ak", 0.6, 6); }
}
export function mutfakOn(c) {   // gelip geçen aşçının önünde duranlar: çuvallar
  acikCuval(c, 1078, 716, 112, "#f3ecda", "#cdb78e", 2); acikCuval(c, 1160, 722, 118, "#efe2c0", "#c4ab7e", 5); acikCuval(c, 1012, 752, 118, "#c8582c", "#d2bc92", 3); acikCuval(c, 1108, 768, 122, "#cf9f5a", "#c9b086", 7);
}
