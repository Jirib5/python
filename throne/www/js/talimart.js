// talimart.js (2.71): talim meydanı ile okmeydanının ortak çizimleri: kılıç, kalkan, yay, okçu, kılıç talimi yapan iki sipahi, güreşçiler, puta, saman korkuluk.
// Ölçüler: insan boyu s birimi; hedef ve korkulukta k = bir metrenin resimdeki boyu.
import { person, SAHNE } from "./life.js";
import { kol, kapsul, dirsek, ton } from "./insan.js";
import { yanBas } from "./biat.js";
import * as M from "./mimari.js";
const { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, kat, rs } = M, TAU = Math.PI * 2, orta = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k)), yum = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const golge = (c, x, y, a, b, k = 0.26) => oval(c, `rgba(30,18,8,${k})`, x, y, a, b);

// ---------- silahlar
export function kilic(c, x, y, a, L, kin = false) {   // eğri kılıç: (x, y) kabza, a yönü, L boyu; kin: kınında
  c.save(); c.translate(x, y); c.rotate(a); c.lineCap = "round"; const q = v => v * L;
  if (kin) { c.strokeStyle = "#2a1410"; c.lineWidth = q(0.075); c.beginPath(); c.moveTo(q(0.03), 0); c.quadraticCurveTo(q(0.5), q(0.02), q(0.95), q(-0.17)); c.stroke(); c.strokeStyle = "#7a1f2b"; c.lineWidth = q(0.052); c.stroke(); for (const v of [0.1, 0.42, 0.9]) oval(c, "#d8a83e", q(v), q(v < 0.2 ? 0.005 : v < 0.6 ? -0.012 : -0.145), q(0.028), q(0.042), -0.1); }
  else { c.fillStyle = dusey(c, q(-0.2), q(0.04), "#ffffff", [0.5, "#cfd8e0"], [1, "#8b97a4"]); c.beginPath(); c.moveTo(q(0.03), q(-0.028)); c.quadraticCurveTo(q(0.5), q(-0.035), q(0.98), q(-0.22)); c.quadraticCurveTo(q(0.62), q(0.035), q(0.03), q(0.03)); c.closePath(); c.fill(); c.strokeStyle = "rgba(50,60,74,.6)"; c.lineWidth = Math.max(0.5, q(0.008)); c.stroke(); }
  c.strokeStyle = "#d8a83e"; c.lineWidth = q(0.036); c.beginPath(); c.moveTo(q(0.02), q(-0.075)); c.lineTo(q(0.02), q(0.075)); c.stroke(); c.strokeStyle = "#3a2016"; c.lineWidth = q(0.055); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(q(-0.08), q(0.004), q(-0.14), q(0.045)); c.stroke(); oval(c, "#d8a83e", q(-0.15), q(0.05), q(0.032)); c.restore();
}
export function kalkan(c, x, y, r, renk = "#8a1f2b", o = {}) {   // hasır örgü, ipek sarılı yuvarlak kalkan; o.en: yandan bakışta daralır
  c.save(); c.translate(x, y); c.rotate(o.a || 0); c.scale(o.en ?? 1, 1); oval(c, "rgba(20,10,6,.35)", r * 0.07, r * 0.09, r, r); oval(c, "#6a4a1a", 0, 0, r, r); oval(c, "#d8ac4c", 0, 0, r * 0.95, r * 0.95); const g = c.createRadialGradient(-r * 0.34, -r * 0.4, r * 0.08, 0, 0, r * 0.9); g.addColorStop(0, acik(renk, 0.4)); g.addColorStop(0.5, renk); g.addColorStop(1, koyu(renk, 0.42)); oval(c, g, 0, 0, r * 0.87, r * 0.87);
  c.strokeStyle = "rgba(240,206,130,.6)"; c.lineWidth = Math.max(0.5, r * 0.035); for (const k of [0.72, 0.56, 0.4]) { c.beginPath(); c.arc(0, 0, r * k, 0, TAU); c.stroke(); } if (r > 9) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; oval(c, i % 2 ? "#f0d68a" : "#e8f0ea", Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64, r * 0.055, r * 0.055); }
  oval(c, "#6a727c", 0, 0, r * 0.27, r * 0.27); const m = c.createRadialGradient(-r * 0.1, -r * 0.12, 0, 0, 0, r * 0.26); m.addColorStop(0, "#ffffff"); m.addColorStop(0.5, "#c2cbd4"); m.addColorStop(1, "#78828e"); oval(c, m, 0, 0, r * 0.24, r * 0.24); oval(c, "#d8a83e", 0, 0, r * 0.07, r * 0.07); c.restore();
}
export function mizrak(c, x, y, L, a = 0, r = "#a8202a") {   // (x, y) dip; L boy; a eğim
  c.save(); c.translate(x, y); c.rotate(a); cizgi(c, "#4a2c16", L * 0.019, [0, 0], [0, -L * 0.88]); cizgi(c, "rgba(226,176,116,.5)", L * 0.006, [-L * 0.004, 0], [-L * 0.004, -L * 0.88]); oval(c, r, 0, -L * 0.855, L * 0.022, L * 0.032); cizgi(c, koyu(r, 0.3), L * 0.006, [0, -L * 0.85], [L * 0.01, -L * 0.81]); cokgen(c, yatay(c, -L * 0.02, L * 0.02, "#f4f8fb", [0.5, "#c4ced8"], [1, "#7f8b98"]), [[0, -L], [L * 0.02, -L * 0.915], [0, -L * 0.875], [-L * 0.02, -L * 0.915]], "rgba(50,60,74,.6)", 0.7); c.restore();
}
export function ok(c, x, y, a, L, w = 1.6) {   // (x, y) temren ucu; sap geriye uzanır
  c.save(); c.translate(x, y); c.rotate(a); cizgi(c, "#c9a068", w, [-L, 0], [-L * 0.05, 0]); cokgen(c, "#7f8a96", [[0, 0], [-L * 0.09, -w * 1.1], [-L * 0.09, w * 1.1]]); cokgen(c, "#f6efe0", [[-L * 0.8, 0], [-L * 0.86, -w * 2.4], [-L, -w * 2.4], [-L * 0.95, 0], [-L, w * 2.4], [-L * 0.86, w * 2.4]]); cizgi(c, "#a8202a", w * 0.8, [-L * 0.83, -w * 1.5], [-L * 0.83, w * 1.5]); c.restore();
}
// kabzası (x, y)'de tutulan Türk yayı, sağa atar; kir: kirişi çeken elin yeri [x, y] (yoksa gergin düz kiriş); H yarım boyu
export function yayCiz(c, x, y, H, kir) {
  const g = kir ? Math.min(1, Math.hypot(kir[0] - x, kir[1] - y) / (H * 1.5)) : 0.16, tx = x - H * (0.14 + g * 0.34), ty = H * (0.86 - g * 0.16); c.lineCap = "round";
  const kol1 = (r, w) => { c.strokeStyle = r; c.lineWidth = w; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + H * 0.02, y + d * H * 0.16, x + H * (0.16 - g * 0.06), y + d * H * 0.42, tx + H * 0.06, y + d * ty * 0.92); c.quadraticCurveTo(tx - H * 0.02, y + d * (ty + H * 0.04), tx + H * 0.1, y + d * (ty + H * 0.16)); c.stroke(); } };
  kol1("#2a120a", H * 0.13); kol1("#8a3a20", H * 0.092); kol1("rgba(240,190,120,.55)", H * 0.026); cizgi(c, "#d8a83e", H * 0.13, [x + H * 0.008, y - H * 0.13], [x + H * 0.008, y + H * 0.13]); cizgi(c, "#3a1810", H * 0.1, [x + H * 0.006, y - H * 0.08], [x + H * 0.006, y + H * 0.08]);
  const u = [tx + H * 0.02, y - ty], v = [tx + H * 0.02, y + ty]; cizgi(c, "#f4ecd8", Math.max(0.7, H * 0.022), u, ...(kir ? [kir] : []), v);
}

// ---------- okçu: sadaktan ok alır, gerer, nişan alır, bırakır. Döngü OKP saniye; ok 2.9'da çıkar.
export const OKP = 5.2, OKB = 2.9;
export function okcu(c, x, y, s, t, o = {}) {
  const q = ((t % OKP) + OKP) % OKP, kald = o.dur ? 0 : q < 1 ? yum((q - 0.55) / 0.45) : q > 3.5 ? 1 - yum((q - 3.5) / 0.6) : 1, ger = o.dur ? 0 : q < 1.25 ? 0 : q < 2.25 ? yum((q - 1.25)) : q < OKB ? 1 : 0, al = o.dur ? 0 : q < 0.55 ? Math.sin(q / 0.55 * Math.PI) : 0, d = o.dir || 1, tit = ger >= 1 ? Math.sin(t * 40) * 0.0016 : 0;
  const yel = [orta(0.17, 0.305, kald), orta(-0.5, -0.775, kald) + tit], sol = kald < 1 && !ger ? [orta(0.06 - al * 0.16, 0.2, kald), orta(-0.52 + al * 0.02, -0.765, kald)] : [orta(0.235, -0.015, ger), orta(-0.772, -0.79, ger)];
  if (o.kal === undefined && SAHNE.bos && !o.on) return; person(c, x, y, s, { act: "stand", t, sade: true, ...o, dir: d, armTo: yel, backTo: q > OKB && q < 3.4 && !o.dur ? [-0.16, -0.75] : sol, look: 0 });
  c.save(); c.translate(x, y); c.scale(d, 1); const e = [yel[0] * s, yel[1] * s], f = [sol[0] * s, sol[1] * s], H = s * (o.cocuk ? 0.25 : 0.3), oklu = !o.oksuz && !o.dur && q > 0.55 && q < OKB; if (kald < 0.6) { c.translate(e[0], e[1]); c.rotate(orta(0.95, 0, kald / 0.6)); yayCiz(c, 0, 0, H); } else { yayCiz(c, e[0], e[1], H, ger > 0 ? f : null); if (oklu) ok(c, f[0] + s * 0.36, orta(f[1], e[1], 0.9), Math.atan2(e[1] - f[1], e[0] - f[0]), s * 0.36, Math.max(0.9, s * 0.012)); } c.restore();
}
// uçan ok: a'dan b'ye, hafif kavisli; u 0…1
export function ucanOk(c, a, b, u, L, w) { const h = Math.abs(b[0] - a[0]) * 0.045, P = v => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v - Math.sin(v * Math.PI) * h], p = P(u), r = P(Math.max(0, u - 0.02)); ok(c, p[0], p[1], Math.atan2(p[1] - r[1], p[0] - r[0]), L, w); }

// ---------- kılıç talimi: biri vurur, öteki kalkanıyla karşılar; sonra sıra değişir
const VUR = 2.8;
export function cenk(c, x, y, s, t, o = {}) {
  if (SAHNE.bos && !o.on) return; const n = Math.floor(t / VUR), u = (t / VUR) % 1, kim = n % 2, A = u < 0.34 ? yum(u / 0.34) : u < 0.46 ? 1 - yum((u - 0.34) / 0.12) : 0, ind = u < 0.34 ? 0 : u < 0.46 ? yum((u - 0.34) / 0.12) : u < 0.62 ? 1 : 1 - yum((u - 0.62) / 0.3), don = Math.sin(t * 0.35) * s * 0.05;
  const el = [[-1, o.a || {}], [1, o.b || {}]].map(([d, L], i) => { const v = kim === i, g = v ? A : 0, i2 = v ? ind : 0, k = v ? 0 : ind, bx = x + don + d * s * (0.4 - i2 * 0.09 + k * 0.05), tut = v ? [orta(0.2, 0.13, i2), orta(-0.6, -0.55, i2)] : [orta(0.2, 0.235, k), orta(-0.6, -0.8, k)], kl = v ? (i2 > 0 ? [orta(-0.25, 0.2, i2), orta(-0.98, -0.68, i2) - Math.sin(i2 * Math.PI) * 0.21] : [orta(-0.21, -0.25, g), orta(-0.53, -0.98, g)]) : [-0.21, orta(-0.53, -0.5, k)]; return { d, L, bx, tut, kl, i2, g, k, v }; });
  const yer = e => y + (e.d > 0 ? s * 0.02 : 0); for (const e of el) { golge(c, e.bx, yer(e), s * 0.2, s * 0.03, 0.16); person(c, e.bx, yer(e), s, { act: "stand", t, dir: -e.d, sade: true, ...e.L, armTo: e.tut, backTo: e.kl, backPose: "fist", look: 0 }); }
  for (const e of el) { c.save(); c.translate(e.bx, yer(e)); c.scale(-e.d, 1); if (!(e.i2 > 0.4)) kilic(c, e.kl[0] * s, e.kl[1] * s, e.v ? (e.i2 > 0 ? orta(-2.3, -0.5, e.i2) : orta(-2.2, -2.3, e.g)) : -2.2, s * 0.5); kalkan(c, (e.tut[0] + 0.03) * s, e.tut[1] * s, s * 0.135, e.L.kalkan || "#8a1f2b", { en: 0.66 }); if (e.i2 > 0.4) kilic(c, e.kl[0] * s, e.kl[1] * s, orta(-2.3, 0.02, e.i2), s * 0.5); c.restore(); }
  if (u > 0.44 && u < 0.56) { const e = el[1 - kim], X = e.bx - e.d * s * 0.3, Y = y - s * 0.86, q = (u - 0.44) / 0.12; for (let i = 0; i < 7; i++) { const a = rs(i + n) * TAU; cizgi(c, `rgba(255,236,170,${1 - q})`, 1.6, [X + Math.cos(a) * s * 0.03, Y + Math.sin(a) * s * 0.03], [X + Math.cos(a) * s * (0.06 + q * 0.08), Y + Math.sin(a) * s * (0.06 + q * 0.08)]); } }
  return u > 0.36 && u < 0.7 ? [el[kim].bx, (u - 0.36) / 0.34] : null;   // ayağın kaldırdığı toz için
}

// ---------- güreş: kispetli iki pehlivan ense enseye; ayaklar yerinde, kalça ve gövde sallanır
function pehlivan(c, x, y, s, L, a, kat1) {
  const { dir, skin, beard, kisp } = L, ln = ton(skin, 0.56), lw = Math.max(0.8, s * 0.007), hx = -0.1 + a.x, hy = -0.44 + a.y, e = a.e, T = (u, v) => [(hx + Math.sin(e) * u + Math.cos(e) * v) * s, (hy - Math.cos(e) * u + Math.sin(e) * v) * s], omz = T(0.265, 0.02), omz2 = T(0.27, -0.03);
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineJoin = c.lineCap = "round"; const cz = (f, r, l) => { c.beginPath(); f(); c.strokeStyle = l; c.lineWidth = lw * 2; c.stroke(); c.fillStyle = r; c.fill(); }, kolu = (S, h, uz) => { const [ex, ey, wx, wy] = dirsek(S[0], S[1], h[0] * s, h[1] * s, s * 0.17, s * 0.165, 0); kol(c, [S[0], S[1], ex, ey, wx, wy], [s * 0.052, s * 0.042, s * 0.03], { fill: uz ? ton(skin, 0.82) : skin, line: ln, lw, hand: { skin: uz ? ton(skin, 0.82) : skin, len: s * 0.095, pose: "open", side: 1 } }); };
  if (kat1 === 0) { golge(c, -0.03 * s, 0, s * 0.34, s * 0.045, 0.3); kolu(omz2, a.el2, true); }
  if (kat1 === 1) {
    for (const [K, F, uz] of [[[0.1 + a.x * 0.5, -0.26], [0.1, -0.045], 1], [[-0.15 + a.x * 0.6, -0.235], [-0.28, -0.045], 0]]) {   // bacak: diz altına kadar kispet, sonra çıplak baldır ve ayak
      const sk = uz ? ton(skin, 0.84) : skin, kp = uz ? ton(kisp, 0.72) : kisp; cz(() => kapsul(c, K[0] * s, K[1] * s, s * 0.05, F[0] * s, F[1] * s, s * 0.03), sk, ln); cz(() => { c.moveTo((F[0] - 0.035) * s, (F[1] - 0.02) * s); c.lineTo((F[0] + 0.03) * s, (F[1] - 0.025) * s); c.quadraticCurveTo((F[0] + 0.1) * s, 0, (F[0] + 0.105) * s, 0); c.lineTo((F[0] - 0.045) * s, 0); c.closePath(); }, sk, ln);
      const mx = K[0] * 0.55 + F[0] * 0.45, my = K[1] * 0.62 + F[1] * 0.38; cz(() => { kapsul(c, (hx + (uz ? 0.03 : -0.01)) * s, hy * s, s * 0.088, K[0] * s, K[1] * s, s * 0.066); kapsul(c, K[0] * s, K[1] * s, s * 0.066, mx * s, my * s, s * 0.055); }, kp, ton(kisp, 0.4)); cizgi(c, "rgba(236,214,170,.34)", s * 0.012, [(K[0] - 0.045) * s, (K[1] + 0.02) * s], [(mx - 0.035) * s, my * s]); cizgi(c, "rgba(230,196,120,.7)", s * 0.008, [(mx - 0.05) * s, (my + 0.012) * s], [(mx + 0.05) * s, (my + 0.02) * s]); }
    const g = c.createLinearGradient(...T(0.15, -0.11), ...T(0.15, 0.11)); g.addColorStop(0, ton(skin, 1.1)); g.addColorStop(0.5, skin); g.addColorStop(1, ton(skin, 0.72)); cz(() => { c.moveTo(...T(-0.03, -0.078)); c.bezierCurveTo(...T(0.08, -0.085), ...T(0.17, -0.12), ...T(0.26, -0.105)); c.bezierCurveTo(...T(0.31, -0.09), ...T(0.33, -0.03), ...T(0.32, 0.02)); c.bezierCurveTo(...T(0.3, 0.08), ...T(0.2, 0.1), ...T(0.13, 0.085)); c.quadraticCurveTo(...T(0.05, 0.075), ...T(-0.03, 0.082)); c.closePath(); }, g, ln);
    c.strokeStyle = "rgba(90,40,20,.34)"; c.lineWidth = s * 0.009; c.beginPath(); c.moveTo(...T(0.03, -0.02)); c.quadraticCurveTo(...T(0.13, -0.045), ...T(0.24, -0.04)); c.moveTo(...T(0.2, 0.05)); c.quadraticCurveTo(...T(0.17, 0.075), ...T(0.12, 0.05)); c.stroke(); c.strokeStyle = "rgba(255,246,226,.5)"; c.lineWidth = s * 0.016; c.beginPath(); c.moveTo(...T(0.09, -0.066)); c.quadraticCurveTo(...T(0.18, -0.088), ...T(0.25, -0.076)); c.stroke();
    cz(() => { c.moveTo(...T(-0.04, -0.09)); c.lineTo(...T(0.045, -0.083)); c.lineTo(...T(0.045, 0.083)); c.lineTo(...T(-0.04, 0.09)); c.closePath(); }, kisp, ton(kisp, 0.4)); cizgi(c, "#c9a24a", s * 0.012, T(0.036, -0.08), T(0.036, 0.08));
    const N = T(0.31, 0.02), h = [N[0] + Math.sin(e * 0.8) * s * 0.085, N[1] - Math.cos(e * 0.8) * s * 0.085]; cz(() => kapsul(c, ...T(0.27, 0.01), s * 0.05, h[0] - s * 0.012, h[1] + s * 0.02, s * 0.044), ton(skin, 0.9), ln); yanBas(c, h[0], h[1], s * 0.07, e * 0.5, { skin, beard, beardLen: 0.24, hat: "takke", hatColor: L.takke }); }
  if (kat1 === 2) kolu(omz, a.el, false);
  c.restore();
}
export function gures(c, x, y, s, t, o = {}) {
  if (SAHNE.bos && !o.on) return; const it = Math.sin(t * 0.7) * 0.6 + Math.sin(t * 1.9) * 0.4, zor = Math.max(0, Math.sin(t * 0.37)) ** 4, ay = 0.305; const L = [{ dir: 1, skin: "#d6a27a", beard: "#2a1a10", kisp: "#3a2418", takke: "#e8dcc0" }, { dir: -1, skin: "#c08a60", beard: "#5a3a20", kisp: "#2a2220", takke: "#b8522e" }];
  const D = L.map(q => { const w = it * q.dir; return { x: w * 0.03 + zor * 0.03 * q.dir, y: Math.abs(w) * 0.012 + zor * 0.03, e: 0.74 + w * 0.09 + zor * 0.1, el: [0.355 + Math.sin(t * 1.3 + q.dir) * 0.012, -0.52 - q.dir * 0.022 + zor * 0.03 + Math.sin(t * 1.1 + q.dir * 2) * 0.014], el2: [0.4, -0.67 + zor * 0.03 + Math.sin(t * 0.9 + q.dir) * 0.016] }; });
  for (const k of [0, 1, 2]) L.forEach((q, i) => pehlivan(c, x - q.dir * ay * s, y + (i ? s * 0.012 : 0), s, q, D[i], k));
}

// ---------- puta: ahşap ayak üstünde meşin nişan; yön: okların geldiği yan. k: bir metrenin boyu
export const PUTA = 1.24;   // ortasının yerden yüksekliği (m)
export function hedef(c, x, y, k, o = {}) {
  const d = o.dir || 1, e = 0.62, Y = y - PUTA * k, ah = "#7a4a28"; golge(c, x - d * k * 0.1, y + k * 0.03, k * 0.62, k * 0.1, 0.3); for (const [a, b] of [[-0.42, 0.14], [0.36, 0.14], [-0.02, -0.1]]) { cizgi(c, koyu(ah, 0.4), k * 0.1, [x + a * k, y - b * k * 0.2 + 1], [x + a * k * 0.14, y - k * 1.86]); cizgi(c, b < 0 ? koyu(ah, 0.25) : ah, k * 0.066, [x + a * k, y - b * k * 0.2], [x + a * k * 0.14, y - k * 1.86]); } cizgi(c, koyu(ah, 0.2), k * 0.06, [x - k * 0.36, y - k * 0.42], [x + k * 0.31, y - k * 0.42]);
  const yol = q => { const X = v => x + v * k * e, H = v => Y - v * k; c.beginPath(); c.moveTo(x, H(0.7 * q)); c.bezierCurveTo(X(0.24 * q), H(0.68 * q), X(0.2 * q), H(0.3 * q), X(0.44 * q), H(0.04 * q)); c.bezierCurveTo(X(0.6 * q), H(-0.26 * q), X(0.36 * q), H(-0.54 * q), x, H(-0.54 * q)); c.bezierCurveTo(X(-0.36 * q), H(-0.54 * q), X(-0.6 * q), H(-0.26 * q), X(-0.44 * q), H(0.04 * q)); c.bezierCurveTo(X(-0.2 * q), H(0.3 * q), X(-0.24 * q), H(0.68 * q), x, H(0.7 * q)); c.closePath(); };
  c.save(); c.translate(-d * k * 0.1, k * 0.02); yol(1); c.fillStyle = "#4a2a12"; c.fill(); c.restore(); yol(1); c.fillStyle = yatay(c, x - k * 0.36, x + k * 0.36, "#a86c34", [0.4, "#d39a5a"], [1, "#8a5526"]); c.fill(); c.strokeStyle = "#4a2812"; c.lineWidth = k * 0.03; c.stroke(); yol(0.84); c.setLineDash([k * 0.05, k * 0.04]); c.strokeStyle = "#f4dfb4"; c.lineWidth = k * 0.02; c.stroke(); c.setLineDash([]);
  for (const [r, f] of [[0.3, "#f0e4c8"], [0.225, "#9a2430"], [0.13, "#f0e4c8"], [0.07, "#d8a83e"]]) oval(c, f, x, Y, r * k * e, r * k); (o.oklar || []).forEach(([a, b, tt], i) => saplanan(c, x + a * k * e, Y - b * k, k, d, tt || 0, i));
}
export function saplanan(c, x, y, k, d, tit = 0, i = 0) { c.save(); c.translate(x, y); c.rotate((d > 0 ? -0.1 : 0.1) + tit); c.scale(-d, 1); ok(c, 0, 0, 0, k * 0.62, Math.max(1, k * 0.022)); c.restore(); }

// ---------- korkuluk: saman dolu meşin gövde, demir başlık, bir kolunda tahta kılıç, ötekinde kalkan. sal: sallanma açısı
export function korkuluk(c, x, y, k, sal = 0) {
  const q = v => v * k, ah = "#6e4224"; golge(c, x + q(0.08), y + 2, q(0.56), q(0.1), 0.34); c.save(); c.translate(x, y); c.rotate(sal);
  for (const [a, b] of [[-0.36, 0], [0.36, 0]]) cizgi(c, koyu(ah, 0.2), q(0.075), [q(a), q(b)], [0, q(-0.34)]); kut(c, yatay(c, q(-0.06), q(0.06), acik(ah, 0.24), ah, koyu(ah, 0.45)), q(-0.055), q(-1.5), q(0.11), q(1.52)); kut(c, dusey(c, q(-1.38), q(-1.29), acik(ah, 0.24), koyu(ah, 0.3)), q(-0.66), q(-1.38), q(1.32), q(0.085));
  c.fillStyle = yatay(c, q(-0.3), q(0.3), "#c79a58", [0.36, "#e0b878"], [1, "#8a6230"]); c.beginPath(); c.moveTo(q(-0.27), q(-1.42)); c.quadraticCurveTo(q(-0.34), q(-1), q(-0.24), q(-0.62)); c.quadraticCurveTo(0, q(-0.54), q(0.24), q(-0.62)); c.quadraticCurveTo(q(0.34), q(-1), q(0.27), q(-1.42)); c.quadraticCurveTo(0, q(-1.52), q(-0.27), q(-1.42)); c.fill(); c.strokeStyle = "#5a3a18"; c.lineWidth = q(0.018); c.stroke(); cizgi(c, "#6a4420", q(0.014), [0, q(-1.46)], [q(0.01), q(-0.58)]); for (let i = 0; i < 9; i++) cizgi(c, "#6a4420", q(0.012), [q(-0.035), q(-1.4 + i * 0.09)], [q(0.04), q(-1.37 + i * 0.09)]);
  for (const [a, b, L, r] of [[-0.18, -1.2, 0.24, 0.5], [0.08, -1.06, 0.22, -0.6], [-0.2, -0.86, 0.18, -0.3], [0.1, -0.78, 0.16, 0.4]]) { const X = q(a), Z = q(b), u = q(L); cizgi(c, "#4a2c12", q(0.03), [X, Z], [X + Math.cos(r) * u, Z + Math.sin(r) * u]); for (let i = 0; i < 5; i++) cizgi(c, "#f0d890", q(0.012), [X + Math.cos(r) * u * (i + 0.5) / 5, Z + Math.sin(r) * u * (i + 0.5) / 5], [X + Math.cos(r) * u * (i + 0.5) / 5 + q((rs(i + a * 9) - 0.5) * 0.08), Z + Math.sin(r) * u * (i + 0.5) / 5 + q(0.07)]); }
  for (const [v, h] of [[-1.24, 0.05], [-0.72, 0.045]]) { kut(c, "#5a2a1a", q(-0.31), q(v), q(0.62), q(h)); kut(c, "#d8a83e", q(-0.03), q(v - 0.005), q(0.06), q(h + 0.01)); } for (let i = 0; i < 12; i++) cizgi(c, i % 2 ? "#d8b060" : "#f0d890", q(0.014), [q(-0.2 + i * 0.036), q(-0.6)], [q(-0.22 + i * 0.04), q(-0.5 - rs(i) * 0.05)]);
  oval(c, "#caa264", 0, q(-1.64), q(0.145), q(0.18)); oval(c, "rgba(90,54,20,.3)", q(0.05), q(-1.62), q(0.09), q(0.15)); for (const d of [-1, 1]) { cizgi(c, "#3a2010", q(0.016), [q(d * 0.055 - 0.02), q(-1.67)], [q(d * 0.055 + 0.02), q(-1.63)]); cizgi(c, "#3a2010", q(0.016), [q(d * 0.055 + 0.02), q(-1.67)], [q(d * 0.055 - 0.02), q(-1.63)]); } cizgi(c, "#3a2010", q(0.014), [q(-0.05), q(-1.55)], [q(0.05), q(-1.55)]);
  const g = yatay(c, q(-0.17), q(0.17), "#8a939e", [0.34, "#eef3f7"], [0.66, "#a6b0bb"], [1, "#565f6a"]); c.fillStyle = g; c.beginPath(); c.moveTo(q(-0.165), q(-1.68)); c.bezierCurveTo(q(-0.17), q(-1.86), q(-0.05), q(-1.92), 0, q(-2.06)); c.bezierCurveTo(q(0.05), q(-1.92), q(0.17), q(-1.86), q(0.165), q(-1.68)); c.closePath(); c.fill(); c.strokeStyle = "#4a525c"; c.lineWidth = q(0.012); c.stroke(); kut(c, "#d8a83e", q(-0.17), q(-1.71), q(0.34), q(0.035)); cizgi(c, "#8a939e", q(0.022), [0, q(-1.7)], [0, q(-1.58)]);
  c.save(); c.translate(q(-0.64), q(-1.33)); c.rotate(-1.25); cizgi(c, "#3a2010", q(0.07), [q(-0.16), 0], [q(0.7), q(-0.05)]); cizgi(c, "#c08a50", q(0.048), [q(-0.16), 0], [q(0.7), q(-0.05)]); cizgi(c, "#6a4020", q(0.05), [q(0.02), q(-0.1)], [q(0.02), q(0.1)]); c.restore(); kalkan(c, q(0.6), q(-1.2), q(0.25), "#2f5a4a", { en: 0.86 }); c.restore();
}
