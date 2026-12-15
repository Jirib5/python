// Oyunun sabit ayarları ve dünya verisi. Denge değişiklikleri yalnızca burada yapılır.

export const VERSION = "0.8";
export const SAVE_KEY = "throne_save_v08";

// Tüm dakikalar gece yarısından itibaren sayılır (420 = 07:00).
export const C = {
  // 12 Mayıs 1566 (Jülyen takvimi), Pazar. Sultan Süleyman 1 Mayıs'ta Zigetvar seferine çıktı.
  START_YEAR: 1566, START_MONTH: 5, START_DAY: 12, START_WEEKDAY: 6, START_MIN: 420, START_AGE: 14,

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
  oda: "Odan, Kütahya Sarayı",
  bahce: "Saray bahçesi",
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
  sabirsiz: ["Sabırsız", "Heyecanlı"],
};

// sch: [başlangıç, bitiş, yer, ne yapıyor, görüşmeye uygun mu]
export const CHARS = [
  {
    id: "dede", name: "Sultan Süleyman", role: "Deden, padişah", age: 71, historical: true, known: true,
    look: { robe: "#2f5d3a", trim: "#e3c06a", head: "kavuk" }, moods: ["dalgin"],
    rel: { sevgi: 35, guven: 30, saygi: 70, korku: 45, sadakat: 70 },
    away: "Macaristan seferinde, ordunun başında",
    sch: [[0, 1440, "sefer", "Ordu ile Macaristan yolunda", 0]],
  },
  {
    id: "baba", name: "Şehzade Selim", role: "Baban, Kütahya sancakbeyi", age: 42, historical: true, known: true,
    look: { robe: "#7a1f2b", trim: "#e3c06a", head: "kavuk" }, moods: ["memnun", "dalgin", "neseli"],
    rel: { sevgi: 50, guven: 40, saygi: 55, korku: 25, sadakat: 60 },
    sch: [
      [0, 360, "selamlik", "Uyuyor", 0],
      [360, 420, "selamlik", "Sabah namazı", 0],
      [420, 660, "divan", "Sancak divanında, arzları dinliyor", 0],
      [660, 780, "selamlik", "Öğle yemeği ve dinlenme", 0],
      [780, 1020, "selamlik", "Okuma, şiir ya da musahiplerle sohbet", 0],
      [1020, 1140, "selamlik", "Dairesinde", 0],
      [1140, 1200, "anne_dairesi", "Akşam yemeği", 0],
      [1200, 1440, "selamlik", "Özel saatleri", 0],
    ],
  },
  {
    id: "anne", name: "Nurbanu", role: "Annen", age: 41, historical: true, known: true,
    look: { robe: "#9a2f45", trim: "#f0d79a", head: "hotoz" }, moods: ["neseli", "endiseli", "dalgin", "sert"],
    rel: { sevgi: 72, guven: 60, saygi: 55, korku: 10, sadakat: 70 },
    sch: [
      [0, 360, "anne_dairesi", "Uyuyor", 0],
      [360, 600, "anne_dairesi", "İbadet ve haremin işleri", 1],
      [600, 780, "anne_dairesi", "Mektuplar ve harem hesapları", 0],
      [780, 1020, "harem", "Haremde ziyaretler", 1],
      [1020, 1140, "anne_dairesi", "Dairesinde dinleniyor", 1],
      [1140, 1200, "anne_dairesi", "Akşam sofrası", 1],
      [1200, 1440, "anne_dairesi", "İç odasına çekildi", 0],
    ],
  },
  {
    id: "murad", name: "Şehzade Murad", role: "Ağabeyin, Manisa sancakbeyi", age: 20, historical: true, known: true,
    look: { robe: "#2c4f7c", trim: "#e3c06a", head: "kavuk" }, moods: ["memnun", "dalgin"],
    rel: { sevgi: 55, guven: 45, saygi: 50, korku: 5, sadakat: 50 },
    away: "Manisa'da, kendi sancağında",
    sch: [[0, 1440, "manisa", "Manisa'da sancağını yönetiyor", 0]],
  },
  {
    id: "bostanci", name: "Bostancı Halil", role: "Saray bahçıvanı", age: 46, historical: false, known: false,
    look: { robe: "#6b5a3a", trim: "#c9b48a", head: "takke" }, moods: ["neseli", "memnun"],
    rel: { sevgi: 30, guven: 25, saygi: 40, korku: 15, sadakat: 10 },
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
export const FAMILY = ["baba", "anne", "murad", "dede"];
