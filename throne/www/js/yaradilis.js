// Padişahın yaradılışı (2.34): hanedanın her yeni padişahı başka bir merakla tahta çıkar. Merakı devlete her yıl küçük bir iz bırakır, saltanatının içinde üç kez de kendi sahnesini açar.
//  Kayıt: g.court.yar = { id, n: açılan sahne, at: sıradaki sahnenin ayı, son: önceki padişahların merakları }. Oyuncunun kendi şehzadesinde yoktur; o kendi huyunu şehzadeliğinde kazanır.
import { _t } from "./i18n.js";
import { WHO_NAME, EXTRA_LOOKS } from "./court.js";
import { sec, et } from "./donus.js";
import "./nesne2.js";

const kisi = (id, ad, o) => { WHO_NAME[id] = ad; EXTRA_LOOKS[id] = { full: true, age: 40, skin: "#d8ab88", trim: "#c9a24a", inner: "#ece2cc", hat: "sarik", mustache: true, ...o }; };
kisi("yavci", _t("Avcıbaşı"), { age: 46, skin: "#b87a50", robe: "#2f4a2c", hat: "kulah", cap: "#6a4a22", beard: "#3a2414", beardLen: 0.3 });
kisi("ysair", _t("Şair"), { age: 38, robe: "#5a2a4a", beard: "#2a1a12", beardLen: 0.25 });
kisi("yhattat", _t("Hattat"), { age: 66, robe: "#3a4a3a", beard: "#e4dfd4", beardLen: 0.7 });
kisi("ypehlivan", _t("Başpehlivan"), { age: 33, skin: "#c48a62", robe: "#6a4a2a", hat: "takke", cap: "#8a2a22", beard: "#1c120c", beardLen: 0.2 });
kisi("yusta", _t("Sedefkâr usta"), { age: 57, robe: "#5a4a32", hat: "takke", cap: "#e8dcc4", beard: "#b8b0a2", beardLen: 0.45 });
kisi("ykuyumcu", _t("Kuyumcubaşı"), { age: 51, robe: "#4a2a5a", trim: "#e0c070", beard: "#6a5a4a", beardLen: 0.4 });
kisi("ymuneccim", _t("Müneccimbaşı"), { age: 60, robe: "#22305a", trim: "#d8c890", beard: "#cfc8ba", beardLen: 0.6 });
kisi("ybahcivan", _t("Çiçekçibaşı"), { age: 49, skin: "#b87a50", robe: "#3a6a4a", hat: "takke", cap: "#d8b45a", beard: "#7a6a5a", beardLen: 0.35 });
kisi("yneyzen", _t("Neyzen"), { age: 44, robe: "#6a5a42", hat: "kulah", cap: "#a88a5a", beard: "#4a3a2a", beardLen: 0.4 });
kisi("ysaatci", _t("Saatçi usta"), { age: 53, skin: "#ecc8ac", robe: "#2a3a4a", hat: "takke", cap: "#3a2a22", beard: "#a8763e", beardLen: 0.3 });
kisi("yseyyah", _t("Gezgin"), { age: 47, skin: "#b87a50", robe: "#7a5a32", beard: "#5a4630", beardLen: 0.5 });
kisi("yesnaf", _t("Esnaf kethüdası"), { age: 52, robe: "#6a4a2a", beard: "#8a8074", beardLen: 0.4 });
kisi("ymuhtesib", _t("Muhtesib"), { age: 43, robe: "#2a4a4a", beard: "#1c120c", beardLen: 0.2 });
kisi("ymuvakkit", _t("Vakit ustası"), { age: 63, robe: "#3a3a52", beard: "#d8d2c6", beardLen: 0.55 });
kisi("ykadin", _t("Dul kadın"), { age: 50, woman: true, hair: "#3a2418", robe: "#4a4a52", trim: "#8a8a92", inner: "#d8ccb8", hat: "yasmak", cap: "#f2ece0", veil: true, mustache: false });

// yaradılış: [kimlik, ad, cülusta söylenen söz, her yılın etkisi, üç sahne: [yer, kişiler, nesne, başlık, anlatı, seçenekler]]
export const YAR = [
  ["avci", _t("Avcı"), _t("Kafesten çok atın sırtını bilir: sabah ezanından önce Kâğıthane'de geyik izi sürer."), "a2 m2 g-3", [
    ["sefer", ["yavci"], "yay", _t("İlk sürek avı"), _t("Avcıbaşı diz çöktü: \"Edirne korusunda koca boynuzlu bir geyik var, hünkârım. Üç padişah kovaladı, hiçbiri yaklaşamadı.\""), [
      [_t("Tek başına, yayla git"), "m4 p4", _t("Geyik kırk adımda durup sana baktı. Yayı indirdin. Avcılar bu hikâyeyi vurduğun her avdan çok anlattı."), ["sabir", "p-2", _t("Dal kırıldı, geyik gitti. Akşam ateşin başında kimse konuşmadı.")]],
      [_t("Bin köylüyle büyük sürek kur"), "m5 r-4 a3", _t("Üç gün davul çalındı. Av boldu, ama köylünün ekini at nalı altında kaldı.")],
      [_t("Koruyu köylüye aç"), "r6 a-2", _t("O kış Edirne köylerinde et pişti. Geyiği kimse vurmadı; uğur sayıldı.")]]],
    ["divan", ["sadr", "yavci"], "mektup", _t("Boş duran taht"), _t("Sadrazam kapıda üç gündür bekleyen evrakı gösterdi: \"Hünkârım bu ay on sekiz gün avdaydı. Elçi, kürsünün gölgesine selam verdi.\""), [
      [_t("Evrakı av çadırına getirin"), "n2 a2", _t("Ferman çadırda mühürlendi; bir köşesinde çamurlu pati izi kaldı. Kimse değiştirmeye cesaret edemedi.")],
      [_t("Bir ay ava çıkma"), "n4 p3 m-2", _t("Divan her sabah dolu kuruldu. Tazılar avluda uluyordu.")],
      [_t("Devleti sadrazam yürütsün"), "n-3 f5 m3", _t("Sadrazam eğildi. Doğrulurken gülümsediğini yalnız kapıdaki cüce gördü.")]]],
    ["sehir", ["yavci", "dgenc"], "dogan", _t("Yaralı doğan"), _t("Bir çocuk, kanadı kırık bir doğan getirdi. Ayağındaki halkada senin tuğran var; geçen kış kaybettiğin kuş."), [
      [_t("Çocuğu doğancı çırağı yap"), "r4 p2", _t("Kuş baharda uçtu, çocuğun omzuna döndü. Senin koluna artık yalnız selam vermeye geliyor.")],
      [_t("Ödülünü ver, kuşu al"), "r2", _t("Çocuk keseyi aldı ama gözü kuşta kaldı."), 4]]]]],
  ["sair", _t("Şair"), _t("Divan yapraklarının arkasına beyit yazar; gizli bir takma adı olduğu söylenir."), "u2 p1 a-1", [
    ["divan", ["ysair"], "divit", _t("İmzasız gazel"), _t("Şehirde imzasız bir gazel dolaşıyor. Şair okurken yüzüne bakıyor: \"Kim yazdıysa, hünkârım, çok yalnız biri.\" Gazel senin."), [
      [_t("\"Kötü bir gazel değil,\" de, sus"), "p2 s2", _t("Şair eğildi. Ertesi gün sana karşılık bir şiir yolladı; o da imzasızdı.")],
      [_t("Takma adını açıkla"), "u4 p3 a-2", _t("Medreselerde elden ele dolaştı. Yeniçeri kahvesinde ise \"Kılıcı da kafiyeli mi?\" diye gülüştüler.")]]],
    ["divan", ["ysair", "kazasker"], "rulo", _t("Zehir gibi bir hiciv"), _t("Bir şair, vezirlerini bir bir taşlayan bir hiciv yazmış. Son beyitte sen varsın: \"Bahçıvan uyur, güller hırsızın.\" Vezirler boynunu istiyor."), [
      [_t("Şairi çağır, yüzüme okusun"), "n3 y-4 p3", _t("Sesi titreyerek okudu. Son beyitte durdu. \"Devam et,\" dedin. O gece iki vezirin defteri istendi.")],
      [_t("Uzak bir şehre kadı yap"), "s2 u1", _t("Hem ödül hem sürgün. Üç yıl sonra oradan yeni bir divan geldi; içinde tek hiciv yoktu.")],
      [_t("Vezirlere bırak"), "s4 u-5 p-3", _t("Şairi bir daha gören olmadı. Beyti ise bütün şehir ezberledi.")]]],
    ["harem", ["ysair"], "kitap", _t("Divanın son sayfası"), _t("Yıllardır yazdıkların ciltlenmiş, önünde duruyor. Son sayfa boş. Şair soruyor: \"Oraya ne yazalım?\""), [
      [_t("Halk için bir dua yaz"), "r4 u2", _t("Camilerde okundu. Kimin yazdığını bilmeyenler bile ezberledi.")],
      [_t("Boş bırak"), "p4", _t("\"Bitmemiş divan\" dediler. Senden sonra gelenler o sayfaya bakıp bir şey yazmaya çekindi.")]]]]],
  ["hattat", _t("Hattat"), _t("Parmakları mürekkepli gezer; sabahları bir satırı kırk kez yazar."), "u3 e1", [
    ["divan", ["yhattat"], "divit", _t("Hocanın düzeltmesi"), _t("Yaşlı hattat yazına baktı, kalemi aldı ve padişahın elifini herkesin önünde düzeltti: \"Bu elif eğilmiş. Birinden mi korkuyor?\""), [
      [_t("Elini öp, baştan yaz"), "u5 p2", _t("Altmış altıncı elif doğru çıktı. Hoca kenarına tek bir nokta koydu; en büyük övgüsü buydu.")],
      [_t("\"Padişahın elifi eğilmez\" de"), "u-3 s2", _t("Hoca sessizce hokkasını topladı. Kapıda durdu: \"Eğilir, hünkârım. Yalnız söyleyen bulunmaz.\"")]]],
    ["sehir", ["yhattat", "yesnaf"], "cini", _t("Caminin kuşağı"), _t("Yeni caminin kubbe kuşağına yazı lazım. Ustalar senden istemeye çekiniyor; sabahtan beri birbirlerini dürtüyorlar."), [
      [_t("İskeleye kendin çık, yaz"), "p5 u3", _t("Yedi gün iskelede çalıştın. Aşağıda namaz kılanlar başını kaldırınca senin yazını görüyor."), ["sabir", "p-1 u1", _t("Boya aktı, bir harf silindi. Ustalar geceleyin düzeltti ve hiçbir şey söylemedi.")]],
      [_t("Genç bir hattata ver"), "e4 u2", _t("Delikanlı elleri titreyerek yazdı. Altına kendi adını koymasına izin verdin."), 6]]],
    ["gece", ["yhattat"], "rulo", _t("Sahte ferman"), _t("Hoca iki fermanı yan yana koydu. Tuğraların ikisi de senin gibi, ama biri sahte. \"Gözle değil, nefesle bak,\" diyor."), [
      [_t("Soldaki sahte: kalem ortada durmuş"), "n4 y-5", _t("Sahtekâr üç gün sonra bir kâtibin odasında bulundu. Yüz yedi ferman yazmış."), ["gozlem", "n-2 y2", _t("Yanıldın. Sahte ferman o hafta bir köyün vergisini ikiye katladı.")]],
      [_t("Bundan böyle gizli bir nokta koy"), "n3", _t("Noktanın yerini yalnız sen ve hocan biliyor. Hoca ölünce yalnız sen bileceksin.")]]]]],
  ["pehlivan", _t("Pehlivan"), _t("Sabah idmanını hiç kaçırmaz; altmış okkalık gürzü çocuk oyuncağı gibi çevirir."), "a3 m2 u-1", [
    ["sehir", ["ypehlivan"], "kemer", _t("Yağlı güreş"), _t("Çayırda pehlivanlar el ense çekiyor. Başpehlivan seni görünce eğildi, ama gözünde bir soru var: \"Hünkârım da soyunur mu?\""), [
      [_t("Kispeti giy, çık"), "a5 m5 p2", _t("Yarım saat sürdü. İkiniz de çimene düştünüz. \"Berabere,\" dediler; kimse inanmadı, herkes sevindi."), ["kuvvet", "a3 p-3", _t("Sırtın yere geldi. Bütün çayır sustu. Sonra sen güldün, onlar da güldü.")]],
      [_t("Galibe altın kemer tak"), "e2 a3", _t("Kemer o akşam bir köy meydanında dolaştı; sabaha kadar davul çalındı."), 6]]],
    ["divan", ["yeniceri", "ypehlivan"], "gurz", _t("Gürzün taşı"), _t("Ocak, attığın gürzün düştüğü yere bir nişan taşı dikmek istiyor. Ölçtüler: bir önceki rekoru iki adım geçmişsin. Yalnız sen biliyorsun, o gün rüzgâr arkandaydı."), [
      [_t("\"Rüzgârı da yazın\" de"), "p5 a3", _t("Taşın altına bir satır eklendi: \"Rüzgâr yardım etti, o söyledi.\" En çok o satır okundu.")],
      [_t("Taşı diksinler"), "a4 m2", _t("Taş dikildi. Her genç yeniçeri orada bir kez gürz attı.")]]],
    ["harem", ["valide", "ypehlivan"], "gurz", _t("Yaşlanan kol"), _t("Bu sabah gürz havada durmadı, düştü. Avludakiler başka yere baktı. Başpehlivan yerden kaldırıp sana uzattı; ağırlığını o da biliyor."), [
      [_t("Gürzü bir gence ver"), "a4 p3", _t("Delikanlı iki eliyle zor kaldırdı. \"Yarın yine gel,\" dedin.")],
      [_t("Daha hafifini döktür, kimseye söyleme"), "m3 s1", _t("Tophane usta sır tuttu. Gürz aynı görünüyor, ama artık yalnız sen kaldırıyorsun.")]]]]],
  ["sedef", _t("Sedefkâr"), _t("Elleri hep talaş ve sedef tozu; kendi yaptığı rahlede okur."), "e3 u1", [
    ["divan", ["yusta"], "sedef", _t("Atölyedeki padişah"), _t("Sarayın bodrumundaki atölyede bir kutu yapıyorsun. Usta kapağı kaldırdı, indirdi: \"Menteşesi gıcırdıyor. Satılmaz bu.\" Seni tanımazlıktan geliyor."), [
      [_t("Pazarda sattır, kimin yaptığını söyleme"), "e4 r2", _t("Kutu on iki akçeye gitti. Alan kadın içine iğnelerini koydu. O on iki akçeyi hazineye değil, cebine koydun.")],
      [_t("Menteşeyi yeniden yap"), "e3 p1", _t("Üçüncü menteşe ses çıkarmadı. Usta ilk kez \"hünkârım\" dedi.")]]],
    ["divan", ["yusta", "yesnaf"], "sedef", _t("Kızıldeniz sedefi"), _t("Sedef getiren gemi gecikti; Eminönü'nde elli usta boş oturuyor. Sarayın deposunda üç sandık sedef var, tahtın için ayrılmış."), [
      [_t("Sandıkları esnafa dağıt"), "e6 p2", _t("Tahtın sade kaldı. Elli evde ocak tüttü, her kutunun kapağında bir parça senin sedefin.")],
      [_t("Parasıyla sat"), "g7 e2", _t("Pazarlık sıkı geçti. Ustalar homurdandı ama işleri yürüdü.")]]],
    ["sehir", ["yusta", "dmarangoz"], "sedef", _t("Ustanın son işi"), _t("Usta hastalandı. Yarım kalan minber kapısını sana bıraktı. Üstünde tek boşluk var: bir avuç içi kadar."), [
      [_t("Boşluğu kendin tamamla"), "u4 e3", _t("Üç gece sürdü. Kapıya bakan, nerede onun elinin bitip seninkinin başladığını bulamıyor.")],
      [_t("Çırağına bitirt"), "e5", _t("Çırak bitirince ağladı. Dükkânın anahtarını ona verdin.")]]]]],
  ["kuyumcu", _t("Kuyumcu"), _t("Trabzon'da çırak durmuş dedeleri gibi, yüzüğünü kendi döker."), "e2 g2 r-1", [
    ["divan", ["ykuyumcu"], "elmas", _t("Kusurlu elmas"), _t("Frenk elçisi iri bir elmas yolladı. Kuyumcubaşı kulağına eğildi: \"İçinde çatlak var, hünkârım. Kesersek ikiye bölünür. Bilerek mi yolladılar, bilmiyorum.\""), [
      [_t("Kendin kes"), "p5 g4", _t("Tek vuruş. İki eşit damla çıktı. Elçi ziyafette birini yüzüğünde gördü ve lokmasını yutamadı."), ["sabir", "g-2", _t("Taş tuz gibi dağıldı. Kuyumcubaşı süpürgeyi eline aldı, tek söz etmedi.")]],
      [_t("Çatlağı elçiye göster"), "p3 V-1 n1", _t("Elçi büyüteçten baktı ve kızardı. Bir ay sonra başka bir taş geldi, tertemiz.")]]],
    ["sehir", ["yesnaf", "ykuyumcu"], "altin", _t("Eksik ayar"), _t("Kapalıçarşı'da bir dükkânda düşük ayar altın buldun; dilinle anladın. Dükkân sahibi bütün çarşının gözü önünde titriyor."), [
      [_t("Terazisini kır, dükkânı kapat"), "r4 e-2 y-3", _t("O hafta bütün terazilerin ayarı kendiliğinden düzeldi.")],
      [_t("Aldattıklarını bulup ödesin"), "r5 e1", _t("Kırk gün kapı kapı dolaştı. Son kapıda ona kahve yerine şerbet verdiler.")]]],
    ["harem", ["valide", "ykuyumcu"], "tac", _t("Eritilen taç"), _t("Hazine dairesinde kimsenin takmadığı ağır bir altın taç var; Venedik işi, yüz yıllık. Kuyumcubaşı potayı ısıttı ve sana bakıyor."), [
      [_t("Erit, akçe bas"), "g12 p-2", _t("Altın yavaşça aktı. Kenardaki küçük bir melek yüzü en son eridi.")],
      [_t("Olduğu gibi sakla"), "p3 u1", _t("Sandığa geri kondu. Üstüne bir kâğıt: \"Eritilmesin.\" Altına imzanı attın.")]]]]],
  ["muneccim", _t("Göğe bakan"), _t("Geceleri damda usturlapla oturur; yıldızların adını vezirlerinkinden iyi bilir."), "u1 n1 g-2", [
    ["gece", ["ymuneccim"], "usturlap", _t("Uğurlu saat"), _t("Müneccimbaşı ter içinde: \"Donanma yarın denize inecek, ama yıldızlar öbür günü gösteriyor.\" Kaptanlar rüzgârın yarın döneceğini söylüyor."), [
      [_t("Rüzgâra güven"), "m3 u-1", _t("Gemiler tam vaktinde açıldı. Müneccimbaşı üç gün takvimine bakıp sustu.")],
      [_t("Bir gün bekle"), "u2 m-2", _t("Ertesi gün lodos çıktı; gemiler dört gün daha bekledi. Yıldızlar buna dair bir şey söylememişti.")]]],
    ["kuyruk", ["ymuneccim", "seyhulislam"], "usturlap", _t("Kuyruklu misafir"), _t("Gökte kuyruklu bir yıldız belirdi. Mahalleli damlara çıktı; kimi dua ediyor, kimi eşyasını topluyor."), [
      [_t("Damlara çık, halka anlat"), "r5 p3", _t("\"Bir misafir,\" dedin, \"kapıyı çalmadan geçer.\" Çocuklar ona ad taktı: Saçaklı.")],
      [_t("Üç gün sadaka dağıt"), "r4 u3", _t("Üçüncü gece yıldız soldu. Herkes sadakanın işe yaradığına emin."), 8],
      [_t("Yalnız kendin seyret, çiz"), "u1 p1", _t("Çizimin kırk gece sürdü. Defterin kenarına not düştün: \"Dönerse, dönmeden önceki yerine baksınlar.\"")]]],
    ["divan", ["ymuneccim"], "mektup", _t("Kendi yıldızın"), _t("Müneccimbaşı mühürlü bir kâğıt uzattı. Doğduğun saate bakıp ömrünü hesaplamış. Elleri titriyor. Kâğıt ince; ışığa tutsan okunur."), [
      [_t("Okumadan yak"), "p4 n2", _t("Müneccimbaşı derin bir nefes aldı. Kâğıtta ne yazdığını o da unutmak istiyordu.")],
      [_t("Aç, oku"), "f-4 s2", _t("Uzun uzun baktın, sonra güldün. Kimse neden güldüğünü öğrenemedi. O hafta yarım kalan bütün işlerini bitirdin.")]]]]],
  ["bahce", _t("Bahçe sevdalısı"), _t("Vezirlerin adını karıştırır, lalelerinkini asla."), "r2 s1 g-2", [
    ["divan", ["ybahcivan"], "lale", _t("Adsız lale"), _t("Çiçekçibaşı bir saksı getirdi: uçları iğne gibi, içi süt beyazı bir lale. \"On iki yıl uğraştım, hünkârım. Adını siz koyun.\""), [
      [_t("Çiçekçibaşının kızının adını ver"), "r3 e2", _t("Adam saksıya sarıldı. Ertesi bahar o lale bütün mahallede açtı.")],
      [_t("Soğanlarını yalnız saraya sakla"), "s3 e-2 g3", _t("Bir soğanı bir at fiyatına çıktı. Geceleri bahçeye nöbetçi kondu.")]]],
    ["sehir", ["koylu", "ybahcivan"], "lale", _t("Çiçek mi, buğday mı"), _t("Haliç kıyısındaki yeni bahçen bitti. Bahçıvanlar çalışırken köylüler duvarın ardından bakıyor. Biri sesleniyor: \"Bu toprak buğday da verirdi!\""), [
      [_t("Yarısını ekine ayır"), "r5 p2", _t("Lalelerin arkasında başaklar sallandı. Yabancı elçiler bunu yeni bir moda sandı.")],
      [_t("Bahçeyi cuma günleri halka aç"), "r4 e2", _t("İlk cuma kimse çimene basmaya cesaret edemedi. Üçüncü cuma çocuklar havuzda gemi yüzdürdü.")],
      [_t("Duvarı yükselt"), "r-4 s2", _t("Ses kesildi. Duvarın dışına biri kömürle bir başak çizmiş.")]]],
    ["harem", ["ybahcivan"], "kaplumbaga", _t("Kaplumbağalı gece"), _t("Çiçekçibaşı kaplumbağaların sırtına mumlar dikti; lalelerin arasında yavaş yavaş dolaşıyorlar. Sadrazam kulağına masrafı fısıldıyor."), [
      [_t("Bu gece masraf konuşulmaz"), "s4 p2", _t("Işıklar sabaha kadar gezdi. Bir kaplumbağa havuzun başında uyuyakaldı, mumu en son söndü."), 10],
      [_t("Mumları camilere yolla"), "u4 r2", _t("Bahçe karardı. O hafta yedi mahalle camisi ışıl ışıldı.")]]]]],
  ["tebdil", _t("Tebdil gezen"), _t("Kaftanını çıkarıp dervişe, softaya, hamala benzer; kendi şehrini kendi gözüyle görür."), "r3 y-1 f1", [
    ["sokakgece", ["ykadin"], "somun", _t("Sönük pencere"), _t("Derviş kılığında geçerken bir evden taş kaynatan bir kadın gördün. Çocuklara \"Pişiyor,\" diyor. Seni içeri çağırdı: \"Yemeğimiz yok ama ateşimiz var.\""), [
      [_t("Un çuvalını kendi sırtında getir"), "r6 p3", _t("Kapıya un, yağ ve odun bıraktın. Kadın arkandan seslendi: \"Allah seni padişah etsin!\""), 2],
      [_t("Mahallenin imamını sorguya çek"), "r4 u-2 y-2", _t("Fakir defterinde o evin karşısına \"yardım edildi\" yazılmış. Defterde böyle on dokuz ev daha çıktı.")]]],
    ["sokakgece", ["ymuhtesib", "dkumas"], "sikke", _t("Rüşvet isteyen el"), _t("Kumaşçı kadının tezgâhında zabıta sana elini uzattı: \"Derviş baba, burada durmanın da bir bedeli var.\" Avucunda altı akçe parlıyor."), [
      [_t("Yedinciyi ver, yüzünü ezberle"), "y-6 e4", _t("Ertesi sabah divana çağrıldı. Tahttaki yüzü görünce cebindeki yedi akçeyi yere bıraktı.")],
      [_t("Hemen orada kimliğini aç"), "e5 p3 f3", _t("Bütün sokak yere kapandı. Artık her derviş biraz padişah gibi karşılanıyor; tebdil gezmek zorlaştı.")]]],
    ["gece", ["bostanci", "yseyyah"], "cubuk", _t("Kahvedeki söz"), _t("Kahvede bir gezgin padişahı anlatıyor: \"İyi adam derler. Ama iyi adamlar geç duyar.\" Yanındaki sana dönüyor: \"Sen ne dersin, derviş?\""), [
      [_t("\"Belki de kapısını kimse çalmıyor\" de"), "r4 n2", _t("Gezgin durdu. Ertesi sabah sarayın kapısında kırk kişilik bir sıra vardı; en önde o.")],
      [_t("\"Haklısın\" de, hesabı öde"), "p2 r3", _t("Kahveci parayı sayarken bir altın buldu. Kapıya koştu; sokak boştu."), 1]]]]],
  ["musiki", _t("Müzisyen"), _t("Divandan çok meşk odasında bulunur; ney üflerken saat sormaz."), "s2 u1 m-1", [
    ["harem", ["yneyzen"], "ney", _t("Çatlak ney"), _t("Neyzen yeni bestene kulak verdi, uzun uzun sustu. \"Üçüncü hanede yalan var,\" dedi. \"Orada ağlamak istemişsiniz, süslemişsiniz.\""), [
      [_t("Süsü çıkar, yalın çal"), "s4 p2", _t("Koridorda yürüyenler durdu. Kimse alkışlamadı; bu, alkıştan iyiydi.")],
      [_t("Olduğu gibi kalsın"), "s1", _t("Beste düğünlerde çok çalındı. Üçüncü hanede hep birileri konuşuyordu.")]]],
    ["divan", ["yeniceri", "yneyzen"], "ney", _t("Mehterin yeni havası"), _t("Mehter için yazdığın hava çok güzel, ama ağa rahatsız: \"Hünkârım, buna yürünmüyor. Asker durup dinliyor.\""), [
      [_t("Kösü güçlendir, hızlandır"), "m5 a3", _t("Davul girince yer titredi. Ocak kapısından Edirnekapı'ya kadar kimse adımını şaşırmadı.")],
      [_t("Akşam nevbetinde çalınsın"), "r4 s2", _t("Her ikindi sonrası surlardan şehre indi. Fırıncılar hamuru ona göre dinlendirmeye başladı.")]]],
    ["harem", ["yneyzen", "dgenc"], "ney", _t("Kaybolan nağme"), _t("Neyzen çok yaşlandı. Hiç kâğıda yazılmamış kırk eski eser biliyor. \"Ben gidince onlar da gider,\" diyor. \"Yazıya sığmazlar.\""), [
      [_t("Yanına üç çırak ver"), "u3 s4", _t("Çıraklar gece gündüz dinledi. Kırk eserin otuz sekizi kaldı. İkisi için neyzen, \"Onlar bana kalsın,\" dedi."), 5],
      [_t("Kendin otur, öğren"), "s3 p3", _t("Bir kış sürdü. Son eserde neyzen gözünü kapadı; bitince açmadı. Artık onu bilen tek kişi sensin.")]]]]],
  ["saat", _t("Saat meraklısı"), _t("Odasında yirmi saat tıkırdar; hiçbiri ötekiyle aynı vakti göstermez."), "n2 e1 g-1", [
    ["divan", ["ysaatci"], "saat", _t("Geç kalan saat"), _t("Sarayın büyük saati her gün altı dakika geri kalıyor. Saatçi içini açtı: çarkların arasında küçük, katlanmış bir kâğıt var."), [
      [_t("Kâğıdı aç"), "f-5 n2", _t("İçinde nöbet değişim saatleri yazılı. Biri altı dakikaya ihtiyaç duymuş. O gece nöbetçiler iki katına çıktı.")],
      [_t("Yerine koy, kimin alacağını gözle"), "f-8 p2", _t("Üçüncü gece bir içoğlanı geldi. Arkasındaki isim çok daha büyüktü."), ["gozlem", "f4", _t("Kimse gelmedi. Kâğıt bir sabah kendiliğinden kayboldu.")]]]],
    ["sehir", ["ysaatci", "ymuvakkit"], "saat", _t("Meydandaki saat"), _t("Saatçi, meydana herkesin göreceği bir saat koymak istiyor. Vakit ustaları karşı çıkıyor: \"Vakti minareden öğreniriz, kutudan değil.\""), [
      [_t("Saati muvakkithanenin içine koy"), "u3 e3", _t("Vakit ustası her sabah onu güneşe göre ayarlıyor ve bundan gizlice zevk alıyor."), 6],
      [_t("Meydana dik"), "e5 u-4 p2", _t("İlk hafta herkes altında bekledi. İkinci hafta esnaf, \"Saat beşte görüşelim,\" demeye başladı."), 9]]],
    ["gece", ["ysaatci"], "saat", _t("Yirminci saat"), _t("Bütün saatler bir gece aynı anda durdu. Yirmisi birden. Saatçi yüzü bembeyaz, sana bakıyor: \"Ben dokunmadım.\""), [
      [_t("Tek tek yeniden kur"), "s2 n2", _t("Sabaha karşı hepsi yeniden tıkırdadı. İlk kez hepsi aynı vakti gösterdi. Bu, bir gün sürdü.")],
      [_t("Durmuş bırak, erken yat"), "p1 s3", _t("Yıllardır ilk kez deliksiz uyudun. Sabah saatler çalışıyordu. Saatçi hâlâ, \"Ben dokunmadım,\" diyor.")]]]]],
  ["deniz", _t("Deniz sevdalısı"), _t("Haritaların kenarındaki boş yerlere parmağını koyar; kayığını kendi kürek çeker."), "m1 e2 g-1", [
    ["liman", ["reis"], "gemi", _t("Kayıktaki padişah"), _t("Boğazda küreğe kendin asıldın. Akıntı Sarayburnu'nda kayığı çevirdi. Yaşlı reis dümende, tek söz söylemeden bekliyor."), [
      [_t("Reise sor, dediğini yap"), "e3 p2", _t("\"Akıntıyla kavga edilmez,\" dedi, \"kıyıdan dolan.\" Bunu divanda da çok kullandın.")],
      [_t("Bütün gücünle kürek çek"), "m4 p3", _t("Kollar yandı, ama kayık burnu döndü. Kıyıdaki balıkçılar külahlarını salladı."), ["kuvvet", "p-2", _t("Kayık Üsküdar'a sürüklendi. Eve yük mavnasıyla, soğanların arasında döndün.")]]]],
    ["divan", ["yseyyah"], "harita", _t("Haritanın dışı"), _t("Bir gezgin, bilinen bütün haritalardan büyük bir harita getirdi. Kenarında, kimsenin adını bilmediği bir kıyı var. \"Orayı ben çizdim,\" diyor, \"ama kimse inanmıyor.\""), [
      [_t("Bir gemi ver, gidip göstersin"), "p5 u2", _t("İki yıl sonra döndü. Yanında kimsenin bilmediği bir tohum ve kıyının gerçek şekli vardı."), ["gozlem", "p-1", _t("Gemi dönmedi. Haritadaki kıyı orada duruyor; belki de haklıydı.")]],
      [_t("Haritayı satın al, çoğalt"), "u3 e2", _t("Tersanede her kaptana bir tane verildi. O kıyının üstüne biri kömür kalemle soru işareti koymuş."), 5]]],
    ["liman", ["reis", "ddeniz"], "gemi", _t("Adını taşıyan kadırga"), _t("Tersanede yeni bir kadırga kızakta. Başına senin adını yazmak istiyorlar. Ustalardan biri mırıldandı: \"Bu omurga eğri. Altı yıl dayanmaz.\""), [
      [_t("Sök, baştan yapsınlar"), "m5 n2", _t("Üç ay gecikti. Suya indiğinde usta tekneye elini koydu: \"Bu dayanır.\""), 12],
      [_t("Adını ustanın adı koy"), "e5 m2", _t("Usta geceleri çalışıp omurgayı kendi eliyle düzeltti. Kendi adı batsın istemedi.")]]]]],
];

const ay = g => g.y * 12 + g.m, bul = id => YAR.find(y => y[0] === id);
export const yaradilis = g => g.court && g.court.yar && bul(g.court.yar.id) || null;
// yeni padişah: son yedi padişahta olmayan bir merak
export function yarSec(g) {
  const C = g.court, eski = (C.yar ? C.yar.son.concat(C.yar.id) : []).slice(-7), L = YAR.filter(y => !eski.includes(y[0])), y = L[Math.floor(Math.random() * L.length)];
  C.yar = { id: y[0], n: 0, at: ay(g) + 7 + Math.floor(Math.random() * 6), son: eski };
  return y;
}
// ay sonu: yıllık iz (Mart'ta) ve sırası gelen sahne
export function yarAy(g, R) {
  const C = g.court, Y = yaradilis(g); if (!Y || g.player !== "osm" || C.dead || C.collapsed) return;
  if (g.m === 2) et(g, Y[3]);
  const y = C.yar; if (y.n >= Y[4].length || ay(g) < y.at || !R || !R.events || R.events.filter(e => e.court).length > 1) return;
  const D = Y[4][y.n]; y.n++; y.at = ay(g) + 30 + Math.floor(Math.random() * 24);
  R.events.push({ court: { bg: D[0], who: D[1].map(w => w === "sadr" ? C.sadr : w).filter(Boolean), nes: D[2], t: D[3], x: D[4], tam: 1, donus: 1, ch: D[5].map((c, i) => sec(g, c, i)) } });
}
