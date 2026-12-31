// kulart.js (2.71): Külliye sayfasının resmi. Padişahın vakfı iki katlı bir arsada yükselir: aşağıda taş yollu avlu, iki yanında revaklı kanatlar (medrese, imaret);
// merdivenle çıkılan sette cami, solunda darüşşifa, sağında hamam. Biten bölüm tam, süren bölüm iskelesiyle, başlanmamış bölüm ipli arsa olarak görünür.
// Ölçü 1200 × 900; göz yerden 11 m yukarıda (B), set avludan SET metre yüksek.
// D = { u: { cami, medrese, imaret, darussifa, hamam } (0..1), min: 2|4|6, cini: renk, ek: { sebil, lale, kutup, turbe, arasta }, bit, bos }
// kulDur(c, D, p, s): duran arka · kulOn(c, D, s): duran ön (saydam) · kulCanli(c, t, D, p, s, on): insanlar, duman · vincCanli: ip ve taş
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, kirp, gok, selvi, agac, tasDuvar, almasik, kemerYol, kemerTas, kubbe, minare, sutun, buhar, kazan, alev } from "./mimari.js";
import { mvs, KIR, sirt, uzakSirt, yamac, deniz, karsiKiyi, kagni } from "./acikart.js";
import { yuz, silme, pen, ustPen, altPen, baca, tacKapi, cephe } from "./eserresim.js";
import { insaat, DUR } from "./insaatkit.js";
import { selatin, cami } from "./cami.js";
import { selimiye, iskele } from "./eserart.js";
import { dukkan } from "./evler.js";
import { tulip, carnation } from "./bahceart.js";
import { USTA, MIMAR } from "./filmacilis.js";
import { cadir } from "./cadirart.js";
import { halktan, BOY, pof } from "./filmkit.js";
import { person, birds } from "./life.js";
import { guvercin } from "./hayvanart.js";
import { derin } from "./derin.js";
import { katman } from "./katman.js";

export const W = 1200, H = 900, B = derin(600, 410, 900, 11), SET = 4;
const TAU = Math.PI * 2, TAS = "#e0d4b8", SZ = 64, KX = 22, KZ0 = 28, KZ1 = 63, KH = 5.6, CZ = 95, CY = 478, CS = 400, K = insaat(B), P = B.P, m = B.m;
const mvK = s => mvs(s), kar = s => s === "kis";
const yerles = (c, X, Y, Z, fn, q = 1) => { const [x, y] = P(X, Y, Z); c.save(); c.translate(x, y); c.scale(q * m(Z) / 10, q * m(Z) / 10); fn(c); c.restore(); };   // cepheler 10 birim = 1 m çizilir

// ============================================================ arkadaki şehir
const SEHIR = {
  istanbul(c, s, k) {   // tepe: evlerin ardında Haliç, karşıda sırtlar
    karsiKiyi(c, s, -10, 1210, 428, 54, { toh: 3, cami: [[0.27, 1], [0.7, 0.9], [0.95, 1]] }); deniz(c, s, 0, W, 427, 478, { n: 90, b: 0.7 }); yamac(c, s, -10, 1210, x => 452 + 6 * Math.sin(x * 0.01), 486, 21, { sira: 2, boy: 34 });
  },
  edirne(c, s, k) {   // ova: alçak sırtlar, Selimiye, kavaklar, taş köprü
    uzakSirt(c, s, -10, 1210, 436, 40, 6); yamac(c, s, -10, 1210, x => 424 - 6 * Math.sin(x * 0.012), 486, 20, { sira: 3, boy: 50 }); selimiye(c, 344, 458, 92, { kar: k }); minare(c, 858, 456, 9, 104, { kar: k, serefe: 3 }); minare(c, 838, 456, 8, 74, { kar: k }); for (const [x, h] of [[308, 74], [384, 66], [884, 78], [896, 60], [24, 82], [1180, 80]]) selvi(c, x, 470, h, mvK(s), x);
  },
  bursa(c, s, k) {   // Uludağ: karlı doruk, meşeli etekler, yamaca yaslanmış evler
    const f = x => 420 - 236 * Math.exp(-Math.pow((x - 262) / 250, 2)) - 268 * Math.exp(-Math.pow((x - 930) / 330, 2)) - 60 * Math.exp(-Math.pow((x - 600) / 160, 2)) + 9 * Math.sin(x * 0.03) + 5 * Math.sin(x * 0.071 + 1), R = KIR[s];
    sirt(c, f, -10, 1210, 470, dusey(c, 150, 470, kat(R.uzak, "#6d86a0", 0.5), acik(R.uzak, 0.16))); kirp(c, () => { c.beginPath(); c.moveTo(-10, 480); for (let x = -10; x <= 1210; x += 4) c.lineTo(x, f(x)); c.lineTo(1210, 480); c.closePath(); }, () => {
      const kr = k ? 420 : s === "yaz" ? 218 : s === "guz" ? 250 : 286; c.fillStyle = "rgba(248,251,254,.94)"; c.beginPath(); c.moveTo(-10, 0); c.lineTo(1210, 0); for (let x = 1210; x >= -10; x -= 10) c.lineTo(x, Math.min(kr, f(x) + 90) + 22 * Math.sin(x * 0.06) + 12 * Math.sin(x * 0.17 + 2)); c.fill();
      for (let i = 0; i < 60; i++) { const x = rs(i * 3) * W, y = f(x) + 8 + rs(i * 7) * 150, d = x < 262 || (x > 600 && x < 930) ? -1 : 1; cizgi(c, i % 2 ? "rgba(60,80,110,.2)" : "rgba(255,255,255,.22)", 2 + rs(i) * 3, [x, y], [x + d * (14 + rs(i * 5) * 26), y + 30 + rs(i * 9) * 40]); } });
    const g = x => 408 - 40 * Math.sin(x * 0.0052 + 0.6) - 10 * Math.sin(x * 0.024); sirt(c, x => g(x) - 34, -10, 1210, 470, dusey(c, 330, 470, kat(R.uzak, R.orta, 0.7), R.orta)); yamac(c, s, -10, 1210, g, 486, 22, { sira: 4, boy: 80 }); cami(c, 350, 440, 74, { kar: k, toh: 3 }); cami(c, 860, 436, 66, { kar: k, toh: 5 });
  },
  konya(c, s, k) {   // bozkır: Mevlâna'nın turkuaz külahı, kerpiç evler, uzakta alçak dağlar
    const R = KIR[s]; uzakSirt(c, s, -10, 1210, 432, 62, 9); kut(c, dusey(c, 428, 490, k ? "#e6ecf1" : "#dcc08c", k ? "#d3dce4" : "#c6a468"), 0, 428, W, 62); if (!k) for (let i = 0; i < 40; i++) oval(c, i % 2 ? "rgba(255,244,206,.2)" : "rgba(120,80,30,.12)", rs(i * 3) * W, 436 + rs(i * 7) * 44, 40, 3); void R;
    for (let i = 0; i < 44; i++) { const x = -10 + i * 28 + rs(i) * 10, y = 441 + rs(i * 3) * 13, w = 18 + rs(i * 5) * 12, h = 11 + rs(i * 7) * 7; kut(c, dusey(c, y - h, y, k ? "#e3d8c4" : "#dcc49a", "#a88a5c"), x, y - h, w, h); kut(c, k ? "#f7fafc" : "#c9ac78", x - 1, y - h - 2, w + 2, 3); kut(c, "rgba(50,30,16,.6)", x + w * 0.3, y - h * 0.6, 3, 4); if (i % 5 === 2) agac(c, x + w, y + 2, 34 + rs(i) * 14, mvK(s), i); }
    { const x = 858, y = 456; kut(c, yatay(c, x - 26, x + 26, "#eadfc4", "#b7a680"), x - 30, y - 34, 60, 34); for (let i = 0; i < 14; i++) kut(c, i % 2 ? "#1f8f86" : "#34b0a4", x - 14 + i * 2, y - 66, 2.1, 34); cokgen(c, k ? "#eef4f7" : yatay(c, x - 15, x + 15, "#57c7ba", [0.5, "#2a9f94"], [1, "#136a62"]), [[x - 15, y - 65], [x + 15, y - 65], [x, y - 96]]); cizgi(c, "#d8ac48", 1.4, [x, y - 95], [x, y - 104]); kubbe(c, x - 24, y - 34, 10, { kar: k, alem: false }); kubbe(c, x + 24, y - 34, 10, { kar: k, alem: false }); minare(c, x + 40, y, 7, 80, { kar: k }); }
    cami(c, 346, 456, 78, { kar: k, toh: 4, tas: "#e2cfa4" });
  },
};

// ============================================================ yer: üst set, istinat duvarı, merdiven, avlu
function setCiz(c, D, s) {
  const k = kar(s), R = KIR[s], y1 = P(0, SET, 150)[1], y0 = P(0, SET, SZ)[1]; kut(c, dusey(c, y1, y0, acik(R.cayir[0], 0.06), R.cayir[1]), 0, y1, W, y0 - y1 + 14); for (let i = 0; i < 50; i++) { const y = y1 + 4 + rs(i * 3) * (y0 - y1); oval(c, i % 2 ? "rgba(255,250,214,.14)" : "rgba(40,50,20,.08)", rs(i * 7) * W, y, 40, 2.6); }
  if (D.bos) return; const tasli = D.u.cami >= 1; B.yer(c, -27, 27, SZ, 90, (g, e, b) => { if (tasli) tasDuvar(g, 0, 0, e, b, k ? "#dfe6ec" : "#d2c19a", 60, 8, { derz: 0.16 }); else { kut(g, k ? "#dbe0e4" : "#c4a878", 0, 0, e, b); for (let i = 0; i < 90; i++) oval(g, i % 2 ? "rgba(255,246,222,.24)" : "rgba(90,60,30,.12)", rs(i * 3) * e, rs(i * 7) * b, 70, 20); } }, SET);
}
function duvarCiz(c, D, s) {   // setin ön duvarı: sivri kemerli gözler, ortada merdiven
  const k = kar(s), T = "#d6c8a6", y0 = P(0, 0, SZ)[1], y1 = P(0, SET, SZ)[1], q = m(SZ);
  if (D.bos) {   // el değmemiş yamaç
    const R = KIR[s], f = x => y1 + 3 + 4 * Math.sin(x * 0.02), L = []; for (let x = -10; x <= 1210; x += 20) L.push([x, f(x)]); cokgen(c, dusey(c, y1, y0 + 26, R.cayir[1], koyu(R.cayir[1], 0.12)), [...L, [1210, y0 + 30], [-10, y0 + 30]]); for (let i = 0; i < 46; i++) { const x = rs(i * 3) * W, y = y1 + 10 + rs(i * 7) * (y0 - y1 - 22); oval(c, "rgba(20,30,16,.18)", x + 3, y + 3, 13, 4); oval(c, k ? "#e6edf1" : s === "guz" ? ["#a8702c", "#7a6a34"][i % 2] : ["#4e7a3e", "#648f4a"][i % 2], x, y, 11 + rs(i) * 7, 7 + rs(i) * 3); } return;
  }
  kut(c, "rgba(24,14,8,.22)", 0, y0 - 1, W, 8); yuz(c, -10, y0, 1220, y0 - y1, T, 6.4, 4); for (let X = -40; X <= 40; X += 4.7) { if (Math.abs(X) < 8.4) continue; const x = 600 + X * q, w = q * 1.35, t = y0 - q * 3.05, u = y0 - q * 1.9; c.fillStyle = dusey(c, t, y0, "#2c201a", [0.6, "#4b3a2b"], [1, "#6c5840"]); kemerYol(c, x - w, x + w, t, u, y0); c.fill(); kemerTas(c, x - w, x + w, t, u, 4, 13, "#efe4ca", "#b9a884"); }
  kut(c, k ? "#f6f9fb" : acik(T, 0.5), -10, y1 - 3, 1220, 5); kut(c, "rgba(50,30,18,.3)", -10, y1 + 2, 1220, 2.4); kut(c, k ? "#f6f9fb" : "#eee5cf", -10, y1 - 14, 1220, 3); for (let x = -8; x < W + 10; x += 9) kut(c, x % 90 < 9 ? "#f2ead6" : "#ddd1b4", x, y1 - 12, x % 90 < 9 ? 5 : 3, 10);
  const n = 10, X = 5.4, dz = 0.6; for (let i = n - 1; i >= 0; i--) { const Y = SET * i / n, Yu = SET * (i + 1) / n, Z = SZ - dz * (n - i); cokgen(c, k ? "#f4f7fa" : "#efe5cb", [P(-X, Yu, Z), P(X, Yu, Z), P(X, Yu, Z + dz), P(-X, Yu, Z + dz)]); cokgen(c, k ? "#cdd6de" : "#c7b790", [P(-X, Y, Z), P(X, Y, Z), P(X, Yu, Z), P(-X, Yu, Z)]); }
  { const a = P(-X, SET, SZ), b = P(X, SET, SZ); kut(c, k ? "#eef2f5" : "#e6dabc", a[0], y1 - 15, b[0] - a[0], 16); }   // merdiven başı: korkuluk burada açık
  for (const d of [-1, 1]) { const Zb = SZ - dz * n; cokgen(c, d < 0 ? acik(T, 0.2) : koyu(T, 0.14), [P(d * X, 0, Zb), P(d * X, 0.9, Zb), P(d * X, SET + 0.9, SZ), P(d * X, SET, SZ)]); cokgen(c, k ? "#f6f9fb" : acik(T, 0.44), [P(d * X, 0.9, Zb), P(d * (X + 0.7), 0.9, Zb), P(d * (X + 0.7), SET + 0.9, SZ), P(d * X, SET + 0.9, SZ)]); cokgen(c, dusey(c, P(0, 1, Zb)[1], P(0, 0, Zb)[1], acik(T, 0.24), koyu(T, 0.08)), [P(d * X, 0, Zb), P(d * (X + 0.7), 0, Zb), P(d * (X + 0.7), 0.9, Zb), P(d * X, 0.9, Zb)]); const [x, y] = P(d * (X + 0.35), 0.9, Zb), r = m(Zb) * 0.34; oval(c, "#f2ead6", x, y - r, r, r); oval(c, "rgba(90,70,40,.3)", x + r * 0.3, y - r * 0.8, r * 0.6, r * 0.7); }
}
function avluCiz(c, D, s) {
  const k = kar(s), R = KIR[s], y0 = P(0, 0, SZ)[1] - 2, biten = D.bit; kut(c, dusey(c, y0, H, D.bos ? koyu(R.cayir[1], 0.05) : R.cayir[0], koyu(R.cayir[1], 0.05)), 0, y0, W, H - y0); for (let i = 0; i < 80; i++) { const u = Math.pow(rs(i * 3), 1.3), y = y0 + 8 + u * (H - y0); oval(c, i % 2 ? "rgba(255,250,214,.13)" : "rgba(40,50,20,.09)", rs(i * 7) * W, y, 40 + u * 50, 4 + u * 8); }
  if (!D.bos) {
    if (!biten) { for (let i = 0; i < 70; i++) { const u = Math.pow(rs(i * 5 + 1), 1.2), y = y0 + 12 + u * (H - y0), e = (0.4 + u) * 90; oval(c, k ? "rgba(150,140,128,.12)" : `rgba(178,142,92,${0.2 + rs(i) * 0.2})`, 600 + (rs(i * 7) - 0.5) * 1100, y, e, e * 0.16); } }
    const TS = k ? "#dbe2e8" : "#cdbb92"; B.yer(c, -26, 26, 50, 58, (g, e, b) => tasDuvar(g, 0, 0, e, b, TS, 46, 5, { derz: 0.18 })); B.yer(c, -3, 3, 18, 58, (g, e, b) => tasDuvar(g, 0, 0, e, b, TS, 40, 11, { derz: 0.18 })); B.yer(c, -26, 26, 37.5, 41.5, (g, e, b) => tasDuvar(g, 0, 0, e, b, TS, 40, 15, { derz: 0.18 }));
    for (const d of [-1, 1]) for (const [a, b] of [[18, 37.5], [41.5, 50]]) cokgen(c, k ? "#f6f9fb" : "#e6dabc", [P(d * 3, 0, a), P(d * 3.22, 0, a), P(d * 3.22, 0, b), P(d * 3, 0, b)]);
  }
  if (!k) for (let i = 0; i < 130; i++) { const u = Math.pow(rs(i * 3 + 9), 1.2), y = y0 + 10 + u * (H - y0), x = rs(i * 7 + 5) * W, z = B.z(y), X = (x - 600) / m(z), q = m(z) * 0.16; if (!D.bos && (Math.abs(X) < 3.4 || (z > 37 && z < 42) || z > 49.5)) continue; c.strokeStyle = i % 2 ? "rgba(70,96,44,.5)" : "rgba(160,176,90,.45)"; c.lineWidth = Math.max(0.7, q * 0.14); c.beginPath(); for (const d of [-1, 0, 1]) { c.moveTo(x + d * q * 0.3, y); c.quadraticCurveTo(x + d * q * 0.4, y - q * 0.6, x + d * q * 0.8, y - q); } c.stroke(); }
}

// ============================================================ yapılar (10 birim = 1 m)
function hamamCiz(c, k) {
  const T = "#d6c6a2"; { const x = 134; kut(c, yatay(c, x - 7, x + 7, acik(T, 0.24), [0.5, T], [1, koyu(T, 0.36)]), x - 6, -122, 12, 74); kut(c, acik(T, 0.3), x - 8, -125, 16, 4); kut(c, "#2a1c18", x - 4, -124.6, 8, 1.6); }
  kubbe(c, -80, -114, 60, { kasnak: 15, y: 0.78, kar: k }); for (const [x, r] of [[28, 38], [94, 31]]) { kubbe(c, x, -72, r, { kasnak: 8, y: 0.68, kar: k, alem: false }); for (let j = 0; j < 3; j++) for (let i = -2; i <= 2; i++) { const a = i * 0.36, q = 0.34 + j * 0.24, X = x + Math.sin(a) * r * Math.cos(q), Y = -72 - r * 0.68 * Math.sin(q); oval(c, "rgba(40,48,58,.5)", X, Y + 0.6, 2.3, 1.7); oval(c, "#ffeeb0", X, Y, 1.7, 1.3); } }
  almasik(c, -150, -99, 140, 99, T, 6, 5); kut(c, yatay(c, -150, -10, "rgba(255,246,220,.2)", [0.6, "rgba(60,36,20,0)"], [1, "rgba(60,36,20,.24)"]), -150, -99, 140, 99); silme(c, -150, -99, 140, k, T); yuz(c, -10, 0, 160, 64, T, 5, 8); silme(c, -10, -64, 160, k, T); for (const x of [-134, -26]) { ustPen(c, x, -62, 9, 16, T); altPen(c, x, -10, 11, 16, T); } for (let i = 0; i < 4; i++) pen(c, 12 + i * 36, -38, 6, 10, "#3a3230"); tacKapi(c, -80, 58, 86, k, { r: "#e6dabc" });
}
function kutupCiz(c, k, cn) {   // kütüphane: rutubete karşı kemerli bodrum üstünde, kubbeli küp
  yuz(c, -56, 0, 112, 24, "#cfc1a0", 5, 2); for (const x of [-36, 0, 36]) { c.fillStyle = "#2c201a"; kemerYol(c, x - 9, x + 9, -17, -9, 0); c.fill(); kemerTas(c, x - 9, x + 9, -17, -9, 2.6, 9, "#efe4ca", "#b9a884"); }
  kubbe(c, 0, -92, 45, { kasnak: 12, y: 0.82, kar: k }); yuz(c, -50, -24, 100, 56, TAS, 4.4, 6); silme(c, -50, -80, 100, k); kut(c, dusey(c, -76, -69, acik(cn, 0.16), koyu(cn, 0.2)), -50, -76, 100, 6); for (let i = 0; i < 16; i++) oval(c, "rgba(255,252,240,.9)", -47 + i * 6.3, -73, 1.5, 1.5); for (const x of [-30, 0, 30]) { ustPen(c, x, -52, 8, 13); if (x) altPen(c, x, -28, 11, 15, TAS, "#7f978b"); }
  kut(c, "#e9dfc8", -13, -52, 26, 28); c.fillStyle = "#3a2820"; kemerYol(c, -8, 8, -48, -41, -24); c.fill(); kut(c, "#7a4c2a", -6.600, -40, 13.200, 16); cizgi(c, "#2a1810", 0.8, [0, -40], [0, -24]); for (let i = 0; i < 5; i++) { kut(c, i % 2 ? "#d9ccaa" : "#ece1c6", -13 - i * 2.4, -24 + i * 4.8, 26 + i * 4.8, 4.9); }
}
function turbeCiz(c, k, cn) {   // sekizgen türbe: öne bakan yüz geniş, yanları dönük; önünde üç gözlü revak
  const T = "#e6dcc4"; kubbe(c, 0, -88, 43, { kasnak: 12, y: 0.86, kar: k }); for (const [x, w, g] of [[-49, 27, 0.02], [22, 27, 0.26], [-22, 44, 0]]) { const r = g ? koyu(T, g) : T; yuz(c, x, 0, w, 78, r, 4.4, x + 60); const o = x + w / 2, q = w / 44; c.save(); c.translate(o, 0); c.scale(q, 1); ustPen(c, 0, -48, 12, 18, r); altPen(c, 0, -8, 14, 19, r, "#7f978b"); c.restore(); } silme(c, -49, -78, 98, k, T); kut(c, dusey(c, -74, -67, acik(cn, 0.16), koyu(cn, 0.2)), -49, -74, 98, 6); for (let i = 0; i < 15; i++) oval(c, "rgba(255,252,240,.9)", -46 + i * 6.6, -71, 1.5, 1.5);
  kut(c, dusey(c, -46, 0, "#3a2c24", "#6a5440"), -27, -40, 54, 40); kut(c, "#6a4426", -8, -26, 16, 26); cizgi(c, "#2a1810", 0.8, [0, -26], [0, 0]); for (let i = 0; i < 3; i++) { const a = -27 + i * 18; c.fillStyle = "#efe5cd"; c.beginPath(); c.rect(a, -46, 18, 18); kemerYol(c, a + 2, a + 16, -40, -31, -28, 1); c.fill("evenodd"); kemerTas(c, a + 2, a + 16, -40, -31, 2.4, 9, "#f4ead0", "#a8584a"); } for (let i = 0; i <= 3; i++) sutun(c, -27 + i * 18, -30, 0, 1.7, { renk: "#efe6d2" }); cokgen(c, k ? "#f4f7fa" : "#76828f", [[-32, -46], [32, -46], [26, -54], [-26, -54]]); kut(c, "rgba(40,24,14,.3)", -29, -46, 58, 2);
}
function sebilCiz(c, k, cn) {   // çokgen sebil: tunç şebekeler, geniş saçak, kurşun külah
  const T = "#f0e8d4"; oval(c, "rgba(24,14,8,.3)", 2, 0, 34, 4.4); cokgen(c, k ? "#e6edf2" : "#d9cfb6", [[-30, 0], [30, 0], [26, -4], [-26, -4]]);
  for (const [a, b, g] of [[-23, -10, 0.12], [10, 23, 0.26], [-10, 10, 0]]) { const r = koyu(T, g); kut(c, dusey(c, -40, 0, r, koyu(r, 0.1)), a, -40, b - a, 38); kut(c, koyu(r, 0.12), a, -13, b - a, 1.4); c.fillStyle = "#1f1a18"; kemerYol(c, a + 1.6, b - 1.6, -35, -27, -14); c.fill(); kirp(c, () => kemerYol(c, a + 1.6, b - 1.6, -35, -27, -14), () => { c.strokeStyle = "#c99a3e"; c.lineWidth = 0.6; c.beginPath(); for (let i = 0; i < 9; i++) { const x = a + (b - a) * i / 8; c.moveTo(x, -36); c.lineTo(x, -14); } for (let y = -34; y < -14; y += 2.6) { c.moveTo(a, y); c.lineTo(b, y); } c.stroke(); }); kemerTas(c, a + 1.6, b - 1.6, -35, -27, 1.6, 9, "#fbf4e2", "#a8584a"); for (let i = 0; i < 3; i++) { const x = a + (b - a) * (i + 1) / 4; oval(c, "#b0713e", x, -13.600, (b - a) * 0.07, 0.9); kut(c, "#8a5228", x - (b - a) * 0.05, -13.600, (b - a) * 0.1, 1.2); } }
  for (const x of [-23, -10, 10, 23]) sutun(c, x, -38, -3, 1.1, { renk: "#f6f0e0" }); kut(c, dusey(c, -45, -39, acik(cn, 0.16), koyu(cn, 0.2)), -24, -45, 48, 5.6); for (let i = 0; i < 11; i++) oval(c, "rgba(255,252,240,.95)", -21.500 + i * 4.3, -42.2, 1.2, 1.2); cokgen(c, "#7a4a2a", [[-36, -47], [36, -47], [25, -44], [-25, -44]]); cokgen(c, k ? "#f4f7fa" : yatay(c, -36, 36, "#a9b3be", [0.5, "#7f8a97"], [1, "#55606c"]), [[-37, -47], [37, -47], [9, -58], [-9, -58]]); for (const x of [-20, -7, 7, 20]) cizgi(c, "rgba(40,48,58,.32)", 0.5, [x * 1.7, -47.2], [x * 0.42, -58]); kubbe(c, 0, -58, 8, { y: 1, kar: k, al: 0.7 });
}
// ---------- yan kanatlar: revağın yüzü, arkasında oda kubbeleri ve bacalar
function kanatYuz(g, en, boy, im) {   // x yakından uzağa; 40 birim = 1 m
  const n = im ? 5 : 8, e = en / n, T = im ? "#dccfae" : TAS, ky = boy * 0.62; kut(g, dusey(g, 0, boy, "#2e221c", [0.6, "#54402f"], [1, "#7c654a"]), 0, 0, en, boy);
  for (let i = 0; i < n; i++) { const a = i * e; if (im && i === 2) { kut(g, "#241712", a + e * 0.32, boy * 0.3, e * 0.36, boy * 0.7); isik(g, a + e * 0.5, boy * 0.8, 70, "255,150,60", 0.6); kut(g, "#6a4426", a + e * 0.26, boy * 0.3, e * 0.07, boy * 0.7); kut(g, "#6a4426", a + e * 0.67, boy * 0.3, e * 0.07, boy * 0.7); } else { kut(g, "#d9ccae", a + e * 0.16, boy * 0.42, e * 0.3, boy * 0.58); kut(g, "#6a4426", a + e * 0.2, boy * 0.47, e * 0.22, boy * 0.53); cizgi(g, "#2a1810", 2, [a + e * 0.31, boy * 0.47], [a + e * 0.31, boy]); kut(g, "#d9ccae", a + e * 0.56, boy * 0.5, e * 0.26, boy * 0.3); kut(g, "#1f1814", a + e * 0.59, boy * 0.53, e * 0.2, boy * 0.24); for (let j = 1; j < 4; j++) cizgi(g, "#8d837a", 1.6, [a + e * (0.59 + j * 0.05), boy * 0.53], [a + e * (0.59 + j * 0.05), boy * 0.77]); } }
  g.fillStyle = dusey(g, 0, ky, acik(T, 0.2), T); g.beginPath(); g.rect(0, 0, en, ky); for (let i = 0; i < n; i++) kemerYol(g, (i + 0.07) * e, (i + 0.93) * e, boy * 0.16, boy * 0.45, ky, 1); g.fill("evenodd"); for (let i = 0; i < n; i++) kemerTas(g, (i + 0.07) * e, (i + 0.93) * e, boy * 0.16, boy * 0.45, e * 0.055, im ? 17 : 13, "#efe4ca", "#a8584a");
  for (let i = 0; i <= n; i++) { const x = i * e, r = im ? 13 : 8; if (im) { kut(g, yatay(g, x - r, x + r, "#f0e6cc", koyu(T, 0.2)), x - r, boy * 0.4, r * 2, boy * 0.6); } else { kut(g, yatay(g, x - r, x + r, "#fbf5e6", [0.4, "#e6dcc6"], [1, "#9a8d72"]), x - r, boy * 0.55, r * 2, boy * 0.45); kut(g, "#efe6d0", x - r * 1.7, boy * 0.5, r * 3.4, boy * 0.06); kut(g, "#d8ccb2", x - r * 1.6, boy * 0.955, r * 3.2, boy * 0.045); } }
  kut(g, acik(T, 0.46), 0, 0, en, boy * 0.04); kut(g, "rgba(50,30,18,.34)", 0, boy * 0.04, en, boy * 0.018);
}
function kanat(c, d, im, u, s) {   // d -1 medrese (solda), 1 imaret (sağda) · u: ne kadarı bitti
  const k = kar(s), X = d * KX, n = im ? 5 : 8, e = (KZ1 - KZ0) / n; if (u <= 0) return arsaIp(c, d);
  const duvar = Math.min(1, u / 0.72), kac = u >= 1 ? n : Math.floor(Math.max(0, (u - 0.72) / 0.28) * n), top = KH * duvar; cokgen(c, "rgba(24,14,8,.22)", [P(X, 0, KZ0), P(X, 0, KZ1), P(X - d * 1.7, 0, KZ1), P(X - d * 1.7, 0, KZ0)]);
  if (u >= 1) { cokgen(c, k ? "#eef3f6" : "#7c8894", [P(X, KH, KZ0), P(X, KH, KZ1), P(X + d * 14, KH, KZ1), P(X + d * 14, KH, KZ0)]); for (let i = n - 1; i >= 0; i--) { const Z = KZ0 + (i + 0.5) * e, [x, y] = P(X + d * (im ? 9.4 : 7), KH + 0.5, Z), q = m(Z); if (im ? i % 2 === 0 : i % 2) { const b = P(X + d * (im ? 4.6 : 4.4), KH, Z + e * 0.4); c.save(); c.translate(b[0], b[1]); c.scale(q / 10 * (im ? 1.7 : 1), q / 10 * (im ? 1.7 : 1)); baca(c, 0, 0, im ? 34 : 24, k); c.restore(); } kubbe(c, x, y, q * (im ? 2.9 : 2), { kasnak: q * 0.5, y: 0.72, kar: k, alem: im }); } }
  else for (const z of [KZ1]) cokgen(c, "#b5a684", [P(X, 0, z), P(X, top, z), P(X + d * 9, top, z), P(X + d * 9, 0, z)]);
  c.save(); if (u < 1) { c.beginPath(); c.moveTo(...P(X, -0.3, KZ0)); for (let i = 0; i <= n * 3; i++) { const z = KZ0 + (KZ1 - KZ0) * i / (n * 3), h = Math.min(KH, top + (duvar < 1 ? (rs(i * 3 + n) - 0.5) * 0.9 : 0)); c.lineTo(...P(X, h, z)); if (i < n * 3) c.lineTo(...P(X, h, z + (KZ1 - KZ0) / (n * 3))); } c.lineTo(...P(X, -0.3, KZ1)); c.closePath(); c.clip(); }
  B.yan(c, X, KZ0, KZ1, 0, KH, (g, en, boy) => kanatYuz(g, en, boy, im)); c.restore(); if (d > 0) cokgen(c, "rgba(60,36,20,.1)", [P(X, 0, KZ0), P(X, top, KZ0), P(X, top, KZ1), P(X, 0, KZ1)]);
  for (let i = n - 1; i >= n - kac; i--) { const Z = KZ0 + (i + 0.5) * e, [x, y] = P(X + d * 2.1, KH + 0.25, Z), q = m(Z); kubbe(c, x, y, q * Math.min(2.6, e * 0.47), { kasnak: q * 0.34, y: 0.6, kar: k, alem: false }); }
  if (u >= 1) { cokgen(c, k ? "#f6f9fb" : acik(TAS, 0.42), [P(X, KH - 0.12, KZ0), P(X, KH + 0.24, KZ0), P(X, KH + 0.24, KZ1), P(X, KH - 0.12, KZ1)]); return; }
  // iskele: dikmeler, atkılar, ızgara kalaslar
  const Xi = X - d * 0.95, ust = Math.min(KH, top + 0.7), N = 9; for (let j = N; j >= 0; j--) { const z = KZ0 + (KZ1 - KZ0) * j / N, q = m(z); for (const Xj of [X - d * 0.2, Xi]) cizgi(c, Xj === Xi ? "#a9773f" : "#7a5230", q * 0.1, P(Xj, 0, z), P(Xj, ust + 0.8, z)); }
  for (let Y = 1.8; Y <= ust + 0.1; Y += 1.8) { cokgen(c, "#b98a50", [P(X, Y, KZ0), P(Xi, Y, KZ0), P(Xi, Y, KZ1), P(X, Y, KZ1)]); cokgen(c, "#6e4a26", [P(Xi, Y, KZ0), P(Xi, Y - 0.12, KZ0), P(Xi, Y - 0.12, KZ1), P(Xi, Y, KZ1)]); } for (let j = 0; j < N; j += 2) { const z = KZ0 + (KZ1 - KZ0) * j / N; cizgi(c, "#8a5e34", m(z) * 0.06, P(Xi, 0, z), P(Xi, Math.min(ust, 1.8 * Math.floor(ust / 1.8) || ust), z + (KZ1 - KZ0) / N)); }
}
const kat18 = h => Math.floor(h / 1.8 + 0.06) * 1.8;
function arsaIp(c, d) {   // kazıklar arasında ip çekilmiş, temizlenmiş yer
  const a = d * (KX + 0.4), b = d * (KX + 8.4), Z = [30, 40, 50, 60]; cokgen(c, "rgba(116,80,42,.26)", [P(a, 0, 29), P(b, 0, 29), P(b, 0, 61), P(a, 0, 61)]); for (const X of [a, b]) for (let i = 0; i < Z.length; i++) { const q = m(Z[i]); cizgi(c, "#6e4826", q * 0.09, P(X, 0, Z[i]), P(X, 0.7, Z[i])); if (i) cizgi(c, "#e8d09a", Math.max(1, q * 0.03), P(X, 0.56, Z[i - 1]), P(X, 0.56, Z[i])); } for (const z of Z) cizgi(c, "#e8d09a", 1.1, P(a, 0.56, z), P(b, 0.56, z));
}
// ---------- önden görünen yapı: bitmişse tam, sürüyorsa iskeleli, başlanmadıysa boş arsa
const DOM = (Y, R, k) => d => { const q = Math.abs(d) / R; return q < 1 ? Y + R * k * Math.sqrt(1 - q * q) : 0; };
const ON = {   // X, Z: yeri · w: yarı en, h: boy (10 birim = 1 m) · q: ölçek · sil: gövdenin tepesi
  darussifa: { X: -47.5, Z: 95, w: 332, h: 142, q: 0.46, sil: d => { const x = Math.abs(d); return x < 48 ? 118 : Math.abs(x - 166) < 48 ? 112 : 66; }, ciz: (c, k, D, mv) => cephe(c, "darussifa", 0, 0, 1 / 1.5, k, { mv, is: D.u.darussifa < 1 ? 1 : 0 }) },
  hamam: { X: 47.5, Z: 95, w: 152, h: 160, q: 1, sil: d => Math.max(d < -8 ? 100 : 66, DOM(114, 60, 0.78)(d + 80), DOM(72, 38, 0.68)(d - 28), DOM(72, 31, 0.68)(d - 94)), ciz: (c, k) => hamamCiz(c, k) },
};
function onYapi(c, id, D, s) {
  const o = ON[id], u = D.u[id], k = kar(s), [x, y] = P(o.X, SET, o.Z), g = o.q * m(o.Z) / 10, w = o.w * g; if (u <= 0) return ipArsa(c, x - w, x + w, y, k); oval(c, "rgba(24,14,8,.2)", x, y, w * 1.06, 4);
  const ciz = () => { c.save(); c.translate(x, y); c.scale(g, g); o.ciz(c, k, D, mvK(s)); c.restore(); }; if (u >= 1) return ciz(); const Y = y - Math.max(8, o.h * g * u); basamakli(c, x - w - 30, x + w + 30, y, Y, 13, ciz); iskele(c, x - w - 4, x + w + 4, y + 1, X => Math.max(y - o.sil((X - x) / g) * g - 6, Y - 12), { en: 24, kt: 19, lw: 1.5 });
}
const basamakli = (c, x0, x1, y, Y, st, fn) => { const n = Math.round((x1 - x0) / st), e = (x1 - x0) / n; c.save(); c.beginPath(); c.moveTo(x0, y + 20); for (let i = 0; i < n; i++) { const q = Y + Math.round((rs(i * 7 + 3) - 0.5) * 4) * st * 0.24; c.lineTo(x0 + i * e, q); c.lineTo(x0 + (i + 1) * e, q); } c.lineTo(x1, y + 20); c.closePath(); c.clip(); fn(); c.restore(); };
function ipArsa(c, x0, x1, y, k) { cokgen(c, k ? "rgba(168,150,124,.5)" : "rgba(116,80,42,.28)", [[x0 + 12, y - 9], [x1 - 12, y - 9], [x1 + 4, y + 8], [x0 - 4, y + 8]]); const N = Math.max(3, Math.round((x1 - x0) / 42)); for (const [v, h] of [[-8, 6], [7, 9]]) for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N + (v < 0 ? (0.5 - i / N) * 22 : 0); cizgi(c, "#6e4826", 1.5, [x, y + v], [x, y + v - h]); if (i) { const p = x0 + (x1 - x0) * (i - 1) / N + (v < 0 ? (0.5 - (i - 1) / N) * 22 : 0); cizgi(c, "#e8d09a", 1, [p, y + v - h + 1.5], [x, y + v - h + 1.5]); } } }
const CSIL = d => { const a = Math.abs(d) / CS; return CS * Math.max(a < 0.19 ? 0.52 + 0.152 * Math.sqrt(1 - Math.pow(a / 0.19, 2)) : 0, a < 0.38 ? 0.45 : a < 0.44 ? 0.34 : 0.1); };
function camiCiz(c, D, s) {
  const u = D.u.cami, k = kar(s), o = { kar: k, minare: D.min, cini: D.cini, boylu: 1 }; if (u <= 0) return ipArsa(c, 410, 790, CY, k); oval(c, "rgba(24,14,8,.2)", 600, CY, CS * 0.54, 6); if (u >= 1) return selatin(c, 600, CY, CS, o);
  const Y = CY - Math.max(12, CS * 1.1 * u); { const by = CY - CS * 0.52, r = CS * 0.19, h = r * 0.8; if (Y < by + 4 && Y > by - h - 4) kirp(c, () => { c.beginPath(); c.rect(0, 0, W, Y + 4); }, () => { for (const f of [-1, -0.7, -0.36, 0.36, 0.7, 1]) { c.strokeStyle = "#8a5e36"; c.lineWidth = 2.2; c.beginPath(); c.ellipse(600, by, Math.abs(f) * r, h, 0, f < 0 ? Math.PI : Math.PI * 1.5, f < 0 ? Math.PI * 1.5 : TAU); c.stroke(); } cizgi(c, "#8a5e36", 2.2, [600, by], [600, by - h]); for (const q of [0.34, 0.7]) { const w = r * Math.sqrt(1 - q * q); cizgi(c, "#a87444", 1.6, [600 - w, by - h * q], [600 + w, by - h * q]); } }); }
  basamakli(c, 370, 830, CY, Y, 16, () => selatin(c, 600, CY, CS, { ...o, minare: 2 })); iskele(c, 420, 780, CY + 1, X => Math.max(CY - CSIL(X - 600) - 8, Y - 14), { en: 26, kt: 22, lw: 1.7 }); for (const d of [-1, 1]) { const x = 600 + d * CS * 0.49; iskele(c, x - 13, x + 13, CY + 1, () => Math.max(CY - CS * 1.02, Y - 14), { en: 13, kt: 20, lw: 1.1 }); }
}

// ============================================================ duran resim
export function kulDur(c, D, p, s) {
  const k = kar(s), mv = mvK(s); gok(c, W, 460, mv, { bulut: 4, toh: 6 + p.length }); isik(c, 930, 120, 380, "255,246,220", k ? 0.16 : 0.3); kut(c, kat(KIR[s].cayir[1], KIR[s].uzak, 0.3), 0, 430, W, 60); (SEHIR[p] || SEHIR.istanbul)(c, s, k); kut(c, dusey(c, 330, 476, `rgba(${KIR[s].pus},0)`, `rgba(${KIR[s].pus},.42)`), 0, 330, W, 146);
  setCiz(c, D, s); if (!D.bos) { onYapi(c, "darussifa", D, s); onYapi(c, "hamam", D, s); camiCiz(c, D, s); }
  if (D.ek.kutup) yerles(c, -25.5, SET, 84, g => kutupCiz(g, k, D.cini)); if (D.ek.turbe) { yerles(c, 25.8, SET, 84, g => turbeCiz(g, k, D.cini)); for (const [X, Z, h] of [[19.4, 82, 9], [32.4, 82, 10.4]]) { const [x, y] = P(X, SET, Z); selvi(c, x, y, m(Z) * h, mv, X); } }
  if (!D.bos) { for (const [X, Z, h, t] of [[-36, 70, 9.4, 1], [37, 70, 9, 1], [-29.500, 68, 6.4, 0], [30, 68, 6.200, 0]]) { const [x, y] = P(X, SET, Z); (t ? selvi : agac)(c, x, y, m(Z) * h, mv, X + 50); } }
  duvarCiz(c, D, s); avluCiz(c, D, s); if (D.bos) { bosArsa(c, s); return; } kanat(c, -1, 0, D.u.medrese, s); kanat(c, 1, 1, D.u.imaret, s);
  if (D.bit) for (const [X, Z, h] of [[-13.500, 45.500, 6.6], [13.500, 45.500, 6.8]]) dikili(c, X, Z, h, s);
  else { K.istif(c, 8.4, 45, 5, 2, 2, 3); K.yigin(c, 16.8, 44.6, 1.7, 1.3, "#d8c69a", 3); K.cardak(c, -18.6, 44, 6.6, k)(); }
}
const dikili = (c, X, Z, h, s) => { const [x, y] = P(X, 0, Z), q = m(Z); oval(c, kar(s) ? "#dfe6ec" : "#8a6c46", x, y, q * 1.1, q * 0.26); agac(c, x, y, q * h, mvs(s), X + 60); };
function bosArsa(c, s) {   // temel atılmadan: yamaçta ağaçlar, kazıklarla çizilmiş yer, ip
  const k = kar(s), mv = mvK(s); for (const [X, Z, h] of [[-30, 66, 7.4], [-20, 68, 6.4], [27, 66, 7.8], [36, 70, 6.6], [-9, 69, 5], [12, 70, 5.4]]) { const [x, y] = P(X, 3.6, Z); agac(c, x, y, m(Z) * h, mv, X + 40); } for (const [X, Z, h] of [[-24, 45, 6.4], [24.500, 42, 6.8]]) dikili(c, X, Z, h, s); { const [cx, cy] = P(15.8, 0, 29); cadir(c, cx, cy, m(29) * 4.2, "#efe6d0", { kar: k }); }
  const x = [-15, -5, 5, 15], z = [37, 46, 56]; cokgen(c, k ? "rgba(168,150,124,.5)" : "rgba(116,80,42,.26)", [P(-16, 0, 36), P(16, 0, 36), P(16, 0, 57), P(-16, 0, 57)]); for (const Z of z) for (let i = 0; i < x.length; i++) { cizgi(c, "#6e4826", m(Z) * 0.09, P(x[i], 0, Z), P(x[i], 0.8, Z)); if (i) cizgi(c, "#e8d09a", 1.5, P(x[i - 1], 0.62, Z), P(x[i], 0.62, Z)); } for (const X of x) cizgi(c, "#e8d09a", 1.4, P(X, 0.62, z[0]), P(X, 0.62, z[2]));
}
// ---------- önde duranlar (uzaktaki insanlar bunların ardından geçer)
export function kulOn(c, D, s) {
  const k = kar(s); if (D.bos) { K.istif(c, -13.4, 28, 3, 2, 2, 4); { const [x, by] = K.sehpa(c, 4.4, 24.5, 4.2); selatin(c, x, by, 4 * m(24.5) * 0.92, { minare: 4, tas: "#d8b880" }); } return; }
  if (D.ek.sebil) yerles(c, -9.5, 0, 36.6, g => sebilCiz(g, k, D.cini)); else if (!D.bit) K.torba(c, -8.500, 36);
  if (D.ek.lale) for (const d of [-1, 1]) tarh(c, d, s, D); if (D.ek.arasta) for (const d of [-1, 1]) arastaCiz(c, d, k);
  if (!D.bit) { if (!D.ek.lale) { K.tomruk(c, 7.4, 27, 5.4, 4, k); K.tekne(c, -6.2, 28.500); K.yigin(c, -9, 30, 1.6, 1.1, "#f0ebde", 5); } if (!D.ek.arasta) K.istif(c, D.ek.lale ? -16.4 : -15.6, 25, D.ek.lale ? 3 : 4, 2, 2, 7); duvarOn(c, k); vincOn(c); }
}
function tarh(c, d, s, D) {   // lale tarhı: taş kenar, sıra sıra laleler; kışın kar altından filizler
  const k = kar(s), x0 = 3.7, x1 = 11.2, z0 = 23.4, z1 = 33.6; void D; const L = [P(d * x0, 0, z1), P(d * x1, 0, z1), P(d * x1, 0, z0), P(d * x0, 0, z0)]; cokgen(c, "rgba(24,14,8,.24)", L.map(([x, y]) => [x + 5, y + 6])); cokgen(c, k ? "#f4f7fa" : "#e9dfc6", L); const q = 0.34, I = [P(d * (x0 + q), 0, z1 - q), P(d * (x1 - q), 0, z1 - q), P(d * (x1 - q), 0, z0 + q), P(d * (x0 + q), 0, z0 + q)]; cokgen(c, k ? dusey(c, I[0][1], I[2][1], "#e9eff3", "#dbe4ea") : dusey(c, I[0][1], I[2][1], "#6f9a4c", "#557f3a"), I);
  const N = 8, M = 11, RK = ["#d2323a", "#e8b43a", "#f2ece0", "#c2487e", "#8a3a86"]; for (let j = N - 1; j >= 0; j--) { const z = z0 + 0.9 + j * (z1 - z0 - 1.6) / (N - 1); for (let i = 0; i < M; i++) { const X = d * (x0 + 0.8 + i * (x1 - x0 - 1.6) / (M - 1) + (rs(i * 3 + j * 7) - 0.5) * 0.24), [x, y] = P(X, 0, z), h = m(z) * (0.62 + rs(i * 5 + j) * 0.16), r = RK[(Math.floor(j / 2) + (d > 0 ? 1 : 0)) % RK.length]; if (k) { for (const v of [-1, 0, 1]) cizgi(c, "#5a8f4a", h * 0.07, [x + v * h * 0.08, y], [x + v * h * 0.16, y - h * 0.3]); } else if (s === "yaz" && (i + j) % 3 === 0) carnation(c, x, y - h * 0.7, h * 0.24, r, i * 3 + j); else tulip(c, x, y, h, r, i * 7 + j * 3 + (d > 0 ? 50 : 0)); } }
}
function arastaCiz(c, d, k) {   // üç gözlü çarşı: taş ayaklar, sivri kemer, önü açık dükkân
  const Z = 25.4, X0 = d < 0 ? -22.6 : 12.4; B.on(c, X0, Z, g => { const w = 408, h = 150, n = 3, e = w / n; oval(g, "rgba(24,14,8,.28)", w / 2, 4, w * 0.54, 12); for (let i = 0; i < n; i++) kubbe(g, (i + 0.5) * e, -h - 8, e * 0.42, { y: 0.5, kasnak: 8, kar: k, alem: false }); kut(g, dusey(g, -h, 0, "#ddd0b0", "#c3b38e"), 0, -h, w, h); tasDuvar(g, 0, -h, w, h, "#ddd0b0", 15, 5); for (let i = 0; i < n; i++) { const a = i * e + 14, b = (i + 1) * e - 14; kirp(g, () => kemerYol(g, a, b, -h * 0.86, -h * 0.52, 0), () => { kut(g, "#1c120e", a, -h, b - a, h); dukkan(g, a, -h * 0.74, b - a, h * 0.74, 44, { mal: (i + (d > 0 ? 1 : 0)) % 3, ahsap: "#8a5e38" }); }); kemerTas(g, a, b, -h * 0.86, -h * 0.52, 10, 13, "#efe4ca", "#a8584a"); }
    for (let i = 0; i <= n; i++) kut(g, "rgba(50,30,18,.14)", i * e - 2, -h, 4, h); kut(g, k ? "#f4f7fa" : "#efe6d0", -6, -h - 6, w + 12, 9); kut(g, "rgba(50,30,18,.34)", 0, -h + 3, w, 5); });
}
// ---------- vincin altındaki duvar: ortada bir taşlık boşluk
export const BOSLUK = { x: 600, y: 866, en: 88, boy: 60 };
function duvarOn(c, k) {
  const { x, y, en, boy } = BOSLUK, u = y - boy / 2, a = y + boy / 2, r = "#dccfae"; oval(c, "rgba(24,14,8,.3)", x + 8, H - 1, 250, 12); for (const [X, w, i] of [[x - en / 2 - 176, 86, 1], [x - en / 2 - 90, 88, 2], [x + en / 2 + 2, 88, 3], [x + en / 2 + 90, 84, 4]]) tasBlok(c, X, u, w, boy, r, i, k); for (const [X, w, i] of [[x - 262, 130, 5], [x - 132, 132, 6], [x, 132, 7], [x + 132, 128, 8]]) tasBlok(c, X, a, w - 2, 30, koyu(r, 0.07), i, false);
  const D = 9; cokgen(c, k ? "#eef2f5" : acik(r, 0.3), [[x - en / 2, a], [x + en / 2, a], [x + en / 2 - D * 0.4, a - D], [x - en / 2 + D * 0.4, a - D]]);
}
export function tasBlok(c, x, y, w, h, r = "#e2d6b6", toh = 1, k = false) { const D = 9; cokgen(c, k ? "#f7fafc" : acik(r, 0.5), [[x, y], [x + w, y], [x + w - D * 0.5, y - D], [x + D * 0.5, y - D]]); kut(c, dusey(c, y, y + h, acik(r, 0.22), koyu(r, 0.14)), x, y, w, h); kut(c, "rgba(255,255,255,.36)", x, y, w, 2.4); kut(c, "rgba(70,48,26,.34)", x, y + h - 2, w, 2.4); kut(c, "rgba(70,48,26,.22)", x + w - 2, y, 2.4, h); for (let i = 0; i < 7; i++) { const X = x + w * (0.08 + rs(i * 3 + toh) * 0.8), Y = y + h * (0.2 + rs(i * 5 + toh) * 0.66); cizgi(c, "rgba(90,70,44,.28)", 1.5, [X, Y], [X + w * 0.08, Y - h * 0.08]); } }
export const VINC = { x: 600, y: 36, L: 258 };   // makara; ipin boyu
const sakul = (c, r) => { for (const d of [-74, 74]) { const X = 600 + d; cizgi(c, "rgba(255,244,214,.75)", 8, [X, 34], [X, 360]); cizgi(c, r, 4.4, [X, 30], [X, 362]); cokgen(c, yatay(c, X - 9, X + 9, "#f6d98a", [0.5, "#c9973c"], [1, "#7a5420"]), [[X - 5, 360], [X + 5, 360], [X + 9, 372], [X, 392], [X - 9, 372]]); } };   // iki şakul: taşın düşeceği yerin çizgileri
function vincOn(c) {   // ağaç vinç: solda dikme, tepede seren, göğüsleme, bocurgat
  const x = 74, y1 = 884, u = 22; oval(c, "rgba(24,14,8,.34)", x + 14, y1, 70, 9); for (const d of [-1, 1]) { cizgi(c, "#5a3a1e", 13, [x + d * 52, y1], [x, y1 - 120]); cizgi(c, "#96683a", 5, [x + d * 52 - 2, y1 - 2], [x - 2, y1 - 120]); }
  kut(c, yatay(c, x - 12, x + 12, "#b98a54", [0.4, "#8f6238"], [1, "#4a2e18"]), x - 12, u - 10, 24, y1 - u + 10); for (let y = u + 60; y < y1; y += 96) { kut(c, "#d9c08a", x - 14, y, 28, 9); for (let i = 0; i < 3; i++) kut(c, "rgba(90,60,26,.5)", x - 14, y + 2 + i * 2.6, 28, 0.9); } cizgi(c, "#5a3a1e", 14, [x, 250], [330, u + 6]); cizgi(c, "#a4733f", 6, [x - 1, 247], [330, u + 3]); kut(c, dusey(c, u - 9, u + 11, "#b98a54", [0.4, "#8f6238"], [1, "#4a2e18"]), x - 46, u - 9, 680, 20); sakul(c, "#b8322a"); for (const X of [x + 30, 326, 521, 669]) kut(c, "#d9c08a", X, u - 10, 9, 22); cizgi(c, "#c9ad74", 2.4, [x - 40, u + 8], [x - 60, y1 - 10]);
  { const [X, Y] = [VINC.x, VINC.y]; cokgen(c, "#4a2e18", [[X - 13, u + 8], [X + 13, u + 8], [X + 9, Y + 12], [X - 9, Y + 12]]); oval(c, "#caa05e", X, Y, 11, 11); oval(c, "#6a4526", X, Y, 7, 7); oval(c, "#2a1a10", X, Y, 2.6, 2.6); } cizgi(c, "#c9ad74", 3, [VINC.x - 10, VINC.y - 6], [x + 12, u + 16]); cizgi(c, "#c9ad74", 3, [x + 16, u + 16], [x + 34, 806]);
  { const X = x + 36, Y = 816; oval(c, "rgba(24,14,8,.3)", X + 6, y1 + 2, 56, 7); for (const d of [-34, 34]) { cizgi(c, "#5a3a1e", 8, [X + d - 9, y1], [X + d, Y - 12]); cizgi(c, "#5a3a1e", 8, [X + d + 9, y1], [X + d, Y - 12]); } kut(c, dusey(c, Y - 13, Y + 13, "#c89a62", "#6e4a28"), X - 36, Y - 12, 72, 24); for (let i = 0; i < 8; i++) kut(c, "#d9c08a", X - 24 + i * 6, Y - 13, 4, 26); }
}

// ---------- ipteki taş. v = { a, x, y } (1200 birim); taslar: bırakılanlar { x, y, t, iyi }; dolu: bu ay taş kaldı mı
export const INIS = 650, SURE = 1500;
const ip = (c, x, y) => { cizgi(c, "#8a6f3e", 4.6, [VINC.x, VINC.y + 6], [x, y]); cizgi(c, "#dcc48c", 2.6, [VINC.x - 0.6, VINC.y + 6], [x - 0.6, y]); };
const kanca = (c, x, y) => { oval(c, "#3a322e", x, y + 5, 5.4, 6.4); c.strokeStyle = "#3a322e"; c.lineWidth = 3.4; c.beginPath(); c.arc(x, y + 17, 6.4, -Math.PI / 2, Math.PI * 0.8); c.stroke(); };
const askili = (c, x, y, a, r, isikli) => { const e = 42, b = 30; c.save(); c.translate(x, y); c.rotate(a); if (isikli) isik(c, 0, 0, 92, "255,232,150", 0.5); for (const d of [-1, 1]) cizgi(c, "#b99a5e", 3, [0, -b - 30], [d * (e - 8), -b - 4]); tasBlok(c, -e, -b, e * 2, b * 2, r, 9); for (const d of [-1, 1]) kut(c, "#c9ad74", d * (e - 10) - 3, -b - 9, 6, b * 2 + 9); kanca(c, 0, -b - 50); c.restore(); };
export function vincCanli(c, now, v, taslar, dolu) {
  const son = taslar.length ? taslar[taslar.length - 1] : null, u = son ? now - son.t : 1e9, { x, y, en, boy } = BOSLUK, iyi = dolu && u > INIS + 400 && Math.abs(v.x - 600) < 30;
  if (dolu) { if (iyi) { isik(c, x, y, 84, "255,226,130", 0.5); sakul(c, "#f6c33a"); } if (u > SURE - 200) for (const [r, w] of [["rgba(50,30,12,.55)", 8], [iyi ? "#ffe98a" : "#fff6da", 4.6]]) { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "butt"; c.setLineDash([15, 10]); c.strokeRect(x - en / 2 + 4, y - boy / 2 + 3, en - 8, boy - 8); c.setLineDash([]); } }
  for (const T of taslar) {   // inen, oturan ya da kayan taş
    const q = now - T.t, Y1 = T.iyi ? y : y - boy, d = T.x < 600 ? -1 : 1; if (q < INIS) { const k = q / INIS, e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), Y = T.y + (Y1 - T.y) * e, X = T.x + ((T.iyi ? 600 : T.x) - T.x) * e; ip(c, X, Y - 80); askili(c, X, Y, 0, "#e2d6b6"); continue; }
    const z = (q - INIS) / 1000, sol = Math.max(0, Math.min(1, (SURE - q) / 260)); c.save(); c.globalAlpha = sol; if (T.iyi) tasBlok(c, 600 - 42, Y1 - 30, 84, 60, "#e2d6b6", 9); else { const g = Math.min(1, z / 0.42), h = g * g; c.translate(T.x + d * 74 * g, Y1 + 62 * h); c.rotate(d * 0.5 * g); tasBlok(c, -42, -30, 84, 60, "#e2d6b6", 9); } c.restore();
    if (z < 0.6) for (let i = 0; i < 6; i++) pof(c, T.x + (T.iyi ? 600 - T.x : 0) + (i - 2.5) * 22 * (1 + z), Y1 + 30 - z * 18, 16 + z * 44, 0.5 * (1 - z / 0.6), "240,228,200");
    if (q < INIS + 400) { const k = (q - INIS) / 400, Y = Y1 - 80 - (Y1 - 80 - 214) * k * k * (3 - 2 * k), X = T.iyi ? 600 : T.x + (600 - T.x) * k; ip(c, X, Y); kanca(c, X, Y); }
  }
  if (dolu && u >= INIS + 400) { const k = Math.min(1, (u - INIS - 400) / 200), s = Math.sin(v.a), q = Math.cos(v.a), L = VINC.L - 80; ip(c, 600 + s * L, VINC.y + q * L); c.save(); c.globalAlpha = k; askili(c, v.x, v.y, -v.a, iyi ? "#f2e8c8" : "#e2d6b6", iyi); c.restore(); if (k < 1) kanca(c, 600 + s * L, VINC.y + q * L); }
  else if (!dolu && u >= INIS + 400) { ip(c, 600, 214); kanca(c, 600, 214); }
}
// ---------- yeni eklenen parçanın yeri [x0, x1, tepe, taban]; duran resmin yenisi bu pencereden yerden yukarı açılır
export const YERI = { min4: [[455, 497, 70, 480], [703, 745, 70, 480]], min6: [[414, 462, 40, 480], [738, 786, 40, 480]], kutup: [[262, 392, 312, 494]], turbe: [[794, 978, 300, 496]], sebil: [[250, 482, 490, 704]], lale: [[140, 1060, 640, 852]], arasta: [[0, 176, 600, 782], [1024, 1200, 600, 782]] };
export function yukselen(c, L, q, ciz) { c.save(); c.beginPath(); for (const [a, b, u, y] of L) c.rect(a, y - (y - u) * q, b - a, (y - u) * q + 6); c.clip(); ciz(); c.restore(); }
export function yukselenToz(c, L, q) { for (const [a, b, , y] of L) { const n = Math.max(3, Math.round((b - a) / 40)); for (let i = 0; i < n; i++) pof(c, a + (i + 0.5) * (b - a) / n, y - 6 - q * 20 - rs(i * 3) * 12, 20 + q * 26 + rs(i) * 10, 0.55 * (1 - q), "236,222,192"); } }

// ============================================================ kıpırdayanlar
const OG = i => ({ robe: ["#3f5a78", "#5a6a3e", "#7a4a34"][i % 3], inner: "#efe3c8", sash: "#e8dcc0", hat: "sarik", beard: i % 2 ? "#2a1a10" : null, biyik: i % 2 ? "#2a1a10" : "", beardLen: 0.3, skin: ["#cf9468", "#b97e56", "#d9a882"][i % 3], seed: i + 21, kitap: [["#7a1f2b", "#2f5a86", "#3f6a3a"][i % 3]] });
export function kulCanli(c, t, D, p, s, on = () => {}) {
  const k = kar(s), T = (Z, v, faz, i, o = {}, g = 21) => K.yurut(c, -g, g, Z, v, faz, t, { ...halktan(i, t), ...o }), bm = D.u.cami >= 1; if (!k) birds(c, ((t * 24) % 1400) - 100, 150 + 18 * Math.sin(t * 0.3), 5, 8, t);
  if (D.bos) { T(58, 0.8, 0.2, 4, {}, 26); const Z = 41; for (const [X, d, i] of [[-5, 1, 0], [5, -1, 3]]) K.kisi(c, X, Z, t, { ...USTA[i], dir: d, seed: i + 4, armTo: [0.2, -0.6], backTo: [0.06, -0.52] }); cizgi(c, "#ecd6a0", 2, [P(-5, 0, Z)[0] + 14, P(0, 1.1, Z)[1]], [P(5, 0, Z)[0] - 14, P(0, 1.1, Z)[1]]); { const [x, y] = P(-17.6, 0, 33); kagni(c, x, y, m(33), t, { yuk: "tas", dur: true }); } on(); K.kisi(c, 0.6, 24, t, { ...MIMAR, dir: 1, seed: 5, say: true, talk: 0.5 + 0.5 * Math.sin(t * 7), armTo: [0.27, -0.62 - 0.03 * Math.sin(t * 1.3)], backTo: [-0.03, -0.495] }); K.kisi(c, 8.200, 24.2, t, { ...USTA[2], dir: -1, seed: 9, ...DUR }); K.kisi(c, -2.4, 26, t, { ...halktan(1, t), dir: 1, seed: 7, ...DUR }); return; }
  if (D.u.hamam >= 1) { const [x, y] = P(47.5 + 13.4, SET + 12.3, 95); buhar(c, x, y, 30, t, "kara", 0.7, 6); }
  if (bm) for (const [Z, v, faz, i] of [[86, 0.8, 0.1, 4], [80, -0.7, 0.55, 2], [73, 0.75, 0.8, 8], [69, -0.8, 0.3, 5]]) K.yurut(c, -18, 18, Z, v, faz, t, { ...halktan(i, t), Y: SET });
  if (D.u.imaret >= 1) { for (let i = 0; i < 3; i++) { const Z = KZ0 + (i * 2 + 0.9) * 7, [x, y] = P(KX + 4.6, KH + 6, Z); buhar(c, x, y, m(Z) * 1.9, t + i * 1.7, "tas", 0.5, 5); } }
  ustalarCiz(c, t, D);
  T(55.5, 0.8, 0.15, 1); T(52.5, -0.75, 0.6, 3); if (bm) T(51, 0.7, 0.4, 7);
  if (D.u.medrese >= 1) { K.kisi(c, -19.6, 47, t, { ...OG(0), dir: 1, ...DUR }); K.kisi(c, -18.7, 46.6, t, { ...OG(1), dir: -1, say: Math.sin(t * 0.8) > 0, talk: 0.5 + 0.5 * Math.sin(t * 8), ...DUR }); K.kisi(c, -18.2, 53, t, { ...OG(2), dir: 1, ...DUR }); }
  if (D.u.imaret >= 1) { for (let i = 0; i < 4; i++) K.kisi(c, 19.4 - i * 0.15, 41.6 + i * 1.5, t, { ...halktan([2, 9, 5, 10][i], t), dir: 1, seed: 40 + i, item: "#b0713e", armTo: [0.095, -0.52], backTo: [-0.005, -0.52] }); K.kisi(c, 20.6, 45.500, t, { ...USTA[1], dir: -1, seed: 8, armTo: [0.2, -0.56 + 0.04 * Math.sin(t * 2)], backTo: [0.1, -0.52] }); { const [x, y] = P(20.6, 0, 43.6), q = m(43.6); oval(c, "rgba(24,14,8,.3)", x, y, q * 0.8, q * 0.16); alev(c, x, y - q * 0.02, q * 0.34, t, { isik: 1.6 }); for (const d of [-0.42, 0, 0.42]) cizgi(c, "#2e2622", q * 0.07, [x + d * q * 0.9, y - q * 0.36], [x + d * q * 1.1, y + (d ? 0 : q * 0.08)]); kazan(c, x, y - q * 0.32, q * 0.66); buhar(c, x, y - q * 0.98, q * 0.6, t, "ak", 0.5, 4); } }
  if (!D.bit) { const [x, y] = P(10.6, 0, 40.4); kagni(c, x, y, m(40.4), t, { yuk: "tas", dur: true }); K.kisi(c, 7.6, 40.8, t, { ...USTA[1], dir: 1, seed: 14, armTo: [0.24, -0.62], backTo: [0.12, -0.58] }); K.sirik(c, -17, 17, 34.6, 0.7, 0.2, t); } else { T(39.4, 0.8, 0.3, 0); T(41, -0.75, 0.75, 6); }
  on();
  if (D.ek.sebil) { const [x, y] = P(-9.5, 0, 36.6), q = m(36.6) / 10; void y; K.kisi(c, -8, 35, t, { ...halktan(9, t), dir: -1, seed: 30, armTo: [0.2, -0.68 - 0.02 * Math.sin(t * 1.4)], backTo: [-0.03, -0.495] }); K.kisi(c, -11.4, 35.2, t, { ...halktan(4, t), dir: 1, seed: 31, cocuk: true, beard: null, biyik: "", hat: "takke", hatColor: "#a8323c", ...DUR }, 0.62); void x; void q; }
  if (D.ek.arasta) { K.kisi(c, D.bit ? -13.2 : -11, D.bit ? 24 : 26.5, t, { ...halktan(3, t), dir: -1, seed: 33, yuk: "sepet" }); K.kisi(c, 14.4, 23.8, t, { ...halktan(7, t), dir: 1, seed: 34, say: Math.sin(t * 0.7) > 0, talk: 0.5 + 0.5 * Math.sin(t * 8), ...DUR }); K.kisi(c, 15.5, 24.1, t, { ...halktan(6, t), dir: -1, seed: 35, ...DUR }); }
  if (!D.bit) { if (!D.ek.lale) K.yontucu(c, -4.3, 24.6, t, -1, 1); else if (!D.ek.arasta) K.yontucu(c, -12.4, 27.4, t, -1, 1); K.kisi(c, 6.5, 20.8, t, { ...MIMAR, dir: -1, seed: 5, armTo: [0.318, -0.755 - 0.02 * Math.sin(t * 1.4)], backTo: [-0.03, -0.495] }); K.kisi(c, -9.1, 20.6, t, { ...USTA[3], dir: -1, seed: 8, armTo: [0.24, -0.6 + 0.05 * Math.sin(t * 2.4)], backTo: [0.13, -0.6 - 0.05 * Math.sin(t * 2.4)] }); }
  else {
    K.kisi(c, -1.8, 29.5, t, { ...halktan(5, t), dir: 1, seed: 36, say: Math.sin(t * 0.6) > 0, talk: 0.5 + 0.5 * Math.sin(t * 8), ...DUR }); K.kisi(c, -0.8, 29.2, t, { ...halktan(10, t), dir: -1, seed: 37, ...DUR }); K.kisi(c, 1.7, 22.6, t, { ...halktan(6, t), dir: -1, seed: 38, ...DUR }); K.kisi(c, 1.05, 22.3, t, { ...halktan(1, t), dir: -1, seed: 39, cocuk: true, beard: null, biyik: "", hat: "takke", hatColor: "#2f5a86", armTo: [0.16, -0.7 + 0.06 * Math.sin(t * 3)] }, 0.62);
    if (!k) for (let i = 0; i < 6; i++) { const [x, y] = P(-1.9 + rs(i * 3) * 2.2, 0, 21 + rs(i * 7) * 2); guvercin(c, x, y, m(21.5) / 100, t + i, { dir: i % 2 ? 1 : -1, renk: i % 3 ? "gok" : "beyaz" }); }
  }
}
function ustalarCiz(c, t, D) {   // iskeledekiler
  const adam = (x, y, S, i) => person(c, x, y, S, { ...USTA[i % 4], act: "stand", dir: i % 2 ? 1 : -1, t: t + i, seed: i, armTo: [0.22, -0.56 - 0.15 * Math.sin(t * (4 + i % 3) + i)], backTo: [0.1, -0.5] });
  { const u = D.u.cami; if (u > 0 && u < 1) { const Y = CY - Math.max(12, CS * 1.1 * u), S = BOY * m(CZ); for (let i = 0; i < 7; i++) { const x = 446 + i * 51 + rs(i * 3) * 18, ust = Math.max(CY - CSIL(x - 600) - 8, Y - 14), kk = Math.floor((CY + 1 - ust) / 22 - 0.001) - (i % 3 === 2 ? 1 : 0); if (kk > 0) adam(x, CY + 1 - kk * 22, S, i); } } }
  for (const id of ["darussifa", "hamam"]) { const u = D.u[id], o = ON[id]; if (u <= 0 || u >= 1) continue; const [x, y] = P(o.X, SET, o.Z), g = o.q * m(o.Z) / 10, Y = y - Math.max(8, o.h * g * u), S = BOY * m(o.Z); for (let i = 0; i < 5; i++) { const X = x + (i - 2) * o.w * g * 0.4 + 5, ust = Math.max(y - o.sil((X - x) / g) * g - 6, Y - 12), kk = Math.floor((y + 1 - ust) / 19 - 0.001) - (i % 3 === 1 ? 1 : 0); if (kk > 0) adam(X, y + 1 - kk * 19, S, i + 2); } }
  for (const [id, d] of [["medrese", -1], ["imaret", 1]]) { const u = D.u[id]; if (u <= 0 || u >= 1) continue; const top = Math.min(KH, KH * Math.min(1, u / 0.72) + 0.7), Y = kat18(top); for (let i = 3; i >= 0; i--) { const Z = 34 + i * 7.5 + rs(i) * 2, y = Math.max(0, Y - (i % 3 === 1 ? 1.8 : 0)), [x, yy] = P(d * (KX - 0.5), y, Z); adam(x, yy, BOY * m(Z), i * 2 + (d > 0 ? 1 : 0)); } }
}

// ---------- Bugün kartı (karo.js): duran resim küçük kopyadan, önünde birkaç kişi
const KART = {}, KD = { u: { cami: 1, medrese: 1, imaret: 1, darussifa: 1, hamam: 1 }, min: 4, cini: "#2f6fb0", ek: { kutup: 1, turbe: 1 }, bit: true };
export function kulKart(c, t) {   // 240 × 130
  const kur = f => { f.save(); f.scale(0.2, 0.2); f.translate(0, -24); }; katman(KART, c, 240, 130, "kul", f => { kur(f); kulDur(f, KD, "istanbul", "yaz"); kulOn(f, KD, "yaz"); f.restore(); });
  kur(c); birds(c, ((t * 24) % 1400) - 100, 150, 5, 9, t); for (const [Z, v, faz, i] of [[86, 0.8, 0.1, 4], [73, 0.75, 0.8, 8]]) K.yurut(c, -18, 18, Z, v, faz, t, { ...halktan(i, t), Y: SET }); for (const [Z, v, faz, i] of [[55.5, 0.8, 0.15, 1], [52.5, -0.75, 0.6, 3], [40, 0.8, 0.3, 0]]) K.yurut(c, -18, 18, Z, v, faz, t, halktan(i, t)); c.restore();
}
