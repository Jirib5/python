// sarayplan.js (2.71): Kütahya sancak sarayının yukarıdan görünüşü (Saray sekmesi).
// Yapılar yapikit.js'in parçalarıyla kurulur, Topkapı avlularıyla aynı gözden bakılır: ön yüz düz durur, derinlik geriye kaçar; 10 birim = 1 metre.
// Zemin 1000 × 620 birimdir (config.js PLACES kutuları). Üstünde kasaba ve dağ, altında yol, çayır ve kenar mahalle görünür; tuval ne kadar uzunsa o kadar.
// (Sarayın 16. yüzyıldaki planı belgelenemedi; yapı türleri dönemin saray, konak, hamam ve imaretlerine göredir.)
import { PLACES } from "./config.js";
import { G, basla, P, on, yan, yanX, cok3, penYaz, pen, kapi, golge, duvar, ust, kirma, sundurma, kubbe, kulah, kule, halka, revak, basamak, sacakGolge, tasYuz, kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, kat, rs, tasDuvar, kemerYol, kemerTas, alem } from "./yapikit.js";
import { siva, cati, selvi, agac, cuval, cini } from "./mimari.js";
import { kasaba } from "./kutahya.js";
import { KIR, mvs, bulutTek, kagni } from "./acikart.js";
import { ev } from "./evler.js";
import { cesme, cesmeOn } from "./eserart.js";
import { flatHorse } from "./flat.js";
import { siradan } from "./atcins.js";
import { person } from "./life.js";

const TAU = Math.PI * 2, AH = "#7c4e2e", clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const PEN = [];      // gece yanacak pencereler: [yer, x, y, en, boy], harita biriminde
export const DUMAN = [];    // tüten bacalar: [yer, x, y, boy]
export const YOLU = [];     // kapının önünden geçen yolun noktaları (kervan bu yoldan gider)
let T0 = null;

// ---------- ortak parçalar
// bir yapıyı sol ön köşesinden yerine koyar; pencerelerini harita birimine çevirip yazar
function koy(c, id, x, y, e, mv, f, s = 1) {
  c.save(); c.translate(x, y); if (s !== 1) c.scale(s, s); basla(c, e, mv); G.c = c; f(c); const uc = G.uc; for (const [X, Y, w, h] of G.pen) if (id) PEN.push([id, (X - T0.e - w / 2) / T0.a, (Y - T0.f - h / 2) / T0.d, w / T0.a, h / T0.d]);
  if (uc.duman) for (const [a, b, r] of uc.duman) DUMAN.push([id, x + a * s, y + b * s, (r || 5) * s]); c.restore();
}
function pencereAh(c, x, y, w, h, o = {}) {   // ahşap çerçeveli pencere; o.kafes: sık çıtalı
  const a = o.ahsap || AH; kut(c, koyu(a, 0.12), x - w / 2 - 1.1, y - h - 1.1, w + 2.2, h + 2.2); penYaz(c, x - w / 2, y - h, w, h);
  if (o.kafes) { kut(c, "#3a2214", x - w / 2, y - h, w, h); kirp(c, () => { c.beginPath(); c.rect(x - w / 2, y - h, w, h); }, () => { c.strokeStyle = "#c69050"; c.lineWidth = 0.55; c.beginPath(); for (let i = -h; i < w; i += 2.1) { c.moveTo(x - w / 2 + i, y); c.lineTo(x - w / 2 + i + h, y - h); c.moveTo(x - w / 2 + i, y - h); c.lineTo(x - w / 2 + i + h, y); } c.stroke(); }); }
  else { kut(c, dusey(c, y - h, y, "#1f2c36", "#4d5f6a"), x - w / 2, y - h, w, h); cokgen(c, "rgba(206,226,234,.32)", [[x - w * 0.42, y - h], [x, y - h], [x - w * 0.22, y], [x - w * 0.5, y]]); cizgi(c, "#d9c49a", 0.6, [x, y - h], [x, y]); cizgi(c, "#d9c49a", 0.6, [x - w / 2, y - h * 0.5], [x + w / 2, y - h * 0.5]); }
  kut(c, "rgba(20,8,4,.42)", x - w / 2, y - h, w, 1.5); kut(c, acik(a, 0.34), x - w / 2 - 1.7, y + 0.6, w + 3.4, 1.1);
  if (o.kepenk) for (const d of [-1, 1]) { const X = d < 0 ? x - w * 0.5 - 1.2 - w * 0.36 : x + w * 0.5 + 1.2; kut(c, yatay(c, X, X + w * 0.36, acik(o.kepenk, 0.14), koyu(o.kepenk, 0.2)), X, y - h, w * 0.36, h); cizgi(c, "rgba(20,8,4,.3)", 0.4, [X, y - h * 0.5], [X + w * 0.36, y - h * 0.5]); }
}
// öne gelen parça arkasındaki pencereyi kapatır: gece o pencere yanmasın
const ort = (x0, y0, x1, y1) => { const T = G.c.getTransform(), X = [T.a * x0 + T.e, T.a * x1 + T.e], Y = [T.d * y0 + T.f, T.d * y1 + T.f]; G.pen = G.pen.filter(p => p[0] < X[0] || p[0] > X[1] || p[1] < Y[0] || p[1] > Y[1]); };
// sıvalı ahşap kat yüzü: kirişler, dikmeler, pencere sırası
function ahsapYuz(c, w, y0, h, n, o = {}) {
  const r = o.renk || "#eedfbd", a = o.ahsap || AH, y1 = -y0, yt = y1 - h, e = w / n; siva(c, 0, yt, w, h, r, 1.2, o.toh || 1);
  for (const y of [yt, y1 - 2.2]) kut(c, dusey(c, y, y + 2.2, acik(a, 0.18), koyu(a, 0.24)), 0, y, w, 2.2); for (let i = 0; i <= n; i += o.adim || n) kut(c, yatay(c, i * e - 1, i * e + 1, acik(a, 0.2), koyu(a, 0.3)), clamp(i * e - 1, 0, w - 2), yt, 2, h);
  if (o.cini) cini(c, 0, y1 - h * 0.17, w, h * 0.15, 3.6, 0, 2); for (let i = 0; i < n; i++) pencereAh(c, (i + 0.5) * e, y1 - h * (o.alt ?? 0.25), Math.min(o.pw || 7, e * 0.6), o.ph || h * 0.46, o); sacakGolge(c, w, y0 + h, h * 0.34, 0.5);
}
function ahsapKat(x, z, w, d, y0, h, n, nY, o = {}) {   // çıkmalı üst kat: görünen yan yüz ve ön yüz
  yan(yanX(x, w), z, d, y0 + h, c => ahsapYuz(c, d, y0, h, nY, { ...o, toh: 5 }), true, y0); on(x, z, c => ahsapYuz(c, w, y0, h, n, o));
}
const altGolge = (c, w, y, h = 9) => kut(c, dusey(c, -y, -y + h, "rgba(24,10,8,.6)", "rgba(24,10,8,0)"), 0, -y, w, h);   // çıkmanın alt kata düşen gölgesi
const baca = (x, z, y, h = 11, r = "#e4d4b0") => { if (G.kar) { const [a, b] = P(x, y + h + 4, z); (G.uc.duman ||= []).push([a, b, 4]); } on(x, z, c => { kut(c, yatay(c, -3.2, 3.2, acik(r, 0.2), koyu(r, 0.24)), -3.2, -y - h, 6.4, h); kut(c, koyu(r, 0.2), -3.9, -y - h, 7.8, 1.3); for (const d of [-1.5, 1.5]) kut(c, "#2a1a14", d - 0.7, -y - h + 2.4, 1.4, 3); cokgen(c, G.kar ? "#f6f9fb" : "#a4583a", [[-4.6, -y - h], [0, -y - h - 4.6], [4.6, -y - h]]); }); };

// ---------- yapılar: (0, 0) sol ön köşe
const YAPI = {
  oda(c) {   // iki katlı köşk: taş alt kat, çıkmalı üst kat, ortada cumba
    golge(0, 0, 132, 56, 58); duvar(4, 4, 124, 50, 28, c => { kapi(c, 62, 0, 11, 18, { acik: 0 }); for (const x of [18, 38, 86, 106]) pen(c, x, -7, 7, 12); altGolge(c, 124, 28); }, c => { for (const x of [14, 34]) pen(c, x, -7, 7, 12); altGolge(c, 50, 28); }, { sacak: 0, toh: 2 });
    ahsapKat(0, 0, 132, 56, 28, 28, 11, 4, { adim: 1 }); kirma(0, 0, 132, 56, 56, 22, "kiremit", { s: 8, b: 4 }); baca(24, 34, 66); baca(112, 34, 66);
    ort(47, -58, 88, -24); ahsapKat(47, -9, 38, 12, 26, 32, 3, 1, { adim: 1, renk: "#f3e8cc" }); on(47, -9, c => { for (const x of [4, 19, 34]) cokgen(c, koyu(AH, 0.2), [[x - 1.2, -26], [x + 1.2, -26], [x + 0.6, -19], [x - 0.6, -19]]); }); kirma(47, -9, 38, 34, 58, 13, "kiremit", { s: 6, b: 4 });
  },
  ders(c) {   // mektep: önde sütunlu revak, üstünde kubbeler
    golge(0, 0, 138, 56, 34); duvar(0, 15, 138, 40, 32, null, c => { for (const x of [12, 29]) pen(c, x, -9, 6, 12); }, { toh: 3 }); ust(-1, 14, 140, 42, 32); for (let i = 0; i < 4; i++) kubbe(18 + i * 34, 36, 32, 15, { kasnak: 5, al: 0.3 });
    revak(0, 0, 138, 15, 7, 25, c => { kapi(c, 69, -2.4, 11, 17, { cerceve: false, renk: "#6a3e22" }); for (const x of [10, 30, 48, 90, 108, 128]) pen(c, x, -7, 7, 11, {}); }, {}); sundurma(0, 0, 138, 15, 27, 33, "kursun", { s: 4 });
  },
  kutuphane(c) {   // tek büyük kubbeli kitap evi, iki yanında küçük odalar
    golge(0, 4, 136, 46, 34); for (const x of [0, 94]) { duvar(x, 8, 42, 38, 24, c => { for (const q of [12, 30]) pen(c, q, -7, 7, 12); }, x ? c => pen(c, 19, -7, 7, 12) : null, { toh: 4 + x }); ust(x - 1, 7, 44, 40, 24); kubbe(x + 21, 28, 24, 15, { kasnak: 4, al: 0.3 }); }
    duvar(38, 0, 60, 50, 36, c => { cini(c, 0, -34, 60, 6, 4, 0, 3); kapi(c, 30, 0, 12, 20, { acik: 1 }); for (const x of [10, 50]) pen(c, x, -8, 8, 15); altGolge(c, 60, 28, 4); }, c => pen(c, 28, -9, 8, 15), { toh: 6 }); ust(37, -1, 62, 52, 36); kubbe(68, 25, 36, 25, { kasnak: 8, al: 0.34 }); basamak(56, 0, 24, 2);
  },
  anne(c) {   // harem dairesi: kafesli üst kat, çini kuşak
    golge(0, 0, 80, 48, 60); duvar(3, 3, 74, 44, 28, c => { kapi(c, 37, 0, 11, 18, {}); for (const x of [13, 61]) pen(c, x, -7, 8, 12, { kafes: "#b9834a" }); altGolge(c, 74, 28); }, c => { for (const x of [12, 30]) pen(c, x, -7, 7, 12, { kafes: "#b9834a" }); altGolge(c, 44, 28); }, { sacak: 0, toh: 5 });
    ahsapKat(0, 0, 80, 48, 28, 30, 6, 3, { kafes: 1, renk: "#ecd2ba", cini: 1, alt: 0.26 }); kirma(0, 0, 80, 48, 58, 21, "kiremit", { s: 7, b: 4 }); baca(14, 30, 66); baca(66, 30, 66);
  },
  hamam(c) {   // soyunmalık ve sıcaklık kubbeleri, fil gözü camlar, külhan bacası
    golge(0, 0, 88, 42, 24); duvar(0, 0, 48, 42, 24, c => { kapi(c, 24, 0, 11, 17, { acik: 1 }); for (const x of [8, 40]) pen(c, x, -10, 5, 8); }, null, { toh: 3, renk: "#dccdaa" }); duvar(48, 4, 40, 36, 18, c => { for (const x of [12, 28]) pen(c, x, -8, 4, 6); }, c => pen(c, 18, -8, 4, 6), { toh: 8, renk: "#d3c39e" }); ust(47, 3, 42, 38, 18); ust(-1, -1, 50, 44, 24);
    kubbe(68, 22, 18, 15, { kasnak: 3, al: 0.26 }); kubbe(24, 21, 24, 21, { kasnak: 5, al: 0.3 }); const cam = (x, y, z, r, hh, L) => { const [X, Y] = P(x, y, z); for (const [u, v] of L) { oval(c, "rgba(30,40,54,.55)", X + r * u, Y - hh * v, r * 0.1, r * 0.09); oval(c, "#f3e6a8", X + r * u, Y - hh * v - 0.3, r * 0.07, r * 0.06); } }; cam(68, 21, 22, 15, 13, [[-0.44, 0.3], [0, 0.26], [0.44, 0.3], [-0.2, 0.62], [0.24, 0.62]]); cam(24, 29, 21, 21, 19, [[-0.5, 0.28], [-0.16, 0.22], [0.2, 0.22], [0.52, 0.28], [-0.3, 0.6], [0.06, 0.56], [0.36, 0.6], [0, 0.84]]);
    kule(82, 34, 16, 4.4, 22, { renk: "#cdb48a" }); halka(82, 34, 38, 5, 2, "#c9b088"); G.uc.duman = [[...P(82, 42, 34), 6]];
  },
  baba(c) {   // selamlık: ortada kubbeli divanhane, önünde revak; iki yanda iki katlı kiremitli kanat
    golge(0, 6, 300, 66, 60); const kanat = x => { duvar(x + 3, 9, 86, 56, 30, c => { for (const q of [14, 33, 53, 72]) pen(c, q, -7, 8, 14); altGolge(c, 86, 30); }, x ? null : c => { for (const q of [14, 40]) pen(c, q, -7, 7, 13); altGolge(c, 56, 30); }, { sacak: 0, toh: 6 + x }); ahsapKat(x, 6, 92, 62, 30, 30, 8, 4, { adim: 2, kepenk: "#3f6a58" }); kirma(x, 6, 92, 62, 60, 24, "kiremit", { s: 8, b: 4.2 }); baca(x + (x ? 74 : 18), 40, 72, 12); }; kanat(208);
    duvar(92, 0, 116, 74, 66, c => { cini(c, 0, -63, 116, 8, 5, 0, 2); for (const x of [13, 36, 58, 80, 103]) pen(c, x, -38, 9, 15, { vitray: 1 }); }, null, { toh: 2 }); ust(90, -1, 120, 76, 66); kule(150, 38, 66, 45, 11, { renk: "#efe6d0" }); on(150, 38, c => { for (let i = 0; i < 11; i++) { const a = -1.3 + i * 0.26, X = Math.sin(a) * 45, Y = Math.cos(a) * 14; c.fillStyle = "#26333e"; kemerYol(c, X - 2.4 * Math.cos(a) - 0.4, X + 2.4 * Math.cos(a) + 0.4, -76 + Y, -73 + Y, -68 + Y); c.fill(); if (i % 2) penYaz(c, X - 2.4, -75 + Y, 4.8, 7); } }); kubbe(150, 38, 77, 42, { kasnak: 0, al: 0.42 }); kanat(0);
    revak(96, -18, 108, 18, 6, 30, c => { kapi(c, 54, -2.4, 14, 22, { acik: 1, yaldiz: 1 }); for (const x of [9, 28, 80, 99]) pen(c, x, -6, 8, 14); }, {}); sundurma(96, -18, 108, 18, 32, 40, "kursun", { s: 5, yaldiz: 1 }); basamak(138, -18, 24, 2);
    for (const x of [84, 216]) on(x, -16, c => { oval(c, "rgba(22,20,44,.2)", 3, 0.4, 6, 1.6); cizgi(c, "#6a4326", 1.4, [0, 0], [0, -46]); oval(c, "#e2b23c", 0, -48, 2.2, 2.4); for (const [d, r] of [[-1.5, "#8a1f2b"], [0, "#b0302c"], [1.5, "#7a1a26"]]) cizgi(c, r, 1.6, [d * 0.6, -44], [d * 1.7, -28 + Math.abs(d)]); });   // tuğlar
  },
  mutfak(c) {   // matbah: sıra kubbeler, üstlerinde ocak bacaları
    golge(0, 0, 116, 48, 32); duvar(0, 0, 116, 48, 32, c => { kapi(c, 58, 0, 13, 20, { acik: 1 }); for (const x of [13, 33, 83, 103]) pen(c, x, -8, 7, 13, { ic: "#7a3a18" }); }, c => { for (const x of [13, 34]) pen(c, x, -8, 7, 13); }, { toh: 4, renk: "#e2d4b0" }); ust(-1, -1, 118, 50, 32);
    for (let i = 0; i < 4; i++) { const x = 15 + i * 28.6; kule(x, 38, 32, 9.6, 7, { r2: 8 }); kule(x, 38, 39, 7.6, 17, { r2: 4.6 }); halka(x, 38, 56, 5.6, 1.8); on(x, 38, c => { for (const u of [-2, 0, 2]) kut(c, "#2a1c1a", u - 0.5, -61.6, 1, 3.4); }); kulah(x, 38, 61.4, 5.6, 7, { alem: false }); } for (let i = 0; i < 4; i++) kubbe(15 + i * 28.6, 14, 32, 12, { kasnak: 3.4, al: 0.3, pen: 4 }); G.uc.duman = [[...P(15, 70, 38), 5], [...P(72.2, 70, 38), 5]];
    on(86, -7, c => { for (let i = 0; i < 3; i++) cuval(c, i * 8, i % 2, 9, i % 2 ? "#d8c190" : "#c9ae78", i); }); on(14, -6, c => { for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { oval(c, "#5a3820", i * 4 + j * 2, -2 - j * 3.4, 2.1); oval(c, "#c79a62", i * 4 + j * 2 - 0.2, -2.2 - j * 3.4, 1.5); } });
  },
  ahir(c) {   // ahır: uzun, alçak; kemerli gözlerden atlar bakar
    const n = 5, a = 126 / n; golge(0, 0, 126, 44, 34); on(0, 0, c => { tasYuz(c, 126, 32, { toh: 5, renk: "#dccca4" }); for (let i = 0; i < n; i++) { const x = (i + 0.5) * a; kirp(c, () => kemerYol(c, x - 9.4, x + 9.4, -26, -18, 0), () => { kut(c, dusey(c, -26, 0, "#1a0e0a", "#4a3222"), x - 10, -26, 20, 26); kut(c, "#a8853e", x - 10, -3, 20, 3); if (i !== 2) flatHorse(c, x + (i % 2 ? 6 : -6), -1, 22, 2 + i * 1.7, { ...siradan(i * 2 + 1), dir: i % 2 ? -1 : 1 }); kut(c, dusey(c, -26, -10, "rgba(16,6,4,.6)", "rgba(16,6,4,0)"), x - 10, -26, 20, 16); }); for (const y of [-7, -12]) if (i !== 2) kut(c, "#7a4e2c", x - 9.4, y, 18.8, 1.5); kemerTas(c, x - 9.4, x + 9.4, -26, -18, 2.2, 9, "#efe4ca", "#b0553f"); } sacakGolge(c, 126, 32, 8, 0.46); });
    yan(yanX(0, 126), 0, 44, 32, c => { tasYuz(c, 44, 32, { toh: 9, renk: "#d3c39a" }); pen(c, 22, -10, 7, 11); }); kirma(0, 0, 126, 44, 32, 20, "kiremit", { s: 7, b: 4.2 }); baca(100, 28, 42, 8);
    on(-9, -4, c => { oval(c, "rgba(22,20,44,.22)", 5, 0.4, 13, 2.4); for (let i = 0; i < 26; i++) cizgi(c, i % 3 ? "#d8b056" : "#a87f34", 0.9, [-6 + rs(i * 3) * 18, -rs(i * 7) * 9], [-8 + rs(i * 3) * 22, -rs(i * 7) * 9 - 2.4]); });
  },
  sifahane(c) {   // küçük darüşşifa: ortada büyük kubbe, iki yanda oda
    golge(0, 0, 92, 34, 20); duvar(0, 0, 92, 34, 21, c => { cini(c, 0, -20, 92, 4, 3, 0, 2); kapi(c, 46, 0, 10, 15, { acik: 1 }); for (const x of [10, 26, 66, 82]) pen(c, x, -5, 5.6, 9); }, c => pen(c, 17, -5, 5.6, 9), { toh: 7, renk: "#e4dfc6" }); ust(-1, -1, 94, 36, 21); kubbe(16, 17, 21, 11, { kasnak: 3, al: 0.3 }); kubbe(76, 17, 21, 11, { kasnak: 3, al: 0.3 }); kubbe(46, 17, 21, 15, { kasnak: 5, al: 0.34 });
  },
};
// yapının planda durduğu yer: [x, y (ön duvarın dibi), bakış]. Taban ad yazısının hemen üstündedir
const YER = { oda: [74, 136, 1], ders: [249, 136, 1], kutuphane: [413, 136, 1], anne: [69, 268, 1], hamam: [68, 372, 1], baba: [641, 226, -1], mutfak: [238, 558, 1], ahir: [798, 562, -1], sifahane: [70, 538, 1] };

// ---------- zemin
const CIM = { "": ["#a3b86c", "#84a052"], bahar: ["#a9c86e", "#83ab52"], guz: ["#b8a666", "#96874c"], kis: ["#eef3f7", "#d9e3ec"] };
function cim(c, x, y, w, h, mv, toh = 1, dz = 1) {   // çimen: açık koyu lekeler, küme küme ot, baharda çiçek
  const [a, b] = CIM[mv] || CIM[""], n = Math.min(900, Math.round(w * h / 520) * dz); kut(c, dusey(c, y, y + h, a, b), x, y, w, h); kirp(c, () => { c.beginPath(); c.rect(x, y, w, h); }, () => {
    for (let i = 0; i < Math.min(130, n * 0.3); i++) { const X = x + rs(i * 3 + toh) * w, Y = y + rs(i * 7 + toh) * h, r = 16 + rs(i * 11) * 46, u = rs(i * 5 + toh), q = mv === "kis" ? (u > 0.5 ? "255,255,255" : "150,176,204") : u > 0.5 ? "240,232,160" : "50,78,40"; c.save(); c.translate(X, Y); c.scale(1, 0.42); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${q},${mv === "kis" ? 0.34 : 0.17})`); g.addColorStop(1, `rgba(${q},0)`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
    const renk = mv === "kis" ? ["rgba(128,140,110,.5)"] : mv === "guz" ? ["rgba(226,196,112,.6)", "rgba(98,82,40,.42)"] : ["rgba(206,222,140,.6)", "rgba(56,88,42,.42)"]; c.lineWidth = 0.7; renk.forEach((r, k) => { c.strokeStyle = r; c.beginPath(); for (let i = k; i < n * (mv === "kis" ? 0.4 : 2.4); i += renk.length) { const X = x + rs(i * 13 + toh) * w, Y = y + rs(i * 17 + toh) * h, s = 1.2 + rs(i * 23) * 1.5; c.moveTo(X - s, Y - s * 1.4); c.lineTo(X, Y); c.lineTo(X + s * 0.4, Y - s * 1.9); c.moveTo(X, Y); c.lineTo(X + s * 1.4, Y - s * 1.1); } c.stroke(); });
    if (mv !== "kis") for (let i = 0; i < n * (mv === "bahar" ? 0.9 : 0.3); i++) oval(c, mv === "guz" ? ["#c8702c", "#dca044", "#a84a22"][i % 3] : ["#f4efe0", "#e8c94a", "#d8586a", "#b46ab0"][i % 4], x + rs(i * 29 + toh) * w, y + rs(i * 31 + toh) * h, 1.1, 0.8);
  });
}
function doseme(c, x, y, w, h, r, toh, o = {}) {   // kapak taşı döşeme: her taşın köşesi az oynak, araları derz ve yosun; o.kar: kışın aralarda kar
  const b = o.sira || 7.4, a = o.en || 12.5, D = 0.42, dal = (j, X) => j * b + Math.sin(X * 0.11 + j * 2.3 + toh) * b * 0.13 + Math.sin(X * 0.043 + j * 5.1) * b * 0.1, s = [r, kat(r, "#c3b7a2", 0.5), kat(r, "#e3d3a8", 0.45), kat(r, "#bfa987", 0.36)], K = s.map(() => []);
  kut(c, o.kar ? "#f1f4f6" : kat(koyu(r, 0.2), "#8f8c62", 0.24), x, y, w, h); kirp(c, () => { c.beginPath(); c.rect(x, y, w, h); }, () => {
    for (let j = -1; j * b < h + b; j++) for (let X = -rs(j * 7 + toh + 9) * a, i = 0; X < w; i++) { const z = i * 31 + j * 13 + toh, e = a * (0.62 + rs(z) * 0.86), e0 = (rs(z * 3) - 0.5) * 1.5, e1 = (rs((i + 1) * 31 + j * 13 + toh) * 0 + rs((z + 31) * 3) - 0.5) * 1.5, X1 = X + e; K[rs(z * 7) * 4 | 0].push([x + X + D + e0, y + dal(j, X) + D, x + X1 - D + e1, y + dal(j, X1) + D, x + X1 - D - e1, y + dal(j + 1, X1) - D, x + X + D - e0, y + dal(j + 1, X) - D]); X = X1; }
    s.forEach((q, k) => { c.fillStyle = q; c.beginPath(); for (const p of K[k]) { c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.lineTo(p[4], p[5]); c.lineTo(p[6], p[7]); c.closePath(); } c.fill(); }); c.strokeStyle = "rgba(255,252,236,.26)"; c.lineWidth = 0.6; c.beginPath(); for (const L of K) for (let i = 0; i < L.length; i += 2) { const p = L[i]; c.moveTo(p[0] + 0.4, p[1] + 0.4); c.lineTo(p[2] - 0.4, p[3] + 0.4); } c.stroke();
    for (let i = 0; i < w * h / 3600; i++) { const X = x + rs(i * 3 + toh) * w, Y = y + rs(i * 7 + toh) * h, q = 24 + rs(i) * 46; c.save(); c.translate(X, Y); c.scale(1, 0.44); const g = c.createRadialGradient(0, 0, 0, 0, 0, q), k = o.kar ? "250,252,254" : rs(i * 5) > 0.5 ? "255,248,220" : "92,74,48"; g.addColorStop(0, `rgba(${k},${o.kar ? 0.7 : 0.15})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(-q, -q, q * 2, q * 2); c.restore(); }
  });
}
function yol(c, L, w, r, kar) {   // sıkışmış toprak yol: eriyen kenarlar, iki tekerlek izi, çakıl
  const N = [], nok = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; { let a = L[0]; for (let i = 1; i < L.length - 1; i++) { const o = i === L.length - 2 ? L[i + 1] : nok(L[i], L[i + 1], 0.5); for (let k = 0; k <= 12; k++) { const u = k / 12; N.push(nok(nok(a, L[i], u), nok(L[i], o, u), u)); } a = o; } }
  const yan = (d, dal = 0) => N.map((p, i) => { const q = N[Math.min(N.length - 1, i + 1)], o = N[Math.max(0, i - 1)], X = q[0] - o[0], Y = q[1] - o[1], z = Math.hypot(X, Y) || 1, e = d + (rs(i * 7 + d) - 0.5) * dal; return [p[0] - Y / z * e, p[1] + X / z * e]; }), ser = (k, dal, f) => cokgen(c, f, [...yan(k, dal), ...yan(-k, dal).reverse()]);
  ser(w * 0.56, w * 0.16, kat(r, kar ? "#dfe6ec" : "#8f9c56", 0.5)); ser(w * 0.48, w * 0.1, koyu(r, 0.1)); ser(w * 0.4, w * 0.06, r); ser(w * 0.12, w * 0.05, acik(r, 0.16)); c.lineJoin = "round"; for (const d of [-0.22, 0.22]) { cizgi(c, `rgba(112,78,42,${kar ? 0.18 : 0.26})`, w * 0.07, ...yan(w * d, w * 0.03)); cizgi(c, "rgba(255,246,216,.3)", w * 0.03, ...yan(w * (d + 0.045), w * 0.03)); }
  for (let i = 0; i < N.length * 3; i++) { const p = N[i % N.length], q = N[(i + 1) % N.length], u = rs(i * 3), z = (rs(i * 7) - 0.5) * w * 0.8; if (Math.abs(q[0] - p[0]) > 60) continue; oval(c, i % 3 ? "rgba(110,80,48,.4)" : "rgba(255,248,224,.7)", p[0] + (q[0] - p[0]) * u + z * 0.4, p[1] + (q[1] - p[1]) * u + z, 0.9 + rs(i) * 0.7, 0.6); }
  return N;
}
function kum(c, x, y, w, h, kar) {   // talim meydanının kumu: ayak ve nal izleri
  const r = kar ? "#e4e2da" : "#dcc08a"; kut(c, dusey(c, y, y + h, acik(r, 0.12), koyu(r, 0.06)), x, y, w, h); kirp(c, () => { c.beginPath(); c.rect(x, y, w, h); }, () => { for (let i = 0; i < 40; i++) { const X = x + rs(i * 3) * w, Y = y + rs(i * 7) * h, q = 14 + rs(i) * 34; c.save(); c.translate(X, Y); c.scale(1, 0.36); const g = c.createRadialGradient(0, 0, 0, 0, 0, q), k = rs(i * 5) > 0.5 ? "255,244,206" : "120,82,40"; g.addColorStop(0, `rgba(${k},.2)`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(-q, -q, q * 2, q * 2); c.restore(); } for (let i = 0; i < 420; i++) oval(c, i % 3 ? "rgba(110,76,40,.3)" : "rgba(255,248,220,.5)", x + rs(i * 13) * w, y + rs(i * 17) * h, 0.5 + rs(i * 5) * 0.9, 0.5); });
}

// ---------- surlar ve kapılar
const SUR = "#d6c69f";
function surOn(c, x0, x1, y, h, kar, toh = 1) {   // enine giden duvar: ön yüz, tuğla hatıl, kiremit harpuşta
  c.fillStyle = "rgba(22,20,44,.1)"; c.fillRect(x0 + 5, y, x1 - x0, 5); tasDuvar(c, x0, y - h, x1 - x0, h, SUR, 4.6, toh, { derz: 0.2 }); for (const q of [0.38]) { kut(c, "#7a3e2c", x0, y - h * (1 - q), x1 - x0, 2.8); for (let x = x0; x < x1; x += 3.6) kut(c, kat("#b06448", "#c98262", rs(x) * 0.7), x, y - h * (1 - q) + 0.4, 3.1, 1.9); }
  kut(c, dusey(c, y - h, y - h + 8, "rgba(40,18,14,.42)", "rgba(40,18,14,0)"), x0, y - h, x1 - x0, 8); kut(c, dusey(c, y - 8, y, "rgba(70,58,34,0)", "rgba(60,48,30,.36)"), x0, y - 8, x1 - x0, 8); cati(c, x0 - 1, x1 + 1, y - h + 1, 6.4, { gir: 0, b: 3.8, kar });
}
function surYan(c, x, y0, y1, kar) {   // geriye giden duvar: yukarıdan yalnız harpuştası görünür, gölgesi sağa düşer
  const w = 6; c.fillStyle = yatay(c, x + w, x + w + 17, "rgba(22,20,44,.36)", "rgba(22,20,44,0)"); c.fillRect(x + w, y0, 17, y1 - y0); const r = "#a9583a"; for (const [a, k] of [[-1, 0], [0, 1]]) { const X = a < 0 ? x - w : x; kut(c, kar ? (k ? "#cfdae6" : "#ffffff") : yatay(c, X, X + w, k ? r : acik(r, 0.18), k ? koyu(r, 0.32) : acik(r, 0.04)), X, y0, w, y1 - y0); }
  if (!kar) for (let y = y0 + 1.5; y < y1; y += 3.6) { cizgi(c, "rgba(60,18,8,.34)", 0.7, [x - w, y], [x + w, y]); cizgi(c, "rgba(255,216,172,.22)", 0.7, [x - w, y + 1.1], [x, y + 1.1]); } kut(c, kar ? "#ffffff" : acik(r, 0.3), x - 1, y0, 2, y1 - y0); for (const X of [x - w, x + w]) cizgi(c, "rgba(50,16,8,.5)", 0.8, [X, y0], [X, y1]);
}
function burc(c, x, y, mv, r = 15, h = 36) { koy(c, null, x, y, 0, mv, () => { golge(-r, -4, r * 1.9, 14, h * 0.7); kule(0, 0, 0, r, h, { sira: 4.4 }); halka(0, 0, h + 2, r + 1.6, 2.6); on(0, 0, c => { for (const a of [-0.5, 0.42]) { c.fillStyle = "#2a1c1a"; kemerYol(c, a * r - 1.3, a * r + 1.3, -h * 0.72, -h * 0.66, -h * 0.44); c.fill(); } }); kulah(0, 0, h + 2, r + 2.6, r * 1.45, { al: 6 }); }); }
export function anaKapi(c, acik1) {   // avlu sahnesindeki kapının ta kendisi: taş gövde, üstünde kiremitli ahşap köşk
  golge(0, 0, 84, 26, 70); duvar(0, 0, 84, 26, 66, c => {
    kut(c, "#efe4c8", 13, -58, 58, 58); c.strokeStyle = "rgba(80,50,26,.5)"; c.lineWidth = 0.8; c.strokeRect(15, -56, 54, 57); for (const x of [23, 61]) { oval(c, "#1f4f8a", x, -50, 3.6); oval(c, "#f3ecdc", x, -50, 2.8); oval(c, "#b8322c", x, -50, 1.4); }
    kirp(c, () => kemerYol(c, 23, 61, -46, -30, 0), () => { kut(c, acik1 ? dusey(c, -46, 0, "#3a2a1c", [0.55, "#8a6f48"], [1, "#cbb285"]) : "#5e3920", 23, -46, 38, 46); if (acik1) { for (const [x, d] of [[23, 1], [61, -1]]) cokgen(c, "#6f4426", [[x, 0], [x, -46], [x + d * 7, -42], [x + d * 7, -2]]); kut(c, dusey(c, -46, -16, "rgba(20,10,6,.7)", "rgba(20,10,6,0)"), 23, -46, 38, 30); } else { for (const y of [-34, -20, -7]) kut(c, "#2c2a30", 23, y, 38, 2.4); kut(c, "#1a0c06", 41.6, -46, 0.8, 46); } }); kemerTas(c, 23, 61, -46, -30, 4, 15, "#ece1c4", "#b05c46"); for (const x of [6.6, 77.4]) { c.fillStyle = "#6a573c"; kemerYol(c, x - 3, x + 3, -22, -17, -6); c.fill(); }
  }, null, { sacak: 6 }); sundurma(0, 0, 84, 26, 66, 74, "kiremit", { s: 5, b: 3.6 }); ahsapKat(12, 5, 60, 18, 74, 24, 5, 2, { kafes: 1, adim: 1, renk: "#eadfc4" }); on(12, 5, c => { kut(c, "#1f5a4e", 2, -97, 56, 2.6); for (let i = 0; i < 12; i++) oval(c, i % 2 ? "#e2b04a" : "#c2403a", 5 + i * 4.2, -95.7, 0.9); }); kirma(12, 5, 60, 18, 98, 17, "kiremit", { s: 13, b: 3.8 }); { const [x, y] = P(42, 114, 14); alem(c, x, y, 9); }
}
function icKapi(c) {   // iç saraya açılan kapı: kurşun saçaklı, kubbeli küçük taş yapı
  golge(0, 0, 46, 16, 34); duvar(0, 0, 46, 16, 32, c => { cini(c, 0, -30, 46, 5, 3, 0, 2); kapi(c, 23, 0, 14, 21, { acik: 1, yaldiz: 1 }); }, null, {}); kirma(0, 0, 46, 16, 32, 7, "kursun", { s: 7, yaldiz: 1 }); kubbe(23, 8, 38, 9, { kasnak: 3, al: 0.5 });
}
function yanKapi(c) {   // iki yapı arasındaki geçidin saçağı: dört direk üstünde kiremit örtü
  golge(0, 0, 34, 20, 20); for (const [x, z] of [[2, 18], [32, 18], [2, 1], [32, 1]]) on(x, z, c => { kut(c, "#d9ceb4", -2.4, -3, 4.8, 3); kut(c, yatay(c, -1.5, 1.5, acik(AH, 0.25), koyu(AH, 0.25)), -1.5, -24, 3, 21); }); cok3("#4a2c18", [0, 23, 0], [34, 23, 0], [34, 23, 20], [0, 23, 20]); kirma(0, 0, 34, 20, 24, 10, "kiremit", { s: 6, b: 3.8 });
}

// ---------- iç bahçe: dört tarh, çakıl yollar, sekizgen havuz
const HAVUZ = [364, 285, 50, 24];
function bahce(c, p, s) {
  const { x, y, w, h } = p, kar = s === "kis", mv = mvs(s), mx = x + w / 2, my = y + h / 2, tas = kar ? "#e4e3dc" : "#d3c5a4"; doseme(c, x - 6, y - 4, w + 14, h + 12, tas, 3, { kar }); const cak = kar ? "#e8e6de" : "#e2cfa2";
  for (const [a, b, d, e] of [[x + 10, my - 11, w - 20, 22], [mx - 11, y + 8, 22, h - 16]]) { kut(c, cak, a, b, d, e); for (let i = 0; i < d * e / 26; i++) oval(c, i % 2 ? "rgba(120,88,50,.3)" : "rgba(255,250,226,.6)", a + rs(i * 3 + e) * d, b + rs(i * 7 + d) * e, 0.7, 0.5); }
  const L = [], ek = (Y, f) => L.push([Y, f]), CI = { yaz: ["#d8324a", "#f2e9dc", "#e88aa0", "#c23a5e"], bahar: ["#d8324a", "#f0c23e", "#f4efe6", "#b0508a"], guz: ["#c8602c", "#e8b84a", "#a83a4e", "#e6d2a0"], kis: [] }[s] || [];
  for (const [qx, qy, k] of [[x + 10, y + 8, 0], [mx + 11, y + 8, 1], [x + 10, my + 11, 2], [mx + 11, my + 11, 3]]) {
    const qw = w / 2 - 21, qh = h / 2 - 19; cim(c, qx, qy, qw, qh, mv, 7 + k, 1.6); c.strokeStyle = kar ? "#ffffff" : "#efe6cc"; c.lineWidth = 2.4; c.strokeRect(qx, qy, qw, qh); c.strokeStyle = "rgba(60,40,24,.34)"; c.lineWidth = 0.7; c.strokeRect(qx - 1.4, qy - 1.4, qw + 2.8, qh + 2.8);
    // şimşir çevre ve çiçek tarhları
    const cali = kar ? ["#dfe8ee", "#ffffff"] : s === "guz" ? ["#5c6a34", "#7f8a44"] : ["#3f6a34", "#5f8a44"]; for (let X = qx + 5; X < qx + qw - 3; X += 5) for (const Y of [qy + 5, qy + qh - 3]) ek(Y + 0.1, () => { oval(c, "rgba(22,24,44,.2)", X + 1.6, Y + 1.2, 3.8, 1.6); oval(c, cali[0], X, Y - 1.4, 3.3, 3); oval(c, cali[1], X - 0.7, Y - 2.4, 2, 1.6); });
    for (const [u, v] of [[0.28, 0.5], [0.72, 0.5]]) { const X = qx + qw * u, Y = qy + qh * v, a = 25, b = 11; oval(c, kar ? "#cbd5de" : "#6e4e34", X, Y, a, b); oval(c, kar ? "#eef3f7" : "#8a6242", X, Y - 0.8, a - 1.6, b - 1.4); if (!kar) for (let i = 0; i < 44; i++) { const q = rs(i * 3 + k * 9 + u * 50) * TAU, r = Math.sqrt(rs(i * 7 + k * 5 + u * 90)), fx = X + Math.cos(q) * r * (a - 4), fy = Y + Math.sin(q) * r * (b - 3); cizgi(c, s === "guz" ? "#6f7a34" : "#3f7a34", 0.9, [fx, fy], [fx, fy - 5]); oval(c, CI[(i + k) % CI.length], fx, fy - 6, 1.6, 1.5); } }
    for (const [u, v, t] of k < 2 ? (k % 2 ? [[0.07, 0.3, 0], [0.5, 0.3, 1], [0.93, 0.34, 1], [0.5, 0.94, 1], [0.93, 0.96, 0]] : [[0.93, 0.3, 0], [0.5, 0.3, 1], [0.07, 0.34, 1], [0.5, 0.94, 1], [0.07, 0.96, 0]]) : k % 2 ? [[0.07, 0.62, 0], [0.5, 0.3, 1], [0.93, 0.34, 1], [0.07, 0.98, 0], [0.5, 0.94, 1], [0.93, 0.96, 0]] : [[0.93, 0.62, 0], [0.5, 0.3, 1], [0.07, 0.34, 1], [0.93, 0.98, 0], [0.5, 0.94, 1], [0.07, 0.96, 0]]) { const X = qx + qw * u, Y = qy + qh * v, hh = t ? 40 + rs(k * 7 + u * 9) * 8 : 52 + rs(k * 5 + v * 7) * 8; ek(Y, () => { oval(c, "rgba(22,24,44,.16)", X + hh * 0.2, Y, hh * (t ? 0.34 : 0.2), hh * 0.08); if (t) { agac(c, X, Y, hh, mv, k * 5 + Math.round(u * 10)); if (s === "yaz" || s === "guz") for (let i = 0; i < 9; i++) { const q = rs(i * 3 + k) * TAU, r = Math.sqrt(rs(i * 5 + k)) * hh * 0.24; oval(c, "#c8322e", X + Math.cos(q) * r, Y - hh * 0.64 + Math.sin(q) * r, 1.5); } else if (s === "bahar") for (let i = 0; i < 16; i++) { const q = rs(i * 3 + k) * TAU, r = Math.sqrt(rs(i * 5 + k)) * hh * 0.28; oval(c, i % 2 ? "#fbe6ea" : "#f0b4c4", X + Math.cos(q) * r, Y - hh * 0.64 + Math.sin(q) * r, 1.5); } } else selvi(c, X, Y, hh, mv, k * 3 + Math.round(v * 5)); }); }
  }
  ek(my + 20, () => {   // havuz
    const [hx, hy, rx, ry] = HAVUZ, g = (a, b, dy = 0) => Array.from({ length: 8 }, (_, i) => { const q = (i + 0.5) * TAU / 8; return [hx + Math.cos(q) * a, hy + dy + Math.sin(q) * b]; }); oval(c, "rgba(22,24,44,.2)", hx + 6, hy + 6, rx + 6, ry + 5); cokgen(c, "#b9ab90", g(rx, ry, 4)); cokgen(c, "#f0e8d6", g(rx, ry)); cokgen(c, "#cfc3a8", g(rx - 5, ry - 3.4)); kirp(c, () => { c.beginPath(); g(rx - 6.4, ry - 4.6, 1).forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); }, () => { kut(c, kar ? dusey(c, hy - ry, hy + ry, "#dbe8f0", "#b4cad8") : dusey(c, hy - ry, hy + ry, "#2f7186", [0.5, "#4f98a8"], [1, "#8cc4c8"]), hx - rx, hy - ry, rx * 2, ry * 2 + 4); if (!kar) for (let i = 0; i < 14; i++) cizgi(c, "rgba(236,250,250,.4)", 0.8, [hx - 36 + rs(i * 3) * 66, hy - 14 + rs(i * 7) * 30], [hx - 30 + rs(i * 3) * 66, hy - 14 + rs(i * 7) * 30]); }); for (let i = 0; i < 8; i++) { const A = g(rx, ry)[i], q = g(rx, ry)[(i + 1) % 8]; cizgi(c, "rgba(90,70,46,.4)", 0.7, A, q); }
    oval(c, "#cfc3a8", hx, hy + 3, 8, 3.4); kut(c, "#e6dcc6", hx - 2, hy - 8, 4, 11); oval(c, "#b9ab90", hx, hy - 7.6, 9, 3.4); oval(c, "#f2ead8", hx, hy - 8.6, 9, 3.2); oval(c, kar ? "#dbe8f0" : "#7fbcc4", hx, hy - 8.8, 7, 2.2);
  });
  L.sort((a, b) => a[0] - b[0]); for (const [, f] of L) f();
}

// ---------- talim meydanı: kum, çit, puta, talim adamı, yay ve mızrak askısı
function talim(c, p, s) {
  const { x, y, w, h } = p, kar = s === "kis", D = "#8a5a34"; kum(c, x, y, w, h, kar); const cit = Y => { for (let X = x + 2; X <= x + w - 1; X += 16.3) { if (Y > y + 9 && Math.abs(X - x) < 1) continue; kut(c, yatay(c, X - 1.2, X + 1.2, acik(D, 0.25), koyu(D, 0.3)), X - 1.2, Y - 11, 2.4, 12); oval(c, "rgba(22,20,44,.2)", X + 3, Y + 0.6, 4, 1); if (kar) oval(c, "#fff", X, Y - 11, 1.8, 0.9); } for (const q of [-8.6, -4.4]) { kut(c, acik(D, 0.12), x + 1, Y + q, w - 2, 1.5); kut(c, koyu(D, 0.3), x + 1, Y + q + 1.5, w - 2, 0.5); } };
  cit(y + 2);
  const puta = (X, Y, k) => { oval(c, "rgba(22,20,44,.24)", X + 7 * k, Y, 12 * k, 2.4 * k); for (const [a, b] of [[-7, 0], [7, 0]]) cizgi(c, D, 2 * k, [X + a * k, Y + b], [X + a * 0.4 * k, Y - 27 * k]); cizgi(c, D, 1.8 * k, [X - 6 * k, Y - 14 * k], [X + 6 * k, Y - 14 * k]); c.beginPath(); c.moveTo(X, Y - 31 * k); c.bezierCurveTo(X + 10 * k, Y - 30 * k, X + 9 * k, Y - 13 * k, X, Y - 8 * k); c.bezierCurveTo(X - 9 * k, Y - 13 * k, X - 10 * k, Y - 30 * k, X, Y - 31 * k); c.closePath(); c.fillStyle = yatay(c, X - 9 * k, X + 9 * k, "#c98f52", [0.4, "#a86c36"], [1, "#6a3e1e"]); c.fill(); c.strokeStyle = "#e9d8ae"; c.lineWidth = 0.9 * k; c.stroke(); oval(c, "#e9d8ae", X, Y - 21 * k, 3.6 * k, 3.8 * k); oval(c, "#a8322c", X, Y - 21 * k, 2.2 * k, 2.4 * k); for (const [a, b] of [[1.4, -24], [-3, -17]]) { cizgi(c, "#e8dcc0", 0.7 * k, [X + a * k, Y + b * k], [X + (a - 9) * k, Y + (b - 1.4) * k]); cizgi(c, "#b0302c", 1.3 * k, [X + (a - 7) * k, Y + (b - 1.2) * k], [X + (a - 9) * k, Y + (b - 1.4) * k]); } };
  puta(x + w * 0.79, y + h * 0.62, 1); puta(x + w * 0.9, y + h * 0.78, 1.12);
  { const X = x + w * 0.115, Y = y + h * 0.72; oval(c, "rgba(22,20,44,.24)", X + 8, Y, 13, 2.6); kut(c, yatay(c, X - 1.7, X + 1.7, acik(D, 0.2), koyu(D, 0.3)), X - 1.7, Y - 38, 3.4, 38); cizgi(c, D, 2.6, [X - 14, Y - 27], [X + 14, Y - 27]); c.fillStyle = yatay(c, X - 8, X + 8, "#e2c680", [0.5, "#c9a45a"], [1, "#8a6a30"]); c.beginPath(); c.roundRect(X - 7.4, Y - 31, 14.8, 21, 5); c.fill(); oval(c, "#d8b870", X, Y - 36, 5, 5.6); for (const q of [-26, -20, -14]) cizgi(c, "#7a4e24", 0.9, [X - 7.4, Y + q], [X + 7.4, Y + q]); oval(c, "#7a2a22", X - 13, Y - 24, 5, 6.4); oval(c, "#d8a83e", X - 13, Y - 24, 1.5, 1.7); }
  { const X = x + w * 0.52, Y = y + h * 0.4; oval(c, "rgba(22,20,44,.2)", X + 20, Y, 24, 2.4); for (const a of [0, 34]) kut(c, yatay(c, X + a - 1.3, X + a + 1.3, acik(D, 0.2), koyu(D, 0.3)), X + a - 1.3, Y - 26, 2.6, 26); kut(c, D, X - 3, Y - 24, 40, 1.9); for (let i = 0; i < 5; i++) { const q = X + 3.4 + i * 6.8; c.strokeStyle = i % 2 ? "#7a2a22" : "#4a2a18"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(q, Y - 23); c.quadraticCurveTo(q + 6, Y - 14, q, Y - 5); c.stroke(); cizgi(c, "#e8dcc0", 0.5, [q, Y - 23], [q, Y - 5]); } }
  return () => cit(y + h - 1);
}

// ---------- dış avlu
function avlu(c, p, s) {
  const { x, y, w, h } = p, kar = s === "kis", mv = mvs(s); doseme(c, x - 166, y - 20, w + 188, h + 22, kar ? "#dcdad2" : "#cdbd98", 5, { kar }); for (const [a, b, d, e] of [[545, y - 20, 30, h + 24]]) doseme(c, a, b, d, e, kar ? "#e4e1d6" : "#e2d5b4", 9, { sira: 9.4, en: 17 }); for (const X of [543.6, 574.4]) { cizgi(c, kar ? "#ffffff" : "#efe6cc", 2, [X, y - 20], [X, y + h]); cizgi(c, "rgba(70,50,34,.4)", 0.6, [X + 1.2, y - 20], [X + 1.2, y + h]); }
  if (!kar) for (let i = 0; i < 60; i++) { const X = x - 160 + rs(i * 3) * (w + 170), Y = y - 10 + rs(i * 7) * h; for (const q of [-1, 0, 1]) cizgi(c, s === "guz" ? "#8f8444" : "#6f9148", 0.8, [X + q, Y], [X + q * 2.2, Y - 3.4]); }
  const cimS = kar ? "#eef3f7" : s === "guz" ? "#a4954e" : "#8aa856", ot = (X, Y, a, b) => { oval(c, koyu(cimS, 0.16), X, Y + 1, a, b); oval(c, cimS, X, Y, a, b); if (!kar) for (let i = 0; i < a * b / 9; i++) { const q = rs(i * 3 + X) * TAU, r = Math.sqrt(rs(i * 7 + Y)) * 0.92, fx = X + Math.cos(q) * r * a, fy = Y + Math.sin(q) * r * b; cizgi(c, i % 2 ? "rgba(214,226,146,.7)" : "rgba(52,84,40,.5)", 0.7, [fx, fy], [fx + rs(i) * 1.6 - 0.8, fy - 2.6]); } };
  // sur dibinde çimen ve çiçek kuşağı
  for (const [a, b, n] of [[214, 508, 1], [612, 940, 2]]) { const g = b - a; cim(c, a, 579, g, 16, mv, 31 + n, 2.4); cizgi(c, kar ? "#fff" : "#efe6cc", 1.8, [a, 579], [b, 579]); if (!kar) for (let i = 0; i < g / 9; i++) { const X = a + 5 + i * 9, Y = 584 + rs(i * 3 + n) * 5; oval(c, "#4a7236", X, Y, 3.4, 2.6); oval(c, ["#d8324a", "#f2e9dc", "#e8a83c", "#b46ab0"][i * 5 % 4], X + rs(i) * 2 - 1, Y - 2, 1.3, 1.2); } }
  const seki = (X, Y, h, i) => { oval(c, "rgba(22,24,44,.2)", X + 9, Y + 3, 27, 9); oval(c, "#b3a486", X, Y + 2.4, 21, 8.6); oval(c, kar ? "#f4f7fa" : "#e4d9bd", X, Y - 0.4, 21, 8.4); ot(X, Y - 0.6, 16.6, 6); for (let k = 0; k < 14; k++) { const q = k / 14 * TAU; cizgi(c, "rgba(90,70,46,.4)", 0.6, [X + Math.cos(q) * 17, Y - 0.6 + Math.sin(q) * 6.4], [X + Math.cos(q) * 21, Y - 0.4 + Math.sin(q) * 8.4]); } agac(c, X, Y + 1, h, mv, i); };
  const kisi1 = (X, Y, o, S = 19) => person(c, X, Y, S, { act: "stand", t: 1.3 + X, kal: 1, seed: X, ...o });
  return [[528, () => { const S = 38; doseme(c, 664, 520, 54, 15, kar ? "#e8e4da" : "#ddd2b6", 21, { kar }); cesme(c, 690, 526, S, { kar }); kut(c, kar ? "#dbe8f0" : "#6fb0ba", 679, 519.8, 22, 3); cesmeOn(c, { tekne: [679, 701, 519.4, 527], s: S, T: "#ddd0b0" }, kar); kisi1(712, 534, { robe: "#4a6a7a", trim: "#d8c8a0", hat: "yasmak", sade: true, dir: -1, yuk: "testi", act: "carry", beard: null, biyik: null }, 18); }],
    [500, () => seki(411, 499, 74, 3)], [563, () => seki(740, 560, 74, 6)],
    [566, () => {   // tüccarın tezgâhı: çizgili gölgelik, sandık ve kumaş topları
      const X = 628, Y = 566; oval(c, "rgba(22,20,44,.2)", X + 8, Y + 1, 32, 6); for (const [a, b] of [[-24, -9], [24, -9]]) kut(c, "#7a5230", X + a - 0.8, Y + b - 31, 1.6, 31); kisi1(X + 3, Y - 7, { robe: "#5a3a6a", trim: "#d8b25a", hat: "sarik", beard: "#4a3020", beardLen: 0.7, dir: 1, sade: true }, 18); cokgen(c, "#b9a88a", [[X - 24, Y - 9], [X + 24, Y - 9], [X + 24, Y - 2], [X - 24, Y - 2]]); kut(c, dusey(c, Y - 9, Y - 1, "#9a6a3e", "#6a4426"), X - 24, Y - 9, 48, 8); kut(c, "#c9985c", X - 25, Y - 10.4, 50, 2);
      ["#a8322c", "#2f5f8a", "#d8a83e", "#4a7a4e", "#8a4a7a", "#d8d0bc"].forEach((r, i) => { const x = X - 21 + i * 7.2; kut(c, dusey(c, Y - 16, Y - 10, acik(r, 0.2), koyu(r, 0.2)), x, Y - 15.6, 6.2, 5.4); oval(c, acik(r, 0.34), x + 3.1, Y - 15.4, 3.1, 1.2); });
      for (const [a, b] of [[-27, 1], [27, 1]]) kut(c, "#8a5e38", X + a - 0.9, Y + b - 33, 1.8, 33); for (let i = 0; i < 8; i++) { const a = X - 29 + i * 7.25; cokgen(c, i % 2 ? "#efe6cc" : "#b0402e", [[a + 3, Y - 44], [a + 10.2 - (i > 5 ? 2 : 0), Y - 44], [a + 7.25, Y - 32], [a, Y - 32]]); c.fillStyle = i % 2 ? "#e2d6b4" : "#94301f"; c.beginPath(); c.moveTo(a, Y - 32); c.quadraticCurveTo(a + 3.6, Y - 27.4, a + 7.25, Y - 32); c.fill(); } }],
    [592, () => { c.save(); kagni(c, 424, 572, 9.4, 1, { yuk: "cuval", dur: true, dir: -1 }); c.restore(); }],
    [545, () => { oval(c, "rgba(22,20,44,.2)", 500, 559, 20, 3); for (const a of [482, 508]) kut(c, "#7a5230", a, 544, 1.8, 15); kut(c, "#8f6238", 480, 545, 32, 1.8); flatHorse(c, 497, 564, 25, 3, { ...siradan(6), tack: true, dir: -1 }); }],
    [426, () => { for (const d of [-1, 1]) nobetci(c, 365 + d * 21, 426, d); }]];
}
// kapıda duran muhafız: börk, kaftan, mızrak
const nobetci = (c, x, y, d) => { oval(c, "rgba(22,20,44,.22)", x + 3, y, 5, 1.4); person(c, x, y, 19.5, { act: "stand", t: 1, kal: 1, sade: true, seed: x, robe: d < 0 ? "#7a1f2b" : "#2f4f7a", trim: "#d8b25a", inner: "#efe4cc", hat: "bork", beard: "#2f1e12", beardLen: 0.3, dir: -d, armTo: [0.24, -0.62] }); const X = x - d * 0.24 * 19.5; cizgi(c, "#6a4426", 1, [X, y + 0.4], [X, y - 25]); cokgen(c, "#dfe4e8", [[X - 1.1, y - 25], [X, y - 30], [X + 1.1, y - 25]]); };

// ---------- surların dışı
function disari(c, s, x0, y0, W, H, B) {
  const kar = s === "kis", mv = mvs(s), R = KIR[s], x1 = x0 + W, y1 = y0 + H, ust1 = Math.min(0, y0); cim(c, x0 - 4, Math.min(y0, 20) - 4, W + 8, H + 12, mv, 2);
  if (y0 < -60) {   // yukarıda gök, dağ ve yamaçtaki kasaba
    const g = -y0, yer = 6, tepe = y0 + g * 0.26; kut(c, dusey(c, y0, yer - g * 0.4, "#7fb6d8", "#dcecf0"), x0 - 4, y0 - 4, W + 8, g + 4); if (g > 110) { bulutTek(c, 0, x0 + W * 0.2, y0 + g * 0.16, 130, 0.9); bulutTek(c, 2, x0 + W * 0.74, y0 + g * 0.12, 170, 0.9); }
    const cam = []; kasaba(c, { x0: x0 - 4, x1: x1 + 4, y: yer, tepe, ev: clamp(g * 0.3, 34, 52), sira: g > 150 ? 4 : 3, cami: x0 + W * 0.79, s, isik: false, toh: 3 }, cam); for (const [a, b, d, e] of cam) PEN.push(["sehir", a, b, d, e]);
  }
  for (let i = 0; i < W / 30; i++) { const X = x0 + (i + rs(i * 3)) * 30, Y = 31 + rs(i * 7) * 11, h = 46 + rs(i * 5) * 34; if (Y - h < y0 - h * 0.4 || rs(i * 11) < 0.24) continue; rs(i * 13) > 0.45 ? agac(c, X, Y, h * 0.92, mv, i) : selvi(c, X, Y, h * 1.08, mv, i); }   // duvarın ardındaki ağaçlar
  // aşağıda yol: ana kapıdan çayıra, oradan kasabaya
  const yr = kar ? "#e9e5d8" : s === "guz" ? "#d2b684" : "#dcc494"; if (y1 > B + 6) { yol(c, [[560, B - 6], [561, B + 40], [548, B + 74], [520, B + 130], [498, Math.max(B + 200, y1 + 30)]], 26, yr, kar); }
  YOLU.length = 0; if (y1 > B + 70) { YOLU.push(...yol(c, [[x0 - 30, B + 82], [x0 + W * 0.2, B + 66], [380, B + 82], [552, B + 72], [740, B + 84], [x1 - W * 0.14, B + 68], [x1 + 30, B + 84]], 17, yr, kar)); }
  const L = [], ek = (Y, f) => L.push([Y, f]), agc = (X, Y, h, t, i) => ek(Y, () => { oval(c, "rgba(22,24,44,.16)", X + h * 0.16, Y, h * (t ? 0.32 : 0.16), h * 0.07); t ? agac(c, X, Y, h, mv, i) : selvi(c, X, Y, h, mv, i); });
  if (y1 > B + 30) for (let i = 0; i < 26; i++) { const X = x0 + rs(i * 3 + 5) * W, Y = B + 34 + rs(i * 7 + 2) * 26; if (Math.abs(X - 560) < 60 || L.some(q => Math.abs(q[2] - X) < 26)) continue; const h = 40 + rs(i * 5) * 26, t = rs(i * 11) > 0.42; agc(X, Y, h, t, i); L[L.length - 1][2] = X; }
  if (y1 > B + 120) for (let r = 0; B + 156 + r * 66 < y1 + 70; r++) { const Y = B + 156 + r * 66; for (let i = 0, X = x0 - 30 - rs(r * 5) * 30; X < x1 + 20; i++) { const w = 66 + rs(i * 7 + r * 11) * 20, yx = 498 + (B + 200 - Y) * 0.31; if (Math.abs(X + w / 2 - yx) < w * 0.5 + 24) { X = yx + 26; if (rs(i) > 2) break; const q = X; X = q; } const z = rs(i * 13 + r * 17), id = i * 7 + r * 31 + 3, X2 = X; if (z < 0.14) { agc(X2 + 20, Y, 60, 1, id); X += 42; } else if (z < 0.24) { agc(X2 + 12, Y, 70, 0, id); agc(X2 + 27, Y + 2, 58, 0, id + 1); X += 40; } else { ek(Y, () => { oval(c, "rgba(22,24,44,.14)", X2 + w * 0.6, Y, w * 0.62, 5); ev(c, X2, Y, w, w * 0.78, { toh: id, kar, mv, cam: (a, b, d, e, k) => { if (rs(id * 17 + k * 5) > 0.6) PEN.push(["sehir", a, b, d, e]); } }); }); X += w * (1.14 + rs(id) * 0.2); } } }
  L.sort((a, b) => a[0] - b[0]); return () => { for (const q of L) q[1](); };
}

// ---------- bütün duran resim; c harita birimlerine ölçekli gelir. s: "kis" | "bahar" | "yaz" | "guz"
export function sarayPlan(c, s, x0, y0, W, H) {
  const kar = s === "kis", mv = mvs(s), B = 618; T0 = c.getTransform(); PEN.length = 0; DUMAN.length = 0; c.save(); c.lineJoin = c.lineCap = "round"; const onde = disari(c, s, x0, y0, W, H, B);
  // avluların zemini
  kut(c, kar ? "#e2e0d8" : "#d2c19a", 40, 46, 920, 566); doseme(c, 46, 48, 530, 372, kar ? "#e0ded6" : "#d8c9a6", 2, { kar }); cim(c, 584, 46, 372, 384, mv, 5, 1.1); cim(c, 46, 420, 176, 180, mv, 8, 1.3); doseme(c, 578, 46, 24, 396, kar ? "#e4e1d6" : "#ddcfab", 6, { kar }); doseme(c, 602, 230, 354, 32, kar ? "#e4e1d6" : "#ddcfab", 7, { kar }); surOn(c, 40, 960, 47, 26, kar, 2);
  const ON = avlu(c, PLACES.avlu, s); bahce(c, PLACES.bahce, s); const citOn = talim(c, PLACES.talim, s);
  for (const [x, y, h, i] of [[600, 262, 58, 1], [948, 250, 60, 4], [602, 96, 66, 2]]) { oval(c, "rgba(22,24,44,.16)", x + 10, y, 12, 4); selvi(c, x, y, h, mv, i); }
  if (!kar) for (let i = 0; i < 14; i++) { const x = 96 + (i % 7) * 9, y = 560 + (i / 7 | 0) * 11; if (i % 7 === 0) { kut(c, "#efe6cc", x - 7, y - 4.4, 68, 8.6); kut(c, "#6e4e34", x - 6, y - 3.4, 66, 6.6); } oval(c, i % 2 ? "#4f7a3a" : "#6f9246", x, y - 0.4, 3.2, 2.6); oval(c, ["#b46ab0", "#f0e2c0", "#e0b84a"][i % 3], x, y - 2.2, 1.3, 1.2); }   // şifahanenin ot bahçesi
  const L = []; for (const id in YER) { const [x, y, e] = YER[id]; L.push([y, () => koy(c, id, x, y, e, mv, YAPI[id])]); } L.push([192, () => surYan(c, 571, 46, 196, kar)], [403, () => surYan(c, 571, 214, 412, kar)], [214.5, () => koy(c, null, 554, 214, 0, mv, yanKapi)], [418, () => { surOn(c, 46, 346, 418, 22, kar, 4); surOn(c, 384, 577, 418, 22, kar, 5); koy(c, null, 342, 420, 0, mv, icKapi); }], [430, citOn], ...ON);
  L.sort((a, b) => a[0] - b[0]); for (const q of L) q[1]();
  // dış surlar, köşe burçları, ana kapı
  for (const x of [40, 960]) surYan(c, x, 44, 598, kar); burc(c, 40, 54, mv); burc(c, 960, 54, mv); surOn(c, 40, 960, B, 24, kar, 7); for (const [x, y] of [[40, B + 2], [960, B + 2]]) burc(c, x, y, mv, 16, 38); koy(c, null, 560 - 42 * 0.72, B + 3, 0, mv, c => anaKapi(c, true), 0.72); for (const d of [-1, 1]) nobetci(c, 560 + d * 38, B + 8, d); onde(); c.restore();
}

// ---------- sonradan açılan yapılar (vaults.js): kilitliyken karanlık durur. Resim saklanır, her karede yalnız basılır
const GIZLI = {   // [solu, üstü, eni, boyu] ve çizimi; (0, 0) ön duvarın dibi
  hazine: [[-40, -58, 214, 68], -1, () => { golge(0, 0, 144, 22, 18); duvar(0, 0, 144, 22, 19, c => { kapi(c, 22, 0, 10, 14, { demir: 1, cerceve: false }); for (const q of [52, 78, 104, 128]) pen(c, q, -8, 4.6, 6); }, c => pen(c, 11, -8, 4.6, 6), { renk: "#cdbf9e", toh: 3 }); ust(-1, -1, 146, 24, 19); for (let i = 0; i < 4; i++) kubbe(18 + i * 36, 11, 19, 12, { kasnak: 2.4, al: 0.3, pen: 3 }); }],
  gozlemevi: [[-34, -88, 72, 98], 0, () => { golge(-17, -4, 32, 14, 34); kule(0, 0, 0, 18, 38, { sira: 4.4 }); halka(0, 0, 41, 20, 3); on(0, 0, c => { for (const a of [-0.56, 0, 0.5]) pen(c, a * 18, -15, 5, 10); }); kubbe(0, 0, 41, 18, { kasnak: 5, al: 0.36 }); on(0, 0, c => { cokgen(c, "#161c2a", [[2, -65], [6.4, -64], [10.6, -50], [6, -49]]); cizgi(c, "#dcb050", 0.7, [2, -65], [6, -49]); }); }],
  mahzen: [[-52, -40, 112, 54], 0, () => on(0, 0, c => { oval(c, "rgba(22,20,44,.2)", 7, 1, 46, 12); oval(c, "#8c7a5a", 0, -3, 43, 12.6); oval(c, "#a8966f", 0, -5, 41, 11.6); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; oval(c, i % 2 ? "#cfc09a" : "#b8a880", Math.cos(a) * 40, -5 + Math.sin(a) * 11.2, 3.4, 2.1); }
    tasDuvar(c, -20, -25, 40, 24, "#cdbd98", 4, 5, { derz: 0.2 }); kirp(c, () => kemerYol(c, -11, 11, -20, -12, -1), () => { kut(c, dusey(c, -20, 0, "#0e0808", "#3a2a1c"), -11, -20, 22, 20); for (let i = 0; i < 4; i++) kut(c, koyu("#b8a67e", 0.12 + i * 0.16), -9 + i, -3 - i * 3, 18 - i * 2, 2.4); }); kemerTas(c, -11, 11, -20, -12, 2.6, 11, "#efe4ca", "#b0553f"); cati(c, -23, 23, -24, 6, { gir: 0, b: 3.8, kar: G.kar }); })],
};
const gizliKat = new Map();
export function gizliYapi(c, id, x, y, mevsim, acik1) {
  const [[a, b, w, h], e, f] = GIZLI[id], T = c.getTransform(), q = Math.min(3, Math.max(0.5, Math.round(Math.abs(T.a) * 4) / 4)), key = [id, mevsim, acik1, q].join("|"); let cv = gizliKat.get(key);
  if (!cv) { if (gizliKat.size > 12) gizliKat.clear(); cv = document.createElement("canvas"); cv.width = Math.ceil(w * q); cv.height = Math.ceil(h * q); const g = cv.getContext("2d"); g.scale(q, q); g.translate(-a, -b); g.lineJoin = g.lineCap = "round"; basla(g, e, mvs(mevsim)); f(); if (!acik1) { g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(24,16,26,.84)"; g.fillRect(a, b, w, h); } gizliKat.set(key, cv); }
  c.drawImage(cv, x + a, y + b, w, h);
}
