// Haliç'in dibi (2.52): balıkçının ağı altın bir kupa çıkarır; çamurda eski bir gemi yatmaktadır. Kabuk elmasa.js masaOyunu.
//  Basılı tut: dalgıç parmağına yüzer. Bulduğunu tunç çanın sepetine bırakır; çanın içinde hava vardır. Sekiz parça toplanınca iş biter.
//  Karanlıkta büyük bir şey dolaşır: önce gözleri yanar, sonra geçer. Değerse nefes gider, elindeki düşer. En dipteki tunç baş iki parça sayılır.
//  Dünya: x 0–1 (ekran eni), y piksel (su yüzü 60, dip 1150). Kamera dalgıcı izler.
import { _t } from "./i18n.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { k01, has, yumusak } from "./canli.js";
import { logEv } from "./realm.js";
import { COUNTRIES } from "./world.js";
import { courtFx as fx } from "./court.js";

export const SURE = 80, HEDEF = 8; const DIP = 1180, NEFES = 14, CAN = [0.5, 500], HIZ = 132, YUK = 2;
const MAL = [["testi", 0.2, 640], ["kupa", 0.78, 690], ["sandik", 0.5, 800], ["migfer", 0.14, 850], ["testi", 0.86, 900], ["sandik", 0.3, 1010], ["kupa", 0.7, 1050], ["migfer", 0.9, 1100], ["sikke", 0.36, 905], ["sikke", 0.62, 940], ["bas", 0.52, 1122]];
const Y = {
  kur(O) {
    if (O.p) { return; }
    O.p = [0.5, 150]; O.v = [0, 0]; O.yon = 1; O.nef = NEFES; O.el2 = []; O.sepet = []; O.mal = MAL.map(([k, x, y]) => ({ k, x, y })); O.cam = O.b[1] < O.b[0] ? -52 : 0; O.sn = 0; O.can = 0; O.cek = 0; O.balik = null; O.bs = 3;
  },
  hedef(O, x, y) { O.git = [x / O.b[0], y + O.cam]; },
  bas(O, x, y) { Y.hedef(O, x, y); }, oyna(O, x, y) { Y.hedef(O, x, y); }, birak(O) { O.git = null; },
  ipucu: O => [[O.b[0] * 0.5, O.b[1] * 0.35], [O.b[0] * 0.5, O.b[1] * 0.75]],
  adim(O, dt) {
    const W = O.b[0]; O.sn += dt; let [x, y] = O.p;
    if (O.cek) { y -= 420 * dt; if (y <= CAN[1] + 24) { y = CAN[1] + 24; x = CAN[0]; O.cek = 0; O.nef = NEFES; } O.p = [x + (CAN[0] - x) * dt * 3, y]; return; }
    if (O.git) { const dx = (O.git[0] - x) * W, dy = O.git[1] - y, d = Math.hypot(dx, dy), s = HIZ * (1 - O.el2.length * 0.14) * k01(d / 26); O.v[0] += (d ? dx / d * s - O.v[0] : 0) * Math.min(1, dt * 5); O.v[1] += (d ? dy / d * s - O.v[1] : 0) * Math.min(1, dt * 5); }
    else { O.v[0] *= 1 - Math.min(1, dt * 2.4); O.v[1] += (-9 - O.v[1]) * Math.min(1, dt * 1.6); }
    if (Math.abs(O.v[0]) > 8) O.yon = Math.sign(O.v[0]); x = Math.max(0.04, Math.min(0.96, x + O.v[0] * dt / W)); y = Math.max(74, Math.min(DIP - 38, y + O.v[1] * dt)); O.p = [x, y];
    const can = Math.hypot((x - CAN[0]) * W, y - CAN[1] - 14) < 46, ust = y < 90;
    if (can || ust) { if (O.nef < NEFES - 3 && !O.nefs) { sound("nefes"); O.nefs = 1; } O.nef = Math.min(NEFES, O.nef + dt * 16); if (O.nef >= NEFES) O.nefs = 0; } else { O.nefs = 0; O.nef -= dt; }
    if (can && O.el2.length) { for (const m of O.el2) O.sepet.push(m.k); O.el2 = []; sound("altin"); titre(25); O.dolu = O.t; if (Y.say(O) >= HEDEF) return O.bit(true); O.mesaj = [Y.say(O) + "/" + HEDEF, O.t]; }
    if (O.nef < 6 && O.sn - (O.kalpT ?? -9) > 0.35 + O.nef * 0.11) { O.kalpT = O.sn; sound("kalp"); titre(12); }
    if (O.nef <= 0) { O.cek = 1; for (const m of O.el2) { m.al = 0; } O.el2 = []; O.kalan -= 4; O.mesaj = [_t("Nefesin bitti! İp çekiyor"), O.t]; titre([60, 40, 60]); return; }
    for (const m of O.mal) if (!m.al && O.el2.length < YUK && Math.hypot((m.x - x) * W, m.y - y) < 30) { m.al = 1; O.el2.push(m); sound(m.k === "bas" ? "gicirti" : "pick"); titre(m.k === "bas" ? [30, 60, 90] : 15); if (m.k === "bas") { O.bas_ = O.t; O.mesaj = [_t("Tunç baş gözlerini açtı"), O.t]; } else if (O.el2.length === YUK && (O.uy = (O.uy || 0) + 1) < 3) O.mesaj = [_t("Elin doldu: çana dön"), O.t]; }
    // karanlıktaki
    O.bs -= dt; if (!O.balik && O.bs <= 0 && y > 580) { const yon = Math.random() < 0.5 ? 1 : -1; O.balik = { yon, y: Math.max(610, y + (Math.random() - 0.5) * 40), t: 0 }; sound("dron"); }
    const B = O.balik; if (B) { B.t += dt; if (B.t < 1.5) B.y += (Math.max(610, y) - B.y) * dt * 0.7; B.x = B.t < 1.5 ? (B.yon > 0 ? -0.02 : 1.02) : (B.yon > 0 ? -0.02 + (B.t - 1.5) * 0.62 : 1.02 - (B.t - 1.5) * 0.62);
      if (B.t > 1.5 && !B.vur && Math.abs(B.x - x) * W < 58 && Math.abs(B.y - y) < 34) { B.vur = 1; O.nef = Math.max(1.5, O.nef - 6.5); O.vurT = O.t; O.v = [B.yon * 260, -60]; sound("nareke"); titre([80, 40, 80]); const m = O.el2.pop(); if (m) { m.al = 0; m.x = Math.max(0.08, Math.min(0.92, x)); m.y = Math.min(1120, y + 50); } }
      if (B.t > 3.9) { O.balik = null; O.bs = 1.8 + Math.random() * 2.6; } }
  },
  say: O => O.sepet.reduce((n, k) => n + (k === "bas" ? 2 : 1), 0),
  ciz(c, O, t) {
    const dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; if (O.dok && !O.son) Y.adim(O, dt); const [W, H] = O.b, [px, y] = O.p, x = px * W, he = Math.max(H < W ? -52 : 0, Math.min(DIP - H, y - H * 0.5)); O.cam += (he - O.cam) * Math.min(1, dt * 4); const K = O.cam;
    const sol = -500, en = W + 1000; c.save(); c.translate(0, -K);
    c.fillStyle = dusey(c, ["#3f9aa6", "#1d6a80", "#0d3f58", "#082438", "#05131f"], 0, DIP); c.fillRect(sol, -500, en, DIP + 1000);
    if (K < 420) { c.fillStyle = dusey(c, ["#f4c98a", "#e8a878"], -200, 60); c.fillRect(sol, -500, en, 560); cokgen(c, "#7a5a78", [[sol, 60], [sol, 34], ...Array.from({ length: 24 }, (_, i) => [sol + i * en / 23, 34 - 14 * has(i) - (i % 5 === 2 ? 12 : 0)]), [W + 500, 60]]);
      c.globalCompositeOperation = "lighter"; for (let i = 0; i < 6; i++) { const a = W * (i + 0.3) / 6 + Math.sin(t * 0.4 + i) * 12; c.fillStyle = dusey(c, ["rgba(255,240,190,.2)", "rgba(255,240,190,0)"], 60, 440); c.beginPath(); c.moveTo(a, 60); c.lineTo(a + 34, 60); c.lineTo(a - 40, 440); c.lineTo(a - 110, 440); c.fill(); } c.globalCompositeOperation = "source-over";
      for (let i = 0; i < 26; i++) ciz(c, "rgba(255,250,230,.55)", 2, [[sol + i * 66 + Math.sin(t + i) * 8, 61 + Math.sin(t * 2 + i) * 2], [sol + i * 66 + 34 + Math.sin(t + i) * 8, 61 + Math.sin(t * 2 + i + 1) * 2]]); kayik(c, W * 0.5, 58 + Math.sin(t * 1.4) * 2); }
    for (let i = 0; i < 18; i++) { const by = 130 + has(i) * 420, s = has(i + 4) > 0.5 ? 1 : -1, bx = ((has(i * 7) * en + t * 26 * s) % en + en) % en + sol; if (by < K - 20 || by > K + H + 20) continue; const r = 4 + has(i) * 3; cokgen(c, i % 3 ? "#8fd0d0" : "#e8c27a", [[bx + s * r * 1.6, by], [bx, by - r * 0.7], [bx - s * r * 1.4, by], [bx, by + r * 0.7]]); cokgen(c, i % 3 ? "#6ab0b4" : "#c89a4a", [[bx - s * r, by], [bx - s * r * 2.2, by - r * 0.7], [bx - s * r * 2.2, by + r * 0.7]]); }
    if (K + H > 560) batik(c, W, t);
    for (const m of O.mal) if (!m.al) { const q = 0.5 + 0.5 * Math.sin(t * 2.6 + m.x * 9); isik(c, m.x * W, m.y, 30 + q * 8, m.k === "bas" ? "120,255,200" : "255,214,110", 0.4 + 0.2 * q); mal(c, m.k, m.x * W, m.y, 1, t); }
    // çan
    { const cx = CAN[0] * W + Math.sin(t * 0.7) * 3, cy = CAN[1], n = Y.say(O); ciz(c, "#8a7450", 3, [[cx, 60], [cx, cy - 34]]); isik(c, cx, cy + 12, 90, "255,226,150", 0.42); c.fillStyle = dusey(c, ["#e0b860", "#a8762c", "#6e4a1a"], cy - 36, cy + 22); c.beginPath(); c.moveTo(cx - 36, cy + 20); c.quadraticCurveTo(cx - 32, cy - 34, cx, cy - 36); c.quadraticCurveTo(cx + 32, cy - 34, cx + 36, cy + 20); c.fill(); ciz(c, "#f4dc98", 2.4, [[cx - 39, cy + 20], [cx + 39, cy + 20]]); kutu(c, "rgba(255,240,190,.45)", cx - 30, cy + 8, 60, 10, 4); ciz(c, "#6a4a24", 1.6, [[cx - 24, cy + 22], [cx - 20, cy + 44]]); ciz(c, "#6a4a24", 1.6, [[cx + 24, cy + 22], [cx + 20, cy + 44]]); kutu(c, "#7a5228", cx - 24, cy + 42, 48, 16, 4); for (let i = 0; i < 5; i++) ciz(c, "#a87c40", 1.4, [[cx - 20 + i * 10, cy + 43], [cx - 20 + i * 10, cy + 57]]); for (let i = 0; i < Math.min(5, n); i++) oval(c, "#ffd76a", cx - 16 + i * 8, cy + 41, 4.4); const u = t - (O.dolu ?? -9); if (u < 0.8) isik(c, cx, cy + 40, 60 * u + 20, "255,230,130", 1 - u / 0.8); }
    const B = O.balik; if (B && B.x != null) buyuk(c, B, W, t);
    dalgic(c, x, y, O, t);
    c.restore();
    // karanlık: derine indikçe ışık daralır
    const d = k01((y - 330) / 420), sy = y - K; if (d > 0) { const ti = 1 + 0.03 * Math.sin(t * 7) * Math.sin(t * 3.1), R = (330 - d * 165) * ti * (O.bas_ && O.t - O.bas_ < 1.6 ? 0.6 + 0.4 * Math.abs(Math.sin(O.t * 14)) : 1), g = c.createRadialGradient(x + O.yon * 16, sy, 20, x + O.yon * 16, sy, R); g.addColorStop(0, "rgba(2,8,18,0)"); g.addColorStop(0.55, `rgba(2,8,18,${0.3 * d})`); g.addColorStop(1, `rgba(2,8,18,${0.88 * d})`); c.fillStyle = g; c.fillRect(sol, -500, en, H + 1000);
      if (B && B.x != null) { const ex = B.x * W + B.yon * 62, ey = B.y - K - 6, a = B.t < 1.5 ? k01(B.t * 1.4) : 1; for (const q of [0, 1]) { isik(c, ex - B.yon * q * 17, ey, 16, "190,255,170", 0.8 * a); c.globalAlpha = a; oval(c, "#eaffc8", ex - B.yon * q * 17, ey, 4, 5); oval(c, "#0a1a10", ex - B.yon * q * 17 + B.yon, ey, 1.4, 4.4); c.globalAlpha = 1; } } }
    if (O.t - (O.vurT ?? -9) < 0.5) { c.fillStyle = `rgba(200,30,40,${0.35 * (1 - (O.t - O.vurT) * 2)})`; c.fillRect(sol, -500, en, H + 1000); }
    gosterge(c, O, W, H, t);
  },
};
function gosterge(c, O, W, H, t) {   // solda nefes, sağda sepet
  const h = 150, x = 18, y = H / 2 - h / 2 + 10, q = k01(O.nef / NEFES), az = q < 0.3; kutu(c, "rgba(8,14,28,.62)", x - 8, y - 30, 30, h + 40, 13); kutu(c, "rgba(255,255,255,.14)", x, y, 14, h, 7); if (q > 0.02) kutu(c, az ? (Math.sin(t * 10) > 0 ? "#ff7a6a" : "#d8443a") : "#8fe0f0", x, y + h * (1 - q), 14, h * q, Math.min(7, h * q / 2)); for (const [a, b, r] of [[4, -13, 4.4], [11, -19, 3], [9, -9, 2]]) { c.strokeStyle = "#d8f4fa"; c.lineWidth = 1.5; c.beginPath(); c.arc(x + a, y + b, r, 0, 7); c.stroke(); }
  const n = Y.say(O), sx = W - 24, s0 = y + 8; kutu(c, "rgba(8,14,28,.62)", sx - 14, s0 - 16, 28, HEDEF * 18 + 12, 13); for (let i = 0; i < HEDEF; i++) { const cy = s0 + i * 18, d = i >= HEDEF - n, e = !d && i >= HEDEF - n - O.el2.reduce((a, m) => a + (m.k === "bas" ? 2 : 1), 0); oval(c, d ? "#ffd15a" : e ? "rgba(255,209,90,.4)" : "rgba(255,255,255,.14)", sx, cy, 6.4); if (d) oval(c, "#fff0b8", sx - 2, cy - 2, 2.4); }
}
function kayik(c, x, y) { cokgen(c, "#6a3a22", [[x - 62, y - 10], [x + 66, y - 10], [x + 44, y + 9], [x - 42, y + 9]]); ciz(c, "#c8323a", 3, [[x - 60, y - 9], [x + 64, y - 9]]); for (const [a, k] of [[-24, "#2f6b55"], [26, "#7a2a3a"]]) { kutu(c, k, x + a - 9, y - 30, 18, 22, 6); oval(c, "#d8a87c", x + a, y - 36, 6.6); oval(c, "#f4ecd8", x + a, y - 42, 9, 5.4); } }
function batik(c, W, t) {   // yan yatmış eski kadırga
  const w = W, z = 1150; c.fillStyle = dusey(c, ["#2a3a3e", "#131e24"], z - 40, z + 60); c.beginPath(); c.moveTo(-500, z - 10); for (let i = 0; i <= 20; i++) c.lineTo(-500 + (w + 1000) * i / 20, z - 14 - 12 * has(i)); c.lineTo(w + 500, DIP + 600); c.lineTo(-500, DIP + 600); c.fill();
  cokgen(c, "#2e241e", [[w * 0.02, 900], [w * 0.16, 1140], [w * 0.88, 1146], [w * 1.0, 930], [w * 0.9, 960], [w * 0.62, 1000], [w * 0.36, 985], [w * 0.12, 930]]); cokgen(c, "#1a1412", [[w * 0.1, 950], [w * 0.2, 1120], [w * 0.84, 1126], [w * 0.92, 975], [w * 0.62, 1014], [w * 0.36, 1000]]);
  for (let i = 0; i < 9; i++) { const a = w * (0.13 + i * 0.09); c.strokeStyle = "#4a3a2c"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(a, 1132); c.quadraticCurveTo(a - 16 + i * 3, 1010, a - 8 + i * 2, (i % 3 === 1 ? 960 : 880) + has(i) * 40); c.stroke(); c.strokeStyle = "#6a5640"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(a - 2, 1120); c.quadraticCurveTo(a - 18 + i * 3, 1010, a - 10 + i * 2, 900 + has(i) * 40); c.stroke(); }
  ciz(c, "#3c2e24", 13, [[w * 0.56, 1100], [w * 0.7, 660]]); ciz(c, "#3c2e24", 7, [[w * 0.53, 742], [w * 0.86, 800]]); c.fillStyle = "rgba(150,170,160,.2)"; c.beginPath(); c.moveTo(w * 0.55, 748); c.quadraticCurveTo(w * 0.66, 860 + Math.sin(t) * 8, w * 0.6, 900); c.lineTo(w * 0.72, 850 + Math.sin(t * 1.3) * 10); c.lineTo(w * 0.84, 800); c.fill();
  for (const [u, y0, h] of [[0.06, 1140, 130], [0.26, 1140, 90], [0.44, 1140, 70], [0.8, 1140, 110], [0.95, 1140, 160], [0.12, 1140, 70]]) for (let j = -1; j < 2; j++) { c.strokeStyle = j ? "#1f5a48" : "#2f7a5c"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); const a = u * w + j * 9; c.moveTo(a, y0); c.bezierCurveTo(a + Math.sin(t + u * 9) * 14, y0 - h * 0.4, a - Math.sin(t * 0.8 + j) * 16, y0 - h * 0.7, a + Math.sin(t * 0.9 + u * 5 + j) * 20, y0 - h + j * 14); c.stroke(); }
  for (const [u, y0] of [[0.02, 700], [0.98, 640], [0.03, 860]]) { cokgen(c, "#16262e", [[u * w - 80, y0 + 80], [u * w - 40, y0 - 30], [u * w + 24, y0 - 44], [u * w + 70, y0 + 20], [u * w + 60, y0 + 90]]); cokgen(c, "#223a42", [[u * w - 40, y0 - 30], [u * w + 24, y0 - 44], [u * w + 10, y0], [u * w - 30, y0 + 10]]); }
}
function mal(c, k, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (k === "testi") { c.rotate(0.3); oval(c, "#b8683a", 0, 3, 11, 14); kutu(c, "#b8683a", -4, -17, 8, 12, 2); kutu(c, "#d88a54", -6, -19, 12, 4, 2); c.strokeStyle = "#d88a54"; c.lineWidth = 2.4; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 7, -8, 6, q > 0 ? -1.4 : 1.7, q > 0 ? 1.4 : 4.6); c.stroke(); } ciz(c, "#4a2414", 2, [[-9, 2], [-4, 5], [0, 1], [4, 5], [9, 2]]); }
  else if (k === "kupa") { cokgen(c, "#e8b83c", [[-12, -14], [12, -14], [7, 3], [-7, 3]]); oval(c, "#fff0a8", 0, -14, 12, 3.4); kutu(c, "#c8922a", -2.4, 2, 5, 9, 1); oval(c, "#e8b83c", 0, 12, 9, 3); oval(c, "#c22a30", 0, -6, 2.8); }
  else if (k === "sandik") { kutu(c, "#5e3a1e", -17, -5, 34, 18, 2); kutu(c, "#7e5228", -17, -15, 34, 11, 5); ciz(c, "#d8a83c", 2.6, [[-17, -4], [17, -4]]); kutu(c, "#ffd76a", -3.4, -7, 7, 8, 2); for (const q of [-11, 11]) kutu(c, "#c8922a", q - 1.6, -14, 3.2, 26, 1); }
  else if (k === "sikke") { for (const [a, b] of [[-8, 6], [6, 7], [0, 3], [-4, -1], [9, 1], [2, -4]]) { oval(c, "#a8761c", a, b + 1.6, 6, 3.6); oval(c, "#ffd45a", a, b, 6, 3.6); oval(c, "#fff0b0", a - 1.6, b - 1, 2, 1); } }
  else if (k === "migfer") { c.fillStyle = "#9aa4a8"; c.beginPath(); c.arc(0, 2, 13, Math.PI, 0); c.lineTo(13, 10); c.lineTo(6, 10); c.lineTo(5, 3); c.lineTo(-5, 3); c.lineTo(-6, 10); c.lineTo(-13, 10); c.fill(); cokgen(c, "#e0b050", [[-3, -10], [3, -10], [1, -21], [-1, -21]]); ciz(c, "#e0b050", 2, [[-13, 2], [13, 2]]); }
  else { oval(c, "#2f7a62", 0, 0, 14, 17); for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8); c.strokeStyle = i % 2 ? "#3f9a78" : "#256650"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(Math.cos(a) * 11, Math.sin(a) * 13); c.quadraticCurveTo(Math.cos(a) * 20 + Math.sin(t * 2 + i) * 4, Math.sin(a) * 20, Math.cos(a + 0.2) * 22, Math.sin(a) * 23 + Math.sin(t * 2 + i) * 3); c.stroke(); } ciz(c, "#164a38", 2, [[-5, 8], [0, 6.6], [5, 8]]); ciz(c, "#164a38", 1.8, [[0, -2], [-1.6, 3], [1.6, 3.4]]); for (const q of [-5.4, 5.4]) { oval(c, "#d8ffe8", q, -3, 3.4, 2.6); oval(c, "#0a3020", q, -3, 1.2, 2.4); } }
  c.restore();
}
function buyuk(c, B, W, t) {   // dev yayın balığı
  const x = B.x * W, y = B.y, s = B.yon; c.save(); c.translate(x, y); c.scale(s, 1); c.globalAlpha = B.t < 1.5 ? 0.35 : 0.95; const k = q => Math.sin(t * 6 + q * 0.03) * (4 + -q * 0.05); c.fillStyle = dusey(c, ["#1a2c30", "#34484a", "#8a9488"], -30, 34); c.beginPath(); c.moveTo(84, 6); c.quadraticCurveTo(70, -32, 20, -30); c.quadraticCurveTo(-60, -28 + k(-60), -170, -4 + k(-170)); c.quadraticCurveTo(-60, 20 + k(-60), 10, 30); c.quadraticCurveTo(66, 32, 84, 6); c.fill(); cokgen(c, "#1a2c30", [[-150, -4 + k(-150)], [-206, -26 + k(-206)], [-196, 24 + k(-196)]]); cokgen(c, "#14242a", [[0, -28], [-22, -50], [-38, -26]]); ciz(c, "#0a1418", 3, [[82, 10], [54, 14], [36, 10]]); for (let i = 0; i < 5; i++) cokgen(c, "#e8e8d0", [[76 - i * 8, 10], [73 - i * 8, 17], [70 - i * 8, 11]]); for (const q of [-1, 1]) { c.strokeStyle = "#5a6a66"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(80, q > 0 ? 14 : -4); c.quadraticCurveTo(112, q * 24 + Math.sin(t * 3) * 8, 126, q * 34 + Math.sin(t * 3 + 1) * 10); c.stroke(); } c.restore();
}
function dalgic(c, x, y, O, t) {
  const hz = Math.hypot(...O.v), a = O.cek || hz < 14 ? -1.35 : Math.atan2(O.v[1], Math.abs(O.v[0])), s = O.yon, te = Math.sin(t * (5 + hz * 0.05)) * (4 + hz * 0.05);
  ciz(c, "rgba(220,200,150,.6)", 1.6, [[x, y], [CAN[0] * O.b[0], y > CAN[1] ? CAN[1] + 20 : 60]]); for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i * 0.25) % 1; c.strokeStyle = `rgba(210,240,250,${0.7 * (1 - u)})`; c.lineWidth = 1.2; c.beginPath(); c.arc(x + s * 14 + Math.sin(t * 5 + i) * 4, y - 12 - u * 60, 1.6 + u * 3, 0, 7); c.stroke(); }
  c.save(); c.translate(x, y); c.scale(s, 1); c.rotate(a * 0.85); c.lineCap = "round";
  for (const q of [-1, 1]) ciz(c, "#e8e0cc", 7, [[-10, q * 3], [-22, q * 4 + te * q * 0.6], [-32, q * 4 + te * q]]); for (const q of [-1, 1]) ciz(c, "#c98f66", 4.6, [[-32, q * 4 + te * q], [-39, q * 5 + te * q * 1.2]]); ciz(c, "#d8a07a", 12, [[-8, 0], [10, 0]]); ciz(c, "#c0212e", 12.6, [[-9, 0], [-6, 0]]); ciz(c, "#d8a07a", 5, [[8, 2], [18, 8], [26, 5]]);
  oval(c, "#d8a07a", 20, -4, 7.4); c.fillStyle = "#c0212e"; c.beginPath(); c.arc(19, -5.4, 7.8, 2.6, 5.9); c.fill(); oval(c, "#241410", 23.4, -4.4, 1.2); ciz(c, "#4a2a18", 2.4, [[20, 2], [25, 1]]);
  oval(c, "#fff2b8", 29, 5, 4.4); c.restore(); isik(c, x + s * 26, y + 4, 60, "255,232,160", 0.55); O.el2.forEach((m, i) => mal(c, m.k, x - s * (10 + i * 15), y + 16 + i * 3, 0.62, t));
}
export const batikAc = g => masaOyunu(g, { tur: "batik", Y, bas: _t("Basılı tut, yüz. Bulduğunu çana götür"), iyi: _t("Sepet doldu, çekin!"), kotu: _t("Akıntı döndü"), cik: _t("İpi çek"), sure: SURE });
// sonuç devlete yazılır; dönen metin bildirimde gösterilir
export function batikYaz(g, r) {
  const B = g.court.batik ||= { n: 0 }, O = window.__dl && window.__dl.O, S = O && O.tur === "batik" ? O.sepet : [], n = Y.say({ sepet: S }), bas = S.includes("bas"); B.n++;
  if (!n) return _t("Dalgıçlar eli boş çıktı. Biri titriyordu: \"Aşağıda biri daha vardı.\"");
  fx.gold(g, n * 4); if (r) { fx.pres(g, 6); B.bitti = 1; } if (bas) { B.bas = 1; logEv(g, _t("Haliç'teki tunç baş"), _t("Batık gemiden tunç bir baş çıktı. Suda gözleri kapalıydı; saraya geldiğinde açıktı."), "olay", ["osm"]); return _t("Tunç baş taht odasına kondu. Solaklar arkasını dönmek istemiyor."); }
  return r ? _t("Sepet dolusu hazine çıktı. Halk kıyıda alkışladı.") : _t("Akıntı döndü ama sepet boş değildi.");
}
// Has Oda'daki tunç başa dokunulunca: gündüz susar, akşam sana en çok kin tutan devleti söyler
export function tuncSoz(g, dk) {
  if (dk < 1190) { sound("tik"); return _t("Gözleri kapalı, tunç soğuk. Akşam olunca açılıyormuş."); }
  sound("dron"); titre([40, 60, 40]); const L = Object.keys(g.c).filter(x => x !== "osm" && Object.values(g.owner).includes(x)).sort((a, b) => (g.c[a].rel.osm || 0) - (g.c[b].rel.osm || 0));
  return L[0] ? _t`Tunç dudaklar kıpırdadı. Sana en çok kin tutan: ${COUNTRIES[L[0]].short}.` : _t("Tunç dudaklar kıpırdadı ama ses çıkmadı. Söyleyecek düşman kalmamış.");
}
