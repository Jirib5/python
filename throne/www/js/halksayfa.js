// Adalet Meydanı (1.98): halkın beş katmanı meydanda durur, ortadaki terazi adaleti gösterir.
// Adalet çanının ipini çekersin divan toplanır; keseyi bir topluluğa, müfettişin fenerini kadıya sürüklersin. Kurallar adalet.js'te.
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx } from "./realm.js";
import { ensureAdl, adlWord, LAYERS, canConvene, teftisLock, teftisCost, ihsanLock, ihsanCost } from "./adalet.js";
import { seasonOf } from "./mevsim.js";
import { person, bubble } from "./life.js";
import { ates } from "./flat.js";
import { drawTalker } from "./talker.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { konus, sus } from "./konus.js";
import { azHareket, k01, cik, has } from "./canli.js";

const TAU = Math.PI * 2, W = 400, H = 300;
const U = { m: null, el: null, soz: null, at: {}, can: 0, ogr: 0 };
const YER = { ulema: [58, 190], asker: [132, 188], saray: [342, 190], reaya: [58, 278], esnaf: [342, 278] };
const KADI = [266, 188], IP = [224, 122], ESYA = { kese: [146, 272], fener: [254, 272] };
const L = {
  ulema: [{ robe: "#24504a", hat: "sarik", beard: "#e0dcd2", s: 60 }, { robe: "#2c3a5c", hat: "sarik", beard: "#8a8074", s: 58 }, { robe: "#5a4a34", hat: "sarik", beard: "#3a2a1a", s: 56 }],
  asker: [{ robe: "#a8283a", hat: "bork", sash: "#e8c27a", s: 60 }, { robe: "#2a4a7a", hat: "bork", sash: "#e8c27a", s: 58 }, { robe: "#3a6a44", hat: "bork", sash: "#e8c27a", s: 57 }],
  saray: [{ robe: "#5a2c6a", trim: "#f0c860", hat: "kavuk", beard: "#4a3420", s: 62 }, { robe: "#8a3a22", trim: "#f0c860", hat: "sarik", beard: "#2a1a10", s: 58 }, { robe: "#20606a", trim: "#f0c860", hat: "kavuk", beard: "#a89a88", s: 57 }],
  reaya: [{ robe: "#7a5a3a", hat: "takke", beard: "#5a4430", s: 70 }, { robe: "#7a4a5a", hat: "yasmak", s: 66 }, { robe: "#5a6a44", hat: "takke", beard: "#2a1a10", s: 66 }],
  esnaf: [{ robe: "#3f6a4a", hat: "sarik", beard: "#8a7a6a", sash: "#c8963c", s: 70 }, { robe: "#8a5a2a", hat: "takke", beard: "#3a2414", s: 66 }, { robe: "#4a4a6a", hat: "sarik", beard: "#4a3420", s: 66 }],
};
const SES = { reaya: { id: "koylu", bak: { age: 48 } }, esnaf: { id: "tuccar", bak: { age: 44 } }, ulema: { id: "ulema", bak: { age: 66 } }, asker: { id: "nefer", bak: { age: 27 } }, saray: { id: "aga", bak: { age: 52 } } };
const HAL = v => v >= 75 ? 3 : v >= 50 ? 2 : v >= 25 ? 1 : 0;
const REN = ["#ff8a74", "#f2b060", "#f0dc9a", "#a8e08a"];
const LAF = {
  reaya: [() => _t("Ocağımız söndü! Adalet nerede?"), () => _t("Vergi ağır, kadı sağır, padişahım."), () => _t("Şükür, ekmeğimiz var."), () => _t("Köyde türkünü söylüyoruz, padişahım!")],
  esnaf: [() => _t("Kepenkleri indiririz, bilesin!"), () => _t("Alan yok, satan yok, hünkârım."), () => _t("Çarşı yerinde, hünkârım."), () => _t("Bereket yağıyor! Siftah senden, bereket Allah'tan.")],
  ulema: [() => _t("Kitap bir yanda kaldı, hüküm bir yanda!"), () => _t("Medresenin damı akıyor, hünkârım."), () => _t("İlim yolunda yürüyoruz."), () => _t("Duamız adil padişahla.")],
  asker: [() => _t("Kazanı deviririz! Ulufe nerede?"), () => _t("Pilav soğuk, maaş geç, hünkârım."), () => _t("Emrindeyiz, hünkârım."), () => _t("Bir işaret et, dağları aşalım!")],
  saray: [() => _t("Rüzgâr dönüyor… Fısıltıları duyuyor musun?"), () => _t("Kimse yerinden emin değil, hünkârım."), () => _t("Kapınızda bekleriz, hünkârım."), () => _t("Gölgeniz üstümüzden eksilmesin!")],
};

const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, Q) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const cokgen = (c, r, Q) => { c.fillStyle = r; c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const dusey = (c, Q, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); Q.forEach((r, i) => q.addColorStop(i / (Q.length - 1), r)); return q; };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const kemer = (c, r, x, y, w, h) => { c.fillStyle = r; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h * 0.55); c.quadraticCurveTo(x - w * 0.45, y - h * 0.88, x, y - h); c.quadraticCurveTo(x + w * 0.45, y - h * 0.88, x + w / 2, y - h * 0.55); c.lineTo(x + w / 2, y); c.fill(); };

let ARKA = null;
function arka(s, ton) {   // ton 0 zalim: kararan gök, 1 adil: açık gök
  const key = s + ton; if (ARKA && ARKA.key === key) return ARKA.cv; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"), k = ton / 4, kis = s === "kis", m = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`; c.scale(3, 3);
  kut(c, dusey(c, [m([44, 36, 62], [84, 156, 210]), m([128, 78, 84], [188, 220, 224]), m([200, 126, 92], [255, 234, 188])], 0, 150), 0, 0, W, 160); for (let i = 0; i < 7; i++) { const x = has(i * 3) * W, y = 14 + has(i * 7) * 52, r = 16 + has(i) * 16; oval(c, k < 0.4 ? "rgba(50,34,58,.4)" : "rgba(255,250,240,.55)", x, y, r, r * 0.36); oval(c, k < 0.4 ? "rgba(50,34,58,.4)" : "rgba(255,250,240,.55)", x + r * 0.6, y + 4, r * 0.7, r * 0.26); }
  c.fillStyle = kis ? "#b8c4d2" : m([70, 58, 74], [138, 164, 118]); c.beginPath(); c.moveTo(0, 122); c.bezierCurveTo(70, 100, 130, 112, 200, 118); c.bezierCurveTo(270, 108, 340, 102, 400, 122); c.lineTo(400, 170); c.lineTo(0, 170); c.fill();
  for (const [x, h] of [[14, 40], [112, 36], [292, 36], [390, 40]]) { c.fillStyle = "#2f4a3c"; c.beginPath(); c.moveTo(x, 156 - h); c.bezierCurveTo(x + 8, 140 - h * 0.4, x + 7, 152, x, 156); c.bezierCurveTo(x - 7, 152, x - 8, 140 - h * 0.4, x, 156 - h); c.fill(); }
  // cami (ulema)
  const tas = "#ead9ba", go = "#c2a47c", kur = kis ? "#e6edf2" : "#7c92a6"; kut(c, dusey(c, [tas, go], 100, 166), 26, 112, 72, 52); for (const [x, r] of [[40, 11], [84, 11]]) { c.fillStyle = kur; c.beginPath(); c.arc(x, 112, r, Math.PI, 0); c.fill(); } kut(c, tas, 40, 98, 44, 16); c.fillStyle = kur; c.beginPath(); c.arc(62, 99, 22, Math.PI, 0); c.fill(); oval(c, "rgba(255,255,255,.35)", 54, 87, 5, 7, 0.6); ciz(c, "#f0c860", 1.6, [[62, 77], [62, 70]]); for (const x of [20, 104]) { kut(c, dusey(c, [tas, go], 50, 164), x - 3.4, 56, 6.8, 108); kutu(c, go, x - 5.4, 82, 10.8, 4, 1); cokgen(c, "#5c6c86", [[x - 5, 56], [x, 34], [x + 5, 56]]); } for (const x of [38, 62, 86]) { kemer(c, "#7a5a3c", x, 164, 15, 32); kemer(c, "#3a2018", x, 164, 11, 28); }
  // kışla kapısı yerine kazan ocağı yok: asker açıkta durur. Saray köşkü (sağ)
  kut(c, dusey(c, ["#f2e4c8", "#cbb088"], 104, 166), 304, 110, 76, 54); kut(c, "#3f8a94", 304, 108, 76, 5); for (let i = 0; i < 15; i++) oval(c, "#dff2ec", 307 + i * 5, 110.5, 1.2); cokgen(c, kis ? "#e6edf2" : "#8a3a30", [[294, 108], [320, 80], [364, 80], [390, 108]]); ciz(c, "rgba(40,10,10,.35)", 1, [[302, 101], [382, 101]]); ciz(c, "rgba(40,10,10,.35)", 1, [[310, 92], [374, 92]]); ciz(c, "#f0c860", 1.8, [[342, 80], [342, 68]]); oval(c, "#f0c860", 342, 67, 2.4); for (const x of [320, 342, 364]) { kemer(c, "#b8323a", x, 164, 17, 40); kemer(c, "#40141c", x, 164, 12, 35); }
  // Adalet Kulesi (orta)
  kut(c, dusey(c, ["#f0e0c2", "#c4a67e"], 40, 170), 176, 88, 48, 82); kut(c, "rgba(80,40,20,.13)", 206, 88, 18, 82); kutu(c, "#b8956a", 170, 84, 60, 6, 1); for (const x of [180, 200, 220]) kut(c, "#d8bf96", x - 2.4, 46, 4.8, 40); kut(c, "rgba(60,30,40,.35)", 182, 48, 36, 38); kutu(c, "#b8956a", 172, 42, 56, 5, 1); cokgen(c, kis ? "#e6edf2" : "#4a627e", [[170, 42], [200, 4], [230, 42]]); cokgen(c, "rgba(255,255,255,.2)", [[170, 42], [200, 4], [190, 42]]); ciz(c, "#f0c860", 2, [[200, 6], [200, -4]]); kemer(c, "#8a6a48", 200, 170, 28, 52); kemer(c, "#2a1214", 200, 170, 22, 46);
  // meydan
  c.fillStyle = dusey(c, kis ? ["#d2d8e0", "#a4acba"] : [m([150, 118, 92], [226, 204, 164]), m([92, 66, 54], [166, 132, 92])], 158, 300); c.beginPath(); c.moveTo(0, 166); c.quadraticCurveTo(200, 156, 400, 166); c.lineTo(400, 300); c.lineTo(0, 300); c.fill(); c.strokeStyle = "rgba(70,36,18,.15)"; c.lineWidth = 1; for (let i = 1; i < 7; i++) { c.beginPath(); c.ellipse(200, 250, i * 38, i * 13, 0, 0, TAU); c.stroke(); } for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; ciz(c, "rgba(70,36,18,.12)", 1, [[200 + Math.cos(a) * 38, 250 + Math.sin(a) * 13], [200 + Math.cos(a) * 236, 250 + Math.sin(a) * 80]]); }
  // reaya: buğday demetleri; esnaf: tezgâh
  for (const [x, y] of [[14, 252], [26, 246]]) { for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5; ciz(c, i % 2 ? "#c4953a" : "#e8bc58", 2, [[x + u * 16, y], [x + u * 4, y - 13], [x + u * 20, y - 28]]); oval(c, "#ffe08a", x + u * 20, y - 29, 1.8, 3.6, u); } ciz(c, "#8a4a1c", 2.4, [[x - 3.4, y - 13], [x + 3.4, y - 13]]); }
  kut(c, "#5a3420", 362, 214, 3, 40); kut(c, "#5a3420", 394, 214, 3, 40); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#f4e8d0" : "#b8323a"; c.beginPath(); c.moveTo(356 + i * 8, 204); c.lineTo(364 + i * 8, 204); c.lineTo(364 + i * 8, 216); c.quadraticCurveTo(360 + i * 8, 222, 356 + i * 8, 216); c.fill(); } kut(c, "#8a5a34", 358, 238, 42, 16); for (const [x, r] of [[364, "#e0582c"], [373, "#8ab04a"], [382, "#e8b83c"], [391, "#b8323a"]]) for (const d of [0, 4, 2]) oval(c, r, x + d, 237 - (d === 2 ? 3 : 0), 2.8);
  ARKA = { key, cv }; return cv;
}
const kese = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); oval(c, "rgba(30,12,4,.3)", 0, 1, 11, 2.6); c.fillStyle = "#2f7a4a"; c.beginPath(); c.moveTo(-4, -15); c.bezierCurveTo(-14, -9, -12, 0, -7, 0); c.lineTo(7, 0); c.bezierCurveTo(12, 0, 14, -9, 4, -15); c.closePath(); c.fill(); oval(c, "#4a9c64", -3, -7, 3, 5, 0.3); cokgen(c, "#3a8a56", [[-4, -15], [-7, -20], [0, -18], [7, -20], [4, -15]]); ciz(c, "#f0c860", 1.8, [[-5, -15], [5, -15]]); oval(c, "#f0c860", 2, -6, 3.4); oval(c, "#a86a14", 2, -6, 1.6); c.restore(); };
const fener = (c, x, y, s, t) => { c.save(); c.translate(x, y); c.scale(s, s); isik(c, 0, -10, 24, "255,210,110", 0.5 + Math.sin(t * 7) * 0.08); oval(c, "rgba(30,12,4,.3)", 0, 1, 9, 2.4); c.strokeStyle = "#5a3a20"; c.lineWidth = 1.8; c.beginPath(); c.arc(0, -21, 5, Math.PI, 0); c.stroke(); kutu(c, "#6a4424", -8, -4, 16, 4, 1.4); kutu(c, "#ffe08a", -6, -18, 12, 14, 2); oval(c, "#ff9a2c", 0, -9, 2.6, 5); oval(c, "#fff6d0", 0, -8, 1.3, 2.8); for (const q of [-6.4, 0, 6.4]) kut(c, "#6a4424", q - 0.8, -18, 1.6, 14); cokgen(c, "#8a5a2c", [[-9, -18], [-4, -23], [4, -23], [9, -18]]); c.restore(); };
function yuz(c, x, y, r, h) { oval(c, "rgba(40,8,16,.8)", x, y, r + 1.4); oval(c, REN[h], x, y, r); const k = "#4a1a10"; for (const d of [-1, 1]) { oval(c, k, x + d * r * 0.36, y - r * 0.18, r * 0.13, r * 0.18); if (!h) ciz(c, k, r * 0.17, [[x + d * r * 0.62, y - r * 0.62], [x + d * r * 0.16, y - r * 0.4]]); } c.strokeStyle = k; c.lineWidth = r * 0.18; c.lineCap = "round"; c.beginPath(); if (h > 1) c.arc(x, y + r * (h > 2 ? 0.05 : -0.1), r * 0.5, 0.35, Math.PI - 0.35); else c.arc(x, y + r * 0.72, r * 0.42, Math.PI + 0.45, -0.45); c.stroke(); }
function ad(c, yz, x, y, h, mut) { c.font = "700 11.5px Mulish, system-ui, sans-serif"; const w = c.measureText(yz).width + 27; x = clamp(x, w / 2 + U.m.sol + 4, U.m.sag - w / 2 - 4); if (mut) kutu(c, "#ffe08a", x - w / 2 - 1.6, y - 9.6, w + 3.2, 19.2, 9.6); kutu(c, "rgba(44,8,18,.92)", x - w / 2, y - 8, w, 16, 8); yuz(c, x - w / 2 + 9, y, 5.6, h); c.fillStyle = "#fff0d0"; c.textAlign = "left"; c.textBaseline = "middle"; c.fillText(yz, x - w / 2 + 19, y + 0.8); }
function terazi(c, x, y, v, t) {
  const e = (v - 50) / 50 * 0.34 + Math.sin(t * 0.9) * 0.018 + Math.sin(t * 7) * 0.09 * Math.max(0, 1 - (performance.now() - (U.at.terazi || -9e9)) / 1400), bx = Math.cos(e) * 38, by = Math.sin(e) * 38; oval(c, "rgba(40,16,8,.3)", x, y + 2, 32, 6); kutu(c, "#7a4a24", x - 24, y - 6, 48, 8, 3); kutu(c, "#d8a23c", x - 17, y - 12, 34, 7, 3); c.fillStyle = dusey(c, ["#ffe49a", "#b87a20"], y - 84, y); c.beginPath(); c.moveTo(x - 3, y - 84); c.quadraticCurveTo(x - 5, y - 40, x - 8, y - 12); c.lineTo(x + 8, y - 12); c.quadraticCurveTo(x + 5, y - 40, x + 3, y - 84); c.fill(); oval(c, "#e8b850", x, y - 48, 6, 5);
  ciz(c, "#8a5a14", 5.6, [[x - bx, y - 82 + by], [x + bx, y - 82 - by]]); ciz(c, "#ffd86a", 3.6, [[x - bx, y - 82 + by], [x + bx, y - 82 - by]]); oval(c, "#ffe9a8", x, y - 83, 6); oval(c, "#b8323a", x, y - 83, 3);
  for (const [d, r] of [[-1, 0], [1, 1]]) { const X = x + d * bx, Y = y - 82 - d * by, Q = Y + 36; ciz(c, "#c89a3c", 1, [[X, Y], [X - 14, Q]]); ciz(c, "#c89a3c", 1, [[X, Y], [X + 14, Q]]); if (!r) { c.fillStyle = "#fff6e4"; c.beginPath(); c.moveTo(X, Q); c.bezierCurveTo(X - 13, Q - 9, X - 7, Q - 19, X, Q - 12); c.bezierCurveTo(X + 7, Q - 19, X + 13, Q - 9, X, Q); c.fill(); if (v > 55) isik(c, X, Q - 8, 20, "255,246,200", (v - 50) / 70); } else { ciz(c, "#dfe6ee", 3.4, [[X - 8, Q - 3], [X + 6, Q - 19]]); ciz(c, "#8a5a24", 3, [[X - 10, Q - 9], [X - 4, Q - 2]]); if (v < 45) isik(c, X, Q - 8, 20, "255,80,50", (50 - v) / 60); } c.fillStyle = "#e0ac40"; c.beginPath(); c.moveTo(X - 17, Q - 1); c.quadraticCurveTo(X, Q + 14, X + 17, Q - 1); c.closePath(); c.fill(); ciz(c, "#fff0b0", 1.6, [[X - 17, Q - 1], [X + 17, Q - 1]]); }
}
const de = (x, y, s, kim, d, yan) => { const n = konus(s, kim, { duygu: d, yan }); U.soz = { x, y, s, t: performance.now(), n: sozSure(s, n) }; };
const DR = ["ofkeli", "uzgun", "sakin", "mutlu"];
const kullan = (g, k) => k === "kese" ? !ihsanLock(g) : !teftisLock(g);
const hedef = (k, x, y) => k === "kese" ? Object.keys(YER).find(q => Math.hypot(x - YER[q][0], y - YER[q][1] + 26) < 46) : Math.hypot(x - KADI[0], y - KADI[1] + 26) < 46 ? "kadi" : null;

export function halkCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), A = ensureAdl(g), s = seasonOf(g.m).id, az = azHareket(), o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o; if (az) t = 1.7; U.m = { s: o, ox, oy, g, ac, sol: Math.max(0, -ox / o), sag: Math.min(W, (w - ox) / o) }; const E = U.el, sur = E && E.mov ? E.k : null, gec = k => (now - (U.at[k] || -9e9)) / 1000; c.save(); c.translate(ox, oy); c.scale(o, o); c.drawImage(arka(s, Math.round(clamp(A.v, 0, 100) / 25)), 0, 0, W, H);
  // güvercinler adil meydana iner
  if (A.v >= 60) for (let i = 0; i < 5; i++) { const u = (t * 0.05 + i * 0.21) % 1, x = -20 + u * 440, y = 60 + Math.sin(u * 9 + i) * 16, f = Math.sin(t * 11 + i * 2) * 5; ciz(c, "#fffaf0", 2, [[x - 6, y - f], [x, y], [x + 6, y - f]]); oval(c, "#fffaf0", x, y + 0.6, 3, 1.6); }
  else if (A.v < 30) for (let i = 0; i < 4; i++) { const a = t * 0.4 + i * 1.6, x = 200 + Math.cos(a) * (60 + i * 16), y = 26 + Math.sin(a) * 12; ciz(c, "#1c1018", 2, [[x - 7, y - 3 + Math.sin(t * 6 + i) * 3], [x, y], [x + 7, y - 3 + Math.sin(t * 6 + i) * 3]]); }
  // adalet çanı ve ipi
  const ce = E && E.k === "ip" ? clamp(E.y - E.y0, 0, 26) : 0, cg = gec("can"), sl = cg < 3 ? Math.sin(cg * 9) * 0.5 * (1 - cg / 3) : ce * 0.012 + Math.sin(t * 0.8) * 0.02, hz = canConvene(g); c.save(); c.translate(200, 50); c.rotate(sl); c.fillStyle = dusey(c, ["#ffe49a", "#b07420"], 0, 24); c.beginPath(); c.moveTo(-3, 0); c.bezierCurveTo(-10, 4, -8, 16, -13, 22); c.lineTo(13, 22); c.bezierCurveTo(8, 16, 10, 4, 3, 0); c.fill(); oval(c, "#7a4a14", 0, 24, 3.4); c.restore(); if (cg < 1.6) for (let i = 0; i < 3; i++) { const u = cg - i * 0.25; if (u > 0) { c.strokeStyle = `rgba(255,232,150,${Math.max(0, 0.8 - u)})`; c.lineWidth = 2; c.beginPath(); c.arc(200, 64, 16 + u * 60, 0, TAU); c.stroke(); } }
  const iy = IP[1] + ce + (hz && !E ? Math.sin(t * 2.4) * 2 : 0); if (hz) isik(c, IP[0], iy, 22, "255,226,140", 0.4 + 0.25 * Math.sin(t * 3)); ciz(c, "#7a4e24", 2, [[206, 66], [IP[0], 82], [IP[0], iy - 6]]); oval(c, "#b8323a", IP[0], iy - 4, 5, 4.4); for (let i = -2; i < 3; i++) ciz(c, "#e0505a", 1.8, [[IP[0] + i * 1.5, iy - 2], [IP[0] + i * 2.6 + Math.sin(t * 2 + i) * 0.6, iy + 11]]);
  // topluluklar: arkadakiler önce
  const KD = gec("fener"), ru = g.court.rusvet || 0; for (const k of ["ulema", "asker", "saray", "KADI", "TERAZI", "reaya", "esnaf"]) {
    if (k === "TERAZI") { terazi(c, 200, 260, A.v, t); continue; }
    if (k === "KADI") { const [x, y] = KADI, n = Math.round(clamp(ru / 100, 0, 1) * 14); if (sur === "fener") isik(c, x, y - 28, 48, "255,226,140", 0.5); for (let i = 0; i < n; i++) { const r = i < 7 ? 0 : i < 11 ? 1 : 2, a = i - [0, 7, 11][r], m = [7, 4, 3][r]; oval(c, "#8a5a14", x + 19 + (a - (m - 1) / 2) * 4, y + 1 - r * 3.4, 3.2, 2.1); oval(c, "#ffd45a", x + 19 + (a - (m - 1) / 2) * 4, y - r * 3.4, 3, 1.8); } if (KD < 5) isik(c, x, y - 20, 50, "255,220,120", 0.6 * (1 - KD / 5)); person(c, x + (KD < 3 && !az ? Math.sin(t * 30) * 0.8 : 0), y, 60, { act: KD < 5 ? "talk" : "stand", t, seed: 9, dir: -1, robe: "#1f2f5a", trim: "#e3c06a", hat: "kavuk", beard: "#d8d2c6", kal: 1 }); if (KD < 2) for (let i = 0; i < 9; i++) { const u = k01(KD - i * 0.05); oval(c, `rgba(255,214,90,${1 - u})`, x + 18 + (has(i) - 0.5) * 60 * u, y - 6 - Math.sin(u * 3) * 34, 2.6); } continue; }
    const [x, y] = YER[k], v = A.k[k], H0 = HAL(v), ih = gec(k), hh = ih < 5 ? 3 : H0, yk = sur === "kese" && hedef("kese", E.x, E.y) === k; if (sur === "kese") isik(c, x, y - 28, 54, "255,226,140", yk ? 0.75 : 0.35); if (!hh) isik(c, x, y - 20, 58, "255,70,30", 0.35 + 0.1 * Math.sin(t * 6));
    if (k === "asker") { oval(c, "rgba(30,12,4,.3)", x + 26, y + 5, 13, 3); c.save(); c.translate(x + 26, y + 3); if (!hh) c.rotate(1.1); c.fillStyle = "#b0683a"; c.beginPath(); c.moveTo(-13, -14); c.bezierCurveTo(-15, 2, 15, 2, 13, -14); c.fill(); oval(c, "#e0a068", 0, -14, 13, 3.4); oval(c, hh ? "#fff2d0" : "#4a2414", 0, -14, 10.4, 2.2); c.restore(); }
    L[k].slice().reverse().forEach((q, j) => { const i = 2 - j, X = x + [0, -23, 21][i] * (k === "asker" ? 0.72 : 1), Y = y + [4, -3, -2][i], zip = hh === 3 && !az ? Math.abs(Math.sin(t * 4 + i * 1.3)) * 4 : 0, tit = !hh && !az ? Math.sin(t * 13 + i * 2) * 1.2 : 0; person(c, X + tit, Y - zip, q.s, { act: hh === 2 ? "stand" : "talk", say: hh === 1 ? i === 0 : undefined, t: t * (hh ? 1 : 1.8) + i * 2, seed: i * 5 + k.length, dir: X < 200 ? 1 : -1, kal: 1, ...q, s: undefined }); if (!hh && i) { const m = X + (i === 1 ? -8 : 8), n = Y - q.s * 0.72; ciz(c, "#5a3420", 2.6, [[m, n + 26], [m, n]]); ates(c, m, n + 2, 9, 17, t + i); } });
    if (ih < 3) for (let i = 0; i < 16; i++) { const u = k01(ih / 1.7 - i * 0.05); if (u > 0 && u < 1) { oval(c, "#8a5a14", x + (has(i * 3) - 0.5) * 74, y - 92 + u * u * 90 + 0.8, 3); oval(c, "#ffd860", x + (has(i * 3) - 0.5) * 74, y - 92 + u * u * 90, 2.8, 2.8 * Math.abs(Math.cos(t * 8 + i))); } }
    ad(c, LAYERS.find(q => q[0] === k)[1], x, y < 240 ? y - 72 : y + 13, hh, yk);
  }
  ad(c, `${_t("Adalet")} ${Math.round(A.v)}`, 200, 274, HAL(A.v));
  // eşyalar
  for (const [k, p] of Object.entries(ESYA)) { if (sur === k) continue; const ok = kullan(g, k); c.globalAlpha = ok ? 1 : 0.4; if (ok) isik(c, p[0], p[1] - 9, 22, "255,226,140", 0.3 + 0.2 * Math.sin(t * 3)); (k === "kese" ? kese : fener)(c, p[0], p[1] + 4, 0.96, t); c.globalAlpha = 1; }
  if (sur && ESYA[sur]) (sur === "kese" ? kese : fener)(c, E.x, E.y + 12, 1.4, t);
  else if (!U.ogr && kullan(g, "kese")) { const u = (t * 0.35) % 1, q = cik(u), x = 146 - q * 80, y = 266 - Math.sin(u * Math.PI) * 26; c.globalAlpha = Math.sin(u * Math.PI); oval(c, "#fff6e0", x + 5, y + 8, 6, 7, -0.4); ciz(c, "#fff6e0", 5, [[x + 1, y + 5], [x - 3, y - 6]]); oval(c, "rgba(255,230,150,.5)", x - 3, y - 7, 8); c.globalAlpha = 1; }
  if (s === "kis" && !az) for (let i = 0; i < 40; i++) { const u = (t * (0.07 + has(i) * 0.05) + has(i * 3)) % 1; oval(c, "rgba(255,255,255,.9)", (has(i * 5) * 430 + Math.sin(t + i) * 9 - u * 24 + 400) % 400, u * 300, 1 + has(i + 2) * 1.4); }
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, Z.x, Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.hs) { cv.dataset.hs = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e), G = U.m.g; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, k: Math.hypot(x - IP[0], y - IP[1]) < 26 ? "ip" : Object.keys(ESYA).find(k => kullan(G, k) && Math.hypot(x - ESYA[k][0], y - ESYA[k][1] + 9) < 25) }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 6) { E.mov = 1; U.ogr = 1; sound(E.k === "kese" ? "coin" : "wood"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { g: G, ac: B } = U.m; if (E.k === "ip" && (!E.mov || E.y - E.y0 > 8)) return can(G, B); if (!E.mov) return dokun(x, y); if (!ESYA[E.k]) return; const d = hedef(E.k, x, y); if (!d) return sound("wood"); B("hk-ver", d); }); }
}
function can(g, ac) { if (!canConvene(g)) { sound("wood"); return de(200, 60, _t("Divan bu ay toplandı, hünkârım."), { id: "cavus", bak: { age: 40 } }, "sakin", 0); } if ((performance.now() - (U.at.can || -9e9)) < 1200) return; U.at.can = performance.now(); U.cal = 1; sound("can"); titre(30); setTimeout(() => { U.cal = 0; if (document.getElementById("hs-cv")) ac("mezalim"); }, azHareket() ? 60 : 900); }   // çan çalarken ay dönmesin (halkTut)
function dokun(x, y) {
  const { g } = U.m, A = ensureAdl(g); if (Math.hypot(x - KADI[0], y - KADI[1] + 26) < 28) return de(KADI[0] - 20, 128, g.court.rusvet > 50 ? _t("Bu altınlar mı? Şey… halamdan kaldı.") : g.court.rusvet > 20 ? _t("Hediyeyi geri çevirmek ayıp olur, hünkârım.") : _t("Defterim açık, vicdanım rahat."), { id: "kadi", bak: { age: 62 } }, g.court.rusvet > 20 ? "endiseli" : "sakin", 0.3);
  const k = Object.keys(YER).find(k => Math.abs(x - YER[k][0]) < 44 && y > YER[k][1] - 72 && y < YER[k][1] + 24); if (k) { const h = HAL(A.k[k]); return de(clamp(YER[k][0], 88, 312), YER[k][1] - (YER[k][1] < 240 ? 92 : 78), LAF[k][h](), SES[k], DR[h], (YER[k][0] - 200) / 260); }
  if (Math.abs(x - 200) < 54 && y > 150 && y < 276) { U.at.terazi = performance.now(); sound("coin"); return de(200, 150, adlWord(A.v) + ".", { id: "cavus", bak: { age: 40 } }, DR[HAL(A.v)], 0); }
  if (Math.hypot(x - 200, y - 62) < 26) return can(g, U.m.ac); if (y > 170) sound("step");
}

// ============================================================ sağ taraf
const SIM = { reaya: "basak", esnaf: "terazi", ulema: "kitap", asker: "kilic", saray: "tac" };
const YUZ = {}; const kadiYuz = e => { if (YUZ[e]) return YUZ[e]; const c = document.createElement("canvas"); c.width = c.height = 112; const x = c.getContext("2d"), q = x.createRadialGradient(56, 42, 4, 56, 56, 72); q.addColorStop(0, "#c8a45a"); q.addColorStop(1, "#4a2418"); x.fillStyle = q; x.fillRect(0, 0, 112, 112); drawTalker(x, 56, 63 + 186 * 0.605, 186, "sen", { t: 0.4, expr: e, look: { full: true, age: 60, skin: "#dcae8c", robe: "#1f2f4a", trim: "#e3c06a", inner: "#f0e6d0", hat: "orfi", beard: "#e8e4dc", beardLen: 1.1, plume: null } }); return (YUZ[e] = c.toDataURL()); };
export function halkSayfa(g) {
  const A = ensureAdl(g), v = Math.round(A.v), hz = canConvene(g), wait = Math.max(0, A.next - monthIdx(g)), il = ihsanLock(g), tl = teftisLock(g), ru = Math.round(g.court.rusvet || 0), en = LAYERS.map(q => [q, A.k[q[0]]]).sort((a, b) => a[1] - b[1])[0];
  return `<div class="im al hs"><div class="im-l"><canvas id="hs-cv" aria-label="${esc(_t("Adalet Meydanı"))}"></canvas></div><div class="im-r">
    <div class="al-k"><div class="am-k"><img src="${kadiYuz(v >= 60 ? "mutlu" : v >= 40 ? "sakin" : "endiseli")}" alt=""><div><b class="al-b">${esc(adlWord(v))}</b><p class="cz-r">${esc(hz ? wait ? _t("Çanın ipini çek, divan toplansın.") : _t("Davacılar kapıda bekliyor.") : _t("Divan bu ay toplandı."))}</p></div></div><div class="al-ds"><button type="button" class="al-d${hz ? " ana" : ""}" data-rw="mezalim"${hz ? "" : " disabled"}>${simgeSvg("terazi")}<b>${esc(_t("Divanı topla"))}</b></button><button type="button" class="al-d ey-df" data-rw="halk-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
    <div class="al-k"><div class="ey-s">${simgeSvg("kese")}<span>${esc(il || (A.k[en[0][0]] < 50 ? _t`En dertli: ${en[0][1]}` : _t("Keseyi bir topluluğa sürükle")))}</span><u>${sayi(ihsanCost(g))}</u></div>${LAYERS.map(([k, n, d, col]) => { const x = Math.round(A.k[k]); return `<div class="hs-r${x < 25 ? " kot" : ""}" title="${esc(d)}">${simgeSvg(SIM[k])}<span>${esc(n)}</span><i style="--k:${x}%;--r:${x < 25 ? "#e0563c" : col}"></i><button type="button" data-rw="hk-ver" data-arg="${k}" aria-label="${esc(_t`Kese ver: ${n}`)}"${il ? " disabled" : ""}>${simgeSvg("kese")}</button></div>`; }).join("")}</div>
    <div class="al-k"><div class="al-o${ru > 50 ? " kirik" : ""}">${simgeSvg("goz")}<span>${esc(_t("Rüşvet"))}</span><i style="--k:${ru}%"></i></div><div class="al-ds"><button type="button" class="al-d${ru > 40 && !tl ? " ana" : ""}" data-rw="hk-ver" data-arg="kadi" title="${esc(tl || _t("Rüşvet alan kadılar azledilir: rüşvet düşer, reaya sevinir; onları kayıran saray çevresi bozulur. Yılda bir kez."))}"${tl ? " disabled" : ""}>${simgeSvg("fener")}<b>${esc(_t("Müfettiş gönder"))}</b><u>${sayi(teftisCost(g))}</u></button></div></div>
    ${A.log.length ? `<div class="al-k"><b class="al-b">${esc(_t("Son hükümler"))}</b>${A.log.slice(0, 3).map(e => `<div class="ey-s">${simgeSvg("terazi")}<span>${esc(e.t)}</span><u class="${e.known ? e.d > 0 ? "hs-i" : "hs-k" : ""}">${e.known ? (e.d > 0 ? "+" : "−") + Math.abs(e.d) : "?"}</u></div>`).join("")}</div>` : ""}
  </div></div>`;
}
export const halkTut = () => !!(U.el && U.el.mov) || !!U.cal;
export const halkBirak = () => { U.el = null; if (U.soz) { U.soz = null; sus(); } };
export const halkOldu = k => { U.at[k === "kadi" ? "fener" : k] = performance.now(); const [x, y] = k === "kadi" ? KADI : YER[k]; if (document.getElementById("hs-cv")) k === "kadi" ? de(x - 20, 128, _t("Aman hünkârım! Sayalım, eksiksiz verelim!"), { id: "kadi", bak: { age: 62 } }, "endiseli", 0.3) : de(clamp(x, 88, 312), y - (y < 240 ? 92 : 78), _t("Padişahım çok yaşa!"), SES[k], "mutlu", (x - 200) / 260); };
window.__hs = { U, YER, KADI, IP, ESYA };
