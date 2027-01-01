// camihalk.js (2.71): Ulu Cami'nin insanları: şadırvanda abdest alanlar, revakta talebeler, kubbede güvercinler, şehzade ve muhafızları; yazıda anlatılan olay (sehiran.js).
import { _t } from "./i18n.js";
import { person, SAHNE, ME } from "./life.js";
import { seated } from "./oturan.js";
import { MEWALK } from "./flat.js";
import * as M from "./mimari.js";
import { speaker } from "./face.js";
import { halktan, sirtOturan } from "./filmkit.js";
import { dongu, seyrek } from "./katman.js";
import { kilic } from "./talimart.js";
import { egilen } from "./biat.js";
import { guvercin } from "./hayvanart.js";
import { hooks } from "./state.js";
import { weekdayIdx } from "./horse.js";
import { FRIDAY } from "./shop.js";
import { SEHIR } from "./sehiran.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, rs } = M, TAU = Math.PI * 2;
const boy = y => (y - 477) * 0.6, ib = y => (y - 262) * 0.529, golge = (c, x, y, a, b = a * 0.17, k = 0.28) => oval(c, `rgba(26,14,6,${k})`, x, y, a, b);
const k01 = v => Math.max(0, Math.min(1, v)), yum = v => (v = k01(v), v * v * (3 - 2 * v));
const adi = c => "cm" + (c.no = (c.no || 0) + 1), duran = (c, o) => { if (!o.kare && !/walk|carry/.test(o.act)) o.yav = adi(c); return o; };
const kisi = (c, x, y, o = {}) => person(c.ctx, x, y, (c.b || boy)(y) * (o.k || 1), duran(c, { act: "stand", t: c.t, ...o }));
const cocuk = (c, x, y, o = {}) => kisi(c, x, y, { cocuk: true, sade: true, beard: null, biyik: null, k: 0.66, ...o });
const otur = (c, x, y, o = {}, k = 0.82) => { const s = (c.b || boy)(y) * k; seyrek(c.ctx, adi(c), x, y - (o.yuk || 0), [s * 0.66, s * 1.16, s * 0.66, s * 0.22], (o.robe || "") + o.expr + SEHIR.an + SAHNE.bos, z => seated(z, 0, 0, s, { t: c.t, cushion: false, ...o })); };
const sirt = (c, x, y, o = {}, k = 0.82) => { if (!SAHNE.bos) sirtOturan(c, x, y, (o.b || boy)(y) * k, o); };
const bak = id => hooks.kucuk ? hooks.kucuk(id) : {}, ben = () => ({ ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined });
const KAVUS = { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] }, BAGLI = { armTo: [0.03, -0.565], backTo: [-0.035, -0.555] }, GOGUS = { armTo: [0.02, -0.665], backTo: [-0.03, -0.495] };

export const CAMI_TALK = [
  [_t("Ezana ne kaldı?"), _t("Gölge bir ayak daha uzasın.")],
  [_t("Hocam, bu satırı çözemedim."), _t("Yüksek sesle oku bir daha.")],
  [_t("Şadırvanın suyu buz gibi."), _t("Dağdan gelir, kardeşim.")],
  [_t("Şeyh Hamdi bugün ne dedi?"), _t("Adaleti anlattı. Yer yerinden oynadı.")],
];
const TALEBE_TALK = [
  [[_t("Yolcu namazı kısaltır."), _t("Yol ne kadar uzunsa?")], [_t("Kitapta üç günlük yol yazıyor."), _t("Yaya mı, atlı mı?")]],
  [[_t("Sabahları Arapça dil bilgisi."), _t("Öğleden sonra mantık!")], [_t("Bilemeyen yemeği kaçırır."), _t("Dün akşam aç yattı!")]],
  [[_t("Süleymaniye'de okumak isterim."), _t("Sonra kadı olacakmış!")]],
];
const T1 = { robe: "#4a5a3a", hat: "sarik", beard: null, biyik: null, genc: true, seed: 3, skin: "#d8a47c" }, T2 = { robe: "#5a3f5a", hat: "sarik", beard: "#3a2414", beardLen: 0.12, seed: 8, skin: "#c98f63" }, T3 = { robe: "#6a5a3a", hat: "takke", hatColor: "#e8dcc0", beard: null, biyik: null, genc: true, seed: 12, skin: "#dcae88" };

// ============================================================ uzaktakiler: kubbede ve gökte güvercinler, şerefede müezzin, revakta talebeler
const EZAN = [[300, 330], [740, 770], [930, 960], [1110, 1140], [1200, 1230]];
const kitapEl = (c, x, y, k, acik1 = 1) => { c.save(); c.translate(x, y); c.scale(k, k); cokgen(c, "#7a2f1c", [[-15, -5], [0, -2], [15, -5], [15, 6], [0, 9], [-15, 6]]); for (const d of [-1, 1]) { cokgen(c, "#f6ead0", [[0, -2], [d * 13.4, -5 * acik1], [d * 13.4, 4], [0, 7]]); for (let i = 0; i < 3; i++) cizgi(c, "rgba(60,40,24,.6)", 0.8, [d * 2.6, 0.4 + i * 2], [d * 11, -1.8 + i * 2]); } c.restore(); };
const rahle = (c, x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); for (const d of [-1, 1]) cokgen(c, d < 0 ? "#8a5a34" : "#6a4224", [[d * 14, 0], [d * 10, 0], [-d * 10, -20], [-d * 14, -20]]); c.restore(); kitapEl(c, x, y - 21 * k, k * 0.9); };
const giren = (c, y0, x0, x1, u, i, o) => {   // camiye giren ya da çıkan: uzaklaştıkça küçülür, kapının karanlığında kaybolur
  const x = x0 + (x1 - x0) * u, y = y0 + (554 - y0) * Math.max(0, (u - 0.55) / 0.45), a = Math.min(1, (1 - u) * 14, u * 14); if (a <= 0.02 || SAHNE.bos) return; c.ctx.save(); c.ctx.globalAlpha *= a; kisi(c, x, y, { ...halktan([0, 1, 2, 4, 5, 7, 8, 10][i % 8], 0), act: "walk", kare: 1, ...o }); c.ctx.restore(); };
export function kurbunda(c, yk) {
  const { ctx, t, m } = c, gunduz = c.day > 0.42; if (yk) return yk === "revak" ? revaktakiler(c) : undefined;
  if (c.awake) { const v = 0.476 * boy(596) * 0.72, L = 800, u = (t * v / L) % 1.5; giren(c, 596, 1250, 450, u, 0, { t: t * 0.72, dir: -1 }); giren(c, 590, 1250, 450, 1 - ((t * v / L + 0.8) % 1.5), 5, { t: t * 0.72 + 2, dir: 1 });
    if (weekdayIdx() === FRIDAY && m > 600 && m < 810) for (let i = 0; i < 9; i++) giren(c, 561 + (i * 5) % 11, 236, 446, (t * 0.476 * boy(560) * 0.8 / 210 + i / 9) % 1, i, { t: t * 0.8 + i, dir: 1 }); }
  if (EZAN.some(([a, b]) => m >= a && m < b)) { if (!SAHNE.bos) person(ctx, 650, 211, 43, { act: "stand", t, dir: -1, look: 0.4, robe: "#e8e0cc", hat: "sarik", beard: "#4a3020", seed: 4, sade: true, armTo: [0.07, -0.885], backTo: [-0.075, -0.885], say: true }); kut(ctx, yatay(ctx, 622, 678, "#cfc09c", [0.3, "#f2e8d0"], [1, "#a8946e"]), 622.4, 195, 55.4, 16); for (let i = 0; i <= 8; i++) kut(ctx, "rgba(90,70,44,.5)", 623 + i * 6.7, 196, 1.2, 15); }
  if (gunduz && c.s !== "kis" && !c.yagmur) { const tur = (t * 0.045) % 1, uc = tur < 0.42; for (let i = 0; i < 11; i++) { const a = 0.42 + i * 0.2 + rs(i) * 0.08; if (uc && i % 3 === 0) { const q = tur / 0.42, g = q * TAU + i * 0.09, r = Math.sin(q * Math.PI); guvercin(ctx, 450 + Math.cos(a) * 118 * (1 - r) + r * (Math.cos(g + a) * 210), 359 - Math.sin(a) * 98 * (1 - r) - r * (150 + Math.sin(g + a) * 46), 0.36, t + i * 0.37, { uc: true, dir: Math.sin(g + a) > 0 ? -1 : 1, renk: i % 4 ? "gok" : "beyaz" }); } else guvercin(ctx, 450 + Math.cos(a) * 118, 359.6 - Math.sin(a) * 97, 0.34, t + i * 1.3, { dir: i % 2 ? 1 : -1, renk: i % 4 ? "gok" : "beyaz" }); } }
  revaktakiler(c);
}
function revaktakiler(c) {
  if (SAHNE.bos || !c.awake) return; const { ctx, t } = c, an = SEHIR.an, y = 558.4, k = 0.82, no = /^talebe/.test(an) ? +an.slice(6) : -1, sp = speaker(t, 2), diz = { oturus: "bagdas" };
  if (no < 0 || no === 2) { otur(c, 905, y, { ...T2, ...diz, dir: 1, tut: [[-0.13, -0.2], [0.19, -0.3], "rest", "fist"] }, k); rahle(ctx, 935, y + 1.4, 0.62); if (no < 0) otur(c, 962, y, { ...T3, ...diz, dir: -1, tut: [[-0.17, -0.26], [0.13, -0.2], "fist", "rest"] }, k); otur(c, 1022, y, { ...T1, ...diz, dir: -1, tut: [[-0.14, -0.38], [0.14, -0.38], "fist", "fist"] }, k); kitapEl(ctx, 1022, y - 19, 0.5); }
  if (no === 0) {   // üç talebe tartışır: biri kitaptan okur, öteki itiraz eder; şehzade karşılarında
    otur(c, 872, y, { ...T3, ...diz, dir: 1, el: "diz", expr: "dusunceli" }, k); otur(c, 914, y, { ...T2, ...diz, dir: 1, say: sp === 0, talk: sp === 0, tut: [[-0.13, -0.2], [0.2, -0.3], "rest", "open"] }, k); rahle(ctx, 943, y + 1.6, 0.62); otur(c, 975, y, { ...T1, ...diz, dir: -1, say: sp === 1, talk: sp === 1, expr: "saskin", tut: [[-0.2, -0.5 - 0.02 * Math.sin(t * 3)], [0.13, -0.2], "open", "rest"] }, k); otur(c, 1026, y, { ...ben(), dir: -1, pose: "talk", say: false, expr: "dusunceli", tut: [[-0.13, -0.2], [0.03, -0.41], "rest", "open"] }, k); c.talk.push([TALEBE_TALK[0], [914, y - 46], [975, y - 46], 2]);
  }
  if (no === 1) { otur(c, 872, y, { ...T3, ...diz, dir: 1, expr: "mutlu", el: "diz" }, k); otur(c, 916, y, { ...T1, ...diz, dir: 1, expr: "mutlu", say: sp === 0, talk: sp === 0, tut: [[-0.13, -0.2], [0.25, -0.44 + 0.02 * Math.sin(t * 2.4)], "rest", "open"] }, k); otur(c, 966, y, { ...T2, ...diz, dir: 1, expr: "mutlu", say: sp === 1, talk: sp === 1, tut: [[-0.13, -0.2], [0.03, -0.41], "rest", "open"] }, k); otur(c, 1026, y, { ...ben(), dir: -1, expr: "mutlu", pose: "talk", say: false, el: "diz" }, k); c.talk.push([TALEBE_TALK[1], [916, y - 46], [966, y - 46], 2]); }
}

// ============================================================ avludakiler
function muhafiz(c, x, y, d, act, n, o = {}) { const s = boy(y); kisi(c, x, y, { ...bak("muhafiz"), act, dir: d, seed: 5 + n * 3, rank: undefined, sade: true, kim: undefined, ...(act === "stand" ? n % 2 ? { armTo: [0.1, -0.49] } : KAVUS : {}), ...o }); if (!SAHNE.bos) kilic(c.ctx, x - d * s * 0.05, y - s * 0.485, d > 0 ? 2.55 : 0.59, s * 0.4, true); }
function heyet(c, X, o = {}) {   // şehzade iki muhafızının arasında; yürüyerek gelir, durur
  if (MEWALK.on || c.o.meWalk || SAHNE.bos) return; const d = o.d || 1, y = o.y || 748, s = boy(y), yol = Math.max(0, (o.yol ?? 200) - 0.476 * s * c.T), yur = yol > 0.5, act = yur ? "walk" : "stand", x = X - d * yol;
  if (SEHIR.an === "uyari") { muhafiz(c, X + 104, y - 12, -1, "stand", 1); if (SAHNE.kim !== "muhafiz") muhafiz(c, X - 88, y - 4, 1, "stand", 2, { say: Math.sin(c.t * 2) > -0.6, ...GOGUS, expr: "endiseli" }); kisi(c, X, y, { ...ben(), dir: -1, look: 0.7, ...KAVUS }); return; }   // akşam uyarısı: muhafızların büyüğü yanaşıp konuşur
  muhafiz(c, x - d * 96, y - 12, d, act, 2); if (!o.tek) muhafiz(c, x + d * 104, y - 10, d, act, 1); kisi(c, x, y, { ...ben(), act, dir: yur ? d : o.bak || d, look: yur ? undefined : 0.5, ...(yur ? {} : o.el || KAVUS) });
}
const tabure = (c, x, y, k) => { golge(c, x, y, 13 * k, 3 * k); cokgen(c, yatay(c, x - 11 * k, x + 11 * k, "#f0e8d6", "#a89a7c"), [[x - 9 * k, y - 13 * k], [x + 9 * k, y - 13 * k], [x + 11 * k, y], [x - 11 * k, y]]); oval(c, "#f6f0e2", x, y - 13 * k, 10 * k, 2.8 * k); };
function abdest(c) {   // şadırvanın önünde: biri oturmuş kollarını yıkar, biri eğilmiş yüzüne su çarpar
  const { ctx, t } = c, q = Math.sin(t * 2.1) * 0.03; tabure(ctx, 640, 722, 1.5); otur(c, 640, 722, { yuk: 17, robe: "#3c5a6e", hat: "takke", hatColor: "#e8dcc0", beard: "#4a3020", beardLen: 0.5, seed: 6, dir: 1, oturus: "dik", tut: [[0.12 + q, -0.33], [0.25, -0.33 + q], "open", "fist"] }, 0.8);
  kisi(c, 856, 716, { act: "bend", t: t * 0.5, dir: -1, robe: "#6a4a2a", hat: "sarik", beard: "#8a8078", seed: 14, kilik: "aba", armTo: [0.3, -0.44 + q], backTo: [0.22, -0.46 - q] });
}
function yemle(c, x, y) {   // küçük kız değil, bir çocuk: güvercinlere yem serper
  const { ctx, t } = c, u = (t * 0.35) % 1; cocuk(c, x, y, { robe: "#8a4a3a", hat: "takke", hatColor: "#2f5a6a", seed: 31, dir: 1, armTo: [0.24, -0.5 - 0.06 * Math.sin(t * 2.2)], backTo: [0.03, -0.5] }); const h = boy(y) * 0.66; for (let i = 0; i < 9; i++) { const v = u * 1.7 - i * 0.03; if (v < 0 || v > 1) continue; oval(ctx, "#d8b45a", x + h * 0.26 + v * (16 + i * 5), y - h * 0.52 + v * v * h * 0.5, 1.5, 1.5); }
  for (let i = 0; i < 8; i++) { const a = x + 66 + (i * 47) % 150, b = y + 4 + (i * 29) % 30, g = Math.sin(t * 0.8 + i * 2) > 0.2; guvercin(ctx, a + Math.sin(t * 0.4 + i) * 7, b, (b - 477) / 300 * 0.92, t * (g ? 1.6 : 0.6) + i * 1.7, { dir: i % 2 ? 1 : -1, renk: i % 4 === 1 ? "beyaz" : "gok" }); }
}
function cift(c, x, y, ara = 78, o = {}) { const { t } = c, sp = speaker(t, 1), s = boy(y); kisi(c, x, y, { act: "talk", dir: 1, robe: "#6a4a2a", hat: "takke", hatColor: "#c9b48a", beard: "#3a2616", seed: 6, say: sp === 0, ...KAVUS, ...o.a }); kisi(c, x + ara, y, { act: "talk", t: t + 1.1, dir: -1, robe: "#2f4a3a", hat: "sarik", beard: "#7a6a5a", seed: 5, say: sp === 1, ...GOGUS, ...o.b }); if (!SAHNE.bos) c.talk.push([CAMI_TALK, [x, y - s * 1.04], [x + ara, y - s * 1.04], 1]); }
const seccade = (c, x, y, w, i) => { const u = (y - 477) / 3 * 1.15 * 0.36, a = w / 2, b = a * (1 - u / (y - 477) * 0.8), r = ["#8a2a34", "#274a6e", "#2f5f4a", "#7a4a26"][i % 4], q = (k, r1) => cokgen(c, r1, [[x - b * k, y - u * (0.5 + k * 0.5)], [x + b * k, y - u * (0.5 + k * 0.5)], [x + a * k, y - u * (0.5 - k * 0.5)], [x - a * k, y - u * (0.5 - k * 0.5)]]); q(1, "#e6d6b0"); q(0.9, r); q(0.62, "#d8b86a"); q(0.52, koyu(r, 0.24)); };
const NOT = (c, x, y, k) => { c.save(); c.translate(x, y); c.rotate(-0.12); kut(c, "rgba(40,20,10,.3)", -7 * k, -9 * k, 16 * k, 21 * k); kut(c, "#f4e8cc", -8 * k, -10 * k, 16 * k, 21 * k); for (let i = 0; i < 5; i++) cizgi(c, "rgba(60,40,24,.6)", 0.9 * k, [-5 * k, (-6 + i * 3.4) * k], [(5 - (i % 2) * 3) * k, (-6 + i * 3.4) * k]); c.restore(); };

const AN = {
  // avluya bile seccadeler serilmiş: cemaat hutbeyi dinler, yakındakiler şehzadeyi fark eder
  cuma0(c) {
    const { ctx, t } = c, sira = [[606, 78, 7, 60], [640, 98, 5, 76], [688, 126, 4, 108]], on = [[748, 158, 4, 70]];
    const ciz = (z, L) => { for (const [y, ara, n, x0] of L) for (const yan of [0, 1]) for (let i = 0; i < n; i++) { const x = yan ? 1188 - x0 * 0.6 - i * ara : x0 + i * ara; if ((x > 520 && x < 905) || (y < 685 && Math.abs(x - 138) < 128)) continue; const no = i * 3 + yan * 7 + Math.round(y); if (Math.abs(x - 424) < 60 && y === 688) continue; seccade(z, x, y + 6, boy(y) * 0.62, no); sirt(z, x, y, { ...halktan([0, 1, 2, 4, 5, 7, 8, 10][no % 8], 0), k: undefined }); } };
    if (!SAHNE.bos) { dongu(ctx, "camicuma|" + c.s, 1, 0, 600, 640, [620, 130, 620, 80], z => { z.translate(-600, -640); ciz(z, sira); }); }
    seccade(ctx, 424, 694, 78, 2); const s = boy(688) * 0.82; if (!SAHNE.bos) seyrek(ctx, adi(c), 424, 688, [s * 0.66, s * 1.2, s * 0.66, s * 0.2], "ben", z => sirtOturan(z, 0, 0, s, ben()));
    const d = Math.sin(t * 0.5) > -0.3; otur(c, 318, 690, { ...halktan(2, t), dir: 1, oturus: "bagdas", look: 0.9, expr: "saskin", say: d, talk: d, tut: [[-0.13, -0.2], [0.13, -0.52], "rest", "open"] }); otur(c, 528, 690, { ...halktan(0, t + 2), dir: -1, oturus: "bagdas", expr: "mutlu", say: false, tut: [[-0.03, -0.41], [0.13, -0.2], "open", "rest"] });
    if (!SAHNE.bos) { dongu(ctx, "camicumaon|" + c.s, 1, 0, 600, 748, [620, 170, 620, 50], z => { z.translate(-600, -748); ciz(z, on); }); c.talk.push([[[_t("Şehzade de burada!"), _t("Bizimle saf tutmuş…")]], [318, 690 - s * 1.0], [528, 690 - s * 1.0], 1]); }
  },
  // kapıda dilekçeliler: muhafız itmek ister, şehzade bir eliyle durdurur; biri elini öper
  cuma1(c) {
    const { ctx, t } = c, y = 752, s = boy(y), sp = speaker(t, 3), L = [[706, 734, 4], [770, 726, 2], [838, 736, 7], [905, 728, 1], [968, 738, 5], [1036, 730, 8]];
    L.forEach(([x, Y, i], n) => { const h = boy(Y), up = n % 2, a = up ? [0.25, -0.93 + 0.012 * Math.sin(t * 2 + n)] : [0.16, -0.58]; kisi(c, x, Y, { ...halktan(i, t + n), dir: -1, say: n === (sp ? 1 : 4), armTo: a, backTo: up ? [-0.03, -0.495] : [0.05, -0.55] }); if (!SAHNE.bos) NOT(ctx, x - a[0] * h, Y + a[1] * h - (up ? 8 : 4), h / 150); });
    muhafiz(c, 560, y - 6, 1, "stand", 1, { armTo: [0.29, -0.62], backTo: [0.2, -0.6], expr: "ofkeli" }); muhafiz(c, 196, y - 12, 1, "stand", 2);
    kisi(c, 408, y, { ...ben(), dir: 1, look: 0.7, armTo: [0.29, -0.74], frontPose: "open", backTo: [-0.21, -0.6], expr: "sakin" });   // bir eliyle durdurur, öteki eli öpülür
    if (!SAHNE.bos) { const L = halktan(5, t), S = s * 0.98, q = 0.5 + 0.5 * Math.sin(t * 0.9); egilen(ctx, 306, y + 8, S, { ...L, q: 0, b: 0.86 + q * 0.12, bas: 0.12, dir: 1, el: [0.37, -0.6], el2: [0.38, -0.63] }); }
    if (!SAHNE.bos) c.talk.push([[[_t("Efendimiz, köyümüzün suyu…"), _t("Elinizi öpeyim, şehzadem.")], [_t("Dilekçem var, şehzadem!"), _t("Allah ömür versin.")]], [838, 736 - s * 1.04], [330, y - s * 0.86], 3]);
  },
  // caminin kapısında bekleyenler: dullar, bir ihtiyar, köşede kör dilenci
  sadaka(c) {
    const { ctx, t } = c, y = 748, s = boy(y), g = yum(((t * 0.32) % 1) / 0.3) * (1 - yum((((t * 0.32) % 1) - 0.62) / 0.2)); muhafiz(c, 236, y - 12, 1, "stand", 2);
    kisi(c, 372, y, { ...ben(), dir: 1, look: 0.7, expr: "mutlu", armTo: [0.2 + g * 0.1, -0.52 + g * 0.05], backTo: [0.05, -0.525] }); if (!SAHNE.bos && g > 0.2) oval(ctx, "#f0cc6a", 372 + (0.23 + g * 0.1) * s, y - s * (0.5 - g * 0.05), 3.6, 2.6);
    otur(c, 470, y + 4, { robe: "#4a3f52", hat: "yasmak", veil: "#e4dccb", seed: 21, dir: -1, expr: "duygulu", tut: [[-0.24, -0.4 + g * 0.02], [-0.04, -0.34], "open", "open"], oturus: "diz" }); cocuk(c, 534, y - 2, { robe: "#7a5a3a", hat: "takke", hatColor: "#8a7a5a", seed: 33, dir: -1, armTo: [0.03, -0.5], backTo: [-0.03, -0.5], k: 0.5 });
    otur(c, 922, y - 8, { robe: "#5a4a3a", hat: "yasmak", veil: "#cfc4ae", seed: 27, dir: -1, expr: "uzgun", oturus: "diz", el: "kavus" });
    otur(c, 1010, y + 8, { robe: "#7a6a52", inner: "#d8ccb0", hat: "takke", hatColor: "#8a7a5a", beard: "#d8d0c4", beardLen: 0.9, seed: 9, skin: "#b87e56", dir: -1, expr: "uyku", say: true, talk: true, oturus: "bagdas", tut: [[-0.25, -0.62 + 0.012 * Math.sin(t * 1.4)], [0.16, -0.5 + 0.012 * Math.sin(t * 1.4 + 1)], "open", "open"] }); if (!SAHNE.bos) { cizgi(ctx, "#6a4626", 5, [1072, y + 14], [1052, y - s * 0.62]); oval(ctx, "#6a3f22", 962, y + 18, 15, 5); oval(ctx, "#8f5f34", 962, y + 15, 15, 5); oval(ctx, "#4a2c18", 962, y + 15, 11.6, 3.4); for (let i = 0; i < 3; i++) oval(ctx, "#e6c468", 957 + i * 5, y + 15, 2.6, 1.4); }
  },
  // çınarın altındaki kerevette Şeyh Hamdi'yle
  hamdi(c, no) {
    const { ctx, t } = c, y = 653, k = 128 / boy(653) * 0.82, sp = Math.sin(t * 0.7) > -0.4, L = { ...bak("hamdi"), kim: "hamdi" }; otur(c, 258, y, { ...L, dir: 1, say: sp, talk: sp, oturus: "bagdas", expr: ["mutlu", "sakin", "endiseli"][no], ...(no === 1 ? { el: "tesbih" } : no === 2 ? { tut: [[-0.13, -0.2], [0.17, -0.6], "rest", "open"] } : { tut: [[-0.13, -0.2], [0.03, -0.41], "rest", "open"] }) }, k);
    otur(c, 348, y, { ...ben(), dir: -1, say: false, expr: ["mutlu", "dusunceli", "uzgun"][no], ...(no === 2 ? { el: "kavus" } : { el: "diz" }) }, k);
    if (no === 1 && !SAHNE.bos) { const X = 303, Y = y - 4, f = Math.sin(t * 6) * 1.2 + Math.sin(t * 1.3) * 2; oval(ctx, "#8a5a24", X, Y, 9, 3.4); cokgen(ctx, yatay(ctx, X - 6, X + 6, "#e6bc5a", "#7a5018"), [[X - 6, Y - 2], [X + 6, Y - 2], [X + 3, Y - 14], [X - 3, Y - 14]]); ctx.fillStyle = "#ffd87a"; ctx.beginPath(); ctx.moveTo(X - 1.8, Y - 13.4); ctx.quadraticCurveTo(X - 2.2 + f * 0.3, Y - 18, X + f * 0.7, Y - 23); ctx.quadraticCurveTo(X + 2.6 + f * 0.3, Y - 18, X + 1.8, Y - 13.4); ctx.fill(); isik(ctx, X, Y - 18, 34, "255,200,110", 0.26); }
    muhafiz(c, 452, 676, 1, "stand", 1); void ctx;
  },
};
export function avludakiler(c, yk) {
  if (!c.awake && !MEWALK.on) { bekci(c); return; } const { t } = c, an = SEHIR.an, yurur = MEWALK.on || c.o.meWalk;
  if (yk === "revak") { if (an === "talebe2" && !SAHNE.bos) { const y = 588; kisi(c, 842, y, { ...T3, act: "talk", dir: -1, look: 0.7, say: Math.sin(t * 0.8) > -0.3, expr: "mutlu", armTo: [0.24, -0.72 + 0.02 * Math.sin(t * 1.6)], backTo: [-0.03, -0.495] }); kisi(c, 784, y + 1, { ...ben(), dir: 1, look: 0.6, expr: "mutlu", say: false, ...KAVUS }); c.talk.push([TALEBE_TALK[2], [842, y - 72], [905, 558 - 48], 2]); } return; }
  if (yk === "cinar") { AN.hamdi(c, +an.slice(5) || 0); return; }
  if (an === "cuma0" && !yurur) { AN.cuma0(c); return; }
  if (c.s !== "kis" && !c.yagmur) otur(c, 66, 672, { yuk: 22, robe: "#4a5a3a", hat: "sarik", beard: "#e4e0d8", seed: 9, dir: 1, oturus: "dik", el: "tesbih" }, 0.8);
  abdest(c); const f = !yurur && AN[an]; if (f) f(c); else { cift(c, 934, 780, 78); if (c.s !== "kis" && !c.yagmur) yemle(c, 118, 764); if (!yurur) heyet(c, 420, { yol: 180 }); }
}
function bekci(c) { const { ctx, t } = c, y = 716, s = boy(y), v = 0.476 * s * 0.6, L = 620, u = ((t * v) % (2 * L) + 2 * L) % (2 * L), d = u < L ? 1 : -1, x = 300 + (u < L ? u : 2 * L - u); void ctx; kisi(c, x, y, { act: "carry", t: t * 0.6, dir: d, robe: "#4a4034", hat: "takke", hatColor: "#6a2f26", beard: "#8a8078", seed: 77, yuk: "fener", sade: true, kilik: "aba" }); if (!SAHNE.bos) c.lamps.push([x + d * s * 0.19, y - s * 0.42, 150]); }

// ============================================================ caminin içi
export function saf(z, y, n, x0, ara, atla = [], f = "dur") {   // sırtı bize dönük bir saf
  for (let i = 0; i < n; i++) { if (atla.includes(i)) continue; const x = x0 + i * ara, no = (i * 5 + Math.round(y)) % 8, L = halktan([0, 1, 2, 4, 5, 7, 8, 10][no], 0); if (f === "dur") person(z, x, y, ib(y) * (0.97 + rs(i + y) * 0.06), { ...L, act: "stand", t: 0, arka: true, kal: true, ...BAGLI }); else sirtOturan(z, x, y, ib(y) * 0.82, L); }
}
function kursu(c, x, y, k) {   // vaiz kürsüsü: oymalı ceviz, birkaç basamak
  golge(c, x + 10, y, 76 * k, 12 * k, 0.36); const w = 58 * k, h = 141 * k, a = "#7a4a2a"; for (let i = 0; i < 4; i++) kut(c, dusey(c, y - (i + 1) * 34 * k, y - i * 34 * k, acik(a, 0.16), koyu(a, 0.3)), x - w - (4 - i) * 15 * k, y - (i + 1) * 34 * k, 16 * k, (i + 1) * 34 * k);
  M.tahta(c, x - w, y - h, w * 2, h, a, 14 * k, { dik: 1, uzun: 1, toh: 4 }); kut(c, yatay(c, x - w, x + w, "rgba(255,226,180,.2)", [0.4, "rgba(255,226,180,0)"], [1, "rgba(20,8,4,.4)"]), x - w, y - h, w * 2, h); for (const [q, r] of [[0.14, 0.34], [0.54, 0.34]]) { c.strokeStyle = "#d8b45a"; c.lineWidth = 2; c.strokeRect(x - w * 0.8, y - h + h * q, w * 1.6, h * r); for (let i = -1; i <= 1; i++) { const X = x + i * w * 0.5, Y = y - h + h * (q + r / 2); for (let j = 0; j < 8; j++) { const g = j / 8 * TAU; cizgi(c, "rgba(216,180,90,.8)", 1.4, [X, Y], [X + Math.cos(g) * w * 0.2, Y + Math.sin(g) * h * r * 0.36]); } oval(c, "#e6d8b0", X, Y, 4 * k, 4 * k); } }
  kut(c, "#8f5a34", x - w - 5, y - h - 7 * k, w * 2 + 10, 9 * k); kut(c, "#7a1f2b", x - w + 4, y - h - 13 * k, w * 2 - 8, 8 * k); for (const d of [-1, 1]) { kut(c, yatay(c, x + d * w - 4, x + d * w + 4, "#a8703e", "#5a3420"), x + d * w - 4, y - h - 40 * k, 8, 40 * k); oval(c, "#c9a24a", x + d * w, y - h - 42 * k, 5, 5); }
}
export function icerdekiler(c) {
  const { ctx, t } = c, an = SEHIR.an; c.b = ib;
  if (an === "namaz") {   // saflar: şehzade ortadaki safta, herkesten biri
    kisi(c, 600, 512, { robe: "#e6dcc4", hat: "sarik", beard: "#b8b0a4", seed: 3, arka: true, ...BAGLI, k: 1.05 });
    dongu(ctx, "saf1", 1, 0, 600, 566, [470, 210, 470, 20], z => { z.translate(-600, -566); saf(z, 566, 11, 210, 78); }); dongu(ctx, "saf2", 1, 0, 600, 650, [560, 260, 560, 24], z => { z.translate(-600, -650); saf(z, 650, 9, 172, 107, [4]); }); kisi(c, 600, 650, { ...ben(), arka: true, ...BAGLI }); dongu(ctx, "saf3", 1, 0, 600, 772, [640, 320, 640, 30], z => { z.translate(-600, -772); saf(z, 772, 7, 156, 148, [3]); }); return;
  }
  const no = +(/\d/.exec(an) || [0])[0], son = /s$/.test(an) && c.T > 11, X = 330, Y = 618, s = 188 * 0.82; dongu(ctx, "kursu", 1, 0, X, Y, [150, 200, 90, 20], z => kursu(z, 0, 0, 1));
  const L = { ...bak("hamdi"), kim: "hamdi" }, sp = Math.sin(t * 0.7) > -0.5, q = Math.sin(t * 1.3), EL = [[[-0.13, -0.2], [0.26, -0.55 + q * 0.03], "rest", "open"], [[-0.13, -0.2], [0.1, -0.56], "rest", "fist"], [[-0.13, -0.2], [0.24, -0.46 + q * 0.015], "rest", "open"], [[-0.16, -0.36], [0.16, -0.36], "fist", "fist"], [[0.02, -0.41], [0.24, -0.4 + q * 0.02], "open", "open"]][no];
  if (SAHNE.bos) { /* şeyh önde konuşuyor; kürsü boş, cemaat yerinde */ } else if (son) kisi(c, 478, 628, { ...L, dir: 1, look: 0.7, expr: "mutlu", ...GOGUS, egim: 1 }); else { seyrek(ctx, adi(c), X, 471, [110, 180, 110, 30], an, z => { seated(z, 0, 0, s, { ...L, t, dir: 1, cushion: false, oturus: "bagdas", say: sp, talk: sp, expr: ["sogukkanli", "sakin", "sakin", "mutlu", "duygulu"][no], tut: EL }); if (no === 2) { const a = 0.27 * s, b = (-0.5 + q * 0.015) * s; oval(z, "#8a1f24", a, b, 9, 9); oval(z, "#c8433e", a - 2, b - 2, 6, 6); cokgen(z, "#a83a30", [[a - 4, b - 7], [a - 5, b - 14], [a, b - 10], [a + 5, b - 14], [a + 4, b - 7]]); } if (no === 3) kitapEl(z, 0, -0.38 * s, 1.5); }); }
  // cemaat: sırtı bize dönük, halıda oturur; şehzade en önde, yandan görünür
  const bosluk = no === 4 ? [2, 3] : []; dongu(ctx, "vaaz1|" + no, 1, 0, 600, 640, [560, 170, 560, 30], z => { z.translate(-600, -640); saf(z, 640, 6, 560, 100, [0, ...bosluk], "otur"); });
  if (no === 4) for (const [x, i] of [[762, 0], [842, 1]]) otur(c, x, 640, { robe: ["#7a5a3a", "#5a6a4a"][i], hat: "takke", hatColor: ["#c9b48a", "#8a3a2a"][i], beard: null, biyik: null, genc: true, seed: 40 + i, dir: -1, oturus: "diz", el: "diz", expr: "uzgun", kal: true }, 0.56);   // yetim iki çocuk ön safta
  otur(c, 556, 652, { ...ben(), dir: -1, say: false, expr: ["dusunceli", "sakin", "dusunceli", "mutlu", "duygulu"][no], oturus: "diz", el: "diz" });
  dongu(ctx, "vaaz2|" + no, 1, 0, 600, 712, [620, 210, 620, 34], z => { z.translate(-600, -712); saf(z, 712, 8, 128, 134, no === 0 ? [3, 5, 6] : no === 4 ? [3, 5] : [3], "otur"); }); if (no === 0) for (const [x, i] of [[754, 0], [926, 1]]) otur(c, x, 712, { robe: ["#7a2a1a", "#2a3f5a"][i], trim: "#c9a24a", hat: "kavuk", top: "#7a2a1a", beard: "#2a1a10", beardLen: 0.5, seed: 50 + i, dir: i ? -1 : 1, oturus: "bagdas", el: "diz", expr: "uyku", kal: true });   // birkaç sipahi yere bakar
  dongu(ctx, "vaaz3", 1, 0, 600, 798, [640, 260, 640, 20], z => { z.translate(-600, -798); saf(z, 798, 7, 150, 172, [], "otur"); });
}
