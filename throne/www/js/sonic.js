// sonic.js (2.71): sonların içeride geçen tabloları (972 × 640): kitaplı sultan, yarım kalan sofra, kapalı köşk, taht odası.
// Oda mimari.js'in odaIci çerçevesidir: göz 3.2 m yüksekte, ufuk UF; (y) derinliğinde 1 metre m(y) birimdir.
import { rs, kat, koyu, acik, kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, sabit, odaIci, siva, tahta, mermer, cini, ciniBordur, yaziKusak, kemerYol, kemerTas, pencere, revzen, sedir, yastik, yerHali, rahle, ocakYeri, selvi, agac, buhar, mum, huzme, istanbul, kandil, tasDuvar } from "./mimari.js";
import { W, H, TAU, govde, carp, parla } from "./sondis.js";
import { KIR, tepeCizgi, sirt } from "./acikart.js";
import { selatin } from "./cami.js";
import { tahtOdasi, penIci, kapiAksam, PEN, UST, SAMDAN, TAHTYER } from "./tahtart.js";
import { person } from "./life.js";
import { seated, minder } from "./oturan.js";
import { drawSarik } from "./sarik.js";
import { kedi, serce } from "./hayvanart.js";
import { canak, ekmek, testi } from "./ambarart.js";
import { drawHand } from "./el.js";
import { k01, yumusak } from "./canli.js";

const UF = 58.3, m = y => (y - UF) / 3.2, otur = (y, b = 1.8) => 0.82 * b * m(y), ayak = (y, b = 1.8) => b * m(y);
const CILT = ["#6b2f22", "#7a4a26", "#3e4a36", "#2f3e5a", "#8a2e34", "#4a2c3a", "#5a4a2c"];
// yatık duran ciltli kitaplar (o devirde raflarda böyle durur): y taban, b bir kitabın kalınlığı
function yigin(c, x, y, w, n, b, toh) {
  let Y = y; for (let i = 0; i < n; i++) { const h = b * (0.8 + rs(i * 3 + toh) * 0.7), e = w * (0.76 + rs(i * 5 + toh) * 0.24), X = x + (w - e) * rs(i * 7 + toh), r = CILT[Math.floor(rs(i * 11 + toh) * CILT.length)]; kut(c, r, X, Y - h, e, h); kut(c, dusey(c, Y - h, Y, "#f6ecd2", "#c9b892"), X + e * 0.02, Y - h * 0.82, e * 0.98, h * 0.64); for (let k = 1; k < 4; k++) cizgi(c, "rgba(120,90,54,.35)", h * 0.05, [X + e * 0.03, Y - h * (0.82 - k * 0.16)], [X + e, Y - h * (0.82 - k * 0.16)]); if (rs(i * 13 + toh) > 0.4) cizgi(c, "rgba(60,30,20,.8)", h * 0.12, [X + e * 0.3, Y - h * 0.5], [X + e * 0.4, Y - h * 0.62], [X + e * 0.5, Y - h * 0.46], [X + e * 0.62, Y - h * 0.58]); kut(c, "rgba(255,240,210,.25)", X, Y - h, e, h * 0.1); Y -= h; } return Y;
}
function kitapRafi(c, x, y, w, h, toh, n = 4) {   // duvar nişi: kemerli ağız, ahşap raflar
  kut(c, "#efe4cc", x - 7, y - 9, w + 14, h + 14); c.strokeStyle = "#c9a24a"; c.lineWidth = 1.8; c.strokeRect(x - 4, y - 6, w + 8, h + 8); c.fillStyle = "#33201a"; kemerYol(c, x, x + w, y, y + w * 0.3, y + h); c.fill();
  kirp(c, () => kemerYol(c, x, x + w, y, y + w * 0.3, y + h), () => { const rh = h / n; for (let j = 0; j < n; j++) { const Y = y + (j + 1) * rh; for (let i = 0; i < 2; i++) yigin(c, x + 4 + i * (w - 6) / 2, Y - 3, (w - 8) / 2 - 3, (j ? 3 : 2) + Math.floor(rs(i * 3 + j * 7 + toh) * 1.8), rh * 0.16, i * 9 + j * 31 + toh); kut(c, dusey(c, Y - 3, Y + 1, "#b07c48", "#5a371c"), x, Y - 3, w, 4); } kut(c, yatay(c, x, x + w * 0.2, "rgba(10,4,4,.6)", "rgba(10,4,4,0)"), x, y, w * 0.2, h); kut(c, dusey(c, y, y + h * 0.18, "rgba(10,4,4,.5)", "rgba(10,4,4,0)"), x, y, w, h * 0.18); });
}
// pirinç şamdan: y taban, h boy; mumun ucunu döndürür
function samdan(c, x, y, h, uz = 0.3) {
  const r = h * 0.17; oval(c, "rgba(16,6,4,.36)", x + r * 0.5, y, r * 1.5, r * 0.34); const p = (a, b, k) => yatay(c, x - a, x + a, koyu(k, 0.3), [0.32, acik(k, 0.55)], [0.6, k], [1, koyu(k, 0.5)]), g = "#c99a3e"; c.fillStyle = p(r, 0, g); c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x - r * 0.9, y - h * 0.12, x - r * 0.3, y - h * 0.16); c.lineTo(x + r * 0.3, y - h * 0.16); c.quadraticCurveTo(x + r * 0.9, y - h * 0.12, x + r, y); c.quadraticCurveTo(x, y + r * 0.3, x - r, y); c.fill();
  kut(c, p(r * 0.2, 0, g), x - r * 0.2, y - h * (1 - uz), r * 0.4, h * (0.86 - uz)); for (const k of [0.26, 0.42, 0.6]) oval(c, p(r * 0.42, 0, g), x, y - h * k * (1 - uz) / 0.7, r * 0.42, r * 0.3); oval(c, koyu(g, 0.3), x, y - h * (1 - uz), r * 0.66, r * 0.2); oval(c, acik(g, 0.4), x, y - h * (1 - uz) - r * 0.06, r * 0.62, r * 0.17); kut(c, yatay(c, x - r * 0.27, x + r * 0.27, "#fff6dc", [0.5, "#f0e2bc"], [1, "#b8a47a"]), x - r * 0.27, y - h, r * 0.54, h * uz); cizgi(c, "#2a1a14", r * 0.07, [x, y - h], [x + r * 0.04, y - h - r * 0.2]); return [x, y - h - r * 0.14];
}
// okuyanın elindeki yazma: bize bakan yüz deri kaptır (şemseli), sayfaların üst kenarı görünür; (x, y) orta, w yarı en
function eldeKitap(c, x, y, w, ten, r = "#6b2430") {
  const h = w * 1.16; for (const k of [-1, 1]) { cokgen(c, "#f2e6c8", [[x, y - h * 0.44], [x + k * w * 0.96, y - h * 0.6], [x + k * w * 0.98, y - h * 0.5], [x, y - h * 0.34]]); for (let i = 1; i < 4; i++) cizgi(c, "rgba(130,100,60,.5)", 0.7, [x, y - h * (0.44 - i * 0.026)], [x + k * w * 0.96, y - h * (0.6 - i * 0.026)]);
    const g = c.createLinearGradient(x, 0, x + k * w, 0); g.addColorStop(0, koyu(r, 0.4)); g.addColorStop(0.2, r); g.addColorStop(1, acik(r, 0.16)); cokgen(c, g, [[x, y - h * 0.37], [x + k * w, y - h * 0.52], [x + k * w * 1.02, y + h * 0.4], [x, y + h * 0.54]], koyu(r, 0.55), 1); c.strokeStyle = "#d8ac54"; c.lineWidth = Math.max(0.8, w * 0.034); c.beginPath(); c.moveTo(x + k * w * 0.1, y - h * 0.3); c.lineTo(x + k * w * 0.9, y - h * 0.42); c.lineTo(x + k * w * 0.92, y + h * 0.33); c.lineTo(x + k * w * 0.1, y + h * 0.45); c.closePath(); c.stroke(); c.save(); c.translate(x + k * w * 0.5, y + h * 0.015); c.transform(1, -k * 0.13, 0, 1, 0, 0); oval(c, "#d8ac54", 0, 0, w * 0.17, h * 0.2); oval(c, r, 0, 0, w * 0.1, h * 0.13); oval(c, "#d8ac54", 0, 0, w * 0.04, h * 0.05); c.restore(); }
  cizgi(c, koyu(r, 0.6), Math.max(1, w * 0.05), [x, y - h * 0.37], [x, y + h * 0.54]); for (const k of [-1, 1]) drawHand(c, x + k * w * 1.2, y + h * 0.44, Math.atan2(-0.5, -k), w * 0.8, "fist", { skin: ten, side: k });
}
const geceGok = (c, x, y, w, h, toh = 1) => { kut(c, dusey(c, y, y + h, "#101a40", [0.6, "#2c3c74"], [1, "#5a5a86"]), x, y, w, h); for (let i = 0; i < 26; i++) oval(c, `rgba(255,248,224,${0.35 + rs(i * 3 + toh) * 0.6})`, x + rs(i * 7 + toh) * w, y + rs(i * 11 + toh) * h * 0.7, 0.5 + rs(i) * 0.7); };

export const IC = {
  // Kitaplı sultan: akşam, kütüphane; padişah okur, hocası karşısında
  alim(c, t, L) {
    sabit(c, "son|alim", W, H, g => {
      odaIci(g, W, H, { ren: "#e4d8be", en: 100, yan: (q, E, B) => { siva(q, 0, 0, E, B, "#e2d5ba", 1.4, 4); cini(q, 0, B - 74, E, 74, 24, 2, 5); ciniBordur(q, 0, B - 84, E, 10); kitapRafi(q, 14, 34, 72, 128, 7); }, yer: (q, E, B) => tahta(q, 0, 0, E, B, "#7e4e30", 8, { dik: 1 }), arka: q => {
        siva(q, 97, 29, 778, 253, "#e8dcc4", 1.4, 3); kut(q, dusey(q, 29, 54, "rgba(40,20,12,.5)", "rgba(40,20,12,0)"), 97, 29, 778, 25); yaziKusak(q, 97, 34, 778, 20, "#1f4a6a", "#f0d68a"); cini(q, 97, 208, 778, 74, 24, 2, 3); ciniBordur(q, 97, 198, 778, 10);
        kitapRafi(q, 122, 74, 104, 118, 3); kitapRafi(q, 252, 74, 104, 118, 21); kitapRafi(q, 616, 74, 104, 118, 35); kitapRafi(q, 746, 74, 104, 118, 52);
        pencere(q, 436, 84, 100, 122, { kepenk: false, dis: (z, x, y, w, h) => { geceGok(z, x, y, w, h, 4); oval(z, "#f6eed4", x + w * 0.72, y + h * 0.2, 7); z.save(); z.translate(x, 0); istanbul(z, w, y + h, 46, "#1c2450", { toh: 3, cami: [[0.4, 1.1]] }); z.restore(); } });
        sedir(q, 382, 590, 256, { d: 12, h: 26, yh: 28, renk: "#7a2430" });
      } });
      yerHali(g, 250, 722, 318, 616, "#7a2432", UF, 470, 300, { vx: 486 }); carp(g, dusey(g, 0, H, "#a48a86", [0.5, "#c8a688"], [1, "#a0786a"]));
      for (const [x, y, w, n, i] of [[224, 520, 54, 5, 3], [266, 546, 50, 3, 11], [744, 604, 60, 6, 19]]) { oval(g, "rgba(16,6,4,.4)", x + w * 0.52, y, w * 0.66, 7); yigin(g, x, y, w, n, 9.4, i); }
      samdan(g, 336, 512, 150); samdan(g, 644, 470, 132);
    });
    const A = [336, 512 - 150 - 3.6], B = [644, 470 - 132 - 3.2]; for (const [x, y] of [A, B]) { parla(c, x, y, 250, "255,170,84", 0.26 + 0.02 * Math.sin(t * 7 + x)); mum(c, x, y, 9, t); }
    seated(c, 752, 512, otur(512, 1.72), { t: t + 2, dir: -1, kal: 1, seed: 7, robe: "#e6dcc6", trim: "#b9a070", inner: "#d2c6ac", hat: "kavuk", beard: "#e6e0d4", beardLen: 1, oturus: "bagdas", cushion: "#1f5068", pose: "talk", say: Math.sin(t * 0.5) > 0.1 }); { const S = otur(572), G = govde(L), n = Math.sin(t * 0.9) * 0.6; seated(c, 470, 572, S, { ...G, t, dir: 1, oturus: "bagdas", cushion: "#a8323a", expr: "dusunceli", tut: [[-0.13, -0.27], [0.15, -0.27], "fist", "fist"] }); eldeKitap(c, 470 + S * 0.01, 572 - S * 0.325 + n, S * 0.115, G.skin || "#e2b48c"); }
    rahle(c, 598, 578, 96); kedi(c, 330, 602, 1.5, t, { poz: "yat", renk: "tekir", dir: 1 });
  },
  // Yarım kalan saltanat: sofra kurulu, minder boş, kupa devrilmiş; kapıdan biri sessizce çıkıyor
  zehir(c, t) {
    sabit(c, "son|zehir", W, H, g => {
      odaIci(g, W, H, { ren: "#8a4a48", en: 100, yan: (q, E, B) => { siva(q, 0, 0, E, B, "#a4645a", 1.4, 4); cini(q, 0, B - 78, E, 78, 26, 1, 5); ciniBordur(q, 0, B - 88, E, 10); }, yer: (q, E, B) => tahta(q, 0, 0, E, B, "#6e4026", 8, { dik: 1 }), arka: q => {
        siva(q, 97, 29, 778, 253, "#b4705f", 1.4, 3); kut(q, dusey(q, 29, 60, "rgba(40,10,12,.5)", "rgba(40,10,12,0)"), 97, 29, 778, 31); cini(q, 97, 204, 778, 78, 26, 1, 3); ciniBordur(q, 97, 194, 778, 10); ocakYeri(q, 236, 280, 116, 206, { renk: "#c99a3e" });
        pencere(q, 436, 74, 100, 114, { dis: (z, x, y, w, h) => { geceGok(z, x, y, w, h, 9); selvi(z, x + 22, y + h + 6, 84, "", 2); selvi(z, x + 80, y + h + 8, 70, "", 5); } }); sedir(q, 366, 612, 256, { d: 12, h: 26, yh: 28, renk: "#5a2440", bas: 2 });
        // aralık kapı: dehlizden gelen ışık
        mermer(q, 690, 82, 126, 200, "#e4d8c4", 1.8, 5); q.fillStyle = dusey(q, 96, 282, "#d89a58", [0.6, "#a8602e"], [1, "#5a2c1a"]); kemerYol(q, 706, 800, 94, 134, 282); q.fill(); kirp(q, () => kemerYol(q, 706, 800, 94, 134, 282), () => { kut(q, yatay(q, 706, 800, "rgba(30,8,8,.5)", [0.3, "rgba(30,8,8,0)"], [0.8, "rgba(30,8,8,0)"], [1, "rgba(30,8,8,.5)"]), 700, 90, 110, 200); cokgen(q, "#c8905a", [[706, 282], [800, 282], [778, 262], [728, 262]]); }); cokgen(q, yatay(q, 668, 706, "#7a4426", "#4a2616"), [[706, 100], [668, 88], [668, 304], [706, 282]]); for (let i = 0; i < 5; i++) oval(q, "#c99a3e", 686, 118 + i * 38, 2.6);
      } });
      yerHali(g, 236, 736, 312, 632, "#6a1f34", UF, 500, 320, { vx: 486 }); carp(g, dusey(g, 0, H, "#6a5a86", [0.42, "#8a6a7c"], [1, "#6a4a56"])); g.save(); g.globalCompositeOperation = "lighter"; cokgen(g, dusey(g, 282, 470, "rgba(255,170,90,.36)", "rgba(255,170,90,0)"), [[706, 282], [800, 282], [880, 470], [716, 470]]); g.restore();
      // sofra örtüsü, altlık, bakır tepsi
      const X = 470, Y = 508; g.save(); g.translate(X, 520); g.scale(0.78, 0.78); g.translate(-X, -Y); minder(g, 470, 418, 236, "#8a2a3a", 0.36); oval(g, "rgba(20,4,10,.3)", 474, 401, 48, 7); oval(g, "rgba(14,4,8,.4)", X + 6, Y + 12, 246, 88); oval(g, "#3a1420", X, Y + 6, 240, 84); oval(g, "#8a2a3a", X, Y, 240, 84); oval(g, "#d8ac54", X, Y, 226, 78); oval(g, "#7a2232", X, Y, 220, 75); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; oval(g, "#d8ac54", X + Math.cos(a) * 200, Y + Math.sin(a) * 67, 5, 2.4); }
      oval(g, "rgba(10,2,6,.5)", X + 4, Y + 2, 158, 54); kut(g, yatay(g, X - 90, X + 90, "#8a5a34", [0.4, "#b8804a"], [1, "#4a2a18"]), X - 90, Y - 34, 180, 34); oval(g, "#4a2a18", X, Y, 90, 20); oval(g, "#6a3a1c", X, Y - 34, 150, 51); oval(g, yatay(g, X - 150, X + 150, "#e0a064", [0.3, "#f4cc96"], [0.62, "#c4804a"], [1, "#8a4e28"]), X, Y - 40, 150, 51); oval(g, "#b06c3a", X, Y - 38, 134, 43); oval(g, yatay(g, X - 134, X + 134, "#c98850", [0.4, "#e8b47c"], [1, "#a86638"]), X, Y - 37, 131, 41.5); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; oval(g, "rgba(90,44,20,.45)", X + Math.cos(a) * 116, Y - 37 + Math.sin(a) * 35, 5, 2.2); }
      // yemekler: sahan, kâse, ekmek, kaşık
      for (const [x, y, q] of [[X - 70, Y - 40, 31], [X + 6, Y - 54, 37], [X + 82, Y - 48, 24]]) { oval(g, "rgba(60,20,8,.4)", x + 3, y + 1, q * 0.62, q * 0.2); canak(g, x, y - q * 0.66, q); } ekmek(g, X - 88, Y - 14, 30); ekmek(g, X - 24, Y - 4, 33); cizgi(g, "#7a4a28", 3, [X + 22, Y - 2], [X + 52, Y - 10]); oval(g, "#8a5a34", X + 18, Y - 1, 7, 3.6); g.restore();
      minder(g, 226, 566, 186, "#2f4a6a", 0.34);
      samdan(g, 712, 560, 176, 0.24);
    });
    // köz, kapıdan çıkan gölge
    isik(c, 236, 262, 80, "255,110,40", 0.4 + 0.05 * Math.sin(t * 5)); for (let i = 0; i < 9; i++) oval(c, `rgba(255,${120 + (i % 3) * 40},50,${0.5 + 0.3 * Math.sin(t * 3 + i)})`, 206 + i * 7.4, 274 - (i % 2) * 4, 5, 3); { const u = k01((t - 1) / 26), x = 748 + u * 16, y = 284 - u * 10; c.save(); kirp(c, () => kemerYol(c, 706, 800, 94, 134, 290), () => { person(c, x, y, 128 - u * 10, { act: "stand", t, kal: 1, seed: 4, arka: 1, robe: "#2a1a26", trim: "#4a3440", sash: "#3a2430", hat: "takke", hatColor: "#2a1c26", beard: null, dir: 1 }); }); c.restore(); }
    // devrilen kupa: şerbet tepsiden sofraya akar
    c.save(); c.translate(470, 520); c.scale(0.78, 0.78); c.translate(-470, -508); const y = yumusak(k01(t / 5)), X = 556, Y = 490; c.fillStyle = "#4a0a1c"; c.beginPath(); for (let i = 0; i <= 34; i++) { const a = i / 34 * TAU, r = (0.55 + 0.45 * y) * (1 + 0.16 * Math.sin(a * 3 + 1) + 0.08 * Math.sin(a * 5)); c[i ? "lineTo" : "moveTo"](X + 26 + Math.cos(a) * 56 * r, Y + 22 + Math.sin(a) * 17 * r); } c.fill(); oval(c, "rgba(255,170,160,.35)", X + 12, Y + 16, 22 * y, 4 * y);
    c.save(); c.translate(X - 6, Y - 2); c.rotate(1.36); oval(c, "rgba(20,4,8,.35)", 12, 6, 16, 26); c.fillStyle = yatay(c, -15, 15, "#8a6222", [0.32, "#ffe9b0"], [0.6, "#d6a441"], [1, "#7a5418"]); c.beginPath(); c.moveTo(-15, -44); c.quadraticCurveTo(-17, -16, -6, -10); c.lineTo(-5, -2); c.lineTo(-11, 2); c.lineTo(11, 2); c.lineTo(5, -2); c.lineTo(6, -10); c.quadraticCurveTo(17, -16, 15, -44); c.closePath(); c.fill(); oval(c, "#4a0a1c", 0, -44, 15, 5.4); c.strokeStyle = "#f2d088"; c.lineWidth = 1.8; c.beginPath(); c.ellipse(0, -44, 15, 5.4, 0, 0, TAU); c.stroke(); for (const k of [-34, -24]) cizgi(c, "rgba(90,50,14,.6)", 1.2, [-15, k], [15, k]); c.restore(); c.restore();
    // sonuna gelen mum
    const s = k01((t - 7) / 5), F = [712, 560 - 176 - 4]; parla(c, F[0], F[1], 330, "255,160,76", (0.4 + 0.04 * Math.sin(t * 8)) * (1 - s * 0.8)); if (s < 1) mum(c, F[0], F[1], 11 * (1 - s * 0.6), t); else { oval(c, "#ff8a3a", F[0], F[1] - 2, 1.8, 2.4); buhar(c, F[0], F[1] - 4, 90, t, "ak", 0.5, 5); }
    if (s) kut(c, `rgba(8,2,14,${0.3 * s})`, 0, 0, W, H);
  },
  // Kapalı köşk: parmaklıklı pencereden geçen mevsimler, duvarda sayılan günler
  kafes(c, t, L) {
    const X = 402, Y = 66, E = 330, B = 196, per = 6, q = Math.floor(t / per) % 4, f = yumusak(k01((t % per - per + 1.6) / 1.6)), AD = ["bahar", "yaz", "guz", "kis"];
    const mv = (n, a) => { c.save(); c.globalAlpha = a; c.translate(X, Y); sabit(c, "son|kafes" + n, E, B, g => mevsimBahce(g, AD[n], E, B)); c.restore(); }; mv(q, 1); if (f > 0) mv((q + 1) % 4, f);
    kirp(c, () => { c.beginPath(); c.rect(X, Y, E, B); }, () => { for (let k = 0; k < 34; k++) { const v = (rs(k) + t * (q === 3 ? 0.1 : 0.06)) % 1, x = X + ((rs(k + 9) + Math.sin(t * 0.6 + k) * 0.02 + v * 0.12) % 1) * E, y = Y + v * B; if (q === 1) continue; c.globalAlpha = 0.9 * (1 - f * 0.7); oval(c, ["#fbe6ea", "", "#d8762a", "#ffffff"][q], x, y, q === 3 ? 1.8 : 3, q === 3 ? 1.8 : 1.7, t + k); } c.globalAlpha = 1; });
    sabit(c, "son|kafesoda", W, H, g => {
      const x0 = 78, x1 = 894, y0 = 14, y1 = 326; odaIci(g, W, H, { x0, x1, y0, y1, uf: UF, en: 96, ren: "#cbbd9f", tavan: (z, e, b) => { tahta(z, 0, 0, e, b, "#4a3020", 9, { dik: 1, uzun: 1 }); kut(z, "rgba(16,4,2,.4)", 0, 0, e, b); }, yan: (z, e, b) => { siva(z, 0, 0, e, b, "#bfae8e", 1.6, 6); kut(z, "rgba(60,30,20,.2)", 0, b - 70, e, 70); }, yer: (z, e, b) => tahta(z, 0, 0, e, b, "#6a4a34", 8, { dik: 1 }), arka: z => {
        siva(z, x0, y0, x1 - x0, y1 - y0, "#d2c4a6", 1.7, 8); kut(z, dusey(z, y0, y0 + 40, "rgba(40,24,16,.42)", "rgba(40,24,16,0)"), x0, y0, x1 - x0, 40); kut(z, "rgba(110,64,42,.5)", x0, y1 - 72, x1 - x0, 72); kut(z, "#8a5a34", x0, y1 - 76, x1 - x0, 5);
        for (const [x, y, r] of [[250, 60, 40], [820, 240, 50], [150, 270, 44]]) { const n = z.createRadialGradient(x, y, 4, x, y, r); n.addColorStop(0, "rgba(120,100,70,.26)"); n.addColorStop(1, "rgba(120,100,70,0)"); z.fillStyle = n; z.fillRect(x - r, y - r, r * 2, r * 2); }
        // duvara kazınan günler: dört çizgi, üstünden beşincisi
        for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { if (j === 5 && i > 2) break; const x = 124 + i * 50 + rs(j * 3 + i) * 4, y = 74 + j * 27 + rs(i * 5 + j) * 3; for (let k = 0; k < 4; k++) { cizgi(z, "rgba(74,48,34,.8)", 1.7, [x + k * 7, y], [x + k * 7 + (rs(k + i * 3) - 0.5) * 2.4, y + 17]); cizgi(z, "rgba(255,246,224,.4)", 0.8, [x + k * 7 + 1.4, y], [x + k * 7 + 1.4, y + 17]); } cizgi(z, "rgba(74,48,34,.8)", 1.7, [x - 4, y + 13], [x + 26, y + 3]); }
        // demirli kapı
        mermer(z, 770, 108, 96, 218, "#cfc2a8", 1.8, 4); tahta(z, 782, 120, 72, 206, "#5a3820", 12, { dik: 1, toh: 3 }); for (const v of [142, 214, 286]) { kut(z, "#4a4a52", 782, v, 72, 9); for (let i = 0; i < 6; i++) oval(z, "#8a8a92", 788 + i * 12, v + 4.5, 2.1); } kut(z, "#1c100c", 804, 164, 28, 20); for (let i = 1; i < 4; i++) cizgi(z, "#6a6a72", 2, [804 + i * 7, 164], [804 + i * 7, 184]); kut(z, "#5a5a62", 842, 226, 12, 20); oval(z, "#120a08", 848, 236, 2, 3);
      } });
      sedir(g, 330, 760, 306, { d: 14, h: 28, yh: 0, renk: "#5a4a5a" }); yastik(g, 336, 254, 62, 42, "#4f5a6a", 1); yerHali(g, 300, 660, 380, 604, "#5a3440", UF, 360, 230, { vx: 486 }); kut(g, dusey(g, 326, 360, "rgba(16,6,4,.36)", "rgba(16,6,4,0)"), 0, 326, W, 34);
      // bakır sini, ekmek, testi; yerde kitap
      const sx = 700, sy = 566; oval(g, "rgba(12,4,4,.4)", sx + 4, sy + 5, 66, 20); oval(g, "#7a4424", sx, sy, 62, 19); oval(g, yatay(g, sx - 62, sx + 62, "#e0a064", [0.34, "#f0c48c"], [1, "#9a5a30"]), sx, sy - 3, 61, 17.4); ekmek(g, sx - 22, sy - 1, 27); oval(g, "rgba(60,20,8,.4)", sx + 28, sy - 1, 15, 5); canak(g, sx + 26, sy - 18, 25); oval(g, "rgba(16,6,4,.4)", 288, 548, 36, 7); yigin(g, 262, 548, 52, 3, 9.6, 5);
      testi(g, 812, 540, 74);
      carp(g, yatay(g, 0, W, "#a8989a", [0.5, "#ece2d2"], [1, "#a8989a"]));
      // pencerenin yeri açık bırakılır; mermer söve, derin duvar, demir parmaklık
      g.clearRect(X, Y, E, B); for (const [P, r] of [[[[X - 16, Y - 16], [X + E + 16, Y - 16], [X + E, Y], [X, Y]], "#b9ab8e"], [[[X - 16, Y - 16], [X, Y], [X, Y + B], [X - 16, Y + B + 14]], "#a89a7e"], [[[X + E + 16, Y - 16], [X + E, Y], [X + E, Y + B], [X + E + 16, Y + B + 14]], "#efe6d0"], [[[X - 16, Y + B + 14], [X, Y + B], [X + E, Y + B], [X + E + 16, Y + B + 14]], "#f6eedb"]]) cokgen(g, r, P); g.strokeStyle = "#8a7a5e"; g.lineWidth = 2; g.strokeRect(X - 16, Y - 16, E + 32, B + 30);
      g.strokeStyle = "#26242a"; g.lineWidth = 6; g.beginPath(); for (let i = 1; i < 7; i++) { g.moveTo(X + E * i / 7, Y); g.lineTo(X + E * i / 7, Y + B); } for (let j = 1; j < 4; j++) { g.moveTo(X, Y + B * j / 4); g.lineTo(X + E, Y + B * j / 4); } g.stroke(); g.strokeStyle = "rgba(200,206,220,.35)"; g.lineWidth = 1.4; g.beginPath(); for (let i = 1; i < 7; i++) { g.moveTo(X + E * i / 7 - 1.8, Y); g.lineTo(X + E * i / 7 - 1.8, Y + B); } g.stroke(); for (let i = 1; i < 7; i++) for (let j = 1; j < 4; j++) { oval(g, "#26242a", X + E * i / 7, Y + B * j / 4, 7, 7); oval(g, "rgba(200,206,220,.3)", X + E * i / 7 - 2, Y + B * j / 4 - 2, 2.6); }
    });
    const isk = ["255,244,214", "255,236,180", "255,206,150", "214,226,246"][q], ig = [0.17, 0.24, 0.18, 0.1][q]; for (let i = 0; i < 5; i++) huzme(c, [X + i * 7, X + E - i * 7, Y + 30], [336 + i * 16, 716 - i * 16, 560], ig * 0.2, isk);
    // döşemeye düşen gün ışığı: parmaklığın gölgesiyle bölünür
    c.save(); c.globalCompositeOperation = "screen"; c.fillStyle = `rgba(${isk},${ig * 1.15})`; const nk = (u, v) => { const y = 404 + v * 132, k = (y - UF) / (404 - UF); return [486 + (396 + u * 244 - 486) * k - v * 26, y]; }; for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const a = nk((i + 0.07) / 7, (j + 0.06) / 4), b = nk((i + 0.93) / 7, (j + 0.06) / 4), d = nk((i + 0.93) / 7, (j + 0.94) / 4), e = nk((i + 0.07) / 7, (j + 0.94) / 4); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.lineTo(...e); c.closePath(); c.fill(); } c.restore();
    { const u = t % 13; if (u < 7) { const k = u < 1 ? 1 - u : u > 6 ? u - 6 : 0; serce(c, X + E * 0.76 + k * 120, Y + B - 2 - k * 90, 1.25, t, { uc: k > 0, dir: u > 6 ? 1 : -1 }); } }   // pervaza konan serçe
    seated(c, 474, 304, otur(330, 1.8) * 1.08, { ...govde(L), t: t * 0.7, dir: 1, robe: "#5a5468", trim: "#a8987a", inner: "#dcd2be", des: null, plume: false, oturus: "bagdas", el: "diz", cushion: false, expr: "duygulu", gaze: 1 });
  },
  // Kanun işledi: tahtta kardeşin oturuyor; yerde senin kavuğun, sönmüş bir mum
  kanun(c, t, L) {
    const k = W / 1000; c.save(); c.scale(k, k); sabit(c, "son|kanun", 1000, H / k, g => {
      tahtOdasi(g, 0, 1000, 0, H / k, { mv: "", dert: 0, dolu: 0.6, sir: -1, bas: false }); g.save(); g.translate(80, 280); g.beginPath(); g.rect(0, 0, 104, 300); g.clip(); g.translate(-80, -280); kapiAksam(g, 0, 1); g.restore(); g.save(); g.translate(PEN.x, PEN.y); penIci(g, "", 0, 1); g.restore(); for (const [x, y, e, b] of UST) { g.fillStyle = "rgba(12,14,44,.66)"; kemerYol(g, x, x + e, y, y + e * 0.62, y + b); g.fill(); }
      g.save(); g.globalCompositeOperation = "multiply"; const q = g.createRadialGradient(500, 420, 90, 500, 440, 620); q.addColorStop(0, "#f2d8b8"); q.addColorStop(0.42, "#a88690"); q.addColorStop(1, "#4a4468"); g.fillStyle = q; g.fillRect(0, 0, 1000, H / k); g.restore();
    });
    // kardeş: başka yüz, başka kaftan
    const kr = L && /^#[0-3]/.test(L.beard || "#4") ? { beard: "#7a4a26", skin: "#e2b48c" } : { beard: "#241812", skin: "#d8a47c" }; seated(c, TAHTYER.x, TAHTYER.y - 70 * TAHTYER.k, 178 * TAHTYER.k, { full: true, hat: "kavuk", rank: "padisah", plume: true, robe: "#5a1a2a", trim: "#e3c06a", inner: "#efe4cc", fur: "#4a3020", brow: kr.beard, beardLen: 0.45, ...kr, t: t * 0.8, dir: 0, pose: "lap", cushion: false, kal: 1, seed: 8, expr: "sogukkanli" });
    SAMDAN.forEach(([x, y], i) => { if (i) mum(c, x, y - 2, 9, t); else buhar(c, x, y - 2, 70, t, "ak", 0.5, 5); }); parla(c, SAMDAN[1][0], SAMDAN[1][1], 260, "255,170,84", 0.3 + 0.03 * Math.sin(t * 7));
    // iki yanda başları önde duran ağalar
    for (const [x, d, r] of [[262, 1, "#3a4a5a"], [744, -1, "#4a3a56"]]) person(c, x, 590, 1.82 * (590 - 100) / 4.86, { act: "stand", t: t * 0.5 + x, dir: d, kal: 1, sade: 1, seed: x, robe: r, trim: "#b9a070", inner: "#d8ccb4", hat: "barata", hatColor: "#8a2430", beard: null, biyik: "#2a1a10", armTo: [0.035, -0.5], backTo: [-0.03, -0.495], expr: "uzgun" });
    // önde yerde kalan kavuk, kopan tesbih
    oval(c, "rgba(8,2,10,.55)", 236, 634, 66, 11); c.save(); c.translate(224, 618); c.rotate(-0.62); drawSarik(c, 0, 0, 30, { plume: true, t: 0, cap: L && L.cap || "#8a2430", color: L && L.hatColor || "#efe6d2" }); c.restore(); for (let i = 0; i < 15; i++) { const a = i / 15 * 4.4, r = 16 + i * 2.6; oval(c, i % 5 ? "#7a2a20" : "#d8ac54", 352 + Math.cos(a) * r, 640 + Math.sin(a) * r * 0.32, 3.6, 3); }
    c.restore();
  },
};
// kapalı köşkün penceresinden dört mevsim: şimşirlik, bahçe duvarı, ağaç, uzakta deniz
function mevsimBahce(g, s, E, B) {
  const R = KIR[s], mv = s === "kis" ? "kis" : s === "guz" ? "guz" : "", G = { bahar: ["#7fb6d8", "#e4f0e0"], yaz: ["#4f9cd0", "#f6eccb"], guz: ["#9aa6b4", "#f2cf98"], kis: ["#8e9db4", "#e2e8f0"] }[s]; kut(g, dusey(g, 0, 120, ...G), 0, 0, E, 122); for (let i = 0; i < 3; i++) oval(g, "rgba(255,255,255,.5)", 50 + i * 120, 26 + rs(i + s.length) * 22, 44, 7);
  sirt(g, tepeCizgi(112, 22, 4), 0, E, 114, R.uzak); kut(g, dusey(g, 108, 134, R.deniz[0], R.deniz[1]), 0, 108, E, 28); selatin(g, 74, 112, 58, { kar: s === "kis" });
  kut(g, dusey(g, 130, B, R.cayir[0], R.cayir[1]), 0, 132, E, B - 132); tasDuvar(g, -4, 122, E + 8, 24, "#d2c4a4", 6, 3); if (s === "kis") kut(g, "#f6f9fc", -4, 119, E + 8, 5); selvi(g, 292, 160, 116, mv, 3); selvi(g, 262, 156, 92, mv, 6);
  for (let i = 0; i < 9; i++) { const x = 12 + i * 40; oval(g, s === "kis" ? "#5a6a58" : "#33583a", x, 164, 25, 17); oval(g, s === "kis" ? "#eef3f7" : "#4c7a48", x - 4, s === "kis" ? 152 : 158, 17, s === "kis" ? 6 : 9); }
  agac(g, 150, 208, 210, mv, 4); if (s === "bahar") for (let i = 0; i < 90; i++) { const a = rs(i * 3) * TAU, q = Math.sqrt(rs(i * 5)); oval(g, i % 3 ? "#fbdfe6" : "#ffffff", 150 + Math.cos(a) * q * 76, 70 + Math.sin(a) * q * 54, 4.6, 3.4); }
}
