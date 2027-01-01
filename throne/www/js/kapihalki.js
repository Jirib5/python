// Kapıdan gelenler (2.37): yıllar geçtikçe yeni kalan sahneler. Bir insan, bir dert ve bir son söz her seferinde başka türlü bir araya gelir.
//  KISI = [yüz, geliş, [ona özel seçenek]], DERT = [yer, nesne, başlık, anlatı, seçenekler], SON = gidiş sözü. Hepsi görülmeden hiçbiri tekrar etmez (varyant.js sira).
//  VEZIR: divandaki iki gerçek paşa; VILAYET: elindeki gerçek bir şehir. Seçenek biçimi donus.js sec ile aynıdır.
import { _t } from "./i18n.js";
import { alivePashas, PASHAS, armyOfPasha } from "./court.js";
import { PROV } from "./world.js";
import { sec } from "./donus.js";
import { sira } from "./varyant.js";
import { ek } from "./ek.js";
import { KISI2, DERT2, SON2, VEZIR2, VILAYET2 } from "./kapihalki2.js";

export const KISI = [
  ["ysaatci", _t("Kapıya bir saatçi geldi. Cebinde üç saat var, üçü de başka vakti gösteriyor."), [_t("Hangi saat doğru, onu sor"), "u2 e1", _t("\"Hiçbiri,\" dedi, \"ama üçü de aynı kadar yanlış. Ustam böyle ayar öğretirdi.\"")]],
  ["dkumas", _t("Bir kumaşçı kadın geldi. Kolunda yedi renk iplik sarılı, sekizincisinin yeri boş."), [_t("Boş yeri sor"), "e3", _t("\"O rengi daha kimse boyamadı,\" dedi. Bir hafta sonra saraya küçük bir yumak yolladı; adını koymamış.")]],
  ["kgazi", _t("Eski bir gazi geldi. Bastonuna çentikler atmış: her sefer için bir tane."), [_t("En derin çentiği sor"), "a3 p1", _t("\"O sefer değil,\" dedi, \"döndüğüm gün. Evimin kapısını o kadar yavaş açtım.\"")]],
  ["ncocuk", _t("Kapıdan bir çocuk girdi. Kimse durdurmamış; elinde, kendi yazdığı bir kâğıt var."), [_t("Kâğıdı ona okut"), "r3 p1", _t("Heceleyerek okudu, bir kelimede durdu, onu uydurdu. Uydurduğu kelime daha güzeldi.")]],
  ["yseyyah", _t("Bir gezgin geldi. Ayakkabısının teki Hint işi, öbürü Leh."), [_t("Öbür teklerini sor"), "u3", _t("\"Bir dostumda,\" dedi. \"Ters yöne yürüyor. Bir gün karşılaşınca çiftleyeceğiz.\"")]],
  ["kdul", _t("Bir dul kadın geldi. Kocasının mührünü boynunda taşıyor, ama kendi adıyla konuşuyor."), [_t("Adını deftere kendi mührüyle yazdır"), "r3 u1", _t("Hakkâk ona yeni bir mühür kazıdı. Eskisini oğluna saklıyor.")]],
  ["dbekci", _t("Bir fener bekçisi geldi. Gündüz vakti gözlerini kısıyor; güneşe alışık değil."), [_t("Perdeleri çektir, öyle konuşsun"), "e2 p1", _t("Karanlıkta sesi değişti, uzun uzun anlattı. Divandakiler ilk kez sözünü kesmedi.")]],
  ["ybahcivan", _t("Bir çiçekçi geldi. Kucağında bir saksı var, içinde yalnız toprak."), [_t("Ne ekili olduğunu sor"), "s2 r1", _t("\"Bilmiyorum,\" dedi, \"dedem ekti. Üç kuşaktır suluyoruz.\" Saksı bir ay sonra tek yaprak verdi.")]],
  ["nkayik", _t("Bir kayıkçı geldi. Elleri kürek tutar gibi yarı kapalı; açmayı unutmuş."), [_t("Boğaz'ın bugün ne dediğini sor"), "e2 n1", _t("\"Lodos üç gün sonra,\" dedi. Üçüncü gün limanda tek gemi dışarıda kalmamıştı.")]],
  ["yneyzen", _t("Bir neyzen geldi. Neyini getirmemiş; \"Bugün konuşmaya geldim,\" diyor."), [_t("Yine de bir nefes iste"), "u3 s1", _t("Ellerini ağzına götürdü, neysiz üfledi. Salonda herkes o sesi duyduğuna yemin eder.")]],
  ["kulak", _t("Bir ulak geldi. Çizmesinde dört ayrı yolun çamuru var, dördü de kurumamış."), [_t("Önce yatak ver, sonra dinle"), "m2 p1", _t("İki gün uyudu. Uyanınca ilk sözü \"Geç mi kaldım?\" oldu; kalmamıştı.")]],
  ["kmuderris", _t("Yaşlı bir müderris geldi. Koltuğunda bir kitap, kitabın arasında bir öğrencisinin eldiveni var."), [_t("Eldivenin hikâyesini dinle"), "u4", _t("\"Kışın geldi, ısınınca gitti,\" dedi. \"Dönerse yerini kaybetmesin diye oraya koydum.\"")]],
  ["ddeniz", _t("Genç bir denizci geldi. Yürürken sallanıyor; \"yer oynuyor\" diye özür diliyor."), [_t("İlk fırtınasını anlattır"), "m2 e1", _t("\"Korktum,\" dedi. Kaptanlar güldü, sonra birer birer kendi ilk fırtınalarını anlattılar.")]],
  ["nfirin", _t("Bir fırıncı geldi. Kaşları yok; kırk yıl aynı ağıza eğilmiş."), [_t("Ekmeğin sırrını sor"), "e2 r1", _t("\"Beklemek,\" dedi. Divan ikinci cümleyi bekledi. İkinci cümle yoktu.")]],
  ["yhattat", _t("Bir hattat geldi. Parmakları mürekkep; el öperken iz bırakmaktan korkuyor."), [_t("Elini uzat, iz kalsın"), "u3 p1", _t("Bileğinde küçük bir leke kaldı. Üç gün yıkamadın.")]],
  ["ksuyolu", _t("Bir suyolcu geldi. Konuşurken başını eğiyor; ayağının altını dinliyor."), [_t("Ne duyduğunu sor"), "n2 r1", _t("\"Üç arşın altta bir su borusu çatlamış,\" dedi. Kazdılar: üç arşın altta bir su borusu çatlaktı."), 2]],
  ["ypehlivan", _t("Bir pehlivan geldi. Kapıdan yan girdi, halının üstüne basmaya kıyamıyor."), [_t("Bir minder de ona getirt"), "a2 r2", _t("Minder küçük geldi. Yarısına oturdu, öbür yarısını yanındaki ihtiyara verdi.")]],
  ["kaltmis", _t("İhtiyar bir kadın geldi. Kimseden izin istemedi, en yakın mindere oturdu."), [_t("Nasihatini iste"), "r3 s1", _t("\"Çorban soğumasın,\" dedi. O akşam divan erken dağıldı; gerçekten soğuyordu.")]],
  ["nsahaf", _t("Bir sahaf geldi. Her sorunun cevabını bir kitapta arıyor, kitabı da yanında getirmiş."), [_t("Kitabı saraya satın al"), "u4", _t("Parayı aldı, kitabı zor bıraktı. Kapıda dönüp bir sayfayı düzeltti."), 3]],
  ["ncini", _t("Bir çini çırağı geldi. Ustası göndermiş; ustasının sözlerini ezberlemiş, sırasını karıştırıyor."), [_t("Kendi sözüyle anlatsın"), "e2 r2", _t("Durdu, ezberini bıraktı. Üç cümlede bitti. Ustası bu kadar kısasını beklemiyordu.")]],
  ["yavci", _t("Bir avcı geldi. Omzunda kuş yok, yalnız kuşun tünediği yerin izi var."), [_t("Kuşunu sor"), "p2", _t("\"Bu bahar salıverdim,\" dedi. O sırada pencereye bir gölge kondu, sonra gitti.")]],
  ["ktuccar", _t("Bir tüccar geldi. Hediye getirmemiş ve bunu ilk cümlede söyledi."), [_t("Dürüstlüğünü öv"), "e3 y-1", _t("Çarşıda duyuldu. O hafta üç tüccar daha eli boş geldi, üçü de doğruyu söyledi.")]],
  ["ysair", _t("Bir şair geldi. Derdini mısra ile söylemeye yemin etmiş; kafiye bulamayınca susuyor."), [_t("Kafiyeyi sen bul"), "u2 p2", _t("Buldun. Şair bir an kızdı, sonra yazdı. Mısranın altına iki isim koydu.")]],
  ["kcerrah", _t("Ordu cerrahı geldi. Ellerini sırtında saklıyor; titrediğini görmesinler diye."), [_t("Ona bir çırak ver"), "a3 r1", _t("Çırağın elleri titremiyor, ustanın gözü şaşmıyor. İkisi bir hekim ediyor."), 3]],
  ["kihtiyar", _t("Bir köylü geldi. Takkesini çıkarmış, içinde bir avuç toprak var."), [_t("Toprağı eline al"), "r4", _t("Kokladın. \"Yağmur ister,\" dedin; öyle demek geldi içinden. Köylü bildiğini düşündü.")]],
  ["ndebbag", _t("Bir derici geldi. Kokusundan utandığı için kapının dışından konuşuyor."), [_t("İçeri çağır, yanına oturt"), "e3 r1", _t("Vezirler kollarını burunlarına götürdü. Sen götürmedin. Dericiler bunu yıllarca anlattı.")]],
  ["dorgcu", _t("Bir org ustası geldi. Frenk elinden; Türkçesi az, eliyle anlatıyor."), [_t("Sen de elinle cevap ver"), "p2 u1", _t("Yarım saat kimse konuşmadı. Tercüman sonra sordu: \"Ne dediniz?\" İkiniz de güldünüz.")]],
  ["yesnaf", _t("Çarşının kethüdası geldi. Yanında bir terazi var; sözünü de onunla tartıyor."), [_t("Kendi sözünü o teraziye koy"), "e3", _t("Kefeye mührünü bıraktın. Kethüda baktı: \"Denk,\" dedi. Çarşı o gün rahat uyudu.")]],
  ["dgenc", _t("Bir delikanlı geldi. Dün evlenmiş; bugün derdini anlatmaya gelmiş."), [_t("Önce düğününü sor"), "r2 s1", _t("\"Yarısını kaçırdım,\" dedi, \"kapıda sıra bekliyordum.\" Ona bir düğün daha yaptılar."), 2]],
  ["ymuvakkit", _t("Bir vakit ustası geldi. Tam öğle vaktinde; bir an önce de değil, sonra da değil."), [_t("Güneşi nasıl beklediğini sor"), "u3", _t("\"Beklemem,\" dedi. \"O beni bekliyor sanırım. Kırk yıldır hiç geç kalmadık.\"")]],
  ["dmarangoz", _t("Bir marangoz geldi. Konuşmadan önce masanın ayağına baktı, eğildi, altına bir yonga koydu."), [_t("Bütün masalara baksın"), "s2 n1", _t("Sarayda on dört masa sallanıyormuş. On dördü de sustu.")]],
  ["ykadin", _t("Bir kadın geldi. Elinde bir anahtar var; kapısı on yıl önce yanmış."), [_t("Anahtara yeni bir kapı yaptır"), "r4 p1", _t("Eski anahtar yeni kapıyı açtı. Çilingir ona göre yapmıştı."), 5]],
  ["nmaden", _t("Bir madenci geldi. Güneşte duruyor; içeri girmek istemiyor, \"yeter,\" diyor."), [_t("Divanı avluya taşı"), "r3 p2", _t("O gün hükümler çabuk verildi. Kadılar gölge arıyordu, madenci güneşi.")]],
  ["ykuyumcu", _t("Bir kuyumcu geldi. Gözünde merceği unutmuş; seni bir taş gibi inceliyor."), [_t("Kusurunu söylesin"), "p2 n1", _t("\"Bir çizik var,\" dedi, \"ama iyi yerde. Işığı oradan alıyorsunuz.\"")]],
  ["dsipahi", _t("Bir sipahi geldi. Atını kapıda bırakamamış; at da başını kapıdan uzatıyor."), [_t("Ata da bir avuç arpa verdir"), "a3", _t("At yedi, sipahi konuştu. Söz bitince at da başını çekti; anlaşmış gibiydiler.")]],
  ["ymuneccim", _t("Yaşlı müneccim geldi. Geleceği değil, bu kez dünü sormaya gelmiş."), [_t("Dünü ona anlat"), "u2 n1", _t("Dinledi, başını salladı. \"Yıldızlar da öyle hatırlıyor,\" dedi. İçin garip bir şekilde rahatladı.")]],
];

export const DERT = [
  ["sehir", "cesme", _t("Bir kuyu, iki mahalle"), _t("Anlattığı şu: iki mahalle aynı kuyudan içiyor ve kuyu artık yalnız birine yetiyor."), [
    [_t("Suyu günaşırı paylaşsınlar"), "r3", _t("İlk hafta kavga, ikinci hafta kaçak kova, üçüncü hafta alışkanlık.")], [_t("İkinci bir kuyu kazdır"), "r6", _t("Su dokuz kulaçta çıktı. İki mahalle birbirinin kuyusunu daha tatlı buluyor."), 6]]],
  ["divan", "muhur", _t("Mühür benziyor"), _t("Anlattığı şu: çarşıda onun mührüne benzeyen bir mühür dolaşıyor. Yirmi senette imzası var, yirmisini de görmemiş."), [
    [_t("Yirmi senedi yan yana koydur"), "e5 y-2", _t("On dokuzunda aynı çatlak vardı. Çatlak bir kâtibin çekmecesinden çıktı."), ["gozlem", "e-2", _t("Fark bulunamadı. Senetler ödendi, sahtekâr çarşıda selam vermeye devam ediyor.")]], [_t("Ona yeni bir mühür ver, eskisini boz"), "e3", _t("Yeni mühürde küçük bir kuş var. Kuşu kimse taklit edemedi."), 2]]],
  ["sehir", "kopru", _t("Köprüde geçiş akçesi"), _t("Anlattığı şu: köprünün başına bir adam oturmuş, geçenden akçe alıyor. Köprü adamın değil, vakfın."), [
    [_t("Adamı kaldır, akçeleri vakfa ver"), "r4 y-1", _t("Kese vakfa gitti. Adam köprünün öbür başına oturdu; bu kez dileniyor.")], [_t("Akçe kalsın ama köprüyü onarsın"), "e4 n1", _t("İki yıl sonra köprünün üç kemeri yenilenmişti. Adam şimdi \"köprü emini\" diye anılıyor.")]]],
  ["gece", "fener", _t("Gece çalan çekiç"), _t("Anlattığı şu: mahallesinde her gece bir çekiç sesi geliyor. Kapıları tek tek dinlemişler; hiçbir ev üstüne almıyor."), [
    [_t("Asesler bir gece nöbet tutsun"), "n3", _t("Ses boş bir dükkândan geliyordu: eski ustanın çırağı, borcu ödemek için gece çalışıyormuş.")], [_t("Çekice dokunmayın, sahibini bulup borcunu öde"), "e3 r3", _t("Çekiç artık gündüz çalıyor. Mahalle gece uyuyamadığından şikâyetçi; fazla sessizmiş."), 4]]],
  ["divan", "rulo", _t("Kayıp vasiyet"), _t("Anlattığı şu: ölen amcasının vasiyeti yok. Üç yeğen üç ayrı şey duymuş; üçü de kendine kalanı."), [
    [_t("Malı üçe böl"), "u3", _t("Üçü de az buldu. Kadı buna adaletin alameti diyor.")], [_t("Amcanın en eski dostunu bul"), "r3 u3", _t("Dost bir sandık getirdi: \"Kavga ederlerse medreseye, demişti.\" Yeğenler ilk kez aynı fikirdeydi."), ["zeka", "u-1", _t("Dost bulundu ama o da kendine kaldığını duymuş.")]]]],
  ["sehir", "kedi", _t("Kedi kimin"), _t("Anlattığı şu: komşusuyla bir kedi yüzünden iki yıldır konuşmuyor. Kedi ikisinde de yemek yiyor."), [
    [_t("Kediyi ortaya koy, kendi seçsin"), "r4", _t("Kedi kâtibin kucağına yattı. İki komşu dışarı birlikte çıktı, konuşarak.")], [_t("Bu dava divana gelmez, barışın"), "r2 n1", _t("Barıştılar: kediye değil, sana kızmak onları birleştirdi.")]]],
  ["liman", "gemi", _t("İsimsiz gemi"), _t("Anlattığı şu: limanda altı aydır bir gemi yatıyor. Sahibi yok, yükü var, kimse merdivenine basmıyor."), [
    [_t("Ambarını açtır"), "g6 e1", _t("İçinden çan çıktı: yüzlerce küçük çan. O kış şehirdeki her keçi duyuldu.")], [_t("Bir yıl daha bekle, sahibi gelebilir"), "p2 e2", _t("Sahibi on birinci ayda geldi. Yanlış limanda arıyormuş; ağlayarak bir çan hediye etti.")]]],
  ["divan", "sikke", _t("Eksik tartı"), _t("Anlattığı şu: vergi terazisi kasabada ağır, sarayda hafif çekiyor. Arada kalanı kimse söylemiyor."), [
    [_t("İki teraziyi burada yan yana tart"), "g5 r3 y-3", _t("Aradaki fark avuç içi kadardı. Yılda dört sandık ediyormuş.")], [_t("Bütün terazileri yeniden damgalat"), "e4 r2", _t("Üç ay sürdü. Damgacılar üç terazide kendi eski damgalarını sahte buldu."), 7]]],
  ["sehir", "kitap", _t("Mektebin damı"), _t("Anlattığı şu: mahalle mektebinin damı akıyor. Çocuklar yağmurda yalnız kuru köşedeki harfleri öğreniyor."), [
    [_t("Damı kurşunla kaplat"), "u4 r3", _t("İlk yağmurda çocuklar tavana baktı. Hoca o gün bütün alfabeyi okuttu."), 6], [_t("Kiremiti mahalle, ustayı saray versin"), "r4 n1", _t("Dam biraz eğri oldu. Her evin bir kiremidi var ve herkes kendininkini gösteriyor."), 2]]],
  ["gece", "yangin", _t("Yangın kovası boş"), _t("Anlattığı şu: sokaktaki yangın kovalarını biri her gece boşaltıyor. Hırsızlık değil; kovalar yerinde."), [
    [_t("Köşede bir gece bekletin"), "n3 r1", _t("Boşaltan, susuz kalmış bir katırmış. Kovaların yanına bir yalak kondu.")], [_t("Her kovaya bir sahip yaz"), "r3 n1", _t("Kovaların üstünde artık isimler var. Komşular birbirinin kovasına bakıyor, kendilerininkini dolduruyor.")]]],
  ["divan", "harita", _t("Yürüyen sınır taşı"), _t("Anlattığı şu: tarlasının sınır taşı her bahar biraz daha içeride. Komşusu \"taş yürür,\" diyor."), [
    [_t("Eski sayım defterini açtır"), "u3 r3", _t("Defterde bir ceviz ağacı yazıyordu. Ceviz hâlâ oradaydı, taş değildi.")], [_t("Taşı iki komşu birlikte diksin"), "r4", _t("Birbirlerine bakarak diktiler. Taş o günden beri yürümüyor.")]]],
  ["sehir", "deve", _t("Kervan indirimi"), _t("Anlattığı şu: kervansaray boş kalıyor, çünkü yeni yol uzaktan geçiyor. Kırk yataklı yerde bir baykuş yatıyor."), [
    [_t("Yolu eski yerine çevir"), "e5", _t("Baykuş taşındı. İlk kervan gece yarısı geldi, kırk yatak yetmedi."), 9], [_t("Kervansarayı şifahane yap"), "r5 u2", _t("Kırk yatak yine doldu. Baykuş kalmış; hastalar ona iyi uğur diyor."), 5]]],
  ["divan", "divit", _t("İki kez yazılan ad"), _t("Anlattığı şu: vergi defterinde adı iki kere yazılmış. İki kere ödüyor; ikinci adam yok."), [
    [_t("Fazlasını geri ver, defteri düzelt"), "r4 g-2 y-1", _t("Kâtip adı sildi. Altından bir ad daha çıktı, onu da sildi.")], [_t("Bütün defteri baştan okut"), "r5 u1 n2", _t("On yedi hayalet çıktı. Hepsinin vergisi yıllardır muntazam ödeniyormuş."), 5]]],
  ["liman", "kurek", _t("Dönmeyen kürekçi"), _t("Anlattığı şu: köyünden giden kürekçinin süresi üç yıl önce dolmuş. Kaptan \"adı yanlış yazılmış,\" diyor."), [
    [_t("Adını doğru yaz, salıver"), "r5 m-1", _t("Köye yürüyerek döndü. Adını kapısına kendi yazdı; doğru.")], [_t("Bütün kürek defterini yoklat"), "r4 y-2 m1", _t("Kırk iki yanlış ad çıktı. Kırk iki köy o yaz bayram etti."), 5]]],
  ["sehir", "somun", _t("Küçülen somun"), _t("Anlattığı şu: ekmeğin fiyatı aynı ama kendisi küçülüyor. \"Yakında,\" diyor, \"parmağıma takacağım.\""), [
    [_t("Somunu tarttır, eksik satana ceza"), "r4 e-1", _t("Ertesi sabah bütün somunlar şişmanlamıştı.")], [_t("Fırıncıya ucuz un ver"), "r4 e3", _t("Somun eski boyuna döndü. Fırıncılar ilkinin üstüne tuğranı basmış."), 6]]],
  ["divan", "gerdanlik", _t("Emanet gerdanlık"), _t("Anlattığı şu: emanet bıraktığı gerdanlık geri geldi, ama bir taşı eksik. Emanetçi \"hep böyleydi,\" diyor."), [
    [_t("Kuyumcu taş yuvasına baksın"), "e4", _t("Yuva yeni kazınmıştı. Eksik taş emanetçinin yüzüğünde, ters takılı bulundu."), ["gozlem", "e-1", _t("Kuyumcu emin olamadı. Gerdanlık bir taş eksik, iki dost eksik kaldı.")]], [_t("Taşın bedelini hazine ödesin"), "r3", _t("İki taraf da teşekkür etti. Hangisinin yalan söylediğini kimse öğrenemedi."), 4]]],
  ["gece", "ney", _t("Susturulan ses"), _t("Anlattığı şu: komşular geceleri çalınan sazdan şikâyetçi. Çalan, uyuyamayan hasta bir adama çalıyormuş."), [
    [_t("Saz yatsıdan sonra sussun"), "n2 r-1", _t("Mahalle uyudu. Hasta adam pencereyi açık bırakıyor, belki diye.")], [_t("Hastayı saraya yakın bir odaya al"), "r4 u2", _t("Saz şimdi has bahçenin duvarının dibinde. Birkaç gece sen de dinledin."), 3]]],
  ["sehir", "kapidan", _t("Örülen kapı"), _t("Anlattığı şu: vakfın mütevellisi imaretin arka kapısını ördürmüş. O kapıdan utananlar girermiş."), [
    [_t("Kapıyı açtır"), "r5 u-1", _t("Tuğlalar bir günde söküldü. O akşam on iki tabak fazla çıktı.")], [_t("Utananlara yemek evine gitsin"), "r5 u2", _t("Karanlıkta bırakılan sefertasları sabah yıkanmış geri geliyor."), 5]]],
  ["divan", "top", _t("Bahçedeki gülle"), _t("Anlattığı şu: bahçesinden eski bir gülle çıktı. Kimse dokunmuyor; tavuklar etrafından dolaşıyor."), [
    [_t("Topçular gelip alsın"), "a2 r2", _t("Topçubaşı gülleyi tanıdı: \"Bu bizim. Dedem hedefi tutturamamıştı.\"")], [_t("Bahçede kalsın, etrafına gül diksin"), "p2 r2", _t("Gülün adını \"Barış\" koymuş. Fazla dikenli çıktı.")]]],
  ["liman", "sandik", _t("Mühürlü sandık"), _t("Anlattığı şu: gümrükte bir sandığı var. Emin açmasını istiyor, o ise \"açarsam bozulur,\" diyor."), [
    [_t("Açmadan geçir, sözüne güven"), "e4 p1", _t("İçinden bir yıl sonra ipek çıktı: sandık kozaymış.")], [_t("Emin haklı, aç"), "g3 e-2", _t("Kozalar ışığı gördü. Emin deftere \"özür\" diye bir satır eklemek istedi; yeri yokmuş.")]]],
  ["sehir", "lale", _t("Çalınan bahçe"), _t("Anlattığı şu: yetiştirdiği lale soğanlarını biri söküp kendi adıyla satıyor."), [
    [_t("İki bahçeye aynı soğanı diktir"), "e4 u1", _t("Baharda biri açtı, öbürü soğan çorbası oldu. Hırsız sulamayı bilmiyordu.")], [_t("Laleye adını ver, tescil ettir"), "e4 p1", _t("Defterde artık bir çiçeğin de sahibi var. Kâtip o sayfaya bir yaprak bastırdı."), 2]]],
  ["divan", "zincir", _t("Borç için zincir"), _t("Anlattığı şu: kardeşi borç yüzünden zindanda. Borç her ay büyüyor, çünkü zindanda çalışamıyor."), [
    [_t("Salıver, borcunu çalışarak ödesin"), "r5 n1", _t("On ayda ödedi. Alacaklı, on birinci ay ona iş verdi.")], [_t("Borcu hazine kapatsın"), "r5 e1", _t("Alacaklı parayı saydı, sonra yarısını geri uzattı. Neden, kimse sormadı."), 5]]],
  ["gece", "kaplumbaga", _t("Mezarlıktaki ışık"), _t("Anlattığı şu: geceleri mezarlıkta küçük ışıklar geziyor. Mahalle kapılarını kilitledi."), [
    [_t("Sen de git, gör"), "p4 r2", _t("Sırtına mum dikilmiş kaplumbağalardı. Bekçi, karısının kabrini karanlıkta bırakmak istememiş.")], [_t("Bostancılar baksın, sana anlatsın"), "n2 r1", _t("Anlattılar. Mumlar sönmedi; mahalle artık pencerelerini o yana açıyor.")]]],
  ["sehir", "cubuk", _t("Okunmayan ferman"), _t("Anlattığı şu: köylerine altı ay önce bir ferman gelmiş. Okuma bilen yok; duvara asmış, önünden selamla geçiyorlar."), [
    [_t("Bir okuyan yolla, orada kalsın"), "r4 u4", _t("Ferman vergi affıymış. Okuyan kaldı; köyün ilk mektebi o duvarın dibinde açıldı."), 4], [_t("Fermanı burada oku, götürsün"), "r4", _t("Yol boyunca ezberlemiş. Köyde kelimesi kelimesine söyledi, bir de sonuna \"selam eder\" ekledi.")]]],
  ["divan", "saat", _t("Bir saatlik iş"), _t("Anlattığı şu: gündelikçi, günü güneşe göre sayıyor; ustabaşı kendi saatine göre. Aradaki saat kimsenin değil."), [
    [_t("Minareden okunan vakit esas olsun"), "u3 r3", _t("Ustabaşı saatini minareye göre kurdu. Her gün biraz kızarak.")], [_t("İnşaata bir güneş saati koydur"), "r3 e2", _t("Bulutlu günlerde kimse çalışmıyor. Ustabaşı duaya başladı; yağmur duasına değil."), 3]]],
  ["sehir", "deri", _t("Derenin rengi"), _t("Anlattığı şu: dere her gün başka renk akıyor. Yukarıda boyahane, aşağıda çamaşır yıkayanlar var."), [
    [_t("Boyahane suyu akşam salsın"), "r3 e1", _t("Çamaşır sabah, boya akşam. Dere geceleri kırmızı akıyor; şairler memnun.")], [_t("Boyahaneye ayrı bir kanal kazdır"), "r5 e2", _t("Çamaşırlar beyaz kaldı. Bir kadın hâlâ mavi günleri özlüyormuş."), 7]]],
  ["divan", "resim", _t("Duvardaki yüz"), _t("Anlattığı şu: evinin sıvası dökülmüş, altından eski bir resim çıkmış. Kimisi kapat diyor, kimisi sat."), [
    [_t("Üstüne ince bir perde as, kalsın"), "u3 p2", _t("Perdeyi yalnız misafire açıyor. Misafiri çoğaldı.")], [_t("Saraya getirt"), "p3 r-1", _t("Duvarı bütün taşıdılar. Evinde şimdi bir pencere var, denizi görüyor."), 6]]],
  ["liman", "fener", _t("Sis çanı"), _t("Anlattığı şu: sisli günlerde balıkçılar evlerinin yerini bulamıyor. Kadınlar kıyıda tencere çalıyormuş."), [
    [_t("Kıyıya büyük bir çan koydur"), "e3 r4", _t("Çan çalıyor ama kadınlar tencereyi bırakmadı. Balıkçılar kendi tenceresini tanıyormuş."), 5], [_t("Tencereler çalsın; bakırını saray versin"), "r5", _t("O kış sahil bir uçtan bir uca bakır sesiydi. Tek kayık kaybolmadı."), 3]]],
  ["sehir", "kulah", _t("Aynı kıyafet"), _t("Anlattığı şu: biri çavuş kıyafetiyle köyleri gezip akçe topluyor. Kaftanı gerçek, buyruğu değil."), [
    [_t("Tuzak kur: köy onu ağırlasın"), "n3 r3", _t("Sahte çavuş sofraya oturdu, gerçekleri yanına. Hesabı o ödedi."), ["siyasi", "r-2", _t("Haberi önceden aldı. Boş bir kaftan buldular, cebinde özür diyen bir kâğıtla.")]], [_t("Her çavuşa mühürlü bir pusula ver"), "n2 r3 y-1", _t("Köylüler artık önce pusulaya bakıyor. Gerçek çavuşlar biraz alındı."), 3]]],
  ["divan", "sikke", _t("Kimsenin istemediği miras"), _t("Anlattığı şu: üç kardeşe yaşlı bir babanın bakımı kalmış. Malı paylaşmışlar, babayı paylaşamıyorlar."), [
    [_t("Baba nerede kalmak istiyor, ona sor"), "r5 s1", _t("\"Bahçede,\" dedi. Bahçe en küçüğe düşmüştü. En küçüğün yüzü güldü.")], [_t("Bakan, malın yarısını alsın"), "r3 u2", _t("Üçü birden ayağa kalktı. Baba başını iki yana salladı, ama gülüyordu.")]]],
  ["sehir", "kemer", _t("Boğulan çeşme"), _t("Anlattığı şu: bir vezirin konağı yapılınca mahalle çeşmesinin suyu incelmiş. Konağın fıskiyesi ise pek neşeli."), [
    [_t("Fıskiyeyi kapat"), "r5 y-2 f1", _t("Çeşme o akşam gürledi. Vezir bir hafta susuz kalmış gibi yürüdü.")], [_t("Kemerden konağa ayrı kol çektir, parasını vezir versin"), "r4 s1", _t("Vezir ödedi. Çeşmenin üstüne kendi adını yazdırdı; mahalle okumadan içiyor.")]]],
  ["gece", "kese", _t("Bulunan kese"), _t("Anlattığı şu: yolda bir kese buldu. Üç gün sahibini aramış; dört kişi çıkmış, dördü de \"benim\" demiş."), [
    [_t("Dördüne de içinde ne olduğunu sor"), "r3 n2", _t("Dördü de altın dedi. İçinde düğme vardı. Düğmenin sahibi ertesi gün geldi.")], [_t("Kese dürüst adamın olsun"), "r4", _t("Almadı. Köprünün başına bir direk dikti, keseyi oraya astı. Hâlâ asılı.")]]],
  ["divan", "tac", _t("Söz kesildi, söz bozuldu"), _t("Anlattığı şu: çocukken verilen bir evlilik sözü var. Çocuklar büyümüş; ikisi de istemiyor, aileler istiyor."), [
    [_t("Sözü boz, hediyeler geri dönsün"), "r3 u-1", _t("Hediyeler döndü, gençler birbirine teşekkür etti. Bir yıl sonra kendi istekleriyle evlendiler. Başkalarıyla.")], [_t("Bir yıl beklesinler, sonra kendileri söylesin"), "r3 u2", _t("Bir yıl sonra ikisi de \"bir yıl daha,\" dedi. Aileler artık soruyu sormuyor.")]]],
  ["sehir", "yay", _t("Nişangâhtaki tarla"), _t("Anlattığı şu: okçular talim yaparken okları onun tarlasına düşüyor. Bu yıl buğdaydan çok ok biçmiş."), [
    [_t("Nişangâhı çevir"), "r4 a-1", _t("Oklar şimdi denize gidiyor. Balıkçılar henüz gelmedi.")], [_t("Tarlasını kirala, ok başı akçe öde"), "r4 a2", _t("O günden beri okçular kötü atınca köylü el çırpıyor."), 3]]],
  ["liman", "elmas", _t("Balığın karnından"), _t("Anlattığı şu: balığın karnından bir taş çıktı. Balıkçı, balığı satan ve pişiren aynı anda \"benim\" dedi."), [
    [_t("Taş hazineye, üçüne birer kese"), "g5 e1", _t("Üçü de razı oldu. Aşçı başını salladı: \"Balık da güzeldi.\"")], [_t("Taşı satıp üçe bölsünler"), "e4 r2", _t("Bir kayık, bir tezgâh, bir ocak aldılar; yan yana. Dükkânın adı \"Karnı Tok\".")]]],
  ["divan", "cevher", _t("Pahalı susku"), _t("Anlattığı şu: ona susması için bir kese verilmiş. Keseyi getirdi, masaya koydu. Neyi susacağını hâlâ bilmiyor."), [
    [_t("Keseyi vereni izlet"), "f-3 y-2", _t("Kese, bir kâtibin yeğenine, oradan bir ambara çıktı. Ambarda kayıtlardan fazla buğday vardı.")], [_t("Keseyi al, suskuyu ona bırak"), "g4", _t("Bir ay sonra ikinci bir kese geldi. Onu da getirdi. Bu iyi bir gelir olabilir.")]]],
];

export const SON = [
  _t("Sözü bitince cevabı beklemeden bir adım geri çekildi."), _t("\"Acelem yok,\" diyor. \"Ama işin var.\""), _t("Kâtip yazmayı bıraktı, o da sana bakıyor."), _t("Arkasında bekleyen otuz kişi, hepsi kulak kesilmiş."),
  _t("\"Haklıysam söyleyin, haksızsam yavaş söyleyin.\""), _t("Dışarıda yağmur başladı; kimse gitmek istemiyor."), _t("Kazasker esnedi, sonra seninle göz göze geldi, yarıda kesti."), _t("\"Bunu üç kişiye anlattım,\" diyor. \"Dördüncüsü sizsiniz.\""),
  _t("Sesi titremedi. Elleri titredi."), _t("Sadrazam kulağına eğildi: \"Kısa bir iş, hünkârım.\" Öyle görünmüyor."), _t("Bir an sustu; en önemlisini sona sakladığı belli, ama söylemedi."), _t("\"Babam da babanıza gelmişti,\" diye ekledi."),
  _t("Divanda biri güldü. Gülen kendisi değildi."), _t("Yere bakıyor, ama halının desenini saymıyor; seni dinliyor."), _t("\"İki cevaba da hazırım,\" diyor. Biri için kese, öbürü için azık getirmiş."), _t("Uzaktan ezan sesi geldi. Herkes bekledi; o en çok."),
  _t("Kapıdaki bostancı da merak ediyor; mızrağı eğilmiş."), _t("\"Siz olsanız ne yapardınız?\" diye sordu. Sonra kime sorduğunu fark etti."), _t("Sözlerini parmağıyla saymış: tam beş cümle. Fazlasını istemedi."), _t("Giderken eşiğe basmamaya dikkat edecek; şimdiden bakıyor."),
];

// {a} ve {b} divandaki gerçek paşaların adı
export const VEZIR = [
  (a, b) => ["divan", "divit", _t("Aynı cümle, iki ağız"), _t`${a} bir öneri getirdi. Bir saat sonra ${b} aynı öneriyi, aynı kelimelerle getirdi. İkisi de ötekini duymamış.`, [
    [_t("İkisine birlikte yaptır"), "n3", _t("İlk gün hangi kapıdan önce geçeceklerini tartıştılar. İkinci gün iş bitti.")], [_t("Hangi kâtip iki kere satmış, onu bul"), "y-3 n1", _t("Kâtip aynı fikri üçüncüye satarken yakalandı.")]]],
  (a, b) => ["harem", "kitap", _t("Yarım kalan satranç"), _t`${a} ile ${b} üç aydır aynı satranç oyununu oynuyor. Bugün tahtayı divana getirdiler: "Hamle sizin, hünkârım. Biz birbirimize güvenmiyoruz."`, [
    [_t("Berabere say"), "n2 s1", _t("İkisi de rahatladı. Tahta divanın köşesinde duruyor; tozunu alan taşlara dokunmuyor.")], [_t("Birinin yerine oyna"), "p3", _t("Yedi hamlede bitti. Kaybeden, hamleni akşam evde bir daha oynadı."), ["zeka", "p-1", _t("Üç hamlede kaybettin. Salonda kimse nefes almadı; sen güldün, onlar da güldü.")]]]],
  (a, b) => ["sehir", "kemer", _t("Bitişik konaklar"), _t`${a} ile ${ek(b, "in")} konakları bitişik. Biri çınar dikti, öbürü güneşini istiyor. İki hane halkı artık ayrı çarşıya gidiyor.`, [
    [_t("Çınar kalsın, dalı budansın"), "n2 s1", _t("Budayan usta iki konaktan da şerbet içti. Dalın yarısı öbür tarafa uzandı bile.")], [_t("İkisinin arasına bir çeşme yaptırsınlar"), "r4", _t("Su iki yana da akıyor. Hangi tarafın daha çok aktığını ölçüyorlarmış.")]]],
  (a, b) => ["divan", "mektup", _t("Yanlış ele giden mektup"), _t`${a} bir mektup yazdı; mektup ${ek(b, "in")} eline geçti. İçinde onun hakkında üç satır var. Mektup şimdi senin elinde, kapalı.`, [
    [_t("Açmadan sahibine geri ver"), "n3 p1", _t("O günden sonra iki paşa da mektuplarını daha kısa yazıyor.")], [_t("Üç satırı yüksek sesle oku"), "f2 p2", _t("\"Kavgacı, inatçı, ama işini bilir.\" Hakkında yazılan paşa düşündü: \"Bunun altına imza atarım.\"")]]],
  (a, b) => ["gece", "kapidan", _t("Kapıda iki fener"), _t`Gece yarısı ${a} geldi, ${b} ondan şikâyetçi olmadan önce konuşmak istiyor. Kapıda ikinci bir fener daha belirdi.`, [
    [_t("İkisini de içeri al"), "n3 f-2", _t("Sabaha karşı ikisi de haklı olduklarını, ama aynı şeyde haklı olduklarını fark etti.")], [_t("İkisini de yarına bırak"), "n1", _t("Yarına kadar ikisi de unuttu. Ya da öyle söylediler.")]]],
  (a, b) => ["divan", "somun", _t("Sofrada boş yer"), _t`Divan yemeğinde ${a} ile ${b} arasında bir minder boş duruyor. Kimse oturmuyor. Kaşıklar bile o yana gitmiyor.`, [
    [_t("O mindere sen otur"), "n4 p2", _t("Çorba soğumadan ikisi de sana aynı fıkrayı anlatmaya çalıştı. Boş yer kalmadı.")], [_t("Mindere en genç kâtibi oturt"), "u3 n1", _t("Kâtip iki paşaya da ekmek uzattı. O gün terfi ettiğini sanıyor; belki de etti.")]]],
  (a, b) => ["divan", "rulo", _t("Kefil"), _t`${a} bir borca kefil olmuş. Borçlu kayıp. Alacaklı kapıda ve alacaklı ${b}.`, [
    [_t("Kefil sözünü tutar: ödesin"), "n2 e2", _t("Ödedi, sayarak. Son akçeyi masaya öyle bir koydu ki sesi hâlâ duyuluyor.")], [_t("Borcu ikisi bölüşsün, borçluyu da birlikte arasınlar"), "n3 e1", _t("Borçluyu Bursa'da buldular. Üçü birden döndü, bir şeye gülerek.")]]],
  (a, b) => ["liman", "gemi", _t("Kimin gemisi hızlı"), _t`${a} yeni bir kadırga istiyor. ${b} "eskisi daha hızlı," diyor. Tersane bahis tutmaya başlamış.`, [
    [_t("Yarıştır"), "m4 p2", _t("Eskisi kazandı. Yenisinin ustası o gece omurgaya bakıp \"anladım,\" dedi."), 4], [_t("Bahsi yasakla, ikisini de onar"), "m3 d2", _t("İki gemi de suya indi. Tersanede kimse kaybetmedi; bu da kimseyi memnun etmedi."), 8]]],
  (a, b) => ["divan", "rulo", _t("Aynı güne iki hüküm"), _t`${a} bir davada evet demiş, ${b} aynı davada hayır. İkisinin de mührü var. Davacı iki kâğıdı yan yana tutuyor.`, [
    [_t("Davayı sen gör"), "r4 p1", _t("\"Belki,\" demeye niyetliydin; diyemedin. Evet dedin. İki paşa da deftere eğildi.")], [_t("Önce tarihi eski olan geçerli"), "u3 n2", _t("Saatine kadar bakıldı. Aradaki fark bir öğle namazıydı.")]]],
  (a, b) => ["gece", "yangin", _t("Yangında yan yana"), _t`Dün geceki yangında ${a} ile ${b} aynı kovayı taşımış. İkisinin de sakalı yanık; ikisi de sıraya önce girenin kendisi olduğunu söylüyor.`, [
    [_t("Kovayı divana astır"), "r3 n2", _t("Kova kapının yanında asılı. Kavga çıkınca biri ona bakıyor, ses alçalıyor.")], [_t("İkisine de birer kaftan"), "s2 p2", _t("Aynı renk kaftan. Biri ertesi gün boyattı."), 5]]],
  (a, b) => ["divan", "harita", _t("Ters mi, düz mü"), _t`${a} masaya bir harita serdi. ${b} haritaya baktı: "Bu ters duruyor." Ters değildi. Şimdi kimse bunu söylemek istemiyor.`, [
    [_t("Haritayı sessizce ters çevir"), "n2 s1", _t("Herkes başını eğip baktı. Yıllar sonra o haritayı hâlâ öyle kullanan bir kâtip var.")], [_t("\"Düz duruyor,\" de"), "n2 p1", _t("Bir sessizlik oldu. Sonra paşa kendi kendine güldü, ötekiler de izin almış gibi güldü.")]]],
  (a, b) => ["harem", "gerdanlik", _t("Düğün mü, ittifak mı"), _t`${a} kızını ${ek(b, "in")} ailesine vermek istiyor. Divanda bazıları iki elin birleşmesinden korkuyor; gençler ise zaten mektuplaşıyormuş.`, [
    [_t("Düğün olsun, sofrada sen de otur"), "s4 n2 f1", _t("Sofranın başındaydın; iki aile de konuşurken önce sana baktı."), 5], [_t("Bir yıl beklesinler"), "n1 f-1", _t("Bir yılda iki yüz mektup yazıldı. Ulakların hepsi hikâyenin sonunu merak ediyor.")]]],
];

// {n} elindeki gerçek bir şehir
export const VILAYET = [
  n => ["sehir", "mektup", _t`${n}: iyi haber`, _t`${n} valisi yazmış. Mektupta hiçbir şikâyet, hiçbir istek yok. Divan mektubu üç kez okudu; herkes tedirgin.`, [
    [_t("Aynı kısalıkta bir teşekkür yaz"), "p2 r2", _t("Vali mektubu çerçeveletmiş. Komşu valiler ne yaptığını soruyor.")], [_t("Bir müfettiş yolla, yine de baksın"), "y-2 n1", _t("Müfettiş döndü: \"Gerçekten iyi, hünkârım.\" Buna o da üzülmüş gibiydi."), 2]]],
  n => ["sehir", "kopru", _t`${n}: köprünün adı`, _t`${n} halkı yeni köprüye senin adını vermek istiyor. Eski köprünün de adı vardı; kimse hatırlamıyor.`, [
    [_t("Ustasının adını versinler"), "e3 r3", _t("Usta açılışa gelmedi. Ertesi gece tek başına üstünden geçerken görülmüş.")], [_t("Adım kalsın, geçişten akçe alınmasın"), "p4 g-2 r2", _t("Köprüden geçen adını söylüyor. Çoğu yanlış söylüyor, ama gülerek.")]]],
  n => ["gece", "fener", _t`${n}: kapanmayan kapı`, _t`${n} surunun bir kapısı iki aydır kapanmıyor; menteşesi paslı. Şehir ilk hafta korkmuş, sonra gece pazarı kurmuş.`, [
    [_t("Menteşeyi onar"), "n3 m1", _t("Kapı kapandı. Pazarcılar ertesi gün kapının dışına aynı pazarı kurdu."), 3], [_t("Kapıya nöbetçi koy, pazar kalsın"), "e5", _t("Nöbetçiler ilk hafta kapıyı bekledi, ikinci hafta köfteciyi.")]]],
  n => ["sehir", "rulo", _t`${n}: yanlış sayılan köy`, _t`${n} defterinde bir köy eksik. Köylüler bunu dokuz yıl söylememiş; vergi de istenmemiş. Bu yıl yol isteyince mecburen söylediler.`, [
    [_t("Yolu yap, vergiyi bu yıldan başlat"), "r4 e2 g1", _t("Yol geldi, tahsildar da. Köylüler yola bakıp iç geçiriyor: \"Değdi.\""), 5], [_t("Dokuz yılın yarısını iste"), "g6 r-3", _t("Ödediler. Köyün adı deftere öyle büyük yazıldı ki bir daha unutulmaz.")]]],
  n => ["divan", "sandik", _t`${n}: geri gelen vergi`, _t`${n} vergisi bu yıl fazla geldi: iki sandık. Vali "yanlış saymışız," diyor. Defterdar ağlamak üzere; böylesini görmemiş.`, [
    [_t("Fazlayı şehre geri yolla"), "r5 p2", _t("Şehir sandıkları açmadan meydana koydu. Üstünde çocuklar oynuyor.")], [_t("Hazineye koy, valiye teşekkür et"), "g9", _t("Defterdar sandıkların önünde bir süre durdu. Sonra iki kez kilitledi.")]]],
  n => ["sehir", "ekmek", _t`${n}: iki pazar`, _t`${n} çarşısı ikiye bölünmüş: bir yanı cuma, öbür yanı pazartesi kuruyor. İki yan da ötekinin gününde kepenk açıyor.`, [
    [_t("İki günü de pazar say"), "e4", _t("Haftada iki pazar kurulunca ikisi de az geldi; şimdi çarşambayı istiyorlar.")], [_t("Tek gün: ikisi de razı olana kadar hiç pazar yok"), "n3 e-1", _t("Üç gün sürdü. Cumartesi dediler. Kimsenin istemediği gün herkese uydu.")]]],
  n => ["gece", "usturlap", _t`${n}: gökteki iz`, _t`${n} halkı üç gecedir gökte uzun bir ışık görüyor. Kimi uğursuzluk diyor, kimi dilek tutuyor. Vali ne buyuracağını soruyor.`, [
    [_t("Müneccimler ölçsün, halka anlatsın"), "u4 r1", _t("Anlattılar. Korkanlar azaldı, dilek tutanlar azalmadı."), 3], [_t("Damlarda bir gece şenlik yapılsın"), "r5 p1", _t("Bütün şehir damdaydı. Işık o gece en parlak hâlindeydi, sonra gitti."), 4]]],
  n => ["sehir", "deve", _t`${n}: yolunu şaşıran kervan`, _t`Başka bir şehre giden kervan yanlışlıkla ${n} kapısına varmış. Yükü tuz. Şehirde de tam tuz bitmişti.`, [
    [_t("Şehir satın alsın, kervan boş dönmesin"), "e4 r3", _t("Kervan kuru üzümle döndü. Rehber hâlâ yanlış yaptığını kabul etmiyor.")], [_t("Asıl sahibine yolla; o da bekliyor"), "e2 p2", _t("Tuz on gün geç vardı. Bekleyen şehir, bekletmeyen adını yazmış kapısına: seninkini.")]]],
  n => ["sehir", "kitap", _t`${n}: kilitli kütüphane`, _t`${n} kütüphanesinin anahtarı kaybolmuş. Kapı güzel, kırmaya kimse kıyamıyor. Talebeler anahtar deliğinden sayfa okuyormuş.`, [
    [_t("En iyi çilingiri yolla"), "u5", _t("İki dakikada açtı. Anahtar içerideydi; son çıkan talebeymiş, o da içerideydi, okuyordu."), 3], [_t("Kapıyı sök, bir daha kapanmasın"), "u4 r2", _t("Kapı şimdi okuma masası. Üstünde anahtar deliği duruyor.")]]],
  n => ["liman", "kurek", _t`${n}: iki kaptan`, _t`${n} yolundaki iki kaptan aynı limana aynı rüzgârla girmiş; kancalar birbirine takılmış. İkisi de "önce ben," diyor.`, [
    [_t("Daha ağır yüklü olan önce"), "e3 n1", _t("İkisi de yükünü abartınca gümrük ikisinden de abarttığı kadar aldı.")], [_t("Yükleri birlikte indirsinler"), "e4", _t("Akşama aynı masadaydılar. Kancalar hâlâ takılıydı; kimse acele etmedi.")]]],
  n => ["divan", "rulo", _t`${n}: eski bir borç`, _t`${n} ihtiyarları bir senet getirdi: elli yıl önce bir padişah şehirden ödünç buğday almış. Faizini değil, özrünü istiyorlar.`, [
    [_t("Özür dile, buğdayı da öde"), "r6 p2", _t("Özrü çarşıda okudular, buğdayı ektiler. Hangisi önce büyüdü, bilinmiyor."), 6], [_t("Senedi yenile, bir elli yıl daha"), "r-1 p1", _t("Güldüler. İhtiyarlardan biri, \"O zaman yine gelirim,\" dedi. Doksan yaşındaydı.")]]],
  n => ["sehir", "ekmek", _t`${n}: sessiz hasat`, _t`${n} ovasında bu yıl ekin güzel, ama biçecek el yok; gençler orduda. Vali "asker mi istersiniz, ekmek mi?" diye soruyor.`, [
    [_t("Askeri hasat boyunca evine yolla"), "r6 m-2", _t("Döndüklerinde yanıktılar ve yanlarında ekmek getirdiler. Kışla bir hafta güzel koktu.")], [_t("Şehirden gündelikçi yolla"), "r4 e1", _t("Şehirliler orağı ters tuttu. İki hafta sonra düz tutuyorlardı, üçü orada kaldı."), 7]]],
];

const KISI_H = [...KISI, ...KISI2], DERT_H = [...DERT, ...DERT2], SON_H = [...SON, ...SON2], VEZIR_H = [...VEZIR, ...VEZIR2], VILAYET_H = [...VILAYET, ...VILAYET2];
const LIMANLI = VILAYET_H.map(f => f("")[0] === "liman");   // denizle ilgili iş yalnız limanı olan şehirden gelir
const SEHIR = g => Object.keys(PROV).filter(p => g.owner[p] === "osm" && p !== "istanbul");
const kur = (g, D, who, x, L) => ({ bg: D[0], who, nes: D[1], t: D[2], x, tam: 1, donus: 1, kapi: 1, ch: L.map((c, i) => sec(g, c, i)) });
// Sıradaki yeni sahne: çoğu kapıdan, arada divandan, arada eyaletten
export function kapidan(g) {
  const z = Math.random();
  if (z < 0.2) {
    const L = alivePashas(g).filter(id => !g.court.p[id].sultan && !armyOfPasha(g, id)).sort(() => Math.random() - 0.5);
    if (L.length > 1) { const D = VEZIR_H[sira(g, "kvz", VEZIR_H.length, VEZIR.length)](PASHAS[L[0]].short, PASHAS[L[1]].short); return kur(g, D, [L[0], L[1]], D[3], D[4]); }
  }
  if (z < 0.42) {
    const i = sira(g, "kvl", VILAYET_H.length, VILAYET.length), L = SEHIR(g).filter(p => !LIMANLI[i] || PROV[p].ports.length); if (L.length) { const D = VILAYET_H[i](PROV[L[Math.floor(Math.random() * L.length)]].name.replace(/ ?\(.*\)/, "")); return kur(g, D, ["kulak"], D[3], D[4]); }
  }
  const K = KISI_H[sira(g, "kks", KISI_H.length, KISI.length)], D = DERT_H[sira(g, "kdr", DERT_H.length, DERT.length)], s = SON_H[sira(g, "ksn", SON_H.length, SON.length)];
  return kur(g, D, [K[0]], K[1] + "\n\n" + D[3] + "\n\n" + s, [...D[4], K[2]]);
}
