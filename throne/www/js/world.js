// Cihan: 1566 dünyası — devletler, şehirler, kıyılar, deniz yolları ve tarihî olaylar.
// Harita izdüşümü: boylam -14…66, enlem 8…61.5 → 1600 × 1391 sanal birim.
import { _t } from "./i18n.js";
export const WW = 1600, WH = 1391;
export const LON0 = -14, LAT0 = 61.5, KX = 20, KY = 26;
export const P = (lon, lat) => [(lon - LON0) * KX, (LAT0 - lat) * KY];

// ------------------------------------------------------------ devletler
// cult: ordunun görünüşü (osm, saf, eu, rus, tatar, fas)
export const COUNTRIES = {
  osm: { name: _t("Osmanlı Devleti"), short: _t("Osmanlı"), col: "#b3312c", cult: "osm", cap: "istanbul", title: _t("Padişah"), ruler: [_t("II. Selim"), 1524], play: 1, diff: _t("Kolay"),
    blurb: _t("Üç kıtaya yayılmış bir cihan devleti. Kanuni Sultan Süleyman Zigetvar önlerinde vefat etti; tahtta oğlu II. Selim var. Devletin dümeni Sadrazam Sokullu Mehmed Paşa'nın elinde. Akdeniz'de Venedik ve İspanya, doğuda Safeviler, kuzeyde Habsburglar ve Moskova seni bekliyor.") ,
    dates: [_t("1568 Edirne Antlaşması (Habsburg)"), _t("1569 Astrahan seferi ve Don-Volga kanalı"), _t("1570–71 Kıbrıs'ın fethi"), _t("1571 İnebahtı deniz savaşı"), _t("1574 Tunus'un fethi"), _t("1578 Safevi seferi"), _t("1593 Uzun Savaş")] },
  saf: { name: _t("Safevi Devleti"), short: _t("Safevi"), col: "#3f8a4a", cult: "saf", cap: "kazvin", title: _t("Şah"), ruler: [_t("I. Tahmasb"), 1514], play: 1, diff: _t("Orta"),
    blurb: _t("Kazvin'den hükmeden Şah Tahmasb uzun saltanatının son yıllarında. Amasya Barışı (1555) Osmanlı sınırını şimdilik sakin tutuyor; doğuda Özbekler, güneyde Portekizliler Hürmüz'de."),
    dates: [_t("1576 Tahmasb'ın ölümü"), _t("1578 Osmanlı–Safevi savaşı"), _t("1587 Şah Abbas tahta çıkar"), _t("1590 Ferhad Paşa Antlaşması")] },
  hab: { name: _t("Habsburg Monarşisi"), short: _t("Habsburg"), col: "#d9b84a", cult: "eu", cap: "viyana", title: _t("İmparator"), ruler: [_t("II. Maximilian"), 1527], play: 1, diff: _t("Orta"),
    blurb: _t("Viyana'dan Kutsal Roma İmparatoru II. Maximilian, Macar sınırında Osmanlı ile savaşta. Zigetvar düştü; Eğri, Kanije ve Yanıkkale sınırın kilidi."),
    dates: [_t("1568 Edirne Antlaşması"), _t("1576 II. Rudolf"), _t("1593 Uzun Savaş"), _t("1596 Haçova")] },
  isp: { name: _t("İspanya Krallığı"), short: _t("İspanya"), col: "#e07a2e", cult: "eu", cap: "madrid", title: _t("Kral"), ruler: [_t("II. Felipe"), 1527], play: 1, diff: _t("Kolay"),
    blurb: _t("Üzerinde güneş batmayan imparatorluk: İspanya, Napoli, Sicilya, Milano ve Felemenk. II. Felipe Akdeniz'de Osmanlı'ya, kuzeyde Protestanlara karşı."),
    dates: [_t("1568 Felemenk isyanı"), _t("1568 Alpujarras isyanı"), _t("1571 Kutsal İttifak ve İnebahtı"), _t("1580 Portekiz'in ilhakı"), _t("1588 Büyük Armada")] },
  ven: { name: _t("Venedik Cumhuriyeti"), short: _t("Venedik"), col: "#2f8fa0", cult: "eu", cap: "venedik", title: _t("Doj"), ruler: [_t("Girolamo Priuli"), 1486], play: 1, diff: _t("Zor"),
    blurb: _t("Doğu Akdeniz'in tüccar cumhuriyeti. Kıbrıs, Girit ve Korfu Venedik'in; ama İstanbul'un gözü Kıbrıs'ta."),
    dates: [_t("1570 Kıbrıs savaşı"), _t("1571 İnebahtı"), _t("1573 Osmanlı ile barış")] },
  fra: { name: _t("Fransa Krallığı"), short: _t("Fransa"), col: "#3c55a8", cult: "eu", cap: "paris", title: _t("Kral"), ruler: [_t("IX. Charles"), 1550], play: 1, diff: _t("Orta"),
    blurb: _t("Genç kral IX. Charles ve annesi Catherine de Médicis. Ülke Katolik–Huguenot din savaşlarıyla sarsılıyor; Osmanlı ile eski bir dostluk var."),
    dates: [_t("1572 Saint-Barthélemy katliamı"), _t("1574 III. Henri"), _t("1589 IV. Henri"), _t("1598 Nantes Fermanı")] },
  leh: { name: _t("Lehistan-Litvanya"), short: _t("Lehistan"), col: "#c45c86", cult: "eu", cap: "krakov", title: _t("Kral"), ruler: [_t("II. Zygmunt August"), 1520], play: 1, diff: _t("Orta"),
    blurb: _t("Jagelloların son kralı II. Zygmunt August. Livonya için Moskova ile savaş sürüyor; Lehistan ve Litvanya birleşmenin eşiğinde."),
    dates: [_t("1569 Lublin Birliği"), _t("1572 Jagelloların sonu"), _t("1576 Stefan Batory"), _t("1582 Moskova ile barış")] },
  mos: { name: _t("Moskova Çarlığı"), short: _t("Moskova"), col: "#7b5fa8", cult: "rus", cap: "moskova", title: _t("Çar"), ruler: [_t("IV. İvan"), 1530], play: 1, diff: _t("Orta"),
    blurb: _t("Korkunç İvan Kazan ve Astrahan'ı aldı, şimdi Livonya'da savaşıyor. Opriçnina ülkeyi kana buluyor; güneyde Kırım Hanı tehdit."),
    dates: [_t("1569 Osmanlı Astrahan seferi"), _t("1571 Kırım hanı Moskova'yı yakar"), _t("1572 Molodi"), _t("1584 İvan'ın ölümü")] },
  por: { name: _t("Portekiz Krallığı"), short: _t("Portekiz"), col: "#9ab83a", cult: "eu", cap: "lizbon", title: _t("Kral"), ruler: [_t("I. Sebastião"), 1554], play: 1, diff: _t("Zor"),
    blurb: _t("Çocuk kral Sebastião. Hint yolunun efendisi: Hürmüz, Maskat, Bahreyn ve Fas kıyısındaki kaleler Portekiz'in."),
    dates: [_t("1578 Kasr-ı Kebir felaketi"), _t("1580 İspanya'ya katılış")] },
  ing: { name: _t("İngiltere Krallığı"), short: _t("İngiltere"), col: "#e8e0cc", cult: "eu", cap: "londra", title: _t("Kraliçe"), ruler: [_t("I. Elizabeth"), 1533], play: 1, diff: _t("Orta"),
    blurb: _t("Kraliçe Elizabeth Protestan bir adayı yönetiyor. Denizcileri İspanya'nın hazine filolarına göz dikmiş."),
    dates: [_t("1570 Papa'nın aforozu"), _t("1580 Osmanlı ile ticaret ahdi"), _t("1588 Armada'nın yenilgisi")] },
  kir: { name: _t("Kırım Hanlığı"), short: _t("Kırım"), col: "#c78a4a", cult: "tatar", cap: "bahcesaray", title: _t("Han"), ruler: [_t("I. Devlet Giray"), 1512], play: 1, diff: _t("Zor"),
    blurb: _t("Osmanlı'ya bağlı Giray hanları. Bozkırın atlıları Moskova ve Lehistan üzerine akın eder."),
    dates: [_t("1569 Astrahan seferi"), _t("1571 Moskova'nın yakılması"), _t("1572 Molodi")] },
  fas: { name: _t("Fas Sultanlığı (Sadi)"), short: _t("Fas"), col: "#a66a3a", cult: "fas", cap: "merakes", title: _t("Sultan"), ruler: [_t("Abdullah el-Galib"), 1517], play: 1, diff: _t("Zor"),
    blurb: _t("Merakeş'teki Sadi sultanları; kıyıda Portekiz kaleleri, doğuda Osmanlı Cezayir'i."),
    dates: [_t("1578 Vadi's-Seyl (Kasr-ı Kebir) zaferi"), _t("1578 Ahmed el-Mansur")] },
  pap: { name: _t("Papalık"), short: _t("Papalık"), col: "#d8cfe8", cult: "eu", cap: "roma", title: _t("Papa"), ruler: [_t("V. Pius"), 1504], play: 1, diff: _t("Zor"),
    blurb: _t("Roma'da yeni Papa V. Pius. Katolik dünyasını Osmanlı'ya karşı bir Kutsal İttifak'ta toplamak istiyor."),
    dates: [_t("1571 Kutsal İttifak"), _t("1572 XIII. Gregorius"), _t("1582 Gregoryen takvim")] },
  isv: { name: _t("İsveç Krallığı"), short: _t("İsveç"), col: "#4a7fd0", cult: "eu", cap: "stokholm", title: _t("Kral"), ruler: [_t("XIV. Erik"), 1533], play: 1, diff: _t("Zor"),
    blurb: _t("Danimarka ile Kuzey Yedi Yıl Savaşı sürüyor. Reval İsveç'in elinde; Baltık'a hâkim olmak istiyor."),
    dates: [_t("1568 III. Johan"), _t("1570 Stettin Barışı")] },
  dan: { name: _t("Danimarka-Norveç"), short: _t("Danimarka"), col: "#c96e6e", cult: "eu", cap: "kopenhag", title: _t("Kral"), ruler: [_t("II. Frederik"), 1534], play: 1, diff: _t("Zor"),
    blurb: _t("Sund boğazının bekçisi; geçen her gemiden vergi alır. İsveç ile savaşta."),
    dates: [_t("1570 Stettin Barışı"), _t("1588 IV. Christian")] },
  ozb: { name: _t("Buhara Hanlığı"), short: _t("Özbek"), col: "#8aa06a", cult: "tatar", cap: "buhara", title: _t("Han"), ruler: [_t("II. Abdullah Han"), 1533], play: 0 },
  alm: { name: _t("Alman Prenslikleri"), short: _t("Alman"), col: "#9a9488", cult: "eu", cap: "munih", title: _t("Prens"), ruler: [_t("Prensler"), 1530], play: 0 },
  ita: { name: _t("İtalyan Devletleri"), short: _t("İtalya"), col: "#b8a46a", cult: "eu", cap: "floransa", title: _t("Dük"), ruler: [_t("I. Cosimo"), 1519], play: 0 },
  isk: { name: _t("İskoçya Krallığı"), short: _t("İskoçya"), col: "#6a7a9a", cult: "eu", cap: "edinburg", title: _t("Kraliçe"), ruler: [_t("Mary Stuart"), 1542], play: 0 },
  reb: { name: _t("Asiler"), short: _t("Asiler"), col: "#6e675c", cult: "reb", cap: "", title: _t("Elebaşı"), ruler: [_t("İsyancılar"), 1530], play: 0 },
  fel: { name: _t("Felemenk Birleşik Eyaletleri"), short: _t("Felemenk"), col: "#f0a63c", cult: "eu", cap: "amsterdam", title: _t("Stadhouder"), ruler: [_t("Oranjeli Willem"), 1533], play: 0 },
};
export const CID = Object.keys(COUNTRIES);

// ------------------------------------------------------------ şehirler (eyaletler)
// [id, ad, boylam, enlem, sahip, gelir (bin altın/ay), kale (0-3), limanlar]
const PR = [
  // Osmanlı
  ["istanbul", _t("İstanbul"), 28.97, 41.01, "osm", 30, 3, _t("ak kara")], ["edirne", _t("Edirne"), 26.56, 41.68, "osm", 10, 1], ["selanik", _t("Selanik"), 22.94, 40.64, "osm", 9, 1, "ak"],
  ["atina", _t("Atina"), 23.73, 37.98, "osm", 5, 1, "ak"], ["mora", _t("Mora"), 22.1, 37.1, "osm", 6, 2, "ak"], ["avlonya", _t("Avlonya"), 19.49, 40.47, "osm", 4, 1, "ak"],
  ["yanya", _t("Yanya"), 20.85, 39.67, "osm", 4, 1], ["bosna", _t("Bosna"), 18.41, 43.86, "osm", 6, 2], ["hersek", _t("Hersek"), 17.8, 43.34, "osm", 3, 1],
  ["belgrad", _t("Belgrad"), 20.46, 44.82, "osm", 8, 3], ["sofya", _t("Sofya"), 23.32, 42.7, "osm", 6, 1], ["nigbolu", _t("Niğbolu"), 24.9, 43.7, "osm", 4, 1],
  ["varna", _t("Varna"), 27.91, 43.21, "osm", 5, 1, "kara"], ["budin", _t("Budin"), 19.04, 47.5, "osm", 9, 3], ["temesvar", _t("Temeşvar"), 21.23, 45.75, "osm", 6, 2],
  ["zigetvar", _t("Zigetvar"), 17.8, 46.05, "osm", 3, 2], ["eflak", _t("Eflak"), 26.1, 44.43, "osm", 8, 0], ["bogdan", _t("Boğdan"), 27.6, 47.16, "osm", 7, 1],
  ["erdel", _t("Erdel"), 23.58, 46.07, "osm", 7, 2], ["ozi", _t("Özi"), 31.54, 46.62, "osm", 3, 2, "kara"], ["kefe", _t("Kefe"), 35.38, 45.03, "osm", 6, 2, "kara"],
  ["azak", _t("Azak"), 39.4, 47.1, "osm", 3, 2, "kara"], ["bursa", _t("Bursa"), 29.06, 40.19, "osm", 10, 1], ["izmir", _t("İzmir"), 27.14, 38.42, "osm", 7, 1, "ak"],
  ["ankara", _t("Ankara"), 32.85, 39.93, "osm", 6, 1], ["sinop", _t("Sinop"), 35.15, 42.02, "osm", 4, 1, "kara"], ["konya", _t("Konya"), 32.49, 37.87, "osm", 6, 1],
  ["antalya", _t("Antalya"), 30.7, 36.9, "osm", 4, 1, "ak"], ["adana", _t("Adana"), 35.32, 37.0, "osm", 5, 1, "ak"], ["sivas", _t("Sivas"), 37.02, 39.75, "osm", 5, 1],
  ["trabzon", _t("Trabzon"), 39.72, 41.0, "osm", 5, 2, "kara"], ["erzurum", _t("Erzurum"), 41.27, 39.9, "osm", 5, 2], ["diyarbekir", _t("Diyarbekir"), 40.23, 37.91, "osm", 7, 2],
  ["van", _t("Van"), 43.38, 38.5, "osm", 4, 2], ["halep", _t("Halep"), 37.16, 36.2, "osm", 12, 2], ["trablussam", _t("Trablusşam"), 35.84, 34.43, "osm", 6, 1, "ak"],
  ["sam", _t("Şam"), 36.29, 33.51, "osm", 12, 2], ["kudus", _t("Kudüs"), 35.21, 31.77, "osm", 4, 1], ["musul", _t("Musul"), 43.13, 36.34, "osm", 5, 1],
  ["bagdat", _t("Bağdat"), 44.36, 33.31, "osm", 10, 2], ["basra", _t("Basra"), 47.78, 30.5, "osm", 5, 1, "hint"], ["lahsa", _t("Lahsa"), 49.6, 25.4, "osm", 3, 1, "hint"],
  ["iskenderiye", _t("İskenderiye"), 29.92, 31.2, "osm", 10, 2, "ak"], ["kahire", _t("Kahire"), 31.24, 30.04, "osm", 28, 2], ["said", _t("Said"), 32.6, 25.7, "osm", 8, 0],
  ["suveys", _t("Süveyş"), 32.55, 29.97, "osm", 2, 1, "kizil"], ["mekke", _t("Mekke"), 39.83, 21.42, "osm", 4, 0, "kizil"], ["yemen", _t("Yemen"), 44.2, 15.35, "osm", 4, 1],
  ["aden", _t("Aden"), 45.03, 12.8, "osm", 3, 2, _t("kizil hint")], ["habes", _t("Habeş"), 39.45, 15.6, "osm", 2, 1, "kizil"], ["trablusgarp", _t("Trablusgarp"), 13.19, 32.89, "osm", 4, 2, "ak"],
  ["cezayir", _t("Cezayir"), 3.06, 36.75, "osm", 7, 2, "ak"], ["tilimsan", _t("Tilimsan"), -1.31, 34.88, "osm", 3, 1], ["rodos", _t("Rodos"), 28.0, 36.2, "osm", 3, 3, "ak"],
  // Kırım
  ["bahcesaray", _t("Bahçesaray"), 33.86, 44.75, "kir", 5, 1, "kara"], ["orkapi", _t("Orkapı"), 33.7, 46.15, "kir", 2, 2], ["kuban", _t("Kuban"), 38.98, 45.04, "kir", 3, 0, "kara"],
  // Safevi
  ["kazvin", _t("Kazvin"), 50.0, 36.27, "saf", 12, 2], ["tebriz", _t("Tebriz"), 46.29, 38.08, "saf", 12, 2], ["revan", _t("Revan"), 44.51, 40.18, "saf", 5, 2],
  ["tiflis", _t("Tiflis"), 44.79, 41.72, "saf", 4, 1], ["sirvan", _t("Şirvan"), 48.64, 40.63, "saf", 6, 1, "hazar"], ["gilan", _t("Gilan"), 49.58, 37.28, "saf", 6, 0, "hazar"],
  ["mazenderan", _t("Mazenderan"), 52.6, 36.5, "saf", 5, 0, "hazar"], ["hemedan", _t("Hemedan"), 48.5, 34.8, "saf", 6, 1], ["isfahan", _t("İsfahan"), 51.67, 32.65, "saf", 12, 1],
  ["siraz", _t("Şiraz"), 52.53, 29.59, "saf", 8, 1], ["huzistan", _t("Huzistan"), 48.67, 31.32, "saf", 4, 0], ["yezd", _t("Yezd"), 54.37, 31.9, "saf", 4, 0],
  ["kirman", _t("Kirman"), 57.08, 30.28, "saf", 5, 1], ["meshed", _t("Meşhed"), 59.6, 36.3, "saf", 6, 1], ["herat", _t("Herat"), 62.2, 34.35, "saf", 8, 2],
  ["kandahar", _t("Kandahar"), 65.7, 31.6, "saf", 4, 2], ["lar", _t("Lar"), 54.3, 27.7, "saf", 3, 0],
  // Özbek
  ["buhara", _t("Buhara"), 64.42, 39.77, "ozb", 8, 2], ["merv", _t("Merv"), 61.83, 37.6, "ozb", 4, 1], ["hive", _t("Hive"), 60.36, 41.38, "ozb", 4, 1],
  // Habsburg
  ["viyana", _t("Viyana"), 16.37, 48.21, "hab", 14, 3], ["prag", _t("Prag"), 14.42, 50.08, "hab", 12, 1], ["pozsony", _t("Pozsony"), 17.1, 48.6, "hab", 6, 2],
  ["graz", _t("Graz"), 15.44, 47.07, "hab", 6, 2], ["zagreb", _t("Zagreb"), 15.98, 45.81, "hab", 4, 2], ["kassa", _t("Kassa"), 21.26, 48.72, "hab", 5, 2],
  ["egri", _t("Eğri"), 20.38, 47.9, "hab", 4, 3], ["tirol", _t("Tirol"), 11.4, 47.27, "hab", 6, 1], ["silezya", _t("Silezya"), 17.04, 51.11, "hab", 7, 1],
  ["yanikkale", _t("Yanıkkale"), 17.64, 47.69, "hab", 3, 3], ["kanije", _t("Kanije"), 16.99, 46.46, "hab", 2, 2],
  // Alman
  ["munih", _t("Münih"), 11.58, 48.14, "alm", 8, 1], ["saksonya", _t("Saksonya"), 13.74, 51.05, "alm", 8, 1], ["koln", _t("Köln"), 6.96, 50.94, "alm", 8, 1],
  ["hamburg", _t("Hamburg"), 9.99, 53.55, "alm", 8, 1, "okyanus"], ["lubeck", _t("Lübeck"), 10.69, 53.87, "alm", 6, 1, "baltik"], ["frankfurt", _t("Frankfurt"), 8.68, 50.11, "alm", 7, 1],
  ["berlin", _t("Brandenburg"), 13.4, 52.52, "alm", 5, 1], ["stutgart", _t("Württemberg"), 9.18, 48.78, "alm", 5, 1],
  // İtalya
  ["floransa", _t("Floransa"), 11.26, 43.77, "ita", 8, 1], ["cenova", _t("Ceneviz"), 8.93, 44.41, "ita", 9, 2, "ak"], ["torino", _t("Savoya"), 7.69, 45.07, "ita", 5, 1],
  // Papalık
  ["roma", _t("Roma"), 12.5, 41.9, "pap", 8, 2, "ak"], ["bolonya", _t("Bolonya"), 11.34, 44.49, "pap", 5, 1], ["ankona", _t("Ankona"), 13.52, 43.62, "pap", 4, 1, "ak"],
  // Venedik
  ["venedik", _t("Venedik"), 12.33, 45.44, "ven", 16, 3, "ak"], ["verona", _t("Verona"), 10.99, 45.44, "ven", 7, 1], ["brescia", _t("Brescia"), 10.21, 45.54, "ven", 5, 1],
  ["zara", _t("Zara"), 15.23, 44.12, "ven", 3, 2, "ak"], ["korfu", _t("Korfu"), 19.85, 39.62, "ven", 3, 3, "ak"], ["girit", _t("Girit"), 24.9, 35.3, "ven", 6, 3, "ak"],
  ["kibris", _t("Kıbrıs"), 33.36, 35.12, "ven", 8, 2, "ak"],
  // İspanya
  ["madrid", _t("Madrid"), -3.7, 40.42, "isp", 14, 1], ["sevilla", _t("Sevilla"), -5.98, 37.39, "isp", 16, 1, "okyanus"], ["girnata", _t("Gırnata"), -3.6, 37.18, "isp", 7, 2],
  ["valensiya", _t("Valensiya"), -0.38, 39.47, "isp", 8, 1, "ak"], ["barselona", _t("Barselona"), 2.17, 41.39, "isp", 9, 2, "ak"], ["saragosa", _t("Saragosa"), -0.88, 41.65, "isp", 6, 1],
  ["burgos", _t("Kastilya"), -3.7, 42.34, "isp", 6, 1], ["bilbao", _t("Bilbao"), -2.93, 43.26, "isp", 5, 1, "okyanus"], ["galicya", _t("Galiçya"), -8.4, 43.0, "isp", 4, 1, "okyanus"],
  ["napoli", _t("Napoli"), 14.27, 40.85, "isp", 14, 2, "ak"], ["puglia", _t("Puglia"), 16.87, 41.12, "isp", 5, 1, "ak"], ["kalabriya", _t("Kalabriya"), 16.25, 39.3, "isp", 4, 1, "ak"],
  ["sicilya", _t("Sicilya"), 13.9, 37.6, "isp", 10, 2, "ak"], ["sardinya", _t("Sardinya"), 9.0, 40.0, "isp", 4, 2, "ak"], ["milano", _t("Milano"), 9.19, 45.46, "isp", 14, 3],
  ["mayorka", _t("Mayorka"), 2.95, 39.6, "isp", 3, 1, "ak"], ["oran", _t("Vahran"), -0.64, 35.7, "isp", 2, 3, "ak"], ["tunus", _t("Tunus"), 10.18, 36.8, "isp", 5, 2, "ak"],
  ["malta", _t("Malta"), 14.45, 35.9, "isp", 2, 3, "ak"], ["anvers", _t("Anvers"), 4.4, 51.22, "isp", 16, 2, "okyanus"], ["amsterdam", _t("Amsterdam"), 4.9, 52.37, "isp", 12, 1, "okyanus"],
  ["bruksel", _t("Brüksel"), 4.35, 50.6, "isp", 10, 1], ["franskonte", _t("Franş-Konte"), 6.02, 47.24, "isp", 4, 1],
  // Portekiz
  ["lizbon", _t("Lizbon"), -9.14, 38.72, "por", 14, 2, "okyanus"], ["porto", _t("Porto"), -8.61, 41.15, "por", 5, 1, "okyanus"], ["algarve", _t("Algarve"), -7.93, 37.2, "por", 3, 1, "okyanus"],
  ["tanca", _t("Tanca"), -5.8, 35.77, "por", 2, 2, "okyanus"], ["seuta", _t("Septe"), -5.32, 35.89, "por", 2, 2, "ak"], ["mazagan", _t("Mazagan"), -8.5, 33.26, "por", 2, 2, "okyanus"],
  ["hurmuz", _t("Hürmüz"), 56.45, 27.1, "por", 6, 2, "hint"], ["maskat", _t("Maskat"), 58.59, 23.61, "por", 2, 2, "hint"], ["bahreyn", _t("Bahreyn"), 50.58, 26.22, "por", 2, 1, "hint"],
  // Fas
  ["merakes", _t("Merakeş"), -7.99, 31.63, "fas", 8, 2], ["fes", _t("Fes"), -5.0, 34.03, "fas", 9, 2], ["sus", _t("Sus"), -9.6, 30.42, "fas", 3, 1, "okyanus"],
  ["sale", _t("Sale"), -6.8, 34.04, "fas", 3, 1, "okyanus"], ["tafilalt", _t("Tafilalt"), -4.4, 31.3, "fas", 2, 0],
  // Fransa
  ["paris", _t("Paris"), 2.35, 48.86, "fra", 18, 2], ["lyon", _t("Lyon"), 4.83, 45.76, "fra", 9, 1], ["marsilya", _t("Marsilya"), 5.37, 43.3, "fra", 8, 2, "ak"],
  ["bordo", _t("Bordo"), -0.58, 44.84, "fra", 8, 1, "okyanus"], ["rouen", _t("Rouen"), 1.1, 49.44, "fra", 8, 1, "okyanus"], ["nantes", _t("Nantes"), -1.55, 47.22, "fra", 6, 1, "okyanus"],
  ["tuluz", _t("Tuluz"), 1.44, 43.6, "fra", 7, 1], ["kale", _t("Calais"), 1.86, 50.95, "fra", 3, 2, "okyanus"], ["dijon", _t("Burgonya"), 5.04, 47.32, "fra", 6, 1],
  ["metz", _t("Metz"), 6.18, 49.12, "fra", 4, 3], ["orleans", "Orléans", 1.9, 47.9, "fra", 6, 1], ["brest", _t("Brötanya"), -3.6, 48.2, "fra", 5, 1, "okyanus"],
  ["limoges", _t("Limoges"), 1.26, 45.83, "fra", 4, 0],
  // İngiltere ve İskoçya
  ["londra", _t("Londra"), -0.13, 51.51, "ing", 16, 2, "okyanus"], ["york", _t("York"), -1.08, 53.96, "ing", 5, 1, "okyanus"], ["bristol", _t("Bristol"), -2.59, 51.45, "ing", 5, 1, "okyanus"],
  ["plymouth", _t("Plymouth"), -4.14, 50.37, "ing", 3, 1, "okyanus"], ["norwich", _t("Norwich"), 1.3, 52.63, "ing", 4, 0, "okyanus"], ["dublin", _t("Dublin"), -6.26, 53.35, "ing", 3, 1, "okyanus"],
  ["galler", _t("Galler"), -3.8, 52.3, "ing", 2, 0], ["kork", _t("Munster"), -8.47, 52.2, "ing", 2, 0, "okyanus"],
  ["edinburg", _t("Edinburg"), -3.19, 55.95, "isk", 5, 2, "okyanus"], ["aberdin", _t("Aberdin"), -2.6, 57.15, "isk", 2, 0, "okyanus"], ["glasgow", _t("Glasgow"), -4.25, 55.86, "isk", 2, 0],
  // İskandinavya
  ["kopenhag", _t("Kopenhag"), 12.0, 55.5, "dan", 10, 2, _t("baltik okyanus")], ["bergen", _t("Bergen"), 5.9, 60.39, "dan", 4, 1, "okyanus"], ["oslo", _t("Oslo"), 10.75, 59.91, "dan", 3, 1, "okyanus"],
  ["jutland", _t("Jutland"), 9.5, 56.15, "dan", 5, 1, "okyanus"], ["skane", "Skåne", 13.5, 55.8, "dan", 4, 1, "baltik"],
  ["stokholm", _t("Stokholm"), 18.07, 59.33, "isv", 8, 2, "baltik"], ["kalmar", _t("Kalmar"), 16.0, 56.9, "isv", 3, 2, "baltik"], ["goteborg", "Älvsborg", 12.3, 57.9, "isv", 2, 2, "okyanus"],
  ["abo", _t("Turku"), 22.6, 60.6, "isv", 3, 1, "baltik"], ["reval", _t("Reval"), 24.75, 59.2, "isv", 4, 2, "baltik"], ["vasteras", _t("Svealand"), 15.5, 59.6, "isv", 4, 0],
  // Lehistan-Litvanya
  ["krakov", _t("Krakov"), 19.94, 50.06, "leh", 10, 2], ["varsova", _t("Varşova"), 21.01, 52.23, "leh", 7, 1], ["vilnius", _t("Vilnius"), 25.28, 54.69, "leh", 7, 1],
  ["lviv", _t("Lviv"), 24.03, 49.84, "leh", 6, 2], ["kiev", _t("Kiev"), 30.52, 50.45, "leh", 5, 1], ["danzig", _t("Danzig"), 18.65, 54.2, "leh", 12, 2, "baltik"],
  ["riga", _t("Riga"), 24.1, 56.95, "leh", 7, 2, "baltik"], ["konigsberg", _t("Königsberg"), 20.9, 54.6, "leh", 6, 2, "baltik"], ["poznan", _t("Poznan"), 16.93, 52.41, "leh", 6, 1],
  ["minsk", _t("Minsk"), 27.56, 53.9, "leh", 4, 1], ["kamanice", _t("Kamaniçe"), 26.58, 48.68, "leh", 3, 3], ["lutsk", _t("Volhinya"), 25.33, 50.75, "leh", 4, 1],
  ["bratslav", _t("Bratslav"), 28.9, 48.9, "leh", 2, 1],
  // Moskova
  ["moskova", _t("Moskova"), 37.62, 55.75, "mos", 16, 2], ["novgorod", _t("Novgorod"), 31.27, 58.52, "mos", 8, 2], ["pskov", _t("Pskov"), 28.33, 57.82, "mos", 6, 3],
  ["polotsk", _t("Polotsk"), 28.8, 55.49, "mos", 3, 2], ["smolensk", _t("Smolensk"), 32.05, 54.78, "mos", 5, 3], ["kazan", _t("Kazan"), 49.12, 55.79, "mos", 6, 2],
  ["astrahan", _t("Astrahan"), 48.03, 46.6, "mos", 4, 2, "hazar"], ["narva", _t("Narva"), 28.19, 59.2, "mos", 3, 2, "baltik"], ["nijni", _t("Nijni Novgorod"), 44.0, 56.33, "mos", 5, 1],
  ["ryazan", _t("Ryazan"), 39.74, 54.63, "mos", 5, 1], ["tula", _t("Tula"), 37.62, 54.0, "mos", 4, 2], ["vologda", _t("Vologda"), 39.9, 59.22, "mos", 4, 0],
  ["yaroslavl", _t("Yaroslavl"), 39.87, 57.63, "mos", 5, 0], ["tver", _t("Tver"), 35.9, 56.86, "mos", 4, 0], ["kursk", _t("Kursk"), 36.19, 51.73, "mos", 2, 1],
  ["cernigov", _t("Çernigov"), 31.3, 51.5, "mos", 3, 1], ["dorpat", _t("Dorpat"), 26.72, 58.38, "mos", 3, 2], ["samara", _t("Volga Bozkırı"), 46.5, 52.5, "mos", 1, 0],
];
export const PROV = {};
export const PIDS = [];
for (const [id, name, lon, lat, owner, inc, fort, ports] of PR) {
  const [x, y] = P(lon, lat);
  PROV[id] = { id, name, x, y, owner, inc, fort, ports: ports ? ports.split(" ") : [], cap: COUNTRIES[owner].cap === id };
  PIDS.push(id);
}

// ------------------------------------------------------------ kıyılar (kaba çizgilerle)
// Büyük kara parçası: Avrupa + Asya + Afrika; içteki denizler delik olarak çizilir.
const MAIN = [
  [-5.6, 36.0], [-6.3, 36.5], [-7.4, 37.2], [-8.9, 37.0], [-8.8, 38.7], [-9.4, 39.4], [-8.7, 41.2], [-8.9, 42.5], [-9.3, 43.0], [-8.0, 43.7], [-5.8, 43.6], [-3.8, 43.45], [-1.8, 43.4],
  [-1.2, 44.7], [-1.2, 46.0], [-2.2, 47.1], [-4.5, 47.9], [-4.7, 48.5], [-3.0, 48.8], [-1.6, 48.7], [-1.6, 49.7], [-1.0, 49.4], [0.2, 49.5], [1.6, 50.2], [1.6, 50.9],
  [3.2, 51.3], [4.2, 51.9], [4.7, 52.9], [5.5, 53.4], [7.0, 53.6], [8.6, 53.9], [8.6, 55.5], [8.1, 56.6], [9.9, 57.6], [10.5, 57.0], [10.9, 56.4], [10.4, 55.5], [10.0, 54.6],
  [11.0, 54.0], [12.5, 54.4], [14.2, 53.9], [16.0, 54.3], [18.5, 54.8], [19.6, 54.4], [21.1, 55.2], [21.0, 56.5], [21.6, 57.4], [22.6, 57.7], [23.6, 57.0], [24.2, 57.2],
  [24.4, 58.3], [23.5, 59.0], [24.8, 59.5], [28.0, 59.5], [30.2, 59.9], [29.0, 60.2], [26.5, 60.4], [22.9, 59.9], [21.4, 60.8], [21.5, 61.9], [21.3, 63.5],
  [17.3, 63.5], [17.4, 61.0], [18.6, 60.2], [18.9, 59.4], [16.7, 58.3], [16.5, 57.2], [16.0, 56.2], [14.5, 56.1], [12.9, 55.4], [12.6, 56.2], [11.9, 57.7], [11.2, 58.9],
  [10.5, 59.2], [9.6, 59.0], [8.0, 58.1], [6.0, 58.3], [5.6, 59.0], [5.0, 60.4], [5.0, 61.6], [5.3, 63.5],
  [5.3, 66], [70, 66], [70, 25.3],
  [61.6, 25.2], [57.3, 25.8], [56.3, 27.1], [54.5, 26.7], [51.4, 27.9], [50.2, 29.9], [48.0, 30.0], [47.9, 29.3], [49.6, 26.9], [50.2, 25.7], [51.6, 25.9], [51.0, 24.6],
  [54.3, 24.3], [56.2, 26.1], [56.4, 24.8], [58.6, 23.6], [59.8, 22.5], [57.8, 19.0], [55.0, 17.0], [52.2, 15.6], [48.7, 14.0], [45.0, 12.8], [43.5, 12.7],
  [42.8, 14.8], [42.6, 16.5], [40.9, 19.5], [39.2, 21.5], [38.0, 24.1], [36.6, 26.0], [35.1, 28.1], [34.9, 29.5], [34.3, 28.0], [32.6, 29.9],
  [33.6, 27.2], [34.9, 24.6], [35.8, 22.7], [37.2, 21.0], [37.3, 19.1], [38.6, 18.0], [39.5, 15.6], [41.2, 13.9], [43.3, 11.9], [44.0, 10.4], [51.2, 11.8], [51.0, 10.4], [50.0, 8.0],
  [50, 4], [-20, 4], [-13.2, 8.5], [-15.0, 11.0], [-16.7, 12.5], [-17.5, 14.7], [-16.5, 16.5], [-16.0, 19.0], [-17.0, 21.0], [-16.0, 23.7], [-14.5, 26.0], [-13.0, 27.6],
  [-11.5, 28.3], [-9.8, 29.5], [-9.6, 30.4], [-9.8, 31.5], [-8.6, 33.2], [-7.6, 33.6], [-6.8, 34.0], [-6.1, 35.5], [-5.9, 35.8],
];
// Akdeniz + Karadeniz + Azak (tek bir iç deniz)
const MED = [
  [-5.4, 36.15], [-4.4, 36.7], [-2.1, 36.7], [-0.9, 37.6], [-0.5, 38.3], [0.2, 38.8], [-0.3, 39.5], [0.9, 40.8], [2.2, 41.4], [3.2, 41.9], [3.1, 42.8], [3.9, 43.5], [4.8, 43.4],
  [5.4, 43.3], [6.6, 43.1], [7.3, 43.7], [8.9, 44.4], [9.8, 44.1], [10.3, 43.5], [11.1, 42.4], [12.3, 41.7], [13.6, 41.2], [14.3, 40.8], [15.0, 40.2], [15.7, 40.0], [16.0, 38.9],
  [15.6, 38.0], [16.1, 37.9], [16.6, 38.4], [17.1, 39.0], [16.5, 39.7], [17.0, 40.5], [18.0, 40.1], [18.5, 40.15], [17.9, 40.6], [16.8, 41.1], [15.9, 41.6], [14.7, 42.1],
  [13.6, 43.5], [12.3, 44.5], [12.3, 45.4], [13.0, 45.7], [13.8, 45.6], [13.6, 45.1], [14.3, 45.3], [15.2, 44.2], [16.4, 43.5], [18.1, 42.6], [18.7, 42.4], [19.4, 41.9],
  [19.5, 41.3], [19.4, 40.4], [20.0, 39.6], [20.7, 38.8], [21.1, 38.3], [21.8, 38.4], [21.3, 37.7], [21.6, 37.0], [22.4, 36.4], [23.1, 36.4], [22.8, 37.5], [24.0, 37.65],
  [23.9, 38.6], [22.9, 39.3], [22.6, 40.4], [23.7, 40.2], [24.4, 40.9], [25.9, 40.8], [26.6, 40.3], [27.5, 40.97], [28.95, 41.05], [29.0, 41.25],
  [28.0, 41.9], [27.6, 42.5], [27.9, 43.2], [28.6, 44.2], [29.6, 45.0], [30.7, 46.5], [31.6, 46.6], [32.6, 46.1], [33.6, 46.1], [33.0, 45.4], [33.5, 44.6], [34.4, 44.5],
  [35.4, 45.0], [36.4, 45.0], [36.6, 45.4], [35.5, 45.4], [34.9, 45.9], [35.4, 46.3], [36.8, 46.7], [38.2, 47.1], [39.2, 47.2], [38.3, 46.6], [37.8, 46.0], [37.6, 45.3],
  [36.9, 45.0], [37.3, 44.7], [38.0, 44.6], [39.7, 43.6], [41.6, 41.6], [41.0, 41.1], [39.7, 41.0], [37.9, 40.9], [36.3, 41.3], [35.1, 42.0], [33.0, 41.9], [31.0, 41.2],
  [29.15, 41.25], [29.05, 41.0], [29.9, 40.7], [29.0, 40.4], [27.9, 40.4], [26.7, 40.1], [26.2, 39.4], [26.7, 39.0], [26.8, 38.4], [26.3, 38.3], [27.2, 37.9], [27.4, 37.0],
  [28.2, 36.7], [29.1, 36.6], [30.5, 36.2], [30.7, 36.9], [32.0, 36.5], [33.9, 36.2], [34.6, 36.8], [35.9, 36.8], [35.9, 35.5], [35.8, 34.4], [35.5, 33.9], [35.1, 32.8],
  [34.5, 31.5], [32.3, 31.3], [31.0, 31.6], [29.9, 31.2], [27.2, 31.3], [25.2, 31.6], [23.9, 32.1], [22.6, 32.8], [21.0, 32.9], [20.1, 32.2], [19.6, 30.4], [18.0, 30.8],
  [15.6, 31.6], [15.1, 32.4], [13.2, 32.9], [11.1, 33.2], [10.0, 34.2], [11.1, 35.2], [10.6, 35.8], [11.0, 36.9], [10.2, 36.8], [9.9, 37.3], [8.7, 36.95], [7.7, 36.9],
  [6.6, 37.0], [5.1, 36.75], [3.1, 36.8], [1.3, 36.5], [-0.6, 35.7], [-1.9, 35.1], [-3.0, 35.3], [-4.4, 35.2], [-5.3, 35.9],
];
const CASPIAN = [[49.0, 46.7], [51.0, 47.0], [53.0, 46.9], [53.5, 45.2], [50.3, 44.5], [52.0, 42.5], [53.0, 40.0], [53.9, 37.3], [51.6, 36.8], [49.5, 37.5], [48.9, 38.4],
  [49.3, 39.4], [49.9, 40.4], [48.3, 42.0], [47.5, 43.0], [47.0, 44.3], [47.5, 45.5], [48.5, 46.2]];
const ISLANDS = [
  [[-5.7, 50.05], [-4.2, 50.4], [-3.4, 50.6], [-1.5, 50.7], [1.4, 51.15], [1.4, 51.4], [0.9, 51.6], [1.75, 52.6], [0.4, 53.0], [0.1, 53.5], [-0.6, 54.5], [-1.4, 55.0],
    [-2.0, 55.8], [-2.5, 56.0], [-2.2, 57.1], [-1.8, 57.6], [-3.8, 57.7], [-3.0, 58.6], [-5.0, 58.6], [-5.7, 57.5], [-5.6, 56.5], [-5.0, 55.8], [-5.0, 54.8], [-3.2, 54.9],
    [-3.5, 54.2], [-3.1, 53.3], [-4.6, 53.3], [-4.2, 52.6], [-5.2, 51.8], [-3.0, 51.4], [-4.2, 51.2], [-5.0, 50.6]],
  [[-6.0, 52.2], [-6.1, 53.3], [-5.9, 54.6], [-6.2, 55.2], [-7.3, 55.3], [-8.4, 54.9], [-8.6, 54.2], [-10.0, 54.2], [-9.9, 53.4], [-9.4, 52.6], [-10.4, 51.9], [-9.5, 51.5], [-8.3, 51.8], [-7.0, 52.1]],
  [[12.4, 37.8], [13.3, 38.2], [14.5, 38.05], [15.6, 38.25], [15.1, 37.5], [15.1, 36.7], [14.3, 36.9], [12.6, 37.6]],
  [[8.4, 39.0], [8.4, 39.6], [8.5, 40.6], [8.2, 40.9], [9.2, 41.2], [9.8, 40.8], [9.6, 39.9], [9.5, 39.2], [9.0, 39.1]],
  [[8.6, 41.4], [9.2, 41.4], [9.5, 42.3], [9.4, 43.0], [8.7, 42.6], [8.6, 41.9]],
  [[23.5, 35.3], [24.3, 35.55], [25.1, 35.35], [26.3, 35.3], [26.1, 35.0], [24.7, 34.95], [23.6, 35.2]],
  [[32.3, 34.8], [32.4, 35.1], [33.0, 35.4], [34.6, 35.7], [33.95, 35.1], [33.6, 34.8], [33.0, 34.6], [32.4, 34.7]],
  [[27.75, 36.2], [28.2, 36.45], [28.1, 35.9], [27.75, 35.9]],
  [[2.3, 39.55], [3.0, 39.9], [3.4, 39.7], [3.1, 39.3], [2.7, 39.5]],
  [[11.1, 55.7], [12.3, 56.1], [12.6, 55.6], [12.1, 55.0], [11.2, 55.2]],
  [[14.3, 35.95], [14.6, 35.85], [14.5, 35.8], [14.3, 35.85]],
  [[19.7, 39.8], [20.1, 39.6], [19.9, 39.4]],
  [[18.1, 57.9], [19.0, 57.9], [18.8, 57.1]],
  [[25.9, 38.6], [26.2, 38.55], [26.1, 38.2], [25.85, 38.3]],
];
export const LAND = [MAIN, ...ISLANDS].map(poly => poly.map(([lo, la]) => P(lo, la)));
export const HOLES = [MED, CASPIAN].map(poly => poly.map(([lo, la]) => P(lo, la)));

export const RIVERS = [
  [[8.2, 48.0], [10.0, 48.4], [12.1, 49.0], [13.4, 48.6], [16.4, 48.2], [17.1, 48.1], [18.8, 47.8], [19.05, 47.5], [18.9, 46.0], [19.2, 45.3], [20.5, 44.8], [21.5, 44.7], [22.6, 44.6], [23.0, 43.8], [24.9, 43.65], [25.9, 43.85], [27.6, 44.1], [28.0, 44.8], [28.2, 45.4], [29.6, 45.1]],
  [[32.5, 15.6], [34.0, 17.7], [33.3, 19.5], [30.5, 19.2], [31.3, 21.8], [32.9, 24.1], [32.6, 25.7], [31.2, 27.2], [31.2, 30.0], [31.0, 31.4]],
  [[40.2, 37.9], [43.1, 36.3], [44.4, 33.3], [46.0, 32.0], [47.4, 31.0], [48.0, 30.2]],
  [[38.5, 38.8], [38.3, 36.6], [40.1, 35.3], [41.9, 34.4], [43.7, 33.0], [44.3, 32.0], [46.2, 31.0], [47.4, 31.0]],
  [[35.9, 56.9], [39.9, 57.6], [44.0, 56.3], [49.1, 55.8], [50.1, 53.2], [46.0, 51.5], [44.5, 48.7], [48.03, 46.6], [48.8, 46.0]],
  [[38.5, 53.5], [39.2, 51.7], [40.5, 50.0], [43.4, 48.7], [41.0, 47.6], [39.4, 47.15]],
  [[32.0, 54.8], [30.6, 53.4], [30.5, 50.45], [32.5, 49.0], [35.1, 47.8], [33.4, 46.8], [32.0, 46.6]],
  [[19.9, 50.05], [21.0, 52.2], [18.6, 53.0], [18.8, 54.3]],
  [[4.8, 43.7], [4.83, 45.76], [5.9, 47.0]],
  [[2.35, 48.86], [1.1, 49.44], [0.2, 49.45]],
  [[7.5, 47.6], [8.4, 49.0], [6.96, 50.94], [6.0, 51.9], [4.6, 51.9]],
].map(r => r.map(([lo, la]) => P(lo, la)));

// Dağlar ve ormanlar (süs; düz simgeler)
export const MOUNTAINS = [
  [6.5, 45.8], [8.0, 46.3], [9.6, 46.5], [11.2, 46.9], [12.8, 47.0], [14.0, 46.9], // Alpler
  [0.5, 42.7], [-1.0, 42.9], [1.8, 42.5], // Pireneler
  [19.0, 49.3], [21.0, 49.2], [23.0, 48.8], [24.8, 47.8], [25.5, 46.3], [24.0, 45.5], [22.5, 45.3], // Karpatlar
  [24.0, 42.2], [25.5, 42.7], [21.0, 42.5], [19.8, 42.6], [17.5, 44.0], [20.5, 41.0], [21.8, 39.8], // Balkanlar, Pindus
  [31.0, 37.2], [33.5, 37.0], [35.5, 37.8], [37.5, 38.2], // Toroslar
  [41.0, 40.3], [43.0, 39.5], [42.0, 38.5], [39.5, 40.5], // Doğu Anadolu
  [41.5, 42.9], [43.5, 42.7], [45.5, 42.2], [47.5, 41.5], // Kafkas
  [46.5, 35.5], [48.0, 33.8], [50.0, 32.0], [52.0, 30.5], [54.0, 29.0], // Zagros
  [51.5, 36.0], [53.5, 36.2], [56.0, 37.3], [58.5, 37.0], // Elburz, Horasan
  [-6.0, 32.5], [-4.0, 33.0], [-2.0, 33.5], [-8.0, 31.0], // Atlas
  [36.0, 34.5], [35.8, 31.0], [43.5, 15.5], [44.0, 17.5], [40.0, 23.0], // Lübnan, Yemen, Hicaz
  [62.0, 33.0], [64.5, 33.8], [8.5, 39.9], [9.1, 42.1], [24.6, 35.25], // Afgan, adalar
  [16.0, 40.3], [13.3, 42.5], [11.0, 44.2], [4.0, 45.0], [2.6, 45.5], [-4.0, 40.5], [-6.0, 40.2], // Apenin, Massif, İspanya
  [8.0, 61.0], [9.0, 62.0], [12.5, 61.5], // Norveç
];
export const FORESTS = [
  [28, 57], [33, 57.5], [36, 58.5], [42, 58.5], [46, 57.5], [34, 53.5], [27, 52], [24, 53], [20, 53.3], [30, 55.5], [42, 54.5], [47, 54.5], [26, 60.5], [16, 60.6],
  [10, 51], [12, 52.8], [15, 49], [22, 51], [8, 49], [3, 46.5], [0, 47], [-2, 52.8], [38, 60.5], [52, 56.5],
].map(([lo, la]) => P(lo, la));
export const DESERT = [
  [0, 28], [6, 28], [12, 28], [18, 27], [24, 27], [28, 23], [22, 22], [14, 23], [5, 23], [-5, 25], [-9, 26], [-2, 30], [8, 31.5], [20, 29], [26, 28],
  [42, 28], [46, 24], [50, 20], [44, 20], [38, 28], [40, 32], [43, 30], [54, 20], [36, 17], [56, 33], [60, 31], [58, 40], [62, 42], [55, 43],
].map(([lo, la]) => P(lo, la));
export const MTN = MOUNTAINS.map(([lo, la]) => P(lo, la));

// Elle eklenen kara geçitleri (boğazlar, yarımadalar)
export const EXTRA_LINKS = [["istanbul", "bursa"], ["istanbul", "izmir"], ["kefe", "kuban"], ["sicilya", "kalabriya"], ["kopenhag", "skane"], ["kopenhag", "jutland"],
  ["tanca", "seuta"], ["seuta", "fes"], ["oslo", "goteborg"], ["bergen", "oslo"], ["orkapi", "bahcesaray"], ["kefe", "bahcesaray"], ["orkapi", "ozi"], ["kale", "rouen"]];
export const NO_LINKS = [["istanbul", "sinop"], ["mekke", "yemen"]];

// Deniz yol noktaları (gemiler bunların arasından geçer)
export const SEA_PTS = [
  [-2, 36.3], [1.5, 37.8], [4.5, 39.0], [6.0, 37.8], [8.0, 38.3], [11.5, 39.5], [10.0, 41.6], [12.5, 36.6], [16.5, 37.3], [19.0, 38.6], [18.6, 41.2], [16.0, 42.8], [13.6, 44.4],
  [21.5, 35.6], [25.0, 38.5], [25.2, 40.0], [26.3, 40.3], [28.0, 40.75], [29.03, 41.12], [30.0, 42.3], [32.5, 43.5], [36.0, 43.2], [39.0, 42.8], [30.8, 44.8], [35.8, 45.8], [37.5, 46.5],
  [28.0, 35.4], [30.5, 35.6], [32.5, 34.2], [34.6, 34.2], [31.0, 32.5], [26.0, 33.8], [22.0, 34.0], [17.5, 34.2], [13.5, 34.8], [12.0, 33.8], [3.5, 37.8], [-1.0, 36.0],
  [-5.5, 35.95], [-7.5, 36.3], [-10.2, 38.0], [-10.0, 40.5], [-10.0, 43.5], [-6.0, 45.5], [-3.0, 45.8], [-6.0, 48.4], [-3.5, 49.6], [-0.5, 50.1], [1.4, 50.6], [3.0, 52.0],
  [4.0, 54.0], [6.5, 55.0], [7.0, 57.5], [10.0, 58.2], [11.3, 57.0], [12.7, 55.9], [13.5, 54.9], [16.5, 55.0], [19.5, 55.5], [20.0, 57.0], [21.6, 58.2], [23.0, 59.4], [26.5, 59.85],
  [20.0, 60.6], [19.0, 58.5], [3.0, 57.5], [4.0, 59.5], [3.5, 61.0], [-7.0, 50.6], [-5.5, 52.0], [-4.9, 53.5], [-5.5, 54.6], [-8.0, 56.0], [-5.5, 59.0], [-1.0, 58.5], [0.5, 56.0],
  [-9.0, 34.3], [-11.0, 32.0], [-11.5, 29.0], [-10.0, 51.3],
  [50.5, 41.5], [51.5, 39.0], [51.0, 37.4], [49.6, 44.6], [50.5, 46.0],
  [33.4, 27.5], [36.0, 24.0], [38.5, 20.0], [40.8, 16.4], [42.8, 13.2],
  [45.5, 12.2], [50.0, 13.0], [55.0, 16.2], [59.0, 21.0], [58.5, 24.3], [56.5, 26.4], [53.5, 26.5], [51.0, 28.0], [49.4, 29.3],
].map(([lo, la]) => P(lo, la));

// ------------------------------------------------------------ hükümdar değişimleri (tarihî)
// [yıl, ay(1-12), devlet, yeni hükümdar, doğum, haber]
export const SUCCESSION = [
  [1567, 11, "ven", _t("Pietro Loredan"), 1482, _t("Venedik'te Doj Girolamo Priuli öldü; yerine Pietro Loredan seçildi.")],
  [1567, 7, "isk", _t("VI. James"), 1566, _t("İskoçya kraliçesi Mary Stuart tahttan indirildi; bebek oğlu VI. James kral ilan edildi.")],
  [1568, 9, "isv", _t("III. Johan"), 1537, _t("İsveç'te XIV. Erik devrildi; kardeşi III. Johan tahta çıktı.")],
  [1570, 5, "ven", _t("Alvise Mocenigo"), 1507, _t("Venedik'te yeni Doj: Alvise Mocenigo.")],
  [1572, 5, "pap", _t("XIII. Gregorius"), 1502, _t("Papa V. Pius öldü; XIII. Gregorius seçildi.")],
  [1572, 7, "leh", _t("Fetret (Seçim Meclisi)"), 1520, _t("Lehistan'da Jagelloların son kralı II. Zygmunt August öldü. Taht boş; soylular yeni kral seçecek.")],
  [1573, 5, "leh", _t("Henri de Valois"), 1551, _t("Lehistan soyluları Fransız prensi Henri de Valois'yı kral seçti.")],
  [1574, 5, "fra", _t("III. Henri"), 1551, _t("Fransa kralı IX. Charles öldü. Kardeşi Henri Lehistan'dan gizlice kaçıp Fransa tahtına oturdu.")],
  [1574, 6, "leh", _t("Fetret (Seçim Meclisi)"), 1520, _t("Kral Henri Krakov'dan gece kaçtı. Lehistan yine kralsız.")],
  [1574, 12, "osm", _t("III. Murad"), 1546, _t("Sultan II. Selim vefat etti. Manisa'dan gelen oğlu III. Murad tahta oturdu.")],
  [1574, 3, "fas", _t("Muhammed el-Mütevekkil"), 1550, _t("Fas sultanı Abdullah el-Galib öldü; oğlu Muhammed tahta geçti.")],
  [1576, 5, "saf", _t("II. İsmail"), 1537, _t("Şah Tahmasb öldü. Kahkaha kalesinde yıllarca hapis kalan oğlu II. İsmail şah oldu.")],
  [1577, 6, "kir", _t("II. Mehmed Giray"), 1532, _t("Kırım hanı Devlet Giray öldü. Oğlu Mehmed Giray Bahçesaray'da han oldu.")],
  [1584, 5, "kir", _t("II. İslam Giray"), 1552, _t("Sefere gelmeyen Mehmed Giray azledildi; İstanbul'un adayı İslam Giray Bahçesaray'a oturdu.")],
  [1588, 6, "kir", _t("II. Gazi Giray"), 1554, _t("İslam Giray öldü. Şair ve gazi Gazi Giray han oldu: bozkırın atlıları yeniden Tuna'ya ve Macar ovasına akacak.")],
  [1608, 1, "kir", _t("I. Selamet Giray"), 1558, _t("Gazi Giray'ın ölümünden sonra kısa bir kargaşa; Selamet Giray han oldu.")],
  [1610, 6, "kir", _t("Canbek Giray"), 1568, _t("Selamet Giray öldü. Canbek Giray Kırım tahtına çıktı.")],
  [1576, 5, "leh", _t("Stefan Batory"), 1533, _t("Erdel beyi Stefan Batory Lehistan kralı olarak taç giydi.")],
  [1576, 10, "hab", _t("II. Rudolf"), 1552, _t("İmparator II. Maximilian öldü; oğlu II. Rudolf imparator oldu.")],
  [1577, 3, "fas", _t("Abdülmelik"), 1541, _t("Abdülmelik Osmanlı desteğiyle Fas tahtını ele geçirdi.")],
  [1577, 6, "ven", _t("Sebastiano Venier"), 1496, _t("İnebahtı'nın komutanı Sebastiano Venier Venedik dojı oldu.")],
  [1577, 11, "saf", _t("Muhammed Hüdabende"), 1532, _t("II. İsmail ani bir ölümle gitti; gözleri zayıf ağabeyi Muhammed Hüdabende şah oldu.")],
  [1578, 8, "por", _t("Kardinal Henrique"), 1512, _t("Kral Sebastião Kasr-ı Kebir'de kayboldu. Yaşlı amcası Kardinal Henrique kral oldu.")],
  [1578, 8, "fas", _t("Ahmed el-Mansur"), 1549, _t("Abdülmelik zafer günü öldü; kardeşi Ahmed el-Mansur, 'Muzaffer', sultan oldu.")],
  [1584, 3, "mos", _t("I. Fyodor"), 1557, _t("Korkunç İvan satranç oynarken öldü. Zayıf oğlu Fyodor çar oldu; ülkeyi Boris Godunov yönetiyor.")],
  [1585, 4, "pap", _t("V. Sixtus"), 1521, _t("Papa XIII. Gregorius öldü; V. Sixtus seçildi.")],
  [1586, 12, "leh", _t("III. Zygmunt Vasa"), 1566, _t("Stefan Batory öldü. İsveç prensi Zygmunt Vasa Lehistan kralı seçildi.")],
  [1587, 10, "saf", _t("I. Abbas"), 1571, _t("On altı yaşındaki Abbas Kazvin'de şah ilan edildi. Büyük Abbas'ın devri başlıyor.")],
  [1588, 4, "dan", _t("IV. Christian"), 1577, _t("Danimarka kralı II. Frederik öldü; on yaşındaki oğlu IV. Christian kral oldu.")],
  [1589, 8, "fra", _t("IV. Henri"), 1553, _t("III. Henri bir keşiş tarafından öldürüldü. Navarra kralı Henri, IV. Henri olarak Fransa tahtına geçti.")],
  [1592, 11, "isv", _t("III. Zygmunt Vasa"), 1566, _t("İsveç kralı III. Johan öldü; oğlu Lehistan kralı Zygmunt İsveç tacını da giydi.")],
  [1595, 1, "osm", _t("III. Mehmed"), 1566, _t("Sultan III. Murad vefat etti; oğlu III. Mehmed tahta çıktı.")],
  [1598, 1, "mos", _t("Boris Godunov"), 1552, _t("Çar Fyodor çocuksuz öldü; Rurik hanedanı sona erdi. Boris Godunov çar seçildi.")],
  [1598, 9, "isp", _t("III. Felipe"), 1578, _t("II. Felipe Escorial'de öldü; oğlu III. Felipe kral oldu.")],
  // 1600 sonrası (0.62.0)
  [1603, 4, "ing", _t("I. James"), 1566, _t("Kraliçe Elizabeth çocuksuz öldü. İskoçya kralı VI. James, I. James olarak İngiltere tahtına da oturdu.")],
  [1603, 8, "fas", _t("Zeydan en-Nasır"), 1574, _t("Ahmed el-Mansur vebadan öldü. Oğulları tahta ortak çıktı; Fas iç savaşa sürükleniyor.")],
  [1604, 3, "isv", _t("IX. Karl"), 1550, _t("Zygmunt'un amcası Karl, İsveç tahtını resmen aldı. İsveç ile Lehistan arasındaki kan davası sürecek.")],
  [1605, 5, "pap", _t("V. Paulus"), 1552, _t("V. Paulus papa seçildi.")],
  [1605, 6, "mos", _t("Yalancı Dimitri"), 1581, _t("Boris Godunov ani bir ölümle gitti. Korkunç İvan'ın oğlu olduğunu söyleyen biri Leh askeriyle Moskova'ya girdi ve çar oldu.")],
  [1606, 5, "mos", _t("Vasili Şuyski"), 1552, _t("Moskova boyarları Yalancı Dimitri'yi öldürdü; Vasili Şuyski çar oldu. 'Karışıklık Devri' derinleşiyor.")],
  [1606, 1, "ven", _t("Leonardo Donà"), 1536, _t("Leonardo Donà Venedik dojı oldu; Papa ile arası açık bir doj.")],
  [1610, 5, "fra", _t("XIII. Louis"), 1601, _t("IV. Henri Paris'te bir bıçaklının elinde öldü. Dokuz yaşındaki XIII. Louis kral; ülkeyi annesi Marie de Médicis yönetiyor.")],
  [1611, 10, "isv", _t("II. Gustav Adolf"), 1594, _t("IX. Karl öldü; on yedi yaşındaki oğlu Gustav Adolf İsveç kralı oldu.")],
  [1612, 1, "hab", _t("Matthias"), 1557, _t("İmparator II. Rudolf Prag'da öldü; kardeşi Matthias imparator oldu.")],
  [1613, 2, "mos", _t("Mihail Romanov"), 1596, _t("Zemski Sobor on altı yaşındaki Mihail Romanov'u çar seçti. Karışıklık Devri bitiyor; Romanov hanedanı başlıyor.")],
  [1619, 3, "hab", _t("II. Ferdinand"), 1578, _t("İmparator Matthias öldü. Koyu Katolik II. Ferdinand imparator oldu; Bohemya ona karşı ayaklandı.")],
  [1621, 2, "pap", _t("XV. Gregorius"), 1554, _t("XV. Gregorius papa seçildi.")],
  [1621, 3, "isp", _t("IV. Felipe"), 1605, _t("III. Felipe öldü; on altı yaşındaki IV. Felipe kral oldu. Ülkeyi gözdesi Olivares yönetecek.")],
];

// ------------------------------------------------------------ tarihî olaylar
// Her olay: yıl, ay, ilgili devletler, başlık, metin; fx(G, api) oyunda uygular.
// Oyuncu ilgili devletse 'ask' ile seçim sunulur.
export const EVENTS = [
  { y: 1566, m: 10, who: ["osm"], t: _t("Zigetvar'dan dönüş"), x: _t("Sokollu Mehmed Paşa padişahın ölümünü ordu Belgrad'a varana dek gizledi. Ordu düzen içinde dönüyor; Habsburg sınırında savaş sürüyor ama iki taraf da yorgun.") },
  { y: 1567, m: 8, who: ["osm"], t: _t("Yemen'de isyan"), x: _t("Zeydi imam Mutahhar Yemen'de ayaklandı; San'a elden çıkmak üzere. Bölgeye asker göndermek gerek."), fx: (G, a) => a.revolt("yemen", 8000) },
  { y: 1568, m: 2, who: ["osm", "hab"], t: _t("Edirne Antlaşması"), x: _t("Osmanlı ile Habsburglar arasında sekiz yıllık barış imzalandı. İmparator her yıl 30.000 duka 'hediye' gönderecek."), peace: ["osm", "hab"], tribute: ["hab", "osm", 30] },
  { y: 1568, m: 5, who: ["isp"], t: _t("Felemenk'te isyan"), x: _t("Oranjeli Willem İspanyol yönetimine karşı ayaklandı. Seksen Yıl Savaşı başlıyor; Alba Dükü kuzeye yürüyor."), fx: (G, a) => a.unrest("isp", 0.08, 48) },
  { y: 1568, m: 12, who: ["isp", "osm"], t: _t("Alpujarras isyanı"), x: _t("Gırnata dağlarındaki Moriskolar İspanya'ya karşı ayaklandı ve Osmanlı'dan yardım istedi."), fx: (G, a) => a.revolt("girnata", 6000, "isp") },
  { y: 1569, m: 6, who: ["osm", "mos", "kir"], t: _t("Astrahan seferi"), x: _t("Kasım Paşa ve Kırım hanı Astrahan'a yürüdü; Don ile Volga'yı birleştirecek bir kanal kazılması emredildi. Hedef: Hazar'a çıkmak ve Safevileri kuzeyden kuşatmak."), war: ["osm", "mos"], ally: [["kir", "osm"]], spawn: [["azak", "osm", 18000], ["kuban", "kir", 30000]], end: [1570, 1] },
  { y: 1569, m: 7, who: ["leh"], t: _t("Lublin Birliği"), x: _t("Lehistan Krallığı ile Litvanya Büyük Dükalığı tek bir devlette birleşti: Rzeczpospolita. Ukrayna toprakları Lehistan tacına geçti."), fx: (G, a) => a.boost("leh", 400) },
  { y: 1570, m: 1, who: ["mos"], t: _t("Novgorod katliamı"), x: _t("Çar İvan'ın opriçnikleri ihanet şüphesiyle Novgorod'u yağmaladı. Binlerce kişi öldürüldü."), fx: (G, a) => a.unrest("mos", 0.1, 24) },
  { y: 1570, m: 7, who: ["osm", "ven"], t: _t("Kıbrıs seferi"), x: _t("Divan, Venedik'ten Kıbrıs'ı istedi; cevap ret oldu. Lala Mustafa Paşa komutasında büyük bir ordu ve Piyale Paşa'nın donanması adaya yelken açtı."), war: ["osm", "ven"], spawn: [["kibris", "osm", 60000]], fleet: [["kibris", "osm", 160]] },
  { y: 1570, m: 12, who: ["isv", "dan"], t: _t("Stettin Barışı"), x: _t("İsveç ile Danimarka arasındaki Kuzey Yedi Yıl Savaşı sona erdi."), peace: ["isv", "dan"] },
  { y: 1571, m: 5, who: ["isp", "ven", "pap", "osm"], t: _t("Kutsal İttifak"), x: _t("Papa V. Pius'un çağrısıyla İspanya, Venedik ve Papalık Osmanlı'ya karşı Kutsal İttifak'ı kurdu. Avusturyalı Don Juan büyük bir donanmanın başına geçti."), league: true },
  { y: 1571, m: 5, who: ["kir", "mos"], t: _t("Moskova yanıyor"), x: _t("Kırım hanı Devlet Giray Moskova'ya ulaştı ve şehri ateşe verdi. Kremlin dışında şehir kül oldu; han artık 'Taht Alğan' diye anılıyor."), war: ["kir", "mos"], fx: (G, a) => a.loot("mos", "kir", 600) },
  { y: 1571, m: 9, who: ["osm", "isp", "ven", "pap"], t: _t("Müttefik donanma İnebahtı'da"), x: _t("Kutsal İttifak'ın 200'den fazla kadırgası Messina'dan doğuya yelken açtı. Osmanlı donanması İnebahtı körfezinde."), lepanto: true },
  { y: 1572, m: 8, who: ["kir", "mos"], t: _t("Molodi"), x: _t("Moskova'nın güneyinde Molodi'de Kırım ordusu ağır bir yenilgi aldı. Bozkırdan gelen tehdit bir süre azalacak."), fx: (G, a) => a.smash("kir", 0.6), peace: ["kir", "mos"] },
  { y: 1572, m: 8, who: ["fra"], t: "Saint-Barthélemy", x: _t("Paris'te Saint-Barthélemy gecesi binlerce Huguenot öldürüldü. Din savaşları yeniden alevlendi."), fx: (G, a) => a.unrest("fra", 0.1, 36) },
  { y: 1572, m: 4, who: ["isp"], t: _t("Deniz Dilencileri"), x: _t("Felemenkli 'Deniz Dilencileri' Brielle'i aldı. Kuzey eyaletler İspanya'ya karşı birleşiyor."), fx: (G, a) => a.secede("amsterdam", "fel", "isp", 20000) },
  { y: 1573, m: 3, who: ["osm", "ven"], t: _t("Venedik barışı"), x: _t("Venedik ayrı bir barış imzaladı: Kıbrıs Osmanlı'ya bırakıldı, Venedik 300.000 duka savaş tazminatı ödeyecek. Sokollu elçiye şöyle dedi: 'Biz Kıbrıs'ı alarak sizin kolunuzu kestik; siz İnebahtı'da sakalımızı tıraş ettiniz. Kesilen kol yerine gelmez, sakal daha gür çıkar.'"), peace: ["osm", "ven"], cede: [["kibris", "osm"]], tribute: ["ven", "osm", 300, true] },
  { y: 1574, m: 7, who: ["osm", "isp"], t: _t("Tunus seferi"), x: _t("Kılıç Ali Paşa ve Koca Sinan Paşa komutasında Osmanlı donanması Tunus ve Halkulvad'a yöneldi."), war: ["osm", "isp"], spawn: [["tunus", "osm", 40000]], fleet: [["tunus", "osm", 200]] },
  { y: 1575, m: 6, who: ["osm", "isp"], t: _t("Akdeniz'de sessizlik"), x: _t("Tunus'un düşüşünden sonra İspanya ve Osmanlı fiilen ateşkese vardı. İki imparatorluğun yüzü başka cephelere dönüyor."), peace: ["osm", "isp"] },
  { y: 1577, m: 1, who: ["osm", "ing"], t: _t("İngiliz tüccarlar"), x: _t("Levant'ta İngiliz tüccarlar görünmeye başladı. Kraliçe Elizabeth İstanbul'la ticaret yolu arıyor."), rel: ["osm", "ing", 25] },
  { y: 1578, m: 8, who: ["por", "fas"], t: _t("Kasr-ı Kebir"), x: _t("Portekiz kralı Sebastião büyük bir orduyla Fas'a çıktı. Vadi's-Seyl'de ordusu yok edildi; kral savaş meydanında kayboldu. Üç kralın savaşı: üçü de o gün öldü."), war: ["por", "fas"], spawn: [["tanca", "por", 20000]], fx: (G, a) => a.smash("por", 0.8), end: [1579, 1] },
  { y: 1578, m: 8, who: ["osm", "saf"], t: _t("Doğu seferi"), x: _t("Safevi tahtındaki karışıklıktan yararlanmak isteyen Divan, Lala Mustafa Paşa'yı Kafkasya'ya gönderdi. Çıldır'da Safevi ordusu yenildi."), war: ["osm", "saf"], spawn: [["erzurum", "osm", 70000]] },
  { y: 1580, m: 6, who: ["osm", "ing"], t: _t("İngiliz ahdnamesi"), x: _t("Sultan, İngiliz tüccarlarına ticaret ayrıcalıkları veren ahdnameyi imzaladı. İngiltere Akdeniz'e açılıyor."), rel: ["osm", "ing", 30], fx: (G, a) => a.boost("ing", 200) },
  { y: 1580, m: 8, who: ["isp", "por"], t: _t("İber Birliği"), x: _t("Kardinal-kral Henrique öldü. II. Felipe ordusunu Portekiz'e soktu; Alcântara'dan sonra Lizbon teslim oldu. İspanya ve Portekiz tek tacın altında."), annex: ["por", "isp"] },
  { y: 1581, m: 7, who: ["isp"], t: _t("Ret Yemini"), x: _t("Felemenk eyaletleri II. Felipe'ye bağlılıklarını resmen reddetti. Birleşik Eyaletler doğuyor."), fx: (G, a) => G.c.fel.alive ? a.boost("fel", 200) : a.secede("amsterdam", "fel", "isp", 18000) },
  { y: 1582, m: 1, who: ["leh", "mos"], t: _t("Yam Zapolski Barışı"), x: _t("Stefan Batory'nin seferlerinden sonra Moskova Livonya'dan çekildi. Livonya savaşı Moskova için kayıpla bitti."), peace: ["leh", "mos"], cede: [["dorpat", "leh"], ["polotsk", "leh"]] },
  { y: 1582, m: 10, who: ["pap"], t: _t("Gregoryen takvim"), x: _t("Papa XIII. Gregorius yeni takvimi ilan etti: 4 Ekim'in ertesi günü 15 Ekim oldu. Katolik ülkeler takvimi değiştiriyor.") },
  { y: 1585, m: 9, who: ["osm", "saf"], t: _t("Tebriz'in fethi"), x: _t("Özdemiroğlu Osman Paşa Tebriz'i aldı. Safevi başkentinin eski merkezi Osmanlı elinde."), cede: [["tebriz", "osm"]] },
  { y: 1588, m: 7, who: ["isp", "ing"], t: _t("Büyük Armada"), x: _t("II. Felipe 130 gemilik 'Yenilmez Armada'yı İngiltere'ye gönderdi. Manş'ta İngiliz ateş gemileri ve fırtınalar Armada'yı dağıttı."), war: ["isp", "ing"], fleet: [["galicya", "isp", 130]], armada: true },
  { y: 1590, m: 3, who: ["osm", "saf"], t: _t("Ferhad Paşa Antlaşması"), x: _t("Şah Abbas, doğuda Özbeklerle uğraşabilmek için barış istedi. Tebriz, Şirvan, Revan, Tiflis ve Gence Osmanlı'ya bırakıldı."), peace: ["osm", "saf"], cede: [["tebriz", "osm"], ["sirvan", "osm"], ["revan", "osm"], ["tiflis", "osm"]] },
  { y: 1593, m: 7, who: ["osm", "hab"], t: _t("Uzun Savaş"), x: _t("Sisak'ta Bosna beylerbeyi Hasan Paşa'nın ordusu yenildi. Koca Sinan Paşa Habsburglara sefer açtı; on üç yıl sürecek bir savaş başlıyor."), war: ["osm", "hab"], spawn: [["belgrad", "osm", 80000], ["viyana", "hab", 50000]] },
  { y: 1596, m: 10, who: ["osm", "hab"], t: _t("Eğri ve Haçova"), x: _t("Sultan III. Mehmed bizzat sefere çıktı. Eğri kalesi alındı; Haçova'da Habsburg-Erdel ordusu dağıtıldı."), cede: [["egri", "osm"]] },
  { y: 1598, m: 4, who: ["fra"], t: _t("Nantes Fermanı"), x: _t("IV. Henri Protestanlara din özgürlüğü tanıyan Nantes Fermanı'nı ilan etti. Fransa'da din savaşları sona erdi."), fx: (G, a) => a.boost("fra", 300) },
  { y: 1598, m: 5, who: ["isp", "fra"], t: _t("Vervins Barışı"), x: _t("İspanya ile Fransa Vervins'de barış imzaladı."), peace: ["isp", "fra"] },
  { y: 1600, m: 10, who: ["osm", "hab"], t: _t("Kanije"), x: _t("Tiryaki Hasan Paşa'nın savunduğu Kanije kalesi kuşatmaya dayandı; Damat İbrahim Paşa kaleyi aldı."), cede: [["kanije", "osm"]] },
  // ---- 1600 sonrası (0.62.0): oyun Aralık 1622'ye dek sürer
  { y: 1601, m: 3, who: ["osm"], t: _t("Tütün geldi"), x: _t("İngiliz ve Venedik gemileriyle gelen tütün İstanbul'da tiryakilerini buldu. Ulema 'duman' hakkında fetva tartışıyor; kahvehaneler bir yeni keyif daha buldu.") },
  { y: 1601, m: 11, who: ["hab", "osm"], t: _t("Kanije müdafaası"), x: _t("Habsburg ordusu Kanije'yi geri almak için kuşattı. Tiryaki Hasan Paşa bir avuç askerle kaleyi tuttu; kar ve açlık kuşatanları dağıttı."), fx: (G, a) => a.smash("hab", 0.12) },
  { y: 1602, m: 8, who: ["osm"], t: _t("Celali fırtınası"), x: _t("Karayazıcı'nın ölümünden sonra kardeşi Deli Hasan Anadolu'yu yakıp yıkıyor. Sekbanlar köyleri basıyor; köylüler şehirlere kaçıyor: 'büyük kaçgun' başladı."), fx: (G, a) => a.unrest("osm", 0.05, 24) },
  { y: 1603, m: 9, who: ["saf", "osm"], t: _t("Şah Abbas yürüdü"), x: _t("Yeniden düzenlediği ordusu ve tüfekçileriyle Şah Abbas sınırı geçti. Hedefi Tebriz ve 1590'da kaybettiği her şey."), war: ["saf", "osm"] },
  { y: 1603, m: 10, who: ["saf", "osm"], t: _t("Tebriz düştü"), x: _t("Şah Abbas Tebriz'i aldı. Osmanlı muhafızları teslim oldu; Azerbaycan yeniden Safevi elinde."), cede: [["tebriz", "saf"]] },
  { y: 1604, m: 6, who: ["saf", "osm"], t: _t("Revan kuşatması"), x: _t("Revan kalesi aylar süren kuşatmadan sonra Şah Abbas'a teslim oldu."), cede: [["revan", "saf"]] },
  { y: 1604, m: 8, who: ["isp", "ing"], t: _t("Londra Barışı"), x: _t("İngiltere'nin yeni kralı I. James İspanya ile barış yaptı. Armada'dan beri süren deniz savaşı bitti."), peace: ["isp", "ing"] },
  { y: 1604, m: 10, who: ["hab", "osm"], t: _t("Bocskai ayaklanması"), x: _t("Erdel'de Bocskai István Habsburglara karşı ayaklandı ve Osmanlı'dan destek istedi. Habsburg ordusu iki cephede sıkışıyor."), fx: (G, a) => { a.unrest("hab", 0.06, 24); a.smash("hab", 0.08); } },
  { y: 1605, m: 11, who: ["saf", "osm"], t: _t("Sufiyan"), x: _t("Cığalazade Sinan Paşa'nın ordusu Tebriz yakınlarında Sufiyan'da Şah Abbas'a yenildi. Doğu cephesi çöktü."), fx: (G, a) => a.smash("osm", 0.08) },
  { y: 1606, m: 11, who: ["osm", "hab"], t: _t("Zitvatorok Barışı"), x: _t("Uzun Savaş on üç yılın sonunda bitti. İmparator bir defalık 200.000 florin ödeyecek, yıllık haraç kalkıyor; padişah imparatora ilk kez 'kardeş' diyor."), peace: ["osm", "hab"], fx: (G, a) => a.boost("osm", 200) },
  { y: 1607, m: 7, who: ["osm"], t: _t("Kuyucu Murad Paşa"), x: _t("Yaşlı sadrazam Kuyucu Murad Paşa Anadolu'ya yürüdü. Celali reisleri birer birer yakalandı; açtırdığı kuyular cesetlerle doldu. Anadolu sustu, ama korkudan."), fx: (G, a) => a.unrest("osm", -0.05, 12) },
  { y: 1609, m: 4, who: ["isp"], t: _t("On İki Yıl Ateşkesi"), x: _t("İspanya Felemenk'le on iki yıllık ateşkes imzaladı. Birleşik Eyaletler fiilen bağımsız."), peace: ["isp", "fel"] },
  { y: 1609, m: 9, who: ["isp"], t: _t("Moriskoların sürgünü"), x: _t("III. Felipe Moriskoların İspanya'dan sürülmesini emretti. Yüz binlerce kişi Kuzey Afrika kıyılarına, Osmanlı topraklarına geliyor."), fx: (G, a) => a.unrest("isp", 0.04, 24) },
  { y: 1610, m: 7, who: ["leh", "mos"], t: _t("Kluşino"), x: _t("Leh süvarisi Kluşino'da Moskova ordusunu dağıttı. Leh askerleri Kremlin'e girdi; Moskova tahtı boş."), fx: (G, a) => a.smash("mos", 0.3) },
  { y: 1612, m: 11, who: ["osm", "saf"], t: _t("Nasuh Paşa Antlaşması"), x: _t("Sadrazam Nasuh Paşa Şah Abbas'la barış imzaladı. Sınır 1555 Amasya Antlaşması'na döndü; Şah her yıl ipek gönderecek."), peace: ["osm", "saf"] },
  { y: 1612, m: 10, who: ["mos", "leh"], t: _t("Moskova kurtuldu"), x: _t("Minin ve Pojarski'nin halk ordusu Leh garnizonunu Kremlin'den çıkardı."), fx: (G, a) => a.smash("leh", 0.1) },
  { y: 1617, m: 2, who: ["isv", "mos"], t: _t("Stolbovo Barışı"), x: _t("İsveç ile Moskova barıştı. Moskova Baltık kıyısından tamamen çekildi."), peace: ["isv", "mos"] },
  { y: 1618, m: 5, who: ["hab"], t: _t("Prag'da pencere"), x: _t("Bohemyalı soylular imparatorun iki naibini Prag sarayının penceresinden attı. Bohemya ayaklandı; Otuz Yıl Savaşı başlıyor."), fx: (G, a) => { a.unrest("hab", 0.1, 36); a.smash("hab", 0.1); } },
  { y: 1618, m: 9, who: ["osm", "saf"], t: _t("Serav Antlaşması"), x: _t("Yeniden alevlenen doğu savaşı Serav'da imzalanan barışla bitti. Şah'ın ipek haracı yarıya indi."), peace: ["osm", "saf"] },
  { y: 1620, m: 9, who: ["osm", "leh"], t: _t("Cecora"), x: _t("Lehistan'ın Boğdan'a soktuğu ordu Cecora'da (Țuțora) Osmanlı ve Tatar askerlerine yenildi. Hetman Zółkiewski savaş meydanında öldü."), war: ["osm", "leh"] },
  { y: 1620, m: 11, who: ["hab"], t: _t("Beyaz Dağ"), x: _t("İmparatorluk ordusu Prag önündeki Beyaz Dağ'da Bohemya ordusunu dağıttı. Bohemya'nın isyanı bitti; Habsburglar yeniden güçleniyor."), fx: (G, a) => a.boost("hab", 300) },
  { y: 1621, m: 10, who: ["osm", "leh"], t: _t("Hotin"), x: _t("Hotin kalesi önünde Osmanlı ordusu Leh ve Kazak siperlerine haftalarca saldırdı ama alamadı. Barış imzalandı; yeniçeri sefer bitmeden İstanbul'a dönmek için söylendi durdu."), peace: ["osm", "leh"] },
];

// Başlangıçtaki savaşlar ve ittifaklar (Eylül 1566)
export const START_WARS = [["osm", "hab"], ["isv", "dan"], ["leh", "mos"], ["isv", "leh"]];
export const START_ALLIES = [["osm", "kir"], ["isp", "hab"], ["isp", "pap"], ["leh", "dan"], ["fra", "osm"]];
// Başlangıç orduları: [şehir, asker] — devletin gücüne göre
export const START_ARMIES = {
  osm: [["budin", 45000], ["belgrad", 30000], ["istanbul", 25000], ["erzurum", 15000], ["kahire", 12000], ["cezayir", 10000], ["bagdat", 8000]],
  osmF: [["istanbul", 90], ["cezayir", 30], ["suveys", 20]],
  saf: [["tebriz", 30000], ["kazvin", 20000], ["herat", 12000]], safF: [],
  hab: [["viyana", 30000], ["kassa", 12000], ["zagreb", 10000]], habF: [],
  isp: [["milano", 20000], ["madrid", 15000], ["napoli", 12000], ["anvers", 15000]], ispF: [["napoli", 50], ["barselona", 30], ["sevilla", 30]],
  ven: [["venedik", 10000], ["kibris", 6000], ["girit", 5000]], venF: [["venedik", 70], ["girit", 30]],
  fra: [["paris", 20000], ["lyon", 10000], ["metz", 8000]], fraF: [["marsilya", 20], ["rouen", 15]],
  leh: [["vilnius", 18000], ["krakov", 12000], ["riga", 8000]], lehF: [["danzig", 10]],
  mos: [["moskova", 30000], ["polotsk", 15000], ["kazan", 8000], ["tula", 10000]], mosF: [],
  por: [["lizbon", 8000], ["tanca", 3000]], porF: [["lizbon", 40], ["hurmuz", 15]],
  ing: [["londra", 10000], ["york", 5000]], ingF: [["londra", 35], ["plymouth", 15]],
  kir: [["bahcesaray", 25000], ["kuban", 10000]], kirF: [],
  fas: [["merakes", 15000], ["fes", 12000]], fasF: [["sale", 8]],
  pap: [["roma", 6000]], papF: [["ankona", 12]],
  isv: [["stokholm", 10000], ["reval", 6000]], isvF: [["stokholm", 30]],
  dan: [["kopenhag", 12000], ["skane", 5000]], danF: [["kopenhag", 30]],
  ozb: [["buhara", 20000], ["merv", 8000]], ozbF: [],
  alm: [["munih", 8000], ["saksonya", 8000], ["koln", 6000]], almF: [["hamburg", 8]],
  ita: [["floransa", 6000], ["cenova", 4000]], itaF: [["cenova", 20]],
  isk: [["edinburg", 6000]], iskF: [],
  fel: [], felF: [],
};

// Ay adları (Jülyen takvimi; 1582'den sonra da sade tutulur)
export const MONTHS_TR = [_t("Ocak"), _t("Şubat"), _t("Mart"), _t("Nisan"), _t("Mayıs"), _t("Haziran"), _t("Temmuz"), _t("Ağustos"), _t("Eylül"), _t("Ekim"), _t("Kasım"), _t("Aralık")];
