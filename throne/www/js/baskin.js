// Gece baskını (2.47): savaşta düşman ordugâhına sızma oyunu. Kabuk elmasa.js masaOyunu.
//  Parmağı basılı tut: akıncı oraya yürür. Bırak: çömelir, fener onu daha yakından görür. Çadırlar ışığı keser.
//  Üç barut fıçısını ateşle, atına dön. Alan (u, v) ile kurulur: u uzun kenar, v kısa kenar; dik ekranda döner.
import { _t } from "./i18n.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { person } from "./life.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { k01, has, yumusak } from "./canli.js";
import { logEv, atWar } from "./realm.js";
import { courtFx as fx } from "./court.js";
import { COUNTRIES } from "./world.js";

const HIZ = 92, MENZIL = 94, ACI = 0.5, SURE = 75;
const CADIR = [[0.31, 0.2, 30], [0.31, 0.8, 30], [0.52, 0.5, 34], [0.73, 0.2, 28], [0.74, 0.82, 30], [0.93, 0.52, 36]];
const FICI = [[0.43, 0.13], [0.62, 0.9], [0.94, 0.14]];
const NOBET = [[[0.23, 0.04], [0.23, 0.96]], [[0.41, 0.3], [0.63, 0.3], [0.63, 0.7], [0.41, 0.7]], [[0.83, 0.12], [0.83, 0.9]]];
const AT = [0.05, 0.5];

const Y = {
  kur(O) {
    const ay = O.ay ?? (O.ay = Math.random() < 0.5), eski = O.k, dik = O.b[1] > O.b[0];
    O.yer = (u, v) => { const w = ay ? 1 - v : v; return dik ? [26 + w * 308, 536 - u * 420] : [32 + u * 576, 84 + w * 252]; };
    O.ters = (x, y) => { const u = dik ? (536 - y) / 420 : (x - 32) / 576, w = dik ? (x - 26) / 308 : (y - 84) / 252; return [u, ay ? 1 - w : w]; };
    O.cad = CADIR.map(([u, v, r]) => [...O.yer(u, v), r]); O.fic = FICI.map(([u, v], i) => ({ p: O.yer(u, v), y: O.fic ? O.fic[i].y : 0 })); O.at = O.yer(...AT);
    O.nob = NOBET.map((L, i) => { const e = O.nob && O.nob[i], P = L.map(q => O.yer(...q)), s = e ? e.s : i % L.length; return { L: P, s, x: e ? O.yer(...e.uv)[0] : P[s][0], y: e ? O.yer(...e.uv)[1] : P[s][1], a: e ? e.a : 0, dur: 0.4 + i * 0.5, uv: L[s] }; });
    if (eski) { const p = O.yer(...eski.uv); eski.x = p[0]; eski.y = p[1]; eski.hx = null; } else O.k = { x: O.at[0], y: O.at[1], hx: null, yon: 1, uv: AT, com: 1 };
    O.gor = O.gor || 0; O.kiv = O.kiv || [];
  },
  bas(O, x, y) { O.k.hx = x; O.k.hy = y; }, oyna(O, x, y) { O.k.hx = x; O.k.hy = y; }, birak(O) { O.k.hx = null; },
  ipucu: O => [O.at, O.fic[0].p],
  ciz(c, O, t) {
    const dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; if (O.dok && !O.son) adim(O, dt, t);
    const [W, H] = O.b, K = O.k, kac = O.fic.every(f => f.y);
    c.fillStyle = dusey(c, ["#0b1530", "#16243f", "#1c2c36", "#131f22"], -60, H); c.fillRect(-900, -900, W + 1800, H + 1800);
    for (let i = 0; i < 60; i++) { c.globalAlpha = 0.3 + 0.5 * has(i * 3) * (0.6 + 0.4 * Math.sin(t * 1.5 + i)); oval(c, "#dfe8ff", -200 + has(i) * (W + 400), -40 + has(i + 90) * (H > W ? 118 : 84), 1.1); } c.globalAlpha = 1;
    c.fillStyle = "#1d2f2a"; c.beginPath(); c.moveTo(-900, H + 900); c.lineTo(-900, 66); for (let i = -9; i < 22; i++) c.lineTo(i * 50, (H > W ? 92 : 60) - Math.abs(Math.sin(i * 1.7)) * 14); c.lineTo(W + 900, H + 900); c.fill();
    for (let i = 0; i < 150; i++) { const x = -150 + has(i * 5) * (W + 300), y = (H > W ? 104 : 72) + has(i * 7 + 1) * H; ciz(c, i % 3 ? "#28403a" : "#162621", 1.5, [[x, y], [x + 2 + Math.sin(t + i) * 0.8, y - 6]]); }
    for (const [u, v] of [[0.52, 0.12], [0.6, 0.62], [0.88, 0.72], [0.12, 0.8]]) { const [x, y] = O.yer(u, v), q = 1 + 0.12 * Math.sin(t * 9 + u * 40); isik(c, x, y, 46 * q, "255,150,60", 0.4); ciz(c, "#3a2214", 4, [[x - 8, y + 3], [x + 8, y - 1]]); ciz(c, "#4a2c18", 4, [[x + 8, y + 3], [x - 8, y - 1]]); cokgen(c, "#ff8a2a", [[x - 5, y], [x - 2 + Math.sin(t * 8) * 2, y - 15 * q], [x + 5, y]]); cokgen(c, "#ffe07a", [[x - 2.5, y], [x, y - 8 * q], [x + 2.5, y]]); }
    // fener ışığı: yerde yelpaze
    for (const n of O.nob) { const g = c.createRadialGradient(n.x, n.y, 4, n.x, n.y, MENZIL); g.addColorStop(0, `rgba(255,${O.gor > 0.05 && n.gor ? 120 : 214},110,.62)`); g.addColorStop(1, "rgba(255,190,80,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(n.x, n.y); c.arc(n.x, n.y, MENZIL, n.a - ACI, n.a + ACI); c.closePath(); c.fill(); }
    // atın yeri: üç iş bitince parlar
    if (kac && !O.son) { isik(c, O.at[0], O.at[1], 44 + 8 * Math.sin(t * 5), "160,255,170", 0.4); }
    const E = [];
    for (const [x, y, r] of O.cad) E.push([y + r * 0.3, () => cadir(c, x, y, r, t)]);
    for (const f of O.fic) E.push([f.p[1], () => fici(c, f, t)]);
    for (const n of O.nob) E.push([n.y, () => { person(c, n.x, n.y + 14, 44, { t, act: n.dur > 0 ? "stand" : "walk", dir: Math.cos(n.a) < -0.05 ? -1 : 1, robe: "#6a4a2a", hat: "none", beard: "#3a2414", seed: n.x | 0, yav: "" }); const L = [n.x + Math.cos(n.a) * 13, n.y - 4 + Math.sin(n.a) * 5]; isik(c, L[0], L[1], 18, "255,220,130", 0.8); kutu(c, "#ffe08a", L[0] - 3, L[1] - 5, 6, 9, 2); oval(c, "#9a9aa8", n.x, n.y - 28, 6.5, 4.5); ciz(c, "#c8c8d4", 2, [[n.x - 9, n.y - 25], [n.x + 9, n.y - 25]]); if (n.gor && O.gor > 0.08) { c.font = '700 24px "Cormorant Garamond", Georgia, serif'; c.textAlign = "center"; c.fillStyle = O.gor > 0.6 ? "#ff6a4a" : "#ffe08a"; c.fillText(O.gor > 0.6 ? "!" : "?", n.x, n.y - 36); } }]);
    if (!(O.son && O.ok)) E.push([O.at[1] + 1, () => at(c, O.at[0] - 4, O.at[1] + 10, t)]);
    E.push([K.y + (O.son && O.ok ? 900 : 0), () => { if (O.son && O.ok) return; const com = K.com; isik(c, K.x, K.y - 4, 34, "150,190,255", com ? 0.3 : 0.45); c.globalAlpha = 0.35; oval(c, "#000", K.x, K.y + 12, 12, 4); c.globalAlpha = 1; person(c, K.x, K.y + 14, com ? 34 : 42, { t, act: com ? "stand" : "walk", dir: K.yon, robe: "#34486e", hat: "none", beard: "#1a1210", seed: 7, sash: "#c8382c", yav: "" }); { const h = com ? 34 : 42, q = K.y + 14 - h * 0.95; oval(c, "#c8382c", K.x, q, 5.6, 3.8); ciz(c, "#c8382c", 3, [[K.x - K.yon * 4, q], [K.x - K.yon * 11, q + 3 + Math.sin(t * 6) * 1.5]]); } if (O.gor > 0.03) { kutu(c, "rgba(0,0,0,.6)", K.x - 17, K.y - 40, 34, 6, 3); kutu(c, O.gor > 0.6 ? "#ff5a3a" : "#ffd45a", K.x - 16, K.y - 39, 32 * k01(O.gor), 4, 2); } }]);
    E.sort((a, b) => a[0] - b[0]); for (const e of E) e[1]();
    // sonuç: fıçılar sırayla patlar
    if (O.son) { const q = O.t - O.son; if (O.ok) { O.fic.forEach((f, i) => { const u = q - i * 0.28; if (u < 0) return; if (!f.p2) { f.p2 = 1; sound("top"); titre(60); } isik(c, f.p[0], f.p[1] - 6, 60 + 130 * yumusak(k01(u * 2.5)), "255,170,60", 0.95 * k01(1.5 - u)); for (let j = 0; j < 14; j++) { const a = has(j + i * 20) * 6.28, d = 90 * yumusak(k01(u * 1.3)) * (0.4 + has(j * 3 + i)); oval(c, j % 2 ? "#ffd05a" : "#ff7a2a", f.p[0] + Math.cos(a) * d, f.p[1] - 8 + Math.sin(a) * d * 0.7 - 20 * u, 4 * k01(1.6 - u)); } }); at(c, O.at[0] - 4 + q * -160, O.at[1] + 10, t * 3, 1); }
      else { c.fillStyle = `rgba(120,10,0,${0.35 * k01(q * 3)})`; c.fillRect(-900, -900, W + 1800, H + 1800); } }
    // kaç fıçı yandı
    for (let i = 0; i < 3; i++) { const x = W / 2 - 26 + i * 26, y = H > W ? 80 : 62; oval(c, "rgba(10,8,14,.7)", x, y, 10); oval(c, O.fic.filter(f => f.y).length > i ? "#ffae3a" : "#4a4658", x, y, 6.5); }
  },
};
function adim(O, dt, t) {
  const K = O.k, e = [K.x, K.y]; K.com = K.hx == null;
  if (K.hx != null) { const dx = K.hx - K.x, dy = K.hy - K.y, d = Math.hypot(dx, dy); if (d > 5) { K.x += dx / d * Math.min(d, HIZ * dt); K.y += dy / d * Math.min(d, HIZ * dt); if (Math.abs(dx) > 4) K.yon = dx < 0 ? -1 : 1; if (Math.floor(t * 3) !== O.ad) { O.ad = Math.floor(t * 3); sound("step"); } } else K.com = 1; }
  for (const [x, y, r] of O.cad) { const dx = K.x - x, dy = (K.y - y) / 0.7, d = Math.hypot(dx, dy), R = r + 5; if (d < R) { const q = d || 1; K.x = x + dx / q * R; K.y = y + dy / q * R * 0.7; if (K.hx != null && Math.hypot(K.x - e[0], K.y - e[1]) < HIZ * dt * 0.35) K.x += (K.hx > K.x ? 1 : -1) * HIZ * dt * 0.6; } }   // çadırın çevresinden kay
  K.x = Math.max(8, Math.min(O.b[0] - 8, K.x)); K.y = Math.max(O.b[1] > O.b[0] ? 104 : 74, Math.min(O.b[1] - 14, K.y)); K.uv = O.ters(K.x, K.y);
  let gor = 0;
  for (const n of O.nob) {
    const h = n.L[(n.s + 1) % n.L.length], dx = h[0] - n.x, dy = h[1] - n.y, d = Math.hypot(dx, dy), he = Math.atan2(dy, dx); let f = he - n.a; f = Math.atan2(Math.sin(f), Math.cos(f)); n.a += Math.max(-2.2 * dt, Math.min(2.2 * dt, f));
    if (n.dur > 0) n.dur -= dt; else if (Math.abs(f) < 0.5) { if (d < 3) { n.s = (n.s + 1) % n.L.length; n.dur = 0.7; } else { n.x += dx / d * 34 * dt; n.y += dy / d * 34 * dt; } } n.uv = O.ters(n.x, n.y);
    const kx = K.x - n.x, ky = K.y - n.y, D = Math.hypot(kx, ky); let q = Math.atan2(ky, kx) - n.a; q = Math.abs(Math.atan2(Math.sin(q), Math.cos(q)));
    n.gor = D < MENZIL * (K.com ? 0.55 : 0.94) && q < ACI && !O.cad.some(([x, y, r]) => keser(n.x, n.y, K.x, K.y, x, y, r * 0.8)); if (D < 15) { n.gor = 1; gor = 3; } else if (n.gor) gor = Math.max(gor, 0.85 + (1 - D / MENZIL) * 1.3);
  }
  const g0 = O.gor; O.gor = k01(O.gor + (gor ? gor * dt : -0.7 * dt)); if (g0 < 0.08 && O.gor >= 0.08) { sound("kalp"); titre(20); }
  if (O.gor >= 1) { sound("can"); titre([60, 40, 90]); O.bit(false); return; }
  for (const f of O.fic) if (!f.y && Math.hypot(K.x - f.p[0], K.y - f.p[1]) < 24) { f.y = t; sound("ates"); titre(25); O.mesaj = [O.fic.every(q => q.y) ? _t("Atına dön!") : _t("Fitil yandı"), t]; }
  if (O.fic.every(f => f.y) && Math.hypot(K.x - O.at[0], K.y - O.at[1]) < 26) O.bit(true);
}
const keser = (ax, ay, bx, by, x, y, r) => { const dx = bx - ax, dy = by - ay, u = k01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(ax + dx * u - x, (ay + dy * u - y) / 0.7) < r; };
function cadir(c, x, y, r, t) {
  c.globalAlpha = 0.35; oval(c, "#000", x + 4, y + r * 0.34, r * 1.15, r * 0.34); c.globalAlpha = 1; const h = r * 1.25, b = y + r * 0.3, buyuk = r > 35;
  const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, buyuk ? "#5a2a30" : "#4a4658"); g.addColorStop(0.45, buyuk ? "#8a3a3a" : "#7a748a"); g.addColorStop(1, buyuk ? "#30161c" : "#2a2838"); cokgen(c, g, [[x - r, b], [x - r * 0.86, b - h * 0.5], [x, b - h * 1.25], [x + r * 0.86, b - h * 0.5], [x + r, b]]);
  for (const k of [-0.5, 0, 0.5]) ciz(c, "rgba(0,0,0,.28)", 1.5, [[x, b - h * 1.25], [x + r * k * 1.3, b - h * 0.5], [x + r * k * 1.4, b]]); cokgen(c, "#140e14", [[x - r * 0.22, b], [x, b - h * 0.62], [x + r * 0.22, b]]); ciz(c, buyuk ? "#e8c25a" : "#9a94aa", 2.5, [[x - r * 0.86, b - h * 0.5], [x + r * 0.86, b - h * 0.5]]);
  ciz(c, "#8a7a5a", 2, [[x, b - h * 1.25], [x, b - h * 1.55]]); const w = Math.sin(t * 3 + x) * 2; cokgen(c, buyuk ? "#e8c25a" : "#a8485a", [[x, b - h * 1.55], [x + 14, b - h * 1.47 + w], [x, b - h * 1.38]]);
}
function fici(c, f, t) {
  const [x, y] = f.p; if (!f.y) isik(c, x, y, 26 + 4 * Math.sin(t * 3), "255,200,90", 0.35); c.globalAlpha = 0.35; oval(c, "#000", x, y + 9, 13, 4); c.globalAlpha = 1; kutu(c, "#7a4a26", x - 9, y - 12, 18, 21, 5); kutu(c, "#5a3418", x + 2, y - 12, 7, 21, 4); for (const k of [-7, 4]) kutu(c, "#2a2630", x - 10, y + k, 20, 3, 1); oval(c, "#94602f", x, y - 12, 9, 3);
  if (f.y) { const u = (t * 2) % 1; ciz(c, "#d8c8a0", 1.8, [[x, y - 12], [x + 6, y - 19], [x + 12, y - 17]]); isik(c, x + 12, y - 17, 15, "255,190,80", 0.9); for (let i = 0; i < 5; i++) oval(c, "#ffe28a", x + 12 + Math.cos(i * 1.3 + t * 9) * 8 * u, y - 17 + Math.sin(i * 1.3 + t * 9) * 8 * u, 1.3); }
}
function at(c, x, y, t, kos) {
  const s = kos ? 7 : 0.8, a = Math.sin(t * 3) * s; c.globalAlpha = 0.35; oval(c, "#000", x, y + 4, 24, 4); c.globalAlpha = 1; for (const [k, z] of [[-13, 1], [-9, -1], [10, 1], [14, -1]]) ciz(c, "#1e1614", 3.4, [[x + k, y - 12], [x + k + a * z * 0.6, y + 3]]);
  oval(c, "#3a2a26", x, y - 16, 19, 9); cokgen(c, "#3a2a26", [[x - 11, y - 20], [x - 22, y - 37], [x - 15, y - 39], [x - 3, y - 22]]); oval(c, "#3a2a26", x - 24, y - 35, 8, 4.4, -0.5); cokgen(c, "#3a2a26", [[x - 19, y - 38], [x - 18, y - 45], [x - 14, y - 38]]); ciz(c, "#120c0c", 4, [[x - 15, y - 40], [x - 7, y - 27]]); ciz(c, "#120c0c", 4, [[x + 18, y - 18], [x + 25 + a * 0.4, y - 5]]); kutu(c, "#8a2a24", x - 6, y - 26, 14, 9, 3); oval(c, "#ffe9b0", x - 25, y - 36, 1);
}
export const baskinAc = g => masaOyunu(g, { tur: "baskin", Y, bas: _t("Üç fıçıyı ateşle, atına dön"), iyi: _t("Ordugâh alev aldı!"), kotu: _t("Fark edildin!"), cik: _t("Vazgeç"), sure: SURE });
// sonuç devlete yazılır; dönen metin bildirimde gösterilir
export function baskinYaz(g, r) {
  if (r == null) return _t("Akıncılar karanlıktan geri döndü. Kılıçlar kınından çıkmadı.");
  if (!r) { fx.mor(g, -0.04); return _t("Çan çaldı. Akıncılar dağınık döndü ama ordugâh o gece hiç uyuyamadı."); }
  const A = g.armies.filter(a => a.o !== "osm" && !a.ship && atWar(g, "osm", a.o)).sort((a, b) => b.n - a.n)[0]; fx.pres(g, 10); fx.mor(g, 0.1); g.court.baskin = (g.court.baskin || 0) + 1;
  if (!A) return _t("Barut sabaha kadar yandı. Düşman topsuz kaldı."); A.n = Math.round(A.n * 0.5); logEv(g, _t("Gece baskını"), _t`Akıncılar barutu ateşledi. Ordusunun yarısını yitiren: ${COUNTRIES[A.o].short}.`, "savas", ["osm", A.o]);
  return _t`Barut sabaha kadar yandı. Ordusunun yarısını yitiren: ${COUNTRIES[A.o].short}.`;
}
