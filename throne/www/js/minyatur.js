// Kıpırdayan minyatür (2.32): kütüphanedeki resim her gece biraz değişir. Solda Abdi Efendi'nin dünkü kopyası, sağda resmin bu sabahki hâli; farkları parmakla bulursun.
//  Siyahlı adam her resimde bir adım yaklaşır: tepe · duvar · ağacın ardı · pencerenin altındaki merdiven · odanın içi. Yanlış dokunuş mumdan yer.
//  Kayıt: S.w.minya = { n: çözülen resim, son: gün, bitti: gün, yol: bekle|goster|ciz }. Tahta g.court.minya = yol olarak geçer (main.js → realmui.js), 1577'de geri gelir.
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, cagriDinle } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen, sahneBos } from "./callout.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { clamp } from "./util.js";
import { k01, has, azHareket } from "./canli.js";
import { TIMED, courtFx as fx } from "./court.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";

const TAU = Math.PI * 2, YAZI = '"Cormorant Garamond", Georgia, serif', RW = 300, RH = 240;
const K = () => S && S.w.minya;
let acik = 0;
export const minyaOn = () => !!acik;
export function minyaVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || S.w.chapter >= 3) return false; const m = mod(), g = dayIndex(); if (m < 480 || m > 1050 || g < 1) return false;
  const k = K(); return !k || k.bitti == null && g > k.son;
}

// ============================================================ resim: altı hâl
//  ay 0 hilal 1 dolunay 2 bulut 3 kızıl · kedi 0 duvar 1 dam 2 yok · adam -1 yok 0 tepe 1 duvar 2 ağaç 3 merdiven 4 oda · bek 0 ayakta 1 uyur 2 yok · pen: alttaki orta pencere · oda: senin pencerende ışık
const HAL = [
  { ay: 0, kedi: 0, adam: -1, kapi: 0, bek: 0, pen: 1, iz: 0, bay: 0, fen: 0, oda: 0, mer: 0 },
  { ay: 1, kedi: 1, adam: 0, kapi: 0, bek: 0, pen: 1, iz: 0, bay: 0, fen: 0, oda: 0, mer: 0 },
  { ay: 1, kedi: 1, adam: 1, kapi: 1, bek: 1, pen: 0, iz: 0, bay: 0, fen: 0, oda: 0, mer: 0 },
  { ay: 2, kedi: 2, adam: 2, kapi: 1, bek: 1, pen: 0, iz: 1, bay: 1, fen: 0, oda: 0, mer: 0 },
  { ay: 3, kedi: 2, adam: 3, kapi: 1, bek: 2, pen: 0, iz: 1, bay: 1, fen: 1, oda: 1, mer: 1 },
  { ay: 3, kedi: 2, adam: 4, kapi: 1, bek: 2, pen: 0, iz: 1, bay: 1, fen: 1, oda: 1, mer: 1 },
];
const ADAM = [[108, 72], [34, 112], [158, 172], [231, 142], [238, 80]], AY = [66, 38], PEN = [231, 80];
// bir özelliğin dokunulacak yerleri: eski ve yeni hâl ikisi de geçer (4. sayı: geçer ama halka çizilmez, merdivenin dibi)
const YER = {
  ay: () => [[...AY, 22]], kedi: (a, b) => [a, b].filter(v => v < 2).map(v => v ? [204, 50, 17] : [60, 111, 17]), adam: (a, b) => [a, b].filter(v => v >= 0).flatMap(v => v === 3 ? [[231, 182, 20, 1], [...ADAM[3], 24]] : [[...ADAM[v], 21]]),
  kapi: () => [[74, 150, 24]], bek: () => [[112, 184, 21]], pen: () => [[231, 134, 17]], iz: () => [[92, 206, 24], [128, 210, 20]], bay: () => [[132, 98, 17]], fen: () => [[178, 146, 15], [182, 204, 17]], oda: () => [[...PEN, 20]],
};
const farklar = (a, b) => Object.keys(YER).filter(k => a[k] !== b[k]).map(k => ({ k, z: YER[k](a[k], b[k]), b: 0 }));

const gomlek = (c, r, x, y, s, r2) => { c.fillStyle = r; c.beginPath(); c.moveTo(x - 6 * s, y); c.quadraticCurveTo(x - 6 * s, y - 15 * s, x, y - 17 * s); c.quadraticCurveTo(x + 6 * s, y - 15 * s, x + 6 * s, y); c.fill(); if (r2) ciz(c, r2, 1.3 * s, [[x, y - 15 * s], [x, y]]); };
function siyah(c, x, y, s) { c.fillStyle = "#0a0610"; c.beginPath(); c.moveTo(x - 8 * s, y + 14 * s); c.quadraticCurveTo(x - 7 * s, y - 8 * s, x, y - 16 * s); c.quadraticCurveTo(x + 7 * s, y - 8 * s, x + 8 * s, y + 14 * s); c.fill(); oval(c, "#1c1224", x, y - 6 * s, 3.6 * s, 4.6 * s); }
const cam = (c, x, y, w, h, on) => { const yol = q => { c.beginPath(); c.moveTo(x - w - q, y + h + q); c.lineTo(x - w - q, y - h * 0.3); c.quadraticCurveTo(x - w * 0.8, y - h - q, x, y - h * 1.35 - q); c.quadraticCurveTo(x + w * 0.8, y - h - q, x + w + q, y - h * 0.3); c.lineTo(x + w + q, y + h + q); c.closePath(); }; yol(2.4); c.fillStyle = "#d8a83c"; c.fill(); yol(0); c.fillStyle = on ? "#ffcf6a" : "#17203e"; c.fill(); if (!on) { ciz(c, "rgba(216,168,60,.5)", 0.8, [[x, y - h], [x, y + h]]); ciz(c, "rgba(216,168,60,.5)", 0.8, [[x - w, y], [x + w, y]]); } };
export function resim(c, D) {   // 300×240; altın çerçeveli, düz renkli eski üslup
  kutu(c, "#b8862c", 0, 0, RW, RH, 3); kutu(c, "#2a4a7a", 4, 4, RW - 8, RH - 8, 2); for (let i = 0; i < 30; i++) for (const [x, y] of [[9 + i * 9.7, 9], [9 + i * 9.7, RH - 9]]) { oval(c, i % 2 ? "#c8443a" : "#e8c25a", x, y, 2.2); } for (let i = 1; i < 23; i++) for (const x of [9, RW - 9]) oval(c, i % 2 ? "#c8443a" : "#e8c25a", x, 9 + i * 10.1, 2.2);
  c.save(); c.beginPath(); c.rect(15, 15, RW - 30, RH - 30); c.clip();
  c.fillStyle = dusey(c, D.ay === 3 ? ["#2a1030", "#6a2038"] : ["#121a4a", "#2f3f86"], 15, 110); c.fillRect(0, 0, RW, 130); for (let i = 0; i < 34; i++) oval(c, "#e8c868", 18 + has(i) * 264, 18 + has(i + 50) * 66, 0.7 + has(i + 9) * 0.8);
  const [ax, ay] = AY; if (D.ay === 0) { oval(c, "#ffe9a8", ax, ay, 12); oval(c, "#18225a", ax + 6, ay - 3, 10.5); } else if (D.ay === 1) { isik(c, ax, ay, 34, "255,236,170", 0.5); oval(c, "#fff2c0", ax, ay, 13); oval(c, "#f0d890", ax - 4, ay + 3, 3); oval(c, "#f0d890", ax + 5, ay - 4, 2); } else if (D.ay === 2) { oval(c, "#d8cca8", ax, ay, 13); for (const [dx, dy, r] of [[-12, 3, 9], [0, 0, 12], [13, 4, 9], [3, 7, 11]]) { oval(c, "#e8e0ee", ax + dx, ay + dy, r, r * 0.66); oval(c, "#8a86b4", ax + dx, ay + dy + 1.5, r * 0.72, r * 0.42); } } else { isik(c, ax, ay, 40, "255,60,40", 0.5); oval(c, "#d8402c", ax, ay, 14); oval(c, "#a82a20", ax - 4, ay + 3, 3.4); }
  // tepeler
  for (const [r, k, L] of [["#7a5a94", "#a888c0", [[15, 96], [50, 70], [100, 84], [150, 66], [190, 92], [190, 140], [15, 140]]], ["#c8788a", "#e8a8ae", [[15, 116], [40, 98], [88, 112], [140, 96], [190, 116], [190, 160], [15, 160]]]]) { c.fillStyle = r; c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i < 5; i++) c.quadraticCurveTo((L[i - 1][0] + L[i][0]) / 2, L[i][1] - 9, ...L[i]); c.lineTo(...L[5]); c.lineTo(...L[6]); c.fill(); for (let i = 0; i < 16; i++) { const x = 20 + i * 11; c.strokeStyle = k; c.lineWidth = 1; c.beginPath(); c.arc(x, L[0][1] + 14 + has(i) * 8, 5, Math.PI, 0); c.stroke(); } }
  if (D.adam === 0) siyah(c, ADAM[0][0], ADAM[0][1], 0.62);
  // çim
  c.fillStyle = "#3f7a54"; c.fillRect(0, 160, RW, 80); for (let i = 0; i < 60; i++) { const x = 18 + has(i * 3) * 266, y = 166 + has(i * 7) * 56; ciz(c, "#6aa86a", 1, [[x - 2, y - 4], [x, y], [x + 2, y - 4]]); if (i % 4 === 0) oval(c, ["#f0d060", "#e87a8a", "#f4ecd8"][i % 3], x, y - 5, 1.7); }
  // duvarın ardındaki
  if (D.adam === 1) siyah(c, 34, 116, 0.9);
  // bahçe duvarı ve kapı
  kutu(c, "#e4c890", 14, 122, 104, 48, 0); for (let i = 0; i < 9; i++) cokgen(c, "#e4c890", [[15 + i * 12, 123], [15 + i * 12, 117], [21 + i * 12, 112], [27 + i * 12, 117], [27 + i * 12, 123]]); for (let y = 0; y < 4; y++) for (let i = 0; i < 8; i++) { c.strokeStyle = "rgba(138,90,40,.35)"; c.lineWidth = 0.8; c.strokeRect(14 + i * 14 + (y % 2) * 7, 124 + y * 11, 14, 11); }
  kutu(c, "#1f6a80", 52, 116, 44, 54, 2); c.fillStyle = D.kapi ? "#0c1024" : "#8a3a24"; c.beginPath(); c.moveTo(58, 170); c.lineTo(58, 142); c.quadraticCurveTo(60, 128, 74, 122); c.quadraticCurveTo(88, 128, 90, 142); c.lineTo(90, 170); c.fill(); if (D.kapi) { cokgen(c, "#8a3a24", [[58, 170], [58, 142], [50, 138], [50, 176]]); cokgen(c, "#8a3a24", [[90, 170], [90, 142], [98, 138], [98, 176]]); oval(c, "#e8c25a", 53, 158, 1.4); oval(c, "#e8c25a", 95, 158, 1.4); } else { ciz(c, "#5a2214", 1.2, [[74, 124], [74, 170]]); for (const y of [142, 154, 164]) for (const x of [64, 70, 78, 84]) oval(c, "#e8c25a", x, y, 1.1); }
  // çınar
  ciz(c, "#6a4226", 9, [[142, 196], [140, 160], [144, 120]]); ciz(c, "#6a4226", 4, [[141, 142], [122, 112]]); ciz(c, "#6a4226", 4, [[142, 134], [164, 108]]); for (let i = 0; i < 26; i++) { const a = has(i * 3) * TAU, r = 8 + has(i * 5) * 27, x = 144 + Math.cos(a) * r * 1.05, y = 98 + Math.sin(a) * r * 0.8; oval(c, ["#2f7a4a", "#3f8f56", "#256a44"][i % 3], x, y, 8.6); } for (let i = 0; i < 40; i++) { const a = has(i * 11) * TAU, r = has(i * 13) * 34; oval(c, i % 5 ? "#7cc07a" : "#e8c25a", 144 + Math.cos(a) * r, 98 + Math.sin(a) * r * 0.8, 1.5, 1); }
  if (D.bay) { oval(c, "#6a4a34", 132, 99, 7, 9.5); oval(c, "#a8805a", 132, 102, 4.2, 6); cokgen(c, "#6a4a34", [[126, 93], [126, 86], [131, 91]]); cokgen(c, "#6a4a34", [[138, 93], [138, 86], [133, 91]]); for (const e of [-1, 1]) { oval(c, "#ffe27a", 132 + e * 3, 95, 2.7); oval(c, "#1a0e08", 132 + e * 3, 95, 1.2); } cokgen(c, "#e8a030", [[130.5, 97], [133.5, 97], [132, 100]]); }
  // saray
  kutu(c, "#f0e2c0", 178, 58, 112, 140, 0); kut2(c, "#2f7f9a", 178, 104, 112, 9); for (let i = 0; i < 14; i++) oval(c, "#f4ecd8", 182 + i * 8, 108.5, 2.4); kut2(c, "#1f5a80", 178, 172, 112, 26); for (let i = 0; i < 10; i++) { oval(c, "#f0e6cc", 184 + i * 11.4, 185, 4.4, 8); oval(c, "#c8443a", 184 + i * 11.4, 185, 1.9, 4.4); }
  cokgen(c, "#b8483a", [[172, 60], [184, 50], [290, 50], [290, 60]]); for (let i = 0; i < 10; i++) ciz(c, "rgba(90,20,14,.5)", 1, [[182 + i * 11, 59], [186 + i * 11, 51]]); c.fillStyle = "#6a8aa8"; c.beginPath(); c.moveTo(214, 50); c.bezierCurveTo(212, 26, 250, 26, 248, 50); c.fill(); ciz(c, "#e8c25a", 1.8, [[231, 32], [231, 20]]); oval(c, "#e8c25a", 231, 21, 2.6);
  for (const x of [198, 231, 264]) { cam(c, x, 82, 9, 11, x === 231 ? D.oda : 0); cam(c, x, 138, 8.5, 11, x === 198 ? 1 : x === 231 ? D.pen : 0); }
  if (D.oda) { c.save(); c.beginPath(); c.rect(222, 68, 18, 25); c.clip(); if (D.adam === 4) { siyah(c, 236, 88, 1.15); } gomlek(c, "#2f7a5a", D.adam === 4 ? 227 : 231, 95, 0.75); oval(c, "#e8b890", D.adam === 4 ? 227 : 231, 81, 3.4, 3.8); oval(c, "#f8f2e0", D.adam === 4 ? 227 : 231, 77, 4.6, 3); c.restore(); }
  if (D.mer) { for (const x of [223, 239]) ciz(c, "#8a5a2c", 2.4, [[x - 4, 200], [x, 98]]); for (let i = 0; i < 9; i++) ciz(c, "#8a5a2c", 1.8, [[220 + i * 0.36, 192 - i * 11], [236 + i * 0.36, 192 - i * 11]]); }
  if (D.adam === 3) siyah(c, ADAM[3][0], ADAM[3][1], 1);
  // fener: asılı ya da yerde
  ciz(c, "#5a3a1c", 1.6, [[178, 128], [170, 128], [170, 133]]); if (D.fen) { c.save(); c.translate(182, 205); c.rotate(1.35); kutu(c, "#8a6a2c", -4, -6, 8, 12, 2); kutu(c, "#2a2030", -2.6, -4, 5.2, 8, 1); c.restore(); } else { isik(c, 170, 141, 18, "255,200,90", 0.55); kutu(c, "#c89a3a", 166, 134, 8, 13, 2); kutu(c, "#ffe28a", 167.5, 136, 5, 9, 1); }
  // bekçi
  if (D.bek === 0) { gomlek(c, "#b83a3a", 112, 198, 1.05, "#e8c25a"); oval(c, "#e8b890", 112, 177, 4); cokgen(c, "#f8f2e0", [[107, 175], [108, 164], [116, 163], [117, 175]]); ciz(c, "#7a4a20", 1.8, [[121, 200], [121, 158]]); cokgen(c, "#d8dce4", [[118.600, 159], [121, 150], [123.400, 159]]); ciz(c, "#e8b890", 2.4, [[116, 187], [121, 184]]); }
  else if (D.bek === 1) { gomlek(c, "#b83a3a", 110, 201, 0.8, "#e8c25a"); oval(c, "#e8b890", 106, 187, 4); c.save(); c.translate(103, 184); c.rotate(-0.7); cokgen(c, "#f8f2e0", [[-5, 0], [-4, -11], [4, -12], [5, 0]]); c.restore(); ciz(c, "#7a4a20", 1.8, [[100, 203], [138, 201]]); c.font = `italic 700 11px ${YAZI}`; c.fillStyle = "#f8f2e0"; c.fillText("z", 112, 178); c.fillText("z", 117, 171); }
  else { ciz(c, "#7a4a20", 1.8, [[100, 203], [138, 201]]); cokgen(c, "#d8dce4", [[137, 198.600], [146, 201], [137, 203.400]]); }
  if (D.adam === 2) { c.save(); c.beginPath(); c.rect(147, 140, 40, 80); c.clip(); siyah(c, 153, 182, 1.15); c.restore(); }
  if (D.iz) for (let i = 0; i < 8; i++) { c.save(); c.translate(80 + i * 8.4, 199 + Math.sin(i * 0.7) * 6 + (i % 2) * 5 + 3); c.rotate(1.2); oval(c, "#16301f", 0, 0, 1.9, 3.4); c.restore(); }
  if (D.kedi === 0) kedi(c, 60, 113); else if (D.kedi === 1) kedi(c, 204, 51);
  c.restore();
}
const kut2 = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
function kedi(c, x, y) { c.strokeStyle = "#1a1420"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 5, y - 1); c.quadraticCurveTo(x - 12, y - 3, x - 10, y - 11); c.stroke(); oval(c, "#1a1420", x - 1, y - 4, 6, 4.6); oval(c, "#1a1420", x + 4.5, y - 9, 3.8, 3.6); cokgen(c, "#1a1420", [[x + 1.5, y - 10], [x + 1.800, y - 16], [x + 4.600, y - 12]]); cokgen(c, "#1a1420", [[x + 4.600, y - 12], [x + 7.600, y - 16], [x + 8, y - 10]]); for (const e of [3.2, 6]) oval(c, "#ffe27a", x + e, y - 9.5, 0.9); }
const tablo = (D, eski) => { const v = document.createElement("canvas"); v.width = RW * 3; v.height = RH * 3; const c = v.getContext("2d"); c.scale(3, 3); resim(c, D); if (eski) { c.globalCompositeOperation = "saturation"; c.fillStyle = "rgba(128,128,128,.62)"; c.fillRect(0, 0, RW, RH); c.globalCompositeOperation = "multiply"; c.fillStyle = "#f4dcb0"; c.fillRect(0, 0, RW, RH); } return v; };

// ============================================================ oyun
const OY = {
  kur(O) {
    const [w, h] = O.b, dik = h > w; O.s = dik ? 1.04 : 0.98; O.P = dik ? [[24, 64], [24, 330]] : [[16, 74], [330, 74]];
    if (!O.F) { const [a, b] = O.esya; O.A = HAL[a]; O.B = HAL[b]; O.F = farklar(O.A, O.B); O.T = [tablo(O.A, 1), tablo(O.B)]; O.yan = []; O.gor = 0; }
  },
  kac: O => O.F.filter(f => f.b).length,
  ciz(c, O, t) {
    const [w, h] = O.b, dik = h > w, s = O.s; c.fillStyle = dusey(c, ["#3a2416", "#1a0c0a"], 0, h); c.fillRect(-900, -900, w + 1800, h + 1800); for (let i = -6; i < 16; i++) { c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(-900, i * 46, w + 1800, 2); } isik(c, w / 2, h / 2, 420, "255,180,90", 0.26 + (azHareket() ? 0 : Math.sin(t * 6) * 0.02));
    const son = O.son && O.ok && O.esya[1] === 5 ? k01((t - O.son) / 1.2) : 0;
    O.P.forEach(([x, y], i) => {
      kutu(c, "rgba(0,0,0,.5)", x + 5, y + 7, RW * s, RH * s, 5); c.drawImage(O.T[i], x, y, RW * s, RH * s); c.save(); c.translate(x, y); c.scale(s, s);
      if (i) this.canli(c, O, t, son); for (const f of O.F) if (f.b) for (const [X, Y, r, giz] of f.z) { if (giz) continue; const u = k01((t - f.b) * 3); c.strokeStyle = "rgba(20,8,4,.75)"; c.lineWidth = 5; c.beginPath(); c.arc(X, Y, r * (1.7 - 0.7 * u), -1.57, -1.57 + TAU * u); c.stroke(); c.strokeStyle = "#ffe07a"; c.lineWidth = 2.6; c.stroke(); }
      if (i) for (const q of O.yan) { const u = (t - q[2]) / 0.7; if (u < 1) { c.globalAlpha = 1 - u; for (const k of [-1, 1]) ciz(c, "#ff4a3a", 4, [[q[0] - 9 * k, q[1] - 9], [q[0] + 9 * k, q[1] + 9]]); c.globalAlpha = 1; } }
      c.restore(); c.font = `italic 700 ${dik ? 17 : 18}px ${YAZI}`; c.textAlign = "left"; const m = i ? _t("Bu sabah") : _t("Dün"), W = c.measureText(m).width + 18; kutu(c, i ? "#8a1e28" : "#4a3420", x + 10, y - 9, W, 23, 11); c.fillStyle = "#ffe9b0"; c.fillText(m, x + 19, y + 8);
    });
    const n = this.kac(O), N = O.F.length, Y = dik ? 598 : 332, X = dik ? 66 : w / 2; if (!dik || !O.son) for (let i = 0; i < N; i++) { const x = X + (i - (N - 1) / 2) * 22; oval(c, "#1a0a06", x, Y, 8.5); oval(c, i < n ? "#ffd45a" : "#5a4030", x, Y, 6.6); }
    // uzun süre bulunmazsa kalan farklardan biri hafifçe parıldar
    if (O.dok && !O.son && t - Math.max(O.gor, O.yanAt || 0) > 13) { const f = O.F.find(q => !q.b); if (f) { const z = f.z[f.z.length - 1], u = (t * 0.7) % 1, [x, y] = O.P[1]; c.strokeStyle = `rgba(255,226,140,${0.55 * (1 - u)})`; c.lineWidth = 2.4; c.beginPath(); c.arc(x + z[0] * s, y + z[1] * s, z[2] * s * (0.5 + u), 0, TAU); c.stroke(); } }
    if (son) { c.fillStyle = `rgba(6,2,8,${son * 0.72})`; c.fillRect(-900, -900, w + 1800, h + 1800); const [x, y] = O.P[1], q = 1 + son * 0.8; for (const e of [-1, 1]) { isik(c, x + (238 + e * 2.6 * q) * s, y + 82 * s, 16 * q, "255,70,40", 0.8 * son); oval(c, "#ffd0a0", x + (238 + e * 2.6 * q) * s, y + 82 * s, 1.6 * q, 1.1 * q); } }
  },
  canli(c, O, t) {   // yalnız bu sabahki resim soluk alır: adamın gözleri, pencerenin mumu
    const a = O.B.adam, az = azHareket(); if (O.B.oda) isik(c, 231, 82, 20 + (az ? 0 : Math.sin(t * 7) * 2), "255,200,90", 0.35);
    if (a >= 0 && !az && Math.sin(t * 0.8) > 0.72) { const [x, y] = [[108, 68], [34, 110], [153, 175], [231, 136], [236, 81]][a], k = a === 0 ? 0.62 : 1; for (const e of [-1, 1]) oval(c, "#ff6a3a", x + e * 1.6 * k, y, 0.95 * k, 0.8 * k); }
  },
  bas(O, x, y) {
    if (O.son) return; let p = -1, X, Y; O.P.forEach(([a, b], i) => { const u = (x - a) / O.s, v = (y - b) / O.s; if (u > 0 && v > 0 && u < RW && v < RH) { p = i; X = u; Y = v; } }); if (p < 0) return;
    let b = null, m = 1e9; for (const f of O.F) for (const [a, e, r] of f.z) { const d = Math.hypot(a - X, e - Y); if (d < r + 5 && d < m) { m = d; b = f; } }
    if (b && b.b) return; if (b) { b.b = O.t; O.gor = O.t; sound("chime"); titre("tamam"); if (this.kac(O) === O.F.length) O.bit(true); return; }
    if (O.t - (O.yanAt || -9) < 0.35) return; O.yanAt = O.t; O.yan.push([X, Y, O.t]); O.kalan = Math.max(0.1, O.kalan - 5); sound("olmaz"); titre("tik"); if (p === 0) O.yan.pop();
  },
  oyna() {}, birak() {},
  ipucu(O) { const [a, b] = O.P[0], [d, e] = O.P[1]; return [[a + 150 * O.s, b + 120 * O.s], [d + 150 * O.s, e + 120 * O.s]]; },
};
const BAS = [() => _t("Resim değişmiş. Üç farkı bul"), () => _t("Dört farkı bul"), () => _t("Beş farkı bul"), () => _t("Beş farkı bul"), () => _t("Bu kez tek fark var")];
const minyaOyna = (n, o = {}) => masaOyunu(null, { tur: "minya", esya: o.taht ? [0, 3] : [n, n + 1], Y: OY, bas: o.taht ? _t("Hatırladığın gibi olmayan yerleri bul") : BAS[n](), iyi: n === 4 ? _t("Adam odanda.") : _t("Hepsini buldun!"), kotu: _t("Mum bitti."), cik: _t("Bırak"), sure: o.taht ? 90 : [70, 75, 80, 80, 45][n] });

// ============================================================ hikâye
const sarArt = (a, dans) => (c, w, h, t) => { c.fillStyle = dusey(c, ["#2a160e", "#120808"], 0, h); c.fillRect(0, 0, w, h); const s = Math.min(w / 340, h / 262), k = azHareket() ? 0 : Math.sin(t * 0.9) * 0.012; isik(c, w / 2, h * 0.5, Math.max(w, h) * 0.7, "255,170,80", 0.35); c.save(); c.translate(w / 2, h / 2); c.rotate(k); c.scale(s, s); c.translate(-RW / 2, -RH / 2); kutu(c, "rgba(0,0,0,.5)", 6, 8, RW, RH, 4); const T = SAK[a] ||= tablo(HAL[a]); c.drawImage(T, 0, 0, RW, RH); if (dans) { const [x, y] = [[108, 68], [34, 110], [153, 175], [231, 136], [236, 81]][HAL[a].adam] || [0, 0]; const u = 0.5 + 0.5 * Math.sin(t * 2.4); if (x) { isik(c, x, y, 26, "255,60,30", 0.35 * u); for (const e of [-1, 1]) oval(c, `rgba(255,150,90,${u})`, x + e * 1.7, y, 1.1, 0.9); } } c.restore(); };
const SAK = {};
const SOZ = [
  () => _t("Tepede siyahlı biri var. Dün yoktu.\n\nAbdi Efendi kandilini kaldırdı: \"Bu resme kimse el sürmedi, şehzadem. Anahtar bende.\""),
  () => _t("Siyahlı adam duvarın ardında. Kapı açık, bekçi uyuyor.\n\nPencereden baktın: gerçek bekçi de esniyordu."),
  () => _t("Ayak izleri kapıdan ağaca gidiyor. Adam ağacın ardında duruyor.\n\nBoya hâlâ ıslak."),
  () => _t("Pencerenin altında bir merdiven var. Pencerede de sen.\n\nAbdi Efendi resmi duvara ters çevirdi. Kimse konuşmadı."),
];
const DEFTER = [() => _t("Kütüphanedeki minyatür geceleyin değişiyor. Tepeye siyahlı bir adam gelmiş."), () => _t("Siyahlı adam duvarın ardında. Resimde kapı açık, bekçi uyuyor."), () => _t("Resimdeki adam avluya girdi. Boyası ıslaktı; biri geceleri gelip çiziyor."), () => _t("Merdiven benim penceremin altında. Resim bana bir şey söylüyor.")];
async function bak() {
  acik = 1; const k0 = K() || { n: 0, son: -1 }, n = k0.n; let r; try { r = await minyaOyna(n); } finally { acik = 0; } if (!r) return r === false ? _t("Mum bitti, resim karardı. Yarın gün ışığında yine bakarsın.") : null;
  const k = S.w.minya ||= k0; k.n = n + 1; k.son = dayIndex(); addCounter("minya"); growTrait("gozlem", 1.6); growTrait("sabir", 0.6); earn(10 + n * 4, _t("Kıpırdayan minyatür")); let s; if (n < 4) { journal(DEFTER[n](), "gozlem", ["sir"]); s = SOZ[n](); } else s = await sonu(k); save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("minya_bitti");
  return new Promise(ver => callout({ key: "minya_son", kind: "gold", kicker: _t("Boya ıslak"), title: _t("Resim bu geceyi gösteriyor"), text: _t("Raflardan yaşlı bir nakkaş çıktı. Dili yok; gördüğünü çiziyor. Dört gecedir çatıdan bu adamı izlemiş."), art: sarArt(5, 1), buttons: [
    { text: _t("Merdivenin altında bekle"), main: true, fn: () => { k.yol = "bekle"; growTrait("cesaret", 2.8); journal(_t("Siyahlı adamı merdivenin altında bekledim. Cebinden benim resmim çıktı: başımda taç vardı, yüzüm boştu."), "dogrulanmis", ["sir"]); ver(_t("Adam son basamağa bastı, sen merdiveni çektin. Cebinden bir resim çıktı: tahtta oturan sensin, yüzün boş bırakılmış.")); } },
    { text: _t("Resmi Ferhad Ağa'ya göster"), fn: () => { k.yol = "goster"; growTrait("siyasi", 2.8); journal(_t("Resmi Ferhad Ağa'ya gösterdim. Adam tam çizildiği yerde yakalandı."), "dogrulanmis", ["sir"]); ver(_t("Muhafızlar resimdeki her yere bir adam koydu. Siyahlı adam tam çizildiği basamakta yakalandı.")); } },
    { text: _t("Fırçayı al, resme kurt köpeği çiz"), fn: () => { k.yol = "ciz"; growTrait("zeka", 2.8); journal(_t("Resme merdivenin dibine bir köpek çizdim. Sabah avluda yırtık siyah bir pelerin vardı."), "dogrulanmis", ["sir"]); ver(_t("Nakkaş gülümsedi. Gece bir havlama duyuldu; sabah avluda yırtık siyah bir pelerin vardı. Sarayda köpek yok.")); } },
  ] }));
}
async function ac(sc) { const s = await bak(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Kıpırdayan minyatür"), minutes: 15, kind: "zihinsel", mental: 1, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "kutuphane" && R.minya) { R.minya = 0; if (minyaVar()) sahneBos(sc, () => !acik && ac(sc)); } return null; });
sceneExtras.push((sc, yer) => yer !== "kutuphane" || !minyaVar() ? null : { text: "★ " + (K() ? _t("Resim yine değişmiş: bak") : _t("Duvardaki resme yakından bak")), fn: () => ac(sc) });
let soylendi = -1;
cagriDinle(() => {   // günde bir kez haber verir
  if (!minyaVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "minya", kind: "call", kicker: _t("Kütüphane"), title: [_t("Duvardaki resim gece değişmiş"), _t("Resimdeki adam yer değiştirmiş"), _t("Adam artık duvarın içinde"), _t("Resme biri daha eklenmiş: sen"), _t("Resimdeki adam kaybolmuş")][n], art: sarArt(clamp(n + (n === 4 ? 0 : 1), 0, 5), n !== 4), buttons: [{ text: _t("Resme bak"), main: true, fn: () => { R.minya = 1; hooks.goPlace && hooks.goPlace("kutuphane"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});

// ============================================================ 1577: resim tahta geliyor
export const minyaTahtOyna = () => minyaOyna(2, { taht: 1 });
export const minyaTaht = (g, r) => { const C = g.court; if (r) { C.plot = Math.max(0, (C.plot || 0) - 20); fx.pres(g, 4); return _t("Siyahlı adam yine ağacın ardında. O gece ağacın ardına bakıldı: iki hançer, bir ip."); } return _t("Resmi kaldırdılar. Gözün hâlâ o ağaçta."); };
TIMED.push({ id: "minya77", y: 1577, m: 9, ok: g => !!(g.court && g.court.minya), sc: g => ({ bg: "gece", who: ["nakkas"], nes: "resim", t: _t("Kütahya'dan bir resim"),
  x: (g.court.minya === "ciz" ? _t("Dilsiz nakkaş çocukluğunun sarayını yeniden çizmiş; köşede senin çizdiğin köpek de var.") : _t("Dilsiz nakkaş çocukluğunun sarayını yeniden çizmiş.")) + " " + _t("Ama resim hatırladığın gibi değil."), adv: [["nakkas", _t("Yolda kimse açmadı, hünkârım. Ama boyası ıslak geldi.")]], ch: [
    { t: _t("Farkları bul"), main: true, oyun: "minya" },
    { t: _t("Has Oda'ya as"), fx: g => { fx.pres(g, 3); return _t("Resim yatağının karşısına asıldı. O geceden sonra perdeleri açık uyudun."); } },
    { t: _t("Nakkaşı saraya çağır"), cost: 5, vezir: true, fx: g => { fx.pres(g, 5); g.court.plot = Math.max(0, (g.court.plot || 0) - 6); return _t("Yaşlı adam geldi, çatıya çıktı ve bir daha inmedi. Her sabah kapında küçük bir resim var."); } }] }) });
// kütüphanenin duvarında asılı duran resim (sehzadekitap.js): sayıyı verir, c gelirse çizer
hooks.duvarResmi = c => { const n = Math.min(5, (K() ? K().n : 0) + (minyaVar() ? 1 : 0)); if (c) resim(c, HAL[n]); return n; };
if (typeof window !== "undefined") window.__mn = { HAL, resim, farklar, minyaOyna, minyaVar, minyaTaht, sonu };
