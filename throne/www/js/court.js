// Osmanlı Divanı: paşalar, divan toplantıları, kurtarılabilir ölümler, taht kavgası ve kardeş meselesi.
// Tarih kendi yolunda akar; ama kararların onu değiştirir. Sahneler courtui.js'te çizilir.
import { _t } from "./i18n.js";
import { meets, needWord } from "./util.js";
import { COUNTRIES, PROV } from "./world.js";
import { logEv, addArmy, declare, makePeace, monthIdx, atWar, pasha, hooksR, ally, incomeBase, income, upkeep, bldCount } from "./realm.js";
import { SECTORS, satTarget, BUILDING, BUILDINGS, TECH, TECH_YEAR } from "./devlet.js";

const mi = (y, m) => y * 12 + m - 1;           // m: 1–12
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- paşalar: [doğum, ilk görünme yılı, tarihî ölüm (yıl, ay, sebep)]
export const PASHAS = {
  sokollu: { name: _t("Sokollu Mehmed Paşa"), short: _t("Sokollu"), born: 1505, from: 1566, die: [1579, 10, "suikast"], sevk: 7, siyaset: 10, deniz: 5, sad: 75,
    look: { robe: "#3d5a44", beard: "#e8e4dc", beardLen: 1.25, hat: "kallavi", fur: "#7a5a3a" },
    bio: _t("Üç padişaha sadrazamlık eden Bosnalı vezir. Hem hazineyi hem orduyu tanır; Süveyş'e kanal açmayı düşleyen adam.") },
  lala: { name: _t("Lala Mustafa Paşa"), short: _t("Lala Mustafa"), born: 1500, from: 1566, die: [1580, 8, _t("yaşlılık")], sevk: 8, siyaset: 6, deniz: 2, sad: 60,
    look: { robe: "#6a3a22", beard: "#d8d4cc", beardLen: 1.0, hat: "kallavi", fur: "#5a3a22" },
    bio: _t("Kıbrıs'ın fatihi, Çıldır'ın galibi. Sokollu'nun can düşmanı; sadarete göz dikmiş.") },
  piyale: { name: _t("Piyale Paşa"), short: _t("Piyale"), born: 1515, from: 1566, die: [1578, 1, _t("hastalık")], sevk: 5, siyaset: 5, deniz: 8, sad: 70,
    look: { robe: "#24427a", beard: "#9a6a3a", beardLen: 0.8, hat: "kallavi", fur: "#5a4a3a" },
    bio: _t("Cerbe'de Haçlı donanmasını yakan kaptan. Sakız'ı alan, Hindistan'a kadar adı duyulan amiral.") },
  kilicali: { name: _t("Kılıç Ali Paşa"), short: _t("Kılıç Ali"), born: 1500, from: 1566, die: [1587, 6, _t("yaşlılık")], sevk: 5, siyaset: 5, deniz: 9, sad: 75,
    look: { robe: "#1f4a5a", beard: "#cfcac0", beardLen: 0.9, hat: "kallavi", fur: "#3a2a1a" },
    bio: _t("Kalabriya'dan gelen eski bir esir; İnebahtı'dan donanmanın bir kanadını kurtaran tek amiral. Bir kışta yeni donanma yaptırdı.") },
  sinan: { name: _t("Koca Sinan Paşa"), short: _t("Koca Sinan"), born: 1506, from: 1566, die: [1596, 4, _t("yaşlılık")], sevk: 7, siyaset: 5, deniz: 3, sad: 55,
    look: { robe: "#7a2a22", beard: "#bdb6aa", beardLen: 1.1, hat: "kallavi", fur: "#6a4a2e" },
    bio: _t("Yemen'i ve Tunus'u alan sert, hırslı Arnavut. Kendinden başka kimseyi beğenmez.") },
  ozdemir: { name: _t("Özdemiroğlu Osman Paşa"), short: _t("Özdemiroğlu"), born: 1526, from: 1576, die: [1585, 10, _t("hastalık")], sevk: 9, siyaset: 6, deniz: 2, sad: 85,
    look: { robe: "#4a5a2a", beard: "#3a2414", beardLen: 0.6, hat: "kallavi", fur: "#4a3420", mustache: true },
    bio: _t("Özdemir Paşa'nın oğlu; Yemen'de ve Habeş'te kılıcıyla sivrilmiş bir asker. Askerin sevdiği paşa.") },
  ferhad: { name: _t("Ferhad Paşa"), short: _t("Ferhad"), born: 1535, from: 1578, die: [1595, 10, "idam"], sevk: 6, siyaset: 5, deniz: 2, sad: 60,
    look: { robe: "#7a1f2b", beard: "#2a1a10", beardLen: 0.5, hat: "kallavi", mustache: true, fur: "#5a3a22" },
    bio: _t("Revan'ı tahkim eden, Safevi barışını imzalatan paşa. Koca Sinan onu hiç sevmez.") },
  siyavus: { name: _t("Siyavuş Paşa"), short: _t("Siyavuş"), born: 1538, from: 1580, die: [1602, 4, _t("yaşlılık")], sevk: 4, siyaset: 7, deniz: 2, sad: 65,
    look: { robe: "#4a2c5a", beard: "#5a3a20", beardLen: 0.7, hat: "kallavi", fur: "#6a4a2e" },
    bio: _t("Macar asıllı, sakin, hesabı iyi bir vezir. Kılıçtan çok kalemle iş görür.") },
  cigala: { name: _t("Cığalazade Sinan Paşa"), short: _t("Cığalazade"), born: 1545, from: 1580, die: [1605, 12, _t("hastalık")], sevk: 6, siyaset: 4, deniz: 7, sad: 55,
    look: { robe: "#2a4a6a", beard: "#2a1a10", beardLen: 0.45, hat: "kallavi", mustache: true, fur: "#3a2a1a" },
    bio: _t("Cenevizli Cigala ailesinden, çocukken esir düşüp saraya alınmış. Deniz de bilir, kara da; ama sabırsızdır.") },
  // 1600 sonrasının paşaları (0.62.0)
  tiryaki: { name: _t("Tiryaki Hasan Paşa"), short: _t("Tiryaki Hasan"), born: 1530, from: 1598, die: [1611, 4, _t("yaşlılık")], sevk: 9, siyaset: 4, deniz: 1, sad: 80,
    look: { robe: "#5a4a2a", beard: "#e0dcd2", beardLen: 1.0, hat: "kallavi", fur: "#4a3a2a" },
    bio: _t("Kanije'nin müdafii. Kahveye ve afyona düşkünlüğüyle ünlü; ama kalede bir duvar gibi durur.") },
  kuyucu: { name: _t("Kuyucu Murad Paşa"), short: _t("Kuyucu Murad"), born: 1535, from: 1599, die: [1611, 8, _t("yaşlılık")], sevk: 8, siyaset: 6, deniz: 2, sad: 70,
    look: { robe: "#5a2a1a", beard: "#ece8e0", beardLen: 1.15, hat: "kallavi", fur: "#3a2a1a" },
    bio: _t("Hırvat asıllı, yetmişini aşmış, demir yumruklu bir asker. Celalilere acımaz; açtırdığı kuyular adını verecek.") },
  nasuh: { name: _t("Nasuh Paşa"), short: _t("Nasuh"), born: 1565, from: 1605, die: [1614, 10, "idam"], sevk: 5, siyaset: 8, deniz: 2, sad: 50,
    look: { robe: "#2a5a5a", beard: "#3a2414", beardLen: 0.6, hat: "kallavi", fur: "#6a4a2e", mustache: true },
    bio: _t("Gümülcineli, zengin ve hırslı bir vezir. Safevi barışını yapabilecek adam; ama serveti düşman toplar.") },
  halil: { name: _t("Halil Paşa"), short: _t("Halil"), born: 1565, from: 1608, die: [1629, 1, _t("yaşlılık")], sevk: 6, siyaset: 6, deniz: 8, sad: 70,
    look: { robe: "#1f3a6a", beard: "#4a3020", beardLen: 0.7, hat: "kallavi", fur: "#3a2a1a" },
    bio: _t("Kayserili, Enderun'dan yetişme bir denizci. Malta şövalyelerini Akdeniz'de kovalayan kaptan.") },
  okuz: { name: _t("Öküz Kara Mehmed Paşa"), short: _t("Öküz Mehmed"), born: 1570, from: 1612, die: [1620, 1, _t("hastalık")], sevk: 5, siyaset: 6, deniz: 3, sad: 65,
    look: { robe: "#6a4a22", beard: "#1a1410", beardLen: 0.8, hat: "kallavi", fur: "#5a3a22", mustache: true },
    bio: _t("Kaba görünüşlü ama sabırlı bir vezir. Lakabını iri yapısından almış; divanda acele etmez.") },
};
export const EXTRA_LOOKS = {};   // başka dosyaların eklediği kişiler (davacılar, harem…)
export const PASHA_LOOK = id => {
  if (EXTRA_LOOKS[id]) return EXTRA_LOOKS[id];
  const d = PASHAS[id];
  if (id === "sultan") return { full: true, age: 30, beard: "#4a2a16", beardLen: 0.55, mustache: true, hat: "kavuk", top: "#f4ede0", robe: "#7a1f2b", trim: "#e8c27a", fur: "#e8e0d0", plume: true, skin: "#ecc4a2", inner: "#f0e4c8" };
  if (id === "murad") return { full: true, age: 28, skin: "#ebc2a0", robe: "#2c4f7c", trim: "#e3c06a", inner: "#efe4cc", hat: "kavuk", top: "#7a1f2b", plume: true, beard: "#8a4a22", beardLen: 0.5, fur: "#5a3a22" };
  if (id === "sultanMurad") return { full: true, age: 28, skin: "#ebc2a0", robe: "#7a1f2b", trim: "#e8c27a", inner: "#efe4cc", hat: "kavuk", top: "#f4ede0", plume: true, beard: "#8a4a22", beardLen: 0.55, fur: "#e8e0d0" };
  if (id === "kementci") return { full: true, age: 30, skin: "#b9805a", robe: "#2a2420", trim: "#5a4a3a", inner: "#4a3a2a", hat: "kulah", cap: "#7a1a1a", mustache: true, beard: "#1a1410", beardLen: 0.2 };
  if (id === "dervis") return { full: true, age: 40, skin: "#c99a74", robe: "#6a5a44", trim: "#8a7a5a", inner: "#d8ccb0", hat: "takke", cap: "#efe6d0", beard: "#2a1a10", beardLen: 0.9 };
  if (id === "bostanci") return { full: true, age: 45, skin: "#c48a62", robe: "#5a4630", trim: "#8a6a3a", inner: "#e0d4b8", hat: "kulah", cap: "#a8282a", beard: "#3a2a1a", beardLen: 0.4, mustache: true };
  if (id === "hekim") return { full: true, age: 55, skin: "#d6a684", robe: "#24325a", trim: "#c9a24a", inner: "#e8e0cc", hat: "orfi", beard: "#cfcac0", beardLen: 0.9 };
  if (id === "valide") return { full: true, age: 50, woman: true, skin: "#ecc9ad", hair: "#5a2a1a", robe: "#9a2f45", trim: "#f0d79a", inner: "#f4e6cc", hat: "hotoz", cap: "#7a1f3a", veil: true, pearls: true };
  if (id === "elci") return { full: true, age: 38, skin: "#e8c4a8", robe: "#2a2a2a", trim: "#c9c9c9", inner: "#efe4cc", hat: "takke", cap: "#1a1a1a", beard: "#6a4a2a", beardLen: 0.3, mustache: true };
  if (id === "ferhad") return { full: true, age: 47, skin: "#c99064", robe: "#6e2a1a", trim: "#c9a24a", inner: "#e0d0b0", hat: "kavuk", top: "#6e2a1a", mustache: true, beard: "#5a5048", beardLen: 0.35 };
  if (id === "yoruk") return { full: true, age: 52, skin: "#b9805a", robe: "#7a3a22", trim: "#d8b060", inner: "#e6d2a8", hat: "kulah", cap: "#efe6d0", mustache: true, beard: "#d8d0c4", beardLen: 0.6 };
  if (id === "yahya") return { full: true, age: 26, skin: "#e0b896", robe: "#4a4a5a", trim: "#9a9a8a", inner: "#ece2cc", hat: "takke", cap: "#efe6d0", beard: "#4a2a16", beardLen: 0.15 };
  if (id === "hasoda") return { full: true, age: 40, skin: "#d2a07a", robe: "#3a5a3a", trim: "#d8b060", inner: "#ece0c4", hat: "kulah", cap: "#f4ede0", mustache: true, beard: "#3a2a1a", beardLen: 0.3 };
  if (id === "yeniceri") return { full: true, age: 35, skin: "#c98e68", robe: "#2a4a7a", trim: "#c9a24a", inner: "#d8c8a8", hat: "kulah", cap: "#efe6d0", mustache: true, beard: "#2a1a10", beardLen: 0.1 };
  return { full: true, age: d ? 1566 - d.born + 10 : 50, skin: "#dcae8c", trim: "#e3c06a", inner: "#efe4cc", ...(d ? d.look : {}) };
};
export const WHO_NAME = { sultanMurad: _t("Sultan Murad"), kementci: _t("Dilsiz cellat"), hasoda: _t("Has odabaşı"), sultan: _t("Padişah"), murad: _t("Şehzade Murad"), dervis: _t("Derviş"), bostanci: _t("Bostancıbaşı"), hekim: _t("Hekimbaşı"), valide: _t("Valide Sultan"), elci: _t("Elçi"), yeniceri: _t("Yeniçeri ağası"), ferhad: _t("Ferhad Ağa"), yahya: _t("Kâtip Yahya"), yoruk: _t("Yörük beyi") };
export const whoName = (g, id) => (g.court && g.court.p[id] && PASHAS[id]) ? PASHAS[id].short : (WHO_NAME[id] || id);

// Enderun'dan yetişen kurgu paşalar (enderun.js): kayıtla gelir, PASHAS'a "e_" ile eklenir
export const ENDERUN_ETH = { bos: () => _t("Bosnalı"), arn: () => _t("Arnavut"), hir: () => _t("Hırvat"), sir: () => _t("Sırp"), rum: () => _t("Rum"), bul: () => _t("Bulgar"), gur: () => _t("Gürcü"), cer: () => _t("Çerkes"), mac: () => _t("Macar"), aba: () => _t("Abaza") };
const ENDERUN_FOC = { kalem: () => _t("kalem ve divan işinde"), kilic: () => _t("kılıç ve at üstünde"), deniz: () => _t("tersanede ve denizde") };
export function registerGrads(g) {
  for (const id of Object.keys(PASHAS)) if (id.startsWith("e_")) delete PASHAS[id];
  const E = g && g.court && g.court.end; if (!E) return;
  for (const d of E.grads || []) {
    const eth = (ENDERUN_ETH[d.eth] || (() => ""))();
    PASHAS[d.id] = { ...d, name: eth + " " + d.nm + _t(" Paşa"), short: eth + " " + d.nm,
      bio: _t`${eth} bir devşirme. Enderun'da ${(ENDERUN_FOC[d.foc] || ENDERUN_FOC.kalem)()} yetişti.` + (d.has ? " " + _t("Has Oda'da padişahın gözü önünde büyüdü; ona her şeyini borçlu.") : "") };
  }
}
// ---------- kurulum
export function newCourt(g, o = {}) {
  registerGrads(null);
  const now = monthIdx(g);
  const C = { p: {}, sadr: "sokollu", kaptan: g.y < 1571 ? "piyale" : "kilicali", bonus: 0, flags: {}, done: {}, divanNext: now + 1,
    traits: o.traits || null, rels: o.rels || null, murad: null, sehzade: g.mode === "sehzade" };
  for (const id in PASHAS) {
    const d = PASHAS[id];
    C.p[id] = { alive: true, up: now >= mi(d.from, 1), sevk: d.sevk, siyaset: d.siyaset, deniz: d.deniz, sad: d.sad, dieAt: mi(d.die[0], d.die[1]), cause: d.die[2], saved: 0 };
    // oyun başladıktan sonrası kurgu: tarihî ölüm tarihleri kayar (şehzade yolu)
    if (g.mode === "sehzade" && C.p[id].dieAt > now + 6) C.p[id].dieAt += Math.round(rnd(-12, 36));
  }
  if (g.mode === "sehzade") {
    const T = o.traits || {}, R = o.rels || {};
    C.p.sultan = { alive: true, up: true, sultan: true, sevk: clamp(Math.round(((T.kuvvet || 10) + (T.cesaret || 10)) / 18) + 1, 2, 9), siyaset: clamp(Math.round((T.siyasi || 6) / 10) + 2, 2, 10), deniz: 1, sad: 100, dieAt: 99999 };
    // Kütahya'dan tanıdıkların: enişten Sokollu ve talim hocan Ferhad
    C.p.sokollu.sad = clamp(60 + ((R.sokollu || 0) - 30) * 0.6, 40, 95);
    C.p.ferhad.sad = clamp(70 + ((R.ferhad || 0) - 30) * 0.5, 55, 98);
    C.p.ferhad.up = true; C.p.ferhad.hoca = true;
    C.murad = { st: "ilk", ten: 0 };
  } else if (g.player === "osm" && g.y <= 1574) C.flags.kardesKatli = 1;    // 1574'te III. Murad'ın kardeşleri meselesi
  upgradeCourt(g, C);
  return C;
}
// Devlet idaresi alanları (0.12): eski kayıtlara da eklenir
export function upgradeCourt(g, C) {
  if (!C.tax) C.tax = Object.fromEntries(SECTORS.map(s => [s[0], s[3]]));
  if (!C.sat) C.sat = Object.fromEntries(SECTORS.map(s => [s[0], 70]));
  if (C.nizam == null) C.nizam = C.sehzade ? 48 : 58;    // devlet nizamı: 0 olursa devlet çöker
  if (C.rusvet == null) C.rusvet = C.sehzade ? 34 : 26;
  if (C.disiplin == null) C.disiplin = C.sehzade ? 55 : 62;
  if (C.debt == null) C.debt = 0;
  if (!C.bld) C.bld = {};
  if (!C.tech) C.tech = { top: 1, tufek: 1, tersane: 1, bahriye: 0 };
  if (!C.hist) C.hist = [];
  if (!C.pol) C.pol = { devsirme: "olagan", timar: "sipahi", saray: "olagan" };
  if (C.saray == null) C.saray = 0;
  if (!C.bld.istanbul) C.bld.istanbul = { tophane: 1, tersane: 1, cami: 1, bedesten: 1 };
  if (!C.bld.edirne) C.bld.edirne = { cami: 1 };
  // bağlar (0.17): güven, saygı, sevgi — sadakat bunlardan beslenir
  for (const id in C.p) { const P = C.p[id]; if (P.sultan || P.guv != null) continue; const b = P.sad; P.guv = clamp(b + rnd(-12, 12), 5, 100); P.say = clamp(55 + rnd(-15, 15), 5, 100); P.sev = clamp(b + rnd(-15, 10), 5, 100); }
  if (!C.has) C.has = { name: _t("Cafer Ağa"), sad: C.sehzade ? 74 : 66, alive: true };
  // sonradan eklenen paşalar (0.62.0) eski kayıtlarda da yer alsın
  const now = monthIdx(g);
  for (const id in PASHAS) if (!C.p[id]) { const d = PASHAS[id]; C.p[id] = { alive: true, up: now >= mi(d.from, 1), sevk: d.sevk, siyaset: d.siyaset, deniz: d.deniz, sad: d.sad, dieAt: mi(d.die[0], d.die[1]) + (C.sehzade ? Math.round(rnd(-12, 36)) : 0), cause: d.die[2], saved: 0, guv: d.sad, say: 55, sev: 50 }; }
  if (C.plot == null) C.plot = 0;
  if (C.guard == null) C.guard = 0;
  return C;
}
hooksR.migrate = g => { if (g.player === "osm") g.court = newCourt(g); };
export const ensureCourt = g => { if (g && g.court) { registerGrads(g); upgradeCourt(g, g.court); } return g && g.court; };
export const T = (g, id) => g.court && g.court.traits ? Math.floor(g.court.traits[id] || 0) : 35;
// Saltanatta da padişah gelişir (0.62.0): adil hükümler zekâyı, seferler cesareti, elçilikler iknayı besler; yaş kuvveti alır.
export function grow(g, id, amt) {
  const C = g.court; if (!C || !C.traits) return;
  const v = C.traits[id] || 0, nv = Math.max(0, Math.min(100, v + amt)); C.traits[id] = nv;
  if (!C.tgain) C.tgain = {}; C.tgain[id] = (C.tgain[id] || 0) + (nv - v);
}
const age = (g, id) => g.y - (PASHAS[id] ? PASHAS[id].born : 1540);
export const pashaAge = age;
export const alivePashas = g => Object.keys(g.court.p).filter(id => PASHAS[id] && g.court.p[id].alive && g.court.p[id].up);
export const armyOfPasha = (g, id) => g.armies.find(a => a.gen === id);

// ---------- küçük etkiler. Altın, devletin aylık gelirine göre ölçeklenir (40 bin altın/ay = 1 kat).
export const goldScale = g => clamp(incomeBase(g, "osm") / 40, 1, 12);
export const scaledCost = (g, v) => Math.round(v * goldScale(g));
const fx = {
  gold: (g, v) => { g.c.osm.gold += Math.round(v * goldScale(g)); },
  unrest: (g, v, mo = 12) => { const c = g.c.osm; c.unrest = clamp(c.unrest + v, 0, 0.6); if (v > 0) c.unrestT = Math.max(c.unrestT, mo); },
  pres: (g, v) => { g.c.osm.pres += v; },
  rel: (g, c, v) => { if (g.c[c]) { g.c.osm.rel[c] = (g.c.osm.rel[c] || 0) + v; g.c[c].rel.osm = (g.c[c].rel.osm || 0) + v; } },
  mor: (g, v) => { for (const a of g.armies) if (a.o === "osm") a.mor = clamp(a.mor + v, 0.1, 1); },
  sad: (g, id, v) => { const P = g.court.p[id]; if (P) P.sad = clamp(P.sad + v, 0, 100); },
  allSad: (g, v, except) => { for (const id of alivePashas(g)) if (id !== except) fx.sad(g, id, v); },
  bond: (g, id, o) => { const P = g.court.p[id]; if (!P || P.sultan) return; for (const k of ["guv", "say", "sev"]) if (o[k]) P[k] = clamp((P[k] == null ? 50 : P[k]) + o[k], 0, 100); },
  allBond: (g, o, except) => { for (const id of alivePashas(g)) if (id !== except) fx.bond(g, id, o); },
};
export { fx as courtFx };
// Paşanın yüzü sadakatini söyler (1.15): yazı yerine ifade
export const loyalExpr = sad => sad >= 75 ? "mutlu" : sad >= 55 ? "gururlu" : sad >= 40 ? "dusunceli" : sad >= 25 ? "supheli" : "ofkeli";
export const exprOf = (g, id) => { const P = g && g.court && g.court.p[id]; return P && P.alive !== false && P.sad != null && !P.sultan ? loyalExpr(P.sad) : null; };
// Rasathane dairesi (daire.js) ile 1580 fetvası: daire.js'i içe aktarmadan durum değişir
const rasatFetvaDone = g => { const K = g.court.ks; if (K && K.done) K.done.rasatFetva = 1; else g.court.ks = { done: { rasatFetva: 1 }, last: {}, next: monthIdx(g) + 8, pend: [] }; };
const rasatGone = g => { const D = g.court.dr; if (D && D.b) { delete D.b.rasat; D.yik = monthIdx(g); D.zic = null; } rasatFetvaDone(g); };
const pct = v => "%" + Math.round(clamp(v, 0.03, 0.97) * 100);
const roll = p => Math.random() < p;

// ---------- ölüm
const DEATH_TEXT = {
  sokollu: _t("Divan dağılırken derviş kılığında bir adam, elinde dilekçeyle Sokollu Mehmed Paşa'ya yaklaştı ve göğsüne hançerini sapladı. Üç padişaha sadrazamlık eden ihtiyar vezir, kendi yaptırdığı sarayın eşiğinde can verdi. İstanbul'da 'Sokollu'yla birlikte devletin aklı da gitti' diye fısıldaşıyorlar."),
  piyale: _t("Piyale Paşa, Kasımpaşa'daki konağında uzun bir hastalığın sonunda vefat etti. Cerbe'nin galibi kendi yaptırdığı caminin yanına gömüldü."),
  lala: _t("Lala Mustafa Paşa, çok beklediği sadaret mührünü aldıktan kısa süre sonra öldü. Kıbrıs'ın fatihi seksenini geçmişti."),
  ozdemir: _t("Özdemiroğlu Osman Paşa, Tebriz dönüşünde Sancak Boğazı'ndaki ordugâhta hastalıktan öldü. Askerler tabutunu omuzlarında taşıdı; birçoğu ağlıyordu."),
  ferhad: _t("Ferhad Paşa, rakiplerinin baskısıyla Yedikule'de boğduruldu. Divanda kimse sesini çıkarmadı."),
  kilicali: _t("Kılıç Ali Paşa, seksen yaşını çoktan geçmiş olarak Tophane'deki konağında öldü. Tersanede bir devir kapandı."),
  sinan: _t("Koca Sinan Paşa, beşinci sadaretinde, doksanına yakın vefat etti. Ardında büyük bir servet ve birçok düşman bıraktı."),
};
function killPasha(g, R, id, cause, text) {
  const C = g.court, P = C.p[id]; if (!P || !P.alive) return;
  P.alive = false; P.cause = cause;
  for (const a of g.armies) if (a.gen === id) a.gen = null;
  const offices = [];
  if (C.sadr === id) { C.sadr = null; offices.push("sadrazam"); }
  if (C.kaptan === id) { C.kaptan = null; offices.push(_t("kaptan-ı derya")); }
  const name = PASHAS[id] ? PASHAS[id].name : whoName(g, id);
  const x = text || DEATH_TEXT[id] || (name + _t(" vefat etti."));
  logEv(g, name + _t(" öldü"), x, "hukumdar", ["osm"]);
  R.events.push({ court: { bg: cause === "şehit" ? "sefer" : "divan", t: name + (cause === "şehit" ? _t(" şehit düştü") : cause === "idam" ? _t(" idam edildi") : _t(" vefat etti")), x: x + (offices.length ? "\n\n" + offices.join(" ve ") + _t(" makamı boş kaldı.") : ""), who: [id], dead: id,
    ch: [{ t: _t("Rahmet olsun"), main: true }] } });
}

// ---------- kurtarma sahneleri (tarihî ölümden bir ay önce)
function rescueScene(g, id) {
  const P = g.court.p[id], name = PASHAS[id].name, a = age(g, id);
  const heal = (base, txt) => ({ chance: clamp(base + T(g, "zeka") / 400 - Math.max(0, a - 70) * 0.02 - P.saved * 0.2, 0.05, 0.92), fx: (g, ok) => ok ? save(g, id, 24, 54, txt) : name + _t(" hastalığı yenemedi. Hekimler başını iki yana sallıyor.") });
  if (id === "sokollu") return {
    bg: "gece", t: _t("Bir derviş, bir hançer"), who: ["bostanci", "sokollu"],
    x: _t("Eylül 1579. Bostancıbaşı gece yarısı huzura çıktı: \"Padişahım, Bosnalı bir derviş üç gündür Sokollu Paşa'nın divana nasıl girip çıktığını soruyormuş. Bosna'da tımarı elinden alınan bir ailenin oğlu olduğu söyleniyor. Belki de deli bir adamdır…\"") + (T(g, "gozlem") >= 30 ? _t("\n\nGözün bir ayrıntıyı yakalıyor: derviş, Lala Mustafa Paşa'nın kethüdasının hanında kalıyormuş.") : ""),
    adv: [["bostanci", _t("Bir emrinizle adamı yakalarım. Ama yanlış adamı tutarsak Sokollu Paşa'nın düşmanları 'vezir korkuyor' der.")], ["sokollu", _t("Padişahım, ben yetmişini geçtim. Ecel gelince gelir. Yine de divanın kapısında tedbir almak iyi olur.")]],
    ch: [
      { t: _t("Dervişi derhâl yakalat"), chance: clamp(0.55 + T(g, "gozlem") / 200, 0.3, 0.92), fx: (g, ok) => {
        if (!ok) { return { text: _t("Bostancılar hanı bastı; derviş kaçmış. İz yok."), next: rescueFail(g) }; }
        save(g, id, 30, 60, ""); fx.sad(g, "sokollu", 15);
        return { text: _t("Derviş, koynunda bir hançerle yakalandı. Sorguda dili çözülmüyor."), next: plotScene(g) };
      } },
      { t: _t("Divanda muhafızları artır; dilekçeleri kapıda kâtipler alsın"), cost: 8, chance: 0.82, fx: (g, ok) => ok ? (save(g, id, 30, 60, ""), fx.sad(g, "sokollu", 8), _t("Ekim sonunda derviş kılığında bir adam divan kapısında yakalandı; dilekçesinin altında bir hançer vardı. Sokollu Paşa o akşam sana bir tesbih gönderdi: \"Canımı size borçluyum.\"")) : { text: _t("Tedbir alındı ama adam bir cuma, camiden çıkarken yaklaştı."), next: null, kill: true } },
      { t: _t("Sokollu'yu uyar, tedbiri kendisi alsın"), chance: 0.45, fx: (g, ok) => ok ? (save(g, id, 24, 48, ""), _t("Sokollu konağına çekildi, bir ay divana çıkmadı. Derviş bir gün kayboldu; kimse nereye gittiğini bilmiyor.")) : { text: _t("Sokollu omuz silkti: \"Ben üç padişaha hizmet ettim, bir dervişten mi korkacağım?\""), kill: true } },
      { t: _t("Önemseme: delinin biridir"), fx: () => ({ text: _t("Bostancıbaşı eğilip çıktı. Sen o gece rahat uyudun.") }) },
    ],
  };
  if (id === "ferhad") {
    if (!pasha(g, "sinan")) return null;
    return {
      bg: "divan", t: _t("Koca Sinan, Ferhad'ın başını istiyor"), who: ["sinan", "ferhad"],
      x: _t("1595 güzü. Koca Sinan Paşa Divan'da ayağa kalktı: \"Ferhad Paşa Eflak seferini batırdı, askeri isyana kışkırttı. Başını isterim!\" Ferhad Paşa sapsarı, sessiz duruyor.") + (g.court.p.ferhad.hoca ? _t("\n\nOnu tanıyorsun: Kütahya'da sana ilk kılıcı tutturan adam.") : ""),
      adv: [["sinan", _t("Bir paşa yenilir de ceza görmezse ordu kimi dinler? Ferhad'ı bağışlarsanız beni azledin.")], ["ferhad", _t("Padişahım, bütün hizmetim sizin gözünüzün önünde. Kararınız ne olursa razıyım.")]],
      ch: [
        { t: _t("Ferhad'ı idam ettir"), fx: g => { fx.sad(g, "sinan", 15); fx.allSad(g, -4, "sinan"); return { text: _t("Emir verildi."), kill: true }; } },
        { t: _t("Ferhad'ı koru, Sinan'ı sustur"), need: ["cesaret", 30], fx: g => { save(g, id, 48, 90, ""); fx.sad(g, "ferhad", 25); fx.sad(g, "sinan", -30); return _t("\"Bu divanda baş isteyen benim!\" diyorsun. Sinan Paşa'nın yüzü kıpkırmızı; Ferhad Paşa'nın gözleri doluyor. Ama Sinan bunu unutmayacak."); } },
        { t: _t("İkisini de azarla, Ferhad'ı sürgüne gönder"), need: ["siyasi", 35], fx: g => { save(g, id, 36, 72, ""); fx.sad(g, "ferhad", 5); fx.sad(g, "sinan", -5); const A = armyOfPasha(g, "ferhad"); if (A) A.gen = null; return _t("Ferhad Paşa Malkara'daki çiftliğine sürüldü. Can kurtuldu, şeref biraz incindi. Sinan söylene söylene çıktı."); } },
      ],
    };
  }
  const base = {
    bg: "gece", t: name + _t(" ağır hasta"), who: ["hekim", id],
    x: name + " (" + a + _t(" yaşında) birkaç haftadır yataktan kalkamıyor. Hekimbaşı başını sallıyor: \"Ateşi düşmüyor, padişahım. Allah'ın takdiri…\"") + (id === "ozdemir" ? _t("\n\nOrdu Tebriz önünde kışlıyor; paşa çadırında titreyerek emir vermeye çalışıyor.") : ""),
    adv: [["hekim", _t("Elimden geleni yaparım. Ama bu yaşta…")], [id, id === "kilicali" ? _t("Tersaneyi kime bırakacağınızı düşünün, padişahım.") : _t("Daha yapacak çok işim var, padişahım.")]],
    ch: [
      { t: _t("Hekimbaşı'nı gönder"), cost: 10, ...heal(0.4, _t("Hekimbaşı kırk gün başından ayrılmadı. Ateş düştü; ") + name + _t(" yeniden ayağa kalktı.")) },
      { t: _t("Saray hekimlerinin en iyisini ve Yahudi hekim Hamon'u gönder"), cost: 30, ...heal(0.62, _t("İki hekim günlerce tartıştı, sonunda ilacı buldular. ") + name + _t(" ayakta. Sana bir mektup yazdırdı: \"Bu canı size borçluyum.\"")) },
    ],
  };
  if (id === "ozdemir") base.ch.push({ t: _t("Seferi bırakıp Erzurum'a dönsün"), ...heal(0.75, _t("Ordu Erzurum'a çekildi. Sıcak bir konak, temiz su… Özdemiroğlu iyileşti; ama Tebriz garnizonu yalnız kaldı.")) , fx2: g => fx.pres(g, -3) });
  base.ch.push({ t: _t("Kaderine bırak"), fx: () => ({ text: _t("Dua etmekten başka yapılacak bir şey kalmadı."), kill: true }) });
  if (id === "kilicali") base.ch.splice(1, 0, { t: _t("Tersaneyi Cığalazade'ye emanet etsin"), fx: g => { fx.sad(g, "cigala", 10); g.court.p.cigala.deniz = Math.min(10, g.court.p.cigala.deniz + 1); g.court.p.cigala.up = true; if (g.court.kaptan === "kilicali") g.court.nextKaptan = "cigala"; return { text: _t("Kılıç Ali son günlerinde Cığalazade'yi yanına aldı; tersanenin bütün sırlarını ona anlattı."), kill: true }; } });
  return base;
}
function rescueFail(g) {
  return { bg: "divan", t: _t("Divan kapısı"), who: ["sokollu"], rescue: "sokollu", x: _t("Ekim 1579. Divan dağılıyor. Sokollu Paşa kapıya doğru yürürken kalabalığın içinden bir derviş, elinde bir kâğıtla yaklaşıyor…"), ch: [
    { t: _t("Bağır: \"Paşa, dikkat!\""), need: ["cesaret", 25], chance: clamp(0.35 + T(g, "cesaret") / 200, 0.2, 0.8), fx: (g, ok) => ok ? (save(g, "sokollu", 24, 48, ""), fx.sad(g, "sokollu", 25), _t("Sesin kubbede yankılandı. Sokollu geri çekildi, hançer kaftanını yırttı ama tenine değmedi. Bostancılar dervişi yere yıktı.")) : { text: _t("Sesin kalabalığın uğultusunda kayboldu."), kill: true } },
    { t: _t("Bekle"), fx: () => ({ text: _t("Hiçbir şey yapamadın."), kill: true }) },
  ] };
}
function plotScene(g) {
  return { bg: "gece", t: _t("Sorgu"), who: ["dervis", "bostanci"], x: _t("Derviş üç gün sustu. Dördüncü gün bir isim fısıldadı: Lala Mustafa Paşa'nın kethüdası. Ama kanıt yok; yalnızca bir adamın sözü."), ch: [
    { t: _t("Lala Mustafa'yı divanda yüzleştir"), need: ["cesaret", 30], fx: g => { fx.sad(g, "lala", -35); fx.sad(g, "sokollu", 10); return _t("Lala Mustafa yemin billah etti; kethüdasını kendi eliyle teslim etti. Kethüda idam edildi. Lala sana bir daha asla eskisi gibi bakmayacak."); } },
    { t: _t("Sessizce kethüdayı sürgüne gönder"), need: ["siyasi", 25], fx: g => { fx.sad(g, "lala", -10); fx.sad(g, "sokollu", 5); return _t("Kethüda bir gece Kıbrıs'a giden bir kadırgaya bindirildi. Lala Mustafa ne olduğunu anladı; ama bir şey söyleyemedi."); } },
    { t: _t("Dervişi idam ettir, gerisini kurcalama"), fx: () => _t("Derviş Atmeydanı'nda idam edildi. Saray rahat bir nefes aldı; ama fısıltılar bitmedi.") },
  ] };
}
function save(g, id, a, b, txt) {
  const P = g.court.p[id]; P.saved++; P.dieAt = monthIdx(g) + Math.round(rnd(a, b)); P.cause = "yaşlılık";
  logEv(g, PASHAS[id].short + " kurtuldu", PASHAS[id].name + _t(" tarihte olduğundan uzun yaşayacak."), "olay", ["osm"]);
  return txt;
}

// ---------- kardeş: Şehzade Murad (şehzade yolu)
function muradFirst(g) {
  const love = g.court.rels ? g.court.rels.murad || 30 : 30;
  return {
    bg: "kardes", t: _t("Ağabeyin Murad"), who: ["sokollu", "valide", "murad"],
    x: _t("Ocak 1575. Cülus bahşişleri dağıtıldı, Divan sana biat etti. Ama Manisa'da bir şehzade var: ağabeyin Murad. Tahtın asıl varisi sayılan, senden büyük, Anadolu sipahisinin sevdiği şehzade.\n\nFatih Kanunnamesi açık: \"Nizâm-ı âlem için kardeşini katletmek münasiptir.\"") + (love >= 50 ? _t("\n\nKütahya'da bir akşam sofrada \"Ağabeyimin yanında duracağım\" dediğini hatırlıyorsun.") : ""),
    adv: [["sokollu", _t("Padişahım, iki kılıç bir kına sığmaz. Ama Murad'ı öldürmek Anadolu'yu küstürür. Gözümüzün önünde tutmak da bir yoldur.")], ["valide", _t("Oğlum… İkiniz de benim evladımsınız. Kardeş kanı bu sarayı lanetler. Yalvarırım.")], ["murad", _t("(Manisa'dan gelen mektup) Kardeşim, tahtın mübarek olsun. Ben sana kılıç çekmem. Yeter ki bana da kılıç çekme.")]],
    ch: [
      { t: _t("Kanunu uygula: Murad'ı boğdur"), fx: g => { muradDies(g); fx.unrest(g, 0.04, 12); g.court.flags.valideKirgin = 1; fx.pres(g, 2); return _t("Manisa'ya bostancılar gitti. Kırk gün sonra bir tabut geldi. Valide Sultan seninle bir yıl konuşmadı. Devlet 'tek başlı' kaldı; ama gece rüyanda Kütahya'daki sofrayı görüyorsun."); } },
      { t: _t("Manisa'da kalsın; ama adamların gözünü dikmesin"), fx: g => { g.court.murad = { st: "manisa", ten: 1 }; fx.sad(g, "sokollu", 3); return _t("Murad'a hil'at ve kese gönderdin. Manisa'dan teşekkür mektubu geldi. Ama sipahiler hâlâ onun kapısında toplanıyor."); } },
      { t: _t("İstanbul'a getirt, sarayda gözetim altında tut"), cost: 20, fx: g => { g.court.murad = { st: "kafes", ten: 0 }; fx.unrest(g, 0.02); return _t("Murad Topkapı'nın içinde, kapısı bostancılarla bekli bir köşke yerleşti. Yaşıyor; ama artık bir şehzade değil, bir mahpus."); } },
      { t: _t("Kefe'ye sürgün et, Kırım hanı gözetsin"), fx: g => { g.court.murad = { st: "surgun", ten: 1 }; fx.rel(g, "kir", 5); return _t("Murad bir kadırgaya bindirilip Kefe'ye gönderildi. Kırım hanı onu misafir etti — ve kim bilir, belki bir gün kullanmak için sakladı."); } },
      { t: _t("Kimse bilmesin: suikast kur"), need: ["cesaret", 20], fx: g => ({ text: _t("Bu işi kime yaptıracaksın?"), next: assassinScene(g) }) },
    ],
  };
}
function muradDies(g) { g.court.murad = { st: "olu", ten: 0 }; g.court.flags.kardes = 1; const P = g.court.p.murad; if (P) P.alive = false; for (const a of g.armies) if (a.gen === "murad") a.gen = null; logEv(g, _t("Şehzade Murad öldü"), _t("Padişahın ağabeyi Şehzade Murad hayatını kaybetti."), "hukumdar", ["osm"]); }
function muradRevolt(g, R, why) {
  const C = g.court; C.murad.st = "isyan";
  C.p.murad = { alive: true, up: false, sevk: 5, siyaset: 5, deniz: 1, sad: 0, dieAt: 99999 };
  g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true);
  const where = g.owner.izmir === "osm" ? "izmir" : "bursa";
  addArmy(g, "reb", where, 24000 + Math.round(rnd(0, 8000)), { mor: 0.85, gen: "murad" });
  fx.unrest(g, 0.08, 18); fx.pres(g, -4);
  logEv(g, _t("Şehzade Murad ayaklandı"), why || _t("Ağabeyin Murad, Anadolu sipahisini ve levendleri toplayıp tahta yürüdü."), "savas", ["osm", "reb"]);
  R && R.events.push({ court: { bg: "sefer", t: _t("Murad ayaklandı!"), who: ["murad"], x: (why || _t("Ağabeyin Murad, Anadolu sipahisini ve levendleri toplayıp tahta yürüdü.")) + _t("\n\nİsyancı ordu ") + PROV[where].name + _t(" civarında. Onu yenersen Murad'ı yakalayabilirsin."), ch: [{ t: _t("Ordularımı topla"), main: true }] } });
}
function assassinScene(g) {
  const rel = g.court.rels ? g.court.rels.ferhad || 30 : 30;
  const out = (ok, how) => {
    if (ok) { muradDies(g); return how; }
    muradRevolt(g, null, _t("Suikast girişimi ortaya çıktı! Murad son anda kurtuldu, Manisa'dan kaçıp sipahileri ayaklandırdı: \"Kardeşim beni öldürmeye kalktı; tahtı hak etmiyor!\""));
    return { text: _t("Suikast başarısız oldu. Murad kaçtı ve ayaklandı! Halk ne olduğunu konuşuyor."), revolt: true };
  };
  return {
    bg: "gece", t: _t("Karanlık bir emir"), who: ["bostanci", "hekim", "ferhad"], x: _t("Kimse bilmeyecek. Bilirse, padişah kardeşini öldürmeye kalkıp beceremedi diyecekler."),
    adv: [["bostanci", _t("Bostancılarım sessiz çalışır. Bir gece Manisa sarayına gireriz.")], ["hekim", _t("Yavaş bir zehir… Üç ayda, hastalık gibi. Kimse şüphelenmez.")], ["ferhad", _t("(Eski talim hocan) Emredersen yaparım. Ama bunu bana yaptırdığın için seni sevmem azalır.")]],
    ch: [
      { t: _t("Bostancıbaşı: gece baskını"), chance: clamp(0.5 + T(g, "gozlem") / 300 + T(g, "cesaret") / 400, 0.2, 0.9), fx: (g, ok) => out(ok, _t("Manisa sarayında bir gece… Sabah, şehzadenin 'kalpten' öldüğü duyuruldu. Kimse bir şey sormadı; sormaya kimse cesaret etmedi.")) },
      { t: _t("Hekim: yavaş zehir"), cost: 15, chance: clamp(0.4 + T(g, "zeka") / 220, 0.2, 0.9), fx: (g, ok) => out(ok, _t("Murad bahar boyunca eridi; hekimler 'verem' dedi. Valide Sultan oğlunun başında ağladı. Sen de ağladın — kimse farkı bilmiyor.")) },
      { t: _t("Ferhad Paşa (eski hocan)"), chance: clamp(0.45 + rel / 200 + T(g, "cesaret") / 400, 0.2, 0.9), fx: (g, ok) => { fx.sad(g, "ferhad", -15); return out(ok, _t("Ferhad Paşa döndüğünde gözlerinin içine bakamadı. \"Emrin yerine geldi, padişahım.\" O gün ikiniz de çok yaşlandınız.")); } },
      { t: _t("Vazgeç, Manisa'da kalsın"), fx: g => { g.court.murad = { st: "manisa", ten: 1 }; return _t("Emri geri aldın. Belki doğrusu budur."); } },
    ],
  };
}
function muradTension(g) {
  const M = g.court.murad, where = M.st === "surgun" ? _t("Kefe") : _t("Manisa");
  return {
    bg: "gece", t: where + _t("'dan haberler"), who: ["bostanci", "murad"],
    x: (M.st === "surgun" ? _t("Kırım hanı Murad'ı ziyarete gidiyor; Kefe'de şehzadenin etrafında Tatar beyleri toplanıyor.") : _t("Manisa'da sipahiler ve levendler Murad'ın kapısında toplanıyor. Bir kadı onun adına hutbe okunmasını önermiş.")) + (T(g, "gozlem") >= 35 ? _t("\n\nGözün bir şeye takılıyor: Murad'a gelen keseler İstanbul'dan, Divan'dan birinin konağından çıkıyor.") : "") + "\n\nGerginlik: " + "●".repeat(M.ten) + "○".repeat(Math.max(0, 3 - M.ten)),
    adv: [["bostanci", _t("Şimdi davranmazsak yarın bir ordu karşımızda olur.")], ["murad", _t("(Mektup) Kardeşim, insanlar beni senden soğutmak istiyor. İnanma.")]],
    ch: [
      { t: _t("Murad'ın sipahi beylerini satın al"), cost: 14, chance: g => clamp(0.5 + T(g, "siyasi") / 200, 0.3, 0.9), fx: (g, ok) => { g.court.rusvet += 1; if (ok) { M.ten = Math.max(0, M.ten - 2); return _t("Üç sancakbeyi keselerini aldı ve Manisa'dan uzaklaştı. Murad'ın etrafı boşalıyor."); } M.ten++; return _t("Beyler keseyi aldı… ve Murad'a gösterdi. Ağabeyin artık neyin peşinde olduğunu biliyor."); } },
      { t: _t("Hediye ve tatlı söz gönder"), cost: 30, fx: g => { M.ten = Math.max(0, M.ten - 1); return _t("Murad'a samur kürk, cevahirli kılıç ve bir mektup gittin. Bir süre ses kesildi."); } },
      { t: _t("İstanbul'a getirt, gözetim altına al"), chance: 0.7 + T(g, "siyasi") / 400, fx: (g, ok) => { if (ok) { M.st = "kafes"; M.ten = 0; return _t("Murad itiraz edemeden saraya getirildi. Artık bir köşkün içinde yaşıyor."); } muradRevolt(g, null, _t("Murad gelmeyi reddetti: \"Beni bir köşke mi kapatacaksın? Gel de al!\"")); return { text: _t("Murad emre uymadı ve ayaklandı!"), revolt: true }; } },
      { t: _t("Suikast kur"), need: ["cesaret", 25], fx: g => ({ text: _t("Karar verdin."), next: assassinScene(g) }) },
      { t: _t("Bekle ve izle"), fx: g => { M.ten++; return _t("Bekliyorsun. Bostancıbaşı bir şey demiyor ama yüzü her şeyi söylüyor."); } },
    ],
  };
}
function muradCaught(g, was) {
  const war = was === "isyan", soz = g.court.flags.valideSoz;
  return {
    bg: war ? "sefer" : "divan", t: war ? _t("Murad yakalandı") : _t("Murad'ın akıbeti"), who: ["murad"],
    x: (war ? _t("İsyancı ordu dağıldı. Ağabeyin Murad zincirler içinde çadırına getirildi. Başı dik; gözleri seninkilere benziyor.\n\n\"Kardeşim. Ne yapacaksan yap.\"")
      : _t("Yeniçeriler Murad'ı bir köşke kapattı; kapısında bostancılar bekliyor. Savaş olmadı, kan dökülmedi. Şimdi divan senin sözünü bekliyor.\n\nMurad haber yolladı: \"Kardeşim. Ne yapacaksan yap.\""))
      + (soz ? _t("\n\nAnnenin sesi kulağında: \"Söz verdin, oğlum.\"") : ""),
    ch: [
      { t: _t("Köşkte gözetim altında tut"), fx: g => { g.court.murad = { st: "kafes", ten: 0 }; return war ? _t("Murad saraya, bekçili bir köşke götürüldü. Ağabeyini yendin; ama öldürmedin.") : _t("Murad köşkünde kaldı. Kapısında bostancılar, penceresinde Boğaz. Ağabeyini yendin; ama öldürmedin."); } },
      { t: _t("Bağışla ve Manisa'ya geri gönder"), minus: _t("Paşalar bunu zaaf sayar"), fx: g => { g.court.murad = { st: "manisa", ten: 2 }; fx.pres(g, 6); fx.allSad(g, -3); return _t("Herkes şaşkın. \"Padişah kardeşini bağışladı!\" Halk seviyor bunu; paşalar ise başlarını sallıyor."); } },
      { t: _t("İdam ettir"), fx: g => { muradDies(g); fx.unrest(g, war ? -0.04 : 0.02); fx.pres(g, war ? 3 : 0); g.court.flags.valideKirgin = 1; return war ? _t("Asi bir şehzade için Kanun açıktı. Kimse itiraz etmedi; Valide Sultan bile.") : _t("Kılıç çekmemiş bir ağabeyi öldürttün. Kanun izin veriyordu; ama Valide Sultan o günden sonra seninle konuşmadı."); } },
    ],
  };
}

// ---------- taht kavgası (şehzade yolu, cülustan önce)
// Aralık 1574: Murad tahtta, beş kardeş boğuldu, tek sen kaldın. Yedi yol; her birinin bir bedeli var,
// her yoldan tahta varılabilir. Şanslar tek yerde: hem sahne hem şehzadenin "Taht yolu" penceresi bunu kullanır.
export function successionOdds(traits, rels) {
  const t = id => Math.floor((traits || {})[id] || 10);
  const r = id => (rels || {})[id] ?? 30;
  const o = rels || {}, ol = o.olay || {};
  const itb = o.itibar ?? 10;        // şehzadelikte kazanılan itibar
  const yemin = o.yemin ? 1 : 0;     // Ferhad Ağa'nın yemini: Kütahya sipahisi arkanda
  const kulak = o.casus ? 1 : 0;     // Manisa'daki kulak: Murad'ın sarayından haber
  const yol = o.yol || "";           // hocanın son sorusuna verdiğin cevap
  const yoruk = o.yoruk ? 1 : 0;     // Karaca Bey'in dostluğu
  const kardes = o.kardes ? 1 : 0;   // ilk gün "Ağabeyimin yanında" dedin: Murad bunu duymuştu
  const adalet = o.adalet ? 1 : 0;   // "adil şehzade" şöhreti
  const hekim = (ol.hasta || 0) >= 3 ? 1 : 0;   // şifahaneyi ziyaret eden şehzadeyi hekim sever
  const asci = ((ol.mutfak || 0) >= 3 ? 0.08 : 0) + (ol.cesnigir ? 0.04 : 0);   // has mutfakta tanıdık, çeşnigirin bilinmeyen açığı
  const res = {
    suikast: { chance: clamp(0.14 + t("gozlem") / 220 + t("siyasi") / 260 + kulak * 0.1 + itb / 700, 0.08, 0.7), minus: _t("Kardeş kanı: paşaların güveni düşer") },
    zehir: { chance: clamp(0.16 + t("siyasi") / 200 + t("gozlem") / 300 + kulak * 0.06 + asci + (yol === "kanun" ? 0.04 : 0), 0.08, 0.7), minus: _t("Zehir sırrı: sarayda huzursuzluk") },
    yalvar: { chance: clamp(0.25 + t("sosyal") / 200 + t("ikna") / 150 + r("murad") / 300 + r("anne") / 400 + (yol === "merhamet" ? 0.06 : 0) + kardes * 0.08, 0.15, 0.85), minus: _t("Diz çöken şehzade: şanın düşer") },
    sadakat: { chance: clamp(0.2 + r("murad") / 250 + t("sabir") / 250 + r("anne") / 500 + kardes * 0.12 + (yol === "merhamet" ? 0.04 : 0), 0.1, 0.8), minus: _t("Taht gelirse kan dökülmeden gelir; gelmezse köşkte bir ömür") },
    biat: { chance: clamp(0.4 + r("murad") / 220 + kardes * 0.18 + (yol === "merhamet" ? 0.05 : 0), 0.3, 0.92), minus: _t("Taht gelirse kan dökülmeden gelir; gelmezse köşkte bir ömür") },
    ulema: { chance: clamp(0.15 + t("ikna") / 140 + t("siyasi") / 260 + adalet * 0.08 + itb / 500, 0.08, 0.75), minus: _t("Ulemaya borçlusun: hazineden vakıf") },
    yeniceri: { chance: clamp(0.15 + t("sosyal") / 220 + t("ikna") / 200 + itb / 350 + adalet * 0.04, 0.08, 0.75), minus: _t("Ocağa borçlusun: bahşiş, gevşek disiplin") },
    savas: { need: ["cesaret", 18], chance: clamp(0.2 + (t("kuvvet") + t("cesaret")) / 220 + yemin * 0.15, 0.1, 0.85), minus: _t("Kan döktün; artık dönüş yok") },
    isyan: { chance: clamp(0.15 + (t("kuvvet") + t("cesaret")) / 300 + t("binicilik") / 400 + yemin * 0.1 + yoruk * 0.08 + itb / 600, 0.1, 0.8), minus: _t("Kardeş savaşı: ordu yorgun, ülke huzursuz") },
    kement: { need: ["ikna", 18], chance: clamp(0.15 + t("ikna") / 120 + itb / 500, 0.1, 0.75), minus: "" },
    sokollu: { need: ["ikna", 15], chance: clamp(0.12 + t("ikna") / 150 + t("siyasi") / 250 + r("sokollu") / 250, 0.08, 0.8), minus: _t("Paşanın padişahı: Sokollu'nun gölgesi") },
    valide: { chance: clamp(0.15 + t("ikna") / 180 + r("anne") / 180, 0.1, 0.8), minus: _t("Annene söz: Murad'ın kanı dökülmeyecek") },
    safevi: { chance: clamp(0.1 + t("siyasi") / 300 + t("ikna") / 300, 0.06, 0.4), minus: _t("Düşmanla dönen şehzade: şan ve huzur çöker") },
    olu: { need: ["sabir", 14], chance: clamp(0.25 + t("sabir") / 150 + t("gozlem") / 300 + hekim * 0.15, 0.15, 0.8), minus: _t("Annen yasını tuttu: ona yalan söyledin") },
  };
  // Okunan kitapların taht yollarına katkısı (books.js)
  const kb = new Set(o.kitap || []);
  const BB = { sehname: { savas: .05 }, siyer: { ulema: .05 }, siyasetname: { suikast: .05, zehir: .05 }, kitap_fuzuli: { valide: .05 },
    kitap_bahriye: { olu: .05, safevi: .05 }, kitap_humayun: { sokollu: .05 }, kitap_mukaddime: { yeniceri: .05, isyan: .05 }, kitap_kanunname: { ulema: .04, yalvar: .04 } };
  for (const id of kb) for (const k in BB[id] || {}) res[k].chance = clamp(res[k].chance + BB[id][k], 0.05, 0.92);
  if (o.kacis) res.olu.chance = clamp(res.olu.chance + 0.1, 0.05, 0.92);          // mahzendeki gizli kaçış yolu
  if (o.muhbir) res.suikast.chance = clamp(res.suikast.chance + 0.04, 0.05, 0.92);  // Kör Hasan'ın haberleri
  if (o.husrev) { res.savas.chance = clamp(res.savas.chance + 0.06, 0.05, 0.92); res.yeniceri.chance = clamp(res.yeniceri.chance + 0.03, 0.05, 0.92); }   // Deli Hüsrev yanında
  if (kb.has("tarih")) for (const k in res) res[k].chance = clamp(res[k].chance + 0.02, 0.05, 0.92);
  return res;
}

export function successionScene(traits, rels) {
  const O = successionOdds(traits, rels), o = rels || {}, ol = o.olay || {};
  const yemin = o.yemin ? 1 : 0, kulak = o.casus ? 1 : 0, yoruk = o.yoruk ? 1 : 0, hekim = (ol.hasta || 0) >= 3, kardes = o.kardes ? 1 : 0;
  // Yol boyunca biriken bedeller ve kazanılan avantajlar
  const P = { pen: [], b: {}, yorukDone: 0, ist: 0 };   // ist: Topkapı'daki köşkte
  const ch = k => clamp(O[k].chance + (P.b[k] || 0), 0.05, 0.92);
  const bonus = (o2) => { for (const k in o2) P.b[k] = (P.b[k] || 0) + o2[k]; };
  const PEN = {
    suikast: g => { fx.allSad(g, -8); return _t("Kardeş kanı: paşalar sana güvenmiyor. \"Kardeşini öldüren vezirini de öldürür.\" (Paşaların gönlü −8)"); },
    zehir: g => { fx.unrest(g, 0.03); fx.allSad(g, -4); g.court.flags.zehir = 1; return _t("Zehir sırrı: sarayda kimse yemeğini tattırmadan yemiyor. (Huzursuzluk artar)"); },
    yalvar: g => { fx.pres(g, -4); return _t("Diz çöken şehzade: \"Abisinin ayağına kapandı\" diye anılıyorsun. (Şan −4)"); },
    ulema: g => { fx.gold(g, -40); g.court.flags.ulema = 1; return _t("Ulemaya söz verdin: medreselere büyük bir vakıf. (Hazine −40 bin altın)"); },
    yeniceri: g => { fx.gold(g, -50); g.court.disiplin = clamp((g.court.disiplin || 55) - 10, 0, 100); return _t("Ocağa borçlusun: kazan kaldırıp seni çağıranlar bunun bedelini ister. (Hazine −50 bin, disiplin −10)"); },
    kac: g => { fx.pres(g, -5); return _t("Kaçan şehzade: \"Gece yarısı kaçtı\" diyorlar. (Şan −5)"); },
    savas: g => { fx.unrest(g, 0.04); return _t("Kütahya'da kan döktün; Anadolu tedirgin. (Huzursuzluk artar)"); },
    isyan: g => { fx.unrest(g, 0.05); fx.mor(g, -0.1); return _t("Kardeş savaşı: ordu yorgun, ülke huzursuz. (Moral düşer)"); },
    sokollu: g => { fx.pres(g, -3); fx.sad(g, "sokollu", 15); g.court.flags.sokolluGolge = 1; return _t("Paşanın padişahı: herkes tahtı sana Sokollu'nun verdiğini biliyor. (Şan −3, Sokollu çok güçlü)"); },
    valide: g => { g.court.flags.valideSoz = 1; return _t("Annene söz verdin: Murad'ın kanı dökülmeyecek."); },
    sadakat: g => { fx.pres(g, 4); fx.allSad(g, 4); g.court.flags.sadikKardes = 1; return _t("Kan dökmeden gelen padişah: paşalar ve ulema sana güveniyor. (Şan +4, paşaların gönlü +4)"); },
    safevi: g => { fx.pres(g, -10); fx.unrest(g, 0.06); fx.rel(g, "saf", 25); return _t("Şah'ın ordusuyla döndün: Anadolu sana \"Kızılbaş şehzade\" diyor. (Şan −10, huzursuzluk)"); },
    olu: g => { g.court.flags.valideKirgin = 1; return _t("Annen senin için kırk gün yas tuttu. Yalanını affetmedi."); },
  };
  const win = (g, text, alive, ...extra) => {
    const keys = [...new Set([...P.pen, ...extra])];
    const lines = keys.map(k => PEN[k](g));
    if (keys.includes("valide") && alive === false && !keys.includes("sadakat")) { g.court.flags.valideKirgin = 1; lines.push(_t("Annene verdiğin sözü tutmadın. Annen artık yüzüne bakmıyor.")); }
    return { crowned: true, muradAlive: alive, way: extra[extra.length - 1] || null, text: text + (lines.length ? "\n\n⚖ " + _t("Bedeli:") + "\n• " + lines.join("\n• ") : "") };
  };
  const lose = text => ({ gameover: true, text });

  // ------------------------------------------------ açılış
  const asciDost = ((o.olay || {}).mutfak || 0) >= 3;
  const S0 = () => ({
    bg: "kardes", t: _t("Tek sen kaldın"), who: ["valide", "sokollu", "sultanMurad", ...(yemin ? ["ferhad"] : kulak ? ["yahya"] : yoruk ? ["yoruk"] : [])],
    x: _t("22 Aralık 1574. Murad Manisa'dan geldi ve tahta oturdu. Sokollu, babanın ölümünü o gelene dek sakladı.\n\nBeş kardeşin toprakta. Osmanlı hanedanında Murad'dan başka bir tek sen kaldın. Kütahya'ya bostancılar yola çıktı; ferman seni İstanbul'a istiyor.\n\nNe yapacaksın?"),
    adv: [
      ["valide", (o.anne ?? 30) >= 50 ? _t("(Annenden, gözyaşıyla yazılmış) İkisi de benim oğlum. Birini toprağa veremem. Bana gel; ya da bana yaz.") : _t("(Annenden kısa bir satır) Murad padişahtır artık. Ona boyun eğ, oğlum.")],
      ["sokollu", (o.sokollu ?? 30) >= 50 ? _t("(Ablan İsmihan aracılığıyla) Paşa devletin başı boş kalmasın istiyor. Kimin başı olacağını henüz söylemedi.") : _t("(Sokollu'dan tek satır) Kanun işledi. Devlet bekler.")],
      ["sultanMurad", _t("(Murad'ın fermanı) Kardeşim Kütahya'dan İstanbul'a getirile. Ne dirisi ne ölüsü yolda kala.")],
      ...(yemin ? [["ferhad", _t("Yeminimi unutmadım, şehzadem. Kütahya sipahisi bir işaretinizi bekliyor.")]] : []),
      ...(kulak ? [["yahya", _t("(Yahya'dan, gizlice) Murad'ın has odasında bir adamımız var. Yemeğini kim pişirir, kapısında kim durur, biliyorum.")]] : []),
      ...(yoruk ? [["yoruk", _t("(Karaca Bey'den) Dağlar bizimdir, şehzadem. Bir gecede İznik'e, bir haftada Toroslar'a.")]] : []),
    ],
    ch: [
      { t: _t("🤝 Fermana uy: İstanbul'a git, ağabeyine biat et"), chance: ch("biat"), minus: O.sadakat.minus,
        fx: (g, ok) => ok ? { text: (kardes ? _t("Murad seni Arz Odası'nda karşıladı. \"Çocukken 'ağabeyimin yanındayım' demiştin,\" dedi. \"Sözünü tuttun. Ben de tutacağım.\"") : _t("Murad'ın önünde diz çöküp eteğini öptün. Uzun süre sustu, sonra elini omzuna koydu: \"Kalk. Beş tabut yeter.\"")), next: S_SARAY() }
          : { text: _t("Yolda bir ulak yetişti: Murad'ın vezirleri onu ikna etmiş. Ferman değişti."), next: S_IZ() } },
      { t: _t("🗡 Suikast: Murad'ın yanına hançerli bir adam sok"), chance: ch("suikast"), minus: O.suikast.minus,
        fx: (g, ok) => ok ? win(g, _t("Adamın bir has oda hizmetkârıydı. Bir sabah padişahın abdest suyunu getirdi ve hançerini çekti. Murad tahtta bir hafta kaldı.\n\nDivan seni çağırdı: \"Osmanlı'nın tek şehzadesi sizsiniz.\""), false, "suikast")
          : { text: _t("Adamın Bab-üs Saade'de yakalandı. İşkencede adını verdi."), next: S_IZ() } },
      { t: asciDost ? _t("⚗ Zehir: Hüseyin Usta'nın has mutfaktaki hemşehrisi") : _t("⚗ Zehir: Has mutfağın aşçısını satın al"), chance: ch("zehir"), minus: O.zehir.minus,
        fx: (g, ok) => ok ? win(g, _t("Aşçı kırk gün bekledi. Sonra bir akşam, padişahın sevdiği vişne şerbetine bir tutam toz karıştı. Sabah Murad uyanmadı; hekimler \"Allah'ın takdiri\" dedi.\n\nDivan Kütahya'ya ulak yolladı."), false, "zehir")
          : { text: _t("Aşçı keseyi aldı ve doğruca Bostancıbaşı'na gitti. Keseyle birlikte."), next: S_IZ() } },
      { t: _t("🙏 Abine yalvar: bağışlanmayı dile"), chance: ch("yalvar"), minus: O.yalvar.minus,
        fx: (g, ok) => { if (ok) { P.pen.push("yalvar"); return { text: _t("Mektubunu Murad'ın ayaklarına kapanır gibi yazdın. \"Ben senin kulunum, abi. Bana bir köşe yeter.\"\n\nCevap çabuk geldi: \"Gel.\""), next: S_SARAY() }; }
          return { text: _t("Mektubun cevapsız kaldı. Murad onu okumadı bile; ya da okudu ve güldü."), next: S_KEMENT() }; } },
      { t: _t("🗣 Dedikodu yay: ulemayı ya da yeniçeriyi Murad'a çevir"), fx: () => ({ text: _t("Kalemi aldın. Kılıçtan hızlı yürüyen bir şey var: söz."), next: S_DED() }) },
      { t: _t("🐎 Kaç"), minus: _t("Kaçan şehzade: şanın düşer"), fx: () => { P.pen.push("kac"); return { text: _t("Bir gece, üç atla Kütahya'dan çıktın. Arkanda, sarayın pencerelerinde ışıklar yanıyordu."), next: S_KAC() }; } },
      { t: _t("⚔ Boğmaya gelenleri bekle, kılıçla karşıla"), fx: () => ({ text: _t("Kılıcını kuşandın ve kapına iki muhafız koydun. Bekliyorsun."), next: S_KEMENT() }) },
      { t: _t("🕊 İkna et: Sokollu'yu ya da anneni"), fx: () => ({ text: _t("Kılıçtan önce söz. Kâğıdı, mürekkebi önüne çektin."), next: S_IKNA() }) },
    ],
  });

  // ------------------------------------------------ plan açığa çıktı
  const S_IZ = () => ({
    bg: "gece", t: _t("İz sürüldü"), who: ["bostanci", "sultanMurad"],
    x: P.ist ? _t("Murad artık biliyor. Ferman değişti: \"Kardeşim köşkünden çıkmasın; işi orada bitirile.\"\n\nKöşkün kapısındaki bostancılar ikiye katlandı. Bir gecen var.")
      : _t("Murad artık biliyor. Ferman değişti: \"Kardeşim getirilmesin; orada işi bitirile.\"\n\nBostancılar bu kez acele ediyor. Bir gecen var."),
    adv: [["bostanci", P.ist ? _t("(Kapıdaki muhafızın) Bostancıbaşı bu akşam iki dilsizle geldi, şehzadem. Sabah fermanı okuyacaklar.") : _t("(Kapıdaki muhafızın) Yolda atlılar görülmüş, şehzadem. Yarın şafakta buradalar.")]],
    ch: [
      { t: _t("🐎 Kaç"), minus: _t("Kaçan şehzade: şanın düşer"), fx: () => { P.pen.push("kac"); return { text: P.ist ? _t("Bir kayıkçıya kese verdin. Karanlıkta Üsküdar'a geçtin; Topkapı'nın ışıkları arkanda kaldı.") : _t("Atlar eyerlendi. Kütahya'nın ışıkları arkanda kaldı."), next: S_KAC() }; } },
      { t: _t("⚔ Kapıda bekle ve savaş"), fx: () => ({ text: _t("Kaçmak yok. Kılıcını dizlerinin üstüne koyup bekledin."), next: S_KEMENT() }) },
    ],
  });

  // ------------------------------------------------ kement kapıda
  const S_KEMENT = () => ({
    bg: "gece", t: _t("Kement kapıda"), who: ["bostanci", "kementci", ...(yemin ? ["ferhad"] : [])],
    x: _t("Gece yarısı. Avluda meşaleler. Bostancıbaşı ve iki dilsiz; birinin elinde ipek bir kement.\n\nKapında iki muhafız var. Bir de sen."),
    adv: [["bostanci", _t("Padişahın fermanı var, şehzadem. Zorluk çıkarmayın; acı çekmezsiniz.")], ...(yemin ? [["ferhad", _t("(Avlu duvarının ardından, fısıltıyla) Bir işaret, şehzadem. Kırk atlı hazır.")]] : [])],
    ch: [
      ...(yemin ? [{ t: _t("⚔ Ferhad Ağa'ya işaret ver"), chance: clamp(ch("savas") + 0.2, 0.05, 0.92), minus: O.savas.minus,
        fx: (g, ok) => { if (ok) { P.pen.push("savas"); bonus({ isyan: 0.08 }); return { text: _t("Mumu pencereye koydun. Kırk atlı avluya daldı; dilsizlerin kementi yere düştü. Bostancıbaşı esir.\n\nArtık geri dönüş yok."), next: S_ISYAN() }; }
          return lose(_t("Ferhad Ağa'nın atlıları geç kaldı. Avluya girdiklerinde iş bitmişti.")); } }] : []),
      { t: _t("⚔ Kılıcını çek, savaş"), need: O.savas.need, chance: ch("savas"), minus: O.savas.minus,
        fx: (g, ok) => { if (ok) { P.pen.push("savas"); return { text: (P.ist ? _t("İlk dilsiz köşkün eşiğinde düştü. Bostancıbaşı kaçtı. Sabah İstanbul senin adını konuşuyordu:") : _t("İlk dilsiz kapının eşiğinde düştü. Bostancıbaşı kaçtı. Sabah Kütahya senin adını konuşuyordu:")) + _t(" \"Şehzade kılıç çekti!\"\n\nArtık geri dönüş yok."), next: S_ISYAN() }; }
          return lose(_t("Muhafızların ilk darbede düştü. İpek kement boynuna dolandı. Kanun işledi.")); } },
      { t: _t("Kementçileri ikna et: \"Padişahınız yarın değişebilir.\""), need: O.kement.need, chance: ch("kement"),
        fx: (g, ok) => { if (ok) { bonus({ isyan: 0.12 }); return { text: _t("\"Beni boğarsanız Murad sizi unutur. Beni yaşatırsanız ben sizi unutmam.\"\n\nBostancıbaşı uzun süre sustu. Sonra kementi ateşe attı: \"Biz sizi bulamadık, şehzadem.\" Adamlarıyla birlikte senin yanına geçti."), next: S_ISYAN() }; }
          return lose(_t("Bostancıbaşı seni dinledi, başını salladı ve dilsizlere işaret etti. Kanun işledi.")); } },
      { t: _t("🐎 Arka pencereden kaç"), minus: _t("Kaçan şehzade: şanın düşer"), fx: () => { P.pen.push("kac"); return { text: _t("Hamamın penceresinden bahçeye, bahçeden dere boyuna. Arkanda meşaleler."), next: S_KAC() }; } },
    ],
  });

  // ------------------------------------------------ Anadolu ayağa kalkıyor
  const S_ISYAN = () => ({
    bg: "sefer", t: _t("Anadolu ayağa kalkıyor"), who: ["ferhad", ...(yoruk ? ["yoruk"] : []), "yeniceri"],
    x: _t("Kütahya sipahisi, Germiyan'ın levendleri, kapısı yüzüne kapanmış tımarlılar… Bir ordu oldu; küçük ama öfkeli.\n\nİstanbul'a yürürsen İznik önünde Murad'ın yeniçerileriyle karşılaşırsın."),
    adv: [["ferhad", _t("Yeniçeri cepheden yenilmez, şehzadem. Ama kışın yürümeyi sevmez.")], ...(yoruk ? [["yoruk", _t("Obalarımız yol boyunca. Her konakta taze at.")]] : [])],
    ch: [
      { t: _t("⚔ İstanbul'a yürü"), chance: ch("isyan"), minus: O.isyan.minus,
        fx: (g, ok) => ok ? win(g, _t("İznik önünde, karlı bir sabah. Yeniçerilerin yarısı savaşmadan saf değiştirdi: \"Kardeşlerini boğduran padişaha kılıç çekmeyiz!\"\n\nMurad Üsküdar'da yakalandı. İstanbul kapılarını sana açtı."), "esir", "isyan")
          : lose(_t("Sakarya kıyısında ordun dağıldı. Seni zincirlere vurup İstanbul'a götürdüler. Kanun işledi.")) },
      ...(!P.yorukDone ? [{ t: _t("Önce dağlardan atlı topla (bir ay bekle)"), fx: () => { P.yorukDone = 1; bonus({ isyan: yoruk ? 0.12 : ol.yorukKin ? 0.02 : 0.06 }); return { text: yoruk ? _t("Karaca Bey bıçağını gördü ve obalarına haber saldı. Bir ay sonra iki bin Yörük atlısı ordugâhına indi.") : ol.yorukKin ? _t("Yörük obaları kapılarını kapadı; Kerem'i unutmamışlar. Yine de birkaç yüz levend geldi.") : _t("Bir ayda dağlardan bin kadar atlı toplandı. Ama Murad da bekliyor değil."), next: S_ISYAN() }; } }] : []),
      ...(P.vaz || P.oluT ? [] : [{ t: _t("🐎 Vazgeç ve kaç"), minus: _t("Kaçan şehzade: şanın düşer"), fx: () => { P.vaz = 1; P.pen.push("kac"); return { text: _t("Ordunu dağıttın. Geriye üç atlı kaldı."), next: S_KAC() }; } }]),
    ],
  });

  // ------------------------------------------------ bağışlandın: Topkapı'da bir köşk (bekleme yok)
  const S_SARAY = () => { P.ist = 1; bonus({ suikast: 0.1, zehir: 0.1, ulema: 0.12, yeniceri: 0.1 }); return {
    bg: "divan", t: _t("Topkapı'da bir köşk"), who: ["sultanMurad", "valide", "hasoda"],
    x: (P.pen.includes("valide")
      ? _t("Murad seni bağışladı. Üç gün sonra İstanbul'dasın: Topkapı'nın dördüncü avlusunda, kapısında bostancı bekleyen bir köşk.\n\nAnnen elini tutuyor: \"Sözünü unutma, oğlum. Kardeş kanı dökülmeyecek. Sabret; Allah kimin alnına ne yazdıysa o olur.\"")
      : _t("Murad seni bağışladı. Üç gün sonra İstanbul'dasın: Topkapı'nın dördüncü avlusunda, kapısında bostancı bekleyen bir köşk.\n\nAğabeyin sana gülümsüyor. Annen ise kulağına fısıldıyor: \"Sabret, oğlum. Ama gözünü açık tut; bu sarayda merhametin de bir süresi vardır.\""))
      + (kardes ? _t("\n\nMurad seni kucaklarken bir şey söylüyor: \"Babama 'ağabeyimin yanındayım' demişsin. Duydum.\"") : "")
      + _t("\n\nArtık sarayın içindesin. Ağabeyine sadık kalabilirsin; ya da içeriden bir yol arayabilirsin."),
    adv: [["valide", _t("Murad'ın kâtipleri her sözünü yazıyor. Ama ulemanın kulağı bende.")], ["hasoda", _t("(Has odabaşı, eğilerek) Ağabeyiniz geceleri uyuyamıyor, şehzadem. Müneccimlerini çağırıyor.")]],
    ch: [
      { t: _t("🤝 Ağabeyine sadık kal: köşkünde sabret, ona hizmet et"), minus: O.sadakat.minus,
        fx: () => ({ text: _t("Köşkünden yalnız Murad çağırınca çıktın. İlk divanında yanında durdun; elçiler gelince arkasında."), next: S_SADIK() }) },
      { t: _t("🗣 Ulemaya fısılda: \"Beş masum çocuğun kanı\""), chance: ch("ulema"), minus: O.ulema.minus, fx: (g, ok) => ok ? ulemaWin(g) : { text: _t("Medresede bir talebe seni ele verdi."), next: S_IZ() } },
      { t: _t("🗣 Yeniçeri ağalarına fısılda: \"Bahşişiniz az verildi\""), chance: ch("yeniceri"), minus: O.yeniceri.minus, fx: (g, ok) => ok ? yeniceriWin(g) : { text: _t("Ağalardan biri sözlerini Murad'a taşıdı."), next: S_IZ() } },
      { t: _t("⚗ Zehir: içeriden, has mutfaktan"), chance: ch("zehir"), minus: P.pen.includes("valide") ? _t("Annene verdiğin sözü bozarsın") : O.zehir.minus,
        fx: (g, ok) => ok ? win(g, _t("Has mutfak dört adım ötendeydi. Bir akşam padişahın şerbeti biraz acı geldi; kimse fark etmedi.\n\nSabah divan seni çağırdı."), false, "zehir") : { text: _t("Aşçı titredi, sonra koştu."), next: S_IZ() } },
      { t: _t("🐎 Gece kaç"), minus: _t("Kaçan şehzade: şanın düşer"), fx: () => { P.pen.push("kac"); return { text: _t("Bir kayıkçıya kese verdin. Sabah Üsküdar'daydın."), next: S_KAC() }; } },
    ],
  }; };
  // Sadık kardeş: iki sınav, sonra takdir. Sadakat tek zarla değil, davranışla ölçülür.
  const S_SADIK = () => ({
    bg: "kardes", t: _t("Birinci sınav"), who: ["sultanMurad", "sokollu"],
    x: _t("Bahar 1575. Sokollu bir akşam köşküne uğradı, kapıyı kendi kapattı. \"Padişahımız geceleri uyumuyor, divana geç geliyor. Ocak sizi soruyor, şehzadem.\"\n\nBu bir teklif mi, bir tuzak mı, belli değil."),
    ch: [
      { t: _t("Aynı gece Murad'a git, sözü ona taşı"), fx: () => { bonus({ sadakat: 0.12 }); return { text: _t("Murad seni sonuna kadar dinledi. \"Biliyorum,\" dedi. \"Onu ben yolladım.\" İlk kez gülümsedi."), next: S_SADIK2() }; } },
      { t: _t("\"Ağabeyim sağken bu söz söylenmez\" de, kapıyı göster"), fx: () => { bonus({ sadakat: 0.05 }); return { text: _t("Sokollu eğildi ve çıktı. Ertesi gün kapındaki bostancılardan biri çekildi."), next: S_SADIK2() }; } },
      { t: _t("Dinle, cevap verme"), fx: () => { bonus({ sadakat: -0.1 }); return { text: _t("Susman saraya yayıldı. Sessizlik de bir cevaptır."), next: S_SADIK2() }; } },
    ] });
  const S_SADIK2 = () => ({
    bg: "gece", t: _t("İkinci sınav"), who: ["hekim", "valide"],
    x: _t("Güz 1575. Murad ateşler içinde yatıyor. Hekimler çaresiz, vezirler fısıldaşıyor. Has Oda'nın kapısında kimse yok; mühür başucunda duruyor."),
    adv: [["valide", _t("Yanında kal, oğlum. Bu gece onun kardeşe ihtiyacı var.")]],
    ch: [
      { t: _t("Mühüre dokunma, sabaha kadar başında bekle"), chance: ch("sadakat"), minus: O.sadakat.minus,
        fx: (g, ok) => ok ? win(g, _t("Şafakta gözünü açtı, seni başucunda buldu. Vezirleri çağırttı, elini tuttu: \"Kardeşim, devleti sana emanet ediyorum. Çocuklarıma babalık et.\"\n\nÖğleye varmadan Topkapı'da ikinci kez salâ okundu. Tahta kan dökmeden çıktın."), false, "sadakat")
          : { gameover: true, spared: true, text: _t("Murad iyileşti. Seni başucunda bulunca ağladı; sözünü tuttu, sana hiç dokunmadı. Ama vezirleri seni köşkünden bir daha çıkarmadı. Yıllar geçti. Penceren hep aynı bahçeye bakıyor.\n\nKan dökmedin; tahta da çıkmadın.") } },
      { t: _t("Mührü al, vezirleri sen topla"), chance: ch("sokollu"), minus: _t("Annene verdiğin sözü bozarsın"),
        fx: (g, ok) => ok ? win(g, _t("Sabah divan toplandığında mühür senin elindeydi. Murad iyileşti ama bir köşkte. Gözleri seni affetmedi."), "esir", "sokollu") : { text: _t("Kapıda bostancıbaşı seni bekliyordu. Mühür avucundaydı."), next: S_IZ() } },
    ] });
  const ulemaWin = g => win(g, _t("Fısıltın medreselerden camilere yayıldı: \"Bir gecede beş masum!\" Cuma hutbelerinde padişahın adı kısık sesle okunur oldu.\n\nŞeyhülislam Hamid Efendi bir fetva yazdı ve Hekimbaşı'ya gösterdi. Bir hafta sonra Murad \"ani bir hastalıktan\" öldü."), false, "ulema");
  const yeniceriWin = g => win(g, _t("Bir sabah Atmeydanı'nda kazanlar ters döndü: \"Kardeş katili padişah istemeyiz! Köşkteki şehzadeyi isteriz!\"\n\nDivan kalabalığa boyun eğdi. Murad'ı bir köşke kapattılar."), "esir", "yeniceri");

  // ------------------------------------------------ dedikodu
  const S_DED = () => ({
    bg: "gece", t: _t("Dedikodu"), who: ["dervis", "yeniceri"],
    x: _t("Söz kılıçtan hızlı yürür. Ama kime söyleyeceğin önemli.\n\nUlema kardeş katlinden rahatsız: beş masum çocuk bir gecede. Ebussuud Efendi bu yaz öldü; yeni Şeyhülislam Hamid Efendi daha kararsız.\n\nYeniçeriler cülus bahşişini az buldu; ocakta homurtu var."),
    adv: [["dervis", _t("Medresede bir söz, camide bir hutbe olur, şehzadem.")], ["yeniceri", _t("(Bir odabaşı, gizlice) Kazan bir kalkarsa kimse indiremez.")]],
    ch: [
      { t: _t("🗣 Ulemaya: \"Beş masum çocuğun kanı\""), chance: ch("ulema"), minus: O.ulema.minus, fx: (g, ok) => ok ? ulemaWin(g) : { text: _t("Mektubun yanlış bir müderrisin eline geçti. O da saraya götürdü."), next: S_IZ() } },
      { t: _t("🗣 Yeniçerilere: \"Bahşişiniz az verildi\""), chance: ch("yeniceri"), minus: O.yeniceri.minus, fx: (g, ok) => ok ? yeniceriWin(g) : { text: _t("Odabaşı keseyi aldı ve sustu. Sonra Ağa'sına anlattı."), next: S_IZ() } },
      { t: _t("Geri dön, başka bir yol düşün"), fx: () => ({ text: _t("Kalemi bıraktın."), next: S0() }) },
    ],
  });

  // ------------------------------------------------ kaçış
  const S_KAC = () => ({
    bg: "gece", t: _t("Kaçış"), who: ["yoruk", "hekim", "elci"],
    x: P.dag || P.oluT ? _t("Yine gece, yine üç at. Bu kez kapılar azaldı.") : _t("Gece, üç atla. Ama nereye?"),
    adv: [["hekim", hekim ? _t("(Şifahanenin hekimi) Hastalarımı ziyaret eden şehzadeyi unutmadım. Bir şurup var; insanı bir gün ölü gibi uyutur.") : (P.ist ? _t("(Sarayın bir hekimi, fısıltıyla) Ölüm taklidi mi? Zor iş, şehzadem. Sabır ister.") : _t("(Kütahya hekimi) Ölüm taklidi mi? Zor iş, şehzadem. Sabır ister."))], ["elci", _t("(Bir İran tüccarı) Şah, Osmanlı şehzadelerini misafir etmeyi sever. Bedelini de sonra ister.")]],
    ch: [
      ...(P.dag ? [] : [{ t: _t("Dağlara: Yörük obalarına"), fx: () => { P.dag = 1; bonus({ isyan: yoruk ? 0.1 : ol.yorukKin ? -0.06 : 0 }); return { text: yoruk ? _t("Karaca Bey seni çadırında ağırladı. \"Bir Yörük misafirini vermez.\"") : ol.yorukKin ? _t("Obalar seni soğuk karşıladı. Kerem'in hikâyesi senden önce gelmişti.") : _t("Toroslar'da bir obada sana yer verdiler. Kimin oğlu olduğunu sormadılar."), next: S_ISYAN() }; } }]),
      ...(P.oluT ? [] : [{ t: P.ist ? _t("Ölü taklidi yap: Üsküdar'da cenazen kılınsın") : _t("Ölü taklidi yap: Kütahya'da cenazen kılınsın"), need: O.olu.need, chance: ch("olu"), minus: O.olu.minus,
        fx: (g, ok) => { P.oluT = 1; if (ok) { P.pen.push("olu"); bonus({ suikast: 0.18, isyan: 0.15 }); return { text: (P.ist ? _t("Hekimin şurubu bir gün ve bir gece seni ölü gibi uyuttu. Üsküdar'da boş bir tabut toprağa verildi.") : _t("Hekimin şurubu bir gün ve bir gece seni ölü gibi uyuttu. Kütahya'da boş bir tabut toprağa verildi.")) + _t(" Murad'a haber gitti: \"Şehzade öldü.\""), next: S_GIZLI() }; }
          return { text: _t("Hekim korktu ve konuştu. Sahte cenaze ortaya çıktı."), next: S_KEMENT() }; } }]),
      { t: _t("Doğuya: Safevi Şahı'na sığın"), chance: ch("safevi"), minus: O.safevi.minus,
        fx: (g, ok) => ok ? win(g, _t("Kazvin'de Şah'ın misafiri oldun. Bir yıl sonra kırk bin Kızılbaş atlısıyla Erzurum'dan girdin. Anadolu ikiye bölündü; Murad'ın ordusu Sivas önünde dağıldı."), "esir", "safevi")
          : { gameover: true, exile: true, text: _t("Kazvin'de Şah'ın misafiri, Osmanlı tahtının sürgün şehzadesi oldun. Şah seni bir koz gibi sakladı ve hiç kullanmadı. Yıllar sonra adın bir kroniklerde geçecek: \"Kütahya'dan kaçan şehzade\".") } },
    ],
  });

  // ------------------------------------------------ ölü bir şehzade
  const S_GIZLI = () => ({
    bg: "gece", t: _t("Ölü bir şehzade"), who: ["dervis", "hekim"],
    x: _t("Bir derviş kılığındasın. Ölü bir adamı kimse aramaz.\n\nMurad rahat uyuyor. Cuma günleri Ayasofya'ya at üstünde gidiyor."),
    adv: [["dervis", _t("Kalabalıkta bir derviş daha kimin dikkatini çeker, şehzadem?")]],
    ch: [
      { t: _t("🗡 Suikast: Murad cumaya giderken"), chance: ch("suikast"), minus: O.suikast.minus,
        fx: (g, ok) => ok ? win(g, _t("Kalabalıkta bir derviş dilekçe uzattı. Padişah eğildi. Bir an."), false, "suikast")
          : lose(_t("Solaklar dervişi yere yıktı. Sarığı düştü; yüzünü tanıdılar. Bu kez gerçekten öldün.")) },
      { t: _t("⚔ Anadolu'yu gizlice topla"), fx: () => ({ text: _t("Ölü bir şehzadenin mektupları köyden köye dolaştı: \"Ben yaşıyorum.\""), next: S_ISYAN() }) },
    ],
  });

  // ------------------------------------------------ ikna
  const S_IKNA = () => ({
    bg: "gece", t: _t("Söz"), who: ["sokollu", "valide"],
    x: _t("Kılıçtan önce söz. Ama kimi?\n\nSokollu devleti yönetiyor; padişahı değil. Annen iki oğlunun annesi; birini daha kaybetmek istemiyor."),
    adv: [["sokollu", _t("Devletin bir başı olur, şehzadem. İki başı olursa ikisi de düşer.")], ["valide", _t("Bana gelme, oğlum. Bana yaz.")]],
    ch: [
      { t: _t("Sokollu'ya, eniştene: \"Devlet beni ister\""), need: O.sokollu.need, chance: ch("sokollu"), minus: O.sokollu.minus,
        fx: (g, ok) => ok ? win(g, _t("Sokollu mektubunu üç kez okudu. Sonra yeniçeri ağalarını konağına çağırdı.\n\nBir hafta sonra divanda tek bir cümle söyledi: \"Kardeş kanıyla başlayan saltanat uğursuzdur.\" Murad bir köşke kapatıldı; sen çağrıldın."), "esir", "sokollu")
          : { text: _t("Sokollu mektubunu Murad'a gösterdi. \"Devlete sadakatim kimseye değil, tahta.\""), next: S_IZ() } },
      { t: _t("Annene: \"İki oğlundan birini kurtar\""), chance: ch("valide"), minus: O.valide.minus,
        fx: (g, ok) => { if (ok) { P.pen.push("valide"); return { text: _t("Annen Murad'ın ayaklarına kapandı. \"Bir oğlumu toprağa veremem.\" Murad annesine hayır diyemedi.\n\nAma annen senden bir söz aldı: Murad'ın kanı dökülmeyecek."), next: S_SARAY() }; }
          return { text: _t("Annen ağladı. Ama Murad'ı seçti: \"O padişahtır, oğlum.\""), next: S_KEMENT() }; } },
      { t: _t("Geri dön, başka bir yol düşün"), fx: () => ({ text: _t("Mürekkep kurudu."), next: S0() }) },
    ],
  });

  // Önce cenaze: ölümün ağırlığı, seçimlerden önce
  const mst = o.mustafaKilic ? _t("Mustafa'nın baş ucunda, senin yolladığın tahta kılıç duruyormuş. Onu da yanına koymuşlar.")
    : o.mustafaSoz ? _t("Mustafa'ya bir söz vermiştin. Bekliyordu.") : o.mustafaOda ? _t("Kütahya'da, onlar için yaptırdığın iki küçük yatak hâlâ boş.") : _t("En küçükleri daha okuma öğreniyordu.");
  const S_TABUT = () => ({
    bg: "tabut", t: _t("Beş tabut"), who: [], tam: true,
    x: _t("Aralık 1574, Topkapı. Kar yağıyor. Önde babanın tabutu.\n\nArkasında beş tane daha var. Küçükler.\n\nMustafa. Osman. Süleyman. Abdullah. Cihangir.\n\nSultan Murad'ın emriyle, bir gecede.") + "\n\n" + mst,
    ch: [
      { t: _t("Adlarını tek tek söyle"), main: true, fx: () => ({ text: _t("Beş ad. Beşincide sesin çıkmadı. Osmanlı hanedanında Murad'dan başka bir tek sen kaldın. Sonra kapı çalındı: İstanbul'dan haber var."), next: S0() }) },
      { t: _t("Hiçbir şey söyleme"), fx: () => ({ text: _t("Odada yalnızdın. Kandil bitene kadar oturdun. Sıradaki tabut seninki. Kapı çalındı: İstanbul'dan haber var."), next: S0() }) },
    ],
  });
  return S_TABUT();
}

// ---------- cülus: 1566 güzü, Belgrad önleri. Yeniçeriler cülus bahşişi ister (tarihî).
export function culusScene() {
  return {
    bg: "sefer", t: _t("Cülus bahşişi"), who: ["yeniceri", "sokollu"],
    x: _t("Belgrad önleri, 1566 güzü. Ordu Zigetvar'dan dönüyor; Kanuni'nin naaşı bir arabada, sen de yeni padişah olarak orduyu karşılamaya geldin.\n\nYeniçeriler yolunu kesti. Kazanlar ters çevrilmiş: \"Cülus bahşişi verilmeden padişah tanımayız!\" Sokollu yanına eğiliyor: \"Hazine sanıldığı kadar dolu değil, padişahım.\""),
    adv: [["sokollu", _t("Âdeti bozmayın ama keseyi bir anda da boşaltmayın. Ağaları ayrı ayrı razı edelim.")], ["yeniceri", _t("Kılıcımız Zigetvar'da kan içti. Hakkımızı isteriz, padişahım!")]],
    ch: [
      { t: _t("Bahşişi tam ver: her kula kese kese akçe"), cost: 70, fx: g => { fx.mor(g, 0.15); const C = g.court; C.disiplin = clamp((C.disiplin || 55) + 6, 0, 100); C.nizam = clamp((C.nizam || 55) + 2, 0, 100); return _t("Keseler dağıtıldı, kazanlar düzeltildi. Ocak sana \"Padişahım çok yaşa!\" diye bağırıyor. Ama hazine ilk gününden hafifledi; bu âdet her padişahta daha pahalıya gelecek."); } },
      { t: _t("Sokollu ağaları tek tek kazansın (yarı bahşiş)"), cost: 30, chance: g => clamp(0.45 + ((g.court.p.sokollu || {}).sad || 60) / 250, 0.3, 0.85),
        fx: (g, ok) => { if (ok) { fx.mor(g, 0.06); fx.sad(g, "sokollu", 4); return _t("Sokollu gece boyunca ağaların çadırlarını dolaştı. Sabah kazanlar yerine kondu; bahşiş yarı fiyatına."); } fx.unrest(g, 0.06, 8); fx.gold(g, -25); g.court.disiplin = clamp((g.court.disiplin || 55) - 4, 0, 100); return _t("Ağalar razı oldu ama neferler olmadı. Ortaocak çadırları yağmaladı; sonunda bahşiş yine ödendi."); } },
      { t: _t("⚔ Bahşiş yok: \"Ulufeniz yeter!\""), chance: 0.3,
        fx: (g, ok) => { const C = g.court; if (ok) { C.disiplin = clamp((C.disiplin || 55) + 8, 0, 100); fx.pres(g, 4); return _t("Atının üstünden ocağa bağırdın. Bir an sessizlik oldu; sonra ön saftakiler başlarını eğdi. Bu sefer kazandın; ocak artık seni kolay sınayamaz."); }
          fx.unrest(g, 0.12, 14); fx.mor(g, -0.2); fx.gold(g, -45); C.nizam = clamp((C.nizam || 55) - 5, 0, 100); C.disiplin = clamp((C.disiplin || 55) - 8, 0, 100); return _t("Kazanlar kalktı. İstanbul kapısında vezirlerin konakları yağmalandı. Bahşiş iki katıyla ödendi; devletin nizamı ilk gününden sarsıldı."); } },
    ],
  };
}

// ---------- divan gündemleri
// ch: { t, need: [özellik, değer], cost (bin altın), chance, fx(g, ok) → metin }
const AG = [
  { id: "ulufe", rep: 30, cond: g => g.turn > 2, t: _t("Ulufe günü"), who: ["yeniceri", "sokollu"],
    x: _t("Yeniçeri ağası divana geldi: \"Ulufeler geç kaldı, padişahım. Ocak huzursuz. Kazanlar bir kalkarsa…\""),
    adv: [["sokollu", _t("Ödeyelim, padişahım. Yeniçeriyle hazine kavgası olmaz.")], ["sinan", _t("Her istediklerini verirseniz yarın daha fazlasını isterler.")]],
    ch: [
      { t: _t("Tamamını öde"), cost: 50, fx: g => { g.court.ulufeT = g.turn; fx.mor(g, 0.15); fx.unrest(g, -0.04); return _t("Keseler dağıtıldı. Ocak'ta padişaha dualar ediliyor."); } },
      { t: _t("Ağalarını tek tek kazan"), need: ["siyasi", 30], cost: 20, fx: g => { g.court.ulufeT = g.turn; fx.mor(g, 0.08); fx.unrest(g, -0.02); return _t("Ağalar konaklarına davet edildi, birer kese aldılar. Ocak sakinleşti — yarı fiyatına."); } },
      { t: _t("Reddet: hazine boş"), chance: 0.5, fx: (g, ok) => { if (ok) { fx.unrest(g, 0.03); return _t("Yeniçeriler söylendi ama kazan kaldırmadılar. Bu sefer."); } fx.unrest(g, 0.1, 12); fx.mor(g, -0.15); fx.gold(g, -30); return _t("Kazanlar kalktı! Atmeydanı'nda toplanan yeniçeriler iki vezirin konağını yağmaladı. Sonunda yine ödendi — fazlasıyla."); } },
    ] },
  { id: "selimiye", at: [1575, 3], to: 1576, cond: g => g.court.sehzade, t: _t("Mimar Sinan huzurda"), who: ["sokollu"],
    x: _t("Koca Mimar Sinan Edirne'deki Selimiye'yi bitirdi: \"Ustalık eserim\" diyor. Şimdi senin adına bir külliye çizmek istiyor."),
    adv: [["sokollu", _t("Bir padişahın adını taş yaşatır. Ama hazine Kıbrıs'tan yeni çıktı.")]],
    ch: [
      { t: _t("İstanbul'a büyük bir külliye yaptır"), cost: 80, fx: g => { fx.pres(g, 10); fx.unrest(g, -0.04); g.court.bonus += 1; return _t("Temel atıldı. Yaşlı mimar sana tebessümle bakıyor: \"Ben ölürüm, padişahım; bu kubbe kalır.\""); } },
      { t: _t("Küçük bir mescit ve çeşme yeter"), cost: 20, fx: g => { fx.pres(g, 3); return _t("Mütevazı ama zarif bir eser. Halk çeşmenin suyunu senin adınla içiyor."); } },
      { t: _t("Şimdi değil"), fx: () => _t("Mimar Sinan eğilip çıktı. Çizimleri koltuğunun altında.") },
    ] },
  { id: "rasathane", at: [1577, 2], cond: g => !g.court.flags.rasathane && !(g.court.dr && g.court.dr.b && g.court.dr.b.rasat), t: _t("Takiyüddin'in rasathanesi"), who: ["sokollu"],
    x: _t("Müneccimbaşı Takiyüddin Efendi Galata sırtlarına bir rasathane kurmak istiyor: Uluğ Bey'inkinden büyük, göklerin hesabını yeniden tutacak bir yapı."),
    adv: [["sokollu", _t("İlim devletin süsüdür, padişahım. Ben desteklerim.")], ["lala", _t("Şeyhülislam bundan hoşlanmaz. Gökleri kurcalamak uğursuzluk getirir diyorlar.")]],
    ch: [
      { t: _t("Rasathaneyi kur"), cost: 40, fx: g => { g.court.flags.rasathane = 1; fx.pres(g, 6); const t = monthIdx(g); ((g.court.dr || (g.court.dr = { b: {} })).b || (g.court.dr.b = {})).rasat = { s: t, e: t + 8 }; return _t("Galata'da usturlaplar, zatü'l-halak halkaları, dev duvar kadranları… Takiyüddin her gece göğün hesabını yeniden tutuyor."); } },
      { t: _t("Zeki adamdır; küçük bir oda ve maaş ver"), need: ["zeka", 25], cost: 10, fx: g => { fx.pres(g, 2); return _t("Takiyüddin sarayda bir odada hesaplarına devam ediyor. Büyük yapı olmadı ama ilim sürüyor."); } },
      { t: _t("Reddet"), fx: () => _t("Takiyüddin aletlerini sandıklara koydu.") },
    ] },
  { id: "rasathane2", at: [1580, 1], cond: g => !!(g.court.dr && g.court.dr.b && g.court.dr.b.rasat), t: _t("Şeyhülislam'ın fetvası"), who: ["sinan"],
    x: _t("Üç yıl önceki kuyruklu yıldızın ardından veba ve bozgun haberleri geldi. Şeyhülislam Kadızade fetva verdi: \"Rasathane uğursuzluk getirdi, yıkılmalıdır.\""),
    adv: [["sinan", _t("Ulemayla kavga etmeyin, padişahım. Bir yapı için değmez.")]],
    ch: [
      { t: _t("Fetvaya uy, yıktır"), fx: g => { fx.unrest(g, -0.03); rasatGone(g); return _t("Kılıç Ali Paşa'nın adamları bir gecede rasathaneyi yerle bir etti. Takiyüddin'in aletleri denize atıldı."); } },
      { t: _t("⚔ Rasathane yaşayacak"), need: ["cesaret", 35], fx: g => { rasatFetvaDone(g); fx.unrest(g, 0.04); fx.pres(g, 8); g.court.bonus += 1; return _t("\"Gökleri okumak günah değil, ilimdir.\" Ulema homurdanıyor; ama Avrupa'dan bilginler İstanbul'a mektup yazmaya başladı."); } },
      { t: _t("Şeyhülislamı ikna et"), need: ["ikna", 30], fx: g => { fx.pres(g, 5); rasatFetvaDone(g); if (g.court.dr) g.court.dr.med = 1; return _t("Saatlerce konuştunuz; sonunda Şeyhülislam bir şart koştu: müneccimlik yapılmayacak, yalnızca takvim hesabı. Rasathane kaldı."); } },
    ] },
  { id: "fas", at: [1576, 1], to: 1577, t: _t("Faslı şehzadenin ricası"), who: ["elci", "sinan"],
    x: _t("Faslı Şehzade Abdülmelik huzurda: \"Amcam tahtımı gasbetti. Bana Cezayir'den asker verin; Fas'ı Osmanlı'nın dostu yapayım, adınıza hutbe okutayım.\""),
    adv: [["sinan", _t("Fas'ı kazanırsak İspanya'nın ensesindeyiz. Gönderelim.")], ["sokollu", _t("Az asker, büyük kazanç. Ama Fas uzak; söz tutulur mu?")]],
    ch: [
      { t: _t("Cezayir'den asker gönder"), cost: 25, fx: g => { if (g.c.fas.alive) { fx.rel(g, "fas", 45); if (!g.c.osm.allies.includes("fas")) ally(g, "osm", "fas"); } fx.pres(g, 4); return _t("Cezayir beylerbeyi Ramazan Paşa'nın askerleri Fes'e girdi. Abdülmelik tahtta; Fas artık senin müttefikin."); } },
      { t: _t("Sadece para yardımı"), cost: 10, fx: g => { fx.rel(g, "fas", 20); return _t("Bir kese altın Fas yolunda. Abdülmelik teşekkür ediyor; ama daha fazlasını umuyordu."); } },
      { t: _t("Bizi ilgilendirmez"), fx: g => { fx.rel(g, "fas", -10); return _t("Elçi boynu bükük çıktı."); } },
    ] },
  { id: "ingiliz", at: [1579, 9], to: 1581, t: _t("Kraliçe Elizabeth'in mektubu"), who: ["elci", "sokollu"],
    x: _t("İngiliz tüccar William Harborne, Kraliçe Elizabeth'in mektubunu sundu: İngiliz gemilerine Osmanlı limanlarında ticaret izni istiyor. Karşılığında kalay, kurşun ve barut — İspanya'ya karşı bir dost."),
    adv: [["sokollu", _t("İspanya'nın düşmanı bizim dostumuzdur. Venedik ve Fransa kıskanacak ama ticaret hazineyi doldurur.")], ["kilicali", _t("Barut ve kalay tersaneye can verir, padişahım.")]],
    ch: [
      { t: _t("Ahdname ver"), fx: g => { g.court.bonus += 3; fx.rel(g, "ing", 30); fx.rel(g, "ven", -10); fx.rel(g, "fra", -10); fx.rel(g, "isp", -10); return _t("İngiliz gemileri Levant'a geliyor. Gümrük gelirleri arttı; tersaneye kalay ve kurşun akıyor."); } },
      { t: _t("İngiltere'ye İspanya'ya karşı ittifak öner"), need: ["siyasi", 40], fx: g => { g.court.bonus += 2; fx.rel(g, "ing", 45); fx.rel(g, "isp", -20); if (g.c.ing.alive && !g.c.osm.allies.includes("ing")) ally(g, "osm", "ing"); return _t("Kraliçe'nin cevabı bir yıl sonra geldi: 'Putperest İspanyol'a karşı Tanrı'ya inanan iki hükümdar'. Tarihte olmayan bir ittifak doğdu."); } },
      { t: _t("Reddet: Fransız dostluğu yeter"), fx: g => { fx.rel(g, "fra", 10); return _t("Harborne hayal kırıklığıyla Londra'ya döndü."); } },
    ] },
  { id: "tagsis", rep: 120, cond: g => g.y >= 1580 && g.c.osm.gold < incomeBase(g, "osm") * 3, t: _t("Hazine boşaldı"), who: ["siyavus", "sokollu", "sinan"],
    x: _t("Defterdar Paşa defterleri açtı: \"Hazine dipte, padişahım. Gümüş Amerika'dan akıyor, akçenin değeri düşüyor. Askere maaş ödeyecek para yok.\" Bir öneri var: akçenin gümüşünü azaltmak."),
    adv: [["siyavus", _t("Akçeyi kırparsak bugün kurtuluruz; yarın asker eline geçen paranın değersiz olduğunu anlar.")], ["sinan", _t("Zenginlerden müsadere edin. Kimin konağı çok büyükse…")]],
    ch: [
      { t: _t("Akçenin ayarını düşür (tağşiş)"), fx: g => { fx.gold(g, 220); g.court.flags.tagsis = monthIdx(g); return _t("Darphanede yeni akçeler basılıyor: daha hafif, daha bakırlı. Hazine doldu. Şimdilik."); } },
      { t: _t("Avarız vergisi koy"), need: ["siyasi", 30], fx: g => { fx.gold(g, 120); fx.unrest(g, 0.06, 18); return _t("Köylerden olağanüstü vergi toplanıyor. Halk homurdanıyor; ama akçe sağlam kaldı."); } },
      { t: _t("Sarayda tasarruf: harcamaları kes"), need: ["sabir", 30], fx: g => { fx.gold(g, 70); fx.pres(g, -2); return _t("Sarayın mutfağından ahırına kadar her şey yarıya indi. Kimse memnun değil ama kimse aç da değil."); } },
    ] },
  { id: "beylerbeyi", cond: g => g.court.flags.tagsis && monthIdx(g) - g.court.flags.tagsis >= 24, t: _t("Beylerbeyi Vakası"), who: ["yeniceri", "siyavus"],
    x: _t("Yeniçeriler bozuk akçeyle ödenen ulufeyi divanın önüne fırlattı: \"Bu akçe kaba, bu akçe bakır! Bunu bize veren Rumeli Beylerbeyi'nin başını isteriz!\" Kalabalık Topkapı'nın kapısına dayandı."),
    adv: [["siyavus", _t("Bir baş verirseniz yarın on baş isterler. Ama vermezseniz saray yanabilir.")]],
    ch: [
      { t: _t("Beylerbeyinin başını ver"), fx: g => { g.court.flags.tagsis = 0; fx.unrest(g, -0.05); fx.pres(g, -6); fx.allSad(g, -6); return _t("Beylerbeyi Mehmed Paşa'nın başı kalabalığa atıldı. Kazanlar indi. Ama bütün paşalar artık bir sonraki başın kendilerininki olabileceğini biliyor."); } },
      { t: _t("⚔ Sarayın kapısında kalabalıkla kendin konuş"), need: ["cesaret", 40], chance: g => clamp(0.45 + T(g, "sosyal") / 200, 0.3, 0.9), fx: (g, ok) => { g.court.flags.tagsis = 0; if (ok) { fx.pres(g, 8); fx.mor(g, 0.1); fx.gold(g, -40); return _t("Bab-ı Hümayun'dan çıkıp kalabalığın karşısına dikildin. 'Hakkınızı sağlam akçeyle vereceğim' dedin. Sessizlik… sonra 'Padişahım çok yaşa!' Kazanlar indi."); } fx.unrest(g, 0.1); fx.pres(g, -8); return _t("Taşlar uçuştu; muhafızlar seni geri çekti. Sonunda baş da verildi, para da."); } },
      { t: _t("Sağlam akçeyle yeniden öde"), cost: 90, fx: g => { g.court.flags.tagsis = 0; fx.mor(g, 0.1); return _t("Hazineden son sağlam akçeler çıkarıldı. Ocak yatıştı."); } },
    ] },
  { id: "celali", rep: 36, cond: g => g.y >= 1576 && g.c.osm.unrest > 0.04, t: _t("Anadolu'da celaliler"), who: ["sinan", "siyavus"],
    x: _t("Anadolu'dan kara haberler: işsiz levendler, tımarını kaybetmiş sipahiler, kaçkın medrese talebeleri köyleri basıyor. Kadılar 'celali' diyor bunlara."),
    adv: [["sinan", _t("Asker gönderin, kafalarını kesin. Başka dilden anlamazlar.")], ["siyavus", _t("Bunlar aç adamlar. Ordu yazarsak hem eşkıya biter hem asker kazanırız.")]],
    ch: [
      { t: _t("Asker gönder, kökünü kazı"), cost: 25, fx: g => { fx.unrest(g, -0.06); return _t("Anadolu'da darağaçları kuruldu. Yollar bir süre güvenli."); } },
      { t: _t("Affet, orduya yaz"), need: ["siyasi", 30], fx: g => { fx.unrest(g, -0.05); const p = g.owner.ankara === "osm" ? "ankara" : "istanbul"; addArmy(g, "osm", p, 6000, { mor: 0.55 }); return _t("Beş bin levend, sancak altına yazıldı. Eşkıya dün yol kesiyordu; bugün senin askerin."); } },
      { t: _t("Kadılar halletsin"), chance: 0.4, fx: (g, ok) => { if (ok) return _t("İş yerel olarak çözüldü."); fx.unrest(g, 0.06, 18); return _t("Kadılar bir şey yapamadı. Celaliler büyüyor."); } },
    ] },
  { id: "kazak", rep: 48, cond: g => g.y >= 1577 && g.c.leh.alive, t: _t("Kazak akınları"), who: ["kilicali", "sinan"],
    x: _t("Özi Kazakları sandallarıyla Karadeniz'e açılıp Sinop kıyılarını yağmaladı. Lehistan kralı 'onlar benim tebaam değil' diyor."),
    adv: [["kilicali", _t("Karadeniz'e küçük bir filo koyalım; Özi'yi tahkim edelim.")], ["sinan", _t("Lehistan'a ültimatom verin. Kazakları dizginlemezse sefer açarız.")]],
    ch: [
      { t: _t("Özi kalesini güçlendir"), cost: 30, fx: g => { if (g.owner.ozi === "osm") g.fort.ozi = Math.min(4, g.fort.ozi + 1); return _t("Özi'nin surları yükseliyor. Dinyeper ağzı artık daha güvenli."); } },
      { t: _t("Lehistan'a ültimatom"), fx: g => { fx.rel(g, "leh", -20); if (roll(0.5) && g.c.leh.alive) { g.tributes.push({ from: "leh", to: "osm", amt: 30, once: true }); return _t("Kral Batory geri adım attı: tazminat gönderdi, birkaç Kazak hetmanını idam ettirdi."); } return _t("Lehistan sert cevap verdi. İlişkiler gerildi."); } },
      { t: _t("Kırım hanına yağma izni ver"), fx: g => { fx.rel(g, "kir", 15); fx.rel(g, "leh", -15); fx.rel(g, "mos", -10); return _t("Tatar akıncıları Podolya'ya aktı. Kazaklar bir süre evlerini korumakla meşgul."); } },
    ] },
  { id: "tersane", rep: 60, cond: g => g.y >= 1572, t: _t("Tersane-i Amire"), who: ["kilicali"],
    x: _t("Kaptan-ı derya tersanede: \"İnebahtı'dan sonra bir kışta iki yüz kadırga yaptık. Şimdi yine yapabiliriz — kereste, zift ve para olursa.\""),
    adv: [["kilicali", _t("Denize hükmeden, kıyıya da hükmeder, padişahım.")]],
    ch: [
      { t: _t("Kırk kadırga yaptır"), cost: 70, fx: g => { const f = g.fleets.find(x => x.o === "osm" && x.p === "istanbul" && !x.path); if (f) f.n += 40; else g.fleets.push({ id: g.seq++, o: "osm", p: "istanbul", n: 40, mor: 0.8, path: null, carry: [] }); return _t("Kasımpaşa'da kırk yeni kadırga suya indi."); } },
      { t: _t("Kalyon da dene: Venedik ustası getir"), need: ["zeka", 35], cost: 50, fx: g => { const k = pasha(g, g.court.kaptan); if (k) k.deniz = Math.min(10, k.deniz + 1); return _t("Venedikli bir usta yeni tip gemiler çiziyor. Kaptan-ı derya şüpheyle bakıyor ama gemiler daha hızlı."); } },
      { t: _t("Şimdilik yeter"), fx: () => _t("Tersanede çekiçler sustu.") },
    ] },
  { id: "veba", rep: 72, cond: g => g.y >= 1575 && roll(0.4), t: _t("İstanbul'da veba"), who: ["hekim", "siyavus"],
    x: _t("Galata'da başlayan veba Suriçi'ne sıçradı. Mezarlıklar doluyor; tüccar gemileri limana girmekten korkuyor."),
    adv: [["hekim", _t("Hastaları ayırın, gemileri bekletin. Venedikliler buna karantina diyor.")]],
    ch: [
      { t: _t("Gemileri kırk gün beklet, hastaları ayır"), need: ["zeka", 25], cost: 15, fx: g => { g.c.osm.mp *= 0.95; return _t("Liman kırk gün kapalı kaldı. Ticaret durdu; ama salgın Galata'da kaldı."); } },
      { t: _t("Saray Edirne'ye taşınsın"), cost: 10, fx: g => { g.c.osm.mp *= 0.85; fx.unrest(g, 0.03); return _t("Sen Edirne'de güvendesin; İstanbul ise kendi başına."); } },
      { t: _t("Dua ve sadaka"), cost: 5, fx: g => { g.c.osm.mp *= 0.78; for (const a of g.armies) if (a.o === "osm" && a.p === "istanbul") a.n = Math.round(a.n * 0.88); return _t("Camiler doldu, sadakalar dağıtıldı. Veba üç ay sürdü ve binlerce can aldı."); } },
    ] },
  { id: "rekabet", at: [1579, 3], cond: g => pasha(g, "lala") && pasha(g, "sinan"), t: _t("İki paşa, bir divan"), who: ["lala", "sinan"],
    x: _t("Lala Mustafa ile Koca Sinan divanda birbirine girdi. Lala, Gürcistan'daki aksaklıklar için Sinan'ı suçluyor; Sinan, Lala'yı 'bunak' diye aşağılıyor. Bütün divan sana bakıyor."),
    adv: [["lala", _t("Ben Kıbrıs'ı aldım. Bu adam Gürcistan'da kalelerimizi düşürdü.")], ["sinan", _t("Kıbrıs'ı alırken kaç bin şehit verdiğini söylesin bir de.")]],
    ch: [
      { t: _t("Lala Mustafa'nın yanında dur"), fx: g => { g.court.rival = "lala"; fx.sad(g, "lala", 15); fx.sad(g, "sinan", -20); return _t("Sinan Paşa divandan çıkarken kapıyı çarptı."); } },
      { t: _t("Koca Sinan'ın yanında dur"), fx: g => { g.court.rival = "sinan"; fx.sad(g, "sinan", 15); fx.sad(g, "lala", -20); return _t("Lala Mustafa'nın gözleri öfkeyle yanıyor. 'Bu yaşımda bir Arnavut'a mı yenileceğim?'"); } },
      { t: _t("⚔ İkisini de sustur: \"Bu divan benim!\""), need: ["cesaret", 35], fx: g => { g.court.rival = "sustur"; fx.sad(g, "lala", 3); fx.sad(g, "sinan", 3); fx.pres(g, 3); return _t("Kubbealtı sustu. İki ihtiyar paşa önlerine baktı. O günden sonra divanda sesini yükselten olmadı."); } },
      { t: _t("İkisini barıştır"), need: ["sosyal", 35], fx: g => { g.court.rival = "baris"; fx.sad(g, "lala", 6); fx.sad(g, "sinan", 6); return _t("İkisini akşam yemeğine davet ettin. Ertesi gün divanda birbirlerine 'kardeşim' dediler — dişlerinin arasından."); } },
    ] },
  // Rakip vezirler (1.15): "İki paşa, bir divan"da tuttuğun taraf sonraki yıllarda peşini bırakmaz
  { id: "rakip2", at: [1580, 6], cond: g => ["lala", "sinan"].includes(g.court.rival) && pasha(g, g.court.rival) && pasha(g, "ferhad"), t: _t("Şark seferine serdar"),
    who: g => [g.court.rival, "ferhad"], x: _t("Şark seferi için bir serdar gerek. Kayırdığın paşa bunu hakkı sayıyor; genç Ferhad da istekli."),
    adv: [["ferhad", _t("Ben gencim, yolları bilirim, padişahım.")]],
    ch: [
      { t: _t("Kayırdığın paşa gitsin"), fx: g => { const r = g.court.rival; fx.sad(g, r, 8); fx.sad(g, "ferhad", -12); return _t("Eski dostun minnetle eğildi. Ferhad dişlerini sıktı."); } },
      { t: _t("Ferhad gitsin"), fx: g => { const r = g.court.rival; fx.sad(g, "ferhad", 14); fx.sad(g, r, -14); fx.bond(g, "ferhad", { say: 6 }); return _t("Ferhad sancağı aldı. Kayırdığın paşa ilk kez sana sırtını dönerek çıktı."); } },
      { t: _t("İkisi birlikte gitsin"), need: ["sosyal", 40], fx: g => { fx.sad(g, g.court.rival, 3); fx.sad(g, "ferhad", 3); fx.mor(g, 0.05); return _t("İki serdar, bir ordu. Ordugâhta herkes kimin sözünün geçeceğini merak ediyor."); } },
    ] },
  { id: "rakip3", at: [1581, 9], cond: g => ["lala", "sinan"].includes(g.court.rival) && pasha(g, g.court.rival) && pasha(g, g.court.rival === "lala" ? "sinan" : "lala"), t: _t("Mühürlü bir şikâyet"),
    who: g => [g.court.rival === "lala" ? "sinan" : "lala", g.court.rival], x: _t("Küsen paşa bir mektup getirdi: kayırdığın paşa sefer hazinesinden pay almış."),
    ch: [
      { t: _t("Teftiş ettir"), cost: 8, fx: g => { const r = g.court.rival, o = r === "lala" ? "sinan" : "lala"; if (Math.random() < 0.5) { fx.gold(g, 30); fx.sad(g, r, -15); fx.sad(g, o, 8); return _t("Defterler açıldı: şikâyet doğru çıktı. Hazineye dönen altın sandıklarla geldi."); } fx.sad(g, o, -12); fx.sad(g, r, 6); return _t("Defterler temiz çıktı. Şikâyetçi paşa divanda başını kaldıramıyor."); } },
      { t: _t("Mektubu yak"), fx: g => { const r = g.court.rival, o = r === "lala" ? "sinan" : "lala"; fx.sad(g, r, 5); fx.sad(g, o, -12); g.court.plot = clamp((g.court.plot || 0) + 5, 0, 100); return _t("Mektup mangalda yandı. Küsen paşanın konağında gece geç saatlere kadar ışık yanıyor."); } },
      { t: _t("İkisini yüzleştir"), need: ["zeka", 35], fx: g => { fx.sad(g, "lala", 3); fx.sad(g, "sinan", 3); fx.pres(g, 2); return _t("İki paşa senin önünde hesap verdi. Kimse haklı çıkmadı; ama herkes kimin hakem olduğunu gördü."); } },
    ] },
  // ---- gerileme kararları: tımar çözülüyor, kafes usulü doğuyor
  { id: "timar", at: [1592, 3], t: _t("Tımar mı, iltizam mı?"), who: g => [g.court.sadr].filter(Boolean),
    x: _t("Sipahi tımarları boşalıyor. Defterdar bunların vergisini mültezime satmayı öneriyor."),
    ch: [
      { t: _t("İltizama ver"), fx: g => { fx.gold(g, 50); fx.mor(g, -0.05); g.court.nizam = clamp((g.court.nizam || 50) - 3, 0, 100); return _t("Hazineye peşin para girdi. Köylü artık mültezime vergi veriyor."); } },
      { t: _t("Tımarı koru"), fx: g => { fx.gold(g, -15); fx.mor(g, 0.03); return _t("Sipahiler köylerinde kaldı. Hazine bu yıl biraz daha dar."); } },
      { t: _t("Tüfekli asker yaz"), cost: 30, fx: g => { fx.mor(g, 0.05); g.court.disiplin = clamp((g.court.disiplin || 50) - 4, 0, 100); return _t("Sekban bölükleri yazıldı. Savaş bitince bu adamlar ne yapacak, kimse bilmiyor."); } },
    ] },
  { id: "kafes", at: [1600, 1], t: _t("Şehzadeler nerede büyüsün?"), who: g => [g.court.sadr, "valide"].filter(Boolean),
    x: _t("Şehzadeler büyüyor. Sancağa çıkarlarsa devlet öğrenirler, ama taht da isteyebilirler."),
    ch: [
      { t: _t("Sancağa gönder"), fx: g => { g.court.flags.sancak = 1; fx.pres(g, 3); g.court.plot = clamp((g.court.plot || 0) + 6, 0, 100); return _t("Şehzadeler Manisa'ya ve Amasya'ya yola çıktı. Lalaları yanlarında."); } },
      { t: _t("Sarayda tut"), fx: g => { g.court.flags.kafes = 1; g.court.nizam = clamp((g.court.nizam || 50) + 3, 0, 100); return _t("Şehzadeler sarayın köşklerinde kalacak. Taht güvende; ama gelecek padişah dünyayı pencereden tanıyacak."); } },
      { t: _t("En büyüğü varis olsun"), need: ["siyasi", 35], fx: g => { g.court.flags.ekber = 1; g.court.nizam = clamp((g.court.nizam || 50) + 2, 0, 100); fx.pres(g, 2); return _t("Ferman yazıldı: taht hanedanın en büyüğüne geçecek. Kardeş kanı artık kanun değil."); } },
    ] },
  { id: "safbaris", cond: g => g.y >= 1581 && atWar(g, "osm", "saf") && (g.c.osm.ws && g.c.osm.ws.saf || 0) < 3 && pasha(g, "sokollu"), rep: 36, t: _t("Sokollu: şark savaşı bitmeli"), who: ["sokollu", "sinan"],
    x: _t("Sokollu Paşa (tarihte bu günleri göremeyen adam) söz istedi: \"Padişahım, İran savaşı hazineyi kuruttu. Kafkasya'nın dağlarında asker eriyor. Şah barışa hazır; Tiflis ve Şirvan'ı bırakırsa…\""),
    adv: [["sokollu", _t("Kazanabileceğimiz kadarını alalım; gerisi hayal.")], ["sinan", _t("Barış zayıflıktır. Tebriz'i almadan dönmeyelim.")]],
    ch: [
      { t: _t("Barış elçisi gönder"), fx: g => { makePeace(g, "osm", "saf"); fx.gold(g, 40); return _t("Kazvin'den gelen elçi barışı imzaladı. Kafkasya'da tüfekler sustu."); } },
      { t: _t("Savaş sürsün"), fx: g => { fx.sad(g, "sokollu", -5); fx.sad(g, "sinan", 5); return _t("Sokollu başını eğdi. Sinan gülümsedi."); } },
    ] },
  { id: "kardes74", at: [1574, 12], bg: "kardes", cond: g => g.court.flags.kardesKatli, t: _t("Yeni padişahın kardeşleri"), who: ["sokollu", "valide"],
    x: _t("Sultan III. Murad tahta çıktı. Sarayda beş küçük şehzade var: Mustafa, Osman, Süleyman, Abdullah, Cihangir. Fatih Kanunu açık. Gelenek, bu gece yerine getirilmesini istiyor."),
    adv: [["sokollu", _t("Devletin bekası için… Ama karar padişahımızındır.")], ["valide", _t("Onlar daha çocuk!")]],
    ch: [
      { t: _t("Kanunu uygula"), fx: g => { g.court.flags.kardesKatli = 0; fx.unrest(g, -0.02); return _t("Sabah, beş küçük tabut babalarının türbesine götürüldü. İstanbul halkı ağladı."); } },
      { t: _t("⚔ Çocuklar yaşasın"), need: ["cesaret", 20], fx: g => { g.court.flags.kardesKatli = 0; g.court.flags.sehzadeler = 5; fx.pres(g, 4); return _t("Kanun bu gece işlemedi. Beş şehzade sarayın bir köşkünde büyüyecek. Paşalar endişeli: 'Bir gün biri taht ister.'"); } },
    ] },
  { id: "sehzadeIsyan", rep: 60, cond: g => g.court.flags.sehzadeler > 0 && g.y >= 1580 && roll(0.25), t: _t("Bir şehzade kaçtı"), who: ["bostanci"],
    x: _t("Sarayda büyüyen şehzadelerden biri, yanına aldığı birkaç ağayla kaçtı. Anadolu'da 'gerçek padişah' olduğunu iddia ediyor."),
    ch: [
      { t: _t("Peşine ordu gönder"), fx: g => { g.court.flags.sehzadeler--; g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true); addArmy(g, "reb", g.owner.konya === "osm" ? "konya" : "ankara", 14000, { mor: 0.7 }); fx.unrest(g, 0.05); return _t("İsyancı şehzadenin ordusu Konya'da toplandı. Bastır onu!"); } },
      { t: _t("Affet, sancak ver"), need: ["siyasi", 35], fx: g => { g.court.flags.sehzadeler--; fx.unrest(g, 0.02); return _t("Şehzadeye uzak bir sancak verildi. Şimdilik sakin."); } },
    ] },
];
function agendaScene(g, A) {
  const adv = (A.adv || []).filter(([id]) => !PASHAS[id] || pasha(g, id));
  const who = ((typeof A.who === "function" ? A.who(g) : A.who) || []).filter(id => !PASHAS[id] || pasha(g, id));
  return { bg: A.bg || "divan", ex: A.ex, t: A.t, x: A.x, who: who.length ? who : alivePashas(g).slice(0, 2), adv, ch: A.ch, divan: true };
}
function pickAgenda(g) {
  const C = g.court, now = monthIdx(g);
  const ok = A => (!A.cond || A.cond(g)) && (A.to == null || g.y <= A.to);
  // tarihî gündem: zamanı gelmiş olan
  for (const A of AG) if (A.at && !C.done["ag_" + A.id] && now >= mi(A.at[0], A.at[1]) && ok(A)) { C.done["ag_" + A.id] = now; return A; }
  const pool = AG.filter(A => !A.at && ok(A) && (C.done["ag_" + A.id] == null ? true : A.rep && now - C.done["ag_" + A.id] >= A.rep));
  if (!pool.length) return null;
  const A = pool[Math.floor(Math.random() * pool.length)];
  C.done["ag_" + A.id] = now; return A;
}

// ---------- makam
export function appointScene(g, office) {
  const list = alivePashas(g).filter(id => id !== g.court.sadr && id !== g.court.kaptan);
  const key = office === "sadr" ? "siyaset" : "deniz";
  list.sort((a, b) => g.court.p[b][key] - g.court.p[a][key]);
  return {
    bg: "divan", t: office === "sadr" ? _t("Sadaret mührü kime?") : _t("Kaptan-ı deryalık kime?"), who: list.slice(0, 3),
    x: office === "sadr" ? _t("Sadrazamlık boş. Mühür, devletin ikinci adamının elinde olmalı. Sadrazamın siyaset becerisi hazineyi ve divanı etkiler.") : _t("Donanmanın başı boş. Kaptan-ı deryanın deniz becerisi, deniz savaşlarında bütün donanmana güç katar."),
    ch: [...list.slice(0, 5).map(id => { const P = g.court.p[id]; return { t: PASHAS[id].short + _t(" (siyaset ") + P.siyaset + _t(", deniz ") + P.deniz + _t(", sadakat ") + Math.round(P.sad) + ")", fx: g => { setOffice(g, office, id); return PASHAS[id].name + (office === "sadr" ? _t(" mührü öptü ve koynuna koydu.") : _t(" tersaneye indi; sancak direğe çekildi.")); } }; }),
      { t: _t("Bir yıl vekil baksın"), fx: g => { g.court.done["vac_" + office] = monthIdx(g) + 9; return _t("Makama bir vekil oturdu. Divan gelecek yıl yeniden soracak."); } }],
  };
}
export function setOffice(g, office, id) {
  const C = g.court, prev = office === "sadr" ? C.sadr : C.kaptan;
  if (prev && prev !== id) { fx.sad(g, prev, -12); fx.bond(g, prev, { guv: -10, sev: -6 }); }
  if (office === "sadr") { if (C.kaptan === id) C.kaptan = null; C.sadr = id; } else { if (C.sadr === id) C.sadr = null; C.kaptan = id; }
  fx.sad(g, id, 10); fx.bond(g, id, { guv: 8, sev: 3 }); delete C.done["vac_" + office];
  logEv(g, PASHAS[id].short + (office === "sadr" ? _t(" sadrazam") : _t(" kaptan-ı derya")), PASHAS[id].name + (office === "sadr" ? _t(" sadrazamlığa getirildi.") : _t(" kaptan-ı deryalığa getirildi.")), "olay", ["osm"]);
}
export function dismiss(g, id) {
  const C = g.court;
  if (C.sadr === id) C.sadr = null; if (C.kaptan === id) C.kaptan = null;
  fx.sad(g, id, -20); fx.bond(g, id, { guv: -15, sev: -10 });
  logEv(g, PASHAS[id].short + _t(" azledildi"), PASHAS[id].name + _t(" makamından azledildi."), "olay", ["osm"]);
}
// Siyaseten katl: malına el konur, diğer paşalar korkar.
export function execute(g, id) {
  const P = g.court.p[id]; if (!P || !P.alive) return 0;
  const loot = Math.round((40 + rnd(0, 60) + (P.siyaset + P.sevk) * 4) * goldScale(g));
  P.alive = false; P.cause = "idam";
  for (const a of g.armies) if (a.gen === id) { a.gen = null; a.mor = Math.max(0.2, a.mor - 0.2); }
  if (g.court.sadr === id) g.court.sadr = null; if (g.court.kaptan === id) g.court.kaptan = null;
  g.c.osm.gold += loot; fx.allSad(g, -10); fx.allBond(g, { say: 6, sev: -8, guv: -10 }); fx.unrest(g, 0.02);
  logEv(g, PASHAS[id].short + _t(" idam edildi"), PASHAS[id].name + _t(" siyaseten katledildi; malına el konuldu (") + loot + _t(" bin altın)."), "hukumdar", ["osm"]);
  return loot;
}
export function assignGen(g, aid, id) {
  for (const a of g.armies) if (a.gen === id) a.gen = null;
  const a = g.armies.find(x => x.id === aid); if (!a) return;
  if (a.gen && a.gen !== id) a.gen = null;
  a.gen = id;
  if (id === "sultan") { a.mor = Math.min(1, a.mor + 0.15); logEv(g, _t("Padişah sefere çıktı"), _t("Padişah bizzat ordunun başına geçti. Askerin morali yükseldi."), "olay", ["osm"]); }
  else fx.sad(g, id, 3);
}

// ---------- aylık işleyiş: tarih + kararlarının sonuçları
// ---------- Yılın niyeti (1.15): her ocak padişah bir yıllık hedef seçer, aralıkta hesap görülür
const ownedN = g => Object.keys(PROV).filter(p => g.owner[p] === "osm").length;
export const NIYET = {
  hazine: { i: "🪙", t: () => _t("Hazineyi doldur"), ok: (g, s) => g.c.osm.gold >= s.gold + scaledCost(g, 60) },
  fetih: { i: "⚔", t: () => _t("Bir şehir fethet"), ok: (g, s) => ownedN(g) > s.n },
  nizam: { i: "⚖", t: () => _t("Nizamı yükselt"), ok: (g, s) => g.court.nizam >= Math.min(90, s.nizam + 6) },
  huzur: { i: "🕊", t: () => _t("Halkı huzurlu tut"), ok: g => g.c.osm.unrest < 0.08 },
  rusvet: { i: "🧾", t: () => _t("Rüşveti kır"), ok: (g, s) => g.court.rusvet <= Math.max(8, s.rusvet - 4) },
  ocak: { i: "🪖", t: () => _t("Ocağı hizaya getir"), ok: (g, s) => g.court.disiplin >= Math.min(90, s.disiplin + 5) },
  sulh: { i: "🤝", t: () => _t("Yılı savaşsız bitir"), ok: g => !g.c.osm.wars.length },
  borc: { i: "🏦", t: () => _t("Borcu üçte bir azalt"), can: g => g.court.debt > 0, ok: (g, s) => g.court.debt <= s.debt * 0.67 },
  san: { i: "👑", t: () => _t("Adını duyur: şan +10"), ok: (g, s) => g.c.osm.pres >= s.pres + 10 },
};
export const niyetLine = g => { const N = g && g.court && g.court.niyet; return N && NIYET[N.id] && N.y === g.y ? NIYET[N.id].i + " " + NIYET[N.id].t() : ""; };
// her yıl dört niyet: devletin en çok sıkışan iki derdi, sonra sırayla değişen ikisi
const niyetSec = g => {
  const C = g.court, k = g.c.osm, dert = [];
  if (C.debt > incomeBase(g, "osm") * 3) dert.push("borc"); if (k.gold < incomeBase(g, "osm") * 3) dert.push("hazine");
  if (k.unrest > 0.12) dert.push("huzur"); if (C.nizam < 50) dert.push("nizam"); if (C.disiplin < 45) dert.push("ocak"); if (C.rusvet > 45) dert.push("rusvet");
  const hep = Object.keys(NIYET).filter(id => !NIYET[id].can || NIYET[id].can(g)), son = C.niyet && C.niyet.id;
  const out = dert.slice(0, 2), n = hep.length;
  for (let i = 0; i < n && out.length < 4; i++) { const id = hep[(g.y * 3 + i) % n]; if (!out.includes(id) && id !== son) out.push(id); }
  return out;
};
function niyetScene(g) {
  const C = g.court, sd = C.sadr && pasha(g, C.sadr) ? C.sadr : alivePashas(g)[0];
  const pick = id => g2 => { const k = g2.c.osm; g2.court.niyet = { id, y: g2.y, s: { gold: k.gold, n: ownedN(g2), nizam: g2.court.nizam, rusvet: g2.court.rusvet, disiplin: g2.court.disiplin, debt: g2.court.debt, pres: k.pres } }; return { text: NIYET[id].i + " " + NIYET[id].t() + _t(". Aralıkta hesabı görülecek.") }; };
  return { bg: "divan", t: _t("Yılın niyeti"), x: _t`${g.y} yılı başladı. Bu yıl neyi başaracaksın?`, who: sd ? [sd] : [], adv: sd ? [[sd, _t("Bir yıl kısa, padişahım. Tek bir işe yüklenin.")]] : [],
    ch: niyetSec(g).map(id => ({ t: NIYET[id].i + " " + NIYET[id].t(), fx: pick(id) })) };
}
function niyetMonth(g, R) {
  const C = g.court, N = C.niyet;
  if (g.m === 11 && N && N.y === g.y && !N.done) {
    N.done = 1;
    const ok = NIYET[N.id].ok(g, N.s);
    if (ok) { fx.pres(g, 6); C.nizam = clamp(C.nizam + 2, 0, 100); }
    else fx.pres(g, -3);
    const sd = C.sadr && pasha(g, C.sadr) ? C.sadr : null;
    R.events.push({ court: { bg: "divan", t: ok ? _t("Niyet tuttu") : _t("Niyet tutmadı"), x: NIYET[N.id].i + " " + NIYET[N.id].t(), who: sd ? [sd] : [], ex: sd ? { [sd]: ok ? "mutlu" : "endiseli" } : {},
      ch: [{ t: ok ? _t("👑 +6 · ⚖ +2") : _t("👑 −3"), main: true }] } });
  }
  if (g.m === 0 && (!N || N.y !== g.y) && alivePashas(g).length) R.events.push({ court: niyetScene(g) });
}
export function courtMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm") return;
  const now = monthIdx(g);
  niyetMonth(g, R);
  if (C.sehzade && !C.done.fic) { C.done.fic = 1; logEv(g, _t("Tarih senin elinde"), _t("Buraya kadar her şey gerçek tarihti. Bundan sonrası kurgu: savaşlar, barışlar, paşaların ve hükümdarların ömrü senin kararlarınla değişebilir."), "olay", ["osm"]); }
  // yeni yükselen paşalar
  for (const id in PASHAS) {
    const P = C.p[id];
    if (!P.up && now >= mi(PASHAS[id].from, 1)) { P.up = true; logEv(g, PASHAS[id].short + _t(" yükseliyor"), PASHAS[id].name + ": " + PASHAS[id].bio, "olay", ["osm"]); }
  }
  // savaş sonuçları: paşalar deneyim kazanır ya da şehit düşer
  for (const b of R.battles) if (b.kind === "land" && b.gens) for (const side of ["A", "B"]) for (const gid of b.gens[side]) {
    const P = pasha(g, gid); if (!P || !PASHAS[gid] && gid !== "sultan") continue;
    const lost = b.win !== side;
    if (lost && gid === "sultan") { if (roll(0.08)) { fx.unrest(g, 0.06); R.events.push({ court: { bg: "sefer", t: _t("Padişah yaralandı!"), who: ["hekim"], x: _t("Bozgunda bir ok omzuna saplandı. Hekimler okun ucunu çıkardı; yaşıyorsun. Ama ordugâhta 'padişah öldü' dedikodusu bir gün boyunca dolaştı."), ch: [{ t: _t("Ayağa kalk"), main: true }] } }); } continue; }
    if (lost && roll(0.1)) { killPasha(g, R, gid, "şehit", PASHAS[gid].name + _t(" bozgunda, ordusunun geri çekilişini korurken şehit düştü.")); continue; }
    if (!lost && roll(0.3) && P.sevk < 10) { P.sevk++; fx.sad(g, gid, 3); }
  }
  for (const b of R.battles) if (b.kind === "land" && b.gens) { const side = b.gens.A.includes("sultan") ? "A" : b.gens.B.includes("sultan") ? "B" : null; if (side) { fx.allBond(g, { say: b.win === side ? 3 : -2 }); grow(g, "cesaret", b.win === side ? 0.8 : 0.3); grow(g, "binicilik", 0.3); } }
  // tarihî ölümler ve kurtarma şansı
  for (const id of alivePashas(g)) {
    const P = C.p[id];
    if (!C.done["r_" + id] && now === P.dieAt - 1 && !P.saved) {
      C.done["r_" + id] = 1;
      const sc = rescueScene(g, id);
      if (sc) { R.events.push({ court: { ...sc, rescue: id } }); continue; }
    }
    if (now >= P.dieAt) killPasha(g, R, id, P.cause);
  }
  // sadakat: düşük sadakat isyan ya da firar getirir
  for (const id of alivePashas(g)) {
    const P = C.p[id];
    if (g.c.osm.gold < 0) P.sad -= 0.6;
    P.sad += (PASHAS[id].sad - P.sad) * 0.01;
    if (P.guv != null) P.sad += ((P.guv * 0.35 + P.say * 0.3 + P.sev * 0.35) - P.sad) * 0.04;
    if (P.sad < 15) {
      const A = armyOfPasha(g, id);
      if (A && roll(0.06)) {
        A.o = "reb"; A.path = []; g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true);
        logEv(g, PASHAS[id].short + _t(" isyan etti"), PASHAS[id].name + _t(" ordusuyla birlikte isyan bayrağı açtı."), "savas", ["osm", "reb"]);
        R.events.push({ court: { bg: "sefer", t: PASHAS[id].short + _t(" isyan etti!"), who: [id], x: PASHAS[id].name + " " + PROV[A.p].name + _t(" civarında ordusuyla isyan bayrağı açtı: \"Padişahın etrafı hainlerle dolu!\" Ona fazla yüklendin; şimdi bedelini ödüyorsun."), ch: [{ t: _t("Asiyi bastır"), main: true }] } });
      } else if (!A && roll(0.02)) {
        P.alive = false; P.cause = "firar"; if (C.sadr === id) C.sadr = null; if (C.kaptan === id) C.kaptan = null;
        logEv(g, PASHAS[id].short + _t(" kaçtı"), PASHAS[id].name + _t(" bir gece İstanbul'dan kaçtı; Safevi sarayına sığındığı söyleniyor."), "olay", ["osm", "saf"]);
      }
    }
  }
  plotMonth(g, R);
  if (C.sehzade && C.traits) { grow(g, "siyasi", 0.04); if (sultanAge(g) >= 55) { grow(g, "kuvvet", -0.06); grow(g, "dayaniklilik", -0.04); } }
  if (lastBreath(g, R)) return;
  // boş makamlar
  if (C.nextKaptan && !pasha(g, C.kaptan) && pasha(g, C.nextKaptan)) { C.kaptan = C.nextKaptan; C.nextKaptan = null; }
  for (const off of ["sadr", "kaptan"]) if (!pasha(g, C[off]) && (C.done["vac_" + off] == null || now - C.done["vac_" + off] >= 3) && alivePashas(g).length > 1) { C.done["vac_" + off] = now; R.events.push({ court: appointScene(g, off) }); }
  // kardeş meselesi
  const M = C.murad;
  if (M) {
    if (M.st === "ilk") { M.st = "bekle"; R.events.push({ court: muradFirst(g) }); }
    else if ((M.st === "manisa" || M.st === "surgun") && roll(0.07)) {
      if (M.ten >= 3) muradRevolt(g, R);
      else { M.ten++; R.events.push({ court: muradTension(g) }); }
    } else if ((M.st === "isyan" && !g.armies.some(a => a.gen === "murad")) || M.st === "esir") { const was = M.st; M.st = "yakalandi"; R.events.push({ court: muradCaught(g, was) }); }
    else if (M.st === "kafes" && roll(0.008)) { M.st = "manisa"; M.ten = 2; R.events.push({ court: { bg: "gece", t: _t("Murad kaçtı!"), who: ["bostanci"], x: _t("Bekçiler uyurken Murad köşkten kaçtı; Üsküdar'dan bir kayıkla Anadolu'ya geçtiği söyleniyor. Manisa'ya gidiyor olmalı."), ch: [{ t: _t("Ara, bul!"), main: true }] } }); }
  }
  // devlet idaresi, hayat olayları
  idareMonth(g, R);
  if (C.collapsed) return;
  lifeEvents(g, R);
  // divan; divan olmayan ayda beklenmedik bir olay çıkabilir
  let met = false;
  if (now >= C.divanNext) {
    const A = pickAgenda(g);
    C.divanNext = now + 2 + Math.floor(rnd(0, 2));
    if (A) { R.events.push({ court: agendaScene(g, A) }); met = true; }
  }
  if (!met) maybeCrisis(g, R);
}

// ---------- seçimin uygulanması (courtui çağırır). Dönüş: { text, next, kill, revolt, crowned, gameover }
export function resolveChoice(g, scene, ch) {
  if (ch.cost) g.c.osm.gold -= scaledCost(g, ch.cost);
  const ok = ch.chance == null ? true : Math.random() < chanceOf(g, ch);
  let r = ch.fx ? ch.fx(g, ok) : "";
  if (ch.fx2) ch.fx2(g);
  if (typeof r === "string") r = { text: r };
  r = r || { text: "" };
  if (r.kill && scene.rescue) {
    const id = scene.rescue, P = g.court.p[id];
    const res = { events: [] }; killPasha(g, res, id, P.cause);
    r.text = (r.text ? r.text + "\n\n" : "") + (DEATH_TEXT[id] || "");
    r.dead = id;
  }
  r.ok = ok;
  return r;
}
export const chanceOf = (g, ch) => typeof ch.chance === "function" ? ch.chance(g) : ch.chance;
export const choiceLock = (g, ch, traitsOverride) => {
  if (!ch.need) return null;
  const [tr, v] = ch.need, have = traitsOverride ? Math.floor(traitsOverride[tr] || 0) : T(g, tr);
  return meets(have, v) ? null : needWord(TRAIT_TR[tr], v, have);
};
export const TRAIT_TR = { zeka: _t("Zekâ"), gozlem: _t("Gözlem"), sabir: _t("Sabır"), kuvvet: _t("Kuvvet"), dayaniklilik: _t("Dayanıklılık"), binicilik: _t("Binicilik"), cesaret: _t("Cesaret"), sosyal: _t("Sohbet becerisi"), ikna: _t("İkna"), siyasi: _t("Siyasi bilgi") };
export { pct as chancePct };
void COUNTRIES;

// ============================================================ devlet idaresi (0.12)
// Oyunun özü: çöküşe giden bir devleti kurtarabilir misin? Nizam her ay biraz aşınır; kararların onu tutar ya da yıkar.
const avgSat = C => SECTORS.reduce((t, s) => t + C.sat[s[0]], 0) / SECTORS.length;
export const nizamWord = v => v >= 75 ? _t("Sağlam") : v >= 55 ? _t("Ayakta") : v >= 38 ? _t("Sarsılıyor") : v >= 20 ? _t("Çöküşte") : _t("Yıkılmak üzere");
export function idareMonth(g, R) {
  const C = ensureCourt(g), k = g.c.osm, now = monthIdx(g);
  // vergi memnuniyeti: oran ve yapılar
  const bonus = { tarim: 0, ticaret: 0, zanaat: 0 };
  for (const p in C.bld) if (g.owner[p] === "osm") for (const b in C.bld[p]) { const f = BUILDING[b] && BUILDING[b].fx || {}; for (const key in bonus) if (f[key]) bonus[key] += f[key]; }
  const ib = C.imarB || {}; for (const key in bonus) bonus[key] += ib[key] || 0;   // imar.js: tarla, değirmen, dükkân
  for (const [id, , , def] of SECTORS) {
    let tgt = satTarget(C.tax[id], def) + (bonus[id] || 0) - (C.nizam < 35 ? 8 : 0);
    if (id === "tarim" && C.pol.timar === "iltizam") tgt -= 14;
    if (id === "cizye" && C.pol.devsirme === "agir") tgt -= 16;
    C.sat[id] = clamp(C.sat[id] + (clamp(tgt, 0, 100) - C.sat[id]) * 0.18, 0, 100);
  }
  const sat = avgSat(C);
  if (sat < 55) fx.unrest(g, (55 - sat) / 2600, 3);
  // çağın yükü: rüşvet artar, yeniçeri disiplini aşınır
  C.rusvet = clamp(C.rusvet + 0.22 - bldCount(g, "osm", "medrese") * 0.08 + (C.pol.timar === "iltizam" ? 0.15 : 0) + (C.pol.saray === "satafat" ? 0.12 : 0), 0, 100);
  C.disiplin = clamp(C.disiplin - 0.18 + bldCount(g, "osm", "kisla") * 0.03 + (C.pol.devsirme === "az" ? -0.12 : C.pol.devsirme === "agir" ? 0.1 : 0), 0, 100);
  // devşirme ve tımar düzeni
  if (g.m === 2) {   // her bahar devşirme
    const n = { az: 3000, olagan: 6000, agir: 10000 }[C.pol.devsirme];
    k.mp += n; if (C.pol.devsirme === "agir") fx.unrest(g, 0.02, 6);
  }
  if (C.pol.timar === "iltizam") k.mp = Math.max(0, k.mp - 600);
  if (C.pol.timar === "kul") fx.allSad(g, 0.05);
  // nizam
  const debtHeavy = C.debt > incomeBase(g, "osm") * 12;
  const d = -0.12 - Math.max(0, g.y - 1566) * 0.004 + (50 - C.rusvet) / 650 + (C.disiplin - 50) / 650 - k.unrest * 0.7 + (sat - 60) / 900
    + bldCount(g, "osm", "cami") * 0.012 + bldCount(g, "osm", "medrese") * 0.006
    - (debtHeavy ? 0.35 : 0) - (k.gold < 0 ? clamp(0.2 + -k.gold / (incomeBase(g, "osm") * 12), 0.2, 0.7) : 0) - (C.pol.saray === "satafat" ? 0.08 : C.pol.saray === "tasarruf" ? -0.04 : 0);
  C.nizam = clamp(C.nizam + d, 0, 100);
  // tarih: grafikler için
  C.hist.push({ i: now, gold: Math.round(k.gold), inc: Math.round(k.lastInc || income(g, "osm")), exp: Math.round(k.lastUp || upkeep(g, "osm")), nizam: Math.round(C.nizam), debt: Math.round(C.debt) });
  if (C.hist.length > 48) C.hist.shift();
  // eşik olayları
  if (C.nizam <= 0 && !C.collapsed) {
    C.collapsed = 1;
    R.events.push({ court: { bg: "gece", t: _t("Devlet çöktü"), who: ["yeniceri"], over: true, x: _t("Hazine boş, ocak azgın, Anadolu celalilerin elinde. Yeniçeriler kazan kaldırdı ve sarayı bastı. Şeyhülislam'ın fetvasıyla tahttan indirildin.\n\nTarih bu kez devletin çöküşünü seninle yazdı."), ch: [{ t: _t("Kaderi kabul et"), main: true }] } });
    return;
  }
  if (C.disiplin < 28 && roll(0.12)) R.events.push({ court: crisisScene(g, "zorbalik") });
  else if (C.sat.cizye < 28 && roll(0.1)) R.events.push({ court: crisisScene(g, "balkan") });
  else if (C.sat.tarim < 28 && roll(0.1)) R.events.push({ court: crisisScene(g, "celaliTax") });
  else if ((C.sat.ticaret < 28 || C.sat.zanaat < 28) && roll(0.1)) R.events.push({ court: crisisScene(g, "esnaf") });
}

// ---------- beklenmedik olaylar
const CRISES = ["yangin", "deprem", "kitlik", "kalpazan", "casus", "beylerbeyi", "haracGecik", "hazine"];
function crisisScene(g, id) {
  const C = g.court, sc = s => ({ bg: "divan", divan: true, ...s });
  if (id === "yangin") return sc({ bg: "gece", t: _t("İstanbul yanıyor"), who: ["yeniceri", "siyavus"], x: _t("Gece yarısı Cibali'de başlayan yangın poyrazla Unkapanı'na sıçradı. Binlerce ahşap ev, dükkanlar, bir cami… Yeniçeriler yangın söndürme işini yağmaya çevirdi diyorlar."),
    adv: [["siyavus", _t("Hazineden yardım edersek halk sizi unutmaz.")], ["yeniceri", _t("Askerim yangına girdi, padişahım! Bir iki çuval kayboldıysa…")]],
    ch: [
      { t: _t("Hazineden yeniden inşa et"), cost: 14, fx: g => { fx.unrest(g, -0.03); C.sat.ticaret = clamp(C.sat.ticaret + 8, 0, 100); C.nizam += 1.5; return _t("Kalfalar, kerestecilerin önünde kuyruk oldu. Bir yıl içinde mahalleler taş temellerle yeniden yükseldi."); } },
      { t: _t("Yağmacı yeniçerileri cezalandır"), need: ["cesaret", 25], fx: g => { C.disiplin = clamp(C.disiplin + 7, 0, 100); fx.mor(g, -0.05); return _t("Üç yeniçeri Atmeydanı'nda falakaya yatırıldı; ocak homurdandı ama düzen geldi."); } },
      { t: _t("Vakıflar ve esnaf halletsin"), fx: g => { fx.unrest(g, 0.04, 8); C.sat.ticaret = clamp(C.sat.ticaret - 10, 0, 100); return _t("Esnaf dükkanını kendi parasıyla kurmaya çalışıyor. Padişahı soran çok."); } },
    ] });
  if (id === "deprem") return sc({ bg: "gece", t: _t("Yer sarsıldı"), who: ["hekim"], x: _t("Sabaha karşı İstanbul ve Bursa sallandı. Surlarda yarıklar, yıkılan minareler, enkaz altında kalanlar…"),
    ch: [
      { t: _t("Surları ve camileri onart"), cost: 16, fx: g => { if (g.owner.istanbul === "osm") g.fort.istanbul = Math.max(g.fort.istanbul, 3); C.nizam += 1; fx.unrest(g, -0.02); return _t("Mimarbaşı'nın ekipleri aylarca çalıştı. Şehir yaralarını sardı."); } },
      { t: _t("Yalnızca imaretlerden çorba dağıt"), cost: 4, fx: g => { fx.unrest(g, 0.01); return _t("Açlar doyuruldu; ama yıkıklar yerinde duruyor."); } },
    ] });
  if (id === "kitlik") return sc({ t: _t("Anadolu'da kıtlık"), who: ["siyavus", "sinan"], x: _t("Kuraklık iki yıldır sürüyor. Konya ovasında buğday yok; İstanbul'da ekmeğin fiyatı iki katına çıktı. Fırıncılar narhı tutmuyor."),
    adv: [["siyavus", _t("Mısır'dan buğday getirelim, devlet ambarlarını açalım.")], ["sinan", _t("Narhı bozan fırıncıyı dükkanının önünde asarsanız fiyat düşer.")]],
    ch: [
      { t: _t("Ambarları aç, Mısır buğdayı getir"), cost: 12, fx: g => { C.sat.tarim = clamp(C.sat.tarim + 12, 0, 100); fx.unrest(g, -0.03); return _t("Kadırgalar İskenderiye'den buğday taşıyor. Ekmek ucuzladı."); } },
      { t: _t("Narhı zorla uygulat"), fx: g => { C.sat.ticaret = clamp(C.sat.ticaret - 12, 0, 100); C.rusvet = clamp(C.rusvet - 3, 0, 100); return _t("Muhtesibler fırınları denetliyor; birkaç fırıncı kulağından kapıya çivilendi. Fiyat düştü, esnaf küstü."); } },
      { t: _t("Öşrü bu yıl affet"), fx: g => { C.sat.tarim = clamp(C.sat.tarim + 20, 0, 100); g.c.osm.gold -= Math.round(incomeBase(g, "osm") * 1.5); return _t("Köylü bu yıl vergi vermeyecek. Hazine sarsıldı; ama köyler boşalmadı."); } },
    ] });
  if (id === "kalpazan") return sc({ bg: "gece", t: _t("Kalpazanlar"), who: ["bostanci"], x: _t("Çarşıda bakırı gümüşle kaplanmış sahte akçeler dolaşıyor. İzler darphanedeki bir kâtibe uzanıyor olabilir."),
    ch: [
      { t: _t("Kâtibi takip ettir"), chance: g => clamp(0.4 + T(g, "gozlem") / 150, 0.3, 0.92), fx: (g, ok) => { if (ok) { C.rusvet = clamp(C.rusvet - 6, 0, 100); fx.gold(g, 10); return _t("Kâtip, gece yarısı Galata'da bir kuyumcuyla yakalandı. Kalıplar ele geçirildi; çetenin malları hazineye kaldı."); } C.rusvet += 3; return _t("Kâtip izini kaybettirdi. Sahte akçe çoğalıyor."); } },
      { t: _t("Darphaneyi baştan yeniden düzenle"), need: ["zeka", 30], cost: 8, fx: g => { C.rusvet = clamp(C.rusvet - 8, 0, 100); C.sat.ticaret = clamp(C.sat.ticaret + 4, 0, 100); return _t("Yeni kalıplar, yeni mühürler, yeni kâtipler. Sahte akçe tanınır oldu."); } },
      { t: _t("Önemseme"), fx: g => { C.rusvet += 4; C.sat.ticaret = clamp(C.sat.ticaret - 6, 0, 100); return _t("Çarşıda kimse akçeye güvenmiyor; tüccar Venedik dukasıyla alışveriş etmeye başladı."); } },
    ] });
  if (id === "casus") return sc({ bg: "gece", t: _t("Bir casus"), who: ["bostanci", "elci"], x: _t("Bostancılar Galata'da, Venedik balyosunun adamlarından birini Tersane'nin planlarıyla yakaladı."),
    ch: [
      { t: _t("İdam ettir"), fx: g => { fx.rel(g, "ven", -15); fx.pres(g, 2); return _t("Casus Galata surlarından sarkıtıldı. Balyos protesto mektubu yazdı."); } },
      { t: _t("Fidye karşılığı geri ver"), fx: g => { fx.gold(g, 8); fx.rel(g, "ven", 5); return _t("Balyos ağır bir kese ödedi ve adamını aldı."); } },
      { t: _t("Onu kendi adamın yap"), need: ["siyasi", 35], fx: g => { fx.rel(g, "ven", -2); C.flags.casus = 1; g.c.osm.pres += 3; return _t("Casus artık iki efendiye hizmet ediyor. Venedik'in mektupları önce senin masana geliyor."); } },
    ] });
  if (id === "beylerbeyi") {
    const far = ["bagdat", "yemen", "basra", "habes", "lahsa", "cezayir", "trablusgarp"].filter(p => g.owner[p] === "osm");
    if (!far.length) return null;
    const p = far[Math.floor(Math.random() * far.length)];
    return sc({ t: PROV[p].name + _t(" beylerbeyi"), who: ["sinan", "siyavus"], x: PROV[p].name + _t(" beylerbeyi iki yıldır İstanbul'a irsaliye göndermiyor. Kendi adına sikke kestirdiği, yerel beylerle evlilik ittifakları kurduğu söyleniyor."),
      adv: [["sinan", _t("Bir ordu gönderin, başını getireyim.")], ["siyavus", _t("Uzak eyalet, pahalı sefer. Bir kese ve bir hil'at belki onu yola getirir.")]],
      ch: [
        { t: _t("Bahşiş ve hil'at gönder, gönlünü al"), cost: 10, chance: 0.75, fx: (g, ok) => { if (ok) { fx.gold(g, 6); C.rusvet += 1.5; return _t("Beylerbeyi hil'ati giydi, irsaliyeyi yolladı. Ama herkes, isyanın kârlı olduğunu öğrendi."); } revoltProv(g, p); return _t("Bahşişi aldı ama yine göndermedi. Ordusunu büyütüp isyan bayrağı açtı!"); } },
        { t: _t("Azlet, yerine sadık bir bey ata"), need: ["siyasi", 25], chance: 0.6, fx: (g, ok) => { if (ok) { C.nizam += 1.5; return _t("Azil fermanı okundu; beylerbeyi boyun eğip İstanbul'a döndü."); } revoltProv(g, p); return _t("Ferman okununca kılıcını çekti. ") + PROV[p].name + _t(" isyanda!"); } },
        { t: _t("Görmezden gel"), fx: g => { C.nizam -= 2; C.rusvet += 2; return _t("Uzak eyaletlerdeki beylerbeyleri birbirine bakıyor: 'Ödemesek ne olur?'"); } },
      ] });
  }
  if (id === "haracGecik") return sc({ t: _t("Habsburg harâcı gecikti"), who: ["sokollu", "sinan"], x: _t("Edirne Antlaşması'na göre Habsburg imparatoru her yıl otuz bin duka 'hediye' göndermeli. Bu yıl gelmedi. Elçi 'yol kötüydü' diyor."),
    adv: [["sinan", _t("Bir akın gönderin, yolun nasıl düzeldiğini görsünler.")], ["sokollu", _t("Elçiyi sıkıştırın; ama savaşa gerek yok.")]],
    ch: [
      { t: _t("Elçiyi Yedikule'ye kapat"), need: ["cesaret", 25], fx: g => { fx.gold(g, 12); fx.rel(g, "alm", -15); return _t("Elçi iki ay zindanda kaldı; para üçüncü ayda geldi."); } },
      { t: _t("Sabret, gelecek yıl iki katını iste"), need: ["sabir", 25], fx: g => { fx.gold(g, 16); return _t("Ertesi yıl kervan, iki yılın 'hediyesi'yle geldi."); } },
      { t: _t("Akıncıları sal"), fx: g => { fx.rel(g, "alm", -25); fx.gold(g, 6); C.disiplin = clamp(C.disiplin + 3, 0, 100); return _t("Akıncılar Steiermark'a girdi, ganimetle döndü. Viyana tetikte."); } },
    ] });
  if (id === "hazine") return sc({ t: _t("Hazineden zimmet"), who: ["siyavus"], x: _t("Defterdarlık kâtiplerinden biri yıllardır hazineden pay alıyormuş. Defterler yanlış; kim bilir başka kim karışmış."),
    adv: [["siyavus", _t("Bir kâtibi asarsınız, ama işin içinde bir vezir de olabilir.")]],
    ch: [
      { t: _t("Derin soruşturma aç"), need: ["siyasi", 30], cost: 5, fx: g => { C.rusvet = clamp(C.rusvet - 10, 0, 100); fx.gold(g, 14); fx.allSad(g, -3); return _t("Soruşturma iki vezirin kethüdasına kadar uzandı. Paralar hazineye döndü; paşalar tedirgin."); } },
      { t: _t("Kâtibi cezalandır, kapat"), fx: g => { C.rusvet = clamp(C.rusvet - 3, 0, 100); return _t("Kâtip sürgüne gitti. Asıl kim aldı, bilinmiyor."); } },
    ] });
  if (id === "zorbalik") return sc({ t: _t("Yeniçeri zorbalığı"), who: ["yeniceri"], x: _t("Disiplini bozulan yeniçeriler çarşıda esnafı haraca bağlıyor, kahvehanelerde 'padişahı biz tahta çıkardık' diye bağırıyor."),
    ch: [
      { t: _t("Ağayı azlet, elebaşlarını cezalandır"), need: ["cesaret", 30], chance: g => clamp(0.55 + T(g, "cesaret") / 200, 0.4, 0.9), fx: (g, ok) => { if (ok) { C.disiplin = clamp(C.disiplin + 15, 0, 100); C.sat.ticaret = clamp(C.sat.ticaret + 6, 0, 100); return _t("Yeni ağa ocağı sıkı tuttu. Çarşı nefes aldı."); } fx.unrest(g, 0.08); C.disiplin -= 5; return _t("Kazanlar kalktı! Ocak yeni ağayı kabul etmedi. Sonunda geri adım attın."); } },
      { t: _t("Bahşişle yatıştır"), cost: 12, fx: g => { C.disiplin = clamp(C.disiplin + 4, 0, 100); C.rusvet += 2; return _t("Keseler dağıtıldı. Bir süre sessizlik. Ama ocak, bağırınca para geldiğini öğrendi."); } },
      { t: _t("Kışla ve talimle düzelt"), cost: 8, fx: g => { C.disiplin = clamp(C.disiplin + 8, 0, 100); return _t("Yeniçeriler sabahları talim meydanında. Akşamları yorgunluktan kimse çarşıya inmiyor."); } },
    ] });
  if (id === "balkan") return sc({ t: _t("Balkan köylerinde huzursuzluk"), who: ["sokollu", "sinan"], x: _t("Ağır cizye ve devşirme yüzünden Hersek ve Bosna köylerinde dağa çıkanlar var. Venedik bu haydutlara silah satıyor."),
    ch: [
      { t: _t("Cizyeyi indir"), fx: g => { C.tax.cizye = Math.max(2, C.tax.cizye - 2); C.sat.cizye = clamp(C.sat.cizye + 12, 0, 100); return _t("Cizye iki puan indirildi. Köylere ferman okundu."); } },
      { t: _t("Asker gönder"), fx: g => { fx.unrest(g, -0.02); C.sat.cizye = clamp(C.sat.cizye - 6, 0, 100); return _t("Dağlar tarandı. Haydutlar dağıldı; nefret kaldı."); } },
    ] });
  if (id === "celaliTax") return sc({ t: _t("Köyler boşalıyor"), who: ["siyavus"], x: _t("Ağır öşür yüzünden köylüler topraklarını bırakıp şehirlere ya da celali çetelerine kaçıyor."), ch: [
    { t: _t("Öşrü indir"), fx: g => { C.tax.tarim = Math.max(5, C.tax.tarim - 2); C.sat.tarim = clamp(C.sat.tarim + 10, 0, 100); return _t("Öşür indirildi. Köylü tarlasına dönüyor."); } },
    { t: _t("Kaçan köylüyü geri getirt"), fx: g => { fx.unrest(g, 0.04); return _t("Subaşılar köylüleri zorla toprağa bağladı. Celali saflarına katılan arttı."); } },
  ] });
  if (id === "esnaf") return sc({ t: _t("Loncalar ayakta"), who: ["siyavus"], x: _t("Ağır bac ve ihtisab vergisine kızan esnaf dükkanlarını kapattı. Çarşı sessiz."), ch: [
    { t: _t("Vergiyi indir"), fx: g => { C.tax.ticaret = Math.max(1, C.tax.ticaret - 1); C.tax.zanaat = Math.max(1, C.tax.zanaat - 1); C.sat.ticaret += 12; C.sat.zanaat += 12; return _t("Kepenkler açıldı."); } },
    { t: _t("Lonca kethüdalarını kazan (bahşiş)"), cost: 6, fx: g => { C.sat.ticaret += 8; C.sat.zanaat += 8; C.rusvet += 1.5; return _t("Kethüdalar keseyi aldı, esnafı ikna etti."); } },
  ] });
  return null;
}
function revoltProv(g, p) {
  g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true);
  g.owner[p] = "reb"; g.rebFrom = g.rebFrom || {}; g.rebFrom[p] = "osm";
  addArmy(g, "reb", p, 9000, { mor: 0.8 });
  logEv(g, PROV[p].name + " isyanda", PROV[p].name + _t(" beylerbeyi İstanbul'a baş kaldırdı."), "savas", ["osm", "reb"]);
}
// Tarihi belli olaylar: o ayda kesin gelir
export const TIMED = [];
export function maybeCrisis(g, R) {
  const C = g.court; if (!C || C.collapsed) return;
  const now = monthIdx(g);
  const T0 = TIMED.find(x => { const d = (g.y - x.y) * 12 + g.m - x.m; return d >= 0 && d < 5 && !C.done["tm_" + x.id]; });
  if (T0) { C.done["tm_" + T0.id] = now; R.events.push({ court: T0.sc(g) }); return; }
  if (C.crisisNext && now < C.crisisNext) return;
  if (!roll(0.13 + Math.max(0, 50 - C.nizam) / 400)) return;
  const ebn = C.kn && C.kn.law && C.kn.law.ebniye != null;   // ebniye nizamı yangın ve depremi seyrekleştirir (1.03)
  const pool = CRISES.filter(id => (C.done["cr_" + id] == null || now - C.done["cr_" + id] > 30) && !(ebn && (id === "yangin" || id === "deprem") && roll(0.6)));
  if (!pool.length) return;
  const id = pool[Math.floor(Math.random() * pool.length)];
  const sc = crisisScene(g, id); if (!sc) return;
  C.done["cr_" + id] = now; C.crisisNext = now + 2;
  R.events.push({ court: sc });
}

// ---------- padişahın eylemleri (panelden)
export function bribe(g, id) {
  const P = g.court.p[id], cost = scaledCost(g, 10);
  if (!P || !P.alive) return _t("Paşa bulunamadı.");
  if (g.c.osm.gold < cost) return _t("Hazine yetmiyor (") + cost + _t(" bin altın).");
  g.c.osm.gold -= cost; P.sad = clamp(P.sad + 14 - (P.bribed || 0) * 3, 0, 100); P.bribed = (P.bribed || 0) + 1; fx.bond(g, id, { sev: 5, say: -1 });
  g.court.rusvet = clamp(g.court.rusvet + 1.2, 0, 100);
  return null;
}
export function inspect(g) {
  const C = g.court, now = monthIdx(g);
  if (C.lastInspect === now) return { err: _t("Muhtesib bu ay zaten çarşıyı dolaştı.") };
  const cost = scaledCost(g, 2); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
  g.c.osm.gold -= cost; C.lastInspect = now;
  const found = Math.round(rnd(1, 4) + C.rusvet / 12), fine = scaledCost(g, found * 0.8);
  g.c.osm.gold += fine; C.rusvet = clamp(C.rusvet - 2.5, 0, 100); C.sat.ticaret = clamp(C.sat.ticaret - 2, 0, 100);
  C.report = { i: now, text: _t("Muhtesib ") + (8 + found * 3) + _t(" dükkanı denetledi: ") + found + _t(" esnaf eksik tartıdan, ") + Math.max(0, found - 2) + _t(" fırıncı narhı bozmaktan cezalandırıldı. Hazineye ") + fine + _t(" bin altın ceza girdi.") };
  return { text: C.report.text };
}
export function borrow(g) {
  const C = g.court, chunk = Math.round(incomeBase(g, "osm") * 3), max = incomeBase(g, "osm") * 18;
  if (C.hz && C.hz.sarBan && monthIdx(g) < C.hz.sarBan) return _t("Galata sarrafları müsadereden beri padişaha borç vermiyor.");   // 1.06
  if (C.debt + chunk > max) return _t("Galata sarrafları daha fazla borç vermiyor.");
  C.debt += chunk; g.c.osm.gold += chunk; C.nizam -= 0.5;
  return null;
}
export function repay(g) {
  const C = g.court, amt = Math.min(C.debt, Math.round(incomeBase(g, "osm") * 3), Math.max(0, Math.floor(g.c.osm.gold)));
  if (amt <= 0) return _t("Ödenecek borç ya da para yok.");
  C.debt -= amt; g.c.osm.gold -= amt; return null;
}
export const buildCost = (g, id) => scaledCost(g, BUILDING[id].cost);
export function build(g, p, id) {
  const C = g.court, B = BUILDING[id]; if (!B) return "?";
  if (g.owner[p] !== "osm") return _t("Burası senin toprağın değil.");
  if ((C.bld[p] || {})[id]) return _t("Burada zaten var.");
  if (B.port && !hooksR.isPort(p)) return _t("Tersane için liman gerekir.");
  if (g.siege[p]) return _t("Kuşatma altında imar olmaz.");
  const cost = buildCost(g, id); if (g.c.osm.gold < cost) return _t("Hazine yetmiyor (") + cost + _t(" bin altın).");
  g.c.osm.gold -= cost; (C.bld[p] = C.bld[p] || {})[id] = 1;
  if (B.fx.pres) fx.pres(g, B.fx.pres * 20);
  logEv(g, PROV[p].name + ": " + B.name, PROV[p].name + "'da " + B.name.toLowerCase() + _t(" yaptırıldı."), "olay", ["osm"]);
  return null;
}
export const techCost = (g, id) => { const T0 = TECH[id], lv = g.court.tech[id] || 0; return lv >= T0.max ? 0 : Math.round(scaledCost(g, T0.cost[lv]) * (g.court.rasatMul || 1)); };
export function techLock(g, id) {
  const T0 = TECH[id], lv = g.court.tech[id] || 0;
  if (lv >= T0.max) return _t("En üst seviyede.");
  if (T0.need && !bldCount(g, "osm", T0.need)) return BUILDING[T0.need].name + _t(" gerekir.");
  if (g.y < TECH_YEAR[id][lv]) return TECH_YEAR[id][lv] + _t(" yılından önce bu bilgi yok.");
  return null;
}
export function upgradeTech(g, id) {
  const lock = techLock(g, id); if (lock) return lock;
  const cost = techCost(g, id); if (g.c.osm.gold < cost) return _t("Hazine yetmiyor (") + cost + _t(" bin altın).");
  g.c.osm.gold -= cost; g.court.tech[id] = (g.court.tech[id] || 0) + 1;
  logEv(g, TECH[id].levels[g.court.tech[id] - 1], TECH[id].name + _t(" geliştirildi: ") + TECH[id].levels[g.court.tech[id] - 1] + ".", "olay", ["osm"]);
  return null;
}
export function trainFleet(g, f) {
  if (!f || f.path) return _t("Donanma limanda olmalı.");
  if (!(g.court.bld[f.p] || {}).tersane) return _t("Talim için limanda tersane gerekir.");
  if ((f.xp || 0) >= 1) return _t("Bu donanma en iyi hâlinde.");
  const cost = scaledCost(g, f.n / 40); if (g.c.osm.gold < cost) return _t("Hazine yetmiyor (") + cost + _t(" bin altın).");
  g.c.osm.gold -= cost; f.xp = Math.min(1, (f.xp || 0) + 0.25); f.mor = Math.min(1, f.mor + 0.1); return null;
}
// Kuşatılan kalenin dizdarına rüşvet: kapıları açtırmak
export function bribeGarrison(g, p) {
  const s = g.siege[p]; if (!s || s.by !== "osm") return { err: _t("Önce kaleyi kuşatmalısın.") };
  if (s.bribed) return { err: _t("Dizdar artık rüşvet kabul etmiyor.") };
  const cost = scaledCost(g, 4 + g.fort[p] * 3); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor (") + cost + _t(" bin altın).") };
  g.c.osm.gold -= cost; s.bribed = 1;
  const ok = roll(clamp(0.55 - g.fort[p] * 0.08 + T(g, "siyasi") / 300, 0.15, 0.85));
  if (ok) { s.prog = Math.max(s.prog, 0.97); return { text: _t("Dizdar keseyi aldı. Bu gece bir kapı açık kalacak.") }; }
  return { text: _t("Dizdar keseyi aldı ama kapıyı açmadı. Paran gitti.") };
}
export function setPolicy(g, key, v) { g.court.pol[key] = v; }
export const POLICIES = {
  devsirme: { name: _t("Devşirme"), opts: [["az", _t("Az topla"), _t("Balkanlar rahatlar; ocağın disiplini zayıflar, asker az gelir.")], ["olagan", _t("Olağan"), _t("Kanun neyse o: her bahar altı bin genç.")], ["agir", _t("Ağır topla"), _t("On bin genç: ocak güçlenir, ama cizye ödeyen köyler kızar.")]] },
  timar: { name: _t("Tımar düzeni"), opts: [["sipahi", _t("Sipahiye tımar"), _t("Kanuni düzen: toprak sipahinin, sipahi seferde. Asker kaynağı sağlam.")], ["iltizam", _t("İltizama ver"), _t("Vergi toplama işi müzayedeye. Hazine dolar; köylü ezilir, sipahi azalır, rüşvet artar.")], ["kul", _t("Saray kullarına dağıt"), _t("Paşalar memnun; ama tımarlar saray adamlarının çiftliğine döner.")]] },
  saray: { name: _t("Saray masrafı"), opts: [["tasarruf", _t("Tasarruf"), _t("Mutfak, ahır, hediyeler yarıya. Nizam biraz güçlenir; şanın biraz azalır.")], ["olagan", _t("Olağan"), _t("Bir padişah sarayının olağan hâli.")], ["satafat", _t("Şatafat"), _t("Düğünler, şenlikler, hil'atler. Şan artar, hazine ve nizam erir.")]] },
};

// ---------- padişahın izdivacı (şehzade yolu)
function marriageScene(g) {
  const C = g.court;
  return { bg: "divan", t: _t("Padişahın izdivacı"), who: ["valide", "sokollu"], x: _t("Valide Sultan bir akşam seni çağırdı: \"Oğlum, devletin bir varise ihtiyacı var. Saray senin evlenmeni bekliyor.\" Önünde dört ihtimal var; her biri başka bir kapı açar."),
    adv: [["valide", _t("Kalbinin sesini dinle; ama devletin sesini de.")], ["sokollu", _t("Evlilik bir antlaşmadır, padişahım. Kimi seçerseniz o devlet sizin olur.")]],
    ch: [
      { t: _t("Raziye: haremin en zeki cariyesi"), fx: g => { C.flags.es = "safiye"; C.flags.esT = monthIdx(g); fx.rel(g, "ven", 10); C.rusvet += 2; return _t("Arnavut asıllı Raziye, keskin zekâsıyla saray entrikalarının ortasında yerini aldı. Venedik balyosu ona hediyeler göndermeye başladı bile."); } },
      { t: _t("Kırım hanının kızı"), fx: g => { C.flags.es = "kirim"; C.flags.esT = monthIdx(g); fx.rel(g, "kir", 40); if (g.c.kir.alive && !g.c.osm.allies.includes("kir")) ally(g, "osm", "kir"); return _t("Bahçesaray'dan gelin alayı geldi. Giray hanedanı artık senin akraban; Tatar atlıları emrinde."); } },
      { t: _t("Sokollu'nun torunu"), fx: g => { C.flags.es = "sokollu"; C.flags.esT = monthIdx(g); fx.sad(g, "sokollu", 20); fx.allSad(g, -4, "sokollu"); return _t("Enişten Sokollu artık kayınbaban. Divan'da sözü daha da ağır; diğer paşalar kıskanç."); } },
      { t: _t("Safevi şahının kızı: barış için"), need: ["siyasi", 35], fx: g => { C.flags.es = "safevi"; C.flags.esT = monthIdx(g); fx.rel(g, "saf", 50); if (atWar(g, "osm", "saf")) makePeace(g, "osm", "saf"); fx.unrest(g, 0.03); return _t("Kazvin'den gelin geldi. Sünni ulema homurdanıyor; ama doğu sınırında tüfekler sustu."); } },
    ] };
}
function heirScene(g) {
  const C = g.court;
  return { bg: "divan", t: _t("Bir şehzade doğdu"), who: ["valide", "hekim"], x: _t("Haremden müjde geldi: bir oğlun oldu! Toplar atıldı, şehir donatıldı. Adını sen koyacaksın.\n\nArtık soyun sürüyor; taht boş kalmayacak."),
    ch: [_t("Mehmed"), _t("Ahmed"), _t("Mustafa"), _t("Selim")].map(n => ({ t: _t`Adı ${n} olsun`, fx: g => { const C = g.court; C.flags.veliaht = n; C.nizam += 3; fx.pres(g, 4); return _t`Şehzade ${n} beşikte. Saray şenlik içinde.`; } })) };
}
export function lifeEvents(g, R) {
  const C = g.court, now = monthIdx(g);
  if (C.sehzade && !C.flags.es && g.y >= 1575 && g.m >= 4 && !C.done.marriage) { C.done.marriage = now; R.events.push({ court: marriageScene(g) }); return; }
  if (C.flags.es && !C.flags.veliaht && now - C.flags.esT >= 14 && roll(0.12)) { R.events.push({ court: heirScene(g) }); C.flags.veliaht = "?"; }
}

// ---------- padişahın canı (0.17): suikast tertibi, has odabaşı, yeniçeri talimi
// Sadakati düşük paşalar, gevşek ocak ve bozuk nizam tertibi büyütür. Sadık bir has odabaşı önceden haber verir ve korur.
const hasOK = C => C.has && C.has.alive;
export const plotSuspect = g => { return alivePashas(g).sort((a, b) => g.court.p[a].sad - g.court.p[b].sad)[0]; };
function plotMonth(g, R) {
  const C = g.court;
  if (C.guard > 0) C.guard--;
  if (hasOK(C)) C.has.sad = clamp(C.has.sad - 0.25 + (g.c.osm.gold < 0 ? -0.5 : 0), 0, 100);
  const low = alivePashas(g).filter(id => C.p[id].sad < 35).length;
  C.plot = clamp(C.plot + low * 1.6 + (C.disiplin < 35 ? 1.5 : 0) + (C.nizam < 30 ? 1 : 0) - (C.guard > 0 ? 3 : 0) - 1.2, 0, 100);
  if (C.plot < 30 || C.done.plotT != null && monthIdx(g) - C.done.plotT < 8) return;
  if (!roll((C.plot - 25) / 160)) return;
  C.done.plotT = monthIdx(g);
  const sus = plotSuspect(g); if (!sus) return;
  if (hasOK(C) && !C.warned && roll(C.has.sad / 110)) { C.warned = sus; R.events.push({ court: warnScene(g, sus) }); return; }
  R.events.push({ court: attackScene(g, sus) });
}
function warnScene(g, sus) {
  const C = g.court, H = C.has, nm = PASHAS[sus].short;
  return { bg: "gece", t: _t("Has odadan bir fısıltı"), who: ["hasoda", sus], x: _t`Gece yarısı ${H.name} kapını çaldı. Elinde mühürlü bir mektup vardı: ${nm} adına çalışan adamlar saray muhafızlarıyla gizlice görüşüyor. "Bir şey hazırlanıyor, padişahım. Henüz kanıt yok; ama kokusunu alıyorum."`,
    adv: [["hasoda", _t("Muhafızı ikiye katlayalım. Ben de kapının önünde yatarım.")]],
    ch: [
      { t: _t`${nm} siyaseten katledilsin`, need: ["cesaret", 25], fx: g => { execute(g, sus); C.plot = Math.max(0, C.plot - 35); C.warned = 0; return _t`${nm} sabaha karşı Yedikule'de boğduruldu. Tertip başsız kaldı; ama öteki paşalar sana artık korkuyla bakıyor.`; } },
      { t: _t`Kese gönder, ${nm} gönlü alınsın`, cost: 18, fx: g => { fx.sad(g, sus, 18); fx.bond(g, sus, { sev: 8, guv: 6 }); C.plot = Math.max(0, C.plot - 20); C.rusvet = clamp(C.rusvet + 2, 0, 100); C.warned = 0; return _t`${nm} keseyi ve hil'ati aldı, ertesi gün divanda elini öptü. Tertip dağıldı mı, yoksa sadece ertelendi mi? Bilmiyorsun.`; } },
      { t: _t("Muhafızı ikiye katla (altı ay)"), cost: 8, fx: g => { C.guard = 6; C.plot = Math.max(0, C.plot - 10); fx.bond(g, sus, { guv: -5 }); return _t("Bostancılar gece nöbetini ikiye katladı. Has odanın kapısında artık dört kişi bekliyor."); } },
      { t: _t("Önemseme, fısıltıdır"), fx: g => { H.sad = clamp(H.sad - 6, 0, 100); return _t`${H.name} başını eğdi ve çıktı. Uyarısını dinlemediğin için kırıldı.`; } },
    ] };
}
function attackScene(g, sus) {
  const C = g.court, H = C.has, nm = PASHAS[sus].short, hasP = hasOK(C) ? clamp(0.25 + H.sad / 160 + (C.guard > 0 ? 0.2 : 0), 0.1, 0.95) : 0;
  const after = () => afterScene(g, sus);
  const hurt = (txt) => {
    if (roll(0.35)) return { gameover: true, died: true, text: txt + _t("\n\nYara derindi. Hekimler üç gün uğraştı; dördüncü gün saray kapıları siyaha büründü. Padişah öldü.") };
    fx.unrest(g, 0.05); C.nizam = clamp(C.nizam - 4, 0, 100); C.hurt = monthIdx(g);
    return { text: txt + _t("\n\nYaralandın ama yaşıyorsun. Hekimbaşı yaranı dikti; bir ay yataktan kalkamayacaksın."), next: after() };
  };
  const ch = [
    { t: _t("Kılıcını çek, dövüş"), need: ["cesaret", 20], chance: g => clamp(0.35 + T(g, "cesaret") / 250 + T(g, "kuvvet") / 300, 0.2, 0.85), fx: (g, ok) => { if (ok) { fx.pres(g, 6); fx.allBond(g, { say: 5 }); return { text: _t("İki adamı kendi elinle yere serdin; üçüncüsü kaçtı. Sabah bütün İstanbul padişahın kılıcını konuşuyordu."), next: after() }; } return hurt(_t("Birini yaraladın, ama öteki hançerini böğrüne sapladı.")); } },
    { t: _t("Gizli geçitten kaç"), chance: g => clamp(0.4 + T(g, "gozlem") / 220, 0.25, 0.85), fx: (g, ok) => { if (ok) return { text: _t("Duvardaki dolabın ardındaki dar geçitten Harem'e indin. Katiller boş bir odada kaldı; bostancılar onları sabaha kadar yakaladı."), next: after() }; return hurt(_t("Geçidin kapısı sıkışmıştı. Yetiştiler.")); } },
  ];
  if (hasOK(C)) ch.unshift({ t: _t`${H.name}'ya seslen`, chance: hasP, main: true, fx: (g, ok) => {
    if (ok) {
      if (roll(0.3)) { H.alive = false; logEv(g, _t("Has odabaşı şehit"), _t`${H.name} padişahı korurken hançer yarasından öldü.`, "hukumdar", ["osm"]); return { text: _t`${H.name} kapıyı tuttu. Üç katili durdurdu; dördüncüsünün hançeri göğsüne girdi. Kollarında can verirken "Padişahım sağ ya, gerisi önemli değil" dedi.`, next: after() }; }
      H.sad = clamp(H.sad + 8, 0, 100); return { text: _t`${H.name} perdenin ardından fırladı; bağırışına bostancılar koştu. Katiller yakalandı. Has odabaşın yine uyumamıştı.`, next: after() };
    }
    return hurt(_t`${H.name} geç kaldı; katillerden biri sana ulaştı.`); } });
  return { bg: "gece", t: _t("Suikast!"), who: hasOK(C) ? ["hasoda"] : ["bostanci"], x: _t("Gece, has odanın kapısı yavaşça açıldı. Kandilin ışığında üç gölge, ellerinde hançer. Saniyeler var."), ch };
}
function afterScene(g, sus) {
  const C = g.court, nm = PASHAS[sus].short; C.plot = 0; C.warned = 0;
  return { bg: "divan", t: _t("Tertibin ardından"), who: ["bostanci", sus], x: _t`Yakalanan katil sorguda konuştu. Tertibin başında ${nm} var. Divan seni bekliyor.`,
    ch: [
      { t: _t`${nm} idam edilsin`, main: true, fx: g => { execute(g, sus); fx.pres(g, 3); return _t`${nm} Atmeydanı'nda idam edildi. Kimse bir daha kolay kolay has odanın kapısına yaklaşmayacak.`; } },
      { t: _t`${nm} sürgüne gönderilsin`, fx: g => { const P = C.p[sus]; P.alive = false; P.cause = "sürgün"; if (C.sadr === sus) C.sadr = null; if (C.kaptan === sus) C.kaptan = null; for (const a of g.armies) if (a.gen === sus) a.gen = null; logEv(g, _t`${nm} sürgünde`, _t`${PASHAS[sus].name} Rodos'a sürüldü.`, "hukumdar", ["osm"]); return _t`${nm} bir kadırgayla Rodos'a gönderildi. Hayatını bağışladın; bu bazılarına merhamet, bazılarına zayıflık gibi geldi.`; } },
      { t: _t("Bağışla, kanıt zayıf"), need: ["sabir", 25], fx: g => { fx.sad(g, sus, 30); fx.bond(g, sus, { sev: 20, guv: 10 }); fx.allBond(g, { say: -4, sev: 4 }); return _t`${nm} ayaklarına kapandı. "Bu iyiliği unutmayacağım." Belki unutmaz. Belki de.`; } },
    ] };
}
export function hasIhsan(g) {
  const C = g.court, cost = scaledCost(g, 4);
  if (!hasOK(C)) return _t("Has odabaşı yok.");
  if (g.c.osm.gold < cost) return _t("Hazine yetmiyor.");
  g.c.osm.gold -= cost; C.has.sad = clamp(C.has.sad + 10 - (C.has.ih || 0), 0, 100); C.has.ih = Math.min(6, (C.has.ih || 0) + 1);
  return null;
}
export function newHas(g) { const C = g.court; C.has = { name: [_t("Bayram Ağa"), _t("Hasan Ağa"), _t("Ali Ağa")][Math.floor(rnd(0, 3))], sad: 55, alive: true }; }
export const drillCost = g => scaledCost(g, 6);
export function drill(g) {
  const C = g.court, cost = drillCost(g), now = monthIdx(g);
  if (C.done.drill != null && now - C.done.drill < 2) return _t("Ocak bu ay zaten talimde. İki ayda bir yapılabilir.");
  if (g.c.osm.gold < cost) return _t("Hazine yetmiyor.");
  g.c.osm.gold -= cost; C.done.drill = now;
  C.disiplin = clamp(C.disiplin + 6 + rnd(0, 3), 0, 100); fx.mor(g, 0.05);
  return null;
}

// ---------- ömür (0.17): padişah yaşlanır, hastalanır, ölür. Ortalama yetmiş civarı.
export const sultanAge = g => g.y - (g.c.osm.ruler[1] || 1550);
// Saltanat gerçek oyun aylarıyla sayılır: cülus (Aralık 1574) ile bugün arası.
export const CULUS = 1574 * 12 + 11;
export const REIGN_END = 1622 * 12 + 11;   // Aralık 1622: tarihin sayfası burada kapanır; padişah yaşasa da saltanat biter
export const reignMonths = g => Math.max(0, monthIdx(g) - (g.court && g.court.culus != null ? g.court.culus : CULUS));
export function reignStr(g) {
  const n = reignMonths(g), y = Math.floor(n / 12), m = n % 12;
  return y && m ? _t`${y} yıl ${m} ay` : y ? _t`${y} yıl` : _t`${m} ay`;
}
export const reignYear = g => Math.floor(reignMonths(g) / 12) + 1;
function lastBreath(g, R) {
  const C = g.court; if (!C.sehzade || C.dead) return false;
  const a = sultanAge(g), hurt = C.hurt != null && monthIdx(g) - C.hurt < 24 ? 1.6 : 1;
  if (monthIdx(g) >= REIGN_END) return lastPage(g, R);
  if (a < 56) return false;
  const h = 0.002 * Math.pow(1.25, a - 60) * hurt * (C.plot > 45 ? 1.5 : 1);
  if (a === 64 && !C.done.ill && roll(0.08)) { C.done.ill = 1; R.events.push({ court: { bg: "gece", t: _t("Nikris"), who: ["hekim"], x: _t("Ayakların şişti, geceleri ağrıdan uyuyamıyorsun. Hekimbaşı başını sallıyor: \"Yaş, padişahım. Az et, çok su ve biraz dinlenme.\""), ch: [{ t: _t("Söz dinle, perhiz et"), main: true, fx: g => { g.court.perhiz = 1; return _t("Perhize başladın. Ağrılar biraz hafifledi."); } }, { t: _t("Boş ver, sofradan kalkmam"), fx: () => _t("Ziyafetler sürdü. Hekimbaşı bir şey demedi; ama yüzü her şeyi söylüyordu.") }] } }); return false; }
  if (!roll(h * (C.perhiz ? 0.8 : 1))) return false;
  C.dead = 1;
  const poison = C.plot > 45 && roll(0.5);
  const x = poison ? _t("Akşam yemeğinden sonra midene bir ateş düştü. Hekimbaşı yüzünü buruşturdu, tası kokladı ve sustu. Gece boyunca has odada mumlar yandı.")
    : _t("Bir sabah yataktan kalkamadın. Göğsünde bir ağırlık, nefesin kısa. Hekimler günlerce başında bekledi; şerbetler, macunlar, dualar…");
  R.events.push({ court: { bg: "gece", t: _t("Son nefes"), who: ["hekim", "valide"].slice(0, 1), x: x + _t`\n\n${a} yaşındasın. Saltanatın ${reignStr(g)} sürdü.` + (poison ? "" : _t("\n\nKâtip yatağın başında, kalemi mürekkepte. Son bir söz söyleyecek gücün var.")),
    ch: poison ? [{ t: _t("Gözlerini kapa"), main: true, fx: g => (g.court.zehir = 1, { gameover: true, died: true, text: _t("Padişah zehirlenerek öldü. Kimin yaptığı hiçbir zaman bilinmedi.") }) }] : vasiyetCh(g) } });
  return true;
}
// Tarihin sayfası kapanır: padişah oyunun son gününe dek yaşadıysa yaşlılıkla, döşeğinde ölür (vasiyet yine sorulur)
function lastPage(g, R) {
  const C = g.court; C.dead = 1; C.fullReign = 1;
  R.events.push({ court: { bg: "gece", t: _t("Uzun bir saltanatın sonu"), who: ["hekim"],
    x: _t`Kış geldi. ${sultanAge(g)} yaşındasın; ${reignStr(g)} boyunca tahtta oturdun. Saraydakilerin çoğu senden önceki padişahı hiç görmedi. Bir akşam yemekten sonra yorgun düştün; hekimbaşı bu kez ilaç önermedi, yalnızca yanında oturdu.\n\nKâtip yatağın başında, kalemi mürekkepte. Son bir söz söyleyecek gücün var.`,
    ch: vasiyetCh(g) } });
  return true;
}
// Vasiyet: hastalıkla gelen ölümde son bir söz. Seçim son söze yazılır.
function vasiyetCh(g) {
  const C = g.court, H = C.harem, sons = H && H.kids ? H.kids.filter(k => k.alive && k.g === "e") : [];
  const v = C.flags.veliaht && C.flags.veliaht !== "?" ? C.flags.veliaht : null;
  const die = (id, x) => () => { C.vasiyet = id; return { gameover: true, died: true, text: x + "\n\n" + _t("Padişah, kısa bir hastalığın ardından vefat etti. Cenaze namazında Süleymaniye avlusu doldu taştı.") }; };
  const ch = [];
  if (v) ch.push({ t: _t("Veliahta öğütlerini yazdır"), main: true, fx: die("ogut", _t`Kâtip titreyen ellerle yazdı: "Oğlum ${v}: adaleti elden bırakma, ulufeyi geciktirme, kimsenin malına el uzatma." Mektup mühürlendi, Manisa'ya ulak çıktı.`) });
  else if (sons.length) { const k = sons.slice().sort((a, b) => a.born - b.born)[0];
    ch.push({ t: _t`Veliaht ilan et: Şehzade ${k.name}`, main: true, fx: g => { H.veliaht = k.id; C.flags.veliaht = k.name; return die("veliaht", _t`Son nefesinde vezirleri çağırdın: "Tahtımın vârisi: Şehzade ${k.name}." Divan başını eğdi; kavga çıkmadan ulak yola düştü.`)(g); } }); }
  if (sons.length > 1) ch.push({ t: _t("Kardeş kanı dökülmesin, de"), fx: die("kan", _t("\"Oğullarımdan hiçbirinin kanına girilmesin.\" Sözün kâğıda geçti. Kanun-ı kadîm bu kez susmak zorunda kaldı.")) });
  ch.push({ t: _t("Hazinenin bir kısmını sadaka olarak dağıt"), fx: g => { g.c.osm.gold = Math.round(g.c.osm.gold * 0.75); return die("sadaka", _t("Hazinenin dörtte biri İstanbul'un fakirlerine, imaretlere ve medreselere dağıtıldı. O hafta şehirde kimse aç yatmadı."))(g); } });
  ch.push({ t: _t("Sessizce gözlerini kapa"), main: !ch.some(c => c.main), fx: die("sessiz", _t("Son sözünü kimse duymadı. Belki bir dua, belki bir isim.")) });
  return ch;
}
// Saltanatın hükmü: iyi ya da kötü bir son söz
export function epilogue(g) {
  const C = g.court, s = g.stats || {}, k = g.c.osm, yrs = reignStr(g);
  const land = (s.taken || 0) - (s.lostP || 0), wars = (s.won || 0) - (s.lost || 0), nz = C.nizam;
  const bld = Object.values(C.bld || {}).reduce((t, b) => t + Object.values(b).reduce((u, v) => u + v, 0), 0);
  const PD = C.pad || {}, padB = Object.keys(PD.done || {}).length * 2 + ((PD.seferW || 0) - (PD.seferL || 0)) * 2 + Math.min(6, PD.navWins || 0);
  const score = (nz - 45) * 1.2 + land * 2.5 + wars * 1.5 + Math.min(20, (bld - 6) * 1.5) + (k.unrest < 0.08 ? 6 : -6) + Math.min(15, k.pres / 8) + padB;
  const good = score >= 15;
  const title = nz >= 65 && nz >= 40 + land * 2 ? _t("Âdil") : wars >= 6 || land >= 5 ? _t("Gazi") : bld >= 14 ? _t("Yapıcı") : good ? _t("Kanunşinas") : nz < 30 ? _t("Bedbaht") : _t("Sessiz");
  const P = [];
  P.push(good ? _t`Tarih seni "${title}" diye andı. ${yrs} süren saltanatında devlet ayakta kaldı; kahvehanelerde senin adınla hikâyeler anlatıldı.` : _t`Tarih seni "${title}" diye andı. ${yrs} süren saltanatın, sonradan gelenlerin "keşke" diye başladığı cümlelerle hatırlandı.`);
  P.push(nz >= 60 ? _t("Nizam sağlamdı: divan işliyor, kadılar adaletle hükmediyordu.") : nz >= 38 ? _t("Nizam sarsılsa da yıkılmadı; ardından gelen, toparlanacak bir devlet buldu.") : _t("Nizam çözülmüştü; ardından gelenlere rüşvet, zorba ve boş bir hazine kaldı."));
  const AD = C.adl; if (AD && AD.title === "adil") P.push(_t("Divan-ı Mezalim'deki hükümlerin dilden dile dolaştı; halk seni \"adil padişah\" diye andı.")); else if (AD && AD.title === "zalim") P.push(_t("Hükümlerin korku saldı; halk arasında adın \"zalim\" diye anıldı."));
  if (C.elc) { const un = C.elc.unvN || []; if (un.length) P.push(_t`Tarih seni şu unvanlarla andı: ${un.map(x => _t(x)).join(", ")}.`); }
  if (C.kul && C.kul.done) P.push(_t("Yaptırdığın külliye yüzyıllar boyunca ayakta kaldı; kubbesinin altında hâlâ adın anılıyor.")); else if (C.ocak && C.ocak.kazan > 0) P.push(_t("Yeniçerinin kazan kaldırdığı günler saltanatının kara sayfası olarak yazıldı."));
  if (land > 0) P.push(_t`Sınırları genişlettin: ${land} şehir senin zamanında Osmanlı oldu.`); else if (land < 0) P.push(_t`Senin zamanında ${-land} şehir elden çıktı.`);
  if (bld >= 10) P.push(_t("Camilerin, medreselerin ve kervansarayların hâlâ ayakta; kitabelerinde adın okunuyor."));
  const v = C.flags.veliaht;
  const liveSons = C.harem && C.harem.kids ? C.harem.kids.filter(k => k.alive && k.g === "e").sort((a, b) => a.born - b.born) : [];
  P.push(v && v !== "?" ? _t`Tahta oğlun Şehzade ${v} çıktı. Cülus günü senin kılıcını kuşandı.`
    : liveSons.length ? _t`Veliaht seçmeden gittin. Tahta en büyük oğlun Şehzade ${liveSons[0].name} çıktı; ama kardeşler arasındaki sancak kavgası yıllarca sürdü.`
    : _t("Ardında bir oğul bırakmadın; taht hanedanın uzak bir koluna geçti ve saray yıllarca kaynadı."));
  const heirK = C.harem && C.harem.kids ? (v && v !== "?" ? C.harem.kids.find(k => k.alive && k.name === v && k.g === "e") : liveSons[0]) : null;
  if (heirK) { const q = (heirK.ilim + heirK.kilic + heirK.siyaset) / 3, best = heirK.siyaset >= heirK.kilic && heirK.siyaset >= heirK.ilim ? "siyaset" : heirK.kilic >= heirK.ilim ? "kilic" : "ilim";
    P.push(q >= 55 ? (best === "kilic" ? _t("Yeni padişah at üstünde büyümüştü; ordular onu babasından çok sevdi.") : best === "ilim" ? _t("Yeni padişah âlim bir hükümdar oldu; medreseler onun devrinde doldu taştı.") : _t("Yeni padişah divanı iyi tanıyordu; sancakta öğrendikleri devlete yaradı."))
      : q < 30 ? _t("Ama yeni padişah tahta hazırlıksız çıktı; hocaları ona yeterince şey öğretememişti.") : _t("Yeni padişah ne çok parlak ne çok sönüktü; devlet onunla yoluna devam etti.")); }
  if (C.fullReign) P.push(_t("Saltanatın tarihin bu sayfasının sonuna dek sürdü; sen yaşlılıkla, döşeğinde öldün. Bunu pek az padişah başarabildi."));
  const VS = { ogut: _t("Veliahta yazdırdığın öğüt mektubu, sonraki padişahların hazine odasında saklandı."), veliaht: _t("Son nefesindeki tek cümle tahtı kavgasız devretti."),
    kan: _t("\"Kardeş kanı dökülmesin\" vasiyetin hanedanın kaderini değiştirdi; şehzadeler sancaklarında yaşadı."), sadaka: _t("Ölüm döşeğinde dağıttığın sadaka, halkın dilinde bir dua olarak kaldı.") };
  if (VS[C.vasiyet]) P.push(VS[C.vasiyet]);
  if (C.murad && C.murad.st === "olu" && C.flags.kardes) P.push(_t("Kardeşinin kanı, saltanatının üzerinde hep bir gölge olarak kaldı."));
  P.push(good ? _t("Bir şehzade olarak başladığın yol burada bitti. İyi bir yoldu.") : _t("Bir şehzade olarak başladığın yol burada bitti. Belki bir başka hayatta daha iyisi yazılır."));
  return { good, title, parts: P, text: P.join("\n\n") };
}
export const AGENDA_TEST = { get AG() { return AG; }, agendaScene };
