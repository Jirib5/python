# THRONE 0.8

16 Eylül 1566'da, Kütahya'daki şehzade sarayında başlayan 2D hayat ve hanedan simülasyonu. Oyuncu, Şehzade Selim ile Nurbanu'nun 16 yaşındaki küçük oğlu, Murad'ın öz kardeşidir; adı henüz seçilmedi. İlk gece saraya gizli bir ulak gelir, ertesi sabah baba açıklama yapmadan saraydan ayrılmıştır. Telefonda yatay oynanır, bilgisayarda kendi düzeniyle açılır.

## Oyunda neler var

- Akan saat (×1 hızda bir oyun dakikası bir saniye). Menülerde de akar; üstteki düğmeyle ya da boşluk tuşuyla durur.
- Zihinsel ve bedensel yorgunluk, sağlık, uykusuzluk. Sayı ya da enerji barı yerine kelimeyle gösterilir.
- Gündüz dinlenmesi günde en fazla 30 dakikadır. Gece uykusu 20:00'den sonradır, istenirse erken kalkılır.
- Otomatik kayıt: her 30 oyun dakikasında bir ve sayfadan çıkarken `localStorage`'a kaydedilir.
- Beş sekme: Bugün, Faaliyetler, Aile, Günlük, Özellikler.
- Saray bahçesi sahnesi (güz): bahçıvan Yusuf Usta, nar ağaçları, turnalar, duyulan bilgiler (Zigetvar, Sokollu Paşa).
- 19:00 aile sofrası: annen Nurbanu ve baban Selim; baban gittikten sonra yalnız annen. Üç aşamalı konuşma, ilişkiler ve hatıralar.
- Kayıt anahtarı 0.7'nin 1566 sürümüyle aynıdır (`throne_save_v07_1566`); oradaki kayıtlar kaldığı yerden açılır.
- Saate göre değişen gökyüzü ve ışıkla çizilmiş sahneler: oda penceresinden Kütahya kalesi, bahçe, sofra.
- "Günü bitir" düğmesi yoktur. Gün, saat akarak biter.

## Dosyalar

```
www/
  index.html        iskelet
  style.css         görünüm (bordo, altın, krem)
  manifest.json     uygulama bilgisi (PWA)
  sw.js             çevrimdışı önbellek
  icons/icon.svg
  js/
    config.js       denge sabitleri, karakterler, özellikler
    util.js         biçimlendirme, takvim (Jülyen)
    state.js        oyun durumu, saat, kayıt/yükleme
    sim.js          zamanın akışı, beden, dünya kuralları
    ui.js           ekranlar, modal, bildirimler
    art.js          tuval çizimleri
    scenes.js       bahçe ve akşam sofrası
    main.js         olaylar ve oyun döngüsü
```

Denge ayarları yalnızca `js/config.js` içindedir.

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
