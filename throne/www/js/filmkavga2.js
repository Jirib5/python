// filmkavga2.js (2.71): zaman atlamasının ilk yarısı. Masada birleşen ipuçları ve yanan kâğıt, göz göze iki kardeş, Kütahya'da geçen sekiz yıl, karlı gecede Topkapı, beş küçük tabut.
// Kareler filmkavga.js ile aynı tezgâhta: 1200 × 800, gündüz renkleri + gece çarpması + en son ışıklar. İkinci yarısı filmkavga3.js'te.
import { kut, oval, cokgen, cizgi, dusey, yatay, koyu, acik, kat, rs, tahta, kubbe, alem, selvi, agac, bulutCiz, kivilcimlar, mum, sutun, tasDuvar, alevGur } from "./mimari.js";
import { FW, FH, TAU, sahne, tabaka, kadraj, kenar, arasi, orta, BOY, bosalirken } from "./filmkit.js";
import { carp, parla, titre, yuva, darMi, boyu, odaGece, odaKarart, tutanEl, yananKagit, kagitYuz } from "./filmkavga.js";
import { KALE_TUR, surDuvar, surKule, kaleIci } from "./kaleart.js";
import { KIR, mvs, sirt, uzakSirt, yamac, deniz } from "./acikart.js";
import { tabutDur, tabutKutu } from "./tabutart.js";
import { ayasofya } from "./filmsaray.js";
import { kalemliEl } from "./elbuyuk.js";
import { korkuluk } from "./sondis.js";
import { cami } from "./cami.js";
import { kayik } from "./gemi.js";
import { drawTalker, LOOKS } from "./talker.js";
import { person } from "./life.js";
import { princeLook } from "./yillar.js";
import { k01, azHareket } from "./canli.js";
import { _t } from "./i18n.js";

const YAZI = '"Cormorant Garamond", Georgia, serif', carpW = (c, w, h, f) => { c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = f; c.fillRect(0, 0, w, h); c.restore(); };

// ============================================================ 1. göz göze: karanlıkta yalnız gözler
function gozler(c, kim, cx, cy, s, t, o = {}) {
  const ben = kim === "sen"; drawTalker(c, cx, cy + s * 0.614, s, kim, { t: 0.4, look: ben ? princeLook(o.yas || 16) : undefined, expr: o.expr || "supheli", gaze: o.gaze ?? 0 });
  return () => { for (const d of [-1, 1]) { const x = cx + d * s * 0.0494 + (o.gaze || 0) * s * 0.00875 + s * 0.0046, y = cy + s * 0.0046, a = 0.8 + 0.2 * Math.sin(t * 11 + d); c.fillStyle = `rgba(255,214,140,${0.92 * a})`; c.beginPath(); c.moveTo(x, y - s * 0.0046); c.quadraticCurveTo(x + s * 0.0028, y, x, y + s * 0.0024); c.quadraticCurveTo(x - s * 0.0028, y, x, y - s * 0.0046); c.fill(); } };      // gözde yansıyan mum alevi
}
const gozIsik = (c, w, h, x, y, r) => carpW(c, w, h, yuva(c, x, y, r, [[0, "#ffe2b8"], [0.34, "#dca07c"], [0.66, "#6a4650"], [1, "#1a1226"]]));
export function goz(c, w, h, t) {
  const s = Math.max(h * 3.1, w * 1.9) * (1 + t * 0.022), y = h * 0.46, on = gozler(c, "sen", w / 2, y, s, t, { gaze: Math.sin(t * 0.9) * 0.9, expr: "sogukkanli" }); gozIsik(c, w, h, w * 0.42, y + h * 0.1, Math.max(w, h) * 0.62 * titre(t)); on();
  const k = arasi(t, 0.1, 2.5); c.fillStyle = "#050205"; c.fillRect(0, 0, w, h * orta(0.02, 0.22, k)); c.fillRect(0, h * orta(0.98, 0.7, k), w, h);
}
export function gozIki(c, w, h, t) {      // üstte Murad, altta şehzade; araya altın bir çizgi girer
  const dar = w < h * 1.1, bol = dar ? 0.5 : 0.39, k = 1 - Math.pow(1 - k01(t / 0.55), 3), s = Math.max(h * (dar ? 2.35 : 2.75), w * 1.5) * (1 + t * 0.012), B = [["murad", 0, bol, dar ? 0.27 : 0.25, 1, 1], ["sen", bol, 1, dar ? 0.76 : 0.565, -1, -0.6]];
  c.fillStyle = "#050205"; c.fillRect(0, 0, w, h);
  for (const [kim, a, b, y, d, g] of B) { c.save(); c.beginPath(); c.rect(0, h * a, w, h * (b - a)); c.clip(); c.translate(-d * (1 - k) * w, 0); const on = gozler(c, kim, w * (0.5 + d * 0.012 * t), h * y, s, t + d, { gaze: g * (0.5 + 0.4 * Math.sin(t * 0.8 + d)), expr: "sogukkanli" }); gozIsik(c, w, h * 1.4, w * (0.5 - d * 0.2), h * y, Math.max(w, h) * 0.6 * titre(t + d)); on(); c.restore(); }
  const L = w * k; c.fillStyle = yatay(c, w / 2 - L / 2, w / 2 + L / 2, "rgba(232,194,122,0)", [0.2, "#e8c27a"], [0.5, "#fff0c0"], [0.8, "#e8c27a"], [1, "rgba(232,194,122,0)"]); c.fillRect(w / 2 - L / 2, h * bol - 1.5, L, 3);
}

// ============================================================ 2. ipuçları: gece masasında dört pusula bir kâğıtta birleşir, sonra kâğıt mangalda yanar
const SOZ = () => [[-1, -1, _t("Sokollu'nun mektubu")], [1, -1, _t("Fatiha")], [-1, 1, _t("Sancaksız yol")], [1, 1, _t("Üsküdar'a atlar")]];
const MASA = dar => dar ? { x: 600, y: 372, w: 604, h: 600, ax: 184, ay: 206 } : { x: 600, y: 322, w: 800, h: 452, ax: 268, ay: 140 }, PW = 204, PH = 116, KRM = "#a3161f";
function masaDur(dar) { return c => {
  tahta(c, 0, -20, FW, 860, "#6b4026", 146, { toh: 9 }); for (let i = 0; i < 46; i++) { const y = rs(i * 3) * FH, x = rs(i * 7) * FW; cizgi(c, `rgba(34,14,6,${0.08 + rs(i) * 0.1})`, 1 + rs(i) * 1.6, [x, y], [x + 60 + rs(i * 5) * 200, y + 3]); }
  const M = MASA(dar); c.save(); c.translate(M.x, M.y); kagitYuz(c, M.w, M.h, () => { c.beginPath(); c.moveTo(-M.w / 2, -M.h / 2 + 2); c.quadraticCurveTo(0, -M.h / 2 - 4, M.w / 2, -M.h / 2); c.quadraticCurveTo(M.w / 2 + 4, 0, M.w / 2 - 1, M.h / 2); c.quadraticCurveTo(0, M.h / 2 + 5, -M.w / 2, M.h / 2 - 1); c.closePath(); }); c.restore(); c.restore();
  // pirinç divit: kalemlik ve ucunda hokka
  { c.save(); c.translate(dar ? 780 : 1016, dar ? 742 : 664); c.rotate(dar ? -0.12 : -0.34); kut(c, "rgba(12,4,2,.42)", -150, -8, 320, 40); const g = dusey(c, -20, 20, "#7a5418", [0.3, "#ffe39a"], [0.6, "#b88632"], [1, "#5a3a10"]); c.fillStyle = g; c.beginPath(); c.roundRect(-160, -20, 270, 40, 18); c.fill(); for (let i = 0; i < 9; i++) { c.strokeStyle = "rgba(90,56,16,.6)"; c.lineWidth = 2; c.beginPath(); c.arc(-130 + i * 27, 0, 9, 0, TAU); c.stroke(); oval(c, "#fff0c0", -130 + i * 27, 0, 2.6); } c.fillStyle = dusey(c, -34, 34, "#7a5418", [0.3, "#ffe9b0"], [1, "#5a3a10"]); c.beginPath(); c.roundRect(104, -34, 62, 68, 14); c.fill(); oval(c, "#4a2e0c", 135, 0, 21, 21); oval(c, "#14080a", 135, 0, 17, 17); oval(c, "rgba(255,240,210,.4)", 129, -6, 5, 3); c.restore(); }
  for (const [x, y, a, r] of dar ? [[384, 730, 0.1, "#b98a4a"]] : [[196, 700, 0.22, "#b98a4a"], [212, 738, 0.12, "#8a5a2c"]]) { c.save(); c.translate(x, y); c.rotate(a); kut(c, "rgba(12,4,2,.4)", -100, 4, 208, 7); kut(c, dusey(c, -5, 5, acik(r, 0.4), koyu(r, 0.3)), -104, -5, 208, 10); cokgen(c, "#e8d3a4", [[104, -5], [132, 0], [104, 5]]); cokgen(c, "#1a0c0a", [[122, -2], [134, 0], [122, 2]]); c.restore(); }      // kamış kalemler
  if (!dar) { const x = 116, y = 226; oval(c, "rgba(8,2,2,.5)", x + 12, y + 8, 78, 24); c.fillStyle = yatay(c, x - 66, x + 66, "#6a4414", [0.3, "#ffe39a"], [0.62, "#b88632"], [1, "#4e3010"]); c.beginPath(); c.moveTo(x - 66, y); c.quadraticCurveTo(x, y + 30, x + 66, y); c.quadraticCurveTo(x + 50, y - 26, x + 18, y - 34); c.lineTo(x + 14, y - 62); c.lineTo(x - 14, y - 62); c.lineTo(x - 18, y - 34); c.quadraticCurveTo(x - 50, y - 26, x - 66, y); c.fill(); oval(c, "#ffe9b0", x, y - 62, 24, 7); kut(c, yatay(c, x - 14, x + 14, "#fff6dc", [0.6, "#efdcb0"], [1, "#b89a64"]), x - 14, y - 124, 28, 62); oval(c, "#fff8e2", x, y - 124, 14, 4.5); cizgi(c, "#2a1610", 2.4, [x, y - 124], [x, y - 132]); }
}; }
const ikiSatir = s => { const W = s.split(" "); if (W.length < 2) return [s]; let en = null; for (let i = 1; i < W.length; i++) { const a = W.slice(0, i).join(" "), b = W.slice(i).join(" "), f = Math.max(a.length, b.length); if (!en || f < en[0]) en = [f, [a, b]]; } return en[1]; };
function pusula(c, soz, toh, kalk = 0) {      // elle yazılmış küçük kâğıt; kalk: masadan yüksekliği
  const a = PW / 2, b = PH / 2, q = 5 + kalk * 22; kut(c, "rgba(24,8,4,.2)", -a + q * 0.6, -b + q, PW + 4, PH + 4); kut(c, "rgba(24,8,4,.26)", -a + q * 0.4 + 2, -b + q * 0.7, PW - 3, PH);
  c.fillStyle = yatay(c, -a, a, ["#fff6df", "#f6ead0", "#fbf0d6", "#f3e6c8"][toh % 4], [1, "#dcc79c"]); c.beginPath(); c.moveTo(-a, -b + 2); c.lineTo(a - 3, -b); c.lineTo(a, b - 3); c.quadraticCurveTo(0, b + 3, -a + 2, b); c.closePath(); c.fill(); kut(c, "rgba(120,84,40,.18)", -a + 4, -1, PW - 8, 1.6); c.strokeStyle = "rgba(120,84,40,.4)"; c.lineWidth = 1; c.stroke();
  const L = ikiSatir(soz); c.fillStyle = "#2c1810"; c.textAlign = "center"; c.textBaseline = "middle"; let fs = 34; c.font = `italic 700 ${fs}px ${YAZI}`; const en = Math.max(...L.map(x => c.measureText(x).width)); if (en > PW - 26) { fs *= (PW - 26) / en; c.font = `italic 700 ${fs}px ${YAZI}`; } L.forEach((x, i) => c.fillText(x, 0, (i - (L.length - 1) / 2) * fs * 0.98 + 1));
}
const OY = [118, 62];      // ortadaki halkanın yarı enleri
function hatlar(M) { return SOZ().map(([d, e]) => { const S = [M.x + d * (M.ax - PW / 2 - 4), M.y + e * (M.ay - PH * 0.3)], dx = S[0] - M.x, dy = S[1] - M.y, z = 1 / Math.hypot(dx / (OY[0] + 10), dy / (OY[1] + 8)); return [S, [M.x + dx * z, M.y + dy * z]]; }); }
function tahtYazi(c, M, k, h) {      // orta söz ve çevresindeki kızıl halka: k 0–1 yazılış, h 0–1 halka
  const soz = _t("Taht").toLocaleUpperCase(document.documentElement.lang || undefined); c.save(); c.translate(M.x, M.y); c.textAlign = "center"; c.textBaseline = "middle"; let fs = 72; c.font = `700 ${fs}px ${YAZI}`; const en = c.measureText(soz).width; if (en > 190) { fs *= 190 / en; c.font = `700 ${fs}px ${YAZI}`; } const W = Math.min(190, en);
  if (k > 0) { c.save(); c.beginPath(); c.rect(-W / 2 - 6, -60, (W + 12) * k, 120); c.clip(); c.fillStyle = KRM; c.fillText(soz, 0, 4); c.restore(); } if (h > 0) { c.strokeStyle = KRM; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 40 * h; i++) { const a = -2.2 + i / 40 * 6.6, q = 1 + 0.05 * Math.sin(i * 0.4); c[i ? "lineTo" : "moveTo"](Math.cos(a) * OY[0] * q, Math.sin(a) * OY[1] * q); } c.stroke(); }
  c.restore(); return W;
}
function yakDur(c) {
  odaGece(c, { pen: 1012, nis: 206, tur: 0, duvar: "#cdb88e", kusak: "#4a1c2a" }); kut(c, dusey(c, 640, 800, "rgba(10,4,4,0)", "rgba(10,4,4,.5)"), 0, 640, FW, 160);
  // bakır mangal: geniş ağız, ayaklı gövde, iki kulp
  const x = 600, y = 716; oval(c, "rgba(6,2,2,.5)", x, 800, 300, 26); c.fillStyle = yatay(c, x - 250, x + 250, "#5a2c10", [0.3, "#e89a5a"], [0.55, "#b0622c"], [1, "#431e0a"]); c.beginPath(); c.moveTo(x - 238, y); c.bezierCurveTo(x - 220, y + 66, x - 120, y + 84, x - 84, y + 96); c.lineTo(x + 84, y + 96); c.bezierCurveTo(x + 120, y + 84, x + 220, y + 66, x + 238, y); c.fill(); for (const d of [-1, 1]) { c.strokeStyle = "#b0622c"; c.lineWidth = 9; c.beginPath(); c.arc(x + d * 246, y + 26, 20, d < 0 ? Math.PI * 0.3 : Math.PI * 1.3, d < 0 ? Math.PI * 1.7 : Math.PI * 2.7); c.stroke(); }
  oval(c, "#6a3414", x, y, 262, 50); oval(c, yatay(c, x - 262, x + 262, "#8a4a20", [0.3, "#ffc48a"], [0.6, "#c87a3e"], [1, "#6a3414"]), x, y - 4, 262, 50); oval(c, "#2a1008", x, y, 216, 37); for (let i = 0; i < 90; i++) { const a = rs(i * 3) * TAU, q = Math.sqrt(rs(i * 7)), X = x + Math.cos(a) * q * 204, Y = y + Math.sin(a) * q * 32; oval(c, i % 3 ? "#9a9088" : "#c9c0b4", X, Y, 9 + rs(i) * 9, 4 + rs(i) * 4); }      // kül
}
const KOR = Array.from({ length: 34 }, (_, i) => { const a = rs(i * 3 + 5) * TAU, q = Math.sqrt(rs(i * 7 + 2)); return [600 + Math.cos(a) * q * 176, 714 + Math.sin(a) * q * 26, 9 + rs(i) * 10, i]; }).sort((a, b) => a[1] - b[1]);
export function ipucu(c, w, h, t) {
  const B = princeLook(16), R = { robe: B.robe, trim: B.trim, ic: B.inner || "#f0e6cc" };
  if (t < 5.75) sahne(c, w, h, { x: 600, y: 400, ust: 0.5, yt: 62, z: 1 + 0.04 * k01(t / 5.7), zEn: 1.04 }, w < h * 1.1 ? "kavgamasadar" : "kavgamasa", masaDur(w < h * 1.1), (c, d, f) => {
    const dar = darMi(f), M = MASA(dar), L = hatlar(M), P = SOZ();
    c.lineCap = "round"; c.strokeStyle = KRM; c.lineWidth = 4.6; let uc = null; L.forEach(([a, b], i) => { const k = arasi(t, 2.56 + i * 0.23, 2.77 + i * 0.23); if (k <= 0) return; const ox = (a[1] - b[1]) * 0.05, oy = (b[0] - a[0]) * 0.05, n = 12 * k; c.beginPath(); for (let j = 0; j <= 12; j++) { const u = Math.min(j / 12, k), x = orta(a[0], b[0], u) + ox * Math.sin(u * Math.PI), y = orta(a[1], b[1], u) + oy * Math.sin(u * Math.PI); c[j ? "lineTo" : "moveTo"](x, y); uc = [x, y]; if (j > n) break; } c.stroke(); });
    const yk = k01((t - 3.48) / 0.42), hk = arasi(t, 3.95, 4.36), W = tahtYazi(c, M, yk, hk); if (yk > 0 && yk < 1) uc = [M.x - W / 2 + W * yk, M.y + 10 + 20 * Math.sin(t * 40)]; else if (yk >= 1) { const a = -2.2 + hk * 6.6; uc = hk > 0 ? [M.x + Math.cos(a) * OY[0], M.y + Math.sin(a) * OY[1]] : [M.x + W / 2, M.y + 20]; }
    P.forEach(([d, e, soz], i) => { const an = 0.32 + 0.6 * i, k = arasi(t, an - 0.36, an), g = arasi(t, an + 0.12, an + 0.56); if (k <= 0) return; const X = M.x + d * M.ax + d * (1 - k) * 170, Y = M.y + e * M.ay + (1 - k) * 640, a = [-0.05, 0.045, 0.06, -0.04][i] + d * (1 - k) * 0.3, el = on => { if (g >= 1) return; c.save(); c.translate(d * (PW / 2 - 10) + d * g * 190, 18 + g * 660); c.rotate(-a * (1 - g)); c.scale(0.86, 0.86); tutanEl(c, d, R, B.skin, on); c.restore(); }; c.save(); c.translate(X, Y); c.rotate(a); el(0); pusula(c, soz, i, 1 - k); el(1); c.restore(); });
    if (t > 2.24 && t < 5) { const k = t < 2.56 ? 1 - arasi(t, 2.24, 2.56) : arasi(t, 4.38, 4.8), q = uc || L[0][0]; if (k < 1) kalemliEl(c, q[0] + k * 460, q[1] + k * 420, dar ? 190 : 176, { yen: R.robe, skin: B.skin, trim: R.trim }); }
    carp(c, yuva(c, dar ? 420 : 200, dar ? 120 : 170, 980 * titre(t), [[0, "#fff2d6"], [0.34, "#f0c496"], [0.66, "#a8706a"], [1, "#4a2c4a"]])); if (!dar) { mum(c, 116, 102, 15, t); parla(c, 116, 92, 340 * titre(t), "255,178,96", 0.34); } parla(c, M.x, M.y, 240, "255,150,90", 0.16 * arasi(t, 3.6, 4.4) * (0.8 + 0.2 * Math.sin(t * 6)));
    if (t > 5.45) { c.fillStyle = `rgba(6,2,4,${k01((t - 5.45) / 0.28)})`; c.fillRect(0, 0, FW, FH); }
  }); else sahne(c, w, h, { x: 600, y: 400, ust: 0.5, yt: 160 }, "kavgayak", yakDur, (c, d, f) => {
    const u = t - 5.75, k = k01((u - 0.5) / 2.35), dus = arasi(u, 2.8, 3.2), W = 430, H = 330, X = 596, Y = Math.min(f.y + f.vh * 0.44, 380);
    odaKarart(c, [[600, 700]]); const ko = 0.75 + 0.25 * Math.sin(t * 3); for (const [x, y, r, i] of KOR) { const z = 0.6 + 0.4 * Math.sin(t * (1.2 + rs(i)) + i); oval(c, kat("#3a1008", "#ff5a18", 0.35 + 0.5 * z), x, y, r, r * 0.5); oval(c, `rgba(255,${170 + 50 * z},90,${0.5 * z})`, x - r * 0.2, y - r * 0.1, r * 0.5, r * 0.22); } parla(c, 600, 700, 330, "255,120,48", 0.3 * ko);
    for (const [x, q] of [[470, 0.8], [724, 0.7]]) alevGur(c, x, 716, 26, 64 * q * (1 - 0.5 * k01(u / 3)), t + x, { n: 3 });      // közde kıvrılan pusulalar
    const el = on => { c.save(); c.translate(-W * 0.41, -H * 0.3); c.rotate(0.16); tutanEl(c, -1, R, B.skin, on); c.restore(); }, soz = SOZ();
    c.save(); c.translate(X, Y); c.rotate(-0.05 + Math.sin(t * 0.9) * 0.012); el(0); if (dus < 1) { c.save(); c.translate(0, dus * 330); yananKagit(c, W, H, t, k, (c, W, H) => { const z = 0.6; c.save(); c.scale(z, z); tahtYazi(c, { x: 0, y: 0 }, 1, 1); c.strokeStyle = KRM; c.lineWidth = 4.4; for (const [d, e] of soz) { c.beginPath(); c.moveTo(d * 106, e * 52); c.lineTo(d * W * 0.52, e * H * 0.5); c.stroke(); } c.fillStyle = "#2c1810"; c.textAlign = "center"; c.textBaseline = "middle"; for (const [d, e, s] of soz) { c.font = `italic 700 31px ${YAZI}`; ikiSatir(s).forEach((x, i) => c.fillText(x, d * W * 0.56, e * H * 0.62 + (i - 0.5) * 30)); } c.restore(); }); c.restore(); } el(1); c.restore();
    const g = k01(u * 1.6) * (1 - dus * 0.5); parla(c, X, Y + H * 0.45 - k * H * 0.95, 420 * titre(t), "255,140,56", 0.26 * g); kivilcimlar(c, 600, 690, 150, t, 12); if (u < 0.3) { c.fillStyle = `rgba(6,2,4,${1 - u / 0.3})`; c.fillRect(0, 0, FW, FH); }
  });
}

// ============================================================ 3. sekiz yıl: Kütahya sarayının köşkünde büyüyen şehzade; ovada mevsimler, gökte gün ve ay döner
export const YIL_SN = 11.5, yilK = t => Math.pow(k01(t / (YIL_SN - 0.8)), 1.55) * 8;
// mevsim resimleri bu sahneye özel küçük depoda durur; sahne bitince boşalır
const YIL = new Map(); let yilQ = 0;
const yilBosalt = () => { for (const v of YIL.values()) v.width = 0; YIL.clear(); }; bosalirken(yilBosalt);
function yilKat(c, ad, ciz, a = 1) {
  const m = c.getTransform(), q = Math.min(1.5, Math.ceil(Math.hypot(m.a, m.b) * 8) / 8); if (q !== yilQ) { yilBosalt(); yilQ = q; }
  let v = YIL.get(ad); if (!v) { v = document.createElement("canvas"); v.width = Math.round(FW * q); v.height = Math.round(FH * q); const k = v.getContext("2d"); k.scale(q, q); k.lineJoin = k.lineCap = "round"; ciz(k); YIL.set(ad, v); }
  if (a > 0.004) { c.save(); c.globalAlpha *= a; c.drawImage(v, 0, 0, FW, FH); c.restore(); }
}
const MV = ["guz", "kis", "bahar", "yaz"], GOK = { guz: ["#7f9cb6", "#f2d3a4"], kis: ["#93a7be", "#e6edf2"], bahar: ["#6faed4", "#f0eed6"], yaz: ["#4f98cc", "#f6ecc8"] };
const TEP = x => 476 - 188 * Math.exp(-Math.pow((x - 566) / 190, 2)) - 40 * Math.exp(-Math.pow((x - 960) / 150, 2)) - 10 * Math.sin(x * 0.016 + 1), YAM = x => Math.max(TEP(x) + 74, 412 + 14 * Math.sin(x * 0.013)), KT = 9.2;
function sehirDur(s) { return c => {
  const kar = s === "kis", mv = mvs(s), R = KIR[s], T = KALE_TUR.osm; uzakSirt(c, s, -10, 1210, 470, 196, 3); kut(c, dusey(c, 330, 470, `rgba(${R.pus},0)`, `rgba(${R.pus},.7)`), 0, 330, FW, 140);
  // hisar tepesi ve surları
  sirt(c, TEP, 0, FW, 560, dusey(c, 286, 560, kat(R.cayir[0], "#a89878", 0.4), [0.5, R.cayir[1]], [1, koyu(R.cayir[1], 0.12)])); for (let i = 0; i < 60; i++) { const x = 400 + rs(i * 3) * 340, y = TEP(x) + 4 + rs(i * 7) * 74, e = 5 + rs(i) * 13; cokgen(c, kat(kar ? "#dfe5ea" : "#a3957f", "#7a6c5c", rs(i * 5)), [[x, y], [x + e, y - e * 0.7], [x + e * 1.9, y - e * 0.1], [x + e * 1.5, y + e * 0.5]]); }
  const ky = x => TEP(x) + 9; kaleIci(c, T, 500, 640, ky(566) + 4, KT * 0.8, { n: 6, sira: 2, tepe: 2, kar }); const S = [430, 478, 522, 566, 610, 654, 702]; for (let i = 0; i < 6; i++) { const y = Math.max(ky(S[i]), ky(S[i + 1])); surDuvar(c, T, S[i], S[i + 1], y + 6, KT, 5.6 + (y - Math.min(ky(S[i]), ky(S[i + 1]))) / KT * 0.6, { toh: i + 3, kar }); } S.forEach((x, i) => surKule(c, T, x, ky(x) + 9, KT, 4.6, 9.4 + (i % 2) * 1.8, { toh: i, kar }));
  // yamaçta ve düzde evler, camiler
  yamac(c, s, 0, FW, YAM, 566, 44, { sira: 4, boy: 130 }); cami(c, 300, 566, 132, { kar }); cami(c, 872, 560, 104, { kar }); for (const [x, h] of [[232, 96], [386, 112], [800, 92], [968, 104]]) selvi(c, x, 572, h, mv, x);
  // saray bahçesi: duvar, çimen, çınar, selviler, tarhlar
  kut(c, dusey(c, 566, 800, R.cayir[0], [0.4, kat(R.cayir[0], R.cayir[1], 0.5)], [1, R.cayir[1]]), 0, 566, FW, 234); tasDuvar(c, 0, 556, FW, 38, "#c9b795", 9, 3); for (let x = -4; x < FW; x += 16) { kut(c, x % 32 ? "#a85238" : "#b8624a", x, 547, 15, 9); if (kar) kut(c, "#f6f9fc", x, 544, 16, 6); } kut(c, dusey(c, 594, 612, "rgba(30,20,16,.3)", "rgba(30,20,16,0)"), 0, 594, FW, 18);
  cokgen(c, kar ? "#e3e9ee" : "#d9c6a0", [[560, 596], [640, 596], [900, 800], [420, 800]]); for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const y = 612 + i * 24, x = 600 + d * (74 + i * 24) + (d > 0 ? 24 + i * 5 : 0), q = 0.7 + i * 0.12; oval(c, kar ? "#eef3f7" : s === "guz" ? "#7a7a3a" : "#4c7a3c", x, y, 26 * q, 9 * q); if (!kar && s !== "guz") for (let j = 0; j < 6; j++) { const X = x + (rs(i * 7 + j) - 0.5) * 40 * q, Y = y - 4 * q - rs(j + i) * 7 * q; oval(c, s === "bahar" ? ["#c8242c", "#f2d25a", "#e86a7a"][(i + j) % 3] : ["#d8434c", "#fff4e0"][(i + j) % 2], X, Y, 2.6 * q, 4 * q); } }
  selvi(c, 96, 700, 290, mv, 2); selvi(c, 1104, 690, 270, mv, 5); selvi(c, 176, 676, 210, mv, 8); agac(c, 330, 690, 330, mv, 4); oval(c, "rgba(20,16,12,.22)", 336, 692, 70, 9);
}; }
function koskDur(c) {      // saçak, iki mermer direk, korkuluk
  tahta(c, 0, -4, FW, 40, "#7a4626", 40, { toh: 4 }); kut(c, "#1f4a6a", 0, 36, FW, 18); for (let x = 8; x < FW; x += 34) { oval(c, "#e6c67a", x, 45, 5, 5); oval(c, "#a3262e", x, 45, 2.4, 2.4); cizgi(c, "#e6c67a", 1.4, [x + 9, 45], [x + 25, 45]); } kut(c, "#d8b05a", 0, 34, FW, 3); kut(c, "#d8b05a", 0, 54, FW, 3); for (let x = 0; x < FW; x += 24) cokgen(c, "#a3262e", [[x, 57], [x + 24, 57], [x + 12, 72]], "#d8b05a", 1.4); kut(c, dusey(c, 57, 120, "rgba(30,14,10,.34)", "rgba(30,14,10,0)"), 0, 57, FW, 63);
  for (const x of [58, 1142]) sutun(c, x, 60, 800, 22, "#efe6d4"); korkuluk(c, 0, FW, 812, 152, 8);
}
const GUN = t => (0.3 * t + 0.021 * t * t + 0.2) * TAU, ISIK = Array.from({ length: 96 }, (_, i) => { const x = rs(i * 3 + 1) * FW, u = 0.1 + rs(i * 7 + 2) * 0.76; return [x, YAM(x) + (560 - YAM(x)) * u, 1.5 + u * 1.5, rs(i) * 6]; }).filter(([x]) => x < 206 || x > 452);      // çınarın önüne ışık düşmez
export function yillar(c, w, h, t) {
  const y = yilK(t), yas = Math.min(24, 16 + Math.floor(y)), dar = w < h * 1.1, sf = Math.min(31.999, y * 4), si = Math.floor(sf), gc = yumusakGec(sf - si), S = i => MV[((i % 4) + 4) % 4], a = S(si), b = S(si + 1), sakin = azHareket(), fi = sakin ? 1.2 : GUN(t), gun = Math.sin(fi), gece = sakin ? 0 : k01(0.5 - gun * 1.6), f = kadraj(w, h, { x: 600, y: 400, ust: 0.5, yt: 134 });
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.scale(f.k, f.k); c.translate(-f.x, -f.y); c.lineJoin = c.lineCap = "round";
  kut(c, dusey(c, 0, 440, kat(GOK[a][0], GOK[b][0], gc), kat(GOK[a][1], GOK[b][1], gc)), 0, 0, FW, 580); { const kay = (t * 46) % FW, B = c => { for (let i = 0; i < 6; i++) bulutCiz(c, 60 + i * 200 + rs(i) * 60, 120 + rs(i * 3) * 140, 26 + rs(i * 5) * 20, "255,252,244", i); }; c.save(); c.translate(kay, 0); yilKat(c, "bulut", B); c.translate(-FW, 0); yilKat(c, "bulut", B); c.restore(); }
  yilKat(c, a, sehirDur(a)); if (gc > 0) yilKat(c, b, sehirDur(b), gc); if (YIL.size < 7 && t > 0.05) { const yok = MV.find(s => !YIL.has(s)); if (yok) yilKat(c, yok, sehirDur(yok), 0); }
  // Murad'ın adamı: çınarın ardından çıkar, bakar, yine kaybolur
  { const k = arasi(t, 3.3, 3.9) * (1 - arasi(t, 6, 6.5)); if (k > 0) { c.save(); c.beginPath(); c.rect(344, 500, 200, 220); c.clip(); person(c, 330 + 44 * k, 694, 128, { act: "stand", dir: 1, robe: "#3a3a34", trim: "#5a5040", sash: "#5a2a2a", hat: "sarik", hatColor: "#cbbf9e", skin: "#c08a60", beard: "#1e130c", beardLen: 0.3, t, seed: 7, sade: true, armTo: [0.03, -0.565], backTo: [-0.035, -0.555], look: 1 }); c.restore(); } }
  const ag = s => (a === s ? 1 - gc : 0) + (b === s ? gc : 0), kr = ag("kis"), yp = ag("guz"), pt = ag("bahar"); if (kr > 0.05) { c.fillStyle = `rgba(255,255,255,${0.9 * kr})`; c.beginPath(); for (let i = 0; i < 90; i++) { const s = 0.5 + rs(i) * 1.1, X = (rs(i * 3) * 1240 + t * 60 * s) % 1240 - 20, Y = (rs(i * 7) * 700 + t * 190 * s) % 700 + 60; c.moveTo(X + 3 * s, Y); c.arc(X, Y, 2.6 * s, 0, TAU); } c.fill(); }
  for (const [g, n, r] of [[yp, 26, ["#c8702a", "#e0a63c", "#8f4a20"]], [pt, 22, ["#fbdfe6", "#ffffff", "#f4bccb"]]]) if (g > 0.05) for (let i = 0; i < n; i++) { const s = 0.7 + rs(i * 5) * 0.8, X = (rs(i * 3) * 1240 + t * 130 * s) % 1240 - 20, Y = 90 + (rs(i * 7) * 620 + t * 74 * s) % 620; c.save(); c.globalAlpha *= g; c.translate(X, Y); c.rotate(t * 3 * s + i); oval(c, r[i % 3], 0, 0, 7 * s, 3.4 * s); c.restore(); }
  if (gece > 0.01) carp(c, dusey(c, 0, 800, "#303c74", [0.6, "#5d6696"], [1, "#6c729c"]), gece); { const alt = k01(1 - Math.abs(gun) * 2.6) * (sakin ? 0 : 1); if (alt > 0.02) { c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha *= alt * 0.5; c.fillStyle = "#ffc48e"; c.fillRect(0, 0, FW, FH); c.restore(); } }
  if (gece > 0.05) { c.fillStyle = `rgba(255,206,120,${0.92 * gece})`; c.beginPath(); for (const [x, y, r, o] of ISIK) if (Math.sin(t * 0.9 + o) > -0.7) { c.rect(x - r, y - r * 1.4, r * 2, r * 2.8); } c.fill(); for (let i = 0; i < 40; i++) oval(c, `rgba(255,250,226,${gece * (0.3 + 0.5 * rs(i + 3))})`, rs(i * 3) * FW, 76 + rs(i * 7) * 180, 1.3 + rs(i), 1.3 + rs(i)); }
  // güneş ve ay: gökte bir yandan öbür yana
  if (!sakin) { const X = 600 - Math.cos(fi) * 700 * Math.sign(gun || 1), Y = 420 - Math.abs(gun) * 330; if (gun > 0) { parla(c, X, Y, 240, "255,226,150", 0.5 * k01(gun * 3)); oval(c, "rgba(255,248,216,.95)", X, Y, 27, 27); } else { parla(c, X, Y, 190, "190,206,255", 0.34 * k01(-gun * 3)); oval(c, "#f4f1e2", X, Y, 22, 22); oval(c, "rgba(196,196,206,.5)", X + 6, Y - 4, 5, 4); oval(c, "rgba(196,196,206,.5)", X - 7, Y + 6, 6, 4); } }
  yilKat(c, "kosk", koskDur); yilKat(c, "koskgece", c => { koskDur(c); c.globalCompositeOperation = "source-atop"; kut(c, "rgba(40,40,86,.66)", 0, 0, FW, FH); }, gece * 0.86);
  { const s = boyu(f, 0.94), x = dar ? 748 : f.x + f.vw * 0.735, Y = f.y + f.vh * 1.08, L = princeLook(yas); drawTalker(c, x, Y, s, "sen", { t: t * 1.2, look: L, expr: y > 5 ? "sogukkanli" : "dusunceli", dir: -1, gaze: t > 3.4 && t < 6.4 ? -1 : -0.5 }); }
  { const g = c.createLinearGradient(f.x, 0, f.x + f.vw, 0); g.addColorStop(0, `rgba(255,236,196,${0.1 * (1 - gece)})`); g.addColorStop(1, "rgba(40,20,40,.12)"); c.fillStyle = g; c.fillRect(0, 0, FW, FH); if (gece > 0.05) parla(c, f.x + f.vw * 0.9, f.y + f.vh * 0.95, 420, "255,170,90", 0.2 * gece); }
  c.restore(); kenar(c, w, h, 0.42);
  // yıl sayacı
  { const n = Math.min(8, Math.floor(y)), u = n >= 8 ? 0 : arasi(y - n, 0.72, 1), kisa = !dar && w < h * 1.6, fs = kisa ? w * 0.15 : Math.min(h * (dar ? 0.18 : 0.25), w * (dar ? 0.24 : 0.2)), x = w * (dar ? 0.5 : kisa ? 0.17 : 0.235), Y = h * (dar ? 0.2 : 0.29); c.save(); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 ${fs}px ${YAZI}`; c.beginPath(); c.rect(0, Y - fs * 0.56, w, fs * 1.1); c.clip(); for (const [yil, dy, al] of [[1566 + n, -u * fs * 0.9, 1 - u], [1567 + n, (1 - u) * fs * 0.9, u]]) { if (al < 0.02) continue; c.globalAlpha = al; c.fillStyle = "rgba(20,6,8,.5)"; c.fillText(yil, x + fs * 0.022, Y + dy + fs * 0.03); c.fillStyle = "#fbe9bc"; c.fillText(yil, x, Y + dy); } c.restore(); }
  if (t > YIL_SN - 0.05) yilBosalt();
}
const yumusakGec = u => arasi(u, 0.45, 1);

// ============================================================ 4. Topkapı, denizden: karlı gecede pencereler birer birer söner, en son padişahınki
const SU = 584, DUZ = 384;      // su kıyısı, tepenin düzü
function saraySirti(c) {
  const T = KALE_TUR.osm, W = [], tas = "#cdbfa6", pn = (x, y, w, h, an) => { kut(c, "#1a1622", x, y, w, h); kut(c, "rgba(240,244,250,.6)", x - 1, y + h, w + 2, 1.6); W.push([x, y, w, h, an]); };
  // gök, bulutlar, uzakta Ayasofya
  kut(c, dusey(c, 0, 470, "#5a6a94", [0.6, "#93a0bf"], [1, "#c3cad8"]), 0, 0, FW, SU); for (let i = 0; i < 9; i++) bulutCiz(c, 40 + i * 150 + rs(i) * 60, 70 + rs(i * 3) * 130, 44 + rs(i * 5) * 34, "150,160,190", i);
  ayasofya(c, 206, DUZ - 4, 2.5, true); sirt(c, x => DUZ + 16 * Math.sin(x * 0.006 + 2) + 5 * Math.sin(x * 0.03), 0, FW, SU, dusey(c, DUZ, SU, "#f0f4f8", [0.5, "#dbe3ec"], [1, "#b9c5d4"]));
  // yapı: gövde, saçak, kar yüklü kurşun kubbe ya da kırma çatı, pencere sırası
  const yapi = (x, w, h, o = {}) => { const y = DUZ + 14, t = y - h; kut(c, yatay(c, x, x + w, acik(o.r || tas, 0.12), koyu(o.r || tas, 0.2)), x, t, w, h + 8); kut(c, dusey(c, t, t + 12, "rgba(30,24,40,.4)", "rgba(30,24,40,0)"), x, t, w, 12);
    if (o.kub) { const n = o.kub, e = w / n; for (let i = 0; i < n; i++) kubbe(c, x + e * (i + 0.5), t, e * 0.47, { y: 0.8, kasnak: 5, kar: true, alem: e > 34, al: 0.36 }); } else { cokgen(c, "#6d7480", [[x - 7, t + 3], [x + w + 7, t + 3], [x + w - 12, t - 19], [x + 12, t - 19]]); cokgen(c, "#eef3f8", [[x - 5, t], [x + w + 5, t], [x + w - 13, t - 20], [x + 13, t - 20]]); }
    const n = o.pen || 0, e = w / (n + 1); for (let k = 0; k < (o.kat || 1); k++) for (let i = 0; i < n; i++) pn(x + e * (i + 1) - 3.4, t + 16 + k * 25, 6.8, 13, 0.5 + rs(x + i * 7 + k * 3) * 2.1); };
  yapi(322, 74, 62, { pen: 3, kat: 2 }); yapi(400, 56, 84, { pen: 2, kat: 2, kub: 1, r: "#d8ccb4" }); yapi(452, 92, 58, { pen: 4, kub: 3 }); yapi(668, 86, 64, { pen: 3, kat: 1, kub: 2 }); yapi(596, 66, 46, { pen: 2, kub: 2, r: "#d8ccb4" });
  // Adalet Kulesi: dört köşe gövde, alçak kurşun külah
  { const x = 566, t = 214; kut(c, yatay(c, x - 24, x + 24, "#ded2ba", koyu(tas, 0.24)), x - 24, t, 48, DUZ + 20 - t); for (const y of [t + 46, t + 96, t + 140]) kut(c, "#e8decb", x - 27, y, 54, 4); kut(c, "#e8decb", x - 29, t - 4, 58, 7); cokgen(c, yatay(c, x - 30, x + 30, "#f6f9fc", [0.4, "#dfe6ee"], [1, "#8d99a8"]), [[x - 31, t - 3], [x + 31, t - 3], [x, t - 54]]); alem(c, x, t - 52, 17); for (const d of [-1, 0, 1]) pn(x + d * 14 - 3.6, t + 14, 7.2, 22, 2.3 + d * 0.2); }
  // Has Oda: büyük kubbe, üç geniş pencere; padişahın ışığı burada
  { const x = 792, w = 104, t = DUZ - 62; kut(c, yatay(c, x - w / 2, x + w / 2, "#e6dcc6", koyu(tas, 0.16)), x - w / 2, t, w, 84); kut(c, "#efe7d6", x - w / 2 - 4, t - 4, w + 8, 7); kubbe(c, x, t - 3, 46, { y: 0.82, kasnak: 9, kar: true, al: 0.34 }); for (const d of [-1, 0, 1]) { const X = x + d * 30; c.fillStyle = "#efe6d2"; c.fillRect(X - 11, t + 19, 22, 35); kut(c, "#1a1622", X - 8, t + 22, 16, 29); } W.sultan = [x, t + 36]; }
  // matbah: on kubbe, on uzun baca
  { const t = DUZ - 22; kut(c, yatay(c, 872, 1170, "#d3c5aa", "#a89a84"), 872, t, 298, 52); for (let i = 0; i < 9; i++) { const x = 889 + i * 33; kubbe(c, x, t + 1, 15, { y: 0.7, kasnak: 3, kar: true, alem: false }); cokgen(c, yatay(c, x + 8, x + 25, "#e2d6be", "#9a8c78"), [[x + 9, t + 6], [x + 24, t + 6], [x + 20, t - 46], [x + 13, t - 46]]); kubbe(c, x + 16.500, t - 46, 5.6, { y: 1, kasnak: 2, kar: true, alem: false }); pn(x - 3, t + 18, 6.4, 12, 0.6 + rs(i * 3) * 1.7); } }
  // bahçe duvarı, karlı selviler ve çıplak çınarlar
  tasDuvar(c, 0, DUZ + 22, FW, 22, "#b9ad98", 6, 4); kut(c, "#f4f7fa", 0, DUZ + 17, FW, 6); for (let i = 0; i < 26; i++) { const x = 20 + i * 47 + rs(i) * 26, y = DUZ + 58 + rs(i * 7) * 66; if (i % 3 === 2) agac(c, x, y + 14, 74 + rs(i) * 26, "kis", i); else selvi(c, x, y + 16, 74 + rs(i * 3) * 46, "kis", i); }
  // deniz surları ve kıyı
  surDuvar(c, T, 0, FW, SU - 6, 6.2, 8.4, { toh: 4, kar: true }); for (let i = 0; i < 8; i++) surKule(c, T, 40 + i * 162, SU - 5, 6.2, 8.4, 11.6 + (i % 2), { toh: i + 2, kar: true }); for (let i = 0; i < 54; i++) { const x = rs(i * 3) * FW, e = 8 + rs(i) * 15; oval(c, "#5a5a68", x, SU + 1, e, e * 0.34); oval(c, "#eef3f7", x - 1, SU - e * 0.14, e * 0.8, e * 0.2); }
  deniz(c, "kis", 0, FW, SU, FH, { b: 3.2, n: 420 });
  // gece iner; ay bulutların arasından sızar
  carp(c, dusey(c, 0, FH, "#2c3a72", [0.5, "#46548a"], [0.74, "#36446f"], [1, "#1c2a52"])); return W;
}
export function topkapi(c, w, h, t) {
  const dar = w < h * 1.1; sahne(c, w, h, { x: orta(600, dar ? 700 : 690, arasi(t, 0.4, 5)), y: 420, ust: 0.5, yt: 156, z: 1 + 0.14 * arasi(t, 0.6, 6.4), zEn: 1.14 }, "kavgatopkapi", saraySirti, (c, W, f) => {
    // ay ve sudaki yolu
    const ax = dar ? 470 : 380; parla(c, ax, 112, 230, "196,212,255", 0.36); oval(c, "#f2f0e4", ax, 112, 25, 25); oval(c, "rgba(190,194,212,.55)", ax + 7, 106, 6, 5); oval(c, "rgba(190,194,212,.5)", ax - 8, 119, 7, 5); c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 34; i++) { const u = rs(i * 3), y = SU + 14 + u * 200, e = (6 + u * 26) * (0.6 + rs(i) * 0.8), x = ax + (rs(i * 7) - 0.5) * (30 + u * 130) + Math.sin(t * 1.1 + i) * 5; oval(c, `rgba(190,208,255,${0.05 + 0.12 * Math.max(0, Math.sin(t * 1.7 + i * 2))})`, x, y, e, 1.6 + u * 1.6); } c.restore();
    // pencereler: ışık, kırpışma, sönüş; suda titrek yansıma
    const isikli = (x, y, pw, ph, a, r) => { if (a <= 0.01) return; kut(c, `rgba(255,${200 + 20 * a | 0},118,${a})`, x, y, pw, ph); kut(c, `rgba(255,244,206,${0.7 * a})`, x + pw * 0.25, y + ph * 0.3, pw * 0.5, ph * 0.6); parla(c, x + pw / 2, y + ph / 2, r, "255,176,92", 0.2 * a); c.fillStyle = `rgba(255,190,104,${0.16 * a})`; c.beginPath(); for (let i = 0; i < 8; i++) { if (rs(x + i * 5) < 0.2) continue; const Y = SU + 18 + i * 14 + rs(x * 3 + i) * 9 + (DUZ - y) * 0.2, e = pw * (0.6 + i * 0.2 + rs(x + i) * 0.9); c.rect(x + pw / 2 - e / 2 + Math.sin(t * 2 + i * 1.4 + x) * (2 + i * 0.8), Y, e, 2 + rs(i + x) * 1.8); } c.fill(); };
    for (const [x, y, pw, ph, an] of W) isikli(x, y, pw, ph, (1 - k01((t - an) / 0.16)) * (0.86 + 0.14 * Math.sin(t * 7 + x)), 22);
    { const [x, y] = W.sultan, son = t > 3.6 ? 1 - k01((t - 3.6) / 0.5) : 1, a = son * (t > 3 ? 0.72 + 0.28 * Math.sin(t * 26) : 1); for (const d of [-1, 0, 1]) isikli(x + d * 30 - 8, y - 14, 16, 29, a, 44); parla(c, x, y, 170, "255,176,92", 0.3 * a); }
    // haberi götüren kayık
    { const u = k01((t - 3.9) / 3), X = 884 - u * 210, Y = 652; if (u > 0 && f.y + f.vh > Y + 60) { c.save(); c.globalAlpha *= arasi(t, 3.9, 4.5); kayik(c, X, Y, 92, t, -1, { n: 3, toh: 3 }); c.restore(); parla(c, X - 44, Y - 20, 74, "255,170,90", 0.5 * arasi(t, 3.9, 4.5)); oval(c, "#ffe0a0", X - 44, Y - 20, 3.4, 4.6); } }
    // sis ve kar
    kut(c, dusey(c, SU - 40, SU + 50, "rgba(150,166,206,0)", [0.5, "rgba(150,166,206,.2)"], [1, "rgba(150,166,206,0)"]), 0, SU - 40, FW, 90); karYagar(c, t, 1);
  });
}
// kar: önde iri, arkada ince; hepsi aynı rüzgârla süzülür
export function karYagar(c, t, a = 1, x0 = -20, y0 = -20) { for (const [n, r, v, q, s] of [[90, 1.5, 34, 0.5, 1], [60, 2.6, 58, 0.72, 3], [16, 4.6, 96, 0.6, 7]]) { c.fillStyle = `rgba(240,245,255,${q * a})`; c.beginPath(); for (let i = 0; i < n; i++) { const z = 0.7 + rs(i * 5 + s) * 0.6, x = x0 + ((rs(i * 3 + s) * 1240 - t * v * 0.36 * z + Math.sin(t * 0.8 + i) * 16) % 1240 + 1240) % 1240, y = y0 + (rs(i * 7 + s) * 840 + t * v * z) % 840; c.moveTo(x + r * z, y); c.arc(x, y, r * z, 0, TAU); } c.fill(); } }

// ============================================================ 5. beş küçük tabut: her davulda bir fener yanar, karanlıktan bir tabut çıkar; sonra karda tek başına Murad
const TAS5 = [[[-2.3, 6.8], [-1.05, 7.7], [0.2, 8.7], [1.4, 9.8], [2.55, 11]], [[-1.95, 6.8], [-1, 7.9], [0.02, 9.1], [1.08, 10.4], [2.15, 11.8]]], BOYU = [1.34, 1.2, 1.06, 0.92, 0.8], AD = [0.36, 0.62], VUR = [0.5, 1.45, 2.4, 3.35, 4.3], yr = (X, Z) => [600 + X * 900 / Z, 338 + 1485 / Z, 900 / Z];
function tabutTas(c, i, D) {      // D: 0 geniş ekran, 1 dik (sıra daha derine gider, beşi birden sığar)
  const [X, Z] = TAS5[D][i], [x, y, k] = yr(X, Z), L = BOYU[i] * k, W = (BOYU[i] + 0.34) * k, h = 0.78 * k;
  // taşın ardında bekleyen: başı önde, feneri tabutun üstüne tutar
  { const [ax, ay, m] = yr(X + AD[0], Z + AD[1]), S = BOY * 0.97 * m; oval(c, "rgba(20,24,40,.4)", ax, ay, m * 0.3, m * 0.07); person(c, ax, ay, S, { act: "stand", dir: -1, robe: ["#2f3a4e", "#4a3038", "#33443f", "#4a4030", "#3a3350"][i], trim: "#7a7468", inner: "#a89c88", sash: "#55505c", hat: ["bork", "sarik", "sarik", "bork", "sarik"][i], hatColor: i % 3 ? "#e6dfd0" : undefined, skin: ["#d29a70", "#c08a60", "#dfac86", "#b97e56", "#d8a47c"][i], beard: ["#2a1a10", "#8a8078", "#4a3018", null, "#e4e0d8"][i], beardLen: 0.45, biyik: "#2a1a10", armTo: [0.24, -0.79], backTo: [0.02, -0.5], amp: 0, t: 0, seed: i * 5 + 3, sade: true, expr: "uzgun" });
    // muşamba fener: pirinç kapak, katlı gövde
    const fx = ax - S * 0.24, fy = ay - S * 0.79, q = S * 0.052; cizgi(c, "#8a6a30", S * 0.008, [fx, fy], [fx, fy + q * 0.7]); kut(c, "#b8883a", fx - q * 0.7, fy + q * 0.6, q * 1.4, q * 0.34); kut(c, yatay(c, fx - q, fx + q, "#d8a860", [0.4, "#fff0c8"], [1, "#c08a48"]), fx - q * 0.9, fy + q * 0.94, q * 1.8, q * 2.1); for (let k = 1; k < 5; k++) kut(c, "rgba(120,70,30,.35)", fx - q * 0.9, fy + q * (0.94 + k * 0.42), q * 1.8, q * 0.08); kut(c, "#b8883a", fx - q * 0.8, fy + q * 3.02, q * 1.6, q * 0.34); }
  // musalla taşı: kalın levha, iki ayak, üstünde kar
  oval(c, "rgba(20,24,40,.5)", x, y + 2, W * 0.6, k * 0.12); for (const d of [-1, 1]) kut(c, yatay(c, x + d * W * 0.34 - k * 0.14, x + d * W * 0.34 + k * 0.14, "#b9b4ae", "#7c7880"), x + d * W * 0.34 - k * 0.14, y - h + k * 0.12, k * 0.28, h - k * 0.12); kut(c, dusey(c, y - h, y - h + k * 0.2, "#d8d3cb", "#97929a"), x - W / 2, y - h, W, k * 0.2); kut(c, "#f2f5f9", x - W / 2 - 2, y - h - k * 0.035, W + 4, k * 0.06); tabutKutu(c, x, y - h - k * 0.02, L, 0.36 * k, k, false);
}
const tabutGece = D => c => { tabutDur(c); for (let i = 4; i >= 0; i--) tabutTas(c, i, D); carp(c, dusey(c, 0, FH, "#2a3462", [0.5, "#3a4470"], [1, "#2c3660"])); };
const FENER5 = TAS5.map(L => L.map(([X, Z]) => { const [x, y, k] = yr(X + AD[0], Z + AD[1]), S = BOY * 0.97 * k; return [x - S * 0.24, y - S * 0.69, k]; }));
export function tabut(c, w, h, t) {
  const D = w < h * 1.1 ? 1 : 0, FEN = FENER5[D], ad = "kavgatabut" + (D ? "dik" : "");
  if (t < 5.9) sahne(c, w, h, { x: D ? 520 : 540, y: 420, ust: 0.5, yt: 150, z: D ? 1 + 0.04 * k01(t / 6) : 1.04 + 0.05 * k01(t / 6), zEn: D ? 1.04 : 1.09 }, ad, tabutGece(D), (c, d, f) => {
    // yanan fenerin aydınlattığı parça: gündüz renkli kat, fenerin çevresinde açılır
    const Y = VUR.map(a => arasi(t, a, a + 0.34)); for (let i = 4; i >= 0; i--) { if (Y[i] <= 0) continue; const [x, y, k] = FEN[i], [bx, , ] = yr(...TAS5[D][i]), sol = bx - (BOYU[i] / 2 + 0.34) * k, sg = Math.max(bx + (BOYU[i] / 2 + 0.34) * k, x + 1.1 * k); c.save(); c.globalAlpha *= Y[i]; c.beginPath(); c.rect(sol, y - 2 * k, sg - sol, 3.8 * k); c.clip(); tabaka(c, ad + i, c => { tabutTas(c, i, D); c.globalCompositeOperation = "source-atop"; kut(c, yuva(c, FEN[i][0], FEN[i][1], 3 * k, [[0, "rgba(255,190,110,.14)"], [0.3, "rgba(120,64,44,.34)"], [0.7, "rgba(40,30,60,.66)"], [1, "rgba(26,28,66,.82)"]]), 0, 0, FW, FH); }); c.restore(); }
    for (let i = 4; i >= 0; i--) if (Y[i] > 0) { const [x, y, k] = FEN[i], g = Y[i] * titre(t + i * 3), v = k01(1 - (t - VUR[i]) / 0.5) * (t >= VUR[i] ? 1 : 0); parla(c, x, y, k * (1.15 + v * 0.9), "255,166,82", 0.24 * g + 0.2 * v); c.save(); c.globalCompositeOperation = "lighter"; c.translate(x - k * 0.1, y + k * 1.42); c.scale(1, 0.2); c.fillStyle = yuva(c, 0, 0, k * 1.9, [[0, `rgba(255,170,90,${0.3 * g})`], [0.5, `rgba(255,150,80,${0.12 * g})`], [1, "rgba(255,140,70,0)"]]); c.fillRect(-k * 2, -k * 2, k * 4, k * 4); c.restore(); parla(c, x, y, k * 0.3, "255,226,160", 0.6 * g); }
    karYagar(c, t, 0.9); const s = k01((t - 5.5) / 0.4); if (s) { c.fillStyle = `rgba(4,4,10,${s})`; c.fillRect(0, 0, FW, FH); }
  }); else { const u = t - 5.9; sahne(c, w, h, { x: 700, y: 400, ust: 0.5, yt: 122, z: 1.08 + 0.05 * k01(u / 3.5), zEn: 1.13 }, "kavgamuradkar", c => { tabutDur(c); carp(c, dusey(c, 0, FH, "#26305c", [0.5, "#4a4c74"], [1, "#30375e"])); for (const x of [566, 834]) { parla(c, x, 330, 150, "255,160,80", 0.5); } }, (c, d, f) => {
    for (const x of [566, 834]) { kut(c, "#2a1c14", x - 3, 330, 6, 46); alevGur(c, x, 332, 7, 34, t + x, { n: 3 }); parla(c, x, 318, 120 * titre(t + x), "255,166,84", 0.3); }
    karYagar(c, t, 0.7); const s = boyu(f), X = f.x + f.vw * (darMi(f) ? 0.5 : 0.5), Y = f.y + f.vh * 1.08, don = u > 1.1; drawTalker(c, X, Y, s, null, { look: { ...LOOKS.murad, full: true, rank: "padisah", plume: true, robe: "#2b1a26", trim: "#c9a24a", inner: "#d8ccb4", fur: "#3a2a22" }, t, seed: 3, expr: don ? "sogukkanli" : "uzgun", exprT: don ? u - 1.1 : undefined, gaze: don ? 0 : -0.8, dir: 1 }); carp(c, yatay(c, f.x, f.x + f.vw, "#8f94c0", [0.5, "#d8c0b4"], [1, "#8f94c0"])); 
    // omuzlara ve kavuğa konan kar
    for (let i = 0; i < 130; i++) { const d = i % 2 ? 1 : -1, q = Math.sqrt(rs(i * 3)); if (i < 96) oval(c, `rgba(240,245,255,${0.5 + 0.4 * rs(i)})`, X + d * s * (0.082 + q * 0.125), Y - s * (0.456 - q * q * 0.03) + rs(i * 7) * s * 0.01, s * (0.0025 + rs(i) * 0.003), s * 0.0024); else oval(c, `rgba(240,245,255,${0.5 + 0.4 * rs(i)})`, X + (rs(i * 5) - 0.5) * s * 0.2, Y - s * (0.787 + rs(i) * 0.02), s * (0.0025 + rs(i) * 0.002), s * 0.0022); }
    karYagar(c, t * 1.25 + 9, 0.8); if (u < 0.45) { c.fillStyle = `rgba(4,4,10,${1 - u / 0.45})`; c.fillRect(0, 0, FW, FH); }
  }); }
}
