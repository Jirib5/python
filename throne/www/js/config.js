// Oyunun sabit ayarları ve dünya verisi. Denge değişiklikleri yalnızca burada yapılır.
import { _t, isEN } from "./i18n.js";

export const VERSION = "2.5.5";
export const SAVE_KEY = "throne_save_v09";
// Aynı tarayıcıda 0.7/0.8 kaydı varsa 0.9 ondan devam eder.
export const OLD_SAVE_KEYS = ["throne_save_v07_1566"];
// Oyuncunun adı henüz seçilmedi (tasarımda açık konu). Oyun ona şimdilik "şehzadem" diye seslenir.
export const PLAYER_NAME = _t("Şehzade");
// Şehzadenin adı: dönemin kısa bir listesinden seçilir, oyuncu kendisi yazamaz.
export const PRINCE_NAMES = [
  { id: "Korkud", note: _t("II. Bayezid'in âlim ve şair oğlu da bu adı taşırdı.") },
  { id: "Ahmed", note: _t("Peygamberin adlarından; sarayda en sevilen adlardan biri.") },
  { id: "Orhan", note: _t("Osman Gazi'nin oğlu, devletin ikinci beyi bu adı taşırdı.") },
  { id: "Yakub", note: _t("I. Murad'ın oğlu Yakub Çelebi de bu adı taşırdı.") },
];
export const princeName = given => PLAYER_NAME + " " + (given || "Korkud");

// Tüm dakikalar gece yarısından itibaren sayılır (420 = 07:00).
export const C = {
  // 16 Eylül 1566 (o dönemin takvimiyle, Jülyen), pazartesi. Haberin geldiği gece oyunun kurgusudur.
  START_YEAR: 1566, START_MONTH: 9, START_DAY: 16, START_WEEKDAY: 0, START_MIN: 420, START_AGE: 16,

  REAL_SEC_PER_MIN: 1.0,     // ×1 hızda bir oyun dakikası bir gerçek saniye
  SPEND_REAL_SEC: 2.5,       // bir faaliyetin süresi en çok kaç saniyede geçsin
  MIN_SPEND_RATE: 6.0,       // faaliyetlerde en düşük dakika/saniye
  SLEEP_RATE: 240,           // uykuda dakika/saniye (8 saat ≈ 2 sn)

  DAY_REST_LIMIT: 30, REST_OPTIONS: [10, 20, 30],
  DAYTIME_FROM: 300, DAYTIME_UNTIL: 1260,
  BED_FROM: 1200, BED_UNTIL: 300, WAKE: 360, LATE_NIGHT: 1380,

  AWAKE_MENTAL: 0.02, AWAKE_PHYSICAL: 0.015,
  LONG_AWAKE: 1080, EXTRA_FATIGUE: 0.03,
  VERY_LONG_AWAKE: 1440, HEALTH_LOSS: 0.02, EXHAUSTION_LOSS: 0.01,
  SLEEP_RECOVERY: 0.25, SLEEP_HEALTH: 0.01, SLEEP_DEBT_PAYBACK: 3, REST_RECOVERY: 0.5,

  DINNER_REMINDER: 1110, DINNER_START: 1140, DINNER_JOIN_UNTIL: 1170, MOTHER_LEAVES: 1200,
  GARDEN_FROM: 300, GARDEN_UNTIL: 1320,

  AUTOSAVE_MIN: 30, AUTOSAVE_REAL_MS: 5000,
  // Özellik büyüme eğrisi: değer yükseldikçe kazanç azalır. 0 = eğri yok, 1 = normal, 2 = çok yavaş.
  TRAIT_CURVE: 1.9,
  // Aynı faaliyetin gün içindeki tekrarı: 1. sefer tam, 2. yarım, sonrası özellik vermez.
  REPEAT_GAIN: [1, 0.5, 0],
  // Çarşı (Hacı Ömer'in tezgâhı): sabah ezanından sonra açılır, ikindiden sonra kapanır.
  SHOP_FROM: 480, SHOP_UNTIL: 1080,
  NEWS_NIGHT: 1365, NEWS_MORNING: 360,   // 22:45 gizli ulak; ertesi sabah 06:00 babanın gidişi duyulur
};

export const DAY_PARTS = [
  { id: "gece", name: _t("Gece"), from: 0 },
  { id: "sabah", name: _t("Sabah"), from: 300 },
  { id: "ogle", name: _t("Öğle"), from: 660 },
  { id: "ogle", name: isEN ? "Afternoon" : _t("Öğle"), from: 780 },   // İngilizcede 13.00'ten sonra "Noon" denmez; Türkçede ikindiye kadar öğle
  { id: "ikindi", name: _t("İkindi"), from: 930 },
  { id: "aksam", name: _t("Akşam"), from: 1080 },
  { id: "gece", name: _t("Gece"), from: 1260 },
];

export const MONTHS = [_t("Ocak"), _t("Şubat"), _t("Mart"), _t("Nisan"), _t("Mayıs"), _t("Haziran"), _t("Temmuz"), _t("Ağustos"), _t("Eylül"), _t("Ekim"), _t("Kasım"), _t("Aralık")];
export const WEEKDAYS = [_t("Pazartesi"), _t("Salı"), _t("Çarşamba"), _t("Perşembe"), _t("Cuma"), _t("Cumartesi"), _t("Pazar")];
export const WEEKDAYS_SHORT = [_t("Pzt"), _t("Sal"), _t("Çarşamba").slice(0, 3), _t("Per"), _t("Cum"), _t("Cmt"), _t("Paz")];


export const STATE_NAMES = { uyanik: _t("Uyanık"), yolda: _t("Yürüyor"), faaliyette: _t("Bir işle meşgul"), dinleniyor: _t("Dinleniyor"), uyuyor: _t("Uyuyor") };
export const KIND_NAMES = { olay: _t("Olay"), aile: _t("Aile"), beden: _t("Beden"), duyulan: _t("Duyulan bilgi"), gozlem: _t("Gözlem"), dogrulanmis: _t("Doğrulanmış bilgi"), bilgi: _t("Öğrendiğin"), ruya: _t("Rüya"), ogut: _t("Öğüt") };
// Günlükte "Önemli" bölümüne düşen kayıtlar
export const IMPORTANT_KINDS = ["duyulan", "dogrulanmis", "bilgi"];
export const IMPORTANT_TAGS = ["ipucu", "ulak", "baslangic", "taht", "mektup", "hediye", "tahmin", "kitap", "bolum", "sir", "yolda", "haber"];

export const TRAIT_GROUPS = [["zihin", _t("Zihin")], ["beden", _t("Beden")], ["devlet", _t("İnsanlar ve devlet")]];
// does: bu özellik oyunda neyi değiştirir (Özellikler sayfasında gösterilir)
export const TRAITS = [
  { id: "zeka", name: _t("Zekâ"), g: "zihin", start: 15, info: _t("Kavrama, akıl yürütme ve öğrenme gücün. Ders, kitap ve hocanla konuşmalarla gelişir."),
    does: [_t("Ders, kitap ve mektuptan aldığın kazancı artırır (40'ta +%10, 80'de +%30)."), _t("Hocanın zor sorularında doğru cevabı görmeni kolaylaştırır."), _t("Tahta çıkınca divanda hazinenin hesabını daha iyi tutarsın.")] },
  { id: "gozlem", name: _t("Gözlem"), g: "zihin", start: 10, info: _t("Çevrendeki ayrıntıları ve insanların yüzündeki ifadeyi fark etme gücün."),
    does: [_t("Karakterlerin ruh hâlini ve sırlarını daha erken sezersin."), _t("Okçulukta rüzgârın yönünü daha iyi okursun."), _t("Tahtta suikast ve fesat haberlerini önceden duyarsın.")] },
  { id: "sabir", name: _t("Sabır"), g: "zihin", start: 10, info: _t("Uzun ve dikkat isteyen işlere dayanma gücün."),
    does: [_t("Zihinsel yorgunluğun daha yavaş birikir."), _t("Uzun kitapları bitirmen kolaylaşır."), _t("Divanda aceleci kararların bedeli azalır.")] },
  { id: "kuvvet", name: _t("Kuvvet"), g: "beden", start: 8, info: _t("Kol ve beden gücün. Kılıç, ok ve koşu talimiyle gelişir."),
    does: [_t("Kılıç düellosunda rakibin hamlesi yavaşlar: savuşturmak kolaylaşır."), _t("Okun daha düz ve uzağa gider."), _t("Sefere bizzat çıkarsan ordunun gücüne katılır.")] },
  { id: "dayaniklilik", name: _t("Dayanıklılık"), g: "beden", start: 10, info: _t("Yorgunluğa, soğuğa ve uzun yollara dayanma gücün. Koşu, binicilik ve talimle gelişir."),
    does: [_t("Bedensel yorgunluğun daha yavaş birikir (60'ta %25 daha az)."), _t("Hastalıktan daha çabuk iyileşirsin."), _t("Seferde ordunun aylık kaybını azaltır.")] },
  { id: "binicilik", name: _t("Binicilik"), g: "beden", start: 8, info: _t("Ata binme ve atı yönetme becerin. Doğuştan gelmez, çalışarak gelişir."),
    does: [_t("At binişinde daha uzun ve güvenli sürersin."), _t("Avda ve törenlerde itibar kazandırır.")] },
  { id: "cesaret", name: _t("Cesaret"), g: "devlet", start: 10, info: _t("Korkuya rağmen doğru olanı yapabilme gücün. Riskli seçimler, düello ve dürüst cevaplarla gelişir."),
    does: [_t("Kılıç düellosunda rakibin verdiği açık daha uzun sürer."), _t("Büyüklere karşı dik duran cevap seçeneklerini açar (35 ve üstü)."), _t("Tahtta: sefere bizzat çıkarsan askerin morali yükselir; suikast ve kardeş meselesinde sert kararlar alabilirsin.")] },
  { id: "sosyal", name: _t("Sohbet becerisi"), g: "devlet", start: 10, info: _t("İnsanlarla konuşma, onları anlama ve ilişki kurma becerin."),
    does: [_t("Konuşmalarda sevgi ve güven daha hızlı artar."), _t("Hediyeler daha çok etkiler."), _t("Tahtta paşaların sadakatini korumana yardım eder.")] },
  { id: "ikna", name: _t("İkna"), g: "devlet", start: 6, info: _t("Karşındakini sözle kendi yanına çekme becerin: pazarlık, rica, kılıç çekmeden kazanmak."),
    does: [_t("Pazarlıkta, aracılıkta ve tartışmada yeni cevaplar açar."), _t("Taht kavgasında ulemayı, paşaları, hatta ağabeyini sözle çevirmeyi mümkün kılar."), _t("Tahtta: inatçı bir paşayı ya da Şeyhülislamı kızdırmadan razı edersin.")] },
  { id: "siyasi", name: _t("Siyasi bilgi"), g: "devlet", start: 6, info: _t("Devlet işlerini, saray dengelerini ve yönetimi anlama becerin."),
    does: [_t("Saraydaki dengeleri ve taht yarışını daha iyi okursun."), _t("Tahta çıkınca divanda daha çok seçenek görürsün."), _t("Vezirlerin tehlikede olduğunu önceden fark etmeni sağlar.")] },
];
// Eski kayıtlardaki özellikleri yenilerine taşır
export const TRAIT_MIGRATE = { bilgi: "zeka", askeri: "kuvvet" };

// Ruh hâlleri: [adı, yüzden okunan ifade]
export const MOODS = {
  neseli: [_t("Neşeli"), _t("Güler yüzlü")],
  endiseli: [_t("Endişeli"), _t("Kaygılı")],
  dalgin: [_t("Dalgın"), _t("Düşünceli")],
  memnun: [_t("Memnun"), _t("Sakin")],
  sert: [_t("Sert"), _t("Soğuk")],
};

// sch: [başlangıç, bitiş, yer, ne yapıyor, görüşmeye uygun mu]. Günlük düzenler oyunun kurgusudur.
export const CHARS = [
  // Selim 28 Mayıs 1524 doğumlu, 1562 başından beri Kütahya sancakbeyi.
  {
    id: "baba", name: _t("Şehzade Selim"), role: _t("Baban, Kütahya sancakbeyi"), age: 42, historical: true, known: true,
    look: { robe: "#7a1f2b", trim: "#e3c06a", head: "kavuk" }, moods: ["memnun", "dalgin", "neseli"],
    rel: { sevgi: 55, guven: 40, saygi: 50, korku: 25, sadakat: 60, kiskanclik: 0 },
    sch: [
      [0, 360, "baba", _t("Uyuyor"), 0],
      [360, 600, "baba", _t("Sabah işlerinde, defterdarıyla"), 0],
      [600, 780, "baba", _t("Okuma ve yazışmalar"), 0],
      [780, 960, "disari", _t("At üstünde ya da avda"), 0],
      [960, 1050, "bahce", _t("Bahçede, musahipleriyle"), 1],
      [1050, 1140, "baba", _t("Dairesinde"), 0],
      [1140, 1230, "anne", _t("Annenin sofrasında"), 1],
      [1230, 1440, "baba", _t("Kendi meclisinde"), 0],
    ],
    // Haberin geldiği gecenin ardından
    awaySch: [[0, 1440, "yol", _t("Saraydan ayrıldı. Nereye gittiğini bilmiyorsun."), 0]],
    // Haber geldikten sonra (üçüncü bölüm): baban padişah
    sultanSch: [[0, 1440, "istanbul", _t("İstanbul'da, padişah olarak tahtta"), 0]], sultanRole: _t("Baban, padişah"), sultanName: _t("Sultan Selim"),
  },
  // Nurbanu yaklaşık 1525 doğumlu; 1543'te Manisa'da Selim'in haremine girdi.
  {
    id: "anne", name: _t("Nurbanu"), role: _t("Annen"), age: 41, approx: true, historical: true, known: true,
    look: { robe: "#9a2f45", trim: "#f0d79a", head: "hotoz" }, moods: ["neseli", "endiseli", "memnun"],
    rel: { sevgi: 70, guven: 55, saygi: 55, korku: 5, sadakat: 70, kiskanclik: 0 },
    sch: [
      [0, 360, "anne", _t("Uyuyor"), 0],
      [360, 600, "anne", _t("İbadet ve dairesinin işleri"), 1],
      [600, 840, "anne", _t("Mektuplar ve haremin hesapları"), 1],
      [840, 1080, "anne", _t("Dairesinde, ziyaretçileriyle"), 1],
      [1080, 1200, "anne", _t("Akşam sofrası"), 1],
      [1200, 1440, "anne", _t("Dairesine çekildi"), 0],
    ],
  },
  // Murad 4 Temmuz 1546 doğumlu, Manisa sancakbeyi; oğlu Mehmed 26 Mayıs 1566'da doğdu.
  {
    id: "murad", name: _t("Şehzade Murad"), role: _t("Ağabeyin, Manisa sancakbeyi"), age: 20, historical: true, known: true,
    look: { robe: "#2c4f7c", trim: "#e3c06a", head: "kavuk" }, moods: ["memnun", "dalgin"],
    rel: { sevgi: 55, guven: 45, saygi: 50, korku: 5, sadakat: 50, kiskanclik: 20 },
    away: _t("Manisa'da, sancağının başında"),
    sch: [[0, 1440, "manisa", _t("Manisa'da, sancağının başında"), 0]], sultanRole: _t("Ağabeyin, veliaht; Manisa sancakbeyi"),
  },
  // İsmihan 1545 doğumlu; 1562'de Sokollu Mehmed Paşa ile evlendi.
  {
    id: "ismihan", name: _t("İsmihan Sultan"), role: _t("Ablan"), age: 21, historical: true, known: true,
    look: { robe: "#5a3a6a", trim: "#f0d79a", head: "hotoz" }, moods: ["neseli"],
    rel: { sevgi: 65, guven: 55, saygi: 45, korku: 0, sadakat: 55, kiskanclik: 0 },
    away: _t("İstanbul'da, kendi sarayında"),
    sch: [[0, 1440, "istanbul", _t("İstanbul'da, kendi sarayında"), 0]],
  },
  // Sokollu 1565'ten beri sadrazam; 1566'da padişahla birlikte seferde.
  {
    id: "sokollu", name: _t("Sokollu Mehmed Paşa"), role: _t("Enişten, sadrazam"), age: 61, approx: true, historical: true, known: true,
    look: { robe: "#3d5a44", trim: "#e3c06a", head: "kavuk" }, moods: ["memnun"],
    rel: { sevgi: 30, guven: 30, saygi: 60, korku: 20, sadakat: 30, kiskanclik: 0 },
    away: _t("Padişahın yanında, seferde"),
    sch: [[0, 1440, "ordu", _t("Padişahın yanında, seferde"), 0]],
  },
  // Kurgusal kişiler
  {
    id: "hoca", name: _t("Hoca Sinan Efendi"), role: _t("Hocan"), age: 58, historical: false, known: true,
    look: { robe: "#3b3a4a", trim: "#d8cfa8", head: "kavuk" }, moods: ["memnun", "sert", "dalgin"],
    rel: { sevgi: 40, guven: 45, saygi: 60, korku: 20, sadakat: 40, kiskanclik: 0 },
    sch: [
      [0, 450, "disari", _t("Evinde"), 0],
      [450, 720, "ders", _t("Dershanede"), 1],
      [720, 780, "disari", _t("Öğle namazı ve yemek"), 0],
      [780, 930, "ders", _t("Dershanede, öğleden sonra dersi"), 1],
      [930, 1080, "kutuphane", _t("Kütüphanede, kitapların başında"), 1],
      [1080, 1440, "disari", _t("Evinde"), 0],
    ],
  },
  {
    id: "ferhad", name: _t("Ferhad Ağa"), role: _t("Talim hocan"), age: 39, historical: false, known: true,
    look: { robe: "#6e2a1a", trim: "#c9a24a", head: "kavuk" }, moods: ["memnun", "sert", "neseli"],
    rel: { sevgi: 35, guven: 40, saygi: 50, korku: 30, sadakat: 45, kiskanclik: 0 },
    sch: [
      [0, 420, "disari", _t("Kışlada"), 0],
      [420, 720, "talim", _t("Talim meydanında"), 1],
      [720, 840, "disari", _t("Öğle arası"), 0],
      [840, 1050, "talim", _t("Talim meydanında"), 1],
      [1050, 1080, "ahir", _t("Ahırda, atlara bakıyor"), 1],
      [1080, 1440, "disari", _t("Kışlada"), 0],
    ],
  },
  {
    id: "bostanci", name: _t("Bahçıvan Yusuf"), role: _t("Bahçıvan"), age: 52, historical: false, known: false,
    look: { robe: "#6b5a3a", trim: "#c9b48a", head: "takke" }, moods: ["neseli"],
    rel: { sevgi: 30, guven: 25, saygi: 40, korku: 15, sadakat: 10, kiskanclik: 0 },
    sch: [
      [0, 330, "disari", _t("Evinde"), 0],
      [330, 720, "bahce", _t("Bahçede çalışıyor"), 1],
      [720, 780, "bahce", _t("Yemek arası"), 0],
      [780, 1020, "bahce", _t("Bahçede çalışıyor"), 1],
      [1020, 1440, "disari", _t("Evinde"), 0],
    ],
  },
];
export const CHAR = Object.fromEntries(CHARS.map(c => [c.id, c]));
export const FAMILY = ["baba", "anne", "murad", "ismihan", "sokollu"];
// Haritada simge olarak görünen kişiler
export const MAP_PEOPLE = ["baba", "anne", "hoca", "ferhad", "bostanci"];

// ---------- saray haritası: 1000×620 sanal birim; x,y,w,h bina kutusu; door: giriş noktası; node: yürüme ağındaki durak
// Kütahya sancak sarayı üç bölümdür: iç saray (harem: odalar, iç bahçe), selamlık (babanın divanı), dış avlu (birun).
export const PLACES = {
  oda:       { name: _t("Odan"), short: _t("Odan"), x: 60, y: 60, w: 175, h: 108, door: [147, 168], node: "rtl", hours: null, info: _t("Yatağın, yazı masan ve pencereden kale. İç sarayın üst kanadında.") },
  ders:      { name: _t("Dershane"), short: _t("Ders"), x: 235, y: 60, w: 170, h: 108, door: [320, 168], node: "rt", hours: [420, 1080], info: _t("Hoca Sinan Efendi 07:30–12:00 ve 13:00–15:30 arası burada ders verir.") },
  kutuphane: { name: _t("Kütüphane"), short: _t("Kütüphane"), x: 405, y: 60, w: 160, h: 108, door: [485, 168], node: "rtr", hours: [480, 1080], info: _t("Babanın kitapları ve sarayın yazmaları. 08:00'de açılır, 18:00'de kapanır.") },
  anne:      { name: _t("Annenin dairesi"), short: _t("Annen"), x: 60, y: 168, w: 108, h: 132, door: [168, 234], node: "rl", hours: [360, 1200], info: _t("Annen Nurbanu'nun dairesi, iç sarayın sol kanadında. Akşam sofrası 19:00'da burada kurulur.") },
  hamam:     { name: _t("Hamam"), short: _t("Hamam"), x: 60, y: 300, w: 108, h: 104, door: [168, 352], node: "rbl", hours: [360, 1200], info: _t("Kubbeli saray hamamı. Külhan akşam ezanıyla söner. Günde bir kez yorgunluğunu atabilirsin.") },
  bahce:     { name: _t("İç bahçe"), short: _t("Bahçe"), x: 176, y: 176, w: 376, h: 216, door: [365, 285], node: "gc", hours: [300, 1320], info: _t("İç sarayın ortasındaki bahçe: serviler, havuz, nar ağaçları. Etrafı revaklı; bütün odalar buraya açılır. Bahçıvan Yusuf Usta burada çalışır.") },
  baba:      { name: _t("Selamlık"), short: _t("Selamlık"), x: 612, y: 60, w: 330, h: 200, door: [612, 200], node: "sg", hours: [360, 1260], info: _t("Babanın dairesi ve sancağın divanhanesi. İç saraya yan kapıdan, dış avluya revaktan geçilir.") },
  talim:     { name: _t("Talim meydanı"), short: _t("Talim"), x: 612, y: 300, w: 330, h: 125, door: [612, 362], node: "tv", hours: [420, 1080], info: _t("Ok, kılıç ve koşu. Ferhad Ağa'nın meydanı.") },
  mutfak:    { name: _t("Mutfak"), short: _t("Mutfak"), x: 232, y: 472, w: 150, h: 118, door: [307, 472], node: "mk", hours: [300, 1260], info: _t("Sarayın mutfağı: ocaklar, kazanlar, aşçılar. Bütün dedikodu önce buraya ulaşır.") },
  ahir:      { name: _t("Ahır"), short: _t("Ahır"), x: 776, y: 474, w: 160, h: 120, door: [856, 474], node: "ae", hours: [360, 1140], info: _t("Atın Kırat burada.") },
  sifahane:  { name: _t("Şifahane"), short: _t("Şifahane"), x: 64, y: 486, w: 118, h: 84, door: [182, 528], node: "sf", hours: null, info: _t("Gece gündüz açık küçük şifahane, ana kapıya yakın. Hekim Mahmud Efendi'nin odası: raflarda ot kavanozları, sedirlerde hastalar. Seni muayene eder, ilaç verir.") },
  avlu:      { name: _t("Dış avlu ve ana kapı"), short: _t("Avlu"), x: 220, y: 440, w: 720, h: 160, door: [560, 520], node: "out", hours: null, info: _t("Taş döşeli dış avlu: ulaklar, muhafızlar, gelen giden. Ana kapı şehre açılır.") },
};
// Yürüme ağı: duraklar ve aralarındaki yollar. Yürüme süresi bu yollardan hesaplanır, haritadaki yürüyüş de bu yolu izler.
export const WALK_NODES = {
  rt: [365, 176], rtl: [176, 176], rtr: [552, 176], gc: [365, 285], rb: [365, 396], rl: [176, 285], rbl: [176, 396], re: [552, 200], rem: [552, 285],
  saad: [365, 420], as: [365, 455], mk: [307, 455], sfw: [205, 455], sf: [205, 528],
  out: [560, 455], sv: [590, 455], tv: [590, 362], sg: [590, 200], ae: [856, 455],
};
export const WALK_EDGES = [["rt", "gc"], ["rt", "rtl"], ["rtl", "rl"], ["rt", "rtr"], ["rtr", "re"], ["gc", "rb"], ["gc", "rl"], ["rl", "rbl"], ["rbl", "rb"], ["gc", "rem"], ["rem", "re"], ["re", "sg"],
  ["rb", "saad"], ["saad", "as"], ["as", "mk"], ["mk", "sfw"], ["sfw", "sf"], ["as", "out"], ["out", "sv"], ["sv", "tv"], ["tv", "sg"], ["sv", "ae"]];
export const WALK_UNITS_PER_MIN = 85;
// İki yer arasındaki yürüme yolu: kapı → duraklar (en kısa yol) → kapı. Noktaların listesini döndürür.
const _wd = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function walkPath(from, to) {
  const A = PLACES[from] || PLACES.avlu, B = PLACES[to] || PLACES.avlu;
  const dist = { [A.node]: 0 }, prev = {}, todo = new Set(Object.keys(WALK_NODES));
  while (todo.size) {
    let u = null; for (const n of todo) if (dist[n] != null && (u == null || dist[n] < dist[u])) u = n;
    if (u == null || u === B.node) break;
    todo.delete(u);
    for (const [p, q] of WALK_EDGES) {
      const v = p === u ? q : q === u ? p : null; if (!v || !todo.has(v)) continue;
      const d = dist[u] + _wd(WALK_NODES[u], WALK_NODES[v]);
      if (dist[v] == null || d < dist[v]) { dist[v] = d; prev[v] = u; }
    }
  }
  const nodes = []; for (let n = B.node; n != null; n = prev[n]) { nodes.unshift(n); if (n === A.node) break; }
  return [A.door, ...nodes.map(n => WALK_NODES[n]), B.door];
}
export function pathLength(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += _wd(pts[i - 1], pts[i]); return s; }
export const LOCATIONS = Object.fromEntries(Object.entries(PLACES).map(([k, v]) => [k, v.name]));

// ---------- kütüphanedeki kitaplar: days = bitirmek için kaç günlük okuma (günde bir oturum)
export const BOOK_LEVEL = d => d >= 10 ? _t("Çok zor") : d >= 5 ? _t("Zor") : _t("Kolay");
export const BOOKS = [
  { id: "kabusname", name: _t("Kâbusname"), days: 3, traits: { sosyal: 1.5, siyasi: 1 }, info: _t("Keykâvus'un oğluna öğütleri (11. yy); Mercimek Ahmed'in Türkçesi, II. Murad için. Sofra adabından devlet yönetimine."), done: _t("Kâbusname'yi bitirdin. Bir babanın oğluna öğütleri sana tanıdık geldi.") },
  { id: "sehname", name: _t("Şehname"), days: 5, traits: { cesaret: 1.5, zeka: .6 }, info: _t("Firdevsî'nin (öl. 1020) eski İran şahlarını ve Rüstem'i anlatan destanı. Saray nakkaşlarının en sevdiği kitap."), done: _t("Şehname'nin sonuna geldin. Rüstem'in hikâyesi aklından çıkmıyor.") },
  { id: "gulistan", name: _t("Gülistan"), days: 3, traits: { sabir: 1.5, sosyal: 1 }, info: _t("Şirazlı Sadi'nin (1258) hikâyeleri ve hikmetli sözleri. Her şehzade Farsçayı bununla söker."), done: _t("Gülistan'ı bitirdin. Bazı sözlerini ezberledin bile.") },
  { id: "siyer", name: _t("Siyer-i Nebî"), days: 5, traits: { zeka: 2, sabir: .5 }, info: _t("Peygamberin hayatı; Kazerûnî'nin siyerinin Türkçesi. Hocanın en çok önerdiği kitap."), done: _t("Siyer'i bitirdin. Hoca Sinan Efendi bunu duyunca çok sevinecek.") },
  { id: "tarih", name: _t("Aşıkpaşazade Tarihi"), days: 5, traits: { siyasi: 2, zeka: 1 }, info: _t("Tevârîh-i Âl-i Osman: Aşıkpaşazade'nin (1484) hanedan tarihi, Osman Gazi'den Fatih'in oğullarına."), done: _t("Hanedanın tarihini bitirdin. Kardeş kavgalarının sayısı seni düşündürdü.") },
  // Gizli kitap: Hoca Sinan Efendi Kahire yıllarını anlatınca emanet eder.
  { id: "siyasetname", name: _t("Siyasetname"), days: 10, secret: "siyasetname", traits: { siyasi: 3, zeka: 1.5, sabir: .6 }, info: _t("Selçuklu veziri Nizâmülmülk'ün sultanına yazdığı devlet kitabı. Hocanın Kahire'de kendi eliyle istinsah ettiği nüsha."), done: _t("Siyasetname'yi bitirdin. Bir vezirin gözünden devlet: adalet, divan, casuslar, hazine. Hocanın emanetini hakkıyla okudun.") },
];
export const PLAYER_LOOK = { robe: "#2f6b55", trim: "#e3c06a", head: "kavuk" };
