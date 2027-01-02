# Empeira

**Yapımcılar:** Şeref Ali Kalaycı ve Kerem Kaya

16 Eylül 1566'da, Kütahya'daki şehzade sarayında başlayan 2D hayat ve hanedan simülasyonu. Oyuncu, Şehzade Selim ile Nurbanu'nun 16 yaşındaki küçük oğlu, Murad'ın öz kardeşidir. İlk gece saraya gizli bir ulak gelir, ertesi sabah baba açıklama yapmadan saraydan ayrılmıştır. Telefonda yatay oynanır, bilgisayarda kendi düzeniyle açılır.

## 0.9'da neler var

- Başlık ekranı (Devam et, Yeni oyun, Ayarlar, Hakkında) ve ayarlar: ses, büyük yazı, saat hızı.
- **Saray haritası** (Saray sekmesi): kuşbakışı Kütahya sarayı, on mekân, saate göre ışık, kimin nerede olduğu. Bir yere dokun, bilgi panelini gör, "Git" ile yürü; yürüme süresi mesafeye göre geçer.
- Mekânlar ve sahneleri: odan (mektup, pencere, dinlenme, uyku), annenin dairesi (sohbet; 19:00–19:30 arası sofra), hamam, ders odası (Arapça ve Kur'an, Tarih, Şiir ve hat; cuma ders yok), kütüphane (beş kitap, saatle ilerleme), talim meydanı (ok atma mini oyunu, Ferhad Ağa ile kılıç talimi, koşu), ahır (atın Kırat, bağ), avlu ve kapı, selamlık.
- **Hikâye ve hedefler**: Bölüm 1 "Kütahya'da bir güz", Bölüm 2 "Sessiz saray" (babanın nereye gittiğini dört ipucundan ikisiyle çöz), Bölüm 3 "Yeni padişahın oğlu" (5. günde gelen haber). Hedefler Bugün sekmesinde.
- **Mektuplar**: Murad'a ya da İsmihan'a üç ayrı tonda yaz; cevap 3–5 gün sonra sabah 09:00'da gelir, Günlük sekmesinde okunur.
- **Akçe ve Çarşı**: Oyun içi para akçedir. Her sabah 07:00'de harçlık gelir (3. bölümde iki katı); hedefler (+15), kitap bitirmek (+10) ve talimde yüksek puan (Ferhad Ağa'dan 10–20) ödül verir. Çarşı sekmesinde saray tüccarı Hacı Ömer şunları satar:
  - Kıyafet: kaftanlar ve sorguç; giyilince portrede görünür.
  - Hediyeler: anneye, hocaya, Ferhad Ağa'ya, Yusuf Usta'ya verilir; ilişkiyi güçlendirir.
  - Kitaplar: kütüphaneye eklenir.
  - Talim ve at: yay, oklar, eyer, yulaf.
  - Yiyecek ve şifa: şerbet, helva, macun.
  - Hizmetler: atlı ulak.
  Hamamda tellak 5 akçe ister. Akçe şimdilik yalnızca oyunun içinde kazanılır.
- Kodla üretilen sesler (tık, çan, ok, sayfa, havuz suyu, kuş sesleri); dosya yok.
- 0.8'deki her şey sürer: akan saat ve duraklatma, zihinsel/bedensel yorgunluk, sağlık, uyku, günde en çok 30 dk gündüz dinlenmesi, otomatik kayıt, bahçe sahnesi, 19:00 aile sofrası. Enerji barı ve "Günü bitir" yoktur.
- Kayıt anahtarı `throne_save_v09`; 0.7/0.8 kayıtları (`throne_save_v07_1566`) ilk açılışta okunur.

## 2.84.0: Kapan

- **Kapan:** payitahtta toptan mal pazarı. Kereste, taş, demir ve zahireyi altınla alır, fazlasını satarsın (Payitaht > Depo). Her ay sınırlı mal gelir, aldıkça pahalanır.
- **Eksiği al:** yapı, büyük eser, silah, at ve yoldaş sayfalarında kaynak yetmiyorsa eksik mal tek dokunuşla alınır.
- **Denge:** sandık ve şenlik ödülleri hazineyi şişirmiyor; altın azaldı, kereste ve taş arttı.
- **Güç sayısı:** padişahın kendi gücü devletin gücüne katıldı.

## 2.83.0: Saltanat yolu

- **Hikâye:** on bölüm. Her bölümde üç hedef ve ödül var; bölümün maketi 3B kitabın içinden yükselir.
- **Tek görev satırı:** üst çubukta sıradaki iş yazar. Dokununca işin yapılacağı ekrana gidersin.
- **Sandıklar:** her ay dört küçük iş, üç 3B sandık. Açmadığın sandık kaybolmaz, hazineye girer.
- **Şenlik:** her mevsimin kendi 3B şenliği, üç ödülü ve her yıl fayda veren bir hatırası var.
- **Zafer alayı:** kazandığın savaş ya da aldığın şehir için 3B alay düzenlenir, padişah alayın ortasında geçer.
- **Mevsimler:** harita, payitaht, çayır ve ordugâh bahar, yaz, sonbahar ve kışta ayrı görünür.
- **Düzeltme:** bir 3B ekrandan ötekine geçince eskisi artık her zaman kapanıyor.

## 2.82.0: Padişah ve kuşam

- **Padişah** sayfası açıldı: alttaki düğmeden kuşam, silah, has ahır, yoldaş, yüz ve gezinti (88 listesinin 63–69. maddeleri).
- Yirmi giyim parçası ve on silah; her biri 3B padişahın üstünde denenir, yaptırılır, onuncu seviyeye kadar yükseltilir. Silahları atölyedeki ustalar bir iki ayda döver.
- Altı soylu at, aylık idman ve eyer örtüleri. Payitahttaki Has Ahır büyüdükçe yeni atlar gelir.
- Saray kedisi, tazı, şahin ve pars: beslenir, seviye atlar, her birinin ayrı faydası vardır.
- Padişahın teni, sakalı, bıyığı ve gözü seçilir. Savaşta ve kuşatmada ordunun önünde seçtiğin padişah, seçtiğin atla durur; at artık bacaklarını atarak koşar.
- Çayır gezintisi: atla serbest dolaşma, on iki altın halka, atlanacak çitler. Ayda bir kez ödül verir.

## 2.81.1: Hazine sayfası düzeldi

- **Hazine sayfası düzeldi.** Yatay ekranda sayfa ince bir çizgiye sıkışıyor, vergiler ayarlanamıyordu. Payitaht'ın kaynak simgeleri aynı stil adını kullanıyormuş; adları ayrıldı.
- Padişahlığın 28 sayfası yatay telefonda (844×390) tek tek açılıp genişliği ölçüldü; hepsi yerini dolduruyor.

## 2.81.0: Devlet salonu: hükümdarlar, meclis, valiler, araştırma, çağ, keşif

- **Devlet salonu:** soldaki Devlet düğmesi üç boyutlu, çinili bir salona açılır. Altı sayfası var.
- **Devletler:** her hükümdar kendi kılığıyla karşında durur. Gücü, aranız ve sana olan tehdidi tek bakışta görünür. Hediye, ticaret, ittifak, casus, savaş ve haraç aynı yerden.
- **Haraç isteme:** güçlüysen barışta da haraç istersin. Reddederlerse aranız bozulur.
- **Devletler meclisi:** iki yılda bir elçiler toplanır. Konuyu sen seçer, kararsız elçileri ikna edersin.
- **Valiler:** eyaletin düzeni, geliri, şikâyeti ve bağlılığı dört çubukta. Valiyi değiştir, ferman yolla.
- **Araştırma ağacı:** Harp, Nizam ve İlim dallarında 18 araştırma.
- **Çağ atlama:** Kılıç, Kanun, Kalem ve Cihan çağı. Her çağda salondaki eser büyür, yeni yollar açılır.
- **Takvim:** bayram, ateşkes, ticaret, eğitim ve yapı tarihleri tek listede.
- **Keşif heyeti:** yedi uzak diyar, yolda bir karar, dönüşte altın ve nadir eşya.
- **Yatay ekran:** telefona kurulan oyun yatay açılır.

## 2.80.0: Kuşatma, kale savunması ve pehlivan meydanı

- **Kaynak yatakları:** haritada zahire, kereste, taş ve demir yatakları var. Kol gönder, yatağı tut, yükü getir.
- **Taktik kartları:** meydan ve deniz savaşına dört kart götürülür: kös, yaylım, kanat, ok yağmuru, metris, pusu, gülbank, humbara.
- **Komutan becerisi:** halka doldukça komutanın tek vuruşluk becerisi açılır. Üstte güç çubuğu, sonda yıldızlı zafer ekranı ve ganimet var.
- **Ordunun önünde padişah:** sefere kendin çıkarsan beyaz atınla, tuğların ve sancağınla savaş alanındasın.
- **Kuşatma:** sekiz gün, üç sur parçası. Topa tut, lağım patlat, metris kaz, hücuma kalk. Vurulan sur gözünün önünde yıkılır.
- **Kale savunması:** surların arkasındasın. Düşmanın niyeti önceden görünür: suru onar, top ateşi aç, kızgın yağ hazırla, huruç yap.
- **Pehlivan meydanı:** Ordugâh'ta on rakiplik güreş merdiveni. El ense, paça ve boyunduruk birbirini yener.

## 2.79.0: Ordugâh

- **Ordugâh: askerler ve komutanlar (88 özelliğin 38–52. maddeleri):** sol menüde yeni düğme. Yeniçeri, sipahi, topçu ve azap ocakları 3B olarak çadırların önünde durur; parmakla döndürülür.
- Her ocakta beş kademe var. Kademe, kuşam ve silah değişince 3B askerin kılığı da değişir. Eğitim sırası üç iş alır; asker bir üst kademeye çıkarılabilir.
- Her birliğin üç silahı ve dört zırhı var; demir ve altınla alınır, meydan, kuşatma ve dayanıklılığı değiştirir.
- Komutanlar tecrübe kazanıp seviye atlar, yıldız alır, üç dallı hüner ağacından yetenek seçer. Görevle açılan sekiz yardımcı komutan var.
- Ordu kurma ekranı: dört sürgü, serdar, yardımcı ve canlı güç sayısı; sahnede seçilen ordu dizilir.
- Savaşta ölenlerin bir kısmı artık yaralıdır; darüşşifada iyileşip ocağına döner.
- Devletin toplam gücü ve parçaları üst çubukta.

## 2.78.0: Payitaht: yükseltilen 3B başkent

- **Payitaht: yükseltilen 3B başkent (88 özelliğin 1–20 ve 23. maddeleri):** sol menüde yeni düğme. Saray, mahalle, çarşı, bıçkıhane, taş ocağı, demirhane, çiftlik, ambar, kışla, talimhane, cami, medrese, darüşşifa, has ahır ve surlar 10 seviyeye kadar büyür; ahşap, kesme taş ve kubbeli olmak üzere üç kılıktan geçer.
- Sarayın seviyesi öteki yapıların sınırıdır; her seviyenin şartı ekranda yazar. İki usta ekibi vardır (saray 5. seviyede üç), fazlası sıraya girer. Süren işte iskele yükselir, üstünde dolan halka ve kalan ay görünür.
- Yapılar kareli zemine parmakla yerleştirilir, döndürülür, taşınır. Altı süs yapısı, bulut altında dört kapalı semt, açılıp kapanan büyük kapı ve onarılan surlar.
- Dört büyük eser dört basamakta yükselir: su kemeri, taş köprü, liman, Kız Kulesi.
- Kereste, taş, demir, zahire: yapıların üstünde birikir, dokununca toplanır, ambar sınırı vardır.

## 2.77.0: Ordular ekranı ve keşif

- **Ordular ekranı:** gerçek şehir yerleriyle üç boyutlu sefer haritası. Orduna dokun, hedef şehre dokun; yol, varış ayı ve geçtiği topraklar görünür. Zamanı burada durdurup hızlandırabilirsin.
- **Bulutlu diyarlar ve keşif kolu:** uzak şehirler bulutların ardında. Keşif kolu gönderince bulutlar dağılır.
- **Komutan portreleri:** ordularının başındaki paşalar kenarda durur; dokununca o orduya gidersin.
- **Kazanma ihtimali:** hedef kartında yüzde ve kuşatmanın kaç ay süreceği yazar. Savaştaysan en kolay sınır şehri de gösterilir.
- **Birlikte sefer:** yakındaki ordular tek düğmeyle aynı hedefe gelir ve aynı ay varır.
- **Haber şeridi, eşkıya, küçük harita, pusula ve şehir arama.**

## 2.76.0: Sur şantiyesi, kuşatma ve onarım 3B'de

- **Sur şantiyesi**: suru yükseltince iskele kurulur, eski duvar iner, yenisi taş taş örülür. "Geç" ile atlanır. Bedel ve kural aynıdır.
- **Kuşatma ve onarım 3B'de**: İstanbul kuşatılınca düşman ordugâhı, toplar, çatlak ve gedik görünür; hasar, kuşatma kuralındaki sayının kendisidir. Kuşatma kalkınca iskele kurulur, duvar her ay onarılır.
- **Saray ay ay yükselir**: saray yapılırken yeni yapı geçen ay kadar yükselmiş görünür.
- Panelde ve düz haritada sur sağlamlığı ile onarım süresi yazar. Azaltılmış harekette aynı durum hareketsiz görünür.

## 2.75.0: 3B atlas ve İstanbul kasabası

- **3B atlas:** Harita düğmesi artık beş devletin adalarını üç boyutlu gösteren bir atlas açar: Osmanlı, Habsburg, Kırım, Venedik, Safevi. Tek parmak kaydırır, iki parmak yakınlaştırır ve döndürür.
- **İstanbul kasabası:** Surlar, Hasat ve ambar, Saray ayrı ayrı gelişir. Sağ panel şimdiki ve sonraki hâli, bedeli ve süreyi gösterir; yaptırınca yapı gözünün önünde kurulur. Saray Altın kubbe olunca kubbeler yaldızlanır.
- **Devletler:** bir adaya dokununca hükümdarı, ilişkisi, gücü ve elçi işleri (hediye, ticaret, ittifak, savaş, barış, haraç) tek panelde durur. Devletler arası çizgiler savaşı, ittifakı, ticareti ve tarafsızlığı renk, biçim ve simgeyle söyler.
- **Düz harita yerinde:** şehirler, ordular ve gemiler "Şehirler" düğmesindedir. Cihaz 3B açamazsa düz harita kendiliğinden açılır.
- Atlasın resimleri yalnız ekran ilk açılınca iner (yaklaşık 4,3 MB) ve sonraki sürümlerde yeniden inmez.
- Bedeller, süreler, kurallar ve kayıtlar değişmedi.

## 2.74.0: İnşa ve imar: yeni görünüm

- **Büyük yapılar yeni görsel ölçüye göre yeniden düzenlendi:** kamera dört aşamada aynı yerde durur, yalnız yapı ilerler: temel, duvar, kubbe, açılış. Açılışta kızıl halı, otağlar, sancaklar ve halk vardır.
- **Duran iş bakınca anlaşılır:** araba öküzsüz kalır, tezgâhlar boşalır, aralarda ot biter. Kasımda ve martta yağmur yağar, yerde su birikir; baharda ağaçlar çiçek açar.
- **Her eserin kendi çevresi var:** Tophane'de yanan ocaklar ve toplar, Kasımpaşa'da her gözde başka aşamada bir gemi, Yeni Odalar'da yeniçeriler ve kazanlar, Harem'de havuz ve lale bahçesi, Yeni Cami'de rıhtım ve çarşı.
- **İnşa ekranı:** sahne bütün sayfayı kaplar; üstte ad ve ilerleme, altta dört aşama, solda kalan ay ve gider, sağda Hızlandır.
- **İmar ekranı:** solda üç semt (Sur içi, Sur dışı, Rıhtım), altta yapı kartları, her arsanın üstünde hâlini söyleyen kısa etiket. Seçilen sahipli arsanın çevresine kızıl bezli ip çekilir.
- **Evler ve surlar:** taş alt kat, çıkmalı üst kat, boyalı kepenk; taş ve tuğla çizgili surlar; rıhtımda mahzenler.
- Fiyatlar, süreler, gelirler ve kayıtlar değişmedi.

## 2.73.0: yumuşak yüzler, çeşitli insanlar, okunabilir Türkçe yazılar ve 3B sahneler

- **Yüzler:** Herkesin yüzü yumuşadı: ince çizgiler, yuvarlak çene, sakin gözler, yanağa karışan sakal. Baş sağa sola dönünce göz, burun, bıyık ve ağız birlikte ve orantılı döner.
- **Arka plandaki insanlar:** Kıyafet, başlık, sakal, yaş ve duruş birbirinden farklı. Askerler, atlılar ve hanedanın çocukları da çeşitlendi.
- **3B sahneler (Kerem'in 2.72.0'ı ile birleşti):** Savaşlar, şantiyeler ve şehir imarı üç boyutlu. Deniz gerçek dalgalarla çizilir, batan gemi bütünüyle suya gömülür. Ayarlar › Oyun › 3B sahneler düğmesiyle kapatılabilir.
- **Ayarlar:** Üstte dört resimli bölüm (Ses, Dil ve yazı, Oyun, Ödüller). Her satırın resmi var, ses yüksekliği çubukla ayarlanır. Padişahlıktaki menüden de açılır.
- **Elçiler, Halk ve Tersane sayfaları** baştan çizildi: elçi konakları ve bayraklar, At Meydanı'nda halk, tezgâhta yükselen gemi.
- **Yazılar Türkçe:** Resimlerdeki eski yazıların yerini okunabilir Türkçe aldı: kapılar, duvarlar, fermanlar, mektuplar, mühürler, kitap sayfaları. Kara mühürlü mektubun altına şehzade kendi adıyla imza atar. Menülerdeki ve sahnelerdeki ağır Osmanlıca sözler sadeleşti. Mektup dillerinden Osmanlıca kalktı.
- **Ekran yönü:** Oyun ana ekrana eklenince dik de yatay da açılır; "Telefonu yan çevir" ekranı kalktı.
- **Simge:** Ana ekrandaki simge artık "Akşamüstü avlu" resmi.
- **Uzun saltanatlar:** Kapıya gelenler için 98 yeni hikâye ve 23 yeni yüz eklendi. Görülen bir sahne yıllarca tekrar gelmez.
- **Karagöz:** Gösteri kendiliğinden başlar; ikinci kez başlatan düğme kalktı.
- **Takvim:** Oyun 1 Rebiülevvel 974 günü başlar.

## 2.72.0: 3B sahneler

- **Savaşlar üç boyutlu**: kareli meydan, kara, deniz ve kuşatma savaşları 3B sahnede geçer. Kurallar, zar ve sonuçlar 2B ile aynıdır.
- **Dokuz büyük eser taş taş yükselir**: temel, duvar, kemer kalıbı, iskele, kubbe ve minare ilerledikçe görünür. Taşa dokunup işi hızlandırırsın.
- **Şehir imarı üç boyutlu**: evler, surlar, tarlalar, rıhtım, mevsimler ve her şehrin kendi yapısı. Arsaya dokun, kur, yükselişini izle.
- **Ayarlar › Oyun › 3B sahneler**: istemezsen kapat; 3B çizemeyen cihazda oyun kendiliğinden 2B açılır.
- Arkadaşının eklediği 62 yeni dert, 23 yeni kişi, 18 paşa ve 18 şehir hikâyesi oyunda.

## 2.71.0: baştan çizilen saray, şehir ve geceler; adı yeniden Empeira

- **Ad:** Oyunun adı her yerde yeniden Empeira (başlık, sekme, menüler, Premium; Türkçe ve İngilizce). Kayıtlar olduğu gibi açılır.
- **Giriş ekranı:** Akşam vakti Kütahya: tepede kale, yamaçta ışıkları yanan evler, Ulu Cami, önde atının üstünde şehzade ve fenerli yaveri. Yazı ekranın tam ortasında.
- **Şehzade sarayı:** Avlu, oda, annenin dairesi, selamlık, dershane, kütüphane, mutfak, hamam, şifahane, ahır, bahçe, talim meydanı ve okmeydanı baştan çizildi. Resim, o gün okuduğun yazıda ne varsa onu gösterir; mevsime ve saate göre değişir.
- **Kütahya:** Saray haritası, çarşı, Ulu Cami ve kervansaray yeniden çizildi.
- **Geceler:** İlk gece, gece takibi, rüyalar, gölge oyunu ve bütün gizli gece oyunları baştan çizildi. Seçtiğin rüya artık daha uzun sürer.
- **At koşusu ve cirit:** Porsuk çayırında seyirciler, otağlar ve kavaklarla yeni bir meydan.
- **İnsanlar:** Dört şehzadenin yüzü ayrı ayrı elden geçti; Ahmed genç, Korkud'un sarığı başına oturuyor. Kollar gövdeye bağlı, oturanlar ince, ata binenin bacağı gerçek boyunda.
- **Yazı ne diyorsa resim de onu yapar:** Ağlayan gözünü siler, sakalını sıvazlayan sıvazlar, omuz silken omzunu oynatır.
- **Atlar:** Arka plandaki atlar on iki ayrı cins; çarşıdan alınan atlar onlardan farklı. Tımar edilmemiş at tozlu durur, temizlenince parlar.
- **Mektuplar:** Herkese her şey yazılmaz. Yakınlaştıkça ve öğrendikçe yazabileceğin konular çoğalır; Sokollu Paşa'ya resmî dille yazılır.
- **Padişahlık:** Taht odası, sarayın 21 odası, Divan, konuşma sahneleri, İmar, Ocak, Ambar, Yapılar, Külliye, Büyük Kazılar, bütün ara filmler, taht kavgası ve on üç son baştan çizildi. Divanda oturanların yüzü, boyu ve kıyafeti birbirinden farklı.
- **Örtülen yüzler:** Sancak, tuğ ve perde artık kimsenin yüzünü kapatmıyor.
- **Bilgisayar ve tablet:** Resimler ekranı dolduruyor; dik tablette sayfalar kesilmiyor.

## 2.70.1: oyunun adı Emperia

- Oyunun adı artık **Emperia**: açılış, üst çubuk, sekme, ayarlar, Hakkında, Premium ve paylaşım yazısı (Türkçe ve İngilizce).
- Kayıtlar, açılmış sonlar ve ayarlar aynen duruyor.

## 2.70.0: Aynı anda dokununca çıkan hatalar

- **Çift dokunma:** Paralı bir düğmeye hızlıca iki kez basınca iki üç kat para gidiyordu (Hafiye, Fırın, Kızak, Tüfek, Ambar, Bahşiş gibi). Artık bir kez ödeniyor; ikinci dokunuş yeni açılan sahnede yanlışlıkla cevap da seçmiyor.
- **Üst üste açılan oyunlar:** "Sandığa git" gibi kendiliğinden başlayan 18 oyun, açık bir pencerenin ya da başka bir oyunun üstüne binmiyor; sırasını bekliyor.
- **Enderun:** Okul sayfasında arka arkaya basınca çıkan hata düzeldi.
- **Siyah kalan resimler:** Bir pencerenin arkasında açılan sayfaların resmi artık çiziliyor.
- **Dik telefon:** Saray odalarının resmi tavanıyla ve zeminiyle ekranı dolduruyor.
- **Dik tablet:** Şehzadenin haritası üstte ve geniş; Bugün, Görevler, Çarşı, Aile ve Özellikler sayfaları ekrana göre büyüdü.
- **Telefonu çevirince:** Özellikler sayfasındaki şehzade resmi yassı kalmıyor.
- **Bildirimler:** Yatay küçük telefonda "bunu hatırlayacak" yazısının, dik telefonda alt düğmelerin üstüne binmiyor.
- **Çarşı yazıları:** Satın alınan at için "ahırına getirildi", atlı ulak için "kapıda hazır bekliyor" yazıyor; çağırılan hizmetlere "heybene kondu" denmiyor.

## 2.69.1: Büyük ekran, dik telefon ve takılan küçük oyun düzeltmeleri

- **Büyük ekranda büyük yazılar:** Bilgisayar ve televizyon ekranında padişahlığın bütün sayfaları büyüdü; mimarlar sayfasındaki kartlar okunuyor.
- **Dik telefon:** Has Oda yakından görünüyor. Bildirimler düğmeleri ve bina adlarını örtmüyor.
- **Kesilen düğme:** Yatay küçük telefonda uzun sonuç yazısının altındaki "Tamam" ekranın dışında kalıyordu; artık hep görünüyor.
- **At resmi takılması:** At tımar ederken yeni oyun başlatınca at resmi öbür odaların üstünde kalıyordu. Tımar, ok, kılıç, yarış, cirit ve av artık sahne kapanınca duruyor.
- **Üç hilalli sancak:** Saraydaki bayraklar o dönemin sancağına göre çizildi.
- **Dava sahnesi:** Karar verilince kişilere boşuna dokunulmuyor.
- **Saray rehberi:** Yatay telefonda listenin altındaki bir maddeye basınca açıklaması ekranın dışında kalıyordu; artık yanında görünüyor.

## 2.69.0: Önce tarafını kur: beş güç, karşı taraf ve yeni sesler

- **Padişahlığın başı zor:** Tahta çıkınca beş güç (Divan, Yeniçeri Ocağı, ulema, saray, halk ve esnaf) hemen senin yanında değil. Önce söz verip, iş görüp, onları tarafına çekiyorsun. Yanında değillerse emirlerin bir kısmı tutulmuyor: sadrazam değiştirmek için Divan, savaş için Ocak, kanun için ulema, casus için saray, vergi artırmak için halk gerekiyor.
- **Karşı taraf:** Bir paşa sana karşı adam topluyor. Sofra kuruyor, kese yolluyor; geç kalırsan söz verdiğin adamı elinden alıyor.
- **Taht salonu sayfası:** Kimin yanında, kimin düşündüğü, kimin karşında olduğu tek resimde görünüyor.
- **Her yere girişin kendi sesi:** Odaya, selamlığa, ahıra, mutfağa, çarşıya, camiye ve padişahın her sayfasına girişte ayrı ses var. Bütün oyun sesleri yumuşatıldı.
- **Yavaş telefonda daha akıcı:** Taht salonu ve saray sayfaları yavaş telefonda daha az çizim yapıyor.
- **10.000 sanal oyuncuyla denendi:** Dağılan ittifakta boş kalan ordu adı, karşı taraf sahnelerinin İngilizcesi, dar ekranda kesilen dünya haritası özeti, Türkçe kalan iki düğme adı ve binlik ayırıcısı eksik kese yazısı düzeltildi.

## 2.68.1: Dört yeni kart resmi, okunaklı sayılar

- "Şimdi yapılabilir" listesindeki dört boş kartın resmi çizildi: Galata'dan uçuş, Kara Kadırga, lağım ve sürek avı (`karofirsat.js`).
- Bin ve üstündeki sayılar her yerde binlik ayırıcısıyla yazılır (hazine tabelaları, gelir gider özeti, kazanç yazıları).

## 2.68.0: Uzun saltanat: rehber, ikna, atölye

- **Zaman yavaşladı.** Şehzadelikte bir oyun dakikası iki gerçek saniye sürer; saltanatta bir ay 84 saniye, başka sayfada iş yaparken daha da uzun. Konuşurken ve karar verirken saat durur.
- **Huylar baştan sona işe yarar.** Vergi artınca köylü, esnaf ve gemiciler kapına gelir; divan karara itiraz eder; ocak homurdanır. Dinler, devletin hâlini anlatır, gönül alır ya da söz verirsin (`ikna.js`). Hangi huyun işe yaradığı düğmede yazar; sözünü tutmazsan güven düşer.
- **Yıl kilidi yok, atölye var.** Fırın, kızak ve harita odası dört kademe büyür; yeni top, tüfek, gemi ve sekiz silah buna bağlıdır (`atolye.js`, `silahciz.js`).
- **Saray rehberi.** Tahta çıkınca on iki adımlı rehber, kim nerede, saray halkı ve "Bir derdim var" bölümleri (`sarayrehber.js`, `sarayhalki.js`).
- **Sadrazamla üç fincan.** Eski anlaşılmaz oyunun yerine mührü üç fincanda bulma oyunu (`ucfincan.js`).
- **Arka plandaki insanlar** yaş, boy, giysi, başlık ve iş olarak ayrıldı; taşıdıkları yük artık ellerinde ve omuzlarında durur (`halk.js`, `life.js`).
- **Daha uzun sohbetler.** Anne, baba, hoca, Ferhad Ağa, bahçıvan, kütüphaneci, seyis ve aşçıyla dallanan on altı sohbet (`derinsohbet.js`); huzurda danışmana "Kim sevinir?", "Sen olsan?", "Hazine yeter mi?", "Eskiden oldu mu?" diye sorabilirsin (`sorusor.js`).
- Yatağın altındaki sandığın göz bilmecesi artık çözülür (`sandik.js`); bulunan şeylere bir kez dokunulur.
- **Sarayın bütün binaları ilk günden açık.** Aylarca bekleten kapı kilitleri kalktı; yalnızca parayla kurulan binalar kaldı (`son.js`, `avlu.js`).
- Müneccim kulesinde akşam ve şafak göğü var; yıldızlar hava kararınca okunur (`gizliyer.js`).
- Davada saklanan kese kuşağa bağlı sarkar; kazanç yazısı başlığın üstüne binmez (`dava.js`).

## 2.67.0: Yeni devrin sahneleri, minyatür saray ve aniden gelen çağrılar

- **Yeni devrin sahneleri:** 1660'tan sonra 102 yeni sahne (`cag3.js`): matbaa, tulumba ocağı, çiçek aşısı, Paris elçisi, saatçiler, seyyahın on cildi gibi birkaç yıla yayılan 6 hikâye ve lale, kahve, kalyon, çini, kuyruklu yıldız üstüne tek tek sahneler. Her biri bir kez gelir; 23 yeni yüz.
- **Eski sahnelerin yeni yüzleri:** bayramlaşma, ulufe, selamlık, zimmet, kafes, yılbaşı ve makam seçimleri için yeni anlatılar (`yuzler3.js`). İkinci yüzyılda törenler seyrekleşir, yılın niyeti üç yılda bir sorulur.
- **Olaylar aniden gelir:** Bugün ekranındaki "vaktinde git" listesi kalktı. Baban divana çağırınca, bilmececi, derviş ya da cirit gelince ekrana o an düşer (`davet.js`).
- **Saray çizimi:** şehzade sarayı (`sarayplan.js`), giriş ekranı (`acilisciz.js`) ve padişah sarayı (`avlu.js`, `yapiart.js`) aynı yapı takımıyla çizilir (`yapikit.js`, `mimari.js`): oranlar, ışık ve gölge gerçekçi, renkler oyunun renkleri.
- **Açılış yazısı** baştan yazıldı.

## 2.66.1: Fetih hedefi olan yılda açılmayan sayfa düzeldi

- **Hata düzeltmesi:** "şehir fethet" hedefi çıkan yıllarda Bugün ve Görevler sayfası açılmıyordu; artık açılıyor.

## 2.66.0: Bugün ekranında yılın hedefi

- **Bu yılın hedefi:** Bugün ekranında artık tek bir resimli hedef durur: bu yıl neyin peşinde olduğun ve ne kadar yaklaştığın. Dokununca seni işin yerine götürür.

## 2.65.0: Defter her sayfada köşede küçük bir kitap

- **Defter düğmesi:** her sayfada resmin üst köşesinde küçük bir kitap oldu. Artık asıl düğmelerin arasında yer kaplamıyor.

## 2.64.0: Yapılar sayfası ve sade karar düğmeleri

- **Yapılar sayfası:** uzun liste yerine tek tek gezilen dokuz eser. Yapı iskelede gözünün önünde yükselir. Parlayan taşa üç kez vurursan iş bir ay kısalır.
- **Karar düğmeleri sadeleşti:** düğmede yalnız kimin sevineceği ve kimin darılacağı yazar. Ok sayısı ve "sonra belli olur" yazısı kalktı.
- **Ordular penceresi:** Sefer ve Teknoloji sekmeleri buradan çıktı; ikisi de zaten Yeniçeri ağasında duruyor.

## 2.63.0: Divan: altı adam, sırayla ve vekâletle; yeni dava ekranı

- **Divan:** sekiz sekme dörde indi: Bugün, Saray, Harita, Divan. Bütün işler divandaki altı adamdadır. Birine dokununca öne çıkar, tek cümleyle ne gerektiğini söyler. Her özellik yalnız bir yerdedir; hiçbiri silinmedi.
- **Sırayla gelirler:** yeni padişahın önünde önce Defterdar durur, ötekiler iki ayda bir gelir. İstersen dokunup hemen çağırırsın. Her adam da işlerini teker teker gösterir.
- **Küçük işleri sen hallet:** her adamda bir anahtar var. Açıkken borcu öder, çarşıyı denetler, talim yaptırır, davaları kadılara bırakır.
- **Yeni dava ekranı:** iki kişi, iki kısa söz. Yüzlerine dokunup kimin yalan söylediğini bulursun, gerçek hemen söylenir. Puan hesabı görünmez.
- **Bugün:** önünde hep tek iş durur. Önemsiz kararlar iki ayda birden sık gelmez, fazlasını sadrazam görür.

## 2.62.0: Tahttaki gölge

- **Tahttaki gölge.** Altın düğme çoğu zaman sadrazamın öğüdüdür. Hep ona uyarsan gölgesi uzar: önce arzlar onun konağına gider, sonra sarayda ikinci bir mühür çıkar, en sonunda bir gece yarısı tahtta biri oturur ve senin sesinle konuşur. Kendi kararını veren padişahın sadrazamı haddini bilir.
- **Yeni gece oyunu.** Karanlık taht odasında feneri sürükle, gölgenin gözleri nerede parlarsa ışığı orada tut. Üç kez yakalarsan taht yine senin. Yakaladığın gece Hatıra sandığına girer.
- **Düzeltme.** "Anadolu yangın yeri" sahnesinde, Anadolu eyaleti elden çıkmışsa seçimin boşa gitmesi giderildi.

## 2.61.1: Açık yüzler

- **Haber şeridi yolu kapatmıyor:** yatay telefonda yeni görev haberi saatin, günün ve kesenin üstünü örtmez; solda, resmin dibinden çıkar.
- **Yüzler açıkta:** tam ekran konuşmada bildirimler iki kişinin arasında durur, kimsenin yüzünü kapatmaz.
- **Mektup iki kez gelmez:** kara mühürlü mektubu odanda kendin açtıysan, sonradan "mektup geldi" duyurusu çıkmaz.

## 2.61.0: İlk gece

- **İlk gece:** yeni oyun artık oynanarak açılıyor. Karanlık bir oda, bir tıkırtı. Mumu yakarsın, kapının altından kara mühürlü bir mektup süzülür, elin değmeden geri çekilir. Anahtar deliğine eğilirsin. Yirmi saniye sürer, istenirse geçilir.
- **Büyük İttifak artık doyuyor:** 1000 yapay oyunculuk deneme, iyi yöneten oyuncuların bile uzun saltanatta şehir şehir eridiğini gösterdi. İki şehir alan düşman çekilir, toplam üç şehirde ittifak dağılır; yirmi aydan uzun sürmez.
- **Hak edilen son:** uzun ve düzenli bir saltanat, birkaç kale kaybetti diye "Daralan sınırlar" ile bitmez. Sınır, saltanatın yılıyla genişler.

## 2.60.0: Dikey telefonda iki sütun

- **Dikey telefonda da derli toplu:** Vergiler ve Unvanlar iki sütun; altı vergi kaydırmadan görünür.
- **İngilizce:** Dört yerde çevrilmeden kalan "Enderun" sözü "Palace School" oldu.

## 2.59.0: Divan listeleri iki sütun

- **Divan listeleri iki sütun:** Meclis, Saray ve Taşra sekmelerinde sol liste daraldı, sağdaki işler ikişerli dizildi; altı iş kaydırmadan görünür.

## 2.58.0: Kütüphane yanıyor

- **Kütüphane yanıyor:** Kış gecesi Enderun kütüphanesi tutuşur. Kovayı alevlere sen savurursun, parlayan nadir kitapları kurtarırsın; alev komşu rafa sıçrar, kovalar elden ele gelir. On kitap kurtaran kazanır.
- **Hatıra sandığı:** On ikinci oyun olarak kütüphane yangını eklendi.

## 2.57.0: Tek ekrana sığan sekmeler

- **Vergiler tek ekranda:** Yatay telefonda altı vergi, üçlü iki sıra hâlinde kaydırmadan sığar. Altında getirisi ve halkın gönlü yazar.
- **Düzen, Unvanlar, Tersane, İstihbarat:** Sayı şeridi yalnız ilk sekmede durur; öteki sekmeler doğrudan işe başlar. Kartlar daha çok sütuna dizilir.

## 2.56.0: Maskeli cambaz

- **Maskeli cambaz:** Şenlikte baş cambaz sakatlanır. Maskeyi takıp iki kule arasındaki ipte sen yürürsün: devrildiğin yanın tersine çek, rüzgâra ve sırığa konan güvercine dikkat et. İki kez ipe tutunursun.
- **Hatıra sandığı:** On birinci oyun olarak ip cambazı eklendi; ilk oyunda önce olayın sözü, sonra sandık haberi görünür.

## 2.55.0: Mehter ve Hatıra sandığı

- **Mehter:** Sefer öncesi kösü, davulu ve zili ritimle sen vurursun. Hilal halkaya gelince dokun; asker adımını sana uydurur, ordunun morali yükselir.
- **Hatıra sandığı:** Saltanatta karşına çıkan on büyük oyun sandığa girer, istediğin zaman yeniden oynanır. Üç kez kazanan ustası olur; onunda da usta olana Hezarfen denir. Görevler > Saltanat'ta ve aramada.

## 2.54.0: Aslan kaçtı

- **Aslan kaçtı:** Saltanatta bir gece Arslanhane'nin kilidi kırılır. Meşaleyi alıp karanlık avluda aslanı kafesine sürersin; çok sokulursan atılır, uyuyan bekçiye varırsa bekçi kaçar.
- **Halkın gönlü ve Kanunname:** Kart yığını gitti. Solda resimli başlıklar, sağda yalnız seçtiğin kart var.
- **Devletler:** Telefonda dörtlü (dikte ikili) sıra; bütün devletler neredeyse tek ekrana sığar.

## 2.53.0: Kayıp Kırmızı

- **Kayıp Kırmızı:** Şehzade döneminde üç gecelik yeni sır. Eski külhanda gizli bir boya ocağı var: şişelere dokunup boyaları karıştır, yarım çininin rengini tuttur. Üçüncü gece bacadan düşen isi yakala.
- **Sade avlu:** Aynı yerde aynı gece en çok iki sır görünür; önce o gece haber veren, sonra başlanmış olan. Biri bitince sıradaki çıkar.

## 2.52.0: Haliç'in dibi

- **Batık gemi:** Yaz aylarında bir balıkçı Haliç'ten altın bir kupa çeker. Tunç çanla dalgıç indir: basılı tutup yüz, bulduklarını çana taşı, nefesini kolla. Karanlıkta büyük bir balık dolaşır.
- **Tunç baş:** Batığın en dibindeki baş çıkarsa taht odasındaki gözüne konur. Gündüz uyur, akşam gözlerini açar ve sana en çok kin tutan devleti söyler.
- **Şehirler bölge bölge:** Ordular ve Tersane pencerelerindeki uzun şehir listesi Rumeli, Anadolu, Kuzey, Doğu, Güney ve Batı düğmelerine ayrıldı.

## 2.51.0: Derli toplu Divan ve dış ilişkiler

- **Divan penceresi:** Uzun kart yığını gitti. Solda resimli başlıklar, sağda yalnız seçtiğin kart. Vezirler yüzleriyle dizilir, altlarında sadakat çubuğu durur.
- **Dış ilişkiler:** Devletler bayraklarıyla yan yana; birine dokununca işleri sağda açılır.
- **Özellikler:** Şehzadenin hünerleri, unvanı ve nişanları telefonda tek ekrana sığar.

## 2.50.0: Gece satrancı

- **Gece satrancı:** Avludaki taş masada satranç kurulu, karşı iskemle boş; siyah taşlar kendi yürüyor. Üç gece, dört bulmaca: önce bir hamlede, sonra iki hamlede mat.
- **Dokun ve oyna:** Taşına, sonra kareye dokun. Yanlış hamlede taş geri kayar, mum erir, karşıdaki karaltı koyulaşır. Uzun düşünürsen doğru taş parlar.
- **Son:** Üçüncü gecenin sonunda rakip yüzünü gösterir; ona ne diyeceğini sen seçersin.

## 2.49.0: Boğaz müdafaası

- **Boğaz müdafaası.** Donanması olan bir düşmanla savaşırken yelkenler Çanakkale'ye dayanabilir. İki kalenin toplarını sen yönetirsin: geminin önüne dokun, gülle havada süzülür. Kalyonlar kalene ateş açar, zinciri bir kez gerebilirsin. Üç gemi geçerse kaybedersin.
- **Sonuç haritaya işler.** Kazanırsan düşman donanmasının çoğu batar. İstersen donanmanı da çıkarabilir ya da zinciri gerip bekleyebilirsin. Kışın kıyılar karlı.
- **Bugün sayfası kısaldı.** Yatay telefonda iki iş birden beklerken de alttaki üç kutu kesilmez.

## 2.48.0: Resimli görevler, canlı şantiyeler

- **Görevler resimli.** Şehzadenin her görevi, yapılacağı yerin resmiyle bir kart: ilerleme çubuğu ve tek "Git" düğmesi. Yatay telefonda iki sütun, kaydırmadan görünür.
- **Büyük kazı ve külliye canlandı.** İş başlamadan önce sahada mimar planını açar, ustalar ip gerer, öküz arabası taş taşır. Haliç'te kayık yer yoklar. Kışın kar yağar; Süveyş sıcak kalır.
- **Küçük telefona sığar.** 667 genişlikte Bugün, Ambar, Eyaletler ve İmar sayfaları kaydırmadan görünür. Dik ekranda Devlet sayfasındaki boş kutu gitti, mimarlar yan yana.

## 2.47.0: Gece baskını ve resimli görevler

- **Gece baskını.** Savaşta düşman ordugâhına sızarsın: parmağını basılı tut, akıncı oraya yürür; bırak, çömelir. Nöbetçilerin fenerinden kaç, üç barut fıçısını ateşle, atına dön. Başarırsan en büyük düşman ordusunun yarısı erir.
- **Görevler sayfası resimlendi.** Yılın vazifeleri büyük kartlarda: resmi, ne kadar yaklaştığın ve kazandıracağı şan. "Yapılabilir" ve "Saltanat" sekmeleri de kaydırmadan tek ekrana sığıyor.
- **Dar ekranda düzen.** Hazine penceresinin göstergeleri tek satırda; saraydaki bildirim bina adlarını örtmüyor.

## 2.46.0: Büyük İttifak ve ileri yılların dengesi

- **Büyük İttifak.** Uzun yıllar rahat ve zengin yaşarsan komşular birleşir: önce haber gelir, sonra hazırlık, sonra birkaç cepheli savaş. Hangi cepheye yürüyeceğini sen seçersin; kaybettiğin şehir geri alınabilir.
- **İleri yıllar artık boş geçmiyor.** Tepesine kadar dolu kasa masraf çıkarır, 80'in üstündeki Nizam ve çok yüksek Şan yavaş yavaş erir. Masraf hazine defterinde ayrı satırda yazar.
- **Bugün listesinde uyarı.** İttifak yaklaşırken ve savaş sürerken en üstte görünür.

## 2.45.0: Her işin önünde kendi eşyası

- **Her işin önünde kendi eşyası.** Divana gelen işlerin üçte ikisi aynı görünüyordu; şimdi neredeyse hepsi sehpadaki şeyden tanınıyor: harmanda başak, davada terazi, çalınan atta tay, su kavgasında değirmen, yılın niyetinde kum saati, tutan niyette hedefin ortasındaki ok.
- **28 yeni çizim.** Çoğu kıpırdıyor: kefeler dengelenir, beşik sallanır, çark döner, çekiç örse iner.
- **Yüzler kapanmıyor.** Büyük eşya arkadaki kişinin yüzünü örtmüyor; uzun kavuklar resmin dışına taşmıyor.

## 2.44.0: Işık Yolu

- **Yeni gizem: Işık Yolu.** Gece Vâcidiye Medresesi'nin altındaki mahzene in, tunç aynaları çevirip ay ışığını yıldıza taşı. Üç gece sürer: önce tek yıldız, sonra ışığı ikiye bölen kristal, sonunda karanlıkta aynaları çeviren biri.
- **Işıkla kovalamaca.** Üçüncü gece ışığı kaçan adamın üstüne düşürmen gerekir; o da ara sıra aynanı çevirir.
- **Üç ayrı son.** Karanlıkta yürüyenin kim olduğunu öğrenince ne yapacağına sen karar verirsin.
- **Sır Duvarı'na yeni eşya.** Tunç ayna duvara asılır; iki yeni ipucu bağı açar.
- **Arkadaşımın 2.43.0 eklemeleri birleşti:** tekrarsız saltanat, annenin sandığı, geri dönen kararlar, padişahların yaradılışı ve 1622 sonrası.

## 2.43.0: Tekrarsız saltanat, annenin sandığı, geri dönen kararlar

- **Aynı sahne aynı sözle dönmez (tazelik):** daha önce karara bağladığın iş yakın zamanda aynen gelirse sadrazam onu eski buyruğunla görür, ay haberlerinde tek satırla bildirir. Sakin kalan aya kapıdan yeni biri gelir: 36 ziyaretçi, 36 dert ve 20 son söz her seferinde başka türlü birleşir; 24 sahnede paşaların ve şehirlerin gerçek adları geçer.
- **Büyük dertlerin yeni yüzleri:** yangın, deprem, sahte akçe, casus, basılan kervan, taşan kasa ve hastalık her gelişinde başka bir hikâye. Bayramlaşma, kafesin ardı ve Cuma selamlığına da yeni hâller; sancaktaki şehzadeden on yeni mektup.
- **Annenin sandığı ve yeni sohbetleri:** Kütahya'da anneyle konuşacak çok daha fazla şey var; sözler tükenmeden tekrar etmez.
- **Geri dönen kararlar:** verdiğin kararlar yıllar sonra kapıda karşına çıkar; sözünü dinlediğin korsanın oğlu bir gün denizci olarak gelir.
- **Hanedan 1622'den sonra da sürer:** yeni olaylar, yeni paşalar, fiyat dengesi. Her padişahın kendi merakı ve yaradılışı var (12 merak, 36 sahne, 11 eşya); hepsi Hanedan defterinde toplanır.
- **Herkes yaşlanır:** ağabey Murad artık sonsuza kadar Manisa'da kalmaz. Her padişahın annesi kendi adıyla anılır, divanda en çok on vezir oturur.
- **Göz dinlensin:** Has Oda'nın ve haremin çinileri yumuşadı; bakış desende değil tahtta ve konuşan kişide kalır. Dik tablette düzen, mevsim kartında düğme düzeni.
- **Adlar devriyle değişir:** şeyhülislam, kadı, kazasker, defterdar ve valiler yaşadıkları devrin adlarını taşır; Mimar Sinan'dan sonra gelen mimarbaşılar ve kalfalar da öyle. Celali reisleri yalnız kendi yıllarında çıkar.
- **Sadrazam yalnız sıradan işi görür:** barış, evlilik, atama gibi büyük kararlar her zaman sana sorulur.
- **İmar'da mevsim:** şehrin maketi güzün sararır, kışın kar altında kalır. Her yılbaşının sabahı başka bir cümleyle açılır.
- **Denge ve ufak düzeltmeler:** dostluk puanı ve yeniçeri sayısı artık sınırsız büyümez; müfettişin defterinde yuvarlak sayılar; dar yatay ekranda Taht yolu yazıları üst üste binmez.
- **Kerem'in 2.27.0'dan 2.42.0'a kadar yaptıkları birleşti:** Enderun kafilesi, şifre çarkı, kışlanın sekiz anı, kıpırdayan minyatür, Bul ekranı, Fişek Gecesi, serdar ve sefer kartları, komşu sayfaları, dört kapılı Taht yolu penceresi, yatay ekranda tam ekran söz, aile portre duvarı, hüner halkası, çarşı rafları.

## 2.42.0: Beş sekme

- **Bugün beş sekme oldu:** İşler, Taht, Beden, Heybe ve Takvim ayrı ayrı açılır. Eskiden üç ekran kaydırmak gerekiyordu; yatay telefonda artık hepsi göz önünde.
- Şimdi başlayan büyük bir olay varsa İşler sekmesinde altın bir nokta yanar. İlk iki gün sayfa eskisi gibi sade kalır.

## 2.41.0: Raf

- **Çarşı raf oldu:** mallar küçük kutularda dizilir, fiyatı altında yazar; yeşil çizgi "sende var" demek. Dokunduğun mal tek kartta açılır ve Satın al düğmesi hep göz önünde durur.
- Alamadığın malın kartında nedeni yazar: kaç akçe eksik, hangi hüner yetmiyor.
- İngilizcede Türkçe kalan iki söz ("sevdi", "denedin") çevrildi.

## 2.40.0: Portre duvarı

- **Aile sayfası portre duvarı oldu:** herkes küçük bir çerçevede; altındaki çizgi yakınlık, yeşil nokta "şimdi görüşülür" demek. Dokunduğun kişi yanda açılır.
- **Özellikler sayfası hüner halkası oldu:** şehzade ortada, on hüner çevresinde. Halka doldukça sonraki dereceye yaklaşırsın; dokunduğun hüner yanda anlatılır.
- **Bugün sayfasında dört kapı:** Taht yolu kartı artık dört küçük kapı. Dokununca pencere o yolla açılır.
- **Yakınlık yazısı düzeldi:** "Tanış" olduğun biri için artık "Tanış olunca anlatır" demiyor.

## 2.39.0: Tam ekran söz

- **Konuşmalar tam ekran:** yatay telefonda biriyle konuşurken resim bütün ekranı kaplar. Söz bitince seçenekler sağda geri gelir; Ayrıl hep köşede durur.
- **Tımar sahnesi boydan boya:** geniş ekranda ahırın iki yanındaki düz renkli şeritler gitti, ahır kenarlara kadar sürüyor.

## 2.38.0: Dört kapı

- **Taht yolu artık dört kapı:** Kılıçla, Sözle, Kan dökmeden, Onun silahıyla. Kapı ne kadar aralıksa o yola o kadar hazırsın; ardında ışık, taht ve o yolun insanı görünür.
- Kapıya dokununca şehzade önüne yürür; yanda yalnız o yolun etkenleri çıkar. En eksik olan seçili gelir ve nasıl artacağını tek cümleyle söyler.
- Çubuktaki çizgi kapının sonuna kadar açıldığı yerdir: oraya varan bedelsiz geçer.

## 2.37.0: Komşu sayfalar

- **Komşu sayfalar:** Devlet ve Ordu sayfalarında resmin altında aynı bölümün öbür sayfaları durur (Hazine, Ambar, Eyaletler gibi). Geri dönmeden tek dokunuşla geçilir.
- **Kırmızı nokta:** Komşu sayfada bakılacak bir iş varsa (boşalan ambar, küskün vezir, homurdanan ocak) düğmesinde nokta yanar.
- Sefer, Donanma ve Cebehane açıkken sol menüde artık Ordu yanar.

## 2.36.0: Yüzlü serdarlar, sancaklı devletler

- **Serdar seç** artık yüzlü kartlar: paşanın yüzü, sevk çubuğu, sadakati; en iyi komutan ve ordunun şimdiki serdarı işaretli.
- **Devletler** penceresi: her devletin sancağı ve güç çubuğu yan yana; savaştığın kırmızı, müttefikin yeşil çerçeveli.
- **Sefer: nereye?** Gidilecek şehirler sancaklı kartlar; önce düşman şehirleri, sonra seninkiler, dostlar ve diğerleri.
- **Küçük yatay ekran:** uzun bildirimler resmin üstünde kalır, sekmeleri ve düğmeleri örtmez.

## 2.35.1: Fişek Gecesi, düzeltme

- **Küçük düzeltme.** Fişek Gecesi'nin çıkış düğmesi İngilizcede de çevrildi.

## 2.35.0: Fişek Gecesi

- **Fişek Gecesi.** Yaz aylarında, yılda bir, Haliç'e dört sal dizilir. Gökte bir şekil belirir: lale, yıldız, servi ya da hilal. O şeklin salına bas, fitil yansın, kıvılcım şekle varınca bırak. Sekiz fişekten beşi tutarsa gök baştan başa açılır; halk, şan ve elçiler kazanılır. Yeri: Elçiler › Bayram; hazine rahatken "Bugün" de haber verir.
- **Sarayın daireleri mevsime uyuyor.** Kışın harem avlusu, kışla, tersane, Saadet Kapısı kar altında; güzün yaprak dökülüyor.

## 2.34.0: Bul

- **Bul.** Üst çubuktaki büyüteç "Ne yapmak istiyorsun?" diye sorar. Yedi başlık: para bul, halkı sevindir, orduyu güçlendir, paşalar ve kanun, inşa et, aile ve saray, dünya. İşe dokununca doğru sayfanın doğru sekmesi açılır; altında yeri de yazar (Hazine › Vergi), bir dahakine kendin bulursun.
- **Yazarak da aranır.** "Gemi", "vergi", "barış" yazmak yeter; Türkçe harf kullanmadan da bulur.

## 2.33.0: Kışlanın anları

- **Kışlanın anları.** Yeniçeri avlusunda kendiliğinden sekiz küçük olay: kışın havada uçan kartopu, hapşırınca börkü fırlayan nefer, kazandan kaçan tavuk, davulun üstünde uyuyan kedi, kapıya saplanan ok… Görürsen dokun; sekizi bitince moral, şan ve altın gelir.
- **Divan'da cevap bekleyenler en üstte.** Halkın dilekçeleri ve salgın haberi artık kanun listesinin altında kaybolmuyor; Meclis sekmesinde kaç tanesinin beklediği de yazıyor.

## 2.32.0: Kıpırdayan minyatür

- **Kıpırdayan minyatür (şehzade dönemi).** Kütüphanedeki resim her gece biraz değişiyor: dünkü hâliyle bu sabahkini yan yana koyup farkları parmakla buluyorsun. Siyahlı adam her sabah bir adım daha yakın; beşinci resimde odanda. Üç ayrı son var.
- **Resim yıllar sonra tahta da geliyor.** 1577'de Kütahya'dan aynı resim gelir; hatırladığın gibi olmayan yerleri bulursan ağacın ardındaki kumpas da bulunur.
- **Pencereler mevsime uydu.** Harem, hazine, yeniçeri avlusu ve tophanede kışın dışarıda kar yağıyor, güzün yaprak dökülüyor; kışla avlusu karla kaplanıyor, kazanın çevresi eriyor.
- **İngilizcede yeniçeri sekmesi** "January" yazıyordu; düzeldi.

## 2.31.0: Huyuyla gelen vezirler.

- **Huyuyla gelen vezirler.** Enderun'dan çıkan herkes artık kendi sahnesiyle gelir: kırmızı külahını saklayan vefalı, mühre gözü kayan hırslı, kapıda bekleyen kardeş, defterde üç hata bulan, toplar atılırken gözünü kırpmayan.
- **Yıllar sonra bir gün daha.** Vezir olduktan bir buçuk ila üç buçuk yıl sonra huyu yeniden kendini gösterir: açılmamış kese, gece yarısı mühür, esirlerin arasındaki yüz, kâğıttan köprü, divanda yangın.
- **Yeni eşyalar.** Külah, mühür, kapıdan bakan kardeş, kâğıt köprü, ateş alan perde ve duman çıkaran top elle çizildi.
- **Sehpa artık görünüyor.** Yatay ekranda söz kutusu masadaki eşyayı örtüyordu; sehpa kutunun üstüne çıktı.

## 2.30.0: Şifre çarkı.

- **Şifre çarkı.** Yabancı bir sarayda adamın varsa yılda bir resimli şifreyle mektup gelir. Pirinç halkayı çevirip işareti kendi resmiyle buluşturur, sonra mektubu işaret işaret okursun. Üç yanlışta mektup yanar.
- **Zorlaşan şifre.** Üç mektuptan sonra işaretlerin arasına oklar girer: okun gösterdiği kadar diş çevirmeden bir sonraki işaret okunmaz.
- **Sekiz ayrı haber.** Gece gelecek gemiler, yastığın altındaki hançer, divandan para alan biri, pencereden el sallayan oyuncu… Çözdüğün haberi nasıl kullanacağın sana kalır.

## 2.29.0: Enderun kafilesi ve divanın anları.

- **Enderun'a kafile geliyor.** Yılda bir, kırmızılar içinde dört oğlan kapıda bekler. Her birinin gizli bir kabiliyeti ve bir huyu var; ikisini sınar, birini (yer varsa ikisini) mektebe alırsın.
- **Huylar sonuna kadar sürer.** Sadık olan yıllar sonra da sadık kalır, hırslı olan yükselir ama gözü yukarıdadır, kardeşine bağlı olan yalnız gelmez.
- **Divanın anları.** Kubbealtı'nda beklerken sekiz küçük olay kendiliğinden olur: uyuyan vezir, kavuğa konan serçe, masanın altından giden kâğıt, sönen kandil, kafesin ardındaki gözler. Görürsen dokunursun; sekizi bitince ödülü var.

## 2.28.0: her derdin başka yüzü

- **Eyaletlerin derdi artık hep başka.** Su kavgası, çekirge, yıkılan köprü, evlerde yatan asker, baca vergisi, geçitte pusu, büyüyen kile ve ahır yapılan mektep: "Toplu arzuhal" sekiz yeni yüz kazandı ve daha seyrek geliyor.
- **Sık gelen konuklar her seferinde yeni bir şey getiriyor.** Dört şair, dört şeyh, Kraliçe Elizabeth'ten beş mektup, kürekçilerden üç, Kazaklardan iki yeni sahne. Hepsi görülmeden hiçbiri tekrar etmiyor.
- **Görev şeridi sahne başlığını örtmüyor.** Yatay ekranda karar sahnesi açıkken resmin üstünde duruyor.

## 2.27.0: İki dal birleşti

- **İki dal yeniden tek oyun:** Jirib5'in 2.26.0'ı (canlanan divan, mevsimli sahneler, gece sokağı, kısalan başlangıç) ile lucid-dirac'ın 2.26.0'ı (tahta gelen eski sırlar, Kütahya dolabı) birleşti.
- **Kışın kar:** eski sırların kurt sahnesi artık karlı ordugâhta geçer.
- **Yeni görev şeridi tek satır:** kısa yatay ekranda saatin ve öbür bildirimlerin üstünü örtmez.

## 2.26.0 (lucid-dirac): Eski sırlar tahta geliyor

- **Eski sırlar tahta geliyor:** şehzadelikte çözdüğün 13 sır ve Mühürdar, 1575–1588 arasında birer sahneyle geri döner. Çözdüysen kozun elindedir; çözmediysen aynı iş seni hazırlıksız bulur. Toplam 28 ayrı sahne.
- **Kütahya dolabı:** Has Oda'nın duvarında yeni bir dolap. Rafta çözdüğün sırların eşyaları durur; dokununca hatırası ve tahttaki sonu okunur.
- **Daha sakin ekran:** "Şu an meşgulsün" uyarısı artık koca pencere değil, kısa bir bildirim. Küçük yatay ekranda "Bugün sarayda" satırı dörde bölünmüyor.

## 2.26.0 (funny-archimedes): Divan canlandı, yazılar hafifledi

- **Kimsesiz divan sahnesi kalmadı:** padişahlıkta boş salonda açılan 67 sahneye otuz dört yeni kişi geldi: defterdar, nişancı, tersane emini, kale dizdarı, metropolit, haham, şair, akıncı, köylü ihtiyar… Her biri işini kendi sözüyle anlatır.
- **Karar yüzlerde görünür:** bir karar verince seçtiğin düğme parlar, salondakiler bir an sevinir, kaygılanır ya da düşünür. Dokunursan beklemeden geçer.
- **Sahnelerin mevsimi ve sesi var:** kışın damlara kar düşer, yağmur sahnesinde yağmur yağar. Limanda deniz ve çekiç, sokakta kalabalık, ordugâhta ateş ve atlar, gece sokağında köpek ve baykuş duyulur.
- **Gece sokağı:** tebdil gecesinin kendi resmi oldu; soygun artık saray odasında geçmez.
- **Yeni gece merakları ve karşılama sözleri:** on dört yeni gece sorusu; yerlerin karşılaması gün gün değişir.
- **Külliyede kış:** kışın kubbeler ve avlu karla kaplanır.
- **Kısalan başlangıç:** ilk dakikalarda daha az yazı, tek satır görev şeridi, daha büyük konuşma resmi. Okçuluk anlatımı ve taht yolu sayfası kısaldı.
- **Düzeltmeler:** deniz savaşında ayın kilitlenmesi, sessiz geçen Celali seferi, köylünün başındaki padişah sorgucu, uzun pencerede kaybolan düğme, mangala kurallarının üstüne binen bahis işareti, kişinin adını örten tanıtım kartı, dik tablette sıkışan üst çubuk, dokununca açılmayan yer sekmeleri, sayfa yenilenince dağılan Ordu kutuları, kural penceresinde düğmenin arkasından görünen yazı, yeni oyuna karışan yarım iş, küçük yatay ekranda kırılan seçenek yazıları, sıradan şahidin başındaki sorguç, Hassa Mimarları sayfasında dar sütuna sıkışan yazı.
- **Kerem'in 2.13.0'dan 2.25.0'a kadar yaptıkları birleşti:** Has Oda'nın ve sarayın anları, Sarayın Gözü, yeni harita, kum masası, külliye, gece gezen, delil oyunları, lonca tezgâhı, yıllık oyunlar, fasıl kapanışı, kara mühürlü mektuplar, hafif açılış, haber veren sırlar, resimli kurallar. Divanda artık hem konuşan kişiler hem önlerinde duran nesneler var.

## 2.25.0: Sırlar haber veriyor, sayfalar sadeleşti

- **Sırlar artık kendini belli ediyor:** Kuyu, ayna, sandık, şahin, dehliz gibi gizemler oyuncuya çoğu zaman haber vermeden geçiyordu. Şimdi bir yerden çıkınca haber geliyor; günde en çok iki tane, "Şimdi değil" dediğin sır iki gün dinleniyor.
- **Yer sayfaları sadeleşti:** Bugün yapılamayan işler gri kutular yerine altta küçük etiketler; dokununca nedeni yazıyor. Birden çok ★ iş varsa "Şimdi" sekmesinde toplanıyor.
- **Yeni görevler tek kartta:** Arka arkaya üç pencere yerine tek liste.
- **Mangala ve ok kuralları resimli:** Uzun yazı yerine küçük tahtalar ve kısa sözler.
- **Düzeltildi:** Yatay telefonda ok talimi kurallarının "Anladım" düğmesi ekranın altında kalıyordu; artık sığmayan her pencerede düğme hep görünür. Kalabalık yerlerdeki Yap / Konuş / Eğlen sekmeleri dokununca değişmiyordu, düzeldi.

## 2.24.0: Kara mühürlü mektuplar, hızlı açılış

- **Kara mühürlü mektuplar:** İlk sabah odanın kapısının altından bir mektup kayıyor. Beş mektup, beş gizli yazı: mum ısısıyla çıkan yazı, ters yazı ve ayna, delikli çark, fenerle duvarda birleşen gölge, imza. Son mektubu yazanın kim olduğu bir sır; cevabı 1579'da, tahttaki masanda bekliyor.
- **Oyun daha çabuk açılıyor:** İlk indirme üçte bir küçüldü (1,69 MB yerine 1,11 MB). Padişahlık, oyun açıldıktan sonra arka planda iniyor.
- **Düzeltildi:** Gece sırlarının haber kartındaki "Git" düğmesi oraya varınca oyunu kendiliğinden açmıyordu; artık on beş sırda da açıyor.

## 2.23.0: Yıllık işler oyunla, fasıl kapanışı

- **Yıllık işler artık oyunla geliyor:** Surre kervanını kuyudan kuyuya sen götürüyorsun, Mısır'ın dolu sandığını gözünle takip ediyorsun, arzuhaldeki sahte mühürleri buluyorsun, Nemçe altınlarının kırpığını yakalıyorsun. Bir yıl oyun, bir yıl yeni bir durum.
- **Fasıl kapanışı:** Üç yılda bir yaldızlı bir sayfa açılıyor: o yılların üç resmi, fasla verilen ad ve sıradaki tehlikenin ipucu. "Burada bırak" kaydedip çıkıyor.

## 2.22.0: Tezgâh: lonca oyunları, her olayın kendi nesnesi

- **Tezgâh:** Loncaya gidince peştamalı kuşanıp işi kendin yapıyorsun. Dört kısa oyun: ekmeği nar gibi olunca çek, taçtaki taşların sırasını hatırla, deriyi ipteki renge boya, çininin desenini aynala. Dördünü de bitirene "Zanaatkâr padişah" diyorlar.
- **Her olayın nesnesi ve kişisi var:** Boş meydan bitti. Kediler çuvalların üstünde, üç gemi örtünün üstünde, deve mahmiliyle, çini tabağı sehpada. 17 yeni kişi, 23 nesne.
- **Altı yeni olay:** İznik çinicileri, Boğaz kayıkçıları, Sahaflar çarşısı, kayıp buğday gemileri, ambardaki fareler, fırın önündeki çocuk. Hepsi görülmeden hiçbiri tekrar etmiyor.

## 2.21.0: Delil senin elinde

- **Delil artık elinde:** Divan-ı Mezalim'de gerçeği zar değil sen buluyorsun. Dört kısa oyun: yırtık mektubu birleştir, mum ışığında defterdeki üç bozuk satırı bul, üç şahitten farklı konuşanı yakala, teraziyi dengele. İstemezsen "Kâtiplere bırak".
- **Altı yeni dava:** kuyudan çıkan küp, çalınan doru at, iki ana bir çocuk, denize atılan yük, sahte yakut, yıkılan köprü.
- **Yedi yeni olay:** kızlar ağası ve korsanlar artık hep aynı sahneyle gelmiyor; hepsi görülmeden hiçbiri tekrar etmiyor.
- **Sadrazam gerçeği görüyor:** Gerçek ortaya çıkınca önerisi de haklı olandan yana.

## 2.20.0: Kum masası ve aile anları

- **Kum masası:** Barışta sefer sayfası artık boş değil. Karşına bir paşa geçer; mızrak, at ve tüfek bölüklerini üç yola sürüklersin. Mızrak atı, at tüfeği, tüfek mızrağı yener. Örtülü yollarda ize bakarsın: nal izi, duman, mızrak ucu. Son elde paşa konuşur; terliyorsa yalan söylüyordur.
- **Ustalık:** Kazandıkça yıldız birikir. Her yıldız ordunu savaş meydanında %1 güçlendirir, en çok beş yıldız. Ayda bir oynanır.
- **Aile odasının anları:** Odada kendiliğinden sekiz küçük şey olur: içeri giren kelebek, pencerede uçurtma, dağılan inciler, perdenin ardında dinleyen uşak… Görünce dokun. Gördüklerin "Sarayın anları" defterinde birikir.

## 2.19.0: Gece gezen

- **Gece gezen:** Şehzadelikte yeni bir sır. Gece haritada ağaçların arasından geçen gölgeye dokun ya da avluda fenerini al. Karanlıkta fenerini gezdirip düşürdüğü ipucunu ara; oyalanırsan fenerini üfler ve kaçar.
- **Şüpheliler defteri:** Sekiz kişi, dört ipucu: ayak izi, kırık ayna, sönmüş fener, yırtık kumaş. Uymayanın üstünü çiz. Her oyunda gölge başka biri olur.
- **Yüzleşme:** Kukuletayı parmağınla yukarı çekersin. Yanılırsan suçsuz birini korkutursun; bilirsen onu affeder, yanına alır ya da subaşına verirsin. Yanına alırsan geceleri haritada sana haber getirir.
- **Küçük düzeltme:** Padişah sarayında oda resminin üstündeki göz düğmesi vezirlerin üstünden köşeye alındı.

## 2.18.0: Adına külliye

- **Adına külliye:** Devlet sayfasındaki Eserler sekmesinde yeni bir sayfa. Şehri seç, temeli at; cami, medrese, imaret, darüşşifa ve hamam gözünün önünde yükselsin. İstanbul, Edirne, Bursa ve Konya'nın manzarası ayrı.
- **Vinç:** Ayda üç kez taş bırakırsın. Taş iki çizginin arasına oturursa ustalar hızlanır.
- **Süsler:** Cami bitince çini rengini seç, minareleri dörde ve altıya çıkar, yanına sebil, lale bahçesi, kütüphane, türbe ve arasta ekle. Biriken altın artık gözle görülür bir esere dönüşüyor.
- **Yeni şehir:** Bir külliye bitince başka şehirde yenisi başlar; eskiler sayfada sekme olarak kalır.

## 2.17.0: Yeni saray haritası ve sekmeli yerler

- **Şehzadenin saray haritası yenilendi**: yapılar artık yalnız çatı değil, karşıdan görünen gerçek binalar; bahçede serviler ve nar ağaçları, talimde vuruşan sipahiler, avluda gidip gelenler var.
- **Gece harita okunuyor**: ay ışığı mavisi, kapı kapı yanan pencereler, avluda fenerli bekçi. Arada bir bahçenin ağaçları arasından kara bir gölge geçiyor.
- **Haritada yıldızlar**: o saatte önemli bir işin beklediği yer yıldızla parlar; yere dokununca "Fısıldayan kuyuya in" gibi bekleyen işler yazar. Geceleri bahçeden geçen gölgeye dokunursan sana bir yer gösterir.
- **Kışın harita karlı**: zemin mavi beyaz, yapılar sıcak renkte kaldığı için kolayca seçiliyor.
- **Kalabalık yerler sekmelere ayrıldı**: avluda, talimde, ahırda işler telefonda "Yap, Alışveriş, Konuş, Eğlen" başlıklarında duruyor; önemli iş (★) her sekmede görünür.

## 2.16.0: avlularda canlı olaylar

- **Avlularda on iki canlı olay:** köylünün kâğıdı, kaçan karpuzlar, damdaki kedi, dörtnala ulak, uyuyan nöbetçi, yunuslar ve daha fazlası. Görürsen dokun, küçük bir iyilik gelir; on ikisi bitince ödül var.
- **Anlar defteri:** Has Oda ve avluların anları tek defterde, iki sekmede.
- **Hassa Mimarları:** süren iş yoksa sayfa doğrudan yapılacak eserlerle açılır.

## 2.15.0: saray dört avlu, sayfalar sekmeli

- **Yeni saray:** saray dört avluya ayrıldı (Divan Avlusu, İç Saray, Dış Avlu, Haliç Kıyısı). Her avluda en çok altı büyük yapı var; altında adı ve ne işe yaradığı yazar.
- **Kışın da seçilir:** kar artık zemini beyaza boyamaz, yapılar mavi zeminde açıkça görünür.
- **Kolay dokunma:** yapının bulunduğu bütün alan dokunulabilir. Bir dokunuş seçer, ikincisi içeri girer. Yana kaydırınca avlu değişir, yakınlaştırma durur.
- **Sekmeli sayfalar:** Devlet, Ordu, Görevler, Hazine, Divan, Halk, Elçiler, Casuslar, Ambar, Ocak, Tersane ve Eyaletler konularına ayrıldı. Geniş ekranda bölümler birlikte görünür.
- **Her kutuda açıklama:** Devlet ve Ordu kutularının altında ne işe yaradığı birkaç kelimeyle yazar.

## 2.14.0: Sarayın anları ve hafifleyen sayfalar

- **Sarayın anları:** şehzadenin on iki mekânında kendiliğinden on üç küçük olay olur. Odanın penceresine baykuş konar, mutfaktan tavuk kaçar, babanın kandilleri söner, gece avluda yıldız kayar. Görürsen dokunursun, özelliğin artar; hepsini yaşayana ödül var.
- **Sarayın Gözü kartı:** Görevler sekmesinde hangi mekânda kaç sır ve kaç an bulduğun küçük noktalarla görünür.
- **Sesler ekranı bekletmiyor:** bütün sesler ayrı bir işçide hesaplanır; sayfa açılırken takılma azaldı.
- **Padişahlık sayfaları hafifledi:** kalabalık sahnelerde duran kişiler, küçük resimler ve arka planlar her karede baştan çizilmez. Yavaş telefon taklidinde Halk sayfası saniyede 9 kareden 35'e, saray 25'ten 43'e çıktı.

## 2.13.0: Has Oda'nın anları ve mevsim mührü

**Has Oda'nın on iki anı:** "Bugün" sayfasındaki taht odasında artık kendiliğinden küçük şeyler oluyor. Tahtın kedisi, haberci güvercin, odaya kaçan çocuk, sönen mumlar, uçuşan evrak, perdedeki gölge ve ötekiler. Görürsen dokunursun; hepsi Görevler'deki deftere resmiyle yazılır.
**Mevsim mührü:** her mevsim tek küçük hedef var. Yapınca balmumu mühür basılır; dört mührü tamamlanan yıl altın yıl olur. Kaçırmanın cezası yoktur.
**Daha akıcı oyun:** taht odasının duran parçaları her karede yeniden çizilmiyor, çizim işi beşte bire indi. Bahçe iki kat akıcı, mekân değiştirmek daha hızlı.
**Yılın niyeti:** sadrazam artık her yıl aynı cümleyi kurmuyor; savaşa, hazineye, ambara ve ocağın hâline göre konuşuyor.

## 2.12.0: büyük kazılar ve düzelen hazine

- **Büyük kazılar.** Devlet sayfasında yeni bir kutu: Sakarya, Don-Volga ve Süveyş kanalları ile Haliç köprüsü. Her iş beş etap; parayı verirsin, hendek ufka doğru uzar. Göçen toprağa dokunup temizlersin, sonunda ipi çekip suyu kendin salarsın. Sonuç artık zara bağlı değil.
- **Hazine sarmalı kırıldı.** Akçenin ayarını düşürmek fiyatları sonsuza dek katlamıyor; etkisi yıllar içinde azalıyor.
- **Ölüler maaş alıyor.** Kasa eksiye düşünce yeni bir çıkış var: ölmüş yeniçerilerin maaşını kes, yük beş yıl hafiflesin. Hazine sayfasında da düğmesi var.
- **Dolu kasa işe yarıyor.** "Taşan kasa" sahnesinde para büyük bir kazıya yatırılabiliyor.

## 2.11.3: Bin sanal oyuncunun bulduğu hatalar

- **Üst çubuk:** Dik tablette saat, tarih ve yer adı birbirine girmiyor; yer adı "…" diye kesilmiyor. Odadayken yüzde ve para düğmesine dokununca ne işe yaradıkları yazıyor.
- **Bugün sayfası:** Dik tablette tek ve geniş sütun, oda resmi tam görünüyor. Bilgisayarda sağ yarı boş kalmıyor. Yatay tablette kartlar birbirini örtmüyor.
- **Padişahlık:** Ufak yazılar büyüdü. Küçük yatay telefonda ordu penceresinin düğmeleri ve divan kararları tam görünüyor.
- **Düğmeler:** Ayrıntı, Bilgi, yazı boyu ve dil düğmeleri parmakla rahat basılıyor. Premium penceresinde kapatma ve satın alma düğmeleri hep görünüyor.
- **Kelime ipucu:** Boş yer yoksa hiç çıkmıyor, düğmeyi ya da yazıyı örtmüyor.
- **Küçük düzeltmeler:** Fiyatlarda binlik ayracı, ahırda ayrık satırlar, göz bulmacasında mumun yanında yazı, iki kere yazan "Kütahya sarayı".

## 2.11.2: Giriş yazısı dokununca ilerliyor

- **Giriş yazısı dokununca ilerliyor:** Açılıştaki akan yazıya kısa dokunuş bir paragraf ileri kaydırıyor. Basılı tutunca durması ve sürüklenmesi aynı.

## 2.11.1: Sınırlar ve küçük ekran

- **Nizam ve şan sınırında kalıyor:** Nizam eksiye, şan −100'ün altına düşmüyor.
- **Küçük ekranda İngilizce:** Vezir yetenekleri birbirine girmiyor, "Bugün" kartındaki yazılar kesilmiyor.

## 2.11.0: Çöküş kendi kararlarını söylüyor

- **Çöküş kendi kararlarını söylüyor:** "Neden çöktü?" ekranında devlete en çok zarar veren üç karar yılı, olayı ve seçilen yoluyla çıkıyor. Kararı sadrazam verdiyse o da yazıyor.
- **Geçen yılki kararın işaretli:** Her yıl gelen işlerde geçen yıl seçtiğin yolun köşesinde kum saati var.
- **Yılın niyeti hatırlıyor:** Ocakta sorarken geçen yılki niyetin tutup tutmadığını söylüyor.
- **Usul sessiz yürümüyor:** "Her yıl böyle olsun" denen iş yapılınca tek satırlık haber geliyor (eskiden hiç görünmüyordu).
- **Kelime ipucu:** Divanda seçeneklerin, Görevler'de satırların üstünü örtmüyor.

## 2.10.0: 13 son açık, denge ve son tabloları

- **13 sonun 13'ü de açık:** Sürgün padişah, Kapalı köşk ve Kanun işledi sonlarına ulaşılamıyordu. Artık her birinin kendi yolu var: kayığa binmek, damda yakalanmak, Murad'ın kapıya gelmesi.
- **Her sona ayrı tablo:** 13 hareketli resim `sontablo.js` ile çiziliyor; son ekranının arkasında ve saltanat kartında görünüyor.
- **Hak edilen son:** Toprak kazancı haritadan, tahta geçilen günle karşılaştırılarak sayılıyor. İyi yöneten oyuncu artık yersiz yere "Daralan sınırlar" almıyor.
- **Panzehir:** Zehir sahnesinde ilk yanlış öldürmüyor; hekimbaşının tek şişesi var.
- **Bahar yoklaması:** Her mart ordu, para ve asker varsa eksiğini tamamlıyor.
- **Hazine:** Borcun bir dibi var, dolu kasa da bir karar sahnesi getiriyor (Taşan kasa).
- **Yeni padişah:** Varis toparlanmış bir devletle başlıyor.
- **Acil sahneler öne geçiyor:** Suikast, zehir ve baskın sıradan işlerin arkasında beklemiyor; oyun kapanırsa sadrazama bırakılmıyor.

## 2.9.5: karışan yerler düzeldi

- **Yerler karışmıyor:** iş sürerken yeni oyuna ya da başka yere geçilirse eski yerin sözleri ve seçenekleri yeni yerde çıkmıyor.
- **Tablet ve bilgisayar:** ordu paneli açılınca kareler panelin altında kalmıyor, yanına diziliyor.
- **Harita:** küçük telefonda açık kartın üstüne düğme binmiyor.

## 2.9.4: Buzun altı

- **Yeni kış gizemi: Buzun Altı.** Kasımdan şubata, akşam iç bahçedeki havuz donar ve buzun altında bir ışık yüzer. Karı parmağınla sil, altındakileri bul. Aynı yerde durursan buz çatlar; ışık gelince elini çek. Üç gece sürer, üç sonu var.
- **Sır Duvarı'nda 13. eşya:** mühür kalıbı. İki eski ipucuna iple bağlanır.
- **Öğretici:** "Dokun" yazan karta dokununca da ilerler.
- **Bildirimler** dik ekranda konuşma balonunun ‹ › düğmelerini örtmüyor; padişahlıkta dokunuşu engellemiyor.
- **Ordu paneli** dik ekranda alt menüyü kapatmıyor, "Sefer: nereye?" sayfasının arkasında kalmıyor.

## 2.9.3: yüzler, atlar, Kütahya manzarası ve konuşma tuşları

- Yüz: ağzın üstündeki çizgi ve yandan sarkan saç kalktı; dudaklar yeniden çizildi (dudak.js). Şehzade seçimi, konuşmalar, küçük kişiler ve 8 yıl filmi aynı yüzü kullanır.
- Atlar: gerçek at başı, yele, tek parça gövde, bükülen bacaklar (atciz.js); ahır, yarış, cirit, rüya, film ve muharebede. Tımarda kir ve düğümler yeni ata uyar.
- Rüyada koşan şehzade meşaleyi ve mektubu elinde tutar.
- Saraydan görünen şehir (kutahya.js): dağlar, sıra sıra evler, Ulu Cami; saray içinden kale görünmez.
- İlk gece ulağı: atlılar yolda sırayla gelir; dışarıdaysan yorgan seçeneği çıkmaz.
- Açılış yazısı ve ekranı yenilendi, "beş gün" sözü kalktı.
- Konuşma balonunun altında geri ve ileri tuşları.
- Hedef kutusu: kese ve itibar sayıyla (60 → 75), taht hazırlığı yüzde puanıyla.
- Gizli eşyalar bir kez bulunur, 1/3 sayacı kalktı; şifahane camındaki ışık kemerli cama uyar; mutfak kaselerinin yazıları üst üste binmez.
- Derviş ve hoca başını insan gibi sallar; hamamda kimse yokken sohbet dinlenmez; vezir sorusu düzeltildi.

## 2.9.2: Sır Duvarı'na iki sır

- **Sır Duvarı büyüdü:** Demir baykuş ve boş zırh da duvarda. İki yeni gizli işaret (çark ve kılıç) ve iki yeni ip: kuklanın çarkları saat kulesinden, pusunun kılıçları silah salonundan çalınmış.

## 2.9.1: Bugün göstergeleri

- **"Bugün" sayfası:** Altta o an en çok ilgi isteyen üç şey resmi ve çubuğuyla duruyor (halk, yeniçeri, divan, hazine, ambar). Dokununca kendi sayfası açılıyor.
- **Düzeltme:** Bildirimler Saray ve İmar sayfalarında düğmelerin üstüne binmiyor; resmin üst kenarında çıkıyor.

## 2.9.0: Çarşı teftişi

- **Çarşı teftişi (padişahlık):** "Kılık değiştirip şehre in" artık elle oynanıyor. Üç tezgâhta esnafı kendi gerçek ölçünle yokluyorsun: dirhemi kefeye koy, arşını yanına uzat, kaşığı bala daldır, akçeyi üst üste getir. Dürüstse geç, hileliyse yüzüğünü göster: kılığın düşer, çarşı diz çöker. Dürüst adamı suçlarsan şanın düşer. Yazılı tebdil olayları bir sonraki çıkışta sürüyor.
- **Düzeltme:** "Noktalı kelimeye dokun" ipucu odanın adını ve "Ayrıl" düğmesini örtmüyor; resmin köşesinde çıkıyor.

## 2.8.0: Kuklacı sırrı ve akşam ışığı

- **Yeni sır, Kuklacı:** 10. günden sonra bir gece avluda sahipsiz bir kukla arabası duruyor. İpli kuklalar üstüne yürüyor; parmağını iplerin üstünden çekip kesiyorsun. İpi kesilen kol sarkıyor, hepsi kesilen kukla yığılıyor. İkinci gece tel ipler ve altın ipli bir dost, üçüncü gece kuklacının dev elleri geliyor. Üç ayrı son.
- **Sır Duvarı:** duvara kuklan da asılıyor, iki yeni bağ var (kuyu ve ayna).
- **Akşam ışığı:** gün batarken odalar gri görünmüyor. İçerisi kehribar, bahçe ve avlu gül kızılı; kandiller daha erken yanıyor.

## 2.7.0: Arz Odası küresi ve sarayın gecesi

- **Arz Odası (Dış ilişkiler):** liste yerine elle çevrilen bir dünya küresi. Hediye, ticaret, ittifak, casus, savaş ve barış simgelerini tutup bir devletin bayrağına götürüyorsun; ulak gidiyor, cevap baloncukla geliyor. Altın ip ittifak, mavi ip ticaret, kırmızı ip savaş.
- **Sarayın gecesi:** akşam olunca açık dairelerin pencereleri yanıyor, denize ay ışığı vuruyor, fenerli bir bekçi avluları dolaşıyor. Bekçiye dokun: konuşur, ayda bir kez Nizam +1 verir.
- **Düzeltme:** "Noktalı kelimeye dokun" ipucu dik ekranda üst çubuğu ve alt menüyü örtmüyor.
- Şeref Ali Kalaycı'nın 2.6.3 sürümü içinde.

## 2.6.3: Uyuyan şehzade

- **Uyuyan şehzade yeniden çizildi:** sağ yanına yatıyor, eli yanağının altında, nefes alıyor; gözleri ağır ağır kapanıyor, yorgan bedeninin kıvrımını izliyor. Mum sönünce yüzüne ay ışığı vuruyor.
- Dört şehzade de kendi yüzüyle, padişah olunca bıyığı ve sakalıyla uyuyor. Odadaki uyuyan ve şifahanedeki hastalar da aynı çizimle.
- "Erken kalk" düğmesi artık yatağa uzanırken de görünüyor. Kod: `uyuyan.js`, `hareket.js` (hooks.uyku).

## 2.6.2: Şehirde şehzadenin düşünceleri

- **Şehirde şehzadenin düşünceleri:** çarşıya, Ulu Cami'ye ve kervansaraya ilk gelişte yerin tanıtımı ve şehzadenin aklından geçen söz artık görünüyor.
- **Dönüş düğmesi:** "Saraya dön" yazısı ile süresi arasına boşluk kondu.

## 2.6.1: Kubbealtı levhası ve küçük düzeltmeler

- **Kubbealtı:** padişahın kafesi üstündeki levhada artık gerçek hat yazısı var: "Adalet mülkün temelidir".
- **Eski kelimeler:** altı noktalı kelime satırdaki boşlukları bozmuyor.
- **Küçük düzeltmeler:** sarnıç oyunundaki ipucu dar telefonda kenara değmiyor, İngilizcede korsan tehdidi "35%" diye yazılıyor.

## 2.6.0: Dört ayrı şehzade

- **Dört ayrı şehzade:** Korkud, Ahmed, Orhan ve Yakub'un yüzü, kaftanı, sarığı ve duruşu ayrı. Seçme ekranında, odalarda, küçük oyunlarda ve tahtta hep kendi görünüşüyle.
- **Herkesin kendi sözü:** her şehzadenin bir huyu var. Olaylarda, sohbetlerde, sofrada, babanın huzurunda, taht kavgasında ve padişahlığın on üç kararında yalnız ona özgü bir cevap çıkar; öbür cevaplar da durur.
- **Oyunun kendi simgeleri:** telefonun emojileri yerine Empeira'nın çizimleri.
- **Eski kelimeler:** noktalı altı çizili kelimeye dokununca kısa açıklaması çıkar. Tam liste Ayarlar'da ve padişahlık menüsünde.
- **Geçmişe dön:** bir karara dönünce öteki cevaplardan hangisini vereceğini artık sen seçersin.
- **Savaş:** kanattan dolanan düşman önce dümdüz gelmiyor, okun gösterdiği yoldan gidiyor.
- **Düzeltmeler:** bildirimler balonu örtmüyor, Bugün sayfasındaki resmin yazısı rahat okunuyor, filmlerde soru ve düğmeler yüzlerin üstüne binmiyor. İngilizce metinler baştan okundu.

## 2.5.5: Karakter sesleri kalktı

- **Karakter sesleri kalktı:** artık kimse sesli konuşmuyor; Karagöz ile Hacivat da. Sözler balonda ve yazıda okunur, konuşanın ağzı söz kadar oynar. Ayarlardaki düğmesi ve ses kodu tamamen silindi.
- **Kalan sesler:** arka plan sesleri, müzik, satranç ve mangala taşları, Karagöz'ün çalgısı ve gülen seyircisi eskisi gibi. Şah çekilince telefon yine titrer.
- **Yalnız sesle söylenen sözler yazıya geçti:** gece casusunda nöbetçinin "Kim var orada?" diye seslenişi ve kılıç düellosunda rakibin lafı artık balonda.
- **Filmler:** uzun sözler okunacak kadar ekranda kalıyor.
- **Düello:** dik ekranda rakibin uzun adı kalplerin üstüne binmiyor.

## 2.5.4: Yüzler, simgeler ve sonuç kutuları iki dilde aynı

- **Sonuç kutusu doğru başlıkla:** kaybettiğin puan kırmızı ve "Değişim" başlığıyla, sağlık durumun "Durumun" başlığıyla yazılır; yalnız kazandıkların "Kazandıkların"da durur.
- **Yüzler iki dilde aynı:** konuşan kişinin yüzü söylediği söze göre değişir; Türkçede gülen, İngilizcede de güler.
- **Düğmelerde anlamlı simge:** kişiyle ilgili düğmede o kişinin yüzü, işle ilgili olanda işin simgesi var; boş baklava simgesi azaldı. Hamam düğmelerinde hamam tası.
- **"Baban nereye gidiyor?" sorusu:** simge artık doğru cevabı ele vermiyor (A, B, C, D), ipuçları kısaldı, şıklar telefonda ekrana sığıyor.
- **Bugün sayfasındaki resme dokun, içeri gir:** resim bulunduğun yerdir; köşesinde "İçeri gir" yazar. Kapalı yerde ve yoldayken çıkmaz.
- **Yahya'nın adı** konuşurken baloncukta ve altında yazıyor.
- **İngilizce:** herkes tek adla geçiyor (Hüseyin Usta, Hasan the groom, Mehmed Efendi the scribe…); sözü söyleyen kişi daha doğru bulunuyor.

## 2.5.3: Kim neredeyse resimde de orada

- **Resimde kim varsa menüde de o var:** konuşabileceğin kişi resimde durur, durmayanla konuşulmaz. Baban ikindide bahçedeki gölgelikte musahipleriyle oturur, Hoca Sinan Efendi ikindiden sonra kütüphanededir, Ferhad Ağa ve Sipahi Bali talim meydanında, Hacı Ömer sandıklarıyla avludadır. Herkes kendi saatinde gelir, saati dolunca gider.
- **★ ile bekleyen kişi resimde bekler:** derviş bahçede ağacın altında, çırak Ali bir köşede ağlarken, elçi ocağın yanında.
- **Yazılar güne uyar:** cuma günü dershanede ders de talebe de yok; yağmurda talim meydanı tozlu değil, ıslak; divan günü sabahı "bugün divan yok" yazmıyor. Kapıdaki yol, resimde işlekken izlenir.
- **Yürüyen şehzade doğru sırada:** önündeki muhafızın, ateşin ve gölgeliğin arkasından geçer.
- **Başlıklar aynı:** keçe külah, takke ve miğfer uzaktan da portredeki gibi görünür.
- **Kâtip Mehmed Efendi** ile sabah divandan önce de konuşulur.
- **Gece mutfağı** artık solmuş görünmüyor; ocakların ışığı yeter.
- **İngilizce** yazılar bütün bu değişiklikleri de söylüyor.

## 2.5.2: Konuşan yüzler ve çabuk açılış

- **Konuşan kişi önde durur:** sözü kim söylüyorsa resimde o görünür, yüzü de söze uyar: güler, şaşırır, kaşını çatar, sevinince gözü dolar. Öne geçen kişi arkada küçük hâliyle bir daha oturmaz. Hoca Sinan Efendi'nin ve Abdi Efendi'nin gözlükleri de artık takılı. Bahçedeki dervişin gözleri anlatıldığı gibi kapalıdır; davet resimlerinde yüz haberin kendisine uyar.
- **Oyun daha çabuk açılır:** yaklaşık 250 dosya tek pakette toplandı. Beklerken ilerleyen bir yükleme ekranı var.
- **Bilmece, sınav ve bulmaca:** şıklar A, B, C diye durur, sorunun bütünü cevap verene kadar üstte kalır. "Baştan oku" sorudan önceki sözleri yeniden gösterir.
- **Cirit ilk günden oynanır.**
- **Duyuru resimleri** oyunun kendi sahnelerinden çizilir: okul zamanı gerçek dershaneyi, tören gerçek meydanı gösterir.
- **Yer menülerinde önemli iş başta:** ★ işler en üste çıkar, tek kalan düğme satırı doldurur, altta boş delik kalmaz.
- **Dar ve küçük telefonlar:** uzun cevaplar, imar haritasının yazısı, soru paneli ve sofra konuşmaları ekrana sığar; kazanç rozetleri soruyu örtmez.
- **Karagöz:** ipucu yazısı perdenin çerçevesine binmez, soru gelince çekilir.
- **İlk akşam:** sofrada boş bekleme kalktı; gece nöbetçisi kapıya dönük durur.
- **İngilizce:** aynı şey her yerde aynı adla geçer (Renown, Insight, Statecraft, dinner…); iki anlamlı sözler yerine göre ayrıldı. Düğme simgeleri iki dilde aynı.

## 2.5.1: Sesler, akşam ışığı ve düzgün İngilizce

- **Karakter sesleri:** herkes balonundaki söz kadar, kendi sesiyle konuşur: paşa, anne, çırak, elçi, Karagöz… Tersane, eyalet, mektep, tophane ve otağdaki kişiler de konuşuyor. (2.5.5 ile kalktı.)
- **Padişahlıkta her sayfanın kendi arka planı:** imarda çekiç, tersanede deniz ve martı, tophanede ateş, haremde ut, gizli odada gece, vakayinamede kalem. Mevsime ve saate göre değişir; akşam çekiç susar, gece cırcır böceği başlar. Saat kulesinin de kendi sesi var.
- **Akşam her sayfada akşam:** saat ilerleyince resimler kızarır, gece kararır; taht odasının penceresinde yıldız çıkar.
- **Satranç:** boş kareye kıl payı kaçan dokunuş artık en yakın taşını seçer (şah çekilince tahta sarsılırken dokunuş boşa gidiyordu).
- **İngilizce:** iki parçadan eklenen 138 cümle baştan kuruldu; unvanlar, tarihler, yüzdeler ve büyük sayılar her yerde aynı biçimde yazılıyor.
- **Dil düğmesi başlıkta:** sağ üstteki "English / Türkçe" düğmesi oyunu tek dokunuşla öbür dile çevirir; "Telefonu yan çevir" ekranında da var.
- **Okuma süresi:** söz balonu yazının uzunluğuna göre ekranda kalıyor. Parmağın ekrandayken ay dönse de sayfa kaymıyor.
- **Ekrana sığmayanlar:** dar telefonda uzun ay adı menü düğmesini dışarı itiyordu; pencerelerin üst şeridinde son kartlar ekranın dışında kalıyordu; kesilen kart yazıları, taşan fiyatlar, birbirine binen düğmeler ve tablet boşlukları da giderildi.
- Seçeneklerin yanındaki simgeler yazıyla uyuşuyor ("Kuyuya git" yazısında yatak, "Look at the map" yazısında at çıkıyordu).

## 2.5.0: Padişahlık saati

- **Padişahlıkta saat ve yavaş zaman:** sağ üstte şehzadelikteki gibi saat var, zaman ona bağlı akıyor. Bir ay eskiden 5,5 saniyeydi, artık 48 saniye.
- Her ay bir gün gibi yaşanır: saat 07:00'de başlar, akşam olunca saray turuncuya, gece laciverde döner; gece olunca ay değişir.
- Pencere, sahne ya da bekleyen karar varken "Saat bekliyor" yazar. Oyunu kapatıp açınca saat kaldığı yerden sürer.
- Demir Gözcü: baykuş bakarken donup beklersen sarkaç artık sana çarpmaz.

## 2.4.0: Vakayiname ve Demir Gözcü

- **Vakayiname (padişahlık):** saltanatın kaydı artık resimli bir kitap. Her yaprak bir yıl; sayfayı parmağınla çevir, minyatüre dokun, olayı oku.
- Yılda bir kez altın hokkasını bir resme sürükle: o olay altınla yaldızlanır, şanın artar.
- **Yeni sır, Demir Gözcü (şehzadelik):** gece terk edilmiş saat kulesinde dev bir demir baykuş oturuyor. Arkası dönükken basılı tutup yürü, dönerken bırak ve don. Üç gece; yolda sarkaçlar, sonunda kalbini durdurma var.
- Aynı gece birden çok gece sırrı üst üste binmiyor.

## 2.3.0: Tophane ve Otağ

- **Tophane (padişahlık):** teknoloji penceresi artık yaşayan bir dökümhane. Ocaktaki kızgın potayı topa, tüfeğe, gemiye ya da haritaya bırak; o sanat ilerlesin.
- Körüğe altı kez basınca ocak kızar, sıradaki iş %15 ucuzlar (yarım yılda bir). Topa dokun, karşı sırta ateş etsin.
- **Otağ (padişahlık):** sefer penceresi artık harita masası. Tuğu düşman kalesine sürükle, sefer başlasın; askerlere ve atına dokunarak kimin gideceğini seç.
- Sefer sürerken ordunun yürüyüşü, kuşatma ve kış canlı görünür. Yeni: çuvalı orduya sürükle (zahire), ateşe dokun (moral); ikisi de üç ayda bir.

## 2.2.0: Eyalet haritası

- **Eyalet haritası (padişahlık):** altı eyalet parşömen haritada yaşıyor. Duman eşkıyayı, kalabalık şikâyeti, altın geliri, sancak valinin sadakatini gösterir.
- Tepsideki mührü (müfettiş, kaftan, vergi affı, eşkıya takibi, asker) eyalete bırak; atlı İstanbul'dan yola çıkar.
- Valinin sözü doğru olmayabilir. Gerçek hâl görününce yazı yeşile döner.
- Düzeltme: padişah ölürken oyun kapanırsa saltanat sonsuza dek sürüyordu; ölüm sahnesi artık yeniden gelir.
- Yeni: **kapıdaki köylü.** Üç ayda bir en dertli eyaletten bir köylü gelir; dokun, vali hakkındaki gerçeği söylesin.

## 2.1.0: Tersâne-i Amire

- **Tersâne-i Amire (padişahlık):** tersane artık yaşayan bir Haliç kıyısı. Tezgâhtaki gemi modelini boş kızağa bırak, yapımı başlasın. Omurga, kaburga ve kaplama ay ay büyür; biten gemi kızaktan suya iner.
- **Zincir:** Haliç'in ağzı kışın zincirle kapalıdır. Nisan'da açılınca donanmayı oraya sürükle, Akdeniz seferi başlasın.
- Yeni: **çekiç.** Dört ayda bir, parlayan kızağa dokunup çekiç vur; o gemi bir ay erken bitsin.
- Kereste yığınına ve zift kazanına dokunarak ambar dolar, gövdeler onarılır. Eski ayrıntılı pencere "Defter" düğmesinde.

## 2.0.0: Yazıyla konuşan saray, Enderun Mektebi

- **Sesli konuşma kaldırıldı:** hiçbir karakter yazıları sesli okumaz. Sözler yalnız yazıyla görünür. Çarşıdaki satıcı bağırışları, "Sesli dinle", "Sesli anlatım" ve hoparlör düğmesi de kalktı. Müzik, kuş, rüzgâr ve kılıç gibi sesler duruyor.
- **Enderun Mektebi (padişahlık):** iç oğlanları artık avluda ders görüyor. Oğlanı tut; rahleye, talim direğine ya da gemi havuzuna bırak, dersi değişsin.
- Altın kapıya bırakırsan Has Oda'ya girer, tuğlu kapıya bırakırsan vezir çıkar.
- Yeni: **aferin.** Ayda bir, başında yıldız parlayan oğlana dokun; dersinde bir adım öne geçsin.

## 1.99.0: Yürüyen Zırhlar

- **Yürüyen Zırhlar (şehzadelik, yeni gece gizemi):** silah salonundan demir sesi geliyor. Feneri al, avludan içeri gir.
- Işığı parmağınla gezdirirsin. Karanlıkta kalan zırh gözleri kızararak sana yürür; ışığı üstünde tutarsan donar ve yerine döner.
- Meşaleleri ışığı üstlerinde tutarak yak. Yakalanırsan kılıcın rüzgârı bir meşaleyi söndürür.
- Üç gece sürer. Son gece zırhlardan biri nefes alır: sesini dinle, bul, miğferine dokun.

## 1.98.0: Adalet Meydanı

- **Adalet Meydanı (padişahlık, Devlet > Halk):** halkın beş katmanı artık meydanda karşında duruyor. Mutluysa zıplar, kızgınsa meşale yakar; dokununca derdini söyler.
- Ortadaki büyük terazi adaletini gösterir: adilsen yürek ağır basar, gök açılır, güvercinler uçar; zalimsen kılıç ağır basar, gök kararır.
- Kulenin ipini aşağı çek, adalet çanı çalsın, divan toplansın.
- Yeni: **kese ihsanı.** Üç ayda bir keseyi bir topluluğa sürüklersin; o sevinir, ötekiler biraz kıskanır.
- Kadının arkasındaki altın yığını rüşveti gösterir. Müfettişin fenerini kadıya sürükle, altınlar saçılsın.

## 1.97.0: Elçiler Yokuşu

- **Elçiler Yokuşu (padişahlık, Devlet > Elçiler):** Galata sırtında her yabancı elçinin kendi memleketine benzeyen bir konağı var. Atlı elçini tutup bir konağa sürüklersin; yokuşu çıkar, kapıda ya karşılanır ya geri çevrilir.
- İlişki konaktan okunur: dost konağın pencereleri ışıl ışıldır, sancağı dalgalanır. Savaştığın devletin konağı tahtayla çakılıdır. Dokununca elçisi kendi diliyle laf atar.
- Kapıda mektupla bekleyen elçiyi divan kapısına sürükleyince huzura çıkar. Gökteki hilal bayram yaklaştıkça dolar.
- Unvanlar artık madalya: dolan çember ne kadar kaldığını gösterir. Eski ayrıntılı pencere "Defter" düğmesinde.

## 1.96.0: Harman

- **Harman (padişahlık, her ağustos):** harman sahnesinde "Harmana in, orağı sen salla" seçeneği var. Parmağın orak olur: başakların üstünden kaydır, biç.
- Yel değirmeni döner, köylüler yanında biçer; ama ufuktan fırtına yaklaşır. Güneşli tarla yavaş yavaş kararır, şimşek çakar, yağmur iner.
- Taşa vurma, orağın körelir. Tavşanı bırak, kaçsın. Tek sallayışta yirmi altı başak biçersen köy ayağa kalkar.
- Kağnı doldukça kazanç büyür: ambara giren buğday yüzde 35'e kadar artar, halk ve şan da kazanırsın.

## 1.95.0: Yaşayan Ambar

- **Yaşayan ambar (padişahlık):** Ambar sayfası artık iskeledeki devlet ambarı. Buğday yığını ambar boşaldıkça gözünün önünde iner.
- Çuvalı ekmek sırasındaki halka ya da tüccara sürükle; keseyi gemiye götür, Mısır'dan buğday gelsin.
- Dört mevsim: kışın kar yağar, deniz buz tutar; yazın başaklar sararır, yağmur az düşerse tarla çatlar.
- Köylüye, halka, tüccara dokun: kendi sesleriyle konuşurlar. Serçeleri kovmayı unutma.
- Akçenin ayarı düştükçe elindeki para bakıra döner. Eski ayrıntılı pencere "Defter" düğmesinde.

## 1.94.0: Sır Duvarı

- **Sır Duvarı (şehzade dönemi):** odandaki perdenin ardında gizli bir duvar var. Çözdüğün dokuz sırrın eşyaları buraya asılıyor; çözülmeyenlere dokununca nereye, ne zaman gideceğini söylüyor.
- Mumu gezdir: eşyaların altındaki gizli işaretler kızarır. Aynı işareti taşıyan iki eşyanın arasına kırmızı ip ger.
- Bütün ipler tek adama varır: Mühürdar. O gece odana gelir. Karanlıkta yüzüğünün parıltısını yakala, sonra kılıcını çek.
- Son karar senin: babana teslim et, siyah yüzüğü tak ya da onu affet. Yüzüğü takarsan kuzgunlar sana mektup getirir.
- Sır çözülünce dervişin, Hoca'nın, Hürrem'in ve Mühürdar'ın sözleri kendi sesleriyle okunuyor.
## 1.93.1: Dava ekranı ve uzun pencereler

- **Dava ekranı:** 1.92.0'dan beri telefonda karar düğmeleri davanın yazısını örtüyordu; düzeldi.
- **Uzun pencereler:** köşede hep görünen bir ✕ var, kapatmak için en alta inmek gerekmez.
- **Yüzdeler:** Türkçede %18, İngilizcede 18% diye yazılır.
- Hazine penceresindeki öğüt düğmesinde fiyat çerçeveye taşmıyor. Premium yazısı ortada.
- Avluda kale topu artık topçu talimi: öğle topu 1566'da yoktu.

## 1.93.0: Kör Kuyu

- **Kör Kuyu (şehzade dönemi):** gece avludaki kuyu adını fısıldıyor. Fenerle iple aşağı in; kirişlerin, ızgaraların, yarasaların, duvardan uzanan ellerin arasından süzül.
- Dipte sudaki yüz gözünü açar: hızlı hızlı dokun, tırman! Yetişirse ayağından tutar.
- Üç gece sürer; sonunda siyah taşlı yüzüğün sahibi ortaya çıkar ve son kararı sen verirsin.
- Kuyudaki ses, yeni ses sistemiyle senin adını gerçekten fısıldıyor. Buğulu Ayna ve Sır Sandığı'nın da kendi arka plan sesi var.
- Ayarlardan titreşimi kapatınca artık bütün oyunlarda kapanıyor.

## 1.92.0: Ses, satranç ve perde

- **Satranç:** sana şah çekilince telefon titrer, tahta sarsılır, kırmızı "ŞAH!" yazısı çıkar ve tehdit eden taş çizgiyle gösterilir. Matta uzun titrer. iPhone tarayıcıda titreşime izin vermez; orada sarsıntı ve ses uyarır.
- **Şah ile vezir ayrıldı:** vezir uzun altın taçlı ve turkuaz kuşaklı, şah kısa, hilalli ve kırmızı kuşaklı. "Taşları tanı" düğmesi hepsini gösterir.
- **Taşlar takılmıyor:** dokunarak da sürükleyerek de oynanır. Oynayamayan taş nedenini söyler, oynayabilenler parlar.
- **Mangala:** taşlar kuyulara tek tek düşer, her taşın kendi sesi ve sayısı aynı anda gelir. "Pes et" artık önce "Emin misin?" diye sorar (satrançta da).
- **Karagöz ile Hacivat:** perde baştan yapıldı. Yedi oyun, iki kahraman, sahnede eşya, gülen ve alkışlayan seyirci; Karagöz sana soru sorar, cevabına göre oyun değişir.
- **Karakter sesleri:** sözler balonda ve metinde görünür. Metni okutan düğme, sesli anlatım ve satıcı bağırışları 2.0.0 ile, karakter sesleri 2.5.5 ile kalktı.
- **Arka plan sesleri:** her yerin kendi sesi ve yankısı var (bahçede kuş ve havuz, hamamda damla, dehlizde yankı, kışın ocak ateşi). Saate, mevsime ve havaya göre değişir.
- **Ayarlar:** arka plan sesleri, müzik ve titreşim ayrı ayrı kapanır.

## 1.91.0: Gizli oda

- **Gizli oda:** mum ışığında bir dünya haritası. Pelerinli casusu istediğin saraya, meşaleyi ağına, kadırganı korsanların üstüne sürükle.
- **Kuzgunun mektubu:** casus haberleri görünmez mürekkeple gelir. Mumu mektubun altında gezdir, yazı ısındıkça ortaya çıkar.
- Kervanlar ve gemiler haritada yürür; yolun rengi güvenliğini gösterir.

## 1.90.0: Kubbealtı

- **Kubbealtı canlandı:** paşalar sedirde oturuyor. Mührü kimin üstüne sürüklersen sadrazam o olur, çapayı verdiğin kaptan olur; masaya geri koyarsan azledilir. Kese gönül alır, kement ise son sözdür.
- Fesat büyüyünce iki paşa fısıldaşır: üstlerine dokunup dinle.
- Alttaki bildirim artık sahnedeki eşyaların üstünü kapatmıyor.

## 1.89.0: Buğulu Ayna

- **Buğulu Ayna (şehzade, akşamüstü hamam):** buharı parmağınla sil, altındaki harflerden sözü çöz. Camda el izi belirince hemen sil; yoksa maskeli gölge üstüne atılır. Üç akşam, son akşam arkana dönersin; maskenin altındaki yüz seni şaşırtacak.

## 1.88.0: Kazan başında

- **Yeniçeri Ocağı canlandı:** kışla avlusunda büyük kazanı parmağınla karıştır, askerle çorba iç; moral yükselir (ayda bir).
- Yeniçerilere dokun, sırayla ateş etsinler; davula vur. Moral çok düşünce hava kararır, kazan sallanmaya başlar.
- Asker maaşı, tüfek talimi, evlenme izni ve dışarıdan asker tek ekranda; ulema ve kanunlar yanındaki düğmede.

## 1.87.0: Yaşayan hazine

- **Hazine yaşayan bir oda oldu:** altın yığını paran kadar büyür, soldan gelir sağdan gider taşınır, defterdarın terazisi farkı gösterir. Rüşvet arttıkça fareler çoğalır ve altın kaçırır; dokunup kovala.
- **Vergiler yüzlerden okunur:** oranı kaydırdıkça köylünün, esnafın, madencinin yüzü değişir.
- Eski ayrıntılı tablo "Defter" düğmesinde duruyor.

## 1.86.0: Yaşayan aile odası

- **Aile sayfası yaşayan bir oda oldu:** annen, eşin, çocukların ve harem ağası aynı odada oturur. Kime dokunursan sana bir şey söyler, sağda onun yüzü ve yapabileceklerin açılır. Uzaktaki çocuklar duvarda resim olarak durur, bebekler beşikte sallanır.
- **Çocuğunla saklambaç:** üç tur, beş saklanma yeri. Kıpırdayan perdeye, sandığa ya da küpe dokun.
- Haremin huzuru odanın kendisinden okunur: huzur bozulunca oda kararır, para bollaşınca kandiller artar.

## 1.85.0: Sır sandığı

- **Sır sandığı:** dördüncü günden sonra yatağının altında bir sandık belirir. Dört gün, dört kilit, hepsi parmakla: halkaları çevirip gözü tamamla, aynalarla mum ışığını aya taşı, kalp atışını dinleyip şifreyi bul (iğneye dikkat), kırık aynayı parça parça birleştir. Her kilitten bir ipucu çıkar; aynadaki yüz son sırrı söyler.
- Bir işin sonucu yatay telefonda artık yarım satırda kesilmiyor.

## 1.84.0: Yangın gecesi

- **Yangın gecesi:** İstanbul yanınca "Yangının başına geç" seçilebilir. Basılı tuttuğun yere tulumbacılar su sıkar; sağlam eve dokunursan yıkılır ve ateşin yolu kesilir; uçan köze dokununca söner; pencereden el sallayan, su yetişirse kurtulur. Rüzgâr döner, su biter, yağmur gelene kadar dayanırsın.
- Kendi oynadığın işler (tutulma, yangın) sadrazama bırakılınca artık bedelsiz geçmiyor: sadrazam öteki yollardan birini seçer.

## 1.83.0: Kurt Boğazı

- **Kurt Boğazı:** şehzadenin yeni gece macerası. Atın sırtından, kendi gözünden karanlık ormanda dörtnala gidersin. Kaydır: yön. Yukarı çek: atla. Aşağı çek: eğil.
- **Kurtlar ve Maskeli Süvari:** yanından yetişip saldırırlar. Halka yeşile girince dokun: kılıç, kritik. Tam vaktinde atlamak ve eğilmek de kritik sayılır, atını hızlandırır.
- **Üç gece, bir sır:** yarısı yırtık mektup, gümüş maske ve en sonda Ak Kurt. Onun önünde kıpırdamadan durman gerekir. Üç farklı son var; sonrasında her gece serbest koşabilirsin.
- Padişahlıkta karar bekleyen ★ iş artık yazıyla değil, kartın kendisi parlayarak gösterilir. Tek eyalet ekranında "Eyaletler" düğmesi satırların üstüne binmez.

## 1.82.0: Surun altına lağım

- **Surun altına lağım:** kuşatma sürerken "Bugün"de yeni bir iş çıkar. Lağımcılarla toprağın altına inersin; parmağını izleyerek kazarsın, kayadan ve su ceplerinden kaçarsın.
- **Dur ve dinle:** kazdıkça ses çıkar, karşı lağımcılar o sese gelir. Durursan hem saklanırsın hem yerlerini duyarsın. Karşılaşırsan halka yeşile girince vur.
- **Fitil:** barutu kulenin altına yerleştir, fitil bitmeden geri kaç. Kule taş taş göğe uçar, surda gedik açılır, kuşatma çok kısalır.
- Şehir camisi, medrese ve kale artık geceleri ışıklı. Talim meydanındaki kukla dokununca bütünüyle sallanıyor, çift görünmüyor.

## 1.81.0: Rüyaya dokun

- **Rüyaya dokun:** uyurken gördüğün dokuz rüyanın hepsi artık parmağına cevap verir: çınarın yaprakları savrulur, kitaptan harfler uçar, denizden su sıçrar. Dokununca gece yavaşlar.
- **Mühür parçaları:** her rüyanın bir köşesinde altın bir mühür parçası pırıldar. Beş ayrı rüyadan beşini topla, mühürde kimin adı yazdığını gör; sırrı annene anlat, içinde sakla ya da denize at.
- **Kâbus:** parmağın mum olur. Işığı cellatların üstünde tutarsan geri çekilirler; tutmazsan yatağına varırlar.
- Hikâye duyuruları artık sen uyurken açılmıyor. Rüyanın yazısı yukarı, "Erken kalk" düğmesi köşeye alındı. Mangalada "Bir daha!" yazısı dik ekranda taşmıyor.

## 1.80.0: Kadırganın dümeni

- **Kadırganın dümeni:** Korsan tehdidi büyüyünce "Bugün" sayfasında yeni iş çıkar: sisin içinde Kara Kadırgayı kovala.
- Kaydırınca dümen kırarsın, basılı tutunca topun nişanı uzağa açılır. Nişan geminin üstüne gelince bırak. Tam ortası **kritik**.
- Düşmanın güllesi nereye düşecekse deniz orada parlar; yana kaç. Üç yara alırsan kaçar.
- Kara Kadırga yavaşlayınca mahmuzla ve batır. Korsan tehdidi düşer, hazineye ganimet girer.

## 1.79.0: Şahinin gözü

- **Şahinin gözü:** İç bahçeye yaralı bir şahin konar. Koluna alırsan onun ardından uçarsın: parmağınla yönel, basılı tut, kanat kapayıp dal, halka yeşerince bırak.
- Tam dibinde bırakırsan **kritik pençe**. Zaman yavaşlar, tüyler savrulur.
- Göğe kartalın gölgesi düşerse yana kaç: şahin takla atıp sıyrılır.
- Üç uçuş, bir sır: her akşam geçen kara kuzgun kime mektup taşıyor? Sonunda üç yol var. Sonrası serbest uçuş.

## 1.78.0: Taşların sesi

- **Mangala:** Taşlar tek tek uçup kuyulara düşer. Kuyuya basılı tutunca son taşın nereye düşeceği parlar. Kaptığın taşlar hazinene akar.
- **Satranç:** Taşlar eski karesinden kayar, alınan taş savrulup kenarda dizilir. Şah tehlikedeyse karesi kızarır, mat olunca devrilir.
- Mangalada tahta artık yazı uzadıkça zıplamıyor.

## 1.77.0: Tek nefeste

- **At tımarı canlandı:** Kamera çalıştığın yere yaklaşır. Baştan kuyruğa tek nefeste fırçalarsan ya da düğümü bir çekişte açarsan KRİTİK olur.
- Atın alnına dokun, başını sana yaslasın. Sırtına konan sineği kov, yoksa ısırır.
- İngilizcede yarısı Türkçe kalan on beş yer düzeltildi.

## 1.76.0: Yıldızname

- **Yıldızname:** Geceleri hoca avluda göğe bakıyor. Göğü parmağınla kaydır, resimdeki şekli bul, yıldızdan yıldıza çizgi çek. Tamamlanan takımyıldız ışıktan bir bedenle canlanır.
- Bulutlara dokununca dağılır, kayan yıldızı yakalarsan gece uzar. Süre biterse gün ağarır.
- Her gecenin kehaneti ertesi gün çıkar ve bir seçim getirir. Dördüncü gece kuyruklu yıldız ve üç ayrı son.

## 1.75.0: Tazıyla av

- **Tazı:** ava artık sadık tazınla çıkarsın; vurduğun avı koşup getirir. Üstüne dokunursan sevinir, ok harcamaz.
- **Yeni hayvanlar:** tavşan, keklik, ördek, tilki, ceylan, turna, yaban domuzu ve keçi baştan çizildi; bacakları, kanatları, kulakları ayrı oynar.
- **Elinde yay:** ok dokunduğun yöne döner, bırakınca kiriş titrer. Vuruşta tüy ve yaprak saçılır; tam ortadan vuruş KRİTİK olur ve bir buçuk kat puan verir.
- **Çalı kıpırtısı:** av çıkmadan önce çalı sallanır, dikkatli göz önceden görür.

## 1.74.0: Son düzlük

- **At koşusu son metreye kadar:** geride kalan rakip toparlanır, yarışta iki kez biri atağa kalkar; başa baş bitişte zaman ağırlaşır, kalp sesi duyulur.
- **Rüzgâr altı:** öndeki atın hemen arkasında kalırsan atın daha az yorulur. Art arda iki kusursuz atlayış bir kamçı kazandırır.
- **Cirit kritik:** yeşilin ortasındaki altın çizgide atarsan tam göğsünden vurursun: +2, savuşturulamaz.
- **Kamera:** iki oyunda da kamera hızla sokulur, vuruşta sarsılır, hız çizgileri akar. "Az hareket" ayarında kamera durur.
- **Düzeltme:** ciritte önceki turun yazısı sonraki turlarda ekranda kalmıyor.

## 1.73.0: Okun peşinde

- **Okçuluk yeniden:** yay artık kendi elinde; basılı tuttukça kiriş gerilir, kamera hedefe sokulur, nefesin azalınca kalbin duyulur.
- **Okun peşinden giden kamera:** bırakınca ok hedefe doğru uçar, hız çizgileri akar; tam ortaya gidecek ok ağır çekimde izlenir.
- **Kritik ve seri:** tam ortadan vuruş KRİTİK olur, üst üste iyi atışlar seri sayar. İsabette kıymık ve altın halka saçılır. Puanlar aynıdır.
- **Düzeltme:** ıskalanan oklar havada siyah nokta gibi asılı kalmıyor.

## 1.72.0: Canlı sahneler

- **Canlı sahneler her yerde:** padişahın Hazine, Halk, Harem, Ocak, Ulak, Ambar gibi ayrıntı sayfalarının arkasında o yerin sahnesi soluk ve canlı durur; boş duran alanlar doldu.
- **Resimli görevler:** Görevler ve Bugün listelerindeki işlerin yanında küçük canlı resim var; nereye gideceğin okumadan anlaşılır.
- **Yeni sahneler:** Harem (fıskiye ve oynayan çocuk), Mahya (minareler arasında ışıklar), Sarnıç (kayık ve fener).

## 1.71.0: Kale altı

- **Kale altı (şehzade):** kütüphanede rafın ardındaki boşluktan kalenin altına inilir. Taş dehlizler gözünden bakılarak, üç boyutlu gezilir; her inişte yollar yeniden kurulur.
- **Meşale ve bekçi:** meşale yandıkça tükenir, duvar meşaleleri tazeler ve güven verir. Karanlıkta dolaşan kukuletalı, ona baktığın sürece neredeyse kıpırdayamaz; yanına gelirse halka daralırken tam vaktinde dokunup meşaleyi savurursun. Tam ortası KRİTİK vuruştur.
- **Üç kat, bir sır:** mühürler toplanınca kapı açılır. En altta Germiyan Beyi Yakup'un taşı ve onu kırk yıldır bekleyen derviş durur; ne olacağına sen karar verirsin.
- **Kolay kumanda:** ortaya basılı tut: yürü; yanlara dokun: dön; aşağı kaydır: geri dön. Dönemeçte tek yol varsa kendiliğinden döner. Klavyede oklar.

## 1.70.0: Canlı kutular

- **Canlı kutular:** padişahın Devlet ve Ordu sayfalarındaki hareketsiz simgelerin yerini 18 küçük canlı sahne aldı: hazine sandığına altın yağar, terazi salınır, yeniçeriler yürür, kâtip deftere yazar, donanma denizde kürek çeker.
- **Resim devletin hâlini söyler:** hazine zarardaysa altınlar kaçar, ambar boşalınca fare gezer, halk küskünse terazi eğilir, yeniçeri kazanı devrilir, eyaletten duman çıkar, savaşta kılıçlar çarpışır.
- **Ordugâh ve liman:** her ordunun çadır sayısı askerine, her donanmanın gemi sayısı mevcuduna göre değişir; yoldaysa yürür.

## 1.69.0: Yaşayan gece

- **Yaşayan gece:** Hava kararınca şehrin, kalenin ve caminin pencereleri tek tek yanar. Yeni hilal, kayan yıldızlar, yarasalar, yerde ince sis ve karanlıkta kırpılan gözler var.
- Odanın penceresinden bakınca da şehrin ışıkları görünür.
- Ahırdaki atın gövdesi ve şöminedeki ateş yeniden çizildi.

## 1.68.0: Gece takibi

- **Gece takibi:** Üçüncü günden sonra geceleri dış avludan kukuletalı bir adam süzülür. Peşine düş: basılı tut yürü, bırak dur, "!" çıkınca kapı aralığına, ağaca ya da arabaya saklan.
- Üç gece, üç hava: ay ışığı, yağmur ve sis. Üçüncü gece senin de arkanda biri vardır.
- Sırrın sonunda üç ayrı seçim ve üç ayrı ödül bekler. Klavyeyle de oynanır.

## 1.67.0: Paşanın öğüdü

- **Paşanın öğüdü:** Padişahlıktaki karışık ekranların başında artık bir devlet adamı tek cümleyle ne yapman gerektiğini söyler. Yanındaki düğmeye dokunman yeter.
- Hazine, halk, ocak, cebehane, dış ilişkiler, harem, tersane, mimarlar ve eyaletler ekranlarında var. Bedel düğmenin üstünde yazar.
- Kese yetmiyorsa öğüt de değişir: önce biriktirmeni söyler.

## 1.66.0: Göz göze düello

- **Göz göze düello:** Kılıç talimi baştan yapıldı. Zırhlı sipahi tam karşında; soldan, tepeden ya da sağdan vurur. Halka daralınca okun gösterdiği yöne çek.
- **Kritik hamleler:** Tam zamanında savuşturursan "Kusursuz!" olur ve rakip açık verir. Parlayan çizgiyi parmağınla kes. Son vuruşta üç noktalı bitirici hamle gelir.
- **Aldatma:** Rakip ilerleyen turlarda yön değiştirir ya da üst üste vurur. Kuvvet onu yavaşlatır, dayanıklılık payını artırır, cesaret açığı uzatır.
- Düzeltme: Gizli eşya rozeti küçük oyunların üst yazısını örtmüyor.

## 1.65.0: Dokun, keşfet: sarayın sırları

- **Dokun, keşfet:** Şehzadenin on iki mekânında üçer gizli eşya var. Işıldayan yere dokun: kılıçlar çarpışır, haritada atlı koşar, raf açılır, balık sıçrar, kedi merdivene tırmanır.
- Her eşya kısa bir söz ya da bir sır fısıldar. Bir mekânın üçünü de bulunca o yerin özelliği artar; 36'sını da bulana "Sarayın Gözü".
- **Geceler yenilendi:** Gri perde yerine kandil ışığı. Odalar sıcak ve loş, avlu ve bahçe ay mavisi. Mutfak, hamam ve şifahanede gece kandili yanıyor.
- Düzeltme: selamlıkta muhafız birden yana yatmıyor; şifahane kavanozlarında uzun adlar etikete sığıyor.

## 1.64.0: Okunaklı uyarılar ve deneme düzeltmeleri

- **Saray haritası:** Küçük kırmızı uyarı yazıları yerine binanın hemen üstünde duran koyu, okunaklı levhalar var. Kitaplardaki kırmızı satırlar da koyu mürekkep oldu.
- **İmar:** Büyük caminin arkasındaki yapılar artık kubbenin üstüne binmiyor. Bildirimler arsa panelini örtmüyor.
- **Mutfak:** Eller işe yukarıdan uzanıyor, dik ekranda usta tezgâhın arkasında duruyor. Acı biber karabiber oldu.
- **Harp planı:** Yatay telefonda üst yazı düğmelerin altında kalmıyor, paralı asker fiyatları okunuyor.
- **Divan:** Hızlı çift dokunuşta çıkan hata giderildi, bölünen sözlerin tırnağı kapanıyor.
- **Gölge:** Mum artık her an elde duruyor, dik ekranda maskesi düşen kişi ekranın altına oturuyor.
- **Sarayın sırları:** Oyunun başladığı yıldan sonrasını anlatan dört sır değişti. Dik telefonda oda okları kişileri örtmüyor.

## 1.63.0: Gölge: şehzadenin geceleri

- **Gölge:** Şehzade döneminde geceleri sarayda biri dolaşıyor. Yatağa giderken kapının dışından ses gelir; mumunu alıp peşine düşersin.
- **Beş gece, beş yer:** Sessiz koridor, hamamın külhanı, sisli hazire, mahzen ve fırtınada kule. Karanlıkta yalnızca mumunun aydınlattığı yeri görürsün.
- **Kritik anlar:** Halka daralınca hançeri savuştur, karanlıkta parlayan gözlere dokun, gölge geçerken nefesini tut. Tam zamanında yaparsan "Kritik!" olur.
- **Gölge kim?** Dört ipucu (el, ayak, boy, is) beş zanlıdan birini gösterir. Suçlu her oyunda değişir. Doğru kişiyi seçersen maskesi düşer ve dedenin kayıp mührünü bulursun.
- Odadaki yıldızlı büyük olaylar artık listenin en üstünde.

## 1.62.0: Dokunulan daireler ve sarayın sırları

- **Dokunulan daireler:** Saray bölümündeki 21 küçük sahnenin hepsi artık canlı. Kişiye dokununca konuşur, sıçrar ya da eğilir. Parlayan eşyaya dokununca oda canlanır: top patlar, kuşlar havalanır, kedi yataktan kaçar, kuyruklu yıldız geçer.
- **Sarayı gez:** Göz tuşu sahneyi tam ekran açar; oklarla odadan odaya geçilir.
- **21 sır:** Aynı eşyaya üç kez dokununca o odanın gerçek tarihi bilgisi açılır (şan +1, hepsi bulununca +10 ve hazineye akçe).

## 1.61.0: Kararlar kart oldu, sonucu önceden görünür

- Saltanat kararları kart oldu: her seçenekte simge, kısa ad ve altında önceden görünen etki var (Halk ▲▲, Hazine ▼, Venedik ▲).
- Etki tahmin değil: seçenek perde arkasında devletin bir kopyasında denenir. Rastgele olan gösterilmez.
- Şanslı işlerde iki satır: ✓ tutarsa, ✗ tutmazsa ne olacağı.
- Kavuk işareti sadrazamın önerdiği yolu gösterir; yalnız zarar getiren yolu önermez.
- Adaylarda gizli kalan fark artık kartta yazar (fakir ama dürüst, kesesi geniş).
- Yatay ekranda konuşma sahnenin önünde, konuşanın altında durur; bütün seçenekler ekrana sığar.

## 1.60.0: Harp planı: orduyu kare kare diz

- Savaştan önce harp planı: meydan 10x5 kareye bölünür; topçu, yeniçeri, azap, sipahi ve akıncı tek tek dokunarak ya da sürükleyerek dizilir.
- Düşmanın planı kırmızı oklarla görünür: üstten, alttan ya da iki yandan dolanır, merkeze yüklenir veya yerinde bekler.
- Birliklerin yıldızı var (tüfek talimi, topçuluk, ocak disiplini ve moral belirler). Müttefik bayrakları ve Kırım atlıları kendi renkleriyle safa katılır.
- Her savaşta bir paralı bölük tutulabilir: Sekban, Eflak atlısı ya da Frenk topçusu.
- Hilal, Kama ve Siper düğmeleri orduyu tek dokunuşla dizer. Dizilmeyen birlikler ihtiyat olur, üçüncü turda yetişir.
- Savaşta üç emir, her biri bir kez: Kös, Yaylım, Kanat. Tuğun yanındaki birlik daha güçlü vurur.
- Çarpışmada kamera yaklaşır, top sarsar, barut dumanı çöker, meydanda iz kalır.
- Düzeltme: bütün birliklerin düştüğünde yenilgi iki kez sayılabiliyordu; düşman artık nehirde takılmaz, köprüyü bulur.

## 1.59.0: İmar sekmesi ve yaşayan şehirler

- **İmar sekmesi:** solda büyüyen bir maket şehir, sağda resimli kartlar. Evleri, sarayı, malzemeyi ve yolları üçer basamak yükseltirsin; üç mimardan birini seçersin (şan, hız ya da ucuzluk).
- **İnşa et:** harita açılır; kendi şehirlerinde kırmızı noktalar atar. Çift dokununca bulutların arasından şehre inersin.
- **Şehirler baştan çizildi:** evler, camiler, surlar, liman, kervanlar ve her büyük şehrin kendi anıtı; mevsime göre değişir, ev ve yol basamağına göre güzelleşir.
- **Arsalar:** boş arsalar altın artıyla bellidir; küçük, orta ve büyük boyları vardır. Cami, kervansaray ve kışla büyük arsa ister.
- **Yapı seçme:** resimli kartlardan seçince yapı arsanın üstünde belirir, sonra temel atarsın. İskeleye çekiç vurup ustalara yardım edersen bir ay kazanırsın.
- Sahibi olan bazı arsalara dokununca pencerenin açılmaması düzeltildi.
- funny-archimedes 1.58.0'daki düzeltmeler alındı (sancak, yazı tipi, saray etiketleri, geniş ekran).

## 1.58.0: Babanın huzuru ve ocak başı

- Babanın huzuru baştan yapıldı: kapı açılır, sütunlu salonda yürürsün, asa vurunca selam verirsin; baban tahtgâhında seni karşılar, konuşur, akıl verir, seni sınar.
- Selamlıkta kapı aralıkken baban artık içeride görünür.
- Tarif öğrenmek artık elle: karıştır, dök, yoğur, aç, kes, serp, pişir. Sekiz yemeğin her adımının kendi hareketi, sesi ve müziği var.
- Konuşmalar bir saate kadar olanlarda da beklemeden başlar.

## 1.58.0 (funny-archimedes): Deneme turu düzeltmeleri

- **Osmanlı görünüşü:** hücumda çağdaş ay yıldızlı bayrak yerine çatal ağızlı Zülfikarlı sancak dalgalanır; haritada Safevi bayrağında güneş vardır; Avrupa tacı simgesi yerine padişah kavuğu geldi (kitap kapağı, düğmeler, üst çubuk).
- **Kitap:** geniş ekranda düğmeler sayfanın üstüne binmiyor, yatay telefonda kazanç yazısı kesilmiyor.
- **Yazı tipi:** savaş başlığı, haritalar, saray etiketleri, kitaplık ve son sahnelerdeki yazılar artık oyunun kendi yazı tipiyle çizilir.
- **Saray haritası:** daire adları ve uyarılar küçük ekranda birbirinin üstüne binmiyor.
- **Geniş ekran:** "Bugün sarayda" kutusu ve Ordu ile Devlet kutucukları büyüdü, yazılar rahat okunuyor.
- **Küçük oyunlar:** kuşatmada padişah ve kale kesilmiyor; zehirli lokmada yazı yüzleri örtmüyor.
- **İngilizce:** kitap düğmesinde kalan "60 dk" çevrildi; çeviri aracı artık iki harfli metinleri de yakalıyor.

## 1.57.0: Gerçek kitap, simgeli düğmeler

- **Gerçek kitap:** kütüphanede seçtiğin kitap raftan süzülüp önünde açılır; sayfaları parmağınla çevirirsin, okudukça mürekkep belirir. Çevre bulanıktır, "Oku" düğmesi kitabın altında, bulanık alandadır.
- **Simgeli düğmeler:** her seçeneğin yanında işini gösteren küçük bir simge ya da konuşacağın kişinin yüzü var. "Ayrıl" başlığın yanına alındı, seçenekler ekrana daha çok sığıyor.
- **Padişahlık zamanı:** hız ve durdurma düğmeleri kalktı; zaman şehzadelikteki gibi kendiliğinden akar.

## 1.56.0: Galata'dan uçuş

- **Galata'dan uçuş:** baharda ve yazın kartal kanadıyla Galata Kulesi'nden atlarsın. Parmağını yukarı aşağı çeker, sıcak rüzgâr halkalarıyla yükselir, leyleklerden kaçar, Boğaz'ı geçip Üsküdar'a inersin. Düşersen balıkçılar seni ağla toplar.

## 1.55.0: Kararan güneş

- **Kararan güneş:** her saltanatta bir kez güneş tutulur ve halk korkuyla meydana dolar. Kum saatinin son tanesi düşerken elini kaldırırsan güneş tam o anda döner. Erken ya da geç kalırsan meydanda gülenler olur.

## 1.54.0: Damlardan kaçış

- **Damlardan kaçış:** nizam bitince yeniçeri sarayı basar. Gece kubbelerin üstünde koşar, dokunup atlar, basılı tutup kaftanla süzülürsün. Sahildeki kayığa varırsan taht sende kalır, hazinenin yarısı gider. Yakalanırsan ya da ikinci baskında saltanat biter.

## 1.53.0: Sofrada ölüm

- **Sofrada ölüm:** saraydaki tertip büyüyünce çeşnigir şerbetten yere yığılır. Mumu dört kişiye tutar, üç izi birden taşıyanı bulursun. İki kez yanılırsan ya da süre biterse padişah ölür; veliaht varsa oyun onunla sürer.

## 1.52.0: Yerebatan'ın altı

- **Yerebatan'ın altı:** gece gizlice sarnıca inersin. Kayığı sağa sola çekip sütunlardan kaçar, altın toplarsın. Sonda Medusa başı ve hazine var: alırsan lanet saraya gelir, dokunmazsan saygı kazanırsın. Lanet, altını geri verince ya da bir yılda söner.

## 1.51.0: Gece casusu

- **Gece casusu:** sefer sürerken "Bugün" sayfasından düşman ordugâhına casus salarsın. Parmağın casusun feneri: karanlıkta top, barut, plan ve zahireyi bul, nöbetçinin ışığına girme. Bulduğun her şey kuşatmayı kısaltır.

## 1.50.0: Mahya

- **Mahya:** Ramazan ayında "Bugün" sayfasına gelir. İki minare arasına lale, kayık ya da hilal seçer, kandilleri parmağınla yakarsın. Rüzgâr arada söndürür. Seçtiğin şekil halkın, denizcilerin ya da ulemanın gönlünü alır.

## 1.49.0: Kuşatma topu

- **Kuşatma topu:** kuşatma meclisinde "Lağım ve top" dersen topun başına sen geçersin. Parmağını geri çek, nişan al, bırak. Sur taş taş yıkılır; gedik açılınca yeniçeriler hücuma kalkar ve kuşatma kısalır.
- **Aç bırak:** kuşatmada dördüncü yol. Kan dökülmez, ama senin zahiren de erir.

## 1.48.0: Canlı daireler, ihsan ve gazap

- **Canlı daireler:** saray haritasında seçtiğin dairenin içi artık küçük, hareketli bir sahne. Yirmi dairenin her birinin kendi sahnesi var.
- **İhsan ve gazap:** altı ayda bir daireye ihsan verir ya da gazap edersin; içeridekiler o an tepki verir. Bir yılda üç gazap sarayı senden korkutur.

## 1.47.0: Edirne'de sürek avı

- **Edirne'de sürek avı:** güzün yılda bir ava çıkarsın. Yanına sadrazamı, oğlunu, yeniçeri ağasını ya da bir elçiyi al. Sonda ulu geyik çıkar: vurursan şanın, ona bırakırsan aranız artar.

## 1.46.0: Barış terazisi

- **Barış terazisi:** barış artık şansa bağlı bir seçenek değil. Elçi karşına oturur; altın, haraç, sınır şehri ve esirleri kefeye koyarsın. Yüzü ne kadar zorladığını sezdirir, üç mum sabrıdır. Yeniliyorsan sen altın verip savaşı bitirebilirsin.

## 1.45.0: Deniz meydanı ve açılış törenleri

Donanmalar karşılaşınca savaş artık kareli denizde oynanabiliyor: rüzgârı arkasına alan daha uzağa gider, daha sert vurur; rüzgâr üç turda bir döner. Kadırga kalyatayı, kalyata yelkenliyi, yelkenli kadırgayı zorlar. Biten her büyük eser kendi açılış sahnesiyle geliyor: kilit taşını sen koyar, suyu sen açar, kadırgayı sen indirirsin; kitabeye ne yazılacağına sen karar verirsin.

## 1.44.0: Kuşatma, kazan ve çöküş sahneleri

- Kuşatma meclisinin üç yolu da artık sahneyle oynar: hücumda işareti, lağımda fitili oyuncu verir; aman kabul edilirse anahtarlar gelir, edilmezse mektup surdan atılır.
- Kazan kaldırma ve çöküş için ara sahneler eklendi.
- Saltanat çökünce "Neden çöktü?" ekranı üç asıl sebebi ve bir dahaki sefere çaresini gösterir.
- Yeniçeri simgesi modern miğfer yerine kalkan oldu.

## 1.43.0: Yıl raporu, gizli baskılar, gece tebdili

- Her ocak ayında tek ekranlık yıl raporu açılır: haritada kazanılan ve kaybedilen şehirler, dört gücün (ulema, ordu, halk, hazine) bir yıllık değişimi, tutumu değişen paşalar.
- Yedi gizli baskı (hazine, akçe, tımar, ocak, Celali, saray, iki cephe) arka planda birikir. Sayısı gösterilmez; rapor en ağır olanı tek cümleyle sezdirir. Üçü birden taşarsa nizam çözülür, hepsi düşük kalırsa yeni "Devleti kurtaran" sonu açılır.
- Tebdil-i kıyafet "Bugün" sayfasından açılır; önce kaftan değiştirme ve fenerli gece sokağı sahnesi oynar.
- Düzeltme: Enderun'dan yeni bir paşa yetişince bazı kayıtlarda ay ilerlemiyordu.

## 1.42.0: Kareli savaş meydanı

- Ordun büyük bir orduyla karşılaşınca meydana inebilirsin: 8x5 kare, en çok 8 tur. İstemezsen "Paşaya bırak" eski gibi çalışır.
- Saf, ordunun gerçek karışımından kurulur: yeniçeri, sipahi, akıncı, azap, topçu. Düşmanın kendi birlikleri var.
- Tepe, orman, nehir ve köprü önemli; yağmur barutu ıslatır, sancağı düşen ordu zayıflar.
- Kayıplar gerçek orduya yazılır.

## 1.41.0: Törenler ve kafes

- Saltanatın büyük günleri kısa bir ara sahneyle açılıyor, içinde tek karar var: kılıç kuşanma, Cuma selamlığı, sefer çıkışı, bayramlaşma, sünnet düğünü.
- Kafesin ardında: iki paşa sen yokken konuşuyor. Kafesi aç, gizli emir yaz ya da sus.
- Törenler taht odasına gelen ziyaretçiler gibi sırada bekler; on yılda 11-13 kez gelir.

## 1.40.0: Yaşayan taht odası
- Bugün sayfasındaki oda canlandı: işi olan kapıdan girer, tahtın önünde bekler. Dokununca selam verir ve huzura alınır, işi bitince çıkar.
- Oda devletin hâlini gösterir: sandık hazine kadar dolar, avizenin mumları nizam kadar yanar, halk dertliyse dilekçe yığılır, savaşta tuğlar dikilir, pencerede mevsim değişir. Ay geliri altın olarak sandığa uçar.
- Kapılara, rahleye, sandığa, pencereye ve tahta dokununca o daire açılır.
- Önemli kararların yankısı olur: birkaç ay sonra biri hediyeyle ya da dertle gelir.

## 1.39.0: Geçmişe dön
- Saltanat bitince "Geçmişe dön" çıkar: önemli kararlarından biri seçilir, kum saati döner, yıllar geri sarar ve hayat bu kez öteki kararla oradan sürer.
- Her karardan sonra ferman mühürlenir; hazine, nizam, halk, şan, ocak ve ordudaki değişim ekranda belirir.
- Uzun ve kısa saltanatın görülen sonları ayrı sayılır.

## 1.38.0: Sarayı parmağınla gez
- Saray sekmesindeki saray resmi iki parmakla dört kata kadar yakınlaşır, parmakla kaydırılır ve bırakınca süzülerek durur. Boş yere çift dokunmak, + ve − düğmeleri ve fare tekerleği de çalışır.
- Yakınken sağdaki listeden bir daire seçilince görüntü ona gider.

## 1.37.0: Şehzade düzenindeki padişahlık geri geldi
- Padişahlık yeniden 1.26–1.28'deki hâliyle oynanır: şehzade ekranının düzeninde Bugün, Görevler, Saray, Harita, Ordu, Aile ve Devlet sekmeleri; ordu, donanma, hazine, sefer ve daireler senin elinde.
- Zaman kendiliğinden akar, ay geçirme düğmesi yoktur.
- 1.35–1.36'daki iki cevaplı saltanat silinmedi: Ayarlar'da "Kısa saltanat" ile açılır. İki hâlin kaydı birbirini bozmaz.

## 1.36.0: Şehzadeliğin mirası
- Kütahya'da kazandıkların tahta seninle gelir: özelliklerin, itibarın, kesen ve seçtiğin yola sadakatin Hazine, Halk, Ordu ve Şan'a puan ekler. Cülusta liste hâlinde görünür.
- Yeni oyunda seçilen zorluk artık saltanatta da geçerli.
- "Geçmişe dön" saltanatın ilk yılına kadar gider: önce yıl, sonra karar seçilir.
- Son ekranında iki yenilik: verdiğin bütün kararları yıl yıl gösteren "Saltanatının defteri" ve kaç ayrı son gördüğün (10 son var).
- Haseki, oğlun ve yetim Ali yıllar geçtikçe yaşlanır.
- Cevapların yeri karttan karta değişir; ordu artık ihmal edilince gerçekten düşebilir.
- Düzeltmeler: haritada kişi adı oda adının üstüne binmiyor; padişaha cuma harçlığı ve "şehzade" unvanı görünmüyor; 1577'de olmayan "kuruş" yerine "akçe"; İngilizcede Türkçe kalan bir söz.

## 1.35.0: Tahttan sonra da aynı oyun
- Ayrı bir oyun gibi duran kartlı saltanat kaldırıldı. Padişah olunca aynı ekranlar, aynı saat ve aynı saray sürer; yalnız odaların adı ve içindekiler değişir.
- Her dönemde birkaç kişi odalarda bekler: yanına git, tek cümlesini dinle, iki cevaptan birini seç. Her cevabın altında neyi artırıp azalttığı ▲▼ ile yazar.
- Devletin hâli dört göstergedir: Hazine, Halk, Ordu, Şan. Biri dibe vurursa sonraki dönem "Acil" işaretli biri gelir; ikinci kez vurursa tahttan indirilirsin.
- Ay geçirme düğmesi yok: dönemin işleri bitince yıllar kendiliğinden akar (1575'ten 1622'ye on bir dönem).
- Hayat bitince "Geçmişe dön" ile bir kararı seçersin; öteki cevap verilmiş olur ve oradan yeniden yaşarsın.
- Eski saltanat kayıtları silinmez; yıl ve devletin durumu yeni düzene taşınır.
- İngilizcede Türkçe kalmış 60'tan fazla kısa söz çevrildi; çeviri denetleyicisi artık tek kelimeleri de yakalıyor.

## 1.34.1
- Odalardaki "Başka yere git" düğmesi ve listesi kaldırıldı; yer değiştirmek için "Ayrıl" deyip haritadan seçilir.

## 1.34.0: Saltanat defteri
- Menüde ve saltanat sonunda açılan resimli şerit: verdiğin kararlar, alınan şehirler, dikilen eserler ve halkın taktığı adlar yıl yıl dizilir.

## 1.33.0: Yıllar akarken imparatorluk
- Saltanatta zaman geçerken artık çarşı, kışla, saray bahçesi ve liman görünür; dördü de bir göstergenin durumunu canlandırır (halk mutluysa çarşıda şenlik, ordu küskünse devrilmiş kazan).
- Düşen gösterge önce gösterilir. Limanda diktiğin eserler, bahçede yıllarla büyüyen şehzade görünür.

## 1.32.0: Akıcılık ve öteki hayatlar koleksiyonu
- Derviş bahçesinin gecesi yaklaşık 25 kat daha hızlı çizilir; meydan savaşı hafifledi.
- Nişanlar ekranında yaşadığın öteki hayatların madalyonları görünür.
- Bir öteki hayat bitince ana menüye çıksan da "Devam et" ile dönüp kalan hayatları yaşayabilirsin.

## 1.31.0: Padişahın eli
- Saltanatta araya dört kısa dokunma oyunu girer: yangında alevlere dokun, tuğranı parmağınla çek, sandığı sürükleyip altınları tut, yeniçerilerle testi vur.
- Kaybetmek yoktur; ne kadar iyi oynarsan ilgili gösterge (Halk, Şan, Hazine, Ordu) o kadar artar. Her oyun iki kez gelir, ikincisi biraz hızlıdır.

## 1.30.0: Yaşayan salon, akan yıllar
- Taht salonu durumunu anlatır: Hazine doldukça sandık taşar, Halk sevdikçe güller açar, Ordu güçlendikçe nöbetçi çoğalır, Şan arttıkça tuğlar dizilir. Boşalınca sandığı örümcek bağlar, güller solar.
- Yıllar akarken gagasında hediye taşıyan bir güvercin geçer; yakalarsan en zayıf göstergen artar.
- Zaman akışı yumuşadı: her geçişte tek bir gün batıp doğar. Boş yere dokununca akış hızlanır.
- Her on yılda bir padişah yaşlanmış hâliyle görünür ve halkın ona taktığı ad okunur.

## 1.29.0: Sade saltanat ve öteki hayatlar
- Padişahlık baştan yalınlaştı: huzura biri gelir, tek cümle söyler, iki resimden birine dokunursun. Yalnızca dört simge var: Hazine, Halk, Ordu, Şan. Karta uzanınca hangisinin artıp azalacağı üstte parlar.
- Zaman şehzadelikteki gibi kendi akar; biri konuşurken durur, aynı hız düğmesiyle hızlanır. "Ay geçir" düğmesi kalktı. Üstteki ince çizgi ömrün neresinde olduğunu gösterir.
- Seferler dokunmalı oyundur: kuşatma, deniz savaşı, meydan. Eserleri kendi elinle çekiçle dikersin, İstanbul büyür.
- Ömür ya da saltanat bitince kum saati ters döner, yıllar geri sarar ve seçmediğin karar kendiliğinden seçilir. Beş öteki hayat: Kütahya Sultanlığı (kendi ülken), İki Denizin Padişahı, Korkud Reis, Derviş Korkud, Viyana Fatihi. İlk hayatta görünmezler.
- Eski ayrıntılı saltanat Ayarlar'da "Ayrıntılı saltanat" ile açılır.

## 1.28.0: Tahta giden gece
- "Tahta çık" düğmesi, onay penceresi ve "Kütahya'da kal" seçeneği kalktı. İpuçları birleşince oyun kendiliğinden padişahlığa geçer.
- İpuçları toplanırken Murad'la üç karşılaşma yaşanır: Manisa'dan gelen atlı, avluda iki kardeş, zehirli şerbet. Sözlerin Murad'la aranı değiştirir; üçüncüsünde taht yolunu seçersin (kılıçla, sözle, kan dökmeden, onun silahıyla).
- Zaman atlaması bir dakikalık sinemadır: yanan kâğıt, 1566'dan 1574'e akan yıllar, karda beş tabut, kapıya dayanan kement, seçtiğin yola göre kurtuluş ve cülus. Dokununca sıradaki kareye geçer.
- "Taht yolu" dört yoldaki hazırlığını gösterir; %60 ve üstü bedelsiz geçer, altında tahtın bir bedeli olur.
- Beşinci günden sonra eksik ipucunu her sabah Ferhad Ağa getirir.
- Yeni bir şehzade tahta çıkınca öteki şehzadenin süren saltanatı silinmez. Eski kayıtlar kaldığı yerden bağlanır.

## 1.27.0: Yaptıran öğretici

- Rehber artık anlatmıyor, yaptırıyor. Ferhad Ağa üç adımı gösterir: Gör, Git, Yap. Oyuncu Bugün'e bakar, haritadan annesinin dairesini seçer, yola çıkar ve ilk işini kendi eliyle bitirir.
- Her adımda tek cümle, parlayan tek yer ve dokunulacak noktada bir el var. Yol ve sohbet sürerken rehber çekilir, saat akar.
- Padişahlığın ilk günü Sokollu aynı düzenle üç yeri gösterir: Bugün, Devlet ve zaman düğmesi.

## 1.26.2: Bekleyen karar

- ★ iş beklerken oyundan çıkınca önce sorulur; yuvaya kaydetmek için önce karar verilir.

## 1.26.1: Sade pencereler

- Pencerelerin üstü üçte bir daha alçak; kapatma sağ üstte ×, açıklamalar ⓘ ile açılır.
- Menüde yalnız üst çubukta olmayan işler kaldı.

## 1.26.0: Sade saltanat

Padişahlık artık şehzade dönemiyle aynı düzende oynanır; yalnız özellikler farklıdır.

- **Aynı ekran:** üstte ay, sayılar ve hazine; solda Bugün, Görevler, Saray, Harita, Ordu, Aile, Devlet.
- **Olaylar ekranı kesmez:** "Bugün" sayfasında kart olur. ★ kartlar padişahın kararını bekler, ayda en çok bir yenisi gelir. Ötekiler "Sadrazama bırak" ile ya da iki ay beklerse sadrazama gider; ne karar verdiği "Sadrazam halletti" listesinde durur.
- **Daha az yazı:** ay sonu raporu tek satır simge oldu (dokununca tamamı), sahnede tek söz görünür, kısa sonuçlar bildirimle geçer.
- **Devlet ve Ordu:** simge, ad ve tek sayıdan oluşan kartlar. Daire pencereleri sayfa olarak açılır, sekmeleri üsttedir.
- **Saray:** solda harita, sağda seçili daire. İlk dokunuş seçer, ikincisi içeri sokar.
- Menüde "Huzura gelen iş: az / çok" ayarı.

## 1.25.1: Küçük düzeltmeler

- **Ordular:** Sefer kutusu kendi sekmesine geçti; savaş ya da sefer varken sekmede "!" yanar. Ordu kartları yukarı çıktı.
- **Dış ilişkiler:** sekme adları kısaldı, sayıyla çakışmaz. Hediye ve casus bedeli altın simgesiyle yazar.
- Ay raporu ve antlaşma sayıları Türkçede virgülle yazılır.

## 1.25.0: Okunaklı pencereler

- **Sekmeler solda:** yatay ekranda pencere sekmeleri dikey sütun oldu. İçerik alanı büyüdü, sekme değişince pencere zıplamaz.
- **Adlı satırlar:** dağınık düğmeler, ne olduğunu, şu anki hâlini ve bedelini yazan satırlara dönüştü. Bütün bedeller altın simgesiyle gösterilir.
- **Kapalı düğme sebebini söyler:** dokununca neden basılamadığı yazar.
- **Tersane:** kalafat, kereste alımı ve kürekçi kaynağı artık doğrudan seçilir.
- **Yeni düğmeler:** Divan-ı Mezalim'i şimdi topla, kadıları teftiş ettir, eyalet seyahatine çık.
- **Hazine:** gelir ve gider çubukları aylık net rakamla tutar. Rüşvetin yediği vergi iki kez düşülmüş görünmez.
- **Bugün listesi:** olayların yanında "Git" ve "Vaktinde git", görevlerin yanında ilgili yere götüren düğme var.

## 1.24.0: Odadan odaya geçiş

- **Başka yere git** (1.34.1'de kaldırıldı)**:** her odada "Ayrıl"ın yanında. Yerleri yakından uzağa sıralar; yürüme süresini, orada kimin olduğunu ve o anki olayı gösterir. Haritaya dönmeden gidilir.
- **Çıkış düğmeleri** uzun listelerde de ekranın altında sabit durur.
- **Saray haritası:** kişiler tek harf yerine adıyla görünür. Henüz tanışılmayan kişi "?" kalır.
- **Yer kartı** tek satıra indi, kişilerin üstünü örtmez.
- **Sonraki ay:** padişahlıkta ⏭ düğmesi beklemeden bir ay ilerletir.
- **Satranç:** o gün oynanacak kimse kalmadıysa düğme sebebini yazarak kapalı durur.

## 1.23.0: Bekletmeyen konuşma ve yapılacaklar listesi

- **Konuşma beklemez:** biriyle konuşunca söz baloncukta hemen çıkar; önceki 3-6 saniyelik canlandırma kalktı. Oyun saati yine ilerler. Divanda da yazı ve düğmeler gecikmeden gelir.
- **Yapılacaklar:** padişahlıkta sağ alttaki düğme bekleyen işleri, şimdi yapılabilecekleri ve yılın vazifelerini tek listede gösterir. Satıra dokununca ilgili pencere açılır.
- **Danışman:** öğüdüne dokununca ilgili pencere açılır.
- **Saray haritası:** kapalı dairede kaç ay kaldığı, kurulabilecek dairede "Kur" yazar. "Adlar" düğmesi daire adlarını gösterir.
- **Açıklamalar:** aynı işi yapan ikinci ⓘ düğmesi kalktı; kalanlarda "Nasıl işler?" yazar ve basınca açıklama gerçekten görünür.

## 1.22.2: Yatay ekran, son rötuş

- Önceki yerin "İlk kez buradasın" kartı yeni yerde kalmaz.
- Bildirimler kitaplığın, satranç, mangala ve zar tahtasının üstüne binmez.
- Padişahlıkta bildirim, sağ üstteki durum kartını örtmez.
- Zar oyununun düğmeleri yatayda minderin yanında; ekran alttan kesilmez, tek "Kalk" düğmesi var.

## 1.22.1: Yatay ekran, daireler

- Yatay telefonda pencerelerin "Kapat" düğmesi başlığın yanında durur; pencere kayınca da görünür.
- İmar haritası küçük ekranda payitahtın çevresinden açılır; üst üste binen şehir adları yazılmaz.
- Has Oda düğmeleri tek satır, sahneyi örtmez.
- Mini oyunlar (ok, kılıç, koşu, cirit, tımar, av) yatay telefonda bütün genişliği kullanır; nasıl oynandığı üstte birkaç saniye görünüp söner. Dokunmatik ekranda koşu klavye ipucu göstermez.

## 1.22.0: Yatay ekran

- Oyun yatay oynanır. Telefon dik tutulursa "Telefonu yan çevir" ekranı çıkar ve zaman durur; destekleyen tarayıcıda tek dokunuşla tam ekran açılıp yatayda kilitlenir. İsteyen "Dik devam et" diyebilir.
- Yatay telefonda bütün ekranlar yeniden dizildi: Bugün'de resim solda, işler sağda; pencereler yana yayılır ve düğmeleri hep görünür; kayıtlar yan yana; divan sahnesi küçük telefonda da resim solda, söz sağda.
- Cihan haritasında savaştığın bir şehre dokun, "Sefer aç" de: Sefer-i Hümayun haritadan başlar. Harita savrulunca kayar, yakınlaşma yumuşaktır, çift dokunuş yaklaştırır.
- Sekmeler, pencereler ve paneller yumuşak geçer; hareket azaltma ayarına uyar.
- Düzeltme: saltanat boyunca hiçbir bildirim görünmüyordu. Saray ekranının altında 12 piksellik boş şerit kalıyordu.

## 1.21.0: Haritadan emir

- Cihan haritasında kendi orduna ya da donanmana dokun: Yürüt, Gemiyle taşı, Yelken aç, Dur, Geri çağır. Hedef şehre dokununca yol, varış süresi ve şehrin sahibi görünür; emir onaydan sonra verilir.
- Düzeltme: içinde asker olan donanma geri çağrılınca ordu gemide mahsur kalıyordu; artık limanda karaya iner.

## 1.20.0: Haritada yürüyen ordular

- Cihan haritası açılınca geçen ay canlanır: ordular ve donanmalar yollarında ilerler, savaş yerleri ve el değiştiren şehirler görünür. Harita kendi birliklerine döner; "Geçen ay" düğmesi tekrar oynatır.
- Çetin zorluk yumuşatıldı: aylık huzursuzluk 0,008 yerine 0,006, nizam kaybı 0,2 yerine 0,12. Eskiden hazinesi dolu tedbirli oyuncu da on yılda çöküyordu.
- Dik ekranda harita başlığı kendi satırında, paşanın konuşma balonu haritayı örtmez.

## 1.19.0: Oturan denge, dik ekran, hızlı geçen gün

- Ekonomi: vergiler artık fiyatların peşinden kısmen gider (artışın yaklaşık dörtte biri). Boş hazinenin nizam cezası açığın büyüklüğüne göre değişir. Tedbirli oyuncu 1622'ye varabilir, savurgan oyuncunun devleti çöker.
- Tekrar eden işler (Surre, Mısır irsaliyesi, bayramlar, Nemçe haracı, toplu arzuhal) her seferinde yeni bir durum ve o duruma özel bir seçenekle gelir. İkinci seferden sonra "Her yıl böyle olsun" işaretlenirse iş dört yıl sorulmadan yürür (gelenek.js). Kraliçe Elizabeth'in dört yeni mektubu var.
- Yılın niyeti her yıl dört seçenek sunar: önce devletin sıkışan dertleri, sonra değişen hedefler. Beş yeni niyet eklendi.
- Boş makam: "Bir yıl vekil baksın" denince soru bir yıl boyunca gelmez.
- Defterdar'ın arzı tek satırlık şerittir, dokununca açılır. Tam pencere yalnız ilk aylarda ve hazine açık verdiğinde (en çok yılda bir) çıkar.
- Gemiler yeniden çizildi: kürekler dalga hâlinde çekilir, yelken rüzgârla dolar, pruvada köpük, arkada dümen suyu var.
- Şehzadelik: Bugün sekmesinde "Günü hızlı geç". Çağrı, mektup ya da sofra vakti gelince kendiliğinden durur.
- Dik ekran: saray büyür ve parmakla yana kaydırılır, bütün düğmeler iki sırada görünür, savaş ortada geniş bir şeritte oynar.
- Ay geçişi: hilal göğü geçer, yola çıkan ordu kapıdan, donanma limandan ayrılır, fetihte havai fişek atılır; mevsim dönünce kar, yaprak ya da çiçek savrulur.
- Düzeltme: kadı ya da defterdar makamı aynı ay boşalırsa oyun artık takılmaz.

## 1.18.0: Yeni kollar, Osmanlı başörtüleri, devlet seçimi ve cihan haritası

- **Bütün kişiler yeniden çizildi:** omuz, üst kol, dirsek, bilek ve el tek parça; kol gövdeyle aynı kumaştan çıkar ve hareket ederken kopmaz. Bacaklar kalçadan ayağa bütün, ayaklar yere basar. Saraydakiler, askerler, atlılar, rüyalar, düello, hamam ve şifahane dahil.
- **Kadınların başörtüsü** Osmanlı usulü: alınlık, hotoz, çene altından geçen yaşmak ve omza dökülen örtü; saç ve kulak görünmez, kol örtünün altından doğru yerden çıkar.
- **Şifahane:** yatan hastaların boynu, omzu, kolu ve yüzü düzgün; yorgan ve çarşaf kıvrımlı.
- **Yeni oyunda devlet seçimi** geri geldi: Osmanlı açık; Fransa, Roma ve Mısır kilitli.
- **Padişahlıkta "Harita" düğmesi:** sürüklenen, yakınlaşan tam ekran cihan haritası; şehre dokununca sahibi, suru ve askeri görünür. Harita açıkken zaman durur.
- Konuşma sırasında arkadaki yabancılar çekilir, aynı kişi iki kez görünmez. Padişahlıkta yan bilgi başlığının üstüne binen saltanat kartı düzeldi.

## 1.17.0: Canlı sahneler ve sonu olan saltanat

- Konuşan kişiler doğal göz kırpar, bakışlarını oynatır, hecelere göre ağız açar, nefes alır. Ayakta duranlar ağırlık değiştirir; etek ve kuşak bedeni arkadan izler.
- Divan sahnesi perdeyle açılır, vezirler sırayla gelir, dinleyenler konuşana bakar. Yazı ve düğmeler sırayla belirir.
- Savaşlarda ok yağmuru, namlu alevi, sarsıntı, tekerlekli toplar, surda gedik ve gediğe hücum var; ordular gerçekten çarpışır. Kuşatma başlığı sonucu baştan söylemez.
- Devlet çökünce saltanat biter; hanedan sürerse varis hazinenin açığını borç olarak devralır.
- Seçeneklerin hepsi kilitliyse "Elimiz boş: işi ertele" çıkar (itibar −3): oyun artık kilitlenmez.
- Defterdar'ın arzı süren dertte ilk ay ve sonra üç ayda bir açılır.
- Son kartı, oyuncu hanedanla devam ettiyse yeni saltanatın üstüne açılmaz.
- Alçak ekranda yeni oyun sayfalarının "Devam" düğmesi hep görünür. Tek cümlelik konuşmalarda da "dokun" ipucu çıkar; baloncuk klavyeyle ilerler.
- "Hareketi azalt" ayarı yeni hareketlere de uyar.

## 1.16.2: Şehzadenin sakalı yaşına göre

- On altısında yalnız bıyığı terlemiş; 18'de ince bıyık, 20'de seyrek sakal, 22'den sonra kısa sakal yavaş yavaş uzar. Portrede ve küçük figürde aynı; padişahken sakal eskisi gibi.

## 1.16.1: Gizli sahne çizimi düzeltmesi

- Padişahlık sahnesi gizliyken arka plan 0 boyutlu tuval çizmeye çalışıp hata veriyordu; artık çizimi atlıyor.

## 1.16.0: Büyük düzeltme turu

- **Hikâye:** baban yoldayken Ferhad Ağa'nın ricası kâtibe yazdırılan mektupla iletilir; Sokollu Paşa'yla arayı düzeltmenin dört yolu selamlıkta (çini divit, sancak hesabı, açık söz, ablanın selamı). Sekiz yıl artık yıl yıl yaşanır.
- **Görsel:** bütün mekânlar, Topkapı sarayı, hamam, çarşı, kervansaray ve şifahane yeniden çizildi; saray haritasının çevresinde dere, köprü, bağlar, yol ve mahalle var; hediyeler elden ele geçer; şehzadenin seyrek sakalı portrede de aynı.
- **Konuşma:** uzun sözler parçalara bölünür, baloncuk kimseyi kapatmaz.
- **Padişahlık:** saray daireleri aylara yayılarak açılır, Defterdar büyük masraftan önce uyarır, 12 son ve paylaşılabilen saltanat kartı, şehzadelik kararlarının padişahlıkta karşılığı.
- **Hız:** 2× herkese açık, 3× ve 5× Premium'da.
- **Oyun izi:** Ayarlar'da, yalnız bu cihazda duran oynama özeti; hiçbir yere gönderilmez.
- **Yayın:** `npm run build` oyunu tek pakete toplar (161 istek yerine 11).

## 1.15.3: Hikâye pencerelerinde de tek cümle

- Şehzadelik hikâyeleri ve padişahlık anlatı pencereleri de artık ilk bakışta tek parça gösteriyor (ilk paragraf uzunsa ilk cümlesi); gerisi "Ayrıntı"nın altında. Ortak yardımcı: util.js firstSentence.

## 1.15.2: İlk bakışta tek cümle

- **Sahneler:** uzun bir ilk paragrafın yalnızca ilk cümlesi görünüyor; gerisi "Ayrıntı"nın altında ("III. Murad" gibi kısaltmalarda bölmez).
- **Kilitli seçenekler:** "Cesaret henüz bunun için çok zayıf. (0/19)" yerine "Cesaret 19 gerekir (sende 0)".
- **Çarşı:** mal açıklamaları ⓘ altında, düğmede yalnızca "Satın al" (fiyat başlıkta). İlk gün görünen kelime: Çarşı 319 → 147, toplam 1121 → 448.

## 1.15.1: Çarşı, Özellikler ve Aile sade

- **Ölçüm:** ilk gün telefon ekranında sekmelerde görünen kelime sayısı 1.14.0'da 1121'di, şimdi 553. Bugün 187 → 34, Görevler 110 → 19, Özellikler 239 → 79, Aile 194 → 138, Çarşı 319 → 252.
- **Çarşı:** giriş paragrafı yerine "🕗 08:00–18:00 · 💰 Cuma: +140 akçe"; tam metin üzerine gelince. Kilitli mallarda yalnızca "İtibar 15 gerekir (sende 10)".
- **Özellikler:** her özellikte "→ Acemi · 5"; etkiler "?" düğmesinin altında.
- **Aile:** ilişki elmasları kelimesiz (adı üzerine gelince), "tarihî kişi" yerine 📜, uzaktakiler için tek satır "✉ Uzakta".

## 1.15.0: Daha az yazı, daha çok yüz ve ses

- **Yazı azaldı:** Bugün sekmesinden Dinlenme, akşam sofrası sayacı, İhsan ve nişanlar, Son kayıtlar ve İlk günler rehberi kalktı. Günlük sekmesi tümüyle kaldırıldı; mektuplar Aile sekmesinde. Seçim düğmeleri kısa; bedel ve şans simgeyle (🪙, 🎲). Uzun anlatımlarda ilk paragraf görünür, gerisi "Ayrıntı"nın altında.
- **Görevler birer birer:** başlangıç görevleri bulanık ekran duyurusuyla tek tek veriliyor; Görevler sekmesi yalnızca süren işleri gösteriyor, biten görev bir daha görünmüyor.
- **Yüz ifadeleri:** paşaların ve kişilerin duygusu yazıyla değil yüzle: göz kapakları, kaş açısı, alın çizgileri, gülme kırışıkları, gözyaşı. Divan kartlarında paşaların yüzü gönüllerine göre değişiyor.
- **Sesler:** hazineye para girince kese şıngırtısı, çıkınca para sesi, yükselişte ve düşüşte kısa sesler; sağ üstte sessiz oynayanlar için simgeli sayı. Görev, başarı, zafer (kös ve zurna) ve bozgun sesleri.
- **Danışman tek cümleleri:** ay dönümünde ilgili paşanın yüzüyle tek satırlık uyarı (hazine, nizam, ocak, donanma). Saray haritasındaki rozetlerin yanında kısa etiketler.
- **Cülus kısa sahnelerde:** "Artık padişahsın", ardından Batı, Doğu ve Kuzey küçük haritalarla, sonra "Kırmızı işaretli daireye dokun".
- **Yılın niyeti:** her Ocak'ta yılın hedefini seçiyorsun (hazine, fetih, nizam, huzur); Aralık'ta tutulduysa şan.
- **Savaşın ortasında karar:** kendi kara savaşında an donuyor: kaçanı kovala ya da mevziyi tut, düzenli geri çekil ya da son hücum.
- **Rakip vezirler:** Lala Mustafa ile Koca Sinan'ın rekabeti iki perde daha sürüyor (Şark seferine serdar, mühürlü şikâyet).
- **Kardeş sahneleri:** boş taht, kıl ucunda sallanan kılıç ve iki yandan duvara süzülen iki şehzade gölgesiyle animasyonlu arka plan.
- **Zorluk ve meydan okumalar:** yeni "Çetin" zorluk; dört meydan okuma (Toprak kaybetme, Borçsuz hazine, Sarsılmaz nizam, Sadık ocak). Tutulan her yıl şan +2.
- **Gerileme kararları:** Tımar mı iltizam mı (1592), şehzadeler sancakta mı sarayda mı (1600).
- **Sadeleştirme:** Divân, Hümâyun, -hâne/-nâme/-zâde gibi eski yazımlar modern yazıma geçti.

## 1.14.0: Kardeşlerin cenazesi, mektuplar, yangın, konuşmada sen

- **Beş tabut:** taht gecesinden önce yeni bir sahne. Karlı bir Aralık sabahı, Topkapı'nın Orta Kapısı'ndan babanın tabutu çıkıyor, ardından beş kardeşinin küçük tabutları. Seçenekler: kardeşlerin için Fatiha okumak ya da gözyaşını silip hayatta kalmaya bakmak. "Tek sen kaldın" sahnesinin yazısı sadeleşti.
- **Mahkeme sahnesinde adlar** artık kişilerin başının üstünde; çakışan etiketler kendiliğinden yukarı kayıyor.
- **Saltanat sayacı:** padişahlıkta sağ üstte saltanatın kaç yıl kaç ay sürdüğü ve Aralık 1622'ye ne kadar kaldığı yazıyor.
- **Mektuplar:** artık Sokollu Paşa'ya da mektup yazılabiliyor. Paşa ağırbaşlı mektubu sever (güveni artar), laubaliliği ve soru sormayı sevmez. Baban tahta çıkıp İstanbul'a gidince ona da yazabiliyorsun; her mektuba kendi sesiyle cevap geliyor.
- **Konuşmalarda sen de varsın:** konuşan kişi solda, sen sağ önde ona dönük duruyorsun; kendi sözünde ağzın oynuyor.
- **Çarşı yangını:** 4. günün yangınına koşunca resim çarşıya geçiyor: yanan çinici fırını, sıçrayan alevler, kova zinciri, Agop Usta ve sen. Yangın sönünce is ve duman kalıyor.
- **Selamlık:** kâtip siyah saçlı ve kara gözlü; çırağı Yahya ile konuşulabiliyor (casus işine göre farklı sözler), kâtiple günde bir kez zar atılabiliyor (yakalanırsan itibar düşer).
- **Divan üyeleri sayfası:** her paşanın yakın plan resmi, gönül çubuğu, neyi sevdiği.
- **Bahçe ve at koşusu:** bahçe camisinin minaresi tam görünüyor; koşuda kamera sarsılmıyor, uzakta Osmanlı kasabası ve kalesi, engellerin önünde uyarı bayrakları.
- **8 yıl montajı:** Kütahya'da zemine oturan Ulu Cami külliyesi, medrese, cumbalı Osmanlı evleri, yeni saray cephesi.

## 1.13.0: Padişahlık saray haritası yeniden çizildi

- **"?" simgeleri:** dairelerin üstündeki yazı tabelaları kalktı. Her dairenin köşesinde bir "?" var; dokununca dairenin ne olduğunu anlatan bir pencere açılıyor, "Daireye gir" ile içeri geçiliyor. Dairenin kendisine dokunmak eskisi gibi doğrudan açıyor. Ad, fare üstüne gelince görünüyor.
- **Yapılar:** her yapı ayrı çizildi ve işlevine göre bölgelere yerleşti. Bâb-ı Hümâyun mermer cepheli, mazgallı, tuğralı. Bâbüsselâm iki sekizgen sivri kuleli. Bâbüssaâde ve Arz Odası revaklı. Kubbealtı üç kubbeli. Dış Hazine sekiz küçük kubbeli. Matbah bacalı.
- **Adalet Kulesi:** kare gövdeli, üstte kafesli pencereli köşk ve kurşun kaplı sivri külah. Kubbealtı'nın hemen yanında yükseliyor. Tarihte de kule biçimindedir: Kubbealtı'nın üstünde yükselir, sarayın en yüksek yeridir; padişah divanı oradaki kafesli pencereden dinlerdi.
- **Yollar:** Bâb-ı Hümâyun'dan Bâbüssaâde'ye taş döşeli tören yolu ve dairelere ayrılan yan yollar.
- **Kadırgalar:** kürekler gövdedeki deliklerden çıkıyor; Latin yelkenleri, kıç köşkü ve Osmanlı bayrağı (kırmızı zemin, ay yıldız) var. Surlarda da bayraklar dalgalanıyor.
- **Tersane** artık denizin üstünde değil, karadaki taş rıhtımda; kızaklar suya iniyor.
- **Askerler** cephanenin önünden çekildi, yolun iki yanında sıralanıyor.

## 1.12.0: Konuşma baloncukları, soru ekranı, sesler

- **Konuşma baloncukları:** biriyle konuşunca anlatım satırları sağ panelden kalkıyor; sözler resmin üstünde baloncukla cümle cümle çıkıyor, resme ya da baloncuğa dokundukça ilerliyor. Konuşan kişi (ad etiketiyle) baloncuğun altında duruyor; senin sözlerin mavi baloncukta sağda. Uzun anlatım koyu, italik bir satır olarak aynı akışa giriyor; parantez içindeki oyun ipuçları sağda kısa not olarak kalıyor. Sağ tarafta konuşma sürerken yalnızca kazançlar ve "Ayrıl" görünüyor; "Baştan oku" ile konuşma yeniden oynatılabiliyor.
- **Soru ekranı:** son söz bir soruysa ya da hoca kitap sorusu soruyorsa resim büyüyor, sağ taraf bulanıklaşıyor; soru ve cevaplar bulanık alanın üstünde çıkıyor.
- **Sesler:** zemine göre ayak sesi (taş, tahta, çimen), koşarken nefes, at binerken nal sesi, yük taşırken soluk; haritada yürürken adım sesleri.
- **Hediye** artık atılmıyor: el hizasında senin elinden karşındakinin eline geçiyor, o da elini uzatıyor.
- **Ok talimi:** hedefin üstünde beliren altın halkalar kaldırıldı.
- **Zırhlı sipahi** düelloda 5 canla başlıyor.

## 1.11.0: Görevler sekmesi ve bulanık ekran duyuruları

- **Görevler sekmesi:** görevler Bugün ekranından ayrı bir sekmeye taşındı. İçinde iki bölüm var: Görevler (üstlenilen işler, bölüm hedefleri, taht hazırlığı çubuğu) ve İpuçları (bilinen ipuçları ve "İpuçlarını birleştir" düğmesi). Bugün ekranında kısa bir özet kalıyor.
- **Bulanık ekran duyurusu:** yeni görev, görev/hedef tamamlandı, akşam sofrası, at yarışı, okul vakti ve "tahta çıkabilirsin" anlarında ekranın geri kalanı bulanıklaşıyor; ortada başlık, kısa açıklama, kazançlar yüzdeyle (+%25 kese, +%10 itibar, +%4 taht hazırlığı) ve düğmeler çıkıyor. Duyuru açıkken saat bekliyor.
- **Taht hazırlığı yüzdesi:** üst panelde taç simgeli bir yüzde. Hedefler, itibar, bitirilen görevler ve büyük işler (babanın sırrı, Ferhad Ağa, saraydaki kulak, at koşusu) artırıyor. %100 olunca "Tahta çıkabilirsin" duyurusu çıkıyor. "Yıllar geçsin" düğmesinin adı "Tahta çık" oldu.
- **Akşam sofrası hatası düzeldi:** 19:00'dan önce annenin dairesinde bekleyen oyuncu artık sofrayı kaçırmıyor. 18:30'da hatırlatma, 19:00'da sofranın kurulduğu (sini iner, tabaklar birer birer gelir) bir duyuru çıkıyor; "Sofraya otur" doğrudan sofraya götürüyor.
- **Okul her gün zorunlu (Cuma hariç):** 07:30'da "Okul vakti geldi" duyurusu. Okula gidebilir ya da okuldan kaçıp annene hasta olduğunu söyleyebilirsin; annen inanırsa gün senin, inanmazsa güveni ve hocanın saygısı düşer. Hiç derse gitmezsen hoca 15:30'da fark eder.
- **At yarışı duyurusu:** koşu başlarken yarış çizimi ve "Yarışa katıl" düğmesi; düğme seni ahıra götürüp koşu listesini açıyor.
- **Şifahane** artık gece gündüz açık.

## 1.10.0: Padişahlık raporu (Rapor 2) devamı

- **Kayıp sahnesi:** bir şehir düşünce divanda "… düştü" sahnesi açılıyor. Seçenekler: serdarı azletmek, geri alma seferine hazırlanmak, halkı yatıştırmak ya da susmak. Her birinin şana, orduya ve halka etkisi farklı.
- **Kilitli seçenekler:** gerekçe düğmenin içinde yazıyor, düğme soluk ve kesik çizgili. Basınca o yeteneğin nasıl gelişeceği söyleniyor (ör. "Padişahın bir günü"nde İlim meclisi).
- **Kısa sonuçlar** (15 kelimeye kadar) ayrı bir "Tamam" penceresi açmıyor; bildirim olarak geçiyor.
- **Birimler:** üst şeritte hazine "bin altın", ordu "142 bin" yazıyor. Ahit metni "… bin altın" diyor.
- **Arka planlar:** donanma ve korsan olayları limanda (kadırgalar, Galata), hanedan olayları harem dairesinde geçiyor. Ordugâhın boş alt yarısı çadırlar, top, gülle yığını ve mızraklarla doldu.
- **Hatalar:** "Ağabeyine sadık kal" yolunda Murad'ın ölüm zamanı cülus tarihiyle çelişmiyor. Ulufe yeni ödendiyse ordugâhta yeniçeriler "gecikmiş ulufe" değil "sefer bahşişi" istiyor.

## 1.09.0: Görsel ve oynanış düzeltmeleri (uzun liste)

- Odalar yeniden çizildi: anne odası (kafesli pencere, ocak, sedirler, nişler, çeyiz sandığı, sini), şehzade odası (pencereden şehir, kılıç-kalkan, yay, kavukluk, rahle), mektep (hoca postta, ortak rahle, hat levhası), yatak odası (yüklük, kilimli sedir döşek, şamdan), hamam (taş kurna), şifahane (ilaç kavanozları, karıştıran hekim, ziyaretçiler), mutfak (raflar, çuvallar), divan (meclis üyeleri, konuşana balon).
- Oyuncu her yerde aynı: sakal, kavuk, rütbe sarığı (şehzade/padişah/âlim). Baba portreyle uyumlu (kızıl sakal, beyaz sarık).
- Hareketli sahneler: konuşmada iki kişi ve balon, "eşya taşı"da oyuncu sırtında çuval taşıyor, şehirde yürüme, uykuda yorgan elle çekiliyor, rüyada dolu çınar.
- Çarşı: altı dükkân (attar, kuruyemişçi, bezzaz, çinici, yaycı, fırıncı), 28 mal, çarşıda saat akar; kervansaray (taş zemin, dükkânlar, mescit, ocak, at arabası).
- Mutfak: 8 tarif, adım adım seçim, bir ipucu, çarşı baharatı yemeğe katılır.
- Satranç tam kurallı ve sürüklemeli; mangala sesli; kılıç düellosu kuvvet/dayanıklılığa göre.
- Karagöz: 7 oyun, 30 dk. Sedirde dinlenme seçimi, günde en çok 2 ders, at koşusu/cirit bildirimleri, kapalı kapı uyarısı, itibar söylentileri.
- Şiirler gerçek beyitler (Fuzûlî, Bâkî, Yunus Emre). Kırat'ın çamuru temizlenince kalmıyor.
- 532 yeni İngilizce çeviri (eksik 0).

## 1.08.0: İlk 10 dakika hafifledi

- Dil ekranı: Türkçe ve İngilizce iki büyük kart; öteki diller "Mektuplar için başka dil ve alfabe" altında.
- Devlet ekranı: 7 kilitli devlet tek kartta ("🔒 7 devlet daha yakında").
- Öğretici 17 adımdan 6 adıma indi; sekmeler ilk karttaki şemada anlatılıyor.
- Bugün ekranı ilk iki gün sade: takvim, günün sözü, taht yolu, beden kartı, boş heybe ve Görevler kartı gizli; günlük işler kapalı; uyku kartı 18:00'den önce yok. Telefonda boy 3711 → 2016 piksel.
- Aile ekranı: kişi kartlarında huy, sırlar ve bildiklerin "Ayrıntılar" altında; başlıkta oyuncunun seçtiği ad yazıyor ("Adın henüz seçilmedi" hatası gitti).
- 18:30 sofra hatırlatması belirgin bir not oldu ve yol süresini söylüyor.
- Kazançlar tam sayı: "Zekâ +%30" ya da seviye atlanınca "Zekâ 12→13".
- Kütüphane: "Abdi Efendi'ye kayıp defteri sor" seçeneği eklendi (ipucu artık çıkmaza girmiyor).
- Notlar ekranda daha kısa kalıyor (en çok 9 sn); iki uzun mekân yazısı kısaldı.

## 1.07.0: Oyun testi düzeltmeleri (Rapor 1–2)
- **Defterdar'ın arzı** artık her ay zorla açılmaz: saltanatın ilk üç ayında, her Ocak'ta ve bir şey değiştiğinde (açık, büyük harcama, nizam, şehir, savaş, küsen paşa) açılır. Olağan aylarda kısa bir bildirim çıkar; arz Devlet panelinden okunur. Büyük harcama olan ayda defterdar artık "Hesaplar dengede" demez.
- **Bayramlar** her yıl karar sormaz: ilk iki bayram, sünnet çağında şehzade, huzursuz ocak ya da üç yılda bir sorulur; diğerlerinde bayramlaşma kayda geçer.
- **Haraç** tek satırda: "Eflak 6, Boğdan 4, Erdel 3; toplam 13 bin altın".
- **Sefer:** padişah ordudayken İstanbul'da Divân-ı Mezâlim toplanmaz.
- **Uzak müttefikler** kendi topraklarından uzak şehirleri kuşatmaz (Fransa Kafkasya'da kale almaz). Fetih kaydı "(Safevî elinden)" diye yazılır; İngilizcede "(from …)".
- **Mezâlim davalarında** iki taraf aynı adı almaz.
- **Kilitli seçenekler** gereken değeri gösterir: "Zekâ daha gelişmeli. (20/24)".
- **Şehzadelik:** 2. bölüm hedefi "bir kitaba başla" oldu (kitap bitirmek 5 güne sığmıyordu). Bütün hedefleri erken bitiren oyuncuya haber 5. günü beklemeden gelir ("Haber erken geldi"). Metinler "Tahta çık" düğmesini doğru adıyla anar.
- Padişahlık ekranının altında şehzade arayüzü artık görünmez.
- Raporlar: `rapor/Empeira_Rapor1_Sehzadelik.pdf`, `rapor/Empeira_Rapor2_Padisahlik.pdf`.

## 1.06.0: Devlet hafızası
- **Söz defteri:** Padişahın verdiği sözler (muafiyet, ödeme vadesi, ahidname) deftere yazılır; vadesinde tutulan söz itibar, bozulan söz itibar kaybı ve küskünlük getirir. Divan > Padişah sekmesinde görünür.
- **Endülüs muhacirleri (1609–1614):** İspanya'dan sürülen Moriskolar kapıda: on yıl muafiyetle yerleştir, vergiyle yerleştir ya da geri çevir. Hazine sıkışınca defterdar muafiyeti erken kaldırmayı önerir; kabul etmek sözü bozmaktır.
- **Ahidname yenilemesi:** Ticaret ahidnamesinin süresi dolmadan elçi gelir; aynı şartla, gümrüğü artırarak yenile ya da bırak. Yeni padişahın cülusunda bütün ahidnameler yenilenmek ister.
- **Galata sarrafları:** Borç gelirin altı katını geçince sarraflar kapıya dayanır: iltizam, tuz-sabun tekeli, beşte bir ödeyip yeni vade ya da müsadere (beş yıl kimse borç vermez).
- **Mezalim içtihadı:** Aynı türden davada önceki hükmüne uyarsan adalet güçlenir; çelişirsen kadılar şaşırır.

## 1.05.0: Şehzade karnesi
- **Sancak karnesi:** Sancaktaki her yetişkin şehzadenin yılda bir (Ekim–Aralık) karnesi gelir: adalet, vergi, asayiş ve hanesi. Karne şehzadenin ilim, kılıç ve siyasetinden çıkar; Konya zor sancaktır. Karşılığında tebrik ve hil'at, sert bir öğüt mektubu ya da lala gönderme.
- **Lala:** İki yıl boyunca şehzadenin yanında kalır; siyaseti hızlı artar, karnesi düzelir, hanesi yavaş büyür. Şehzade biraz kırılır.
- **Şehzade hanesi:** Sancaktaki şehzadenin çevresinde adamları toplanır. Veliahtın güçlü hanesi sarayı sakinleştirir; veliaht olmayanın büyük hanesi fesadı besler.
- **Veliaht sınavı:** Üç yılda bir sancaktaki şehzadeye zor bir iş düşer (eşkıya, kıtlık, büyük dava): kendi başına bırak (değerlerine göre başarı ihtimali), yanına paşa ver ya da saraydan hallet. Sonuç karnesine yazılır.
- Harem penceresinin Hanedan sekmesinde her şehzadenin kartında son karne, hanesi, lala ve sınav sonuçları görünür.

## 1.04.0: İlim projeleri
- Divan'ın Meclis sekmesinde dört uzun soluklu ilim projesi. Aynı anda en çok ikisi yürür; her biri her ay biraz para yer. Yarı yolda bir karar sahnesi gelir, bitince kalıcı bir fayda kalır:
  - *Tercüme odası* (24 ay): Arapça, Farsça, Latince eserler Türkçeye. Frenk hey'et kitabı ulemayı kızdırabilir. Bitince öteki projeler %25 hızlı ilerler.
  - *Memalik atlası ve deniz haritaları* (18 ay): haritacılar eyaletleri, kaptanlar kıyıları çizer. Bitince seferde zahire daha yavaş tükenir, gemiler daha az yıpranır.
  - *Has bahçede tohum denemesi* (30 ay): mısır mı pirinç mi? Bitince her yıl hasat artar.
  - *Tıp mecmuası* (20 ay): darüşşifa hekimlerinin bilgisi tek ciltte. Bitince salgın daha yavaş yayılır, daha çabuk söner.

## 1.03.0: Ocak yoklaması ve yeni kanunlar
- **Esame defteri:** Yeniçeri defterinde sahte neferler birikir: ölenlerin adı silinmez, esame kâğıtları çarşıda satılır. Rüşvet ve gevşek disiplinle oran büyür, defterdeki mevcut şişer ve ulufe boşa gider. Oran %10'u geçince Divan'a gelir: Atmeydanı'nda yoklama (sahteler silinir, ocak kızar), ağa ile pazarlık (yarısı sessizce silinir) ya da göz yumma. Oran Ocak penceresinde ve Divan'ın Padişah sekmesinde görünür.
- **Dört yeni kanun** (kanunnamede aynı anda en çok 5 kanun):
  - *Derbend teşkilatı:* geçit köyleri vergi muafiyeti karşılığı yolu korur; celali gücü yavaşça azalır.
  - *Şehit yetimleri kanunu:* düşen askerin ailesine aylık; disiplin ve asker gönlü artar, hazine öder.
  - *Ebniye nizamı:* kâgir yapı, geniş sokak, depreme karşı hatıl. Yangın ve deprem felaketleri seyrekleşir, Cibali yangını gelmez; esnaf söylenir.
  - *Asesbaşı ve gece bekçileri:* nizam artar, rüşvet ve huzursuzluk azalır, esame daha yavaş büyür.
- **Su yolu bakımı:** Kırkçeşme su yolları yapıldıysa birkaç yılda bir kemerler bakım ister. Ertelenirse yaz serinliği kaybolur, huzursuzluk artar ve "Çeşmeler kurudu" olayı gelebilir.

## 1.02.0: Donanma bakımı
- **Gövde:** Her donanmanın bir gövde durumu var (0-100). Gemiler denizde, kışın daha hızlı yıpranır; tersaneli limanda (İstanbul ya da tersane yapılmış liman) kereste ve zift harcayarak kendiliğinden onarılır. Yeni gemiler tam gövdeyle katılır. Çürük gövde deniz gücünü düşürür; 30'un altında denizde gemi batabilir. "Gemiler çürüyor" sahnesi: baştan kalafatla, çürükleri sök ya da yamayla idare et.
- **Kürek ehli:** Kadırgalar kürekle yürür. Kürekçi esirlerden (bedava, savaşla dolar), kürek cezasıyla mahkûmlardan (sürekli, adalet sertleşir) ya da ücretli azap ve leventlerden (her ay para) gelir. Boş kürek sıraları deniz gücünü düşürür.
- **Kereste ve zift:** Tersane tedariki kızaktaki gemiler ve onarım için harcanır, her ay yavaş dolar (Sinop elindeyse daha hızlı). Çok azalınca kızaklar durur. Karadeniz ormanlarından kesim ya da Venedik'ten satın alma.
- **Fırtına rotası:** Akdeniz seferine çıkan donanmaya kaptan-ı derya rota sorar: kıyı boyunca (gemiler az yıpranır), açık deniz (ek ganimet, ek fırtına) ya da Ağustos'tan önce dönüş.
- Tersâne-i Âmire penceresinde üç çubuk: gövde, kürek ehli, kereste ve zift. Gemi kartında deniz gücü artık gövde ve kürekçiyi de hesaba katar.

## 1.01.0: Sefer ikmali, kışlak ve kuşatma usulü
- **Menzil hattı:** Padişah sefere çıkınca nüzul emini zahirenin nereden geleceğini sorar: menzilhaneler (devlet ambarından, yavaş tükenir), yol üstündeki köylerden satın alma (her ay hazineden para) ya da yağma (bedava ama hızlı tükenir, halk küser). Ordunun zahiresi 0-100 arası bir çubukla Sefer kutusunda görünür; kendi topraklarında dolar, düşman topraklarında (kışın daha hızlı) azalır. Zahire 30'un altına düşünce ordu açlıktan erir; düşman akıncıları menzil kafilesini basabilir.
- **Kış kapıda:** Kasım'da ordu hâlâ düşman topraklarındaysa karar senin: düşmanda kışla, Edirne'ye çekil ya da kış seferine devam et.
- **Kuşatma meclisi:** Ordu bir kaleyi kuşatınca üç yol: yürüyüş (hızlı ama kanlı), lağım ve top (yavaş ama kuşatma gücü ×1,3), aman (kale küçüldükçe ve ordu büyüdükçe kabul ihtimali artar).

## 1.00.0: Birleşik krizler ve yönetim üslubu
- **Birleşik krizler:** Birkaç gösterge aynı anda eşiği aşınca, tek tek olaylardan büyük, kendine özgü bir devlet krizi doğar:
  - *Ekmek ve ulufe buhranı:* ambar boş, ulufe gecikmiş, rüşvet yüksek.
  - *Anadolu yangın yeri:* celali gücü yüksek, Anadolu eyaletinin düzeni düşük, ambar az.
  - *Sarraflar kapıyı kapadı:* hazine eksi, savaş sürüyor, akçenin ayarı bozuk.
  - *Saray buhranı:* fesat yüksek, harem huzursuz, en çok bir şehzade.
  - *Valiler başını kaldırıyor:* iki ya da daha çok valinin bağlılığı düşük, merkezin nizamı zayıf.
  Her krizin çözümü birkaç derde birden dokunur. Görmezden gelinen kriz bir yıl sonra daha ağır döner.
- **Yönetim üslubu:** Kararların dört sayaçta birikir: sert (azil, müsadere, idam), uzlaşmacı (hil'at, af, salyane), mimar (büyük yapılar), gazi (seferler). Sayaçlar yıllar içinde yavaşça unutulur. Baskın üslup belirginleşince Divan seni öyle anar ve o üsluba özgü dertler ve fırsatlar gelir ("Korkuyla gelen itaat", "Yumuşak el", "Taş ve harç", "Sefer yorgunluğu"). Divan'ın Padişah sekmesinde görünür.

## 0.99.0: Saltanat ahdi, kurumlar, yıllık bilanço
- **Saltanat ahdi:** Cülustan iki ay sonra Divan, devletin hâline bakıp üç dilek getirir (ör. "Adalet en az 70 olsun", "Devlete üç şehir kat", "Donanma en az 150 gemi olsun", "Anadolu'yu celalilerden temizle"). Birini bırakıp ikisine ahdedersin ya da üçüne birden. Tutulan her ahit şan getirir ve vakayinameye yazılır; bırakılan dilek kendiliğinden gerçekleşirse küçük bir şan daha.
- **Beş kurum:** Adalet, hazine, taşra, yeniçeri ve veraset her an ölçülür: ayakta, sarsıldı ya da çöktü. Divan'ın Padişah sekmesinde ahitlerle birlikte görünür.
- **Saltanat sonu:** Son sözde ahitlerin tutulup tutulmadığı ve kurumların hâli anlatılır ("Ardında bıraktığı devlet: ...").
- **Yıllık bilanço:** Her ocak ayında defterdar geçen yılın defterini kapatır: en çok değişen üç kalem (hazine, nizam, adalet, huzursuzluk, şehirler, ordu, donanma, disiplin, eyaletler, celali) ve kötüye gidenlerin muhtemel sebepleri.
- Düzeltme: İngilizcede sağ paneldeki "Ocak" düğmesi "January" diye çıkıyordu; düğmenin adı artık "Yeniçeri".

## 0.98.0: Eyaletler ve beylerbeyileri
- Yeni **Eyaletler** penceresi (sağ panelde 🗺, Divan'ın Taşra sekmesinde de özet): Rumeli, Anadolu, Budin, Şam, Bağdat ve Mısır. Elden çıkan eyalet listeden düşer.
- Her eyaletin bir valisi (beylerbeyi) var: hüneri, dürüstlüğü, bağlılık eğilimi ve kaç yıldır görevde olduğu. Her eyaletin dört ölçülü karnesi var: düzen, gelir, şikâyet, bağlılık.
- **Valinin arzı ile gerçek ayrı:** Pencerede görülen rakamlar valinin kendi raporudur; dürüst olmayan vali eyaletini olduğundan iyi gösterir. Müfettiş gönderirsen ya da padişah Edirne'ye veya Bursa'ya seyahate çıkarsa bir yıl boyunca gerçek karne görünür. Rüşvet alan müfettiş temiz defter getirebilir.
- **Şikâyet defteri:** Şikâyet her ay birikir; dolunca "toplu arzuhal" gelir: müfettiş gönder, imzaları soruştur (sahte çıkabilir), valiyi azlet ya da kadıya havale et.
- **Görev süresi:** Vali ilk dört yılda eyaleti tanıdıkça düzen ve gelir artar; sonra bağlılığı yavaşça azalır. Beş yılı geçen ve bağlılığı düşen vali irsaliyeyi keser: hil'at gönder, azlet (isyan edebilir) ya da eyaleti salyaneli yap.
- **Salyane:** Salyaneli eyaletin gelirinin bir kısmı eyalette kalır; düzen ve bağlılık artar, hazineye az gelir.
- **Fermanlar:** Vergi affı, eşkıya takibi, asker yazımı. Ferman bir üç ayda varır; valinin bağlılığına göre uygulanır, yarım kalır ya da sürüncemede kalır.
- **Valilerin sicili:** Görevden ayrılan her valinin kaydı tutulur; eski bir vali yeniden aday olarak gelebilir.
- Eyaletlerin gelir karnesi devletin gelirine küçük bir çarpan olarak eklenir.
- Kerem Kaya'nın 100 fikrinin oyundaki karşılıkları ve eklenme planı `FIKIR_PLANI.md` içinde.

## 0.97.0: Sefer-i Hümâyun kartlarla
- Sefer hedefi seçme penceresi artık kartlı. Her düşman şehri bir kart: üstünde devletin rengi, yol uzunluğu (🐎 konak), kale gücü (🏰) ve varsa casus haritası (🗺) var.
  - Üstte hedef şehir sayısı, düşman sayısı ve sefer bahşişi görünür.
- Ordu seçme penceresinde her ordu bir kart: asker, güç çarpanı ve yol uzunluğu. Seçilen kart altınla çerçevelenir.
  - Üstteki "Seçilen asker" sayısı kutular işaretlendikçe hemen değişir. Hedefin kalesi ve hangi devlete ait olduğu da yazılı.

## 0.96.0: Hassa Mimarları ve Defterdar'ın arzı
- Hassa Mimarları penceresi artık kartlı bir pano. Üstte mimarbaşı, süren iş sayısı, biten eserler ve hazine görünür.
  - Sekmeler: Süren işler (ilerleme halkasıyla), Büyük yapılar, Biten eserler, İmar defteri.
  - Her yapının kartında bedel, süre ve temel parası simgelerle yazılı. Temel atınca pencere kendiliğinden "Süren işler" sekmesine geçer.
- Defterdar'ın arzı: hazine, nizam, ordu, donanma, şehir ve şan kutuları simgeli ve tek sırada. İyi gelişmeler ▲, kötüler ▼ ile işaretli.
- Düzeltmeler: serdar seçme listesinde ve "Devletler" listesinde bazı sözler İngilizcede Türkçe kalıyordu; meydan savaşı sayımı ("zafer, yenilgi") çevrildi.

## 0.95.0: Sağ panel de görsel
- Haritada ya da sarayda bir ordu, donanma, şehir ya da yabancı devlet seçince açılan sağ panel artık simgeli bir pano.
  - Ordu: asker sayısı, moral halkası ve durum kutuları; bulunduğu yer; Yürüt, Gemiyle taşı, Böl, Birleştir ve Dur düğmeleri.
  - Donanma: gemi sayısı, moral ve talim halkaları; Yelken aç, Böl ve Talim düğmeleri.
  - Şehir: gelir, kale ve asker kaynağı; kuşatma çubuğu; şehirdeki ordular; Kaleyi güçlendir, tersane ve gemi düğmeleri. Padişahken "Asker yaz" ve "İmar" sekmeleri.
  - Yabancı devlet: hükümdar, şehir, asker ve gemi sayısı; senden güçlü mü zayıf mı; ilişki halkası; Barış, Haraç, Hediye, Ticaret, İttifak, Savaş ve Casus düğmeleri.
- Düzeltmeler: şehir panelindeki asker yazma listesi ve Enderun vezir listesi dar alanda üst üste biniyordu; İngilizcede "Commander: yok" görünüyordu.

## 0.94.0: Alt pencereler de panoda
- Devlet panelinden açılan alt pencereler de aynı düzene geçti: üstte halka göstergeler ve sayılar, altta simgeli sekmeler.
  - Halk ve adalet: adalet ile reaya, esnaf, ulema, asker ve saray çevresinin gönlü halkalarda; sıradaki Divân-ı Mezâlim'e kalan ay. Sekmeler: Adalet, Halkın gönlü, Son hükümler, Kadı teftişi.
  - Ocak ve ulema: nefer sayısı; moral, disiplin ve ulema halkaları; ulufeye kalan ay; tüfek talimi. Sekmeler: Yeniçeri Ocağı, Ulema, Kanunname, Sultan külliyesi.
  - Mevsim ve ambar: mevsim, ambar doluluğu, akçenin ayarı, fiyatlar.
  - Elçiler ve bayramlar: şan, unvanlar, müttefikler, savaşlar. Sekmeler: Bayramlar, Yabancı elçiler, Unvanlar.
  - İstihbarat ve ticaret: korsan tehdidi halkası, casus ağları, hafiyeler, ticaret geliri.
  - Enderun: iç oğlanları, yetişen vezirler, yeni oğlanların gelişi.
  - Dış ilişkiler: Müttefik, Savaş, Komşu ve Uzak sekmeleri. Her devlet bir kart: bayrak harfi, güç karşılaştırması (💪 güçlü, ⚖ denk, 🪶 zayıf) ve ilişki halkası. Eylemler simgeli küçük düğmelerde. Ticaret antlaşması ve ateşkes artık gizlenmeyen etiketler.
- İngilizcede ilişki sözcükleri ("dost", "mesafeli") çevrilmiyordu; düzeldi.

## 0.93.0: Yan panel pencereleri yeni arayüzde
- Devlet, Hazine, Ordu, Donanma, Divan, Harem, Günlük ve Menü pencereleri uzun yazı yerine görsel bir panoyla açılır. Üstte halka göstergeler (nizam, rüşvet, disiplin, huzur, sadakat) ve büyük sayılar (hazine, aylık net, asker, gemi) durur. Altta simgeli sekmeler vardır ve bir anda yalnızca bir bölüm görünür.
- Hazine: gelir ve gider renkli şeritler hâlinde, her kalem kendi simgesiyle. Denetim, borç, Hassa Mimarları ve teknoloji büyük kutucuklarda; vergiler, düzen ve gidişat ayrı sekmelerde.
- Ordu: her ordu kendi kartında (büyük asker sayısı, moral çubuğu, durum simgesi, serdar). Ordular, kuşatmalar, şehirler ve teknoloji sekmeleri var.
- Donanma: donanma kartları, tersanede kızak kutuları ve gemi kartları, liman kartları. Deniz mevsimi açık mı kapalı mı tek bakışta görünür.
- Divan: padişahın, sadrazamın ve kaptan-ı deryanın özeti; has oda, disiplin ve fesat halkaları. Padişah, Vezirler, Taşra, Meclis ve Saray sekmeleri. Vezirler yüz simgeli kartlarda; beceriler simgeyle, eylemler küçük simge düğmelerle.
- Harem: huzur, Valide, Haseki ve Kızlarağası halkaları. Harem, Hanedan ve Harem kapısı sekmeleri.
- Günlük (Vakayiname): yıllara bölünmüş zaman şeridi. Her olay simgeli bir satır; dokununca ayrıntısı açılır. Savaş, barış, hanedan gibi türlere göre süzülür.
- Menü: büyük kutucuklar (kayıt yuvaları, aylık arz, açıklamalar, zamanı akıt ya da durdur, hız, ihsan, nişanlar, ana menü).
- Devlet (sağ panel): gelir, gider, şehir, şan ve nizam küçük kutularda; savaş ve müttefikler simgeyle; bütün daireler kutucuk ızgarasında.
- Açıklama metinleri artık varsayılan olarak gizli. Her panonun sağ üstündeki "i" düğmesi ya da Menü'deki "Açıklamalar" kutucuğu bunları açar; tercih saklanır.
- İngilizcede bin kısaltması artık "k" (45k); önceden "B" yazdığı için milyar gibi okunuyordu.

## 0.92.0: Kızlarağası
- Harem penceresinin altında "Harem kapısı": Kızlarağası (Darüssaade Ağası), nüfuzu ve sadakatiyle. Üç ayda bir haremden haber getirir (saraydaki fesadın ne durumda olduğunu, Valide ile Haseki arasındaki soğukluğu söyler; sadıksa fesadı biraz söndürür). Altı ayda bir samur kürk hediyesiyle gönlü alınır.
- 1587'den sonra Haremeyn vakıfları olayı: vakıflar ağaya verilirse harem sakinleşir, ağanın nüfuzu ve saraydaki rüşvet her ay büyür; Bâbüssaade Ağası'nda bırakılabilir ya da artanı hazineye yazılabilir.
- Nüfuzu çok artan ağa için olay: Mısır'a sürgün (yerine yenisi gelir), Valide Sultan'la dizginleme ya da göz yumma. Eski harem olaylarındaki "ağayı Mısır'a sür" seçenekleri de artık yeni ağayı getirir.
- Yan paneldeki sekmelerde uyarı noktası: hazine eksideyse Hazine, divanda sorun varsa Divan, savaş ya da seferde Ordu, tersanede iş bitince Donanma, haremin huzuru 30'un altına düşünce Harem işaretlenir. Harem sekmesi artık her zaman görünür.

## 0.91.1: Yan panele Harem
- Yan panele Harem sekmesi eklendi; altında haremin huzuru yazar (30'un altı kırmızı, 50'nin altı sarı).
- Telefonda yatay ekranda haber şeridi iki satıra indi; sarayı örtmüyor.

## 0.91.0: Sarayda yan panel ve akan zaman
- Padişahlıkta üstteki çubuk kalktı. Solda şehzade bölümündeki gibi dar bir yan panel var: Saray, Devlet (nizam), Hazine (altın ve aylık fark), Ordu, Donanma, Divan, Günlük ve Menü. Saray paneli boşalan yeri kullanarak büyüdü.
- "Ay geçir" düğmesi yok: zaman kendiliğinden akar. Panelin altındaki çubuk ayın ilerleyişini gösterir; düğmeyle durdurulur, yanındakiyle hız seçilir (yavaş, orta, hızlı). Bir pencere, divan sahnesi ya da savaş açıkken zaman bekler. Boşluk ya da Enter zamanı durdurur ve başlatır.
- Telefonda yatay ekranda panel sıkı bir düzene geçer; dikey ekranda alta iner.

## 0.90.1: Tek Rasathâne
- Oyunda üç ayrı rasathane vardı: 1577 olayı, Hassa Mimarları'nın "İstanbul Rasathanesi" yapısı ve yeni Rasathâne dairesi. Hepsi tek dairede birleşti. 1577 olayında "Rasathaneyi kur" artık dairenin yapımını başlatır; 1580 fetvasında yıkım daireyi kaldırır, Şeyhülislam'ı ikna etmek zayiçeyi yasaklar. Eski kayıtlarda biten ya da süren Hassa rasathanesi daireye dönüşür.
- Fetva iki kez gelmez: tarihî fetva ya da Rasathâne'nin kendi fetvası, hangisi önce gelirse.
- Darüşşifa'nın saraydaki yeri Nakkaşhâne ile çakışıyordu; batı surunun dibine taşındı.

## 0.90.0: Nakkaşhâne
- Harem'in güneyinde mühürlü yeni daire: Nakkaşhâne (18 bin altın, 4 ay). Seyyid Lokman ve Nakkaş Osman saltanatın resimli kitaplarını yazar.
- Kitabın konusu saltanattan gelir: zaferle biten seferler için fetihnâme, şehzadelerin sünnet düğünü için surnâme, ilk olarak hünernâme, sonra Şehinşâhnâme ciltleri. Her kitap 18 ay sürer, bitince itibar getirir; en çok altı kitap.
- İki yılda bir padişah portresi. Portreler çoğalınca ulema "tasvir" tartışması açar.
- Saltanatın son sözünde nakkaşhânenin kitapları ve portre sayısı anılır.

## 0.89.0: Rasathâne
- Sarayın batı köşesinde mühürlü yeni bir daire: Takiyüddin'in Rasathânesi (35 bin altın, 8 ay). Açıkken Cebehâne ve tersane geliştirmeleri %10 ucuzlar; ziç tabloları tamamlanınca %18.
- Rasathânede üç iş: sefer için zayiçe (uğurlu çıkarsa ordunun morali artar, kara çıkarsa düşer), iki yıl süren ziç tabloları (itibar ve kalıcı indirim), dost bir elçiye kandilli saat hediyesi (ilişki artar).
- Ulema rasathâneden hoşlanmaz: gönülleri ara ara azalır. İki yeni olay: 1577 kuyruklu yıldızı (Takiyüddin Acem'e zafer okur) ve Şeyhülislam'ın yıkım fetvası (yık, medreseyle paylaştır ya da koru). Yıkılırsa on yıl yeniden kurulamaz.
- Düzeltme: Cebehâne'de "… gerekir" uyarısı İngilizcede Türkçe kalıyordu.

## 0.88.0: İmar: şehirlerin kendi yapısı, harmana bağlı tarlalar
- Büyük şehirlerin kasabasında Ulu Cami'nin yerinde kendi yapısı durur: İstanbul'da Ayasofya, Edirne'de Selimiye (1575 sonrası), Bursa'da yirmi kubbeli Ulu Cami, Konya'da Mevlânâ Dergâhı, Kudüs'te Kubbetüssahra, Mekke'de Kâbe ve Mescid-i Haram, Şam'da Emevî Camii, Kahire'de Ezher ve sur dışında piramitler.
- Tarlalar artık yılın harmanına bağlı: bereketli yılda gelir ve tarım katkısı 1,33 kat, kötü yılda 0,67, kıtlıkta 0,4 kat. Bağ ve bostan kışın yarı verir. Tarla arsasının penceresinde son harman ve etkisi yazar.
- İmar'ın tarla ve değirmenleri harman günü devlet ambarına giren zahireyi artırır (en çok %30).

## 0.87.1: İngilizce sürüm düzeltmeleri
- Cuma ve Perşembe'ye bağlı olaylar (Cuma kıyafeti, hocanın Cuma dersi, Cuma sohbeti, Regaib Kandili) İngilizcede hiç tetiklenmiyordu: gün adı çevrildiği için Türkçe adla karşılaştırılıyordu. Artık gün numarasıyla bakılıyor.
- Bozgunda şehit düşen paşanın sahnesi İngilizcede yanlış açılıyordu; paşaların ölüm sebebi artık kayıtta tek dilde tutulup ekranda çevriliyor.

## 0.87.0: Google ile giriş ve bulut kaydı
- Başlık ekranında **Google ile giriş yap** düğmesi. Giriş yapınca bütün ilerleme (kayıt yerleri, saltanat, ayarlar, nişanlar) hesaba kaydedilir; başka cihazda giriş yapınca kaldığın yerden devam edilir.
- Her kayıt değişikliği 20 saniye içinde, sekme kapanırken de hemen buluta gider. Kayıtlar gzip ile sıkıştırılıp parçalara bölünür.
- İki cihazda farklı kayıt varsa oyun sorar: hesabındakini yükle, bu cihazdakini kullan ya da sonra karar ver. Kaydı olmayan yeni bir cihaz hesaptakini kendiliğinden yükler.
- **claude.ai'daki oyun sayfası:** orada Google penceresi açılamadığı için ilerleme oyuncunun Claude hesabına kendiliğinden kaydedilir (giriş gerekmez).

### Google ile giriş kurulumu (bir kez)
1. https://console.firebase.google.com → **Proje ekle** (ör. `empeira`).
2. **Authentication → Sign-in method → Google**'ı aç.
3. **Firestore Database → Veritabanı oluştur** (production mode), kurallar sekmesine şunu yaz:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       match /empeira/{uid}/kayit/{doc} {
         allow read, write: if request.auth != null && request.auth.uid == uid;
       }
     }
   }
   ```
4. **Proje ayarları → Uygulamalarınız → Web (</>)** ile uygulama ekle; çıkan `firebaseConfig`'teki `apiKey`, `authDomain`, `projectId`, `appId` değerlerini `www/js/bulut-ayar.js` dosyasına yaz. (Bu değerler gizli değildir; güvenliği yukarıdaki kurallar sağlar.)
5. **Authentication → Settings → Authorized domains** listesine oyunun yayınlandığı alan adını ekle (ör. `kullanici.github.io`).

## 0.86.0: kaos ve seçimler, ikinci parti
- Oyunun ilerisinde devletin karşısına çıkan altı yeni büyük olay (kaos sırasına katılır; her biri kendi koşulunda gelir):
  - **Altı minare:** Atmeydanı selâtin camii yapılırken ulema Kâbe ile yarışılmaz der. Mekke'ye yedinci minare, dörde indirmek ya da diretmek.
  - **Büyük kaçgun:** Celali gücü yüksekken köylüler İstanbul'a akar. Vergi muafiyeti, zorla geri gönderme ya da şehirde iskân (tarım, reaya, esnaf).
  - **Şah'ın barış teklifi:** Safevî savaşı sürerken yıllık ipek karşılığı barış (1612 Nasuh Paşa barışı); daha fazlasını istemek şansa bağlı.
  - **Kazak akınları ve Hotin:** Lehistan'a padişah başta sefer (cesaret ister), Kırım hanını salmak ya da sert bir name. Ocak disiplini düşükken padişahın sefere çıkması aylar sonra Haile'yi getirebilir.
  - **Haremde iki güç:** Valide ile Haseki'nin çekişmesi; birinin yanında durmak ya da ikisini de idare etmek.
  - **Cibali yangını:** hazineden yeniden inşa, vakıflara bırakmak ya da kâgir ev zorunluluğu (bu ferman sonraki büyük yangınları önler).

## 0.85.0: dallar yeniden birleşti
- Kerem Kaya'nın 0.83.0 sürümü (kanun ve devlet işleri) ile bu taraftaki 0.84.0 (mühürlü daireler) birleşti.

## 0.84.0: mühürlü daireler açıldı
- Saraydaki üç mühürlü daire artık padişahın emriyle kurulur (bedel ve birkaç ay yapım; yapım sırasında iskele, açılınca kendi binası görünür):
  - **Darphâne:** açık kaldıkça gelir +%2. Akçe ve fiyat göstergesi, **tağşiş** ve **tashih** (Hazine'deki akçe ayarıyla aynı), yeni **kalpazan avı**. Ayar %70'in altındaysa **bozuk akçe divanı** (1589 Beylerbeyi vakası) gelebilir: başları ver, ulufeyi sağlam akçeyle yeniden öde ya da bostancılarla kapıyı tut.
  - **Defterhâne:** **yeni tahrir** bir yıl sürer; her biri geliri kalıcı %3 artırır (en çok 4). Tahrir bitince gizlenen tımarlar çıkabilir. **İltizam** peşin para getirir; iki yıl reaya ezilir, gelir %3 düşer.
  - **Yalı Köşkü ve Bostancı Ocağı:** fesat her ay söner, hal' gününde bastırma şansı +%12. **Kayıkla Boğaz gezisi** ve **bostancıbaşına teftiş emri**.
- Küçük düzeltme: nizam göstergesinin CSS sınıfı yanlışlıkla çeviriden geçiyordu.

## 0.83.0: kanun ve devlet işleri
- Kerem Kaya'nın 0.82.0 sürümü (kaos ve seçimler) bu tarafla birleşti.
- Yeni saray kartı **Kanun ve devlet işleri**:
  - **Kanunname:** narh, ihtisap, tımar yoklaması, avarız artırımı, kahve yasağı, tütün yasağı (1605 sonrası) ve sikke tashihi. Aynı anda en çok dört kanun yürürlükte olur; her kanunun her ay bir etkisi var. Yeni kanun altı ay dolmadan kaldırılamaz.
  - **Arz Odası dilekçeleri:** her ay iki ya da üç kısa dilekçe; tek tıkla kabul ya da ret.
  - **Hint Okyanusu seferi:** Basra ya da Aden elindeyse kadırgalar sekiz aylık sefere çıkar. Başarırsa ganimet ve kalıcı baharat geliri, bozulursa şan ve moral kaybı. Süveyş kanalı açıksa şans artar.
- **Barış pazarlığı:** bir yıldan uzun süren savaşta düşman sulh ister. Tazminat, komşu bir vilayet ya da beyaz barış istenebilir; şans iki ordunun gücüne, şana ve iknaya bağlı.
- **Salgın:** bir liman şehrinde başlar, komşu vilayetlere yayılır; hazineyi ve huzuru kemirir. Karantina yayılmayı yavaşlatır, tabipler sönmesini hızlandırır.

## 0.82.0: kaos ve seçimler (oyunun ilerisi)
- Devlet yoruldukça büyük olaylar gelir (her ay en çok bir tane, aralarında 4–8 ay; bazı seçimlerin sonucu aylar sonra döner):
  - **Ortacami'de ayak divanı:** nizam, disiplin ya da huzur düşükse ocak ve ulemanın bir kısmı baş ister. Başları ver, bahşiş dağıt, bostancılarla bastır ya da ayak divanına kendin çık. Bastırma ya da konuşma tutmazsa **hal'**: padişah tahttan indirilir, Kafes'teki kardeş (yoksa veliaht) tahta çıkar, eski padişah Kafes'e girer. Kafes'te büyüyen şehzade devlet görmemiştir.
  - **Genç zabitlerin planı ve Haile** (1617 sonrası): hac bahanesiyle Anadolu'ya geçip yeni ordu kurmak. Plan duyulursa Atmeydanı ayaklanır: ya Ocak kırılır ya taht el değiştirir.
  - **Sahte şehzade Yahya:** Avrupa saraylarında tahta varis olduğunu söyleyen biri; ihmal edilirse Kazaklarla Karadeniz'e iner.
  - **Hac kervanı basıldı**, **Felemenk ahdnamesi**, **Kafes'te fısıltı** (kardeşin etrafında halka; Fatih kanunu da bir seçenek), **Yemen'de İmam Kasım** (ihmal edilirse Yemen elden çıkar), **terhis edilen sekbanlar** (Celali gücüne yazılır), **Mısır'da sipahi isyanı**, **dükkân açan yeniçeri**.

## 0.82.0 (birleşme): dallar yeniden birleşti
- Kerem Kaya'nın 0.80.0 (hanedanla devam) ve 0.81.0 (Has Oda, İmar Dairesi, yeni saray planı) sürümleri, Şeref Ali Kalaycı tarafındaki 0.77.0–0.79.0 (saltanatın ayrıntıları; saray, hanedan, ordu ve dış işler; büyük işler ve İstanbul) ile birleşti.
- İki tarafta da aynı adı taşıyan 0.79.0 sürümleri bu birleşmede tek sürüm çizgisine bağlandı.

## 0.81.0: Has Oda, İmar Dairesi, yeni saray planı
- **Has Oda (selamlık):** Enderun avlusunda padişahın kendi odası. Cülus törenindeki taht odası burada yaşar: İznik çinileri, altın kafesli pencereler, baldaken, tahtta yaşı ve sakalıyla bugünkü padişah, iki yanında solaklar. Odadaki her şey bir daireye açılır: taht (padişahın hâli), Divan kapısı, Harem kapısı, arzuhal rahlesi, hazine sandığı, pencere (İmar Dairesi), vakayiname.
- **İmar Dairesi (şehremaneti):** yalnız kendi devletini gösteren harita (yabancı topraklar soluk, kendi şehirlerinin sınırları kesik çizgiyle). Sürükle, iki parmakla ya da tekerlekle büyüt; bir şehre çift dokun, kasaba açılır.
- **Kasaba:** sur ya da çit, kale, Ulu Cami, çarşı, kadı konağı, liman ya da dere; şehrin büyüklüğüne göre 6–15 arsa ve 4–8 tarla. Arsalar mîrî (devletin), özel mülk ya da vakıftır.
- **Yapılar:** mahalle evleri, dükkânlar, mahalle mescidi, çeşme, çifte hamam ve devletin selâtin yapıları (cami, medrese, imaret, kervansaray, bedesten, kışla, tophane, limanda tersane); tarlalarda buğday, bağ, bostan, su değirmeni. Her yapının bedeli ve süresi var; bir şehirde aynı anda en çok iki inşaat yürür. Bitenler gelire, tarım/ticaret/zanaat memnuniyetine ve huzura yazılır.
- **İstimlak:** özel mülk ve vakıf arsası için şehremini divana gelir: rayiç bedel (ya da vakfa trampa), kadı hükmü (ya da Şeyhülislam fetvası), emr-i şerifle zor ya da vazgeçmek. Zor kullanılırsa mahalleli arsa başında toplanabilir; arsası alınan, aylar sonra divana şikâyete gelir.
- **Saray planı:** Has Oda ve İmar Dairesi'nin yanı sıra mühürlü üç daire: Darphâne, Defterhâne, Yalı Köşkü (Bostancı Ocağı). Dokununca ileride ne olacakları yazar.

## 0.80.0: hanedanla devam
- Padişah Aralık 1622'den önce ölürse oyun bitmez: veliaht (yoksa en büyük şehzade) tahta çıkar. Son ekranda "Hanedanla devam et: Sultan X" düğmesi çıkar.
- Cülus: yeni padişahın özellikleri şehzadelik terbiyesinden (ilim, kılıç, siyaset) gelir; saltanat sayacı sıfırlanır, Haseki Valide olur, kardeşler Kafes'e alınır, kız kardeşler haremde kalır.
- Cülus bahşişi sahnesi: tam, yarım ya da hiç. 16 yaşından küçük padişahta Valide naiblik eder.
- Oyun her durumda Aralık 1622'de biter; son ekran hanedanın bu sayfasını (hükümdarlar ve Kafes) sayar.

## 0.79.0: dallar birleşti
- Kerem'in 0.75–0.78 sürümleri ile lucid-dirac dalının ordu savunması (aşağıda "0.74.0 güncellemesi: ordular kendini savunur") tek sürümde birleşti.

## 0.66.0 (çizim dalı) güncellemesi: iç bahçe baştan
- Güller artık top değil: her gül taç yaprakları ve içe kıvrılan sarmalıyla çiziliyor; renk, boy ve açıklık her birinde farklı, aralarında goncalar var.
- Sol tarhta gül fidanları; sağ tarhta Osmanlı laleleri (alevli olanlar da var), sümbüller ve karanfil kenarlığı.
- Fıskiye yolun ortasında, sekizgen mermer havuzda; tarhlara taşmıyor.
- Arkada yan yana ağaçlar; zemin taş döşeli, çimen yalnız ağaç diplerinde.
- Arkadaki kötü görünen çalılar yerine nar ağaçları: çatallı gövde, öbek yapraklar, taçlı narlar; mevsime göre çiçek, meyve ya da çıplak dal.
- Sağdaki bina artık cami: kasnaklı dilimli kubbe, köşe kubbecikleri, revak, şerefeli minare, alemler.
- Soldaki saray kanadı işlemeli: çini kuşak, kafesli sivri kemerli pencereler, saçak payandaları, kitabeli taçkapı.
- Duvarlarda kuş köşkleri; kuşlar uçup gelip tüneğe konuyor ve içeri giriyor.
- Bahçede kuş sesleri: serçe, ispinoz, bülbül, kumru.
- Osmanlı bahçe eşyaları: fenerler (gece yanar), çiçekli toprak küpler, minderli mermer sekiler.

## 0.65.0 (çizim dalı) güncellemesi: selamlık kâtibi, muhafızlar, kalkan kol, mangala sonucu
- Selamlık: kâtip artık kapı önünde yerde değil; duvar dibindeki kendi sedirinde, yastıklara yaslanmış oturuyor. Önünde rahle, yanında divit ve dürülü kâğıtlar.
- Muhafızlar: kollar gövdeye yakın sarkıyor, el teberin sapını kavrıyor; arada bir sağa sola bakıyorlar. Pabuçlar sade: yuvarlak topuk, ucu hafif kalkık.
- Konuşanların kaldırdığı kol: üst kol gövdenin yanı oldu, dirsek kadrajın altında kalıyor, ön kol aşağıdan kalkıyor. Artık sonradan yapıştırılmış gibi durmuyor.
- Mangala kuralı açıkça yazıyor: dokununca taşlar sağa dağılır; son taşın rakibin kuyusunu çift yaparsa o taşlar senin olur.
- Satranç ve mangala bitince "Kazandın / Kaybettin / Berabere" yazıyor; mangalada taş sayılarıyla.
- Yenilgide zekâdan biraz eksi var, ama sabır ve gözlem yine kazanılıyor.

## 0.79.0 güncellemesi: büyük işler ve İstanbul
- Kanal projeleri: Süveyş, Don-Volga ve Sakarya-İzmit kanalları; yıllarca sürer, yarım da kalabilir; biterse kalıcı gelir ve prestij getirir.
- Kraliçe Elizabeth ile mektuplaşma (1579-1603): İspanya'ya karşı donanma, İngiliz bayrağı, Cezayir tutsakları.
- Kutsal İttifak'a karşı denge: dört Hristiyan devletin üçü düşmanlaşınca Venedik'i koparmak, Fransa'yla yakınlaşmak ya da donanmayla gözdağı vermek.
- İskân: zaferle alınan yere Yörük ve derviş yerleştirmek, yerli halkı korumak ya da sürgün göndermek.
- İstanbul paneli: ambar, fiyatlar, huzursuzluk, halk, esnaf, kadılar ve padişahın sağlığı tek bakışta.
- Padişahlık zorluğu (kolay, olağan, zor) ve kartın altında açılan padişahlık rehberi.

## 0.78.0 güncellemesi: saray, hanedan, ordu ve dış işler
- Has oda ağaları: silahdar, çuhadar ve rikabdar ağalar seçilir; sadık ağa entrikayı azaltır, hırslı ağa rüşveti artırır, sert ağa sarayı huzursuz eder.
- Darüssaade ağası: Haremeyn vakıfları için gelir; isteği kabul edilir, reddedilir ya da ağa Mısır'a sürülür.
- Veraset usulü: şehzadeler sancakta yönetmeyi öğrenir ya da sarayda gözetim altında büyür.
- Topkapı'ya köşkler (Sofa, İncili, Sepetçiler) ve nakkaşhane portresi.
- Şairlerin himayesi (Bâkî, Nev'î, genç bir hicivci), lonca davaları, tütün kararı (1601'den sonra) ve damat paşalar.
- Savaş meclisi: padişah sefere çıkınca düzen seçilir (hilal düzeni, önce kaleler, akıncılar önde).
- Serhad kaleleri: sınır vilayetlerinden tamir ve ulufe istekleri; tahkim kalenin seviyesini artırır.
- Kırım hanından atlı istemek (savaş sırasında, dört ay ordu gücü), baş tercüman (dragoman) seçimi.
- Sığınmacı şehzadeler, madenler (darphaneye kalıcı gümüş) ve İstanbul'un iaşesi (ambar azalınca).

## 0.77.0 güncellemesi: saltanatın ayrıntıları
- Cülus sikkesi ve tuğra: saltanatın ilk ayında sikkenin ayarı ve tuğranın biçimi seçilir.
- Mısır irsaliyesi: Kahire Osmanlı'daysa her yıl Mısır hazinesi gelir; tam istenir, bir kısmı Haremeyn'e bırakılır ya da memlûk beyleri teftiş edilir.
- Savaş esirleri: zaferle biten seferden sonra esirler fidyeyle salınır, kadırgalara verilir ya da azat edilir.
- Ordugâh olayları: padişah seferdeyken yağmur, salgın, casus ve ulufe isteği.
- Cuma selamlığı (Ayasofya, Süleymaniye, mahalle mescidi) ve kandil donanması.
- Tahrir defteri: sekiz ayda tamamlanır; nizamı artırır, rüşveti azaltır, geliri kalıcı artırır.
- Sancaktaki şehzadelerden mektuplar; cevaba göre şehzadenin gönlü ve becerisi değişir.
- Hekimbaşı ve perhiz: padişahın sağlığı yaşla düşer; hasta olunca seçimli bir sahne gelir.
- Müneccimbaşı: eşref saati iki ay boyunca ordunun gücünü artırır.
- "Neden değişti?": Saltanat kartında geçen aydan bu aya hazine, huzursuzluk, prestij, nizam, rüşvet ve disiplin farkları ile ayın olayları.

## 0.76.0 güncellemesi: divan işleri (Kerem'in padişahlık listesinden)
- Kadı tayinleri: bir şehrin kadılığı boşalınca üç adaydan biri seçilir. Kadının dürüstlüğü her ay rüşveti ve adaleti etkiler.
- Mukataa ihaleleri: gümrük, darphane ve tuzlalar emanette ya da iltizamda tutulur. İltizam peşin para getirir ama köylüyü ezer ve rüşveti büyütür.
- Bezirgânbaşı: saray alımları açık ihaleyle, gözde bir tüccarla ya da en ucuz teklifle yapılır.
- Humbaracı ve lağımcı ocakları kurulabilir; ikisi de kuşatmayı hızlandırır, ulufesi her ay ödenir.
- Giden elçiler: padişah da elçi heyeti gönderir. Elçinin rütbesi seçilir, birkaç ay sonra bir sefaretname gelir ve ilişki değişir.
- Zaferle biten seferden sonra tımar dağıtımı; zaferden sonraki altı ay içinde zafer şenliği yapılabilir.
- Halvetî, Bektaşî ve Mevlevî şeyhleri yılda bir huzura gelir. Bektaşîler ocağa, Halvetîler halka, Mevlevîler saraya dokunur.
- Rum patriği ve hahambaşı seçimleri; 1588'den sonra basma kitap fermanı kararı.
- Yeni metinlerin hepsi İngilizceye çevrildi.
- Hamamda uzanan adamın başı boyun ve omuzla sırtına bağlandı. Ayaktakilerin gövdesi peştemale kesintisiz iniyor; belde kıvrılmış kenar var, düz bant yok. Kollar omuz başının altından çıkıyor.
- Ayaktaki herkesin kaftanı yeniden çizildi: boyundan omza eğim, yuvarlak omuz, bele hafif daralma, kuşaktan eteğe açılma. Kuşak bele sarılı, düğümlü ve ucu sarkıyor. Artık dümdüz bir boru gibi durmuyor.

## 0.75.0 güncellemesi: hamam yeniden, başörtüsü şal gibi dökülür, kollar ve eller
- Hamam baştan çizildi: herkes peştemalli ve nalınlı. Göbek taşında biri yüzüstü uzanıyor, peştemalli tellak keseyle sırtını keseliyor.
- Kurnalardaki insanlar musluğu kendileri açıyor, elini yıkıyor, tası doldurup başından döküyor, sonra musluğu kapatıyor. Kimsenin olmadığı kurnalarda musluk kapalı, arada bir damla düşer.
- Başörtüsü şal gibi: omuzları örter, iki ucu önde kavisli iner. Kol şalın üstünden gelir.
- Selamlıkta kâtibin sediri küçüldü ve muhafızın arkasında kaldı.
- Bahçede kuşluklar camların arasındaki duvar paylarına taşındı. Ortadaki açılan kapı normal pencere oldu.
- Mutfakta aşçıbaşı uzun kepçeyi omuz hizasından tutuyor. Kol artık yüzünün önünden geçmiyor. Kolu yukarı kalkan herkeste dirsek doğal yerde.
- Diyaloglardaki altın yazı biraz büyüdü.

## 0.74.0: iki dal birleşti
- Padişahlık dalının 0.73.0'ı (tebdil-i kıyafet, padişahın bir günü, bağlı beylikler ve Kırım, üç kayıt yuvası, saltanatın seyri, Celali zinciri, Sinan'ın çırakları ve iki selâtin camii) ile çizim dalının 0.65.0–0.66.0'ı (kâtip, muhafızlar, kalkan kol, mangala sonucu, yeni iç bahçe) tek sürümde.

## 0.74.0 güncellemesi: ordular kendini savunur

- Padişahlıkta harita olmadığı için oyuncunun seferde olmayan orduları artık kendi topraklarını kendileri savunuyor: kuşatılan ya da düşman girmiş şehre en yakın yeterli ordu yürür, isyancıya geçen şehirler geri alınmaya çalışılır, başkente yakın düşman varsa bir ordu İstanbul'a çekilir, barışta yabancı topraktaki ordu evine döner.
- Düzeltme: Habsburg'la savaş açıkken emir verilmezse 1595'te Edirne ve İstanbul düşüyordu (Budin ve Belgrad'daki 75 bin asker yerinden kıpırdamıyordu). Aynı testte artık İstanbul elde kalıyor, Edirne geri alınıyor.

## 0.73.0 güncellemesi: Sinan'ın çırakları ve iki selâtin camii

- Mimar Sinan'dan sonra Hassa Mimarları'nın başına çırakları sırayla geçer: Davud Ağa (1588), Dalgıç Ahmed Ağa (1599), Sedefkâr Mehmed Ağa (1606). Her birinin elinde yapılar başka hızda yürür; Hassa Mimarları penceresi mimarbaşını ve gerçek süreyi gösterir.
- İki yeni büyük yapı: Yeni Cami (Eminönü, 1597'den sonra; şan ve Valide'nin nüfuzu) ve Atmeydanı Selâtin Camii (1606'dan sonra; altı minare, büyük şan, huzur ve ulemanın gönlü). İkisi de tamamlanınca saray sahnesinde, surların dışında görünür; selâtin camii saltanatın son sözünde anılır.

## 0.72.1: çizim dalı birleşti
- Çizim dalının 0.64.0'ı (yer sesleri, kapılar, kare işaret, tek rehber) padişahlık dalına katıldı.

## 0.72.0 güncellemesi: Celali zinciri

- Anadolu'da Celali gücü birikir: kargaşa, boşalan köyler, düşük nizam ve 1596-1610 "büyük kaçgun" yılları onu büyütür. Güç 25'i geçince bir reis çıkar; tarihî sırayla Karayazıcı Abdülhalim, Deli Hasan, Tavil Ahmed, Kalenderoğlu Mehmed, Canbolatoğlu Ali (Halep).
- Reisin üzerine paşa gönderilir (sevk becerisi önemli; altı ayda bir) ya da ona sancak verilip susturulur; sancak verilen reis bir buçuk yıl sonra iki kat sekbanla yeniden dağa çıkabilir. Güç 60'ı geçerse reis bir Anadolu şehrini alır.
- Kuyucu Murad Paşa yaşıyorsa seferi o yürütür: çok daha kesin, ama adalet ve reaya gönlü düşer.
- Divan'da "Anadolu'da Celaliler" kartı: güç çubuğu, reis, yakalanan reis sayısı.

## 0.71.0 güncellemesi: saltanatın seyri

- Divân-ı Hümâyun'da yeni kart: üç ayda bir kaydedilen hazine, nizam, adalet ve huzursuzluk dört küçük çizgi grafikte; her birinin yanında bugünkü değer ve saltanat başından beri değişim. Noktaların üzerine gelince ay ve değer görünür.

## 0.70.0 güncellemesi: padişahlıkta kayıt yuvaları

- Cihan menüsünde "Kayıt yuvaları": oyunun o anı üç ayrı yuvaya kaydedilir (padişah, ay, yıl ve kayıt tarihiyle), istenince yuvadan geri yüklenir. Aylık kendiliğinden kayıt sürer.

## 0.69.0 güncellemesi: bağlı beylikler ve Kırım

- Divân-ı Hümâyun'da yeni kart: Eflak, Boğdan ve Erdel'in beyleri ve Kırım hanı. Beylerin sadakati devletin şanı, kargaşa ve Habsburg savaşıyla değişir; her Ocak ayında sadakate göre haraç gelir, gönülsüz bey haracı keser, başkaldırmaya hazır bey isyan edebilir.
- Hil'at (yılda bir, sadakat artar) ve azil. Bey ölünce ya da azledilince divana üç aday gelir: eski hanedandan sadık beyzade, peşkeşi bol ama sevilmeyen Fenerli, boyarların adayı.
- Tarih kancası: Kasım 1594'te Eflak voyvodasının sadakati düşükse Mihal Voyvoda'nın kanlı kışı yaşanır (Sinan Paşa'yı gönder ya da haracı bağışla); sadıksa Eflak sakin kalır.
- Kırım hanına yılda bir hediye; bir düşmanla savaştayken Han'dan akıncı istenebilir: Han o düşmana savaş açar ve atlılarını sürer. Kırım hanlarının tahta geçişleri (1577, 1584, 1588, 1608, 1610) tarihe eklendi.

## 0.68.1: çizim dalı birleşti
- Çizim dalının 0.63.0'ı (tek parça kollar, eller, başörtüsü) padişahlık dalına katıldı.

## 0.68.0 güncellemesi: padişahın bir günü

- Divân-ı Hümâyun'un başında yeni kart: padişah günlerinin nasıl geçeceğini seçer: Divan, Harem, Av, İlim meclisi ya da Ocak teftişi. Her seçimin küçük ama her ay biriken bir etkisi var: Divan nizamı ve adaleti, Harem haremin huzurunu ve Haseki'nin sevgisini, Av binicilik ve kuvveti (nizam biraz düşer), İlim ulemanın gönlünü ve zekâyı, Ocak disiplini ve askerin moralini artırır.
- Seçimde üç ay kalınca o uğraştan bir kez küçük bir sahne çıkabilir (köprü arzı, Valide'nin sitemi, av kazası, rasathane teklifi, kışla kazanı).
- Seferdeyken günler ordugâhta geçer; seçim bekler.

## 0.67.0 güncellemesi: tebdil-i kıyafet

- Divân-ı Hümâyun'daki Ahvâl kartında "Tebdil-i kıyafet" düğmesi: padişah kılık değiştirip İstanbul'u gezer (Kapalıçarşı, Galata, Eyüp, Atmeydanı, gece). Her sahne 6 ayda bir açılır, gözlem ve sosyal özelliklerini büyütür.
- Yeni sokak arka planı ("sehir"): kubbeler, minareler, renkli evler, kaldırım taşları.

## 0.66.0 güncellemesi: sefer ve kaymakam
- Padişah bizzat sefere çıkınca İstanbul'u kime bırakacağını seçer: seferde olmayan üç paşadan biri ya da Valide Sultan. Kaymakamın siyaset becerisi padişahın yokluğunda nizamın aşınmasını azaltır; Valide'ye bırakmak onun nüfuzunu artırır.
- Sadakati düşük kaymakam yokluğunda fesat çevirebilir: ordugâha gizli ulak gelir; azledip yerine başkasını seçebilir, onu gözletebilir ya da ulağa inanmayabilirsin.
- Sadık kaymakam sefer sonunda anılır ve sadakati artar.

## 0.65.0 güncellemesi: Surre alayı ve kahvehane söylentileri
- Surre-i Hümayun: Mekke senin elindeyse her yıl Recep ayında (hicri takvim her yıl öne kaydığı için ay değişir) Haremeyn'e surre yollanır: cömert, olağan ya da kısılmış. Kısılmış surre ulemayı kızdırır; kargaşa yıllarında hac yolunda bedevîler alayı basabilir.
- Kahvehane söylentileri: divan ekranında halkın dilinden iki söz. Vergi, veba, kıtlık, bozgun ya da zafer, rüşvet, yeniçeri zorbalığı, Haseki'nin nüfuzu, rüşvetçi defterdar, savaş, inşaat, iyi nizam: neyin neden değiştiğini halk söyler.
- Huzursuzluk yüksekken kahvehaneler iki yılda bir kapattırılabilir: fısıltı azalır, ama esnaf kırılır ve şan biraz düşer.

## 0.64.0: iki dalın birleşmesi
- Padişahlık dalındaki 0.61–0.63 ile çizim dalındaki 0.61–0.62 (başörtüleri, kürek eller, göz renkleri) tek sürümde birleşti. İki dal aynı numaraları kullandığı için çizim dalının notları "(çizim dalı)" diye ayrıldı.

## 0.63.0 güncellemesi: saltanat vazifeleri, divan makamları, Kütahya'dan gelenler
- Saltanat vazifeleri: her yılın başında devletin hâline göre üç vazife çıkar (hazine, nizam, huzur, dava, elçi, sefer, fetih, deniz zaferi, yapı, ambar, yeniçeri disiplini, Enderun). Savaştaysan biri askerî olur. Yapılan vazife şan getirir; üçü birden yapılırsa hazineye bağış gelir; hiçbiri yapılmazsa divanda fısıltı başlar. Divan ekranında kart olarak görünür.
- Divanın kalemiye ve ilmiye makamları: defterdar (hüneri geliri artırır, rüşvetçisi eksiltir), nişancı (nizamı her ay düzeltir), kazasker (adalet ününü yükseltir). Her birinin hüneri ve dürüstlüğü var; azledilebilir, ölür ya da çekilir; boşalan makama divan üç aday sunar.
- Müsadere: rüşvetçi defterdarın konağı basılıp malına el konabilir. Kazasker kadılık satışına karşı müfettiş göndermeyi önerir.
- Kütahya'dan gelenler: şehzadelikte yakın olduğun hocan Sinan Efendi kazasker, kayıp defterini bulduğun Kâtip Mehmed ya da satranç oynadığın Abdi Efendi nişancı, annenin kethüdasının oğlu defterdar adayı olur. İlki cülusta doğrudan makamına geçer.
- Sekiz yeni saltanat nişanı: Vazifeşinas, Enderun'un hocası, Ustalık eseri, Gazi padişah, Denizlerin hâkimi, Adil padişah, Yeni asır, Döşeğinde ölen padişah. Saltanat bitince de nişanlar denetlenir.

## 0.62.0 güncellemesi: vasiyet, son söz ve saltanatın süresi
- Saltanat gerçek oyun aylarıyla sayılır: üst çubukta "Padişah Mehmed · 3. yıl" görünür, son sözde "16 yıl 3 ay" gibi gerçek süre yazar.
- Padişah ölmeden Aralık 1622'ye ulaşırsa saltanat orada biter: yaşlılıkla gelen ölüm sahnesi, vasiyet ve son söz.
- Kullanılmayan Cihan devlet seçimi ekranı ve 'Yeni devlet seç' düğmesi kaldırıldı. Devlet yıkılınca ya da çökünce "Yeniden başla" Cihan kaydını siler ve ana menüye döndürür.
- Padişah hastalıkla ölürken artık son bir söz söyler: veliahta öğüt mektubu yazdırır, veliaht seçmemişse en büyük oğlunu veliaht ilan eder, "kardeş kanı dökülmesin" der, hazinenin dörtte birini sadaka olarak dağıtır ya da sessizce gözlerini kapar. Zehirle gelen ölümde vasiyete vakit yoktur.
- Saltanatın son sözü padişahlık yıllarını da anar: Selimiye ve Hassa Mimarları'nın yapıları, kazanılan ve kaybedilen seferler (alınan şehirlerle), deniz zaferleri, kıtlık yılları ve ambar, veba ve Darüşşifa, ardında kalan şehzade ve sultanlar, seçilen vasiyet.
- Yapılar, seferler ve deniz zaferleri saltanatın iyi ya da kötü anılmasına katkı yapar.
- Veliaht seçmeden ölen padişahın oğulları varken son söz yanlışlıkla "oğul bırakmadın" diyordu; artık en büyük oğul tahta çıkar ve kardeşler arasındaki kavga anılır.
- Enderun: devşirme oğlanları dört yıl kalem, kılıç ya da deniz üzerine okur; yetişen her biri yeni bir kubbe veziri olarak divana girer. Has Oda'ya alınanlar padişaha daha sadıktır; iki yılını dolduran erken çıkarılabilir; yılda bir Enderun'a ihsan edilebilir. Devşirme kanunu yıllık oğlan sayısını belirler. Böylece paşa havuzu tükenmez.
- 1601-1622 tarihi: Kanije müdafaası, Celali fırtınası ve Kuyucu, Şah Abbas'la savaşlar (Tebriz, Revan, Sufiyan, Nasuh Paşa ve Serav barışları), Zitvatorok, Bocskai, Moskova'da Karışıklık Devri ve Romanovlar, Moriskolar, Prag penceresi ve Beyaz Dağ, Cecora ve Hotin. Avrupa'daki taht değişiklikleri 1621'e kadar sürer.
- 1600 sonrası tarihî paşalar divana gelir: Tiryaki Hasan, Kuyucu Murad, Nasuh, Halil ve Öküz Mehmed.
- Harem: Haseki doğumda ya da hastalıkla ölebilir; yas yılından sonra yeni bir Haseki seçilir (ya da kimse seçilmez). Yetişkin şehzade ve sultanlar da nadiren, vebada daha sık ölür. Sancaktaki oğlun siyaset yeteneği sancağı sakinleştirir ya da karıştırır. Valide ve Haseki nüfuzu artık işe yarar: güçlü Valide entrikayı azaltır, güçlü Haseki rüşvet ve masraf getirir, ikisi de güçlüyse huzur bozulur.
- Padişahın özellikleri tahtta da değişir: adil hükümler zekâyı ve gözlemi, seferler cesareti, elçilikler iknayı geliştirir; divan tecrübesi her ay birikir; yaşlandıkça kuvvet azalır. Divanda padişahın kartı bu değişimleri gösterir.
- Kara savaşlarında ölen yeniçeriler ocağın mevcudundan düşer; ağır kayıplar morali bozar.

## 0.61.0 güncellemesi: ordu, inşaat, donanma, sefer
- Ordu sınıfları: yeniçeri, tımarlı sipahi, topçu ve cebeci, azap. Her birinin gücü, bedeli ve şartı ayrı; ordunun terkibi savaş gücünü belirler. Kışın sipahi tımarına döner; çok yeniçeri yazmak ocağın disiplinini bozar; topçu kuşatmayı hızlandırır.
- Hassa Mimarları: Selimiye, Kırkçeşme su yolları, Darüşşifa, Tophane, Kasımpaşa tersane gözleri, Yeni Odalar, Harem genişletmesi, Rasathane. Aylarca süren, taksitle ödenen yapılar; para biterse iş durur. Mimar Sinan 1588'de ölür.
- Tersane: kadırga, baştarda, mavna ve kalyon kızakta sırayla yapılır; gemi türü donanmanın gücünü belirler.
- Sahnede iskeleler ve vinçler, biten yapılar, kızaktaki gemi kaburgaları, atlı sipahiler, toplar, kalyonlar ve martılar görünür. Enderun Kütüphanesi (1719) yerine Enderun Mektebi yazıldı.
- Sefer-i Hümâyun (Bâbüsselâm): savaştaki bir düşman şehrini hedef seç, yakın orduları topla, istersen padişah bizzat sefere çıksın. Tuğlar sarayın önüne dikilir. Şehir alınınca şan ve nizam; ordular erirse ya da on ay geçerse sefer sonuçsuz biter. Padişah seferdeyken başkentte nizam yavaşça düşer.
- Akdeniz seferi (Tersane): Nisan–Ağustos arasında en az 20 gemilik donanma üç aylığına açılır. Tüccar gemisi ve ganimet, esir kadırga, fırtına ve düşman donanmasıyla çarpışma; kaptan-ı deryanın deniz becerisi sonucu etkiler. Sahnede ufukta uzaklaşan yelkenler görünür. Donanma denizdeyken korsan tehdidi azalır.
- Hassa Mimarları penceresinde "Vilayetlerde imar defteri": her şehirde hangi yapının olduğu tek tabloda; şehre dokununca inşa paneli açılır.
- Düzeltme: pencerelerin içindeki bazı düğmeler (Temel at, gemi ısmarla) tıklamaya cevap vermiyordu.
- Büyük yapı, bulunduğu şehir düşman eline geçerse durur (Selimiye için Edirne, ötekiler için İstanbul).
- İngilizcede çevrilmemiş kalan tek kelimeler çevrildi (ay, temel, asker, kale, gelir, liman, memnun, huzursuz, bereketli…).
- Divân-ı Mezâlim: üç yeni dava (Su hakkı, Geçitte haraç, Ustalık hakkı; toplam 15). Gerçeği bulanık kalan hükmün aslı 3–6 ay sonra ortaya çıkar, adalet ona göre değişir. Yılda bir "Kadıları teftiş ettir": rüşvet düşer, reaya sevinir, saray çevresi somurtur.
- Harem: taşradaki şehzadeye hediye ve name gönder (altı ayda bir, bağlılık artar); mektepteki şehzadenin hocası pencereden değiştirilir (müderris, lala, talim ağası).
- Ocak: "Ocağa dışarıdan kayıt" (kul kardeşi) politikası: asker kaynağı ve mevcud artar, disiplin aşınır, rüşvet döner. Bâbüsselâm'da yazılan yeniçeri artık ocak mevcuduna ve ulufeye ekleniyor.
- Mevsim: yaz aylarında veba salgını; karantina, hekim ya da tevekkül. Darüşşifa tamamlandıysa kayıplar yarıya iner.
- Elçiler: kendi elçini yabancı saraya gönder (altı ayda bir, ilişki ısınır; düşman saray soğuk karşılayabilir). Yeni unvanlar: "İmar sahibi" (dört büyük yapı), "Akdeniz'in hâkimi" (üç deniz zaferi).
- İstihbarat: sefer hedefinin sarayında 2. seviye casus ağın varsa kale planları elindedir; kuşatma %15 hızlanır.
- Saray sahnesi: halk öfkeliyse Bâb-ı Hümâyun önünde dilekçeli kalabalık, veba varken kapının üstünde kara bayrak.
## 0.64.0 (çizim dalı) güncellemesi: yer sesleri, kare işaret, tek rehber
- Haritada her yerin kendi sesi var: Dershane zil, Kütüphane sayfa, Hamam damla, Bahçe kuş, Selamlık davul, Ahır nal, Mutfak kepçe…
- Sekmelerin her biri ayrı tıklar (Bugün, Saray, Çarşı, Aile, Günlük, Özellikler).
- İçeri girerken kapı sesi: odalarda tahta kapı, Selamlık ve Kubbealtı divanında büyük çift kanatlı kapı, ahırda sürgülü kapı, mahzende kapak, hazinede demir kapı.
- Ekran turunda uzun ve geniş yerler artık nefes alan yuvarlak köşeli kare ile gösteriliyor.
- Yeni oyunda ilk tanıtım kartları kaldırıldı; yalnız ekran turu açılıyor (kartlar Ayarlar'dan yine açılabilir).
- Metin: "kılıç çal" yerine "kılıç talimi yap".

## 0.63.0 güncellemesi: kollar, eller ve başörtüsü

## 0.63.0 (çizim dalı) güncellemesi: kollar, eller ve başörtüsü
- Kollar artık iki düz çubuk değil: omuzdan bileğe tek parça, dirsekte yumuşak kıvrılan bir yen. Omuz ucu gövdeye kaynıyor, bilekte yen hafifçe açılıyor ve ince şeritle bitiyor; el yenin ağzından çıkıyor. Kukla gibi yapıştırılmış görüntü kalktı.
- Konuşma ekranında kalkan el: kol omuzdan iniyor, ön kol göğüs önünde kalkıyor; elin etrafındaki eski oval çizgi kaldırıldı.
- Başörtüsü yeniden biçimlendi: başı yakından sarıyor, omuzların eğimini izleyerek iniyor, kenarları yuvarlak ve göğüste yumuşak bir U yapıyor; çene altında hafif gölge.
- Kadınların gözleri de renkli (yeşil, mavi, ela, kahve…).

## 0.62.0 güncellemesi: eller, omuz örtüsü ve göz renkleri

## 0.62.0 (çizim dalı) güncellemesi: eller, omuz örtüsü ve göz renkleri
- Eller yeniden çizildi ("kürek" el): avuç ve parmaklar tek parça, yanda küçük bir başparmak. Dinlenen, konuşurken açılan ve bir şey tutan üç duruş; el yenden kolun yönünde çıkıyor.
- Başörtüsü artık omuzları tamamen örtüyor ve kolların üstüne hafifçe iniyor; omuz üstü açıkta kalmıyor.
- Göz renkleri: kahve, ela, yeşil, gri-mavi, mavi, kehribar, zeytin, kestane. Tanınan kişilerin gözleri sabit ve yan yana gelenler birbirinden farklı; yakındaki sahne figürlerinde de renkli iris görünüyor.

## 0.61.0 (çizim dalı) güncellemesi: başörtüleri
- Kadınların başörtüsü yeniden çizildi: yüzü yumuşak bir ovalle sarar, çenenin altından dolanır, başın arkasından omuzlara dökülür. Tek bir ortak çizimle her yerde aynı (konuşma ekranı, minderde oturanlar, ayakta yürüyenler).
- Osmanlı hanımlarında saç ve kulak artık görünmüyor. Valide, anne, İsmihan ve haseki gibi saray hanımları başörtüsünün üstüne mücevherli hotoz takıyor.

## 0.60.0 güncellemesi: sakal, bıyık ve oturuş
- Sakallar artık yüzün kendi kenarından çıkıyor: dış kenar yüzü izliyor, yanakta tene yumuşak geçiyor, çenenin altında boyna gölge düşüyor. Sonradan takılmış gibi durmuyor.
- Bıyık üst dudağı tamamen örtüyor; bıyıklı yüzlerde ağız dar ve bıyığın altında kalıyor, dudak bıyıktan taşmıyor.
- Sahnedeki küçük figürlerde de sakal ve bıyık aynı biçimde düzeltildi.
- Minderde oturan karakterler tek parça: omuz, bel, kalça ve dizler kesintisiz bir kaftan çizgisiyle bağlanıyor; daha ince, daha doğal oranlar, bele oturan kuşak.

## 0.59.0 güncellemesi: yeni sarık ve karakter tasarımı
- Bütün sarıklar yeniden çizildi: başı saran yuvarlak kavuk, alt kenarı alnı ve şakakları izliyor; alında hafif gölge, tepede renkli külah, eğri sargı çizgileri, sağda gölge, solda ışık.
- Şehzadenin ve Murad'ın sarığında ortada sorguç: tüy ve altın yuvada yakut.
- Âlimlerin örfisi iri ve yüksek, halkın sarığı daha alçak ve külahsız.
- Konuşan erkek karakterlerin gövdesi yeni: omuzlar boyundan eğimle iniyor, kollar dikişle belli, kaftanda ince altın desen, önde krem iç entari ve altın yaka şeritleri, altın düğmeler.
- Yeniçeri ve muhafızlarda altın alınlıklı ak börk, arkaya sarkan yatırma.
- Aynı sarık sahnelerdeki insanlarda, oturanlarda ve saray haritasındaki küçük figürlerde de kullanılıyor.

## 0.58.0 güncellemesi: ortam sesi, nişan ilerlemesi, ilk giriş kartı
- Ortam sesi her yere göre ayrı: bahçede havuz ve kuşlar, ahırda at solutması ve toynak, mutfakta ocak çıtırtısı ve kaynayan kazan, talimde uzaktan kılıç ve yay sesi.
- Şehirde çarşıda bakırcı çekici ve kalabalık uğultusu, camide şadırvan ve kumrular, kervansarayda deve çanı.
- Ses saate, mevsime ve havaya uyar: gece yazın cırcır böcekleri, kışın baykuş; yağmurlu günde yağmur sesi (içeride boğuk), rüzgârlı günde rüzgâr; kışın kapalı odalarda mangal çıtırtısı.
- Nişanlar ekranında sayılabilen her nişanın ilerleme çubuğu var (ör. 27 / 40); en üstte bir sonraki unvana doğru genel çubuk.
- Bir yere ilk kez girince resmin üstünde yerin adı ve havasını anlatan kısa bir kart çıkar (saray yerleri ve şehrin üç yeri).

## 0.57.0 güncellemesi: padişahlık saraydan yönetilir
- Padişahlık döneminde dünya haritası kalktı. Yerine Topkapı'nın üç avlusu büyük bir sahne olarak geliyor.
- 13 daire bir pencere açar: Kubbealtı (divan), Adalet Kulesi (halk), Harem, Dış Hazine, Matbah (mevsim ve ambar), Bâbüssaâde (elçiler), Arz Odası (dış ilişkiler), Enderun Kütüphanesi (vakayiname), Bâbüsselâm (ordular ve şehirler), Cebehâne (ordu ve donanma), Yeniçeri Ocağı, Tersane (donanma), Bâb-ı Hümâyun (istihbarat ve ticaret).
- Sefer ve yelken hedefleri listeden seçilir; düşman şehirleri önce gelir.
- Sahne yaşar: mevsime göre kar, güz yaprağı, bahar çiçeği; ordu büyüklüğüne göre Alay Meydanı'nda asker, gemi sayısına göre kadırga; savaşta sancak ve çadır; nizam düşünce dumanlar. Ay geçerken gece iner.
- İlgilenilmesi gereken dairede kırmızı işaret çıkar. "Devlet" düğmesi özet paneli açar.

## 0.56.0 güncellemesi: test raporu, arayüz düzeltmeleri
- Günlük ihsan penceresi artık ilk gün ve sahne/yolculuk sırasında açılmıyor; yalnız odadayken çıkar.
- Mağazada sahip olunmayan özel eşyalar gizlendi; satılmayan eşyada "Satılmaz" yazar.
- Kilitli seçeneklerde yüzde gösterilmiyor.
- Bilgi ekranında tutarlar "bin altın" birimiyle yazılıyor.
- Kervansaray ve liman yapımı artık süre istiyor (karada 6, denizde 4 ay).
- Kasım–Nisan arası donanma devriyesi kapalı (kışlak).
- Ahidname elçileri her ülkeye özel hediye ve istekle geliyor.
- Yüz ifadeleri düzeltildi: öfkeli kaşlar çatık, endişeli kaşlar kalkık.
- Telefonda tarih kısa gün adıyla (Pzt, Sal…) yazılıyor.
- Yatay telefonda ok talimi alanı genişledi.
- Kitap rafı/tahta açıkken bildirimler bekletiliyor.
- Çıkış düğmeleri "Ayrıl" olarak birleştirildi; başlıkta "Yeni oyun · Kayıtlar".

## 0.55.0 güncellemesi: test raporu R6a, tarih düzeltmeleri
- Satranç artık 1566'nın şatrancı: vezir (ferz) bir kare çapraz, fil iki kare çapraz atlar, rok yok, piyon tek adım yürür. Rakibi taşsız bırakan da kazanır.
- Okmeydanı: olimpik hedef yerine toprak puta üstünde deri nişan; turnuva çadırı yerine ahşap çardak, namazgâh taşı ve nişan taşları.
- Gözlemevi "Müneccim kulesi" oldu; rasathane olayındaki teleskoplar çıktı.
- Kurban Bayramı 1575 artık 22 Mart'ta (bayram takvimi 16. yüzyıla göre ayarlandı).
- Özdemiroğlu Osman Paşa'nın biyografisindeki ileri tarihli savaşlar çıktı; divan sorusundaki köy Söğüt yerine Altıntaş'tan.
- Kırım ulağı ve divan üyeleri kahve yerine şerbet içiyor.

## 0.54.0 güncellemesi: test raporu R5, sadık kardeş yolu ve para
- Sadık kardeş yolu: bağışlanınca "Beklemek yok" baskısı kalktı; köşkte yeni seçenek "Ağabeyine sadık kal". Başarırsan Murad ölüm döşeğinde devleti sana emanet eder; olmazsa "Kafeste bir ömür" sonu.
- Sofrada "Ağabeyimin yanında" demek artık sayılır: yalvarma ve sadakat şansını artırır, Murad bunu hatırlar. Taht yolu penceresinde de görünür.
- Annenin sözü tutarlı: söz verdiysen "Sabret" der; zehir seçeneği "Annene verdiğin sözü bozarsın" diye uyarır.
- Para hiyerarşisi: hamam, seyisin tımarı, hekimin şurubu ve kilerden malzeme artık ücretsiz. Babanın büyük koşusuna giriş ücreti yok.
- Ferhad Ağa kesesinden para vermez; başarılarını babana arz eder, babandan ihsan gelir.
- Terzi kaftanı sosyal beceri yüzünden reddetmez; en pahalı kumaşlar itibara bağlı. En düşük itibar artık "Yalnız sarayda bilinir".

## 0.53.0 güncellemesi: test raporu R4, denge
- Kılıç düellosu: rakip 3 canla başlar, savuşturma alanı genişledi, her iki savuşturmada bir karşı vuruş gelir.
- Okçuluk: nişan salınımı beceriye göre daha yumuşak düşer; halkalar hedef çizimiyle aynı.
- Beceri eşikleri: 1 puanlık pay var; kilitli seçenekler artık sayı yerine "biraz daha gelişmeli / daha gelişmeli / çok zayıf" der.
- Boş vakit işleri artık kilitlenmez; sınırdan sonra yapılabilir ama kazancı azdır. Bekleme süreleri kısaldı.
- Oyun kaybetmek zekâ düşürmez; babayla aynı ikindi bir rövanş oynanabilir.
- Sekiz yıl seçiminde her alana temel kazanç verildi.
- Tarif bulmacasına başka tariflerden iki şaşırtma adımı eklendi.
- Mangala: oyunu bitiren, tahtada kalan taşları alır.
- Talim ciridinde "0 akçe" yerine "Ödül yok" yazar.

## 0.52.0 güncellemesi: saat, süre ve hava (test raporu, 3. parti)

- Babanın divanı artık zaman alıyor (bir buçuk saat); arzuhal divanındaki her karar süresini yazıldığı gibi harcıyor.
- Haritada gideceğin yeri seçerken saat bekliyor: "Yürüyerek 5 dk" diyorsa 5 dakika geçiyor.
- Günün havası her yerde aynı: yağmurlu günde bahçe yağmuru anlatıyor; yağışta Karagöz perdesi avlunun revakları altına kuruluyor.
- Güneş mevsime göre doğup batıyor: eylülde ~06:45 doğar, aralıkta ~08:00, haziranda ~05:40. Gök ve ışık buna uyuyor. İkindi 15:30'da başlıyor.
- Rüya ve babanın gidişi küçük bir bildirim yerine okunaklı bir kartla geliyor.
- "Ulaklar gündüz gelir" yerine ulağın saatleri yazıyor; odana ilk girişte "Yeni yer: Odan" yerine "Odanda neler var".

## 0.51.0 güncellemesi: hikâye ve metin düzeltmeleri (test raporu, 2. parti)

- Sekiz yıl ekranı artık doğru yaşı söylüyor (16 → 24) ve şehzadenin neden Kütahya'da kaldığını anlatıyor.
- "Murad yakalandı" sahnesi yola göre ayrıldı: savaşsız yolda "Murad'ın akıbeti" açılıyor. Bağışlamak artık kilitli değil; ilk seçenek "Köşkte gözetim altında tut".
- Padişahın izdivacında Safiye yerine Raziye var. Sekiz yıl özetinde Ferhad Ağa artık Bosna'ya gitmiyor.
- Selamlıkta sabah arzuhalcileri görülüyor; Yusuf Usta mangalada tanışıyor ve yokken oynamıyor.
- Babanla satrançta yenilince satranca özgü bir söz; "dedemle oynardım" yerine "lalamla".
- "Kese" yerine "on akçe", vakıf davasında taraf sözleri düzeldi, Nurbanu'nun sözü, "felek döndükçe", Osman Gazi rüyası, "hatırlamazsın".
- Eski metinler: rehberde talim süresi, ders, kitap, bahçe, av saatleri; Kırat; kitap kartlarından sayılar kalktı. İkindi 15:30'da başlıyor.
- İngilizce: "Save 1 · Day 2", "1 day", "Talk with Ali the apprentice".

## 0.50.0 güncellemesi: telefonda takılan yerler (test raporu, 1. parti)

- Rehber kartı yatay telefonda kısalır, düğmeleri her zaman görünür.
- Sancak haritasında "Ay geçir" düğmesini yan panel artık örtmüyor.
- Satranç yatay telefonda tahta sağda, bilgi solda: tahtanın tamamı ve "Bırak" görünür.
- Mini oyun sürerken bildirimler bekletilir, oyunun üstünü kapatmaz. Tımar oyunundaki "Adımı geç" daha kolay basılır.
- Pencereler (Kayıtlar, sekiz yıl, yeni oyun adımları) en üstten açılır; başlık kırpılmaz.

## 0.49.0 güncellemesi: canlı yüzler ve doğal sakallar

- **Konuşma balonuyla eşzamanlı ağız:** sahnelerde iki kişi sohbet ederken balon kimin üstündeyse onun ağzı hece hece açılıp kapanır, kaşları vurguda kalkar, başı hafifçe sallanır ve eliyle sözünü vurgular. Dinleyen susar, elini indirir, arada bir başını onaylar gibi eğer.
- **Göz kırpma:** ayakta ve oturan herkes ara ara gözünü kırpar.
- **Sakallar yeniden çizildi:** artık yüze yapıştırılmış bir önlük gibi değil; şakaklardan inen favoriler, çene boyunca dolgun ve ucu yuvarlak sakal, yanaklar açıkta, ayrı bir bıyık ve tel tel doku. Konuşurken ağız açıldıkça çene ve sakalın ucu biraz aşağı iner. Bu hem sahnelerdeki küçük insanlarda hem konuşma ekranındaki büyük portrelerde (Sokollu, Ferhad Ağa, hoca, babanın adamları…) geçerli.
- Düzeltme: oyun yüklenmeden sahne çizilirse mevsim kodu hata veriyordu.

## 0.48.0 güncellemesi: mevsimler

Şehzade tarafındaki dış mekânlar artık takvimle birlikte değişiyor.

- **Güz (eylül–kasım):** ağaçlar yavaş yavaş sararıp kızarır, çimen solar, rüzgârda yapraklar uçuşur.
- **Kış (aralık–şubat):** ağaçlar yapraksız kalır, tarhlar boşalır. Kar yağdığı gün ve ardından iki gün damlar, kale kuleleri, kubbeler, tepeler ve yollar karla örtülür.
- **Bahar (mart–nisan):** ağaçlar beyaz ve pembe çiçek açar, havada çiçek yaprakları uçuşur.
- **Günün havası görünür:** yağmurlu günde gök kapanır, yağmur yağar, yerde damla halkaları belirir; karlı günde kar taneleri düşer; rüzgârlı günde yapraklar ve toz savrulur. Kötü havada kuşlar uçmaz.
- Bahçe, talim meydanı, avlu, kale manzarası, okmeydanı ve şehir sahnelerinin hepsinde geçerli.
- **Düzeltme:** günün havası hesabındaki bir hata yüzünden günlerin yarısı yağmurlu çıkıyordu; artık aya göre doğru oranda yağıyor (yazın kurak, kışın yağışlı).

## 0.47.0 güncellemesi: şehre çıkış

Sarayın kapısı artık şehre açılıyor. Dış avludan **muhafızlarla şehre inebilirsin** (günde bir kez, 08:00–17:00 arası; akşam ezanından önce dönmek gerek).

- **Kütahya çarşısı:** attar, çinici, bezzaz ve bakırcı dükkânları. Dükkânları gezebilir, Attar Musa'yla sohbet edebilir, sarayda bulunmayan malları alabilirsin: Kütahya çinisi ibrik, öd ağacı, cevizli sucuk, kemankeş kirişi. Musa'yla dostluğun ilerleyince fiyatlar ucuzlar.
- **Muhtesibin teftişi:** üç günde bir muhtesiple çarşıyı dolaşırsın. Eksik tartan fırıncı, narhı aşan kasap, kısa kumaş satan bezzaz: kararın itibarını ve niteliklerini etkiler.
- **Çırak Ali:** çarşıda elma çalan yetim bir çocuk. Onu teslim edebilir ya da borcunu ödeyebilirsin. Sonra Attar Musa'nın yanına çırak verdirirsen şehirdeki kulağın olur ve sana çarşının haberlerini getirir.
- **Ulu Cami:** namaz, ikindi vaazı (Vaiz Şeyh Hamdi Efendi), cuma namazı (itibar kazandırır), medrese talebeleriyle sohbet, yoksullara sadaka. Vaizi üç kez dinleyince seninle baş başa konuşur.
- **Kervansaray:** kervancılardan uzak diyarların haberleri, seyyah dervişten Nasreddin Hoca fıkraları, develerin yükünü indirmek (kuvvet ve itibar).
- Üç yeni sade sahne: çarşı, cami avlusu ve kervansaray; gündüz ve gece ayrı.

## 0.46.0 güncellemesi: istihbarat, ticaret yolları, korsanlar

Padişahlıkta yeni bir pencere: **İstihbarat ve ticaret**.

- **Ticaret yolları:** İpek Yolu, Baharat Yolu, Akdeniz deniz yolu ve Karadeniz yolu her ay hazineye gelir getirir. Her yolun bir güvenliği var: savaş, isyan, Portekiz ve korsanlar düşürür; kervansaray ve liman onarımı yükseltir. Yolun ucundaki şehirleri kaybedersen yol kapanır.
- **Korsanlar:** Akdeniz'de korsan tehdidi her ay büyür (İspanya ve Venedik'le savaşta daha hızlı, kışın yavaş). Kadırgaları altı aylık devriyeye çıkarabilirsin. Malta korsanlarının hacı gemisi baskını, Uskok akını ve Cezayir reislerinin levent izni isteği gibi seçimli olaylar var.
- **İstihbarat:** Sekiz yabancı saraya casus gönderip ağı üç seviyeye kadar büyütebilirsin. Casuslar ordu, hazine, savaş ve ittifak raporları getirir. İkinci seviyeden sonra fesat çıkarabilirsin. Casus yakalanırsa inkâr, fidye ya da onu tanımamak arasında seçim yaparsın. İçerideki hafiyeler saraydaki tertiplerin büyümesini yavaşlatır.
- **Harita yazıları:** Ülke adları artık ordu rozetlerinin, şehirlerin ve denizin üstüne düşmüyor; her ad birkaç yer arasından en boş olanına yazılıyor. Telefonda son haber etiketi üst çubuğun altına girmiyor.

## 0.45.0 güncellemesi: hamam, selamlık ve gece

- **Hamam:** soğuklukta halkın sohbetine kulak verebilirsin (çinici ustaları, kervancılar, sipahiler; padişahlık bölümünde yeni dedikodular). Bir de soğuk suyla yıkanmak var: cesaret ve dayanıklılık.
- **Babanın huzuru:** ilk günlerde akşamüstü (17.30–19.00) selamlıkta babanın dairesine çıkabilirsin. Her gün başka bir konu açar (dersler, ağabeyin Murad, bir köylünün dilekçesi, itaatin sebebi); verdiğin cevap babanla ilişkini etkiler. Üçüncü sohbette bir kese verir. Bugün sekmesinde de görünür.
- **Gece meclisi:** 20.30–21.00 arası babanın şairli, neyli meclisine kulak verebilirsin.
- **Boş selamlık:** baban gittikten sonra boş minderinin başında durabilirsin.
- **Odada gece:** pencereden yıldızlara bakmak (mevsime göre Ülker, Yedi Kardeş, Hacılar Yolu; yağmurda gök kapalı), kandil ışığında günce yazmak (yedi gecede alışkanlık olur) ve gece seslerini dinlemek.

## 0.44.3 güncellemesi: ok talimi sadeleşti

- Seçenek artık yalnız "Ok talimi (20 dk)". İlk talimde bir kez "nasıl oynanır" kartı çıkar (basılı tut, bırak, nefes, rüzgâr, 5 ok, altın halka); "Anladım" ile kapanır, bir daha çıkmaz.
- Atış ekranındaki küçük yazılar kalktı (alttaki ipucu, nefes çubuğunun yazısı); üst şerit büyüdü; talim sırasında bildirimler şeridi örtmüyor.

## 0.44.2 güncellemesi: ekran rehberi açıldı, at düzeltildi

- Yeni oyunda ekran rehberi bir kez kendiliğinden açılır (karartma, altın halka, ok, zorunlu dokunma); Ayarlar → "Ekran rehberini yeniden aç".
- Duran atın arka bacakları dik, kalçası gövdeyle bir; yanak çizgisi kalktı, çene altı sade.

## 0.44.1: temizlik

- Hiçbir yerden çağrılmayan kod silindi: 26 kullanılmayan fonksiyon ve sabit (konuşan kişi portresi `drawSpeaker`, `motes`, `HARITA_TEST` dahil), 14 kullanılmayan içe aktarma, 5 boşta CSS kuralı. Oyun değişmedi.
- `tools/i18n/chunk_*.tsv` (ilk çeviri döküm dosyaları) silindi; `simplify.py` eski metni artık doğrudan kaynak koddan buluyor.

## 0.44.0 güncellemesi: düzeltmeler, insanlar, atlar ve yeni mekânlar (D, E, F partileri)

- Oyun başında üst üste açılan pencereler ayrıldı; bildirimler pencere açıkken bekliyor, saatin üstüne binmiyor.
- Ayakta duran insan yeniden çizildi: yüz, kaş, sakal, kollar, pabuç, kuşak, sarık, börk, yaşmak.
- Atlar gerçek oranlarla yeniden çizildi: duran at tek parça siluet (baş, boyun, gövde dikişsiz), dizli bacaklar, yele; koşan at ve süvarinin yüzü.
- Hamam, şifahane, mutfak ve selamlık yeni sade sahnelerde, içlerinde iş gören insanlarla. Odada yatak; gece daha karanlık.
- Öğretici rehber hazır (karartma, altın halka, ok, zorunlu dokunma); onay bekliyor, şimdilik yalnız THRONE.ogretici() ile açılır.

## 0.43.0 güncellemesi: kitaplar ve görseller (B ve C partileri)

- Kitaplar artık oyunu öğretiyor: her okuma en fazla bir yeni bilgi verir (ne yaparsan ne olur: divan saatleri, bahşiş, düello, kılıç bileme, devamlılık, kervan, ulufe…). Uzun kitaplarda bilgiler günlere eşit yayılır; arada bir gün "dünkü konu pekişti" denir.
- Kimin hangi hediyeyi sevdiği kitaplarda yazmıyor; bunu Kethüda Hatun, Sipahi Bali, Abdi Efendi gibi o kişiyi tanıyanlardan öğreniyorsun.
- Telefonda kitap açılınca iki dar sayfa yerine tek, geniş ve büyük yazılı bir okuma sayfası çıkıyor.
- Oturan insan çizimi baştan yapıldı: omuzlar, iki kol, dizde duran eller, konuşurken ağır ağır kalkan el, yüz (göz, kaş, ağız), sakal, sarık ve annenin hotozlu baş örtüsü.
- Annenin dairesi: duvar dibinde aynı zemine basan çekmeceli konsol ve ayna, yüklük dolabı, çeyiz sandığı, nişlerde çini vazo ve kitaplar. Gündüz annen elinde mektupla, sen karşısında; aranızda şerbet sehpası. Akşam sofrası da aynı odada kurulur.
- Dershane: hoca karşında rahlesinin arkasında sana dönük, sen kendi rahlende kitabına eğilmişsin.
- Savaş rüyası: arkadaki saflar sırtın üstüne düzgün basıyor; şehzadenin başının arkasındaki börk kalktı (yerine sarık ve sorguç), yakından geçen askerler ve atlılar silikleşiyor.

## 0.42.1 güncellemesi: oyuncu düzeltmeleri (A partisi)

- Annenin ilk notundaki "altın ok" lafı kalktı; not artık yalnızca Bugün sekmesini gösteriyor. Ayarlardaki rehber açıklaması da "Günlük görevler ve ipuçları" oldu.
- Ayarlar → Yeni oyun → Evet dendiği anda eski kayıt siliniyor; dil ekranında Geri'ye basınca eski oyun geri gelmiyor, başlık ekranına dönülüyor.
- Başlık ekranındaki "Şehzade hikâyesi" düğmesi "Kayıtlar" oldu; kayıt penceresinin başlığı da "Kayıtlar".
- Giriş anlatısı biterken başlık ekranı bir an görünmüyor: oyun, siyah ekran kararırken başlıyor.
- Okçuluk taliminde değerlendirme 50 üzerinden: 45+ Mükemmel, 40+ Çok iyi, 35+ İyi, 20+ Fena değil.
- Zırhlı sipahi düellosunda altın bölge artık rastgele büyümüyor: genişliği kuvvetine (ve kılıcına) göre, cesaretin biraz katkı yapıyor.
- Hoca Sinan Efendi dershanede 07:30–12:00 ve 13:00–15:30 arası; 15:30–18:00 kütüphanede (satranç da bu saatlerde).
- ★ işaretli olaylar (sancak divanı, arzuhal meclisi, büyük olaylar) seçeneklerde altın renkli ve parlayarak duruyor; Bugün sekmesinde de yıldızlı ve ışıltılı listeleniyor.

## 0.42.0 güncellemesi: elçiler, bayramlar ve unvanlar (padişahlık, 5. parti)
- **Yeni pencere "Elçiler ve bayramlar"** (Cihan ekranında sağ panel). Yeni dosya `www/js/elci.js`.
- **Elçi kabulü:** yabancı elçiler birkaç ayda bir kendi istekleriyle gelir. Önce kabul şekli seçilir (büyük tören, olağan kabul ya da haftalarca bekletmek), sonra istek cevaplanır: ahidname (ticaret imtiyazı), barış (savaştaki devlet), ittifak (ortak düşman), Habsburg'un yıllık haracı, uzak diyarlardan Açe ve Babür elçileri. "Bekleyen elçileri divana çağır" ile elçi beklemeden çağrılabilir.
- **Bayramlar:** Ramazan ve Kurban bayramları hicri takvime göre her yıl kayar; pencerede sıradaki iki bayram yazar. Bayram sabahı sadaka, kapıkulu bahşişi ya da sade bayramlaşma seçilir.
- **Sur-i Hümayun:** yedi yaşını geçmiş şehzadeler için sünnet düğünü; sade, on beş gün ya da elli iki gün. Büyük şenlik halkın her kesimini sevindirir ve elçileri etkiler.
- **Unvanlar:** Gazi, Fâtih, Sâhib-kırân, Kanun koyucu, Adil, Hayrat sahibi, Eli açık, Elçilerin padişahı; kötü işlerden de Zalim ve Kalpazan padişah. Kazanılan unvanlar sahneyle duyurulur ve son sözde yazılır.

## 0.41.0 güncellemesi: mevsim, hasat ve fiyatlar (padişahlık, 4. parti)
- **Yeni pencere "Mevsim ve ambar"** (Cihan ekranında sağ panel). Yeni dosya `www/js/mevsim.js`. Üst çubuktaki tarihin yanında artık mevsim de yazar.
- **Mevsimler:** kışın düşman toprağında kışlayan ordu erir ve morali düşer, denizdeki donanma fırtınaya yakalanabilir, Mısır'dan buğday gelmez.
- **Hasat ve devlet ambarı:** her ağustos harman kalkar (bereketli, iyi, orta, kötü ya da felaket). Ambar şehirleri ve orduyu besler; boşalırsa halk ayaklanır, ordunun morali düşer. Ambarı yoksula açmak, fazlayı satmak, Mısır'dan buğday getirmek ve yeni ambarlar yaptırmak mümkün. Kötü harmanda öşrü yarıya indirebilirsin.
- **İklim olayları:** kuraklık, çekirge, sel, sert kış ve bereketli bahar yağmurları; her biri seçimli bir sahne ve harmanı etkiler.
- **Akçe ve fiyatlar:** akçenin ayarı ve 1566'ya göre fiyat endeksi. Amerika gümüşü fiyatları yavaşça yükseltir; tağşiş hızlandırır, tashih yavaşlatır. Narh halkı sevindirir, esnafı kızdırır. Ulufe gideri fiyatlarla birlikte artar. Divandaki ve aylık arzdaki tağşiş kararları da akçenin ayarını düşürür.

## 0.40.0 güncellemesi: ocak ve ulema (padişahlık, 3. parti)
- **Yeni pencere "Ocak ve ulema"** (Cihan ekranında sağ panel). Yeni dosya `www/js/ocak.js`.
- **Yeniçeri Ocağı:** mevcut nefer ve moral. Ulufe üç ayda bir dağıtılır: tam ve vaktinde, bozuk akçeyle (hazine yarısını kazanır, asker fark edebilir) ya da geciktir. Moral ordunun cesaretine ve ocak disiplinine yansır. Tüfek talimi (3 kademe; tüfek teknolojisini de ilerletir) ve evlenme izni.
- **Kazan kaldırma:** moral 25'in altına düşerse ocak ayaklanır. Tam ulufe ve bahşiş, bir paşayı feda etmek, ağaları tek tek kazanmak (siyasi 40) ya da bostancılarla direnmek (şanslı).
- **Ulema:** Şeyhülislam'ın adı, meşrebi (ılımlı, muhafazakâr, saraya yakın) ve yaşı. Ulemayla ilişki medreseler, adil hükümler ve ihsanla yükselir. Şeyhülislam ölünce üç adaydan biri seçilir; istenirse azledilir.
- **Kanunname:** 5 kanun (ihtisab, kahvehane yasağı, ecnebi gümrüğü, azap yazımı, tımarın babadan oğula geçmesi). Her biri fetva ister; fetva ihtimali ilişkiye ve Şeyhülislam'ın meşrebine bağlı. Fetva çıkmazsa vazgeçilir ya da Şeyhülislam azledilir. Kanunlar her ay halk katmanlarına ve devlete kalıcı etki eder.
- **Sultan külliyesi:** İstanbul, Edirne, Bursa ya da Konya'da temel atılır. Cami, medrese, imaret, darüşşifa ve hamam sırayla yapılır; her bölüm bitince parası ödenir. Bitince açılış sahnesi, kalıcı gönül ve son sözde bir satır.

## 0.39.0 güncellemesi: harem ve hanedan (padişahlık, 2. parti)
- **Valide ve Haseki:** annen Nurbanu Valide Sultan olur; evlendiğin kadın Haseki. İkisinin de nüfuzu ve sana gönlü var; ayda bir ziyaret edebilirsin. Valide yaşlanır; vefat edince haremin dizginleri el değiştirir.
- **Haremin huzuru ve masrafı:** Tutumlu, Olağan, Bol ve şatafatlı. Masraf hazineden aylık düşer; huzur saray çevresinin gönlüne yansır. Huzursuz harem entrika doğurur.
- **Entrikalar:** Valide ile Haseki'nin çekişmesi, şehzadenin tasında zehir, Darüssaade ağasının kesesi, Haseki'nin ricası (Safiye ise Venedik), Valide'nin Üsküdar vakfı, sancaktaki iki şehzade arasında fısıltı.
- **Şehzadeler ve sultanlar:** çocuklar doğar, büyür. Yedi yaşında şehzadenin hocasını seçersin (ilim, siyaset ya da kılıç). On beşinde sancağa çıkar: Manisa veliaht demektir (dolu ise Kütahya), Amasya güvenli, Konya zor ama öğretici, ya da sarayda kalır. Sultanlar on dördünde bir paşaya (damat sadık olur, ötekiler kıskanır) ya da Kırım hanının oğluna verilir.
- **Veliaht:** Harem penceresinden veliaht ilan edebilirsin. Veliaht olmayan ve kırgın bir şehzade sancağında ayaklanabilir.
- Saltanatın sonundaki değerlendirme artık adalet lakabını ve senin seçtiğin veliahtı anar.
- Yeni kod ayrı dosyada: `www/js/harem.js`.

## 0.38.0 güncellemesi: Divân-ı Mezâlim ve halkın gönlü (padişahlık, 1. parti)
- **Divân-ı Mezâlim:** padişah olunca iki üç ayda bir halkın şikâyetini bizzat dinlersin. On iki dava türü var: tarla, esnaf vergisi, kan davası, bedesten hırsızlığı, vakıf geliri, sancakbeyi ihbarı, dul kadının mirası, kilise onarımı, eksik ekmek (narh), çarşıda yeniçeri, faiz borcu, kadı şikâyeti. Davacı ve davalının adı, yüzü ve kıyafeti her seferinde değişir.
- **Gizli doğru:** her davada bir taraf haklıdır. "Şahitleri dinle / defteri getirt" seçeneği Gözlem ve Zekâ'na göre gerçeği ortaya çıkarır; başaramazsa gerçek bulanık kalır. Bilerek doğru hüküm adaleti en çok yükseltir, bilerek haksızlık en çok düşürür. Bazı orta yollar Zekâ, Siyaset, Sosyal, Sabır ya da Gözlem ister. Davayı kadıya havale etmek de mümkün (rüşvet artar).
- **Adalet puanı ve lakap:** 80'in üstü "Adil", 20'nin altı "Zalim" lakabı. Zalim padişahın kapısına kalabalık toplanabilir. Adalet her ay nizamı biraz besler ya da aşındırır.
- **Halkın beş katmanı:** reaya, esnaf ve tüccar, ulema, asker, saray çevresi. Her biri kendi derdine (vergi memnuniyeti, cami ve medrese, ocak disiplini, paşaların sadakati, adalet) ve verdiğin hükümlere göre memnun ya da öfkeli olur. Öfkeli reaya isyanı, öfkeli esnaf hazineyi, küskün ulema nizamı, huzursuz asker disiplini, küskün saray suikast tertibini büyütür.
- **Halk ve adalet penceresi:** Cihan haritasında Osmanlı panelinde "Halk ve adalet" düğmesi. Adalet, katmanlar, son sekiz hüküm ve "Divân-ı Mezâlim'i şimdi topla".
- Yeni kod ayrı dosyada: `www/js/adalet.js`.

## 0.37.2 güncellemesi: şehzade sahnenin içinde yürür

- Bahçeyi keşfederken, bahçede yürürken, talimde koşarken ve ok toplarken şehzade artık ekranın önünde değil, sahnenin kendi yolunda, öteki insanlarla aynı boyda ve gölgesiyle yürür; başının üstündeki küçük altın işaret onun sen olduğunu gösterir.
- Mutfakta seçeneğin adı kısaldı: "Aşçılarla sohbet et".

## 0.37.1 güncellemesi: heybe ızgarası ve eşya nadirliği

- **Heybe:** Bugün sekmesindeki heybe artık kare kare bir ızgara. Her eşyanın çizilmiş ikonu var; çerçeve rengi nadirliği gösterir: sıradan, nadir (yeşil), çok nadir (mavi, kervan malları), efsanevi (mor, gizli favoriler).
- Bir eşyaya dokununca adı, nadirliği, açıklaması ve kimin sevip sevmediği çıkar; yiyecek ve şerbetlerde "Kullan" düğmesi var.
- Çarşı kartlarında da nadirlik etiketi görünür. Eksik yedi eşya ikonu çizildi (misk, Venedik aynası, Çin kâsesi, lal yüzük, Hint kumaşı, menzil oku, ipek mendil).

## 0.37.0 güncellemesi: av, görevler, oda haritasının bilinmez diyarları ve görsel düzeltmeler

- **Av:** ahırdan sabah ava çıkılır (Murat Dağı eteği). Dokunarak vurulan tavşan, keklik, ördek, tilki, turna, ceylan ve yaban domuzu; keçiye ve köylüye ok cezalıdır. Et mutfağa, tilki postu akçeye; iki yeni nişan (Avcı, gizli Turna gözlü).
- **Görevler kartı:** sarayın her binasına gir (+40 akçe), kilitli yapılara da gir (+100 akçe, +2 itibar). Biri bir şey isteyince "Görevi üstlen / Üstlenme" seçeneği (Ferhad Ağa'nın ricası, kâtibin defteri).
- **Oda haritası:** artık durağan, düz bir harita; sınırlar keskin. Kenarda beş bilinmez diyar sisle örtülü: sarayda doğru kişiye sorunca ya da doğru kitabı okuyunca sis kalkar, altında 1566'nın devletleri (Songay, Bornu, Hausa, Sind, Sibir…) görünür. Hepsi açılınca Cihannümâ nişanı.
- **Satranç:** rok eklendi; taşlar Osmanlı işi yeniden çizildi (sorguçlu şah, kavuklu vezir, fil biçiminde fil). **Mangala:** taş alınan kuyu parlar, kaç taş alındığı yazılır.
- **Görsel:** derviş konuşurken başını sallar; gardırop artık görsel bir dolap; mektup ulağa elden verilir, ulak ata binip gider; uyku sahnesi gerçek bir yatak odası.
- **Mutfak:** tarifte ilk adımı Hüseyin Usta yapar. **Talim:** ok uçarken yapılan dokunuş kaybolmaz.
- **Kısa düzeltmeler:** bir özellik ya da ilişki yetmeyince altta "Yetmedi" uyarısı (ne kadar gerektiği, seninkinin kaç olduğu). Ok atmada hedef 35 (35 iyi, 40 çok iyi, 45 mükemmel). Ders odasının adı Dershane. Kütüphane 08:00–18:00, cirit 14:00–17:00. Tarif denerken yarım saat sonra sonucu aşçı söyler. Havuz başında oturma kaldırıldı; ulağın şifresinde "çözemezsin" seçeneği kaldırıldı; aşçının zehir sözü kaldırıldı.
- **Sen sahnelerdesin:** akşam sofrasında, annenin dairesinde, dershanede, kütüphanede ve odanda kendi kaftanınla oturursun; bahçeyi keşfederken arkada yürürsün.
- **Savaş rüyası:** kılıçlar düz; senin elinde çatal uçlu Zülfikâr, arkanda Osmanlı sancağını taşıyan sancaktar.
- **Harita:** sınırlar vektör çizgi; her yakınlıkta keskin.
- **2. bölüm ipuçları birbirine bağlandı:** annenin anlattığı mektup → Davud'un gördüğü ulak → seyisin "Bursa'da bile durmayacağım" sözü → kâtibin "emir padişahtan değil Sokollu'dan" bilgisi. Birleştirince sonuç mantıkla çıkar.
- Bütün olayların geliştirici listesi: `OLAYLAR.md`.

## 0.36.0 güncellemesi: kilitli yapılar, ilk günler rehberi, kervan, gardırop

- **Kilitli yapılar:** haritada baştan kilitli siluet olarak duran üç yapı. Koşulu sağlanınca parıltı ve kilit sesiyle açılır.
  - **Hazine Dairesi** (selamlığın arkasında): sancağın defterleri, eski mektuplar, mühürlü sandıklar.
  - **Mahzen** (dış avlunun köşesi): kör bekçiden haber, kaçış tüneli, gizli oda; yakalanma riski var.
  - **Gözlemevi** (odanın üstündeki burç): gece yıldız okuma, günlük takvim hesabı (ay evresi, yeni ay, mübarek gün), 10 sayfalık müneccim defteri ve ay tutulması.
- **İlk günler rehberi:** ilk 5 günde beş küçük görev (saraydan beş yeri gez, aynı gün ders ve talim, hediye ver, bir günde üç farklı iş, bir sır öğren). Akçe ödülleri ve nişanlar; haritada altın ok; her yerin ilk ziyaretinde kısa bilgi. Ayarlardan kapatılabilir.
- **Okçuluk:** 6. seviye **direkteki elma**, 7. seviye **mumun alevi** (vur ya da ıskala, 10 puan). Yeni nişanlar: Elma avcısı, gizli Alev söndüren.
- **Hacı Ömer'in kervanı:** 8. günden itibaren on günde bir avluya gelir, iki gün kalır (10:00–17:00). Çarşıda bulunmayan altı nadir maldan üçünü getirir; kervancılardan yol haberi dinlenir; kervana 25/50/100 akçe ortak olunur, hesabı bir sonraki gelişte.
- **Âlim unvanı:** on kitabın rozetini alınca hoca icazet yazar; profilde "Âlim" yazar.
- **Gardırop:** odada sahip olduğun kaftanları ve sorgucu seç. Güne göre öğüt (divan, bayram, Cuma, talim). İstersen hizmetkâr talime giderken tören kaftanını sade kaftanla değiştirir. Bayramda bayramlıkla anneni ziyaret edersen sevinir.
- **Divanı kafesten izle:** divana girmeden üst kattaki kafesli pencereden seyret. Söz söyleyemezsin ama gözlemin yeterse gizli çıkarları fark edersin.
- Telefonda bildirimlerin dar sütun hâlinde görünmesi düzeltildi; tek kelimelik bazı çevrilmemiş metinler İngilizceye çevrildi.

## 0.35.0 güncellemesi: sancak divanı ve anlık bildirimler

- **Sancak divanı:** Pazartesi ve Perşembe sabahı 08:00–10:00 arası (3. günden itibaren) selamlıkta toplanır. Baban oradaysa o başkanlık eder; yokken kethüda Bayram Ağa toplar ve son söz sana kalır.
- **Beş üye:** kethüda Bayram Ağa, Kadı Abdülkerim Efendi, alaybeyi Turgut Bey, subaşı Mahmud Ağa, kâtip Mehmed Efendi. Her birinin sana karşı gönlü var (−10…10); 5'e çıkan üye bir kez özel yardım eder.
- **12 gündem:** Porsuk köprüsü, Uşak yolunda eşkıya, et narhı, medrese vakfının açığı, ölet söylentisi, şehidin tımarı, Yörük sürüleri, donanma avarızı, Acem tüccarları, çinicilerin odunu, karlı derbentler (yalnız kışın), bedestende hırsızlık.
- **Seçenekler:** bir üyeyi desteklemek, özelliğin yeterse kendi fikrini söylemek, susup dinlemek. Gözlem 15 ile divandan önce **perde arkasından dinleyip** bir üyenin gizli çıkarını öğrenebilir ve divanda **ortaya dökebilirsin** (yakalanma riski var).
- **Sonuç haberi:** kararın sonucu iki gün içinde renkli bildirimle gelir. Kaçırdığın divanın kararı da bildirilir.
- **Anlık bildirimler:** yeşil (iyi), kırmızı (kötü), mavi (haber) kartlar. Kaçırdığın 12 davet olayının ne olduğunu da haber olarak öğrenirsin.
- **Başarımlar:** "Divan ehli" (5 isabetli görüş) ve gizli "Perde arkası".

## 0.34.0 güncellemesi: okçuluk seviyeleri, Okmeydanı müsabakası, kitap rozetleri

- **Okçuluk yeniden:** nişan daha az salınır; her oktan sonra yay gerilirken 2 saniye geniş salınıp durulur. **Basılı tut** = nefesini tutarsın, nişan daralır; 2,5 saniyeden sonra kolun titrer. Bırakınca ok çıkar. Arada beliren **altın halka** +5.
- **Beş seviye:** yakın, uzak, küçük, hareketli hedef ve **atlı okçuluk** (binicilik 20). Bir seviyede 30 puan sonrakini açar; zor hedef daha çok geliştirir.
- **Okmeydanı müsabakası:** her ayın ilk üç günü, 10:00–16:00, giriş 15 akçe. Üç okçuya karşı küçük hedefe beş ok. Birinciye 120 akçe ve itibar +4.
- **Kitap rozetleri:** bitirdiğin kitabı Hoca Sinan Efendi'ye anlat (ders odası ya da kütüphane, günde bir). İki soruyu da bilirsen rozet, 15 akçe, hocanın sevgisi ve kitabın kazancının dörtte biri kadar ek gelişim. Rozetli kitap rafta ★ ile görünür.
- Yeni başarımlar: Atlı kemankeş, Okmeydanı birincisi, Okuyup anlayan.

## 0.33.0 güncellemesi: cephane, hizmetler ve kıyafet şartları

- Çarşı'da **Cephane** sekmesi (eski "Talim"): çelik talim kılıcı (kuvvet 12), Şam çeliği kılıç (kuvvet 18), çatal uçlu Zülfikar kılıcı (kuvvet 25, itibar 20). Kılıç düelloda vurmayı kolaylaştırır ve kılıç talimini artırır (+%10 / +%20 / +%35).
- Kılıç on talimde bir körelir; körelmiş kılıcın etkisi yarıya iner. **Demirci** 10 akçeye bileyler.
- Kemankeşbaşı yayı (kuvvet 20, okçulukta en sabit nişan), abanoz cirit takımı (ciritte yeşil alan genişler), deri yelek (talim yorgunluğu −%10), zincir zırh (kuvvet 16; yorgunluk −%20, düelloda +1 can).
- **Hizmetler:** odana musikişinas (80 akçe; zihin −20, beden −5), hekimbaşı (50 akçe; sağlık +15). İkisi de günde bir kez.
- Pahalı kaftanlar artık sosyal beceri ister (lacivert 12, bordo 15, serâser 18; samur kürk sosyal 20 ve itibar 25). Lüks kıyafetle selamlığa girersen günde bir +1 itibar; talim meydanına girersen etekler çamura bulanır (20 akçe).

## 0.32.0 güncellemesi: saray mutfağı ve hediyelerin gizli tarafı

- **Öğün ye** (mutfak, günde bir): vakte göre tarhana çorbası (beden yorgunluğu −15), şiş kebap (bir sonraki bedensel işte +%10), baklava (3 saat sohbetlerde +%5), gül şerbeti (3 saat okuma ve derste +%10). Ramazan'da gündüz oruçlusun; akşam sofrası iftar olur ve sabrı artırır.
- **Hüseyin Usta'dan tarif öğren**: mercimek çorbası, su böreği, kuzu tandır, baklava, zerde (safran gerekir; Hacı Ömer'de). Malzemenin parasını verirsin, sonra adımları doğru sırayla seçersin; yanlış sıra = malzeme ziyan, yarın yeniden.
- **Bildiğin yemeği pişir**: kap heybene girer; annene, babana, hocaya, Ferhad Ağa'ya, Yusuf Usta'ya hediye edebilirsin. Herkesin sevdiği yemek başka.
- **Gizli favori hediyeler**: herkesin bir "en çok sevdiği" hediyesi var (Şam çeliği hançer, Kâşân gülsuyu, Siyâsetnâme nüshası, deri kemer, kara lale). İlk kez verince etkisi iki kat ve özel bir sahne; sonraki hediyeler de biraz daha sevindirir. İpuçları mutfaktaki dedikodularda.
- **Nefret ve ikinci şans**: babana 20 akçeden ucuz hediye götürürsen "Benim oğlum cimri mi?" diye kırılır. Birini kırdıysan 3 gün içinde sevdiği bir hediye ver: kırgınlığın yarısı geçer.

## 0.31.0 güncellemesi: cirit, yeni yarış ekranı, hava durumu

- **Cirit oyunu** (ahırdan): Pazartesi ve Çarşamba sabahı Porsuk çayırında. Dört tur; her turda önce sen hücum edersin (nişan çizgisi yeşildeyken ciridi at; kırmızı = atı vurursun, ayıp sayılır), sonra sana atılır (halka kesik çizgiye oturunca bas: altın = havada yakala, yeşil = eğil). Talim ciridi → Sancak ciridi → Sancakbeyi'nin büyük ciridi. Deli Hüsrev'i kurtardıysan senin takımında oynar.
- **At yarışı ekranı düzenlendi**: üstte sabit panel — solda büyük sıralama, ortada mesafe çubuğu, sağda hız ve nefes; altta kontrol ipuçları. Uçan yazılar artık panelin hemen altında.
- **Kamçı**: koşu başına 3 hak, her biri 2 saniye ani hız. Birden fazla kamçı atını küstürür.
- **Hava durumu**: her günün havası var (açık, rüzgârlı, yağmurlu, karlı; mevsime göre). Yağmurda ve karda zemin kaygan: atlamak ve eğilmek zorlaşır, ama kazanmak daha çok cesaret kazandırır.
- **Atın kondisyonu**: koşu günü tımar edip yemlediysen at dinç (hız +%2), yemlemediysen hız −%3.

## 0.30.1 güncellemesi: 1566'nın gerçek haritası

- Odadaki "Duvardaki haritaya bak" artık eski dünya haritasını değil, yepyeni bir haritayı açıyor: **Memâlik-i Mahrûse ve Etrâfı, Eylül 1566**.
- Kıyılar gerçek kıyı verisinden (Natural Earth, kamu malı) çizildi; sınırlar 1566 sonbaharına göre elle girildi: Osmanlı'ya bağlı Kırım, Eflak, Boğdan, Erdel ve Dubrovnik taralı; Venedik'in Girit'i, Kıbrıs'ı ve Dalmaçya'sı; Amasya Antlaşması sonrası Safevî sınırı; Moskova'nın aldığı Kazan ve Astarhan; Hafsî Tunus; Habsburg, Lehistan-Litvanya, İspanya ve diğerleri.
- Her memlekete dokununca 1566'daki hükümdarı ve kısa bir not; her şehre dokununca gerçek tarih notu (ne zaman, kim aldı) çıkıyor. Mohaç 1526, Çaldıran 1514, Mercidabık 1516, Preveze 1538, Cerbe 1560 savaş yerleri işaretli.
- Canlı: İstanbul'dan Zigetvar'a 1566 Sefer-i Hümâyûn yolu ve yürüyen askerler, Zigetvar'da kuşatma dumanı, Ege'de Osmanlı donanması, Adriya'da Venedik kadırgası, Hac ve ipek kervanları, Kütahya'da "sen buradasın".
- Gelecekte olacak hiçbir şey yazmıyor (Zigetvar için "haber bekleniyor").
- "Kapat" yok: sağ üstte "← Geri dön". Sürükleyerek gezilir, iki parmakla ya da tekerlekle yakınlaşılır.

## 0.30.0 güncellemesi: Deli Hüsrev'i kurtar, odadaki harita, her kitaba kendi kapağı

- **Ferhad Ağa'nın ricası:** Talim meydanında Ferhad Ağa, Zigetvar'daki dostu Deli Hüsrev için senden rica ediyor: "Pederinize arz etmek lütfunda bulunur musunuz?" Kabul edebilir, reddedebilir ya da düşünmek için vakit isteyebilirsin.
- **Babana arz:** Kabul edersen selamlıkta babana üç yoldan biriyle arz edersin: ikna, siyaset ya da babanın sevgisi. Her yolun şansı görünür. Olmazsa ertesi gün yeniden denersin.
- **Tarih değişir:** Tezkere zamanında giderse Hüsrev Zigetvar'dan sağ çıkar (tarihte orada şehit düşmüştü). Kütahya'ya gelir, kılıcını sana adar ve her gün seninle kılıç talimi yapar. Ferhad Ağa'nın sadakati büyür; taht yolunda sefer ve yeniçeri yolları güçlenir. Geç kalırsan eski hikâye olduğu gibi yaşanır.
- **Odandaki harita:** Saraydaki "Dünya haritası" düğmesi kalktı. Artık odanın duvarında hareketli bir harita asılı: dalgalanan denizler, Zigetvar'da sallanan bayrak, yol çizgisi, gezen bir kadırga. "Duvardaki haritaya bak" ile dünya haritası açılır.
- **Kitap kapakları:** Bütün 15 kitabın ayrı rengi ve ayrı süsü var: taç, kılıç, gül, kubbe, kum saati, anahtar, lale, gemi, terazi, kuş, sema, hurma, usturlap, tuğra, yay. Çarşıda da kitaplıkta da görünür.
- Babanın divan saatinde de selamlıkta huzuruna çıkılabiliyor.

## 0.29.1 güncellemesi: sürprizler sürpriz kalıyor, zorlaşan gelişme, Hacı Ömer'in sandıkları

- **Olaylar önceden söylenmiyor.** Sabah bildirimi ve Bugün sekmesi yalnız önceden bilinen işleri gösteriyor (babanın divanı, arzuhal divanı, misafir müderris). Derviş, hırsız, yangın, ulak gibi sürprizler ancak olduğu anda ortaya çıkıyor. "Beşinci gün büyük haber gelir" gibi ipuçları kaldırıldı.
- **Özellikler basamak basamak zorlaşıyor.** Gelişme eğrisi dikleşti. Her kartta bir sonraki derece, kalan puan ve gelişme hızı (hızlı, yavaşlıyor, zor, çok zor) görünüyor; çubuk, derecenin içindeki ilerlemeyi gösteriyor.
- **Hacı Ömer'in sandıkları.** Avludan açınca çarşıya atmıyor: ahırdaki gibi yalnız kıyafetler görünüyor ve "← Avluya dön" tuşu çıkıyor. Ahır ya da sandık görünümündeyken alttaki Çarşı sekmesine basınca artık tam çarşı açılıyor.

## 0.29.0 güncellemesi: kitaplık, işe yarayan kitaplar, karşılık hediyeler

- **Kütüphanede büyük kitaplık.** "Kitap oku" artık raf açar. Her kitabın sırtında adı yazar. Tıklayınca kitap raftan çekilir, ekrana uçar, kapağı açılır; okurken sayfalar çevrilir.
  - Çarşıdan aldığın kitaplar rafta birikir; bitenlerde ✓, bugün okunanlarda ayraç durur.
- **Kitaplar öğretir.** Her bölüm oyunda işe yarayan bir şey söyler ve günlüğe yazılır. Bitirilen kitap kalıcı bir kazanç verir:
  - Kabusname hediyeleri güçlendirir, Gülistan muhbiri ikna etmeyi kolaylaştırır, Mesnevi okumanın zihin yükünü yarıya indirir, Ahlâk kitabı adil kararları iki kat sayar, Okçuluk risalesi oku ve rüzgârı kolaylaştırır.
  - Şehname, Siyer, Siyasetname, Fuzuli, Bahriye, Hümayunname, Mukaddime, Kanunname ve Tarih taht kavgasında yollara şans ekler; Taht yolu ekranında bitirdiğin kitaplar görünür.
- **Karşılık hediyeler.** Sevdiği hediyeleri verdikçe insanlar da sana hediye verir, her biri kendi huyuna göre:
  - Annen ("kitap sevdiğini biliyorum") Leyla ile Mecnun'u, hocan Mukaddime'yi, Ferhad Ağa ("okçulukla uğraştığını gördüm") okçuluk risalesini verir; bulamayan akçe verir. Bu kitaplar çarşıda satılmaz.
  - Baban uzaktayken, kitap okuduğunu duyunca ulakla Kanunname gönderir.

## 0.28.0 güncellemesi: yeni Kütahya sarayı ve mutfak

- **Saray artık tek bir yapı.** Kütahya sancak sarayı üç bölüm:
  - **İç saray (Harem):** odan, ders odası, kütüphane, annenin dairesi ve hamam tek binada; ortada revaklı iç bahçe ve havuz.
  - **Selamlık:** babanın dairesi ve kubbeli divanhane; iç saraya yan kapıdan geçilir. Altında talim meydanı.
  - **Dış avlu (Birun):** taş döşeli avlu, ahır, yeni mutfak, ana kapı. Şifahane küçüldü ve ana kapının yanına taşındı.
- **Yürüme yolları.** Süreler artık revaktan, Saadet kapısından ve avludan geçen gerçek yoldan hesaplanıyor; haritada da bu yol izleniyor. İç saraydaki odalar birbirine yakın, ahır ve ana kapı uzak.
- **Yeni yer: Mutfak.** Aşçıbaşı Hüseyin Usta ve aşçılar:
  - Dedikodu dinle (sosyal, gözlem, ikna). Üçüncü sohbette Hüseyin Usta İstanbul'daki has mutfakta bir hemşehrisini tanıtır: taht kavgasında zehir yolu kolaylaşır.
  - Yemeklerin sırrını öğren: zerde, keşkek, hoşaf, mutancana, pilav, gül şerbeti, börek.
  - Sıcak pide ve ayran: zihin yorgunluğu azalır.
  - Padişahın yemeği nasıl korunur? Çeşnigirbaşının tatmadığı şerbet de zehir şansını artırır.

## 0.27.0 güncellemesi: yeni taht kavgası, bahşişe tepki, okunur davetler

- **Yeni taht kavgası.** Açılış: "Tüm kardeşlerin boğdurularak öldürüldü. Tek sen hayattasın. Ne yapacaksın?"
  - Yedi yol: 🗡 suikast, ⚗ zehir, 🙏 abine yalvar, 🗣 dedikodu (ulema ya da yeniçeri), 🐎 kaç, ⚔ boğmaya gelenleri kılıçla karşıla, 🕊 ikna (Sokollu ya da annen).
  - Her seçeneğin altında şansı ve bedeli (⚖) yazar. Tahta çıkınca yol boyunca biriken bedeller tek tek uygulanır: paşaların güveni, şan, hazine, huzursuzluk, annenin gönlü.
  - Hiçbir yol tek başına son değildir. Plan açığa çıkarsa bostancılar gelir; savaşabilir, kementçileri ikna edebilir ya da kaçabilirsin. Bağışlanırsan hemen sarayın içine girersin (bekleme yok) ve oradaki yollar kolaylaşır.
  - Yeni dallar: Topkapı'da bir köşk, Anadolu ayaklanması (Yörük atlıları), ölü taklidi (şifahanedeki hekim yardım eder), Safevî Şahı'na sığınma.
  - İlk haftanın izleri işe yarar: Ferhad Ağa'nın yemini, Manisa'daki kulak, Karaca Bey, Kerem, şifahane ziyaretleri, adil şehzade şöhreti.
  - Annene "Murad'ın kanı dökülmeyecek" sözü verip sonra Murad'ı öldürürsen annen sana küser.
  - "Taht yolu" penceresi yeni yolları ve bugünkü şanslarını gösterir.
- **Bahşişe tepki.** Herkes bahşiş almaz:
  - Abdi Efendi her zaman reddeder: "Sen beni ilmini akçeye satan biri mi zannettin?"
  - Kâtip Mehmed Efendi bazen reddeder; ikna ve itibarın yüksekse kabul etmesi kolaylaşır.
  - Reddeden gücenir: akçen geri gelir, hocanın ya da babanın sana saygısı −3, itibar −1.
  - Ertesi gün akçeyle değil, özür dileyip rica ederek gönlünü alabilirsin (ikna 12).
- **Okunur davetler.** "Baban yok, sana soralım" gibi olay davetleri artık bir kart: çağıranın yüzü, büyük bir ilk cümle, renkli konuşmalar, yer ve saat rozetleri, kalan süre.

## 0.26.0 güncellemesi: sekiz yıl geçişi ve ikna yeteneği

- **Sekiz yıl geçişi.** "Yıllar geçsin" dendiğinde 1567'den 1574'e her yıl ekrana gelir:
  - Arkada Kütahya (kale, Ulu Cami, şehzade sarayı) mevsimlerle değişir; şehzade 12 yaşından 20 yaşına büyür, sakalı çıkar.
  - Her yılın tarihî olayı yazılır: Yemen isyanı, Edirne Antlaşması, Astrahan seferi, Kıbrıs, Magosa ve İnebahtı, yeni donanma, Venedik barışı, Tunus'un fethi. Altında Kütahya'dan bir satır vardır.
  - Dokununca bir sonraki yıla geçilir.
  - Sonunda tam tarih gelir: **15 Aralık 1574**.
- **"Bu sekiz yılda…" seçimi.** Kitaplar ve hocalar, kılıç ve talim, at ve av, insanlar arasında ya da her şeyden biraz.
  - Seçilen alan daha çok büyür (ana yetenekler +5,5'e kadar); diğer bütün yetenekler +1,5 büyür. Hiçbir yetenek düşmez.
  - "Her şeyden biraz" bütün yetenekleri +2,5 büyütür. "İnsanlar arasında" itibarı da +3 artırır.
  - Kartlarda yeteneğin şimdiki ve sonraki değeri görünür.
- **"Sen yokken olanlar" sayfası.** Baban, annen, ağabeyin Murad, Sokollu ve Ferhad Ağa'nın sekiz yılı; ilk haftadaki seçimlerine göre Kerem, Karaca Bey, Hızır Bey, Agop Usta, Kâtip Yahya ve Kütahya halkı da anılır.
- **Yeni yetenek: İkna.** Pazarlık, aracılık, kaçamak cevap, mektup, sohbet ve fısıldaşma ikna yeteneğini büyütür. Tahtta "Şeyhülislamı ikna et" seçeneği artık ikna ister.
- Şehzade oyunundan kalan bildirimler harita açılınca temizlenir.

## 0.25.0 güncellemesi: Empeira adı, düzenli seçimler, olay bildirimi

- Oyunun adı **Empeira** oldu (başlık ekranı, sekme ve uygulama adı, Premium ve destekçi yazıları; Türkçe ve İngilizce). Instagram: @empeira.thegame. Klasör ve kod içi adlar (throne) şimdilik aynı.
- **Ahırda "Atlarına ve takımına bak"** artık çarşıya götürmüyor: yalnızca atların ve takımın görünür, "← Ahıra dön" tuşuyla ahıra geri dönersin.
- **Seçimler düzenli**: açıklamalar seçimin içinde; "Ayrıl", "Geri", "Vazgeç" gibi çıkışlar en altta ayrı bir çizginin altında, altın çerçeveli ve belirgin.
- **Günün olayları bildirim olarak gelir**: Bugün ekranındaki "Bugün sarayda" listesi kalktı; sabah bir kez "Bugün sarayda: ★ …" bildirimi çıkar. Olay vakti gelince davet penceresi yine açılır.

- Oyunun adı **Empeira** oldu (başlık ekranı, sekme adı, uygulama adı, Premium ve destekçi yazıları; Türkçe ve İngilizce). Instagram: @empeira.thegame. Klasör ve kod içi adlar (throne) şimdilik aynı.

## 0.24.1 güncellemesi

- Yeni oyundaki devlet seçimi geri geldi: dil → devlet → ad → giriş yazısı.

## 0.24.0 güncellemesi: her kararın bir kazancı ve bir bedeli var

- **Yenilgi sabır öğretir**: satrançta ve mangalada yenilince zekâ biraz düşer (−0,1), sabır artar. Kazanınca zekâ artar. Tebrizli tüccarla oyunda da öyle.
- **Cesaret**: "⚔" ile başlayan her cesur seçim en az +0,3 cesaret verir. Korkakça seçimler (divanda kaçmak, yangında sarayda kalmak, hakarete susmak) cesaret ve itibar götürür.
- **Büyük olaylarda kazanç ×1,5**: babanın divanı, yangın, ulak, Yörük beyi gibi önemli olaylar sıradan işlerden belirgin fazla geliştirir.
- **Yeni olay: Sipahinin sözü** (4. gün sabahı, avlu). Hızır Bey herkesin önünde seninle alay eder. Üstüne yürürsen ya da keskin bir sözle karşılık verirsen cesaret ve itibar kazanırsın; Ferhad Ağa'ya bırakırsan ya da susarsan cesaretin, itibarın ve Ferhad Ağa'nın sana güveni düşer.
- **Rüşvet ve kayıtsızlık bedeli**: Yörük beyinden ve kâtipten rüşvet almak siyaseti ve itibarı düşürür (−3); "Bu benim işim değil", "Babam dönünce bakılır", "Bu kadarı kader" gibi kayıtsız cevaplar itibar götürür.
- **Padişahken kaybedilen savaş şanı düşürür**: kaybedilen meydan savaşı ve batan donanma −4 şan.

## 0.23.0 güncellemesi: şehzadenin adı, kütüphane saati, sade giriş

- **Şehzadenin bir adı var**: oyun "Şehzade Korkud" olarak başlar. Yeni oyunda dönemin dört adından birini seçersin: Korkud, Ahmed, Orhan, Yakub. Ad elle yazılmaz. Tahta çıkınca "Sultan Korkud" olursun. Eski kayıtlar Korkud olarak açılır.
- **Kütüphane 12:00–20:00** arası açık.
- **Girişteki kilitli "Yakında" devletleri kalktı**: tek oyun, Osmanlı. Yeni oyun adımları artık dil → ad → giriş yazısı.

## 0.22.0 güncellemesi: hocanla ve babanla satranç, mangala

- **Hocanla satranç**: Hoca Sinan Efendi öğleden sonra kütüphanedeyken oynanır, günde bir kez. Abdi Efendi'den daha güçlü oynar (iki kez yenince daha da güçlenir). Her oyunu derse çevirir: yenilsen de zekâ ve sabır kazanırsın; yenersen güveni artar. Kütüphanede iki rakip tek "♟ Satranç oyna" seçeneğinde, kiminle oynayacağını sen seçersin.
- **Babanla oyun**: ilk gün ikindide baban bahçede musahipleriyle oturur; "★ Babanla oyna" deyip satranç ya da mangala seçersin. Bir kez olur, çünkü o gece yola çıkacak. Yenersen saygısı ve güveni artar, itibar +1; yenilirsen sevgisi artar; pes edersen saygısı düşer. Günlüğe yazılır.
- Mangala tahtasında artık rakibe göre konuşmalar var; "Pes et" düğmesi tek satır.

## 0.21.0 güncellemesi: duraklatma yerine kendiliğinden duran saat, Premium hız, haftalık harçlık, macunlar, destekçi paketi

- **Duraklatma kalktı.** Konuşurken, bir yere girince, çarşıda ya da bir pencere açıkken saat kendiliğinden durur ("⏸ Saat bekliyor"). Bir iş yaparken ve haritada akar. Uygulamadan çıkınca durur, dönünce devam eder.
- **Premium hız**: saatin yanındaki düğmeyle 1× → 2× → 3× → 5×. Ücretsizde düğme Premium'u tanıtır.
- **Haftalık harçlık**: her cuma 07:00'de 140 akçe (padişah oğluyken 280). Ahır masrafı da haftalık, cuma harçlığından düşer. Başlangıç akçesi 100'e çıktı ki ilk cumaya yetsin.
- **İki pahalı macun**, Hacı Ömer günde birer tane satar: kuvvet macunu beden yorgunluğunu alır; dinçlik macunu gece çalışmak için zihni açar ama ertesi sabah zihin yorgun başlar, üst üste yenirse sağlık bozulur.
- **Destekçi paketi**: bütün kaftanlar, at takımları ve atlar hemen senin (hediye atların ahır masrafı yok, satılamaz). Yalnız destekçilere kurucu kaftanı, kurucu çulu ve odada kurucu sancağı; adın yanında "✦ Kurucu destekçi" mührü; oyun sonunda destekçiler listesi; sıradaki içeriğe oy. Güç ya da akçe vermez.
- **Premium kozmetik**: Premium'da her günlük ihsanla yeni bir kaftan rengi açılır.
- Ayrıntılar: PREMIUM.md.

## 0.20.0 güncellemesi: tahtada satranç, yerine göre sesler, kayıplar ve karakterler

- **Tüccarla satranç artık gerçek tahtada.** Avludaki Tebrizli tüccar Hâce Ferruh'la oynarken tahta açılır; önce izlersen o daha kolay oynar. Kazanırsan ipek mendil ve itibar, berabere ya da pes edersen başka bir son.
- **Her yerin kendi sesi**: avluda taş, ahırda nal, bahçede yaprak, hamamda damla, talimde tok vuruş, şifahanede cam, annenin ve babanın dairesinde kumaş; geri kalanında ceviz tahta. Satranç taşı tahta sesi verir, taş alınca daha tok çıkar.
- **Kısa yazılar, az seçenek**: avlu ve muhafız konuşması kısaldı. Kütüphanedeki beş kitap tek "📖 Kitap oku" seçeneğinde toplandı. Gelişim yazısı sadeleşti.
- **Özellikler ve itibar düşebilir**: rüşvet almak itibar −3 ve siyaset ile cesaret kaybı; muhafıza rüşvet vermek itibar −1; arzuhal meclisinde halkı geri çevirmek itibar −1 ve siyaset kaybı; zalim divan kararları itibar −1. Kayıplar şeritte kırmızı görünür.
- **Karakterler derinleşti**: aile kartında her birinin sözü ve mizacı; seni sevdikçe ya da sana güvendikçe huyları, sevdiği ve korktuğu açılır.

## 0.19.0 güncellemesi: tek oyun ve dünya haritası

- **Ayrı Cihan Hâkimiyeti modu kaldırıldı.** Artık tek oyun var: şehzade Kütahya'da büyür, baban ölünce İstanbul'a ilk varmak için yarışır, padişah olur, Osmanlı'yı çöküşten kurtarır ve yeniden yükseltir. "Doğrudan padişah ol" seçeneği ana ekrandan ve koddaki giriş yolundan çıkarıldı.
- **Dünya haritası**: o mod için yapılan harita, Saray sekmesinde "🗺 Dünya haritası" düğmesiyle açılır. Şimdilik yalnızca bakmak için: kaydır, yakınlaştır, bir şehre dokununca adı ve kimin elinde olduğu görünür. Harita açıkken oyun saati durur. Padişahlık bölümü büyüdükçe geliştirilecek.
- **Saltanata devam**: tahta çıktıysan ana ekranda "Saltanata devam" düğmesi kaldığın yerden açar (önceden bu yol kapalıydı).
- Nişanlarda "Cihan" grubu "Saltanat" oldu.

## 0.18.0 güncellemesi: öğrenme günleri, serbest oyun ve kurgu tarih

- **İlk beş gün öğrenme günleri**: Bugün sekmesinde "Öğrenme günleri · Gün N/5" kartı. Her hedefin altında nasıl yapılacağını söyleyen kısa bir ipucu var.
- **Beşinci günden sonra serbestsin**: büyük haber gelince hedefler "Fırsatlar" olur ve artık zorunlu değildir. "Yıllar geçsin" kartı hemen açılır; istediğin zaman tahta yürüyebilirsin. Fırsatları değerlendirdikçe o gecenin şansı artar.
- Taht yolu penceresi sadeleşti; gizli Cihan Hâkimiyeti yolundan söz etmiyor.
- **Tarih oyun başlayana kadar gerçek, sonrası kurgu**: tahta çıktığın andan sonra tarihî olaylar birkaç ay kayabilir ya da hiç olmayabilir. Savaşlar ilişkilere ve güce, toprak el değiştirmesi gerçek savaşlara bağlı; güçlüysen sana savaş açılma ihtimali düşer. Hükümdarların ve paşaların ölüm tarihleri de kayar. Olmayan bir olay vakayinamede "Tarih başka aktı" diye yazılır.
- Bütün yeni metinler İngilizce de var.

## 0.17.0 güncellemesi: ayarlar, sade metinler, padişahın sarayı ve ömrü

- **Ayarlar yeniden düzenlendi**: bölümler (Ses ve görünüm, Dil · Language, Ödüller, Oyun), açma-kapama anahtarları, yazı boyutu ve dil için seçmeli düğmeler. Premium artık düz bir yazı değil, taçlı mor-altın bir kart.
- **Metinler sadeleşti**: en uzun 59 anlatım metni kısaltıldı (Türkçe ve İngilizce). Şehzadenin yaşı her yerde on altı.
- **Paşaların bağları**: Divan'da her paşanın güven, saygı ve sevgisi ayrı çubuklarla görünür; sadakat bu üçünden beslenir. Makam vermek güveni, zafer ve sert kararlar saygıyı, bahşiş sevgiyi artırır; azil ve katl güveni düşürür.
- **Suikast tertibi**: sadakati düşük paşalar, gevşek ocak ve bozuk nizam bir tertibi büyütür. Sadık bir **has odabaşı** (Cafer Ağa) önceden haber verir: tertipçiyi katlettir, gönlünü al, muhafızı ikiye katla ya da önemseme. Gece baskınında dövüşebilir, gizli geçitten kaçabilir ya da has odabaşına seslenebilirsin; o seni korurken ölebilir. Yaralanmak ya da ölmek de mümkün.
- **Yeniçeri Ocağı kartı**: disiplinin hâli ve iki ayda bir "Talim yaptır".
- **Ordunun terkibi**: ordu panelinde yeniçeri, tımarlı sipahi, topçu ve azap sayıları.
- **Hayat boyu saltanat**: padişah yaşlanır (şehzade 1550 doğumlu), altmışlardan sonra hastalanabilir, zehirlenebilir; ortalama yetmiş civarı ölür. Ölünce saltanatın **son sözü** gelir: nizam, kazanılan ve kaybedilen şehirler, yapılar, varis ve kardeş meselesine göre iyi ya da kötü bir anlatı ve tarihin sana verdiği lakap (Âdil, Gazi, Yapıcı…).
- Bütün yeni metinler İngilizce de var.

## 0.16.0 güncellemesi: İngilizce

- **Oyun artık İngilizce de oynanır.** Şehzade hikâyesinin bütün anlatımı, konuşmalar, olaylar, rüyalar, kitaplar, çarşı, takvim, Karagöz, satranç ve mangala, Cihan Hâkimiyeti metinleri ve ana ekran doğal İngilizceye çevrildi (yaklaşık 4.300 metin).
- Dil seçimi: yeni oyunun ilk adımında ya da Ayarlar'daki "Dil · Language" düğmesiyle. Arayüz dili değişince sayfa kendini yeniler; yeni oyun devlet seçiminden sürer, kayıtlar korunur.
- Türkçeye özgü yerler İngilizceye uyarlandı: büyük-küçük harf, tarih ve ondalık biçimi, süreler (min, h), sıra sayıları (1st, 2nd), sesli anlatımın dili, yarış ve hediye cümlelerinin kelime sırası.
- Ana ekranda gizli kalması gereken Cihan Hâkimiyeti düğmesi artık gerçekten gizli.
- Çeviri düzeni (`tools/i18n`): ekrana yazılan her metin `_t(...)` ile geçer; Türkçe metin anahtardır, İngilizce karşılıklar `en_*.json` dosyalarında durur ve `build.py` bunları `www/js/i18n/en.js` kataloğunda birleştirir. `scan_unwrapped.py` sarılmamış metinleri, `missing.py` çevrilmemiş metinleri listeler.

## 0.15.0 güncellemesi: takvim, şifahane, hayal perdesi, satranç ve mangala

- **Hicrî takvim** (`calendar.js`): oyunun ilk günü 29 Safer 974. Bugün sekmesinde Takvim kartı Hicrî tarihi, bugünün mübarek gününü ve yaklaşanları gösterir. Mevlid, Regaib, Miraç, Berat ve Kadir kandilleri; Üç Aylar; Ramazan; Ramazan ve Kurban bayramları; Aşure; Hicrî yılbaşı. Doğum günü kutlanmadığı için sevgi bayramda gösterilir: annenin ve babanın elini öpmek, bayram harçlığı, hocayla bayramlaşmak, seyise harçlık, kurban eti ve aşure dağıtmak, kandil gecesi dua.
- **Kazanımlar ayrı şeritte**: "Gelişim", "Tekrar" ve durum rozetleri artık anlatımın içinde değil; metnin altında "Kazandıkların" şeridinde görünür.
- **Şifahane**: haritada yeni yer. Raflarda ot kavanozları, sedirler, havan ve buhurdan. Hekim Mahmud Efendi nabzını yoklar ve durumunu söyler; şifa şurubu, otların sırrı, hasta ziyareti.
- **Hayal perdesi** (`karagoz.js`): her akşam 19:30–22:30 arası avluda Karagöz ile Hacivat. Dört oyun sırayla oynanır (Salıncak, Ters Evlenme, Tahmis, Kanlı Nigâr). Arkadan aydınlanan perde, renkli tasvirler, nareke ve def sesi, alkış. Sofradan kalkınca davet gelir.
- **Satranç ve mangala** (`boards.js`): dokunarak oynanır. Oyma ceviz tahtada Abdi Efendi ile satranç (kütüphane, 13:00–17:30); oyma taş tahtada Yusuf Usta ile mangala (bahçe, 10:00–18:00). Rakibin yüzü ve sözleri görünür; oyun sürerken zaman durur. Kazandıkça rakip güçlenir.
- **Karakter sayfası**: yağlı boya resimlerin yerine kişilerin oyundaki görünüşü ve o günkü yüz ifadesi.
- **Yeni animasyonlar**: kapının kemerinden dışarıyı izlemek (kervan, atlı ulak, köylüler, nöbetçiler) ve birinci ağızdan koşu (sallanan kollar, yaklaşan meydan).
- **Animasyon sesleri**: koşu ve yürüyüşte adım, binişte nal, dışarıda kalabalık, okumada sayfa, yazıda kalem, hamamda su, konuşmada mırıltı.

## 0.14.1 güncellemesi: kayıt yerleri ve sadelik

- Üç kayıt yeri (yer, akçe, gün, son oynama), silmeden önce kırmızı uyarı. Kürtçe kaldırıldı. Premium penceresi yeniden tasarlandı. Bildirimler küçük, üstte ve kısa. Konuşmalarda harf yerine konuşan kişi görünür. Annen "Geç oldu yavrum" der; anne dairesinden sofraya oturulur. Kitaplara yazar ve tarih eklendi.

## 0.14.0 güncellemesi: büyük olaylar, taht yolu, tımar

- **Büyük olaylar** (`js/events.js`): ilk yedi güne yayılmış on bir dallanan olay. Babanın sabah divanı, bahçede bilmece soran derviş, babanın yokluğunda arzuhal divanı (su davası, sipahinin iki kat öşrü, tüccarın rüşveti), gece yakalanan Yörük çocuğu, Tebrizli tüccarla satranç, İstanbul'dan şifreli mektup getiren ulak, çarşıda yangın, Yörük beyi Karaca Bey, Bursalı müderrisle münazara, hazine defterindeki açık ve Murad'ın Manisa'dan elçisi. Her seçim yeni seçimler açar; bazı yollar bir özellik (cesaret, zekâ, siyasî bilgi…) ya da akçe ister, kilitliyse nedeni yazar. Kararlar sonraki olayları değiştirir: bağışladığın çocuk Yörük beyinin oğlu çıkar, kızdırdığın sipahi kinini unutmaz.
- Olayın vakti gelince haber gelir ("Git" / "Sonra"); olay o yerde ★ ile seçeneklerde durur, kaçırılırsa ertesi gün bir şansı daha olur. Bugün sekmesindeki **Bugün sarayda** kartı günün olaylarını ve saatlerini gösterir.
- **Her gün:** selamlıkta Bayram Ağa'yla **arzuhal meclisi** (sekiz dava; adil hüküm siyasî bilgi ve "adil şehzade" şöhreti getirir) ve kütüphanede **Abdi Efendi'nin akıl oyunu** (sekiz bilmece; ipucu istenebilir ama kazanç azalır).
- **Taht yolu** (`js/taht.js`): Bugün sekmesinden açılır. Padişah olmanın iki yolu, tahta çıkış gecesinin seçenekleri, her birinin şansı ve şansı artıran on beş etken (her biri için şu anki değer ve nasıl yükseltileceği).
- **Atı tımar etmek artık etkileşimli** (`js/groom.js`): kaşağıyla çamuru kazı, kılın yönünde fırçala (ters fırçalarsan at huysuzlanır), yeledeki düğümleri tara, toynakları temizle. İyi tımar atla bağı güçlendirir; dört yıldız "Ayna gibi" nişanını verir.
- **Dokununca hızlanma artık Premium'da.** Ücretsiz oyuncu dilerse kısa bir reklamla tek bir işi hızlandırabilir.
- **Bilgi ilişkiye bağlı:** kişiler sırlarını hemen vermez. Yakınlık (sevgi ve güven) arttıkça yeni konuşmalar açılır; çok yakın olunca kendi geçmişlerini anlatırlar. Aile sekmesinde her kişinin yakınlığı, anlatmadığı şeyler ve verdiğin hediyeler görünür.
- **Çarşıda yirmi hediye:** her kişinin sevdiği ve sevmediği şeyler var (İznik tabağı, bülbül kafesi, zihgir, tavla, kahve, ebru, Frenk saati, keçe külah, ipek kordon…). Aranı bozmak için bile bile sevmediği bir şeyi verebilirsin; bazı hediyeler unutulmaz bir sahne bırakır.
- **Boş vakit sınırı:** havuz başında oturmak, bahçede gezinmek, pencereden kaleyi seyretmek ve kapıdan dışarıyı izlemek günde en çok iki kez yapılabilir ve her biri bir sebep ister (yorgunluk, saat, kapının açık olması).

## 0.13.0 güncellemesi: derinlik, rüyalar, sadakat

- **Konuşmalar** (`js/talks.js`): annen, hocan ve Ferhad Ağa her sohbette başka bir şey söyler. Oyunun nasıl oynandığını alttan alta, kendi ağızlarıyla ima ederler: yorgunluk, devamlılık, hediyeler, ipuçları, itibar, kitaplar.
- **Akşam sofrası baştan yazıldı:** sorular bölüme göre değişir. Annene gününü sor ya da kendi gününü anlat (yaptıkların konuşulur), sofrayı gözle, sözler ver (ertesi akşam tutup tutmadığın sorulur), annenin hikâyelerini dinle, ikilemlere cevap ver. Haber geldikten sonra artık babanın nereye gittiği sorulmaz.
- **İkinci bölüm daha zor:** ipuçları bedava değil. Annenin güvenini kazan, atınla bağ kur, seyise ya da muhafızlara bahşiş ver, gece nöbetçisiyle konuş, kâtibin kaybolan defterini bul. Üç ipucunu toplayınca odanda birleştirip doğru yeri ve sebebi kendin bulmalısın.
- **Karakter hikâyeleri** (`js/arcs.js`): Ferhad Ağa'nın kardeşi Hüsrev, Hocanın zor soruları ve Ezher'den getirdiği gizli kitap, saraydaki casus, çırak Ali'nin borcu. Günlere yayılır, iki günde bitmez. Ferhad'ın yemini, casusu kendi adamın yapman ve hocanın son sorusuna cevabın tahta çıkışta işe yarar.
- **Devamlılık:** art arda günlerde derse ve talime gidersen kazancın artar; hoca ve Ferhad bunu fark eder.
- **Rüyalar** (`js/dream.js`, `js/dreamart.js`): dokuz rüya (yenilenmiş savaş rüyası, gece atlısı, koca çınar, Manisa, kadırgalar, uçan harfler, kâbus, altın tarla, otağdaki ihtiyar). Bazı geceler rüya görülmez. Sabah annene ya da hocana anlatınca rüyanı yorumlarlar.
- **Günlük ihsan, nişanlar, unvan** (`js/rewards.js`): gerçek takvime göre 7 günlük ihsan zinciri, 7. gün çarşıda satılmayan Sadakat hil'ati, 29 nişan (bazıları gizli), nişan sayısına göre unvan.
- **Premium ve reklam iskeleti** (`js/premium.js`): ücretsizde her oyun günü 3 duraklatma ve dokununca iki kat hızlanma; premium'da sınırsız. Reklamlar yalnızca isteğe bağlı. Ayrıntılar `PREMIUM.md` dosyasında.
- **Cihan:** her ayın sonunda Defterdar'ın arzı (hazine, nizam, ordu, fetih ve kayıplar, halkın memnuniyeti, ilişkiler, hoşnutsuz paşalar ve bir tedbir önerisi). Yeni **Dış ilişkiler** ekranı: müttefikler, savaştakiler, komşular; ticaret antlaşması, casus gönderme ve devletlerin sana karşı niyeti.
- **Düzeltmeler:** kitap hedefindeki "NaN%" yazısı, 3. bölümde Aile sekmesinde babanın yeri ve unvanı (Sultan Selim).
- Saat hızı ayarı artık yalnızca geliştirici kipinde: adresin sonuna `?dev` ekleyin.

## 0.12.0 güncellemesi: çöküşü durdur
Oyunun ana amacı: bir devlet çöküşe girerken onu kurtarabilir misin? Şimdilik Osmanlı (1566) oynanır; öteki devletler kendi çöküş dönemleriyle sırada.

- **Yeni oyun akışı** (`js/intro.js`, `js/lang.js`): önce dil seçimi (arama çubuklu, 30 dil), sonra devlet ve dönem seçimi (Osmanlı açık; Bizans 1449, Batı Roma 455, Ptolemaios Mısırı, Fransa 1774, Abbâsîler 1242, İspanya 1665, Safevî 1694 kilitli), sonra kararmış ekranda kayan giriş yazısı. İlk beş gün sarayı ve mekanikleri tanımak için; beşinci gün ekran birden kararır, çan çalar ve Kanunî'nin ölümü duyurulur.
- **Mektuplar seçtiğin dilde**: mektup yazma animasyonundaki yazı artık seçilen dil ve alfabeyle yazılır (Osmanlıca, Arapça, Farsça, Urduca sağdan sola; diğerleri soldan sağa). Arayüz şimdilik Türkçe.
- **At koşusu** (`js/race.js`): Ahır → At koşusu. Porsuk çayırında üç kademe: Sipahi çocuklarının koşusu, Sancak koşusu, Sancakbeyi'nin büyük koşusu. Sol taraf basılı: kamçı (at hızlanır, nefesi tükenir); sağ taraf: engelde atla. Ödül akçe ve itibar; bir kademeyi kazanınca bir üstü açılır.
- **Atlar ve at takımı** (`js/horse.js`): Kırat, Türkmen atı, Arap atı, Necd küheylanı; her birinin hızı, nefesi, uysallığı ve günlük ahır masrafı var. Yular, eyer, çul, göğüslük ve alınlık atın üstünde görünür ve koşuyu etkiler. İyi atlar binicilik ve itibar ister; yeni başlayan biri en iyi atı birkaç günde alamaz.
- **Çarşı**: yeni ürünler (samur kürk, gül yağı, hat levhası, av doğanı, kahve, nal, bahşiş hizmetleri), Hacı Ömer'e yarı fiyatına satış, harçlıktan düşen ahır masrafı. **İtibar** artık Bugün ekranında; koşular ve hedeflerle artar, tahta çıkış mücadelesinde işe yarar.
- **Bahşiş**: muhbirlerle o gün konuştuktan sonra bahşiş verip biraz daha konuşturabilirsin.
- **Cihan: devlet nizamı ve maliye** (`js/devlet.js`, `js/court.js`): Nizam göstergesi (rüşvet, yeniçeri disiplini, halk memnuniyeti, borç ve enflasyon), sektör sektör vergi oranları ve memnuniyet, muhtesib denetimi, borç, aylık gelir-gider tablosu ve grafikler, imar (cami, medrese, imaret, kervansaray, bedesten, kışla, tersane, tophane, köprü), topçuluk, tüfek, gemi inşası ve bahriye eğitimi, devşirme / tımar / saray politikaları, beklenmedik krizler, izdivaç ve veliaht.
- **Cülus bahşişi**: serbest Osmanlı oyunu tarihteki gibi Belgrad önlerinde bahşiş isteyen yeniçerilerle başlar.
- Yürüyüşler daha yumuşak: dönüşlerde yavaşlama, dizli adım, gövde salınımı.

## 0.10.0 güncellemesi: Cihan Hâkimiyeti
- **Yeni kip: Cihan Hâkimiyeti.** Başlık ekranında "Cihan Hâkimiyeti"ni seç, Eylül 1566 dünyasından bir devlet al: Osmanlı, Safevî, Habsburg, İspanya, Venedik, Fransa, Lehistan-Litvanya, Moskova, Portekiz, İngiltere, Kırım, Fas, Papalık, İsveç, Danimarka. Her birinin 1566'daki hükümdarı, toprakları, orduları, donanmaları, savaşları ve ittifakları gerçeğe göredir.
- **Büyük dünya haritası** (`js/worldmap.js`): Atlas Okyanusu'ndan Horasan'a, İskandinavya'dan Yemen'e portolan üslubunda düz bir harita; 200'e yakın şehir, kaleler, nehirler, dağlar, pusula hatları. Sürükle, kaydır ya da iki parmakla yakınlaştır.
- **Ordular ve donanmalar**: Bir orduya dokun, "Yürüt" de, gideceği şehri göster; yol haritada çizilir. Düşman şehrine giren ordu kuşatma kurar, kale gücüne göre aylar sürer. Kadırgalar limandan limana yelken açar, orduları taşıyıp çıkarma yapar (Kıbrıs, Girit, Rodos gibi adalar ancak böyle alınır). Şehirde asker topla, gemi yap, kaleyi güçlendir.
- **Aylık tur**: "Ay geçir" ile ordular yürür, donanmalar yelken açar; meydan muharebeleri, deniz savaşları ve fetihler kısa animasyonlarla sahnelenir (`js/battle.js`). "▸▸" ile aylar kendiliğinden akar, önemli bir an gelince durur.
- **Diplomasi**: Savaş ilan et, barış teklif et, ittifak öner, elçi ve hediye gönder, yenilen düşmandan haraç iste. Müttefikler yardıma çağrılır; reddedersen ittifak bozulur.
- **Tarih kendi tarihinde gelir** (`js/world.js`): Edirne Antlaşması (1568), Felemenk ve Alpujarras isyanları, Astrahan seferi (1569), Lublin Birliği, Kıbrıs seferi (1570), Kutsal İttifak ve İnebahtı (1571), Moskova'nın yakılması ve Molodi, Saint-Barthélemy, Venedik barışı (1573), Tunus (1574), Kasr-ı Kebir (1578), Safevî seferi, İber Birliği (1580), Büyük Armada (1588), Ferhad Paşa Antlaşması (1590), Uzun Savaş (1593), Eğri ve Haçova (1596), Nantes Fermanı (1598)... Hükümdarlar tarihî tarihlerinde değişir. Olay senin devletini ilgilendiriyorsa kararı sen verirsin: tarihe uyabilir ya da başka bir yol seçebilirsin.
- **Yapay zekâ devletler** asker toplar, donanma kurar, sınırdaki kaleleri güçlendirir, düşman şehirlerini kuşatır, gemiyle çıkarma yapar, yorulunca barış ister.
- **Şehzadeden padişaha**: Şehzade hikâyesinde üçüncü bölümü bitirince Bugün sekmesinde "Yıllar geçsin" kartı çıkar. Yıllar akar, şehzade büyür; 1574 kışında cülus töreniyle tahta çıkar ve Osmanlı'yı Cihan haritasında yönetirsin (bu yol kurgusal bir alternatif tarihtir).
- Cihan kaydı ayrı tutulur (`throne_realm_v1`); şehzade kaydına dokunmaz.

## 0.9.5 güncellemesi: konuşan kişiler canlı
- Sahnelerde konuşurken yağlı boya portre yerine haritadaki gibi sade, canlı bir yarım boy çıkar: nefes alır, göz kırpar, konuşurken ağzı ve eli oynar, yüzü ruh hâline göre değişir (`js/talker.js`).
- Hediye verirken de iki kişi böyle görünür; hediyeyi açınca yüz ifadesi değişir.
- Görkemli yağlı boya portreler yalnızca karakterler sayfasında. Ali (bostancı çırağı, kırmızı külah) ve Hacı Ömer (Bursalı ipek tüccarı, beyaz sarık) portreleri döneme uygun yeniden yapıldı.

## 0.9.4 güncellemesi: haritadaki gibi sade, canlı mekânlar
- Mekân sahneleri (bahçe, talim, avlu kapısı, pencereden kale, ok meydanı, ahır, oda, sofra, ders, kütüphane) artık yağlı boya tablo değil: haritadaki gibi düz renkli, sade çizimler (`js/flat.js`).
- Arka planda hayat hep akar: bahçede gezinip konuşan cariyeler, çalışan bahçıvan, testi taşıyan Ali; talimde kılıç çalışanlar ve koşan asker; kapının ardında kervan, yolcular, dörtnala sipahi; su halkaları, kuşlar, kelebekler.
- Kale tek ve yerinde: geniş bir tepenin düz sırtında, kapısından inen yolla. Gelişigüzel serpiştirilmiş kale yok.
- İnsanlar ince, düz renkli figürler; kimse şişman değil.
- Uyku (yatağa uzanma → kararma → rüyada savaş), mektup yazma ve ulağa verme, at tımarı ve at binişi de aynı sade çizimle.
- Ok atmada her atışın puanı büyükçe anında görünür, oyun bitince toplam ortada çıkar.
- Avluyu izlemek ve kaleyi seyretmek az özellik verir; özellik yükseldikçe artış yavaşlar.
- Herkese yağlı boya portre: Hoca, Ferhad, Kethüda, Abdi, Bali, Ali, Kâtip, Hacı Ömer. Konuşan kişinin portresi sahnede görünür.

## 0.9.3 güncellemesi: "Kadife ve mum ışığı" görünümü

- Yeni görsel tasarım: kadife bordo zemin ve çintemani deseni, gece panelleri, sırma altını çerçeveler, kızıl kehribar ana düğmeler. Yazılar Cormorant Garamond (başlık ve saat) ve Spectral (anlatım, italik).
- 26 yağlı boya üslubunda resim (`www/img/`): oda penceresi (gündüz ve gece), bahçe, sofra, ders odası, kütüphane, talim, binicilik, dinlenme, açılış; aile portreleri ve annenin dokuz yüz ifadesi. Resimler saate göre ışık alır; yüklenemezse eski tuval çizimleri kullanılır.
- Annenin portresi o günkü ruh hâline göre değişir. Aile kartlarında "Sana karşı" sevgi ve güven ◆◆◆◇◇ ile gösterilir.
- Açılış ekranı: açılış tablosu, "Devam et" düğmesinde kaldığın gün ve saat, "Yeni hikâye".
- Animasyonu olmayan her iş artık canlı bir sahneyle geçer: havuz başında su halkaları ve gül yaprakları, konuşmalarda karşılıklı balonlar, yürürken kayan manzara, derste uçuşan harfler, hamamda buhar.
- Hediye verirken animasyon: kutu senden karşındakine süzülür, açılır; sevdiği bir şeyse kalpler saçılır ve yüzü değişir.

## 0.9.2 güncellemesi

- **Okunabilirlik:** Source Sans 3 yazı tipi, paragraflara bölünmüş anlatım, konuşmalar vurgulu, kazanımlar rozet; isteğe bağlı sesli anlatım (Türkçe ses varsa).
- **Kılıç düellosu** (talim meydanı): zırhlı sipahiye karşı ileri geri giden oku altın bölgede durdur. Bölgenin yeri ve boyu her turda değişir. Kalkan talim zırhı bir can ekler.
- **Özellik eğrisi:** özellikler başta hızlı, yükseldikçe yavaş gelişir (`C.TRAIT_CURVE`, 0 = eğri yok, 2 = çok yavaş).
- **Tekrar sınırı:** aynı iş gün içinde 1. sefer tam, 2. sefer yarım, sonrası özellik vermez (`C.REPEAT_GAIN`). Göbek taşı günde bir.
- **Saatler:** hamam 06:00–20:00, kütüphane 12:00–20:00, çarşı 08:00–18:00 (`C.SHOP_FROM/UNTIL`), talim 07:00–18:00.
- **Kitaplar günler sürer:** günde bir oturum; kolay 3, zor 5, çok zor 10 gün.
- **Karakter bilgisi:** kimin neyi sevdiğini aracılardan öğrenirsin (Kethüda Hatun, kütüphaneci Abdi Efendi, sipahi Bali, çırak Ali, kâtip Mehmed Efendi). Bazı bilgiler ancak o kişiyle aran ısınınca gelir. Aile kartlarında "Bildiklerin" (`js/facts.js`).
- **Günlük:** "Önemli / Hepsi" seçimi; mektuplar mühürlü parşömen olarak açılır.
- **Animasyonlu işler** (`js/anim.js`): dışarıyı izlerken atlılar, kervan, kuşlar ve konuşan insanlar; pencerede duman ve kuşlar; at binişi; kitap okuma. Resme dokunmak işi hızlandırır.
- **Atlar:** Türkmen atı (yollar ¼ kısa) ve Arap atı (yollar neredeyse yarı sürede).

## Dosyalar

```
www/
  index.html        iskelet
  style.css         görünüm (bordo, altın, krem)
  manifest.json     uygulama bilgisi (PWA)
  sw.js             çevrimdışı önbellek
  icons/icon.svg
  js/
    config.js       denge sabitleri, karakterler, mekânlar, kitaplar
    util.js         biçimlendirme, takvim (Jülyen)
    state.js        oyun durumu, saat, kayıt/yükleme
    sim.js          zamanın akışı, yürüme, beden, dünya kuralları
    ui.js           ekranlar, harita paneli, modal, bildirimler
    art.js          ortak çizimler: gökyüzü, oda, bahçe, sofra, portre
    art2.js         ders, kütüphane, talim, ahır, hamam, avlu, selamlık
    placeart.js     mekân → resim eşlemesi
    map.js          saray haritası ve dokunma
    scenes.js       sahne iskeleti, bahçe, sofra, mekâna gitme
    places.js       mekân sahneleri
    minigame.js     ok atma
    duel.js         kılıç düellosu
    race.js         at koşusu
    horse.js        atlar, at takımı, itibar, koşu takvimi
    lang.js         diller ve mektup yazıları
    intro.js        yeni oyun akışı ve karanlık duyuru
    world.js        Cihan: devletler, şehirler, tarih
    realm.js        Cihan: simülasyon
    worldmap.js     Cihan: harita çizimi
    battle.js       Cihan: savaş animasyonları
    realmui.js      Cihan: arayüz ve tur akışı
    court.js        Cihan: Divan, paşalar, maliye, nizam, krizler
    courtui.js      Cihan: Divan sahnesi
    devlet.js       Cihan: vergiler, yapılar, teknolojiler
    story.js        bölümler, hedefler, büyük olaylar
    talks.js        annenin, hocanın ve Ferhad Ağa'nın sohbetleri
    arcs.js         karakter hikâyeleri (Ferhad, Hoca, casus, Ali)
    dream.js        rüyalar ve tabirleri
    dreamart.js     rüya resimleri
    rewards.js      günlük ihsan, nişanlar, unvan
    premium.js      premium ve reklam iskeleti
    events.js       büyük olaylar, arzuhal meclisi ve akıl oyunu
    calendar.js     Hicrî takvim, kandiller, bayramlar ve bayramlaşma
    karagoz.js      hayal perdesi: Karagöz ile Hacivat
    boards.js       dokunarak oynanan satranç ve mangala
    taht.js         taht yolu ekranı: tahta çıkışın yolları ve şansları
    groom.js        etkileşimli at tımarı
    letters.js      mektuplaşma
    audio.js        sesler ve ayarlar
    shop.js         akçe, ürünler, heybe, hediyeler, harçlık
    icons.js        çarşı ürünlerinin resimleri
    anim.js         eylem animasyonları (mektup, binicilik, talim)
    life.js         canlı figürler ve yürüyüş
    flat.js         düz çizim sahneleri (ahır, oda, avlu)
    paint.js        tuval yardımcıları
    talker.js       konuşan portreler
    text.js         sahne metinleri
    facts.js        muhbir bilgileri ve dedikodular
    main.js         olaylar, başlık ekranı, oyun döngüsü
```

Denge ayarları `js/config.js` içindedir.

## Tarayıcıda çalıştırma

ES modülleri kullanıldığı için dosya çift tıklanarak değil, bir sunucuyla açılmalıdır:

```
cd throne
python3 -m http.server 8080 --directory www
# http://localhost:8080
```

## Mobil uygulamaya dönüştürme (Capacitor)

```
cd throne
npm install
npx cap add android      # ya da: npx cap add ios (macOS + Xcode gerekir)
npx cap sync
npx cap open android     # Android Studio açılır, oradan derlenir
```

Yatay kilit için `android/app/src/main/AndroidManifest.xml` içinde ana aktiviteye `android:screenOrientation="sensorLandscape"` ekleyin. iOS'ta Xcode'da *Deployment Info* altında yalnızca Landscape Left/Right seçili kalsın.

Yazı tipleri Google Fonts'tan gelir. Uygulama internetsiz açılırsa sistem yazı tiplerine düşer; tamamen çevrimdışı istenirse `.woff2` dosyaları `www/fonts/` altına konup `style.css`'te `@font-face` ile bağlanabilir.

## Deneme kancaları

Tarayıcı konsolunda `THRONE` nesnesi vardır: `THRONE.openScene("bahce")`, `THRONE.choose(0)`, `THRONE.state()` gibi.
