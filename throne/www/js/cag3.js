// Yeni devrin sahneleri (2.67): 1660'tan sonra, saltanatın ikinci yüzyılı. Her biri bir kez gelir.
//  TEK = [en erken yıl, en geç yıl (0: sınırsız), yer, kişiler, nesne, başlık, anlatı, seçenekler]
//  ZINCIR = { ad: [başlama yılı, [bölüm…]] }: birkaç yıla yayılan hikâyeler; bölüm = [yer, kişiler, nesne, başlık, anlatı | [bir önceki seçime göre anlatılar], seçenekler]
//  Seçenek biçimi donus.js sec ile aynıdır. Kayıt: g.court.c3 = { s: { görülen: 1 }, a: { ad: [sıradaki bölüm, ay, son seçim] } }. tazelik.js çağırır.
import { _t } from "./i18n.js";
import { sec } from "./donus.js";
import { WHO_NAME, EXTRA_LOOKS } from "./court.js";

const kisi = (id, ad, o) => { WHO_NAME[id] = ad; EXTRA_LOOKS[id] = { full: true, age: 40, skin: "#d8ab88", trim: "#c9a24a", inner: "#ece2cc", hat: "sarik", mustache: true, ...o }; };
kisi("cbasma", _t("Basmacı usta"), { age: 52, skin: "#e4bd9c", robe: "#2f3f52", trim: "#c8b078", beard: "#8a7a68", beardLen: 0.35 });
kisi("cdavud", _t("Tulumba ustası"), { age: 44, skin: "#ecc8ac", robe: "#6a3a22", trim: "#d8b060", hat: "takke", cap: "#c89a3a", beard: "#a8763e", beardLen: 0.2 });
kisi("casici", _t("Aşıcı kadın"), { age: 68, woman: true, mustache: false, hair: "#d8d0c4", robe: "#4a5a3a", inner: "#e8dcc4", hat: "yasmak", cap: "#efe8d8", veil: true });
kisi("cleydi", _t("Elçinin karısı"), { age: 28, woman: true, mustache: false, skin: "#f0d2bc", hair: "#3a2418", robe: "#3a5a7a", trim: "#d8c890", inner: "#f2ece0", hat: "yasmak", cap: "#f4eee2", veil: true });
kisi("celci", _t("Paris elçisi"), { age: 50, skin: "#d8a880", robe: "#6a1f2b", trim: "#e0c070", beard: "#5a4a3a", beardLen: 0.55 });
kisi("ctellak", _t("Tellak"), { age: 36, skin: "#c48a62", robe: "#a83a2a", trim: "#e8dcc4", hat: "takke", cap: "#e8dcc4", beard: "#1c120c", beardLen: 0.08 });
kisi("cahidi", _t("İhtiyar şehzade"), { age: 63, robe: "#5a4a6a", trim: "#d8c080", beard: "#dcd6ca", beardLen: 0.6 });
kisi("ccocuk", _t("Çocuk"), { age: 9, mustache: false, skin: "#d8a680", robe: "#3f6a7a", trim: "#d8b45a", hat: "takke", cap: "#c86a3a" });
kisi("ccirak", _t("Küçük çırak"), { age: 10, mustache: false, skin: "#e0b48e", robe: "#4a5a42", trim: "#a8a07a", hat: "takke", cap: "#e8dcc4" });
kisi("ckiz", _t("Masalcı kız"), { age: 14, woman: true, mustache: false, skin: "#e4bd9c", hair: "#3a2418", robe: "#a8453a", inner: "#f2ead8", hat: "yasmak", cap: "#f6efe0", veil: true });
kisi("ctalebe", _t("Talebe"), { age: 17, mustache: false, skin: "#d9a57c", robe: "#5a6a4a", trim: "#b8a878", hat: "takke", cap: "#f0e8d6" });
kisi("cnakkas", _t("Nakkaş"), { age: 47, skin: "#dcae8c", robe: "#7a2a4a", hat: "takke", cap: "#d8c49a", beard: "#6a5a4a", beardLen: 0.3 });
kisi("ckahve", _t("Kahveci"), { age: 55, skin: "#b87a50", robe: "#5a3a22", trim: "#d8b060", hat: "takke", cap: "#efe6d0", beard: "#8a7a68", beardLen: 0.25 });
kisi("cvaiz", _t("Vaiz"), { age: 50, skin: "#cf9d78", robe: "#3a3a34", trim: "#8a8a72", beard: "#2a2018", beardLen: 0.75 });
kisi("cdervis", _t("Derviş"), { age: 44, skin: "#cf9d78", robe: "#e4dcc8", trim: "#a89a78", hat: "kulah", cap: "#b89a6a", beard: "#5a4a3a", beardLen: 0.5 });
kisi("chaham", _t("Haham"), { age: 40, skin: "#dcb08c", robe: "#2a3a5a", trim: "#b8a888", hat: "takke", cap: "#22222c", beard: "#3a2414", beardLen: 0.7 });
kisi("cbeste", _t("Bestekâr"), { age: 58, robe: "#3a5a5a", trim: "#d8c080", beard: "#b8b0a2", beardLen: 0.45 });
kisi("clagim", _t("Lağımcı"), { age: 34, skin: "#b87a50", robe: "#6a5a42", trim: "#8a7a5a", hat: "takke", cap: "#9a8a6a", beard: "#2a1a10", beardLen: 0.15 });
kisi("cbonolu", _t("Humbaracı paşa"), { age: 57, skin: "#ecc8ac", robe: "#7a1f2b", trim: "#e0c070", hat: "kavuk", beard: "#d8d0c0", beardLen: 0.4 });
kisi("ckenet", _t("Kenetçi usta"), { age: 70, skin: "#d2a07a", robe: "#4a5a6a", trim: "#c8a060", hat: "takke", cap: "#e8e0cc", beard: "#e4dfd4", beardLen: 0.4 });
kisi("csarraf", _t("Sarraf"), { age: 49, robe: "#2f4a3a", trim: "#e0c070", beard: "#3a3028", beardLen: 0.3 });
kisi("cdavul", _t("Davulcu"), { age: 52, skin: "#b87a50", robe: "#a8322a", trim: "#e0c070", hat: "kavuk", beard: "#6a5a4a", beardLen: 0.12 });
kisi("cunut", _t("Boş dükkânın sahibi"), { age: 61, robe: "#5a5a6a", trim: "#b8b0a0", hat: "takke", cap: "#d8d0b8", beard: "#cfc8ba", beardLen: 0.45 });
kisi("cgcerrah", _t("Genç cerrah"), { age: 27, skin: "#d8a47c", robe: "#3a5a4a", trim: "#c8b078", hat: "takke", cap: "#efe8d8", beard: "#2a1a10", beardLen: 0.08 });
kisi("cgelin", _t("Gelin"), { age: 22, woman: true, mustache: false, skin: "#ecc8ac", hair: "#5a3a22", robe: "#b8322c", trim: "#e8c46a", inner: "#f6efe0", hat: "yasmak", cap: "#e8b8a8", veil: true });
kisi("cdamat", _t("Damat"), { age: 25, skin: "#cf9468", robe: "#2a5a7a", trim: "#e0c070", hat: "kulah", cap: "#b8302c", beard: "#1c120c", beardLen: 0.06 });
kisi("ckral", _t("Misafir kral"), { age: 28, mustache: false, skin: "#f0d2bc", robe: "#24406e", trim: "#e8c46a", inner: "#e8dcc4", hat: "migfer", hair: "#c8a468" });
kisi("cinici", _t("İznikli usta"), { age: 64, skin: "#d2a07a", robe: "#2f5a7a", trim: "#c8463a", hat: "takke", cap: "#f0ece0", beard: "#dcd6ca", beardLen: 0.45 });
kisi("cmahkum", _t("Mahkûm"), { age: 41, skin: "#cfa283", robe: "#6a665e", trim: "#8a867c", hat: "takke", cap: "#a8a08c", beard: "#5a4c40", beardLen: 0.6 });
kisi("ckoylu", _t("Köylü"), { age: 42, skin: "#b87a50", robe: "#7a6238", trim: "#a89058", hat: "takke", cap: "#e0d4b8", beard: "#3a2a1c", beardLen: 0.3 });
kisi("cdul", _t("Dokumacı kadın"), { age: 45, woman: true, mustache: false, hair: "#3a2418", robe: "#7a4a2a", inner: "#e8dcc4", hat: "yasmak", cap: "#f2ece0", veil: true });

const ZINCIR = {
  matbaa: [1724, [
    ["divan", ["cbasma"], "kitap", _t("Kurşun harfler"), _t("Macar asıllı bir kâtip huzuruna küçük bir kutu getirdi. İçinde kurşundan dökülmüş harfler var. \"Bir kitabı bin kere yazdırmayız artık, hünkârım. Bir kere dizer, bin kere basarız.\""), [
      [_t("Bir sayfa bas, görelim"), "u2 p2", _t("Kâğıt daha ıslaktı. Vezirler sırayla dokundu; akşam herkesin parmağı siyahtı.")],
      [_t("Önce hattatlarla konuş"), "u3 e1", _t("Hattatlar üç gün dinledi, dördüncü gün tek soru sordular: \"Bizim ekmeğimizi kim dizecek?\"")]]],
    ["divan", ["yhattat", "kmuderris"], "divit", _t("Divitlerin cenazesi"), [_t("Basılan sayfa çarşıda elden ele dolaştı. Hattatlar bir tabuta kamışlarını ve divitlerini koyup sessizce sarayın önüne yürüdü."), _t("Hattatların sorusu şehirde yayıldı. Bugün bir tabuta kamışlarını koyup sarayın önüne geldiler; kimse bağırmıyor.")], [
      [_t("Mushaf ve hadis elle yazılsın, sözlükler basılsın"), "u6 e3 n2", _t("Tabutu açtılar, kamışlarını geri aldılar. İçlerinden biri matbaaya düzeltmen yazıldı.")],
      [_t("Matbaa kurulsun, herkes işine baksın"), "e4 u-4 p2", _t("Tabut bir hafta kapının önünde kaldı. Bir gece biri içine bir kurşun harf bırakmış.")]]],
    ["sehir", ["cbasma", "yhattat"], "kitap", _t("İlk bin kitap"), _t("İki yıllık emek bitti: iki ciltlik bir sözlük, bin nüsha. İlk cilt önünde. Son sayfaya usta kendi adını değil, bütün dizgicilerin adını dizmiş."), [
      [_t("Her medreseye bir tane yolla"), "u7", _t("Uzak bir kasabadan mektup geldi: \"Kitabı aldık. Üç köy arasında nöbetleşe okuyoruz.\""), 8],
      [_t("Çarşıda satılsın, fiyatını sen koy"), "e5 r2", _t("Ucuz tuttun. Yarısı bir ayda gitti; öteki yarısını sahaflar yavaş yavaş, okuya okuya sattı.")]]],
    ["gece", ["cbasma"], "harita", _t("Ters duran harita"), _t("Usta bu kez bir harita bastı. Ama kalıbı ters kazımışlar: Karadeniz aşağıda, Mısır yukarıda. Beş yüz tane var. Usta mahvolmuş hâlde."), [
      [_t("Ters asarız, düz okuruz"), "p4 u2", _t("Haritayı divanda baş aşağı astın. Vezirlerden biri ilk kez Mısır'ı bu kadar yakın gördüğünü söyledi.")],
      [_t("Kâğıtları kitap kabı yapsın"), "e3 g1", _t("O yılın bütün ciltlerinin içinden küçük, ters bir dünya çıkıyor. Sahaflar onları arıyor.")]]],
    ["divan", ["ccirak", "cbasma"], "kitap", _t("Okumayı kitaptan öğrenen çocuk"), _t("Usta artık ihtiyar. Yanında bir çırak var, on yaşında: harfleri kalemle değil, kurşunları dizerek öğrenmiş. Yazıyı sağdan değil, ters okuyor."), [
      [_t("Ona bir cümle dizdir"), "u4 r3", _t("Uzun uzun dizdi, bastı: \"Ustam ölürse makine durmasın.\" Usta gözlüğünü sildi.")],
      [_t("Matbaaya bir mektep ekle"), "u7 n2", _t("Beş çocukla başladı. Hepsinin parmağı siyah, hepsinin yazısı düzgün."), 9]]]]],
  tulumba: [1718, [
    ["sehir", ["cdavud"], "kova", _t("Ateşe su atan makine"), _t("Din değiştirip Davud adını almış bir Fransız, iki tekerlekli bir sandık getirdi. İki kişi kolu indirip kaldırınca su bir minare boyu fışkırıyor. Meydandaki herkes ıslandı."), [
      [_t("Islanan ilk sen ol"), "p4 r4", _t("Kavuğundan su damlarken güldün. Şehir bir ay o günü anlattı.")],
      [_t("Bir yangında dene, sonra konuşalım"), "n2 e2", _t("Üç gün sonra Tophane'de bir dükkân tutuştu. Yanındaki dükkân kurtuldu.")]]],
    ["divan", ["yeniceri", "dgenc"], "kova", _t("Ocak kimin olacak?"), _t("Tulumbaya koşacak adam lazım. Yeniçeriler \"Ateş bizim işimiz,\" diyor; mahalle delikanlıları kapıda, çoktan soyunmuş bekliyor."), [
      [_t("Ocağa bağla, delikanlıları da al"), "a4 r3 d2", _t("İlk yangında yan yana koştular. Dönüşte kimin önde olduğunu tartıştılar, yine yan yana.")],
      [_t("Her mahalleye bir tulumba"), "r6 a-2", _t("Mahalleler tulumbalarını boyadı, ad koydu. Artık yangına değil, birbirleriyle yarışa koşuyorlar."), 9]]],
    ["gece", ["dgenc"], "yaneve", _t("İki tulumba, bir ev"), [_t("Bir ev yanıyor, iki takım aynı anda vardı. Reisler hortumun başında birbirine bakıyor: \"Önce biz geldik.\" Evin sahibi ikisinin arasında."), _t("Bir ev yanıyor, iki mahallenin tulumbası aynı anda vardı. Reisler kavgaya tutuştu. Evin sahibi ikisinin arasında duruyor.")], [
      [_t("Biri evi, öteki komşuyu söndürsün"), "r5 n2", _t("Ev yarı yandı, sokak kurtuldu. Ertesi gün iki takım evi birlikte onardı.")],
      [_t("Hortumu kendin tut"), "p6 r4", _t("Reisler sustu, kola asıldı. Sabaha ellerin su toplamıştı, onlarınki de."), ["cesaret", "p-1 r2", _t("Hortum elinden kaçtı, bütün takımı ıslattı. Ev yine de söndü; gülmekten kimse kavga edemedi.")]]]],
    ["sehir", ["kihtiyar"], "kova", _t("Yangınsız yıl"), _t("Bekçiler defteri getirdi: bu yıl İstanbul'da büyük yangın çıkmamış. İlk kez. Koşucular sıkılmış; meydanda boş tulumbayla koşup duruyorlar."), [
      [_t("Bir koşu günü ilan et"), "r6 e2", _t("Yirmi takım koştu. Kazananın ödülü bir kova suydu, bütün takım birlikte içti."), 4],
      [_t("Boş günlerde çeşmeleri temizlesinler"), "r4 n3", _t("Kırk çeşme aktı. Bir çeşmenin dibinden yüz yıllık bir bakır tas çıktı, takım onu kupa yaptı.")]]]]],
  asi: [1701, [
    ["harem", ["casici", "kizlaragasi"], "ilac", _t("Ceviz kabuğundaki ilaç"), _t("Edirne'den ihtiyar bir kadın geldi. Ceviz kabuğunda çiçek hastalığından alınmış bir damla taşıyor. \"Koluna çizik atarım, üç gün yatar, bir ömür korkmaz,\" diyor."), [
      [_t("Köyünde kaç kişiye yaptığını sor"), "u2 s2", _t("\"Saymadım,\" dedi. \"Gömdüklerimi saydım: hiç.\"")],
      [_t("Hekimler de görsün"), "u4", _t("Hekimbaşı kabuğu üç gün inceledi. \"Kitapta yok,\" dedi, sonra ekledi: \"Kitapta olmayan çok şey var.\"")]]],
    ["harem", ["valide", "casici"], "besik", _t("Şehzadeye sıra geldi"), _t("Şehirde çiçek var. İhtiyar kadın kapıda, kabuğu elinde. Valide önünde duruyor: \"Hasta olmayan çocuğa hastalık verilmez.\""), [
      [_t("Önce benim koluma"), "p6 s5", _t("Üç gün ateşin çıktı, dördüncü gün kalktın. Valide kolunu sıvadı, torununu kucağına aldı."), ["cesaret", "s3 p1", _t("Ateş bir hafta sürdü, ama indi. Valide başında bekledi; sonunda \"Peki,\" dedi.")]],
      [_t("Bekleyelim, bu yıl kimse yaptırmasın"), "s1 u-2", _t("Şehzade hastalığı ağır geçirdi, yüzünde yedi iz kaldı. İhtiyar kadın her izi öptü.")]]],
    ["harem", ["cleydi"], "mektup", _t("Elçinin karısı"), _t("İngiliz elçisinin karısı harem hamamına misafir oldu. Kendi yüzünde çiçek izleri var. Kadınların kollarındaki küçük çizikleri görmüş; oğluna da yaptırmak istiyor."), [
      [_t("İhtiyar kadını ona yolla"), "I6 s3", _t("Çocuk bir haftada koşuyordu. Annesi o gece memleketine uzun bir mektup yazdı.")],
      [_t("Usulünü yaz, sefirle yollayalım"), "I4 u4", _t("Londra'dan cevap geldi: hekimler gülmüş. Altına küçük bir not düşmüşler: \"Yine de tekrar anlatın.\"")]]],
    ["sehir", ["casici", "ccocuk"], "ilac", _t("Ceviz mevsimi"), _t("Güz geldi. Mahallelerde kadınlar çocukları toplayıp \"çiçek günü\" yapıyor: çizik, ardından helva. Ama bazı sokaklar kapısını kapatmış."), [
      [_t("Helvayı saray yollasın"), "r7 u2", _t("Kapalı kapılar helva kokusuna dayanamadı. O kış mezarlıkta küçük mezar kazılmadı."), 6],
      [_t("İmamlar kendi çocuklarından başlasın"), "u5 r4", _t("Cuma günü üç imam, kolları sarılı çocuklarıyla ön safta durdu. Pazartesi sokaklar açıldı.")]]]]],
  paris: [1718, [
    ["divan", ["celci", "kmuderris"], "gemi", _t("Paris'e giden elçi"), _t("Fransa'ya bir elçi yollanacak. Ona bir soru vermen lazım; dönüşte onun cevabını getirecek. Kâtip kalemi eline aldı."), [
      [_t("\"Neyi bizden iyi yapıyorlar?\""), "u4 p2", _t("Elçi soruyu kuşağının içine diktirdi. \"Unutursam belim ağrısın,\" dedi.")],
      [_t("\"Bizi nasıl görüyorlar?\""), "p3", _t("Elçi gülümsedi: \"Bunu öğrenmek için kendimi göstermem gerekecek.\" Yanına en güzel kaftanlarını aldı.")]]],
    ["divan", ["kulak"], "mektup", _t("Kapıda bekleyen Fransızlar"), _t("Elçiden ilk mektup: \"Burada herkes beni yemek yerken seyretmek istiyor. Dün iftarda odama kırk kadın geldi, sofranın etrafında oturup baktılar. Ne yapayım?\""), [
      [_t("Bir tabak da onlara koy"), "p4 e2", _t("Kırk tabak pilav yolladı mutfağa. Ertesi akşam altmış kişi geldi.")],
      [_t("Sen de onları seyret, yaz"), "u4 p1", _t("On sayfa geldi. En çok şemsiyeleri anlatmış; yağmurda yürüyen küçük kubbeler.")]]],
    ["divan", ["celci"], "rulo", _t("Bahçelerin haritası"), [_t("Elçi döndü. Kuşağını söktü, soruyu çıkardı, altına cevabını yazmış: \"Suyu.\" Yanında kanalların, havuzların, düz ağaç yollarının çizimleri var."), _t("Elçi döndü. Cevabı bir cümle: \"Bizi merak ediyorlar, ama kitaptan.\" Yanında onların kanallarının ve bahçelerinin çizimlerini getirdi.")], [
      [_t("Kâğıthane'ye bizim usulde bir kanal"), "p5 r3 u-2", _t("Altmış günde bitti. Dere düzeldi, ama kurbağalar yine kendi yerinde ötüyor."), 14],
      [_t("Çizimleri mimarlara ver, ne alacaklarını onlar bilsin"), "u4 e2", _t("Mimarlar çizimleri üst üste koydu, yarısını sildi, kalanına bir çeşme ekledi. Güzel oldu.")]]],
    ["sehir", ["yseyyah", "celci"], "kitap", _t("Elçinin kitabı"), _t("Elçinin yazdıkları kitap oldu; kahvehanelerde yüksek sesle okunuyor. Dinleyenler ikiye bölünmüş: yarısı gitmek istiyor, yarısı inanmıyor."), [
      [_t("Gitmek isteyen üç genci yolla"), "u6 r2", _t("İkisi döndü, biri orada ekmek fırını açmış. Tabelasında hilal varmış."), 8],
      [_t("Elçi inanmayanlara kendi anlatsın"), "r4 p2", _t("Kahvede sabaha kadar oturdu. İnanmayanların en yaşlısı sonunda sordu: \"Peki o köprüde balık tutuluyor mu?\"")]]]]],
  saat: [1690, [
    ["liman", ["ysaatci"], "saat", _t("Denizde şaşmayan saat"), _t("Galata'da bir saatçi yemin etmiş: gemide bile şaşmayan bir saat yapacak. İlkini limanda denedi; dalga sandalı salladı, saat ezanla kavga etti."), [
      [_t("Bir gemi ver, denesin"), "m4 u2", _t("Üç hafta sonra yeşil bir yüzle döndü. Saat on dakika şaşmış, o on beş gün kusmuş."), 5],
      [_t("Karada ne işe yarar, onu bul"), "e4 u2", _t("Bir ay sonra posta tatarlarına taktı. Artık kimin yolda uyuduğu biliniyor.")]]],
    ["divan", ["ysaatci", "ymuvakkit"], "saat", _t("Vakit ustasıyla saatçi"), _t("Vakit ustası usturlabıyla, saatçi saatiyle geldi. Yarın güneş tutulacakmış; ikisi başka dakika söylüyor. Aralarında on iki adım mesafe var, konuşmuyorlar."), [
      [_t("İkisi aynı damda beklesin"), "u5", _t("Güneş ikisinin tam ortasında tutuldu. Karanlıkta el sıkıştıkları görülmüş.")],
      [_t("Tahminini halka ilan et"), "p4 u3", _t("Senin söylediğin dakika tuttu. Vakit ustası şaşırdı, saatçi hesabını istedi. Sadece uğurlu rakamındı."), ["zeka", "p-2 r2", _t("Halk erken toplandı, uzun bekledi. Simitçiler o günü hâlâ hayırla anıyor.")]]]],
    ["gece", ["ysaatci"], "saat", _t("Saatçinin son çarkı"), _t("Saatçi hasta, eli titriyor. Kırk yıldır yaptığı saat bitmedi, tek çark eksik. O çarkı yalnız çırağı takabilir; ama çırağı yıllar önce küsüp gitmiş."), [
      [_t("Çırağı buldur"), "r4 u3", _t("Çırak geldi, hiçbir şey demedi, çarkı cebinden çıkardı. Yıllar önce kesmiş, yanında taşıyormuş.")],
      [_t("Saati çırağın dükkânına yolla"), "e3 u2", _t("Üç gün sonra saat geri geldi, işliyordu. İçinde bir kâğıt: \"Usta, dört dakika geri.\" Usta güldü, düzeltmedi.")]]]]],
  defne: [1665, [
    ["sehir", ["yseyyah"], "harita", _t("Rüyasında yol isteyen adam"), _t("Kırk yıldır dolaşan bir gezgin saraya uğradı. Gençken rüyasında \"şefaat\" diyecekken dili sürçmüş, \"seyahat\" demiş. On cilt yazmış, hepsi heybesinde."), [
      [_t("Bir cildi aç, rastgele oku"), "u4 p2", _t("Açılan sayfada bir köyün yoğurdu dört sayfa anlatılıyordu. Vezirler acıktı.")],
      [_t("Bir sonraki yolunu sen seç"), "u3 r2", _t("Haritada parmağını koydun: Nil'in başı. Gezgin ayağa kalktı, çorbasını bile bitirmedi.")]]],
    ["divan", ["kulak"], "mektup", _t("Gezginden haber"), _t("Bir kervan gezginden bir mektup getirdi. Donan bir kedinin Erzurum'da damdan dama atlarken havada kaldığını yazmış. \"Bahar gelince yere düştü,\" diyor. Kâtip yazsın mı?"), [
      [_t("Kelimesi kelimesine yazılsın"), "u3 r3", _t("Kâtip yazdı, altına küçük bir kedi çizdi. Defterin en çok açılan sayfası o.")],
      [_t("Erzurum valisine sor"), "n2 u2", _t("Vali ciddi bir cevap yolladı: \"Kediyi görmedim, ama o kışı gördüm. Olabilir.\"")]]],
    ["sehir", ["yseyyah", "nsahaf"], "kitap", _t("On ciltlik miras"), _t("Gezgin Mısır'da ölmüş. Heybesi geldi: on cilt, yarım bir ekmek, bir çift eskimiş çarık. Son cildin son sayfasında yalnız bir kelime var: \"Sonra…\""), [
      [_t("Ciltleri çoğalt, dağıt"), "u6 r2", _t("Kopya çıkaran on kâtip işe başlayalı üç ay oldu. İkisi istifa edip yola çıktı."), 7],
      [_t("Son sayfayı boş bırakın, isteyen yazsın"), "u4 r4", _t("Kütüphanede o sayfanın önünde sıra var. Herkes kendi gördüğü bir yeri ekliyor.")]]]]],
};

const TEK = [
  [1660, 0, "sehir", ["ckahve"], "tas", _t("Kahvenin kırk yılı"), _t("Bir kahveci, tekkeden kalma eski bir borç defteri buldu: bir fincan kahvenin kırk yıl hatırı varmış, hesabı tutulmuş. Kırkıncı yıl bugün doluyor. Borçlu, senin büyükbaban."), [
    [_t("Borcu bir kahveyle öde"), "r4 p3", _t("Kahveyi kendi elinle verdin. Kahveci defteri kapattı, sonra yeni bir sayfa açtı: \"Kırk yıl daha.\"")],
    [_t("Kahveciyi sofraya çağır"), "e3 p2", _t("Sofrada kimse hatırdan söz etmedi. Giderken fincanını bıraktı; \"Gelip almam gerekir,\" dedi.")]]],
  [1660, 1710, "divan", ["cvaiz", "cdervis"], "tas", _t("Kaşığın günahı"), _t("Şehirde bir vaiz grubu türedi: kaşık, elek, minarede ilahi, hepsi sonradan çıkma, hepsi yasak olsun diyorlar. Karşılarında dervişler var. İki taraf sopalarla meydanda."), [
    [_t("Vaizi sofraya çağır, çorba ikram et"), "u4 r3", _t("Vaiz çorbaya baktı, kaşığa baktı. Uzun bir sessizlikten sonra tası eline aldı. Meydan güldü, sopalar indi.")],
    [_t("İki tarafın da sopalarını topla"), "n3 d2", _t("Sopalar odunluğa gitti. O kış iki dergâh, bir de medrese aynı odunla ısındı.")]]],
  [1666, 1676, "divan", ["chaham"], "mektup", _t("İzmir'in mesihi"), _t("İzmir'de bir haham kendini mesih ilan etmiş. Yarım Avrupa'dan insanlar evini satıp yola çıkmış. Adam şimdi huzurunda, sesi çok güzel, gözleri korku dolu."), [
    [_t("Ona ne istediğini sor"), "p3 u2", _t("\"Uyumak,\" dedi. Sarayda ona sessiz bir iş verildi. Yola çıkanların çoğu İzmir'de kaldı, liman büyüdü.")],
    [_t("Mucizesini göstersin"), "p4 n2", _t("Uzun bir an geçti. Sonra başını eğdi, sana bir şarkı söyledi. Mucize sayılmadı, ama kimse unutmadı."), ["siyasi", "p-2 n-2", _t("Kalabalık dışarıda bekledi, söylenti büyüdü. Bir hafta kimse dükkân açmadı.")]]]],
  [1660, 1700, "sefer", ["clagim"], "kus", _t("Lağımcının kanaryası"), _t("Kale altında tünel kazan lağımcılar yanlarına bir kuş alıyormuş: hava bozulunca kuş susuyor. Bugün kuş sustu. Lağımcılar çıktı, kuş içeride kaldı."), [
    [_t("Kuşu çıkarana kese ver"), "a4 g-2", _t("En genci girdi, avucunda kuşla çıktı. Kuş bir saat sonra öttü. O tünele Kanarya Lağımı dediler.")],
    [_t("Tüneli havalandırın, sonra girin"), "a5 n2", _t("Körük kuruldu, hava temizlendi. Kuş kendi uçarak çıktı, ötüyordu.")]]],
  [1660, 0, "liman", ["reis"], "gemi", _t("Yelkenin yeni devri"), _t("Tersane ikiye bölünmüş: ihtiyarlar kürekli kadırga istiyor, gençler üç direkli, küreksiz kalyon. \"Rüzgâr esmezse?\" diyor biri. \"Kürekçi ölürse?\" diyor öteki."), [
    [_t("Kalyonu dene, kadırgayı sakla"), "m6 n1", _t("Kalyon ilk fırtınada kadırgaların çevresinde döndü. İhtiyar reis gizlice dümenine dokundu."), 12],
    [_t("Yarıştırın, deniz karar versin"), "m4 p3", _t("Rüzgâr esti, sonra durdu, sonra yine esti. İkisi de kazandı, ikisi de kaybetti. Tersane bir ay barışıktı.")]]],
  [1673, 1700, "sehir", ["cbeste"], "ney", _t("Bestecinin armudu"), _t("Sarayın büyük bestecisi izin istiyor: bahçeyle uğraşacakmış. Bir armut yetiştirmiş, adını kendi koymuş. Son bestesi yarım duruyor."), [
    [_t("Armudu tat, besteyi bekle"), "u4 s3", _t("Armut çok güzeldi. Beste baharda geldi; içinde rüzgârda sallanan bir dal vardı.")],
    [_t("Ona saray bahçesinden bir köşe ver"), "u3 s4", _t("Artık iki işi aynı yerde görüyor. Bahçıvanlar kürek vururken makama dikkat ediyor.")]]],
  [1660, 0, "sehir", ["cinici"], "cini", _t("İznik'in son fırını"), _t("İznik'te bir usta kaldı. Eski kırmızıyı yalnız o biliyor, kimseye söylemiyor: \"Sırrı saklayan babam değil, ateşti.\" Fırını bu kış sönecek."), [
    [_t("Tekfur Sarayı'nda ona bir fırın kur"), "e5 u3", _t("İlk kırmızı kahverengi çıktı, ikincisi turuncu. Yedincisinde usta oturdu, uzun uzun baktı: tamam."), 11],
    [_t("Son fırınını saray satın alsın"), "s4 e2", _t("Kırk çini geldi. Hiçbiri birbirine benzemiyor; hepsi aynı elden çıkmış belli.")]]],
  [1680, 1684, "gece", ["ymuneccim", "kihtiyar"], "usturlap", _t("Kuyruğu uzun misafir"), _t("Gökte öyle uzun bir kuyruklu yıldız var ki iki dama birden değiyor. Şehir damlarda uyuyor. Müneccimbaşı sana iki ferman taslağı getirdi: biri \"müjde\", biri \"tedbir\"."), [
    [_t("İkisini de yırt, \"yıldız\" yazdır"), "u5 p3", _t("Tellal tek kelime okudu, meydanda uzun bir sessizlik oldu. Sonra herkes gerçekten yukarı baktı.")],
    [_t("Boyunu ölçtür, deftere geçsin"), "u6", _t("Yetmiş dereceymiş. Deftere bir not düştüler: \"Kediler ilgilenmedi.\"")]]],
  [1660, 0, "divan", ["ktuccar", "yesnaf"], "sikke", _t("Felemenk aslanı"), _t("Çarşıda herkes üstünde aslan olan bir Felemenk parası istiyor. Köylü aslanı köpeğe benzetmiş, adını \"köpekli\" koymuş. Senin akçen kesede bekliyor."), [
    [_t("Daha iyi bir gümüş kuruş bas"), "e6 p3", _t("Kuruş ağır ve dürüst çıktı. Köpekliler yavaş yavaş kendi memleketine döndü."), 14],
    [_t("Köpekli de geçsin, tartıyla"), "e4 y-2", _t("Her tezgâha küçük bir terazi kondu. En çok terazici kazandı.")]]],
  [1660, 0, "harem", ["cahidi", "kizlaragasi"], "satranc", _t("Kafesteki şehzade"), _t("Yıllardır kapalı dairede yaşayan yaşlı amcan oymacılık öğrenmiş. Sana abanozdan bir satranç takımı yolladı; şahın yüzü ona benziyor, vezirin yüzü sana."), [
    [_t("Git, onunla bir el oyna"), "s6 p2", _t("Seni yendi. \"Kırk yıldır tek başıma çalışıyorum,\" dedi. Ertesi hafta yine beklediğini söyledi.")],
    [_t("Dairesinin duvarına bir pencere aç"), "s5 u2", _t("Pencere bahçeye bakıyor. İlk yolladığı yeni oyma bir ağaçtı; çok uzun zamandır görmemiş gibi yapılmış.")]]],
  [1661, 1720, "sehir", ["ckoylu", "yavci"], "basak", _t("Avcı kuyusu"), _t("Edirne kırında sürek avına on bin köylü çağrılmış. Hasat tarlada kaldı. Bir köylü av yolunun ortasına oturmuş, kımıldamıyor; yanında oğlu, kucağında orak."), [
    [_t("Avı bırak, herkes hasada"), "r8 p1", _t("On bin kişi iki günde kırk köyün ekinini biçti. O gün kimse tavşan vurmadı; tavşanlar da seyretti.")],
    [_t("Avı kısa tut, gündelik öde"), "r4 g-3", _t("Akşama av bitti. Köylü kesesini saydı, oğluna bir düdük aldı.")]]],
  [1660, 0, "divan", ["ckenet", "elci"], "tas", _t("Çin'den gelen kırık"), _t("Doğudan bir sandık porselen geldi, yolda yarısı kırılmış. Yaşlı bir kenetçi kırıkları altın telle dikiyor. \"Kırığı saklamam,\" diyor, \"kırık da onun yolu.\""), [
    [_t("Dikilmiş olanları sofraya koy"), "s4 p3", _t("Elçiler sağlam tabakları değil, onları sordu. Kenetçiye altı ülkeden iş geldi.")],
    [_t("Kenetçiye üç çırak ver"), "e4", _t("Çıraklar önce kırmayı öğrendi. \"Nereden kırılacağını bilen dikebilir,\" diyor usta.")]]],
  [1683, 1700, "sehir", ["dsipahi"], "cuval", _t("Unutulan çuvallar"), _t("Batı seferinden dönen bir asker anlatıyor: ordugâhta bıraktıkları kahve çuvallarını Viyana'da biri develere yem sanmış, sonra kavurmuş. Şimdi orada kahvehane açılmış."), [
    [_t("Ona bir cezve yolla, usulünü öğrensin"), "p4 e3", _t("Cezve gitti, teşekkür geldi: içine süt koymuşlar. Kahveciler bir gün yas tuttu.")],
    [_t("Çuvalların parasını iste"), "g5 p-1", _t("Para geldi, yanında bir hilal şeklinde çörek. Sarayda onu kim yiyecek diye uzun tartışıldı.")]]],
  [1660, 0, "sefer", ["yeniceri", "kcerrah"], "top", _t("Paslı barut"), _t("Cephaneden çıkan barutun yarısı ıslak. Barutçubaşı yemin ediyor: \"Kuru teslim ettim.\" Yolda üç kere yağmur yağmış, bir kere de biri dere kıyısında uyumuş."), [
    [_t("Uyuyanı bul, kurutmayı o yapsın"), "d4 a2", _t("Üç gün güneşte barut çevirdi. Bir daha dere görünce ayakta bekledi.")],
    [_t("Fıçıları kurşunla kaplat"), "a5 n2", _t("Fıçılar ağırlaştı, barut kuru kaldı. Develer şikâyetçi."), 9]]],
  [1697, 1715, "divan", ["reis"], "cekic", _t("Çekiçle gezen çar"), _t("Moskova'dan garip bir haber: genç çar kılık değiştirip Felemenk'te marangozluk yapmış, gemi çakmış. Vezirler gülüyor. Yaşlı bir reis gülmüyor."), [
    [_t("Reise neden gülmediğini sor"), "m4 p2", _t("\"Çivi çakan adam, gemiyi batırmaz,\" dedi. O yıl tersanenin bütçesi kimseye sorulmadan geçti."), 6],
    [_t("Sen de tersaneye git, bir çivi çak"), "m3 r4 p2", _t("Çivi eğri girdi. Ustalar düzeltmedi, çevresine küçük bir çerçeve çizdiler.")]]],
  [1660, 0, "liman", ["nkayik", "dbekci"], "fener", _t("Boğaz'ın buzdan köprüsü"), _t("Karadeniz'den inen buzlar Boğaz'ı tıkadı. Üsküdar'a yürüyerek geçenler var. Bir salepçi tam ortada tezgâh açmış: iki kıtanın arasında, buzun üstünde."), [
    [_t("Ortadaki tezgâhta bir salep iç"), "r6 p4", _t("Bir ayağın Asya'da, biri Avrupa'daydı. Salepçi \"İki yakaya da selam söyleyin,\" dedi.")],
    [_t("Buz çatlamadan herkesi geri çağır"), "r3 n3", _t("Tellallar iki kıyıdan birden bağırdı. Akşam buz gürledi; üstünde yalnız salepçinin güğümü kalmıştı.")]]],
  [1703, 1740, "sehir", ["ybahcivan", "ktuccar"], "lale", _t("Bir soğanın fiyatı"), _t("Bir lale soğanı, bir evin parasına satıldı. Alan adam soğanı komşusuna emanet etti; komşusu onu soğan sanıp yemeğe doğradı. İkisi de huzurunda."), [
    [_t("Lalelere narh koy"), "e5 r4", _t("Listeyi yayımladın: en güzeli elli kuruş. Komşu o yemeğin tadını hâlâ kimseye söylemiyor.")],
    [_t("Komşu ona bir bahçe ev versin, soğanla"), "r4 p3", _t("Bahar geldi, bahçeden tek lale çıktı. O gün barıştılar, ikisi de ona bakmaya gidiyor.")]]],
  [1705, 1740, "gece", ["ybahcivan", "nkayik"], "kaplumbaga", _t("Mum taşıyanlar"), _t("Bahçede gece eğlencesi: kaplumbağaların sırtına mum dikilmiş, laleler arasında yavaş yavaş geziyorlar. Bir kaplumbağa yolundan çıkmış, dereye doğru gidiyor."), [
    [_t("Peşinden yürü"), "p3 s4", _t("Uzun bir yürüyüştü. Dere kıyısında mumunu suya eğdi, söndürdü ve durdu. Sen de durdun.")],
    [_t("Mumları indirt, kaplumbağalar dinlensin"), "r3 p2", _t("Bahçe karardı. O zaman yıldızlar göründü; misafirler asıl eğlencenin bu olduğunu söyledi.")]]],
  [1718, 1724, "liman", ["reis", "ddeniz"], "gemi", _t("Haliç'te bir timsah"), _t("Şenliğin en tuhaf işi: baş mimar tahtadan bir timsah yapmış. Suya dalıyor, çıkıyor, ağzı açılınca içinden beş adam ellerinde pilav tepsisiyle çıkıyor."), [
    [_t("Bir de sen bin"), "p6 r4", _t("Suyun altı karanlık ve sessizdi. Çıkınca bütün Haliç bağırdı; sen yalnız içeride duyduğun küçük damlayı anlattın."), ["cesaret", "p2 r4", _t("Kapak kapanınca \"Bekleyin,\" dedin. Timsah sensiz daldı, çıkınca sana pilav getirdi.")]],
    [_t("Mimara bunun büyüğünü sor"), "m5 u3", _t("\"Büyüğü olur,\" dedi, \"ama içindekiler ne kadar nefes alır, onu bilmiyorum.\" Çizimi sandığa kondu.")]]],
  [1717, 1735, "divan", ["cnakkas", "ysair"], "resim", _t("Yüzünü çizen nakkaş"), _t("Nakkaş seni resmetmiş, eskiler gibi değil: ayak ayak üstüne atmışsın, gözünün altı biraz yorgun. Vezirler \"Padişah yorulmaz,\" diyor."), [
    [_t("Yorgunluk kalsın"), "u4 p4", _t("Resme bakan yaşlı bir paşa dedi ki: \"İlk kez birinin beni anladığını gördüm.\"")],
    [_t("Vezirleri de böyle çizsin"), "s3 p3", _t("Yedi vezir, yedi ayrı uykusuzluk. Hiçbiri itiraz edemedi; hepsi kendine çok benziyordu.")]]],
  [1722, 0, "sehir", ["ksuyolu"], "cesme", _t("Suyun son durağı"), _t("Meydandaki yeni çeşme bitti: beş kubbe, dört yüz, her yüzünde bir şiir. Açılışta musluktan su gelmedi. Suyolcu yerin altında bir yerde bağırıyor."), [
    [_t("Herkes sussun, suyu dinlesin"), "r5 u3", _t("Meydan sustu. Önce bir hırıltı, sonra bir damla, sonra alkış. Çeşme ilk suyunu bir çocuğun avucuna verdi.")],
    [_t("Testiyle ilk suyu sen dök"), "r6 p3", _t("Su altına yayılırken asıl su da geldi. Şair kasidesine bir mısra eklemek zorunda kaldı.")]]],
  [1731, 1760, "sefer", ["cbonolu"], "top", _t("Bonolu paşa"), _t("Fransız bir general sığındı, sakal bıraktı, humbaracıların başına geçti. Askere Fransızca bağırıyor, ortalar Türkçe cevap veriyor. Topçular birbirinin dilini öğreniyor."), [
    [_t("Ona bir geometri mektebi kurdur"), "a5 u4", _t("İlk ders üçgenmiş. Yeniçeriler kapıda dinledi; \"Üç köşeli düzen,\" dedi biri, \"fena değil.\""), 10],
    [_t("Emirleri iki dilde yazdır"), "a4 n2", _t("Cep defterleri dağıtıldı. En çok kullanılan kelime iki dilde de aynı çıktı: \"dur\".")]]],
  [1748, 1775, "sehir", ["dmarangoz", "kmuderris"], "divit", _t("Yuvarlak avlu"), _t("Yeni camiyi yapan kalfa, avluyu dört köşe değil at nalı gibi yuvarlak çizmiş. Ulema şaşkın: \"Köşesi olmayan avluda insan nerede durur?\""), [
    [_t("Yapılsın, durulacak yer bulunur"), "u-2 e4 p5", _t("Bitince ihtiyarlar ortada durdu, ses her yerden aynı geliyordu. En çok onlar sevdi."), 13],
    [_t("Çizimi kılıç gibi yan yana koy, sen seç"), "u4 p2", _t("Üç gün baktın. Sonunda ikisini birleştirdiler; kimse nerede başladığını bulamıyor.")]]],
  [1660, 0, "divan", ["ckoylu"], "kova", _t("Kar kuyusu"), _t("Uludağ'dan saraya keçe içinde kar taşıyan katırcılar geldi. Yazın şerbeti serinleten kar o. Bu yıl karın yarısı yolda eriyor; yolda bir köy susuzmuş."), [
    [_t("Eriyen kar o köyün hakkı"), "r6 s1", _t("Köylüler her yaz katırların altına kova koyuyor. Katırcılar yavaşlamayı öğrendi.")],
    [_t("Köye bir kar kuyusu kazdır"), "r5 e3", _t("Kuyu çalıştı. Köy artık şerbet satıyor, kar yine yarı yarıya geliyor."), 5]]],
  [1660, 0, "sehir", ["yesnaf", "nfirin"], "ekmek", _t("Fiyatı değişen simit"), _t("Bir simitçi, simidi küçültmüş ama deliğini de küçültmüş. \"Eksik olan delikten,\" diye savunuyor. Kadı terazinin başında gülmemeye çalışıyor."), [
    [_t("Deliğe de narh koy"), "e4 r3", _t("Ferman yazıldı: simidin deliği bir parmak. Simitçiler artık müşterinin parmağını ölçüyor.")],
    [_t("Simitçiyi muhtesibin yanına al"), "e4 y-3", _t("Kırk yıllık hileleri bir haftada anlattı. Yarısını kendi bulmuş.")]]],
  [1660, 0, "gece", ["yhattat"], "mum", _t("Mürekkebin kaynağı"), _t("Büyük camideki kandillerin isi bir odada toplanıyor; hattatlar mürekkebi ondan yapıyor. Bu yıl kandiller az yandı, mürekkep soluk. Fermanlar gri okunuyor."), [
    [_t("Camiyi bir gece baştan aşağı yak"), "u6 r3", _t("O gece şehir camiyi gündüz gibi gördü. Ertesi yılın bütün mektupları kapkaraydı."), 4],
    [_t("Gri yaz, sesini kısan ferman olsun"), "u3 p2", _t("Valiler fermanı iki kez okudu. Biri not düşmüş: \"İlk kez dikkatle.\"")]]],
  [1660, 1682, "divan", ["kihtiyar", "ccocuk"], "besik", _t("Yüz yirmi yaşında"), _t("Bir köyden yüz yirmi yaşında bir adam geldi. Kanuni'yi uzaktan gördüğünü söylüyor. Yanındaki torununun torunu sıkılmış; adamın sakalıyla oynuyor."), [
    [_t("Kanuni nasıldı, sor"), "p5 u2", _t("\"Atı güzeldi,\" dedi. Vezirler devamını bekledi. \"Bir de bana baktı,\" diye ekledi. O kadar.")],
    [_t("Çocuğa seni hatırlamasını söyle"), "p4 r3", _t("Çocuk yüzünü uzun uzun inceledi: \"Peki.\" Yüz yıl sonra biri seni onun ağzından dinleyecek.")]]],
  [1660, 0, "sehir", ["ypehlivan"], "kemer", _t("Kimsenin yenemediği"), _t("Kırkpınar'da iki pehlivan üç gündür güreşiyor; ikisi de yenilmiyor, ikisi de pes etmiyor. Seyirciler köylerine dönemiyor, hasat bekliyor."), [
    [_t("Berabere ilan et"), "r5 p2", _t("İkisi birbirini kucakladı ve ikisi birden düştü. Uyumuşlar.")],
    [_t("Son bir tutuş, ay ışığında"), "p4 r3", _t("Biri kazandı. Kazanan, yenilenin elini kaldırdı; hangisi hangisiydi, karanlıkta kimse görmedi.")]]],
  [1660, 0, "harem", ["kizlaragasi", "dkumas"], "sedef", _t("Hamamın yankısı"), _t("Harem hamamında ses öyle güzelmiş ki cariyeler orada şarkı söylüyor, su harcanıyor, odun bitiyor. Ağa defterle geldi: \"Bir ay, üç yıllık odun.\""), [
    [_t("Onlara yankılı bir oda yaptır"), "s7", _t("Odada yıkanmak yok, yalnız şarkı var. Hamam yine de dolu; çünkü alışmışlar."), 6],
    [_t("Haftada bir gün hamam yalnız şarkıya açılsın"), "s5 e1", _t("Perşembe akşamları saray sessizleşiyor. Aşçılar bile kapakları yavaş kapatıyor.")]]],
  [1660, 0, "divan", ["ykuyumcu", "ktuccar"], "gerdanlik", _t("Sahte elmas ustası"), _t("Venedik'ten cam elmaslar geliyor, gerçeğinden parlak. Bir kuyumcu bütün servetini cama yatırmış, bilmeden. Şimdi elinde ışıldayan bir hiç var."), [
    [_t("Camı da sat, adını doğru koy"), "e5 y-2", _t("\"Yalan taş\" diye sattı. Halk çok sevdi; ilk kez herkesin bir elması oldu.")],
    [_t("Satanı bul, geri versin"), "V-4 e3", _t("Satan Galata'da bulundu, parasını camla ödemeye kalktı."), ["siyasi", "V-2 e-1", _t("Satan çoktan Venedik'e dönmüş. Bir özür yollamış, kâğıdı da pırıl pırıl.")]]]],
  [1660, 0, "sefer", ["kulak", "yeniceri"], "kus", _t("Leyleğin gagasındaki mektup"), _t("Sınır kalesinden bir leylek geldi, ayağında bir mektup: kuşatılmış askerler yazmış. Ama leylekler yalnız baharda döner; mektup geçen güzden."), [
    [_t("Kaleye hemen adam yolla"), "a5 m2", _t("Kale hâlâ duruyordu. Kapıyı açan asker dedi ki: \"Kuş vardı demek.\" Bir kış boyunca ona dua etmişler."), 6],
    [_t("Leyleği aynı mektupla geri uçur"), "a3 p3", _t("Mektubun arkasına \"Geliyoruz\" yazdın. Asker leylekle aynı gün vardı; hangisi önce, tartışıyorlar.")]]],
  [1660, 0, "sehir", ["kaltmis"], "kedi", _t("Kedilere vakıf"), _t("Zengin bir dul öldü, bütün malını sokağın kedilerine vakfetti: her gün ciğer dağıtılacak. Yeğenleri mahkemede. Kırk kedi kapıda bekliyor."), [
    [_t("Vakıf geçerlidir"), "u4 r4", _t("Yeğenler kızdı, sonra ciğercinin yanında işe girdi. Kediler onları affetmiş görünüyor.")],
    [_t("Yeğenler de payını alsın, kediler de"), "r4 n1", _t("Pay edildi. En büyük yeğen bir kedi evlat edindi; hisseler birleşti.")]]],
  [1660, 0, "divan", ["kmuderris", "hekim"], "ilac", _t("Acı kabuk"), _t("Yeni Dünya'dan bir ağaç kabuğu geldi: sıtmayı kesiyor, ama öyle acı ki askerler \"Sıtma daha tatlı,\" diyor. Hekimbaşı kabuğu elinde tutuyor, kimse yaklaşmıyor."), [
    [_t("Balla macun yap"), "a5 u3", _t("Macun oldu. O yaz ordugâhta sıtma yarıya indi, balın hepsi bitti."), 7],
    [_t("Askerin önünde acı acı iç"), "a6 p3", _t("Yüzün buruştu, ordugâh güldü, sonra sıraya girdi. O kabuğa \"hünkâr yüzü\" diyorlar.")]]],
  [1660, 0, "liman", ["ddeniz"], "kus", _t("Kaptanın papağanı"), _t("Batan bir korsan gemisinden bir papağan kurtuldu. Yalnız bir cümle biliyor: \"Üç kulaç sağda!\" Bütün liman üç gündür her şeyin üç kulaç sağını kazıyor."), [
    [_t("Papağanı battığı yere götür"), "g6 m2", _t("Papağan orada sustu. Dalgıçlar üç kulaç sağda bir sandık buldu; içinde kuş yemi vardı, altında altın."), ["gozlem", "m2 r2", _t("Papağan bütün yol konuştu, orada sustu. Sandık çıkmadı; ama papağan ilk kez başka bir şey söyledi: \"Teşekkür.\"")]],
    [_t("Papağan sarayda kalsın"), "s5", _t("Haremde herkes her şeyi üç kulaç sağa koyuyor. Kimse ne aradığını bilmiyor, ama çok eğleniyorlar.")]]],
  [1660, 0, "sehir", ["cdul", "yesnaf"], "terazi", _t("Kadınlar mahkemede"), _t("Yirmi dokumacı kadın mahkemeye geldi: loncanın kendilerine ipliği iki katına sattığını söylüyorlar. Defterleri kusursuz. Lonca kethüdası defterini \"evde unutmuş\"."), [
    [_t("Kadınlar kendi ipliğini alsın"), "e4 r5", _t("Bir yılda sokaklarında on yeni tezgâh çalıştı. Kethüda şimdi onlardan kumaş alıyor.")],
    [_t("Kethüda defterini burada yazsın"), "e3 y-4 n2", _t("Yazdı, her satırda biraz daha terledi. Sonunda farkı kendi ödedi.")]]],
  [1660, 0, "gece", ["dbekci", "kaltmis"], "fener", _t("Yanan pencere"), _t("Bekçi haber verdi: şehrin sonundaki bir evde bir pencere kırk yıldır her gece yanıyormuş. Bu gece ilk kez karanlık. Mahalle kapının önünde, kimse çalamıyor."), [
    [_t("Kapıyı sen çal"), "r6 p3", _t("İhtiyar bir kadın açtı: \"Yağ bitti,\" dedi. Kırk yıldır denize giden oğlunu bekliyormuş. O gece bütün mahalle yağ getirdi.")],
    [_t("Bir kandil yak, pencereye koy, dön"), "r5 s2", _t("Sabah o kandilin yanında bir not vardı: \"Oğlum sandım, uyudum. Kırk yıldır ilk kez.\"")]]],
  [1660, 0, "divan", ["dsipahi", "kdul"], "defter", _t("Ölülerin maaşı"), _t("Asker defterinde ölmüş üç yüz askerin adı var; maaşları hâlâ ödeniyor. Parayı kim alıyor diye bakıldı: hepsi dul ve yetim evlerine gidiyormuş. Kâtip bunu yirmi yıldır biliyormuş."), [
    [_t("Deftere dullar kendi adıyla yazılsın"), "r7 a2 y-2", _t("Üç yüz ad silindi, üç yüz ad yazıldı. Kâtip kalemini bırakıp ağladı."), 8],
    [_t("Kâtip bu işin başına geçsin"), "r5 n3", _t("Artık gizli değil. Kapısında \"Hatıra Kalemi\" yazıyor; sadrazam da ara sıra uğruyor.")]]],
  [1660, 0, "sehir", ["ccocuk", "cavus"], "kus", _t("Uçurtma yasağı"), _t("Kadı uçurtmaları yasaklamış: minareye takılan bir uçurtma ezanı geciktirmiş. Şehrin bütün çocukları saray kapısında, ellerinde ipler, ucunda hiçbir şey yok."), [
    [_t("Uçurtma günü ilan et, minareden uzak"), "r6 u1", _t("Yüzlerce uçurtma Okmeydanı'nda kalktı. Kadı bir köşede oğluna ip tutmayı öğretiyordu.")],
    [_t("Takılan uçurtmayı müezzin indirsin"), "r4 u3", _t("Müezzin indirdi, geri verdi, sonra bir de kendi istedi. Ezan artık tam vaktinde ve biraz neşeli.")]]],
  [1660, 0, "sefer", ["yeniceri"], "tas", _t("Son lokma"), _t("Uzun yürüyüşte erzak bitti. Orta aşçısı kazanı açtı: herkese birer kaşık düşüyor. Askerler sıraya girdi, ama ilk sıradaki kaşığı arkadakine verdi. Kaşık sona kadar gitti, geri geliyor."), [
    [_t("Kaşığı sen al, sen de geç"), "a7 p3", _t("Kaşık yine elden ele dolandı. Sonunda aşçı ağlayarak içti. Ertesi gün erzak yetişti.")],
    [_t("Kendi atını kestir"), "a6 r2", _t("Askerler atın yularını tuttu, bırakmadı. \"Yarın yürürüz, hünkârım.\" Yürüdüler."), ["cesaret", "a4 m-1", _t("Et az geldi, kimse yiyemedi. O atın adını bir ortaya koydular.")]]]],
  [1660, 0, "divan", ["ykuyumcu"], "elmas", _t("Mezattaki taş"), _t("Çöplükte bulunmuş bir taş, üç kaşığa bir kaşıkçıya satılmış. Kuyumcular bakıyor: avuç içi kadar elmas. Taşı bulan balıkçı da, kaşıkçı da kapıda."), [
    [_t("Taş hazineye, ikisine de birer ev"), "r5 g5", _t("Yan yana iki ev istediler. Kaşıklar şimdi ikisinin de kapısında asılı.")],
    [_t("Taşı kesen sahibi olsun, sınav aç"), "e4 u2", _t("Otuz usta baktı, biri kesmeye cesaret etti. Kırk dokuz küçük taşla çevreledi, geri verdi.")]]],
  [1660, 0, "gece", ["ysair", "ckahve"], "tas", _t("Kahvehanedeki yabancı"), _t("Kılık değiştirip çıktın. Kahvede biri seni anlatıyor: boyun iki arşınmış, geceleri yıldızlarla konuşuyormuşsun. Herkes dinliyor, sen de merakla."), [
    [_t("\"Peki neler söylüyormuş?\" diye sor"), "r4 p4", _t("Meddah sana baktı, bir an durdu. \"Sorana cevap verir mi hiç,\" dedi, kahveni o ödedi.")],
    [_t("Anlatan adama saraya gelmesini söylet"), "u3 p3", _t("Ertesi gün geldi, tahta baktı, seni görünce kızardı. \"Boyu iki arşın değilmiş, ama yıldızlar olabilir.\"")]]],
  [1660, 1700, "divan", ["seyhulislam", "kmuderris"], "cubuk", _t("Dumanın fetvası"), _t("Yıllar önce yasaklanan tütün her evde içiliyor. Şeyhülislam huzurda; kavuğunun kıvrımından ince bir duman çıkıyor. Kimse söylemeye cesaret edemiyor."), [
    [_t("Yasağı kaldır, vergisini koy"), "g8 e3 u-1", _t("Şeyhülislam derin bir nefes aldı, ilk kez rahat. Tütün gümrüğü o yıl donanmayı donattı.")],
    [_t("\"Efendi, kavuğunuz yanıyor\" de"), "p5 u1", _t("Kavuk çıktı, çubuk çıktı, herkes güldü. Yasak o gün kendiliğinden bitti.")]]],
  [1660, 0, "liman", ["ktuccar", "reis"], "top", _t("Korsan sigortası"), _t("Tüccarlar bir sandık kurmuş: her gemi biraz para koyuyor, batan gemiye ödeniyor. Bir kaptanın gemisi bu yıl üçüncü kez batmış; üçünde de hiç ıslanmamış."), [
    [_t("Kaptanın yüzmeyi nerede öğrendiğini sor"), "e5 y-2", _t("\"Bilmem,\" dedi, \"hiç gerek olmadı.\" Salon güldü. Gemileri bir koyda bulundu, hepsi yüzüyor."), ["gozlem", "e-1", _t("Kaptan güzel bir hikâye anlattı. Herkes inandı, bir tek sandığın dibi görünmeye başladı.")]],
    [_t("Sandığın başına bir kadı ver"), "e6 n2", _t("Kadı her batığı yerinde görmeye gidiyor. O yıldan sonra gemiler daha az batıyor.")]]],
  [1660, 0, "harem", ["valide", "ccocuk"], "tay", _t("Validenin sakladığı oyuncak"), _t("Valide sandığından bir tahta at çıkardı. Bacağı kırık. \"Bunu yedi yaşındayken kırdın, kardeşine attın diye ağladı,\" dedi. \"Sen de saklamamı istedin.\""), [
    [_t("Onar, kardeşine yolla"), "s6 p2", _t("At gitti, altı ay sonra geri geldi. Öteki bacağı da onarılmış; kardeşin yıllardır onu bekliyormuş.")],
    [_t("Çocuğuna ver, kırılırsa kırılsın"), "s5", _t("Üç gün sonra bacağı yine kırıldı. Valide güldü, sandığın kapağını kapattı.")]]],
  [1660, 0, "sehir", ["ksuyolu", "ncini"], "cesme", _t("Yeraltında yaşayan balık"), _t("Eski bir sarnıçta, karanlıkta yaşayan bembeyaz balıklar bulundu. Gözleri yok. Mahalle suyu onlardan içiyormuş; bir yıldır kimse hastalanmamış."), [
    [_t("Balıklara dokunma, sarnıcı koru"), "r5 u4", _t("Sarnıcın kapısına küçük bir levha asıldı: \"Yavaş.\" Çocuklar parmak ucunda gezip fısıldıyor.")],
    [_t("Birini saraya getir, bak"), "u3 s2", _t("Balık ışığı görünce durdu, sen de. Akşama geri bıraktınız; karanlıkta daha rahattı.")]]],
  [1660, 0, "divan", ["kulak"], "mektup", _t("On yıl geciken ferman"), _t("Bir ulak on yıl önceki bir fermanı getirdi. Yolda hastalanmış, bir köyde kalmış, evlenmiş; görevi hep aklındaymış. Fermanda babanın mührü var."), [
    [_t("Fermanı aç, yerine getir"), "p5 n2", _t("Eski bir ağacın sulanmasını emrediyormuş. Ağaç hâlâ duruyordu. O gün iki kez sulandı.")],
    [_t("Ulağa yeni bir görev ver: evine dön"), "r5 p3", _t("Döndü. Köyünde her yıl o gün ata biner, sınıra kadar gider, gelir; emir emirdir.")]]],
  [1660, 0, "sefer", ["cdavul", "yeniceri"], "ney", _t("Mehterin suskunu"), _t("Büyük davulcu savaşta sağır oldu. Hâlâ en doğru vuran o. \"Yerden duyuyorum,\" diyor; ayakkabısını çıkarıp çalıyor. Genç davulcular onu istemiyor."), [
    [_t("Bütün mehter bugün yalınayak çalsın"), "a6 p3", _t("Yer titredi. Gençler birbirine baktı; ilk kez aynı yerden duydular.")],
    [_t("O, gençlere ders versin"), "a4 u2", _t("İlk ders: sus ve ayaklarını dinle. Üç ay sonra yürüyüş yarım adım uzamış.")]]],
  [1660, 0, "sehir", ["cunut"], "defter", _t("Hatıra dükkânı"), _t("Çarşıda bir adam boş dükkânında oturuyor, tabelası \"Unutulan şeyler\". İnsanlar gelip kaybettiklerini anlatıyor; o da deftere yazıyor. Vergi memuru ne alacağını bilmiyor."), [
    [_t("Deftere bir satır da sen yaz"), "r5 p3", _t("Yazdın. Adam okumadı, yalnız kuruttu. Akşam daha hafif yürüdüğünü fark ettin.")],
    [_t("Vergisi yılda bir hikâye olsun"), "r4 u3", _t("Her yıl geliyor. Bu yılki hikâye bir şemsiyeyle başlıyor, bir düğünle bitiyor.")]]],
  [1660, 0, "divan", ["defteremin", "yesnaf"], "defter", _t("Yanlış toplanan yüzyıl"), _t("Genç bir kâtip, yüz yıl önceki bir hesapta toplama hatası buldu. O günden beri bütün defterler üç akçe yanlış. Defterdar solgun: \"Yüz yılın defteri baştan mı?\""), [
    [_t("Üç akçeyi cebinden koy, bitsin"), "n3 p5 g-1", _t("Üç akçe masaya düştü. Yüz yıllık hesap kapandı. Kâtip ses çıkınca irkildi.")],
    [_t("Kâtibi defterdarın yanına oturt"), "g6 y-3", _t("Kâtip bir ay içinde üç hata daha buldu; onlar üç akçe değildi.")]]],
  [1660, 0, "sehir", ["kihtiyar", "ckahve"], "evbag", _t("Gölgenin sahibi"), _t("Bir adam komşusunun çınarının gölgesinde otuz yıldır kahve içiyor. Komşu ağacı kesmek istiyor, \"Benim ağacım,\" diyor. Adam: \"Ama gölgesi benim.\""), [
    [_t("Ağaç senin, gölge onun"), "r5 p3", _t("Çınar kesilmedi. İkisi şimdi yan yana oturuyor; öğleden sonra gölge komşuya geçiyor.")],
    [_t("Ağacı mahalle alsın"), "r6 n1", _t("Altına bir sedir daha kondu, sonra beş. Kimin gölgesi olduğunu soran kalmadı."), 3]]],
  [1660, 0, "gece", ["cmahkum"], "evbag", _t("Zindanın bahçesi"), _t("Yedikule'de on yıldır yatan bir mahkûm, pencere kenarında domates diye bir şey yetiştirmiş. Yeni Dünya'dan gelmiş bir tohum. Zindancı ilk kez bir meyve getirdi."), [
    [_t("Tadına bak, sonra dosyasını aç"), "r4 u2 p2", _t("Tadı tuhaf ve güzeldi. Dosyasında bir ad karışmış; on yıldır başkasının yerine yatıyormuş. Bahçesini götürmek istedi.")],
    [_t("Tohumu mutfağa, adama bir avlu"), "s3 r3", _t("Aşçıbaşı ne yapacağını bilmedi, kaynattı, tattı, sustu. Ertesi gün iki kasa istedi.")]]],
  [1660, 0, "liman", ["dorgcu", "elci"], "sandik", _t("Limandaki org"), _t("Kralın hediyesi olan bir org gümrükte takıldı. Memur vergi yazacak ama ne olduğunu bilmiyor: \"Dolap mı, davul mu, koyun mu?\" İçine rüzgâr girince meliyormuş."), [
    [_t("Gümrükte çaldır, öyle yazsın"), "I3 e2 p3", _t("Hamallar yükü bıraktı, dinledi. Memur deftere yazdı: \"Bir adet rüzgâr. Vergisi yok.\"")],
    [_t("Koyun yaz, geçsin"), "p3 n1", _t("Defterde hâlâ koyun. Her bahar kırkımı soran bir yazı geliyor.")]]],
  [1660, 0, "divan", ["ckoylu", "yavci"], "evbag", _t("Bozayının affı"), _t("Köylüler bir bozayı yakaladı: üç yıldır arı kovanlarını dağıtıyor. Öldürmek üzereyken bir kovandaki arılar ayının üstüne konmuş, sokmamış. Köylüler korkmuş, sana sormaya gelmişler."), [
    [_t("Ayıyı arılarla ormana yolla"), "r5 u2", _t("Ayı gitti, arılar da. O orman şimdi kendi balını yapıyor.")],
    [_t("Köye bir taş duvar, ayıya bir payı bırakın"), "r6 e2", _t("Duvarın üstüne her güz bir kovan konuyor. Ertesi sabah boş, temiz, yalanmış."), 4]]],
  [1660, 0, "sehir", ["ctalebe", "kmuderris"], "kitap", _t("Kütüphanede uyuyan"), _t("Bir medrese öğrencisi kütüphanede kilitli kalmış, üç gün. Çıkardıklarında aç ama gülümsüyordu: \"Bir raf bitirdim.\" Hoca ceza istiyor, öğrenci anahtar."), [
    [_t("Anahtarı ver"), "u6 r2", _t("O günden beri kütüphane gece de açık. Gecenin müşterisi gündüzünkünden çok."), 5],
    [_t("Cezası bir raf daha olsun"), "u5 p2", _t("Hoca memnun, öğrenci daha memnun. Üçüncü rafta bir hata bulup hocaya gösterdi.")]]],
  [1660, 0, "divan", ["elci", "ykuyumcu"], "saat", _t("Elçinin kuş makinesi"), _t("İmparatorun elçisi altın bir kafes getirdi. İçindeki kuş kurulunca ötüyor. Sarayın kör cariyesi dinledi: \"Güzel, ama hep aynı yerde nefes alıyor.\""), [
    [_t("Kafesin yanına gerçek bir bülbül as"), "s6 p2", _t("İlk gün sustu, ikinci gün makineyi taklit etti, üçüncü gün onu geçti.")],
    [_t("Ustaları nefesi değiştirmeye çalışsın"), "u4 e2", _t("Bir çarkı yarım diş kırdılar. Kuş artık bazen susuyor; herkes o anı bekliyor.")]]],
  [1660, 0, "sehir", ["nfirin", "nambar"], "somun", _t("Askıdaki ekmek"), _t("Bir fırında tuhaf bir âdet başlamış: alan iki ekmek parası veriyor, birini \"askıya\" bırakıyor. Yoksul gelip soruyor: \"Askıda var mı?\" Fırıncı hesabı hiç yazmamış."), [
    [_t("Sen de yüz ekmek as"), "r7 e2", _t("Kimse kimin astığını öğrenmedi. O fırının önünden geçen herkes şimdi tavana bakıyor."), 4],
    [_t("Her fırına bir çivi çaktır"), "r6 e4", _t("Bir ay içinde bütün şehirde ekmekler asılı durdu. Fırıncılar borcu unutmayı öğrendi.")]]],
  [1660, 0, "liman", ["nkayik", "yseyyah"], "harita", _t("Haritada olmayan ada"), _t("Bir balıkçı üç kuşaktır bildiği bir adayı anlatıyor; haritaların hiçbirinde yok. Kaptanlar gülüyor. Balıkçı masaya bir incir koydu: \"Oradan.\" İncir henüz mevsiminde değil."), [
    [_t("Balıkçıyla bir gemi yolla"), "m5 u3", _t("Ada oradaydı, küçük, sıcak, sisli. Haritaya bir nokta kondu. Balıkçı adını söylemedi: \"Kalabalık olmasın.\""), ["sabir", "m1 r2", _t("Sisli denizde üç gün dolandılar. Gemi döndü; balıkçı gülümsedi: \"Bugün evde değilmiş.\"")]],
    [_t("Haritaya boş bir halka çiz"), "u4 p2", _t("Halkanın içine incir resmi yaptılar. Kaptanlar oraya gelince biraz yavaşlıyor.")]]],
  [1660, 0, "harem", ["kizlaragasi", "yhattat"], "mektup", _t("Duvardaki yazılar"), _t("Harem duvarı onarılırken sıvanın altından yazılar çıktı: yüz yıl boyunca cariyelerin kazıdığı adlar, tarihler, kısa cümleler. Mimar soruyor: \"Kapatalım mı?\""), [
    [_t("Cam koy, kalsın"), "s7 u2", _t("Önünde duran her kadın önce adları okuyor, sonra bir ad arıyor. Birkaçı buldu."), 5],
    [_t("Kapatmadan bir deftere geçirin"), "u5 s4", _t("Defterin ilk satırı: \"Bugün kar yağdı, ilk kez gördüm. Ruksan.\" Son satır boş bırakıldı.")]]],
  [1660, 0, "divan", ["dsipahi", "yeniceri"], "kilic", _t("Kılıcı pas tutan bölük"), _t("Bir sınır bölüğü otuz yıldır tek kurşun atmamış. Müfettiş rapor yazmış: kılıçlar paslı, siperlerde kabak ekili. Karşı kıyının askerleriyle her cuma balık tutuyorlarmış."), [
    [_t("Kabaklar kalsın, kılıçlar parlasın"), "a3 r3 n1", _t("Kılıçları parlattılar, sonra onlarla kabak kestiler. O sınırda otuz yıl daha kurşun atılmadı.")],
    [_t("Bölüğe nişan yolla: otuz yıl barış"), "p5 r3", _t("Nişanı ikiye bölüp yarısını karşı kıyıya vermişler. İki taraf da asmış."), 2]]],
  [1660, 0, "gece", ["ysair"], "divit", _t("Yasak şiir"), _t("Şehirde bir şiir dolaşıyor, seninle alay ediyor. Komik ve doğru. Kâtip en komik yerini okurken sesini alçalttı; vezirler ayakkabılarına bakıyor. Şair bulundu, kapıda."), [
    [_t("Son beyti ona okut"), "p6 u3", _t("Okudu, sesi titredi. Güldün. Şiir ertesi gün bitti; çünkü artık gizli değildi.")],
    [_t("Karşılık yaz, çarşıya sal"), "p5 u2", _t("Seninki daha kısa ve daha komikti. Şair cevap yazamadı, el öpmeye geldi."), ["zeka", "p-2 u2", _t("Seninki kafiyeyi kaçırdı. Şair nazikçe düzeltip geri yolladı; şimdi ikisi birlikte okunuyor.")]]]],
  [1660, 0, "sehir", ["ndebbag", "yesnaf"], "deri", _t("Yılın çırağı"), _t("Esnaf bayramında çıraklar ustalığa geçiyor. Bir derici çırağı peştamalını almadı: \"Ustam hâlâ benden iyi.\" Usta kızgın, seksen yaşında ve artık dinlenmek istiyor."), [
    [_t("İkisine birden kuşat"), "e5 r3", _t("Peştamalın iki ucunu tuttular. Usta o akşam erken yattı, kırk yıldır ilk kez.")],
    [_t("İkisi birer post işlesin, körü körüne seçelim"), "e4 p2", _t("Seçilen çırağınkiydi. Usta en yüksek sesle alkışladı, sonra kulağına bir kusur söyledi.")]]],
  [1660, 0, "sefer", ["ckoylu", "dsipahi"], "kopru", _t("Bir gecelik köprü"), _t("Nehir taştı, ordu karşıya geçemiyor. Köylüler kapılarını söküp getirdi: üç yüz kapı, birbirine bağlı, suyun üstünde. Üstünden at geçer mi, kimse bilmiyor."), [
    [_t("Önce sen geç"), "a6 p4", _t("Kapılar esnedi, tuttu. Ortada bir kapıda hâlâ bir evin tokmağı vardı; geçen her asker tokmağa bir kez vurdu."), ["cesaret", "a3 r2", _t("Yarı yolda bir kapı döndü, suya düştün. Köylüler seni kendi kapılarıyla çıkardı.")]],
    [_t("Geçince her kapıyı sahibine geri götür"), "r7 a2", _t("Ordu bir gün bekledi, üç yüz kapı yerine takıldı. İkisi karışmış; komşular memnun."), 5]]],
  [1660, 0, "divan", ["ymuneccim", "ymuvakkit"], "kumsaati", _t("Kayıp on gün"), _t("Batı'dan gelen mektuplar on gün ileriden geliyor: onlar takvimi düzeltmiş, on günü silmiş. Bir tüccar şaşkın: \"Bana yarın yazılmış mektup geldi, dün cevapladım.\""), [
    [_t("Her mektuba iki tarih yazılsın"), "e5 u2", _t("Kâtipler başta söylendi. Şimdi doğum günlerini iki kez kutluyorlar.")],
    [_t("Müneccim hangisi doğru, göğe sorsun"), "u5", _t("Bir yıl ölçtüler. \"İkisi de değil,\" dedi. \"Ama ikisi de çok yaklaşmış.\"")]]],
  [1660, 0, "sehir", ["ybahcivan", "ccocuk"], "tay", _t("Ayak basmayan bahçe"), _t("Bir vakıf bahçesinin kapısında \"Çocuk giremez\" yazıyor. Bir tay içeri kaçmış, çocuklar da peşinden. Bahçıvan şikâyetçi: laleler çiğnendi, ama bahçe ilk kez güldü."), [
    [_t("Levhayı söktür"), "r6 s1", _t("Tay sahibini bulana kadar orada kaldı. Laleler ertesi bahar daha seyrek, daha neşeli çıktı.")],
    [_t("Levhaya \"yalnız\" kelimesini ekle"), "r5 p3", _t("\"Yalnız çocuk giremez.\" Şimdi her çocuk yanında bir ihtiyar getiriyor.")]]],
  [1660, 0, "divan", ["cgelin", "cdamat"], "gerdanlik", _t("İki dilli düğün"), _t("Galata'da bir düğün: gelin Rumca, damat Türkçe konuşuyor, birbirlerini üç yıldır yalnız işaretle anlatmışlar. Tercüman davet edilmiş ama gelmemiş; yemin sırası geldi."), [
    [_t("İşaretle etsinler, kadı saysın"), "r6 u1", _t("Kadı ikisinin de elini gördü, yazdı: \"Anlaşılmıştır.\"")],
    [_t("Yemini sen çevir"), "p4 r3", _t("Kelimeleri yarım yamalak bildin, güldüler. O düğünün şahidi artık bir padişah.")]]],
  [1660, 0, "gece", ["nkayik"], "fener", _t("Yakamoz gecesi"), _t("Bu gece Boğaz ışıldıyor: kürek suya değdikçe mavi bir ateş yanıyor. Kayıkçılar korkup kıyıya çekilmiş. İhtiyar biri kürekleri bırakmış, suya gülümsüyor."), [
    [_t("Onun kayığına bin"), "p3 r3 s2", _t("Hiç konuşmadınız. Kürek her indiğinde yüzünüz mavi oldu. Kıyıdakiler birer birer denize döndü.")],
    [_t("Saraydaki bütün ışıkları söndür"), "s5 r3", _t("Şehir de söndürdü. O gece İstanbul'un tek ışığı denizdi.")]]],
  [1660, 0, "sehir", ["dmarangoz", "kihtiyar"], "cekic", _t("Eğri minare"), _t("Bir mahallenin minaresi her yıl biraz daha eğiliyor. Mimarlar yıkılsın diyor; mahalle istemiyor: \"Bize doğru eğiliyor, bizi dinliyor.\""), [
    [_t("Altını sağlamlaştır, eğri kalsın"), "r6 u2", _t("Mimar eğriliği ölçtü, orada durdurdu. Müezzin şerefede hep aynı tarafa yaslanıyor."), 8],
    [_t("Yeniden yaptır, birazcık eğri"), "r4 e3", _t("Kalfa çizimi görünce iki kez sordu. Mahalle ilk ezanda hiçbir şey fark etmedi; ikincide gülümsedi."), 10]]],
  [1660, 0, "divan", ["cavus", "ckoylu"], "evbag", _t("Kendi kendini yöneten köy"), _t("Sayım memuru, defterde hiç olmayan bir köy bulmuş: iki yüz yıldır vergi vermemişler, çünkü kimse sormamış. Memura ekmek vermişler, sonra kapıları göstermişler: hiçbirinde kilit yok."), [
    [_t("Deftere yaz, vergiyi bu yıldan başlat"), "g4 r3 n2", _t("Köy kabul etti, bir şartla: memur yine ekmek yemeye gelecek.")],
    [_t("Deftere yalnız adını yaz"), "r6 p3", _t("Adının yanında rakam yok. Müfettişler o satıra gelince gülümseyip geçiyor.")]]],
  [1700, 0, "harem", ["kizlaragasi", "valide"], "lale", _t("Mendilin dili"), _t("Haremde mektup yazmak yasak, onlar da mendil katlamayı öğrenmiş. Bir katlama \"özledim\", biri \"bekle\". Ağa çamaşırları asarken bütün bahçeyi okumuş."), [
    [_t("Çamaşır ipine bir mendil de sen as"), "s6 p2", _t("Yanlış katlamışsın, \"havuç\" demişsin. Harem bir hafta havuç yemeği yaptı.")],
    [_t("Mektup yasağını kaldır"), "s7 u1", _t("Mektuplar başladı. Mendiller yine de katlanıyor; bazı sözler kâğıda sığmıyormuş.")]]],
  [1700, 0, "sehir", ["ddeniz", "ckoylu"], "cuval", _t("Topraktan çıkan elma"), _t("Bir gemici Yeni Dünya'dan toprağın altında büyüyen bir şey getirmiş. Köylü yapraklarını yemiş, hastalanmış; asıl yiyecek kökmüş. Şimdi kimse dokunmuyor."), [
    [_t("Has Bahçe'ye ek, başına nöbetçi dik"), "r5 e3", _t("Gece nöbetçiler gözünü kapattı. Bir haftada yarısı çalındı; bütün köylere yayıldı.")],
    [_t("Kökünü közle, sofrada ye"), "r4 p3", _t("Tuzla güzeldi. Aşçıbaşı deftere yazdı: \"Yer elması gibi, ama daha sabırlı.\"")]]],
  [1709, 1716, "divan", ["ckral"], "tac", _t("Kralın gölgesi"), _t("Uzak bir kral yıllardır misafirin; her gün yarın gideceğini söylüyor. Askerleri köyde evlenmiş, borçları kabarmış. Bugün yine geldi: \"Yarın.\""), [
    [_t("Ona güzel bir at ver, yolu göster"), "p5 e2", _t("Bindi, on dört gün hiç durmadan sürdü. Askerlerinin yarısı kaldı; köyde sarı saçlı çocuklar var."), 6],
    [_t("Borçlarını mahalleyle konuş"), "e4 r3", _t("Fırıncı, terzi, kasap sırayla geldi. Kral hepsini ayakta dinledi. Köfte tarifini de istedi.")]]],
  [1720, 0, "gece", ["ysair", "cnakkas"], "resim", _t("Şenlik kitabı"), _t("Büyük şenliğin kitabı bitiyor: üç bin kişi, her birinin yüzü ayrı. Nakkaş yalnız bir köşeyi boş bırakmış. \"Orada bir çocuk vardı,\" diyor, \"yüzünü hatırlayamıyorum.\""), [
    [_t("Çocuğu arat"), "r5 u3", _t("Tellallar sordu, otuz çocuk geldi. Nakkaş birini görünce fırçayı eline aldı. Çocuk şimdi delikanlı; ama gülüşü aynı.")],
    [_t("Boş kalsın, her bakan kendini koysun"), "u5 p3", _t("Kitabı açan herkes önce o köşeye bakıyor. Sayfanın orası biraz aşınmış.")]]],
  [1730, 0, "sehir", ["ctellak"], "kese", _t("Hamamın padişahı"), _t("Bir tellak bütün şehrin sırrını biliyor: insanlar sırtını ona dönüp her şeyi anlatıyormuş. Bugün saraya geldi. \"Bir şey duydum,\" diyor, \"ama söylersem bir daha kimse anlatmaz.\""), [
    [_t("Söyletme, teşekkür et"), "r5 p4", _t("Üç gün sonra aynı haber kendiliğinden geldi. Tellak işine döndü; güveni ağırlığınca altın.")],
    [_t("\"Tehlikeyse bir kere öksür\" de"), "f-6 p2", _t("Öksürdü. O gece iki nöbetçi fazla koydun, sabaha karşı bir gölge geri döndü."), ["siyasi", "f-2 r-1", _t("Üşütmüş. Bütün gün öksürdü; sarayda kimse uyumadı.")]]]],
  [1730, 0, "divan", ["elci", "kmuderris"], "harita", _t("Dünyanın basılı resmi"), _t("Batılı bir haritacı saraya koca bir küre hediye etti. Küre İstanbul'dan geçerken hafifçe takılıyor. Vezirler tartışıyor: hata mı, saygı mı?"), [
    [_t("Takıldığı yeri törpületme"), "p5 u2", _t("Kim çevirse küre senin şehrinde bir an duruyor. Elçiler parmaklarını çabuk çekiyor.")],
    [_t("Küreyi çocuk mektebine yolla"), "u5 r4", _t("İlk gün düşürdüler; Okyanus biraz ezildi. O zamandan beri hiçbiri dünyanın düz olduğunu söylemiyor.")]]],
  [1740, 0, "liman", ["ysaatci", "reis"], "saat", _t("Öğle topu"), _t("Kaptanlar saatlerini neye göre kuracaklarını bilmiyor; her caminin vakti biraz başka. Bir reis öneriyor: her öğle Tophane'den bir top atılsın."), [
    [_t("Atılsın, bütün şehir kursun"), "m4 e4 n2", _t("İlk gün martılar bir saat dönmedi. Şimdi tam öğlede kendileri kalkıyor."), 5],
    [_t("Top değil, bir bayrak inip kalksın"), "m3 r3", _t("Sessiz bir öğle. Limanda herkes bir an başını kaldırıyor; şehrin tek ortak bakışı.")]]],
  [1740, 0, "sefer", ["cgcerrah", "kcerrah"], "ilac", _t("Kaynayan testere"), _t("Genç bir cerrah aletlerini her seferinde kaynatıyor; ihtiyarlar \"Çorba mı yapıyorsun?\" diye gülüyor. Ama onun çadırından iki kat daha çok adam yürüyerek çıkıyor."), [
    [_t("Bütün cerrahlar kaynatsın"), "a7 u2", _t("Ordugâhta kazanlar iki sıra oldu: biri çorba, biri testere. Bir kere karıştı, kimse anlatmıyor.")],
    [_t("Neden işe yaradığını bul"), "u5 a3", _t("\"Bilmiyorum,\" yazdı ilk sayfaya. İkinci sayfaya saymaya başladı. Kırk sayfa sayı var, hepsi aynı şeyi söylüyor."), 4]]],
  [1750, 0, "divan", ["csarraf", "defteremin"], "altin", _t("Kâğıttan para"), _t("Bir sarraf, altın yerine imzalı bir kâğıt veriyor. İnsanlar kâğıdı altından çok seviyor: hafif, cebi delmiyor. Defterdar soruyor: \"Kâğıt yanarsa?\""), [
    [_t("Sarrafın sandığını say"), "e5 y-2", _t("Sandık doluydu, sarraf gururlu. O günden sonra kâğıtlarında bir satır daha var: \"Sayılmıştır.\""), ["zeka", "e-2 r-1", _t("Sen sayarken haber yayıldı, herkes kâğıdını bozdurmaya koştu. Sandık yetti, ama kıl payı.")]],
    [_t("Kâğıdı dene, küçük bir ferman al"), "e3 p2", _t("Fermanını bir kahveye bozdurdular, üstünü verdiler. Çarşı bir gün senin imzanla alışveriş yaptı.")]]],
  [1750, 0, "sehir", ["ckiz", "kaltmis"], "kitap", _t("Masal toplayan kız"), _t("Bir kâtibin kızı mahalle mahalle geziyor, ninelerden masal topluyor. Yüz yirmi masal yazmış. Yüz yirmi birincisi yarım: anlatan nine uyuyakalmış ve uyanmamış."), [
    [_t("Sonunu sen anlat"), "p4 r4 u2", _t("Uydurdun. Kız yazdı, kaleminin ucunu ısırdı: \"O böyle bitirmezdi,\" dedi, \"ama bu da güzel.\"")],
    [_t("Yarım kalsın, kitabın sonuna koy"), "u5 r3", _t("Kitabı okuyan her ev başka bir son anlatıyor. Kız şimdi onları topluyor.")]]],
  [1754, 0, "gece", ["kihtiyar", "ksuyolu"], "yikik", _t("Kedilerin uyarısı"), _t("Şehrin bütün kedileri bu akşam damları bırakıp meydanlara indi, sessizce oturuyorlar. İhtiyar bir suyolcu kuyulara bakmış: su bulanık. Bir şey söylemiyor, yalnız bekliyor."), [
    [_t("Tellal çıkar, herkes meydanlara"), "r7 p5", _t("Gece yarısı yer sallandı. Kırk ev yıkıldı, içinde kimse yoktu. Kedilere o hafta saray baktı."), ["gozlem", "r2 p-1", _t("Bütün gece beklediniz, yer kıpırdamadı. Sabah herkes ayazda çorba içti; kediler damlarına döndü.")]],
    [_t("Sen de kedilerin yanına otur"), "r5 p3", _t("Seni görenler birer birer geldi. Yer hafifçe titredi, geçti. O gece kimse içeride değildi.")]]],
];

const AY = g => g.y * 12 + g.m;
const kur = (g, D, x, son) => ({ bg: D[0], who: D[1], nes: D[2], t: D[3], x, tam: 1, donus: 1, cag3: 1, ch: D[5].map((c, i) => { const s = sec(g, c, i); if (son) { const f = s.fx; s.fx = (g2, ok) => { son(g2, i); return f(g2, ok); }; } return s; }) });
export const cagVakti = g => g.y >= 1660 && !!g.court;
// Sıradaki yeni devir sahnesi; görülmemiş kalmadıysa null
export function cagSahne(g) {
  if (!cagVakti(g)) return null; const Z = g.court.c3 || (g.court.c3 = { s: {}, a: {} }), ay = AY(g);
  const hazir = Object.keys(ZINCIR).filter(k => { const a = Z.a[k]; return g.y >= ZINCIR[k][0] && (a ? a[0] < ZINCIR[k][1].length && ay >= a[1] : 1); });
  if (hazir.length && Math.random() < 0.6) {
    const k = hazir.sort((a, b) => (Z.a[b] ? 1 : 0) - (Z.a[a] ? 1 : 0))[0], a = Z.a[k] || (Z.a[k] = [0, 0, 0]), D = ZINCIR[k][1][a[0]], x = Array.isArray(D[4]) ? D[4][Math.min(a[2], D[4].length - 1)] : D[4];
    a[0]++; a[1] = ay + 9 + Math.floor(Math.random() * 14);
    return kur(g, D, x, (g2, i) => { const q = g2.court.c3 && g2.court.c3.a[k]; if (q) q[2] = i; });
  }
  const L = TEK.map((d, i) => i).filter(i => !Z.s[i] && g.y >= TEK[i][0] && (!TEK[i][1] || g.y <= TEK[i][1])); if (!L.length) return null;
  const S = L.filter(i => TEK[i][1] || TEK[i][0] > 1660), H = S.length && Math.random() < 0.7 ? S : L, i = H[Math.floor(Math.random() * H.length)]; Z.s[i] = 1;
  return kur(g, TEK[i].slice(2), TEK[i][6]);
}
export const CAG3 = { TEK, ZINCIR };
