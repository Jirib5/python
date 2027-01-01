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
import { callout, calloutOpen, sahneBos } from "./callout.js";
import { sound } from "./audio.js";
import { k01, has } from "./canli.js";
import { kulhanYer, kulhanAtes, boyaKazani, kepce, raf, kulhanArt, kulhanSon } from "./geceoda.js";
import { masaOyunu, oval, ciz, kutu, dusey, isik } from "./elmasa.js";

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
    kulhanYer(c, kx, ky, O.dik ? 530 : 0); isik(c, kx, ky - 40, 200, O.renk.map(Math.round).join(), 0.3); kulhanAtes(c, kx, ky, t); kepce(c, kx, ky, t); boyaKazani(c, kx, ky, O.renk, t, O.L.length, O.dok2 && O.t - O.dok2 < 0.5 ? Math.sin((O.t - O.dok2) * 14) * 0.14 : 0);
    { const [X, Y2, s] = O.cini, u = Y2 - s / 2 - 10; for (const d of [-1, 1]) ciz(c, "#2a1a10", 2.4, [[X + d * s * 0.36, u], [X, u - 24]]); oval(c, "#1a1210", X, u - 24, 4.4); oval(c, "#a8a2a0", X - 1, u - 25.2, 1.6); } cini(c, ...O.cini, O.hed, O.L.length ? O.renk : null, t, O);
    // damla noktaları: ne koyduğun görünür
    { const a = kx - 92, y = ky + 62; kutu(c, "rgba(8,4,6,.5)", a + 2, y + 4, 184, 26, 5); kutu(c, dusey(c, ["#b49a86", "#8a7062", "#4e3a36"], y, y + 26), a, y, 184, 25, 5); kutu(c, "rgba(255,236,210,.4)", a + 3, y + 1, 178, 2, 1); }   // ocağın taş eşiği, içinde sekiz oyuk
    for (let i = 0; i < COK; i++) { const x = kx + (i - 3.5) * 21, y = ky + 75; oval(c, "rgba(255,236,214,.35)", x, y + 1.4, 7.6); oval(c, "#2a1a1c", x, y, 7.4); if (O.L[i]) { oval(c, yaz(BOYA[O.L[i]]), x, y, 5.6); oval(c, "rgba(255,255,255,.5)", x - 1.6, y - 2, 1.6); } }
    if (!O.dik) for (const y of [156, 242, 328]) raf(c, 456, y, 168);
    const gor = O.n < 2 || O.bos > 0; for (const [x, y, k] of O.sise) sise(c, x, y, k, t, O.sal && O.sal[0] === k ? k01(1 - (O.t - O.sal[1]) / 0.45) : 0, gor && GECE[O.n].t[k]);
    for (const d of O.dam) { const u = k01((O.t - d.t) / 0.55), x = d.x + (kx - d.x) * u, y = d.y + (ky - 24 - d.y) * u - Math.sin(u * Math.PI) * 64; oval(c, yaz(BOYA[d.k]), x, y, 7, 8.5); oval(c, "rgba(255,255,255,.6)", x - 2, y - 3, 2); }
    for (const q of O.kir) { const u = q.son ? (O.t - q.son) / 0.4 : 0; c.globalAlpha = 1 - u; isik(c, q.x, q.y, 26, "255,120,60", 0.5); for (let i = 0; i < 6; i++) oval(c, i % 2 ? "#17131a" : "#2c2630", q.x + (has(i) - 0.5) * (18 + u * 50), q.y + (has(i + 9) - 0.5) * (18 + u * 50), 6); c.globalAlpha = 1; }
  },
};
function ekle(O, k) { if (O.L.length >= COK) return; O.L.push(k); O.sic = O.t; sound(k === "is" ? "wood" : "pour"); titre(10); }

// sekiz köşeli yıldız çini: sol yarı aranan, sağ yarı senin rengin
function cini(c, x, y, s, hed, r, t, O) {
  c.save(); c.translate(x, y); const h = s / 2, ok = O.ok ? k01((O.t - O.son) * 2) : 0; if (ok) isik(c, 0, 0, s * 1.25, "255,226,150", ok * 0.8); c.globalAlpha = 0.4; kutu(c, "#000", -h - 6, -h + 2, s + 18, s + 14, 8); c.globalAlpha = 1; kutu(c, "#6a4428", -h - 11, -h - 11, s + 22, s + 22, 8); kutu(c, "#c8923a", -h - 5, -h - 5, s + 10, s + 10, 4); kutu(c, "#f6f0e2", -h, -h, s, s, 2);
  for (const yan of [0, 1]) { c.save(); c.beginPath(); c.rect(yan ? 0 : -h, -h, h, s); c.clip(); const q = yan ? r || [214, 206, 190] : hed, R1 = h * 0.82; c.fillStyle = "#1f3f86"; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.moveTo(a * h, b * h); c.lineTo(a * h * 0.42, b * h); c.quadraticCurveTo(a * h * 0.6, b * h * 0.6, a * h, b * h * 0.42); c.fill(); }
    c.fillStyle = yaz(q); c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, d = i % 2 ? R1 * 0.76 : R1; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill(); c.strokeStyle = "#1f3f86"; c.lineWidth = 2.4; c.stroke();
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8 + TAU / 16); c.fillStyle = "#f6f0e2"; c.beginPath(); c.moveTo(0, -h * 0.16); c.quadraticCurveTo(h * 0.17, -h * 0.4, 0, -h * 0.58); c.quadraticCurveTo(-h * 0.17, -h * 0.4, 0, -h * 0.16); c.fill(); c.fillStyle = yaz(koyu(q, 0.8)); c.beginPath(); c.ellipse(0, -h * 0.36, h * 0.045, h * 0.11, 0, 0, TAU); c.fill(); c.restore(); } oval(c, "#1f3f86", 0, 0, h * 0.13); oval(c, yaz(acik2(q, 0.25)), 0, 0, h * 0.08); c.restore(); }
  if (!ok) ciz(c, "rgba(40,24,20,.55)", 1.6, [[0, -h], [3, -h * 0.4], [-3, h * 0.2], [1, h]]);  c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.moveTo(-h, -h); c.lineTo(-h * 0.2, -h); c.lineTo(-h, h * 0.3); c.fill();
  // yakınlık: çerçevenin altındaki köz sırası
  if (O.yak >= 0) for (let i = 0; i < 7; i++) { const yan = O.yak * 7 > i + 0.3; oval(c, yan ? "#ffc24a" : "rgba(10,6,8,.75)", (i - 3) * s * 0.13, h + 24, 5.4); if (yan) isik(c, (i - 3) * s * 0.13, h + 24, 15, "255,170,70", 0.6); } c.restore();
}
function sise(c, x, y, k, t, sal, gor) {
  const r = BOYA[k]; if (gor) isik(c, x, y - 26, 38, "255,226,150", 0.42 + 0.14 * Math.sin(t * 3)); c.save(); c.translate(x, y); c.rotate(-sal * 0.5); c.globalAlpha = 0.92; c.fillStyle = "rgba(210,226,236,.28)"; c.beginPath(); c.moveTo(-7, -56); c.lineTo(-7, -40); c.quadraticCurveTo(-25, -30, -22, -8); c.quadraticCurveTo(-20, 0, 0, 0); c.quadraticCurveTo(20, 0, 22, -8); c.quadraticCurveTo(25, -30, 7, -40); c.lineTo(7, -56); c.fill();
  c.fillStyle = yaz(r); c.beginPath(); c.moveTo(-19, -26); c.quadraticCurveTo(-24, -4, 0, -3); c.quadraticCurveTo(24, -4, 19, -26); c.quadraticCurveTo(0, -23 + Math.sin(t * 2 + x) * 1.6, -19, -26); c.fill(); c.globalAlpha = 1; kutu(c, "#8a5a30", -8, -64, 16, 11, 3); ciz(c, "rgba(255,255,255,.75)", 2.6, [[-14, -26], [-15, -13]]); c.strokeStyle = gor ? "#ffe2a0" : "rgba(230,240,246,.5)"; c.lineWidth = gor ? 2 : 1.3; c.beginPath(); c.moveTo(-7, -53); c.lineTo(-7, -40); c.quadraticCurveTo(-25, -30, -22, -8); c.quadraticCurveTo(-20, 0, 0, 0); c.quadraticCurveTo(20, 0, 22, -8); c.quadraticCurveTo(25, -30, 7, -40); c.lineTo(7, -53); c.stroke(); c.restore();
}
export const simyaOyna = n => masaOyunu(null, { tur: "simya", esya: n, Y, bas: _t("Şişelere dokun, çinideki rengi bul"), iyi: [_t("Firuze tuttu!"), _t("Mor tuttu!"), _t("Kayıp kırmızı!")][n], kotu: _t("Ateş söndü"), cik: _t("Çık"), sure: GECE[n].sure });

// ---- hikâye
const MEMI = { full: true, skin: "#c8946a", robe: "#54607a", trim: "#b8893c", inner: "#e6d8bc", sash: "#8a4a2a", hat: "sarik", sarik: "#e8e0cc", cap: "#8a3a2c", age: 64, beard: "#dcd6cc", beardLen: 0.8, plume: null };
const simyaArt = (c, w, h, t, n = 0) => kulhanArt(c, w, h, t, n, aranan(n)), sonArt = (c, w, h, t) => kulhanSon(c, w, h, t, MEMI, aranan(2), (g, x, y, s) => cini(g, x, y, s, aranan(2), aranan(2), t, { yak: -1, ok: 1, son: 0, t: 9 }));
async function gir() {
  acik = 1; let r; const k0 = K() || { n: 0, son: -1 }, n = k0.n; try { r = await simyaOyna(n); } finally { acik = 0; } if (!r) return r === false ? _t("Ateş söndü, boya dibe çöktü. Köz canlanınca yine deneyebilirsin.") : null;
  const k = S.w.simya ||= k0; k.n = n + 1; k.son = dayIndex(); addCounter("simya"); growTrait("gozlem", 1.4); growTrait("sabir", 0.8); let s;
  if (n === 0) { earn(12, _t("Kayıp Kırmızı")); journal(_t("Eski külhanda gizli bir boya ocağı var. Yarım bir çininin rengini tutturdum; duvardan bir defter düştü."), "olay", ["sir"]); s = _t("Duvardaki tuğla oynadı, içinden bir defter düştü. Her sayfada aynı söz: \"Bu da değil.\"\n\nDört yüz on iki sayfa."); }
  else if (n === 1) { earn(16, _t("Kayıp Kırmızı")); journal(_t("Külhandaki defterin son sayfası yırtılmış. Kenarında kurumuş bir damla var: kan gibi, ama sıcak."), "gozlem", ["sir"]); s = _t("Mor çini soğurken arkasında bir yazı belirdi: \"Bir renk öldü. Onu ben öldürdüm.\"\n\nYukarıda ayak sesi durdu."); }
  else s = await sonu(k); save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("simya_bitti"); earn(30, _t("Kayıp Kırmızı")); growTrait("gozlem", 1.5); journal(_t("Külhandaki adam, İznik'ten kaçan çinici Memi Usta'ymış. Mercan kırmızısının tarifini yakmış, on yıldır pişmanlıkla geri arıyormuş."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "simya_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Rengi öldüren usta"), text: _t("İznikli çinici Memi Usta, mercan kırmızısının tarifini kıskançlıktan yakmış. On yıldır her gece geri arıyormuş. Bu gece onu sen buldun."), art: sonArt, buttons: [
    { text: _t("Tarifi bütün ustalara ver"), main: true, fn: () => { growTrait("siyasi", 2.5); ver(_t("Memi Usta tarifi yüksek sesle, üç kez okudu. \"Artık yakamam,\" dedi. \"Çok kişi biliyor.\"")); } },
    { text: _t("İlk çiniyi annene yaptır"), fn: () => { growTrait("sosyal", 2.5); ver(_t("Çininin ortasına tek bir lale koydu. Annen onu pencereye astı; güneş vurunca oda kızardı.")); } },
    { text: _t("Yırtık sayfayı kim aldı?"), fn: () => { growTrait("gozlem", 2.5); ver(_t("\"Yüzüklü bir adam,\" dedi. \"Rengi sormadı. Kırmızının neyi gizlediğini sordu.\"")); } },
  ] }));
}
async function ac(sc) { const s = await gir(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Kayıp Kırmızı"), minutes: 25, kind: "zihinsel", mental: 2, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "avlu" && R.simya) { R.simya = 0; if (simyaVar()) sahneBos(sc, () => !acik && ac(sc)); } return null; });
sceneExtras.push((sc, yer) => yer !== "avlu" || !simyaVar() ? null : { sir: ["simya", K() && K().n], text: "★ " + (K() && K().n ? _t("Boya ocağına yine in") : _t("Eski külhandaki renkli ışığa bak")), fn: () => ac(sc) });
let soylendi = -1;
cagriDinle(() => {   // gece bir kez haber verir
  if (!simyaVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "simya", kind: "call", kicker: _t("Dış avlu"), title: [_t("Eski külhanın bacasından firuze duman çıkıyor"), _t("Duman bu gece mor"), _t("Duman kızardı. İçeride biri var")][n], art: (c, w, h, t) => simyaArt(c, w, h, t, n), buttons: [{ text: _t("Külhana in"), main: true, fn: () => { R.simya = 1; hooks.goPlace && hooks.goPlace("avlu"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
