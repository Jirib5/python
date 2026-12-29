// Tersâne-i Amire (2.1): Haliç kıyısı. Tezgâhtaki gemi modelini boş kızağa bırakınca yapımı başlar; suda bekleyen donanmayı zincire çekince
// Akdeniz'e açılır. Kereste yığınına ve zift kazanına dokunulur, parlayan kızağa çekiç vurulur. Kurallar padisah.js ve donanma.js'te.
import { zemin as zeminBas } from "./katman.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx, ownedBy, fleetTotal } from "./realm.js";
import { PROV } from "./world.js";
import { PASHAS, scaledCost } from "./court.js";
import { SHIPS, SHIP, ensurePad, isYard, slipways, shipOrderCost, shipMonths, shipLock, cruiseCost, cruiseSeason, cekicVar } from "./padisah.js";
import { ensureDn, avgGov, KUR } from "./donanma.js";
import { seasonOf } from "./mevsim.js";
import { person, bubble } from "./life.js";
import { kadirga2 } from "./sarayart.js";
import { kalyon } from "./gemi.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01, has } from "./canli.js";
import { kut, oval, ciz, cokgen, kutu, dusey, isik, yildiz } from "./mektepsayfa.js";

const TAU = Math.PI * 2, W = 400, H = 300;
const U = { m: null, el: null, soz: null, at: {}, p: null, ogr: 0, son: null, in: [], fil: {}, git: null };
const TEZ = { kad: [104, 272], bas: [184, 272], mav: [264, 272], kal: [344, 272] }, KERESTE = [32, 196], KAZAN = [366, 200], KAPTAN = [34, 286], ZINCIR = [356, 122], DEMIR = [[112, 132], [232, 116], [226, 152]];
const yerler = n => Array.from({ length: n }, (_, i) => n <= 4 ? [100 + (i % 4) * 67 + (n < 4 ? 34 * (4 - n) : 0), 208] : [100 + (i % 4) * 67, i < 4 ? 190 : 224]);
export const tersaneler = g => ownedBy(g, g.player).filter(p => isYard(g, p));
const liman = g => { const L = tersaneler(g); if (!L.includes(U.p)) U.p = L.includes("istanbul") ? "istanbul" : L[0]; return U.p; };
const demirli = (g, p) => g.fleets.filter(f => f.o === g.player && f.p === p && !f.path).sort((a, b) => b.n - a.n).slice(0, 3);

// ---------- gemi çizimleri
export function gemiCiz(c, x, y, s, t, id, dir = 1) {
  if (id === "kal") { kalyon(c, x, y, s, t, dir); return; }
  kadirga2(c, x, y, s * (id === "bas" ? 1.08 : 1), t, dir, id === "bas" ? { hull: "#8a4a1a", band: "#d8a02c", n: 17 } : id === "mav" ? { hull: "#4a2c18", band: "#2f5a6a", n: 11 } : {});
}
// kızaktaki gövde: u 0-1 arasında omurga, kaburga, kaplama
function kizakta(c, x, y, s, id, u) {
  const k = s / 100, yk = id === "kal" ? 34 : id === "mav" ? 27 : 21; c.save(); c.translate(x, y); c.scale(k, k); const alt = q => 12 - Math.pow(Math.abs(q), 2.4) * 15, ust = q => -yk + 5 + Math.pow(Math.abs(q), 2) * -9;
  c.lineCap = "round"; for (let i = 0; i <= 12; i++) { const q = -0.94 + i * 0.157; if (i / 12 > k01(u / 0.45) + 0.02) break; ciz(c, "#b07a44", 3.4, [[q * 66, alt(q)], [q * 70, ust(q)]]); } c.strokeStyle = "#6a3f20"; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 14; i++) { const q = -1 + i / 7; c.lineTo(q * 68, alt(q)); } c.lineTo(76, -yk - 8); c.stroke();
  const kap = k01((u - 0.35) / 0.55); if (kap > 0) { c.save(); c.beginPath(); c.rect(-90, 16 - (yk + 30) * kap, 180, 90); c.clip(); c.fillStyle = id === "bas" ? "#9a5a24" : id === "mav" ? "#5a3a20" : "#8a5228"; c.beginPath(); for (let i = 0; i <= 14; i++) { const q = -1 + i / 7; c.lineTo(q * 68, alt(q)); } for (let i = 14; i >= 0; i--) { const q = -1 + i / 7; c.lineTo(q * 72, ust(q)); } c.fill(); c.strokeStyle = "rgba(40,18,6,.4)"; c.lineWidth = 1.2; for (let j = 1; j < 5; j++) { c.beginPath(); for (let i = 0; i <= 14; i++) { const q = -1 + i / 7; c.lineTo(q * 70, alt(q) + (ust(q) - alt(q)) * j / 5); } c.stroke(); } c.restore(); } if (u > 0.85) { ciz(c, "#5a3418", 3, [[4, -yk + 4], [4, -yk - 44]]); cokgen(c, "#c0212e", [[4, -yk - 44], [-12, -yk - 40], [4, -yk - 35]]); } c.restore();
}

let ARKA = null;
function arka(s, n) {
  const K = s + n; if (ARKA && ARKA.K === K) return ARKA.cv; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"), kis = s === "kis"; c.scale(3, 3);
  kut(c, dusey(c, kis ? ["#8ea2ba", "#dfe5e8"] : ["#78b4d8", "#fbe6c0"], 0, 84), 0, 0, W, 90); for (const [x, y, r] of [[90, 18, 22], [214, 28, 16], [330, 16, 24]]) for (const [a, b, q] of [[0, 0, 1], [-0.8, 3, 0.7], [0.8, 3, 0.65]]) oval(c, "rgba(255,252,244,.75)", x + a * r, y + b, r * q, r * q * 0.34);
  // karşı yaka: tepeler, evler, üç selatin camisi
  c.fillStyle = kis ? "#b8c4cc" : "#8aa088"; c.beginPath(); c.moveTo(0, 90); c.lineTo(0, 66); c.bezierCurveTo(60, 48, 110, 62, 160, 56); c.bezierCurveTo(220, 46, 270, 64, 312, 76); c.lineTo(326, 90); c.fill(); for (let i = 0; i < 46; i++) { const x = has(i) * 304, y = 72 + has(i + 40) * 12; kut(c, ["#e8d4b4", "#d8b890", "#e4c8a4"][i % 3], x, y, 8, 7); cokgen(c, kis ? "#f2f6f8" : "#a8503a", [[x - 1, y], [x + 4, y - 4], [x + 9, y]]); }
  const cami = (x, y, r, m) => { c.fillStyle = kis ? "#dfe6ea" : "#5e7488"; kut(c, "#cbb898", x - r * 1.5, y - r * 0.5, r * 3, r * 0.9); for (const [d, q] of [[-r, 0.55], [r, 0.55], [0, 1]]) { c.fillStyle = kis ? "#eef2f5" : "#6a8096"; c.beginPath(); c.arc(x + d, y - r * 0.5, r * q, Math.PI, 0); c.fill(); } ciz(c, "#e8c05a", 1, [[x, y - r * 1.5], [x, y - r * 1.85]]); for (const d of m) { ciz(c, "#d8c8a8", 1.7, [[x + d * r, y + r * 0.3], [x + d * r, y - r * 1.9]]); cokgen(c, "#54687a", [[x + d * r - 1.4, y - r * 1.9], [x + d * r, y - r * 2.6], [x + d * r + 1.4, y - r * 1.9]]); } }; cami(70, 64, 10, [-1.8, 1.8]); cami(168, 62, 14, [-1.9, -1.4, 1.4, 1.9]); cami(256, 70, 10, [-1.7, 1.7]);
  // su
  kut(c, dusey(c, kis ? ["#8fa8b6", "#4c6d80"] : ["#8cc4cc", "#2f7690"], 86, 176), 0, 87, W, 90); kut(c, "rgba(70,40,20,.25)", 0, 86, 322, 1.6); for (let i = 0; i < 60; i++) ciz(c, "rgba(255,255,255,.16)", 0.9, [[has(i) * W, 92 + has(i + 7) * 76], [has(i) * W + 6 + has(i + 3) * 12, 92 + has(i + 7) * 76]]);
  // zincir kuleleri
  for (const [x, y, k] of [[326, 98, 0.8], [394, 156, 1.2]]) { kutu(c, "#a08a6c", x - 9 * k, y - 26 * k, 18 * k, 30 * k, 2); kutu(c, "#c8b08a", x - 9 * k, y - 26 * k, 8 * k, 30 * k, 2); for (let i = 0; i < 3; i++) kut(c, "#b89c74", x - 9 * k + i * 6.6 * k, y - 31 * k, 4.6 * k, 6 * k); kutu(c, "#3a2416", x - 2.4 * k, y - 18 * k, 4.8 * k, 8 * k, 2); oval(c, "#7a6448", x, y + 4 * k, 13 * k, 3.4 * k); }
  // kıyı: rıhtım, kum, kızak yolları
  kut(c, "#6a4a30", 0, 170, W, 7); kut(c, dusey(c, kis ? ["#dfe5ea", "#b8bfc8"] : ["#d8bc8a", "#a67e4c"], 176, 300), 0, 176, W, 124); for (let i = 0; i < 80; i++) oval(c, kis ? "rgba(255,255,255,.6)" : "rgba(100,60,24,.18)", has(i) * W, 180 + has(i + 9) * 118, 2 + has(i + 5) * 3, 1); for (let i = 0; i < 24; i++) oval(c, "#c8904c", 80 + has(i * 2) * 240, 212 + has(i * 5) * 14, 2.6, 0.8, has(i) * 3);
  for (const [x, y] of yerler(n)) { cokgen(c, "rgba(60,30,12,.28)", [[x - 33, y + 7], [x + 33, y + 7], [x + 24, 172], [x - 24, 172]]); for (const d of [-1, 1]) ciz(c, "#7a4e2a", 3.4, [[x + d * 24, y + 5], [x + d * 17, 167]]); for (let i = 0; i < 4; i++) { const u = i / 4, Y = y + 4 - u * (y - 174); ciz(c, "#8f6034", 2.4, [[x - 27 + u * 8, Y], [x + 27 - u * 8, Y]]); } }
  // tezgâh
  kutu(c, "rgba(50,24,8,.3)", 62, 282, 324, 14, 4); kutu(c, "#8a5228", 60, 274, 328, 14, 3); kutu(c, "#b87a42", 60, 272, 328, 6, 3); for (const x of [72, 376]) kut(c, "#6a3a1a", x - 4, 286, 8, 14);
  ARKA = { K, cv }; return cv;
}
function ad(c, yz, x, y, o = {}) { let f = o.f || 11; const yaz = () => { c.font = `700 ${f}px Mulish, system-ui, sans-serif`; }; yaz(); if (o.en) while (f > 7 && c.measureText(yz).width + 13 > o.en) { f -= 0.5; yaz(); } const w = c.measureText(yz).width + 13; x = clamp(x, w / 2 + U.m.sol + 3, U.m.sag - w / 2 - 3); if (o.on) kutu(c, "#ffe08a", x - w / 2 - 1.5, y - 9, w + 3, 18, 9); kutu(c, o.bg || "rgba(44,8,18,.88)", x - w / 2, y - 7.4, w, 14.8, 7.4); c.fillStyle = o.r || "#fff0d0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, x, y + 0.8); }
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const zincirde = (x, y) => x > 306 && y > 62 && y < 178;
const kizakAt = (g, x, y) => { const p = liman(g), n = slipways(g, p), q = ensurePad(g).yard.filter(o => o.p === p).length; if (y < 168 || y > 246) return null; const Y = yerler(n); let b = null, m = 60; Y.forEach(([a, d], i) => { const r = Math.hypot(x - a, (y - d + 8) * 1.2); if (r < m) { m = r; b = i; } }); return b == null ? null : { i: b, dolu: q >= n, x: Y[Math.min(q, n - 1)][0], y: Y[Math.min(q, n - 1)][1] }; };

export function tersaneCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), p = liman(g), P = ensurePad(g), D = ensureDn(g), s = seasonOf(g.m).id, az = azHareket(), n = slipways(g, p), Y = yerler(n), Q = P.yard.filter(o => o.p === p), o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o, gec = k => (now - (U.at[k] || -9e9)) / 1000, altin = g.c[g.player].gold, acik = cruiseSeason(g); if (az) t = 1.3; U.m = { s: o, ox, oy, g, ac, sol: Math.max(0, -ox / o), sag: Math.min(W, (w - ox) / o) };
  const E = U.el, sm = E && E.mov ? E.model : null, sf = E && E.mov ? E.filo : null; c.save(); c.translate(ox, oy); c.scale(o, o); zeminBas(c, arka(s, n), W, H);
  // biten gemi kızaktan suya iner
  if (U.son && U.son.g === g && U.son.p === p) U.son.L.forEach((q, i) => { if (!P.yard.includes(q)) { U.in.push({ t: now, id: q.id, x: (U.son.Y[i] || Y[0])[0], y: (U.son.Y[i] || Y[0])[1] }); sound("pour"); } }); U.son = { g, p, L: Q.slice(), Y };
  // zincir ve Akdeniz yolu
  const hz = sf && zincirde(E.x, E.y); if (acik) { isik(c, ZINCIR[0], ZINCIR[1], 46, "255,236,170", hz ? 0.8 : sf ? 0.55 : 0.22 + 0.08 * Math.sin(t * 2)); if (demirli(g, p).some(f => f.n >= 20) && !P.cruise) for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1, x = 300 + u * 60, y = 130 - u * 8; c.globalAlpha = Math.sin(u * Math.PI) * 0.8; ciz(c, "#fff0b8", 2.6, [[x - 4, y - 5], [x + 2, y], [x - 4, y + 5]]); c.globalAlpha = 1; } }
  { const sark = acik ? 1 : 0; for (let i = 0; i <= 15; i++) { const u = i / 15, x = 328 + u * 60, y = 92 + u * 56 + Math.sin(u * Math.PI) * (sark ? 24 : 8) + Math.sin(t * 1.6 + i) * 0.8; if (sark && u > 0.16 && u < 0.84) continue; c.strokeStyle = i % 2 ? "#4a4038" : "#7a6c5c"; c.lineWidth = 1.7; c.beginPath(); c.ellipse(x, y, 3.2, 1.9, 0.75, 0, TAU); c.stroke(); if (!sark && i % 5 === 2) kutu(c, "#7a4a24", x - 6, y + 1, 12, 4.4, 2); } }
  ad(c, acik ? _t("Akdeniz") : _t("Zincir kapalı"), 350, 88, { f: 10, on: hz });
  if (P.cruise) { const x = 352 + Math.sin(t * 0.3) * 4; gemiCiz(c, x, 116, 24, t, "kad", 1); gemiCiz(c, x - 20, 124, 28, t + 2, "kad", 1); ad(c, _t`${P.cruise.f.n} gemi · ${P.cruise.left} ay`, 338, 142, { f: 10 }); }
  // demirdeki donanmalar
  const F = demirli(g, p); U.fil = {}; F.forEach((f, i) => { let [x, y] = DEMIR[i]; x += Math.sin(t * 0.4 + i * 2) * 3; const S = clamp(50 + f.n * 0.28, 56, 96); if (sf === f.id) { x = E.x; y = E.y + 12; } U.fil[f.id] = [x, y, S]; const yan = Math.min(3, Math.floor(f.n / 40)), gv = f.gov == null ? 90 : f.gov; for (let k = yan; k >= 1; k--) gemiCiz(c, x - 22 * k + 8, y - 6 * k + 1, S * 0.62, t + k * 1.7, "kad", 1); const bas = f.mix && (f.mix.kal || 0) > 0.12 ? "kal" : f.mix && (f.mix.bas || 0) > 0.02 ? "bas" : f.mix && (f.mix.mav || 0) > 0.15 ? "mav" : "kad"; gemiCiz(c, x, y, S, t + i, bas, 1); if (gv < 50) for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; oval(c, `rgba(70,60,56,${0.35 * (1 - u)})`, x - 8 + k * 9, y - 12 - u * 26, 4 + u * 6); } if (gec("kalafat") < 2.4) for (let k = 0; k < 6; k++) { const u = k01(gec("kalafat") / 1.8 - k * 0.08); if (u > 0 && u < 1) yildiz(c, x - 30 + k * 12, y - 4 - u * 22, 4 * (1 - u), t * 3 + k, "#ffe27a"); } ad(c, _t`${sayi(f.n)} gemi`, x, y + 22, { f: 11, on: sf === f.id }); });
  if (!F.length && !P.cruise) ad(c, _t("Limanda gemi yok"), 170, 136, { f: 11 });
  if (U.git) { const u = (now - U.git.t) / 1800; if (u > 1) U.git = null; else { c.globalAlpha = 1 - k01((u - 0.7) / 0.3); gemiCiz(c, U.git.x + (384 - U.git.x) * u, U.git.y + (112 - U.git.y) * u, 70 - 40 * u, t * 1.6, "kad", 1); c.globalAlpha = 1; } }
  U.in = U.in.filter(q => now - q.t < 2600); for (const q of U.in) { const u = k01((now - q.t) / 1900), k = u * u, y = q.y + (146 - q.y) * k; gemiCiz(c, q.x + 10 * k, y, 60 - 8 * k, t, q.id, 1); if (u > 0.45) for (let i = 0; i < 9; i++) { const v = k01((now - q.t - 900 - i * 40) / 900); if (v > 0 && v < 1) oval(c, "rgba(240,252,255,.85)", q.x + (i - 4) * 8 * (1 + v), 166 - Math.sin(v * Math.PI) * (18 + has(i) * 16), 2.6 * (1 - v) + 1); } }
  // kızaklar
  const yl = cekicVar(g), hk = sm ? kizakAt(g, E.x, E.y) : null; Y.forEach(([x, y], i) => { const q = Q[i], bos = !q; if (bos) { if (sm && i === Q.length) isik(c, x, y - 8, 40, "255,232,140", hk ? 0.85 : 0.45 + 0.15 * Math.sin(t * 5)); if (sm && i === Q.length && hk) { c.globalAlpha = 0.6; kizakta(c, x, y, 58, sm, 1); c.globalAlpha = 1; } return; }
    const u = 1 - q.left / q.tot, par = q === yl; if (par) isik(c, x, y - 8, 42, "255,232,140", 0.4 + 0.2 * Math.sin(t * 5)); for (const d of [-20, 0, 20]) cokgen(c, "#6a4020", [[x + d - 4, y + 7], [x + d, y - 1], [x + d + 4, y + 7]]); kizakta(c, x, y, n > 4 ? 50 : 58, q.id, 0.12 + u * 0.88); const v = (t * 1.5 + i * 0.4) % 1, dn = D.ted < 8; if (!dn) { person(c, x + (i % 2 ? -25 : 25), y + 9, 25, { act: "talk", t: t * 1.8 + i, seed: i * 5 + 2, dir: i % 2 ? 1 : -1, robe: ["#8a5a2a", "#4a6a5a", "#7a3a3a", "#3a5a7a"][i % 4], hat: "takke", hatColor: "#e8dcc0", kal: 1 }); if (v < 0.25 && !az) for (let k = 0; k < 4; k++) oval(c, "#ffdf7a", x + (i % 2 ? -14 : 14) + Math.cos(k * 1.7 + i) * v * 34, y - 6 - Math.sin(k * 1.3 + 0.6) * v * 26, 1.2); }
    if (!dn || !i) ad(c, dn ? _t("Kereste yok") : _t`${q.left} ay`, dn ? 200 : x, dn ? Y[Math.min(n, 4) - 1][1] + 15 : y + 14, { f: dn ? 12 : 10, bg: dn ? "rgba(150,30,30,.95)" : undefined }); if (par) { const z = Math.sin(t * 3) * 2; yildiz(c, x, y - 34 + z, 10, t * 0.8, "#8a4a10"); yildiz(c, x, y - 34 + z, 8.4, t * 0.8, "#ffdf5a"); } });
  { const a = gec("cekic"), q = U.cek; if (a < 1.2 && q) { const r = -0.9 + Math.abs(Math.sin(a * 8)) * 1.3; c.save(); c.translate(q[0] + 16, q[1] - 14); c.rotate(r); ciz(c, "#8a5a30", 4, [[0, 0], [0, -24]]); kutu(c, "#6a6e76", -9, -33, 18, 10, 2); c.restore(); for (let i = 0; i < 10; i++) { const b = i / 10 * TAU, R = 6 + (a % 0.4) * 60; oval(c, "#ffdf7a", q[0] + Math.cos(b) * R, q[1] - 12 + Math.sin(b) * R * 0.7, 1.8 * (1 - (a % 0.4) / 0.4)); } } }
  // kereste yığını ve zift kazanı
  const kn = Math.round(D.ted / 100 * 9), kO = D.ted < 80 && monthIdx(g) - (D.kerAt ?? -99) >= 6 && altin >= scaledCost(g, 7), zO = avgGov(g) < 85 && monthIdx(g) - (D.kalAt ?? -99) >= 12 && altin >= scaledCost(g, 6) && F.length; if (kO) isik(c, KERESTE[0], KERESTE[1] - 6, 34, "255,226,140", 0.35 + 0.2 * Math.sin(t * 3)); oval(c, "rgba(40,18,8,.28)", KERESTE[0], KERESTE[1] + 8, 28, 5); for (let i = 0; i < kn; i++) { const r = i < 4 ? 0 : i < 7 ? 1 : 2, k = i - [0, 4, 7][r], x = KERESTE[0] - 18 + r * 5.5 + k * 11.4, y = KERESTE[1] + 3 - r * 9.4 - (gec("kereste") < 0.9 ? (1 - k01(gec("kereste") / 0.6 - i * 0.05)) * 60 : 0); oval(c, "#7a4a24", x, y, 5.8); oval(c, "#d8a868", x, y, 4.5); oval(c, "#b07a40", x, y, 2.4); oval(c, "#d8a868", x, y, 1.2); }
  if (!kn) ad(c, _t("Ambar boş"), KERESTE[0], KERESTE[1], { f: 10 }); { const [x, y] = KAZAN; isik(c, x, y + 4, zO ? 38 : 24, "255,150,60", (zO ? 0.6 : 0.35) + 0.12 * Math.sin(t * 7)); for (const d of [-8, 0, 8]) cokgen(c, d ? "#f08a2a" : "#ffd060", [[x + d - 5, y + 9], [x + d + Math.sin(t * 9 + d) * 2, y - 3], [x + d + 5, y + 9]]); ciz(c, "#4a2a14", 3, [[x - 12, y + 10], [x + 12, y + 7]]); oval(c, "#24201e", x, y - 5, 15, 11); oval(c, "#3a3430", x, y - 13, 15, 4.4); oval(c, "#0e0a08", x, y - 13, 12, 3); for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i / 4) % 1; oval(c, `rgba(60,54,52,${0.4 * (1 - u)})`, x + Math.sin(u * 5 + i) * 5, y - 18 - u * 34, 3 + u * 6); } }
  // tezgâhtaki modeller
  for (const S of SHIPS) { const [x, y] = TEZ[S.id], lk = shipLock(g, S.id), cost = shipOrderCost(g, p, S.id), yok = lk || altin < cost || Q.length >= n; if (sm !== S.id) { c.globalAlpha = yok ? 0.45 : 1; gemiCiz(c, x - 2, y - 5, S.id === "kal" ? 31 : 35, 1.3, S.id, 1); c.globalAlpha = 1; } ad(c, lk ? S.n() : `${S.n()} · ${sayi(cost)}`, x, 289, { f: 10, en: 77, r: lk ? "#b8a48c" : altin < cost ? "#ff9a8a" : "#ffe6a8" }); if (lk) { kutu(c, "#e0b050", x - 6, y - 13, 12, 10, 2); c.strokeStyle = "#e0b050"; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y - 13, 4, Math.PI, 0); c.stroke(); } }
  person(c, KAPTAN[0], KAPTAN[1], 58, { act: "talk", t, seed: 11, dir: 1, robe: "#2f4a7a", trim: "#e8c05a", sash: "#b8323a", hat: "kavuk", beard: "#4a3a30", beardLen: 1, kal: 1 });
  if (!U.ogr && !E && Q.length < n) { const S = SHIPS.find(q => !shipLock(g, q.id) && altin >= shipOrderCost(g, p, q.id)); if (S) { const [ax, ay] = TEZ[S.id], [bx, by] = Y[Q.length], u = (t * 0.35) % 1, k = k01(u * 1.3), x = ax + (bx - ax) * k, y = ay - 6 + (by - ay) * k; c.globalAlpha = Math.sin(u * Math.PI); oval(c, "#fff6e0", x + 5, y + 8, 6, 7, -0.4); ciz(c, "#fff6e0", 5, [[x + 1, y + 5], [x - 3, y - 6]]); oval(c, "rgba(255,230,150,.5)", x - 3, y - 7, 8); c.globalAlpha = 1; } }
  if (sm) { oval(c, "rgba(40,18,8,.25)", E.x, E.y + 16, 22, 4); gemiCiz(c, E.x, E.y, 58, t, sm, 1); }
  if (s === "kis" && !az) for (let i = 0; i < 36; i++) { const u = (t * (0.07 + has(i) * 0.05) + has(i * 3)) % 1; oval(c, "rgba(255,255,255,.9)", (has(i * 5) * 430 + Math.sin(t + i) * 9 - u * 24 + 400) % 400, u * 300, 1 + has(i + 2) * 1.4); }
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, clamp(Z.x, U.m.sol + 16, U.m.sag - 16), Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.tn) { cv.dataset.tn = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e), model = y > 250 ? Object.keys(TEZ).find(k => Math.abs(x - TEZ[k][0]) < 38) : null, fl = !model && Object.entries(U.fil).find(([, [X, Y, S]]) => Math.abs(x - X) < S * 0.6 && y > Y - S * 0.7 && y < Y + 32); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, model, filo: fl ? +fl[0] : null }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if ((E.model || E.filo != null) && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { if (E.model && shipLock(U.m.g, E.model)) { U.el = null; return dokun(E.x0, E.y0, E.model); } E.mov = 1; U.ogr = 1; sound(E.model ? "wood" : "pour"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { g: G, ac: B } = U.m; if (!E.mov) return dokun(x, y, E.model, E.filo); if (E.model) { const k = kizakAt(G, x, y); if (k) return B("tn-ver", "yap:" + E.model); return sound("wood"); } if (zincirde(x, y)) { if (!cruiseSeason(G)) { sound("clang"); return de(300, 90, _t("Zincir Nisan'da açılır, hünkârım.")); } return B("tn-ver", "sefer:" + E.filo); } sound("pour"); }); }
}
function dokun(x, y, model, filo) {
  const { g, ac } = U.m, p = liman(g), P = ensurePad(g), D = ensureDn(g), now = performance.now(); if (model) { const l = shipLock(g, model); sound(l ? "wood" : "tap"); return de(TEZ[model][0], 226, l ? _t("Bunu yapmayı henüz bilmiyoruz.") : _t`${SHIP[model].batch} gemi, ${shipMonths(g, model)} ay sürer`); }
  if (Math.hypot(x - KERESTE[0], y - KERESTE[1] + 4) < 30) return ac("tn-ver", "kereste"); if (Math.hypot(x - KAZAN[0], y - KAZAN[1] + 4) < 26) return ac("tn-ver", "kalafat");
  if (Math.hypot(x - KAPTAN[0], (y - KAPTAN[1] + 28) * 0.7) < 24) return de(KAPTAN[0] + 2, 228, avgGov(g) < 55 ? _t("Gemiler su alıyor, hünkârım. Kazana bir emir!") : D.ted < 25 ? _t("Kereste bitiyor. Yığına bir bakın.") : D.kur < 45 ? _t("Kürek sıraları boş, hünkârım.") : cruiseSeason(g) && !P.cruise && demirli(g, p).some(f => f.n >= 20) ? _t("Rüzgâr uygun! Donanmayı zincire doğru çekin.") : P.yard.filter(o => o.p === p).length < slipways(g, p) ? _t("Boş kızak yas tutar, hünkârım.") : _t("Tersane arı kovanı gibi, hünkârım!"));
  if (y > 168 && y < 246) { const Y = yerler(slipways(g, p)), i = Y.findIndex(([a, b]) => Math.abs(x - a) < 33 && y > b - 28 && y < b + 22), q = P.yard.filter(o => o.p === p)[i]; if (q) { U.cek = Y[i]; U.at.cekic = now; sound("wood2"); titre(18); if (cekicVar(g) === q) return ac("tn-ver", "cekic:" + P.yard.indexOf(q)); return; } }
  if (filo != null) { const f = g.fleets.find(q => q.id === filo); if (f) { sound("pour"); const X = U.fil[filo]; return de(X[0], X[1] - 40, f.n < 20 ? _t("Sefere en az yirmi gemi ister.") : cruiseSeason(g) ? _t("Zinciri aç, denizi göreyim!") : _t("Kışı limanda geçiriyoruz.")); } } if (zincirde(x, y)) { sound("clang"); return de(300, 88, cruiseSeason(g) ? _t("Donanmayı buraya çek: Akdeniz seferi üç ay sürer.") : _t("Zincir Nisan'da açılır, hünkârım.")); } if (y > 88 && y < 170) sound("pour");
}

// ============================================================ sağ taraf
export function tersaneSayfa(g) {
  const p = liman(g), P = ensurePad(g), D = ensureDn(g), L = tersaneler(g), gold = g.c[g.player].gold, ay = monthIdx(g), av = Math.round(avgGov(g)), k1 = 12 - (ay - (D.kalAt ?? -99)), k2 = 6 - (ay - (D.kerAt ?? -99)), F = g.fleets.filter(f => f.o === g.player), kap = g.court.kaptan, cs = P.cruise, son = P.lastCruise, cc = cruiseCost(g), hz = !cs && cruiseSeason(g) ? demirli(g, p).find(f => f.n >= 20 && !(f.carry && f.carry.length)) : null;
  const cub = (s, ad, v, dug) => `<div class="al-o${v < 35 ? " az" : ""}">${simgeSvg(s)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i>${dug || ""}</div>`, d = (arg, s, ad, u, kap, ana) => `<button type="button" class="al-d${ana ? " ana" : ""}" data-rw="tn-ver" data-arg="${arg}"${kap ? " disabled" : ""}>${simgeSvg(s)}<b>${esc(ad)}</b>${u != null ? `<u>${sayi(u)}</u>` : ""}</button>`;
  return `<div class="im al tn"><div class="im-l"><canvas id="ts-cv" aria-label="${esc(_t("Tersâne-i Amire"))}"></canvas></div><div class="im-r">
    ${L.length > 1 ? `<div class="tn-l" role="group" aria-label="${esc(_t("Tersaneler"))}">${L.map(q => `<button type="button" class="${q === p ? "on" : ""}" aria-pressed="${q === p}" data-rw="tn-ver" data-arg="git:${q}">${esc(PROV[q].name)}</button>`).join("")}</div>` : ""}
    <div class="al-k" data-bl="${esc(_t("Gemiler"))}" data-bi="gemi"><b class="al-b">${esc(_t`${sayi(fleetTotal(g, g.player) + (cs ? cs.f.n : 0))} gemi`)}${PASHAS[kap] ? ` <small>${esc(PASHAS[kap].short)}</small>` : ""}</b>
      ${cub("gemi", _t("Gövdeler"), av)}${cub("agac", _t("Kereste"), D.ted)}${cub("kos", _t("Kürekçi"), D.kur)}
      <div class="al-ds">${d("kalafat", "kazan", k1 > 0 ? _t`${k1} ay sonra` : _t("Kalafatla"), scaledCost(g, 6), k1 > 0 || av >= 85 || gold < scaledCost(g, 6), av < 55)}${d("kereste", "agac", k2 > 0 ? _t`${k2} ay sonra` : _t("Kereste al"), scaledCost(g, 7), k2 > 0 || D.ted >= 80 || gold < scaledCost(g, 7), D.ted < 25)}</div></div>
    <div class="al-k" data-bl="${esc(_t("Kürekçi"))}" data-bi="ayak"><b class="al-b">${esc(_t("Küreğe kim otursun?"))}</b><div class="nd-d" role="group" aria-label="${esc(_t("Kürekçi"))}">${[["esir", "kilit", _t("Esir")], ["mahkum", "terazi", _t("Suçlu")], ["ucretli", "kese", _t("Ücretli")]].map(([k, s, a]) => `<button type="button" class="${D.us === k ? "on" : ""}" aria-pressed="${D.us === k}" title="${esc(KUR[k].d())}" data-rw="tn-ver" data-arg="kur:${k}">${simgeSvg(s)}<b>${esc(a)}</b></button>`).join("")}</div></div>
    <div class="al-k" data-bl="${esc(_t("Sefer"))}" data-bi="harita"><b class="al-b">${esc(_t("Akdeniz seferi"))}</b>${cs ? `<p class="cz-r">${esc(_t`${cs.f.n} gemi denizde · ${cs.left} ay kaldı`)}</p>` : ""}${cs || son ? `<div class="ey-s">${simgeSvg("kese")}<span>${esc(_t("Ganimet"))}</span><u>${sayi((cs || son).loot)}</u></div><div class="ey-s">${simgeSvg("gemi")}<span>${esc(_t("Esir gemi"))}</span><u>${(cs || son).took}</u></div>` : ""}${cs ? "" : hz ? `<div class="al-ds">${d("sefer:" + hz.id, "gemi", _t("Denize aç"), cc, gold < cc, 1)}</div>` : `<p class="cz-r">${esc(cruiseSeason(g) ? _t("Limanda yirmi gemi gerek.") : _t("Zincir Nisan'da açılır."))}</p>`}</div>
    ${F.length ? `<div class="al-k" data-bl="${esc(_t("Sefer"))}" data-bi="gemi"><b class="al-b">${esc(_t("Donanmalar"))}</b>${F.map(f => `<div class="ey-s">${simgeSvg("gemi")}<span>${esc(PROV[f.p].name)}</span><u>${f.n}</u></div>`).join("")}</div>` : ""}
    <div class="al-k"><div class="al-ds"><button type="button" class="al-d ey-df" data-rw="fleet-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
  </div></div>`;
}
export const tersaneTut = () => !!(U.el && U.el.mov);
export const tersaneBirak = () => { U.el = null; U.soz = null; };
export const tersaneGit = p => { U.p = p; U.son = null; U.in = []; };
export const tersaneLiman = g => liman(g);
export function tersaneOldu(k, id) { U.at[k] = performance.now(); if (k === "sefer") { const X = U.fil[id] || [200, 140]; U.git = { t: performance.now(), x: U.el ? U.el.x : X[0], y: X[1] }; } }
window.__tn = { U, TEZ, KERESTE, KAZAN, KAPTAN, ZINCIR, yerler };
