// Enderun Mektebi (2.0): iç oğlanları avluda ders görür. Oğlanı tutup rahleye, talim direğine ya da gemi havuzuna bırakınca dersi değişir;
// altın kapıya bırakınca Has Oda'ya girer, tuğlu kapıya bırakınca vezir çıkar. Başında yıldız parlayana dokunup aferin dersin. Kurallar enderun.js'te.
import { zemin as zeminBas } from "./katman.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx } from "./realm.js";
import { ENDERUN_ETH, PASHAS, scaledCost } from "./court.js";
import { ensureEnd, enderunIhsanCost, aferinVar, enIyi, HUY } from "./enderun.js";
import { seasonOf } from "./mevsim.js";
import { person, bubble } from "./life.js";
import { drawTalker } from "./talker.js";
import { kadirga as kadirga2 } from "./gemi.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01, has } from "./canli.js";

const TAU = Math.PI * 2, W = 400, H = 300;
const U = { m: null, el: null, soz: null, at: {}, sec: null, yer: {}, git: null, ogr: 0, kaf: 0, gid: null };
const YER = { kalem: [78, 226], kilic: [200, 232], deniz: [322, 226] }, KAPI = { cikar: [46, 158], has: [354, 158] }, HOCA = [146, 178], SANDIK = [262, 178];
const DUR = [[0, 0], [-34, 22], [34, 24], [-12, 50], [24, 54]], DUR2 = [[-34, 12], [36, 15], [-46, 44], [46, 46], [0, 54]];
const DERS = ["kalem", "kilic", "deniz"], AD = { kalem: () => _t("Kalem"), kilic: () => _t("Kılıç"), deniz: () => _t("Deniz") }, SIM = { kalem: "kalem", kilic: "kilic", deniz: "gemi" }, STAT = { kalem: "siyaset", kilic: "sevk", deniz: "deniz" };
const KAFTAN = ["#3f6a4a", "#8a3a2a", "#2f5a86", "#7a4a80", "#8a6a2a", "#2f6a6a"], TEN = ["#e2b48e", "#d6a078", "#c98e68", "#e8c09c"];
const LAF = {
  kalem: [() => _t("Elif gibi dik dur diyor hoca. Kolay değil!"), () => _t("Bu gece üç sayfa daha yazacağım.")],
  kilic: [() => _t("Direk bugün de kazandı, hünkârım!"), () => _t("Kolum tutmuyor ama durmam.")],
  deniz: [() => _t("Rüzgârı arkana al, gerisi kolay!"), () => _t("Gemim yine battı. Bir daha!")],
  acemi: () => _t("Köyümü özlüyorum… ama burası güzel."), has: () => _t("Kapınızda uyurum, hünkârım."), buyuk: () => _t("Hazırım. Bir işaretiniz yeter."),
};

const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, Q) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const cokgen = (c, r, Q) => { c.fillStyle = r; c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const dusey = (c, Q, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); Q.forEach((r, i) => q.addColorStop(i / (Q.length - 1), r)); return q; };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const kemer = (c, r, x, y, w, h) => { c.fillStyle = r; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h * 0.55); c.quadraticCurveTo(x - w * 0.45, y - h * 0.88, x, y - h); c.quadraticCurveTo(x + w * 0.45, y - h * 0.88, x + w / 2, y - h * 0.55); c.lineTo(x + w / 2, y); c.fill(); };
const yildiz = (c, x, y, r, a, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * TAU / 10, R = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.sin(q) * R, y - Math.cos(q) * R); } c.closePath(); c.fill(); };

let ARKA = null;
function arka(s) {
  if (ARKA && ARKA.s === s) return ARKA.cv; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"), kis = s === "kis", guz = s === "sonbahar" || s === "guz"; c.scale(3, 3);
  kut(c, dusey(c, kis ? ["#8ea6be", "#dbe3ea"] : ["#6fb0d8", "#f2e6c8"], 0, 90), 0, 0, W, 100); for (const [x, y, r] of [[70, 22, 20], [230, 14, 16], [340, 30, 22]]) for (const [a, b, q] of [[0, 0, 1], [-0.8, 3, 0.7], [0.8, 3, 0.65]]) oval(c, "rgba(255,252,244,.75)", x + a * r, y + b, r * q, r * q * 0.36);
  for (const [x, h] of [[120, 58], [282, 58], [200, 48]]) { c.fillStyle = "#35543f"; c.beginPath(); c.moveTo(x, 96 - h); c.bezierCurveTo(x + 10, 70, x + 9, 92, x, 98); c.bezierCurveTo(x - 9, 92, x - 10, 70, x, 96 - h); c.fill(); }
  // revaklı bina
  kut(c, dusey(c, ["#f0dfc0", "#d2b58a"], 80, 160), 0, 82, W, 78); for (let i = 0; i < 9; i++) { const x = 22 + i * 44.5; c.fillStyle = kis ? "#eef3f6" : "#7f94a6"; c.beginPath(); c.arc(x, 80, 16, Math.PI, 0); c.fill(); oval(c, "rgba(255,255,255,.35)", x - 6, 70, 3.4, 4.4, 0.6); ciz(c, "#e8c05a", 1.4, [[x, 64], [x, 59]]); } kut(c, "#b8956a", 0, 79, W, 5); kut(c, "#3f8a94", 0, 86, W, 7); for (let i = 0; i < 50; i++) { oval(c, i % 2 ? "#dff2ec" : "#c84a3a", 4 + i * 8, 89.5, 1.7); }
  for (let i = 1; i < 8; i++) { const x = 44.4 + (i - 0.5) * 44.5 - 0.3; if (i === 0 || i === 8) continue; kemer(c, i % 2 ? "#e8d4b0" : "#e8d4b0", x, 160, 40, 62); kemer(c, dusey(c, ["#4a2a22", "#7a4a34"], 100, 160), x, 160, 32, 56); if (i !== 1 && i !== 7) { kutu(c, "#5a3020", x - 9, 132, 18, 28, 1); for (const a of [0, 1, 2]) for (let j = 0; j < 5; j++) kut(c, ["#a83a30", "#3a6a86", "#c8963c", "#4a7a4c", "#7a4a80"][(a * 2 + j) % 5], x - 7.4 + j * 3, 134 + a * 8.6, 2.3, 6); } }
  // Divan kapısı (sol) ve Has Oda (sağ)
  for (const [k, x] of [["cikar", KAPI.cikar[0]], ["has", KAPI.has[0]]]) { const al = k === "has"; kutu(c, al ? "#d8a83c" : "#a8283a", x - 28, 84, 56, 78, 3); kutu(c, al ? "#fff0b8" : "#e8c27a", x - 25.5, 87, 51, 73, 2); kutu(c, al ? "#b87a1c" : "#7a1a26", x - 24, 88.5, 48, 72, 2); for (let i = 0; i < 6; i++) oval(c, al ? "#fff0b8" : "#f0c860", x - 18 + i * 7.2, 94, 1.7); kemer(c, al ? "#fff0b8" : "#e8c27a", x, 160, 37, 62); kemer(c, dusey(c, al ? ["#ffdf80", "#a85a1c"] : ["#c8dcec", "#7a98ac"], 100, 160), x, 160, 32, 58); }
  // Has Oda içi: taht; Divan yolu: tuğ
  { const x = KAPI.has[0]; kutu(c, "#8a1e2a", x - 11, 134, 22, 22, 3); kutu(c, "#e8c05a", x - 13, 128, 26, 7, 3); oval(c, "#e8c05a", x, 126, 5); oval(c, "#c02a3a", x, 126, 2.4); } { const x = KAPI.cikar[0]; for (const d of [-9, 0, 9]) { ciz(c, "#6a4424", 1.6, [[x + d, 158], [x + d, 122 - Math.abs(d) * -0.4]]); oval(c, "#e8c05a", x + d, 121 + Math.abs(d) * 0.4, 2.4); c.strokeStyle = "#7a1a26"; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x + d, 126 + Math.abs(d) * 0.4); c.quadraticCurveTo(x + d + 3, 132, x + d + 1, 139); c.stroke(); } }
  // avlu
  kut(c, dusey(c, kis ? ["#dfe5ea", "#b4bdc8"] : ["#d8c49a", "#b0905e"], 160, 300), 0, 160, W, 140); c.strokeStyle = "rgba(90,50,24,.14)"; c.lineWidth = 1; for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(200 + i * 22, 160); c.lineTo(200 + i * 52, 300); c.stroke(); } for (const y of [168, 181, 201, 230, 268]) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } if (kis) for (let i = 0; i < 16; i++) oval(c, "rgba(255,255,255,.6)", has(i) * W, 170 + has(i + 5) * 126, 12 + has(i + 9) * 16, 3); else for (let i = 0; i < (guz ? 26 : 10); i++) oval(c, guz ? ["#c8762a", "#a8442a", "#d8a83c"][i % 3] : "rgba(110,130,60,.4)", has(i * 3) * W, 170 + has(i * 7) * 126, 2.4, 1.3, i);
  // kalem halısı, talim kumu, gemi havuzu
  { const [x, y] = YER.kalem; c.save(); c.translate(x, y + 16); c.transform(1, 0, -0.12, 1, 0, 0); kutu(c, "#7a1e2a", -66, -34, 132, 76, 3); kutu(c, "#e8c27a", -62, -30, 124, 68, 2); kutu(c, "#24506a", -59.5, -27.5, 119, 63, 2); for (let i = 0; i < 5; i++) { cokgen(c, i % 2 ? "#c8963c" : "#b83a3a", [[-44 + i * 22, -9 + 4], [-34 + i * 22, 4], [-44 + i * 22, 17], [-54 + i * 22, 4]]); } c.restore(); }
  { const [x, y] = YER.kilic; oval(c, "rgba(110,64,26,.35)", x, y + 18, 60, 34); oval(c, kis ? "#cbb89a" : "#e0be82", x, y + 16, 57, 31); for (let i = 0; i < 20; i++) oval(c, "rgba(120,76,34,.3)", x + (has(i) - 0.5) * 96, y + 16 + (has(i + 9) - 0.5) * 46, 2.4, 1); }
  { const [x, y] = YER.deniz; oval(c, "#a08868", x, y - 26, 62, 24); oval(c, "#eadcc0", x, y - 29, 60, 22); oval(c, "#2c6f8c", x, y - 27, 53, 17.4); oval(c, "#3f93ae", x - 4, y - 29, 44, 12); }
  ARKA = { s, cv }; return cv;
}
const rahle = (c, x, y) => { ciz(c, "#6a3a1c", 3, [[x - 8, y], [x + 8, y - 13]]); ciz(c, "#8a5228", 3, [[x + 8, y], [x - 8, y - 13]]); cokgen(c, "#fff6e0", [[x - 12, y - 17], [x, y - 12], [x, y - 6], [x - 12, y - 11]]); cokgen(c, "#efe0bc", [[x + 12, y - 17], [x, y - 12], [x, y - 6], [x + 12, y - 11]]); for (const i of [0, 1]) { ciz(c, "#8a6a4a", 0.7, [[x - 10, y - 14.4 + i * 2], [x - 2, y - 11 + i * 2]]); ciz(c, "#8a6a4a", 0.7, [[x + 10, y - 14.4 + i * 2], [x + 2, y - 11 + i * 2]]); } };
function direk(c, x, y, t, v) { const q = v < 0.7 ? Math.sin(v * 26) * 0.2 * (1 - v / 0.7) : 0; c.save(); c.translate(x, y); c.rotate(q); oval(c, "rgba(50,24,8,.3)", 0, 1, 14, 4); ciz(c, "#6a4020", 6, [[0, 0], [0, -56]]); ciz(c, "#8a5a30", 5, [[-20, -38], [20, -38]]); kutu(c, "#c8a264", -9, -46, 18, 26, 6); for (const k of [-40, -33, -26]) ciz(c, "#7a4a22", 1.6, [[-9, k], [9, k]]); oval(c, "#d8b474", 0, -55, 8, 8.6); oval(c, "#8a2a2a", 0, -61, 9, 4.4); for (const d of [-3, 3]) { ciz(c, "#4a2a12", 1.3, [[d - 1.4, -56.4], [d + 1.4, -53.6]]); ciz(c, "#4a2a12", 1.3, [[d + 1.4, -56.4], [d - 1.4, -53.6]]); } c.restore(); }
function sandik(c, x, y, ac, t) { oval(c, "rgba(40,18,8,.3)", x, y + 1, 19, 4); if (ac) isik(c, x, y - 14, 30, "255,226,140", 0.5 + 0.2 * Math.sin(t * 3)); kutu(c, "#7a3a1e", x - 16, y - 14, 32, 15, 2); for (const d of [-16, 12.6]) kut(c, "#e0ac40", x + d, y - 14, 3.4, 15); kutu(c, "#e0ac40", x - 3, y - 13, 6, 7, 1.4); if (ac) for (const [d, r] of [[-9, "#b8323a"], [-2, "#2f7a5a"], [6, "#3a5a9a"]]) kutu(c, r, x + d - 2, y - 19, 8, 7, 2.4); c.fillStyle = "#8f4a26"; c.beginPath(); if (ac) { c.moveTo(x - 16, y - 18); c.lineTo(x - 14, y - 29); c.lineTo(x + 14, y - 29); c.lineTo(x + 16, y - 18); } else { c.moveTo(x - 16, y - 14); c.quadraticCurveTo(x, y - 25, x + 16, y - 14); } c.fill(); }
function ad(c, yz, x, y, o = {}) { c.font = `700 ${o.f || 11}px Mulish, system-ui, sans-serif`; const w = c.measureText(yz).width + 14; x = clamp(x, w / 2 + U.m.sol + 3, U.m.sag - w / 2 - 3); if (o.on) kutu(c, "#ffe08a", x - w / 2 - 1.5, y - 9, w + 3, 18, 9); kutu(c, o.bg || "rgba(44,8,18,.9)", x - w / 2, y - 7.6, w, 15.2, 7.6); c.fillStyle = o.r || "#fff0d0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, x, y + 0.8); }
const boyu = p => 52 + 13 * k01(p.prog / 48), yasi = p => 14 + Math.floor(p.prog / 12);
const giysi = p => ({ robe: KAFTAN[p.id % 6], trim: p.has ? "#ffd86a" : "#d8c49a", sash: p.has ? "#ffd86a" : "#b8323a", hat: "takke", hatColor: p.has ? "#d8a83c" : "#8a2a2a", skin: TEN[p.id % 4], beard: null, kal: 1 });
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const kapida = (x, y) => Object.keys(KAPI).find(k => Math.abs(x - KAPI[k][0]) < 34 && y < 182);
const derste = (x, y) => y > 150 ? DERS.slice().sort((a, b) => Math.hypot(x - YER[a][0], y - YER[a][1]) - Math.hypot(x - YER[b][0], y - YER[b][1]))[0] : null;

// ---------------------------------------------------------------- kafile: kapıya dizilen dört oğlan (2.29)
const kafMi = g => { const E = ensureEnd(g); return !!(E.kaf && U.kaf !== E.kaf.son); };
const KSOZ = {
  sadik: [() => _t("Yolda at yoruldu. İndim, yükü ben taşıdım."), () => _t("Anneme söz verdim: iyi olacağım.")],
  hirsli: [() => _t("En önde ben durayım mı?"), () => _t("Bu kapıdan vezir çıkılıyormuş. Kaç yılda?")],
  kardes: [() => _t("Kardeşim de dışarıda. Onsuz girmem."), () => _t("Biz iki kişiyiz ama az yeriz.")],
  hizli: [() => _t("Kapıdaki yazıyı yolda söktüm: \"Sabır\" diyor."), () => _t("Kırk iki basamak çıktık. Biri kırık.")],
  sakin: [() => _t("Burada yemek kaç öğün?"), () => _t("Ayaklarım acıyor. Oturabilir miyim?")],
};
const ksoz = p => KSOZ[p.huy || "sakin"][p.id % 2]();
const kyer = (i, n) => { const a = U.m.sol + 34, b = U.m.sag - 34; return [a + (b - a) * (n < 2 ? 0.5 : i / (n - 1)), 262]; };
function kagitGemi(c, x, y, z) { cokgen(c, "#f4ecd8", [[x - 12 * z, y - 4 * z], [x + 12 * z, y - 4 * z], [x + 7 * z, y + 3 * z], [x - 7 * z, y + 3 * z]]); cokgen(c, "#fffdf4", [[x - 5 * z, y - 4 * z], [x, y - 15 * z], [x + 5 * z, y - 4 * z]]); cokgen(c, "#d8ccb0", [[x, y - 15 * z], [x + 5 * z, y - 4 * z], [x, y - 4 * z]]); }
function kafileCiz(c, t, E, now) {
  const L = E.kaf.L; kut(c, "rgba(24,8,16,.34)", -40, 160, W + 80, 160); U.kyer = {};
  L.forEach((p, i) => { const [x, y] = kyer(i, L.length), on = U.ksec === p.id, b = enIyi(p), v = (t * 0.6 + i * 0.31) % 1, z = 66; U.kyer[p.id] = [x, y];
    if (on) { c.fillStyle = "rgba(255,232,170,.2)"; c.beginPath(); c.moveTo(x - 12, 60); c.lineTo(x + 12, 60); c.lineTo(x + 36, y + 6); c.lineTo(x - 36, y + 6); c.fill(); } oval(c, on ? "rgba(255,226,140,.55)" : "rgba(30,10,8,.4)", x, y + 1, 27, 8);
    if (b === "deniz") { oval(c, "#2c6f8c", x + 15, y + 8, 19, 6.4); oval(c, "#5ab0c8", x + 13, y + 7, 13, 3.6); }
    person(c, x - 4, y, z, { act: b === "siyaset" ? "bend" : b === "sevk" ? "talk" : "stand", say: b === "sevk" ? true : undefined, sword: b === "sevk", amp: 0.6 + p.pot[b] / 20, t: t * (0.7 + p.pot[b] / 18) + i, seed: p.id * 3 + 1, dir: 1, ...giysi(p), robe: "#a8282a", trim: "#d8c49a", sash: "#3a5a4a", hat: "kulah", hatColor: "#c8342e" });
    if (b === "siyaset") { rahle(c, x + 15, y + 6); for (let j = 0; j < 3; j++) { const u = (v + j / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI) * 0.9; c.fillStyle = "#ffe9b0"; c.font = '700 13px "Amiri", "Noto Naskh Arabic", serif'; c.textAlign = "center"; c.fillText("اوق"[j], x + 16 + Math.sin(u * 5 + j) * 5, y - 14 - u * 26); c.globalAlpha = 1; } }
    if (b === "deniz") kagitGemi(c, x + 15 + Math.sin(t * 0.9 + i) * 6, y + 4 + Math.sin(t * 2.2) * 0.8, 0.9);
    if (p.huy === "hirsli") yildiz(c, x - 4, y - z - 13, 3.2, t, "rgba(255,216,90,.8)"); if (p.sin) { oval(c, "#2f7a4a", x + 18, y - z + 2, 7.4); ciz(c, "#fff", 2, [[x + 14.6, y - z + 2], [x + 17.4, y - z + 5], [x + 21.6, y - z - 1]]); }
    ad(c, p.nm, x, y + 23, { f: 11, on }); });
}
export function mektepBak(son) { U.kaf = son; U.sec = null; U.ksec = null; U.soz = null; }
export function mektepCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), E = ensureEnd(g), s = seasonOf(g.m).id, az = azHareket(), o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o, ai = monthIdx(g), gec = k => (now - (U.at[k] || -9e9)) / 1000; if (az) t = 1.3; U.m = { s: o, ox, oy, g, ac, sol: Math.max(0, -ox / o), sag: Math.min(W, (w - ox) / o) }; const D = U.el, sur = D && D.mov ? D.p : null; c.save(); c.translate(ox, oy); c.scale(o, o); zeminBas(c, arka(s), W, H);
  const kp = sur ? kapida(D.x, D.y) : null, dr = sur && !kp ? derste(D.x, D.y) : null; if (sur) { const P = E.pupils.find(p => p.id === sur); if (P) { for (const k of ["cikar", "has"]) { const ok = k === "has" ? !P.has : P.prog >= 24; if (ok) isik(c, KAPI[k][0], 130, 48, "255,230,150", kp === k ? 0.85 : 0.4 + 0.15 * Math.sin(t * 4)); } for (const k of DERS) isik(c, YER[k][0], YER[k][1] + 4, 66, "255,236,170", dr === k ? 0.6 : 0.2); } }
  ad(c, _t("Divan kapısı"), KAPI.cikar[0], 170, { f: 10, on: kp === "cikar" }); ad(c, _t("Has Oda"), KAPI.has[0], 170, { f: 10, on: kp === "has" });
  // havuzdaki kadırga
  { const x = YER.deniz[0] + Math.sin(t * 0.35) * 24, y = YER.deniz[1] - 25 + Math.sin(t * 1.6) * 1.2; c.save(); c.beginPath(); c.ellipse(YER.deniz[0], YER.deniz[1] - 34, 60, 32, 0, 0, TAU); c.clip(); kadirga2(c, x, y, 34, t, Math.cos(t * 0.35) > 0 ? 1 : -1, {}); c.restore(); for (let i = 0; i < 4; i++) ciz(c, "rgba(230,248,250,.45)", 1, [[x - 14 - i * 5, y + 3 + i], [x + 10 + i * 4, y + 3 + i]]); }
  const ih = ai - E.ihsan < 12, il = !ih && g.c.osm.gold >= enderunIhsanCost(g); sandik(c, SANDIK[0], SANDIK[1], ih || gec("ihsan") < 4, il ? t : 0); if (il) isik(c, SANDIK[0], SANDIK[1] - 8, 26, "255,226,140", 0.3 + 0.2 * Math.sin(t * 3));
  person(c, HOCA[0], HOCA[1], 56, { act: "talk", t, seed: 7, dir: 1, robe: "#24504a", trim: "#d8c49a", hat: "sarik", beard: "#ece8e0", beardLen: 1.2, kal: 1 });
  const KF = kafMi(g); if (KF && !U.el) U.yer = {};
  const say = { kalem: 0, kilic: 0, deniz: 0 }, L = (KF ? [] : E.pupils).map(p => { const i = say[p.foc]++, q = (p.foc === "kilic" ? DUR2 : DUR)[i % 5], [x, y] = YER[p.foc]; return { p, x: x + q[0], y: y + q[1] * 0.9 + (p.foc === "kilic" ? 0 : 4), i }; }), yz = aferinVar(g); U.yer = {};
  const C = [{ y: YER.kilic[1] + 6, f: () => direk(c, YER.kilic[0], YER.kilic[1] + 6, t, gec("direk")) }];
  for (const q of L) { const { p } = q; let v = U.at["k" + p.id]; if (v && now - v.t < 700) { const u = 1 - Math.pow(1 - (now - v.t) / 700, 3); q.yur = 1; q.dd = q.x > v.x ? 1 : -1; q.x = v.x + (q.x - v.x) * u; q.y = v.y + (q.y - v.y) * u; } if (sur === p.id) { q.x = D.x; q.y = D.y + 30; } U.yer[p.id] = [q.x, q.y, boyu(p)]; C.push({ y: sur === p.id ? 999 : q.y, f: () => {
    const z = boyu(p), G = giysi(p), tut = sur === p.id, dir = q.yur ? q.dd : p.foc === "kilic" ? (q.x < YER.kilic[0] ? 1 : -1) : p.foc === "kalem" ? 1 : (q.x < YER.deniz[0] ? 1 : -1), par = yz === p.id; if (U.sec === p.id && !tut) { c.strokeStyle = "#ffe08a"; c.lineWidth = 2.2; c.beginPath(); c.ellipse(q.x, q.y, 17, 6, 0, 0, TAU); c.stroke(); } if (par) isik(c, q.x, q.y - z * 0.6, 40, "255,232,140", 0.45 + 0.2 * Math.sin(t * 5)); if (tut) oval(c, "rgba(40,18,8,.25)", q.x, q.y + 8, 14, 4);
    const vr = p.foc === "kilic" && !tut && !q.yur ? (t * 0.55 + p.id * 0.37) % 1 : 1; person(c, q.x + (vr < 0.16 && !az ? dir * 6 * Math.sin(vr / 0.16 * Math.PI) : 0), q.y, z, { act: q.yur ? "walk" : tut ? "talk" : p.foc === "kalem" ? "bend" : p.foc === "kilic" ? "talk" : "stand", sword: p.foc === "kilic" && !tut && !q.yur, say: p.foc === "kilic" ? true : undefined, amp: p.foc === "kalem" ? 0.5 : 1, t: t + p.id, seed: p.id * 3 + 1, dir, ...G }); if (p.foc === "kalem" && !tut && !q.yur) rahle(c, q.x + 17, q.y + 5);
    if (p.has) { yildiz(c, q.x + 9, q.y - z * 0.62, 4, 0, "#fff0a8"); } if (par) { const n = Math.sin(t * 3) * 2; yildiz(c, q.x, q.y - z - 15 + n, 9.6, t * 0.8, "#8a4a10"); yildiz(c, q.x, q.y - z - 15 + n, 8, t * 0.8, "#ffdf5a"); } const af = gec("a" + p.id); if (af < 1.6) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, R = 10 + af * 34; yildiz(c, q.x + Math.cos(a) * R, q.y - z * 0.7 + Math.sin(a) * R * 0.8, 4.4 * (1 - af / 1.6), a, "#ffe27a"); } const ihs = gec("ihsan"); if (ihs < 2.4) for (let i = 0; i < 7; i++) { const u = k01(ihs / 1.6 - i * 0.07); if (u > 0 && u < 1) oval(c, "#ffd860", q.x + (has(i + p.id) - 0.5) * 34, q.y - z - 34 + u * u * 80, 2.4, 2.4 * Math.abs(Math.cos(t * 8 + i))); }
  } }); }
  const V = U.git; if (V) { const u = (now - V.t) / 1900; if (u > 1) U.git = null; else C.push({ y: V.y + (164 - V.y) * u, f: () => { const x = V.x + (KAPI.cikar[0] - V.x) * u, y = V.y + (164 - V.y) * u; c.globalAlpha = 1 - k01((u - 0.85) / 0.15); isik(c, x, y - 30, 46, "255,226,130", 0.6); person(c, x, y, 64 - 12 * u, { act: "walk", t: t * 1.2, seed: 3, dir: x > KAPI.cikar[0] ? -1 : 1, ...V.g, hat: "kavuk", hatColor: undefined, robe: "#8a1e2a", trim: "#ffd86a" }); c.globalAlpha = 1; } }); }
  C.sort((a, b) => a.y - b.y).forEach(q => q.f()); for (const { p, x, y } of L) ad(c, p.nm, x, y + 11, { f: 10, on: U.sec === p.id, bg: p.has ? "rgba(140,90,16,.95)" : undefined });
  if (KF) kafileCiz(c, t, E, now);
  else if (!E.pupils.length) ad(c, (E.next > ai ? _t`Yeni oğlanlar ${E.next - ai} ay sonra` : _t("Yeni oğlanlar yolda")), 200, 262, { f: 13 });
  else if (!U.ogr && !sur && L.length) { const q = L[0], T = p => YER[DERS[(DERS.indexOf(q.p.foc) + 1) % 3]], u = (t * 0.35) % 1, k = k01(u * 1.3), [tx, ty] = T(), x = q.x + (tx - q.x) * k, y = q.y - 20 + (ty - 10 - q.y + 20) * k - Math.sin(k * Math.PI) * 26; c.globalAlpha = Math.sin(u * Math.PI); oval(c, "#fff6e0", x + 5, y + 8, 6, 7, -0.4); ciz(c, "#fff6e0", 5, [[x + 1, y + 5], [x - 3, y - 6]]); oval(c, "rgba(255,230,150,.5)", x - 3, y - 7, 8); c.globalAlpha = 1; }
  if (s === "kis" && !az) for (let i = 0; i < 36; i++) { const u = (t * (0.07 + has(i) * 0.05) + has(i * 3)) % 1; oval(c, "rgba(255,255,255,.9)", (has(i * 5) * 430 + Math.sin(t + i) * 9 - u * 24 + 400) % 400, u * 300, 1 + has(i + 2) * 1.4); }
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, Z.x, Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.nd) { cv.dataset.nd = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; }, bul = (x, y) => { if (kafMi(U.m.g)) return null; let b = null, m = 30; for (const [id, [X, Y, z]] of Object.entries(U.yer)) { const d = Math.hypot((x - X) * 1.1, (y - (Y - z * 0.45)) * 0.7); if (d < m) { m = d; b = +id; } } return b; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, p: bul(x, y) }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.p != null && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { E.mov = 1; U.ogr = 1; U.sec = E.p; sound("step"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { g: G, ac: B } = U.m, P = ensureEnd(G).pupils.find(p => p.id === E.p); if (!E.mov || !P) return dokun(x, y, P); U.at["k" + P.id] = { t: performance.now(), x, y: y + 30 }; const k = kapida(x, y), d = derste(x, y); if (k) return B("mk-ver", k + ":" + P.id); if (d && d !== P.foc) return B("mk-ver", "foc:" + P.id + ":" + d); sound("wood"); B("mk-ver", "sec:" + P.id); }); }
}
function dokun(x, y, P) {
  const { g, ac } = U.m, E = ensureEnd(g);
  if (kafMi(g) && y > 172) { const p = E.kaf.L.slice().sort((a, b) => Math.abs(x - (U.kyer[a.id] || [999])[0]) - Math.abs(x - (U.kyer[b.id] || [999])[0]))[0]; U.ksec = p.id; de(clamp(U.kyer[p.id][0], U.m.sol + 88, U.m.sag - 88), 176, ksoz(p)); sound("step"); return ac("mk-ver", "sec:" + p.id); }
  if (P) { if (aferinVar(g) === P.id) return ac("mk-ver", "aferin:" + P.id); const [X, Y, z] = U.yer[P.id], h = P.prog < 6 ? LAF.acemi() : P.prog >= 40 ? LAF.buyuk() : P.has && Math.random() < 0.5 ? LAF.has() : LAF[P.foc][Math.floor(Math.random() * 2)](); de(clamp(X, 90, 310), Y - z - 10, h); U.sec = P.id; return ac("mk-ver", "sec:" + P.id); }
  if (Math.hypot(x - SANDIK[0], y - SANDIK[1] + 10) < 26) return ac("mk-ver", "ihsan:x");
  if (Math.hypot(x - HOCA[0], (y - HOCA[1] + 28) * 0.7) < 22) { const b = E.pupils.filter(p => p.prog >= 12).map(p => { const k = Object.keys(p.pot).sort((a, b) => p.pot[b] - p.pot[a])[0]; return [p, k]; }).filter(([p, k]) => STAT[p.foc] !== k)[0]; return de(HOCA[0], 116, b ? _t`${b[0].nm} asıl ${AD[DERS.find(d => STAT[d] === b[1])]().toLocaleLowerCase()} için doğmuş, hünkârım.` : _t("Sabır, hünkârım. Fidan bir günde çınar olmaz.")); }
  if (Math.hypot(x - YER.kilic[0], y - YER.kilic[1] + 26) < 26) { U.at.direk = performance.now(); sound("wood2"); return titre(18); }
  if (Math.hypot(x - YER.deniz[0], (y - YER.deniz[1] + 28) * 1.8) < 56) return sound("pour"); const k = kapida(x, y); if (k) { sound("kapi"); return de(clamp(KAPI[k][0], 96, 304), 92, k === "has" ? _t("Has Oda'ya iki oğlan girer. Sana en sadık onlar olur.") : _t("İki yılını dolduran bu kapıdan vezir çıkar.")); } if (y > 170) sound("step");
}

// ============================================================ sağ taraf
const YUZ = {}; const yuz = p => { const e = p.prog < 6 ? "uzgun" : "mutlu", k = p.id + e + yasi(p) + (p.has ? 1 : 0); if (YUZ[k]) return YUZ[k]; const c = document.createElement("canvas"); c.width = c.height = 112; const x = c.getContext("2d"), q = x.createRadialGradient(56, 42, 4, 56, 56, 72), G = giysi(p); q.addColorStop(0, p.has ? "#ffd86a" : "#c8a45a"); q.addColorStop(1, "#4a2418"); x.fillStyle = q; x.fillRect(0, 0, 112, 112); drawTalker(x, 56, 60 + 182 * 0.605, 182, "sen", { t: 0.4, expr: e, look: { full: true, age: yasi(p), skin: G.skin, robe: G.robe, trim: G.trim, inner: "#f0e6d0", hat: "takke", cap: G.hatColor, hair: ["#2a1a10", "#6a4424", "#1a1410", "#9a6a34"][p.id % 4], plume: null } }); return (YUZ[k] = c.toDataURL("image/jpeg", 0.92)); };
function kafileSayfa(g) {
  const E = ensureEnd(g), K = E.kaf, p = K.L.find(q => q.id === U.ksec) || K.L[0], b = enIyi(p), dolu = E.pupils.length >= 5; U.ksec = p.id;
  return `<div class="im al nd"><div class="im-l"><canvas id="nd-cv" aria-label="${esc(_t("Enderun Mektebi"))}"></canvas></div><div class="im-r">
    <div class="nd-l" role="group" aria-label="${esc(_t("Kapıda bekleyenler"))}">${K.L.map(q => `<button type="button" data-rw="mk-ver" data-arg="sec:${q.id}" class="${q === p ? "on" : ""}" style="--k:${q.sin ? 100 : 0}%" aria-label="${esc(q.nm)}"><img src="${yuz(q)}" alt=""></button>`).join("")}</div>
    <div class="al-k"><div class="am-k"><img src="${yuz(p)}" alt=""><div><b class="al-b">${esc(p.nm)}</b><p class="cz-r">${esc(ENDERUN_ETH[p.eth] ? ENDERUN_ETH[p.eth]() : "")}${p.sin ? ` · <em class="nd-hy">${esc(HUY[p.huy]())}</em>` : ""}</p></div></div>
      ${p.sin ? DERS.map(d => `<div class="al-o">${simgeSvg(SIM[d])}<span>${esc({ kalem: _t("Siyaset"), kilic: _t("Sevk"), deniz: _t("Deniz") }[d])}</span><i style="--k:${p.pot[STAT[d]] * 10}%"></i></div>`).join("") : `<p class="nd-sz">“${esc(ksoz(p))}”</p>`}
      <div class="al-ds nd-iki"><button type="button" class="al-d" data-rw="mk-ver" data-arg="sina:${p.id}"${p.sin || K.sina < 1 ? " disabled" : ""}>${simgeSvg("goz")}<b>${esc(_t("Sına"))}</b><small>${K.sina}</small></button><button type="button" class="al-d ana" data-rw="mk-ver" data-arg="al:${p.id}"${dolu ? " disabled" : ""}>${simgeSvg("onay")}<b>${esc(_t("Mektebe al"))}</b></button></div></div>
    <div class="al-k nd-al"><p class="cz-r">${esc(K.al > 1 ? _t`${K.al} oğlan seç` : _t("Bir oğlan seç"))}${E.pupils.length ? "" : " · " + esc(_t`${Math.max(1, K.son - monthIdx(g))} ay beklerler`)}</p>${E.pupils.length ? `<button type="button" class="al-d" data-rw="mk-ver" data-arg="bak:${K.son}">${simgeSvg("geri")}<b>${esc(_t("Mektebe dön"))}</b></button>` : ""}</div>
  </div></div>`;
}
export function mektepSayfa(g) {
  if (kafMi(g)) return kafileSayfa(g);
  const E = ensureEnd(g), ai = monthIdx(g), C = g.court, p = E.pupils.find(q => q.id === U.sec) || E.pupils[0]; if (p) U.sec = p.id; const ihs = 12 - (ai - E.ihsan), gr = E.grads.filter(d => PASHAS[d.id]).slice(-4).reverse(), hc = scaledCost(g, 2), gold = g.c.osm.gold, ik = E.pupils.filter(q => q.has).length;
  return `<div class="im al nd"><div class="im-l"><canvas id="nd-cv" aria-label="${esc(_t("Enderun Mektebi"))}"></canvas></div><div class="im-r">
    ${E.pupils.length > 1 ? `<div class="nd-l" role="group" aria-label="${esc(_t("İç oğlanları"))}">${E.pupils.map(q => `<button type="button" data-rw="mk-ver" data-arg="sec:${q.id}" class="${q === p ? "on" : ""}${q.has ? " has" : ""}" style="--k:${Math.round(q.prog / 48 * 100)}%" aria-label="${esc(q.nm)}"><img src="${yuz(q)}" alt=""></button>`).join("")}</div>` : ""}
    ${p ? `<div class="al-k"><div class="am-k"><img src="${yuz(p)}" alt=""><div><b class="al-b">${esc(p.nm)}</b><p class="cz-r">${esc((ENDERUN_ETH[p.eth] ? ENDERUN_ETH[p.eth]() + " · " : "") + _t`${yasi(p)} yaşında`)}${p.has ? " · " + esc(_t("Has Oda")) : p.huy ? ` · <em class="nd-hy">${esc(HUY[p.huy]())}</em>` : ""}</p></div></div>
      <div class="al-o">${simgeSvg("kumsaati")}<span>${esc(_t`Vezirliğe ${48 - p.prog} ay`)}</span><i style="--k:${Math.round(p.prog / 48 * 100)}%"></i></div>
      ${p.prog >= 12 ? DERS.map(d => `<div class="al-o">${simgeSvg(SIM[d])}<span>${esc({ kalem: _t("Siyaset"), kilic: _t("Sevk"), deniz: _t("Deniz") }[d])}</span><i style="--k:${Math.round(p.cur[STAT[d]] * 10)}%"></i></div>`).join("") : `<p class="cz-r">${esc(_t("Hocalar henüz bir şey söyleyemiyor."))}</p>`}
      <div class="nd-d" role="group" aria-label="${esc(_t("Dersi"))}">${DERS.map(d => `<button type="button" class="${p.foc === d ? "on" : ""}" aria-pressed="${p.foc === d}" data-rw="mk-ver" data-arg="foc:${p.id}:${d}">${simgeSvg(SIM[d])}<b>${esc(AD[d]())}</b></button>`).join("")}</div>
      <div class="al-ds">${p.has ? "" : `<button type="button" class="al-d" data-rw="mk-ver" data-arg="has:${p.id}"${ik >= 2 || gold < hc ? " disabled" : ""}>${simgeSvg("tac")}<b>${esc(_t("Has Oda"))}</b><u>${sayi(hc)}</u></button>`}<button type="button" class="al-d${p.prog >= 24 ? " ana" : ""}" data-rw="mk-ver" data-arg="cikar:${p.id}"${p.prog < 24 ? " disabled" : ""}>${simgeSvg("kapi")}<b>${esc(p.prog < 24 ? _t`${24 - p.prog} ay sonra` : _t("Vezir çıkar"))}</b></button></div></div>` : `<div class="al-k"><b class="al-b">${esc(_t("Mektep boş"))}</b><p class="cz-r">${esc((E.next > ai ? _t`Yeni oğlanlar ${E.next - ai} ay sonra` : _t("Yeni oğlanlar yolda")))}</p></div>`}
    ${E.kaf ? `<button type="button" class="al-d ana nd-kb" data-rw="mk-ver" data-arg="bak:0">${simgeSvg("kapi")}<b>${esc(_t("Kapıda bekleyenler"))}</b><small>${E.kaf.L.length}</small></button>` : ""}
    <div class="al-k"><div class="al-ds"><button type="button" class="al-d" data-rw="mk-ver" data-arg="ihsan:x"${ihs > 0 || gold < enderunIhsanCost(g) || !p ? " disabled" : ""} title="${esc(_t("Bütün oğlanlar üç ay ileri gider"))}">${simgeSvg("hediye")}<b>${esc(ihs > 0 ? _t`${ihs} ay sonra` : _t("İhsan gönder"))}</b><u>${sayi(enderunIhsanCost(g))}</u></button><button type="button" class="al-d ey-df" data-rw="enderun-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
    ${gr.length ? `<div class="al-k" data-bl="${esc(_t("Yetişenler"))}" data-bi="tac"><b class="al-b">${esc(_t("Buradan yetişenler"))}</b>${gr.map(d => { const P = C.p[d.id], sag = P && P.alive; return `<div class="ey-s">${simgeSvg(!sag ? "mum" : C.kaptan === d.id ? "gemi" : C.sadr === d.id ? "tac" : "divan")}<span>${esc(PASHAS[d.id].short)}</span><u>${esc(!sag ? _t("vefat etti") : C.sadr === d.id ? _t("sadrazam") : C.kaptan === d.id ? _t("kaptan-ı derya") : _t("vezir"))}</u></div>`; }).join("")}</div>` : ""}
  </div></div>`;
}
export const mektepTut = () => !!(U.el && U.el.mov);
export const mektepBirak = () => { U.el = null; U.soz = null; };
export const mektepSec = id => { if (U.m && kafMi(U.m.g)) { U.ksec = id; return; } U.sec = id; };
export function mektepOldu(k, p, d) {   // p: oğlanın işlemden önceki hâli
  if (k === "sina") return; if (k === "al") { U.sec = p; U.ksec = null; const q = U.m && ensureEnd(U.m.g).pupils.find(a => a.id === p); if (q) U.at["a" + p] = performance.now(); return de(200, 176, _t("Bu kapıdan ağlayarak girdim. Gülerek çıkacağım!")); }
  if (k === "ihsan") { U.at.ihsan = performance.now(); return; } const Y = U.yer[p.id] || [200, 230, 60]; U.sec = p.id; if (k === "aferin") U.at["a" + p.id] = performance.now(); if (!document.getElementById("nd-cv")) return;
  if (k === "cikar") { U.sec = null; U.git = { t: performance.now(), x: U.at["k" + p.id] ? U.at["k" + p.id].x : Y[0], y: U.at["k" + p.id] ? U.at["k" + p.id].y : Y[1], g: giysi(p) }; return; }
  const s = k === "aferin" ? _t("Sağ olun, hünkârım!") : k === "has" ? _t("Hünkârım… Bu şerefi unutmam!") : { kalem: _t("Mürekkebi hazırlıyorum!"), kilic: _t("Nihayet kılıç!"), deniz: _t("Kaptan olacağım!") }[d]; de(clamp(k === "foc" ? YER[d][0] : Y[0], 90, 310), (k === "foc" ? YER[d][1] : Y[1]) - 80, s);
}
export { kut, oval, ciz, cokgen, kutu, dusey, isik, yildiz };   // tersanesayfa.js de kullanır
window.__nd = { U, YER, KAPI, HOCA, SANDIK };
