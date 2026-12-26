// Boğaz müdafaası (2.49): düşman donanması Çanakkale'den İstanbul'a süzülür. Kabuk elmasa.js masaOyunu.
//  Denize dokun: yakın kale oraya gülle atar. Gülle yoldadır, gemi yürür: önüne at. Üç gemi geçerse kaybedersin.
//  Zincir kulesine dokun: zincir bir kez gerilir, gemiler beş nefes yığılır. Alan (u, v): u Ege'den İstanbul'a, v kıyıdan kıyıya; dik ekranda gemiler yukarı çıkar.
import { _t } from "./i18n.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { yagis } from "./sahnehava.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { k01, has, yumusak } from "./canli.js";
import { logEv } from "./realm.js";
import { denizDusman } from "./devran.js";
import { courtFx as fx } from "./court.js";
import { COUNTRIES } from "./world.js";

export const SURE = 95; const GECEN = 3, ZINCIR = 5.5, ZU = 0.87;
const KALE = [[0.42, 0.0], [0.6, 1.0]], KULE = [ZU, 0.0];
// tür: can, hız (u/sn), boy
const TUR = { kad: { can: 1, hiz: 0.15, boy: 21 }, kal: { can: 2, hiz: 0.095, boy: 27 }, bas: { can: 4, hiz: 0.07, boy: 36 } };
export function diz(r = Math.random) {   // geliş sırası: [saniye, tür, kulvar]
  const L = [], S = "kad kad kal kad kad kad kal kad kal kad kad kad kal kad bas kad kad".split(" "); let t = 0.6, e = 0.5;
  S.forEach((x, i) => { let v; do v = 0.24 + r() * 0.52; while (Math.abs(v - e) < 0.12); e = v; L.push([t, x, v]); t += i < 3 ? 3.4 : i < 8 ? 2.5 : i % 3 ? 1.9 : 3; });
  return L;
}
const Y = {
  kur(O) {
    const dik = O.b[1] > O.b[0]; O.dik = dik; O.kis = !!O.g && (O.g.m === 11 || O.g.m <= 1); O.L = O.L || diz(); O.g1 = O.g1 || []; O.top = O.top || []; O.iz = O.iz || []; O.gec = O.gec || 0; O.bat = O.bat || 0; O.sn = O.sn || 0; O.z = O.z || 0;
    O.yer = (u, v) => dik ? [40 + v * 280, 560 - u * 440] : [24 + u * 592, 96 + v * 218];
    O.ters = (x, y) => dik ? [(560 - y) / 440, (x - 40) / 280] : [(x - 24) / 592, (y - 96) / 218];
    O.k = KALE.map((q, i) => ({ p: O.yer(...q), gul: O.k ? O.k[i].gul : 3, dol: O.k ? O.k[i].dol : 0, gz: O.k ? O.k[i].gz : -9 })); O.kule = O.yer(...KULE);
  },
  bas(O, x, y) {
    if (O.sn && Math.hypot(x - O.kule[0], y - O.kule[1]) < 34) { if (!O.z) { O.z = O.sn; sound("kilit"); titre([30, 30, 60]); O.mesaj = [_t("Zincir gerildi!"), O.t]; } return; }
    const [u, v] = O.ters(x, y); if (v < -0.02 || v > 1.02) return;
    const k = O.k.filter(q => q.gul > 0).sort((a, b) => Math.hypot(a.p[0] - x, a.p[1] - y) - Math.hypot(b.p[0] - x, b.p[1] - y))[0]; if (!k) { sound("tik"); return; }
    k.gul--; k.gz = O.t; const d = Math.hypot(k.p[0] - x, k.p[1] - y); O.top.push({ a: [...O.ters(...k.p)], b: [u, v], t: O.sn, s: 0.35 + d / 480 }); sound("top"); titre(18);
  },
  oyna() { /* dokunuş yeter */ }, birak() { /* dokunuş yeter */ },
  ipucu: O => [O.yer(0.2, 0.7), O.yer(0.34, 0.42)],
  ciz(c, O, t) {
    const dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; if (O.dok && !O.son) adim(O, dt);
    const [W, H] = O.b, aci = O.dik ? -Math.PI / 2 : 0;
    { const s = O.dik ? c.createLinearGradient(0, H * 0.75, 0, -90) : c.createLinearGradient(W * 0.12, 0, W + 110, 0); ["#1d4668", "#2f5f86", "#8a6a8c", "#ec9c5c"].forEach((r, i) => s.addColorStop(i / 3, r)); c.fillStyle = s; } c.fillRect(-900, -900, W + 1800, H + 1800);
    for (let i = 0; i < 90; i++) { const u = (has(i * 3) * 1.6 + t * 0.018 * (1 + has(i))) % 1.6 - 0.3, [x, y] = O.yer(u, has(i * 7) * 1.1 - 0.05), g = 5 + has(i + 5) * 9; ciz(c, `rgba(255,236,210,${0.1 + 0.16 * Math.abs(Math.sin(t * 1.3 + i))})`, 1.4, [[x - g, y], [x, y - 1.6], [x + g, y]]); }
    { const [x, y] = O.yer(1.12, 0.5); isik(c, x, y, 190, "255,226,150", 0.75); }
    kiyi(c, O, 0); kiyi(c, O, 1);
    // zincir
    const [zx, zy] = O.kule, zo = O.yer(ZU, 1), ger = O.z && O.sn - O.z < ZINCIR ? yumusak(k01((O.sn - O.z) * 2.5)) : 0;
    if (ger) { const n = 26; for (let i = 0; i <= n; i++) { const q = i / n, s = Math.sin(q * Math.PI) * 7 * (1.2 - ger), x = zx + (zo[0] - zx) * q + (O.dik ? 0 : s), y = zy + (zo[1] - zy) * q + (O.dik ? s : 0); c.globalAlpha = ger; oval(c, i % 2 ? "#3a3a42" : "#8a8a96", x, y, i % 2 ? 3.4 : 4.6, i % 2 ? 4.6 : 3.4); } c.globalAlpha = 1; }
    // gemiler
    for (const g of O.g1) { const [x, y] = O.yer(g.u, g.v); gemi(c, x, y, g, aci, t, O); }
    // kaleler ve kule
    O.k.forEach((k, i) => kale(c, k, i, O, t)); kule(c, zx, zy, t, !O.z && O.g1.length > 2, O.z);
    // gülleler
    for (const b of O.top) { const q = k01((O.sn - b.t) / b.s), u = b.a[0] + (b.b[0] - b.a[0]) * q, v = b.a[1] + (b.b[1] - b.a[1]) * q, [x, y] = O.yer(u, v), h = Math.sin(q * Math.PI) * 46, [hx, hy] = O.yer(...b.b); c.globalAlpha = 0.75; c.strokeStyle = "#ffe9b0"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(hx, hy, 15 - q * 7, (15 - q * 7) * 0.7, 0, 0, 7); c.stroke(); c.globalAlpha = 0.3; oval(c, "#000", x, y, 4, 2.4); c.globalAlpha = 1; oval(c, "#14121a", x, y - h, 4.6); oval(c, "#6a6472", x - 1.4, y - h - 1.4, 1.5); }
    // su sütunu, patlama
    O.iz = O.iz.filter(e => O.t - e.t < 1); for (const e of O.iz) { const q = O.t - e.t, [x, y] = O.yer(...e.p); if (e.v) { isik(c, x, y, 46 * (1 - q * 0.6), "255,170,70", 0.9 * (1 - q)); for (let i = 0; i < 9; i++) { const a = i * 0.7 + e.t, r = 34 * yumusak(q); oval(c, i % 2 ? "#5a3a22" : "#ffb347", x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 - Math.sin(q * Math.PI) * 16, 3.4 * (1 - q)); } } else { c.globalAlpha = 1 - q; for (let i = -2; i < 3; i++) ciz(c, "#eaf4fa", 3, [[x + i * 4, y], [x + i * 6, y - Math.sin(q * Math.PI) * (26 - Math.abs(i) * 7)]]); c.strokeStyle = "#eaf4fa"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, 24 * q, 13 * q, 0, 0, 7); c.stroke(); c.globalAlpha = 1; } }
    if (O.kis) yagis(c, W, H, t, "kar");
    if (O.son && !O.ok) { c.fillStyle = `rgba(90,10,0,${0.35 * k01((O.t - O.son) * 3)})`; c.fillRect(-900, -900, W + 1800, H + 1800); }
    // kaç gemi kaldı, kaçı geçti
    const kal = O.L.length + O.g1.filter(g => !g.o).length, ux = O.dik ? W / 2 : 92, uy = O.dik ? 82 : 62; kutu(c, "rgba(14,8,14,.72)", ux - 74, uy - 13, 148, 26, 13); c.font = "700 15px Georgia, serif"; c.textBaseline = "middle"; c.textAlign = "left"; c.fillStyle = "#ffe9b0"; minik(c, ux - 54, uy, "#e9dcc0"); c.fillText(String(kal), ux - 38, uy + 1); for (let i = 0; i < GECEN; i++) oval(c, i < O.gec ? "#e0483a" : "rgba(255,255,255,.22)", ux + 14 + i * 20, uy, 6.5); c.textBaseline = "alphabetic";
  },
};
function adim(O, dt) {
  O.sn += dt; while (O.L.length && O.L[0][0] <= O.sn) { const [, tur, v] = O.L.shift(), T = TUR[tur]; O.g1.push({ tur, u: -0.09, v, v0: v, can: T.can, hz: T.hiz * (0.94 + Math.random() * 0.12), f: Math.random() * 6 }); if (tur === "bas") { sound("horn"); O.mesaj = [_t("Amiral gemisi!"), O.t]; } }
  const ger = O.z && O.sn - O.z < ZINCIR;
  for (const g of O.g1) {
    if (g.o) { g.o += dt; continue; } const u0 = g.u; g.u += g.hz * dt; g.v = g.v0 + Math.sin(O.sn * 0.5 + g.f) * 0.035;
    if (ger && u0 <= ZU - 0.04 && g.u > ZU - 0.04) g.u = ZU - 0.04;
    if (g.tur !== "kad" && !g.ate) O.k.forEach((k, i) => { if (!g.ate && Math.abs(g.u - KALE[i][0]) < 0.02 && Math.abs(g.v - KALE[i][1]) < 0.62) { g.ate = O.t; k.gul = 0; k.dol = 0; k.vur = O.t; sound("top"); titre([30, 40, 30]); O.mesaj = [_t("Kaleye ateş ediyorlar!"), O.t]; } });
    if (g.u > 1.04) { g.o = 9; O.gec++; sound("can"); titre([50, 40, 50]); if (O.gec >= GECEN) { O.bit(false); return; } O.mesaj = [_t("Bir gemi geçti!"), O.t]; }
  }
  for (const k of O.k) if (k.gul < 3) { k.dol += dt; if (k.dol > 1.05) { k.dol = 0; k.gul++; } }
  for (const b of O.top.filter(q => O.sn - q.t >= q.s)) {
    const [bx, by] = O.yer(...b.b); let vur = null; for (const g of O.g1) if (!g.o) { const [x, y] = O.yer(g.u, g.v), a = TUR[g.tur].boy, dx = (O.dik ? by - y : bx - x) / (a + 4), dy = (O.dik ? bx - x : by - y) / (a * 0.5 + 8); if (dx * dx + dy * dy < 1) { vur = g; break; } }
    O.iz.push({ p: b.b, t: O.t, v: !!vur }); if (vur) { vur.can--; vur.sar = O.t; sound(vur.can ? "wood" : "bozgun"); titre(vur.can ? 25 : [40, 30, 70]); if (!vur.can) { vur.o = 0.01; O.bat++; } } else sound("pour");
  }
  O.top = O.top.filter(q => O.sn - q.t < q.s); O.g1 = O.g1.filter(g => !(g.o > 2.4));
  if (!O.L.length && !O.g1.some(g => !g.o)) O.bit(true);
}
// kuşbakışı gemi: gövde, kürekler, yelken; batarken döner ve küçülür
function gemi(c, x, y, g, aci, t, O) {
  const T = TUR[g.tur], L = T.boy, B = L * 0.33, q = g.o ? k01(g.o / 2.2) : 0; c.save(); c.translate(x, y); c.rotate(aci + Math.sin(t * 0.9 + g.f) * 0.05 + q * 0.9); const s = 1 - q * 0.45; c.scale(s, s); c.globalAlpha = 1 - q * q;
  if (!g.o) for (const k of [-1, 1]) ciz(c, "rgba(240,248,255,.5)", 1.6, [[L * 0.8, k * B * 0.5], [-L * 0.4, k * B * 1.5], [-L * 1.4, k * B * 2]]);
  c.fillStyle = "rgba(8,14,30,.35)"; c.beginPath(); c.ellipse(3, 5, L * 1.05, B * 1.2, 0, 0, 7); c.fill();
  if (g.tur === "kad") { const a = Math.sin(t * 4 + g.f) * 0.32; for (let i = -4; i < 5; i++) for (const k of [-1, 1]) ciz(c, "#d8b078", 1.3, [[i * L * 0.16, k * B * 0.8], [i * L * 0.16 - Math.sin(a) * 10, k * (B + 10)]]); }
  const govde = (r, k) => { c.fillStyle = r; c.beginPath(); c.moveTo(L * 1.1 * k, 0); c.quadraticCurveTo(L * 0.5, B * 1.35 * k, -L * 0.85 * k, B * 0.85 * k); c.lineTo(-L * 0.95 * k, 0); c.lineTo(-L * 0.85 * k, -B * 0.85 * k); c.quadraticCurveTo(L * 0.5, -B * 1.35 * k, L * 1.1 * k, 0); c.fill(); };
  govde(g.tur === "bas" ? "#5a1c22" : "#4a2c1a", 1); govde(g.tur === "bas" ? "#c8a25a" : "#a87a4a", 0.78); ciz(c, "rgba(60,34,18,.5)", 1, [[-L * 0.7, 0], [L * 0.8, 0]]); kutu(c, g.tur === "bas" ? "#8a2a30" : "#7a5030", -L * 0.84, -B * 0.6, L * 0.3, B * 1.2, 2);
  const yel = (px, w, k) => { const r = 5 + 1.5 * Math.sin(t * 2 + g.f + px); c.fillStyle = k; c.beginPath(); c.moveTo(px, -w); c.quadraticCurveTo(px + r * 2.4, 0, px, w); c.quadraticCurveTo(px + r * 0.7, 0, px, -w); c.fill(); ciz(c, "#4a2c1a", 2, [[px, -w - 1.5], [px, w + 1.5]]); };
  const kum = g.tur === "bas" ? "#f6e2b0" : "#f2ece0"; if (g.tur !== "kad") yel(-L * 0.3, B * 1.35, kum); yel(L * 0.2, B * (g.tur === "kad" ? 1.25 : 1.6), kum); if (g.tur === "bas") { yel(L * 0.62, B, kum); ciz(c, "#b8343c", 3, [[L * 0.25, -B * 1.1], [L * 0.25, B * 1.1]]); }
  cokgen(c, "#b8343c", [[-L * 0.9, 0], [-L * 1.35, -4 + Math.sin(t * 6) * 2], [-L * 1.35, 4 + Math.sin(t * 6) * 2]]);
  if (g.can < T.can || g.o) for (let i = 0; i < 3; i++) { const u = (t * 0.8 + i / 3) % 1; c.globalAlpha = (1 - u) * 0.6 * (1 - q); oval(c, i ? "#3a3438" : "#ffa040", -L * 0.1 - u * 16, Math.sin(i * 2 + t) * 4, 4 + u * 8); }
  c.restore(); if (!g.o && T.can > 1) for (let i = 0; i < T.can; i++) oval(c, i < g.can ? "#ffe08a" : "rgba(20,10,20,.6)", x + (i - (T.can - 1) / 2) * 8, y - (O.dik ? L + 10 : B * 1.6 + 9), 2.8);
}
const minik = (c, x, y, r) => { cokgen(c, r, [[x - 10, y + 3], [x + 10, y + 3], [x + 6, y + 8], [x - 6, y + 8]]); cokgen(c, r, [[x, y - 9], [x + 8, y + 1], [x, y + 1]]); };
function kiyi(c, O, y) {   // iki yaka: kum, ot, zeytin ağaçları
  const D = y ? 1 : -1, k = (u, d) => { const p = O.yer(u, y); return O.dik ? [p[0] + D * d, p[1]] : [p[0], p[1] + D * d]; }, dal = (u, z) => 6 * Math.sin(u * 9 + y * 2) + 4 * Math.sin(u * 23) - z, serit = (r, z) => { const L = []; for (let u = -1.4; u <= 2.4; u += 0.05) L.push(k(u, dal(u, z))); L.push(k(2.4, 900), k(-1.4, 900)); cokgen(c, r, L); };
  serit("rgba(230,244,250,.4)", 7 + Math.sin(O.t * 1.4) * 1.5); serit(O.kis ? "#c8b898" : "#dcc08a", 3); serit(O.kis ? "#e6edf4" : y ? "#6a8a4c" : "#5f8048", -9); serit(O.kis ? "#cfdae6" : y ? "#5a7a42" : "#50703e", -34);
  for (const [u, d] of y ? [[0.2, 26], [0.25, 34], [0.29, 25], [0.8, 30], [0.84, 22]] : [[0.27, 26], [0.31, 33], [0.66, 28], [0.7, 22]]) { const [x, z] = k(u, d); kutu(c, "#e8dcc4", x - 7, z - 6, 14, 11, 1); cokgen(c, O.kis ? "#f2f6fa" : "#a8482f", [[x - 9, z - 6], [x, z - 14], [x + 9, z - 6]]); kutu(c, "#ffcf7a", x - 2, z - 2, 4, 4, 1); }
  for (let i = 0; i < 16; i++) { const u = -0.5 + i * 0.125 + has(i + y * 40) * 0.06; if (Math.abs(u - KALE[y][0]) < 0.09 || (!y && Math.abs(u - ZU) < 0.06) || (y ? [0.25, 0.82] : [0.29, 0.68]).some(e => Math.abs(u - e) < 0.075)) continue; const [x, z] = k(u, 22 + has(i * 3 + y) * 26), r = 7 + has(i) * 5; c.globalAlpha = 0.25; oval(c, "#000", x + 3, z + r * 0.8, r, r * 0.4); c.globalAlpha = 1; oval(c, "#3a5a34", x, z, r); oval(c, O.kis ? "#eef3f8" : "#5a8048", x - 2, z - 3, r * 0.62); }
}
function kale(c, k, i, O, t) {
  const [x0, y0] = k.p, x = x0 + (O.dik ? (i ? 14 : -14) : 0), y = y0 + (O.dik ? 0 : i ? 16 : -10); c.globalAlpha = 0.3; oval(c, "#000", x + 3, y + 17, 36, 8); c.globalAlpha = 1;
  const kul = (a, w, h) => { kutu(c, "#b8a688", x + a - w / 2, y + 16 - h, w, h, 2); kutu(c, "rgba(70,50,30,.28)", x + a + w * 0.12, y + 16 - h, w * 0.38, h, 2); for (let q = -1; q < 2; q++) kutu(c, "#cbbb9c", x + a + q * w * 0.33 - 2.4, y + 11 - h, 5, 6, 1); }; kul(-24, 15, 25); kul(24, 15, 25); kutu(c, "#a89678", x - 24, y, 48, 16, 1); kul(0, 23, 36); kutu(c, "#3a2418", x - 4, y + 5, 8, 11, 4);
  const w = Math.sin(t * 4 + i) * 2; ciz(c, "#4a3222", 1.6, [[x, y - 22], [x, y - 38]]); cokgen(c, "#c0212e", [[x, y - 38], [x + 15, y - 34 + w], [x, y - 29]]); oval(c, "#fff", x + 5, y - 34 + w * 0.4, 1.7);
  if (O.t - (k.vur ?? -9) < 1.2) { const q = (O.t - k.vur) / 1.2; isik(c, x, y, 40 * (1 - q), "255,140,60", 1 - q); c.globalAlpha = (1 - q) * 0.8; for (let j = 0; j < 6; j++) oval(c, j % 2 ? "#8a7a68" : "#5a5058", x + (j - 2.5) * 9, y - 8 - q * (18 + has(j) * 22), 7 + q * 9); c.globalAlpha = 1; }
  if (O.t - k.gz < 0.45) { const q = (O.t - k.gz) / 0.45; isik(c, x0, y0 + (i ? -2 : 8), 34 * (1 - q), "255,210,120", 1 - q); c.globalAlpha = 1 - q; for (let j = 0; j < 4; j++) oval(c, "#d8d0c8", x0 + (j - 1.5) * 9 * (0.5 + q), y0 + (i ? -6 - q * 14 : 14 + q * 14), 6 + q * 7); c.globalAlpha = 1; }
  for (let j = 0; j < 3; j++) { const bx = x + (j - 1) * 13, by = y + 24; oval(c, "rgba(14,8,14,.75)", bx, by, 5.6); if (j < k.gul) { oval(c, "#ffd98a", bx, by, 4); oval(c, "#fff4d0", bx - 1.2, by - 1.2, 1.3); } }
}
function kule(c, x, y, t, cagir, z) {
  if (cagir) isik(c, x, y, 34 + 5 * Math.sin(t * 5), "255,220,120", 0.75); kutu(c, "#9a8a6e", x - 10, y - 24, 20, 32, 2); kutu(c, "rgba(60,40,24,.3)", x + 2, y - 24, 8, 32, 2); cokgen(c, z ? "#6a5a52" : "#a8323a", [[x - 13, y - 24], [x, y - 40], [x + 13, y - 24]]);
  c.strokeStyle = z ? "#6a6470" : "#ffe9b0"; c.lineWidth = 2.6; for (const q of [-4, 4]) { c.beginPath(); c.ellipse(x + q, y - 9, 5, 3.4, 0, 0, 7); c.stroke(); }
}
export const bogazAc = g => masaOyunu(g, { tur: "bogaz", Y, bas: _t("Geminin önüne dokun, topu at"), iyi: _t("Boğaz geçilmedi!"), kotu: _t("Donanma geçti!"), cik: _t("Vazgeç"), sure: SURE });
// sonuç devlete yazılır; dönen metin bildirimde gösterilir
export function bogazYaz(g, r) {
  if (r == null) return _t("Toplar sustu. Donanma sisin içinde demir attı, sonra geri döndü.");
  const c = denizDusman(g)[0];
  if (!r) { fx.unrest(g, 0.05); fx.pres(g, -4); fx.gold(g, -20); return _t("Gemiler Sarayburnu'na kadar geldi. Birkaç ambar yandı, şehir korktu."); }
  fx.pres(g, 14); fx.mor(g, 0.1); fx.unrest(g, -0.04); g.court.bogaz = (g.court.bogaz || 0) + 1; if (!c) return _t("Boğaz geçilmedi. Kıyıya bütün gece tahta vurdu.");
  for (const f of g.fleets) if (f.o === c) f.n = Math.max(1, Math.round(f.n * 0.4)); logEv(g, _t("Boğaz geçilmedi"), _t`İki kale bir donanmayı durdurdu. Gemilerini yitiren: ${COUNTRIES[c].short}.`, "savas", ["osm", c]);
  return _t`Boğaz geçilmedi. Gemilerini yitiren: ${COUNTRIES[c].short}.`;
}
