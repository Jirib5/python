// Gizli oda (1.91): casus haritası. Casusu bir saraya, meşaleyi ağına, kadırgayı korsana sürüklersin; kuzgunun mektubunu mum ışığında okursun.
// Kurallar istihbarat.js'te; burası yalnız sahne ve sayfa.
import { sifreVar, sifreAd } from "./sifre.js";
import { zemin as zeminBas } from "./katman.js";
import { _t } from "./i18n.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx, fleetTotal } from "./realm.js";
import { COUNTRIES, PROV, LAND, HOLES } from "./world.js";
import { grow, scaledCost } from "./court.js";
import { YOLLAR, SPY, ensureIst, yolDurum } from "./istihbarat.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik, has } from "./canli.js";

const TAU = Math.PI * 2, W = 400, H = 300, MY = 272, U = { m: null, sec: "ven", el: null, geri: null, ogr: 0, mek: null, tut: false, at: {} };
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const yazi = (c, t, x, y, b, r, k) => { c.font = `600 ${b}px Cormorant Garamond, Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; if (k) { c.strokeStyle = k; c.lineWidth = 3; c.strokeText(t, x, y); } c.fillStyle = r; c.fillText(t, x, y); };
const saglar = g => SPY.filter(c => g.c[c] && g.c[c].alive);
// dünya koordinatı → sahne: bütün saraylar ve yollar kadraja sığar
let DON = null;
function don() {
  if (DON) return DON; const P = [...SPY.map(c => PROV[COUNTRIES[c].cap]), ...YOLLAR.flatMap(y => y.need.map(p => PROV[p]))], X = P.map(p => p.x), Y = P.map(p => p.y), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y);
  const s = 328 / (x1 - x0), z = Math.min(182 / (y1 - y0), s * 1.45); return (DON = { s, z, ox: 200 - (x0 + x1) / 2 * s, oy: 128 - (y0 + y1) / 2 * z });
}
const yer = (x, y) => { const d = don(); return [d.ox + x * d.s, d.oy + y * d.z]; };
const sehir = p => yer(PROV[p].x, PROV[p].y), baskent = c => sehir(COUNTRIES[c].cap);
// yollar: denizden ya da karadan, birkaç dönemeçle
const YOL = { ipek: ["tebriz", "halep", "bursa", "istanbul"], baharat: ["basra", "halep", "kahire", "iskenderiye"], akdeniz: ["iskenderiye", "girit", "istanbul"], karadeniz: ["kefe", "istanbul"] };
const AD = { leh: [6, -13], hab: [26, 10], ven: [-6, 14], isp: [10, 14], por: [2, -13], saf: [-2, 14] };   // isimler birbirinin üstüne binmesin
const izler = {}; const iz = id => izler[id] || (izler[id] = YOL[id].filter(p => PROV[p]).map(sehir));
function uzer(L, k) { const n = []; let T = 0; for (let i = 1; i < L.length; i++) { const d = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); n.push(d); T += d; } let u = k * T; for (let i = 0; i < n.length; i++) { if (u <= n[i] || i === n.length - 1) { const q = k01(u / n[i]); return [L[i][0] + (L[i + 1][0] - L[i][0]) * q, L[i][1] + (L[i + 1][1] - L[i][1]) * q, L[i + 1][0] < L[i][0] ? -1 : 1]; } u -= n[i]; } return [...L[0], 1]; }

let ARKA = null;
function arka() {
  if (ARKA) return ARKA; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3);
  kut(c, "#2a130c", 0, 0, W, H); for (let i = 0; i < 9; i++) { kut(c, i % 2 ? "#35190f" : "#2f160d", 0, i * 34, W, 33); for (let j = 0; j < 5; j++) ciz(c, "rgba(10,2,0,.25)", 0.8, [[has(i * 9 + j) * 360, i * 34 + 5 + j * 6], [has(i * 9 + j) * 360 + 50, i * 34 + 6 + j * 6]]); }
  // parşömen: kenarı yırtık
  const K = []; for (let i = 0; i < 40; i++) K.push([10 + i * 9.74, 10 + has(i) * 3.500]); for (let i = 0; i < 24; i++) K.push([390 - has(i + 50) * 3.500, 12 + i * 9.8]); for (let i = 0; i < 40; i++) K.push([390 - i * 9.74, 244 - has(i + 90) * 4]); for (let i = 0; i < 24; i++) K.push([10 + has(i + 140) * 3.500, 242 - i * 9.8]);
  const yol = () => { c.beginPath(); K.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); }; c.save(); c.shadowColor = "rgba(0,0,0,.7)"; c.shadowBlur = 24; c.shadowOffsetY = 9; yol(); c.fillStyle = "#6fa0a4"; c.fill(); c.restore(); c.save(); yol(); c.clip();
  for (let i = 0; i < 90; i++) { const x = has(i * 3) * W, y = has(i * 3 + 1) * 250; ciz(c, "rgba(240,236,210,.28)", 0.9, [[x, y], [x + 3, y - 1.5], [x + 6, y], [x + 9, y - 1.5]]); }
  const L = (A, r, k) => { for (const q of A) { c.beginPath(); q.forEach((p, i) => { const [x, y] = yer(p[0], p[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = r; c.fill(); c.strokeStyle = k; c.lineWidth = 1.5; c.lineJoin = "round"; c.stroke(); } };
  L(LAND, "#e8cf98", "#8a5a2c"); L(HOLES, "#6fa0a4", "#8a5a2c"); L(LAND.slice(1), "#e8cf98", "#8a5a2c");
  isik(c, 60, 230, 90, "120,60,20", 0.35); isik(c, 380, 30, 80, "120,60,20", 0.35); isik(c, 210, 20, 50, "120,60,20", 0.18); yol(); c.strokeStyle = "#7a4a20"; c.lineWidth = 3; c.stroke(); c.restore();
  // pusula
  c.save(); c.translate(38, 214); c.globalAlpha = 0.8; for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.fillStyle = i % 2 ? "#a8342c" : "#4a2a14"; c.beginPath(); c.moveTo(0, i % 2 ? -10 : -15); c.lineTo(2.6, -2); c.lineTo(-2.6, -2); c.fill(); } c.restore();
  for (const [x, y] of [[16, 16], [384, 16], [384, 238], [16, 238]]) { oval(c, "#5a3a10", x, y + 1, 4.500, 4.500); oval(c, "#e8c050", x, y, 4, 4); oval(c, "#fff0b0", x - 1.2, y - 1.4, 1.3, 1.1); }
  return (ARKA = cv);
}
// ---------- figürler
function pelerin(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); oval(c, "rgba(20,6,2,.45)", 0, 1, 9, 3); c.fillStyle = "#1c1420"; c.beginPath(); c.moveTo(-8.500, 1); c.quadraticCurveTo(-7, -9, -4.6, -13); c.quadraticCurveTo(-5, -22, 0, -23); c.quadraticCurveTo(5, -22, 4.6, -13); c.quadraticCurveTo(7, -9, 8.500, 1); c.closePath(); c.fill(); c.strokeStyle = "#e0b050"; c.lineWidth = 0.9; c.stroke(); oval(c, "#080408", 0, -15.500, 3.3, 4.3); const k = Math.sin(t * 1.7 + x) > 0.95 ? 0.2 : 1; oval(c, "#ffd860", -1.3, -16, 0.9, 1 * k); oval(c, "#ffd860", 1.3, -16, 0.9, 1 * k); ciz(c, "#4a3a54", 0.9, [[0, -10.500], [0, 0]]); c.restore(); }
function mesale(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); ciz(c, "#3a1c0a", 4.4, [[0, 1], [0, -13]]); ciz(c, "#9a5a28", 2.6, [[0, 1], [0, -13]]); kutu(c, "#4a4a50", -3.6, -16, 7.2, 4.4, 1.4); for (const [r, a, h] of [["#e8501c", 6, 13], ["#ffa628", 4.2, 10], ["#fff0a0", 2.2, 6]]) { const q = Math.sin(t * 9 + a) * 1.5; c.fillStyle = r; c.beginPath(); c.moveTo(-a, -16); c.quadraticCurveTo(-a - 1, -16 - h * 0.6, q, -16 - h); c.quadraticCurveTo(a + 1, -16 - h * 0.6, a, -16); c.fill(); } c.restore(); }
function gemi(c, x, y, s, t, kara, yon = 1) { c.save(); c.translate(x, y + Math.sin(t * 2 + x) * 1.2); c.scale(s * yon, s); c.rotate(Math.sin(t * 1.6 + x) * 0.06); oval(c, "rgba(240,250,250,.5)", 0, 1.5, 12, 1.8); c.fillStyle = kara ? "#1c1216" : "#7a3a1c"; c.beginPath(); c.moveTo(-10, -5); c.quadraticCurveTo(0, -1, 12, -6); c.quadraticCurveTo(8, 2.4, 0, 2.4); c.quadraticCurveTo(-8, 2.4, -10, -5); c.fill(); ciz(c, "#2a1408", 1.3, [[0, -2], [0, -20]]); c.fillStyle = kara ? "#2a2028" : "#c8303a"; c.beginPath(); c.moveTo(0.8, -19); c.quadraticCurveTo(11, -13, 8, -5); c.lineTo(0.8, -5); c.fill(); c.beginPath(); c.moveTo(-0.8, -17); c.quadraticCurveTo(-7, -11, -7, -5); c.lineTo(-0.8, -5); c.fill(); if (kara) { oval(c, "#f0e8d8", 4.2, -11, 2.3, 2.1); oval(c, "#2a2028", 3.4, -11.2, 0.6, 0.7); oval(c, "#2a2028", 5, -11.2, 0.6, 0.7); } else { oval(c, "#fff", 4, -11, 2.4, 2.4); oval(c, "#c8303a", 4.9, -11, 2, 2); } c.restore(); }
function deve(c, x, y, s, t, yon) { c.save(); c.translate(x, y); c.scale(s * yon, s); const a = Math.sin(t * 7) * 2; for (const [q, z] of [[-4, a], [-2.5, -a], [3, -a], [4.5, a]]) ciz(c, "#6a3c18", 1.2, [[q, -4], [q + z * 0.5, 0.500]]); oval(c, "#a8682c", 0, -6, 6.5, 3); oval(c, "#a8682c", -1, -8.500, 2.8, 2.6); ciz(c, "#a8682c", 1.9, [[5.500, -6], [8, -10.500]]); oval(c, "#a8682c", 9, -11, 2.2, 1.3); kutu(c, "#c8303a", -3.500, -9, 5, 3, 1); c.restore(); }
function kuzgun(c, x, y, s, t, n) { c.save(); c.translate(x, y + Math.abs(Math.sin(t * 2.4)) * -1.6); c.scale(s, s); oval(c, "rgba(20,6,2,.4)", 0, 13, 13, 3); c.fillStyle = "#161220"; c.beginPath(); c.moveTo(-17, 10); c.quadraticCurveTo(-8, -7, 3, -9); c.quadraticCurveTo(12, -5, 7, 7); c.quadraticCurveTo(0, 13, -17, 10); c.fill(); const b = Math.sin(t * 1.3) * 0.12; c.save(); c.translate(6, -9); c.rotate(b); oval(c, "#1c1628", 0, 0, 6.6, 6); c.fillStyle = "#e0a030"; c.beginPath(); c.moveTo(5, -2.500); c.lineTo(14, 0.8); c.lineTo(5, 3); c.fill(); oval(c, "#ffe060", 2.4, -1.4, 1.6, Math.sin(t * 1.9) > 0.97 ? 0.2 : 1.6); oval(c, "#161220", 2.8, -1.4, 0.7, 0.8); c.restore(); ciz(c, "#3a3050", 1.4, [[-11, 7], [-2, -2], [3, 3]]); c.save(); c.translate(-2, 11); kutu(c, "#f4e4bc", -8, -4, 17, 9, 1.4); ciz(c, "#b08a50", 0.8, [[-8, -4], [0.5, 1.500], [9, -4]]); oval(c, "#c8283a", 0.5, 1.2, 2.4, 2.4); c.restore(); if (n > 1) { oval(c, "#c8283a", 13, 9, 5.6, 5.6); yazi(c, String(n), 13, 9.500, 9, "#fff"); } c.restore(); }

// ---------- eşyalar: masanın kenarında
const ESYA = { casus: { x: 168, ad: () => _t("Casus") }, fesat: { x: 224, ad: () => _t("Fesat") }, dev: { x: 280, ad: () => _t("Devriye") } };
const esya = (c, k, x, y, s, t) => k === "casus" ? pelerin(c, x, y + 9 * s, s, t) : k === "fesat" ? mesale(c, x, y + 10 * s, s * 0.8, t) : gemi(c, x, y + 7 * s, s, t, 0);
const yeni = g => ensureIst(g).rap.slice(0, 3).filter(r => !r.ok);
const korsanlar = g => { const I = ensureIst(g), n = Math.round(I.kor / 22), Y = ["tunus", "girit", "rodos", "cezayir", "kibris"].filter(p => PROV[p]); return Y.slice(0, n).map((p, i) => { const [x, y] = sehir(p); return [x + [6, -20, 4, 14, 2][i], y + [-9, 4, 12, -10, 8][i]]; }); };

export function gizliCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), I = ensureIst(g); if (azHareket()) t = 1.4; const s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = (h - H * s) / 2; U.m = { s, ox, oy, g }; c.save(); c.translate(ox, oy); c.scale(s, s); zeminBas(c, arka(), W, H);
  const E = U.el, tas = E && E.mov ? E : null, S = saglar(g); let hed = null; if (tas) hed = hedef(g, tas.k, tas.x, tas.y);
  // ticaret yolları
  for (const Y of YOLLAR) { const d = yolDurum(g, Y), L = iz(Y.id), r = !d.open ? "#7a6a58" : d.s >= 60 ? "#2a7a3c" : d.s >= 35 ? "#c8781c" : "#c02a24"; if (L.length < 2) continue; c.setLineDash([4, 5]); c.lineDashOffset = d.open ? -t * 7 : 0; ciz(c, r, 2.2, L); c.setLineDash([]); if (d.open) { const [x, y, yon] = uzer(L, (t * 0.045 + has(Y.id.length)) % 1); Y.sea || Y.id === "karadeniz" ? gemi(c, x, y, 0.62, t, 0, yon) : deve(c, x, y, 0.85, t, yon); } }
  korsanlar(g).forEach(([x, y], i) => gemi(c, x + Math.sin(t * 0.3 + i) * 7, y, tas && tas.k === "dev" ? 0.95 : 0.78, t + i, 1, Math.cos(t * 0.3 + i) > 0 ? 1 : -1)); if (I.dev > 0) { const [x, y] = sehir("rodos" in PROV ? "rodos" : "girit"); gemi(c, x - 14 + Math.sin(t * 0.4) * 16, y + 3, 0.95, t, 0, Math.cos(t * 0.4) > 0 ? 1 : -1); }
  { const [x, y] = sehir("istanbul"); isik(c, x, y, 22, "255,220,120", 0.5); oval(c, "#a8182a", x, y, 6, 6); c.strokeStyle = "#ffe08a"; c.lineWidth = 1.4; c.stroke(); oval(c, "#ffe08a", x, y, 2.9, 2.9); oval(c, "#a8182a", x + 1.3, y - 0.4, 2.4, 2.4); }
  // saraylar: mum mühür, isim, pelerinliler
  for (const q of S) { const [x, y] = baskent(q), n = I.net[q] || 0, sec = U.sec === q, H_ = hed === q; if (n) { const [a, b] = sehir("istanbul"); c.globalAlpha = 0.35; ciz(c, "#a8182a", 1, [[a, b], [(a + x) / 2, (b + y) / 2 - 12], [x, y]]); c.globalAlpha = 1; }
    if (H_ || sec) isik(c, x, y - 5, 34, H_ && tas.k === "fesat" ? "255,90,30" : "255,240,170", H_ ? 1 : 0.65); oval(c, "rgba(30,8,2,.4)", x, y + 1.500, 7.500, 7.500); oval(c, COUNTRIES[q].col, x, y, 7, 7); c.strokeStyle = sec ? "#fff2b0" : "#3a1c0c"; c.lineWidth = sec ? 2 : 1.3; c.stroke(); oval(c, "rgba(255,255,255,.4)", x - 2, y - 2.500, 2, 1.500);
    const z = 1 - cik(k01((now - (U.at[q] || -9e9)) / 600)); for (let i = 0; i < n; i++) pelerin(c, x + (i - (n - 1) / 2) * 11, y + 3 - z * 26, 0.82, t + i); yazi(c, COUNTRIES[q].short, x + (AD[q] || [0, 14])[0], y + (AD[q] || [0, 14])[1] - (n && AD[q] && AD[q][1] < 0 ? 12 : 0), Math.max(11, 11 / s), "#3a1606", "rgba(244,226,178,.92)"); }
  // mum ışığı: titreyen gölge
  { const q = 1 + 0.03 * Math.sin(t * 7) + 0.02 * Math.sin(t * 11.3), v = c.createRadialGradient(330, 262, 20, 300, 170, 330 * q); v.addColorStop(0, "rgba(255,190,90,.22)"); v.addColorStop(0.45, "rgba(60,16,10,.05)"); v.addColorStop(1, "rgba(10,2,10,.72)"); kut(c, v, 0, 0, W, H); }
  { const x = 346, y = 262; isik(c, x, y - 18, 46, "255,200,90", 0.55 + 0.08 * Math.sin(t * 8)); oval(c, "#8a5a18", x, y + 20, 17, 5); oval(c, "#e0b050", x, y + 18, 17, 5); kutu(c, "#f0e2c0", x - 5.500, y - 6, 11, 25, 3); kutu(c, "#fff6dc", x - 5.500, y - 6, 4, 14, 2); const q = Math.sin(t * 9) * 1.2; oval(c, "#ff9a28", x + q * 0.4, y - 13, 4, 8); oval(c, "#fff4b8", x + q * 0.3, y - 11, 2.1, 4.8); }
  // masa eşyaları
  for (const k in ESYA) { const e = ESYA[k]; oval(c, "rgba(8,2,0,.5)", e.x, MY + 3, 18, 13); c.strokeStyle = "rgba(232,192,96,.55)"; c.lineWidth = 1; c.stroke(); if (!(tas && tas.k === k)) { let x = e.x, y = MY; const G = U.geri; if (G && G.k === k) { const u = cik(k01((now - G.t) / 300)); if (u >= 1) U.geri = null; else { x = G.x + (x - G.x) * u; y = G.y + (y - G.y) * u; } } esya(c, k, x, y, 1.05, t); } yazi(c, e.ad(), e.x, 293, Math.max(10.500, 10.500 / s), "#ffe8b8", "rgba(30,8,2,.9)"); }
  const M = yeni(g); if (M.length) { isik(c, 72, 268, 34, "255,220,120", 0.35 + 0.2 * Math.sin(t * 3)); kuzgun(c, 72, 268, 1.15, t, M.length); }
  if (tas) { isik(c, tas.x, tas.y - 8, 32, tas.k === "fesat" ? "255,120,40" : "255,235,170", 0.6); esya(c, tas.k, tas.x, tas.y - 8, 1.5, t); }
  if (!U.ogr && !E && !U.mek && !Object.values(I.net).some(Boolean) && S.length) { const [a, b] = baskent(U.sec && S.includes(U.sec) ? U.sec : S[0]), u = (t * 0.32) % 1, q = cik(k01(u / 0.8)), e = ESYA.casus, x = e.x + (a - e.x) * q, y = MY + (b - MY) * q; c.globalAlpha = Math.sin(u * Math.PI) * 0.85; pelerin(c, x, y, 1.2, t); oval(c, "rgba(255,250,230,.5)", x + 5, y + 4, 9, 9); c.globalAlpha = 1; }
  if (U.mek) mektup(c, t, now, g, ac);
  c.restore();
  if (!cv.dataset.cz) { cv.dataset.cz = 1; const y2 = e => { const r = cv.getBoundingClientRect(), M = U.m; return [(e.clientX - r.left - M.ox) / M.s, (e.clientY - r.top - M.oy) / M.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = y2(e), g = U.m.g; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ }
      if (U.mek) { const M = U.mek; if (M.bit || x < 52 || x > 348 || y < 22 || y > 262) { if (performance.now() - M.t0 > 350 && (!M.bit || performance.now() - M.bit > 500)) mekKapat(ac); return; } M.b = [x, y]; return; }
      let en = null, m = 24; for (const k in ESYA) { const d = Math.hypot(ESYA[k].x - x, MY - y); if (d < m) { m = d; en = k; } } U.el = { k: en, x, y, x0: x, y0: y, mov: false }; if (!en && yeni(g).length && Math.hypot(72 - x, 268 - y) < 30) { U.el = null; const r = yeni(g).pop(); U.mek = { r, t0: performance.now(), n: 0 }; sound("page"); } });
    cv.addEventListener("pointermove", e => { const q = y2(e); if (U.mek) { if (U.mek.b) U.mek.b = q; return; } const E = U.el; if (!E) return; [E.x, E.y] = q; if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { E.mov = true; U.ogr = 1; sound(E.k === "fesat" ? "ates" : "tik"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; if (U.mek) U.mek.b = null; });
    cv.addEventListener("pointerup", e => { if (U.mek) { U.mek.b = null; return; } const E = U.el; U.el = null; if (!E) return; [E.x, E.y] = y2(e); const g = U.m.g;
      if (E.mov) { const h = hedef(g, E.k, E.x, E.y); if (h) { if (E.k !== "dev") U.sec = h; return ac("cz-ver", (E.k === "casus" ? "ag:" : E.k === "fesat" ? "fesat:" : "dev") + (E.k === "dev" ? "" : h)); } U.geri = { k: E.k, x: E.x, y: E.y - 8, t: performance.now() }; return sound("tap"); }
      const h = hedef(g, "casus", E.x, E.y); if (h) { sound("tap"); return ac("cz-sec", h); } }); }
}
function hedef(g, k, x, y) {
  if (k === "dev") return korsanlar(g).some(([a, b]) => Math.hypot(a - x, b - y) < 30) || (y < 240 && y > sehir("girit")[1] - 24 && x < sehir("halep")[0]) ? "deniz" : null;
  let en = null, m = 27; for (const c of saglar(g)) { const [a, b] = baskent(c), d = Math.hypot(a - x, b - y); if (d < m) { m = d; en = c; } } return en;
}

// ---------- görünmez mürekkep: mumu kâğıdın altında gezdir, yazı ısındıkça çıkar
const NX = 22, NY = 12, KX = 62, KY = 34, KW = 276, KH = 208;
function mektup(c, t, now, g, ac) {
  const M = U.mek, a = cik(k01((now - M.t0) / 380)); kut(c, `rgba(6,2,8,${0.82 * a})`, -200, -200, 800, 700);
  if (!M.met) { M.isi = new Float32Array(NX * NY); M.met = document.createElement("canvas"); M.mas = document.createElement("canvas"); for (const q of [M.met, M.mas]) { q.width = KW * 3; q.height = KH * 3; } M.lin = kir(M.met.getContext("2d"), M.r.t, 30); }
  const k = M.met.getContext("2d"); k.setTransform(3, 0, 0, 3, 0, 0); k.globalCompositeOperation = "source-over"; k.clearRect(0, 0, KW, KH); const n = M.lin.length, y0 = KH / 2 - (n - 1) * 12.500 + 4; k.font = "600 19px Cormorant Garamond, Georgia, serif"; k.textAlign = "center"; k.textBaseline = "middle"; k.fillStyle = "#4a1c08"; M.lin.forEach((l, i) => k.fillText(l, KW / 2, y0 + i * 25));
  const cw = KW / NX, ch = KH / NY, dt = Math.min(0.05, M.son ? (now - M.son) / 1000 : 0); M.son = now;
  if (M.b && !M.bit) { const bx = M.b[0] - KX, by = M.b[1] - KY - 26; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const d = Math.hypot((i + 0.5) * cw - bx, (j + 0.5) * ch - by); if (d < 46) M.isi[j * NX + i] = Math.min(1.6, M.isi[j * NX + i] + dt * 4.2 * (1 - d / 46)); } if (Math.random() < 0.04) sound("ates"); }
  if (M.bit) for (let i = 0; i < M.isi.length; i++) M.isi[i] = Math.max(1, M.isi[i]);
  let top = 0, ok = 0; const A = Math.floor((y0 - 12) / ch), B = Math.ceil((y0 + (n - 1) * 25 + 12) / ch), q = M.mas.getContext("2d"); q.setTransform(3, 0, 0, 3, 0, 0); q.clearRect(0, 0, KW, KH);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const v = M.isi[j * NX + i]; if (j >= A && j < B && i > 1 && i < NX - 2) { top++; if (v > 0.5) ok++; } if (v > 0.03) { const x = (i + 0.5) * cw, y = (j + 0.5) * ch, r = cw * 1.7, G = q.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, `rgba(0,0,0,${Math.min(1, v)})`); G.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = G; q.fillRect(x - r, y - r, 2 * r, 2 * r); } }
  M.n = ok / Math.max(1, top); if (!M.bit && M.n > 0.8) { M.bit = now; M.b = null; M.r.ok = 1; grow(g, "gozlem", 0.25); sound("chime"); setTimeout(() => sound("altin"), 250); }
  c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * 60); c.save(); c.shadowColor = "rgba(0,0,0,.8)"; c.shadowBlur = 30; kutu(c, "#ecd8a6", KX, KY, KW, KH, 5); c.restore(); for (let i = 1; i < 3; i++) { ciz(c, "rgba(120,70,30,.25)", 1.2, [[KX, KY + KH * i / 3], [KX + KW, KY + KH * i / 3]]); } isik(c, KX + 20, KY + KH - 20, 60, "150,90,40", 0.25); isik(c, KX + KW - 10, KY + 20, 60, "150,90,40", 0.25);
  // ısınan yer kızarır
  c.save(); c.beginPath(); c.rect(KX, KY, KW, KH); c.clip(); if (M.b) isik(c, M.b[0], M.b[1] - 26, 62, "255,170,60", 0.75 + 0.1 * Math.sin(t * 12)); c.globalAlpha = a * 0.16; c.drawImage(M.mas, KX, KY, KW, KH); c.restore(); c.globalAlpha = a;
  k.globalCompositeOperation = "destination-in"; k.drawImage(M.mas, 0, 0, KW, KH); c.drawImage(M.met, KX, KY, KW, KH);
  oval(c, "#7a1018", KX + KW / 2, KY + 5, 12, 12); oval(c, "#c8283a", KX + KW / 2, KY + 3.500, 11, 11); yazi(c, "☾", KX + KW / 2, KY + 4, 14, "#ffd0b0"); c.restore();
  if (M.b) { const [x, y] = M.b; kutu(c, "#f4e8c8", x - 5, y - 6, 10, 40, 3); oval(c, "#ff9a28", x + Math.sin(t * 11), y - 15, 5, 11); oval(c, "#fff4b8", x, y - 12, 2.6, 6.500); }
  else if (!M.bit) { const u = (t * 0.35) % 1, x = KX + 40 + (KW - 80) * u, y = KY + KH / 2 + 30; c.globalAlpha = Math.sin(u * Math.PI) * 0.8 * a; kutu(c, "#f4e8c8", x - 5, y - 6, 10, 36, 3); oval(c, "#ff9a28", x, y - 15, 5, 11); oval(c, "#fff4b8", x, y - 12, 2.6, 6.500); c.globalAlpha = 1; }
  yazi(c, M.bit ? _t("Devam etmek için dokun") : _t("Mumu mektubun altında gezdir"), 200, 262, 15, "#ffe8b8", "rgba(10,2,4,.9)");
}
function kir(k, t, en) { k.setTransform(1, 0, 0, 1, 0, 0); k.font = "600 19px Cormorant Garamond, Georgia, serif"; const L = []; let s = ""; for (const w of t.split(" ")) { if (s && k.measureText(s + " " + w).width > KW - en) { L.push(s); s = w; } else s = s ? s + " " + w : w; } L.push(s); return L; }
function mekKapat(ac) { const b = U.mek && U.mek.bit; U.mek = null; sound("page"); ac("cz-oku", b ? "1" : ""); }

export const gizliTut = () => !!((U.el && U.el.mov) || U.mek);
export const gizliBirak = () => { U.el = null; U.mek = null; };
export const gizliSec = c => { U.sec = c; };
export const gizliKon = c => { U.at[c] = performance.now(); };
export function gizliSayfa(g) {
  const I = ensureIst(g), S = saglar(g), now = monthIdx(g), az = v => g.c.osm.gold < v && _t("Hazine yetmiyor."); if (!S.includes(U.sec)) U.sec = S[0]; const c = U.sec, l = c ? I.net[c] || 0 : 0, R = I.rap.find(r => r.c === c && r.ok);
  const d = (k, ic, ad, z = {}) => `<button type="button" class="al-d${z.s || ""}" data-ist="${k}"${z.k ? ` disabled title="${esc(z.k)}"` : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${z.c ? `<u>${sayi(z.c)}</u>` : ""}${z.not ? `<small>${esc(z.not)}</small>` : ""}</button>`;
  const o = (ic, ad, v, kir) => `<div class="al-o${kir ? " kirik" : ""}">${simgeSvg(ic)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i></div>`;
  const c1 = scaledCost(g, 6 * (l + 1)), c2 = scaledCost(g, 10), c3 = scaledCost(g, 10 * (I.haf + 1)), f = 6 - now + I.fes, kis = g.m >= 10 || g.m <= 2;
  const ulke = c ? `<div class="al-k" data-bl="${esc(_t("Casus"))}" data-bi="goz"><div class="al-b cz-b"><i style="background:${COUNTRIES[c].col}"></i><div><b>${esc(COUNTRIES[c].short)}</b><small>${esc([_t("casus yok"), _t("bir adam"), _t("küçük ağ"), _t("güçlü ağ")][l])}</small></div><span class="cz-p">${[0, 1, 2].map(i => `<i class="${i < l ? "on" : ""}"></i>`).join("")}</span></div>${R ? `<p class="cz-r">${esc(R.t)}</p>` : ""}
    <div class="al-ds">${l < 3 ? d("ag:" + c, "goz", l ? _t("Ağı büyüt") : _t("Casus gönder"), { c: c1, k: az(c1), s: l ? "" : " ana" }) : ""}${l >= 2 ? d("fesat:" + c, "mum", _t("Fesat çıkar"), f > 0 ? { k: _t("Fesat altı ayda bir çıkarılabilir."), not: _t`${f} ay sonra` } : { c: c2, k: az(c2) }) : ""}</div></div>` : "";
  const yol = YOLLAR.map(Y => { const q = yolDurum(g, Y), n = I.kerv[Y.id] || 0, ins = (I.insa || {})[Y.id], b = scaledCost(g, 5 * (n + 1)); return `<div class="cz-y${q.open && q.s >= 35 ? "" : " kirik"}">${simgeSvg(Y.gemi ? "gemi" : "at")}<span>${esc(Y.t)}</span><i style="--k:${q.s}%"></i>${!q.open ? `<em>${esc(_t("Kapalı"))}</em>` : ins ? `<em>${esc(_t`${ins} ay`)}</em>` : n >= 3 ? `<em>✓</em>` : `<button type="button" class="al-d" data-ist="kerv:${Y.id}" aria-label="${esc(Y.sea ? _t("Liman ve fener yaptır") : _t("Kervansaray yaptır"))}"${az(b) ? ` disabled title="${esc(az(b))}"` : ""}>${simgeSvg("cekic")}<u>${sayi(b)}</u></button>`}</div>`; }).join("");
  const sf = sifreVar(g) ? `<button type="button" class="al-d ana cz-sf" data-rw="sifre">${simgeSvg("mektup")}<b>${esc(_t`Şifreli mektup: ${sifreAd(g)}`)}</b></button>` : "";
  return `<div class="im al cz"><div class="im-l"><canvas id="cz-cv" aria-label="${esc(_t("Gizli oda"))}"></canvas></div><div class="im-r">${sf}${ulke}
    <div class="al-m" data-bl="${esc(_t("Yollar"))}" data-bi="at"><div class="cz-yl">${yol}</div></div><div class="al-m" data-bl="${esc(_t("Deniz"))}" data-bi="gemi">${o("kilic", _t("Korsan"), I.kor, I.kor >= 50)}<div class="al-ds">${d("dev", "gemi", _t("Devriye"), I.dev > 0 ? { k: _t("Devriye zaten denizde."), not: _t`${I.dev} ay` } : kis ? { k: _t("Kışın deniz kapalı. Devriye Nisan ile Ekim arasında çıkar."), not: _t("Kışın deniz kapalı") } : { k: fleetTotal(g, "osm") < 10 && _t("Devriyeye çıkacak kadar gemi yok.") })}${I.haf < 2 ? d("haf", "kulak", _t("Hafiye tut"), { c: c3, k: az(c3) }) : ""}<button type="button" class="al-d" data-rw="ist-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div></div></div>`;
}
window.__gz = { U, ESYA, MY, baskent, korsanlar, yeni };
