// Gece sırlarının duyuru resimleri (callout.js art: 640×300). Arkalarında sarayın kendi odaları, avlusu ve bahçesi durur (flat.js);
// kapı, taş oda, yüzük, katlı mektup gibi ortak parçalar burada bir kez çizilir.
import { _t } from "./i18n.js";
import { drawFlat, kamera, SEAS } from "./flat.js";
import * as M from "./mimari.js";
import { mod, hooks } from "./state.js";
import { drawTalker } from "./talker.js";
import { k01, azHareket } from "./canli.js";
import { cinilik, kundekari, semadan } from "./sehzadeoda.js";
import { raflar } from "./sehzadekitap.js";
import { ayna } from "./sehzadehamam.js";
import { SU_YOLU } from "./sehzadebahce.js";
import { person, ME } from "./life.js";
import { drawHand } from "./el.js";
import { guvercin, sahin, kuzgun } from "./hayvanart.js";
import { kasaba, mevsimAdi } from "./kutahya.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, rs } = M, TAU = Math.PI * 2, SICAK = "255,190,100";
const kat = (c, w, h, f) => { c.save(); c.scale(w / 640, h / 300); f(); c.restore(); };
const carp = (c, r) => { c.globalCompositeOperation = "multiply"; kut(c, r, -4, -4, 648, 308); c.globalCompositeOperation = "source-over"; };
// karanlık oda, bir ışığın çevresi sıcak: [uzaklık, renk]…
const karart = (c, x, y, r, ...L) => { const g = c.createRadialGradient(x, y, 4, x, y, r); L.forEach(([k, q]) => g.addColorStop(k, q)); carp(c, g); };
const gol = (c, x, y, a, b, k = 0.4) => oval(c, `rgba(14,6,8,${k})`, x, y, a, b);
const sen = (c, x, h, k, t, expr, dir = 1) => drawTalker(c, x, 300 + h, 300 * k, "sen", { expr, exprT: 9, t, seed: 2, talk: 0, dir });

// Sarayın bir yeri, (x, y) ortada ve `gen` birim genişlikte görünecek kadar yakın (1200×800 sahne)
export const yer = (c, w, h, id, m, [x, y, gen], o = {}) => { const s = Math.max(w / gen, h / 800); return drawFlat(c, w, h, m, id, { kam: kamera(s, w / 2 - s * x, h / 2 - s * y), noTalk: true, ...o }); };

// Aynı yer, bir kez boyanmış hâliyle (üstüne canlı şeyler çizilir)
export const yerDur = (c, w, h, id, m, kam, o = {}) => M.sabit(c, ["gece", id, m, kam, w | 0, h | 0, mevsimAdi(), o.ad || ""].join("|"), w, h, g => yer(g, w, h, id, m, kam, o));
// Karlı, donmuş hâliyle: Kasım'da kar yokken de havuz buz tutar
const kista = f => { const e = { ...SEAS }; Object.assign(SEAS, { snowy: 1, bare: 1, fall: 0, bloom: 0, over: 0, lock: true }); try { f(); } finally { Object.assign(SEAS, e); if (!("lock" in e)) delete SEAS.lock; } };
// f'nin çizdiği her şey (kişi, eşya) gecenin rengine boyanır. renk: düz renk ya da g => geçişli renk
const TUV = [], tuval = (i, W, H) => { const k = TUV[i] ||= document.createElement("canvas"); if (k.width !== W || k.height !== H) { k.width = W; k.height = H; } const g = k.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.clearRect(0, 0, W, H); return g; };
export function boyali(c, renk, f) {
  const T = c.getTransform(), W = c.canvas.width, H = c.canvas.height, a = tuval(0, W, H), b = tuval(1, W, H); a.setTransform(T); a.save(); f(a); a.restore(); b.drawImage(a.canvas, 0, 0); a.globalCompositeOperation = "multiply"; a.fillStyle = typeof renk === "function" ? renk(a) : renk; a.fillRect(-3000, -3000, 6000, 6000); a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "destination-in"; a.drawImage(b.canvas, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(a.canvas, 0, 0); c.restore();
}
const GECE = "#7a84bc", ateste = (x, y, r, q = "#fff0d2", u = "#5a5c96") => g => { const k = g.createRadialGradient(x, y, 6, x, y, r); k.addColorStop(0, q); k.addColorStop(0.45, "#d2a68c"); k.addColorStop(1, u); return k; };

// ---- ortak eşya
// Katlanıp ipek kordonla bağlanmış mektup; ortasında mürekkeple basılmış mühür. yat: yerde duruyorsa basıklığı · goz: mühürdeki göz
export function katliMektup(c, x, y, L, a = 0, o = {}) {
  const e = L / 2, H = L * 0.42, f = H / 2, r = L * 0.13; c.save(); c.translate(x, y); c.scale(1, o.yat || 1); c.rotate(a); kut(c, "rgba(16,6,6,.4)", -e + L * 0.02, -f + L * 0.05, L, H); cokgen(c, dusey(c, -f, f, "#fdf4de", [0.5, "#f0e2c0"], [1, "#d2bc8c"]), [[-e, -f], [e, -f * 0.98], [e * 0.995, f], [-e * 0.99, f * 0.98]]);
  for (const k of [-0.36, 0.34]) { cizgi(c, "rgba(112,82,44,.42)", L * 0.007, [-e, f * k], [e, f * (k + 0.02)]); cizgi(c, "rgba(255,250,232,.7)", L * 0.006, [-e, f * k + L * 0.007], [e, f * (k + 0.02) + L * 0.007]); } cokgen(c, "rgba(96,66,30,.16)", [[e * 0.8, -f], [e, -f], [e, f], [e * 0.86, f]]);
  const ip = o.ip || "#7a1a26"; for (const d of [-1, 1]) cizgi(c, d < 0 ? ip : acik(ip, 0.22), L * 0.013, [d * L * 0.014, -f - L * 0.004], [d * L * 0.014, f + L * 0.004]); c.strokeStyle = ip; c.lineWidth = L * 0.013; c.beginPath(); c.moveTo(L * 0.01, f * 0.9); c.quadraticCurveTo(L * 0.09, f * 1.5, L * 0.18, f * 1.16); c.stroke();
  oval(c, "#f4e8cc", 0, 0, r * 1.22, r * 1.16); const m = o.muhur || "#17101a"; oval(c, m, 0, 0, r, r * 0.95); c.strokeStyle = o.iz || "#a89a9e"; c.lineWidth = r * 0.09; c.beginPath(); c.ellipse(0, 0, r * 0.8, r * 0.75, 0, 0, TAU); c.stroke();
  if (o.goz) { c.beginPath(); c.moveTo(-r * 0.55, 0); c.quadraticCurveTo(0, -r * 0.55, r * 0.55, 0); c.quadraticCurveTo(0, r * 0.55, -r * 0.55, 0); c.stroke(); oval(c, o.iz || "#a89a9e", 0, 0, r * 0.18); } else for (let i = 0; i < 6; i++) { const q = i / 6 * TAU; oval(c, o.iz || "#a89a9e", Math.cos(q) * r * 0.4, Math.sin(q) * r * 0.38, r * 0.13, r * 0.2, q + Math.PI / 2); } c.restore();
}
// Mühür yüzüğü, taşı bize dönük: altın halka, tırnaklı yuva. tas: taş rengi · oyma: taşa kazılmış şekil(c)
export function yuzuk(c, x, y, r, t, { tas = "#1f7a58", oyma, bant = "#d8a848" } = {}) {
  c.save(); c.translate(x, y); c.scale(r, r); c.lineCap = "round";
  for (const [g, q, w] of [[koyu(bant, 0.6), 0, 0.44], [koyu(bant, 0.25), -0.02, 0.36], [bant, -0.05, 0.26], [acik(bant, 0.5), -0.1, 0.09]]) { c.strokeStyle = g; c.lineWidth = w; c.beginPath(); c.ellipse(0, 1.08 + q * 0.4, 0.92 - q, 0.96 - q, 0, 0, TAU); c.stroke(); }
  for (const d of [-1, 1]) { c.fillStyle = yatay(c, d * 0.3, d * 1.1, bant, koyu(bant, 0.45)); c.beginPath(); c.moveTo(d * 0.5, 0.42); c.quadraticCurveTo(d * 1.08, 0.36, d * 1.06, 0.9); c.quadraticCurveTo(d * 0.86, 0.6, d * 0.42, 0.6); c.closePath(); c.fill(); }
  oval(c, koyu(bant, 0.62), 0, 0.05, 1.1, 0.8); oval(c, dusey(c, -0.8, 0.8, acik(bant, 0.6), [0.45, bant], [1, koyu(bant, 0.45)]), 0, 0, 1.06, 0.75); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; oval(c, i % 2 ? acik(bant, 0.7) : koyu(bant, 0.3), Math.cos(a) * 0.95, Math.sin(a) * 0.65, 0.045); }
  oval(c, koyu(tas, 0.6), 0, 0.015, 0.84, 0.57); const g = c.createRadialGradient(-0.26, -0.24, 0.04, 0, 0, 0.9); g.addColorStop(0, acik(tas, 0.5)); g.addColorStop(0.4, tas); g.addColorStop(1, koyu(tas, 0.62)); oval(c, g, 0, 0, 0.8, 0.53); if (oyma) oyma(c);
  c.save(); c.beginPath(); c.ellipse(0, 0, 0.8, 0.53, 0, 0, TAU); c.clip(); oval(c, "rgba(255,255,255,.34)", -0.32, -0.27, 0.34, 0.11, -0.42); const k = ((t * 0.35) % 2.4) * 2 - 1.4; cokgen(c, "rgba(255,255,255,.2)", [[k, -0.6], [k + 0.2, -0.6], [k - 0.1, 0.6], [k - 0.3, 0.6]]); c.restore(); c.restore();
}

// ---- yatağın altındaki çekmece (sandik.js)
// Alçak, köşeleri pirinç çekmece; kapağında göz. kor: kapağın aralığından sızan ışık 0…1. (x, y) ön yüzün taban ortası
function cekmece(c, x, y, en, boy, kor) {
  const e = en / 2, ust = y - boy, D = boy * 0.3, A = [[x - e, ust], [x + e, ust], [x + e * 0.93, ust - D], [x - e * 0.93, ust - D]]; gol(c, x, y + 2, e * 1.08, boy * 0.12, 0.6); M.tahta(c, x - e, ust, en, boy, "#5e3018", boy * 0.5, { uzun: 1, toh: 9 }); kut(c, dusey(c, ust, y, "rgba(255,220,170,.12)", "rgba(12,4,2,.5)"), x - e, ust, en, boy);
  cokgen(c, dusey(c, ust - D, ust, "#4a2412", "#7c4826"), A); for (let i = 0; i < 11; i++) { const X = x - e * 0.84 + i * e * 0.168; cokgen(c, i % 2 ? "#efe4cc" : "#c89a48", [[X - 4, ust - D * 0.5], [X, ust - D * 0.72], [X + 4, ust - D * 0.5], [X, ust - D * 0.28]]); }
  kut(c, "#2a1208", x - e, ust - 1, en, boy * 0.09); kut(c, `rgba(255,${150 + 60 * kor | 0},80,${0.25 + 0.75 * kor})`, x - e + 2, ust + boy * 0.02, en - 4, boy * 0.055);
  for (const d of [-1, 1]) { const X = x + d * e; cokgen(c, yatay(c, X - d * 22, X, "#e8c878", "#8a6222"), [[X, ust], [X - d * 24, ust], [X - d * 16, ust + 9], [X - d * 9, ust + 14], [X, ust + 24]]); cokgen(c, yatay(c, X - d * 22, X, "#c89a48", "#6a4416"), [[X, y], [X - d * 24, y], [X - d * 16, y - 9], [X - d * 9, y - 14], [X, y - 24]]); for (const [a, b] of [[5, 6], [16, 4], [5, 17]]) { oval(c, "#fff0c0", X - d * a, ust + b, 1.6); oval(c, "#f0d8a0", X - d * a, y - b, 1.4); } }
  const Y = y - boy * 0.46, r = boy * 0.3; oval(c, "#5a3a10", x, Y + 1, r * 1.5, r * 1.12); oval(c, dusey(c, Y - r, Y + r, "#f4d890", "#a87828"), x, Y, r * 1.42, r * 1.04); c.fillStyle = "#1c0c08"; c.beginPath(); c.moveTo(x - r * 1.1, Y); c.quadraticCurveTo(x, Y - r * 1.2, x + r * 1.1, Y); c.quadraticCurveTo(x, Y + r * 1.2, x - r * 1.1, Y); c.fill(); oval(c, kor > 0.5 ? "#ffb45a" : "#2f8a84", x, Y, r * 0.46); oval(c, "#0a0406", x, Y, r * 0.2, r * 0.3); oval(c, "#fff", x - r * 0.14, Y - r * 0.16, r * 0.09);
}
// n: kaçıncı gece — 0 ilk görülüş · 1 içi tıkırdar · 2 içinde bir şey atar · 3 fısıldar
export function sandikArt(c, w, h, t, n = 0) {
  const az = azHareket(), vur = az ? 0 : Math.max(Math.pow(Math.max(0, Math.sin(t * 2.6)), 10), 0.7 * Math.pow(Math.max(0, Math.sin(t * 2.6 - 0.9)), 10)), kor = n === 2 ? 0.35 + 0.65 * vur : 0.5 + 0.22 * Math.sin(t * 1.6), tk = n === 1 && !az && Math.sin(t * 2.1) > 0.4 ? Math.sin(t * 47) * 1.5 : 0;
  yer(c, w, h, "yatak", Math.max(500, Math.min(1090, mod())), [566, 604, 660], { film: q => cekmece(q.ctx, 566 + tk, 682, 210, 62, kor), ust: q => { const g = q.ctx; isik(g, 566, 618, 190, "255,150,70", 0.34 * kor); if (n === 3) for (let i = 0; i < 5; i++) { const u = (t * 0.22 + i / 5) % 1; g.strokeStyle = `rgba(255,226,180,${0.5 * Math.sin(u * Math.PI)})`; g.lineWidth = 2.4; g.beginPath(); for (let k = 0; k < 14; k++) { const X = 500 + i * 34 + Math.sin(k * 0.6 + t * 2 + i) * (4 + k * 1.1), Y = 616 - u * 60 - k * 7; k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } } });
}
// Aynadaki yüz: açık kapağın içindeki gümüş ayna, karşısında sen
export function sandikSon(c, w, h, t, yasli) {
  yer(c, w, h, "yatak", 1320, [360, 420, 700]); kat(c, w, h, () => {
    const x = 446, y = 146; carp(c, "#8a86b0"); isik(c, x, y, 330, "170,200,255", 0.4); M.tahta(c, x - 158, -14, 316, 330, "#5a2e16", 40, { dik: 1, uzun: 1, toh: 3 }); c.strokeStyle = "#caa04c"; c.lineWidth = 3; c.strokeRect(x - 148, -20, 296, 330); c.lineWidth = 1; c.strokeRect(x - 141, -20, 282, 330);
    for (const [a, b] of [[-1, 0.2], [1, 0.2], [-1, 1.8], [1, 1.8]]) { const X = x + a * 118, Y = y * b; for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; oval(c, i % 2 ? "#efe4cc" : "#caa04c", X + Math.cos(q) * 11, Y + Math.sin(q) * 11, 6, 3, q); } oval(c, "#8a2430", X, Y, 5); }
    oval(c, "rgba(8,2,2,.55)", x + 3, y + 5, 110, 137); for (const [r, a, b] of [["#6a7280", 108, 134], ["#dfe6ee", 104, 130], ["#8e98a8", 97, 123], ["#f4f8fc", 92, 118], ["#58606e", 88, 114]]) oval(c, r, x, y, a, b); for (let i = 0; i < 40; i++) { const q = i / 40 * TAU; oval(c, i % 2 ? "#ffffff" : "#6e7888", x + Math.cos(q) * 100.5, y + Math.sin(q) * 126.5, 5, 3.2, q); }
    c.save(); c.beginPath(); c.ellipse(x, y, 86, 112, 0, 0, TAU); c.clip(); kut(c, dusey(c, 30, 260, "#26365a", "#5a4a5e"), x - 90, 20, 180, 260); isik(c, x + 40, y - 50, 120, "255,200,120", 0.35); drawTalker(c, x, y + 156, 285, "sen", { expr: "mutlu", exprT: 9, t, seed: 9, talk: 0, dir: -1, look: yasli }); kut(c, "rgba(160,196,250,.14)", x - 90, 20, 180, 260); for (const [a, b] of [[-60, 22], [-28, 9]]) cokgen(c, "rgba(255,255,255,.13)", [[x + a, 20], [x + a + b, 20], [x + a + b - 60, 270], [x + a - 60, 270]]); c.restore();
    sen(c, 138, 24, 1, t, "saskin");
  });
}

// ---- gece vakti oda kapısı: kara mektup (karamektup.js) ve kapının ardındaki gölge (golge.js)
const KX = 246, KX1 = 394, KT = 10, KY = 212;
function kapiDuvar(g) {
  M.siva(g, 0, 0, 640, KY, "#dcc69a", 1.7, 5); cinilik(g, 0, 640, 124, KY, 22); M.yerYuz(g, [KY, -90, 730], [302, -300, 940], 900, 180, (q, e, b) => M.tahta(q, 0, 0, e, b, "#7a4e2e", 26, { dik: 1, toh: 4 })); kut(g, dusey(g, KY, KY + 14, "rgba(12,4,2,.55)", "rgba(12,4,2,0)"), 0, KY, 640, 14);
  M.mermer(g, KX - 22, -8, KX1 - KX + 44, KY + 8, "#d6c9ac", 1.5, 5); g.strokeStyle = "rgba(90,66,40,.55)"; g.lineWidth = 1.6; g.strokeRect(KX - 17, -20, KX1 - KX + 34, KY + 20); for (let i = 0; i < 9; i++) for (const X of [KX - 11, KX1 + 11]) oval(g, i % 2 ? "#2f5a8a" : "#a8323c", X, 12 + i * 24, 3, 6);
  g.fillStyle = dusey(g, KT, KY, "#05030a", "#120a14"); M.kemerYol(g, KX, KX1, KT, 58, KY); g.fill();
}
function kanat(g, x, en) { M.tahta(g, x, KT, en, KY - KT, "#5a2f18", en, { dik: 1, uzun: 1, toh: x }); kundekari(g, x + 3, KT + 34, en - 6, 66); kundekari(g, x + 3, KT + 104, en - 6, 92); for (const y of [KT + 30, KT + 101, KY - 6]) kut(g, "#caa04c", x + 2, y, en - 4, 1.6); }
const halka = (g, x) => { oval(g, "#8a6222", x, KT + 116, 7, 8); oval(g, "#f0d084", x - 0.6, KT + 115, 5, 6); g.strokeStyle = "#e6c06a"; g.lineWidth = 2.6; g.beginPath(); g.arc(x, KT + 124, 7.4, 0, TAU); g.stroke(); };
function kapiDur(g, acik) {   // acik: sağ kanat odaya doğru açılmış
  kapiDuvar(g); g.save(); M.kemerYol(g, KX, KX1, KT, 58, KY); g.clip(); kanat(g, KX, 74); if (!acik) kanat(g, KX + 74, 74); g.restore(); halka(g, KX + 64); if (!acik) { halka(g, KX + 84); kut(g, "rgba(10,3,2,.7)", KX + 73, KT, 2, KY - KT); }
  else { M.yanYuz(g, [KX1, KT + 44, KY], [KX1 + 52, KT + 24, KY + 34], 74, 202, q => { q.save(); q.translate(-KX, -KT); kanat(q, KX, 74); q.restore(); kut(q, "rgba(10,3,6,.35)", 0, 0, 74, 202); }); cokgen(g, "#2a130a", [[KX1 + 52, KT + 24], [KX1 + 57, KT + 25], [KX1 + 57, KY + 36], [KX1 + 52, KY + 34]]); }
}
const sehpaMum = (c, x, y, t, k = 1) => { gol(c, x, y + 2, 40, 7, 0.5); for (const d of [-1, 0, 1]) cokgen(c, d ? "#3c1e10" : "#5a3018", d ? [[x + d * 13, y - 40], [x + d * 32, y - 42], [x + d * 28, y - 4], [x + d * 13, y]] : [[x - 13, y - 40], [x + 13, y - 40], [x + 13, y], [x - 13, y]]); for (const d of [-1, 0, 1]) { c.fillStyle = "#140805"; M.kemerYol(c, x + d * 21 - (d ? 5 : 7), x + d * 21 + (d ? 5 : 7), y - 30, y - 20, y - 1); c.fill(); } cokgen(c, "#7a4a28", [[x - 38, y - 45], [x - 17, y - 54], [x + 17, y - 54], [x + 38, y - 45], [x + 18, y - 38], [x - 18, y - 38]], "#e8dcc0", 1.2); semadan(c, x, y - 45, 46); M.mum(c, x, y - 96, 8 * k, t); };
// Kapının altından sızan ışık, içeri kayan kara mühürlü mektup, kapının ardında uzaklaşan iki ayak
export function karaKapi(c, w, h, t) {
  kat(c, w, h, () => {
    M.sabit(c, "gecekapi|0", 640, 300, g => kapiDur(g, 0)); carp(c, "#474a80"); const f = 0.85 + 0.15 * Math.sin(t * 5), X = (KX + KX1) / 2, git = k01((t - 2.6) / 1.4), k = 1 - (1 - k01((t - 0.5) / 0.9)) ** 3;
    c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, KY, 0, 300); g.addColorStop(0, `rgba(255,176,84,${0.62 * f})`); g.addColorStop(0.5, `rgba(255,150,60,${0.2 * f})`); g.addColorStop(1, "rgba(255,150,60,0)"); cokgen(c, g, [[KX, KY], [KX1, KY], [KX1 + 78, 300], [KX - 78, 300]]); c.restore(); kut(c, `rgba(255,214,140,${f})`, KX, KY - 3, KX1 - KX, 4);
    for (const s of [-1, 1]) { const a = X + s * 15 + git * 96; if (a < KX1 - 6) { kut(c, "#1a0c0a", a - 8, KY - 4, 16, 5); cokgen(c, "rgba(14,6,14,.5)", [[a - 8, KY], [a + 8, KY], [a + 15 + (a - X) * 0.5, 300], [a - 15 + (a - X) * 0.5, 300]]); } }
    if (k > 0) katliMektup(c, X - 6, KY - 8 + 50 * k, 128, -0.12 * k, { yat: 0.58, goz: 1, ip: "#1c141c" }); isik(c, X, KY + 40, 150, "255,190,110", 0.12 * f);
  });
}
// Aralık kapı: mumun ışığı eşiğe varır, ardında biri durur. golgeCiz: golge.js'in gölgesi
export function golgeKapi(c, w, h, t, golgeCiz) {
  kat(c, w, h, () => {
    const u = 0.5 + 0.5 * Math.sin(t * 0.8); M.sabit(c, "gecekapi|1", 640, 300, g => kapiDur(g, 1)); c.save(); M.kemerYol(c, KX + 74, KX1, KT + 6, 58, KY + 1); c.clip(); kut(c, dusey(c, KT, KY, "#0c1024", "#1a1c34"), KX + 74, KT, 74, KY); isik(c, KX1 - 20, 70, 90, "120,150,230", 0.24); golgeCiz(c, KX + 112 + 22 * (1 - u), KY + 6, 186, { t, hancer: 0 }); c.restore();
    karart(c, 128, 150, 520, [0, "#fff0d4"], [0.3, "#d8a884"], [0.62, "#6a5a86"], [1, "#363a6c"]); sehpaMum(c, 128, 268, t); isik(c, 128, 172, 170, SICAK, 0.2 + 0.03 * Math.sin(t * 8));
  });
}
// Duvardaki gizli oyukta dedenin mührü
function oyukDur(g) {
  M.tasDuvar(g, 0, 0, 640, 300, "#8a7c70", 60, 4, { derz: 0.26 }); cokgen(g, "#0c070a", [[212, 70], [436, 62], [446, 246], [204, 252]]); cokgen(g, dusey(g, 214, 250, "#3a2c2a", "#6a5a50"), [[232, 214], [418, 212], [446, 246], [204, 252]]); cokgen(g, "#2a1f20", [[212, 70], [232, 92], [232, 214], [204, 252]]); cokgen(g, "#33272a", [[436, 62], [418, 88], [418, 212], [446, 246]]); cokgen(g, "#1c1416", [[212, 70], [436, 62], [418, 88], [232, 92]]);
  for (const [x, y, a, b] of [[470, 292, 62, 30], [150, 296, 44, 22]]) { cokgen(g, "#6e6258", [[x - a, y], [x - a * 0.86, y - b], [x + a * 0.7, y - b * 1.1], [x + a, y]]); cokgen(g, "#94877a", [[x - a * 0.86, y - b], [x - a * 0.6, y - b * 1.4], [x + a * 0.86, y - b * 1.5], [x + a * 0.7, y - b * 1.1]]); }
  g.fillStyle = "#7a1a28"; g.beginPath(); g.moveTo(246, 240); g.bezierCurveTo(262, 206, 300, 214, 324, 208); g.bezierCurveTo(356, 204, 392, 212, 404, 238); g.bezierCurveTo(380, 252, 280, 254, 246, 240); g.fill(); g.strokeStyle = "rgba(255,190,170,.25)"; g.lineWidth = 2; for (const [a, b, d, e, f, k] of [[262, 236, 288, 216, 318, 222], [330, 216, 360, 214, 392, 234], [290, 246, 330, 236, 372, 246]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(d, e, f, k); g.stroke(); }
}
export function muhurArt(c, w, h, t) {
  kat(c, w, h, () => {
    M.sabit(c, "geceoyuk", 640, 300, oyukDur); karart(c, 322, 176, 420, [0, "#fff6e0"], [0.34, "#d8b48c"], [0.7, "#6e5c70"], [1, "#363050"]); isik(c, 322, 170, 170, "255,214,130", 0.32 + 0.05 * Math.sin(t * 2)); gol(c, 322, 236, 44, 8, 0.5);
    yuzuk(c, 322, 144, 45, t, { tas: "#1f7a58", oyma: q => { q.strokeStyle = "rgba(236,226,176,.85)"; q.lineWidth = 0.045; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; q.beginPath(); q.ellipse(Math.cos(a) * 0.2, Math.sin(a) * 0.15, 0.15, 0.06, a, 0, TAU); q.stroke(); } oval(q, "rgba(236,226,176,.85)", 0, 0, 0.06, 0.05); q.beginPath(); q.ellipse(0, 0, 0.62, 0.4, 0, 0, TAU); q.stroke(); } });
    for (let i = 0; i < 5; i++) { const q = (t * 0.4 + i / 5) % 1, s = Math.sin(q * Math.PI) * 6, X = 322 + (rs(i * 7) - 0.5) * 130, Y = 130 + (rs(i * 3) - 0.5) * 100; cizgi(c, "rgba(255,244,200,.8)", 1.2, [X - s, Y], [X + s, Y]); cizgi(c, "rgba(255,244,200,.8)", 1.2, [X, Y - s], [X, Y + s]); }
  });
}

// ---- yıldızlı gece, altında uyuyan şehir (gokyuzu.js, sahin.js)
export function geceGok(c, t) {
  M.sabit(c, "gecegok", 640, 300, g => {
    kut(g, dusey(g, 0, 300, "#040716", [0.42, "#0e1740"], [0.74, "#2b3268"], [1, "#5a4f80"]), 0, 0, 640, 300); g.save(); g.translate(330, 96); g.rotate(-0.4); for (let i = 0; i < 80; i++) isik(g, (rs(i) - 0.5) * 780, (rs(i + 80) - 0.5) * (rs(i + 5) * 90), 24 + rs(i + 9) * 40, i % 3 ? "140,156,220" : "200,170,210", 0.055); for (let i = 0; i < 420; i++) { const y = (rs(i + 300) + rs(i + 720) - 1) * 74; oval(g, `rgba(226,232,255,${0.18 + rs(i + 40) * 0.4})`, (rs(i + 11) - 0.5) * 780, y, 0.35 + rs(i + 2) * 0.4); } g.restore();
    for (let i = 0; i < 190; i++) oval(g, ["#fff", "#dfe6ff", "#ffeccc"][i % 3], rs(i * 3) * 640, rs(i * 3 + 1) * 236, 0.35 + rs(i * 3 + 2) ** 4 * 1.1); });
  for (let i = 0; i < 24; i++) { const x = rs(i + 900) * 640, y = rs(i + 940) * 190, a = 0.45 + 0.55 * Math.sin(t * (0.7 + rs(i)) + i * 2), r = 0.9 + rs(i + 33); c.globalAlpha = Math.max(0.15, a); isik(c, x, y, r * 6, "190,206,255", 0.4); oval(c, "#fff", x, y, r); c.globalAlpha = 1; }
}
const geceBoya = (g, r) => { const k = g.canvas, cv = document.createElement("canvas"); cv.width = k.width; cv.height = k.height; cv.getContext("2d").drawImage(k, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.fillStyle = r; g.fillRect(0, 0, k.width, k.height); g.globalCompositeOperation = "destination-in"; g.drawImage(cv, 0, 0); g.restore(); };
// Kütahya'nın evleri gece: tek tük pencerede ışık. (x, y) sol alt köşe, W en, boy dağın tepesine kadar · o.renk: gecenin rengi (null: gündüz) · o.cam 0: ışık yanmaz
export function geceKasaba(c, x, y, W, boy, o = {}) {
  const s = mevsimAdi(), PAY = 34, H = boy + PAY + 4; c.save(); c.translate(x, y - boy - PAY); M.sabit(c, ["gecekasaba", W | 0, boy | 0, s, o.toh || 2, o.renk || "", o.cam].join("|"), W, H, g => {
    g.translate(0, PAY); const cam = kasaba(g, { x0: -8, x1: W + 8, y: boy, tepe: boy * 0.06, ev: o.ev || boy * 0.36, sira: 4, cami: o.cami ?? W * 0.62, s, isik: 1, toh: o.toh || 2 }); if (o.renk !== null) geceBoya(g, o.renk || "#38427a"); if (o.cam !== 0) for (const [a, b, e, f] of cam) { isik(g, a + e / 2, b + f / 2, Math.max(e, f) * 2.6, "255,180,90", 0.3); kut(g, "#ffd48a", a, b, e, f); } }); c.restore();
}
// Avlunun kenarındaki alçak duvar
const teras = (c, y) => M.sabit(c, "geceteras|" + y, 640, 300, g => { M.tasDuvar(g, 0, y, 640, 300 - y, "#9a93a4", 17, 5); kut(g, "#c6bfce", 0, y - 5, 640, 7); kut(g, "rgba(20,14,40,.45)", 0, y + 2, 640, 4); geceBoya(g, "#4c5594"); });
// Pirinç usturlap: halkasından asılı durur, göz üstündeki kolla yıldıza bakılır
function usturlap(c, x, y, r, a) { c.save(); c.translate(x, y); c.strokeStyle = "#caa04c"; c.lineWidth = r * 0.12; c.beginPath(); c.arc(0, -r * 1.28, r * 0.2, 0, TAU); c.stroke(); cokgen(c, "#b88a34", [[-r * 0.22, -r * 0.92], [0, -r * 1.14], [r * 0.22, -r * 0.92]]); oval(c, "#7a5418", 0, 0, r, r); oval(c, dusey(c, -r, r, "#ffe6a0", [0.5, "#d2a044"], [1, "#96681e"]), 0, 0, r * 0.94, r * 0.94); c.strokeStyle = "#7a5418"; c.lineWidth = r * 0.05; for (const [X, Y, q] of [[0, 0, 0.78], [0, -r * 0.18, 0.46], [0, r * 0.12, 0.3]]) { c.beginPath(); c.arc(X, Y, r * q, 0, TAU); c.stroke(); } for (let i = 0; i < 24; i++) { const q = i / 24 * TAU; cizgi(c, "#7a5418", r * 0.04, [Math.cos(q) * r * 0.8, Math.sin(q) * r * 0.8], [Math.cos(q) * r * 0.9, Math.sin(q) * r * 0.9]); } c.rotate(a); cizgi(c, "#5e3e10", r * 0.13, [-r * 0.94, 0], [r * 0.94, 0]); cizgi(c, "#fff0b8", r * 0.05, [-r * 0.9, -r * 0.02], [r * 0.9, -r * 0.02]); oval(c, "#5e3e10", 0, 0, r * 0.1, r * 0.1); c.restore(); }
export const hocaBak = () => hooks.kucuk ? hooks.kucuk("hoca") : {};
export function gokArt(c, w, h, t, ciz) { kat(c, w, h, () => {
  geceGok(c, t); c.save(); ciz(c); c.restore(); geceKasaba(c, 0, 268, 640, 78); teras(c, 262); boyali(c, "#8a90c8", g => { person(g, 128, 338, 214, { ...hocaBak(), kim: undefined, act: "stand", dir: 1, t, seed: 3, armTo: [0.25, -0.93], backTo: [-0.03, -0.5], frontPose: "fist" }), usturlap(g, 128 + 0.262 * 214, 338 - 0.93 * 214 + 25, 17, -0.62 + Math.sin(t * 0.7) * 0.04); });
}); }
// Kuyruklu yıldız: başı parlak, kuyruğu eğri; hoca ona bakar
export function gokSon(c, w, h, t) { kat(c, w, h, () => {
  geceGok(c, t); const X = 470, Y = 104, sal = Math.sin(t * 0.8) * 3; c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++) { const k = i / 8, g = c.createLinearGradient(X, Y, X - 250, Y - 80 + sal); g.addColorStop(0, `rgba(210,226,255,${0.2 - k * 0.12})`); g.addColorStop(1, "rgba(150,180,255,0)"); c.strokeStyle = g; c.lineWidth = 6 + k * 46; c.lineCap = "round"; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X - 100, Y - 52 - k * 4, X - 262, Y - 62 - k * 10 + sal); c.stroke(); }
  const q = c.createLinearGradient(X, Y, X - 230, Y - 118); q.addColorStop(0, "rgba(160,200,255,.6)"); q.addColorStop(1, "rgba(120,170,255,0)"); c.strokeStyle = q; c.lineWidth = 5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - 230, Y - 118 + sal); c.stroke(); for (let i = 0; i < 26; i++) { const u = (rs(i) + t * 0.05) % 1; oval(c, `rgba(230,238,255,${0.6 * (1 - u)})`, X - 262 * u, Y - (104 * u - 42 * u * u) + (rs(i + 30) - 0.5) * 46 * u, 0.9); } isik(c, X, Y, 74, "200,220,255", 0.7); isik(c, X, Y, 24, "255,250,235", 0.95); c.restore(); oval(c, "#fff", X, Y, 6.5);
  geceKasaba(c, 0, 292, 640, 84); boyali(c, g => { const k = g.createRadialGradient(330, 90, 20, 330, 90, 420); k.addColorStop(0, "#dfe4ff"); k.addColorStop(1, "#6a70a8"); return k; }, g => drawTalker(g, 168, 326, 300, "hoca", { expr: "saskin", exprT: 9, t, seed: 2, talk: 0, dir: 1 }));
}); }
// Havuzun dibi: mermer döşeme, suyun ışık ağı, dipte yüzük
function dipDur(g) {
  M.yerYuz(g, [26, -120, 760], [306, -380, 1020], 880, 300, (q, e, b) => { for (let j = 0; j < 6; j++) for (let i = 0; i < 15; i++) { const X = i * 60 - (j % 2) * 30; M.mermer(q, X, j * 50, 60, 50, ["#d9e2dc", "#cfdad6", "#e4e8de"][(i * 2 + j) % 3], 2.4, i + j * 5); kut(q, "rgba(50,90,100,.5)", X, j * 50, 1.6, 50); kut(q, "rgba(50,90,100,.5)", X, j * 50, 60, 1.6); } });
  g.globalCompositeOperation = "multiply"; kut(g, dusey(g, 20, 300, "#2f7c90", [0.3, "#5fb0b8"], [1, "#8ad0cc"]), 0, 0, 640, 300); g.globalCompositeOperation = "source-over"; M.mermer(g, 0, -4, 640, 26, "#ece4d4", 2, 4); kut(g, "rgba(255,255,255,.7)", 0, 20, 640, 2.4); kut(g, dusey(g, 22, 62, "rgba(8,40,54,.6)", "rgba(8,40,54,0)"), 0, 22, 640, 40);
}
export function suArt(c, w, h, t) { kat(c, w, h, () => {
  M.sabit(c, "gecehavuz", 640, 300, dipDur); const X = 332, Y = 196; oval(c, "rgba(8,48,60,.45)", X + 12, Y + 44, 70, 13); c.save(); c.translate(X, Y); c.scale(1, 0.74); c.rotate(-0.36); yuzuk(c, 0, -28, 40, t, { tas: "#a81a30" }); c.restore();
  c.save(); c.globalCompositeOperation = "lighter"; c.lineJoin = c.lineCap = "round"; for (let i = 0; i < 17; i++) { c.strokeStyle = `rgba(190,246,240,${0.1 + 0.05 * Math.sin(t + i)})`; c.lineWidth = 1.6 + (i % 3) * 1.6; c.beginPath(); for (let x = -10; x <= 660; x += 22) { const y = 34 + i * 17 + Math.sin(x * 0.021 + t * 0.7 + i * 1.7) * 10 + Math.sin(x * 0.047 - t * 0.9 + i * 2.9) * 6; x < 0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } isik(c, X, Y - 12, 128, "255,214,120", 0.3 + 0.12 * Math.sin(t * 2)); for (const [a, b] of [[60, 90], [430, 120]]) cokgen(c, "rgba(220,255,250,.07)", [[a, 22], [a + b, 22], [a + b * 1.7, 300], [a + b * 0.4, 300]]); c.restore();
  for (let i = 0; i < 3; i++) { const q = (t * 0.22 + i / 3) % 1; c.strokeStyle = `rgba(240,255,252,${0.55 * (1 - q)})`; c.lineWidth = 1.6; c.beginPath(); c.ellipse(508, 92, 90 * q, 26 * q, 0, 0, TAU); c.stroke(); } c.save(); c.translate(508 + Math.sin(t * 0.6) * 4, 92); c.rotate(0.4 + Math.sin(t * 0.5) * 0.2); oval(c, "#b8742c", 0, 0, 13, 5.4); cizgi(c, "#7a4416", 1, [-15, 0], [12, 0]); c.restore();
  for (const [a, b, q] of [[X - 34, Y - 62, 0], [X + 26, Y - 40, 1.4], [X - 6, Y + 14, 2.6]]) { const u = 9 * Math.max(0, Math.sin(t * 1.7 + q)); cizgi(c, "#fffbe4", 1.5, [a - u, b], [a + u, b]); cizgi(c, "#fffbe4", 1.5, [a, b - u], [a, b + u]); }
}); }
// Yatak odasının penceresinde kanadı kırık güvercin; ayağına kâğıt bağlı
export function kusArt(c, w, h, t) { yerDur(c, w, h, "yatak", 640, [600, 372, 400]); kat(c, w, h, () => {
  const x = 330, y = 262, k = 5.4, sal = Math.sin(t * 2.2) * 0.04; gol(c, x, y + 2, 78, 9, 0.35); c.save(); c.translate(x, y); c.rotate(-0.03); guvercin(c, 0, 0, k, t, { dir: 1 });
  c.save(); c.translate(-6, -72); c.rotate(-0.5 + sal); const kan = (r, L) => { c.fillStyle = r; c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i < L.length; i += 3) c.bezierCurveTo(...L[i], ...L[i + 1], ...L[i + 2]); c.fill(); }; for (let i = 0; i < 6; i++) { c.save(); c.translate(-18 - i * 4, 14 + i * 2); c.rotate(2.0 + i * 0.13); oval(c, i % 2 ? "#4d5666" : "#5d6779", 34, 0, 40 - i * 3, 5.6); cizgi(c, "rgba(220,226,236,.35)", 0.9, [4, 0], [66 - i * 5, 0]); c.restore(); } kan("#8d98ab", [[16, -14], [0, -24], [-34, -14], [-44, 14], [-40, 36], [-10, 30], [8, 18], [22, 8], [24, -6], [16, -14]]); for (let i = 0; i < 4; i++) cizgi(c, "rgba(63,71,87,.6)", 1.6, [-30 + i * 11, 4 - i * 3], [-26 + i * 11, 22 - i * 3]); c.restore();
  cizgi(c, "#7a1a26", 1.6, [4, -17], [17, -14]); c.save(); c.translate(26, -12); c.rotate(0.24 + sal); kut(c, yatay(c, -12, 14, "#fff6dc", "#d8c090"), -11, -7, 25, 14); oval(c, "#e8d6a8", -11, 0, 3.4, 7); oval(c, "#a88c54", -11, 0, 1.5, 3.6); kut(c, "#7a1a26", 0, -7.4, 2.6, 14.8); c.restore(); c.restore();
}); }
// Topkapı'nın mührü: iki kuleli Orta Kapı oyulmuş. (0, 0) orta, yarıçap 1
function sarayOyma(c, r) { c.fillStyle = c.strokeStyle = r; c.lineWidth = 0.05; c.lineJoin = c.lineCap = "round"; for (const d of [-1, 1]) { c.strokeRect(d * 0.4 - 0.14, -0.22, 0.28, 0.62); c.beginPath(); c.moveTo(d * 0.4 - 0.2, -0.24); c.lineTo(d * 0.4, -0.68); c.lineTo(d * 0.4 + 0.2, -0.24); c.closePath(); c.fill(); kut(c, r, d * 0.4 - 0.035, -0.08, 0.07, 0.16); } c.strokeRect(-0.24, 0.02, 0.48, 0.38); for (let i = 0; i < 4; i++) kut(c, r, -0.23 + i * 0.13, -0.08, 0.07, 0.1); c.beginPath(); c.moveTo(-0.11, 0.4); c.lineTo(-0.11, 0.22); c.quadraticCurveTo(0, 0.06, 0.11, 0.22); c.lineTo(0.11, 0.4); c.fill(); c.beginPath(); c.moveTo(-0.62, 0.44); c.lineTo(0.62, 0.44); c.stroke(); }
export function hocaArt(c, w, h, t) { yerDur(c, w, h, "ders", 700, [830, 330, 620]); kat(c, w, h, () => {
  kut(c, "rgba(30,14,8,.42)", 0, 0, 640, 300); drawTalker(c, 196, 324, 300, "hoca", { expr: "endiseli", exprT: 9, t, seed: 2, talk: 0, dir: 1 }); const s = Math.sin(t * 1.5) * 0.06; const muhur = (x, y, r, ince) => { c.save(); c.translate(x, y); c.rotate(s); cizgi(c, "#8a1a28", r * 0.1, [-r * 0.1, -r * 2.4], [0, -r * 1.2]); cizgi(c, "#c23a48", r * 0.1, [r * 0.14, -r * 2.4], [0, -r * 1.2]); c.strokeStyle = "#a87828"; c.lineWidth = r * 0.12; c.beginPath(); c.arc(0, -r * 1.12, r * 0.15, 0, TAU); c.stroke(); oval(c, "rgba(10,4,2,.4)", r * 0.05, r * 0.08, r, r); oval(c, "#6e4a14", 0, 0, r, r); oval(c, dusey(c, -r, r, "#ffe9a8", [0.45, "#d8a648"], [1, "#8a5c1c"]), 0, -r * 0.03, r * 0.95, r * 0.95); if (ince) { c.strokeStyle = "#7a5218"; c.lineWidth = r * 0.035; for (const q of [0.84, 0.77]) { c.beginPath(); c.arc(0, -r * 0.03, r * q, 0, TAU); c.stroke(); } for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; oval(c, "#7a5218", Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9 - r * 0.03, r * 0.022); } c.scale(r, r); sarayOyma(c, "#6a4412"); c.translate(0.03, 0.03); c.globalAlpha = 0.45; sarayOyma(c, "#fff2c0"); } c.restore(); };
  muhur(232, 262, 11, 0); const X = 470, Y = 150, R = 118; cizgi(c, "rgba(255,226,150,.55)", 1.4, [243, 256], [X - R * 0.96, Y - 34]); cizgi(c, "rgba(255,226,150,.55)", 1.4, [243, 268], [X - R * 0.8, Y + 74]); oval(c, "rgba(10,4,2,.5)", X + 4, Y + 6, R + 7, R + 7); oval(c, dusey(c, Y - R, Y + R, "#f4d890", "#8a6222"), X, Y, R + 6, R + 6); oval(c, "#3a2208", X, Y, R + 1.4, R + 1.4);
  c.save(); c.beginPath(); c.arc(X, Y, R, 0, TAU); c.clip(); kut(c, yatay(c, X - R, X + R, "#4a495c", [0.5, "#3b3a4a"], [1, "#262534"]), X - R, Y - R, R * 2, R * 2); for (let i = 0; i < 44; i++) cizgi(c, "rgba(255,255,255,.035)", 1, [X - R + i * 5.6, Y - R], [X - R + i * 5.6 - 20, Y + R]); for (const [a, b] of [[-62, 30], [-30, 40], [58, 26]]) { const g = c.createLinearGradient(X + a, 0, X + a + b, 0); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.5, "rgba(0,0,0,.35)"); g.addColorStop(1, "rgba(255,255,255,.06)"); kut(c, g, X + a, Y - R, b, R * 2); } muhur(X, Y + 28, 62, 1); isik(c, X - 40, Y - 60, 120, "255,220,150", 0.16); c.restore();
}); }

// ---- donmuş havuz (buz.js). balik(c, N, s, t): Dede Balık
export function buzYer(c, w, h, t, o = {}) {
  kista(() => yerDur(c, w, h, "bahce", 1300, [600, 566, 520])); const az = azHareket(), s = Math.max(w / 520, h / 800), T = () => { c.translate(w / 2 - s * 600, h / 2 - s * 566); c.scale(s, s); };
  c.save(); T(); c.save(); SU_YOLU(c); c.clip(); const x = 600 + Math.cos(t * 0.6) * 62, y = 560 + Math.sin(t * 0.9) * 17, n = az ? 0.8 : 0.75 + 0.25 * Math.sin(t * 2.3); kut(c, "rgba(6,34,58,.5)", 380, 500, 440, 200); isik(c, 600, 562, 170, "70,170,190", 0.4);
  if (o.balik) { const N = []; for (let i = 0; i < 12; i++) N.push([540 + Math.cos(t * 0.35) * 40 + i * 14, (570 + Math.sin(t * 0.5) * 8 + Math.sin(t * 2 - i * 0.5) * 1.6 * i * 0.4) / 0.62]); isik(c, 600, 570, 130, "120,220,210", 0.45); c.save(); c.globalAlpha = 0.92; c.scale(1, 0.62); o.balik(c, N, 176, t); c.restore(); }
  c.save(); c.globalCompositeOperation = "lighter"; isik(c, x, y, 96, "255,214,130", 0.55 * n); isik(c, x, y, 30, "255,244,206", 0.85 * n); c.restore();
  // buzun yüzü: çatlaklar, kırağı, yansıyan ay
  for (const L of [[[420, 548], [500, 562], [536, 552], [604, 580], [700, 568], [790, 584]], [[536, 552], [566, 532], [640, 524]], [[604, 580], [588, 596], [600, 612]], [[700, 568], [724, 546], [776, 540]]]) { cizgi(c, "rgba(232,246,255,.62)", 1.5, ...L); cizgi(c, "rgba(255,255,255,.18)", 5, ...L); } for (let i = 0; i < 60; i++) oval(c, `rgba(240,250,255,${0.1 + rs(i) * 0.2})`, 400 + rs(i + 60) * 400, 510 + rs(i + 120) * 100, 3 + rs(i + 7) * 13, 1 + rs(i + 9) * 3); cokgen(c, "rgba(225,240,255,.12)", [[470, 520], [560, 520], [500, 700], [390, 700]]); c.restore(); if (o.on) o.on(c); c.restore();
  kat(c, w, h, () => { for (let i = 0; i < 34; i++) { const p = (t * (0.06 + rs(i) * 0.07) + rs(i + 60)) % 1; oval(c, "rgba(255,255,255,.82)", ((rs(i + 80) + Math.sin(t * 0.6 + i) * 0.02) % 1) * 640, p * 300, 1 + rs(i) * 1.5); } });
}
export const buzArt = (c, w, h, t, balik) => buzYer(c, w, h, t, { balik, on: g => { gol(g, 418, 654, 46, 8, 0.4); boyali(g, "#8a94cc", q => person(q, 418, 654, 176, { ...ME, act: "stand", t, dir: 1, seed: 2, armTo: [0.2, -0.5], frontPose: "open" })); } });
// Buzdan çıkan kurşun kutu ve sahte mührün kalıbı (kalip: buz.js)
export function buzSon(c, w, h, t, kalip) { buzYer(c, w, h, t); kat(c, w, h, () => {
  carp(c, "#a8aed8"); M.sabit(c, "gecekutu", 640, 300, g => {
    M.mermer(g, -4, 226, 648, 80, "#c9d0e2", 2, 6); kut(g, "rgba(30,34,80,.35)", 0, 268, 640, 40); g.fillStyle = "#eef4ff"; g.beginPath(); g.moveTo(-4, 236); for (let i = 0; i <= 16; i++) g.quadraticCurveTo(i * 42 - 20, 214 + rs(i) * 12, i * 42, 226 + rs(i + 20) * 7); g.lineTo(660, 252); for (let i = 16; i >= 0; i--) g.quadraticCurveTo(i * 42 + 20, 256 + rs(i + 40) * 12, i * 42, 246 + rs(i + 60) * 6); g.fill();
    // kurşun kutu: kapağı arkaya açık, içi al kumaş
    const K = (r, L, k) => cokgen(g, r, L, k, 1.4); gol(g, 178, 262, 112, 14, 0.45); K(dusey(g, 88, 168, "#9aa3b4", "#6d7688"), [[92, 92], [264, 92], [270, 170], [86, 170]], "#4a5264"); K("rgba(30,34,50,.5)", [[104, 102], [252, 102], [257, 162], [99, 162]]); K("#5a1220", [[86, 170], [270, 170], [286, 200], [70, 200]]); for (let i = 0; i < 6; i++) cizgi(g, "rgba(255,150,150,.22)", 2, [100 + i * 30, 172], [90 + i * 35, 198]);
    K(dusey(g, 198, 262, "#a3acbd", "#5c6476"), [[70, 200], [286, 200], [280, 262], [76, 262]], "#454c5e"); kut(g, "rgba(255,255,255,.35)", 72, 201, 212, 2); for (const x of [84, 268]) for (const y of [210, 250]) oval(g, "#dde3ee", x, y, 3.4); for (let i = 0; i < 26; i++) oval(g, `rgba(30,36,52,${0.12 + rs(i) * 0.16})`, 76 + rs(i + 3) * 200, 204 + rs(i + 9) * 54, 2 + rs(i) * 7, 1 + rs(i + 5) * 3); K("#4a5264", [[166, 206], [192, 206], [189, 232], [169, 232]]); oval(g, "#1a1e2a", 179, 216, 3.4); kut(g, "#1a1e2a", 177.6, 216, 2.8, 9); });
  c.save(); gol(c, 442, 256, 108, 14, 0.45); c.save(); c.translate(498, 172); c.rotate(0.24); c.scale(74, 84); kalip(c, t, 1); c.restore(); c.save(); c.translate(404, 176); c.rotate(-0.1); c.scale(82, 92); kalip(c, t); c.restore(); c.restore(); isik(c, 404, 160, 190, "255,214,130", 0.26 + 0.05 * Math.sin(t * 2));
}); }

// ---- rafın ardındaki dehliz (dehliz.js)
function dehlizDur(g) {
  const x0 = 262, x1 = 432; M.tasDuvar(g, x0 - 14, -8, x1 - x0 + 28, 320, "#8c7a62", 30, 5); kut(g, dusey(g, -8, 300, "rgba(16,6,2,.62)", "rgba(16,6,2,.3)"), x0 - 14, -8, x1 - x0 + 28, 320); M.kemerTas(g, x0 + 16, x1 - 16, 34, 108, 22, 13, "#cdb892", "#a98a62");
  // içeride aşağı inen basamaklar: her biri daha dar, daha karanlık
  g.save(); g.beginPath(); M.kemerYol(g, x0 + 16, x1 - 16, 34, 108, 304); g.clip(); kut(g, "#040204", x0, 0, x1 - x0, 304); const X = (x0 + x1) / 2; for (let i = 0; i < 8; i++) { const a = 1 - i * 0.115, b = a - 0.115, yA = 304 - i * 15, yB = yA - 15, k = Math.pow(1 - i / 8, 1.5); cokgen(g, `rgba(150,122,88,${0.75 * k})`, [[X - 72 * a, yA - 6], [X + 72 * a, yA - 6], [X + 72 * b, yB], [X - 72 * b, yB]]); cokgen(g, `rgba(66,48,34,${0.9 * k})`, [[X - 72 * a, yA], [X + 72 * a, yA], [X + 72 * a, yA - 6], [X - 72 * a, yA - 6]]); for (const d of [-1, 1]) cokgen(g, `rgba(96,78,58,${0.55 * k})`, [[X + d * 72 * a, yA], [X + d * 72 * b, yB], [X + d * 72 * b, 60 + i * 13], [X + d * 72 * a, 46 + i * 13]]); } g.restore();
  // yana açılan raf: gizli kapının kanadı
  M.yanYuz(g, [112, -34, 344], [x0 - 6, -10, 306], 190, 330, (q, e, b) => { M.tahta(q, 0, 0, e, b, "#4a2814", 60, { dik: 1, uzun: 1, toh: 4 }); raflar(q, 9, e - 9, -20, b - 22, 66, 7, () => -40); for (const X of [0, e - 9]) { kut(q, yatay(q, X, X + 9, "#7a4a28", "#4a2814"), X, 0, 9, b); } kut(q, "rgba(10,4,2,.22)", 0, 0, e, b); }); cokgen(g, "#2c160a", [[112, -34], [112, 344], [101, 340], [101, -30]]); kut(g, yatay(g, x0 - 34, x0 + 2, "rgba(8,3,1,0)", "rgba(8,3,1,.6)"), x0 - 34, -10, 36, 320); for (const y of [44, 250]) { kut(g, "#1e1a1e", x0 - 14, y, 18, 9); kut(g, "#5a525a", x0 - 14, y, 18, 2); }
  kut(g, yatay(g, x1 - 2, x1 + 40, "rgba(8,3,1,.7)", "rgba(8,3,1,0)"), x1 + 12, -10, 40, 320); kut(g, yatay(g, x1 + 6, x1 + 18, "#4a2814", "#7a4a28"), x1 + 8, -10, 12, 320);
}
export function dehlizArt(c, w, h, t) { yerDur(c, w, h, "kutuphane", 1085, [640, 290, 640]); kat(c, w, h, () => {
  M.sabit(c, "gecedehliz", 640, 300, dehlizDur); const f = 0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 3.1), X = 347; c.save(); c.globalCompositeOperation = "lighter"; isik(c, X, 206, 66, "255,140,50", 0.42 * f); isik(c, X, 196, 16, "255,214,130", 0.5 * f); isik(c, 214, 150, 200, "255,186,100", 0.1); c.restore(); for (let i = 0; i < 16; i++) { const u = (t * 0.05 + rs(i)) % 1; oval(c, `rgba(255,226,170,${0.45 * Math.sin(u * Math.PI)})`, 270 + rs(i + 4) * 160 + Math.sin(t * 0.5 + i) * 6, 300 - u * 260, 1); }
}); }
// Duvar meşalesi: demir halkada, alevi (x, y − 0.5 s)
const mesale = (c, x, y, s, t) => { cokgen(c, "#2a2226", [[x - s * 0.1, y + s * 0.9], [x + s * 0.1, y + s * 0.9], [x + s * 0.2, y], [x - s * 0.2, y]]); cizgi(c, "#4c4248", s * 0.09, [x - s * 0.24, y + s * 0.02], [x + s * 0.24, y + s * 0.02]); cizgi(c, "#4c4248", s * 0.07, [x - s * 0.18, y + s * 0.4], [x + s * 0.18, y + s * 0.4]); cizgi(c, "#1c161a", s * 0.12, [x, y + s * 0.7], [x + s * 0.36, y + s * 0.92]); M.alevGur(c, x, y + s * 0.04, s * 0.5, s * 1.15, t, { n: 5 }); };
export function dehlizSon(c, w, h, t, dervis) { kat(c, w, h, () => {
  const L = _t("BU ŞEHİRDE\nKİMSE AÇ\nYATMAYACAK").split("\n"), im = _t("Yakup Bey"); M.sabit(c, "gecelevha|" + im + L[0], 640, 300, g => {
    M.tasDuvar(g, 0, 0, 640, 300, "#84735f", 36, 8); for (const [a, b] of [[388, 520], [560, 692]]) { g.fillStyle = "#0a0508"; M.kemerYol(g, a, b, 40, 120, 304); g.fill(); M.kemerTas(g, a, b, 40, 120, 18, 11, "#b8a27e", "#96805e"); }
    g.save(); g.translate(5, 6); g.fillStyle = "rgba(10,4,2,.5)"; M.kemerYol(g, 52, 320, 16, 82, 306); g.fill(); g.restore(); g.save(); M.kemerYol(g, 52, 320, 16, 82, 306); g.clip(); M.mermer(g, 40, 0, 300, 306, "#d8cbb0", 1.8, 3); g.restore(); for (const [q, r, k] of [[0, "#6e5a40", 2.4], [9, "rgba(90,70,46,.8)", 1.6], [13, "rgba(255,246,220,.6)", 1.2]]) { g.strokeStyle = r; g.lineWidth = k; M.kemerYol(g, 52 + q, 320 - q, 16 + q * 1.3, 82 + q * 0.6, 312); g.stroke(); }
    const yaz = (s, y, p) => { g.font = `700 ${p}px "Cormorant Garamond", Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; const k = Math.min(1, 226 / g.measureText(s).width); g.font = `700 ${p * k}px "Cormorant Garamond", Georgia, serif`; g.fillStyle = "rgba(255,250,232,.85)"; g.fillText(s, 187, y + 1.5); g.fillStyle = "#4c3620"; g.fillText(s, 186, y); };
    for (const [r, k] of [["#4c3620", 21], ["#d9a94a", 18.6], ["#4c3620", 12], ["#d9a94a", 9.6]]) for (const o of [0, Math.PI / 4]) { g.save(); g.translate(186, 72); g.rotate(o); kut(g, r, -k * 0.8, -k * 0.8, k * 1.6, k * 1.6); g.restore(); } L.forEach((s, i) => yaz(s, 132 + i * 43, 38)); cizgi(g, "#8a6a3a", 1.6, [120, 254], [252, 254]); yaz(im, 276, 24); for (let i = 0; i < 9; i++) cizgi(g, "rgba(80,60,40,.3)", 1, [70 + rs(i) * 230, 40 + rs(i + 4) * 240], [70 + rs(i) * 230 + 8, 52 + rs(i + 4) * 240]);
  });
  karart(c, 352, 116, 470, [0, "#fff2d8"], [0.32, "#dcab80"], [0.68, "#74606e"], [1, "#352e4a"]); mesale(c, 352, 108, 40, t); isik(c, 352, 90, 190, SICAK, 0.24 + 0.03 * Math.sin(t * 9)); boyali(c, g => { const k = g.createRadialGradient(352, 96, 20, 352, 96, 380); k.addColorStop(0, "#fff0d8"); k.addColorStop(0.5, "#dcb494"); k.addColorStop(1, "#5c5474"); return k; }, g => drawTalker(g, 498, 326, 304, "sen", { look: dervis, expr: "dusunceli", exprT: 9, t, seed: 5, talk: 0, dir: -1 }));
}); }

// ---- buğulu ayna (ayna.js). maskeli, elIzi: oyunun kendi çizimleri
// Beyaz maske, yüzden çıkarılmış
function maske(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); const yol = k => { c.beginPath(); c.moveTo(0, -0.5 * k); c.bezierCurveTo(0.42 * k, -0.48 * k, 0.4 * k, 0.16 * k, 0, 0.5 * k); c.bezierCurveTo(-0.4 * k, 0.16 * k, -0.42 * k, -0.48 * k, 0, -0.5 * k); }; c.fillStyle = "rgba(14,6,4,.4)"; c.save(); c.translate(0.03, 0.04); yol(1.03); c.fill(); c.restore(); c.fillStyle = "#8e8474"; yol(1.02); c.fill(); c.fillStyle = yatay(c, -0.3, 0.32, "#fbf6e8", [0.55, "#e4dcc8"], [1, "#a89c86"]); yol(0.97); c.fill(); for (const d of [-1, 1]) { oval(c, "#a4947c", d * 0.135, -0.1, 0.112, 0.082, d * 0.22); oval(c, "#1c1210", d * 0.135, -0.095, 0.094, 0.06, d * 0.22); cizgi(c, "rgba(120,100,76,.6)", 0.024, [d * 0.05, -0.2], [d * 0.14, -0.235], [d * 0.24, -0.19]); oval(c, "rgba(190,110,90,.22)", d * 0.19, 0.06, 0.07, 0.06); } cizgi(c, "rgba(120,100,76,.65)", 0.022, [0, -0.1], [-0.035, 0.08], [0.02, 0.1]); cizgi(c, "#5a3a34", 0.026, [-0.09, 0.24], [0, 0.225], [0.09, 0.24]); cizgi(c, "#8a1a1e", 0.026, [0.14, 0], [0.13, 0.12], [0.145, 0.24]); c.restore(); }
export function aynaArt(c, w, h, t, maskeli, elIzi, n = 0) { yerDur(c, w, h, "hamam", 1240, [736, 370, 420]); kat(c, w, h, () => {
  const u = 0.5 + 0.5 * Math.sin(t * 0.8); if (n === 2) karart(c, 320, 150, 420, [0, "#e8f0ff"], [0.3, "#8a94b8"], [0.7, "#4a4468"], [1, "#2c2644"]); M.sabit(c, "geceayna", 640, 300, g => ayna(g, 320, 157, 232, 262));
  c.save(); M.kemerYol(c, 204, 436, 26, 94, 288); c.clip(); c.globalAlpha = 0.3 + 0.6 * u; maskeli(c, 306, 300, 226, t, u); c.globalAlpha = 1; kut(c, `rgba(186,206,212,${0.4 - 0.2 * u})`, 200, 20, 240, 270); elIzi(c, 384, 128, 82, 0.9); for (let i = 0; i < 7; i++) { const y = 34 + ((rs(i) * 250 + t * (5 + i * 2)) % 250); oval(c, "rgba(240,250,252,.8)", 218 + rs(i + 5) * 204, y, 1.8, 3); cizgi(c, "rgba(60,84,94,.28)", 1.6, [218 + rs(i + 5) * 204, y - 26], [218 + rs(i + 5) * 204, y - 3]); } if (n === 2) isik(c, 320, 150, 170, "200,226,255", 0.3); c.restore();
  for (let i = 0; i < 6; i++) isik(c, 40 + i * 112 + Math.sin(t * 0.4 + i) * 20, 292, 84, "236,240,238", 0.3);
}); }
export function aynaSon(c, w, h, t, yunus) { yerDur(c, w, h, "hamam", 1240, [900, 420, 460]); kat(c, w, h, () => {
  karart(c, 420, 110, 470, [0, "#ffe9c4"], [0.4, "#d69a70"], [0.8, "#6e4a58"], [1, "#4a344c"]); isik(c, 420, 130, 230, "255,150,70", 0.24); sen(c, 156, 22, 1, t, "saskin"); const s = 288, X = 456, Y = 322; drawTalker(c, X, Y, s, "sen", { look: yunus, expr: "endiseli", exprT: 9, t, seed: 5, talk: 0, dir: -1, eller: [[-0.16, -0.16, -0.25, 0.03, "fist", 0], [0.14, -0.16, 0.25, 0.03, "fist", 0]] });
  const my = Y - s * 0.17; maske(c, X - 4, my, 104); for (const d of [-1, 1]) drawHand(c, X + d * s * 0.15 - 2, my + 26, -Math.PI / 2 - d * 0.55, 44, "fist", { skin: yunus.skin, side: -d }); for (let i = 0; i < 5; i++) isik(c, 60 + i * 130 + Math.sin(t * 0.4 + i) * 20, 296, 80, "255,226,196", 0.22);
}); }

// ---- kör kuyu (kuyu.js)
function kuyuDur(g) {   // taş bilezikli kuyu, üstünde çıkrık
  const X = 320, Y = 172, r = 104, q = 31, H = 92; gol(g, X + 14, Y + H + 6, r * 1.3, q * 1.1, 0.5); const dir = d => { kut(g, yatay(g, X + d * 104 - 9, X + d * 104 + 9, "#8a5c36", [0.4, "#6a4224"], [1, "#331a0c"]), X + d * 104 - 9, 8, 18, 196); for (let i = 0; i < 5; i++) cizgi(g, "rgba(30,14,6,.35)", 1, [X + d * 104 - 6 + i * 3, 12], [X + d * 104 - 5 + i * 3, 198]); cizgi(g, "#5a3820", 8, [X + d * 104, 62], [X + d * 74, 30]); }; dir(-1); dir(1);
  M.tahta(g, X - 134, 2, 268, 16, "#6f4628", 16, { uzun: 1, toh: 3 }); const govde = () => { g.beginPath(); g.moveTo(X - r, Y); g.lineTo(X - r * 1.03, Y + H); g.ellipse(X, Y + H, r * 1.03, q * 1.03, 0, Math.PI, 0, true); g.lineTo(X + r, Y); g.ellipse(X, Y, r, q, 0, 0, Math.PI); g.closePath(); }; g.save(); govde(); g.clip(); kut(g, "#4d473f", X - r * 1.1, Y - q, r * 2.2, H + q * 3);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const a = Math.PI * (i + (j % 2) * 0.5) / 11, b = a + Math.PI / 11, P = (u, v) => [X - Math.cos(u) * r * (1 + v * 0.0003), Y + v + Math.sin(u) * q], y0 = j * 24 - 2, y1 = y0 + 22.4, k = 0.62 + 0.38 * Math.sin((a + b) / 2) - (Math.cos((a + b) / 2) < 0 ? 0.16 : 0), v = 150 + rs(i * 3 + j * 7) * 44; cokgen(g, `rgb(${v * k | 0},${v * k * 0.96 | 0},${v * k * 0.88 | 0})`, [P(a + 0.008, y0), P((a + b) / 2, y0), P(b - 0.008, y0), P(b - 0.008, y1), P((a + b) / 2, y1), P(a + 0.008, y1)]); cizgi(g, "rgba(255,250,230,.16)", 1.4, P(a + 0.02, y0 + 1), P((a + b) / 2, y0 + 1), P(b - 0.02, y0 + 1)); }
  for (let i = 0; i < 12; i++) oval(g, `rgba(74,100,52,${0.16 + rs(i) * 0.2})`, X - r + rs(i + 3) * r * 2, Y + H + 14 - rs(i + 9) * 26, 6 + rs(i) * 16, 3 + rs(i + 5) * 6); g.restore();
  oval(g, "#5e574c", X, Y + 5, r * 1.09, q * 1.12); oval(g, dusey(g, Y - q, Y + q, "#a59c8c", "#e0d8c6"), X, Y, r * 1.09, q * 1.12); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; cizgi(g, "rgba(60,50,40,.45)", 1.3, [X + Math.cos(a) * r * 0.8, Y + Math.sin(a) * q * 0.8], [X + Math.cos(a) * r * 1.08, Y + Math.sin(a) * q * 1.11]); } oval(g, "#6a6254", X, Y, r * 0.82, q * 0.82); oval(g, "#07060c", X, Y + 2.4, r * 0.79, q * 0.78); g.save(); g.beginPath(); g.ellipse(X, Y + 2.4, r * 0.79, q * 0.78, 0, 0, TAU); g.clip(); for (let i = 0; i < 9; i++) { const a = -Math.PI * i / 9, b = -Math.PI * (i + 1) / 9; cokgen(g, `rgba(120,112,100,${0.3 + rs(i) * 0.2})`, [[X + Math.cos(a) * r * 0.79, Y + 2 + Math.sin(a) * q * 0.78], [X + Math.cos(b) * r * 0.79, Y + 2 + Math.sin(b) * q * 0.78], [X + Math.cos(b) * r * 0.76, Y + 15 + Math.sin(b) * q * 0.7], [X + Math.cos(a) * r * 0.76, Y + 15 + Math.sin(a) * q * 0.7]]); } g.restore();
  // çıkrık: iki direk arasında dönen tomruk, kolu, sarılı ip
  kut(g, dusey(g, 44, 68, "#a8764a", [0.4, "#7a4e2c"], [1, "#3a1e0e"]), X - 100, 44, 214, 24); for (let i = 0; i < 9; i++) kut(g, dusey(g, 41, 71, "#e0c48c", "#8a6a38"), X - 26 + i * 6, 41, 5.2, 30); cizgi(g, "#2a2428", 6, [X + 112, 56], [X + 136, 56]); cizgi(g, "#2a2428", 6, [X + 136, 56], [X + 136, 92]); cizgi(g, "#7a4e2c", 9, [X + 134, 94], [X + 156, 94]);
}
export function kuyuArt(c, w, h, t, n = 0) { yerDur(c, w, h, "avlu", 1300, [560, 620, 640], { film: () => {}, dar: 1, ad: "bos" }); kat(c, w, h, () => {
  const X = 320, Y = 172, u = 0.5 + 0.5 * Math.sin(t * 1.4), g0 = n === 2 ? 0.75 : 0.45; boyali(c, "#7680bc", g => M.sabit(g, "gecekuyu", 640, 300, kuyuDur)); const s = Math.sin(t * 1.1) * 2.4; c.strokeStyle = "#8a7a62"; c.lineWidth = 4; c.beginPath(); c.moveTo(X, 70); c.quadraticCurveTo(X + s, 120, X + s * 0.6, Y + 12); c.stroke(); c.save(); c.beginPath(); c.ellipse(X, Y + 2.4, 82, 24, 0, 0, TAU); c.clip(); c.globalCompositeOperation = "lighter"; isik(c, X, Y + 16, 90, "90,220,214", g0 * (0.6 + 0.4 * u)); c.restore(); for (const d of [-1, 1]) oval(c, `rgba(255,170,100,${0.85 * u})`, X + d * 13, Y + 12, 4, 2.4);
  c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 7; i++) { const q = (t * 0.13 + i / 7) % 1; isik(c, X + Math.sin(t * 0.7 + i * 2) * (16 + q * 46), Y - q * 150, 22 + q * 42, "130,190,214", 0.2 * Math.sin(q * Math.PI)); } if (n === 2) isik(c, X, Y - 30, 150, "120,226,214", 0.2 + 0.1 * u); c.restore();
}); }
// Dehlizde mum ışığında liste okuyan mühürdar; parmağında siyah taşlı yüzük
export function kuyuSon(c, w, h, t, muhurdar) { kat(c, w, h, () => {
  M.sabit(c, "gecehucre", 640, 300, g => { M.tasDuvar(g, 0, 0, 640, 300, "#8a7a68", 32, 9); g.fillStyle = "#0a0609"; M.kemerYol(g, 40, 236, 30, 132, 304); g.fill(); M.kemerTas(g, 40, 236, 30, 132, 20, 13, "#b4a07e", "#907858"); }); karart(c, 330, 176, 420, [0, "#fff0d0"], [0.34, "#dca67c"], [0.7, "#6e5868"], [1, "#2c2642"]);
  const isikta = g => { const k = g.createRadialGradient(330, 170, 16, 330, 170, 330); k.addColorStop(0, "#fff4dc"); k.addColorStop(0.5, "#d8ac8c"); k.addColorStop(1, "#4c4668"); return k; }, s = 300, X = 474, Y = 324, el = [[-0.17, -0.17, -0.265, 0.02, "fist", 0], [0.13, -0.17, 0.255, 0.02, "fist", 0]]; boyali(c, isikta, g => {
    drawTalker(g, X, Y, s, "sen", { look: muhurdar, expr: "supheli", exprT: 9, t, seed: 5, talk: 0.5, dir: -1, eller: el }); const x = X - 6, y = Y - s * 0.28; g.save(); g.translate(x, y); g.rotate(-0.03); cokgen(g, "rgba(20,8,6,.35)", [[-40, 4], [48, 2], [50, 112], [-36, 112]]); cokgen(g, dusey(g, 0, 110, "#fbf0d2", "#dcc696"), [[-44, 0], [44, -2], [45, 112], [-42, 112]]); for (let i = 0; i < 6; i++) { cizgi(g, "rgba(90,64,40,.6)", 2.2, [-32, 16 + i * 14], [16 + rs(i) * 14, 15.4 + i * 14]); if (i < 5) cizgi(g, "rgba(150,30,30,.75)", 2, [-36, 17 + i * 14], [30, 13.5 + i * 14]); } g.restore();
    for (const d of [-1, 1]) drawHand(g, X + (d < 0 ? -0.168 : 0.128) * s, Y - 0.15 * s, -Math.PI / 2 - d * 0.42, 46, "fist", { skin: muhurdar.skin, side: -d }); const px = X - 0.168 * s + 11, py = Y - 0.15 * s - 19; cizgi(g, "#e0b050", 4, [px - 8, py + 2], [px + 7, py - 1]); oval(g, "#caa04c", px - 1, py - 1, 6.6, 5.6); oval(g, "#08060c", px - 1, py - 1, 5, 4.2); oval(g, "#fff", px - 2.6, py - 2.6, 1.2);
    drawTalker(g, 120, 330, 268, "sen", { expr: "saskin", exprT: 9, t, seed: 2, talk: 0, dir: 1 }); });
  gol(c, 322, 296, 40, 6, 0.5); semadan(c, 322, 300, 74); M.mum(c, 322, 222, 8.4, t); isik(c, 322, 206, 190, SICAK, 0.24 + 0.03 * Math.sin(t * 9));
}); }

// ---- gece avlusunda taş satranç masası (hayalet.js)
export function satrancMasa(g) {
  gol(g, 320, 300, 150, 20, 0.5); M.mermer(g, 284, 268, 72, 40, "#b9b2a6", 1.6, 5); kut(g, yatay(g, 284, 356, "rgba(255,255,255,.25)", [0.4, "rgba(0,0,0,0)"], [1, "rgba(20,12,20,.5)"]), 284, 268, 72, 40); cokgen(g, "#8e877c", [[190, 262], [450, 262], [444, 280], [196, 280]]); cokgen(g, dusey(g, 224, 262, "#c9c2b4", "#e4ddcd"), [[214, 224], [426, 224], [450, 262], [190, 262]]); cizgi(g, "rgba(255,255,255,.7)", 1.6, [191, 262], [449, 262]); for (let i = 0; i < 9; i++) cizgi(g, "rgba(110,100,92,.35)", 1, [210 + rs(i) * 210, 228 + rs(i + 5) * 30], [226 + rs(i) * 210, 230 + rs(i + 5) * 30]);
  cokgen(g, "#4a2a14", [[245, 229], [395, 229], [412, 258], [228, 258]]); cokgen(g, "#caa04c", [[247, 230], [393, 230], [409, 257], [231, 257]]); const P = (a, b) => { const y = 231 + b * 3.1, e = 72 + b * 1.95; return [320 + (a - 4) / 4 * e, y]; }; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) cokgen(g, (i + j) & 1 ? "#7a4a28" : "#ecd8ae", [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]); return P;
}
// Alçak oymalı iskemle: (x, y) taban ortası, e yarı en
export function iskemle(g, x, y, e, b) { gol(g, x, y + 2, e * 1.25, 9, 0.45); for (const [d, k, r] of [[-0.7, 0.92, "#3c2010"], [0.7, 0.92, "#3c2010"], [-0.86, 1, "#6a4022"], [0.86, 1, "#5a341a"]]) { const X = x + d * e; cokgen(g, yatay(g, X - 6, X + 6, acik(r, 0.2), koyu(r, 0.3)), [[X - 5, y - b], [X + 5, y - b], [X + 7, y * k + (1 - k) * (y - b)], [X - 7, y * k + (1 - k) * (y - b)]]); } kut(g, "#4a2814", x - e * 0.84, y - b * 0.42, e * 1.68, 6); cokgen(g, "#8a5c36", [[x - e * 0.86, y - b - 9], [x + e * 0.86, y - b - 9], [x + e, y - b + 4], [x - e, y - b + 4]]); cokgen(g, "#a81f2c", [[x - e * 0.76, y - b - 12], [x + e * 0.76, y - b - 12], [x + e * 0.88, y - b], [x - e * 0.88, y - b]]); kut(g, "#caa04c", x - e, y - b + 3, e * 2, 3); }

// Oyunların arkasındaki saray yeri: tuvalin tamamını kaplar, bir kez boyanır (oyunun kendi ölçeğinden bağımsız)
export const arkaYer = (c, id, m, kam, o) => { const k = c.canvas; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); yerDur(c, k.width, k.height, id, m, kam, o); c.restore(); };
export const BOSAVLU = { film: () => {}, dar: 1, ad: "bos" }, GENISAVLU = { film: () => {}, ad: "genis" };
// İskemlede oturan, kukuletası önüne inmiş karaltı: sola, masaya dönüktür. (x, y) yerdeki yeri, s oturan boyu · k 0…1 ne kadar belirgin · of: gözleri kızarır · el: masaya uzanan kol
export function golgeAdam(c, x, y, s, t, k, of = 0, el = 1) {
  const n = Math.sin(t * 1.2) * 0.006, ga = c.globalAlpha; c.save(); c.globalAlpha = ga * Math.min(0.97, 0.24 + 0.76 * k + 0.04 * Math.sin(t * 1.4)); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = "round";
  const g = c.createLinearGradient(-0.3, -0.9, 0.34, -0.1); g.addColorStop(0, "#1a2146"); g.addColorStop(0.45, "#10152e"); g.addColorStop(1, "#070918"); const kenar = (r = `rgba(140,166,240,${0.3 + 0.3 * k})`, w = 0.012) => { c.strokeStyle = r; c.lineWidth = w; c.stroke(); };
  // pelerin: sırt, etek, öne çıkan dizler
  c.beginPath(); c.moveTo(0.06, -0.79 + n); c.bezierCurveTo(0.2, -0.76, 0.25, -0.62, 0.25, -0.46); c.bezierCurveTo(0.25, -0.3, 0.28, -0.14, 0.31, -0.01); c.quadraticCurveTo(0, 0.02, -0.38, -0.01); c.bezierCurveTo(-0.35, -0.14, -0.41, -0.26, -0.38, -0.35); c.bezierCurveTo(-0.34, -0.42, -0.24, -0.42, -0.17, -0.43); c.bezierCurveTo(-0.19, -0.55, -0.19, -0.7, -0.09, -0.79 + n); c.closePath(); c.fillStyle = g; c.fill(); kenar();
  c.strokeStyle = "rgba(120,144,214,.2)"; c.lineWidth = 0.01; for (const [a, b, d, e, f, h] of [[-0.3, -0.38, -0.27, -0.2, -0.3, -0.03], [-0.16, -0.41, -0.12, -0.2, -0.14, -0.02], [0.02, -0.4, 0.06, -0.2, 0.04, -0.02], [0.16, -0.5, 0.18, -0.24, 0.2, -0.02]]) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, h); c.stroke(); }
  if (el) { c.beginPath(); c.moveTo(0.06, -0.72); c.bezierCurveTo(-0.02, -0.72, -0.14, -0.6, -0.24, -0.55); c.lineTo(-0.41, -0.545); c.quadraticCurveTo(-0.45, -0.5, -0.41, -0.46); c.bezierCurveTo(-0.28, -0.44, -0.1, -0.4, 0.02, -0.42); c.bezierCurveTo(0.12, -0.46, 0.14, -0.66, 0.06, -0.72); c.closePath(); c.fillStyle = "#141a38"; c.fill(); kenar(undefined, 0.01); for (let i = 0; i < 4; i++) { c.strokeStyle = "#9fb0ea"; c.lineWidth = 0.017; c.beginPath(); c.moveTo(-0.42, -0.525 + i * 0.018); c.lineTo(-0.5 + i * 0.012, -0.5 + i * 0.02); c.stroke(); } }
  // kukuleta ve içindeki karanlık
  c.beginPath(); c.moveTo(0.16, -0.72); c.bezierCurveTo(0.21, -0.84, 0.17, -1 + n, 0.02, -1.03 + n); c.bezierCurveTo(-0.1, -1.04 + n, -0.18, -0.95 + n, -0.175, -0.83 + n); c.bezierCurveTo(-0.17, -0.75, -0.12, -0.7, -0.06, -0.69); c.quadraticCurveTo(0.06, -0.67, 0.16, -0.72); c.closePath(); c.fillStyle = g; c.fill(); kenar(); c.fillStyle = "#03040b"; c.beginPath(); c.ellipse(-0.075, -0.855 + n, 0.085, 0.115, 0.12, 0, TAU); c.fill(); kenar("rgba(150,176,250,.28)", 0.009);
  c.restore(); c.save(); c.globalAlpha = ga; const G = k01(0.3 + k * 0.7 + of), kp = 1 + 1.6 * k01(Math.sin(t * 0.7) * 9 + 8); for (const q of [-0.115, -0.045]) { const X = x + q * s, Y = y + (-0.865 + n) * s; isik(c, X, Y, (0.06 + of * 0.06) * s, of > 0.1 ? "255,120,90" : "170,200,255", G); oval(c, `rgba(232,240,255,${G})`, X, Y, s * 0.011, s * 0.0045 * kp); } c.restore();
}
const KIZ = [840, 586, 640];
// o.k: karaltının koyuluğu (0 boş iskemle) · o.resim(harf): satranç taşının resmi
export function hayaletArt(c, w, h, t, o = {}) { yerDur(c, w, h, "avlu", 1300, KIZ, BOSAVLU); kat(c, w, h, () => {
  let P; karart(c, 300, 214, 420, [0, "#fff2d8"], [0.35, "#e0c8c0"], [0.75, "#8e8cb4"], [1, "#6a6c9c"]); boyali(c, "#a8aad8", g => iskemle(g, 498, 296, 36, 54)); golgeAdam(c, 498, 292, 182, t, o.k ?? 0.4);
  M.sabit(c, "gecemasa", 640, 300, g => { satrancMasa(g); geceBoya(g, "#c2b6c4"); }); P = (a, b) => [320 + (a - 4) / 4 * (72 + b * 1.95), 231 + b * 3.1]; const T = [["k", 6, 0.6], ["r", 5, 0.6], ["b", 3, 1.6], ["Q", 2, 4.4], ["R", 4, 5.6], ["K", 1, 6.4]], u = (t * 0.5) % 2, a = u < 1 ? 4.6 - 1.6 * (u * u * (3 - 2 * u)) : 3, z = u < 1 ? Math.sin(u * Math.PI) * 13 : 0;
  const tas = (p, i, j, yk = 0) => { const r = o.resim(p), [x, y] = P(i + 0.5, j + 0.6), s = 34 + j * 0.9; oval(c, `rgba(20,8,6,${0.45 - yk * 0.015})`, x + 1.5, y, 10, 2.8); if (r.complete && r.naturalWidth) c.drawImage(r, x - s / 2, y - s * 0.98 - yk, s, s * 1.05); };
  const L = [...T.map(([p, i, j]) => [p, i, j, 0]), ["n", a, 2.8, z]].sort((p, q) => p[2] - q[2]); for (const [p, i, j, yk] of L) { if (p === "n") { const [x, y] = P(i + 0.5, j + 0.6); isik(c, x, y - 18 - yk, 40, "150,176,255", 0.6); } tas(p, i, j, yk); }
  gol(c, 214, 251, 18, 4, 0.4); semadan(c, 214, 251, 30); M.mum(c, 214, 218, 5.4, t); isik(c, 214, 208, 150, SICAK, 0.3 + 0.03 * Math.sin(t * 9));
  boyali(c, g => { const k = g.createRadialGradient(214, 210, 10, 214, 210, 260); k.addColorStop(0, "#fff4e0"); k.addColorStop(0.5, "#d8b4a8"); k.addColorStop(1, "#7678ac"); return k; }, g => { gol(g, 118, 297, 42, 7, 0.5); person(g, 118, 297, 206, { ...ME, act: "stand", dir: 1, t, seed: 2, armTo: [0.2, -0.52], backTo: [-0.03, -0.5], frontPose: "open", expr: "saskin" }); });
}); }
// Son: Bekir Ağa kukuletasını indirmiş, elindeki mıknatıs taşını gösteriyor
export function hayaletSon(c, w, h, t, bekir, resim) { yerDur(c, w, h, "avlu", 1300, [880, 540, 640], BOSAVLU); kat(c, w, h, () => {
  karart(c, 318, 196, 430, [0, "#fff0d2"], [0.4, "#c8a49c"], [0.8, "#6c6a9a"], [1, "#4c4c7c"]); const isikta = g => { const k = g.createRadialGradient(318, 190, 20, 318, 190, 360); k.addColorStop(0, "#fff6e4"); k.addColorStop(0.55, "#e2bca4"); k.addColorStop(1, "#7a74a4"); return k; }, s = 296, X = 486, Y = 330;
  boyali(c, isikta, g => { drawTalker(g, 132, 326, 296, "sen", { expr: "mutlu", exprT: 9, t, seed: 2, talk: 0, dir: 1 }); g.fillStyle = "#232b4c"; g.beginPath(); g.moveTo(X - s * 0.2, Y - s * 0.42); g.bezierCurveTo(X - s * 0.2, Y - s * 0.62, X + s * 0.2, Y - s * 0.62, X + s * 0.2, Y - s * 0.42); g.closePath(); g.fill(); drawTalker(g, X, Y, s, "sen", { look: bekir, expr: "sakin", exprT: 9, t, seed: 6, talk: 0, dir: -1, eller: [[-0.02, -0.25, -0.24, -0.03, "open", 0], [0.2, -0.3, 0.27, -0.03, "fist", 0]] }); });
  // mıknatıs taşı: pirinç bilezikli kara taş, ucunda iki çivi asılı
  const mx = X - 0.2 * s, my = Y - 0.375 * s; cokgen(c, "#2a2a34", [[mx - 17, my + 4], [mx - 13, my - 14], [mx + 3, my - 19], [mx + 17, my - 9], [mx + 15, my + 8], [mx - 3, my + 13]]); cokgen(c, "#4a4a58", [[mx - 13, my - 13], [mx + 3, my - 18], [mx + 6, my - 5], [mx - 9, my]]); cizgi(c, "#d8a848", 4, [mx - 16, my - 2], [mx, my + 3], [mx + 16, my - 1]); drawHand(c, X - 0.2 * s, Y - 0.29 * s, -Math.PI / 2 - 0.12, 46, "fist", { skin: bekir.skin, side: 1 }); for (const [d, a] of [[-19, 0.5], [-22, -0.2]]) { c.save(); c.translate(mx + d, my - 5 + (a < 0 ? 9 : 0)); c.rotate(a + Math.sin(t * 2 + a) * 0.06); cizgi(c, "#a8acb8", 2.4, [0, 0], [-15, 4]); c.restore(); }
  M.sabit(c, "gecetahta", 640, 300, g => { cokgen(g, dusey(g, 262, 300, "#cfc6b6", "#a89e92"), [[150, 262], [490, 262], [540, 304], [100, 304]]); cizgi(g, "rgba(255,255,255,.6)", 1.6, [152, 262], [488, 262]); const Q = (a, b) => { const y = 266 + b * 5, e = 116 + b * 4.6; return [320 + (a - 4) / 4 * e, y]; }; cokgen(g, "#4a2a14", [[196, 262], [444, 262], [486, 304], [154, 304]]); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) cokgen(g, (i + j) & 1 ? "#7a4a28" : "#ecd8ae", [Q(i, j), Q(i + 1, j), Q(i + 1, j + 1), Q(i, j + 1)]); geceBoya(g, "#e4cab4"); });
  for (const [p, i, j] of [["n", 0.6, 0], ["k", 5.2, 0.4], ["p", 6.9, 2], ["Q", 1.6, 2.4]]) { const r = resim(p), y = 266 + (j + 0.6) * 5, x = 320 + (i + 0.5 - 4) / 4 * (116 + j * 4.6), q = 50 + j * 2; oval(c, "rgba(20,8,6,.45)", x + 2, y, 14, 4); if (r.complete && r.naturalWidth) c.drawImage(r, x - q / 2, y - q * 0.98, q, q * 1.05); }
  gol(c, 318, 262, 26, 5, 0.4); semadan(c, 318, 263, 40); M.mum(c, 318, 220, 6.6, t); isik(c, 318, 206, 170, SICAK, 0.24 + 0.03 * Math.sin(t * 9));
}); }

// ---- şahin (sahin.js)
// Açılmış mektup: kat izleri, yazı satırları, altta gözlü mühür. (x, y) orta
export function acikMektup(c, x, y, en, boy, a = 0) {
  c.save(); c.translate(x, y); c.rotate(a); const W = en / 2, H = boy / 2; cokgen(c, "rgba(20,8,6,.35)", [[-W + 4, -H + 5], [W + 4, -H + 3], [W + 5, H + 5], [-W + 5, H + 6]]); cokgen(c, dusey(c, -H, H, "#fdf4dc", [0.5, "#f2e4c0"], [1, "#dcc696"]), [[-W, -H], [W, -H - 1], [W + 1, H], [-W + 1, H + 1]]); for (const q of [-0.34, 0.34]) { cizgi(c, "rgba(120,90,50,.35)", 1, [-W, q * boy], [W, q * boy]); cizgi(c, "rgba(255,255,255,.5)", 1, [-W, q * boy + 1.2], [W, q * boy + 1.2]); }
  for (let i = 0; i < 7; i++) { const Y = -H + boy * (0.13 + i * 0.1); let X = -W + en * 0.1; for (let j = 0; X < W - en * (i === 6 ? 0.5 : 0.12); j++) { const L = en * (0.06 + rs(i * 9 + j) * 0.12); cizgi(c, "rgba(52,30,18,.78)", en * 0.017, [X, Y], [Math.min(X + L, W - en * 0.1), Y - en * 0.004]); X += L + en * 0.035; } }
  const X = W * 0.5, Y = H - boy * 0.13, r = en * 0.085; c.globalAlpha = 0.85; oval(c, "#2c1a2a", X, Y, r, r); oval(c, "#f2e4c0", X, Y, r * 0.74, r * 0.42); oval(c, "#2c1a2a", X, Y, r * 0.3, r * 0.34); c.restore();
}
// Şehzadenin deri eldivenli yumruğunda şahin. o.sol: öteki kol, o.bas: kuşun başını kaldırması
function sahinli(c, x, h, t, expr, o = {}) {
  const s = 296, Y = 300 + h, X = x + 0.33 * s, y = Y - 0.3 * s, deri = "#a87444"; drawTalker(c, x, Y, s, "sen", { expr, exprT: 9, t, seed: 2, talk: 0, dir: 1, gaze: o.gaze, eller: [o.sol || null, [0.33, -0.3, 0.3, 0.02, "fist", 0]] });
  cokgen(c, yatay(c, X - 24, X + 24, koyu(deri, 0.24), [0.4, acik(deri, 0.14)], [1, koyu(deri, 0.42)]), [[X - 14, y - 2], [X + 14, y - 2], [X + 23, y + 36], [X - 23, y + 36]]); cizgi(c, "#5e3a1c", 2, [X - 22, y + 33], [X + 22, y + 33]); for (let i = 0; i < 5; i++) cizgi(c, "#5e3a1c", 1.4, [X - 19 + i * 9, y + 36], [X - 20 + i * 9.6, y + 46]);
  sahin(c, X + 3, y - 34, 3.05, t, { bas: o.bas, zil: 1 }); drawHand(c, X, y, -Math.PI / 2, 48, "fist", { skin: deri, side: 1 });
}
const dalCiz = (c, L, w0, w1) => { for (let i = 0; i < L.length - 1; i++) { const a = w0 + (w1 - w0) * i / (L.length - 1), b = w0 + (w1 - w0) * (i + 1) / (L.length - 1), [x, y] = L[i], [X, Y] = L[i + 1]; cokgen(c, "#5c4632", [[x, y - a], [X, Y - b], [X, Y + b], [x, y + a]]); cokgen(c, "#8a7258", [[x, y - a], [X, Y - b], [X, Y - b * 0.2], [x, y - a * 0.2]]); oval(c, "#5c4632", X, Y, b, b); } };
const YAPRAK = { kis: null, guz: ["#c88a34", "#a8642a", "#d8a84a"], bahar: ["#7cae4c", "#94c25e", "#5e9440"], yaz: ["#4e8a3c", "#6aa44c", "#3a7030"] };
function cinarDali(g) {   // sağdan uzanan çınar dalı
  dalCiz(g, [[660, 224], [560, 214], [470, 210], [380, 213], [318, 206]], 15, 5); dalCiz(g, [[560, 214], [520, 176], [496, 150]], 7, 3); dalCiz(g, [[470, 210], [430, 240], [398, 252]], 6, 2.4); const R = YAPRAK[mevsimAdi()]; if (!R) { M.karYama(g, 520, 201, 62, 5, 3); return; }
  for (let i = 0; i < 74; i++) { const u = rs(i * 5), [ax, ay] = u < 0.44 ? [500 + rs(i) * 150, 130 + rs(i + 9) * 60] : u < 0.7 ? [380 + rs(i) * 70, 236 + rs(i + 9) * 34] : [560 + rs(i) * 90, 214 + rs(i + 9) * 60], q = 8 + rs(i + 3) * 8, a = rs(i + 7) * TAU, r = R[i % 3]; g.save(); g.translate(ax, ay); g.rotate(a); cokgen(g, r, [[0, q * 0.6], [-q * 0.5, q * 0.2], [-q * 0.9, q * 0.1], [-q * 0.45, -q * 0.18], [-q * 0.5, -q * 0.8], [0, -q * 0.44], [0, -q], [q * 0.12, -q * 0.44], [q * 0.5, -q * 0.8], [q * 0.45, -q * 0.18], [q * 0.9, q * 0.1], [q * 0.5, q * 0.2]]); cizgi(g, "rgba(255,255,220,.25)", 0.8, [0, q * 0.6], [0, -q * 0.8]); g.restore(); }
}
// n 0: bahçeye konan yaralı şahin · 1: yumrukta, göğe bakıyor; yukarıda kartal · 2: akşam, kuzgun mektup taşıyor. kartal(c, x, y, s): sahin.js'in süzülen kuşu
export function sahinArt(c, w, h, t, n, kartal) {
  if (!n) { yerDur(c, w, h, "bahce", 840, [250, 262, 440]); kat(c, w, h, () => { kut(c, "rgba(255,246,220,.12)", 0, 0, 640, 300); M.sabit(c, "gecedal|" + mevsimAdi(), 640, 300, cinarDali); sahin(c, 420, 206, 3.5, t, { dir: -1, yarali: 1, zil: 1 }); sen(c, 150, 24, 0.99, t, "endiseli"); }); return; }
  yerDur(c, w, h, "bahce", n === 1 ? 850 : 1092, [998, 172, 392]); kat(c, w, h, () => {
    if (n === 1) { const x = 470 + Math.cos(t * 0.45) * 84, y = 62 + Math.sin(t * 0.45) * 22; kartal(c, x, y, 40, 0.16 * Math.sin(t * 1.3), Math.cos(t * 0.45) * 0.3); sahinli(c, 150, 26, t, "dusunceli", { bas: 0.5 + 0.06 * Math.sin(t * 0.8) }); }
    else { const u = (t * 0.09) % 1.3, x = 250 + u * 400; kuzgun(c, x, 116 - Math.sin(u * 2.6) * 30, 1.9, t, { uc: 1, pence: g => katliMektup(g, -1, 5, 24, 0.12, { muhur: 1, ip: "#8a1f2c" }) }); sahinli(c, 132, 28, t, "sogukkanli", { bas: 0.16 }); }
  }); }
export function sahinSon(c, w, h, t) { yerDur(c, w, h, "bahce", 1092, [998, 172, 392]); kat(c, w, h, () => {
  sahinli(c, 206, 24, t, "saskin"); acikMektup(c, 494, 158, 172, 214, 0.05 + Math.sin(t * 0.6) * 0.01); for (const [x, y, a] of [[372, 74, 0.6], [590, 60, -0.5]]) { const q = (t * 0.12 + a) % 1; c.save(); c.translate(x + Math.sin(t * 1.1 + a * 9) * 14, y + ((q + 1) % 1) * 200); c.rotate(a + Math.sin(t * 1.1) * 0.4); oval(c, "#15131e", 0, 0, 5, 19); cizgi(c, "#4f5580", 1, [0, -18], [0, 24]); c.restore(); }
}); }

// ---- sır duvarı (sirduvar.js)
// Kilitli kapı açılmış: içerisi karanlık, eşikte kavuklu biri, parmağında siyah taşın parıltısı; mum sönmek üzere
export function acikKapi(c, w, h, t, kim) { kat(c, w, h, () => {
  const f = 0.62 + 0.38 * Math.abs(Math.sin(t * 7.3) * Math.sin(t * 4.1)), X = KX + 116, Y = KY + 8, S = 190; M.sabit(c, "gecekapi|1", 640, 300, g => kapiDur(g, 1)); c.save(); M.kemerYol(c, KX + 74, KX1, KT + 6, 58, KY + 1); c.clip(); kut(c, dusey(c, KT, KY, "#0a0d1e", "#15162c"), KX + 74, KT, 74, KY); isik(c, KX1 - 8, 64, 96, "120,150,230", 0.22);
  boyali(c, "#5a62a0", g => person(g, X, Y, S, { ...kim, act: "stand", dir: -1, t, seed: 5, armTo: [0.16, -0.62], backTo: [-0.02, -0.5], frontPose: "fist" })); c.restore();
  karart(c, 128, 160, 400 + 90 * f, [0, "#ffe9c6"], [0.28, "#c8946e"], [0.62, "#5e5486"], [1, "#24264c"]); const px = X - 0.165 * S, py = Y - 0.645 * S, q = 0.6 + 0.4 * Math.sin(t * 2.6); isik(c, px, py, 30, "170,205,255", 0.8 * q); cizgi(c, `rgba(236,244,255,${q})`, 1.8, [px - 11 * q, py], [px + 11 * q, py]); cizgi(c, `rgba(236,244,255,${q})`, 1.8, [px, py - 11 * q], [px, py + 11 * q]); sehpaMum(c, 128, 268, t, 0.7 * f + 0.2); isik(c, 128, 172, 150, SICAK, 0.18 * f); for (let i = 0; i < 5; i++) { const u = (t * 0.35 + i / 5) % 1; isik(c, 128 + Math.sin(u * 7 + i) * 7 * u, 164 - u * 70, 7 + u * 13, "190,190,204", 0.24 * (1 - u) * (1 - f) * 2); }
}); }
// Yatak odasının penceresine konmuş kuzgun, gagasında gözlü mühürlü mektup
export function kuzgunMektup(c, w, h, t) { yerDur(c, w, h, "yatak", 640, [600, 372, 400]); kat(c, w, h, () => { kuzgun(c, 298, 263, 4, t, { gaga: g => katliMektup(g, 3, 6, 25, 0.35 + Math.sin(t * 2.2) * 0.04, { goz: 1, ip: "#1c141c" }) }); }); }
// Kâğıtlardan çıkan bütün kırmızı ipler tek yüzükte birleşir; solda sen, sağda yakalanmış Mühürdar
const IPUCU = [[34, 40, -0.12], [222, 34, 0.08], [434, 30, -0.07], [604, 46, 0.12], [320, 226, 0.04]];
function sirDur(g) {
  M.tasDuvar(g, 0, 0, 640, 300, "#978672", 36, 4); IPUCU.forEach(([x, y, a], i) => { g.save(); g.translate(x, y); g.rotate(a); cokgen(g, "rgba(14,6,6,.45)", [[-25, -8], [31, -8], [32, 62], [-24, 62]]); cokgen(g, dusey(g, -12, 58, "#f8ecce", "#d8c294"), [[-28, -12], [28, -13], [28, 57], [-28, 58]]); g.strokeStyle = g.fillStyle = "#4a2a1a"; g.lineWidth = 2.4; g.lineCap = g.lineJoin = "round"; g.beginPath();
    if (i === 0) { g.arc(-8, 20, 7, 0, TAU); g.moveTo(-1, 20); g.lineTo(17, 20); g.moveTo(11, 20); g.lineTo(11, 28); g.moveTo(17, 20); g.lineTo(17, 27); } else if (i === 1) { g.moveTo(-17, 24); g.quadraticCurveTo(0, 8, 17, 24); g.quadraticCurveTo(0, 38, -17, 24); g.moveTo(5, 23); g.arc(0, 23, 5, 0, TAU); } else if (i === 2) { for (let k = 0; k < 11; k++) { const r = k % 2 ? 6 : 15, q = -Math.PI / 2 + k * Math.PI / 5; g[k ? "lineTo" : "moveTo"](Math.cos(q) * r, 22 + Math.sin(q) * r); } } else if (i === 3) { g.moveTo(-12, 40); g.lineTo(-12, 20); g.quadraticCurveTo(-11, 8, 0, 4); g.quadraticCurveTo(11, 8, 12, 20); g.lineTo(12, 40); g.closePath(); g.moveTo(0, 6); g.lineTo(0, 40); } else { for (let k = 0; k < 4; k++) { g.moveTo(-18, 6 + k * 12); g.lineTo(18, 5 + k * 12); } } g.stroke(); g.restore(); });
}
export function sirSon(c, w, h, t, muhurdar) { kat(c, w, h, () => {
  M.sabit(c, "gecesir", 640, 300, sirDur); const N = [320, 92]; for (const [x, y] of IPUCU) { cizgi(c, "rgba(20,4,8,.4)", 2.6, [x + 3, y - 3], [N[0] + 3, N[1] + 5]); cizgi(c, "#c0343a", 2.4, [x, y - 7], N); oval(c, "#8a1a22", x, y - 7, 4, 4); oval(c, "#ff8a80", x - 1, y - 8.4, 1.3, 1.3); } karart(c, 320, 170, 420, [0, "#fff2d8"], [0.36, "#dcb088"], [0.74, "#776078"], [1, "#352c4c"]);
  const isikta = g => { const k = g.createRadialGradient(320, 180, 16, 320, 180, 330); k.addColorStop(0, "#fff6e2"); k.addColorStop(0.55, "#e2b898"); k.addColorStop(1, "#6e6084"); return k; }; boyali(c, isikta, g => { drawTalker(g, 128, 326, 296, "sen", { expr: "gururlu", exprT: 9, t, seed: 2, talk: 0, dir: 1 }); drawTalker(g, 514, 352, 290, "muhurdar", { look: muhurdar, expr: "endiseli", exprT: 9, t, seed: 5, talk: 0.6, dir: -1 }); });
  isik(c, 320, 122, 96, "150,190,255", 0.42 + 0.1 * Math.sin(t * 2)); yuzuk(c, N[0], N[1] + 24, 33, t, { tas: "#0a0810" }); cizgi(c, "#c0343a", 2.4, N, [N[0] - 5, N[1] + 2]); oval(c, "#3a3038", N[0], N[1] - 3, 5, 5); oval(c, "#a8a0a8", N[0] - 1.4, N[1] - 4.6, 1.7, 1.7);
}); }

// ---- medresenin altındaki aynalı mahzen (isikyolu.js)
function mahzenDur(g) {
  M.tasDuvar(g, 0, 0, 640, 236, "#a49c98", 28, 7); for (let i = 0; i < 4; i++) { const a = 16 + i * 158, b = a + 118; g.fillStyle = dusey(g, 40, 236, "#0c0c16", "#1c1a26"); M.kemerYol(g, a, b, 40, 112, 236); g.fill(); M.kemerTas(g, a, b, 40, 112, 15, 11, "#d2c8b8", "#8c94a4"); if (i < 3) M.sutun(g, b + 20, 104, 238, 11, { renk: "#c4beb8" }); }
  M.yerYuz(g, [236, -30, 670], [304, -210, 850], 900, 200, (q, e, b) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 13; i++) M.mermer(q, i * 75 - (j % 2) * 37, j * 50, 74, 49, ["#a8a4a4", "#98949a", "#b4aeaa"][(i + j * 2) % 3], 2, i + j * 9); }); kut(g, dusey(g, 234, 252, "rgba(4,4,14,.6)", "rgba(4,4,14,0)"), 0, 234, 640, 18); geceBoya(g, "#4e5a9c");
}
// Ayaklı tunç ayna: yüzü ışığa döner. (x, y) taban
function aynaAyak(c, x, y, s, a) { gol(c, x, y + 1, s * 0.34, s * 0.07, 0.55); oval(c, "#6a4818", x, y - s * 0.02, s * 0.26, s * 0.06); oval(c, "#d8a848", x, y - s * 0.045, s * 0.24, s * 0.05); cokgen(c, yatay(c, x - s * 0.05, x + s * 0.05, "#ffe09a", [0.4, "#c08a34"], [1, "#6a4414"]), [[x - s * 0.045, y - s * 0.04], [x + s * 0.045, y - s * 0.04], [x + s * 0.028, y - s * 0.42], [x - s * 0.028, y - s * 0.42]]); for (const k of [0.16, 0.3]) oval(c, "#e8bc60", x, y - s * k, s * 0.07, s * 0.03); c.save(); c.translate(x, y - s * 0.68); c.strokeStyle = "#a87428"; c.lineWidth = s * 0.05; c.beginPath(); c.arc(0, 0, s * 0.31, 0.25, Math.PI - 0.25); c.stroke(); c.rotate(a); oval(c, "#5a3a10", 0, 0, s * 0.27, s * 0.2); oval(c, "#e0b050", 0, -s * 0.012, s * 0.26, s * 0.19); oval(c, "#8aa0c8", 0, -s * 0.012, s * 0.215, s * 0.15); oval(c, "#e6f0ff", -s * 0.03, -s * 0.03, s * 0.16, s * 0.1); c.restore(); }
function isin(c, L, k) { c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round"; for (const [w, a] of [[22, 0.1], [11, 0.16], [4.4, 0.4], [1.8, 0.8]]) { c.strokeStyle = `rgba(196,216,255,${a * k})`; c.lineWidth = w; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); } c.restore(); }
// o.karalti: karanlıkta aynaları çeviren biri · o.dede: Halis Dede'nin görünüşü (son resim, ışık hocasının mezar taşında) · o.sonuk: yıldız daha yanmıyor
export function mahzenArt(c, w, h, t, o = {}) { kat(c, w, h, () => {
  M.sabit(c, "gecemahzen", 640, 300, mahzenDur); const A = [388, 193], son = o.dede ? [560, 150] : [586, 74], k = 0.9 + 0.1 * Math.sin(t * 1.3); isin(c, [[236, -10], A], k); isik(c, 236, 0, 90, "200,220,255", 0.5);
  if (o.dede) { gol(c, 566, 262, 44, 9, 0.6); boyali(c, "#b4bcea", g => { M.mermer(g, 540, 118, 52, 146, "#ded6ca", 1.6, 4); g.fillStyle = "rgba(60,50,70,.4)"; kut(g, "rgba(40,34,60,.45)", 584, 118, 8, 146); cokgen(g, "#cfc6ba", [[536, 118], [596, 118], [590, 108], [542, 108]]); oval(g, "#e8e2d6", 566, 92, 25, 17); for (let i = 0; i < 4; i++) cizgi(g, "rgba(120,110,120,.5)", 1.4, [544, 88 + i * 5], [566, 82 + i * 5], [588, 88 + i * 5]); oval(g, "#8a2430", 566, 76, 11, 7); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; oval(g, "#8c8494", 562 + Math.cos(a) * 8, 146 + Math.sin(a) * 8, 6, 3, a); } for (let i = 0; i < 4; i++) cizgi(g, "rgba(90,82,100,.55)", 1.8, [550, 174 + i * 15], [576 - rs(i) * 8, 174 + i * 15]); }); isik(c, 562, 150, 80, "220,232,255", 0.55); isin(c, [A, son], k * 0.8);
    boyali(c, "#a4acdc", g => person(g, 494, 288, 184, { ...o.dede, act: "stand", dir: 1, t, seed: 5, armTo: [0.27, -0.62], backTo: [-0.02, -0.5], frontPose: "open", expr: "uyku" })); }
  else { const [x, y] = son, y1 = !o.sonuk; if (y1) isik(c, x, y, 74, "255,220,130", 0.7); oval(c, "#2a2038", x + 2, y + 3, 33, 33); oval(c, y1 ? "#ffdf8a" : "#8a7040", x, y, 32, 32); oval(c, "#1c2a5c", x, y, 27.5, 27.5); for (const q of [0, Math.PI / 4]) { c.save(); c.translate(x, y); c.rotate(q); kut(c, y1 ? "#fff0b4" : "#a08650", -14.5, -14.5, 29, 29); c.restore(); } oval(c, "#1c2a5c", x, y, 9, 9); oval(c, y1 ? "#ffd060" : "#8a7040", x, y, 5.6, 5.6); isin(c, [A, son], y1 ? k : k * 0.5); if (o.karalti) boyali(c, "#5a62a0", g => o.karalti(g, 500, 286, 196, t)); }
  aynaAyak(c, 388, 262, 100, -0.45 + Math.sin(t * 0.6) * 0.03); c.save(); c.globalCompositeOperation = "lighter"; isik(c, ...A, 64, "210,226,255", 0.55); c.restore(); boyali(c, "#98a0d6", g => person(g, 132, 296, 190, { ...ME, act: "stand", t, dir: 1, seed: 2 })); for (let i = 0; i < 26; i++) { const u = (rs(i) + t * 0.035) % 1; oval(c, `rgba(224,234,255,${0.3 + 0.3 * Math.sin(t * 2 + i)})`, 236 + 152 * u + (rs(i + 9) - 0.5) * 18, 193 * u, 1.1); }
}); }
