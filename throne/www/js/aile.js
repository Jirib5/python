// Aile sayfası (1.86): solda yaşayan harem odası, sağda dokunduğun kişi. Kurallar harem.js ve kizlar.js'te.
import { zemin as zeminBas, seyrek } from "./katman.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, sayi } from "./util.js";
import { ensureHarem, kidName, kidLook, ageOf, sancakName, MASRAF, oyunBitti } from "./harem.js";
import { kiz, kizName } from "./kizlar.js";
import { scaledCost, PASHAS, PASHA_LOOK, EXTRA_LOOKS } from "./court.js";
import { karneHtml } from "./karne.js";
import { monthIdx } from "./realm.js";
import { drawTalker } from "./talker.js";
import { bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { evCiz, evSoz, evTut } from "./evan.js";
import { azHareket, k01, cik, yay, has } from "./canli.js";
import { disari, DIS_RENK, pencereden } from "./sahnehava.js";

const TAU = Math.PI * 2, W = 400, H = 300, U = { sec: "valide", soz: null, kalp: [], bas: {}, m: null, oyun: null, kedi: 0, ates: 0, lamba: 0, n: 0 };
const evde = (g, k) => k.g === "k" ? !k.wed : !k.sancak || k.sancak === "saray";
const canli = Hr => Hr.kids.filter(k => k.alive);
const bebek = (g, k) => ageOf(g, k) < 3;

// ---------- kişiler: tek liste, sahne de sağ taraf da bundan beslenir
function kisiler(g) {
  const Hr = ensureHarem(g), L = []; if (!Hr) return L;
  if (Hr.valide.alive) L.push({ id: "valide", ad: _t("Valide Nurbanu Sultan"), alt: _t`Annen · ${g.y - Hr.valide.born} yaşında`, sev: Hr.valide.sev, nuf: Hr.valide.nufuz, talker: "valide", look: PASHA_LOOK("valide") });
  if (Hr.haseki && Hr.haseki.alive) L.push({ id: "haseki", ad: _t`Haseki ${Hr.haseki.name}`, alt: _t("Eşin"), sev: Hr.haseki.sev, nuf: Hr.haseki.nufuz, talker: "haseki", look: EXTRA_LOOKS.haseki });
  for (const k of canli(Hr)) { const a = ageOf(g, k); L.push({ id: "c" + k.id, k, a, ad: kidName(k), alt: a < 1 ? _t("Daha bebek") : _t`${a} yaşında`, sev: k.sad, talker: "sen", look: kidLook(k, a), veliaht: Hr.veliaht === k.id }); }
  const K = kiz(g); if (K) L.push({ id: "aga", ad: kizName(K), alt: _t("Harem ağası"), sev: K.sad, nuf: K.nufuz, talker: "kizlaragasi", look: EXTRA_LOOKS.kizlaragasi });
  return L;
}
const YUZ = {};
function yuz(p) {
  const a = p.id + p.ad + (p.look ? p.look.age + "" + !!p.look.beard : ""); if (YUZ[a]) return YUZ[a];
  const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), q = x.createRadialGradient(64, 48, 4, 64, 64, 82); q.addColorStop(0, "#b8683a"); q.addColorStop(1, "#4a1220"); x.fillStyle = q; x.fillRect(0, 0, 128, 128);
  if (p.a != null && p.a < 3) bebekCiz(x, 64, 74, 92, 0, 0); else { const s = 222; drawTalker(x, 64, 72 + s * 0.605, s, p.talker, { t: 0.4, look: p.look, expr: "mutlu" }); }
  return (YUZ[a] = c.toDataURL("image/jpeg", 0.92));
}
const duygu = s => s >= 72 ? "mutlu" : s >= 45 ? "sakin" : s >= 28 ? "endiseli" : "ofkeli";

const SOZ = {
  valide: [[() => _t("Aslanım, yemeğini yedin mi?"), () => _t("Kütahya'daki lalelerini hatırlıyor musun?"), () => _t("Baban seni görse gurur duyardı.")], [() => _t("Artık anneni unuttun."), () => _t("Kapımı ne zamandır çalmıyorsun.")]],
  haseki: [[() => _t("Bu akşam bahçede yürüyelim mi?"), () => _t("Çocuklar seni sorup durdu."), () => _t("Sen gelince oda ısınıyor.")], [() => _t("Divan bizden kıymetli demek."), () => _t("Yastığın soğuk kaldı.")]],
  aga: [[() => _t("Kapılar bende, hünkârım."), () => _t("Duvarların kulağı benim."), () => _t("Gece üç kişi geçti. Üçünü de biliyorum.")], [() => _t("Ben bir şey duymadım, hünkârım."), () => _t("Kürküm de epey eskidi.")]],
  e: [[() => _t("Baba, bak kılıcım!"), () => _t("Beni de ata bindirir misin?"), () => _t("Ben de padişah olacağım!")], [() => _t("Yine mi divana gidiyorsun?"), () => _t("Benimle hiç oynamıyorsun.")]],
  k: [[() => _t("Baba, saklambaç oynayalım mı?"), () => _t("Kediye adını verdim!"), () => _t("Bana masal anlatır mısın?")], [() => _t("Yine mi divana gidiyorsun?"), () => _t("Benimle hiç oynamıyorsun.")]],
  b: [[() => _t("Aguu!"), () => _t("Ba… ba…")], [() => _t("Ingaa!")]],
  y: [[() => _t("Emrindeyim, baba."), () => _t("Bugün hocamı yendim."), () => _t("Bir gün beni sefere götür.")], [() => _t("Beni ne zaman göreceksin?"), () => _t("Kardeşimi benden çok seviyorsun.")]],
  s: [[() => _t("Sultan babacığım, hoş geldin."), () => _t("Yeni bir şiir yazdım."), () => _t("Bu kaftan sana çok yakışmış.")], [() => _t("Bizi unuttun sandım."), () => _t("Saraydan bir haber bekler dururum.")]],
};
function konus(p) {
  const L = SOZ[p.k ? p.a < 3 ? "b" : p.a < 12 ? p.k.g : p.k.g === "e" ? "y" : "s" : p.id], A = L[p.sev >= 42 ? 0 : 1];
  U.soz = { id: p.id, x: A[U.n++ % A.length](), t0: performance.now() }; U.soz.n = sozSure(U.soz.x); U.bas[p.id] = performance.now();
}

// ============================================================ sahne
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b, q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const dusey = (c, L, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => q.addColorStop(i / (L.length - 1), r)); return q; };

const PEN = x => c => { const w = 56, y0 = 12, y1 = 108; c.moveTo(x, y1); c.lineTo(x, y0 + 26); c.quadraticCurveTo(x + w * 0.1, y0 + 6, x + w / 2, y0 - 4); c.quadraticCurveTo(x + w * 0.9, y0 + 6, x + w, y0 + 26); c.lineTo(x + w, y1); };
let ARKA = null;
function arka(huz, bol, mv = "") {   // duvar, pencere, sedir: durağan, bir kez çizilir
  const key = (huz < 35 ? 0 : 1) + ":" + bol + mv, R = DIS_RENK[mv]; if (ARKA && ARKA.key === key) return ARKA;
  const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3);
  kut(c, dusey(c, huz < 35 ? ["#241a2c", "#3a2436"] : ["#5a1f2c", "#8a3a34"], 0, 190), 0, 0, W, 190);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 15; x++) { const X = x * 28 + (y % 2) * 14 - 4, Y = 14 + y * 24; c.globalAlpha = 0.16; oval(c, "#ffcf8a", X, Y, 3, 6); oval(c, "#ffcf8a", X, Y - 7, 1.6, 3); c.globalAlpha = 1; }
  // çini kuşağı
  kut(c, huz < 35 ? "#1f3a4c" : "#1f6a80", 0, 118, W, 46); for (let i = 0; i < 17; i++) { const x = i * 25 + 4; oval(c, "#f2ead6", x, 141, 10, 17); oval(c, "#1f6a80", x, 141, 8, 14.5); for (const k of [-1, 0, 1]) { c.save(); c.translate(x, 150); c.rotate(k * 0.55); oval(c, "#d8443a", 0, -13, 2.6, 6.5); c.restore(); } ciz(c, "#7cc0a0", 1.1, [[x, 155], [x, 143]]); }
  kut(c, "#e0b860", 0, 116, W, 2.4); kut(c, "#e0b860", 0, 162, W, 2.4);
  // iki yüksek pencere
  for (const x of [66, 226]) { const w = 56, y0 = 12, y1 = 108; const yolu = q => { c.beginPath(); c.moveTo(x - q, y1 + q); c.lineTo(x - q, y0 + 26); c.quadraticCurveTo(x + w * 0.1, y0 + 6 - q, x + w / 2, y0 - 4 - q); c.quadraticCurveTo(x + w * 0.9, y0 + 6 - q, x + w + q, y0 + 26); c.lineTo(x + w + q, y1 + q); c.closePath(); };
    yolu(5); c.fillStyle = "#e8c67a"; c.fill(); yolu(2.4); c.fillStyle = "#6a3418"; c.fill(); yolu(0); c.save(); c.clip(); kut(c, dusey(c, huz < 35 ? ["#1a2244", "#4a4a78"] : [R[0], R[1]], 8, 100), x, 0, w, 120); if (huz < 35 || mv !== "kis") oval(c, huz < 35 ? "#e8ecff" : "#fff6d0", x + 40, 34, 7, 7); oval(c, huz < 35 ? "#26304e" : R[2], x + 10, 104, 40, 14); oval(c, huz < 35 ? "#1c2640" : R[3], x + 52, 108, 34, 16); for (const k of [10, 22]) { c.fillStyle = huz < 35 ? "#101a2c" : R[4]; c.beginPath(); c.moveTo(x + k, 58 + k * 0.6); c.quadraticCurveTo(x + k + 7, 92, x + k, 104); c.quadraticCurveTo(x + k - 7, 92, x + k, 58 + k * 0.6); c.fill(); if (mv === "kis") for (const [a, b] of [[8, 1.6], [18, 2.2], [28, 2.6]]) oval(c, "#f6f9fb", x + k - 0.8, 58 + k * 0.6 + a, b, 1.9); } c.restore();
    c.lineWidth = 1.6; c.strokeStyle = "#e8c67a"; ciz(c, "#d8b060", 1.5, [[x + w / 2, 10], [x + w / 2, y1]]); ciz(c, "#d8b060", 1.5, [[x, 44], [x + w, 44]]); ciz(c, "#d8b060", 1.5, [[x, 76], [x + w, 76]]); }
  // zemin ve halı
  kut(c, dusey(c, ["#6a3a20", "#3c1c12"], 186, 300), 0, 186, W, 114);
  c.save(); c.beginPath(); c.moveTo(48, 214); c.lineTo(352, 214); c.lineTo(396, 300); c.lineTo(4, 300); c.closePath(); c.fillStyle = "#8e1f2a"; c.fill(); c.clip(); ciz(c, "#e8c67a", 3, [[58, 220], [342, 220], [386, 304]]); ciz(c, "#e8c67a", 3, [[58, 220], [14, 304]]); ciz(c, "#1f5a6a", 6, [[66, 227], [334, 227], [372, 304]]); ciz(c, "#1f5a6a", 6, [[66, 227], [28, 304]]); for (let i = 0; i < 9; i++) { oval(c, "#e8c67a", 80 + i * 30, 227, 4, 2); } oval(c, "#1f5a6a", 200, 282, 96, 26); oval(c, "#e8c67a", 200, 282, 90, 22); oval(c, "#a82a34", 200, 282, 84, 19); c.restore();
  return (ARKA = { key, cv });
}
function sedir(c) {   // büyüklerin önündeki minder: gövdeleri burada biter
  kutu(c, "rgba(20,4,8,.4)", 34, 216, 250, 8, 4); kutu(c, dusey(c, ["#b8323a", "#6e1420"], 180, 216), 34, 181, 250, 36, 7);
  for (let i = 0; i < 6; i++) { const x = 56 + i * 41; oval(c, "rgba(255,210,130,.55)", x, 199, 7, 10); oval(c, "#8e1f2a", x, 199, 4.4, 7); oval(c, "#ffd98a", x, 199, 1.6, 2.6); }
  kut(c, "#e8c67a", 34, 184, 250, 1.8); for (let i = 0; i < 42; i++) ciz(c, "#e8c67a", 1, [[37 + i * 5.9, 214], [37 + i * 5.9, 220]]);
}
function yastik(c, x, y, r, q = 0, w = 1) { c.save(); c.translate(x, y); c.rotate(q); kutu(c, r, -17 * w, -15, 34 * w, 30, 9); oval(c, "rgba(255,226,160,.6)", 0, 0, 7, 8); oval(c, r, 0, 0, 4.4, 5.4); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) oval(c, "#ffd98a", a * 16 * w, b * 14, 2.4, 2.4); c.restore(); }
function perde(c, sag, t, q) {   // q: kıpırdama
  const x = sag ? W : 0, d = sag ? -1 : 1, s = Math.sin(t * 1.1 + sag) * 1.5 + Math.sin(t * 19) * q * 4; c.save(); c.translate(x, 0); c.scale(d, 1);
  c.fillStyle = dusey(c, ["#2a7a68", "#134a44"], 0, 240); c.beginPath(); c.moveTo(-4, -4); c.lineTo(44, -4); c.quadraticCurveTo(48 + s, 70, 27, 122); c.quadraticCurveTo(38 + s * 2, 180, 40 + s * 2, 236); c.lineTo(-4, 236); c.closePath(); c.fill();
  for (const k of [9, 19, 30]) { c.strokeStyle = "rgba(4,30,30,.4)"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(k + 3, -4); c.quadraticCurveTo(k + 5 + s, 70, k * 0.7, 122); c.quadraticCurveTo(k + s, 180, k + s * 1.6, 234); c.stroke(); }
  kutu(c, "#e8c67a", -4, 118, 33, 8, 4); for (let i = 0; i < 7; i++) oval(c, "#e8c67a", 1 + i * 6 + s * 1.7, 236, 2.2, 3.4); c.restore();
}
function bebekCiz(c, x, y, s, t, u) {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100); oval(c, "#f4ecdc", 0, 26, 34, 40); ciz(c, "#c8404a", 5, [[-31, 22], [30, 40]]); ciz(c, "#c8404a", 5, [[31, 22], [-30, 40]]); oval(c, "#fff8ea", 0, -20, 31, 30); oval(c, "#f0c4a0", 0, -15, 24, 23); oval(c, "rgba(230,110,90,.4)", -13, -8, 6, 4); oval(c, "rgba(230,110,90,.4)", 13, -8, 6, 4);
  const uy = !u && Math.sin(t * 0.7) > -0.3; if (uy) for (const k of [-1, 1]) { c.strokeStyle = "#4a2a1a"; c.lineWidth = 2.4; c.beginPath(); c.arc(k * 9, -18, 4.4, 0.2, Math.PI - 0.2); c.stroke(); } else for (const k of [-1, 1]) { oval(c, "#3a2014", k * 9, -16, 3.6, 4.4); oval(c, "#fff", k * 9 + 1.2, -17.6, 1.3, 1.5); }
  oval(c, "#b8443c", 0, -4, u ? 5 : 2.6, u ? 4.6 : 1.8); oval(c, "#e8c67a", 0, -45, 4, 4); oval(c, "#2a8ac0", 0, -45, 2.4, 2.4); c.restore();
}
function besik(c, x, y, t, u) {
  const q = Math.sin(t * (u ? 5 : 1.6)) * (u ? 0.16 : 0.07); oval(c, "rgba(20,4,8,.35)", x, y + 2, 34, 5); c.save(); c.translate(x, y); c.rotate(q);
  ciz(c, "#8a5026", 4, [[-30, -4], [0, 1], [30, -4]]); bebekCiz(c, 0, -28, 38, t, u); c.fillStyle = dusey(c, ["#b8743a", "#7a4420"], -26, 0); c.beginPath(); c.moveTo(-32, -26); c.lineTo(32, -26); c.lineTo(25, -3); c.lineTo(-25, -3); c.closePath(); c.fill(); for (let i = -2; i < 3; i++) { oval(c, "#f0d090", i * 11, -15, 3, 5); oval(c, "#a85a2a", i * 11, -15, 1.5, 3); } ciz(c, "#e8c67a", 2, [[-32, -26], [32, -26]]); for (const k of [-1, 1]) { ciz(c, "#8a5026", 3.4, [[k * 30, -4], [k * 33, -44]]); oval(c, "#e8c67a", k * 33, -46, 3, 3); } c.restore();
}
function kedi(c, x, y, t, u) {
  const m = u < 1 ? Math.sin(t * 30) * 0.4 : 0; c.save(); c.translate(x + m, y); oval(c, "rgba(20,4,8,.3)", 0, 2, 24, 4); c.strokeStyle = "#e09a4a"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(18, -4); c.quadraticCurveTo(34, -4, 32 + Math.sin(t * 2) * 3, -18 - Math.sin(t * 2) * 3); c.stroke(); oval(c, "#e8a656", 2, -8, 19, 9.5); for (const k of [-4, 4, 12]) ciz(c, "#c47a30", 2, [[k, -17], [k + 2, -11]]); oval(c, "#f8e8cc", -4, -3, 12, 4);
  oval(c, "#e8a656", -15, -15, 9.5, 8.5); for (const k of [-1, 1]) { c.fillStyle = "#e8a656"; c.beginPath(); c.moveTo(-15 + k * 8.5, -17); c.lineTo(-15 + k * 8, -28); c.lineTo(-15 + k * 1.5, -22); c.fill(); if (u < 1) { c.strokeStyle = "#3a2010"; c.lineWidth = 1.3; c.beginPath(); c.arc(-15 + k * 4, -15, 2, Math.PI, TAU); c.stroke(); } else if (Math.sin(t * 0.5) > 0) { oval(c, "#4a8a3a", -15 + k * 4, -16, 1.9, 2.2); oval(c, "#101", -15 + k * 4, -16, 0.7, 2); } else ciz(c, "#3a2010", 1.2, [[-17 + k * 4, -15.500], [-13 + k * 4, -15.500]]); } oval(c, "#d0605a", -15, -12, 1.5, 1.1); c.restore();
}
function mangal(c, x, y, t, u) {
  const g = 0.7 + 0.3 * Math.sin(t * 5); oval(c, "rgba(20,4,8,.35)", x, y + 2, 24, 4); isik(c, x, y - 18, 52, "255,130,50", 0.3 * g + 0.4 * u); oval(c, "#d89a3a", x, y - 3, 15, 4); kutu(c, "#b8782a", x - 5, y - 16, 10, 14, 3); oval(c, "#e8b04a", x, y - 18, 23, 7); oval(c, "#3a1408", x, y - 20, 19, 4.6);
  for (let i = 0; i < 7; i++) oval(c, i % 2 ? "#ff8a3a" : "#e0401c", x - 13 + i * 4.4, y - 20 - has(i) * 2, 3, 2 + g * has(i + 4)); for (let i = 0; i < 6; i++) { const q = (t * (0.3 + u) + has(i)) % 1; oval(c, `rgba(255,200,110,${(1 - q) * (0.25 + u)})`, x + Math.sin(q * 7 + i) * 9, y - 22 - q * (26 + u * 40), 1.2, 1.2); }
}
function sandik(c, x, y, a, q) {   // a: kapak açıklığı
  c.save(); c.translate(x + Math.sin(performance.now() / 26) * q * 2, y); oval(c, "rgba(20,4,8,.4)", 0, 2, 30, 5); c.save(); c.translate(0, -27); c.scale(1, 1 - a * 1.6); kutu(c, "#9a5a2a", -28, -12, 56, 14, 6); ciz(c, "#e8c67a", 2, [[-26, 0], [26, 0]]); c.restore(); kutu(c, dusey(c, ["#8a4a20", "#5a2a12"], -26, 2), -28, -27, 56, 28, 3); for (const k of [-19, 19]) kut(c, "#e8c67a", k - 2, -27, 4, 28); kutu(c, "#e8c67a", -5, -28, 10, 11, 3); oval(c, "#3a1408", 0, -22, 1.7, 2.6); c.restore();
}
function kup(c, x, y, q) { c.save(); c.translate(x, y); c.rotate(Math.sin(performance.now() / 30) * q * 0.06); oval(c, "rgba(20,4,8,.4)", 0, 1, 20, 4); c.fillStyle = dusey(c, ["#3a8ab0", "#174a6a"], -58, 0); c.beginPath(); c.moveTo(-10, -56); c.bezierCurveTo(-34, -40, -26, -8, -11, 0); c.lineTo(11, 0); c.bezierCurveTo(26, -8, 34, -40, 10, -56); c.closePath(); c.fill(); for (let i = -1; i < 2; i++) { oval(c, "#f2ead6", i * 13, -29, 5, 9); oval(c, "#d8443a", i * 13, -29, 2.6, 6); } oval(c, "#e8c67a", 0, -57, 12, 3.4); oval(c, "#0c2434", 0, -57, 9, 2.2); c.restore(); }
function lamba(c, x, y, t, u, k) { const s = Math.sin(t * 1.2 + x) * (1.5 + u * 14); ciz(c, "#d8b060", 1.2, [[x, -4], [x + s, y - 13]]); isik(c, x + s, y, 34 + k * 14, "255,206,120", 0.32 + k * 0.12 + u * 0.3); c.save(); c.translate(x + s, y); c.fillStyle = "#e8b850"; c.beginPath(); c.moveTo(-3, -14); c.lineTo(3, -14); c.quadraticCurveTo(14, -2, 0, 12); c.quadraticCurveTo(-14, -2, -3, -14); c.fill(); for (const [a, b, r] of [[-5, -2, "#d8443a"], [0, -3, "#2a9a8a"], [5, -2, "#d8443a"], [0, 5, "#fff0b0"]]) oval(c, r, a, b, 2, 3); c.restore(); }
function cerceve(c, x, y, p, t) {   // uzaktaki çocuk: duvardaki resim
  oval(c, "#5a2a12", x + 1, y + 2, 17, 20); oval(c, "#e8c67a", x, y, 17, 20); c.save(); c.beginPath(); c.ellipse(x, y, 13.5, 16.5, 0, 0, TAU); c.clip(); kut(c, "#4a2a3a", x - 20, y - 22, 40, 44); drawTalker(c, x, y + 36, 60, p.talker, { t, look: p.look, expr: duygu(p.sev) }); c.restore();
}

const YER = [[22, 150, 30, 60], [378, 150, 30, 60], [48, 268, 30, 28], [352, 244, 24, 40], [246, 172, 24, 26]];   // saklanacak yerler: perde, perde, sandık, küp, yastık
export const aileOyun = () => !!U.oyun;
export function aileCiz(cv, c0, w, h, t, g, ac) {
  const Hr = ensureHarem(g), L = kisiler(g); if (!Hr) return; const now = performance.now(), hz = Hr.huzur, bol = ["az", "olagan", "bol"].indexOf(Hr.masraf), O = U.oyun; if (azHareket()) t = 1;
  if (!L.some(p => p.id === U.sec)) U.sec = (L[0] || {}).id;
  const s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = h - H * s, B = (U.m = { s, ox, oy, g, L: [] }).L, c = c0; c.save(); c.translate(ox, oy); c.scale(s, s);
  const mv = disari(g); zeminBas(c, arka(hz, bol, mv).cv, W, H); for (const x of [66, 226]) pencereden(c, t, mv, PEN(x), x, 6, 56, 104);
  const uz = L.filter(p => p.k && !evde(g, p.k)), ev = L.filter(p => p.k && evde(g, p.k)), kucuk = ev.filter(p => p.a < 3), cocuk = ev.filter(p => p.a >= 3);
  const duvar = [[176, 40], [304, 38], [176, 86], [304, 84], [340, 60], [140, 100], [204, 100]]; uz.slice(0, 7).forEach((p, i) => { cerceve(c, ...duvar[i], p, t); B.push([duvar[i][0], duvar[i][1], 18, 21, p.id]); });
  const lu = 1 - k01((now - U.lamba) / 2200); lamba(c, 40 + 10, 40, t, lu, bol); if (bol > 0) lamba(c, 350, 46, t, lu, bol); if (bol > 1) lamba(c, 200, 30, t, lu, bol);
  const kisi = (p, x, y, b, dir) => {
    const u = (now - (U.bas[p.id] || -9e9)) / 1000, konusur = U.soz && U.soz.id === p.id && now - U.soz.t0 < (U.soz.n || 2800) - 400, z = u < 0.35 ? Math.sin(u / 0.35 * Math.PI) * 5 : 0;
    if (p.id === U.sec && !O) { isik(c, x, y - b * 0.55, b * 0.62, "255,220,130", 0.34); }
    if (O && O.id === p.id) return;
    const yz = u < 2.4 ? p.sev >= 42 ? "mutlu" : "uzgun" : duygu(p.sev), ciz = (c, x_, y_) => drawTalker(c, x_, y_, b, p.talker, { t, seed: x, dir, look: p.look, talk: konusur ? 1 : 0, expr: yz });
    if (konusur) ciz(c, x, y - z); else seyrek(c, "al" + p.id, x, y - z, [b * 0.9, b * 1.4, b * 0.9, b * 0.12], [b, dir, yz, x].join() + JSON.stringify(p.look), c => ciz(c, 0, 0));
    B.push([x, y - b * 0.55, b * 0.3, b * 0.5, p.id]); if (p.veliaht) { c.save(); c.translate(x, y - b * 1.03 - 4 + Math.sin(t * 2)); c.fillStyle = "#ffd76a"; c.strokeStyle = "#8a4a10"; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, 5); c.lineTo(-10, -4); c.lineTo(-5, 0); c.lineTo(0, -7); c.lineTo(5, 0); c.lineTo(10, -4); c.lineTo(9, 5); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  };
  const bul = id => L.find(p => p.id === id), V = bul("valide"), S = bul("haseki"), A = bul("aga");
  if (A) { kisi(A, 322, 214, 126, -1); }
  const kip = i => O && O.yer === i && O.e === "ara" ? k01(Math.sin((now - O.t0) / 1000 * 2.1) * 2 - 1) : 0, yok = i => O && O.yan === i ? k01(1 - (now - O.yt) / 500) : 0, kal = i => Math.max(kip(i), yok(i));
  const gizli = (i, x, y, b, dir) => { if (!O || O.yer !== i) return; const p = bul(O.id); if (!p) return; const q = O.e === "ara" ? k01(Math.sin((now - O.t0) / 1000 * 1.05 - 0.6) * 3 - 2) * 0.55 : cik((now - O.et) / 350) * 1.25; if (q <= 0) return; drawTalker(c, x + dir * q * 22, y + (1 - k01(q)) * 14, b, p.talker, { t, look: p.look, dir, expr: O.e === "ara" ? "supheli" : "mutlu", talk: O.e === "ara" ? 0 : 1 }); };
  if (V) kisi(V, S ? 98 : 150, 200, 142, 1); gizli(4, 240, 190, 74, 1); if (S) kisi(S, 192, 200, 136, -1);
  sedir(c); yastik(c, 52, 172, "#2a7a68", -0.2); yastik(c, 262, 172, "#d08a2a", 0.15 + kal(4) * Math.sin(now / 30) * 0.14, 1.15);
  gizli(0, 24, 214, 92, 1); gizli(1, 376, 214, 92, -1); perde(c, 0, t, kal(0)); perde(c, 1, t, kal(1));
  // ağanın önündeki alçak parmaklık
  kutu(c, "#6a3418", 288, 196, 72, 26, 3); for (let i = 0; i < 6; i++) { const x = 296 + i * 11.4; oval(c, "#e8c67a", x, 209, 4, 8); oval(c, "#4a1e0e", x, 209, 2.6, 6); } kutu(c, "#a8642e", 285, 192, 78, 6, 3);
  gizli(3, 350, 226, 78, -1); kup(c, 354, 270, kal(3));
  if (!cocuk.length && !kucuk.length) { oval(c, "rgba(20,4,8,.35)", 200, 276, 40, 7); oval(c, "#d8a03c", 200, 262, 38, 10); oval(c, "#f0c860", 200, 259, 34, 8); oval(c, "#8a4a20", 200, 270, 12, 8); for (let i = 0; i < 7; i++) oval(c, ["#c83a2a", "#e8a83a", "#7a9a3a"][i % 3], 178 + i * 7.4, 254 - (i % 2) * 4, 5.4, 5.4); }
  // çocuklar önde: minderde
  const n = cocuk.length + kucuk.length, ar = Math.min(62, 236 / Math.max(1, n)), x0 = 204 - (n - 1) * ar / 2; let i = 0;
  for (const p of cocuk) { const x = x0 + i++ * ar, b = 74 + Math.min(14, p.a) * 1.6; kisi(p, x, 280, b, i % 2 ? 1 : -1); if (!(O && O.id === p.id)) { oval(c, "#1f6a60", x, 283, b * 0.3, 8); oval(c, "#2f8a78", x, 280, b * 0.3, 6); } else { oval(c, "#1f6a60", x, 283, 26, 8); oval(c, "#2f8a78", x, 280, 26, 6); } }
  for (const p of kucuk) { const x = x0 + i++ * ar, u = (now - (U.bas[p.id] || -9e9)) < 2400; if (p.id === U.sec) isik(c, x, 258, 44, "255,220,130", 0.34); besik(c, x, 286, t, u); B.push([x, 258, 30, 32, p.id]); }
  gizli(2, 48, 254, 74, 1); sandik(c, 48, 292, O && O.yer === 2 ? kip(2) * 0.25 + (O.e === "bul" ? 0.3 : 0) : 0, kal(2));
  if (n < 5) { kedi(c, 112, 294, t, (now - U.kedi) / 1800); mangal(c, 306, 292, t, 1 - k01((now - U.ates) / 1200)); }
  if (hz < 35) { c.fillStyle = "rgba(16,8,40,.3)"; c.fillRect(0, 0, W, H); }
  evCiz(c, now / 1000, g, !O);
  // kalpler ve söz
  U.kalp = U.kalp.filter(k => now - k.t < 1500); for (const k of U.kalp) { const u = (now - k.t) / 1500; if (u < 0) continue; const r = 4 + k.r * 4, x = k.x + Math.sin(u * 6 + k.r * 9) * 7, y = k.y - u * 62; c.globalAlpha = 1 - u * u; c.fillStyle = "#f0566a"; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 2, y - r * 0.4, x - r, y - r * 1.6, x, y - r * 0.5); c.bezierCurveTo(x + r, y - r * 1.6, x + r * 2, y - r * 0.4, x, y + r); c.fill(); c.globalAlpha = 1; }
  if (U.soz) { const b = B.find(q => q[4] === U.soz.id) || U.soz.yer, a = Math.min(yay((now - U.soz.t0) / 220), ((U.soz.n || 2800) - now + U.soz.t0) / 300); if (now - U.soz.t0 > (U.soz.n || 2800)) U.soz = null; else if (b) bubble(c, b[0], b[1] < 104 && b[3] < 24 ? b[1] + 50 : Math.max(34, b[1] - b[3] + 2), U.soz.x, k01(a), Math.max(11, 14 / s)); }
  evSoz(c, now / 1000); c.restore();
  if (O) oyunTik(now, g, ac);
  if (!cv.dataset.al) { cv.dataset.al = 1; cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(), M = U.m; if (M) dokun((e.clientX - r.left - M.ox) / M.s, (e.clientY - r.top - M.oy) / M.s, ac); }); }
}
function dokun(x, y, ac) {
  const now = performance.now(), O = U.oyun;
  if (O) { if (O.e !== "ara") return; let i = -1, en = 9; YER.forEach(([X, Y, a, b], q) => { const d = Math.max(Math.abs(x - X) / (a + 10), Math.abs(y - Y) / (b + 8)); if (d < 1 && d < en) { en = d; i = q; } }); if (i < 0) return;
    if (i === O.yer) { O.e = "bul"; O.et = now; O.n++; sound("altin"); sound("alkis"); U.soz = { id: "-", yer: [YER[i][0], YER[i][1] - 30, 0, 20], x: O.n % 2 ? _t("Buldun beni!") : _t("Yine mi!"), t0: now }; kalpler(YER[i][0], YER[i][1], 5); } else { O.yan = i; O.yt = now; O.k++; sound("wood2"); U.soz = { id: "-", yer: [YER[i][0], YER[i][1] - 30, 0, 20], x: _t("Burada yok…"), t0: now }; } return; }
  if (evTut(U.m.g, x, y, (i, h) => ac("al-an", (i ? 1 : 0) + ":" + (h ? 1 : 0)))) return;
  const b = U.m.L.slice().reverse().find(([X, Y, a, h]) => Math.abs(x - X) < a && Math.abs(y - Y) < h);
  if (b) return ac("al-sec", b[4]);
  if (Math.hypot(x - 108, y - 282) < 30) { U.kedi = now; sound("def"); return kalpler(100, 270, 3); }
  if (Math.hypot(x - 306, y - 272) < 30) { U.ates = now; return sound("ates"); }
  if (y < 74) { U.lamba = now; return sound("chime"); }
}
const kalpler = (x, y, n) => { const t = performance.now(); for (let i = 0; i < n; i++) U.kalp.push({ x: x + (Math.random() - 0.5) * 30, y, r: Math.random(), t: t + i * 90 }); };

// ---------- saklambaç: üç tur, perde kıpırdarsa çocuk oradadır
function oyunBas(g, id) { const now = performance.now(); U.oyun = { id, tur: 0, n: 0, k: 0, e: "say", et: now, yer: -1 }; U.soz = null; sound("def"); }
function oyunTik(now, g, ac) {
  const O = U.oyun, d = now - O.et;
  if (O.e === "say" && d > 1500) { let y; do y = Math.floor(Math.random() * 5); while (y === O.yer); O.yer = y; O.e = "ara"; O.t0 = now; sound("kos"); }
  else if (O.e === "ara" && now - O.t0 > 14000) { O.e = "bul"; O.et = now; U.soz = { id: "-", yer: [YER[O.yer][0], YER[O.yer][1] - 30, 0, 20], x: _t("Bulamadın, ben kazandım!"), t0: now }; }
  else if (O.e === "bul" && d > 1700) { if (++O.tur < 3) { O.e = "say"; O.et = now; } else { const id = O.id, n = O.n; U.oyun = null; const m = oyunBitti(g, +id.slice(1), n); U.bas[id] = now; ac("al-bitti", m); } }
}

// ============================================================ sağ taraf
const olc = (ic, ad, v, kotu) => `<div class="al-o${(kotu ? v >= 70 : v < 30) ? " kirik" : ""}" title="${esc(ad)}">${simgeSvg(ic)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i></div>`;
const dug = (hrm, ic, ad, o = {}) => `<button type="button" class="al-d${o.on ? " on" : ""}${o.ana ? " ana" : ""}" data-hrm="${hrm}"${o.kapali ? ` disabled title="${esc(o.kapali)}"` : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${o.c ? `<u>${sayi(o.c)}</u>` : o.kapali && o.not ? `<small>${esc(o.not)}</small>` : ""}</button>`;
export function aileSayfa(g) {
  const Hr = ensureHarem(g); if (!Hr) return ""; const L = kisiler(g), p = L.find(q => q.id === U.sec) || L[0], now = monthIdx(g), az = c => g.c.osm.gold < c;
  if (p) U.sec = p.id;
  const serit = L.length < 3 ? "" : `<div class="al-yz">${L.map(q => `<button type="button" class="${q === p ? "on" : ""}" data-rw="al-sec" data-arg="${q.id}" aria-label="${esc(q.ad)}"><img src="${yuz(q)}" alt=""></button>`).join("")}</div>`;
  let alt = "", yer = p ? p.alt : "", o = "", k = p && p.k;
  if (!p) return "";
  if (p.id === "aga") {
    const K = kiz(g), a = now - K.haber < 3, b = now - K.hed < 6, c = scaledCost(g, 4); o = olc("kalkan", _t("Sadakat"), K.sad) + olc("tac", _t("Nüfuz"), K.nufuz, 1); if (K.vakif) yer += " · " + _t("Haremeyn vakıfları onda");
    alt = dug("kizhaber:0", "kulak", _t("Haber al"), { ana: !a, kapali: a && _t("Ağa daha yeni haber getirdi."), not: _t`${3 - now + K.haber} ay sonra` }) + dug("kizhediye:0", "kaftan", _t("Kürk hediye et"), { c: b ? 0 : c, kapali: b ? _t("Ağaya yakın zamanda hediye verildi.") : az(c) && _t("Hazine yetmiyor."), not: _t`${6 - now + K.hed} ay sonra` });
  } else if (!k) {
    const z = Hr.done["z_" + p.id] === now; o = olc("hediye", _t("Gönlü"), p.sev) + olc("tac", _t("Nüfuz"), p.nuf); alt = dug("ziyaret:" + p.id, p.id === "valide" ? "sofra" : "lale", p.id === "valide" ? _t("Şerbet iç") : _t("Bahçede yürü"), { ana: !z, kapali: z && _t("Bu ay zaten ziyaret ettin."), not: _t("Gelecek ay") });
  } else {
    const a = p.a, uzak = k.sancak && !["saray", "isyan"].includes(k.sancak), nerde = k.g === "e" ? k.sancak ? sancakName(k.sancak) : a >= 7 ? _t("mektepte okuyor") : "" : k.wed ? PASHAS[k.wed] ? _t`${PASHAS[k.wed].short} Paşa'nın eşi` : _t("Kırım'da gelin") : ""; if (nerde) yer += " · " + nerde;
    if (k.g === "e" && a >= 5) o = olc("kitap", _t("İlim"), k.ilim) + olc("kilic", _t("Kılıç"), k.kilic) + olc("divan", _t("Siyaset"), k.siyaset); if (a >= 3) o += olc("hediye", _t("Gönlü"), k.sad); if (k.g === "e") o += karneHtml(g, k);
    if (a >= 3 && a < 13 && evde(g, k)) { const y = k.oyAt === now || !!U.oyun; alt += `<button type="button" class="al-d${y ? "" : " ana"}" data-rw="al-oyun" data-arg="${p.id}"${y ? " disabled" : ""}>${simgeSvg("goz")}<b>${esc(U.oyun ? _t("Kıpırdayan yere dokun!") : _t("Saklambaç oyna"))}</b>${y && !U.oyun ? `<small>${esc(_t("Gelecek ay"))}</small>` : ""}</button>`; }
    if (k.g === "e" && a >= 7 && a < 16) alt += `<div class="al-h"><em>${esc(_t("Hocası"))}</em>${[["alim", "kitap", _t("Müderris")], ["lala", "divan", _t("Lala")], ["talim", "kilic", _t("Talim ağası")]].map(([h, ic, n]) => dug(`hoca:${k.id}:${h}`, ic, n, { on: k.hoca === h })).join("")}</div>`;
    if (k.g === "e" && uzak) { const c = scaledCost(g, 3), y = k.nameAt != null && now - k.nameAt < 6; alt += dug("name:" + k.id, "mektup", _t("Hediye ve mektup"), { c: y ? 0 : c, kapali: y ? _t("Son nameden bu yana altı ay geçmedi.") : az(c) && _t("Hazine yetmiyor."), not: _t`${6 - now + (k.nameAt || 0)} ay sonra` }); }
    if (k.g === "e" && a >= 12 && !p.veliaht && k.sancak !== "isyan") alt += dug("veliaht:" + k.id, "tac", _t("Veliaht yap"));
    if (!alt && a < 3) alt = `<button type="button" class="al-d ana" data-rw="al-sec" data-arg="${p.id}">${simgeSvg("yatak")}<b>${esc(_t("Beşiği salla"))}</b></button>`;
  }
  const hz = Math.round(Hr.huzur);
  return `<div class="im al"><div class="im-l"><canvas id="al-cv" aria-label="${esc(_t("Harem odası"))}"></canvas></div><div class="im-r">${serit}
    <div class="al-k"><div class="al-b"><img src="${yuz(p)}" alt=""><div><b>${esc(p.ad)}</b><small>${esc(yer)}</small>${p.veliaht ? `<em>${simgeSvg("tac")}${esc(_t("Veliaht"))}</em>` : ""}</div></div><div class="al-os">${o}</div><div class="al-ds">${alt}</div></div>
    <div class="al-m"><div class="al-o${hz < 35 ? " kirik" : ""}">${simgeSvg("lale")}<span>${esc(_t("Haremin huzuru"))}</span><i style="--k:${hz}%"></i></div><div class="al-ms">${Object.keys(MASRAF).map((q, i) => dug("masraf:" + q, ["mum", "fener", "yildiz"][i], MASRAF[q][2], { on: Hr.masraf === q, c: scaledCost(g, MASRAF[q][0]) })).join("")}</div></div></div></div>`;
}
// dönen değer: sayfa yenilensin mi
export function aileIs(g, name, arg) {
  if (U.oyun) return false;
  const p = kisiler(g).find(q => q.id === arg);
  if (name === "al-sec" && p) { U.sec = p.id; konus(p); sound(p.a < 3 ? "def" : "tap"); const b = U.m && U.m.L.find(q => q[4] === p.id); if (b && p.sev >= 42) kalpler(b[0], b[1], 2); return true; }
  if (name === "al-oyun" && p && p.k && p.k.oyAt !== monthIdx(g)) { oyunBas(g, p.id); return true; }
  return false;
}
// ziyaret, hediye ve mektup sonrası sahnede sevinç
export function aileSevin(id) { const b = U.m && U.m.L.find(q => q[4] === id); U.bas[id] = performance.now(); if (b) kalpler(b[0], b[1], 9); }
export const aileBirak = () => { U.oyun = null; U.soz = null; };
window.__al = { U };
