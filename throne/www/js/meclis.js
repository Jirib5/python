// Divan-ı Hümayun'un gündelik işleri (0.76.0). Kerem Kaya'nın "padişahlık: yapılmamış özellikler" listesinden:
//  kadı tayinleri, mukataa ihaleleri, bezirgânbaşı ve saray alımları, humbaracı ve lağımcı ocakları,
//  giden elçiler ve sefaretname, zaferden sonra tımar dağıtımı ve fetih şenliği, tarikat şeyhleri,
//  Rum patriği ve hahambaşı seçimi, basma kitap fermanı.
// Durum G.court.mc içinde; aylık işler meclisMonth, divan kartı meclisHtml, düğmeler meclisAct.
import { kis } from "./meclikis.js";
import { sira } from "./varyant.js";
import { ilimAdi } from "./adlar.js";
import { TEKKE } from "./varyant2.js";
import { _t } from "./i18n.js";
import { devlet, sifat } from "./ek.js";
import { kapali, satir, etiket } from "./pano.js";
import { monthIdx, logEv, hooksR } from "./realm.js";
import { courtFx as fx, scaledCost, grow } from "./court.js";
import { COUNTRIES } from "./world.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const rus = (g, v) => { g.court.rusvet = clamp((g.court.rusvet || 0) + v, 0, 100); };
const CN = id => (COUNTRIES[id] && COUNTRIES[id].short) || id;
const CNc = id => devlet(CN(id)), CNs = id => sifat(CN(id)), DN = id => devlet(COUNTRIES[id].name);   // İngilizce cümlede: the Habsburgs · Venetian · the Kingdom of Spain

export function ensureMc(g) {
  const C = g.court; if (!C) return null;
  if (!C.mc) C.mc = { kadi: 50, kadiAt: monthIdx(g) + 3, muk: { gum: "emanet", dar: "emanet", tuz: "emanet" }, bez: "adil", ocak: { hum: 0, lag: 0 }, elci: null, sefN: 0,
    timarAt: -99, senlikAt: -99, tar: { halvet: 50, bektas: 50, mevlev: 50 }, tarAt: monthIdx(g) + 7, cemAt: monthIdx(g) + 20, basma: 0 };
  return C.mc;
}

// ---------- kadı tayini: üç aday; kadının kalitesi rüşveti ve adaleti her ay iter
const KADI = [   // adı her seferinde başka; huyu burada
  { d: _t("Süleymaniye medresesinden; fakir ama dürüst, fetvaları sağlam."), q: 82 },
  { d: _t("Bir paşanın damadı; kalemi iyi, kesesi geniş."), q: 38, gift: 6 },
  { d: _t("Yaşlı ve tecrübeli; işleri ağır yürür ama haksızlık etmez."), q: 64 },
  { d: _t("Genç ve hırslı; şeyhülislamın gözdesi. Hızlı karar verir, bazen fazla hızlı."), q: 55 },
  { d: _t("Dört dil bilir; limandaki gemici de köylü de derdini ona anlatabilir."), q: 74 },
  { d: _t("Bir tüccarın oğlu; teraziden iyi anlar, çarşı onu sever."), q: 66 },
  { d: _t("İki şehirden şikâyetle ayrılmış. Bu kez değiştiğini söylüyor."), q: 34 },
  { d: _t("Davayı uzatır, herkesi bezdirir; ama doğruyu bulmadan kalem oynatmaz."), q: 70 },
  { d: _t("Kazaskerin yeğeni. Kitaplarını ata yükletmiş, bir teşekkür kesesi de getirmiş."), q: 42, gift: 5 },
  { d: _t("Sesi kısık, defteri açık; her hükmün altına kendi şüphesini de yazar."), q: 78 },
];
const CITY = [_t("Bursa"), _t("Edirne"), _t("Şam"), _t("Kahire"), _t("Selanik"), _t("Halep"), _t("Üsküdar"), _t("Sofya")];
function kadiScene(g) {
  const M = ensureMc(g), city = pick(CITY), ad = [], c = KADI.slice().sort(() => Math.random() - 0.5).slice(0, 3).map(k => { const n = ilimAdi(ad); ad.push(n); return { ...k, n: _t`Mevlânâ ${n} Efendi` }; });
  return { bg: "divan", t: _t`${city} kadılığı boş`, soy: "kadılık", ...kis(g, "kadi"),
    x: _t`${city} kadısı öldü. Kazasker üç ismi huzura getirdi. Kadı şehrin hem hâkimi hem belediyesidir: iyi kadı rüşveti ve dilekçe yığınlarını azaltır, kötü kadı İstanbul'a şikâyet yağdırır.`,
    ch: c.map(k => ({ t: k.n + ": " + k.d, fx: g => { M.kadi = Math.round(M.kadi * 0.6 + k.q * 0.4); if (k.gift) { fx.gold(g, k.gift); rus(g, 2); } logEv(g, _t`${city} kadılığına tayin`, _t`${k.n} ${city} kadısı oldu.`, "olay", ["osm"]);
      return k.q >= 70 ? _t`${k.n} beratını aldı. ${city} halkı ilk cuma onun hutbeden sonra herkesi dinlediğini gördü.` : k.q >= 50 ? _t`${k.n} yola çıktı. İşler eskisi gibi yürüyecek, ne daha iyi ne daha kötü.` : _t`${k.n} teşekkür için bir kese yolladı. Şehrin mahkemesinin kapısında şimdiden kese tartılıyor.`; } })) };
}

// ---------- tımar dağıtımı ve fetih şenliği: zaferle biten seferden sonra
function timarScene(g) {
  const M = ensureMc(g);
  return { bg: "divan", t: _t("Seferden sonra tımar dağıtımı"), ...kis(g, "timar"),
    x: _t("Ordu zaferle döndü. Alay beyleri yararlık gösteren sipahilerin defterini getirdi: kimi kaleye ilk tırmanan, kimi sancağı düşmana kaptırmayan. Tımar hazineden değil topraktan ödenir; ama dağıtılan her dirlik bir daha geri alınmaz."),
    ch: [
      { t: _t("Yararlık gösterenlere tımar ver"), main: true, fx: g => { M.timarAt = monthIdx(g); adlMod(g, "asker", 6); fx.mor(g, 0.06); g.court.disiplin = clamp(g.court.disiplin + 2, 0, 100); grow(g, "siyasi", 0.4); logEv(g, _t("Tımar dağıtıldı"), _t("Seferde yararlık gösteren sipahilere dirlik verildi."), "olay", ["osm"]); return _t("Beratlar okundu; yaşlı bir sipahi gözyaşlarını saklamadı. Gelecek seferde bu adamlar ilk saflarda olacak."); } },
      { t: _t("Yalnız şehit ailelerine ver, gerisine kese"), cost: 8, fx: g => { M.timarAt = monthIdx(g); adlMod(g, "asker", 3); adlMod(g, "reaya", 2); return _t("Şehitlerin oğullarına babalarının dirliği verildi. Ötekiler keselerini alıp evlerine döndü."); } },
      { t: _t("Dirlikleri hazineye bağla, iltizama ver"), fx: g => { M.timarAt = monthIdx(g); fx.gold(g, 12); adlMod(g, "asker", -7); g.court.disiplin = clamp(g.court.disiplin - 2, 0, 100); return _t("Hazine bu yıl rahat nefes aldı. Sipahilerin ocaklarında ise \"Kanımızın karşılığı mültezime gitti\" deniyor."); } },
    ] };
}
function senlikScene(g, kind) {
  const M = ensureMc(g);
  const T = kind === "donanma" ? [_t("Donanma şenliği"), _t("Haliç'te kadırgalar fenerlerle donatıldı; Tophane'den Sarayburnu'na top atışları. Gece boyunca deniz ışık içinde.")]
    : [_t("Zafer şenliği"), _t("Atmeydanı'nda üç gün üç gece şenlik: cambazlar, ateş oyunları, esnaf alayı ve fakirlere pilav. Ganimet develeri Edirnekapı'dan girer.")];
  return { bg: "divan", t: T[0], ...kis(g, "senlik"), x: T[1],
    ch: [
      { t: _t("Büyük şenlik yap"), cost: 20, main: true, fx: g => { M.senlikAt = monthIdx(g); fx.pres(g, 4); fx.unrest(g, -0.04); adlMod(g, "reaya", 5); adlMod(g, "esnaf", 4); logEv(g, T[0], _t("İstanbul günlerce şenlik yaptı."), "olay", ["osm"]); return _t("İstanbul üç gün uyumadı. Çocuklar yıllarca \"padişahın şenliği\"ni anlatacak."); } },
      { t: _t("Sade bir şükür duasıyla yetin"), fx: g => { M.senlikAt = monthIdx(g); adlMod(g, "ulema", 2); return _t("Ayasofya'da şükür duası okundu. Hazine kesesini kapalı tuttu."); } },
    ] };
}

// ---------- tarikat şeyhleri: yılda bir ziyaret
function tarikatScene(g) {
  const M = ensureMc(g), T = M.tar;
  const v = sira(g, "tekke", TEKKE.length + 3); if (v < TEKKE.length) return TEKKE[v](g);
  const opts = [
    ["halvet", _t("Halvetî şeyhi"), _t("Sünbül Efendi'nin halifelerinden biri; Koca Mustafa Paşa tekkesinin şeyhi. Medreseyle arası iyidir, halk onu sever.")],
    ["bektas", _t("Bektaşî babası"), _t("Hacı Bektaş dergâhından gelir; yeniçeri ocağı onu kendi babası bilir. Ulema ise ona şüpheyle bakar.")],
    ["mevlev", _t("Mevlevî şeyhi"), _t("Galata Mevlevîhanesi'nin şeyhi; neyzenleri ve şairleri yanında. Saray erkânı onun semalarına gider.")],
  ];
  const [id, n, d] = pick(opts);
  return { bg: "divan", t: _t`${n} huzurda`, ...kis(g, "tekke"), nes: "fener", x: _t`${d} Tekkesinin vakfı için yardım ve bir ferman istiyor.`,
    ch: [
      { t: _t("Tekkeye vakıf bağla"), cost: 10, main: true, fx: g => { T[id] = clamp(T[id] + 15, 0, 100); fx.pres(g, 1);
        if (id === "bektas") { g.court.disiplin = clamp(g.court.disiplin + 3, 0, 100); adlMod(g, "asker", 3); adlMod(g, "ulema", -2); }
        else if (id === "halvet") { adlMod(g, "reaya", 3); adlMod(g, "ulema", 2); } else { adlMod(g, "saray", 3); grow(g, "sabir", 0.4); }
        return _t`${n} dua ederek çekildi. Dergâhında bu iyilik uzun yıllar anılacak.`; } },
      { t: _t("Hürmetle dinle, kese ver"), cost: 3, fx: g => { T[id] = clamp(T[id] + 5, 0, 100); return _t`${n} keseyi tekkenin fakirlerine dağıtacağını söyledi.`; } },
      { t: _t("Tekkeleri denetlet"), fx: g => { T[id] = clamp(T[id] - 15, 0, 100); adlMod(g, "ulema", 3); if (id === "bektas") { g.court.disiplin = clamp(g.court.disiplin - 4, 0, 100); g.court.plot = clamp((g.court.plot || 0) + 4, 0, 100); } else adlMod(g, "reaya", -2); return id === "bektas" ? _t("Ulema sevindi; ama ocak kışlalarında \"Babamıza el uzattılar\" diye homurdanılıyor.") : _t`${n} kırgın döndü. Müritleri sessiz ama gözleri konuşuyor.`; } },
    ] };
}

// ---------- gayrimüslim tebaa: patrik ya da hahambaşı seçimi
function cemaatScene(g) {
  const rum = roll(0.6);
  return rum ? { bg: "divan", t: _t("Rum patriği seçimi"), ...kis(g, "patrik"),
    x: _t("Fener'de patrik öldü. Metropolitler iki aday arasında bölündü; ikisi de beratı için Divan'a başvurdu. Biri pîşkeşi iki katına çıkarmayı teklif ediyor. Rumeli'nin reayası kimin seçildiğini dikkatle bekliyor."),
    ch: [
      { t: _t("Cemaatin seçtiğini onayla"), main: true, fx: g => { adlMod(g, "reaya", 4); fx.unrest(g, -0.01); return _t("Berat cemaatin seçtiği metropolite verildi. Rumeli kiliselerinde padişah için dua edildi."); } },
      { t: _t("Pîşkeşi yüksek olanı onayla"), fx: g => { fx.gold(g, 10); rus(g, 2); adlMod(g, "reaya", -4); return _t("Hazine kesesini doldurdu. Fener'de ise patrikhane kapısında borç senetleri birikiyor; o borç da cemaatten toplanacak."); } },
    ] }
    : { bg: "divan", t: _t("Hahambaşı ve cemaat"), ...kis(g, "haham"),
    x: _t("İstanbul'un Yahudi cemaati yeni bir hahambaşı için berat istiyor; Balat'ta yanan havranın onarım izni de dilekçede. Cemaatin sarrafları hazineye borç veren adamlardır."),
    ch: [
      { t: _t("Beratı ver, onarıma izin ver"), main: true, fx: g => { adlMod(g, "esnaf", 3); fx.gold(g, 4); return _t("Balat'ta havra yeniden yükseliyor. Sarraflar hazineye yeni bir borcu daha ucuza vermeye hazır olduklarını bildirdi."); } },
      { t: _t("Beratı ver, onarımı ertele"), fx: g => { adlMod(g, "ulema", 2); adlMod(g, "esnaf", -1); return _t("Hahambaşı beratını aldı. Havranın yıkık duvarı bir süre daha öyle kalacak."); } },
    ] };
}

// ---------- basma kitap fermanı: Avrupa'da basılan Arapça kitaplar gümrükte
function basmaScene(g) {
  const M = ensureMc(g);
  return { bg: "divan", t: _t("Basma kitaplar"), ...kis(g, "basma"), nes: "kitap",
    x: _t("Gümrükte Frenk tüccarlarının getirdiği basma Arapça kitaplar bekliyor: tıp, hendese, İbn Sînâ. Müstensihler esnafı \"rızkımız kesilir\" diyor; bazı ulema ise basmayı caiz görmüyor. Müderrisler ucuz kitap istiyor."),
    ch: [
      { t: _t("Satışına izin veren ferman çıkar"), main: true, fx: g => { M.basma = 1; grow(g, "zeka", 0.5); adlMod(g, "ulema", -3); adlMod(g, "esnaf", -2); fx.pres(g, 1); logEv(g, _t("Basma kitap fermanı"), _t("Basma Arapça kitapların satışına izin verildi."), "olay", ["osm"]); return _t("Ferman çıktı. Medrese talebeleri ucuz kitaba kavuştu; müstensihler çarşıda söyleniyor."); } },
      { t: _t("Yasakla, kitapları geri gönder"), fx: g => { M.basma = 2; adlMod(g, "ulema", 3); adlMod(g, "esnaf", 2); return _t("Kitaplar gemiye geri yüklendi. Müstensihler dua etti; müderrisler ise başlarını salladı."); } },
    ] };
}

// ---------- giden elçiler: elçi ve hediye seçilir; birkaç ay sonra sefaretname gelir
const ELCI_TO = ["ven", "fra", "ing", "hab", "saf", "fel", "mos", "isp", "pap"];
const ENVOY = [
  { id: "cavus", n: _t("Divan çavuşu"), d: _t("ucuz ve hızlı"), cost: 3, k: 0.6 },
  { id: "kethuda", n: _t("Sadrazamın kethüdası"), d: _t("olağan heyet"), cost: 8, k: 1 },
  { id: "pasa", n: _t("Bir vezir"), d: _t("büyük elçi, büyük hediye"), cost: 20, k: 1.6 },
];
function elciScene(g, to) {
  const M = ensureMc(g), c = g.c[to];
  return { bg: "divan", t: _t`${CNc(to)} için elçi heyeti`, ...kis(g, "heyet"),
    x: _t`Heyetin başına kim geçecek? Elçinin rütbesi ve getirdiği hediye ${CNc(to)} sarayında nasıl karşılanacağını belirler. Heyet yolda aylar geçirecek; döndüğünde bir sefaretname yazacak.`,
    ch: ENVOY.map(e => ({ t: e.n + " (" + e.d + ")", cost: e.cost, fx: g => { M.elci = { to, k: e.k, back: monthIdx(g) + 3 + Math.floor(Math.random() * 3), at: monthIdx(g) }; logEv(g, _t`Elçi yola çıktı: ${CNc(to)}`, _t`${e.n} başında bir heyet ${CNc(to)} yoluna çıktı.`, "olay", ["osm", to]); return _t`Heyet Üsküdar'dan değil, Topkapı'nın Babüsselam'ından törenle çıktı. Haberini birkaç ay sonra alacaksın.`; } })).concat([{ t: _t("Vazgeç"), small: true }]),
  };
}
function sefaretname(g) {
  const M = ensureMc(g), E = M.elci, to = E.to, c = g.c[to]; M.elci = null; M.sefN++;
  const r = c && c.alive ? (c.rel.osm || 0) : 0, good = Math.random() < clamp(0.45 + E.k * 0.2 + r / 300, 0.15, 0.92);
  if (good) { fx.rel(g, to, Math.round(10 * E.k)); fx.pres(g, Math.round(E.k * 2)); grow(g, "ikna", 0.5); }
  else fx.rel(g, to, -3);
  const notes = {
    ven: _t("Doj elçiyi Büyük Konsey salonunda kabul etti; Murano camından bir avize hediye etti. Elçi, Venedik'in donanmasından çok tüccarlarının kesesinden korktuğunu yazıyor."),
    fra: _t("Kral elçiyi Louvre'da kabul etti. Habsburglara karşı ortak düşmanlık sofrada bile konuşuldu; elçi Fransızların sözlerine değil yüzlerine bakmayı tavsiye ediyor."),
    ing: _t("Kraliçe elçiyi bizzat kabul etti, Latince konuştu. İngiliz tüccarları Levant'ta Venedik'in yerini almak istiyor; elçi kalay ve kumaş getirdiklerini yazıyor."),
    hab: _t("İmparator elçiyi Prag'da bekletti, sonra soğuk bir törenle kabul etti. Elçi sınır kalelerinin tamir edildiğini kendi gözüyle gördüğünü yazıyor."),
    saf: _t("Şah elçiyi Kazvin'de kabul etti; ikram bol ama sözler ölçülü. Elçi Kızılbaş beylerinin şaha tam itaat etmediğini fark etmiş."),
    fel: _t("Felemenk eyaletlerinin meclisi elçiyi tüccarlar gibi pazarlıkla karşıladı. Elçi bu cumhuriyetin gemilerinin her denizde olduğunu yazıyor."),
    mos: _t("Çar elçiyi Kremlin'de altın kaplı bir salonda kabul etti. Elçi Kazan ve Astrahan yolunun Moskova için ne kadar önemli olduğunu not etmiş."),
    isp: _t("İspanya kralı elçiyi Escorial'de kabul etmedi; vezirleriyle görüştürdü. Elçi, Amerika gümüşünün bu sarayı nasıl şişirdiğini uzun uzun anlatıyor."),
    pap: _t("Papa elçiyi kabul etmedi; elçi Roma'da bir kardinalle gizlice görüştü. Kutsal ittifakın yeniden kurulmasına kimsenin hevesli olmadığını yazıyor."),
  };
  const t = _t`Sefaretname: ${CNc(to)}`, x = (notes[to] || "") + "\n\n" + (good ? _t("Elçi hürmetle karşılandı; iki devletin arası ısındı.") : _t("Elçi soğuk karşılandı; hediyeler pek beğenilmedi."));
  logEv(g, t, x, "olay", ["osm", to]);
  return { t, x };
}

export function meclisMonth(g, R) {
  const M = ensureMc(g); if (!M) return;
  const C = g.court, now = monthIdx(g);
  // humbaracı ve lağımcı ocakları kuşatmayı hızlandırır
  if (hooksR.siegeMul && !hooksR.siegeMul.__mc) { const base = hooksR.siegeMul; hooksR.siegeMul = (gg, list) => base(gg, list) * (1 + 0.08 * ((gg.court && gg.court.mc && gg.court.mc.ocak.hum) || 0) + 0.08 * ((gg.court && gg.court.mc && gg.court.mc.ocak.lag) || 0)); hooksR.siegeMul.__mc = true; }
  // kadının kalitesi her ay rüşveti ve adaleti iter
  rus(g, (50 - M.kadi) / 260);
  if (C.adl) C.adl.v = clamp(C.adl.v + (M.kadi - 50) / 400, 0, 100);
  // mukataalar: iltizama verilen her kaynak peşin para getirir, köylüyü ezer
  const il = Object.values(M.muk).filter(v => v === "iltizam").length;
  if (il) { fx.gold(g, il * 1.2); adlMod(g, "reaya", -0.25 * il); rus(g, 0.05 * il); }
  // bezirgânbaşı
  if (M.bez === "kayirma") { rus(g, 0.15); adlMod(g, "saray", 0.2); }
  else if (M.bez === "ucuz") { fx.gold(g, 0.8); adlMod(g, "saray", -0.25); }
  // ocakların ulufesi
  const oc = M.ocak.hum + M.ocak.lag; if (oc) fx.gold(g, -0.6 * oc);
  if (!R || !R.events) return;
  if (M.elci && now >= M.elci.back) { R.events.push(sefaretname(g)); return; }
  const P = C.pad;
  if (P && P.last && P.last.ok && now - P.last.at <= 2 && M.timarAt < P.last.at) { M.timarAt = P.last.at; R.events.push({ court: timarScene(g) }); return; }
  if (now >= M.kadiAt) { M.kadiAt = now + 10 + Math.floor(Math.random() * 6); R.events.push({ court: kadiScene(g) }); return; }
  if (now >= M.tarAt) { M.tarAt = now + 12 + Math.floor(Math.random() * 6); R.events.push({ court: tarikatScene(g) }); return; }
  if (now >= M.cemAt) { M.cemAt = now + 40 + Math.floor(Math.random() * 30); R.events.push({ court: cemaatScene(g) }); return; }
  if (!M.basma && g.y >= 1588 && roll(0.2)) { M.basma = -1; R.events.push({ court: basmaScene(g) }); return; }
}

const MUK = [["gum", _t("Gümrük")], ["dar", _t("Darphane")], ["tuz", _t("Tuzlalar")]];
const BEZ = [["adil", _t("açık ihale")], ["kayirma", _t("saray tüccarı")], ["ucuz", _t("en ucuz teklif")]];
export function meclisAct(g, kind, id) {
  const M = ensureMc(g), now = monthIdx(g);
  if (kind === "muk") { const k = id; if (!M.muk[k]) return { err: "?" }; M.muk[k] = M.muk[k] === "emanet" ? "iltizam" : "emanet";
    if (M.muk[k] === "iltizam") { fx.gold(g, 6); return { text: _t("Mültezim peşin parayı hazineye yatırdı. Kaynak artık onun; kâr da, zulüm de.") }; }
    return { text: _t("Kaynak yeniden emanete, devletin memurlarına verildi. Gelir yavaş gelir ama köylü rahat eder.") }; }
  if (kind === "bez") { const i = BEZ.findIndex(b => b[0] === M.bez); M.bez = BEZ[(i + 1) % 3][0]; return { text: { adil: _t("Saray alımları açık ihaleyle yapılacak."), kayirma: _t("Saray alımlarını artık gözde bir tüccar yapacak: kumaş iyi, fiyat yüksek, kese ağır."), ucuz: _t("Saray en ucuz teklifi alacak. Harem kumaşların kalitesinden şikâyet etmeye hazırlanıyor.") }[M.bez] }; }
  if (kind === "ocak") { if (M.ocak[id] == null) return { err: "?" }; if (M.ocak[id]) return { err: _t("Bu ocak zaten kurulu.") };
    const cost = scaledCost(g, 18); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") }; g.c.osm.gold -= cost; M.ocak[id] = 1;
    logEv(g, id === "hum" ? _t("Humbaracı ocağı kuruldu") : _t("Lağımcı ocağı kuruldu"), _t("Kuşatmalarda yeni bir ocağın askerleri çalışacak."), "olay", ["osm"]);
    return { text: id === "hum" ? _t("Humbaracılar ilk havan toplarını Okmeydanı'nda denedi. Kale duvarlarının ardı artık güvenli değil.") : _t("Lağımcılar Kâğıthane'de ilk tünellerini kazdı. Surların altından da gidilir.") }; }
  if (kind === "elci") { if (M.elci) return { err: _t("Bir heyet zaten yolda.") }; if (!ELCI_TO.includes(id) || !g.c[id] || !g.c[id].alive) return { err: "?" }; return { scene: elciScene(g, id) }; }
  if (kind === "senlik") { const P = g.court.pad; if (!P || !P.last || !P.last.ok || now - P.last.at > 6) return { err: _t("Şenlik bir zaferden sonra yapılır.") }; if (M.senlikAt >= P.last.at) return { err: _t("Bu zaferin şenliği yapıldı.") };
    return { scene: senlikScene(g, "fetih") }; }
  return { err: "?" };
}

export function meclisHtml(g) {
  const M = ensureMc(g); if (!M) return "";
  const now = monthIdx(g), P = g.court.pad, canSen = P && P.last && P.last.ok && now - P.last.at <= 6 && M.senlikAt < P.last.at;
  const kq = M.kadi >= 70 ? _t("dürüst") : M.kadi >= 50 ? _t("idare eder") : _t("rüşvetçi");
  const b = (k, t, n, ana) => `<button type="button" class="b s${ana ? " main" : ""}" data-rwp="${k}"${kapali(n)}>${etiket(t)}</button>`;
  const muk = MUK.map(([k, n]) => { const il = M.muk[k] === "iltizam"; return satir({ gum: "🚢", dar: "🪙", tuz: "🧂" }[k], n, il ? _t("İltizamda: peşin para, köylüye yük") : _t("Emanette: devlet memuru toplar"), b("muk:" + k, il ? _t("Emanete al") : _t("İltizama ver"))); }).join("");
  const bez = BEZ.find(b => b[0] === M.bez)[1], bc = scaledCost(g, 18), az = g.c.osm.gold < bc && _t("Hazine yetmiyor.");
  const oc = [["hum", "💣", _t("Humbaracı ocağı"), _t("Kuşatmada havan topu: surun ardını vurur.")], ["lag", "⛏", _t("Lağımcı ocağı"), _t("Kuşatmada surun altına tünel kazar.")]].map(([k, ic, n, d]) => satir(ic, n, M.ocak[k] ? "✓ " + _t("Kurulu") : d, M.ocak[k] ? "" : b("ocak:" + k, _t("Kur") + " · " + bc, az))).join("");
  const to = ELCI_TO.filter(id => g.c[id] && g.c[id].alive).map(id => `<option value="${id}">${esc(CN(id))}</option>`).join("");
  const el = satir("🕊", _t("Elçilik heyeti"), M.elci ? _t`${CNc(M.elci.to)} yolunda bir heyet var.` : _t("Bir saraya büyük heyet gönder."), M.elci ? "" : `<select class="mc-to" aria-label="${esc(_t("Elçi gidecek devlet"))}">${to}</select>` + b("elci:sel", _t("Elçi gönder")));
  const tar = [["halvet", _t("Halvetî")], ["bektas", _t("Bektaşî")], ["mevlev", _t("Mevlevî")]].map(([k, n]) => `${esc(n)} ${Math.round(M.tar[k])}`).join(" · ");
  return `<div class="rw-pal rw-mc"><b>${esc(_t("Divan işleri"))}</b><small>${esc(_t`Kadılar: ${kq} · Tarikatlarla gönül: ${tar}`)}</small><div class="pn-satlar">`
    + (canSen ? satir("🎆", _t("Zafer şenliği"), _t("Son zaferi halkla kutla."), b("senlik:x", _t("Şenlik yap"), "", 1)) : "")
    + muk + satir("🧵", _t("Bezirgânbaşı"), _t`Saray alımları: ${bez}`, b("bez:x", _t("Değiştir"))) + oc + el + `</div></div>`;
}
