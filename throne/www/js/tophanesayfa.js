// Tophâne-i Amire (2.3): dökümhane. Ocaktaki kızgın potayı topa, tüfeğe, gemi modeline ya da haritaya bırakınca o sanat ilerler.
// Körüğe basınca ocak kızar, sıradaki iş ucuzlar. Topa dokununca karşı sırta ateş eder. Kurallar court.js'te (upgradeTech, korukBas).
import { zemin as zeminBas } from "./katman.js";
import { disari, DIS_RENK, pencereden } from "./sahnehava.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { TECH } from "./devlet.js";
import { techCost, techLock, korukVar, atolyeBedel, silahBedel, silahLock } from "./court.js";
import { ATOLYE, AT_MAX, HANGI, SILAH, kademe, atolyeEksik, ensureAt } from "./atolye.js";
import { SILAH_CIZ, silahResim } from "./silahciz.js";
import { person, bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01, has } from "./canli.js";
import { kut, oval, ciz, cokgen, kutu, dusey, isik, yildiz } from "./mektepsayfa.js";
import { gemiCiz } from "./tersanesayfa.js";

const TAU = Math.PI * 2, W = 400, H = 300;
const U = { m: null, el: null, soz: null, at: {}, sec: "top", ogr: 0, bas: 0, gul: null, delik: [] };
const IS = ["top", "tufek", "tersane", "bahriye"], YER = { top: [196, 226], tufek: [168, 104], tersane: [338, 236], bahriye: [286, 176] }, OCAK = [58, 150], POTA = [104, 166], KORUK = [54, 250], HEDEF = [318, 78];
const AD = { top: () => _t("Topçuluk"), tufek: () => _t("Tüfek"), tersane: () => _t("Gemi"), bahriye: () => _t("Harita") }, SIM = { top: "kalkan", tufek: "ok", tersane: "gemi", bahriye: "harita" };

// fırının boyu kademeyle büyür: 1 küçük ocak … 4 büyük dökümhane
const FB = [0.74, 0.87, 1, 1.13], firinDon = (c, lv, fn) => { const s = FB[lv - 1]; c.save(); c.translate(58, 206); c.scale(s, s); c.translate(-58, -206); fn(); c.restore(); };
let ARKA = null;
function arka(mv = "", lv = 1) {
  const ah = mv + "|" + lv; if (ARKA && ARKA.mv === ah) return ARKA; const R = DIS_RENK[mv]; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3);
  kut(c, dusey(c, ["#4a2820", "#7a4a34"], 0, 190), 0, 0, W, 196); for (let y = 0; y < 13; y++) for (let x = -1; x < 15; x++) { c.fillStyle = ["rgba(255,190,130,.07)", "rgba(20,4,2,.14)", "rgba(255,190,130,.03)"][Math.floor(has(x * 7 + y * 31) * 3)]; c.fillRect(x * 29 + (y % 2) * 14 + 1, y * 15 + 1, 27, 13); }
  // talimgâha açılan kemer
  c.save(); c.beginPath(); c.moveTo(238, 140); c.lineTo(238, 74); c.arc(312, 74, 74, Math.PI, 0); c.lineTo(386, 140); c.closePath(); c.clip(); kut(c, dusey(c, mv ? [R[0], R[1]] : ["#7fb8dc", "#fbe2b8"], 0, 120), 230, 0, 170, 150); oval(c, "rgba(255,252,244,.8)", 270, 38, 22, 7); oval(c, "rgba(255,252,244,.7)", 352, 28, 26, 7); c.fillStyle = mv ? R[2] : "#8aa070"; c.beginPath(); c.moveTo(230, 108); c.quadraticCurveTo(318, 56, 400, 104); c.lineTo(400, 150); c.lineTo(230, 150); c.fill(); c.fillStyle = mv ? R[3] : "#a8b880"; c.beginPath(); c.moveTo(230, 128); c.quadraticCurveTo(300, 108, 400, 130); c.lineTo(400, 150); c.lineTo(230, 150); c.fill(); kutu(c, "#b8a084", 290, 62, 56, 34, 1); for (let i = 0; i < 5; i++) { kut(c, "#b8a084", 290 + i * 12, 56, 8, 8); if (mv === "kis") kutu(c, "#f6f9fb", 289 + i * 12, 53.5, 10, 4, 2); } for (let i = 0; i < 12; i++) kut(c, "rgba(60,36,20,.16)", 292 + (i % 4) * 14, 66 + Math.floor(i / 4) * 10, 11, 7); c.restore();
  c.strokeStyle = "#c8a078"; c.lineWidth = 8; c.beginPath(); c.moveTo(238, 142); c.lineTo(238, 74); c.arc(312, 74, 74, Math.PI, 0); c.lineTo(386, 142); c.stroke(); c.strokeStyle = "rgba(60,24,10,.5)"; c.lineWidth = 1.4; for (let i = 0; i < 13; i++) { const a = Math.PI + i / 12 * Math.PI; c.beginPath(); c.moveTo(312 + Math.cos(a) * 70, 74 + Math.sin(a) * 70); c.lineTo(312 + Math.cos(a) * 78, 74 + Math.sin(a) * 78); c.stroke(); } kutu(c, "#b88e64", 230, 138, 164, 9, 2);
  // zemin
  kut(c, dusey(c, ["#8a6244", "#5a3a26"], 180, 300), 0, 184, W, 116); for (let i = 0; i < 40; i++) oval(c, has(i) > 0.5 ? "rgba(30,12,6,.2)" : "rgba(255,210,150,.1)", has(i * 3) * W, 190 + has(i * 5) * 108, 6 + has(i) * 12, 2); kut(c, "rgba(20,6,2,.35)", 0, 183, W, 4);
  // ocak
  firinDon(c, lv, () => { oval(c, "rgba(20,6,2,.4)", 58, 206, 62, 10); c.fillStyle = "#8e5a40"; c.beginPath(); c.moveTo(2, 206); c.lineTo(8, 104); c.quadraticCurveTo(58, 62, 108, 104); c.lineTo(114, 206); c.fill(); kutu(c, "#7a4a34", 34, -90, 48, 178, 0); for (let y = 0; y < 11; y++) for (let x = 0; x < 7; x++) { const X = 8 + x * 16 + (y % 2) * 7, Y = 96 + y * 10; if (X < 104 && Math.hypot(X + 6 - 58, Y - 150) > 33) { c.fillStyle = has(x + y * 9) > 0.5 ? "rgba(255,190,140,.16)" : "rgba(40,10,4,.2)"; c.fillRect(X, Y, 14, 8.4); } } for (let y = -8; y < 8; y++) kut(c, "rgba(40,10,4,.25)", 34, y * 11, 48, 1.4);
  c.fillStyle = "#c8a078"; c.beginPath(); c.arc(58, 152, 36, Math.PI, 0); c.lineTo(94, 186); c.lineTo(22, 186); c.fill(); c.fillStyle = "#1e0804"; c.beginPath(); c.arc(58, 152, 28, Math.PI, 0); c.lineTo(86, 180); c.lineTo(30, 180); c.fill(); if (lv > 1) { kutu(c, "#c8a078", 30, 84, 56, 7, 2); kutu(c, "#8a6a4a", 30, 89, 56, 2, 0); } if (lv > 2) { for (const x of [13, 97]) { kutu(c, "#c8923a", x, 112, 6, 92, 2); kutu(c, "#ffe2a0", x + 1, 114, 1.6, 88, 0); } } if (lv > 3) { kutu(c, "#c8923a", 28, 70, 60, 6, 2); for (let i = 0; i < 5; i++) oval(c, "#ffe08a", 36 + i * 11, 73, 2.2, 2.2); c.strokeStyle = "#e0b050"; c.lineWidth = 3; c.beginPath(); c.arc(58, 152, 37, Math.PI, 0); c.stroke(); } });
  // tüfek askısı, tezgâh ve masa
  kutu(c, "#5a3018", 126, 60, 84, 66, 3); kutu(c, "#7a4626", 129, 63, 78, 60, 2); for (const y of [77, 95, 113]) for (const x of [140, 192]) kutu(c, "#3a1c0c", x, y - 3, 4, 8, 1);
  for (const x of [252, 318]) kut(c, "#4a2612", x, 184, 6, 24); kutu(c, "#8a5228", 242, 178, 90, 9, 2); kutu(c, "#a86a38", 242, 178, 90, 3, 1);
  for (const x of [306, 374]) kut(c, "#4a2612", x, 252, 7, 30); kutu(c, "#8a5228", 294, 246, 96, 10, 2); kutu(c, "#a86a38", 294, 246, 96, 3, 1);
  for (const [x, y] of [[132, 270], [144, 270], [138, 260]]) { oval(c, "#1e1c20", x, y, 6.4, 6.4); oval(c, "#56545c", x - 2, y - 2, 2, 1.6); } isik(c, 58, 170, 130, "255,130,40", 0.35); cv.mv = ah; return (ARKA = cv);
}
// ---------- dört sanat, seviyeye göre
function topu(c, x, y, lv, t, sars) {
  const S = lv === 0 ? 1 : lv === 1 ? 0.92 : lv === 2 ? 1.22 : 1.08, br = lv > 1 ? "#c8923a" : "#6e6a70"; c.save(); c.translate(x - sars * 9, y); c.scale(S, S); oval(c, "rgba(20,6,2,.35)", 0, 14, 44, 6);
  c.save(); c.translate(4, -10); c.rotate(-0.5); if (lv) { cokgen(c, br, [[-30, -9], [38, -6.4], [38, 6.4], [-30, 9]]); oval(c, br, -30, 0, 7, 9); oval(c, br, -38, 0, 3.6, 3.6); cokgen(c, "rgba(255,240,190,.45)", [[-28, -6], [37, -4], [37, -2.4], [-28, -2]]); for (const q of [-20, 0, 18]) kut(c, lv > 1 ? "#8a5a1c" : "#3e3a42", q, -8.6, 4, 17.2); kutu(c, lv > 1 ? "#dca84e" : "#86828a", 35, -8.6, 6, 17.2, 2); oval(c, "#120806", 41, 0, 2, 5); } else { c.setLineDash([4, 3]); c.strokeStyle = "rgba(255,230,180,.55)"; c.lineWidth = 1.6; c.strokeRect(-32, -8, 72, 16); c.setLineDash([]); } c.restore();
  cokgen(c, lv > 2 ? "#a83a2c" : "#7a4626", [[-46, 12], [-40, 4], [16, -8], [22, 2], [10, 9]]); for (const q of lv > 2 ? [4] : [-14, 14]) { const r = lv > 2 ? 17 : 12; oval(c, "#3a1c0c", q, 14 - r + 1, r, r); oval(c, "#8a5228", q, 14 - r + 1, r - 3, r - 3); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; ciz(c, "#3a1c0c", 2, [[q + Math.cos(a) * r, 15 - r + Math.sin(a) * r], [q - Math.cos(a) * r, 15 - r - Math.sin(a) * r]]); } oval(c, "#e0b050", q, 15 - r, 3, 3); } c.restore();
}
function tufekler(c, lv) { [77, 95, 113].forEach((y, i) => { if (i >= lv) { c.setLineDash([3, 3]); ciz(c, "rgba(255,230,180,.32)", 1.6, [[134, y], [202, y]]); c.setLineDash([]); return; } cokgen(c, "#9a5a2c", [[132, y + 5], [134, y - 2], [150, y - 2], [200, y - 0.4], [200, y + 2], [152, y + 3]]); ciz(c, i === 2 ? "#e0b050" : "#a8a4ac", 2.6, [[150, y - 2.4], [206, y - 2.4]]); for (const q of [160, 176, 192]) kut(c, "#e8c878", q, y - 4, 2, 6); ciz(c, "#2a1a14", 1.8, [[153, y - 2], [149, y - 7]]); }); }
function haritaMasa(c, lv, t) { const x = 286, y = 178; if (lv >= 3) { cokgen(c, "#e8cf98", [[x - 34, y], [x - 28, y - 20], [x + 26, y - 20], [x + 32, y]]); cokgen(c, "#79a9ac", [[x - 20, y - 4], [x - 10, y - 17], [x + 8, y - 14], [x + 2, y - 3]]); ciz(c, "#b8323a", 1, [[x + 4, y - 16], [x - 14, y - 6], [x + 22, y - 5]]); } else { cokgen(c, "#e8cf98", [[x - 24, y], [x - 20, y - 12], [x + 10, y - 12], [x + 14, y]]); if (!lv) ciz(c, "#a8804a", 1, [[x - 14, y - 6], [x + 4, y - 6]]); } if (lv >= 1) { ciz(c, "#b07a44", 3, [[x - 42, y + 24], [x - 38, y - 34]]); oval(c, "#b07a44", x - 38, y - 38, 3.4, 9); } if (lv >= 2) { oval(c, "#c8923a", x + 26, y - 8, 9, 9); oval(c, "#fff4dc", x + 26, y - 8, 6.8, 6.8); const a = Math.sin(t * 0.9) * 0.4 - 1.2; cokgen(c, "#b8323a", [[x + 26 + Math.cos(a) * 6, y - 8 + Math.sin(a) * 6], [x + 26 + Math.cos(a + 1.6) * 1.6, y - 8 + Math.sin(a + 1.6) * 1.6], [x + 26 - Math.cos(a + 1.6) * 1.6, y - 8 - Math.sin(a + 1.6) * 1.6]]); } }
function ad(c, yz, x, y, o = {}) { let f = o.f || 11; const yaz = () => { c.font = `700 ${f}px Mulish, system-ui, sans-serif`; }; yaz(); const w = c.measureText(yz).width + 13; x = clamp(x, w / 2 + U.m.sol + 3, U.m.sag - w / 2 - 3); if (o.on) kutu(c, "#ffe08a", x - w / 2 - 1.5, y - 9, w + 3, 18, 9); kutu(c, o.bg || "rgba(44,8,18,.9)", x - w / 2, y - 7.4, w, 14.8, 7.4); c.fillStyle = o.r || "#fff0d0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, x, y + 0.8); }
function pota(c, x, y, t, dok) { isik(c, x, y - 6, 30, "255,170,60", 0.6 + 0.15 * Math.sin(t * 9)); c.save(); c.translate(x, y); c.rotate(dok || 0); ciz(c, "#2a2226", 3, [[-15, -9], [-15, -22], [15, -22], [15, -9]]); cokgen(c, "#4a4048", [[-14, -11], [14, -11], [10, 9], [-10, 9]]); oval(c, "#5e545c", 0, -11, 14, 4.4); oval(c, "#ff9a2a", 0, -11, 11.6, 3.2); oval(c, "#ffe88a", -2, -11.6, 6, 1.6); c.restore(); }
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const isAt = (x, y) => { let b = null, m = 58; for (const k of IS) { const r = Math.hypot(x - YER[k][0], (y - YER[k][1] + 10) * 1.1); if (r < m) { m = r; b = k; } } return b; };

export function tophaneCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), az = azHareket(), T = g.court.tech, o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o, gec = k => (now - (U.at[k] || -9e9)) / 1000, altin = g.c.osm.gold, kz = g.court.koruk ? 1 : U.bas / 6; if (az) t = 1.3; U.m = { s: o, ox, oy, g, ac, sol: Math.max(0, -ox / o), sag: Math.min(W, (w - ox) / o) };
  const FL = kademe(g, "firin"), E = U.el, sur = E && E.mov ? E : null, hd = sur ? isAt(E.x, E.y) : null; c.save(); c.translate(ox, oy); c.scale(o, o); { const mv = disari(g); zeminBas(c, arka(mv, FL), W, H); pencereden(c, t, mv, c => { c.moveTo(238, 140); c.lineTo(238, 74); c.arc(312, 74, 74, Math.PI, 0); c.lineTo(386, 140); }, 238, 0, 148, 138, 24); }
  // ateş
  firinDon(c, FL, () => { isik(c, OCAK[0], OCAK[1] + 12, 60 + kz * 40, "255,140,40", 0.45 + kz * 0.25 + 0.08 * Math.sin(t * 8)); for (let i = 0; i < 7; i++) { const x = 34 + i * 8, b = 14 + kz * 14 + Math.sin(t * 7 + i * 2.1) * 5 + (3 - Math.abs(i - 3)) * 5; cokgen(c, ["#e8501e", "#ff8a2a", "#e8501e"][i % 3], [[x - 8, 180], [x + Math.sin(t * 6 + i) * 3, 180 - b], [x + 8, 180]]); } for (let i = 0; i < 5; i++) { const x = 42 + i * 8; cokgen(c, kz > 0.9 ? "#fff6c8" : "#ffd45a", [[x - 5, 180], [x + Math.sin(t * 8 + i) * 2, 170 - Math.abs(Math.sin(t * 5 + i)) * 8 - kz * 8], [x + 5, 180]]); }
  if (!az) for (let i = 0; i < 6 + kz * 10; i++) { const u = (t * (0.25 + has(i) * 0.3) + has(i * 7)) % 1; oval(c, `rgba(255,${190 - Math.round(u * 90)},80,${1 - u})`, 40 + has(i * 3) * 40 + Math.sin(u * 6 + i) * 9, 160 - u * 120, 1.3); } });
  sergi(c, g); { const p = gec("buyu"); if (p < 2.6) { isik(c, 58, 150, 120, "255,210,110", 0.9 * (1 - p / 2.6)); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, R = 20 + p * 46; yildiz(c, 58 + Math.cos(a) * R, 146 + Math.sin(a) * R * 0.8, 5 * (1 - p / 2.6), a, i % 2 ? "#ffe27a" : "#ff9a3a"); } } }
  // duvardaki hedef ve gülle izleri
  for (const [x, y] of U.delik) { oval(c, "#4a3424", x, y, 4.6, 3.8); oval(c, "#241208", x, y, 3, 2.4); }
  tufekler(c, T.tufek || 0); haritaMasa(c, T.bahriye || 0, t);
  { const lv = T.tersane || 0, x = 340, y = 236; if (lv) gemiCiz(c, x, y, lv === 3 ? 64 : 70, t * 0.6, ["", "kad", "mav", "kal"][lv], 1); else { c.strokeStyle = "#b07a44"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 32, y - 8); c.quadraticCurveTo(x, y + 14, x + 34, y - 12); c.stroke(); for (let i = -2; i < 3; i++) ciz(c, "#b07a44", 2, [[x + i * 11, y + 2 - Math.abs(i) * 2], [x + i * 12, y - 12]]); } }
  // atış
  { const q = U.gul; if (q) { const u = (now - q.t) / 620; if (u < 0.5) { oval(c, `rgba(255,220,120,${1 - u * 2})`, q.x, q.y, 16 + u * 20); } for (let i = 0; i < 7; i++) { const v = k01((now - q.t - i * 40) / 1500); if (v < 1) oval(c, `rgba(235,228,220,${0.65 * (1 - v)})`, q.x + 6 + i * 4 + v * 14, q.y - 4 - i * 2 - v * 20, 5 + v * 13); } if (u < 1) { const k = k01(u); oval(c, "#1a1416", q.x + (q.hx - q.x) * k, q.y + (q.hy - q.y) * k - Math.sin(k * Math.PI) * 26, 5 - 2.6 * k); } else { if (!q.ok) { q.ok = 1; U.delik.push([q.hx, q.hy]); if (U.delik.length > 7) U.delik.shift(); sound("stone"); } const v = k01((u - 1) / 1.6); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; oval(c, `rgba(150,120,90,${1 - v})`, q.hx + Math.cos(a) * v * 22, q.hy + Math.sin(a) * v * 14 + v * v * 12, 2.4); } if (v >= 1) U.gul = null; } } }
  topu(c, YER.top[0], YER.top[1], T.top || 0, t, U.gul && U.gul.top ? Math.max(0, 1 - (now - U.gul.t) / 420) : 0);
  // ustalar
  person(c, 118, 226, 60, { act: "talk", t: t * 1.2, seed: 5, dir: -1, robe: "#8a4a2a", trim: "#d8a860", sash: "#3a2a2a", hat: "takke", hatColor: "#e8dcc0", beard: "#4a3a30", beardLen: 1, kal: 1 });
  // körük
  { const [x, y] = KORUK, a = gec("koruk"), b = a < 0.35 ? Math.sin(a / 0.35 * Math.PI) : 0, v = korukVar(g), s = 24 - b * 15; if (v) isik(c, x, y, 46, "255,226,130", 0.35 + 0.2 * Math.sin(t * 4)); oval(c, "rgba(20,6,2,.4)", x, y + 22, 44, 6); cokgen(c, "#5a2a18", [[x - 34, y + 16], [x - 30, y + 16 - s], [x + 26, y + 8], [x + 26, y + 16]]); for (let i = 0; i < 4; i++) ciz(c, "#3a160a", 1.6, [[x - 34 + i * 12, y + 16], [x - 30 + i * 12, y + 16 - s * (1 - i * 0.2)]]); cokgen(c, "#b07a44", [[x - 40, y + 13 - s], [x - 38, y + 9 - s], [x + 28, y + 5], [x + 28, y + 9]]); kutu(c, "#8a5228", x - 42, y + 15, 72, 6, 2); cokgen(c, "#6e6a70", [[x + 26, y + 7], [x + 42, y - 6], [x + 45, y - 2], [x + 30, y + 15]]); if (v || U.bas) for (let i = 0; i < 6; i++) { oval(c, i < U.bas ? "#ffb03a" : "rgba(30,10,4,.7)", x - 30 + i * 11, y + 31, 4, 4); } ad(c, g.court.koruk ? _t("Ocak kızgın: %15 ucuz") : v ? _t("Körüğe bas") : _t("Körük"), x + 6, y + 41, { f: 10, on: v }); if (a < 0.6) for (let i = 0; i < 4; i++) oval(c, `rgba(255,240,220,${0.5 * (1 - a / 0.6)})`, x + 46 + i * 2 + a * 14, y - 8 - i * 8 - a * 30, 4 + a * 8); }
  // etiketler
  for (const k of IS) { const [x, y] = YER[k], lv = T[k] || 0, lk = techLock(g, k), mx = lv >= TECH[k].max, ucuz = !lk && altin >= techCost(g, k), ly = { top: 253, tufek: 134, tersane: 268, bahriye: 199 }[k]; if (sur) isik(c, x, y - 8, 46, lk ? "110,50,40" : "255,232,140", hd === k ? 0.85 : 0.35 + 0.12 * Math.sin(t * 5)); const p = gec("k" + k); if (p < 2.4) { isik(c, x, y - 8, 60, "255,190,90", 0.9 * (1 - p / 2.4)); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, R = 10 + p * 34; yildiz(c, x + Math.cos(a) * R, y - 12 + Math.sin(a) * R * 0.75, 4.6 * (1 - p / 2.4), a, i % 2 ? "#ffe27a" : "#ff9a3a"); } }
    ad(c, AD[k](), x, ly, { f: 11, on: U.sec === k || hd === k }); for (let i = 0; i < TECH[k].max; i++) yildiz(c, x - 12 + i * 12, ly + 13, 4.8, -Math.PI / 2, i < lv ? "#ffd860" : "rgba(20,6,4,.65)"); if (!mx && ucuz && !sur) { const n = Math.sin(t * 3 + x) * 2; cokgen(c, "#ffdf5a", [[x - 5, y - 40 + n], [x + 5, y - 40 + n], [x, y - 33 + n]]); } }
  // pota
  if (!sur) { const p = Math.min(...IS.map(k => gec("k" + k))); if (p > 0.9) pota(c, POTA[0], POTA[1], t); }
  for (const k of IS) { const p = gec("k" + k); if (p < 0.9) { pota(c, YER[k][0] - 12, YER[k][1] - 34, t, k01(p / 0.4) * 0.9); ciz(c, "#ffb03a", 4, [[YER[k][0], YER[k][1] - 38], [YER[k][0] + 1, YER[k][1] - 10]]); } }
  if (!U.ogr && !E) { const k = IS.find(q => !techLock(g, q) && altin >= techCost(g, q)); if (k) { const [bx, by] = YER[k], u = (t * 0.32) % 1, q = k01(u * 1.3), x = POTA[0] + (bx - POTA[0]) * q, y = POTA[1] + (by - 10 - POTA[1]) * q; c.globalAlpha = Math.sin(u * Math.PI); oval(c, "#fff6e0", x + 5, y + 8, 6, 7, -0.4); ciz(c, "#fff6e0", 5, [[x + 1, y + 5], [x - 3, y - 6]]); oval(c, "rgba(255,230,150,.6)", x - 3, y - 7, 8); c.globalAlpha = 1; } }
  if (sur) pota(c, E.x, E.y - 8, t);
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, clamp(Z.x, 96, 304), Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.tf) { cv.dataset.tf = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, pota: Math.hypot(x - POTA[0], y - POTA[1] + 4) < 27 }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.pota && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { E.mov = 1; U.ogr = 1; sound("ates"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { ac: B } = U.m; if (!E.mov) return dokun(x, y); const k = isAt(x, y); if (k) return B("tf-ver", k); sound("wood"); }); }
}
// duvardaki sergi: yapılan silahlar bir bir asılır
function sergi(c, g) {
  const S = ensureAt(g).sil; kutu(c, "#4a2612", 116, 12, 108, 40, 3); kutu(c, "#6a3a20", 119, 15, 102, 34, 2); SILAH.forEach((q, i) => { const x = 132 + (i % 4) * 25.4, y = 24 + (i > 3 ? 16.5 : 0); c.save(); c.translate(x, y); c.scale(0.36, 0.36); if (S[q.id] != null) SILAH_CIZ[q.id](c); else { c.fillStyle = "rgba(20,6,2,.34)"; c.beginPath(); c.roundRect(-28, -13, 56, 26, 8); c.fill(); } c.restore(); });
  const p = (performance.now() - (U.at.silah || -9e9)) / 1000; if (p < 2.4 && U.sonSilah) { const i = SILAH.findIndex(q => q.id === U.sonSilah), x = 132 + (i % 4) * 25.4, y = 24 + (i > 3 ? 16.5 : 0); isik(c, x, y, 34, "255,226,130", 0.9 * (1 - p / 2.4)); }
}
function dokun(x, y) {
  const { g, ac } = U.m, now = performance.now(), T = g.court.tech; if (x < 108 && y > 222) { U.at.koruk = now; sound("yel"); titre(12); if (!korukVar(g)) return g.court.koruk ? de(116, 141, _t("Ocak zaten kızgın. Potayı kullan!")) : undefined; if (++U.bas >= 6) { U.bas = 0; return ac("tf-ver", "koruk"); } return; }
  if (Math.hypot(x - POTA[0], y - POTA[1]) < 27) { sound("ates"); return de(116, 141, _t("Kızgın tunç. Bir işin üstüne götür.")); }
  const k = isAt(x, y); if (!k) { if (x < 114 && y > 110) { sound("ates"); de(116, 141, _t("Ocak hiç sönmez, hünkârım.")); } return; }
  if (k !== U.sec) ac("tf-ver", "sec:" + k); if (atolyeEksik(g, k)) { sound("wood"); return de(YER[k][0], YER[k][1] - 40, _t`${ATOLYE[HANGI[k]].n()} küçük kalıyor, hünkârım. Önce onu büyütelim.`); } if (!T[k]) { sound("wood"); return de(YER[k][0], YER[k][1] - 40, techLock(g, k) || _t("Potayı getirin, başlayalım!")); }
  if ((k === "top" || k === "tufek") && !U.gul) { const top = k === "top"; U.gul = { t: now, top, x: top ? 236 : 206, y: top ? 192 : 92, hx: HEDEF[0] - 22 + Math.random() * 44, hy: HEDEF[1] - 8 + Math.random() * 18 }; sound(top ? "hit" : "bow"); return titre(top ? [30, 40, 20] : 14); }
  sound(k === "tersane" ? "pour" : "page"); if (k === "bahriye") de(YER[k][0], 130, T.bahriye > 2 ? _t("Piri Reis'in çizdiği kıyılar, hünkârım.") : _t("Yıldızlar yolu gösterir."));
}

// atölye şeridi: kademe, adı ve büyütme düğmesi
function serit(g, k, vurgu) {
  const A = ATOLYE[k], lv = kademe(g, k), son = lv >= AT_MAX, f = atolyeBedel(g, k), yok = g.c.osm.gold < f;
  return `<div class="at-s${vurgu ? " iste" : ""}"><span class="at-a">${simgeSvg(A.sim)}<b>${esc(A.kat[lv - 1]())}</b><i role="img" aria-label="${esc(_t`Kademe ${lv} / ${AT_MAX}`)}">${Array.from({ length: AT_MAX }, (_, i) => `<s class="${i < lv ? "on" : ""}"></s>`).join("")}</i></span>${son ? `<em>${esc(_t("En büyük"))}</em>` : `<button type="button" class="al-d${vurgu ? " ana" : ""}" data-rw="tf-ver" data-arg="buyut:${k}"${yok ? " disabled" : ""}><b>${esc(A.buyut())}</b><u>${sayi(f)}</u></button>`}</div>`;
}
function silahListe(g) {
  const S = ensureAt(g).sil, lv = kademe(g, "firin");
  return `<div class="al-k sl">${serit(g, "firin", 0)}<ul>${SILAH.map(q => { const ok = S[q.id] != null, lk = ok ? null : silahLock(g, q.id), f = silahBedel(g, q.id), yok = g.c.osm.gold < f; return `<li class="${ok ? "ok" : lk ? "kilitli" : ""}"><img src="${silahResim(q.id)}" alt=""><span><b>${esc(q.n())}</b><small>${esc(q.d())}</small></span>${ok ? `<em>${simgeSvg("yildiz")}${esc(_t("Yapıldı"))}</em>` : lk ? `<em>${simgeSvg("kilit")}${esc(lv < q.f ? _t`Fırın ${q.f}` : lk)}</em>` : `<button type="button" class="al-d ana" data-rw="tf-ver" data-arg="silah:${q.id}"${yok ? " disabled" : ""}><b>${esc(_t("Yapılsın"))}</b><u>${sayi(f)}</u></button>`}</li>`; }).join("")}</ul></div>`;
}
export function tophaneSayfa(g) {
  const sl = U.sec === "silah", k = sl ? "top" : U.sec, X = TECH[k], T = g.court.tech, lv = T[k] || 0, ek = atolyeEksik(g, k), lk = techLock(g, k), mx = lv >= X.max, f = techCost(g, k), yok = g.c.osm.gold < f;
  return `<div class="im al tf"><div class="im-l"><canvas id="tf-cv" aria-label="${esc(_t("Tophâne-i Amire"))}"></canvas></div><div class="im-r">
    <div class="tf-l" role="group" aria-label="${esc(_t("Sanatlar"))}">${[...IS, "silah"].map(q => `<button type="button" class="${q === U.sec ? "on" : ""}" aria-pressed="${q === U.sec}" data-rw="tf-ver" data-arg="sec:${q}">${simgeSvg(q === "silah" ? "kilic" : SIM[q])}<b>${esc(q === "silah" ? _t("Silah") : AD[q]())}</b></button>`).join("")}</div>
    ${sl ? silahListe(g) : `<div class="al-k"><b class="al-b">${esc(X.name)}</b><ol class="tf-b">${X.levels.map((a, i) => `<li class="${i < lv ? "ok" : i === lv ? "su" : ""}">${simgeSvg(i < lv ? "yildiz" : i === lv && !lk ? "cekic" : "kilit")}<span>${esc(a)}</span></li>`).join("")}</ol>
      <p class="cz-r">${esc(ek && !mx ? _t`${X.levels[lv]} için önce atölye büyümeli (${ek.lv}. kademe).` : X.info)}</p>${mx || ek ? "" : `<div class="al-ds"><button type="button" class="al-d ana" data-rw="tf-ver" data-arg="${k}"${lk || yok ? " disabled" : ""}>${simgeSvg(lk ? "kilit" : "cekic")}<b>${esc(lk || _t("Döküme başla"))}</b>${lk ? "" : `<u>${sayi(f)}</u>`}</button></div>`}${serit(g, HANGI[k], ek && !mx)}</div>`}
    <div class="al-k"><div class="al-ds"><button type="button" class="al-d ey-df" data-rw="tech-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
  </div></div>`;
}
export const tophaneTut = () => !!(U.el && U.el.mov);
export const tophaneBirak = () => { U.el = null; U.soz = null; };
export const tophaneSec = k => { U.sec = k; };
export function atolyeOldu(k) { U.at.buyu = performance.now(); de(116, 141, _t`${ATOLYE[k].n()} büyüdü, hünkârım. Artık yeni işler yapabiliriz!`); }
export function silahOldu(id) { U.sonSilah = id; U.at.silah = performance.now(); de(116, 141, _t("İlki sizin için, hünkârım. Duvara astık.")); }
export function tophaneOldu(k) { if (k === "koruk") return de(116, 141, _t("Ocak kızdı! Sıradaki iş ucuz.")); U.sec = k; U.at["k" + k] = performance.now(); }
window.__tf = { U, YER, POTA, KORUK };
