// Kayıp Kırmızı (2.53): gece eski külhanın penceresinden renkli ışık sızar. Biri orada boya kaynatıyor; aradığı renk çinilerden silinen mercan kırmızısı.
//  Şişeye dokun: kazana bir damla düşer. Çininin sol yarısı aranan renk, sağ yarısı senin rengin; ikisi bir olunca çini fırına girer. Kazana dokun: boşalır.
//  Renkler gerçek boya gibi karışır (kanalların geometrik ortalaması). Aranan renk hep bir tarifin kendisidir, yani çözümü vardır. Üçüncü gece bacadan is düşer: yere değmeden dokun.
//  Kayıt: S.w.simya = { n: biten gece, son: gün, bitti }
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, cagriDinle } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen } from "./callout.js";
import { sound } from "./audio.js";
import { person } from "./life.js";
import { ME } from "./sehzadeler.js";
import { k01, has } from "./canli.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";

const TAU = Math.PI * 2, COK = 8;
export const BOYA = { mavi: [20, 110, 210], sari: [246, 212, 56], kirmizi: [208, 34, 56], sut: [250, 244, 232], is: [38, 32, 36] };
const AD = Object.keys(BOYA);
// tarif: aranan rengin kendisi · pay: ne kadar yakın yeter
export const GECE = [{ t: { mavi: 2, sari: 1, sut: 2 }, pay: 13, sure: 80 }, { t: { kirmizi: 2, mavi: 1, sut: 1 }, pay: 11, sure: 90 }, { t: { kirmizi: 3, sari: 2, sut: 1 }, pay: 10, sure: 100 }];
export function karis(L) {   // damla listesi → renk
  if (!L.length) return null; const r = [0, 0, 0]; for (const k of L) for (let i = 0; i < 3; i++) r[i] += Math.log(BOYA[k][i]); return r.map(v => Math.exp(v / L.length));
}
export const uzak = (a, b) => Math.sqrt((a[0] - b[0]) ** 2 * 0.3 + (a[1] - b[1]) ** 2 * 0.5 + (a[2] - b[2]) ** 2 * 0.2);
export const aranan = n => karis(Object.entries(GECE[n].t).flatMap(([k, a]) => Array(a).fill(k)));
const yaz = (r, a = 1) => `rgba(${r.map(Math.round).join()},${a})`, koyu = (r, q) => r.map(v => v * q), acik2 = (r, q) => r.map(v => v + (255 - v) * q);
const K = () => S && S.w.simya;
export function simyaVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 10 || S.w.chapter >= 3) return false; const m = mod(), g = dayIndex(); if (m < 1200 || m > 1395) return false;
  const k = K(); if (!k && g < 13 && !(S.w.kuyu && S.w.kuyu.bitti != null)) return false;   // geceler üst üste binmesin
  if (k && (k.bitti != null || k.son === g)) return false; return ![S.w.kuyu, S.w.zirh, S.w.gozcu, S.w.kukla, S.w.buz, S.w.hsat, S.w.isik].some(q => q && q.son === g);
}
let acik = 0;
export const simyaOn = () => !!acik;

const Y = {
  kur(O) {
    const dik = O.b[1] > O.b[0]; O.dik = dik; O.n = O.esya; O.hed = O.hed || aranan(O.n); O.L = O.L || []; O.dam = O.dam || []; O.renk = O.renk || [70, 78, 84]; O.kir = O.kir || []; O.bos = O.bos || 0; O.kt = O.kt ?? 6;
    O.cini = dik ? [180, 168, 128] : [126, 196, 150]; O.kaz = dik ? [180, 392] : [326, 262]; O.sise = AD.map((k, i) => dik ? [44 + i * 68, 528, k] : [[500, 580][i % 2], [150, 150, 236, 236, 322][i], k]); if (!dik) O.sise[4][0] = 540;
  },
  bas(O, x, y) {
    if (O.el) return; for (const q of O.kir) if (!q.son && Math.hypot(q.x - x, q.y - y) < 40) { q.son = O.t; sound("pick"); titre(12); return; }
    const s = O.sise.find(q => Math.abs(q[0] - x) < 36 && y > q[1] - 62 && y < q[1] + 18);
    if (s) { if (O.L.length + O.dam.length >= COK) { O.mesaj = [_t("Kazan doldu: kazana dokun, boşalt"), O.t]; sound("tik"); return; } O.dam.push({ k: s[2], t: O.t, x: s[0], y: s[1] - 40 }); O.sal = [s[2], O.t]; sound("tap"); return; }
    if (Math.hypot(x - O.kaz[0], y - O.kaz[1]) < 78 && O.L.length) { O.L = []; O.dam = []; O.bos++; O.dok2 = O.t; sound("pour"); titre(20); }
  },
  oyna() { /* dokunuş yeter */ }, birak() { /* dokunuş yeter */ },
  ipucu: O => { const s = O.sise.find(q => q[2] === Object.keys(GECE[O.n].t)[0]); return [[s[0], s[1] - 10], [s[0], s[1] - 32]]; },
  ciz(c, O, t) {
    const dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; const [W, H] = O.b, [kx, ky] = O.kaz;
    // kurallar
    for (const d of O.dam) if (!d.son && O.t - d.t > 0.55) { d.son = 1; ekle(O, d.k); } O.dam = O.dam.filter(d => !d.son);
    if (O.dok && !O.son && O.n === 2) { O.kt -= dt; if (O.kt <= 0) { O.kt = 6.5 + Math.random() * 4; O.kir.push({ x: kx + (Math.random() - 0.5) * 60, y: -10 }); } }
    for (const q of O.kir) if (!q.son) { q.y += dt * (O.dik ? 105 : 78); if (q.y > ky - 40) { q.son = 1; q.dus = 1; if (O.L.length < COK && !O.son) { ekle(O, "is"); O.mesaj = [_t("Kazana is düştü"), O.t]; } } } O.kir = O.kir.filter(q => !q.dus && !(q.son && O.t - q.son > 0.4));
    const m = karis(O.L) || [70, 78, 84]; O.renk = O.renk.map((v, i) => v + (m[i] - v) * Math.min(1, dt * 4)); const yak = O.L.length ? k01(1 - (uzak(m, O.hed) - GECE[O.n].pay) / 90) : 0; O.yak = (O.yak || 0) + (yak - (O.yak || 0)) * Math.min(1, dt * 5);
    if (O.dok && !O.son && O.L.length > 1 && !O.dam.length && uzak(m, O.hed) <= GECE[O.n].pay) { O.tut = (O.tut || 0) + dt; if (O.tut > 0.7) O.bit(true); } else O.tut = 0;
    kulhan(c, W, H, t, O.renk, O.dik); kazan(c, kx, ky, O.renk, t, O.L.length, O); cini(c, ...O.cini, O.hed, O.L.length ? O.renk : null, t, O);
    // damla noktaları: ne koyduğun görünür
    for (let i = 0; i < COK; i++) { const x = kx + (i - 3.5) * 17, y = ky + 66; oval(c, "rgba(8,6,14,.7)", x, y, 7); if (O.L[i]) { oval(c, yaz(BOYA[O.L[i]]), x, y, 5.6); oval(c, "rgba(255,255,255,.5)", x - 1.6, y - 2, 1.6); } }
    if (!O.dik) { for (const y of [156, 242, 328]) { kutu(c, "#3a2418", 456, y, 168, 9, 2); kutu(c, "#6a4428", 456, y, 168, 3, 1); } } else { kutu(c, "#3a2418", -300, 534, 960, 11, 2); kutu(c, "#6a4428", -300, 534, 960, 3, 1); }
    const gor = O.n < 2 || O.bos > 0; for (const [x, y, k] of O.sise) sise(c, x, y, k, t, O.sal && O.sal[0] === k ? k01(1 - (O.t - O.sal[1]) / 0.45) : 0, gor && GECE[O.n].t[k]);
    for (const d of O.dam) { const u = k01((O.t - d.t) / 0.55), x = d.x + (kx - d.x) * u, y = d.y + (ky - 24 - d.y) * u - Math.sin(u * Math.PI) * 64; oval(c, yaz(BOYA[d.k]), x, y, 7, 8.5); oval(c, "rgba(255,255,255,.6)", x - 2, y - 3, 2); }
    for (const q of O.kir) { const u = q.son ? (O.t - q.son) / 0.4 : 0; c.globalAlpha = 1 - u; isik(c, q.x, q.y, 26, "255,120,60", 0.5); for (let i = 0; i < 6; i++) oval(c, i % 2 ? "#17131a" : "#2c2630", q.x + (has(i) - 0.5) * (18 + u * 50), q.y + (has(i + 9) - 0.5) * (18 + u * 50), 6); c.globalAlpha = 1; }
  },
};
function ekle(O, k) { if (O.L.length >= COK) return; O.L.push(k); O.sic = O.t; sound(k === "is" ? "wood" : "pour"); titre(10); }

function kulhan(c, W, H, t, r, dik) {   // kemerli taş ocak odası; ışık kazandaki rengin ışığıdır
  c.fillStyle = dusey(c, ["#171019", "#2a1c22", "#1c1218"], -60, H); c.fillRect(-900, -900, W + 1800, H + 1800); for (let j = -3; j < 20; j++) for (let i = -10; i < 20; i++) { const x = i * 58 + (j & 1 ? 29 : 0), y = j * 30; if (y > H + 60) continue; c.fillStyle = `rgba(${has(i * 3 + j) > 0.5 ? "255,220,190" : "0,0,0"},${0.02 + has(i + j * 7) * 0.05})`; c.beginPath(); c.roundRect(x, y, 55, 27, 4); c.fill(); }
  const cx = dik ? 180 : 326, cy = dik ? 392 : 262; c.fillStyle = "#0a0609"; c.beginPath(); c.moveTo(cx - 116, cy + 90); c.lineTo(cx - 116, cy - 50); c.quadraticCurveTo(cx - 110, cy - 128, cx, cy - 158); c.quadraticCurveTo(cx + 110, cy - 128, cx + 116, cy - 50); c.lineTo(cx + 116, cy + 90); c.fill(); c.strokeStyle = "#4a3230"; c.lineWidth = 9; c.stroke();
  isik(c, cx, cy - 30, 210 + 8 * Math.sin(t * 3), r.map(Math.round).join(), 0.42); c.fillStyle = dusey(c, ["#241720", "#100a0e"], cy + 84, H + 40); c.fillRect(-900, cy + 88, W + 1800, H + 900); isik(c, cx, cy + 88, 130, "255,130,50", 0.55);
  for (let i = 0; i < 9; i++) { const x = cx - 52 + i * 13, h = 16 + 13 * Math.abs(Math.sin(t * 7 + i * 1.9)); cokgen(c, i % 2 ? "#ff8a2a" : "#ffc24a", [[x - 9, cy + 88], [x - 3, cy + 88 - h * 0.6], [x + Math.sin(t * 9 + i) * 3, cy + 88 - h], [x + 5, cy + 88 - h * 0.5], [x + 9, cy + 88]]); } for (const [a, b] of [[-46, 30], [-14, 48], [18, 44]]) { c.save(); c.translate(cx + a + 14, cy + 90); c.rotate(a * 0.004); kutu(c, "#4a2c1a", -b / 1.4, -5, b * 1.5, 10, 5); c.restore(); }
}
function kazan(c, x, y, r, t, n, O) {
  const sil = O.dok2 && O.t - O.dok2 < 0.5 ? Math.sin((O.t - O.dok2) * 14) * 0.14 : 0; c.save(); c.translate(x, y); c.rotate(sil); c.fillStyle = dusey(c, ["#c8743a", "#8a4420", "#4a2210"], -26, 54); c.beginPath(); c.moveTo(-66, -22); c.quadraticCurveTo(-78, 44, -26, 54); c.lineTo(26, 54); c.quadraticCurveTo(78, 44, 66, -22); c.fill(); c.fillStyle = "rgba(255,220,170,.22)"; c.beginPath(); c.ellipse(-42, 12, 9, 26, 0.2, 0, TAU); c.fill();
  for (const q of [-1, 1]) { c.strokeStyle = "#d8904a"; c.lineWidth = 5; c.beginPath(); c.arc(q * 71, 0, 10, 0, TAU); c.stroke(); } oval(c, "#e09a56", 0, -22, 70, 17); oval(c, "#3a1a0c", 0, -21, 62, 13); oval(c, yaz(koyu(r, 0.8)), 0, -18, 58, 11); oval(c, yaz(r), 0, -19, 52, 8.6); c.strokeStyle = yaz(acik2(r, 0.45), 0.8); c.lineWidth = 2; for (let i = 0; i < 2; i++) { c.beginPath(); c.ellipse(Math.cos(t + i * 3) * 8, -19, 20 + i * 16, 3 + i * 2.4, 0, t * 1.6 + i, t * 1.6 + i + 3.6); c.stroke(); }
  for (let i = 0; i < 6 + n; i++) { const u = (t * (0.7 + has(i) * 0.6) + has(i + 3)) % 1, bx = (has(i + 11) - 0.5) * 88, b = 2 + 5 * u; oval(c, yaz(acik2(r, 0.3), 1 - u), bx, -20 - u * 7, b, b * 0.8); } c.restore();
  for (let i = 0; i < 7; i++) { const u = (t * 0.28 + i / 7) % 1; oval(c, yaz(acik2(r, 0.35), 0.2 * (1 - u)), x + Math.sin(t * 0.8 + i * 2) * 26 * u + (has(i) - 0.5) * 50, y - 34 - u * 120, 10 + u * 24); }
}
// sekiz köşeli yıldız çini: sol yarı aranan, sağ yarı senin rengin
function cini(c, x, y, s, hed, r, t, O) {
  c.save(); c.translate(x, y); const h = s / 2, ok = O.ok ? k01((O.t - O.son) * 2) : 0; if (ok) isik(c, 0, 0, s * 1.25, "255,226,150", ok * 0.8); c.globalAlpha = 0.4; kutu(c, "#000", -h - 6, -h + 2, s + 18, s + 14, 8); c.globalAlpha = 1; kutu(c, "#6a4428", -h - 11, -h - 11, s + 22, s + 22, 8); kutu(c, "#c8923a", -h - 5, -h - 5, s + 10, s + 10, 4); kutu(c, "#f6f0e2", -h, -h, s, s, 2);
  for (const yan of [0, 1]) { c.save(); c.beginPath(); c.rect(yan ? 0 : -h, -h, h, s); c.clip(); const q = yan ? r || [214, 206, 190] : hed, R1 = h * 0.82; c.fillStyle = "#1f3f86"; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.moveTo(a * h, b * h); c.lineTo(a * h * 0.42, b * h); c.quadraticCurveTo(a * h * 0.6, b * h * 0.6, a * h, b * h * 0.42); c.fill(); }
    c.fillStyle = yaz(q); c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, d = i % 2 ? R1 * 0.76 : R1; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill(); c.strokeStyle = "#1f3f86"; c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8 + TAU / 16); c.fillStyle = "#f6f0e2"; c.beginPath(); c.moveTo(0, -h * 0.16); c.quadraticCurveTo(h * 0.17, -h * 0.4, 0, -h * 0.58); c.quadraticCurveTo(-h * 0.17, -h * 0.4, 0, -h * 0.16); c.fill(); c.fillStyle = yaz(koyu(q, 0.8)); c.beginPath(); c.ellipse(0, -h * 0.36, h * 0.045, h * 0.11, 0, 0, TAU); c.fill(); c.restore(); } oval(c, "#1f3f86", 0, 0, h * 0.13); oval(c, yaz(acik2(q, 0.25)), 0, 0, h * 0.08); c.restore(); }
  if (!ok) ciz(c, "rgba(40,24,20,.55)", 1.6, [[0, -h], [3, -h * 0.4], [-3, h * 0.2], [1, h]]);  c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.moveTo(-h, -h); c.lineTo(-h * 0.2, -h); c.lineTo(-h, h * 0.3); c.fill();
  // yakınlık: çerçevenin altındaki köz sırası
  for (let i = 0; i < 7; i++) { const yan = O.yak * 7 > i + 0.3; oval(c, yan ? "#ffc24a" : "rgba(10,6,8,.75)", (i - 3) * s * 0.13, h + 24, 5.4); if (yan) isik(c, (i - 3) * s * 0.13, h + 24, 15, "255,170,70", 0.6); } c.restore();
}
function sise(c, x, y, k, t, sal, gor) {
  const r = BOYA[k]; if (gor) isik(c, x, y - 26, 38, "255,226,150", 0.42 + 0.14 * Math.sin(t * 3)); c.save(); c.translate(x, y); c.rotate(-sal * 0.5); c.globalAlpha = 0.92; c.fillStyle = "rgba(210,226,236,.28)"; c.beginPath(); c.moveTo(-7, -56); c.lineTo(-7, -40); c.quadraticCurveTo(-25, -30, -22, -8); c.quadraticCurveTo(-20, 0, 0, 0); c.quadraticCurveTo(20, 0, 22, -8); c.quadraticCurveTo(25, -30, 7, -40); c.lineTo(7, -56); c.fill();
  c.fillStyle = yaz(r); c.beginPath(); c.moveTo(-19, -26); c.quadraticCurveTo(-24, -4, 0, -3); c.quadraticCurveTo(24, -4, 19, -26); c.quadraticCurveTo(0, -23 + Math.sin(t * 2 + x) * 1.6, -19, -26); c.fill(); c.globalAlpha = 1; kutu(c, "#8a5a30", -8, -64, 16, 11, 3); ciz(c, "rgba(255,255,255,.75)", 2.6, [[-14, -26], [-15, -13]]); c.strokeStyle = gor ? "#ffe2a0" : "rgba(230,240,246,.5)"; c.lineWidth = gor ? 2 : 1.3; c.beginPath(); c.moveTo(-7, -53); c.lineTo(-7, -40); c.quadraticCurveTo(-25, -30, -22, -8); c.quadraticCurveTo(-20, 0, 0, 0); c.quadraticCurveTo(20, 0, 22, -8); c.quadraticCurveTo(25, -30, 7, -40); c.lineTo(7, -53); c.stroke(); c.restore();
}
export const simyaOyna = n => masaOyunu(null, { tur: "simya", esya: n, Y, bas: _t("Şişelere dokun, çinideki rengi bul"), iyi: [_t("Firuze tuttu!"), _t("Mor tuttu!"), _t("Kayıp kırmızı!")][n], kotu: _t("Ateş söndü"), cik: _t("Çık"), sure: GECE[n].sure });

// ---- hikâye
export function simyaArt(c, w, h, t, o = {}) {
  const s = Math.max(w / 640, h / 360), n = o.n || 0, r = aranan(n); c.save(); c.translate(w / 2, h); c.scale(s, s); c.translate(-320, -360); kulhan(c, 640, 360, t, r, false); kazan(c, 326, 262, r, t, 3, {});
  if (o.usta) { person(c, 476, 352, 214, { act: "stand", robe: "#5a4a6a", hat: "sarik", beard: "#d8d4cc", beardLen: 0.9, dir: -1, t, seed: 5, armTo: [0.3, -0.25] }); cini(c, 414, 178, 74, r, r, t, { yak: 0, ok: 1, son: 0, t: 9 }); } else { c.globalAlpha = 0.75 + 0.1 * Math.sin(t); c.fillStyle = "#07050c"; c.beginPath(); c.moveTo(420, 352); c.quadraticCurveTo(424, 200, 470, 150); c.quadraticCurveTo(494, 128, 516, 152); c.quadraticCurveTo(556, 210, 556, 352); c.fill(); c.globalAlpha = 1; for (const q of [472, 488]) oval(c, yaz(acik2(r, 0.5)), q, 176, 2.6); }
  person(c, 164, 352, 190, { ...ME, act: "stand", t, dir: 1 }); c.restore();
}
async function gir() {
  acik = 1; let r; const k0 = K() || { n: 0, son: -1 }, n = k0.n; try { r = await simyaOyna(n); } finally { acik = 0; } if (!r) return r === false ? _t("Ateş söndü, boya dibe çöktü. Köz canlanınca yine deneyebilirsin.") : null;
  const k = S.w.simya ||= k0; k.n = n + 1; k.son = dayIndex(); addCounter("simya"); growTrait("gozlem", 1.4); growTrait("sabir", 0.8); let s;
  if (n === 0) { earn(12, _t("Kayıp Kırmızı")); journal(_t("Eski külhanda gizli bir boya ocağı var. Yarım bir çininin rengini tutturdum; duvardan bir defter düştü."), "olay", ["sir"]); s = _t("Duvardaki tuğla oynadı, içinden bir defter düştü. Her sayfada aynı söz: \"Bu da değil.\"\n\nDört yüz on iki sayfa."); }
  else if (n === 1) { earn(16, _t("Kayıp Kırmızı")); journal(_t("Külhandaki defterin son sayfası yırtılmış. Kenarında kurumuş bir damla var: kan gibi, ama sıcak."), "gozlem", ["sir"]); s = _t("Mor çini soğurken arkasında bir yazı belirdi: \"Bir renk öldü. Onu ben öldürdüm.\"\n\nYukarıda ayak sesi durdu."); }
  else s = await sonu(k); save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("simya_bitti"); earn(30, _t("Kayıp Kırmızı")); growTrait("gozlem", 1.5); journal(_t("Külhandaki adam, İznik'ten kaçan çinici Memi Usta'ymış. Mercan kırmızısının tarifini yakmış, on yıldır pişmanlıkla geri arıyormuş."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "simya_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Rengi öldüren usta"), text: _t("İznikli çinici Memi Usta, mercan kırmızısının tarifini kıskançlıktan yakmış. On yıldır her gece geri arıyormuş. Bu gece onu sen buldun."), art: (c, w, h, t) => simyaArt(c, w, h, t, { n: 2, usta: 1 }), buttons: [
    { text: _t("Tarifi bütün ustalara ver"), main: true, fn: () => { growTrait("siyasi", 2.5); ver(_t("Memi Usta tarifi yüksek sesle, üç kez okudu. \"Artık yakamam,\" dedi. \"Çok kişi biliyor.\"")); } },
    { text: _t("İlk çiniyi annene yaptır"), fn: () => { growTrait("sosyal", 2.5); ver(_t("Çininin ortasına tek bir lale koydu. Annen onu pencereye astı; güneş vurunca oda kızardı.")); } },
    { text: _t("Yırtık sayfayı kim aldı?"), fn: () => { growTrait("gozlem", 2.5); ver(_t("\"Yüzüklü bir adam,\" dedi. \"Rengi sormadı. Kırmızının neyi gizlediğini sordu.\"")); } },
  ] }));
}
async function ac(sc) { const s = await gir(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Kayıp Kırmızı"), minutes: 25, kind: "zihinsel", mental: 2, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "avlu" && R.simya) { R.simya = 0; if (simyaVar()) setTimeout(() => R.scene && !acik && ac(sc), 350); } return null; });
sceneExtras.push((sc, yer) => yer !== "avlu" || !simyaVar() ? null : { sir: ["simya", K() && K().n], text: "★ " + (K() && K().n ? _t("Boya ocağına yine in") : _t("Eski külhandaki renkli ışığa bak")), fn: () => ac(sc) });
let soylendi = -1;
cagriDinle(() => {   // gece bir kez haber verir
  if (!simyaVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "simya", kind: "call", kicker: _t("Dış avlu"), title: [_t("Eski külhanın bacasından firuze duman çıkıyor"), _t("Duman bu gece mor"), _t("Duman kızardı. İçeride biri var")][n], art: (c, w, h, t) => simyaArt(c, w, h, t, { n }), buttons: [{ text: _t("Külhana in"), main: true, fn: () => { R.simya = 1; hooks.goPlace && hooks.goPlace("avlu"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
