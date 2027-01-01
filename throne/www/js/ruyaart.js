// ruyaart.js (2.71): rüyalar. Uykunun karanlığından sonra gelen dokuz düş ile rüyasız gece. drawDream(ctx, w, h, ad, d, look, ex): d = rüyanın başından beri saniye.
// Her rüya 1200 × 800'lük bir resimdir; kamera (filmkit.js) ekranın biçimine göre bir parçasına bakar: dik telefonda K.x'in çevresinde 370 birim, yatayda bütün en görünür.
// Duran katlar bir kez boyanır (dur / tabaka), yaşayanlar her karede çizilir; rüya bitince ruyaBosalt() belleği boşaltır.
// Burada: savaş meydanı, kadırgalar, gece atlısı, altın tarla. Öbürleri ruyaart2.js'te.
import * as M from "./mimari.js";
import { sahne, tabaka, kadraj, kenar, depoBosalt, pof, topDumani, namlu, orta, arasi, TAU } from "./filmkit.js";
import { derin } from "./derin.js";
import { ev } from "./evler.js";
import { cami, selatin } from "./cami.js";
import { kavak } from "./kosuart.js";
import { dongu } from "./katman.js";
import { person, ME } from "./life.js";
import { hooks } from "./state.js";
import { gallopHorse } from "./anim.js";
import { CINS, siradan } from "./atcins.js";
import { asker } from "./asker.js";
import { atliAsker } from "./atliasker.js";
import { sancakCiz, topCiz, tugCiz } from "./cadirart.js";
import { kilic, mizrak } from "./talimart.js";
import { kadirga } from "./gemi.js";
import { sirt, tepeCizgi, koy, bulutTek, demet } from "./acikart.js";
import { k01, yumusak } from "./canli.js";

export const { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs } = M;
export const DUS = {};                       // ad → { K(w, h, d) kamera, ciz(c, w, h, d, ex) }
export const F = derin(600, 330, 900), mt = Z => 900 / Z, yerY = Z => 330 + 1485 / Z;
export const ben = (o = {}) => ({ ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined, ...o });
// kamera: alt = yatay ekranda görünen parçanın alt kenarı (yaklaşırken yer kaymasın); dar = oyunun üst şeridi yüzünden çok basık kalan telefon resminde (≈ 475 birim) alt kenar
export const kam = (w, h, x, y, alt, z = 1, zEn = z, dar = alt) => ({ x, y, z, zEn, kenarsiz: true, yt: alt + (dar - alt) * k01((w / h - 2.16) / 0.3) - h / (Math.max(w / 1200, h / 800) * z) });
export const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);

// ---------- ortak: yıldızlar, ışıklı bulut, kıyı karartısı
export function yildizlar(c, t, n, x0, y0, x1, y1, a = 1, toh = 0) { for (let i = 0; i < n; i++) { const p = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.5 + rs(i + toh) * 1.4) + i * 2.1)), r = 0.7 + rs(i * 5 + toh) * 1.5, b = i % 9 ? 1 : 1.7; oval(c, `rgba(${i % 5 ? "236,240,255" : "255,232,196"},${p * a * (0.45 + rs(i * 3) * 0.5)})`, x0 + rs(i * 7 + 1 + toh) * (x1 - x0), y0 + Math.pow(rs(i * 11 + 3 + toh), 1.25) * (y1 - y0), r * b, r * b); } }
// akşam bulutu: yumuşak öbeklerden uzun bir kat; üstü gölgede, altı ufuktan ışık alır
export function aksamBulut(c, x, y, w, h, ust, alt, a = 1, toh = 1) {
  const n = Math.max(9, Math.round(w / h * 2.4)), puf = (X, Y, A, B, renk, k) => { c.save(); c.translate(X, Y); c.scale(A, B); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, renk); g.addColorStop(0.5, renk.replace(/[\d.]+\)$/, `${0.5 * k})`)); g.addColorStop(1, renk.replace(/[\d.]+\)$/, "0)")); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }, rg = (r, k) => { const v = parseInt(r.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${k})`; };
  for (let kt = 0; kt < 3; kt++) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, e = Math.pow(1 - u * u, 0.6), r = rs(toh * 7 + i * 3 + kt * 41), X = x + u * w * 0.5 + (r - 0.5) * w * 0.08, B = h * (0.26 + 0.34 * e * (0.5 + r * 0.7)), A = B * (1.9 + rs(toh + i * 5) * 2), Y = y - B * 0.4 + (rs(toh * 3 + i) - 0.5) * h * 0.2, k = a * [0.62, 0.5, 0.66][kt] * (0.55 + 0.45 * e); puf(X, Y + [0, -B * 0.12, B * 0.5][kt], A * [1, 0.72, 0.82][kt], B * [1, 0.7, 0.3][kt], rg(kt === 2 ? alt : kt ? kat(ust, alt, 0.3) : ust, k), k); }
}
const PRD = new Map();   // kıyı karartısı: ekran boyunda bir kez boyanır
export function perde(c, w, h, renk, ic = 0.4, guc = 0.82) {
  const m = c.getTransform(), W = Math.round(w * m.a), H = Math.round(h * m.d), an = [renk, ic, guc, W, H].join("|"); let v = PRD.get(an);
  if (!v) { for (const k of PRD.values()) k.width = 0; PRD.clear(); v = document.createElement("canvas"); v.width = W; v.height = H; const g = v.getContext("2d"); g.scale(W / w, H / h); const r = g.createRadialGradient(w / 2, h * 0.5, Math.min(w, h) * ic, w / 2, h * 0.5, Math.hypot(w, h) * 0.56); r.addColorStop(0, `rgba(${renk},0)`); r.addColorStop(1, `rgba(${renk},${guc})`); g.fillStyle = r; g.fillRect(0, 0, w, h); kenar(g, w, h); PRD.set(an, v); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(v, Math.round(m.e), Math.round(m.f)); c.setTransform(m);
}
const ot = (c, x, y, h, renk, toh, e = 0) => { c.strokeStyle = renk; c.lineWidth = Math.max(1, h * 0.07); c.beginPath(); for (let i = 0; i < 5; i++) { const q = (i - 2) * 0.24 + (rs(toh + i) - 0.5) * 0.2; c.moveTo(x + (i - 2) * h * 0.07, y); c.quadraticCurveTo(x + (i - 2) * h * 0.1, y - h * 0.5, x + q * h + e, y - h * (0.7 + rs(toh * 3 + i) * 0.35)); } c.stroke(); };

// ============================================================ savaş meydanı: gün batıyor, toplar gürlüyor; arkanda sancak, önünde iki ordu
const SZ = { gok: ["#2a1230", "#7c2434", "#d65a34", "#f6b660"], yer: ["#9a5a38", "#6a3526", "#3a1a1a"] };
const sirtS = tepeCizgi(330, 62, 2.3), sirtO = x => 352 - 20 * Math.sin(x * 0.006 + 1) - 7 * Math.sin(x * 0.021), SAVK = [[704, 13.4, 0.4], [806, 8.9, 2.3]];   // toplar: [x, uzaklık, ateş sırası]; yan yana dizilirler, kimse namlunun önünde durmaz
function kaleUzak(c) {   // uzaktaki kale: burçları ve surları akşam pusunda; bir burcundan alev çıkar
  const duv = (x0, x1, y, h, r) => { kut(c, yatay(c, x0, x1, koyu(r, 0.24), [0.7, r], [1, acik(r, 0.16)]), x0, y - h, x1 - x0, h + 30); for (let x = x0; x < x1 - 4; x += 9) kut(c, r, x + 1, y - h - 5, 5.4, 6); }, r = "#5a2c34";
  duv(868, 1104, 300, 34, r); for (const [x, e, h] of [[872, 26, 62], [948, 22, 52], [1036, 24, 56], [1092, 28, 66]]) { duv(x - e / 2, x + e / 2, 302, h, acik(r, 0.06)); oval(c, "#2a1018", x, 302 - h * 0.62, 2, 4); } duv(968, 1030, 276, 40, acik(r, 0.1)); duv(992, 1012, 250, 44, acik(r, 0.14));
  for (const [x, y] of [[980, 256], [1018, 262], [1090, 262], [874, 268]]) oval(c, "#ffc870", x, y, 1.6, 2.6);
}
const bolukA = (c, i) => { for (let s = 2; s >= 0; s--) for (let k = 0; k < 7; k++) { const no = s * 7 + k; asker(c, k * 37 + s * 15 - 122, -s * 11, 72 - s * 4, ["#9a2c38", "#8a2430", "#2c5a78", "#a8402e"][(no * 5) % 4], { cult: "osm", t: i * 0.698 + no * 0.35, walk: 0.8, silah: no % 3 === 1 ? "kilic" : "mizrak", vur: 0.1 }); } };
const bolukB = (c, i) => { c.save(); c.scale(-1, 1); for (let s = 2; s >= 0; s--) for (let k = 0; k < 7; k++) { const no = s * 7 + k; asker(c, k * 33 + s * 14 - 110, -s * 10, 63 - s * 4, ["#5a6678", "#6a7282", "#4a5870", "#74683e"][(no * 3) % 4], { cult: "eu", t: i * 0.698 + no * 0.4, walk: 0.8, silah: "mizrak" }); } c.restore(); };
function gabyon(c, x, y, k) { oval(c, "rgba(20,6,8,.4)", x + k * 0.1, y + 2, k * 0.62, k * 0.12); c.fillStyle = yatay(c, x - k * 0.5, x + k * 0.5, "#4a2a1a", [0.35, "#9a6a3e"], [1, "#3a1e14"]); c.beginPath(); c.moveTo(x - k * 0.46, y); c.lineTo(x - k * 0.5, y - k); c.lineTo(x + k * 0.5, y - k); c.lineTo(x + k * 0.46, y); c.fill(); c.strokeStyle = "rgba(34,14,8,.5)"; c.lineWidth = k * 0.045; for (let i = 1; i < 7; i++) { c.beginPath(); for (let j = 0; j <= 8; j++) c.lineTo(x - k * 0.48 + j * k * 0.12, y - k * i / 7 + ((i + j) % 2 ? k * 0.025 : -k * 0.025)); c.stroke(); } oval(c, "#5a3222", x, y - k, k * 0.5, k * 0.14); oval(c, "#7a4a30", x - k * 0.04, y - k * 1.03, k * 0.4, k * 0.11); }
function savasDur(c) {
  kut(c, dusey(c, 0, 336, SZ.gok[0], [0.4, SZ.gok[1]], [0.76, SZ.gok[2]], [1, SZ.gok[3]]), 0, 0, 1200, 430); isik(c, 842, 306, 330, "255,206,120", 0.62); oval(c, "#ffe9b0", 842, 292, 36, 36); isik(c, 842, 292, 70, "255,244,200", 0.8);
  for (const [x, y, w, h, a, t] of [[250, 92, 520, 60, 0.9, 1], [760, 60, 460, 46, 0.8, 4], [1060, 130, 420, 52, 0.9, 7], [420, 178, 480, 38, 0.85, 9], [90, 224, 330, 30, 0.8, 12], [820, 206, 360, 26, 0.7, 15], [610, 246, 260, 16, 0.7, 17]]) aksamBulut(c, x, y, w, h, "#5a2038", "#ff9a52", a, t);
  sirt(c, sirtS, 0, 1200, 336, dusey(c, 262, 336, "#7c3440", "#c46448"), "#d87a52"); kaleUzak(c); sirt(c, sirtO, 0, 1200, 420, dusey(c, 330, 420, "#8a4634", "#74382c"));
  kut(c, dusey(c, 356, 800, SZ.yer[0], [0.34, SZ.yer[1]], [1, SZ.yer[2]]), 0, 372, 1200, 428); for (let i = 0; i < 260; i++) { const Z = 4 + Math.pow(rs(i * 3), 2) * 30, y = yerY(Z), m = mt(Z), x = rs(i * 7) * 1200; oval(c, i % 3 ? "rgba(40,14,14,.2)" : "rgba(255,170,96,.13)", x, y, m * (0.3 + rs(i) * 0.5), m * 0.045); }
  for (let i = 0; i < 90; i++) { const Z = 5 + rs(i * 5) * 13, y = yerY(Z); ot(c, rs(i * 11) * 1200, y, mt(Z) * (0.16 + rs(i) * 0.14), i % 3 ? "#8a5a30" : "#4a2a1c", i); }
  // topların önünde toprak dolu sepet siperler
  for (const x of [1010, 1066, 1122]) gabyon(c, x, yerY(10.5) - (x - 1066) * 0.02, 74); for (const [X, Z] of SAVK) { const y = yerY(Z), k = mt(Z) * 1.05; oval(c, "rgba(30,10,8,.4)", X, y + 3, k * 1.7, k * 0.16); }
  // önünde durduğun tümsek
  c.fillStyle = dusey(c, 612, 800, "#8a4e30", [0.3, "#5c2c20"], [1, "#2c1214"]); c.beginPath(); c.moveTo(0, 690); c.bezierCurveTo(150, 640, 300, 618, 430, 628); c.bezierCurveTo(570, 638, 700, 690, 860, 740); c.lineTo(960, 800); c.lineTo(0, 800); c.fill();
  c.strokeStyle = "rgba(255,186,110,.5)"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(150, 651); c.bezierCurveTo(260, 622, 350, 621, 430, 628); c.bezierCurveTo(570, 638, 700, 690, 860, 740); c.stroke();
  for (let i = 0; i < 70; i++) { const x = rs(i * 7) * 860, u = x < 430 ? 690 - 62 * yumusak(x / 430) : 628 + 112 * Math.pow((x - 430) / 430, 1.25); ot(c, x, u + 4 + rs(i * 3) * 120, 18 + rs(i) * 20, ["#a8703a", "#6a3a20", "#c48a48"][i % 3], i * 3); }
  mizrak(c, 196, 700, 190, -0.3, "#7a5a1e"); mizrak(c, 642, 712, 150, 0.36, "#7a5a1e");
}
const ates = (d, no) => (d + 3.4 - no) % 4.6;   // topun son atışından beri geçen süre
DUS.savas = { K: (w, h, d) => kam(w, h, 427, 420, 672, 1.02 + Math.min(d, 24) * 0.004, 1.12), dur: savasDur, canli(c, D, f, d) {
  const yak = SAVK.some(([, , n]) => ates(d, n) < 0.16) ? 1 : 0;   // her atışta kamera hafif sarsılır
  c.save(); if (yak) c.translate(Math.sin(d * 90) * 2.2, Math.cos(d * 76) * 1.6);
  // kalenin dumanı, alevi
  for (let i = 0; i < 9; i++) { const u = (d * 0.07 + i / 9) % 1; pof(c, 1000 + u * 90 + Math.sin(i * 2 + d * 0.3) * 8, 236 - u * 190, 15 + u * 52, 0.5 * Math.sin(u * Math.PI), "44,16,26"); } isik(c, 1002, 242, 46 + 5 * Math.sin(d * 7), "255,150,70", 0.6); M.alev(c, 1002, 250, 26, d, { odun: false });
  // iki saf ilerler; aralarındaki toz
  const il = 46 * yumusak(k01(d / 16)); dongu(c, "rysA", 6, d / 0.698, 676 + il, 396, [150, 128, 160, 14], bolukA); dongu(c, "rysB", 6, d / 0.698 + 0.4, 1036 - il * 0.8, 389, [160, 112, 150, 12], bolukB);
  tugCiz(c, 556 + il, 390, 140, d, { al: 1 }); sancakCiz(c, 806 + il, 390, 148, d, "#a8242e"); sancakCiz(c, 1126 - il * 0.8, 385, 118, d + 2, "#3a5a86", { dir: -1 });
  for (let i = 0; i < 10; i++) { const u = (d * 0.16 + i / 10) % 1; pof(c, 690 + i * 34 + u * 30, 392 - u * 34, 26 + u * 34, 0.3 * Math.sin(u * Math.PI), "232,160,112"); }
  // sipahi akını
  for (let i = 0; i < 5; i++) { const y = 412 + (i % 3) * 9, s = (y - 330) * 1.13, x = wrap(d * 236 - i * 214 - (i % 2) * 60, -240, 1560) - 60; if (x > -140 && x < 1340) { for (let j = 0; j < 4; j++) { const u = (d * 1.4 + j / 4 + i * 0.3) % 1; pof(c, x - 46 - u * 62, y - 6 - u * 16, 10 + u * 22, 0.34 * (1 - u), "230,168,118"); } dongu(c, "rysat" + i, 8, d / 0.571 + i * 0.37, x, y, [s * 1.1, s * 1.9, s * 1.1, s * 0.2], (g, u) => atliAsker(g, 0, 0, s, ["#8a2430", "#2c5a78", "#a8402e"][i % 3], "osm", u * 0.571, 1, 1, [0, 6, 8, 2, 7][i], { silah: i % 2 ? "kilic" : "mizrak", vur: 0.15 })); } }
  // toplar: fitil, alev, geri tepme, duman
  SAVK.forEach(([X, Z, no], i) => { const y = yerY(Z), m = mt(Z), u = ates(d, no), s = m * 2.1, tep = u < 0.09 ? u / 0.09 : u < 1.5 ? 1 - yumusak((u - 0.09) / 1.4) : 0, x = X - tep * s * 0.16; dongu(c, "rystp" + i, 1, 0, x, y, [s * 0.8, s * 0.8, s * 0.9, s * 0.2], g => topCiz(g, 0, 0, s, 1, { gulle: false })); namlu(c, x + s * 0.62, y - s * 0.4, s * 0.42, u); topDumani(c, x + s * 0.62, y - s * 0.4, s * 0.62, u, 1, { no: i * 40, rgb: "246,206,166" });
    const fit = u > 3.9 ? arasi(u, 3.9, 4.5) : u < 0.5 ? 1 - u / 0.5 : 0, px = X - s * 0.72, py = y + 5; person(c, px, py, m * 1.78, { act: "stand", t: d + i, dir: 1, robe: i ? "#2f5a4a" : "#3c4f78", trim: "#d8b46a", hat: "bork", salvar: "#d8ccb0", beard: null, biyik: "#2a1a10", sade: true, seed: 5 + i, armTo: [orta(0.16, 0.29, fit), orta(-0.5, -0.56, fit)], yav: "rystop" + i }); cizgi(c, "#4a2a16", m * 0.03, [px + orta(0.16, 0.29, fit) * m * 1.78, py - orta(0.5, 0.56, fit) * m * 1.78], [px + orta(0.34, 0.5, fit) * m * 1.78, py - orta(0.62, 0.44, fit) * m * 1.78]); isik(c, px + orta(0.34, 0.5, fit) * m * 1.78, py - orta(0.62, 0.44, fit) * m * 1.78, 9, "255,170,80", 0.9); });
  // ok yağmuru: karşı safa kavisle iner
  for (let v = 0; v < 2; v++) { const k = (d * 0.42 + v * 0.5) % 1; c.strokeStyle = "rgba(40,12,16,.8)"; c.lineWidth = 1.7; c.beginPath(); for (let i = 0; i < 16; i++) { const q = k01(k * 1.1 - rs(i + v * 30) * 0.1), x = orta(500, 930, q) + (rs(i * 3) - 0.5) * 130, y = 330 - Math.sin(q * Math.PI) * 170 + (rs(i * 5) - 0.5) * 42, a = Math.atan2(-Math.cos(q * Math.PI) * 534, 430); if (q > 0 && q < 1) { c.moveTo(x - Math.cos(a) * 12, y - Math.sin(a) * 12); c.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); } } c.stroke(); }
  tabaka(c, "savas2", g => { c.lineJoin = "round"; const gr = g.createLinearGradient(0, 380, 0, 800); gr.addColorStop(0, "rgba(255,150,80,.0)"); gr.addColorStop(0.1, "rgba(255,160,90,.16)"); gr.addColorStop(0.3, "rgba(255,150,80,0)"); g.fillStyle = gr; g.fillRect(0, 380, 1200, 420); });
  // sancaktar ve sen
  sancakCiz(c, 388, 648, 552, d, "#b0222e", { en: 0.47 }); oval(c, "rgba(24,6,10,.4)", 311, 652, 74, 11); person(c, 309, 650, 298, { act: "stand", t: d, dir: 1, robe: "#2c4f7c", trim: "#e0b85a", inner: "#efe3c8", sash: "#a8242e", hat: "bork", salvar: "#d8ccb0", beard: null, biyik: "#22140c", sade: true, seed: 4, armTo: [0.248, -0.62], backTo: [-0.04, -0.5], frontPose: "fist", yav: "rysnc" });
  const X = 476, Y = 654, s = 312, el = [0.25, -0.93 - Math.sin(d * 1.3) * 0.012], a = -1.14 + Math.sin(d * 1.3) * 0.06; oval(c, "rgba(24,6,10,.45)", X + 12, Y + 4, 84, 12); kilic(c, X + el[0] * s, Y + el[1] * s, a, s * 0.64); person(c, X, Y, s, { ...ben(), act: "stand", t: d, dir: 1, armTo: el, backTo: [-0.05, -0.5], frontPose: "fist", expr: "sogukkanli", look: 0.5 });
  const q = (d * 0.22) % 1; if (q < 0.3) { const u = q / 0.3, L = s * 0.64; isik(c, X + el[0] * s + Math.cos(a - 0.1) * L * u, Y + el[1] * s + Math.sin(a - 0.1) * L * u, 26, "255,244,214", 0.85 * Math.sin(u * Math.PI)); }   // kılıçtan ışık geçer
  for (let i = 0; i < 26; i++) { const k = (d * 0.09 + rs(i + 70)) % 1; oval(c, `rgba(255,${150 + 80 * rs(i)},90,${0.8 * Math.sin(k * Math.PI)})`, rs(i + 90) * 1200 + Math.sin(d + i) * 16 + k * 60, 760 - k * 560, 1.3 + rs(i) * 1.7, 1.3 + rs(i) * 1.7); }
  c.restore();
}, son: (c, w, h) => perde(c, w, h, "34,4,10", 0.46) };

// ============================================================ kadırgalar: şafak, aynı anda suya giren kürekler; sen geminin burnundasın
const DNU = 372, KURE = [0, 1, 2, 3, 4, 5, 6, 7], KBAS = i => [40 + i * 62, 598 - i * 2.4], SUH = x => 690 - 6 * Math.sin(x * 0.006 + 0.8);   // ufuk · küreklerin ıskarmoz yeri · bordadaki su kesimi
const kur = (d, hiz = 1.75) => { const a = d * hiz; return { ileri: Math.cos(a), suda: k01(-Math.sin(a) * 2.4), kalk: Math.max(0, Math.sin(a)) }; };
function denizDur(c) {
  kut(c, dusey(c, 0, DNU, "#2b3a68", [0.3, "#6a5a8a"], [0.62, "#d28a86"], [0.86, "#f7bd86"], [1, "#ffdc9e"]), 0, 0, 1200, DNU + 4); yildizlar(c, 3, 40, 0, 0, 1200, 130, 0.5, 3);
  isik(c, 800, 352, 420, "255,214,140", 0.55); for (const [x, y, w, h, a, t] of [[250, 96, 560, 44, 0.75, 2], [900, 74, 520, 40, 0.7, 5], [560, 170, 460, 32, 0.75, 8], [1060, 190, 340, 30, 0.8, 11], [130, 226, 330, 26, 0.7, 14], [760, 250, 420, 20, 0.8, 17], [420, 296, 300, 13, 0.7, 20]]) aksamBulut(c, x, y, w, h, "#6a5a86", "#ffc294", a, t);
  // uzak kıyı: pus içinde iki kat sırt, burunda bir fener kulesi
  sirt(c, x => DNU - 62 * Math.exp(-Math.pow((x - 60) / 210, 2)) - 30 * Math.exp(-Math.pow((x - 300) / 120, 2)) - 3 * Math.sin(x * 0.05), 0, 470, DNU + 1, dusey(c, 300, DNU, "#8a7090", "#c89a98")); sirt(c, x => DNU - 30 * Math.exp(-Math.pow((x - 130) / 170, 2)) - 2 * Math.sin(x * 0.09), 0, 400, DNU + 1, dusey(c, 336, DNU, "#6a5878", "#97788a")); sirt(c, x => DNU - 24 * Math.exp(-Math.pow((x - 1180) / 130, 2)), 960, 1200, DNU + 1, "#b08c98");
  kut(c, "#5a4a68", 268, DNU - 50, 11, 40); kut(c, "#5a4a68", 265, DNU - 54, 17, 5); oval(c, "#ffe0a0", 273.5, DNU - 59, 3.4, 4.4); cokgen(c, "#5a4a68", [[266, DNU - 62], [281, DNU - 62], [273.5, DNU - 71]]); isik(c, 273, DNU - 59, 26, "255,220,140", 0.7);
  // deniz: ufukta göğün rengi, yakında koyu lacivert
  kut(c, dusey(c, DNU, 800, "#e0a892", [0.06, "#a8849a"], [0.2, "#5a6a94"], [0.5, "#2f4a78"], [1, "#16284c"]), 0, DNU, 1200, 430); kut(c, "rgba(255,232,190,.5)", 0, DNU - 1, 1200, 2);
  for (let i = 0; i < 620; i++) { const u = Math.pow(rs(i * 3), 1.7), y = DNU + 4 + u * 424, L = 7 + u * 74, x = rs(i * 7) * 1240 - 20, k = i % 4; c.fillStyle = k === 0 ? `rgba(255,214,176,${0.24 - u * 0.13})` : k === 1 ? `rgba(12,24,52,${0.14 + u * 0.14})` : k === 2 ? `rgba(150,176,214,${0.16 - u * 0.05})` : `rgba(28,48,88,${0.2})`; c.beginPath(); c.moveTo(x - L, y); c.quadraticCurveTo(x, y - 1.2 - u * 5, x + L, y); c.quadraticCurveTo(x, y + 0.5 + u * 1.6, x - L, y); c.fill(); }
}
function pruvaDur(c) {   // yakın kadırganın baş tarafı: bordası, küpeştesi, yaldızlı pruvası
  const G = "#7c4b2a", bord = () => { c.beginPath(); c.moveTo(-10, 606); c.bezierCurveTo(200, 604, 430, 596, 560, 572); c.bezierCurveTo(610, 562, 650, 546, 684, 522); c.lineTo(716, 522); c.bezierCurveTo(700, 590, 650, 664, 560, 700); c.bezierCurveTo(430, 738, 200, 752, -10, 756); c.closePath(); };
  c.fillStyle = dusey(c, 540, 612, "#2c160c", "#4a2814"); c.beginPath(); c.moveTo(-10, 568); c.bezierCurveTo(200, 568, 420, 564, 548, 547); c.bezierCurveTo(606, 538, 650, 522, 692, 500); c.lineTo(700, 530); c.lineTo(560, 590); c.lineTo(-10, 616); c.fill();   // küpeştenin ardı: parmaklık arasından görünen iç borda
  cokgen(c, yatay(c, 640, 940, "#5a3218", [0.5, "#8a5a32"], [1, "#c08a4a"]), [[640, 604], [916, 552], [924, 560], [660, 640]]); cokgen(c, "rgba(255,220,160,.3)", [[650, 606], [914, 554], [915, 557], [652, 612]]); cokgen(c, dusey(c, 546, 566, "#f6dc92", "#a8742a"), [[890, 556], [938, 544], [946, 552], [936, 566], [898, 566]]);   // mahmuz
  c.fillStyle = dusey(c, 540, 756, acik(G, 0.2), [0.35, G], [1, koyu(G, 0.6)]); bord(); c.fill(); c.save(); bord(); c.clip();
  for (let i = 1; i < 8; i++) { const u = i / 8; c.strokeStyle = "rgba(40,18,8,.55)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, 606 + u * 150); c.bezierCurveTo(200, 604 + u * 148, 430, 596 + u * 142, 560, 572 + u * 128); c.bezierCurveTo(610, 562 + u * 100, 650, 546 + u * 60, 712, 520 + u * 20); c.stroke(); c.strokeStyle = "rgba(255,206,150,.16)"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10, 609 + u * 150); c.bezierCurveTo(200, 607 + u * 148, 430, 599 + u * 142, 560, 575 + u * 128); c.stroke(); }
  for (let i = 0; i < 40; i++) oval(c, "rgba(30,12,6,.5)", 10 + rs(i) * 560, 624 + rs(i * 3) * 100, 1.8); kut(c, dusey(c, 640, 700, "rgba(10,18,40,0)", "rgba(10,18,40,.55)"), -10, 640, 740, 120); c.restore();
  c.globalCompositeOperation = "destination-out"; c.beginPath(); c.moveTo(-10, 800); for (let x = -10; x <= 800; x += 20) c.lineTo(x, SUH(x)); c.lineTo(800, 800); c.fill(); c.globalCompositeOperation = "source-over";   // su kesiminin altı denizde kalır
  // kızıl kuşak ve yaldızlı kıvrımlar
  c.lineCap = "butt"; for (const [r, w, k] of [["#8a1f2b", 20, 15], ["#d8a83e", 3, 3.5], ["#d8a83e", 3, 27]]) { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.moveTo(-10, 606 + k); c.bezierCurveTo(200, 604 + k, 430, 596 + k, 560, 572 + k); c.bezierCurveTo(610, 562 + k, 650, 546 + k, 692, 522 + k * 0.9); c.stroke(); } c.lineCap = "round";
  for (let i = 0; i < 9; i++) { const x = 300 + i * 36, y = 603 - Math.pow(i / 8, 2) * 24 + 14.5; c.strokeStyle = "#f0cf7c"; c.lineWidth = 2.2; c.beginPath(); c.arc(x, y, 5.5, 0.4, 5.2); c.stroke(); oval(c, "#f0cf7c", x + 9, y - 1, 2.2); }
  c.strokeStyle = "#e6b84e"; c.lineWidth = 5; c.beginPath(); c.moveTo(600, 606); c.bezierCurveTo(650, 592, 676, 566, 690, 534); c.bezierCurveTo(700, 506, 734, 500, 738, 524); c.bezierCurveTo(740, 542, 718, 544, 716, 530); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(620, 622); c.bezierCurveTo(668, 606, 694, 580, 704, 552); c.stroke();
  // ıskarmoz kirişi ve oturaklar; küpeşte
  kut(c, dusey(c, 592, 604, "#b07a46", "#6a3e20"), -10, 592, 590, 12); for (const i of KURE) { const [x, y] = KBAS(i); kut(c, "#4a2814", x - 4, y - 24, 8, 20); }
  c.fillStyle = dusey(c, 500, 590, "#9a6638", "#6a3e20"); c.beginPath(); c.moveTo(-10, 560); c.bezierCurveTo(200, 560, 420, 556, 548, 540); c.bezierCurveTo(606, 532, 650, 516, 690, 496); c.lineTo(700, 504); c.bezierCurveTo(656, 528, 610, 546, 552, 554); c.bezierCurveTo(420, 570, 200, 574, -10, 574); c.closePath(); c.fill(); c.strokeStyle = "rgba(255,216,160,.4)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, 561); c.bezierCurveTo(200, 561, 420, 557, 548, 541); c.bezierCurveTo(606, 533, 650, 517, 690, 497); c.stroke();
  for (let i = 0; i < 12; i++) { const x = 12 + i * 52, y = 571 - Math.pow(i / 11, 3) * 22; kut(c, yatay(c, x - 4, x + 4, "#b8824a", "#5e3619"), x - 4, y, 8, 26); }
}
function marti(c, x, y, s, t, dir = 1) {   // beyaz gövde, kül rengi kanat, siyah uç; kanat çırpar, sonra süzülür
  const suz = 0.5 + 0.5 * Math.sin(t * 0.6), f = 0.42 + Math.sin(t * 6.2) * 0.62 * (1 - suz * 0.86), K = (r, L) => { c.fillStyle = r; c.beginPath(); c.moveTo(...L[0]); c.quadraticCurveTo(...L[1], ...L[2]); c.quadraticCurveTo(...L[3], ...L[4]); c.quadraticCurveTo(...L[5], ...L[6]); c.fill(); };
  c.save(); c.translate(x, y); c.scale(dir * s, s); K("#aab4c2", [[0.2, -0.03], [0.3, -0.3 * f], [0.34, -0.5 * f], [0.3, -0.76 * f], [0.1, -0.98 * f], [0.14, -0.4 * f], [-0.02, -0.02]]); cokgen(c, "#2c3440", [[0.1, -0.98 * f], [0.3, -0.72 * f], [0.2, -0.64 * f]]);
  c.fillStyle = dusey(c, -0.1, 0.12, "#ffffff", "#c8d0dc"); c.beginPath(); c.moveTo(0.4, 0); c.bezierCurveTo(0.34, -0.1, 0.18, -0.09, 0.02, -0.07); c.quadraticCurveTo(-0.26, -0.03, -0.5, 0.0); c.lineTo(-0.48, 0.06); c.quadraticCurveTo(-0.16, 0.13, 0.12, 0.1); c.quadraticCurveTo(0.34, 0.07, 0.4, 0); c.fill();
  K("#e4e8ee", [[0.16, -0.02], [0.06, -0.34 * f], [-0.1, -0.56 * f], [-0.3, -0.8 * f], [-0.56, -0.86 * f], [-0.28, -0.42 * f], [-0.16, 0.02]]); cokgen(c, "#2c3440", [[-0.56, -0.86 * f], [-0.26, -0.72 * f], [-0.33, -0.6 * f]]); cokgen(c, "#e0a030", [[0.39, -0.02], [0.49, 0.015], [0.38, 0.03]]); oval(c, "#1a1a20", 0.31, -0.02, 0.016); c.restore();
}
// kürekçi: kıça döner, kürekle birlikte öne uzanıp geriye yaslanır
const KUREK = [{ skin: "#c98f62", robe: "#a89a78", hatColor: "#a8323a" }, { skin: "#a87048", robe: "#7a8a9a", hatColor: "#e8dcc0" }, { skin: "#b87c52", robe: "#9a7a5a", hatColor: "#a8323a" }];
const kurekci = (c, i, u) => { const e = Math.cos(u * TAU), s = 172; c.save(); c.rotate(-e * 0.17); person(c, 0, 0, s, { act: "stand", t: 2, dir: -1, ...KUREK[i % 3], trim: "#c9b68a", inner: "#efe3c8", hat: "takke", beard: null, biyik: "#22140c", sade: true, seed: i * 3, armTo: [0.25 + e * 0.05, -0.56], backTo: [0.2 + e * 0.05, -0.57], frontPose: "fist", backPose: "fist", kare: 1 }); c.restore(); };
DUS.deniz = { K: (w, h, d) => kam(w, h, 508, 410, 752, 1.02 + Math.min(d, 24) * 0.003, 1.1, 704), dur: denizDur, canli(c, D, f, d) {
  const gun = k01(d / 22), gx = f.vw > 560 ? Math.min(800, f.x + f.vw - 74) : 800, gy = DNU + 14 - gun * 46, yal = Math.sin(d * 0.95) * 5; c.save(); c.beginPath(); c.rect(0, 0, 1200, DNU); c.clip(); isik(c, gx, gy, 190, "255,226,160", 0.7); oval(c, "#fff0c2", gx, gy, 32, 32); c.restore();
  for (let i = 0; i < 26; i++) { const u = Math.pow(i / 26, 1.4), y = DNU + 3 + u * 330, e = (12 + u * 92) * (0.55 + 0.45 * Math.sin(d * 2.1 + i * 1.9)), x = gx + Math.sin(d * 1.4 + i * 2.3) * (4 + u * 26); oval(c, `rgba(255,226,166,${0.62 - u * 0.5})`, x, y, e, 1.1 + u * 3.4); }   // güneşin sudaki yolu
  // donanma: uzaktakiler pusta
  for (const [x, y, s, v, a] of [[462, 386, 34, 2, 0.6], [1010, 389, 48, 3, 0.68], [896, 388, 40, 2.4, 0.6], [1104, 410, 104, 5, 0.94]]) { c.globalAlpha = a; kadirga(c, x + d * v * 0.55, y, s, d * 0.72 + x, 1, {}); c.globalAlpha = 1; }
  for (let i = 0; i < 40; i++) { const u = 0.1 + rs(i) * 0.9, y = DNU + 20 + u * 400, x = wrap(rs(i * 3) * 1400 - d * (18 + u * 92), -120, 1320), L = 14 + u * 62; c.strokeStyle = `rgba(226,236,250,${0.1 + 0.2 * Math.abs(Math.sin(d * 0.8 + i))})`; c.lineWidth = 0.8 + u * 1.8; c.beginPath(); c.moveTo(x - L, y); c.quadraticCurveTo(x, y - 2 - u * 7, x + L, y); c.stroke(); }
  c.save(); c.translate(500, 640); c.rotate(Math.sin(d * 0.8) * 0.007); c.translate(-500, -640 + yal);
  // yelkenin eteği ve çarmıh ipleri
  const ru = Math.sin(d * 1.1) * 9; cizgi(c, "#5a3820", 13, [-20, 40], [470, 470]); c.fillStyle = yatay(c, -20, 480, "#cdb98c", [0.35, "#fbf2da"], [0.75, "#e9dabb"], [1, "#c9b488"]); c.beginPath(); c.moveTo(-20, 52); c.lineTo(462, 468); c.quadraticCurveTo(260 + ru * 1.6, 470 + ru, -20, 524); c.closePath(); c.fill(); c.save(); c.clip(); for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(168,36,46,.72)"; c.beginPath(); c.moveTo(-60 + i * 92, 0); c.quadraticCurveTo(-34 + i * 96 + ru, 300, -70 + i * 96, 560); c.lineTo(-44 + i * 96, 560); c.quadraticCurveTo(-4 + i * 96 + ru, 300, -30 + i * 92, 0); c.fill(); } c.restore(); c.strokeStyle = "rgba(110,80,44,.8)"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(462, 468); c.quadraticCurveTo(260 + ru * 1.6, 470 + ru, -20, 524); c.stroke();
  cizgi(c, "#6a4a2a", 3, [470, 470], [640, 536]);
  // kürekçiler küpeştenin ardında birlikte eğilir
  const q = kur(d), fz = d * 1.75 / TAU; for (const i of KURE) { if (i > 6) continue; const [x] = KBAS(i); dongu(c, "rykur" + (i % 3), 14, fz, x + 30, 640, [70, 200, 70, 20], (g, u) => kurekci(g, i % 3, u)); }
  const px = 598, py = 549, s = 250; person(c, px, py, s, { ...ben(), act: "stand", t: d, dir: 1, armTo: [0.31, -0.745], backTo: [-0.04, -0.5], frontPose: "rest", look: 0.6, expr: "sakin" });
  tabaka(c, "deniz2", pruvaDur);
  const PAL = i => { const [x, y] = KBAS(i); return [x - 92 + q.ileri * 44, 734 - q.kalk * 46 - i * 1.5, x, y]; };
  for (const i of KURE) { const [X, Y, x, y] = PAL(i); cizgi(c, "rgba(30,12,6,.4)", 9, [x + 3, y - 4], [X + 4, Y + 1]); cizgi(c, "#c79a5c", 7.4, [x + 5, y - 15], [X, Y]); cizgi(c, "#a87a44", 15, [X + (x - X) * 0.24, Y + (y - Y) * 0.24], [X, Y]); cizgi(c, "rgba(255,236,196,.5)", 2, [x + 2, y - 12], [X - 2, Y - 2]); kut(c, "#3a1e10", x - 5, y - 16, 10, 5); }
  c.restore();
  // suya giren palaların köpüğü; bordada ve pruvada yarılan su
  for (const i of KURE) { const [X] = PAL(i), Y = 738 - i * 1.5; if (q.suda > 0.05) { oval(c, `rgba(236,246,255,${0.55 * q.suda})`, X, Y, 27, 6); oval(c, `rgba(60,96,150,${0.5 * q.suda})`, X, Y + 0.6, 15, 3); for (let j = 0; j < 5; j++) oval(c, `rgba(255,255,255,${0.75 * q.suda})`, X - 18 + j * 9 + rs(i * 5 + j) * 7, Y - 4 - rs(i + j * 3) * 16 * q.suda, 1.4 + rs(j) * 1.4); } }
  c.strokeStyle = "rgba(240,248,255,.6)"; c.lineWidth = 3; c.beginPath(); for (let x = -10; x <= 648; x += 14) c.lineTo(x, SUH(x) + yal + Math.sin(x * 0.05 + d * 3) * 2.4); c.stroke(); c.strokeStyle = "rgba(220,236,252,.3)"; c.lineWidth = 2; c.beginPath(); for (let x = -10; x <= 690; x += 14) c.lineTo(x, SUH(x) + 11 + yal + Math.sin(x * 0.04 - d * 2.4) * 3); c.stroke();
  const kp = 0.5 + 0.5 * Math.sin(d * 1.7), bx = 634, by = 686 + yal; for (let j = 0; j < 4; j++) { const e = 1 - j * 0.2; c.strokeStyle = `rgba(244,250,255,${0.66 - j * 0.14})`; c.lineWidth = 9 - j * 2; c.beginPath(); c.moveTo(bx + 46 * e + kp * 8, by + 10 + j * 6); c.bezierCurveTo(bx + 20 * e, by - 12 - kp * 6 + j * 6, bx - 30, by - 2 + j * 7, bx - 96 - j * 44, by + 16 + j * 9); c.stroke(); }
  for (let i = 0; i < 14; i++) { const u = (d * 0.9 + i / 14) % 1; oval(c, `rgba(255,255,255,${0.85 * (1 - u)})`, bx + 40 - u * 110 + rs(i) * 30, by + 4 - Math.sin(u * Math.PI) * (14 + rs(i * 3) * 30) + u * 16, 2.8 * (1 - u * 0.5)); }
  for (let i = 0; i < 5; i++) { const a = d * 0.24 + i * 1.3, x = [440, 700, 560, 880, 300][i] + Math.cos(a) * 70, y = [250, 262, 176, 236, 130][i] + Math.sin(a * 1.3) * 22; marti(c, x, y, [50, 42, 40, 30, 30][i], d + i * 1.1, Math.sin(a) < 0 ? 1 : -1); }
}, son: (c, w, h) => perde(c, w, h, "14,12,40", 0.5) };

// ---------- akan şeritler: kameranın yanından geçen manzara. Her şerit P birimde bir yinelenir, bir kez boyanır; uzak olan yavaş kayar
const SER = new Map();
export const tonla = (v, renk) => { const k = document.createElement("canvas"); k.width = v.width; k.height = v.height; k.getContext("2d").drawImage(v, 0, 0); const g = v.getContext("2d"); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.fillStyle = typeof renk === "function" ? renk(g, v.height) : renk; g.fillRect(0, 0, v.width, v.height); g.globalCompositeOperation = "destination-in"; g.drawImage(k, 0, 0); g.restore(); k.width = 0; };
function seritTuval(c, ad, P, y0, y1, ciz, ton, son) {
  const m = c.getTransform(), q = Math.min(2.2, Math.hypot(m.a, m.b)), an = ad + "|" + q.toFixed(4); let v = SER.get(an);
  if (!v) { v = document.createElement("canvas"); v.width = Math.round(P * q); v.height = Math.round((y1 - y0) * q); const g = v.getContext("2d"); g.scale(v.width / P, v.height / (y1 - y0)); g.translate(0, -y0); g.lineJoin = g.lineCap = "round"; ciz(g); if (ton) tonla(v, ton); if (son) son(g); SER.set(an, v); }
  return v;
}
function serit(c, f, ad, P, y0, y1, yol, ciz, ton, son) {
  const v = seritTuval(c, ad, P, y0, y1, ciz, ton, son), m = c.getTransform(), W = v.width, X0 = Math.round((wrap(-yol, -P, 0) + 0) * m.a + m.e), Y0 = Math.round(y0 * m.d + m.f), b = (f.x - 4) * m.a + m.e, e = (f.x + f.vw + 4) * m.a + m.e; c.setTransform(1, 0, 0, 1, 0, 0);
  for (let X = X0; X < e; X += W) if (X + W > b) { const a = Math.max(0, Math.floor(b - X)), w = Math.min(W, Math.ceil(e - X)) - a; if (w > 0) c.drawImage(v, a, 0, w, v.height, X + a, Y0, w, v.height); } c.setTransform(m);
}
const uclu = (P, f) => { for (const k of [-P, 0, P]) f(k); };                          // dikişten geçen şekil iki uca da çizilir
const dalga = (P, L) => x => L.reduce((a, [g, n, e]) => a + g * Math.sin(x / P * TAU * n + e), 0);   // iki ucu birleşen engebe

// ============================================================ gece atlısı: ay ışığında yol, uyuyan köyler; meşalenin ışığı yere ve çalılara düşer; sonra ufukta kubbeli bir şehir
const UT = { uzak: "#4a5c98", koy: "#3d4c86", kir: "#39477c", yol: "#3c4674", on: "#1c2342" };
function ulakGok(c, f) {
  kut(c, dusey(c, 0, 520, "#050a20", [0.45, "#101d4c"], [0.8, "#2c3f78"], [1, "#55639a"]), 0, 0, 1200, 800); c.save(); c.translate(520, 190); c.rotate(-0.34); for (let i = 0; i < 90; i++) isik(c, (rs(i) - 0.5) * 1500, (rs(i + 80) - 0.5) * (rs(i + 5) * 150), 44 + rs(i + 9) * 70, i % 3 ? "140,156,220" : "200,170,210", 0.05); for (let i = 0; i < 520; i++) oval(c, `rgba(226,232,255,${0.16 + rs(i + 40) * 0.4})`, (rs(i + 11) - 0.5) * 1500, (rs(i + 300) + rs(i + 720) - 1) * 130, 0.6 + rs(i + 2) * 0.7); c.restore();
  yildizlar(c, 5, 170, 0, 0, 1200, 400, 0.9, 9); const dik = f.vw < 480; c.save(); c.translate(f.x + f.vw * (dik ? 0.84 : 0.2), dik ? 200 : f.y + 104); dolunay(c); c.restore();
}
export const dolunay = c => { isik(c, 0, 0, 300, "190,208,255", 0.42); isik(c, 0, 0, 96, "226,234,255", 0.5); oval(c, "#f2f4fa", 0, 0, 43, 43); for (const [x, y, a, b] of [[-14, -12, 11, 9], [14, 10, 14, 10], [4, -20, 7, 5], [-16, 14, 6, 5], [22, -10, 5, 4]]) oval(c, "rgba(168,182,212,.3)", x, y, a, b); for (const [x, y, a, b] of [[-10, -6, 18, 12], [12, 14, 20, 13], [6, -14, 13, 8]]) oval(c, "rgba(168,182,212,.16)", x, y, a, b); };
const UZF = dalga(1600, [[16, 2, 0.4], [10, 5, 1.7], [5, 11, 0.9]]), ORF = dalga(1500, [[9, 2, 1.1], [5, 5, 2.6]]);
function ulakUzak(c) { const r = dusey(c, 396, 530, "#6f83a6", "#93a5c0"); c.fillStyle = r; c.beginPath(); c.moveTo(0, 540); for (let x = 0; x <= 1600; x += 8) c.lineTo(x, 438 - UZF(x) - 22 * Math.pow(Math.max(0, Math.sin(x / 1600 * TAU * 3 + 1)), 3)); c.lineTo(1600, 540); c.fill(); c.strokeStyle = "rgba(226,236,255,.4)"; c.lineWidth = 1.6; c.beginPath(); for (let x = 0; x <= 1600; x += 8) c.lineTo(x, 438 - UZF(x) - 22 * Math.pow(Math.max(0, Math.sin(x / 1600 * TAU * 3 + 1)), 3)); c.stroke(); }
const KYLER = [[150, 1, 4], [620, 0, 9], [1080, 1, 15]];
function ulakKoy(c) {   // tepelerin eteğinde uyuyan köyler, selviler, tarlalar
  c.fillStyle = dusey(c, 470, 590, "#7d8f6a", "#5f7450"); c.beginPath(); c.moveTo(0, 600); for (let x = 0; x <= 1500; x += 6) c.lineTo(x, 500 - ORF(x)); c.lineTo(1500, 600); c.fill();
  for (let i = 0; i < 26; i++) { const x = rs(i * 3) * 1500, y = 512 - ORF(x) + rs(i * 7) * 50; uclu(1500, k => cokgen(c, ["rgba(190,170,100,.35)", "rgba(70,96,60,.4)", "rgba(160,130,90,.3)"][i % 3], [[x + k - 46, y], [x + k + 30, y - 5], [x + k + 62, y + 9], [x + k - 26, y + 14]])); }
  for (const [x, cm, t] of KYLER) koy(c, "yaz", x, 528 - ORF(x), 40, { n: 6, en: 6, cami: !!cm, cx: -0.4, toh: t }); for (let i = 0; i < 20; i++) { const x = rs(i * 11 + 2) * 1500, h = 44 + rs(i) * 30, y = 536 - ORF(x) + rs(i * 5) * 26; uclu(1500, k => (i % 3 ? M.selvi(c, x + k, y, h, "", i) : M.agac(c, x + k, y, h * 0.86, "", i))); }
}
const kulube = (c, x, y, k, i) => { ev(c, x, y, k * 5.4, k * 4.6, { tip: i % 2 ? 4 : 0, toh: i }); };
function ulakKir(c) {   // yolun ötesi: kavak sırası, çit, harman yığınları, çeşme
  c.fillStyle = dusey(c, 560, 660, "#7f8c56", "#68743e"); c.beginPath(); c.moveTo(0, 670); const f = dalga(1900, [[5, 3, 0.3], [3, 7, 1.4]]); for (let x = 0; x <= 1900; x += 10) c.lineTo(x, 584 - f(x)); c.lineTo(1900, 670); c.fill();
  for (let i = 0; i < 7; i++) kavak(c, 110 + i * 46 + rs(i) * 12, 600, 176 + rs(i * 3) * 54, "", i * 7); demet(c, 640, 612, 44); demet(c, 704, 616, 50); demet(c, 768, 611, 42); kulube(c, 980, 606, 21, 8); M.agac(c, 1150, 612, 150, "", 5); for (let i = 0; i < 4; i++) kavak(c, 1390 + i * 52, 602, 190 + rs(i * 5) * 40, "", i * 9 + 3); M.selvi(c, 1690, 610, 150, "", 4); M.selvi(c, 1738, 612, 128, "", 9);
  for (let i = 0; i < 30; i++) { const x = 20 + i * 64; if (x > 930 && x < 1130) continue; cizgi(c, "#6a4c2e", 5, [x, 632], [x + 2, 598]); } c.strokeStyle = "#7d5c38"; c.lineWidth = 3.4; for (const v of [606, 620]) for (const [a, b] of [[0, 918], [1150, 1900]]) { c.beginPath(); for (let x = a; x <= b; x += 32) c.lineTo(x, v + Math.sin(x * 0.07) * 2); c.stroke(); }
  for (let i = 0; i < 120; i++) { const x = rs(i * 7) * 1900, y = 608 + rs(i * 3) * 52; ot(c, x, y, 13 + rs(i) * 12, i % 3 ? "#5f7038" : "#a3a05a", i); }
}
function ulakYol(c) {   // toprak yol: teker izleri, taşlar
  kut(c, dusey(c, 640, 760, "#a58d68", [0.5, "#b89c72"], [1, "#8a7350"]), 0, 642, 1400, 130); c.fillStyle = "#6e7a44"; c.beginPath(); c.moveTo(0, 634); for (let x = 0; x <= 1400; x += 10) c.lineTo(x, 648 + 4 * Math.sin(x / 1400 * TAU * 9) + 3 * Math.sin(x / 1400 * TAU * 23 + 1)); c.lineTo(1400, 634); c.fill();
  for (const [y, w] of [[676, 7], [716, 9]]) { c.strokeStyle = "rgba(70,46,24,.4)"; c.lineWidth = w; c.beginPath(); for (let x = 0; x <= 1400; x += 14) c.lineTo(x, y + 2.4 * Math.sin(x / 1400 * TAU * 6 + y)); c.stroke(); c.strokeStyle = "rgba(255,232,190,.3)"; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= 1400; x += 14) c.lineTo(x, y + w * 0.6 + 2.4 * Math.sin(x / 1400 * TAU * 6 + y)); c.stroke(); }
  for (let i = 0; i < 110; i++) { const x = 8 + rs(i * 3) * 1384, y = 660 + rs(i * 7) * 96, r = 1.6 + rs(i) * 4.4; oval(c, "rgba(50,32,16,.4)", x + r * 0.4, y + r * 0.4, r * 1.2, r * 0.6); oval(c, ["#b9ad9a", "#9a8c78", "#cabfa8"][i % 3], x, y, r, r * 0.66); } for (let i = 0; i < 12; i++) { const x = rs(i * 13) * 1400, y = 690 + rs(i * 5) * 54; uclu(1400, k => oval(c, "rgba(90,62,34,.16)", x + k, y, 60 + rs(i) * 60, 7)); }
}
function ulakOn(c) { c.fillStyle = "#56602e"; c.beginPath(); c.moveTo(0, 810); for (let x = 0; x <= 1700; x += 10) c.lineTo(x, 762 + 8 * Math.sin(x / 1700 * TAU * 4) + 5 * Math.sin(x / 1700 * TAU * 11 + 2)); c.lineTo(1700, 810); c.fill(); for (let i = 0; i < 130; i++) { const x = 20 + rs(i * 3) * 1660; ot(c, x, 774 + rs(i * 5) * 24, 34 + rs(i) * 46, i % 3 ? "#5c6a30" : "#9a9450", i); } for (let i = 0; i < 6; i++) { const x = 140 + i * 280 + rs(i) * 90; for (let j = 0; j < 26; j++) { const a = rs(i * 9 + j) * TAU, r = rs(j * 3 + i) ; oval(c, ["#3f4f26", "#566a30", "#74853e"][j % 3], x + Math.cos(a) * 52 * r, 770 - Math.abs(Math.sin(a)) * 46 * r, 13, 9, a); } } }
function ulakSehir(c) {   // ufkun altın şehri: yamaç yamaç evler, ortada selatin camii, iki yanda küçükleri
  sirt(c, x => 470 - 66 * Math.exp(-Math.pow((x - 300) / 210, 2)) - 34 * Math.exp(-Math.pow((x - 560) / 110, 2)) - 30 * Math.exp(-Math.pow((x - 80) / 80, 2)), 0, 680, 500, dusey(c, 400, 500, "#8a9468", "#707a50"));
  const Y = x => 470 - 66 * Math.exp(-Math.pow((x - 300) / 210, 2)) - 34 * Math.exp(-Math.pow((x - 560) / 110, 2)) - 30 * Math.exp(-Math.pow((x - 80) / 80, 2)); selatin(c, 312, Y(312) + 14, 148, {}); cami(c, 560, Y(560) + 10, 74, { toh: 3 }); cami(c, 98, Y(98) + 10, 66, { toh: 7 });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { const x = 8 + i * 26 + rs(i * 3 + r * 7) * 12, y = Y(x) + 24 + r * 15; if (y > 500 || x > 664) continue; ev(c, x, y, 19 + rs(i) * 5, 15 + rs(i + r) * 4, { toh: i * 5 + r * 31 }); if (rs(i * 7 + r) > 0.84) M.selvi(c, x + 22, y, 30, "", i); }
}
const SEHCAM = g => { const Y = x => 470 - 66 * Math.exp(-Math.pow((x - 300) / 210, 2)); for (let i = 0; i < 90; i++) { const x = 12 + rs(i * 3) * 650, y = Math.min(496, Y(x) + 16 + rs(i * 7) * 56); isik(g, x, y, 7, "255,196,104", 0.5); kut(g, "#ffe2a0", x - 1, y - 1.5, 2, 3); } isik(g, 312, 380, 90, "255,214,140", 0.35); for (let i = -2; i < 3; i++) { kut(g, "#ffe6ac", 312 + i * 15 - 2, 372, 4, 8); isik(g, 312 + i * 15, 376, 12, "255,206,120", 0.5); } };
let ISK = null;   // meşalenin aydınlattığı yer, kendi küçük tuvalinde
DUS.ulak = { K: (w, h) => kam(w, h, 600, 430, 770), dur: ulakGok, canli(c, D, f, d) {
  const s = Math.max(176, Math.min(268, f.vw * 0.475, f.vh * 0.5)), dik = f.vw < 480, X = f.x + f.vw * (dik ? 0.5 : 0.44), hiz = 2.45 * s, yol = d * hiz + 300, Y = 716, seh = yumusak(k01((d - 11) / 8));
  for (let i = 0; i < 5; i++) { const x = wrap(rs(i) * 1700 - d * (3 + i), -300, 1400); c.globalAlpha = 0.34; pofBulut(c, x, 120 + i * 56, 260 + i * 34, 30); c.globalAlpha = 1; }
  serit(c, f, "ulUzak", 1600, 360, 540, yol * 0.018, ulakUzak, UT.uzak);
  if (seh > 0) { const sx = f.x + f.vw * (dik ? 0.5 : 0.7) - 320; c.save(); c.globalAlpha *= seh; isik(c, sx + 320, 440, 330, "255,206,130", 0.34); const v = seritTuval(c, "ulSehir", 680, 250, 502, ulakSehir, "#7d78b4", SEHCAM); c.drawImage(v, sx, 268, 680, 252); c.restore(); }
  serit(c, f, "ulKoy", 1500, 420, 600, yol * 0.12, ulakKoy, UT.koy, g => { for (const [x] of KYLER) for (const [a, b] of [[-58, 2], [26, -6], [70, 4]]) { const y = 528 - ORF(x) + b - 12; isik(g, x + a, y, 15, "255,190,96", 0.7); kut(g, "#ffdc96", x + a - 1.6, y - 2.4, 3.2, 4.8); } });
  c.fillStyle = dusey(c, 452, 600, "rgba(150,172,226,0)", [0.55, "rgba(150,172,226,.2)"], [1, "rgba(150,172,226,0)"]); c.fillRect(f.x - 2, 452, f.vw + 4, 148);
  serit(c, f, "ulKir", 1900, 370, 670, yol * 0.48, ulakKir, UT.kir); serit(c, f, "ulYol", 1400, 634, 772, yol, ulakYol, UT.yol);
  // meşale ışığı: aynı şeritlerin gündüz renkleri, ışığın çevresinde
  const mx = X + s * 0.3, my = Y - s * 1.16, fl = 0.94 + 0.06 * Math.sin(d * 11) * Math.sin(d * 7.3), R = s * 1.3, m = c.getTransform(), q = Math.hypot(m.a, m.b), B = Math.ceil(R * 2 * q), y0 = 400, BH = Math.ceil((772 - y0) * q), px = Math.round((mx - R) * q + m.e), py = Math.round(y0 * q + m.f); ISK ||= document.createElement("canvas"); if (ISK.width !== B || ISK.height !== BH) { ISK.width = B; ISK.height = BH; } const g = ISK.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, B, BH); g.setTransform(q, 0, 0, q, m.e - px, m.f - py); const F2 = { x: mx - R, vw: R * 2 };
  serit(g, F2, "ulKirG", 1900, 370, 670, yol * 0.48, ulakKir, "#ffc98a"); serit(g, F2, "ulYolG", 1400, 634, 772, yol, ulakYol, "#ffc98a"); g.globalCompositeOperation = "destination-in"; const gr = g.createRadialGradient(mx, my + s * 0.5, s * 0.1, mx, my + s * 0.5, R * fl); gr.addColorStop(0, "rgba(0,0,0,.86)"); gr.addColorStop(0.4, "rgba(0,0,0,.56)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(mx - R, y0, R * 2, 380); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ISK, px, py); c.setTransform(m);
  // toz ve at
  oval(c, "rgba(8,10,26,.46)", X + s * 0.05, Y + 3, s * 0.66, s * 0.05); for (let i = 0; i < 12; i++) { const u = (d * 1.3 + i / 12) % 1; pof(c, X - s * (0.38 + u * 1.2), Y - s * (0.04 + u * 0.13 + rs(i) * 0.05), s * (0.05 + u * 0.16), 0.34 * (1 - u), u < 0.3 ? "206,176,140" : "132,140,180"); }
  gallopHorse(c, X, Y - s * 0.21, s, d, { k: 0.82, ...siradan(8), coat: "#3a3034", mane: "#151014", tack: { eyer: { col: "#7a1f2b", trim: "#c9a24a", gold: 1 }, gogus: { metal: "#d8ac48", bead: "#2f6f92" } }, speed: 6, rider: { robe: "#2c4f7c", trim: "#c9a24a", inner: "#efe3c8", hat: "sarik", beard: null, biyik: "#2a1a10", sash: "#a8242e", cape: "#5a1a26", mesale: true, mektup: true } });
  c.save(); c.globalCompositeOperation = "lighter"; isik(c, mx, my, s * 0.9 * fl, "255,160,70", 0.24); c.restore();
  for (let i = 0; i < 9; i++) { const u = (d * 0.9 + i / 9) % 1; oval(c, `rgba(255,${180 + 50 * rs(i)},110,${1 - u})`, mx - u * s * 1.1 + Math.sin(i * 3 + d * 2) * 6, my - s * 0.05 - u * s * (0.1 + rs(i) * 0.3), 1.9 * (1 - u * 0.6)); }
  serit(c, f, "ulOn", 1700, 690, 810, yol * 1.7, ulakOn, UT.on);
}, son: (c, w, h) => perde(c, w, h, "2,4,18", 0.5) };
function pofBulut(c, x, y, w, h) { c.save(); c.translate(x, y); c.scale(w / h, 1); pof(c, 0, 0, h, 0.5, "120,140,200"); pof(c, h * 0.5, h * 0.16, h * 0.7, 0.4, "120,140,200"); c.restore(); }

// ============================================================ altın tarla: kendi atın, eyersiz, başaklar karnına değerek koşar; rüzgâr ekini dalgalandırır
// bir başak: eğik sap, iki yana dizili taneler, kılçıklar. h sapın boyu, e rüzgâra eğilmesi, R [koyu, orta, açık]
export function basak(c, x, y, h, e, R, toh, kalin = 1) {
  const tx = x + e, ty = y - h, L = h * 0.23 * (0.85 + rs(toh) * 0.3), a = Math.atan2(e * 0.9, h) + 0.2 + rs(toh * 3) * 0.5, sx = Math.sin(a), cy = -Math.cos(a), w = L * 0.2 * kalin; c.strokeStyle = R[0]; c.lineWidth = Math.max(0.7, h * 0.013 * kalin); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + e * 0.2, y - h * 0.6, tx, ty); c.stroke();
  c.strokeStyle = R[2]; c.lineWidth = Math.max(0.4, h * 0.0045); c.beginPath(); for (let i = 0; i < 6; i++) { const u = 0.3 + i * 0.12, q = i % 2 ? 1 : -1, X = tx + sx * L * u, Y = ty + cy * L * u; c.moveTo(X, Y); c.lineTo(X + sx * L * 0.85 + q * L * 0.26, Y + cy * L * 0.85 + q * 2); } c.stroke();
  const ek = Math.atan2(cy, sx); for (let i = 0; i < 11; i++) { const u = i / 10, q = i === 10 ? 0 : i % 2 ? 1 : -1, g = w * 0.5 * (1 - Math.pow(Math.abs(u - 0.4) * 1.5, 2)), X = tx + sx * L * u - cy * q * g, Y = ty + cy * L * u + sx * q * g; oval(c, i % 3 ? R[1] : i % 2 ? R[2] : kat(R[0], R[1], 0.5), X, Y, L * 0.105, w * 0.34, ek + q * 0.42); }
}
const EKIN = [["#9a6a22", "#c8922e", "#eac468"], ["#b07e2a", "#dcaa42", "#f6dc8c"], ["#8a5a1c", "#b88028", "#deb256"]];
function atGok(c, f) {
  kut(c, dusey(c, 0, 400, "#4f86b8", [0.42, "#9cc0cc"], [0.76, "#f2dcaa"], [1, "#ffdf9a"]), 0, 0, 1200, 800); for (const [x, y, w, h, a, t] of [[900, 128, 520, 54, 0.5, 2], [300, 176, 420, 40, 0.5, 6], [1080, 236, 360, 26, 0.5, 9], [560, 262, 420, 20, 0.5, 12], [120, 84, 360, 40, 0.42, 15], [620, 62, 380, 40, 0.4, 18]]) aksamBulut(c, x, y, w, h, "#e6ecee", "#fff2d2", a, t); c.save(); c.translate(f.x + f.vw * 0.78, f.vw < 480 ? 262 : Math.max(f.y + 72, 284)); gunes(c); c.restore();
}
const gunes = c => { isik(c, 0, 0, 330, "255,232,170", 0.6); isik(c, 0, 0, 110, "255,246,214", 0.75); oval(c, "#fffbe8", 0, 0, 34, 34); };
const ATU = dalga(1600, [[20, 2, 0.8], [9, 5, 2.2], [5, 11, 0.4]]), ATK = dalga(1500, [[10, 2, 0.3], [5, 5, 1.9]]);
function atUzak(c) { const H = x => 372 - 26 - ATU(x) - 44 * Math.pow(Math.max(0, Math.sin(x / 1600 * TAU * 2 + 2.2)), 4); c.fillStyle = dusey(c, 270, 410, "#8ea6b8", "#dccfae"); c.beginPath(); c.moveTo(0, 420); for (let x = 0; x <= 1600; x += 8) c.lineTo(x, H(x)); c.lineTo(1600, 420); c.fill(); c.fillStyle = dusey(c, 330, 410, "#a3ab8c", "#dcc68c"); c.beginPath(); c.moveTo(0, 420); for (let x = 0; x <= 1600; x += 8) c.lineTo(x, 380 - 10 * Math.sin(x / 1600 * TAU * 3) - 5 * Math.sin(x / 1600 * TAU * 7 + 1)); c.lineTo(1600, 420); c.fill(); }
function atKoy(c) {
  c.fillStyle = dusey(c, 380, 470, "#b6b268", "#d2a848"); c.beginPath(); c.moveTo(0, 480); for (let x = 0; x <= 1500; x += 6) c.lineTo(x, 410 - ATK(x)); c.lineTo(1500, 480); c.fill();
  for (let i = 0; i < 24; i++) { const x = rs(i * 3) * 1500, y = 418 - ATK(x) + rs(i * 7) * 34; uclu(1500, k => cokgen(c, ["rgba(240,206,110,.5)", "rgba(120,140,70,.4)", "rgba(196,148,76,.4)"][i % 3], [[x + k - 60, y], [x + k + 40, y - 5], [x + k + 80, y + 8], [x + k - 34, y + 13]])); }
  koy(c, "yaz", 300, 432 - ATK(300), 38, { n: 7, en: 7, cx: -0.6, toh: 6 }); koy(c, "yaz", 1080, 430 - ATK(1080), 32, { n: 5, en: 6, cami: false, toh: 12 }); for (let i = 0; i < 9; i++) kavak(c, 620 + i * 24 + rs(i) * 9, 438 - ATK(700), 92 + rs(i * 3) * 30, "", i * 5); for (let i = 0; i < 12; i++) { const x = rs(i * 11 + 4) * 1500; uclu(1500, k => M.agac(c, x + k, 440 - ATK(x) + rs(i) * 14, 46 + rs(i * 5) * 20, "", i)); }
}
// ekin katları: sıra sıra başak; y0 üstteki, y1 alttaki sıranın yeri
function ekin(c, P, y0, y1, sira, h0, h1, e0, n0, n1) { for (let r = 0; r < sira; r++) { const u = r / Math.max(1, sira - 1), y = orta(y0, y1, u), h = orta(h0, h1, u), R = EKIN[r % 3], n = Math.round(orta(n0, n1, u)); c.fillStyle = dusey(c, y - h, y + h * 0.5, kat(R[1], "#f0c866", 0.2), kat(R[0], "#7a4e18", u * 0.5)); c.beginPath(); c.moveTo(0, y + 400); for (let i = 0; i <= n; i++) c.lineTo(i / n * P, y - h * (0.78 + 0.1 * Math.sin(i / n * TAU * 9 + r) + (i % n ? rs(i * 3 + r * 17) * 0.1 : 0.05))); c.lineTo(P, y + 400); c.fill(); for (let i = 0; i < n; i++) { const x = (i + rs(i * 7 + r * 31) * 0.8) / n * P, H = h * (0.86 + rs(i + r * 13) * 0.3); uclu(P, k => { if (x + k > -H && x + k < P + H) basak(c, x + k, y + h * 0.2, H, h * e0 * (0.5 + 0.5 * Math.sin(x / P * TAU * 5 + r)), R, i + r * 50); }); } } }
function gelincik(c, x, y, h, r, toh) { const e = (rs(toh) - 0.5) * h * 0.3; c.strokeStyle = "#5f7a34"; c.lineWidth = Math.max(0.8, h * 0.02); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + e * 0.2, y - h * 0.6, x + e, y - h); c.stroke(); for (const [a, b, k] of [[-0.5, 0.05, 0.9], [0.5, 0.05, 0.9], [0, -0.28, 1], [0, 0.22, 0.94]]) oval(c, k === 1 ? "#b81e24" : k < 0.92 ? "#d62e30" : "#ea4a40", x + e + a * r, y - h + b * r, r * 0.66 * k, r * 0.56 * k); oval(c, "#2a1014", x + e, y - h, r * 0.2, r * 0.16); }
DUS.at = { K: (w, h) => kam(w, h, 600, 430, 790), dur: atGok, canli(c, D, f, d, ex) {
  const dik = f.vw < 480, s = Math.max(178, Math.min(310, f.vw * 0.5)), X = f.x + f.vw * (dik ? 0.49 : 0.46) + Math.sin(d * 0.35) * f.vw * 0.05, hiz = 1.95 * s, yol = d * hiz + 200, Y = 748;
  for (let i = 0; i < 4; i++) bulutTek(c, i, wrap(rs(i * 3) * 1700 - d * (6 + i * 2), -260, 1460), [150, 214, 96, 186][i] + (dik ? 0 : 60), 210 + rs(i) * 120, 0.5);
  for (let i = 0; i < 7; i++) { const a = d * 0.5 + i * 0.8, x = f.x + f.vw * 0.3 + Math.cos(a) * f.vw * 0.3 + i * 13, y = (dik ? 250 : 300) + Math.sin(a * 1.3 + i) * 30, k = Math.sin(d * 9 + i * 2) * 3; c.strokeStyle = "rgba(70,60,60,.75)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 7, y - 2 + k); c.quadraticCurveTo(x - 3, y - 3 - k * 0.4, x, y); c.quadraticCurveTo(x + 3, y - 3 - k * 0.4, x + 7, y - 2 + k); c.stroke(); }   // kırlangıçlar
  serit(c, f, "atUzak", 1600, 270, 420, yol * 0.014, atUzak); serit(c, f, "atKoy", 1500, 290, 480, yol * 0.07, atKoy);
  serit(c, f, "atTar1", 1400, 410, 640, yol * 0.3, g => ekin(g, 1400, 452, 560, 7, 20, 46, 0.1, 260, 190));
  for (let i = 0; i < 9; i++) { const u = rs(i * 3), y = 446 + u * 130, x = wrap(rs(i * 7) * 1500 + d * (90 + u * 130) - yol * 0.3, -260, 1460); c.globalAlpha = 0.5; c.save(); c.translate(x, y); c.scale(1, 0.1 + u * 0.04); isik(c, 0, 0, 120 + u * 110, "255,246,190", 0.55); c.restore(); c.globalAlpha = 1; }   // rüzgârın ekindeki izi
  serit(c, f, "atTar2", 1500, 520, 800, yol * 0.68, g => { ekin(g, 1500, 636, 690, 3, 84, 104, 0.14, 150, 130); for (let i = 0; i < 26; i++) gelincik(g, 20 + rs(i * 3) * 1460, 690 + rs(i) * 16, 92 + rs(i * 5) * 26, 9 + rs(i) * 4, i); });
  // at: yelesi, kuyruğu rüzgârda; göğsünün önünde başaklar yatar, ardında toz ve tane uçuşur
  const H = ex && ex.horse || { coat: "#7a4a2a", mane: "#2a1a10", cins: CINS.kirat }; for (let i = 0; i < 12; i++) { const u = (d * 1.1 + i / 12) % 1; pof(c, X - s * (0.3 + u * 1.1), Y - s * (0.34 + u * 0.2 + rs(i) * 0.1), s * (0.05 + u * 0.13), 0.28 * (1 - u), "255,228,160"); }
  gallopHorse(c, X, Y - s * 0.21, s, d, { coat: H.coat, mane: H.mane, cins: H.cins, speed: 6.2 });
  for (let i = 0; i < 16; i++) { const u = (d * 1.25 + i / 16) % 1, a = rs(i * 3) * 1.1 - 0.2; basakUcan(c, X + s * 0.42 - u * s * (1.1 + rs(i)), Y - s * 0.44 - Math.sin(u * Math.PI) * s * (0.16 + 0.3 * rs(i * 7)), s * 0.03, a + u * 7, 1 - u); }
  serit(c, f, "atTar3" + (dik ? "d" : "y"), 1600, 590, 830, yol * 1.02, g => { ekin(g, 1600, 742, 800, 3, s * 0.25, s * 0.34, 0.16, 110, 92); for (let i = 0; i < 20; i++) gelincik(g, 20 + rs(i * 5) * 1560, 760 + rs(i) * 20, s * 0.34 + rs(i * 7) * 24, 11 + rs(i) * 4, i + 40); });
  serit(c, f, "atTar4", 1700, 560, 830, yol * 1.9, g => { for (let i = 0; i < 40; i++) { const x = rs(i * 3) * 1700, h = 110 + rs(i) * 60; uclu(1700, k => basak(g, x + k, 836, h, h * 0.2, ["#6e4210", "#9a661e", "#c48e3a"], i, 1.2)); } });
  c.save(); c.globalCompositeOperation = "soft-light"; const g = c.createRadialGradient(f.x + f.vw * 0.78, 300, 20, f.x + f.vw * 0.78, 300, Math.max(f.vw, 620)); g.addColorStop(0, "rgba(255,236,170,.7)"); g.addColorStop(1, "rgba(150,80,20,.3)"); c.fillStyle = g; c.fillRect(f.x - 2, f.y - 2, f.vw + 4, f.vh + 4); c.restore();
  for (let i = 0; i < 20; i++) { const u = (d * 0.1 + rs(i)) % 1; oval(c, `rgba(255,246,206,${0.75 * Math.sin(u * Math.PI)})`, wrap(rs(i * 5) * 1200 - d * 60 * (1 + rs(i * 3)), f.x, f.x + f.vw), 720 - u * 330 + Math.sin(d * 1.3 + i) * 12, 0.9 + rs(i * 9) * 0.9); }
}, son: (c, w, h) => perde(c, w, h, "70,30,4", 0.6, 0.56) };
function basakUcan(c, x, y, L, a, k) { c.save(); c.globalAlpha = k01(k * 1.6); c.translate(x, y); c.rotate(a); oval(c, "#f0cf78", 0, 0, L, L * 0.34); cizgi(c, "#c8922e", L * 0.16, [-L, 0], [-L * 2.2, L * 0.3]); c.restore(); }

// ---------- çizen: main.js'in uyku karesi buraya gelir (hooks.ruya)
export function drawDream(c, w, h, ad, d, look, ex = {}) {
  const R = DUS[ad] || DUS.deliksiz; if (!R) return; c.save();
  const K = R.dur && R.K(w, h, d, ex);
  try { if (K) sahne(c, w, h, K, ["ruya", ad, Math.round(w), Math.round(h)].join("_"), g => R.dur(g, kadraj(w, h, K)), (g, D, f) => R.canli(g, D, f, d, ex)); else R.ciz(c, w, h, d, ex); if (R.son) R.son(c, w, h, d, ex); } finally { c.restore(); }
}
export const ruyaBosalt = () => { depoBosalt(); for (const v of [...SER.values(), ...PRD.values()]) v.width = 0; SER.clear(); PRD.clear(); ISK = null; };
hooks.ruya = drawDream; hooks.ruyaBosalt = ruyaBosalt;
