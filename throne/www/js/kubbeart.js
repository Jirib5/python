// kubbeart.js (2.71): divan sayfasının odası (400 × 300). Karşı duvarda padişahın yaldızlı kafesi, onun altında sadrazamın yeri; üç duvarı sedir dolanır, önde eşyaların durduğu sedef kakmalı masa.
// Ölçüler burada durur; kubbealti.js ile kubbean.js bunları kullanır.
import * as M from "./mimari.js";
const { kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik, rs } = M;
export const KW = 400, KH = 300;
export const KAFES = { x: 170, y: 38, w: 60, h: 34 };              // kafesin içi
export const KANDIL = [[78, 68], [322, 68]];                       // asılı kandiller
export const MASA = { x0: 100, x1: 300, y0: 248, y1: 282, alt: 298, pay: 14 };   // masanın üstü (arkada pay kadar dar) ve ön yüzü
const TAU = Math.PI * 2, X0 = 58, X1 = 342, Y1 = 170, UF = 84, R = "#8c2632";
const T = (x, y) => X => UF + (y - UF) * (X - 200) / (x - 200);     // kaçış noktasından geçen doğru

export function divanDur(c) {
  const W = KW, H = KH;
  M.odaIci(c, W, H, { x0: X0, x1: X1, y0: 0, y1: Y1, uf: UF, en: 110, yer: (g, e, b) => { M.mermer(g, 0, 0, e, b, "#c4ae88", 1, 7); g.strokeStyle = "rgba(70,46,30,.36)"; g.lineWidth = 0.6; g.beginPath(); for (let x = 0; x <= e; x += 17) { g.moveTo(x, 0); g.lineTo(x, b); } for (let y = 0; y <= b; y += 17) { g.moveTo(0, y); g.lineTo(e, y); } g.stroke(); },
    yan: (g, e, b) => { M.siva(g, 0, 0, e, b, "#cdb486"); M.cini(g, 0, b * 0.7, e, b * 0.24, 11, 0, 2); M.ciniBordur(g, 0, b * 0.665, e, b * 0.035);
      g.fillStyle = "#6e2028"; M.kemerYol(g, 14, e - 14, 26, 62, b * 0.665); g.fill(); M.kemerTas(g, 14, e - 14, 26, 62, 7, 15); M.pencere(g, e * 0.36, 62, 30, 42, { mv: "", kepenk: false }); M.yaziKusak(g, 0, 5, e, 12); },
    arka: () => {
      const g = X1 - X0; M.siva(c, X0, 0, g, Y1, "#dcc59a");
      M.cini(c, X0, 128, g, 42, 12, 0, 3); M.ciniBordur(c, X0, 120, g, 8); kut(c, "#d9b25a", X0, 119, g, 1.1);
      M.yaziKusak(c, X0, 5, g, 12);
      // üç kör kemer: içi al zemin, yaldızlı kıvrım dal
      for (const [a, b] of [[X0 + 8, 150], [154, 246], [250, X1 - 8]]) {
        c.fillStyle = "#6e1f28"; M.kemerYol(c, a, b, 22, 56, 119); c.fill();
        kirp(c, () => M.kemerYol(c, a, b, 22, 56, 119), () => { kut(c, dusey(c, 20, 119, "rgba(20,4,8,.34)", "rgba(20,4,8,0)", "rgba(20,4,8,.18)"), a, 20, b - a, 100); dal(c, (a + b) / 2, 70, b - a); });
        M.kemerTas(c, a, b, 22, 56, 7.4, 17);
      }
      for (const x of [152, 248]) M.sutun(c, x, 52, 120, 3.4, { renk: "#dcd2bc" });
      for (const x of [X0 + 50, X1 - 50]) M.revzen(c, x - 15, 34, 30, 42, x);
    } });
  // kubbenin eteği: iki köşede pandantif, tavandan inen gölge
  for (const d of [-1, 1]) { const X = v => 200 + d * v; c.fillStyle = "#7a2430"; c.beginPath(); c.moveTo(X(200), 0); c.lineTo(X(118), 0); c.quadraticCurveTo(X(186), 4, X(200), 34); c.closePath(); c.fill(); c.strokeStyle = "#d9b25a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(X(118), 0); c.quadraticCurveTo(X(186), 4, X(200), 34); c.stroke(); oval(c, "#d9b25a", X(188), 8, 5, 4, d * 0.6); oval(c, "#1f5a76", X(188), 8, 3, 2.3, d * 0.6); }
  kafesDur(c);
  // arka sedir
  M.sedir(c, X0, X1, 184, { d: 15, h: 19, yh: 23, renk: R });
  // yan sedirler: duvar boyunca öne gelir; oturma yeri, dik minderler, ön yüz
  for (const d of [-1, 1]) yanSedir(c, d);
  M.yerHali(c, 96, 304, 209, 297, "#8a2430", UF, 190, 84, { lac: "#1f3f66" });
  for (const d of [-1, 1]) { const X = v => 200 + d * v, q = c.createLinearGradient(X(200), 0, X(96), 0); q.addColorStop(0, "rgba(14,4,8,.34)"); q.addColorStop(1, "rgba(14,4,8,0)"); c.fillStyle = q; c.fillRect(d < 0 ? 0 : 296, 0, 104, H); }
  M.huzme(c, [X1 - 62, X1 - 38, 50], [206, 292, 262], 0.12); isik(c, 200, 60, 90, "255,206,120", 0.16); M.kenarGolge(c, W, H, 0.36);
}
// kıvrım dal (rumi): ortadan iki yana açılan yaldızlı sarmaşık
function dal(c, x, y, en) {
  c.lineCap = "round"; for (const d of [-1, 1]) { c.save(); c.translate(x, y); c.scale(d, 1); c.strokeStyle = "rgba(226,184,96,.55)"; c.lineWidth = 1;
    for (const [a, b, r] of [[0.13, 34, 9], [0.33, 16, 9], [0.34, 40, 7], [0.14, -14, 9], [0.33, -14, 7]]) { const X = a * en; c.beginPath(); for (let i = 0; i <= 26; i++) { const q = i / 26 * TAU * 1.25, k = r * (1 - i / 34); c[i ? "lineTo" : "moveTo"](X + Math.cos(q + a * 9) * k, b + Math.sin(q + a * 9) * k); } c.stroke();
      for (let i = 0; i < 5; i++) { const q = i / 5 * TAU + a * 9; oval(c, i % 2 ? "rgba(236,206,130,.7)" : "rgba(90,150,170,.6)", X + Math.cos(q) * r * 1.1, b + Math.sin(q) * r * 1.1, 2.3, 1.1, q + 0.8); } oval(c, "rgba(240,214,140,.8)", X, b, 1.9, 1.9); }
    c.restore(); }
}
// padişahın kafesi: taçlı yaldız çerçeve, altında kademeli konsol. Çıtalar canlı çizilir (arkasında göz görünür)
function kafesDur(c) {
  const { x, y, w, h } = KAFES, a = x - 6, b = x + w + 6, u = y - 6, v = y + h + 6, S = () => yatay(c, a, b, "#7e5719", [0.3, "#f2d484"], [0.6, "#c9973a"], [1, "#8c6220"]);
  c.fillStyle = "rgba(14,4,6,.4)"; c.fillRect(a + 2, u + 3, b - a, v - u + 6);
  c.fillStyle = S(); c.beginPath(); c.moveTo(a - 1, u); c.quadraticCurveTo(a + 10, u - 2, 200 - 12, u - 7); c.quadraticCurveTo(200 - 4, u - 9, 200, u - 15); c.quadraticCurveTo(204, u - 9, 212, u - 7); c.quadraticCurveTo(b - 10, u - 2, b + 1, u); c.closePath(); c.fill(); c.strokeStyle = "#6a4612"; c.lineWidth = 0.7; c.stroke(); oval(c, "#a8323c", 200, u - 6, 2.6, 2.6); oval(c, "#ffd9b0", 199.300, u - 6.800, 0.8, 0.8);
  c.fillStyle = S(); c.fillRect(a, u, b - a, v - u); c.strokeStyle = "rgba(80,50,12,.7)"; c.lineWidth = 0.7; c.strokeRect(a + 1.6, u + 1.6, b - a - 3.2, v - u - 3.2); for (let i = 0; i < 11; i++) for (const Y of [u + 3, v - 3]) oval(c, i % 2 ? "#a8323c" : "#1f6a7a", a + 6 + i * 6, Y, 1.1, 1.1);
  for (const [p, q] of [[4, 3], [12, 3]]) { c.fillStyle = S(); c.fillRect(a + p, v + (p - 4) * 0.36, b - a - 2 * p, q); } kut(c, "#170a09", x, y, w, h); isik(c, 200, y + h * 0.6, 34, "255,196,110", 0.2);
}
export function kafesCita(c, t, kis) {   // çıtalar ve arkada parlayan gözler
  const { x, y, w, h } = KAFES; if (kis) for (const X of [194, 206]) oval(c, "rgba(255,214,130,.85)", X, y + 16, 2, 1.4 * kis);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (const [r, l, k] of [["rgba(20,8,4,.6)", 1.9, 0.7], ["#dcaa48", 1.2, 0]]) { c.strokeStyle = r; c.lineWidth = l; c.beginPath(); for (let i = -6; i < 11; i++) { c.moveTo(x + i * 6.800 + k, y + k); c.lineTo(x + i * 6.800 + h + k, y + h + k); c.moveTo(x + i * 6.800 + k, y + h + k); c.lineTo(x + i * 6.800 + h + k, y + k); } c.stroke(); } c.restore();
}
function yanSedir(c, d) {
  const X = v => 200 + d * v, A = T(X0, 169), B = T(88, 184), C = T(88, 203), y = (f, v) => f(200 - v), u = 206;
  // minderler (duvara dayalı): duvar boyunca büyüyerek gelir
  const L = ["#1f5068", "#b4852c", "#2f6a4c"], P = [[142, 156.500], [156.500, 175], [175, 206]];
  P.forEach(([a, b], i) => { const k = v => (v / 142) * 23, q = 1.4; cokgen(c, yatay(c, X(a), X(b), koyu(L[i], 0.1), acik(L[i], 0.14), koyu(L[i], 0.32)), [[X(a + q), y(A, a + q)], [X(a + q), y(A, a + q) - k(a)], [X(b - q), y(A, b - q) - k(b)], [X(b - q), y(A, b - q)]], koyu(L[i], 0.5), 0.8); const m = (a + b) / 2, my = y(A, m) - k(m) / 2; cizgi(c, "rgba(232,200,120,.8)", 0.8, [X(a + q + 1.4), y(A, a) - k(a) + 3], [X(b - q - 1.4), y(A, b) - k(b) + 3.6]); for (let j = 0; j < 3; j++) oval(c, "rgba(240,214,140,.75)", X(m + (j - 1) * (b - a) * 0.2), my + (j % 2 ? -3 : 3), 1.9 * (b - a) / 20, 2.4 * (b - a) / 20); });
  // oturma yeri ve ön yüz
  cokgen(c, yatay(c, X(200), X(112), koyu(R, 0.16), acik(R, 0.1)), [[X(142), y(A, 142)], [X(112), y(B, 112)], [X(u), y(B, u)], [X(u), y(A, u)]]);
  cokgen(c, yatay(c, X(200), X(112), koyu(R, 0.62), koyu(R, 0.34)), [[X(112), y(B, 112)], [X(112), y(C, 112)], [X(u), y(C, u)], [X(u), y(B, u)]]);
  cizgi(c, "#d9b25a", 1.3, [X(112), y(B, 112) + 0.6], [X(u), y(B, u) + 1]); for (let i = 0; i < 9; i++) { const v = 118 + i * i * 0.7 + i * 5.2; if (v > 204) break; const k = v / 112, yy = y(B, v) + 7 * k; cokgen(c, "rgba(224,186,104,.62)", [[X(v), yy - 4 * k], [X(v + 2.2 * k), yy + 1.6 * k], [X(v), yy + 5 * k], [X(v - 2.2 * k), yy - 1 * k]]); }
  c.strokeStyle = "rgba(207,163,76,.8)"; c.lineWidth = 0.8; c.beginPath(); for (let v = 112; v < 206; v += 1.6 + (v - 112) * 0.012) { c.moveTo(X(v), y(C, v) - 3.4 * v / 112); c.lineTo(X(v), y(C, v)); } c.stroke();
}
// masanın üstü: arka kenar MASA.y0'da pay kadar içeride
export const masaYol = c => { const { x0, x1, y0, y1, pay } = MASA; c.beginPath(); c.moveTo(x0 + pay, y0); c.lineTo(x1 - pay, y0); c.lineTo(x1, y1); c.lineTo(x0, y1); c.closePath(); };
export function masaDur(c) {
  const { x0, x1, y0, y1, alt, pay } = MASA; oval(c, "rgba(10,2,4,.42)", 200, alt - 1, (x1 - x0) * 0.56, 5.4);
  // ön yüz: ceviz, üst kenarında sedef kakma
  kut(c, dusey(c, y1, alt, "#6a3a1c", "#3c1d0e"), x0 + 1, y1, x1 - x0 - 2, alt - y1); kut(c, "#e2cf9e", x0 + 1, y1 + 0.6, x1 - x0 - 2, 0.9);
  for (let i = 0; i < 80; i++) kut(c, i % 2 ? "rgba(240,230,206,.85)" : "rgba(40,16,8,.8)", x0 + 1 + i * (x1 - x0 - 2) / 80, y1 + 2, (x1 - x0 - 2) / 80, 1.3);
  // üst: ceviz tabla, kenarında sedef şerit, ortasında al kadife örtü
  c.fillStyle = dusey(c, y0, y1, "#7a4522", "#a8672f"); masaYol(c); c.fill(); kirp(c, () => masaYol(c), () => { for (let i = 0; i < 16; i++) cizgi(c, `rgba(60,26,10,${0.1 + rs(i) * 0.16})`, 0.7, [x0, y0 + 2 + i * 2.1], [x1, y0 + 2.6 + i * 2.1]); });
  const ic = (k, r) => { c.beginPath(); c.moveTo(x0 + pay + k * 1.1, y0 + k * 0.7); c.lineTo(x1 - pay - k * 1.1, y0 + k * 0.7); c.lineTo(x1 - k * 1.7, y1 - k); c.lineTo(x0 + k * 1.7, y1 - k); c.closePath(); if (r) { c.fillStyle = r; c.fill(); } };
  ic(2.4); c.strokeStyle = "#efe2be"; c.lineWidth = 1.5; c.setLineDash([3.4, 1.8]); c.stroke(); c.setLineDash([]); ic(5.4, dusey(c, y0, y1, "#6e1622", "#a32634")); c.strokeStyle = "#e0b858"; c.lineWidth = 1.1; c.stroke();
  masaYol(c); c.strokeStyle = "rgba(255,226,170,.6)"; c.lineWidth = 0.8; c.stroke();
}
