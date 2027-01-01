// Cülûs-ı Hümayun (2.71'de yeniden çizildi): biat töreni Topkapı'nın ikinci avlusunda, Babüssaâde'nin geniş saçağının altına konan altın Bayram tahtının önünde yapılırdı.
// Paşalar ve kazaskerler sırayla gelir, diz çöküp padişahın eteğini öper, arkasını dönmeden yerine çekilir; yeniçeriler revakların önünde sessizce saf tutar. 22 Aralık 1574, kar.
// drawCulus(ctx, w, h, u, ruler, nameOf): u törenin saniyesi. Sıra bitince (yaklaşık yarım dakika) herkes yerinde durur.
import { nameTag } from "./talker.js";
import { PASHA_LOOK } from "./court.js";
import { _t } from "./i18n.js";
import { person } from "./life.js";
import { tahtFigur, kendiPadisah } from "./sehzadeler.js";
import { seated } from "./flat.js";
import { kisi } from "./hareket.js";
import { derin } from "./derin.js";
import { sahne, arasi, orta } from "./filmkit.js";
import { egilen } from "./biat.js";
import { altinTaht } from "./tahtciz.js";
import { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, rs, isik, gok, selvi, tasDuvar, tahta, mermer, siva, cini, ciniBordur, yaziKusak, kemerYol, kemerTas, sutun, kubbe, pencere, tasYer, yerHali, yerYuz, kandil } from "./mimari.js";

const W = 1200, H = 800, B = derin(600, 318, 900, 3), X = v => 600 + v, KAR = "#f3f7fb";
const TAHT = { x: 600, y: 539, k: 0.694 }, SOL = [[-2.5, 11.7], [-3.25, 10.7], [-4.05, 9.7], [-4.9, 8.7]], SAG = [[2.45, 11.8], [3.2, 10.8], [4, 9.8], [4.85, 8.8]];

// revaklı yan kanat (d: -1 sol, 1 sağ): çinili duvar, mermer sütunlar, karlı kurşun saçak
function kanat(c, d) {
  const e = (a, b) => d < 0 ? [X(-b), b - a] : [X(a), b - a], R = (r, a, b, y, h) => { const [x, w] = e(a, b); kut(c, r, x, y, w, h); };
  { const [x, w] = e(226, 640); siva(c, x, 240, w, 226, "#dccdb2", 3, 4 + d); for (let i = 0; i < 3; i++) { const q = d * (300 + i * 134); cini(c, X(q) - 44, 340, 88, 74, 15, i % 2, i + 2); kut(c, "#a98d5c", X(q) - 46, 336, 92, 4); kut(c, "#a98d5c", X(q) - 46, 412, 92, 4); if (i === 1) { c.fillStyle = "#e6dcc6"; kemerYol(c, X(q) - 30, X(q) + 30, 318, 346, 466); c.fill(); c.fillStyle = "#3c2016"; kemerYol(c, X(q) - 23, X(q) + 23, 328, 352, 466); c.fill(); kirp(c, () => kemerYol(c, X(q) - 23, X(q) + 23, 328, 352, 466), () => { tahta(c, X(q) - 23, 326, 46, 142, "#6b3d24", 11, { dik: 1 }); kut(c, "#24100a", X(q) - 1, 326, 2, 142); }); } else pencere(c, X(q) - 21, 262, 42, 58, { mv: "kis", kepenk: false }); } }
  R(dusey(c, 224, 330, "rgba(38,18,26,.62)", "rgba(38,18,26,.12)"), 226, 640, 224, 110); R("rgba(38,18,26,.14)", 226, 640, 330, 136);
  // ön yüz: kemerler
  const S = [300, 462, 624], y0 = 228, uz = 324; const [x, w] = e(270, 640); c.save(); c.beginPath(); c.rect(x, y0, w, uz - y0); for (let i = 0; i < 2; i++) { const [a, g] = e(S[i] + 13, S[i + 1] - 13); kemerYol(c, a, a + g, 262, uz, uz + 0.01, 1); } { const [a, g] = e(S[2] + 13, 770); kemerYol(c, a, a + g, 262, uz, uz + 0.01, 1); } c.clip("evenodd"); tasDuvar(c, x, y0, w, uz - y0 + 1, "#dfd3bc", 17, 6 + d); kut(c, dusey(c, y0, uz, "rgba(40,24,40,.3)", "rgba(40,24,40,.04)"), x, y0, w, uz - y0); c.restore();
  for (let i = 0; i < 2; i++) { const [a, g] = e(S[i] + 13, S[i + 1] - 13); kemerTas(c, a, a + g, 262, uz, 12, 15, "#efe6d4", "#a9584a"); } { const [a, g] = e(S[2] + 13, 770); kemerTas(c, a, a + g, 262, uz, 12, 15, "#efe6d4", "#a9584a"); }
  cizgi(c, "#3a2c28", 2, [x, uz + 4], [x + w, uz + 4]); for (const s of S) sutun(c, X(d * s), uz - 2, 499, 9.5, { renk: s === 462 ? "#90a396" : "#e4dccb" });
  // saçak: altı gölgeli, üstü karlı
  const [a] = e(262, 640), v = 640 - 262; cokgen(c, dusey(c, 212, 232, "#4a2c20", "#6a4430"), [[a, 214], [a + v, 214], [a + v, 232], [a, 232]]); for (let i = 0; i < 19; i++) kut(c, "rgba(24,10,8,.5)", a + 6 + i * 20, 222, 5, 9); cokgen(c, dusey(c, 178, 216, "#ffffff", "#d5deea"), [[a, 216], [a + v, 216], [a + v + (d < 0 ? 0 : 0), 180], [a, 180]]); for (let i = 0; i < 16; i++) cizgi(c, "rgba(116,132,156,.3)", 1.2, [a + 10 + i * 24, 182], [a + 6 + i * 24.6, 215]); kut(c, "rgba(96,110,134,.55)", a, 213, v, 3);
}
function kapi(c) {
  // ---- kapının duvarı (saçağın dibinde)
  mermer(c, X(-262), 200, 524, 276, "#eee5d3", 2.6, 6);
  for (const d of [-1, 1]) { const m = X(d * 166); cini(c, m - 66, 262, 132, 112, 22, 0, 3 + d); ciniBordur(c, m - 66, 250, 132, 12); c.strokeStyle = "#b98f42"; c.lineWidth = 2.4; c.strokeRect(m - 67, 249, 134, 126); mermer(c, m - 66, 380, 132, 92, "#e2d6c0", 2, 9 + d); for (const k of [-33, 33]) { c.strokeStyle = "rgba(120,92,60,.4)"; c.lineWidth = 1.6; c.strokeRect(m + k - 27, 390, 54, 72); } }
  yaziKusak(c, X(-92), 214, 184, 40, "#173f34", "#f0d68a", "besmele"); c.strokeStyle = "#c99a3e"; c.lineWidth = 2; c.strokeRect(X(-92), 214, 184, 40);
  const yol = () => kemerYol(c, X(-68), X(68), 266, 330, 476); c.fillStyle = "#efe6d2"; kemerYol(c, X(-80), X(80), 254, 326, 476); c.fill(); yol(); c.fillStyle = "#170b0c"; c.fill();
  kirp(c, yol, () => { kut(c, dusey(c, 266, 476, "#241216", "#4a2a20"), X(-68), 260, 136, 216); isik(c, 600, 420, 90, "255,196,110", 0.5); for (const d of [-1, 1]) { const a = X(d * 68), b = X(d * 36); cokgen(c, yatay(c, Math.min(a, b), Math.max(a, b), d < 0 ? "#7c4a2a" : "#3c1f14", d < 0 ? "#4a2616" : "#6e4026"), [[a, 262], [b, 290], [b, 466], [a, 478]]); for (const y of [320, 362, 404, 446]) { cizgi(c, "#d9b25a", 2.4, [a, y], [b, y - (y - 380) * 0.12]); oval(c, "#f2d488", (a + b) / 2, y - (y - 380) * 0.06, 3, 3.6); } } });
  kemerTas(c, X(-68), X(68), 266, 330, 13, 19, "#f1e9d8", "#a5503f");
  kut(c, dusey(c, 196, 330, "rgba(30,12,22,.62)", "rgba(30,12,22,.06)"), X(-262), 196, 524, 134);
  // ---- mermer sofa ve basamağı
  cokgen(c, dusey(c, 468, 515, "#cfc3ae", "#efe7d8"), [[X(-282), 468], [X(282), 468], [X(366), 515], [X(-366), 515]]); for (const k of [-0.66, -0.33, 0, 0.33, 0.66]) cizgi(c, "rgba(90,70,56,.28)", 1, [X(282 * k), 468], [X(366 * k), 515]); for (const y of [480, 495]) cizgi(c, "rgba(90,70,56,.25)", 1, [X(-282 - (y - 468) * 1.8), y], [X(282 + (y - 468) * 1.8), y]); kut(c, dusey(c, 515, 527, "#d6cab6", "#a5977f"), X(-366), 515, 732, 12); cizgi(c, "rgba(255,255,255,.8)", 1.4, [X(-366), 515], [X(366), 515]); kut(c, dusey(c, 527, 538, "rgba(40,24,30,.36)", "rgba(40,24,30,0)"), X(-366), 527, 732, 12);
  // ---- sundurma: dört sütun, üç kemer
  const S = [-315, -128, 128, 315], T = [244, 221, 244], u = 305; c.save(); c.beginPath(); c.rect(X(-331), 186, 662, u - 186); for (let i = 0; i < 3; i++) kemerYol(c, X(S[i] + 15), X(S[i + 1] - 15), T[i], u, u + 0.01, 1); c.clip("evenodd"); mermer(c, X(-331), 186, 662, u - 185, "#e9dfca", 2.4, 3); kut(c, dusey(c, 186, u, "rgba(34,14,24,.5)", "rgba(34,14,24,.05)"), X(-331), 186, 662, u - 186); c.restore();
  for (let i = 0; i < 3; i++) kemerTas(c, X(S[i] + 15), X(S[i + 1] - 15), T[i], u, 15, i === 1 ? 23 : 17, "#f3ebda", "#a5463a");
  for (const s of [-128, 128]) for (const [r, k] of [[17, "#b98f42"], [14.6, "#1d4f7c"], [6, "#a8323c"]]) oval(c, k, X(s), 238, r, r); for (const s of [-128, 128]) for (let a = 0; a < 8; a++) oval(c, "#efe3bc", X(s) + Math.cos(a * 0.785) * 9.6, 238 + Math.sin(a * 0.785) * 9.6, 2.9, 1.8, a * 0.785);
  cizgi(c, "#3a2c28", 2.4, [X(-315), u + 5], [X(315), u + 5]); S.forEach((s, i) => sutun(c, X(s), u - 3, 513, 13, { renk: i === 1 || i === 2 ? "#8fa694" : "#d9c3b4" }));
}
// geniş saçak, karlı çatı ve kubbe
function sacak(c) {
  kubbe(c, 600, 112, 147, { y: 0.51, kasnak: 17, kar: true, al: 0.19 });
  cokgen(c, dusey(c, 108, 138, "#ffffff", "#ccd8e6"), [[X(-214), 110], [X(214), 110], [X(440), 137], [X(-440), 137]]); for (let i = -9; i <= 9; i++) cizgi(c, "rgba(112,130,156,.32)", 1.4, [X(i * 22), 111], [X(i * 46), 136]);
  // alttan görünen boyalı tavan
  yerYuz(c, [188, X(-332), X(332)], [159, X(-436), X(436)], 860, 110, (g, E, Y) => { kut(g, "#6e2420", 0, 0, E, Y); for (let i = 0; i < 22; i++) for (let j = 0; j < 3; j++) { const x = (i + 0.5) * E / 22, y = (j + 0.5) * Y / 3; cokgen(g, "#23584c", [[x - 17, y], [x, y - 16], [x + 17, y], [x, y + 16]]); g.strokeStyle = "#d8ac48"; g.lineWidth = 2; g.stroke(); oval(g, "#f0cf80", x, y, 5, 4.4); } for (let i = 0; i <= 22; i++) kut(g, "#c79a4a", i * E / 22 - 1.2, 0, 2.4, Y); });
  cokgen(c, "rgba(26,8,14,.5)", [[X(-332), 188], [X(332), 188], [X(436), 159], [X(-436), 159]]);
  // alın tahtası: yaldızlı oyma, altında dilimli etek
  kut(c, dusey(c, 137, 160, "#2c6a58", "#17453a"), X(-440), 137, 880, 23); kut(c, "#e3b95c", X(-440), 137, 880, 3); kut(c, "#e3b95c", X(-440), 156, 880, 3); for (let i = 0; i < 44; i++) { const x = X(-430 + i * 20); if (i % 2) { oval(c, "#f2d488", x, 148, 5.4, 4.4); oval(c, "#a8323c", x, 148, 2.4, 2); } else for (const a of [-1, 1]) oval(c, "#e3b95c", x + a * 3.4, 148, 4.4, 1.9, a * 0.7); }
  for (let i = 0; i < 55; i++) { const x = X(-440 + i * 16); c.fillStyle = i % 2 ? "#d8ac48" : "#8f2a2e"; c.beginPath(); c.moveTo(x, 159); c.lineTo(x + 16, 159); c.quadraticCurveTo(x + 15, 168, x + 8, 171); c.quadraticCurveTo(x + 1, 168, x, 159); c.fill(); }
  c.fillStyle = KAR; c.beginPath(); c.moveTo(X(-444), 138); c.lineTo(X(444), 138); for (let i = 0; i <= 44; i++) { const x = X(444 - i * 20.2); c.quadraticCurveTo(x + 10, 142 + rs(i * 3) * 5, x, 139 + rs(i * 7) * 2); } c.closePath(); c.fill();
}
// tahta uzanan yolluk: lacivert bordürde rozetler, kırmızı zeminde ardı ardına şemseler
function yolluk(c) {
  c.fillStyle = "rgba(14,4,6,.3)"; c.beginPath(); c.moveTo(X(-73), 548); c.lineTo(X(73), 548); c.lineTo(X(160), 815); c.lineTo(X(-160), 815); c.fill();
  yerYuz(c, [548, X(-72), X(72)], [812, X(-154.6), X(154.6)], 260, 1240, (g, E, Y) => {
    kut(g, "#8a2230", 0, 0, E, Y); kut(g, "#1c2f55", 6, 6, E - 12, Y - 12); kut(g, "#d9b25a", 10, 10, E - 20, 3); for (const x of [10, E - 13]) kut(g, "#d9b25a", x, 10, 3, Y - 20); kut(g, "#8d2531", 46, 46, E - 92, Y - 46); for (const x of [43, E - 46]) kut(g, "#d9b25a", x, 43, 3, Y - 43); kut(g, "#d9b25a", 43, 43, E - 86, 3);
    const gul = (x, y, r, a, b) => { for (let i = 0; i < 8; i++) oval(g, a, x + Math.cos(i * 0.785) * r * 0.62, y + Math.sin(i * 0.785) * r * 0.62, r * 0.4, r * 0.24, i * 0.785); oval(g, b, x, y, r * 0.34, r * 0.34); };
    for (let i = 0; i * 38 < Y; i++) for (const x of [28, E - 28]) { gul(x, 28 + i * 38, 11, i % 2 ? "#e6c670" : "#d86a5c", i % 2 ? "#a8323c" : "#f2e2b0"); g.strokeStyle = "rgba(120,170,150,.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 40 + i * 38); g.quadraticCurveTo(x + (i % 2 ? 7 : -7), 47 + i * 38, x, 54 + i * 38); g.stroke(); } for (let i = 1; i < 6; i++) gul(28 + i * 34, 28, 11, i % 2 ? "#e6c670" : "#d86a5c", i % 2 ? "#a8323c" : "#f2e2b0");
    for (let i = 0; i * 196 < Y; i++) { const y = 150 + i * 196, m = E / 2, sem = (q, r) => { g.fillStyle = r; g.beginPath(); for (let k = 0; k <= 48; k++) { const a = k / 48 * Math.PI * 2, R = 1 + 0.09 * Math.cos(a * 12); g.lineTo(m + Math.cos(a) * 56 * q * R, y + Math.sin(a) * 74 * q * R); } g.closePath(); g.fill(); }; sem(1.06, "#d9b25a"); sem(1, "#1c2f55"); sem(0.72, "#d9b25a"); sem(0.68, "#a8323c"); gul(m, y, 26, "#f0dca0", "#1c2f55"); for (let k = 0; k < 8; k++) gul(m + Math.cos(k * 0.785 + 0.39) * 46, y + Math.sin(k * 0.785 + 0.39) * 61, 6, "#e6c670", "#d86a5c");
      for (const d of [-1, 1]) { cokgen(g, "#d9b25a", [[m, y + d * 82], [m - 9, y + d * 92], [m, y + d * 104], [m + 9, y + d * 92]]); for (const k of [-1, 1]) { gul(m + k * 62, y + d * 88, 13, "#2f6a72", "#e6c670"); g.strokeStyle = "#d9a25a"; g.lineWidth = 2.2; g.beginPath(); g.moveTo(m + k * 14, y + d * 92); g.quadraticCurveTo(m + k * 36, y + d * 74, m + k * 50, y + d * 88); g.stroke(); } } }
    const G = g.createLinearGradient(0, 0, E, 0); G.addColorStop(0, "rgba(20,4,8,.16)"); G.addColorStop(0.5, "rgba(255,230,190,.07)"); G.addColorStop(1, "rgba(20,4,8,.2)"); g.fillStyle = G; g.fillRect(0, 0, E, Y);
  });
}
function dur(c) {
  gok(c, W, 470, "kis", { bulut: 6, toh: 4 }); kut(c, dusey(c, 0, 330, "rgba(255,226,186,0)", "rgba(255,226,186,.34)"), 0, 0, W, 330);
  // ardında: haremin kubbeleri (solda), matbah bacaları (sağda), iç avlunun selvileri
  for (const [x, y, r] of [[66, 176, 46], [168, 184, 34]]) kubbe(c, x, y, r, { kasnak: 12, kar: true, al: 0.3 });
  for (const [x, h, i] of [[24, 128, 1], [118, 150, 2], [232, 176, 3], [262, 138, 4], [938, 142, 5], [972, 182, 6]]) selvi(c, x, 214, h, "kis", i);
  for (let i = 0; i < 4; i++) { const x = 1026 + i * 52; cokgen(c, yatay(c, x - 19, x + 19, "#cfc4b2", [0.32, "#f0e8d8"], [1, "#a2937c"]), [[x - 19, 216], [x - 11, 128], [x + 11, 128], [x + 19, 216]]); kubbe(c, x, 130, 13, { kar: true, alem: false, y: 0.7 }); kut(c, "#d9cfbd", x - 6, 104, 12, 18); kut(c, "#54443c", x - 4.4, 106, 8.8, 8); oval(c, KAR, x, 104, 7.6, 3); }
  // yer: kürenmiş taş avlu
  tasYer(c, W, 463, H, 318, "#c9c0b2", { vx: 600, sira: 15, en: 150 }); kut(c, dusey(c, 463, H, "rgba(214,226,242,.3)", "rgba(120,110,128,.16)"), 0, 463, W, H - 463);
  kanat(c, -1); kanat(c, 1); kapi(c); sacak(c);
  // avlunun ortası kürenmiş; iki yanda kar olduğu gibi durur, kenarı kürek izli
  for (const d of [-1, 1]) {
    const K = []; for (let i = 0; i <= 26; i++) { const u = i / 26, y = 524 + u * u * 0.45 * 280 + u * 0.55 * 280, a = 352 + (y - 524) * 0.62 + (rs(i * 5 + d * 3) - 0.5) * (18 + u * 46); K.push([X(d * a), y]); }
    const yol = (o, q) => { c.beginPath(); c.moveTo(X(d * 640), 520); c.lineTo(K[0][0], 522); for (let i = 0; i < K.length - 1; i++) c.quadraticCurveTo(K[i][0] - d * o, K[i][1] + q, (K[i][0] + K[i + 1][0]) / 2 - d * o, (K[i][1] + K[i + 1][1]) / 2 + q); c.lineTo(X(d * 640), H + 20); c.closePath(); };
    yol(7, 7); c.fillStyle = "rgba(84,92,124,.4)"; c.fill(); yol(2, 3); c.fillStyle = "#b9c6d8"; c.fill(); yol(0, 0); const g = c.createLinearGradient(X(d * 640), 0, X(d * 330), 0); g.addColorStop(0, "#e3ebf4"); g.addColorStop(1, "#fbfdff"); c.fillStyle = g; c.fill();
    c.save(); yol(0, 0); c.clip(); for (let i = 0; i < 40; i++) { const u = rs(i * 7 + d), y = 530 + u * 270, x = X(d * (400 + rs(i * 3) * 220)), w = 20 + u * 50; const G = c.createRadialGradient(x, y, 0, x, y, w); G.addColorStop(0, i % 2 ? "rgba(150,172,206,.24)" : "rgba(255,255,255,.7)"); G.addColorStop(1, "rgba(200,214,232,0)"); c.save(); c.translate(0, y); c.scale(1, 0.24); c.translate(0, -y); c.fillStyle = G; c.fillRect(x - w, y - w, w * 2, w * 2); c.restore(); }
    for (let i = 0; i < 9; i++) { const y = 566 + i * 21, k = (y - 318) / 220, x = X(d * (430 + i * 16 + (i % 2) * 9 * k)); oval(c, "rgba(112,134,172,.45)", x, y, 6.5 * k, 2.6 * k); oval(c, "rgba(255,255,255,.7)", x, y + 2 * k, 6.5 * k, 1 * k); } c.restore();
  }
  // yeniçeri safları: revakların önünde ikişer sıra
  const TEN = ["#d9a882", "#c98e68", "#e3b896", "#b98058", "#e8c2a0"], SAK = [null, "#2a1a10", null, "#4a2e1a", null, "#1a120c"], DOL = ["#8a2a2c", "#2c4c78", "#8a2a2c", "#33604a"];
  for (const [Z, kay, k] of [[13.9, 0, 0], [13.05, 0.33, 1]]) for (let i = 0; i < 10; i++) for (const d of [-1, 1]) { const q = B.P(d * (5.15 + kay + i * 0.66), 0, Z), n = i * 7 + k * 31 + (d > 0 ? 3 : 0); if (q[0] < -20 || q[0] > 1220) continue; person(c, q[0], q[1], B.m(Z) * (1.72 + rs(n) * 0.08), { act: "stand", t: n * 3.1, dir: -d, robe: DOL[(k * 2 + (i >> 2)) % 4], trim: "#d8b46a", hat: "bork", sash: "#e8dcc0", salvar: "#e2d6be", shoe: "#c89a3a", seed: n, skin: TEN[n % 5], beard: SAK[n % 6], beardLen: 0.3 + rs(n * 3) * 0.3, biyik: SAK[n % 6] ? undefined : ["#2a1a10", "#5a3820"][n % 2], armTo: [0.035, -0.5], backTo: [-0.03, -0.495], look: d * -0.2, kal: true }); }
  // halılar ve taht
  yerHali(c, X(-150), X(150), 527, 560, "#23466a", 318, 330, 120, { vx: 600 }); yolluk(c);
  c.save(); c.translate(TAHT.x - 500 * TAHT.k, TAHT.y - 566 * TAHT.k); c.scale(TAHT.k, TAHT.k); altinTaht(c); c.restore();
}

const SAGLAR = {
  seyhulislam: { full: true, age: 70, skin: "#e0b896", robe: "#efe8da", trim: "#c9a24a", inner: "#f4efe4", hat: "orfi", beard: "#eae6de", beardLen: 1.0 },
  kazasker: { full: true, age: 60, skin: "#d8a884", robe: "#4a2a5a", trim: "#c9a24a", inner: "#efe4cc", hat: "orfi", beard: "#9a948a", beardLen: 0.85 },
  anadolu: { full: true, age: 52, skin: "#c99670", robe: "#2f5a4a", trim: "#c9a24a", inner: "#efe4cc", hat: "orfi", beard: "#5a4a3c", beardLen: 0.8 },
  agasi: { full: true, age: 45, skin: "#c98e68", robe: "#7a1f2b", trim: "#e3c06a", inner: "#efe4cc", hat: "kulah", cap: "#f2ede2", mustache: true, beard: "#2a1a10", beardLen: 0.15 },
};
const SAG_AD = { seyhulislam: () => _t("Şeyhülislam"), kazasker: () => _t("Rumeli kazaskeri"), agasi: () => _t("Yeniçeri ağası") };
const DIZ = [["sokollu", -1, 0], ["lala", -1, 1], ["piyale", -1, 2], ["sinan", -1, 3], ["seyhulislam", 1, 0], ["kazasker", 1, 1], ["anadolu", 1, 2], ["agasi", 1, 3]];
const SIRA = ["sokollu", "kazasker", "lala", "anadolu", "piyale", "agasi", "sinan"], ILK = 1.5, ARA = 4.1;
const HIZ = 1.25, KOSE = [1.32, 11.95];   // yürüyüş hızı (m/s) ve diz çökülen yer
// biat eden kişinin o andaki hâli: yer, yürüyüş, diz, eğilme
function hal(i, d, [x0, z0], u) {
  const s = u - (ILK + i * ARA), yol = Math.hypot(d * KOSE[0] - x0, KOSE[1] - z0), tw = yol / HIZ, D = [tw, 0.55, 0.35, 1, 0.45, 0.5], T = D.reduce((L, v) => [...L, L[L.length - 1] + v], [0]), son = T[6] + yol / (HIZ * 0.86);
  if (s <= 0 || s >= son) return { x: x0, z: z0, sira: s > 0 };
  if (s < T[1]) { const k = s / tw; return { x: orta(x0, d * KOSE[0], k), z: orta(z0, KOSE[1], k), yur: s * 1.25, on: true, a: Math.min(1, s / 0.3) }; }
  if (s < T[6]) return { x: d * KOSE[0], z: KOSE[1], q: arasi(s, T[1], T[2]) * (1 - arasi(s, T[5], T[6])), b: 0.14 + 0.62 * arasi(s, T[1] + 0.1, T[2]) * (1 - arasi(s, T[5], T[6])) + 0.42 * arasi(s, T[2], T[3]) * (1 - arasi(s, T[4], T[5])), el: arasi(s, T[1] + 0.25, T[3]) * (1 - arasi(s, T[4], T[5])), on: true, a: 1 };
  const k = (s - T[6]) / (son - T[6]); return { x: orta(d * KOSE[0], x0, k), z: orta(KOSE[1], z0, k), yur: -(s - T[6]) * 1.08, on: true, a: Math.min(1, (son - s) / 0.3) };
}
export function drawCulus(ctx, w, h, u, ruler, nameOf) {
  const dar = w < h * 0.8, p = arasi(u, 0.4, 3.6), K = dar ? { x: orta(430, 600, arasi(u, 0.6, 3)), y: 440, ust: 0.52, z: 1 + 0.14 * p, zEn: 1.14 } : { x: 600, y: orta(420, 448, p), ust: 0.5, z: 1 + 0.34 * p, zEn: 1.34, yt: orta(66, 226, p) };
  sahne(ctx, w, h, K, "culus", dur, (c, D, f) => {
    // sundurmanın askı kandili ve kapının iki yanındaki ak ağalar
    for (const d of [-1, 1]) { kandil(c, X(d * 222) + Math.sin(u * 0.8 + d) * 1.2, 296, 8, u + d, 248); const m = B.m(16.4), [x, y] = B.P(d * 3.75, 0.16, 16.4); person(c, x, y, m * 1.76, { act: "stand", t: u + d * 5, dir: -d, robe: "#efe6d4", trim: "#d9b25a", inner: "#a8323c", sash: "#a8323c", hat: "kulah", hatColor: "#e8dcc0", beard: null, biyik: "", skin: d > 0 ? "#e8c4a4" : "#dcae88", seed: 3 + d, armTo: [0.035, -0.5], backTo: [-0.03, -0.495], kal: true }); }
    // tahtın iki yanında silahdar ve çuhadar: sırmalı üsküf, seraser kaftan
    for (const d of [-1, 1]) { const m = B.m(12.9), [x, y] = B.P(d * 1.78, 0, 12.9), s = m * 1.76; person(c, x, y, s, { act: "stand", t: u + 8 + d, dir: -d, robe: d < 0 ? "#b8863a" : "#8a2a3a", trim: "#f0d48a", inner: "#efe4cc", sash: "#5a1a22", hat: "kulah", hatColor: "#d9b04a", beard: null, biyik: d < 0 ? "#3a2214" : "", skin: d < 0 ? "#e2b48c" : "#ecc8a8", seed: 14 + d, armTo: [0.05, -0.55], backTo: d < 0 ? [0.0, -0.43] : [-0.04, -0.52], kal: true, des: "yaprak", ...(d > 0 ? { act: "carry", amp: 0, yuk: "bohca", item: "#5a2c6a", armTo: undefined, backTo: undefined } : null) });
      if (d < 0) { const X0 = x + s * 0.03, Y0 = y - s * 0.44; cizgi(c, "#3a0f14", 6.4, [X0, Y0], [X0 + 5, Y0 - 62]); cizgi(c, "#8a2430", 4.4, [X0, Y0], [X0 + 5, Y0 - 62]); for (const k of [0.06, 0.4, 0.96]) cizgi(c, "#f0cf80", 6.6, [X0 + 5 * k, Y0 - 62 * k], [X0 + 5 * k + 0.3, Y0 - 62 * k - 4]); cizgi(c, "#e3b95c", 3.4, [X0 - 1, Y0 - 64], [X0 + 12, Y0 - 66]); cizgi(c, "#efe3cc", 4.4, [X0 + 5.6, Y0 - 66], [X0 + 7, Y0 - 82]); oval(c, "#e3b95c", X0 + 8.4, Y0 - 83, 4, 3); } }
    // padişah
    const P = tahtFigur(24, (kendiPadisah() || {}).ad), sy = TAHT.y - 70 * TAHT.k, sb = 178 * TAHT.k, G = DIZ.map(([id, d, i]) => ({ id, d, n: SIRA.indexOf(id), y0: (d < 0 ? SOL : SAG)[i] })).map(o => ({ ...o, h: o.n < 0 ? { x: o.y0[0], z: o.y0[1] } : hal(o.n, o.d, o.y0, u) })), on = G.find(o => o.h.q > 0.4);
    seated(c, TAHT.x, sy, sb, { ...P, big: true, dir: 0, t: u, pose: "lap", cushion: false, kal: true, gaze: on ? on.d * 0.7 : 0 });
    // kaftanın eteği sedirin önünden iner: ortada entari, iki yanda kaftanın önleri; biat edenin tuttuğu uç ona doğru çekilir
    { const y = sy + 5, e = on ? on.h.el : 0, d1 = on ? on.d : 0, in0 = koyu(P.inner || "#efe3c8", 0.12), kc = koyu(P.robe, 0.5); c.fillStyle = in0; c.beginPath(); c.moveTo(TAHT.x - 15, y - 6); c.lineTo(TAHT.x + 15, y - 6); c.lineTo(TAHT.x + 14, y + 17); c.quadraticCurveTo(TAHT.x, y + 21, TAHT.x - 14, y + 17); c.fill(); for (const k of [-7, 0, 7]) cizgi(c, "rgba(90,60,40,.35)", 1, [TAHT.x + k, y - 4], [TAHT.x + k * 1.1, y + 17]);
      for (const d of [-1, 1]) { const q = d1 === d ? e : 0, a = TAHT.x + d * 8, T = [TAHT.x + d * (43 + q * 9), y + 22 - q * 9], M0 = [TAHT.x + d * 12, y + 24]; c.beginPath(); c.moveTo(a, y - 6); c.quadraticCurveTo(TAHT.x + d * 30, y - 9, TAHT.x + d * 41, y - 5); c.quadraticCurveTo(TAHT.x + d * (47 + q * 5), y + 6, ...T); c.quadraticCurveTo((T[0] + M0[0]) / 2 + d * 3, y + 28 - q * 4, ...M0); c.quadraticCurveTo(TAHT.x + d * 9, y + 8, a, y - 6); c.closePath(); c.fillStyle = dusey(c, y - 6, y + 26, P.robe, koyu(P.robe, 0.3)); c.fill(); c.strokeStyle = kc; c.lineWidth = 1; c.stroke();
        for (const k of [0.3, 0.6]) { c.strokeStyle = "rgba(10,4,8,.28)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(TAHT.x + d * (14 + k * 26), y - 4); c.quadraticCurveTo(TAHT.x + d * (12 + k * 30), y + 8, orta(M0[0], T[0], k), y + 23 - q * 4 * k); c.stroke(); } c.strokeStyle = P.trim || "#e3c06a"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(T[0] - d * 0.6, T[1] - 1.4); c.quadraticCurveTo((T[0] + M0[0]) / 2 + d * 3, y + 26 - q * 4, M0[0] + d * 0.6, M0[1] - 1.6); c.quadraticCurveTo(TAHT.x + d * 10.4, y + 8, a + d * 1.2, y - 6); c.stroke(); } }
    // iki yandaki sıralar ve biat eden
    const etiket = []; for (const o of G.sort((a, b) => (a.h.on ? 1 : 0) - (b.h.on ? 1 : 0) || b.h.z - a.h.z)) {
      const H0 = o.h, m = B.m(H0.z), [x, y] = B.P(H0.x, 0, H0.z), L = SAGLAR[o.id] || PASHA_LOOK(o.id), k = kisi(L, o.id), s = m * (o.id === "agasi" ? 1.8 : 1.82), sek = SAGLAR[o.id] ? (o.id === "agasi" ? {} : { rank: "alim" }) : { rank: "vezir" };
      if (H0.q !== undefined) { const ex = Math.abs(TAHT.x + o.d * 51 - x) / s, el = [orta(0.17, ex, H0.el), orta(-0.5, -(y - (sy + 19)) / s, H0.el)]; egilen(c, x, y, s, { ...k, ...sek, q: H0.q, b: H0.b, bas: 0.2 + H0.b * 0.12, dir: -o.d, el, el2: [el[0] + 0.02, el[1] - 0.04] }); }
      else person(c, x, y, s, { ...k, ...sek, act: H0.yur ? "walk" : "stand", t: H0.yur ?? u + o.y0[0] * 3, seed: Math.abs(o.y0[0] * 5), dir: -o.d, ...(o.id === "seyhulislam" && !H0.yur ? { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] } : H0.yur ? { armTo: [0.03, -0.55] } : { armTo: [0.02, -0.55], backTo: [0.05, -0.53] }), look: o.y0[0] < -4 || o.y0[0] > 4 ? 0.5 : 0.3 });
      const ad = SAGLAR[o.id] ? SAG_AD[o.id] && SAG_AD[o.id]() : nameOf(o.id); if (H0.on && ad) { const q = H0.q ?? 0; etiket.push([x - o.d * -14 * q, q > 0.5 ? y + s * 0.2 : y - s * 1.22, ad, H0.a * Math.min(1, Math.abs(q - 0.5) * 2)]); }   // diz çökerken ad ayağının altına iner: arkadakinin yüzünü örtmez
    }
    // ağır ağır düşen seyrek kar
    c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 70; i++) { const v = 26 + rs(i) * 30, r = 1 + rs(i * 3) * 2, y = (rs(i * 7) * 900 + u * v) % 860 - 30, x = rs(i * 11) * 1240 - 20 + Math.sin(u * 0.7 + i) * 14; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    const fs = Math.max(11, Math.min(w, h) * 0.024) / f.k; for (const [x, y, ad, a] of etiket) { c.save(); c.globalAlpha = a; nameTag(c, x, y - fs * 1.7, ad, fs); c.restore(); }
  });
  void ruler;
}
