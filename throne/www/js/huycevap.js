// Dört şehzadenin hikâyelerdeki kendi cevapları: Korkud okuduğundan, Ahmed gönülden, Orhan dobra, Yakub gördüğünden.
// Nasıl eklendiği ve alanların anlamı huysoz.js'te. Hangi listeye girdiği adından bulunur (arcs.js, scenes.js sofra, gece.js, sehir.js, sokollu.js).
import { _t } from "./i18n.js";
import { kendiEkle } from "./huysoz.js";

// ============================================================ Ferhad Ağa ile Deli Hüsrev
kendiEkle("ferhad1", {
  Korkud: { t: _t("\"Bunu yazayım, Ağa. Yazılan söz kaybolmaz.\""),
    r: _t("Kuşağından bir kâğıt çıkarıp iki satır karalıyorsun. Ferhad Ağa harflere uzun uzun bakıyor, sonra kâğıdı katlayıp boş kınına sokuyor: \"Kın boş durmasın, şehzadem. Bıçak gelene kadar içinde söz beklesin.\""),
    tr: { zeka: .2 }, rel: [["ferhad", "sevgi", 3], ["ferhad", "guven", 1]] },
  Ahmed: { t: _t("\"Hüsrev'i anlat, Ağa. En çok neye gülerdi?\""),
    r: _t("Ferhad Ağa sakalını çekiştiriyor: \"Bana gülerdi, şehzadem. İlk bindiğim ata ters oturmuşum; köyün sonuna kadar güldü.\" Kendi de gülüyor, sonra gözü yine batıya kayıyor: \"Dönsün de, isterse ömür boyu gülsün.\""),
    tr: { sosyal: .3 }, rel: [["ferhad", "sevgi", 4]] },
  Orhan: { t: _t("\"Bana bir at ver, Ağa. Bıçağını da dostunu da ben getiririm!\""),
    r: _t("Ferhad Ağa ilk defa gözünü yoldan ayırıyor: \"Zigetvar atla bir aylık yol, şehzadem.\"\n\n\"Yirmi günde giderim,\" diyorsun.\n\nFerhad Ağa sana uzun uzun bakıyor: \"Hüsrev de böyle derdi. Size ‘deli’ demek haddim değil, şehzadem. İçimden dedim.\""),
    tr: { cesaret: .3 }, rel: [["ferhad", "sevgi", 2], ["ferhad", "saygi", 1]] },
  Yakub: { t: _t("\"Demek her sabah batıdaki yola bunun için bakıyorsun.\""),
    r: _t("Ferhad Ağa'nın kaşları kalkıyor: \"Kimse görmüyor sanıyordum.\"\n\n\"Sabah iki kere, ikindide bir kere,\" diyorsun.\n\nFerhad Ağa'nın bıyığı titriyor: \"Akşam da bakıyorum, şehzadem. Onu ahırın arkasından yapıyorum.\" Demek bir tanesini kaçırmışsın."),
    tr: { gozlem: .3 }, rel: [["ferhad", "saygi", 3]] },
});
kendiEkle("husrevRica", {
  Korkud: { yol: 0, t: _t("\"Babam güzel söze dayanamaz, Ağa. Sözü bana bırak.\""),
    r: _t("Ferhad Ağa elini göğsüne bastırıyor: \"Güzel olmasa da olur, şehzadem. Çabuk olsun.\" Sonra utanıp ekliyor: \"Ama güzel de olsun.\"") },
  Ahmed: { yol: 0, t: _t("\"Senin dostun benim de dostumdur, Ağa. Kendi derdim gibi anlatırım.\""),
    r: _t("Ferhad Ağa bir şey diyecek oluyor, diyemiyor; en iyi yayını çıkarıp sana uzatıyor: \"Elimden başka bir şey gelmiyor, şehzadem.\"\n\n\"Yay sende kalsın. Hüsrev gelince üçümüz atarız,\" diyorsun.\n\nFerhad Ağa başını öbür yana çeviriyor: \"Üçümüz… Acele edelim, şehzadem. Kale fazla dayanmaz.\"") },
  Orhan: { yol: 0, t: _t("\"Babam dinlemezse kapısında yatarım, Ağa!\""),
    r: _t("Ferhad Ağa telaşla iki elini kaldırıyor: \"Aman yapmayın, şehzadem!\" Sonra yüzüne bakıp iç çekiyor: \"Yaparsınız da… Allah razı olsun. Yalnız acele edin; kale fazla dayanmaz.\"") },
  Yakub: { yol: 0, t: _t("\"Babama ne söylendiği kadar ne zaman söylendiği de önemlidir. Bana bırak, Ağa.\""),
    r: _t("Ferhad Ağa bir soru soracak oluyor, vazgeçiyor: \"Sormuyorum, şehzadem. Siz az konuşunca işler yoluna giriyor.\" Sonra yine batıya bakıyor: \"Yalnız o vakit çabuk gelsin. Kale fazla dayanmaz.\"") },
});
// k: şansı belirleyen özellik
kendiEkle("mektupArz", {
  Korkud: { k: "zeka", t: _t("\"Bir beyitle başla, efendi. Babam beyti cevapsız bırakamaz.\""), ad: _t("zekâ"),
    r: _t("Akşama doğru ulak döndü. Kâğıdın arkasında babanın eliyle ikinci bir beyit var, altında da tek satır: \"Hüsrev'i istettim. Ölçüsünü de düzelttim, oğlum.\"") },
  Ahmed: { k: "sosyal", t: _t("\"Şunu yaz: ‘Ferhad Ağa kaç gecedir uyumuyor, baba.’\""), ad: _t("insan ilişkileri"),
    r: _t("Akşama doğru ulak döndü. Kâğıdın arkasında babanın eliyle iki satır: \"Hüsrev'i istettim. Ferhad'a söyle, bu gece uyusun.\"") },
  Orhan: { k: "cesaret", t: _t("\"Tek satır yeter: ‘Baba, bir yiğit ölüyor. Kurtaralım.’\""), ad: _t("cesaret"),
    r: _t("Akşama doğru ulak döndü. Kâğıdın arkasında seninki kadar kısa bir satır var: \"İstettim bile.\"") },
  Yakub: { k: "gozlem", t: _t("\"Şimdi yollama. Ulak onu akşam konağında, yemekten sonra bulsun.\""), ad: _t("gözlem"),
    r: _t("Ulak gece döndü. Kâğıdın arkasında babanın eliyle iki satır: \"Hüsrev'i istettim. Mektubu tam doyunca getirdiler; bunu kimin akıl ettiğini biliyorum.\"") },
});
kendiEkle("husrevGeldi", {
  Korkud: { yol: 0, t: _t("\"Borcunu anlatarak öde, gazi. Zigetvar'ı senden yazacağım.\""),
    r: _t("Hüsrev sakalını kaşıyor: \"Hepsini mi, şehzadem?\"\n\n\"Hepsini. Kötü yerlerini de,\" diyorsun.\n\nHüsrev'in gülüşü sönüyor, sonra ağır ağır başını sallıyor: \"Herkes ‘Nasıl kazandık?’ diye soruyor. Kötü yerini soran ilk siz oldunuz.\" Ferhad Ağa hokkanın yanına bir tas su koyuyor: \"Uzun sürer, şehzadem. Bu bir başladı mı susmaz.\""),
    tr: { zeka: .3 } },
  Ahmed: { yol: 1, t: _t("\"Önce karnını doyur, gazi. Can borcu aç karnına konuşulmaz.\""),
    r: _t("Hüsrev bir kahkaha atıyor, atlar ürküyor: \"Ferhad! Bu şehzadeyi nereden buldun?\" Ferhad Ağa göğsünü kabartıyor: \"Ben bulmadım. O bizi buldu.\" Akşam mutfaktan üç tepsi geliyor; ikisini Hüsrev bitiriyor.") },
  Orhan: { yol: 0, t: _t("\"Kılıcın sende kalsın, gazi. Bana şu deli vuruşunu öğret!\""),
    r: _t("Hüsrev sargılı kolunu unutup kabzaya uzanıyor: \"Hemen mi, şehzadem?\" Ferhad Ağa ikinizin arasına giriyor: \"Önce kolu iyileşecek! Bir deli yetmiyordu, iki oldunuz.\"") },
  Yakub: { yol: 0, t: _t("\"Sargın iki gündür değişmemiş, gazi. Önce hekime görün.\""),
    r: _t("Hüsrev sargıyı yeniyle örtüyor: \"Çizik, şehzadem.\" Ferhad Ağa yeni sıyırıp bakınca yüzü kireç gibi oluyor. Akşam hekimden haber geliyor: iki gün daha gecikse kol gidermiş.\n\nHüsrev temiz sargısına bakıp gülüyor: \"Canımı size bir kere borçluydum, şehzadem. İki oldu.\""),
    tr: { gozlem: .3 } },
});
kendiEkle("ferhad2", {
  Korkud: { yol: 0, dk: 30, t: _t("\"Ölürse tenler ölür, canlar ölesi değil, Ağa.\""),
    r: _t("Ferhad Ağa başını kaldırıyor: \"Yunus… Hüsrev'in bildiği tek şiirdi, şehzadem. Onu da hep yanlış söylerdi.\"\n\nYanına oturuyorsun. O, şiiri Hüsrev'in söylediği gibi yanlış söylüyor; sen düzeltmiyorsun. Akşama kadar Bosna'daki köyünü, Drina'nın soğuk suyunu anlatıyor.") },
  Ahmed: { yol: 0, dk: 30, t: _t("Bir somunu üçe böl, yanına otur"),
    r: _t("Bir parçayı ona veriyorsun, birini kendine alıyorsun, üçüncüsünü aranızdaki boş yere koyuyorsun. Ferhad Ağa ona bakıyor, bakıyor, sonra gözünden yaş gelene kadar gülüyor: \"Hüsrev burada olsa en büyüğünü kapardı, şehzadem. Sonra da bana dönüp ‘Sen zaten toksun,’ derdi.\"\n\nÜçüncü parçayı kimse yemiyor. O anlatıyor, sen dinliyorsun: Bosna'daki köyünü, Drina'nın soğuk suyunu.") },
  Orhan: { yol: 1, dk: 30, t: _t("\"Çek kılıcını, Ağa! Bugün Hüsrev ben olayım.\""),
    r: _t("Ferhad Ağa'nın gözleri parlıyor: \"Olamazsınız, şehzadem. O hiç savunma yapmazdı.\"\n\nSen de yapmıyorsun. Bir kere düşüyorsun, üç kere, yedi kere; her seferinde kalkıyorsun. Sonunda Ferhad Ağa kılıcını toprağa saplıyor, yüzü ıslak: \"Yeter. O da yedide dururdu. Sağ olun, şehzadem.\"") },
  Yakub: { yol: 0, dk: 30, t: _t("\"Kâğıdın altında bir satır daha var, Ağa. Onu okumadın.\""),
    r: _t("Ferhad Ağa kâğıdı sana uzatıyor. Kıvrılan ucunu açıyorsun; son satır şu: \"Elinde bir bıçak vardı. Almak istedik, parmaklarını açamadık.\"\n\nFerhad Ağa uzun süre konuşamıyor. Boş kınını dizine koyup eliyle örtüyor: \"Bırakmamış, şehzadem. ‘Getir bana geri’ dedim diye bırakmamış.\" Akşama kadar yanında oturuyorsun."),
    tr: { gozlem: .3 } },
});
kendiEkle("ferhad3", {
  Korkud: { yol: 0, dk: 30, t: _t("\"Sen söyle, ben yazayım, Ağa. Ama son satır senin.\""),
    r: _t("Son satıra gelince kalemi ona uzatıyorsun. Ferhad Ağa dilini ısıra ısıra tek kelime yazıyor, adını. Harfler karga ayağı gibi ama okunuyor. Sonra alnının terini siliyor: \"Kılıç bundan hafifmiş, şehzadem. Bunu unutmayacağım. Ömrüm boyunca.\"") },
  Ahmed: { yol: 0, dk: 30, t: _t("\"Önce çocukluğunuzu anlat, Ağa. Anası onu da duymak ister.\""),
    r: _t("Mektupta savaş iki satır tutuyor, çocukluk iki sayfa: dereye düşen çarık, çalınan erikler, ters binilen at. Ferhad Ağa mektubu göğsüne bastırıyor: \"Önce gülecek, şehzadem, sonra ağlayacak. Sırası doğru olmuş. Bunu ömrüm boyunca unutmam.\"") },
  Orhan: { yol: 0, dk: 30, t: _t("\"Uzun yazamam, Ağa. Doğruyu yazarım.\""),
    r: _t("Mektup üç satır: \"Oğlun korkmadı. Sancağın önünde düştü. Burada adını her sabah söylüyoruz.\"\n\nFerhad Ağa onu bir daha okutuyor, sonra bir daha: \"Fazlası yalan olurdu, şehzadem. Mühürleyin.\" Mum soğuyana kadar elini mektubun üstünden çekmiyor.") },
  Yakub: { yol: 0, dk: 30, t: _t("\"Boş kınını da koyalım, Ağa. Bıçak oğlunda, kını anasında dursun.\""),
    r: _t("Mektup bitince Ferhad Ağa kınını belinden çözüyor; bir an bırakamıyor. Sonra kâğıdı içine kendi eliyle yerleştiriyor: \"Ben boş yerine bakıp duruyordum, şehzadem. Siz doldurdunuz. Bunu ömrüm boyunca unutmam.\"") },
});
kendiEkle("ferhad4", {
  Korkud: { yol: 0, t: _t("\"Bu yemini yazmayacağım, Ağa. Kâğıda sığmaz.\""),
    r: _t("Ferhad Ağa kılıcını kınına sokarken eğiliyor: \"Siz yazmadığınıza göre büyük söz etmişim, şehzadem.\" Gülüyor ama sesi titriyor: \"Öyleyse onu burada saklarım.\" Elini kalbine koyuyor; sipahiler hep bir ağızdan tekbir getiriyor.") },
  Ahmed: { yol: 1, t: _t("\"Arkamda durma, Ağa. Yanımda dur.\""),
    r: _t("Ferhad Ağa kılıcını indiriyor; bir adım, iki adım, tam yanına geliyor. Meydana senin baktığın yerden bakıyor: \"Buradan daha güzel görünüyor, şehzadem.\" Omzu omzuna değiyor: \"Söz verdim bir kere. Dönmem.\"") },
  Orhan: { yol: 0, t: _t("\"Ben de sana yemin ederim, Ağa: düşersen seni ben taşırım.\""),
    r: _t("Ferhad Ağa'nın yüzü değişiyor: \"Bir şehzade ağasına yemin etmez.\"\n\n\"Bu şehzade ediyor,\" diyorsun. Kılıcını onunkinin üstüne koyuyorsun.\n\nMeydan önce susuyor, sonra inliyor. Ferhad Ağa gözünü kırpıştırıyor: \"Toz kaçtı, şehzadem. Bu meydanın tozu fena.\"") },
  Yakub: { yol: 0, t: _t("\"Bunu duyan herkes unutsun, Ağa. Bilinmeyen kılıç daha keskindir.\""),
    r: _t("Ferhad Ağa sipahilere dönüyor. Kimse bağırmıyor; yüz adam aynı anda elini kalbine koyuyor. Ferhad Ağa'nın gözleri gülüyor: \"Biz bir şey duymadık, şehzadem. Hiçbirimiz.\"") },
});

// ============================================================ Hoca Sinan Efendi'nin soruları
kendiEkle("hoca1", {
  Korkud: { k: "defter", t: _t("\"Önce defterleri okurum. Boşalan hazinenin bir deliği vardır.\""),
    r: _t("Hocanın gözleri parlıyor: \"Herkes hazineyi doldurmaya koşar, sen deliğini arıyorsun.\" Sonra parmağını kaldırıyor: \"Yalnız bil ki o deliğin başında çoğu zaman bir vezir oturur, şehzadem. O sayfaya gelince elin titremesin.\""),
    tr: { zeka: .6, siyasi: .6 }, rel: [["hoca", "saygi", 3]] },
  Ahmed: { k: "yuz", t: _t("\"Askerin yanına kendim giderim. Üç ay bekleyen adam önce yüzümü görsün.\""),
    r: _t("Hoca kaşını kaldırıyor: \"Elin boş gidersin ama.\"\n\n\"Boş giderim. Ama giderim,\" diyorsun.\n\nHoca sakalını sıvazlayıp uzun uzun susuyor: \"Yüz görmek ulufe yerine geçmez, şehzadem. Ama bir ay daha bekletir. Bunu bilen padişah az geldi.\""),
    tr: { sosyal: .5, siyasi: .5 }, rel: [["hoca", "sevgi", 3]] },
  Orhan: { k: "altin", t: _t("\"Sarayın altın tabaklarını eritir, ulufeyi ertesi gün öderim!\""),
    r: _t("Hoca gülümsüyor: \"Ertesi gün! Güzel. Peki, üç ay sonra neyi eriteceksin?\"\n\n\"O zamana kadar hazineyi boşaltanı bulurum,\" diyorsun.\n\nHoca başını sallıyor: \"Cevabının ikinci yarısı birincisinden iyi, şehzadem. Bir dahaki sefere ondan başla.\""),
    tr: { cesaret: .4, siyasi: .5 }, rel: [["hoca", "saygi", 1], ["hoca", "sevgi", 1]] },
  Yakub: { k: "vezir", t: _t("\"Vezirler neden susuyor? Önce onu öğrenirim.\""),
    r: _t("Hoca gözlüğünün üstünden sana bakıyor: \"Bu soruyu yirmi yıldır sorarım. Herkes boş hazineyi duyar, aç askeri duyar. Susan vezirleri ilk sen duydun.\" Sonra sesini alçaltıyor: \"Cevabını sana ben öğretemem, şehzadem. Onu ancak orada öğrenirsin.\""),
    tr: { gozlem: .5, siyasi: .6 }, rel: [["hoca", "saygi", 3]] },
});
kendiEkle("hoca2", {
  Korkud: { t: _t("\"Öyleyse mektuplarımı Arapça yazarım. Bakalım o kulak okuma biliyor mu?\""),
    r: _t("Hoca sakalının altından gülüyor: \"Biliyorsa yanlışlarını da düzeltir, şehzadem. O zaman onu yakalamayız, maaşa bağlarız.\" Sonra ciddileşiyor: \"Önce odandaki mektuplarına bak. Mühürler yalan söylemez.\""),
    tr: { zeka: .2 }, rel: [["hoca", "sevgi", 1]] },
  Ahmed: { t: _t("\"Saraydakilerin hepsini tanırım, hocam. Hiçbiri yapmaz.\""),
    r: _t("Hoca elini omzuna koyuyor: \"Kötü olanı arama, şehzadem. Derdi olanı ara. Derdi olanı satın almak ucuzdur.\" Sonra sürgüye uzanıyor: \"Önce odandaki mektuplarına bak. Mühürler yalan söylemez.\""),
    tr: { sosyal: .2 }, rel: [["hoca", "sevgi", 1]] },
  Orhan: { t: _t("\"Adını verin, hocam. Gerisini bana bırakın!\""),
    r: _t("Hoca kabzaya giden elini tutuyor: \"İşte bunun için adını bilsem de söylemezdim. Kılıç sesi duyan kulak kaçar, şehzadem.\" Sonra fısıldıyor: \"Odandaki mektuplarına bak. Sessizce. Sessizce!\""),
    tr: { cesaret: .2 }, rel: [["hoca", "sevgi", 1]] },
  Yakub: { t: _t("\"Biliyorum, hocam. Kâtiplerin odasında mum üç gecedir geç sönüyor.\""),
    r: _t("Hocanın kaşları kalkıyor: \"Ben seni uyarmaya geldim, sen bana haber veriyorsun.\" Fısıltısı büsbütün kısılıyor: \"Öyleyse bildiğini belli etme. Önce odandaki mektuplarına bak; mühürler yalan söylemez.\""),
    tr: { gozlem: .3 }, rel: [["hoca", "saygi", 2]] },
});
// k: sonradan işleyen yol (kanun, merhamet, sukut)
kendiEkle("hoca3", {
  Korkud: { k: "merhamet", t: _t("\"Kanunu insan yazdı, hocam. Daha iyisini de insan yazar.\""),
    r: _t("Hoca uzun süre susuyor, sonra önüne boş bir kâğıt koyuyor: \"Öyleyse yaz, şehzadem. Bugün değil; o gün.\" Sesi kısılıyor: \"Yalnız şunu unutma: o kâğıdı kardeşin de imzalamalı.\""),
    tr: { zeka: .4, siyasi: .4 }, rel: [["hoca", "saygi", 3]] },
  Ahmed: { k: "merhamet", t: _t("\"Onunla bir sofraya otururum. Aynı ekmeği bölen, kardeşini boğmaz.\""),
    r: _t("Hocanın gözleri doluyor: \"Babanla amcan Bayezid de aynı sofrada büyüdü, şehzadem.\" Uzun bir sessizlik oluyor. Hoca kandilin fitilini düzeltiyor: \"Yine de sen o sofrayı kur. Bir kere tutarsa yeter.\""),
    tr: { sosyal: .6 }, rel: [["hoca", "sevgi", 4]] },
  Orhan: { k: "kanun", t: _t("\"O kılıç çekmezse ben de çekmem. Çekerse çekerim.\""),
    r: _t("Hoca hafifçe gülümsüyor: \"Keşke kanunname de bu kadar kısa olsaydı.\" Sonra gülümsemesi siliniyor: \"Ama bil ki, şehzadem: kılıcı çoğu zaman kardeşler çekmez. Arkalarında duranlar çeker.\""),
    tr: { cesaret: .4, siyasi: .4 }, rel: [["hoca", "saygi", 2]] },
  Yakub: { k: "sukut", t: _t("\"Bu soruyu ağabeyime de sordular mı, hocam?\""),
    r: _t("Hocanın eli pencerenin pervazında kalıyor: \"Onun da bir hocası var, şehzadem. Sormuştur.\" Uzun uzun dışarı bakıyor: \"Cevabını ben de bilmek isterdim.\""),
    tr: { gozlem: .4, siyasi: .5, sabir: .3 }, rel: [["hoca", "saygi", 3]] },
});

// ============================================================ saraydaki kulak
kendiEkle("casus1", {
  Korkud: { t: _t("Mumun rengini eski mektuplarınla karşılaştır"),
    r: _t("Eski mektuplarını masaya diziyorsun. Hepsinin mumu kiraz kırmızısı; yalnız bununki kahverengiye çalıyor. Bu rengi bir yerden biliyorsun: selamlıktaki kâtiplerin ucuz mumu.\n\nKulak bir kâtip odasında oturuyor. Kim olduğunu bulmak için geceleri avluyu gözlemek gerek (21:00 sonrası)."),
    tr: { zeka: .4 } },
  Ahmed: { t: _t("Kapıdaki muhafıza bir tas çorba götür, laf arasında sor"),
    r: _t("Çorba bitene kadar havadan konuşuyorsunuz. Sonra muhafız kâseye bakarak mırıldanıyor: \"Adını ben söylemeyeyim, şehzadem. Anası hasta, ekmeğinden olur.\" Kâseyi uzatıyor: \"Dokuzdan sonra avluda olun, kendiniz görün.\""),
    tr: { sosyal: .4 } },
  Orhan: { t: _t("\"Bu gece avluda yatacağım!\""),
    r: _t("Yorganını sırtlayıp kapıya kadar iniyorsun. Muhafız önce yorgana, sonra sana bakıyor: \"Yorganla pusu kurulmaz, şehzadem. Kulak sizi uyurken bulur.\"\n\nHaklı. Yorganı geri götürüyorsun; ama gece avluda olacaksın (21:00 sonrası)."),
    tr: { cesaret: .3, sabir: .1 } },
  Yakub: { t: _t("Mührün altına bir saç teli sıkıştır, mektubu yerine koy"),
    r: _t("Akşama doğru bakıyorsun: saç teli yok. Demek bugün de geldi. Eşikteki tozda küçük bir ayak izi var; bir çırağınki kadar.\n\nMektuplar saraydan gece çıkıyor. Avluyu gözlemek gerek (21:00 sonrası)."),
    tr: { gozlem: .4 } },
});
// nasil: sonraki yüzleşmede Yahya'nın hâli (yakala: suçüstü · izle: haberi yok)
kendiEkle("casus2", {
  Korkud: { nasil: "yakala", t: _t("\"Yahya, paketin üstündeki adı yanlış yazmışsın.\""),
    r: _t("Bir kâtip çırağı için bundan ağır söz yoktur. Yahya düşünmeden pakete eğiliyor; sen o bir nefeste paketi elinden alıyorsun. Atlı mahmuzlayıp geceye karışıyor. Paketten senin ve annenin mektuplarının suretleri çıkıyor, bir de Manisa'ya yazılmış bir not.\n\nYahya titriyor: \"Ad… ad doğruydu, şehzadem.\" Yarın selamlıkta bu işi çözmelisin."),
    tr: { zeka: .5 }, j: [_t("Gece avluda kâtibin çırağı Yahya'yı en hassas yerinden, yazısından yakaladın. Paketi elinden aldın; atlı kaçtı."), "olay", ["casus", "sir"]] },
  Ahmed: { nasil: "yakala", t: _t("\"Yahya, anan nasıl oldu?\""),
    r: _t("Karanlıktan gelen ses yumuşacık; belki onun için daha korkunç. Paket elinden düşüyor. Atlı mahmuzlayıp geceye karışıyor. Yahya duvarın dibine çöküyor: \"Şehzadem… siz anamı nereden biliyorsunuz?\"\n\n\"Ben herkesin anasını sorarım,\" diyorsun. Yerden mektupların suretlerini topluyorsun. Yarın selamlıkta bu işi çözmelisin."),
    tr: { sosyal: .5 }, j: [_t("Gece avluda kâtibin çırağı Yahya'yı bir atlıya paket verirken buldun. Anasını sorunca paket elinden düştü; atlı kaçtı."), "olay", ["casus", "sir"]] },
  Orhan: { nasil: "yakala", t: _t("Atlının önüne atla!"),
    r: _t("At şaha kalkıyor; yelesine asılıyorsun. Atlı çamura yuvarlanıp yaya kaçıyor, atı sende kalıyor. Yerdeki paketten senin ve annenin mektuplarının suretleri çıkıyor, bir de Manisa'ya yazılmış bir not.\n\nYahya yerinden kıpırdayamamış bile. Yarın selamlıkta bu işi çözmelisin."),
    tr: { cesaret: .5, binicilik: .2 }, j: [_t("Gece avluda Manisa'dan gelen atlının önüne atladın. Kendi kaçtı, atı ve kâtibin çırağı Yahya'nın paketi sende kaldı."), "olay", ["casus", "sir"]] },
  Yakub: { nasil: "izle", t: _t("Kapının öbür yanına bir çakıl at"),
    r: _t("Çakıl taşa değiyor; ikisi birden sese dönüyor. O bir nefeste paketten bir kâğıt çekip gölgene geri dönüyorsun. Atlı bir kâğıt eksikle gidiyor, Yahya'nın avucunda bir kese kalıyor.\n\nKesenin peşinden kâtiplerin odasına kadar gidiyorsun; gevşek bir tahtanın altına giriyor. Artık elinde Yahya'nın yazısı var, onun ise bir şeyden haberi yok. Yarın selamlıkta bu işi çözebilirsin."),
    tr: { gozlem: .6 }, j: [_t("Gece avluda bir çakılla Yahya'yı da atlıyı da kandırdın; paketten bir kâğıt aldın. Hiçbirinin haberi yok."), "gozlem", ["casus", "sir"]] },
});
// son: hangi yola çıktığı (cift: artık sana çalışıyor · af: bağışlandı)
const CIFT = _t("Kâtibin çırağı Yahya artık sana çalışıyor: Manisa'ya senin istediğin haberler gidecek, oradan gelen her şey de önce sana.");
kendiEkle("casus3", {
  Korkud: { son: "cift", t: _t("\"Otur, Yahya. Manisa'ya yazdıklarını bir de bana yaz.\""),
    r: _t("Yahya yazıyor, yazıyor; gözyaşı iki yerde mürekkebi dağıtıyor. Kâğıt kuruyunca katlayıp kitabının arasına koyuyorsun.\n\n\"Bu bende durdukça sen de doğru duracaksın. Manisa'dan ne gelirse önce bana,\" diyorsun.\n\nYahya elini öpüyor: \"İçindeki yanlışları da düzelteyim mi, şehzadem?\" İster istemez gülüyorsun."),
    tr: { zeka: .4, siyasi: .7 }, j: [CIFT, "olay", ["casus", "sir"]] },
  Ahmed: { son: "cift", t: _t("\"Önce anana gidelim, Yahya. Hekimi de alalım.\""),
    r: _t("Aşağı mahallede rutubetli bir oda, sönmüş bir mangal. Hekim Mahmud Efendi kadının nabzını tutuyor: \"İlacı var, şehzadem. Geç kalmamışız.\"\n\nYahya kapının dışında yere oturmuş, yüzünü saklıyor: \"Manisa bana akçe verdi, şehzadem. Siz anamı verdiniz.\" Bundan sonra oradan ne gelirse önce sana getirecek."),
    tr: { sosyal: .8, siyasi: .3 }, j: [CIFT, "olay", ["casus", "sir"]] },
  Orhan: { son: "af", t: _t("\"Hasta anası olana el kaldırmam. Sen o ağanın adını ver!\""),
    r: _t("Yahya adı fısıldıyor. Mehmed Efendi'ye dönüp tek satırlık bir mektup yazdırıyorsun: \"Ağa, merak ettiğini bana sor. Kapım açık.\" Altına mührünü basıyorsun.\n\nO mektuba cevap gelmeyecek; ama saraydan bir daha mektup da eksilmeyecek. Yahya gözünü silmeyi unutup kapıya koşuyor: \"Anama haber vereyim, şehzadem!\""),
    tr: { cesaret: .6, sosyal: .3 }, itb: [2, _t("Saraydaki kulağı buldun:")], j: [_t("Kâtibin çırağı Yahya'yı bağışladın; onu tutan Manisalı ağaya da açık bir mektup yolladın. Sarayın kulağı kapandı."), "olay", ["casus", "sir"]] },
  Yakub: { son: "cift", t: _t("\"Kalk, Yahya. Bundan sonra paketi ben hazırlarım.\""),
    r: _t("Yahya'nın gözyaşı yarıda kesiliyor. Başını kaldırıyor: \"Siz mi, şehzadem?\"\n\n\"Manisa beni dinlediğini sansın,\" diyorsun. İlk paketi o akşam kendi elinle kapatıyorsun: içinde üç doğru, bir küçük yalan var. Doğrular, yalanı taşısın diye."),
    tr: { gozlem: .4, siyasi: .8 }, j: [CIFT, "olay", ["casus", "sir"]] },
});

// ============================================================ Çırak Ali'nin borcu (yol: sonrasında Ali'nin nasıl karşılayacağı)
kendiEkle("ali1", {
  Korkud: { yolu: "zarci", dk: 30, t: _t("\"Zarı bana göster, Ali. Önce şunun hesabına bakalım.\""),
    r: _t("Kara Mahmud'un tezgâhında zarını yüz kere atıp yazıyorsun: altı, kırk üç kere gelmiş.\n\n\"Bu hesabı kadı da okuyabilir,\" diyorsun.\n\nKara Mahmud kâğıda değil, yüzüne bakıyor ve borcu siliyor. Dönerken Ali parmaklarıyla sayıyor: \"Kırk üç altı… Bana bir tanesi bile gelmedi, şehzadem!\""),
    tr: { zeka: .5, siyasi: .1 }, j: [_t("Kara Mahmud'un zarını yüz kere atıp yazdın; hilesi sayıdan belli oldu. Ali'nin borcu silindi."), "olay", ["ali"]] },
  Ahmed: { yolu: "ode", dk: 30, t: _t("\"Kırk akçe bir kişiye ağırdır, Ali. Kırk kişiye hafif.\""),
    r: _t("Bahçeden mutfağa, ahırdan kapıya dolaşıyorsun; her kapıdan bir akçe. Seyis Hasan iki tane veriyor: \"Biri geçen yılki borcum.\" Akşama Ali'nin avucunda kırk bir akçe var.\n\n\"Fazlası sende kalsın. Onu zarla değil, dostla kazandın,\" diyorsun.\n\nAli ağlıyor mu, gülüyor mu, kendi de bilmiyor."),
    tr: { sosyal: .6 }, j: [_t("Çırak Ali'nin borcunu saraydaki kırk kişiye böldün: kapı kapı dolaşıp birer akçe topladın."), "olay", ["ali"]] },
  Orhan: { yolu: "zarci", dk: 30, t: _t("\"Kara Mahmud'la güreşirim. Yenersem borç silinir!\""),
    r: _t("Kara Mahmud senin iki katın; çarşı etrafınızda halka oluyor. İlkinde sırtın yerde, ikincisinde de. Üçüncüde bacağına sarılıyorsun; koca adam bir hamam kubbesi gibi devriliyor.\n\nKara Mahmud yattığı yerden gülmeye başlıyor: \"Kırk akçe helal olsun, şehzadem! Beni yıllardır kimse deviremedi.\""),
    tr: { cesaret: .5, kuvvet: .3 }, itb: [1, _t("Çarşıda güreştin:")], j: [_t("Çırak Ali'nin borcu için Kara Mahmud'la güreştin. Üçüncüde yendin."), "olay", ["ali"]] },
  Yakub: { yolu: "zarci", dk: 30, t: _t("\"O zarı bana bir geceliğine bırak, Ali. Sana bir şey göstereceğim.\""),
    r: _t("Zarı tuzlu su dolu bir tasa bırakıyorsun. Zar dönüyor, duruyor; bir daha bırakıyorsun, yine aynı yüz üstte.\n\n\"İçinde kurşun var. Sen zarla oynamamışsın, Ali,\" diyorsun.\n\nO ikindi Kara Mahmud'un tezgâhında su dolu bir tas duruyor, içinde kendi zarı. Yanında kimse yok, not da yok. Akşama borç da kalmıyor."),
    tr: { gozlem: .5, siyasi: .1 }, j: [_t("Kara Mahmud'un hileli zarını su dolu bir tasta tezgâhına bıraktın. Ali'nin borcu silindi."), "olay", ["ali"]] },
});

// ============================================================ akşam sofrası: "O gün sen nerede duracaksın?"
// gelecek_baba: ilk akşam, baban da sofrada · gelecek_2: baban yolda · gelecek_3: baban padişah (scenes.js futureQuestion)
kendiEkle("gelecek_baba", {
  Korkud: { t: _t("\"Kütüphanede. Murad'ın bir sorusu olursa kapım açık.\""),
    r: _t("Baban kahkahayı basıyor: \"Padişah kütüphaneye gitmez, oğlum; kitabı ayağına getirtir.\"\n\nAnnen şerbetini bırakıyor: \"Öyleyse kitabı getiren o olsun. Hangi sayfanın açılacağını getiren bilir.\""),
    tr: { zeka: .3 }, rel: [["anne", "saygi", 3], ["baba", "sevgi", 1]], kardes: 1 },
  Ahmed: { t: _t("\"Ağabeyim nerede yalnız kalırsa orada.\""),
    r: _t("Babanın gülüşü yavaşça siliniyor: \"Padişah her yerde yalnızdır, oğlum.\"\n\nAnnen elini elinin üstüne koyuyor: \"Öyleyse çok yol yürüyeceksin.\""),
    tr: { sosyal: .3 }, rel: [["anne", "sevgi", 3], ["baba", "guven", 1]], kardes: 1 },
  Orhan: { t: _t("\"Önünde! Ok gelirse önce bana gelsin.\""),
    r: _t("Baban bıyık altından gülüyor: \"Önünde duran, manzarasını da kapatır, oğlum. Ama niyetini duydum.\"\n\nAnnen gülmüyor: \"Ben iki oğul doğurdum. Bir oğul, bir kalkan değil.\""),
    tr: { cesaret: .3 }, rel: [["anne", "sevgi", 2], ["baba", "saygi", 2]], kardes: 1 },
  Yakub: { t: _t("\"Ağabeyimin göremediği yerde.\""),
    r: _t("Babanın kaşları kalkıyor: \"Bunu ona da söyledin mi?\"\n\n\"Siz söylemezseniz bilmeyecek,\" diyorsun.\n\nBaban bir an susuyor, sonra bir kahkaha atıyor. Annen gülmüyor; kâseni kendi eliyle dolduruyor."),
    tr: { gozlem: .3 }, rel: [["anne", "guven", 2], ["baba", "saygi", 2]] },
});
kendiEkle("gelecek_2", {
  Korkud: { t: _t("\"Bir kitap yazarım. İçinde ikimiz de oluruz.\""),
    r: _t("Annen başını iki yana sallıyor: \"Kitabı kazanan yazdırır, oğlum.\"\n\n\"Ben yazdırmam, yazarım,\" diyorsun.\n\nAnnen kandile bakıyor, sonra sana: \"Öyleyse onu bitirecek kadar yaşa.\""),
    tr: { zeka: .3 }, rel: [["anne", "sevgi", 2], ["anne", "saygi", 1]], kardes: 1 },
  Ahmed: { t: _t("\"Kapısında. Dışarıda üşüyen var mı, ona bakarım.\""),
    r: _t("Annen elini yanağına koyuyor: \"Kapıda duran, içeridekini de dışarıdakini de görür. Güzel yer seçtin, oğlum. Yalnız rüzgârı çoktur.\""),
    tr: { sosyal: .3 }, rel: [["anne", "sevgi", 3]], kardes: 1 },
  Orhan: { t: _t("\"Nerede kavga varsa orada, anne!\""),
    r: _t("Annen kaşlarını kaldırıyor: \"Ya kavga senin yüzünden çıkarsa?\"\n\nAğzın açık kalıyor. Annen tabağına en büyük lokmayı koyuyor: \"Önce doy, sonra bunu düşün.\""),
    tr: { cesaret: .3 }, rel: [["anne", "sevgi", 2]] },
  Yakub: { t: _t("\"Herkes nerede duruyor, ona bakarım. Boş kalan yere geçerim.\""),
    r: _t("Annen tespihini çevirmeyi bırakıyor: \"Ya boş yer kalmazsa?\"\n\n\"O zaman birinin yeri değişecek demektir,\" diyorsun.\n\nAnnen yavaşça gülümsüyor: \"Bunu senden duymak iyi geldi. Başkası duymasın.\""),
    tr: { siyasi: .3 }, rel: [["anne", "saygi", 3], ["anne", "guven", 1]] },
});
kendiEkle("gelecek_3", {
  Korkud: { t: _t("\"Kitaplarda padişah kardeşine ayrılmış bir yer aradım. Bulamadım.\""),
    r: _t("Annenin elleri havada kalıyor. Hizmetkârlar duvar gibi susuyor.\n\nAnnen sonunda konuşuyor: \"Kitaplarda yoktur. O yeri ben bulacağım.\""),
    tr: { zeka: .2, siyasi: .2 }, rel: [["anne", "sevgi", 3], ["anne", "sadakat", 2]] },
  Ahmed: { t: _t("\"Önce ona sarılırım, anne. Sonrasını o gün düşünürüz.\""),
    r: _t("Annen acı acı gülümsüyor: \"Padişaha sarılınmaz, oğlum. Eteği öpülür.\"\n\n\"Ben önce sarılırım, sonra öperim,\" diyorsun.\n\nAnnenin gözleri doluyor: \"Sakın unutma bunu. O da unutmasın.\""),
    tr: { sosyal: .3 }, rel: [["anne", "sevgi", 4]], kardes: 1 },
  Orhan: { t: _t("\"Ordunun başında, anne. Murad otursun, seferi ben yaparım!\""),
    r: _t("Annen hizmetkârlara bakıyor; ikisi birden çıkıyor. Kapı kapanınca annen sesini alçaltıyor: \"Bu sözü bir daha yüksek sesle söyleme, oğlum. Ordusu olan kardeş, hiçbir padişahı uyutmaz.\""),
    tr: { cesaret: .3, siyasi: .1 }, rel: [["anne", "guven", 2]] },
  Yakub: { t: _t("\"O gün değil, ondan bir gün önce nerede duracağım önemli.\""),
    r: _t("Annen kâsesini öyle yavaş bırakıyor ki ses çıkmıyor: \"Sen kaç yaşındasın?\" Cevabını beklemiyor: \"O bir gün önceyi bana da haber ver.\""),
    tr: { siyasi: .3, gozlem: .1 }, rel: [["anne", "saygi", 3], ["anne", "guven", 1]] },
});

// ============================================================ akşam sofrası: "Yarın ne yapacaksın bakalım?" (söz: ertesi akşam sorulur)
kendiEkle("soz_0", {
  Korkud: { k: "kitap", t: _t("\"Bir kitap okuyacağım. Yemek yemeyi de unutmayacağım.\""),
    r: _t("Annen parmağını kaldırıyor: \"İkincisine söz ver. Birincisi nasıl olsa olur.\"") },
  Ahmed: { k: "at", t: _t("\"Kırat'a havuç götüreceğim. Söz verdim, bekliyor.\""),
    r: _t("Annen gülüyor: \"Ata verdiğin sözü bana da veriyor musun?\"\n\n\"İkinize birden,\" diyorsun.\n\nAnnen elini sıkıyor: \"Tutmazsan ikimizi birden üzersin, haberin olsun.\"") },
  Orhan: { k: "talim", t: _t("\"Ferhad Ağa'yı bir kere olsun yere sereceğim!\""),
    r: _t("Annen hiç acele etmeden şerbetini içiyor: \"Yarın akşam bu sofraya kim topallayarak gelecek, göreceğiz.\"") },
  Yakub: { k: "ders", t: _t("\"Hocamın dersine gideceğim. Ne soracağını da biliyorum.\""),
    r: _t("Annen başını yana eğiyor: \"Nereden biliyorsun?\"\n\n\"Kitabındaki kurdeleden. Üç gündür aynı sayfada,\" diyorsun.\n\nAnnen dudağını ısırıyor: \"Hocana söyle, kurdelesini saklasın.\"") },
});
kendiEkle("soz_1", {
  Korkud: { k: "ders", t: _t("\"Hocama bir soru hazırladım. Cevabını bilmiyorsa ders benim.\""),
    r: _t("Annen merakla eğiliyor: \"Ya biliyorsa?\"\n\n\"O zaman iki ders kazanmış olurum,\" diyorsun.\n\nAnnen kâseni dolduruyor: \"Öyleyse ye. İki ders uzun sürer.\"") },
  Ahmed: { k: "talim", t: _t("\"Talime çıkacağım. Bali'ye fazla sert vurmuştum, sıra onda.\""),
    r: _t("Annen içini çekiyor: \"Barışmanın başka yolu yok mu?\"\n\n\"Talim meydanında yok,\" diyorsun.\n\nAnnen hizmetkâra dönüyor: \"Yarın akşam sofraya merhem de koyun.\"") },
  Orhan: { k: "at", t: _t("\"Kırat'ı yıkayacağım. Daha doğrusu o beni yıkayacak.\""),
    r: _t("Annen hizmetkâra dönüyor: \"Yarın akşam kapıya iki havlu koyun. Biri ata.\"") },
  Yakub: { k: "kitap", t: _t("\"Kütüphanede bir kitap okuyacağım. Adını söyleyemem.\""),
    r: _t("Annen gözlerini kısıyor: \"Yasak mı?\"\n\n\"Hayır. Abdi Efendi onu fıkıh kitabının cildine saklıyor. Demek iyi kitap,\" diyorsun.\n\nAnnen kahkahasını tutamıyor: \"Bitirince bana da getir.\"") },
});

// ============================================================ akşam sofrası: annenin soruları (0 yalan söyleyen dost · 1 kırılan kâse · 2 iki ağa, bir köy)
kendiEkle("ikilem_0", {
  Korkud: { t: _t("\"Kelile ile Dimne'den bir masal anlatırım. Yalancı hangisi, kendi bulsun.\""),
    r: _t("Annen gülüyor: \"Zavallı dost. Yalan söylediğine yalnız pişman olmaz, uykusuz da kalır.\""),
    tr: { zeka: .3 } },
  Ahmed: { t: _t("\"Güldürürüm. Gülen insan doğruyu ağzından kaçırır.\""),
    r: _t("Annen gözlerini kısıyor: \"Bunu bana da yapıyorsun, değil mi?\"\n\nKendini tutamayıp gülüyorsun. Annen kaşığını sana doğru sallıyor: \"İşte, cevabımı aldım.\""),
    tr: { sosyal: .3 }, rel: [["anne", "sevgi", 1]] },
  Orhan: { t: _t("\"Kızarım, bağırırım, akşama unuturum.\""),
    r: _t("Annen içini çekiyor: \"Baban da öyledir. O unutunca ben hatırlatırım.\""),
    tr: { cesaret: .2, sosyal: .1 }, rel: [["anne", "sevgi", 1]] },
  Yakub: { t: _t("\"Ona bir daha sır vermem. Yalanını da saklarım; lazım olur.\""),
    r: _t("Annen kâsesini bırakıyor: \"Bunu kimden öğrendin?\"\n\n\"Senden, anne,\" diyorsun.\n\nAnnen kızmıyor. Kızmaması daha tuhaf."),
    tr: { siyasi: .2, gozlem: .2 }, rel: [["anne", "guven", 1]] },
});
kendiEkle("ikilem_1", {
  Korkud: { t: _t("\"Kenetçiye götürürüm. Kenetli kâsenin iki hikâyesi olur.\""),
    r: _t("Annen kendi kâsesini çevirip altını gösteriyor; üç küçük kenet var: \"Bunu da büyükannen Hürrem kırmıştı.\""),
    tr: { sabir: .3 }, rel: [["anne", "sevgi", 1]] },
  Ahmed: { t: _t("\"Ben de bir tane kırarım, yalnız kalmasın.\""),
    r: _t("Annen kâseni önünden çekiyor: \"Sakın! Sana kâse mi dayanır?\"\n\nKapıdaki hizmetkâr eliyle ağzını kapatıyor; omuzları sarsılıyor."),
    tr: { sosyal: .4 } },
  Orhan: { t: _t("\"Kâseleri zaten ben kırarım. Hizmetkâra sıra gelmez.\""),
    r: _t("Annenin gözleri büyüyor: \"Geçen kışki üç kâse de sendin demek.\"\n\nBirden çorban sana çok ilginç geliyor."),
    tr: { cesaret: .3 }, rel: [["anne", "sevgi", 1]] },
  Yakub: { t: _t("\"Kırana değil, neye takıldığına bakarım. Halının ucu hep kıvrık.\""),
    r: _t("Annen eğilip bakıyor; halının ucu gerçekten kıvrık: \"Ben de bir yıldır kızlara söyleniyorum.\""),
    tr: { gozlem: .4 }, rel: [["anne", "guven", 1]] },
});
kendiEkle("ikilem_2", {
  Korkud: { t: _t("\"İkisine de köyün adı nereden geliyor diye sorarım. Bilen alır.\""),
    r: _t("Annen çenesini eline dayıyor: \"Ya ikisi de bilmezse?\"\n\n\"O zaman köy, adını bilenlerin kalsın,\" diyorsun.\n\nAnnen gülümsüyor: \"Köylüler bu cevaba bayılır. Ağalar bayılmaz.\""),
    tr: { zeka: .2, siyasi: .2 } },
  Ahmed: { t: _t("\"İkisini de köye misafir yollarım. Köylü kime sofra kurarsa onun.\""),
    r: _t("Annen kahkahayı basıyor: \"Bunu babana yazacağım. Dener, bilirim.\""),
    tr: { sosyal: .4 }, rel: [["anne", "sevgi", 1]] },
  Orhan: { t: _t("\"İkisini de güreştiririm! Yenen köyü alır, yenilen suyunu taşır.\""),
    r: _t("Annen başını iki yana sallıyor: \"Kadı efendi duymasın. Mahkemeye minder sermeye kalkarsın sen.\""),
    tr: { cesaret: .4 } },
  Yakub: { t: _t("\"Köy için değil, köyün suyu için dövüşürler, anne.\""),
    r: _t("Annen sana dönüyor: \"Sudan söz eden kim?\"\n\n\"Kimse. Ama kuru tarla için bu kadar bağırılmaz,\" diyorsun.\n\nAnnen sesini alçaltıyor: \"Ağalar bir daha gelirse, kapının arkasında dur da dinle.\""),
    tr: { gozlem: .3, siyasi: .2 }, rel: [["anne", "guven", 1]] },
});

// ============================================================ babanın akşamı (gece.js TALKS'un dört sorusu; her şehzade kendi sorusuyla karşılaşır)
kendiEkle("baba_0", {
  Korkud: { t: _t("\"Gülistan'da takıldım, baba. Sadi susmayı övüyor ama sayfalarca konuşuyor.\""),
    r: _t("Baban kahkahayı basıyor: \"Şairler böyledir, oğlum. Susmayı en çok öven, en geç susandır. Git, bunu hocana da sor; cevap bulamazsa bana haber yolla.\""),
    rel: [["sevgi", 2], ["saygi", 1]], tr: { zeka: .25 } },
});
kendiEkle("baba_1", {
  Yakub: { t: _t("\"Önce onun mektubunu bir daha okurdum. Yazdığını değil, yazmadığını.\""),
    r: _t("Baban mektubu yeniden açıyor, uzun uzun bakıyor: \"Herkesi sormuş, beni sormamış. Bunu mu gördün? Ben de gördüm, oğlum. Keşke sen görmeseydin.\""),
    rel: [["guven", 2], ["saygi", 1]], tr: { gozlem: .25 } },
});
kendiEkle("baba_2", {
  Ahmed: { t: _t("\"İkisini de bir sofraya oturturdum. Aynı tastan yiyen, kolay yalan söyleyemez.\""),
    r: _t("Baban dilekçeyi dizine bırakıp gülüyor: \"Kanunnamede böyle bir madde yok, oğlum. Ama olsaydı, kavgaların yarısı daha sofrada biterdi.\""),
    rel: [["sevgi", 2], ["guven", 1]], tr: { sosyal: .25 } },
});
kendiEkle("baba_3", {
  Orhan: { t: _t("\"Öne ilk ben koştuğum için.\""),
    r: _t("Baban pencereden dönüp sana bakıyor: \"Önden koşan yorulur, oğlum. Ama arkasına bakmasına gerek kalmaz; hepsi oradadır.\""),
    rel: [["saygi", 2], ["sevgi", 1]], tr: { cesaret: .25 } },
});

// ============================================================ çarşıda muhtesiple teftiş (sehir.js TEFTIS: 0 ekmek · 1 et · 2 kumaş); it: itibar
kendiEkle("teftis_0", {
  Korkud: { t: _t("\"Narh defterini getirin. Unun narhıyla ekmeğinkini yan yana okuyalım.\""),
    r: _t("Muhtesip Hüseyin Ağa defteri açıyor. Ekmeğin narhı kıştan kalma, unun narhı geçen aydan; iki satırın birbirinden haberi yok.\n\nHüseyin Ağa sakalını sıvazlıyor: \"Fırıncı somunu küçültmüş, biz de defterin başında uyumuşuz, şehzadem. İkisini de düzelteceğim.\""),
    tr: { zeka: .3, siyasi: .2 }, it: 2 },
  Ahmed: { cost: 10, t: _t("\"Eksik somunların hepsini ben alıyorum. Yarınkiler tam olsun.\" (10 akçe)"),
    r: _t("Somunları kapıya dizip çocuklara dağıtıyorsun; sokağın öbür ucundan koşup gelenler var.\n\nFırıncı terazisini çıkarıp dükkânının önüne asıyor: \"Bundan sonra burada tartacağım, şehzadem. Herkes görsün.\""),
    tr: { sosyal: .5 }, it: 1 },
  Orhan: { t: _t("\"Değirmenci nerede oturuyor? Yürüyün!\""),
    r: _t("Değirmenci seni görünce kapıyı kapatmaya çalışıyor; ayağın çoktan eşikte. Ambarda kırk çuval un var.\n\n\"Nemlenmesin diye sakladım, şehzadem,\" diyor değirmenci.\n\n\"Öyleyse çarşıda kurusun,\" diyorsun.\n\nİkindi olmadan kırk çuval fırınların önüne diziliyor."),
    tr: { cesaret: .4, siyasi: .1 }, it: 2 },
  Yakub: { t: _t("\"Önlüğünde hiç un yok. Bu ekmeği kim yoğurdu?\""),
    r: _t("Fırıncı önlüğüne bakıyor, söyleyecek söz bulamıyor. Ekmeği değirmenci kendi evinde yaptırıyor, fırıncıya yalnız sattırıyormuş; küçülten de oymuş.\n\nMuhtesip ağır ağır sana dönüyor: \"On yıldır teraziye bakıyorum, şehzadem. Önlüğe bir kere bakmadım.\""),
    tr: { gozlem: .5, siyasi: .1 }, it: 2 },
});
kendiEkle("teftis_1", {
  Korkud: { t: _t("\"Narhta yol parası da sayılır. Bu defterde neden yok?\""),
    r: _t("Muhtesip defteri iki kere baştan sona karıştırıyor; yol parası gerçekten yazılmamış.\n\nKasap bıçağını tezgâha bırakıyor: \"On yıldır söylüyorum, kimse yazmadı. Demek okuyan biri de varmış.\""),
    tr: { zeka: .3, siyasi: .3 }, it: 2 },
  Ahmed: { t: _t("\"Bu adam Afyon'dan yürümüş. Ayağına bir bakın.\""),
    r: _t("Kasabın çarıkları delik, topukları sargılı. Alıcı bağırmayı kesiyor; parayı uzatıp üstünü istemiyor. Kasap geri itiyor. Kese ikisinin arasında üç kere gidip geliyor.\n\nMuhtesip sonunda patlıyor: \"Yeter! Kavga ederken daha çabuk anlaşıyordunuz!\""),
    tr: { sosyal: .4, gozlem: .1 }, it: 1 },
  Orhan: { t: _t("\"Kâtip niye etsin? O çobanlığı bir gün ben ederim!\""),
    r: _t("Kasabın kalan koyunlarını şehir kapısından ağıla kadar sen güdüyorsun. Üçü kaçıyor; birini omzunda geri getiriyorsun, çarşının bütün çocukları peşinde.\n\nKasap avucuna bir akçe koyuyor: \"Çobanın gündeliği, şehzadem. Narhı budur.\""),
    tr: { cesaret: .2, dayaniklilik: .3 }, it: 1, akce: 1 },
  Yakub: { t: _t("\"Narhı yazan kâtip etini nereden alıyor?\""),
    r: _t("Herkes önce birbirine, sonra karşı dükkâna bakıyor: oradaki kasap kâtibin kayınbiraderi. Koyununu Kütahya'dan alır, yol parası da vermez.\n\nKarşıdaki kasap birden tezgâhını silmeye başlıyor. Muhtesip defterini kapatıyor: \"Bu narhı yeniden yazacağız, şehzadem. Bu sefer ben de başında duracağım.\""),
    tr: { gozlem: .4, siyasi: .2 }, it: 2 },
});
kendiEkle("teftis_2", {
  Korkud: { t: _t("\"Bursa'nın arşınıyla bizimki bir mi? Yan yana koyun.\""),
    r: _t("Handaki Bursalı bir yolcunun arşını getiriliyor. İki değnek yan yana konunca dükkân susuyor: arada bir parmak var, kırk arşında iki arşına yakın eder.\n\nKumaşçı mektubu öpüp başına koyuyor: \"Kimse yalan söylememiş, şehzadem. Değnekler söylemiş.\""),
    tr: { zeka: .5 }, it: 2 },
  Ahmed: { t: _t("\"Bu toptan alan oldu mu? Neye yetmedi?\""),
    r: _t("Kalabalıktan bir kadın elini kaldırıyor: \"Kızımın düğününe aldım, şehzadem. Üstüne yetti, eteğine yetmedi.\"\n\nKumaşçı merdivene çıkıp en üst raftan bir top daha indiriyor: \"Bursa'yla ben hesaplaşırım. Düğün beklemez.\""),
    tr: { sosyal: .5 }, it: 1 },
  Orhan: { t: _t("\"Tüccarı Bursa'dan getirin, topunu kendi ölçsün!\""),
    r: _t("Muhtesip gülmemek için öksürüyor: \"Bir haftayı bulur, şehzadem.\"\n\n\"Bir hafta beklerim,\" diyorsun.\n\nBunu duyan kumaşçılar akşama kadar kendi toplarını ölçüyor. Dört dükkânda dört kısa top daha çıkıyor."),
    tr: { cesaret: .3, siyasi: .2 }, it: 1 },
  Yakub: { t: _t("\"Topun öbür ucunu gösterin.\""),
    r: _t("Öbür uçtaki kesik yeni; iplikleri daha sararmamış. Kumaşçı önce kumaşa bakıyor, sonra çırağına.\n\nÇırak başını eğiyor: \"Anama yelek diktim, ağam. Kışlığı yoktu.\" Kumaşçı yutkunuyor: \"İsteseydin verirdim be oğlum.\" Muhtesip defterine hiçbir şey yazmıyor."),
    tr: { gozlem: .5, sosyal: .1 }, it: 1 },
});

// ============================================================ Sokollu Paşa'ya bir şey yolla (sokollu.js): sev, guv: Paşa'nın sevgisi ve güveni; ani: günlük satırı
kendiEkle("sokollu", {
  Korkud: { t: _t("Kendi elinle kopya ettiğin eski nehir haritasını yolla"),
    r: _t("Harita, yağlı beze sarılıp yola çıktı. Üç gün sonra bir satır geldi: \"Duvarıma astım. Gelen elçiler önce ona, sonra bana bakıyor.\""),
    tr: { zeka: .4 }, sev: 4, guv: 4, ani: _t("Sokollu Paşa'ya kendi elinle kopya ettiğin bir nehir haritası yolladın.") },
  Ahmed: { t: _t("Ona yalnız şunu sor: \"İyi misin, enişte?\""),
    r: _t("Üç gün sonra gelen cevap, gece yazılmış gibi eğriydi: \"Yorgunum. Bunu ilk defa yazıyorum. Mektubu yak.\" Mektubu yakıyorsun; o iki satır aklında kalıyor."),
    tr: { sosyal: .4 }, sev: 6, guv: 4, ani: _t("Sokollu Paşa'ya yalnız iyi olup olmadığını sordun.") },
  Orhan: { t: _t("Kırdığın tahta kılıcı yolla: \"Demirini ne zaman verirsiniz, enişte?\""),
    r: _t("Üç gün sonra uzun bir paket geldi. İçinden boş bir kın çıktı, yanında da tek satır: \"Önce bunu doldurmayı hak et.\""),
    tr: { cesaret: .4 }, sev: 5, guv: 2, ani: _t("Sokollu Paşa'ya kırdığın tahta kılıcı yolladın; karşılığında boş bir kın geldi.") },
  Yakub: { t: _t("Üstünde yalnız mührün olan boş bir kâğıt yolla"),
    r: _t("Üç gün sonra Paşa'dan da boş bir kâğıt geldi; mührü iki kere basılmıştı. Kâtip kâğıdı ışığa tutuyor: \"Bu ne demek, şehzadem?\"\n\n\"Anlaştık demek,\" diyorsun."),
    tr: { siyasi: .4 }, sev: 2, guv: 8, ani: _t("Sokollu Paşa'ya üstünde yalnız mührün olan boş bir kâğıt yolladın. O da sana boş bir kâğıt yolladı.") },
});
