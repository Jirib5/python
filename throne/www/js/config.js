// Oyunun sabit ayarları ve dünya verisi. Denge değişiklikleri yalnızca burada yapılır.

export const VERSION = "0.15.0";
export const SAVE_KEY = "throne_save_v09";
// Aynı tarayıcıda 0.7/0.8 kaydı varsa 0.9 ondan devam eder.
export const OLD_SAVE_KEYS = ["throne_save_v07_1566"];
// Oyuncunun adı henüz seçilmedi (tasarımda açık konu). Oyun ona şimdilik "şehzadem" diye seslenir.
export const PLAYER_NAME = "Şehzade";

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
  TRAIT_CURVE: 1.6,
  // Aynı faaliyetin gün içindeki tekrarı: 1. sefer tam, 2. yarım, sonrası özellik vermez.
  REPEAT_GAIN: [1, 0.5, 0],
  // Çarşı (Hacı Ömer'in tezgâhı): sabah ezanından sonra açılır, ikindiden sonra kapanır.
  SHOP_FROM: 480, SHOP_UNTIL: 1080,
  NEWS_NIGHT: 1365, NEWS_MORNING: 360,   // 22:45 gizli ulak; ertesi sabah 06:00 babanın gidişi duyulur
};

export const DAY_PARTS = [
  { id: "gece", name: "Gece", from: 0 },
  { id: "sabah", name: "Sabah", from: 300 },
  { id: "ogle", name: "Öğle", from: 660 },
  { id: "ikindi", name: "İkindi", from: 840 },
  { id: "aksam", name: "Akşam", from: 1080 },
  { id: "gece", name: "Gece", from: 1260 },
];

export const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
export const WEEKDAYS = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];


export const STATE_NAMES = { uyanik: "Uyanık", yolda: "Yürüyor", faaliyette: "Bir işle meşgul", dinleniyor: "Dinleniyor", uyuyor: "Uyuyor" };
export const DINNER_NAMES = { bekliyor: "Henüz başlamadı", katildi: "Bu akşam sofradaydın", kacirildi: "Bu akşamki sofrayı kaçırdın" };
export const KIND_NAMES = { olay: "Olay", aile: "Aile", beden: "Beden", duyulan: "Duyulan bilgi", gozlem: "Gözlem", dogrulanmis: "Doğrulanmış bilgi", bilgi: "Öğrendiğin", ruya: "Rüya", ogut: "Öğüt" };
// Günlükte "Önemli" bölümüne düşen kayıtlar
export const IMPORTANT_KINDS = ["duyulan", "dogrulanmis", "bilgi"];
export const IMPORTANT_TAGS = ["ipucu", "ulak", "baslangic", "taht", "mektup", "hediye", "tahmin", "kitap", "bolum", "sir", "yolda", "haber"];

export const TRAIT_GROUPS = [["zihin", "Zihin"], ["beden", "Beden"], ["devlet", "İnsanlar ve devlet"]];
// does: bu özellik oyunda neyi değiştirir (Özellikler sayfasında gösterilir)
export const TRAITS = [
  { id: "zeka", name: "Zekâ", g: "zihin", start: 15, info: "Kavrama, akıl yürütme ve öğrenme gücün. Ders, kitap ve hocanla konuşmalarla gelişir.",
    does: ["Ders, kitap ve mektuptan aldığın kazancı artırır (40'ta +%10, 80'de +%30).", "Hocanın zor sorularında doğru cevabı görmeni kolaylaştırır.", "Tahta çıkınca divanda hazinenin hesabını daha iyi tutarsın."] },
  { id: "gozlem", name: "Gözlem", g: "zihin", start: 10, info: "Çevrendeki ayrıntıları ve insanların yüzündeki ifadeyi fark etme gücün.",
    does: ["Karakterlerin ruh hâlini ve sırlarını daha erken sezersin.", "Okçulukta rüzgârın yönünü daha iyi okursun.", "Tahtta suikast ve fesat haberlerini önceden duyarsın."] },
  { id: "sabir", name: "Sabır", g: "zihin", start: 10, info: "Uzun ve dikkat isteyen işlere dayanma gücün.",
    does: ["Zihinsel yorgunluğun daha yavaş birikir.", "Uzun kitapları bitirmen kolaylaşır.", "Divanda aceleci kararların bedeli azalır."] },
  { id: "kuvvet", name: "Kuvvet", g: "beden", start: 8, info: "Kol ve beden gücün. Kılıç, ok ve güreş talimiyle gelişir.",
    does: ["Kılıç düellosunda ok daha yavaş kayar: vurmak kolaylaşır.", "Okun daha düz ve uzağa gider.", "Sefere bizzat çıkarsan ordunun gücüne katılır."] },
  { id: "dayaniklilik", name: "Dayanıklılık", g: "beden", start: 10, info: "Yorgunluğa, soğuğa ve uzun yollara dayanma gücün. Koşu, binicilik ve talimle gelişir.",
    does: ["Bedensel yorgunluğun daha yavaş birikir (60'ta %25 daha az).", "Hastalıktan daha çabuk iyileşirsin.", "Seferde ordunun aylık kaybını azaltır."] },
  { id: "binicilik", name: "Binicilik", g: "beden", start: 8, info: "Ata binme ve atı yönetme becerin. Doğuştan gelmez, çalışarak gelişir.",
    does: ["At binişinde daha uzun ve güvenli sürersin.", "Avda ve törenlerde itibar kazandırır."] },
  { id: "cesaret", name: "Cesaret", g: "devlet", start: 10, info: "Korkuya rağmen doğru olanı yapabilme gücün. Riskli seçimler, düello ve dürüst cevaplarla gelişir.",
    does: ["Kılıç düellosunda kritik bölge genişler (her 10 puan için biraz daha).", "Büyüklere karşı dik duran cevap seçeneklerini açar (35 ve üstü).", "Tahtta: sefere bizzat çıkarsan askerin morali yükselir; suikast ve kardeş meselesinde sert kararlar alabilirsin."] },
  { id: "sosyal", name: "Sosyal beceri", g: "devlet", start: 10, info: "İnsanlarla konuşma, onları anlama ve ilişki kurma becerin.",
    does: ["Konuşmalarda sevgi ve güven daha hızlı artar.", "Hediyeler daha çok etkiler.", "Tahtta paşaların sadakatini korumana yardım eder."] },
  { id: "siyasi", name: "Siyasî bilgi", g: "devlet", start: 6, info: "Devlet işlerini, saray dengelerini ve yönetimi anlama becerin.",
    does: ["Saraydaki dengeleri ve taht yarışını daha iyi okursun.", "Tahta çıkınca divanda daha çok seçenek görürsün.", "Vezirlerin tehlikede olduğunu önceden fark etmeni sağlar."] },
];
// Eski kayıtlardaki özellikleri yenilerine taşır
export const TRAIT_MIGRATE = { bilgi: "zeka", askeri: "kuvvet" };

// Ruh hâlleri: [adı, yüzden okunan ifade]
export const MOODS = {
  neseli: ["Neşeli", "Güler yüzlü"],
  endiseli: ["Endişeli", "Kaygılı"],
  dalgin: ["Dalgın", "Düşünceli"],
  memnun: ["Memnun", "Sakin"],
  sert: ["Sert", "Soğuk"],
};

// sch: [başlangıç, bitiş, yer, ne yapıyor, görüşmeye uygun mu]. Günlük düzenler oyunun kurgusudur.
export const CHARS = [
  // Selim 28 Mayıs 1524 doğumlu, 1562 başından beri Kütahya sancakbeyi.
  {
    id: "baba", name: "Şehzade Selim", role: "Baban, Kütahya sancakbeyi", age: 42, historical: true, known: true,
    look: { robe: "#7a1f2b", trim: "#e3c06a", head: "kavuk" }, moods: ["memnun", "dalgin", "neseli"],
    rel: { sevgi: 55, guven: 40, saygi: 50, korku: 25, sadakat: 60, kiskanclik: 0 },
    sch: [
      [0, 360, "baba", "Uyuyor", 0],
      [360, 600, "baba", "Sancağın divanında, beylerle", 0],
      [600, 780, "baba", "Okuma ve yazışmalar", 0],
      [780, 960, "disari", "At üstünde ya da avda", 0],
      [960, 1050, "bahce", "Bahçede, musahipleriyle", 1],
      [1050, 1140, "baba", "Dairesinde", 0],
      [1140, 1230, "anne", "Annenin sofrasında", 1],
      [1230, 1440, "baba", "Kendi meclisinde", 0],
    ],
    // Haberin geldiği gecenin ardından
    awaySch: [[0, 1440, "yol", "Saraydan ayrıldı. Nereye gittiğini bilmiyorsun.", 0]],
    // Haber geldikten sonra (üçüncü bölüm): baban padişah
    sultanSch: [[0, 1440, "istanbul", "İstanbul'da, padişah olarak tahtta", 0]], sultanRole: "Baban, padişah", sultanName: "Sultan Selim",
  },
  // Nurbanu yaklaşık 1525 doğumlu; 1543'te Manisa'da Selim'in haremine girdi.
  {
    id: "anne", name: "Nurbanu", role: "Annen", age: 41, approx: true, historical: true, known: true,
    look: { robe: "#9a2f45", trim: "#f0d79a", head: "hotoz" }, moods: ["neseli", "endiseli", "memnun"],
    rel: { sevgi: 70, guven: 55, saygi: 55, korku: 5, sadakat: 70, kiskanclik: 0 },
    sch: [
      [0, 360, "anne", "Uyuyor", 0],
      [360, 600, "anne", "İbadet ve dairesinin işleri", 1],
      [600, 840, "anne", "Mektuplar ve haremin hesapları", 1],
      [840, 1080, "anne", "Dairesinde, ziyaretçileriyle", 1],
      [1080, 1200, "anne", "Akşam sofrası", 1],
      [1200, 1440, "anne", "Dairesine çekildi", 0],
    ],
  },
  // Murad 4 Temmuz 1546 doğumlu, Manisa sancakbeyi; oğlu Mehmed 26 Mayıs 1566'da doğdu.
  {
    id: "murad", name: "Şehzade Murad", role: "Ağabeyin, Manisa sancakbeyi", age: 20, historical: true, known: true,
    look: { robe: "#2c4f7c", trim: "#e3c06a", head: "kavuk" }, moods: ["memnun", "dalgin"],
    rel: { sevgi: 55, guven: 45, saygi: 50, korku: 5, sadakat: 50, kiskanclik: 20 },
    away: "Manisa'da, sancağının başında",
    sch: [[0, 1440, "manisa", "Manisa'da, sancağının başında", 0]], sultanRole: "Ağabeyin, veliaht; Manisa sancakbeyi",
  },
  // İsmihan 1545 doğumlu; 1562'de Sokollu Mehmed Paşa ile evlendi.
  {
    id: "ismihan", name: "İsmihan Sultan", role: "Ablan", age: 21, historical: true, known: true,
    look: { robe: "#5a3a6a", trim: "#f0d79a", head: "hotoz" }, moods: ["neseli"],
    rel: { sevgi: 65, guven: 55, saygi: 45, korku: 0, sadakat: 55, kiskanclik: 0 },
    away: "İstanbul'da, kendi sarayında",
    sch: [[0, 1440, "istanbul", "İstanbul'da, kendi sarayında", 0]],
  },
  // Sokollu 1565'ten beri sadrazam; 1566'da padişahla birlikte seferde.
  {
    id: "sokollu", name: "Sokollu Mehmed Paşa", role: "Enişten, sadrazam", age: 61, approx: true, historical: true, known: true,
    look: { robe: "#3d5a44", trim: "#e3c06a", head: "kavuk" }, moods: ["memnun"],
    rel: { sevgi: 30, guven: 30, saygi: 60, korku: 20, sadakat: 30, kiskanclik: 0 },
    away: "Padişahın yanında, seferde",
    sch: [[0, 1440, "ordu", "Padişahın yanında, seferde", 0]],
  },
  // Kurgusal kişiler
  {
    id: "hoca", name: "Hoca Sinan Efendi", role: "Hocan", age: 58, historical: false, known: true,
    look: { robe: "#3b3a4a", trim: "#d8cfa8", head: "kavuk" }, moods: ["memnun", "sert", "dalgin"],
    rel: { sevgi: 40, guven: 45, saygi: 60, korku: 20, sadakat: 40, kiskanclik: 0 },
    sch: [
      [0, 450, "disari", "Evinde", 0],
      [450, 720, "ders", "Ders odasında", 1],
      [720, 780, "disari", "Öğle namazı ve yemek", 0],
      [780, 1020, "kutuphane", "Kütüphanede, kitapların başında", 1],
      [1020, 1440, "disari", "Evinde", 0],
    ],
  },
  {
    id: "ferhad", name: "Ferhad Ağa", role: "Talim hocan", age: 39, historical: false, known: true,
    look: { robe: "#6e2a1a", trim: "#c9a24a", head: "kavuk" }, moods: ["memnun", "sert", "neseli"],
    rel: { sevgi: 35, guven: 40, saygi: 50, korku: 30, sadakat: 45, kiskanclik: 0 },
    sch: [
      [0, 420, "disari", "Kışlada", 0],
      [420, 720, "talim", "Talim meydanında", 1],
      [720, 840, "disari", "Öğle arası", 0],
      [840, 1050, "talim", "Talim meydanında", 1],
      [1050, 1080, "ahir", "Ahırda, atlara bakıyor", 1],
      [1080, 1440, "disari", "Kışlada", 0],
    ],
  },
  {
    id: "bostanci", name: "Bahçıvan Yusuf", role: "Bahçıvan", age: 52, historical: false, known: false,
    look: { robe: "#6b5a3a", trim: "#c9b48a", head: "takke" }, moods: ["neseli"],
    rel: { sevgi: 30, guven: 25, saygi: 40, korku: 15, sadakat: 10, kiskanclik: 0 },
    sch: [
      [0, 330, "disari", "Evinde", 0],
      [330, 720, "bahce", "Bahçede çalışıyor", 1],
      [720, 780, "bahce", "Yemek arası", 0],
      [780, 1020, "bahce", "Bahçede çalışıyor", 1],
      [1020, 1440, "disari", "Evinde", 0],
    ],
  },
];
export const CHAR = Object.fromEntries(CHARS.map(c => [c.id, c]));
export const FAMILY = ["baba", "anne", "murad", "ismihan", "sokollu"];
// Haritada simge olarak görünen kişiler
export const MAP_PEOPLE = ["baba", "anne", "hoca", "ferhad", "bostanci"];

// ---------- saray haritası: 1000×620 sanal birim; x,y,w,h bina kutusu; door: giriş noktası
export const PLACES = {
  oda:       { name: "Odan", short: "Odan", x: 80, y: 70, w: 160, h: 110, door: [160, 180], hours: null, info: "Yatağın, yazı masan ve pencereden kale." },
  anne:      { name: "Annenin dairesi", short: "Annen", x: 80, y: 205, w: 170, h: 125, door: [250, 268], hours: [360, 1200], info: "Annen Nurbanu'nun dairesi. Akşam sofrası 19:00'da burada kurulur." },
  hamam:     { name: "Hamam", short: "Hamam", x: 80, y: 360, w: 170, h: 120, door: [250, 420], hours: [360, 1200], info: "Kubbeli saray hamamı. Külhan akşam ezanıyla söner. Günde bir kez yorgunluğunu atabilirsin." },
  ders:      { name: "Ders odası", short: "Ders", x: 320, y: 70, w: 170, h: 115, door: [405, 185], hours: [420, 1080], info: "Hoca Sinan Efendi sabahları burada ders verir." },
  kutuphane: { name: "Kütüphane", short: "Kütüphane", x: 515, y: 70, w: 160, h: 115, door: [595, 185], hours: [480, 1080], info: "Babanın kitapları ve sarayın yazmaları. 08:00'de açılır, 18:00'de kapanır." },
  bahce:     { name: "Saray bahçesi", short: "Bahçe", x: 320, y: 225, w: 355, h: 205, door: [497, 430], hours: [300, 1320], info: "Serviler, havuz, nar ağaçları. Bahçıvan Yusuf Usta burada çalışır." },
  baba:      { name: "Selamlık", short: "Selamlık", x: 715, y: 70, w: 205, h: 160, door: [715, 190], hours: [360, 1260], info: "Babanın dairesi ve sancağın divanı." },
  talim:     { name: "Talim meydanı", short: "Talim", x: 715, y: 265, w: 205, h: 170, door: [715, 350], hours: [420, 1080], info: "Ok, kılıç ve güreş. Ferhad Ağa'nın meydanı." },
  ahir:      { name: "Ahır", short: "Ahır", x: 715, y: 465, w: 205, h: 95, door: [715, 512], hours: [360, 1140], info: "Atın Kırat burada." },
  sifahane:  { name: "Şifahane", short: "Şifahane", x: 80, y: 505, w: 170, h: 90, door: [250, 550], hours: [420, 1200], info: "Hekim Mahmud Efendi'nin odası: raflarda ot kavanozları, sedirlerde hastalar. Seni muayene eder, ilaç verir." },
  avlu:      { name: "Avlu ve kapı", short: "Avlu", x: 380, y: 465, w: 240, h: 100, door: [500, 465], hours: null, info: "Gelen gidenin, ulakların ve muhafızların yeri." },
};
export const WALK_UNITS_PER_MIN = 70;
export const LOCATIONS = Object.fromEntries(Object.entries(PLACES).map(([k, v]) => [k, v.name]));

// ---------- kütüphanedeki kitaplar: days = bitirmek için kaç günlük okuma (günde bir oturum)
export const BOOK_LEVEL = d => d >= 10 ? "Çok zor" : d >= 5 ? "Zor" : "Kolay";
export const BOOKS = [
  { id: "kabusname", name: "Kâbusnâme", days: 3, traits: { sosyal: 1.5, siyasi: 1 }, info: "Keykâvus'un oğluna öğütleri (11. yy); Mercimek Ahmed'in Türkçesi, II. Murad için. Sofra adabından devlet yönetimine.", done: "Kâbusnâme'yi bitirdin. Bir babanın oğluna öğütleri sana tanıdık geldi." },
  { id: "sehname", name: "Şehnâme", days: 5, traits: { cesaret: 1.5, zeka: .6 }, info: "Firdevsî'nin (öl. 1020) eski İran şahlarını ve Rüstem'i anlatan destanı. Saray nakkaşlarının en sevdiği kitap.", done: "Şehnâme'nin sonuna geldin. Rüstem'in hikâyesi aklından çıkmıyor." },
  { id: "gulistan", name: "Gülistan", days: 3, traits: { sabir: 1.5, sosyal: 1 }, info: "Şirazlı Sâdî'nin (1258) hikâyeleri ve hikmetli sözleri. Her şehzade Farsçayı bununla söker.", done: "Gülistan'ı bitirdin. Bazı sözlerini ezberledin bile." },
  { id: "siyer", name: "Siyer-i Nebî", days: 5, traits: { zeka: 2, sabir: .5 }, info: "Peygamberin hayatı; Kazerûnî'nin siyerinin Türkçesi. Hocanın en çok önerdiği kitap.", done: "Siyer'i bitirdin. Hoca Sinan Efendi bunu duyunca çok sevinecek." },
  { id: "tarih", name: "Âşıkpaşazâde Tarihi", days: 5, traits: { siyasi: 2, zeka: 1 }, info: "Tevârîh-i Âl-i Osman: Âşıkpaşazâde'nin (1484) hanedan tarihi, Osman Gazi'den Fatih'in oğullarına.", done: "Hanedanın tarihini bitirdin. Kardeş kavgalarının sayısı seni düşündürdü." },
  // Gizli kitap: Hoca Sinan Efendi Kahire yıllarını anlatınca emanet eder.
  { id: "siyasetname", name: "Siyasetnâme", days: 10, secret: "siyasetname", traits: { siyasi: 3, zeka: 1.5, sabir: .6 }, info: "Selçuklu veziri Nizâmülmülk'ün sultanına yazdığı devlet kitabı. Hocanın Kahire'de kendi eliyle istinsah ettiği nüsha.", done: "Siyasetnâme'yi bitirdin. Bir vezirin gözünden devlet: adalet, divan, casuslar, hazine. Hocanın emanetini hakkıyla okudun." },
];
export const PLAYER_LOOK = { robe: "#2f6b55", trim: "#e3c06a", head: "kavuk" };
