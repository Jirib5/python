// Akçe ekonomisi: harçlık, ödüller, saray tüccarı Hacı Ömer'in sandıkları, heybe ve hediyeler.
import { S, hooks, mod, dayIndex, journal } from "./state.js";
import { minuteListeners, changeRel, addFatigue } from "./sim.js";
import { C, CHAR } from "./config.js";
import { needBlock, stableUpkeep, horseState, switchHorse, equip, addItibar } from "./horse.js";

export const START_AKCE = 60;

// kind: outfit (giyilir), plume (sorguç), gift (hediye), book (kütüphaneye), gear (kalıcı), food (kullanılır), service
export const CATEGORIES = [
  ["kiyafet", "Kıyafet"], ["hediye", "Hediyeler"], ["kitap", "Kitaplar"],
  ["talim", "Talim"], ["at", "Atlar"], ["sifa", "Yiyecek ve şifa"], ["hizmet", "Hizmetler"],
];
export const ITEMS = [
  // kıyafet
  { id: "kaftan_yesil", cat: "kiyafet", kind: "outfit", name: "Yeşil kutnu kaftan", price: 0, look: { robe: "#2f6b55", trim: "#e3c06a" }, info: "Her gün giydiğin sade, temiz kaftan." },
  { id: "kaftan_lacivert", cat: "kiyafet", kind: "outfit", name: "Lacivert serenk kaftan", price: 80, look: { robe: "#24406e", trim: "#e3c06a" }, info: "Bursa işi ipekli. Divanda göze batmadan şık durur." },
  { id: "kaftan_bordo", cat: "kiyafet", kind: "outfit", name: "Bordo kemha kaftan", price: 140, look: { robe: "#7a1424", trim: "#f0d79a" }, info: "Altın sırmalı kemha. Bayramlarda ve kabullerde giyilir." },
  { id: "kaftan_seraser", cat: "kiyafet", kind: "outfit", name: "Altın işli seraser kaftan", price: 320, look: { robe: "#b8892e", trim: "#7a1f2b" }, info: "Altın telle dokunmuş en pahalı kumaş. Bir padişah oğluna yakışır." },
  { id: "kurk_samur", cat: "kiyafet", kind: "outfit", name: "Samur kürk", price: 650, need: { itibar: 25 }, look: { robe: "#4a3326", trim: "#e9dcc0" }, info: "Kışın divanda giyilen samur kürk. Ancak adı duyulmuş birine yakışır; terzi başka türlü dikmez." },
  { id: "hilat", cat: "kiyafet", kind: "outfit", name: "Sadakat hil'ati", price: 0, special: "ihsan", look: { robe: "#4a2a6e", trim: "#f0cf6a" }, info: "Yedi gün üst üste günlük ihsanını alana verilen mor hil'at. Çarşıda satılmaz; görenler senin saraya ne kadar bağlı olduğunu anlar." },
  { id: "sorguc", cat: "kiyafet", kind: "plume", name: "Mücevherli sorguç", price: 180, info: "Kavuğa takılan balıkçıl tüyü ve yakut. Herkes uzaktan tanır." },
  // hediyeler. taste: kişiye göre tepki (2 bayılır, 1 sever, 0 nazikçe alır, -1 sevmez, -2 kırılır/korkar).
  // Kimin neyi sevip sevmediğini ancak onları tanıyanlardan ya da deneyerek öğrenirsin.
  { id: "cini_kase", cat: "hediye", kind: "gift", name: "Kütahya çinisi kâse", price: 30, fav: ["anne"], taste: { anne: 2, bostanci: 1 }, info: "Kütahya'nın ünlü çömlekçilerinden, mavi-beyaz bir kâse." },
  { id: "ipek_mendil", cat: "hediye", kind: "gift", name: "Tebriz ipeği mendil", price: 0, taste: { anne: 2, hoca: 0, ferhad: -1, bostanci: 1 }, info: "Tebrizli Hâce Ferruh'u satrançta yenince aldığın, tüy kadar hafif ipek mendil. Çarşıda satılmaz." },
  { id: "tespih", cat: "hediye", kind: "gift", name: "Kehribar tespih", price: 45, fav: ["anne", "hoca"], taste: { anne: 1, hoca: 2 }, info: "Bal rengi, otuz üç taneli bir tespih." },
  { id: "kalemlik", cat: "hediye", kind: "gift", name: "Sedef kakmalı kalem kutusu", price: 60, fav: ["hoca"], taste: { hoca: 2, anne: 1 }, info: "Sedef işçiliği; bir âlimin masasına yakışır." },
  { id: "bicak", cat: "hediye", kind: "gift", name: "Gümüş kabzalı bıçak", price: 70, fav: ["ferhad"], taste: { ferhad: 2, anne: -1, hoca: -1 }, info: "Şam çeliğinden, gümüş kabzalı. Eski bir inanış vardır: bıçak hediye edilirse dostluğu keser." },
  { id: "gulyagi", cat: "hediye", kind: "gift", name: "Edirne gül yağı", price: 40, fav: ["anne"], taste: { anne: 2, hoca: 1, ferhad: -1 }, info: "Küçük bir billur şişede, ağır kokulu gül yağı." },
  { id: "hat_levha", cat: "hediye", kind: "gift", name: "Hat levhası", price: 85, fav: ["hoca"], taste: { hoca: 2, anne: 1 }, info: "Bir hattat elinden, altın tezhipli bir besmele levhası." },
  { id: "dogan", cat: "hediye", kind: "gift", name: "Av doğanı", price: 260, fav: ["ferhad", "baba"], taste: { ferhad: 2, baba: 2, bostanci: -1 }, info: "Eğitilmiş bir doğan. Avcı bir yiğidin en sevdiği hediye." },
  { id: "lale", cat: "hediye", kind: "gift", name: "Bir kese lale soğanı", price: 15, fav: ["bostanci"], taste: { bostanci: 2, anne: 1 }, info: "İstanbul'dan gelmiş nadir laleler." },
  { id: "iznik_tabak", cat: "hediye", kind: "gift", name: "İznik çini tabak", price: 75, taste: { anne: 1, hoca: 1 }, info: "Mercan kırmızısı lalelerle bezeli, İznik'in en parlak devrinden bir tabak. Saraylar bunları yüzlerle ısmarlar." },
  { id: "bulbul", cat: "hediye", kind: "gift", name: "Kafeste bülbül", price: 60, taste: { anne: 2, bostanci: 1, ferhad: -1 }, info: "Sedef kakmalı bir kafeste, sabaha karşı öten bir bülbül." },
  { id: "zihgir", cat: "hediye", kind: "gift", name: "Gümüş zihgir", price: 50, taste: { ferhad: 2, baba: 1 }, info: "Okçunun başparmağına taktığı yüzük: kirişi bununla çeker. Osmanlı okçusu zihgirsiz yay germez." },
  { id: "tavla", cat: "hediye", kind: "gift", name: "Abanoz tavla takımı", price: 55, taste: { ferhad: 2, bostanci: 1, hoca: -1 }, info: "Fildişi kakmalı tavla. Kışlalarda çok sevilir; ulema ise zarla oynanan oyunları hoş görmez." },
  { id: "kahve_kese", cat: "hediye", kind: "gift", name: "Bir kese Yemen kahvesi", price: 25, taste: { ferhad: 1, bostanci: 1, anne: 1, hoca: -2 }, info: "İstanbul'da kahvehaneler yeni açıldı; herkes bu acı içeceği konuşuyor. Bazı âlimler ise kahveyi bid'at sayar." },
  { id: "ebru", cat: "hediye", kind: "gift", name: "Ebru kâğıdı destesi", price: 35, taste: { hoca: 1, anne: 1 }, info: "Suya serpilen boyalarla desenlenmiş kâğıtlar. Mektup ve kitap kenarı için." },
  { id: "seccade", cat: "hediye", kind: "gift", name: "Tebriz işi seccade", price: 140, taste: { hoca: 2, anne: 1, ferhad: -1 }, info: "Acem ustalarının ipekli seccadesi. Kıymetlidir; ama Acem seferlerini görmüş askerler bu desenleri pek sevmez." },
  { id: "frenk_saati", cat: "hediye", kind: "gift", name: "Frenk saati (Nürnberg işi)", price: 300, taste: { hoca: 2, anne: 1, bostanci: -1 }, info: "Avuç içine sığan, tıkırdayan pirinç bir saat. Viyana elçileri padişaha böyle saatler getirir." },
  { id: "kina", cat: "hediye", kind: "gift", name: "Bir kese kına", price: 8, taste: { anne: 1 }, info: "Bayramlarda ve düğünlerde yakılan kına. Askerler de sefere giderken yakar." },
  { id: "kece_kulah", cat: "hediye", kind: "gift", name: "Kaba keçe külah", price: 6, taste: { bostanci: 2, ferhad: 0, anne: -1, hoca: -1 }, info: "Çobanların, bahçıvanların giydiği kalın keçe külah. Bir şehzadenin vereceği hediye değil… belki de öyle değildir." },
  { id: "frenk_sapka", cat: "hediye", kind: "gift", name: "Frenk şapkası (Venedik işi)", price: 18, taste: { bostanci: 1, anne: -1, hoca: -1, ferhad: -1 }, info: "Kenarı geniş, tüylü bir Frenk şapkası. Gülmek için alınır; ama herkes gülmez." },
  { id: "ipek_kordon", cat: "hediye", kind: "gift", name: "İpek kordon", price: 20, dark: true, taste: { anne: -2, hoca: -2, ferhad: -2, bostanci: -2, baba: -2 }, info: "Hacı Ömer bunu tezgâhın altından, sesini alçaltarak çıkarıyor. Sarayda bu kordonun ne anlama geldiğini herkes bilir. Hediye edilmez; edilirse unutulmaz." },
  // kitaplar
  { id: "kitap_fuzuli", cat: "kitap", kind: "book", name: "Fuzûlî Dîvânı", price: 90, book: { days: 3, traits: { sosyal: 1.5, sabir: 1 }, info: "Bağdatlı Fuzûlî'nin gazelleri: aşk, ayrılık, hasret.", done: "Fuzûlî'yi bitirdin. Bazı beyitleri dilinden düşmüyor." }, info: "Okumak için kütüphanene eklenir." },
  { id: "kitap_bahriye", cat: "kitap", kind: "book", name: "Kitâb-ı Bahriye", price: 120, book: { days: 5, traits: { zeka: 1.2, gozlem: .8, siyasi: .5 }, info: "Pîrî Reis'in denizcilik kitabı: Akdeniz'in limanları, adaları, haritaları.", done: "Kitâb-ı Bahriye'yi bitirdin. Hiç görmediğin denizleri artık ezbere biliyorsun." }, info: "Okumak için kütüphanene eklenir." },
  { id: "kitap_ahlak", cat: "kitap", kind: "book", name: "Ahlâk-ı Alâî", price: 110, book: { days: 5, traits: { siyasi: 1.5, sosyal: 1, sabir: .5 }, info: "Kınalızâde Ali Efendi'nin daha geçen yıl (1565) bitirdiği ahlak ve devlet kitabı. İstanbul'da elden ele dolaşıyor.", done: "Ahlâk-ı Alâî'yi bitirdin. Adaletin devleti nasıl ayakta tuttuğunu artık daha iyi anlıyorsun." }, info: "Kınalızâde'nin yeni kitabı (1565): aile, ahlak ve devlet." },
  { id: "kitap_humayun", cat: "kitap", kind: "book", name: "Hümâyûnnâme", price: 100, book: { days: 5, traits: { zeka: 1.2, siyasi: 1, sosyal: .5 }, info: "Ali Çelebi'nin Kanunî'ye sunduğu Kelile ve Dimne: hayvan masallarıyla hükümdarlık dersleri.", done: "Hümâyûnnâme'yi bitirdin. Aslanın vezirleri arasındaki entrikalar sana hiç yabancı gelmedi." }, info: "Ali Çelebi'nin Kanunî'ye sunduğu masallı siyaset kitabı." },
  { id: "kitap_mesnevi", cat: "kitap", kind: "book", name: "Mesnevî", price: 150, book: { days: 10, traits: { sabir: 2, zeka: 1.5 }, info: "Mevlânâ'nın Mesnevî'si. Ney'in hikâyesiyle başlar.", done: "Mesnevî'yi bitirdin. \"Dinle neyden…\" diye başlayan satırlar içinde yankılanıyor." }, info: "Okumak için kütüphanene eklenir." },
  // talim
  { id: "yay", cat: "talim", kind: "gear", name: "Usta işi Türk yayı", price: 150, info: "Boynuz ve sinirden kat kat yapılmış. Nişangâh daha az titrer." },
  { id: "oklar", cat: "talim", kind: "gear", name: "Kartal tüylü oklar", price: 60, info: "Rüzgâr okunu daha az savurur." },
  { id: "kalkan", cat: "talim", kind: "gear", name: "Kalkan talim zırhı", price: 90, info: "Kılıç düellosunda bir darbe fazla dayanırsın (3 yerine 4 can)." },
  // atlar: pahalı, şartlı ve bakımı akçe ister
  { id: "at_turkmen", cat: "at", kind: "horse", name: "Türkmen atı Karayel", price: 380, need: { binicilik: 20 }, info: "Dayanıklı, uysal bir doru. Koşuda nefesi uzundur. Saray içindeki yolların dörtte biri kısalır. Ahır masrafı günde 3 akçe." },
  { id: "at_arap", cat: "at", kind: "horse", name: "Arap atı Rüzgâr", price: 900, need: { binicilik: 32, itibar: 20 }, info: "Halep'ten gelmiş kır küheylan. Çok hızlıdır ama huysuz; nefesi çabuk tükenir. Yollar neredeyse yarı sürede biter. Ahır masrafı günde 6 akçe." },
  { id: "at_kuheylan", cat: "at", kind: "horse", name: "Necd küheylanı Yıldırım", price: 2200, need: { binicilik: 45, itibar: 45 }, info: "Çöl soyundan yağız bir küheylan: hem hızlı hem dayanıklı. Ancak usta bir biniciyi dinler. Ahır masrafı günde 10 akçe." },
  // at takımı: atının üstünde görünür
  { id: "yular_deri", cat: "at", kind: "tack", slot: "yular", name: "Gümüş tokalı deri yular", price: 45, tack: { col: "#5a3420", metal: "#d8dce2" }, info: "Kenevir yuların yerine. Atın başını daha iyi tutarsın: koşuda engel atlamak kolaylaşır." },
  { id: "yular_ipek", cat: "at", kind: "tack", slot: "yular", name: "Sırmalı ipek dizgin", price: 160, tack: { col: "#8a1a2a", metal: "#e3c06a" }, info: "Altın sırmalı yular ve dizgin. Engellerde en geniş zamanlamayı verir." },
  { id: "eyer", cat: "at", kind: "tack", slot: "eyer", name: "İşlemeli eyer", price: 110, tack: { col: "#7a1f2b", trim: "#E8C27A" }, info: "Binişlerden daha çok şey öğrenirsin. Koşuda biraz daha hız, daha az düşme." },
  { id: "eyer_altin", cat: "at", kind: "tack", slot: "eyer", name: "Altın kakmalı tören eyeri", price: 520, tack: { col: "#24345e", trim: "#f0cf6a", gold: true }, info: "Kaşı mercan, üzengisi altın kakmalı. Koşuda daha hızlı; kazandığında itibarın daha çok artar." },
  { id: "cul_cuha", cat: "at", kind: "tack", slot: "cul", name: "Kırmızı çuha çul", price: 70, tack: { col: "#a01a24", trim: "#e3c06a" }, info: "Eyerin altına serilen kalın yün örtü. At daha az terler: koşuda nefesi biraz geç tükenir." },
  { id: "cul_zerbaft", cat: "at", kind: "tack", slot: "cul", name: "Zerbaft çul", price: 280, tack: { col: "#1f4a3a", trim: "#f0cf6a", gold: true }, info: "Altın telle dokunmuş yeşil zerbaft. Nefes daha geç tükenir; kazandığında görenler kimin oğlu olduğunu anlar (+itibar)." },
  { id: "gogus", cat: "at", kind: "tack", slot: "gogus", name: "Gümüş göğüslük ve nazarlık", price: 95, tack: { metal: "#d8dce2", bead: "#2a6ab8" }, info: "Atın göğsüne takılan gümüş kayış ve mavi nazar boncuğu. Eyer kaymaz: tökezleyince düşme ihtimalin azalır." },
  { id: "alin_sorguc", cat: "at", kind: "tack", slot: "alin", name: "At alınlığı ve tüy sorguç", price: 130, tack: { col: "#f4efe4", gem: "#c3263a" }, info: "Atın alnına takılan yakutlu sorguç. Seyirciler seni uzaktan tanır: ilk üçe girersen +2 itibar." },
  { id: "yulaf", cat: "at", kind: "food", name: "Bir çuval yulaf", price: 20, info: "Tımar ederken atınla bağını iki kat güçlendirir. Tek kullanımlık." },
  { id: "nal", cat: "at", kind: "food", name: "Nalbant: yeni nal", price: 25, info: "Koşudan önce atın yeniden nallanır: o koşuda tökezlersen daha az hız kaybedersin. Tek kullanımlık, koşuda kendiliğinden kullanılır." },
  // yiyecek ve şifa
  { id: "serbet", cat: "sifa", kind: "food", name: "Gül şerbeti", price: 8, use: { mental: -8 }, info: "Serinletir, zihnini toparlar." },
  { id: "helva", cat: "sifa", kind: "food", name: "İrmik helvası", price: 12, use: { mental: -4, physical: -6 }, info: "Tatlı ve doyurucu; bedenini dinlendirir." },
  { id: "macun", cat: "sifa", kind: "food", name: "Mesir macunu", price: 35, use: { health: 8 }, info: "Manisa'nın şifalı macunu. Sağlığına iyi gelir." },
  { id: "kahve", cat: "sifa", kind: "food", name: "Bir fincan kahve", price: 10, use: { mental: -10, physical: 2 }, info: "Yemen'den gelen yeni içecek. Zihnini açar, ama bedenini biraz yorar." },
  // hizmetler
  { id: "ulak", cat: "hizmet", kind: "food", name: "Atlı ulak", price: 25, info: "Bir sonraki mektubun menzil atlarıyla gider; cevap 1–2 günde gelir." },
  { id: "seyis_bahsis", cat: "hizmet", kind: "service", name: "Seyis Hasan'a bahşiş", price: 15, info: "Seyis atına bir gün fazladan bakar ve yarış rakiplerinin atları hakkında ne biliyorsa anlatır. Atınla bağın güçlenir." },
  { id: "hamam_kese", cat: "hizmet", kind: "service", name: "Hamamcıya bahşiş: kese ve masaj", price: 20, info: "Yorgun bedenini usta bir tellak ovar: beden yorgunluğun hemen azalır." },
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
  if (why) { hooks.toast(why + " +" + n + " akçe"); hooks.sound("coin"); }
}
export function pay(n) { if (S.w.akce < n) return false; S.w.akce -= n; return true; }
export const unique = it => it.kind !== "food" && it.kind !== "gift" && it.kind !== "service";

export function buyBlock(it) {
  if (unique(it) && has(it.id)) return "Bu sende zaten var.";
  const nb = needBlock(it); if (nb) return nb;
  if (!shopOpen()) return "Çarşı kapalı. Hacı Ömer tezgâhını 08:00'de açar, 18:00'de kapatır.";
  if (akce() < it.price) return "Yeterli akçen yok. " + (it.price - akce()) + " akçe daha gerekiyor.";
  return "";
}
export function buy(id) {
  const it = ITEM[id]; if (!it || buyBlock(it)) return false;
  pay(it.price);
  if (it.kind === "service") { S.w.counters.alisveris = (S.w.counters.alisveris || 0) + 1; serviceNow(id); hooks.sound("coin"); return true; }
  S.w.inv[id] = count(id) + 1;
  if (it.kind === "tack" && !horseState().wear[it.slot]) equip(id);
  if (it.kind === "horse") { switchHorse(id); addItibar(it.price >= 2000 ? 6 : it.price >= 800 ? 3 : 1); }
  S.w.counters.alisveris = (S.w.counters.alisveris || 0) + 1;
  journal("Saray tüccarı Hacı Ömer'den " + it.name + " aldın (" + it.price + " akçe).", "olay", ["alisveris"]);
  hooks.sound("coin");
  return true;
}
// ---------- hizmetler: hemen etkisini gösterir
export function serviceNow(id) {
  if (id === "seyis_bahsis") { const h = horseState(); h.bond = Math.min(100, h.bond + 5); S.w.counters.seyis_bahsis = (S.w.counters.seyis_bahsis || 0) + 1; hooks.toast("Seyis Hasan bahşişi koynuna koydu: \"Atınız bugün bir padişah atı gibi bakılacak, şehzadem.\" Bağ +5"); }
  if (id === "hamam_kese") { addFatigue(0, -12); hooks.toast("Tellak seni bir güzel keseledi. Beden yorgunluğun azaldı."); }
}
// ---------- satış: Hacı Ömer yarı fiyatına geri alır
export const sellPrice = it => Math.floor(it.price * 0.5);
export function canSell(it) {
  if (!it || !it.price || !has(it.id) || !unique(it)) return "";
  if (it.kind === "outfit" && S.p.outfit === it.id) return "Üstündekini satamazsın; önce başka bir kaftan giy.";
  if (it.kind === "horse" && horseState().cur === it.id) return "Bindiğin atı satamazsın; önce başka bir ata geç.";
  return "ok";
}
export function sell(id) {
  const it = ITEM[id]; if (canSell(it) !== "ok") return false;
  S.w.inv[id] -= 1;
  const h = horseState(); if (it.kind === "tack" && h.wear[it.slot] === id) h.wear[it.slot] = null;
  if (it.kind === "plume") S.p.plume = false;
  S.w.akce += sellPrice(it);
  journal("Hacı Ömer'e " + it.name + " sattın (" + sellPrice(it) + " akçe).", "olay", ["alisveris"]);
  hooks.sound("coin");
  return true;
}
export function take(id) { if (!has(id)) return false; S.w.inv[id] -= 1; return true; }

// ---------- giyim
export function playerLook() {
  const it = ITEM[S && S.p.outfit] || ITEM.kaftan_yesil;
  return { ...it.look, head: "kavuk", plume: S && S.p.plume && has("sorguc") ? "#f4efe4" : null };
}
// Özel kıyafetler (ihsan hil'ati) çarşıda satılmaz; kazanılınca bu cihazdaki her oyunda giyilebilir.
export const specialOwned = it => { try { return it.special === "ihsan" && !!(JSON.parse(localStorage.getItem("throne-ihsan") || "{}") || {}).hilat; } catch (e) { return false; } };
export const ownsOutfit = it => has(it.id) || (it.special ? specialOwned(it) : it.price === 0);
export function wear(id) {
  const it = ITEM[id];
  if (it.kind === "plume") S.p.plume = !S.p.plume;
  else if (it.kind === "outfit" && ownsOutfit(it)) S.p.outfit = id;
}

// ---------- yiyecek ve şifa
export function useItem(id) {
  const it = ITEM[id]; if (!it || !it.use || !take(id)) return "";
  addFatigue(it.use.mental || 0, it.use.physical || 0);
  if (it.use.health) S.p.health = Math.min(100, S.p.health + it.use.health);
  return it.name + " " + (id === "serbet" ? "içtin." : "yedin.") + " Kendini daha iyi hissediyorsun.";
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
    2: "Annen hediyeyi avuçlarında çeviriyor, gözleri doluyor: \"Bunu benim için mi seçtin?\" Alnından öpüyor.",
    1: "Annen gülümsüyor: \"Ne güzel düşünmüşsün, oğlum.\" Hediyeyi rafına, mavi-beyaz kâselerin yanına kaldırıyor.",
    0: "Annen nazikçe teşekkür ediyor: \"Zahmet etmişsin.\" Sonra hesap defterine dönüyor.",
    "-1": "Annen hediyeye bakıyor, bir şey demiyor. Gülümsemesi yüzüne oturmuyor; kırıldığı belli.",
    "-2": "Annenin yüzü kararıyor: \"Bunu bana mı layık gördün?\" Hediyeyi sana geri uzatıyor.",
  },
  hoca: {
    2: "Hoca Sinan Efendi hediyeyi uzun uzun inceliyor: \"Bu ihtiyar hocayı unutmamışsın. Allah razı olsun.\"",
    1: "Hoca başını sallıyor: \"Güzel bir şey. Sağ ol, şehzadem.\"",
    0: "Hoca hediyeyi kabul ediyor: \"Zahmet etmişsin, şehzadem.\" Ama aklı kitabında.",
    "-1": "Hoca hediyeyi masanın kenarına bırakıyor: \"Buna ihtiyacım yok, şehzadem.\" Sesi soğuk.",
    "-2": "Hocanın kaşları çatılıyor: \"Bunu bana getirmek nereden aklına geldi?\" Hediyeyi geri itiyor.",
  },
  ferhad: {
    2: "Ferhad Ağa hediyeyi güneşe tutuyor: \"Bunu ömrüm boyunca taşırım, şehzadem.\"",
    1: "Ferhad Ağa sırıtıyor: \"Ha şöyle! Asker adamın işine yarar.\"",
    0: "Ferhad Ağa başıyla teşekkür ediyor, hediyeyi kuşağına sokuyor.",
    "-1": "Ferhad Ağa hediyeyi evirip çeviriyor: \"Bu bana göre değil, şehzadem.\" Sipahiler arkadan gülüşüyor.",
    "-2": "Ferhad Ağa hediyeyi almıyor bile: \"Bunu bana verdiğinizi kimse görmesin, şehzadem.\"",
  },
  bostanci: {
    2: "Yusuf Usta çocuk gibi seviniyor: \"Bana mı? Allah ömrünüzü uzun etsin, şehzadem!\"",
    1: "Yusuf Usta hediyeyi önlüğüne silip inceliyor: \"Sağ olun, şehzadem. Ne güzel şey.\"",
    0: "Yusuf Usta hediyeyi şaşkınlıkla alıyor: \"Bana mı? Sağ olun, şehzadem.\"",
    "-1": "Yusuf Usta hediyeye bakıp başını kaşıyor: \"Ben bunu ne yapayım, şehzadem?\"",
    "-2": "Yusuf Usta korkuyla geri çekiliyor: \"Ben ne kabahat işledim, şehzadem?\"",
  },
};
// Bazı hediyeler bazı kişilerde unutulmaz bir sahne bırakır
const GIFT_SPECIAL = {
  "bicak:anne": "Annen bıçağı görünce elini çekiyor: \"Bıçak hediye edilmez, oğlum; aradaki sevgiyi keser derler.\" Kesesinden bir akçe çıkarıp avucuna bırakıyor: \"Al, ben senden satın aldım; şimdi kesmez.\" Gülümsüyor ama içi rahat değil.",
  "bicak:hoca": "Hoca bıçağı kınından bile çıkarmıyor: \"Benim kılıcım kalemdir, şehzadem. Bunu Ferhad Ağa'ya götür; o sevinir.\"",
  "kahve_kese:hoca": "Hoca keseyi koklayınca yüzü kararıyor: \"Kahve! Şeyhülislam Ebussuud Efendi'nin fetvasını duymadın mı, şehzadem? Kahvehaneler fesat yuvası…\" Keseyi masanın kenarına itiyor. \"Bunu bir daha önüme koyma.\"",
  "tavla:hoca": "Hoca tavlayı görünce derin bir nefes alıyor: \"Zarla oynanan oyun… Resûlullah bundan men etmiştir, şehzadem.\" Kutuyu kapatıp sana geri uzatıyor.",
  "tavla:ferhad": "Ferhad Ağa tavlayı açar açmaz pulları diziyor: \"Kışlada beni yenen çıkmaz, şehzadem! Akşam bir el atalım mı?\" Sipahiler başına toplanıyor.",
  "seccade:ferhad": "Ferhad Ağa seccadenin desenine bakıp kaşlarını çatıyor: \"Tebriz işi. Revan önlerinde bu desenleri Acem çadırlarında görmüştüm.\" Teşekkür ediyor ama sesi soğuk.",
  "seccade:hoca": "Hoca seccadeyi yere serip üstüne diz çöküyor, ipeği avucuyla okşuyor: \"Kırk yıllık seccadem delik deşikti. Her namazda seni anacağım, şehzadem.\"",
  "kece_kulah:bostanci": "Yusuf Usta külahı hemen başına geçiriyor: \"Kış gelince kulaklarım donar, şehzadem! Bunu nereden bildiniz?\" Çırak Ali gülmekten yere oturuyor.",
  "kece_kulah:anne": "Annen keçe külahı iki parmağının ucuyla tutuyor: \"Bunu bir çobana mı aldın, oğlum?\" Gülmeye çalışıyor ama kırıldığı belli.",
  "kece_kulah:hoca": "Hoca külaha bakıyor, sonra sana: \"Benim başım kavuğa alışkın, şehzadem.\" Kuru bir teşekkür.",
  "frenk_saati:hoca": "Hoca saati avucunda çeviriyor, kapağını açıp dişlilere bakıyor; gözleri çocuk gibi parlıyor: \"Vakti bu kadar küçük bir kutuya hapsetmişler! Kahire'de tanıdığım Takiyüddin Efendi görse bayılırdı.\"",
  "frenk_saati:bostanci": "Yusuf Usta tıkırdayan saati kulağına götürüp irkiliyor: \"İçinde cin mi var bunun? Benim saatim güneş, şehzadem.\" Saati bir bez parçasına sarıp elinden bırakmak istiyor.",
  "frenk_sapka:hoca": "\"Frenk kılığı!\" Hoca başını sallıyor. \"Bir kavme benzeyen onlardandır, şehzadem.\"",
  "frenk_sapka:bostanci": "Yusuf Usta şapkayı başına geçirip havuza eğiliyor, kendi suretine kahkahayla gülüyor: \"Venedik balyosuna döndüm, şehzadem!\"",
  "frenk_sapka:ferhad": "Ferhad Ağa şapkayı kılıcının ucuyla kaldırıyor: \"Bunu Frenk esirlerinin başında görmüştüm.\" Sipahiler kıs kıs gülüyor; sen gülmüyorsun.",
  "frenk_sapka:anne": "Annen şapkaya bakıp bir an susuyor; yüzünde garip bir gülümseme: \"Benim doğduğum yerde de böyleleri vardı…\" Şapkayı sandığa kaldırıyor; bir daha da çıkarmıyor.",
  "zihgir:ferhad": "Ferhad Ağa zihgiri başparmağına geçiriyor, kirişi bir kez çekip bırakıyor: \"Tam oturdu! Hüsrev'in de böyle bir zihgiri vardı.\" Gözleri buğulanıyor.",
  "bulbul:anne": "Annen kafesi pencerenin önüne asıyor. Bülbül ötmeye başlayınca gözlerini kapatıyor: \"Manisa'daki bahçeyi hatırlattı.\"",
  "bulbul:ferhad": "Ferhad Ağa kafese bakıp omuz silkiyor: \"Kuşu kafeste değil, gökte severim, şehzadem.\" Kafesi bir sipahiye veriyor.",
  "dogan:bostanci": "Yusuf Usta doğanın keskin gagasından ürkerek geri çekiliyor: \"Bu benim güvercinlerimi yer, şehzadem!\"",
  "ipek_kordon:anne": "Annen kordonu görünce kanı çekiliyor. \"Bunu… bunu bana neden getirdin?\" Sesi titriyor. \"Bu sarayda bu kordonun ne demek olduğunu bilmeyen yoktur. Sakın, sakın bir daha…\" Kordonu mangala atıyor; ipek cızırdayarak yanıyor.",
  "ipek_kordon:hoca": "Hoca kordonu elinin tersiyle itiyor: \"Bu şaka değildir, şehzadem. Bu kordon nice şehzadenin…\" Sözünü yutuyor. \"Git. Bugün ders yok.\"",
  "ipek_kordon:ferhad": "Ferhad Ağa kordona bakıyor, sonra sana. Yüzünde hiçbir şey okunmuyor. \"Bir şehzade bir askere ipek kordon verirse,\" diyor yavaşça, \"ya ona bir emir veriyordur ya da onu tehdit ediyordur. Hangisi, şehzadem?\" Cevabını beklemeden dönüp gidiyor.",
  "ipek_kordon:bostanci": "Yusuf Usta'nın elleri titriyor. \"Ben ne yaptım, şehzadem? Bir dalı mı kırdım, bir çiçeği mi soldurdum?\" Dizlerinin üstüne çöküyor.",
};
export function giveGift(id, to) {
  const it = ITEM[id]; if (!it || !take(id)) return "";
  const sc = tasteOf(id, to), d = dayIndex();
  // Aynı hediyeyi aynı kişiye kısa sürede yeniden vermek etkisini azaltır
  const last = ((S.w.giftLast = S.w.giftLast || {})[id + ":" + to]);
  const again = last != null && d - last < 3;
  S.w.giftLast[id + ":" + to] = d;
  const [sev, guv, say, kor] = GIFT_FX[sc];
  const soc = 1 + Math.max(0, (S.p.traits.sosyal || 10) - 10) / 100;   // sosyal beceri hediyelerin etkisini artırır
  const pos = v => v > 0 ? v * soc * (again ? 0.4 : 1) : v;
  changeRel(to, "sevgi", pos(sev)); changeRel(to, "guven", pos(guv));
  if (say) changeRel(to, "saygi", say);
  if (kor) changeRel(to, "korku", it.dark ? kor * 2 : kor);
  if (id === "bicak" && to === "anne") S.w.akce += 1;   // "satın aldım, şimdi kesmez"
  (tastes()[id] = tastes()[id] || {})[to] = sc;
  S.w.counters["hediye_" + to] = (S.w.counters["hediye_" + to] || 0) + 1;
  if (sc < 0) S.w.counters["kotu_hediye_" + to] = (S.w.counters["kotu_hediye_" + to] || 0) + 1;
  const name = CHAR[to].name;
  const dat = { anne: "Annene", baba: "Babana", hoca: "Hoca Sinan Efendi'ye", ferhad: "Ferhad Ağa'ya", bostanci: "Yusuf Usta'ya" }[to] || name + "'a";
  const word = { 2: "çok sevindi", 1: "sevindi", 0: "nazikçe aldı", "-1": "hoşlanmadı", "-2": "çok kırıldı" }[sc];
  journal(dat + " " + it.name.toLocaleLowerCase("tr") + " hediye ettin; " + word + ".", "aile", ["hediye"]);
  let t = GIFT_SPECIAL[id + ":" + to] || (GIFT_SAY[to] || {})[sc] || (name + (sc >= 0 ? " hediyene seviniyor." : " hediyenden hoşlanmadı."));
  if (again && sc > 0) t += "\n\n(Aynı hediyeyi kısa sürede yeniden verdin; bu kez o kadar etkilemedi.)";
  t += "\n\n" + ({ 2: "♥ Bayıldı.", 1: "♡ Sevdi.", 0: "Nazikçe aldı.", "-1": "✗ Hoşlanmadı.", "-2": "✗✗ Çok kırıldı." })[sc];
  return t;
}
export const giftsOwned = () => ITEMS.filter(i => i.kind === "gift" && has(i.id));

// ---------- gelir: her sabah harçlık
minuteListeners.push(m => {
  if (m !== 420) return;
  const c = S.w.counters;
  if (c.harclik_gun === dayIndex()) return;
  c.harclik_gun = dayIndex();
  const n = S.w.chapter >= 3 ? 40 : 20;
  S.w.akce += n;
  const up = stableUpkeep();
  hooks.toast((S.w.chapter >= 3 ? "Padişah oğlu harçlığın geldi: +" : "Annenin kethüdası günlük harçlığını getirdi: +") + n + " akçe" + (up ? " · ahır masrafı −" + up : ""));
  hooks.sound("coin");
});
