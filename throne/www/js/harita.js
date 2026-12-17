// Şehzadenin odasındaki harita: Eylül 1566'da Âl-i Osman ve komşuları.
// Kıyılar gerçek (Natural Earth); sınırlar, hükümdarlar ve notlar 1566 sonbaharına göre elle girildi.
// Gelecekte olacak hiçbir şey yazılmaz: harita, oyunun tarihinde bilinenleri gösterir.
import { _t, LANG } from "./i18n.js";
import { LAND, LAKES, RIVERS } from "./harita_geo.js";
import { S as GS, dayIndex } from "./state.js";
import { dateFor } from "./util.js";
import { FOG, diyarKnown, diyarSeen, diyarTakePend } from "./diyarlar.js";

const LON0 = -14, LAT1 = 62, KX = 18, KY = 24, W = 82 * KX, H = 55 * KY;   // dünya pikseli
const S = 1.5, BW = Math.round(W * S), BH = Math.round(H * S);              // sabit katmanın çözünürlüğü
const P = (lon, lat) => [(lon - LON0) * KX, (LAT1 - lat) * KY];
const TAU = Math.PI * 2;

// ============================================================ devletler (çizim sırası önemli: sonra gelen öncekinin üstüne yazar)
const ST = [
  { id: "habes", n: _t("Habeşistan"), r: _t("Neguş Sarsa Dengel"), x: _t("Dağlık Hıristiyan Habeş krallığı. Kıyıdaki Musavva Osmanlı'nın."), c: "#a88f6a", l: [38.5, 10.6, 13],
    p: [[[36.5, 14.3], [37.4, 14.6], [38.6, 15.1], [39.3, 14.6], [40.1, 14.2], [40.6, 13.2], [40.2, 12.2], [40.6, 11.1], [41.2, 9.9], [40.4, 9.2], [39.4, 8.0], [38.2, 7.0], [36.2, 7.0], [35.4, 8.3], [35.1, 9.6], [35.4, 11.2], [36.0, 12.8]]] },
  { id: "funj", n: _t("Funj Sultanlığı"), r: _t("Funj sultanları (Sennar)"), x: _t("Mavi ve Beyaz Nil'in kavuştuğu yerde bir Sudan sultanlığı."), c: "#b9a27e", l: [32.8, 15.6, 12],
    p: [[[31.0, 21.8], [32.6, 21.0], [33.6, 19.6], [34.8, 18.9], [35.9, 18.0], [36.4, 16.4], [36.5, 14.3], [36.0, 12.8], [35.4, 11.2], [35.1, 9.6], [33.8, 9.9], [32.4, 10.6], [31.2, 12.0], [31.0, 13.8], [31.6, 15.6], [32.2, 17.6], [31.4, 19.6], [30.8, 20.8]]] },
  { id: "saf", n: _t("Safevî Devleti"), r: _t("Şah Tahmasb"), x: _t("1555 Amasya Antlaşması'ndan beri Osmanlı'yla barışta. Payitaht Kazvin."), c: "#6f9a5c", l: [53.5, 33.2, 20],
    p: [[[43.0, 41.4], [45.0, 41.6], [46.5, 41.9], [48.4, 41.9], [49.5, 40.5], [49.0, 38.0], [51, 36.9], [54, 37.4], [56, 38.2], [60, 37.0], [61.5, 36.4], [62.2, 35.0], [63.2, 34], [62, 31], [61.5, 29], [62, 26.0], [61.5, 25.0], [57, 25.5], [54.5, 26.6], [51, 28], [49.8, 30.0], [48.4, 30.3],
      [47.4, 31.5], [46.3, 32.6], [45.5, 33.6], [45.6, 35.0], [45.0, 35.8], [44.6, 37.3], [44.0, 38.4], [43.8, 39.3], [43.6, 40.0], [43.2, 40.6]]] },
  { id: "ozb", n: _t("Özbek Hanlıkları"), r: _t("Buhara'da İskender Han"), x: _t("Safevîlerin doğudaki düşmanı, Osmanlı'nın uzak dostu."), c: "#a9b07a", l: [61.5, 41.0, 13],
    p: [[[56.4, 41.0], [57.6, 39.6], [59.4, 38.9], [61.2, 38.2], [62.6, 37.6], [64.6, 37.4], [66.6, 37.4], [68.4, 37.2], [68.4, 43.6], [66.4, 44.4], [64.2, 45.0], [61.6, 45.4], [59.4, 44.6], [57.6, 43.2]]] },
  { id: "mos", n: _t("Moskova Çarlığı"), r: _t("Çar IV. İvan"), x: _t("Kazan'ı 1552'de, Astarhan'ı 1556'da aldı. Livonya'da savaşıyor."), c: "#8c79aa", l: [41.5, 56.2, 22],
    p: [[[28.0, 59.6], [27.2, 58.9], [26.4, 58.4], [27.0, 57.6], [27.6, 56.4], [28.2, 55.7], [29.3, 55.1], [30.9, 54.4], [31.6, 53.2], [31.3, 52.2], [32.0, 51.5], [33.5, 51.4], [36.5, 51.0], [39.5, 51.4], [43.0, 52.4],
      [45.6, 51.4], [46.6, 49.2], [47.3, 47.2], [47.6, 46.0], [48.9, 46.2], [48.2, 47.4], [46.9, 49.6], [46.2, 51.4], [49.5, 53.0], [52, 53.6], [54.5, 56], [58, 57.6], [60, 59], [62, 62.5], [30.4, 62.5], [30.0, 61.2], [28.9, 60.6]]] },
  { id: "nog", n: _t("Nogay Ordası"), r: _t("Nogay mirzaları"), x: _t("İdil ile Yayık arasında göçebe ordalar."), c: "#b6a37c", l: [51.0, 49.6, 12],
    p: [[[48.9, 46.2], [51, 46.6], [53.5, 47], [55.5, 49.5], [56.5, 52], [52, 53.6], [49.5, 53.0], [46.2, 51.4], [46.9, 49.6], [48.2, 47.4]]] },
  { id: "osm", n: _t("Memâlik-i Osmâniye"), r: _t("Sultan Süleyman Han"), x: _t("Üç kıtaya yayılan devlet. Padişah 1566 baharında Zigetvar seferine çıktı."), c: "#b9473a", l: [36.4, 38.45, 26],
    p: [[[14.5, 44.0], [15.2, 44.7], [15.8, 45.1], [16.4, 45.3], [16.9, 45.7], [17.4, 46.0], [17.6, 46.3], [17.3, 46.8], [17.9, 47.1], [18.3, 47.6], [18.8, 47.85], [19.4, 47.95], [19.9, 47.85], [20.1, 47.5], [20.6, 47.3], [21.3, 46.9], [21.6, 46.4], [22.3, 46.1],
      [24.0, 46.5], [27.0, 47.0], [28.4, 46.5], [29.4, 47.0], [30.3, 46.9], [31.8, 46.7], [32.5, 44.0], [40.5, 41.75], [41.6, 41.6], [42.5, 41.5], [43.2, 41.2], [43.5, 40.6], [44.2, 39.8], [44.2, 39.2], [44.4, 38.4], [44.9, 37.7], [45.3, 36.6],
      [45.6, 35.6], [46.0, 35.0], [45.9, 34.2], [46.6, 33.4], [47.5, 32.5], [48.0, 31.2], [48.6, 30.2], [49.0, 29.4], [50.0, 26.6], [50.6, 25.0], [50.0, 24.3], [48.0, 25.5], [47.0, 28.0], [44.0, 29.8], [40.0, 29.5], [38.6, 28.2],
      [40.0, 26.0], [41.0, 23.5], [41.8, 21.0], [42.6, 18.8], [43.3, 17.3], [44.5, 16.6], [45.6, 15.0], [45.4, 13.2], [44.0, 12.4], [41.5, 13.8], [39.8, 15.0], [38.9, 16.2], [38.0, 17.6], [37.6, 18.7], [37.05, 19.1], [36.8, 20.0],
      [36.6, 21.0], [36.0, 22.0], [33.0, 22.0], [31.3, 21.8], [29.0, 22.0], [25.0, 22.0], [25.0, 29.2], [22.5, 30.6], [20.3, 30.4], [18.5, 30.1], [16.0, 30.6], [13.5, 31.3], [11.5, 31.6], [10.0, 32.0], [11.3, 33.1], [11.8, 34.0], [16.0, 34.8], [21.0, 35.5], [20.0, 37.5],
      [19.2, 40.3], [18.9, 41.5], [17.5, 42.3], [15.5, 43.4]],
      [[8.4, 37.3], [8.3, 35.2], [8.0, 33.5], [3.0, 32.5], [-1.6, 33.5], [-1.9, 35.2], [-2.0, 35.6], [3.0, 37.5]]] },
  { id: "fra", n: _t("Fransa"), r: _t("Kral IX. Charles (annesi Catherine de Médicis)"), x: _t("Kanuni ile I. François'nın dostluğundan beri Osmanlı'ya yakın. 1543'te Barbaros'un donanması Tulon'da kışladı."), c: "#5d72ad", l: [2.2, 46.9, 20],
    p: [[[1.5, 51.2], [4.2, 50.4], [5.9, 49.5], [6.5, 49.0], [7.2, 48.0], [7.0, 47.4], [6.0, 46.2], [6.9, 45.0], [6.9, 44.4], [7.2, 43.6], [5, 42.6], [3.2, 43.0], [3.0, 42.4], [1.0, 42.6], [-1.0, 42.9], [-1.8, 43.35], [-1.8, 43.6], [-5.5, 48.4], [-1.5, 50.0]]] },
  { id: "hre", n: _t("Alman Memleketleri"), r: _t("İmparator II. Maximilian"), x: _t("Yüzlerce prenslik, piskoposluk ve hür şehir. Luther'den beri mezhep kavgası sürüyor."), c: "#a59e86", l: [9.6, 51.7, 17],
    p: [[[6.0, 53.6], [8.5, 54.0], [9.5, 53.95], [10.9, 54.1], [14.2, 54.2], [16.9, 54.65], [16.2, 53.3], [15.8, 52.4], [16.0, 51.8], [16.5, 50.4], [16.9, 48.6], [16.0, 47.5], [14.0, 46.6], [12.3, 46.6], [10.4, 46.5], [9.5, 47.6], [7.6, 47.55], [7.5, 48.4], [6.2, 48.4], [6.0, 49.0], [5.8, 49.6], [5.8, 50.5], [6.0, 51.0], [6.1, 51.8], [7.0, 52.2], [7.2, 53.3]]] },
  { id: "leh", n: _t("Lehistan ve Litvanya"), r: _t("Kral II. Zygmunt August"), x: _t("Lehistan Krallığı ile Litvanya Büyük Dükalığı aynı kralın elinde. Livonya'yı 1561'de himayesine aldı."), c: "#c58b9c", l: [25.5, 52.6, 19],
    p: [[[16.9, 54.65], [16.2, 53.3], [15.8, 52.4], [16.0, 51.8], [17.5, 51.4], [18.3, 51.0], [18.9, 50.0], [19.4, 49.4], [21.0, 49.3], [22.5, 48.9], [24.5, 48.4], [26.3, 48.2], [27.3, 48.6], [28.5, 48.2], [29.6, 47.6], [30.6, 48.0], [32.2, 48.7], [32.8, 50.0], [32.3, 50.6], [31.6, 51.4],
      [31.3, 52.2], [31.6, 53.2], [30.9, 54.4], [29.3, 55.1], [28.2, 55.7], [27.6, 56.4], [27.0, 57.6], [26.4, 58.4], [25.0, 58.3], [24.0, 58.6], [21.0, 57.8], [20.5, 55.5], [18.5, 55.0]]] },
  { id: "hab", n: _t("Habsburg Memleketleri"), r: _t("İmparator II. Maximilian"), x: _t("Avusturya, Çehya ve Macar krallığının kuzey-batısı. Viyana'dan yönetilir; Osmanlı'nın Orta Avrupa'daki rakibi."), c: "#cfae4e", l: [15.9, 49.0, 14],
    p: [[[9.6, 47.6], [10.9, 47.45], [12.2, 47.65], [13.0, 48.2], [13.8, 48.6], [12.5, 49.5], [12.1, 50.3], [13.0, 50.7], [14.3, 51.05], [15.0, 51.9], [16.0, 51.8], [17.5, 51.4], [18.3, 51.0], [18.9, 50.0], [19.4, 49.4], [21.0, 49.3], [22.2, 49.0], [22.3, 48.3],
      [21.6, 47.95], [20.9, 47.62], [20.5, 47.66], [19.9, 47.97], [19.4, 48.02], [18.8, 47.92], [18.3, 47.7], [17.9, 47.2], [17.3, 46.85], [17.6, 46.35], [17.4, 46.05], [16.9, 45.75], [16.4, 45.35], [15.8, 45.15], [15.2, 44.75], [14.6, 45.1], [14.0, 45.6],
      [13.6, 45.95], [13.5, 46.4], [12.3, 46.7], [11.2, 46.9], [10.4, 46.8], [9.6, 47.1]]] },
  { id: "isp", n: _t("İspanya"), r: _t("Kral II. Felipe"), x: _t("Napoli, Sicilya, Sardinya, Milano ve Flandre de onun. Akdeniz'de Osmanlı'nın baş rakibi."), c: "#d18c3e", l: [-3.0, 39.5, 18],
    p: [[[-9.5, 43.9], [-1.8, 43.45], [-1.4, 43.1], [0.0, 42.75], [1.5, 42.55], [3.2, 42.4], [3.3, 43.0], [3.5, 41.5], [4.6, 40.2], [4.5, 38.5], [0.0, 37.0], [-2.0, 36.5], [-5.5, 35.8], [-7.4, 37.2], [-7.0, 38.0], [-7.2, 39.6], [-6.9, 40.2], [-6.8, 41.0], [-6.5, 41.7], [-7.5, 41.9], [-8.2, 42.1], [-8.9, 42.1], [-9.5, 42.0]],
      [[13.0, 41.3], [13.4, 41.8], [13.3, 42.4], [13.6, 42.9], [14.5, 42.9], [19, 40.6], [18, 38], [15.5, 36.5], [12.0, 37.5], [12.3, 38.3], [12.8, 41.0]],
      [[8.0, 38.8], [10.0, 38.8], [10.0, 41.35], [8.0, 41.35]],
      [[8.5, 45.2], [8.6, 46.0], [9.3, 46.0], [9.6, 45.6], [10.0, 45.4], [10.0, 45.0], [9.2, 44.7], [8.6, 44.9]],
      [[5.3, 47.6], [6.0, 48.0], [6.8, 47.5], [6.4, 46.6], [5.9, 46.2], [5.3, 46.4], [5.2, 47.0]],
      [[1.6, 50.5], [2.0, 50.2], [3.0, 50.1], [4.0, 49.95], [5.0, 49.6], [6.0, 49.45], [6.4, 49.8], [6.4, 50.2], [6.0, 50.8], [6.1, 51.8], [7.0, 52.2], [7.2, 53.3], [5.0, 53.7], [4.5, 53.2], [3.0, 52], [1.6, 51.0]]] },
  { id: "por", n: _t("Portekiz"), r: _t("Kral Dom Sebastião (12 yaşında)"), x: _t("Hint yolunu tutan deniz devleti. Hürmüz ve Maskat'ta kaleleri var."), c: "#9aad52", l: [-7.9, 40.6, 10],
    p: [[[-9.8, 42.2], [-8.2, 42.15], [-6.2, 41.8], [-6.8, 40.9], [-7.0, 39.6], [-7.0, 38.0], [-7.4, 37.1], [-9.0, 36.8], [-10, 39]]] },
  { id: "ing", n: _t("İngiltere"), r: _t("Kraliçe I. Elizabeth"), x: _t("Protestan ada krallığı. İrlanda'yı da kendine bağlı sayar."), c: "#b48a5e", l: [-1.6, 52.6, 14],
    p: [[[-5.9, 49.9], [1.8, 50.8], [2.0, 53.0], [-0.2, 54.5], [-1.6, 55.75], [-2.2, 55.6], [-3.0, 55.0], [-3.5, 54.9], [-5.0, 53.5], [-5.5, 51.5]], [[-10.8, 51.2], [-5.3, 51.5], [-5.3, 55.5], [-10.8, 55.5]]] },
  { id: "isk", n: _t("İskoçya"), r: _t("Kraliçe Mary Stuart"), x: _t("İngiltere'nin kuzeydeki komşusu ve eski rakibi."), c: "#8b9b6c", l: [-4.4, 57.0, 11],
    p: [[[-3.0, 55.0], [-2.2, 55.6], [-1.6, 55.75], [-1.5, 58.8], [-3.0, 59.6], [-8.0, 58.6], [-8.0, 55.5], [-5.0, 54.6]]] },
  { id: "isv", n: _t("İsveç"), r: _t("Kral XIV. Erik"), x: _t("Danimarka ve Lehistan'la savaşta. Reval'i (Tallinn) 1561'de aldı."), c: "#7fa2c6", l: [15.6, 60.2, 15],
    p: [[[11.9, 58.9], [12.0, 58.3], [11.9, 57.75], [12.9, 57.35], [13.6, 56.55], [14.7, 56.3], [16.2, 56.25], [19.5, 57.3], [19.5, 60.0], [21.0, 60.3], [24, 60.4], [27.5, 60.4], [28.9, 60.6], [30.0, 61.2], [30.4, 62.5], [12.3, 62.5], [12.4, 61.0], [12.0, 59.6]],
      [[23.4, 59.2], [27.8, 59.5], [27.2, 58.9], [25.5, 58.7], [23.5, 58.8]]] },
  { id: "dan", n: _t("Danimarka ve Norveç"), r: _t("Kral II. Frederik"), x: _t("Sund boğazının bekçisi. 1563'ten beri İsveç'le savaşta."), c: "#d39b78", l: [9.4, 56.3, 12],
    p: [[[4.0, 62.5], [12.3, 62.5], [12.4, 61.0], [12.0, 59.6], [11.9, 58.9], [12.0, 58.3], [11.9, 57.75], [12.9, 57.35], [13.6, 56.55], [14.7, 56.3], [16.2, 56.25], [15.5, 55.0], [12.0, 54.5], [10.0, 54.3], [9.5, 53.95], [8.5, 54.0], [7.5, 55.5], [7.5, 57.5], [4.0, 58.0]],
      [[18.0, 56.9], [19.4, 56.9], [19.4, 58.0], [18.0, 58.0]], [[21.7, 57.9], [23.3, 57.9], [23.3, 58.7], [21.7, 58.7]]] },
  { id: "isvc", n: _t("İsviçre"), r: _t("İsviçre Konfederasyonu"), x: _t("Paralı askerleriyle ünlü dağ kantonları."), c: "#c69a74", l: [8.2, 46.8, 9],
    p: [[[5.95, 46.15], [6.8, 46.0], [7.8, 45.9], [8.5, 46.0], [9.0, 45.8], [9.5, 46.3], [10.4, 46.5], [10.5, 46.9], [9.6, 47.5], [8.6, 47.7], [7.6, 47.6], [6.9, 47.4], [6.1, 46.6]]] },
  { id: "sav", n: _t("Savoya"), r: _t("Dük Emanuele Filiberto"), x: _t("Dük, topraklarını 1559'da geri aldı."), c: "#b6a0c6", l: [7.4, 45.0, 9],
    p: [[[5.6, 45.9], [6.8, 46.4], [7.8, 45.9], [8.5, 45.5], [8.3, 44.6], [7.7, 44.1], [7.7, 43.8], [7.3, 43.65], [7.0, 44.2], [6.7, 45.0], [5.7, 45.1]]] },
  { id: "cen", n: _t("Ceneviz"), r: _t("Ceneviz Cumhuriyeti"), x: _t("Bankerler şehri. Sakız adasını bu bahar Osmanlı'ya kaptırdı."), c: "#98a5c6", l: [9.0, 42.2, 9],
    p: [[[7.6, 43.8], [8.5, 44.5], [9.5, 44.6], [10.0, 44.2], [9.8, 43.9], [8.0, 43.7]], [[8.4, 41.3], [9.7, 41.3], [9.7, 43.1], [8.4, 43.1]]] },
  { id: "tos", n: _t("Toskana"), r: _t("Dük I. Cosimo de' Medici"), x: _t("Floransa ve 1559'dan beri Siena."), c: "#a6b66a", l: [11.2, 43.3, 9],
    p: [[[10.0, 44.15], [11.3, 44.2], [11.8, 43.9], [12.2, 43.4], [11.9, 42.8], [11.7, 42.3], [11.2, 42.4], [10.5, 42.9], [10.2, 43.9]]] },
  { id: "pap", n: _t("Papalık"), r: _t("Papa V. Pius"), x: _t("Roma'dan yönetilen, İtalya'nın ortasındaki topraklar."), c: "#dcc46c", l: [12.9, 42.6, 10], a: -0.9,
    p: [[[11.2, 44.55], [12.3, 44.5], [12.6, 44.1], [13.6, 43.6], [13.9, 42.85], [13.6, 42.9], [13.3, 42.4], [13.4, 41.8], [13.0, 41.3], [12.6, 41.4], [11.7, 42.2], [11.9, 42.8], [12.2, 43.4], [11.6, 44.1]]] },
  { id: "ven", n: _t("Venedik"), r: _t("Doç Girolamo Priuli"), x: _t("Deniz ticaret cumhuriyeti. Girit, Kıbrıs, Korfu ve Dalmaçya kıyıları onun elinde."), c: "#8a5d9a", l: [11.6, 45.75, 10],
    p: [[[9.5, 45.6], [9.7, 46.0], [10.4, 46.2], [11.0, 46.5], [12.4, 46.6], [13.1, 46.3], [13.6, 45.7], [14.1, 45.3], [13.9, 44.8], [13.4, 44.9], [12.5, 44.9], [11.3, 45.0], [10.3, 45.0], [9.6, 45.3]],
      [[14.2, 45.25], [14.8, 45.0], [15.25, 44.3], [15.6, 44.05], [16.0, 43.75], [16.5, 43.55], [17.0, 43.3], [17.4, 42.95], [17.0, 42.8], [16.0, 42.6], [14.4, 43.5], [14.0, 44.6]],
      [[18.5, 42.55], [18.85, 42.5], [18.8, 42.35], [18.5, 42.4]], [[19.55, 39.9], [19.95, 39.82], [20.1, 39.5], [19.9, 39.35], [19.6, 39.6]], [[20.3, 38.6], [20.8, 38.4], [21.0, 37.65], [20.6, 37.6], [20.3, 38.1]],
      [[23.4, 35.75], [26.4, 35.6], [26.4, 34.8], [23.4, 35.0]], [[32.2, 35.75], [34.7, 35.75], [34.7, 34.5], [32.2, 34.5]]] },
  { id: "mlt", n: _t("Malta Şövalyeleri"), r: _t("Üstat Jean de La Valette"), x: _t("Geçen yıl (1565) Osmanlı kuşatmasına dayanan Saint-Jean şövalyeleri."), c: "#c25b4c", l: [14.4, 35.55, 8],
    p: [[[14.1, 36.1], [14.6, 36.1], [14.6, 35.75], [14.1, 35.75]]] },
  { id: "fas", n: _t("Fas Sultanlığı"), r: _t("Sultan Abdullah el-Gâlib (Sadî)"), x: _t("Osmanlı'ya bağlı olmayan Sadî sultanlığı."), c: "#c88b5e", l: [-6.0, 31.6, 15],
    p: [[[-1.6, 35.3], [-1.7, 33.3], [-1.0, 31.5], [-4, 29.5], [-9, 28], [-13.5, 27.6], [-13.5, 29], [-10, 31], [-10, 34], [-6, 36.2], [-2.0, 35.6]]] },
  { id: "tun", n: _t("Tunus (Hafsî)"), r: _t("Hafsî Sultan Ahmed"), x: _t("Zayıf Hafsî sultanlığı. Halkulvad kalesi İspanyolların elinde."), c: "#b8a46c", l: [9.4, 34.6, 10],
    p: [[[8.4, 37.3], [8.3, 35.0], [9.0, 33.5], [10.5, 32.5], [11.4, 33.1], [11.6, 37.5]]] },
  { id: "gur", n: _t("Gürcü Melikleri"), r: _t("Kartli'de Simon, Kaheti'de Levan"), x: _t("Amasya Antlaşması'yla batısı Osmanlı'nın, doğusu Safevî'nin nüfuzuna bırakıldı."), c: "#8db189", l: [43.4, 42.2, 9],
    p: [[[39.8, 43.5], [42.5, 43.2], [44.5, 42.7], [46.2, 41.8], [45.5, 41.0], [44.0, 41.1], [43.3, 41.4], [42.6, 41.6], [41.6, 41.7], [41.0, 42.5], [39.8, 43.0]]] },
  // Osmanlı'ya bağlı olanlar (taranmış)
  { id: "kir", v: 1, n: _t("Kırım Hanlığı"), r: _t("Devlet Giray Han"), x: _t("1475'ten beri Osmanlı'ya bağlı. Atlı orduları padişahın seferlerine katılır."), c: "#d58f6c", l: [35.0, 46.6, 12],
    p: [[[31.0, 47.4], [31.8, 46.6], [32.3, 45.2], [33.5, 44.2], [35.5, 44.4], [36.8, 45.3], [38.5, 46.8], [38.5, 47.9], [35.0, 48.3], [32.5, 48.3], [31.0, 47.9]]] },
  { id: "eflak", v: 1, n: _t("Eflak"), r: _t("Genç Petru voyvoda"), x: _t("Tuna'nın kuzeyinde, Osmanlı'ya haraç veren voyvodalık."), c: "#d9926e", l: [25.2, 44.55, 10],
    p: [[[22.4, 45.2], [22.6, 44.6], [24.0, 43.7], [25.5, 43.65], [27.0, 44.1], [27.9, 44.15], [28.0, 45.2], [27.3, 45.5], [26.5, 45.7], [25.0, 45.6], [23.0, 45.5]]] },
  { id: "bogdan", v: 1, n: _t("Boğdan"), r: _t("Aleksandru Lăpușneanu voyvoda"), x: _t("1538 Karaboğdan seferinden beri Osmanlı'ya sıkıca bağlı."), c: "#d9926e", l: [27.0, 47.0, 10],
    p: [[[24.8, 47.3], [25.5, 46.0], [26.5, 45.7], [27.9, 45.6], [28.3, 46.4], [29.0, 47.0], [29.6, 47.6], [28.5, 48.2], [27.3, 48.6], [26.3, 48.2], [25.0, 47.8]]] },
  { id: "erdel", v: 1, n: _t("Erdel"), r: _t("Yanoş Jigmond (János Zsigmond)"), x: _t("Eski Macar krallığının doğusu. Osmanlı himayesinde bir prenslik."), c: "#d9926e", l: [23.6, 46.7, 10],
    p: [[[21.6, 47.95], [22.8, 48.0], [24.5, 47.95], [25.0, 47.8], [25.3, 47.0], [25.6, 46.0], [26.0, 45.7], [25.0, 45.5], [23.0, 45.4], [22.4, 45.4], [22.0, 46.0], [21.8, 46.6], [21.6, 47.3]]] },
  { id: "ragusa", v: 1, n: _t("Dubrovnik"), r: _t("Dubrovnik Cumhuriyeti"), x: _t("Osmanlı'ya her yıl haraç verir; karşılığında gemileri Akdeniz'de serbestçe dolaşır."), c: "#d9926e", l: [18.1, 42.4, 7],
    p: [[[17.75, 42.95], [18.1, 42.9], [18.55, 42.6], [18.3, 42.45], [17.8, 42.75]]] },
  // bilinmez diyarlar açılınca görünenler (sisin altında)
  { id: "songay", n: _t("Songay"), r: _t("Askiya Davud (Gao)"), x: _t("Nijer ırmağı boyunca uzanan büyük bir Sudan padişahlığı. Tuz ve altın ticareti Timbuktu'dan geçer."), c: "#c79a5a", l: [-3.0, 15.0, 13],
    p: [[[-11.5, 15.2], [-10.4, 16.6], [-7.5, 17.4], [-4.0, 18.3], [-0.6, 18.4], [2.4, 17.6], [3.8, 16.2], [4.1, 14.2], [2.8, 12.6], [0.6, 12.4], [-2.6, 12.8], [-5.6, 13.0], [-8.4, 13.4], [-10.6, 14.0]]] },
  { id: "hausa", n: _t("Hausa Şehirleri"), r: _t("Kano, Katsina ve Zaria emirleri"), x: _t("Surlarla çevrili tüccar şehirleri. Kumaşları ve deri işleri Sahra'yı aşar."), c: "#b3956b", l: [7.6, 11.8, 9],
    p: [[[4.1, 14.2], [6.4, 13.9], [8.6, 13.6], [10.3, 13.0], [10.6, 11.4], [9.6, 10.0], [7.4, 9.8], [5.4, 10.6], [4.4, 11.8]]] },
  { id: "bornu", n: _t("Bornu Sultanlığı"), r: _t("Bornu sultanı (Gazargamu)"), x: _t("Çad gölünün kıyısında eski bir sultanlık. Hac yolu ve kervanlarla Trablusgarp'a bağlıdır."), c: "#a98d5e", l: [14.2, 14.6, 11],
    p: [[[10.3, 13.0], [10.9, 15.0], [12.6, 17.4], [14.6, 19.2], [17.2, 18.6], [18.6, 16.6], [18.4, 14.2], [16.6, 12.2], [14.6, 10.8], [12.8, 10.6], [11.2, 11.0], [10.6, 11.4]]] },
  { id: "sind", n: _t("Sind"), r: _t("Tarhan beyleri (Tatta)"), x: _t("İndus ırmağının ağzında bir beylik. Ötesinde Babür padişahı Ekber Şah'ın memleketi başlar."), c: "#b49870", l: [67.6, 26.4, 9],
    p: [[[66.6, 24.6], [67.2, 23.7], [68.4, 23.6], [68.4, 28.8], [67.6, 29.0], [67.2, 27.6], [66.8, 26.2]]] },
  { id: "sibir", n: _t("Sibir Hanlığı"), r: _t("Küçüm Han"), x: _t("İrtiş ırmağı boyunda ormanlar ve bataklıklar içinde bir Tatar hanlığı. Kürk buradan gelir."), c: "#9e9a78", l: [64.6, 57.8, 11],
    p: [[[59.8, 55.2], [62.4, 54.8], [65.6, 54.6], [68.4, 54.4], [68.4, 61.0], [65.4, 61.4], [62.4, 60.8], [60.4, 59.0], [59.4, 57.0]]] },
];
// sınırlar: köşeler yuvarlanır (Chaikin); titreme yok, sınır çizgisi net
function soft(poly) {
  let q = poly;
  for (let it = 0; it < 1; it++) { const o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; o.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } q = o; }
  return q;
}
ST.forEach(s => { s.sp = s.p.map(soft); });
const SID = {}; ST.forEach((s, i) => { SID[s.id] = i + 1; s.k = i + 1; });
const OSM = SID.osm;

// ============================================================ şehirler (o = sahibi; n = not; t: 1 payitaht, 2 kale, 3 savaş yeri)
const CT = [
  ["İstanbul", 28.98, 41.01, "osm", 1, _t("Dersaadet. 1453'te Fatih Sultan Mehmed aldı. Padişahın payitahtı.")],
  ["Edirne", 26.56, 41.68, "osm", 0, _t("1361'den beri Osmanlı'nın. Eski payitaht; seferler buradan başlar.")],
  ["Bursa", 29.06, 40.19, "osm", 0, _t("İlk payitaht (1326). İpek ticaretinin merkezi.")],
  ["Kütahya", 29.98, 39.42, "osm", 0, _t("Babanın sancağı. Sen buradasın."), 1],
  ["Konya", 32.49, 37.87, "osm", 0, _t("Selçuklu payitahtı. Mevlânâ'nın türbesi burada.")],
  ["Amasya", 35.83, 40.65, "osm", 0, _t("Şehzade sancağı. 1555'te Safevîlerle barış burada imzalandı.")],
  ["Trabzon", 39.72, 41.0, "osm", 0, _t("1461'de Fatih aldı. Yavuz Sultan Selim'in şehzadelik sancağı.")],
  ["Erzurum", 41.27, 39.9, "osm", 0, _t("Doğu serhaddinin merkezi.")],
  ["Van", 43.38, 38.5, "osm", 2, _t("1548'de Kanuni'nin İran seferinde alındı.")],
  ["Diyarbekir", 40.23, 37.91, "osm", 0, _t("1515'te Yavuz Sultan Selim zamanında Osmanlı'ya katıldı.")],
  ["Halep", 37.16, 36.2, "osm", 0, _t("1516 Mercidabık zaferinden sonra alındı. Büyük kervan şehri.")],
  ["Şam", 36.29, 33.51, "osm", 0, _t("1516'da alındı. Hac kervanı her yıl buradan yola çıkar.")],
  ["Kudüs", 35.23, 31.78, "osm", 0, _t("1516'da alındı. Surlarını Kanuni 1537-1541 arasında yeniden yaptırdı.")],
  ["Kahire", 31.24, 30.04, "osm", 0, _t("1517 Ridaniye zaferinden sonra Yavuz aldı. Mısır'ın hazinesi her yıl İstanbul'a gelir.")],
  ["İskenderiye", 29.92, 31.2, "osm", 0, _t("Mısır'ın Akdeniz limanı.")],
  ["Mekke", 39.83, 21.42, "osm", 0, _t("1517'den beri Osmanlı himayesinde; Mekke şerifi yönetir.")],
  ["Medine", 39.61, 24.47, "osm", 0, _t("Peygamber'in şehri. Hac yolunun son durağından biri.")],
  ["Cidde", 39.17, 21.49, "osm", 0, _t("Hint denizine açılan liman.")],
  ["San'a", 44.2, 15.35, "osm", 0, _t("Yemen beylerbeyliğinin merkezi.")],
  ["Aden", 45.03, 12.8, "osm", 2, _t("1538'de Hadım Süleyman Paşa aldı.")],
  ["Bağdat", 44.36, 33.31, "osm", 0, _t("1534'te Irakeyn seferinde Kanuni aldı.")],
  ["Basra", 47.8, 30.5, "osm", 0, _t("1546'da Osmanlı'ya bağlandı. Hint ticaretine açılan kapı.")],
  ["Musul", 43.13, 36.34, "osm", 0, _t("Dicle kıyısında eski bir ticaret şehri.")],
  ["Lahsa", 49.59, 25.38, "osm", 0, _t("Lahsa eyaleti 1550'de kuruldu.")],
  ["Belgrad", 20.46, 44.82, "osm", 2, _t("1521'de Kanuni aldı. Macar topraklarının kapısı.")],
  ["Budin", 19.04, 47.5, "osm", 0, _t("1541'den beri beylerbeyilik merkezi.")],
  ["Temeşvar", 21.23, 45.75, "osm", 2, _t("1552'de alındı.")],
  ["Saraybosna", 18.41, 43.86, "osm", 0, _t("Bosna sancağı. Gazi Hüsrev Bey'in camisi 1531'de yapıldı.")],
  ["Selanik", 22.94, 40.64, "osm", 0, _t("1430'dan beri Osmanlı'nın. Kalabalık bir liman ve pazar.")],
  ["Atina", 23.73, 37.98, "osm", 0, _t("1458'de Fatih aldı.")],
  ["Sofya", 23.32, 42.7, "osm", 0, _t("Rumeli beylerbeyinin merkezi.")],
  ["Üsküp", 21.43, 42.0, "osm", 0, _t("Rumeli'nin batısında büyük bir şehir.")],
  ["Varna", 27.91, 43.21, "osm", 0, _t("1444 Varna zaferi: II. Murad Haçlıları yendi.")],
  ["Akkerman", 30.35, 46.2, "osm", 2, _t("1484'te II. Bayezid aldı. Turla ağzındaki kale.")],
  ["Kefe", 35.38, 45.03, "osm", 0, _t("1475'ten beri Osmanlı sancağı. Karadeniz'in büyük pazarı.")],
  ["Azak", 39.42, 47.1, "osm", 2, _t("Don nehrinin ağzındaki Osmanlı kalesi.")],
  ["Rodos", 28.22, 36.44, "osm", 2, _t("1522'de Kanuni Saint-Jean şövalyelerinden aldı.")],
  ["Sakız", 26.14, 38.37, "osm", 0, _t("1566 baharında Piyale Paşa Cenevizlilerden aldı.")],
  ["İzmir", 27.14, 38.42, "osm", 0, _t("Ege kıyısında bir liman kasabası.")],
  ["Trablusgarp", 13.19, 32.89, "osm", 2, _t("1551'de Turgut Reis ve Sinan Paşa şövalyelerden aldı.")],
  ["Cezayir", 3.06, 36.75, "osm", 0, _t("Barbaros kardeşlerin şehri. 1519'dan beri Osmanlı'ya bağlı.")],
  ["Tilimsan", -1.31, 34.88, "osm", 0, _t("1554'ten beri Osmanlı'nın.")],
  ["Musavva", 39.45, 15.61, "osm", 2, _t("Habeş eyaletinin limanı (1557).")],
  ["Sevakin", 37.22, 19.1, "osm", 0, _t("Kızıldeniz kıyısında bir liman.")],
  ["Bahçesaray", 33.88, 44.75, "kir", 1, _t("Kırım hanının sarayı.")],
  ["Bükreş", 26.1, 44.43, "eflak", 0, _t("Eflak voyvodasının şehri.")],
  ["Yaş", 27.6, 47.16, "bogdan", 0, _t("Boğdan voyvodasının şehri.")],
  ["Erdel Belgradı", 23.58, 46.07, "erdel", 0, _t("Erdel prensinin oturduğu şehir (Gyulafehérvár).")],
  ["Dubrovnik", 18.09, 42.65, "ragusa", 0, _t("Osmanlı'ya haraç veren tüccar cumhuriyeti.")],
  ["Zigetvar", 17.79, 46.05, "hab", 4, _t("Bataklık içinde bir kale. Padişah 1566 yazında bizzat kuşattı; kaleyi Nikola Zrinski savunuyor. Haber bekleniyor.")],
  ["Viyana", 16.37, 48.21, "hab", 1, _t("İmparatorun şehri. 1529'da Kanuni kuşattı, alamadı.")],
  ["Prag", 14.42, 50.09, "hab", 0, _t("Çeh krallığının merkezi.")],
  ["Pojon", 17.1, 48.14, "hab", 0, _t("Macar kralının taç giydiği şehir (Pozsony).")],
  ["Eğri", 20.38, 47.9, "hab", 2, _t("1552'de Osmanlı kuşattı, alamadı.")],
  ["Krakov", 19.94, 50.06, "leh", 1, _t("Leh krallarının taç giydiği şehir.")],
  ["Vilna", 25.28, 54.69, "leh", 0, _t("Litvanya'nın merkezi.")],
  ["Lviv", 24.03, 49.84, "leh", 0, _t("Ermeni ve Rum tüccarların uğrak yeri.")],
  ["Kiev", 30.52, 50.45, "leh", 0, _t("Litvanya'nın elindeki eski Rus şehri.")],
  ["Danzig", 18.65, 54.35, "leh", 0, _t("Baltık'ın büyük buğday limanı.")],
  ["Moskova", 37.62, 55.75, "mos", 1, _t("Çar IV. İvan'ın şehri.")],
  ["Kazan", 49.1, 55.8, "mos", 0, _t("1552'de Moskova aldı.")],
  ["Astarhan", 48.03, 46.35, "mos", 2, _t("İdil'in ağzında. 1556'da Moskova aldı.")],
  ["Novgorod", 31.27, 58.52, "mos", 0, _t("Kuzeyin eski tüccar şehri.")],
  ["Tebriz", 46.29, 38.08, "saf", 0, _t("Şah İsmail'in payitahtı. Kanuni iki kez girdi; Safevîler merkezi Kazvin'e taşıdı.")],
  ["Kazvin", 50.0, 36.27, "saf", 1, _t("Şah Tahmasb'ın payitahtı.")],
  ["İsfahan", 51.67, 32.65, "saf", 0, _t("İran'ın ortasında büyük bir şehir.")],
  ["Herat", 62.2, 34.35, "saf", 0, _t("Horasan'ın incisi.")],
  ["Şamahı", 48.64, 40.63, "saf", 0, _t("Şirvan'ın merkezi; ipek yolu üzerinde.")],
  ["Tiflis", 44.8, 41.7, "gur", 0, _t("Kartli melikliğinin şehri.")],
  ["Buhara", 64.42, 39.77, "ozb", 1, _t("Şeybanî hanlarının şehri.")],
  ["Hürmüz", 56.46, 27.1, "por", 2, _t("1515'ten beri Portekiz kalesi. Basra Körfezi'nin ağzı.")],
  ["Maskat", 58.4, 23.6, "por", 2, _t("Portekiz kalesi.")],
  ["Venedik", 12.33, 45.44, "ven", 1, _t("Deniz cumhuriyetinin payitahtı.")],
  ["Kandiye", 25.13, 35.34, "ven", 0, _t("Girit adası Venedik'in elinde.")],
  ["Lefkoşa", 33.36, 35.17, "ven", 0, _t("Kıbrıs adası Venedik'in elinde.")],
  ["Korfu", 19.92, 39.62, "ven", 2, _t("1537'de Osmanlı kuşattı, alamadı.")],
  ["Roma", 12.5, 41.9, "pap", 1, _t("Papanın şehri.")],
  ["Napoli", 14.25, 40.85, "isp", 0, _t("İspanya kralının naibi yönetir.")],
  ["Palermo", 13.36, 38.12, "isp", 0, _t("Sicilya İspanya'nın elinde.")],
  ["Floransa", 11.25, 43.77, "tos", 1, _t("Medici dükünün şehri.")],
  ["Cenova", 8.93, 44.41, "cen", 1, _t("Bankerler ve kadırgalar şehri.")],
  ["Milano", 9.19, 45.46, "isp", 0, _t("İspanya'nın elindeki dükalık.")],
  ["Malta", 14.51, 35.9, "mlt", 2, _t("1565'te Osmanlı kuşattı; şövalyeler dayandı.")],
  ["Madrid", -3.7, 40.42, "isp", 1, _t("II. Felipe sarayını 1561'de buraya taşıdı.")],
  ["Sevilla", -5.98, 37.39, "isp", 0, _t("Yeni Dünya'dan gelen gümüş gemilerinin limanı.")],
  ["Barselona", 2.17, 41.39, "isp", 0, _t("İspanya'nın Akdeniz limanı.")],
  ["Oran", -0.64, 35.7, "isp", 2, _t("İspanyol kalesi. 1563'te Cezayir beylerbeyi kuşattı.")],
  ["Halkulvad", 10.31, 36.82, "isp", 2, _t("Tunus'un ağzındaki İspanyol kalesi.")],
  ["Lizbon", -9.14, 38.72, "por", 1, _t("Hint gemilerinin limanı.")],
  ["Paris", 2.35, 48.86, "fra", 1, _t("Fransa kralının şehri.")],
  ["Tulon", 5.93, 43.12, "fra", 0, _t("1543-44 kışında Barbaros'un donanması burada kışladı.")],
  ["Londra", -0.13, 51.51, "ing", 1, _t("Kraliçe Elizabeth'in şehri.")],
  ["Edinburg", -3.19, 55.95, "isk", 1, _t("İskoç kraliçesinin şehri.")],
  ["Anvers", 4.4, 51.22, "isp", 0, _t("Avrupa'nın en büyük pazarı.")],
  ["Hamburg", 9.99, 53.55, "hre", 0, _t("Hansa tüccarlarının şehri.")],
  ["Augsburg", 10.9, 48.37, "hre", 0, _t("Fugger bankerlerinin şehri.")],
  ["Kopenhag", 12.57, 55.68, "dan", 1, _t("Danimarka kralının şehri.")],
  ["Stokholm", 18.07, 59.33, "isv", 1, _t("İsveç kralının şehri.")],
  ["Fes", -5.0, 34.03, "fas", 1, _t("Sadî sultanının şehri.")],
  ["Merakeş", -7.99, 31.63, "fas", 0, _t("Fas'ın güneyindeki eski payitaht.")],
  ["Tunus", 10.17, 36.8, "tun", 1, _t("Hafsî sultanının şehri.")],
  ["Sennar", 33.63, 13.55, "funj", 1, _t("Funj sultanlarının şehri.")],
  // savaş yerleri (geçmiş)
  ["Mohaç 1526", 18.68, 45.99, "osm", 3, _t("1526 Mohaç Meydan Muharebesi: Kanuni Macar ordusunu iki saatte dağıttı.")],
  ["Çaldıran 1514", 44.0, 39.1, "osm", 3, _t("1514 Çaldıran zaferi: Yavuz Sultan Selim Şah İsmail'i yendi.")],
  ["Mercidabık 1516", 37.3, 36.6, "osm", 3, _t("1516 Mercidabık zaferi: Memlûk sultanı Kansu Gavri savaş meydanında öldü.")],
  ["Preveze 1538", 20.75, 38.96, "osm", 3, _t("1538 Preveze zaferi: Barbaros Hayreddin Paşa Haçlı donanmasını yendi.")],
  ["Cerbe 1560", 10.86, 33.8, "osm", 3, _t("1560 Cerbe zaferi: Piyale Paşa İspanyol donanmasını bozdu.")],
  ["Timbuktu", -3.0, 16.77, "songay", 0, _t("Kumun kıyısında âlimler şehri. Medreseleri ve kitap çarşısı meşhurdur.")],
  ["Gao", -0.04, 16.27, "songay", 1, _t("Songay padişahlarının şehri, Nijer'in kıyısında.")],
  ["Kano", 8.52, 12.0, "hausa", 1, _t("Hausa şehirlerinin en büyüğü; boyalı kumaşları her yere gider.")],
  ["Gazargamu", 12.0, 13.0, "bornu", 1, _t("Bornu sultanlarının tuğla surlu şehri.")],
  ["Tatta", 67.92, 24.75, "sind", 1, _t("Sind'in şehri, İndus'un ağzında. Hint denizinin gemileri buraya uğrar.")],
  ["İsker", 67.9, 58.1, "sibir", 1, _t("Sibir hanlarının ahşap kalesi, İrtiş kıyısında.")],
  ["Semerkand", 66.96, 39.65, "ozb", 0, _t("Timur'un şehri. Uluğ Bey'in rasathanesi buradaydı.")],
  ["Hive", 60.36, 41.38, "ozb", 0, _t("Hârezm'in şehri, Ceyhun'un deltasında.")],
];
const CID = new Map(CT.map(c => [c[0], c]));
CT.forEach(c => { c.o0 = [c[3], c[4], c[5]]; });
ST.forEach(s => { s.r0 = s.r; s.x0 = s.x; });

// ============================================================ dünyadan gelen haberler: şehzade duyar, sonra odasında haritaya kendi eliyle işler
// at: kalemin işleyeceği yer; ink: haritaya düşülen el yazısı not; sigh: işlerken içinden geçen
const NEWS = {
  zig: { at: [17.79, 46.05], z: 3.2, title: _t("Zigetvar düştü"), ink: _t("fethedildi · Eylül 1566"),
    do: _t("Kalemi mürekkebe batırıp kuşatma çadırlarını kazıyorsun. Zigetvar'ın üstüne küçük bir hilal çiziyorsun; yanına titrek bir yazıyla: fethedildi."),
    sigh: () => (GS && GS.w.arcs && GS.w.arcs.husrev && GS.w.arcs.husrev.st === 3)
      ? _t("Bir kale daha. Bu kez bir adamı oradan sağ çekip aldın; Deli Hüsrev avluda kılıç sallıyor. Yine de kaç kişi o bataklıkta kaldı, bilmiyorsun. İç çekiyorsun.")
      : _t("Bir kale daha. Ferhad Ağa'nın dostu gibi kaç kişi o bataklıkta kaldı, kimse yazmaz bunu haritaya. İç çekiyorsun.") },
  kanuni: { at: [17.79, 46.05], z: 3.2, title: _t("Deden vefat etti"), ink: _t("Kanunî burada vefat etti"),
    do: _t("Kalemin Zigetvar'ın yanında duruyor. Hilalin altına ince bir kara çizgi çekiyorsun. Sonra köşedeki yazıya gidiyorsun: \"Sultan Süleyman Han devri.\" Üstünü çiziyorsun ve altına yazıyorsun: Sultan Selim Han."),
    sigh: () => _t("Bu haritayı baban sana dedenin devrinde vermişti. Şimdi o devrin üstünü kendi elinle çizdin. Bir süre kalemi bırakamıyorsun; sonra derin bir iç çekiyorsun.") },
  edirne: { date: [1568, 2], at: [16.37, 48.21], z: 2.6, title: _t("Edirne barışı"), ink: _t("1568 Edirne barışı · haraç verir"),
    do: _t("Viyana'nın altına yazıyorsun: Edirne barışı. İmparator her yıl otuz bin duka verecek."),
    sigh: () => _t("Dedenin kuşatıp alamadığı şehir, şimdi haraç veriyor. Kalemle yazmak kolay; kaç sefer, kaç ölü… İç çekiyorsun.") },
  kibris: { date: [1571, 8], at: [33.36, 35.17], z: 3.2, title: _t("Kıbrıs alındı"), ink: _t("Kıbrıs · 1571"),
    do: _t("Kıbrıs'ı Venedik'in morundan alıp kırmızıya boyuyorsun. Fırça adanın kıyısında biraz taşıyor."),
    sigh: () => _t("Magosa on bir ay dayanmış. Kalemin ucuyla adayı boyamak bir dakika sürdü. İç çekiyorsun.") },
  inebahti: { date: [1571, 10], at: [21.3, 38.4], z: 3.2, title: _t("İnebahtı"), ink: _t("İnebahtı 1571 · donanma yandı"),
    do: _t("İnebahtı'nın yanına iki kılıç çiziyorsun; sonra yanlarına küçük, yanık bir kadırga."),
    sigh: () => _t("Bu haritada zaferlere kılıç çizilir. Yenilgiye ne çizilir, bilmiyorsun. İç çekiyorsun.") },
  tunus: { date: [1574, 9], at: [10.17, 36.8], z: 3.0, title: _t("Tunus alındı"), ink: _t("Tunus · 1574"),
    do: _t("Tunus'u ve Halkulvad kalesini kırmızıya boyuyorsun. İspanyol kulesini kazıyıp yerine bir hilal koyuyorsun."),
    sigh: () => _t("Haritanın batısı da kızardı. Babanın devri böyle geçiyor: senin kalemin, onların kılıcı. İç çekiyorsun.") },
};
const NEWS_ORDER = Object.keys(NEWS);
const MS = () => { if (!GS || !GS.w) return { done: [], pend: [] }; if (!GS.w.harita) GS.w.harita = { done: [], pend: [] }; return GS.w.harita; };
const marked = id => MS().done.includes(id);
// Şehzade bir haberi duydu: haritaya işlenmeyi bekler
export function mapLearn(id) { const m = MS(); if (NEWS[id] && !m.done.includes(id) && !m.pend.includes(id)) m.pend.push(id); }
function checkDates() {
  if (!GS) return;
  if (GS.w && GS.w.chapter >= 3) { mapLearn("zig"); mapLearn("kanuni"); }   // bu sürümden önceki kayıtlar
  const d = dateFor(dayIndex());
  for (const id of NEWS_ORDER) { const n = NEWS[id]; if (n.date && (d.y > n.date[0] || (d.y === n.date[0] && d.mo >= n.date[1]))) mapLearn(id); }
}
export function mapPending() { checkDates(); const m = MS(); return NEWS_ORDER.filter(id => m.pend.includes(id)); }
export const mapNewsTitle = id => NEWS[id] ? NEWS[id].title : id;
export const mapSigh = id => NEWS[id] ? NEWS[id].sigh() : "";
// Haritanın bugünkü hâli: işlenmiş haberlere göre şehirler ve hükümdarlar
function applyMarks() {
  CT.forEach(c => { [c[3], c[4], c[5]] = c.o0; });
  ST.forEach(s => { s.r = s.r0; s.x = s.x0; });
  const city = (n, o, t, x) => { const c = CID.get(n); if (c) { c[3] = o; c[4] = t; if (x) c[5] = x; } };
  if (marked("zig")) city("Zigetvar", "osm", 2, _t("Eylül 1566'da düştü. Nikola Zrinski son hücumda öldü."));
  if (marked("kanuni")) {
    const o = ST[OSM - 1]; o.r = _t("Sultan Selim Han");
    o.x = _t("Üç kıtaya yayılan devlet. Kanunî Sultan Süleyman 1566'da Zigetvar önlerinde vefat etti; tahtta oğlu II. Selim var.");
    const z = CID.get("Zigetvar"); if (z) z[5] = _t("Eylül 1566'da düştü. Dedin Kanunî Sultan Süleyman kalenin düştüğü sabaha çıkamadı.");
  }
  if (marked("edirne")) { const h = ST[SID.hab - 1]; h.x = h.x0 + " " + _t("1568 Edirne barışından beri padişaha haraç verir."); }
  if (marked("kibris")) city("Lefkoşa", "osm", 0, _t("Kıbrıs 1571'de Lala Mustafa Paşa'nın seferiyle Osmanlı'nın oldu."));
  if (marked("tunus")) { city("Tunus", "osm", 0, _t("1574'te Sinan Paşa ve Kılıç Ali Paşa aldı.")); city("Halkulvad", "osm", 2, _t("1574'te İspanyollardan alındı.")); const t = ST[SID.tun - 1]; t.x = _t("1574'ten beri Osmanlı'nın."); }
}
// Boyası değişen topraklar: [haber, devlet, halka sırası]
const REPAINT = [["kibris", "ven", 6], ["tunus", "tun", 0]];
const baseKey = () => REPAINT.filter(r => marked(r[0])).map(r => r[0]).join(",");

// 1566 Sefer-i Hümâyûn yolu
const ROUTE = [[28.98, 41.01], [26.56, 41.68], [24.75, 42.15], [23.32, 42.7], [21.9, 43.32], [20.46, 44.82], [19.6, 45.25], [18.68, 45.99], [17.79, 46.05]].map(([a, b]) => P(a, b));

const SEAS = [
  [_t("Bahr-i Siyah"), 34.0, 43.3, 15], [_t("Bahr-i Sefîd"), 18.0, 34.3, 17], [_t("Adalar Denizi"), 25.2, 39.3, 10], [_t("Bahr-i Hazar"), 50.9, 42.3, 12], [_t("Bahr-i Ahmer"), 38.2, 20.3, 11],
  [_t("Basra Körfezi"), 51.6, 27.3, 10], [_t("Bahr-i Muhît"), -11.5, 45.5, 14], [_t("Baltık Denizi"), 19.5, 56.0, 11], [_t("Şimal Denizi"), 3.5, 56.3, 11], [_t("Adriya"), 15.4, 42.9, 9], [_t("Azak Denizi"), 36.6, 46.15, 8], [_t("Bahr-i Umman"), 62.5, 19.5, 12],
];
const REGIONS = [
  [_t("Rumeli"), 24.2, 42.2], [_t("Anadolu"), 31.0, 39.4], [_t("Bosna"), 17.6, 44.4], [_t("Mora"), 22.1, 37.4], [_t("Budin"), 19.4, 46.7], [_t("Mısır"), 30.0, 26.6], [_t("Şam"), 37.6, 34.8], [_t("Irak-ı Arab"), 44.4, 31.8], [_t("Kürdistan"), 42.6, 37.3],
  [_t("Yemen"), 44.6, 14.6], [_t("Hicaz"), 40.0, 23.2], [_t("Necd çölü"), 45.5, 24.2], [_t("Trablusgarp"), 15.2, 30.4], [_t("Cezayir-i Garb"), 3.4, 34.2], [_t("Habeş"), 41.2, 15.6], [_t("Lahsa"), 48.6, 26.7], [_t("Çerkes"), 39.4, 44.6], [_t("Deşt-i Kıpçak"), 37.0, 49.6], [_t("Flandre"), 4.6, 51.0], [_t("İrlanda"), -8.0, 53.2],
];

// ============================================================ geometri yardımcıları
function scanFill(grid, gw, gh, pts, val) {   // çift-tek kuralıyla çokgen doldur (ızgara koordinatı)
  let y0 = Infinity, y1 = -Infinity; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  y0 = Math.max(0, Math.floor(y0)); y1 = Math.min(gh - 1, Math.ceil(y1));
  const xs = [];
  for (let y = y0; y <= y1; y++) {
    const yc = y + 0.5; xs.length = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > yc) !== (b[1] > yc)) xs.push(a[0] + (yc - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const xa = Math.max(0, Math.round(xs[k])), xb = Math.min(gw, Math.round(xs[k + 1]));
      grid.fill(val, y * gw + xa, y * gw + xb);
    }
  }
}
function pathOf(ctx, rings, k) { ctx.beginPath(); for (const r of rings) { r.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k); }); ctx.closePath(); } }
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ============================================================ vektör sınırlar
// Devlet ızgarasındaki piksel kenarlarını zincirleyip sadeleştirir; çizgi her yakınlıkta keskin kalır.
function traceBorders() {
  const CW = BW + 1, adj = new Map();
  const add = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
  // denize çok yakın sahipsiz kara şeritleri (poligonun kıyıya tam oturmadığı yerler) sınır sayılmaz
  const SD = new Uint8Array(BW * BH).fill(255);
  for (let i = 0; i < SD.length; i++) if (!LANDM[i]) SD[i] = 0;
  for (let y = 1; y < BH; y++) for (let x = 1; x < BW - 1; x++) { const i = y * BW + x; SD[i] = Math.min(SD[i], SD[i - 1] + 1, SD[i - BW] + 1, SD[i - BW - 1] + 1, SD[i - BW + 1] + 1); }
  for (let y = BH - 2; y >= 0; y--) for (let x = BW - 2; x >= 1; x--) { const i = y * BW + x; SD[i] = Math.min(SD[i], SD[i + 1] + 1, SD[i + BW] + 1, SD[i + BW + 1] + 1, SD[i + BW - 1] + 1); }
  const NEAR = Math.round(9 * S);
  const diff = (i, j) => LANDM[i] && LANDM[j] && IDG[i] !== IDG[j] && (IDG[i] && IDG[j] || SD[IDG[i] ? j : i] > NEAR);
  for (let y = 1; y < BH; y++) for (let x = 0; x < BW; x++) { const i = y * BW + x; if (diff(i, i - BW)) add(y * CW + x, y * CW + x + 1); }
  for (let y = 0; y < BH; y++) for (let x = 1; x < BW; x++) { const i = y * BW + x; if (diff(i, i - 1)) add(y * CW + x, (y + 1) * CW + x); }
  const used = new Set(), ek = (a, b) => a < b ? a * 4e6 + b : b * 4e6 + a, out = [];
  const walk = (start, next) => {
    const pts = [start]; let prev = start, cur = next; used.add(ek(start, next));
    for (;;) {
      pts.push(cur);
      const nb = adj.get(cur); if (nb.length !== 2) break;
      const nx = nb[0] === prev ? nb[1] : nb[0]; const k = ek(cur, nx); if (used.has(k)) break;
      used.add(k); prev = cur; cur = nx;
    }
    return pts;
  };
  for (const [v, nb] of adj) if (nb.length !== 2) for (const n of nb) if (!used.has(ek(v, n))) out.push(walk(v, n));
  for (const [v, nb] of adj) for (const n of nb) if (!used.has(ek(v, n))) out.push(walk(v, n));   // kapalı halkalar
  const dp = (P, eps) => {   // Douglas-Peucker
    if (P.length < 3) return P;
    const keep = new Uint8Array(P.length); keep[0] = keep[P.length - 1] = 1; const st = [[0, P.length - 1]];
    while (st.length) { const [a, b] = st.pop(); const [ax, ay] = P[a], [bx, by] = P[b], L = Math.hypot(bx - ax, by - ay) || 1; let m = -1, md = eps;
      for (let i = a + 1; i < b; i++) { const d = Math.abs((bx - ax) * (ay - P[i][1]) - (ax - P[i][0]) * (by - ay)) / L; if (d > md) { md = d; m = i; } }
      if (m > 0) { keep[m] = 1; st.push([a, m], [m, b]); } }
    return P.filter((_, i) => keep[i]);
  };
  const chaikin = P => { if (P.length < 3) return P; const o = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1]; o.push([ax * .75 + bx * .25, ay * .75 + by * .25], [ax * .25 + bx * .75, ay * .25 + by * .75]); } o.push(P[P.length - 1]); return o; };
  return out.filter(p => p.length > 3).map(p => chaikin(dp(p.map(v => [(v % CW) / S, Math.floor(v / CW) / S]), 0.9)));
}
function drawBorders(c) {
  if (!BORD.length) return;
  c.save(); c.lineJoin = "round"; c.lineCap = "round";
  const path = new Path2D();
  for (const P of BORD) P.forEach(([x, y], i) => { const [sx, sy] = w2s(x, y); i ? path.lineTo(sx, sy) : path.moveTo(sx, sy); });
  const k = Math.min(1.6, Math.max(.9, U.cam.z / fitZ()));
  c.strokeStyle = "rgba(250,240,215,.55)"; c.lineWidth = 3.2 * k; c.stroke(path);
  c.strokeStyle = "rgba(70,40,25,.92)"; c.lineWidth = 1.3 * k; c.stroke(path);
  c.restore();
}

// ============================================================ sabit katman (bir kez çizilir)
let BASE = null, IDG = null, LANDM = null, BORD = [];
function buildBase() {
  const cv = document.createElement("canvas"); cv.width = BW; cv.height = BH;
  const b = cv.getContext("2d");
  const R = rng(1566);
  // deniz
  const sg = b.createLinearGradient(0, 0, BW, BH); sg.addColorStop(0, "#b9cfc2"); sg.addColorStop(1, "#a3bfb4");
  b.fillStyle = sg; b.fillRect(0, 0, BW, BH);
  // portolan pusula hatları
  b.lineWidth = 0.7 * S;
  for (const [lo, la] of [[-8, 44], [4, 38.5], [19.5, 34.0], [33, 43.4], [51, 41.6], [61, 18], [8, 57], [38, 18]]) {
    const [x, y] = P(lo, la);
    for (let i = 0; i < 32; i++) {
      const a = i * TAU / 32;
      b.strokeStyle = i % 8 === 0 ? "rgba(140,50,40,.16)" : i % 4 === 0 ? "rgba(40,80,60,.13)" : i % 2 ? "rgba(60,80,90,.06)" : "rgba(160,120,50,.10)";
      b.beginPath(); b.moveTo(x * S, y * S); b.lineTo((x + Math.cos(a) * 2400) * S, (y + Math.sin(a) * 2400) * S); b.stroke();
    }
  }
  // kara yolu
  const land = new Path2D(); for (const r of LAND) r.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? land.lineTo(x * S, y * S) : land.moveTo(x * S, y * S); });
  // kıyı halkaları (gravür üslubu)
  b.lineJoin = "round";
  for (let i = 7; i >= 1; i--) { b.lineWidth = i * 3.4 * S; b.strokeStyle = i % 2 ? "rgba(70,110,115,.10)" : "rgba(235,238,222,.30)"; b.stroke(land); }
  // kara
  b.fillStyle = "#ecdcb4"; b.fill(land, "evenodd");
  // kara maskesi ve devlet ızgarası
  const lm = document.createElement("canvas"); lm.width = BW; lm.height = BH; const lc = lm.getContext("2d");
  lc.fillStyle = "#000"; lc.fill(land, "evenodd");
  lc.globalCompositeOperation = "destination-out"; pathOf(lc, LAKES, S); lc.fill("evenodd");
  const la = lc.getImageData(0, 0, BW, BH).data;
  LANDM = new Uint8Array(BW * BH); for (let i = 0; i < LANDM.length; i++) LANDM[i] = la[i * 4 + 3] > 110 ? 1 : 0;
  IDG = new Uint8Array(BW * BH);
  for (const s of ST) for (const poly of s.sp) scanFill(IDG, BW, BH, poly.map(([lo, la2]) => { const [x, y] = P(lo, la2); return [x * S, y * S]; }), s.k);
  for (const [id, st, ri] of REPAINT) if (marked(id)) scanFill(IDG, BW, BH, ST[SID[st] - 1].sp[ri].map(([lo, la2]) => { const [x, y] = P(lo, la2); return [x * S, y * S]; }), OSM);
  for (let i = 0; i < IDG.length; i++) if (!LANDM[i]) IDG[i] = 0;
  // sınırdan uzaklık (kenar boyası için)
  const D = new Uint16Array(BW * BH).fill(999);
  for (let y = 1; y < BH - 1; y++) for (let x = 1; x < BW - 1; x++) {
    const i = y * BW + x, id = IDG[i]; if (!LANDM[i]) continue;
    for (const j of [i - 1, i + 1, i - BW, i + BW]) if (LANDM[j] && IDG[j] !== id) { D[i] = 0; break; }
  }
  for (let y = 1; y < BH; y++) for (let x = 1; x < BW - 1; x++) { const i = y * BW + x; D[i] = Math.min(D[i], D[i - 1] + 10, D[i - BW] + 10, D[i - BW - 1] + 14, D[i - BW + 1] + 14); }
  for (let y = BH - 2; y >= 0; y--) for (let x = BW - 2; x >= 1; x--) { const i = y * BW + x; D[i] = Math.min(D[i], D[i + 1] + 10, D[i + BW] + 10, D[i + BW + 1] + 14, D[i + BW - 1] + 14); }
  BORD = traceBorders();
  // devlet boyası: içi açık, sınır boyunca koyu bir şerit (elle boyanmış harita gibi)
  const tl = b.createImageData(BW, BH), td = tl.data;
  const COLS = [null, ...ST.map(s => hex(s.c))], VAS = [0, ...ST.map(s => s.v ? 1 : 0)], OC = hex("#b9473a");
  const BAND = 7 * S * 10;
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
    const i = y * BW + x, id = IDG[i]; if (!id) continue;
    const c = COLS[id], d = D[i], o = i * 4;
    let a = id === OSM ? 0.30 : 0.22;
    if (d < BAND) a += (id === OSM ? 0.42 : 0.34) * (1 - d / BAND) ** 1.6;
    let col = c;
    if (VAS[id] && ((x + y) % Math.round(9 * S)) < 2 * S) { col = OC; a = Math.max(a, 0.55); }
    td[o] = col[0]; td[o + 1] = col[1]; td[o + 2] = col[2]; td[o + 3] = Math.round(a * 255);
  }
  const tc = document.createElement("canvas"); tc.width = BW; tc.height = BH; tc.getContext("2d").putImageData(tl, 0, 0);
  b.save(); b.filter = `blur(${(0.5 * S).toFixed(2)}px)`; b.drawImage(tc, 0, 0); b.filter = "none"; b.restore();   // sınır çizgisi artık vektör (drawBorders)
  // kâğıt dokusu (karada)
  b.save(); b.clip(land, "evenodd");
  for (let i = 0; i < 9000; i++) { const x = R() * BW, y = R() * BH; b.fillStyle = R() < .5 ? "rgba(120,90,50,.07)" : "rgba(255,250,235,.12)"; b.fillRect(x, y, 1.2 * S + R() * 3 * S, 0.8 * S); }
  // çöl noktaları
  b.fillStyle = "rgba(150,110,60,.35)";
  for (const [lo, la2] of [[0, 28], [6, 28], [12, 28], [18, 27], [24, 27], [28, 23], [22, 22], [14, 23], [5, 23], [-5, 25], [-9, 26], [-2, 30], [8, 31.5], [20, 29], [26, 28], [42, 28], [46, 24], [50, 20], [44, 20], [38, 28], [40, 32], [43, 30], [54, 20], [36, 17], [56, 33], [60, 31], [58, 40], [62, 42], [55, 43], [48, 22], [52, 23], [30, 24], [32, 20]]) {
    const [cx, cy] = P(lo, la2);
    for (let k = 0; k < 60; k++) { const a = R() * TAU, r = R() * 60; b.fillRect((cx + Math.cos(a) * r) * S, (cy + Math.sin(a) * r * .6) * S, 1.1 * S, 1.1 * S); }
  }
  // dağlar (mürekkep hachure)
  const MT = [[7, 46.2], [8.5, 46.4], [10, 46.5], [12, 46.9], [13.5, 47.2], [15, 47.3], [6.5, 45.3], [24, 47.5], [25.5, 46.2], [23, 45.5], [22.4, 48.6], [20, 49.2], [18.5, 43.6], [20, 42.5], [21.5, 41.3], [23.5, 42.0], [25, 42.6], [22, 39.5], [30, 37.4], [32, 37.0], [34.5, 37.4], [36, 38.0], [38, 38.6], [40, 39.6], [42, 40.2], [43.5, 37.8], [45.5, 36.5], [47, 34.5], [48.5, 33], [50.5, 31.5],
    [52, 30.5], [41, 42.8], [43.5, 42.6], [45.5, 41.9], [33, 41.2], [36.5, 40.6], [-0.5, 42.6], [1.5, 42.6], [-4, 40.5], [-3.5, 37.1], [-6, 31.6], [-4.5, 32.6], [-2.5, 33.6], [5, 36.1], [3.5, 35.4], [53, 36.3], [51.5, 36.1], [58, 37.2], [13.5, 42.3], [15.5, 40.6], [11, 44.0], [39.8, 12.0], [38, 10], [38.5, 13.2], [44, 15.0], [43.5, 17.5], [35.8, 33.8], [36.4, 35.2], [9, 62], [10, 61], [8.5, 60], [7.5, 61.5], [16, 63]];
  b.lineCap = "round";
  for (const [lo, la2] of MT) {
    const [cx, cy] = P(lo, la2);
    for (let k = 0; k < 3; k++) {
      const x = (cx + (k - 1) * 8 + (R() - .5) * 4) * S, y = (cy + (R() - .5) * 5 + (k === 1 ? -2 : 0)) * S, s = (3.8 + R() * 1.6 + (k === 1 ? 1.3 : 0)) * S, px = x - s * .08;
      b.fillStyle = "rgba(226,206,160,.9)"; b.beginPath(); b.moveTo(x - s, y + s * .45); b.quadraticCurveTo(x - s * .45, y - s * .2, px, y - s * .85); b.quadraticCurveTo(x + s * .45, y - s * .2, x + s, y + s * .45); b.closePath(); b.fill();
      b.fillStyle = "rgba(115,85,50,.38)"; b.beginPath(); b.moveTo(px, y - s * .85); b.quadraticCurveTo(x + s * .45, y - s * .2, x + s, y + s * .45); b.lineTo(x + s * .15, y + s * .45); b.quadraticCurveTo(x + s * .05, y - s * .2, px, y - s * .85); b.fill();
      b.strokeStyle = "rgba(70,50,30,.8)"; b.lineWidth = 0.75 * S; b.beginPath(); b.moveTo(x - s, y + s * .45); b.quadraticCurveTo(x - s * .45, y - s * .2, px, y - s * .85); b.quadraticCurveTo(x + s * .45, y - s * .2, x + s, y + s * .45); b.stroke();
    }
  }
  // ormanlar
  for (const [lo, la2] of [[28, 57], [33, 57.5], [36, 58.5], [42, 58.5], [46, 57.5], [34, 53.5], [27, 52], [24, 53], [20, 53.3], [30, 55.5], [42, 54.5], [47, 54.5], [26, 60.5], [16, 60.6], [10, 51], [12, 52.8], [15, 49], [22, 51], [8, 49], [3, 46.5], [0, 47], [-2, 52.8], [38, 60.5], [52, 56.5], [18, 45.6], [26, 46.8], [31, 41.0], [41.5, 41.2]]) {
    const [cx, cy] = P(lo, la2);
    for (let k = 0; k < 6; k++) {
      const x = (cx + (R() - .5) * 46) * S, y = (cy + (R() - .5) * 26) * S, s = (2.4 + R() * 1.2) * S;
      b.fillStyle = "rgba(70,100,60,.42)"; b.beginPath(); b.arc(x, y - s, s, 0, TAU); b.fill();
      b.strokeStyle = "rgba(60,45,30,.7)"; b.lineWidth = .8 * S; b.beginPath(); b.moveTo(x, y); b.lineTo(x, y - s * .4); b.stroke();
    }
  }
  b.restore();
  // nehirler
  b.strokeStyle = "rgba(70,120,140,.8)"; b.lineWidth = 0.75 * S; b.lineCap = "round"; b.lineJoin = "round";
  for (const r of RIVERS) { b.beginPath(); r.forEach(([lo, la2], i) => { const [x, y] = P(lo, la2); i ? b.lineTo(x * S, y * S) : b.moveTo(x * S, y * S); }); b.stroke(); }
  // göller
  pathOf(b, LAKES, S); b.fillStyle = "#b3cbbf"; b.fill("evenodd"); b.strokeStyle = "rgba(60,70,60,.7)"; b.lineWidth = .9 * S; b.stroke();
  // kıyı çizgisi
  b.strokeStyle = "rgba(70,52,34,.9)"; b.lineWidth = 1.15 * S; b.stroke(land);
  // deniz dalga işaretleri
  b.strokeStyle = "rgba(60,95,100,.35)"; b.lineWidth = 0.9 * S;
  for (let i = 0; i < 520; i++) {
    const x = R() * BW, y = R() * BH, ix = Math.floor(x), iy = Math.floor(y);
    if (LANDM[iy * BW + ix] || LANDM[Math.min(BH - 1, iy + 8) * BW + ix] || LANDM[iy * BW + Math.min(BW - 1, ix + 12)]) continue;
    b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + 4 * S, y - 3 * S, x + 8 * S, y); b.quadraticCurveTo(x + 12 * S, y + 3 * S, x + 16 * S, y); b.stroke();
  }
  // eski kâğıt lekeleri ve kenar kararması
  for (let i = 0; i < 26; i++) { const x = R() * BW, y = R() * BH, r = (40 + R() * 160) * S; const g = b.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(140,100,50,.06)"); g.addColorStop(1, "rgba(140,100,50,0)"); b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2); }
  const vg = b.createRadialGradient(BW / 2, BH / 2, BW * .3, BW / 2, BH / 2, BW * .78); vg.addColorStop(0, "rgba(90,60,30,0)"); vg.addColorStop(1, "rgba(90,60,30,.35)");
  b.fillStyle = vg; b.fillRect(0, 0, BW, BH);
  BASE = cv; BASE.key = baseKey();
}

// ============================================================ bilinmez diyarlar (sis)
// Her diyar için kendi küçük katmanı: eski kâğıt rengi, yumuşak kenar, hafif tarama. Diyar öğrenilince solar.
const FOGL = FOG.map(f => {
  const pts = f.p.map(([lo, la]) => P(lo, la));
  const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), m = 40;
  return { f, pts, x0: Math.min(...xs) - m, y0: Math.min(...ys) - m, x1: Math.max(...xs) + m, y1: Math.max(...ys) + m, cv: null };
});
function inPoly(x, y, pts) { let o = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; }
// görünür sis: bilinmeyen ya da şu an solmakta olan diyar
const fogVisible = L => !diyarKnown(L.f.id) || (U.fogFade && U.fogFade.ids.includes(L.f.id) && ((performance.now() - U.t0) / 1000 - U.fogFade.t) < 1.2);
function fogAt(lon, lat) { const [x, y] = P(lon, lat); for (const L of FOGL) if (fogVisible(L) && inPoly(x, y, L.pts)) return L.f; return null; }
function fogLayer(L) {
  if (L.cv) return L.cv;
  const w = Math.ceil((L.x1 - L.x0) * S), h = Math.ceil((L.y1 - L.y0) * S), cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d"), R = rng(L.f.id.length * 977);
  const path = new Path2D(); L.pts.forEach(([x, y], i) => { const px = (x - L.x0) * S, py = (y - L.y0) * S; i ? path.lineTo(px, py) : path.moveTo(px, py); }); path.closePath();
  g.filter = `blur(${(9 * S).toFixed(1)}px)`; g.fillStyle = "#e6d5ab"; g.fill(path); g.filter = "none";
  g.save(); g.clip(path);
  g.fillStyle = "rgba(233,219,180,.9)"; g.fill(path);
  g.strokeStyle = "rgba(120,88,50,.13)"; g.lineWidth = 1 * S;
  for (let k = -h; k < w; k += 7 * S) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h * .6, h); g.stroke(); }
  for (let i = 0; i < 700; i++) { g.fillStyle = R() < .5 ? "rgba(120,90,50,.08)" : "rgba(255,250,235,.16)"; g.fillRect(R() * w, R() * h, 1.2 * S + R() * 3 * S, .8 * S); }
  g.restore();
  // kenarda kalemle bırakılmış kesik çizgi
  g.setLineDash([5 * S, 6 * S]); g.strokeStyle = "rgba(90,60,30,.45)"; g.lineWidth = 1.1 * S; g.stroke(path);
  return (L.cv = cv);
}
function drawFog(c, t, z, fz) {
  const ls = Math.min(1.4, Math.max(.8, z / fz / 1.5));
  for (const L of FOGL) {
    const known = diyarKnown(L.f.id), fading = U.fogFade && U.fogFade.ids.includes(L.f.id);
    let a = 1;
    if (known) { if (!fading) continue; a = 1 - Math.min(1, Math.max(0, (t - U.fogFade.t) / 1.8)); if (a <= 0) continue; }
    const [sx, sy] = w2s(L.x0, L.y0);
    c.save(); c.globalAlpha = a; c.drawImage(fogLayer(L), sx, sy, (L.x1 - L.x0) * z, (L.y1 - L.y0) * z);
    const [lx, ly] = w2s(...P(L.f.l[0], L.f.l[1]));
    c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
    c.font = `italic 600 ${Math.round(14 * ls)}px "Cormorant Garamond",Georgia,serif`; c.lineWidth = 3; c.strokeStyle = "rgba(240,228,196,.8)"; c.fillStyle = "rgba(70,45,25,.8)";
    c.strokeText(L.f.n, lx, ly); c.fillText(L.f.n, lx, ly);
    c.font = `italic 500 ${Math.round(11 * ls)}px "Cormorant Garamond",Georgia,serif`; c.fillStyle = "rgba(90,60,35,.75)";
    c.fillText(_t("bilinmez diyar"), lx, ly + 15 * ls);
    c.font = `700 ${Math.round(22 * ls)}px "Cormorant Garamond",Georgia,serif`; c.fillStyle = "rgba(110,26,18,.55)"; c.fillText("?", lx, ly - 20 * ls);
    c.restore();
  }
}

// ============================================================ ekran
const U = { open: false, cv: null, ctx: null, w: 0, h: 0, dpr: 1, cam: { x: 0, y: 0, z: 1 }, t0: 0, sel: null, ptr: new Map(), drag: null, onClose: null, raf: 0, tgt: null };
const el = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function ensureDom() {
  if (el("hm")) return;
  const d = document.createElement("div"); d.id = "hm"; d.hidden = true;
  d.innerHTML = `<canvas id="hm-cv"></canvas>
  <div id="hm-cart"><small>${esc(_t("Babanın hediyesi"))}</small><b>${esc(_t("Memâlik-i Mahrûse ve Etrâfı"))}</b><span>${esc(_t("Eylül 1566 · Sultan Süleyman Han devri"))}</span></div>
  <button type="button" id="hm-back" class="b">← ${esc(_t("Geri dön"))}</button>
  <div id="hm-zoom"><button type="button" data-hm="in" aria-label="+">+</button><button type="button" data-hm="out" aria-label="−">−</button><button type="button" data-hm="home" title="${esc(_t("Kütahya"))}">⌖</button></div>
  <button type="button" id="hm-legbtn" data-hm="leg">${esc(_t("İşaretler"))}</button>
  <div id="hm-leg" hidden>
    <p><i class="sw" style="background:#b9473a"></i>${esc(_t("Osmanlı memleketi"))}</p>
    <p><i class="sw hatch"></i>${esc(_t("Osmanlı'ya bağlı (haraç verir)"))}</p>
    <p><i class="ln"></i>${esc(_t("1566 seferinin yolu"))}</p>
    <p><b class="gl">☪</b>${esc(_t("Osmanlı şehri"))} &nbsp; <b class="gl">♜</b>${esc(_t("yabancı şehir"))}</p>
    <p><b class="gl">⚔</b>${esc(_t("Meşhur savaş yeri"))}</p>
    <p><i class="sw fog"></i>${esc(_t("Bilinmez diyar: sarayda soran, okuyan öğrenir"))}</p>
    <p class="hint">${esc(_t("Bir şehre ya da memlekete dokun."))}</p>
  </div>
  <div id="hm-card" hidden></div>`;
  document.body.appendChild(d);
  U.cv = el("hm-cv"); U.ctx = U.cv.getContext("2d");
  el("hm-back").addEventListener("click", closeHarita);
  d.addEventListener("click", e => {
    const b = e.target.closest("[data-hm]"); if (!b) return;
    const a = b.dataset.hm;
    if (a === "in") zoomAt(U.w / 2, U.h / 2, 1.35);
    else if (a === "out") zoomAt(U.w / 2, U.h / 2, 1 / 1.35);
    else if (a === "home") flyTo(29.98, 39.42, Math.max(U.cam.z, fitZ() * 2.4));
    else if (a === "leg") el("hm-leg").hidden = !el("hm-leg").hidden;
    else if (a === "x") { U.sel = null; el("hm-card").hidden = true; }
    else if (a === "next") markStep();
  });
  const cv = U.cv;
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); U.ptr.set(e.pointerId, [e.offsetX, e.offsetY]); U.drag = { x: e.offsetX, y: e.offsetY, moved: 0, pinch: U.ptr.size === 2 ? pinchD() : 0, z: U.cam.z }; U.tgt = null; });
  cv.addEventListener("pointermove", e => {
    if (!U.ptr.has(e.pointerId) || !U.drag) return;
    const [px, py] = U.ptr.get(e.pointerId); U.ptr.set(e.pointerId, [e.offsetX, e.offsetY]);
    if (U.ptr.size === 2) { const d = pinchD(); if (U.drag.pinch) { const [mx, my] = mid(); zoomAt(mx, my, d / U.drag.pinch * U.drag.z / U.cam.z); } U.drag.moved += 99; return; }
    const dx = e.offsetX - px, dy = e.offsetY - py; U.drag.moved += Math.abs(dx) + Math.abs(dy);
    U.cam.x -= dx / U.cam.z; U.cam.y -= dy / U.cam.z; clampCam();
  });
  const up = e => {
    const dr = U.drag; U.ptr.delete(e.pointerId);
    if (U.ptr.size === 0) { if (dr && dr.moved < 8) tap(e.offsetX, e.offsetY); U.drag = null; }
    else if (U.ptr.size === 1) { const [p] = [...U.ptr.values()]; U.drag = { x: p[0], y: p[1], moved: 99, pinch: 0, z: U.cam.z }; }
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  window.addEventListener("resize", () => { if (U.open) resize(); });
  window.addEventListener("keydown", e => { if (U.open && e.key === "Escape") { e.stopPropagation(); closeHarita(); } }, true);
}
const pinchD = () => { const [a, b] = [...U.ptr.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
const mid = () => { const [a, b] = [...U.ptr.values()]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
const fitZ = () => Math.max(U.w / W, U.h / H);
function clampCam() {
  const z = U.cam.z = Math.min(fitZ() * 5, Math.max(fitZ(), U.cam.z));
  const hw = U.w / 2 / z, hh = U.h / 2 / z;
  U.cam.x = Math.min(W - hw, Math.max(hw, U.cam.x)); U.cam.y = Math.min(H - hh, Math.max(hh, U.cam.y));
}
function zoomAt(sx, sy, f) { const [wx, wy] = s2w(sx, sy); U.cam.z *= f; clampCam(); const [nx, ny] = s2w(sx, sy); U.cam.x += wx - nx; U.cam.y += wy - ny; clampCam(); U.tgt = null; }
function flyTo(lon, lat, z) { const [x, y] = P(lon, lat); U.tgt = { x, y, z }; }
const s2w = (sx, sy) => [(sx - U.w / 2) / U.cam.z + U.cam.x, (sy - U.h / 2) / U.cam.z + U.cam.y];
const w2s = (x, y) => [(x - U.cam.x) * U.cam.z + U.w / 2, (y - U.cam.y) * U.cam.z + U.h / 2];
function resize() {
  U.dpr = Math.min(2, window.devicePixelRatio || 1); U.w = window.innerWidth; U.h = window.innerHeight;
  U.cv.width = Math.round(U.w * U.dpr); U.cv.height = Math.round(U.h * U.dpr); U.cv.style.width = U.w + "px"; U.cv.style.height = U.h + "px";
  clampCam();
}

function tap(sx, sy) {
  if (U.marking) return;
  let best = null, bd = 18;
  for (const c of CT) { if (!cityVisible(c) || fogAt(c[1], c[2])) continue; const [x, y] = w2s(...P(c[1], c[2])); const d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = c; } }
  if (best) return showCity(best);
  const [wx, wy] = s2w(sx, sy), gx = Math.round(wx * S), gy = Math.round(wy * S);
  const fg = fogAt(wx / KX + LON0, LAT1 - wy / KY);
  if (fg) { U.sel = { fog: fg.id }; card(fg.n, _t("Bilinmez diyar"), _t("Haritacı burayı boş bırakmış. ") + fg.hint); return; }
  if (gx < 0 || gy < 0 || gx >= BW || gy >= BH) return;
  const id = IDG[gy * BW + gx];
  if (!id) { U.sel = null; el("hm-card").hidden = !LANDM[gy * BW + gx] ? true : false; if (LANDM[gy * BW + gx]) card(_t("Sahipsiz topraklar"), "", _t("Göçebe boyların ve bedevi kabilelerin dolaştığı yerler.")); return; }
  const s = ST[id - 1]; U.sel = { st: s.id };
  card(s.n, s.r, s.x + (s.v ? " " + _t("(Osmanlı'ya bağlı)") : ""));
}
function showCity(c) {
  U.sel = { city: c[0] };
  const s = ST[SID[c[3]] - 1];
  const kind = c[4] === 3 ? _t("Savaş yeri") : c[4] === 4 ? _t("Kuşatma altında") : s.n;
  card(_t(c[0]), kind, c[5]);
}
function card(title, sub, body) {
  const k = el("hm-card"); k.hidden = false;
  k.innerHTML = `<button type="button" data-hm="x" aria-label="×">×</button><b>${esc(title)}</b>${sub ? `<small>${esc(sub)}</small>` : ""}<p>${esc(body)}</p>`;
}

// ============================================================ çizim
const cityVisible = c => c[4] === 1 || c[6] || c[4] === 4 || U.cam.z > fitZ() * (c[4] === 3 ? 2.6 : 1.5);
function spaced(ctx, txt, x, y, sp) {
  const ch = [...txt]; let wsum = 0; const ws = ch.map(c => { const w = ctx.measureText(c).width; wsum += w; return w; });
  let cx = x - (wsum + sp * (ch.length - 1)) / 2;
  ch.forEach((c, i) => { ctx.fillText(c, cx + ws[i] / 2, y); cx += ws[i] + sp; });
}
function glyphOsm(c, x, y, s, cap) {
  c.fillStyle = "#8f2a22"; c.strokeStyle = "#3a1a10"; c.lineWidth = 1;
  c.beginPath(); c.rect(x - s, y - s * .2, s * 2, s * .9); c.fill(); c.stroke();
  c.beginPath(); c.arc(x, y - s * .2, s * .75, Math.PI, 0); c.fill(); c.stroke();
  c.fillRect(x + s * .95, y - s * 1.5, s * .28, s * 2.2); c.strokeRect(x + s * .95, y - s * 1.5, s * .28, s * 2.2);
  c.fillStyle = "#e3c06a"; c.beginPath(); c.arc(x, y - s * 1.15, s * .18, 0, TAU); c.fill();
  if (cap) { c.fillStyle = "#8f2a22"; c.fillRect(x - s * 1.23, y - s * 1.5, s * .28, s * 2.2); c.strokeRect(x - s * 1.23, y - s * 1.5, s * .28, s * 2.2); }
}
function glyphTower(c, x, y, s, col) {
  c.fillStyle = col; c.strokeStyle = "#2c2016"; c.lineWidth = 1;
  c.beginPath(); c.moveTo(x - s * .8, y + s * .7); c.lineTo(x - s * .8, y - s * .6); c.lineTo(x - s * .45, y - s * .6); c.lineTo(x - s * .45, y - s * .9); c.lineTo(x - s * .15, y - s * .9); c.lineTo(x - s * .15, y - s * .6);
  c.lineTo(x + s * .15, y - s * .6); c.lineTo(x + s * .15, y - s * .9); c.lineTo(x + s * .45, y - s * .9); c.lineTo(x + s * .45, y - s * .6); c.lineTo(x + s * .8, y - s * .6); c.lineTo(x + s * .8, y + s * .7); c.closePath(); c.fill(); c.stroke();
}
function swords(c, x, y, s) {
  c.strokeStyle = "#3a1a10"; c.lineWidth = 1.6; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke();
  c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - s * .9, y + s * .3); c.lineTo(x - s * .3, y + s * .9); c.moveTo(x + s * .9, y + s * .3); c.lineTo(x + s * .3, y + s * .9); c.stroke();
}
function compass(c, x, y, r, t) {
  c.save(); c.translate(x, y); c.rotate(Math.sin(t * .4) * .04);
  c.strokeStyle = "rgba(60,40,25,.8)"; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, r * .82, 0, TAU); c.stroke();
  for (let i = 0; i < 16; i++) {
    const a = i * TAU / 16 - Math.PI / 2, L = i % 4 === 0 ? r * 1.15 : i % 2 === 0 ? r * .8 : r * .55, w = i % 4 === 0 ? r * .14 : r * .08;
    c.fillStyle = i % 4 === 0 ? (i === 0 ? "#8f2a22" : "#3a2a1a") : i % 2 ? "#b59a5a" : "#6a5232";
    c.beginPath(); c.moveTo(Math.cos(a) * L, Math.sin(a) * L); c.lineTo(Math.cos(a + Math.PI / 2) * w, Math.sin(a + Math.PI / 2) * w); c.lineTo(Math.cos(a - Math.PI / 2) * w, Math.sin(a - Math.PI / 2) * w); c.closePath(); c.fill();
  }
  c.fillStyle = "#e3c06a"; c.beginPath(); c.arc(0, 0, r * .1, 0, TAU); c.fill();
  c.fillStyle = "#3a2a1a"; c.font = `600 ${Math.round(r * .32)}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(_t("Şimal"), 0, -r * 1.4); c.restore();
}

// Duvardaki harita durağandır: yalnız kaydırınca, yakınlaşınca ya da kalemle bir şey işlenirken yeniden çizilir.
function draw(now) {
  if (!U.open) return;
  U.raf = requestAnimationFrame(draw);
  const t = Math.max(0, (now - U.t0) / 1000), c = U.ctx;
  const inkBusy = U.reveal && t - U.reveal.t < 2.2, fogBusy = U.fogFade && t - U.fogFade.t < 2.4;
  const key = [U.cam.x, U.cam.y, U.cam.z, U.w, U.h, U.sel && (U.sel.city || U.sel.st || U.sel.fog), BASE, U.dirty].join("|");
  if (!U.tgt && !inkBusy && !fogBusy && key === U.lastKey && U.lastBase === BASE) return;
  U.lastKey = key; U.lastBase = BASE;
  const z = U.cam.z, fz = fitZ();
  if (U.tgt) { const k = 0.12; U.cam.x += (U.tgt.x - U.cam.x) * k; U.cam.y += (U.tgt.y - U.cam.y) * k; U.cam.z += (U.tgt.z - U.cam.z) * k; clampCam(); if (Math.abs(U.tgt.z - U.cam.z) < .002 && Math.hypot(U.tgt.x - U.cam.x, U.tgt.y - U.cam.y) < .5) U.tgt = null; }
  c.setTransform(U.dpr, 0, 0, U.dpr, 0, 0);
  c.fillStyle = "#d9c79c"; c.fillRect(0, 0, U.w, U.h);
  // sabit katman
  const [x0, y0] = s2w(0, 0);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
  c.drawImage(BASE, x0 * S, y0 * S, U.w / z * S, U.h / z * S, 0, 0, U.w, U.h);
  drawBorders(c);
  const ls = Math.min(1.5, Math.max(.75, z / fz / 1.6));   // yazı ölçeği
  // pusula (Bahr-i Muhît'te)
  { const [x, y] = w2s(...P(-10.5, 49.5)); compass(c, x, y, 34 * Math.min(1.6, z / fz), 0); }
  // sefer yolu
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath(); ROUTE.forEach(([x, y], i) => { const [sx, sy] = w2s(x, y); i ? c.lineTo(sx, sy) : c.moveTo(sx, sy); });
  c.strokeStyle = "rgba(255,240,210,.7)"; c.lineWidth = 5; c.stroke();
  c.setLineDash([9, 7]); c.lineDashOffset = 0; c.strokeStyle = "#9a2a1e"; c.lineWidth = 2.6; c.stroke(); c.setLineDash([]);
  const zigDone = marked("zig");
  { const [mx, my] = w2s(...P(22.2, 44.1)); c.fillStyle = "#7a1e16"; c.font = `italic 600 ${Math.round(12 * ls)}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.fillText(_t("1566 Sefer-i Hümâyûn"), mx, my); }
  c.restore();
  // Zigetvar kuşatması: kalenin çevresinde otağlar (haritaya düşüşü işlenene dek)
  if (!zigDone) { const [x, y] = w2s(...P(17.79, 46.05)); const s = Math.min(1.6, z / fz) * .6;
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, tx = x + Math.cos(a) * 16 * s, ty = y + Math.sin(a) * 10 * s; c.fillStyle = k % 2 ? "#f2ead2" : "#c9473a"; c.beginPath(); c.moveTo(tx - 3.5 * s, ty + 2 * s); c.lineTo(tx, ty - 4 * s); c.lineTo(tx + 3.5 * s, ty + 2 * s); c.closePath(); c.fill(); c.strokeStyle = "#3a1a10"; c.lineWidth = .8; c.stroke(); }
  }
  drawFog(c, t, z, fz);
  // deniz adları
  c.textAlign = "center"; c.textBaseline = "middle";
  for (const [n, lo, la, sz] of SEAS) { const [x, y] = w2s(...P(lo, la)); c.font = `italic 500 ${Math.round(sz * ls)}px "Cormorant Garamond",Georgia,serif`; c.fillStyle = "rgba(35,70,80,.78)"; spaced(c, n, x, y, 2 * ls); }
  // bölge adları
  if (z > fz * 1.25) for (const [n, lo, la] of REGIONS) { if (fogAt(lo, la)) continue; const [x, y] = w2s(...P(lo, la)); c.font = `italic 600 ${Math.round(11 * ls)}px "Cormorant Garamond",Georgia,serif`; c.fillStyle = "rgba(70,45,25,.75)"; c.fillText(n, x, y); }
  // devlet adları
  for (const s of ST) {
    const [lo, la, sz] = s.l; if (sz < 10 && z < fz * 1.6) continue; if (fogAt(lo, la)) continue;
    const [x, y] = w2s(...P(lo, la));
    c.save(); c.translate(x, y); if (s.a) c.rotate(s.a);
    c.font = `700 ${Math.round(sz * ls)}px "Cormorant Garamond",Georgia,serif`;
    c.lineWidth = 3; c.strokeStyle = "rgba(240,228,196,.75)"; c.fillStyle = s.id === "osm" ? "#6e1a12" : "rgba(45,30,20,.85)";
    const txt = s.n.toLocaleUpperCase(LANG === "tr" ? "tr" : "en"), sp = Math.max(1, sz * .28 * ls);
    c.lineJoin = "round"; c.globalAlpha = .9;
    const ch = [...txt]; let wsum = 0; const ws = ch.map(q => { const w = c.measureText(q).width; wsum += w; return w; });
    let cx = -(wsum + sp * (ch.length - 1)) / 2; ch.forEach((q, i) => { c.strokeText(q, cx + ws[i] / 2, 0); c.fillText(q, cx + ws[i] / 2, 0); cx += ws[i] + sp; });
    c.restore();
  }
  // şehirler
  for (const ct of CT) {
    if (!cityVisible(ct) || fogAt(ct[1], ct[2])) continue;
    const [x, y] = w2s(...P(ct[1], ct[2])), osm = ["osm", "kir", "eflak", "bogdan", "erdel", "ragusa"].includes(ct[3]) && ct[4] !== 3, cs = Math.min(1.5, Math.max(.8, z / fz / 1.4));
    const sel = U.sel && U.sel.city === ct[0];
    if (sel) { c.strokeStyle = "#e3c06a"; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.stroke(); }
    if (ct[4] === 3) swords(c, x, y, 5 * cs);
    else if (ct[4] === 4) glyphTower(c, x, y, 7 * cs, "#c9b48a");
    else if (osm) glyphOsm(c, x, y, (ct[4] === 1 ? 5 : 3.8) * cs, ct[4] === 1);
    else glyphTower(c, x, y, (ct[4] === 1 ? 7 : 5.5) * cs, ct[4] === 2 ? "#a99a80" : "#e8dcc0");
    if (ct[6]) { c.strokeStyle = "rgba(143,42,34,.75)"; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 10, 0, TAU); c.stroke(); }
    const fs = Math.round((ct[4] === 1 ? 13 : ct[4] === 3 ? 10.5 : 11.5) * Math.min(1.35, Math.max(.85, z / fz / 1.5)));
    c.font = `${ct[4] === 3 ? "italic " : ""}${ct[4] === 1 || ct[6] ? 700 : 600} ${fs}px "Cormorant Garamond",Georgia,serif`;
    c.lineWidth = 3; c.strokeStyle = "rgba(240,228,196,.85)"; c.fillStyle = ct[6] ? "#8f2a22" : "#2a1a10";
    const nm = _t(ct[0]);
    if (ct[4] === 3) { c.textAlign = "center"; c.strokeText(nm, x, y + 14 * cs); c.fillText(nm, x, y + 14 * cs); c.textAlign = "left"; }
    else { c.textAlign = "left"; c.strokeText(nm, x + 8 * cs, y - 4); c.fillText(nm, x + 8 * cs, y - 4); }
    if (ct[6]) { c.font = `italic 600 ${fs - 1}px "Cormorant Garamond",Georgia,serif`; c.strokeText(_t("sen buradasın"), x + 8 * cs, y + 9); c.fillText(_t("sen buradasın"), x + 8 * cs, y + 9); }
  }
  inkNotes(c, t, z, fz);
  // seçili memleketin sınırı parlasın
  if (U.sel && U.sel.st) {
    const s = ST.find(q => q.id === U.sel.st); c.save(); c.beginPath();
    for (const poly of s.sp) poly.forEach(([lo, la], i) => { const [x, y] = w2s(...P(lo, la)); i ? c.lineTo(x, y) : c.moveTo(x, y); });
    c.clip("evenodd"); c.fillStyle = "rgba(255,236,170,.18)"; c.fillRect(0, 0, U.w, U.h); c.restore();
  }
  // ölçek
  { const px = 4.95 * KY * z, x = 18, y = U.h - 22; if (U.w > 520 && px < U.w * .4) { c.strokeStyle = "#3a2a1a"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + px, y); c.moveTo(x, y - 4); c.lineTo(x, y + 4); c.moveTo(x + px, y - 4); c.lineTo(x + px, y + 4); c.stroke(); c.fillStyle = "#3a2a1a"; c.font = `italic 600 12px "Cormorant Garamond",Georgia,serif`; c.textAlign = "left"; c.fillText(_t("yaklaşık 100 fersah"), x, y - 9); } }
}
// Şehzadenin kendi eliyle haritaya düştüğü notlar: koyu mürekkep, hafif eğik, yeni yazılan satır yavaşça belirir
const INK = "#2e1a0c";
function inkNotes(c, t, z, fz) {
  const cs = Math.min(1.5, Math.max(.8, z / fz / 1.4)), fs = Math.round(12.5 * Math.min(1.35, Math.max(.85, z / fz / 1.5)));
  const stack = {};
  for (const id of NEWS_ORDER) {
    if (!marked(id)) continue;
    const n = NEWS[id], [x, y] = w2s(...P(n.at[0], n.at[1]));
    const row = stack[n.at] = (stack[n.at] || 0) + 1;
    let k = 1;
    if (U.reveal && U.reveal.id === id) k = Math.max(0, Math.min(1, (t - U.reveal.t) / 1.8));
    if (k <= 0) continue;
    c.save();
    // simgeler
    if (id === "kanuni") { c.globalAlpha = k; c.strokeStyle = "#140a04"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x - 7 * cs, y + 7 * cs); c.lineTo(x + 7 * cs, y + 7 * cs); c.stroke(); c.globalAlpha = 1; }
    if (id === "inebahti") { c.globalAlpha = k; swords(c, x, y, 5 * cs); c.globalAlpha = 1; }
    // yazı: soldan sağa açılır
    c.translate(x + 8 * cs, y + 8 + row * (fs + 3)); c.rotate(-0.04);
    c.font = `italic 600 ${fs}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "left"; c.textBaseline = "alphabetic";
    const wtxt = c.measureText(n.ink).width;
    c.beginPath(); c.rect(-2, -fs * 1.2, (wtxt + 8) * k, fs * 1.8); c.clip();
    c.lineWidth = 3; c.strokeStyle = "rgba(240,228,196,.8)"; c.strokeText(n.ink, 0, 0);
    c.fillStyle = INK; c.fillText(n.ink, 0, 0);
    c.strokeStyle = "rgba(46,26,12,.55)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 3); c.quadraticCurveTo(wtxt * .5, 5, wtxt, 2.5); c.stroke();
    if (k < 1) { const px = wtxt * k; c.fillStyle = INK; c.beginPath(); c.arc(px, -fs * .3 + Math.sin(t * 20) * 2, 2, 0, TAU); c.fill(); }
    c.restore();
  }
}
function cartouche() {
  const sp = el("hm-cart") && el("hm-cart").querySelector("span"); if (!sp) return;
  sp.innerHTML = marked("kanuni")
    ? `${esc(_t("Eylül 1566"))} · <s>${esc(_t("Sultan Süleyman Han devri"))}</s> <i class="hm-hand">${esc(_t("Sultan Selim Han"))}</i>`
    : esc(_t("Eylül 1566 · Sultan Süleyman Han devri"));
}
// Kalemle işleme sırası: her haberde oraya uçulur, yazı belirir, alttaki kartta yapılan iş yazılır
function markStep() {
  const id = U.queue.shift();
  if (!id) { U.reveal = null; U.dirty = (U.dirty || 0) + 1; card(_t("Harita yeniden duvarda"), "", _t("Mürekkep kuruyor. Haritayı yeniden duvara asıyorsun.")); U.marking = false; setTimeout(() => { if (U.open && !U.marking) fogNews(diyarSeen()); }, 1400); return; }
  const n = NEWS[id], m = MS();
  m.pend = m.pend.filter(q => q !== id); if (!m.done.includes(id)) m.done.push(id);
  applyMarks(); cartouche();
  if (REPAINT.some(r => r[0] === id)) buildBase();
  U.reveal = { id, t: (performance.now() - U.t0) / 1000 + 0.9 };
  flyTo(n.at[0], n.at[1], fitZ() * n.z);
  const k = el("hm-card"); k.hidden = false;
  k.innerHTML = `<b>${esc(n.title)}</b><small>${esc(_t("Kalemi mürekkebe batırıyorsun"))}</small><p>${esc(n.do)}</p><p class="hm-sigh">${esc(n.sigh())}</p>
    <button type="button" class="b hm-next" data-hm="next">${esc(U.queue.length ? _t("Sonraki haber") : _t("Bitir"))}</button>`;
}

// ============================================================ dışa açık
export function openHarita(o = {}) {
  ensureDom();
  applyMarks();
  if (!BASE || BASE.key !== baseKey()) buildBase();
  U.onClose = o.onClose || null; U.open = true; U.sel = null; U.t0 = performance.now(); U.reveal = null;
  U.queue = (o.mark || []).filter(id => NEWS[id] && !marked(id)); U.marking = U.queue.length > 0;
  el("hm").hidden = false; el("hm-card").hidden = true; el("hm-leg").hidden = true;
  document.documentElement.classList.add("hm-on");
  cartouche();
  resize();
  const [kx, ky] = P(27.5, 41.5); U.cam.x = kx; U.cam.y = ky; const z0 = Math.max(fitZ(), Math.min(U.w / (30 * KX), U.h / (20 * KY)));
  U.cam.z = z0 * .8; clampCam();
  flyTo(29.0, 41.0, z0);
  U.lastKey = null; U.fogFade = null;
  cancelAnimationFrame(U.raf); U.raf = requestAnimationFrame(draw);
  if (U.marking) setTimeout(() => { if (U.open && U.marking) markStep(); }, 500);
  else fogNews(diyarSeen());
}
// Haritanın boş yerleri: ilk açılışta açıklama, yeni öğrenilen diyarlar solarak açılır
function fogNews(first) {
  const ids = diyarTakePend();
  if (ids.length) {
    const L = FOGL.find(q => q.f.id === ids[0]);
    U.fogFade = { ids, t: (performance.now() - U.t0) / 1000 + 1.0 };
    flyTo(L.f.l[0], L.f.l[1], fitZ() * 1.8);
    card(_t("Haritaya yeni diyar işledin"), ids.map(id => FOGL.find(q => q.f.id === id).f.n).join(" · "), _t("Öğrendiklerini kalemle haritanın boş yerine yazıyorsun. Sis kalkıyor; artık orada kimin yaşadığını biliyorsun."));
  } else if (first) {
    card(_t("Haritanın boş yerleri"), _t("Bilinmez diyarlar"), _t("Haritacı bazı yerleri boş bırakmış: kenarlarda sisli, soru işaretli diyarlar. Bir diyara dokununca orayı kimin bildiği yazar. Sarayda doğru kişiye sorar ya da doğru kitabı okursan, orayı haritaya kendi elinle işlersin. Görevlerine eklendi."));
  }
}
export function closeHarita() {
  if (!U.open) return;
  U.open = false; U.marking = false; U.queue = []; cancelAnimationFrame(U.raf);
  el("hm").hidden = true; document.documentElement.classList.remove("hm-on");
  const f = U.onClose; U.onClose = null; if (f) f();
}
export const haritaOpen = () => U.open;
export const HARITA_TEST = { U, ST, CT, P, s2w, w2s, NEWS, MS, FOGL };
