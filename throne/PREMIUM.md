# THRONE: Premium ve reklam planı

Bu belge, 0.13.0 ile koda eklenen premium ve reklam iskeletini ve mağaza sürümünde nasıl tamamlanacağını anlatır. Web sürümünde gerçek ödeme ve gerçek reklam yoktur; reklamın yerinde 5 saniyelik bir taklit çıkar.

## İlkeler

1. **Oyunun tamamı ücretsiz.** Şehzade hikâyesi, bütün bölümler ve sonlar, Cihan kipi ücretsiz oyuncuya açıktır.
2. **Para güç satın almaz.** Özellik, itibar, ordu, hazine ya da hikâye satılmaz. Tek istisna günlük ihsanın iki katıdır: küçük bir miktardır ve günde bir kez alınır.
3. **Reklam hep isteğe bağlıdır.** Yalnızca oyuncunun kendisinin bastığı ödüllü reklamlar vardır. Zorla gösterilen geçiş reklamı yoktur.
4. **Ücretsiz oyuncu cezalandırılmış hissetmemeli.** Premium'un verdiği her şeyin ücretsizde de bir karşılığı vardır: daha az ama yeterli.
5. **Enerji, bekleme sayacı, sandık yok.** Oyunu oynamak için para ya da reklam gerekmez.

## Ücretsiz ve Premium

| Konu | Ücretsiz | Premium (tek seferlik) |
|---|---|---|
| Hikâye, bölümler, saltanat | Tamamı | Tamamı |
| Zaman | Duraklatma düğmesi yok. Konuşma, sahne, çarşı ya da bir pencere açıkken saat kendiliğinden durur; bir iş yaparken akar. Uygulamadan çıkınca durur, dönünce devam eder. | Aynısı, ayrıca 3× ve 5× hız (2× herkese açık; saatin yanındaki düğme) |
| Kozmetik | Çarşıda akçeyle | Ayrıca her günlük ihsanda yeni bir kaftan rengi (Erguvan, Firuze, Nar çiçeği, Gümüş sırma) |
| Dokununca hızlandırma | Yok: işler olağan süresinde (birkaç saniye) biter. İstenirse kısa bir reklamla o tek iş hızlandırılır. | Resme dokununca iş neredeyse anında biter |
| Günlük ihsan | Her gün bedava; istersen kısa reklamla iki katı | Reklamsız, doğrudan iki katı |
| Reklam | Yalnızca isteğe bağlı ödüllü reklam; günde en çok 8 | Hiç reklam yok |

Not: ücretsiz oyunda bir oyun günü, ×1 hızda yaklaşık 24 gerçek dakikadır; saat yalnızca haritada ve iş yaparken aktığı için gerçekte daha uzun sürer.

## Destekçi paketi (tek seferlik, ayrı ürün)

- Bütün kaftanlar, at takımları ve atlar o oyunda hemen oyuncunun; hepsine hemen binilir. Bu atların ahır masrafı yoktur.
- Yalnız destekçilere: kurucu kaftanı, kurucu çulu, odada kurucu sancağı.
- Adın yanında "✦ Kurucu destekçi" mührü; oyun sonunda destekçiler listesinde ad; sıradaki içeriğe oy (Cirit, Sancak işleri, Kütahya şehri).
- Güç ya da akçe vermez. Hediye gelen eşya satılamaz.
- Kodda: `isSupporter()`, `setSupporter()`, `myVote()`, `castVote()` (js/premium.js), `grantSupporter()` (js/shop.js). Mağaza sürümünde oylar ve destekçi listesi bir sunucudan gelmelidir; bu web sürümünde yalnızca bu cihazdaki destekçi gösterilir.

## Ekonomi

- Harçlık haftalık: her cuma 07:00'de 140 akçe (padişah oğluyken 280). Ahır masrafı da haftalık, aynı anda düşer. Akçe hiçbir zaman gerçek parayla satılmaz.
- Çarşıda iki pahalı macun, günde birer tane: kuvvet macunu (beden yorgunluğu −30) ve dinçlik macunu (zihin yorgunluğu −30; ertesi sabah zihin +15 yorgun başlar, iki gün içinde yeniden yenirse sağlık −8).

## Fiyat önerisi

- **Tek seferlik satın alma**, abonelik değil. Hikâye odaklı, reklamı az bir oyunda abonelik güven kaybettirir.
- Öneri: ABD'de **3,99–4,99 $** bandı. Türkiye için Play Console'un yerel fiyat önerisini kullanın; bugünkü kurla bu aşağı yukarı **149–199 ₺** bandına denk gelir.
- Bu rakamlar doğrulanmadı. Yayından önce Play Console'daki fiyat şablonuna ve aynı türdeki oyunların mağaza fiyatlarına bakarak kesinleştirin.
- İleride (öneri): kilitli devletler ve dönemler (Bizans 1449, Fransa 1774 vb.) ayrı bir hikâye paketi olarak satılabilir. Ücretsiz oyunun mevcut içeriği hiçbir zaman pakete taşınmamalıdır.

## Reklam yerleri

Hepsi ödüllü ve hepsi isteğe bağlıdır.

| Yer | Oyuncu ne alır | Sınır | Kodda |
|---|---|---|---|
| Günlük ihsan | Akçenin ya da hazine altınının iki katı | Günde 1 | `showIhsan()` (js/rewards.js) |
| Animasyonlu bir işte resme dokununca | O iş hemen biter | Günlük reklam sınırı içinde | `hurryOffer()` (js/main.js) |
| İleride: Hacı Ömer'in numunesi | Günde bir küçük ürün (şerbet, helva) | Günde 1 | eklenmedi |

**Geçiş reklamı (interstitial):** önerilmez. Eklenecekse: varsayılan kapalı, ilk 3 gün hiç yok, 30 dakikada en çok 1, yalnızca uyanırken, hikâye anlarında, mini oyunlarda ve savaşta asla.

## Düzenli oynayana ödüller

Bunlar ücretsizdir ve premium'dan bağımsızdır (js/rewards.js):

- **Günlük ihsan:** gerçek takvime göre her gün bir ihsan. 7 günlük döngü: 10, 15, 20 (+gül şerbeti), 25, 30 (+yulaf), 35, 50 akçe. Bir gün ara vermek zinciri koparmaz; iki gün üst üste gelmezsen baştan başlar. Cihan kipinde aylık gelirin %10–50'si kadar altın ve 7. gün şan.
- **Sadakat hil'ati:** zincirin 7. günü ilk kez dolunca verilen mor kaftan. Çarşıda satılmaz; bu cihazdaki her oyunda giyilebilir. Sürekli oynayanı ilk bakışta ayırır.
- **Nişanlar:** 29 nişan (Şehzade, Cihan, Bağlılık); bazıları gizli. Cihaza kaydedilir, yeni oyunda kaybolmaz.
- **Unvan:** nişan sayısına göre "Acemi"den "Âl-i Osman'ın gözbebeği"ne kadar. 3 nişandan sonra sol üstte adının altında görünür.

## Koddaki yerleri

- `js/premium.js`
  - `isPremium()`, `setPremium(v)`: premium bayrağı (şimdilik cihazda; mağazada satın alma doğrulaması buraya bağlanır)
  - `rewardedAd(placement)`: ödüllü reklam; premium'da reklamsız `true` döner
  - `adsLeftToday()`, `AD_DAILY_CAP`: günlük reklam sınırı
  - `speedMult()`, `nextSpeed()`: hız: 1× ve 2× herkese, 3× ve 5× Premium
  - `premiumCos()`, `addPremiumCos(id)`: premium ihsanıyla açılan kaftanlar
  - `hurryRate(spend)`: dokununca hızlanma oranı (yalnızca Premium ya da reklam izlenmiş iş)
- `js/rewards.js`: günlük ihsan, nişanlar, unvan
- `js/main.js`: `hooks.frozen` (saatin kendiliğinden durduğu durumlar), hız düğmesi, Premium ve destekçi penceresi, arka plana geçince otomatik duraklama
- Saat hızı ayarı (×5, ×20) artık yalnızca geliştirici kipinde görünür: adresin sonuna `?dev` ekleyin.

## Mağaza sürümüne geçiş (Capacitor + Google Play)

1. **Ödeme:** Google Play Billing'de tek seferlik, tüketilmeyen bir ürün açın (ör. `premium`). Capacitor için bir satın alma eklentisi (ör. cordova-plugin-purchase ya da RevenueCat) kullanın. Satın alma doğrulanınca `setPremium(true)` çağırın; açılışta "satın alımları geri yükle" yapın. Oyun hiçbir ödeme bilgisi istemez ve saklamaz; ödeme ekranı mağazanındır.
2. **Reklam:** AdMob ödüllü reklam (RewardedAd), ör. `@capacitor-community/admob` eklentisi. `rewardedAd()` içindeki taklidi gerçeğiyle değiştirin: ödül olayı gelince `true`, reklam kapanınca `false` döndürün. Geliştirirken AdMob'un test reklam kimliklerini kullanın.
3. **İzin ve gizlilik:** AB ve İngiltere için Google'ın onay aracı (UMP), Türkiye için KVKK aydınlatma metni, bir gizlilik politikası sayfası ve Play Console'daki "Veri güvenliği" formu.
4. **Hedef kitle:** Play Console'daki hedef yaş ve içerik derecelendirmesi formlarını oyunun içeriğine (tarihî savaş, saray entrikası) göre doldurun ve reklam ayarlarını buna uygun seçin.
5. **Deneme düğmesi:** Premium penceresindeki "Deneme: Premium'u aç" düğmesi yalnızca bu web sürümü içindir; mağaza derlemesinde kaldırılmalı ya da `?dev` arkasına alınmalıdır.

## Ölçülecekler

- 1., 7. ve 30. gün geri dönüş oranı
- İhsan zincirinin ortalama uzunluğu; 7. güne ulaşanların oranı
- Reklam teklif edildiğinde izlenme oranı (yer yer)
- Ücretsiz oyuncunun hız düğmesine basıp Premium penceresine gelme oranı
- Premium'a geçiş oranı ve geçişten önce oynanan gün sayısı

Bu ölçümler için oyuncudan izin alınmalı ve kişisel veri toplanmamalıdır.
