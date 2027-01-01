// Akçe ekonomisi: harçlık, ödüller, saray tüccarı Hacı Ömer'in sandıkları, heybe ve hediyeler.
import { _t, LOC, isEN } from "./i18n.js";
import { ek } from "./ek.js";
import { S, hooks, mod, dayIndex, journal } from "./state.js";
import { ben, giyim, tahtKumas } from "./sehzadeler.js";
import { minuteListeners, changeRel, addFatigue } from "./sim.js";
import { C, CHAR } from "./config.js";
import { needBlock, stableUpkeep, horseState, switchHorse, equip, addItibar, weekdayIdx } from "./horse.js";
import { isSupporter, isPremium, premiumCos } from "./premium.js";

export const WEEKLY = 140, FRIDAY = 4;

// kind: outfit (giyilir), plume (sorguç), gift (hediye), book (kütüphaneye), gear (kalıcı), food (kullanılır), service
export const CATEGORIES = [
  ["kiyafet", _t("Kıyafet")], ["hediye", _t("Hediyeler")], ["kitap", _t("Kitaplar")],
  ["talim", _t("Cephane")], ["at", _t("Atlar")], ["sifa", _t("Yiyecek ve şifa")], ["hizmet", _t("Hizmetler")],
];
export const ITEMS = [
  // kıyafet
  { id: "kaftan_yesil", cat: "kiyafet", kind: "outfit", price: 0, info: _t("Her gün giydiğin sade, temiz kaftan."),   // her şehzadenin kendi günlük kaftanı (sehzadeler.js)
    get name() { return ben().kaftan; }, get look() { const b = ben(); return { robe: b.robe, trim: b.trim, pat: b.des }; } },
  { id: "kaftan_lacivert", cat: "kiyafet", kind: "outfit", name: _t("Lacivert serenk kaftan"), price: 80, look: { robe: "#24406e", trim: "#e3c06a", pat: "cintemani" }, info: _t("Bursa işi ipekli. Divanda göze batmadan şık durur.") },
  { id: "kaftan_bordo", cat: "kiyafet", kind: "outfit", name: _t("Bordo kemha kaftan"), price: 140, look: { robe: "#7a1424", trim: "#f0d79a", pat: "nar" }, info: _t("Altın sırmalı kemha. Bayramlarda ve kabullerde giyilir.") },
  { id: "kaftan_seraser", cat: "kiyafet", kind: "outfit", name: _t("Altın işli seraser kaftan"), price: 320, need: { itibar: 15 }, look: { robe: "#b8892e", trim: "#7a1f2b", pat: "bulut" }, info: _t("Altın telle dokunmuş en pahalı kumaş. Bir padişah oğluna yakışır.") },
  { id: "kurk_samur", cat: "kiyafet", kind: "outfit", name: _t("Samur kürk"), price: 650, need: { itibar: 25 }, look: { robe: "#4a3326", trim: "#e9dcc0", pat: "yok", yaka: "kurk", fur: "#2a1a12" }, info: _t("Kışın divanda giyilen samur kürk. Ancak adı duyulmuş birine yakışır; terzi başka türlü dikmez.") },
  { id: "hilat", cat: "kiyafet", kind: "outfit", name: _t("Sadakat hil'ati"), price: 0, special: "ihsan", look: { robe: "#4a2a6e", trim: "#f0cf6a", pat: "cintemani" }, info: _t("Yedi gün üst üste günlük ihsanını alana verilen mor hil'at. Çarşıda satılmaz; görenler senin saraya ne kadar bağlı olduğunu anlar.") },
  // yalnız destekçilere (kurucu) ve premium ihsanla açılan kaftanlar: çarşıda satılmaz
  { id: "kaftan_kurucu", cat: "kiyafet", kind: "outfit", name: _t("Kurucu kaftanı"), price: 0, special: "sup", look: { robe: "#16324a", trim: "#f6d77a", pat: "hilal" }, info: _t("Gece mavisi kemha, yakası altın mühürlü. Yalnız oyunun kurucu destekçileri giyer.") },
  { id: "kaftan_mor", cat: "kiyafet", kind: "outfit", name: _t("Erguvan kaftan"), price: 0, special: "prem", look: { robe: "#5a2a5e", trim: "#e9c46a", pat: "lale" }, info: _t("Premium günlük ihsanıyla açılır.") },
  { id: "kaftan_turkuaz", cat: "kiyafet", kind: "outfit", name: _t("Firuze kaftan"), price: 0, special: "prem", look: { robe: "#1f7a7a", trim: "#f0e0a8", pat: "yaprak" }, info: _t("Premium günlük ihsanıyla açılır.") },
  { id: "kaftan_nar", cat: "kiyafet", kind: "outfit", name: _t("Nar çiçeği kaftan"), price: 0, special: "prem", look: { robe: "#b8402e", trim: "#f6e2a0", pat: "nar" }, info: _t("Premium günlük ihsanıyla açılır.") },
  { id: "kaftan_gumus", cat: "kiyafet", kind: "outfit", name: _t("Gümüş sırma kaftan"), price: 0, special: "prem", look: { robe: "#5c6470", trim: "#e8ecf0", pat: "serit" }, info: _t("Premium günlük ihsanıyla açılır.") },
  { id: "sorguc", cat: "kiyafet", kind: "plume", name: _t("Mücevherli sorguç"), price: 180, info: _t("Kavuğa takılan balıkçıl tüyü ve yakut. Herkes uzaktan tanır.") },
  // hediyeler. taste: kişiye göre tepki (2 bayılır, 1 sever, 0 nazikçe alır, -1 sevmez, -2 kırılır/korkar).
  // Kimin neyi sevip sevmediğini ancak onları tanıyanlardan ya da deneyerek öğrenirsin.
  { id: "cini_kase", cat: "hediye", kind: "gift", name: _t("Kütahya çinisi kâse"), price: 30, fav: ["anne"], taste: { anne: 2, bostanci: 1 }, info: _t("Kütahya'nın ünlü çömlekçilerinden, mavi-beyaz bir kâse.") },
  { id: "ipek_mendil", cat: "hediye", kind: "gift", name: _t("Tebriz ipeği mendil"), price: 0, taste: { anne: 2, hoca: 0, ferhad: -1, bostanci: 1 }, info: _t("Tebrizli Hâce Ferruh'u satrançta yenince aldığın, tüy kadar hafif ipek mendil. Çarşıda satılmaz.") },
  { id: "tespih", cat: "hediye", kind: "gift", name: _t("Kehribar tespih"), price: 45, fav: ["anne", "hoca"], taste: { anne: 1, hoca: 2 }, info: _t("Bal rengi, otuz üç taneli bir tespih.") },
  { id: "kalemlik", cat: "hediye", kind: "gift", name: _t("Sedef kakmalı kalem kutusu"), price: 60, fav: ["hoca"], taste: { hoca: 2, anne: 1 }, info: _t("Sedef işçiliği; bir âlimin masasına yakışır.") },
  { id: "bicak", cat: "hediye", kind: "gift", name: _t("Gümüş kabzalı bıçak"), price: 70, fav: ["ferhad"], taste: { ferhad: 2, anne: -1, hoca: -1 }, info: _t("Şam çeliğinden, gümüş kabzalı. Eski bir inanış vardır: bıçak hediye edilirse dostluğu keser.") },
  { id: "gulyagi", cat: "hediye", kind: "gift", name: _t("Edirne gül yağı"), price: 40, fav: ["anne"], taste: { anne: 2, hoca: 1, ferhad: -1 }, info: _t("Küçük bir billur şişede, ağır kokulu gül yağı.") },
  { id: "hat_levha", cat: "hediye", kind: "gift", name: _t("Hat levhası"), price: 85, fav: ["hoca"], taste: { hoca: 2, anne: 1 }, info: _t("Bir hattat elinden, altın süslü levha: \"İlim ilim bilmektir.\"") },
  { id: "dogan", cat: "hediye", kind: "gift", name: _t("Av doğanı"), price: 260, fav: ["ferhad", "baba"], taste: { ferhad: 2, baba: 2, bostanci: -1 }, info: _t("Eğitilmiş bir doğan. Avcı bir yiğidin en sevdiği hediye.") },
  { id: "lale", cat: "hediye", kind: "gift", name: _t("Bir kese lale soğanı"), price: 15, fav: ["bostanci"], taste: { bostanci: 2, anne: 1 }, info: _t("İstanbul'dan gelmiş nadir laleler.") },
  { id: "iznik_tabak", cat: "hediye", kind: "gift", name: _t("İznik çini tabak"), price: 75, taste: { anne: 1, hoca: 1 }, info: _t("Mercan kırmızısı lalelerle bezeli, İznik'in en parlak devrinden bir tabak. Saraylar bunları yüzlerle ısmarlar.") },
  { id: "bulbul", cat: "hediye", kind: "gift", name: _t("Kafeste bülbül"), price: 60, taste: { anne: 2, bostanci: 1, ferhad: -1 }, info: _t("Sedef kakmalı bir kafeste, sabaha karşı öten bir bülbül.") },
  { id: "zihgir", cat: "hediye", kind: "gift", name: _t("Gümüş zihgir"), price: 50, taste: { ferhad: 2, baba: 1 }, info: _t("Okçunun başparmağına taktığı yüzük: kirişi bununla çeker. Osmanlı okçusu zihgirsiz yay germez.") },
  { id: "tavla", cat: "hediye", kind: "gift", name: _t("Abanoz tavla takımı"), price: 55, taste: { ferhad: 2, bostanci: 1, hoca: -1 }, info: _t("Fildişi kakmalı tavla. Kışlalarda çok sevilir; ulema ise zarla oynanan oyunları hoş görmez.") },
  { id: "kahve_kese", cat: "hediye", kind: "gift", name: _t("Bir kese Yemen kahvesi"), price: 25, taste: { ferhad: 1, bostanci: 1, anne: 1, hoca: -2 }, info: _t("İstanbul'da kahvehaneler yeni açıldı; herkes bu acı içeceği konuşuyor. Bazı âlimler ise kahveyi bid'at sayar.") },
  { id: "ebru", cat: "hediye", kind: "gift", name: _t("Ebru kâğıdı destesi"), price: 35, taste: { hoca: 1, anne: 1 }, info: _t("Suya serpilen boyalarla desenlenmiş kâğıtlar. Mektup ve kitap kenarı için.") },
  { id: "seccade", cat: "hediye", kind: "gift", name: _t("Tebriz işi seccade"), price: 140, taste: { hoca: 2, anne: 1, ferhad: -1 }, info: _t("Acem ustalarının ipekli seccadesi. Kıymetlidir; ama Acem seferlerini görmüş askerler bu desenleri pek sevmez.") },
  { id: "frenk_saati", cat: "hediye", kind: "gift", name: _t("Frenk saati (Nürnberg işi)"), price: 300, taste: { hoca: 2, anne: 1, bostanci: -1 }, info: _t("Avuç içine sığan, tıkırdayan pirinç bir saat. Viyana elçileri padişaha böyle saatler getirir.") },
  { id: "kina", cat: "hediye", kind: "gift", name: _t("Bir kese kına"), price: 8, taste: { anne: 1 }, info: _t("Bayramlarda ve düğünlerde yakılan kına. Askerler de sefere giderken yakar.") },
  { id: "kece_kulah", cat: "hediye", kind: "gift", name: _t("Kaba keçe külah"), price: 6, taste: { bostanci: 2, ferhad: 0, anne: -1, hoca: -1 }, info: _t("Çobanların, bahçıvanların giydiği kalın keçe külah. Bir şehzadenin vereceği hediye değil… belki de öyle değildir.") },
  { id: "frenk_sapka", cat: "hediye", kind: "gift", name: _t("Frenk şapkası (Venedik işi)"), price: 18, taste: { bostanci: 1, anne: -1, hoca: -1, ferhad: -1 }, info: _t("Kenarı geniş, tüylü bir Frenk şapkası. Gülmek için alınır; ama herkes gülmez.") },
  { id: "ipek_kordon", cat: "hediye", kind: "gift", name: _t("İpek kordon"), price: 20, dark: true, taste: { anne: -2, hoca: -2, ferhad: -2, bostanci: -2, baba: -2 }, info: _t("Hacı Ömer bunu tezgâhın altından, sesini alçaltarak çıkarıyor. Sarayda bu kordonun ne anlama geldiğini herkes bilir. Hediye edilmez; edilirse unutulmaz.") },
  // Yalnız Kütahya çarşısında satılır (sehir.js): şehre inince alınır
  { id: "cini_ibrik", cat: "hediye", kind: "gift", shop: "cini", name: _t("Kütahya çinisi ibrik"), price: 45, special: "sehir", taste: { anne: 2, hoca: 1, bostanci: 1 }, info: _t("Çiniciler sokağından, firuze ve lacivert lalelerle bezeli bir ibrik. Saraya gelen tüccarlar bunu taşımaz; kırılır diye.") },
  { id: "od_agaci", cat: "hediye", kind: "gift", shop: "attar", name: _t("Bir parça öd ağacı"), price: 40, special: "sehir", taste: { hoca: 2, anne: 1, ferhad: -1 }, info: _t("Hind'den gelen, yakılınca odayı tatlı bir dumanla dolduran buhur ağacı. Attar Musa tartıyla değil, parmak ucuyla satar.") },
  { id: "cevizli_sucuk", cat: "hediye", kind: "gift", shop: "kuru", name: _t("Pekmezli cevizli sucuk"), price: 8, special: "sehir", taste: { bostanci: 2, ferhad: 1, anne: 1, hoca: 1 }, info: _t("Bağ bozumundan sonra üzüm pekmezine batırılıp kurutulan ceviz dizisi. Köylü işi; herkes sever.") },
  { id: "kiris", cat: "hediye", kind: "gift", shop: "yayci", name: _t("Kemankeş kirişi"), price: 30, special: "sehir", taste: { ferhad: 2, baba: 1, anne: -1 }, info: _t("Yaycılar çarşısından, ipekten bükülmüş sağlam bir yay kirişi. Ferhad Ağa'nın yayı her mevsim bir kiriş eskitir.") },
  // Hacı Ömer'in kervanının getirdiği nadir mallar: çarşıda satılmaz, yalnız kervan avludayken alınır (kervan.js)
  { id: "misk", cat: "hediye", kind: "gift", name: _t("Hoten miski"), price: 90, special: "kervan", taste: { anne: 2, hoca: 1, ferhad: -1 }, info: _t("Orta Asya'dan, ipek yoluyla gelen ağır kokulu misk. Bir damlası bir odayı doldurur.") },
  { id: "venedik_ayna", cat: "hediye", kind: "gift", name: _t("Venedik aynası"), price: 120, special: "kervan", taste: { anne: 2, bostanci: -1, hoca: -1 }, info: _t("Murano camından, gümüş sırlı bir el aynası. Bakır aynaya alışmış göz kendini ilk kez böyle net görür.") },
  { id: "cin_fincan", cat: "hediye", kind: "gift", name: _t("Çin işi porselen kâse"), price: 110, special: "kervan", taste: { hoca: 2, anne: 1 }, info: _t("Mavi-beyaz Çin porseleni. Saray hazinelerinde bile azdır; İznik ustaları bunu taklit etmeye çalışır.") },
  { id: "lal_yuzuk", cat: "hediye", kind: "gift", name: _t("Bedahşan lali yüzük"), price: 200, special: "kervan", taste: { baba: 2, anne: 1, ferhad: 1, hoca: -1 }, info: _t("Bedahşan dağlarından kan kırmızısı bir lal, altın yuvada. Beylerin parmağına yakışır.") },
  { id: "hint_kumas", cat: "hediye", kind: "gift", name: _t("Hint işi ince kumaş"), price: 65, special: "kervan", taste: { anne: 2, bostanci: 1 }, info: _t("Gujarat'tan, tül gibi ince, altın işlemeli bir kumaş. Basra ve Halep üstünden gelmiş.") },
  { id: "kemankes_oku", cat: "hediye", kind: "gift", name: _t("Kırım işi menzil oku"), price: 55, special: "kervan", taste: { ferhad: 2, baba: 1, anne: -1 }, info: _t("Hafif, uzun uçuşlu bir menzil oku. Kemankeşler böyle bir oku sandıkta saklar, ancak rekor günü çıkarır.") },
  // gizli favoriler: herkesin bir "en çok sevdiği" hediyesi var; ilk kez verilince etkisi iki kat, bağ kalıcı güçlenir
  { id: "hancer_sam", cat: "hediye", kind: "gift", name: _t("Şam çeliği hançer"), price: 220, secret: "baba", taste: { baba: 2, ferhad: 1, anne: -1, hoca: -1 }, info: _t("Dalgalı Şam çeliği, yeşim kabzalı bir hançer. Kılıç kuşanmış bir sancakbeyinin belinde parlar.") },
  { id: "gulsuyu", cat: "hediye", kind: "gift", name: _t("Kâşân gülsuyu"), price: 55, secret: "anne", taste: { anne: 2, hoca: 1, ferhad: -1 }, info: _t("Acem diyarının Kâşân şehrinden, gümüş kapaklı bir şişede gülsuyu. Kokusu odayı günlerce doldurur.") },
  { id: "siyasetname_nusha", cat: "hediye", kind: "gift", name: _t("Siyâsetname'nin nadir nüshası"), price: 160, secret: "hoca", taste: { hoca: 2, baba: 1 }, info: _t("Nizâmülmülk'ün devlet kitabının yaldızlı, eski bir nüshası. Hacı Ömer bir Bağdat sahafından getirmiş.") },
  { id: "deri_kemer", cat: "hediye", kind: "gift", name: _t("El işi deri kemer"), price: 35, secret: "ferhad", taste: { ferhad: 2, bostanci: 1, anne: -1 }, info: _t("Kalın sığır derisinden, pirinç tokalı bir asker kemeri. Gösterişsiz ama ömürlük.") },
  { id: "kara_lale", cat: "hediye", kind: "gift", name: _t("Kara lale soğanı"), price: 70, secret: "bostanci", taste: { bostanci: 2, anne: 1 }, info: _t("Neredeyse siyah açan nadir bir lale. Bahçıvanlar böylesini ömürlerinde bir kez görür.") },
  // mutfakta pişirdiğin yemekler (çarşıda satılmaz)
  { id: "y_corba", cat: "yemek", kind: "gift", dish: true, name: _t("Bir tas mercimek çorbası"), price: 0, taste: { hoca: 2, bostanci: 1, anne: 1, baba: 0, ferhad: 1 }, info: _t("Kendi elinle pişirdiğin sıcak çorba.") },
  { id: "y_borek", cat: "yemek", kind: "gift", dish: true, name: _t("Bir tepsi su böreği"), price: 0, taste: { bostanci: 2, anne: 1, baba: 1, ferhad: 1, hoca: 1 }, info: _t("Kat kat peynirli su böreği, kendi elinle.") },
  { id: "y_tandir", cat: "yemek", kind: "gift", dish: true, name: _t("Kuzu tandır"), price: 0, taste: { baba: 2, ferhad: 2, hoca: 0, anne: 1 }, info: _t("Kendi yağında pişmiş, kemikten ayrılan kuzu.") },
  { id: "y_baklava", cat: "yemek", kind: "gift", dish: true, name: _t("Bir tepsi baklava"), price: 0, taste: { ferhad: 2, anne: 1, baba: 1, hoca: 1, bostanci: 1 }, info: _t("Kendi elinle açtığın yufkalardan fıstıklı baklava.") },
  { id: "y_zerde", cat: "yemek", kind: "gift", dish: true, name: _t("Bir kâse zerde"), price: 0, taste: { anne: 2, hoca: 1, bostanci: 1 }, info: _t("Safranlı, nar taneli zerde. Düğünlerin ve mevlitlerin tatlısı.") },
  { id: "y_pilav", cat: "yemek", kind: "gift", dish: true, name: _t("Bir tabak etli pilav"), price: 0, taste: { ferhad: 2, baba: 1, bostanci: 2, hoca: 1 }, info: _t("Tane tane, kuzu etli saray pilavı.") },
  { id: "y_keskek", cat: "yemek", kind: "gift", dish: true, name: _t("Bir kazan keşkek"), price: 0, taste: { bostanci: 2, hoca: 2, ferhad: 1, anne: 1 }, info: _t("Dövülmüş buğday ve kuzu; düğün sofralarının yemeği.") },
  { id: "y_sarma", cat: "yemek", kind: "gift", dish: true, name: _t("Bir tabak yaprak sarması"), price: 0, taste: { anne: 2, hoca: 1, baba: 1 }, info: _t("Zeytinyağlı, kuş üzümlü, parmak inceliğinde sarma.") },
  // kitaplar
  { id: "kitap_fuzuli", cat: "kitap", kind: "book", name: _t("Fuzuli Dîvânı"), price: 90, book: { days: 3, traits: { sosyal: 1.5, sabir: 1 }, info: _t("Bağdatlı Fuzuli'nin gazelleri: aşk, ayrılık, hasret."), done: _t("Fuzuli'yi bitirdin. Bazı beyitleri dilinden düşmüyor.") }, info: _t("Okumak için kütüphanene eklenir.") },
  { id: "kitap_bahriye", cat: "kitap", kind: "book", name: _t("Kitâb-ı Bahriye"), price: 120, book: { days: 5, traits: { zeka: 1.2, gozlem: .8, siyasi: .5 }, info: _t("Piri Reis'in denizcilik kitabı: Akdeniz'in limanları, adaları, haritaları."), done: _t("Kitâb-ı Bahriye'yi bitirdin. Hiç görmediğin denizleri artık ezbere biliyorsun.") }, info: _t("Okumak için kütüphanene eklenir.") },
  { id: "kitap_ahlak", cat: "kitap", kind: "book", name: _t("Ahlâk-ı Alâî"), price: 110, book: { days: 5, traits: { siyasi: 1.5, sosyal: 1, sabir: .5 }, info: _t("Kınalızade Ali Efendi'nin daha geçen yıl (1565) bitirdiği ahlak ve devlet kitabı. İstanbul'da elden ele dolaşıyor."), done: _t("Ahlâk-ı Alâî'yi bitirdin. Adaletin devleti nasıl ayakta tuttuğunu artık daha iyi anlıyorsun.") }, info: _t("Kınalızade'nin yeni kitabı (1565): aile, ahlak ve devlet.") },
  { id: "kitap_humayun", cat: "kitap", kind: "book", name: _t("Hümayunname"), price: 100, book: { days: 5, traits: { zeka: 1.2, siyasi: 1, sosyal: .5 }, info: _t("Ali Çelebi'nin Kanuni'ye sunduğu Kelile ve Dimne: hayvan masallarıyla hükümdarlık dersleri."), done: _t("Hümayunname'yi bitirdin. Aslanın vezirleri arasındaki entrikalar sana hiç yabancı gelmedi.") }, info: _t("Ali Çelebi'nin Kanuni'ye sunduğu masallı siyaset kitabı.") },
  { id: "kitap_mesnevi", cat: "kitap", kind: "book", name: _t("Mesnevî"), price: 150, book: { days: 10, traits: { sabir: 2, zeka: 1.5 }, info: _t("Mevlânâ'nın Mesnevî'si. Ney'in hikâyesiyle başlar."), done: _t("Mesnevî'yi bitirdin. \"Dinle neyden…\" diye başlayan satırlar içinde yankılanıyor.") }, info: _t("Okumak için kütüphanene eklenir.") },
  // Çarşıda satılmaz: yakınların, hediyelerine karşılık verir (karsilik.js)
  { id: "kitap_leyla", cat: "kitap", kind: "book", rare: true, name: _t("Leylâ vü Mecnun"), price: 0, book: { days: 5, traits: { sosyal: 1.5, sabir: 1.2, ikna: .8 }, info: _t("Fuzuli'nin otuz yıl önce Bağdat'ta yazdığı mesnevi. Annenin kendi rahlesinden, kenarlarında onun notları var."), done: _t("Leylâ vü Mecnun'u bitirdin. Annenin kenara düştüğü notlar, kitaptan bile güzeldi.") }, info: _t("Annenin hediyesi. Çarşıda bulunmaz.") },
  { id: "kitap_mukaddime", cat: "kitap", kind: "book", rare: true, name: _t("Mukaddime"), price: 0, book: { days: 10, traits: { siyasi: 2.5, zeka: 2 }, info: _t("İbn Haldun'un tarih ve devlet üzerine büyük eseri (1377). Hoca Sinan Efendi'nin Kahire'den getirdiği Arapça nüsha."), done: _t("Mukaddime'yi bitirdin. Devletlerin neden doğup neden öldüğünü artık başka gözle görüyorsun.") }, info: _t("Hocanın hediyesi. Çarşıda bulunmaz.") },
  { id: "kitap_kanunname", cat: "kitap", kind: "book", rare: true, name: _t("Kanunname-i Âl-i Osman"), price: 0, book: { days: 3, traits: { siyasi: 2, zeka: .5 }, info: _t("Fatih'in teşkilat kanunnamesi: vezirler, divan, teşrifat ve tahta çıkan şehzadenin kardeşlerine ne yapacağı."), done: _t("Kanunname'yi bitirdin. Kardeş katlinin yazıldığı satırı iki kez okudun.") }, info: _t("Babanın hediyesi. Çarşıda bulunmaz.") },
  { id: "kitap_okculuk", cat: "kitap", kind: "book", rare: true, name: _t("Kemankeşler Risalesi"), price: 0, book: { days: 3, traits: { kuvvet: .8, gozlem: 1.5, sabir: .5 }, info: _t("Okmeydanı kemankeşlerinin el yazması risalesi: yay germe, nefes, rüzgâr okuma. Ferhad Ağa'nın gençliğinde ustasından aldığı nüsha."), done: _t("Kemankeşler Risalesi'ni bitirdin. Bir dahaki atışta rüzgârı başka türlü okuyacaksın.") }, info: _t("Ferhad Ağa'nın hediyesi. Çarşıda bulunmaz.") },
  // talim
  { id: "yay", cat: "talim", kind: "gear", name: _t("Usta işi Türk yayı"), price: 150, info: _t("Boynuz ve sinirden kat kat yapılmış. Nişangâh daha az titrer.") },
  { id: "oklar", cat: "talim", kind: "gear", name: _t("Kartal tüylü oklar"), price: 60, info: _t("Rüzgâr okunu daha az savurur.") },
  // kılıçlar: kademeli; kuvvet şartı. En iyisi kendiliğinden kuşanılır. 10 talimde bir bileylenmezse körelir.
  { id: "kilic_celik", cat: "talim", kind: "gear", tier: 1, sword: 4, name: _t("Çelik talim kılıcı"), price: 110, need: { kuvvet: 12 }, info: _t("Tahta kılıcın yerine gerçek çelik. Düelloda okun daha yavaş kayar (vurmak kolaylaşır); kılıç talimi +%10.") },
  { id: "kilic_sam", cat: "talim", kind: "gear", tier: 2, sword: 8, name: _t("Şam çeliği kılıç"), price: 340, need: { kuvvet: 18 }, info: _t("Dalgalı Şam çeliği, hafif ve keskin. Düelloda daha da kolay vurursun; kılıç talimi +%20.") },
  { id: "kilic_zulfikar", cat: "talim", kind: "gear", tier: 3, sword: 13, name: _t("Çatal uçlu Zülfikar kılıcı"), price: 900, need: { kuvvet: 25, itibar: 20 }, info: _t("Ucu iki dilli, sırtı altın işlemeli. Usta bir kılıççının elinde korkulur. Düelloda en büyük üstünlük; kılıç talimi +%35.") },
  { id: "yay_kemankes", cat: "talim", kind: "gear", tier: 2, name: _t("Kemankeşbaşı yayı"), price: 520, need: { kuvvet: 20 }, info: _t("Okmeydanı ustalarının yayı: menzili uzun, kirişi sert. Usta işi Türk yayından da iyi; nişangâh neredeyse hiç titremez.") },
  { id: "cirit_takimi", cat: "talim", kind: "gear", name: _t("Abanoz cirit takımı"), price: 70, info: _t("Dengesi iyi, abanoz ciritler. Ciritte nişan yeşili biraz genişler.") },
  // zırh
  { id: "zirh_deri", cat: "talim", kind: "gear", tier: 1, name: _t("Deri yelek"), price: 60, info: _t("Kalın sığır derisi. Kılıç ve okçuluk talimi bedenini biraz daha az yorar (−%10).") },
  { id: "zirh_zincir", cat: "talim", kind: "gear", tier: 2, name: _t("Zincir zırh"), price: 280, need: { kuvvet: 16 }, info: _t("Bin halkalı zincir gömlek. Talimde yorgunluk −%20 ve düelloda bir can fazla.") },
  { id: "kalkan", cat: "talim", kind: "gear", name: _t("Kalkan talim zırhı"), price: 90, info: _t("Kılıç düellosunda bir darbe fazla dayanırsın (3 yerine 4 can).") },
  // atlar: pahalı, şartlı ve bakımı akçe ister
  { id: "at_turkmen", cat: "at", kind: "horse", name: _t("Türkmen atı Karayel"), price: 380, need: { binicilik: 20 }, info: _t("Dayanıklı, uysal bir doru. Koşuda nefesi uzundur. Saray içindeki yolların dörtte biri kısalır. Ahır masrafı günde 3 akçe.") },
  { id: "at_arap", cat: "at", kind: "horse", name: _t("Arap atı Rüzgâr"), price: 900, need: { binicilik: 32, itibar: 20 }, info: _t("Halep'ten gelmiş kır küheylan. Çok hızlıdır ama huysuz; nefesi çabuk tükenir. Yollar neredeyse yarı sürede biter. Ahır masrafı günde 6 akçe.") },
  { id: "at_kuheylan", cat: "at", kind: "horse", name: _t("Necd küheylanı Yıldırım"), price: 2200, need: { binicilik: 45, itibar: 45 }, info: _t("Çöl soyundan yağız bir küheylan: hem hızlı hem dayanıklı. Ancak usta bir biniciyi dinler. Ahır masrafı günde 10 akçe.") },
  // at takımı: atının üstünde görünür
  { id: "yular_deri", cat: "at", kind: "tack", slot: "yular", name: _t("Gümüş tokalı deri yular"), price: 45, tack: { col: "#5a3420", metal: "#d8dce2" }, info: _t("Kenevir yuların yerine. Atın başını daha iyi tutarsın: koşuda engel atlamak kolaylaşır.") },
  { id: "yular_ipek", cat: "at", kind: "tack", slot: "yular", name: _t("Sırmalı ipek dizgin"), price: 160, tack: { col: "#8a1a2a", metal: "#e3c06a" }, info: _t("Altın sırmalı yular ve dizgin. Engellerde en geniş zamanlamayı verir.") },
  { id: "eyer", cat: "at", kind: "tack", slot: "eyer", name: _t("İşlemeli eyer"), price: 110, tack: { col: "#7a1f2b", trim: "#E8C27A" }, info: _t("Binişlerden daha çok şey öğrenirsin. Koşuda biraz daha hız, daha az düşme.") },
  { id: "eyer_altin", cat: "at", kind: "tack", slot: "eyer", name: _t("Altın kakmalı tören eyeri"), price: 520, tack: { col: "#24345e", trim: "#f0cf6a", gold: true }, info: _t("Kaşı mercan, üzengisi altın kakmalı. Koşuda daha hızlı; kazandığında itibarın daha çok artar.") },
  { id: "cul_cuha", cat: "at", kind: "tack", slot: "cul", name: _t("Kırmızı çuha çul"), price: 70, tack: { col: "#a01a24", trim: "#e3c06a" }, info: _t("Eyerin altına serilen kalın yün örtü. At daha az terler: koşuda nefesi biraz geç tükenir.") },
  { id: "cul_zerbaft", cat: "at", kind: "tack", slot: "cul", name: _t("Zerbaft çul"), price: 280, tack: { col: "#1f4a3a", trim: "#f0cf6a", gold: true }, info: _t("Altın telle dokunmuş yeşil zerbaft. Nefes daha geç tükenir; kazandığında görenler kimin oğlu olduğunu anlar (+itibar).") },
  { id: "gogus", cat: "at", kind: "tack", slot: "gogus", name: _t("Gümüş göğüslük ve nazarlık"), price: 95, tack: { metal: "#d8dce2", bead: "#2a6ab8" }, info: _t("Atın göğsüne takılan gümüş kayış ve mavi nazar boncuğu. Eyer kaymaz: tökezleyince düşme ihtimalin azalır.") },
  { id: "alin_sorguc", cat: "at", kind: "tack", slot: "alin", name: _t("At alınlığı ve tüy sorguç"), price: 130, tack: { col: "#f4efe4", gem: "#c3263a" }, info: _t("Atın alnına takılan yakutlu sorguç. Seyirciler seni uzaktan tanır: ilk üçe girersen +2 itibar.") },
  { id: "cul_kurucu", cat: "at", kind: "tack", slot: "cul", name: _t("Kurucu çulu"), price: 0, special: "sup", tack: { col: "#16324a", trim: "#f6d77a", gold: true }, info: _t("Gece mavisi, altın mühürlü çul. Yalnız kurucu destekçilere. Güç vermez, göz alır.") },
  { id: "yulaf", cat: "at", kind: "food", name: _t("Bir çuval yulaf"), price: 20, info: _t("Tımar ederken atınla bağını iki kat güçlendirir. Tek kullanımlık.") },
  { id: "nal", cat: "at", kind: "food", name: _t("Nalbant: yeni nal"), price: 25, info: _t("Koşudan önce atın yeniden nallanır: o koşuda tökezlersen daha az hız kaybedersin. Tek kullanımlık, koşuda kendiliğinden kullanılır.") },
  // yiyecek ve şifa
  { id: "safran", cat: "sifa", kind: "food", name: _t("Bir tutam safran"), price: 30, info: _t("Altından pahalı baharat. Zerde gibi saray tatlılarına renk ve koku verir. Mutfakta kullanılır.") },
  { id: "serbet", cat: "sifa", kind: "food", name: _t("Gül şerbeti"), price: 8, use: { mental: -8 }, info: _t("Serinletir, zihnini toparlar.") },
  { id: "helva", cat: "sifa", kind: "food", name: _t("İrmik helvası"), price: 12, use: { mental: -4, physical: -6 }, info: _t("Tatlı ve doyurucu; bedenini dinlendirir.") },
  { id: "macun", cat: "sifa", kind: "food", name: _t("Mesir macunu"), price: 35, use: { health: 8 }, info: _t("Manisa'nın şifalı macunu. Sağlığına iyi gelir.") },
  // macunlar: pahalı, günde birer tane
  { id: "kuvvet_macunu", cat: "sifa", kind: "food", daily: true, name: _t("Kuvvet macunu"), price: 45, use: { physical: -30 }, info: _t("Bal, zencefil ve otlarla yoğrulmuş. Beden yorgunluğunu hemen alır. Günde bir tane satılır.") },
  { id: "dinclik_macunu", cat: "sifa", kind: "food", daily: true, name: _t("Dinçlik macunu"), price: 55, use: { mental: -30 }, info: _t("Gece ders çalışmak için: zihnini hemen açar. Ama ertesi gün zihnin daha çabuk yorulur; üst üste yersen sağlığın bozulur. Günde bir tane satılır.") },
  { id: "kahve", cat: "sifa", kind: "food", name: _t("Bir fincan kahve"), price: 10, use: { mental: -10, physical: 2 }, info: _t("Yemen'den gelen yeni içecek. Zihnini açar, ama bedenini biraz yorar.") },
  // hizmetler
  { id: "ulak", cat: "hizmet", kind: "food", name: _t("Atlı ulak"), price: 25, info: _t("Bir sonraki mektubun menzil atlarıyla gider; cevap 1–2 günde gelir.") },
  { id: "seyis_bahsis", cat: "hizmet", kind: "service", name: _t("Seyis Hasan'a bahşiş"), price: 15, info: _t("Seyis atına bir gün fazladan bakar ve yarış rakiplerinin atları hakkında ne biliyorsa anlatır. Atınla bağın güçlenir.") },
  { id: "bileyci", cat: "hizmet", kind: "service", name: _t("Demirci: kılıcı bileylet"), price: 10, info: _t("Kılıcın on talimde bir körelir; körelmiş kılıcın etkisi yarıya iner. Demirci bileyler, ilk günkü gibi olur.") },
  { id: "muzisyen", cat: "hizmet", kind: "service", name: _t("Odana musikişinas çağır"), price: 80, info: _t("Bir neyzen ile bir udi odanda çalar. Zihin yorgunluğu −20, beden −5. Günde bir kez.") },
  { id: "hekimbasi", cat: "hizmet", kind: "service", name: _t("Hekimbaşını özel çağır"), price: 50, info: _t("Şifahanede olmayan ilaçlarla özel tedavi: sağlık +15. Günde bir kez.") },
  { id: "hamam_kese", cat: "hizmet", kind: "service", name: _t("Hamamcıya bahşiş: kese ve masaj"), price: 20, info: _t("Yorgun bedenini usta bir tellak ovar: beden yorgunluğun hemen azalır.") },
  // ---------- Kütahya çarşısının dükkânları (yalnız şehirde satılır; shop: dükkân, art: küçük resim)
  // attar: baharat yemeğe katılır, kısa süre bir işe kazanç verir
  { id: "b_karabiber", cat: "sifa", kind: "food", special: "sehir", shop: "attar", name: _t("Hint karabiberi"), price: 12, buff: { kind: "bedensel", mul: 1.1, h: 4 }, info: _t("Yemeğe kat: 4 saat talimde +%10.") },
  { id: "b_tarcin", cat: "sifa", kind: "food", special: "sehir", shop: "attar", name: _t("Seylan tarçını"), price: 14, buff: { kind: "zihinsel", mul: 1.1, h: 4 }, info: _t("Yemeğe kat: 4 saat derste ve okumada +%10.") },
  { id: "b_karanfil", cat: "sifa", kind: "food", special: "sehir", shop: "attar", name: _t("Karanfil"), price: 12, buff: { kind: "sosyal", mul: 1.1, h: 3 }, info: _t("Yemeğe kat: 3 saat sohbette +%10.") },
  { id: "b_zencefil", cat: "sifa", kind: "food", special: "sehir", shop: "attar", name: _t("Zencefil kökü"), price: 10, buff: { kind: "bedensel", mul: 1.05, h: 6 }, use: { physical: -6 }, info: _t("Yorgunluk −6, 6 saat talimde +%5.") },
  { id: "b_mastika", cat: "sifa", kind: "food", special: "sehir", shop: "attar", name: _t("Sakız adası mastiği"), price: 18, buff: { kind: "hepsi", mul: 1.05, h: 3 }, info: _t("Yemeğe kat: 3 saat her işte +%5.") },
  // kuruyemişçi: mutfakta yemeğe girer (iki kap çıkar), bazısı yenir
  { id: "i_fistik", cat: "sifa", kind: "food", special: "sehir", shop: "kuru", ing: "baklava", name: _t("Antep fıstığı"), price: 16, info: _t("Baklavaya girer: iki tepsi çıkar.") },
  { id: "i_pirinc", cat: "sifa", kind: "food", special: "sehir", shop: "kuru", ing: "pilav", name: _t("Mısır pirinci"), price: 10, info: _t("Pilava girer: iki tabak çıkar.") },
  { id: "i_uzum", cat: "sifa", kind: "food", special: "sehir", shop: "kuru", ing: "sarma", name: _t("Kuş üzümü"), price: 6, info: _t("Sarmaya girer: iki tabak çıkar.") },
  { id: "i_bugday", cat: "sifa", kind: "food", special: "sehir", shop: "kuru", ing: "keskek", name: _t("Aşurelik buğday"), price: 5, info: _t("Keşkeğe girer: iki kazan çıkar.") },
  { id: "i_kayisi", cat: "sifa", kind: "food", special: "sehir", shop: "kuru", name: _t("Malatya kayısısı"), price: 6, use: { physical: -5, mental: -2 }, info: _t("Bir avuç: yorgunluk −5.") },
  { id: "i_bal", cat: "sifa", kind: "food", special: "sehir", shop: "kuru", name: _t("Yayla balı"), price: 9, use: { mental: -6 }, info: _t("Bir kaşık: zihin yorgunluğu −6.") },
  // bezzaz: başka diyarların kumaşından kaftanlar
  { id: "k_hint", cat: "kiyafet", kind: "outfit", special: "sehir", shop: "bezzaz", name: _t("Hint muslini kaftan"), price: 110, look: { robe: "#ece6d4", trim: "#b8892e", pat: "cizgi" }, info: _t("Hind'den, tüy gibi hafif.") },
  { id: "k_tebriz", cat: "kiyafet", kind: "outfit", special: "sehir", shop: "bezzaz", name: _t("Tebriz atlası kaftan"), price: 150, look: { robe: "#1f5a8a", trim: "#f0d79a", pat: "nokta" }, info: _t("Acem atlası, parıl parıl.") },
  { id: "k_venedik", cat: "kiyafet", kind: "outfit", special: "sehir", shop: "bezzaz", name: _t("Venedik kadifesi kaftan"), price: 190, need: { itibar: 15 }, look: { robe: "#6a1020", trim: "#d8b860", pat: "nar" }, info: _t("Frenk kadifesi, nar desenli.") },
  { id: "k_sam", cat: "kiyafet", kind: "outfit", special: "sehir", shop: "bezzaz", name: _t("Şam kutnusu kaftan"), price: 95, look: { robe: "#c8a030", trim: "#5a2a14", pat: "serit" }, info: _t("Şam işi, ipek ve pamuk.") },
  { id: "k_bursa", cat: "kiyafet", kind: "outfit", special: "sehir", shop: "bezzaz", name: _t("Bursa çatması kaftan"), price: 170, look: { robe: "#2a5a3a", trim: "#f0d79a", pat: "lale" }, info: _t("Lale desenli Bursa çatması.") },
  // çinici: Kütahya çinisi
  { id: "c_kase", cat: "hediye", kind: "gift", special: "sehir", shop: "cini", name: _t("Firuze çini kâse"), price: 22, taste: { anne: 2, hoca: 1 }, info: _t("Firuze sırlı, lale bezekli.") },
  { id: "c_tabak", cat: "hediye", kind: "gift", special: "sehir", shop: "cini", name: _t("Rûmî desenli tabak"), price: 30, taste: { baba: 2, anne: 1 }, info: _t("Duvara asılacak büyük tabak.") },
  { id: "c_kandil", cat: "hediye", kind: "gift", special: "sehir", shop: "cini", name: _t("Çini cami kandili"), price: 55, taste: { hoca: 2, anne: 1 }, info: _t("Ulu Cami'ye bağışlanır gibi.") },
  { id: "c_karo", cat: "hediye", kind: "gift", special: "sehir", shop: "cini", name: _t("Karanfilli çini karo"), price: 15, taste: { anne: 1, bostanci: 1 }, info: _t("Tek karo; odana süs.") },
  // yaycı: okçunun takımı
  { id: "y_zihgir", cat: "hediye", kind: "gift", special: "sehir", shop: "yayci", name: _t("Boynuz zihgir"), price: 20, taste: { ferhad: 2, baba: 1 }, info: _t("Başparmağa takılan okçu yüzüğü.") },
  { id: "y_tirkes", cat: "hediye", kind: "gift", special: "sehir", shop: "yayci", name: _t("Deri tirkeş"), price: 35, taste: { ferhad: 2 }, info: _t("İşlemeli ok kılıfı.") },
  { id: "y_yelek", cat: "hediye", kind: "gift", special: "sehir", shop: "yayci", name: _t("Kartal tüyü ok yeleği"), price: 18, taste: { ferhad: 1, baba: 1 }, info: _t("Okun kuyruğuna takılır.") },
  { id: "y_puta", cat: "hediye", kind: "gift", special: "sehir", shop: "yayci", name: _t("Nişan putası"), price: 12, taste: { ferhad: 1, bostanci: 1 }, info: _t("Talim için deri hedef.") },
  // fırıncı: sıcak ekmek ve çörek
  { id: "f_simit", cat: "sifa", kind: "food", special: "sehir", shop: "firin", name: _t("Susamlı simit"), price: 1, use: { physical: -3, mental: -2 }, info: _t("Sıcak, susamlı.") },
  { id: "f_pide", cat: "sifa", kind: "food", special: "sehir", shop: "firin", name: _t("Ramazan pidesi"), price: 2, use: { physical: -5 }, info: _t("Çörekotlu, yumuşacık.") },
  { id: "f_corek", cat: "sifa", kind: "food", special: "sehir", shop: "firin", name: _t("Haşhaşlı çörek"), price: 3, use: { mental: -4 }, info: _t("Kat kat, haşhaşlı.") },
  { id: "f_gevrek", cat: "sifa", kind: "food", special: "sehir", shop: "firin", name: _t("Kandil gevreği"), price: 2, use: { mental: -2, physical: -2 }, info: _t("Kandil gecelerinin tatlısı.") },
  { id: "f_tepsi", cat: "hediye", kind: "gift", special: "sehir", shop: "firin", name: _t("Bir tepsi kurabiye"), price: 10, taste: { anne: 1, bostanci: 2, hoca: 1 }, info: _t("Hediye için tepsiyle.") },
];
export const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
export const BOOK_ITEMS = ITEMS.filter(i => i.kind === "book").map(i => ({ id: i.id, name: i.name, ...i.book }));

// ---------- at: yürüme sürelerini kısaltır
export const travelMul = () => has("at_kuheylan") ? 0.5 : has("at_arap") ? 0.55 : has("at_turkmen") ? 0.75 : 1;
hooks.travelMul = travelMul;

// ---------- çarşı saatleri
export const shopOpen = (m = mod()) => m >= C.SHOP_FROM && m < C.SHOP_UNTIL;

// ---------- temel
export const akce = () => S.w.akce;
export const count = id => S.w.inv[id] || 0;
export const has = id => count(id) > 0;
export function earn(n, why) {
  if (n <= 0) return;
  S.w.akce += n;
  // kazanç yazıyla değil, köşedeki simge ve kese sesiyle duyurulur (ticker.js)
}
export function pay(n) { if (S.w.akce < n) return false; S.w.akce -= n; return true; }
export const unique = it => it.kind !== "food" && it.kind !== "gift" && it.kind !== "service";

export function buyBlock(it) {
  if (unique(it) && has(it.id)) return _t("Bu sende zaten var.");
  if (it.special === "kervan") return _t("Yalnız Hacı Ömer'in kervanı getirir: on günde bir, iki gün avluda kalır.");
  if (it.special === "sehir") return _t("Yalnız Kütahya çarşısında satılır: muhafızlarla şehre in.");
  if (it.special) return _t("Çarşıda satılmaz.");
  if (it.daily && S.w.flags["al_" + it.id]) return _t("Hacı Ömer bugün bundan yalnız bir tane satar. Yarın gel.");
  const nb = needBlock(it); if (nb) return nb;
  if (it.id === "bileyci" && !bestSword()) return _t("Bileyletecek bir çelik kılıcın yok.");
  if (it.id === "bileyci" && !(S.w.swordWear > 0)) return _t("Kılıcın zaten keskin.");
  if ((it.id === "muzisyen" || it.id === "hekimbasi") && S.w.counters[it.id + "_gun"] === dayIndex()) return _t("Bugün zaten çağırdın. Yarın yine gelirler.");
  if (it.id === "hekimbasi" && S.p.health >= 95) return _t("Hekimbaşı: \"Sağlığınız yerinde, şehzadem. İlaç hastaya verilir.\"");
  if (!shopOpen()) return _t("Çarşı kapalı. Hacı Ömer tezgâhını 08:00'de açar, 18:00'de kapatır.");
  if (akce() < it.price) return _t("Yeterli akçen yok. ") + (it.price - akce()) + _t(" akçe daha gerekiyor.");
  return "";
}
export function buy(id) {
  const it = ITEM[id]; if (!it || buyBlock(it)) return false;
  pay(it.price);
  if (it.daily) S.w.flags["al_" + it.id] = 1;
  if (it.kind === "service") { S.w.counters.alisveris = (S.w.counters.alisveris || 0) + 1; serviceNow(id); hooks.sound("coin"); return true; }
  S.w.inv[id] = count(id) + 1;
  if (it.kind === "tack" && !horseState().wear[it.slot]) equip(id);
  if (it.kind === "horse") { switchHorse(id); addItibar(it.price >= 2000 ? 6 : it.price >= 800 ? 3 : 1); }
  S.w.counters.alisveris = (S.w.counters.alisveris || 0) + 1;
  journal(_t("Saray tüccarı Hacı Ömer'den ") + it.name + _t(" aldın (") + it.price + _t(" akçe)."), "olay", ["alisveris"]);
  hooks.sound("coin");
  return true;
}
// ---------- hizmetler: hemen etkisini gösterir
export function serviceNow(id) {
  if (id === "seyis_bahsis") { const h = horseState(); h.bond = Math.min(100, h.bond + 5); S.w.counters.seyis_bahsis = (S.w.counters.seyis_bahsis || 0) + 1; hooks.toast(_t("Seyis Hasan bahşişi koynuna koydu: \"Atınız bugün bir padişah atı gibi bakılacak, şehzadem.\" Bağ +5")); }
  if (id === "bileyci") { S.w.swordWear = 0; hooks.toast(_t("Demirci kılıcını bileyledi; ağzı ışıkta parlıyor.")); }
  if (id === "muzisyen") { S.w.counters.muzisyen_gun = dayIndex(); addFatigue(-20, -5); hooks.toast(_t("Ney ve ud odanı dolduruyor; bir saat her şeyi unutuyorsun. Zihin −20, beden −5.")); }
  if (id === "hekimbasi") { S.w.counters.hekimbasi_gun = dayIndex(); S.p.health = Math.min(100, S.p.health + 15); hooks.toast(_t("Hekimbaşı nabzını yoklayıp acı bir ilaç içirdi. Sağlık +15.")); }
  if (id === "hamam_kese") { addFatigue(0, -12); hooks.toast(_t("Tellak seni bir güzel keseledi. Beden yorgunluğun azaldı.")); }
}
// ---------- satış: Hacı Ömer yarı fiyatına geri alır
export const sellPrice = it => Math.floor(it.price * 0.5);
export function canSell(it) {
  if (!it || !it.price || !has(it.id) || !unique(it) || (S.w.supGift || {})[it.id]) return "";
  if (it.kind === "outfit" && S.p.outfit === it.id) return _t("Üstündekini satamazsın; önce başka bir kaftan giy.");
  if (it.kind === "horse" && horseState().cur === it.id) return _t("Bindiğin atı satamazsın; önce başka bir ata geç.");
  return "ok";
}
export function sell(id) {
  const it = ITEM[id]; if (canSell(it) !== "ok") return false;
  S.w.inv[id] -= 1;
  const h = horseState(); if (it.kind === "tack" && h.wear[it.slot] === id) h.wear[it.slot] = null;
  if (it.kind === "plume") S.p.plume = false;
  S.w.akce += sellPrice(it);
  journal(_t("Hacı Ömer'e ") + it.name + _t(" sattın (") + sellPrice(it) + _t(" akçe)."), "olay", ["alisveris"]);
  hooks.sound("coin");
  return true;
}
export function take(id) { if (!has(id)) return false; S.w.inv[id] -= 1; return true; }

// ---------- giyim
// padişahın kaftanı: çarşıdan giydiği varsa o, yoksa cülûs kaftanı
export const kaftan = () => { const it = S && S.p.outfit !== "kaftan_yesil" && ITEM[S.p.outfit]; return it ? kumas(it.look) : null; };
// Bir kıyafetin figürde görünüşü: renkleri, deseni; samur kürk gibi kendi biçimi varsa yakası
export const kumas = l => ({ robe: l.robe, trim: l.trim, des: l.pat || null, ...(l.yaka ? { yaka: l.yaka, fur: l.fur, yen: undefined, kemer: undefined } : null) });
const sorguclu = () => !!(S && S.p.plume && has("sorguc"));
giyim.sor = () => S && S.w.taht ? { taht: true, ...tahtKumas(), ...kaftan() } : S ? { ...kumas((ITEM[S.p.outfit] || ITEM.kaftan_yesil).look), sorguc: sorguclu() } : null;
export function playerLook() {
  const it = ITEM[S && S.p.outfit] || ITEM.kaftan_yesil;
  if (S && S.w.taht) { const l = hooks.tahtLook(); return { ...it.look, robe: l.robe, trim: l.trim, des: l.des, head: "kavuk", plume: "#f4efe4" }; }
  return { ...it.look, ...kumas(it.look), head: "kavuk", plume: sorguclu() ? "#f4efe4" : null };
}
hooks.playerLook = playerLook;
// Özel kıyafetler (ihsan hil'ati) çarşıda satılmaz; kazanılınca bu cihazdaki her oyunda giyilebilir.
export const specialOwned = it => {
  if (it.special === "sup") return isSupporter();
  if (it.special === "prem") return isPremium() && premiumCos().includes(it.id);
  try { return it.special === "ihsan" && !!(JSON.parse(localStorage.getItem("throne-ihsan") || "{}") || {}).hilat; } catch (e) { return false; }
};
// Destekçi paketi: bütün kozmetikler ve atlar bu oyunda hemen senin. Akçe ya da güç vermez.
export function grantSupporter() {
  if (!S || !isSupporter()) return;
  for (const it of ITEMS) if (["outfit", "plume", "tack", "horse"].includes(it.kind) && !it.special && !has(it.id)) { S.w.inv[it.id] = 1; (S.w.supGift = S.w.supGift || {})[it.id] = 1; }
  if (!has("cul_kurucu")) { S.w.inv.cul_kurucu = 1; (S.w.supGift = S.w.supGift || {}).cul_kurucu = 1; }
}
export const ownsOutfit = it => has(it.id) || (it.special ? specialOwned(it) : it.price === 0);
export function wear(id) {
  const it = ITEM[id];
  if (it.kind === "plume") S.p.plume = !S.p.plume;
  else if (it.kind === "outfit" && ownsOutfit(it)) S.p.outfit = id;
}

// ---------- yiyecek ve şifa
export function useItem(id) {
  const it = ITEM[id]; if (!it || !(it.use || it.buff) || !take(id)) return "";
  const u = it.use || {};
  addFatigue(u.mental || 0, u.physical || 0);
  if (it.buff) {
    S.w.buff = { kind: it.buff.kind, mul: it.buff.mul, until: S.t + it.buff.h * 60, name: it.name };
    return _t("Yemeğine ") + it.name + _t(" kattın. Bir süre işler daha verimli: ") + it.info;
  }
  if (u.health) S.p.health = Math.min(100, S.p.health + u.health);
  if (id === "dinclik_macunu") {
    const d = dayIndex(), last = S.w.dinclik ?? -9;
    S.w.dinclik = d;   // ertesi sabah zihin daha yorgun başlar
    if (d - last <= 2) { S.p.health = Math.max(5, S.p.health - 8); hooks.toast(_t("Dinçlik macununu üst üste yedin: sağlığın bozuluyor (−8).")); }
  }
  if (isEN) return "You " + (id === "serbet" ? "drank" : "ate") + " the " + it.name.toLocaleLowerCase(LOC) + ". You feel better.";
  return it.name + " " + (id === "serbet" ? _t("içtin.") : "yedin.") + _t(" Kendini daha iyi hissediyorsun.");
}

// ---------- hediye
// Tepki: 2 bayılır, 1 sever, 0 nazikçe alır, -1 sevmez, -2 kırılır ya da korkar.
export const tasteOf = (id, who) => { const it = ITEM[id]; if (!it) return 0; if (it.taste && who in it.taste) return it.taste[who]; return (it.fav || []).includes(who) ? 2 : 0; };
// Denediğin hediyelerin tepkisi hatırlanır (çarşıda gösterilir)
export const tastes = () => (S.w.tastes = S.w.tastes || {});
export const triedTaste = (id, who) => (tastes()[id] || {})[who];
const GIFT_FX = { 2: [6, 2, 0, 0], 1: [3, 1, 0, 0], 0: [1, 0.5, 0, 0], "-1": [-4, -1, -1, 0], "-2": [-10, -5, -4, 6] };
const GIFT_SAY = {
  anne: {
    2: _t("Annen hediyeyi avuçlarında çeviriyor, gözleri doluyor: \"Bunu benim için mi seçtin?\" Alnından öpüyor."),
    1: _t("Annen gülümsüyor: \"Ne güzel düşünmüşsün, oğlum.\" Hediyeyi rafına, mavi-beyaz kâselerin yanına kaldırıyor."),
    0: _t("Annen nazikçe teşekkür ediyor: \"Zahmet etmişsin.\" Sonra hesap defterine dönüyor."),
    "-1": _t("Annen hediyeye bakıyor, bir şey demiyor. Gülümsemesi yüzüne oturmuyor; kırıldığı belli."),
    "-2": _t("Annenin yüzü kararıyor: \"Bunu bana mı layık gördün?\" Hediyeyi sana geri uzatıyor."),
  },
  hoca: {
    2: _t("Hoca Sinan Efendi hediyeyi uzun uzun inceliyor: \"Bu ihtiyar hocayı unutmamışsın. Allah razı olsun.\""),
    1: _t("Hoca başını sallıyor: \"Güzel bir şey. Sağ ol, şehzadem.\""),
    0: _t("Hoca hediyeyi kabul ediyor: \"Zahmet etmişsin, şehzadem.\" Ama aklı kitabında."),
    "-1": _t("Hoca hediyeyi masanın kenarına bırakıyor: \"Buna ihtiyacım yok, şehzadem.\" Sesi soğuk."),
    "-2": _t("Hocanın kaşları çatılıyor: \"Bunu bana getirmek nereden aklına geldi?\" Hediyeyi geri itiyor."),
  },
  ferhad: {
    2: _t("Ferhad Ağa hediyeyi güneşe tutuyor: \"Bunu ömrüm boyunca taşırım, şehzadem.\""),
    1: _t("Ferhad Ağa sırıtıyor: \"Ha şöyle! Asker adamın işine yarar.\""),
    0: _t("Ferhad Ağa başıyla teşekkür ediyor, hediyeyi kuşağına sokuyor."),
    "-1": _t("Ferhad Ağa hediyeyi evirip çeviriyor: \"Bu bana göre değil, şehzadem.\" Sipahiler arkadan gülüşüyor."),
    "-2": _t("Ferhad Ağa hediyeyi almıyor bile: \"Bunu bana verdiğinizi kimse görmesin, şehzadem.\""),
  },
  bostanci: {
    2: _t("Yusuf Usta çocuk gibi seviniyor: \"Bana mı? Allah ömrünüzü uzun etsin, şehzadem!\""),
    1: _t("Yusuf Usta hediyeyi önlüğüne silip inceliyor: \"Sağ olun, şehzadem. Ne güzel şey.\""),
    0: _t("Yusuf Usta hediyeyi şaşkınlıkla alıyor: \"Bana mı? Sağ olun, şehzadem.\""),
    "-1": _t("Yusuf Usta hediyeye bakıp başını kaşıyor: \"Ben bunu ne yapayım, şehzadem?\""),
    "-2": _t("Yusuf Usta korkuyla geri çekiliyor: \"Ben ne kabahat işledim, şehzadem?\""),
  },
};
// Bazı hediyeler bazı kişilerde unutulmaz bir sahne bırakır
const SECRET_SAY = {
  baba: _t("Baban hançeri kınından çekiyor; çeliğin dalgaları ışıkta oynuyor. Uzun uzun bakıyor, sonra sana: \"İşte bu bir şehzadeye yakışır!\" Hançeri hemen kuşağına takıyor. Divan kâtipleri birbirine bakıyor: baban kimseye böyle gülmez."),
  anne: _t("Annen şişenin kapağını açınca gözlerini kapatıyor. Uzun bir sessizlik. \"Bu koku…\" diyor yavaşça, \"…gençliğimin sarayını hatırlattı.\" Seni bağrına basıyor, bırakmıyor."),
  hoca: _t("Hoca nüshayı açınca elleri titriyor. Yaldızlı satırlara parmağıyla dokunuyor: \"Bunu Kahire'de bir kez görmüştüm, alamamıştım… Şehzadem, size artık başka dersler de vereceğim.\""),
  ferhad: _t("Ferhad Ağa kemeri evirip çeviriyor, tokasını sıkıyor. \"Süslü şeylerden hoşlanmam, bilirsiniz. Ama bu… bu bir askerin kemeri.\" Hemen eskisini çıkarıp bunu takıyor. \"Ölünceye kadar bunu takacağım, şehzadem.\""),
  bostanci: _t("Yusuf Usta soğanı avucunda tutuyor, sanki kuş yavrusu. \"Kara lale… Babam ömrü boyunca bir tane arardı.\" Gözleri doluyor. \"Bahçenin en güzel köşesine dikeceğim. Açınca ilk siz göreceksiniz.\""),
};
const DISH_SAY = {
  anne: [_t("Annen kabın örtüsünü kaldırıyor: \"Bunu sen mi pişirdin? Kendi ellerinle mi?\" Tadına bakıyor, gözleri parlıyor: \"Mutfakta vakit geçiriyormuşsun, duydum. İyi, şehzade dediğin halkının ne yediğini de bilmeli.\""), _t("Annen yemeği tadıyor, gülümsüyor: \"Emeğine sağlık, oğlum.\"")],
  baba: [_t("Baban şaşırıyor: \"Şehzade mutfakta, ha?\" Bir lokma alıyor, bir daha. \"Fena değil. Seferde aşçı ölünce ordu açlıktan ölür; bilmek iyidir.\""), _t("Baban bir lokma alıp kâtibine uzatıyor: \"Şehzadenin eli lezzetli,\" diyor kuru bir sesle.")],
  hoca: [_t("Hoca sıcak tası avuçlarına alıyor: \"Ah, şehzadem… Medresede talebeyken her akşam böyle bir tas çorba hayal ederdim.\" Gözleri nemleniyor."), _t("Hoca yemeği besmeleyle tadıyor: \"Emeğe hürmet gerek, şehzadem. Elinize sağlık.\"")],
  ferhad: [_t("Ferhad Ağa kabı görünce sipahileri çağırıyor: \"Gelin, şehzademiz kendi eliyle pişirmiş!\" Bir lokma alıp gözlerini kapatıyor: \"Zigetvar'dan beri böylesini yemedim.\""), _t("Ferhad Ağa yemeği afiyetle yiyor: \"Asker karnını doyuranı unutmaz, şehzadem.\"")],
  bostanci: [_t("Yusuf Usta kabı çırağıyla paylaşıyor: \"Şehzade eli değmiş yemek! Ali, bunu köyde anlatsan kimse inanmaz.\""), _t("Yusuf Usta yemeği bahçe duvarında oturup yiyor: \"Allah razı olsun, şehzadem.\"")],
};
const GIFT_SPECIAL = {
  "bicak:anne": _t("Annen bıçağı görünce elini çekiyor: \"Bıçak hediye edilmez, oğlum; aradaki sevgiyi keser derler.\" Kesesinden bir akçe çıkarıp avucuna bırakıyor: \"Al, ben senden satın aldım; şimdi kesmez.\" Gülümsüyor ama içi rahat değil."),
  "bicak:hoca": _t("Hoca bıçağı kınından bile çıkarmıyor: \"Benim kılıcım kalemdir, şehzadem. Bunu Ferhad Ağa'ya götür; o sevinir.\""),
  "kahve_kese:hoca": _t("Hoca keseyi koklayınca yüzü kararıyor: \"Kahve! Şeyhülislam Ebussuud Efendi'nin fetvasını duymadın mı, şehzadem? Kahvehaneler fesat yuvası…\" Keseyi masanın kenarına itiyor. \"Bunu bir daha önüme koyma.\""),
  "tavla:hoca": _t("Hoca tavlayı görünce derin bir nefes alıyor: \"Zarla oynanan oyun… Resûlullah bundan men etmiştir, şehzadem.\" Kutuyu kapatıp sana geri uzatıyor."),
  "tavla:ferhad": _t("Ferhad Ağa tavlayı açar açmaz pulları diziyor: \"Kışlada beni yenen çıkmaz, şehzadem! Akşam bir el atalım mı?\" Sipahiler başına toplanıyor."),
  "seccade:ferhad": _t("Ferhad Ağa seccadenin desenine bakıp kaşlarını çatıyor: \"Tebriz işi. Revan önlerinde bu desenleri Acem çadırlarında görmüştüm.\" Teşekkür ediyor ama sesi soğuk."),
  "seccade:hoca": _t("Hoca seccadeyi yere serip üstüne diz çöküyor, ipeği avucuyla okşuyor: \"Kırk yıllık seccadem delik deşikti. Her namazda seni anacağım, şehzadem.\""),
  "kece_kulah:bostanci": _t("Yusuf Usta külahı hemen başına geçiriyor: \"Kış gelince kulaklarım donar, şehzadem! Bunu nereden bildiniz?\" Çırak Ali gülmekten yere oturuyor."),
  "kece_kulah:anne": _t("Annen keçe külahı iki parmağının ucuyla tutuyor: \"Bunu bir çobana mı aldın, oğlum?\" Gülmeye çalışıyor ama kırıldığı belli."),
  "kece_kulah:hoca": _t("Hoca külaha bakıyor, sonra sana: \"Benim başım kavuğa alışkın, şehzadem.\" Kuru bir teşekkür."),
  "frenk_saati:hoca": _t("Hoca saati avucunda çeviriyor, kapağını açıp dişlilere bakıyor; gözleri çocuk gibi parlıyor: \"Vakti bu kadar küçük bir kutuya hapsetmişler! Kahire'de tanıdığım Takiyüddin Efendi görse bayılırdı.\""),
  "frenk_saati:bostanci": _t("Yusuf Usta tıkırdayan saati kulağına götürüp irkiliyor: \"İçinde cin mi var bunun? Benim saatim güneş, şehzadem.\" Saati bir bez parçasına sarıp elinden bırakmak istiyor."),
  "frenk_sapka:hoca": _t("\"Frenk kılığı!\" Hoca başını sallıyor. \"Bir kavme benzeyen onlardandır, şehzadem.\""),
  "frenk_sapka:bostanci": _t("Yusuf Usta şapkayı başına geçirip havuza eğiliyor, kendi suretine kahkahayla gülüyor: \"Venedik balyosuna döndüm, şehzadem!\""),
  "frenk_sapka:ferhad": _t("Ferhad Ağa şapkayı kılıcının ucuyla kaldırıyor: \"Bunu Frenk esirlerinin başında görmüştüm.\" Sipahiler kıs kıs gülüyor; sen gülmüyorsun."),
  "frenk_sapka:anne": _t("Annen şapkaya bakıp bir an susuyor; yüzünde garip bir gülümseme: \"Benim doğduğum yerde de böyleleri vardı…\" Şapkayı sandığa kaldırıyor; bir daha da çıkarmıyor."),
  "zihgir:ferhad": _t("Ferhad Ağa zihgiri başparmağına geçiriyor, kirişi bir kez çekip bırakıyor: \"Tam oturdu! Hüsrev'in de böyle bir zihgiri vardı.\" Gözleri buğulanıyor."),
  "bulbul:anne": _t("Annen kafesi pencerenin önüne asıyor. Bülbül ötmeye başlayınca gözlerini kapatıyor: \"Manisa'daki bahçeyi hatırlattı.\""),
  "bulbul:ferhad": _t("Ferhad Ağa kafese bakıp omuz silkiyor: \"Kuşu kafeste değil, gökte severim, şehzadem.\" Kafesi bir sipahiye veriyor."),
  "dogan:bostanci": _t("Yusuf Usta doğanın keskin gagasından ürkerek geri çekiliyor: \"Bu benim güvercinlerimi yer, şehzadem!\""),
  "ipek_kordon:anne": _t("Annen kordonu görünce kanı çekiliyor. \"Bunu… bunu bana neden getirdin?\" Sesi titriyor. \"Bu sarayda bu kordonun ne demek olduğunu bilmeyen yoktur. Sakın, sakın bir daha…\" Kordonu mangala atıyor; ipek cızırdayarak yanıyor."),
  "ipek_kordon:hoca": _t("Hoca kordonu elinin tersiyle itiyor: \"Bu şaka değildir, şehzadem. Bu kordon nice şehzadenin…\" Sözünü yutuyor. \"Git. Bugün ders yok.\""),
  "ipek_kordon:ferhad": _t("Ferhad Ağa kordona bakıyor, sonra sana. Yüzünde hiçbir şey okunmuyor. \"Bir şehzade bir askere ipek kordon verirse,\" diyor yavaşça, \"ya ona bir emir veriyordur ya da onu tehdit ediyordur. Hangisi, şehzadem?\" Cevabını beklemeden dönüp gidiyor."),
  "ipek_kordon:bostanci": _t("Yusuf Usta'nın elleri titriyor. \"Ben ne yaptım, şehzadem? Bir dalı mı kırdım, bir çiçeği mi soldurdum?\" Dizlerinin üstüne çöküyor."),
};
export function giveGift(id, to) {
  const it = ITEM[id]; if (!it || !take(id)) return "";
  // babana ucuz hediye: "Benim oğlum cimri mi?"
  const cheap = to === "baba" && !it.dish && !it.special && it.price > 0 && it.price < 20;
  const sc = cheap ? -2 : tasteOf(id, to), d = dayIndex();
  const secretHit = it.secret === to && !(S.w.secretFav = S.w.secretFav || {})[to];
  // Aynı hediyeyi aynı kişiye kısa sürede yeniden vermek etkisini azaltır
  const last = ((S.w.giftLast = S.w.giftLast || {})[id + ":" + to]);
  const again = last != null && d - last < 3;
  S.w.giftLast[id + ":" + to] = d;
  const [sev, guv, say, kor] = GIFT_FX[sc];
  const soc = (1 + Math.max(0, (S.p.traits.sosyal || 10) - 10) / 100) * (((S.w.books || {}).kabusname || 0) >= 3 ? 1.2 : 1);   // sosyal beceri ve Kâbusname hediyelerin etkisini artırır
  const fav2 = (S.w.secretFav || {})[to] ? 1.15 : 1;   // gizli favorisini bulduğun kişi: sonraki hediyeler de biraz daha sevindirir
  const pos = v => v > 0 ? v * soc * (again ? 0.4 : 1) * (secretHit ? 2 : fav2) : v;
  changeRel(to, "sevgi", pos(sev)); changeRel(to, "guven", pos(guv));
  if (say) changeRel(to, "saygi", say);
  if (kor) changeRel(to, "korku", it.dark ? kor * 2 : kor);
  // ikinci şans: kırgın birine 3 gün içinde sevdiği bir hediye verirsen kırgınlığın yarısı geçer
  const bad = (S.w.badGift = S.w.badGift || {})[to];
  let forgiven = false;
  if (sc >= 1 && bad && d - bad.day <= 3) { changeRel(to, "sevgi", bad.sev / 2); changeRel(to, "guven", bad.guv / 2); delete S.w.badGift[to]; forgiven = true; }
  if (sc < 0) S.w.badGift[to] = { day: d, sev: -sev, guv: -guv };
  if (secretHit) { S.w.secretFav[to] = 1; changeRel(to, "guven", 5); S.w.counters.gizli_favori = (S.w.counters.gizli_favori || 0) + 1; }
  if (id === "bicak" && to === "anne") S.w.akce += 1;   // "satın aldım, şimdi kesmez"
  (tastes()[id] = tastes()[id] || {})[to] = sc;
  if (hooks.onGift) hooks.onGift(to, sc, id);   // karşılık hediye (karsilik.js)
  S.w.counters["hediye_" + to] = (S.w.counters["hediye_" + to] || 0) + 1;
  if (sc < 0) S.w.counters["kotu_hediye_" + to] = (S.w.counters["kotu_hediye_" + to] || 0) + 1;
  const name = CHAR[to].name;
  const dat = { anne: _t("Annene"), baba: _t("Babana"), hoca: _t("Hoca Sinan Efendi'ye"), ferhad: _t("Ferhad Ağa'ya"), bostanci: _t("Yusuf Usta'ya") }[to] || ek(name, "e");
  const word = { 2: _t("çok sevindi"), 1: "sevindi", 0: _t("nazikçe aldı"), "-1": _t("hoşlanmadı"), "-2": _t("çok kırıldı") }[sc];
  if (isEN) {
    const who = { anne: "your mother", baba: "your father", hoca: "Hoca Sinan Efendi", ferhad: "Ferhad Agha", bostanci: "Yusuf Usta" }[to] || name;
    const how = { 2: "was delighted", 1: "was pleased", 0: "accepted it politely", "-1": "did not like it", "-2": "was deeply hurt" }[sc];
    journal("You gave " + who + " a gift: " + it.name.toLocaleLowerCase(LOC) + ". " + who.charAt(0).toUpperCase() + who.slice(1) + " " + how + ".", "aile", ["hediye"]);
  } else journal(dat + " " + it.name.toLocaleLowerCase(LOC) + _t(" hediye ettin; ") + word + ".", "aile", ["hediye"]);
  let t = (secretHit && SECRET_SAY[to]) || (cheap && _t("Baban hediyeyi evirip çeviriyor, kaşları çatılıyor: \"Benim oğlum cimri mi? Bir sancakbeyinin oğlu babasına çarşı pazar malı mı getirir?\" Hediyeyi kâtibine uzatıyor.")) || GIFT_SPECIAL[id + ":" + to] || (it.dish && DISH_SAY[to] && DISH_SAY[to][sc >= 2 ? 0 : 1]) || (GIFT_SAY[to] || {})[sc] || (name + (sc >= 0 ? _t(" hediyene seviniyor.") : _t(" hediyenden hoşlanmadı.")));
  if (secretHit) t += _t("\n\n★ Gizli favorisini buldun! Etkisi iki kat; bundan sonra ona verdiğin her hediye biraz daha sevindirecek.");
  if (forgiven) t += _t("\n\nGeçen seferki kırgınlık yumuşadı: kendini affettirdin.");
  if (again && sc > 0) t += _t("\n\n(Aynı hediyeyi kısa sürede yeniden verdin; bu kez o kadar etkilemedi.)");
  t += "\n\n" + ({ 2: _t("♥ Bayıldı."), 1: _t("♡ Sevdi."), 0: _t("Nazikçe aldı."), "-1": _t("✗ Hoşlanmadı."), "-2": _t("✗✗ Çok kırıldı.") })[sc];
  return t;
}
// ---------- cephane: en iyi kılıç, yay ve zırh
export const bestSword = () => ITEMS.filter(i => i.sword && has(i.id)).sort((a, b) => b.sword - a.sword)[0] || null;
export const swordDull = () => (S.w.swordWear || 0) >= 10;
export function swordPower() { const b = bestSword(); return b ? b.sword * (swordDull() ? 0.5 : 1) : 0; }
export function swordUse() { if (bestSword()) S.w.swordWear = (S.w.swordWear || 0) + 1; }
export const armorFatigue = () => has("zirh_zincir") ? 0.8 : has("zirh_deri") ? 0.9 : 1;
export const giftsOwned = () => ITEMS.filter(i => i.kind === "gift" && has(i.id));

// ---------- gelir: her cuma haftalık harçlık; ahır masrafı da haftalık
minuteListeners.push(m => {
  if (m === 300 && S.w.dinclik === dayIndex() - 1) { addFatigue(15, 0); hooks.toast(_t("Dün gece dinçlik macunu yedin; bugün başın ağır, zihnin çabuk yoruluyor.")); }
  if (m !== 420 || weekdayIdx() !== FRIDAY) return;
  const c = S.w.counters;
  if (c.harclik_gun === dayIndex()) return;
  c.harclik_gun = dayIndex();
  const n = S.w.chapter >= 3 ? WEEKLY * 2 : WEEKLY;
  S.w.akce += n;
  const up = stableUpkeep(7);
  hooks.toast((S.w.chapter >= 3 ? _t("Cuma: padişah oğlu harçlığın geldi: +") : _t("Cuma: annenin kethüdası haftalık harçlığını getirdi: +")) + n + _t(" akçe") + (up ? _t(" · haftalık ahır masrafı −") + up : ""));
  hooks.sound("coin");
});
