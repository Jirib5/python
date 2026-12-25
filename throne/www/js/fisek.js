// Fişek Gecesi (2.35): yaz gecesi Haliç'e dört sal dizilir. Gökte bir şekil belirir; o şeklin salına bas, fitil yansın, kıvılcım şekle varınca bırak.
//  Sekiz istek; beşi tutarsa gök son bir kez baştan başa açılır. Yılda bir, haziran-eylül. Kabuk elmasa.js masaOyunu, bağlantı realmui act("fisek").
import { _t } from "./i18n.js";
import { logEv } from "./realm.js";
import { scaledCost, courtFx as fx } from "./court.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { has, k01, cik, azHareket } from "./canli.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";

const TAU = Math.PI * 2, TUR = 8, YETER = 5;
export const fisekBedel = g => scaledCost(g, 12);
const mevsimi = g => g.m >= 5 && g.m <= 8;
export const fisekVar = g => !!(g.court && g.court.sehzade && mevsimi(g) && g.court.fisekY !== g.y && g.owner.istanbul === "osm" && !(g.court.pad && g.court.pad.sefer && g.court.pad.sefer.sultan));
// Neden kapalı? Boşsa açıktır.
export const fisekNiye = g => g.court.fisekY === g.y ? _t("Bu yıl fişekler atıldı. Seneye yaza.") : !mevsimi(g) ? _t("Fişek gecesi yazın olur: haziranla eylül arası.") : !fisekVar(g) ? _t("Padişah İstanbul'da olmalı.") : g.c.osm.gold < fisekBedel(g) ? _t("Hazine yetmiyor.") : "";

// ---- şekiller: -1..1 kutusunda çizgiler; gökte önce hayali görünür, sonra tanelerden açılır
const yay = (r, a, b, n, x = 0) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(a + (b - a) * i / n) * r, Math.sin(a + (b - a) * i / n) * r]);
const SEK = {
  lale: { r: "255,96,78", c: "#ff604e", L: [[[0, .55], [-.5, .3], [-.68, -.25], [-.56, -.95], [-.26, -.42], [0, -1.05], [.26, -.42], [.56, -.95], [.68, -.25], [.5, .3], [0, .55]], [[0, .55], [0, 1.2]], [[0, 1.1], [-.45, .62]], [[0, 1.1], [.45, .62]]] },
  yildiz: { r: "255,212,96", c: "#ffd460", L: [Array.from({ length: 17 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 8, q = i % 2 ? 0.5 : 1.05; return [Math.cos(a) * q, Math.sin(a) * q]; })] },
  servi: { r: "126,240,140", c: "#7ef08c", L: [[[0, -1.2], [.24, -.6], [.4, .1], [.34, .6], [0, .82], [-.34, .6], [-.4, .1], [-.24, -.6], [0, -1.2]], [[0, .82], [0, 1.2]], [[0, -.7], [0, .6]]] },
  hilal: { r: "140,196,255", c: "#8cc4ff", L: [[...yay(1.05, 0.75, TAU - 0.75, 18), ...yay(.78, TAU - 0.98, 0.98, 14, .33)]] },
};
const AD = Object.keys(SEK);
for (const k of AD) {   // çizgi boyunca eşit aralıklı taneler
  const P = []; let boy = 0; for (const l of SEK[k].L) for (let i = 1; i < l.length; i++) boy += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
  for (const l of SEK[k].L) for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / boy * 64)); for (let j = 0; j < n; j++) P.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); }
  SEK[k].P = P;
}
const sekil = (c, k, x, y, s, r, w) => { for (const l of SEK[k].L) ciz(c, r, w, l.map(([a, b]) => [x + a * s, y + b * s])); };

// ---- oyun
const dik = O => O.b[1] > O.b[0], SU = O => dik(O) ? 440 : 246;   // suyun başladığı çizgi
const sal = (O, i) => dik(O) ? [48 + i * 88, 492] : [104 + i * 144, 279];
const hedef = (O, H) => { const s = azHareket() ? 0 : Math.sin(O.t * 0.8 + H.f) * H.g; return [H.x + s, H.y]; };
function yeniHedef(O) {
  const n = O.n, d = dik(O), k = AD[(O.k0 + n * 3 + (n > 3 ? 1 : 0)) % 4];
  O.H = { k, x: d ? 80 + has(n * 7 + O.sd) * 200 : 130 + has(n * 7 + O.sd) * 380, y: d ? 150 + has(n * 5 + O.sd + 3) * 170 : 84 + has(n * 5 + O.sd + 3) * 82, g: 6 + n * 3.4, f: n * 2, at: O.t, gor: O.t, sn: 8.5 - n * 0.42 };
}
// kıvılcımın yolu: saldan dümdüz çıkar, şekle doğru kıvrılır; u = 1 şeklin tam ortası, sonra aşar
const yol = (O, i, u) => { const [x0, y0] = sal(O, i), [x1, y1] = O.H ? hedef(O, O.H) : [x0, 80], v = Math.min(u, 1), a = 1 - v, cy = y1 + (y0 - y1) * 0.25; const x = a * a * x0 + 2 * a * v * x0 + v * v * x1, y = a * a * (y0 - 26) + 2 * a * v * cy + v * v * y1; return u <= 1 ? [x, y] : [x + (x1 - x0) * (u - 1) * 0.9, y - (u - 1) * 95]; };
const patlat = (O, k, x, y, s, iyi) => { O.P.push({ k, x, y, s, t: O.t, iyi, n: has(O.t * 9 + x) * 9 }); if (O.P.length > 16) O.P.shift(); };
function firlat(O, i, u) {
  const H = O.H; O.yak = null; if (!H) return; const [x, y] = yol(O, i, u), d = Math.abs(u - 1), ayni = AD[i] === H.k, tam = ayni && d <= 0.1, iyi = ayni && d <= 0.24; O.H = null; O.ara = O.t;
  O.ucus = { x, y, i, k: AD[i], t: O.t, tam, iyi, x0: sal(O, i)[0], y0: sal(O, i)[1] - 26 }; sound("yel");
  O.soz = !ayni ? _t("Başka sal!") : u < 1 && !iyi ? _t("Erken bıraktın!") : !iyi ? _t("Geç kaldın!") : tam ? _t("Tam ortası!") : _t("Güzel!");
}
const Y = {
  kur(O) { if (O.P) { O.H = null; O.yak = null; O.ucus = null; O.ara = O.t; return; } Object.assign(O, { P: [], n: 0, tut: 0, tam: 0, k0: Math.floor(Math.random() * 4), sd: Math.floor(Math.random() * 60), yak: null, H: null, ucus: null, ara: -9, son2: 0, cos: 0 }); yeniHedef(O); },
  bas(O, x, y) { if (O.son2 || !O.H || O.ucus) return; let e = -1, m = 74; AD.forEach((_, i) => { const [a, b] = sal(O, i), d = Math.hypot(x - a, (y - b) * 0.8); if (d < m) { m = d; e = i; } }); if (e < 0) return; O.yak = { i: e, t: O.t }; O.soz = ""; sound("kilit"); titre(12); },
  oyna() {}, birak(O) { if (O.yak) firlat(O, O.yak.i, fit(O)); },
  ipucu(O) { if (!O.H) return null; const s = sal(O, AD.indexOf(O.H.k)); return [s, [s[0], s[1] - 4]]; },
  adim(O) {
    if (O.H && !O.yak && O.dok && O.t - O.H.at > O.H.sn) { O.H = null; O.ara = O.t; O.n++; O.soz = _t("Şekil söndü."); O.soz2 = [O.soz, O.t]; }
    if (O.H && !O.dok) O.H.at = O.t;   // ilk dokunuşa kadar bekler
    if (O.yak && fit(O) > 1.42) firlat(O, O.yak.i, 1.42);
    const u = O.ucus; if (u && O.t - u.t > 0.34) { O.ucus = null; O.ara = O.t; O.n++; if (u.iyi) { O.tut++; O.cos = O.t; if (u.tam) O.tam++; } patlat(O, u.k, u.x, u.y, u.tam ? 62 : u.iyi ? 50 : 26, u.iyi); sound(u.iyi ? "def" : "hit"); if (u.iyi) { sound("altin"); titre(u.tam ? 45 : 18); } O.soz2 = [O.soz, O.t]; }
    if (!O.H && !O.ucus && !O.son2 && O.n < TUR && O.t - O.ara > 0.95) yeniHedef(O);
    if (O.n >= TUR && !O.son2 && !O.ucus && O.t - O.ara > 1.1) { O.kalan = Math.max(O.kalan, 9); if (O.tut < YETER) O.bit(false); else { O.son2 = O.t; O.sf = 0; } }
    if (O.son2) { const q = O.t - O.son2, h = azHareket() ? 5 : 13; while (O.sf < Math.min(h, q * h / 3) && O.sf < h) { const i = O.sf++, [w, b] = O.b; patlat(O, AD[i % 4], w * (0.12 + 0.76 * has(i * 3 + O.sd)), b * (dik(O) ? 0.16 : 0.18) + has(i * 5 + O.sd) * b * 0.32, 34 + has(i) * 34, 1); O.cos = O.t; sound(i % 3 ? "def" : "top"); } if (q > 3.4) O.bit(true); }
  },
  ciz(c, O, t) {
    if (!O.son) Y.adim(O); const [w, h] = O.b, su = SU(O), d = dik(O); gokyuzu(c, O, t, w, h, su);
    { const n = O.P.filter(p => t - p.t < 2).length, z = n > 2 ? 2 / n : 1; for (const p of O.P) havai(c, O, p, t, z); }
    const H = O.H; if (H) { const [x, y] = hedef(O, H), k = 1 - (t - H.at) / H.sn, S = SEK[H.k], g = 0.55 + 0.25 * Math.sin(t * 5), a = cik(k01((t - H.gor) / 0.4)); c.globalAlpha = a; isik(c, x, y, 78, S.r, 0.28 * g); sekil(c, H.k, x, y, 36, `rgba(${S.r},.28)`, 9); sekil(c, H.k, x, y, 36, `rgba(255,250,236,${g + 0.15})`, 2.2); c.strokeStyle = "rgba(255,240,200,.18)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 56, 0, TAU); c.stroke(); if (O.dok) { c.strokeStyle = k < 0.3 ? "#ff8a5a" : "#ffe2a0"; c.beginPath(); c.arc(x, y, 56, -Math.PI / 2, -Math.PI / 2 + TAU * k01(k)); c.stroke(); } c.globalAlpha = 1; }
    AD.forEach((k, i) => salCiz(c, O, i, k, t));
    if (O.yak && H) { const u = fit(O), i = O.yak.i; for (let v = 0; v < 1.4; v += 0.06) { const [x, y] = yol(O, i, v); oval(c, `rgba(255,236,190,${v < u ? 0.1 : 0.4})`, x, y, 1.7); } const [x, y] = yol(O, i, u), yk = Math.abs(u - 1) < 0.1; isik(c, x, y, yk ? 44 : 26, yk ? "255,255,220" : "255,190,90", 0.9); oval(c, "#fffbe8", x, y, yk ? 6 : 4); for (let j = 0; j < 7; j++) { const a = has(j + Math.floor(t * 24)) * TAU, r = 6 + has(j * 3 + Math.floor(t * 24)) * 13; ciz(c, "#ffd06a", 1.4, [[x + Math.cos(a) * 4, y + Math.sin(a) * 4], [x + Math.cos(a) * r, y + Math.sin(a) * r]]); } }
    const u = O.ucus; if (u) { const q = k01((t - u.t) / 0.34); for (let j = 0; j < 12; j++) { const v = q - j * 0.05; if (v < 0) break; const x = u.x0 + (u.x - u.x0) * v * v, y = u.y0 + (u.y - u.y0) * cik(v); oval(c, `rgba(255,${230 - j * 9},150,${0.9 - j * 0.07})`, x, y, 3.4 - j * 0.22); } }
    halk(c, O, t, w, h, d);
    const m = O.soz2, ma = m && !O.son2 ? 1 - k01((t - m[1] - 1) / 0.4) : 0; if (ma > 0) { c.globalAlpha = ma; c.font = '700 23px "Cormorant Garamond", Georgia, serif'; c.textAlign = "center"; c.strokeStyle = "rgba(8,8,26,.9)"; c.lineWidth = 6; c.fillStyle = "#ffe9b0"; c.strokeText(m[0], w / 2, su - 7); c.fillText(m[0], w / 2, su - 7); c.globalAlpha = 1; }
    for (let i = 0; i < TUR; i++) { const x = w / 2 + (i - (TUR - 1) / 2) * 17, y = d ? 74 : 60; oval(c, "rgba(10,10,30,.6)", x, y, 6); oval(c, i < O.tut ? "#ffd460" : "rgba(255,240,200,.22)", x, y, 4); }
  },
};
const fit = O => (O.t - O.yak.t) / (1.75 - Math.min(O.n, 7) * 0.085);   // fitil gittikçe hızlı yanar
function havai(c, O, p, t, z = 1) {   // tanelerden açılan şekil, sonra dökülen kıvılcım
  const q = t - p.t, S = SEK[p.k]; if (q > 3.2) return; const a = cik(k01(q / 0.42)), s = p.s * a, so = 1 - k01((q - 1.2) / 1.9), dus = Math.max(0, q - 0.7);
  if (q < 0.5) isik(c, p.x, p.y, p.s * 3.4, "255,250,230", 0.75 * z * (1 - q / 0.5)); isik(c, p.x, p.y, p.s * 2.6, S.r, 0.4 * so * z);
  const su = SU(O); isik(c, p.x, su + (su - p.y) * 0.32, p.s * 1.5, S.r, 0.3 * so * z); if (!p.iyi) { for (let i = 0; i < 16; i++) { const g = i / 16 * TAU, r = p.s * a * (0.5 + has(i + p.n) * 0.7); oval(c, `rgba(200,190,180,${0.7 * so})`, p.x + Math.cos(g) * r, p.y + Math.sin(g) * r + dus * dus * 16, 1.6); } return; }
  S.P.forEach(([x, y], i) => { const f = 0.6 + 0.4 * Math.sin(t * 14 + i * 2.3), X = p.x + x * s + (has(i + p.n) - 0.5) * dus * 9, Y0 = p.y + y * s + dus * dus * (9 + has(i * 3 + p.n) * 15); if (dus > 0.1) ciz(c, `rgba(${S.r},${0.35 * so})`, 1.2, [[X, Y0 - 3 - dus * 6], [X, Y0]]); oval(c, `rgba(${i % 3 ? S.r : "255,252,236"},${so * f})`, X, Y0, p.s * 0.034 + 0.5); });
  if (p.s > 55) for (let i = 0; i < 22; i++) { const g = i / 22 * TAU, r = p.s * 1.5 * cik(k01(q / 0.7)); oval(c, `rgba(255,236,180,${0.8 * so * (0.5 + 0.5 * Math.sin(t * 18 + i))})`, p.x + Math.cos(g) * r, p.y + Math.sin(g) * r + dus * dus * 12, 1.5); }
}
function gokyuzu(c, O, t, w, h, su) {
  c.fillStyle = dusey(c, ["#050818", "#101a48", "#2c2a5c", "#5a3a5a"], -60, su); c.fillRect(-900, -900, w + 1800, su + 900);
  for (let i = 0; i < 80; i++) oval(c, `rgba(255,248,224,${0.3 + 0.3 * Math.sin(t * 1.6 + i * 1.9)})`, -260 + has(i) * (w + 520), -120 + has(i + 90) * su * 0.98, 0.6 + has(i + 40) * 0.8);
  const y = su, S = "#0c1030"; const tepe = [[-900, y]]; for (let i = -6; i < 24; i++) tepe.push([i * 48, y - 16 - 12 * Math.sin(i * 0.9) - has(i + 7) * 8]); tepe.push([w + 900, y - 16], [w + 900, y]); cokgen(c, S, tepe);   // karşı yaka
  for (let i = -8; i < 26; i++) { const x = i * 31 + has(i + 3) * 14, b = 12 + has(i + 11) * 10; kutu(c, S, x, y - 14 - b, 20, b + 16, 1); oval(c, "rgba(255,206,110,.75)", x + 10, y - 10 - b * 0.4, 1.2); }
  const cami = (x, k) => { oval(c, S, x, y - 44 * k, 27 * k, 25 * k); kutu(c, S, x - 40 * k, y - 44 * k, 80 * k, 46 * k, 1); for (const a of [-27, 27]) oval(c, S, x + a * k, y - 42 * k, 13 * k); ciz(c, S, 1.6, [[x, y - 69 * k], [x, y - 79 * k]]); for (const a of [-50, 50]) { kutu(c, S, x + a * k - 2.4 * k, y - 92 * k, 4.8 * k, 94 * k, 0); cokgen(c, S, [[x + a * k - 3.4 * k, y - 91 * k], [x + a * k, y - 108 * k], [x + a * k + 3.4 * k, y - 91 * k]]); kutu(c, S, x + a * k - 4 * k, y - 72 * k, 8 * k, 3 * k, 0); } for (let i = 0; i < 7; i++) oval(c, "rgba(255,206,110,.8)", x + (i - 3) * 10 * k, y - 16 * k, 1.3); };
  cami(w * 0.3, 0.92); cami(w * 0.76, 0.66);
  c.fillStyle = dusey(c, ["#2a2850", "#0a1230"], su, h + 40); c.fillRect(-900, su, w + 1800, h + 1200);
  for (let i = 0; i < 34; i++) { const x = -200 + ((has(i) * (w + 400) + t * (5 + has(i + 5) * 8)) % (w + 400)), yy = su + 6 + has(i + 60) * (h - su), b = 10 + has(i + 9) * 22; ciz(c, `rgba(190,196,240,${0.1 + 0.08 * Math.sin(t * 2 + i)})`, 1.4, [[x, yy], [x + b, yy]]); }
}
function salCiz(c, O, i, k, t) {
  const [x, y0] = sal(O, i), y = y0 + Math.sin(t * 1.5 + i * 1.7) * 1.8, S = SEK[k], yn = O.yak && O.yak.i === i, is = O.H && O.H.k === k; isik(c, x, y + 20, 54, S.r, yn ? 0.4 : 0.2);
  kutu(c, "#3a2214", x - 37, y + 6, 74, 11, 5); kutu(c, "#6a4024", x - 37, y + 4, 74, 5, 2.5); for (const a of [-20, 0, 20]) ciz(c, "#8a5a30", 1.2, [[x + a, y + 4], [x + a, y + 9]]);
  kutu(c, "#7a1c26", x - 9, y - 22, 18, 27, 3); kutu(c, "#d9b25a", x - 10, y - 24, 20, 4, 2); kutu(c, "#d9b25a", x - 10, y, 20, 4, 2);   // havan
  oval(c, "rgba(12,10,30,.82)", x, y + 32, 16); c.strokeStyle = is ? "#fff2c8" : S.c; c.lineWidth = is ? 2.6 : 1.6; c.beginPath(); c.arc(x, y + 32, 16, 0, TAU); c.stroke(); sekil(c, k, x, y + 32, 8.6, S.c, 2.2);
  if (yn) { isik(c, x, y - 26, 30, "255,190,90", 0.8); for (let j = 0; j < 6; j++) { const a = -Math.PI * has(j + Math.floor(t * 20)), r = 5 + has(j + 4 + Math.floor(t * 20)) * 14; ciz(c, "#ffcf6a", 1.6, [[x, y - 25], [x + Math.cos(a) * r, y - 25 + Math.sin(a) * r]]); } }
}
function halk(c, O, t, w, h, d) {   // kıyıda arkası dönük seyirciler: gök açılınca zıplar, renkler sırtlarına vurur
  const son = O.P[O.P.length - 1], par = son && t - son.t < 1.6 ? 1 - (t - son.t) / 1.6 : 0, ses = O.cos ? k01(1 - (t - O.cos) / 1.4) : 0, y = d ? h - 34 : h + 6; if (d) cokgen(c, "#060918", [[-900, y + 2], [w * 0.3, y - 3], [w * 0.7, y + 3], [w + 900, y], [w + 900, h + 900], [-900, h + 900]]); for (let i = -14; i < (d ? 30 : 46); i++) { const x = i * 17 + has(i + 5) * 9, b = 15 + has(i + 25) * 9, z = ses && !azHareket() ? Math.abs(Math.sin(t * 9 + i * 1.3)) * 5 * ses : 0; oval(c, "#070a1c", x, y - z, 9, b); oval(c, "#070a1c", x, y - b - 3 - z, 5.4, 5); oval(c, i % 3 ? "#1c2348" : "#3a1a2c", x, y - b - 7 - z, 6.6, 4); if (ses > 0.3 && i % 4 === 0) { ciz(c, "#070a1c", 3, [[x - 6, y - b + 4 - z], [x - 11, y - b - 13 - z]]); ciz(c, "#070a1c", 3, [[x + 6, y - b + 4 - z], [x + 11, y - b - 13 - z]]); } if (par) { c.globalAlpha = par * 0.7; oval(c, SEK[son.k].c, x, y - b - 9.4 - z, 4.6, 1.4); c.globalAlpha = 1; } }
}
let cur = null;
export function fisekAc(g) {
  const s = Object.create(Y); s.kur = O => { cur = O; Y.kur(O); };
  return masaOyunu(g, { tur: "fisek", Y: s, bas: _t("Şeklin salına bas, varınca bırak"), iyi: _t("Gök donandı!"), kotu: _t("Fişekler erken bitti"), cik: _t("Çık"), sure: 82 }).then(r => {
    const O = cur; cur = null; if (!O || (r === null && !O.n)) return null;   // hiç atmadan çıkan para vermez, seneyi yakmaz
    return fisekYaz(g, O.tut, O.tam);
  });
}
export function fisekYaz(g, n, tam) {
  const C = g.court, A = C.adl, iyi = n >= YETER, E = []; C.fisekY = g.y; g.c.osm.gold -= fisekBedel(g); C.fisekR = Math.max(C.fisekR || 0, n);
  const san = n === TUR ? 7 : iyi ? 4 : 1, hal = Math.round(n * 0.9) + (tam >= 4 ? 2 : 0); fx.pres(g, san); fx.unrest(g, -0.006 * n); if (A && A.k) for (const k of ["reaya", "esnaf"]) if (A.k[k] != null) A.k[k] = clamp(A.k[k] + hal, 0, 100);
  E.push(_t`Şan +${san}`, _t`Halk +${hal}`); if (n >= 7) { for (const c of ["ven", "fra", "leh"]) if (g.c[c] && g.c[c].alive && !g.c.osm.wars.includes(c)) fx.rel(g, c, 3); E.push(_t("Elçiler hayran")); }
  logEv(g, _t("Haliç'te fişek gecesi"), iyi ? _t("Gök laleler ve yıldızlarla açıldı. İki yaka sabaha kadar bunu konuştu.") : _t("Fişeklerin çoğu sönük kaldı ama çocuklar yine de sevindi."), "hukumdar", ["osm"]);
  return { iyi, n, e: E.join(" · ") };
}
export const FISEK = { SEK, AD, yol, sal };
