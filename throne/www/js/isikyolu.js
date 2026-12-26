// Işık Yolu (2.43): gece Vâcidiye Medresesi'nin altı. Kubbedeki delikten ay ışığı girer; tunç aynalara dokunup ışığı yıldıza taşırsın.
// Birinci gece tek yıldız, ikinci gece ışığı ikiye bölen kristal, üçüncü gece karanlıkta aynaları çeviren biri: ışığı onun üstüne düşür.
// Yerleşimler elle değil, bilgisayarla sınandı: hepsinin çözümü var. Dik ekranda satır ile sütun yer değiştirir. Kayıt: S.w.isik = { n: biten gece, son: gün, bitti }
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, cagriDinle } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen } from "./callout.js";
import { sound } from "./audio.js";
import { cal } from "./seslendir.js";
import { person } from "./life.js";
import { ME } from "./sehzadeler.js";
import { k01, azHareket, has } from "./canli.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";

const TAU = Math.PI * 2, EN = 9, BOY = 5, C = 58;
// G: # sütun, m ayna, K kristal, H yıldız · m: aynaların ilk hâli · yon: ışığın girdiği satır · P: karanlıktaki adamın yolları
const GECE = [
  { G: "m.m....#...m..#.#.m....m.m..#..Hm........m...", m: 253, sat: 1, sure: 100 },
  { G: "..m.K...Hm.m....#......m..#mmm.mm....H#.m#...", m: 651, sat: 2, sure: 110 },
  { G: "......##..m..m.mmm....m.....m.m..##..m.......", m: 91, sat: 3, sure: 130, P: [[0, 1, 2, 3, 4, 5], [38, 39, 40, 41, 42, 43, 44], [23, 24, 25, 26]] },
];
const K = () => S && S.w.isik;
export function isikVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 9 || S.w.chapter >= 3) return false; const m = mod(), g = dayIndex(); if (m < 1200 || m > 1395) return false;
  const k = K(); if (k && (k.bitti != null || k.son === g)) return false; return ![S.w.kuyu, S.w.zirh, S.w.gozcu, S.w.kukla, S.w.buz, S.w.hsat].some(q => q && q.son === g);   // bir gecede tek sır
}
let acik = 0;
export const isikOn = () => !!acik;

// Işığın yolu: köşe noktaları, değdiği hücreler, yanan yıldızlar
function iz(O) {
  const G = O.G, kol = [], hucre = new Set(), yanan = new Set(), gor = new Set(), sira = [[-1, O.sat, 1, 0]];
  while (sira.length) {
    let [x, y, dx, dy] = sira.pop(); const L = [[x, y]];
    for (let n = 0; n < 120; n++) {
      x += dx; y += dy; if (x < 0 || y < 0 || x >= EN || y >= BOY) { L.push([x - dx * 0.4, y - dy * 0.4]); break; }
      const k = y * EN + x, z = k + "," + dx + "," + dy; if (gor.has(z)) { L.push([x, y]); break; } gor.add(z); const c = G[k];
      if (c === "#") { L.push([x - dx * 0.62, y - dy * 0.62]); break; } hucre.add(k);
      if (c === "H") { yanan.add(k); L.push([x, y]); break; }
      if (c === "m") { L.push([x, y]); [dx, dy] = O.A[k] ? [dy, dx] : [-dy, -dx]; } else if (c === "K") { L.push([x, y]); sira.push([x, y, -dy, -dx], [x, y, dy, dx]); break; }
    }
    kol.push(L);
  }
  return { kol, hucre, yanan };
}

const yildiz = (c, x, y, r, renk, d = 0) => { c.fillStyle = renk; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + d, q = i % 2 ? r * 0.55 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); };
// Mahzenin zemini: gökçe taş, üstüne altınla kazınmış usturlap; çevrede sivri kemerler
function zemin(c, O, t, dik) {
  const [W, H] = O.b; c.fillStyle = dusey(c, ["#0a0e1e", "#141a30", "#080a16"], -60, H + 60); c.fillRect(-900, -900, W + 1800, H + 1800);
  for (let i = -9; i < 20; i++) for (const alt of [0, 1]) {   // kemerler, ekranın dışına doğru sürer
    const s = 64, x = (dik ? W / 2 - 32 : W / 2 - 32) + (i - 5) * s, y = alt ? H + (dik ? 14 : 2) : O.oy - 12, u = alt ? 1 : -1; c.fillStyle = "#1c2440"; c.fillRect(x, alt ? y : y - 150, s, 150);
    c.fillStyle = "#05070f"; c.beginPath(); c.moveTo(x + 9, y + u * 4); c.lineTo(x + 9, y + u * 40); c.quadraticCurveTo(x + 10, y + u * 66, x + s / 2, y + u * 88); c.quadraticCurveTo(x + s - 10, y + u * 66, x + s - 9, y + u * 40); c.lineTo(x + s - 9, y + u * 4); c.fill(); c.strokeStyle = "rgba(120,140,196,.28)"; c.lineWidth = 2; c.stroke();
  }
  const [gx, gy] = dik ? [BOY, EN] : [EN, BOY]; kutu(c, "#070a16", O.ox - 10, O.oy - 10, gx * C + 20, gy * C + 20, 10);
  for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const v = has(i * 7 + j * 13); c.fillStyle = v > 0.66 ? "#28325a" : v > 0.33 ? "#232c50" : "#1f2747"; c.beginPath(); c.roundRect(O.ox + i * C + 1.2, O.oy + j * C + 1.2, C - 2.4, C - 2.4, 4); c.fill(); }
  const X = O.ox + gx * C / 2, Y = O.oy + gy * C / 2, r = Math.min(gx, gy) * C * 0.47; c.save(); c.beginPath(); c.rect(O.ox, O.oy, gx * C, gy * C); c.clip(); c.strokeStyle = "rgba(226,184,104,.26)"; c.lineWidth = 1.6; for (const q of [1, 0.88, 0.5, 1.7]) { c.beginPath(); c.arc(X, Y, r * q, 0, TAU); c.stroke(); }
  for (let i = 0; i < 48; i++) { const a = i * TAU / 48 + t * 0.01, q = i % 4 ? 0.93 : 0.88; c.beginPath(); c.moveTo(X + Math.cos(a) * r * q, Y + Math.sin(a) * r * q); c.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); c.stroke(); } c.beginPath(); c.arc(X + r * 0.22, Y - r * 0.12, r * 0.52, 0, TAU); c.stroke(); c.restore();
}
function sutun(c, x, y) { oval(c, "rgba(0,0,0,.45)", x + 5, y + 7, 25, 23); oval(c, "#4a5478", x, y, 25); oval(c, "#6a769e", x, y, 21); const g = c.createRadialGradient(x - 7, y - 8, 2, x, y, 20); g.addColorStop(0, "#a8b4d8"); g.addColorStop(1, "#56618a"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 17, 0, TAU); c.fill(); yildiz(c, x, y, 10, "#46507a"); }
function ayna(c, x, y, a, yan) {   // tunç ayak üstünde dönen cilalı ayna
  oval(c, "rgba(0,0,0,.42)", x + 3, y + 5, 23, 21); oval(c, "#5e3d14", x, y, 22); oval(c, yan ? "#c8923a" : "#96692a", x, y, 19.5); oval(c, "#2c1c10", x, y, 15.5); c.save(); c.translate(x, y); c.rotate(a);
  kutu(c, "#3a2208", -23, -6, 46, 12, 5); kutu(c, "#d8a848", -22, -5, 44, 10, 4); const g = c.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, yan ? "#ffffff" : "#8c9cc4"); g.addColorStop(0.5, yan ? "#dcecff" : "#c4d0ea"); g.addColorStop(1, yan ? "#ffffff" : "#7484ae"); c.fillStyle = g; c.beginPath(); c.roundRect(-19, -2.6, 38, 5.2, 2.6); c.fill(); oval(c, "#f0cc78", -22, 0, 3.4); oval(c, "#f0cc78", 22, 0, 3.4); c.restore();
}
function kristal(c, x, y, t, yan) { oval(c, "rgba(0,0,0,.4)", x + 3, y + 8, 18, 12); if (yan) isik(c, x, y, 44, "190,220,255", 0.6); cokgen(c, "#7ec0e8", [[x, y - 23], [x + 17, y], [x, y + 21], [x - 17, y]]); cokgen(c, "#d8f2ff", [[x, y - 23], [x + 17, y], [x, y + 4]]); cokgen(c, "#a4dcf6", [[x, y - 23], [x - 17, y], [x, y + 4]]); cokgen(c, "#4a8cc0", [[x - 17, y], [x, y + 21], [x, y + 4]]); oval(c, `rgba(255,255,255,${0.5 + 0.5 * Math.sin(t * 3)})`, x - 5, y - 9, 2.6); }
function hedef(c, x, y, t, yan) { if (yan) isik(c, x, y, 62, "255,220,130", 0.8); oval(c, "#4a3210", x, y, 25); oval(c, yan ? "#ffdf8a" : "#8a6a34", x, y, 22.5); oval(c, "#141a34", x, y, 19); yildiz(c, x, y, 17, yan ? "#fff4c8" : "#b08a48", yan ? t * 0.5 : 0); oval(c, yan ? "#ffc850" : "#2a2440", x, y, 5); }

const Y = {
  kur(O) {
    const g = O.esya, dik = O.b[0] < O.b[1]; O.dik = dik; O.ox = dik ? 35 : 59; O.oy = dik ? 66 : 62;
    if (O.A) return; O.G = g.G; O.sat = g.sat; O.A = {}; O.ac = {}; let i = 0; for (let k = 0; k < 45; k++) if (O.G[k] === "m") { O.A[k] = g.m >> i++ & 1; O.ac[k] = O.A[k] ? 1 : -1; }
    O.toz = Array.from({ length: 46 }, (_, i) => [has(i * 3), has(i * 5 + 1), has(i * 7 + 2)]); O.iz = iz(O); O.say = O.G.split("H").length - 1; O.don = -9; O.once = 0; if (g.P) O.D = { i: 0, u: 0, yon: 1, t: 0, saklan: 1.4, cev: 9, son: -9 };
  },
  yer: (O, x, y) => O.dik ? [O.ox + (y + 0.5) * C, O.oy + (x + 0.5) * C] : [O.ox + (x + 0.5) * C, O.oy + (y + 0.5) * C],
  hucre: (O, k) => Y.yer(O, k % EN, Math.floor(k / EN)),
  cevir(O, k) { O.A[k] ^= 1; O.don = O.t; O.iz = iz(O); const n = O.iz.yanan.size; if (n > O.once) { sound("chime"); titre(20); if (n < O.say) O.mesaj = [_t("Biri yandı!"), O.t]; } O.once = n; if (O.say && n === O.say && !O.son) setTimeout(() => O.bit(true), 500); },
  bas(O, x, y) {
    if (O.say && O.once === O.say) return; let b = -1, m = 40; for (const k in O.A) { const p = Y.hucre(O, +k), d = Math.hypot(p[0] - x, p[1] - y); if (d < m) { m = d; b = +k; } }
    if (b < 0) return; sound("kilit"); titre(8); Y.cevir(O, b);
  },
  oyna() {}, birak() {},
  ipucu(O) { const k = Object.keys(O.A).find(k => O.iz.hucre.has(+k)) ?? Object.keys(O.A)[0], p = Y.hucre(O, +k); return [[p[0] + 34, p[1] + 60], p]; },
  adam(O, t) {   // karanlıktaki adam: yolunda gidip gelir, ara sıra bir aynayı çevirir; ışık değince kaçıp başka yola saklanır
    const D = O.D, dt = Math.min(0.05, Math.max(0, t - D.t)); D.t = t; if (O.son) return; if (D.saklan > 0) { D.saklan -= dt; return; }
    const P = O.esya.P[D.i]; D.u += D.yon * dt * 1.15; if (D.u >= P.length - 1) { D.u = P.length - 1; D.yon = -1; } if (D.u <= 0) { D.u = 0; D.yon = 1; }
    if (O.dok) D.cev -= dt; if (D.cev <= 0) { D.cev = 12; const h = P[Math.round(D.u)], uz = k => Math.abs(k % EN - h % EN) + Math.abs(Math.floor(k / EN) - Math.floor(h / EN)), k = Object.keys(O.A).map(Number).sort((a, b) => uz(a) - uz(b))[0]; O.mesaj = [_t("Aynayı çevirdi!"), t]; sound("gicirti"); titre(40); D.el = [k, t]; Y.cevir(O, k); }
    if (O.iz.hucre.has(P[Math.round(D.u)])) { D.son = t; D.i++; D.yer = Y.nokta(O, P, D.u); sound("clang"); sound("kalp"); cal("nefes", { v: 1 }); titre([60, 30, 90]); if (D.i >= O.esya.P.length) { D.i--; return O.bit(true); } D.u = 0; D.yon = 1; D.saklan = 2; D.cev = 12; O.mesaj = [D.i === 1 ? _t("Işık değdi! Karanlığa kaçtı") : _t("Bir kez daha!"), t]; }
  },
  nokta(O, P, u) { const a = Y.hucre(O, P[Math.floor(u)]), b = Y.hucre(O, P[Math.min(P.length - 1, Math.floor(u) + 1)]), k = u % 1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; },
  ciz(c, O, t) {
    zemin(c, O, t, O.dik); const I = O.iz, G = O.G, az = azHareket(); for (const k in O.A) { const h = O.A[k] ? 1 : -1; O.ac[k] += (h - O.ac[k]) * (az ? 1 : 0.2); }
    // kubbedeki delikten inen ışık
    const [sx, sy] = Y.yer(O, -0.86, O.sat); isik(c, sx, sy, 60, "190,214,255", 0.8); oval(c, "#0a0e1c", sx, sy, 19); oval(c, "#c8d8f8", sx, sy, 15); oval(c, "#f6faff", sx - 1, sy - 1, 11.5); oval(c, "rgba(150,170,214,.6)", sx + 3, sy + 2, 3); oval(c, "rgba(150,170,214,.5)", sx - 4, sy - 4, 2);
    for (let k = 0; k < 45; k++) { const g = G[k]; if (g === "#") sutun(c, ...Y.hucre(O, k)); else if (g === "H") hedef(c, ...Y.hucre(O, k), t, I.yanan.has(k)); else if (g === "K") kristal(c, ...Y.hucre(O, k), t, I.hucre.has(k)); else if (g === "m") ayna(c, ...Y.hucre(O, k), O.ac[k] * Math.PI / 4, I.hucre.has(k)); }
    // ışık kolları ve içlerinde uçuşan toz
    c.save(); c.globalCompositeOperation = "lighter"; const f = 0.86 + 0.14 * Math.sin(t * 2.3), g = k01((t - O.don) / 0.25) * 0.5 + 0.5; for (const L of I.kol) { const Q = L.map(p => Y.yer(O, ...p)); if (L[0][0] < 0) Q[0] = [sx, sy]; ciz(c, `rgba(110,150,255,${0.13 * f * g})`, 30, Q); ciz(c, `rgba(150,190,255,${0.26 * f * g})`, 13, Q); ciz(c, `rgba(236,244,255,${0.85 * g})`, 3.4, Q);
      for (let i = 1; i < Q.length; i++) { const [a, b] = [Q[i - 1], Q[i]]; for (let j = 0; j < 5; j++) { const z = O.toz[(i * 5 + j) % 46], u = (z[0] + t * 0.05 * (1 + z[1])) % 1, dik = Math.abs(a[0] - b[0]) < 1; oval(c, `rgba(255,255,255,${0.5 + 0.4 * Math.sin(t * 3 + z[2] * 9)})`, a[0] + (b[0] - a[0]) * u + (dik ? (z[2] - 0.5) * 20 : 0), a[1] + (b[1] - a[1]) * u + (dik ? 0 : (z[2] - 0.5) * 20), 1.1 + z[1]); } } } c.restore();
    if (O.D) {
      const D = O.D; Y.adam(O, t); const P = O.esya.P[D.i], q = t - D.son; if (D.yer && q < 0.9) { const [x, y] = D.yer; isik(c, x, y, 110 * (1 + q), "220,234,255", 0.8 * (1 - q / 0.9)); Y.golge(c, x, y, t, 1, 1 - k01((q - 0.4) / 0.5), 1); }
      if (D.saklan <= 0 && !O.son) { const [x, y] = Y.nokta(O, P, D.u); isik(c, x, y, 40, "120,80,160", 0.35); Y.golge(c, x, y, t, D.yon, 1); }
      if (O.son && O.ok && D.yer) { isik(c, ...D.yer, 130, "230,240,255", 0.7); Y.golge(c, ...D.yer, t, 1, 1, 1); }
      for (let i = 0; i < 3; i++) yildiz(c, ...(O.dik ? [O.b[0] / 2 - 22 + i * 22, O.oy + EN * C + 20] : [O.ox + EN * C + 28, O.oy + BOY * C / 2 - 26 + i * 26]), 8.5, i < D.i + (O.ok ? 1 : 0) ? "#ffe08a" : "rgba(160,176,220,.4)");
    }
    const v = c.createRadialGradient(O.b[0] / 2, O.b[1] / 2, 130, O.b[0] / 2, O.b[1] / 2, 560); v.addColorStop(0, "rgba(4,6,16,0)"); v.addColorStop(1, "rgba(4,6,16,.8)"); c.fillStyle = v; c.fillRect(-900, -900, O.b[0] + 1800, O.b[1] + 1800);
  },
  golge(c, x, y, t, yon, a, dur, boy = 66) { c.save(); c.globalAlpha = a; person(c, x, y + 24, boy, { t, act: dur ? "stand" : "walk", dir: yon, robe: "#2a2438", sash: "#4a3a5a", hat: "kulah", hatColor: "#3a324c", beard: "#d8d4e0", beardLen: 1, seed: 41, yav: "isikadam" + (boy > 66 ? "b" : "") }); c.restore(); },
};
const isikOyna = n => masaOyunu(null, { tur: "isik", esya: GECE[n], Y, bas: n < 2 ? n ? _t("İki yıldızı da yak") : _t("Aynalara dokun, ışığı yıldıza taşı") : _t("Işığı adamın üstüne düşür"), iyi: n < 2 ? _t("Yıldız uyandı!") : _t("Yakaladın!"), kotu: _t("Ay buluta girdi"), cik: _t("Çık"), sure: GECE[n].sure });

// ---- hikâye
function mahzenArt(c, w, h, t, o = {}) {   // kemerli mahzen, kubbeden inen tek ışık
  c.fillStyle = dusey(c, ["#060814", "#161d38", "#0a0d1c"], 0, h); c.fillRect(0, 0, w, h); const n = 5, s = w / n;
  for (let i = 0; i < n; i++) { const x = i * s, y = h * 0.8; c.fillStyle = "#232c4e"; c.fillRect(x, 0, s, y); c.fillStyle = "#070a16"; c.beginPath(); c.moveTo(x + s * 0.14, y); c.lineTo(x + s * 0.14, h * 0.42); c.quadraticCurveTo(x + s * 0.16, h * 0.2, x + s / 2, h * 0.08); c.quadraticCurveTo(x + s * 0.84, h * 0.2, x + s * 0.86, h * 0.42); c.lineTo(x + s * 0.86, y); c.fill(); c.strokeStyle = "rgba(130,150,206,.3)"; c.lineWidth = 2; c.stroke(); }
  c.fillStyle = "#1c2444"; c.fillRect(0, h * 0.8, w, h * 0.2); const X = w * 0.62, Yy = h * 0.72; c.save(); c.globalCompositeOperation = "lighter"; cokgen(c, "rgba(150,186,255,.2)", [[w * 0.4 - 8, 0], [w * 0.4 + 14, 0], [X + 18, Yy], [X - 14, Yy]]); ciz(c, "rgba(230,240,255,.85)", 2.6, [[w * 0.4, 0], [X, Yy], [w * 0.97, h * 0.34]]); c.restore();
  ayna(c, X, Yy, -0.5 + Math.sin(t * 0.7) * 0.05, 1); isik(c, X, Yy, h * 0.3, "200,220,255", 0.5); hedef(c, w * 0.95, h * 0.34, t, !o.sonuk); if (o.adam) Y.golge(c, w * 0.82, h * 0.94 - 24, t, -1, 1, 1, h * 0.52); person(c, w * 0.24, h * 0.94, h * 0.56, { ...ME, act: "stand", t, dir: 1 });
  for (let i = 0; i < 18; i++) oval(c, `rgba(220,232,255,${0.3 + 0.3 * Math.sin(t * 2 + i)})`, w * (0.4 + 0.22 * ((has(i) + t * 0.03) % 1)) + (has(i + 9) - 0.5) * 16, Yy * ((has(i) + t * 0.03) % 1), 1.2);
}
// Sır Duvarı'ndaki eşya: tunç ayna, içinde bir yıldız. −1…1 birim
export function tuncAyna(c, t = 0) { oval(c, "#4a3010", 0, -0.12, 0.62); oval(c, "#c8923a", 0, -0.12, 0.56); oval(c, "#8ea4d0", 0, -0.12, 0.45); oval(c, "#c8d8f4", -0.06, -0.2, 0.32, 0.26); yildiz(c, 0, -0.12, 0.26, `rgba(255,236,170,${0.75 + 0.25 * Math.sin(t * 2)})`, t * 0.2); kutu(c, "#6a4416", -0.09, 0.42, 0.18, 0.44, 0.06); kutu(c, "#c8923a", -0.06, 0.44, 0.12, 0.38, 0.05); }
async function gir() {
  acik = 1; let r; const k0 = K() || { n: 0, son: -1 }, n = k0.n; try { r = await isikOyna(n); } finally { acik = 0; } if (!r) return r === false ? _t("Ay buluta girdi, mahzen karardı. Bulut geçince yine deneyebilirsin.") : null;
  const k = S.w.isik ||= k0; k.n = n + 1; k.son = dayIndex(); addCounter("isik"); growTrait("zeka", 1.4); growTrait("gozlem", 0.8); let s;
  if (n === 0) { earn(12, _t("Işık yolu")); journal(_t("Vâcidiye Medresesi'nin altında tunç aynalı bir mahzen var. Ay ışığını yıldıza taşıyınca duvarda bir raf açıldı."), "olay", ["sir"]); s = _t("Rafta tozlu bir levha: \"Burada göğü ölçerdik. Işığı söndürmeyin.\"\n\nAma aynaların tozu yeni silinmiş."); }
  else if (n === 1) { earn(16, _t("Işık yolu")); journal(_t("İki yıldız birden yanınca zeminde bir gök haritası belirdi. Yanında taze ayak izleri vardı."), "gozlem", ["sir"]); s = _t("Zeminde gümüşten bir gök haritası parladı. Üstünde taze ayak izleri var: yalın ayak.\n\nİzler ışığa hiç basmamış."); }
  else s = await sonu(k); save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("isik_bitti"); earn(30, _t("Işık yolu")); growTrait("gozlem", 1.5); journal(_t("Aynaları çeviren, kör müneccim Halis Dede'ymiş. Otuz yıldır her gece ışığı hocasının mezar taşına yolluyormuş."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "isik_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Karanlıkta yürüyen müneccim"), text: _t("Halis Dede kör. Işıktan kaçmıyor, onu bozmamaya çalışıyormuş. Otuz yıldır her gece ayı hocasının mezar taşına yolluyor."), art: (c, w, h, t) => mahzenArt(c, w, h, t, { adam: 1 }), buttons: [
    { text: _t("Bu gece ışığı sen yolla"), main: true, fn: () => { growTrait("sabir", 2.5); ver(_t("Son aynayı sen çevirdin. Halis Dede elini mezar taşına koydu: \"Geldi,\" dedi. \"Bu gece daha sıcak.\"")); } },
    { text: _t("Gökte ne gördüğünü anlat"), fn: () => { growTrait("zeka", 2.5); ver(_t("Ona yıldızları tek tek saydın. Birinde durdu: \"O yoktu,\" dedi. \"O yeni doğmuş, şehzadem.\"")); } },
    { text: _t("Kimi duyduğunu sor"), fn: () => { growTrait("siyasi", 2.5); ver(_t("\"Bir adam gelir,\" dedi. \"Yüzüğü taşa değince ses çıkarır. Ağır, soğuk bir taş.\"")); } },
  ] }));
}
async function ac(sc) { const s = await gir(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Işık yolu"), minutes: 25, kind: "zihinsel", mental: 2, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "avlu" && R.isik) { R.isik = 0; if (isikVar()) setTimeout(() => R.scene && !acik && ac(sc), 350); } return null; });
sceneExtras.push((sc, yer) => yer !== "avlu" || !isikVar() ? null : { sir: ["isik", K() && K().n], text: "★ " + (K() && K().n ? _t("Aynalı mahzene yine in") : _t("Medresenin altındaki ışığa bak")), fn: () => ac(sc) });
let soylendi = -1;
cagriDinle(() => {   // gece bir kez haber verir
  if (!isikVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "isik", kind: "call", kicker: _t("Vâcidiye Medresesi"), title: [_t("Eski medresenin altından ışık sızıyor"), _t("Mahzende ikinci bir yıldız belirdi"), _t("Biri karanlıkta aynaları çeviriyor")][n], art: (c, w, h, t) => mahzenArt(c, w, h, t, { sonuk: !n, adam: n === 2 }), buttons: [{ text: _t("Mahzene in"), main: true, fn: () => { R.isik = 1; hooks.goPlace && hooks.goPlace("avlu"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
