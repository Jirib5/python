// sehircarsi.js (2.71): Kütahya çarşısı (sehir_carsi), 1200 × 800. Altı dükkân yan yana; sokağın karşı yanından, göz 4.2 m yüksekte bakılır.
// Ölçü derin.js'ten: ufuk 328; dükkânların önü 13.9 m ötede (orada 1 m = 64.8 birim); ayağı y'de basan yetişkinin boyu (y − 328) · 0.4286.
// Sıra: gök ve şehir (kutahya.js) · evler, dükkânların içi, kaldırım (duran resim) · dükkâncılar · tezgâhlar, tenteler (ikinci duran resim) · sokaktakiler (carsihalk.js)
import { _t } from "./i18n.js";
import { addFlat, SEAS, sky } from "./flat.js";
import * as M from "./mimari.js";
import { derin } from "./derin.js";
import { ustKat, AHSAP } from "./evler.js";
import { kutahya, mevsimAdi } from "./kutahya.js";
import { acikCuval, sepet } from "./icmekan.js";
import { yayCiz, ok } from "./talimart.js";
import { etiket, kavanoz, katli, rulo, tabak, surahi, somun, simit, incir, demetOt, KUMAS } from "./carsimal.js";
import { SEHIR } from "./sehiran.js";
import { esnaf, sokak, gececi, koku } from "./carsihalk.js";
import { CAMLAR, camOrt } from "./zengin.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik, kat, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800, UFUK = 328, FH = 0.75;
export const B = derin(600, UFUK, 900, 4.2);
const ZD = 900 * 4.2 / 272, m0 = 272 / 4.2, ZB = ZD + 2.6, mb = 900 / ZB;
const yz = (h, z = ZD) => UFUK + (4.2 - h) * 900 / z, xz = (x, z) => 600 + (x - 600) * ZD / z;   // ön yüzdeki x ve yerden h metre → z uzaklığındaki yeri
const golge = (c, x, y, a, b = a * 0.18, k = 0.28) => oval(c, `rgba(26,14,6,${k})`, x, y, a, b);

// Dükkânlara dokununca içine girilir (sehir.js); yerleri burada
export const CARSI_SHOPS = [
  { id: "attar", x: 12, w: 184 }, { id: "kuru", x: 210, w: 184 }, { id: "bezzaz", x: 408, w: 184 },
  { id: "cini", x: 606, w: 184 }, { id: "yayci", x: 804, w: 184 }, { id: "firin", x: 1002, w: 186 },
];
const SHOP_SIGN = { attar: _t("ATTAR"), kuru: _t("KURUYEMİŞ"), bezzaz: _t("BEZZAZ"), cini: _t("ÇİNİCİ"), yayci: _t("YAYCI"), firin: _t("FIRIN") };

// ============================================================ dükkânların içi: arka duvar ve bir yan duvar; raf[id](c, x0, x1, y, m, sıra)
const RAF = {
  attar(c, x0, x1, y, m, j) { const n = Math.floor((x1 - x0) / (m * 0.27)); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; if (j === 1 && i % 4 === 3) { kut(c, yatay(c, x - m * 0.1, x + m * 0.1, "#a8763e", "#6a4422"), x - m * 0.1, y - m * 0.24, m * 0.2, m * 0.24); for (const v of [0.05, 0.14]) { kut(c, "rgba(40,18,6,.4)", x - m * 0.08, y - m * (v + 0.06), m * 0.16, m * 0.012); oval(c, "#d8a83e", x, y - m * (v + 0.02), m * 0.014); } } else kavanoz(c, x, y, m * (0.32 + rs(i + j * 7) * 0.06), i + j * 2, ["#8a2f2a", "#e6d8b4", "#2f5a4a", "#c98a2e"][(i + j) % 4]); } },
  kuru(c, x0, x1, y, m, j) { const n = Math.floor((x1 - x0) / (m * 0.42)); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; if (j) kavanoz(c, x, y, m * 0.38, 4 - (i % 2), "#e6d8b4"); else { sepet(c, x, y, m * 0.17, m * 0.2); const r = ["#a86a3a", "#8a9a4a", "#5a2a3a", "#c98a3a"][i % 4]; for (let k = 0; k < 9; k++) oval(c, k % 2 ? r : acik(r, 0.24), x + (rs(k + i) - 0.5) * m * 0.26, y - m * (0.21 + rs(k * 3 + i) * 0.06), m * 0.035, m * 0.028); } } },
  bezzaz(c, x0, x1, y, m, j) { const n = Math.max(2, Math.round((x1 - x0) / (m * 0.5))), e = (x1 - x0) / n; for (let i = 0; i < n; i++) for (let k = 0; k < 4 - ((i + j) % 2); k++) katli(c, x0 + i * e + m * 0.03, y - k * m * 0.105, e - m * 0.06, m * 0.11, i * 3 + k * 4 + j * 5); },
  cini(c, x0, x1, y, m, j) { const n = Math.floor((x1 - x0) / (m * 0.38)); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; if ((i + j) % 3 === 2) surahi(c, x, y, m * 0.38, i); else tabak(c, x, y - m * 0.17, m * 0.165, i + j); } },
  yayci(c, x0, x1, y, m, j) { const n = Math.floor((x1 - x0) / (m * 0.5)); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (x1 - x0) / n; if (j) { yayCiz(c, x - m * 0.1, y - m * 0.2, m * 0.2, null); } else { cokgen(c, yatay(c, x - m * 0.12, x + m * 0.12, "#a8402e", "#5a1a12"), [[x - m * 0.12, y - m * 0.3], [x + m * 0.12, y - m * 0.3], [x + m * 0.08, y], [x - m * 0.08, y]]); cizgi(c, "#d8a83e", m * 0.018, [x - m * 0.11, y - m * 0.27], [x + m * 0.11, y - m * 0.27]); for (let k = 0; k < 6; k++) { cizgi(c, "#d8bc84", m * 0.014, [x + (k - 2.5) * m * 0.034, y - m * 0.28], [x + (k - 2.5) * m * 0.04, y - m * 0.44]); oval(c, k % 2 ? "#f2ece0" : "#a8323c", x + (k - 2.5) * m * 0.04, y - m * 0.44, m * 0.018, m * 0.05); } } } },
};
function ocakIci(c, x0, x1) {   // fırın: tuğla kemerli ağız, ardında köz
  const X0 = xz(x0, ZB), X1 = xz(x1, ZB), x = (X0 + X1) / 2 - 8, y = yz(FH, ZB); M.almasik(c, X0 - 20, 380, X1 - X0 + 40, y - 380, "#cbb78e", 9, 4); kut(c, "rgba(40,18,8,.3)", X0 - 20, 380, X1 - X0 + 40, 60);
  c.fillStyle = "#1a0c08"; M.kemerYol(c, x - 27, x + 27, y - 66, y - 42, y - 22); c.fill(); M.kemerTas(c, x - 27, x + 27, y - 66, y - 42, 8, 13, "#b86a48", "#8a4430"); isik(c, x, y - 34, 40, "255,140,50", 0.7); oval(c, "#c8501e", x, y - 25, 24, 5); kut(c, dusey(c, y - 23, y - 15, "#d8c7a0", "#8f7c58"), x - 38, y - 22, 76, 7); kut(c, "rgba(40,18,8,.4)", x - 36, y - 15, 72, 3);
  c.fillStyle = "rgba(20,8,4,.4)"; c.beginPath(); c.moveTo(x - 20, y - 70); c.quadraticCurveTo(x - 26, 410, x - 10, 380); c.lineTo(x + 14, 380); c.quadraticCurveTo(x + 28, 410, x + 20, y - 70); c.closePath(); c.fill();   // is
  for (const [a, l] of [[X1 - 14, 74], [X1 - 7, 66]]) { cizgi(c, "#6a4422", 3, [a, y], [a - 3, y - l]); oval(c, "#a87a48", a - 3, y - l - 5, 6, 9); }   // yedek kürekler
}
function ici(c, x0, x1, id, i, s) {
  const a = (x0 - 600) / m0, b = (x1 - 600) / m0, X0 = xz(x0, ZB), X1 = xz(x1, ZB), yd = yz(FH, ZB), ah = ["#7a5232", "#6e4a2c", "#83593a", "#76502f", "#694526", "#7a5232"][i], raflar = [0.5, 1.05, 1.6];
  kirp(c, () => { c.beginPath(); c.rect(x0, 405, x1 - x0, 148); }, () => {
    kut(c, "#24140c", x0, 400, x1 - x0, 156);
    if (id === "firin") ocakIci(c, x0, x1); else {
      M.tahta(c, X0, 384, X1 - X0, yd - 384, ah, 9, { dik: 1, uzun: 1, toh: i + 2 }); kut(c, dusey(c, 400, yd, "rgba(18,8,4,.5)", "rgba(18,8,4,.16)"), X0, 384, X1 - X0, yd - 384);
      kut(c, koyu(ah, 0.2), X0, yd - 24, X1 - X0, 24); const n = Math.round((X1 - X0) / 26); for (let k = 0; k < n; k++) { const e = (X1 - X0) / n; c.strokeStyle = koyu(ah, 0.5); c.lineWidth = 1; c.strokeRect(X0 + k * e + 2, yd - 21, e - 4, 18); c.strokeStyle = "rgba(255,220,170,.2)"; c.strokeRect(X0 + k * e + 4, yd - 19, e - 8, 14); oval(c, "#d8a83e", X0 + (k + 0.5) * e, yd - 12, 1.3); }
      raflar.forEach((h, j) => { const y = yz(FH + h, ZB); kut(c, "rgba(14,6,2,.4)", X0, y + 2.4, X1 - X0, 4); RAF[id](c, X0 + 3, X1 - 3, y, mb, j); kut(c, dusey(c, y, y + 3, acik(ah, 0.3), koyu(ah, 0.2)), X0, y, X1 - X0, 3); });
    }
    const yan = (X, d) => B.yan(c, X, ZD, ZB, FH, 2.95, (g, en, by) => { M.tahta(g, 0, 0, en, by, koyu(ah, 0.14), 7, { dik: 1, uzun: 1, toh: i + 5 }); if (id === "firin") M.almasik(g, 0, 0, en, by, "#bba67c", 7, 3); else raflar.forEach((h, j) => { const y = by - h * 40; kut(g, "rgba(14,6,2,.4)", 0, y + 1.6, en, 3); RAF[id](g, 4, en - 4, y, 40, j); kut(g, acik(ah, 0.2), 0, y, en, 2); }); kut(g, `rgba(18,8,4,${d < 0 ? 0.12 : 0.3})`, 0, 0, en, by); kut(g, yatay(g, 0, en, "rgba(18,8,4,0)", "rgba(18,8,4,.4)"), 0, 0, en, by); });
    if (X0 > x0 + 1) yan(a, -1); if (X1 < x1 - 1) yan(b, 1);
    B.yer(c, a, b, ZD, ZB, (g, en, by) => { M.tahta(g, 0, 0, en, by, "#8a6240", 8, { toh: i }); if (id !== "firin") { kut(g, "#b89a5e", en * 0.16, by * 0.3, en * 0.68, by * 0.62); for (let k = 0; k < 14; k++) for (let j = 0; j < 9; j++) if ((k + j) % 2) kut(g, "rgba(110,78,34,.3)", en * 0.16 + k * en * 0.68 / 14, by * 0.3 + j * by * 0.62 / 9, en * 0.68 / 14, by * 0.62 / 9); } kut(g, dusey(g, 0, by, "rgba(18,8,4,.55)", "rgba(18,8,4,.05)"), 0, 0, en, by); }, FH);
    kut(c, dusey(c, 405, 470, "rgba(14,6,2,.72)", "rgba(14,6,2,0)"), x0, 405, x1 - x0, 66);
  });
}
// ---------- kapalı dükkân: alt kepenk yukarı kalkmış, üst kepenk inmiş; ortada demir kol ve kilit
function kepenkli(c, x0, x1, i) {
  const r = ["#6a4a2e", "#74512f", "#614328", "#6e4c2c", "#5a3e26", "#6a4a2e"][i]; kut(c, "#1c100a", x0, 405, x1 - x0, 148);
  for (const [a, b, t] of [[409, 479, 1], [481, 551, 4]]) { M.tahta(c, x0 + 2, a, x1 - x0 - 4, b - a, r, 12, { toh: i * 3 + t }); for (const q of [0.12, 0.5, 0.88]) { const X = x0 + (x1 - x0) * q; kut(c, "#3a3436", X - 3, a + 2, 6, b - a - 4); for (const v of [0.14, 0.5, 0.86]) oval(c, "#8f8a88", X, a + (b - a) * v, 1.9); } kut(c, "rgba(255,226,180,.16)", x0 + 2, a, x1 - x0 - 4, 2); }
  kut(c, "#2c282a", x0 + 16, 476, x1 - x0 - 32, 6); kut(c, "#6d676a", x0 + 16, 476, x1 - x0 - 32, 1.6); const X = (x0 + x1) / 2 + 26; c.strokeStyle = "#8a7440"; c.lineWidth = 2.4; c.beginPath(); c.arc(X, 484, 4.4, Math.PI, 0); c.stroke(); kut(c, yatay(c, X - 7, X + 7, "#c9a04a", "#7a5420"), X - 7, 484, 14, 12); oval(c, "#2a1a0c", X, 489, 1.7); kut(c, dusey(c, 405, 432, "rgba(14,6,2,.6)", "rgba(14,6,2,0)"), x0, 405, x1 - x0, 27);
}

// ============================================================ evler ve kaldırım
const EV = [
  { a: -14, b: 203, h: 5.78, jet: 0.62, siva: "#e6cd96", ah: AHSAP[1], n: 2, toh: 3, cati: "#a65f3e" },
  { a: 599, b: 797, h: 5.5, jet: 0.7, siva: "#b86f52", ah: AHSAP[3], n: 2, toh: 6, cati: "#a05838" },
  { a: 203, b: 599, h: 6.12, jet: 0.5, siva: "#f0e7d1", ah: AHSAP[0], n: 4, toh: 4, cati: "#ad6442", cumba: [326, 470] },
  { a: 797, b: 1214, h: 5.9, jet: 0.55, siva: "#cfd3bb", ah: AHSAP[2], n: 4, toh: 7, cati: "#a9603f", kepenk: "#3f6a62", cumba: [874, 1002] },
];
function baca(c, x, y, h, kar) { M.tasDuvar(c, x - 9, y - h, 18, h, "#dccfae", 7, x | 0, { derz: 0.24 }); kut(c, yatay(c, x - 9, x + 9, "rgba(255,250,228,.2)", "rgba(60,30,14,.34)"), x - 9, y - h, 18, h); kut(c, "#efe5c9", x - 11, y - h - 3, 22, 4); for (const d of [-1, 1]) { c.fillStyle = "#2a1610"; M.kemerYol(c, x + d * 4.4 - 2.6, x + d * 4.4 + 2.6, y - h + 3, y - h + 7, y - h + 13); c.fill(); } cokgen(c, kar ? "#f4f7fa" : "#9a5638", [[x - 12, y - h - 3], [x + 12, y - h - 3], [x + 4, y - h - 13], [x - 4, y - h - 13]]); }
export const BACA = [[96, 168, 22], [520, 150, 24], [1106, 158, 30]];
function ustler(c, s, cam) {
  const kar = s === "kis"; for (const E of EV) {
    const z = ZD - E.jet, m = 900 / z, x0 = xz(E.a, z), x1 = xz(E.b, z), ya = yz(E.h, z), yb = yz(3.2, z), bh = yb - ya, ye = yz(E.h - 0.06, z - 0.5);
    for (const [x, y, h] of BACA) if (x > E.a && x < E.b) baca(c, x, y + 24, h + 24, kar);
    M.cati(c, x0 - (E.a < 0 ? 40 : 30), x1 + (E.b > 1200 ? 40 : 30), ye, 66, { renk: E.cati, gir: 54, b: 9.4, kar });
    ustKat(c, x0, ya, x1 - x0, bh, m, { ahsap: E.ah, siva: E.siva, toh: E.toh, n: E.n, kepenk: E.kepenk, bos: E.cumba && (i => i === 1 && E.cumba[0] < 400 || i === 1 || i === 2 && E.cumba[0] < 400), cam: (x, y, w, h, i) => cam.push([x, y, w, h, i + E.toh * 5]) });
    kut(c, dusey(c, ya, ya + 34, "rgba(36,16,8,.55)", "rgba(36,16,8,0)"), x0, ya, x1 - x0, 34);
    if (E.cumba) { const zc = z - 0.75, mc = 900 / zc, a = xz(E.cumba[0], zc), b = xz(E.cumba[1], zc), t = yz(E.h - 0.02, zc) - 2, al = yz(3.34, zc); kut(c, "rgba(36,16,8,.3)", a + 8, al, b - a - 4, 9);
      for (let i = cam.length - 1; i >= 0; i--) if (cam[i][0] + cam[i][2] > a && cam[i][0] < b) cam.splice(i, 1);
      ustKat(c, a, t, b - a, al - t, mc, { ahsap: E.ah, siva: acik(E.siva, 0.12), toh: E.toh + 2, n: 2, kepenk: E.kepenk, tekTur: 1, cam: (x, y, w, h, i) => cam.push([x, y, w, h, i + E.toh * 7]) }); kut(c, dusey(c, t, t + 30, "rgba(36,16,8,.5)", "rgba(36,16,8,0)"), a, t, b - a, 30);
      for (const X of [a + 5, (a + b) / 2, b - 5]) { c.strokeStyle = koyu(E.ah, 0.2); c.lineWidth = 6; c.lineCap = "butt"; c.beginPath(); c.moveTo(X, al + 1); c.quadraticCurveTo(X + (600 - X) * 0.012, al + 12, X + (600 - X) * 0.02, al + 24); c.stroke(); }
      M.cati(c, a - 20, b + 20, yz(E.h, zc - 0.42) + 3, 44, { renk: acik(E.cati, 0.05), gir: 34, b: 9.4, kar }); }
    // çıkmanın altı: kiriş uçları ve gölge
    kut(c, dusey(c, yb - 5, yb + 1, acik(E.ah, 0.12), koyu(E.ah, 0.3)), x0, yb - 5, x1 - x0, 6); for (let x = x0 + 8; x < x1 - 4; x += 27) { kut(c, koyu(E.ah, 0.34), x, yb + 1, 9, 5.4); kut(c, acik(E.ah, 0.16), x, yb + 1, 9, 1.4); }
  }
}
function yer(c, s, islak) {
  const kar = s === "kis", r = islak ? "#8d8270" : "#bfae8c"; kut(c, koyu(r, 0.4), 0, 598, W, 202);
  B.yer(c, -9.7, 9.7, 6.8, ZD, (g, en, by) => {
    kut(g, kat(koyu(r, 0.44), "#5a5a34", 0.2), 0, 0, en, by); let y = 0, j = 0; while (y < by) { const h = 9 + rs(j * 7) * 3; for (let x = -rs(j * 5) * 14, i = 0; x < en; i++) { const w = 9 + rs(i * 13 + j * 17) * 8, f = kat(acik(r, 0.24), koyu(r, 0.24), rs(i * 3 + j * 29)), q = rs(i * 11 + j * 3) * 1.4; g.fillStyle = f; g.beginPath(); g.roundRect(x + 0.6, y + 0.6 + q * 0.4, w - 1.2, h - 1.2 - q * 0.5, 2.6); g.fill(); g.fillStyle = "rgba(255,250,230,.2)"; g.fillRect(x + 1.8, y + 1.2, w - 4, h * 0.2); g.fillStyle = "rgba(40,20,10,.16)"; g.fillRect(x + 1.6, y + h * 0.74, w - 3.4, h * 0.14); x += w; } y += h; j++; }
    // ortadan geçen su yolu
    const o = by * 0.44; kut(g, koyu(r, 0.5), 0, o, en, 11); for (let x = 0, i = 0; x < en; i++) { const w = 22 + rs(i * 3) * 14; for (const v of [o - 7, o + 11]) { g.fillStyle = kat(acik(r, 0.3), koyu(r, 0.1), rs(i + v)); g.fillRect(x + 0.6, v, w - 1.2, 7); } x += w; } kut(g, islak ? "rgba(150,172,190,.75)" : "rgba(110,120,120,.35)", 0, o + 4, en, islak ? 5 : 3);
  });
  kut(c, dusey(c, 600, 634, "rgba(36,18,8,.42)", "rgba(36,18,8,0)"), 0, 600, W, 34); kut(c, dusey(c, 700, H, "rgba(255,236,190,0)", "rgba(255,236,190,.12)"), 0, 700, W, 100);
  if (kar) { kut(c, dusey(c, 598, H, "rgba(244,248,252,.72)", "rgba(236,243,249,.62)"), 0, 598, W, 202); for (let i = 0; i < 70; i++) { const x = rs(i * 3) * W, y = 612 + rs(i * 7) * 184, k = (y - UFUK) / 300; oval(c, i % 3 ? "rgba(255,255,255,.7)" : "rgba(120,140,164,.28)", x, y, 26 * k, 5 * k); } for (let i = 0; i < 90; i++) { const x = rs(i * 5 + 1) * W, y = 636 + rs(i * 11) * 90, k = (y - UFUK) / 300; oval(c, "rgba(116,108,100,.32)", x, y, 7 * k, 2.6 * k, 0.2); } }
  else { for (let i = 0; i < 46; i++) { const x = rs(i * 3 + 2) * W, y = 603 + rs(i * 7) * 7; for (const q of [-1, 0, 1]) cizgi(c, i % 2 ? "#7d8a4a" : "#5f7038", 1.1, [x + q * 1.4, y], [x + q * 3, y - 4 - rs(i + q) * 4]); } }
  if (s === "guz") for (let i = 0; i < 26; i++) { const x = rs(i * 13) * W, y = 612 + rs(i * 7 + 4) * 176, k = (y - UFUK) / 340; oval(c, ["#b8702c", "#dca044", "#8f4a24"][i % 3], x, y, 5 * k, 2.3 * k, rs(i) * 3); }
  if (islak) for (let i = 0; i < 9; i++) { const x = [120, 330, 486, 690, 850, 1070, 240, 960, 580][i], y = [648, 716, 640, 742, 654, 726, 768, 776, 690][i], k = (y - UFUK) / 300, a = (30 + rs(i) * 38) * k; c.fillStyle = dusey(c, y - a * 0.2, y + a * 0.2, "rgba(140,156,172,.6)", "rgba(196,208,218,.55)"); c.beginPath(); for (let j = 0; j <= 28; j++) { const q = j / 28 * TAU, e = a * (1 + 0.16 * Math.sin(q * 3 + i) + 0.1 * Math.sin(q * 5 + i * 2)); c.lineTo(x + Math.cos(q) * e, y + Math.sin(q) * e * 0.2); } c.closePath(); c.fill(); oval(c, "rgba(240,246,250,.34)", x - a * 0.24, y - a * 0.04, a * 0.4, a * 0.04); }
}
function levha(c, sh, zj) {   // dükkânın adı: üst katın kirişine çivili boyalı tahta
  const x = xz(sh.x + sh.w / 2, zj), y = yz(3.2, zj) - 15, ad = SHOP_SIGN[sh.id]; c.font = `700 19px "Cormorant Garamond", Georgia, serif`; const w = Math.max(96, c.measureText(ad).width + 34); kut(c, "rgba(26,12,4,.4)", x - w / 2 + 2, y - 11, w, 26); kut(c, dusey(c, y - 13, y + 13, "#2c5a50", "#17382f"), x - w / 2, y - 13, w, 26); c.strokeStyle = "#d8a83e"; c.lineWidth = 1.4; c.strokeRect(x - w / 2 + 3, y - 10, w - 6, 20); for (const d of [-1, 1]) oval(c, "#d8a83e", x + d * (w / 2 - 8), y, 2);
  c.fillStyle = "#f4dc98"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ad, x, y + 1);
}
const DIREK = [[-14, 12], [196, 210], [394, 408], [592, 606], [790, 804], [988, 1002], [1188, 1214]];
function arkaDur(c, s, acikMi, islak, cam) {
  const kar = s === "kis"; ustler(c, s, cam);
  kut(c, "#8d7a58", -10, 398, W + 20, 204); CARSI_SHOPS.forEach((h, i) => { acikMi ? ici(c, h.x, h.x + h.w, h.id, i, s) : kepenkli(c, h.x, h.x + h.w, i); });
  // taş set ve direkler
  M.tasDuvar(c, -10, 551, W + 20, 50, "#c7b590", 16.6, 5, { derz: 0.24 }); kut(c, dusey(c, 551, 575, "rgba(36,18,8,.5)", "rgba(36,18,8,.06)"), -10, 551, W + 20, 26);
  for (const [a, b] of DIREK) { M.tasDuvar(c, a, 409, b - a, 192, "#d6c6a0", 13, a + 20, { derz: 0.22 }); kut(c, yatay(c, a, b, "rgba(255,248,224,.24)", "rgba(50,24,10,.34)"), a, 409, b - a, 192); kut(c, dusey(c, 402, 440, "rgba(36,16,8,.6)", "rgba(36,16,8,0)"), a, 402, b - a, 38); }
  kut(c, "#2e1c10", -10, 392, W + 20, 8); kut(c, dusey(c, 398, 410, koyu("#6a4428", 0.45), "#6a4428"), -10, 398, W + 20, 11); kut(c, "rgba(255,220,170,.2)", -10, 406.6, W + 20, 1.2);
  for (const [a, b] of DIREK) { const x = (a + b) / 2, X = xz(x, ZD - 0.55); c.strokeStyle = "#4e3220"; c.lineWidth = 7; c.lineCap = "butt"; c.beginPath(); c.moveTo(x, 440); c.quadraticCurveTo(x + (X - x) * 0.2, 416, X, 399); c.stroke(); c.strokeStyle = "rgba(255,220,170,.24)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 2, 438); c.quadraticCurveTo(x - 2 + (X - x) * 0.2, 416, X - 2, 400); c.stroke(); }
  for (const h of CARSI_SHOPS) levha(c, h, ZD - (EV.find(E => h.x > E.a && h.x < E.b).jet));
  yer(c, s, islak); if (!acikMi) for (const h of CARSI_SHOPS) if (kar) M.karSer(c, h.x, 551, h.w, 4, h.x);
}

// ============================================================ ön kat: inmiş kepenk (tezgâh), üstündeki mallar, tente
const Z1 = ZD - 0.55, YO = yz(FH, Z1), m1 = 900 / Z1;
function tezgah(c, x0, x1) {
  const a = xz(x0 + 3, Z1), b = xz(x1 - 3, Z1), yy = yz(0, Z1); kut(c, "rgba(26,12,4,.34)", a, YO + 5, b - a, 26); for (const q of [0.04, 0.5, 0.96]) { const x = a + (b - a) * q; kut(c, yatay(c, x - 3, x + 3, "#8a5e38", "#4a2e18"), x - 3, YO, 6, yy - YO); oval(c, "rgba(26,14,6,.3)", x, yy, 7, 2); }
  cokgen(c, dusey(c, 551, YO, "#a8794a", "#c4925c"), [[x0 + 3, 551], [x1 - 3, 551], [b, YO], [a, YO]]); for (const v of [0.35, 0.7]) cizgi(c, "rgba(60,30,12,.4)", 0.8, [x0 + 3 + (a - x0 - 3) * v, 551 + (YO - 551) * v], [x1 - 3 + (b - x1 + 3) * v, 551 + (YO - 551) * v]); kut(c, dusey(c, YO, YO + 5, "#b98654", "#6a4224"), a, YO, b - a, 5);
}
function tente(c, x0, x1, renk, kar) {   // çubuklu bez tente: iki direk üstünde, ucu dilimli
  const z = ZD - 0.85, a = xz(x0 - 1, z), b = xz(x1 + 1, z), y0 = yz(3), y1 = yz(2.66, z), n = 10, yy = yz(0, z); for (const x of [a + 3, b - 3]) { kut(c, yatay(c, x - 2, x + 2, "#a87a48", "#5a3a20"), x - 2, y1, 4, yy - y1); oval(c, "rgba(26,14,6,.3)", x, yy, 6, 1.8); }
  const T = (u, v) => [x0 - 1 + (x1 - x0 + 2) * u + ((a + (b - a) * u) - (x0 - 1 + (x1 - x0 + 2) * u)) * v, y0 + (y1 - y0) * v + Math.sin(v * Math.PI) * 2.4 + Math.sin(u * Math.PI) * 2 * v];
  for (let i = 0; i < n; i++) { const r = i % 2 ? "#efe3c6" : renk, u = i / n, w = (i + 1) / n; cokgen(c, dusey(c, y0, y1, koyu(r, 0.16), acik(r, 0.14)), [T(u, 0), T(w, 0), T(w, 0.5), T(w, 1), T(u, 1), T(u, 0.5)]); const p = T(u, 1), q = T(w, 1); c.fillStyle = koyu(r, 0.12); c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.lineTo(q[0], q[1] + 4); c.quadraticCurveTo((p[0] + q[0]) / 2, p[1] + 12, p[0], p[1] + 4); c.closePath(); c.fill(); }
  cizgi(c, koyu(renk, 0.4), 1.2, T(0, 1), T(0.25, 1), T(0.5, 1), T(0.75, 1), T(1, 1)); if (kar) { c.fillStyle = "#f4f8fb"; c.beginPath(); c.moveTo(...T(0, 0)); for (let i = 0; i <= 12; i++) c.lineTo(...T(1 - i / 12 * 0.999 + 0, 0)); for (let i = 0; i <= 12; i++) { const q = T(i / 12, 0.62 + rs(i) * 0.22); c.lineTo(...q); } c.closePath(); c.fill(); }
}
function sundurma(c, x0, x1, r, kar) {   // yukarı kalkmış üst kepenk: demir çengellerle asılı
  const z = ZD - 1, a = xz(x0, z), b = xz(x1, z), y1 = yz(2.86, z); cokgen(c, dusey(c, 409, y1, koyu(r, 0.2), acik(r, 0.1)), [[x0, 409], [x1, 409], [b, y1], [a, y1]]); kut(c, dusey(c, y1, y1 + 6, acik(r, 0.2), koyu(r, 0.4)), a, y1, b - a, 6); for (let i = 1; i < 9; i++) cizgi(c, "rgba(30,12,4,.4)", 0.9, [x0 + (x1 - x0) * i / 9, 409], [a + (b - a) * i / 9, y1 + 5]); for (const q of [0.12, 0.88]) { const x = a + (b - a) * q; cizgi(c, "#2c282a", 2, [x, y1 + 1], [x0 + (x1 - x0) * q, 396]); oval(c, "#5a5456", x, y1 + 2, 2.4); } if (kar) M.karSer(c, a, y1, b - a, 4, x0);
}
const MAL = {
  attar(c, x, w) {
    [[_t("Safran"), "#c98a2e", 0], [_t("Sumak"), "#7a1f2a", 2], [_t("Nane"), "#4a7a3a", 1], [_t("Zerdeçal"), "#d2a02a", 0], [_t("Karanfil"), "#5a2f1c", 2]].forEach(([ad, r, tur], i) => kavanoz(c, x + 18 + i * 31.4, 558.5, 32, tur, r, ad));
    acikCuval(c, x + 26, 628, 54, "#c8962a", "#cbb48a", 3); acikCuval(c, x + 78, 634, 56, "#2e2622", "#c4a878", 5); acikCuval(c, x + 132, 629, 54, "#9a5a2c", "#d2bc92", 8); for (let i = 0; i < 9; i++) { const a = -0.5 + i * 0.13, X = x + 118 + i * 3.4; cizgi(c, "#5a2f14", 4, [X, 582], [X + a * 16, 566 - (i % 3) * 3]); cizgi(c, "#a8653a", 2.4, [X, 582], [X + a * 16, 566 - (i % 3) * 3]); }
    etiket(c, x + 26, 610, _t("Kimyon"), 9); etiket(c, x + 78, 616, _t("Biber"), 9); etiket(c, x + 132, 611, _t("Tarçın"), 9);
    { const X = x + 168, y = 622; golge(c, X, y, 12, 3); c.fillStyle = yatay(c, X - 11, X + 11, "#a8782e", [0.35, "#f0cc74"], [1, "#6a4418"]); c.beginPath(); c.moveTo(X - 11, y - 20); c.quadraticCurveTo(X - 9, y - 6, X - 6, y - 5); c.lineTo(X - 9, y); c.lineTo(X + 9, y); c.lineTo(X + 6, y - 5); c.quadraticCurveTo(X + 9, y - 6, X + 11, y - 20); c.closePath(); c.fill(); oval(c, "#4a2c10", X, y - 20, 10.6, 2.6); cizgi(c, "#c99a44", 4, [X + 2, y - 21], [X + 9, y - 37]); }   // pirinç havan
  },
  kuru(c, x, w) {
    for (const [i, r, n] of [[0, "#a86a3a", 16], [1, "#6e4426", 12], [2, "#8a6038", 14]]) { const X = x + 34 + i * 58; sepet(c, X, 559, 22, 17); for (let k = 0; k < n; k++) { const a = X + (rs(k * 3 + i) - 0.5) * 36, b = 541 - rs(k * 7 + i) * 9 * (1 - Math.abs(a - X) / 26); oval(c, koyu(r, 0.3), a, b, 4.6, 3.8); oval(c, acik(r, 0.16), a - 0.8, b - 0.9, 3.2, 2.3); } }
    acikCuval(c, x + 34, 630, 56, "#9ab05a", "#cbb48a", 2); acikCuval(c, x + 92, 635, 58, "#4a2238", "#c4a878", 6); acikCuval(c, x + 150, 630, 56, "#e0902e", "#d2bc92", 9);
    etiket(c, x + 34, 611, _t("Fıstık"), 9); etiket(c, x + 92, 616, _t("Üzüm"), 9); etiket(c, x + 150, 611, _t("Kayısı"), 9);
    for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) incir(c, x + 18 + i * 30, 418, 7, 3.4);
  },
  bezzaz(c, x, w) {
    for (let k = 0; k < 3; k++) katli(c, x + 14, 559 - k * 8.4, 46, 8.8, [3, 6, 0][k]); for (let k = 0; k < 2; k++) katli(c, x + 126, 559 - k * 8.4, 44, 8.8, [2, 7][k]);
    // tezgâhtan aşağı salınan ipek
    const g = yatay(c, x + 66, x + 122, "#7a1626", [0.2, "#c23a4a"], [0.42, "#8f1e30"], [0.66, "#cf4a58"], [1, "#6e1422"]); c.fillStyle = g; c.beginPath(); c.moveTo(x + 68, 552); c.lineTo(x + 120, 552); c.lineTo(x + 122, 561); c.quadraticCurveTo(x + 126, 584, x + 121, 604); c.quadraticCurveTo(x + 108, 598, x + 98, 606); c.quadraticCurveTo(x + 84, 598, x + 69, 603); c.quadraticCurveTo(x + 64, 580, x + 66, 561); c.closePath(); c.fill(); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const X = x + 76 + i * 17 + (j % 2) * 7, Y = 569 + j * 9.4; for (const [p, q] of [[0, -2], [-2, 1.4], [2, 1.4]]) oval(c, "#f0cf7a", X + p, Y + q, 1.7); }
    for (const [i, r] of [[0, 1], [1, 4], [2, 8]]) { const X = x + 20 + i * 17, h = 40 - i * 4; kut(c, yatay(c, X - 7, X + 7, koyu(KUMAS[r][0], 0.2), [0.35, acik(KUMAS[r][0], 0.2)], [1, koyu(KUMAS[r][0], 0.4)]), X - 7, 612 - h, 14, h + 6); rulo(c, X, 612 - h, 7, r); }
    { const X = x + 158; for (const [q, p, r] of [[0, 0, 5], [15, 0, 9], [7, -12, 0]]) rulo(c, X + q - 8, 612 + p, 7.6, r); }
  },
  cini(c, x, w) {
    for (const [i, h] of [[0, 34], [1, 28], [2, 36]]) surahi(c, x + 22 + i * 24, 559, h, i); for (const [q, t] of [[104, 1], [132, 0], [160, 2]]) { tabak(c, x + q, 545, 13.4, t); }
    // yeni çıkan tabaklar güneşte: hasırın üstünde, sete yaslı
    cokgen(c, "#b8985a", [[x + 4, 612], [x + 180, 612], [x + 186, 634], [x - 2, 634]]); for (let i = 0; i < 20; i++) cizgi(c, "rgba(90,60,24,.3)", 1, [x + 6 + i * 9, 612], [x + 1 + i * 9.6, 634]); for (let i = 0; i < 6; i++) { golge(c, x + 20 + i * 30, 624, 14, 3); tabak(c, x + 18 + i * 30, 609, 14.4, i + 1); } for (let i = 0; i < 4; i++) tabak(c, x + 32 + i * 38, 629, 12, i + 2, 0.3);
  },
  yayci(c, x, w) {
    kut(c, "#e8dcc0", x + 14, 553, 74, 6); for (let k = 0; k < 9; k++) ok(c, x + 88, 553 + (k % 3) * 2.2 - 1, 0, 62, 1.5); cizgi(c, "#a8323c", 3, [x + 44, 549], [x + 44, 560]);
    { const X = x + 118; kut(c, yatay(c, X - 12, X + 12, "#8a5a34", "#4a2c18"), X - 12, 545, 24, 14); oval(c, "#e6c890", X, 545, 12, 3); cizgi(c, "#6a4422", 4, [X - 2, 544], [X + 14, 536]); }
    for (const [q, r] of [[142, "#8a2430"], [164, "#2f5a4a"]]) { cokgen(c, yatay(c, x + q - 9, x + q + 9, acik(r, 0.16), koyu(r, 0.4)), [[x + q - 9, 528], [x + q + 9, 528], [x + q + 6, 560], [x + q - 6, 560]]); cizgi(c, "#d8a83e", 1.6, [x + q - 8, 531], [x + q + 8, 531]); for (let k = 0; k < 6; k++) { cizgi(c, "#d8bc84", 1.2, [x + q + (k - 2.5) * 2.6, 529], [x + q + (k - 2.5) * 3.2, 512]); oval(c, k % 2 ? "#f2ece0" : "#a8323c", x + q + (k - 2.5) * 3.2, 511, 1.5, 4.4); } }
    for (const [q, h] of [[30, 27], [66, 29], [158, 27]]) yayCiz(c, x + q, 452, h, null);
    sepet(c, x + 36, 628, 24, 30, "#a8824a"); for (let i = 0; i < 12; i++) { const X = x + 18 + i * 3.4; cizgi(c, "#c8a870", 2, [X, 600], [X + (i - 5) * 1.6, 566 - (i % 3) * 4]); }
  },
  firin(c, x, w) {
    for (let i = 0; i < 5; i++) somun(c, x + 24 + i * 25, 556, 13, i); for (let i = 0; i < 4; i++) somun(c, x + 36 + i * 25, 545, 12.6, i + 2); for (let i = 0; i < 3; i++) somun(c, x + 49 + i * 25, 535, 12, i + 1);
    for (const q of [150, 172]) { cizgi(c, "#6a4422", 3, [x + q, 560], [x + q, 508]); for (let i = 0; i < 7; i++) simit(c, x + q, 554 - i * 6.6, 9.4, 0.4); }
    { const X = x + 34, y = 632; golge(c, X, y, 34, 6); M.cuval(c, X - 8, y, 44, "#e2d6bc", 3); M.cuval(c, X + 24, y + 3, 38, "#dccfb2", 5); oval(c, "rgba(250,246,236,.7)", X + 8, y + 6, 26, 4); }
  },
};
function onDur(c, s) {
  const kar = s === "kis", T = { attar: "#a8322c", bezzaz: "#2f6b55", cini: "#1f5f8a" };
  for (const h of CARSI_SHOPS) { const x0 = h.x, x1 = x0 + h.w; if (h.id === "attar") for (const [q, r, t] of [[40, "#7a8a4a", 1], [92, "#8a6a4a", 4], [146, "#6a7a3a", 7]]) demetOt(c, x0 + q, 428, 26, r, t); tezgah(c, x0, x1); MAL[h.id](c, x0, h.w); T[h.id] ? tente(c, x0, x1, T[h.id], kar) : sundurma(c, x0, x1, "#7a5434", kar); }
}

const CAM = {};
addFlat("sehir_carsi", c => {
  const { ctx, t, m } = c, s = mevsimAdi(), acikMi = m >= 480 && m < 1080, islak = SEAS.wx === "yagmur", dk = acikMi ? SEHIR.dukkan : "", D = dk && CARSI_SHOPS.find(h => h.id === dk), ad = `${s}|${acikMi}|${islak}`;
  c.T = SEHIR.at ? Math.max(0, t - SEHIR.at) : t;
  // dükkânın içindeyken yalnız o dükkân, yakından ve keskin çizilir
  const parca = (ek, x, y, w, h, ciz) => { ctx.save(); ctx.translate(x, y); M.sabit(ctx, ek, w, h, z => { z.translate(-x, -y); ciz(z); }); ctx.restore(); }, YK = D && [Math.max(-10, Math.min(W - 490, D.x + D.w / 2 - 250)), 340, 500, 330];
  if (D && yakinMi(ctx)) { parca(`carsi|${ad}|${dk}`, ...YK, z => arkaDur(z, s, true, islak, [])); esnaf(c, dk); parca(`carsion|${s}|${dk}`, ...YK, z => onDur(z, s)); koku(c, dk); return; }
  sky(ctx, m, 0, -30, W, 300, t); kutahya(ctx, { x0: -60, x1: 1260, y: 236, tepe: 74, ev: 48, sira: 3, cami: 716, isik: c.day < 0.4, toh: 6 });
  for (const E of EV) { const z = ZD - E.jet; camOrt(ctx, xz(E.a, z) - 24, yz(E.h, z) - 62, xz(E.b, z) - xz(E.a, z) + 48, 400); }
  M.sabit(ctx, `carsi|${ad}`, W, H, z => { const L = []; arkaDur(z, s, acikMi, islak, L); CAM[s] = L; });
  if (CAMLAR.q && CAM[s]) { const T = ctx.getTransform(); for (const [x, y, w, h, k] of CAM[s]) if ((k * 7) % 5 < 2) CAMLAR.q.push([T.a * (x + w * 0.12) + T.e, T.d * (y + h * 0.1) + T.f, T.a * w * 0.76, T.d * h * 0.8, k]); }
  if (acikMi) { esnaf(c, dk); parca(`carsion|${s}`, 0, 392, W, 256, z => onDur(z, s)); koku(c, dk); if (!D) sokak(c); } else gececi(c);
}, 0.7);
const yakinMi = ctx => { const T = ctx.getTransform(); return T.a * 500 > (ctx.canvas ? ctx.canvas.width : 0); };   // görünen en, çizilen parçadan dar
// Dükkâna girince resim ona yaklaşır, çıkınca geri çekilir. Yatay telefonda yazı balonu resmin ortasını kapatır; orada bakış biraz yukarıda kalır ki dükkâncının yüzü balonun altında dursun.
const KAM = { k: 0, id: "", at: 0 };
export function kamera(w, h) {
  const an = performance.now() / 1000, g = SEHIR.dukkan ? 1 : 0, dt = Math.min(0.1, an - KAM.at); KAM.at = an; if (g) KAM.id = SEHIR.dukkan; KAM.k = Math.max(0, Math.min(1, KAM.k + (g ? dt : -dt) / 0.9)); if (!KAM.k) return {};
  const D = CARSI_SHOPS.find(x => x.id === KAM.id), k = KAM.k * KAM.k * (3 - 2 * KAM.k), yat = h < w * 0.55, zoom = 1 + (yat ? 1.62 : 1.7) * k, s0 = Math.max(w / W, h / H), s = s0 * zoom, c0 = (h / 2 - (h - H * s0) * 0.7) / s0, cx = 600 + (D.x + D.w / 2 - 600) * k, cy = c0 + ((yat ? 462 : 503) - c0) * k, yer = (en, bo, c0) => Math.max(0, Math.min(1, (en / 2 - c0 * s) / (en - bo * s || -1)));
  return { zoom, fx: yer(w, W, cx), fy: yer(h, H, cy) };
}
