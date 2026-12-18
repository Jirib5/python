# Empeira oyun testi raporu (sürüm 0.46.0)

**Nasıl test edildi:** Oyun gerçek bir tarayıcıda oynandı. Çoğu yatay telefon boyutunda (844×390, dokunmatik), bir kısmı masaüstünde (1280×720).
**Oynanan kısımlar:**

- Gün 1 ve gün 2'nin tamamı: 12 yerin hepsi ve bütün mini oyunlar (ok, kılıç, mangala, satranç, tımar, yemek, koşu/cirit ekranları).
- Akşam sofrası, Karagöz, uyku ve 2. bölümün ipucu avı.
- Arzuhal divanı, çarşı ve sekmeler.
- "Yıllar geçsin" bölümü ve taht gecesinin üç farklı yolu.
- Padişahlıkta 18 ay (Aralık 1574 – Temmuz 1576), istihbarat, ticaret ve korsan ekranları dahil.
- İngilizce mod.

Oyun boyunca konsola hiç JavaScript hatası düşmedi. Toplam 100 bulgu var; aşağıda önem sırasına göre gruplandı.

---

## 1. KRİTİK: oyuncuyu kilitleyen hatalar

1. **Yeni oyunda ekran rehberi kilitliyor (telefon).**
   - "Saraya hoş geldin" kartı 524 px boyunda; 390 px yüksekliğindeki yatay telefonda "Gezdir" ve "Rehberi atla" düğmeleri ekranın dışında kalıyor (y≈482–523).
   - Kart kaydırılamıyor (overflow: visible) ve arkadaki karartma her dokunuşu yutuyor.
   - Oyuncu ilk saniyede sıkışıyor. Yer: `ogretici.js`, `.og-tip.card`.
2. **Padişahlıkta "Ay geçir" butonuna basılamıyor (telefon).**
   - 844×390'da üst çubuk (#rw-top) iki satıra kırılıyor ve "Ay geçir" ikinci satıra iniyor (y≈65–107).
   - Sağ panel (#rw-side) sabit `top: 82px` ile bu butonun üstüne biniyor (`style.css:896`). Panel haritaya dokununca da kapanmıyor.
   - Sonuç: oyuncu ilk aydan ileri gidemiyor.
   - Çözüm: panelin üst boşluğunu #rw-top'un gerçek yüksekliğine bağlamak (`--rwtop`) ya da `@media (max-height:500px)` kuralı eklemek.
3. **Satranç tahtası telefona sığmıyor.**
   - Tahta 498 px, ekran 390 px. Oyuncunun beyaz taşları ekranın altında kalıyor.
   - Her hamlede panel kaydırılmak zorunda; rakibin hamlesi ile kendi taşların aynı anda görünmüyor.
4. **Tımar oyununda "Adımı geç ›" butonu telefonda tıklanamadı.**
   - Masaüstünde Enter tuşu çalışıyor, ama dokunmatik telefonda Enter yok.
   - Bir adımda takılan oyuncunun başka çıkışı kalmıyor.

## 2. Hikâye ve mantık hataları (oyuncunun hemen fark edeceği)

5. **Yaş hatası.** "Yıllar geçsin" ekranı "On iki yaşında bir çocuktun; şimdi yirmi yaşındasın" diyor. Oyuncu 16 yaşında; 8 yıl sonra 24 olmalı. Padişahlık ekranı da doğru olarak "24 yaşında" diyor.
6. **Sadık kardeş yolu yok.**
   - Taht gecesinde "Abine yalvar" seçilip bağışlanınca ya da annenin şefaatiyle "Murad'ın kanı dökülmeyecek" sözü verilince, oyun yine "Beklemek yok. Ya şimdi ya hiç" diyor.
   - Ardından yalnızca ihanet seçenekleri geliyor: zehir, ulemayı kışkırtmak, yeniçeriyi kışkırtmak, kaçmak.
   - 1. gün sofrada babasına "Ağabeyimin yanında" diyen oyuncunun bu kararı hiçbir yerde karşılık bulmuyor.
7. **"Murad yakalandı – isyancı ordu dağıldı" sahnesi yanlış yolda açılıyor.**
   - Yeniçeriler Murad'ı savaşsız bir köşke kapattıktan sonra açılıyor; ortada ordu ya da savaş yoktu.
   - Kırmızıyla öne çıkan seçenek "İdam ettir", "Bağışla" ise "Cesaret 35 gerekir" diye kilitli.
8. **Safiye ile evlilik.**
   - "Padişahın izdivacı" seçeneklerinden biri Safiye. Safiye, köşkte tutulan ağabey Murad'ın hasekisi ve oyunun kendi metninde adı geçen 8 yaşındaki şehzade Mehmed'in annesi.
   - Bu hem tarih hem ahlak açısından sorunlu, ve oyunda hiçbir tepkiyle anılmıyor.
9. **Ferhad Ağa iki yerde birden.** Sekiz yıl özetinde Bosna'ya tayin edildiği söyleniyor; birkaç ekran sonra isyan sahnesinde yanında akıl veriyor.
10. **Hava tutarsız.**
    - Hava yalnızca koşu, cirit ve gece ekranlarında kullanılıyor (`calendar.js weatherOf`).
    - 16 Eylül'de koşu ekranı "Yağmurlu" diyor, aynı saatte bahçe "Öğle güneşi yakıyor".
    - Gece "Yıldızlara bak: yağmur yağıyor" kapalı, oysa 15 dakika önce açık avluda Karagöz oynandı.
11. **Selamlıkta çelişki.** Giriş metni "Selamlık bomboş… divan kurulmuyor" diyor; aynı ekranda "Arzuhal divanına katıl" seçeneği çıkıyor ve sahne "köylülerle dolu" diye başlıyor.
12. **Yusuf Usta'nın tanışması geç geliyor.** Dün mangala oynadığın bahçıvan, ertesi gün "Ben Yusuf, şehzadem" diye kendini ilk kez tanıtıyor. Dün mangala sırasında da "Bahçıvanlar şu an ortada yok" yazıyordu.
13. **Satranç yenilgi metni.**
    - 2 hamlede mat olunca (f4, g4, Vh4#) baba "Yenildin ama iyi direndin" diyor.
    - Metin "son taşı koyup" diye devam ediyor; satranç ve mangala aynı yenilgi metnini paylaşıyor.
14. **"Kese" kullanımı yanlış.** Divanda "Kadına bir kese ver · 10 akçe" yazıyor. Osmanlı'da kese, on binlerce akçelik bir para birimiydi.
15. **Taraf repliği ters.** Divân-ı Mezâlim "Vakıf gelirleri" davasında sanık mütevelli "Hakkımı ancak padişahım verir!", şikâyetçi mahalleli "Ben kanuna uydum" diyor.
16. **Annenin sözü ile seçenekler çelişiyor.** Anne "Murad'ın kanı dökülmeyecek" sözünü alıyor, ama hemen ardından "Bu merhamet uzun sürmez" diyerek kışkırtıyor ve "Zehir" seçeneği sunuluyor.
17. **Saat ilerlemeyen eylemler.**
    - Babanın divanında: "Divan öğleye doğru dağılıyor" deniyor ama saat 08:15'te kalıyor.
    - Arzuhal divanı: 3 dava "15/20/10 dk" diye etiketli, ama toplam yalnızca 20 dakika geçiyor.
18. **Yürüme süresi tutmuyor.** Saray sekmesi "Yürüyerek 3 dk" diyor; varınca saat 9–15 dakika ilerliyor.
19. **Rüya gösterilmiyor.** Gece rüyası sahne olarak gelmiyor, yalnızca toast olarak geçiyor. "Baban saraydan ayrılmış" gibi büyük bir olay da küçük bir bildirimle veriliyor.

## 3. Tarih hataları

20. **Selim dedesini görmedi.** Selim: "Manisa'da senin yaşındayken dedemle oynardım" (`boards.js:301`). Selim 1524'te doğdu, dedesi Yavuz Selim 1520'de öldü. Selim çocukluğunu İstanbul'da geçirdi.
21. **"Hatırlamazsın" sözü.** Annen "Manisa'da doğdun ama hatırlamazsın" diyor. Oyuncu 1550 doğumlu; Selim Manisa'dan 1558'de ayrıldı, yani çocuk 8 yaşına kadar orada yaşamış olur.
22. **"Kafese al".** Kafes usulü 1603 sonrası başladı; 1575 için erken.
23. **Meşaleler Savaşı.** Ocak 1576 olayında Özdemiroğlu Osman Paşa "Meşaleler Savaşı'nı kazanan, Derbent'te dayanan" diye anılıyor. Bunlar 1578–1583 arasında oldu.
24. **Söğüt.** Divan sorusu Söğüt'ü Kütahya'ya bağlıyor; Söğüt Sultanönü sancağındaydı.
25. **Sekiz yıl Kütahya'da.** Selim padişah olunca küçük şehzadeler İstanbul'a götürüldü; şehzadenin 8 yıl babasız Kütahya'da kalması gerekçe istiyor.
26. **Nurbanu'nun "bir oğlumu daha" sözü.** 1574'te boğulan beş şehzade Nurbanu'nun oğulları değildi; "daha" kelimesi yanlış izlenim veriyor.
27. **Satranç kuralları.** Modern satranç (rok, uzun menzilli vezir) oynanıyor; 1566 Osmanlı'sında şatranç oynanırdı.
28. **Okçuluk hedefi.** Hedef günümüz olimpik hedefi; arka planda Avrupa şatosu ve turnuva çadırı var. Osmanlı'da puta ve nişan taşı kullanılırdı.
29. **Derviş.** "Dünya döndükçe" diyor; 1566 dünya görüşünde "felek döndükçe" denirdi.
30. **Gözlemevi.** Kütahya sarayındaki kilitli "Gözlemevi" için erken; ilk büyük Osmanlı rasathanesi 1577'de kuruldu.
31. **Kahve.** Kırım ulağı kahve içiyor; 1566 Kütahya için erken ama mümkün.
32. **Kurban Bayramı 1575.** Oyunda Nisan'da, gerçekte 22 Mart'tı.
33. **Osman Gazi'nin rüyası.** `dream.js` ağacın "göğsünden", Dershane "göbeğinden" çıktığını söylüyor; iki metin birbirini tutmuyor.

**Doğru bulunanlar** (övgüye değer):

- 16 Eylül 1566 Pazartesi; Süleyman'ın ölümünün gizlenmesi; Sokollu'nun menzil emri; Üsküdar yolu.
- Aile yaşları: Selim 42, Murad 20, İsmihan 21, Mehmed 8.
- 22 Aralık 1574 ve öldürülen beş kardeşin adları.
- Edirne Antlaşması 1568; Kazan 1552, Astarhan 1556, Küçüm Han.
- Seydi Ali Reis anlatımı.
- Harita: Venedik doçu Priuli, Hafsî sultanı, Sakız 1566, Kıbrıs 1571, Tunus 1574.
- Selimiye 1575 ve Ramazan Bayramı 1576 tarihleri.

## 4. Denge ve oynanış

34. **Kılıç düellosu neredeyse imkânsız, ok talimi çok kolay.**
    - Düelloda vurma penceresi yaklaşık 75 ms; 3 can kaybetmeden 5 kritik vuruş gerekiyor. Üç denemede 0 kritik aldım.
    - Ok talimi rastgele basışla ilk denemede 38 puan veriyor.
    - Öneri: rakibin canını 3'e indirmek, bölgeyi en az %12 yapmak, savuşturmanın da hasar vermesi.
35. **Sayısal eşikler can sıkıyor.**
    - Annenin güveni 59,02'de kalınca (60 gerekiyordu) ipucu gün boyu kapandı.
    - Divanda sipahiyi çağırmak için Cesaret 11 gerekiyor (bende 10).
    - "Bağışla" için Cesaret 35 gerekiyor.
    - Bu sayılar sahne metninde de söyleniyor ("şu an 56").
36. **Pencereden bakmak bile kilitleniyor.** Günde 2–3 boş eylemden sonra "Bugün yeterince boş durdun" deniyor; kazancın azalması daha iyi olur.
37. **Yenilgi zekâyı düşürüyor (−0,1).** Oysa hocanın metni "yenilgi zekâyı değil sabrı büyütür" diyor.
38. **Babayla oyun hayatta bir kez.** 2 hamlede kaybetsen de bitiyor ve bunun son fırsat olduğu hiç ima edilmiyor.
39. **Sekiz yılın kazancı az.** Sekiz yıllık odak seçimi en çok +5 veriyor; bu, iki günlük oyunun kazancına yakın.
40. **Tarif oyunu çok kolay.** Her adımda seçenek azalıyor, son adımda tek seçenek kalıyor.
41. **Mangala kodu ile yorumu çelişiyor.** `sow()` yorumu "son taşı atan karşının kalanlarını alır" diyor; kod ise kalanları tarafı boşalan kişiye veriyor. Kenar durumda oyuncunun taşları rakibe gidebilir.
42. **Mekân sıkıntıları.**
    - Her yer değişimi telefonda 3 dokunuş istiyor (Ayrıl → Saray → yer → Git).
    - "Dışarıyı izle" gibi eylemler 14 saniye gerçek zaman bekletiyor.

## 5. Gerçekçilik: tekrar eden "para hiyerarşisi" sorunu

Şehzade kendi sarayında sürekli para ödüyor ya da hizmetkârlardan para alıyor:

- Tellağa 5 akçe.
- Kilerden malzeme.
- Seyise 2 akçe.
- Hekime şurup için 20 akçe.
- Kendi atının yulafı için tüccara para.
- Babasının koşusuna 60 akçe giriş ücreti.
- Ferhad Ağa'nın kendi kesesinden şehzadeye 10–20 akçe "ödül" vermesi.

Hepsi ters hiyerarşi hissi veriyor. Ödüller "babandan ihsan", hil'at ya da itibar olarak verilmeli; giderler bahşiş gibi isteğe bağlı olmalı.

Diğerleri:

- Terzi şehzadeye kaftan satmayı "sosyal beceri yetmez" diye reddediyor.
- Şehzade "İtibar 12 · Tanınmıyor".
- Sarayın iç hamamında çarşı ustaları sohbet ediyor.
- Heybede bir gün bekleyen çorba anneye hediye ediliyor.
- 16 yaşındaki şehzade babasının minderinde dava bakıyor.
- Namaz vakti ve ibadet neredeyse yok.
- Saat 06:00'da güneş ışığı var; Kütahya'da güneş o tarihte ~06:50'de doğar.
- Padişahlıkta kervansaray anında bitiyor; donanma kışın devriyeye çıkabiliyor.
- Elçi olayları şablon: İngiltere, Danimarka ve İsveç aynı hediyeleri ve aynı metni getiriyor.

## 6. Arayüz ve görsel

- **Açılış katmanları.** Yeni oyunda üst üste üç katman açılıyor (6 sayfalık rehber, 17 adımlı tur, günlük ihsan); oyuncu yaklaşık 25 ekran geçmeden oynayamıyor.
- **Başlık ekranı.** "Yeni oyun" düğmesi yok.
- **Dil ve devir seçimi.** 30 dil sunuluyor ama yalnızca Türkçe ve İngilizce gerçekten var. Devir seçiminde çok sayıda "Yakında" kartı var.
- **Toast'lar.** Bildirimler sürekli önemli yerleri örtüyor: mangala tahtası, tımar talimatı, kitaplık başlığı, sağ bilgi paneli.
- **Ders ortasında reklam.** Günlük ihsan penceresi ders sahnesinin ortasında "Reklam izle" teklif ediyor. Aynı pencerede "zincirin 1. günü" ile "Zincir: 0 gün" yan yana duruyor.
- **Mağaza.** Kıyafetlerin yarısı Premium ya da kurucu kilitli, üstelik hepsinde yanlışlıkla "Senin" etiketi var.
- **Kırpılan pencereler (390 px).** Bazı pencereler en alta kaymış açılıyor; başlıkları ve "Devam" düğmesi görünmüyor: Kayıtlar, Dil, Devir, sekiz yıl seçimi ve özeti.
- **Ok talimi.** Ekranın yalnızca sol yarısını kullanıyor; tarih "Pazart…" diye kesiliyor.
- **Öfkeli yüzler.** Karakterlerin nötr yüzleri çatık kaşlı ve öfkeli görünüyor (Çırak Ali, padişah, Yusuf Usta); konuşma tonuyla uyuşmuyor.
- **Birimsiz fiyatlar.** İstihbarat ve ticaret fiyatlarında "bin altın" yazmıyor. Kervansaray fiyatının ikiye katlanması açıklanmıyor.
- **Kilitli seçenekte yüzde.** Kilitli seçenekte "şans %37" gösteriliyor.
- **Ufak tutarsızlıklar.**
  - Çıkış butonunun adı yere göre değişiyor ("Saraya çık" / "Ayrıl" / "Bahçeden ayrıl").
  - "Yeni yer: Odan" bildirimi akşam çıkıyor.
  - Cirit penceresi "Kazanan takıma 0 akçe" yazıyor.
  - "Ulaklar gündüz gelir" metni sabah 07:54'te çıkıyor.

## 7. Eski ya da yanlış metinler

- Bahçe bildirimi hâlâ "Havuz başında dinlenebilir" diyor; bu seçenek kaldırılmış.
- Rehber "talim iki saat" diyor; talim işleri 20–30 dakika sürüyor.
- Dershane "aynı ders iki kez az kazandırır" diyor; ders bir kez yapılınca kapanıyor.
- Kütüphane bildirimi "günde bir oturum" diyor, kitaplık "her kitaptan bir bölüm" diyor.
- Ahır bildirimi "sabahları ava" diyor; av öğleden sonra da açık.
- İkindi ışığı 14:36'da anlatılıyor; Eylül ortasında Kütahya'da ikindi ~15:50.
- Gülistan (13. yüzyıl) okuyunca sarayın bugünkü personeli hakkında bilgi "öğreniliyor".
- Kitap kartlarında "ikna 8 yeter" gibi sayılar var.
- Ahırda Kırat'ın hâli çelişiyor: giriş metni Kırat'ı sevinçli anlatıyor, seyis "huysuz hâline bakıp" diyor.

## 8. İngilizce mod

- Ana menüde "1 · save 2 · day 12:55" yazıyor; "Save 1 · Day 2 · 12:55" olmalı.
- "Streak: 1 days" yazıyor; "1 day" olmalı.
- Türkçe oynanırken oluşan görev ve rehber adları kayda metin olarak yazılıyor. İngilizceye geçince toast'larda Türkçe görünüyor ("Kâtibin kayıp tımar defterini bul"). Kayda metin yerine id yazılmalı.
- "Ali the apprentice: talk" doğal değil; "Talk with Ali the apprentice" olmalı.

---

### Öncelik önerisi
1. Kritik telefon kilitleri: rehber kartı, "Ay geçir", satranç tahtası, "Adımı geç".
2. Kolay ama göze batan metin hataları: yaş (12→20), Selim'in dedesi, "hatırlamazsın", Murad yakalandı sahnesi, Safiye, Ferhad, vakıf repliği.
3. Kılıç düellosu dengesi ve sayısal eşiklerin yumuşatılması.
4. "Sadık kardeş" yolu ve para hiyerarşisinin elden geçirilmesi.
5. Havanın sahnelere yansıması ve diğer tarih düzeltmeleri.
