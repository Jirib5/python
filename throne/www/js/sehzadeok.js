// sehzadeok.js (2.71): ok talimi ve okmeydanı müsabakası, 1200 × 800: atış yerinde duran okçunun gözünden meydan.
// Ölçü derin.js'ten: ufuk 320, göz 1.65 m; ayağı y'de basan yetişkinin boyu (y − 320) · 1.09. Hedefi ve yayı minigame.js çizer (c.o.hedef tam yerinde çağrılır).
// o: ruzgar −1…1 (bayrağı savurur) · yan: at üstünde sağa sola kayma (m); her şey uzaklığına göre kayar · halk: müsabaka kalabalığı · alkis: son isabetten beri geçen sn
import { addFlat, KEMER, SEAS, sky } from "./flat.js";
import { kutahya, mevsimAdi } from "./kutahya.js";
import * as M from "./mimari.js";
import { derin } from "./derin.js";
import { mvs } from "./acikart.js";
import { person, birds } from "./life.js";
import { seated } from "./oturan.js";
import { halktan } from "./filmkit.js";
import { sancakCiz } from "./cadirart.js";
import { dongu } from "./katman.js";
import { hooks, tahtta } from "./state.js";
import { LOOKS } from "./talker.js";
import { kisi } from "./hareket.js";
import { hatil, kapiKosku, cocuk, ADAM, leke } from "./sehzadetalim.js";
import { ok, yayCiz, hedef, okcu } from "./talimart.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, kat, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800, UFUK = 320;
export const B = derin(600, UFUK, 900, 1.65);
const { P, m: mt } = B, boy = y => (y - UFUK) * 1.09, golge = (c, x, y, a, b = a * 0.16, k = 0.26) => oval(c, `rgba(36,22,8,${k})`, x, y, a, b);
KEMER.okmeydani = c => { c.beginPath(); c.moveTo(-600, -400); c.lineTo(1800, -400); c.lineTo(1800, 226); c.lineTo(-600, 226); c.closePath(); };
const DZ = 27, SZ = 23, KX = 1012, KY = -30.5;   // duvar ve set uzaklığı, kapı köşkünün yeri

// ---------- arka: ağaçlar, duvar, kapı köşkü, toprak set ve hasırlar (atışların ardı)
function arka(c, s, islak) {
  const kar = s === "kis", mv = mvs(s), y0 = P(0, 0, DZ)[1], yu = P(0, 4.2, DZ)[1], x0 = P(-13.5, 0, DZ)[0], x1 = 1290;
  for (const [x, y, h] of [[196, 262, 120], [218, 268, 96], [868, 262, 128], [890, 268, 100], [1176, 262, 138], [1200, 266, 112]]) M.selvi(c, x, y, h, mv, x); for (const [x, y, h, q] of [[318, 290, 142, 5], [404, 292, 118, 8], [1250, 290, 150, 3]]) M.agac(c, x, y, h, mv, q);
  M.tasDuvar(c, x0, yu, x1 - x0, y0 - yu, "#d2c4a0", 12.8, 4, { derz: 0.24 }); hatil(c, x0, yu + 37, x1 - x0, 2); hatil(c, x0, yu + 82, x1 - x0, 5); kut(c, dusey(c, yu, yu + 24, "rgba(50,24,10,.38)", "rgba(50,24,10,0)"), x0, yu, x1 - x0, 24); kut(c, dusey(c, y0 - 26, y0, "rgba(70,56,24,0)", "rgba(70,56,24,.4)"), x0, y0 - 26, x1 - x0, 26);
  for (let i = 0; i < 26; i++) oval(c, i % 2 ? "rgba(96,104,60,.1)" : "rgba(90,60,34,.1)", x0 + rs(i * 3) * (x1 - x0), yu + 14 + rs(i * 7) * 100, 14 + rs(i) * 26, 6 + rs(i * 5) * 12);
  B.yan(c, -13.5, 12, DZ, 0, 4.2, (g, en, by) => { M.tasDuvar(g, 0, 0, en, by, "#beaf8a", 17, 6, { derz: 0.24 }); hatil(g, 0, 48, en, 3, 8); hatil(g, 0, 106, en, 8, 8); kut(g, dusey(g, 0, 26, "rgba(50,24,10,.4)", "rgba(50,24,10,0)"), 0, 0, en, 26); });
  M.cati(c, x0 - 4, x1, yu + 4, 13, { gir: 0, b: 7, kar }); { const a = P(-13.5, 4.2, DZ), b = P(-13.5, 4.2, 12), r = kar ? "#f4f8fb" : "#a85e3e"; cokgen(c, r, [[a[0], a[1] + 4], [b[0], b[1] + 10], [b[0], b[1] - 28], [a[0], a[1] - 9]]); cizgi(c, kar ? "#ffffff" : "#cd8860", 2.4, [a[0], a[1] - 9], [b[0], b[1] - 28]); }
  c.save(); c.translate(KX - 600, KY); kapiKosku(c, s, 0); c.restore();
  // set
  const yT = P(0, 0, SZ)[1], a0 = P(-8.4, 0, SZ)[0], a1 = P(8.2, 0, SZ)[0], ust = x => 291 + Math.sin(x * 0.021) * 4 + Math.sin(x * 0.05 + 1) * 2.6 + Math.max(0, (x - a1 + 74) * 1.05) + Math.max(0, (a0 + 70 - x) * 1.1), yol = () => { c.beginPath(); c.moveTo(a0, yT); for (let x = a0; x <= a1; x += 6) c.lineTo(x, Math.min(yT, ust(x))); c.lineTo(a1 + 10, yT); c.closePath(); };
  golge(c, (a0 + a1) / 2, yT + 3, (a1 - a0) * 0.53, 7, 0.26); yol(); c.fillStyle = dusey(c, 288, yT, kar ? "#dfe6ea" : islak ? "#a08058" : "#b99a68", kar ? "#a8a298" : islak ? "#735838" : "#8a6c42"); c.fill(); kirp(c, yol, () => { for (let i = 0; i < 300; i++) oval(c, i % 3 ? "rgba(70,46,22,.2)" : "rgba(238,214,162,.26)", a0 + rs(i * 3) * (a1 - a0), 294 + rs(i * 7) * 92, 2 + rs(i) * 6, 1 + rs(i * 5) * 2.6, 0.2); });
  if (!kar) for (let i = 0; i < 170; i++) { const x = a0 + rs(i * 5) * (a1 - a0), y = Math.min(yT, ust(x)) + rs(i) * 4, r = s === "guz" ? kat("#8f8a42", "#b8a250", rs(i * 3)) : kat("#5f8238", "#93b058", rs(i * 3)); for (const d of [-1, 0, 1]) cizgi(c, r, 1.3, [x, y], [x + d * 4, y - 6 - rs(i * 9) * 6]); } else { c.beginPath(); for (let x = a0; x <= a1; x += 6) c.lineTo(x, Math.min(yT, ust(x)) - 3); for (let x = a1; x >= a0; x -= 6) c.lineTo(x, Math.min(yT, ust(x)) + 6 + Math.sin(x * 0.09) * 2.4); c.closePath(); c.fillStyle = "#fbfdfe"; c.fill(); }
  for (let i = 0; i < 6; i++) { const w = 74, x = 378 + i * 76, y = 303 + (i % 2) * 2, h = yT - y - 1, r = ["#cfae6c", "#c39f5c", "#d6b878"][i % 3]; kut(c, "rgba(40,22,8,.3)", x + 3, y + 3, w, h); kut(c, r, x, y, w, h); for (let j = 0; j * 2.8 < h; j++) for (let q = 0; q < 12; q++) cizgi(c, kat(koyu(r, 0.3), acik(r, 0.4), rs(j * 13 + q * 7 + i)), 1.6, [x + q * w / 12 + rs(j + q) * 2, y + 1.4 + j * 2.8], [Math.min(x + w, x + (q + 1) * w / 12 + 1), y + 1.4 + j * 2.8 + (rs(q * 3 + j) - 0.5) * 1.3]); for (const q of [0.18, 0.5, 0.82]) for (let j = 0; j * 5.6 < h; j++) cizgi(c, "rgba(96,58,24,.8)", 1.4, [x + w * q - 1.8, y + j * 5.6 + 1], [x + w * q + 1.8, y + j * 5.6 + 3.9]); for (const q of [3, w - 6]) cizgi(c, "#5a3418", 3.6, [x + q, yT + 1], [x + q, y - 9]);
    for (let j = 0; j < 7; j++) { const p = x + 9 + rs(i * 9 + j) * (w - 18), q = y + 9 + rs(i * 5 + j * 3) * (h - 18); if (rs(i + j * 7) > 0.62) saplanik(c, p, q, 7.5, i + j); else oval(c, "rgba(60,34,12,.5)", p, q, 1.5, 1.3); } }
  if (kar) for (let i = 0; i < 6; i++) { const x = 378 + i * 76; c.fillStyle = "#fbfdfe"; c.beginPath(); c.moveTo(x - 2, 306); c.quadraticCurveTo(x + 37, 296, x + 76, 306); c.closePath(); c.fill(); }
  kut(c, dusey(c, 352, 412, "rgba(240,232,206,0)", [0.5, "rgba(240,232,206,.13)"], [1, "rgba(240,232,206,0)"]), 0, 352, W + 90, 60);
}
// atış yönünden bakınca saplanmış ok: kısalmış sap, arkasında üç tüy ve gez. L: sapın görünen boyu
export function saplanik(c, x, y, L, i = 0, tit = 0) {
  const a = Math.PI - 0.42 + (rs(i * 7) - 0.5) * 0.3 + tit, X = x + Math.cos(a) * L, Y = y + Math.sin(a) * L, w = Math.max(0.9, L * 0.13); oval(c, "rgba(30,14,6,.55)", x + w * 0.3, y + w * 0.3, w * 0.95, w * 0.8); cizgi(c, "rgba(30,14,6,.3)", w, [x + L * 0.05, y + L * 0.14], [X + L * 0.1, Y + L * 0.24]); cizgi(c, "#4a2812", w * 1.25, [x, y], [X, Y]); cizgi(c, "#c99a5c", w * 0.72, [x, y], [X, Y]);
  for (let j = 0; j < 3; j++) { const q = a + 1.57 + j * 2.094 + rs(i) * 2, u = L * 0.3, r = j === (i % 3) ? "#b0222e" : "#f1e8d4"; cokgen(c, r, [[X, Y], [X + Math.cos(q) * u, Y + Math.sin(q) * u], [X + Math.cos(q) * u - Math.cos(a) * L * 0.34, Y + Math.sin(q) * u - Math.sin(a) * L * 0.34], [X - Math.cos(a) * L * 0.36, Y - Math.sin(a) * L * 0.36]], "rgba(60,34,18,.45)", Math.max(0.3, L * 0.018)); } oval(c, "#2a160c", X, Y, w * 0.62, w * 0.62);
}

// ---------- kum: iki yanı ipli atış yolu, ayak izleri, atış taşı. x −300…1500 boyanır (at üstünde kayınca kenarı görünmesin)
function zemin(c, s, islak) {
  const kar = s === "kis", X0 = -300, EN = 1800; kut(c, kar ? dusey(c, 366, H, "#e4ebef", [0.3, "#eff4f7"], [1, "#dbe4ea"]) : islak ? dusey(c, 366, H, "#b09670", [0.4, "#a08660"], [1, "#8d734c"]) : dusey(c, 366, H, "#d0bb8e", [0.3, "#dcc99c"], [1, "#caab76"]), X0, 366, EN, H - 366);
  for (let i = 0; i < 130; i++) { const Z = 3.2 + Math.pow(rs(i * 3), 0.8) * 22, p = P((rs(i * 7) - 0.5) * Math.min(34, Z * 2), 0, Z), k = mt(Z); leke(c, p[0], p[1], k * (0.7 + rs(i) * 1.7), k * (0.06 + rs(i * 5) * 0.09), kar ? (i % 2 ? "255,255,255" : "150,170,192") : i % 2 ? "255,240,200" : "120,82,42", kar ? (i % 2 ? 0.7 : 0.24) : i % 2 ? 0.26 : 0.17); }
  // çiğnenmiş yol: atış yerinden hedefe
  for (let i = 0; i < 9; i++) { const q = i * 0.13, a = kar ? 0.052 : 0.03, R = kar ? "176,152,116" : "140,102,58", g = dusey(c, 380, H, `rgba(${R},0)`, [0.25, `rgba(${R},${a * 0.7})`], [1, `rgba(${R},${a})`]); cokgen(c, g, [P(-1.5 + q, 0, 21), P(2.1 - q, 0, 21), P(2.1 - q, 0, 2.6), P(-1.7 + q, 0, 2.6)]); }
  for (let i = 0; i < 260; i++) { const Z = 3 + Math.pow(rs(i), 0.75) * 17, p = P((rs(i * 3 + 1) - 0.5) * Math.min(30, Z * 1.9), 0, Z), k = mt(Z); if (i % 3) { oval(c, kar ? "rgba(130,142,164,.34)" : "rgba(96,64,30,.26)", p[0], p[1], k * 0.05, k * 0.013, 0); oval(c, kar ? "rgba(130,142,164,.3)" : "rgba(96,64,30,.22)", p[0] + k * 0.15, p[1] - k * 0.02, k * 0.045, k * 0.012, 0); } else { const r = k * (0.014 + rs(i * 7) * 0.024); oval(c, "rgba(60,36,14,.3)", p[0] + r * 0.4, p[1] + r * 0.4, r * 1.2, r * 0.6); oval(c, kar ? "#c8ced4" : kat("#a89470", "#e8dcc0", rs(i * 9)), p[0], p[1], r, r * 0.62); } }
  if (!kar) for (let i = 0; i < 320; i++) { const sol = i % 2, Z = 5 + Math.pow(rs(i * 5), 0.9) * 19, X = sol ? -3.4 - rs(i * 3) * 6.6 : 4.1 + rs(i * 3) * 7.4, p = P(X, 0, Z), k = mt(Z), r = s === "guz" ? kat("#8f8a42", "#b8a250", rs(i * 7)) : kat("#5f8238", "#93b058", rs(i * 7)); if (rs(i * 11) > 0.72) continue; golge(c, p[0], p[1], k * 0.1, k * 0.022, 0.14); for (const d of [-2, -1, 0, 1, 2]) cizgi(c, d % 2 ? koyu(r, 0.14) : r, Math.max(1, k * 0.012), p, [p[0] + d * k * 0.045, p[1] - k * (0.1 + rs(i + d) * 0.12)]); if (SEAS.bloom > 0.3 && i % 5 === 0) oval(c, ["#d8433a", "#f0e2a0", "#fdfaf0"][i % 3], p[0] + k * 0.04, p[1] - k * 0.17, k * 0.03, k * 0.026); }
  // ayak taşı
  { const [x, y] = P(-0.55, 0, 3.55), k = mt(3.55); leke(c, x, y + 6, k * 0.62, k * 0.12, "70,44,18", 0.42); cokgen(c, kar ? "#eef2f5" : dusey(c, y - k * 0.05, y + k * 0.05, "#bfae88", "#d4c6a4"), [[x - k * 0.3, y - k * 0.045], [x + k * 0.27, y - k * 0.05], [x + k * 0.34, y + k * 0.03], [x + k * 0.2, y + k * 0.05], [x - k * 0.34, y + k * 0.045]]); cokgen(c, "#8d7a56", [[x - k * 0.34, y + k * 0.045], [x + k * 0.2, y + k * 0.05], [x + k * 0.34, y + k * 0.03], [x + k * 0.34, y + k * 0.06], [x + k * 0.2, y + k * 0.085], [x - k * 0.34, y + k * 0.078]]); }
  if (islak) for (let i = 0; i < 10; i++) { const [Xx, Z] = [[-2.2, 5.4], [1.9, 4.7], [-5.2, 7.6], [5.3, 7.2], [0.2, 9], [-3, 11.4], [3.2, 12.2], [-7.4, 13.6], [1.6, 15.8], [7.4, 14.2]][i], [x, y] = P(Xx, 0, Z), k = mt(Z), a = k * (0.3 + rs(i) * 0.36), Q = z => { c.beginPath(); for (let j = 0; j <= 28; j++) { const q = j / 28 * TAU, e = a * z * (1 + 0.16 * Math.sin(q * 3 + i) + 0.1 * Math.sin(q * 5 + i * 2)); c.lineTo(x + Math.cos(q) * e, y + Math.sin(q) * e * 0.13); } c.closePath(); }; Q(1.1); c.fillStyle = "rgba(58,40,22,.24)"; c.fill(); Q(1); c.fillStyle = dusey(c, y - a * 0.13, y + a * 0.13, "rgba(146,158,170,.66)", "rgba(198,208,216,.6)"); c.fill(); }
  if (s === "guz") for (let i = 0; i < 90; i++) { const Z = 5 + rs(i * 3) * 16, p = P((rs(i * 7) - 0.5) * 20, 0, Z), k = mt(Z); oval(c, ["#b8702c", "#dca044", "#8f4a24", "#c98a34"][i % 4], p[0], p[1], k * 0.055, k * 0.016, rs(i) * 0.6); }
}

// ---------- sağda yay sehpası: beş yay asılı, altında sadaklar ve ok sandığı
const RAF = [1096, 11.4];
function raf(c, s) {   // (0, 0): sehpanın ortası, yerde; ölçü metre başına k
  const k = mt(RAF[1]), kar = s === "kis", ah = "#7a4a2a", a = -1.12 * k, b = 1.12 * k, u = -1.86 * k; golge(c, 6, 4, k * 1.5, k * 0.1, 0.32);
  for (const x of [a, b]) { cizgi(c, koyu(ah, 0.3), k * 0.09, [x - k * 0.3, 2], [x + k * 0.3, 2]); kut(c, yatay(c, x - k * 0.055, x + k * 0.055, acik(ah, 0.26), ah, koyu(ah, 0.42)), x - k * 0.055, u, k * 0.11, -u + 2); } for (const v of [-1.62, -0.42]) kut(c, dusey(c, v * k, v * k + k * 0.09, acik(ah, 0.2), koyu(ah, 0.34)), a - k * 0.1, v * k, b - a + k * 0.2, k * 0.09);
  for (let i = 0; i < 5; i++) { const x = a + k * (0.3 + i * 0.36); cizgi(c, "#3a2010", 1.4, [x + k * 0.05, -1.6 * k], [x + k * 0.05, -1.5 * k]); yayCiz(c, x + k * 0.06, -1.02 * k, k * 0.5); }
  for (const [i, x] of [-0.86, 0.04, 0.9].entries()) { const X = x * k, r = ["#8a1f2b", "#24406e", "#2f5a4a"][i]; c.fillStyle = yatay(c, X - k * 0.1, X + k * 0.1, acik(r, 0.24), r, koyu(r, 0.4)); c.beginPath(); c.moveTo(X - k * 0.11, -0.4 * k); c.lineTo(X + k * 0.11, -0.4 * k); c.lineTo(X + k * 0.07, 0); c.lineTo(X - k * 0.07, 0); c.closePath(); c.fill(); for (const v of [-0.33, -0.08]) cizgi(c, "#e0bc62", 1.6, [X - k * 0.095, v * k], [X + k * 0.095, v * k]); for (let j = -2; j < 3; j++) { const p = X + j * k * 0.036; cizgi(c, "#c9a068", 1.5, [p, -0.4 * k], [p + j * 1.2, -0.66 * k]); cizgi(c, j % 2 ? "#f4ecda" : "#c4483e", 3, [p + j, -0.57 * k], [p + j * 1.2, -0.67 * k]); } }
  cokgen(c, dusey(c, u - 6, u + 7, koyu("#8a5a34", 0.45), "#8a5a34"), [[a - 12, u + 8], [b + 12, u + 8], [b + 28, u - 2], [a - 28, u - 2]]); M.cati(c, a - 32, b + 32, u, 32, { gir: 26, b: 9, kar });
}
// atış yolunun iki yanında kazıklar ve ip: seyirci yola girmesin
function ipler(c, kay, kar) {
  for (const X of [-2.75, 4.05]) { const L = [5.2, 7, 9.2, 12, 15.5, 20].map(Z => { const p = P(X, 0, Z), k = mt(Z); return [p[0] + kay(Z), p[1], k]; }); for (let i = L.length - 1; i > 0; i--) { const [x, y, k] = L[i], [a, b, q] = L[i - 1]; for (const [w, r] of [[0.03, "#5a4022"], [0.019, "#cbb07a"]]) { c.strokeStyle = r; c.lineWidth = Math.max(1, (k + q) / 2 * w); c.beginPath(); c.moveTo(x, y - k * 0.78); c.quadraticCurveTo((x + a) / 2 + (a - x) * 0.08, (y - k * 0.78 + b - q * 0.78) / 2 + (k + q) * 0.075, a, b - q * 0.78); c.stroke(); } } for (const [x, y, k] of L) { golge(c, x + k * 0.08, y, k * 0.16, k * 0.03, 0.3); kut(c, yatay(c, x - k * 0.035, x + k * 0.035, "#a8764a", "#7a4e2c", "#4a2c16"), x - k * 0.035, y - k * 0.92, k * 0.07, k * 0.93); oval(c, "#b88a5a", x, y - k * 0.92, k * 0.035, k * 0.014); if (kar) oval(c, "#fbfdfe", x, y - k * 0.93, k * 0.045, k * 0.022); } }
}
// rüzgâr bayrağı: esmeyince sarkar, estikçe açılıp dalgalanır. v: −1.3…1.3 (sağa +)
function bayrak(c, x, y, h, v, t) {
  golge(c, x + 8, y, h * 0.05, h * 0.008, 0.3); kut(c, yatay(c, x - h * 0.011, x + h * 0.011, "#a8764a", "#7a4e2c", "#3e2412"), x - h * 0.011, y - h, h * 0.022, h); oval(c, "#dcae4c", x, y - h * 1.012, h * 0.018, h * 0.022);
  const g = Math.min(1, Math.abs(v)), d = v < 0 ? -1 : 1, yat = 0.2 + g * 1.3, L = h * 0.42, EN = h * 0.21, n = 14, ust = [], alt = []; let px = x, py = y - h * 0.97, a = Math.PI / 2 - yat; for (let i = 0; i <= n; i++) { const u = i / n, q = a + Math.sin(t * (4 + g * 5) - u * 6) * (0.1 + 0.26 * g) * u + (1 - g) * 0.12 * Math.sin(t * 1.4) * u, en = EN * (0.55 + 0.45 * g) * (1 - u * 0.86); ust.push([px, py]); alt.push([px + d * -0.12 * en * (1 - g), py + en]); px += d * Math.cos(q) * L / n; py += Math.sin(q) * L / n; }
  const r = "#b0222e"; c.beginPath(); ust.forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p)); [...alt].reverse().forEach(p => c.lineTo(...p)); c.closePath(); c.fillStyle = yatay(c, Math.min(x, px), Math.max(x, px) + 1, koyu(r, 0.26), [0.28, acik(r, 0.12)], [0.55, r], [0.78, acik(r, 0.1)], [1, koyu(r, 0.22)]); c.fill();
  c.strokeStyle = "#e6c06a"; c.lineWidth = Math.max(1, h * 0.008); for (const k of [0.1, 0.9]) { c.beginPath(); ust.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0] + (alt[i][0] - p[0]) * k, p[1] + (alt[i][1] - p[1]) * k)); c.stroke(); }
}

const SEYIRCI = [[-3.12, 8.7, 0], [-5.6, 9.3, 3], [-6.75, 9.9, 5], [-3.2, 12.4, 7], [-3.7, 15, 1], [-4.6, 17.4, 11], [-3.5, 18.4, 2], [-6.2, 18.6, 6], [5.4, 9.2, "davul"], [6.6, 10.4, 2], [5.3, 12.8, 10], [6.7, 13.8, 5], [8.2, 14.6, 1], [5.2, 16.6, 4], [7, 17.6, 7], [8.8, 18.2, 9]].sort((a, b) => b[1] - a[1]);
function kalabalik(c, kay, t, alkis) {   // müsabaka: ipin gerisinde halk; isabette el kaldırırlar. En öndeki üçü canlı, ötekiler bir kez çizilir (yavaş telefon için)
  const g = alkis < 1.5 ? Math.sin(Math.min(1, alkis / 0.2) * 1.57) * (alkis > 1.1 ? (1.5 - alkis) / 0.4 : 1) : 0;
  for (const [X, Z, no] of SEYIRCI) {
    const i = no === "davul" ? 8 : no, [x0, y] = P(X, 0, Z), x = x0 + kay(Z), s = boy(y) * (0.95 + rs(i * 3) * 0.08), el = no !== "davul" && g * (0.5 + 0.5 * rs(i * 5)) > 0.36, kare = Math.floor(t * 4.5 + i * 0.4) % 2;
    const ciz = (z, X1, Y1, T, q) => { golge(z, X1, Y1, s * 0.16, s * 0.024, 0.24); person(z, X1, Y1, s, no === "davul" ? halktan(8, T, { dir: -1, yuk: "davul", robe: "#7a2a2a", hat: "bork" }) : halktan(i, T, { dir: X < 0 ? 1 : -1, ...(el ? { armTo: [0.24, -0.95 - q], backTo: i % 2 ? [-0.24, -0.95 + q] : [-0.03, -0.5] } : i % 3 ? { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] } : {}) })); };
    if (Z < 9.5) ciz(c, x, y, t, Math.sin(t * 13 + i) * 0.03);
    else dongu(c, `okmhalk${X}|${Z}|${el ? 1 : 0}`, el ? 2 : 1, el ? kare / 2 : 0, x, y, [s * 0.42, s * 1.16, s * 0.42, s * 0.08], (z, f) => ciz(z, 0, 0, i * 1.7 + 1, f ? 0.03 : -0.03));
  }
}

// müsabaka günü: al gölgeliğin altında kadı efendi, yanında kesesiyle kâtip; duvar dibinde sancaklar, sağda davulcu
function senlik(c, kay, t) {
  for (const [X, r, i] of [[-9.4, "#2f6a52", 0], [-1.6, "#a8242e", 1], [6.2, "#c9962e", 2], [15.6, "#2f4a7a", 3]]) { const [x, y] = P(X, 0, 25.4); sancakCiz(c, x + kay(25.4), y, 176, t + i, r, { dir: 1, en: 0.4 }); }
  const Z = 13.6, k = mt(Z), [x0, y] = P(-6.05, 0, Z), x = x0 + kay(Z), e = 1.5 * k, u = y - 2.5 * k; golge(c, x, y + 2, e * 1.2, k * 0.12, 0.3); for (const d of [-1, 1]) kut(c, yatay(c, x + d * e * 0.8 - 2.4, x + d * e * 0.8 + 2.4, "#c89a5e", "#6a4224"), x + d * e * 0.8 - 2.4, u, 4.8, y - u - k * 0.16);
  kut(c, dusey(c, y - k * 0.34, y, "#7a2430", "#4a1018"), x - e * 0.62, y - k * 0.34, e * 1.24, k * 0.34); kut(c, "#e0bc62", x - e * 0.62, y - k * 0.3, e * 1.24, 1.6); seated(c, x - k * 0.18, y - k * 0.3, k * 1.36, { robe: "#e6dcc4", inner: "#f6f0e0", trim: "#b8923a", hat: "sarik", hatColor: "#f4efe2", rank: "alim", beard: "#d8d2c4", beardLen: 0.8, sash: "#7a5a2a", dir: 1, t, seed: 21, oturus: "bagdas", el: "tesbih", cushion: false }); { const h = k * 1.78; person(c, x - e * 0.86, y + 3, h, { act: "stand", t, dir: 1, robe: "#2f4a5e", inner: "#efe4c8", trim: "#c9a24a", hat: "sarik", beard: "#3a2414", sash: "#7a2a22", seed: 13, armTo: [0.13, -0.53], backTo: [-0.03, -0.5] }); oval(c, "#8a1f2b", x - e * 0.86 + h * 0.15, y - h * 0.5, h * 0.05, h * 0.06); cizgi(c, "#e0bc62", h * 0.014, [x - e * 0.86 + h * 0.12, y - h * 0.545], [x - e * 0.86 + h * 0.18, y - h * 0.545]); }
  const D = i => Math.sin(t * 2.2 + i * 1.4) * 1.6; cokgen(c, dusey(c, u - k * 0.62, u, "#c8343e", "#8a1722"), [[x - e * 0.62, u - k * 0.6], [x + e * 0.62, u - k * 0.6], [x + e, u + 2], [x - e, u + 2]]); for (let i = 1; i < 6; i++) cizgi(c, "rgba(240,206,130,.55)", 1.6, [x - e * 0.62 + e * 1.24 * i / 6, u - k * 0.59], [x - e + e * 2 * i / 6, u + 1]); c.fillStyle = "#a8222e"; c.beginPath(); c.moveTo(x - e, u); for (let i = 0; i < 8; i++) { const a = x - e + e * 2 * i / 8, b = e / 4; c.quadraticCurveTo(a + b / 2 + D(i), u + k * 0.34, a + b, u); } c.closePath(); c.fill(); cizgi(c, "#e6c06a", 2, [x - e, u + 1], [x + e, u + 1]);
}
addFlat("okmeydani", c => {
  const { ctx, t, m: dk, o } = c, s = mevsimAdi(), kar = s === "kis", islak = SEAS.over > 0.6 && !kar ? 1 : 0, yan = o.yan || 0, kay = Z => -yan * 900 / Z, taht = tahtta(), gece = c.day < 0.5, halk = o.halk, D = kay(25);
  sky(ctx, dk, -40, 0, W + 80, 330, t); if (c.day > 0.3 && !islak) birds(ctx, -60 + ((t * 24 + 700) % 1320), 128, 5, 8, t, 1);
  if (taht) M.sabit(ctx, `okmist|${s}`, W, 330, g => { M.istanbul(g, W, 268, 150, kar ? "#b9c4cf" : "#a9b4ba", { toh: 4, cami: [[0.16, 0.9], [0.42, 1.2], [0.86, 1.05]] }); M.istanbul(g, W, 282, 96, kar ? "#a3b0bd" : "#8f9c9e", { toh: 9, cami: [[0.3, 0.8], [0.72, 0.9]] }); kut(g, dusey(g, 236, 330, "rgba(214,222,222,0)", "rgba(214,222,222,.5)"), 0, 236, W, 94); });
  else kutahya(ctx, { x0: -40, x1: 1240, y: 280, tepe: 128, ev: 46, sira: 4, cami: 300, isik: c.day < 0.4, toh: 4 });
  ctx.save(); if (yan) { const k = yan * 900 / 1485; ctx.transform(1, 0, -k, 1, k * UFUK, 0); } ctx.translate(-300, 0); M.sabit(ctx, `okmyer|${s}|${islak}|${SEAS.bloom > 0.3 ? 1 : 0}`, 1800, H, g => { g.translate(300, 0); zemin(g, s, islak); }); ctx.restore();
  ctx.save(); ctx.translate(D - 45, 0); M.sabit(ctx, `okmarka|${s}|${islak}`, 1290, 420, g => { g.translate(45, 0); arka(g, s, islak); }); ctx.restore();
  sancakCiz(ctx, KX + D, 172 + KY, 60, t, "#a8242e", { dir: (o.ruzgar || 0) < 0 ? -1 : 1 });
  { const Z = 20.4, k = mt(Z); for (const [X, i] of [[-3.3, 0], [6.9, 1]]) dongu(ctx, "okmputa" + i, 1, 0, P(X, 0, Z)[0] + kay(Z), P(X, 0, Z)[1], [k * 0.9, k * 2.3, k * 0.9, k * 0.3], z => hedef(z, 0, 0, k, { dir: 1 })); }
  // canlılar: günün saatinde orada kim varsa
  const kv = hooks.kimVar ? hooks.kimVar("talim", dk) || {} : {}, canli = c.awake;
  if (halk) { senlik(ctx, kay, t); kalabalik(ctx, kay, t, o.alkis ?? 99); }
  if (canli && !halk && !islak) { const Z = 13.2, [x, y] = P(-6.1, 0, Z), h = boy(y); golge(ctx, x + kay(Z), y, h * 0.16, h * 0.024); person(ctx, x + kay(Z), y, h * 0.8, cocuk(2, { act: "stand", t, dir: 1, armTo: [0.13, -0.5], backTo: [-0.05, -0.47] })); const Y = 11.2, [a, b] = P(-4.7, 0, Y), q = boy(b) * 0.8; golge(ctx, a + kay(Y), b, q * 0.17, q * 0.026); okcu(ctx, a + kay(Y), b, q, t, cocuk(1, { dir: 1, dur: true })); }
  { const v = o.ruzgar ?? 0.4, Z = 12.6, [x, y] = P(-6.5, 0, Z); bayrak(ctx, x + kay(Z), y, 4 * mt(Z), v, t); }
  dongu(ctx, `okmraf|${s}`, 1, 0, RAF[0] + kay(RAF[1]), P(0, 0, RAF[1])[1], [150, 200, 150, 24], z => raf(z, s));
  if (canli && !taht && kv.ferhad) { const Z = 9.4, [x, y] = P(5.3, 0, Z), h = boy(y); golge(ctx, x + kay(Z), y, h * 0.19, h * 0.028); person(ctx, x + kay(Z), y, h, { ...kisi(LOOKS.ferhad, "ferhad"), act: "stand", t, seed: 4, dir: -1, armTo: [0.075, -0.6], backTo: [-0.03, -0.585] }); }
  if (canli && !halk && kar) { const Z = 9.4; for (const [i, X] of [-5.6, -4.7].entries()) { const [x0, y] = P(X, 0, Z), x = x0 + kay(Z), h = boy(y); golge(ctx, x, y, h * 0.18, h * 0.026); person(ctx, x, y, h, { ...ADAM[i], act: "stand", t: t + i * 2, dir: i ? -1 : 1, seed: 3 + i * 5, ...(i ? { armTo: [0.055, -0.775], backTo: [-0.04, -0.775] } : { armTo: [0.03, -0.565], backTo: [-0.035, -0.555] }) }); } }
  if (canli && !halk && !islak && !kar) { const Z = 8.1, y = P(0, 0, Z)[1], h = boy(y) * 0.83; for (const [i, X] of [-4.55, -3.6].entries()) { const x = P(X, 0, Z)[0] + kay(Z); if (!i) dongu(ctx, "okmhasir", 1, 0, x + 52, y + 2, [150, 30, 150, 30], z => { z.fillStyle = "#cfb074"; cokgen(z, "#cfb074", [[-112, -13], [106, -13], [124, 17], [-134, 17]]); for (let j = 0; j < 9; j++) cizgi(z, j % 2 ? "rgba(120,82,34,.36)" : "rgba(255,240,196,.5)", 1.4, [-114 - j * 2.4, -10 + j * 3], [108 + j * 2, -10 + j * 3]); cokgen(z, null, [[0, 0]]); for (const L of [[[-112, -12], [106, -12]], [[-133, 16], [123, 16]], [[-112, -13], [-134, 17]], [[106, -13], [124, 17]]]) cizgi(z, "#8a2a34", 3, ...L); }); seated(ctx, x, y, h, { ...ADAM[i], t: t + i, dir: i ? -1 : 1, pose: "talk", oturus: "bagdas", el: "diz", seed: 3 + i * 5, cushion: false }); } }
  ipler(ctx, kay, kar); if (o.hedef) o.hedef(ctx);
}, 0.25);
