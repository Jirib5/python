// sehzadeoda.js (2.71): şehzadenin odası (oda) ve aynı odanın geceki yakın hâli (yatak), 1200 × 800.
// oda: göz 2.87 m yüksekte, ufuk UF = 240; arka duvar 8 m ötede (bir metre 112.5 birim). Pencerenin üç gözü duran resimde boştur; ardında gök, dağ ve Kütahya (kutahya.js) canlı durur.
// yatak: göz yere yakın, ufuk 372; arka duvarda bir metre 205 birim. Yatağın yeri uyuyan.js ile hareket.js'teki uyku anına göredir.
import { addFlat, KEMER, SEAS, H as F, sky, flatHorse } from "./flat.js";
import { camOrt } from "./zengin.js";
import { kutahya, mevsimAdi } from "./kutahya.js";
import * as M from "./mimari.js";
import { UF, mev } from "./icmekan.js";
import { _t } from "./i18n.js";
import { sira } from "./yersoz.js";
import { birds } from "./life.js";
import { uyuyan } from "./uyuyan.js";
import { SEN } from "./sehzadeler.js";
import { S, hooks } from "./state.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik, kat, rs } = M, TAU = Math.PI * 2, W = 1200, H = 800;
const golge = (c, x, y, a, b = a * 0.16, k = 0.34) => oval(c, `rgba(18,7,4,${k})`, x, y, a, b);
// [x0, x1, tepe, kemer başı, alt]: pencerenin üç gözü; geceCani (flat.js) yanan pencereleri bütün açıklığa göre kırpar
export const GOZLER = { oda: [[414, 528, 138, 176, 452], [540, 660, 104, 154, 452], [672, 786, 138, 176, 452]], yatak: [[300, 480, 64, 130, 442], [500, 700, 14, 96, 442], [720, 900, 64, 130, 442]] };
export const PENCERE = { oda: [414, 786, 60, 160, 452], yatak: [300, 900, -60, 90, 442] };
KEMER.oda = c => gozYol(c, GOZLER.oda); KEMER.yatak = c => gozYol(c, GOZLER.yatak);
export const gozYol = (c, L) => { c.beginPath(); for (const [a, b, t, u, y] of L) M.kemerYol(c, a, b, t, u, y, 1); };
// kılıç ve harita: dokunma yerleri (yerdokun.js) buradan okur
export const ODA = { kilic: 0 };   // kılıçların açısına eklenen: dokununca (yerdokun.js) ayrılıp kavuşur
export const KILIC = [272, 214], HARITA = { x: 822, y: 96, w: 216, h: 250 };

// ---------- pencerenin dışı: gök, şehir, saray bahçesinin ağaç tepeleri, duman, kuşlar
function disari(c, id, kus) {
  const { ctx, m, t } = c, L = GOZLER[id], P = PENCERE[id], Y = id === "yatak"; ctx.save(); gozYol(ctx, L); ctx.clip();
  sky(ctx, m, Y ? 100 : 180, Y ? -60 : 0, Y ? 900 : 640, Y ? 640 : 540, t);
  if (c.day > 0.3) { birds(ctx, 380 + ((t * 16) % 520), Y ? 120 : 176, 5, Y ? 7 : 5, t); birds(ctx, 860 - ((t * 11 + 200) % 560), Y ? 170 : 206, 3, Y ? 6 : 4, t + 2, -1); }
  kutahya(ctx, Y ? { x0: 290, x1: 910, y: 446, tepe: 196, ev: 74, sira: 4, cami: 760, isik: c.day < 0.4, toh: 5 } : { x0: 404, x1: 796, y: 442, tepe: 190, ev: 45, sira: 5, cami: 690, isik: c.day < 0.4, toh: 5 });
  if (c.awake) for (const [x, y, s] of Y ? [[350, 330, 16], [560, 352, 18], [660, 318, 14]] : [[446, 372, 10], [566, 384, 12], [612, 356, 9]]) M.buhar(ctx, x, y, s * 3, t + x, "ak", 0.42, 5);
  const mv = mevsimAdi(), k = `odabahce|${id}|${mv}`; M.sabit(ctx, k, W, H, g => bahceUcu(g, id, mv === "kis" ? "kis" : mv === "guz" ? "guz" : ""));
  { const [k, X, Y] = BAHCE[id]; for (const [x, w, h] of [[434, 18, 170], [470, 13, 122], [772, 62, 100], [590, 8, 70]]) camOrt(ctx, X(x) - w * k, Y - h * k, w * k * 2, h * k); camOrt(ctx, X(404), Y - 32 * k, X(796) - X(404), 40 * k); }   // ağacın ve duvarın ardındaki pencere parlamaz
  if (kus && c.day > 0.2) suru(ctx, t); ctx.fillStyle = `rgba(255,246,222,${0.1 * c.day})`; ctx.fillRect(P[0], P[2], P[1] - P[0], P[4] - P[2]); ctx.restore();   // dışarıdaki gün ışığının pusu
}
const BAHCE = { yatak: [1.5, x => 600 + (x - 600) * 1.62, 448], oda: [1, x => x, 458] };   // büyüklük, x, y
function bahceUcu(c, id, mv) {   // pencerenin dibinde görünen saray bahçesi: çınar tepesi, selviler, duvarın kiremidi
  const [k, X, Y] = BAHCE[id], kar = mv === "kis";
  M.tasDuvar(c, X(404), Y - 26 * k, X(796) - X(404), 34 * k, "#cbb994", 8 * k, 4, { derz: 0.22 }); for (let x = X(402); x < X(798); x += 13 * k) { oval(c, x % 3 > 1.4 ? "#a85238" : "#b8624a", x, Y - 27 * k, 7 * k, 5 * k); if (kar) oval(c, "#f4f7fa", x, Y - 30 * k, 8 * k, 4 * k); }
  M.selvi(c, X(434), Y + 6, 176 * k, mv, 3); M.selvi(c, X(470), Y + 8, 128 * k, mv, 6); M.agac(c, X(772), Y + 66 * k, 172 * k, mv, 4); M.selvi(c, X(590), Y + 10, 74 * k, mv, 9);
}

// ---------- oymalı ceviz pencere: üç göz, ince direkler, kemer köşeliklerinde yaldızlı rumiler, mermer denizlik
function pencereCerceve(c, id) {
  const L = GOZLER[id], [X0, X1] = PENCERE[id], y1 = L[0][4], k = (X1 - X0) / 372, ust = L[1][2] - 26 * k, a = X0 - 20 * k, b = X1 + 20 * k, r = "#6b3f22";
  kut(c, "rgba(24,10,4,.3)", a + 6 * k, ust + 8 * k, b - a, y1 - ust + 10 * k);
  M.tahta(c, a, ust, b - a, y1 - ust, r, 26 * k, { dik: 1, uzun: 1, toh: 5 }); kut(c, yatay(c, a, b, "rgba(255,226,170,.16)", [0.5, "rgba(255,226,170,.04)"], [1, "rgba(20,8,4,.3)"]), a, ust, b - a, y1 - ust);
  c.strokeStyle = "#caa04c"; c.lineWidth = 2.2 * k; c.strokeRect(a + 6 * k, ust + 6 * k, b - a - 12 * k, y1 - ust - 6 * k); kut(c, "rgba(255,232,190,.4)", a, ust, b - a, 1.6 * k);
  // köşelikler: kıvrım dal ve gül
  for (const [x0, x1, t] of L) for (const d of [-1, 1]) { const X = d < 0 ? x0 + 13 * k : x1 - 13 * k, Y = Math.max(t - 2 * k, ust + 24 * k); c.strokeStyle = "rgba(226,188,104,.9)"; c.lineWidth = 1.7 * k; c.beginPath(); c.arc(X, Y, 7 * k, 0.4, 5.4); c.stroke(); c.beginPath(); c.moveTo(X + d * -6 * k, Y + 8 * k); c.quadraticCurveTo(X + d * 4 * k, Y + 18 * k, X + d * 9 * k, Y + 27 * k); c.stroke(); oval(c, "#a8323c", X, Y, 3.2 * k); oval(c, "#f0d38a", X, Y, 1.3 * k); }
  for (const [x0, x1, t, u] of L) { c.strokeStyle = "#e2bc68"; c.lineWidth = 3 * k; M.kemerYol(c, x0 - 3 * k, x1 + 3 * k, t - 4 * k, u, y1 + 20); c.stroke(); c.strokeStyle = koyu(r, 0.5); c.lineWidth = 5 * k; M.kemerYol(c, x0, x1, t, u, y1 + 20); c.stroke(); }
  // direkler ve denizlik
  for (const i of [0, 1]) { const x = (L[i][1] + L[i + 1][0]) / 2, w = 7 * k; kut(c, yatay(c, x - w, x + w, koyu(r, 0.2), [0.36, acik(r, 0.32)], [1, koyu(r, 0.5)]), x - w, L[0][3] - 4 * k, w * 2, y1 - L[0][3] + 4 * k); for (const y of [L[0][3] - 2 * k, y1 - 16 * k]) { kut(c, "#caa04c", x - w * 1.5, y, w * 3, 5 * k); kut(c, koyu(r, 0.2), x - w * 1.3, y + 5 * k, w * 2.6, 7 * k); } }
  M.mermer(c, a - 8 * k, y1, b - a + 16 * k, 15 * k, "#e6dcc8", 2.4, 3); kut(c, "rgba(255,255,255,.55)", a - 8 * k, y1, b - a + 16 * k, 2 * k); kut(c, "rgba(40,20,10,.36)", a - 8 * k, y1 + 15 * k, b - a + 16 * k, 6 * k);
}
// ---------- sırça duvar eteği: Kütahya işi lale ve karanfilli çini, üstünde lacivert bordür
export function cinilik(c, x, w, y0, y1, s) { M.cini(c, x, y0, w, y1 - y0, s, 1, 3); kut(c, dusey(c, y0, y1, "rgba(60,30,16,.02)", "rgba(40,18,10,.3)"), x, y0, w, y1 - y0); M.ciniBordur(c, x, y0 - s * 0.42, w, s * 0.42); kut(c, "#d9b25a", x, y0 - s * 0.47, w, s * 0.05); }

// ---------- duvardakiler
function kilic(c, L, kin) {   // hafif eğri kılıç: uç yukarıda, kabza altta; kin: kılıfı içinde
  const g = c.createLinearGradient(-L * 0.05, 0, L * 0.05, 0); if (kin) { g.addColorStop(0, "#5a1420"); g.addColorStop(0.4, "#a83442"); g.addColorStop(1, "#4a0f18"); } else { g.addColorStop(0, "#8d97a2"); g.addColorStop(0.45, "#f4f8fb"); g.addColorStop(0.6, "#c2cbd4"); g.addColorStop(1, "#7c8792"); }
  // orta çizgi: aşağıda düz, uca doğru kıvrık; son üçte birde yelman genişler, uç sivri biter
  const w = kin ? 0.031 : 0.02, X = u => 0.17 * Math.pow(u, 2.3), G = u => w * (1 - 0.22 * Math.min(1, u / 0.62)) + (u > 0.62 && !kin ? 0.0085 * Math.min(1, (u - 0.62) / 0.05) : 0), U = u => kin ? Math.min(1, Math.sqrt(Math.max(0, 1 - u) / 0.05)) : Math.min(1, Math.pow(Math.max(0, 1 - u) / 0.2, 0.8)); c.fillStyle = g; c.beginPath();
  for (let i = 0; i <= 28; i++) { const u = i / 28; c[i ? "lineTo" : "moveTo"](L * (X(u) - G(u) * (kin ? U(u) : 1) + (kin ? 0 : (1 - U(u)) * G(u) * 0.8)), -L * 0.93 * u); } for (let i = 28; i >= 0; i--) { const u = i / 28; c.lineTo(L * (X(u) + G(u) * U(u) + (kin ? 0 : (1 - U(u)) * G(u) * 0.8)), -L * 0.93 * u + L * 0.004); } c.closePath(); c.fill(); if (!kin) { c.strokeStyle = "rgba(60,70,84,.5)"; c.lineWidth = L * 0.006; c.stroke(); }
  if (kin) { for (const v of [0.1, 0.42, 0.74]) { c.save(); c.translate(L * 0.13 * v * v, -L * v); c.rotate(0.12 + v * 0.2); kut(c, "#e0b85c", -L * 0.044, -L * 0.03, L * 0.09, L * 0.05); kut(c, "#fff0c0", -L * 0.044, -L * 0.03, L * 0.09, L * 0.012); c.restore(); } } else { c.strokeStyle = "rgba(70,82,96,.55)"; c.lineWidth = L * 0.006; c.beginPath(); for (let i = 1; i <= 17; i++) { const u = i / 25; c[i > 1 ? "lineTo" : "moveTo"](L * (X(u) - 0.004), -L * 0.93 * u); } c.stroke(); }
  // balçak ve kabza
  c.fillStyle = yatay(c, -L * 0.1, L * 0.1, "#8a6222", "#ffe49a", "#9a6e28"); c.beginPath(); c.moveTo(-L * 0.105, -L * 0.004); c.quadraticCurveTo(0, -L * 0.03, L * 0.105, -L * 0.004); c.lineTo(L * 0.1, L * 0.022); c.quadraticCurveTo(0, L * 0.03, -L * 0.1, L * 0.022); c.closePath(); c.fill(); for (const d of [-1, 1]) oval(c, "#e6c06a", d * L * 0.106, L * 0.008, L * 0.017);
  c.strokeStyle = "#2a1a12"; c.lineWidth = L * 0.046; c.lineCap = "round"; c.beginPath(); c.moveTo(0, L * 0.03); c.quadraticCurveTo(-L * 0.004, L * 0.11, -L * 0.036, L * 0.165); c.stroke(); c.strokeStyle = "rgba(255,226,180,.3)"; c.lineWidth = L * 0.01; c.beginPath(); c.moveTo(-L * 0.01, L * 0.04); c.quadraticCurveTo(-L * 0.014, L * 0.1, -L * 0.04, L * 0.15); c.stroke(); oval(c, "#d9b25a", -L * 0.04, L * 0.17, L * 0.028, L * 0.024);
}
export function kilicCifti(c, a = 0.62, parlak) {   // duvardaki çapraz kılıçlar; a: açı. Dokununca (yerdokun.js) aynı çizimle ayrılıp kavuşur
  for (const d of [-1, 1]) { c.save(); c.translate(KILIC[0], KILIC[1] + 40); c.scale(d, 1); c.rotate(a); c.translate(0, 26); if (!parlak) { c.save(); c.translate(5, 6); c.globalAlpha *= 0.28; c.fillStyle = "#1a0a04"; c.beginPath(); c.moveTo(-2, 0); c.quadraticCurveTo(2, -70, 20, -112); c.quadraticCurveTo(12, -64, 4, 0); c.fill(); c.restore(); } kilic(c, 122, false); c.restore(); }
}
function kalkan(c, x, y, r) {   // ipek sarılı kamış kalkan: halka halka desen, ortada çelik göbek
  oval(c, "rgba(20,8,4,.34)", x + r * 0.1, y + r * 0.16, r * 1.02); oval(c, "#5a1a20", x, y, r); const L = [["#8f2a34", 0.96], ["#d9b25a", 0.86], ["#1f4a6a", 0.82], ["#c8a04a", 0.62], ["#a8323c", 0.58], ["#d9b25a", 0.42], ["#7c1f2a", 0.39]]; for (const [f, k] of L) oval(c, f, x, y, r * k);
  c.lineWidth = r * 0.018; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; cizgi(c, i % 2 ? "rgba(255,240,200,.24)" : "rgba(20,6,4,.26)", r * 0.022, [x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4], [x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95]); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, X = x + Math.cos(a) * r * 0.72, Y = y + Math.sin(a) * r * 0.72; oval(c, "#f0e4c4", X, Y, r * 0.075); oval(c, "#a8323c", X, Y, r * 0.036); }
  const g = c.createRadialGradient(x - r * 0.1, y - r * 0.12, r * 0.02, x, y, r * 0.34); g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, "#c9d0d6"); g.addColorStop(1, "#5a646e"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 0.32, 0, TAU); c.fill(); oval(c, "#d9b25a", x, y, r * 0.08); oval(c, "rgba(255,255,255,.18)", x - r * 0.34, y - r * 0.42, r * 0.4, r * 0.2, -0.7);
}
function yay(c, x, y, s) {   // gerili Türk yayı, yatay asılı: kolları öne kıvrık, uçları sırça
  c.save(); c.translate(x, y); const yol = () => { c.beginPath(); c.moveTo(-s * 0.5, s * 0.03); c.quadraticCurveTo(-s * 0.44, -s * 0.07, -s * 0.33, -s * 0.1); c.bezierCurveTo(-s * 0.2, -s * 0.13, -s * 0.12, -s * 0.02, 0, -s * 0.03); c.bezierCurveTo(s * 0.12, -s * 0.02, s * 0.2, -s * 0.13, s * 0.33, -s * 0.1); c.quadraticCurveTo(s * 0.44, -s * 0.07, s * 0.5, s * 0.03); };
  c.lineCap = "round"; c.save(); c.translate(3, 6); c.strokeStyle = "rgba(20,8,4,.3)"; c.lineWidth = s * 0.05; yol(); c.stroke(); c.restore(); cizgi(c, "#efe6cf", s * 0.008, [-s * 0.49, s * 0.02], [s * 0.49, s * 0.02]);
  c.strokeStyle = "#3a1a10"; c.lineWidth = s * 0.05; yol(); c.stroke(); c.strokeStyle = "#a8452f"; c.lineWidth = s * 0.034; yol(); c.stroke(); c.strokeStyle = "rgba(255,220,160,.6)"; c.lineWidth = s * 0.008; yol(); c.stroke(); kut(c, "#d9b25a", -s * 0.045, -s * 0.054, s * 0.09, s * 0.05); for (const d of [-1, 1]) { oval(c, "#f4ecd8", d * s * 0.5, s * 0.03, s * 0.016); kut(c, "#d9b25a", d * s * 0.33 - s * 0.012, -s * 0.126, s * 0.024, s * 0.052); } c.restore();
}

// ---------- duvar haritası: parşömen üstünde Akdeniz ve Karadeniz; kıyılar gerçek enlem ve boylamdan
const Bx = l => 8 + (l - 14.6) * 7.62, By = f => 8 + (50 - f) * 10.1;   // harita birimi: 216 × 250
const KARADENIZ = [[29.1, 41.25], [28.1, 41.6], [27.6, 42.5], [27.95, 43.2], [28.6, 43.5], [28.7, 44.2], [29.7, 45.2], [30.75, 46.5], [31.7, 46.6], [32, 46.1], [33.5, 46], [32.5, 45.35], [33.4, 44.6], [34.2, 44.4], [35.4, 45], [36.5, 45.1], [35.4, 45.4], [35, 46.2], [37.4, 47.1], [39.2, 47.2], [38, 46], [36.9, 45.4], [37.3, 44.9], [38, 44.5], [39.7, 43.5], [41, 43], [41.7, 41.7], [39.7, 41], [38.4, 40.95], [36.4, 41.3], [35.1, 42.05], [33.8, 41.98], [32.4, 41.75], [31.4, 41.3]];
const MARMARA = [[29, 41], [28, 41], [27.3, 40.75], [26.6, 40.3], [27.3, 40.35], [28.2, 40.4], [29, 40.4], [29.6, 40.72]];
const AKDENIZ = [[14, 44.4], [15.2, 44.1], [16.4, 43.5], [18.1, 42.6], [19, 42.1], [19.5, 41.3], [19.4, 40.4], [20, 39.7], [20.7, 38.9], [21.4, 38.2], [21.6, 36.9], [22.5, 36.4], [23.2, 36.5], [22.9, 37.4], [23.4, 37.9], [24, 37.7], [24, 38.3], [23.1, 39.2], [22.7, 40], [22.9, 40.6], [23.8, 40.1], [24.4, 40.8], [26, 40.8], [26.1, 40.2], [26.1, 39.5], [26.8, 39.3], [26.9, 38.5], [26.4, 38.2], [27.3, 37.4], [27.4, 36.9], [28.4, 36.7], [29.2, 36.4], [30.3, 36.3], [30.7, 36.9], [32, 36.5], [32.8, 36], [34, 36.3], [34.8, 36.8], [36, 36.8], [35.8, 35.6], [35.8, 34.4], [35.2, 33.2], [34.6, 31.8], [33.8, 31.1], [32.3, 31.2], [31.6, 31.6], [30, 31.2], [28.6, 30.9], [27.2, 31.3], [25.2, 31.6], [24, 32], [22.6, 32.8], [20.6, 32.6], [20, 31.2], [19.2, 30.3], [17.4, 30.9], [15.6, 31.7], [14, 32.7], [14, 36.8], [15.2, 36.7], [15.5, 38.2], [16, 38], [17.1, 39], [16.6, 40], [17.3, 40.4], [18.4, 39.9], [18.4, 40.3], [17, 41.1], [16, 41.6], [16, 41.95], [14, 42.4]];
const KIZILDENIZ = [[32.5, 29.9], [33.1, 28.6], [34.2, 26.4], [34, 25.6], [37.2, 25.6], [35.2, 28], [34.9, 29.4], [34.3, 27.9], [33.2, 29]];
const ADA = [[24.9, 35.25, 1.45, 0.2], [33.2, 35.1, 0.95, 0.34, -0.25], [28, 36.2, 0.32, 0.3], [26.3, 39.2, 0.34, 0.2], [26.05, 38.45, 0.16, 0.24], [26.8, 37.75, 0.24, 0.13], [25.5, 37.05, 0.2, 0.17], [24.5, 38.6, 0.8, 0.14, 0.8], [25.4, 36.45, 0.12, 0.1], [20.7, 38.2, 0.2, 0.24]];
const TUNA = [[14.6, 48.4], [16.4, 48.2], [18.8, 47.8], [19, 46.4], [18.9, 45.6], [20.5, 44.8], [22.4, 44.5], [23, 43.9], [25.4, 43.7], [27.3, 44.1], [28, 45.3], [29.6, 45.2]], NIL = [[30.6, 31.4], [31.2, 30.1], [30.9, 28.4], [32.2, 26.4], [32.7, 25.3]];
const YOLU = [[29.98, 39.42], [29.6, 40.3], [28.98, 41.02]], SEFER = [[28.98, 41.02], [26.55, 41.67], [24.75, 42.15], [23.3, 42.7], [21.9, 43.4], [20.5, 44.8], [18.7, 45.6], [17.8, 46.05]];
const nk = ([l, f]) => [Bx(l), By(f)];
export const HNOKTA = L => L.map(p => { const [x, y] = nk(p); return [HARITA.x + x, HARITA.y + y]; }), HYOL = HNOKTA(YOLU);
function haritaDur(c) {
  const { x, y, w, h } = HARITA; c.save(); c.translate(x, y); kut(c, "rgba(24,10,4,.34)", 7, 9, w, h); const zem = "#e8d5a6";
  kut(c, dusey(c, 0, h, "#f0e0b6", zem, "#dcc48e"), 0, 0, w, h); for (let i = 0; i < 60; i++) oval(c, i % 2 ? "rgba(255,250,226,.16)" : "rgba(140,92,40,.08)", rs(i * 3) * w, rs(i * 7) * h, 6 + rs(i) * 22, 4 + rs(i + 5) * 12, rs(i) * 3);
  kirp(c, () => { c.beginPath(); c.rect(7, 7, w - 14, h - 14); }, () => {
    const yol = L => { const P = L.map(nk), n = P.length; c.beginPath(); c.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); };
    for (const L of [KARADENIZ, MARMARA, AKDENIZ, KIZILDENIZ]) { yol(L); c.strokeStyle = "rgba(70,120,130,.28)"; c.lineWidth = 6; c.stroke(); c.fillStyle = dusey(c, 0, h, "#8fbac0", "#79a9b4"); c.fill(); c.strokeStyle = "#2f5f6c"; c.lineWidth = 1.3; c.stroke(); }
    c.save(); c.beginPath(); for (const L of [KARADENIZ, AKDENIZ]) L.forEach((p, i) => { const [X, Y] = nk(p); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.clip(); for (let i = 0; i < 46; i++) { const X = rs(i * 3 + 1) * w, Y = rs(i * 7 + 2) * h; c.strokeStyle = "rgba(255,255,255,.34)"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + 3, Y - 2.4, X + 6, Y); c.quadraticCurveTo(X + 9, Y - 2.4, X + 12, Y); c.stroke(); } c.restore();
    // rüzgâr gülünün ışınları: denizci haritalarındaki ağ
    for (const [gx, gy] of [[Bx(18.4), By(34.4)], [Bx(35.2), By(43.4)]]) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; cizgi(c, i % 2 ? "rgba(150,60,40,.17)" : "rgba(60,70,60,.2)", 0.6, [gx, gy], [gx + Math.cos(a) * 320, gy + Math.sin(a) * 320]); }
    for (const [L, e] of [[TUNA, 1.7], [NIL, 1.9]]) { c.strokeStyle = "#5d97a4"; c.lineWidth = e; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => { const [X, Y] = nk(p); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); }
    for (const [l, f, a, b, q] of ADA) { oval(c, "#d8bd7e", Bx(l), By(f), a * 7.62, b * 10.1, q || 0); c.strokeStyle = "#7a5a2c"; c.lineWidth = 0.8; c.stroke(); }
    // dağlar: Toroslar, Balkanlar, Karpatlar, Kafkas
    for (const [l, f] of [[31.4, 37.3], [32.6, 37], [34.2, 37.4], [35.6, 37.35], [38, 38.2], [22.7, 41.9], [24, 41.75], [24, 45.6], [25.4, 45.6], [25.2, 47], [23.8, 48.2], [40.6, 43.4], [36.6, 40.2], [39, 39.2], [20.6, 42.6], [21.4, 40.6], [18.4, 43.8]]) { const X = Bx(l), Y = By(f); cokgen(c, "#a08a58", [[X - 5, Y + 3], [X, Y - 5], [X + 5, Y + 3]]); cokgen(c, "#7a663c", [[X, Y - 5], [X + 5, Y + 3], [X + 0.6, Y + 3]]); }
    // şehirler: küçük kubbeli evcikler; sefer yolu kesik çizgi
    c.setLineDash([3.4, 3]); c.strokeStyle = "rgba(140,32,36,.75)"; c.lineWidth = 1.5; c.beginPath(); SEFER.forEach((p, i) => { const [X, Y] = nk(p); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); c.setLineDash([]);
    for (const [l, f, k] of [[28.98, 41.02, 1.5], [17.8, 46.05, 1.1], [31.25, 30.05, 1.1], [37.15, 36.2, 0.9], [26.55, 41.67, 0.9], [20.5, 44.8, 0.9], [19, 47.5, 0.9], [36.3, 33.5, 0.9]]) { const X = Bx(l), Y = By(f); kut(c, "#a8323c", X - 3.4 * k, Y - 2.6 * k, 6.8 * k, 3.6 * k); c.fillStyle = "#d9b25a"; c.beginPath(); c.arc(X, Y - 2.6 * k, 2.6 * k, Math.PI, 0); c.fill(); cizgi(c, "#5a2414", 0.8, [X + 3.2 * k, Y - 1], [X + 3.2 * k, Y - 7 * k]); }
    c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; const yaz = (s, l, f, px, r, it, dx = 0, dy = 0) => { c.font = `${it ? "italic " : ""}700 ${px}px 'Cormorant Garamond', Georgia, serif`; c.strokeStyle = it ? "rgba(170,205,206,.8)" : "rgba(240,224,182,.92)"; c.lineWidth = 2.6; c.strokeText(s, Bx(l) + dx, By(f) + dy); c.fillStyle = r; c.fillText(s, Bx(l) + dx, By(f) + dy); };
    yaz(_t("Karadeniz"), 34.4, 42.9, 13.5, "#1f4a58", 1); yaz(_t("Akdeniz"), 20.4, 33.9, 14.5, "#1f4a58", 1); yaz(_t("İstanbul"), 28.98, 41.02, 12, "#4a1c14", 0, 33, 7); yaz(_t("Kütahya"), 29.98, 39.42, 13, "#8c1c22", 0, 24, 13); yaz(_t("Zigetvar"), 17.8, 46.05, 12.5, "#4a1c14", 0, 7, -10);
    // rüzgâr gülü
    const gx = Bx(38.2), gy = By(28.8); oval(c, "rgba(240,224,182,.85)", gx, gy, 17); c.strokeStyle = "#8a6428"; c.lineWidth = 1.1; for (const r of [16.6, 12]) { c.beginPath(); c.arc(gx, gy, r, 0, TAU); c.stroke(); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 8 : 15; cokgen(c, i % 2 ? "#2f6a72" : "#a8323c", [[gx + Math.cos(a) * r, gy + Math.sin(a) * r], [gx + Math.cos(a + 0.5) * 4, gy + Math.sin(a + 0.5) * 4], [gx, gy]]); cokgen(c, i % 2 ? "#1f4a52" : "#6c1a22", [[gx + Math.cos(a) * r, gy + Math.sin(a) * r], [gx + Math.cos(a - 0.5) * 4, gy + Math.sin(a - 0.5) * 4], [gx, gy]]); }
  });
  c.strokeStyle = "#a5522c"; c.lineWidth = 1.6; c.strokeRect(5, 5, w - 10, h - 10); c.strokeStyle = "#c99a3e"; c.lineWidth = 2.6; c.strokeRect(2, 2, w - 4, h - 4);
  kut(c, dusey(c, 0, h, "rgba(255,244,214,.12)", "rgba(60,26,10,.16)"), 0, 0, w, h);
  cizgi(c, "#6a4a24", 2, [14, -5], [w / 2, -26], [w - 14, -5]); oval(c, "#caa04c", w / 2, -27, 4); for (const Y of [-6, h - 3]) { kut(c, dusey(c, Y, Y + 10, "#8a5a30", "#c08a50", "#4a2a14"), -9, Y, w + 18, 10); for (const X of [-11, w + 11]) { oval(c, "#8a6222", X, Y + 5, 5.6, 7); oval(c, "#ffe49a", X - 1.4, Y + 3, 2, 2.6); } } c.restore();
}
// dokununca açılan büyüteç: Kütahya'dan payitahta giden yol, üstünde bir atlı (u: dokunuştan beri saniye)
export const MERCEK = [944, 204];
export function haritaMercek(c, u, son = 2.4) {
  const a = Math.min(1, u * 5) * Math.min(1, Math.max(0, son - u) * 4), R = 78 * (0.7 + 0.3 * a), [X, Y] = MERCEK, Z = 4.4, [ox, oy] = nk([30.35, 40.2]), T = ([l, f]) => { const [x, y] = nk([l, f]); return [X + (x - ox) * Z, Y + (y - oy) * Z]; }; if (a <= 0) return;
  c.save(); c.globalAlpha *= a; oval(c, "rgba(20,8,4,.4)", X + 5, Y + 8, R + 7); c.save(); c.beginPath(); c.arc(X, Y, R, 0, TAU); c.clip(); c.fillStyle = "#f2e3b8"; c.fillRect(X - R, Y - R, R * 2, R * 2);
  const yol = L => { const P = L.map(T), n = P.length; c.beginPath(); c.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } c.closePath(); };
  for (const L of [KARADENIZ, MARMARA, AKDENIZ]) { yol(L); c.strokeStyle = "rgba(70,120,130,.3)"; c.lineWidth = 9; c.stroke(); c.fillStyle = "#84b2ba"; c.fill(); c.strokeStyle = "#2f5f6c"; c.lineWidth = 1.6; c.stroke(); } for (const [l, f] of [[29.1, 40.0], [28.7, 39.55], [30.7, 40.6], [30.6, 39.8]]) { const [x, y] = T([l, f]); cokgen(c, "#a08a58", [[x - 9, y + 5], [x, y - 9], [x + 9, y + 5]]); cokgen(c, "#7a663c", [[x, y - 9], [x + 9, y + 5], [x + 1, y + 5]]); }
  const P = YOLU.map(T), v = Math.min(1, Math.max(0, (u - 0.25) / 1.7)), n = P.length - 1, L = []; for (let i = 0; i <= 24; i++) { const z = i / 24 * n, j = Math.min(n - 1, Math.floor(z)), q = z - j, S = Math.sin(i / 24 * Math.PI) * 5; L.push([P[j][0] + (P[j + 1][0] - P[j][0]) * q + S, P[j][1] + (P[j + 1][1] - P[j][1]) * q]); }
  c.setLineDash([7, 6]); c.strokeStyle = "rgba(140,32,36,.55)"; c.lineWidth = 2.4; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.setLineDash([]); const m = v * 24, e = Math.floor(m), [ax, ay] = e >= 24 ? L[24] : [L[e][0] + (L[e + 1][0] - L[e][0]) * (m - e), L[e][1] + (L[e + 1][1] - L[e][1]) * (m - e)];
  c.strokeStyle = "#c0241c"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i <= e; i++) c.lineTo(...L[i]); c.lineTo(ax, ay); c.stroke();
  const [kx, ky] = P[0], [ix, iy] = P[n]; oval(c, "#b81c28", kx, ky, 7); oval(c, "#ffe9ae", kx, ky, 3); kut(c, "#a8323c", ix - 11, iy - 8, 22, 11); c.fillStyle = "#d9b25a"; c.beginPath(); c.arc(ix, iy - 8, 8, Math.PI, 0); c.fill(); for (const q of [-14, 14]) cizgi(c, "#5a2414", 2, [ix + q, iy + 3], [ix + q, iy - 22]);
  c.textAlign = "center"; c.lineJoin = "round"; for (const [s, x, y] of [[_t("Kütahya"), kx + 42, ky + 6], [_t("İstanbul"), ix + 52, iy - 4]]) { c.font = "700 17px 'Cormorant Garamond', Georgia, serif"; c.strokeStyle = "rgba(242,227,184,.95)"; c.lineWidth = 4; c.strokeText(s, x, y); c.fillStyle = "#6a1a18"; c.fillText(s, x, y); }
  const at = Math.abs(Math.sin(u * 11)) * (v < 1 ? 3 : 0); c.save(); c.translate(ax, ay - at - 2); c.scale(0.8, 0.8); flatHorse(c, 0, 0, 34, u * 1.6, { walk: v < 1 ? 1 : 0, dir: -1, tack: true, coat: "#7a4a28", mane: "#2a1810", rider: { robe: "#2f6b55", hat: "sarik" } }); c.restore(); c.restore();
  const g = c.createRadialGradient(X - R * 0.34, Y - R * 0.4, 4, X, Y, R); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(40,20,8,.26)"); c.fillStyle = g; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill(); for (const [r, w] of [["#6a4a18", 11], ["#e0b85c", 7], ["#fff0c0", 1.6]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.arc(X, Y, R + 3, 0, TAU); c.stroke(); } c.restore();
}
function haritaCanli(c, t) {   // sefer yolunda akan ışık, Kütahya'nın atan işareti, Akdeniz'de kadırga
  const P = HNOKTA([...YOLU, ...SEFER.slice(1)]); c.setLineDash([5, 9]); c.lineDashOffset = -t * 9; c.strokeStyle = "rgba(196,34,38,.9)"; c.lineWidth = 2; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.setLineDash([]);
  const [kx, ky] = P[0], u = (Math.sin(t * 3) + 1) / 2; c.strokeStyle = `rgba(186,28,36,${0.85 - u * 0.6})`; c.lineWidth = 1.8; c.beginPath(); c.arc(kx, ky, 5 + u * 7, 0, TAU); c.stroke(); oval(c, "#b81c28", kx, ky, 4.2); oval(c, "#ffe9ae", kx, ky, 1.7);
  const q = (t * 0.016) % 1, [ax, ay] = HNOKTA([[25.6 + q * 7.6, 34.2 - Math.sin(q * 3.1) * 1.1]])[0], y = ay + Math.sin(t * 2) * 0.8, a = Math.min(1, Math.sin(q * Math.PI) * 5); c.save(); c.globalAlpha *= a; cokgen(c, "#5a3018", [[ax - 9, y], [ax + 10, y - 1], [ax + 6, y + 3.6], [ax - 7, y + 3.6]]); cizgi(c, "#3a1e10", 1, [ax, y], [ax, y - 13]); cokgen(c, "#f6ecd4", [[ax - 5, y - 3], [ax + 8, y - 12], [ax + 6, y - 2]]); for (let i = -3; i < 3; i++) cizgi(c, "#6a4224", 0.7, [ax + i * 2.6, y + 2], [ax + i * 2.6 - 2 + Math.sin(t * 3) * 1.4, y + 6]); c.restore();
}

// ---------- yan duvarlar (santimetre; x = 0 arka köşe): solda ceviz yüklük ve kavukluk, sağda oymalı kapı ve çiçeklik
export function nis(g, x, y, w, h, r = "#5c3218") { g.fillStyle = koyu(r, 0.1); M.kemerYol(g, x - 5, x + w + 5, y - 8, y + w * 0.42, y + h + 4); g.fill(); g.strokeStyle = "#caa04c"; g.lineWidth = 1.6; g.stroke(); g.fillStyle = dusey(g, y, y + h, "#241009", "#4e2c18"); M.kemerYol(g, x, x + w, y, y + w * 0.44, y + h); g.fill(); kut(g, acik(r, 0.2), x - 6, y + h, w + 12, 5); kut(g, "rgba(12,4,2,.4)", x - 5, y + h + 5, w + 10, 4); }
export function kundekari(g, x, y, w, h, r = "#6b3a1e") {   // geçme tabla: göbekte yıldız, sedef ve yaldız çıtalar
  M.tahta(g, x, y, w, h, r, w / 3.2, { dik: 1, uzun: 1, toh: x }); g.strokeStyle = koyu(r, 0.5); g.lineWidth = 2; g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.strokeStyle = "#caa04c"; g.lineWidth = 1; g.strokeRect(x + 5, y + 5, w - 10, h - 10); const X = x + w / 2, Y = y + h / 2, q = Math.min(w, h) * 0.3; for (const [k, f] of [[1, "#caa04c"], [0.9, koyu(r, 0.2)], [0.62, "#e8dcc0"], [0.54, koyu(r, 0.35)], [0.3, "#caa04c"]]) { g.fillStyle = f; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, z = q * k * (i % 2 ? 0.72 : 1); g[i ? "lineTo" : "moveTo"](X + Math.cos(a) * z, Y + Math.sin(a) * z); } g.closePath(); g.fill(); } if (h > w * 1.3) for (const d of [-1, 1]) { cokgen(g, "#e8dcc0", [[X, Y + d * h * 0.34 - 5], [X + 6, Y + d * h * 0.34], [X, Y + d * h * 0.34 + 5], [X - 6, Y + d * h * 0.34]]); }
}
function yanSol(g, e, b, acik1) {
  M.siva(g, 0, 0, e, b, "#d8c497", 1.1, 3); kalem(g, 0, e, 0, 26); M.cini(g, 0, b - 188, 84, 188, 22, 1, 3); M.ciniBordur(g, 0, b - 200, 84, 12);
  nis(g, 20, b - 232, 44, 96); { const x = 42, y = b - 139; oval(g, "#6a4a18", x, y, 11, 3); kut(g, yatay(g, x - 2, x + 2, "#8a6222", "#ffe49a", "#8a6222"), x - 2, y - 24, 4, 24); g.fillStyle = yatay(g, x - 14, x + 16, "#8a6222", [0.4, "#ffe49a"], [1, "#7a5420"]); g.beginPath(); g.moveTo(x - 13, y - 31); g.quadraticCurveTo(x - 8, y - 21, x + 2, y - 22); g.quadraticCurveTo(x + 12, y - 23, x + 19, y - 33); g.lineTo(x + 6, y - 32); g.closePath(); g.fill(); }   // pirinç kandil
  // yüklük: tavana yakın taçlı, iki kat kapaklı
  const y0 = b - 276; M.tahta(g, 86, y0, e - 84, 276, "#5f341a", 24, { dik: 1, uzun: 1, toh: 7 }); kut(g, "#caa04c", 86, y0 + 4, e, 3); for (let x = 92; x < e; x += 13) cokgen(g, x % 2 ? "#8a5a30" : "#a87a44", [[x, y0], [x + 6.5, y0 - 13], [x + 13, y0]], "#caa04c", 0.8);
  for (const x of [92, 150]) { kundekari(g, x, y0 + 16, 54, 92); kundekari(g, x, y0 + 116, 54, 146); for (const y of [y0 + 66, y0 + 186]) { g.strokeStyle = "#e0b85c"; g.lineWidth = 1.8; g.beginPath(); g.arc(x < 100 ? x + 46 : x + 8, y, 4, 0, TAU); g.stroke(); } } kut(g, "rgba(12,4,2,.5)", 86, y0 + 108, e, 4);
  if (acik1) yuklukAcik(g, 92, y0 + 116, 112, 146);
  kut(g, yatay(g, 80, 92, "rgba(16,6,2,.4)", "rgba(16,6,2,0)"), 78, y0, 14, 276);
}
function yuklukAcik(g, x, y, w, h) {   // kapağı açık yüklük: sabah toplanan döşek, üstünde yorgan ve yastıklar
  kut(g, dusey(g, y, y + h, "#160905", "#3a1e10"), x, y, w, h); let Y = y + h - 4; for (const [k, r, d] of [[25, "#e9dfc8", 0], [22, "#c9b48a", 1], [21, "#8a2436", 2], [19, "#2c5a78", 3], [17, "#f3ecdc", 4]]) { Y -= k; g.fillStyle = dusey(g, Y, Y + k, acik(r, 0.24), [0.4, r], [1, koyu(r, 0.4)]); g.beginPath(); g.roundRect(x + 5 + d, Y, w - 10 - d * 2, k - 1.4, 8); g.fill(); g.strokeStyle = koyu(r, 0.45); g.lineWidth = 0.9; g.stroke(); if (d === 2 || d === 3) for (let i = 0; i < 6; i++) { const X = x + 18 + i * 15; cokgen(g, "#e2bc68", [[X, Y + k * 0.24], [X + 4.6, Y + k * 0.48], [X, Y + k * 0.72], [X - 4.6, Y + k * 0.48]]); } else for (let i = 0; i < 9; i++) cizgi(g, "rgba(90,60,30,.2)", 0.9, [x + 14 + i * 10.6, Y + 3], [x + 14 + i * 10.6, Y + k - 4]); }
  for (const d of [0, 1]) M.yastik(g, x + 14 + d * 44, Y - 21, 40, 22, d ? "#b4852c" : "#2f6a4c", d); kut(g, dusey(g, y, y + 30, "rgba(8,3,1,.75)", "rgba(8,3,1,0)"), x, y, w, 30);
  for (const X of [x - 3, x + w - 3]) { M.tahta(g, X, y - 3, 7, h + 6, "#7a4828", 20, { dik: 1, uzun: 1, toh: X }); kut(g, "#caa04c", X + 3, y - 3, 1, h + 6); }   // iki yana açılmış kanatların kenarı
}
function yanSag(g, e, b) {
  M.siva(g, 0, 0, e, b, "#d2bd90", 1.1, 8); kalem(g, 0, e, 0, 26); M.cini(g, 0, b - 188, e, 188, 22, 1, 3); M.ciniBordur(g, 0, b - 200, e, 12);
  nis(g, 20, b - 232, 44, 96); kavuk(g, 42, b - 142, 34);   // kavukluk
  // oda kapısı: mermer söve, kündekâri çift kanat
  M.mermer(g, 88, b - 234, 112, 234, "#c9bda2", 1.2, 5); g.strokeStyle = "rgba(90,70,44,.5)"; g.lineWidth = 1.6; g.strokeRect(91, b - 231, 106, 240); g.fillStyle = "#3a1e10"; M.kemerYol(g, 98, 190, b - 222, b - 180, b); g.fill(); kirp(g, () => M.kemerYol(g, 98, 190, b - 222, b - 180, b), () => { for (const x of [98, 144]) { kundekari(g, x, b - 214, 46, 86); kundekari(g, x, b - 124, 46, 118); } kut(g, "rgba(10,4,2,.6)", 143, b - 222, 2, 222); for (const x of [137, 151]) { g.strokeStyle = "#e0b85c"; g.lineWidth = 2; g.beginPath(); g.arc(x, b - 116, 4.6, 0, TAU); g.stroke(); } });
}
export function kalem(c, x0, x1, y, h) {   // tavan dibinde kalem işi: koyu yeşil zeminde palmet ve kırmızı lale sırası
  kut(c, "#1f4a44", x0, y, x1 - x0, h); kut(c, "#d9b25a", x0, y + h * 0.92, x1 - x0, h * 0.08); kut(c, "#d9b25a", x0, y, x1 - x0, h * 0.06); const n = Math.max(2, Math.round((x1 - x0) / (h * 1.1))), a = (x1 - x0) / n; for (let i = 0; i < n; i++) { const X = x0 + (i + 0.5) * a, Y = y + h * 0.5; if (i % 2) { oval(c, "#d9b25a", X, Y, h * 0.24, h * 0.34); oval(c, "#a8323c", X, Y, h * 0.17, h * 0.26); oval(c, "#f0e4c4", X, Y, h * 0.06, h * 0.1); } else { c.strokeStyle = "#d9b25a"; c.lineWidth = h * 0.06; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(X, Y + h * 0.3); c.quadraticCurveTo(X + d * h * 0.36, Y + h * 0.1, X + d * h * 0.2, Y - h * 0.24); c.stroke(); } oval(c, "#5fa49a", X, Y - h * 0.12, h * 0.1, h * 0.2); } }
}
export function kavuk(g, x, y, s) {   // kavukluktaki sarık: ahşap ayak, beyaz tülbent, kırmızı takke
  kut(g, "#8a5a30", x - s * 0.08, y - s * 0.4, s * 0.16, s * 0.4); oval(g, "#6a4020", x, y, s * 0.26, s * 0.07); oval(g, "#a8242e", x, y - s * 0.98, s * 0.22, s * 0.28); oval(g, "#c9bfa6", x, y - s * 0.62, s * 0.5, s * 0.34); oval(g, "#f6f0e0", x - s * 0.03, y - s * 0.65, s * 0.47, s * 0.31); g.strokeStyle = "rgba(150,130,96,.6)"; g.lineWidth = s * 0.025; for (const d of [-0.5, -0.2, 0.12, 0.42]) { g.beginPath(); g.moveTo(x - s * 0.44, y - s * (0.62 + d * 0.3)); g.quadraticCurveTo(x, y - s * (0.86 + d * 0.5), x + s * 0.42, y - s * (0.6 + d * 0.2)); g.stroke(); }
}
export function lalelik(g, x, y, s, bos) { g.fillStyle = yatay(g, x - s * 0.2, x + s * 0.2, "#dfe6ea", "#ffffff", "#aab8c4"); g.beginPath(); g.moveTo(x - s * 0.07, y - s * 0.62); g.quadraticCurveTo(x - s * 0.05, y - s * 0.42, x - s * 0.24, y - s * 0.2); g.quadraticCurveTo(x - s * 0.26, y, x, y); g.quadraticCurveTo(x + s * 0.26, y, x + s * 0.24, y - s * 0.2); g.quadraticCurveTo(x + s * 0.05, y - s * 0.42, x + s * 0.07, y - s * 0.62); g.closePath(); g.fill(); for (const d of [-0.12, 0, 0.12]) { oval(g, "#1c4f96", x + d * s, y - s * 0.16, s * 0.045, s * 0.09); } if (!bos) for (const [d, h, r] of [[-0.24, 1.2, "#c8242c"], [0, 1.45, "#e0a52e"], [0.24, 1.16, "#c8242c"]]) { g.strokeStyle = "#3f6a3a"; g.lineWidth = s * 0.03; g.beginPath(); g.moveTo(x, y - s * 0.6); g.quadraticCurveTo(x + d * s * 0.3, y - s * 0.9, x + d * s, y - s * h); g.stroke(); oval(g, r, x + d * s, y - s * (h + 0.1), s * 0.075, s * 0.14); } }

// sedef kakmalı sekiz köşe sehpa: üstünde çini sürahi, bakır tabakta meyve; (x, y) taban
export function sehpa(c, X0, Y0, k = 1) {
  c.save(); c.translate(X0, Y0); c.scale(k, k); const x = 0, y = 0; golge(c, x, y, 70, 11, 0.36); for (const [a, q, k] of [[-58, -26, 0.36], [-26, 26, 0], [26, 58, 0.42]]) { const r = "#5a3018"; kut(c, koyu(r, k), x + a, y - 62, q - a, 62); c.fillStyle = "#1e0e08"; M.kemerYol(c, x + a + (q - a) * 0.2, x + q - (q - a) * 0.2, y - 44, y - 28, y); c.fill(); for (let i = 0; i < 4; i++) { const X = x + a + (q - a) * (0.14 + i * 0.24); cokgen(c, k ? "#cbbfa4" : "#f2ead6", [[X, y - 58], [X + 3.4, y - 54], [X, y - 50], [X - 3.4, y - 54]]); } } cokgen(c, "#4a2612", [[x - 66, y - 66], [x - 30, y - 80], [x + 30, y - 80], [x + 66, y - 66], [x + 34, y - 56], [x - 34, y - 56]]); cokgen(c, "#7a4a28", [[x - 66, y - 69], [x - 30, y - 83], [x + 30, y - 83], [x + 66, y - 69], [x + 34, y - 59], [x - 34, y - 59]], "#e8dcc0", 1.6);
      // çini sürahi, bakır tabakta meyve
      c.fillStyle = yatay(c, x - 40, x - 12, "#cfdbe2", "#ffffff", "#93a8ba"); c.beginPath(); c.moveTo(x - 31, y - 118); c.lineTo(x - 21, y - 118); c.lineTo(x - 21, y - 104); c.bezierCurveTo(x - 6, y - 96, x - 8, y - 74, x - 18, y - 70); c.lineTo(x - 34, y - 70); c.bezierCurveTo(x - 44, y - 74, x - 46, y - 96, x - 31, y - 104); c.closePath(); c.fill(); for (const [a, q] of [[-33, -88], [-26, -80], [-18, -89]]) { oval(c, "#1c4f96", x + a, y + q, 3.4, 5); oval(c, "#c0392b", x + a, y + q, 1.3, 2); } kut(c, "#1c4f96", x - 32, y - 112, 12, 2.4); oval(c, "#8a4a24", x + 26, y - 70, 27, 7); oval(c, "#dcae84", x + 26, y - 72, 24, 5.4); for (const [a, q, r] of [[10, -78, "#c8322a"], [24, -80, "#d8862e"], [39, -78, "#8a9a3a"], [17, -88, "#d8a040"], [32, -88, "#b83a4a"]]) { oval(c, koyu(r, 0.25), x + a, y + q + 1, 8, 7.4); oval(c, r, x + a - 0.6, y + q, 7.2, 6.8); oval(c, "rgba(255,246,220,.5)", x + a - 2.4, y + q - 2.6, 2, 1.6); }
  c.restore();
}
export function ibrik(c, X0, Y0, k = 1) {   // bakır leğen ve ibrik
  c.save(); c.translate(X0, Y0); c.scale(k, k); const x = 0, y = 0; golge(c, x, y, 50, 9); oval(c, "#7c4326", x, y - 10, 46, 13); oval(c, "#d08a58", x, y - 14, 44, 11); oval(c, "#6a3a20", x, y - 14, 34, 7.4); c.fillStyle = yatay(c, x - 22, x + 22, "#7c4326", "#f0b482", "#8a4c2a"); c.beginPath(); c.moveTo(x - 6, y - 84); c.lineTo(x + 6, y - 84); c.quadraticCurveTo(x + 5, y - 64, x + 20, y - 46); c.quadraticCurveTo(x + 26, y - 22, x + 10, y - 14); c.lineTo(x - 10, y - 14); c.quadraticCurveTo(x - 26, y - 22, x - 20, y - 46); c.quadraticCurveTo(x - 5, y - 64, x - 6, y - 84); c.fill(); c.strokeStyle = "#a8623a"; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 19, y - 34); c.quadraticCurveTo(x - 38, y - 44, x - 36, y - 76); c.stroke(); c.lineWidth = 3.6; c.beginPath(); c.moveTo(x + 6, y - 78); c.quadraticCurveTo(x + 32, y - 72, x + 21, y - 42); c.stroke(); oval(c, "#e6a878", x, y - 86, 7.4, 5); oval(c, "#caa04c", x, y - 92, 2.6); c.restore();
}

// ---------- odanın duran resmi
function odaDur(c, mv, gun, g) {
  const b = 460;
  M.odaIci(c, W, H, { x0: 150, x1: 1050, y0: 45, y1: 563, uf: UF, en: 200, boy: b, yan: (q, e, h) => yanSol(q, e, h, g === 1), yan2: yanSag, yen: 800, yboy: 340,
    yer: (g, e, q) => { M.tahta(g, 0, 0, e, q, "#8a5c36", 22, { dik: 1, toh: 4 }); kut(g, "rgba(40,18,8,.12)", 0, 0, e, q); },
    tavan: (g, e, q) => { M.tahta(g, 0, 0, e, q, "#6a3c20", 4, { dik: 1, uzun: 1 }); for (let i = 0; i < 20; i++) for (let j = 0; j < 5; j++) { const X = (i + 0.5) * e / 20, Y = (j + 0.5) * q / 5; cokgen(g, (i + j) % 2 ? "#1f5a54" : "#8a2a30", [[X, Y - 3.4], [X + 3.4, Y], [X, Y + 3.4], [X - 3.4, Y]], "#d9b25a", 0.5); oval(g, "#e6c67a", X, Y, 0.9); } kut(g, dusey(g, 0, q, "rgba(16,6,2,.5)", "rgba(16,6,2,.1)"), 0, 0, e, q); },
    arka: () => {
      M.siva(c, 150, 45, 900, 518, "#e2cfa2", 2.8, 5); kalem(c, 150, 1050, 45, 30); cinilik(c, 150, 900, 356, 563, 25);
      kut(c, dusey(c, 75, 120, "rgba(40,18,8,.24)", "rgba(40,18,8,0)"), 150, 75, 900, 45);
    } });
  yay(c, KILIC[0], 122, 132); kalkan(c, KILIC[0], KILIC[1] + 56, 36); haritaDur(c); if (g === 2) parmakIzi(c); pencereCerceve(c, "oda");
  // sedir: duvardan duvara; arkada çatma yastıklar
  const L = ["#1f5068", "#8f3040", "#2f6a4c", "#b4852c", "#5a3a70"]; for (let i = 0; i < 11; i++) g === 3 ? M.yastik(c, 151 + i * 81.6, 460 + (i % 2), 81, 58, ["#c08a34", "#3a6f86", "#a83a46"][i % 3], i + 2) : M.yastik(c, 152 + i * 81.6, 468 + (i % 2) * 2, 79, 50, L[(i * 2) % 5], i);
  c.save(); c.beginPath(); c.moveTo(150, 514); c.lineTo(1050, 514); c.lineTo(1104, 546); c.lineTo(1104, 604); c.lineTo(96, 604); c.lineTo(96, 546); c.closePath(); c.clip(); M.sedir(c, 90, 1110, 546, { d: 32, h: 54, yh: 0 }); for (let i = 0; i < 24; i++) oval(c, "rgba(226,186,104,.4)", 170 + i * 37, 531 + (i % 2) * 6, 5, 2.4); c.restore();
  kut(c, dusey(c, 600, 622, "rgba(14,4,2,.5)", "rgba(14,4,2,0)"), 84, 600, 1032, 22);
  M.yerHali(c, 250, 950, 622, 830, "#8a2430", UF, 520, 250, { vx: 600, kenar: 0.13 });
  // kitaplar, sandık, ibrik ve leğen
  golge(c, 372, 712, 56, 9); for (const [i, r] of ["#7a1f2b", "#2f5a4a", "#24406e", "#8a6a3a"].entries()) { const X = 334 + (i % 2) * 5, Y = 698 - i * 12; kut(c, dusey(c, Y, Y + 12, acik(r, 0.16), koyu(r, 0.2)), X, Y, 74, 12); kut(c, "#f0e4c8", X + 70, Y + 2.4, 4, 7.4); kut(c, "#d9b25a", X + 8, Y, 2.4, 12); kut(c, "#d9b25a", X + 58, Y, 2.4, 12); }
  M.sandikTahta(c, 128, 734, 150, 84, { renk: "#6a3a1e" });
  sehpa(c, 902, 742); ibrik(c, 1090, 690); if (g === 1) { oval(c, "#5f9aa8", 1090, 676, 34, 7.4); oval(c, "#cfe9ec", 1080, 674, 13, 2); oval(c, "#cfe9ec", 1105, 678, 7, 1.2); kitapYuzustu(c, 612, 540); } if (g === 4) lavantaSepeti(c, 742, 542);
  if (gun) for (const k of [0, 12, 24]) M.huzme(c, [430 + k, 770 - k, 452], [470 + k * 2, 1010 - k * 2, 800], 0.045); M.kenarGolge(c, W, H, 0.42);
  c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000"; gozYol(c, GOZLER.oda); c.fill(); c.globalCompositeOperation = "source-over"; g === 4 ? lavantalik(c, 510, 455, 44) : lalelik(c, 510, 455, 44);
}
// ---------- o günün sözü (yersoz.js): 1 toplanmış döşek, dolu ibrik, yüzüstü kitap · 2 haritada parlayan yol · 3 çevrilmiş minderler, küllenen mangal · 4 lavanta ve güvercinler
function kitapYuzustu(c, x, y) {   // açık bırakılıp yüzüstü kapanmış kitap: sırtı yukarıda, yapraklar altta
  golge(c, x + 2, y + 1, 44, 6, 0.4); for (const d of [-1, 1]) { cokgen(c, "#f3e9cc", [[x, y - 17], [x + d * 35, y - 4], [x + d * 34, y], [x, y - 7]]); for (let i = 1; i < 4; i++) cizgi(c, "rgba(120,86,46,.5)", 0.8, [x, y - 17 + i * 2.6], [x + d * 34.6, y - 4 + i]); cokgen(c, dusey(c, y - 22, y - 2, "#a83440", "#6a1420"), [[x, y - 22], [x + d * 6, y - 21], [x + d * 40, y - 5], [x + d * 39, y - 1.6], [x, y - 17]], "#3a0a10", 0.9); cizgi(c, "#e2bc68", 1.2, [x + d * 8, y - 18.6], [x + d * 36, y - 5]); oval(c, "#e2bc68", x + d * 21, y - 11, 5, 2.4, d * 0.42); }
  kut(c, yatay(c, x - 6, x + 6, "#6a1420", "#c4505a", "#6a1420"), x - 6, y - 23, 12, 4); cizgi(c, "#e8d08a", 1.6, [x + 5, y - 18], [x + 12, y + 3], [x + 10, y + 9]); }
const LAV = ["#7a5ab0", "#8f6cc4", "#6a4a9c", "#a486d2"];
function lavanta(c, x, y, h, a, i) {   // bir dal: ince yeşil sap, tepede kat kat mor başak
  c.save(); c.translate(x, y); c.rotate(a); cizgi(c, "#6f8a5a", h * 0.035, [0, 0], [0, -h * 0.64]); for (let j = 0; j < 7; j++) { const Y = -h * (0.6 + j * 0.056), e = h * 0.052 * (1 - Math.abs(j - 2.4) * 0.11); for (const d of [-1, 1]) oval(c, LAV[(i + j) % 4], d * e * 0.62, Y, e * 0.74, h * 0.036, d * 0.5); } oval(c, LAV[3], 0, -h, h * 0.02, h * 0.03); c.restore(); }
function lavantalik(c, x, y, s) { lalelik(c, x, y, s, 1); for (let i = 0; i < 11; i++) lavanta(c, x + (i - 5) * s * 0.012, y - s * 0.6, s * (0.92 + rs(i * 5) * 0.24), (i - 5) * 0.115, i); }
function lavantaSepeti(c, x, y) {   // sedire bırakılmış sepet: bağ bağ lavanta
  golge(c, x, y + 1, 50, 7, 0.4); for (let i = 0; i < 22; i++) lavanta(c, x - 26 + (i % 11) * 5.2, y - 14, 38 + rs(i * 3) * 12, (i % 11 - 5) * 0.13 + (rs(i) - 0.5) * 0.1, i); c.fillStyle = dusey(c, y - 24, y, "#c99a58", "#7a5226"); c.beginPath(); c.moveTo(x - 38, y - 24); c.lineTo(x + 38, y - 24); c.quadraticCurveTo(x + 36, y - 4, x + 28, y); c.lineTo(x - 28, y); c.quadraticCurveTo(x - 36, y - 4, x - 38, y - 24); c.fill(); for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) oval(c, (i + j) % 2 ? "rgba(255,226,160,.45)" : "rgba(70,38,12,.4)", x - 33 + i * 6 + (j % 2) * 2, y - 20 + j * 5.4, 2.9, 1.9); kut(c, "#a87838", x - 40, y - 26, 80, 4); }
function parmakIzi(c) {   // sefer yolu parmak gezdirile gezdirile parlamış
  const P = HNOKTA(SEFER); c.save(); c.lineCap = c.lineJoin = "round"; for (const [w, r] of [[17, "rgba(255,250,228,.2)"], [10, "rgba(255,252,236,.34)"], [4.4, "rgba(255,255,246,.6)"]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); } const [x, y] = P[P.length - 1]; for (const [a, b, q] of [[0, 0, 0.6], [15, 9, 0.4], [-9, 13, 0.34]]) for (const k of [7, 5, 3]) { c.strokeStyle = `rgba(120,78,40,${q * 0.5})`; c.lineWidth = 0.9; c.beginPath(); c.ellipse(x + a, y + b, k * 0.72, k, 0.4, 0, TAU); c.stroke(); } c.restore(); }
function gunCanli(c, g, on) {
  const { ctx, t } = c;
  if (g === 2) { const P = HNOKTA(SEFER), u = (t * 0.22) % 1.6; if (u < 1) { const k = u * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), q = k - i, x = P[i][0] + (P[i + 1][0] - P[i][0]) * q, y = P[i][1] + (P[i + 1][1] - P[i][1]) * q; isik(ctx, x, y, 16, "255,250,220", 0.75 * Math.sin(u * Math.PI)); } }
  if (g === 3 && on) for (let i = 0; i < 16; i++) { const q = (t * (0.1 + rs(i) * 0.05) + rs(i * 7)) % 1, x = MANGAL[0] + (rs(i * 3) - 0.5) * 74 + Math.sin(t * 0.9 + i * 2) * 14 * q, y = MANGAL[1] - 58 - q * 128; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i); ctx.fillStyle = `rgba(${i % 3 ? "232,226,218" : "150,142,136"},${0.85 * Math.sin(q * Math.PI)})`; ctx.fillRect(-2.6, -0.9, 5.2, 1.8); ctx.restore(); }   // külü savruluyor
}
function suru(ctx, t) {   // Ulu Cami'nin kubbesinden kalkan güvercinler: döne döne yükselir, yine kubbeye iner
  for (let i = 0; i < 22; i++) { const u = ((t + rs(i * 3) * 1.5) % 13) / 13, q = u < 0.86 ? Math.sin(u / 0.86 * Math.PI) : 0, a = u * 9 + rs(i) * 1.5, R = 12 + q * (52 + rs(i * 5) * 40), x = 690 + Math.cos(a) * R - q * 46, y = 338 - q * (74 + rs(i * 7) * 50) + Math.sin(a) * R * 0.26; if (q <= 0) { oval(ctx, i % 4 ? "#5e6874" : "#eef2f4", 668 + i * 2.1, 341 - Math.sin(i / 21 * Math.PI) * 12, 1.6, 1.2); continue; } const f = Math.sin(t * 15 + i * 2) * 3.4, s = 4.2 + rs(i * 9) * 1.6; ctx.strokeStyle = i % 4 ? "rgba(72,82,96,.95)" : "rgba(248,250,250,.98)"; ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(x - s, y - f); ctx.quadraticCurveTo(x - s * 0.4, y - 1, x, y + 1); ctx.quadraticCurveTo(x + s * 0.4, y - 1, x + s, y - f); ctx.stroke(); oval(ctx, i % 4 ? "#566270" : "#f4f6f6", x, y + 0.8, 2.1, 1.2); }
}
function kalemler(c) {   // rahlede çini kalemlik ile pirinç divit
  const x = 443, y = 680; for (const [d, h, r] of [[-3, 40, "#b98a4c"], [1, 46, "#8a5a2c"], [4, 38, "#d0a868"], [7, 43, "#6a3f20"]]) cizgi(c, r, 2.4, [x + d * 0.5, y - 14], [x + d * 1.9, y - h]); c.fillStyle = yatay(c, x - 9, x + 11, "#cfdbe2", "#ffffff", "#93a8ba"); c.beginPath(); c.moveTo(x - 8, y - 19); c.lineTo(x + 10, y - 19); c.lineTo(x + 8, y); c.lineTo(x - 6, y); c.closePath(); c.fill(); kut(c, "#1c4f96", x - 7.6, y - 16, 17, 2.4); oval(c, "#b83a30", x + 1, y - 7.6, 3, 2.6); oval(c, "#1c4f96", x + 1, y - 7.6, 1.2, 1.1);
  kut(c, dusey(c, 672, 680, "#f0cf80", "#8a6222"), 508, 672, 38, 7); oval(c, "#e2bc60", 508, 675.5, 2.6, 3.5); kut(c, dusey(c, 667, 681, "#e2bc60", "#8a6222"), 540, 667, 13, 14); oval(c, "#14100e", 546.5, 667, 5.6, 2); }
// bakır mangal: ayaklı leğen, külün üstünde kor; (x, y) taban
function mangal(c, x, y, t, dur) {
  if (dur) { golge(c, x, y, 64, 11, 0.4); for (const d of [-1, 1]) cokgen(c, yatay(c, x + d * 34 - 7, x + d * 34 + 7, "#a8703c", "#5a3216"), [[x + d * 28, y - 24], [x + d * 38, y - 24], [x + d * 46, y], [x + d * 38, y]]); c.fillStyle = yatay(c, x - 56, x + 56, "#7a4320", [0.3, "#eab27a"], [0.6, "#b87440"], [1, "#4e280e"]); c.beginPath(); c.moveTo(x - 58, y - 52); c.quadraticCurveTo(x - 46, y - 16, x - 20, y - 14); c.lineTo(x + 20, y - 14); c.quadraticCurveTo(x + 46, y - 16, x + 58, y - 52); c.closePath(); c.fill(); for (const d of [-1, 1]) { c.strokeStyle = "#8a5426"; c.lineWidth = 4; c.beginPath(); c.arc(x + d * 60, y - 42, 8, 0, TAU); c.stroke(); } oval(c, "#5a3014", x, y - 52, 62, 15); oval(c, "#e0a468", x, y - 54, 60, 14); oval(c, "#4a3a34", x, y - 53, 48, 10.4); oval(c, "#8a7c74", x - 4, y - 54, 40, 7.6); return; }
  for (let i = 0; i < 13; i++) { const a = rs(i * 3) * TAU, q = Math.sqrt(rs(i * 7)) * 0.9, p = 0.62 + 0.3 * Math.sin(t * (1.3 + rs(i)) + i * 2); oval(c, `rgba(${232 + (i % 3) * 10},${84 + (i % 4) * 26},30,${p})`, x + Math.cos(a) * 38 * q, y - 55 + Math.sin(a) * 7.4 * q, 6.4, 3.4); oval(c, `rgba(255,214,120,${p * 0.7})`, x + Math.cos(a) * 38 * q - 1, y - 56 + Math.sin(a) * 7.4 * q, 2.6, 1.4); }
  isik(c, x, y - 56, 120, "255,130,50", 0.2 + 0.03 * Math.sin(t * 5)); M.buhar(c, x, y - 66, 90, t, "ak", 0.22, 4);
}
export const MANGAL = [690, 720], LAMBA = { oda: [126, 366], mum: [935, 640] };
const mangalKat = (c, x, y) => M.sabit(c, `mangal|${x}`, W, H, g => mangal(g, x, y, 0, 1));
export function mangalKoy(c, x, y, t) { mangalKat(c, x, y); mangal(c, x, y, t); }
export function semadan(c, x, y, h) { golge(c, x, y, h * 0.2, h * 0.04); cokgen(c, yatay(c, x - h * 0.16, x + h * 0.16, "#8a6222", [0.35, "#ffe49a"], [1, "#6a4a18"]), [[x - h * 0.16, y], [x + h * 0.16, y], [x + h * 0.05, y - h * 0.16], [x + h * 0.035, y - h * 0.6], [x - h * 0.035, y - h * 0.6], [x - h * 0.05, y - h * 0.16]]); for (const v of [0.24, 0.42]) oval(c, "#e6c06a", x, y - h * v, h * 0.065, h * 0.03); oval(c, "#caa04c", x, y - h * 0.62, h * 0.12, h * 0.035); kut(c, yatay(c, x - h * 0.036, x + h * 0.036, "#fffaf0", "#d8ccb0"), x - h * 0.036, y - h, h * 0.072, h * 0.38); }

export function yerYatagi(c, x, y, L, t, o = {}) {   // yere serili döşekte uyuyan sen (uyuyan.js); o: uyuyan'ın seçenekleri
  golge(c, x + L * 0.5, y + L * 0.04, L * 0.56, L * 0.05, 0.24); c.beginPath(); c.roundRect(x, y - L * 0.08, L, L * 0.1, L * 0.03); c.fillStyle = dusey(c, y - L * 0.08, y + L * 0.02, "#f6efde", "#d3c5a4"); c.fill(); c.strokeStyle = "#b8a888"; c.lineWidth = 1.6; c.stroke();
  c.save(); c.translate(x + L * 0.01, y - L * 0.08); c.scale(L / 680, L / 680); c.translate(-240, -560); uyuyan(c, { L: S && S.w.taht && hooks.tahtLook ? hooks.tahtLook() : SEN, t, renk: "#2f4a6e", gomlek: "#f1e8d4", ...o }); c.restore();
}
addFlat("oda", c => {
  const { ctx, t } = c, o = c.o, asleep = o.asleep === undefined ? !c.awake : o.asleep;   // gece uyanıksan sedirde, uyuyorsan yatakta
  disari(c, "oda", !asleep && !o.empty && !o.film && sira(5) === 4); const mv = mev(), gun = c.day > 0.45 && SEAS.over < 0.5 ? 1 : 0, v = asleep || o.empty || o.film ? 0 : sira(5); M.sabit(ctx, `sehzodasi|${mv}|${gun}|${v}|${_t("Akdeniz")}`, W, H, g => odaDur(g, mv, gun, v));
  kilicCifti(ctx, 0.62 + ODA.kilic); ODA.kilic = 0; if (o.film) return o.film(c); haritaCanli(ctx, t);
  { const [x, y] = LAMBA.oda; oval(ctx, "#caa04c", x, y + 8, 8, 4); ctx.fillStyle = `rgba(255,214,130,${F.flicker(t)})`; ctx.beginPath(); ctx.ellipse(x + 3, y, 2.6, 6, 0, 0, TAU); ctx.fill(); c.lamps.push([x + 3, y, c.day < 0.5 ? 230 : 60]); }
  if (!asleep || o.empty) { mangalKat(ctx, ...MANGAL); mangal(ctx, ...MANGAL, t); if (c.day < 0.5) c.lamps.push([MANGAL[0], MANGAL[1] - 56, 120]); }   // yatarken mangal dışarı alınır
  if (!asleep && !o.empty) F.me(ctx, 300, 540, 186, t, { cushion: false });   // sedirde sen
  if (!asleep) { M.rahle(ctx, 486, 716, 96, { renk: "#7a4826", divit: false }); kalemler(ctx); if (v === 2) cizgi(ctx, "#8a5a2c", 2.4, [474, 681], [500, 671]); } gunCanli(c, v, !asleep || o.empty);
  if (c.day < 0.6) { const [x, y] = LAMBA.mum; semadan(ctx, x + 88, y + 44, 92); if (!asleep || o.empty) { M.mum(ctx, x + 88, y - 48, 10, t); c.lamps.push([x + 88, y - 54, 210]); } }
  if (asleep && !o.empty) yerYatagi(ctx, 440, 772, 400, t);
}, 0.55, true);

// ---------- yatak: aynı oda, geceleyin yakından. Gündüz yüklüğe kaldırılan döşek pencerenin önüne serilir
const YU = 372, YG = 0.724, yy = m => YU + YG * m;   // ufuk, gözün yerden yüksekliği (m); m: o uzaklıkta bir metre kaç birim
const mx = (x, m) => W / 2 + (x - W / 2) * m / 370;   // döşeğin ön kenarındaki (370 birim) x, başka uzaklıkta nereye düşer
export const KEREVET = 62;   // döşeğin altındaki alçak ceviz kerevetin boyu: altına çekmece sığar (geceart.js)
function kerevet(c) {
  golge(c, 561, 654, 392, 13, 0.5); kut(c, dusey(c, 590, 650, "#120805", "#2a150b"), 218, 588, 686, 58); kut(c, "rgba(122,31,43,.5)", 218, 641, 686, 6);
  M.tahta(c, 208, 578, 706, 18, "#6f3f20", 18, { uzun: 1, toh: 5 }); kut(c, "rgba(255,226,170,.3)", 208, 578, 706, 1.6); kut(c, "#caa04c", 208, 592.4, 706, 1.6); for (let i = 0; i < 27; i++) { const X = 224 + i * 26; cokgen(c, i % 2 ? "#efe6d0" : "#caa04c", [[X - 6, 586], [X, 582.4], [X + 6, 586], [X, 589.6]]); }
  for (let i = 0; i < 4; i++) { const a = 222 + i * 171.4, b = a + 163; c.fillStyle = dusey(c, 594, 616, "#5a3018", "#6f3f20"); c.beginPath(); c.moveTo(a, 594); c.lineTo(b, 594); c.lineTo(b, 618); for (const [u, v] of [[0.86, 602], [0.72, 607], [0.5, 598], [0.28, 607], [0.14, 602], [0, 618]]) c.quadraticCurveTo(a + (b - a) * (u + 0.07), v, a + (b - a) * u, v === 618 ? 618 : v + 1); c.closePath(); c.fill(); cizgi(c, "rgba(202,160,76,.55)", 1, [a, 596], [b, 596]); }
  for (let i = 0; i < 5; i++) { const x = 215 + i * 172.8; c.fillStyle = yatay(c, x - 9, x + 9, "#4a2612", [0.4, "#8a5530"], [1, "#3a1c0c"]); c.beginPath(); c.moveTo(x - 7, 594); c.lineTo(x + 7, 594); c.quadraticCurveTo(x + 4, 604, x + 8, 616); c.quadraticCurveTo(x + 10, 630, x + 4, 638); c.lineTo(x + 8, 648); c.lineTo(x - 8, 648); c.lineTo(x - 4, 638); c.quadraticCurveTo(x - 10, 630, x - 8, 616); c.quadraticCurveTo(x - 4, 604, x - 7, 594); c.closePath(); c.fill(); kut(c, "#caa04c", x - 5, 604, 10, 1.6); kut(c, "#caa04c", x - 5, 637, 10, 1.6); }
}
function yatakDur(c, mv) {
  const alt = 520; M.siva(c, 0, 0, W, alt, "#e2cfa2", 4, 5); cinilik(c, 0, W, 306, alt, 42);
  c.save(); c.translate(136, 120); c.scale(1.45, 1.45); c.translate(-KILIC[0], -KILIC[1] - 20); kalkan(c, KILIC[0], KILIC[1] + 56, 36); kilicCifti(c); c.restore();
  c.save(); c.translate(972, -62); c.scale(1.36, 1.36); c.translate(-HARITA.x, -HARITA.y); haritaDur(c); c.restore(); pencereCerceve(c, "yatak");
  // duvar boyu sedir: yastıklar pencerenin iki yanında
  const L = ["#1f5068", "#8f3040", "#2f6a4c", "#b4852c"]; for (const [i, x] of [-6, 122, 952, 1080].entries()) M.yastik(c, x, 350 + (i % 2) * 3, 126, 88, L[i], i);
  M.sedir(c, -10, 1210, 454, { d: 17, h: 98, yh: 0 }); kut(c, dusey(c, 550, 576, "rgba(14,4,2,.55)", "rgba(14,4,2,0)"), 0, 550, W, 26);
  const [m0, m1] = [[552], [800]].map(([y]) => (y - YU) / YG); M.yerYuz(c, [552, W / 2 - 4.4 * m0, W / 2 + 4.4 * m0], [800, W / 2 - 4.4 * m1, W / 2 + 4.4 * m1], 880, 210, (g, e, q) => { M.tahta(g, 0, 0, e, q, "#8a5c36", 22, { dik: 1, toh: 4 }); });
  kut(c, dusey(c, 550, 580, "rgba(14,4,2,.5)", "rgba(14,4,2,0)"), 0, 550, W, 30); M.yerHali(c, 20, 1180, 568, 830, "#8a2430", YU, 520, 250, { vx: 600, kenar: 0.12 });
  // kilim, iki kat döşek, işlemeli çarşaf
  const k = 439; golge(c, 560, 690, 440, 14, 0.4); cokgen(c, "#6a1a24", [[181, 640], [941, 640], [mx(941, k), 690], [mx(181, k), 690]], "#3a0a10", 1.4); cokgen(c, "#e0c27a", [[186, 645], [936, 645], [mx(932, k), 684], [mx(190, k), 684]]); cokgen(c, "#7a1f2b", [[190, 648], [932, 648], [mx(927, k), 680], [mx(195, k), 680]]);
  for (let i = 0; i < 17; i++) { const u = (i + 0.5) / 17, X = 116 + u * 876, Y = 665; cokgen(c, i % 2 ? "#2f4a6e" : "#2f6a52", [[X, Y - 14], [X + 21, Y], [X, Y + 14], [X - 21, Y]], "#e0c27a", 1.6); cokgen(c, "#e0c27a", [[X, Y - 5], [X + 8, Y], [X, Y + 5], [X - 8, Y]]); } for (let i = 0; i < 88; i++) { const X = 100 + i * 10.3; cizgi(c, "#e8dcc0", 1.5, [X, 690], [X - 1.4 + (i % 3), 699]); }
  kerevet(c); c.save(); c.translate(0, -KEREVET);
  const dosek = (y, h, r, cz, L) => { c.fillStyle = dusey(c, y, y + h, acik(r, 0.3), [0.25, r], [1, koyu(r, 0.32)]); c.beginPath(); c.roundRect ? c.roundRect(236, y, 650, h, 15) : c.rect(236, y, 650, h); c.fill(); c.strokeStyle = koyu(r, 0.4); c.lineWidth = 1.6; c.stroke(); for (let i = 0; i < 25; i++) { const X = 252 + i * 25.8; c.strokeStyle = "rgba(90,60,30,.16)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, y + 5); c.quadraticCurveTo(X + (i % 2 ? 4 : -4), y + h * 0.5, X, y + h - 4); c.stroke(); } if (cz) for (let X = 252; X < 876; X += 26) { oval(c, "#b8323a", X, y + h * 0.72, 3.6, 3.6); oval(c, "#f0d38a", X, y + h * 0.72, 1.3, 1.3); cizgi(c, "#4a7a4a", 1.6, [X + 6, y + h * 0.72], [X + 20, y + h * 0.72]); } };
  cokgen(c, dusey(c, 512, 562, "#d9ccb0", "#f6f0e2"), [[mx(246, 300), 514], [mx(876, 300), 514], [884, 566], [238, 566]]); dosek(600, 42, "#cbb78e", 0); dosek(558, 44, "#efe7d4", 1);
  // baş ucunda çatma yastık, üstünde yatılan beyaz yastık
  M.yastik(c, 236, 476, 68, 98, "#8a2a3a", 1); c.fillStyle = dusey(c, 526, 574, "#ffffff", [0.5, "#f4ecda"], [1, "#cfc0a0"]); c.beginPath(); c.moveTo(270, 552); c.quadraticCurveTo(262, 528, 292, 528); c.quadraticCurveTo(330, 520, 370, 529); c.quadraticCurveTo(400, 530, 392, 552); c.quadraticCurveTo(398, 574, 368, 572); c.quadraticCurveTo(330, 579, 292, 572); c.quadraticCurveTo(262, 574, 270, 552); c.fill(); c.strokeStyle = "#bfae8a"; c.lineWidth = 1.6; c.stroke(); c.strokeStyle = "#7fa6c0"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(286, 541); c.quadraticCurveTo(330, 533, 376, 541); c.moveTo(286, 562); c.quadraticCurveTo(330, 569, 376, 562); c.stroke(); c.restore();
  // terlikler, sağda sehpa ve ibrik, solda şamdan (mumunu uyku anı söndürür)
  for (const [x, y] of [[548, 742], [660, 748]]) { golge(c, x, y + 8, 60, 7); c.fillStyle = dusey(c, y - 22, y + 8, "#c23c44", "#6a141e"); c.beginPath(); c.moveTo(x - 58, y - 3); c.quadraticCurveTo(x - 62, y - 17, x - 40, y - 22); c.quadraticCurveTo(x - 14, y - 26, x + 2, y - 9); c.quadraticCurveTo(x + 32, y - 6, x + 52, y - 10); c.quadraticCurveTo(x + 62, y - 4, x + 54, y + 7); c.lineTo(x - 52, y + 8); c.quadraticCurveTo(x - 60, y + 5, x - 58, y - 3); c.fill(); oval(c, "#3a0c12", x + 24, y - 5, 27, 4.6); cizgi(c, "#e6c06a", 2.2, [x - 54, y + 5], [x + 54, y + 5]); oval(c, "#e6c06a", x - 30, y - 14, 6, 4); }
  sehpa(c, 1062, 676, 1.18); semadan(c, 100, 704, 142);
  M.kenarGolge(c, W, H, 0.4); c.globalCompositeOperation = "destination-out"; c.fillStyle = "#000"; gozYol(c, GOZLER.yatak); c.fill(); c.globalCompositeOperation = "source-over";
}
addFlat("yatak", c => { disari(c, "yatak"); const mv = mev(); M.sabit(c.ctx, `yatakodasi|${mv}|${_t("Akdeniz")}`, W, H, g => yatakDur(g, mv)); if (c.o.film) c.o.film(c); }, 0.9, true);
