// Büyük dertlerin başka yüzleri (2.37): yangın, deprem, sahte akçe, casus, kervan, hastalık… Biçim yuzler.js YUZ ile aynı: [anlatı, yeni seçenek].
import { _t } from "./i18n.js";

export const YUZ2 = {
  [_t("İstanbul yanıyor")]: [
    [_t("Yangın bu kez Çarşıkapı'da başladı. Kitapçılar önce kitapları çıkardı, sonra tezgâhları; sokak yanık kâğıt kokuyor. Ateş hâlâ yürüyor."), [_t("Sarayın bahçesini kitaplara aç"), "u5 e3 p2", _t("Gece yarısı Has Bahçe'ye on bin cilt taşındı. Sabah çiy düşmeden kimse uyumadı.")]],
    [_t("Ahırkapı'da bir ahır tutuştu, rüzgâr ateşi sahile sürdü. Atlar denize kaçmış; dalgaların arasında kırk baş görünüyor."), [_t("Kayıkları atlara yolla"), "r4 e2 p2", _t("Atlar karaya kayıkların peşinden yüzdü. O sahile artık At İskelesi diyorlar."), 5]],
    [_t("Ateş Fatih'te, bir düğün evinden çıktı. Gelin duvağıyla kova taşıyor; damat damda. İki mahalle birden yanıyor."), [_t("Düğünü sarayda bitir"), "r6 p3", _t("Gelin isli duvağını çıkarmadı. \"Bununla evlendim,\" dedi. Şehir o düğünü yangından çok konuştu."), 8]],
    [_t("Bu kez ateş Haliç'te bir katran ambarında. Duman günü gece etti; su dökünce büyüyor. Reisler kumla uğraşıyor."), [_t("Kum taşıyana gündelik ver"), "e4 r4 n1", _t("Bütün şehir etekle kum taşıdı. İkindiye duman ağardı; sahilin yarısı yer değiştirmişti."), 7]],
    [_t("Kuru bir gece, kırık bir kandil: Üsküdar'ın yokuşu yanıyor. Karşı kıyıdan bütün şehir seyrediyor, kimsenin elinden bir şey gelmiyor."), [_t("Saray kayıklarıyla karşıya geç"), "p5 r5", _t("Gün doğarken yüzün isliydi. Yaşlı bir kadın yüzünü kendi yazmasıyla sildi, sonra kim olduğunu sordu."), ["cesaret", "p-1 r3", _t("Rüzgâr kayığı geri çevirdi. Sabah vardığında ateş sönmüştü; ama gelmeye çalıştığını görmüşlerdi.")]]],
  ],
  [_t("Yer sarsıldı")]: [
    [_t("Öğle vakti yer inledi. Ayasofya'nın avizesi bir saat sallandı durdu; altında kimse kalmadı. Galata'da iki sokak yok."), [_t("Mimarları kubbelerin altına yolla"), "u4 n2", _t("Üç gün kubbeye baktılar. \"Dayanır,\" dedi en yaşlısı, sonra gidip altında namaz kıldı."), 6]],
    [_t("Gece iki sarsıntı geldi. İlkinde herkes sokağa çıktı; ikincisi onları kurtardı. Şimdi kimse evine girmek istemiyor."), [_t("Ordunun çadırlarını meydana kur"), "r6 a2 p2", _t("At Meydanı bir ay ordugâh oldu. Çocuklar taşınmak istemedi.")]],
    [_t("Kuyular bir gün önce bulanmış, köpekler susmamış. Sonra Edirne yolu yarıldı; köprünün ortasında bir araba kalmış."), [_t("Menzil yolunu gece gündüz onart"), "e4 n2", _t("On gün sonra ilk ulak geçti. Köprünün ortasındaki tekerlek izi hâlâ duruyor."), 9]],
    [_t("Sarsıntı kısa sürdü ama Yedikule'de bir burç denize indi. Enkazdan bir ses geliyor; kimse yerini bulamıyor."), [_t("Herkesi sustur, sesi dinle"), "p4 r5", _t("Bütün şehir nefesini tuttu. Üç saat sonra bir çocuk çıktı, elinde bir kuş kafesi."), ["gozlem", "r3", _t("Ses sabaha karşı kesildi. Ertesi gün o yere bir çeşme istediler; suyu hep akıyor.")]]],
  ],
  [_t("Kalpazanlar")]: [
    [_t("Sahte akçeler bu kez gerçeğinden güzel. Bir sarraf getirdi: \"Hünkârım, bunu yapan adam ya deli ya usta. Kenarı bizimkinden düzgün.\""), [_t("Ustayı bul, darphaneye al"), "e4 y-3 n1", _t("Usta geldi, kalıplara baktı, içini çekti. Bir yılda akçe düzeldi; sahtesini yapmak artık zahmetli."), ["zeka", "y2", _t("Usta izini kaybettirdi. Geriye bir akçe bıraktı; üstünde senin gülümseyen yüzün var.")]]],
    [_t("Pazarda bir çocuk sahte akçeyi dişiyle anlıyor. Tüccarlar onu tezgâhtan tezgâha taşıyor; çocuğun dişleri sızlıyor."), [_t("Çocuğa bir mihenk taşı hediye et"), "r4 e4", _t("Çocuk taşı boynuna astı. On yıl sonra şehrin en doğru sarrafı o olacak; şimdilik yalnız dişleri rahat."), 1]],
    [_t("Sahte akçe bir değirmenden çıkıyor. Gündüz un, gece gümüş öğütüyorlarmış; köylü ekmeğinde parıltı bulmuş."), [_t("Değirmeni gece bas"), "g6 y-3 d1", _t("Çuvallardan biri un, dokuzu kalıp çıktı. Değirmen artık yalnız un öğütüyor; sesi daha sakin."), ["cesaret", "g-3", _t("Haber önden gitmiş. Değirmende sıcak bir ocak ve kaçan bir kedi buldular.")]]],
  ],
  [_t("Bir casus")]: [
    [_t("Casus bu kez bir ressam. Çizdiği resimlerde kaleler hep arkada, ama hepsi ölçülü. Balyos \"sanat\" diyor."), [_t("Ressama yanlış bir kale çizdir"), "V3 p3", _t("Resim Venedik'e gitti. Orada bir yıl o kaleyi aradılar."), ["siyasi", "V-6", _t("Ressam eğri burcu fark etti, kibarca düzeltti. Resim yine de gitti.")]]],
    [_t("Tersane'de bir marangoz yakalandı; ayakkabısının topuğunda bir mektup vardı. Mektubu okuyamadılar, çünkü yalnız delikler var."), [_t("Delikleri bir haritanın üstüne koy"), "p4 a3 V-3", _t("Her delik bir limana oturdu. Marangoz haritaya bakıp \"Ben de bilmiyordum,\" dedi."), ["zeka", "a-2", _t("Hiçbir haritaya uymadı. Bir ay sonra bir çocuk buldu: nota.")]]],
    [_t("Casusu yakalayan bir yankesici: cebinden kese çekerken mühürlü bir liste çıkmış. Şimdi ikisi de huzurda, yankesici daha tedirgin."), [_t("Yankesiciyi bostancıya çırak ver"), "d2 y-2 V-4", _t("Bostancıbaşı ilk gün saatini kaybetti, ikinci gün buldu. Üçüncü gün çırağını övdü.")]],
    [_t("Balyosun kuşçusu her cuma aynı güvercini salıyor. Güvercin her cuma dönüyor, ama bacağındaki ip başka renk."), [_t("Güvercini bir hafta misafir et"), "V-3 p3 a2", _t("Balyos cuma günü pencereden ayrılmadı. Güvercin semirdi, dönmek istemedi.")]],
  ],
  [_t("Hac kervanı basıldı")]: [
    [_t("Kervan bu yıl kum fırtınasında yol şaşırdı; bulan aşiret su karşılığı bütün yükü istedi. Hacılar sağ, sırtlarında ihramdan başka bir şey yok."), [_t("Aşirete kuyu aç, yolu onlar beklesin"), "u5 r4 n2", _t("Aşiret o yolun bekçisi oldu. Ertesi yıl kervanı su ile karşıladılar, parasını istemediler."), 10]],
    [_t("Kervandan yalnız develer geldi. Yükleri tam, sahipleri yok. Baş devenin boynunda düğümlü bir ip: on iki düğüm."), [_t("Düğümleri bilen birini bul"), "u4 p4 r3", _t("Yaşlı bir deveci okudu: \"On iki konak geride, su başında.\" Hepsi oradaydı, develeri merak ediyorlardı."), ["gozlem", "u-2", _t("Kimse okuyamadı. Hacılar bir ay sonra yürüyerek geldi; düğümü bağlayan pek kırgındı.")]]],
  ],
  [_t("Taşan kasa")]: [
    [_t("Defterdar sabaha kadar saymış, sonra bir daha saymış. \"Hünkârım, sandık kalmadı. Son torbayı kendi yatağıma koydum.\""), [_t("Bir ay boyunca ekmek saraydan"), "r9 u3 p3", _t("Fırınların önünde kuyruk değil, sofra kuruldu. Defterdar yatağına kavuştu."), 30]],
    [_t("Hazine kapısı kapanmıyor: dolu değil, fazla dolu. Muhafızlar sırtıyla dayanıyor. İçerden bir akçe yuvarlandı, eşiğe geldi, sana baktı."), [_t("Yetimlerin sandığını sen doldur"), "r8 s3 p3", _t("Dört yüz yetimin adına birer kese kondu. Her kesenin içinde bir de adları var, doğru yazılmış."), 28]],
  ],
  [_t("Padişah rahatsız")]: [
    [_t("Sabah kaftan ağır geldi. Omzunda bir el gibi. Hekimbaşı sordu, sen \"yoruldum\" dedin; o defterine başka bir kelime yazdı."), [_t("Defterdeki kelimeyi sor"), "s2 p1", _t("\"Özlem,\" yazmış. Neyi olduğunu sormadı. O hafta eski bir arkadaşına mektup yazdın, uykun geldi.")]],
    [_t("Merdivende dizlerin seni taşımadı. Kimse görmedi, bir tek hademe gördü. Kolunu uzattı, sonra hiç uzatmamış gibi çekti."), [_t("Hademenin koluna gir"), "s4 r2", _t("İkiniz bahçeye kadar yürüdünüz. O da dizinden dertliymiş. Her sabah birlikte yürüyorsunuz artık.")]],
    [_t("Üç gündür başın çatlıyor. Hekimbaşı bir şişe, müneccimbaşı bir yıldız, mutfak bir çorba getirdi. Üçü de kapıda, birbirine bakıyor."), [_t("Üçünü de içeri al, çorbayı paylaş"), "s4 u1", _t("Çorba bitince şişe unutuldu, yıldız battı. Baş ağrısı da onlarla gitti.")]],
    [_t("Öksürük geçmiyor. Divanda her öksürüğünde bir vezir öbürüne bakıyor; bakışların sayısını tutmaya başladın."), [_t("Bir haftalığına Yalı Köşkü'ne çekil"), "s3 n-1", _t("Deniz havası iyi geldi. Dönünce öksürmedin; vezirler bu kez de buna baktı."), 3]],
    [_t("Gece ateşin çıktı. Rüyada hep aynı koridoru yürüdün; sonundaki kapı çocukluğunun odasına açılıyordu. Uyandığında avucun terliydi."), [_t("Rüyayı hekimbaşına anlat"), "s3 u1", _t("\"Evi özlemişsiniz,\" dedi, büyüdüğün yerden bir avuç kiraz getirtti. Kiraz mevsimi değildi; nasıl bulduğunu söylemedi.")]],
  ],
  [_t("Cibali yangını")]: [
    [_t("Cibali yine yanıyor. Üç gün önce sönmüştü; bu gece küllerin altından kalktı. Halk kovaları kaldırmamış, iyi ki."), [_t("Kül soğuyana kadar nöbet tuttur"), "r4 n2 d1", _t("Kırk gece nöbet tutuldu. Kırk birinci gece nöbetçiler de uyudu, ateş de."), 4]],
    [_t("Cibali'de bu kez baharatçı dükkânları tutuştu. Bütün Haliç hapşırıyor, kediler sersem. Kimi alevden, kimi kokudan kaçıyor."), [_t("Yeni sokağı iki araba geniş aç"), "e3 n3 r2", _t("Yeni sokağa ilk giren, iki su arabası oldu; yan yana, yarışarak."), 14]],
  ],
};
// En sık dönen üç töreye daha çok hâl: yuzler.js'teki listelerin sonuna eklenir
export const DAHA = {
  [_t("Bayramlaşma")]: [
    [_t("Bu bayram kürk küçük gelmiş: terzi ölçüyü yanlış almış. Üç paşanın üçü de omuzlarını içine çekiyor, belli etmeden. Kime giydireceksin?"), [_t("Kürkü bir yetime ver, büyüyünce giysin"), "r5 s2 p1", _t("Çocuk kürkün içinde kayboldu, yalnız gülüşü dışarıda kaldı. Üç paşa omuzlarını bıraktı.")]],
    [_t("Bayram sabahı üç paşa aynı anda aynı şiiri ezberlemiş, sana okuyacaklar. İlki başladı, ötekilerin yüzü düştü. Kürk ortada."), [_t("Son beyti ötekilere okut"), "s4 u1 f-1", _t("İkisi birden okudu, ilki bile alkışladı. Şiirin sahibi arkada duran kâtipmiş; o da gülümsedi.")]],
    [_t("Kürkün yakasında bir güve deliği var. Üç paşa da gördü, üçü de görmemiş gibi yapıyor. Yine de istiyorlar. Kime giydireceksin?"), [_t("\"Deliği gören var mı?\" diye sor"), "y-3 p2", _t("Uzun bir sessizlik. Sonra en yaşlısı, \"Ben,\" dedi. Doğruyu söyleyen o yıl hiç üşümedi."), ["gozlem", "p-1", _t("Üçü birden \"Ne deliği, hünkârım?\" dedi. Delik o günden beri devlet sırrı.")]]],
    [_t("Paşalar sırada ama biri yaslı: geçen ay kardeşini gömmüş. Kürkü istemiyor, yalnız elini öpüp gitmek istiyor. Öbür ikisi bekliyor."), [_t("Onu yanına oturt, tören beklesin"), "s5 p2", _t("Hiç konuşmadınız. Mehter bile yavaşladı. Kürk o bayram sandıkta kaldı, kimse sormadı.")]],
  ],
  [_t("Kafesin ardında")]: [
    [_t("İki paşa divan bittikten sonra tavla açmış; zarla birlikte adlar da atılıyor. Birinin adını iki kez duydun. Ne yapacaksın?")],
    [_t("Kafesin ardında bugün yalnız değilsin: tahtaya bir çocuk eli çizik atmış, küçük bir kayık. Kim bilir hangi şehzade. Aşağıda paşalar konuşmaya başladı. Ne yapacaksın?")],
    [_t("Aşağıda iki paşa susuyor. Susmaları konuşmalarından uzun sürdü. Sonra biri tek kelime söyledi, öbürü başını salladı. Ne yapacaksın?")],
    [_t("Birinin öksürüğü, ötekinin yüzüğü masaya vuruyor: üç kısa, bir uzun. Bu bir işaret olabilir ya da sadece bir alışkanlık. Ne yapacaksın?")],
    [_t("Paşalar bugün kapıyı açık bırakmış; rüzgâr sözleri dağıtıyor, sana yalnız yarım cümleler geliyor: \"…kışa kalmaz…\", \"…kimse bilmez…\". Ne yapacaksın?")],
  ],
  [_t("Cuma selamlığı")]: [
    [_t("Yol kenarında bir kör adam duruyor; kâğıdını yanlış yöne uzatıyor. Öbür iki kâğıt tam önünde. Birini alabilirsin.")],
    [_t("Bugün kâğıtlar uçurtmaya bağlı: çocuklar üç dileği göğe salmış, ipler elinin yetişeceği yerde. Birini çekebilirsin.")],
    [_t("Sert rüzgârda selamlık. Üç kâğıt da uçmak istiyor; ikisini yaşlı kadınlar, birini genç bir tüccar sıkıca tutuyor. Alay duramaz; birini al.")],
    [_t("Köprünün üstünde kalabalık sıkıştı. Üç kâğıt sana doğru elden ele geliyor; kimin hangisini yazdığı belli değil. Birini al.")],
    [_t("Atının yelesine biri görmeden üç küçük kâğıt düğümlemiş. Solaklar telaşlı, at memnun. Birini çözecek kadar vaktin var.")],
  ],
};
// Yılbaşı sabahları: niyet sorulmadan önceki tek cümle
export const YILBASI = [
  _t("Ocaktaki kütük gece boyunca yandı, sabah içinden bir çivi çıktı. Eski bir gemidenmiş."), _t("Bir yeniçeri kardan padişah yapmış. Sakalı eksik; kimse söylemeye cesaret edememiş."),
  _t("Takvimci yeni takvimi getirdi. Bir günün altı çizili, ama neden çizdiğini hatırlamıyor."), _t("Çeşmeler dondu. Sakalar buz kırıyor, sokaklar cam gibi çınlıyor."),
  _t("Yılın ilk ekmeği huzuruna geldi, hâlâ sıcak. Fırıncı adını altına yazmış, sonra silmiş."), _t("Kütüphaneci geçen yılın kitaplarını saydı: on dört eksik, on altı fazla."),
  _t("Bu gece şehirde kimse doğmadı, kimse ölmedi. Kadı bunu ayrı bir deftere yazdı."), _t("Bir leylek gitmemiş, kışı kubbede geçiriyor. Halk ona bir ad takmış: Vezir."),
  _t("Yılın ilk gemisi limana sisle birlikte girdi. Yükünden önce çanı duyuldu."), _t("Eski kaftanının cebinden kuru bir incir çıktı. Kaç yıllık, bilmiyorsun; yine de yedin."),
  _t("Kâtipler yeni yılın sayısını yazmaya alışamadı. Üç fermanda hâlâ geçen yıl."), _t("Aynanın buğusuna biri \"hayırlı yıllar\" yazmış. Harfler çocuk elinden."),
  _t("Atın yılın ilk sabahı ahırın kapısını kendi açmış. Seyis özür diliyor, at dilemiyor."), _t("Bir dervişe yeni yılı sordular. \"Eskisi bitti mi ki?\" dedi."),
];
