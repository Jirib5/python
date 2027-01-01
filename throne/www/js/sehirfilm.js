// sehirfilm.js (2.71): yılların aktığı filmde görülen İstanbul. Galata yamacından, Haliç'in öte yakasına bakılır: solda Topkapı ve Ayasofya, ortada Süleymaniye,
// sağda dördüncü tepe; eteklerde evler, kıyıda sur. Padişahın yaptırdığı her eser kendi yerinde belirir: Haliç köprüsü suyun üstünden bize uzanır, su kemeri iki tepeyi bağlar.
// sehirSahne(c, w, h, t, yapi, o): yapi eser adları · o.kis 0–1 (arası: mevsim geçişi) · o.guz 0–1 sonbahar ışığı · o.kay: kameranın yatay yeri (dik ekranda) · o.iki: öteki mevsimin resmi de ilk karede hazırlanır
// mevsimAk(s, yil): s saniyede akan yılların { kis, guz } hâli; yil bir yılın saniyesi (eksi verilirse zaman geri akar)
import { sahne, tabaka, FW, FH, TAU } from "./filmkit.js";
import { KIR, uzakSirt, yamac, deniz, denizCanli } from "./acikart.js";
import { kut, oval, cokgen, cizgi, dusey, yatay, koyu, acik, kat, rs, isik, gok, selvi, agac, kubbe, minare, tasDuvar, kemerYol, kemerTas, cati, siva, bulutCiz } from "./mimari.js";
import { ev } from "./evler.js";
import { cami, selatin } from "./cami.js";
import { selimiye, suKemeri } from "./eserart.js";
import { ayasofya } from "./filmsaray.js";
import { kadirga, kalyon, kayik } from "./gemi.js";
import { person } from "./life.js";

const SU = 560, can = (x, m, s, d = 0) => Math.exp(-((Math.max(0, Math.abs(x - m) - d) / s) ** 2)), TAS = "#ddd0b4";
const TEP = x => 548 - 118 * can(x, 140, 175) - 172 * can(x, 612, 88, 88) - 140 * can(x, 1012, 80, 80) - 46 * can(x, 380, 120) - 6 * Math.sin(x * 0.024) - 3 * Math.sin(x * 0.071);
const pen = (c, x, y, w, h, r = "#3b3734") => { c.fillStyle = r; kemerYol(c, x - w / 2, x + w / 2, y - h, y - h * 0.66, y); c.fill(); };
const govde = (c, x, y, w, h, r = TAS, sira = 5) => { tasDuvar(c, x, y - h, w, h, r, sira, x | 0); kut(c, yatay(c, x, x + w, "rgba(255,240,206,.26)", [0.5, "rgba(80,50,30,0)"], [1, "rgba(60,36,30,.3)"]), x, y - h, w, h); };

export function mevsimAk(s, yil = 2.3) { const a = s / Math.abs(yil) * TAU * Math.sign(yil), k = 0.5 - 0.5 * Math.cos(a), q = Math.max(0, Math.min(1, (k - 0.34) / 0.36)); return { kis: q * q * (3 - 2 * q), guz: Math.max(0, Math.sin(a)) * (1 - q) }; }

// ---------- eserler: her biri kendi yerinde (tabanı y'de)
const ESER = {
  kemer(c, k) { suKemeri(c, 694, 920, 422, x => TEP(x) + 12, { k: 24, sira: 4, kar: k }); },
  cami(c, k) { selimiye(c, 1012, TEP(1012) + 22, 168, { kar: k }); },
  carsi(c, k) {   // kapalı çarşı: üç sıra kurşun kubbe, kemerli kapı, önünde dükkân gözleri
    const x = 352, w = 158, y = 524; for (let r = 0; r < 3; r++) { const n = 9 - r, e = (w - r * 8) / n, Y = y - 44 - (r ? 7 * r + 2 : 0); for (let i = 0; i < n; i++) if (r) kubbe(c, x + r * 4 + (i + 0.5) * e, Y, e * 0.48, { y: 0.66, kasnak: 3, kar: k, alem: false, ince: 5 }); } for (let i = 0; i < 9; i++) kubbe(c, x + (i + 0.5) * w / 9, y - 40, w / 9 * 0.48, { y: 0.66, kasnak: 3, kar: k, alem: false, ince: 5 });
    govde(c, x, y, w, 38); kut(c, acik(TAS, 0.4), x - 3, y - 41, w + 6, 4); for (let i = 0; i < 12; i++) if (i !== 5 && i !== 6) { pen(c, x + 8 + i * 12.9, y - 24, 5, 8, "#4a4642"); pen(c, x + 8 + i * 12.9, y, 9.4, 16, "#2e2019"); kut(c, "#8a5a34", x + 3.6 + i * 12.9, y - 17, 9, 2); } govde(c, x + w / 2 - 14, y, 28, 48, acik(TAS, 0.2)); kut(c, acik(TAS, 0.5), x + w / 2 - 16, y - 51, 32, 4); pen(c, x + w / 2, y, 16, 34, "#3a2418"); kemerTas(c, x + w / 2 - 8, x + w / 2 + 8, y - 34, y - 22, 3, 9);
  },
  medrese(c, k) {   // avlulu medrese: hücre kubbeleri, bacalar, ortada dershane
    const x = 526, w = 126, y = 520, e = w / 9; for (let i = 0; i < 9; i++) { if (i % 2) { kut(c, "#cfc1a4", x + i * e - 2, y - 46, 4, 12); kubbe(c, x + i * e, y - 45, 3, { alem: false, y: 1, kar: k }); } kubbe(c, x + (i + 0.5) * e, y - 30, e * 0.47, { y: 0.7, kar: k, alem: false, ince: 5 }); }
    govde(c, x, y, w, 30); kut(c, acik(TAS, 0.4), x - 2, y - 32, w + 4, 3.4); for (let i = 0; i < 9; i++) if (i !== 4) pen(c, x + (i + 0.5) * e, y - 7, 5.4, 13, "#47423e"); const m = x + w / 2; kubbe(c, m, y - 50, 20, { kasnak: 7, y: 0.86, kar: k }); govde(c, m - 20, y, 40, 46, acik(TAS, 0.16)); kut(c, acik(TAS, 0.5), m - 22, y - 49, 44, 4); for (const d of [-13, 13]) pen(c, m + d, y - 28, 5, 10, "#47423e"); pen(c, m, y, 15, 32, "#3a2418"); kemerTas(c, m - 7.5, m + 7.5, y - 32, y - 20, 2.8, 9, "#efe4ca", "#b0584a");
  },
  sifahane(c, k) {   // darüşşifa: iki avlu, büyük kubbeli hasta koğuşu
    const x = 676, w = 124, y = 526; for (const [q, r] of [[0.16, 13], [0.84, 13], [0.35, 9], [0.65, 9]]) kubbe(c, x + w * q, y - 32, r, { kasnak: 4, y: 0.8, kar: k, alem: r > 10 }); kubbe(c, x + w / 2, y - 42, 24, { kasnak: 8, y: 0.84, kar: k }); govde(c, x + w / 2 - 25, y, 50, 40, "#e6dcc4"); govde(c, x, y, w, 31, "#e2d7bd"); kut(c, acik(TAS, 0.5), x - 2, y - 33, w + 4, 3.4);
    for (let i = 0; i < 9; i++) if (i !== 4) { pen(c, x + 10 + i * 13, y - 18, 5, 7, "#4c5a58"); pen(c, x + 10 + i * 13, y - 4, 6, 10, "#3f4a4a"); } pen(c, x + w / 2, y, 14, 25, "#3a2418"); for (const d of [-1, 1]) selvi(c, x + w / 2 + d * 74, y + 4, 44, k ? "kis" : "", 5 + d);
  },
  kisla(c, k) {   // yeniçeri odaları: iki katlı uzun koğuşlar, ortada cümle kapısı
    const x = 1004, w = 168, y = 528; cati(c, x + 14, x + w - 14, y - 62, 15, { gir: 14, kar: k, b: 3 }); kut(c, koyu(TAS, 0.14), x + 18, y - 62, w - 36, 12); govde(c, x, y, w, 25); siva(c, x, y - 46, w, 22, "#e8dcc2", 2, 5); kut(c, "#7a5232", x, y - 25.500, w, 2); for (let i = 0; i < 15; i++) if (i !== 7) { kut(c, "#4a3626", x + 5 + i * 11, y - 41, 5, 11); pen(c, x + 7.5 + i * 11, y, 7, 16, "#33241c"); }
    cati(c, x - 5, x + w + 5, y - 44, 17, { gir: 17, kar: k, b: 3 }); const m = x + w / 2; govde(c, m - 16, y, 32, 56, acik(TAS, 0.16)); kut(c, acik(TAS, 0.5), m - 18, y - 59, 36, 4); kubbe(c, m, y - 59, 14, { kasnak: 4, y: 0.8, kar: k }); pen(c, m, y, 17, 36, "#2e1c14"); kemerTas(c, m - 8.5, m + 8.5, y - 36, y - 23, 3, 11, "#efe4ca", "#a8483a");
  },
  kosk(c, k) {   // sahil köşkü: mermer rıhtım üstünde sütunlu, geniş saçaklı yazlık
    const x = 268, y = SU + 7; kut(c, dusey(c, y - 15, y, "#e9e0cc", "#a89c84"), x - 46, y - 15, 92, 16); for (let i = 0; i < 6; i++) { pen(c, x - 37 + i * 15, y + 1, 8, 9, "#4a5a60"); } kut(c, "#f0e8d6", x - 49, y - 18, 98, 4); kut(c, dusey(c, y - 50, y - 18, "#8f2e34", "#6e2028"), x - 38, y - 50, 76, 32); for (let i = 0; i < 7; i++) { pen(c, x - 32 + i * 10.6, y - 21, 7, 23, "#efe2b8"); pen(c, x - 32 + i * 10.6, y - 21, 5, 21, "#3c4a50"); } for (let i = 0; i < 9; i++) kut(c, yatay(c, x - 45 + i * 11, x - 42 + i * 11, "#ffffff", "#a89c88"), x - 45 + i * 11, y - 50, 2.4, 32);
    cokgen(c, "#4a3222", [[x - 58, y - 50], [x + 58, y - 50], [x + 47, y - 55], [x - 47, y - 55]]); kut(c, "#d8ac48", x - 58, y - 52, 116, 2.4); cokgen(c, k ? "#eef3f8" : yatay(c, x - 58, x + 58, "#a9b3be", [0.45, "#7f8a97"], [1, "#5c6672"]), [[x - 58, y - 52], [x + 58, y - 52], [x + 18, y - 70], [x - 18, y - 70]]); kubbe(c, x, y - 70, 17, { kasnak: 5, y: 0.8, kar: k });
  },
  tersane(c, k) {   // kıyıda yan yana kemerli gözler; içlerinde kızakta tekneler
    const n = 6, e = 35, x = 640, y = SU + 3; for (let i = 0; i < n; i++) { const X = x + i * e; kut(c, "#d6c7a2", X, y - 34, e, 34); c.fillStyle = dusey(c, y - 32, y, "#1f1612", "#4a3626"); kemerYol(c, X + 4, X + e - 4, y - 32, y - 16, y); c.fill(); kemerTas(c, X + 4, X + e - 4, y - 32, y - 16, 2.6, 11, "#e6d9b8", "#b9a47c"); if (i % 3 !== 1) { const m = X + e / 2; c.fillStyle = "#7a4e2c"; c.beginPath(); c.moveTo(m - 10, y - 15); c.quadraticCurveTo(m - 9, y - 2, m, y - 1.500); c.quadraticCurveTo(m + 9, y - 2, m + 10, y - 15); c.quadraticCurveTo(m, y - 11, m - 10, y - 15); c.fill(); cizgi(c, "#a8302c", 1.2, [m - 10, y - 14], [m + 10, y - 14]); } cati(c, X - 1, X + e + 1, y - 32, 17, { gir: e * 0.45, b: 3, kar: k }); }
    for (let i = 0; i < n * 2; i++) kut(c, "#6a4a2c", x + 6 + i * e / 2, y, 2.4, 9);
  },
  kule(c, k) {   // denizdeki kayanın üstünde fener kulesi
    const x = 92, y = 692; for (const [a, b, q, r] of [[-46, 6, 26, "#6d665c"], [44, 8, 24, "#5e574f"], [-20, 12, 32, "#7d7568"], [22, 14, 30, "#6f685c"], [0, 2, 40, "#8a8172"]]) { oval(c, "rgba(236,246,250,.5)", x + a, y + b + 6, q * 1.25, 5); cokgen(c, yatay(c, x + a - q, x + a + q, acik(r, 0.2), koyu(r, 0.3)), [[x + a - q, y + b + 5], [x + a - q * 0.72, y + b - q * 0.3], [x + a - q * 0.1, y + b - q * 0.52], [x + a + q * 0.6, y + b - q * 0.34], [x + a + q, y + b + 5]]); }
    const g = (w, r = "#d9ccb0") => yatay(c, x - w, x + w, acik(r, 0.4), [0.5, r], [1, koyu(r, 0.4)]); cokgen(c, g(21), [[x - 23, y], [x - 19, y - 90], [x + 19, y - 90], [x + 23, y]]); for (let i = 1; i < 13; i++) cizgi(c, "rgba(90,66,44,.28)", 0.9, [x - 23 + i * 0.3, y - i * 7], [x + 23 - i * 0.3, y - i * 7]); for (const [a, b] of [[-4, 30], [6, 54], [-3, 76]]) pen(c, x + a, y - b, 5, 11); pen(c, x, y, 11, 20, "#3a2418"); kut(c, g(27, "#cbbd9e"), x - 27, y - 98, 54, 9); for (let i = 0; i < 9; i++) kut(c, "#cbbd9e", x - 27 + i * 6.2, y - 104, 3.8, 6); kut(c, g(13), x - 13, y - 124, 26, 26); kut(c, "#3a2418", x - 9, y - 120, 18, 18); cokgen(c, k ? "#f0f5f9" : yatay(c, x - 18, x + 18, "#a3adb8", [0.5, "#76818d"], [1, "#525c68"]), [[x - 18, y - 123], [x, y - 148], [x + 18, y - 123]]); cizgi(c, "#d8ac48", 2, [x, y - 146], [x, y - 156]);
  },
};
// ---------- Haliç köprüsü: şehir kıyısından (uzak) bizim yakaya (yakın) iner; aynı kaçışla küçülen dokuz göz
const KA = [866, 561], KB = [1246, 752], KH = 74, kq = u => 1 / (4 - 3 * u), kn = (u, h, yan = 0) => { const q = kq(u), s = (q - 0.25) / 0.75; return [KA[0] + (KB[0] - KA[0]) * s + yan * 34 * q, KA[1] + (KB[1] - KA[1]) * s - h * KH * q - yan * 5 * q]; };
function kopru(c, kar) {
  const N = 9, U = Array.from({ length: 61 }, (_, i) => i / 60), goz = (i, kay = 0) => { const a = (i + 0.13) / N + kay, b = (i + 0.87) / N + kay, L = [kn(a, 0)]; for (let j = 0; j <= 16; j++) { const v = j / 16, m = 1 - Math.abs(v * 2 - 1), h = 0.3 + 0.44 * Math.pow(Math.sin(m * Math.PI / 2), 0.8) * (0.9 + 0.1 * m); L.push(kn(a + (b - a) * v, h)); } L.push(kn(b, 0)); return L; }, cz = L => { L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
  // suya düşen gölgesi
  c.fillStyle = "rgba(14,34,48,.2)"; c.beginPath(); cz([kn(0, 0), ...U.map(u => kn(u, 0)), ...U.slice().reverse().map(u => { const p = kn(u, 0); return [p[0] - 12 * kq(u), p[1] + 22 * kq(u)]; })]); c.fill();
  // arka korkuluk ve yol
  cokgen(c, koyu(TAS, 0.12), [...U.map(u => kn(u, 1.1, 1)), ...U.slice().reverse().map(u => kn(u, 1, 1))]); cokgen(c, kar ? "#eef2f6" : "#c9bb9a", [...U.map(u => kn(u, 1, 1)), ...U.slice().reverse().map(u => kn(u, 1))]);
  const yuz = () => { c.beginPath(); cz([...U.map(u => kn(u, 1.12)), ...U.slice().reverse().map(u => kn(u, 0))]); for (let i = 0; i < N; i++) cz(goz(i)); }; yuz(); c.fillStyle = yatay(c, KA[0], KB[0], kat(TAS, "#cfc8bc", 0.4), [0.5, TAS], [1, acik(TAS, 0.1)]); c.fill("evenodd");
  c.save(); yuz(); c.clip("evenodd"); for (let r = 1; r < 12; r++) { c.strokeStyle = "rgba(90,64,40,.24)"; c.lineWidth = 1; c.beginPath(); U.forEach((u, i) => c[i ? "lineTo" : "moveTo"](...kn(u, r / 11 * 1.1))); c.stroke(); } for (let i = 0; i < 260; i++) { const u = Math.pow(rs(i), 0.7), r = Math.floor(rs(i * 3) * 11), a = kn(u, r / 11 * 1.1), b = kn(u, (r + 1) / 11 * 1.1); cizgi(c, "rgba(90,64,40,.24)", 0.9, a, b); } kut(c, dusey(c, 560, 752, "rgba(60,40,40,.1)", "rgba(60,40,40,0)"), 860, 500, 400, 300); c.restore();
  for (let i = 0; i < N; i++) { const g = goz(i), ic = goz(i, -0.017); c.save(); c.beginPath(); cz(g); c.clip(); c.beginPath(); cz([[800, 400], [1300, 400], [1300, 820], [800, 820]]); cz(ic); c.fillStyle = koyu(TAS, 0.46); c.fill("evenodd"); c.restore(); c.strokeStyle = acik(TAS, 0.4); c.lineWidth = 3.4 * kq((i + 0.5) / N); c.beginPath(); g.slice(1, -1).forEach((p, j) => c[j ? "lineTo" : "moveTo"](...p)); c.stroke(); c.strokeStyle = "rgba(80,56,36,.4)"; c.lineWidth = 0.8; c.stroke(); }
  for (let i = 0; i <= N; i++) { const u = Math.min(0.999, i / N), q = kq(u), a = kn(u, 0), b = kn(u, 0.34); cokgen(c, yatay(c, a[0] - 8 * q, a[0] + 8 * q, acik(TAS, 0.26), koyu(TAS, 0.24)), [[a[0] - 9 * q, a[1] + 2 * q], [b[0] - 6 * q, b[1]], [b[0], b[1] - 9 * q], [b[0] + 6 * q, b[1]], [a[0] + 9 * q, a[1] + 2 * q]]); oval(c, "rgba(236,246,250,.5)", a[0], a[1] + 3 * q, 14 * q, 2 * q); }
  c.strokeStyle = acik(TAS, 0.5); c.lineWidth = 2.4; c.beginPath(); U.forEach((u, i) => c[i ? "lineTo" : "moveTo"](...kn(u, 1.12))); c.stroke(); c.strokeStyle = "rgba(70,48,34,.42)"; c.lineWidth = 1.4; c.beginPath(); U.forEach((u, i) => c[i ? "lineTo" : "moveTo"](...kn(u, 0.98))); c.stroke();
}
// Topkapı: ağaçlar arasında kubbeler, matbah bacaları, alçak Adalet Kulesi, etekte Sur-ı Sultani
function topkapi(c, k) {
  const Y = x => TEP(x) + 10, mv = k ? "kis" : ""; for (let i = 0; i < 16; i++) { const x = 6 + i * 17; selvi(c, x, Y(x) + 6, 40 + rs(i * 3) * 34, mv, i); }
  const oda = (x, w, h, kb) => { const y = Y(x + w / 2) + 6; govde(c, x, y, w, h, "#e0d4ba", 5); if (kb) for (let i = 0; i < kb; i++) kubbe(c, x + (i + 0.5) * w / kb, y - h, w / kb * 0.48, { kasnak: 3, y: 0.78, kar: k, alem: w / kb > 20, ince: 6 }); else cati(c, x - 3, x + w + 3, y - h + 2, 9, { gir: 9, kar: k, b: 3 }); for (let i = 0; i < Math.floor(w / 9); i++) pen(c, x + 6 + i * 9, y - h * 0.42, 4, 8, "#4a4642"); };
  for (let i = 0; i < 6; i++) { const x = 20 + i * 11, y = Y(48); cokgen(c, yatay(c, x - 4, x + 4, "#efe6d2", "#b0a288"), [[x - 4.6, y - 14], [x - 2.4, y - 36], [x + 2.4, y - 36], [x + 4.6, y - 14]]); kubbe(c, x, y - 36, 3, { alem: false, y: 1, kar: k }); } oda(14, 68, 17); oda(92, 34, 26, 1); oda(146, 54, 20, 3); oda(204, 40, 22, 1); oda(118, 30, 18, 2);
  { const x = 138, y = Y(138) + 2; kut(c, yatay(c, x - 8, x + 8, "#f0e7d3", koyu(TAS, 0.24)), x - 8, y - 58, 16, 58); kut(c, "#efe6d2", x - 10, y - 60, 20, 3); cokgen(c, k ? "#eef3f8" : yatay(c, x - 11, x + 11, "#a7b1bc", "#5c6672"), [[x - 11, y - 59], [x, y - 76], [x + 11, y - 59]]); cizgi(c, "#d8ac48", 1.6, [x, y - 75], [x, y - 84]); for (const d of [-3.4, 3.4]) pen(c, x + d, y - 44, 3, 9); }
  for (let i = 0; i < 9; i++) { const x = 10 + i * 30; (i % 3 === 1 ? selvi : agac)(c, x, Y(x) + 24 + rs(i) * 10, i % 3 === 1 ? 40 : 30, mv, i + 4); }
}
function sur(c, k) {   // kıyı suru: mazgallı alçak duvar, dört köşe burçlar, kapıların önünde iskeleler
  const y = SU + 2, r = "#c7b896"; tasDuvar(c, 0, y - 13, 640, 13, r, 4, 3); tasDuvar(c, 850, y - 13, 360, 13, r, 4, 8); for (let x = 0; x < FW; x += 7) if (x < 640 || x > 850) kut(c, k ? "#eef2f6" : acik(r, 0.12), x, y - 17, 4.200, 4.4); for (let i = 0; i < 15; i++) { const x = 34 + i * 82; if (x > 612 && x < 862) continue; kut(c, yatay(c, x, x + 20, acik(r, 0.3), koyu(r, 0.3)), x, y - 25, 20, 26); for (let j = 0; j < 4; j++) kut(c, k ? "#f4f7fa" : acik(r, 0.24), x + j * 5.4, y - 29, 3.4, 4.6); pen(c, x + 10, y - 9, 3.4, 7); }
  kut(c, "rgba(40,28,24,.4)", 0, y, FW, 2);
}
function boya(kis, yapi) { return c => {
  const s = kis ? "kis" : "yaz", k = !!kis, var_ = id => yapi.includes(id); gok(c, FW, SU, kis ? "kis" : "", { bulut: 0, toh: 6 });
  if (!kis) { kut(c, dusey(c, 0, SU, "#5f8fb4", [0.3, "#a9c0bf"], [0.52, "#f0d2a0"], [0.72, "#f6bd7c"], [1, "#e89a62"]), 0, 0, FW, SU); isik(c, 830, 330, 430, "255,226,160", 0.62); oval(c, "rgba(255,248,222,.96)", 830, 316, 24, 24); } else isik(c, 830, 300, 330, "255,246,226", 0.5);
  uzakSirt(c, s, -10, 1210, 500, 74, 9); kut(c, dusey(c, 330, 500, kis ? "rgba(226,234,242,0)" : "rgba(250,212,160,0)", kis ? "rgba(226,234,242,.8)" : "rgba(250,212,160,.8)"), 0, 330, FW, 170);
  // sırttaki büyük yapılar; etekteki evler ayaklarını örter
  if (var_("kemer")) ESER.kemer(c, k); ayasofya(c, 300, TEP(300) + 14, 1.18, k); selatin(c, 612, TEP(612) + 20, 176, { minare: 4, kar: k }); if (var_("cami")) ESER.cami(c, k); else cami(c, 1012, TEP(1012) + 16, 92, { kar: k });
  yamac(c, s, -10, 1210, TEP, 558, 27, { sira: 7, boy: 180 }); topkapi(c, k);
  for (const [m, y, w] of [[612, TEP(612) + 20, 214], [1012, TEP(1012) + (var_("cami") ? 22 : 16), var_("cami") ? 176 : 124]]) { tasDuvar(c, m - w / 2, y - 1, w, 9, "#c4b594", 4, m); kut(c, k ? "#f2f6fa" : "#e2d8be", m - w / 2 - 2, y - 3, w + 4, 3); kut(c, "rgba(40,26,20,.3)", m - w / 2, y + 7, w, 2); for (let i = 0; i < w / 24; i++) if (rs(i * 3 + m) > 0.34) ev(c, m - w / 2 + i * 24, y + 20, 21, 15, { toh: i * 7 + m, kar: k }); else selvi(c, m - w / 2 + 10 + i * 24, y + 22, 32, k ? "kis" : "", i); }
  cami(c, 452, 474, 50, { kar: k, toh: 5 }); cami(c, 838, 540, 46, { kar: k, toh: 2 }); cami(c, 1172, 516, 48, { kar: k, toh: 7 }); if (!var_("medrese")) cami(c, 560, 528, 40, { kar: k, toh: 9 });
  for (const id of ["medrese", "carsi", "sifahane", "kisla"]) if (var_(id)) { ESER[id](c, k); }
  for (let i = 0; i < 46; i++) { const x = 8 + i * 26.4 + rs(i) * 9, y = 546 + rs(i * 3) * 8; if (i % 5 === 2) selvi(c, x, y + 2, 34 + rs(i) * 14, k ? "kis" : "", i); else ev(c, x - 11, y, 25 + rs(i * 7) * 6, 20 + rs(i * 5) * 7, { toh: i * 11 + 5, kar: k }); }
  sur(c, k); if (var_("tersane")) ESER.tersane(c, k); else { tasDuvar(c, 640, SU - 11, 210, 13, "#c7b896", 4, 5); for (let x = 640; x < 850; x += 7) kut(c, k ? "#eef2f6" : "#d0c2a2", x, SU - 15, 4.2, 4.4); } if (var_("kosk")) ESER.kosk(c, k);
  kut(c, kis ? dusey(c, 300, SU, "rgba(214,226,240,0)", [0.4, "rgba(214,226,240,.2)"], [1, "rgba(214,226,240,.12)"]) : dusey(c, 300, SU, "rgba(255,190,110,0)", [0.4, "rgba(255,190,110,.22)"], [1, "rgba(255,170,96,.12)"]), 0, 300, FW, SU - 300);
  // Haliç: şehrin yansıması, ışık yolu
  { const m = c.getTransform(), b = Math.round(200 * m.a), y0 = Math.round((SU + 1) * m.a); const v = document.createElement("canvas"); v.width = c.canvas.width; v.height = b; const g = v.getContext("2d"); g.translate(0, b); g.scale(1, -1); g.drawImage(c.canvas, 0, y0 - b, v.width, b, 0, 0, v.width, b); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-in"; { const q = g.createLinearGradient(0, 0, 0, b); q.addColorStop(0, "#000"); q.addColorStop(0.45, "rgba(0,0,0,.72)"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(0, 0, v.width, b); } deniz(c, s, 0, FW, SU, FH, { n: 170, b: 1 }); if (!kis) kut(c, dusey(c, SU, FH, "rgba(255,196,130,.62)", [0.45, "rgba(246,170,116,.34)"], [1, "rgba(40,40,70,.24)"]), 0, SU, FW, FH - SU);
    c.save(); c.globalAlpha = 0.46; c.drawImage(v, 0, 0, v.width, b, 0, SU + 1, FW, 176); c.restore(); v.width = 0; const R = KIR[s].deniz; for (let i = 0; i < 46; i++) { const y = SU + 3 + Math.pow(i / 46, 1.4) * 150; kut(c, `rgba(${kis ? "120,150,172" : "150,140,140"},${0.05 + rs(i) * 0.12})`, 0, y, FW, 0.8 + i * 0.05); } void R; }
  if (var_("kopru")) kopru(c, k); if (var_("kule")) ESER.kule(c, k);
  // önde Galata'nın damları
  for (const [x, y, w, r] of [[-30, 792, 190, 1], [150, 806, 150, 2], [306, 798, 170, 3], [1010, 812, 230, 4]]) { cati(c, x, x + w, y, 44, { gir: 40, b: 7, kar: k, renk: ["#a5583c", "#96503a", "#b0644a"][r % 3] }); kut(c, "#d8cbb0", x + w * 0.62, y - 62, 15, 30); kut(c, "#8a6a50", x + w * 0.62 - 2, y - 65, 19, 5); } selvi(c, 22, 830, 120, k ? "kis" : "", 7); selvi(c, 980, 840, 130, k ? "kis" : "", 3);
}; }
export function sehirSahne(c, w, h, t, yapi, o = {}) {
  const kk = Math.max(0, Math.min(1, +o.kis || 0)), an = yapi.join(), dar = w < h, var_ = id => yapi.includes(id);
  sahne(c, w, h, { x: dar ? o.kay ?? 610 : 600, y: 430, ust: 0.5, yt: 196 }, kk < 1 ? "sehir0" + an : "sehir1" + an, boya(kk < 1 ? 0 : 1, yapi), c => {
    if (kk > 0 && kk < 1 || o.iki) { c.save(); c.globalAlpha = kk < 1 ? kk : 0; tabaka(c, kk < 1 ? "sehir1" + an : "sehir0" + an, boya(kk < 1 ? 1 : 0, yapi)); c.restore(); }
    for (let i = 0; i < 6; i++) { const v = 0.6 + rs(i * 3) * 0.7, x = (((rs(i) * 1500 + t * 22 * v) % 1500) + 1500) % 1500 - 150; bulutCiz(c, x, 214 + rs(i * 7) * 84, 20 + rs(i * 5) * 22, kk > 0.5 ? "238,243,248" : "255,232,200", i); }
    denizCanli(c, t, 0, FW, SU + 6, FH, { n: 70 });
    // tekneler: uzaktakiler küçük ve yavaş; her biri kendi yolunda gider, köprüye varmaz
    const kp = var_("kopru"), L = [["kd", 300, 5, 596, 72], ["ky", 520, -4, 618, 58, { toh: 2 }], ["kl", kp ? 880 : 960, -6, 646, 118], ["ky", 330, 6, 690, 78, { toh: 3, yuk: true }]]; if (var_("tersane")) L.push(["kd", 760, -5, 612, 92, { band: "#27506e" }], ["kd", 600, -7, 706, 140]);
    for (let i = 0; i < (o.gemi || 0); i++) L.push([i % 3 === 1 ? "kl" : "kd", 210 + (i * 397) % 760, i % 2 ? 5 : -6, 604 + (i * 53) % 130, 74 + ((i * 53) % 130) * 0.6, i % 2 ? { band: "#2c6a4e", flama: "#e0b64c" } : {}]);
    L.sort((a, b) => a[3] - b[3]).forEach(([a, x0, v, y, b, q]) => (a === "kd" ? kadirga : a === "kl" ? kalyon : kayik)(c, x0 + v * t, y, b, t + x0, v > 0 ? 1 : -1, q || {}));
    if (var_("kopru")) for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, u0 = ((rs(i * 3) + d * t * 0.012) % 1 + 1) % 1, u = 0.05 + u0 * 0.9, q = kq(u), p = kn(u, 1, 0.3 + (i % 3) * 0.2); person(c, p[0], p[1], 17 * q * 1.05, { act: "walk", dir: d, t: t + i, seed: i, robe: ["#8a3a2e", "#2f5a78", "#4a6a3a", "#c2a86a"][i % 4], hat: ["sarik", "takke", "yasmak", "sarik"][i % 4], beard: i % 4 === 2 ? null : "#3a2414" }); }
    if (var_("kule")) { c.save(); c.globalCompositeOperation = "lighter"; const a = 0.5 + 0.08 * Math.sin(t * 7) + 0.05 * Math.sin(t * 17); isik(c, 92, 580, 74, "255,186,90", a); c.restore(); oval(c, "#ffe2a0", 92, 580, 6, 7.4); }
    // martılar
    c.strokeStyle = "rgba(250,250,250,.9)"; c.lineWidth = 2; for (let i = 0; i < 7; i++) { const x = (((rs(i * 5) * 1300 + t * (20 + i * 3)) % 1300) + 1300) % 1300 - 50, y = 470 + rs(i * 9) * 150 + Math.sin(t * 0.9 + i) * 8, q = 4 + rs(i) * 4, k = Math.sin(t * 5 + i * 2) * 0.5; c.beginPath(); c.moveTo(x - q, y - q * (0.3 + k)); c.quadraticCurveTo(x - q * 0.4, y - q * 0.4, x, y); c.quadraticCurveTo(x + q * 0.4, y - q * 0.4, x + q, y - q * (0.3 + k)); c.stroke(); }
    if (o.guz > 0.02) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = Math.min(1, o.guz) * 0.5; c.fillStyle = "#e9b67a"; c.fillRect(0, 0, FW, FH); c.restore(); }
    if (kk > 0.3) { c.save(); c.globalAlpha = Math.min(1, (kk - 0.3) * 1.6); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); for (let i = 0; i < 90; i++) { const q = 0.6 + rs(i) * 1, x = (((rs(i * 3) * 1240 + t * 16 * q) % 1240) + 1240) % 1240 - 20, y = (((rs(i * 7) * 720 + t * 46 * q) % 720) + 720) % 720 + 90; c.moveTo(x + 2.6 * q, y); c.arc(x, y, 2.6 * q, 0, TAU); } c.fill(); c.restore(); }
  });
}
