// 1622'den sonrası (2.30): oyun artık bitmez, hanedan sürer. Bu dosya 1623–1721 arasının paşalarını, hükümdarlarını ve dünya olaylarını ekler;
//  ondan sonra hükümdarlar, isim havuzundan kendiliğinden değişir (cagAy). Osmanlı padişahları yazılmaz: taht oyuncunun hanedanınındır.
import { _t, isEN } from "./i18n.js";
import { siraAd } from "./hanedan.js";
import { EVENTS, SUCCESSION, COUNTRIES, CID } from "./world.js";
import { PASHAS } from "./court.js";
import { monthIdx, logEv, atWar } from "./realm.js";

const P = (id, ad, kisa, born, from, die, sevk, siyaset, deniz, sad, robe, beard, uz, bio) => { PASHAS[id] = { name: ad, short: kisa, born, from, die, sevk, siyaset, deniz, sad, look: { age: 52, robe, beard, beardLen: uz, hat: "kallavi", fur: "#5a3a22", mustache: true }, bio }; };
P("husrev", _t("Hüsrev Paşa"), _t("Hüsrev"), 1583, 1624, [1632, 3, "idam"], 8, 5, 2, 50, "#5a2a22", "#2a1a10", 0.7, _t("Boşnak asıllı, sert bir serdar. Ordugâhta sözü kanun; divanda sabrı kısa."));
P("tabani", _t("Tabanıyassı Mehmed Paşa"), _t("Tabanıyassı"), 1589, 1628, [1639, 1, "idam"], 6, 7, 2, 65, "#2f5a44", "#3a2414", 0.8, _t("Yaya yürümeyi seven bir Arnavut. Lakabı ayağından, sabrı yoldan gelir."));
P("bayram", _t("Bayram Paşa"), _t("Bayram"), 1585, 1626, [1638, 8, _t("hastalık")], 5, 8, 2, 75, "#24427a", "#4a3020", 0.7, _t("İstanbul'un surlarını onaran, sokaklarını temizleten vezir. Hesabı kuruş kuruş tutar."));
P("kemankes", _t("Kemankeş Kara Mustafa Paşa"), _t("Kemankeş Mustafa"), 1592, 1635, [1644, 1, "idam"], 7, 8, 4, 70, "#3a2c4a", "#1a1410", 0.6, _t("Okmeydanı'nda taş dikmiş bir okçu. Akçenin ayarını düzeltir, kimseye eğilmez."));
P("delihus", _t("Deli Hüseyin Paşa"), _t("Deli Hüseyin"), 1600, 1638, [1659, 2, "idam"], 9, 3, 7, 80, "#7a3a22", "#5a3a20", 0.5, _t("Şah'ın gönderdiği yayı sarayda tek çeken adam. Deli derler; ama cephe onu arar."));
P("koprulu", _t("Köprülü Mehmed Paşa"), _t("Köprülü"), 1580, 1645, [1661, 10, _t("yaşlılık")], 7, 10, 3, 70, "#2a3a32", "#e4e0d8", 1.1, _t("Yaşlı, okuması az, aklı keskin. Devleti düzeltmek için tek bir şart koşar: kimse işine karışmasın."));
P("fazahmed", _t("Fazıl Ahmed Paşa"), _t("Fazıl Ahmed"), 1635, 1659, [1676, 11, _t("hastalık")], 8, 9, 5, 80, "#1f4a5a", "#2a1a10", 0.6, _t("Köprülü'nün müderrislikten gelme oğlu. Kale kuşatırken bile kitap okur."));
P("merzifon", _t("Merzifonlu Kara Mustafa Paşa"), _t("Merzifonlu"), 1634, 1663, [1683, 12, "idam"], 6, 7, 6, 60, "#5a1f2a", "#1a1410", 0.8, _t("Köprülü konağında büyüdü. Hırsı boyundan uzun; uzak surları düşünür."));
P("mezemorta", _t("Mezemorta Hüseyin Paşa"), _t("Mezemorta"), 1640, 1684, [1701, 8, _t("hastalık")], 5, 5, 10, 75, "#1f3a6a", "#8a8478", 0.6, _t("Cezayirli bir reis. Yarı ölü sanılıp geri döndüğü günden beri bu adı taşır."));
P("fazmus", _t("Fazıl Mustafa Paşa"), _t("Fazıl Mustafa"), 1637, 1680, [1691, 8, "şehit"], 7, 9, 2, 85, "#3d5a44", "#3a2414", 0.9, _t("Köprülü ailesinin en adili. Köylünün vergisini hafifletmeden sefere çıkmaz."));
P("amcazade", _t("Amcazade Hüseyin Paşa"), _t("Amcazade"), 1644, 1690, [1702, 9, _t("hastalık")], 4, 9, 5, 80, "#4a4a5a", "#cfcac0", 0.8, _t("Boğaz kıyısındaki yalısında barışı düşünen vezir. Kan dökmeden iş bitirmeyi sever."));
P("baltaci", _t("Baltacı Mehmed Paşa"), _t("Baltacı"), 1662, 1702, [1712, 7, _t("hastalık")], 6, 6, 4, 65, "#6a4a22", "#4a3020", 0.6, _t("Osmancıklı. Sarayın baltacılar ocağından çıktı, vezirliğe kadar yürüdü."));
P("nevsehirli", _t("Nevşehirli İbrahim Paşa"), _t("Nevşehirli"), 1662, 1713, [1730, 10, "idam"], 3, 9, 3, 75, "#7a2a4a", "#3a2a1a", 0.5, _t("Köyünü şehir yapan vezir. Savaştan çok bahçeyi, çeşmeyi ve kitabı sever."));

SUCCESSION.push(
  [1623, 6, "kir", _t("III. Mehmed Giray"), 1584, _t("Bahçesaray'da taht el değiştirdi: III. Mehmed Giray han oldu.")],
  [1623, 8, "pap", _t("VIII. Urbanus"), 1568, _t("Papa öldü; VIII. Urbanus seçildi.")],
  [1625, 1, "ven", _t("Giovanni Corner"), 1551, _t("Venedik'te yeni doj: Giovanni Corner.")],
  [1625, 3, "ing", _t("I. Charles"), 1600, _t("I. James öldü; oğlu I. Charles İngiltere kralı oldu. Meclis yeni kraldan şimdiden huzursuz.")],
  [1629, 1, "saf", _t("I. Safi"), 1611, _t("Şah Abbas öldü. Torunu Safi on yedi yaşında şah oldu; saray korku içinde.")],
  [1632, 4, "leh", _t("IV. Władysław"), 1595, _t("III. Zygmunt öldü; oğlu IV. Władysław Lehistan kralı seçildi.")],
  [1632, 11, "isv", _t("Kristina"), 1626, _t("Gustav Adolf savaş meydanında öldü. Altı yaşındaki kızı Kristina İsveç kraliçesi.")],
  [1637, 2, "hab", _t("III. Ferdinand"), 1608, _t("II. Ferdinand öldü; oğlu III. Ferdinand imparator oldu.")],
  [1637, 7, "kir", _t("I. Bahadır Giray"), 1602, _t("Kırım'ın yeni hanı şair Bahadır Giray.")],
  [1642, 5, "saf", _t("II. Abbas"), 1632, _t("Şah Safi öldü; on yaşındaki oğlu II. Abbas şah ilan edildi.")],
  [1643, 5, "fra", _t("XIV. Louis"), 1638, _t("XIII. Louis öldü. Beş yaşındaki XIV. Louis kral; ülkeyi annesi ve kardinal Mazarin yönetiyor.")],
  [1644, 7, "kir", _t("III. İslam Giray"), 1604, _t("III. İslam Giray Bahçesaray'da han oldu.")],
  [1644, 9, "pap", _t("X. Innocentius"), 1574, _t("X. Innocentius papa seçildi.")],
  [1645, 7, "mos", _t("Aleksey Mihayloviç"), 1629, _t("Çar Mihail öldü; oğlu Aleksey tahta çıktı.")],
  [1645, 9, "ozb", _t("Abdülaziz Han"), 1614, _t("Buhara'da Abdülaziz Han tahta oturdu.")],
  [1646, 1, "ven", _t("Francesco Molin"), 1575, _t("Francesco Molin Venedik dojı oldu.")],
  [1648, 2, "dan", _t("III. Frederik"), 1609, _t("Altmış yıl tahtta kalan IV. Christian öldü; oğlu III. Frederik kral oldu.")],
  [1648, 11, "leh", _t("II. Jan Kazimierz"), 1609, _t("Lehistan, Kazak isyanının ortasında yeni kralını seçti: II. Jan Kazimierz.")],
  [1649, 2, "ing", _t("Oliver Cromwell"), 1599, _t("İngiltere meclisi kendi kralını yargılayıp idam etti. Ülke krallıksız; ordunun başında Cromwell var.")],
  [1654, 6, "isv", _t("X. Karl Gustav"), 1622, _t("Kraliçe Kristina tacını kendi eliyle bıraktı; kuzeni X. Karl Gustav kral oldu.")],
  [1654, 7, "kir", _t("IV. Mehmed Giray"), 1610, _t("İslam Giray öldü; kardeşi IV. Mehmed Giray yeniden han.")],
  [1655, 4, "pap", _t("VII. Alexander"), 1599, _t("VII. Alexander papa seçildi.")],
  [1658, 7, "hab", _t("I. Leopold"), 1640, _t("On sekiz yaşındaki I. Leopold imparator seçildi.")],
  [1660, 2, "isv", _t("XI. Karl"), 1655, _t("X. Karl Gustav ansızın öldü; dört yaşındaki oğlu XI. Karl kral.")],
  [1660, 5, "ing", _t("II. Charles"), 1630, _t("İngiltere kralını geri çağırdı: II. Charles Londra'ya çiçekler arasında girdi.")],
  [1665, 9, "isp", _t("II. Carlos"), 1661, _t("IV. Felipe öldü. Üç yaşındaki hasta oğlu II. Carlos kral oldu.")],
  [1666, 6, "fas", _t("Mevlay Reşid"), 1631, _t("Tafilalt şerifi Mevlay Reşid Fes'e girdi. Fas'ta yeni bir hanedan başladı.")],
  [1666, 10, "saf", _t("Şah Süleyman"), 1647, _t("II. Abbas öldü; oğlu Süleyman şah oldu. Haremden çıkıp tahta oturdu.")],
  [1668, 1, "ven", _t("Domenico Contarini"), 1585, _t("Venedik'te yeni doj: Domenico Contarini.")],
  [1669, 6, "leh", _t("Michał Wiśniowiecki"), 1640, _t("Leh soyluları kendi içlerinden birini, Michał Wiśniowiecki'yi kral seçti.")],
  [1670, 2, "dan", _t("V. Christian"), 1646, _t("V. Christian Danimarka kralı oldu.")],
  [1671, 5, "kir", _t("I. Selim Giray"), 1631, _t("Selim Giray han oldu. Bozkırda ona hem şair hem kurt diyorlar.")],
  [1672, 4, "fas", _t("Mevlay İsmail"), 1645, _t("Reşid attan düşüp öldü; kardeşi Mevlay İsmail Fas sultanı.")],
  [1674, 5, "leh", _t("III. Jan Sobieski"), 1629, _t("Hetman Jan Sobieski Lehistan kralı seçildi.")],
  [1676, 2, "mos", _t("III. Fyodor"), 1661, _t("Çar Aleksey öldü; hastalıklı oğlu Fyodor tahta çıktı.")],
  [1676, 9, "pap", _t("XI. Innocentius"), 1611, _t("XI. Innocentius papa seçildi.")],
  [1682, 5, "mos", _t("I. Petro"), 1672, _t("Fyodor öldü. On yaşındaki Petro çar ilan edildi; sarayda ablası Sofya'nın sözü geçiyor.")],
  [1685, 2, "ing", _t("II. James"), 1633, _t("II. Charles öldü; Katolik kardeşi II. James kral oldu.")],
  [1688, 4, "ven", _t("Francesco Morosini"), 1619, _t("Venedik, amiral Francesco Morosini'yi doj seçti.")],
  [1689, 2, "ing", _t("III. William"), 1650, _t("James kaçtı. Felemenkli III. William ile Mary İngiltere tahtına oturdu.")],
  [1694, 8, "saf", _t("Şah Hüseyin"), 1668, _t("Şah Süleyman öldü; dindar ve yumuşak huylu oğlu Hüseyin şah oldu.")],
  [1697, 4, "isv", _t("XII. Karl"), 1682, _t("XI. Karl öldü; on dört yaşındaki oğlu XII. Karl İsveç kralı.")],
  [1697, 9, "leh", _t("II. August"), 1670, _t("Saksonya prensi August Lehistan kralı seçildi. Nal kırdığı söylenir.")],
  [1699, 8, "dan", _t("IV. Frederik"), 1671, _t("IV. Frederik Danimarka kralı oldu.")],
  [1700, 11, "isp", _t("V. Felipe"), 1683, _t("II. Carlos çocuksuz öldü. Tahtını Fransız prensi Felipe'ye bıraktı; Avrupa ayağa kalktı.")],
  [1700, 11, "pap", _t("XI. Clemens"), 1649, _t("XI. Clemens papa seçildi.")],
  [1702, 3, "ing", _t("Kraliçe Anne"), 1665, _t("III. William öldü; Anne İngiltere kraliçesi oldu.")],
  [1702, 9, "ozb", _t("Ubeydullah Han"), 1675, _t("Ubeydullah Han Buhara tahtına çıktı.")],
  [1705, 5, "hab", _t("I. Joseph"), 1678, _t("Kırk yedi yıl hüküm süren Leopold öldü; oğlu I. Joseph imparator.")],
  [1709, 5, "ven", _t("II. Giovanni Corner"), 1647, _t("II. Giovanni Corner Venedik dojı oldu.")],
  [1711, 10, "hab", _t("VI. Karl"), 1685, _t("I. Joseph çiçekten öldü; kardeşi VI. Karl imparator oldu.")],
  [1714, 8, "ing", _t("I. George"), 1660, _t("Anne öldü. İngilizce bilmeyen Hannover prensi George İngiltere kralı.")],
  [1715, 9, "fra", _t("XV. Louis"), 1710, _t("Yetmiş iki yıl tahtta kalan XIV. Louis öldü. Beş yaşındaki torununun oğlu XV. Louis kral.")]);

EVENTS.push(
  { y: 1623, m: 11, who: ["saf", "osm"], t: _t("Bağdat'ta ihanet"), x: _t("Bağdat subaşısı Bekir şehri ele geçirdi, sonra Şah'a haber saldı. Safevi ordusu Dicle'ye iniyor."), war: ["saf", "osm"] },
  { y: 1624, m: 1, who: ["saf", "osm"], t: _t("Bağdat düştü"), x: _t("Bağdat kapıları gece açıldı. Şah Abbas'ın askerleri şehre girdi; Dicle boyu Safevi elinde."), cede: [["bagdat", "saf"]] },
  { y: 1626, m: 8, who: ["dan", "hab"], t: _t("Lutter"), x: _t("Danimarka kralı Protestanlar adına savaşa girdi ve Lutter'de imparatorluk ordusuna yenildi."), fx: (G, a) => a.smash("dan", 0.35) },
  { y: 1630, m: 7, who: ["isv", "hab"], t: _t("Kuzeyin Aslanı"), x: _t("Gustav Adolf hafif toplarıyla Alman kıyısına çıktı. İmparatorun ordusu böyle hızlı bir asker görmedi."), war: ["isv", "hab"] },
  { y: 1632, m: 5, who: ["osm"], t: _t("Galata'dan uçan adam"), x: _t("Hezarfen Ahmed Çelebi'nin Galata Kulesi'nden kanatlarla atlayıp Üsküdar'a indiği konuşuluyor. Gören çok, inanan az.") },
  { y: 1633, m: 9, who: ["osm"], t: _t("Cibali yangını"), x: _t("Kalafat yerinden sıçrayan ateş üç gün sürdü. Cibali'den Unkapanı'na binlerce ev kül oldu."), fx: (G, a) => a.unrest("osm", 0.04, 10) },
  { y: 1635, m: 5, who: ["fra", "isp"], t: _t("Fransa savaşa girdi"), x: _t("Kardinal Richelieu, Katolik Fransa'yı Katolik İspanya'nın karşısına çıkardı."), war: ["fra", "isp"] },
  { y: 1638, m: 5, who: ["osm", "saf"], t: _t("Bağdat yolu"), x: _t("Divan bölündü: kimi Bağdat'a yürüyelim diyor, kimi sınır bu hâliyle kalsın. Ordu Üsküdar'da bekliyor."), war: ["osm", "saf"] },
  { y: 1639, m: 5, who: ["osm", "saf"], t: _t("Kasr-ı Şirin"), x: _t("İki devletin elçileri Zehab ovasında buluştu. Dağların sırtından geçen bir sınır konuşuluyor."), peace: ["osm", "saf"] },
  { y: 1640, m: 6, who: ["isp"], t: _t("Orakçılar isyanı"), x: _t("Barselona'da orakçılar kralın naibini öldürdü. Lizbon da kıpırdıyor; İspanya içeriden çatlıyor."), fx: (G, a) => a.unrest("isp", 0.1, 48) },
  { y: 1642, m: 8, who: ["ing"], t: _t("Kral ile meclis"), x: _t("İngiltere'de kral sancağını kendi meclisine karşı dikti. İç savaş başladı."), fx: (G, a) => { a.unrest("ing", 0.12, 60); a.smash("ing", 0.2); } },
  { y: 1645, m: 6, who: ["osm", "ven"], t: _t("Girit meselesi"), x: _t("Malta korsanları bir hac gemisini basıp ganimeti Girit'te sattı. Tersane, Venedik'e sefer istiyor."), war: ["osm", "ven"] },
  { y: 1648, m: 5, who: ["leh"], t: _t("Hmelnitski isyanı"), x: _t("Kazak hetmanı Bohdan Hmelnitski, Kırım atlılarıyla birlikte Leh ordusunu iki kez dağıttı. Ukrayna ayakta."), fx: (G, a) => { a.unrest("leh", 0.12, 60); a.smash("leh", 0.25); } },
  { y: 1648, m: 10, who: ["isv", "hab"], t: _t("Vestfalya Barışı"), x: _t("Otuz yıl süren savaş bitti. Alman köylerinin üçte biri boş; devletler birbirinin dinine karışmamaya söz verdi."), peace: ["isv", "hab"] },
  { y: 1652, m: 6, who: ["osm"], t: _t("Yeni bir hesap: tarhuncu bütçesi"), x: _t("Defterdarlar yılın bütün gelir ve giderini ilk kez yıl başlamadan yazdı. Rakamları gören vezirlerin rengi attı.") },
  { y: 1654, m: 5, who: ["mos", "leh"], t: _t("Ukrayna için savaş"), x: _t("Hmelnitski çara bağlılık yemini etti. Moskova, Lehistan'a savaş açtı."), war: ["mos", "leh"] },
  { y: 1655, m: 7, who: ["isv", "leh"], t: _t("Tufan"), x: _t("İsveç ordusu Lehistan'a sel gibi girdi; Varşova ve Krakov düştü. Lehler bu yıla 'Tufan' diyor."), war: ["isv", "leh"] },
  { y: 1656, m: 6, who: ["ven", "osm"], t: _t("Boğazın ağzı"), x: _t("Venedik donanması Çanakkale önünü kapattı. İstanbul'da pirinç ve yağ bir haftada iki katına çıktı."), fx: (G, a) => a.unrest("osm", 0.05, 12) },
  { y: 1659, m: 11, who: ["fra", "isp"], t: _t("Pireneler Barışı"), x: _t("Fransa ile İspanya sınırdaki küçük bir adada barıştı; bir de düğün kararlaştırıldı."), peace: ["fra", "isp"] },
  { y: 1660, m: 5, who: ["isv", "leh"], t: _t("Oliva Barışı"), x: _t("İsveç ile Lehistan bir manastırda barış imzaladı."), peace: ["isv", "leh"] },
  { y: 1660, m: 7, who: ["osm"], t: _t("Büyük yangın"), x: _t("Odun Kapısı'nda başlayan yangın iki gün sürdü. Şehrin üçte biri yandı; minareler mum gibi tüttü."), fx: (G, a) => { a.unrest("osm", 0.05, 12); a.boost("osm", -80); } },
  { y: 1663, m: 4, who: ["osm", "hab"], t: _t("Uyvar seferi"), x: _t("Erdel yüzünden Viyana ile söz bitti. Serdar, Belgrad'da sancağı açmak için emrini bekliyor."), war: ["osm", "hab"] },
  { y: 1664, m: 8, who: ["osm", "hab"], t: _t("Vasvar"), x: _t("Raab suyu kıyısındaki çetin savaştan sonra iki taraf da nefes almak istiyor. Yirmi yıllık barış masada."), peace: ["osm", "hab"] },
  { y: 1666, m: 9, who: ["ing"], t: _t("Londra yandı"), x: _t("Bir fırında çıkan ateş Londra'nın dörtte üçünü kül etti. Tahta şehir yerine taş şehir kuracaklar."), fx: (G, a) => a.boost("ing", -150) },
  { y: 1667, m: 1, who: ["mos", "leh"], t: _t("Andrusovo"), x: _t("Moskova ile Lehistan, Ukrayna'yı Dinyeper boyunca ikiye böldü."), peace: ["mos", "leh"] },
  { y: 1669, m: 9, who: ["osm", "ven"], t: _t("Kandiye"), x: _t("Yirmi yılı aşan kuşatmanın sonunda Kandiye'nin anahtarları teslim edildi. Girit'te ezan okunuyor."), cede: [["girit", "osm"]] },
  { y: 1669, m: 10, who: ["osm", "ven"], t: _t("Girit barışı"), x: _t("Venedik elçisi, uzun savaşın yorgunluğuyla barış istiyor."), peace: ["osm", "ven"] },
  { y: 1672, m: 6, who: ["osm", "leh"], t: _t("Kamaniçe"), x: _t("Kazak hetmanı Doroşenko himaye istedi. Lehistan bunu savaş sayıyor; Podolya kalesi yolun üstünde."), war: ["osm", "leh"] },
  { y: 1676, m: 10, who: ["osm", "leh"], t: _t("Zoravno"), x: _t("Sobieski çamura saplanmış ordugâhında barışı kabul etmeye hazır."), peace: ["osm", "leh"] },
  { y: 1677, m: 7, who: ["mos", "osm"], t: _t("Çehrin"), x: _t("Dinyeper'deki Çehrin kalesi yüzünden Moskova ile ilk büyük savaş başladı."), war: ["mos", "osm"] },
  { y: 1681, m: 1, who: ["osm", "mos"], t: _t("Bahçesaray Antlaşması"), x: _t("Kırım hanının sarayında sınır Dinyeper olarak çizildi."), peace: ["osm", "mos"] },
  { y: 1683, m: 3, who: ["osm", "hab"], t: _t("Büyük sefer"), x: _t("Macar beyi Tökeli yardım istiyor; bazı vezirler 'bu kez Viyana' diye fısıldıyor. Yol uzun, yaz kısa."), war: ["osm", "hab"] },
  { y: 1684, m: 4, who: ["ven", "osm"], t: _t("Kutsal İttifak"), x: _t("Papanın çağrısıyla Venedik, İmparator ve Lehistan aynı kâğıda mühür bastı."), war: ["ven", "osm"], ally: [["leh", "osm"]] },
  { y: 1686, m: 9, who: ["hab", "osm"], t: _t("Budin"), x: _t("Yüz kırk beş yıllık Budin kalesi, son beylerbeyi surda can verirken düştü."), cede: [["budin", "hab"]] },
  { y: 1687, m: 8, who: ["ven", "osm"], t: _t("Mora"), x: _t("Morosini'nin donanması Mora kalelerini birer birer aldı."), cede: [["mora", "ven"]] },
  { y: 1688, m: 9, who: ["hab", "osm"], t: _t("Belgrad elden çıktı"), x: _t("Tuna'nın kilidi Belgrad düştü. Haber İstanbul'a gece vardı."), cede: [["belgrad", "hab"]] },
  { y: 1690, m: 10, who: ["osm", "hab"], t: _t("Belgrad geri alındı"), x: _t("Kalenin baruthanesi havaya uçtu; ordu gedikten içeri girdi."), cede: [["belgrad", "osm"]] },
  { y: 1695, m: 6, who: ["mos", "osm"], t: _t("Petro Azak'ta"), x: _t("Genç çar Azak önüne geldi. Topçusunun başında kendisi duruyor; gemi yapmayı da öğreniyormuş."), war: ["mos", "osm"] },
  { y: 1696, m: 7, who: ["mos", "osm"], t: _t("Azak düştü"), x: _t("Petro bu kez donanmayla geldi. Azak kalesi teslim oldu."), cede: [["azak", "mos"]] },
  { y: 1699, m: 1, who: ["osm", "hab"], t: _t("Karlofça"), x: _t("Dört kapılı bir çadırda bütün taraflar aynı anda oturdu. Uzun savaşın sonu bir imzaya bakıyor."), peace: ["osm", "hab"] },
  { y: 1699, m: 2, who: ["osm", "ven"], t: _t("Venedik'le barış"), x: _t("Venedik de Karlofça masasına oturdu."), peace: ["osm", "ven"] },
  { y: 1700, m: 7, who: ["osm", "mos"], t: _t("İstanbul Antlaşması"), x: _t("Çarın elçisi ilk kez bir savaş gemisiyle geldi; Sarayburnu önünde top attı. Barış konuşuluyor."), peace: ["osm", "mos"] },
  { y: 1700, m: 11, who: ["mos", "isv"], t: _t("Büyük Kuzey Savaşı"), x: _t("Petro Baltık'a yol istiyor. On sekiz yaşındaki İsveç kralı Narva'da onu karda dağıttı."), war: ["mos", "isv"] },
  { y: 1701, m: 9, who: ["hab", "fra"], t: _t("İspanya mirası"), x: _t("İmparator, İspanya tahtında bir Fransız görmek istemiyor. Avrupa'nın yarısı öteki yarısıyla savaşta."), war: ["hab", "fra"] },
  { y: 1709, m: 7, who: ["mos", "isv"], t: _t("Poltava"), x: _t("İsveç ordusu Poltava'da bitti. Yaralı XII. Karl Tuna'yı geçip sığınma istedi; Bender'de çadır kurdu."), fx: (G, a) => a.smash("isv", 0.5) },
  { y: 1710, m: 11, who: ["osm", "mos"], t: _t("Bender'deki misafir"), x: _t("Sığınan İsveç kralı her gün mektup yazıyor: 'Çar yarın size gelecek.' Çarın askerleri de sınırı geçti."), war: ["osm", "mos"] },
  { y: 1711, m: 7, who: ["osm", "mos"], t: _t("Prut"), x: _t("Çar ordusuyla Prut kıyısında çevrildi; açlar, susuzlar. Gece bir barış kâğıdı geldi."), peace: ["osm", "mos"] },
  { y: 1713, m: 4, who: ["fra", "hab"], t: _t("Utrecht"), x: _t("On iki yıl süren miras savaşı Utrecht'te bitti."), peace: ["fra", "hab"] },
  { y: 1714, m: 12, who: ["osm", "ven"], t: _t("Mora geri istenir"), x: _t("Mora halkı Venedik vergisinden bıktı, mektup üstüne mektup yolluyor. Donanma hazır."), war: ["osm", "ven"] },
  { y: 1718, m: 7, who: ["osm", "ven"], t: _t("Pasarofça"), x: _t("Pasarofça'da üç masa kuruldu. Savaştan yorulan herkes ticaret konuşmak istiyor."), peace: ["osm", "ven"] },
  { y: 1719, m: 5, who: ["osm"], t: _t("Lale çılgınlığı"), x: _t("Bir soğan lale bir ev parasına satılıyor. Kadılar fiyat listesi yayımladı; bahçelerde mumlu kaplumbağalar geziyor.") },
  { y: 1721, m: 9, who: ["mos", "isv"], t: _t("Nystad Barışı"), x: _t("Yirmi bir yıllık kuzey savaşı bitti. Petro artık imparator sayılmak istiyor."), peace: ["mos", "isv"] });

// ---------- 1716'dan sonra: yazılı tarih biter, hükümdarlar yaşlanınca yerlerine havuzdan biri geçer
const AD = {
  saf: ["Abbas", "Safi", "Tahmasb", "İsmail", "Süleyman", "Hüseyin"], hab: ["Leopold", "Joseph", "Franz", "Karl", "Ferdinand"], isp: ["Felipe", "Carlos", "Fernando", "Luis"], ven: ["Alvise Mocenigo", "Marco Foscarini", "Pietro Grimani", "Carlo Ruzzini", "Francesco Loredan"],
  fra: ["Louis", "Henri", "Philippe", "Charles"], leh: ["August", "Stanisław", "Jan", "Władysław"], mos: ["Petro", "İvan", "Aleksey", "Fyodor"], por: ["João", "Pedro", "José", "Afonso"], ing: ["George", "Charles", "James", "William"],
  kir: ["Selim Giray", "Devlet Giray", "Saadet Giray", "Kaplan Giray", "Mengli Giray", "Fetih Giray"], fas: ["Abdullah", "Muhammed", "Süleyman", "Yezid"], pap: ["Benedictus", "Clemens", "Innocentius", "Pius"], isv: ["Fredrik", "Adolf", "Gustav", "Karl"], dan: ["Christian", "Frederik"],
  ozb: ["Ebülfeyz Han", "Rahim Han", "Danyal Han", "Şahmurad Han"], alm: ["Friedrich", "Wilhelm", "Georg"], ita: ["Cosimo", "Vittorio", "Carlo"], isk: ["James", "Charles"], fel: ["Willem", "Maurits"] };
// o adı taşıyan kaç hükümdar gelip geçti (sıra sayısı buradan sürer)
const SON = { isp: [5, 2, 5, 0], fra: [15, 4, 6, 9], leh: [2, 0, 3, 4], mos: [1, 4, 1, 3], por: [5, 2, 0, 6], ing: [1, 2, 2, 3], pap: [13, 11, 13, 5], isv: [0, 0, 2, 12], dan: [5, 4], hab: [1, 1, 0, 6, 3], saf: [2, 2, 1, 2, 1, 0], isk: [6, 1] };
const INGAD = { Petro: "Peter", "İvan": "Ivan", Benedictus: "Benedict", Clemens: "Clement", Innocentius: "Innocent", "İsmail": "Ismail" };
const DUZ = /^(ven|kir|ozb|fas|fel|alm|ita)$/;
export function cagAy(g, R) {
  const C = g.court; if (!C || !C.sehzade) return;
  if (g.y < 1716) return;
  for (const c of CID) { const k = g.c[c]; if (!k || !k.alive || c === g.player || c === "reb" || !AD[c]) continue;
    const yas = g.y - ((k.ruler || [])[1] || g.y - 50); if (yas < 48 || Math.random() > (yas > 72 ? 0.03 : 0.0035)) continue;
    const eski = String(k.ruler[0]), L = AD[c].filter(n => !eski.includes(n)), n = L[Math.floor(Math.random() * L.length)], S = (g.cagS ||= {}), no = S[c + n] = (S[c + n] ?? ((SON[c] || [])[AD[c].indexOf(n)] || 0)) + 1, ad = isEN && INGAD[n] || n;
    k.ruler = [DUZ.test(c) ? ad : siraAd(ad, no), g.y - 18 - Math.floor(Math.random() * 22)];
    logEv(g, COUNTRIES[c].short + ": " + k.ruler[0], _t`${eski} öldü. ${COUNTRIES[c].name} tahtında artık ${k.ruler[0]} var.`, "hukumdar", [c]); }
}
