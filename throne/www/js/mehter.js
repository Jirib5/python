// Mehter (2.55): sefer öncesi meydanda kösü, davulu ve zili padişah vurur; asker adımını ona uydurur. Kabuk elmasa.js masaOyunu.
//  Üç şeritten hilaller iner; çalgının halkasına geldiği an o çalgıya dokun. Tam vuruş coşkuyu yükseltir, kaçan ve boşa vuruş düşürür. Türkü bitince coşku yeterse asker yola tek yürek çıkar.
//  Vuruşlar bir usul ızgarasından çıkar (VURUS = yarım vuruş süresi); şarkı üç bölümdür ve her bölümde usul biraz sıklaşır.
import { _t } from "./i18n.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { person } from "./life.js";
import { padisahFigur } from "./sehzadeler.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { k01, has } from "./canli.js";
import { logEv } from "./realm.js";
import { courtFx as fx } from "./court.js";

const TAU = Math.PI * 2; export const VURUS = 0.36, INIS = 1.75, TAM = 0.1, IYI = 0.2, ESIK = 0.62;
// usul: her harf bir yarım vuruş. K kös, D davul, Z zil, . sus
const USUL = [["K...D...", "K...D.D."], ["K.D.K.Z.", "K.D.Z.Z.", "K.D.K.D."], ["K.DDK.Z.", "K.Z.D.DZ", "KDD.K.ZZ"]];
export const notalar = () => { const L = []; let t = 2.2; for (const [b, kac] of [[0, 4], [1, 6], [2, 5]]) for (let i = 0; i < kac; i++) { const s = USUL[b][i % USUL[b].length]; for (const h of s) { if (h !== ".") L.push({ t, l: "KDZ".indexOf(h) }); t += VURUS; } } return L; };
const SON = notalar().at(-1).t + 0.8; export const SURE = Math.ceil(SON) + 4;
const RENK = ["#e8762a", "#d8434a", "#ffd45a"], SES = ["kos", "davul", "clang"];
const Y = {
  kur(O) { const dik = O.b[1] > O.b[0]; O.dik = dik; O.N = O.N || notalar(); O.cos = O.cos ?? 0.4; O.seri = O.seri || 0; O.vur = O.vur || [-9, -9, -9]; O.piril = O.piril || []; O.sn = O.sn || 0; O.yer = dik ? [[68, 486], [180, 500], [292, 486]] : [[150, 286], [320, 296], [490, 286]]; O.ust = dik ? 118 : 84; },
  bas(O, x, y) {
    const [W] = O.b, l = Math.max(0, Math.min(2, Math.floor((x - (O.dik ? 12 : 65)) / (O.dik ? 112 : 170)))); if (y < O.ust - 30 || x < -200 || x > W + 200) return;
    O.vur[l] = O.sn; sound(SES[l]); titre(l === 0 ? 26 : 12); const q = O.N.filter(n => n.l === l && !n.v && Math.abs(n.t - O.sn) <= 0.34).sort((a, b) => Math.abs(a.t - O.sn) - Math.abs(b.t - O.sn))[0];
    if (!q) { if (O.sn > 1.2) { O.cos = Math.max(0, O.cos - 0.03); O.seri = 0; O.piril.push({ l, t: O.sn, k: 0 }); } return; }
    const f = Math.abs(q.t - O.sn); q.v = O.sn; if (f > IYI) { O.cos = Math.max(0, O.cos - 0.012); O.seri = 0; O.piril.push({ l, t: O.sn, k: 0 }); return; }
    const tam = f <= TAM; O.cos = Math.min(1, O.cos + (tam ? 0.018 : 0.009)); O.seri++; O.enSeri = Math.max(O.enSeri || 0, O.seri); O.piril.push({ l, t: O.sn, k: tam ? 2 : 1 }); if (O.seri % 12 === 0) { sound("nareke"); O.nara = O.sn; O.cos = Math.min(1, O.cos + 0.03); O.mesaj = [O.seri >= 24 ? _t("Yer gök inliyor!") : _t("Adımlar bir!"), O.t]; }
  },
  oyna() { /* vuruş yeter */ }, birak() { /* vuruş yeter */ },
  ipucu: O => { const [x, y] = O.yer[0]; return [[x, y - 50], [x, y - 6]]; },
  adim(O, dt) {
    O.sn += dt; for (const n of O.N) if (!n.v && O.sn - n.t > IYI + 0.02) { n.v = -1; O.cos = Math.max(0, O.cos - 0.026); O.seri = 0; O.piril.push({ l: n.l, t: O.sn, k: -1 }); }
    if (O.cos <= 0 && O.sn > 6) O.bit(false); else if (O.sn >= SON) O.bit(O.cos >= ESIK);
  },
  ciz(c, O, t0) {
    const t = Math.max(0, t0), dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; if (O.dok && !O.son) Y.adim(O, dt); const [W, H] = O.b, kis = O.g && (O.g.m === 11 || O.g.m <= 1), cos = O.cosG = (O.cosG ?? O.cos) + (O.cos - (O.cosG ?? O.cos)) * Math.min(1, dt * 5);
    meydan(c, O, W, H, t, kis, cos); asker(c, O, W, H, t, cos); const { yer, ust } = O;
    // şeritler ve inen hilaller
    yer.forEach(([x, y], i) => { const g = c.createLinearGradient(0, ust, 0, y); g.addColorStop(0, "rgba(20,8,14,0)"); g.addColorStop(0.3, "rgba(20,8,14,.42)"); g.addColorStop(1, "rgba(20,8,14,.62)"); c.fillStyle = g; c.fillRect(x - 25, ust, 50, y - ust); for (const q of [-25, 25]) ciz(c, "rgba(232,194,122,.35)", 1.4, [[x + q, ust + 26], [x + q, y - 20]]); void i; });
    yer.forEach(([x, y], i) => calgi(c, i, x, y, k01(1 - (O.sn - O.vur[i]) / 0.22), t, O));
    for (const n of O.N) { const u = 1 - (n.t - O.sn) / INIS; if (n.v || u < 0 || u > 1.14) continue; const [x, y] = yer[n.l], ny = ust + (y - ust) * u; hilal(c, x, ny, 15 + 3 * u, RENK[n.l], k01(u * 4)); }
    for (const [i, [x, y]] of yer.entries()) { const yak = O.N.some(n => n.l === i && !n.v && Math.abs(n.t - O.sn) < TAM); c.strokeStyle = yak ? "#fff6d8" : "rgba(255,236,190,.8)"; c.lineWidth = yak ? 4 : 2.4; c.beginPath(); c.arc(x, y, 23, 0, TAU); c.stroke(); }
    O.piril = O.piril.filter(p => O.sn - p.t < 0.5); for (const p of O.piril) { const u = (O.sn - p.t) / 0.5, [x, y] = yer[p.l]; c.globalAlpha = 1 - u; if (p.k > 0) { c.strokeStyle = p.k === 2 ? "#fff0b0" : "#e8c27a"; c.lineWidth = 4 * (1 - u) + 1; c.beginPath(); c.arc(x, y, 23 + u * 34, 0, TAU); c.stroke(); if (p.k === 2) for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + p.t; oval(c, "#ffe08a", x + Math.cos(a) * (24 + u * 42), y + Math.sin(a) * (24 + u * 42), 3 * (1 - u) + 0.6); } } else { const q = 9 + u * 6; for (const s of [-1, 1]) ciz(c, "#ff6a5a", 4, [[x - q, y - q * s], [x + q, y + q * s]]); } c.globalAlpha = 1; }
    cosku(c, O, W, H, cos, t);
  },
};
function hilal(c, x, y, r, renk, a) { c.save(); c.globalAlpha = a; isik(c, x, y, r * 1.9, "255,214,130", 0.4); oval(c, "#2a0c12", x, y, r + 2.5); oval(c, renk, x, y, r); c.fillStyle = "#fff6e0"; c.beginPath(); c.arc(x - 1.5, y, r * 0.62, 0.62, TAU - 0.62); c.arc(x + r * 0.16, y, r * 0.48, TAU - 0.82, 0.82, true); c.fill(); c.restore(); }
function meydan(c, O, W, H, t, kis, cos) {
  const yer = O.dik ? 330 : 214; c.fillStyle = dusey(c, kis ? ["#8fa3c0", "#cfd8e6"] : ["#f0a45a", "#f8d9a0"], -40, yer); c.fillRect(-900, -900, W + 1800, 1500); const gx = W * 0.78, gy = yer - 120; isik(c, gx, gy, 150, kis ? "240,244,255" : "255,236,180", 0.7); oval(c, kis ? "#eef2fa" : "#fff0c0", gx, gy, 24);
  // ufukta cami
  const s = kis ? "#7d8aa6" : "#b9704a", mx = W * 0.28; c.fillStyle = s; c.beginPath(); c.arc(mx, yer - 66, 52, Math.PI, 0); c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.arc(mx + q * 58, yer - 50, 24, Math.PI, 0); c.fill(); kutu(c, s, mx + q * 100 - 5, yer - 168, 10, 150, 2); cokgen(c, s, [[mx + q * 100 - 7, yer - 166], [mx + q * 100, yer - 196], [mx + q * 100 + 7, yer - 166]]); kutu(c, s, mx + q * 100 - 9, yer - 130, 18, 5, 2); } kutu(c, s, mx - 90, yer - 68, 180, 60, 0);
  // sur
  const d = kis ? "#a9b0bf" : "#c79a68"; c.fillStyle = d; c.fillRect(-900, yer - 34, W + 1800, 40); for (let x = -400; x < W + 400; x += 26) kutu(c, d, x, yer - 46, 15, 14, 1); c.fillStyle = dusey(c, kis ? ["#d8dfea", "#b4bed0"] : ["#d8b078", "#a87c4c"], yer, H); c.fillRect(-900, yer, W + 1800, H + 900);
  for (let i = 0; i < 16; i++) { const u = (t * (0.05 + cos * 0.12) + has(i)) % 1; oval(c, kis ? "rgba(255,255,255,.8)" : `rgba(255,226,170,${0.3 + cos * 0.4})`, has(i * 7) * (W + 200) - 100, kis ? u * H : yer + (1 - u) * 130 - 20, 2); }
}
function asker(c, O, W, H, t, cos) {   // iki sıra yeniçeri; coşku arttıkça adım birleşir, bayraklar yükselir
  const yer = O.dik ? 330 : 214, v = O.sn / (VURUS * 4), na = O.nara && O.sn - O.nara < 1.1 ? Math.sin((O.sn - O.nara) / 1.1 * Math.PI) : 0, RE = ["#a8323e", "#2f5a8a", "#2f6a4a"];
  for (const [s, dy, boy] of [[0, 22, 96], [1, 58, 112]]) for (let i = 0; i < 9; i++) {
    const x = W / 2 + (i - 4 + (s ? 0.5 : 0)) * 86 - 20, kay = (1 - cos) * (has(i + s * 9) - 0.5) * 1.6, y = yer + dy - Math.abs(Math.sin((v + kay) * Math.PI)) * 4 * (0.4 + cos) - na * 9; if (x < -160 || x > W + 160) continue;
    if (i % 3 === 1) { const h = boy * (1.25 + cos * 0.35) + na * 14, d = Math.sin(t * 2.4 + i) * 5; ciz(c, "#5a3a20", 3.4, [[x + 15, y], [x + 15, y - h]]); cokgen(c, RE[(i + s) % 3], [[x + 16, y - h], [x + 58, y - h + 5 + d], [x + 48, y - h + 15 + d], [x + 58, y - h + 26 + d], [x + 16, y - h + 26]]); oval(c, "#ffe08a", x + 15, y - h - 4, 4.4); }
    person(c, x, y, boy, { t: (v + kay) * 1.9, act: "walk", dir: 1, robe: RE[(i + s) % 3], hat: "bork", sash: "#e8c27a", beard: i % 2 ? "#3a2418" : undefined, seed: i * 3 + s, yav: `mhy${s}${i}` });
  }
}
function calgi(c, i, x, y, v, t, O) {
  const dik = O.dik; if (i === 1 && !dik) person(c, x - 62, y + 62, 132, { ...padisahFigur(), act: "stand", t, dir: 1, kal: true, armTo: [0.3, -0.12 - v * 0.2] });
  c.save(); c.translate(x, y); const e = 1 - v * 0.06; oval(c, "rgba(0,0,0,.3)", 0, 52, 58, 11);
  if (i === 0) { c.scale(1 + v * 0.04, e); c.fillStyle = dusey(c, ["#e0924a", "#9a5426", "#5a2c12"], -10, 50); c.beginPath(); c.moveTo(-50, -6); c.quadraticCurveTo(-46, 50, 0, 52); c.quadraticCurveTo(46, 50, 50, -6); c.fill(); for (let k = -3; k < 4; k++) ciz(c, "#4a2212", 1.8, [[k * 15, 4], [k * 11, 40]]); oval(c, "#5a2c12", 0, -4, 52, 27); oval(c, "#f4e6c8", 0, -5, 47, 23.5); oval(c, "#e2cda0", 0, -5, 27, 13); }
  else if (i === 1) { c.scale(1 + v * 0.04, e); kutu(c, "#7a1f2a", -44, -30, 88, 72, 14); for (let k = 0; k < 6; k++) ciz(c, "#f0dcae", 2, [[-42 + k * 17, -26], [-33 + k * 17, 38]]); for (const q of [-30, 32]) kutu(c, "#c8923a", -48, q, 96, 10, 5); oval(c, "#5a1018", 0, -2, 38, 32); oval(c, "#f6ead0", 0, -3, 34, 28); oval(c, "#e6d2a6", 0, -3, 15, 12); }
  else for (const q of [-1, 1]) { const a = 24 - v * 17; c.save(); c.translate(q * a, 6 + q * 2); c.rotate(q * (0.35 - v * 0.3)); oval(c, "#8a5a18", 0, 2, 31, 34); oval(c, "#f0c04a", 0, 0, 30, 33); c.strokeStyle = "rgba(140,90,20,.55)"; c.lineWidth = 1.6; for (const r of [12, 19, 26]) { c.beginPath(); c.ellipse(0, 0, r, r * 1.1, 0, 0, TAU); c.stroke(); } oval(c, "#fff0b0", -8, -11, 6, 10, 0.5); oval(c, "#a8323e", 0, 0, 6.5); c.restore(); }
  c.restore(); if (i < 2 && !O.son) for (const q of [-1, 1]) { const k = q < 0 === (Math.floor(O.sn / VURUS / 2) % 2 === 0) ? v : 0, ux = x + q * (13 - k * 4), uy = y - 40 + k * 36; ciz(c, "#6a3f20", 5, [[x + q * 44, y - 62 + k * 20], [ux, uy]]); oval(c, "#f2e6cc", ux, uy, 7.5); }
  if (v > 0) isik(c, x, y, 74, "255,220,140", v * 0.55);
}
function cosku(c, O, W, H, v, t) {   // solda dikey tuğ: at kuyruğu coşkuyla dolar; çizgi eşik
  const x = O.dik ? 24 : 26, y0 = O.dik ? 150 : 74, y1 = O.dik ? 392 : 318, h = y1 - y0; kutu(c, "rgba(20,8,12,.72)", x - 11, y0 - 4, 22, h + 8, 11); const r = v >= ESIK ? "#ffd45a" : v > 0.3 ? "#e8762a" : "#c0392b"; kutu(c, r, x - 7, y1 - h * v, 14, h * v, 7); const ey = y1 - h * ESIK; ciz(c, "#fff6e0", 2.6, [[x - 14, ey], [x + 14, ey]]); hilal(c, x, y0 - 14, 9, v >= ESIK ? "#d8434a" : "#6a5a54", 1); if (v >= ESIK) isik(c, x, y1 - h * v, 26, "255,220,120", 0.5 + 0.2 * Math.sin(t * 6));
}
export const mehterAc = g => masaOyunu(g, { tur: "mehter", Y, bas: _t("Hilal halkaya gelince vur"), iyi: _t("Asker tek yürek!"), kotu: _t("Usul şaştı"), cik: _t("Mehterbaşı çalsın"), sure: SURE });
export function mehterYaz(g, r) {
  if (r == null) { fx.mor(g, 0.02); return _t("Tokmağı mehterbaşına verdin. Eli alışkındır; asker yine de yürüdü."); }
  if (!r) { fx.mor(g, 0.02); return _t("Usul şaştı, ön sıra birbirine girdi. Asker güldü, sen de güldün. Fena başlangıç değil."); }
  fx.mor(g, 0.1); fx.pres(g, 5); g.court.mehter = (g.court.mehter || 0) + 1; logEv(g, _t("Kösü padişah vurdu"), _t("Sefer öncesi meydanda kösü padişah vurdu. Yüz bin adım tek ses oldu."), "saray", ["osm"]);
  return _t("Yüz bin adım tek ses oldu. Sesi karşı sınırdan duymuşlar.");
}
