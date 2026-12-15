// Akçe ekonomisi: harçlık, ödüller, saray tüccarı Hacı Ömer'in sandıkları, heybe ve hediyeler.
import { S, hooks, mod, dayIndex, journal } from "./state.js";
import { minuteListeners, changeRel, addFatigue } from "./sim.js";
import { C, CHAR } from "./config.js";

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
  { id: "sorguc", cat: "kiyafet", kind: "plume", name: "Mücevherli sorguç", price: 180, info: "Kavuğa takılan balıkçıl tüyü ve yakut. Herkes uzaktan tanır." },
  // hediyeler
  { id: "cini_kase", cat: "hediye", kind: "gift", name: "Kütahya çinisi kâse", price: 30, fav: ["anne"], info: "Kütahya'nın ünlü çömlekçilerinden, mavi-beyaz bir kâse." },
  { id: "tespih", cat: "hediye", kind: "gift", name: "Kehribar tespih", price: 45, fav: ["anne", "hoca"], info: "Bal rengi, otuz üç taneli bir tespih." },
  { id: "kalemlik", cat: "hediye", kind: "gift", name: "Sedef kakmalı kalem kutusu", price: 60, fav: ["hoca"], info: "Sedef işçiliği; bir âlimin masasına yakışır." },
  { id: "bicak", cat: "hediye", kind: "gift", name: "Gümüş kabzalı bıçak", price: 70, fav: ["ferhad"], info: "Şam çeliğinden, gümüş kabzalı." },
  { id: "lale", cat: "hediye", kind: "gift", name: "Bir kese lale soğanı", price: 15, fav: ["bostanci"], info: "İstanbul'dan gelmiş nadir laleler." },
  // kitaplar
  { id: "kitap_fuzuli", cat: "kitap", kind: "book", name: "Fuzûlî Dîvânı", price: 90, book: { days: 3, traits: { sosyal: 1.5, sabir: 1 }, info: "Bağdatlı Fuzûlî'nin gazelleri: aşk, ayrılık, hasret.", done: "Fuzûlî'yi bitirdin. Bazı beyitleri dilinden düşmüyor." }, info: "Okumak için kütüphanene eklenir." },
  { id: "kitap_bahriye", cat: "kitap", kind: "book", name: "Kitâb-ı Bahriye", price: 120, book: { days: 5, traits: { zeka: 1.2, gozlem: .8, siyasi: .5 }, info: "Pîrî Reis'in denizcilik kitabı: Akdeniz'in limanları, adaları, haritaları.", done: "Kitâb-ı Bahriye'yi bitirdin. Hiç görmediğin denizleri artık ezbere biliyorsun." }, info: "Okumak için kütüphanene eklenir." },
  { id: "kitap_mesnevi", cat: "kitap", kind: "book", name: "Mesnevî", price: 150, book: { days: 10, traits: { sabir: 2, zeka: 1.5 }, info: "Mevlânâ'nın Mesnevî'si. Ney'in hikâyesiyle başlar.", done: "Mesnevî'yi bitirdin. \"Dinle neyden…\" diye başlayan satırlar içinde yankılanıyor." }, info: "Okumak için kütüphanene eklenir." },
  // talim ve at
  { id: "yay", cat: "talim", kind: "gear", name: "Usta işi Türk yayı", price: 150, info: "Boynuz ve sinirden kat kat yapılmış. Nişangâh daha az titrer." },
  { id: "oklar", cat: "talim", kind: "gear", name: "Kartal tüylü oklar", price: 60, info: "Rüzgâr okunu daha az savurur." },
  { id: "eyer", cat: "at", kind: "gear", name: "İşlemeli eyer", price: 110, info: "Kırat'la binişlerden daha çok şey öğrenirsin." },
  { id: "kalkan", cat: "talim", kind: "gear", name: "Kalkan talim zırhı", price: 90, info: "Kılıç düellosunda bir darbe fazla dayanırsın (3 yerine 4 can)." },
  { id: "at_turkmen", cat: "at", kind: "gear", name: "Türkmen atı", price: 240, info: "Dayanıklı, çevik bir yol atı. Saray içinde ve avlularda yolların dörtte bir kısa sürer." },
  { id: "at_arap", cat: "at", kind: "gear", name: "Arap atı", price: 420, info: "Hızlı, soylu bir küheylan. Yollar neredeyse yarı sürede biter." },
  { id: "yulaf", cat: "at", kind: "food", name: "Bir çuval yulaf", price: 20, info: "Tımar ederken Kırat'la bağını iki kat güçlendirir. Tek kullanımlık." },
  // yiyecek ve şifa
  { id: "serbet", cat: "sifa", kind: "food", name: "Gül şerbeti", price: 8, use: { mental: -8 }, info: "Serinletir, zihnini toparlar." },
  { id: "helva", cat: "sifa", kind: "food", name: "İrmik helvası", price: 12, use: { mental: -4, physical: -6 }, info: "Tatlı ve doyurucu; bedenini dinlendirir." },
  { id: "macun", cat: "sifa", kind: "food", name: "Mesir macunu", price: 35, use: { health: 8 }, info: "Manisa'nın şifalı macunu. Sağlığına iyi gelir." },
  // hizmetler
  { id: "ulak", cat: "hizmet", kind: "food", name: "Atlı ulak", price: 25, info: "Bir sonraki mektubun menzil atlarıyla gider; cevap 1–2 günde gelir." },
];
export const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
export const BOOK_ITEMS = ITEMS.filter(i => i.kind === "book").map(i => ({ id: i.id, name: i.name, ...i.book }));

// ---------- at: yürüme sürelerini kısaltır
export const travelMul = () => has("at_arap") ? 0.55 : has("at_turkmen") ? 0.75 : 1;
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
export const unique = it => it.kind !== "food" && it.kind !== "gift";

export function buyBlock(it) {
  if (unique(it) && has(it.id)) return "Bu sende zaten var.";
  if (!shopOpen()) return "Çarşı kapalı. Hacı Ömer tezgâhını 08:00'de açar, 18:00'de kapatır.";
  if (akce() < it.price) return "Yeterli akçen yok. " + (it.price - akce()) + " akçe daha gerekiyor.";
  return "";
}
export function buy(id) {
  const it = ITEM[id]; if (!it || buyBlock(it)) return false;
  pay(it.price);
  S.w.inv[id] = count(id) + 1;
  S.w.counters.alisveris = (S.w.counters.alisveris || 0) + 1;
  journal("Saray tüccarı Hacı Ömer'den " + it.name + " aldın (" + it.price + " akçe).", "olay", ["alisveris"]);
  hooks.sound("coin");
  return true;
}
export function take(id) { if (!has(id)) return false; S.w.inv[id] -= 1; return true; }

// ---------- giyim
export function playerLook() {
  const it = ITEM[S && S.p.outfit] || ITEM.kaftan_yesil;
  return { ...it.look, head: "kavuk", plume: S && S.p.plume && has("sorguc") ? "#f4efe4" : null };
}
export function wear(id) {
  const it = ITEM[id];
  if (it.kind === "plume") S.p.plume = !S.p.plume;
  else if (it.kind === "outfit" && (has(id) || it.price === 0)) S.p.outfit = id;
}

// ---------- yiyecek ve şifa
export function useItem(id) {
  const it = ITEM[id]; if (!it || !it.use || !take(id)) return "";
  addFatigue(it.use.mental || 0, it.use.physical || 0);
  if (it.use.health) S.p.health = Math.min(100, S.p.health + it.use.health);
  return it.name + " " + (id === "serbet" ? "içtin." : "yedin.") + " Kendini daha iyi hissediyorsun.";
}

// ---------- hediye
export function giveGift(id, to) {
  const it = ITEM[id]; if (!it || !take(id)) return "";
  const fav = it.fav.includes(to);
  changeRel(to, "sevgi", fav ? 6 : 2); changeRel(to, "guven", fav ? 2 : 1);
  S.w.counters["hediye_" + to] = (S.w.counters["hediye_" + to] || 0) + 1;
  const name = CHAR[to].name;
  const dat = { anne: "Annene", baba: "Babana", hoca: "Hoca Sinan Efendi'ye", ferhad: "Ferhad Ağa'ya", bostanci: "Yusuf Usta'ya" }[to] || name + "'a";
  journal(dat + " " + it.name.toLocaleLowerCase("tr") + " hediye ettin.", "aile", ["hediye"]);
  const R = {
    anne: fav ? "Annen hediyeyi avuçlarında çeviriyor, gözleri doluyor: \"Bunu benim için mi seçtin?\" Alnından öpüyor." : "Annen gülümsüyor: \"Teşekkür ederim, oğlum.\"",
    hoca: fav ? "Hoca Sinan Efendi hediyeyi uzun uzun inceliyor: \"Bu ihtiyar hocayı unutmamışsın. Allah razı olsun.\"" : "Hoca hediyeyi kabul ediyor: \"Zahmet etmişsin, şehzadem.\"",
    ferhad: fav ? "Ferhad Ağa bıçağı güneşe tutuyor, kabzasını sıkıyor: \"Bunu ömrüm boyunca taşırım, şehzadem.\"" : "Ferhad Ağa başıyla teşekkür ediyor.",
    bostanci: fav ? "Yusuf Usta lale soğanlarını görünce çocuk gibi seviniyor: \"Baharda bütün bahçe sizin adınıza açacak!\"" : "Yusuf Usta hediyeyi şaşkınlıkla alıyor: \"Bana mı? Sağ olun, şehzadem.\"",
  };
  return R[to] || (name + " hediyene çok seviniyor.");
}
export const giftsOwned = () => ITEMS.filter(i => i.kind === "gift" && has(i.id));

// ---------- gelir: her sabah harçlık
minuteListeners.push(m => {
  if (m !== 420) return;
  const c = S.w.counters;
  if (c.harclik_gun === dayIndex()) return;
  c.harclik_gun = dayIndex();
  const n = S.w.chapter >= 3 ? 40 : 20;
  earn(n, S.w.chapter >= 3 ? "Padişah oğlu harçlığın geldi:" : "Annenin kethüdası günlük harçlığını getirdi:");
});
