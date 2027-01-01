// tahtart.js (2.71): Has Oda'nın duran resmi. "Bugün" sayfası, tam ekran oda ve filmler aynı odayı gösterir (tahtodasi.js).
// Oda metreyle kurulur: göz döşemeden 4,86 m yukarıda, arka duvar 16 m ötede (orada 1 m = 87 birim), kaçış noktası (500, 100).
// Döşemede y'de duran yetişkinin boyu boyu(y); arka duvar x 190–810, iki yanında 45° dönen kapılı duvarlar, sonra yan duvarlar.
import * as M from "./mimari.js";
import { hat } from "./hat.js";
import { altinTaht } from "./tahtciz.js";
const { rs, kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik } = M, TAU = Math.PI * 2, F = 1392, UF = 100, GOZ = 4.86, KX = 3.563, BX = KX + 1.42, BZ = 16 - 1.42;
export const nok = (X, Y, Z) => [500 + X * F / Z, UF + (GOZ - Y) * F / Z];
export const boyu = y => 1.82 * (y - UF) / GOZ;
export const PEN = { x: 222, y: 306, w: 96, h: 156 };               // sol pencere: arkasında şehir
export const DOLAP = { x: 780, y: 444, w: 50, h: 100 };              // Kütahya dolabı (sırlar)
export const KAIDE = { x: 192, y: 548 };                             // tunç başın mermer kaidesi
export const ASKI = [[196, 178], [804, 178]];                        // asma kandil halkaları
export const SAMDAN = [[338, 484], [662, 484]];                      // büyük mumların fitili
export const BUHUR = [[446, 574], [554, 574]];                       // buhurdanların ağzı
export const TAHTYER = { x: 500, y: 534, k: 0.84 };                  // taht (tahtciz.js çerçevesi: taban 566, oturulan yer 496)

// ---------- duvarın düz resmi: santimetreyle, y 0 tavan … 540 döşeme
const Y = m => 540 - m * 100;
// ters: sol duvar (kuşağın sözü iki yanda başka olsun)
function duvar(g, en, toh = 1, ters = 0) {
  const u = Y(3.02); kut(g, dusey(g, 0, u, "#4c141c", [0.5, "#6a2026"], [1, "#7c2c2e"]), 0, 0, en, u);
  // üst duvar: aşı boyası üstünde yaldız dallar
  g.lineWidth = 1.5; const n = Math.ceil(en / 46) + 1; for (let j = 0; j < 5; j++) for (let i = -1; i < n; i++) { const X = i * 46 + (j % 2 ? 23 : 0), V = 34 + j * 48; g.strokeStyle = "rgba(222,178,92,.34)"; g.beginPath(); g.moveTo(X, V + 24); g.bezierCurveTo(X - 21, V + 8, X - 13, V - 14, X, V - 22); g.bezierCurveTo(X + 13, V - 14, X + 21, V + 8, X, V + 24); g.stroke(); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(X, V + 12); g.quadraticCurveTo(X + d * 9, V + 6, X + d * 6, V - 5); g.stroke(); } oval(g, "rgba(230,190,104,.5)", X, V - 4, 2.6, 4.4); }
  // mukarnaslı korniş
  kut(g, dusey(g, 0, 16, "#8a6424", "#e6c06a", "#94692a"), 0, 0, en, 9); for (let i = 0; i < en / 11; i++) { g.fillStyle = i % 2 ? "#caa04c" : "#efe0b8"; g.beginPath(); g.moveTo(i * 11, 9); g.lineTo(i * 11 + 11, 9); g.quadraticCurveTo(i * 11 + 9, 17, i * 11 + 5.5, 21); g.quadraticCurveTo(i * 11 + 2, 17, i * 11, 9); g.fill(); }
  M.yaziKusak(g, 0, u, en, 31, "#173a6a", "#f6e6b6", toh === 1 ? " " : "mulk" + (ters ? 2 : 0)); if (toh === 1) { hat(g, "adalet", 64, u + 15.5, 110, 23, "#f6e6b6"); hat(g, "merhamet", en - 64, u + 15.5, 110, 23, "#f6e6b6"); }   /* karşı duvarın ortası tahtın kubbesinin ardında kalır: sözler iki yanda */ M.ciniBordur(g, 0, Y(2.71), en, 13);
  M.cini(g, 0, Y(2.58), en, 214, 17, 2, toh); M.ciniBordur(g, 0, Y(0.44), en, 11); M.mermer(g, 0, Y(0.33), en, 33, "#ddd3c0", 1.4, toh); kut(g, "rgba(60,30,18,.35)", 0, Y(0.33), en, 1.6); kut(g, "rgba(40,18,12,.3)", 0, 534, en, 6);
}
// ---------- bahar dalı: beyaz çini panoda gövdesi kıvrılan çiçekli ağaç
function baharPano(g, x, y, w, h, toh = 1) {
  M.ciniBordur(g, x, y, w, w * 0.11); M.ciniBordur(g, x, y + h - w * 0.11, w, w * 0.11); kut(g, "#1c4f96", x, y + w * 0.11, w, h - w * 0.22); kut(g, "#1f8f96", x + w * 0.05, y + w * 0.13, w * 0.9, h - w * 0.26);
  const x0 = x + w * 0.09, x1 = x + w * 0.91, a = y + h - w * 0.14, tp = y + w * 0.17; kut(g, "#1c4f96", x0, tp, x1 - x0, a - tp); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) oval(g, i ? "#f3f1ea" : "#c0392b", x + w / 2 + d * w * (0.34 - i * 0.05), tp + w * (0.05 + i * 0.055), w * 0.022);
  kirp(g, () => M.kemerYol(g, x0 + w * 0.02, x1 - w * 0.02, tp + w * 0.02, tp + w * 0.36, a), () => {
    kut(g, "#f3f1ea", x, tp, w, a - tp); const X = k => x + w * k, V = k => a - (a - tp) * k; g.lineCap = "round";
    g.strokeStyle = "#4a2c22"; g.lineWidth = w * 0.05; g.beginPath(); g.moveTo(X(0.44), V(0)); g.bezierCurveTo(X(0.7), V(0.2), X(0.24), V(0.36), X(0.5), V(0.56)); g.bezierCurveTo(X(0.66), V(0.68), X(0.44), V(0.8), X(0.52), V(0.93)); g.stroke();
    const D = []; g.lineWidth = w * 0.022; for (const [p, q, e, f] of [[0.52, 0.18, 0.86, 0.34], [0.42, 0.34, 0.14, 0.5], [0.52, 0.58, 0.84, 0.7], [0.54, 0.7, 0.2, 0.82], [0.46, 0.46, 0.78, 0.5], [0.5, 0.86, 0.72, 0.92], [0.5, 0.12, 0.2, 0.26]]) { g.beginPath(); g.moveTo(X(p), V(q)); g.quadraticCurveTo(X((p + e) / 2 + 0.02), V(q + 0.02), X(e), V(f)); g.stroke(); for (let i = 1; i < 5; i++) D.push([p + (e - p) * i / 4, q + (f - q) * i / 4 * (0.6 + 0.1 * i)]); }
    D.forEach(([p, q], i) => { const a2 = X(p + (rs(i * 3 + toh) - 0.5) * 0.08), b = V(q + (rs(i * 5 + toh) - 0.5) * 0.03), r = w * (0.034 + rs(i) * 0.012); if (i % 3 === 2) { oval(g, "#2a8a7a", a2, b, r * 1.3, r * 0.5, rs(i) * 3); return; } for (let k = 0; k < 5; k++) { const z = k / 5 * TAU + i; oval(g, i % 2 ? "#c8453a" : "#fbfaf4", a2 + Math.cos(z) * r * 0.8, b + Math.sin(z) * r * 0.8, r * 0.62); } if (!(i % 2)) { g.strokeStyle = "rgba(28,79,150,.6)"; g.lineWidth = w * 0.006; g.beginPath(); g.arc(a2, b, r * 1.36, 0, TAU); g.stroke(); } oval(g, i % 2 ? "#f3e2a0" : "#c0392b", a2, b, r * 0.4); });
    for (const [p, r, s] of [[0.2, "#c0392b", 0.15], [0.8, "#1c4f96", 0.13], [0.68, "#c0392b", 0.1], [0.3, "#1c4f96", 0.1]]) { g.strokeStyle = "#2a7d5c"; g.lineWidth = w * 0.014; g.beginPath(); g.moveTo(X(p), V(0)); g.lineTo(X(p), V(s)); g.stroke(); g.fillStyle = r; g.beginPath(); g.moveTo(X(p), V(s) - w * 0.1); g.quadraticCurveTo(X(p + 0.02), V(s) - w * 0.05, X(p + 0.045), V(s) - w * 0.075); g.quadraticCurveTo(X(p + 0.05), V(s), X(p), V(s)); g.quadraticCurveTo(X(p - 0.05), V(s), X(p - 0.045), V(s) - w * 0.075); g.quadraticCurveTo(X(p - 0.02), V(s) - w * 0.05, X(p), V(s) - w * 0.1); g.fill(); }
  });
}
// ---------- kapı: mermer söve, almaşık taş kemer. perde: açık kapı, kenara toplanmış ağır perde; yoksa sedef kakmalı iki kanat
function kapi(g, x0, x1, perde) {
  const m = (x0 + x1) / 2, w = x1 - x0, ust = Y(2.34), uz = Y(1.84), al = 540; M.mermer(g, x0 - 17, Y(2.6), w + 34, 260, "#e2d7c2", 1.5, 7); g.strokeStyle = "#b8923f"; g.lineWidth = 2; g.strokeRect(x0 - 13, Y(2.56), w + 26, 262); g.strokeStyle = "rgba(70,40,24,.4)"; g.lineWidth = 1.4; g.strokeRect(x0 - 17, Y(2.6), w + 34, 262);
  const yol = () => M.kemerYol(g, x0, x1, ust, uz, al); yol(); g.fillStyle = "#1a0a0a"; g.fill();
  kirp(g, yol, () => {
    if (perde) {   // Divan yolu: loş geçit, ucunda avlunun ışığı
      kut(g, dusey(g, ust, al, "#24100e", [0.55, "#4a2a1c"], [1, "#7a5a3c"]), x0, ust, w, al - ust); const k = w * 0.3; g.fillStyle = dusey(g, Y(1.9), al - 26, "#bcd3dc", "#efe2bc"); M.kemerYol(g, m - k + 8, m + k + 8, Y(1.86), Y(1.5), al - 26); g.fill(); kirp(g, () => M.kemerYol(g, m - k + 8, m + k + 8, Y(1.86), Y(1.5), al - 26), () => { M.selvi(g, m + 2, al - 26, 116, "", 3); kut(g, "#d8c69c", x0, al - 62, w, 40); });
      cokgen(g, dusey(g, al - 28, al, "#8f7250", "#5a4028"), [[m - k + 8, al - 26], [m + k + 8, al - 26], [x1, al], [x0, al]]); isik(g, m + 8, al - 60, w * 0.8, "255,232,180", 0.35);
      // perde: kornişten iner, sol yana toplanıp kordonla bağlanır (uzak kenar)
      const P = "#8a1f2c"; g.fillStyle = yatay(g, x0, x0 + w * 0.6, koyu(P, 0.45), [0.2, P], [0.36, koyu(P, 0.3)], [0.55, acik(P, 0.12)], [0.75, koyu(P, 0.25)], [1, P]); g.beginPath(); g.moveTo(x0 - 4, ust - 6); g.lineTo(m + w * 0.42, ust - 6); g.bezierCurveTo(m + w * 0.34, Y(1.7), x0 + w * 0.34, Y(1.36), x0 + w * 0.2, Y(1.12)); g.bezierCurveTo(x0 + w * 0.3, Y(0.8), x0 + w * 0.34, Y(0.4), x0 + w * 0.3, al - 3); g.lineTo(x0 - 4, al - 3); g.closePath(); g.fill();
      g.strokeStyle = "#e3b54a"; g.lineWidth = 3.4; g.beginPath(); g.moveTo(m + w * 0.42, ust + 4); g.bezierCurveTo(m + w * 0.34, Y(1.7), x0 + w * 0.34, Y(1.36), x0 + w * 0.2, Y(1.12)); g.bezierCurveTo(x0 + w * 0.3, Y(0.8), x0 + w * 0.34, Y(0.4), x0 + w * 0.3, al - 3); g.stroke(); g.lineWidth = 1.1; g.strokeStyle = "rgba(30,4,8,.45)"; for (const q of [0.07, 0.15, 0.23]) { g.beginPath(); g.moveTo(x0 + w * q * 2.6, ust); g.quadraticCurveTo(x0 + w * q * 1.6, Y(1.6), x0 + w * q * 0.8, Y(1.12)); g.lineTo(x0 + w * q * 1.1, al); g.stroke(); }
      kut(g, "#e3b54a", x0, Y(1.15), w * 0.22, 6); oval(g, "#f2d486", x0 + w * 0.2, Y(1.08), 4, 6); for (let i = -1; i < 2; i++) cizgi(g, "#e3b54a", 1.5, [x0 + w * 0.2 + i * 1.6, Y(1.03)], [x0 + w * 0.2 + i * 3, Y(0.88)]);
    } else {
      const r = "#5a3018"; for (const [a, b] of [[x0, m], [m, x1]]) { M.tahta(g, a, ust, b - a, al - ust, r, w / 8, { dik: 1, uzun: 1, toh: a }); const cx = (a + b) / 2, e = (b - a) * 0.74; for (const [y0, y1] of [[Y(1.92), Y(1.62)], [Y(1.52), Y(0.7)], [Y(0.6), Y(0.12)]]) { kut(g, koyu(r, 0.4), cx - e / 2 - 2, y0 - 2, e + 4, y1 - y0 + 4); kut(g, "#7a4826", cx - e / 2, y0, e, y1 - y0); kirp(g, () => { g.beginPath(); g.rect(cx - e / 2, y0, e, y1 - y0); }, () => { const q = e / 2; for (let j = 0; j * q < y1 - y0 + q; j++) for (let i = -1; i < 3; i++) { const X = cx - e / 2 + i * q + (j % 2 ? q / 2 : 0), V = y0 + j * q * 0.86; g.fillStyle = "#e9ddc4"; g.beginPath(); for (let k = 0; k < 12; k++) { const z = k / 12 * TAU, l = k % 2 ? q * 0.17 : q * 0.34; g.lineTo(X + Math.cos(z) * l, V + Math.sin(z) * l); } g.fill(); oval(g, "#1f6a70", X, V, q * 0.1); g.strokeStyle = "#d2a650"; g.lineWidth = 1; for (let k = 0; k < 6; k++) { const z = k / 6 * TAU; g.beginPath(); g.moveTo(X + Math.cos(z) * q * 0.34, V + Math.sin(z) * q * 0.34); g.lineTo(X + Math.cos(z) * q * 0.62, V + Math.sin(z) * q * 0.62); g.stroke(); } } }); } }
      kut(g, "#2a1208", m - 1.4, ust, 2.8, al - ust); for (const d of [-7, 7]) { oval(g, "#8a6424", m + d, Y(1.05), 5.4); oval(g, "#f2d486", m + d - 0.8, Y(1.06), 3.4); g.strokeStyle = "#d9b25a"; g.lineWidth = 2; g.beginPath(); g.arc(m + d, Y(0.98), 5, 0, Math.PI); g.stroke(); }
    }
    kut(g, dusey(g, ust, ust + 50, "rgba(10,2,4,.6)", "rgba(10,2,4,0)"), x0, ust, w, 50);
  });
  M.kemerTas(g, x0, x1, ust, uz, 12, 11, "#f0e6d0", "#a8483a"); for (const x of [x0 - 6, x1 + 6]) kut(g, "rgba(60,36,22,.16)", x - 5, uz, 10, al - uz);
}
// ---------- vakayiname dolabı: kemerli gözde yatık istiflenmiş ciltler, rulolar; ortada açık duran defter
function kitaplik(g, x, y, w, h) {
  const al = y + h; M.mermer(g, x - 11, y - 11, w + 22, h + 22, "#ddd3c0", 1.4, 3); g.strokeStyle = "#b8923f"; g.lineWidth = 1.8; g.strokeRect(x - 7, y - 7, w + 14, h + 14); const yol = () => M.kemerYol(g, x, x + w, y, y + h * 0.24, al); yol(); g.fillStyle = "#2a130c"; g.fill();
  kirp(g, yol, () => {
    kut(g, yatay(g, x, x + w, "#1c0c08", [0.3, "#4a2818"], [1, "#2a140c"]), x, y, w, h); const R = ["#7a2a24", "#24466e", "#5c3a1c", "#2f5a44", "#8a6a2c", "#5a2a4a"]; const raf = [0.36, 0.68, 1];
    raf.forEach((v, j) => {
      const Y1 = y + h * v - 6; kut(g, "#8a5426", x, Y1, w, 6); kut(g, "#c08a4a", x, Y1, w, 1.4); kut(g, "rgba(0,0,0,.4)", x, Y1 + 6, w, 7);
      if (j === 1) {   // açık defter, küçük rahlede
        const m = x + w * 0.5; cokgen(g, "#6a3a1c", [[m - 30, Y1], [m - 20, Y1 - 18], [m + 20, Y1 - 18], [m + 30, Y1]]); for (const d of [-1, 1]) { cokgen(g, d < 0 ? "#fbf3dc" : "#efe4c6", [[m, Y1 - 24], [m + d * 34, Y1 - 32], [m + d * 34, Y1 - 13], [m, Y1 - 6]], "#b8a276", 0.8); for (let i = 0; i < 4; i++) cizgi(g, "rgba(50,34,26,.55)", 1, [m + d * 5, Y1 - 20.5 + i * 3.8], [m + d * 29, Y1 - 27 + i * 3.8]); }
        for (let i = 0; i < 4; i++) kut(g, R[(i * 2 + 1) % 6], x + 4 + (i % 2) * 2, Y1 - 7 * (i + 1), 19, 6.4); for (let i = 0; i < 3; i++) kut(g, R[(i + 3) % 6], x + w - 25 + (i % 2) * 2, Y1 - 8 * (i + 1), 20, 7.4); return;
      }
      let X = x + 4, k = j * 7; while (X < x + w - 14) { const e = 18 + rs(k) * 12, n = 3 + Math.floor(rs(k + 3) * 3); for (let i = 0; i < n; i++) { const q = 6.4 + rs(k + i) * 2.6, V = Y1 - (i + 1) * 8.2, r = R[Math.floor(rs(k * 3 + i) * 6)]; kut(g, r, X + rs(i + k) * 2.4, V, e, 7.6); kut(g, "#eadfc0", X + e - 1, V + 1.4, 2.6, 4.8); kut(g, "rgba(240,206,120,.75)", X + 4 + rs(i + k) * 2.4, V + 1, 1.4, 5.6); kut(g, "rgba(0,0,0,.28)", X, V + q, e, 0.9); } X += e + 5; k += 5; }
    });
    for (let i = 0; i < 3; i++) { oval(g, "#e8dcb8", x + w - 12 - i * 7, y + h * 0.36 - 11 + (i % 2), 3.4); oval(g, "#a8323c", x + w - 12 - i * 7, y + h * 0.36 - 11 + (i % 2), 1.3); }
    kut(g, yatay(g, x, x + w, "rgba(0,0,0,.5)", [0.22, "rgba(0,0,0,0)"], [0.86, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,.35)"]), x, y, w, h); kut(g, dusey(g, y, y + h * 0.3, "rgba(8,2,2,.6)", "rgba(8,2,2,0)"), x, y, w, h * 0.3);
  });
}
// ---------- kubbe içi: köşe üçgenleri, pencereli kasnak, dilimli göbek (yalnız yüksek ekranlarda görünür)
function kubbeIci(c, sol, sag, ust) {
  const en = sag - sol; kut(c, dusey(c, ust, 53, "#3a0f16", "#5c1a20"), sol, ust, en, 53 - ust + 1); if (ust > 20) return;
  // kasnak
  const a0 = -96, a1 = 30; kut(c, dusey(c, a0, a1, "#e8dcc0", "#cbb68c"), sol, a0, en, a1 - a0); for (let i = -8; i <= 8; i++) { const x = 500 + i * 74; M.revzen(c, x - 15, a0 + 26, 30, 66, Math.abs(i) % 3); for (const d of [-37]) { kut(c, "#8a2a30", x + d - 3, a0 + 16, 6, 92); oval(c, "#d9b25a", x + d, a0 + 62, 5, 9); } } M.ciniBordur(c, sol, a1, en, 12); kut(c, "#d9b25a", sol, 42, en, 3); kut(c, "#7a1f2b", sol, 45, en, 9);
  // kubbe kabuğu: dilimler tepede birleşir
  const tp = -640, R = 620; c.save(); c.beginPath(); c.rect(sol, ust, en, a0 - ust); c.clip(); kut(c, dusey(c, -420, a0, "#4a121a", "#8a2c30"), sol, ust, en, a0 - ust);
  for (let i = -9; i <= 9; i++) { const x = 500 + i * 74, u = 500 + i * 10; c.strokeStyle = "rgba(230,188,100,.6)"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + 37, a0); c.quadraticCurveTo(x + 37, (a0 + tp) / 2 - 20, u + 5, tp); c.stroke(); for (const [v, q] of [[0.1, 25], [0.32, 20], [0.54, 14]]) { const V = a0 + (tp - a0) * v, X = x + (u - x) * v * v * 0.9; oval(c, i % 2 ? "#1f4a72" : "#1f6a5a", X, V, q * 0.72, q * 1.15); c.strokeStyle = "#e6c06a"; c.lineWidth = 1.8; c.beginPath(); c.ellipse(X, V, q * 0.86, q * 1.36, 0, 0, TAU); c.stroke(); for (let k = 0; k < 6; k++) { const z = k / 6 * TAU; oval(c, "#f0e2bc", X + Math.cos(z) * q * 0.34, V + Math.sin(z) * q * 0.55, q * 0.13); } oval(c, "#c0392b", X, V, q * 0.16); } }
  kut(c, dusey(c, a0 - 60, a0, "rgba(20,4,8,0)", "rgba(20,4,8,.34)"), sol, a0 - 60, en, 60); c.restore(); kut(c, "#d9b25a", sol, a0 - 5, en, 6);
}
// ---------- sayeban: seki üstünde dört yaldızlı direk, sırma saçaklı kubbe; arkasında çintemanili kadife
function sekiSayeban(c) {
  const [ax, ay] = nok(-1.75, 3, 15.9), [bx, by] = nok(-1.75, 3, 14.3), ta = nok(0, 0.34, 15.9)[1], tb = nok(0, 0.34, 14.3)[1], on = nok(-1.85, 0.34, 14.15), ar = nok(-1.85, 0.34, 16), dip = nok(0, 0, 14.15)[1], S = x => 1000 - x;
  // seki: mermer ön yüz, üstünde yaygı
  c.fillStyle = "rgba(16,4,6,.36)"; c.beginPath(); c.ellipse(500, dip + 1, S(on[0]) - 500 + 12, 13, 0, 0, TAU); c.fill(); M.mermer(c, on[0], on[1], S(on[0]) * 1 - on[0], dip - on[1], "#e9dfcd", 1.4, 5); kut(c, dusey(c, on[1], dip, "rgba(255,255,255,.3)", [0.25, "rgba(255,255,255,0)"], [1, "rgba(40,20,14,.34)"]), on[0], on[1], S(on[0]) - on[0], dip - on[1]);
  for (let i = 0; i < 9; i++) { if (i > 2 && i < 6) continue; const x = on[0] + 21 + i * 40.3; c.strokeStyle = "rgba(120,92,56,.55)"; c.lineWidth = 1.2; c.strokeRect(x - 15, on[1] + 8, 30, dip - on[1] - 15); oval(c, "#c9a24a", x, (on[1] + dip) / 2, 4.6); oval(c, "#1f6a70", x, (on[1] + dip) / 2, 2.6); }
  M.yerYuz(c, [ar[1], ar[0], S(ar[0])], [on[1], on[0], S(on[0])], 370, 185, (g, e, b) => { M.mermer(g, 0, 0, e, b, "#efe6d6", 1.4, 2); M.hali(g, 14, 6, e - 28, b - 14, "#1f3a5c", { sacak: false, lac: "#7a1f2b", kenar: 0.13 }); }); kut(c, "#fbf4e6", on[0], on[1] - 0.8, S(on[0]) - on[0], 1.8);
  { const u = nok(-0.92, 0.17, 14.15), o = nok(-0.92, 0.17, 13.8), y = nok(0, 0, 13.8)[1]; c.fillStyle = "rgba(16,4,6,.3)"; c.beginPath(); c.ellipse(500, y + 1, 500 - o[0] + 7, 6, 0, 0, TAU); c.fill(); cokgen(c, "#f3ebdb", [[u[0], u[1]], [S(u[0]), u[1]], [S(o[0]), o[1]], [o[0], o[1]]]); M.mermer(c, o[0], o[1], S(o[0]) - o[0], y - o[1], "#ddd2bd", 1.4, 9); kut(c, "rgba(40,20,14,.2)", o[0], y - 4, S(o[0]) - o[0], 4); }
  // arka perde: kızıl kadife, sırma çintemani; üstten kıvrım kıvrım iner
  kirp(c, () => { c.beginPath(); c.rect(ax, ay - 10, S(ax) - ax, ta - ay + 10); }, () => {
    const k = "#6e1a26"; kut(c, dusey(c, ay, ta, koyu(k, 0.3), [0.4, k], [1, koyu(k, 0.36)]), ax, ay - 10, S(ax) - ax, ta - ay + 12);
    for (let j = 0; j < 8; j++) for (let i = -1; i < 10; i++) { const X = ax + i * 36 + (j % 2 ? 18 : 0) + 8, V = ay + 18 + j * 30; for (const [p, q] of [[0, -6.4], [-6.6, 4.4], [6.6, 4.4]]) { oval(c, "rgba(230,192,110,.62)", X + p, V + q, 5); oval(c, k, X + p + 1.3, V + q + 1.2, 3.1); oval(c, "rgba(230,192,110,.55)", X + p + 1.9, V + q + 1.7, 1.3); } }
    for (let i = 0; i < 12; i++) { const X = ax + (i + 0.5) * (S(ax) - ax) / 12; kut(c, yatay(c, X - 13, X + 13, "rgba(10,0,4,.34)", [0.42, "rgba(255,190,160,.09)"], [1, "rgba(10,0,4,.3)"]), X - 13, ay - 10, 26, ta - ay + 12); } kut(c, dusey(c, ay - 10, ay + 46, "rgba(8,0,4,.62)", "rgba(8,0,4,0)"), ax, ay - 10, S(ax) - ax, 56); isik(c, 500, 400, 150, "255,190,120", 0.12);
  });
  const dir = (x, u, a, r) => { for (const X of [x, S(x)]) { oval(c, "rgba(16,4,6,.3)", X + 2, a, r * 2.4, r * 0.8); kut(c, yatay(c, X - r, X + r, "#6a4814", [0.3, "#ffe6a4"], [0.55, "#cf9f43"], [1, "#6a4814"]), X - r, u, r * 2, a - u); for (const v of [0.03, 0.36, 0.7]) { const V = u + (a - u) * v; oval(c, "#8a6222", X, V + r * 0.5, r * 1.7, r * 1.1); oval(c, "#f2d486", X - r * 0.2, V, r * 1.4, r * 0.8); } kut(c, yatay(c, X - r * 2, X + r * 2, "#7a5418", [0.35, "#ffe9b4"], [1, "#7a5418"]), X - r * 2, a - r * 1.6, r * 4, r * 1.6); } };
  dir(ax, ay - 14, ta, 3);
  return () => {   // saçak ve kubbe, ön direkler
    dir(bx, by - 18, tb, 4.2); const e0 = nok(-1.95, 3, 14.1), e1 = nok(-1.95, 3.28, 14.1), a1 = nok(-1.95, 3.28, 16.1);
    cokgen(c, dusey(c, a1[1], e1[1], "#5a3c10", "#b98a34"), [[a1[0], a1[1]], [S(a1[0]), a1[1]], [S(e1[0]), e1[1]], [e1[0], e1[1]]]);
    // dilimli kubbe
    const K = 246, T = 136, Rn = 146, yol = (k, z = 1) => { c.moveTo(500 + Rn * k, K); c.bezierCurveTo(500 + Rn * k * 1.08, K - 44 * z, 500 + Rn * k * 0.72, T + 26, 500 + 3 * k, T); }; c.beginPath(); yol(-1); c.lineTo(503, T); c.bezierCurveTo(500 + Rn * 0.72, T + 26, 500 + Rn * 1.08, K - 44, 500 + Rn, K); c.quadraticCurveTo(500, K + 13, 500 - Rn, K); c.closePath();
    c.fillStyle = yatay(c, 500 - Rn, 500 + Rn, "#6e4a16", [0.22, "#f8dd94"], [0.4, "#dcae4e"], [0.72, "#ac7a28"], [1, "#543508"]); c.fill(); c.save(); c.clip(); const dl = [-1, -0.82, -0.52, -0.18, 0.18, 0.52, 0.82, 1];
    for (let i = 0; i < 7; i++) {   // her dilimde bir dal: altta iri şemse, üstünde küçülen palmetler
      const k = (dl[i] + dl[i + 1]) / 2, w = (dl[i + 1] - dl[i]) * Rn, yer = v => [500 + Rn * k * (1.03 - 0.86 * v * v - 0.1 * v), K + 8 - (K - T) * v], en = v => w * (1 - v * 0.8); const gv = [yer(0.02), yer(0.4), yer(0.86)]; c.strokeStyle = "rgba(96,50,10,.75)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...gv[0]); c.quadraticCurveTo(...yer(0.5), ...gv[2]); c.stroke();
      const [x, y] = yer(0.26), a = en(0.26) * 0.32; for (const [q, r] of [[1.16, "#ffe9b0"], [1, "#7a1a26"], [0.62, "#e6c06a"], [0.46, "#1f5a56"]]) { c.fillStyle = r; c.beginPath(); c.moveTo(x, y - 21 * q); c.bezierCurveTo(x + a * 0.5 * q, y - 13 * q, x + a * 1.3 * q, y - 8 * q, x + a * 0.92 * q, y + 3 * q); c.quadraticCurveTo(x + a * 0.6 * q, y + 12 * q, x, y + 18 * q); c.quadraticCurveTo(x - a * 0.6 * q, y + 12 * q, x - a * 0.92 * q, y + 3 * q); c.bezierCurveTo(x - a * 1.3 * q, y - 8 * q, x - a * 0.5 * q, y - 13 * q, x, y - 21 * q); c.fill(); }
      for (const [v, q] of [[0.55, 0.6], [0.74, 0.4]]) { const [X, V] = yer(v), e = en(v) * 0.3; oval(c, "#ffe9b0", X, V, e * 1.2, 10.5 * q); oval(c, "#7a1a26", X, V, e, 9 * q); oval(c, "#e6c06a", X, V, e * 0.4, 4 * q); } for (const v of [0.1, 0.44, 0.66]) for (const d of [-1, 1]) { const [X, V] = yer(v), e = en(v) * 0.24; c.strokeStyle = "rgba(96,50,10,.7)"; c.lineWidth = 1.3; c.beginPath(); c.moveTo(X, V + 3); c.quadraticCurveTo(X + d * e, V + 3, X + d * e, V - 5); c.quadraticCurveTo(X + d * e * 0.5, V - 7, X + d * e * 0.6, V - 2); c.stroke(); }
    }
    for (const k of dl.slice(1, -1)) { c.strokeStyle = "rgba(84,44,8,.8)"; c.lineWidth = 3.4; c.beginPath(); yol(k); c.stroke(); c.strokeStyle = "rgba(255,240,196,.95)"; c.lineWidth = 1.5; c.beginPath(); yol(k); c.stroke(); }
    kut(c, dusey(c, K - 20, K + 14, "rgba(30,8,4,0)", "rgba(30,8,4,.4)"), 500 - Rn, K - 20, Rn * 2, 34); c.restore();
    M.alem(c, 500, T + 1, 30);
    // saçak kuşağı: yaldızlı pervaz, taşlar, altta sırma püskül
    kut(c, yatay(c, e1[0], S(e1[0]), "#6a4614", [0.25, "#f6dc94"], [0.5, "#d9a946"], [1, "#6a4614"]), e1[0], e1[1], S(e1[0]) - e1[0], e0[1] - e1[1]); kut(c, "#7a1f2b", e1[0] + 4, e1[1] + 6, S(e1[0]) - e1[0] - 8, e0[1] - e1[1] - 12); for (let i = 0; i < 23; i++) { const X = e1[0] + 15 + i * (S(e1[0]) - e1[0] - 30) / 22, V = (e0[1] + e1[1]) / 2; oval(c, "#e6c06a", X, V, 5.6, 6); oval(c, ["#2f8a6a", "#c23a40", "#2a5f9a"][i % 3], X, V, 3.6, 4); oval(c, "rgba(255,255,255,.6)", X - 1.2, V - 1.3, 1.1); } kut(c, "#ffe9b0", e1[0] - 2, e1[1] - 1, S(e1[0]) - e1[0] + 4, 2.4); kut(c, "#ffe9b0", e1[0] - 2, e0[1] - 1.4, S(e1[0]) - e1[0] + 4, 2.4);
    const n = 25, q = (S(e1[0]) - e1[0]) / n; for (let i = 0; i < n; i++) { const X = e1[0] + (i + 0.5) * q; c.fillStyle = i % 2 ? "#8a2430" : "#a8343c"; c.beginPath(); c.moveTo(X - q / 2, e0[1] + 1); c.lineTo(X + q / 2, e0[1] + 1); c.lineTo(X + q / 2, e0[1] + 7); c.quadraticCurveTo(X + q * 0.34, e0[1] + 15, X, e0[1] + 19); c.quadraticCurveTo(X - q * 0.34, e0[1] + 15, X - q / 2, e0[1] + 7); c.closePath(); c.fill(); c.strokeStyle = "#e6bd5e"; c.lineWidth = 1.3; c.stroke(); cizgi(c, "#e6bd5e", 1.6, [X, e0[1] + 19], [X, e0[1] + 25]); oval(c, "#f6dc94", X, e0[1] + 20, 1.7); } kut(c, dusey(c, e0[1] + 1, e0[1] + 8, "rgba(20,2,4,.4)", "rgba(20,2,4,0)"), e1[0], e0[1] + 1, S(e1[0]) - e1[0], 7);
  };
}
// ---------- döşemedeki eşya
function samdan(c, x, y) { const h = y - 503; oval(c, "rgba(16,4,6,.34)", x + 3, y, 21, 5.4); const g = r => yatay(c, x - r, x + r, "#6a4814", [0.3, "#ffe9b0"], [0.6, "#c8973c"], [1, "#5a3a10"]); cokgen(c, g(19), [[x - 19, y - 1], [x + 19, y - 1], [x + 7, y - 22], [x - 7, y - 22]]); kut(c, g(19), x - 19, y - 3, 38, 4); kut(c, g(3.4), x - 3.4, y - h, 6.8, h - 20); for (const [v, r] of [[0.24, 8], [0.46, 6.4], [0.7, 7.4]]) oval(c, g(r), x, y - h * v - 8, r, r * 0.62); oval(c, "#7a5418", x, y - h + 2.4, 15, 4); oval(c, g(15), x, y - h, 15, 4); kut(c, yatay(c, x - 6, x + 6, "#e2d3ae", [0.35, "#fffaf0"], [1, "#cdb98c"]), x - 6, y - h - 17, 12, 17); oval(c, "#fffaf0", x, y - h - 17, 6, 1.8); cizgi(c, "#2a1a12", 1.3, [x, y - h - 17], [x, y - h - 20]); }
function buhurdan(c, x, y) { oval(c, "rgba(16,4,6,.3)", x + 2, y + 32, 15, 4); const g = r => yatay(c, x - r, x + r, "#6a4814", [0.3, "#ffe9b0"], [0.6, "#c8973c"], [1, "#5a3a10"]); for (const d of [-8, 0, 8]) cizgi(c, "#8a6222", 2.2, [x + d * 0.5, y + 21], [x + d, y + 32]); cokgen(c, g(12), [[x - 12, y + 12], [x + 12, y + 12], [x + 7, y + 23], [x - 7, y + 23]]); oval(c, g(12), x, y + 12, 12, 3.4); c.fillStyle = g(11); c.beginPath(); c.moveTo(x - 11, y + 11); c.bezierCurveTo(x - 11, y + 1, x - 4, y - 1, x, y - 5); c.bezierCurveTo(x + 4, y - 1, x + 11, y + 1, x + 11, y + 11); c.closePath(); c.fill(); for (let i = -2; i < 3; i++) oval(c, "#3a2008", x + i * 4, y + 6.4, 1.1, 2); oval(c, "#ffe9b0", x, y - 6, 2, 2.6); }
// arzuhal rahlesi: üstünde rulo dilekçeler; halkın derdi arttıkça yığılır
function dilekce(c, x, y, a, s = 1) { c.save(); c.translate(x, y); c.rotate(a); kut(c, dusey(c, -4.6 * s, 4.6 * s, "#fffaf0", [0.4, "#f2e6c8"], [1, "#c4ae7e"]), -15 * s, -4.6 * s, 30 * s, 9.2 * s); for (const d of [-1, 1]) { oval(c, "#d8c596", d * 15 * s, 0, 2 * s, 4.6 * s); oval(c, "#a08650", d * 15 * s, 0, 0.9 * s, 2.2 * s); } kut(c, "#b8302c", -2.6 * s, -4.7 * s, 5.2 * s, 9.4 * s); oval(c, "#8a1a20", 0, 4.4 * s, 3.2 * s); c.restore(); }
function arzuhal(c, dert) { M.rahle(c, 262, 566, 88, { kagit: false }); const L = [[232, 530, 0.04], [262, 528, -0.1], [250, 536, 0.12], [284, 532, 0.05], [240, 521, 0.1], [270, 519, -0.06], [254, 511, 0.02], [292, 522, -0.14], [262, 502, 0.1], [236, 512, -0.12], [280, 510, 0.12]]; for (let i = 0; i < 2 + dert; i++) dilekce(c, ...L[i]); }
// Kütahya dolabı: çözülen sır kadar gözü dolu
function kutahya(c, sir) {
  const { x, y, w, h } = DOLAP; oval(c, "rgba(16,4,6,.34)", x + w / 2 + 3, y + h, w * 0.62, 6); M.tahta(c, x, y, w, h - 7, "#5a3018", 8, { dik: 1, uzun: 1 }); for (const d of [2, w - 6]) kut(c, "#3a1c0c", x + d, y + h - 8, 4, 8); cokgen(c, "#7a4826", [[x - 4, y + 2], [x + w + 4, y + 2], [x + w, y - 6], [x, y - 6]]); kut(c, "#d9b25a", x - 4, y + 1, w + 8, 2); c.strokeStyle = "#caa04c"; c.lineWidth = 1.4; c.strokeRect(x + 2.5, y + 5, w - 5, h - 17); kut(c, "#220c08", x + 5, y + 8, w - 10, 62);
  for (let k = 0; k < 12; k++) { const X = x + 10 + (k % 4) * 10, V = y + 20 + Math.floor(k / 4) * 20.6; if (k % 4 === 0) kut(c, "#8a5426", x + 5, V + 6.6, w - 10, 2.6); if (k < sir) { oval(c, ["#e8bc4a", "#9fc4d4", "#c0392b", "#eee6d6", "#7ac08a"][k % 5], X, V + 2, 4.2); oval(c, "rgba(255,255,255,.6)", X - 1.3, V + 0.6, 1.3); } } for (const d of [-1, 1]) { c.strokeStyle = "#caa04c"; c.lineWidth = 1; c.strokeRect(x + w / 2 + (d < 0 ? -20 : 1), y + 74, 19, 14); oval(c, "#e6c06a", x + w / 2 + d * 3, y + 81, 1.7); }
}
const kaide = c => { const { x, y } = KAIDE; oval(c, "rgba(16,4,6,.34)", x + 3, y, 27, 6); M.mermer(c, x - 23, y - 10, 46, 10, "#e2d8c6", 1.3, 1); M.mermer(c, x - 16, y - 82, 32, 72, "#d6cab4", 1.3, 4); kut(c, yatay(c, x - 16, x + 16, "rgba(255,255,255,.3)", "rgba(255,255,255,0)", "rgba(40,20,14,.42)"), x - 16, y - 82, 32, 72); M.mermer(c, x - 22, y - 91, 44, 10, "#ece3d3", 1.3, 6); kut(c, "rgba(40,20,14,.3)", x - 22, y - 82, 44, 2); };
// asma kandil halkası (kandiller tahtodasi.js'te yanar)
function aski(c, X0, Y0, ust, k = 1) { const x = 0, y = 0; c.save(); c.translate(X0, Y0); c.scale(k, k); ust = (ust - Y0) / k; for (const d of [-34, -12, 12, 34]) cizgi(c, "#a87c30", 1.1, [x, y - 56], [x + d, y + (Math.abs(d) > 20 ? 0 : 4)]); cizgi(c, "#a87c30", 1.8, [x, ust], [x, y - 56]); oval(c, "#d9b25a", x, y - 57, 5, 4); oval(c, "#7a1f2b", x, y - 66, 4, 6); c.strokeStyle = "#6a4814"; c.lineWidth = 5; c.beginPath(); c.ellipse(x, y + 1.4, 36, 8, 0, 0, TAU); c.stroke(); c.strokeStyle = "#e6c06a"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 36, 8, 0, 0, TAU); c.stroke(); c.restore(); }
// Divan kapısının (solda) ve harem kapısının (sağda) eşiği: gelen loşluktan çıkar, öne yürüdükçe büyür. SONUK.v: rüzgârın söndürdüğü mumlar (anlar.js), yeniden yakılan true
export const KAPI = 134, HAREM = 866, ESIK = 551, SONUK = { v: null };
export const yolY = (x, dip = 648) => dip - (dip - ESIK) * (1 - Math.max(0, Math.min(1, (x < 500 ? x - KAPI : HAREM - x) / 96)));
export const askiKandil = ([x, y], k = 1) => [-3, -2, -1, 0, 1, 2, 3].map(i => { const a = Math.PI / 2 - i * 0.44; return [x + Math.cos(a) * 36 * k, y + (Math.sin(a) * 8 + 9) * k]; });

// ---------- pencerenin ardı: Haliç ve şehir; akşam kızarır, gece ışıkları yanar. mv: "" | "kis" | "guz"
export function sehirCiz(c, w, h, mv, a, g) {
  const u = h * 0.6, k = mv === "kis"; kut(c, dusey(c, 0, u, ...(k ? ["#8a9cb2", "#e9eef2"] : mv === "guz" ? ["#7d9ab4", "#f3cf98"] : ["#5a9ccc", "#e6eedc"])), 0, 0, w, h); for (const [x, y, s] of [[0.24, 0.2, 9], [0.74, 0.12, 12], [0.6, 0.34, 7]]) M.bulutCiz(c, w * x, h * y, s, "255,252,242", x * 9);
  if (a) kut(c, dusey(c, 0, u, `rgba(90,60,120,${0.6 * a})`, `rgba(255,140,70,${0.72 * a})`), 0, 0, w, u); if (g) { kut(c, dusey(c, 0, u, `rgba(8,14,44,${0.95 * g})`, `rgba(40,52,100,${0.92 * g})`), 0, 0, w, u); for (let i = 0; i < 26; i++) oval(c, `rgba(255,248,220,${g * (0.4 + rs(i) * 0.6)})`, rs(i * 3) * w, rs(i * 7) * u * 0.8, 0.5 + rs(i) * 0.5); oval(c, `rgba(255,248,220,${g})`, w * 0.74, h * 0.13, 6); oval(c, `rgba(12,18,48,${g})`, w * 0.74 + 2.6, h * 0.13 - 1, 5.2); }
  const kr = (r, n) => M.kat(r, "#141a3a", g * n); M.istanbul(c, w, u, h * 0.34, kr(k ? "#b4bfcc" : "#8fa6b4", 0.8), { toh: 3, cami: [[0.32, 1], [0.86, 0.7]] });
  kut(c, dusey(c, u, h * 0.8, kr(k ? "#9fb2c0" : "#6fa4bc", 0.8), kr("#4a86a4", 0.8)), 0, u, w, h * 0.21); for (let i = 0; i < 9; i++) cizgi(c, "rgba(255,255,255,.35)", 0.7, [rs(i) * w, u + 3 + i * h * 0.02], [rs(i) * w + 8, u + 3 + i * h * 0.02]); cokgen(c, "#f4ecd8", [[w * 0.62, u + 13], [w * 0.62, u - 6], [w * 0.75, u + 12]]); cokgen(c, "#4a2c1a", [[w * 0.55, u + 14], [w * 0.78, u + 14], [w * 0.74, u + 19], [w * 0.59, u + 19]]);
  // beri kıyı: çatılar, kubbe, selvi
  kut(c, kr(k ? "#dfe7ee" : "#7a8f5c", 0.7), 0, h * 0.8, w, h * 0.2); for (const [x, e, y] of [[-4, 30, 0.86], [22, 26, 0.9], [66, 32, 0.87]]) { kut(c, kr("#d9c39c", 0.7), x + 3, h * y, e - 6, h * 0.14); cokgen(c, kr(k ? "#eef3f7" : "#a9603f", 0.7), [[x, h * y + 1], [x + e, h * y + 1], [x + e - 7, h * y - 8], [x + 7, h * y - 8]]); if (g > 0.3) kut(c, `rgba(255,200,100,${g})`, x + e * 0.4, h * y + 5, 4, 5); }
  M.selvi(c, w * 0.12, h * 1.0, h * 0.42, mv, 2); M.selvi(c, w * 0.92, h * 1.02, h * 0.5, mv, 5); if (a) kut(c, `rgba(255,120,50,${0.22 * a})`, 0, u, w, h - u); if (g) kut(c, `rgba(10,14,44,${0.42 * g})`, 0, u, w, h - u);
}
export function demir(c, { x, y, w, h }) { c.strokeStyle = "#2c2a30"; c.lineWidth = 2; c.beginPath(); for (let i = 1; i < 5; i++) { c.moveTo(x + w * i / 5, y); c.lineTo(x + w * i / 5, y + h); } for (let j = 1; j < 8; j++) { c.moveTo(x, y + h * j / 8); c.lineTo(x + w, y + h * j / 8); } c.stroke(); for (let i = 1; i < 5; i++) for (let j = 1; j < 8; j++) oval(c, "#45434c", x + w * i / 5, y + h * j / 8, 2); }

// pencerenin içi: manzara, demir parmaklık, söve gölgesi. Akşam ve gece yalnız bu parça ile üst camlar yeniden boyanır (tahtodasi.js)
export function penIci(c, mv, a, g) { const { w, h } = PEN; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); sehirCiz(c, w, h, mv, a, g); demir(c, { x: 0, y: 0, w, h }); kut(c, "rgba(20,8,6,.4)", 0, 0, 7, h); kut(c, "rgba(20,8,6,.34)", 0, 0, w, 7); c.restore(); }
// Divan kapısının ardı: akşam kızarır, gece kararır; perde bu boyanın dışında kalır
export function kapiAksam(c, a, g) {
  const k0 = nok(-KX, 5.4, 16), a0 = nok(-KX, 0, 16)[1], k1 = nok(-BX, 5.4, BZ), a1 = nok(-BX, 0, BZ)[1], x0 = 30, x1 = 138, m = 84, w = 108, ust = Y(2.34);
  M.yanYuz(c, [k0[0], k0[1], a0], [k1[0], k1[1], a1], 200, 540, q => { M.kemerYol(q, x0, x1, ust, Y(1.84), 540); q.clip(); q.beginPath(); q.moveTo(m + w * 0.42, ust - 8); q.bezierCurveTo(m + w * 0.34, Y(1.7), x0 + w * 0.34, Y(1.36), x0 + w * 0.2, Y(1.12)); q.bezierCurveTo(x0 + w * 0.3, Y(0.8), x0 + w * 0.34, Y(0.4), x0 + w * 0.3, 540); q.lineTo(x1 + 4, 540); q.lineTo(x1 + 4, ust - 8); q.closePath(); q.clip(); kut(q, `rgba(150,60,24,${0.34 * a * (1 - g)})`, x0, ust - 8, w + 8, 400); kut(q, `rgba(7,7,22,${0.93 * g})`, x0, ust - 8, w + 8, 400); });
}
export const UST = [[238, 108, 64, 124], [698, 108, 64, 124]];      // üst (renkli camlı) pencereler
// ---------- bütün oda. sol, sag, ust, dip: görünen alanın sınırları
export function tahtOdasi(c, sol, sag, ust, dip, { mv, dert, dolu, sir, bas }) {
  c.lineJoin = c.lineCap = "round"; sol = Math.min(sol, 0); sag = Math.max(sag, 1000);
  // döşeme: mermer karolar
  const zd = F * GOZ / (dip + 4 - UF), la = nok(-7, 0, 16), lb = nok(-7, 0, zd); M.yerYuz(c, [la[1], la[0], 1000 - la[0]], [lb[1], lb[0], 1000 - lb[0]], 1400, (16 - zd) * 100, (g, e, b) => { kut(g, "#c9bca2", 0, 0, e, b); for (let j = 0; j * 70 < b; j++) for (let i = 0; i < 20; i++) { const u = rs(i * 7 + j * 13); M.mermer(g, i * 70 + 1.2, j * 70 + 1.2, 67.6, 67.6, (i + j) % 2 ? M.kat("#ded3bf", "#efe7d8", u) : M.kat("#c3b7a0", "#d6cbb6", u), 2, i * 3 + j); } });
  // arka duvar
  c.save(); c.translate(190, 53); c.scale(0.87, 0.87); duvar(c, 620 / 0.87, 1); c.restore();
  // iki yanda dönen duvarlar ve kapılar; ötesinde yan duvarlar
  const k0 = nok(-KX, 5.4, 16), a0 = nok(-KX, 0, 16)[1], k1 = nok(-BX, 5.4, BZ), a1 = nok(-BX, 0, BZ)[1];
  for (const d of [-1, 1]) {
    c.save(); if (d > 0) { c.translate(1000, 0); c.scale(-1, 1); }
    M.yanYuz(c, [k0[0], k0[1], a0], [k1[0], k1[1], a1], 200, 540, g => { duvar(g, 200, d + 4, d < 0); kapi(g, 30, 138, d < 0); });
    const xs = (d < 0 ? sol : 1000 - sag) - 2, zs = BX * F / (500 - xs); if (zs < BZ - 0.05) { const e = (BZ - zs) * 100, t = nok(0, 5.4, zs)[1], b = nok(0, 0, zs)[1]; M.yanYuz(c, [k1[0], k1[1], a1], [xs, t, b], e, 540, g => { duvar(g, e, d + 8, d < 0); for (let i = 0; i < 3; i++) { const X = 46 + i * 300; baharPano(g, X, Y(2.52), 104, 206, i + 1); M.revzen(g, X + 22, Y(4.9), 60, 140, i, {}); if (X + 150 < e) M.kafes(g, X + 150, Y(2.4), 96, 158, { adim: 14, renk: "#8a5a30", ic: "#2a1a14" }); } }); }
    const golge = (x, Y0, Y1, X, V0, V1, a, b) => cokgen(c, yatay(c, X, x, `rgba(18,4,8,${a})`, `rgba(18,4,8,${b})`), [[x, Y0], [x, Y1], [X, V1], [X, V0]]); golge(k0[0], k0[1], a0, k1[0], k1[1], a1, 0.3, 0.1); if (zs < BZ - 0.05) golge(k1[0], k1[1], a1, xs, nok(0, 5.4, zs)[1], nok(0, 0, zs)[1], 0.52, 0.34);
    cokgen(c, dusey(c, a0 - 4, a1 + 40, "rgba(20,6,8,.44)", "rgba(20,6,8,0)"), [[k0[0], a0], [k1[0], a1], [k1[0] - 30, a1 + 40], [k0[0] + 6, a0 + 34]]); c.restore();
  }
  kubbeIci(c, sol - 2, sag + 2, Math.min(ust, 53));
  for (const x of [190, 810]) kut(c, yatay(c, x - 7, x + 7, "rgba(14,2,6,0)", "rgba(14,2,6,.34)", "rgba(14,2,6,0)"), x - 7, 53, 14, a0 - 53);
  // üst pencereler, alt pencere, vakayiname dolabı
  UST.forEach((r, i) => M.revzen(c, ...r, i + 1));
  { const { x, y, w, h } = PEN; M.mermer(c, x - 10, y - 10, w + 20, h + 20, "#e6dcc9", 1.4, 5); c.strokeStyle = "#b8923f"; c.lineWidth = 1.7; c.strokeRect(x - 6, y - 6, w + 12, h + 12); c.save(); c.translate(x, y); penIci(c, mv, 0, 0); c.restore(); kut(c, "#f6eedd", x - 13, y + h + 8, w + 26, 5); kut(c, "rgba(40,20,14,.34)", x - 13, y + h + 13, w + 26, 3); }
  kitaplik(c, 682, 306, 96, 156);
  kut(c, dusey(c, a0 - 2, a0 + 34, "rgba(20,6,8,.4)", "rgba(20,6,8,0)"), 190, a0 - 2, 620, 36);
  // büyük Uşak halısı, seki, taht
  M.yerHali(c, 244, 756, 596, Math.max(700, Math.min(dip, 760)), "#8a2430", UF, 512, Math.max(700, Math.min(dip, 760)) > 740 ? 330 : 250, { vx: 500 });
  const on = sekiSayeban(c); c.save(); c.translate(TAHTYER.x, TAHTYER.y); c.scale(TAHTYER.k, TAHTYER.k); c.translate(-500, -566); altinTaht(c); c.restore(); on();
  if (bas) kaide(c); if (sir >= 0) kutahya(c, sir); arzuhal(c, dert); M.sandikTahta(c, 738, 568, 104, 54, { acik: 1, dolu }); for (const [x] of SAMDAN) samdan(c, x, 602); for (const [x, y] of BUHUR) buhurdan(c, x, y); for (const [x, y] of ASKI) aski(c, x, y, Math.min(ust, 60) - 4); if (ust < 30) aski(c, 500, 18, Math.min(ust, -80) - 4, 2.4);
}
