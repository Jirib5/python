// Gölge (1.63): şehzadenin geceleri. Karanlık sarayda mumla yürünür; her gece bir ipucu bulunur, kritik anlarda refleksle kurtulunur.
// Dört gece dört ipucu (el, ayak, boy, is). Beşinci gece kulede suçlanan kişinin maskesi düşer. Katil değil, casus: Süleyman'ın mührünü arar.
// Kayıt: S.w.golge = { n: gece, kim: suçlu, tohum, ip: [açılan ipuçları], yan: [yanlış suçlananlar], son: gün, kac: kaçıncı gölge, bitti: gün }
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { changeRel, fatherAway, growTrait, addFatigue } from "./sim.js";
import { earn, kaftan } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen } from "./callout.js";
import { esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { person, ME } from "./life.js";
import { drawTalker } from "./talker.js";
import { simgeSvg } from "./simge.js";
import { k01, azHareket, yumusak as yum, cik, has as rnd } from "./canli.js";

const TAU = Math.PI * 2, H = 200, YER = 178, lerp = (a, b, k) => a + (b - a) * k;
// kişi: [ad, iş, bakış, solak mı, aksak mı, uzun mu, is kokar mı]
const ZANLI = [
  { ad: "Rüstem", is: () => _t("Seyis"), v: [1, 0, 1, 0], look: { full: true, plume: false, robe: "#7a5a2a", hat: "takke", beard: "#3a2414", beardLen: 0.5, age: 34, skin: "#c98f68", mustache: true } },
  { ad: "Behzad", is: () => _t("Kâtip"), v: [1, 1, 0, 0], look: { full: true, plume: false, robe: "#3a4a7a", hat: "sarik", beard: "#2a1a10", beardLen: 0.35, age: 27, skin: "#e0b48e", mustache: true } },
  { ad: "Musa", is: () => _t("Külhancı"), v: [0, 1, 1, 1], look: { full: true, plume: false, robe: "#4a3a34", hat: "takke", beard: "#1a120c", beardLen: 0.8, age: 45, skin: "#b87e58", mustache: true } },
  { ad: "Halim", is: () => _t("Aşçı yamağı"), v: [0, 0, 0, 1], look: { full: true, plume: false, robe: "#e2d8c0", hat: "takke", beard: "#6a4a2a", beardLen: 0, age: 21, skin: "#e2b590", mustache: true } },
  { ad: "Veli", is: () => _t("Mumcu"), v: [1, 0, 0, 1], look: { full: true, plume: false, robe: "#5a3a5a", hat: "sarik", beard: "#d8d0c4", beardLen: 0.9, age: 63, skin: "#d8a680", mustache: true } },
];
// ipucu: [açıkken söz, değilken söz, kısa etiket açık, kapalı]
const IPUCU = [
  { s: [() => _t("Tozda sağ el izi. Gölge sağ elini kullanıyor."), () => _t("Tozda sol el izi. Gölge solak.")], k: [() => _t("Sağlak"), () => _t("Solak")] },
  { s: [() => _t("İzler düzgün. Gölge rahat yürüyor."), () => _t("Bir ayak yerde sürünmüş. Gölge aksıyor.")], k: [() => _t("Düz yürür"), () => _t("Aksar")] },
  { s: [() => _t("Pelerin alçak dala takılmış. Gölge kısa boylu."), () => _t("Pelerin yüksek dala takılmış. Gölge uzun boylu.")], k: [() => _t("Kısa"), () => _t("Uzun")] },
  { s: [() => _t("Kumaş tertemiz. Gölge ateşin yanında çalışmıyor."), () => _t("Kumaş is kokuyor. Gölge ateşin yanında çalışıyor.")], k: [() => _t("Temiz"), () => _t("İs kokar")] },
];
const GECE = [
  { ad: () => _t("Sessiz koridor"), ses: "yel", an: ["nefes", "savus"], bas: () => _t("Koridorun sonunda bir mum söndü.") },
  { ad: () => _t("Hamamın külhanı"), ses: "ates", an: ["goz", "savus"], bas: () => _t("Külhanda biri ateşi karıştırıyor.") },
  { ad: () => _t("Sisli hazire"), ses: "yel", an: ["nefes", "goz", "savus"], bas: () => _t("Mezar taşlarının arasında biri yürüyor.") },
  { ad: () => _t("Mahzen"), ses: "tik", an: ["goz", "nefes", "savus"], bas: () => _t("Mahzenin kapısı içeriden kapandı.") },
  { ad: () => _t("Fırtınada kule"), ses: "gok", an: ["goz", "savus", "savus"], bas: () => _t("Kulede tek bir ışık yanıyor. Seni bekliyor.") },
];
const G = () => S && S.w.golge;
function kur() {
  const g = G(); if (g && !g.bitti) return g; const kac = g ? g.kac + 1 : 1, eski = g ? g.kim : -1; let kim = Math.floor(Math.random() * 5); if (kim === eski) kim = (kim + 1) % 5;
  return S.w.golge = { n: 0, kim, tohum: Math.floor(Math.random() * 9999), ip: [], yan: [], son: -1, kac };
}
// Bu gece gölge çıkar mı: ikinci günden sonra, gecede bir kez; bir gölge yakalanınca altı gün ara
export function golgeVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 1) return false; const m = mod(); if (m >= 300 && m < 1200) return false;
  const g = G(), gece = m < 300 ? dayIndex() - 1 : dayIndex(); return !g || (g.bitti != null ? gece - g.bitti >= 6 : g.son !== gece);
}
export const golgeOn = () => !!cur;

// ============================================================ çizim yardımcıları
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const yol = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const cizgi = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const grd = (c, y0, y1, ...L) => { const g = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => g.addColorStop(i / (L.length - 1), r)); return g; };
const kemer = (c, r, x, y, w, h) => { c.fillStyle = r; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h * 0.55); c.quadraticCurveTo(x - w, y - h * 0.86, x, y - h); c.quadraticCurveTo(x + w, y - h * 0.86, x + w, y - h * 0.55); c.lineTo(x + w, y); c.closePath(); c.fill(); };
function ay(c, x, y, r) { const g = c.createRadialGradient(x, y, r * 0.8, x, y, r * 4); g.addColorStop(0, "rgba(206,220,255,.55)"); g.addColorStop(1, "rgba(160,190,255,0)"); c.fillStyle = g; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); oval(c, "#e8ecf6", x, y, r, r); oval(c, "rgba(150,164,196,.5)", x - r * 0.3, y - r * 0.2, r * 0.22, r * 0.18); oval(c, "rgba(150,164,196,.4)", x + r * 0.3, y + r * 0.3, r * 0.3, r * 0.22); }
const agOr = (c, x, y, s, d = 1) => { for (let i = 0; i < 5; i++) { const a = i / 4 * Math.PI / 2; cizgi(c, "rgba(210,216,230,.35)", 0.7, [[x, y], [x + Math.cos(a) * s * d, y + Math.sin(a) * s]]); } for (let r = 1; r < 5; r++) { c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 4 * Math.PI / 2, q = s * r / 5; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q * d, y + Math.sin(a) * q); } c.stroke(); } };
const yarasa = (c, x, y, s, t) => { const k = Math.sin(t * 22) * 0.6; c.fillStyle = "#0a0810"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s * 0.5, y - s * (0.5 + k), x - s, y - s * k); c.quadraticCurveTo(x - s * 0.6, y - s * 0.02, x - s * 0.45, y + s * 0.16); c.lineTo(x, y + s * 0.2); c.lineTo(x + s * 0.45, y + s * 0.16); c.quadraticCurveTo(x + s * 0.6, y - s * 0.02, x + s, y - s * k); c.quadraticCurveTo(x + s * 0.5, y - s * (0.5 + k), x, y); c.fill(); };
// Gölge: kukuletalı uzun pelerin, kemik renkli yarım maske, yanan iki göz
export function golgeCiz(c, x, y, s, o = {}) {
  const t = o.t || 0, d = o.dir || 1, u = o.hamle || 0; c.save(); c.translate(x, y); c.scale(d, 1); c.rotate(u * 0.16); c.globalAlpha *= o.a == null ? 1 : o.a;
  const D = []; for (let i = 0; i <= 10; i++) D.push([(i / 10 - 0.5) * s * (0.62 + u * 0.12) + Math.sin(t * 2 + i) * s * 0.012, -Math.abs(Math.sin(i * 1.9 + t * 2.4)) * s * 0.06]);
  const p = grd(c, -s, 0, "#1c1830", "#0c0a16", "#050409"); c.fillStyle = p; c.beginPath(); c.moveTo(0, -s * 1.02); c.bezierCurveTo(-s * 0.2, -s, -s * 0.15, -s * 0.8, -s * 0.2, -s * 0.72); c.bezierCurveTo(-s * 0.3, -s * 0.5, -s * 0.24, -s * 0.3, D[0][0], D[0][1]); for (const q of D) c.lineTo(...q); c.bezierCurveTo(s * 0.24, -s * 0.3, s * 0.3, -s * 0.5, s * 0.2, -s * 0.72); c.bezierCurveTo(s * 0.15, -s * 0.8, s * 0.2, -s, 0, -s * 1.02); c.fill();
  c.strokeStyle = "rgba(130,140,190,.35)"; c.lineWidth = s * 0.008; c.stroke(); for (const k of [-0.12, 0.02, 0.13]) cizgi(c, "rgba(90,90,140,.28)", s * 0.01, [[k * s * 0.7, -s * 0.66], [k * s * 1.1, -s * 0.35], [k * s * 1.6, -s * 0.07]]);
  oval(c, "#020106", s * 0.02, -s * 0.85, s * 0.105, s * 0.125);
  if (o.maske !== 0) { c.save(); c.translate(s * 0.03, -s * 0.85); if (o.dus) { c.translate(o.dus * s * 0.16, o.dus * o.dus * s * 0.7); c.rotate(o.dus * 2.4); } c.fillStyle = "#d8ccb0"; c.beginPath(); c.moveTo(-s * 0.075, -s * 0.05); c.quadraticCurveTo(0, -s * 0.11, s * 0.08, -s * 0.05); c.quadraticCurveTo(s * 0.085, s * 0.02, s * 0.03, s * 0.055); c.lineTo(s * 0.012, s * 0.02); c.lineTo(-s * 0.02, s * 0.05); c.quadraticCurveTo(-s * 0.08, s * 0.02, -s * 0.075, -s * 0.05); c.fill(); cizgi(c, "#7a6a50", s * 0.006, [[s * 0.03, -s * 0.09], [s * 0.015, -s * 0.05], [s * 0.035, -s * 0.03]]); oval(c, "#0a0408", -s * 0.032, -s * 0.03, s * 0.022, s * 0.016, 0.2); oval(c, "#0a0408", s * 0.042, -s * 0.03, s * 0.022, s * 0.016, -0.2); c.restore(); }
  if (!o.dus) for (const k of [-0.002, 0.072]) { const g = c.createRadialGradient(s * k, -s * 0.88, 0, s * k, -s * 0.88, s * 0.05); g.addColorStop(0, "rgba(255,226,120,1)"); g.addColorStop(0.25, "rgba(255,150,40,.8)"); g.addColorStop(1, "rgba(255,90,20,0)"); c.fillStyle = g; c.fillRect(s * k - s * 0.05, -s * 0.93, s * 0.1, s * 0.1); }
  const hx = s * (0.2 + u * 0.3), hy = -s * (0.52 + u * 0.18); cizgi(c, "#12101e", s * 0.075, [[s * 0.12, -s * 0.66], [s * 0.22, -s * 0.5], [hx, hy]]); oval(c, "#c8b496", hx + s * 0.02, hy, s * 0.028, s * 0.024);
  if (o.hancer !== 0) { c.save(); c.translate(hx + s * 0.03, hy); c.rotate(-0.5 + u * 0.5); yol(c, "#dfe6f4", [[0, -s * 0.014], [s * 0.2, -s * 0.03], [s * 0.25, -s * 0.07], [s * 0.2, s * 0.012], [0, s * 0.014]]); kut(c, "#c9973c", -s * 0.012, -s * 0.034, s * 0.018, s * 0.068); c.restore(); }
  c.restore();
}
// ---------- yerler: x dünya, V görünen aralık [a, b]; ÜST duvarın yukarı taşması (dik ekran)
const UST = -520, tekrar = (a, b, k, f) => { for (let i = Math.floor(a / k) - 1; i <= Math.ceil(b / k) + 1; i++) f(i * k, i); };
const zemin = (c, a, b, r1, r2, r3) => { kut(c, grd(c, YER - 22, YER + 90, r1, r2), a - 10, YER - 22, b - a + 20, 700); tekrar(a, b, 46, (x, i) => { cizgi(c, r3, 1, [[x, YER - 22], [x - 26, YER + 60]]); }); for (const y of [YER - 8, YER + 10, YER + 34]) cizgi(c, r3, 1, [[a - 10, y], [b + 10, y]]); };
const YERLER = [
  (c, a, b, t, L) => { kut(c, grd(c, -40, YER, "#2c2a48", "#4a4468", "#2c2640"), a - 10, UST, b - a + 20, YER - 22 - UST); tekrar(a, b, 9, (x, i) => { if (i % 3) return; for (let r = 0; r < 12; r++) kut(c, "rgba(20,16,36,.35)", x + (r % 2) * 13, -60 + r * 18, 25, 1); });
    tekrar(a, b, 150, (x, i) => { kemer(c, "#1a1730", x, 128, 36, 122); kemer(c, "#6f86c4", x, 126, 31, 114); kemer(c, "#9db2e4", x, 126, 25, 96); if (((i % 4) + 4) % 4 === 1) ay(c, x + 4, 52, 9); for (let k = -2; k < 3; k++) cizgi(c, "#1a1730", 2, [[x + k * 11, 126], [x + k * 11, 26]]); for (const y of [48, 74, 100]) cizgi(c, "#1a1730", 2, [[x - 31, y], [x + 31, y]]); const s = Math.sin(t * 0.9 + i) * 5; yol(c, "#5a1c34", [[x - 38, 6], [x - 20, 6], [x - 26 + s, 70], [x - 34 + s * 1.5, 130], [x - 42, 130]]); yol(c, "#4a1428", [[x + 38, 6], [x + 22, 6], [x + 28 + s, 70], [x + 36 + s * 1.3, 130], [x + 43, 130]]); L.push([x, 60, 78, 0.55]);
      kut(c, "#3a3454", x + 60, -40, 30, 200); kut(c, "#524a70", x + 60, -40, 5, 200); kut(c, "#221e36", x + 55, 146, 40, 12); kut(c, "#524a70", x + 55, 4, 40, 7); cizgi(c, "#8a6a30", 1.6, [[x + 75, 30], [x + 75, 44]]); oval(c, "#8a6a30", x + 75, 50, 7, 5); });
    kut(c, "#1f4a66", a - 10, 132, b - a + 20, 24); tekrar(a, b, 24, x => { oval(c, "#5a86a4", x + 12, 144, 7, 8); oval(c, "#7a2a34", x + 12, 144, 3, 4); }); kut(c, "#8a6a30", a - 10, 131, b - a + 20, 2); zemin(c, a, b, "#4a1a28", "#1a0a14", "rgba(150,110,60,.3)"); },
  (c, a, b, t, L) => { kut(c, grd(c, -40, YER, "#2a1812", "#5a3222", "#341c14"), a - 10, UST, b - a + 20, YER - 22 - UST); for (let r = 0; r < 20; r++) tekrar(a, b, 26, x => kut(c, (Math.floor(rnd(x + r * 7) * 9) % 3) ? "rgba(20,8,6,.28)" : "rgba(150,80,50,.2)", x + (r % 2) * 13, -60 + r * 11, 24, 9));
    tekrar(a, b, 190, (x, i) => { kemer(c, "#1a0c08", x, 157, 40, 96); const k = 0.8 + 0.2 * Math.sin(t * 9 + i * 2); const g = c.createRadialGradient(x, 150, 2, x, 150, 52); g.addColorStop(0, `rgba(255,170,60,${k})`); g.addColorStop(1, "rgba(200,40,10,0)"); c.fillStyle = g; c.fillRect(x - 40, 90, 80, 68); for (let f = 0; f < 6; f++) oval(c, ["#e8481c", "#ffb03a", "#ffe08a"][f % 3], x + (f - 2.5) * 9, 150 - Math.abs(Math.sin(t * 6 + f * 1.7 + i)) * 16, 6 - (f % 3), 15 - (f % 3) * 4, Math.sin(t * 8 + f) * 0.2); L.push([x, 146, 82, 0.95]); for (let k2 = -1; k2 < 2; k2++) kut(c, "#120806", x + k2 * 20 - 2, 108, 4, 50);
      for (let r = 0; r < 3; r++) for (let q = 0; q < 5 - r; q++) { oval(c, "#5a3a22", x + 74 + q * 13 + r * 6.5, 151 - r * 11, 6.4, 6.4); oval(c, "#8a6038", x + 74 + q * 13 + r * 6.5, 151 - r * 11, 4, 4); } cizgi(c, "#3a4a4a", 9, [[x + 62, -60], [x + 62, 60], [x + 130, 60], [x + 130, 130]]); cizgi(c, "#5a6e6c", 3, [[x + 60, -60], [x + 60, 58]]); for (let q = 0; q < 4; q++) { const u = (t * 0.3 + q / 4 + i * 0.3) % 1; oval(c, `rgba(220,214,214,${0.24 * (1 - u)})`, x + 130 + Math.sin(u * 6 + q) * 12, 120 - u * 100, 9 + u * 22, 8 + u * 16); } }); zemin(c, a, b, "#3a2018", "#120806", "rgba(255,140,60,.13)"); },
  (c, a, b, t, L, cam) => { kut(c, grd(c, -120, 150, "#0c1024", "#26345c", "#5c6e92"), a - 10, UST, b - a + 20, 160 - UST); for (let i = 0; i < 50; i++) oval(c, `rgba(230,236,255,${0.35 + 0.4 * rnd(i)})`, a + rnd(i) * (b - a), -200 + rnd(i + 40) * 280, 0.9, 0.9); ay(c, a + (b - a) * 0.68, 40, 22); const p = cam * 0.6;
    tekrar(a - p, b - p, 210, (x0, i) => { const x = x0 + p; oval(c, "#1a2440", x + 90, 142, 44, 34); kut(c, "#1a2440", x + 40, 140, 100, 30); kut(c, "#1a2440", x + 150, 40, 9, 120); yol(c, "#1a2440", [[x + 148, 42], [x + 154.5, 14], [x + 161, 42]]); });
    tekrar(a, b, 118, (x, i) => { const h = 104 + rnd(i) * 40, s = Math.sin(t * 0.8 + i) * 3; c.fillStyle = "#0c1a20"; c.beginPath(); c.moveTo(x - 13, 164); c.quadraticCurveTo(x - 17, 110, x + s, 164 - h); c.quadraticCurveTo(x + 17, 110, x + 13, 164); c.fill(); for (let k = 0; k < 2; k++) { const X = x + 40 + k * 32, y = 164 + k * 5, q = (rnd(i * 3 + k) - 0.5) * 0.24; c.save(); c.translate(X, y); c.rotate(q); kut(c, "#8c93a6", -8, -44, 16, 46); kut(c, "#b2b9ca", -8, -44, 4, 46); if (k) { oval(c, "#9aa1b4", 0, -52, 12, 8); oval(c, "#7a8196", 0, -56, 8, 6); kut(c, "#8c93a6", -5, -48, 10, 6); } else yol(c, "#9aa1b4", [[-9, -44], [0, -58], [9, -44]]); for (let r = 0; r < 4; r++) cizgi(c, "rgba(50,56,76,.7)", 1.2, [[-5, -36 + r * 8], [5, -36 + r * 8]]); c.restore(); } }); L.push([a + (b - a) * 0.68, 40, 120, 0.5]);
    kut(c, grd(c, YER - 16, YER + 90, "#26343a", "#0c1418"), a - 10, YER - 16, b - a + 20, 700); tekrar(a, b, 7, (x, i) => cizgi(c, "#36484a", 1.2, [[x, YER - 14 + rnd(i) * 40], [x + 2 + Math.sin(t + i) * 1.5, YER - 21 + rnd(i) * 40]])); },
  (c, a, b, t, L) => { kut(c, grd(c, -40, YER, "#1c2024", "#3a4044", "#22282a"), a - 10, UST, b - a + 20, YER - 22 - UST); for (let r = 0; r < 14; r++) tekrar(a, b, 44, x => kut(c, "rgba(8,10,14,.3)", x + (r % 2) * 22, -60 + r * 16, 42, 14));
    tekrar(a, b, 170, (x, i) => { kemer(c, "#0e1214", x, 157, 62, 170); kut(c, "#565e60", x + 72, -60, 26, 218); kut(c, "#747c7c", x + 72, -60, 5, 218); kut(c, "#3a4244", x + 66, 146, 38, 12); kut(c, "#3a4244", x + 66, 18, 38, 10); agOr(c, x + 66, 28, 36, -1); if (((i % 3) + 3) % 3 === 0) { kut(c, "#7f97d0", x - 9, 22, 18, 26); for (let k = -1; k < 2; k++) kut(c, "#0e1214", x + k * 6 - 1, 22, 2, 26); L.push([x, 60, 66, 0.55]); } for (let k = 0; k < 3; k++) { const X = x - 38 + k * 34; oval(c, "#6a4028", X, 138, 14, 21); oval(c, "#8a5a38", X - 4, 134, 5, 13); kut(c, "#5a3420", X - 7, 114, 14, 6); oval(c, "#2a160c", X, 114, 7, 2.4); } const u = (t * 0.7 + i * 0.37) % 1; oval(c, "rgba(170,200,230,.8)", x + 20, 10 + u * u * 160, 1.4, 2.8); }); zemin(c, a, b, "#2a3032", "#0a0e10", "rgba(140,160,170,.16)"); const f = ((t * 60) % 900) + a - 100; oval(c, "#14100e", f, YER - 2, 7, 3.6); cizgi(c, "#14100e", 1.4, [[f - 6, YER - 2], [f - 17, YER - 4]]); },
  (c, a, b, t, L, cam) => { kut(c, grd(c, -160, 160, "#06060e", "#1c1c36", "#3a3450"), a - 10, UST, b - a + 20, 700); const p = cam * 0.7; for (let i = 0; i < 12; i++) { const x = a + ((i * 97 + t * 26) % (b - a + 260)) - 130; oval(c, i % 2 ? "rgba(26,24,44,.8)" : "rgba(52,48,78,.6)", x, -40 + (i % 5) * 30, 80, 20); }
    tekrar(a - p, b - p, 150, (x0, i) => { const x = x0 + p; oval(c, "#14142a", x + 40, 164, 40, 30); kut(c, "#14142a", x + 96, 78, 8, 90); yol(c, "#14142a", [[x + 94, 80], [x + 100, 54], [x + 106, 80]]); kut(c, "#e0a03c", x + 24, 158, 3, 4); kut(c, "#e0a03c", x + 60, 150, 3, 4); });
    kut(c, grd(c, YER - 22, YER + 80, "#4a4a60", "#14141e"), a - 10, YER - 22, b - a + 20, 700); tekrar(a, b, 34, (x, i) => { kut(c, "#3a3a50", x, YER - 42, 20, 24); kut(c, "#5c5c78", x, YER - 42, 20, 3); }); cizgi(c, "rgba(120,120,160,.35)", 1, [[a, YER + 6], [b, YER + 6]]); c.strokeStyle = "rgba(170,190,230,.34)"; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 90; i++) { const x = a + rnd(i) * (b - a + 60), y = -160 + ((rnd(i + 9) * 400 + t * 520) % 400); c.moveTo(x, y); c.lineTo(x - 5, y + 17); } c.stroke(); },
];
// aranacak eşyalar
function esyaCiz(c, e, t, n) {
  const x = e.x, k = yum(e.k), y = YER - 14; c.save(); c.translate(x, y);
  if (e.tur === 0) { oval(c, "rgba(0,0,0,.4)", 0, 2, 30, 5); kut(c, "#4a2a16", -25, -24, 50, 25); kut(c, "#6a4022", -25, -24, 50, 5); for (const q of [-17, 0, 17]) kut(c, "#b88a3a", q - 2, -24, 4, 25); if (k > 0.1) oval(c, `rgba(255,214,120,${0.6 * k})`, 0, -26, 24, 7); c.save(); c.translate(-25, -24); c.rotate(-1.15 * k); yol(c, "#5a3218", [[0, 0], [50, 0], [47, -12], [3, -12]]); kut(c, "#b88a3a", 22, -8, 7, 10); c.restore(); }
  else if (e.tur === 1) { kut(c, "#2a160c", -22, -74, 44, 76); kut(c, "#140a06", -18, -70, 36, 68); for (const q of [-48, -26]) kut(c, "#4a2a16", -18, q, 36, 3); for (const s of [-1, 1]) { c.save(); c.translate(s * 18, 0); c.scale(1 - 0.78 * k, 1); kut(c, "#5a3218", s > 0 ? -18 : 0, -70, 18, 68); kut(c, "#7a4a26", s > 0 ? -15 : 3, -64, 12, 26); kut(c, "#7a4a26", s > 0 ? -15 : 3, -32, 12, 24); oval(c, "#d9b25a", s > 0 ? -14 : 14, -36, 1.8, 1.8); c.restore(); } }
  else { c.save(); c.translate(14 * k, 0); c.rotate(1.2 * k); oval(c, "#8a5030", 0, -22, 17, 23); oval(c, "#b06e44", -5, -26, 6, 14); kut(c, "#7a4428", -8, -48, 16, 7); oval(c, "#1c0e08", 0, -48, 8, 2.6); cizgi(c, "#d9b25a", 1.4, [[-15, -24], [15, -24]]); c.restore(); }
  c.restore();
}
// ipucu resmi (kart): 300 × 150
function ipucuCiz(c, n, v, t) {
  kut(c, grd(c, 0, 150, "#3a3448", "#1a1626"), 0, 0, 300, 150); const g = c.createRadialGradient(150, 70, 10, 150, 70, 150); g.addColorStop(0, "rgba(255,200,110,.5)"); g.addColorStop(1, "rgba(255,160,60,0)"); c.fillStyle = g; c.fillRect(0, 0, 300, 150);
  if (n === 0) { c.save(); c.translate(150, 86); c.scale(v ? -1.25 : 1.25, 1.25); c.fillStyle = "#1a1018"; c.beginPath(); c.ellipse(0, 10, 21, 24, 0, 0, TAU); c.fill(); [[-15, -8, -26, -0.18], [-5, -12, -32, -0.05], [6, -12, -30, 0.06], [16, -7, -23, 0.2]].forEach(([x, y, u, q]) => { c.save(); c.translate(x, y); c.rotate(q); c.beginPath(); c.roundRect(-4.4, u, 8.8, -u + 6, 4.4); c.fill(); c.restore(); }); c.save(); c.translate(-20, 12); c.rotate(-1); c.beginPath(); c.roundRect(-4.6, -24, 9.2, 28, 4.6); c.fill(); c.restore(); c.restore(); for (let i = 0; i < 40; i++) oval(c, "rgba(220,206,180,.35)", rnd(i) * 300, rnd(i + 50) * 150, 1.2, 1.2); }
  else if (n === 1) { kut(c, "rgba(200,190,170,.18)", 0, 40, 300, 80); for (let i = 0; i < 6; i++) { const x = 36 + i * 46, y = i % 2 ? 62 : 98; c.save(); c.translate(x, y); c.rotate(Math.PI / 2 + (i % 2 ? 0.08 : -0.08)); oval(c, "#14101c", 0, -6, 7.4, 12); oval(c, "#14101c", 0, 12, 5.4, 6); c.restore(); if (v && i % 2 === 0) { yol(c, "rgba(20,16,28,.75)", [[x - 40, y - 5], [x - 10, y - 7], [x - 10, y + 7], [x - 40, y + 5]]); } } }
  else if (n === 2) { kut(c, "#2a1c14", 134, 0, 22, 150); for (const y of [34, 72, 112]) { cizgi(c, "#3a281a", 6, [[145, y], [210, y - 12], [236, y - 8]]); } const y = v ? 26 : 104, s = Math.sin(t * 1.6) * 5; yol(c, "#0c0a16", [[204, y - 6], [230, y - 4], [226 + s, y + 26], [214 + s, y + 18], [206 + s, y + 32]]); cizgi(c, "#8a90c0", 1, [[204, y - 6], [230, y - 4]]); person(c, 74, 142, 78, { ...ME, robe: "#2f6a4a", t }); cizgi(c, "rgba(255,226,140,.8)", 1.4, [[92, y], [196, y]]); yol(c, "rgba(255,226,140,.8)", [[196, y - 4], [204, y], [196, y + 4]]); }
  else { c.save(); c.translate(150, 80); c.rotate(-0.1); yol(c, "#14101e", [[-62, -34], [40, -42], [64, -10], [48, 36], [6, 26], [-22, 42], [-66, 20]]); c.strokeStyle = "#5a608a"; c.lineWidth = 1.5; c.stroke(); if (v) for (let i = 0; i < 26; i++) oval(c, i % 4 ? "#3a3230" : "#e06a2a", -50 + rnd(i) * 96, -26 + rnd(i + 30) * 54, 2 + rnd(i + 4) * 5, 2 + rnd(i + 8) * 3); else for (let i = 0; i < 4; i++) { const q = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.7), x = -40 + i * 28, y = -14 + (i % 2) * 24; cizgi(c, `rgba(255,255,255,${q})`, 1.4, [[x - 6, y], [x + 6, y]]); cizgi(c, `rgba(255,255,255,${q})`, 1.4, [[x, y - 6], [x, y + 6]]); } c.restore(); if (v) for (let i = 0; i < 4; i++) { const u = (t * 0.4 + i / 4) % 1; oval(c, `rgba(190,180,180,${0.4 * (1 - u)})`, 120 + i * 20 + Math.sin(u * 5) * 8, 60 - u * 50, 6 + u * 10, 5 + u * 8); } }
}

// ============================================================ oyun
const CSS = `
#gl{position:fixed;inset:0;z-index:2147480460;background:#05040a;color:#f0e6d0;font-family:"Cormorant Garamond",Georgia,serif;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:none}
#gl canvas.gl-c{position:absolute;inset:0;width:100%;height:100%;cursor:pointer}
#gl .gl-u{position:absolute;left:max(12px,env(safe-area-inset-left));top:max(9px,env(safe-area-inset-top));display:flex;align-items:center;gap:12px;pointer-events:none}
#gl .gl-k{display:flex;gap:3px}#gl .gl-k svg{width:25px;height:25px;fill:#d8323c;stroke:#ffb0a0;stroke-width:1.2;filter:drop-shadow(0 0 6px rgba(255,60,50,.7));transition:.3s}#gl .gl-k svg.yok{fill:#1c1622;stroke:#5a5064;filter:none;transform:scale(.8)}
#gl .gl-n{font-size:19px;font-weight:600;color:#cfc6e6;text-shadow:0 1px 6px #000}
#gl .gl-m{width:80px;height:8px;border-radius:8px;background:rgba(255,255,255,.14);overflow:hidden}#gl .gl-m i{display:block;height:100%;background:linear-gradient(90deg,#d8702a,#ffe28a)}
#gl .gl-x{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;border:1px solid #6a628a;background:rgba(14,10,26,.8);color:#e0d8f0;font-size:18px;cursor:pointer}
#gl .gl-y{position:absolute;left:0;right:0;bottom:max(5%,env(safe-area-inset-bottom));margin:0 auto;max-width:28em;padding:0 20px;text-align:center;font-size:clamp(21px,2.2vw + 13px,32px);font-weight:600;line-height:1.15;text-shadow:0 2px 8px #000,0 0 26px #000;pointer-events:none;transition:opacity .3s;text-wrap:balance}#gl .gl-y:empty{opacity:0}
#gl .gl-v{position:absolute;left:50%;top:32%;transform:translate(-50%,-50%);font-size:clamp(46px,9vw,92px);font-weight:700;letter-spacing:.02em;color:#ffe9a8;text-shadow:0 0 30px rgba(255,170,40,.95),0 4px 0 #6a1a10;pointer-events:none;animation:glv .95s cubic-bezier(.2,1.5,.4,1) forwards;white-space:nowrap}#gl .gl-v.alt{top:72%}#gl .gl-v.kotu{color:#ff8a7a;text-shadow:0 0 30px rgba(255,20,20,.8),0 4px 0 #2a0408}
@keyframes glv{0%{transform:translate(-50%,-50%) scale(2.6) rotate(-7deg);opacity:0}22%{transform:translate(-50%,-50%) scale(1) rotate(-3deg);opacity:1}75%{opacity:1}100%{transform:translate(-50%,-62%) scale(1.04) rotate(-3deg);opacity:0}}
#gl .gl-p{position:absolute;inset:0;display:grid;place-items:center;align-content:safe center;background:rgba(5,3,12,.8);padding:12px 60px;overflow:auto;animation:gla .3s}@keyframes gla{from{opacity:0}}
#gl .gl-ka{width:min(460px,100%);background:linear-gradient(#f2e4c4,#dcc494);color:#2e1610;border-radius:14px;padding:12px;box-shadow:0 0 0 2px #8a6428,0 24px 60px #000;text-align:center;box-sizing:border-box}#gl .gl-ka canvas{width:100%;max-height:44vh;object-fit:cover;aspect-ratio:2/1;border-radius:8px;display:block}#gl .gl-ka p{margin:9px 4px;font-size:22px;line-height:1.15;font-weight:600}
#gl .b2{font:700 19px/1 inherit;font-family:inherit;min-height:48px;padding:8px 26px;border-radius:12px;border:1px solid #d9b25a;background:#7a1a28;color:#ffeecb;cursor:pointer}#gl .b2:hover{background:#932536}
#gl button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
#gl .gl-t{width:min(860px,100%);text-align:center}#gl .gl-t h2{margin:0 0 8px;font-size:clamp(23px,3vw,32px);color:#f0dca8}
#gl .gl-i{display:flex;justify-content:center;flex-wrap:wrap;gap:7px;margin-bottom:12px}#gl .gl-i span{padding:5px 14px;border-radius:16px;background:#ecd9ac;color:#3a1a10;font-weight:700;font-size:17px}#gl .gl-i span.yok{background:rgba(255,255,255,.08);color:#857c9a;border:1px dashed #5a5270}
#gl .gl-z{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}#gl .gl-z button{font-family:inherit;border:1px solid #6a5a8a;border-radius:12px;background:#1c1530;color:#e8e0f4;padding:0 0 8px;overflow:hidden;cursor:pointer;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;transition:transform .15s}#gl .gl-z button:hover:enabled{transform:translateY(-4px);border-color:#e8c27a}#gl .gl-z button:disabled{cursor:default}#gl .gl-z button.eski{opacity:.32}#gl .gl-z canvas{display:block;width:100%;aspect-ratio:1/1}#gl .gl-z b{display:block;font-size:20px;line-height:1.1;margin-top:5px}#gl .gl-z small{display:block;font-size:14.5px;line-height:1.2;color:#b9afd2}#gl .gl-z button span{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin:6px 6px 0}#gl .gl-z i{font-style:normal;font-size:14px;line-height:1.1;padding:3px 2px;border-radius:7px;background:rgba(255,255,255,.1);color:#efe6ff}
@media (max-width:560px){#gl .gl-p{padding:58px 10px 14px}#gl .gl-z{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-height:430px){#gl .gl-z canvas{aspect-ratio:1.35/1}#gl .gl-ka p{font-size:19px;margin:7px 4px}#gl .gl-i{margin-bottom:7px}#gl .b2{min-height:44px}}
`;
const KALP = `<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2.5 11.5 2.5 8A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2C21.500 11.500 19 15 12 21z"/></svg>`;
let cur = null;
export function golgeKapat() { if (!cur) return; const c = cur; cur = null; clearInterval(c.ses); c.kok.remove(); removeEventListener("keydown", c.tus, true); removeEventListener("keyup", c.birak, true); }
// Bir gece. → { bitti: ipucu ya da maske, kritik, kalp } | null (bırakıldı)
export function golgeAc(sec) {
  golgeKapat(); const g = kur(), n = Math.min(4, g.n), N = GECE[n], az = azHareket(); if (!document.getElementById("gl-css")) { const s = document.createElement("style"); s.id = "gl-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"); kok.id = "gl"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Gölge"));
  kok.innerHTML = `<canvas class="gl-c" tabindex="0"></canvas><div class="gl-u"><div class="gl-k">${KALP.repeat(3)}</div><div class="gl-m"><i></i></div><span class="gl-n">${esc(N.ad())}</span></div><p class="gl-y" role="status"></p><button type="button" class="gl-x" aria-label="${esc(_t("Vazgeç"))}">✕</button>`;
  document.body.appendChild(kok); const cv = kok.querySelector(".gl-c"), yz = kok.querySelector(".gl-y"), kr = document.createElement("canvas"), son4 = n === 4;
  const tohum = g.tohum + n * 31 + g.kac * 7, sira = [0, 1, 2].sort((a, b) => rnd(tohum + a) - rnd(tohum + b)), uz = son4 ? 900 : 1180;
  const A = { x: 60, hiz: 0, hedef: null, dir: 1, kam: 0, mum: 1, kalp: 3, kritik: 0, mod: "yuru", an: null, sars: 0, flas: 0, don: 0, sim: 0, korku: null, adim: 0, ipucu: son4, son: 0, par: [], bas: performance.now(), gec: [],
    esya: son4 ? [] : sira.map((ic, i) => ({ x: 250 + i * 330 + rnd(tohum + i + 9) * 50, tur: Math.floor(rnd(tohum + i * 5) * 3), ic: ["ip", "mum", "korku"][ic], k: 0, ac: 0 })) };
  const an = N.an.map((tur, i) => ({ tur, x: son4 ? 230 + i * 250 : [390, 730, 1060].slice(3 - N.an.length)[i], ok: false })); let ver, yt = 0;
  const me = cur = { kok, A, an, n, bitir: null, ses: setInterval(() => { if (!document.hidden) sound(N.ses === "tik" ? (Math.random() < 0.5 ? "tik" : "yel") : N.ses); }, son4 ? 5200 : 6800) }; window.__gl = me;
  const bit = v => { if (cur !== me) return; golgeKapat(); ver(v); }; me.bitir = bit;
  const de = (s, sn = 2.6) => { yz.textContent = s; clearTimeout(yt); if (sn) yt = setTimeout(() => { yz.textContent = ""; }, sn * 1000); };
  const vurgu = (s, kotu) => { kok.querySelectorAll(".gl-v").forEach(e => e.remove()); const d = document.createElement("div"); d.className = "gl-v" + (kotu ? " kotu" : "") + (A.maske ? " alt" : ""); d.textContent = s; kok.appendChild(d); setTimeout(() => d.remove(), 1000); };
  const kalpYaz = () => kok.querySelectorAll(".gl-k svg").forEach((e, i) => e.classList.toggle("yok", i >= A.kalp));
  const titre = v => { A.sars = az ? 0 : v; if (navigator.vibrate && v > 0.5) try { navigator.vibrate(60); } catch (e) { /* titreşim yok */ } };
  const pencere = (ic, f) => { A.mod = "dur"; const p = document.createElement("div"); p.className = "gl-p"; p.innerHTML = ic; kok.appendChild(p); p.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.disabled) f(b, p); }); const b = p.querySelector("button:enabled"); if (b) b.focus(); return p; };
  const yara = () => { A.kalp--; kalpYaz(); titre(1); A.kan = performance.now(); sound("hit"); if (A.kalp <= 0) { A.mod = "dur"; setTimeout(() => { if (cur === me) { vurgu(_t("Karanlık seni yuttu"), true); sound("toll"); setTimeout(() => bit({ dustu: true, kritik: A.kritik }), 1700); } }, 500); return true; } return false; };
  // ---------- eşya
  const ac = e => {
    if (e.ac) return; e.ac = performance.now(); A.hedef = null; sound(e.tur === 2 ? "stone" : "kapi");
    setTimeout(() => {
      if (cur !== me) return;
      if (e.ic === "mum") { A.mum = 1; sound("chime"); de(_t("Yeni bir mum! Işığın büyüdü.")); }
      else if (e.ic === "korku") { A.korku = { at: performance.now(), x: e.x }; titre(0.9); sound("nareke"); sound("kalp"); de(_t("Yarasalar!"), 1.4); }
      else { A.ipucu = true; const v = ZANLI[g.kim].v[n]; if (!g.ip.includes(n)) g.ip.push(n); sfx("yuksel"); const p = pencere(`<div class="gl-ka"><canvas width="900" height="450"></canvas><p>${esc(IPUCU[n].s[v]())}</p><button type="button" class="b2">${esc(_t("Aklımda"))}</button></div>`, (b, q) => { q.remove(); A.mod = "yuru"; de(_t("Şimdi çıkışa!")); cv.focus(); }), c2 = p.querySelector("canvas"), t0 = performance.now(), f = now => { if (!p.isConnected) return; requestAnimationFrame(f); const c = c2.getContext("2d"); c.setTransform(3, 0, 0, 3, 0, 0); ipucuCiz(c, n, v, (now - t0) / 1000); }; requestAnimationFrame(f); }
    }, 480);
  };
  // ---------- kritik anlar
  const basla = a => {
    A.mod = "an"; A.hedef = A.git = null; A.hiz = 0; const now = performance.now(); A.an = { ...a, ref: a, t0: now, tur: a.tur, r: 0, puan: [] }; sound("dron", 3); sound("kalp"); titre(0.4); const K = A.an;
    if (a.tur === "savus") { K.top = son4 ? 3 : 2 + (n > 1 ? 1 : 0); K.tur0 = now + 700; de(_t("Halka daralınca dokun!"), 2.2); }
    else if (a.tur === "goz") { K.top = 3; K.tur0 = now + 800; K.yer = gozYer(0); de(_t("Karanlıkta gözlerine dokun!"), 2.2); }
    else { K.gel = 1500; K.sur = 2300 + rnd(tohum + 77) * 1100; K.tut = 0; de(_t("Geliyor! Basılı tut, nefesini tut!"), 0); }
  };
  const gozYer = r => { const L = [[0.2, 0.36], [0.5, 0.26], [0.8, 0.36], [0.34, 0.6], [0.66, 0.6]]; return L[Math.floor(rnd(tohum + r * 13 + A.kalp * 3 + 4) * 5)]; };
  const sure = () => (son4 ? 760 : 1050 - n * 70);     // halkanın kapanma süresi
  const tur = p => {   // p: 0 kötü, 1 iyi, 2 kritik
    const K = A.an, now = performance.now(); if (!K) return; K.puan.push(p); K.vur = { at: now, p };
    if (p === 2) { A.kritik++; vurgu(_t("Kritik!")); A.flas = 1; A.don = now + (az ? 0 : 130); titre(0.7); sound("clang"); sfx("yuksel"); kivil(26); } else if (p === 1) { sound("clang"); titre(0.35); kivil(10); } else { vurgu(_t("Yaralandın"), true); if (yara()) { K.bit = true; return; } }
    K.r++; if (K.r >= K.top) { K.bit = now; setTimeout(anBit, 750); } else { K.tur0 = now + 520; if (K.tur === "goz") K.yer = gozYer(K.r); }
  };
  const kivil = k => { for (let i = 0; i < k; i++) A.par.push({ x: 0.5, y: 0.45, a: Math.random() * TAU, v: 0.4 + Math.random() * 1.1, t: 0 }); };
  const anBit = () => { if (cur !== me || !A.an) return; const K = A.an; K.ref.ok = true; A.an = null; A.mod = "yuru"; if (son4 && an.every(a => a.ok)) return final(); const iyi = K.puan.every(p => p === 2); de(iyi ? _t("Gölge geri çekildi. Kusursuz!") : _t("Gölge karanlığa karıştı.")); };
  const final = () => {
    A.mod = "dur"; const dogru = sec === g.kim, t0 = performance.now(); A.maske = { at: t0, dogru }; sound("dron", 4); sound("gok"); A.flas = 1;
    setTimeout(() => { if (cur !== me) return; if (dogru) { sfx("zafer"); titre(0.8); vurgu(ZANLI[g.kim].ad + "!"); } else { sound("nareke"); vurgu(_t("O değildi!"), true); } }, 1500);
    setTimeout(() => bit({ son: true, dogru, kritik: A.kritik, kalp: A.kalp }), 4300);
  };
  // ---------- girdiler
  const olcu = () => { const w = kok.clientWidth, h = kok.clientHeight, s = Math.min(h / H, w / 210); return { w, h, s, oy: (h - H * s) * 0.55, gen: w / s }; };
  const dok = (px, py) => {
    const now = performance.now(), m = olcu();
    if (A.mod === "an" && A.an && !A.an.bit) { const K = A.an;
      if (K.tur === "savus") { if (now < K.tur0) return; const r = 1 - (now - K.tur0) / sure(), f = Math.abs(r - 0.3); tur(f < 0.075 ? 2 : f < 0.19 ? 1 : 0); }
      else if (K.tur === "goz") { if (now < K.tur0) return; const [x, y] = K.yer, d = Math.hypot(px - x * m.w, py - y * m.h), R = Math.max(56, Math.min(m.w, m.h) * 0.17); tur(d < R ? (now - K.tur0 < 620 ? 2 : 1) : 0); }
      else if (!K.tut) { K.tut = now; sound("nefes"); de(_t("Bırakma..."), 0); }
      return;
    }
    if (A.mod !== "yuru") return; const x = A.kam + px / m.s; const e = A.esya.find(z => !z.ac && Math.abs(z.x - x) < 34); A.hedef = e ? e.x : x; A.git = e || null; if (e && Math.abs(A.x - e.x) < 40) ac(e);
  };
  const birak = () => { A.bas2 = false; const K = A.an; if (A.mod === "an" && K && K.tur === "nefes" && K.tut && !K.bit) { const u = performance.now() - K.t0 - K.gel; if (u < K.sur) { K.bit = 1; de(""); nefesBit(0); } else { K.bit = 1; de(""); nefesBit(u - K.sur < 650 ? 2 : 1); } } };
  const nefesBit = p => { const K = A.an, now = performance.now(); K.vur = { at: now, p }; if (p === 0) { sound("nareke"); vurgu(_t("Seni duydu!"), true); if (yara()) return; } else if (p === 2) { A.kritik++; vurgu(_t("Kritik!")); sfx("yuksel"); A.flas = 0.5; } else sound("nefes"); K.puan.push(p); setTimeout(anBit, 800); };
  cv.addEventListener("pointerdown", e => { A.bas2 = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* yok */ } dok(e.offsetX, e.offsetY); }); cv.addEventListener("pointermove", e => { if (A.bas2 && A.mod === "yuru" && !A.git) A.hedef = A.kam + e.offsetX / olcu().s; }); for (const k of ["pointerup", "pointercancel"]) cv.addEventListener(k, birak);
  kok.querySelector(".gl-x").onclick = () => bit(null);
  me.tus = e => { if (e.target.closest && e.target.closest(".gl-p, .gl-x") && e.key !== "Escape") return; if (e.key === "Escape") bit(null); else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { A.git = null; if (A.mod === "yuru") A.hedef = A.x + (e.key === "ArrowRight" ? 160 : -160); } else if (e.key === " " || e.key === "Enter") { if (!e.repeat) { const m = olcu(), K = A.an, z = A.esya.find(q => !q.ac && Math.abs(q.x - A.x) < 60); if (K && K.tur === "goz") dok(K.yer[0] * m.w, K.yer[1] * m.h); else if (K) dok(m.w / 2, m.h / 2); else if (z) ac(z); } } else return; e.preventDefault(); e.stopPropagation(); };
  me.birak = e => { if (e.key === " " || e.key === "Enter") birak(); else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && A.mod === "yuru") A.hedef = null; }; addEventListener("keydown", me.tus, true); addEventListener("keyup", me.birak, true);
  // ---------- akış
  const ilerle = (dt, now) => {
    for (const e of A.esya) if (e.ac) e.k = k01((now - e.ac) / 520); for (const p of A.par) p.t += dt; A.par = A.par.filter(p => p.t < 0.8); A.sars = Math.max(0, A.sars - dt * 2.2); A.flas = Math.max(0, A.flas - dt * 2.4); if ((A.sim -= dt) < 0) { A.sim = son4 ? 2.4 + Math.random() * 3 : 6 + Math.random() * 7; if (n !== 1 && n !== 3) { A.simsek = now; if (son4) sound("gok"); } }
    if (A.mod === "yuru") {
      if (A.hedef != null) { const f = A.hedef - A.x, d = Math.sign(f), hz = Math.abs(f) > 90 ? 150 : 84; if (Math.abs(f) < 5) { A.hedef = null; A.hiz = 0; if (A.git) ac(A.git); A.git = null; } else { A.dir = d; A.hiz = lerp(A.hiz, hz, k01(dt * 8)); A.x = Math.max(30, Math.min(uz - 20, A.x + d * A.hiz * dt)); A.adim += A.hiz * dt; if (A.adim > 44) { A.adim = 0; sound("step", n === 2 ? "bahce" : "tas"); } } } else A.hiz = 0;
      A.mum = Math.max(0, A.mum - dt / 70); if (A.mum <= 0) { de(_t("Mum bitti! Karanlık üstüne geldi.")); A.mum = 0.55; if (yara()) return; }
      const a = an.find(q => !q.ok && A.x >= q.x); if (a) basla(a);
      if (!son4 && A.x > uz - 60) { if (A.ipucu) { A.mod = "dur"; sound("kapi"); setTimeout(() => bit({ ipucu: n, kritik: A.kritik, kalp: A.kalp }), 700); A.cik = now; } else if (now - A.son > 3000) { A.son = now; de(_t("İpucu geride kaldı. Işıldayan eşyalara bak.")); } }
    } else if (A.mod === "an" && A.an && !A.an.bit) { const K = A.an;
      if (K.tur === "savus" && now > K.tur0 + sure() * 1.02) tur(0); else if (K.tur === "goz" && now > K.tur0 + 1500 - n * 90) tur(0);
      else if (K.tur === "nefes") { const u = now - K.t0; if (!K.tut && u > K.gel) { K.bit = 1; de(""); nefesBit(0); } else if (K.tut && u > K.gel + K.sur && !K.de) { K.de = 1; de(_t("Şimdi bırak!"), 0); } else if (K.tut && u > K.gel + K.sur + 1700) { K.bit = 1; de(""); nefesBit(1); } if (Math.floor(u / 560) !== K.kp) { K.kp = Math.floor(u / 560); sound("kalp"); } }
    }
    const m = olcu(), hd = Math.max(-10, Math.min(uz + 30 - m.gen, A.x - m.gen * (A.dir > 0 ? 0.38 : 0.62))); A.kam = lerp(A.kam, hd, k01(dt * 3.2)); kok.querySelector(".gl-m i").style.width = A.mum * 100 + "%";
  };
  const ciz = (now, dt) => {
    const m = olcu(), q = Math.min(2, window.devicePixelRatio || 1), W = Math.round(m.w * q), HH = Math.round(m.h * q); if (cv.width !== W || cv.height !== HH) { cv.width = W; cv.height = HH; kr.width = Math.max(1, W >> 2); kr.height = Math.max(1, HH >> 2); }
    const c = cv.getContext("2d"), t = now / 1000, K = A.an, L = [], ks = A.sars * 7; c.setTransform(q, 0, 0, q, 0, 0); c.save(); if (ks > 0) c.translate(Math.sin(now * 0.09) * ks, Math.cos(now * 0.11) * ks); c.translate(0, m.oy); c.scale(m.s, m.s);
    const zum = K ? 1 + 0.16 * yum((now - K.t0) / 500) : A.maske ? 1.16 : 1; const px = A.x - A.kam; if (zum > 1) { c.translate(px, 130); c.scale(zum, zum); c.translate(-px, -130); } c.translate(-A.kam, 0); const a = A.kam - 40, b = A.kam + m.gen + 40; YERLER[n](c, a, b, t, L, A.kam);
    // çıkış kapısı
    if (!son4) { kemer(c, "#120c18", uz - 24, YER - 14, 24, 104); kemer(c, A.ipucu ? "#e8b45a" : "#3a2030", uz - 24, YER - 14, 19, 94); if (A.ipucu) L.push([uz - 24, 120, 70, 0.9]); else for (const y of [96, 130]) kut(c, "#6a5a3a", uz - 43, y, 38, 4); }
    for (const e of A.esya) esyaCiz(c, e, t, n);
    // uzakta geçen gölge: her an öncesinde bir belirti
    const sonraki = an.find(z => !z.ok); if (sonraki && !K && A.mod === "yuru") { const f = sonraki.x - A.x; if (f > 40 && f < 230) { const u = k01((230 - f) / 190); golgeCiz(c, sonraki.x + 120 + Math.sin(t) * 6, YER - 16, 84, { t, dir: -1, a: 0.85 * Math.sin(u * Math.PI), hancer: 0 }); } }
    const yuru = A.hiz > 10; person(c, A.x, YER, 88, { ...ME, robe: "#2f5a4a", ...(kaftan() || {}), t: yuru ? t * (A.hiz > 110 ? 1.5 : 1) : t, act: yuru ? "walk" : A.mod === "an" && K && K.tur === "nefes" && K.tut ? "bend" : "stand", run: A.hiz > 110, dir: A.dir, armTo: K && K.tur === "nefes" && K.tut ? undefined : [0.2, -0.56] }); const mx = A.x + A.dir * 18, my = YER - 52;
    if (A.korku) { const u = (now - A.korku.at) / 1000; if (u > 2.4) A.korku = null; else for (let i = 0; i < 12; i++) yarasa(c, A.korku.x + (rnd(i) - 0.5) * 300 * u, 130 - u * (60 + rnd(i + 3) * 120) + Math.sin(u * 9 + i) * 8, 7 + rnd(i + 6) * 9 + u * 6, t + i); }
    c.restore();
    // karanlık: küçük tuvalde delinir, sonra üstüne serilir
    const d = kr.getContext("2d"), k4 = kr.width / m.w, sm = A.simsek ? (now - A.simsek) / 1000 : 9, isk = sm < 0.5 ? (sm < 0.08 || (sm > 0.16 && sm < 0.3) ? 1 : 0.3) * (1 - sm) : 0, koyu = (n === 2 ? 0.84 : son4 ? 0.74 : n === 3 ? 0.86 : 0.9) - isk * 0.55; d.setTransform(1, 0, 0, 1, 0, 0); d.globalCompositeOperation = "source-over"; d.clearRect(0, 0, kr.width, kr.height); d.fillStyle = `rgba(5,4,16,${K && K.tur === "goz" ? 0.97 : koyu})`; d.fillRect(0, 0, kr.width, kr.height); d.globalCompositeOperation = "destination-out";
    const del = (X, Y, r, al) => { const gx = d.createRadialGradient(X * k4, Y * k4, 0, X * k4, Y * k4, r * k4); gx.addColorStop(0, `rgba(0,0,0,${al})`); gx.addColorStop(0.45, `rgba(0,0,0,${al * 0.75})`); gx.addColorStop(1, "rgba(0,0,0,0)"); d.fillStyle = gx; d.fillRect((X - r) * k4, (Y - r) * k4, r * 2 * k4, r * 2 * k4); }, sx = x => (x - A.kam) * m.s, sy = y => m.oy + y * m.s;
    const tit = az ? 1 : 0.95 + 0.05 * Math.sin(t * 11) * Math.sin(t * 5.3), mr = (58 + 62 * A.mum) * tit * (K ? (K.tur === "savus" ? 1.35 : 0.5) : 1) * (A.maske ? 1.6 : 1); if (!(K && K.tur === "nefes" && K.tut)) del(sx(mx), sy(my), mr * m.s, 1); if (!(K && K.tur === "goz")) for (const [x, y, r, al] of L) del(sx(x), sy(y), r * m.s, al * 0.8); c.drawImage(kr, 0, 0, m.w, m.h);
    // ışıklı şeyler
    c.save(); c.translate(0, m.oy); c.scale(m.s, m.s); if (zum > 1) { c.translate(px, 130); c.scale(zum, zum); c.translate(-px, -130); } c.translate(-A.kam, 0);
    if (!(K && K.tur === "nefes" && K.tut)) { const gx = c.createRadialGradient(mx, my - 6, 0, mx, my - 6, 44); gx.addColorStop(0, "rgba(255,190,90,.5)"); gx.addColorStop(1, "rgba(255,140,40,0)"); c.fillStyle = gx; c.fillRect(mx - 44, my - 50, 88, 88); kut(c, "#f2e6c8", mx - 2, my - 4, 4, 5 + 7 * A.mum); kut(c, "#c9973c", mx - 5, my + 3 + 7 * A.mum - 4, 10, 3); oval(c, "#ff9a30", mx - A.dir * A.hiz * 0.02, my - 9, 2.6, 5.4 + Math.sin(t * 13) * 0.7, -A.dir * A.hiz * 0.003); oval(c, "#fff0b0", mx, my - 7.4, 1.4, 3); }
    for (const e of A.esya) if (!e.ac) { const y = Math.abs(e.x - A.x) < 130 ? 1 : 0.4, p = (t * 0.7 + e.x) % 1; c.strokeStyle = `rgba(255,232,170,${0.8 * (1 - p) * y})`; c.lineWidth = 1.5; c.beginPath(); c.arc(e.x, YER - 34, 5 + p * 17, 0, TAU); c.stroke(); oval(c, `rgba(255,240,196,${y})`, e.x, YER - 34, 2.6, 2.6); }
    if (n === 2) for (let i = 0; i < 9; i++) { const x = A.kam + ((i * 137 + t * (8 + i % 3 * 5)) % (m.gen + 260)) - 130; oval(c, "rgba(176,192,220,.13)", x, YER - 14 + (i % 3) * 16, 90, 18); }
    if (A.ipucu && !son4 && A.mod === "yuru") { const x = Math.min(uz - 24, A.kam + m.gen - 26), y = 60 + Math.sin(t * 4) * 3; yol(c, "rgba(255,226,140,.95)", [[x - 7, y - 8], [x + 8, y], [x - 7, y + 8]]); }
    c.restore();
    if (K) anCiz(c, m, K, now, t); if (A.maske) maskeCiz(c, m, now, t);
    for (const p of A.par) { const r = p.v * p.t * Math.min(m.w, m.h), X = m.w * p.x + Math.cos(p.a) * r, Y = m.h * p.y + Math.sin(p.a) * r + p.t * p.t * 160; cizgi(c, `rgba(255,220,120,${1 - p.t / 0.8})`, 3, [[X, Y], [X - Math.cos(p.a) * 16, Y - Math.sin(p.a) * 16]]); }
    if (A.kan && now - A.kan < 900) { const gx = c.createRadialGradient(m.w / 2, m.h / 2, Math.min(m.w, m.h) * 0.25, m.w / 2, m.h / 2, Math.max(m.w, m.h) * 0.62); gx.addColorStop(0, "rgba(160,0,10,0)"); gx.addColorStop(1, `rgba(170,0,14,${0.85 * (1 - (now - A.kan) / 900)})`); c.fillStyle = gx; c.fillRect(0, 0, m.w, m.h); }
    if (A.flas > 0 && !az) kut(c, `rgba(255,248,226,${A.flas * 0.55})`, 0, 0, m.w, m.h); if (isk > 0.2 && !az && son4) { cizgi(c, `rgba(230,236,255,${isk})`, 3, [[m.w * 0.72, -4], [m.w * 0.68, m.h * 0.14], [m.w * 0.71, m.h * 0.18], [m.w * 0.64, m.h * 0.36]]); }
    const kb = K || A.maske ? yum((now - (K ? K.t0 : A.maske.at)) / 300) * m.h * 0.075 : 0; if (kb) { kut(c, "#000", 0, 0, m.w, kb); kut(c, "#000", 0, m.h - kb, m.w, kb); }
    const gi = 1 - yum((now - A.bas) / 900), ck = A.cik ? yum((now - A.cik) / 650) : 0; if (gi > 0 || ck) kut(c, `rgba(0,0,0,${Math.max(gi, ck)})`, 0, 0, m.w, m.h);
  };
  const anCiz = (c, m, K, now, t) => {
    const u = now - K.t0, gir = yum(u / 420), z = Math.min(m.w, m.h), cx = m.w / 2, cy = m.h * 0.45, B = Math.min(m.h, m.w * 1.25), tb = f => m.h / 2 + B * (f - 0.5);
    if (K.tur === "savus") { const k = k01((now - K.tur0) / sure()), vr = K.vur && now - K.vur.at < 420 ? 1 - (now - K.vur.at) / 420 : 0; c.save(); c.globalAlpha = gir * (K.bit ? k01(1 - (now - K.bit) / 600) : 1); golgeCiz(c, m.w * (0.86 - 0.1 * gir) - k * z * 0.12 + vr * z * 0.2, tb(1.08), B * 0.98, { t, dir: -1, hamle: Math.max(0, k * 1.1 - vr) }); c.restore();
      if (!K.bit && now > K.tur0) { const R0 = z * 0.3, r = R0 * (0.12 + (1 - k)), hd = R0 * 0.42; c.lineWidth = z * 0.045; c.strokeStyle = "rgba(255,206,90,.3)"; c.beginPath(); c.arc(cx, cy, hd, 0, TAU); c.stroke(); c.lineWidth = 3; c.strokeStyle = "#ffd873"; c.beginPath(); c.arc(cx, cy, hd, 0, TAU); c.stroke(); c.lineWidth = 6; c.strokeStyle = Math.abs(r - hd) < R0 * 0.09 ? "#fffbe0" : "#e8424c"; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); } }
    else if (K.tur === "goz") { if (!K.bit && now > K.tur0) { const [x, y] = K.yer, X = x * m.w, Y = y * m.h, k = yum((now - K.tur0) / 180), s = z * 0.05, kp = (now % 1900) < 90 ? 0.1 : 1; for (const d of [-1, 1]) { const gx = c.createRadialGradient(X + d * s * 1.3, Y, 0, X + d * s * 1.3, Y, s * 2); gx.addColorStop(0, `rgba(255,170,50,${0.75 * k})`); gx.addColorStop(1, "rgba(255,80,10,0)"); c.fillStyle = gx; c.fillRect(X + d * s * 1.3 - s * 2, Y - s * 2, s * 4, s * 4); oval(c, "#ffe48a", X + d * s * 1.3, Y, s * 0.62, s * 0.36 * k * kp, d * 0.25); oval(c, "#2a0804", X + d * s * 1.3, Y, s * 0.13, s * 0.33 * k * kp); } }
      if (K.vur && now - K.vur.at < 460) { const v = (now - K.vur.at) / 460; c.save(); c.globalAlpha = 1 - v; golgeCiz(c, m.w * (0.5 + v * 0.2), tb(1.06), B * (0.95 + v * 0.1), { t, dir: K.vur.p ? 1 : -1, hamle: K.vur.p ? 0 : 1 }); c.restore(); } }
    else { const g0 = (u - K.gel * 0.45) / (K.sur + K.gel * 0.55), x = lerp(1.25, -0.25, g0); golgeCiz(c, m.w * x, tb(1.06) + Math.sin(t * 5) * 4, B * 0.95, { t, dir: -1, hancer: 0, hamle: K.vur && K.vur.p === 0 ? 1 : 0 }); const f = K.tut ? k01((u - K.gel) / K.sur) : 0, R = z * 0.09, X = m.w * 0.5, Y = m.h * 0.68, nb = 1 + Math.sin(t * 11) * 0.05; if (!K.bit) { oval(c, "rgba(8,4,16,.75)", X, Y, R * 1.3, R * 1.3); c.lineWidth = 6; c.strokeStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(X, Y, R * 1.15, 0, TAU); c.stroke(); c.strokeStyle = f >= 1 ? "#8af0a0" : "#ffd873"; c.beginPath(); c.arc(X, Y, R * 1.15, -Math.PI / 2, -Math.PI / 2 + f * TAU); c.stroke(); oval(c, K.tut ? (f >= 1 ? "#5ac878" : "#d8323c") : "#6a2430", X, Y, R * 0.72 * nb, R * 0.72 * nb); if (!K.tut) { c.strokeStyle = `rgba(255,230,170,${1 - (t * 1.4 % 1)})`; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, R * (0.8 + (t * 1.4 % 1) * 1.1), 0, TAU); c.stroke(); } } }
  };
  const maskeCiz = (c, m, now, t) => { const u = (now - A.maske.at) / 1000, d = A.maske.dogru, B = Math.min(m.h, m.w * 1.25), tb = f => m.h / 2 + B * (f - 0.5); c.save(); c.globalAlpha = yum(u / 0.5); kut(c, "rgba(6,4,16,.72)", 0, 0, m.w, m.h); if (d && u > 1.35) { const v = yum((u - 1.35) / 0.5); isikHale(c, m.w / 2, m.h * 0.5, m.h * 0.7, v); const dik = m.h > m.w * 1.3; drawTalker(c, m.w / 2, dik ? m.h * 0.95 : tb(1.04), B * (dik ? 1.24 : 1.02), "sen", { look: ZANLI[g.kim].look, expr: "saskin", t, seed: 3 }); } else golgeCiz(c, m.w / 2 + (d ? 0 : Math.max(0, u - 1.7) ** 2 * m.w * 0.5), tb(1.06), B * 0.98, { t, dus: d && u > 0.8 ? (u - 0.8) * 1.7 : 0, a: d ? 1 : k01(3.6 - u) }); c.restore(); };
  const isikHale = (c, x, y, r, al) => { const gx = c.createRadialGradient(x, y, 0, x, y, r); gx.addColorStop(0, `rgba(255,214,130,${0.55 * al})`); gx.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = gx; c.fillRect(x - r, y - r, r * 2, r * 2); };
  let onc = performance.now(); const dongu = now => { if (cur !== me) return; requestAnimationFrame(dongu); if (now < A.don) return; const dt = Math.min(0.05, Math.max(0, (now - onc) / 1000)); onc = now; ilerle(dt, now); if (cur === me) ciz(now, dt); };
  kalpYaz(); requestAnimationFrame(dongu); sound("toll"); setTimeout(() => { if (cur === me) de(N.bas(), 2.8); }, 500); cv.focus(); return new Promise(r => { ver = r; });
}
// ---------- zanlılar tahtası: seçilen kişi kuleye götürülür. → 0–4 | null
function tahta(g) {
  if (!document.getElementById("gl-css")) { const s = document.createElement("style"); s.id = "gl-css"; s.textContent = CSS; document.head.appendChild(s); }
  golgeKapat(); const kok = document.createElement("div"); kok.id = "gl"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Gölge kim?"));
  kok.innerHTML = `<div class="gl-p"><div class="gl-t"><h2>${esc(_t("Gölge kim?"))}</h2><div class="gl-i">${IPUCU.map((I, i) => g.ip.includes(i) ? `<span>${esc(I.k[ZANLI[g.kim].v[i]]())}</span>` : `<span class="yok">?</span>`).join("")}</div><div class="gl-z">${ZANLI.map((z, i) => `<button type="button" data-i="${i}" class="${g.yan.includes(i) ? "eski" : ""}"${g.yan.includes(i) ? " disabled" : ""}><canvas width="260" height="260"></canvas><b>${esc(z.ad)}</b><small>${esc(z.is())}</small><span>${z.v.map((v, k) => `<i>${esc(IPUCU[k].k[v]())}</i>`).join("")}</span></button>`).join("")}</div></div></div><button type="button" class="gl-x" aria-label="${esc(_t("Vazgeç"))}">✕</button>`;
  document.body.appendChild(kok); sound("dron", 3);
  return new Promise(ver => {
    const me = cur = { kok, ses: 0, birak: () => {}, tus: e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); bit(null); } } }, bit = v => { if (cur !== me) return; golgeKapat(); ver(v); }; window.__gl = me; me.bitir = bit; addEventListener("keydown", me.tus, true); addEventListener("keyup", me.birak, true);
    kok.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return; sound("click"); bit(b.dataset.i == null ? null : +b.dataset.i); };
    const L = [...kok.querySelectorAll(".gl-z canvas")], d = now => { if (cur !== me) return; requestAnimationFrame(d); L.forEach((cv, i) => { const c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); kut(c, grd(c, 0, 260, "#3a3058", "#140e24"), 0, 0, 260, 260); drawTalker(c, 130, 318, 330, "sen", { look: ZANLI[i].look, expr: "supheli", t: now / 1000, seed: i * 2.3 }); }); }; requestAnimationFrame(d);
  });
}
// ============================================================ hikâyeye bağ
// Geceyi oynatır ve sonucu işler. → anlatım metni | null
export async function golgeGece() {
  const g = kur(); let sec = -1; if (g.n >= 4) { sec = await tahta(g); if (sec == null) return null; }
  const r = await golgeAc(sec); if (!r) return null; const m = mod(); g.son = m < 300 ? dayIndex() - 1 : dayIndex(); addFatigue(2, 3); addCounter("golge_kritik", r.kritik); growTrait("cesaret", 0.4 + r.kritik * 0.25); let s;
  if (r.dustu) s = _t("Gözünü açtığında yatağındasın. Seni kim taşıdı?\n\nGölge hâlâ dışarıda. Yarın gece yine dene.");
  else if (r.ipucu != null) { g.n++; growTrait("gozlem", 0.8); journal(IPUCU[r.ipucu].s[ZANLI[g.kim].v[r.ipucu]](), "gozlem", ["sir", "gece"]); s = (r.kritik >= 3 ? _t("Gölge seni ilk kez ciddiye aldı.") : _t("Odana sessizce döndün.")) + "\n\n" + (g.n >= 4 ? _t("Dört ipucun var. Yarın gece onu kulede bekleyeceksin.") : _t`${4 - g.n} ipucu daha gerek.`); }
  else if (r.dogru) s = await yakala(g, r); else { g.yan.push(sec); s = _t`${ZANLI[sec].ad} bütün gece yatağındaymış. Gölge güldü ve karanlığa atladı.` + "\n\n" + _t("Yarın gece bir daha düşün."); }
  save(); return s;
}
function yakala(g, r) {
  const z = ZANLI[g.kim]; g.bitti = g.son; addCounter("golge_bitti"); growTrait("gozlem", 3); growTrait("cesaret", 3); journal(_t`Gölgenin maskesini düşürdün: ${z.ad}. Süleyman'ın kayıp mührünü arıyormuş.`, "dogrulanmis", ["sir", "gece"]);
  return new Promise(ver => callout({ key: "golge_son", kind: "gold", kicker: _t("Gölge yakalandı"), title: z.ad + ", " + z.is(), text: _t("Duvarda dedenin kayıp mührünü buldun. Ne yapacaksın?"), art: muhurCiz, buttons: [
    { text: fatherAway() ? _t("Annene ver") : _t("Babana ver"), main: true, fn: () => { const k = fatherAway() ? "anne" : "baba"; changeRel(k, "guven", 10); changeRel(k, "saygi", 6); ver(_t("Mühür avucunda soğuktu. Uzattığında bir an kimse konuşmadı.\n\nArtık sana başka türlü bakıyorlar.")); } },
    { text: _t("Kendine sakla"), fn: () => { growTrait("siyasi", 4); addCounter("muhur"); ver(_t("Mührü kaftanının içine diktin.\n\nBir gün lazım olacak.")); } },
    { text: _t("Bekçilere ödül yap"), fn: () => { growTrait("sosyal", 4); earn(200, _t("Gölgenin kesesi")); ver(_t("Gölgenin kesesini bekçilerle paylaştın.\n\nGeceleri artık senin adını söylüyorlar.")); } },
  ] }));
}
function muhurCiz(c, w, h, t) { kut(c, grd(c, 0, h, "#1c1630", "#0a0612"), 0, 0, w, h); const x = w / 2, y = h / 2, g = c.createRadialGradient(x, y, 0, x, y, 190); g.addColorStop(0, "rgba(255,206,110,.6)"); g.addColorStop(1, "rgba(255,160,50,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.2; yol(c, "rgba(255,220,140,.1)", [[x, y], [x + Math.cos(a) * 340, y + Math.sin(a) * 340], [x + Math.cos(a + 0.12) * 340, y + Math.sin(a + 0.12) * 340]]); } c.lineWidth = 17; c.strokeStyle = "#a8782a"; c.beginPath(); c.ellipse(x, y + 52, 52, 54, 0, 0, TAU); c.stroke(); c.lineWidth = 8; c.strokeStyle = "#f2d27a"; c.beginPath(); c.ellipse(x - 2, y + 50, 52, 54, 0, 2.4, 5); c.stroke(); oval(c, "#8a5f1e", x, y - 14, 58, 42); oval(c, "#2f7a5a", x, y - 17, 48, 33); oval(c, "rgba(190,255,220,.35)", x - 16, y - 28, 17, 8, -0.4); cizgi(c, "#f2e2a8", 3, [[x - 26, y - 4], [x - 26, y - 30], [x - 12, y - 6], [x - 4, y - 32], [x + 6, y - 6], [x + 16, y - 28], [x + 27, y - 4]]); cizgi(c, "#f2e2a8", 3, [[x - 32, y - 4], [x + 33, y - 4]]); }
// Yatağa giderken: tıkırtı. → true: gece oynandı ya da uyumayı seçti; false: gölge yok
export function golgeYatak() {
  if (!golgeVar() || calloutOpen()) return Promise.resolve(); const g = G(), n = g && !g.bitti ? Math.min(4, g.n) : 0;
  return new Promise(ver => callout({ key: "golge", kind: "call", kicker: _t("Gece"), title: n === 4 ? _t("Kulede ışık var") : _t("Kapının dışında biri var"), art: kapiCiz, sound: false, buttons: [
    { text: _t("Mumunu al, çık"), main: true, fn: async () => { const s = await golgeGece(); if (s) { hooks.toast(s.replace(/\n+/g, " "), 6500, "note"); } ver(); } }, { text: _t("Uyu"), fn: () => ver() }] }));
}
function kapiCiz(c, w, h, t) { kut(c, grd(c, 0, h, "#1a1630", "#07050e"), 0, 0, w, h); kut(c, "#2c2444", 0, h - 46, w, 46); kut(c, "#3a2418", w / 2 - 74, 26, 148, h - 60); kut(c, "#1c0e08", w / 2 - 64, 36, 128, h - 70); const k = 0.35 + 0.25 * Math.sin(t * 0.8); kut(c, "#0a0610", w / 2 - 64, 36, 128 * k, h - 70); c.save(); c.beginPath(); c.rect(w / 2 - 64, 36, 128 * k, h - 70); c.clip(); golgeCiz(c, w / 2 - 30, h - 26, 236, { t, hancer: 0 }); c.restore(); for (let i = 0; i < 3; i++) kut(c, "rgba(120,80,50,.4)", w / 2 - 64 + 128 * k + 6, 50 + i * 66, Math.max(0, 128 * (1 - k) - 12), 50); const g = c.createRadialGradient(120, h - 70, 4, 120, h - 70, 170); g.addColorStop(0, "rgba(255,180,80,.55)"); g.addColorStop(1, "rgba(255,140,40,0)"); c.fillStyle = g; c.fillRect(0, 0, 320, h); kut(c, "#efe2c0", 113, h - 72, 14, 40); oval(c, "#ff9a30", 120, h - 84, 6, 13 + Math.sin(t * 12) * 2); oval(c, "#fff0b0", 120, h - 80, 3, 7); }
sceneExtras.push((sc, yer) => {
  if (yer !== "oda" || !golgeVar()) return null; const g = G(), n = g && !g.bitti ? Math.min(4, g.n) : 0;
  return { text: "★ " + (n === 4 ? _t("Kuleye çık, gölgeyle yüzleş") : _t("Karanlıkta biri var: peşine düş")), fn: async () => { const s = await golgeGece(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Gece"), minutes: 30, kind: "sakin", mental: 0, physical: 0, traits: {} }); sc.after(s, r); } };
});
hooks.golgeAc = golgeGece; hooks.golgeYatak = golgeYatak;
export const GOLGE_TEST = { ZANLI, IPUCU, tahta, kur };
