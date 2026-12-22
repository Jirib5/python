# Fikir planı — 100 öneri ve oyundaki karşılıkları

Son güncelleme: 2026-12-19, sürüm 0.97.0'dan başlayarak.

Bu belge, Kerem Kaya'nın getirdiği 100 fikri oyunun bugünkü hâliyle tek tek karşılaştırır. Her fikir için:

- **Oyunda:** VAR (zaten oynanıyor), KISMEN (bir parçası var), YOK.
- **Karar:** EKLE (bu turda yapılacak), BİRLEŞTİR (başka bir fikrin içinde yapılacak), SONRA (iyi ama sırası gelmedi), HAYIR (oyunun yapısına uymuyor).
- **Neden:** kararın gerekçesi; VAR ise hangi dosyada olduğu.

## Ölçüt: hangi fikir bu oyuna uyar?

Empeira'nın padişahlık bölümü aylık akan bir saray oyunudur. Oyuncu haritada şehir şehir rakam yönetmez; ona arzlar gelir, sahnelerde seçim yapar, sonuçlar aylar sonra döner. Bir fikri değerlendirirken dört soru sordum:

1. **Sahneye dönüşür mü?** Seçimli bir sahne ve gecikmeli bir sonuçla anlatılabilen fikirler iyi oturur. Tablolarla, şehir başına sayılarla oynanan fikirler oyunu bir muhasebe ekranına çevirir.
2. **Telefonda oynanır mı?** Oyun 844×390'lık bir telefon ekranında da açılıyor. Beş sütunlu bir pazarlık ekranı orada çalışmaz.
3. **Var olan sistemlere bağlanır mı?** Adalet katmanları, nizam, rüşvet, ambar, ocak, ulema, paşalar, harem hazır. Bunlara dokunan yeni bir sistem hemen anlam kazanır; kendi başına duran bir sistem sırıtır.
4. **Tarihte karşılığı var mı?** 1566–1622 arasında gerçekten yaşanmış bir kurum ya da olayla anlatılabiliyorsa öncelik alır.

## Özet

| Durum | Sayı |
|---|---|
| Oyunda zaten var | 16 |
| Kısmen var | 48 |
| Hiç yok | 36 |

| Karar | Sayı |
|---|---|
| Zaten var, iş yok (—) | 16 |
| EKLE (kendi başına) | 16 |
| BİRLEŞTİR (bir EKLE'nin içinde) | 32 |
| SONRA | 18 |
| HAYIR | 18 |

Kabaca: fikirlerin üçte ikisi oyunda bir biçimde var, ama çoğu yarım. 48 fikir (16 EKLE ve onlara katılan 32 BİRLEŞTİR) dokuz dalgada eklenecek. 18 fikir (şehir şehir fiyat, üretim zinciri, kur, alternatif başlangıç gibi) oyunu ağırlaştırdığı ya da dönemin dışında kaldığı için alınmıyor.

## Uygulama dalgaları

Her dalga bir sürümdür. Sıra, değer ve var olan sistemlere bağlanma kolaylığına göre belirlendi.

| Dalga | Sürüm | İçerik | Kapsadığı fikirler |
|---|---|---|---|
| 1 ✓ | 0.98 | **Eyaletler ve beylerbeyileri**: altı büyük eyalet, her birinin valisi, dört ölçülü karnesi, şikâyet defteri, salyane, müfettiş, padişahın eyalet seyahati, ferman takibi | 1, 3, 5, 6, 7, 52, 55, 70, 87, 92 |
| 2 ✓ | 0.99 | **Saltanat ahdi ve kurumlar**: cülusta üç hedeften ikisini seç; saltanat sonunda beş kurumun hâli; yıllık bilanço | 90, 95, 98, 100 |
| 3 ✓ | 1.00 | **Birleşik krizler ve yönetim üslubu**: eşikleri aşan göstergelerin birbirini büyüttüğü devlet krizleri; sertlik, uzlaşma, imar, sefer üslubuna göre gelen olaylar | 93, 99 |
| 4 ✓ | 1.01 | **Sefer ikmali ve kuşatma usulü**: menzil hattı, zahire, kışlak kararı; kuşatmada yürüyüş, lağım, aman | 31, 32, 33 |
| 5 ✓ | 1.02 | **Donanma bakımı**: gemi gövdesi, kürekçi, kereste ve zift darboğazı, fırtına rotası | 41, 42, 48, 49 |
| 6 ✓ | 1.03 | **Ocak yoklaması ve yeni kanunlar**: esame defteri ve sahte nefer; şehit yetimleri, derbend teşkilatı, ebniye nizamı, gece bekçileri | 9, 37, 40, 65, 66, 69, 77 |
| 7 ✓ | 1.04 | **İlim projeleri**: tercüme odası, Memalik atlası, has bahçede yeni tohum, tıp mecmuası | 50, 71, 73, 74, 76 |
| 8 ✓ | 1.05 | **Şehzade karnesi**: sancaktaki şehzadelerin yıllık işleri, lala, veliaht sınavı | 81, 82, 83, 84 |
| 9 ✓ | 1.06 | **Devlet hafızası ve küçük işler**: söz defteri, Endülüs muhacirleri, ahdname yenilemesi, Galata sarrafları, mezalim içtihadı | 18, 28, 29, 56, 67, 89, 97 |

## 100 fikir tek tek

### 1. Taşra ve eyalet yönetimi

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 1 | Beylerbeyi karnesi | YOK | **EKLE (D1)** | Taşra bugün yalnızca tek bir "nizam" sayısı. Altı eyalet ve valileri, oyunun en büyük boşluğu. Paşalar ve rüşvet sistemine hemen bağlanır. |
| 2 | Beş yıllık tahrir | VAR | — | `saltanat.js` tahrir defteri (10 yılda bir) ve `daire.js` Defterhâne. |
| 3 | Eyalet bütçe payı | YOK | BİRLEŞTİR (D1) | Tarihte karşılığı tam: Mısır ve Bağdat **salyaneli** eyaletlerdi. Eyalet başına "merkeze bağlı" ya da "salyane" seçimi. |
| 4 | Taşra meclisleri | KISMEN | HAYIR | Divan sahneleri ve mezalim aynı işi görüyor; her eyalette ayrı oturum, telefon ekranında yorucu olur. |
| 5 | Fermanın sahadaki izi | YOK | BİRLEŞTİR (D1) | Eyalete giden fermanlar (vergi affı, asker, eşkıya takibi) birkaç ayda uygulanır; valinin bağlılığı gecikme ihtimalini belirler. |
| 6 | Vali görev süresi | YOK | BİRLEŞTİR (D1) | Uzun kalan vali yerleşir: verim artar, özerklik riski büyür. |
| 7 | Kaza şikâyet defteri | KISMEN | BİRLEŞTİR (D1) | Mezalim tek tek dava getiriyor. Eyalet başına biriken şikâyet sayacı ve eşik aşılınca toplu arz. |
| 8 | Göç ve iskân siyaseti | KISMEN | BİRLEŞTİR (D9) | `uzak.js` fethedilen yere iskân; `celali.js` boşalan köyler. Endülüs muhacirleriyle tamamlanır. |
| 9 | Sınır kasabası mukavelesi | YOK | BİRLEŞTİR (D6) | Tarihte **derbend teşkilatı**: geçit köyleri vergi muafiyeti karşılığı yolu korur. Kanunnameye yeni kanun. |
| 10 | Eyalet zahire ambarları | KISMEN | HAYIR | Tek ambar (`mevsim.js`) yeterince işliyor; eyalet başına stok, takip edilemeyecek kadar çok sayı demek. |

### 2. Üretim, ticaret ve hazine

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 11 | Şehir şehir pazar fiyatı | KISMEN | HAYIR | Fiyat endeksi `mevsim.js`'te var. Şehir başına fiyat bir ticaret oyunu ister; bu oyun saray oyunu. |
| 12 | Üretim zincirleri | YOK | HAYIR | Ham madde, usta ve nakliye zinciri büyük bir ekonomi motoru demek; tek başına bir oyun kadar iş. Donanma için küçük bir darboğaz (D5) yeterli. |
| 13 | Lonca beratları | KISMEN | SONRA | `saray2.js` loncalar var. Rekabet boyutu eklenebilir ama acil değil. |
| 14 | Devlet tedarik ihaleleri | VAR | — | `meclis.js` bezirgânbaşı: açık ihale, saray tüccarı, en ucuz teklif. |
| 15 | Mültezim ihale dosyası | KISMEN | SONRA | `meclis.js` mukataa ihaleleri ve `daire.js` iltizam var. Teminat ve süre ayrıntısı sonra. |
| 16 | Tuz ve maden imtiyazı | KISMEN | SONRA | `harp.js` madenler var. İmtiyaz seçeneği küçük bir ek olabilir. |
| 17 | Kur ve yabancı sikke | KISMEN | HAYIR | Akçe ayarı ve tağşiş `daire.js` Darphâne'de. Kur hesabı oyuncuya görünür bir karar getirmez. |
| 18 | Sarraf kredisi | YOK | **EKLE (D9)** | Hazine sıkışınca Galata sarraflarından borç; geri ödenmezse iltizam ve tekel talebi. Tarihe ve oyuna uygun. |
| 19 | İthalat acil alımı | VAR | — | `harp.js` İstanbul'un iaşesi: Mısır'dan gemilerle buğday. |
| 20 | Vakıf portföyü | KISMEN | SONRA | `imar.js` vakıf arsaları, `kizlar.js` Haremeyn vakıfları. Portföy yönetimi ağır. |

### 3. Diplomasi ve dış ilişkiler

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 21 | Ahdnamede madde pazarlığı | KISMEN | HAYIR | Ahdname sahneleri var (`elci.js`, `kaos.js`). Madde madde pazarlık telefon ekranına sığmaz. |
| 22 | Daimî elçilik | KISMEN | SONRA | `meclis.js` giden elçiler ve sefaretname. Osmanlı'da daimî elçilik 1793'te başlar; dönem dışı. |
| 23 | Dragoman seçimi | VAR | — | `harp.js` baş tercüman: Fenerli, mühtedi, Enderunlu. |
| 24 | Esir ve rehine mübadelesi | VAR | — | `saltanat.js` savaş esirleri ve fidye. |
| 25 | Taht iddiacısına himaye | VAR | — | `harp.js` sığınmacı şehzade; `tabi.js` voyvoda adayları. |
| 26 | Çok devletli barış kongresi | KISMEN | HAYIR | `kanun.js` barış şartları var. Karlofça (1699) öncesinde çok taraflı kongre yok; dönem dışı. |
| 27 | Sınır komisyonları | YOK | HAYIR | Haritada sınır belirsizliği modeli yok; eklemek için harita motoru değişir. |
| 28 | Sığınma ve mülteci | KISMEN | **EKLE (D9)** | 1609–1614'te İspanya'dan sürülen **Endülüs muhacirleri** Osmanlı topraklarına geldi. Tarihî ve dönem içi. |
| 29 | İmtiyaz yenileme | YOK | BİRLEŞTİR (D9) | Ahdnameler her padişah değişiminde yenilenirdi. Cülusta ve süresi dolunca yenileme sahnesi. |
| 30 | İttifak taahhüdünün sınanması | VAR | — | `realm.js` callAllies ve answerCall: müttefik çağrısına cevap. |

### 4. Kara ordusu ve sefer

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 31 | Sefer ikmal hattı | YOK | **EKLE (D4)** | Sefer bugün yalnızca yürüyüş. Menzil hattı ve zahire, uzun seferleri gerçekten pahalı kılar. Ambara bağlanır. |
| 32 | Sefer planı ve kışlak | KISMEN | BİRLEŞTİR (D4) | Savaş meclisi düzeni (`harp.js`) var. Kış gelince kışlak ya da dönüş kararı eklenir. |
| 33 | Kuşatma mühendisliği | KISMEN | **EKLE (D4)** | Lağımcı ocağı (`meclis.js`) var ama kuşatmada seçim yok. Yürüyüş, lağım, aman seçimi. |
| 34 | Öncü keşif kolları | KISMEN | HAYIR | Padişahlıkta harita kapalı; düşman sayısı zaten görünmüyor. Akıncı düzeni keşfi karşılıyor. |
| 35 | Ordu terkibi | VAR | — | `padisah.js` UNITS ve `a.mix`: tüfekçi, sipahi, topçu, yardımcı. |
| 36 | Seferlik yerel asker | KISMEN | SONRA | Sekban terhisi (`kaos.js`) var. Sekban toplama ileride. |
| 37 | Maaş defteri ve sahte nefer | YOK | **EKLE (D6)** | Esame satışı 1600'lerin gerçek derdi. Ocağa bağlanır: yoklama, ulufe tasarrufu, ağa öfkesi. |
| 38 | Esirlerin akıbeti | VAR | — | `saltanat.js` esir ve fidye. |
| 39 | Terhis ve dönüş | KISMEN | SONRA | Sekbanların terhisi (`kaos.js`) var. |
| 40 | Gazi ve şehit aileleri | KISMEN | BİRLEŞTİR (D6) | Fetihten sonra tımar dağıtımı (`meclis.js`) var. Şehit yetimleri için kalıcı kanun. |

### 5. Donanma

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 41 | Gemi yıpranması | YOK | **EKLE (D5)** | Donanma bugün yalnızca gemi sayısı. Gövde durumu ve tersanede onarım, yeni gemiyle yarışan bir karar. |
| 42 | Kürekçi ve levent | YOK | BİRLEŞTİR (D5) | Kürekçi bulmak (esir, mahkûm, ücretli) donanmanın gücünü belirler. |
| 43 | Konvoy refakati | KISMEN | HAYIR | `istihbarat.js` devriye ve ticaret yolu güvenliği aynı işi görüyor. |
| 44 | Abluka | YOK | HAYIR | Liman ablukası deniz motorunda yeni bir durum ister; değeri düşük. |
| 45 | Ruhsatlı korsanlık | VAR | — | `istihbarat.js` Cezayir reislerine levent izni. |
| 46 | Deniz muharebesi komutu | YOK | HAYIR | Deniz savaşı otomatik çözülüyor; komut ekranı yeni bir savaş oyunu demek. |
| 47 | Hint Okyanusu seferi | VAR | — | `kanun.js` Hint seferi (Basra ya da Aden'den). |
| 48 | Fırtına öncesi rota | KISMEN | BİRLEŞTİR (D5) | Akdeniz seferi var; çıkışta mevsime göre rota seçimi eklenir. |
| 49 | Tersane tedarik | KISMEN | BİRLEŞTİR (D5) | Kereste ve zift darboğazı sahnesi. |
| 50 | Deniz haritacılığı | KISMEN | BİRLEŞTİR (D7) | Piri Reis'in Kitab-ı Bahriye'si zaten vardı; atlas projesinin içinde. |

### 6. Saray siyaseti ve devlet kurumları

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 51 | Siyasi hizipler | KISMEN | SONRA | Paşalar arası rekabet ve Valide–Haseki çekişmesi var. Hizip sistemi paşa motorunu baştan yazmayı gerektirir. |
| 52 | Görevli kariyer geçmişi | KISMEN | BİRLEŞTİR (D1) | Paşaların kaydı var. Valilerin hangi eyalette ne yaptığı karnede tutulur. |
| 53 | Divan oylaması | KISMEN | HAYIR | Şehzadelik divanında görüş seçme var. Divan-ı Hümayun'da oylama Osmanlı usulü değildi. |
| 54 | Ferman aşamaları | YOK | BİRLEŞTİR (D1) | Eyalet fermanlarının yolda geçen ayları ve uygulanma ihtimali (5 ile birlikte). |
| 55 | Bağımsız teftiş | KISMEN | BİRLEŞTİR (D1) | Kadıları teftiş (`adalet.js`) var. Eyalete müfettiş: valinin gerçek karnesini gösterir. |
| 56 | Hukukî içtihat | YOK | **EKLE (D9)** | Mezalim davalarında aynı türden davaya tutarsız hüküm adaleti düşürür; tutarlılık kadıları güçlendirir. |
| 57 | Çok yıllı bütçe | YOK | SONRA | Değerli ama büyük bir arayüz ister. Önce yıllık bilanço (D2). |
| 58 | Saray protokolü | YOK | HAYIR | Kimin önce konuştuğu küçük bir ayrıntı; sahnede anlatmak zor, etkisi düşük. |
| 59 | Arşiv ve belge güvenliği | YOK | SONRA | Sahte berat olayı küçük bir sahne olarak eklenebilir. |
| 60 | Gizli kararların bedeli | YOK | SONRA | Söz defteriyle (D9) birlikte düşünülebilir. |

### 7. Halk, şehir ve sosyal hizmetler

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 61 | Cemaat temsilcileri | KISMEN | SONRA | `meclis.js` Rum patriği ve hahambaşı seçimi var. |
| 62 | Medrese mezunlarının kariyeri | KISMEN | HAYIR | Kadı tayinleri var; mezun sayısı takibi görünmez bir sayı olur. |
| 63 | Çıraklık ve ustalık | KISMEN | HAYIR | Loncalar var; çıraklık ayrıntısı padişah seviyesinde bir karar değil. |
| 64 | Darüşşifa kapasitesi | KISMEN | SONRA | Darüşşifa yapısı ve salgın (`kanun.js`) var. |
| 65 | Su yolu bakımı | KISMEN | BİRLEŞTİR (D6) | Kırkçeşme yapısı var. Bakımı aksarsa olay. |
| 66 | Afete dayanıklı mahalle | KISMEN | BİRLEŞTİR (D6) | Cibali yangını var. **Ebniye nizamı** kanunu yangın zararını azaltır. |
| 67 | Mülteci yerleştirme | YOK | BİRLEŞTİR (D9) | Endülüs muhacirleri (28) ile aynı sahne. |
| 68 | Hac kervanı güvenliği | VAR | — | `kaos.js` hac kervanı ve `ahval.js` Surre alayı. |
| 69 | Gece bekçileri | KISMEN | BİRLEŞTİR (D6) | İstanbul paneli (`uzak.js`) var. Asesbaşı ve bekçi kanunu. |
| 70 | Toplu dilekçe | KISMEN | BİRLEŞTİR (D1) | Eyalet şikâyetleri eşiği aşınca toplu arz olarak gelir. |

### 8. Bilim, sanat ve kültürel nüfuz

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 71 | Tercüme odası | YOK | **EKLE (D7)** | Uzun soluklu ilim projesi; ulema ile tartışma riski. |
| 72 | Matbaa denemesi | VAR | — | `meclis.js` basma kitap fermanı. |
| 73 | İmparatorluk atlası | YOK | BİRLEŞTİR (D7) | İlim projesi: haritacılar eyaletlere gider, sefer ve tahrir kolaylaşır. |
| 74 | Tohum deneme bahçesi | YOK | BİRLEŞTİR (D7) | 1500'lerde Anadolu'ya mısır ve tütün girdi; has bahçede deneme, birkaç hasat sonra sonuç. |
| 75 | Rasathane araştırması | VAR | — | `daire.js` Rasathâne: zîc, gözlem saati, fetva riski. |
| 76 | Tıp mecmuası | YOK | BİRLEŞTİR (D7) | İlim projesi; salgında zararı azaltır. |
| 77 | Depreme dayanıklı mimari | YOK | BİRLEŞTİR (D6) | Ebniye nizamı kanununun içinde. |
| 78 | Nakkaşhane himayesi | VAR | — | `daire.js` Nakkaşhâne ve `saray2.js` portre, şair himayesi. |
| 79 | Vakayiname kaynakları | KISMEN | SONRA | Şehnameci sahnesi olarak eklenebilir. |
| 80 | Gezici âlimler | YOK | HAYIR | Etkisi belirsiz; ilim projeleri aynı ihtiyacı karşılıyor. |

### 9. Hanedan ve meşruiyet

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 81 | Şehzadenin sancak yönetimi | KISMEN | **EKLE (D8)** | Şehzadeler sancağa çıkıyor ama orada ne yaptıkları görünmüyor. Oyunun kalbi hanedan; yıllık sancak karnesi çok uygun. |
| 82 | Hocayla uzun mentorluk | KISMEN | BİRLEŞTİR (D8) | Hoca seçimi (`harem.js`) var. Lala gönderme ve öğütle birleşir. |
| 83 | Veliaht sınavı | YOK | BİRLEŞTİR (D8) | Sancaktaki şehzadeye zor bir iş verilir; sonucu karnesine yazılır. |
| 84 | Şehzade haneleri | YOK | BİRLEŞTİR (D8) | Lala ve sancak beylerinin destek ağı karnede "taraftar" olarak. |
| 85 | Naiplik | KISMEN | SONRA | Seferde kaymakam (`padisah.js`) var. Hasta padişah için naiplik sonra. |
| 86 | Sultanların himayesi | KISMEN | SONRA | Valide, Haseki ve kızlar nüfuz kullanıyor; vakıf ve mektup rolü sonra. |
| 87 | Padişahın eyalet seyahati | YOK | BİRLEŞTİR (D1) | Edirne, Bursa seyahatleri: valilerin gerçek karnesi görünür; saraydan uzak kalmanın bedeli fesat. |
| 88 | Veraset usulü | VAR | — | `saray2.js` sancak ya da Kafes. |
| 89 | Hanedan mektupları | KISMEN | BİRLEŞTİR (D9) | Şehzade mektupları (`saltanat.js`) var. Söz defteriyle geçmiş kararlar geri döner. |
| 90 | Aile vakayinamesi | KISMEN | BİRLEŞTİR (D2) | Saltanat sonu metni var; kurumların hâliyle zenginleşir. |

### 10. Uzun hikâye ve tekrar oynanabilirlik

| # | Fikir | Oyunda | Karar | Neden |
|---|---|---|---|---|
| 91 | Paşaların çok aşamalı hikâyesi | KISMEN | SONRA | Şehzadelikte `arcs.js` var. Paşalara uyarlamak büyük bir yazı işi. |
| 92 | Haber kaynağının güvenilirliği | YOK | BİRLEŞTİR (D1) | Valinin kendi raporu ile müfettişin raporu farklı çıkar. |
| 93 | Birleşik kriz zincirleri | YOK | **EKLE (D3)** | Göstergeler zaten var; eşikler birlikte aşılınca özgün krizler. Ucuz ve çok etkili. |
| 94 | Tarihî dallanma | KISMEN | SONRA | `kaos.js` sonuçları aylar sonra dönüyor. Dallanma haritası büyük bir yazı işi. |
| 95 | Yıllık bilanço | KISMEN | **EKLE (D2)** | `seyir.js` grafikleri var; her ocak ayında "geçen yıl ne değişti, neden" raporu. |
| 96 | Alternatif başlangıçlar | YOK | HAYIR | Oyun 1566'da şehzadelikle başlar; başka yıldan başlamak bütün olay ve karakter zincirini baştan kurmayı gerektirir. |
| 97 | Devlet hafızası | YOK | **EKLE (D9)** | Verilen sözler ve bozulan anlaşmalar bir defterde; yıllar sonra karakterler hatırlar. |
| 98 | Kurumlarla biten saltanat | KISMEN | **EKLE (D2)** | Adalet, hazine, taşra, ocak ve veraset kurumlarının hâli saltanat sonunda. |
| 99 | Üsluba göre olay havuzu | YOK | **EKLE (D3)** | Sertlik, uzlaşma, imar ve sefer sayaçları; baskın üsluba göre farklı olaylar. |
| 100 | Saltanat hedefleri | KISMEN | **EKLE (D2)** | Yıllık vazifeler (`vazife.js`) var. Cülusta üç büyük hedeften birini feda etme seçimi yeni. |

## Dalga ayrıntıları

### Dalga 1 — Eyaletler ve beylerbeyileri (`eyalet.js`, `G.court.ey`)

- **Eyaletler:** Rumeli, Anadolu, Mısır, Bağdat, Budin, Şam. Her biri bir ya da birkaç vilayeti (PROV) kapsar; eyalet elden çıkarsa listeden düşer.
- **Vali:** ad, hüner (1–10), dürüstlük (0–100), bağlılık (0–100), görev başladığı ay.
- **Karne (gerçek):** düzen, gelir, şikâyet, bağlılık. Her ay valinin hüneri, dürüstlüğü, görev süresi, devletin nizamı ve celali gücüyle değişir.
- **Rapor (görünen):** valinin kendi raporu gerçeği güzelleştirir (dürüstlük düşükse çok). Müfettiş giderse ya da padişah seyahate çıkarsa gerçek karne açılır ve bir süre görünür kalır.
- **Şikâyet defteri:** her ay şikâyet birikir; 10'u geçince "toplu arzuhal" sahnesi gelir.
- **Görev süresi:** 4 yıldan sonra vali yerleşir: verim biraz artar, bağlılık yavaşça düşer; 7 yılı geçince özerklik sahnesi (irsaliye kesme).
- **Salyane:** eyalet salyaneli olursa gelirin bir kısmı eyalette kalır; hazineye az gelir, bağlılık ve düzen artar.
- **Fermanlar:** her eyalete üç ferman türü (vergi affı, eşkıya takibi, asker toplama). Ferman 1–3 ayda ulaşır; bağlılığa göre uygulanır ya da sürüncemede kalır. Sonuç arz olarak gelir.
- **Kararlar:** hil'at gönder (ödül), azlet (yerine paşalardan ya da Enderun'dan aday), müfettiş gönder, seyahate çık (Edirne, Bursa).
- **Gelir etkisi:** eyaletlerin ortalama gelir karnesi `courtIncMul`'e küçük bir çarpan olarak bağlanır.
- **Arayüz:** pano bileşenleriyle "Eyaletler" penceresi; her eyalet bir kart (dört halka), dokununca vali ayrıntısı ve düğmeler.

### Dalga 2 — Saltanat ahdi, kurumlar, yıllık bilanço

- **Saltanat ahdi:** cülusta durumdan üç hedef türetilir (ör. "Hazineyi 2 katına çıkar", "Bir kale fethet", "Adaleti 70'e taşı", "Celali gücünü sıfırla"). Oyuncu birini bırakır, ikisini ahdeder. Saltanat sonunda tutulan ahitler şan ve son metinde yer alır.
- **Kurumlar:** adalet (adl puanı), hazine (altın ve borç), taşra (eyalet karneleri), ocak (disiplin ve ulufe), veraset (şehzade sayısı ve veliaht). Her biri "ayakta / sarsıldı / çöktü"; saltanat sonu metnine bir paragraf.
- **Yıllık bilanço:** her ocak ayı, geçen yılla bu yılı karşılaştıran kısa bir pencere: hazine, nizam, adalet, huzursuzluk, toprak, ordu; en çok değişen üç kalem ve olası sebepleri.

### Dalga 3–9

Yukarıdaki tabloda özetlendi; her dalgaya başlarken bu bölüme ayrıntı eklenecek.
