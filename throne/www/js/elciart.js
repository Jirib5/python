// elciart.js (2.72): Elçiler Yokuşu'nun resmi, 1200 × 900. Sarayın Haliç'e bakan rıhtımındayız; karşıda Galata sırtı, iki sıra hâlinde elçi konakları (konakart.js), tepede Galata kulesi.
// Ölçü: göz rıhtımdan 4 m yukarıda, ufuk 510'da (B). Su rıhtımdan SU metre aşağıda; karşı kıyı y = 618'de, orada bir metre 20,8 birim.
// Sağ önde bahçe köşkünün kapısı (divana giden elçi buradan girer); solda atlı elçimiz. Karşıya at kayığıyla geçilir: yolcu(i, u) yolun u anındaki yerini söyler.
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, kirp, gok, selvi, agac, tasDuvar, tahta, cini, ciniBordur, kemerYol, kemerTas, sutun, alem, karSer, karYama, buhar, siva } from "./mimari.js";
import { mvs, KIR, sirt, uzakSirt, deniz, denizCanli } from "./acikart.js";
import { ev } from "./evler.js";
import { galataKulesi } from "./limanart.js";
import { konakCiz, bayrakCiz } from "./konakart.js";
import { COUNTRIES } from "./world.js";
import { derin } from "./derin.js";
import { dongu, seyrek } from "./katman.js";
import { person, birds } from "./life.js";
import { flatHorse } from "./flat.js";
import { hasAt } from "./atcins.js";
import { kayik } from "./gemi.js";
import { k01, yumusak } from "./canli.js";

export const W = 1200, H = 900, B = derin(600, 510, 990, 4);
export const KONUM = [[200, 322, 1.74], [600, 300, 1.74], [1000, 322, 1.74], [200, 542, 1.98], [600, 526, 1.98], [1004, 520, 1.98]];   // [x, dip, büyüklük]
export const ATLI = [198, 866], ELCI = [650, 868], KAPI = [1000, 846];
const TAU = Math.PI * 2, SU = 1.2, KIYI = 618, KENAR = 738, kar = s => s === "kis", boyu = y => (y - 510) / 4, suBoy = y => (y - 510) / (4 + SU);   // bir metrenin boyu: rıhtımda, suda
const tepe = x => 250 + 0.00012 * (x - 700) * (x - 700) + 6 * Math.sin(x * 0.013) + 3.5 * Math.sin(x * 0.037 + 1);
const yum = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const yol1 = x => 336 - 21 * Math.exp(-Math.pow((x - 600) / 230, 2)), yol2 = x => 556 - 16 * yum(240, 560, x) - 6 * yum(640, 980, x);   // konakların önünden geçen iki yol
const SOK = [[400, 1], [800, -1]], sokX = (x, d, y) => x + d * 15 * Math.sin((y - 330) / 268 * TAU) * (1 - Math.abs(y - 464) / 200);   // kıyıdan tepeye iki yokuş

// ============================================================ duran arka: gök, sırt, yollar, bahçeler, kıyı, su
const duvarSet = (c, f, x0, x1, h, r, k, toh) => {   // set duvarı: eğriyi izler, üstünde harpuşta
  c.save(); c.beginPath(); for (let x = x0; x <= x1; x += 8) c.lineTo(x, f(x)); for (let x = x1; x >= x0; x -= 8) c.lineTo(x, f(x) + h); c.closePath(); c.clip(); let a = 1e9, b = -1e9; for (let x = x0; x <= x1; x += 8) { a = Math.min(a, f(x)); b = Math.max(b, f(x) + h); } tasDuvar(c, x0, a, x1 - x0, b - a, r, 6.5, toh, { derz: 0.24 }); kut(c, dusey(c, a, b, "rgba(255,246,216,.12)", "rgba(40,24,14,.36)"), x0, a, x1 - x0, b - a); c.restore();
  c.lineWidth = 4.4; c.strokeStyle = k ? "#f2f6f9" : acik(r, 0.42); c.beginPath(); for (let x = x0; x <= x1; x += 8) c.lineTo(x, f(x)); c.stroke(); c.lineWidth = 1.3; c.strokeStyle = "rgba(40,22,12,.34)"; c.beginPath(); for (let x = x0; x <= x1; x += 8) c.lineTo(x, f(x) + 3); c.stroke();
};
const yolSerit = (c, f, kal, s) => { const k = kar(s), R = KIR[s], g = k ? "#e3e9ee" : kat(R.toprak[0], "#e6d6b0", 0.45); c.beginPath(); for (let x = -10; x <= 1210; x += 10) c.lineTo(x, f(x)); for (let x = 1210; x >= -10; x -= 10) c.lineTo(x, f(x) + kal); c.closePath(); c.fillStyle = g; c.fill(); for (let i = 0; i < 90; i++) { const x = rs(i * 3 + kal) * 1200, y = f(x) + 2 + rs(i * 7) * (kal - 4); oval(c, i % 2 ? "rgba(255,250,232,.34)" : "rgba(90,62,36,.2)", x, y, 3.4 + rs(i) * 4, 1.3); } };
function yokus(c, x0, d, s) {   // taş döşeli, basamaklı yokuş: yukarı çıktıkça daralır
  const k = kar(s), en = y => 11 + (y - 330) * 0.062, L = [], Q = [], r = k ? "#e1e7ec" : "#cdbd9c"; for (let y = 606; y >= 334; y -= 8) { const x = sokX(x0, d, y); L.push([x - en(y), y]); Q.unshift([x + en(y), y]); } cokgen(c, r, L.concat(Q)); c.save(); c.beginPath(); L.concat(Q).forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.clip();
  for (let i = 0; i < 46; i++) { const y = 606 - i * 6.1 * (1 - i * 0.0012), x = sokX(x0, d, y), w = en(y); kut(c, "rgba(70,46,28,.3)", x - w, y, w * 2, 1.3); kut(c, "rgba(255,252,238,.34)", x - w, y + 1.3, w * 2, 1); for (let j = 0; j < 5; j++) cizgi(c, "rgba(70,46,28,.16)", 0.8, [x - w + (j + 0.5 + (i % 2) * 0.5) * w * 0.4, y], [x - w + (j + 0.5 + (i % 2) * 0.5) * w * 0.4, y - 6]); } kut(c, yatay(c, x0 - 40, x0 + 40, "rgba(40,22,30,.18)", "rgba(40,22,30,0)"), x0 - 60, 330, 120, 280); c.restore();
  for (const L2 of [L, Q.slice().reverse()]) for (let i = 1; i < L2.length; i++) { const [x1, y1] = L2[i - 1], [x2, y2] = L2[i], h = 5 + (y1 - 330) * 0.016; if (Math.abs(y1 - yol1(x1) - 10) < 16 || Math.abs(y1 - yol2(x1) - 12) < 20) continue; cokgen(c, k ? "#cfd6dc" : "#b9a987", [[x1, y1], [x2, y2], [x2, y2 - h], [x1, y1 - h]]); cizgi(c, k ? "#f7fafc" : "#dccfb0", 2, [x1, y1 - h], [x2, y2 - h]); }
}
// bahçe parçaları
const asma = (c, x, y, w, n, s) => { for (let r = 0; r < n; r++) { const Y = y + r * 13; for (let i = 0; i <= w / 15; i++) { const X = x + i * 15 + (r % 2) * 7; cizgi(c, "#6a4a30", 1.3, [X, Y], [X, Y - 12]); } cizgi(c, "rgba(70,48,30,.6)", 0.7, [x, Y - 10], [x + w, Y - 10]); if (s !== "kis") for (let i = 0; i < w / 5; i++) { const X = x + rs(i * 3 + r * 11) * w, q = 2.4 + rs(i * 5) * 2.4; oval(c, (s === "guz" ? ["#b8682c", "#d09a3a", "#8a5a2c"] : ["#5c8a3c", "#79a650", "#41702f"])[i % 3], X, Y - 9 + rs(i * 7) * 5, q, q * 0.8); } else oval(c, "rgba(250,252,254,.9)", x + w / 2, Y + 1, w * 0.5, 2); if (s === "guz" || s === "yaz") for (let i = 0; i < w / 22; i++) { const X = x + rs(i * 13 + r) * w; for (const [a, b] of [[0, 0], [2, 0.6], [1, 2.2]]) oval(c, "#5a2f5e", X + a, Y - 5 + b, 1.3, 1.3); } } };
const cali = (c, x, y, r, s, toh) => { const T = s === "kis" ? ["#e6edf2", "#ffffff"] : s === "guz" ? ["#9c6a2e", "#c8923e"] : ["#4a7638", "#71a04c"]; oval(c, "rgba(20,24,16,.24)", x + r * 0.3, y + r * 0.1, r * 1.3, r * 0.34); for (let i = 0; i < 5; i++) oval(c, i % 2 ? T[1] : T[0], x + (rs(i * 3 + toh) - 0.5) * r * 1.5, y - r * (0.3 + rs(i * 7 + toh) * 0.5), r * 0.56, r * 0.46); if (s === "bahar") for (let i = 0; i < 6; i++) oval(c, toh % 2 ? "#f4d0dc" : "#f6ecc0", x + (rs(i * 11 + toh) - 0.5) * r * 1.8, y - r * (0.3 + rs(i * 5) * 0.7), 1.5, 1.5); };
export function arkaCiz(c, s) {
  const k = kar(s), R = KIR[s], mv = mvs(s); c.lineJoin = "round"; c.lineCap = "butt"; gok(c, W, 330, mv, { bulut: 5, toh: 8 }); uzakSirt(c, s, -10, 420, 322, 62, 6); uzakSirt(c, s, 820, 1210, 322, 54, 3); kut(c, dusey(c, 230, 322, `rgba(${R.pus},0)`, `rgba(${R.pus},.6)`), 0, 230, W, 92);
  // tepenin ardındaki mahalle: pus içinde, küçük
  const arka = c.canvas.ownerDocument ? document.createElement("canvas") : null; void arka; c.save(); c.globalAlpha = 0.94; for (let r = 1; r >= 0; r--) for (let i = 0; i < 30; i++) { const x = -20 + i * 43 + r * 20 + rs(i * 7 + r) * 12, y = tepe(x) + 12 - r * 15, z = rs(i * 5 + r * 3); if (Math.abs(x + 18 - 800) < 36) continue; if (z < 0.24) { selvi(c, x + 16, y + 6, 54 + rs(i) * 22, mv, i); continue; } if (z < 0.38) { agac(c, x + 18, y + 6, 52, mv, i); continue; } ev(c, x, y, 34 + rs(i * 3) * 8, 29 + rs(i * 11) * 9, { toh: i * 5 + r * 31, kar: k, mv }); } c.restore();
  galataKulesi(c, 800, 272, 1.52, k); kut(c, dusey(c, 190, 300, `rgba(${R.pus},0)`, `rgba(${R.pus},.5)`), 0, 190, W, 110);
  // sırt
  sirt(c, x => tepe(x) + 15, -10, 1210, 640, dusey(c, 250, 610, kat(R.cayir[0], R.uzak, 0.2), [0.5, R.cayir[0]], [1, R.cayir[1]])); for (let i = 0; i < 130; i++) { const x = rs(i * 3) * W, y = tepe(x) + 26 + rs(i * 7) * (590 - tepe(x)); oval(c, i % 2 ? "rgba(255,250,210,.13)" : "rgba(34,50,20,.1)", x, y, 20 + rs(i) * 30, 4 + rs(i * 5) * 4); }
  // ağaçlar: üst sıranın arkası ve yanları
  for (const [x, y, h] of [[76, 330, 96], [98, 334, 74], [326, 326, 104], [346, 330, 78], [462, 318, 84], [480, 322, 108], [722, 320, 100], [740, 324, 76], [862, 324, 84], [880, 328, 112], [1122, 332, 96], [1146, 336, 72]]) selvi(c, x, y, h, mv, x); for (const [x, y, h] of [[40, 340, 92], [444, 330, 74], [1180, 342, 96], [760, 332, 66]]) agac(c, x, y, h, mv, x);
  // üst yol, altında set duvarı ve bahçeler
  yolSerit(c, yol1, 19, s); duvarSet(c, x => yol1(x) + 19, -10, 1210, 19, "#b9ab8a", k, 3);
  for (const [x, y, w, n] of [[262, 398, 104, 7], [434, 392, 78, 8], [690, 392, 82, 8], [842, 398, 88, 7]]) asma(c, x, y, w, n, s);
  for (const [x, y, h] of [[330, 470, 96], [352, 486, 116], [452, 500, 108], [474, 478, 84], [726, 482, 92], [746, 506, 118], [856, 480, 110], [874, 500, 88], [66, 520, 128], [1136, 506, 104]]) selvi(c, x, y, h, mv, x + y); for (const [x, y, h] of [[38, 524, 118], [318, 532, 104], [486, 524, 108], [714, 522, 104], [884, 520, 108], [1172, 512, 128]]) agac(c, x, y, h, mv, x + 3);
  for (const [x, d] of SOK) yokus(c, x, d, s); for (let i = 0; i < 44; i++) { const x = rs(i * 3 + 9) * W, y = 392 + rs(i * 5 + 2) * 150, yak = Math.min(...SOK.map(([a]) => Math.abs(x - a))); if (yak < 36) continue; cali(c, x, y, 9 + (y - 380) * 0.05, s, i); }
  yolSerit(c, yol2, 25, s); duvarSet(c, x => yol2(x) + 25, -10, 1210, 16, "#b3a482", k, 5); for (let i = 0; i < 30; i++) { const x = rs(i * 13 + 4) * W; if (SOK.some(([a]) => Math.abs(x - a) < 34)) continue; cali(c, x, 600 - rs(i * 3) * 6, 9, s, i + 50); }
  for (const [x, d] of SOK) { const y0 = yol2(x); cokgen(c, k ? "#e1e7ec" : "#cdbd9c", [[x - 27, y0 + 20], [x + 27, y0 + 20], [x + 29, 606], [x - 29, 606]]); for (let i = 0; i < 6; i++) { kut(c, "rgba(70,46,28,.3)", x - 29, y0 + 26 + i * 7, 58, 1.4); kut(c, "rgba(255,252,238,.34)", x - 29, y0 + 27.4 + i * 7, 58, 1); } }
  // kıyı: taş rıhtım, kayıkhane direkleri, iskele basamakları
  kut(c, k ? "#dfe5ea" : "#c9b995", 0, 594, W, 9); kut(c, "rgba(255,250,232,.4)", 0, 594, W, 1.6); tasDuvar(c, 0, 602, W, 17, "#a99a7c", 5.6, 9, { derz: 0.26 }); kut(c, dusey(c, 602, 619, "rgba(40,26,16,.08)", "rgba(26,34,34,.5)"), 0, 602, W, 17); if (k) karSer(c, 0, 594, W, 3, 4); for (const x of [400, 800]) for (let i = 0; i < 4; i++) kut(c, i % 2 ? "#cabb9a" : "#e0d3b4", x - 34 - i * 3, 602 + i * 4, 68 + i * 6, 4.4); for (let i = 0; i < 26; i++) { const x = 20 + i * 47; kut(c, "#4a3424", x, 590, 3.4, 11); oval(c, "#5d4430", x + 1.7, 590, 2.6, 1.4); }
  for (const [x, r] of [[300, "#7a4a2a"], [520, "#5f6f58"], [700, "#8a5a32"], [900, "#6a3f34"], [84, "#70583a"]]) { const y = 622; oval(c, "rgba(14,34,40,.34)", x, y + 5, 32, 4); c.fillStyle = dusey(c, y - 9, y + 6, acik(r, 0.24), koyu(r, 0.4)); c.beginPath(); c.moveTo(x - 31, y - 10); c.quadraticCurveTo(x, y + 2, x + 31, y - 11); c.quadraticCurveTo(x + 22, y + 6, x, y + 6); c.quadraticCurveTo(x - 22, y + 6, x - 31, y - 10); c.fill(); cizgi(c, "rgba(70,48,30,.7)", 1, [x - 28, y - 9], [x - 36, 594]); }
  // su: karşı kıyının yansıması, sıklaşan dalgacıklar
  const n = s === "kis" ? { deniz: ["#a9bcc8", "#7f9cab", "#567687"] } : R; kut(c, dusey(c, KIYI, 790, n.deniz[1], [0.4, kat(n.deniz[1], n.deniz[2], 0.5)], [1, n.deniz[2]]), 0, KIYI, W, 180);
  { const m = c.getTransform(), q = m.a, w = Math.round(W * q), h0 = Math.round(66 * q), y0 = Math.round(KIYI * q) - h0; if (h0 > 2 && w > 2) { c.save(); c.globalAlpha = 0.4; c.translate(0, KIYI); c.scale(1, -0.9); c.drawImage(c.canvas, Math.round(m.e), Math.round(m.f) + y0, w, h0, 0, -66, W, 66); c.restore(); kut(c, dusey(c, KIYI, KIYI + 62, "rgba(60,110,124,0)", kat(n.deniz[1], n.deniz[2], 0.34)), 0, KIYI, W, 62); } }
  for (let i = 0; i < 520; i++) { const u = Math.pow(rs(i), 1.5), y = KIYI + 2 + u * 168, q = suBoy(y) / 20, x = rs(i * 3 + 7) * 1240 - 20, w = (4 + rs(i * 5) * 12) * q * 0.7; oval(c, i % 2 ? `rgba(232,246,248,${0.1 + rs(i * 7) * 0.17})` : `rgba(10,44,62,${0.08 + rs(i * 7) * 0.15})`, x, y, w, 0.5 + q * 0.62); } kut(c, "rgba(20,30,30,.4)", 0, KIYI - 0.6, W, 2);
}

// ============================================================ duran ön (saydam): bizim rıhtım, bahçe duvarı, köşk kapısı
const KX = (KAPI[0] - 600) / boyu(KAPI[1]), KZ = B.z(KAPI[1]), Q = boyu(KAPI[1]) / 10;   // kapının yeri (metre) ve ölçüsü (10 birim = 1 metre)
const KAN = 15.2, KT = 19.6, KU = 11.6;   // kapı açıklığı: en, tepe, kemer başlangıcı
export function onCiz(c, s) {
  const k = kar(s), mv = mvs(s), zk = B.z(KENAR), zo = B.z(905); c.lineJoin = "round"; c.lineCap = "butt";
  // rıhtımın taş döşemesi
  c.fillStyle = "#8d7f66"; c.fillRect(-2, KENAR, W + 4, H - KENAR + 2); B.yer(c, -11, 11, zo, zk, (g, e, b) => { tasDuvar(g, 0, 0, e, b, k ? "#dbe2e8" : "#cbbb99", 37, 5, { derz: 0.2 }); for (let i = 0; i < 80; i++) oval(g, i % 2 ? "rgba(255,250,228,.16)" : "rgba(70,46,28,.1)", rs(i * 3) * e, rs(i * 7) * b, 30 + rs(i) * 30, 14); });
  kut(c, dusey(c, KENAR, H, "rgba(255,246,216,.1)", [0.4, "rgba(40,24,16,0)"], [1, "rgba(40,20,14,.26)"]), 0, KENAR, W, H - KENAR); kut(c, k ? "#f6f9fb" : dusey(c, KENAR - 7, KENAR + 11, "#efe5c9", "#b9aa88"), -2, KENAR - 7, W + 4, 17); kut(c, "rgba(40,24,16,.34)", -2, KENAR + 10, W + 4, 3); for (let i = 0; i < 20; i++) kut(c, "rgba(60,40,26,.34)", 12 + i * 63, KENAR - 7, 1.6, 17); if (k) for (const [x, y, a] of [[90, 800, 70], [420, 850, 96], [740, 796, 60]]) karYama(c, x, y, a, a * 0.16, x);
  for (const x of [318, 560]) { oval(c, "rgba(24,14,8,.34)", x + 5, KENAR + 6, 18, 5); c.fillStyle = yatay(c, x - 11, x + 11, "#6a5a50", [0.3, "#9c8c80"], [1, "#352a24"]); c.beginPath(); c.moveTo(x - 9, KENAR + 5); c.lineTo(x - 7, KENAR - 24); c.quadraticCurveTo(x - 12, KENAR - 34, x, KENAR - 36); c.quadraticCurveTo(x + 12, KENAR - 34, x + 7, KENAR - 24); c.lineTo(x + 9, KENAR + 5); c.closePath(); c.fill(); for (let i = 0; i < 3; i++) { c.strokeStyle = i % 2 ? "#b0905a" : "#d0b27a"; c.lineWidth = 3.4; c.beginPath(); c.ellipse(x, KENAR - 14 + i * 3.4, 10, 3, 0, 0, Math.PI); c.stroke(); } if (k) oval(c, "#f7fafc", x, KENAR - 35, 10, 3.6); }
  // bahçe: duvarın ardındaki ağaçlar
  agac(c, 842, 744, 158, mv, 4); selvi(c, 905, 760, 176, mv, 2); agac(c, 1128, 764, 150, mv, 9); selvi(c, 1182, 770, 190, mv, 6);
  if (s === "bahar") for (const [x, y] of [[842, 648], [1128, 666]]) for (let i = 0; i < 90; i++) { const a = rs(i * 3 + x) * TAU, r = Math.sqrt(rs(i * 7 + x)) * 52; oval(c, ["#d86a9a", "#ec94b6", "#f6c2d6"][i % 3], x + Math.cos(a) * r, y + Math.sin(a) * r * 0.72, 3.4, 3); }
  // kapının solundan geriye, kıyıya inen duvar; sağda ön duvar
  const X = KX - 1.36, T = "#d8caa8", DH = 1.86; B.yan(c, X, KZ, zk - 0.2, 0, DH, (g, e, b) => { tasDuvar(g, 0, 0, e, b, koyu(T, 0.1), 10.5, 3, { derz: 0.24 }); kut(g, yatay(g, 0, e, "rgba(30,16,20,.1)", "rgba(30,16,20,.34)"), 0, 0, e, b); kut(g, dusey(g, b * 0.72, b, "rgba(50,40,20,0)", "rgba(50,44,24,.4)"), 0, b * 0.7, e, b * 0.3); }); { const p = (Z, y, o = 0) => B.P(X - o, y, Z), za = KZ, zb = zk - 0.2; cokgen(c, k ? "#f4f7fa" : "#8796a4", [p(za, DH, 0.1), p(zb, DH, 0.1), p(zb, DH + 0.16, -0.16), p(za, DH + 0.16, -0.16)]); cizgi(c, "rgba(30,20,24,.4)", 2, p(za, DH, 0.1), p(zb, DH, 0.1)); }
  const dx = KAPI[0] + 13.4 * Q, dy = KAPI[1], dh = DH * 10 * Q; tasDuvar(c, dx, dy - dh, W - dx + 4, dh, T, 15, 7, { derz: 0.24 }); kut(c, dusey(c, dy - dh, dy, "rgba(255,246,216,.16)", [0.6, "rgba(60,40,20,0)"], [1, "rgba(50,40,24,.4)"]), dx, dy - dh, W - dx + 4, dh); cokgen(c, k ? "#f4f7fa" : dusey(c, dy - dh - 16, dy - dh + 4, "#a9b6c2", "#6d7a88"), [[dx - 2, dy - dh + 3], [W + 4, dy - dh + 3], [W + 4, dy - dh - 15], [dx - 2, dy - dh - 15]]); for (let i = 0; i < 4; i++) cizgi(c, "rgba(30,30,40,.34)", 1.4, [dx + 12 + i * 20, dy - dh - 15], [dx + 12 + i * 20, dy - dh + 3]); kut(c, "rgba(30,16,12,.34)", dx, dy - dh + 3, W - dx + 4, 5);
  c.save(); c.translate(...KAPI); c.scale(Q, Q); kapiDur(c, k); c.restore();
}
function kapiDur(c, k) {   // 10 birim = 1 metre; açıklık -KAN/2 .. KAN/2
  const T = "#e6dcc4", a = KAN / 2; oval(c, "rgba(24,12,8,.34)", 2, 0.6, 17, 1.6); kut(c, T, -13.6, -22.4, 27.2, 22.4);
  for (const d of [-1, 1]) { const x = d < 0 ? -13.6 : a + 0.9, w = 13.6 - a - 0.9; for (let i = 0; i < 9; i++) { kut(c, i % 2 ? koyu(T, 0.06) : acik(T, 0.3), x, -22.4 + i * 2.5, w, 2.3); kut(c, "rgba(70,44,28,.34)", x, -20.1 + i * 2.5, w, 0.2); } const m = x + w / 2; kut(c, koyu(T, 0.16), m - 1.9, -19.4, 3.8, 11.4); cini(c, m - 1.6, -19.1, 3.2, 10.8, 1.6, 1, 4 + d); sutun(c, d * (a + 0.9), -11.6, 0, 0.7, { renk: "#efe9dc" }); sutun(c, d * 13.5, -21, 0, 0.62, { renk: "#efe9dc" }); }
  c.save(); c.beginPath(); c.rect(-a - 2.6, -22.4, KAN + 5.2, 22.4); kemerYol(c, -a, a, -KT, -KU, 0.2, 1); c.clip("evenodd"); kut(c, dusey(c, -22.4, -10, "#1f5a72", "#2a7a86"), -a - 0.9, -22.4, KAN + 1.8, 11); cini(c, -a - 0.9, -22.4, KAN + 1.8, 11, 2.2, 0, 2); c.restore(); kemerTas(c, -a, a, -KT, -KU, 1.5, 13, "#f2e9d4", "#a94a3a"); c.strokeStyle = "rgba(70,30,20,.4)"; c.lineWidth = 0.24; c.beginPath(); kemerYol(c, -a, a, -KT, -KU, 0.1); c.stroke();
  // silme, ahşap saçak, kurşun çatı
  ciniBordur(c, -13.9, -24.4, 27.8, 2, "#1c3f78"); kut(c, "#d8b25a", -14.1, -24.7, 28.2, 0.4); cokgen(c, dusey(c, -27, -24.6, "#8a3226", "#4a1a14"), [[-13.6, -24.6], [13.6, -24.6], [18, -26.8], [-18, -26.8]]); for (let i = -7; i <= 7; i++) cizgi(c, "#d8a84c", 0.28, [i * 1.9, -24.7], [i * 2.52, -26.7]); kut(c, dusey(c, -27.800, -26.6, "#c98a3c", "#7a4a20"), -18.3, -27.800, 36.6, 1.2); for (let i = 0; i < 26; i++) cokgen(c, "#e6c068", [[-18 + i * 1.4, -26.6], [-16.7 + i * 1.4, -26.6], [-17.35 + i * 1.4, -25.8]]);
  cokgen(c, k ? "#f4f7fa" : yatay(c, -18, 18, "#a9b6c2", [0.35, "#8796a4"], [1, "#4f5c6a"]), [[-18.3, -27.8], [18.3, -27.8], [9.5, -31.400], [-9.5, -31.400]]); if (!k) for (let i = -6; i <= 6; i++) cizgi(c, "rgba(230,240,248,.34)", 0.22, [i * 2.8, -27.8], [i * 1.44, -31.400]); cizgi(c, "#d8ac48", 0.34, [0, -31.400], [0, -33.400]); oval(c, "#e6bc58", 0, -32.3, 0.62, 0.62); oval(c, "#e6bc58", 0, -33.500, 0.34, 0.46); if (k) karSer(c, -18.3, -27.800, 36.6, 0.7, 3);
  // eşik ve serili halı
  kut(c, "#f0e8d6", -a - 1.4, -0.5, KAN + 2.8, 1); kut(c, "rgba(50,30,20,.4)", -a - 1.4, 0.5, KAN + 2.8, 0.3); cokgen(c, "#8a2430", [[-5, 0.3], [5, 0.3], [6.2, 6.6], [-6.2, 6.6]]); for (const d of [-1, 1]) cokgen(c, "#e0b65a", [[d * 4.6, 0.3], [d * 4.1, 0.3], [d * 5.1, 6.6], [d * 5.7, 6.6]]); for (let i = 0; i < 3; i++) cokgen(c, "#e0b65a", [[0, 0.8 + i * 2], [1.1 + i * 0.1, 1.7 + i * 2], [0, 2.6 + i * 2], [-1.1 - i * 0.1, 1.7 + i * 2]]);
}
// kapının kanatları: ac 0 kapalı, 1 açık; açılınca ardında bahçe yolu, servi, mermer fıskiye
export function kanatCiz(c, ac, t, s) {
  const a = KAN / 2, yol = () => { c.beginPath(); kemerYol(c, -a + 0.3, a - 0.3, -KT + 0.3, -KU, 0); }; c.save(); c.translate(...KAPI); c.scale(Q, Q); yol(); c.clip();
  if (ac > 0.02) { const k = kar(s); kut(c, dusey(c, -20, 0, k ? "#c9d6e0" : "#a9d0de", [0.42, k ? "#e6edf2" : "#e9ecc8"], [0.46, k ? "#e9eef2" : "#a9c070"], [1, k ? "#d3dde4" : "#8aa860"]), -a, -20, KAN, 20); for (const d of [-1, 1]) selvi(c, d * 5, -7.6, 9.6, k ? "kis" : "", d + 3); cokgen(c, k ? "#eef2f5" : "#e0d0a8", [[-1, -10.6], [1, -10.6], [5.4, 0], [-5.4, 0]]); kut(c, "#e9dfc8", -4, -13.6, 8, 3.4); for (let i = 0; i < 3; i++) { c.fillStyle = "#5a4a3a"; c.beginPath(); kemerYol(c, -3.5 + i * 2.5, -1.5 + i * 2.5, -13, -12, -10.2); c.fill(); } cokgen(c, k ? "#f4f7fa" : "#7f8b99", [[-5, -13.5], [5, -13.5], [3, -15.4], [-3, -15.4]]); oval(c, "#e6ddca", 0, -6.4, 2, 0.6); oval(c, "#7fb4c4", 0, -6.5, 1.6, 0.44); isik(c, 0, -9, 13, "255,232,160", 0.5 * ac); }
  const g = (a - 0.15) * (1 - ac * 0.8); for (const d of [-1, 1]) { c.save(); c.translate(d * (a - 0.1), 0); c.scale(-d * g / (a - 0.15), 1); dongu(c, "elkanat", 1, 0, 0, 0, [0.2, 20.4, 8.2, 0.4], kanat); kut(c, `rgba(20,8,4,${0.34 * ac})`, 0, -20, a, 20); c.restore(); } kut(c, dusey(c, -20, -12, "rgba(20,8,4,.5)", "rgba(20,8,4,0)"), -a, -20, KAN, 9); c.restore();
}
function kanat(c) { const a = KAN / 2 - 0.15, r = "#7a4a28"; tahta(c, 0, -20, a, 20, r, 1.5, { dik: true, uzun: true, toh: 6 }); for (const [y, h] of [[-5.6, 4.6], [-12.4, 6]]) { kut(c, koyu(r, 0.3), 0.9, y, a - 1.8, h); c.strokeStyle = acik(r, 0.3); c.lineWidth = 0.2; c.strokeRect(0.9, y, a - 1.8, h); const m = a / 2, n = y + h / 2; for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; cizgi(c, "#c99a52", 0.24, [m, n], [m + Math.cos(q) * 2, n + Math.sin(q) * 2]); } oval(c, "#e0b65a", m, n, 0.6, 0.6); } for (const y of [-6.4, -13.2, -0.9]) { kut(c, "#3a2c24", 0, y, a, 0.5); for (let i = 0; i < 6; i++) oval(c, "#e0b65a", 0.7 + i * 1.2, y + 0.25, 0.24, 0.24); } c.strokeStyle = "#e0b65a"; c.lineWidth = 0.3; c.beginPath(); c.arc(a - 1, -7.6, 0.62, 0, TAU); c.stroke(); }

// ============================================================ konak ve yaşayan parçalar
export const hal = (v, sv) => sv ? "s" : v > 15 ? "d" : v < -15 ? "k" : "o";
export function konakGoster(c, i, k, v, sv, s, t, vurgu = 0, az) {
  const [x, y, q0] = KONUM[i], q = q0 * (1 + vurgu * 0.045), h = hal(v, sv); c.save(); c.translate(x, y); c.scale(q, q); if (vurgu) isik(c, 0, -34, 84, "255,232,150", 0.3 + vurgu * 0.4);
  dongu(c, `elkonak${k}${h}${kar(s) ? 1 : 0}`, 1, 0, 0, 0, [66, 104, 68, 10], g => konakCiz(g, k, { v: h === "d" ? 30 : h === "k" ? -30 : 0, sv, kar: kar(s), mv: mvs(s) }));
  c.translate(60, 1); bayrakCiz(c, k, az ? 1.2 : t, i < 3 ? 90 : 72, { dus: sv ? 1 : 0, hiz: h === "d" ? 4 : h === "k" ? 2 : 3.2, agir: h === "k" ? 0.5 : 0.08, faz: i * 1.7 }); c.restore();
  const B2 = BACALI[k]; if (B2 && !sv && h !== "k" && !az) buhar(c, x + B2[0] * q, y + B2[1] * q, 15, t + i * 2, "ak", 0.5);
  if (sv) nobetci(c, x - 26 * q0, y + 3, t, i);
}
const BACALI = { ven: [33, -88], ita: [33, -88], fra: [37, -97], hab: [30.7, -74], alm: [-36, -86], ing: [4.6, -96], leh: [20, -84], mos: [30, -94], isp: [36, -74], por: [36, -74], kir: [-31, -76], isv: [22, -86], isk: [44, -66] };
const nobetci = (c, x, y, t, i) => person(c, x, y, 40, { act: "stand", t, seed: i + 3, robe: ["#a8283a", "#2f5a78"][i % 2], hat: "bork", sash: "#e8c27a", sade: true, teber: true, dir: 1, yav: "elnob" + i, kal: true });   // savaştaki elçinin kapısında nöbet
export const karsilayan = (c, i, k, t, a) => { const [x, y, q] = KONUM[i]; c.save(); c.globalAlpha *= a; person(c, x + 10 * q, y + 11, 42, { act: "stand", t, seed: i + 9, dir: -1, robe: COUNTRIES[k].col, hat: "takke", hatColor: "#2a1c18", beard: "#4a2e1a", beardLen: 0.3, sade: true, armTo: [0.27, -0.6], frontPose: "open", kal: true }); c.restore(); };
const GEZEN = [[500, 318, 0.8, 1, "#6a4a72", "sarik"], [700, 318, 0.7, -1, "#3a5a5a", "kavuk"], [318, 484, 0.9, 1, "#8a5a2a", "kulah"], [712, 880, 0.8, 1, "#5a6a3a", "sarik"]];
export function canliCiz(c, t, s, az) {
  denizCanli(c, t, 0, W, KIYI + 6, 772, { n: 18, b: 2.2 });
  // kıyı yolunda ve üst yolda yürüyenler
  GEZEN.forEach(([a, b, v, d, robe, hat], i) => { const y = i < 2 ? 340 : 602, boy = i < 2 ? 30 : 37, [p, q] = i < 2 ? [460 + i * 260, 505 + i * 255] : [a, b], L = q - p, u = ((t * v * boy * 0.476 + i * 300) % (2 * L) + 2 * L) % (2 * L), x = u < L ? p + u : q - (u - L); person(c, x, y, boy, { act: "walk", t: t * v, seed: i * 7 + 2, dir: u < L ? 1 : -1, robe, hat, kare: 1, kal: true, yuk: i === 2 ? "cuval" : undefined, ...(i === 2 ? { act: "carry" } : {}) }); void d; });
  // işleyen iki kayık, martılar
  for (const [i, y, v, d, r] of [[0, 668, 9, 1, "#7a4a2a"], [1, 696, 12, -1, "#4f5f4a"]]) { const L = 1500, x = ((t * v + i * 900) % L + L) % L - 150; kayik(c, d > 0 ? x : W - x, y, suBoy(y) * 4.4, t + i * 3, d, { renk: r, n: 2 - i, toh: i + 2, yuk: i === 1 }); }
  if (!az) birds(c, 690, 200, 5, 15, t, 1);
}
export function ruzgarCiz(c, t) { const X = t * 46 % 1700 - 200; birds(c, X, 660 + Math.sin(t * 0.5) * 20, 3, 20, t * 1.2, 1); }   // su üstünde martılar

// at kayığı: geniş, düz dipli; önde kürekçi, arkada sırıkçı. (x, y) su çizgisi, m bir metrenin boyu. atli(c): teknedeki at ile binicisi (10 birim = 1 m)
export function atKayigi(c, x, y, m, t, dir, atli, yol = 0) {
  const q = m / 10, sal = Math.sin(t * 1.4) * 0.5; c.save(); c.translate(x, y + sal * q); c.scale(dir * q, q); c.lineJoin = "round"; oval(c, "rgba(8,30,38,.34)", 0, 1.6, 38, 3.4);
  const r = "#8a5c36"; cokgen(c, koyu(r, 0.5), [[-31, -9], [31, -9], [34, -12.5], [30, -6], [-30, -6], [-34, -12.5]]); cizgi(c, acik(r, 0.1), 1.3, [-34, -12.4], [-29, -9.3], [29, -9.3], [34, -12.4]); cokgen(c, "#5f3f26", [[-29, -6.4], [29, -6.4], [27, -2], [-27, -2]]);
  const a = Math.sin(t * 2.1), adam = (X, o, ad) => seyrek(c, ad, X, -4, [9, 24, 11, 3], dir + "|" + (yol ? 1 : 0), g => person(g, 0, 0, 18, { t, sade: true, kal: true, golge: false, ...o }), 90);
  adam(-24, { act: "stand", dir: 1, seed: 4, robe: "#e8dec6", trim: "#c9a86a", sash: "#a8323a", hat: "takke", hatColor: "#a8323a", salvar: "#2f4a66", beard: null, biyik: "#3a2414", kilik: "yelek", ustRenk: "#3f5f7a", armTo: [0.24, -0.62], backTo: [0.16, -0.5] }, "elkayA"); cizgi(c, "#c9a064", 0.9, [-24 + 0.3 - a * (yol ? 1.6 : 0.2), -24], [-17.4 + a * (yol ? 2.4 : 0.2), 2.5]);
  if (atli) atli(c);
  c.fillStyle = dusey(c, -9, 2, acik(r, 0.24), koyu(r, 0.42)); c.beginPath(); c.moveTo(-34, -12.4); c.quadraticCurveTo(-27, -7.4, -20, -7.2); c.lineTo(20, -7.2); c.quadraticCurveTo(27, -7.4, 34, -12.4); c.quadraticCurveTo(32, -3, 25, 1.4); c.lineTo(-25, 1.4); c.quadraticCurveTo(-32, -3, -34, -12.4); c.fill(); for (const y0 of [-5, -2.4]) { c.strokeStyle = "rgba(40,18,8,.5)"; c.lineWidth = 0.34; c.beginPath(); c.moveTo(-31, y0 - 3); c.quadraticCurveTo(-26, y0, -20, y0); c.lineTo(20, y0); c.quadraticCurveTo(26, y0, 31, y0 - 3); c.stroke(); } c.strokeStyle = "#a8323a"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-33.4, -11.6); c.quadraticCurveTo(-27, -6.6, -20, -6.4); c.lineTo(20, -6.4); c.quadraticCurveTo(27, -6.6, 33.4, -11.6); c.stroke();
  c.strokeStyle = "rgba(240,250,252,.6)"; c.lineWidth = 0.7; c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo(-29 + i * 4.2, 1.5 + Math.sin(i * 1.3 + t * 2.6) * 0.5); c.stroke(); if (yol) for (let i = 0; i < 4; i++) { const u = (t * 0.9 + i / 4) % 1; oval(c, `rgba(244,252,253,${0.5 * (1 - u)})`, -30 - u * 20, 1.6 + Math.sin(i * 5) * 0.8, 3 + u * 4, 0.6); } c.restore();
}

// ============================================================ atlı elçimiz ve yolu
const ELCIM = { robe: "#24427a", trim: "#e8c27a", sash: "#e8c27a", beard: "#3a2414", beardLen: 0.5, mektup: true, cape: false, seed: 3, skin: "#d8a880" }, TAKIM = { eyer: { col: "#8a1f2c", trim: "#f0c860", gold: true }, yular: { col: "#5a2a1a", metal: "#f0c860" } };
export const atliBoy = y => boyu(y) * 1.88;
export function atliCiz(c, x, y, s, t, dir, yuru) {   // s: atın boyu (1,88 m); yürüyen at her karede, duran at seyrek yenilenir
  const ciz = (g, T) => { g.save(); g.scale(dir, 1); flatHorse(g, 0, 0, s, T, { ...hasAt(1), walk: yuru ? 1.5 : 0, rider: ELCIM, tack: TAKIM }); g.restore(); };
  if (yuru) { c.save(); c.translate(x, y); ciz(c, t); c.restore(); } else seyrek(c, "elatli", x, y, [s * 0.82, s * 1.5, s * 0.82, s * 0.12], dir + "|" + Math.round(s), g => ciz(g, t), 90);
}
// yolun u anı (0..1): önce rıhtımın kenarına, sonra kayıkla karşıya, sonra yokuştan konağın kapısına
const L1 = 0.24, L2 = 0.62, KBAS = [470, 726], KSON = i => [i % 3 === 2 ? 800 : 400, 640];
const nokta = (L, u) => { const D = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])), T = D.reduce((a, b) => a + b, 0); let r = k01(u) * T; for (let i = 0; i < D.length; i++) { if (r <= D[i] || i === D.length - 1) { const q = D[i] ? Math.min(1, r / D[i]) : 1; return [L[i][0] + (L[i + 1][0] - L[i][0]) * q, L[i][1] + (L[i + 1][1] - L[i][1]) * q, L[i + 1][0] - L[i][0]]; } r -= D[i]; } return [...L[L.length - 1], 1]; };
export function yolcu(i, u) {
  const [bx, by] = KBAS, [sx, sy] = KSON(i), a = yumusak(k01((u - L1) / (L2 - L1))), kx = bx + (sx - bx) * a, ky = by + (sy - by) * a, kd = sx > bx ? 1 : -1, [x, y, q] = KONUM[i], ust = i < 3, X0 = SOK[i % 3 === 2 ? 1 : 0];
  const kay = { x: kx, y: ky, m: suBoy(ky), dir: kd, yol: u > L1 && u < L2 ? 1 : 0 }; if (u < L1) { const [X, Y, d] = nokta([ATLI, [330, 800], [452, 748]], u / L1); return { kay, x: X, y: Y, s: atliBoy(Y), dir: d >= 0 ? 1 : -1 }; } if (u < L2) return { kay, binik: true, x: kx, y: ky };
  const hx = x - (i % 3 === 2 ? 1 : i % 3 === 1 ? 1 : -1) * 78 * (q / 1.98), L = [[sx, 606], [X0[0], yol2(X0[0]) + 14]]; if (ust) { for (let Y = 520; Y > 350; Y -= 34) L.push([sokX(X0[0], X0[1], Y), Y]); L.push([X0[0], yol1(X0[0]) + 11]); } L.push([(hx + X0[0]) / 2, (ust ? yol1 : yol2)((hx + X0[0]) / 2) + (ust ? 11 : 14)], [hx, (ust ? yol1 : yol2)(hx) + (ust ? 11 : 14)]); const [X, Y, d] = nokta(L, yumusak(k01((u - L2) / (1 - L2)))); return { kay, x: X, y: Y, s: 54 * (0.86 + 0.14 * k01((Y - 330) / 240)), dir: Math.abs(d) < 0.5 ? 1 : d > 0 ? 1 : -1 };
}
export const kayikBekle = t => ({ x: KBAS[0], y: KBAS[1], m: suBoy(KBAS[1]), dir: -1, yol: 0, t });
export const kayikDon = (i, u) => { const [a, b] = KSON(i), q = yumusak(k01(u)), x = a + (KBAS[0] - a) * q, y = b + (KBAS[1] - b) * q; return { x, y, m: suBoy(y), dir: KBAS[0] > a ? 1 : -1, yol: u > 0 && u < 1 ? 1 : 0 }; };
export const teknedeAt = (t, dir) => g => { g.save(); g.scale(1, 1); flatHorse(g, 3, -3.4, 18.8, t, { ...hasAt(1), walk: 0, rider: ELCIM, tack: TAKIM, golge: false }); g.restore(); void dir; };
// bağlama direkleri: heyet yoldayken rıhtımda boş at kazığı, yalak, asılı eyer örtüsü
export function bosYer(c, s) {
  const [x, y] = ATLI, m = boyu(y) / 10, k = kar(s); c.save(); c.translate(x, y); c.scale(m, m); oval(c, "rgba(24,12,8,.3)", 1, 0.4, 15, 1.4); for (const d of [-11, 11]) { kut(c, yatay(c, d - 0.7, d + 0.7, "#8a6242", [0.4, "#6a452a"], [1, "#3c2414"]), d - 0.6, -11.5, 1.2, 11.5); oval(c, k ? "#f7fafc" : "#8a6242", d, -11.5, 0.8, 0.34); } kut(c, dusey(c, -10.3, -9.1, "#a87a50", "#5c3a20"), -13, -10.3, 26, 1.1); cokgen(c, "#8a1f2c", [[-7, -10.5], [-0.4, -10.5], [-0.8, -3.4], [-6.6, -3.4]]); c.strokeStyle = "#e8c05a"; c.lineWidth = 0.34; c.strokeRect(-6.3, -10, 5.2, 5.9); for (let i = 0; i < 12; i++) cizgi(c, "#e8c05a", 0.2, [-6.500 + i * 0.5, -3.4], [-6.500 + i * 0.5, -2.5]); c.strokeStyle = "#c9a064"; c.lineWidth = 0.4; c.beginPath(); c.moveTo(5, -9.4); c.quadraticCurveTo(4, -4, 6, -3); c.quadraticCurveTo(8.4, -4, 7, -9.4); c.stroke();
  cokgen(c, "#6d625a", [[1.6, 0.6], [12.5, 0.6], [13.3, -2.9], [0.8, -2.9]]); kut(c, "#8d8278", 0.6, -3.3, 13, 0.7); kut(c, k ? "#e4edf2" : "#6fa0ae", 1.4, -3.1, 11.4, 0.34); c.restore();
}

// ============================================================ kapıdakiler
const NOB = [{ x: 846, robe: "#a8283a", trim: "#e8c27a", beard: "#3a2414", beardLen: 0.35, seed: 3, dir: 1 }, { x: 1154, robe: "#a8283a", trim: "#e8c27a", beard: null, biyik: "#2a1a10", seed: 8, dir: -1 }];
export const muhafiz = (c, t) => NOB.forEach((q, i) => person(c, q.x, 862, boyu(862) * 1.8, { act: "stand", t: t + i * 2, hat: "bork", sash: "#e8c27a", sade: true, kal: true, yav: "elmuh" + i, teber: true, ...q }));
export const FRENK = { robe: "#2b2b38", trim: "#c9b48a", inner: "#f4ecdc", hat: "takke", hatColor: "#1c1a22", beard: "#6a4a2a", beardLen: 0.34, sash: "#6a5030", yaka: "kurk", fur: "#5a3c26", seed: 5, sade: true, kal: true };
export const elciCiz2 = (c, x, y, t, yuru, dir = 1) => person(c, x, y, boyu(ELCI[1]) * 1.8, { act: yuru ? "walk" : "stand", t, dir, ...(yuru ? {} : { armTo: [0.155, -0.56], backTo: [0.05, -0.545], yav: "elelci" }), ...FRENK });
export function bekleyenler(c, t, s, elci) {   // kapının önünde bekleyen elçi, tercümanı, hediye sandıkları
  const [x, y] = ELCI, m = boyu(y) * 1.8; sandik(c, x - 176, y - 16, 62, "#7a4a26", kar(s)); sandik(c, x - 138, y + 6, 54, "#5f4630", kar(s)); person(c, x - 88, y - 10, m * 0.95, { act: "stand", t: t + 3, dir: 1, seed: 12, robe: "#6a3a34", trim: "#d8b46a", inner: "#efe4cc", hat: "kulah", beard: null, biyik: "#4a2c18", sade: true, kal: true, yav: "elter", armTo: [0.035, -0.5], backTo: [-0.03, -0.495] }); if (elci) { elciCiz2(c, x, y, t, false); mektup(c, x, y, m); }
}
const mektup = (c, x, y, m) => { c.save(); c.translate(x + m * 0.15, y - m * 0.565); c.rotate(-0.24); kut(c, yatay(c, -m * 0.1, m * 0.1, "#f8efd6", [0.5, "#efe0b8"], [1, "#cdb684"]), -m * 0.1, -m * 0.022, m * 0.2, m * 0.044); for (const d of [-1, 1]) oval(c, "#d9c592", d * m * 0.1, 0, m * 0.01, m * 0.022); kut(c, "#a8242e", -m * 0.012, -m * 0.026, m * 0.024, m * 0.052); cizgi(c, "#a8242e", m * 0.01, [0, m * 0.02], [-m * 0.012, m * 0.07]); cizgi(c, "#a8242e", m * 0.01, [0, m * 0.02], [m * 0.02, m * 0.066]); c.restore(); };
function sandik(c, x, y, w, r, k) {   // demir kuşaklı hediye sandığı
  const h = w * 0.5; oval(c, "rgba(24,12,8,.36)", x + w * 0.06, y, w * 0.6, w * 0.08); tahta(c, x - w / 2, y - h, w, h, r, h / 3, { toh: x | 0 }); kut(c, yatay(c, x - w / 2, x + w / 2, "rgba(255,240,210,.2)", [0.5, "rgba(40,16,8,0)"], [1, "rgba(30,12,8,.34)"]), x - w / 2, y - h, w, h); c.fillStyle = dusey(c, y - h * 1.5, y - h, acik(r, 0.3), koyu(r, 0.1)); c.beginPath(); c.moveTo(x - w * 0.52, y - h); c.quadraticCurveTo(x - w * 0.52, y - h * 1.5, x - w * 0.34, y - h * 1.52); c.lineTo(x + w * 0.34, y - h * 1.52); c.quadraticCurveTo(x + w * 0.52, y - h * 1.5, x + w * 0.52, y - h); c.closePath(); c.fill(); kut(c, "rgba(24,8,4,.5)", x - w * 0.52, y - h * 1.02, w * 1.04, h * 0.06);
  for (const d of [-0.32, 0.32]) { kut(c, "#c9a04a", x + w * d - w * 0.035, y - h * 1.5, w * 0.07, h * 1.5); for (let i = 0; i < 5; i++) oval(c, "#f2d68a", x + w * d, y - h * (0.14 + i * 0.3), w * 0.012, w * 0.012); } kut(c, "#e0b85a", x - w * 0.07, y - h * 1.08, w * 0.14, h * 0.34); oval(c, "#3a2414", x, y - h * 0.92, w * 0.018, w * 0.022); if (k) karSer(c, x - w * 0.36, y - h * 1.52, w * 0.72, h * 0.12, 3);
}
// bayram ayı: rıhtımda iki direk arasında kandil dizileri
export function kandiller(c, t) {
  const A = [306, 640], Z = [806, 640], y = 590; for (const x of [306, 806]) { cizgi(c, "#6a4426", 6, [x, KENAR + 2], [x, y - 14]); oval(c, "#e6bc58", x, y - 18, 5, 6); } for (const [sark, n, r] of [[12, 15, 5], [30, 17, 4.4]]) { const P = u => [A[0] + (Z[0] - A[0]) * u, y - 8 + Math.sin(u * Math.PI) * sark]; c.strokeStyle = "rgba(60,36,20,.8)"; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i <= 24; i++) c.lineTo(...P(i / 24)); c.stroke(); for (let i = 1; i < n; i++) { const [x, Y] = P(i / n), a = 0.5 + 0.12 * Math.sin(t * 5 + i * 2); isik(c, x, Y + 10, 17, "255,206,110", a * 0.5); cizgi(c, "rgba(60,36,20,.8)", 0.9, [x, Y], [x, Y + 6]); c.fillStyle = ["#f2c45a", "#e68a4a", "#f6dc92"][i % 3]; c.beginPath(); c.moveTo(x - r, Y + 6); c.lineTo(x + r, Y + 6); c.quadraticCurveTo(x + r, Y + 15, x, Y + 17); c.quadraticCurveTo(x - r, Y + 15, x - r, Y + 6); c.fill(); oval(c, "#fff6d8", x, Y + 9, r * 0.44, r * 0.7); } }
}
void siva; void kirp; void alem;
