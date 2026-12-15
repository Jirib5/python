# THRONE 0.9

16 Eylül 1566'da, Kütahya'daki şehzade sarayında başlayan 2D hayat ve hanedan simülasyonu. Oyuncu, Şehzade Selim ile Nurbanu'nun 16 yaşındaki küçük oğlu, Murad'ın öz kardeşidir. İlk gece saraya gizli bir ulak gelir, ertesi sabah baba açıklama yapmadan saraydan ayrılmıştır. Telefonda yatay oynanır, bilgisayarda kendi düzeniyle açılır.

## 0.9'da neler var

- Başlık ekranı (Devam et, Yeni oyun, Ayarlar, Hakkında) ve ayarlar: ses, büyük yazı, saat hızı.
- **Saray haritası** (Saray sekmesi): kuşbakışı Kütahya sarayı, on mekân, saate göre ışık, kimin nerede olduğu. Bir yere dokun, bilgi panelini gör, "Git" ile yürü; yürüme süresi mesafeye göre geçer.
- Mekânlar ve sahneleri: odan (mektup, pencere, dinlenme, uyku), annenin dairesi (sohbet; 19:00–19:30 arası sofra), hamam, ders odası (Arapça ve Kur'an, Tarih, Şiir ve hat; cuma ders yok), kütüphane (beş kitap, saatle ilerleme), talim meydanı (ok atma mini oyunu, Ferhad Ağa ile kılıç talimi, koşu), ahır (atın Kırat, bağ), avlu ve kapı, selamlık.
- **Hikâye ve hedefler**: Bölüm 1 "Kütahya'da bir güz", Bölüm 2 "Sessiz saray" (babanın nereye gittiğini dört ipucundan ikisiyle çöz), Bölüm 3 "Yeni padişahın oğlu" (5. günde gelen haber). Hedefler Bugün sekmesinde.
- **Mektuplar**: Murad'a ya da İsmihan'a üç ayrı tonda yaz; cevap 3–5 gün sonra sabah 09:00'da gelir, Günlük sekmesinde okunur.
- Kodla üretilen sesler (tık, çan, ok, sayfa, havuz suyu, kuş sesleri); dosya yok.
- 0.8'deki her şey sürer: akan saat ve duraklatma, zihinsel/bedensel yorgunluk, sağlık, uyku, günde en çok 30 dk gündüz dinlenmesi, otomatik kayıt, bahçe sahnesi, 19:00 aile sofrası. Enerji barı ve "Günü bitir" yoktur.
- Kayıt anahtarı `throne_save_v09`; 0.7/0.8 kayıtları (`throne_save_v07_1566`) ilk açılışta okunur.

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
    story.js        bölümler, hedefler, büyük olaylar
    letters.js      mektuplaşma
    audio.js        sesler ve ayarlar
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
