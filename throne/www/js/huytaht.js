// Tahtta her şehzadenin kendi cevabı: kart adı (tahtkart.js) → { Ad: seçenek }. tahtta.js kartın iki cevabının önüne koyar.
// Ayrıca taht kavgası filmindeki kendi sözü (gerilim.js), yılların son cümlesi ve ayrıntılı padişahlıktaki iki büyük karar (court.js, toren.js).
// Metinler /tools/i18n/en_57.json'da İngilizce karşılığıyla durur. Düğme en çok 45, karşılık en çok 75 harf: kartlar bir bakışta okunur.
import { _t } from "./i18n.js";
import { c } from "./tahtkart.js";
import { benKim } from "./sehzadeler.js";

const KART = {
  // Sokollu: "Padişahım, ilk emriniz ne olsun?"
  ilk: {
    Korkud: c(_t("Kanunnameyi getirin, okuyayım"), "p-4h4s4", _t("Dedeniz yazdırmıştı. Okumak size kaldı."), { f: "muhur", x: "gururlu" }),
    Ahmed: c(_t("Kapıdaki nöbetçinin adını sorun"), "h5o4s-5", _t("Adı Süleyman'mış padişahım. Kimse sormamış ona bugüne dek."), { f: "gul", x: "mutlu" }),
    Orhan: c(_t("Çizmelerimi getirin!"), "o8s2p-5", _t("Padişahım, önce tahta bir otursaydınız."), { x: "saskin" }),
    Yakub: c(_t("Dün gece uyumayanları yazın"), "s5o3h-4", _t("Listenin başında ben varım, padişahım."), { x: "saskin" }),
  },
  // Has odabaşı: "Ağabeyin Murad köşkünden yazmış: 'Beni affet.'"
  murad1: {
    Korkud: c(_t("Ona kitaplarımı yollayın"), "h3s3p-2", _t("Kitapları geri yolladı. Kenarlarına notlar düşmüş."), { x: "sakin" }),
    Ahmed: c(_t("Bu akşam sofraya iki tas koyun"), "h8o-4", _t("Çorba soğudu. İkiniz de konuşmaktan içemediniz."), { f: "gul", b: "murad_af", x: "mutlu" }),
    Orhan: c(_t("Ona tahta kılıç götürün, insin"), "o4s3p-3", _t("Berabere kaldınız. İkiniz de gülüyordunuz."), { f: "kilic", b: "murad_af", x: "mutlu" }),
    Yakub: c(_t("Mektubu göster. Kâğıt kimin?"), "s5h2o-3", _t("Yazı Murad'ın, padişahım. Kâğıt Valide Sultan'ın."), { x: "saskin" }),
  },
  // Takiyüddin: "Gökte kuyruklu yıldız var! Bana bir rasathane kurun."
  yildiz: {
    Korkud: c(_t("Kur. İlk gece ben de geleceğim"), "p-8s9h1", _t("Defterin ilk satırını siz yazdınız, padişahım."), { b: "rasat", f: "yildiz", x: "mutlu" }),
    Ahmed: c(_t("Kur, mahallenin çocukları da baksın"), "p-8h10", _t("Yıldıza ad koydular padişahım. Adı artık Fındık."), { b: "rasat", f: "yildiz", x: "mutlu" }),
    Orhan: c(_t("Ok menzilinde mi, sen onu söyle"), "o4s-3", _t("Değil, padişahım. Hesap ettim."), { x: "sakin" }),
    Yakub: c(_t("Kur. Yalnız penceresi saraya bakmasın"), "p-8s10", _t("Ben yıldızlara bakarım, padişahım. Çoğunlukla."), { b: "rasat", f: "yildiz", x: "saskin" }),
  },
  // Sokollu: "Kapımda derviş kılığında biri dolaşıyor. Belki bir şey değildir."
  suikast: {
    Korkud: c(_t("Dervişse bir beyit okusun"), "s4p-3", _t("Tek beyit bilmiyordu. Kolundan hançer düştü. Size borçluyum."), { b: "sokollu_sag", f: "kilic", x: "saskin" }),
    Ahmed: c(_t("Onu içeri al, çorba ver"), "h4p-3", _t("Kaşığı tutarken eli titredi. Hançeri kendi verdi, padişahım."), { b: "sokollu_sag", x: "saskin" }),
    Orhan: c(_t("Bu gece kapını ben beklerim"), "o4s-3", _t("Adam sizi kapımda görünce hançerini bırakıp kaçtı!"), { b: "sokollu_sag", f: "kilic", x: "gururlu" }),
    Yakub: c(_t("Eline baktın mı? Nasırı nerede?"), "s3p-2", _t("Kılıç tutan yerinde, padişahım! Derviş değilmiş."), { b: "sokollu_sag", f: "kilic", x: "saskin" }),
  },
  // Haseki: "Oğlumuz Mehmed sünnet oluyor. Nasıl bir şenlik olsun?"
  sunnet: {
    Korkud: c(_t("Her esnaf hünerini göstersin, yazdıracağım"), "p-10h6s8", _t("Kitabı bile şenlik kadar uzun oldu!"), { f: "gul", x: "mutlu" }),
    Ahmed: c(_t("Bin yoksul çocuk da onunla olsun"), "p-10h14", _t("Bin çocuk birden ağladı. Sonra bin çocuk birden güldü."), { f: "gul", x: "mutlu" }),
    Orhan: c(_t("Meydanda cirit olsun, ben de bineceğim"), "p-9o7s6", _t("Attan bir kere düştün. Oğlun en çok ona güldü."), { f: "kilic", x: "mutlu" }),
    Yakub: c(_t("Bunu önce Mehmed'e soralım"), "p3h4s-5", _t("Elli iki gün istemiyormuş. Bir uçurtma istiyormuş."), { x: "mutlu" }),
  },
  // Defterdar: "Hazine sıkıştı. Akçeye biraz bakır karıştırsak?"
  tagsis: {
    Korkud: c(_t("Önce sarayın masrafını oku bana"), "p4h2s-5", _t("Daha muma gideni okuyordum, sustunuz padişahım."), { x: "endiseli" }),
    Ahmed: c(_t("Olur. Önce senin maaşını ondan verelim"), "h6p-5", _t("Vazgeçtim padişahım. Başka bir yol bulurum."), { x: "saskin" }),
    Orhan: c(_t("Kılıca bakır karıştıran ustaya ne yaparlar?"), "o5s3p-6", _t("Anladım padişahım. Elimi yavaşça çekiyorum."), { f: "kilic", x: "saskin" }),
    Yakub: c(_t("Bu fikir senin mi?"), "s6p-5", _t("…Değil padişahım. Bir sarraf fısıldadı."), { x: "endiseli" }),
  },
  // Yeniçeri ağası: "Maaşımız kırpık akçeyle ödendi. Defterdarın başını isteriz!"
  kelle: {
    Korkud: c(_t("Kırpık akçeyi getir, birlikte tartalım"), "p-10o6s4", _t("Üçte biri yok! Kâtip yazdı, hazine ödeyecek."), { f: "altin", x: "saskin" }),
    Ahmed: c(_t("Defterdar gelsin, size kendi anlatsın"), "h6o3p-9", _t("Adam ağladı. Biz de utandık, padişahım."), { x: "uzgun" }),
    Orhan: c(_t("Baş isteyen önce benimkini istesin"), "s8o2p-9", _t("Meydan sustu. Kazanımızı kendi elimizle kaldırdık."), { f: "kilic", x: "saskin" }),
    Yakub: c(_t("Bu sözü sana kim öğretti?"), "s7o2p-9", _t("Bir vezirin adamı… Ben bir şey demedim, padişahım!"), { x: "saskin" }),
  },
  // Sadrazam: "Ordu sizi başında görmek istiyor. Sefere çıkar mısınız?"
  hacova: {
    Korkud: c(_t("Gelirim. Haritaları da getirin"), "p-7o9s9", _t("Bataklığı ilk siz gördünüz. Ordu oradan geçmedi."), { f: "kilic", x: "gururlu" }),
    Ahmed: c(_t("Gelirim, askerin kazanından yerim"), "p-7h7o9", _t("Düşman ordugâha girince sizi aşçılar korudu. Kepçeyle!"), { f: "kilic", x: "mutlu" }),
    Orhan: c(_t("Ben zaten atın üstündeyim"), "p-7o13s6", _t("Haçova'da önden gittiniz. Size yetişemedik."), { f: "kilic", x: "saskin" }),
    Yakub: c(_t("Çıkarım. Ama kimse bilmesin"), "p-6o7s10", _t("Düşman sizi İstanbul'da sanıyordu. Haçova'da gördü."), { f: "kilic", x: "gururlu" }),
  },
  // Celali reisi: "Anadolu aç. Otuz bin kişi arkamda. Ne diyorsun?"
  celali: {
    Korkud: c(_t("Derdini yazalım, madde madde"), "p-8h9s-3", _t("Ben yazma bilmem. Kâtibin yazarken ağladı."), { f: "muhur", x: "duygulu" }),
    Ahmed: c(_t("Sen en son ne zaman yemek yedin?"), "p-9h10", _t("…İki gün oldu. Bunu soran ilk sensin, padişah."), { f: "gul", x: "duygulu" }),
    Orhan: c(_t("Otuz bin yürekli adam! Sınırda lazımsınız"), "p-11o10h2", _t("Karnımız doyarsa sınır bizim evimiz olur."), { f: "kilic", x: "gururlu" }),
    Yakub: c(_t("Otuz bin değil. On iki bin"), "s6o2h-8", _t("Nereden… Peki. Oturup konuşalım, padişah."), { x: "saskin" }),
  },
  // Ferhad Ağa: "Şah Abbas tüfekli orduyla sınırı geçti. Ne emredersiniz?"
  abbas: {
    Korkud: c(_t("Şah'a bir mektup, sana bir ordu"), "p-8o5s5", _t("O mektubu okurken ben arkasına dolaştım."), { f: "muhur", x: "gururlu" }),
    Ahmed: c(_t("Önce sınır köylerini geri çek"), "p-8h10", _t("Şah boş köyler buldu. Kimsenin burnu kanamadı."), { x: "mutlu" }),
    Orhan: c(_t("Bu kez sen otur, Ferhad. Sıra bende"), "s12o-4p-5", _t("Kütahya'da öğrettiğim her vuruşu orada gördüm."), { f: "kilic", x: "gururlu" }),
    Yakub: c(_t("Geçtiği köprüyü arkasından yık"), "p-6o6s2", _t("Önünde biz, arkasında su. Barış istedi."), { f: "ates", x: "gururlu" }),
  },
  // Habsburg elçisi: "On üç yıl savaştık. İmparatorum sizinle eşit sayılarak barış ister."
  zitva: {
    Korkud: c(_t("‘Eşit’ kelimesini ben yazacağım"), "h4p4s-2", _t("İki dilde birden yazdınız. Hem de yanlışsız."), { f: "muhur", x: "saskin" }),
    Ahmed: c(_t("Ölenlerin defterini de masaya koyun"), "h10s-3", _t("Defteri açtık. Bir daha kimse eşitlikten söz etmedi."), { x: "duygulu" }),
    Orhan: c(_t("Eşitsek gelsin, bilek güreşelim"), "s5o3p2h-3", _t("İmparatorum hasta, yerine ben güreştim. Kolum hâlâ ağrıyor."), { f: "gul", x: "mutlu" }),
    Yakub: c(_t("Paranız ne zaman bitti?"), "p9s2h-3", _t("…Baharda, majeste. Bunu nereden bildiniz?"), { f: "altin", x: "saskin" }),
  },
  // Şeyhülislam: "Kahvelerde duman içiyorlar. Adına tütün diyorlar."
  tutun: {
    Korkud: c(_t("Zararını anlatan bir kitap bulun"), "h3s2", _t("Üç kitap bulduk. Üçü de öksüre öksüre yazılmış."), { x: "mutlu" }),
    Ahmed: c(_t("Kahveciyi çağırın, bir de o anlatsın"), "h6p-2", _t("‘Duman gider, sohbet kalır’ dedi. Kızamadım."), { x: "mutlu" }),
    Orhan: c(_t("Kışlada yasak. Askere nefes lazım"), "o7h-3", _t("Yeniçeri ilk defa bir yasağı haklı buldu."), { x: "saskin" }),
    Yakub: c(_t("Dumanı bırak. Ne konuşuyorlar?"), "s5h-2", _t("Sizi, padişahım. Çoğu iyi şeyler."), { x: "saskin" }),
  },
  // Oğlun Mehmed: "Baba, bana ne öğüt bırakırsın?"
  son: {
    Korkud: c(_t("Bilmediğin şeye ‘bilmiyorum’ de"), "s4h4", _t("Herkes yüzüme bakarken de mi? …Peki baba. Derim."), { f: "muhur", x: "duygulu" }),
    Ahmed: c(_t("Kapındaki nöbetçinin adını öğren"), "h8", _t("Öğrendim baba. Dedesi de senin kapını beklemiş."), { f: "gul", x: "duygulu" }),
    Orhan: c(_t("Zaferin zekâtı affetmektir"), "o4h4", _t("Kılıcında yazıyor. Küçükken parmağımla okurdum."), { f: "kilic", x: "duygulu" }),
    Yakub: c(_t("En çok, susanı dinle"), "s5h3", _t("Az önce ben sustum. Duydun mu, baba?"), { x: "duygulu" }),
  },
};
export const tahtSoz = id => (KART[id] || {})[benKim()] || null;

// ============================================================ taht kavgası filmi (gerilim.js KAVGA)
// h: hangi yola yakın düşer (YOLLAR) · tr: gelişen yan · rel: Murad'la arası · yz: Murad'ın ve onun yüzü
const KAVGA = [
  { // Murad'ın mektubu: "Babam nereye gitti? Öğrendiğini yalnız bana yaz. Başkasına söylersen bilirim."
    Korkud: { t: _t("Mektubundaki yanlışları düzeltip geri yolla"), r: _t("Üç yanlış çıktı. Murad kâğıdı buruşturdu ama hepsini okudu."), h: "soz", tr: ["zeka", 0.6], rel: ["saygi", 5], yz: ["ofkeli"] },
    Ahmed: { t: _t("Ona babanı özleyip özlemediğini sor"), r: _t("Cevap gelmedi. Atlı, Murad'ın mektubu iki kere okuduğunu söyledi."), h: "sadik", tr: ["sosyal", 0.6], rel: ["sevgi", 6], yz: ["dusunceli"] },
    Orhan: { t: _t("\"Gel, yüzüme sor\" diye yaz"), r: _t("Atlı geri döndü. Murad'ın cevabı tek kelimeydi: \"Gelirim.\""), h: "kilic", tr: ["cesaret", 0.6], rel: ["saygi", 4], yz: ["sogukkanli"] },
    Yakub: { t: _t("Atlı su içerken heybesine bak"), r: _t("Aynı mektuptan bir tane daha var. Üstünde başka bir ad yazıyor."), h: "golge", tr: ["gozlem", 0.6], mektup: 1 },
  },
  { // Murad: "Babam ölürse kimin yanındasın?"
    Korkud: { t: _t("\"Soruyu yanlış sordun, ağabey\""), r: _t("\"Doğrusu ne?\" dedi Murad. \"Halk kimin yanında?\" dedin. Avluda kimse kıpırdamadı."), h: "soz", tr: ["ikna", 0.8], rel: ["saygi", 5], yz: ["saskin", "sakin"] },
    Ahmed: { t: _t("\"Atından in. Önce bir sarılayım\""), r: _t("Murad indi. Sarılırken kulağına bir şey söyledin. Bir daha sormadı."), h: "sadik", tr: ["sosyal", 0.8], rel: ["sevgi", 8], yz: ["duygulu", "mutlu"], sicak: 1 },
    Orhan: { t: _t("\"Babamın yanındayım. Ya sen?\""), r: _t("On atlı birden sustu. Murad ilk defa cevap bulamadı."), h: "kilic", tr: ["cesaret", 0.8], rel: ["saygi", 5], yz: ["saskin", "gururlu"] },
    Yakub: { t: _t("Hiçbir şey söyleme, gözlerine bak"), r: _t("Cevabı Murad verdi: \"Demek öyle.\" Ne anladığını hiç öğrenemedin."), h: "golge", tr: ["gozlem", 0.8], rel: ["saygi", 4], yz: ["supheli", "sogukkanli"] },
  },
];
export const kavgaSoz = n => (KAVGA[n] || {})[benKim()] || null;
// Sekiz yılın son cümlesi: "Yıllar geçti. Murad her adımını izletti. Mektupların açıldı, dostların sustu…"
export const yilSoz = () => ({ Korkud: _t("Sen okudun ve bekledin."), Ahmed: _t("Sen gülümsedin ve bekledin."), Orhan: _t("Sen kılıcını biledin ve bekledin."), Yakub: _t("Sen de onu izledin.") })[benKim()];

// ============================================================ ayrıntılı padişahlık: kardeşin kaderi ve kılıç kuşanma
// f: etkiler, court.js'teki adlarla (fx.pres, fx.unrest, fx.sad, nizam) oranın kendi işiyle uygulanır
const BUYUK = {
  murad: {
    Korkud: { t: _t("Kanunu baştan oku: orada ‘münasiptir’ yazıyor, ‘mecburidir’ değil"), ten: 0, pres: 2, nizam: 2, r: _t("Şeyhülislam satırı üç kere okudu. \"Padişahım haklı,\" dedi sonunda. \"Ceddiniz kapıyı açık bırakmış.\" Murad Manisa'da kaldı. O satır artık her medresede okunuyor.") },
    Ahmed: { t: _t("Manisa'ya ben gideceğim: sofrayı o kursun"), ten: 0, unrest: -0.03, sad: ["sokollu", -3], r: _t("Yedi gün yol gittin. Murad kapıda elinde iki kaşıkla bekliyordu. Ne konuştuğunuzu kimse bilmiyor. Ama dönüşünde Valide Sultan aylar sonra ilk defa güldü.") },
    Orhan: { t: _t("Ordunun sol kanadını ona ver: karşımda değil, yanımda dursun"), ten: 1, pres: 4, r: _t("Divan bir an nefes almadı. Murad beratı öpüp başına koydu. Sipahiler artık iki kardeşin de adını bağırıyor.") },
    Yakub: { t: _t("Manisa'da kalsın: aşçısını ben seçeceğim"), ten: 0, pres: 1, r: _t("Murad her akşam iyi yemek yiyor, sen her sabah iyi haber alıyorsun. Bir yıl sonra mektubunda tek cümle vardı: \"Aşçına selam söyle.\"") },
  },
  kilic: {
    Korkud: { t: _t("Önce namluda ne yazdığını okuyun"), nizam: 4, ulema: 6, r: _t("Kılıçta tek harf yoktu. \"Demek yazmak bize kaldı,\" dedin. Ulema bu sözü defterine geçirdi.") },
    Ahmed: { t: _t("Kalabalıktaki en yaşlı gazi kuşatsın"), unrest: -0.04, reaya: 6, r: _t("Doksanlık bir ihtiyar kılıcı titreyen elleriyle bağladı. Bütün Eyüp onunla ağladı.") },
    Orhan: { t: _t("Kimse kuşatmasın, kendim kuşanırım"), ocak: 8, ulema: -4, pres: 2, r: _t("Kılıcı kaptığın gibi beline taktın. Ocak gürledi. Ulema birbirine baktı.") },
    Yakub: { t: _t("Kim isterse kuşatsın. Yere bakanları yazın"), nizam: 6, r: _t("Herkes kılıca bakıyordu, sen kalabalığa. Akşama elinde üç isim vardı.") },
  },
};
export const buyukSoz = ad => (BUYUK[ad] || {})[benKim()] || null;
