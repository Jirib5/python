// Dört şehzade: Korkud, Ahmed, Orhan, Yakub. Her adın kendi yüzü, boyu bosu, sarığı, kaftanı ve huyu vardır.
// Oyuncunun çizildiği her yer (konuşma, ayakta, oturan, atlı, padişah) buradan beslenir:
//   ME  → ayakta ve oturan figür (life.js person, flat.js seated) · SEN → yarım boy yüz (talker.js LOOKS.sen)
//   benGorunus(yaş) → o yaştaki hâli (yıllar filmi, taht kavgası, padişahlık)
// Ad seçilince ya da kayıt açılınca sehzadeOl(ad) çağrılır; dosyanın geri kalanı yalnız veri taşır.
import { _t } from "./i18n.js";

// Yüz ölçüleri: yuz { g en, y boy, c çene genişliği (+ köşeli, − ince), e elmacık, u çene ucu }
//   gz { w en, h açıklık, eg dış ucu kalkık (+) / inik (−), kr sürme/kirpik }  ·  ks { w kalınlık, u uzunluk, y kavis, eg eğim, al alçaklık }
//   brn burun: ince | kalkik | genis | kemer  ·  dd ağız { w en, alt alt dudak, gul güleçlik, yan bir köşesi kalkık }  ·  zulf şakaktaki saç  ·  cil çil · al yanak rengi · yara kaştaki iz
// Sarık: sr { w, h ölçü; cap külah; kap külahın boyu; serit renkli iplik; tuy sorguç tüyü; tas mücevher; cicek | kalem | uc }
// Beden: gen omuz genişliği · yaka: kurk | kakum (ak kürk) | dik | kol (kısa kollu üst kaftan)  ·  des kumaş deseni (kumasdesen.js)
export const SEHZADE = {
  Korkud: {
    skin: "#ecc4a2", sac: "#5e3219", beard: "#6a3a1e", brow: "#5a3018", eye: "#8a6424",
    yuz: { g: 0.94, y: 1.07, c: -0.05, e: 0.01, u: 0.34 }, gz: { w: 1.02, h: 1.08, eg: -0.1, kr: 0 }, ks: { w: 0.075, u: 1.05, y: 0.05, eg: -0.05 }, brn: "ince", dd: { w: 0.94, alt: 0.5 }, zulf: "dalga",
    sr: { w: 1.16, h: 1.14, cap: "#2f6b55", kap: 0.9, serit: "#7fae98", tuy: "ak", tas: "#1f8a5a", kalem: true, uc: true },
    gen: 0.95, yaka: "kurk", fur: "#6a4a2e", inner: "#f0e4c8", sash: "#c9a25a", shoe: "#7a2a1e",
    robe: "#2f6b55", trim: "#e3c06a", des: "yaprak", taht: { robe: "#1f5a48", trim: "#e8c27a", des: "nar", yaka: "kurk", fur: "#3a261a", inner: "#f3e8cc", sash: "#a8202e" },
    kaftan: _t("Yeşil kutnu kaftan"),
  },
  Ahmed: {
    skin: "#f4d2b6", sac: "#b9793c", beard: "#b07434", brow: "#a06a30", eye: "#4a86b4",
    yuz: { g: 1.04, y: 0.97, c: 0.05, e: 0.03, u: 0.42 }, gz: { w: 1.06, h: 1.16, eg: -0.04, kr: 0 }, ks: { w: 0.082, u: 0.96, y: 0.06, eg: -0.05 }, brn: "kalkik", dd: { w: 1.06, alt: 0.55, gul: 0.045 }, zulf: "bukle", cil: true, al: 0.15,
    sr: { w: 1.1, h: 1.02, cap: "#c8553a", kap: 1, serit: "#8fb8d8", tuy: "ince", tas: "#c0392b", cicek: "karanfil" },
    gen: 1, yaka: "kakum", fur: "#f3eee2", inner: "#f1dca4", sash: "#b8434e", shoe: "#9a5a2a",
    robe: "#4a7ea8", trim: "#f4ead0", des: "bulut", taht: { robe: "#2a4f8f", trim: "#f0d79a", des: "lale", yaka: "kakum", fur: "#f3eee2", inner: "#f6ecd0", sash: "#a8202e" },
    kaftan: _t("Mavi kutnu kaftan"),
  },
  Orhan: {
    skin: "#cf9a70", sac: "#1c120c", beard: "#241710", brow: "#1c120c", eye: "#7a4a1a",
    yuz: { g: 1.05, y: 1.0, c: 0.11, e: 0, u: 0.5 }, gz: { w: 1.04, h: 0.92, eg: 0.05, kr: 0 }, ks: { w: 0.125, u: 1.1, y: 0.005, eg: 0.08, al: 0.03 }, brn: "genis", dd: { w: 1.08, alt: 0.4 }, zulf: "kisa", yara: true,
    sr: { w: 1.04, h: 0.84, cap: "#a8202a", kap: 1.9, serit: "#b8452e", tuy: "kara", tas: "#2a9aa0" },
    gen: 1.1, yaka: "kol", yen: "#e9d9b4", kemer: true, inner: "#e9d9b4", sash: "#4a2c18", shoe: "#3a2418",
    robe: "#a63a22", trim: "#e8c27a", des: "kaplan", taht: { robe: "#9a1c22", trim: "#f0cf6a", des: "kaplan", yaka: "kol", yen: "#d8b04e", inner: "#f0e0b4", sash: "#3a1c10", kemer: true },
    kaftan: _t("Al kutnu kaftan"),
  },
  Yakub: {
    skin: "#dcae86", sac: "#120e10", beard: "#1a1416", brow: "#141014", eye: "#4f8a52",
    yuz: { g: 0.92, y: 1.06, c: -0.05, e: 0.05, u: 0.28 }, gz: { w: 1.1, h: 0.84, eg: 0.16, kr: 0.6 }, ks: { w: 0.092, u: 1.16, y: 0.025, eg: 0.12, al: 0.02 }, brn: "kemer", dd: { w: 0.94, alt: 0.3, yan: 0.05 }, zulf: "duz",
    sr: { w: 1.0, h: 1.36, cap: "#4a2a50", kap: 1.1, serit: "#8d8aa8", tuy: "gumus", tas: "#3a5fc0" },
    gen: 0.97, yaka: "dik", inner: "#d9d6de", sash: "#8f93a6", shoe: "#2a2230",
    robe: "#4e3358", trim: "#cfd3dc", des: "hilal", taht: { robe: "#33223f", trim: "#e3c98a", des: "hilal", yaka: "dik", inner: "#e6e0ea", sash: "#b8923a" },
    kaftan: _t("Mürdüm kutnu kaftan"),
  },
};
export const SIRA = ["Korkud", "Ahmed", "Orhan", "Yakub"];
export const sehzade = ad => SEHZADE[ad] || SEHZADE.Korkud;

let kim = "Korkud";
export const benKim = () => kim;
export const ben = () => SEHZADE[kim];

// Üstündeki: shop.js doldurur ({ robe, trim, des, yaka?, fur?, sorguc?, taht? }); yoksa kendi günlük kaftanı.
//   des null: düz kumaş · yaka/fur: samur kürk gibi kendi biçimi olan giysi · sorguc: mücevherli sorguç takılı · taht: padişah oldu
export const giyim = { sor: null };
export const gunluk = b => ({ robe: b.robe, trim: b.trim, des: b.des });
const ustunde = () => { try { const g = giyim.sor && giyim.sor(); if (g) return g; } catch (e) { /* oyun daha açılmadı */ } return gunluk(ben()); };
// Kaftanın biçimi: her şehzadenin terzisi kendi kesimini diker (yaka, kol, kemer); giysi kendi biçimini taşıyorsa o
const KESIM = ["yaka", "fur", "yen", "kemer", "inner", "sash"];
const kesim = (b, g, k) => { if (g.yaka && ["yaka", "fur", "yen", "kemer"].includes(k)) return g[k]; const t = g.taht ? b.taht : null; return t && k in t ? t[k] : b[k]; };
// Sarık: mücevherli sorguç takılıysa büyüğü; tahtta ak külahlı, daha iri padişah kavuğu
const srBuyuk = {}, sarigi = (b, ad, g) => !g.sorguc && !g.taht ? b.sr : srBuyuk[ad + (g.taht ? "t" : "s")] ||= { ...b.sr, buyuk: true, ...(g.taht ? { cap: "#f4ede0", w: b.sr.w * 1.07, h: b.sr.h * 1.08, kalem: false } : null) };

// Oyuncunun figürü: { ...ME, … } diye yayılınca o anki yüz, sarık ve kaftan kopyalanır
export const ME = { rank: "sehzade", hat: "kavuk", beardLen: 0, seed: 4.2 };
export const SEN = { hat: "kavuk", plume: true, age: 16, beardLen: 0 };
const YUZ = ["skin", "beard", "brow", "eye", "yuz", "gz", "ks", "brn", "dd", "zulf", "sac", "cil", "al", "yara", "gen"];
for (const o of [ME, SEN]) {
  const al = (k, f) => Object.defineProperty(o, k, { enumerable: true, configurable: true, get: f });
  for (const k of YUZ) al(k, () => ben()[k]);
  for (const k of ["robe", "trim", "des"]) al(k, () => ustunde()[k]);
  for (const k of KESIM) al(k, () => kesim(ben(), ustunde(), k));
  al("sr", () => sarigi(ben(), kim, ustunde()));
}
Object.defineProperty(ME, "shoe", { enumerable: true, configurable: true, get: () => ben().shoe });
Object.defineProperty(SEN, "top", { enumerable: true, configurable: true, get: () => ben().sr.cap });
// Kaftanı çıkarmışken (gecelik, peştemal, kılık değiştirme) { ...ME, ...SADE, robe: … }: yüz onun, giysi sade
export const SADE = { des: "yok", yaka: undefined, fur: undefined, yen: undefined, kemer: undefined, inner: undefined, sash: undefined, sr: undefined, rank: null, plume: null };

export function sehzadeOl(ad) { kim = SEHZADE[ad] ? ad : "Korkud"; }

// Yaşa göre yüz: 16–17 bıyık terler, 18–19 ince bıyık, 20–21 seyrek sakal, 22'den sonra yavaş yavaş uzar
const SAKAL = y => y < 18 ? { beardLen: 0 } : y < 20 ? { beardLen: 0.1, mustache: true } : y < 22 ? { beardLen: 0.24, genc: true } : { beardLen: Math.min(0.55, 0.3 + (y - 22) * 0.12) };
// giy: denemek için başka giysi (gardırop); verilmezse üstündeki
export const benGorunus = (yas = 16, ad = kim, giy = null) => {
  const b = sehzade(ad), g = giy || (ad === kim ? ustunde() : gunluk(b)), o = { full: true, age: yas, hat: "kavuk", plume: true, top: b.sr.cap };
  for (const k of YUZ) o[k] = b[k]; for (const k of KESIM) o[k] = kesim(b, g, k);
  return Object.assign(o, SAKAL(yas), { robe: g.robe, trim: g.trim, des: g.des, sr: sarigi(b, ad, g) });
};
export const tahtKumas = (ad = kim) => { const t = sehzade(ad).taht; return { robe: t.robe, trim: t.trim, des: t.des }; };
// Kırlaşan sakal: kendi renginden ağara doğru
export const kat = (a, b, k) => { const n = v => parseInt(v.slice(1), 16), x = n(a), y = n(b), f = s => Math.round(((x >> s) & 255) + (((y >> s) & 255) - ((x >> s) & 255)) * k); return "#" + ((f(16) << 16) | (f(8) << 8) | f(0)).toString(16).padStart(6, "0"); };
export const kir = (renk, yas) => yas > 60 ? "#e6e2d8" : yas > 46 ? kat(renk, "#b4aa9c", 0.78) : yas > 38 ? kat(renk, "#a89c8c", 0.3) : renk;
// Padişahlığı: figür (tahtta oturan, törende yürüyen) ve yarım boy yüz. giy: üstüne aldığı başka kaftan ({ robe, trim, des })
export const tahtFigur = (yas = 24, ad = kim) => { const b = sehzade(ad), g = { taht: true, robe: b.taht.robe, trim: b.taht.trim, des: b.taht.des }, o = { rank: "padisah", hat: "kavuk", seed: 4.2, plume: true, shoe: b.shoe }; for (const k of YUZ) o[k] = b[k]; for (const k of KESIM) o[k] = kesim(b, g, k); return Object.assign(o, { robe: g.robe, trim: g.trim, des: g.des, sr: sarigi(b, ad, g), beard: kir(b.beard, yas), sac: kir(b.sac, yas), beardLen: Math.min(1, 0.45 + Math.max(0, yas - 24) * 0.012) }, yas > 60 ? { brow: "#cfc9bc" } : null); };
export const tahtGorunus = (yas = 24, ad = kim, giy = null) => { const o = { ...tahtFigur(yas, ad), full: true, age: yas, top: "#f4ede0" }; delete o.rank; delete o.seed; return giy ? Object.assign(o, giy) : o; };
// Cihan haritasında tahtta oturan kendi şehzaden mi? padisahKim.sor() realmui.js'te dolar: { ad, yas } ya da null (tarihteki padişah, oğlun tahta geçmiş)
export const padisahKim = { sor: null };
export const kendiPadisah = () => { try { return padisahKim.sor ? padisahKim.sor() : null; } catch (e) { return null; } };
const GENEL = { rank: "padisah", hat: "kavuk", seed: 4.2, robe: "#a8202e", trim: "#e8c27a", inner: "#f0e4c8", plume: true, skin: "#ecc4a2", beard: "#4a2a16", beardLen: 0.5, brow: "#5a3018", eye: "#4a3020" };
export const padisahFigur = () => { const k = kendiPadisah(); return k ? tahtFigur(k.yas, k.ad) : GENEL; };
// Oğulları babalarına çeker: ten, saç, göz ve kaş (harem.js, surek.js)
export const ogulYuzu = () => { const k = kendiPadisah(); if (!k) return null; const b = sehzade(k.ad); return { skin: b.skin, eye: b.eye, brow: b.brow, sac: b.sac, beard: b.beard, cil: b.cil }; };
