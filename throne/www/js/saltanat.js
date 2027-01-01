// Saltanatın gündelik ayrıntıları (0.77.0). Kerem Kaya'nın "padişahlık: yapılmamış özellikler" listesinden ikinci parti:
//  cülus sikkesi ve tuğra, Mısır irsaliyesi, savaş esirleri ve fidye, ordugâh olayları, Cuma selamlığı ve kandil donanması,
//  tahrir defteri, şehzadelerin mektupları, hekimbaşı ve perhiz, müneccimbaşının eşref saati, "Neden değişti?" özeti.
// Durum G.court.sl içinde; aylık işler saltMonth, kart saltHtml, düğmeler saltAct.
import { kis } from "./meclikis.js";
import { _t } from "./i18n.js";
import { sira } from "./varyant.js";
import { kapali, satir, etiket } from "./pano.js";
import { monthIdx, logEv, hooksR } from "./realm.js";
import { courtFx as fx, scaledCost, grow, sultanAge, T } from "./court.js";
import { kidName } from "./harem.js";
import { COUNTRIES } from "./world.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const niz = (g, v) => { g.court.nizam = clamp((g.court.nizam || 50) + v, 0, 100); };
const CN = id => (COUNTRIES[id] && COUNTRIES[id].short) || id;

export function ensureSl(g) {
  const C = g.court; if (!C) return null;
  const now = monthIdx(g);
  if (!C.sl) C.sl = { culus: 0, irsAt: now + 4, esirAt: -99, foe: null, ordAt: -99, cumaAt: -99, kandilAt: now + 5, tahrir: null, tahrirN: 0, tahrirAt: -99,
    mektupAt: now + 6, saglik: 78, perhiz: 0, hastaAt: -99, esref: -99, esrefAt: -99, snap: null, diff: null };
  return C.sl;
}
const S = g => g.court.sl;

// ---------- cülus sikkesi ve tuğra: saltanatın ilk ayında bir kez
function culusSikke(g) {
  const sl = S(g), mev = g.court.mev;
  return { bg: "divan", t: _t("Cülus sikkesi ve tuğra"), ...kis(g, "sikke"), nes: "sikke",
    x: _t("Darphane emini yeni sikkenin kalıplarını getirdi; nişancı da tuğranın ilk çekilişini. Sikkenin bir yüzünde senin tuğran, öbüründe darp yeri ve cülus yılı olacak. Asıl soru gümüşün ayarı: tam ayar halkın güvenini, hafif ayar hazinenin kesesini doldurur."),
    ch: [
      { t: _t("Tam ayar, sade tuğra"), main: true, fx: g => { sl.culus = 1; fx.pres(g, 2); adlMod(g, "esnaf", 4); adlMod(g, "asker", 2); logEv(g, _t("Cülus sikkesi basıldı"), _t("Yeni sikke tam ayarla basıldı."), "olay", ["osm"]); return _t("İlk akçeler darphaneden sıcak sıcak çıktı. Sarraflar dişleriyle ısırıp gülümsedi: gümüş tam."); } },
      { t: _t("Tam ayar, altın yaldızlı görkemli tuğra"), cost: 6, fx: g => { sl.culus = 1; fx.pres(g, 4); adlMod(g, "saray", 3); grow(g, "siyasi", 0.3); return _t("Nişancının fırçası günlerce durmadı. Fermanların başındaki tuğran, Frenk elçilerinin bile gözünü alıyor."); } },
      { t: _t("Ayarı biraz düşür, farkı hazineye koy"), fx: g => { sl.culus = 2; fx.gold(g, 14); adlMod(g, "esnaf", -5); adlMod(g, "asker", -3); if (mev) { mev.ayar = clamp((mev.ayar || 100) - 4, 40, 100); mev.fiyat = (mev.fiyat || 1) + 0.03; } return _t("Hazine bu ay rahatladı. Ama çarşıda yeni akçeye \"hafif\" diyorlar; yeniçeri ulufesini tartarak alıyor."); } },
    ] };
}

// ---------- Mısır irsaliyesi: yılda bir hazine-i Mısriyye gelir
function irsaliye(g) {
  const kurak = roll(0.3);
  return { bg: "divan", t: _t("Mısır'ın yıllık altını geldi"), gel: "irsaliye", ...kis(g, "irsaliye"), nes: "altin",
    x: (kurak ? _t("Nil bu yıl az taştı; Mısır beylerbeyi kıtlıktan yakınıyor. ") : _t("Nil bu yıl bereketle taştı. ")) + _t("Develer Üsküdar'dan girdi: Mısır hazinesi sandıklarla, mühürlü keselerle. Defterdar sandıkların bir kısmının Mısır'daki memlûk beylerinin elinde kaldığını fısıldıyor."),
    ch: [
      { t: _t("Hazineyi tam iste, eksik kalanı sordur"), main: true, fx: g => { fx.gold(g, kurak ? 10 : 18); adlMod(g, "reaya", kurak ? -3 : -1); niz(g, 1); logEv(g, _t("Mısır'ın yıllık altını"), _t("Mısır hazinesi tam olarak istendi."), "olay", ["osm"]); return kurak ? _t("Sandıklar tamamlandı; Kahire'de ise beylerbeyi köylüden iki kez vergi topladı.") : _t("Sandıklar hazineye indi. Defterdar bu yılın hesabını rahat kapattı."); } },
      { t: _t("Bir kısmını Mekke, Medine ve kıtlığa bırak"), fx: g => { fx.gold(g, kurak ? 5 : 11); adlMod(g, "ulema", 3); adlMod(g, "reaya", 2); fx.pres(g, 1); return _t("Mekke ve Medine'nin fakirlerine buğday gemisi yollandı. Hacılar padişahın adını duayla anacak."); } },
      { t: _t("Memlûk beylerini teftiş ettir"), fx: g => { fx.gold(g, 8); niz(g, 2); g.court.plot = clamp((g.court.plot || 0) + 2, 0, 100); grow(g, "gozlem", 0.4); return _t("Müfettiş Kahire'ye yola çıktı. Beyler sandıkları bulmaya, saklamaktan daha çok hevesli görünüyor şimdi."); } },
    ] };
}

// ---------- savaş esirleri ve fidye
function esirScene(g) {
  const sl = S(g), foe = sl.foe, fn = foe ? CN(foe) : _t("düşman");
  return { bg: "divan", t: _t("Savaş esirleri"), ...kis(g, "esir"), nes: "zincir",
    x: _t`Zaferden sonra Yedikule'ye esirler getirildi: ${fn} subayları, birkaç soylu ve yüzlerce asker. Aralarında bir kumandanın oğlu var; ailesi büyük fidye vermeye hazır olduğunu bildirdi. Kaptan Paşa ise kadırgalar için kürekçi istiyor.`,
    ch: [
      { t: _t("Fidyeyle sal"), main: true, fx: g => { fx.gold(g, 12); if (foe) fx.rel(g, foe, 4); logEv(g, _t("Esirler fidyeyle salındı"), _t`${fn} esirleri fidye karşılığında salındı.`, "olay", ["osm"].concat(foe ? [foe] : [])); return _t("Fidyeler Galata'daki tüccarlar aracılığıyla ödendi. Kumandanın oğlu giderken Yedikule'nin duvarına uzun uzun baktı."); } },
      { t: _t("Kadırgalara kürekçi ver"), fx: g => { fx.mor(g, 0.03); fx.gold(g, 3); if (foe) fx.rel(g, foe, -4); return _t("Esirler Kasımpaşa'ya, kadırgaların zincirlerine götürüldü. Donanmanın kürek sırası bu yıl dolu."); } },
      { t: _t("Hepsini azat et"), fx: g => { fx.pres(g, 3); adlMod(g, "ulema", 2); if (foe) fx.rel(g, foe, 8); grow(g, "ikna", 0.4); return _t`Esirler kendi ülkelerine yollandı. ${fn} sarayında padişahın cömertliği konuşuluyor.`; } },
    ] };
}

// ---------- ordugâh olayları: padişah seferdeyken
const ORDU = [
  g => ({ bg: "sefer", hava: "yagmur", t: _t("Ordugâhta yağmur"), ...kis(g, "yagmur"),
    x: _t("Üç gündür yağmur durmadı. Toplar çamura saplandı, develer ilerlemiyor. Ağalar ordunun birkaç gün dinlenmesini istiyor; sadrazam ise yolu kaybetmekten korkuyor."),
    ch: [
      { t: _t("Mola ver, çadırlar kurulsun"), fx: g => { fx.mor(g, 0.04); return _t("Ordu iki gün dinlendi. Ocaklarda çorba kaynadı, askerin yüzü güldü."); } },
      { t: _t("Yürüyüşe devam: toplar elle çekilsin"), main: true, fx: g => { fx.mor(g, -0.03); grow(g, "cesaret", 0.4); return _t("Padişah atından inip bir topun halatına el attı. Askerler bunu görünce yükleri sessizce omuzladı."); } },
    ] }),
  g => ({ bg: "sefer", t: _t("Ordugâhta salgın"), ...kis(g, "salgin"),
    x: _t("Sıtma ordugâhta yayılıyor. Cerrahbaşı hastaları ayırmak, suyu kaynatmak istiyor; ağalar bunun askeri korkutacağını söylüyor."),
    ch: [
      { t: _t("Cerrahbaşını dinle, hastaları ayır"), main: true, fx: g => { fx.mor(g, -0.01); grow(g, "zeka", 0.4); return _t("Hastalar dere kenarındaki çadırlara taşındı. Salgın bir haftada yavaşladı."); } },
      { t: _t("Duayla yetin, yola devam"), fx: g => { fx.mor(g, -0.06); return _t("Ordu yürüdü; ama yol kenarında her gün yeni mezarlar kazıldı."); } },
    ] }),
  g => ({ bg: "sefer", t: _t("Casus yakalandı"), ...kis(g, "casus"),
    x: _t("Akıncılar ordugâhın etrafında dolaşan bir derviş yakaladı. Heybesinde ordunun yolunu gösteren bir kâğıt çıktı. Kime çalıştığını söylemiyor."),
    ch: [
      { t: _t("Sorguya çek"), main: true, chance: 0.6, fx: (g, ok) => { if (ok) { fx.mor(g, 0.03); grow(g, "gozlem", 0.5); return _t("Derviş sonunda konuştu: düşmanın ileri karakolunun yeri öğrenildi. Akıncılar gece baskınına çıktı."); } return _t("Derviş tek kelime etmedi. Sabah çadırında ölü bulundu."); } },
      { t: _t("Yanlış haberle geri yolla"), fx: g => { fx.mor(g, 0.02); grow(g, "siyasi", 0.4); return _t("Dervişe ordunun başka yoldan gideceği söylendi ve kaçmasına göz yumuldu. Bakalım düşman yutacak mı?"); } },
    ] }),
  g => { const paid = g.court.ulufeT != null && g.turn - g.court.ulufeT <= 4; return { bg: "sefer", t: paid ? _t("Yeniçeriler sefer bahşişi istiyor") : _t("Yeniçeriler ulufe istiyor"), ...kis(g, "ordulufe"),
    x: paid ? _t("Ulufeler daha yeni ödendi, ama konak yerinde yeniçeriler kazanlarını devirmekle tehdit ediyor: \"Yol uzun, çarık eskidi; sefer bahşişi isteriz.\" Ağa, verilmezse yarınki yürüyüşe kimsenin çıkmayacağını söylüyor.") : _t("Konak yerinde yeniçeriler kazanlarını devirmekle tehdit ediyor: ulufeleri iki aydır gecikmiş. Ağa, ödenmezse yarınki yürüyüşe kimsenin çıkmayacağını söylüyor."),
    ch: [
      { t: _t("Hazine çadırından öde"), cost: 8, main: true, fx: g => { g.court.ulufeT = g.turn; fx.mor(g, 0.04); g.court.disiplin = clamp(g.court.disiplin + 2, 0, 100); return _t("Keseler dağıtıldı; kazanlar yerinde kaldı. Sabah davullar zamanında çaldı."); } },
      { t: _t("Elebaşlarını cezalandır"), fx: g => { fx.mor(g, -0.04); g.court.disiplin = clamp(g.court.disiplin + 4, 0, 100); adlMod(g, "asker", -4); return _t("Üç elebaşı ordunun önünde falakaya yatırıldı. Ses kesildi; ama bakışlar soğudu."); } },
    ] }; },
];

// ---------- Cuma selamlığı: padişah halkın önüne çıkar
const CAMI = [
  ["aya", _t("Ayasofya"), _t("Saraya en yakın cami; elçiler ve tüccarlar alayı seyreder.")],
  ["sul", _t("Süleymaniye"), _t("Uzun bir alay yolu; esnaf dükkânlarının önünden geçer.")],
  ["mah", _t("Bir mahalle mescidi"), _t("Küçük bir alay, sade bir kalabalık; dilekçeler doğrudan sana uzanır.")],
];
function cumaScene(g, id) {
  const sl = S(g), c = CAMI.find(x => x[0] === id) || CAMI[0];
  return { bg: "sehir", t: _t`Cuma selamlığı: ${c[1]}`, ...kis(g, "cuma"),
    x: _t`Solaklar ve peyklerle alay yola çıktı. ${c[2]} Kalabalığın içinden yaşlı bir kadın bir dilekçe uzatıyor: oğlu kadının hapsinde, haksız yere.`,
    ch: [
      { t: _t("Dilekçeyi kendi elinle al"), main: true, fx: g => { sl.cumaAt = monthIdx(g); adlMod(g, "reaya", id === "mah" ? 5 : 3); fx.pres(g, id === "aya" ? 2 : 1); grow(g, "ikna", 0.3); if (g.court.adl) g.court.adl.v = clamp(g.court.adl.v + 1, 0, 100); return _t("Kadın dilekçeyi verirken ağladı. Ertesi hafta oğlu serbest bırakıldı; mahalle bunu yıllarca anlatacak."); } },
      { t: _t("Solakbaşına aldır, Divan'a havale et"), fx: g => { sl.cumaAt = monthIdx(g); adlMod(g, "reaya", 1); if (id === "sul") adlMod(g, "esnaf", 2); return _t("Dilekçe kâtibin kesesine girdi. Alay ağır ağır camiye ulaştı."); } },
      { t: _t("Halka avuç avuç akçe saçtır"), cost: 4, fx: g => { sl.cumaAt = monthIdx(g); adlMod(g, "reaya", 3); fx.unrest(g, -0.01); return _t("Gümüş akçeler kaldırım taşlarında şıngırdadı. Çocuklar alayın peşinden camiye kadar koştu."); } },
    ] };
}
function kandilScene(g) {
  const sl = S(g), n = pick([_t("Mevlid Kandili"), _t("Berat Kandili"), _t("Miraç Kandili"), _t("Regaib Kandili")]);
  return { bg: "gece", t: n, soy: "kandil", ...kis(g, "kandil"),
    x: _t`${n} geliyor. Minarelerin şerefelerine kandil asılacak; padişah camilerde mevlid okunacak. Saraydan helva ve şerbet dağıtılması âdettir.`,
    ch: [
      { t: _t("Mahyalar kurulsun, helva dağıtılsın"), cost: 5, main: true, fx: g => { sl.kandilAt = monthIdx(g); adlMod(g, "reaya", 3); adlMod(g, "ulema", 3); fx.unrest(g, -0.01); return _t("Minareler arasına gerilen iplerde ışıktan yazılar parladı. Halk gece yarısına kadar sokaklardaydı."); } },
      { t: _t("Sade bir mevlid okutulsun"), fx: g => { sl.kandilAt = monthIdx(g); adlMod(g, "ulema", 1); return _t("Ayasofya'da mevlid okundu. Sarayın kapısı bu gece kapalı kaldı."); } },
    ] };
}

// ---------- şehzadelerin mektupları (sancaktaki şehzadeden)
function mektupScene(g, k) {
  const H = g.court.harem, nm = kidName(k);
  const M = [
    [_t("Sancağımda kadılar rüşvet alıyor, sipahiler köylüyü eziyor. Bir müfettiş gönderirseniz düzeni kurarım."), "siyaset"],
    [_t("Sancağımın hazinesi boş; kapı halkıma ulufe veremiyorum. Babamın lütfunu bekliyorum."), "gold"],
    [_t("Avda bir ayı vurdum; derisini size gönderiyorum. Hocam bana Farsça şiir okutmaya başladı."), "ilim"],
    [_t("Sınırdan haberler geliyor; akıncılarla birlikte bir keşfe çıkmak istiyorum. İzin verir misiniz?"), "kilic"],
    [_t("Burada herkes bana gülümsüyor. Hangisinin gerçek olduğunu nasıl anlarım? Siz nasıl anlıyorsunuz?"), "siyaset"],
    [_t("Dün mahkemede oturdum. İki taraf da haklıydı. Kadı bana baktı, ben kadıya. Ne yapmam gerekirdi?"), "siyaset"],
    [_t("Nehir taştı, köprü gitti. Köylüyle birlikte taş taşıdım; ellerim yazıyı eğri yazıyor, kusura bakmayın."), "kilic"],
    [_t("Pazarda bir adam bana \"padişahın oğlu\" değil, adımla seslendi. Hoşuma gitti. Gitmemeli miydi?"), "siyaset"],
    [_t("Ambarda çürüyen buğday buldum. Defterde taze yazıyordu. Kâtibi mi değiştireyim, defteri mi?"), "gold"],
    [_t("Hocam öldü. Son dersimiz yarım kaldı; kitabı açık bıraktım, kapatmaya elim varmıyor."), "ilim"],
    [_t("Bir yıldız haritası çizdim. Sizin pencerenizden de aynı yıldız görünüyor mu? Akşam yatsıdan sonra bakın."), "ilim"],
    [_t("Eşkıya bir köyü basmıştı. Yetiştim. Kimseye söylemedim ama korktum; siz de korkar mıydınız?"), "kilic"],
    [_t("Sarayımın çatısı akıyor. Tamir parası istemiyorum; yalnız sizinkinin de akıp akmadığını merak ettim."), "gold"],
    [_t("Annemin sevdiği gülü buraya diktim. Tutmadı. Bir daha diktim. Bu kez galiba tutacak."), "ilim"],
  ], L = M[sira(g, "mktp", M.length)];
  return { bg: "divan", sor: 1, t: _t`Mektup: ${nm}`, ...kis(g, "mektup"), nes: "mektup",
    x: _t`Ulak mühürlü bir mektup getirdi. ${nm} yazıyor:\n\n"Devletli babam, elinizden öperim. ${L[0]}"`,
    ch: [
      { t: _t("Sıcak bir cevap ve bir kese yolla"), cost: 4, main: true, fx: g => { k.sad = clamp((k.sad || 60) + 10, 0, 100); if (L[1] === "gold") k.siyaset = clamp(k.siyaset + 3, 0, 100); return _t("Mektubunu kendi elinle yazdın. Şehzade onu yastığının altında saklayacak."); } },
      { t: _t("Öğüt ver: sabırlı ol, kanunu gözet"), fx: g => { k.sad = clamp((k.sad || 60) + 4, 0, 100); const s = L[1] === "gold" ? "siyaset" : L[1]; k[s] = clamp((k[s] || 10) + 5, 0, 100); grow(g, "sabir", 0.3); return _t("Cevabında uzun uzun anlattın: devlet sabırla, adalet kanunla yürür. Şehzade öğüdünü lalasına okuttu."); } },
      { t: _t("Kısa kes: işine baksın"), fx: g => { k.sad = clamp((k.sad || 60) - 8, 0, 100); return _t("Kâtip iki satırlık bir cevap yazdı. Şehzadenin sarayında o akşam kimse konuşmadı."); } },
    ] };
}

// ---------- hekimbaşı: padişahın sağlığı
function hastaScene(g) {
  const sl = S(g);
  return { bg: "gece", sor: 1, t: _t("Padişah rahatsız"), ...kis(g, "hasta"),
    x: _t("Gece göğsünde bir ağırlıkla uyandın. Hekimbaşı nabzını tuttu, idrarını şişede ışığa tuttu: \"Sultanım, sofranız ağır, uykunuz az. Bir süre perhiz ve istirahat gerek.\" Divan'da ise padişahın hasta olduğu söylentisi şimdiden dolaşıyor."),
    ch: [
      { t: _t("Hekimbaşını dinle: perhiz ve istirahat"), main: true, fx: g => { sl.perhiz = 1; sl.saglik = clamp(sl.saglik + 12, 0, 100); grow(g, "sabir", 0.5); niz(g, -1); return _t("İki hafta Divan'a çıkmadın. Sadrazam işleri yürüttü; sen ise bahçede yürüdün ve sade çorba içtin."); } },
      { t: _t("Hastalığı sakla, Divan'a çık"), fx: g => { sl.saglik = clamp(sl.saglik - 6, 0, 100); grow(g, "cesaret", 0.3); fx.unrest(g, -0.01); return _t("Divan'da dimdik oturdun. Kimse bir şey fark etmedi; ama akşam merdivenleri zor çıktın."); } },
      { t: _t("Frenk hekimini çağırt"), cost: 5, chance: 0.6, fx: (g, ok) => { if (ok) { sl.saglik = clamp(sl.saglik + 18, 0, 100); return _t("Venedikli hekimin şurubu acıydı ama işe yaradı. Hekimbaşı ise kıskançlıktan bir hafta konuşmadı."); } sl.saglik = clamp(sl.saglik - 4, 0, 100); adlMod(g, "ulema", -2); return _t("Frenk hekiminin kan alması seni iyice halsiz bıraktı. Ulema \"padişahı kâfire emanet ettiler\" diye söyleniyor."); } },
    ] };
}

// ---------- tahrir defteri
function tahrirDone(g) {
  const sl = S(g); sl.tahrir = null; sl.tahrirN++;
  const gain = 2 + Math.floor(Math.random() * 3);
  niz(g, 4); g.court.rusvet = clamp((g.court.rusvet || 0) - 3, 0, 100); fx.gold(g, gain);
  const t = _t("Sayım defteri tamamlandı"), x = _t("Emin ve kâtipler köy köy gezip haneleri, çiftleri, değirmenleri yazdı. Yeni defter Defterhane'ye kondu: kimin ne vereceği artık açık. Gizlenen vergiler ortaya çıktı, tımarların gerçek geliri belli oldu.");
  logEv(g, t, x, "olay", ["osm"]); return { t, x };
}

export function saltMonth(g, R) {
  const sl = ensureSl(g); if (!sl) return;
  const C = g.court, now = monthIdx(g), c = g.c.osm, P = C.pad;
  // "Neden değişti?": geçen aydan bu aya farklar
  const cur = { gold: Math.round(c.gold), unrest: Math.round(c.unrest * 100), pres: Math.round(c.pres), nizam: Math.round(C.nizam || 0), rusvet: Math.round(C.rusvet || 0), disiplin: Math.round(C.disiplin || 0) };
  if (sl.snap) { const d = {}; for (const k in cur) d[k] = cur[k] - sl.snap[k]; sl.diff = { d, y: g.y, m: g.m }; }
  sl.snap = cur;
  // eşref saati: kısa süreli savaş bereketi
  if (hooksR.armyMul && !hooksR.armyMul.__sl) { const base = hooksR.armyMul; hooksR.armyMul = (gg, a) => base(gg, a) * (a.o === "osm" && gg.court && gg.court.sl && monthIdx(gg) <= gg.court.sl.esref ? 1.06 : 1); hooksR.armyMul.__sl = true; }
  else if (!hooksR.armyMul) { hooksR.armyMul = (gg, a) => (a.o === "osm" && gg.court && gg.court.sl && monthIdx(gg) <= gg.court.sl.esref ? 1.06 : 1); hooksR.armyMul.__sl = true; }
  // sağlık: yaş ve perhiz
  const age = sultanAge(g);
  sl.saglik = clamp(sl.saglik + (sl.perhiz ? 0.35 : 0) - Math.max(0, age - 40) * 0.03 - ((C.harem && C.harem.masraf === "bol") ? 0.15 : 0), 5, 100);
  if (sl.perhiz && roll(0.08)) sl.perhiz = 0;
  if (P && P.sefer && P.sefer.foe) sl.foe = P.sefer.foe;
  // tahrir sürüyor
  if (sl.tahrir && now >= sl.tahrir) { if (R && R.events) R.events.push(tahrirDone(g)); else tahrirDone(g); return; }
  if (sl.tahrirN) fx.gold(g, 0.25 * sl.tahrirN);
  if (!R || !R.events) return;
  if (!sl.culus) { sl.culus = -1; R.events.push({ court: culusSikke(g) }); return; }
  if (sl.saglik < 40 && now - sl.hastaAt > 10 && roll(0.3)) {
    sl.hastaAt = now;
    // uzun saltanatta (2.72) aynı hastalık her yıl kapıya gelmez: arada hekimbaşı perhizi kendisi yazar
    if (now - (sl.hastaSor || -999) > (g.y >= 1700 ? 110 : g.y >= 1640 ? 54 : 10)) { sl.hastaSor = now; R.events.push({ court: hastaScene(g) }); return; }
    sl.perhiz = 1; sl.saglik = clamp(sl.saglik + 12, 0, 100); (R.satir = R.satir || []).push(_t("Hekimbaşı yine perhiz yazdı: iki hafta sade sofra, erken uyku"));
  }
  if (P && P.last && P.last.ok && now - P.last.at >= 1 && now - P.last.at <= 3 && sl.esirAt < P.last.at && roll(0.6)) { sl.esirAt = P.last.at; R.events.push({ court: esirScene(g) }); return; }
  if (P && P.sefer && P.sefer.sultan && now - sl.ordAt >= 2 && roll(0.35)) { sl.ordAt = now; R.events.push({ court: pick(ORDU)(g) }); return; }
  if (now >= sl.irsAt) { sl.irsAt = now + 12; if (g.owner && g.owner.kahire === "osm") { R.events.push({ court: irsaliye(g) }); return; } }
  if (now >= sl.mektupAt) { sl.mektupAt = now + 7 + Math.floor(Math.random() * 6); const H = C.harem, k = H && H.kids.find(x => x.alive && x.g === "e" && x.sancak && x.sancak !== "saray"); if (k) { R.events.push({ court: mektupScene(g, k) }); return; } }
  if (now >= sl.kandilAt + 9 && roll(0.12)) { sl.kandilAt = now; R.events.push({ court: kandilScene(g) }); return; }
}

const DLBL = { gold: _t("Hazine"), unrest: _t("Huzursuzluk"), pres: _t("Şan"), nizam: _t("Düzen"), rusvet: _t("Rüşvet"), disiplin: _t("Disiplin") };
const BAD = { unrest: 1, rusvet: 1 };
export function saltAct(g, kind, id) {
  const sl = ensureSl(g), now = monthIdx(g);
  if (kind === "cuma") { if (now - sl.cumaAt < 2) return { err: _t("Bu ay selamlığa çıktın; halk her cuma alay beklemez.") }; return { scene: cumaScene(g, id) }; }
  if (kind === "tahrir") { if (sl.tahrir) return { err: _t("Sayım zaten sürüyor.") }; if (now - sl.tahrirAt < 120) return { err: _t("Son sayım daha yeni; defterler on yılda bir yenilenir.") };
    const cost = scaledCost(g, 14); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") }; g.c.osm.gold -= cost; sl.tahrir = now + 8; sl.tahrirAt = now; adlMod(g, "reaya", -2);
    return { text: _t("Emin ve kâtipler sancaklara dağıldı. Defter sekiz ayda tamamlanacak; köylü sayılmaktan hoşlanmaz.") }; }
  if (kind === "perhiz") { sl.perhiz = sl.perhiz ? 0 : 1; return { text: sl.perhiz ? _t("Hekimbaşının perhizi başladı: sade sofra, erken uyku, sabah yürüyüşü.") : _t("Perhiz bitti. Matbah yine ağır yemekler pişiriyor.") }; }
  if (kind === "esref") { if (now - sl.esrefAt < 12) return { err: _t("Müneccimbaşı yıldızları bu yıl bir kez okudu.") }; const cost = scaledCost(g, 3); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") }; g.c.osm.gold -= cost; sl.esrefAt = now; sl.esref = now + 2;
    return { text: T(g, "zeka") >= 50 ? _t("Müneccimbaşı usturlabını kaldırdı: \"Eşref saati yakın.\" Sen yıldızlardan çok askerin inancına güveniyorsun; ama asker buna inanıyor ve iki ay boyunca gönülleri yüksek olacak.") : _t("Müneccimbaşı usturlabını kaldırdı: \"Eşref saati yakın, sultanım.\" İki ay boyunca ordunun gönlü yüksek olacak.") }; }
  return { err: "?" };
}

export function saltHtml(g) {
  const sl = ensureSl(g); if (!sl) return "";
  const now = monthIdx(g);
  let diff = "";
  if (sl.diff) {
    const parts = Object.entries(sl.diff.d).filter(([, v]) => v).map(([k, v]) => { const good = BAD[k] ? v < 0 : v > 0; return `<span style="color:${good ? "#6fae6a" : "#c9675b"}">${esc(DLBL[k])} ${v > 0 ? "+" : ""}${v}</span>`; });
    const ev = g.log.filter(e => e.y === sl.diff.y && e.m === sl.diff.m).slice(-4).map(e => esc(e.t));
    diff = `<p><span class="sl-h">${esc(_t("Neden değişti?"))}</span> ${parts.length ? parts.join(" · ") : esc(_t("bu ay büyük bir değişiklik yok"))}</p>` + (ev.length ? `<p><small>${esc(_t("Bu ayın olayları: "))}${ev.join(" · ")}</small></p>` : "");
  }
  const hs = sl.saglik >= 70 ? _t("sağlam") : sl.saglik >= 45 ? _t("yorgun") : _t("hasta");
  const b = (k, t, n) => `<button type="button" class="b s" data-rwp="${k}"${kapali(n)}>${etiket(t)}</button>`, az = c => g.c.osm.gold < c && _t("Hazine yetmiyor.");
  const cn = now - sl.cumaAt < 2 && _t("Bu ay selamlığa çıktın; halk her cuma alay beklemez."), tc = scaledCost(g, 14), ec = scaledCost(g, 3);
  const tk = now - sl.tahrirAt < 120 && _t("Son sayım daha yeni; defterler on yılda bir yenilenir.");
  return `<div class="rw-pal rw-sl"><b>${esc(_t("Saltanat"))}</b>${diff}<div class="pn-satlar">`
    + satir("🕌", _t("Cuma selamlığı"), _t("Alayla camiye git, halka görün."), CAMI.map(([k, n]) => b("cuma:" + k, n, cn)).join(""))
    + satir("📚", _t("Sayım defteri"), sl.tahrir ? _t`Sayım sürüyor (${sl.tahrir - now} ay)` : _t`Toprak ve vergi sayımı · ${sl.tahrirN} defter`, sl.tahrir ? "" : b("tahrir:x", _t("Yazdır") + " · " + tc, tk || az(tc)))
    + satir("🩺", _t("Hekimbaşının perhizi"), _t`Sağlığın: ${hs}`, b("perhiz:x", sl.perhiz ? _t("Perhizi bırak") : _t("Perhize başla")))
    + satir("🔭", _t("Eşref saati"), _t("Müneccimbaşı uğurlu vakti söyler."), b("esref:x", _t("Sor") + " · " + ec, now - sl.esrefAt < 12 ? _t("Müneccimbaşı yıldızları bu yıl bir kez okudu.") : az(ec)))
    + `</div></div>`;
}
// testler için: sahneleri tek tek denemek

// Rapor 2 / S2: şehir düşünce yalnız bir satır değil, divanda bir sahne
export function kayipScene(g, city, foe) {
  const F = CN(foe);
  return { bg: "divan", t: _t`${city} düştü`, who: ["sokollu", "sinan"],
    x: _t`Tozlu bir ulak divanın kapısında diz çöktü: "${city} ${F} eline geçti, padişahım. Kale kırk gün dayandı; erzak bitince dizdar kapıları açtı." Divanda kimse konuşmuyor. Çarşıda şimdiden "padişah şehri koruyamadı" deniyor.`,
    adv: [["sinan", _t("Serdarın başı gitsin, padişahım! Bir dahaki serdar kaleyi bırakmadan önce iki kez düşünür.")], ["sokollu", _t("Kılıç kayıp şehri geri getirmez. Baharda geri alma seferi hazırlayalım; şimdi halkı yatıştırmak gerek.")]],
    ch: [
      { t: _t("Serdarı görevden al, dizdarı yargıla"), fx: g => { fx.pres(g, -2); g.court.disiplin = clamp((g.court.disiplin || 50) + 4, 0, 100); adlMod(g, "asker", -3); logEv(g, _t`${city} düştü; serdar görevden alındı`); return _t`Serdar görevden alındı, dizdar zincire vuruldu. Ordu sustu; kimse bir daha kale bırakmak istemiyor. Ama ${city} hâlâ ${F} elinde.`; } },
      { t: _t("Geri alma seferi için hazırlık: cephane ve ulufe"), cost: 20, main: true, fx: g => { fx.pres(g, -1); fx.mor(g, 0.08); g.court.intikam = city; logEv(g, _t`${city} düştü; geri alma hazırlığı başladı`); return _t`Tophanede dökümhaneler gece gündüz çalışıyor; sancaklara "baharda sefer var" haberi gitti. Ordunun gözü yine o surlarda.`; } },
      { t: _t("Halkı yatıştır: Cuma'da dua, sadaka dağıt"), cost: 8, fx: g => { fx.pres(g, -3); fx.unrest(g, -0.02); adlMod(g, "reaya", 2); logEv(g, _t`${city} düştü`); return _t`Camilerde ${city} şehitleri için dua edildi; imaretlerde fazladan aş pişti. Halk yas tuttu ama sokağa dökülmedi.`; } },
      { t: _t("Sesini çıkarma"), fx: g => { fx.pres(g, -5); fx.unrest(g, 0.03); fx.mor(g, -0.05); logEv(g, _t`${city} düştü`); return _t`Saray sustu. Ama çarşıda susmadılar: kahvelerde "padişah o şehri unuttu" deniyor.`; } },
    ] };
}
export const _slScenes = { culusSikke, irsaliye, esirScene, cumaScene, kandilScene, mektupScene, hastaScene, ORDU };
