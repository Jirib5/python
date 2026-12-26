// Sarayın anları (2.14.0): şehzadenin mekânlarında kendiliğinden olan küçük olaylar. Ekranı kesmez; görürsen dokunursun.
//  Her mekânda günde bir kez, girişten birkaç saniye sonra. Görülenler S.w.anlar'da birikir. Koordinat: 1200×800 (flat.js SON.M).
import { _t } from "./i18n.js";
import { S, dayIndex, mod } from "./state.js";
import { SON } from "./flat.js";
import { growTrait } from "./sim.js";
import { azHareket, k01, cik, yumusak, has as rnd } from "./canli.js";
import { oval, cizgi, yol, sacil, isik, duman } from "./dokun.js";
import { DOKU, OLAY } from "./doku.js";
import { cal } from "./seslendir.js";
import { sound, sfx } from "./audio.js";
import { callout } from "./callout.js";

const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * yumusak(k), P = {};
const D = { yer: null, gir: 0, M: null, bak: 0 };
const simdi = () => performance.now() / 1000;
const gece = m => m >= 1110 || m < 330, gunduz = m => m >= 390 && m < 1110;
const yer = (c, x, y, k, a, f) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(k, Math.abs(k)); f(c); c.restore(); };
const parla = (c, x, y, t, r = 60) => { const g = c.createRadialGradient(x, y, 2, x, y, r), a = 0.36 + 0.18 * Math.sin(t * 3.2); g.addColorStop(0, `rgba(255,232,160,${a})`); g.addColorStop(1, "rgba(255,232,160,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const golge = (c, w) => oval(c, "rgba(0,0,0,.24)", 0, 1, w, w * 0.16);
// ---------- hayvanlar ve eşya; ayak noktası (0,0), sağa bakar
function baykus(c, t, u) {
  const kap = Math.sin(t * 1.7) > 0.94; oval(c, "#6a4a30", 0, -34, 24, 34); oval(c, "#c8a878", 0, -26, 15, 23); for (let i = 0; i < 9; i++) oval(c, "#8a6844", -9 + (i % 3) * 9, -38 + (i / 3 | 0) * 11, 2.6, 3.6);
  if (u > 0) for (const d of [-1, 1]) yol(c, "#54381f", [[d * 14, -50], [d * (60 + 14 * Math.sin(u * 15)), -58 - 34 * Math.sin(u * 15)], [d * 44, -30], [d * 16, -22]]); else for (const d of [-1, 1]) oval(c, "#54381f", d * 20, -32, 8, 25, d * 0.16);
  c.save(); c.translate(0, -66); c.rotate(u > 0 ? 0 : Math.sin(t * 0.9) * 0.32); oval(c, "#6a4a30", 0, 0, 25, 21); for (const d of [-1, 1]) { yol(c, "#54381f", [[d * 9, -15], [d * 21, -31], [d * 22, -9]]); oval(c, "#e0c898", d * 9, 0, 11.5, 11.5); oval(c, "#ffc832", d * 9, 0, 8, kap ? 1 : 8); if (!kap) { oval(c, "#120a06", d * 9, 0, 4.4, 5); oval(c, "#fff", d * 9 + 2, -2.4, 1.5, 1.5); } } yol(c, "#e0a040", [[-4, 5], [4, 5], [0, 14]]); c.restore();
  if (u <= 0) for (const d of [-8, 8]) cizgi(c, "#e0a040", 3, [[d, -2], [d - 3, 3]]);
}
function tavuk(c, t, kos) {
  golge(c, 26); const a = Math.sin(t * 17) * (kos ? 11 : 0); cizgi(c, "#e09a30", 3.4, [[-3, -17], [-3 + a, 0]]); cizgi(c, "#c88424", 3.4, [[5, -17], [5 - a, 0]]);
  yol(c, "#8a3a1e", [[-20, -36], [-43, -62], [-34, -34], [-46, -44], [-20, -22]]); oval(c, "#c8622c", 0, -31, 28, 19, -0.12); const k = kos ? Math.sin(t * 22) * 9 : 0; yol(c, "#a04a20", [[-14, -39], [12, -39], [-20, -22 - k]]);
  oval(c, "#d87434", 24, -51, 11, 15, 0.3); oval(c, "#d87434", 28, -63, 10, 9); for (let i = 0; i < 3; i++) oval(c, "#d8282c", 23 + i * 5, -73, 3.4, 4.4); yol(c, "#f0b040", [[36, -66], [48, -61], [36, -59]]); oval(c, "#d8282c", 36, -54, 3, 5); oval(c, "#120a06", 31, -65, 1.8, 1.8);
}
function keci(c, t, h) {
  golge(c, 34); c.translate(0, -h); const a = h > 4 ? 9 : 0, r = "#f4ecdc", k = "#cbb890"; for (const [x, d] of [[-18, -1], [-11, -1], [13, 1], [20, 1]]) cizgi(c, x === -11 || x === 13 ? k : r, 6, [[x, -26], [x + d * a, h > 4 ? -6 : 0]]);
  oval(c, r, 0, -36, 28, 15); oval(c, "#a8784a", -8, -41, 11, 8, 0.3); cizgi(c, r, 5, [[-26, -42], [-34, -51 + Math.sin(t * 16) * 3]]); yol(c, r, [[15, -42], [30, -66], [40, -56], [27, -30]]); oval(c, r, 39, -62, 14, 9, 0.35); oval(c, "#e8b0a0", 51, -57, 3.4, 2.8); for (const d of [0, 7]) cizgi(c, "#8a7a5a", 3.6, [[31 + d, -69], [27 + d, -81]]); oval(c, k, 25, -62, 10, 4, 0.5); oval(c, "#120a06", 40, -65, 2.2, 2.4); cizgi(c, k, 2.4, [[44, -53], [43, -46]]);
}
function enik(c, t, kos, ok) {
  golge(c, 34); const r = "#b8793e", k = "#8a5428"; for (let i = 0; i < 4; i++) cizgi(c, i % 2 ? r : k, 7, [[-20 + i * 13, -22], [-20 + i * 13 + (kos ? Math.sin(t * 15 + i * 1.6) * 10 : 0), 0]]);
  oval(c, r, 0, -29, 28, 14); oval(c, "#f0dcb8", 6, -23, 18, 8); cizgi(c, r, 6, [[-26, -34], [-38, -50 + Math.sin(t * 19) * 7]]); oval(c, r, 31, -44, 16, 14); oval(c, "#f0dcb8", 41, -39, 10, 7.5); oval(c, "#1a1008", 50, -41, 3.4, 2.8); oval(c, "#1a1008", 36, -48, 2.4, 2.8); oval(c, k, 23, -44 + (kos ? Math.sin(t * 15) * 3 : 0), 6.5, 12, 0.3);
  if (ok) { cizgi(c, "#7a4a24", 4, [[20, -32], [84, -36]]); yol(c, "#d8dce4", [[84, -42], [98, -36], [84, -30]]); yol(c, "#c0302c", [[20, -32], [8, -40], [14, -32], [8, -25]]); } else yol(c, "#e8707a", [[42, -34], [49, -34], [46, -24]]);
}
function kurbaga(c, t, h) { golge(c, 24); c.translate(0, -h); const r = "#5f9a3c", s = h > 3; for (const d of [-1, 1]) { cizgi(c, "#4a7c2c", 7, s ? [[d * 12, -8], [d * 26, 4], [d * 22, 14]] : [[d * 12, -8], [d * 24, -12], [d * 21, 0]]); } oval(c, r, 0, -13, 21, 14); oval(c, "#d0dc9a", 0, -8, 14, 8 + Math.sin(t * 6) * 1.4); for (const d of [-1, 1]) { oval(c, r, d * 10, -27, 7.5, 7.5); oval(c, "#fbe88a", d * 10, -28, 5, 5); oval(c, "#120a06", d * 10, -28, 3.2, 1.8); } cizgi(c, "#3a5c20", 1.8, [[-10, -16], [0, -13], [10, -16]]); }
function kedi2(c, t, vur) { golge(c, 26); const r = "#f2ece0", k = "#5a5048"; cizgi(c, k, 7, [[-16, -6], [-32, -6], [-38, -20 + Math.sin(t * 3) * 6]]); oval(c, r, 0, -18, 19, 18); oval(c, k, -7, -22, 9, 9); oval(c, r, 12, -39, 14, 12.5); yol(c, k, [[1, -45], [2, -60], [12, -50]]); yol(c, r, [[14, -50], [23, -60], [25, -44]]); oval(c, k, 5, -43, 7, 7); oval(c, "#3a8a5a", 9, -40, 2.6, 3.4); oval(c, "#3a8a5a", 19, -40, 2.6, 3.4); oval(c, "#d88a8a", 15, -34, 2, 1.5); cizgi(c, r, 6.5, [[12, -14], [vur ? 32 : 17, vur ? -14 : 0]]); }
const kelebek = (c, x, y, t, r) => { const k = Math.abs(Math.sin(t * 12)); for (const d of [-1, 1]) { oval(c, r, x + d * 11 * k, y - 5, 11 * k + 1, 12, d * 0.4); oval(c, r, x + d * 8 * k, y + 9, 8 * k + 1, 8, d * -0.4); oval(c, "rgba(255,255,255,.7)", x + d * 12 * k, y - 7, 4 * k, 4); } cizgi(c, "#2a1a10", 3, [[x, y - 11], [x, y + 13]]); };
// ---------- çok dokunuşlu anların parçaları
const ucan = M => [0, 1, 2, 3, 4].map(i => [250 + rnd(i + 2) * 700 + Math.sin(M.u * 0.9 + i * 2) * 80, 330 + rnd(i + 8) * 190 + Math.sin(M.u * 1.7 + i) * 44]);
const kopuk = M => [0, 1, 2, 3, 4, 5, 6].map(i => [240 + i * 118 + Math.sin(M.u * 1.2 + i * 2) * 34, 610 - ((M.u * 42 + i * 97) % 430), 21 + rnd(i) * 13]);
const KANDIL = [[330, 152], [870, 152]];
const parca = (yerler, n, r) => ({ n, vur: (M, x, y) => { let en = -1, u = r; yerler(M).forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (!M.y[i] && d < u) { u = d; en = i; } }); if (en < 0) return 0; yerler(M).forEach((p, i) => { if (!M.y[i]) M.y[i] = M.u + 0.001 + (i === en ? 0 : 0.12 + i * 0.05); }); return 2; } });   // tek dokunuş hepsini toplar
// ad, sa (dakika), ses, sn, yer(M)→[x,y,r], ciz(c,t,M,v), oz: özellik, d(): söz. v: dokunuştan beri saniye, yoksa -1
const L = {
  oda: { sa: gece, ses: "", sn: 15, oz: "gozlem", d: () => _t("Baykuş başını çevirdi, sana uzun uzun baktı ve şehre süzüldü."), yer: () => [560, 505, 95],
    ciz(c, t, M, v) { const g = cik(M.u / 1.2); if (v < 0) { parla(c, 560, 500, t, 95); yer(c, 560 - 160 * (1 - g), 548 - 90 * (1 - g), 1.15, 0, c => baykus(c, t, g < 1 ? M.u : 0)); } else yer(c, 560 + v * 170, 548 - v * 190, 1.15 * (1 - v * 0.3), 0, c => baykus(c, t, v + 0.01)); } },
  ders: { sa: gunduz, ses: "page", sn: 9, oz: "gozlem", d: () => _t("Kâğıt kuşu havada yakaladın. İçinde hocanın karikatürü var!"), yer: M => [M.x, M.z, 92],
    ciz(c, t, M, v) { if (v < 0) { const u = M.u * 0.62; M.x = 1080 - ((u * 330) % 960); M.z = 380 + Math.sin(u * 3.4) * 95; parla(c, M.x, M.z, t, 74); } yer(c, M.x, M.z - Math.max(0, v) * 10, v < 0 ? -1.5 : 2.1, v < 0 ? -Math.cos(M.u * 2.1) * 0.35 : Math.sin(v * 3) * 0.08, c => { yol(c, "#fffaf0", [[34, 0], [-28, -20], [-15, 0]]); yol(c, "#d8ccb0", [[34, 0], [-15, 0], [-24, 15]]); yol(c, "#f0e6d0", [[34, 0], [-24, 15], [-28, 5]]); cizgi(c, "#a89878", 1.2, [[34, 0], [-15, 0]]); }); if (v > 0) sacil(c, M.x, M.z, v, 14, 150, ["#ffe08a", "#fff"], 130); } },
  kutuphane: { sa: () => true, ses: "gicirti", sn: 14, oz: "zeka", d: () => _t("Kitap kendiliğinden açıldı: kenarında yüz yıllık bir not. \"Sen de gördün mü?\""), yer: () => [612, 380, 95],
    ciz(c, t, M, v) { const g = yumusak(M.u / 1.6), y = 250 + 130 * g + Math.sin(t * 2) * 7, a = v < 0 ? 0 : cik(v / 0.6); isik(c, 612, y, 0.7, 150, "150,200,255"); yer(c, 612, y, 1.5, Math.sin(t * 1.3) * 0.12 * (1 - a), c => { if (a < 0.1) { c.fillStyle = "#23405f"; c.fillRect(-22, -30, 44, 60); c.fillStyle = "#e3b54a"; c.fillRect(-22, -30, 5, 60); c.strokeStyle = "#e3b54a"; c.lineWidth = 2; c.strokeRect(-12, -22, 28, 44); oval(c, "#e3b54a", 2, 0, 6, 9); } else { for (const d of [-1, 1]) { yol(c, "#23405f", [[0, -32], [d * 52 * a, -40], [d * 52 * a, 30], [0, 34]]); yol(c, "#fbf3de", [[0, -28], [d * 47 * a, -35], [d * 47 * a, 25], [0, 29]]); for (let i = 0; i < 5; i++) cizgi(c, "#a08a64", 1.6, [[d * 9 * a, -20 + i * 9], [d * 40 * a, -24 + i * 9]]); } } }); if (v > 0) for (let i = 0; i < 9; i++) { const q = v - i * 0.1; if (q > 0) oval(c, `rgba(190,225,255,${k01(1.8 - q)})`, 612 + Math.sin(i * 2.3 + q * 2) * 70, y - 20 - q * 110, 4, 4); } } },
  bahce: { sa: () => true, ses: "", sn: 18, oz: "sabir", d: g => g ? _t("Beş ateş böceği avucunda bir fener oldu.") : _t("Kelebekler bir an omzuna kondu, sonra güllere döndü."), ...parca(ucan, 5, 74),
    ciz(c, t, M, v) { const g = M.gece, R_ = ["#f08a2a", "#e8507a", "#6a8ae0", "#f2d04a", "#b06ad0"]; ucan(M).forEach(([x, y], i) => { const s = M.y[i]; let X = x, Y = y; if (s) { const q = cik((M.u - s) / 0.9); X = mix(M.p[i]?.[0] ?? (M.p[i] = [x, y])[0], 600 + (i - 2) * 26, q); Y = mix(M.p[i][1], 400 + Math.abs(i - 2) * 9, q); } if (g) { const p = 0.6 + 0.4 * Math.sin(t * 4 + i * 1.8); isik(c, X, Y, 0.7, (s ? 60 : 44) * (0.7 + p * 0.5), "200,255,120"); oval(c, "#eaffa0", X, Y, 5.5, 5.5); } else { if (!s) parla(c, X, Y, t + i, 46); kelebek(c, X, Y, t + i, R_[i]); } }); } },
  hamam: { sa: () => true, ses: "damla", sn: 18, oz: "sosyal", d: () => _t("Köpükler patladıkça tellak güldü: \"Bizim şehzade hâlâ çocuk!\""), ...parca(kopuk, 5, 66),
    ciz(c, t, M) { kopuk(M).forEach(([x, y, r], i) => { const s = M.y[i]; if (s) { const q = (M.u - s) / 0.45; const p = M.p[i] || (M.p[i] = [x, y]); if (q < 1) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; oval(c, `rgba(120,190,220,${1 - q})`, p[0] + Math.cos(a) * r * (1 + q), p[1] + Math.sin(a) * r * (1 + q), 3.6, 3.6); } return; } c.fillStyle = "rgba(200,232,245,.42)"; c.strokeStyle = "rgba(90,150,185,.85)"; c.lineWidth = 2.4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = "rgba(240,150,190,.7)"; c.beginPath(); c.arc(x, y, r * 0.8, 0.5, 1.7); c.stroke(); oval(c, "rgba(255,255,255,.95)", x - r * 0.35, y - r * 0.4, r * 0.24, r * 0.15, -0.6); }); } },
  mutfak: { sa: () => true, ses: "kos", sn: 11, oz: "cesaret", d: () => _t("Tavuğu kapının önünde yakaladın. Aşçıbaşı: \"Çorba kurtuldu!\""), yer: M => [M.x, 640, 92],
    ciz(c, t, M, v) { if (v < 0) { const u = M.u * 0.14 % 1, d = u < 0.5 ? 1 : -1; M.d = d; M.x = 160 + 860 * (u < 0.5 ? u * 2 : 2 - u * 2); parla(c, M.x, 640, t, 84); } const h = v < 0 ? Math.abs(Math.sin(M.u * 9)) * 10 : Math.sin(Math.PI * k01(v / 0.8)) * 120; yer(c, M.x, 690 - h, 1.35 * (M.d || 1), 0, c => tavuk(c, t, v < 0 || v < 0.8)); if (v > 0) for (let i = 0; i < 12; i++) { const q = v * 0.9; oval(c, `rgba(216,116,52,${k01(1.9 - v)})`, M.x + (rnd(i) - 0.5) * 210 * q + Math.sin(v * 5 + i) * 12, 600 - 60 * q + 80 * q * q + rnd(i + 5) * 30, 9, 3.6, v * 3 + i); } } },
  ahir: { sa: () => true, ses: "", sn: 13, oz: "binicilik", d: () => _t("Oğlak avucunu yaladı, tuzunu almış gibi keyifle zıpladı."), yer: M => [M.x, 640, 92],
    ciz(c, t, M, v) { if (v < 0) M.x = mix(1090, 880, M.u / 3) + Math.sin(M.u * 0.8) * 34; if (v < 0) parla(c, M.x, 640, t, 90); const h = Math.abs(Math.sin((v < 0 ? M.u : v * 1.6) * 4.2)) * (v < 0 ? 26 : 60 * k01(1.8 - v)); yer(c, M.x, 690, -1.4, 0, c => keci(c, t, h)); if (v > 0) for (let i = 0; i < 4; i++) { const q = v - i * 0.2; if (q > 0 && q < 1.5) { c.globalAlpha = 1 - q / 1.5; oval(c, "#e0445a", M.x - 46 + i * 20 - 5, 560 - q * 70, 7, 7); oval(c, "#e0445a", M.x - 46 + i * 20 + 5, 560 - q * 70, 7, 7); yol(c, "#e0445a", [[M.x - 57 + i * 20, 563 - q * 70], [M.x - 35 + i * 20, 563 - q * 70], [M.x - 46 + i * 20, 578 - q * 70]]); c.globalAlpha = 1; } } } },
  avlu: { sa: gunduz, ses: "yel", sn: 14, oz: "sabir", d: () => _t("İpi son anda tuttun. Surun dibindeki çocuk sana el salladı."), yer: M => [M.x, M.z, 100],
    ciz(c, t, M, v) { if (v < 0) { M.x = 400 + M.u * 34; M.z = 235 + Math.sin(M.u * 1.6) * 42; parla(c, M.x, M.z, t, 95); } else M.z -= 0.35; const x = M.x, y = M.z; const K = []; for (let i = 0; i <= 10; i++) K.push([x - i * 9 + Math.sin(t * 4 + i * 0.7) * i * 1.6, y + 44 + i * 13]); cizgi(c, "#f4ecd8", 2, K); for (const i of [3, 5, 7, 9]) { const [a, b] = K[i]; yol(c, i % 4 === 1 ? "#e8b03a" : "#3f7ab0", [[a, b], [a - 13, b - 7], [a - 13, b + 7]]); yol(c, i % 4 === 1 ? "#e8b03a" : "#3f7ab0", [[a, b], [a + 13, b - 7], [a + 13, b + 7]]); } if (v >= 0) cizgi(c, "#f4ecd8", 2.4, [K[10], [mix(K[10][0], 600, v / 0.5), mix(K[10][1], 640, v / 0.5)]]); yer(c, x, y, 1.1, Math.sin(t * 2.4) * 0.16, c => { yol(c, "#c0302c", [[0, -46], [34, 0], [0, 44], [-34, 0]]); yol(c, "#e8b03a", [[0, -46], [34, 0], [0, 0]]); yol(c, "#e8b03a", [[0, 44], [-34, 0], [0, 0]]); cizgi(c, "#5a2a14", 2.4, [[0, -46], [0, 44]]); cizgi(c, "#5a2a14", 2.4, [[-34, 0], [34, 0]]); }); } },
  avlu2: { yerde: "avlu", sa: gece, ses: "chime", sn: 6, oz: "zeka", d: () => _t("Bir yıldız kaydı ve sen dileğini tuttun. Kimseye söyleme."), yer: M => [M.x, M.z, 150],
    ciz(c, t, M, v) { if (v < 0) { const q = (M.u * 0.42) % 1; M.x = 380 + 440 * q; M.z = 170 + 130 * q; M.q = Math.sin(q * Math.PI); } const a = v < 0 ? M.q : k01(1.6 - v), g = c.createLinearGradient(M.x, M.z, M.x - 170, M.z - 50); g.addColorStop(0, `rgba(255,246,200,${a})`); g.addColorStop(1, "rgba(255,246,200,0)"); yol(c, g, [[M.x, M.z - 5], [M.x - 170, M.z - 50], [M.x, M.z + 5]]); isik(c, M.x, M.z, 0.6, 60 + (v > 0 ? 160 * cik(v) : 0)); oval(c, `rgba(255,255,255,${a})`, M.x, M.z, 7, 7); if (v > 0) sacil(c, M.x, M.z, v, 18, 130, ["#fff6c8", "#ffe08a", "#cfe4ff"], 50); } },
  talim: { sa: () => true, ses: "kos", sn: 12, oz: "dayaniklilik", d: () => _t("Enik oku ayağının dibine bıraktı. Yeni bir ok toplayıcın var!"), yer: M => [M.x, 640, 95],
    ciz(c, t, M, v) { if (v < 0) { const u = M.u * 0.12 % 1, d = u < 0.5 ? 1 : -1; M.d = d; M.x = 180 + 780 * (u < 0.5 ? u * 2 : 2 - u * 2); parla(c, M.x + d * 20, 640, t, 90); if (Math.random() < 0.3) M.toz = M.u; } yer(c, M.x, 685 - (v < 0 ? Math.abs(Math.sin(M.u * 7.5)) * 9 : Math.abs(Math.sin(v * 8)) * 22 * k01(1.6 - v)), 1.35 * (M.d || 1), 0, c => enik(c, t, v < 0, v < 0)); if (v > 0) { cizgi(c, "#7a4a24", 5, [[M.x - 40, 705], [M.x + 50, 700]]); yol(c, "#d8dce4", [[M.x + 50, 692], [M.x + 68, 699], [M.x + 50, 708]]); } } },
  baba: { sa: () => true, ses: "yel", sn: 16, oz: "cesaret", d: () => _t("Kandiller yeniden yandı. Baban kapının ardından başını eğdi."), ...parca(() => KANDIL, 2, 105),
    ciz(c, t, M) { const k = k01(M.u), hep = Object.keys(M.y).length; c.fillStyle = `rgba(10,4,16,${0.42 * k * (1 - hep / 2)})`; c.fillRect(-200, 0, 1600, 800); KANDIL.forEach(([x, y], i) => { const s = M.y[i]; if (s) { isik(c, x, y, Math.min(0.8, M.u - s + 0.1), 210, "255,206,120"); oval(c, "#ffd98a", x, y - Math.sin(t * 9) * 1.4, 7, 13); oval(c, "#fff6d0", x, y + 2, 3.6, 7); } else { parla(c, x, y, t + i, 72); duman(c, x, y - 14, (M.u * 0.5 + i * 0.4) % 1.5, "200,196,206", 5, 14); } }); } },
  anne: { sa: () => true, ses: "kedi", sn: 14, oz: "sosyal", d: () => _t("Yumağı annene uzattın. Kedi hâlâ kaçtığını sanıyor."), yer: M => [M.x, 655, 92],
    ciz(c, t, M, v) { const x = M.x = v < 0 ? 330 + 480 * k01(M.u / 11) + Math.sin(M.u * 3) * 12 : M.x, h = v > 0 ? Math.sin(Math.PI * k01(v / 0.9)) * 130 : Math.abs(Math.sin(M.u * 5)) * 8, K = []; for (let i = 0; i <= 14; i++) K.push([mix(250, x, i / 14), 690 + Math.sin(i * 1.1) * 7 * (i < 14)]); cizgi(c, "#c0305a", 3, K); if (v < 0) parla(c, x, 668, t, 74); yer(c, x, 672 - h, 1, x / 24, c => { oval(c, "#c0305a", 0, 0, 23, 23); for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? "#e8709a" : "#8a1c3e"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 22, 5 + i * 5, i * 0.8, 0, TAU); c.stroke(); } }); yer(c, x - 86, 690, 1.35, 0, c => kedi2(c, t, v < 0 && Math.sin(M.u * 5) > 0)); } },
  sifahane: { sa: () => true, ses: "", sn: 13, oz: "zeka", d: () => _t("Kurbağayı kavanozuna koydun. Hekim: \"O ilaç değil, dostum.\""), yer: M => [M.x, 625, 90],
    ciz(c, t, M, v) { const n = Math.floor(M.u / 1.1), q = k01((M.u / 1.1 - n) * 1.7); if (v < 0) M.x = 250 + ((n + yumusak(q)) * 92) % 720; const h = v < 0 ? Math.sin(Math.PI * q) * 62 : Math.sin(Math.PI * k01(v / 0.7)) * 110; if (v < 0) parla(c, M.x, 632, t, 76); if (v > 0.35) { const a = k01((v - 0.35) * 4); c.globalAlpha = a; const X = M.x; c.fillStyle = "rgba(190,226,236,.34)"; c.strokeStyle = "rgba(232,246,250,.95)"; c.lineWidth = 3.4; c.beginPath(); c.moveTo(X - 26, 566); c.quadraticCurveTo(X - 46, 578, X - 46, 598); c.lineTo(X - 46, 646); c.quadraticCurveTo(X - 46, 660, X - 32, 660); c.lineTo(X + 32, 660); c.quadraticCurveTo(X + 46, 660, X + 46, 646); c.lineTo(X + 46, 598); c.quadraticCurveTo(X + 46, 578, X + 26, 566); c.closePath(); c.fill(); c.stroke(); cizgi(c, "rgba(255,255,255,.8)", 4, [[X - 34, 600], [X - 34, 636]]); yol(c, "#b03a2c", [[X - 36, 572], [X - 24, 550], [X + 24, 550], [X + 36, 572]]); cizgi(c, "#f0d9a0", 4, [[X - 27, 563], [X + 27, 563]]); c.globalAlpha = 1; } yer(c, M.x, 652, 1.35, 0, c => kurbaga(c, t, h)); } },
};
export const YER_AN = L, YAN_SAY = Object.keys(L).length;
const kayit = () => S.w.anlar || (S.w.anlar = { g: {}, son: {} });
export const yanSay = () => Object.keys((S && S.w.anlar && S.w.anlar.g) || {}).filter(k => L[k]).length;
const bul = id => { const m = mod(); return Object.keys(L).find(k => (L[k].yerde || k) === id && L[k].sa(m)); };
export function yanBasla(k, t = simdi()) { D.M = { id: k, t0: t, u: 0, b: null, y: {}, p: {}, gece: gece(mod()) }; const s = L[k].ses; if (s) (DOKU[s] || OLAY[s]) ? cal(s, { v: 0.6 }) : sound(s); }
export const yanOyna = () => !!D.M;
// yerCiz'den, tasarım koordinatında. mesgul: söz, iş ya da eşya oynuyor
export function yanCiz(c, id, mesgul) {
  const t = simdi(); if (D.yer !== id || t - D.bak > 2.5) { D.yer = id; D.gir = t; D.M = null; } D.bak = t;
  if (!D.M && !mesgul && !azHareket() && t - D.gir > 7) {
    const K = kayit(), k = bul(id), g = dayIndex(); D.gir = 1e12;
    if (k && K.son[k] !== g) { K.son[k] = g; if (!K.g[k]) yanBasla(k, t); }
  }
  const M = D.M; if (!M) return; const l = L[M.id]; M.u = t - M.t0; const v = M.b != null ? t - M.b : -1;
  if (v > 2.3 || (v < 0 && M.u > l.sn) || (mesgul && v < 0 && M.u > 1.5)) { D.M = null; return; }
  const a = v < 0 ? Math.min(k01(M.u * 2.5), k01((l.sn - M.u) * 1.6)) : k01((2.3 - v) * 2.5); c.save(); c.globalAlpha = a;
  if (a < 1 && a > 0) { const eski = c.globalAlpha; l.ciz(c, t, M, v); c.globalAlpha = eski; } else l.ciz(c, t, M, v); c.restore();
}
// dokunuş anı tuttuysa: { soz, yeni } ya da 1 (sürüyor); tutmadıysa 0
export function yanDokun(x, y) {
  const M = D.M; if (!M || M.b != null) return 0; const l = L[M.id];
  if (l.vur) { const r = l.vur(M, x, y); if (!r) return 0; sound("tik"); if (r < 2) return 1; } else { const [X, Y, r] = l.yer(M); if (Math.hypot(X - x, Y - y) > r) return 0; }
  M.b = simdi(); const K = kayit(), yeni = !K.g[M.id]; K.g[M.id] = (K.g[M.id] || 0) + 1; growTrait(l.oz, yeni ? 0.6 : 0.2); sound("chime");
  if (yeni && yanSay() === YAN_SAY) { growTrait("gozlem", 3); S.w.akce += 100; setTimeout(() => { sfx("yuksel"); callout({ key: "anlar_hep", kind: "gold", kicker: _t("Sarayın anları"), title: _t("Hepsini yaşadın"), text: _t("Gözlem +3, 100 akçe. Bu saray artık senin çocukluğun."), sound: "gorev" }); }, 2600); }
  return { soz: l.d(M.gece), yeni, n: yanSay() };
}
if (typeof window !== "undefined") window.__yan = { D, L, yanBasla };
