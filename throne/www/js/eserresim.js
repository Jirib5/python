// eserresim.js (2.71): Yapılar sayfasının resmi. Mimarbaşının dokuz eseri kendi yerinde yükselir: Edirne ovasında Selimiye, Haliç ağzında Yeni Cami, Atmeydanı'nda altı minare,
// orman vadisinde su kemeri, çarşı yanında darüşşifa, Galata yamacında Tophane, Kasımpaşa'da tersane gözleri, Yeni Odalar, saray bahçesinin üstünde Harem.
// Ölçü 1200 × 900; göz yerden 5 m yukarıda (B). cephe(c, id, x, y, q, kar): yapının önden görünüşü; q 1: resimdeki boyu, küçük verilirse aynı yapının ağaç maketi
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, kirp, selvi, agac, tasDuvar, almasik, siva, kemerYol, kemerTas, kubbe, kafes, cini, yaziKusak, cati, karSer } from "./mimari.js";
import { selatin } from "./cami.js";
import { selimiye, suKemeri } from "./eserart.js";
import { derin } from "./derin.js";

export const W = 1200, H = 900, HZ = 520, B = derin(600, HZ, 900, 5), TAU = Math.PI * 2;
const TAS = "#e0d4b8", KRS = "#8792a0";
// ---------- cephelerin ortak parçaları (10 birim = 1 m)
export const yuz = (c, x, y, w, h, r = TAS, sira = 4.4, toh = 3) => { tasDuvar(c, x, y - h, w, h, r, sira, toh); kut(c, yatay(c, x, x + w, "rgba(255,246,220,.22)", [0.55, "rgba(60,36,20,0)"], [1, "rgba(60,36,20,.26)"]), x, y - h, w, h); };
export const silme = (c, x, y, w, k, r = TAS) => { kut(c, k ? "#f4f7fa" : acik(r, 0.46), x - 3, y - 4, w + 6, 4.4); kut(c, "rgba(50,30,18,.34)", x, y + 0.4, w, 2); if (k) karSer(c, x - 3, y - 4, w + 6, 2.4, x | 0); };
export const pen = (c, x, y, w, h, r = "#3a4048") => { c.fillStyle = r; kemerYol(c, x - w / 2, x + w / 2, y - h, y - h * 0.62, y); c.fill(); };
export const ustPen = (c, x, y, w, h, T = TAS) => { c.fillStyle = acik(T, 0.44); kemerYol(c, x - w * 0.74, x + w * 0.74, y - h - w * 0.26, y - h * 0.6, y + w * 0.2); c.fill(); pen(c, x, y, w, h, "#48545e"); c.strokeStyle = "rgba(228,224,208,.66)"; c.lineWidth = w * 0.075; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(x + i * w * 0.27, y); c.lineTo(x + i * w * 0.27, y - h * 0.8); } for (let j = 1; j < 5; j++) { c.moveTo(x - w * 0.48, y - j * h * 0.18); c.lineTo(x + w * 0.48, y - j * h * 0.18); } c.stroke(); };
export const altPen = (c, x, y, w, h, T = TAS, al = "#a8584a") => { kut(c, acik(T, 0.5), x - w * 0.68, y - h - w * 0.18, w * 1.36, h + w * 0.36); kut(c, "#2b2726", x - w / 2, y - h, w, h); c.strokeStyle = "#857b73"; c.lineWidth = w * 0.07; c.beginPath(); for (let i = -1; i <= 1; i++) { c.moveTo(x + i * w * 0.25, y); c.lineTo(x + i * w * 0.25, y - h); } for (let j = 1; j < 4; j++) { c.moveTo(x - w / 2, y - j * h / 4); c.lineTo(x + w / 2, y - j * h / 4); } c.stroke(); kemerTas(c, x - w * 0.62, x + w * 0.62, y - h - w * 0.95, y - h - w * 0.24, w * 0.2, 9, "#efe4ca", al); };
export const baca = (c, x, y, h, k, r = "#d8ccae") => { kut(c, yatay(c, x - 5, x + 5, acik(r, 0.3), [0.5, r], [1, koyu(r, 0.34)]), x - 4.6, y - h, 9.2, h); kut(c, acik(r, 0.3), x - 6, y - h - 2, 12, 3); cokgen(c, k ? "#f2f5f8" : koyu(r, 0.24), [[x - 5.4, y - h - 2], [x + 5.4, y - h - 2], [x, y - h - 11]]); for (const d of [-2.4, 2.4]) kut(c, "#3a2a22", x + d - 0.9, y - h + 2, 1.8, 4); };
// taç kapı: öne çıkan gövde, mukarnas kavsara, kitabe, iki kanatlı kapı
export function tacKapi(c, x, w, h, k, o = {}) {
  const T = o.r || "#ebe1c8", y = 0, kw = w * 0.36, kh = h * 0.5; kut(c, "rgba(40,24,14,.24)", x + w / 2, -h * 0.94, 4, h * 0.94); if (o.almasik) { almasik(c, x - w / 2, -h, w, h, T, 5, 9); kut(c, yatay(c, x - w / 2, x + w / 2, "rgba(255,246,220,.22)", [0.6, "rgba(60,36,20,0)"], [1, "rgba(60,36,20,.26)"]), x - w / 2, -h, w, h); } else yuz(c, x - w / 2, y, w, h, T, 5, 7);
  silme(c, x - w / 2, -h, w, k, T); if (o.tepelik !== false) for (let i = 0; i < 9; i++) { const X = x - w / 2 + (i + 0.5) * w / 9; c.fillStyle = k ? "#f4f7fa" : acik(T, 0.34); c.beginPath(); c.moveTo(X - w * 0.045, -h - 4); c.quadraticCurveTo(X - w * 0.04, -h - w * 0.11, X, -h - w * 0.15); c.quadraticCurveTo(X + w * 0.04, -h - w * 0.11, X + w * 0.045, -h - 4); c.fill(); }
  const nw = w * 0.3, nt = -h * 0.82, nu = -h * 0.54; c.fillStyle = dusey(c, nt, 0, koyu(T, 0.4), [0.5, koyu(T, 0.22)], [1, koyu(T, 0.3)]); kemerYol(c, x - nw, x + nw, nt, nu, 0); c.fill();
  kirp(c, () => kemerYol(c, x - nw, x + nw, nt, nu, 0), () => { for (let j = 0; j < 5; j++) { const Y = nt + (nu - nt) * (0.1 + j * 0.2), g = nw * (0.28 + j * 0.18), n = 3 + j * 2; for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * g * 2 / n; c.fillStyle = (i + j) % 2 ? acik(T, 0.34) : koyu(T, 0.1); c.beginPath(); c.moveTo(X - g / n, Y); c.quadraticCurveTo(X, Y - w * 0.08, X + g / n, Y); c.lineTo(X, Y + w * 0.05); c.fill(); } } kut(c, "rgba(30,18,12,.3)", x + nw - w * 0.05, nt, w * 0.05, h); });
  kemerTas(c, x - nw, x + nw, nt, nu, w * 0.055, 15, "#f0e6cc", o.al || "#a8584a"); yaziKusak(c, x - w * 0.24, -h * 0.545, w * 0.48, h * 0.062, o.yazi || "#1f4a3a", "#e6bf62", o.ad || "kapi");
  c.fillStyle = "#20140f"; kemerYol(c, x - kw / 2, x + kw / 2, -kh * 0.86, -kh * 0.68, 0); c.fill(); if (!o.acik) for (const d of [-1, 1]) { const r = "#7a4c2a"; kirp(c, () => kemerYol(c, x - kw / 2, x + kw / 2, -kh * 0.86, -kh * 0.68, 0), () => { kut(c, yatay(c, x + (d < 0 ? -kw / 2 : 0), x + (d < 0 ? 0 : kw / 2), acik(r, 0.16), koyu(r, 0.2)), x + (d < 0 ? -kw / 2 : 0.4), -kh, kw / 2 - 0.4, kh); for (let j = 0; j < 4; j++) { c.strokeStyle = "rgba(30,14,6,.5)"; c.lineWidth = w * 0.007; c.strokeRect(x + (d < 0 ? -kw * 0.44 : kw * 0.07), -kh * (0.2 + j * 0.19), kw * 0.37, kh * 0.14); } oval(c, "#d8ac48", x + d * kw * 0.05, -kh * 0.36, w * 0.012); }); }
  kemerTas(c, x - kw / 2, x + kw / 2, -kh * 0.86, -kh * 0.68, w * 0.035, 9, "#f0e6cc", o.al || "#a8584a"); for (const d of [-1, 1]) { const X = x + d * w * 0.41, g = w * 0.045; c.fillStyle = koyu(T, 0.32); kemerYol(c, X - g, X + g, -h * 0.4, -h * 0.32, -h * 0.13); c.fill(); }
}
let MV = "", IS = 0;   // MV: ağaçların mevsimi · IS: 1 iş sürüyor (yeni bölümde ateş, gemi, ağaç yok), 2 ağaç maket
const mvK = k => MV || (k ? "kis" : "");
const CIZ = {
  selimiye: (c, k) => selimiye(c, 0, 0, 500, { kar: k }),
  yenicami: (c, k) => selatin(c, 0, 0, 480, { kar: k, minare: 2 }),
  selatin: (c, k) => selatin(c, 0, 0, 496, { kar: k, minare: 6 }),
  darussifa(c, k) {
    // arkada avlunun ağaçları, iki büyük koğuşun kubbesi, hücre kubbeleri ve bacalar
    if (!IS) { for (const [x, h] of [[-262, 120], [-246, 102], [250, 116], [268, 98]]) selvi(c, x, -40, h, mvK(k), x); agac(c, -84, -44, 88, mvK(k), 3); agac(c, 92, -44, 92, mvK(k), 5); }
    for (const d of [-1, 1]) { yuz(c, d * 166 - 48, -46, 96, 36, TAS, 4.4, d + 5); for (let i = 0; i < 4; i++) ustPen(c, d * 166 - 33 + i * 22, -60, 7, 13); silme(c, d * 166 - 48, -82, 96, k); kubbe(c, d * 166, -96, 45, { kasnak: 13, y: 0.82, kar: k }); }
    kubbe(c, 0, -104, 40, { kasnak: 12, y: 0.84, kar: k }); for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { baca(c, d * (92 + i * 54), -56, 26 + (i % 2) * 6, k); kubbe(c, d * (66 + i * 54), -58, 24.500, { kasnak: 5, y: 0.7, kar: k, alem: false }); }
    yuz(c, -330, 0, 660, 56, TAS, 4.4, 4); silme(c, -330, -56, 660, k); kut(c, koyu(TAS, 0.16), -330, -6, 660, 6);
    for (let i = 0; i < 7; i++) for (const d of [-1, 1]) { const x = d * (70 + i * 39); altPen(c, x, -8, 12, 17, TAS, "#7f978b"); ustPen(c, x, -42.5, 6, 8); }
    tacKapi(c, 0, 92, 106, k, { al: "#8aa89a", yazi: "#1f4a3a", ad: "sifa" });
  },
  tophane(c, k) {
    // solda eritme ocağının tuğla bacası, ardında kubbeler; kubbelerin tepesinde duman delikleri
    for (const [x, h] of [[-171, 212], [171, 184]]) { cokgen(c, yatay(c, x - 21, x + 21, "#cd9270", [0.5, "#a86c4e"], [1, "#6e4232"]), [[x - 22, -60], [x - 14, -h], [x + 14, -h], [x + 22, -60]]); for (let y = -70; y > -h + 8; y -= 5) cizgi(c, "rgba(236,212,180,.3)", 0.7, [x - 21 + (-60 - y) * 0.05, y], [x + 21 - (-60 - y) * 0.05, y]); kut(c, "#dcc8a0", x - 17, -h - 4, 34, 6); oval(c, "#2a1c18", x, -h - 4, 11, 1.8); }
    for (let i = -2; i <= 2; i++) { const x = i * 114; kubbe(c, x, -104, 50, { kasnak: 10, y: 0.6, kar: k, alem: false }); const y = -132; kut(c, yatay(c, x - 10, x + 10, "#d9c8a4", [0.5, "#bca680"], [1, "#7e6a4c"]), x - 9.500, y - 17, 19, 20); for (const d of [-5, 0, 5]) kut(c, "#2a1c18", x + d - 1.3, y - 13, 2.6, 11); cokgen(c, k ? "#f2f5f8" : "#6b7683", [[x - 12, y - 17], [x + 12, y - 17], [x, y - 29]]); }
    const T = "#cdb691"; almasik(c, -290, -98, 580, 98, T, 6, 4); kut(c, yatay(c, -290, 290, "rgba(255,246,220,.2)", [0.55, "rgba(60,36,20,0)"], [1, "rgba(60,36,20,.26)"]), -290, -98, 580, 98); silme(c, -290, -98, 580, k, T);
    for (let i = -2; i <= 2; i++) { const x = i * 114, orta = i === 0, w = orta ? 40 : 33, t = orta ? -76 : -66; for (const d of [-26, 0, 26]) if (!orta) ustPen(c, x + d, -78, 7, 11, T); c.fillStyle = dusey(c, t, 0, "#150d0b", "#3a231a"); kemerYol(c, x - w, x + w, t, t + 28, 0); c.fill();
      kirp(c, () => kemerYol(c, x - w, x + w, t, t + 28, 0), () => {   // içeride: ocağın ağzı ya da sıra sıra tunç namlular
        const dolu = !IS || (IS === 1 && i < 0); if (i === -1 || i === 1) { if (dolu) isik(c, x, -16, 54, "255,140,50", 0.75); kut(c, "#6a3f2e", x - 22, -38, 44, 38); for (let j = 1; j < 7; j++) cizgi(c, "rgba(220,160,120,.2)", 0.7, [x - 22, -j * 5.4], [x + 22, -j * 5.4]); c.fillStyle = dolu ? "#ffb04a" : "#1c1210"; kemerYol(c, x - 11, x + 11, -24, -15, 0); c.fill(); if (dolu) { c.fillStyle = "#ffe9a8"; kemerYol(c, x - 6, x + 6, -16, -9, 0); c.fill(); } }
        else if (dolu) for (let j = 0; j < 4; j++) { const Y = -5 - (j > 2 ? 10 : 0), X = x - 18 + (j % 3) * 18 + (j > 2 ? 9 : 0); oval(c, "#7a5a26", X, Y, 8, 8); oval(c, "#d9ae56", X - 0.8, Y - 0.8, 6.600, 6.600); oval(c, "#1c1210", X, Y, 3.2, 3.2); } });
      kemerTas(c, x - w, x + w, t, t + 28, 7, 17, "#efe4cc", "#a8584a"); }
    for (let i = 0; i <= 5; i++) { const x = -285 + i * 114; const X = Math.max(-292, Math.min(284, x - 5)); yuz(c, X, 0, 11, 88, acik(T, 0.12), 6, i); cokgen(c, k ? "#f4f7fa" : acik(T, 0.3), [[X, -88], [X + 11, -88], [X + 9, -95], [X + 2, -95]]); }
    yaziKusak(c, -26, -92, 52, 11, "#7a1f2b", "#e6bf62", "tophane");
  },
  kasimpasa(c, k) {
    // yan yana beş göz: taş ayaklar, sivri kemer, kiremit çatı; içlerinde kızakta kadırgalar
    for (let i = 0; i < 5; i++) { const X = -235 + i * 94, m = X + 47, T = "#d6c8a4", a = X + 10, b = X + 84; yuz(c, X, 0, 94, 74, T, 5, i + 2); c.fillStyle = dusey(c, -66, 0, "#1a120f", [0.6, "#33241b"], [1, "#54402e"]); kemerYol(c, a, b, -66, -32, 0); c.fill();
      kirp(c, () => kemerYol(c, a, b, -66, -32, 0), () => { for (let j = 0; j < 5; j++) cizgi(c, "rgba(140,104,66,.3)", 1, [a, -20 - j * 10], [b, -20 - j * 10]); kut(c, dusey(c, -12, 0, "rgba(210,180,130,0)", "rgba(210,180,130,.35)"), a, -12, 74, 12);
        const hal = IS ? (IS === 1 && i === 3 ? 0 : -1) : [2, 1, 2, 0, 2][i]; if (hal < 0) { for (const d of [-1, 1]) cizgi(c, "#6a4726", 2.6, [m + d * 30, 0], [m + d * 19, -13]); return; } if (hal === 0) { for (let j = 0; j < 7; j++) { const Y = -4 - Math.floor(j / 3) * 7 - (j > 5 ? 0 : 0), x = m - 20 + (j % 3) * 14 + (j > 2 ? 5 : 0); oval(c, "#7a5230", x, Y, 6.400, 4.200); oval(c, "#e0bd8a", x, Y, 5.2, 3.2); } return; }
        // kadırganın pruvası: karşıdan
        for (const d of [-1, 1]) { cizgi(c, "#6a4726", 2.6, [m + d * 34, 0], [m + d * 21, -24]); cizgi(c, "#7a5532", 2.2, [m + d * 27, 0], [m + d * 14, -15]); } const g = () => { c.beginPath(); c.moveTo(m - 27, -40); c.bezierCurveTo(m - 26, -18, m - 12, -7, m, -6); c.bezierCurveTo(m + 12, -7, m + 26, -18, m + 27, -40); c.closePath(); };
        if (hal === 1) { for (let j = 0; j < 6; j++) { const q = 1 - j * 0.1; c.strokeStyle = koyu("#c08e56", j * 0.09); c.lineWidth = 2.4 - j * 0.2; c.beginPath(); c.moveTo(m - 27 * q, -40 + j * 0.8); c.bezierCurveTo(m - 26 * q, -18, m - 12 * q, -7, m, -6 - j * 0.6); c.bezierCurveTo(m + 12 * q, -7, m + 26 * q, -18, m + 27 * q, -40 + j * 0.8); c.stroke(); } cizgi(c, "#8a5e34", 4, [m, -5], [m, -43]); }
        else { g(); c.fillStyle = yatay(c, m - 27, m + 27, "#a8703e", [0.4, "#8a5a30"], [1, "#4a2c18"]); c.fill(); kirp(c, g, () => { for (let j = 1; j < 6; j++) { c.strokeStyle = "rgba(40,20,8,.45)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(m - 27, -40 + j * 5.4); c.bezierCurveTo(m - 22, -20 + j * 4, m - 10, -8 + j * 2, m, -7 + j * 1.6); c.bezierCurveTo(m + 10, -8 + j * 2, m + 22, -20 + j * 4, m + 27, -40 + j * 5.4); c.stroke(); } kut(c, i === 2 ? "#a8302c" : i === 0 ? "#2f5f7e" : "#2c6a4e", m - 30, -40, 60, 5); }); cizgi(c, "#5e3a1e", 3.4, [m, -5], [m, -42]); }
        kut(c, "#7a5230", m - 33, -43, 66, 3.6); kut(c, "#c89a5a", m - 33, -43, 66, 1.2); cokgen(c, "#6a4424", [[m - 5, -47], [m + 5, -47], [m + 3, -40], [m - 3, -40]]); oval(c, "#d8ac48", m, -49, 3, 3.6); });
      kemerTas(c, a, b, -66, -32, 5.4, 19, "#efe4cc", "#b99a74"); for (const x of [X, X + 86]) { yuz(c, x, 0, 9, 70, acik(T, 0.1), 5, x | 0); kut(c, acik(T, 0.44), x - 1.4, -36, 11.800, 3); }
      cati(c, X - 3, X + 97, -71, 34, { gir: 45, b: 5, kar: k }); }
  },
  yeniodalar(c, k) {
    // ardında ikinci koğuş sırası; önde altı taş revak, üstü ahşap çatkı, geniş saçaklı koğuş
    kut(c, "#cbb890", -262, -112, 524, 26); cati(c, -274, 274, -108, 27, { gir: 27, b: 6, kar: k, renk: "#97503a" }); for (let i = 0; i < 6; i++) if (Math.abs(i - 2.5) > 0.6) baca(c, -225 + i * 90, -124, 24, k);
    const T = "#dccfae"; yuz(c, -310, 0, 620, 47, T, 5, 4); for (let i = 0; i < 16; i++) { const x = -291 + i * 38.8; if (Math.abs(x) < 50) continue; c.fillStyle = dusey(c, -38, 0, "#241813", "#5a412e"); kemerYol(c, x - 13.5, x + 13.5, -38, -24, 0); c.fill(); kut(c, "#6a4426", x - 5, -21, 10, 21); cizgi(c, "#2a1810", 0.8, [x, -21], [x, 0]); if (i % 3 === 0) kut(c, "#a8302c", x - 10, -27, 4, 9); kemerTas(c, x - 13.5, x + 13.5, -38, -24, 3.4, 11, "#efe4cc", "#a8584a"); }
    siva(c, -310, -86, 620, 40, "#eadfc6", 1.4, 6); kut(c, "#7a5232", -312, -50, 624, 4.4); kut(c, "#5e3c22", -312, -46, 624, 1.4); kut(c, "#7a5232", -310, -68, 620, 1.6); for (let i = 0; i < 32; i++) { const x = -310 + i * 20; kut(c, "#8a6040", x - 1, -86, 2.2, 37); }
    for (let i = 0; i < 31; i++) { const x = -300 + i * 20; if (i % 2 || Math.abs(x) < 50) { if (Math.abs(x) >= 50) cizgi(c, "#8a6040", 1.6, [x - 9, -50], [x + 9, -84]); continue; } kut(c, "#6a4528", x - 6.6, -80, 13.2, 22); kut(c, "#231814", x - 5, -78.4, 10, 19); for (const q of [-2.5, 0, 2.5]) cizgi(c, "#8a6040", 0.8, [x + q, -78], [x + q, -59.6]); for (const d of [-1, 1]) kut(c, d < 0 ? "#9a6a40" : "#6e4826", x + d * 8.2 - 1.7, -80, 3.4, 22); }
    kut(c, "rgba(40,22,12,.4)", -310, -86, 620, 6); for (let i = 0; i < 22; i++) { const x = -308 + i * 29.4; cizgi(c, "#6a4528", 1.8, [x, -76], [x - 5, -86]); } cati(c, -326, 326, -84, 36, { gir: 38, b: 6, kar: k }); for (const x of [-268, -176, 96, 188, 262]) baca(c, x, -98, 32, k);
    tacKapi(c, 0, 90, 120, k, { almasik: 1, r: "#dccba4", yazi: "#7a1f2b", ad: "ocak", al: "#a8483a", tepelik: false }); kubbe(c, 0, -128, 38, { kasnak: 9, y: 0.76, kar: k });
  },
  harem(c, k) {
    const T = "#e8dec8", mv = mvK(k);
    // Adalet Kulesi: kare gövde, küçük pencereler, alçak kurşun külah
    { const x = -256; yuz(c, x - 15, -50, 30, 172, "#e4d8bc", 5, 8); for (let j = 0; j < 4; j++) for (const d of [-6, 6]) ustPen(c, x + d, -96 - j * 26, 5, 10); kut(c, acik(T, 0.4), x - 18, -224, 36, 4); for (const d of [-9, 0, 9]) pen(c, x + d, -204, 5.6, 13, "#3a3230"); cokgen(c, k ? "#f2f5f8" : yatay(c, x - 19, x + 19, "#a9b3be", [0.5, "#7f8a97"], [1, "#55606c"]), [[x - 20, -224], [x + 20, -224], [x, -248]]); cizgi(c, "#d8ac48", 1.6, [x, -247], [x, -258]); }
    for (const [x, h] of [[-292, 124], [-214, 96], [288, 128], [304, 102]]) if (!IS || (IS === 1 && x < 0)) selvi(c, x, -50, h, mv, x);
    // Hünkâr Sofası: küp gövde, büyük kubbe; iki sıra pencere, arasında çini kuşak
    kubbe(c, 8, -155, 62, { kasnak: 15, y: 0.8, kar: k }); yuz(c, -62, -56, 140, 82, T, 4.4, 6); silme(c, -62, -138, 140, k, T); cini(c, -58, -106, 132, 11, 11, 0, 4); kut(c, "#d8ac48", -58, -107, 132, 1); kut(c, "#d8ac48", -58, -95.500, 132, 1); for (let i = 0; i < 6; i++) { ustPen(c, -47 + i * 22, -113, 9, 17, T); altPen(c, -47 + i * 22, -64, 11, 17, T, "#8fb0b0"); }
    // solda Valide Sultan dairesi (eskiden beri duran bölüm)
    for (let i = 0; i < 3; i++) { baca(c, -206 + i * 48, -108, 34, k); kubbe(c, -186 + i * 48, -117, 22.5, { kasnak: 7, y: 0.78, kar: k, alem: i === 1 }); } yuz(c, -214, -56, 152, 52, "#e2d6ba", 4.4, 2); silme(c, -214, -108, 152, k); for (let i = 0; i < 7; i++) { ustPen(c, -202 + i * 21.4, -88, 7.4, 12); altPen(c, -202 + i * 21.4, -63, 9.4, 13, T, "#8fb0b0"); }
    // sağda ahşap şahnişinli daireler
    yuz(c, 78, -56, 178, 28, "#e2d6ba", 4.4, 3); siva(c, 78, -118, 178, 35, "#e9d9bb", 1.2, 9); cati(c, 70, 266, -116, 30, { gir: 30, b: 5, kar: k }); for (const x of [104, 226]) baca(c, x, -130, 30, k); for (let i = 0; i < 3; i++) { const x = 106 + i * 58; for (const d of [-17, 17]) cizgi(c, "#6a4528", 2.2, [x + d, -84], [x + d * 0.6, -70]); kut(c, "rgba(40,22,12,.3)", x - 20, -84, 44, 6); kut(c, yatay(c, x - 21, x + 21, "#a5452f", [0.6, "#8c3527"], [1, "#6a251c"]), x - 21, -118, 42, 34); for (const d of [-10.500, 10.500]) kafes(c, x + d - 8.500, -112, 17, 24); kut(c, "#d8ac48", x - 21, -85.500, 42, 1.4); } for (let i = 0; i < 8; i++) altPen(c, 92 + i * 21.4, -61, 8.6, 12, T, "#8fb0b0");
    // bahçe set duvarı: kemerli mahzenler, payandalar, mermer korkuluk
    const S = "#cdbf9d"; yuz(c, -316, 0, 632, 56, S, 5.6, 9); for (let i = 0; i < 10; i++) { const x = -285 + i * 63.300; c.fillStyle = dusey(c, -42, 0, "#2a1e18", [0.7, "#4a3828"], [1, "#6a543c"]); kemerYol(c, x - 19, x + 19, -42, -24, 0); c.fill(); kemerTas(c, x - 19, x + 19, -42, -24, 4.4, 13, "#e9dec4", "#b9a884"); const X = x + 31.600; if (i < 9) cokgen(c, yatay(c, X - 6, X + 6, acik(S, 0.24), koyu(S, 0.2)), [[X - 4, -48], [X + 4, -48], [X + 7, 0], [X - 7, 0]]); }
    kut(c, k ? "#f6f9fb" : "#f2ead8", -320, -60, 640, 5); kut(c, "#d9cfb8", -318, -68, 636, 2.6); for (let i = 0; i < 80; i++) kut(c, i % 10 ? "#e9dfca" : "#f6efdf", -317 + i * 8, -67, i % 10 ? 2.4 : 4.4, 9); if (k) karSer(c, -318, -68, 636, 2.6, 4);
  },
};
// kubbe örneği bulunan camilerde kasnağın yeri: [y, yarıçap, basıklık]
const D = (Y, R, k) => d => { const q = Math.abs(d) / R; return q < 1 ? Y + R * k * Math.sqrt(1 - q * q) + 10 : 0; };
// w: yarı en (px) · y: yer çizgisi · h: iskelenin en yüksek yeri · m: bir metre (px) · sil: gövdenin tepesi · mn: minareler [x, boy] · eski: baştan beri duran bölüm
export const ESERLER = {
  selimiye: { w: 206, y: 555, h: 522, m: 6.94, sil: d => Math.max(D(237, 113, 0.84)(d), Math.abs(d) < 160 ? 190 : 150), mn: [[-172, 495], [172, 495], [-215, 520], [215, 520]], kub: [0, 237, 113, 95] },
  yenicami: { w: 214, y: 555, h: 540, m: 6.94, sil: d => Math.max(D(250, 91, 0.8)(d), Math.abs(d) < 180 ? 214 : 140), mn: [[-235, 536], [235, 536]], kub: [0, 250, 91, 73] },
  selatin: { w: 222, y: 556, h: 518, m: 7.1, sil: d => Math.max(D(258, 94, 0.8)(d), Math.abs(d) < 186 ? 222 : 144), mn: [[-154, 486], [154, 486], [-201, 514], [201, 514], [-243, 496], [243, 496]], kub: [0, 258, 94, 75] },
  kirkcesme: { w: 600, y: 590, h: 292, m: 9, sil: () => 280, mn: [] },
  darussifa: { w: 495, y: 595, h: 238, m: 15, k: 1.5, sil: d => { const x = Math.abs(d) / 1.5; return 1.5 * (x < 48 ? Math.max(118, D(104, 40, 0.84)(x)) : Math.abs(x - 166) < 48 ? Math.max(84, D(96, 45, 0.82)(x - 166)) : 80); }, mn: [], kub: [0, 156, 60, 50] },
  tophane: { w: 464, y: 600, h: 262, m: 16, k: 1.6, eski: [-470, -92], sil: d => 1.6 * (Math.abs(((d / 1.6 + 57 + 114 * 5) % 114) - 57) < 46 ? 146 : 104), mn: [] },
  kasimpasa: { w: 480, y: 620, h: 222, m: 20, k: 2, sil: d => { const x = ((d / 2 + 235) % 94 + 94) % 94; return 2 * (71 + 34 * (1 - Math.min(1, Math.abs(x - 47) / 45))); }, mn: [] },
  yeniodalar: { w: 490, y: 595, h: 262, m: 15, k: 1.5, sil: d => 1.5 * (Math.abs(d) < 68 ? 166 : Math.abs(d) < 400 ? 128 : 108), mn: [] },
  harem: { w: 442, y: 590, h: 300, m: 14, k: 1.4, eski: [-470, -89], sil: d => { const x = d / 1.4; return 1.4 * (Math.abs(x - 8) < 74 ? Math.max(144, D(155, 62, 0.8)(x - 8)) : x > 66 && x < 268 ? 148 : 62); }, mn: [] },
};
export const cephe = (c, id, x, y, q, k, e = {}) => { const o = (ESERLER[id].k || 1) * q; MV = e.mv || ""; IS = e.is || 0; c.save(); c.translate(x, y); c.scale(o, o); CIZ[id](c, k); c.restore(); MV = ""; IS = 0; };
// ---------- su kemeri vadinin içinde, kendi yerinde çizilir
const SK = { x0: -30, x1: 1230, ust: 306, k: 126 }, vadi = x => 590 - 176 * Math.pow(Math.abs(x - 600) / 630, 2.6);
const sukemeri = (c, k) => suKemeri(c, SK.x0, SK.x1, SK.ust, vadi, { k: SK.k, kar: k, sira: 11, kat: 1.02 });
CIZ.kirkcesme = (c, k) => { c.save(); c.translate(-600, -590); sukemeri(c, k); c.restore(); };
const kemerler = () => { const n = Math.round((SK.x1 - SK.x0) / SK.k), e = (SK.x1 - SK.x0) / n, ara = SK.ust + SK.k * 1.02, L = []; for (let i = 0; i < n; i++) { const m = SK.x0 + (i + 0.5) * e, dip = vadi(m), t = ara + e * 0.12, u = SK.ust + e * 0.2; if (dip - t > e * 0.5) L.push([m, e * 0.33, t, Math.min(t + e * 0.42, dip - e * 0.1), dip]); if (dip - u > e * 0.55) L.push([m, e * 0.27, u, u + e * 0.34, Math.min(ara - e * 0.07, dip)]); } return L; };
export { SK, vadi, kemerler };
