// Elçi kabulü, bayramlar ve sur-i hümayun, padişah unvanları (0.42).
// Yabancı elçiler kendi istekleriyle gelir: ahidname, barış, ittifak, haraç, hediye. Kabul töreni de bir siyasettir.
// Ramazan ve Kurban bayramları hicri takvimle her yıl on bir gün kadar geri kayar. Unvanlar padişahın yaptıklarından doğar.
import { _t } from "./i18n.js";
import { devlet, sifat } from "./ek.js";
import { monthIdx, logEv, incomeBase, atWar, makePeace, ally, tradeWith, power } from "./realm.js";
import { COUNTRIES, MONTHS_TR } from "./world.js";
import { courtFx as fx, WHO_NAME, EXTRA_LOOKS, scaledCost, T, grow } from "./court.js";
import { kapali, mbar, satir, bedel } from "./pano.js";
import { esc } from "./util.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];

EXTRA_LOOKS.elcidogu = { full: true, age: 45, skin: "#c8946c", robe: "#2f6a4a", trim: "#d8b060", inner: "#efe4cc", hat: "sarik", beard: "#2a1a10", beardLen: 0.8 };
EXTRA_LOOKS.cavus = { full: true, age: 40, skin: "#d2a07a", robe: "#7a1f2b", trim: "#c9a24a", inner: "#e8dcc4", hat: "kulah", cap: "#f4ede0", mustache: true, beard: "#3a2a1a", beardLen: 0.3 };
WHO_NAME.elcidogu = _t("Elçi");
WHO_NAME.cavus = _t("Çavuşbaşı");

// ---------- hicri bayramlar: 1 Şevval 982 = 14 Ocak 1575 (Kurban 10 Zilhicce 982 = 23 Mart 1575); hicri yıl 354,367 gün
const HY = 354.36707 * 864e5, T0 = Date.UTC(1575, 0, 14);
export function bayramlar(y) {
  const out = [], a = Date.UTC(y, 0, 1), b = Date.UTC(y + 1, 0, 1);
  for (let k = Math.floor((a - T0) / HY) - 1; ; k++) {
    const f = T0 + k * HY, kb = f + 68 * 864e5;
    if (f >= b) break;
    if (f >= a) out.push({ id: "ramazan", m: new Date(f).getUTCMonth() });
    if (kb >= a && kb < b) out.push({ id: "kurban", m: new Date(kb).getUTCMonth() });
  }
  return out;
}
// Ramazan ayının çoğunun düştüğü ay (bayramdan 15 gün öncesi); yoksa -1
export function ramazanAyi(y) { for (let k = Math.floor((Date.UTC(y, 0, 1) - T0) / HY) - 1; k < 1e4; k++) { const d = new Date(T0 + k * HY - 15 * 864e5); if (d.getUTCFullYear() > y) return -1; if (d.getUTCFullYear() === y) return d.getUTCMonth(); } return -1; }
export const BAYRAM = { ramazan: _t("Ramazan Bayramı"), kurban: _t("Kurban Bayramı") };

// ---------- unvanlar
export const UNVAN = [
  { id: "gazi", t: _t("Gazi"), x: _t("Üç meydan muharebesi kazan."), ok: (g, E) => E.st.zafer >= 3, n: (g, E) => [E.st.zafer, 3], good: 1 },
  { id: "fatih", t: _t("Fâtih"), x: _t("Üç şehir fethet."), ok: (g, E) => E.st.feth >= 3, n: (g, E) => [E.st.feth, 3], good: 1 },
  { id: "sahibkiran", t: _t("Yenilmez"), x: _t("Sekiz zafer ve sekiz fetih."), ok: (g, E) => E.st.zafer >= 8 && E.st.feth >= 8, n: (g, E) => [Math.min(8, E.st.zafer) + Math.min(8, E.st.feth), 16], good: 1 },
  { id: "kanuni", t: _t("Kanun koyucu"), x: _t("Üç kanunu fetvayla yürürlüğe koy."), ok: g => g.court.ulema && Object.keys(g.court.ulema.laws).length >= 3, n: g => [g.court.ulema ? Object.keys(g.court.ulema.laws).length : 0, 3], good: 1 },
  { id: "adil", t: _t("Adil"), x: _t("Adalet Divanı'nda adaletin dilden dile dolaşsın."), ok: g => g.court.adl && g.court.adl.title === "adil", good: 1 },
  { id: "bani", t: _t("Hayrat sahibi"), x: _t("Bir sultan külliyesini tamamla."), ok: g => (g.court.kul && g.court.kul.done) || (g.court.kulEs || []).length > 0, good: 1 },
  { id: "comert", t: _t("Eli açık"), x: _t("Dört bayramda halka ve askere cömert davran."), ok: (g, E) => E.st.comert >= 4, n: (g, E) => [E.st.comert, 4], good: 1 },
  { id: "dost", t: _t("Elçilerin padişahı"), x: _t("Beş elçiyi büyük törenle kabul et."), ok: (g, E) => E.st.toren >= 5, n: (g, E) => [E.st.toren, 5], good: 1 },
  { id: "imar", t: _t("İmar sahibi"), x: _t("Hassa Mimarlarına dört büyük yapı tamamlat."), ok: g => g.court.pad && Object.keys(g.court.pad.done || {}).length >= 4, n: g => [g.court.pad ? Object.keys(g.court.pad.done || {}).length : 0, 4], good: 1 },
  { id: "bahr", t: _t("Akdeniz'in hâkimi"), x: _t("Donanmanın yaz seferlerinde üç deniz zaferi kazan."), ok: g => g.court.pad && (g.court.pad.navWins || 0) >= 3, n: g => [g.court.pad ? g.court.pad.navWins || 0 : 0, 3], good: 1 },
  { id: "zalim", t: _t("Zalim"), x: _t("Halkın gözünde zulmün adı ol."), ok: g => g.court.adl && g.court.adl.title === "zalim", good: 0 },
  { id: "kalpazan", t: _t("Kalpazan padişah"), x: _t("Akçenin ayarını 70'in altına düşür."), ok: g => g.court.mev && g.court.mev.ayar < 70, good: 0 },
];

export function ensureElc(g) {
  const C = g.court; if (!C) return null;
  if (!C.elc) C.elc = { next: monthIdx(g) + 3, st: { zafer: 0, feth: 0, comert: 0, toren: 0 }, unv: {}, bay: {}, log: [], cagir: -99, sur: 0 };
  return C.elc;
}
const elog = (g, t) => { const E = g.court.elc; E.log.unshift({ m: monthIdx(g), t }); if (E.log.length > 8) E.log.pop(); };
const CN = c => COUNTRIES[c].short;
const CNc = c => devlet(CN(c)), CNs = c => sifat(CN(c)), DN = c => devlet(COUNTRIES[c].name);   // İngilizce cümlede: the Habsburgs · Venetian · the Kingdom of Spain
const liveRel = (g, c) => g.c.osm.rel[c] || 0;

// ---------- elçi sahneleri
const WEST = ["ven", "fra", "ing", "leh", "hab", "isp", "pap", "isv", "dan", "mos", "por", "ita"];
const EAST = ["saf", "kir", "fas", "ozb"];
const whoFor = c => EAST.includes(c) ? "elcidogu" : "elci";
function ceremony(g, c, extra) {
  // her elçinin istediği bir şey var; ama önce nasıl karşılanacağı seçilir
  return [
    { t: _t("Büyük kabul: Divan'da ziyafet, hil'at ve ulufe günü gösterisi"), cost: 10, fx: g => { const E = g.court.elc; E.st.toren++; fx.pres(g, 3); fx.rel(g, c, 10); elog(g, _t`${CNs(c)} elçisi büyük törenle kabul edildi`); return { text: _t("Elçi, yeniçerilerin ulufe için koşuşunu ve divandaki ziyafeti hayretle seyretti. Dilekçesini sunarken eli titriyordu."), next: extra(g, true) }; } },
    { t: _t("Olağan kabul"), fx: g => { fx.rel(g, c, 3); elog(g, _t`${CNs(c)} elçisi kabul edildi`); return { text: _t("Elçi kapıcıların koltuğunda huzura getirildi, eteğini öptü, mektubunu sundu."), next: extra(g, false) }; } },
    { t: _t("Elçiyi haftalarca beklet"), fx: g => { fx.pres(g, 1); fx.rel(g, c, -6); elog(g, _t`${CNs(c)} elçisi bekletildi`); return { text: _t("Elçi Galata'daki konağında üç hafta bekletildi. Sonunda huzura alındığında kibri kırılmıştı."), next: extra(g, false) }; } },
  ];
}
// Her elçinin hediyesi ve derdi kendi memleketinden: şablon gibi aynı sandıklar gelmesin
const AHD_GIFT = {
  ven: _t("Elçi kapıda bekliyor, padişahım. Balyosun hediyeleri avluda: Murano camından avizeler, altın sırmalı kadife ve bir sandık şeker."),
  fra: _t("Elçi kapıda bekliyor, padişahım. Fransa kralının hediyeleri avluda: Lyon ipeği, Gobelen halısı ve iki cins tazı."),
  ing: _t("Elçi kapıda bekliyor, padişahım. İngiliz tüccarlarının hediyeleri avluda: ince yünlü çuha topları, top dökümü için kalay ve kurşun."),
  leh: _t("Elçi kapıda bekliyor, padişahım. Leh kralının hediyeleri avluda: samur kürkler, kehribar ve bir çift beyaz doğan."),
  isv: _t("Elçi kapıda bekliyor, padişahım. İsveç kralının hediyeleri avluda: bakır kazanlar, demir külçeleri ve ak kürkler."),
  dan: _t("Elçi kapıda bekliyor, padişahım. Danimarka kralının hediyeleri avluda: Norveç'ten ak şahinler, mors dişi ve tuzlu balık fıçıları."),
};
const AHD_ASK = {
  ven: _t("Balyos eskiden kalma ayrıcalıkların yenilenmesini, Kıbrıs ve Girit yolunda korsanlara karşı güvence istiyor."),
  fra: _t("Elçi, başka Frenk tüccarlarının da Fransız bayrağı altında gelebilmesini istiyor."),
  ing: _t("Elçi, İngiliz gemilerinin Venedik ve Fransa bayrağına muhtaç olmadan kendi bayraklarıyla gelmesini istiyor."),
  leh: _t("Elçi, Leh tüccarlarının Kefe ve Akkerman yolundan geçerken Kırım beylerine geçiş parası ödememesini istiyor."),
  isv: _t("Elçi, İsveç tüccarlarının Leh topraklarını aşarak Karadeniz'e inebilmesini istiyor."),
  dan: _t("Elçi, Danimarka'nın Sund boğazında aldığı geçiş akçesine karşılık Akdeniz'de serbest ticaret istiyor."),
};
const ENVOY = {
  // Venedik, Fransa, İngiltere, Lehistan: ticaret ayrıcalığı ister
  ahidname: { can: (g, c) => ["ven", "fra", "ing", "leh", "isv", "dan"].includes(c) && !atWar(g, "osm", c) && !tradeWith(g, "osm", c),
    scene: (g, c) => ({ bg: "divan", sor: 1, t: _t`${CNs(c)} elçisi: ahidname`, who: [whoFor(c), "cavus"],
      x: _t`${DN(c)} elçisi huzura çıkmak istiyor. Tüccarları için ahidname, yani Osmanlı limanlarında ticaret izni ve ayrıcalık isteyecek. Önce nasıl kabul edileceğine karar ver.`,
      adv: [["cavus", AHD_GIFT[c] || _t("Elçi kapıda bekliyor, padişahım. Hediyeleri saray avlusunda: kumaş, saat ve av köpekleri.")]],
      ch: ceremony(g, c, (g, big) => ({ bg: "divan", t: _t`Ahidname: ${CNc(c)}`, who: [whoFor(c)],
        x: _t`Elçi isteğini sundu: ${CNc(c)} tüccarları Osmanlı limanlarında serbestçe alışveriş edebilsin, konsolosları kendi halkını yargılasın.` + (AHD_ASK[c] ? "\n\n" + AHD_ASK[c] : ""),
        adv: [[whoFor(c), big ? _t("Bu cömert kabulden sonra efendim size ebedî dostluk yemin eder.") : _t("Efendim bu ayrıcalığı padişahın dostluğunun nişanı sayacaktır.")]],
        ch: [
          { t: _t("Ahidnameyi ver"), main: true, fx: g => { const amt = Math.max(0.4, Math.round((incomeBase(g, "osm") + incomeBase(g, c)) * 0.018 * 10) / 10); (g.trade = g.trade || []).push({ a: "osm", b: c, amt, until: monthIdx(g) + 120 }); fx.rel(g, c, 12); const A = g.court.adl; if (A) A.mod.esnaf = clamp(A.mod.esnaf - 3, -30, 30); logEv(g, _t`Ahidname: ${CNc(c)}`, _t`${DN(c)} tüccarlarına ahidname verildi.`, "olay", ["osm", c]); return _t`Ahidname tuğrayla mühürlendi. ${CNc(c)} gemileri limanlara akacak; ama yerli tüccar homurdanıyor.`; } },
          { t: _t("Ver, ama gümrüğü yüksek tut"), need: ["ikna", 30], fx: g => { const amt = Math.max(0.3, Math.round((incomeBase(g, "osm") + incomeBase(g, c)) * 0.012 * 10) / 10); (g.trade = g.trade || []).push({ a: "osm", b: c, amt, until: monthIdx(g) + 120 }); fx.rel(g, c, 5); fx.gold(g, 6); return _t("Pazarlık uzun sürdü. Ahidname verildi ama yüzde beş gümrükle. Hazine memnun."); } },
          { t: _t("Reddet"), fx: g => { fx.rel(g, c, -10); return _t("Elçi eli boş döndü. Mektubunda efendisine \"Türk kimseye kapı açmıyor\" yazacak."); } },
        ] })) }) },
  // savaştığımız devlet barış ister
  baris: { can: (g, c) => atWar(g, "osm", c) && monthIdx(g) - ((g.c.osm.warStart || {})[c] || 0) >= 10,
    scene: (g, c) => { const pay = scaledCost(g, power(g, "osm") > power(g, c) * 1.3 ? 24 : 12);
      return { bg: "divan", sor: 1, t: _t`${CNs(c)} elçisi: barış`, who: [whoFor(c), "cavus"],
        x: _t`${DN(c)} savaştan yoruldu. Elçileri barış istemeye geldi; yanlarında ${pay} bin altınlık bir barış hediyesi getiriyorlar.`,
        ch: ceremony(g, c, (g) => ({ bg: "divan", t: _t`Barış: ${CNc(c)}`, who: [whoFor(c)],
          x: _t("Elçi diz çöktü: \"Efendim savaşın sona ermesini, iki devlet arasında barış olmasını diliyor.\""),
          ch: [
            { t: _t("Barışı kabul et"), main: true, fx: g => { makePeace(g, "osm", c); g.c.osm.gold += pay; fx.pres(g, 3); return _t`Barış antlaşması imzalandı. Hazineye ${pay} bin altın girdi.`; } },
            { t: "⚖ " + _t("Pazarlığa otur"), sulh: c, fx: () => _t("Terazi masaya kondu. Elçi karşına oturdu.") },
            { t: _t("Savaşa devam"), fx: g => { fx.rel(g, c, -5); return _t("Elçi geri gönderildi. Kılıç konuşmaya devam edecek."); } },
          ] })) }; } },
  // ortak düşmanı olan devlet ittifak ister
  ittifak: { can: (g, c) => !atWar(g, "osm", c) && !g.c.osm.allies.includes(c) && g.c[c].wars.some(w => atWar(g, "osm", w)),
    scene: (g, c) => { const en = g.c[c].wars.find(w => atWar(g, "osm", w));
      return { bg: "divan", t: _t`${CNs(c)} elçisi: ittifak`, who: [whoFor(c), "cavus"],
        x: _t`${DN(c)} şu an ${CNc(en)} ile savaşta. Elçileri ortak düşmana karşı birlik teklif ediyor.`,
        ch: ceremony(g, c, () => ({ bg: "divan", t: _t`İttifak: ${CNc(c)}`, who: [whoFor(c)],
          x: _t`"Düşmanımın düşmanı dostumdur" diyor elçi. ${CNc(en)} iki cepheden sıkışırsa barışa zorlanır.`,
          ch: [
            { t: _t("İttifakı kabul et"), main: true, fx: g => { ally(g, "osm", c); fx.pres(g, 2); logEv(g, _t`İttifak: ${CNc(c)}`, _t`${DN(c)} ile ittifak kuruldu.`, "olay", ["osm", c]); return _t`${CNc(c)} artık müttefikin.`; } },
            { t: _t("Kibarca reddet"), fx: g => { fx.rel(g, c, -3); return _t("Elçiye hediyeler verildi ama ittifak sözü verilmedi."); } },
          ] })) }; } },
  // Habsburg yıllık haracı (Edirne antlaşması)
  harac: { can: (g, c) => c === "hab" && !atWar(g, "osm", c) && g.y >= 1568,
    scene: (g, c) => { const v = scaledCost(g, 8);
      return { bg: "divan", t: _t("Nemçe haracı"), gel: "harac", who: ["elci", "cavus"],
        x: _t`Habsburg elçisi yıllık "hediye"yi getirdi: Edirne antlaşmasına göre her yıl ödenen ${v} bin altın. Elçi ödemeyi biraz azaltmak için de bir dilekçe sundu.`,
        ch: [
          { t: _t("Haracı al, dilekçeyi reddet"), main: true, fx: g => { g.c.osm.gold += v; fx.rel(g, c, -2); return _t`Hazineye ${v} bin altın girdi.`; } },
          { t: _t("Haracı artır"), chance: clamp(0.3 + T(g, "ikna") / 250, 0.2, 0.6), fx: (g, ok) => { if (ok) { g.c.osm.gold += Math.round(v * 1.5); fx.pres(g, 2); return _t("Elçi başını eğdi: bu yıl yarısı kadar fazla ödenecek."); } g.c.osm.gold += v; fx.rel(g, c, -12); return _t("Elçi itiraz etti, Viyana'ya öfkeli bir mektup gitti. Haraç eski hâliyle alındı."); } },
          { t: _t("Bu yılın haracını bağışla"), fx: g => { fx.rel(g, c, 15); return _t("Elçi şaşırdı. Viyana'da padişahın cömertliği konuşuluyor."); } },
        ] }; } },
  // uzak diyarlardan: Açe ve Hint
  uzak: { can: () => true,
    scene: (g) => { const ace = roll(0.5);
      return ace ? { bg: "divan", t: _t("Açe Sultanlığı'ndan elçi"), who: ["elcidogu", "cavus"],
        x: _t("Sumatra'daki Açe Sultanlığı'ndan bir elçi, aylar süren yolculuktan sonra İstanbul'a vardı. Portekizlilere karşı top, topçu ve usta istiyor; karşılığında biber ve padişahın adına hutbe okunacak."),
        ch: [
          { t: _t("Topçu ve usta gönder"), cost: 15, fx: g => { fx.pres(g, 6); fx.rel(g, "por", -10); elog(g, _t("Açe'ye topçular gönderildi")); return _t("Gemiler Süveyş'ten Hint Okyanusu'na açıldı. Açe'de cuma hutbesi artık senin adına okunuyor."); } },
          { t: _t("Hediyelerle geri gönder"), fx: g => { fx.pres(g, 1); return _t("Elçiye kaftan ve kese verildi. Uzak yolu yine tek başına dönecek."); } },
        ] } : { bg: "divan", t: _t("Hint'ten elçi"), who: ["elcidogu", "cavus"],
        x: _t("Hindistan'daki Babür sarayından bir elçi geldi. Fil dişi, değerli taşlar ve bir mektup getirdi; mektupta padişaha \"Halifeliğin sahibi\" diye hitap ediliyor."),
        ch: [
          { t: _t("Karşılığında değerli hediyeler gönder"), cost: 8, fx: g => { fx.pres(g, 5); return _t("Elçi, atlar, zırhlar ve bir Kur'an ile uğurlandı. Doğuda padişahın adı büyüyor."); } },
          { t: _t("Hediyeleri kabul et, mektubu cevapla"), fx: g => { fx.pres(g, 2); return _t("Divan kâtipleri süslü bir cevap mektubu yazdı."); } },
        ] }; } },
};

// ---------- bayram sahneleri
function bayramScene(g, id) {
  const kur = id === "kurban";
  const kids = g.court.harem ? g.court.harem.kids.filter(k => k.alive && k.g === "e" && !k.sunnet && (g.y * 12 + g.m - k.born) >= 84 && (g.y * 12 + g.m - k.born) <= 156) : [];
  return { bg: "divan", t: BAYRAM[id], gel: id, who: ["cavus", "yeniceri"],
    x: kur ? _t("Kurban Bayramı geldi. Saray avlusunda kurbanlar kesiliyor; bayram namazından sonra vezirler, ulema ve ocak ağaları bayramlaşmak için Saadet Kapısı'nın önünde sıraya girdi.") : _t("Ramazan bitti, bayram geldi. Top atışlarıyla bayram namazı kılındı; şimdi bayram alayı ve bayramlaşma töreni var. Herkes padişahın elini öpmeyi bekliyor."),
    adv: [["cavus", _t("Bayram harçlığı ve bahşiş bekleniyor, padişahım. Ne buyurursunuz?")]],
    ch: [
      { t: kur ? _t("Kurban etini ve sadakayı yoksullara dağıt") : _t("Bayram sadakası ve yoksul doyurma"), cost: 6, fx: g => { const A = g.court.adl; if (A) { A.mod.reaya = clamp(A.mod.reaya + 6, -30, 30); A.mod.ulema = clamp(A.mod.ulema + 2, -30, 30); } g.court.elc.st.comert++; return _t("İmaretlerin kazanları bayram boyunca kaynadı. Mahallelerde padişaha dua ediliyor."); } },
      { t: _t("Kapıkuluna bayram bahşişi dağıt"), cost: 8, fx: g => { const A = g.court.adl; if (A) { A.mod.asker = clamp(A.mod.asker + 6, -30, 30); A.mod.saray = clamp(A.mod.saray + 3, -30, 30); } if (g.court.ocak) g.court.ocak.moral = clamp(g.court.ocak.moral + 6, 0, 100); g.court.elc.st.comert++; return _t("Keseler dağıtıldı. Ocakta bayram sevinci; kazanlar şenlikle çalındı."); } },
      { t: _t("Sade bir bayramlaşma yeter"), fx: () => _t("Tören kısa sürdü. Herkes elini öpüp çekildi.") },
      ...(kids.length && !g.court.elc.sur ? [{ t: _t("Bu bayramda şehzadelerin sünnet düğününü ilan et"), fx: g => ({ text: _t("Ferman okundu: At Meydanı'nda şehzadeler için büyük bir şenlik yapılacak."), next: surScene(g) }) }] : []),
    ] };
}
function surScene(g) {
  return { bg: "divan", t: _t("Büyük Şenlik"), who: ["cavus", "yeniceri", "elci"],
    x: _t("At Meydanı'nda haftalarca sürecek bir şenlik: esnaf alayları, hokkabazlar, cambazlar, havai fişekler, şeker bahçeleri. Yabancı elçiler davetli; şehzadelerin sünnet düğünü bütün dünyaya padişahın gücünü gösterecek. Ne kadar büyük olsun?"),
    ch: [
      { t: _t("Elli iki gün: dünyanın konuşacağı bir şenlik"), cost: 40, fx: g => sur(g, 3) },
      { t: _t("On beş gün: görkemli ama ölçülü"), cost: 18, fx: g => sur(g, 2) },
      { t: _t("Saray içinde sade bir düğün"), cost: 5, fx: g => sur(g, 1) },
    ] };
}
function sur(g, lv) {
  const C = g.court, E = C.elc, A = C.adl;
  E.sur = monthIdx(g);
  if (C.harem) for (const k of C.harem.kids) if (k.alive && k.g === "e" && (g.y * 12 + g.m - k.born) >= 84) k.sunnet = 1;
  fx.pres(g, [0, 2, 6, 12][lv]);
  if (A) for (const key of ["reaya", "esnaf", "asker", "saray", "ulema"]) A.mod[key] = clamp(A.mod[key] + [0, 1, 4, 8][lv], -30, 30);
  for (const c of ["ven", "fra", "hab", "leh"]) if (g.c[c] && g.c[c].alive && !atWar(g, "osm", c)) fx.rel(g, c, lv * 2);
  logEv(g, _t("Büyük Şenlik"), _t("Şehzadelerin sünnet düğünü yapıldı."), "olay", ["osm"]); elog(g, _t("Büyük Şenlik yapıldı"));
  return lv === 3 ? _t("Şenlik elli iki gün sürdü. Esnaf loncaları sırayla geçti, gece gökyüzü fişeklerle aydınlandı. Elçiler ülkelerine hayretle dolu mektuplar yazdı.") : lv === 2 ? _t("On beş gün boyunca At Meydanı şenlik yeri oldu. Halk eğlendi, elçiler etkilendi.") : _t("Düğün sarayda sade bir törenle yapıldı.");
}
function unvanScene(g, U) {
  return { bg: "divan", t: _t`Yeni unvan: ${U.t}`, who: ["cavus"],
    x: U.good ? _t`Çarşıda, kahvehanede, medresede adın artık "${U.t}" diye anılıyor. Hutbelerde, kitabelerde, yabancı elçilerin mektuplarında da bu unvan yazılmaya başladı.` : _t`Halk arasında adın artık "${U.t}" diye fısıldanıyor. Bu ad, tarih kitaplarına da geçebilir.`,
    ch: [{ t: U.good ? _t("Şükür") : _t("Bu adı silmek gerek"), main: true, fx: () => U.good ? _t("Unvan saltanatına şeref kattı.") : _t("Bu unvan ancak iyi işlerle unutturulabilir.") }] };
}

// ---------- aylık işleyiş
export function elciMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return;
  const E = ensureElc(g), now = monthIdx(g);
  for (const b of R.battles || []) { const me = b.A.o === "osm" ? "A" : b.B.o === "osm" ? "B" : ""; if (me && b.win === me && b.kind === "land") E.st.zafer++; }
  for (const q of R.conquests || []) if (q.to === "osm") E.st.feth++;
  const busy = () => R.events.filter(e => e.court).length;
  // unvanlar
  for (const U of UNVAN) if (!E.unv[U.id] && U.ok(g, E)) {
    E.unv[U.id] = now; if (U.good) (E.unvN = E.unvN || []).push(U.t); fx.pres(g, U.good ? 3 : -2); logEv(g, _t`Unvan: ${U.t}`, _t`Padişah "${U.t}" diye anılmaya başlandı.`, "hukumdar", ["osm"]); elog(g, _t`Yeni unvan: ${U.t}`);
    if (busy() < 3) R.events.push({ court: unvanScene(g, U) });
  }
  // bayramlar
  for (const b of bayramlar(g.y)) if (b.m === g.m && !E.bay[g.y + b.id]) {
    E.bay[g.y + b.id] = 1;
    // her bayram karar sorulmaz: ilk bayramlar, sünnet çağındaki şehzade, huzursuz ocak ya da üç yılda bir
    const sc = bayramScene(g, b.id), n = (E.bayN = (E.bayN || 0) + 1);
    const ask = n <= 2 || sc.ch.length > 3 || (g.court.disiplin != null && g.court.disiplin < 60) || g.y % 3 === 0;
    if (ask && busy() < 3) R.events.push({ court: sc });
    else elog(g, BAYRAM[b.id] + _t(": sarayda bayramlaşma yapıldı"));
  }
  // elçiler
  if (now >= E.next && busy() < 2) { const sc = envoyScene(g); if (sc) { R.events.push({ court: sc }); E.next = now + 5 + Math.floor(Math.random() * 5); } }
}
function envoyScene(g) {
  const live = Object.keys(COUNTRIES).filter(c => c !== "osm" && g.c[c] && g.c[c].alive);
  const opts = [];
  for (const k of ["baris", "ittifak", "ahidname", "harac"]) for (const c of live) if (ENVOY[k].can(g, c)) opts.push([k, c, k === "baris" ? 3 : k === "harac" ? (g.court.elc.harY === g.y ? 0 : 2) : 1]);
  if (roll(0.15)) opts.push(["uzak", null, 1]);
  const w = opts.filter(o => o[2] > 0); if (!w.length) return null;
  let r = Math.random() * w.reduce((s, o) => s + o[2], 0), ch = w[0];
  for (const o of w) { r -= o[2]; if (r <= 0) { ch = o; break; } }
  if (ch[0] === "harac") g.court.elc.harY = g.y;
  return ENVOY[ch[0]].scene(g, ch[1]);
}
export function elciAct(g, kind) {
  const E = ensureElc(g), now = monthIdx(g);
  if (kind === "cagir") { if (now - E.cagir < 6) return { err: _t("Elçiler yakın zamanda divana çağrıldı. Biraz bekle.") }; const sc = envoyScene(g); if (!sc) return { err: _t("Şu an kapıda bekleyen elçi yok.") }; E.cagir = now; E.next = now + 6; return { scene: sc }; }
  if (kind.startsWith("gonder:")) {   // kendi elçini yabancı saraya gönder
    const c = kind.slice(7); if (!g.c[c] || !g.c[c].alive || c === "osm") return {};
    if (atWar(g, "osm", c)) return { err: _t("Savaştığın bir saraya elçi gönderilmez; barış elçisi ancak onlardan gelir.") };
    if (now - (E.gonder || -99) < 6) return { err: _t("Bir elçilik heyeti zaten yolda. Dönmesini bekle.") };
    const cost = scaledCost(g, 5); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= cost; E.gonder = now;
    const r = g.c.osm.rel[c] || 0, cold = r < -20 && roll(0.35);
    if (cold) { fx.rel(g, c, -3); elog(g, _t`${CNs(c)} sarayı elçimizi soğuk karşıladı`); return { text: _t`${DN(c)} sarayı elçini kapıda bekletti, hediyeleri geri çevirdi. Aradaki buz erimedi.` }; }
    fx.rel(g, c, 8); fx.pres(g, 1); elog(g, _t`${CNs(c)} sarayına elçi gönderildi`); grow(g, "ikna", 0.6); grow(g, "sosyal", 0.6);
    return { text: _t`Elçin ${DN(c)} sarayında törenle karşılandı; hilatler, atlar ve bir name sunuldu. İlişkiler ısındı.` };
  }
  if (kind === "sur") {
    const kids = g.court.harem ? g.court.harem.kids.filter(k => k.alive && k.g === "e" && !k.sunnet && (g.y * 12 + g.m - k.born) >= 84) : [];
    if (!kids.length) return { err: _t("Sünnet çağına gelmiş şehzade yok.") };
    if (E.sur && now - E.sur < 60) return { err: _t("Yakın zamanda büyük bir şenlik yapıldı.") };
    return { scene: surScene(g) };
  }
  return {};
}

// ---------- pencere
const b = (t, data, dis) => `<button type="button" class="b s" data-elc="${data}"${kapali(dis)}>${t}</button>`;
export function elciHtml(g) {
  const C = g.court, E = ensureElc(g), now = monthIdx(g), M = MONTHS_TR;
  const up = [...bayramlar(g.y).filter(x => x.m >= g.m).map(x => [x, g.y]), ...bayramlar(g.y + 1).map(x => [x, g.y + 1])].slice(0, 2);
  const kids = C.harem ? C.harem.kids.filter(k => k.alive && k.g === "e" && !k.sunnet && (g.y * 12 + g.m - k.born) >= 84) : [];
  let h = `<div class="hk-adl"><div><b>${esc(_t("Bayramlar"))}</b></div><p>${up.map(([x, y]) => esc(_t`${BAYRAM[x.id]}: ${M[x.m]} ${y}`)).join("<br>")}</p>
    <p class="rw-tip">${esc(_t("Bayramlar hicri takvime göre her yıl on bir gün kadar geri kayar. Bayram sabahı bayramlaşma töreni yapılır; sadaka ve bahşiş halkın ve ocağın gönlünü kazanır."))}</p></div>`;
  if (C.harem) h += `<div class="pn-satlar">` + satir("🎪", _t("Büyük Şenlik (sünnet düğünü)"), kids.length ? _t`Sünnet çağında ${kids.length} şehzade var` : _t("Sünnet çağında şehzade yok"), b(esc(_t("Şenlik düzenle")), "sur", !kids.length ? _t("Büyük şenlik, şehzadeler yedi yaşını geçince yapılabilir.") : E.sur && now - E.sur < 60 ? _t("Yakın zamanda büyük bir şenlik yapıldı.") : ""), _t("Halkın gönlünü kazanır, yabancı elçileri etkiler. Ne kadar harcayacağını sonra seçersin.")) + `</div>`;
  h += `<div class="hk-adl bos"><div><b>${esc(_t("Yabancı elçiler"))}</b></div><p class="rw-tip">${esc(_t("Elçiler kendi istekleriyle gelir: ahidname, barış, ittifak, haraç. Kabul töreni de siyasettir: büyük tören ilişkiyi ısıtır, bekletmek kibri kırar."))}</p></div>
    <div class="pn-satlar">` + satir("🕊", _t("Bekleyen elçiler"), _t("Barış, ittifak, ahidname ya da haraç için gelirler"), b(esc(_t("Divana çağır")), "cagir", now - E.cagir < 6 && _t`Elçiler yeni dinlendi. ${6 - (now - E.cagir)} ay sonra yeniden çağırabilirsin.`)) + `</div>
    <p class="pn-not el-not"><b>${esc(_t("Kendi elçini gönder"))}</b> ${bedel(scaledCost(g, 5))}<br>${esc(_t("Hediyeli heyet ilişkiyi ısıtır; altı ayda bir yola çıkar. Sayı, o devletin sana bakışıdır: eksi düşmanca, artı dostça."))}</p>
    <div class="hm-mas el-gon">${Object.keys(COUNTRIES).filter(c => c !== "osm" && g.c[c] && g.c[c].alive && !atWar(g, "osm", c)).sort((x, y) => (g.c.osm.rel[y] || 0) - (g.c.osm.rel[x] || 0)).slice(0, 14).map(c => { const v = Math.round(g.c.osm.rel[c] || 0); return b(esc(CN(c)) + ` <small class="${v > 15 ? "iyi" : v < -15 ? "kotu" : ""}">${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v)}</small>`, "gonder:" + c, now - (E.gonder || -99) < 6 && _t`Bir heyetin yeni gitti. Sıradaki ${6 - (now - E.gonder)} ay sonra çıkar.`); }).join("")}</div>
    ${E.log.length ? `<div class="hk-log">${E.log.map(l => `<p>${esc(l.t)}</p>`).join("")}</div>` : ""}`;
  h += `<h3 class="hk-h">${esc(_t("Unvanlar"))}</h3><div class="hk-ks">` + UNVAN.filter(U => U.good || E.unv[U.id]).map(U => {
    const on = E.unv[U.id] != null;
    return `<div class="hk-k ok-law${on ? (U.good ? " heir" : " bad") : ""}"><b>${esc(U.t)}</b><small>${esc(U.x)}</small>${on ? `<span>✓ ${esc(_t("Kazanıldı"))}</span>` : U.n ? (([v, h]) => `<span class="uv">${mbar(v / h * 100, "#d9b26a")} ${Math.min(v, h)}/${h}</span>`)(U.n(g, E)) : ""}</div>`;
  }).join("") + `</div>`;
  h += `<p class="rw-tip">${esc(_t`Zaferler: ${E.st.zafer} · fetihler: ${E.st.feth} · cömert bayramlar: ${E.st.comert} · büyük törenler: ${E.st.toren}`)}</p>`;
  return h;
}
export { bayramScene, surScene, ENVOY };

export const _baris = (g, c) => ENVOY.baris.scene(g, c);   // deneme kancası
