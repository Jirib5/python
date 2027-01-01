// Her yıl başka bir yüz (2.34): saltanatta sık dönen işler (surre, bayram, harman, ulufe…) ilk gelişten sonra her seferinde başka bir hâlle gelir.
//  YUZ[başlık] = [[anlatı, yeni seçenek], …]: anlatı eskisinin yerine geçer, yeni seçenek ötekilerin önüne eklenir. EK[başlık] = [söz, …]: yalnız başa eklenen söz.
//  Hepsi görülmeden hiçbiri tekrar etmez (varyant.js sira). Kayıt: g.court.yzs = { başlık anahtarı: kaç kez geldi }. realmui.js ayIsle sonunda çağrılır.
import { _t } from "./i18n.js";
import { sira, DENIZ, AGA, IASE } from "./varyant.js";
import { sec } from "./donus.js";
import { CESIT, OYUNLU } from "./gelenek.js";
import { YUZ2, DAHA, YILBASI } from "./yuzler2.js";
import { DAHA3, EK3, YILBASI3 } from "./yuzler3.js";

const KANDIL = [
  [_t("Kandil gecesi yaklaşıyor ama şehirde kandil yağı kalmamış. Kayyumlar minarelere bakıp başlarını sallıyor: bu yıl karanlık mı geçecek?"), [_t("Sarayın yağını minarelere yolla"), "u4 r4 p1", _t("O gece saray mumla aydınlandı, şehir kandille. Kimse sarayın karanlığını fark etmedi.")]],
  [_t("Kandil geliyor. Mahyacı yaşlanmış, ipe çıkamıyor; çırağı ise yükseklikten korkuyor. İkisi şerefenin kapısında birbirine bakıyor."), [_t("Çırağın yanında şerefeye çık"), "p4 r3", _t("Çırak aşağı değil, sana baktı. Mahyada bir harf eğri çıktı; şehir en çok onu sevdi."), ["cesaret", "p-1 r2", _t("Yarı yolda ikinizin de dizi titredi. Mahyacı güldü: \"Hoş geldiniz.\"")]]],
  [_t("Kandil gecesi için bu yıl gökyüzü kapalı, rüzgâr sert. Yakılan her kandil sönüyor. İmam soruyor: \"Asalım mı, hünkârım?\""), [_t("Her eve bir kandil dağıt, pencerelere koysunlar"), "r6 u2", _t("Minareler karanlık kaldı ama şehir aşağıdan yandı. Denizden gelenler yolu şaşırmadı."), 4]],
  [_t("Kandil gecesi. Zindandaki borçlular bir dilekçe yazmış: \"Bu gece bizim için de bir ışık yansın.\""), [_t("Küçük borçluları bu gece sal"), "r6 u3", _t("Kırk kişi fenerle evine yürüdü. Alacaklıların yarısı borcu sildi, öbür yarısı düşünüyor."), 5]],
  [_t("Kandil helvası bu yıl yarışa dönmüş: iki mahalle, hangisinin helvası daha iyi diye kavgalı. Hakem olarak seni istiyorlar."), [_t("İkisini de tat, hükmü ver"), "p3 r3", _t("\"İkisi aynı,\" dedin. Doğruydu; aynı kazandan almışlar. İki mahalle birden kızardı.")]],
];
const KADILIK = [
  [_t("Kadılık yine boş. Bu kez adaylardan biri huzura kefeniyle gelmiş: \"Haksız hüküm verirsem giyeyim diye,\" diyor. Kazasker gülmüyor."), [_t("Kefenli adayı ata"), "r4 u2 y-2", _t("Kefeni mahkeme duvarına astı. O günden beri davalar kısaldı.")]],
  [_t("Kadılık boş ama halk beklememiş: çarşının en yaşlısı üç aydır davalara bakıyormuş. Şikâyet eden yok."), [_t("Yaşlıya beratını yolla"), "r5 u-2", _t("Yaşlı beratı okuyamadı, torununa okuttu. Sonra ilk hükmünü verdi: \"Herkes evine, yemek vakti.\"")]],
  [_t("Kadılık için iki aday var ve ikisi de bir öncekinin öğrencisi. Hocaları mektup yazmış: \"İkisini de ben yetiştirdim. İkisine de güvenmem.\""), [_t("İkisine de aynı davayı ver"), "u4 n1", _t("Biri hemen hüküm verdi, öbürü bir gün istedi. Bir gün isteyen kazandı."), ["gozlem", "u1", _t("İkisi de aynı hükmü verdi. Hocalarına haber gitti; o da emekli oldu.")]]],
  [_t("Kadılık boş; giden kadı mahkemenin anahtarını da götürmüş. Kapıda otuz davacı, eşikte sabırsız bir keçi."), [_t("İlk otuz davayı sen dinle"), "r6 p2", _t("Akşama otuzu da bitti. En zoru keçininkiydi: iki sahibi vardı, üçüncüyü seçti.")]],
];
const MADEN = [
  [_t("Madenciler bu sabah ocağa inmemiş. İçeriden bir tıkırtı geliyormuş; \"dağın kalbi\" diyorlar. Emin ise ihmal diyor."), [_t("Usta bir lağımcı insin, dinlesin"), "g6 r2", _t("Tıkırtı bir yeraltı deresiymiş. Suyu çevirdiler, altından yeni bir damar çıktı."), 3]],
  [_t("Maden emini bir çocuğu kolundan getirdi: dokuz yaşında, ocakta çalışıyormuş. \"Dar yere yalnız o sığıyor, hünkârım.\""), [_t("Ocağa on beşinden küçük girmesin"), "r7 g-2", _t("Dar damar kapandı. Çocuk şimdi emine sayı saymayı öğretiyor.")]],
  [_t("Madenden bu yıl gümüş yerine başka bir şey çıktı: eski bir şehrin taş kapısı. İşçiler kazmayı bırakmış, bakıyor."), [_t("Kapıyı aç, defterini tuttur"), "p4 u2", _t("Kapının ardı topraktı ama eşiğinde bir ad yazıyordu. Müderrisler üç ay o adı tartıştı."), 4]],
  [_t("Maden köylüleri dilekçe yollamış: dere gümüş rengi akıyormuş, balık kalmamış. Emin susuyor, cevheri uzatıyor."), [_t("Yıkama yerini dereden uzağa taşı"), "r6", _t("İki yıl sonra köyden bir sepet balık geldi. Bir tanesi gerçekten gümüş rengiydi."), 6]],
];
const HASAT = [
  [_t("Harman yeri bu yıl kalabalık: köy, iki komşu köyü de çağırmış. Yaşlılar bir şey tartışıyor. \"Eskiden ilk demeti padişah bağlardı,\" diyorlar."), [_t("İlk demeti bağla"), "r5 p3", _t("Düğümün ikinci denemede tuttu. Demeti sofranın ortasına koydular, kimse dokunmadı.")]],
  [_t("Harmanda bir değirmenci ile bir köylü birbirine girmiş: \"Terazin eğri!\" \"Buğdayın ıslak!\" İkisi de seni görünce sustu."), [_t("Teraziyi kendi kılıcınla sına"), "r5 y-2", _t("Kılıcın ağırlığını biliyordun, terazi bilmiyordu. Değirmenci taşı kendi eliyle düzeltti.")]],
  [_t("Harman bitmiş ama ambar kapısında bir kuyruk var: yaz boyunca başka tarlalarda çalışan ırgatlar. Gündelikleri verilmemiş."), [_t("Gündelikleri şimdi, burada öde"), "r7 e1", _t("Akşama kadar saydırdın. Son ırgat akçeyi değil, bir baş soğanı uzattı: \"Bu da benden.\""), 5]],
  [_t("Köyün çocukları harman yerine bir korkuluk dikmiş. Başında kavuk, elinde tahta kılıç. Köy kethüdası kıpkırmızı: korkuluk sana çok benziyor."), [_t("Kendi kuşağını korkuluğa bağla"), "r5 p2", _t("O yıl tarlaya tek karga inmedi. Komşu köy korkuluğu kiralamak istedi.")]],
  [_t("Tarladan dönen köylüler bir şey taşıyor: sabanın ucuna takılan eski bir kılıç. \"Dedemden kalma diyen on kişi çıktı,\" diyor ihtiyar."), [_t("Kılıcı erit, saban demiri yap"), "r6", _t("On kişiye on saban demiri çıktı. On birincisi köy odasının duvarında."), 2]],
];

// başlıklar oyundaki şablonla kurulur (İngilizcede de aynı yazı çıksın)
const HRM = k => _t`Harman: ${k}`;
export const YUZ = {
  [_t("Bayramlaşma")]: [
    [_t("Paşalar sırada, kürk tek. Ama bu yıl kürkün cebinden bir not çıktı: \"Geçen yıl bana verilmeyen kürk.\" İmza yok. Kime giydireceksin?"), [_t("Notu sesli oku, yüzlere bak"), "f-2 p1", _t("Bir paşa kulağına kadar kızardı. Kürk hazineye döndü, gerisi anlaşıldı."), ["gozlem", "f1", _t("Üçü birden kızardı. Şimdi üçünden de şüpheleniyorsun.")]]],
    [_t("Paşalar sıraya girdi; samur kürk ağır, hava sıcak. Üçü de terliyor ama üçü de istiyor. Kime giydireceksin?"), [_t("Kürkü üçü sırayla giysin"), "s3 p1", _t("Birincisi bir saat, ikincisi yarım saat dayandı. Üçüncüsü bayıldı ama kürkü çıkarmadı.")]],
    [_t("Bayramlaşmada paşaların arkasında bir hademe duruyor; kırk yıldır bu kürkü o temizliyormuş, bir kez bile giymemiş."), [_t("Kürkü hademeye giydir"), "s6 r3 p2", _t("Hademe aynaya baktı, sonra kolundaki lekeyi eliyle sildi. Alışkanlık.")]],
  ],
  [_t("Kafesin ardında")]: [
    [_t("Kafesin ardındasın. İki paşa aynı mumun başında, alçak sesle. Mum rüzgârdan titredi; biri kafese baktı. Ne yapacaksın?")],
    [_t("Divan dağıldı sanıyorlar. Biri kapıyı yokladı, öbürü sandalyeyi yaklaştırdı. Nefesini tuttun. Ne yapacaksın?")],
    [_t("Kafesin tahtası gıcırdadı. İkisi sustu, bir kedi miyavladı, ikisi rahatladı. Kediye bir borcun var. Ne yapacaksın?")],
    [_t("Bugün kafese erken geldin. Paşalar henüz divana değil, birbirlerine hazırlanıyor. Ne yapacaksın?")],
  ],
  [_t("Cuma selamlığı")]: [
    [_t("Alay ağır ilerliyor. Kalabalıktan üç kâğıt havada; biri bir çocuğun elinde, çocuk babasının omzunda. Yalnız birini alabilirsin.")],
    [_t("Yağmurda selamlık. Mürekkepler akıyor, üç kâğıt birden uzandı; sahipleri üstlerine kaftanlarını siper etmiş. Birini alabilirsin.")],
    [_t("Atın birden durdu. Önünde üç kişi, üç kâğıt. Arkada solaklar sabırsız. Bir tanesi için vaktin var.")],
    [_t("Camiden çıkış. Bu kez kâğıtlar bir sopanın ucunda uzanıyor: üç dilek, tek el. Hangisini alırsın?")],
  ],
  [_t("Ulufe günü")]: [
    [_t("Ulufe günü. Yeniçeri ağası bu kez bağırmıyor, bir liste okuyor: çocuğu doğanlar, annesi ölenler, yarasını saranlar. \"Bekleyen bunlar, padişahım.\""), [_t("Önce listedekilere öde"), "a5 p2", _t("Kalanlar kuyrukta bekledi ve kimse homurdanmadı. Listeyi hepsi biliyormuş."), 38]],
    [_t("Ulufe keseleri bu sabah eksik çıktı: iki kese. Ağa defterdarı, defterdar ağayı gösteriyor. Ocak ikisini de seyrediyor."), [_t("Eksiği ikisi yarı yarıya ödesin"), "a3 y-2 d2", _t("İkisi de ödedi. Ertesi ay eksik yerine fazla çıktı: kimse sahip çıkmadı."), 46]],
    [_t("Yeniçeriler çorbayı içti, yani niyetleri iyi. Ama kaşıkları ters bırakmışlar. Ağa anlatıyor: \"Ulufe gecikirse kazan da döner, padişahım.\""), [_t("Kazandan bir kaşık iç, gün ver"), "a4 d2", _t("Verdiğin günü herkes saydı. O gün geldi, para da geldi."), 40]],
    [_t("Ulufe alacakların içinde yaşlı bir nefer var: otuz yıldır aynı akçeyi alıyor, hiç istememiş. Ağa onu öne itti: \"Söyle hadi.\" Söylemiyor."), [_t("Onun akçesini sen artır"), "a6 p2", _t("Nefer teşekkür etmedi, selam durdu. Bütün orta onunla birlikte durdu."), 54]],
  ],
  [HRM(_t("orta"))]: HASAT, [HRM(_t("iyi"))]: HASAT, [HRM(_t("bereketli"))]: HASAT,
  [HRM(_t("kötü"))]: [
    [_t("Harman kötü. Köylü ambarı göstermiyor, yolu gösteriyor: üç aile gece göçmüş, kapıları açık bırakmışlar."), [_t("Boş evlere tohumluk bırak"), "r6", _t("Baharda ikisi döndü. Üçüncünün evinde hâlâ bir çuval tohum bekliyor."), 6]],
    [_t("Başak boş, köylünün eli boş. Yaşlı bir kadın tek bir ekmek getirmiş: \"Köyün son unu. Siz yiyin ki tadını bilin.\""), [_t("Ekmeği böl, köyle birlikte ye"), "r7 p3", _t("Kırk kişiye birer lokma düştü. Ertesi hafta kırk çuval un geldi, senin ambarından."), 8]],
    [_t("Harman kötü ve suçlu aranıyor: köylü değirmenciye, değirmenci yağmura, imam günahlara kızıyor. Sıra sana geliyor."), [_t("\"Bu yıl suç benim, vergi yarım\""), "r8 g-4", _t("Köy sustu. Sonra değirmenci ilk kez değirmeni parasız çalıştırdı.")]],
  ],
  [_t("Kazan kaldırdılar!")]: [
    [_t("Kazanlar yine ters. Ama bu kez At Meydanı sessiz: binlerce yeniçeri yere oturmuş, kimse bağırmıyor. Ağa titriyor: \"Bağırsalar daha iyiydi.\""), [_t("Yanlarına git, yere otur"), "a7 p4 d3", _t("Uzun bir sessizlik oldu. Sonra bir nefer kazanı düzeltti, içine su koydu. Akşama çorba vardı."), ["cesaret", "a-2 p-3", _t("Oturdun. Kimse yer açmadı. Şafakta kendi kendilerine dağıldılar, ama selam veren olmadı.")]]],
    [_t("Kazan kalktı. Elebaşı ocağın aşçısı: elinde kepçe. \"Beş aydır etsiz pişiriyorum, hünkârım. Ben utanıyorum, onlar kızıyor.\""), [_t("Kepçeyi al, eti yolla"), "a8", _t("Kepçeyi ona geri verdin. Kazan doğruldu, koku saraya kadar geldi."), 34]],
    [_t("Kazanları devirdiler, ama biri devrilmemiş: en genç orta kendi kazanının önünde nöbet tutuyor. İki taraf birbirine bakıyor. Bir söz bekliyorlar."), [_t("Genç ortayı yanına al, konuş"), "a5 d4", _t("\"Kazan bizim, çorba padişahın,\" dedi genç çorbacı. Ötekiler başını eğdi."), ["ikna", "a-4 d-2", _t("Söz yarım kaldı. Gençler kazanlarını kurtardı ama sen meydanı kurtaramadın.")]]],
  ],
  [_t("Anadolu'da celaliler")]: [
    [_t("Anadolu'da yol kesenlerin başında eski bir müderris varmış. Soyduğu her yolcuya makbuz veriyor: \"Devlet düzelince geri alırsınız.\""), [_t("Makbuzları öde, müderrisi çağır"), "u3 r5 p2", _t("Müderris elinde defterle geldi. Tek akçe eksik değildi. Şimdi vilayetin hesabına bakıyor."), 12]],
    [_t("Celali denenlerin ordugâhından bir çocuk kaçıp geldi. \"Babam eşkıya değil,\" diyor, \"tarlamız suyun altında kaldı.\" Elinde tapusu var."), [_t("Yeni toprak ver, affet"), "r7", _t("Tarlaya yürüyen adamlar silahlarını yol kenarına bıraktı. Bekçi hâlâ orada, kimse almaya gelmedi."), 10]],
    [_t("Celaliler bu kış dağdan inememiş. Karda mahsur kalmışlar; köylü ne yapacağını soruyor: \"Yardım edelim mi, haber mi verelim?\""), [_t("Ekmek götürün, silahlarını isteyin"), "r5 p3 i-2", _t("Bir silaha bir somun. Akşama köyün ambarı boştu, silahlığı doluydu."), 5]],
    [_t("Eşkıya bir kervanı soymuş ama bir sandığı geri yollamış: ilaç sandığı. İçinde bir not: \"Bizde de hasta var. Yarısını aldık.\""), [_t("Öbür yarısını da yolla"), "r5 i-3", _t("Bir ay sonra kervan yolu açıldı. Kimse sebebini yazmadı.")]],
  ],
  [_t("Asker defteri")]: [
    [_t("Defterde ölü neferler hâlâ maaş alıyor. Kâtip bir satırı gösterdi: adam yüz yedi yaşında, geçen ay da terfi etmiş."), [_t("Yüz yedi yaşındaki neferi huzura çağır"), "d5 y-3", _t("Gelen adam otuz yaşındaydı. \"Dedem,\" dedi, sonra devamını getiremedi. Defter bir haftada yarı yarıya inceldi.")]],
    [_t("Maaş kâğıtları çarşıda satılıyormuş. Bostancı bir tane aldı, senin adına. Artık yeniçerisin; ulufen de birikmiş."), [_t("Ulufeni almaya kuyruğa gir"), "p4 y-3 a2", _t("Kâtip başını kaldırmadan \"Adın?\" dedi. Söyledin. Kalem düştü.")]],
    [_t("Defterde silinmeyen adların arasında şehitler de var. Dulları her ay gelip alıyormuş; silersen onlar aç kalacak."), [_t("Dullara ayrı defter aç"), "r6 a4", _t("İki defter oldu: biri asker için, biri borç için. İkincisi hiç eksik ödenmedi."), 6]],
  ],
  [_t("Kratova ve Novobrdo madenleri")]: MADEN, [_t("Sidrekapsı gümüş madeni")]: MADEN,
  [_t("Mevlid Kandili")]: KANDIL, [_t("Berat Kandili")]: KANDIL, [_t("Miraç Kandili")]: KANDIL, [_t("Regaib Kandili")]: KANDIL,
  [_t("Tersane")]: [
    [_t("Tersanede kızaktaki gemi suya inmiyor. Üç gün ittiler. Yaşlı marangoz kulağını tahtaya dayamış: \"Hazır değilim, diyor.\""), [_t("Marangozu dinle, bir hafta bekle"), "m4 p2", _t("Omurgada kıl kadar bir çatlak varmış. Bir hafta sonra gemi itilmeden kaydı.")]],
    [_t("Tersanede her gemiye bir ad verilir. Bu yılki gemiye işçiler ad bulamamış, gövdesinde tebeşirle \"Adsız\" yazıyor."), [_t("\"Adsız\" adıyla denize insin"), "m4 a3", _t("Adsız o yıl üç kez gazi döndü. Düşman raporlarında adını soran bir satır var.")]],
    [_t("Tersanenin kerestesi bitmiş; en yakın orman ise köylülerin ıhlamurluğu. Köy ayakta: \"Arılarımız ne olacak?\""), [_t("Uzak ormandan getirt, ıhlamura dokunma"), "r5 m1", _t("Gemiler bir ay gecikti. Köyden her yıl bir küp bal geliyor, üstünde donanmanın mührü."), 8]],
  ],
  [_t("Kazaskerin raporu")]: [
    [_t("Kazasker bu kez elinde dosyayla değil, boş kâğıtla geldi: \"Bu yıl müderris atamalarını yazmadım, hünkârım. Kimi yazsam birinin yeğeni çıkıyor.\""), [_t("Adları gizle, imtihan et"), "u5 y-3", _t("Kâğıtlar numaralıydı. Birinci gelen, hiç kimsenin yeğeniydi.")]],
    [_t("Kazaskerin raporunda bir satırın üstü çizilmiş. Sorunca içini çekti: \"Kendi oğlum, hünkârım. Hak ediyor ama ben yazamam.\""), [_t("Satırı sen yaz"), "u4 p2", _t("Kazasker kâğıda baktı, sonra pencereye. Oğlu bunu hiç öğrenmedi, sen söylemedin.")]],
    [_t("Kazasker listeyi uzattı. En altta küçük bir kasaba medresesi: on iki yıldır hoca istiyor. On iki yıldır \"seneye\" yazılmış."), [_t("Bu sene"), "u4 r4", _t("Hoca kasabaya vardığında talebeler sakallıydı. İlk ders yine de çok kalabalıktı."), 3]],
  ],
  [_t("Hazineden çalınan para")]: [
    [_t("Hazineden akçe eksik. Bu kez kâtip kendisi geldi: \"Ben aldım, hünkârım. Kızımın ilacıydı. Her ay geri koyuyorum; hesabı burada.\""), [_t("Borcunu say, görevde kalsın"), "s4 y-1", _t("Son taksiti iki yıl sonra getirdi. Yanında kızı da vardı, koşarak.")]],
    [_t("Hazinede eksik değil, fazla çıktı: üç kese. Defterdar panik içinde: \"Fazla, eksikten beterdir. Birinin hesabı bozuk!\""), [_t("Fazlayı ilan et, sahibini bekle"), "p3 y-3", _t("On sekiz kişi geldi, on sekizi de yanlış rakam söyledi. Keseler köprüye harcandı.")]],
  ],
  [_t("Habsburg harâcı gecikti")]: [
    [_t("Viyana'dan haraç yine gelmedi; yerine uzun bir mektup geldi. İçinde on dört kez \"maalesef\" geçiyor. Reisülküttap saymış."), [_t("Mektubu düzeltip geri yolla"), "p4 g5", _t("Her \"maalesef\"in yanına bir rakam yazdın. Para, ikinci mektuptan önce geldi."), ["zeka", "p-1", _t("Cevap daha da uzun geldi. Bu kez yirmi iki.")]]],
    [_t("Haraç gecikti çünkü yolu kar kapatmış: elçi Tuna kıyısında bir handa mahsur. Hancı da haber yollamış: elçinin borcu birikiyor."), [_t("Hancının borcunu öde, kızak yolla"), "p3 g6", _t("Elçi kızakla geldi, burnu kıpkırmızı. Haracın üstüne hanın parasını da koydu."), 2]],
  ],
  ...Object.fromEntries([_t("Bursa"), _t("Edirne"), _t("Şam"), _t("Kahire"), _t("Selanik"), _t("Halep"), _t("Üsküdar"), _t("Sofya")].map(city => [_t`${city} kadılığı boş`, KADILIK])),
  [_t("Rum patriği seçimi")]: [
    [_t("Patrik seçimi kilitlendi: iki aday, eşit oy. Üçüncü aday ise mutfakta bulaşık yıkıyormuş; adını kendisi bile duymamış."), [_t("Bulaşık yıkayanı çağır, dinle"), "r5 p2", _t("Ellerini kurulayıp geldi, iki cümle konuştu. İki aday da ona oy verdi.")]],
    [_t("Patrik adayları bu yıl berat için gelmedi; cemaatten bir kadın geldi: \"İkisi de iyi adam. İkisi de borçlu. Biz borçsuz birini istiyoruz.\""), [_t("Armağanı bu kez alma"), "r7 g-3", _t("İlk kez bir patrik borçsuz seçildi. Kiliselerde o yıl çanlar değil, dedikodular sustu.")]],
  ],
  [_t("İstanbul'da veba")]: [
    [_t("Veba bu kez limandan girdi. Bir gemi açıkta bekliyor: içinde kırk kişi, hepsi sağlam görünüyor, hepsi inmek istiyor. Kıyıda aileleri var."), [_t("Kırk gün açıkta beklesinler, ailelerine kayık ver"), "r5 u-1", _t("Kırk gün boyunca kayıklar ses mesafesinde durdu. Kırk birinci gün kıyıda yer kalmadı."), 5]],
    [_t("Veba bir mahalleyi kapattı. Kapıdaki nöbetçi her sabah ekmek uzatıyor, içeriden biri de her sabah bir çiçek. Dün çiçek gelmedi."), [_t("Hekimle birlikte mahalleye haber sal"), "r6 p2", _t("Çiçeği veren yaşlı kadın yalnızca uyuyakalmış. Ertesi sabah iki çiçek vardı."), 4]],
  ],
  [_t("Anadolu'da kıtlık")]: [
    [_t("Kıtlık bu yıl Sivas'ta. Bir köy ambarını yakmış, düşman değil, kendileri: içindeki buğday küflüymüş, çocuklar yesin istememişler."), [_t("Saray ambarından üç katını yolla"), "r8", _t("Kervan köye varınca ihtiyarlar buğdayı kokladı, sonra birbirine. İlk ekmek kethüdaya değil, küçüğe verildi."), 9]],
    [_t("Kıtlık haberiyle birlikte bir tüccar geldi: ambarı ağzına kadar dolu, fiyatı üç kat. \"Ticaret bu, hünkârım,\" diyor."), [_t("Üç kat fiyatı ver, ama defterini yayımla"), "r5 e-2 p1", _t("Defter çarşıda asıldı. Tüccar ertesi gün fiyatı kendi indirdi, sonra şehri değiştirdi."), 9]],
  ],
  [_t("Saray kapısında kalabalık")]: [
    [_t("Kapıda yine kalabalık var ama bu kez bağırmıyorlar. Herkesin elinde boş bir tas; taşa vuruyorlar, hep birlikte, yavaş yavaş. Bostancıbaşı: \"Emir verin, susturalım.\""), [_t("Tasları doldurt, sonra dinle"), "r7 i-3", _t("Çorba bitince söz başladı. Üç saat sürdü. Akşam taslar kapıda diziliydi, yıkanmış."), 7]],
    [_t("Kalabalığın önünde bu kez kadınlar duruyor. En öndeki, elindeki anahtarı kapıya astı: \"Evimizin anahtarı. Vergi memuru evi aldı, bunu unuttu.\""), [_t("Anahtarları topla, evleri geri ver"), "r8 e-2 g-3", _t("Kırk iki anahtar vardı. Bir hafta sonra kapıda bir tane kaldı: sahibi artık başka şehirde.")]],
    [_t("Saray kapısında yüzlerce kişi. Aralarından bir çocuk geçip bostancının mızrağına bir kâğıt taktı. Kâğıtta tek kelime: \"Zulüm.\" Yazısı güzel."), [_t("Kapıya kadar in, çocuğa sor"), "p4 r5", _t("\"Babam söyledi, ben yazdım,\" dedi. Babası arkada başını eğdi. Sen de babasını çağırdın; saatlerce konuştunuz."), ["ikna", "r2 p-1", _t("Çocuk korkup kaçtı. Kalabalık dağıldı ama kâğıt mızrakta kaldı.")]]],
  ],
  [_t("Darüssaade ağasının kesesi")]: [
    [_t("Darüssaade ağasının konağında bir oda bulunmuş: raflarda keseler, her birinin üstünde bir ad. Senin adın yazılı kese de var, içi boş."), [_t("Boş keseye bir not koy, geri bırak"), "y-4 p2", _t("Not iki kelimeydi: \"Gördüm. Dur.\" Ertesi hafta kırk kese hazineye kendiliğinden geldi."), ["gozlem", "y1 p-2", _t("Ağa notu bulunca odayı taşıdı. Yenisini bulmak iki yıl sürecek.")]]],
    [_t("Ağa bu kez kesesini kendisi getirdi: \"Herkes veriyor, hünkârım, ben de alıyorum. Yoruldum. Bana bir maaş, bir de sınır koyun.\""), [_t("Maaşını artır, hediyeyi yasakla"), "s4 y-4", _t("Ağa ilk defa bir hediyeyi geri çevirdi. Elleri titriyordu, sonra gülümsedi."), 5]],
    [_t("Haremden çıkan bir gelin, düğün günü babasına itiraf etmiş: \"Kese verdik de öyle evlendim.\" Baba kapıda; ağa da kapıda, daha solgun."), [_t("Keseyi geline çeyiz diye geri ver"), "s4 r3 y-2", _t("Gelin keseyi açmadan bir çeşmeye bağışladı. Suyunu en çok ağa içiyor, geçerken.")]],
  ],
  [_t("Haseki'nin ricası")]: [
    [_t("Haseki'nin bu kez kendisi için bir ricası yok. Mutfakta çalışan sağır bir kızı anlatıyor: \"Herkes ona bağırıyor. Duymadığını kimse söylememiş.\""), [_t("Dilsizlerin ustası ona el dilini öğretsin"), "s6 r2", _t("Bir ay sonra mutfak sustu: herkes el diliyle konuşuyor. Aşçıbaşı en çok küfürleri öğrenmiş.")]],
    [_t("Haseki geldi, bir süre sustu, sonra: \"Pencerelerimiz hep avluya bakıyor. Bir kez denizi görsek?\""), [_t("Yarın bütün haremi kayıkla gezdir"), "s7", _t("On iki kayık, perdeli. Dönüşte biri türkü söyledi, on iki kayık birden katıldı."), 4]],
  ],
};
export const EK = {
  [_t("Yılın niyeti")]: [
    _t("Kar damlardan iniyor. Kâtip yeni defterin ilk sayfasını açtı, sayfa bembeyaz."), _t("Yılbaşı gecesi rüyanda bir terazi gördün; kefelerinden biri boştu."), _t("Şehirde ocaklar tütüyor. Pencereden saydın: geçen yıldan fazla."),
    _t("Has Bahçe'de bir erik ağacı vaktinden önce tomurcuk verdi. Bahçıvan telaşlı, sen değilsin."), _t("Bu sabah bütün saatler aynı anda çaldı. Saatçibaşı ağladı."), _t("Mangalın başında eski bir defter açtın: ilk yılının niyeti orada, yazın daha gençmiş."),
    _t("Boğaz dondu diyenler var. Çocuklar kıyıda taş kaydırıyor, taşlar uzaklaşıyor."), _t("Yılın ilk dilekçesi geldi, içinde yalnız bir cümle: \"Bu yıl bizi unutmayın.\""), _t("Kuşçubaşı güvercinleri saldı. Hepsi döndü, biri yabancı bir kuşla."), _t("Gece kar yağmış. Avluda tek bir ayak izi var; o da senin."),
  ],
  [_t("Niyet tutmadı")]: [
    _t("Defteri kapattın, sonra bir daha açtın. Rakam değişmemiş."), _t("Sadrazam \"seneye\" dedi. Seneye kelimesini bu yıl on birinci kez duydun."), _t("Hedef uzakta kaldı ama yol artık belli."), _t("Kâtip kötü haberi kırmızıyla değil, siyahla yazdı. Nezaket."),
    _t("Bu gece mumu geç söndürdün. Nerede yanlış yaptığını biliyorsun."), _t("Annenin sözü aklında: \"Düşen kalkar, kalkmayan düşmüştür.\""), _t("Divanda kimse bir şey demedi. Sessizliğin bir rakamı yok."), _t("Müneccimbaşı yıldızları suçladı. Yıldızlar cevap vermedi."),
  ],
  [_t("Niyet tuttu")]: [
    _t("Kâtip rakamı iki kez okudu; ikincisi sırf keyfindendi."), _t("Sadrazam gülümsedi. Bunu deftere de yazdılar."), _t("Yıl başında kimse inanmamıştı. Şimdi herkes biliyordu diyor."), _t("Mutfaktan helva geldi, kimse istememişti. Haber çabuk yayılıyor."), _t("Bir yıl önceki sözün önünde duruyor. Yanına küçük bir çentik attın."),
  ],
};

// ---------------------------------------------------------------- her yılın âdetleri: gelenek.js havuzuna yeni hâller (anlatı tek başına durur)
const GEL = {
  surre: [
    [_t("Recep geldi, surre hazır; ama baş deve yürümüyor. Emin çekiyor, halk bekliyor, deve sana bakıyor."), [_t("Yularını kendin tut"), "p4 u3", _t("Deve üç adım attı, durdu, sonra hiç durmadan Üsküdar'a yürüdü. Halk bunu hayra yordu."), 15]],
    [_t("Surre kervanı yola çıkacak. Önünde yalınayak bir ihtiyar duruyor: \"Yirmi yıldır para biriktirdim, yürüyerek gideceğim. Yalnız gölgenizde yürüsem?\""), [_t("Ona bir deve ve bir arkadaş ver"), "r5 u3", _t("İhtiyar deveye binmedi, yükünü koydu. Dönüşte bütün kervan onu taşıyordu."), 16]],
    [_t("Kâbe örtüsünü işleyen ustalar geç kaldı: son karış sırma eksik. Kervan yarın çıkıyor. Ustanın gözleri kıpkırmızı."), [_t("Bu gece ustaların yanında otur"), "u4 p3", _t("Son iplik şafakta bağlandı. Usta iğneyi sana verdi: \"Bir tane de siz.\""), 18]],
    [_t("Surre keseleri sayılıyor. En üstte küçük, yamalı bir kese var; üstünde mahalle çocuklarının adları. İçinde kırk bir akçe."), [_t("Yamalı keseyi en öne koy"), "r6 p2", _t("Mekke'den gelen teşekkür mektubunda tek kesenin adı geçti: yamalı olanın."), 15]],
    [_t("Bu yıl surreyi karşılamak için bir bedevî şeyhi İstanbul'a kadar gelmiş. \"Yolu biz koruruz,\" diyor. \"Ama bize hep ‘eşkıya’ yazıyorsunuz.\""), [_t("Deftere ‘yol muhafızı’ yazdır"), "u2 n2 p2", _t("Şeyh yazıyı üç kez okuttu. O yıl çölde kervanı uğurlayan ateşler yandı."), 14]],
  ],
  irsaliye: [
    [_t("Mısır hazinesi geldi. Sandıklardan birinin kilidi kırık, içi kum dolu. Hazinedar gözlerini yere dikmiş. Sandıkların bir kısmı da memlûk beylerinde kalmış."), [_t("Kumu eletin"), "g16 y-2", _t("Kumun dibinden bir mühür çıktı: hırsız kendi yüzüğünü düşürmüş."), ["gozlem", "g8 p-1", _t("Kum, kummuş. Saatlerce elediniz; şimdi avluda çocuklar oynuyor.")]]],
    [_t("Develerin yanında bu yıl uzun boylu bir hayvan yürüyor: zürafa. Mısır beylerbeyi, hazinedeki eksiği böyle örtmeyi ummuş."), [_t("Zürafayı At Meydanı'nda gezdir"), "g10 r6 p3", _t("Şehir üç gün başını yukarı kaldırıp yürüdü. Eksiği kimse sormadı; sen hariç.")]],
    [_t("Hazine geldi, yanında Nil'in ölçüsünü tutan yaşlı bir adam. \"Su bu yıl çizgiyi iki parmak geçti,\" diyor. \"Seneye bolluk var, ama şimdiden isteyen kaybeder.\""), [_t("Bu yıl az al, seneye çok iste"), "g8 r4 n1", _t("Adam çizgiyi defterine işledi. Mısır köylüsü o yıl ilk kez tohumluğunu yemedi.")]],
    [_t("Sandıklar sayılırken bir kedi çıktı içinden: Kahire'den İstanbul'a sandıkta gelmiş. Zayıf ama gururlu. Defterdar: \"Defterde yazmıyor.\""), [_t("Deftere yaz: bir kedi"), "g13 s4 p2", _t("Kedi hazine dairesine yerleşti. O yıl hazinede tek bir fare, tek bir eksik akçe çıkmadı.")]],
    [_t("Bu yıl hazineyi getiren kervan yolda bir köyü selden kurtarmış, bu yüzden üç hafta gecikmiş. Defterdar gecikme cezası istiyor."), [_t("Kervanbaşına ceza değil, hil'at"), "g13 r5 a2 p2", _t("Kervanbaşı hil'ati köye yolladı. Köy onu caminin direğine astı.")]],
  ],
  harac: [
    [_t("Habsburg elçisi haracı getirdi. Bu yıl kesenin yanında bir kutu var: içinde, kapağı açılınca eğilip selam veren kurmalı bir imparator."), [_t("Kurmalı imparatoru divana koy"), "g12 p4", _t("Her sabah eğiliyor. Elçi bir hafta sonra kibarca geri istedi.")]],
    [_t("Haraç geldi ama elçi yolda soyulmuş: üstünde bir köylünün hırkası, kese ise ayakkabısının içinde. \"Hepsi burada,\" diyor, \"altısı hariç.\""), [_t("Elçiyi giydir, altısını sayma"), "g10 p3 n1", _t("Elçi Viyana'ya kaftanla döndü. Orada kimse onu tanımadı, sonra herkes kaftanı istedi.")]],
    [_t("Elçi haracı saydırırken bir çocuk gelip parmağıyla göstermiş: \"Bu para çürük!\" Kenarı kırpılmış dukalar var. Elçi terliyor."), [_t("Tartıyla say, kırpılanı tamamlat"), "g15 p2", _t("Terazi yalan söylemedi. Çocuk da darphanede işe başladı.")]],
    [_t("Haraç vakti; ama gelen elçi değil, oğlu. Babası yolda hastalanmış. On altı yaşında, ezberlediği konuşmayı unutmuş."), [_t("\"Otur, su iç, baştan başla\""), "g12 p3", _t("İkinci denemede hiç takılmadı. Yıllar sonra seni konuşurken hep bu bardaktan söz edecek.")]],
  ],
  kurban: [
    [_t("Kurban Bayramı. Avluda kesilecek koçlardan biri ipini koparmış, Saadet Kapısı'nın önünde vezirleri kovalıyor. Sadrazam bir sütunun arkasında."), [_t("Koçu azat et"), "p3 s4", _t("Koç Has Bahçe'ye yerleşti. Her bayram kapıya geliyor, vezirler o gün yandaki kapıyı kullanıyor.")]],
    [_t("Bayram sabahı. Bu yıl et çok ama ekmek az; fakirhane kapısında \"kemiği neyle yiyelim\" diye soruyorlar."), [_t("Has fırını bayram boyunca halka aç"), "r7", _t("Üç gün boyunca saray da halkın ekmeğini yedi. Kimse farkını söylemedi."), 4]],
    [_t("Bayram namazından sonra sıraya giren ulemanın içinde bir boşluk var: geçen yıl vefat eden hocanın yeri. Kimse doldurmamış."), [_t("Boş yerin önünde dur, selam ver"), "u6 p2", _t("Sıra yavaşça kapandı. Hocanın torunu en arkadan izliyordu; öne çağırdın.")]],
    [_t("Kurban etleri dağıtılırken bir mahalle payını geri yollamış: \"Bizden fakiri var.\" Not da var: bitişik mahallenin adı. Oradan da aynı not gelmiş."), [_t("İki mahalleye tek sofra kur"), "r7 p1", _t("Et iki kez gidip geldi, sonunda aynı kazanda buluştu."), 3]],
  ],
  ramazan: [
    [_t("Ramazan bitti. Top atılacak ama topçu ayı göremediğini söylüyor. Şehir damlarda, herkes göğe bakıyor. Bayram mı, değil mi?"), [_t("Sen de dama çık, bak"), "p3 r4", _t("Hilali ilk bir çocuk gördü, parmağının ucunda. Top patladı, çocuk omuzlarda gezdi.")]],
    [_t("Bayram sabahı el öpme sırası uzamış. En sonda bir kapıcı var; her yıl sona kalıyor, sıra ona gelmeden kapılar kapanıyormuş."), [_t("Sırayı sondan başlat"), "s5 p2", _t("Kapıcı ne yapacağını bilemedi, senin elin yerine omzunu tuttu. Vezirler o gün sabrı öğrendi.")]],
    [_t("Bayram şekeri bu yıl yetmemiş: helvacıbaşı mahcup. Avluda üç yüz çocuk var, elinde yüz külah."), [_t("Külahları üçe böl, ilk sen böl"), "r5 s2", _t("Her çocuğa azıcık düştü. Yıllar sonra hepsi \"bir külah\" diye hatırlayacak.")]],
    [_t("Bayram bu yıl kışa denk geldi. Salıncaklar kar altında, meydan boş. Çocuklar pencerelerden bakıyor."), [_t("Meydanda ateş yaktır, salıncakları temizlet"), "r6", _t("Öğlene meydan doldu. Karda sallanan çocukların sesi saraya kadar geldi."), 3]],
  ],
};
// oyunla geçen yılların girişi: surre yolu, karışan sandıklar, kırpık altın (ilk yıl asıl yazıyla)
Object.assign(OYUNLU, {
  surre: [
    _t("Recep geldi, surre hazır. Bu yıl Şam'dan kötü haber var: yoldaki kuyuların kimi kurumuş, kiminin yeri değişmiş. Surre emini haritayı önüne serdi, kalemi sana uzattı."),
    _t("Surre alayı Üsküdar'da. Emin yaşlandı, gözü çölün haritasını seçmiyor. \"Kırk yıl ben çizdim,\" diyor, \"bu yıl siz çizseniz, kervan size dua eder.\""),
    _t("Keseler yüklendi, develer çöktü. Kervanda bu yıl çok çocuk var; emin her kuyuyu iki kez sayıyor: \"Biri eksik kalırsa bu yol uzar, hünkârım.\""),
    _t("Surre yola çıkıyor. Geçen yılın hacıları kapıya bir testi bırakmış: çölde içtikleri son su. \"Bu yıl kimse bu testiye muhtaç olmasın,\" demişler."),
  ],
  irsaliye: [
    _t("Mısır hazinesi avluya indi. Sandıkların hepsi aynı boyda, aynı mühürde; hangisi dolu, hangisi taş, bir tek hazinedar biliyor. O da bugün çok terliyor."),
    _t("Hazine geldi. Defterdar sandıkları sayıyor, sayı tutuyor, ama ağırlık tutmuyor. \"Biri boş, hünkârım. Yemin ederim biri boş.\""),
    _t("Kahire'den gelen memlûk beyi sandıkları kendi dizmek istiyor, eli de çok çabuk. Defterdar kulağına eğildi: \"Gözünüzü ellerinden ayırmayın.\""),
    _t("Hazine bu yıl gece vardı. Fener ışığında sandıklar birbirine benziyor; hamallar da yorgun, yerlerini karıştırıp duruyor."),
  ],
  harac: [
    _t("Habsburg elçisi haracı masaya döktü. Altınlar güzel çınlıyor; bazıları biraz fazla güzel. Darphane ustası kaşını kaldırdı."),
    _t("Haraç geldi. Elçi bu yıl sayımın çabuk bitmesini istiyor: \"Hava kararıyor, yolum uzun.\" Dışarıda güneş tepede."),
    _t("Elçi keseleri uzattı, yanında yeni bir kâtip var. Kâtip altınlara değil, senin gözlerine bakıyor."),
  ],
});
for (const k in GEL) for (const [x, c] of GEL[k]) CESIT[k].push({ x, tek: 1, get c() { return sec(this.g, c, 1); } });

// ---------------------------------------------------------------- havuzlara yeni sahneler
const S = (bg, who, nes, t, x, ch) => g => ({ bg, who, nes, t, x, tam: 1, ch: ch.map((c, i) => sec(g, c, i)) });
DENIZ.push(
  S("divan", ["reis"], "gemi", _t("Kendi kendine gelen gemi"), _t("Limana yelkensiz bir korsan gemisi girdi. İçinde kimse yok; sofrada sıcak çorba, dümende bağlı bir ip."), [
    [_t("Çorbayı kim pişirmiş, ara"), "p3 m2", _t("Ambarda aşçı çocuk çıktı: \"Kaptan sizi görünce atladı. Ben yüzme bilmem.\" Artık bizim mutfakta."), ["gozlem", "p1", _t("Kimse bulunamadı. Çorba da güzelmiş.")]],
    [_t("Gemiyi donanmaya kat"), "m4", _t("Yeni reis ilk iş dümendeki ipi çözdü. Gemi biraz sola çekiyor.")]]),
  S("sehir", ["nkayik"], "kurek", _t("Balıkçıların ağı"), _t("Balıkçılar ağlarına takılan şeyi getirdi: bir korsan reisi. Uyurken denize düşmüş, ağda uyanmış. Balıkçılar \"tuttuk\" diye gururlu."), [
    [_t("Balıkçılara reis bahşişi ver"), "r6 p2", _t("Köyün kahvesinde o ağ asılı. Her anlatışta reis biraz daha büyüyor."), 3],
    [_t("Reisi sorgula"), "m3 n1", _t("Utancından her şeyi anlattı, yeter ki kimse ağdan söz etmesin.")]]),
  S("divan", ["reis"], "mektup", _t("Şişedeki mektup"), _t("Kıyıya vuran bir şişede mektup: Malta'da kürek çeken bir esirden, üç yıl önce yazılmış. \"Bunu bulan, anneme sağ olduğumu söylesin.\""), [
    [_t("Annesini bul, esiri kurtar"), "r7 p3", _t("Fidye gitti, adam geldi. Annesi şişeyi pencereye koydu; içinde şimdi bir karanfil var."), 7],
    [_t("Mektubu limanda okut"), "r4 m2", _t("Limandaki her kaptan adını ezberledi. İki ay sonra biri onu gerçekten buldu.")]]),
  S("gece", ["reis"], "fener", _t("İki donanmanın sisi"), _t("Sis öyle kalın ki iki donanma aynı koya demirlemiş, birbirinden habersiz. Sabah sis kalkınca herkes kahvaltıda yakalandı."), [
    [_t("Önce kahvaltı bitsin"), "p4 V4", _t("İki taraf da topa değil, ekmeğe uzandı. Öğlene ikisi de ters yöne yelken açtı.")],
    [_t("Sisten önce davran"), "m5 p1", _t("Üç gemi aldık. Çorbaları hâlâ sıcaktı."), ["cesaret", "m-4 p-2", _t("Onlar da aynı şeyi düşünmüş. İki taraf birer gemi kaybetti, kahvaltı da yarım kaldı.")]]]),
);
AGA.push(
  S("divan", ["kizlaragasi"], "mektup", _t("Hareme gelen yanlış mektup"), _t("Ağa bir mektup getirdi: adres yanlış, haremdeki hiç kimseye yazılmamış. Ama on iki cariye \"Bana gelmiş,\" diyor."), [
    [_t("Mektubu herkese birlikte oku"), "s5", _t("Bir babanın kızına yazdığı sıradan bir mektup. On ikisi de ağladı; ağa da penceredeydi.")],
    [_t("Gerçek sahibini bul"), "r5 s1", _t("Üsküdar'da bir terzi kızıymış. Cevabında harem kızlarının hepsine selam yazmış."), 1]]),
  S("gece", ["kizlaragasi"], "fener", _t("Geceleri yürüyen"), _t("Ağa üç gecedir koridorda bir gölge görüyormuş. Dördüncü gece birlikte beklediniz: gölge, uykusunda yürüyen bir cariye. Her gece aynı kapıya gidiyor."), [
    [_t("Uyandırma, kapıyı aç"), "s6 p1", _t("Bahçeye çıktı, bir güle dokundu, döndü. Kapı artık geceleri açık; bir de yastık koydular.")],
    [_t("Odasını bahçeye bakan yere taşı"), "s5", _t("O geceden sonra yürümedi. Pencereyi açık bırakıyormuş."), 1]]),
  S("divan", ["kizlaragasi", "valide"], "kitap", _t("Haremin gizli dersi"), _t("Ağa bir sır yakaladı: cariyeler geceleri gizlice hesap dersi veriyormuş. Öğretmenleri çamaşırcı kadın. \"Yasak mı, değil mi bilemedim,\" diyor."), [
    [_t("Dersi gündüze al, kâğıt ver"), "s6 u1", _t("Bir yıl sonra haremin defterini kendileri tuttu. Üç yıllık bir hata buldular, ağanın hatası."), 2],
    [_t("Sınava sen gir"), "s4 p3", _t("Çamaşırcı kadın sana üç soru sordu, ikisini bildin. Üçüncüyü bütün gün düşündün."), ["zeka", "s4 p-1", _t("Üçünü de bilemedin. Harem bunu çok sevdi, sen biraz az.")]]]),
);
IASE.push(
  S("sehir", ["kfirinci"], "ekmek", _t("Ekmeğe damga"), _t("Bir fırıncı ekmeğine mühür basmaya başlamış: \"Bu ekmek tamdır.\" Öbür fırıncılar öfkeli. \"Bizimki eksik mi demek istiyor?\""), [
    [_t("Herkes mühür bassın"), "r5 e2", _t("Eksik ekmeğe kimse adını koyamadı. Ağırlık bir haftada düzeldi.")],
    [_t("Ekmekleri tarttır"), "r4 y-2", _t("Altısı tam, dördü eksik çıktı. Mühürlü olan fazlaydı.")]]),
  S("sehir", ["nambar"], "kedi", _t("Limanda bekleyen buğday"), _t("Buğday gemisi limanda ama indirilmiyor: hamallar küs değil, cenazede. Aralarından biri dün ambarda ölmüş. Şehir aç, hamallar yasta."), [
    [_t("Önce cenazeye git"), "r6 p3", _t("Mezarlıktan limana birlikte yürüdünüz. Gemi gece yarısına boştu.")],
    [_t("Askere indirt"), "a-2 r-1 n1", _t("Buğday indi. Hamallar ertesi gün geldi, çuvalları yeniden dizdi. Kimse bir şey demedi.")]]),
);

const ANAH = new Map([...Object.keys(YUZ), ...Object.keys(EK)].map((k, i) => [k, i]));
// yeni seçenek o işin asıl sonucunu da taşır (öşür ambara girer, kadı atanır, ocak yatışır): eski seçeneklerden hangisinin işi yapılacak
const ASIL = { hasat: 1, kandil: 1, kadi: 0 };
ASIL["y" + [...Object.keys(YUZ), ...Object.keys(EK)].indexOf(HRM(_t("kötü")))] = 2;
for (const t of [_t("Ulufe günü"), _t("Kazan kaldırdılar!"), _t("Asker defteri")]) ASIL["y" + [...Object.keys(YUZ), ...Object.keys(EK)].indexOf(t)] = 0;
// 2.37'nin başlıkları sona eklenir: eski kayıtlardaki sayaç numaraları yerinde kalır
for (const t of Object.keys(YUZ2)) { YUZ[t] = YUZ2[t]; ANAH.set(t, ANAH.size); }
EK[_t("Yılın niyeti")].push(...YILBASI, ...YILBASI3);
for (const D of [DAHA, DAHA3]) for (const t in D) YUZ[t].push(...D[t]);
for (const t in EK3) if (!ANAH.has(t)) { EK[t] = EK3[t]; ANAH.set(t, ANAH.size); }
ASIL["y" + ANAH.get(_t("Padişah rahatsız"))] = 0;
const HAVUZ = L => L === KANDIL ? "kandil" : L === KADILIK ? "kadi" : L === MADEN ? "maden" : L === HASAT ? "hasat" : null;
export function yuzle(g, s) {
  if (!g.court || !s || s.yuz || s.gel || !ANAH.has(s.t)) return s;
  const Y = g.court.yzs || (g.court.yzs = {}), L = YUZ[s.t], E = EK[s.t], ad = (L && HAVUZ(L)) || "y" + ANAH.get(s.t); s.yuz = 1;
  const n = Y[ad] = (Y[ad] || 0) + 1;
  if (E) { s.x = E[sira(g, "yz_" + ad, E.length)] + "\n\n" + s.x; return s; }
  if (n === 1) return s;   // ilk gelişi asıl hâliyle
  const i = sira(g, "yz_" + ad, L.length + 1); if (i === L.length) return s;
  const [x, c] = L[i]; s.x = x; s.tam = 1; if (s.adv && !s.soz) s.adv = [];
  if (ad === "hasat" || s.t === HRM(_t("kötü"))) s.x += "\n\n" + _t`Öşür: devlet ambarına ${Math.round((g.court.mev && g.court.mev.hb || 0) * 10)} bin kile.`;
  if (c) { const k = sec(g, c, 0), a = ASIL[ad], A = a != null && s.ch[a]; if (A && A.fx) { const f = k.fx; k.fx = (g, ok) => { if (ok !== false) A.fx(g, true); return f(g, ok); }; } s.ch = s.ch.map(q => ({ ...q, main: false })); if (s.ch.length > 3) { const j = s.ch.findIndex((q, z) => z && !q.oyun && !q.need); if (j > 0) s.ch.splice(j, 1); } s.ch.unshift(k); }
  return s;
}
