// filmsaray.js (2.71): saltanatın ara filmleri, ikinci deste. At Meydanı'nda sünnet şenliği, kafesin ardı, gizli hatt-ı hümayun, tebdil-i kıyafet.
// Kareler filmkit tezgâhında çizilir (1200 × 800). Gece kareleri gündüz renkleriyle boyanır, üstüne gece ışığı çarpılır, ateş ve kandiller en son yanar.
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, kirp, selvi, agac, minare, kubbe, kemerYol, kemerTas, tasDuvar, siva, alev, cini, ciniBordur, yaziKusak, pencere, odaIci, yerHali, mum, tahta } from "./mimari.js";
import { FW, FH, TAU, sahne, tabaka, mevsimi, arasi, orta, kalabalik, halktan, elKaldir, sirtOturan, yuru, BOY } from "./filmkit.js";
import { derin } from "./derin.js";
import { person } from "./life.js";
import { drawHand } from "./el.js";
import { drawTalker, baslikKoy, DON } from "./talker.js";
import { SADE } from "./sehzadeler.js";
import { dirsek } from "./insan.js";
import { geceDur, geceCanli } from "./icoda.js";
import { sokakGeceDur, sokakGeceCanli } from "./sahne3.js";
import { kedi } from "./hayvanart.js";
import { kalemliEl } from "./elbuyuk.js";
import { hat } from "./hat.js";
import { PASHA_LOOK } from "./court.js";
import { k01, yumusak } from "./canli.js";

const carp = (c, f) => { c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = f; c.fillRect(0, 0, FW, FH); c.restore(); };
const parla = (c, x, y, r, rgb, a) => { if (a <= 0.005) return; c.save(); c.globalCompositeOperation = "lighter"; isik(c, x, y, r, rgb, a); c.restore(); };

// ============================================================ 1. At Meydanı şenliği (gece): ip cambazı, fişekler, nahıl, loca
const M = derin(600, 470, 900), yerY = Z => 470 + 1.65 * 900 / Z, my = Z => 900 / Z;
// Ayasofya: yayvan büyük kubbe, iki yanda yarım kubbe, kademeli payandalar, birbirine benzemeyen dört minare (k: 1 metre)
export function ayasofya(c, x, y, k, kar) {
  const D = "#c09a80", mt = q => q * k, P = (X, Y) => [x + mt(X), y - mt(Y)];
  for (const [X, h, w, r] of [[-47, 60, 6.4, "#a8604a"], [47, 60, 4.6, "#cfc2a8"]]) minare(c, x + mt(X), y, mt(w), mt(h), { renk: r, serefe: 1, kar });
  kut(c, dusey(c, y - mt(20), y, acik(D, 0.08), koyu(D, 0.18)), x - mt(41), y - mt(20), mt(82), mt(20)); kubbe(c, x - mt(24), y - mt(30), mt(15), { y: 0.72, kasnak: mt(2.4), alem: false, kar }); kubbe(c, x + mt(24), y - mt(30), mt(15), { y: 0.72, kasnak: mt(2.4), alem: false, kar });
  kut(c, yatay(c, x - mt(24), x + mt(24), acik(D, 0.16), [0.6, D], koyu(D, 0.2)), x - mt(22), y - mt(41), mt(44), mt(41)); c.fillStyle = koyu(D, 0.14); kemerYol(c, x - mt(14.5), x + mt(14.5), y - mt(39), y - mt(27), y - mt(14)); c.fill(); for (const [Y, n, w] of [[30.5, 5, 1.7], [22.5, 7, 1.7]]) for (let i = 0; i < n; i++) { const X = (i - (n - 1) / 2) * 3.7; c.fillStyle = "#2e211e"; kemerYol(c, x + mt(X - w / 2), x + mt(X + w / 2), y - mt(Y + 3), y - mt(Y + 2), y - mt(Y - 1.6)); c.fill(); }
  for (const d of [-1, 1]) cokgen(c, yatay(c, x + d * mt(21), x + d * mt(29), acik(D, 0.12), koyu(D, 0.16)), [P(d * 15.5, 0), P(d * 15.5, 42.5), P(d * 21.5, 42.5), P(d * 21.5, 36), P(d * 25, 36), P(d * 25, 27), P(d * 29, 27), P(d * 29, 0)]);
  kut(c, koyu(D, 0.1), x - mt(17), y - mt(45), mt(34), mt(4)); kubbe(c, x, y - mt(45), mt(16.4), { y: 0.64, kasnak: mt(3.4), al: 0.26, kar }); for (let i = 0; i < 13; i++) { const a = (i - 6) / 6.6, X = Math.sin(a * 1.45) * 15.8; kut(c, "#2e211e", x + mt(X) - mt(0.45), y - mt(47.6), mt(0.9), mt(1.9)); }
  for (let i = 0; i < 11; i++) { const X = -36 + i * 7.2; c.fillStyle = "#2e211e"; kemerYol(c, x + mt(X - 0.9), x + mt(X + 0.9), y - mt(13), y - mt(11.6), y - mt(8)); c.fill(); }
  for (const [X, h, w, r] of [[-35, 57, 4.4, "#d8ccb2"], [36, 62, 7, "#d2c4a6"]]) minare(c, x + mt(X), y + mt(1), mt(w), mt(h), { renk: r, serefe: 1, kar });
}
// dikilitaş (25.6 m), burmalı sütun (8 m), örme sütun (32 m); k: 1 metre
export function dikilitas(c, x, y, k) { const g = yatay(c, x - k * 1.3, x + k * 1.3, "#d8a894", [0.55, "#bb8574"], [1, "#7e5148"]); for (const [w, h, y0] of [[5.4, 1.2, 0], [4.2, 2.6, 1.2], [3.2, 2.2, 3.9]]) kut(c, yatay(c, x - k * w / 2, x + k * w / 2, "#e4d9c4", [0.6, "#c4b69c"], [1, "#8d7f68"]), x - k * w / 2, y - k * (y0 + h), k * w, k * h); cokgen(c, g, [[x - k * 1.25, y - k * 6.1], [x - k * 0.95, y - k * 23.6], [x, y - k * 25.6], [x + k * 0.95, y - k * 23.6], [x + k * 1.25, y - k * 6.1]]); c.fillStyle = "rgba(80,40,34,.5)"; for (let i = 0; i < 22; i++) for (const q of [-0.36, 0.12]) c.fillRect(x + k * q + (rs(i * 3) - 0.5) * k * 0.1, y - k * (22.6 - i * 0.74), k * (0.22 + rs(i * 5) * 0.2), k * 0.4); }
export function burmali(c, x, y, k) { kut(c, "#a89a80", x - k * 0.9, y - k * 0.8, k * 1.8, k * 0.8); c.lineCap = "round"; for (let i = 0; i < 26; i++) { const u = i / 25, Y = y - k * (0.8 + u * 5.6), w = k * (0.62 - u * 0.26); cizgi(c, i % 2 ? "#5a7a62" : "#456150", k * 0.26, [x - w, Y + k * 0.1], [x + w, Y - k * 0.12]); } for (const [a, b] of [[-1.7, 7.3], [0.2, 7.9], [1.8, 7.2]]) { c.strokeStyle = "#527059"; c.lineWidth = k * 0.42; c.beginPath(); c.moveTo(x, y - k * 6.3); c.quadraticCurveTo(x + a * k * 0.3, y - k * 7, x + a * k, y - k * b); c.stroke(); oval(c, "#5f8068", x + a * k * 1.1, y - k * b, k * 0.42, k * 0.26, a * 0.2); } }
export function ormeSutun(c, x, y, k) { kut(c, "#b8a888", x - k * 2.6, y - k * 2.6, k * 5.2, k * 2.6); cokgen(c, yatay(c, x - k * 1.9, x + k * 1.9, "#d2c4a4", [0.5, "#b3a284"], [1, "#75664c"]), [[x - k * 1.9, y - k * 2.6], [x - k * 1.15, y - k * 31], [x, y - k * 32], [x + k * 1.15, y - k * 31], [x + k * 1.9, y - k * 2.6]]); for (let i = 0; i < 40; i++) { const Y = y - k * (3.4 + i * 0.7), w = k * (1.9 - (i * 0.7 + 0.8) / 28.4 * 0.75); cizgi(c, "rgba(60,44,28,.42)", Math.max(0.5, k * 0.05), [x - w, Y], [x + w, Y]); const q = (rs(i * 7) - 0.5) * w * 1.3; cizgi(c, "rgba(60,44,28,.4)", Math.max(0.5, k * 0.05), [x + q, Y], [x + q, Y - k * 0.7]); } }
export const SARAY = { X: -13.4, Z0: 15, Z1: 74, H: 11.5 };
export function ibrahimPasa(g, en, boy) {   // İbrahim Paşa Sarayı'nın meydana bakan yüzü (1 m = 40 birim): kemerli alt kat, pencere dizisi, revaklı loca
  tasDuvar(g, 0, 0, en, boy, "#cdbd9b", 34, 6); kut(g, "rgba(70,44,26,.22)", 0, boy * 0.52, en, 10); kut(g, "#e2d6ba", 0, boy * 0.5, en, 14); kut(g, "#e2d6ba", 0, 0, en, 18);
  for (let x = 60; x < en - 120; x += 210) { g.fillStyle = "#a99873"; kemerYol(g, x, x + 130, boy * 0.6, boy * 0.72, boy); g.fill(); g.fillStyle = "#57432f"; kemerYol(g, x + 16, x + 114, boy * 0.65, boy * 0.75, boy); g.fill(); }
  for (let x = 50; x < en - 60; x += 105) { if (x > 560 && x < 1190) continue; kut(g, "#efe4c8", x - 8, 70, 62, 118); kut(g, "#3a2c26", x, 78, 46, 102); }
  // padişahın locası: dört mermer sütun, kırmızı örtü, saçak
  kut(g, "#5a2418", 590, 26, 580, 200); kut(g, "#7a1f2b", 590, 190, 580, 56); for (let i = 0; i < 30; i++) kut(g, "#d8ac48", 592 + i * 19.6, 236, 10, 14); for (let i = 0; i <= 4; i++) kut(g, yatay(g, 580 + i * 143, 602 + i * 143, "#fbf4e2", "#a89a80"), 580 + i * 143, 26, 22, 200); kut(g, "#8a5a30", 566, 8, 632, 24);
}
const SIPER = { X: 13.4, Z0: 15, Z1: 60, H: 7.6 };
function localar(g, en, boy) {   // karşıda üç katlı ahşap seyir yeri: her göze halı asılmış
  tahta(g, 0, 0, en, boy, "#8a5c34", 22, { uzun: 1 }); for (let k = 0; k < 3; k++) { const y = 14 + k * 98; kut(g, "#4a2c18", 0, y, en, 72); for (let x = 0, i = 0; x < en; x += 116, i++) { kut(g, ["#8a2430", "#2f5a7a", "#a8782e", "#3f6a4a", "#6a3a5a"][(i * 3 + k * 2) % 5], x + 10, y + 50, 96, 40); kut(g, "rgba(240,206,130,.8)", x + 10, y + 84, 96, 5); kut(g, "#6a4224", x - 5, y - 10, 11, 100); for (let j = 0; j < 3; j++) { oval(g, ["#efe6d2", "#c9a24a", "#e8dcc0", "#a8323c"][(i + j * 2 + k) % 4], x + 30 + j * 28, y + 26, 11, 8); oval(g, "#c99a74", x + 30 + j * 28, y + 36, 8, 9); kut(g, ["#4a5a7a", "#7a3a30", "#4f6a4a"][(i + j) % 3], x + 18 + j * 28, y + 44, 24, 8); } } }
}
function meydanDur(c, s) {
  const kar = s === "kis"; kut(c, dusey(c, 0, 474, "#5a78c0", [0.6, "#8d9ccc"], [1, "#c8b4b8"]), 0, 0, FW, 480);
  for (let i = 0; i < 24; i++) { const x = 440 + i * 28 + rs(i) * 14; if (i % 3) selvi(c, x, 474, 34 + rs(i) * 20, "", i); else agac(c, x, 474, 44, kar ? "kis" : "", i); }
  ayasofya(c, 742, 474, my(178), kar); dikilitas(c, 604, yerY(92), my(92)); burmali(c, 556, yerY(70), my(70)); ormeSutun(c, 496, yerY(66), my(66));
  // yer: basılmış toprak, ortada açık; meydanın iki yanı
  kut(c, dusey(c, 470, FH, kar ? "#dfe5ec" : "#c9b48e", kar ? "#b9c4d0" : "#a88a62"), 0, 470, FW, 330); for (let i = 0; i < 260; i++) { const u = Math.pow(rs(i * 3), 1.6), y = 482 + u * 318, k = (y - 470) / 1.65; oval(c, i % 2 ? "rgba(255,246,220,.16)" : "rgba(70,44,24,.13)", rs(i * 7) * FW, y, k * (0.2 + rs(i) * 0.4), k * 0.03); }
  M.yan(c, SARAY.X, SARAY.Z0, SARAY.Z1, 0, SARAY.H, ibrahimPasa); { const a = M.P(SARAY.X, SARAY.H, SARAY.Z0), b = M.P(SARAY.X, SARAY.H, SARAY.Z1), a2 = M.P(SARAY.X + 0.7, SARAY.H - 0.3, SARAY.Z0), b2 = M.P(SARAY.X + 0.7, SARAY.H - 0.3, SARAY.Z1), a3 = M.P(SARAY.X - 3, SARAY.H + 2.4, SARAY.Z0), b3 = M.P(SARAY.X - 3, SARAY.H + 2.4, SARAY.Z1); cokgen(c, kar ? "#eef3f8" : "#8b8f9c", [a3, b3, b2, a2]); cokgen(c, "#4a3a30", [a, b, b2, a2]); }
  M.yan(c, SIPER.X, SIPER.Z0, SIPER.Z1, 0, SIPER.H, localar); { const Q = (X, Y, Z) => M.P(X, Y, Z); cokgen(c, "#7a3040", [Q(SIPER.X - 1.1, SIPER.H + 0.2, SIPER.Z0), Q(SIPER.X - 1.1, SIPER.H + 0.2, SIPER.Z1), Q(SIPER.X + 1.6, SIPER.H + 2, SIPER.Z1), Q(SIPER.X + 1.6, SIPER.H + 2, SIPER.Z0)]); }
  for (const [X, Z] of [[-10.4, 27], [10.2, 30]]) nahil(c, ...M.P(X, 0, Z), my(Z), X);
}
// nahıl: düğün için balmumu çiçek ve meyveyle donatılmış, birkaç adam boyu süs ağacı
function nahil(c, x, y, k, toh) {
  oval(c, "rgba(20,10,8,.34)", x, y, k * 2, k * 0.3); kut(c, "#7a4a26", x - k * 1.3, y - k * 1.05, k * 2.6, k * 0.28); for (const d of [-1.1, 1.1]) kut(c, "#5a3218", x + d * k - k * 0.08, y - k * 0.9, k * 0.16, k * 0.9); const H = 7.4; cokgen(c, yatay(c, x - k * 1.5, x + k * 1.5, "#c9a24a", [0.4, "#f2d68a"], [1, "#8a5e1e"]), [[x - k * 1.35, y - k * 1.05], [x - k * 0.12, y - k * H], [x + k * 0.12, y - k * H], [x + k * 1.35, y - k * 1.05]]);
  for (let j = 0; j < 9; j++) { const u = j / 9, Y = y - k * (1.3 + u * (H - 1.7)), w = k * 1.42 * (1 - u * 0.92), n = Math.max(2, Math.round(7 * (1 - u) + 1)); for (let i = 0; i < n; i++) { const X = x + ((i + 0.5) / n - 0.5) * 2 * w; oval(c, ["#d8433a", "#f2ead8", "#4f8a4a", "#e0a53a", "#c65a8a"][(i + j * 2 + Math.round(Math.abs(toh))) % 5], X, Y + Math.abs(i - n / 2) * -k * 0.02, k * 0.23, k * 0.2); oval(c, "rgba(255,255,255,.5)", X - k * 0.06, Y - k * 0.07, k * 0.07, k * 0.06); } } oval(c, "#f2d68a", x, y - k * (H + 0.2), k * 0.26, k * 0.32);
}
// gece ışıkları: pencereler, loca kandilleri, şerefe kandilleri (gece çarpıldıktan sonra)
function meydanIsik(c) {
  c.globalCompositeOperation = "lighter"; for (const [x, k, h] of [[742 - 47 * my(178), my(178), 42], [742 + 47 * my(178), my(178), 42], [742 - 35 * my(178), my(178), 40], [742 + 36 * my(178), my(178), 43]]) for (let i = 0; i < 7; i++) { const X = x + (i - 3) * k * 0.95, y = 474 - k * h; isik(c, X, y, 6, "255,196,96", 0.75); oval(c, "#ffe6a8", X, y, 1, 1.1); }
  const Q = (L, x, y) => { const u = x / 40, v = L.H - y / 40; return M.P(L.X, v, L.Z0 + u); }; for (let x = 50; x < 2300; x += 105) { if (x > 560 && x < 1190) continue; if (rs(x) < 0.42) continue; const a = Q(SARAY, x + 3, 81), b = Q(SARAY, x + 43, 81), d = Q(SARAY, x + 43, 177), e = Q(SARAY, x + 3, 177); cokgen(c, "rgba(255,176,78,.62)", [a, b, d, e]); }
  { const a = Q(SARAY, 602, 32), b = Q(SARAY, 1150, 32), d = Q(SARAY, 1150, 186), e = Q(SARAY, 602, 186); cokgen(c, "rgba(255,170,76,.5)", [a, b, d, e]); for (let i = 0; i < 9; i++) { const p = Q(SARAY, 640 + i * 62, 56); isik(c, p[0], p[1], 15, "255,206,120", 0.8); oval(c, "#fff0c4", p[0], p[1], 1.8, 2.2); } }
  for (let k = 0; k < 3; k++) for (let i = 0; i < 15; i++) { const p = Q(SIPER, i * 116 + 58, 20 + k * 98); isik(c, p[0], p[1], 16, "255,190,96", 0.6); oval(c, "#ffe9b4", p[0], p[1], 1.6, 2); }
  for (const [X, Z] of [[-10.4, 27], [10.2, 30]]) { const [x, y] = M.P(X, 0, Z), k = my(Z); for (let i = 0; i < 16; i++) { const u = rs(i * 5 + X), Y = y - k * (1.4 + u * 5.6), w = k * 1.3 * (1 - u * 0.9); const px = x + (rs(i * 7) - 0.5) * 2 * w; isik(c, px, Y, 11, "255,206,110", 0.7); oval(c, "#fff2c8", px, Y, 1.4, 2); } }
}
// yükselip altın yağmuru gibi dökülen fişek; T: patladığı an
const FISEK = [[1, 398, 176, 1], [2.2, 812, 150, 1.12], [3.4, 560, 128, 1.25], [1.6, 1010, 210, 0.8], [2.9, 236, 196, 0.85], [4.4, 700, 170, 0.9], [5.2, 420, 150, 1.05]];
function fisek(c, t) {
  c.save(); c.globalCompositeOperation = "lighter"; FISEK.forEach(([T, x, y, b], n) => {
    const u = t - T; if (u > -0.75 && u < 0) { const q = 1 + u / 0.75, Y = orta(470, y, 1 - (1 - q) * (1 - q)); for (let i = 0; i < 9; i++) { const v = Math.min(1, i / 9), py = Y + v * 60 * (1 - q * 0.5); oval(c, `rgba(255,${190 + i * 4},120,${0.75 * (1 - v)})`, x - (1 - q) * 26 + Math.sin(i * 2 + t * 30) * 1.6, py, 2.4 * (1 - v * 0.6), 4.6 * (1 - v * 0.5)); } }
    if (u >= 0 && u < 2.1) { const a = 1 - k01((u - 0.5) / 1.6), e = 1 - Math.exp(-u * 3.4); if (u < 0.25) isik(c, x, y, 210 * b, "255,226,160", 0.7 * (1 - u / 0.25)); isik(c, x, y + u * 20, 250 * b, "255,180,90", 0.24 * a);
      for (let i = 0; i < 64; i++) { const an = i * 2.399 + n, R = b * 124 * Math.sqrt(0.08 + 0.92 * ((i * 0.618 + rs(i + n * 9) * 0.3) % 1)), H = q => { const eq = 1 - Math.exp(-q * 3.4); return [x + Math.cos(an) * R * eq, y + Math.sin(an) * R * eq * 0.92 + q * q * 34 * b]; }, p0 = H(Math.max(0, u - 0.34)), pm = H(Math.max(0, u - 0.14)), p1 = H(u), g = Math.max(0, a - rs(i * 9) * 0.25) * (u > 0.8 ? 0.55 + 0.45 * Math.sin(t * 34 + i * 5) : 1); if (g <= 0.02) continue; cizgi(c, `rgba(255,${i % 3 ? 150 : 190},${i % 3 ? 60 : 110},${g * 0.4})`, 1.4 * b, p0, pm); cizgi(c, `rgba(255,${i % 3 ? 196 : 236},${i % 3 ? 96 : 176},${g * 0.85})`, 2 * b, pm, p1); oval(c, `rgba(255,248,216,${g})`, p1[0], p1[1], 1.9 * b, 1.9 * b); } }
  });
  // yerden fışkıran kıvılcım havuzları ve direkte dönen çarkıfelek
  for (const X of [-7.6, 7.6]) { const [x, y] = M.P(X, 0, 19), k = my(19); isik(c, x, y - k * 0.6, k * 2.6, "255,176,84", 0.4); for (let i = 0; i < 34; i++) { const u = (t * 1.1 + i / 34) % 1, v = (rs(i * 3) - 0.5) * 1.5, h = 2.4 + rs(i * 7) * 1.4; oval(c, `rgba(255,${200 + (i % 3) * 20},${110 + (i % 2) * 60},${(1 - u) * 0.95})`, x + v * u * k * 1.3, y - k * (0.3 + 4 * h * u * (1 - u) * 0.72), 1.7, 2.6); } }
  c.restore();
}
const IP = { Z: 14, X: 4.75, h: 4.55 };
export function senlikMeydan(c, w, h, t, g) {
  const s = mevsimi(g), dik = w < h * 1.1; sahne(c, w, h, { x: 600, y: 330, ust: 0.42, yt: 52, z: dik ? 1.02 : 1 }, "senlik" + s, c => meydanDur(c, s), c => {
    const k = my(IP.Z), ya = yerY(IP.Z), L = []; for (let i = 0; i < 25; i++) L.push([26 + i * 48 + rs(i) * 14, yerY(23 - (i % 3) * 1.4), my(23 - (i % 3) * 1.4), i * 5 + 2, i % 4 === 0 ? { armTo: elKaldir(t, i), can: 0 } : i % 5 === 2 ? { act: "talk" } : {}]); kalabalik(c, L, t);
    // direkler: çapraz bağlanmış iki sırık, gergi ipleri kazıklara iner
    const u = k01((t + 0.5) / 7.4), X = orta(-3.5, 3.6, u), ipY = q => 470 - (IP.h - 1.65 - 0.42 * (1 - Math.abs(q) / IP.X) * (1 - 0.25 * Math.abs(q - X) / IP.X)) * k, px = 600 + X * k;
    for (const d of [-1, 1]) { const x = 600 + d * IP.X * k, y0 = 470 - (IP.h - 1.65) * k; for (const [q, Z] of [[2.7, 0.55], [2.3, -0.5]]) { cizgi(c, "#b89a62", 1.6, [x, y0], [x + d * q * k, ya + Z * 14]); cizgi(c, "#5a3a20", 5, [x + d * q * k, ya + Z * 14 + 4], [x + d * q * k + d * 5, ya + Z * 14 - 9]); } for (const [a, b, r] of [[-0.55, 0.12, "#6a4426"], [0.55, -0.12, "#8a5c34"]]) { oval(c, "rgba(20,10,8,.4)", x + a * k, ya + 2, 12, 3); cizgi(c, koyu(r, 0.4), 10, [x + a * k, ya], [x + b * k, y0 - 26]); cizgi(c, r, 7, [x + a * k, ya], [x + b * k, y0 - 26]); } cizgi(c, "#d8c08a", 5, [x - 7, y0 + 3], [x + 7, y0 - 3]); cizgi(c, "#d8c08a", 5, [x - 7, y0 - 3], [x + 7, y0 + 3]); }
    // davul ile zurna; meşale çeviren hokkabaz
    { const z = 15.5, m = my(z), y = yerY(z); person(c, 600 + 2.5 * m, y, BOY * m, { act: "carry", yuk: "davul", amp: 0, robe: "#a8323c", trim: "#f0d68a", hat: "sarik", hatColor: "#2f5a7a", beard: "#2a1a10", beardLen: 0.4, dir: -1, t, seed: 61, sade: true }); person(c, 600 - 2.7 * m, y, BOY * m, { act: "stand", robe: "#3f6a4a", kilik: "yelek", ustRenk: "#a8782e", hat: "takke", hatColor: "#a8323c", beard: null, biyik: "#3a2414", dir: 1, t, seed: 63, sade: true, armTo: [0.19, -0.6 - 0.05 * Math.sin(t * 7)], backTo: [-0.02, -0.6 + 0.05 * Math.sin(t * 7)] }); }
    // önde oturanlar: sırtları bize dönük, elleri fişekle birlikte havaya kalkar
    SEYIR.forEach(([x, y, m, i], j) => { const F = FISEK.some(q => t > q[0] + 0.1 && t < q[0] + 1.3), a = F && (j % 3 !== 1) ? 0.5 + 0.5 * Math.sin(t * 9 + j * 2) : 0, B = halktan(i, t); sirtOturan(c, x, y, m * 1.48, { ...B, kalk: a > 0 ? (j % 2 ? [0.35 + a * 0.65, 0] : [0, 0.35 + a * 0.65]) : [0, 0] }); });
    for (const [x, i, b] of [[60, 4, 1], [176, 7, 0.95], [1036, 10, 0.97], [1140, 1, 1]]) person(c, x, yerY(5.6), my(5.6) * BOY * b, { ...halktan(i, t), arka: true, ...(i % 2 ? {} : { armTo: elKaldir(t, i) }) });
    // gece çöker: ortası meşale ışığında sıcak, kenarları lacivert
    { const q = c.createRadialGradient(600, 560, 60, 600, 520, 720); q.addColorStop(0, "#d9a884"); q.addColorStop(0.32, "#98788c"); q.addColorStop(0.62, "#484c86"); q.addColorStop(1, "#252c5e"); carp(c, q); } carp(c, dusey(c, 0, FH, "#4a5696", [0.42, "#c4bcd6"], [0.6, "#ffffff"], [0.8, "#cfc0c8"], [1, "#6a6690"]));
    for (let i = 0; i < 90; i++) { const X = rs(i * 3) * FW, Y = rs(i * 7) * 330; oval(c, `rgba(255,248,224,${(0.25 + 0.3 * Math.abs(Math.sin(t * 1.4 + i))) * (1 - Y / 420)})`, X, Y, 1 + rs(i) * 0.7, 1 + rs(i) * 0.7); }
    tabaka(c, "senlikisik", meydanIsik);
    c.strokeStyle = "#c2a878"; c.lineWidth = 3.4; c.beginPath(); for (let i = 0; i <= 30; i++) { const q = -IP.X + i / 30 * IP.X * 2; c.lineTo(600 + q * k, ipY(q)); } c.stroke();
    // ip cambazı: denge sırığı iki elinde, adımı ipin üstünde
    const S = 1.72 * k, fy = ipY(X), sal = Math.sin(t * 1.9) * 0.05 + Math.sin(t * 3.1) * 0.02; c.save(); c.translate(px, fy); c.rotate(sal * 0.4); person(c, 0, 0, S, { act: "walk", amp: 0.72, t: t * 1.5, dir: 1, robe: "#a62a34", kilik: "cepken", ustRenk: "#284a66", salvar: "#cdbfa2", inner: "#d8caa8", sash: "#dcae50", hat: "keceli", hatColor: "#8e2430", beard: null, biyik: "#2a1a10", skin: "#c98f66", seed: 9, sade: true, kal: 1, armTo: [0.2, -0.56], backTo: [0.02, -0.55] });
    c.translate(0.11 * S, -0.545 * S); c.rotate(-0.1 + sal * 1.6); cizgi(c, "#4a2a14", 5, [-1.62 * k, 5], [1.62 * k, 5]); cizgi(c, "#c08a4a", 3, [-1.62 * k, 4.4], [1.62 * k, 4.4]); for (const d of [-1, 1]) { cizgi(c, d > 0 ? "#d8433a" : "#e0b04a", 3, [d * 1.6 * k, 5], [d * 1.6 * k + Math.sin(t * 5 + d) * 5, 24]); } for (const q of [-0.09, 0.09]) drawHand(c, q * S, 6, 0.2, S * 0.1, "fist", { skin: "#c98f66", side: 1 }); c.restore();
    for (const [X, Z] of [[-6.2, 17], [-2.1, 20.5], [2.4, 20.5], [6.2, 17]]) { const [x, y] = M.P(X, 0, Z), m = my(Z); cizgi(c, "#2a1a10", m * 0.09, [x, y], [x, y - m * 2.1]); c.strokeStyle = "#3a2a20"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - m * 0.2, y - m * 2.5); c.lineTo(x - m * 0.1, y - m * 2.05); c.lineTo(x + m * 0.1, y - m * 2.05); c.lineTo(x + m * 0.2, y - m * 2.5); c.stroke(); parla(c, x, y - m * 2.5, m * 4.6, "255,160,76", 0.34 + 0.03 * Math.sin(t * 9 + X)); alev(c, x, y - m * 2.12, m * 0.62, t + X, { odun: false }); }
    { const z = 15.5, m = my(z), y = yerY(z); for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1, x = 600 - 2.7 * m + (i % 2 ? -1 : 1) * Math.sin(u * Math.PI * 2) * m * 0.34 + m * 0.1, Y = y - m * (1.2 + 4 * u * (1 - u) * 1.5), a = t * 9 + i * 2; c.save(); c.translate(x, Y); c.rotate(a); cizgi(c, "#5a3418", 4, [0, 12], [0, -10]); c.restore(); parla(c, x + Math.sin(a) * 12, Y - Math.cos(a) * 12, 34, "255,170,80", 0.8); oval(c, "#ffe7a6", x + Math.sin(a) * 12, Y - Math.cos(a) * 12, 5, 6.5); } }
    fisek(c, t);
  });
}
const SEYIR = [[300, 716, 150, 0], [392, 742, 156, 5], [492, 720, 151, 8], [588, 746, 157, 3], [690, 718, 150, 10], [784, 744, 156, 2], [884, 720, 151, 6], [976, 744, 156, 11], [214, 744, 156, 4]];

// ============================================================ 2. kafesin ardı: iki paşa divan boşken konuşur; göz ahşap kafese dayanmıştır, çıtalar bulanık, yüzler açıkta
function divanKarsi(c, s) {
  const kar = s === "kis", mv = kar ? "kis" : s === "guz" ? "guz" : ""; odaIci(c, FW, FH, { x0: 214, x1: 986, y0: 26, y1: 500, uf: 250, en: 120, boy: 118, ren: "#e6dabd", yan: (g, e, b) => { siva(g, 0, 0, e, b, "#e2d4b2", 1.6, 3); cini(g, 0, b * 0.4, e, b * 0.4, 13, 0, 4); ciniBordur(g, 0, b * 0.36, e, 5); kut(g, "#7a1f2b", 0, b * 0.8, e, b * 0.2); kut(g, "#d8ac48", 0, b * 0.79, e, 1.6); for (let i = 0; i < 4; i++) kut(g, "#a83444", 6 + i * 30, b * 0.68, 22, b * 0.13); }, yer: (g, e, b) => { kut(g, "#c9b692", 0, 0, e, b); g.strokeStyle = "rgba(80,56,36,.4)"; g.lineWidth = 0.7; g.beginPath(); for (let x = 0; x <= e; x += 17) { g.moveTo(x, 0); g.lineTo(x, b); } for (let y = 0; y <= b; y += 15) { g.moveTo(0, y); g.lineTo(e, y); } g.stroke(); },
    arka: g => {
      siva(g, 214, 26, 772, 474, "#eaddbf", 5, 7); cini(g, 214, 214, 772, 200, 46, 0, 3); ciniBordur(g, 214, 196, 772, 18); yaziKusak(g, 214, 132, 772, 46, "#1f3f78", "#d8ac48", "mulk1"); kut(g, "#efe4c8", 214, 414, 772, 86); kut(g, "rgba(70,44,26,.2)", 214, 414, 772, 5);
      // avluya açılan kapı: çınar, revak, ikinci kapı
      g.fillStyle = "#f3ead6"; kemerYol(g, 478, 722, 88, 214, 500); g.fill(); g.strokeStyle = "rgba(80,50,30,.5)"; g.lineWidth = 2; g.stroke(); kemerTas(g, 504, 696, 116, 222, 26, 13, "#efe4cc", "#a8483a");
      kirp(g, () => kemerYol(g, 504, 696, 116, 222, 500), () => { kut(g, dusey(g, 100, 360, kar ? "#c4d0dc" : "#8fbfdc", kar ? "#eef2f6" : "#f0ead2"), 500, 100, 200, 280); for (let i = 0; i < 7; i++) agac(g, 506 + i * 32, 366, 92 + rs(i) * 40, mv, i + 2); selvi(g, 560, 366, 160, mv, 2); selvi(g, 664, 366, 138, mv, 5); kut(g, "#d8c8a4", 500, 330, 200, 36); for (let i = 0; i < 6; i++) { g.fillStyle = "#6a5440"; kemerYol(g, 506 + i * 34, 530 + i * 34, 336, 346, 366); g.fill(); } kut(g, kar ? "#f6f9fb" : "#8a909c", 500, 322, 200, 9); kut(g, dusey(g, 366, 500, kar ? "#e8eef2" : "#a9b878", kar ? "#dfe6ec" : "#c9b98c"), 500, 366, 200, 134); cokgen(g, "#d2c19a", [[590, 366], [612, 366], [668, 500], [530, 500]]); kut(g, "rgba(255,240,200,.2)", 500, 100, 200, 400); });
      for (const d of [-1, 1]) { g.fillStyle = yatay(g, 600 + d * 96 - 26, 600 + d * 96 + 26, "#5a1420", [0.4, "#a83444"], [1, "#5a1420"]); g.beginPath(); g.moveTo(600 + d * 98, 180); g.quadraticCurveTo(600 + d * 62, 330, 600 + d * 84, 380); g.lineTo(600 + d * 80, 500); g.lineTo(600 + d * 98, 500); g.fill(); }
      for (const x of [276, 794]) pencere(g, x, 236, 130, 172, { kepenk: false, sove: 12, nx: 4, mv, toh: x });
    } });
  yerHali(c, 300, 900, 540, 800, "#7a1f2b", 250, 200, 90, { vx: 600 }); kut(c, "rgba(48,22,12,.3)", 0, 0, FW, FH); isik(c, 600, 330, 420, "255,226,170", 0.42); kut(c, dusey(c, 0, 220, "rgba(24,8,4,.55)", "rgba(24,8,4,0)"), 0, 0, FW, 220);
}
// göze bu kadar yakın ahşap kafes: kalın, kenarı bulanık çıtalar; düğümler yüzlerin arasına ve dışına düşer
const KF = { a: 200, b: 288, y: 352 };
function kafesOn(c) {
  const L = []; for (let n = -3; n < 6; n++) for (const e of [-1, 1]) { const x = 200 + n * 400, q = KF.b / KF.a * e; L.push([[x - 700, KF.y - 700 * q], [x + 700, KF.y + 700 * q]]); }
  const orta0 = [[600, -20], [600, 820]]; for (const [w, r] of [[56, "rgba(20,9,5,.16)"], [50, "rgba(20,9,5,.24)"], [44, "rgba(20,9,5,.42)"], [38, "#1c0d07"], [28, "#2e180d"], [16, "#3d2112"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); for (const [a, b] of [...L, orta0]) { c.moveTo(...a); c.lineTo(...b); } c.stroke(); }
  c.strokeStyle = "rgba(214,150,84,.26)"; c.lineWidth = 6; c.beginPath(); for (const [a, b] of L) { c.moveTo(a[0], a[1] - 15); c.lineTo(b[0], b[1] - 15); } c.stroke();
  for (let n = -1; n < 5; n++) for (let j = -2; j < 3; j++) for (const [x, y] of [[200 + n * 400, KF.y + j * KF.b * 2], [400 + n * 400, KF.y + (j * 2 + 1) * KF.b]]) { for (const [r, f] of [[44, "rgba(20,9,5,.3)"], [38, "rgba(20,9,5,.55)"], [32, "#22100a"], [22, "#41240f"]]) oval(c, f, x, y, r, r); oval(c, "rgba(226,164,92,.34)", x - 7, y - 9, 11, 8); }
}
function pervaz(c) {   // kafesin eşiği ve üst kirişi
  kut(c, dusey(c, 0, 34, "#0e0603", "#26130a"), 0, 0, FW, 26); kut(c, "rgba(20,9,5,.4)", 0, 26, FW, 9); kut(c, "rgba(20,9,5,.36)", 0, 700, FW, 12); kut(c, dusey(c, 710, FH, "#4a2814", [0.12, "#2c160c"], [1, "#0e0603"]), 0, 710, FW, 90); kut(c, "rgba(226,164,92,.3)", 0, 710, FW, 4);
}
function ikiPasa(c, t, o) { [[400, 1], [800, -1]].forEach(([x, d], i) => { const q = o.konus === i, e = o.sas ? 0 : q ? 10 * yumusak(k01((t - (i ? 3 : 0.4)) / 0.5)) : 0; oval(c, "rgba(20,8,4,.22)", x, 724, 190, 16); drawTalker(c, x + d * e, 726, 596, "sen", { t: t + i * 2, seed: i * 3 + 1, look: PASHA_LOOK(o.L[i]), dir: d, talk: q ? 0.5 + 0.5 * Math.sin(t * 9) : 0, expr: o.sas ? "saskin" : i ? "endiseli" : "ofkeli" }); }); }
const KZ = (w, h) => ({ x: 600, y: 352, ust: 0.44, yt: 74, z: 1 });
export function kafesArdi(c, w, h, t, g, L) {
  const s = mevsimi(g), z = 1 + t * 0.008; sahne(c, w, h, { ...KZ(w, h), z, zEn: 1.06 }, "divankarsi" + s, c => divanKarsi(c, s), c => {
    toz(c, t); ikiPasa(c, t, { L, konus: t < 3 ? 0 : 1 }); tabaka(c, "kafeson", kafesOn); tabaka(c, "kafespervaz", pervaz);
    const q = c.createRadialGradient(600, 360, 240, 600, 360, 760); q.addColorStop(0, "rgba(10,3,2,0)"); q.addColorStop(1, "rgba(10,3,2,.62)"); c.fillStyle = q; c.fillRect(0, 0, FW, FH);
  });
}
function toz(c, t) { c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const x = 420 + rs(i) * 380 + Math.sin(t * 0.4 + i) * 22, y = (rs(i * 5) * 420 + 90 + t * (5 + rs(i * 3) * 8)) % 520; oval(c, `rgba(255,232,180,${0.12 + 0.2 * Math.abs(Math.sin(t * 0.7 + i * 2))})`, x, y, 1.6, 1.6); } c.restore(); }
export function kafesAcilir(c, w, h, t, g, L) {
  const s = mevsimi(g), k = yumusak(k01((t - 0.2) / 0.7)); sahne(c, w, h, { ...KZ(w, h), zEn: 1.06 }, "divankarsi" + s, c => divanKarsi(c, s), c => {
    const u = k > 0.4; toz(c, t); ikiPasa(c, u ? 0.6 : t, { L, konus: -1, sas: u }); parla(c, 600, 330, 700, "255,226,160", 0.5 * Math.sin(Math.PI * k01((t - 0.3) / 1.2)));
    for (const d of [-1, 1]) { c.save(); c.translate(d * k * 640, 0); c.beginPath(); c.rect(d < 0 ? -80 : 600, 0, 680, FH); c.clip(); tabaka(c, "kafeson", kafesOn); c.restore(); }
    tabaka(c, "kafespervaz", pervaz); const q = c.createRadialGradient(600, 360, 240, 600, 360, 760); q.addColorStop(0, "rgba(10,3,2,0)"); q.addColorStop(1, `rgba(10,3,2,${0.62 - k * 0.3})`); c.fillStyle = q; c.fillRect(0, 0, FW, FH);
  });
}

// ============================================================ 3. gizli hatt-ı hümayun: gece, mum ışığında yazı çekmecesi; üç satır gerçek yazı, en son mürekkepli mühür
const SATIR = [["emir1", 286, 374, 60, 0.96], ["emir2", 372, 300, 64, 1.02], ["emir3", 462, 330, 66, 1.08]];
function cekmece(c) {
  kut(c, dusey(c, 0, 200, "#170b0c", "#241012"), 0, 0, FW, 200); for (let i = 0; i < 9; i++) kut(c, i % 2 ? "rgba(120,40,46,.2)" : "rgba(40,50,90,.18)", i * 134, 0, 134, 150);
  yerYuzMasa(c); // kâğıdın altında deri altlık
  cokgen(c, "rgba(10,3,2,.45)", [[352, 176], [860, 176], [930, 628], [286, 628]]); cokgen(c, dusey(c, 160, 620, "#4a1a1c", "#6a2426"), [[350, 164], [850, 164], [916, 612], [284, 612]]); c.strokeStyle = "#c9973c"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(364, 174); c.lineTo(836, 174); c.lineTo(898, 600); c.lineTo(302, 600); c.closePath(); c.stroke();
  // aharlı kâğıt: zerefşan serpili, kenarı altın cetvelli
  const K = [[392, 186], [808, 186], [858, 586], [342, 586]]; cokgen(c, "rgba(20,6,4,.4)", K.map(([a, b]) => [a + 6, b + 9])); cokgen(c, dusey(c, 186, 586, "#e9d9b2", [0.5, "#f3e6c4"], [1, "#efdfb8"]), K); kirp(c, () => { c.beginPath(); K.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); }, () => { for (let i = 0; i < 240; i++) oval(c, `rgba(206,158,58,${0.25 + rs(i) * 0.5})`, 340 + rs(i * 3) * 520, 186 + rs(i * 7) * 400, 0.8 + rs(i * 5) * 1.5, 0.6 + rs(i * 9), rs(i) * 3); for (let i = 0; i < 26; i++) cizgi(c, "rgba(150,110,60,.09)", 1, [340, 196 + i * 15.4], [860, 200 + i * 15.4]); });
  c.strokeStyle = "#b8862e"; c.lineWidth = 2; c.beginPath(); c.moveTo(406, 198); c.lineTo(794, 198); c.lineTo(842, 573); c.lineTo(358, 573); c.closePath(); c.stroke(); c.strokeStyle = "rgba(40,70,120,.6)"; c.lineWidth = 1; c.beginPath(); c.moveTo(411, 203); c.lineTo(789, 203); c.lineTo(836, 568); c.lineTo(364, 568); c.closePath(); c.stroke();
  // hokka takımı, rıhdan, kalemtıraş, yedek kamışlar, dürülmüş kâğıtlar
  { const x = 936, y = 226; oval(c, "rgba(8,2,2,.5)", x + 8, y + 10, 62, 18); kut(c, yatay(c, x - 54, x + 54, "#1f4a86", [0.3, "#dfeaf2"], [0.7, "#a8c0d4"], [1, "#24406a"]), x - 50, y - 48, 100, 54); oval(c, "#8fa8bc", x, y + 6, 50, 13); oval(c, "#eef4f6", x, y - 48, 50, 14); oval(c, "#b8c8d4", x, y - 47, 38, 10); oval(c, "#0c0a10", x, y - 46, 30, 8); for (let i = 0; i < 7; i++) oval(c, i % 2 ? "#c83c32" : "#1f56a0", x - 39 + i * 13, y - 20 + Math.sin(i / 6 * Math.PI) * 7, 5, 7); }
  { const x = 1040, y = 288; oval(c, "rgba(8,2,2,.5)", x + 6, y + 8, 46, 13); c.fillStyle = yatay(c, x - 38, x + 38, "#7a5012", [0.32, "#ffe6a0"], [1, "#7a5012"]); c.beginPath(); c.moveTo(x - 36, y - 44); c.lineTo(x - 26, y); c.quadraticCurveTo(x, y + 14, x + 26, y); c.lineTo(x + 36, y - 44); c.fill(); oval(c, "#f0cf7a", x, y - 44, 36, 11); oval(c, "#6a4a1c", x, y - 43, 28, 8); for (let i = 0; i < 26; i++) oval(c, "rgba(240,214,150,.8)", x + (rs(i) - 0.5) * 48, y - 43 + (rs(i * 3) - 0.5) * 11, 1.5, 1); }
  for (const [x, y, a, r] of [[996, 420, -0.5, "#a8692c"], [1030, 446, -0.62, "#8a5220"], [1066, 470, -0.42, "#c08a48"]]) { c.save(); c.translate(x, y); c.rotate(a); cizgi(c, "rgba(8,2,2,.5)", 11, [-90, 8], [90, 8]); cizgi(c, "#3a1e0c", 11, [-90, 0], [90, 0]); cizgi(c, r, 8, [-90, 0], [90, 0]); cizgi(c, "rgba(255,226,170,.5)", 2, [-88, -2], [88, -2]); cokgen(c, "#1a0c06", [[-112, 1], [-88, -5], [-88, 5]]); c.restore(); }
  for (const [x, y, a] of [[196, 470, 0.5], [170, 540, 0.36]]) { c.save(); c.translate(x, y); c.rotate(a); kut(c, "rgba(8,2,2,.45)", -96, -8, 200, 44); kut(c, dusey(c, -20, 22, "#c9b386", [0.4, "#fbf1d4"], [1, "#a8905e"]), -100, -20, 200, 42); oval(c, "#d8c498", 100, 1, 9, 21); oval(c, "#8a7448", 100, 1, 5, 13); kut(c, "#a8242e", -12, -21, 13, 44); c.restore(); }
}
function yerYuzMasa(c) {   // ceviz çekmecenin üstü: kenarında sedef kakma
  cokgen(c, "rgba(0,0,0,.4)", [[96, 128], [1104, 128], [1400, 800], [-200, 800]]); kirp(c, () => { c.beginPath(); c.moveTo(110, 120); c.lineTo(1090, 120); c.lineTo(1380, 800); c.lineTo(-180, 800); c.closePath(); }, () => { kut(c, dusey(c, 120, 800, "#4a2814", "#7a4826"), -200, 120, 1600, 680); for (let i = 0; i < 90; i++) { const y = 124 + Math.pow(rs(i * 3), 1.3) * 676, k = (y + 480) / 900; c.strokeStyle = i % 3 ? "rgba(30,12,4,.2)" : "rgba(255,206,140,.1)"; c.lineWidth = 1 + k * 1.6 * rs(i); c.beginPath(); const x = rs(i * 7) * 1300 - 100; c.moveTo(x, y); c.bezierCurveTo(x + 120, y - 5 * k, x + 260, y + 6 * k, x + 420, y + (rs(i) - 0.5) * 8); c.stroke(); } });
  const Y0 = 134, Y1 = 162, xs = y => 110 - (y - 120) * 0.4265, xe = y => 1090 + (y - 120) * 0.4265; cokgen(c, "#2a1208", [[xs(Y0) + 12, Y0], [xe(Y0) - 12, Y0], [xe(Y1) - 14, Y1], [xs(Y1) + 14, Y1]]); for (let i = 0; i < 38; i++) { const u = (i + 0.5) / 38, x = orta(xs(148) + 20, xe(148) - 20, u); cokgen(c, i % 2 ? "#efe8d8" : "#c9d8d2", [[x, Y0 + 5], [x + 9, 148], [x, Y1 - 5], [x - 9, 148]]); }
  for (const d of [-1, 1]) for (let i = 0; i < 24; i++) { const y = 176 + i * 27, k = (y + 480) / 900, X = d < 0 ? xs(y) + 34 * k : xe(y) - 34 * k; cokgen(c, "#2a1208", [[X - 13 * k, y - 13], [X + 13 * k, y - 13], [X + 13.4 * k, y + 14], [X - 13.4 * k, y + 14]]); cokgen(c, i % 2 ? "#efe8d8" : "#c9d8d2", [[X, y - 10], [X + 9 * k, y], [X, y + 10], [X - 9 * k, y]]); }
}
const muhurAd = g => g && g.c ? String(g.c.osm.ruler[0]).replace(/^Sultan /, "").replace(/^[IVX]+\. | [IVX]+$/g, "") : "Murad";   // padişahın mühründe kendi adı yazar
export function gizliHat(c, w, h, t, g) {
  const L = PASHA_LOOK("sultan"), yen = L.robe && L.robe[0] === "#" ? L.robe : "#9a1f30"; sahne(c, w, h, { x: 600, y: 392, ust: 0.46, yt: 118, z: 1 }, "cekmece", cekmece, c => {
    const N = SATIR.length, yaz = k01((t - 0.15) / 2.2) * N; let uc = [412, 300];
    for (let i = 0; i < N; i++) { const [ad, y, en, boy, e] = SATIR[i], p = k01(yaz - i); if (p <= 0) break; const W = en * e + 12, x0 = 594 - en * e / 2, sx = x0 + W * p; c.save(); c.beginPath(); c.rect(x0 - 20, y - boy, W * p + 20, boy * 2); c.clip(); c.translate(600, y); c.rotate(-0.018); hat(c, ad, 0, 0, en * e, boy * e, "#1e100a"); c.restore(); if (yaz > i && yaz <= i + 1) uc = [sx, y + 12 * Math.sin(t * 21) * (p < 1 ? 1 : 0) + (600 - sx) * 0.018 + 8]; }
    // mühür: 2.95'te iner, 3.3'te kalkar; altında is mürekkebiyle basılmış beyzî iz
    const iz = t >= 2.95 ? 1 : 0, mx = 436, myy = 530; if (iz) { c.save(); c.translate(mx, myy); c.rotate(-0.06); oval(c, "rgba(24,12,10,.9)", 0, 0, 38, 24); c.strokeStyle = "#efe0ba"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 0, 33, 19.5, 0, 0, TAU); c.stroke(); hat(c, muhurAd(g), 0, 0, 50, 26, "#f3e6c4"); c.restore(); }
    if (t < 2.72) { const k = yumusak(k01((t - 2.38) / 0.34)); kalemliEl(c, uc[0] + k * 420, uc[1] + k * 330, 205, { yen, skin: L.skin, trim: L.trim || "#e8c27a", kurk: L.fur || null }); }
    if (t > 2.55) { const k = t < 2.95 ? 1 - yumusak(k01((t - 2.55) / 0.4)) : yumusak(k01((t - 3.28) / 0.6)), bas = t >= 2.95 && t < 3.28 ? 1 : 0; if (k < 1) kalemliEl(c, mx + 10 + k * 560, myy + 6 - (bas ? 0 : 12) + k * 340, 205, { yen, skin: L.skin, trim: L.trim || "#e8c27a", kurk: L.fur || null, alet: "muhur" }); }
    // mum ışığı: sol üst sıcak, uzak köşeler karanlık
    const f = 1 + 0.035 * Math.sin(t * 9) + 0.02 * Math.sin(t * 23), q = c.createRadialGradient(330, 220, 30, 470, 330, 760 * f); q.addColorStop(0, "#fff0d0"); q.addColorStop(0.36, "#e8b884"); q.addColorStop(0.7, "#7a4a4a"); q.addColorStop(1, "#2a1828"); carp(c, q); tabaka(c, "hatsamdan", samdanMasa); parla(c, 262, 112, 300 * f, "255,178,92", 0.42); alev(c, 262, 138, 26, t, { odun: false, isik: 2 });
  });
}
function samdanMasa(c) { const x = 262, y = 262; oval(c, "rgba(8,2,2,.5)", x + 10, y + 6, 74, 20); c.fillStyle = yatay(c, x - 64, x + 64, "#6a4414", [0.3, "#ffe39a"], [0.62, "#b88632"], [1, "#4e3010"]); c.beginPath(); c.moveTo(x - 62, y); c.quadraticCurveTo(x, y + 24, x + 62, y); c.quadraticCurveTo(x + 50, y - 26, x + 18, y - 36); c.quadraticCurveTo(x + 10, y - 50, x + 14, y - 66); c.lineTo(x - 14, y - 66); c.quadraticCurveTo(x - 10, y - 50, x - 18, y - 36); c.quadraticCurveTo(x - 50, y - 26, x - 62, y); c.fill(); oval(c, "#ffe9b0", x, y - 66, 24, 7); kut(c, yatay(c, x - 15, x + 15, "#fff6dc", [0.6, "#efdcb0"], [1, "#b89a64"]), x - 14, y - 124, 28, 58); oval(c, "#fff8e2", x, y - 124, 14, 4.5); cizgi(c, "#2a1610", 2.4, [x, y - 124], [x, y - 131]); }

// ============================================================ 4. tebdil: Has Oda'da kavuk çıkar, sade sarık sarılır, kaftanın üstüne boz aba kapanır; sonra elde fener gece sokağı
const HALKTAN = L => ({ ...L, ...SADE, fur: null, plume: false, hat: "sarik", top: "#cbb891", robe: "#5d5140", trim: "#7a6a4e", inner: "#b8a988" });
const yolu = (t, L) => { let i = 0; while (i < L.length - 2 && t > L[i + 1][0]) i++; const [a, ax, ay] = L[i], [b, bx, by] = L[i + 1], k = arasi(t, a, b); return [orta(ax, bx, k), orta(ay, by, k)]; };   // zaman çizelgesi: [saniye, x, y]
export function tebdilGiyin(c, w, h, t, g) {
  const L = PASHA_LOOK("sultan"), Y = HALKTAN(L), s = 620, X = 600, T0 = 808, r = s * 0.125, BY = T0 - s * 0.605;
  sahne(c, w, h, { x: 600, y: 436, ust: 0.47, yt: 132, z: 1 + t * 0.008, zEn: 1.03 }, "hasgece", geceDur, c => {
    geceCanli(c, t);
    // solda bekleyen has odalı: önce kucağında aba durur, sonra kaftanlık kavuğu o alır
    const P = [350, 752, 430], ver = t >= 1.8; oval(c, "rgba(10,2,6,.4)", P[0], P[1], 78, 10); person(c, ...P, { act: "carry", yuk: ver ? "kumas" : "bohca", item: ver ? L.robe : "#7a6a4e", amp: 0, dir: 1, t, robe: "#3a5a3a", trim: "#d8b060", inner: "#ece0c4", hat: "kulah", hatColor: "#c79a3a", beard: null, biyik: "", skin: "#d8aa84", seed: 7, kal: true });
    // eller: kavuğu iki yandan tutup kaldırır, sola uzatır; sağdan gelen sade sarığı başına koyar. Kol yukarı kalkınca dirsek dışa açılır
    const sol = yolu(t, [[0, -0.2, 0.26], [0.45, -0.2, 0.26], [0.95, -0.2, -0.65], [1.25, -0.2, -0.75], [1.72, -0.44, -0.46], [1.95, -0.26, -0.1], [2.3, -0.2, 0.26]]), sag = yolu(t, [[0, 0.2, 0.26], [0.45, 0.2, 0.26], [0.95, 0.2, -0.65], [1.25, 0.2, -0.75], [1.5, 0.38, -0.3], [1.75, 0.3, -0.75], [2.0, 0.2, -0.65], [2.12, 0.2, -0.65], [2.5, 0.2, 0.26]]);
    const kolu = (q, d) => { if (q[1] > 0.2) return null; const sx = d * 0.202, sy = -0.386, u = arasi(-q[1], -0.2, 0.55), dx = q[0] - sx, dy = q[1] - sy, D = Math.max(0.02, Math.hypot(dx, dy)), R = 0.3, y = Math.sqrt(Math.max(0, R * R - Math.min(R * R, D * D / 4))), nx = -dy / D, ny = dx / D, yon = nx * d > 0 ? 1 : -1; const dis = [sx + dx / 2 + nx * y * yon, sy + dy / 2 + ny * y * yon], ic = dirsek(sx, sy, q[0], q[1], 0.33, 0.33, d); return [q[0], q[1], orta(ic[0], dis[0], u), orta(ic[1], dis[1], u), "open"]; };
    const bas = t < 1.0 ? {} : t < 2.0 ? { hat: "takke", cap: "#f1e9d6", plume: false, sr: undefined } : { hat: "sarik", top: Y.top, plume: false, sr: undefined }, ac = 0.24 * s * (1 - arasi(t, 1.3, 1.95)), o = { t: t + 0.6, dir: 1, expr: t < 0.6 ? "dusunceli" : "sakin", gaze: t > 1.2 && t < 1.8 ? -0.5 : 0, eller: [kolu(sol, -1), kolu(sag, 1)] };
    oval(c, "rgba(10,2,6,.34)", X, T0 - 12, 190, 24); drawTalker(c, X, T0, s, "sen", { ...o, look: { ...L, ...bas } });
    if (t > 1.3) { c.save(); c.beginPath(); c.rect(0, 0, X - ac, FH); c.rect(X + ac, 0, FW, FH); c.clip(); drawTalker(c, X, T0, s, "sen", { ...o, look: { ...Y, ...(t < 2.0 ? bas : { hat: "sarik" }) } }); c.restore();
      if (ac > 1) for (const d of [-1, 1]) { const e = X + d * ac, ust = T0 - s * (0.46 - 0.1 * ac / (0.24 * s)); c.save(); c.beginPath(); c.moveTo(e, ust); for (let i = 1; i <= 8; i++) c.lineTo(e - d * (5 + 5 * Math.sin(i * 1.4 + t * 8)), ust + (FH - ust) * i / 8); c.lineTo(e + d * 30, FH); c.quadraticCurveTo(e + d * 20, (ust + FH) / 2, e + d * 8, ust); c.closePath(); c.fillStyle = yatay(c, e - d * 10, e + d * 30, "#3c3327", [0.4, "#75674f"], [1, "#5d5140"]); c.fill(); c.restore(); } }
    // havadaki kavuk ve sade sarık
    if (t >= 1.0 && t < 1.8) { const [hx, hy] = yolu(t, [[1.0, 0, 0], [1.25, 0, -0.1], [1.45, -0.2, -0.02], [1.8, -0.31, 0.1]]), k = 1 - 0.6 * arasi(t, 1.3, 1.8); c.save(); c.translate(X + hx * s, BY + hy * s); c.rotate(-0.25 * arasi(t, 1.3, 1.7)); baslikKoy(c, 0, 0, r * k, { yuz: null, ...L }, t, DON); c.restore(); } else if (ver) { baslikKoy(c, P[0] + P[2] * 0.155, P[1] - P[2] * 0.535, 30, { yuz: null, ...L }, t); }
    if (t > 1.4 && t < 2.0) { const [hx, hy] = yolu(t, [[1.4, 0.42, 0.62], [1.55, 0.36, 0.2], [1.75, 0.16, -0.17], [2.0, 0, 0]]); baslikKoy(c, X + hx * s, BY + hy * s, r, { ...Y, sr: undefined }, t, DON); }
    { const f = 1 + 0.03 * Math.sin(t * 9) + 0.02 * Math.sin(t * 21), q = c.createRadialGradient(470, 560, 60, 560, 480, 760 * f); q.addColorStop(0, "#fff2dc"); q.addColorStop(0.45, "#dcb49c"); q.addColorStop(1, "#4a3a58"); carp(c, q); }
  });
}
const FENER = (c, x, y, m, t) => { const f = 1 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23); parla(c, x, y, m * 2.3 * f, "255,182,90", 0.5); parla(c, x, y, m * 0.8, "255,226,150", 0.5); };
export function tebdilYuru(c, w, h, t, g) {
  const kar = mevsimi(g) === "kis", Z = 6.1, yer = (X, Z) => [600 + X * 900 / Z, 338 + 1485 / Z, 900 / Z], X0 = -2.35 + t * 0.92, [x, y, m] = yer(X0, Z), L = PASHA_LOOK("sultan");
  sahne(c, w, h, { x: 600 + (x - 600) * 0.8, y: 470, ust: 0.5, yt: 168, z: 1.12 }, "sokakgecefilm" + (kar ? 1 : 0), c => sokakGeceDur(c, kar), (c, d) => {
    sokakGeceCanli(c, t, d);
    // kapı önünde iki komşu: laf arasında, dönüp bakmazlar
    for (const [a, b, o] of [[3.5, 8.6, { robe: "#3a4a5a", hat: "sarik", beard: "#8a8078", beardLen: 1, dir: 1, act: "talk", talk: 1, seed: 3 }], [4.4, 8.4, { robe: "#5a3f30", hat: "takke", beard: "#2a1a10", dir: -1, act: "stand", seed: 8, armTo: [0.03, -0.565], backTo: [-0.035, -0.555] }]]) { const [px, py, k] = yer(a, b); oval(c, "rgba(8,6,20,.4)", px, py, k * 0.42, k * 0.07); person(c, px, py, k * 1.8, { ...o, t: t + a }); }
    { const [px, py, k] = yer(-3.9, 7.4); oval(c, "rgba(8,6,20,.4)", px, py, k * 0.22, k * 0.04); kedi(c, px, py, k / 100, t, { poz: "otur", renk: "kara", dir: 1 }); }
    gecele(c, "#7d82b4");
    // yoldaşı bir adım geride; fenerin ışığı ikisinin üstünde
    const [yx, yy, ym] = yer(X0 - 0.95, Z + 0.35); parla(c, x + m * 0.4, y, m * 2.6, "255,170,84", 0.3); oval(c, "rgba(8,6,20,.45)", yx, yy, ym * 0.42, ym * 0.07); yuru(c, yx, yy, ym, 0.92, t, { faz: 1.3, robe: "#3a3a2c", hat: "takke", hatColor: "#6a4a30", biyik: "#2a1a10", beard: "#2a1a10", beardLen: 0.1, sword: false, seed: 5, kal: true });
    oval(c, "rgba(8,6,20,.45)", x, y, m * 0.44, m * 0.075); yuru(c, x, y, m, 0.92, t, { act: "carry", yuk: "fener", robe: "#5d5140", inner: "#b8a988", trim: "#7a6a4e", sash: "#6a5638", hat: "sarik", skin: L.skin, beard: L.beard, beardLen: L.beardLen, brow: L.brow, seed: 2, sade: true, kal: true }); FENER(c, x + m * 0.4, y - m * 0.86, m, t);
  });
}
const gecele = (c, r) => { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.5; c.fillStyle = r; c.fillRect(0, 0, FW, FH); c.restore(); };
