// filmacilis.js (2.71): biten büyük eserlerin açılış filmleri, birinci yarı: kubbenin kilit taşı, suyun şehre gelişi.
// (kızak, top dökümü ve kapılar filmacilis2.js'te.) Kareler filmkit tezgâhında 1200 × 800 çizilir; basla: oyuncu düğmeye bastı.
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, kirp, gok, selvi, agac, tasDuvar, kubbe } from "./mimari.js";
import { mvs, KIR, karsiKiyi, deniz, bayir, bulutlar, sirt } from "./acikart.js";
import { FW, FH, TAU, F, BOY, sahne, mevsimi, arasi, orta, atliYuru, halktan, elKaldir, pof, TAKIM } from "./filmkit.js";
import { derin } from "./derin.js";
import { daglar } from "./filmalay.js";
import { selimiye, iskele, suKemeri, cesme, cesmeOn } from "./eserart.js";
import { selatin, cami } from "./cami.js";
import { sokakEv, ev } from "./evler.js";
import { person, birds } from "./life.js";
import { guvercin } from "./hayvanart.js";
import { siradan } from "./atcins.js";
import { padisahFigur } from "./sehzadeler.js";
import { k01 } from "./canli.js";
import { testi } from "./ambarart.js";

const cok = (c, f, L, k, lw) => cokgen(c, f, L, k, lw);
const parla = (c, x, y, r, rgb, a) => { if (a <= 0.004) return; c.save(); c.globalCompositeOperation = "lighter"; isik(c, x, y, r, rgb, a); c.restore(); };
const golge = (c, x, y, S, a = 0.3) => oval(c, `rgba(24,14,8,${a})`, x + S * 0.03, y, S * 0.2, S * 0.034);
export const USTA = [
  { robe: "#8a6a42", sash: "#a8323c", inner: "#e6d8b8", hat: "takke", hatColor: "#b8442e", biyik: "#2a1a10", beard: null, kilik: "onluk", skin: "#cf9468" },
  { robe: "#5a6a4a", sash: "#d8b050", inner: "#e6d8b8", hat: "sarik", beard: "#3a2414", beardLen: 0.4, skin: "#b97e56" },
  { robe: "#4a6076", sash: "#c98a3a", inner: "#e6d8b8", hat: "takke", hatColor: "#e2d6b8", biyik: "#4a3018", beard: null, kilik: "onluk", skin: "#dfac86" },
  { robe: "#7a4a3a", sash: "#d8c08a", inner: "#e6d8b8", hat: "sarik", beard: "#1e140e", beardLen: 0.3, skin: "#c98f66" }];
export const MIMAR = { robe: "#2f4a5e", trim: "#c9a24a", inner: "#efe3c8", sash: "#b8862e", hat: "sarik", rank: "alim", beard: "#d8d0c2", beardLen: 1, skin: "#d9a680", seed: 5 };
// saltanat alayı: padişah, iki yanında birer ağa (yakın işaret için el kaldırır)
export function sultanVe(c, x, y, m, t, d, el, o = {}) {
  const S = BOY * m; for (const [dx, dy, L] of [[-0.95, -0.12, { robe: "#3a4f86", trim: "#d8b050", inner: "#efe3c8", sash: "#a8323c", hat: "mucevveze", rank: "aga", beard: "#2a1a10", beardLen: 0.5, skin: "#c98f66", seed: 3 }], [-1.75, 0.02, { robe: "#8a2a34", trim: "#d8b050", inner: "#efe3c8", sash: "#e8c050", hat: "kulah", hatColor: "#c9a24a", rank: "aga", beard: null, biyik: "#2a1a10", skin: "#dba67e", seed: 8 }]]) if (!o.yalniz && (!o.tek || dy < 0)) { const X = x + d * dx * m, Y = y + dy * m; golge(c, X, Y, S); person(c, X, Y, S * 0.98, { ...L, act: "stand", dir: d, t: t + dx, armTo: [0.035, -0.5], backTo: [-0.03, -0.495], arka: o.arka }); }
  golge(c, x, y, S); person(c, x, y, S, { ...padisahFigur(), act: "stand", dir: d, t, kal: true, arka: o.arka, ...(el > 0 ? { armTo: [orta(0.1, 0.27, el), orta(-0.5, -0.92, el)] } : { armTo: [0.1, -0.49] }) });
}

// ============================================================ 1. Kubbenin tepesi: son taş
const KUB = derin(600, 372, 900, 1.1), KR = 15.6, KZ = 7.6, KM = 900 / KZ;                        // tepenin yanında, bir alt iskeleden bakış; kubbe 31 m
const egri = r => KR - Math.sqrt(Math.max(0, KR * KR - r * r)), KP = (r, a, y = 0) => KUB.P(r * Math.cos(a), y - egri(r), KZ - r * Math.sin(a));
const halka = (c, r, y = 0) => { c.beginPath(); for (let i = 0; i <= 72; i++) { const p = KP(r, i / 72 * TAU, y); i ? c.lineTo(...p) : c.moveTo(...p); } c.closePath(); };
const kubY = X => KUB.P(X, -egri(Math.abs(X)), KZ)[1];
function sehirAlti(c, s, edirne) {   // kubbenin tepesinden aşağıdaki şehir
  const kar = s === "kis", R = KIR[s]; gok(c, FW, 380, mvs(s), { bulut: 5, toh: edirne ? 4 : 2 });
  if (edirne) { daglar(c, s, -10, FW + 10, 376, 34, 3); kut(c, dusey(c, 372, 470, acik(R.orta, 0.3), R.cayir[0]), 0, 372, FW, 430); for (const [y, h, q] of [[392, 5, 0], [414, 10, 2]]) { c.strokeStyle = kar ? "#c3d2de" : "#8fb8c6"; c.lineWidth = h; c.beginPath(); for (let x = -20; x <= FW + 20; x += 40) c.lineTo(x, y + Math.sin(x * 0.006 + q) * 10); c.stroke(); } }
  else { karsiKiyi(c, s, -10, FW + 10, 384, 30, { toh: 5, cami: [[0.22, 1], [0.66, 0.8], [0.9, 0.7]] }); deniz(c, s, 0, FW, 382, 470, { n: 40, b: 0.5 }); for (const [x, y, k] of [[120, 404, 5], [1010, 398, 4], [1090, 420, 7], [300, 398, 4]]) { cok(c, "#f2e8d0", [[x, y - k * 3], [x + k * 1.6, y - k * 0.4], [x - k * 0.4, y - k * 0.4]]); oval(c, "#5a3a24", x, y, k * 1.6, k * 0.4); } }
  if (!edirne) kut(c, dusey(c, 424, 640, kar ? "#dfe6ec" : kat(R.cayir[0], "#c9b48e", 0.45), kar ? "#c3cdd8" : kat(R.cayir[1] || R.cayir[0], "#a88c62", 0.4)), 0, 424, FW, 380);
  // damlar: uzakta sık ve küçük, yakında iri; aralarında ağaç
  const D = ["#a9603f", "#b56c48", "#98533a", "#bd7a54"]; for (let j = 0; j < 9; j++) { const y = 430 + j * j * 4.4 + j * 6, k = 0.5 + j * 0.24, n = Math.round(FW / (34 * k)); for (let i = 0; i <= n; i++) { const X = (i + (j % 2) * 0.5 + (rs(i * 3 + j * 17) - 0.5) * 0.4) * FW / n, q = rs(i * 7 + j * 31), e = 15 * k * (0.8 + rs(i * 5 + j) * 0.5), h = 8 * k; if (q < 0.2) { if (q < 0.1) selvi(c, X, y, 26 * k, mvs(s), i); else agac(c, X, y, 24 * k, mvs(s), i + j); continue; } if (q > 0.965 && j < 6) { kubbe(c, X, y - 9 * k, 9 * k, { kasnak: 3 * k, kar, ince: 90 }); kut(c, "#d8ccb0", X - 9 * k, y - 6 * k, 18 * k, 9 * k); const mx = X + 13 * k; kut(c, "#e0d6bc", mx - 1.2 * k, y - 34 * k, 2.4 * k, 36 * k); cok(c, "#6d7886", [[mx - 1.8 * k, y - 34 * k], [mx + 1.8 * k, y - 34 * k], [mx, y - 42 * k]]); continue; } kut(c, ["#e6d8ba", "#d9c39a", "#c98f6a", "#d8d2c2"][Math.floor(q * 19) % 4], X - e, y - h * 0.8, e * 2, h * 1.3); for (let v = -1; v <= 1; v++) kut(c, "#4a3a34", X + v * e * 0.55 - k * 1.1, y - h * 0.35, k * 2.2, k * 3); const r = kar ? "#eef2f6" : D[Math.floor(q * 11) % 4]; cok(c, dusey(c, y - h * 2, y - h * 0.7, koyu(r, 0.1), acik(r, 0.1)), [[X - e * 1.16, y - h * 0.75], [X - e * 0.5, y - h * 2], [X + e * 0.5, y - h * 2], [X + e * 1.16, y - h * 0.75]]); cizgi(c, "rgba(60,24,14,.35)", k * 0.5, [X - e * 1.16, y - h * 0.72], [X + e * 1.16, y - h * 0.72]); } }
  kut(c, dusey(c, 372, 640, kar ? "rgba(232,238,246,.55)" : "rgba(240,232,212,.5)", "rgba(240,232,212,.06)"), 0, 372, FW, 270);
}
function kubbeUstu(c, s, id) {
  const kar = s === "kis", L = "#8b96a2"; sehirAlti(c, s, id === "selimiye");
  // kurşun örtü: halka halka levhalar, tepeye toplanan dikişler
  const HL = [6.6, 5.6, 4.7, 3.9, 3.2, 2.55, 2]; HL.forEach((r, i) => { halka(c, r); c.fillStyle = kar ? yatay(c, 0, FW, "#e6ecf2", [0.35, "#ffffff"], [1, "#b8c4d2"]) : yatay(c, 0, FW, acik(L, 0.18 - i * 0.012), [0.3, acik(L, 0.42)], [0.62, L], [1, koyu(L, 0.36)]); c.fill(); c.strokeStyle = kar ? "rgba(120,136,156,.4)" : "rgba(34,42,54,.55)"; c.lineWidth = 1.6; c.stroke(); });
  for (let i = 0; i < 44; i++) { const a = (i + 0.5) / 44 * TAU; for (let j = 0; j < HL.length - 1; j++) { if (Math.sin(a) < -0.3) continue; const q = a + (j % 2 ? TAU / 88 : 0), p = KP(HL[j], q), r = KP(HL[j + 1], q); cizgi(c, kar ? "rgba(120,136,156,.35)" : "rgba(30,38,50,.5)", 2.2, p, r); if (!kar) cizgi(c, "rgba(255,255,255,.22)", 1, [p[0] - 2, p[1]], [r[0] - 1.6, r[1]]); } }
  // tepede kurşunu bekleyen tuğla halkalar
  for (let j = 0; j < 7; j++) { const r = 1.98 - j * 0.2; halka(c, r); c.fillStyle = j % 2 ? "#b46a4a" : "#a85c40"; c.fill(); c.strokeStyle = "rgba(232,216,186,.75)"; c.lineWidth = 1.8; c.stroke(); for (let i = 0; i < 52; i++) { const a = (i + (j % 2) * 0.5) / 52 * TAU; cizgi(c, "rgba(232,216,186,.6)", 1.2, KP(r, a), KP(r - 0.2, a)); } }
  halka(c, 0.64); c.fillStyle = dusey(c, KP(0.64, -1.57)[1], KP(0.64, 1.57)[1], "#4a2a20", "#160c0a"); c.fill(); c.strokeStyle = "#e6d8ba"; c.lineWidth = 2.6; c.stroke();
  // ustaların bastığı kalaslar ve takozlar
  const kalas = (X0, X1, Z, r) => { const y = -egri((Math.abs(X0) + Math.abs(X1)) / 2) + 0.06; KUB.cok(c, r, [X0, y, Z + 0.15], [X1, y, Z + 0.15], [X1, y, Z - 0.15], [X0, y, Z - 0.15]); KUB.cok(c, koyu(r, 0.35), [X0, y, Z - 0.15], [X1, y, Z - 0.15], [X1, y - 0.07, Z - 0.15], [X0, y - 0.07, Z - 0.15]); };
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) kalas(d * 0.78, d * (3.2 - i * 0.24), KZ + 0.32 - i * 0.34, ["#c29a62", "#b58a52", "#caa56e"][i]);
  // alet edevat: harç teknesi, tuğla yığını, su testisi, halat kangalı
  { const [x, y] = KUB.P(-2.75, -egri(2.75), KZ - 0.95), m = 900 / (KZ - 0.95); oval(c, "rgba(20,14,10,.3)", x, y + 3, m * 0.4, m * 0.07); cok(c, dusey(c, y - m * 0.22, y, "#a8773f", "#6e4a26"), [[x - m * 0.42, y - m * 0.22], [x + m * 0.42, y - m * 0.22], [x + m * 0.33, y], [x - m * 0.33, y]]); oval(c, "#e8e0cc", x, y - m * 0.22, m * 0.4, m * 0.07); oval(c, "#f8f3e6", x - m * 0.08, y - m * 0.24, m * 0.22, m * 0.05); }
  { const [x, y] = KUB.P(2.55, -egri(2.55), KZ - 1.3), m = 900 / (KZ - 1.3); for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - (j > 2); i++) { const X = x - m * 0.36 + i * m * 0.2 + (j % 2) * m * 0.05, Y = y - j * m * 0.055; kut(c, koyu(["#b8704e", "#a85c40", "#c27c58"][(i + j) % 3], 0.06), X, Y - m * 0.05, m * 0.19, m * 0.046); } }
  { const [x, y] = KUB.P(-1.9, -egri(1.9), KZ - 2), m = 900 / (KZ - 2); for (let i = 0; i < 5; i++) { c.strokeStyle = i % 2 ? "#c9ad74" : "#b0935c"; c.lineWidth = m * 0.035; c.beginPath(); c.ellipse(x, y - i * m * 0.03, m * 0.2, m * 0.06, 0, 0, TAU); c.stroke(); } }
  if (kar) for (let i = 0; i < 30; i++) { const a = rs(i * 3) * TAU, r = 2.2 + rs(i * 7) * 3; const p = KP(r, a); oval(c, "rgba(255,255,255,.7)", p[0], p[1], 20 + rs(i) * 40, 4 + rs(i) * 6); }
}
// kilit taşı: y tabanının yüksekliği (m); göz hizasının altındaysa üstü, üstündeyse altı görünür
function kilit(c, x, y) {
  const R = 0.6, r = 0.52, h = 0.42, e = Y => (1.1 - Y) * KM / KZ, a = KUB.P(0, y + h, KZ)[1], b = KUB.P(0, y, KZ)[1], ru = R * KM, ra = r * KM, eu = Math.abs(e(y + h)) * R, eb = e(y) * r;
  c.fillStyle = yatay(c, x - ru, x + ru, "#d9ceb2", [0.3, "#fbf4e2"], [0.65, "#dfd3b6"], [1, "#a2967a"]); c.beginPath(); c.moveTo(x - ru, a); c.lineTo(x - ra, b); c.ellipse(x, b, ra, Math.max(1, Math.abs(eb)), 0, Math.PI, 0, true); c.lineTo(x + ru, a); c.ellipse(x, a, ru, Math.max(1, eu), 0, 0, Math.PI, true); c.fill(); if (eb < 0) { oval(c, "#a89c80", x, b, ra, -eb); } if (y + h < 1.1) { oval(c, "#fdf8ea", x, a, ru, eu); oval(c, "rgba(150,132,100,.5)", x, a, ru * 0.62, eu * 0.6); oval(c, "#fdf8ea", x, a, ru * 0.56, eu * 0.54); }
  for (const q of [-0.55, 0.1, 0.62]) cizgi(c, "rgba(120,104,76,.35)", 1.2, [x + q * ru, a + eu * 0.9], [x + q * ra, b + 1]); return a;
}
function kubbeYakin(c, w, h, t, id, basla, s) {
  const k = basla ? arasi(t, 0.05, 1.45) : 0, otur = basla && t > 1.5, u = t - 1.5, dik = w < h * 1.1, sars = otur && u < 0.2 ? Math.sin(u * 90) * 3 * (1 - u / 0.2) : 0;
  sahne(c, w, h, { x: 600, y: 330 + sars, ust: 0.44, yt: 78 + sars, z: dik ? 1.02 : 1.05, zEn: 1.05 }, "kubbeust" + id + s, c => kubbeUstu(c, s, id), c => {
    const Y0 = orta(1.3, -0.35, k), sal = basla ? Math.sin(t * 2.3) * 3 * (1 - k) : Math.sin(t * 1.4) * 5, x = 600 + sal, tepe = KUB.P(0, 3.32, KZ); birds(c, 160 + t * 22, 170, 5, 9, t);
    // çatal direk: arkadaki ayak, iki ön ayak, tepede makara
    const ayak = (X, Z, r, e) => { const a = KUB.P(X, -egri(Math.abs(X)), Z); cizgi(c, "#4e3018", e + 2.4, a, tepe); cizgi(c, r, e, a, tepe); cizgi(c, "rgba(255,226,170,.35)", e * 0.25, [a[0] - e * 0.25, a[1]], [tepe[0] - e * 0.25, tepe[1]]); };
    ayak(0.46, 9.05, "#7a5230", 8); ayak(-1.62, KZ + 0.5, "#a87a46", 12); ayak(1.62, KZ + 0.5, "#a87a46", 12); { const a = KUB.P(-1.02, 1.24, KZ + 0.5), b = KUB.P(1.02, 1.24, KZ + 0.5); cizgi(c, "#5a3a1e", 9, [a[0] - 14, a[1]], [b[0] + 14, b[1]]); cizgi(c, "#a87a46", 6.4, [a[0] - 14, a[1]], [b[0] + 14, b[1]]); }
    c.strokeStyle = "#d8bf88"; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 4; i++) { c.moveTo(tepe[0] - 14, tepe[1] + 4 + i * 5); c.lineTo(tepe[0] + 14, tepe[1] + 1 + i * 5); } c.stroke();
    // bocurgat: sağda iki ayak üstünde silindir, çeviren usta
    const bx = 802, Yb = kubY(1.72) + 6, don = k * 14; for (const d of [-1, 1]) { cok(c, "#7a5230", [[bx + d * 38 - 6, Yb + 4], [bx + d * 38 + 6, Yb + 4], [bx + d * 34 + 5, Yb - 96], [bx + d * 34 - 5, Yb - 96]]); cizgi(c, "#5a3a1e", 5, [bx + d * 38 - 16, Yb + 4], [bx + d * 36, Yb - 50]); } const sy = Yb - 84;
    cizgi(c, "#cdb27a", 3.2, [tepe[0] + 9, tepe[1] + 26], [bx - 8, sy - 6]);
    kut(c, dusey(c, sy - 13, sy + 13, "#c89a60", [0.4, "#a8773f"], [1, "#5e3c1e"]), bx - 36, sy - 14, 72, 28); for (let i = 0; i < 9; i++) cizgi(c, i % 2 ? "#d9c08a" : "#b89c62", 5.4, [bx - 22 + i * 5.6, sy - 14], [bx - 24 + i * 5.6, sy + 14]);
    // taşın halatı ve sapanı
    const ty = KUB.P(0, Y0 + 0.42, KZ)[1], kanca = ty - 0.62 * KM; if (!otur || u < 0.5) { cizgi(c, "#cdb27a", 3.4, [tepe[0], tepe[1] + 24], [x, kanca - 10]); } oval(c, "#5a3a1e", tepe[0], tepe[1] + 20, 12, 15); oval(c, "#c9a24a", tepe[0], tepe[1] + 20, 4, 4);
    const X = d => 600 + d * 126, S = BOY * KM * 0.98, yk = 1 - k01((t - 1.55) / 0.3);
    // mimarbaşı solda, elinde arşın
    { const mx = 338, my = kubY(-2.22); golge(c, mx, my, S); person(c, mx, my, S * 0.98, { ...MIMAR, act: "stand", dir: 1, t, say: basla && t < 1.4, talk: Math.sin(t * 7) > 0 ? 0.7 : 0.1, armTo: otur ? elKaldir(t, 2) : [0.29, -0.7 - 0.02 * Math.sin(t * 5)], backTo: [-0.1, -0.5] }); cizgi(c, "#c99a4a", 4, [mx - 0.1 * S, my - 0.5 * S - 30], [mx - 0.1 * S, my - 0.5 * S + 62]); for (let i = 0; i < 5; i++) cizgi(c, "#5a3a1a", 1.4, [mx - 0.1 * S - 2, my - 0.5 * S - 20 + i * 17], [mx - 0.1 * S + 2, my - 0.5 * S - 20 + i * 17]); }
    // yarığın iki yanındaki ustalar taşı sapanından yönlendirir
    const el = Math.max(0.46, Math.min(0.86, (kubY(1.1) - ty + 14) / S)), ustaCiz = d => { const mx = X(d), my = kubY(1.1); golge(c, mx, my, S); const ar = otur ? elKaldir(t, d + 3) : [Math.min(0.3, Math.abs(mx - (x + d * 52)) / S), -el]; person(c, mx, my, S * (d < 0 ? 0.97 : 1), { ...USTA[d < 0 ? 0 : 1], act: "stand", dir: -d, t, seed: d + 6, say: otur, talk: otur ? 1 : 0, armTo: ar, backTo: otur ? [-0.03, -0.5] : [Math.max(0.12, ar[0] - 0.07), -el + 0.06] }); };
    ustaCiz(-1);
    if (yk > 0) { c.globalAlpha = Math.min(1, yk * 2); for (const d of [-1, 1]) cizgi(c, "#cdb27a", 3, [x, kanca], [x + d * 0.5 * KM, ty + 4]); oval(c, "#3a3432", x, kanca - 6, 7, 9); oval(c, "#8a8480", x - 1.5, kanca - 8, 2.4, 4); c.globalAlpha = 1; }
    kirp(c, () => { const q = KP(0.64, 0), e = KP(0.64, Math.PI); c.beginPath(); c.moveTo(0, 0); c.lineTo(FW, 0); c.lineTo(FW, q[1]); c.lineTo(q[0], q[1]); for (let i = 0; i <= 24; i++) c.lineTo(...KP(0.64, i / 24 * Math.PI)); c.lineTo(0, e[1]); c.closePath(); }, () => kilit(c, x, Y0));   // yarığın ön kenarı taşın altını örter
    ustaCiz(1);
    { const my = kubY(2.4), mx = 880, a = don; golge(c, mx, my, S); const hx = bx + 42 + Math.cos(a) * 9, hy = sy + Math.sin(a) * 24; cizgi(c, "#4a4440", 6, [bx + 34, sy], [hx, hy]); cizgi(c, "#8a5e36", 6, [hx, hy], [hx + 16, hy]); person(c, mx, my, S * 0.96, { ...USTA[2], act: "stand", dir: -1, t, seed: 9, armTo: otur ? elKaldir(t, 5) : [Math.min(0.3, (mx - hx - 10) / S), (hy - my) / S], backTo: otur ? [-0.03, -0.5] : [Math.min(0.24, (mx - hx - 4) / S), (hy - my) / S + 0.05] }); }
    if (otur) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 0.66 + 1.1 * (1 - Math.exp(-u * 3)), p = KP(r, a, 0.1); pof(c, p[0], p[1] - u * 14, 24 + u * 46, 0.5 * Math.max(0, 1 - u / 0.9), "244,234,210"); }
  });
}
// ---- caminin tamamı: iskele tepeden aşağı sökülür, halk sevinir
const BK = derin(600, 500, 900);
function camiMeydan(c, s, id) {
  const kar = s === "kis", ist = id !== "selimiye"; gok(c, FW, 512, mvs(s), { bulut: 0 }); if (ist) karsiKiyi(c, s, -10, FW + 10, 506, 26, { toh: 9, cami: [[0.12, 0.9], [0.9, 1]] }); else daglar(c, s, -10, FW + 10, 508, 40, 6);
  for (let i = 0; i < 22; i++) { const d = i % 2 ? 1 : -1, x = 600 + d * (268 + (i >> 1) * 33 + rs(i) * 10); if (i % 5 === 2) selvi(c, x, 512, 74 + rs(i) * 34, mvs(s), i); else ev(c, x - 19, 514, 38, 32 + rs(i * 3) * 14, { toh: i + 3, tip: i % 6, kar }); }
  if (id === "selimiye") selimiye(c, 600, 514, 430, { kar }); else selatin(c, 600, 514, id === "selatin" ? 420 : 400, { kar, minare: id === "selatin" ? 6 : 2 });
  for (const [x, h] of [[352, 92], [330, 74], [846, 88], [872, 70]]) selvi(c, x, 518, h, mvs(s), x); 
  const T = kar ? ["#eef2f6", "#cdd7e1"] : ["#d2bd92", "#a5865a"]; kut(c, dusey(c, 512, FH, ...T), 0, 512, FW, 290); BK.yer(c, -26, 26, 4.6, 90, (g, e, b) => { tasDuvar(g, 0, 0, e, b, kar ? "#dfe6ec" : "#c8b48c", 40, 21, { derz: 0.16 }); }); kut(c, dusey(c, 512, 560, "rgba(255,246,224,.4)", "rgba(255,246,224,0)"), 0, 512, FW, 60);
}
const HALKA = (() => { const L = []; for (let i = 0; i < 34; i++) { const Z = 34 - Math.floor(i / 6) * 4.4 - rs(i) * 1.6, d = i % 2 ? 1 : -1; L.push([d * (1.2 + rs(i * 3) * Z * 0.3), Math.max(12.5, Z), i]); } return L.sort((a, b) => b[1] - a[1]); })();
function kubbeUzak(c, w, h, t, id, s) {
  const dik = w < h * 1.1, y = 514, sok = arasi(t, 2.25, 3.25), sev = t > 2.9; sahne(c, w, h, { x: 600, y: 330, ust: 0.44, yt: 44, z: orta(1.12, 1, arasi(t, 1.9, 3.6)), zEn: 1.12 }, "kubbemeydan" + id + s, c => camiMeydan(c, s, id), c => {
    kirp(c, () => { c.beginPath(); c.rect(0, 0, FW, 505); }, () => bulutlar(c, t * 9, FW, 70, 5, s === "kis" ? 0.5 : 0.8));
    const S = id === "selimiye" ? 430 : id === "selatin" ? 420 : 400, R = id === "selimiye" ? 0.226 : 0.19, Yk = id === "selimiye" ? 0.475 : 0.52, H = R * (id === "selimiye" ? 0.84 : 0.8); if (sok < 1) iskele(c, 600 - S * 0.33, 600 + S * 0.33, y + 1, X => { const q = Math.min(1, Math.abs(X - 600) / (R * S)); return y - S * (q < 1 ? Yk + H * Math.sqrt(1 - q * q) + 0.03 : 0.36); }, { k: 1 - sok, en: S * 0.066, kt: S * 0.062, lw: 1.7 });
    if (sok > 0 && sok < 1) for (let i = 0; i < 12; i++) pof(c, 600 + (rs(i * 3) - 0.5) * S * 0.6, y - S * 0.62 * (1 - sok) + rs(i) * 20, 20 + rs(i * 5) * 24, 0.2, "236,222,192");
    const ay = y - S * (Yk + H) - S * R * 0.3; if (t > 3.1) { const u = k01((t - 3.1) / 0.5), p = 0.5 + 0.5 * Math.sin(t * 5); parla(c, 600, ay, 34 * u, "255,206,110", 0.3 * u); c.save(); c.globalCompositeOperation = "lighter"; for (const [a, l] of [[0, 1], [Math.PI / 2, 1], [Math.PI / 4, 0.5], [-Math.PI / 4, 0.5]]) { const L = (13 + p * 8) * l * u; cizgi(c, `rgba(255,232,170,${0.7 * u})`, 1.5, [600 - Math.cos(a) * L, ay - Math.sin(a) * L], [600 + Math.cos(a) * L, ay + Math.sin(a) * L]); } c.restore(); }
    HALKA.forEach(([X, Z, i]) => { const [x, yy] = BK.P(X, 0, Z), m = BK.m(Z), ku = Z < 22, el = sev && i % 3; golge(c, x, yy, BOY * m, 0.26); person(c, x, yy, BOY * m * (0.94 + rs(i) * 0.08), { ...halktan(i + 2, t), dir: X < 0 ? 1 : -1, arka: ku, ...(el ? { armTo: elKaldir(t, i) } : { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] }) }); });
    for (const [X, Z, i] of [[-3.7, 10.4, 4], [-4.6, 9.6, 7], [3.5, 10.2, 9], [4.5, 9.4, 1], [-5.6, 10.6, 2], [5.7, 10.5, 5]]) { const [x, yy] = BK.P(X, 0, Z), m = BK.m(Z); golge(c, x, yy, BOY * m, 0.26); person(c, x, yy, BOY * m * (0.95 + rs(i) * 0.05), { ...halktan(i, t), dir: X < 0 ? 1 : -1, arka: true, armTo: sev && i % 2 ? elKaldir(t, i) : [0.035, -0.5], backTo: [-0.03, -0.495] }); }
    { const [x, yy] = BK.P(-1.5, 0, 11.6); sultanVe(c, x, yy, BK.m(11.6), t, 1, sev ? 0 : arasi(t, 2, 2.4), { arka: false }); const [mx, my] = BK.P(1.35, 0, 11.8), m = BK.m(11.8); golge(c, mx, my, BOY * m); person(c, mx, my, BOY * m * 0.97, { ...MIMAR, act: "stand", dir: -1, t, armTo: [0.035, -0.5], backTo: [-0.03, -0.495] }); }
    // önde çocuklar: biri zıplar, biri kubbeyi gösterir
    [[-0.08, 8.1, "#b8502e", 1, 1.16], [0.52, 7.7, "#2f6248", 1, 1.04], [2.05, 8.2, "#3f5a8a", -1, 1.22]].forEach(([X, Z, r, d, by], i) => { const [x, yy] = BK.P(X, 0, Z), m = BK.m(Z), S = by * m, zip = sev && i !== 1 ? Math.max(0, Math.sin(t * 7 + i * 2)) * 0.12 * m : 0; golge(c, x, yy, S, 0.26 - zip / m); person(c, x, yy - zip, S, { act: "stand", cocuk: true, arka: true, dir: d, t: t + i, robe: r, sash: "#e8c050", inner: "#efe3c8", hat: "takke", hatColor: ["#c23a34", "#e6dcc4", "#2f5a7a"][i], beard: null, biyik: "", skin: "#d8a47c", seed: i + 2, armTo: sev ? [0.22, -0.98] : i === 1 ? [0.27, -0.86] : [0.06, -0.48], backTo: sev && i !== 1 ? [-0.22, -0.96] : [-0.06, -0.48] }); });
    if (t > 3) for (let i = 0; i < 9; i++) { const u = (t - 3) * (0.8 + rs(i) * 0.5), x = 420 + rs(i * 3) * 360 + u * (i % 2 ? 90 : -80), yy = 560 - u * (120 + rs(i * 5) * 60); guvercin(c, x, yy, 0.62, t * 1.3 + i, { uc: true, dir: i % 2 ? 1 : -1, renk: i % 3 ? "gok" : "beyaz" }); }
  });
}
export function kubbeFilm(c, w, h, t, g, { id = "selimiye", basla } = {}) {
  const s = mevsimi(g), gec = basla ? k01((t - 1.92) / 0.24) : 0; if (gec < 1) kubbeYakin(c, w, h, t, id, basla, s); if (gec > 0) { c.save(); c.globalAlpha = gec; kubbeUzak(c, w, h, t, id, s); c.restore(); }
}

// ============================================================ 2. Su: savak açılır, su kemerin üstünden şehre koşar, çeşme akar
const VADI = x => 352 + 236 * Math.pow(Math.max(0, Math.sin((x - 400) / 860 * Math.PI)), 0.8) - 8 * Math.sin(x * 0.02);
const ARK = [[566, 640], [650, 628], [742, 590], [756, 528], [690, 470], [596, 424], [512, 386], [452, 356], [430, 338], [470, 327], [640, 326], [900, 325], [1230, 324]];
const arkNok = (() => { const L = []; for (let i = 0; i < ARK.length - 1; i++) { const a = ARK[Math.max(0, i - 1)], b = ARK[i], d = ARK[i + 1], e = ARK[Math.min(ARK.length - 1, i + 2)]; for (let j = 0; j < 14; j++) { const u = j / 14, u2 = u * u, u3 = u2 * u; L.push([0, 1].map(q => 0.5 * (2 * b[q] + (d[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * u2 + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * u3))); } } L.push(ARK[ARK.length - 1]); return L; })();
const arkEn = i => { const [, y] = arkNok[i], q = i / (arkNok.length - 1); return i > 14 * 8.6 ? 6 : 6 + Math.max(0, (y - 340) / 300) * 27 * (q < 0.7 ? 1 : 0.4); };
const arkYol = (c, k, n) => { c.lineCap = "butt"; for (let i = 0; i < n; i++) { const a = arkNok[i], b = arkNok[i + 1]; if (!b) break; c.lineWidth = arkEn(i) * k; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + (b[0] - a[0]) * 0.25, b[1] + (b[1] - a[1]) * 0.25); c.stroke(); } c.lineCap = "round"; };
function suVadi(c, s) {
  const kar = s === "kis", R = KIR[s]; gok(c, FW, 330, mvs(s), { bulut: 4, toh: 7 }); daglar(c, s, -10, FW + 10, 312, 74, 2);
  // ufukta suyu bekleyen şehir
  { const g = kar ? "#aebac8" : "#a9b4b4"; for (const [x, k] of [[800, 1], [872, 0.72], [735, 0.66]]) cami(c, x, 312, 54 * k, { tas: "#d8d2c0", kar }); for (let i = 0; i < 44; i++) { const x = 690 + i * 6.4 + rs(i) * 4, h = 5 + rs(i * 3) * 6; kut(c, kat("#dccfae", g, 0.4), x, 313 - h, 6, h); cok(c, kar ? "#eef2f6" : kat("#a9603f", g, 0.35), [[x - 1, 313 - h], [x + 3, 313 - h - 4], [x + 7, 313 - h]]); } }
  sirt(c, x => 314 + 9 * Math.sin(x * 0.008 + 1), -10, FW + 10, 640, dusey(c, 300, 460, kat(R.orta, R.cayir[0], 0.4), R.cayir[0]), 0.14);
  bayir(c, s, x => 336 + 14 * Math.sin(x * 0.006 + 2) + (x > 1000 ? (x - 1000) * -0.05 : 0), -10, FW + 10, 700, { parsel: 5, cali: 26 });
  for (let i = 0; i < 26; i++) { const x = rs(i * 7) * FW, y = 350 + rs(i * 3) * 70; if (y < VADI(x) - 30 || x < 420) agac(c, x, y, 30 + rs(i) * 20, mvs(s), i); }
  suKemeri(c, 446, 1220, 330, VADI, { k: 84, kar }); 
  // vadinin tabanı: dere, yol, ağaçlar
  { c.fillStyle = dusey(c, 380, 700, R.cayir[0], koyu(R.cayir[1] || R.cayir[0], 0.12)); c.beginPath(); c.moveTo(-10, 380); for (let x = 380; x <= FW + 10; x += 10) c.lineTo(x, VADI(x)); c.lineTo(FW + 10, FH); c.lineTo(-10, FH); c.closePath(); c.fill(); c.strokeStyle = R.toprak[0]; c.lineWidth = 12; c.beginPath(); c.moveTo(690, 720); c.quadraticCurveTo(900, 640, 862, 576); c.stroke(); c.strokeStyle = "rgba(255,246,220,.25)"; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 16; i++) { const x = 760 + rs(i * 5) * 440, y = 606 + rs(i * 3) * 80; if (Math.abs(x - 862) > 46) agac(c, x, y, 44 + rs(i) * 26, mvs(s), i + 40); } }
  // öndeki tepe: savağın durduğu düzlük, ark
  const T = x => 604 + 26 * Math.sin(x * 0.006 + 0.4) - (x < 360 ? (360 - x) * 0.16 : 0) + (x > 700 ? Math.pow((x - 700) / 60, 2) * 9 : 0), U = x => x < 440 ? 352 - (440 - x) * 0.1 : 352 + Math.pow((x - 440) / 330, 1.6) * 236; c.fillStyle = dusey(c, 330, 640, acik(R.cayir[0], 0.12), R.cayir[1] || R.cayir[0]); c.beginPath(); c.moveTo(-10, 306); for (let x = -10; x <= 790; x += 10) c.lineTo(x, U(x)); c.quadraticCurveTo(840, 700, 800, FH); c.lineTo(-10, FH); c.closePath(); c.fill();
  for (let i = 0; i < 210; i++) { const x = rs(i * 7) * 800, v = rs(i * 3), y = U(x) + 14 + v * v * (700 - U(x)), k = (y - 300) / 300; if (kar && i % 3) continue; c.strokeStyle = kar ? "rgba(130,124,98,.6)" : i % 2 ? "rgba(70,96,44,.55)" : "rgba(176,182,100,.5)"; c.lineWidth = 1.5 * k; c.beginPath(); for (const d of [-1, 0, 1]) { c.moveTo(x + d * 3 * k, y); c.quadraticCurveTo(x + d * 4 * k, y - 8 * k, x + d * 7 * k, y - 15 * k); } c.stroke(); }
  for (const [x, h, i] of [[70, 250, 1], [176, 190, 2], [262, 150, 5], [336, 120, 7]]) agac(c, x, U(x) + 34, h, mvs(s), i);
  c.strokeStyle = "rgba(60,40,20,.35)"; arkYol(c, 1.9, 14 * 8); c.strokeStyle = "#cdbd96"; arkYol(c, 1.62, 14 * 8); c.strokeStyle = "#e6d9b6"; c.save(); c.translate(-1.5, -2); arkYol(c, 1.45, 14 * 8); c.restore(); c.strokeStyle = "#7d6c4c"; arkYol(c, 1, arkNok.length); c.strokeStyle = "#93815c"; c.save(); c.translate(1, 2); arkYol(c, 0.7, arkNok.length); c.restore(); for (let i = 3; i < 14 * 7; i += 3) { const a = arkNok[i], b = arkNok[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, e = arkEn(i); for (const d of [-1, 1]) cizgi(c, "rgba(90,70,40,.45)", 1, [a[0] + nx * d * e * 0.52, a[1] + ny * d * e * 0.52], [a[0] + nx * d * e * 0.82, a[1] + ny * d * e * 0.82]); }
  // taş havuz: kaynağın suyu burada toplanır
  const H = [[190, 560], [520, 556], [566, 652], [150, 660]]; cok(c, "#b6a680", H.map(([x, y]) => [x + (x < 400 ? -16 : 12), y + (y < 600 ? -9 : 14)])); cok(c, "#5a5040", H); cok(c, dusey(c, 566, 660, "#5f9aa8", "#3a7488"), [[196, 574], [514, 570], [556, 652], [158, 660]]); for (let i = 0; i < 12; i++) cizgi(c, "rgba(240,252,255,.3)", 1.6, [200 + rs(i) * 280, 580 + rs(i * 3) * 66], [236 + rs(i) * 290, 580 + rs(i * 3) * 66]);
  tasDuvar(c, 134, 670, 440, 40, "#cfc09a", 20, 5); kut(c, acik("#cfc09a", 0.4), 130, 664, 448, 10); cok(c, "#d8caa6", [[190, 551], [520, 547], [526, 560], [184, 564]]); if (kar) for (let i = 0; i < 8; i++) oval(c, "#f6f9fc", 170 + i * 52, 665, 34, 6);
}
function savak(c, x, y, m, k, kar) {   // savak: iki taş dikme, arasında kalkan kanat
  for (const d of [-1, 1]) { const X = x + d * m * 0.42; kut(c, yatay(c, X - m * 0.12, X + m * 0.12, "#efe3c6", [0.5, "#d2c29a"], [1, "#8f8060"]), X - m * 0.12, y - m * 1.05, m * 0.24, m * 1.05); kut(c, "#f2e8cf", X - m * 0.15, y - m * 1.12, m * 0.3, m * 0.09); if (kar) oval(c, "#ffffff", X, y - m * 1.12, m * 0.16, m * 0.04); }
  const ky = y - k * m * 0.42; kut(c, "rgba(20,30,34,.7)", x - m * 0.3, y - m * 0.62, m * 0.6, m * 0.62); if (k > 0) { kut(c, dusey(c, y - k * m * 0.5, y, "#9fd4e2", "#4a9ab4"), x - m * 0.3, y - k * m * 0.42, m * 0.6, k * m * 0.42); }
  kut(c, dusey(c, ky - m * 0.62, ky, "#a8773f", "#6a4524"), x - m * 0.31, ky - m * 0.62, m * 0.62, m * 0.62); for (let i = 1; i < 4; i++) cizgi(c, "rgba(40,20,8,.5)", 1.4, [x - m * 0.31 + i * m * 0.155, ky - m * 0.62], [x - m * 0.31 + i * m * 0.155, ky]); for (const q of [0.12, 0.48]) kut(c, "#4a4440", x - m * 0.31, ky - m * (q + 0.05), m * 0.62, m * 0.045);
  kut(c, "#7a5230", x - m * 0.035, ky - m * 0.88, m * 0.07, m * 0.28); kut(c, "#8a5e36", x - m * 0.34, ky - m * 0.92, m * 0.68, m * 0.075); kut(c, "rgba(255,226,170,.35)", x - m * 0.34, ky - m * 0.92, m * 0.68, m * 0.02); return ky - m * 0.88;
}
function suYukari(c, w, h, t, s, basla) {
  const kar = s === "kis", kal = basla ? arasi(t, 0, 0.4) : 0, u = basla ? k01((t - 0.18) / 1.45) : 0, dik = w < h * 1.1;
  sahne(c, w, h, { x: orta(dik ? 520 : 600, dik ? 700 : 640, arasi(t, 0.45, 1.6) * (basla ? 1 : 0)), y: 400, ust: 0.42, yt: 150, z: 1.04 }, "suvadi" + s, c => suVadi(c, s), c => {
    birds(c, 700 + t * 16, 180, 6, 7, t); { const [x, y] = [862 + 12 * Math.sin(0), 585]; atliYuru(c, 842, y + 8, 5.4, 1, t, { ...siradan(2), dir: 1, x0: 0, tack: TAKIM.sade, rider: { robe: "#7a3a30", sash: "#d8c08a", hat: "sarik", beard: "#2a1a10", skin: "#c98f66" } }); }
    // suyun başı ark boyunca ilerler
    if (u > 0) { const n = Math.floor(u * (arkNok.length - 1)); c.save(); c.strokeStyle = "#3f94b2"; arkYol(c, 0.92, n); c.strokeStyle = "#86cadb"; c.save(); c.translate(-1, -1); arkYol(c, 0.5, n); c.restore(); for (let i = 0; i < n; i += 2) { const q = (i * 0.37 + t * 9) % 1, a = arkNok[i], b = arkNok[i + 1]; if (!b) break; cizgi(c, `rgba(250,255,255,${0.75 * (1 - q)})`, 1 + arkEn(i) * 0.07, [orta(a[0], b[0], q), orta(a[1], b[1], q)], [orta(a[0], b[0], q + 0.5), orta(a[1], b[1], q + 0.5)]); } const p = arkNok[Math.min(n, arkNok.length - 1)], e = arkEn(Math.min(n, arkNok.length - 2)); if (u < 1) for (let i = 0; i < 12; i++) { const v = (t * 5 + rs(i)) % 1; oval(c, `rgba(246,254,255,${0.9 * (1 - v)})`, p[0] + (rs(i * 3) - 0.4) * e * 1.6 * v, p[1] - Math.sin(v * Math.PI) * e * (0.5 + rs(i * 5) * 0.8), e * 0.13 + 0.8, e * 0.13 + 0.8); } parla(c, p[0], p[1], 40 + e * 2, "220,250,255", 0.3); c.restore(); }
    // savak ve su yolcusu
    const m = 92, sx = 566, sy = 646, ky = savak(c, sx, sy, m, kal, kar), S = BOY * m; const yolcu = (x, y, d, L, hx) => { golge(c, x, y, S); person(c, x, y, S, { ...L, act: "stand", dir: d, t, armTo: [Math.min(0.31, Math.abs(hx - x) / S), Math.max(-0.98, Math.min(-0.4, (ky - y) / S))], backTo: [Math.min(0.26, Math.abs(hx - x) / S - 0.04), Math.max(-0.95, Math.min(-0.38, (ky - y) / S + 0.03))] }); }; yolcu(516, 652, 1, { ...USTA[1], seed: 4 }, 548); yolcu(618, 654, -1, { ...USTA[3], seed: 7 }, 584);
    { const x = 404, y = 676; golge(c, x, y, S); person(c, x, y, S * 1.02, { ...MIMAR, robe: "#5a3a4a", act: "stand", dir: 1, t, say: !basla, talk: Math.sin(t * 6) > 0 ? 0.6 : 0.1, armTo: basla ? [0.31, -0.76] : [0.1, -0.49], backTo: [-0.1, -0.49] }); }
  });
}
// ---- mahallenin çeşmesi
function cesmeMeydan(c, s) {
  const kar = s === "kis", K = { vx: 600, vy: 330, f: 900, goz: 1.65 }; gok(c, FW, 340, mvs(s), { bulut: 4, toh: 3 }); cami(c, 742, 344, 120, { kar }); for (let i = 0; i < 12; i++) { const x = 430 + i * 32; if (i % 3 === 1) selvi(c, x, 348, 60 + rs(i) * 30, mvs(s), i); else ev(c, x - 18, 350, 36, 34 + rs(i) * 14, { toh: i + 11, tip: i % 6, kar }); }
  kut(c, dusey(c, 340, FH, kar ? "#e9eef3" : "#cdb78e", kar ? "#c2ccd8" : "#96774e"), 0, 340, FW, 470);
  [[46, 37, 7.6], [37, 29.5, 8.2], [29.5, 23, 7.2], [23, 17.4, 8], [17.4, 10.2, 7.4]].forEach(([b, a, h], i) => { sokakEv(c, K, -1, 7.4 + (i % 2) * 0.4, a, b, { toh: i * 5 + 2, h1: h * 0.44, h2: h * 0.56, kar }); sokakEv(c, K, 1, 7.6 + (i % 2) * 0.3, a, b, { toh: i * 7 + 4, h1: h * 0.46, h2: h * 0.54, kar }); });
  F.yer(c, -7.4, 7.4, 3.1, 40, (g, e, b) => { tasDuvar(g, 0, 0, e, b, kar ? "#dde4ea" : "#bda985", 26, 13, { derz: 0.2 }); kut(g, dusey(g, 0, b, "rgba(255,246,224,.3)", [0.3, "rgba(255,246,224,0)"]), 0, 0, e, b); });
  // bahçe duvarı ve arkasından sarkan çınar
  const Z = 10.4, m = F.m(Z), y = 330 + 1.65 * m; agac(c, 366, y - 40, 420, mvs(s), 3); agac(c, 900, y - 40, 340, mvs(s), 8); tasDuvar(c, -10, y - 2.1 * m, FW + 20, 2.1 * m, "#cbb990", 24, 17); for (let i = 0; i < 61; i++) { const x = -10 + i * 20.4; cok(c, kar ? "#f2f5f8" : i % 2 ? "#a9603f" : "#b56c48", [[x, y - 2.1 * m + 3], [x + 10, y - 2.1 * m - 11], [x + 20.4, y - 2.1 * m + 3]]); } kut(c, "rgba(40,24,12,.28)", -10, y - 2.1 * m + 3, FW + 20, 7); kut(c, dusey(c, y - 26, y + 10, "rgba(60,40,20,0)", "rgba(60,40,20,.3)"), -10, y - 26, FW + 20, 36);
  const Z2 = 9.5, m2 = F.m(Z2), y2 = 330 + 1.65 * m2; return cesme(c, 600, y2, 3.35 * m2, { kar });
}
const BEKLEYEN = [[-3.3, 8.7, 3, 1], [-2.45, 9, 5, 1], [2.5, 8.9, 0, -1], [3.35, 8.6, 9, -1], [-4.3, 9.1, 10, 1], [4.3, 9.1, 7, -1], [-1.72, 8.2, 6, 1, "gugum"], [1.8, 8.1, 1, -1, "testi"], [-2.9, 7.5, 4, 1, "testi"], [2.95, 7.4, 6, -1, "gugum"], [-3.9, 6.9, 8, 1], [3.9, 6.8, 2, -1]];
function suAsagi(c, w, h, t, s) {
  const dik = w < h * 1.1, sev = t > 2.3, ak = k01((t - 2.02) / 0.22), oks = t > 1.8 && t < 2.05; let C;
  sahne(c, w, h, { x: 600, y: 372, ust: 0.48, yt: 66, z: orta(1.1, 1.24, arasi(t, 1.9, 4.6)), zEn: dik ? 1.24 : 1.24 }, "sucesme" + s, c => { const q = cesmeMeydan(c, s); return q; }, (c, D) => {
    C = D; const [lx, ly] = C.lule, [a, b, ty] = C.tekne, dol = arasi(t, 2.1, 3.3), yuz = ty + 24 - dol * 12, ay = t > 2.05;
    const cz = ([X, Z, n, d, yuk], i) => { const [x, y] = F.P(X, 0, Z), m = F.m(Z), S = BOY * m * (0.95 + rs(i * 3) * 0.06), el = sev && (i % 3 !== 1); golge(c, x, y, S); person(c, x, y, S, { ...halktan(n, t), dir: d, act: "stand", say: sev, talk: sev && Math.sin(t * 8 + i) > 0 ? 0.8 : 0, ...(yuk && !el ? { yuk, act: "carry", amp: 0 } : el ? { armTo: elKaldir(t, i) } : { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] }) }); if (yuk && el) { const px = x + d * 0.34 * m; yuk === "testi" ? testi(c, px, y + 2, m * 0.4, ["#b8704a", "#d49a70", "#7a4028"]) : testi(c, px, y + 2, m * 0.44, ["#b87a44", "#e6b880", "#74451e"]); } };
    BEKLEYEN.map((q, i) => [q, i]).filter(([q]) => q[1] > 8.3).sort((p, q) => q[0][1] - p[0][1]).forEach(([q, i]) => cz(q, i));
    // teknenin suyu, lüleden akan su
    if (dol > 0) kirp(c, () => { c.beginPath(); c.rect(a, ty, b - a, 34); }, () => { kut(c, dusey(c, yuz, ty + 34, "#a8dbe6", "#4a9cb6"), a, yuz, b - a, 40); for (let i = 0; i < 5; i++) { const q = (t * 1.3 + i / 5) % 1; c.strokeStyle = `rgba(255,255,255,${0.7 * (1 - q)})`; c.lineWidth = 1.4; c.beginPath(); c.ellipse(lx, yuz + 3, q * 60, q * 5, 0, 0, TAU); c.stroke(); } });
    if (oks) for (let i = 0; i < 5; i++) { const v = (t - 1.82 - i * 0.05); if (v > 0) oval(c, "#cfeef6", lx + (rs(i) - 0.5) * 4, ly + 320 * v * v, 2.4, 3.6); }
    if (ay) { const alt = Math.min(yuz + 4, ly + (yuz + 4 - ly) * ak), e = 5.4 + Math.sin(t * 21) * 0.5; c.fillStyle = yatay(c, lx - e, lx + e, "#8fd2e4", [0.35, "#f4fdff"], [1, "#5fb2cc"]); c.beginPath(); c.moveTo(lx - e, ly); c.quadraticCurveTo(lx - e * 0.72, (ly + alt) / 2, lx - e * 0.9, alt); c.lineTo(lx + e * 0.9, alt); c.quadraticCurveTo(lx + e * 0.72, (ly + alt) / 2, lx + e, ly); c.fill(); if (ak >= 1) for (let i = 0; i < 22; i++) { const v = (t * 1.9 + rs(i)) % 1, d = (rs(i * 3) - 0.5) * 2; oval(c, `rgba(240,252,255,${0.95 * (1 - v)})`, lx + d * 46 * v, yuz - Math.sin(v * Math.PI) * (14 + rs(i * 5) * 20), 2 + rs(i) * 1.4, 2 + rs(i) * 1.4); } parla(c, lx, (ly + yuz) / 2, 90, "210,244,255", 0.2 * ak); }
    cesmeOn(c, C, s === "kis");
    // teknenin başında elini suya uzatan çocuk
    { const [x, y] = F.P(-0.62, 0, 8.35), m = F.m(8.35), S = 1.24 * m; golge(c, x, y, S); person(c, x, y, S, { act: "stand", cocuk: true, dir: 1, t, robe: "#b8502e", sash: "#e8c050", inner: "#efe3c8", hat: "takke", hatColor: "#c23a34", beard: null, biyik: "", skin: "#dba67e", seed: 3, expr: "mutlu", armTo: ay ? [Math.min(0.3, (lx - x - 4) / S), -0.72 + 0.02 * Math.sin(t * 9)] : [0.1, -0.5], backTo: ay ? [Math.min(0.26, (lx - x - 12) / S), -0.68] : [-0.03, -0.49] }); }
    BEKLEYEN.map((q, i) => [q, i]).filter(([q]) => q[1] <= 8.3).sort((p, q) => q[0][1] - p[0][1]).forEach(([q, i]) => cz(q, i));
  });
}
export function suFilm(c, w, h, t, g, { basla } = {}) { const s = mevsimi(g), gec = basla ? k01((t - 1.62) / 0.2) : 0; if (gec < 1) suYukari(c, w, h, t, s, basla); if (gec > 0) { c.save(); c.globalAlpha = gec; suAsagi(c, w, h, t, s); c.restore(); } }
