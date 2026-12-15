// Oyunun sabit ayarları ve dünya verisi. Denge değişiklikleri yalnızca burada yapılır.

export const VERSION = "0.8";
// 0.7'nin 1566 hikâyesiyle aynı anahtar: eski kayıtlar 0.8'de kaldığı yerden açılır.
export const SAVE_KEY = "throne_save_v07_1566";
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

export const LOCATIONS = {
  oda: "Odan, Kütahya sarayı",
  bahce: "Kütahya sarayının bahçesi",
  yemek: "Annenin dairesi, akşam sofrası",
};

export const STATE_NAMES = { uyanik: "Uyanık", faaliyette: "Bir işle meşgul", dinleniyor: "Dinleniyor", uyuyor: "Uyuyor" };
export const DINNER_NAMES = { bekliyor: "Henüz başlamadı", katildi: "Bu akşam sofradaydın", kacirildi: "Bu akşamki sofrayı kaçırdın" };
export const KIND_NAMES = { olay: "Olay", aile: "Aile", beden: "Beden", duyulan: "Duyulan bilgi", gozlem: "Gözlem", dogrulanmis: "Doğrulanmış bilgi" };

export const TRAITS = [
  { id: "bilgi", name: "Bilgi", start: 15, info: "Derslerle, kitaplarla ve araştırmayla öğrendiklerin." },
  { id: "binicilik", name: "Binicilik", start: 8, info: "Ata binme ve atı yönetme becerin. Doğuştan gelmez, çalışarak gelişir." },
  { id: "askeri", name: "Askerî talim", start: 8, info: "Kılıç, ok ve bedenî eğitimle gelişen askerî becerin." },
  { id: "gozlem", name: "Gözlem", start: 10, info: "Çevrendeki ayrıntıları ve insanların davranışlarını fark etme gücün." },
  { id: "sosyal", name: "Sosyal beceri", start: 10, info: "İnsanlarla konuşma, onları anlama ve ilişki kurma becerin." },
  { id: "cesaret", name: "Cesaret", start: 10, info: "Zor kararlar ve riskli durumlar karşısındaki tavrın." },
  { id: "merak", name: "Merak", start: 12, info: "Yeni yerleri, bilgileri ve soruları keşfetme isteğin." },
  { id: "sabir", name: "Sabır", start: 10, info: "Uzun ve dikkat isteyen işlere dayanma gücün." },
  { id: "siyasi", name: "Siyasî bilgi", start: 6, info: "Devlet işlerini, saray dengelerini ve yönetimi anlama becerin." },
];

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
      [0, 360, "baba_dairesi", "Uyuyor", 0],
      [360, 600, "divanhane", "Sancağın divanında, beylerle", 0],
      [600, 780, "baba_dairesi", "Okuma ve yazışmalar", 0],
      [780, 960, "av", "At üstünde ya da avda", 0],
      [960, 1050, "bahce", "Bahçede, musahipleriyle", 1],
      [1050, 1140, "baba_dairesi", "Dairesinde", 0],
      [1140, 1230, "anne_dairesi", "Annenin sofrasında", 1],
      [1230, 1440, "baba_dairesi", "Kendi meclisinde", 0],
    ],
    // Haberin geldiği gecenin ardından
    awaySch: [[0, 1440, "yol", "Saraydan ayrıldı. Nereye gittiğini bilmiyorsun.", 0]],
  },
  // Nurbanu yaklaşık 1525 doğumlu; 1543'te Manisa'da Selim'in haremine girdi.
  {
    id: "anne", name: "Nurbanu", role: "Annen", age: 41, approx: true, historical: true, known: true,
    look: { robe: "#9a2f45", trim: "#f0d79a", head: "hotoz" }, moods: ["neseli", "endiseli", "memnun"],
    rel: { sevgi: 70, guven: 55, saygi: 55, korku: 5, sadakat: 70, kiskanclik: 0 },
    sch: [
      [0, 360, "anne_dairesi", "Uyuyor", 0],
      [360, 600, "anne_dairesi", "İbadet ve dairesinin işleri", 1],
      [600, 840, "anne_dairesi", "Mektuplar ve haremin hesapları", 1],
      [840, 1080, "anne_dairesi", "Dairesinde, ziyaretçileriyle", 1],
      [1080, 1200, "anne_dairesi", "Akşam sofrası", 1],
      [1200, 1440, "anne_dairesi", "Dairesine çekildi", 0],
    ],
  },
  // Murad 4 Temmuz 1546 doğumlu, Manisa sancakbeyi; oğlu Mehmed 26 Mayıs 1566'da doğdu.
  {
    id: "murad", name: "Şehzade Murad", role: "Ağabeyin, Manisa sancakbeyi", age: 20, historical: true, known: true,
    look: { robe: "#2c4f7c", trim: "#e3c06a", head: "kavuk" }, moods: ["memnun", "dalgin"],
    rel: { sevgi: 55, guven: 45, saygi: 50, korku: 5, sadakat: 50, kiskanclik: 20 },
    away: "Manisa'da, sancağının başında",
    sch: [[0, 1440, "manisa", "Manisa'da, sancağının başında", 0]],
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
  {
    id: "bostanci", name: "Bahçıvan Yusuf", role: "Bahçıvan", age: 52, historical: false, known: false,
    look: { robe: "#6b5a3a", trim: "#c9b48a", head: "takke" }, moods: ["neseli"],
    rel: { sevgi: 30, guven: 25, saygi: 40, korku: 15, sadakat: 10, kiskanclik: 0 },
    sch: [
      [0, 330, "ev", "Evinde", 0],
      [330, 720, "bahce", "Bahçede çalışıyor", 1],
      [720, 780, "bahce", "Yemek arası", 0],
      [780, 1020, "bahce", "Bahçede çalışıyor", 1],
      [1020, 1440, "ev", "Evinde", 0],
    ],
  },
];
export const CHAR = Object.fromEntries(CHARS.map(c => [c.id, c]));
export const FAMILY = ["baba", "anne", "murad", "ismihan", "sokollu"];
export const PLAYER_LOOK = { robe: "#2f6b55", trim: "#e3c06a", head: "kavuk" };
