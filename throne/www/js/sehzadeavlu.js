// sehzadeavlu.js (2.71): Kütahya sancak sarayının taş döşeli ön avlusu (avlu), 1200 × 800.
// Ölçü derin.js'ten: ufuk 476, göz 2.36 m yüksekte. Ana kapının duvarı 16 m ötede (bir metre 56.25 birim); ayağı y'de basan yetişkinin boyu (y − 476) · 0.77.
// Sıra: gök ve Kütahya (kutahya.js) · kapının dışı: çayır, yol, kervan · duvar, köşklü kapı, revak, çeşme, çınar (duran resim; göğü ve kapı boşluğu açık) · avludakiler.
import { addFlat, KEMER, SEAS, sky, flatHorse } from "./flat.js";
import { camOrt } from "./zengin.js";
import { kutahya, mevsimAdi } from "./kutahya.js";
import * as M from "./mimari.js";
import { derin } from "./derin.js";
import { KIR, mvs, bayir } from "./acikart.js";
import { cesme, cesmeOn } from "./eserart.js";
import { sancakCiz } from "./cadirart.js";
import { deveCiz, DEVE_TUY } from "./deve.js";
import { guvercin } from "./hayvanart.js";
import { siradan } from "./atcins.js";
import { person, birds, flicker, GATE_TALK, SAHNE } from "./life.js";
import { speaker } from "./face.js";
import { seated } from "./oturan.js";
import { avluGun } from "./avlugun.js";
import { sira } from "./yersoz.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik, kat, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800, UFUK = 476, m = 56.25, YD = 608.75;
export const B = derin(600, UFUK, 900, 2.36);
const X = v => 600 + v * m, Y = v => YD - v * m;   // kapı duvarının üstünde metre → birim
const boy = y => (y - UFUK) * 0.771;   // ayağı y'de basan yetişkinin boyu
const golge = (c, x, y, a, b = a * 0.16, k = 0.3) => oval(c, `rgba(30,16,8,${k})`, x, y, a, b);
const DIS = [465, 735, 311, 423, 609], IC = [478.6, 721.4, 327.3, 428.5, 595.3];   // kapı boşluğu: ön yüz ve geçidin öbür ucu [x0, x1, tepe, kemer başı, alt]
const DUVAR = Y(3.3), CESME = [930, 611, 150], CINAR = [1058, 646, 580];
export const AVLU = { kus: -1 };   // güvercinler: dokununca havalanır (yerdokun.js), saniye
let acikKapi = false;
const GENIS = { x0: -400, x1: 1600, y1: 1060 };   // ilk gece filmi (gecefilm.js) avluyu daha geniş görür: duvar, revak ve taşlar iki yana ve öne uzar
KEMER.avlu = c => { c.beginPath(); c.rect(-600, -400, 964, 400 + DUVAR); c.rect(836, -400, 964, 400 + DUVAR); if (acikKapi) M.kemerYol(c, ...IC, 1); };   // yanan pencereler: duvarın üstü ve açık kapı

// ---------- kapının dışı: çayır, tarlalar, kasabaya inen yol
function disDur(c, s) {
  const R = KIR[s], mv = mvs(s), kar = s === "kis", T = R.toprak; bayir(c, s, x => 452 + Math.sin(x * 0.021) * 3, 430, 770, 612, { parsel: 12, cali: 24 });
  const yol = (L, r, w) => { c.beginPath(); L.forEach(([a, , y], i) => i ? c.lineTo(a, y) : c.moveTo(a, y)); for (let i = L.length - 1; i >= 0; i--) c.lineTo(L[i][1], L[i][2]); c.closePath(); c.fillStyle = r; c.fill(); }, L = [[694, 700, 480], [664, 684, 492], [636, 674, 506], [598, 668, 524], [556, 664, 544], [512, 676, 566], [470, 716, 597], [462, 738, 612]];
  kut(c, dusey(c, 533, 546, acik(T[0], 0.08), koyu(T[0], 0.08)), 430, 533, 340, 12); yol(L, dusey(c, 480, 612, acik(T[0], 0.16), T[0], kat(T[0], T[1], 0.3)));   // kervan yolu ve kapının yolu
  for (const u of [0.28, 0.7]) { c.strokeStyle = kar ? "rgba(120,140,160,.4)" : "rgba(90,60,34,.3)"; c.lineWidth = 3; c.beginPath(); L.forEach(([a, b, y], i) => i ? c.lineTo(a + (b - a) * u, y) : c.moveTo(a + (b - a) * u, y)); c.stroke(); }
  for (let i = 0; i < 46; i++) { const j = i % 7, u = rs(i * 3 + 1), a = L[j], b = L[j + 1], y = a[2] + (b[2] - a[2]) * u, q = i % 2, x = (a[q] + (b[q] - a[q]) * u) + (q ? 3 : -3), r = (y - UFUK) * 0.03 + 0.8; oval(c, kar ? "#eef3f6" : i % 3 ? R.cayir[1] : koyu(R.cayir[1], 0.16), x, y, r * 2.2, r); }
  for (const [x, y, h, t] of [[506, 512, 66, 0], [742, 510, 74, 0], [532, 504, 46, 1], [470, 526, 92, 1], [718, 500, 40, 1]]) { golge(c, x + h * 0.1, y, h * 0.26, h * 0.05, 0.2); if (t) M.selvi(c, x, y, h, mv, h); else M.agac(c, x, y, h, mv, h); }
}

// ---------- parçalar
function hatil(c, x0, x1, y, h, toh) {   // iki sıra tuğla
  kut(c, "#6a3426", x0, y, x1 - x0, h); for (let j = 0; j < 2; j++) for (let x = x0 - rs(j + toh) * 12, i = 0; x < x1; x += 13, i++) { const a = Math.max(x, x0); kut(c, kat("#a85a40", i % 3 ? "#c67a58" : "#7c3c2c", rs(i * 3 + j * 7 + toh) * 0.5), a, y + j * h / 2 + 0.6, Math.min(x + 11.8, x1) - a, h / 2 - 1.2); }
}
function sarmasik(c, x, y, w, h, s, toh) {   // duvara tırmanan gül
  if (s === "kis") { for (let i = 0; i < 12; i++) { const a = x + (rs(i * 3 + toh) - 0.5) * w * 0.7; cizgi(c, "rgba(84,62,44,.8)", 1.6, [x + (rs(i) - 0.5) * 6, y], [a, y - h * (0.4 + rs(i * 7 + toh) * 0.5)], [a + (rs(i * 5) - 0.5) * w * 0.3, y - h * (0.7 + rs(i * 11 + toh) * 0.3)]); } return; }
  const Y0 = s === "guz" ? ["#6f5a26", "#96702c", "#b98a3a"] : ["#33592f", "#4d7c3b", "#7aa352"]; cizgi(c, "#5c4430", 4, [x, y], [x - 4, y - h * 0.4], [x + 5, y - h * 0.8]);
  for (let k = 0; k < 3; k++) for (let i = 0; i < 90; i++) { const v = Math.pow(rs(i * 3 + k * 91 + toh), 0.8), e = w * 0.5 * (0.35 + 0.65 * Math.sin(Math.min(1, v * 1.15) * 2.6)), a = x + (rs(i * 5 + k * 37 + toh) - 0.5) * 2 * e - k * 2; oval(c, kat(Y0[k], Y0[Math.min(2, k + 1)], rs(i * 7) * 0.5), a, y - v * h - k * 1.5, 5.2 - k * 0.7, 3.6 - k * 0.5, rs(i) * 3); }
  if (s !== "guz") for (let i = 0; i < 26; i++) { const v = 0.12 + rs(i * 13 + toh) * 0.84, a = x + (rs(i * 17 + toh) - 0.5) * w * 0.78; oval(c, i % 4 ? "#c8324a" : "#f0d8d4", a, y - v * h, 3.6, 3.3); oval(c, i % 4 ? "#ef7d8a" : "#ffffff", a - 0.8, y - v * h - 0.9, 1.7, 1.5); }
}
function nis(c, x, w, y0, y1) {   // taş niş: içinde oturulacak seki
  const a = x - w / 2, b = x + w / 2; c.fillStyle = dusey(c, y0, y1, "#6a573c", "#93805e"); M.kemerYol(c, a, b, y0, y0 + w * 0.62, y1); c.fill(); kirp(c, () => M.kemerYol(c, a, b, y0, y0 + w * 0.62, y1), () => { kut(c, "rgba(40,24,12,.34)", a, y0, w * 0.22, y1 - y0); kut(c, dusey(c, y1 - 13, y1, "#d9caa6", "#b7a47c"), a, y1 - 12, w, 12); });
  c.strokeStyle = "#f0e5c8"; c.lineWidth = 3.4; M.kemerYol(c, a - 2, b + 2, y0 - 3, y0 + w * 0.62, y1); c.stroke(); c.strokeStyle = "rgba(70,44,24,.5)"; c.lineWidth = 1; M.kemerYol(c, a, b, y0, y0 + w * 0.62, y1); c.stroke();
}
function gul(c, x, y, r) {   // çini gülce
  oval(c, "#d8c8a2", x, y, r * 1.16); oval(c, "#1f4f8a", x, y, r); oval(c, "#f3ecdc", x, y, r * 0.86); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; oval(c, i % 2 ? "#1f6f8f" : "#b8322c", x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, r * 0.25, r * 0.15, a); } oval(c, "#1f4f8a", x, y, r * 0.2); oval(c, "#f3ecdc", x, y, r * 0.09); c.strokeStyle = "rgba(60,36,18,.4)"; c.lineWidth = 1; c.beginPath(); c.arc(x, y, r * 1.16, 0, TAU); c.stroke();
}
function kanatDur(c, acik1) {   // kapının iki kanadı: açıkken avluya doğru dönük, kapalıyken kemeri doldurur
  const r = "#6f4426"; if (!acik1) {
    kirp(c, () => M.kemerYol(c, ...DIS), () => {
      kut(c, "#1c100a", 460, 300, 280, 312); for (const d of [0, 1]) M.tahta(c, d ? 602 : 466, 306, 132, 304, r, 22, { dik: 1, uzun: 1, toh: 3 + d * 4 });
      kut(c, yatay(c, 465, 735, "rgba(20,8,2,.42)", [0.2, "rgba(255,226,180,.06)"], [0.8, "rgba(255,226,180,.06)"], [1, "rgba(20,8,2,.42)"]), 465, 306, 270, 304); kut(c, dusey(c, 306, 400, "rgba(16,6,2,.6)", "rgba(16,6,2,0)"), 465, 306, 270, 94);
      for (const y of [402, 470, 540, 592]) { kut(c, dusey(c, y, y + 13, "#6c6a70", "#2c2a30"), 466, y, 268, 12); for (let i = 0; i < 16; i++) { const x = 474 + i * 17 + (i > 7 ? -3 : 0); oval(c, "#1c1a1e", x + 0.8, y + 7, 3.6); oval(c, "#9a98a0", x, y + 6, 2.8); oval(c, "#d8d6dc", x - 0.8, y + 5, 1); } }
      kut(c, "#120a06", 598, 306, 4, 304); kut(c, "rgba(255,222,170,.2)", 602, 306, 1.6, 304);
      c.strokeStyle = "#22120a"; c.lineWidth = 2.4; M.kemerYol(c, 632, 700, 486, 512, 612); c.stroke(); for (const x of [566, 634]) { oval(c, "#8a6420", x, 446, 9); oval(c, "#e2b652", x - 1, 445, 6); c.strokeStyle = "#c9983c"; c.lineWidth = 3.4; c.beginPath(); c.arc(x, 458, 10, -0.6, Math.PI + 0.6); c.stroke(); }   // yaya kapısı ve halkalar
    }); return; }
  for (const d of [-1, 1]) { const u = v => 600 + d * v, P = () => { c.beginPath(); c.moveTo(u(135), 609); c.lineTo(u(159), 632); c.lineTo(u(159), 284); c.bezierCurveTo(u(150), 306, u(136), 356, u(135), 423); c.closePath(); };
    golge(c, u(150), 622, 26, 7, 0.36); P(); c.fillStyle = yatay(c, u(135), u(159), koyu(r, 0.5), koyu(r, d < 0 ? 0.12 : 0.3)); c.fill(); kirp(c, P, () => { for (const q of [141, 147, 153]) cizgi(c, "rgba(20,8,2,.5)", 1, [u(q), 280], [u(q), 632]); for (const [a, b] of [[430, 424], [500, 506], [574, 588]]) { cokgen(c, "#3a383e", [[u(135), a], [u(159), b], [u(159), b + 11], [u(135), a + 9]]); for (const q of [140, 148, 155]) oval(c, "#a8a6ae", u(q), a + (b - a) * (q - 135) / 24 + 5, 1.8, 2.4); } }); cizgi(c, acik(r, 0.24), 3, [u(159), 284], [u(159), 632]); }
}
// ---------- köşklü ana kapı
function kapi(c, s, acik1) {
  const kar = s === "kis", x0 = X(-4.2), x1 = X(4.2), y0 = Y(6.6), w = x1 - x0;
  // üstte ahşap köşk: iki yanı kiremit etekli, geniş saçaklı
  const a = 449, b = 751, u = 90, z = 226; M.siva(c, a, u, b - a, z - u, "#eadfc4", 2.2, 4); kut(c, yatay(c, a, b, "rgba(255,250,228,.24)", [0.5, "rgba(120,80,44,0)"], [1, "rgba(70,38,18,.3)"]), a, u, b - a, z - u); kut(c, dusey(c, u, u + 46, "rgba(40,18,8,.55)", "rgba(40,18,8,0)"), a, u, b - a, 46);
  const ah = "#7a4a2a"; for (const y of [104, 198]) { kut(c, dusey(c, y, y + 8, acik(ah, 0.16), koyu(ah, 0.3)), a, y, b - a, 8); } for (const x of [a, 546, 645, b - 9]) kut(c, yatay(c, x, x + 9, acik(ah, 0.2), koyu(ah, 0.36)), x, u, 9, z - u);
  kut(c, "#1f5a4e", a + 9, 92, b - a - 18, 12); for (let i = 0; i < 20; i++) { const x = a + 18 + i * 14; oval(c, i % 2 ? "#d8a83e" : "#c2403a", x, 98, 3.4); oval(c, "#f2e4bc", x, 98, 1.3); }
  for (const x of [502, 600, 698]) { const e = 27; kut(c, "rgba(40,18,8,.3)", x - e + 3, 118, e * 2 + 4, 80); M.kafes(c, x - e + 5, 122, e * 2 - 10, 72, { adim: 8.4, renk: "#8a5630", e: 5 }); kut(c, "rgba(255,190,96,.12)", x - e + 5, 122, e * 2 - 10, 72); for (const d of [-1, 1]) { const q = x + d * (e + 7); kut(c, yatay(c, q - 6, q + 6, "#2f6b5c", "#1d4a40"), q - 6, 118, 12, 80); c.strokeStyle = "#d8a83e"; c.lineWidth = 0.9; c.strokeRect(q - 4, 121, 8, 34); c.strokeRect(q - 4, 159, 8, 34); } }
  cokgen(c, dusey(c, 78, 92, koyu("#8a5a34", 0.42), "#8a5a34"), [[a, 92], [b, 92], [834, 80], [366, 80]]); for (let i = 0; i <= 24; i++) { const v = i / 24; cizgi(c, i % 2 ? "rgba(30,12,4,.45)" : "rgba(240,206,150,.3)", 1.5, [a + (b - a) * v, 92], [366 + 468 * v, 80]); }   // saçağın altı
  kut(c, dusey(c, 72, 82, "#9a6238", "#5a3218"), 364, 73, 472, 9); kut(c, "#d8a83e", 364, 80, 472, 1.8); M.cati(c, 362, 838, 75, 45, { gir: 158, b: 11, kar }); M.alem(c, 600, 31, 34);
  // kesme taş gövde
  golge(c, 600, YD + 6, w * 0.56, 12, 0.24); M.tasDuvar(c, x0, y0, w, YD - y0, "#decfab", 21.4, 3, { derz: 0.2 }); kut(c, yatay(c, x0, x1, "rgba(255,250,226,.26)", [0.45, "rgba(255,248,224,.03)"], [1, "rgba(66,36,18,.3)"]), x0, y0, w, YD - y0); kut(c, dusey(c, y0, y0 + 60, "rgba(50,24,10,.4)", "rgba(50,24,10,0)"), x0, y0, w, 60); kut(c, dusey(c, YD - 60, YD, "rgba(80,66,36,0)", "rgba(66,54,30,.32)"), x0, YD - 60, w, 60);
  for (const d of [0, 1]) for (let j = 0; j < 9; j++) { const e = j % 2 ? 21 : 33, y = y0 + 16 + j * 37; if (y > YD - 40) break; kut(c, "rgba(60,36,18,.3)", d ? x1 - e - 1 : x0, y, e + 1, 36); kut(c, kat("#ecdfc0", "#d2c096", rs(j * 5 + d) * 0.6), d ? x1 - e : x0, y + 1, e, 33.6); kut(c, "rgba(255,252,236,.5)", d ? x1 - e : x0, y + 1, e, 1.6); }   // köşe taşları
  // silme, saçak altı dişleri ve etek çatı
  kut(c, "#f0e6ca", x0 - 9, y0 - 2, w + 18, 9); kut(c, "#cdbd97", x0 - 6, y0 + 7, w + 12, 7); kut(c, "rgba(60,32,14,.4)", x0, y0 + 14, w, 4); for (let i = 0; i < 40; i++) kut(c, "#e6d9b8", x0 + 3 + i * 11.9, y0 + 7, 6, 8);
  M.cati(c, x0 - 16, x1 + 16, y0, 27, { gir: 58, b: 10, kar });
  // çerçeve ve kemer
  kut(c, "rgba(70,42,20,.13)", 444, 266, 312, YD - 266); for (const [x, y, p, q] of [[430, 254, 340, 12], [430, 254, 12, YD - 254], [758, 254, 12, YD - 254]]) kut(c, "#efe4c8", x, y, p, q); c.strokeStyle = "rgba(80,50,26,.55)"; c.lineWidth = 1.4; c.strokeRect(442.5, 266.5, 315, 360); c.strokeRect(430, 254, 340, 360); gul(c, 474, 300, 19); gul(c, 726, 300, 19);
  for (const d of [0, 1]) for (let j = 0; j < 6; j++) kut(c, j % 2 ? "#b05c46" : "#e9ddbf", d ? 735 : 444, 423 + j * 31, 21, 30);
  M.kemerTas(c, 465, 735, 311, 423, 23, 19, "#ece1c4", "#b05c46"); nis(c, 399, 40, 462, 569); nis(c, 801, 40, 462, 569);
  kut(c, dusey(c, YD - 33, YD, "#e6d9b6", "#b8a680"), x0 - 5, YD - 32, 66, 33); kut(c, dusey(c, YD - 33, YD, "#e6d9b6", "#a8956e"), x1 - 61, YD - 32, 66, 33); for (const x of [x0 - 7, x1 - 63]) kut(c, "#f4ead0", x, YD - 34, 70, 3);
  if (acik1) {
    c.save(); c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000"; M.kemerYol(c, ...DIS); c.fill(); c.restore();
    c.beginPath(); M.kemerYol(c, ...DIS, 1); M.kemerYol(c, ...IC, 1); c.fillStyle = yatay(c, 465, 735, "#7a6748", [0.06, "#8a7756"], [0.5, "#665437"], [0.94, "#bba77e"], [1, "#cdbb92"]); c.fill("evenodd"); for (let i = 1; i < 14; i++) cizgi(c, "rgba(40,22,10,.4)", 1, M.kemerUc(465, 735, 311, 423, i / 14, 0), M.kemerUc(478.6, 721.4, 327.3, 428.5, i / 14, 0)); for (let j = 0; j < 6; j++) for (const [p, q] of [[465, 478.6], [735, 721.4]]) cizgi(c, "rgba(40,22,10,.34)", 1, [p, 423 + j * 31], [q, 428.5 + j * 27.8]);
    cokgen(c, dusey(c, 595, 609, "#bfae88", "#d6c7a2"), [[465, 609.5], [735, 609.5], [721.4, 595], [478.6, 595]]); for (const v of [0.2, 0.4, 0.6, 0.8]) cizgi(c, "rgba(60,36,18,.4)", 1, [465 + 270 * v, 609], [478.6 + 242.8 * v, 595]);
  }
  kanatDur(c, acik1);
}
// ---------- solda ahşap direkli revak: yan duvara dayalı, önü açık
function revak(c, s, Z0 = 8) {
  const kar = s === "kis", x = -6.6, xd = -8.95, P = B.P, Z1 = 15.9, sk = 0.42, kay = (8 - Z0) * 40;
  B.yan(c, xd, Z0, 16, 0, 4.7, (g, en, by) => { M.siva(g, 0, 0, en, by, "#e2d3b0", 1.1, 3); kut(g, dusey(g, by - 60, by, "rgba(90,60,30,0)", "rgba(90,60,30,.4)"), 0, by - 60, en, 60); M.kafes(g, 226 + kay, 74, 26, 44, { adim: 6 }); kut(g, "#3a2010", 272 + kay, 84, 30, 88); M.tahta(g, 274 + kay, 86, 26, 86, "#7a4a28", 6, { dik: 1, uzun: 1 }); });
  B.cok(c, "#c6b590", [x + 0.2, sk, Z1], [xd, sk, Z1], [xd, sk, Z0], [x + 0.2, sk, Z0]); for (let z = Z1; z > Z0; z -= 0.8) { const a = P(x + 0.2, sk, z), b = P(xd, sk, z); cizgi(c, "rgba(70,46,24,.3)", 1, a, b); }
  B.cok(c, dusey(c, 580, 690, "#b9a680", "#a08c66"), [x + 0.2, 0, Z1], [x + 0.2, sk, Z1], [x + 0.2, sk, Z0], [x + 0.2, 0, Z0]); for (let z = Z1; z > Z0; z -= 1.1) cizgi(c, "rgba(60,38,18,.4)", 1, P(x + 0.2, 0, z), P(x + 0.2, sk, z)); cizgi(c, "#e6dab8", 3, P(x + 0.2, sk, Z1), P(x + 0.2, sk, Z0));
  // eşya: çuvallar, küp, rulo hasır
  { const [a, b] = P(-8.1, sk, 14.7); M.cuval(c, a, b, 42, "#c9ae7c", 2); M.cuval(c, a - 26, b + 3, 46, "#b89868", 5); const [p, q] = P(-8.2, sk, 13.6); M.cuval(c, p + 14, q + 2, 40, "#d2bb8c", 8); }
  B.cok(c, "#4a2c18", [x, 3.36, Z1], [xd, 3.36, Z1], [xd, 3.36, Z0], [x, 3.36, Z0]); for (let z = Z1; z > Z0; z -= 0.55) cizgi(c, "rgba(190,136,84,.5)", 2.4, P(x, 3.36, z), P(xd, 3.36, z));
  { const g = c.createLinearGradient(0, 0, 210, 0); g.addColorStop(0, "rgba(30,14,6,.34)"); g.addColorStop(1, "rgba(30,14,6,.12)"); B.cok(c, g, [x, 3.3, Z1], [x, sk, Z1], [x, sk, Z0], [x, 3.3, Z0]); }
  for (const z of Z0 < 8 ? [15.4, 13, 10.8, 8.6] : [15.4, 13, 10.8]) { const [a, y] = P(x, sk, z), k = B.m(z), t = P(x, 3.12, z)[1]; golge(c, a + k * 0.1, y, k * 0.26, k * 0.05, 0.4); M.direk(c, a, t, y, k * 0.19, "#8a5630"); }
  B.cok(c, dusey(c, 340, 430, "#8a5630", "#6b3f22"), [x, 3.1, Z1], [x, 3.4, Z1], [x, 3.4, Z0], [x, 3.1, Z0]); cizgi(c, "rgba(255,220,170,.4)", 1.6, P(x, 3.4, Z1), P(x, 3.4, Z0));
  // kiremit örtü: sıra sıra, saçaktan duvara
  const n = Math.round((Z1 - Z0) * 4.3), r = 9, T = (i, j) => { const u = i / n, v = j / r; return P(x + 0.6 + (xd - x - 0.6) * v, 3.28 + 1.5 * v, Z1 - (Z1 - Z0) * u); };
  for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) { const u = rs(i * 7 + j * 31), f = kar && j > 0 ? kat("#f6f9fb", "#d8e2ea", u * 0.5) : kat("#ad6240", u > 0.5 ? "#cb8258" : "#84402a", Math.abs(u - 0.5) * 1.1); cokgen(c, f, [T(i, j), T(i, j + 1), T(i + 1, j + 1), T(i + 1, j)]); if (!kar) { cizgi(c, "rgba(60,18,8,.42)", 1.1, T(i, j), T(i, j + 1)); cizgi(c, "rgba(255,216,172,.2)", 1.2, T(i + 0.45, j), T(i + 0.45, j + 1)); } }
  if (!kar) for (let j = 1; j < r; j++) cizgi(c, "rgba(60,18,8,.34)", 1, T(0, j), T(n, j)); cizgi(c, "#5a3018", 4, T(0, -0.05), T(n, -0.05)); for (let i = 0; i < n; i++) { const [a, y] = T(i + 0.5, 0), q = B.m(Z1 - (Z1 - Z0) * (i + 0.5) / n) * 0.07; oval(c, "#6a2e1c", a, y, q, q * 0.8); oval(c, kar ? "#f6f9fb" : "#c97e56", a, y - q * 0.3, q, q * 0.6); }
}
// ---------- döşeme: büyük kapak taşları, ortada kapıdan gelen yol
function doseme(c, s, islak, G) {
  const kar = s === "kis", r = islak ? "#a89a80" : "#cabb9a"; if (G) { c.save(); c.translate(G.x0, 0); M.tasYer(c, G.x1 - G.x0, YD, G.y1, UFUK, r, { vx: 600 - G.x0, sira: Math.round(12 * (16 - 2124 / (G.y1 - UFUK)) / 9.44), en: 124 * (G.y1 - UFUK) / (H - UFUK) }); c.restore(); } else M.tasYer(c, W, YD, H, UFUK, r, { vx: 600, sira: 12, en: 124 });
  for (let i = 0, z = 16; z > (G ? 4.4 : 6.3); i++) { const q = z - 0.86; for (const d of [0, 1]) { const f = kat(islak ? "#b8ab92" : "#e2d6b8", islak ? "#968a72" : "#c8b892", rs(i * 3 + d * 7)), a = d ? 0.03 : -1.32, b = d ? 1.32 : -0.03; B.cok(c, koyu(f, 0.34), [a - 0.03, 0, z], [b + 0.03, 0, z], [b + 0.03, 0, q], [a - 0.03, 0, q]); B.cok(c, f, [a, 0, z - 0.03], [b, 0, z - 0.03], [b, 0, q + 0.03], [a, 0, q + 0.03]); } for (const d of [-1, 1]) B.cok(c, kat("#a8987a", "#8c7c5e", rs(i * 5 + d)), [d * 1.36, 0, z], [d * 1.56, 0, z], [d * 1.56, 0, q + 0.04], [d * 1.36, 0, q + 0.04]); z = q; }
  kut(c, dusey(c, YD, YD + 24, "rgba(50,28,12,.34)", "rgba(50,28,12,0)"), G ? G.x0 : 0, YD, G ? G.x1 - G.x0 : W, 24);
  if (!kar) for (let i = 0; i < 130; i++) { const x = rs(i * 3 + 2) * W, y = YD + 4 + Math.pow(rs(i * 7 + 5), 1.6) * 186, k = (y - UFUK) / 130; if (Math.abs(x - 600) < (y - UFUK) * 0.62) continue; const f = s === "yaz" ? "#93995a" : s === "guz" ? "#9a8a4e" : "#6f9a4c"; for (const q of [-1, 0, 1]) cizgi(c, i % 2 ? f : koyu(f, 0.2), 1.3 * k, [x + q * 2 * k, y], [x + q * 4 * k, y - (4 + rs(i + q) * 5) * k]); }
  // çınarın gölgesi ve yerdeki benekleri
  if (!kar) { oval(c, "rgba(40,34,20,.22)", 1090, 676, 280, 44); oval(c, "rgba(40,34,20,.14)", 1040, 690, 330, 60); for (let i = 0; i < 46; i++) oval(c, "rgba(255,246,206,.2)", 850 + rs(i * 3) * 380, 648 + rs(i * 7) * 70, 4 + rs(i) * 9, 1.6 + rs(i * 5) * 2.6); }
  if (s === "guz") for (let i = 0; i < 110; i++) { const x = 760 + rs(i * 3 + 1) * 450, y = 636 + rs(i * 7 + 4) * 150, k = (y - UFUK) / 200; oval(c, ["#b8702c", "#dca044", "#8f4a24", "#c98a34"][i % 4], x, y, 5.4 * k, 2.4 * k, rs(i) * 3); }
  if (kar) { kut(c, dusey(c, YD, H, "rgba(246,250,253,.86)", "rgba(236,243,248,.7)"), 0, YD, W, H - YD); B.cok(c, "rgba(196,186,168,.62)", [-1.1, 0, 16], [1.1, 0, 16], [1.3, 0, 6.2], [-1.3, 0, 6.2]); for (let i = 0; i < 90; i++) { const x = rs(i * 3) * W, y = YD + 6 + rs(i * 7) * 184, k = (y - UFUK) / 200; oval(c, i % 3 ? "rgba(255,255,255,.7)" : "rgba(140,160,184,.3)", x, y, 26 * k, 4 * k); } }
  if (islak) for (let i = 0; i < 9; i++) {   // taşların çukurunda kalan su: göğü yansıtır, kıyısı düzensiz
    const x = [140, 360, 505, 712, 836, 1010, 1130, 250, 640][i], y = [676, 640, 746, 668, 748, 704, 742, 766, 632][i], k = (y - UFUK) / 200, a = (34 + rs(i) * 40) * k, P = z => { c.beginPath(); for (let j = 0; j <= 28; j++) { const q = j / 28 * TAU, r = a * z * (1 + 0.16 * Math.sin(q * 3 + i) + 0.1 * Math.sin(q * 5 + i * 2)); c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.17); } c.closePath(); };
    P(1.1); c.fillStyle = "rgba(58,52,44,.2)"; c.fill(); P(1); c.fillStyle = dusey(c, y - a * 0.17, y + a * 0.17, "rgba(150,164,178,.55)", "rgba(196,208,218,.5)"); c.fill(); oval(c, "rgba(236,242,246,.34)", x - a * 0.24, y - a * 0.03, a * 0.4, a * 0.035); }
}
function saksi(c, x, y, h, s, toh) {   // toprak saksıda çiçek: baharda lale, yazın karanfil ve gül; kışın budanmış şimşir
  const r = "#b06a42", a = h * 0.3; golge(c, x + h * 0.12, y, a * 1.5, h * 0.07, 0.34); const Y0 = s === "guz" ? ["#5d5a28", "#8a7a34", "#b09a48"] : ["#2f5a30", "#4c7f3c", "#7faa54"], n = s === "kis" ? 40 : 58;
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const q = rs(i * 3 + k * 71 + toh) * TAU, u = Math.sqrt(rs(i * 5 + k * 43 + toh)); oval(c, kat(Y0[k], Y0[Math.min(2, k + 1)], rs(i) * 0.5), x + Math.cos(q) * u * h * 0.36 - k * 2, y - h * 0.78 + Math.sin(q) * u * h * 0.3 - k * 3, h * 0.045, h * 0.03, q); }
  if (s === "kis") oval(c, "rgba(248,251,253,.94)", x - 2, y - h * 1.02, h * 0.28, h * 0.08); else for (let i = 0; i < 15; i++) { const q = rs(i * 13 + toh) * TAU, u = Math.sqrt(rs(i * 17 + toh)), X1 = x + Math.cos(q) * u * h * 0.33, Y1 = y - h * 0.84 + Math.sin(q) * u * h * 0.27, f = [["#d8324a", "#f07a86"], ["#f2e6da", "#ffffff"], ["#e0843a", "#f6b870"]][toh % 3]; if (s === "bahar") { cokgen(c, f[0], [[X1 - 4, Y1 - 9], [X1, Y1 - 12], [X1 + 4, Y1 - 9], [X1 + 3.4, Y1], [X1 - 3.4, Y1]]); cizgi(c, f[1], 1.4, [X1, Y1 - 11], [X1, Y1 - 2]); } else { oval(c, f[0], X1, Y1, h * 0.05); oval(c, f[1], X1 - 1, Y1 - 1.4, h * 0.026); } }
  const g = yatay(c, x - a, x + a, koyu(r, 0.12), [0.3, acik(r, 0.3)], [0.62, r], [1, koyu(r, 0.5)]); cokgen(c, g, [[x - a, y - h * 0.52], [x + a, y - h * 0.52], [x + a * 0.7, y], [x - a * 0.7, y]]); kut(c, g, x - a * 1.12, y - h * 0.58, a * 2.24, h * 0.1); kut(c, "rgba(40,14,6,.4)", x - a, y - h * 0.48, a * 2, h * 0.02); for (let i = 0; i < 6; i++) oval(c, "rgba(255,226,180,.3)", x - a * 0.7 + i * a * 0.28, y - h * 0.32, a * 0.08, h * 0.035);
}
function sagKanat(c, s) {   // avlunun sağ ucu: ahır ve ambar kanadı, alçak taş yapı; önünde yalak
  const kar = s === "kis", x0 = 1246, x1 = 1640, y0 = Y(3.9), T = "#d0c09a"; M.tasDuvar(c, x0, y0, x1 - x0, YD - y0 + 1, T, 19, 6, { derz: 0.22 }); hatil(c, x0, x1, y0 + 74, 10, 5); hatil(c, x0, x1, y0 + 150, 10, 8); kut(c, yatay(c, x0, x0 + 60, "rgba(40,20,8,.34)", "rgba(40,20,8,0)"), x0, y0, 60, YD - y0); kut(c, dusey(c, y0, y0 + 34, "rgba(40,20,8,.5)", "rgba(40,20,8,0)"), x0, y0, x1 - x0, 34);
  for (const x of [1310, 1474]) { c.fillStyle = "#2a160c"; M.kemerYol(c, x, x + 92, YD - 168, YD - 120, YD); c.fill(); kirp(c, () => M.kemerYol(c, x, x + 92, YD - 168, YD - 120, YD), () => { M.tahta(c, x + 3, YD - 166, 42, 166, "#6a4022", 14, { dik: 1, uzun: 1, toh: 4 }); M.tahta(c, x + 47, YD - 166, 42, 166, "#6a4022", 14, { dik: 1, uzun: 1, toh: 7 }); for (const y of [YD - 108, YD - 34]) kut(c, "#33302e", x, y, 92, 7); }); M.kemerTas(c, x, x + 92, YD - 168, YD - 120, 12, 13, "#ece1c4", "#b05c46"); }
  M.kafes(c, 1424, YD - 150, 30, 44, { adim: 7, renk: "#7a4a28" }); M.cati(c, x0 - 14, x1, y0 + 2, 54, { gir: 34, b: 10, kar });
}
function avluDur(c, s, acik1, islak, G) {
  const kar = s === "kis", mv = mvs(s);
  for (const [a, b, t] of [[G ? G.x0 : -60, X(-4.1), 4], [X(4.1), G ? G.x1 : 1260, 9]]) {   // avlu duvarı: moloz taş, tuğla hatıl, kiremit harpuşta
    M.tasDuvar(c, a, DUVAR, b - a, YD - DUVAR + 1, "#cbbb97", 17.4, t, { derz: 0.24 }); hatil(c, a, b, DUVAR + 58, 10, t); hatil(c, a, b, DUVAR + 122, 10, t + 3); kut(c, dusey(c, DUVAR, DUVAR + 30, "rgba(50,24,10,.42)", "rgba(50,24,10,0)"), a, DUVAR, b - a, 30); kut(c, dusey(c, YD - 50, YD, "rgba(74,64,36,0)", "rgba(58,50,28,.36)"), a, YD - 50, b - a, 50); M.cati(c, a, b, DUVAR + 3, 17, { gir: 0, b: 8.4, kar }); }
  doseme(c, s, islak, G); revak(c, s, G ? 5.8 : 8); if (G) sagKanat(c, s); sarmasik(c, 318, YD, 70, 176, s, 5); kapi(c, s, acik1);
  // binek taşı
  { const x = 316, y = 642; golge(c, x + 8, y, 54, 8, 0.36); for (const [p, w, h] of [[0, 84, 17], [18, 48, 34]]) { kut(c, dusey(c, y - h, y, "#d8c9a4", "#9c8a66"), x - 42 + p, y - h, w - p * 0, h); cokgen(c, "#ece0c0", [[x - 42 + p, y - h], [x - 42 + p + 7, y - h - 7], [x - 42 + p + w + 5, y - h - 7], [x - 42 + p + w, y - h]]); if (kar) M.karSer(c, x - 42 + p, y - h - 4, w, 4, p); } }
  cesme(c, ...CESME, { kar }); { const [x, y, h] = CINAR; golge(c, x + 20, y + 6, 104, 14, 0.36); M.agac(c, x, y, h, mv, 7);   // çınarın dibinde taş seki
    c.fillStyle = yatay(c, x - 86, x + 86, "#ddcfac", [0.35, "#efe5ca"], [1, "#a08e6a"]); c.beginPath(); c.ellipse(x, y - 14, 84, 15, 0, 0, Math.PI); c.lineTo(x - 84, y + 8); c.ellipse(x, y + 8, 84, 15, 0, Math.PI, 0, true); c.closePath(); c.fill(); for (let i = 1; i < 9; i++) { const q = Math.PI * i / 9; cizgi(c, "rgba(70,46,24,.4)", 1.2, [x + Math.cos(q) * 84, y - 14 + Math.sin(q) * 15], [x + Math.cos(q) * 84, y + 8 + Math.sin(q) * 15]); } c.strokeStyle = kar ? "#f8fbfd" : "#f8f0da"; c.lineWidth = kar ? 6 : 3; c.beginPath(); c.ellipse(x, y - 14, 84, 15, 0, 0, Math.PI); c.stroke(); }
  saksi(c, 1046, 776, 74, s, 3); saksi(c, 1112, 790, 88, s, 4); saksi(c, 1176, 770, 80, s, 5);
}

// ---------- kapıdan girip çıkanlar: metreyle çizgisel yol [X0, Z0] → [X1, Z1]; hepsi kemerin ortasından geçer
const YOLCU = [
  { a: [8, 23], b: [-9.6, 10.6], h: 1.2, bas: 0, k: { act: "carry", yuk: "cuval", robe: "#8a6a3a", hat: "takke", seed: 3, kilik: "aba" } },
  { a: [-8.4, 22.5], b: [10.4, 11.4], h: 1.12, bas: 13, k: { act: "walk", robe: "#2f5f73", hat: "sarik", beard: "#4a3020", seed: 8, kilik: "cubbe", yuk: "bohca" } },
  { a: [9.4, 11.2], b: [-8, 22], h: 1.05, bas: 24, k: { act: "walk", robe: "#6a3a5a", hat: "yasmak", seed: 5 } },
  { a: [-9.8, 12.6], b: [8.2, 22.4], h: 1.3, bas: 33, k: { act: "carry", yuk: "sepet", robe: "#5a6a34", hat: "kalpak", beard: "#6a4a2a", seed: 12 } },
];
function yolcular(c, on) {   // on: duvarın önündekiler; değilse kapının dışındakiler
  const { ctx, t } = c; for (const [i, y] of YOLCU.entries()) { if (SEAS.over > 0.6 && i > 1) continue; const vx = 0.866 * y.h, L = Math.abs(y.b[0] - y.a[0]), u = ((t + y.bas) % 46) * vx / L; if (u > 1) continue; const x = y.a[0] + (y.b[0] - y.a[0]) * u, z = y.a[1] + (y.b[1] - y.a[1]) * u; if ((z < 16) !== on) continue; const p = B.P(x, 0, z); person(ctx, p[0], p[1], 1.82 * B.m(z), { ...y.k, t: t * y.h + i, dir: y.b[0] > y.a[0] ? 1 : -1, salvar: undefined }); }
}
function kervan(c) {   // yoldan geçen kervan: önde deveci, develer birbirine bağlı, sonuncusunda çan
  const { ctx, t } = c, s = 56, v = 15, cx = 440 + ((t * v + 210) % 1500), BEZ = ["#8a2a2a", "#2c4f7c", "#6a5a2a", "#2f6b55", "#7a1f2b"], DENK = ["#d8c8a0", "#c4a878", "#e0d4b4", "#b89868", "#d0bc90"]; let bag = null, on = null;
  for (let i = 0; i < 5; i++) { const x = cx - i * s * 1.28; if (x < 390 || x > 830) { if (!i) on = null; bag = null; continue; } const r = deveCiz(ctx, x, 540, s, t + i * 0.37, { cloth: BEZ[i], bale: DENK[i], bale2: ["#8a6a44", "#6a5a3a", "#7a4a2a", "#5a4a3a", "#8a7a5a"][i], load: [3, 2, 2, 1, 2][i], coat: DEVE_TUY[i % 5], rug: BEZ[(i + 2) % 5], rope: bag, bell: i === 4 }); if (!i) on = r; bag = [r[2], r[3]]; }
  if (on) { const x = on[0] + 28; person(ctx, x, 542, 47, { act: "walk", t, robe: "#5a4a3a", hat: "sarik", beard: "#3a2a1a", armTo: [-0.16, -0.56] }); cizgi(ctx, "#6a4a2a", 1.2, [x - 7.5, 516], [(x + on[0]) / 2 - 3, on[1] + 8], [on[0], on[1]]); }
  const z = ((t * 21) % 1300), a = 780 - z; if (a > 420) flatHorse(ctx, a, 556, 62, t, { ...siradan(4), walk: 1, dir: -1, tack: true, rider: { robe: "#7a1424", head: "sipahi" } });
}

// ---------- güvercinler: yerde yem toplar, dokununca havalanıp geri iner
const KUS = [[2.3, 8.3, 1], [2.72, 7.7, -1], [3.1, 8.7, 1], [2.6, 9.3, -1], [3.3, 8, -1], [2.05, 9.5, 1], [3.6, 9.2, 1]];
function guvercinler(ctx, t, m) {
  if (SEAS.over > 0.6) return; const u = AVLU.kus; AVLU.kus = -1; KUS.forEach(([x, z, d], i) => { const [a, y] = B.P(x, 0, z), k = B.m(z) / 100 * 1.12, r = i === 2 ? "beyaz" : "gok", q = u >= 0 ? Math.max(0, Math.min(1, (u - i * 0.05) / 2.2)) : 0; if (q > 0 && q < 1) { const e = q * TAU, px = a + Math.sin(e) * (150 + i * 16) * d, py = y - Math.sin(q * Math.PI) * (330 + i * 22); guvercin(ctx, px, py, k, t + i, { uc: true, dir: Math.cos(e) * d > 0 ? 1 : -1, renk: r }); if (i === 2) { cizgi(ctx, "#fff6dc", 3, [px - 3, py - 4], [px + 6, py - 3]); cizgi(ctx, "#b0302c", 1.4, [px + 1, py - 6], [px + 1, py - 1]); } } else guvercin(ctx, a + Math.sin(t * 0.21 + i * 2) * 7, y, k, t + i * 1.7, { dir: d, renk: r }); });
}

// ---------- kapıdakiler ve Hacı Ömer'in tezgâhı (kimvar.js çağırır)
export const NOBET = [[-3.35, 13.2, 1], [3.35, 13.2, -1]], NOBET_GECE = [[-2.35, 11.2, 1], [2.35, 11.2, -1]];
export function nobetci(c, i, gece, bakis) {   // bakis: iki nöbetçi birbirine bakar
  const { ctx, t } = c, [x, z, d] = (gece ? NOBET_GECE : NOBET)[i], [a, y] = B.P(x, 0, z), s = 1.84 * B.m(z), e = a + d * s * 0.24, yok = SAHNE.bos || (!i && SAHNE.kim === "muhafiz"); if (yok) return;
  person(ctx, a, y, s, { act: "stand", kim: i ? undefined : "muhafiz", t: t + a, dir: d, robe: "#24406e", hat: "bork", sash: "#c9a24a", beard: "#2a1a10", seed: a, armTo: [0.24, -0.62], scan: !bakis, look: bakis ? 1 : undefined, expr: bakis ? "supheli" : undefined, sade: true });
  cizgi(ctx, "#5a3a20", s * 0.022, [e, y - 1], [e, y - s * 1.2]); cokgen(ctx, "#dfe4ea", [[e, y - s * 1.38], [e - s * 0.034, y - s * 1.2], [e + s * 0.034, y - s * 1.2]]); cizgi(ctx, "#8a94a0", 1, [e, y - s * 1.36], [e, y - s * 1.2]); oval(ctx, "#b0302c", e, y - s * 1.17, s * 0.026, s * 0.034);
}
export function tezgah(c, kisi) {   // yere serili kilim, iki açık sandık, top top kumaş
  const { ctx, t } = c, bak = (x, y) => B.P(x, 0, y); M.sabit(ctx, "avlutezgah", W, H, g => {
    golge(g, 258, 776, 176, 30, 0.2); B.yer(g, -3.62, -1.32, 6.55, 7.5, (q, en, by) => { kut(q, "#c9a24a", 0, 0, en, by); kut(q, "#274a6e", 1.4, 1.4, en - 2.8, by - 2.8); kut(q, "#8a2a34", 5, 5, en - 10, by - 10); for (let i = 0; i < 9; i++) { const X0 = 10 + i * (en - 20) / 8, Y0 = by / 2; cokgen(q, i % 2 ? "#e6d2a0" : "#d8a03e", [[X0 - 4, Y0], [X0, Y0 - 8], [X0 + 4, Y0], [X0, Y0 + 8]]); cokgen(q, i % 2 ? "#274a6e" : "#8a2a34", [[X0 - 2, Y0], [X0, Y0 - 4], [X0 + 2, Y0], [X0, Y0 + 4]]); } });
    for (const [x, L] of [[166, ["#8a1f2e", "#c9862e", "#2f6a4a", "#e8dcc0"]], [352, ["#34466e", "#ead9b0", "#7a2a5a", "#b8522e"]]]) { const y = 762, w = 84, h = 38; golge(g, x + 5, y + 1, 52, 7, 0.4); cokgen(g, dusey(g, y - h - 36, y - h, "#5a3018", "#33180a"), [[x - w * 0.46, y - h - 34], [x + w * 0.46, y - h - 34], [x + w * 0.5, y - h], [x - w * 0.5, y - h]], "#220e06", 1.6);
      L.forEach((r, i) => { const X0 = x - w * 0.36 + i * w * 0.24; g.fillStyle = yatay(g, X0 - 10, X0 + 10, koyu(r, 0.24), [0.4, acik(r, 0.3)], [1, koyu(r, 0.4)]); g.beginPath(); g.roundRect(X0 - 10, y - h - 15 - (i % 2) * 5, 20, 26, 5); g.fill(); oval(g, acik(r, 0.36), X0, y - h - 13 - (i % 2) * 5, 8.6, 3.4); oval(g, koyu(r, 0.3), X0, y - h - 13 - (i % 2) * 5, 4, 1.6); });
      M.tahta(g, x - w / 2, y - h, w, h, "#7a4626", 10, { uzun: 1, toh: 3 }); kut(g, yatay(g, x - w / 2, x + w / 2, "rgba(255,226,170,.16)", "rgba(255,226,170,0)", "rgba(16,4,2,.4)"), x - w / 2, y - h, w, h); for (const q of [-0.48, -0.2, 0.14, 0.42]) kut(g, yatay(g, x + w * q, x + w * (q + 0.06), "#a87e30", "#e2bc60", "#8a6420"), x + w * q, y - h, w * 0.06, h); kut(g, "#c99a3e", x - 7, y - h + 2, 14, 12); oval(g, "#1c0e08", x, y - h + 8, 1.8, 3); }
    for (const [x, r] of [[222, "#2f6a4a"], [300, "#c9862e"], [276, "#8a1f2e"]]) { const [, y] = bak(0, 6.95); g.save(); g.translate(x, y - 6); g.rotate(-0.06); kut(g, dusey(g, -7, 7, acik(r, 0.3), r, koyu(r, 0.4)), -20, -7, 40, 14); oval(g, acik(r, 0.3), 20, 0, 3.4, 7); oval(g, koyu(r, 0.2), 20, 0, 1.6, 3.4); g.restore(); }   // açılmış toplar
  }); seated(ctx, 257, 762, 172, { ...kisi, kim: "omer", t, pose: "talk", dir: 1, seed: 7, cushion: "#2f5a4a" });
}

// ---------- gece: ortada mangal ateşi
export function ates(ctx, t, X0 = 0, Z = 11.4) {
  const [x, y] = B.P(X0, 0, Z), k = B.m(Z); golge(ctx, x, y + 2, k * 0.62, k * 0.14, 0.5); for (const d of [-1, 0, 1]) cizgi(ctx, "#241a16", k * 0.05, [x + d * k * 0.3, y - k * 0.3], [x + d * k * 0.4, y + (d ? 0 : 5)]); ctx.fillStyle = yatay(ctx, x - k * 0.5, x + k * 0.5, "#3a2c26", [0.4, "#8a6a50"], [1, "#1e1612"]); ctx.beginPath(); ctx.moveTo(x - k * 0.5, y - k * 0.5); ctx.quadraticCurveTo(x - k * 0.4, y - k * 0.18, x, y - k * 0.18); ctx.quadraticCurveTo(x + k * 0.4, y - k * 0.18, x + k * 0.5, y - k * 0.5); ctx.closePath(); ctx.fill();
  oval(ctx, "#1a100c", x, y - k * 0.5, k * 0.5, k * 0.1); for (let i = 0; i < 9; i++) oval(ctx, i % 2 ? "#ff7a2a" : "#ffc050", x + (rs(i * 3) - 0.5) * k * 0.8, y - k * 0.5 + (rs(i * 5) - 0.5) * k * 0.08, k * 0.06, k * 0.03); return [x, y - k * 0.52, k];
}

addFlat("avlu", c => {
  const { ctx, t, m: dk } = c, s = mevsimAdi(), film = c.o.film, G = film && !c.o.dar ? GENIS : null, kapaliDk = film ? !c.o.kapi : !c.awake && !c.o.quiet, islak = SEAS.over > 0.6 && s !== "kis" ? 1 : 0; acikKapi = !kapaliDk;
  if (c.o.gok) c.o.gok(c); else sky(ctx, dk, 0, 0, W, 470, t); if (c.day > 0.3 && !islak) { birds(ctx, -60 + ((t * 34) % 1320), 128, 5, 10, t); birds(ctx, 1260 - ((t * 25 + 300) % 1320), 176, 3, 8, t + 1, -1); }
  kutahya(ctx, { ...(G ? { x0: G.x0, x1: G.x1, camX: [0, W] } : null), y: 458, tepe: 204, ev: 62, sira: 4, cami: 262, isik: c.day < 0.4, toh: 2 });
  if (c.day > 0.2) for (const [x, y, k] of [[318, 392, 11], [196, 368, 9], [884, 380, 10]]) M.buhar(ctx, x, y, k * 3.2, t + x, "ak", 0.4, 5);
  if (acikKapi) { ctx.save(); M.kemerYol(ctx, ...DIS); ctx.clip(); M.sabit(ctx, `avludis|${s}`, W, H, g => disDur(g, s)); if (film) { if (c.o.disi) c.o.disi(c); } else if (!c.o.quiet) { kervan(c); yolcular(c, false); } ctx.restore(); }
  { const [x, y, h] = CINAR; if (s !== "kis") camOrt(ctx, x - h * 0.33, y - h * 0.95, h * 0.66, h * 0.55); camOrt(ctx, -60, 300, 300, 140); camOrt(ctx, 360, 200, 480, 38); }   // çınarın, revağın ve kapının ardında kalan pencereler parlamaz
  if (G) { ctx.save(); ctx.translate(G.x0, 0); M.sabit(ctx, `avlugenis|${s}|${acikKapi ? 1 : 0}|${islak}`, G.x1 - G.x0, G.y1, g => { g.translate(-G.x0, 0); avluDur(g, s, acikKapi, islak, G); }); ctx.restore(); } else M.sabit(ctx, `avlu|${s}|${acikKapi ? 1 : 0}|${islak}`, W, H, g => avluDur(g, s, acikKapi, islak));
  sancakCiz(ctx, 392, 222, 146, t, "#a8242e", { dir: -1, en: 0.42 });
  { const [x, y] = CESME, L = [x, y - 150 * 0.33 + 4], T = y - 24; if (s !== "kis" || SEAS.over < 0.6) { ctx.strokeStyle = "rgba(214,236,246,.9)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(...L); ctx.quadraticCurveTo(x + 1.5, y - 38, x + 1 + Math.sin(t * 9) * 0.6, T); ctx.stroke(); } kut(ctx, dusey(ctx, T, T + 10, "#a8d2dc", "#4f8fa0"), x - 44, T, 88, 9); for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; ctx.strokeStyle = `rgba(244,252,253,${0.7 * (1 - q)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, T + 3.4, 5 + q * 32, 1 + q * 3, 0, 0, TAU); ctx.stroke(); } cesmeOn(ctx, { tekne: [x - 45, x + 45, y - 25.5, y + 3], s: 150, T: "#ddd0b0" }, s === "kis"); }
  if (c.day < 0.5) for (const x of [447, 753]) { cizgi(ctx, "#2a1c14", 3, [x, 392], [x, 404]); kut(ctx, "#2a1c14", x - 9, 403, 18, 4); kut(ctx, "rgba(255,206,110,.95)", x - 7, 407, 14, 20); oval(ctx, "#fff2c0", x, 418, 3.4, 6 + flicker(t + x)); kut(ctx, "#2a1c14", x - 9, 427, 18, 4); for (const d of [-7.4, 0, 6.4]) kut(ctx, "#2a1c14", x + d, 407, 1.4, 20); c.lamps.push([x, 416, 118]); }
  if (film) return film(c);
  if (c.o.quiet) return;
  if (c.awake) {
    yolcular(c, true); if (!SAHNE.bos) guvercinler(ctx, t, dk);
    const k = speaker(t, 0), y = 688, h = boy(y); c.sozYeri = [[884, y - h * 1.12], [962, y - h * 1.12]]; if (!avluGun(c, sira(5), k)) { person(ctx, 884, y, h, { act: "talk", t, dir: 1, robe: "#6b3a2a", seed: 1, sash: "#c9a24a", say: k === 0 }); person(ctx, 962, y + 2, h, { act: "talk", t, dir: -1, robe: "#3c5a6e", hat: "sarik", seed: 6, beard: "#4a3020", say: k === 1 }); } c.talk.push([GATE_TALK, ...c.sozYeri, 0]);
  } else {   // gece: kapı kapalı, iki nöbetçi, ortada mangal
    c.ben(); const [x, y, k] = ates(ctx, t); M.alevGur(ctx, x, y + 2, k * 0.78, k * 1.05, t, { n: 7 }); c.lamps.push([x, y - 26, 230]); nobetci(c, 0, 1); nobetci(c, 1, 1);
  }
}, 0.74);
