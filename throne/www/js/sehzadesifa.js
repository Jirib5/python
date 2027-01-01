// sehzadesifa.js (2.71): saray şifahanesi, 1200 × 800.
// O günün karşılama sözü (yersoz.js) ne diyorsa resimde de o olur: hekim havanda döver, karışım süzer, defterine yazar ya da kuru otu koklar;
// ikinci gün hastalardan biri doğrulup selam verir, üçüncü gün ocakta ıhlamur harıl harıl kaynar.
// Göz 2.87 m, ufuk 240 (icmekan.js); odak 900: döşemenin y noktasında bir metre (y − 240) / 2.87 birim.
import { addFlat, sky, SEAS, H as F } from "./flat.js";
import * as M from "./mimari.js";
import { _t } from "./i18n.js";
import { UF, mev, kup, sepet } from "./icmekan.js";
import { kundekari, kalem } from "./sehzadeoda.js";
import { bahceGor } from "./sehzadeselam.js";
import { acikRahle } from "./sehzadekitap.js";
import { uyuyan } from "./uyuyan.js";
import { SAHNE } from "./life.js";
import { sira } from "./yersoz.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, kat, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800;
const golge = (c, x, y, a, b = a * 0.16, k = 0.3) => oval(c, `rgba(30,16,8,${k})`, x, y, a, b);
export const HAVAN = [566, 566], KAVANOZ = [336, 300], CAM = [525, 675, 115, 203, 377];   // yerdokun.js
const camYol = c => { const [a, b, t, u, v] = CAM; c.beginPath(); F.archPath(c, a, b, t, u, v); };

// ---------- ot demetleri: tavandaki sırıktan baş aşağı asılır
const OT = [["#8d9a6a", "#7a62a8"], ["#9aa88a", "#a9b89a"], ["#7f9448", "#fbf7ea"], ["#5f7a42", "#b86a90"], ["#a08a56", "#b79a6a"], ["#7a8a3a", "#e6b62e"], ["#55703e", "#6d8a4c"], ["#6d7a40", "#a02c3a"]];
function demet(c, x, y, h, tur, sd = 1) {   // y: sırığın altı
  const [sap, uc] = OT[tur % 8], b = y + h * 0.24; cizgi(c, "#c9ad78", 2, [x, y - 6], [x, b - 6]); c.lineCap = "round";
  for (let i = 0; i < 5; i++) cizgi(c, koyu(sap, 0.1 + i * 0.04), 2.4, [x + (i - 2) * 2, b], [x + (i - 2) * 5, b - h * 0.1 - (i % 2) * 4]);
  for (let i = 0; i < 17; i++) {
    const k = i / 16 * 2 - 1, X = x + k * h * 0.31 * (0.8 + rs(i + sd) * 0.3), Y = b + h * (0.62 + (1 - k * k) * 0.14 + rs(i * 3 + sd) * 0.08), mx = x + k * h * 0.1, my = b + h * 0.36;
    c.strokeStyle = i % 2 ? sap : koyu(sap, 0.22); c.lineWidth = 1.8; c.beginPath(); c.moveTo(x + k * 4, b); c.quadraticCurveTo(mx, my, X, Y); c.stroke(); const A = Math.atan2(Y - my, X - mx);
    if (tur === 0) for (let j = 0; j < 7; j++) oval(c, j % 2 ? uc : acik(uc, 0.2), X - Math.cos(A) * j * 3.4 + (j % 2 ? 1.6 : -1.6), Y - Math.sin(A) * j * 3.4, 2.4, 2);
    else if (tur === 1 || tur === 6) for (let j = 0; j < 4; j++) { const u = 0.4 + j * 0.2, px = mx + (X - mx) * u, py = my + (Y - my) * u; for (const d of [-1, 1]) oval(c, (i + j) % 2 ? uc : koyu(uc, 0.14), px + d * 4.4, py, 6.4, tur === 1 ? 2.8 : 2, A + d * 0.7); }
    else if (tur === 3) for (let j = 0; j < 7; j++) { const u = 0.3 + j * 0.11; oval(c, j % 3 ? sap : uc, mx + (X - mx) * u + (j % 2 ? 2.6 : -2.6), my + (Y - my) * u, 2.2, 1.8); }
    else if (tur === 4) { oval(c, uc, X, Y, 5, 6, A - Math.PI / 2); oval(c, acik(uc, 0.24), X - 1.6, Y - 1.4, 1.6, 2.6); cizgi(c, koyu(uc, 0.4), 1.6, [X - 4, Y + 6.4], [X + 4, Y + 6.4]); }
    else { for (let j = 0; j < 3; j++) oval(c, sap, mx + (X - mx) * (0.4 + j * 0.18) + (j % 2 ? 3 : -3), my + (Y - my) * (0.4 + j * 0.18), 3.6, 1.7, A); if (tur === 2) { for (let j = 0; j < 7; j++) oval(c, uc, X + Math.cos(j * 0.9) * 3.6, Y + Math.sin(j * 0.9) * 3.6, 2.2, 1.4, j * 0.9); oval(c, "#e0a92c", X, Y, 2.2, 2.2); } else { oval(c, uc, X, Y, tur === 7 ? 4.6 : 3, tur === 7 ? 5.4 : 3); oval(c, acik(uc, 0.3), X - 1, Y - 1, 1.3, 1.6); } }
  }
  cizgi(c, "#8a2f2a", 4.4, [x - 6, b], [x + 6, b]); cizgi(c, "#e2c48a", 1.4, [x - 6, b - 1.6], [x + 6, b - 1.6]);
}
function siriklar(c) { for (const [a, b, y] of [[136, 486, 132], [714, 1064, 132]]) { for (const x of [a + 22, b - 22]) { cizgi(c, "#a5885a", 2.6, [x, -4], [x, y]); oval(c, "#a5885a", x, y + 1, 4.6, 5.4); } c.strokeStyle = dusey(c, y - 5, y + 5, "#a8764a", "#5a3218"); c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); for (let i = 0; i < 6; i++) demet(c, a + 30 + i * 58, y, 96 + (i % 3) * 7, (i + (a > 600 ? 3 : 0)) % 8, i * 7 + a); } }

// ---------- kavanozlar: beyaz sırlı, mavi-firuze kuşaklı; ağzı parşömenle bağlı, üstünde Türkçe adı
const AD = () => [_t("Tiryak"), _t("Ravend"), _t("Sinameki"), _t("Zencefil"), _t("Çörekotu"), _t("Hindiba"), _t("Anason"), _t("Kantaron"), _t("Ebegümeci"), _t("Ihlamur"), _t("Meyan"), _t("Afyon"), _t("Kekik"), _t("Adaçayı"), _t("Mürver"), _t("Ödağacı"), _t("Mersin"), _t("Sakız"), _t("Gülyağı"), _t("Papatya"), _t("Rezene"), _t("Biberiye"), _t("Kafur"), _t("Macun")];
const SIRR = ["#24589c", "#1f8a88", "#24589c", "#a8402e", "#3f7a4c", "#1f8a88", "#c08a2a"];
function kavanoz(c, x, y, h, i, ad, kapali = true) {   // x orta, y taban
  const w = h * 0.7, r = SIRR[i % 7], yol = () => { c.beginPath(); c.moveTo(x - w * 0.34, y); for (const d of [-1, 1]) { const L = [[0.48, 0.1, 0.48, 0.16], [0.37, 0.44, 0.48, 0.7], [0.48, 0.8, 0.33, 0.83], [0.33, 0.86, 0.36, 0.92]]; if (d < 0) { c.quadraticCurveTo(x - w * 0.48, y - h * 0.04, x - w * 0.48, y - h * 0.14); for (const [a, b, e, f] of L.slice(1)) c.quadraticCurveTo(x - w * a, y - h * b, x - w * e, y - h * f); c.lineTo(x + w * 0.36, y - h * 0.92); } else { c.quadraticCurveTo(x + w * 0.33, y - h * 0.86, x + w * 0.33, y - h * 0.83); c.quadraticCurveTo(x + w * 0.48, y - h * 0.8, x + w * 0.48, y - h * 0.7); c.quadraticCurveTo(x + w * 0.37, y - h * 0.44, x + w * 0.48, y - h * 0.14); c.quadraticCurveTo(x + w * 0.48, y - h * 0.04, x + w * 0.34, y); } } c.closePath(); };
  oval(c, "rgba(16,6,2,.45)", x + w * 0.1, y, w * 0.56, h * 0.05); yol(); c.fillStyle = "#f4efe2"; c.fill();
  kirp(c, yol, () => { for (const v of [0.05, 0.79]) { kut(c, r, x - w, y - h * (v + 0.05), w * 2, h * 0.05); kut(c, koyu(r, 0.2), x - w, y - h * (v + 0.075), w * 2, h * 0.012); } for (let k = -2; k <= 2; k++) for (const v of [0.17, 0.68]) { oval(c, r, x + k * w * 0.2, y - h * v, w * 0.06, h * 0.035, 0.6); oval(c, "#a8402e", x + (k + 0.5) * w * 0.2, y - h * v, w * 0.03, h * 0.02); } kut(c, yatay(c, x - w / 2, x + w / 2, "rgba(60,40,24,.32)", [0.24, "rgba(255,255,255,.34)"], [0.5, "rgba(255,255,255,0)"], [1, "rgba(50,30,16,.5)"]), x - w, y - h, w * 2, h); });
  if (ad) { cokgen(c, "#f8efd8", [[x - w * 0.46, y - h * 0.57], [x + w * 0.46, y - h * 0.57], [x + w * 0.46, y - h * 0.3], [x - w * 0.46, y - h * 0.3]], "rgba(120,84,44,.7)", 0.8); c.fillStyle = "#3a1c10"; c.font = `600 ${h * 0.19}px Spectral, Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ad, x, y - h * 0.43, w * 0.86); }
  if (kapali) { const g = yatay(c, x - w * 0.42, x + w * 0.42, "#c8ae7c", [0.35, "#f3e4bf"], [1, "#a88a58"]); c.fillStyle = g; c.beginPath(); c.moveTo(x - w * 0.36, y - h * 0.92); c.quadraticCurveTo(x - w * 0.36, y - h * 1.02, x, y - h * 1.03); c.quadraticCurveTo(x + w * 0.36, y - h * 1.02, x + w * 0.36, y - h * 0.92); c.lineTo(x + w * 0.45, y - h * 0.8); for (let k = 3; k >= -3; k--) c.lineTo(x + k * w * 0.12, y - h * (k % 2 ? 0.79 : 0.83)); c.lineTo(x - w * 0.45, y - h * 0.8); c.closePath(); c.fill(); cizgi(c, "#8a2f2a", h * 0.028, [x - w * 0.37, y - h * 0.905], [x + w * 0.37, y - h * 0.905]); }
  else { oval(c, "#3a2012", x, y - h * 0.92, w * 0.33, h * 0.045); oval(c, "#e2d8c4", x + w * 0.76, y - h * 0.03, w * 0.34, h * 0.05); oval(c, "#c8ae7c", x + w * 0.76, y - h * 0.05, w * 0.28, h * 0.035); }
}
const RAF = [208, 272, 336, 400];
function dolap(c) {   // soldaki kemerli göz: dört raf kavanoz, altında küçük çekmeceler
  const [a, b, t, u] = [196, 476, 106, 192], yol = () => M.kemerYol(c, a, b, t, u, 540), ad = AD(); kirp(c, yol, () => {
    M.tahta(c, a, t, b - a, 440, "#5c3519", 40, { dik: 1, uzun: 1, toh: 4 }); kut(c, "rgba(16,6,2,.42)", a, t, b - a, 300); kut(c, yatay(c, a, a + 46, "rgba(12,4,0,.5)", "rgba(12,4,0,0)"), a, t, 46, 440); kut(c, dusey(c, t, t + 80, "rgba(12,4,0,.55)", "rgba(12,4,0,0)"), a, t, b - a, 80);
    for (const [j, y] of RAF.entries()) { kut(c, "rgba(8,2,0,.5)", a, y + 9, b - a, 7); kut(c, dusey(c, y, y + 9, "#a87444", "#5c3519"), a, y, b - a, 9); kut(c, "#d9b25a", a, y + 8, b - a, 1.4); const n = j ? 6 : 5, e = (b - a - (j ? 14 : 50)) / n; for (let i = 0; i < n; i++) { const X = a + (j ? 7 : 25) + (i + 0.5) * e, bos = j === 2 && i === 3; kavanoz(c, X - (bos ? 5 : 0), y, 47 + ((i * 5 + j * 3) % 4) * 1.6, i * 3 + j * 2, bos ? null : ad[(i + j * 6) % 24], !bos); } }
    M.tahta(c, a, 418, b - a, 122, "#6f4222", 30, { toh: 9 }); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) { const X = a + 6 + i * 45, Y = 424 + j * 38; kut(c, "#2c1409", X, Y, 41, 34); kut(c, dusey(c, Y + 2, Y + 32, "#a26a3a", "#744322"), X + 2, Y + 2, 37, 30); c.strokeStyle = "rgba(226,190,120,.55)"; c.lineWidth = 1; c.strokeRect(X + 5, Y + 5, 31, 24); oval(c, "#3a1a0a", X + 20.5, Y + 18.4, 3.8, 3.8); oval(c, "#e8c468", X + 20.5, Y + 17, 3.3, 3.3); }
  });
  c.strokeStyle = "#3a1c0c"; c.lineWidth = 3; yol(); c.stroke(); M.kemerTas(c, a, b, t, u, 17, 17, "#f0e6d0", "#7e937c");
}
function damarResmi(c, x, y, w, h) {   // duvarda beden resmi: damarlar kırmızı ve mavi (Teşrih-i Ebdan'daki gibi)
  kut(c, "rgba(40,20,8,.3)", x - w / 2 + 4, y + 4, w, h); kut(c, dusey(c, y, y + h, "#f6eacb", "#e2cf9f"), x - w / 2, y, w, h); for (const Y of [y - 4, y + h - 3]) { kut(c, dusey(c, Y, Y + 7, "#8a5a30", "#4a2810"), x - w / 2 - 5, Y, w + 10, 7); for (const d of [-1, 1]) oval(c, "#d9b25a", x + d * (w / 2 + 6), Y + 3.5, 3.4, 3.8); } cizgi(c, "#8a6a3c", 1.6, [x - w * 0.36, y - 4], [x, y - 20], [x + w * 0.36, y - 4]); oval(c, "#5a4a3a", x, y - 21, 2.4, 2.4);
  c.save(); c.translate(x, y + h * 0.1); const k = h * 0.8 / 100; c.scale(k, k); c.lineJoin = c.lineCap = "round"; const el = d => [[d * 8, 25], [d * 17, 41], [d * 22, 57]], ayak = d => [[d * 5, 58], [d * 7, 78], [d * 8, 99]]; for (const [r, e] of [["#6a4a30", 0], ["#eccfa6", -1.8]]) { c.strokeStyle = r; for (const d of [-1, 1]) { c.lineWidth = 8 + e; c.beginPath(); el(d).forEach(p => c.lineTo(...p)); c.stroke(); c.lineWidth = 10.5 + e; c.beginPath(); ayak(d).forEach(p => c.lineTo(...p)); c.stroke(); } c.lineWidth = 19 + e; c.beginPath(); c.moveTo(0, 28); c.lineTo(0, 56); c.stroke(); oval(c, r, 0, 8, 8.6 + e / 2, 9.8 + e / 2); }
  for (const [r, o] of [["#b3372c", 1.2], ["#2f5f94", -1.4]]) { c.strokeStyle = r; c.lineWidth = 1.5; c.beginPath(); c.moveTo(o, 12); c.lineTo(o, 57); for (const d of [-1, 1]) { c.moveTo(o, 24); c.quadraticCurveTo(d * 9, 25 + o, d * 17 + o, 41); c.lineTo(d * 21 + o, 55); c.moveTo(o, 56); c.quadraticCurveTo(d * 5, 60, d * 7 + o, 78); c.lineTo(d * 8 + o, 96); } c.stroke(); } oval(c, "#a8323c", 2.6, 31, 3.4, 4); oval(c, "#3a2014", -3, 7, 0.9, 0.9); oval(c, "#3a2014", 3, 7, 0.9, 0.9); c.restore(); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) cizgi(c, "rgba(70,40,20,.55)", 1, [x + d * w * 0.44, y + h * (0.2 + i * 0.2)], [x + d * w * 0.3, y + h * (0.2 + i * 0.2)]);
}
function pencereCerceve(c) {
  const [a, b, t, u, v] = CAM; for (const [q, r] of [[17, "#b7a786"], [14, "#f4ecd8"], [5, "#a08a62"], [3, "#6a4026"]]) { c.strokeStyle = r; c.lineWidth = q * 2; c.beginPath(); F.archPath(c, a, b, t, u, v); c.closePath(); c.save(); c.beginPath(); c.rect(0, 0, W, H); F.archPath(c, a, b, t, u, v); c.clip("evenodd"); c.beginPath(); F.archPath(c, a, b, t, u, v); c.closePath(); c.stroke(); c.restore(); }
  for (const [w, r] of [[5, "#4a2814"], [2.4, "#94643a"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.moveTo(600, t); c.lineTo(600, v); for (const y of [203, 260, 318]) { c.moveTo(a, y); c.lineTo(b, y); } c.stroke(); }
  kut(c, "rgba(50,26,12,.34)", a - 22, v + 14, b - a + 48, 8); kut(c, dusey(c, v, v + 15, "#fbf5e6", "#cbbd9e"), a - 24, v, b - a + 48, 15);
  for (const [x, r] of [[546, 0], [654, 1]]) { cokgen(c, yatay(c, x - 13, x + 13, "#c47a4a", [0.4, "#d99263"], [1, "#8a4a28"]), [[x - 12, v - 18], [x + 12, v - 18], [x + 8.6, v + 1], [x - 8.6, v + 1]]); kut(c, "#a85f38", x - 13.4, v - 21, 26.8, 4.6); for (let i = 0; i < 26; i++) { const q = rs(i + r * 31) * Math.PI, s = 6 + rs(i * 3 + r) * 13; oval(c, ["#5f8a3e", "#78a44e", "#48702f"][i % 3], x + Math.cos(q) * s * 1.05, v - 23 - Math.sin(q) * s, 4.8, 3, q * 1.6); } }
}
function ocak(c) {   // davlumbazlı ocak: sacayağın üstünde bakır tencere
  M.ocakYeri(c, 850, 540, 232, 384, { cini: false, renk: "#d8c9a8" }); kut(c, dusey(c, 376, 390, "#9a683c", "#54301a"), 716, 376, 268, 13); kut(c, "#d9b25a", 716, 387, 268, 1.6); kut(c, "rgba(40,20,8,.3)", 722, 389, 256, 6);
  for (const [x, h, i, ad] of [[738, 33, 3, 0], [764, 27, 5, 0], [936, 30, 1, 0]]) kavanoz(c, x, 376, h, i, ad);
  for (const [i, x] of [1002, 1021].entries()) { cizgi(c, "#4a3020", 2, [x, 224], [x, 232]); cizgi(c, "#8a4a24", 3.4, [x, 232], [x, 284]); if (i) { oval(c, "#5a2c14", x, 296, 12.5, 13.5); oval(c, "#c47a48", x - 1, 295, 11, 12); oval(c, "#e8b080", x - 4, 291, 3.4, 4.6); } else { cokgen(c, "#b8683c", [[x - 11, 284], [x + 11, 284], [x + 8, 302], [x - 8, 302]], "#5a2c14", 1); for (let k = 0; k < 9; k++) oval(c, "#4a2010", x - 6 + (k % 3) * 6, 288 + Math.floor(k / 3) * 5, 1.1, 1.1); } } kut(c, "#6a4024", 990, 220, 46, 6);
}
const TENCERE = [850, 486];
// ---------- duvarlar
const DADO = "#a7b594";
function yan(sag) {   // cm; x = 0 arka köşe
  return (g, e, b) => {
    M.siva(g, 0, 0, e, b, "#e6dabc", 3, sag ? 5 : 2); kalem(g, 0, e, 0, 24); kut(g, dusey(g, b - 112, b, acik(DADO, 0.1), koyu(DADO, 0.12)), 0, b - 112, e, 112); M.ciniBordur(g, 0, b - 128, e, 15); kut(g, "#efe6d0", 0, b - 131, e, 3);
    if (!sag) { const x0 = 54, x1 = 156, t = b - 262, u = b - 196; g.fillStyle = "#f2e9d4"; M.kemerYol(g, x0 - 13, x1 + 13, t - 16, u - 4, b); g.fill(); g.strokeStyle = "rgba(110,74,44,.6)"; g.lineWidth = 1.6; g.stroke(); kirp(g, () => M.kemerYol(g, x0, x1, t, u, b), () => { kut(g, "#3a1e0e", x0, t, x1 - x0, b - t); for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) kundekari(g, x0 + 3 + i * 49, b - 84 - j * 84, 46, 80, "#7a4826"); }); }
    else {   // temiz çarşaf dolabı
      const x0 = 50, x1 = 170, t = b - 268, u = b - 214, v = b - 60; kirp(g, () => M.kemerYol(g, x0, x1, t, u, v), () => { kut(g, "#4a2a16", x0, t, 120, v - t); kut(g, "rgba(12,4,0,.4)", x0, t, 120, 60); for (const [j, y] of [b - 202, b - 134, v].entries()) { kut(g, "#9a683c", x0, y - 5, 120, 6); for (let k = 0; k < 2; k++) for (let i = 0; i < 4 - (j === 0); i++) { const r = ["#f4ecd8", "#e6dcc4", "#c9d4c0", "#ead6b6"][(i + j + k) % 4]; g.fillStyle = r; g.beginPath(); g.roundRect(x0 + 6 + k * 57, y - 16 - i * 12, 51, 11, 4); g.fill(); g.strokeStyle = "rgba(90,66,40,.5)"; g.lineWidth = 0.8; g.stroke(); } } }); M.kemerTas(g, x0, x1, t, u, 11, 13, "#f0e6d0", "#7e937c"); }
    kut(g, yatay(g, 0, 60, "rgba(60,34,14,.3)", "rgba(60,34,14,0)"), 0, 0, 60, b);
  };
}
function zemin(g, e, q) {   // kireçtaşı döşeme, köşelerde küçük koyu taşlar
  kut(g, "#a89a7e", 0, 0, e, q); const a = 58; for (let j = -1; j * a < q; j++) for (let i = -1; i * a < e; i++) { const X = i * a, Y = j * a, u = rs(i * 13 + j * 7 + 5), f = kat("#cdbf9f", "#e0d4b8", u); cokgen(g, f, [[X + 11, Y + 0.8], [X + a - 11, Y + 0.8], [X + a - 0.8, Y + 11], [X + a - 0.8, Y + a - 11], [X + a - 11, Y + a - 0.8], [X + 11, Y + a - 0.8], [X + 0.8, Y + a - 11], [X + 0.8, Y + 11]]); cokgen(g, "#5f6f5a", [[X, Y - 9.6], [X + 9.6, Y], [X, Y + 9.6], [X - 9.6, Y]]); if (u > 0.62) { g.strokeStyle = "rgba(110,92,64,.3)"; g.lineWidth = 0.9; g.beginPath(); g.moveTo(X + 14, Y + 20 + u * 12); g.quadraticCurveTo(X + 30, Y + 26, X + 46, Y + 16 + u * 14); g.stroke(); } }
}
function sifaDur(c, mv) {
  M.odaIci(c, W, H, { x0: 160, x1: 1040, y0: 34, y1: 540, uf: UF, en: 230, boy: 484, yan: yan(0), yan2: yan(1), yen: 842, yboy: 400, yer: zemin,
    tavan: (g, e, q) => { M.tahta(g, 0, 0, e, q, "#8a5c34", 34, { dik: 1, toh: 3 }); for (let i = 0; i < 7; i++) { kut(g, "#5a3418", i * e / 6.4, 0, 16, q); kut(g, "#a87444", i * e / 6.4, 0, 3, q); } }, arka: () => {
      M.siva(c, 160, 34, 880, 506, "#eadfc4", 2.8, 11); kalem(c, 160, 1040, 34, 26); kut(c, dusey(c, 424, 540, acik(DADO, 0.1), koyu(DADO, 0.12)), 160, 424, 880, 116); M.ciniBordur(c, 160, 408, 880, 16); kut(c, "#efe6d0", 160, 404, 880, 4);
      dolap(c); ocak(c); damarResmi(c, 731, 232, 58, 92); kut(c, "rgba(60,34,14,.3)", 160, 534, 880, 6); kut(c, dusey(c, 60, 130, "rgba(60,34,14,.3)", "rgba(60,34,14,0)"), 160, 60, 880, 70);
    } });
  kirp(c, () => camYol(c), () => c.clearRect(500, 90, 200, 300)); c.save(); c.globalCompositeOperation = "destination-out"; camYol(c); c.fill(); c.restore(); pencereCerceve(c); siriklar(c); M.kenarGolge(c, W, H, 0.3);
}

// ---------- hasta sedirleri ve hekimin tezgâhı (önde duran kat)
const ZN = 6.3, ZF = 7.15, Q = (x, z, h) => [600 + (x - 600) * ZN / z, UF + (2.87 - h) * 900 / z], YATAK = [[26, 334], [866, 1174]];
function hastaYatagi(c, [a, b], sag) {
  const h1 = 0.34, h2 = 0.5, ic = sag ? a : b, dis = sag ? b : a; golge(c, (a + b) / 2, 652, (b - a) * 0.54, 10, 0.34);
  // baş tahtası
  cokgen(c, "#6a3c1e", [Q(dis, ZN, 0), Q(dis, ZF, 0), Q(dis, ZF, 0.95), Q(dis, ZN, 0.95)], "#3a1c0c", 1.6); const o = sag ? 1 : -1; cokgen(c, "#8a5430", [Q(dis - o * 3, ZN, 0.86), Q(dis - o * 3, ZF, 0.86), Q(dis - o * 3, ZF, 0.5), Q(dis - o * 3, ZN, 0.5)], "#caa04c", 1.2); for (const z of [ZN, ZF]) oval(c, "#caa04c", ...Q(dis, z, 0.98), 5, 5.6);
  // ahşap sedir: ön yüz ve ortaya bakan yan
  const L = Q(a, ZN, h1), R = Q(b, ZN, 0); kut(c, dusey(c, L[1], R[1], "#8a5430", "#5a3018"), L[0], L[1], R[0] - L[0], R[1] - L[1]); const n = 5, e = (R[0] - L[0] - 12) / n; for (let i = 0; i < n; i++) kundekari(c, L[0] + 8 + i * e, L[1] + 7, e - 6, R[1] - L[1] - 15, "#7a4826"); cokgen(c, "#4a2712", [Q(ic, ZN, 0), Q(ic, ZF, 0), Q(ic, ZF, h1), Q(ic, ZN, h1)]);
  // döşek
  const D = Q(a, ZN, h2), E = Q(b, ZN, h1); cokgen(c, "#f3ead6", [Q(a, ZN, h2), Q(b, ZN, h2), Q(b, ZF, h2), Q(a, ZF, h2)], "#c4b592", 1); kut(c, dusey(c, D[1], E[1], "#efe5ce", "#cdbf9e"), D[0], D[1], E[0] - D[0], E[1] - D[1]); for (let i = 0; i < 22; i++) kut(c, i % 2 ? "rgba(60,96,140,.45)" : "rgba(168,64,46,.3)", D[0] + 6 + i * (E[0] - D[0]) / 22, D[1], 2, E[1] - D[1]); cokgen(c, "#d3c6a6", [Q(ic, ZN, h1), Q(ic, ZF, h1), Q(ic, ZF, h2), Q(ic, ZN, h2)]);
}
const TZ = { x0: 438, x1: 762, on: 588, ark: 549, alt: 724 };   // tezgâhın üstü ve ön yüzü
function tezgah(c) {
  const { x0, x1, on, ark, alt } = TZ, A = x => 600 + (x - 600) * 0.885; golge(c, 600, alt + 3, 186, 12, 0.36);
  M.tahta(c, x0 + 8, on + 8, x1 - x0 - 16, alt - on - 8, "#6f4222", 60, { dik: 1, toh: 5 }); for (let i = 0; i < 3; i++) { const X = x0 + 18 + i * 99; kundekari(c, X, on + 46, 90, alt - on - 58); kut(c, "#2c1409", X, on + 15, 90, 25); kut(c, dusey(c, on + 17, on + 38, "#a26a3a", "#744322"), X + 2, on + 17, 86, 21); oval(c, "#3a1a0a", X + 45, on + 28.6, 4.6, 4.6); oval(c, "#e8c468", X + 45, on + 27, 4, 4); }
  kut(c, dusey(c, on + 8, on + 30, "rgba(12,4,0,.5)", "rgba(12,4,0,0)"), x0 + 8, on + 8, x1 - x0 - 16, 22); cokgen(c, dusey(c, ark, on, "#a87444", "#c08a56"), [[A(x0), ark], [A(x1), ark], [x1, on], [x0, on]], "#4a2814", 1.4); for (let i = 1; i < 5; i++) { const y = ark + (on - ark) * i / 5, k = 0.885 + 0.115 * i / 5; cizgi(c, "rgba(70,36,14,.3)", 1, [600 + (x0 - 600) * k, y], [600 + (x1 - 600) * k, y]); } kut(c, dusey(c, on, on + 10, "#d9a870", "#7a4826"), x0 - 2, on, x1 - x0 + 4, 10); kut(c, "#d9b25a", x0 - 2, on + 9, x1 - x0 + 4, 1.6);
  // üstünde: tartı, şişeler, macun kutuları
  { const x = 734, y = 563; oval(c, "rgba(30,12,4,.34)", x + 2, y, 15, 4); cokgen(c, yatay(c, x - 11, x + 11, "#8a5a1c", [0.35, "#ffe9ae"], [1, "#6a4312"]), [[x - 11, y], [x + 11, y], [x + 3, y - 7], [x - 3, y - 7]]); kut(c, yatay(c, x - 2, x + 2, "#ffe9ae", "#8a5a1c"), x - 2, y - 58, 4, 52); cizgi(c, "#c99a3e", 3.4, [x - 26, y - 53], [x, y - 57], [x + 26, y - 50]); oval(c, "#e8c468", x, y - 60, 4, 4); for (const [d, Y] of [[-1, y - 53], [1, y - 50]]) { const X = x + d * 26; for (const q of [-10, 10]) cizgi(c, "#8a6a34", 1, [X, Y], [X + q, Y + 25]); c.fillStyle = yatay(c, X - 12, X + 12, "#ffe9ae", "#8a5a1c"); c.beginPath(); c.moveTo(X - 12, Y + 25); c.quadraticCurveTo(X, Y + 36, X + 12, Y + 25); c.closePath(); c.fill(); oval(c, "#a87c34", X, Y + 25, 12, 2.6); if (d < 0) oval(c, "#6d8a4c", X, Y + 23.6, 7, 3.4); else for (const q of [-4, 3]) kut(c, "#7a5a24", X + q, Y + 18, 5, 6.6); } }
  for (const [x, y, h, r] of [[478, 560, 30, "#3f8a78"], [496, 565, 24, "#b8782c"], [664, 558, 27, "#8a2f4a"]]) { oval(c, "rgba(30,12,4,.34)", x + 3, y, h * 0.34, 3); c.fillStyle = yatay(c, x - h * 0.3, x + h * 0.3, koyu(r, 0.36), [0.3, acik(r, 0.46)], [0.6, r], [1, koyu(r, 0.46)]); c.beginPath(); c.moveTo(x - h * 0.08, y - h * 0.86); c.lineTo(x - h * 0.08, y - h * 0.58); c.bezierCurveTo(x - h * 0.36, y - h * 0.48, x - h * 0.34, y - h * 0.05, x - h * 0.18, y); c.lineTo(x + h * 0.18, y); c.bezierCurveTo(x + h * 0.34, y - h * 0.05, x + h * 0.36, y - h * 0.48, x + h * 0.08, y - h * 0.58); c.lineTo(x + h * 0.08, y - h * 0.86); c.closePath(); c.fill(); kut(c, "#c8a470", x - h * 0.09, y - h * 0.98, h * 0.18, h * 0.15); oval(c, "rgba(255,255,255,.6)", x - h * 0.13, y - h * 0.3, h * 0.035, h * 0.13); }
  acikRahle(c, 684, 595, 72);   // açık tıp kitabı
}
function onEsya(c) {   // önde: buhurdan, kuru ot sepeti, küp, leğenle ibrik
  golge(c, 396, 742, 60, 9); sepet(c, 396, 742, 50, 46); for (let i = 0; i < 34; i++) { const x = 396 + (rs(i) - 0.5) * 88, y = 694 - rs(i + 5) * 24; c.strokeStyle = ["#7f9448", "#5f7a42", "#9aa88a"][i % 3]; c.lineWidth = 2; c.beginPath(); c.moveTo(396 + (x - 396) * 0.6, 702); c.quadraticCurveTo(x, y + 8, x + (rs(i + 9) - 0.5) * 12, y); c.stroke(); oval(c, ["#a9b89a", "#7a62a8", "#e6b62e", "#6d8a4c"][i % 4], x + (rs(i + 9) - 0.5) * 12, y, 4, 2.8, i); }
  golge(c, 824, 758, 46, 8); kup(c, 824, 758, 96); golge(c, 886, 764, 30, 6); kup(c, 886, 764, 62, "#96603c");
}
function sifaOn(c, sag) { hastaYatagi(c, YATAK[0], false); hastaYatagi(c, YATAK[1], true); tezgah(c); onEsya(c); if (sag) {   // doğrulan hastanın sırtındaki yastıklar
  M.yastik(c, 1096, 488, 62, 74, "#a8402e", 1); M.yastik(c, 1110, 520, 60, 52, "#e9dcc0", 2); } }

// ---------- canlı: ateş, buhar, hekim, hastalar, ziyaretçiler
const LAMBA = [[501, 258]], MUM = [972, 348];
const HX = 600, HY = 647, HS = 258, el = (x, y) => [(x - HX) / HS, (y - HY) / HS];
function hekimCiz(c, t, is) {   // tezgâhın arkasında; is: 0 döver, 1 süzer, 2 yazar, 3 koklar
  const o = { act: "stand", t, dir: 1, robe: "#2f4a3a", inner: "#e8e0cc", trim: "#e8e0cc", sash: "#c9a24a", hat: "sarik", rank: "alim", beard: "#d8d0c0", kim: "hekim" }, [hx, hy] = HAVAN;
  if (is === 0) { const u = (t * 1.5) % 1, d = u < 0.55 ? Math.sin(u / 0.55 * Math.PI / 2) : Math.cos((u - 0.55) / 0.45 * Math.PI / 2), y = 506 - d * 24; F.person(c, HX, HY, HS, { ...o, armTo: el(hx + 10, y), backTo: el(hx - 21, 528) }); return [hx + 9, y]; }
  if (is === 1) { const u = (t % 9) / 9, k = u < 0.14 ? u / 0.14 : u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.12) : 1; F.person(c, HX, HY, HS, { ...o, armTo: el(642 - k * 8, 500 - k * 10), backTo: el(566, 528), backPose: "fist" }); return [642 - k * 8, 500 - k * 10, k]; }
  if (is === 2) { const u = t * 1.4, x = 604 + ((u * 6) % 26), y = 528 + Math.sin(t * 9) * 1.4; F.person(c, HX, HY, HS, { ...o, armTo: el(x + 8, y), backTo: el(556, 531), backPose: "rest" }); return [x + 8, y]; }
  const k = 0.5 + 0.5 * Math.sin(t * 0.9); F.person(c, HX, HY, HS, { ...o, armTo: el(655, 470 - k * 7), backTo: el(596, 530) }); return [655, 470 - k * 7];
}
function havanCiz(c, tok) {   // pirinç havan; tok: tokmağı tutan el ya da null
  const [x, y] = HAVAN; oval(c, "rgba(30,12,4,.36)", x + 3, y + 1, 25, 5); oval(c, "#5a3a12", x, y - 42, 21, 5.4); oval(c, "#2a1606", x, y - 41, 17.4, 4); const T = tok ? [tok[0], tok[1] - 20] : [x + 20, y - 82]; for (const [w, r] of [[7.4, "#6a4312"], [4.6, "#d9ab4e"], [1.6, "#ffeebb"]]) { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(...T); c.lineTo(x + (tok ? 2 : 5), y - 30 + (tok ? (tok[1] - 494) * 0.6 : 0)); c.stroke(); } oval(c, "#e8c468", T[0], T[1], 5, 5);
  c.fillStyle = yatay(c, x - 24, x + 24, "#7a4e16", [0.28, "#ffe9ae"], [0.58, "#cf9c40"], [1, "#5a3810"]); c.beginPath(); c.moveTo(x - 21, y - 42); c.quadraticCurveTo(x, y - 33.6, x + 21, y - 42); c.quadraticCurveTo(x + 18, y - 20, x + 13, y - 11); c.lineTo(x + 19, y); c.quadraticCurveTo(x, y + 5, x - 19, y); c.lineTo(x - 13, y - 11); c.quadraticCurveTo(x - 18, y - 20, x - 21, y - 42); c.closePath(); c.fill(); for (const Y of [y - 30, y - 9]) { c.strokeStyle = "rgba(90,56,16,.7)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 18, Y); c.quadraticCurveTo(x, Y + 5, x + 18, Y); c.stroke(); }
}
const kase = (c, x, y, a, ic) => { oval(c, "rgba(30,12,4,.34)", x + 3, y, a * 0.8, 4); c.fillStyle = yatay(c, x - a, x + a, "#8a4a24", [0.3, "#e0a070"], [0.6, "#b86a3c"], [1, "#6a3416"]); c.beginPath(); c.moveTo(x - a, y - a * 0.62); c.quadraticCurveTo(x - a * 0.86, y, x - a * 0.4, y); c.lineTo(x + a * 0.4, y); c.quadraticCurveTo(x + a * 0.86, y, x + a, y - a * 0.62); c.closePath(); c.fill(); oval(c, "#e6d5be", x, y - a * 0.62, a, a * 0.24); oval(c, ic, x, y - a * 0.58, a * 0.84, a * 0.17); };
function tezgahIsi(c, t, is, E) {   // elindeki işin araçları (tezgâh çizildikten sonra)
  if (is === 1) {   // bez süzgeçten geçen karışım
    const [x, y, k] = E || [642, 500, 0], sx = 592; kase(c, sx, 583, 27, "#a8562c"); c.fillStyle = "rgba(246,240,222,.96)"; c.beginPath(); c.moveTo(sx - 25, 538); c.quadraticCurveTo(sx - 15, 559, sx, 562); c.quadraticCurveTo(sx + 15, 559, sx + 25, 538); c.closePath(); c.fill(); c.strokeStyle = "rgba(150,130,96,.7)"; c.lineWidth = 1; c.stroke(); for (let i = -2; i <= 2; i++) cizgi(c, "rgba(150,130,96,.45)", 1, [sx + i * 9, 540], [sx + i * 3, 559]); c.strokeStyle = "#8a5a30"; c.lineWidth = 3.4; c.beginPath(); c.ellipse(sx, 537, 26, 5.6, 0, 0, TAU); c.stroke(); oval(c, "rgba(168,86,44,.85)", sx, 538, 17 * (0.6 + 0.4 * k), 3.2); if (E) cizgi(c, "#8a5a30", 4, [sx - 25, 537], [563, 531]);
    if (k > 0.1) for (let i = 0; i < 4; i++) { const q = (t * 2.2 + i / 4) % 1; oval(c, "rgba(176,92,44,.9)", sx - 5 + (i % 2) * 9, 561 + q * 8, 1.6, 3); }
    c.save(); c.translate(x - 6, y - 2); c.rotate(-0.16 - k * 0.66); c.fillStyle = yatay(c, -20, 20, "#1c4a7a", [0.3, "#f6f1e4"], [0.7, "#e8e0cd"], [1, "#8a8070"]); c.beginPath(); c.moveTo(-9, -22); c.quadraticCurveTo(-19, -12, -16, 4); c.quadraticCurveTo(-12, 15, 0, 15); c.quadraticCurveTo(14, 15, 16, 4); c.quadraticCurveTo(19, -12, 9, -22); c.closePath(); c.fill(); c.strokeStyle = "#24589c"; c.lineWidth = 2; for (const Y of [-7, 4]) { c.beginPath(); c.moveTo(-16, Y); c.quadraticCurveTo(0, Y + 4, 16, Y); c.stroke(); } cokgen(c, "#e8e0cd", [[-9, -22], [-19, -27], [-12, -17]]); oval(c, "#cfc4ac", 0, -22, 9, 2.6); c.restore();
    if (k > 0.55) { c.strokeStyle = "rgba(168,86,44,.92)"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - 33, y - 7); c.quadraticCurveTo(x - 40, y + 8, sx + 1, 536); c.stroke(); }
  } else if (is === 2) {   // hekimin defteri: yarısı yazılı, kenarında ot resmi
    const P = (u, v) => [596 + (u - 0.5) * (84 + v * 12), 553 + v * 27]; cokgen(c, "#6a1a26", [P(-0.05, -0.1), P(1.05, -0.1), P(1.05, 1.1), P(-0.05, 1.1)], "#2a0a10", 1); for (const [a, b] of [[0, 0.49], [0.51, 1]]) cokgen(c, a ? "#f8eed4" : "#efe2c0", [P(a, 0), P(b, 0), P(b, 1), P(a, 1)], "rgba(110,76,40,.5)", 0.8); for (let i = 0; i < 5; i++) { cizgi(c, "rgba(60,36,24,.7)", 1.4, P(0.07, 0.16 + i * 0.17), P(0.43 - (i % 2) * 0.05, 0.16 + i * 0.17)); if (i < 2) cizgi(c, "rgba(60,36,24,.7)", 1.4, P(0.57, 0.16 + i * 0.17), P(0.93 - i * 0.1, 0.16 + i * 0.17)); } cizgi(c, "#4f7a3a", 1.8, P(0.86, 0.94), P(0.82, 0.62)); for (const [u, v] of [[0.78, 0.68], [0.88, 0.7], [0.82, 0.56]]) oval(c, "#4f7a3a", ...P(u, v), 4, 2);
    if (E) { const [x, y] = E; for (const [w, r] of [[3.6, "#4a2a12"], [2, "#b8864a"]]) { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(x + 10, y - 26); c.lineTo(x - 8, y + 27); c.stroke(); } }
    c.fillStyle = "#24589c"; c.beginPath(); c.roundRect(528, 556, 21, 15, 4); c.fill(); oval(c, "#f4efe2", 538.5, 556, 10.5, 3.4); oval(c, "#120a08", 538.5, 556, 7.4, 2.2);
  } else kase(c, 624, 583, 21, is === 3 ? "#6d8a4c" : "#8a6a2c");
}
function hasta(c, t, k, o) {   // yatan hasta: baş dışarıda, nefes aldıkça yorgan kalkar
  const [a, b] = YATAK[k]; c.save(); if (k) { c.translate(a + b, 0); c.scale(-1, 1); } c.translate(a + 40, 578); c.scale(0.43, 0.43); c.translate(-240, -600); uyuyan(c, { L: { skin: o.skin || "#d9a882", beard: o.beard, beardLen: o.beard ? 0.5 : 0, brow: o.beard || "#4a2a1a", age: 34, takke: o.cap }, t: t + k * 2.4, renk: o.quilt, gomlek: "#f1e8d4" }); c.restore();
}
function dogrulan(c, t) {   // iyileşen hasta: sırtı yastıkta, eli göğsünde, başıyla selam verir
  const X = 1090, Y = 590, s = 204; F.seated(c, X, Y, s, { robe: "#efe6d2", inner: "#f8f2e4", trim: "#b8a888", hat: "takke", hatColor: "#a8452f", skin: "#d2a07a", beard: "#6a5a4a", beardLen: 0.6, brow: "#4a3a2a", t, seed: 12, dir: -1, cushion: false, tut: [[-0.13, -0.2], [0.03, -0.41], "rest", "open"] });
  const n = Math.sin(t * 1.4) * 1.2, yol = () => { c.beginPath(); c.moveTo(1140, 546); c.quadraticCurveTo(1098, 534, 1052, 546); c.quadraticCurveTo(1000, 530, 962, 544 + n * 0.4); c.quadraticCurveTo(920, 552, 894, 546); c.quadraticCurveTo(874, 560, 884, 600); c.quadraticCurveTo(1000, 612, 1150, 602); c.quadraticCurveTo(1158, 570, 1140, 546); c.closePath(); }; yol(); c.fillStyle = dusey(c, 530, 606, "#4a6c98", [0.4, "#2f4a6e"], [1, "#1e3250"]); c.fill(); c.strokeStyle = "#162742"; c.lineWidth = 1.6; c.stroke();
  kirp(c, yol, () => { c.strokeStyle = "rgba(226,214,180,.34)"; c.lineWidth = 1.4; for (let i = -4; i < 14; i++) { c.beginPath(); c.moveTo(870 + i * 26, 530); c.lineTo(910 + i * 26, 610); c.moveTo(910 + i * 26, 530); c.lineTo(870 + i * 26, 610); c.stroke(); } for (const [x, y, w] of [[1000, 552, 50], [930, 566, 36], [1080, 566, 40]]) { const g = c.createRadialGradient(x, y, 2, x, y, w); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(x - w, y - w, w * 2, w * 2); } }); c.fillStyle = "#e9dfc6"; c.beginPath(); c.moveTo(1140, 545); c.quadraticCurveTo(1098, 532, 1050, 545); c.lineTo(1044, 556); c.quadraticCurveTo(1098, 545, 1146, 558); c.closePath(); c.fill(); c.strokeStyle = "rgba(120,98,60,.6)"; c.lineWidth = 1; c.stroke();
}
function ziyaretci(c, t, gun) {   // solda dua eden ihtiyar, sağda çorba getiren kadın
  F.seated(c, 216, 540, 184, { robe: "#6a4a2a", inner: "#efe6d2", trim: "#c9a24a", hat: "sarik", beard: "#cfc6b6", beardLen: 1.1, brow: "#b8ac98", t, seed: 9, dir: -1, cushion: false, tut: [[-0.095, -0.44], [0.085, -0.44], "open", "open"] });
  const x = gun ? 962 : 986, y = 588, s = 208; F.person(c, x, y, s, { act: "stand", t: t + 2, dir: 1, robe: "#5a3a6a", hat: "yasmak", veil: "#efe6d6", seed: 7, armTo: [0.16, -0.53], backTo: [0.05, -0.525], backPose: "open" }); kase(c, x + s * 0.12, y - s * 0.545, 16, "#d99a4a"); M.buhar(c, x + s * 0.12, y - s * 0.6, 26, t, "ak", 0.55, 4);
}
addFlat("sifahane", c => {
  const { ctx, t, m } = c, mv = mev(), v = sira(4), is = c.awake && !c.o.quiet, gun = c.day > 0.4 && SEAS.over < 0.6, yan = c.day < 0.78, konusan = SAHNE.kim === "hekim";
  ctx.save(); camYol(ctx); ctx.clip(); sky(ctx, m, 500, 90, 200, 300, t); M.sabit(ctx, `sifadis|${mv}`, W, H, g => bahceGor(g, [[CAM[0], CAM[1], CAM[2], CAM[4]]], mv)); ctx.fillStyle = `rgba(255,246,222,${0.12 * c.day})`; ctx.fillRect(500, 90, 200, 300); ctx.restore();
  M.sabit(ctx, `sifa|${mv}|${_t("Tiryak")}`, W, H, g => sifaDur(g, mv));
  // ocak: ıhlamur günü harlı
  const guc = is ? (v === 2 ? 1.25 : 0.85) : 0.35; for (const [a, b, r] of [[816, 884, "#4a2a16"], [828, 872, "#5f3820"]]) cizgi(ctx, r, 9, [a, 534], [b, 530]); M.alevGur(ctx, 850, 534, 30, 30 * guc, t); for (const d of [-1, 1]) cizgi(ctx, "#1c1210", 4, [850 + d * 26, 493], [850 + d * 32, 536]); cizgi(ctx, "#1c1210", 5, [820, 493], [880, 493]); M.kazan(ctx, ...TENCERE, 40, { ic: v === 2 ? "#d9b45a" : "#b99a5a", en: 0.8 });
  if (is) { if (v === 2) for (let i = 0; i < 5; i++) { const q = (t * 1.6 + i / 5) % 1; ctx.strokeStyle = `rgba(255,248,214,${0.9 * (1 - q)})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(832 + ((i * 17) % 38), 448 + (i % 2) * 2, 1 + q * 4, 0.6 + q * 1.4, 0, 0, TAU); ctx.stroke(); } M.buhar(ctx, 850, 440, v === 2 ? 92 : 52, t, "ak", v === 2 ? 0.95 : 0.5, v === 2 ? 8 : 5); } c.lamps.push([850, 520, is ? 150 : 80]);
  for (const [x, y] of LAMBA) { M.kandil(ctx, x, y, 15, t, -6, yan ? 1 : 0); if (yan) c.lamps.push([x, y, 230]); }
  { const [x, y] = MUM; cokgen(ctx, yatay(ctx, x - 9, x + 9, "#8a6222", [0.35, "#ffe49a"], [1, "#6a4a18"]), [[x - 9, 376], [x + 9, 376], [x + 3, 371], [x - 3, 371]]); kut(ctx, "#f4ead0", x - 3, y, 6, 24); if (yan) { M.mum(ctx, x, y, 5.4, t); c.lamps.push([x, y - 4, 200]); } else cizgi(ctx, "#3a2a1a", 1.4, [x, y], [x + 1, y - 4]); }
  if (is && (!c.kv || c.kv.ziyaret)) ziyaretci(ctx, t, v === 1);
  const E = is && !konusan ? hekimCiz(ctx, t, v) : null;
  M.sabit(ctx, `sifaon|${v === 1}`, W, H, g => sifaOn(g, v === 1)); havanCiz(ctx, v === 0 ? E : null); tezgahIsi(ctx, t, v, E);
  if (v === 3 && E) { ctx.save(); ctx.translate(E[0] - 2, E[1] - 4); ctx.rotate(Math.PI - 0.78); ctx.translate(0, -14); demet(ctx, 0, 0, 46, 0, 3); ctx.restore(); }
  hasta(ctx, t, 0, { quilt: "#7a2a3a", beard: "#5a4a3a" }); if (v === 1 && is) dogrulan(ctx, t); else hasta(ctx, t, 1, { quilt: "#2f4a6e", cap: "#a8452f", beard: "#6a5a4a", skin: "#d2a07a" });
  // tütsü ve pencereden giren ışık
  oval(ctx, "rgba(30,16,8,.3)", 470, 736, 18, 4); { const x = 470, y = 736, h = 40, g = yatay(ctx, x - 16, x + 16, "#8a5a1c", [0.3, "#ffe9ae"], [0.6, "#cf9c40"], [1, "#6a4312"]); cokgen(ctx, g, [[x - 10, y], [x + 10, y], [x + 4, y - 9], [x - 4, y - 9]]); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 16, y - 19); ctx.quadraticCurveTo(x - 13, y - 8, x, y - 8); ctx.quadraticCurveTo(x + 13, y - 8, x + 16, y - 19); ctx.quadraticCurveTo(x + 13, y - 34, x, y - 38); ctx.quadraticCurveTo(x - 13, y - 34, x - 16, y - 19); ctx.fill(); oval(ctx, "#ffe9ae", x, y - h, 2.6, 3.4); for (const k of [-8, 0, 8]) oval(ctx, "#4a2c0c", x + k, y - 25, 1.8, 2.6); M.buhar(ctx, x, y - 40, 40, t, "tas", 0.5, 5); }
  if (gun) for (const [k, a] of [[0, 0.07], [16, 0.06], [30, 0.05]]) M.huzme(ctx, [532 + k * 0.5, 668 - k * 0.5, 377], [262 + k, 506 - k, 772], a * c.day, "255,244,206");
}, 0.57, true);
