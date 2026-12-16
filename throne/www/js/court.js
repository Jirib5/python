// Osmanlı Divanı: paşalar, divan toplantıları, kurtarılabilir ölümler, taht kavgası ve kardeş meselesi.
// Tarih kendi yolunda akar; ama kararların onu değiştirir. Sahneler courtui.js'te çizilir.
import { COUNTRIES, PROV } from "./world.js";
import { logEv, addArmy, declare, makePeace, monthIdx, atWar, pasha, hooksR, ally, incomeBase, income, upkeep, bldCount } from "./realm.js";
import { SECTORS, satTarget, BUILDING, BUILDINGS, TECH, TECH_YEAR } from "./devlet.js";

const mi = (y, m) => y * 12 + m - 1;           // m: 1–12
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- paşalar: [doğum, ilk görünme yılı, tarihî ölüm (yıl, ay, sebep)]
export const PASHAS = {
  sokollu: { name: "Sokollu Mehmed Paşa", short: "Sokollu", born: 1505, from: 1566, die: [1579, 10, "suikast"], sevk: 7, siyaset: 10, deniz: 5, sad: 75,
    look: { robe: "#3d5a44", beard: "#e8e4dc", beardLen: 1.25, hat: "kallavi", fur: "#7a5a3a" },
    bio: "Üç padişaha sadrazamlık eden Bosnalı vezir. Hem hazineyi hem orduyu tanır; Süveyş'e kanal açmayı düşleyen adam." },
  lala: { name: "Lala Mustafa Paşa", short: "Lala Mustafa", born: 1500, from: 1566, die: [1580, 8, "yaşlılık"], sevk: 8, siyaset: 6, deniz: 2, sad: 60,
    look: { robe: "#6a3a22", beard: "#d8d4cc", beardLen: 1.0, hat: "kallavi", fur: "#5a3a22" },
    bio: "Kıbrıs'ın fatihi, Çıldır'ın galibi. Sokollu'nun can düşmanı; sadarete göz dikmiş." },
  piyale: { name: "Piyale Paşa", short: "Piyale", born: 1515, from: 1566, die: [1578, 1, "hastalık"], sevk: 5, siyaset: 5, deniz: 8, sad: 70,
    look: { robe: "#24427a", beard: "#9a6a3a", beardLen: 0.8, hat: "kallavi", fur: "#5a4a3a" },
    bio: "Cerbe'de Haçlı donanmasını yakan kaptan. Sakız'ı alan, Hindistan'a kadar adı duyulan amiral." },
  kilicali: { name: "Kılıç Ali Paşa", short: "Kılıç Ali", born: 1500, from: 1566, die: [1587, 6, "yaşlılık"], sevk: 5, siyaset: 5, deniz: 9, sad: 75,
    look: { robe: "#1f4a5a", beard: "#cfcac0", beardLen: 0.9, hat: "kallavi", fur: "#3a2a1a" },
    bio: "Kalabriya'dan gelen eski bir esir; İnebahtı'dan donanmanın bir kanadını kurtaran tek amiral. Bir kışta yeni donanma yaptırdı." },
  sinan: { name: "Koca Sinan Paşa", short: "Koca Sinan", born: 1506, from: 1566, die: [1596, 4, "yaşlılık"], sevk: 7, siyaset: 5, deniz: 3, sad: 55,
    look: { robe: "#7a2a22", beard: "#bdb6aa", beardLen: 1.1, hat: "kallavi", fur: "#6a4a2e" },
    bio: "Yemen'i ve Tunus'u alan sert, hırslı Arnavut. Kendinden başka kimseyi beğenmez." },
  ozdemir: { name: "Özdemiroğlu Osman Paşa", short: "Özdemiroğlu", born: 1526, from: 1576, die: [1585, 10, "hastalık"], sevk: 9, siyaset: 6, deniz: 2, sad: 85,
    look: { robe: "#4a5a2a", beard: "#3a2414", beardLen: 0.6, hat: "kallavi", fur: "#4a3420", mustache: true },
    bio: "Kafkasya'da 'Meşaleler Savaşı'nı kazanan, Derbent'te yıllarca dayanan asker. Askerin sevdiği paşa." },
  ferhad: { name: "Ferhad Paşa", short: "Ferhad", born: 1535, from: 1578, die: [1595, 10, "idam"], sevk: 6, siyaset: 5, deniz: 2, sad: 60,
    look: { robe: "#7a1f2b", beard: "#2a1a10", beardLen: 0.5, hat: "kallavi", mustache: true, fur: "#5a3a22" },
    bio: "Revan'ı tahkim eden, Safevî barışını imzalatan paşa. Koca Sinan onu hiç sevmez." },
  siyavus: { name: "Siyavuş Paşa", short: "Siyavuş", born: 1538, from: 1580, die: [1602, 4, "yaşlılık"], sevk: 4, siyaset: 7, deniz: 2, sad: 65,
    look: { robe: "#4a2c5a", beard: "#5a3a20", beardLen: 0.7, hat: "kallavi", fur: "#6a4a2e" },
    bio: "Macar asıllı, sakin, hesabı iyi bir vezir. Kılıçtan çok kalemle iş görür." },
  cigala: { name: "Cığalazade Sinan Paşa", short: "Cığalazade", born: 1545, from: 1580, die: [1605, 12, "hastalık"], sevk: 6, siyaset: 4, deniz: 7, sad: 55,
    look: { robe: "#2a4a6a", beard: "#2a1a10", beardLen: 0.45, hat: "kallavi", mustache: true, fur: "#3a2a1a" },
    bio: "Cenevizli Cigala ailesinden, çocukken esir düşüp saraya alınmış. Deniz de bilir, kara da; ama sabırsızdır." },
};
export const PASHA_LOOK = id => {
  const d = PASHAS[id];
  if (id === "sultan") return { full: true, age: 30, beard: "#4a2a16", beardLen: 0.55, mustache: true, hat: "kavuk", top: "#f4ede0", robe: "#7a1f2b", trim: "#e8c27a", fur: "#e8e0d0", plume: true, skin: "#ecc4a2", inner: "#f0e4c8" };
  if (id === "murad") return { full: true, age: 28, skin: "#ebc2a0", robe: "#2c4f7c", trim: "#e3c06a", inner: "#efe4cc", hat: "kavuk", top: "#7a1f2b", plume: true, beard: "#8a4a22", beardLen: 0.5, fur: "#5a3a22" };
  if (id === "dervis") return { full: true, age: 40, skin: "#c99a74", robe: "#6a5a44", trim: "#8a7a5a", inner: "#d8ccb0", hat: "takke", cap: "#efe6d0", beard: "#2a1a10", beardLen: 0.9 };
  if (id === "bostanci") return { full: true, age: 45, skin: "#c48a62", robe: "#5a4630", trim: "#8a6a3a", inner: "#e0d4b8", hat: "kulah", cap: "#a8282a", beard: "#3a2a1a", beardLen: 0.4, mustache: true };
  if (id === "hekim") return { full: true, age: 55, skin: "#d6a684", robe: "#24325a", trim: "#c9a24a", inner: "#e8e0cc", hat: "orfi", beard: "#cfcac0", beardLen: 0.9 };
  if (id === "valide") return { full: true, age: 50, woman: true, skin: "#ecc9ad", hair: "#5a2a1a", robe: "#9a2f45", trim: "#f0d79a", inner: "#f4e6cc", hat: "hotoz", cap: "#7a1f3a", veil: true, pearls: true };
  if (id === "elci") return { full: true, age: 38, skin: "#e8c4a8", robe: "#2a2a2a", trim: "#c9c9c9", inner: "#efe4cc", hat: "takke", cap: "#1a1a1a", beard: "#6a4a2a", beardLen: 0.3, mustache: true };
  if (id === "ferhad") return { full: true, age: 47, skin: "#c99064", robe: "#6e2a1a", trim: "#c9a24a", inner: "#e0d0b0", hat: "kavuk", top: "#6e2a1a", mustache: true, beard: "#5a5048", beardLen: 0.35 };
  if (id === "yoruk") return { full: true, age: 52, skin: "#b9805a", robe: "#7a3a22", trim: "#d8b060", inner: "#e6d2a8", hat: "kulah", cap: "#efe6d0", mustache: true, beard: "#d8d0c4", beardLen: 0.6 };
  if (id === "yahya") return { full: true, age: 26, skin: "#e0b896", robe: "#4a4a5a", trim: "#9a9a8a", inner: "#ece2cc", hat: "takke", cap: "#efe6d0", beard: "#4a2a16", beardLen: 0.15 };
  if (id === "yeniceri") return { full: true, age: 35, skin: "#c98e68", robe: "#2a4a7a", trim: "#c9a24a", inner: "#d8c8a8", hat: "kulah", cap: "#efe6d0", mustache: true, beard: "#2a1a10", beardLen: 0.1 };
  return { full: true, age: d ? 1566 - d.born + 10 : 50, skin: "#dcae8c", trim: "#e3c06a", inner: "#efe4cc", ...(d ? d.look : {}) };
};
export const WHO_NAME = { sultan: "Padişah", murad: "Şehzade Murad", dervis: "Derviş", bostanci: "Bostancıbaşı", hekim: "Hekimbaşı", valide: "Valide Sultan", elci: "Elçi", yeniceri: "Yeniçeri ağası", ferhad: "Ferhad Ağa", yahya: "Kâtip Yahya", yoruk: "Yörük beyi" };
export const whoName = (g, id) => (g.court && g.court.p[id] && PASHAS[id]) ? PASHAS[id].short : (WHO_NAME[id] || id);

// ---------- kurulum
export function newCourt(g, o = {}) {
  const now = monthIdx(g);
  const C = { p: {}, sadr: "sokollu", kaptan: g.y < 1571 ? "piyale" : "kilicali", bonus: 0, flags: {}, done: {}, divanNext: now + 1,
    traits: o.traits || null, rels: o.rels || null, murad: null, sehzade: g.mode === "sehzade" };
  for (const id in PASHAS) {
    const d = PASHAS[id];
    C.p[id] = { alive: true, up: now >= mi(d.from, 1), sevk: d.sevk, siyaset: d.siyaset, deniz: d.deniz, sad: d.sad, dieAt: mi(d.die[0], d.die[1]), cause: d.die[2], saved: 0 };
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
  return C;
}
hooksR.migrate = g => { if (g.player === "osm") g.court = newCourt(g); };
export const ensureCourt = g => { if (g && g.court) upgradeCourt(g, g.court); return g && g.court; };
export const T = (g, id) => g.court && g.court.traits ? Math.floor(g.court.traits[id] || 0) : 35;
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
};
export { fx as courtFx };
const pct = v => "%" + Math.round(clamp(v, 0.03, 0.97) * 100);
const roll = p => Math.random() < p;

// ---------- ölüm
const DEATH_TEXT = {
  sokollu: "Divan dağılırken derviş kılığında bir adam, elinde dilekçeyle Sokollu Mehmed Paşa'ya yaklaştı ve göğsüne hançerini sapladı. Üç padişaha sadrazamlık eden ihtiyar vezir, kendi yaptırdığı sarayın eşiğinde can verdi. İstanbul'da 'Sokollu'yla birlikte devletin aklı da gitti' diye fısıldaşıyorlar.",
  piyale: "Piyale Paşa, Kasımpaşa'daki konağında uzun bir hastalığın sonunda vefat etti. Cerbe'nin galibi kendi yaptırdığı caminin yanına gömüldü.",
  lala: "Lala Mustafa Paşa, çok beklediği sadaret mührünü aldıktan kısa süre sonra öldü. Kıbrıs'ın fatihi seksenini geçmişti.",
  ozdemir: "Özdemiroğlu Osman Paşa, Tebriz dönüşünde Sancak Boğazı'ndaki ordugâhta hastalıktan öldü. Askerler tabutunu omuzlarında taşıdı; birçoğu ağlıyordu.",
  ferhad: "Ferhad Paşa, rakiplerinin baskısıyla Yedikule'de boğduruldu. Divanda kimse sesini çıkarmadı.",
  kilicali: "Kılıç Ali Paşa, seksen yaşını çoktan geçmiş olarak Tophane'deki konağında öldü. Tersanede bir devir kapandı.",
  sinan: "Koca Sinan Paşa, beşinci sadaretinde, doksanına yakın vefat etti. Ardında büyük bir servet ve birçok düşman bıraktı.",
};
function killPasha(g, R, id, cause, text) {
  const C = g.court, P = C.p[id]; if (!P || !P.alive) return;
  P.alive = false; P.cause = cause;
  for (const a of g.armies) if (a.gen === id) a.gen = null;
  const offices = [];
  if (C.sadr === id) { C.sadr = null; offices.push("sadrazam"); }
  if (C.kaptan === id) { C.kaptan = null; offices.push("kaptan-ı derya"); }
  const name = PASHAS[id] ? PASHAS[id].name : whoName(g, id);
  const x = text || DEATH_TEXT[id] || (name + " vefat etti.");
  logEv(g, name + " öldü", x, "hukumdar", ["osm"]);
  R.events.push({ court: { bg: cause === "şehit" ? "sefer" : "divan", t: name + (cause === "şehit" ? " şehit düştü" : cause === "idam" ? " idam edildi" : " vefat etti"), x: x + (offices.length ? "\n\n" + offices.join(" ve ") + " makamı boş kaldı." : ""), who: [id], dead: id,
    ch: [{ t: "Rahmet olsun", main: true }] } });
}

// ---------- kurtarma sahneleri (tarihî ölümden bir ay önce)
function rescueScene(g, id) {
  const P = g.court.p[id], name = PASHAS[id].name, a = age(g, id);
  const heal = (base, txt) => ({ chance: clamp(base + T(g, "zeka") / 400 - Math.max(0, a - 70) * 0.02 - P.saved * 0.2, 0.05, 0.92), fx: (g, ok) => ok ? save(g, id, 24, 54, txt) : name + " hastalığı yenemedi. Hekimler başını iki yana sallıyor." });
  if (id === "sokollu") return {
    bg: "gece", t: "Bir derviş, bir hançer", who: ["bostanci", "sokollu"],
    x: "Eylül 1579. Bostancıbaşı gece yarısı huzura çıktı: \"Padişahım, Bosnalı bir derviş üç gündür Sokollu Paşa'nın divana nasıl girip çıktığını soruyormuş. Bosna'da tımarı elinden alınan bir ailenin oğlu olduğu söyleniyor. Belki de deli bir adamdır…\"" + (T(g, "gozlem") >= 30 ? "\n\nGözün bir ayrıntıyı yakalıyor: derviş, Lala Mustafa Paşa'nın kethüdasının hanında kalıyormuş." : ""),
    adv: [["bostanci", "Bir emrinizle adamı yakalarım. Ama yanlış adamı tutarsak Sokollu Paşa'nın düşmanları 'vezir korkuyor' der."], ["sokollu", "Padişahım, ben yetmişini geçtim. Ecel gelince gelir. Yine de divanın kapısında tedbir almak iyi olur."]],
    ch: [
      { t: "Dervişi derhâl yakalat", chance: clamp(0.55 + T(g, "gozlem") / 200, 0.3, 0.92), fx: (g, ok) => {
        if (!ok) { return { text: "Bostancılar hanı bastı; derviş kaçmış. İz yok.", next: rescueFail(g) }; }
        save(g, id, 30, 60, ""); fx.sad(g, "sokollu", 15);
        return { text: "Derviş, koynunda bir hançerle yakalandı. Sorguda dili çözülmüyor.", next: plotScene(g) };
      } },
      { t: "Divanda muhafızları artır; dilekçeleri kapıda kâtipler alsın", cost: 8, chance: 0.82, fx: (g, ok) => ok ? (save(g, id, 30, 60, ""), fx.sad(g, "sokollu", 8), "Ekim sonunda derviş kılığında bir adam divan kapısında yakalandı; dilekçesinin altında bir hançer vardı. Sokollu Paşa o akşam sana bir tesbih gönderdi: \"Canımı size borçluyum.\"") : { text: "Tedbir alındı ama adam bir cuma, camiden çıkarken yaklaştı.", next: null, kill: true } },
      { t: "Sokollu'yu uyar, tedbiri kendisi alsın", chance: 0.45, fx: (g, ok) => ok ? (save(g, id, 24, 48, ""), "Sokollu konağına çekildi, bir ay divana çıkmadı. Derviş bir gün kayboldu; kimse nereye gittiğini bilmiyor.") : { text: "Sokollu omuz silkti: \"Ben üç padişaha hizmet ettim, bir dervişten mi korkacağım?\"", kill: true } },
      { t: "Önemseme: delinin biridir", fx: () => ({ text: "Bostancıbaşı eğilip çıktı. Sen o gece rahat uyudun." }) },
    ],
  };
  if (id === "ferhad") {
    if (!pasha(g, "sinan")) return null;
    return {
      bg: "divan", t: "Koca Sinan, Ferhad'ın başını istiyor", who: ["sinan", "ferhad"],
      x: "1595 güzü. Koca Sinan Paşa Divan'da ayağa kalktı: \"Ferhad Paşa Eflak seferini batırdı, askeri isyana kışkırttı. Başını isterim!\" Ferhad Paşa sapsarı, sessiz duruyor." + (g.court.p.ferhad.hoca ? "\n\nOnu tanıyorsun: Kütahya'da sana ilk kılıcı tutturan adam." : ""),
      adv: [["sinan", "Bir paşa yenilir de ceza görmezse ordu kimi dinler? Ferhad'ı bağışlarsanız beni azledin."], ["ferhad", "Padişahım, bütün hizmetim sizin gözünüzün önünde. Kararınız ne olursa razıyım."]],
      ch: [
        { t: "Ferhad'ı idam ettir", fx: g => { fx.sad(g, "sinan", 15); fx.allSad(g, -4, "sinan"); return { text: "Emir verildi.", kill: true }; } },
        { t: "Ferhad'ı koru, Sinan'ı sustur", need: ["cesaret", 30], fx: g => { save(g, id, 48, 90, ""); fx.sad(g, "ferhad", 25); fx.sad(g, "sinan", -30); return "\"Bu divanda baş isteyen benim!\" diyorsun. Sinan Paşa'nın yüzü kıpkırmızı; Ferhad Paşa'nın gözleri doluyor. Ama Sinan bunu unutmayacak."; } },
        { t: "İkisini de azarla, Ferhad'ı sürgüne gönder", need: ["siyasi", 35], fx: g => { save(g, id, 36, 72, ""); fx.sad(g, "ferhad", 5); fx.sad(g, "sinan", -5); const A = armyOfPasha(g, "ferhad"); if (A) A.gen = null; return "Ferhad Paşa Malkara'daki çiftliğine sürüldü. Can kurtuldu, şeref biraz incindi. Sinan söylene söylene çıktı."; } },
      ],
    };
  }
  const base = {
    bg: "gece", t: name + " ağır hasta", who: ["hekim", id],
    x: name + " (" + a + " yaşında) birkaç haftadır yataktan kalkamıyor. Hekimbaşı başını sallıyor: \"Ateşi düşmüyor, padişahım. Allah'ın takdiri…\"" + (id === "ozdemir" ? "\n\nOrdu Tebriz önünde kışlıyor; paşa çadırında titreyerek emir vermeye çalışıyor." : ""),
    adv: [["hekim", "Elimden geleni yaparım. Ama bu yaşta…"], [id, id === "kilicali" ? "Tersaneyi kime bırakacağınızı düşünün, padişahım." : "Daha yapacak çok işim var, padişahım."]],
    ch: [
      { t: "Hekimbaşı'nı gönder", cost: 10, ...heal(0.4, "Hekimbaşı kırk gün başından ayrılmadı. Ateş düştü; " + name + " yeniden ayağa kalktı.") },
      { t: "Saray hekimlerinin en iyisini ve Yahudi hekim Hamon'u gönder", cost: 30, ...heal(0.62, "İki hekim günlerce tartıştı, sonunda ilacı buldular. " + name + " ayakta. Sana bir mektup yazdırdı: \"Bu canı size borçluyum.\"") },
    ],
  };
  if (id === "ozdemir") base.ch.push({ t: "Seferi bırakıp Erzurum'a dönsün", ...heal(0.75, "Ordu Erzurum'a çekildi. Sıcak bir konak, temiz su… Özdemiroğlu iyileşti; ama Tebriz garnizonu yalnız kaldı.") , fx2: g => fx.pres(g, -3) });
  base.ch.push({ t: "Kaderine bırak", fx: () => ({ text: "Dua etmekten başka yapılacak bir şey kalmadı.", kill: true }) });
  if (id === "kilicali") base.ch.splice(1, 0, { t: "Tersaneyi Cığalazade'ye emanet etsin", fx: g => { fx.sad(g, "cigala", 10); g.court.p.cigala.deniz = Math.min(10, g.court.p.cigala.deniz + 1); g.court.p.cigala.up = true; if (g.court.kaptan === "kilicali") g.court.nextKaptan = "cigala"; return { text: "Kılıç Ali son günlerinde Cığalazade'yi yanına aldı; tersanenin bütün sırlarını ona anlattı.", kill: true }; } });
  return base;
}
function rescueFail(g) {
  return { bg: "divan", t: "Divan kapısı", who: ["sokollu"], rescue: "sokollu", x: "Ekim 1579. Divan dağılıyor. Sokollu Paşa kapıya doğru yürürken kalabalığın içinden bir derviş, elinde bir kâğıtla yaklaşıyor…", ch: [
    { t: "Bağır: \"Paşa, dikkat!\"", need: ["cesaret", 25], chance: clamp(0.35 + T(g, "cesaret") / 200, 0.2, 0.8), fx: (g, ok) => ok ? (save(g, "sokollu", 24, 48, ""), fx.sad(g, "sokollu", 25), "Sesin kubbede yankılandı. Sokollu geri çekildi, hançer kaftanını yırttı ama tenine değmedi. Bostancılar dervişi yere yıktı.") : { text: "Sesin kalabalığın uğultusunda kayboldu.", kill: true } },
    { t: "Bekle", fx: () => ({ text: "Hiçbir şey yapamadın.", kill: true }) },
  ] };
}
function plotScene(g) {
  return { bg: "gece", t: "Sorgu", who: ["dervis", "bostanci"], x: "Derviş üç gün sustu. Dördüncü gün bir isim fısıldadı: Lala Mustafa Paşa'nın kethüdası. Ama kanıt yok; yalnızca bir adamın sözü.", ch: [
    { t: "Lala Mustafa'yı divanda yüzleştir", need: ["cesaret", 30], fx: g => { fx.sad(g, "lala", -35); fx.sad(g, "sokollu", 10); return "Lala Mustafa yemin billah etti; kethüdasını kendi eliyle teslim etti. Kethüda idam edildi. Lala sana bir daha asla eskisi gibi bakmayacak."; } },
    { t: "Sessizce kethüdayı sürgüne gönder", need: ["siyasi", 25], fx: g => { fx.sad(g, "lala", -10); fx.sad(g, "sokollu", 5); return "Kethüda bir gece Kıbrıs'a giden bir kadırgaya bindirildi. Lala Mustafa ne olduğunu anladı; ama bir şey söyleyemedi."; } },
    { t: "Dervişi idam ettir, gerisini kurcalama", fx: () => "Derviş Atmeydanı'nda idam edildi. Saray rahat bir nefes aldı; ama fısıltılar bitmedi." },
  ] };
}
function save(g, id, a, b, txt) {
  const P = g.court.p[id]; P.saved++; P.dieAt = monthIdx(g) + Math.round(rnd(a, b)); P.cause = "yaşlılık";
  logEv(g, PASHAS[id].short + " kurtuldu", PASHAS[id].name + " tarihte olduğundan uzun yaşayacak.", "olay", ["osm"]);
  return txt;
}

// ---------- kardeş: Şehzade Murad (şehzade yolu)
function muradFirst(g) {
  const love = g.court.rels ? g.court.rels.murad || 30 : 30;
  return {
    bg: "divan", t: "Ağabeyin Murad", who: ["sokollu", "valide", "murad"],
    x: "Ocak 1575. Cülus bahşişleri dağıtıldı, Divan sana biat etti. Ama Manisa'da bir şehzade var: ağabeyin Murad. Tahtın asıl varisi sayılan, senden büyük, Anadolu sipahisinin sevdiği şehzade.\n\nFatih Kanunnâmesi açık: \"Nizâm-ı âlem için kardeşini katletmek münasiptir.\"" + (love >= 50 ? "\n\nKütahya'da bir akşam sofrada \"Ağabeyimin yanında duracağım\" dediğini hatırlıyorsun." : ""),
    adv: [["sokollu", "Padişahım, iki kılıç bir kına sığmaz. Ama Murad'ı öldürmek Anadolu'yu küstürür. Gözümüzün önünde tutmak da bir yoldur."], ["valide", "Oğlum… İkiniz de benim evladımsınız. Kardeş kanı bu sarayı lanetler. Yalvarırım."], ["murad", "(Manisa'dan gelen mektup) Kardeşim, tahtın mübarek olsun. Ben sana kılıç çekmem. Yeter ki bana da kılıç çekme."]],
    ch: [
      { t: "Kanunu uygula: Murad'ı boğdur", fx: g => { muradDies(g); fx.unrest(g, 0.04, 12); g.court.flags.valideKirgin = 1; fx.pres(g, 2); return "Manisa'ya bostancılar gitti. Kırk gün sonra bir tabut geldi. Valide Sultan seninle bir yıl konuşmadı. Devlet 'tek başlı' kaldı; ama gece rüyanda Kütahya'daki sofrayı görüyorsun."; } },
      { t: "Manisa'da kalsın; ama adamların gözünü dikmesin", fx: g => { g.court.murad = { st: "manisa", ten: 1 }; fx.sad(g, "sokollu", 3); return "Murad'a hil'at ve kese gönderdin. Manisa'dan teşekkür mektubu geldi. Ama sipahiler hâlâ onun kapısında toplanıyor."; } },
      { t: "İstanbul'a getirt, sarayda gözetim altında tut", cost: 20, fx: g => { g.court.murad = { st: "kafes", ten: 0 }; fx.unrest(g, 0.02); return "Murad Topkapı'nın içinde, kapısı bostancılarla bekli bir köşke yerleşti. Yaşıyor; ama artık bir şehzade değil, bir mahpus."; } },
      { t: "Kefe'ye sürgün et, Kırım hanı gözetsin", fx: g => { g.court.murad = { st: "surgun", ten: 1 }; fx.rel(g, "kir", 5); return "Murad bir kadırgaya bindirilip Kefe'ye gönderildi. Kırım hanı onu misafir etti — ve kim bilir, belki bir gün kullanmak için sakladı."; } },
      { t: "Kimse bilmesin: suikast kur", need: ["cesaret", 20], fx: g => ({ text: "Bu işi kime yaptıracaksın?", next: assassinScene(g) }) },
    ],
  };
}
function muradDies(g) { g.court.murad = { st: "olu", ten: 0 }; const P = g.court.p.murad; if (P) P.alive = false; for (const a of g.armies) if (a.gen === "murad") a.gen = null; logEv(g, "Şehzade Murad öldü", "Padişahın ağabeyi Şehzade Murad hayatını kaybetti.", "hukumdar", ["osm"]); }
function muradRevolt(g, R, why) {
  const C = g.court; C.murad.st = "isyan";
  C.p.murad = { alive: true, up: false, sevk: 5, siyaset: 5, deniz: 1, sad: 0, dieAt: 99999 };
  g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true);
  const where = g.owner.izmir === "osm" ? "izmir" : "bursa";
  addArmy(g, "reb", where, 24000 + Math.round(rnd(0, 8000)), { mor: 0.85, gen: "murad" });
  fx.unrest(g, 0.08, 18); fx.pres(g, -4);
  logEv(g, "Şehzade Murad ayaklandı", why || "Ağabeyin Murad, Anadolu sipahisini ve levendleri toplayıp tahta yürüdü.", "savas", ["osm", "reb"]);
  R && R.events.push({ court: { bg: "sefer", t: "Murad ayaklandı!", who: ["murad"], x: (why || "Ağabeyin Murad, Anadolu sipahisini ve levendleri toplayıp tahta yürüdü.") + "\n\nİsyancı ordu " + PROV[where].name + " civarında. Onu yenersen Murad'ı yakalayabilirsin.", ch: [{ t: "Ordularımı topla", main: true }] } });
}
function assassinScene(g) {
  const rel = g.court.rels ? g.court.rels.ferhad || 30 : 30;
  const out = (ok, how) => {
    if (ok) { muradDies(g); return how; }
    muradRevolt(g, null, "Suikast girişimi ortaya çıktı! Murad son anda kurtuldu, Manisa'dan kaçıp sipahileri ayaklandırdı: \"Kardeşim beni öldürmeye kalktı; tahtı hak etmiyor!\"");
    return { text: "Suikast başarısız oldu. Murad kaçtı ve ayaklandı! Halk ne olduğunu konuşuyor.", revolt: true };
  };
  return {
    bg: "gece", t: "Karanlık bir emir", who: ["bostanci", "hekim", "ferhad"], x: "Kimse bilmeyecek. Bilirse, padişah kardeşini öldürmeye kalkıp beceremedi diyecekler.",
    adv: [["bostanci", "Bostancılarım sessiz çalışır. Bir gece Manisa sarayına gireriz."], ["hekim", "Yavaş bir zehir… Üç ayda, hastalık gibi. Kimse şüphelenmez."], ["ferhad", "(Eski talim hocan) Emredersen yaparım. Ama bunu bana yaptırdığın için seni sevmem azalır."]],
    ch: [
      { t: "Bostancıbaşı: gece baskını", chance: clamp(0.5 + T(g, "gozlem") / 300 + T(g, "cesaret") / 400, 0.2, 0.9), fx: (g, ok) => out(ok, "Manisa sarayında bir gece… Sabah, şehzadenin 'kalpten' öldüğü duyuruldu. Kimse bir şey sormadı; sormaya kimse cesaret etmedi.") },
      { t: "Hekim: yavaş zehir", cost: 15, chance: clamp(0.4 + T(g, "zeka") / 220, 0.2, 0.9), fx: (g, ok) => out(ok, "Murad bahar boyunca eridi; hekimler 'verem' dedi. Valide Sultan oğlunun başında ağladı. Sen de ağladın — kimse farkı bilmiyor.") },
      { t: "Ferhad Paşa (eski hocan)", chance: clamp(0.45 + rel / 200 + T(g, "cesaret") / 400, 0.2, 0.9), fx: (g, ok) => { fx.sad(g, "ferhad", -15); return out(ok, "Ferhad Paşa döndüğünde gözlerinin içine bakamadı. \"Emrin yerine geldi, padişahım.\" O gün ikiniz de çok yaşlandınız."); } },
      { t: "Vazgeç, Manisa'da kalsın", fx: g => { g.court.murad = { st: "manisa", ten: 1 }; return "Emri geri aldın. Belki doğrusu budur."; } },
    ],
  };
}
function muradTension(g) {
  const M = g.court.murad, where = M.st === "surgun" ? "Kefe" : "Manisa";
  return {
    bg: "gece", t: where + "'dan haberler", who: ["bostanci", "murad"],
    x: (M.st === "surgun" ? "Kırım hanı Murad'ı ziyarete gidiyor; Kefe'de şehzadenin etrafında Tatar beyleri toplanıyor." : "Manisa'da sipahiler ve levendler Murad'ın kapısında toplanıyor. Bir kadı onun adına hutbe okunmasını önermiş.") + (T(g, "gozlem") >= 35 ? "\n\nGözün bir şeye takılıyor: Murad'a gelen keseler İstanbul'dan, Divan'dan birinin konağından çıkıyor." : "") + "\n\nGerginlik: " + "●".repeat(M.ten) + "○".repeat(Math.max(0, 3 - M.ten)),
    adv: [["bostanci", "Şimdi davranmazsak yarın bir ordu karşımızda olur."], ["murad", "(Mektup) Kardeşim, insanlar beni senden soğutmak istiyor. İnanma."]],
    ch: [
      { t: "Murad'ın sipahi beylerini satın al", cost: 14, chance: g => clamp(0.5 + T(g, "siyasi") / 200, 0.3, 0.9), fx: (g, ok) => { g.court.rusvet += 1; if (ok) { M.ten = Math.max(0, M.ten - 2); return "Üç sancakbeyi keselerini aldı ve Manisa'dan uzaklaştı. Murad'ın etrafı boşalıyor."; } M.ten++; return "Beyler keseyi aldı… ve Murad'a gösterdi. Ağabeyin artık neyin peşinde olduğunu biliyor."; } },
      { t: "Hediye ve tatlı söz gönder", cost: 30, fx: g => { M.ten = Math.max(0, M.ten - 1); return "Murad'a samur kürk, cevahirli kılıç ve bir mektup gittin. Bir süre ses kesildi."; } },
      { t: "İstanbul'a getirt, gözetim altına al", chance: 0.7 + T(g, "siyasi") / 400, fx: (g, ok) => { if (ok) { M.st = "kafes"; M.ten = 0; return "Murad itiraz edemeden saraya getirildi. Artık bir köşkün içinde yaşıyor."; } muradRevolt(g, null, "Murad gelmeyi reddetti: \"Beni kafese mi koyacaksın? Gel de al!\""); return { text: "Murad emre uymadı ve ayaklandı!", revolt: true }; } },
      { t: "Suikast kur", need: ["cesaret", 25], fx: g => ({ text: "Karar verdin.", next: assassinScene(g) }) },
      { t: "Bekle ve izle", fx: g => { M.ten++; return "Bekliyorsun. Bostancıbaşı bir şey demiyor ama yüzü her şeyi söylüyor."; } },
    ],
  };
}
function muradCaught(g) {
  return {
    bg: "sefer", t: "Murad yakalandı", who: ["murad"], x: "İsyancı ordu dağıldı. Ağabeyin Murad zincirler içinde çadırına getirildi. Başı dik; gözleri seninkilere benziyor.\n\n\"Kardeşim. Ne yapacaksan yap.\"",
    ch: [
      { t: "İdam ettir", fx: g => { muradDies(g); fx.unrest(g, -0.04); fx.pres(g, 3); g.court.flags.valideKirgin = 1; return "Asi bir şehzade için Kanun açıktı. Kimse itiraz etmedi; Valide Sultan bile."; } },
      { t: "Kafese al", fx: g => { g.court.murad = { st: "kafes", ten: 0 }; return "Murad saraya, bekçili bir köşke götürüldü. Ağabeyini yendin; ama öldürmedin."; } },
      { t: "Bağışla ve Manisa'ya geri gönder", need: ["cesaret", 35], fx: g => { g.court.murad = { st: "manisa", ten: 2 }; fx.pres(g, 6); fx.allSad(g, -3); return "Herkes şaşkın. \"Padişah kardeşini bağışladı!\" Halk seviyor bunu; paşalar ise başlarını sallıyor."; } },
    ],
  };
}

// ---------- taht kavgası (şehzade yolu, cülustan önce)
// Şanslar tek yerde: hem sahne hem şehzadenin "Taht yolu" penceresi bunu kullanır.
export function successionOdds(traits, rels) {
  const t = id => Math.floor((traits || {})[id] || 10);
  const r = id => (rels || {})[id] || 30;
  const o = rels || {};
  const itb = o.itibar ?? 10;        // şehzadelikte kazanılan itibar: koşular, ödüller
  const yemin = o.yemin ? 1 : 0;     // Ferhad Ağa'nın yemini: Kütahya sipahisi arkanda
  const kulak = o.casus ? 1 : 0;     // Manisa'nın kulağı senin adamın: haberi önce sen alırsın
  const yol = o.yol || "";           // hocanın son sorusuna verdiğin cevap
  const yoruk = o.yoruk ? 1 : 0;     // Yörük beyinin dostluğu: yol boyu taze at, dağda atlı
  const adalet = o.adalet ? 1 : 0;   // arzuhal meclisinde adil hükümlerin: "adil şehzade" diye anılırsın
  return {
    at: { need: ["binicilik", 15], chance: clamp(0.25 + t("binicilik") / 120 + t("dayaniklilik") / 300 + itb / 600 + kulak * 0.06 + yemin * 0.04 + yoruk * 0.05, 0.15, 0.88) },
    mektup: { need: ["siyasi", 15], chance: clamp(0.2 + t("siyasi") / 110 + r("sokollu") / 250 + itb / 400 + kulak * 0.03 + adalet * 0.04, 0.15, 0.88) },
    bahsis: { need: ["sosyal", 15], chance: clamp(0.2 + t("sosyal") / 130 + t("siyasi") / 300 + itb / 250 + adalet * 0.03, 0.15, 0.85) },
    zehir: { chance: clamp(0.18 + t("siyasi") / 160 + t("gozlem") / 300 + r("anne") / 400 + (yol === "kanun" ? 0.04 : 0) + kulak * 0.04, 0.1, 0.8) },
    isyan: { need: ["cesaret", 30], chance: clamp(0.15 + (t("kuvvet") + t("cesaret")) / 260 + t("binicilik") / 500 + yemin * 0.08 + yoruk * 0.06, 0.1, 0.82) },
    teslim: { chance: clamp(0.05 + t("sosyal") / 400 + r("murad") / 500 + (yol === "merhamet" ? 0.06 : 0), 0.03, 0.4) },
  };
}
export function successionScene(traits, rels) {
  const O = successionOdds(traits, rels);
  const yemin = (rels || {}).yemin ? 1 : 0, kulak = (rels || {}).casus ? 1 : 0, yoruk = (rels || {}).yoruk ? 1 : 0;
  const crowned = (how, alive) => ({ crowned: true, muradAlive: alive, text: how });
  const second = () => ({
    bg: "gece", t: "Murad tahtta", who: ["bostanci", "valide"],
    x: "Murad İstanbul'a senden önce vardı ve III. Murad olarak tahta oturdu. İlk emri kardeşleri içindi. Kütahya'ya bostancılar yola çıktı; yanlarında bir kement var.\n\nBir gecen var. Belki iki.",
    adv: [["valide", "(Annenden gizli bir mektup) Oğlum, kaç. Ya da… Ne yaparsan yap, yaşa."], ["bostanci", "(Seni seven eski bir muhafız) Kapıda üç atlı var. Emrinizi bekliyoruz."]],
    ch: [
      { t: "Saray içinden suikast kur: Murad zehirlensin", chance: O.zehir.chance, fx: (g, ok) => ok ? crowned("Kırk gün sonra Topkapı'dan ulak geldi: \"Sultan Murad ani bir hastalıkla vefat etti. Divan sizi bekliyor.\" Kimse sormadı. Sen de anlatmadın.", false) : { gameover: true, text: "Aşçıbaşı sorguda her şeyi anlattı. Bostancılar Kütahya'ya vardı. Şehzade, kardeşlerinin yanına gömüldü." } },
      { t: "⚔ Kütahya'da ayaklan, İstanbul'a yürü", need: O.isyan.need, chance: O.isyan.chance, fx: (g, ok) => ok ? crowned("Germiyan sipahisi, Kütahya levendleri, Ferhad Ağa'nın talim ettiği yiğitler… İznik önünde Murad'ın ordusu dağıldı. Murad kaçarken yakalandı. İstanbul kapılarını sana açtı.", "esir") : { gameover: true, text: "Sakarya kıyısında yeniçerilerin karşısında ordun dağıldı. Seni zincirlere vurup İstanbul'a götürdüler." } },
      { t: "Kaç: Safevî sarayına sığın", fx: () => ({ gameover: true, exile: true, text: "Bir gece, üç atlıyla doğuya kaçtın. Kazvin'de Şah'ın misafiri, Osmanlı tahtının sürgün şehzadesi oldun. Yıllar sonra adın bir kroniklerde geçecek: 'Kütahya'dan kaçan şehzade'." }) },
      { t: "Teslim ol, merhamet dile", chance: O.teslim.chance, fx: (g, ok) => ok ? { gameover: true, spared: true, text: "Murad seni bağışladı — belki kardeşliğinizi hatırladığı için. Ömrünün geri kalanını sarayın bir köşkünde, kitaplar arasında geçireceksin. Taht ise artık bir hayal." } : { gameover: true, text: "Merhamet beklediğin kapı açılmadı. Kanun işledi." } },
    ],
  });
  return {
    bg: "gece", t: "Saltanat kavgası", who: ["valide", "sokollu", "murad", ...(yemin ? ["ferhad"] : kulak ? ["yahya"] : [])],
    x: "Aralık 1574. Gece yarısı Kütahya'ya gizli bir ulak geldi: Baban Sultan Selim vefat etti. Sokollu Paşa ölümü saklıyor; Manisa'ya, ağabeyin Murad'a ulak yolladı.\n\nMurad tahtın varisi. Ama tahtı İstanbul'a ilk varan alır. Ve Murad tahta çıkarsa kardeşlerini yaşatmaz.",
    adv: [["valide", "(Annenden mektup) Sokollu senin eniştendir. Kalbini kazanabilirsen…"], ["sokollu", "(Ulağın sözü) Paşa kimin tarafında olduğunu söylemedi. Ama devletin başı boş kalmasın istiyor."], ["murad", "Manisa'dan İstanbul'a dört gün. Kütahya'dan beş."], ...(yemin ? [["ferhad", "(Ferhad Ağa'dan) Yeminimi unutmadım, şehzadem. Kütahya sipahisi bir işaretinizi bekliyor; atlar eyerli."]] : []), ...(kulak ? [["yahya", "(Yahya'dan, gizlice) Murad'ın ulağı yola çıkmadan size haber verdim, şehzadem. Bir gün öndesiniz."]] : []), ...(yoruk ? [["yoruk", "(Karaca Bey'den) Obalarımız yol boyunca. Her konakta size taze at bağlı, şehzadem."]] : [])],
    ch: [
      { t: "⚔ At sür! Murad'dan önce İstanbul'a var", need: O.at.need, chance: O.at.chance, fx: (g, ok) => ok ? crowned("Dört gün dört gece at sürdün. Üsküdar'da kayığa bindiğinde Murad daha Mudanya'daydı. Sokollu sarayın kapısında bekliyordu: \"Hoş geldiniz, padişahım.\"", true) : { text: "Kar yolları kapadı. Bilecik'te öğrendin: Murad senden bir gün önce İstanbul'a girdi.", next: second() } },
      { t: "Sokollu'ya, eniştene mektup yaz", need: O.mektup.need, chance: O.mektup.chance, fx: (g, ok) => ok ? crowned("Sokollu mektubunu okudu, uzun süre düşündü. Sonra Murad'ın ulağını bir gün yolda oyalattı ve yeniçeri ağalarına senin adını verdi. Divan seni çağırdı.", true) : { text: "Sokollu cevap vermedi. Bir hafta sonra Murad'ın cülus haberi geldi.", next: second() } },
      { t: "Yeniçeri ağalarına bahşiş vaat et", need: O.bahsis.need, chance: O.bahsis.chance, fx: (g, ok) => ok ? crowned("Yeniçeriler kazan kaldırdı: \"Kütahya'daki şehzadeyi isteriz!\" Divan kalabalığa boyun eğdi.", true) : { text: "Vaatlerin Murad'ın keselerinin yanında sönük kaldı.", next: second() } },
      { t: "Murad'a biat et", fx: () => ({ text: "Ağabeyine biat mektubu yazdın.", next: second() }) },
    ],
  };
}

// ---------- cülus: 1566 güzü, Belgrad önleri. Yeniçeriler cülus bahşişi ister (tarihî).
export function culusScene() {
  return {
    bg: "sefer", t: "Cülus bahşişi", who: ["yeniceri", "sokollu"],
    x: "Belgrad önleri, 1566 güzü. Ordu Zigetvar'dan dönüyor; Kanunî'nin naaşı bir arabada, sen de yeni padişah olarak orduyu karşılamaya geldin.\n\nYeniçeriler yolunu kesti. Kazanlar ters çevrilmiş: \"Cülus bahşişi verilmeden padişah tanımayız!\" Sokollu yanına eğiliyor: \"Hazine sanıldığı kadar dolu değil, padişahım.\"",
    adv: [["sokollu", "Âdeti bozmayın ama keseyi bir anda da boşaltmayın. Ağaları ayrı ayrı razı edelim."], ["yeniceri", "Kılıcımız Zigetvar'da kan içti. Hakkımızı isteriz, padişahım!"]],
    ch: [
      { t: "Bahşişi tam ver: her kula kese kese akçe", cost: 70, fx: g => { fx.mor(g, 0.15); const C = g.court; C.disiplin = clamp((C.disiplin || 55) + 6, 0, 100); C.nizam = clamp((C.nizam || 55) + 2, 0, 100); return "Keseler dağıtıldı, kazanlar düzeltildi. Ocak sana \"Padişahım çok yaşa!\" diye bağırıyor. Ama hazine ilk gününden hafifledi; bu âdet her padişahta daha pahalıya gelecek."; } },
      { t: "Sokollu ağaları tek tek kazansın (yarı bahşiş)", cost: 30, chance: g => clamp(0.45 + ((g.court.p.sokollu || {}).sad || 60) / 250, 0.3, 0.85),
        fx: (g, ok) => { if (ok) { fx.mor(g, 0.06); fx.sad(g, "sokollu", 4); return "Sokollu gece boyunca ağaların çadırlarını dolaştı. Sabah kazanlar yerine kondu; bahşiş yarı fiyatına."; } fx.unrest(g, 0.06, 8); fx.gold(g, -25); g.court.disiplin = clamp((g.court.disiplin || 55) - 4, 0, 100); return "Ağalar razı oldu ama neferler olmadı. Ortaocak çadırları yağmaladı; sonunda bahşiş yine ödendi."; } },
      { t: "⚔ Bahşiş yok: \"Ulufeniz yeter!\"", chance: 0.3,
        fx: (g, ok) => { const C = g.court; if (ok) { C.disiplin = clamp((C.disiplin || 55) + 8, 0, 100); fx.pres(g, 4); return "Atının üstünden ocağa bağırdın. Bir an sessizlik oldu; sonra ön saftakiler başlarını eğdi. Bu sefer kazandın; ocak artık seni kolay sınayamaz."; }
          fx.unrest(g, 0.12, 14); fx.mor(g, -0.2); fx.gold(g, -45); C.nizam = clamp((C.nizam || 55) - 5, 0, 100); C.disiplin = clamp((C.disiplin || 55) - 8, 0, 100); return "Kazanlar kalktı. İstanbul kapısında vezirlerin konakları yağmalandı. Bahşiş iki katıyla ödendi; devletin nizamı ilk gününden sarsıldı."; } },
    ],
  };
}

// ---------- divan gündemleri
// ch: { t, need: [özellik, değer], cost (bin altın), chance, fx(g, ok) → metin }
const AG = [
  { id: "ulufe", rep: 30, cond: g => g.turn > 2, t: "Ulufe günü", who: ["yeniceri", "sokollu"],
    x: "Yeniçeri ağası divana geldi: \"Ulufeler geç kaldı, padişahım. Ocak huzursuz. Kazanlar bir kalkarsa…\"",
    adv: [["sokollu", "Ödeyelim, padişahım. Yeniçeriyle hazine kavgası olmaz."], ["sinan", "Her istediklerini verirseniz yarın daha fazlasını isterler."]],
    ch: [
      { t: "Tamamını öde", cost: 50, fx: g => { fx.mor(g, 0.15); fx.unrest(g, -0.04); return "Keseler dağıtıldı. Ocak'ta padişaha dualar ediliyor."; } },
      { t: "Ağalarını tek tek kazan", need: ["siyasi", 30], cost: 20, fx: g => { fx.mor(g, 0.08); fx.unrest(g, -0.02); return "Ağalar konaklarına davet edildi, birer kese aldılar. Ocak sakinleşti — yarı fiyatına."; } },
      { t: "Reddet: hazine boş", chance: 0.5, fx: (g, ok) => { if (ok) { fx.unrest(g, 0.03); return "Yeniçeriler söylendi ama kazan kaldırmadılar. Bu sefer."; } fx.unrest(g, 0.1, 12); fx.mor(g, -0.15); fx.gold(g, -30); return "Kazanlar kalktı! Atmeydanı'nda toplanan yeniçeriler iki vezirin konağını yağmaladı. Sonunda yine ödendi — fazlasıyla."; } },
    ] },
  { id: "selimiye", at: [1575, 3], to: 1576, cond: g => g.court.sehzade, t: "Mimar Sinan huzurda", who: ["sokollu"],
    x: "Koca Mimar Sinan Edirne'deki Selimiye'yi bitirdi: \"Ustalık eserim\" diyor. Şimdi senin adına bir külliye çizmek istiyor.",
    adv: [["sokollu", "Bir padişahın adını taş yaşatır. Ama hazine Kıbrıs'tan yeni çıktı."]],
    ch: [
      { t: "İstanbul'a büyük bir külliye yaptır", cost: 80, fx: g => { fx.pres(g, 10); fx.unrest(g, -0.04); g.court.bonus += 1; return "Temel atıldı. Yaşlı mimar sana tebessümle bakıyor: \"Ben ölürüm, padişahım; bu kubbe kalır.\""; } },
      { t: "Küçük bir mescit ve çeşme yeter", cost: 20, fx: g => { fx.pres(g, 3); return "Mütevazı ama zarif bir eser. Halk çeşmenin suyunu senin adınla içiyor."; } },
      { t: "Şimdi değil", fx: () => "Mimar Sinan eğilip çıktı. Çizimleri koltuğunun altında." },
    ] },
  { id: "rasathane", at: [1577, 2], t: "Takiyüddin'in rasathanesi", who: ["sokollu"],
    x: "Müneccimbaşı Takiyüddin Efendi Galata sırtlarına bir rasathane kurmak istiyor: Uluğ Bey'inkinden büyük, göklerin hesabını yeniden tutacak bir yapı.",
    adv: [["sokollu", "İlim devletin süsüdür, padişahım. Ben desteklerim."], ["lala", "Şeyhülislam bundan hoşlanmaz. Gökleri kurcalamak uğursuzluk getirir diyorlar."]],
    ch: [
      { t: "Rasathaneyi kur", cost: 40, fx: g => { g.court.flags.rasathane = 1; fx.pres(g, 6); return "Galata'da teleskoplar, usturlaplar, dev duvar kadranları… 1577 güzünde gökte bir kuyruklu yıldız göründü; Takiyüddin her gece onu ölçüyor."; } },
      { t: "Zeki adamdır; küçük bir oda ve maaş ver", need: ["zeka", 25], cost: 10, fx: g => { fx.pres(g, 2); return "Takiyüddin sarayda bir odada hesaplarına devam ediyor. Büyük yapı olmadı ama ilim sürüyor."; } },
      { t: "Reddet", fx: () => "Takiyüddin aletlerini sandıklara koydu." },
    ] },
  { id: "rasathane2", at: [1580, 1], cond: g => g.court.flags.rasathane, t: "Şeyhülislam'ın fetvası", who: ["sinan"],
    x: "Kuyruklu yıldızın ardından veba ve bozgun haberleri geldi. Şeyhülislam Kadızade fetva verdi: \"Rasathane uğursuzluk getirdi, yıkılmalıdır.\"",
    adv: [["sinan", "Ulemayla kavga etmeyin, padişahım. Bir yapı için değmez."]],
    ch: [
      { t: "Fetvaya uy, yıktır", fx: g => { fx.unrest(g, -0.03); return "Kılıç Ali Paşa'nın adamları bir gecede rasathaneyi yerle bir etti. Takiyüddin'in aletleri denize atıldı."; } },
      { t: "⚔ Rasathane yaşayacak", need: ["cesaret", 35], fx: g => { fx.unrest(g, 0.04); fx.pres(g, 8); g.court.bonus += 1; return "\"Gökleri okumak günah değil, ilimdir.\" Ulema homurdanıyor; ama Avrupa'dan bilginler İstanbul'a mektup yazmaya başladı."; } },
      { t: "Şeyhülislamı ikna et", need: ["zeka", 40], fx: g => { fx.pres(g, 5); return "Saatlerce konuştunuz; sonunda Şeyhülislam bir şart koştu: müneccimlik yapılmayacak, yalnızca takvim hesabı. Rasathane kaldı."; } },
    ] },
  { id: "fas", at: [1576, 1], to: 1577, t: "Faslı şehzadenin ricası", who: ["elci", "sinan"],
    x: "Faslı Şehzade Abdülmelik huzurda: \"Amcam tahtımı gasbetti. Bana Cezayir'den asker verin; Fas'ı Osmanlı'nın dostu yapayım, adınıza hutbe okutayım.\"",
    adv: [["sinan", "Fas'ı kazanırsak İspanya'nın ensesindeyiz. Gönderelim."], ["sokollu", "Az asker, büyük kazanç. Ama Fas uzak; söz tutulur mu?"]],
    ch: [
      { t: "Cezayir'den asker gönder", cost: 25, fx: g => { if (g.c.fas.alive) { fx.rel(g, "fas", 45); if (!g.c.osm.allies.includes("fas")) ally(g, "osm", "fas"); } fx.pres(g, 4); return "Cezayir beylerbeyi Ramazan Paşa'nın askerleri Fes'e girdi. Abdülmelik tahtta; Fas artık senin müttefikin."; } },
      { t: "Sadece para yardımı", cost: 10, fx: g => { fx.rel(g, "fas", 20); return "Bir kese altın Fas yolunda. Abdülmelik teşekkür ediyor; ama daha fazlasını umuyordu."; } },
      { t: "Bizi ilgilendirmez", fx: g => { fx.rel(g, "fas", -10); return "Elçi boynu bükük çıktı."; } },
    ] },
  { id: "ingiliz", at: [1579, 9], to: 1581, t: "Kraliçe Elizabeth'in mektubu", who: ["elci", "sokollu"],
    x: "İngiliz tüccar William Harborne, Kraliçe Elizabeth'in mektubunu sundu: İngiliz gemilerine Osmanlı limanlarında ticaret izni istiyor. Karşılığında kalay, kurşun ve barut — İspanya'ya karşı bir dost.",
    adv: [["sokollu", "İspanya'nın düşmanı bizim dostumuzdur. Venedik ve Fransa kıskanacak ama ticaret hazineyi doldurur."], ["kilicali", "Barut ve kalay tersaneye can verir, padişahım."]],
    ch: [
      { t: "Ahdname ver", fx: g => { g.court.bonus += 3; fx.rel(g, "ing", 30); fx.rel(g, "ven", -10); fx.rel(g, "fra", -10); fx.rel(g, "isp", -10); return "İngiliz gemileri Levant'a geliyor. Gümrük gelirleri arttı; tersaneye kalay ve kurşun akıyor."; } },
      { t: "İngiltere'ye İspanya'ya karşı ittifak öner", need: ["siyasi", 40], fx: g => { g.court.bonus += 2; fx.rel(g, "ing", 45); fx.rel(g, "isp", -20); if (g.c.ing.alive && !g.c.osm.allies.includes("ing")) ally(g, "osm", "ing"); return "Kraliçe'nin cevabı bir yıl sonra geldi: 'Putperest İspanyol'a karşı Tanrı'ya inanan iki hükümdar'. Tarihte olmayan bir ittifak doğdu."; } },
      { t: "Reddet: Fransız dostluğu yeter", fx: g => { fx.rel(g, "fra", 10); return "Harborne hayal kırıklığıyla Londra'ya döndü."; } },
    ] },
  { id: "tagsis", rep: 120, cond: g => g.y >= 1580 && g.c.osm.gold < incomeBase(g, "osm") * 3, t: "Hazine boşaldı", who: ["siyavus", "sokollu", "sinan"],
    x: "Defterdar Paşa defterleri açtı: \"Hazine dipte, padişahım. Gümüş Amerika'dan akıyor, akçenin değeri düşüyor. Askere maaş ödeyecek para yok.\" Bir öneri var: akçenin gümüşünü azaltmak.",
    adv: [["siyavus", "Akçeyi kırparsak bugün kurtuluruz; yarın asker eline geçen paranın değersiz olduğunu anlar."], ["sinan", "Zenginlerden müsadere edin. Kimin konağı çok büyükse…"]],
    ch: [
      { t: "Akçenin ayarını düşür (tağşiş)", fx: g => { fx.gold(g, 220); g.court.flags.tagsis = monthIdx(g); return "Darphanede yeni akçeler basılıyor: daha hafif, daha bakırlı. Hazine doldu. Şimdilik."; } },
      { t: "Avarız vergisi koy", need: ["siyasi", 30], fx: g => { fx.gold(g, 120); fx.unrest(g, 0.06, 18); return "Köylerden olağanüstü vergi toplanıyor. Halk homurdanıyor; ama akçe sağlam kaldı."; } },
      { t: "Sarayda tasarruf: harcamaları kes", need: ["sabir", 30], fx: g => { fx.gold(g, 70); fx.pres(g, -2); return "Sarayın mutfağından ahırına kadar her şey yarıya indi. Kimse memnun değil ama kimse aç da değil."; } },
    ] },
  { id: "beylerbeyi", cond: g => g.court.flags.tagsis && monthIdx(g) - g.court.flags.tagsis >= 24, t: "Beylerbeyi Vakası", who: ["yeniceri", "siyavus"],
    x: "Yeniçeriler bozuk akçeyle ödenen ulufeyi divanın önüne fırlattı: \"Bu akçe kaba, bu akçe bakır! Bunu bize veren Rumeli Beylerbeyi'nin başını isteriz!\" Kalabalık Topkapı'nın kapısına dayandı.",
    adv: [["siyavus", "Bir baş verirseniz yarın on baş isterler. Ama vermezseniz saray yanabilir."]],
    ch: [
      { t: "Beylerbeyinin başını ver", fx: g => { g.court.flags.tagsis = 0; fx.unrest(g, -0.05); fx.pres(g, -6); fx.allSad(g, -6); return "Beylerbeyi Mehmed Paşa'nın başı kalabalığa atıldı. Kazanlar indi. Ama bütün paşalar artık bir sonraki başın kendilerininki olabileceğini biliyor."; } },
      { t: "⚔ Sarayın kapısında kalabalıkla kendin konuş", need: ["cesaret", 40], chance: g => clamp(0.45 + T(g, "sosyal") / 200, 0.3, 0.9), fx: (g, ok) => { g.court.flags.tagsis = 0; if (ok) { fx.pres(g, 8); fx.mor(g, 0.1); fx.gold(g, -40); return "Bab-ı Hümayun'dan çıkıp kalabalığın karşısına dikildin. 'Hakkınızı sağlam akçeyle vereceğim' dedin. Sessizlik… sonra 'Padişahım çok yaşa!' Kazanlar indi."; } fx.unrest(g, 0.1); fx.pres(g, -8); return "Taşlar uçuştu; muhafızlar seni geri çekti. Sonunda baş da verildi, para da."; } },
      { t: "Sağlam akçeyle yeniden öde", cost: 90, fx: g => { g.court.flags.tagsis = 0; fx.mor(g, 0.1); return "Hazineden son sağlam akçeler çıkarıldı. Ocak yatıştı."; } },
    ] },
  { id: "celali", rep: 36, cond: g => g.y >= 1576 && g.c.osm.unrest > 0.04, t: "Anadolu'da celaliler", who: ["sinan", "siyavus"],
    x: "Anadolu'dan kara haberler: işsiz levendler, tımarını kaybetmiş sipahiler, kaçkın medrese talebeleri köyleri basıyor. Kadılar 'celali' diyor bunlara.",
    adv: [["sinan", "Asker gönderin, kafalarını kesin. Başka dilden anlamazlar."], ["siyavus", "Bunlar aç adamlar. Ordu yazarsak hem eşkıya biter hem asker kazanırız."]],
    ch: [
      { t: "Asker gönder, kökünü kazı", cost: 25, fx: g => { fx.unrest(g, -0.06); return "Anadolu'da darağaçları kuruldu. Yollar bir süre güvenli."; } },
      { t: "Affet, orduya yaz", need: ["siyasi", 30], fx: g => { fx.unrest(g, -0.05); const p = g.owner.ankara === "osm" ? "ankara" : "istanbul"; addArmy(g, "osm", p, 6000, { mor: 0.55 }); return "Beş bin levend, sancak altına yazıldı. Eşkıya dün yol kesiyordu; bugün senin askerin."; } },
      { t: "Kadılar halletsin", chance: 0.4, fx: (g, ok) => { if (ok) return "İş yerel olarak çözüldü."; fx.unrest(g, 0.06, 18); return "Kadılar bir şey yapamadı. Celaliler büyüyor."; } },
    ] },
  { id: "kazak", rep: 48, cond: g => g.y >= 1577 && g.c.leh.alive, t: "Kazak akınları", who: ["kilicali", "sinan"],
    x: "Özi Kazakları sandallarıyla Karadeniz'e açılıp Sinop kıyılarını yağmaladı. Lehistan kralı 'onlar benim tebaam değil' diyor.",
    adv: [["kilicali", "Karadeniz'e küçük bir filo koyalım; Özi'yi tahkim edelim."], ["sinan", "Lehistan'a ültimatom verin. Kazakları dizginlemezse sefer açarız."]],
    ch: [
      { t: "Özi kalesini güçlendir", cost: 30, fx: g => { if (g.owner.ozi === "osm") g.fort.ozi = Math.min(4, g.fort.ozi + 1); return "Özi'nin surları yükseliyor. Dinyeper ağzı artık daha güvenli."; } },
      { t: "Lehistan'a ültimatom", fx: g => { fx.rel(g, "leh", -20); if (roll(0.5) && g.c.leh.alive) { g.tributes.push({ from: "leh", to: "osm", amt: 30, once: true }); return "Kral Batory geri adım attı: tazminat gönderdi, birkaç Kazak hetmanını idam ettirdi."; } return "Lehistan sert cevap verdi. İlişkiler gerildi."; } },
      { t: "Kırım hanına yağma izni ver", fx: g => { fx.rel(g, "kir", 15); fx.rel(g, "leh", -15); fx.rel(g, "mos", -10); return "Tatar akıncıları Podolya'ya aktı. Kazaklar bir süre evlerini korumakla meşgul."; } },
    ] },
  { id: "tersane", rep: 60, cond: g => g.y >= 1572, t: "Tersane-i Âmire", who: ["kilicali"],
    x: "Kaptan-ı derya tersanede: \"İnebahtı'dan sonra bir kışta iki yüz kadırga yaptık. Şimdi yine yapabiliriz — kereste, zift ve para olursa.\"",
    adv: [["kilicali", "Denize hükmeden, kıyıya da hükmeder, padişahım."]],
    ch: [
      { t: "Kırk kadırga yaptır", cost: 70, fx: g => { const f = g.fleets.find(x => x.o === "osm" && x.p === "istanbul" && !x.path); if (f) f.n += 40; else g.fleets.push({ id: g.seq++, o: "osm", p: "istanbul", n: 40, mor: 0.8, path: null, carry: [] }); return "Kasımpaşa'da kırk yeni kadırga suya indi."; } },
      { t: "Kalyon da dene: Venedik ustası getir", need: ["zeka", 35], cost: 50, fx: g => { const k = pasha(g, g.court.kaptan); if (k) k.deniz = Math.min(10, k.deniz + 1); return "Venedikli bir usta yeni tip gemiler çiziyor. Kaptan-ı derya şüpheyle bakıyor ama gemiler daha hızlı."; } },
      { t: "Şimdilik yeter", fx: () => "Tersanede çekiçler sustu." },
    ] },
  { id: "veba", rep: 72, cond: g => g.y >= 1575 && roll(0.4), t: "İstanbul'da veba", who: ["hekim", "siyavus"],
    x: "Galata'da başlayan veba Suriçi'ne sıçradı. Mezarlıklar doluyor; tüccar gemileri limana girmekten korkuyor.",
    adv: [["hekim", "Hastaları ayırın, gemileri bekletin. Venedikliler buna karantina diyor."]],
    ch: [
      { t: "Gemileri kırk gün beklet, hastaları ayır", need: ["zeka", 25], cost: 15, fx: g => { g.c.osm.mp *= 0.95; return "Liman kırk gün kapalı kaldı. Ticaret durdu; ama salgın Galata'da kaldı."; } },
      { t: "Saray Edirne'ye taşınsın", cost: 10, fx: g => { g.c.osm.mp *= 0.85; fx.unrest(g, 0.03); return "Sen Edirne'de güvendesin; İstanbul ise kendi başına."; } },
      { t: "Dua ve sadaka", cost: 5, fx: g => { g.c.osm.mp *= 0.78; for (const a of g.armies) if (a.o === "osm" && a.p === "istanbul") a.n = Math.round(a.n * 0.88); return "Camiler doldu, sadakalar dağıtıldı. Veba üç ay sürdü ve binlerce can aldı."; } },
    ] },
  { id: "rekabet", at: [1579, 3], cond: g => pasha(g, "lala") && pasha(g, "sinan"), t: "İki paşa, bir divan", who: ["lala", "sinan"],
    x: "Lala Mustafa ile Koca Sinan divanda birbirine girdi. Lala, Gürcistan'daki aksaklıklar için Sinan'ı suçluyor; Sinan, Lala'yı 'bunak' diye aşağılıyor. Bütün divan sana bakıyor.",
    adv: [["lala", "Ben Kıbrıs'ı aldım. Bu adam Gürcistan'da kalelerimizi düşürdü."], ["sinan", "Kıbrıs'ı alırken kaç bin şehit verdiğini söylesin bir de."]],
    ch: [
      { t: "Lala Mustafa'nın yanında dur", fx: g => { fx.sad(g, "lala", 15); fx.sad(g, "sinan", -20); return "Sinan Paşa divandan çıkarken kapıyı çarptı."; } },
      { t: "Koca Sinan'ın yanında dur", fx: g => { fx.sad(g, "sinan", 15); fx.sad(g, "lala", -20); return "Lala Mustafa'nın gözleri öfkeyle yanıyor. 'Bu yaşımda bir Arnavut'a mı yenileceğim?'"; } },
      { t: "⚔ İkisini de sustur: \"Bu divan benim!\"", need: ["cesaret", 35], fx: g => { fx.sad(g, "lala", 3); fx.sad(g, "sinan", 3); fx.pres(g, 3); return "Kubbealtı sustu. İki ihtiyar paşa önlerine baktı. O günden sonra divanda sesini yükselten olmadı."; } },
      { t: "İkisini barıştır", need: ["sosyal", 35], fx: g => { fx.sad(g, "lala", 6); fx.sad(g, "sinan", 6); return "İkisini akşam yemeğine davet ettin. Ertesi gün divanda birbirlerine 'kardeşim' dediler — dişlerinin arasından."; } },
    ] },
  { id: "safbaris", cond: g => g.y >= 1581 && atWar(g, "osm", "saf") && (g.c.osm.ws && g.c.osm.ws.saf || 0) < 3 && pasha(g, "sokollu"), rep: 36, t: "Sokollu: şark savaşı bitmeli", who: ["sokollu", "sinan"],
    x: "Sokollu Paşa (tarihte bu günleri göremeyen adam) söz istedi: \"Padişahım, İran savaşı hazineyi kuruttu. Kafkasya'nın dağlarında asker eriyor. Şah barışa hazır; Tiflis ve Şirvan'ı bırakırsa…\"",
    adv: [["sokollu", "Kazanabileceğimiz kadarını alalım; gerisi hayal."], ["sinan", "Barış zayıflıktır. Tebriz'i almadan dönmeyelim."]],
    ch: [
      { t: "Barış elçisi gönder", fx: g => { makePeace(g, "osm", "saf"); fx.gold(g, 40); return "Kazvin'den gelen elçi barışı imzaladı. Kafkasya'da tüfekler sustu."; } },
      { t: "Savaş sürsün", fx: g => { fx.sad(g, "sokollu", -5); fx.sad(g, "sinan", 5); return "Sokollu başını eğdi. Sinan gülümsedi."; } },
    ] },
  { id: "kardes74", at: [1574, 12], cond: g => g.court.flags.kardesKatli, t: "Yeni padişahın kardeşleri", who: ["sokollu", "valide"],
    x: "Sultan III. Murad tahta çıktı. Sarayda beş küçük şehzade var: Mustafa, Osman, Süleyman, Abdullah, Cihangir. Fatih Kanunu açık. Gelenek, bu gece yerine getirilmesini istiyor.",
    adv: [["sokollu", "Devletin bekası için… Ama karar padişahımızındır."], ["valide", "Onlar daha çocuk!"]],
    ch: [
      { t: "Kanunu uygula", fx: g => { g.court.flags.kardesKatli = 0; fx.unrest(g, -0.02); return "Sabah, beş küçük tabut babalarının türbesine götürüldü. İstanbul halkı ağladı."; } },
      { t: "⚔ Çocuklar yaşasın", need: ["cesaret", 20], fx: g => { g.court.flags.kardesKatli = 0; g.court.flags.sehzadeler = 5; fx.pres(g, 4); return "Kanun bu gece işlemedi. Beş şehzade sarayın bir köşkünde büyüyecek. Paşalar endişeli: 'Bir gün biri taht ister.'"; } },
    ] },
  { id: "sehzadeIsyan", rep: 60, cond: g => g.court.flags.sehzadeler > 0 && g.y >= 1580 && roll(0.25), t: "Bir şehzade kaçtı", who: ["bostanci"],
    x: "Sarayda büyüyen şehzadelerden biri, yanına aldığı birkaç ağayla kaçtı. Anadolu'da 'gerçek padişah' olduğunu iddia ediyor.",
    ch: [
      { t: "Peşine ordu gönder", fx: g => { g.court.flags.sehzadeler--; g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true); addArmy(g, "reb", g.owner.konya === "osm" ? "konya" : "ankara", 14000, { mor: 0.7 }); fx.unrest(g, 0.05); return "İsyancı şehzadenin ordusu Konya'da toplandı. Bastır onu!"; } },
      { t: "Affet, sancak ver", need: ["siyasi", 35], fx: g => { g.court.flags.sehzadeler--; fx.unrest(g, 0.02); return "Şehzadeye uzak bir sancak verildi. Şimdilik sakin."; } },
    ] },
];
function agendaScene(g, A) {
  const adv = (A.adv || []).filter(([id]) => !PASHAS[id] || pasha(g, id));
  const who = (A.who || []).filter(id => !PASHAS[id] || pasha(g, id));
  return { bg: "divan", t: A.t, x: A.x, who: who.length ? who : alivePashas(g).slice(0, 2), adv, ch: A.ch, divan: true };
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
    bg: "divan", t: office === "sadr" ? "Sadaret mührü kime?" : "Kaptan-ı deryalık kime?", who: list.slice(0, 3),
    x: office === "sadr" ? "Sadrazamlık boş. Mühür, devletin ikinci adamının elinde olmalı. Sadrazamın siyaset becerisi hazineyi ve divanı etkiler." : "Donanmanın başı boş. Kaptan-ı deryanın deniz becerisi, deniz savaşlarında bütün donanmana güç katar.",
    ch: [...list.slice(0, 5).map(id => { const P = g.court.p[id]; return { t: PASHAS[id].short + " (siyaset " + P.siyaset + ", deniz " + P.deniz + ", sadakat " + Math.round(P.sad) + ")", fx: g => { setOffice(g, office, id); return PASHAS[id].name + (office === "sadr" ? " mührü öptü ve koynuna koydu." : " tersaneye indi; sancak direğe çekildi."); } }; }),
      { t: "Şimdilik boş kalsın", fx: () => "Makam bir süre daha boş kalacak. Divan bekliyor." }],
  };
}
export function setOffice(g, office, id) {
  const C = g.court, prev = office === "sadr" ? C.sadr : C.kaptan;
  if (prev && prev !== id) fx.sad(g, prev, -12);
  if (office === "sadr") { if (C.kaptan === id) C.kaptan = null; C.sadr = id; } else { if (C.sadr === id) C.sadr = null; C.kaptan = id; }
  fx.sad(g, id, 10);
  logEv(g, PASHAS[id].short + (office === "sadr" ? " sadrazam" : " kaptan-ı derya"), PASHAS[id].name + (office === "sadr" ? " sadrazamlığa getirildi." : " kaptan-ı deryalığa getirildi."), "olay", ["osm"]);
}
export function dismiss(g, id) {
  const C = g.court;
  if (C.sadr === id) C.sadr = null; if (C.kaptan === id) C.kaptan = null;
  fx.sad(g, id, -20);
  logEv(g, PASHAS[id].short + " azledildi", PASHAS[id].name + " makamından azledildi.", "olay", ["osm"]);
}
// Siyaseten katl: malına el konur, diğer paşalar korkar.
export function execute(g, id) {
  const P = g.court.p[id]; if (!P || !P.alive) return 0;
  const loot = Math.round((40 + rnd(0, 60) + (P.siyaset + P.sevk) * 4) * goldScale(g));
  P.alive = false; P.cause = "idam";
  for (const a of g.armies) if (a.gen === id) { a.gen = null; a.mor = Math.max(0.2, a.mor - 0.2); }
  if (g.court.sadr === id) g.court.sadr = null; if (g.court.kaptan === id) g.court.kaptan = null;
  g.c.osm.gold += loot; fx.allSad(g, -10); fx.unrest(g, 0.02);
  logEv(g, PASHAS[id].short + " idam edildi", PASHAS[id].name + " siyaseten katledildi; malına el konuldu (" + loot + " bin altın).", "hukumdar", ["osm"]);
  return loot;
}
export function assignGen(g, aid, id) {
  for (const a of g.armies) if (a.gen === id) a.gen = null;
  const a = g.armies.find(x => x.id === aid); if (!a) return;
  if (a.gen && a.gen !== id) a.gen = null;
  a.gen = id;
  if (id === "sultan") { a.mor = Math.min(1, a.mor + 0.15); logEv(g, "Padişah sefere çıktı", "Padişah bizzat ordunun başına geçti. Askerin morali yükseldi.", "olay", ["osm"]); }
  else fx.sad(g, id, 3);
}

// ---------- aylık işleyiş: tarih + kararlarının sonuçları
export function courtMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm") return;
  const now = monthIdx(g);
  // yeni yükselen paşalar
  for (const id in PASHAS) {
    const P = C.p[id];
    if (!P.up && now >= mi(PASHAS[id].from, 1)) { P.up = true; logEv(g, PASHAS[id].short + " yükseliyor", PASHAS[id].name + ": " + PASHAS[id].bio, "olay", ["osm"]); }
  }
  // savaş sonuçları: paşalar deneyim kazanır ya da şehit düşer
  for (const b of R.battles) if (b.kind === "land" && b.gens) for (const side of ["A", "B"]) for (const gid of b.gens[side]) {
    const P = pasha(g, gid); if (!P || !PASHAS[gid] && gid !== "sultan") continue;
    const lost = b.win !== side;
    if (lost && gid === "sultan") { if (roll(0.08)) { fx.unrest(g, 0.06); R.events.push({ court: { bg: "sefer", t: "Padişah yaralandı!", who: ["hekim"], x: "Bozgunda bir ok omzuna saplandı. Hekimler okun ucunu çıkardı; yaşıyorsun. Ama ordugâhta 'padişah öldü' dedikodusu bir gün boyunca dolaştı.", ch: [{ t: "Ayağa kalk", main: true }] } }); } continue; }
    if (lost && roll(0.1)) { killPasha(g, R, gid, "şehit", PASHAS[gid].name + " bozgunda, ordusunun geri çekilişini korurken şehit düştü."); continue; }
    if (!lost && roll(0.3) && P.sevk < 10) { P.sevk++; fx.sad(g, gid, 3); }
  }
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
    if (P.sad < 15) {
      const A = armyOfPasha(g, id);
      if (A && roll(0.06)) {
        A.o = "reb"; A.path = []; g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true);
        logEv(g, PASHAS[id].short + " isyan etti", PASHAS[id].name + " ordusuyla birlikte isyan bayrağı açtı.", "savas", ["osm", "reb"]);
        R.events.push({ court: { bg: "sefer", t: PASHAS[id].short + " isyan etti!", who: [id], x: PASHAS[id].name + " " + PROV[A.p].name + " civarında ordusuyla isyan bayrağı açtı: \"Padişahın etrafı hainlerle dolu!\" Ona fazla yüklendin; şimdi bedelini ödüyorsun.", ch: [{ t: "Asiyi bastır", main: true }] } });
      } else if (!A && roll(0.02)) {
        P.alive = false; P.cause = "firar"; if (C.sadr === id) C.sadr = null; if (C.kaptan === id) C.kaptan = null;
        logEv(g, PASHAS[id].short + " kaçtı", PASHAS[id].name + " bir gece İstanbul'dan kaçtı; Safevî sarayına sığındığı söyleniyor.", "olay", ["osm", "saf"]);
      }
    }
  }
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
    } else if ((M.st === "isyan" && !g.armies.some(a => a.gen === "murad")) || M.st === "esir") { M.st = "yakalandi"; R.events.push({ court: muradCaught(g) }); }
    else if (M.st === "kafes" && roll(0.008)) { M.st = "manisa"; M.ten = 2; R.events.push({ court: { bg: "gece", t: "Murad kaçtı!", who: ["bostanci"], x: "Bekçiler uyurken Murad köşkten kaçtı; Üsküdar'dan bir kayıkla Anadolu'ya geçtiği söyleniyor. Manisa'ya gidiyor olmalı.", ch: [{ t: "Ara, bul!", main: true }] } }); }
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
  return have >= v ? null : TRAIT_TR[tr] + " " + v + " gerekir (sende " + have + ")";
};
export const TRAIT_TR = { zeka: "Zekâ", gozlem: "Gözlem", sabir: "Sabır", kuvvet: "Kuvvet", dayaniklilik: "Dayanıklılık", binicilik: "Binicilik", cesaret: "Cesaret", sosyal: "Sosyal beceri", siyasi: "Siyasî bilgi" };
export { pct as chancePct };
void COUNTRIES;

// ============================================================ devlet idaresi (0.12)
// Oyunun özü: çöküşe giden bir devleti kurtarabilir misin? Nizam her ay biraz aşınır; kararların onu tutar ya da yıkar.
const avgSat = C => SECTORS.reduce((t, s) => t + C.sat[s[0]], 0) / SECTORS.length;
export const nizamWord = v => v >= 75 ? "Sağlam" : v >= 55 ? "Ayakta" : v >= 38 ? "Sarsılıyor" : v >= 20 ? "Çöküşte" : "Yıkılmak üzere";
export function idareMonth(g, R) {
  const C = ensureCourt(g), k = g.c.osm, now = monthIdx(g);
  // vergi memnuniyeti: oran ve yapılar
  const bonus = { tarim: 0, ticaret: 0, zanaat: 0 };
  for (const p in C.bld) if (g.owner[p] === "osm") for (const b in C.bld[p]) { const f = BUILDING[b] && BUILDING[b].fx || {}; for (const key in bonus) if (f[key]) bonus[key] += f[key]; }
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
    - (debtHeavy ? 0.35 : 0) - (k.gold < 0 ? 0.6 : 0) - (C.pol.saray === "satafat" ? 0.08 : C.pol.saray === "tasarruf" ? -0.04 : 0);
  C.nizam = clamp(C.nizam + d, 0, 100);
  // tarih: grafikler için
  C.hist.push({ i: now, gold: Math.round(k.gold), inc: Math.round(k.lastInc || income(g, "osm")), exp: Math.round(k.lastUp || upkeep(g, "osm")), nizam: Math.round(C.nizam), debt: Math.round(C.debt) });
  if (C.hist.length > 48) C.hist.shift();
  // eşik olayları
  if (C.nizam <= 0 && !C.collapsed) {
    C.collapsed = 1;
    R.events.push({ court: { bg: "gece", t: "Devlet çöktü", who: ["yeniceri"], over: true, x: "Hazine boş, ocak azgın, Anadolu celalilerin elinde. Yeniçeriler kazan kaldırdı ve sarayı bastı. Şeyhülislam'ın fetvasıyla tahttan indirildin.\n\nTarih bu kez devletin çöküşünü seninle yazdı.", ch: [{ t: "Kaderi kabul et", main: true }] } });
    return;
  }
  if (C.disiplin < 28 && roll(0.12)) R.events.push({ court: crisisScene(g, "zorbalik") });
  else if (C.sat.cizye < 28 && roll(0.1)) R.events.push({ court: crisisScene(g, "balkan") });
  else if (C.sat.tarim < 28 && roll(0.1)) R.events.push({ court: crisisScene(g, "celaliTax") });
  else if ((C.sat.ticaret < 28 || C.sat.zanaat < 28) && roll(0.1)) R.events.push({ court: crisisScene(g, "esnaf") });
}

// ---------- beklenmedik olaylar
const CRISES = ["yangin", "deprem", "kitlik", "kalpazan", "casus", "beylerbeyi", "haracGecik", "kuyruklu", "hazine"];
function crisisScene(g, id) {
  const C = g.court, sc = s => ({ bg: "divan", divan: true, ...s });
  if (id === "yangin") return sc({ bg: "gece", t: "İstanbul yanıyor", who: ["yeniceri", "siyavus"], x: "Gece yarısı Cibali'de başlayan yangın poyrazla Unkapanı'na sıçradı. Binlerce ahşap ev, dükkanlar, bir cami… Yeniçeriler yangın söndürme işini yağmaya çevirdi diyorlar.",
    adv: [["siyavus", "Hazineden yardım edersek halk sizi unutmaz."], ["yeniceri", "Askerim yangına girdi, padişahım! Bir iki çuval kayboldıysa…"]],
    ch: [
      { t: "Hazineden yeniden inşa et", cost: 14, fx: g => { fx.unrest(g, -0.03); C.sat.ticaret = clamp(C.sat.ticaret + 8, 0, 100); C.nizam += 1.5; return "Kalfalar, kerestecilerin önünde kuyruk oldu. Bir yıl içinde mahalleler taş temellerle yeniden yükseldi."; } },
      { t: "Yağmacı yeniçerileri cezalandır", need: ["cesaret", 25], fx: g => { C.disiplin = clamp(C.disiplin + 7, 0, 100); fx.mor(g, -0.05); return "Üç yeniçeri Atmeydanı'nda falakaya yatırıldı; ocak homurdandı ama düzen geldi."; } },
      { t: "Vakıflar ve esnaf halletsin", fx: g => { fx.unrest(g, 0.04, 8); C.sat.ticaret = clamp(C.sat.ticaret - 10, 0, 100); return "Esnaf dükkanını kendi parasıyla kurmaya çalışıyor. Padişahı soran çok."; } },
    ] });
  if (id === "deprem") return sc({ bg: "gece", t: "Yer sarsıldı", who: ["hekim"], x: "Sabaha karşı İstanbul ve Bursa sallandı. Surlarda yarıklar, yıkılan minareler, enkaz altında kalanlar…",
    ch: [
      { t: "Surları ve camileri onart", cost: 16, fx: g => { if (g.owner.istanbul === "osm") g.fort.istanbul = Math.max(g.fort.istanbul, 3); C.nizam += 1; fx.unrest(g, -0.02); return "Mimarbaşı'nın ekipleri aylarca çalıştı. Şehir yaralarını sardı."; } },
      { t: "Yalnızca imaretlerden çorba dağıt", cost: 4, fx: g => { fx.unrest(g, 0.01); return "Açlar doyuruldu; ama yıkıklar yerinde duruyor."; } },
    ] });
  if (id === "kitlik") return sc({ t: "Anadolu'da kıtlık", who: ["siyavus", "sinan"], x: "Kuraklık iki yıldır sürüyor. Konya ovasında buğday yok; İstanbul'da ekmeğin fiyatı iki katına çıktı. Fırıncılar narhı tutmuyor.",
    adv: [["siyavus", "Mısır'dan buğday getirelim, devlet ambarlarını açalım."], ["sinan", "Narhı bozan fırıncıyı dükkanının önünde asarsanız fiyat düşer."]],
    ch: [
      { t: "Ambarları aç, Mısır buğdayı getir", cost: 12, fx: g => { C.sat.tarim = clamp(C.sat.tarim + 12, 0, 100); fx.unrest(g, -0.03); return "Kadırgalar İskenderiye'den buğday taşıyor. Ekmek ucuzladı."; } },
      { t: "Narhı zorla uygulat", fx: g => { C.sat.ticaret = clamp(C.sat.ticaret - 12, 0, 100); C.rusvet = clamp(C.rusvet - 3, 0, 100); return "Muhtesibler fırınları denetliyor; birkaç fırıncı kulağından kapıya çivilendi. Fiyat düştü, esnaf küstü."; } },
      { t: "Öşrü bu yıl affet", fx: g => { C.sat.tarim = clamp(C.sat.tarim + 20, 0, 100); g.c.osm.gold -= Math.round(incomeBase(g, "osm") * 1.5); return "Köylü bu yıl vergi vermeyecek. Hazine sarsıldı; ama köyler boşalmadı."; } },
    ] });
  if (id === "kalpazan") return sc({ bg: "gece", t: "Kalpazanlar", who: ["bostanci"], x: "Çarşıda bakırı gümüşle kaplanmış sahte akçeler dolaşıyor. İzler darphanedeki bir kâtibe uzanıyor olabilir.",
    ch: [
      { t: "Kâtibi takip ettir", chance: g => clamp(0.4 + T(g, "gozlem") / 150, 0.3, 0.92), fx: (g, ok) => { if (ok) { C.rusvet = clamp(C.rusvet - 6, 0, 100); fx.gold(g, 10); return "Kâtip, gece yarısı Galata'da bir kuyumcuyla yakalandı. Kalıplar ele geçirildi; çetenin malları hazineye kaldı."; } C.rusvet += 3; return "Kâtip izini kaybettirdi. Sahte akçe çoğalıyor."; } },
      { t: "Darphaneyi baştan yeniden düzenle", need: ["zeka", 30], cost: 8, fx: g => { C.rusvet = clamp(C.rusvet - 8, 0, 100); C.sat.ticaret = clamp(C.sat.ticaret + 4, 0, 100); return "Yeni kalıplar, yeni mühürler, yeni kâtipler. Sahte akçe tanınır oldu."; } },
      { t: "Önemseme", fx: g => { C.rusvet += 4; C.sat.ticaret = clamp(C.sat.ticaret - 6, 0, 100); return "Çarşıda kimse akçeye güvenmiyor; tüccar Venedik dukasıyla alışveriş etmeye başladı."; } },
    ] });
  if (id === "casus") return sc({ bg: "gece", t: "Bir casus", who: ["bostanci", "elci"], x: "Bostancılar Galata'da, Venedik balyosunun adamlarından birini Tersane'nin planlarıyla yakaladı.",
    ch: [
      { t: "İdam ettir", fx: g => { fx.rel(g, "ven", -15); fx.pres(g, 2); return "Casus Galata surlarından sarkıtıldı. Balyos protesto mektubu yazdı."; } },
      { t: "Fidye karşılığı geri ver", fx: g => { fx.gold(g, 8); fx.rel(g, "ven", 5); return "Balyos ağır bir kese ödedi ve adamını aldı."; } },
      { t: "Onu kendi adamın yap", need: ["siyasi", 35], fx: g => { fx.rel(g, "ven", -2); C.flags.casus = 1; g.c.osm.pres += 3; return "Casus artık iki efendiye hizmet ediyor. Venedik'in mektupları önce senin masana geliyor."; } },
    ] });
  if (id === "beylerbeyi") {
    const far = ["bagdat", "yemen", "basra", "habes", "lahsa", "cezayir", "trablusgarp"].filter(p => g.owner[p] === "osm");
    if (!far.length) return null;
    const p = far[Math.floor(Math.random() * far.length)];
    return sc({ t: PROV[p].name + " beylerbeyi", who: ["sinan", "siyavus"], x: PROV[p].name + " beylerbeyi iki yıldır İstanbul'a irsaliye göndermiyor. Kendi adına sikke kestirdiği, yerel beylerle evlilik ittifakları kurduğu söyleniyor.",
      adv: [["sinan", "Bir ordu gönderin, başını getireyim."], ["siyavus", "Uzak eyalet, pahalı sefer. Bir kese ve bir hil'at belki onu yola getirir."]],
      ch: [
        { t: "Bahşiş ve hil'at gönder, gönlünü al", cost: 10, chance: 0.75, fx: (g, ok) => { if (ok) { fx.gold(g, 6); C.rusvet += 1.5; return "Beylerbeyi hil'ati giydi, irsaliyeyi yolladı. Ama herkes, isyanın kârlı olduğunu öğrendi."; } revoltProv(g, p); return "Bahşişi aldı ama yine göndermedi. Ordusunu büyütüp isyan bayrağı açtı!"; } },
        { t: "Azlet, yerine sadık bir bey ata", need: ["siyasi", 25], chance: 0.6, fx: (g, ok) => { if (ok) { C.nizam += 1.5; return "Azil fermanı okundu; beylerbeyi boyun eğip İstanbul'a döndü."; } revoltProv(g, p); return "Ferman okununca kılıcını çekti. " + PROV[p].name + " isyanda!"; } },
        { t: "Görmezden gel", fx: g => { C.nizam -= 2; C.rusvet += 2; return "Uzak eyaletlerdeki beylerbeyleri birbirine bakıyor: 'Ödemesek ne olur?'"; } },
      ] });
  }
  if (id === "haracGecik") return sc({ t: "Habsburg harâcı gecikti", who: ["sokollu", "sinan"], x: "Edirne Antlaşması'na göre Habsburg imparatoru her yıl otuz bin duka 'hediye' göndermeli. Bu yıl gelmedi. Elçi 'yol kötüydü' diyor.",
    adv: [["sinan", "Bir akın gönderin, yolun nasıl düzeldiğini görsünler."], ["sokollu", "Elçiyi sıkıştırın; ama savaşa gerek yok."]],
    ch: [
      { t: "Elçiyi Yedikule'ye kapat", need: ["cesaret", 25], fx: g => { fx.gold(g, 12); fx.rel(g, "alm", -15); return "Elçi iki ay zindanda kaldı; para üçüncü ayda geldi."; } },
      { t: "Sabret, gelecek yıl iki katını iste", need: ["sabir", 25], fx: g => { fx.gold(g, 16); return "Ertesi yıl kervan, iki yılın 'hediyesi'yle geldi."; } },
      { t: "Akıncıları sal", fx: g => { fx.rel(g, "alm", -25); fx.gold(g, 6); C.disiplin = clamp(C.disiplin + 3, 0, 100); return "Akıncılar Steiermark'a girdi, ganimetle döndü. Viyana tetikte."; } },
    ] });
  if (id === "kuyruklu") return sc({ bg: "gece", t: "Gökte bir işaret", who: ["hekim"], x: "Batı semasında kuyruklu bir yıldız belirdi. Müneccimler fal açıyor; vaizler 'kıyamet alameti' diye bağırıyor. Halk korkuyor.",
    ch: [
      { t: "Müneccimbaşı'na hesabını yaptır, halka ilan et", need: ["zeka", 25], fx: g => { fx.unrest(g, -0.02); fx.pres(g, 2); return "'Bu bir yıldızdır, hesabı bellidir' dendi. Korku dindi."; } },
      { t: "Dualar ve kurbanlar", cost: 3, fx: g => { fx.unrest(g, -0.01); return "Camilerde dualar okundu, kurbanlar kesildi."; } },
      { t: "Önemseme", fx: g => { fx.unrest(g, 0.03, 6); return "Vaizler bağırmaya devam ediyor."; } },
    ] });
  if (id === "hazine") return sc({ t: "Hazineden zimmet", who: ["siyavus"], x: "Defterdarlık kâtiplerinden biri yıllardır hazineden pay alıyormuş. Defterler yanlış; kim bilir başka kim karışmış.",
    adv: [["siyavus", "Bir kâtibi asarsınız, ama işin içinde bir vezir de olabilir."]],
    ch: [
      { t: "Derin soruşturma aç", need: ["siyasi", 30], cost: 5, fx: g => { C.rusvet = clamp(C.rusvet - 10, 0, 100); fx.gold(g, 14); fx.allSad(g, -3); return "Soruşturma iki vezirin kethüdasına kadar uzandı. Paralar hazineye döndü; paşalar tedirgin."; } },
      { t: "Kâtibi cezalandır, kapat", fx: g => { C.rusvet = clamp(C.rusvet - 3, 0, 100); return "Kâtip sürgüne gitti. Asıl kim aldı, bilinmiyor."; } },
    ] });
  if (id === "zorbalik") return sc({ t: "Yeniçeri zorbalığı", who: ["yeniceri"], x: "Disiplini bozulan yeniçeriler çarşıda esnafı haraca bağlıyor, kahvehanelerde 'padişahı biz tahta çıkardık' diye bağırıyor.",
    ch: [
      { t: "Ağayı azlet, elebaşlarını cezalandır", need: ["cesaret", 30], chance: g => clamp(0.55 + T(g, "cesaret") / 200, 0.4, 0.9), fx: (g, ok) => { if (ok) { C.disiplin = clamp(C.disiplin + 15, 0, 100); C.sat.ticaret = clamp(C.sat.ticaret + 6, 0, 100); return "Yeni ağa ocağı sıkı tuttu. Çarşı nefes aldı."; } fx.unrest(g, 0.08); C.disiplin -= 5; return "Kazanlar kalktı! Ocak yeni ağayı kabul etmedi. Sonunda geri adım attın."; } },
      { t: "Bahşişle yatıştır", cost: 12, fx: g => { C.disiplin = clamp(C.disiplin + 4, 0, 100); C.rusvet += 2; return "Keseler dağıtıldı. Bir süre sessizlik. Ama ocak, bağırınca para geldiğini öğrendi."; } },
      { t: "Kışla ve talimle düzelt", cost: 8, fx: g => { C.disiplin = clamp(C.disiplin + 8, 0, 100); return "Yeniçeriler sabahları talim meydanında. Akşamları yorgunluktan kimse çarşıya inmiyor."; } },
    ] });
  if (id === "balkan") return sc({ t: "Balkan köylerinde huzursuzluk", who: ["sokollu", "sinan"], x: "Ağır cizye ve devşirme yüzünden Hersek ve Bosna köylerinde dağa çıkanlar var. Venedik bu haydutlara silah satıyor.",
    ch: [
      { t: "Cizyeyi indir", fx: g => { C.tax.cizye = Math.max(2, C.tax.cizye - 2); C.sat.cizye = clamp(C.sat.cizye + 12, 0, 100); return "Cizye iki puan indirildi. Köylere ferman okundu."; } },
      { t: "Asker gönder", fx: g => { fx.unrest(g, -0.02); C.sat.cizye = clamp(C.sat.cizye - 6, 0, 100); return "Dağlar tarandı. Haydutlar dağıldı; nefret kaldı."; } },
    ] });
  if (id === "celaliTax") return sc({ t: "Köyler boşalıyor", who: ["siyavus"], x: "Ağır öşür yüzünden köylüler topraklarını bırakıp şehirlere ya da celali çetelerine kaçıyor.", ch: [
    { t: "Öşrü indir", fx: g => { C.tax.tarim = Math.max(5, C.tax.tarim - 2); C.sat.tarim = clamp(C.sat.tarim + 10, 0, 100); return "Öşür indirildi. Köylü tarlasına dönüyor."; } },
    { t: "Kaçan köylüyü geri getirt", fx: g => { fx.unrest(g, 0.04); return "Subaşılar köylüleri zorla toprağa bağladı. Celali saflarına katılan arttı."; } },
  ] });
  if (id === "esnaf") return sc({ t: "Loncalar ayakta", who: ["siyavus"], x: "Ağır bac ve ihtisab vergisine kızan esnaf dükkanlarını kapattı. Çarşı sessiz.", ch: [
    { t: "Vergiyi indir", fx: g => { C.tax.ticaret = Math.max(1, C.tax.ticaret - 1); C.tax.zanaat = Math.max(1, C.tax.zanaat - 1); C.sat.ticaret += 12; C.sat.zanaat += 12; return "Kepenkler açıldı."; } },
    { t: "Lonca kethüdalarını kazan (bahşiş)", cost: 6, fx: g => { C.sat.ticaret += 8; C.sat.zanaat += 8; C.rusvet += 1.5; return "Kethüdalar keseyi aldı, esnafı ikna etti."; } },
  ] });
  return null;
}
function revoltProv(g, p) {
  g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true);
  g.owner[p] = "reb"; g.rebFrom = g.rebFrom || {}; g.rebFrom[p] = "osm";
  addArmy(g, "reb", p, 9000, { mor: 0.8 });
  logEv(g, PROV[p].name + " isyanda", PROV[p].name + " beylerbeyi İstanbul'a baş kaldırdı.", "savas", ["osm", "reb"]);
}
export function maybeCrisis(g, R) {
  const C = g.court; if (!C || C.collapsed) return;
  const now = monthIdx(g);
  if (C.crisisNext && now < C.crisisNext) return;
  if (!roll(0.13 + Math.max(0, 50 - C.nizam) / 400)) return;
  const pool = CRISES.filter(id => C.done["cr_" + id] == null || now - C.done["cr_" + id] > 30);
  if (!pool.length) return;
  const id = pool[Math.floor(Math.random() * pool.length)];
  const sc = crisisScene(g, id); if (!sc) return;
  C.done["cr_" + id] = now; C.crisisNext = now + 2;
  R.events.push({ court: sc });
}

// ---------- padişahın eylemleri (panelden)
export function bribe(g, id) {
  const P = g.court.p[id], cost = scaledCost(g, 10);
  if (!P || !P.alive) return "Paşa bulunamadı.";
  if (g.c.osm.gold < cost) return "Hazine yetmiyor (" + cost + " bin altın).";
  g.c.osm.gold -= cost; P.sad = clamp(P.sad + 14 - (P.bribed || 0) * 3, 0, 100); P.bribed = (P.bribed || 0) + 1;
  g.court.rusvet = clamp(g.court.rusvet + 1.2, 0, 100);
  return null;
}
export function inspect(g) {
  const C = g.court, now = monthIdx(g);
  if (C.lastInspect === now) return { err: "Muhtesib bu ay zaten çarşıyı dolaştı." };
  const cost = scaledCost(g, 2); if (g.c.osm.gold < cost) return { err: "Hazine yetmiyor." };
  g.c.osm.gold -= cost; C.lastInspect = now;
  const found = Math.round(rnd(1, 4) + C.rusvet / 12), fine = scaledCost(g, found * 0.8);
  g.c.osm.gold += fine; C.rusvet = clamp(C.rusvet - 2.5, 0, 100); C.sat.ticaret = clamp(C.sat.ticaret - 2, 0, 100);
  C.report = { i: now, text: "Muhtesib " + (8 + found * 3) + " dükkanı denetledi: " + found + " esnaf eksik tartıdan, " + Math.max(0, found - 2) + " fırıncı narhı bozmaktan cezalandırıldı. Hazineye " + fine + " bin altın ceza girdi." };
  return { text: C.report.text };
}
export function borrow(g) {
  const C = g.court, chunk = Math.round(incomeBase(g, "osm") * 3), max = incomeBase(g, "osm") * 18;
  if (C.debt + chunk > max) return "Galata sarrafları daha fazla borç vermiyor.";
  C.debt += chunk; g.c.osm.gold += chunk; C.nizam -= 0.5;
  return null;
}
export function repay(g) {
  const C = g.court, amt = Math.min(C.debt, Math.round(incomeBase(g, "osm") * 3), Math.max(0, Math.floor(g.c.osm.gold)));
  if (amt <= 0) return "Ödenecek borç ya da para yok.";
  C.debt -= amt; g.c.osm.gold -= amt; return null;
}
export const buildCost = (g, id) => scaledCost(g, BUILDING[id].cost);
export function build(g, p, id) {
  const C = g.court, B = BUILDING[id]; if (!B) return "?";
  if (g.owner[p] !== "osm") return "Burası senin toprağın değil.";
  if ((C.bld[p] || {})[id]) return "Burada zaten var.";
  if (B.port && !hooksR.isPort(p)) return "Tersane için liman gerekir.";
  if (g.siege[p]) return "Kuşatma altında imar olmaz.";
  const cost = buildCost(g, id); if (g.c.osm.gold < cost) return "Hazine yetmiyor (" + cost + " bin altın).";
  g.c.osm.gold -= cost; (C.bld[p] = C.bld[p] || {})[id] = 1;
  if (B.fx.pres) fx.pres(g, B.fx.pres * 20);
  logEv(g, PROV[p].name + ": " + B.name, PROV[p].name + "'da " + B.name.toLowerCase() + " yaptırıldı.", "olay", ["osm"]);
  return null;
}
export const techCost = (g, id) => { const T0 = TECH[id], lv = g.court.tech[id] || 0; return lv >= T0.max ? 0 : scaledCost(g, T0.cost[lv]); };
export function techLock(g, id) {
  const T0 = TECH[id], lv = g.court.tech[id] || 0;
  if (lv >= T0.max) return "En üst seviyede.";
  if (T0.need && !bldCount(g, "osm", T0.need)) return BUILDING[T0.need].name + " gerekir.";
  if (g.y < TECH_YEAR[id][lv]) return TECH_YEAR[id][lv] + " yılından önce bu bilgi yok.";
  return null;
}
export function upgradeTech(g, id) {
  const lock = techLock(g, id); if (lock) return lock;
  const cost = techCost(g, id); if (g.c.osm.gold < cost) return "Hazine yetmiyor (" + cost + " bin altın).";
  g.c.osm.gold -= cost; g.court.tech[id] = (g.court.tech[id] || 0) + 1;
  logEv(g, TECH[id].levels[g.court.tech[id] - 1], TECH[id].name + " geliştirildi: " + TECH[id].levels[g.court.tech[id] - 1] + ".", "olay", ["osm"]);
  return null;
}
export function trainFleet(g, f) {
  if (!f || f.path) return "Donanma limanda olmalı.";
  if (!(g.court.bld[f.p] || {}).tersane) return "Talim için limanda tersane gerekir.";
  if ((f.xp || 0) >= 1) return "Bu donanma en iyi hâlinde.";
  const cost = scaledCost(g, f.n / 40); if (g.c.osm.gold < cost) return "Hazine yetmiyor (" + cost + " bin altın).";
  g.c.osm.gold -= cost; f.xp = Math.min(1, (f.xp || 0) + 0.25); f.mor = Math.min(1, f.mor + 0.1); return null;
}
// Kuşatılan kalenin dizdarına rüşvet: kapıları açtırmak
export function bribeGarrison(g, p) {
  const s = g.siege[p]; if (!s || s.by !== "osm") return { err: "Önce kaleyi kuşatmalısın." };
  if (s.bribed) return { err: "Dizdar artık rüşvet kabul etmiyor." };
  const cost = scaledCost(g, 4 + g.fort[p] * 3); if (g.c.osm.gold < cost) return { err: "Hazine yetmiyor (" + cost + " bin altın)." };
  g.c.osm.gold -= cost; s.bribed = 1;
  const ok = roll(clamp(0.55 - g.fort[p] * 0.08 + T(g, "siyasi") / 300, 0.15, 0.85));
  if (ok) { s.prog = Math.max(s.prog, 0.97); return { text: "Dizdar keseyi aldı. Bu gece bir kapı açık kalacak." }; }
  return { text: "Dizdar keseyi aldı ama kapıyı açmadı. Paran gitti." };
}
export function setPolicy(g, key, v) { g.court.pol[key] = v; }
export const POLICIES = {
  devsirme: { name: "Devşirme", opts: [["az", "Az topla", "Balkanlar rahatlar; ocağın disiplini zayıflar, asker az gelir."], ["olagan", "Olağan", "Kanun neyse o: her bahar altı bin genç."], ["agir", "Ağır topla", "On bin genç: ocak güçlenir, ama cizye ödeyen köyler kızar."]] },
  timar: { name: "Tımar düzeni", opts: [["sipahi", "Sipahiye tımar", "Kanunî düzen: toprak sipahinin, sipahi seferde. Asker kaynağı sağlam."], ["iltizam", "İltizama ver", "Vergi toplama işi müzayedeye. Hazine dolar; köylü ezilir, sipahi azalır, rüşvet artar."], ["kul", "Saray kullarına dağıt", "Paşalar memnun; ama tımarlar saray adamlarının çiftliğine döner."]] },
  saray: { name: "Saray masrafı", opts: [["tasarruf", "Tasarruf", "Mutfak, ahır, hediyeler yarıya. Nizam biraz güçlenir; şanın biraz azalır."], ["olagan", "Olağan", "Bir padişah sarayının olağan hâli."], ["satafat", "Şatafat", "Düğünler, şenlikler, hil'atler. Şan artar, hazine ve nizam erir."]] },
};

// ---------- padişahın izdivacı (şehzade yolu)
function marriageScene(g) {
  const C = g.court;
  return { bg: "divan", t: "Padişahın izdivacı", who: ["valide", "sokollu"], x: "Valide Sultan bir akşam seni çağırdı: \"Oğlum, devletin bir varise ihtiyacı var. Saray senin evlenmeni bekliyor.\" Önünde dört ihtimal var; her biri başka bir kapı açar.",
    adv: [["valide", "Kalbinin sesini dinle; ama devletin sesini de."], ["sokollu", "Evlilik bir antlaşmadır, padişahım. Kimi seçerseniz o devlet sizin olur."]],
    ch: [
      { t: "Safiye: haremin en zeki cariyesi", fx: g => { C.flags.es = "safiye"; C.flags.esT = monthIdx(g); fx.rel(g, "ven", 10); C.rusvet += 2; return "Arnavut asıllı Safiye, keskin zekâsıyla saray entrikalarının ortasında yerini aldı. Venedik balyosu ona hediyeler göndermeye başladı bile."; } },
      { t: "Kırım hanının kızı", fx: g => { C.flags.es = "kirim"; C.flags.esT = monthIdx(g); fx.rel(g, "kir", 40); if (g.c.kir.alive && !g.c.osm.allies.includes("kir")) ally(g, "osm", "kir"); return "Bahçesaray'dan gelin alayı geldi. Giray hanedanı artık senin akraban; Tatar atlıları emrinde."; } },
      { t: "Sokollu'nun torunu", fx: g => { C.flags.es = "sokollu"; C.flags.esT = monthIdx(g); fx.sad(g, "sokollu", 20); fx.allSad(g, -4, "sokollu"); return "Enişten Sokollu artık kayınbaban. Divan'da sözü daha da ağır; diğer paşalar kıskanç."; } },
      { t: "Safevî şahının kızı: barış için", need: ["siyasi", 35], fx: g => { C.flags.es = "safevi"; C.flags.esT = monthIdx(g); fx.rel(g, "saf", 50); if (atWar(g, "osm", "saf")) makePeace(g, "osm", "saf"); fx.unrest(g, 0.03); return "Kazvin'den gelin geldi. Sünni ulema homurdanıyor; ama doğu sınırında tüfekler sustu."; } },
    ] };
}
function heirScene(g) {
  const C = g.court;
  return { bg: "divan", t: "Bir şehzade doğdu", who: ["valide", "hekim"], x: "Haremden müjde geldi: bir oğlun oldu! Toplar atıldı, şehir donatıldı. Adını sen koyacaksın.\n\nArtık soyun sürüyor; taht boş kalmayacak.",
    ch: ["Mehmed", "Ahmed", "Mustafa", "Selim"].map(n => ({ t: "Adı " + n + " olsun", fx: g => { C.flags.veliaht = n; C.nizam += 3; fx.pres(g, 4); return "Şehzade " + n + " beşikte. Saray şenlik içinde."; } })) };
}
export function lifeEvents(g, R) {
  const C = g.court, now = monthIdx(g);
  if (C.sehzade && !C.flags.es && g.y >= 1575 && g.m >= 4 && !C.done.marriage) { C.done.marriage = now; R.events.push({ court: marriageScene(g) }); return; }
  if (C.flags.es && !C.flags.veliaht && now - C.flags.esT >= 14 && roll(0.12)) { R.events.push({ court: heirScene(g) }); C.flags.veliaht = "?"; }
}
