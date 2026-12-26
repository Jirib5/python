// Arslanhane'den kaçış (2.54): gece saray avlusunda aslan dolaşır, elinde yalnız meşale vardır. Kabuk elmasa.js masaOyunu.
//  Parmağını sürükle: meşale peşinden gelir. Aslan ışıktan kaçar; arkasına geçip onu kafese sür. Çok sokulursan kükrer ve atılır, bekçiye varırsa bekçi uyanıp kaçar. Üç hata: kaybedersin.
//  Alan piksel cinsindendir; yatayda kafes sağda, dikte yukarıdadır. Ekran dönünce yerler oranla taşınır.
import { _t } from "./i18n.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { person } from "./life.js";
import { padisahFigur } from "./sehzadeler.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { k01, has } from "./canli.js";
import { logEv } from "./realm.js";
import { courtFx as fx } from "./court.js";

export const SURE = 75; const ISIK = 128, YAKIN = 44, HATA = 3;
const YAT = { alan: [34, 78, 606, 332], kafes: [560, 205], ag: [-1, 0], havuz: [318, 210, 44], uyur: [[120, 110], [430, 112], [250, 312]], as: [96, 268], ates: [206, 196], agac: [[180, 96], [500, 306], [70, 180]] };
const DIK = { alan: [28, 96, 332, 548], kafes: [180, 130], ag: [0, 1], havuz: [180, 330, 42], uyur: [[66, 236], [298, 300], [86, 470]], as: [276, 512], ates: [180, 440], agac: [[46, 372], [312, 196], [316, 420]] };
const Y = {
  kur(O) {
    const dik = O.b[1] > O.b[0], M = dik ? DIK : YAT; if (O.M && O.M !== M) { const tas = p => { const a = O.M.alan, b = M.alan; return [b[0] + (p[0] - a[0]) / (a[2] - a[0]) * (b[2] - b[0]), b[1] + (p[1] - a[1]) / (a[3] - a[1]) * (b[3] - b[1])]; }; O.a = tas(O.a); O.f = tas(O.f); O.git = null; O.u.forEach((q, i) => { q.p = M.uyur[i].slice(); }); }
    O.M = M; O.dik = dik; O.a = O.a || M.as.slice(); O.av = O.av || [0, 0]; O.f = O.f || M.ates.slice(); O.u = O.u || M.uyur.map(p => ({ p: p.slice() })); O.hata = O.hata || 0; O.ofke = O.ofke || 0; O.yon = O.yon || 1; O.yurT = O.yurT || 0;
  },
  bas(O, x, y) { O.git = [x, y]; }, oyna(O, x, y) { O.git = [x, y]; }, birak() { /* meşale olduğu yerde kalır */ },
  ipucu: O => O.dik ? [[180, 440], [262, 545]] : [[206, 196], [76, 300]],
  adim(O, dt) {
    const M = O.M, [x0, y0, x1, y1] = M.alan, sin = (p, r = 14) => { p[0] = Math.max(x0 + r, Math.min(x1 - r, p[0])); p[1] = Math.max(y0 + r, Math.min(y1 - r, p[1])); }; O.sn = (O.sn || 0) + dt;
    const son = O.sonuk && O.sn - O.sonuk < 1.1; if (O.git) { const dx = O.git[0] - O.f[0], dy = O.git[1] - O.f[1], d = Math.hypot(dx, dy), s = Math.min(d, 250 * dt); if (d > 1) { O.f[0] += dx / d * s; O.f[1] += dy / d * s; O.fy = dx > 2 ? 1 : dx < -2 ? -1 : O.fy; } sin(O.f); }
    let [ax, ay] = O.a, fx1 = 0, fy1 = 0; const it = (px, py, r, g) => { const dx = ax - px, dy = ay - py, d = Math.hypot(dx, dy) || 1; if (d < r) { const k = g * (1 - d / r); fx1 += dx / d * k; fy1 += dy / d * k; } return d; };
    // en yakın uyuyana sokulur; ışıkta kaçar; havuzun çevresinden dolanır; kafesteki et çeker
    const U = O.u.filter(q => !q.kac).map(q => [q, Math.hypot(q.p[0] - ax, q.p[1] - ay)]).sort((a, b) => a[1] - b[1])[0]; if (U) { fx1 += (U[0].p[0] - ax) / U[1] * 26; fy1 += (U[0].p[1] - ay) / U[1] * 26; }
    const df = son ? 999 : it(...O.f, ISIK, 330); it(M.havuz[0], M.havuz[1], M.havuz[2] + 30, 300); for (const [p, q] of M.agac) it(p, q, 30, 200);
    const [kx, ky] = M.kafes, dk = Math.hypot(kx - ax, ky - ay); if (dk < 86) { fx1 += (kx - ax) / dk * 70; fy1 += (ky - ay) / dk * 70; }
    // yalpalar; arada bir siner, sonra yanından fırlayıp avlunun öbür ucuna kaçar
    const vv = Math.hypot(...O.av) || 1, yal = Math.sin(O.sn * 2.1) * Math.sin(O.sn * 0.83 + 1) * 95; if (df < ISIK) { fx1 += -O.av[1] / vv * yal; fy1 += O.av[0] / vv * yal; }
    O.sk = O.sk ?? 5.5; if (dk > 100) O.sk -= dt; if (O.sk <= 0) { O.sk = 7 + Math.random() * 3; O.sin = O.sn; let e = 0; for (let i = 0; i < 9; i++) { const q = [x0 + 40 + Math.random() * (x1 - x0 - 80), y0 + 40 + Math.random() * (y1 - y0 - 80)], w = Math.hypot(q[0] - kx, q[1] - ky) + Math.hypot(q[0] - ax, q[1] - ay) * 0.4; if (w > e) { e = w; O.kac = q; } } sound("dron"); }
    const ss = O.sin ? O.sn - O.sin : 99, siner = ss < 0.7, firlar = !siner && ss < 1.7; if (siner) fx1 = fy1 = 0; if (firlar) { const d = Math.hypot(O.kac[0] - ax, O.kac[1] - ay) || 1; fx1 = (O.kac[0] - ax) / d * Math.min(210, d * 4); fy1 = (O.kac[1] - ay) / d * Math.min(210, d * 4); it(M.havuz[0], M.havuz[1], M.havuz[2] + 30, 500); }
    const hz = Math.hypot(fx1, fy1), tavan = firlar ? 215 : df < ISIK ? 104 : 50; if (hz > tavan) { fx1 *= tavan / hz; fy1 *= tavan / hz; } O.av[0] += (fx1 - O.av[0]) * Math.min(1, dt * 4); O.av[1] += (fy1 - O.av[1]) * Math.min(1, dt * 4); if (O.atil && O.sn - O.atil < 0.35) { const d = Math.hypot(O.f[0] - ax, O.f[1] - ay) || 1; O.av = [(O.f[0] - ax) / d * 150, (O.f[1] - ay) / d * 150]; }
    O.a = [ax + O.av[0] * dt, ay + O.av[1] * dt]; { const [hx, hy, hr] = M.havuz, dx = O.a[0] - hx, dy = (O.a[1] - hy) / 0.8, d = Math.hypot(dx, dy) || 1, r = hr + 22; if (d < r) { O.a[0] = hx + dx / d * r; O.a[1] = hy + dy / d * r * 0.8; } } sin(O.a, 18); O.yurT += dt * Math.hypot(...O.av) / 12; if (Math.abs(O.av[0]) > 6) O.yon = Math.sign(O.av[0]);
    if (df < YAKIN + 16 && !firlar) { O.ofke += dt * (df < YAKIN ? 1.5 : 0.6); if (O.ofke > 0.3 && !O.hr) { O.hr = 1; sound("dron"); titre(20); } } else { O.ofke = Math.max(0, O.ofke - dt * 0.8); if (!O.ofke) O.hr = 0; }
    if (O.ofke >= 1) { O.ofke = 0; O.hr = 0; O.atil = O.sonuk = O.sn; sound("nareke"); titre([80, 40, 120]); hata(O, _t("Çok yaklaştın! Meşale söndü")); }
    if (U && U[1] < 28 && !firlar) { U[0].kac = O.sn; sound("alkis"); hata(O, _t("Bekçi uyandı ve kaçtı!")); }
    if (dk < 24) { O.a = [kx, ky]; O.kapi = O.sn; sound("kilit"); O.bit(true); }
  },
  ciz(c, O, t) { t = Math.max(0, t);
    const dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; if (O.dok && !O.son) Y.adim(O, dt); const [W, H] = O.b, M = O.M, [fx0, fy0] = O.f, son = O.sonuk && O.sn - O.sonuk < 1.1;
    zemin(c, O, W, H, t); havuz(c, ...M.havuz, t);
    const L = [...M.agac.map(p => [p[1] + 12, () => agac(c, ...p, t)]), ...O.u.map((q, i) => [q.p[1], () => uyuyan(c, q, i, O, t)]), [M.kafes[1] - (O.ok ? 30 : 30), () => kafes(c, O, t, 0)], [O.a[1] + 8, () => aslan(c, O.a[0], O.a[1], t, { yon: O.yon, y: O.yurT, hz: Math.hypot(...O.av), ofke: Math.max(O.ofke, O.sin && O.sn - O.sin < 0.7 ? 0.7 : 0) })], [fy0 + 4, () => mesaleci(c, fx0, fy0, O, t, son)], [M.kafes[1] + 40, () => kafes(c, O, t, 1)]].sort((a, b) => a[0] - b[0]); for (const [, f] of L) f();
    // gece: yalnız meşalenin çevresi görünür, aslanın gözleri karanlıkta yanar
    const R = (son ? 60 : 190) * (1 + 0.03 * Math.sin(t * 9)), g = c.createRadialGradient(fx0, fy0 - 20, 14, fx0, fy0 - 20, R); g.addColorStop(0, "rgba(70,34,10,.16)"); g.addColorStop(0.5, "rgba(26,16,30,.42)"); g.addColorStop(1, "rgba(6,8,26,.8)"); c.fillStyle = g; c.fillRect(-900, -900, W + 1800, H + 1800);
    if (!son) isik(c, fx0 + 8 * (O.fy || 1), fy0 - 34, 110, "255,170,70", 0.42); isik(c, ...M.kafes, 70, "255,214,130", 0.4 + 0.12 * Math.sin(t * 3)); gozler(c, O, t);
    if (O.atil && O.sn - O.atil < 0.5) { c.fillStyle = `rgba(200,30,30,${0.4 * (1 - (O.sn - O.atil) * 2)})`; c.fillRect(-900, -900, W + 1800, H + 1800); }
    // kalan hak: üç alev
    for (let i = 0; i < HATA; i++) { const x = O.dik ? 30 + i * 24 : 24, y = O.dik ? 74 : 60 + i * 28, v = i < HATA - O.hata; kutu(c, "rgba(8,6,16,.6)", x - 11, y - 13, 22, 26, 9); cokgen(c, v ? "#ff9a3a" : "#3a3440", [[x - 6, y + 4], [x - 4, y - 3], [x, y - 10], [x + 4, y - 2], [x + 6, y + 4], [x, y + 9]]); if (v) cokgen(c, "#ffe08a", [[x - 3, y + 4], [x, y - 3], [x + 3, y + 4], [x, y + 7]]); }
  },
};
function hata(O, s) { O.hata++; O.mesaj = [s, O.t]; if (O.hata >= HATA) O.bit(false); }

function zemin(c, O, W, H, t) {
  const [x0, y0, x1, y1] = O.M.alan, kis = O.g && (O.g.m === 11 || O.g.m <= 1); c.fillStyle = dusey(c, kis ? ["#8a94ac", "#9aa4ba"] : ["#5e6a58", "#6c7660"], y0, y1); c.fillRect(-900, -900, W + 1800, H + 1800);
  kutu(c, kis ? "#b0b8ca" : "#a89c86", x0 - 12, y0 - 12, x1 - x0 + 24, y1 - y0 + 24, 14); for (let j = 0; y0 + j * 34 < y1; j++) for (let i = 0; x0 + i * 46 < x1 + 23; i++) { const x = x0 + i * 46 - (j & 1 ? 23 : 0), a = Math.max(x0, x), b = Math.min(x1, x + 44); if (b - a < 6) continue; c.fillStyle = ["#b5a992", "#ada088", "#bcb19b"][(i * 7 + j * 3) % 3]; if (kis) c.fillStyle = ["#bcc4d4", "#b4bccd", "#c4ccda"][(i * 7 + j * 3) % 3]; c.beginPath(); c.roundRect(a, y0 + j * 34, b - a, Math.min(32, y1 - y0 - j * 34), 4); c.fill(); }
  // çevredeki kemerli revak
  for (let x = -340; x < W + 340; x += 58) { kutu(c, "#7a6e6a", x, y0 - 92, 58, 80, 0); c.fillStyle = "#221a26"; c.beginPath(); c.moveTo(x + 8, y0 - 12); c.lineTo(x + 8, y0 - 46); c.quadraticCurveTo(x + 29, y0 - 82, x + 50, y0 - 46); c.lineTo(x + 50, y0 - 12); c.fill(); kutu(c, "#c8bca4", x - 4, y0 - 50, 8, 40, 2); } cokgen(c, kis ? "#dfe6f0" : "#8a4636", [[-900, y0 - 104], [W + 900, y0 - 104], [W + 900, y0 - 88], [-900, y0 - 88]]);
  for (let i = 0; i < 14; i++) { const u = (t * 0.04 + has(i)) % 1; oval(c, kis ? "rgba(255,255,255,.7)" : "rgba(90,60,30,.5)", x0 + has(i * 5) * (x1 - x0) + Math.sin(t + i) * 14, y0 + u * (y1 - y0), 2); }
}
function havuz(c, x, y, r, t) {
  oval(c, "rgba(0,0,0,.3)", x + 4, y + 6, r + 9, (r + 9) * 0.72); oval(c, "#d8cfbe", x, y, r + 8, (r + 8) * 0.72); oval(c, "#a89c88", x, y + 2, r + 2, (r + 2) * 0.7); oval(c, "#2f7a94", x, y + 3, r - 2, (r - 2) * 0.68); for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; c.strokeStyle = `rgba(210,240,250,${0.6 * (1 - u)})`; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y + 2, (r - 4) * u, (r - 4) * 0.68 * u, 0, 0, 7); c.stroke(); } kutu(c, "#e4dccc", x - 5, y - 22, 10, 26, 3); oval(c, "#f2ebdd", x, y - 22, 13, 5); for (const q of [-1, 1]) ciz(c, "rgba(220,244,252,.8)", 2, [[x, y - 26], [x + q * 9, y - 30], [x + q * 15, y - 6]]);
}
function agac(c, x, y, t) { oval(c, "rgba(0,0,0,.3)", x + 6, y + 14, 24, 9); kutu(c, "#5a3c26", x - 4, y - 12, 8, 28, 2); for (const [a, b, r] of [[-12, -22, 15], [12, -24, 14], [0, -38, 17], [0, -22, 15]]) oval(c, a ? "#2f5a3a" : "#3a6a44", x + a + Math.sin(t + x) * 1.4, y + b, r); }
function uyuyan(c, q, i, O, t) {
  const [x, y] = q.p; if (q.kac) { const u = O.sn - q.kac; if (u > 1.6) return; c.globalAlpha = 1 - k01(u - 0.6); person(c, x + (i % 2 ? 1 : -1) * u * 90, y + 16, 66, { t: t * 2.4, act: "walk", dir: i % 2 ? 1 : -1, robe: "#8a2a34", hat: "kavuk", seed: i + 3 }); c.globalAlpha = 1; return; }
  oval(c, "rgba(0,0,0,.28)", x, y + 17, 26, 7); kutu(c, "#8a2a34", x - 15, y - 12, 30, 29, 11); kutu(c, "#c9a24a", x - 15, y + 1, 30, 4, 1); oval(c, "#d8a87c", x + 3, y - 17 + Math.sin(t * 1.4 + i), 8.5); oval(c, "#f2ead8", x + 4, y - 25 + Math.sin(t * 1.4 + i), 11, 7); ciz(c, "#5a3a20", 3, [[x - 19, y + 16], [x - 14, y - 34]]);
  c.fillStyle = "#e8f0ff"; for (let k = 0; k < 3; k++) { const u = (t * 0.4 + k / 3 + i * 0.2) % 1; c.globalAlpha = 1 - u; c.font = `700 ${9 + u * 6}px Georgia, serif`; c.fillText("z", x + 14 + u * 12, y - 26 - u * 22); } c.globalAlpha = 1;
}
function mesaleci(c, x, y, O, t, son) {
  const s = O.fy || 1, yur = O.git && Math.hypot(O.git[0] - x, O.git[1] - y) > 6; oval(c, "rgba(0,0,0,.3)", x, y + 18, 18, 6); person(c, x - s * 5, y + 18, 76, { t: t * 1.6, act: yur ? "walk" : "stand", dir: s, ...padisahFigur(), kal: true, armTo: [0.34, -0.1] }); const mx = x + s * 17, my = y - 30; ciz(c, "#5a3218", 4, [[mx - s * 3, my + 18], [mx, my]]);
  if (son) { for (let i = 0; i < 3; i++) { const u = (t + i / 3) % 1; oval(c, `rgba(150,150,160,${0.5 * (1 - u)})`, mx + Math.sin(t * 4 + i) * 5, my - u * 26, 4 + u * 6); } return; }
  for (let i = 0; i < 4; i++) { const h = 13 + 6 * Math.sin(t * 11 + i * 2); cokgen(c, ["#ff7a2a", "#ffa63a", "#ffd06a", "#fff0b0"][i], [[mx - 7 + i * 1.6, my], [mx - 3 + Math.sin(t * 9 + i) * 2, my - h + i * 2], [mx + 1 + Math.sin(t * 8) * 2, my - h * 1.35 + i * 4], [mx + 7 - i * 1.6, my]]); }
}
export function aslan(c, x, y, t, o = {}) {   // yandan, yürürken bacakları sallanan aslan
  const s = o.yon || 1, k = (o.hz || 0) > 5 ? Math.sin(o.y * 2) : 0, z = Math.min(1, o.ofke || 0), eg = z * 4; oval(c, "rgba(0,0,0,.34)", x, y + 21, 34, 8); c.save(); c.translate(x, y + Math.abs(k) * -1.6); c.scale(s, 1); c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = "#c48a3e"; c.lineWidth = 4.5; c.beginPath(); c.moveTo(-25, -4); c.quadraticCurveTo(-42, -6 + Math.sin(t * 2.4) * 5, -40, -20 + Math.sin(t * 2.4) * 8); c.stroke(); oval(c, "#6a3a1a", -40, -22 + Math.sin(t * 2.4) * 8, 5);
  for (const [a, f, r] of [[-17, 1, "#a8702e"], [13, -1, "#a8702e"], [-21, -1, "#cf9546"], [9, 1, "#cf9546"]]) ciz(c, r, 7.5, [[a, 5], [a + k * f * 5, 13], [a + k * f * 8 + 2, 20]]);
  c.fillStyle = dusey(c, ["#e2ac58", "#c2873a"], -16, 12); c.beginPath(); c.moveTo(-28, -2); c.quadraticCurveTo(-26, -17, -6, -14); c.quadraticCurveTo(10, -15, 18, -10); c.lineTo(18, 10); c.quadraticCurveTo(-6, 15, -22, 10); c.quadraticCurveTo(-30, 6, -28, -2); c.fill();
  const hx = 23, hy = -12 + eg; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + Math.sin(t * 2 + i) * 0.05; oval(c, i % 2 ? "#6e3c1a" : "#8a4e22", hx - 1 + Math.cos(a) * (12 + z * 3), hy + Math.sin(a) * (13 + z * 3), 7.5, 6, a); } oval(c, "#7a441e", hx, hy, 14); oval(c, "#e6b566", hx + 3, hy, 10.5, 11); for (const q of [-7, 8]) oval(c, "#c98f44", hx + q, hy - 10, 3.6);
  oval(c, "#f4dcae", hx + 7, hy + 5, 6.4, 4.8); cokgen(c, "#4a2414", [[hx + 7, hy + 1], [hx + 13, hy + 1], [hx + 10, hy + 4.4]]); for (const q of [1, 8]) oval(c, z > 0.3 ? "#ff5a2a" : "#2a160c", hx + q, hy - 3, 1.7); if (z > 0.3) { oval(c, "#5a0f12", hx + 9, hy + 8, 5, 3 + z * 3); for (const q of [5.6, 12]) cokgen(c, "#fff6e0", [[hx + q - 1.6, hy + 6], [hx + q + 1.6, hy + 6], [hx + q, hy + 10]]); } else ciz(c, "#6a3a20", 1.5, [[hx + 6, hy + 8], [hx + 10, hy + 6.4], [hx + 13, hy + 8]]); c.restore();
}
function gozler(c, O, t) {
  if (O.ok) return; const x = O.a[0] + O.yon * 27, y = O.a[1] - 15 + O.ofke * 4, d = Math.hypot(O.a[0] - O.f[0], O.a[1] - O.f[1]), a = k01((d - 70) / 80); if (a <= 0) return; c.globalAlpha = a * (Math.sin(t * 0.8) > -0.97 ? 1 : 0.1); for (const q of [-3.4, 3.4]) { isik(c, x + q, y, 11, "190,255,130", 0.9); oval(c, "#f2ffc0", x + q, y, 2.2, 2.7); } c.globalAlpha = 1;
}
function kafes(c, O, t, on) {   // on = 0 arka yüz ve et, on = 1 ön parmaklık
  const [x, y] = O.M.kafes, w = 46, h = 34, kap = O.ok ? k01((O.t - O.son) * 4) : 0;
  if (!on) { oval(c, "rgba(0,0,0,.35)", x, y + 32, w + 8, 12); kutu(c, "#4a2f1c", x - w, y + 20, w * 2, 12, 3); kutu(c, "rgba(20,12,18,.55)", x - w, y - h, w * 2, h + 54, 4); if (!O.ok) { const mx = x + (O.dik ? 0 : 24), my = y + 12; oval(c, "#c0423a", mx, my, 11, 7); oval(c, "#f0b8a0", mx - 2, my - 2, 5, 3); kutu(c, "#f4ecd8", mx + 8, my - 2, 12, 4, 2); } kutu(c, "#6a4428", x - w - 3, y - h - 8, w * 2 + 6, 9, 3); return; }
  c.strokeStyle = "#8a8f9a"; c.lineWidth = 3; const cub = (a, b) => ciz(c, "#8a8f9a", 3, [a, b]); if (O.dik) { for (const q of [-1, -0.72, 0.72, 1]) cub([x + q * w, y - h], [x + q * w, y + 30]); for (let i = -2; i < 3; i++) cub([x + i * 12, y - h - 40 * (1 - kap)], [x + i * 12, y - h - 40 * (1 - kap) + 62 * Math.max(0.3, kap)]); } else { for (const q of [-0.2, 0.1, 0.4, 0.7, 1]) cub([x + q * w, y - h], [x + q * w, y + 30]); for (let i = 0; i < 3; i++) cub([x - w + i * 8, y - h - 44 * (1 - kap)], [x - w + i * 8, y - h - 44 * (1 - kap) + 64 * Math.max(0.4, kap)]); }
}
export const arslanAc = g => masaOyunu(g, { tur: "arslan", Y, bas: _t("Meşaleyle arkasına geç, kafese sür"), iyi: _t("Kafes kapandı!"), kotu: _t("Aslan surlara çıktı"), cik: _t("Kapıları kapat"), sure: SURE });
// sonuç devlete yazılır; dönen metin bildirimde gösterilir
export function arslanYaz(g, r) {
  if (r == null) return _t("Bütün kapılar kapandı. Sabah aslanı havuzun başında uyur buldular.");
  if (!r) { fx.unrest(g, 0.03); fx.pres(g, -3); return _t("Aslan sabaha kadar surlarda gezdi. Şehir bu geceyi yıllarca anlatacak."); }
  fx.pres(g, 10); fx.mor(g, 0.06); g.court.arslan = (g.court.arslan || 0) + 1; logEv(g, _t("Meşaleli padişah"), _t("Kaçan aslanı kafesine padişahın kendisi sürdü. Bekçiler uyanınca kimseye inandıramadı."), "saray", ["osm"]);
  return _t("Aslan kafesine girdi, eti yedi ve uyudu. Kışlada adın dilden dile dolaşıyor.");
}
