# handoff.md — Oturum devir notu

Bu dosyayı her oturumun sonunda güncelle. Yeni bir oturum (ya da depoda çalışan öbür Claude) işe buradan başlar.
Son güncelleme: 2026-12-22, sürüm 1.63.0 (funny-archimedes dalı; lucid-dirac 1.62.0 alındı).

## 01 Hedef

Empeira'yı (Kütahya 1566, şehzade hayatı ve hanedan simülasyonu) iki ayrı Claude oturumu birlikte geliştiriyor:

- Depo sahibi Jirib5'in oturumu `claude/funny-archimedes-x110pj` dalında çalışıyor (main'e açık PR #1).
- İkinci oturum `claude/lucid-dirac-2gqgjf` dalında çalışıyor ve öbür dalın değişikliklerini düzenli olarak kendi dalına alıyor.

Bu oturumun hedefi: PR #1'i şişiren gereksiz ve iptal edilmiş şeyleri temizlemek. Yeni özellik geliştirme şimdilik yok.

## 02 Son durum

- 1.63.0 (funny-archimedes): sarayview.js uyarıları en son, koyu levha olarak çizilir (`uyari` listesi, `yerBul` kaydırma listesi alır). kasaba.js `arkada(p)`: büyük caminin arkasındaki arsaların iskelesi ve önizlemesi durağan katmandadır. dokun.js sırlarında 1574'ten sonraki bilgi yazılmaz.
- 1.62.0 (lucid-dirac): 1.62.0: `dokun.js` (O tablosu: oda → [x, y, yarıçap, ses, çizim, sır, sözler]). `daireCiz(..., g)` çizerken `dokBas/dokKisi/dokCiz` ile kişilerin yerini kaydeder. Tek ortak durum `S` var: aynı anda iki farklı oda çizilirse dokunuşlar sıfırlanır, bu yüzden `odaOn()` iken yan panel çizilmez. Bulunan sırlar `g.court.srr`.
- 1.61.0 (lucid-dirac): Öngörü tahmin.js'de: `tahmin(g, c)` seçeneğin `fx`'ini structuredClone üstünde üç kez çalıştırır, hep aynı yöne giden etkileri döndürür, sonra `onar` ile asıl kaydı denetler. `fx` devleti parametre olarak almalı (`g => ...`); almazsa öngörü çıkmaz. Kart çizimi courtui.js `renderPanel`/`onGoru`, simge seçimi simge.js `kararSimge`.
- 1.60.0 (lucid-dirac): Harp planı meydan.js'de. `meydanKur` düşmanı planına göre dizer (`M.plan`, birlik yolu `u.wp`), oyuncunun birlikleri `M.el`'de bekler; `plana()` dizme ekranı, `basla()` savaş, `ihtiyat()` üçüncü tur takviyesi. Paralı asker `PARA`, masraf sonuçta `r.para` ile realmui'de hazineden düşer. Seviyeler `meydanBilgi`'de. Karada W=10, denizde 8.
- 1.59.0 (lucid-dirac): `kasaba.js` (izometrik şehir çizimi: `sehir` durağan katman, `sehirCanli` canlı katman, `yapi`, `maket`, `duzResmi`), `imarsayfa.js` (İmar sekmesi; işler `im-sec/im-yap/im-mimar`). Kurallar `imar.js`: `DUZ` (ev, saray, malz, yol; kayıt `court.im.duz`), arsa boyu `sz` 1–3, `BUYUK`/`MALZ` şartları, `plotModal` artık yan panel. `rng` eksi değer verebilir: yeni kullanımda `Math.abs` al.
- 1.58.0 (lucid-dirac): `huzur.js` (babanın huzuru; sohbetler `gece.js` TALKS'tan `hooks.babaSohbet` ile gelir, sonucu `places.js` işler), `pisir.js` (ocak başı; `ADIM` tarif adımlarını harekete bağlar, `TUR` her hareketin kur/in/git/kalk/tik/ciz/el parçaları), `ezgi.js` (sahne müziği). `ocak.js` ayrı bir dosyadır (ulufe, ulema); karıştırma.
- 1.58.0 (funny-archimedes): deneme turu düzeltmeleri. `film.js` `zulfikarCiz`, `books.js` "tac" süsü artık kavuk, `kusat.js` kadraj, `zehir.js` yazı yeri, `worldmap.js` Safevi güneşi, geniş ekran kutuları (`style.css`), `missing.py` iki harfli metinleri de sayar.
- 1.57.0 (lucid-dirac): `kitapci.js` (`kitapAc`: tuvalde açılan kitap), `simge.js` (`simge(metin, kisi)`: düğme simgesi/yüzü), `#sc-cik` tek çıkış düğmesi. `realmui.js` içinde `FLOW` yalnızca testler için duruyor; hız ve durdurma kaldırıldı.
- 1.56.0 (lucid-dirac): - `kanat.js`: `kanatVar/kanatBedel/kanatAc/kanatYaz`; kayıt `court.kanat = { at, ok }` (başarıdan sonra 72 ay, düşüşten sonra 10 ay bekler). Ajanda ve "Bugün" fırsatı `kanat`.
- 1.55.0 (lucid-dirac): - `tutulma.js`: `tutulmaSahne()` (seçim `{ oyun: "tutulma" }`), puan `tutulmaPuan(fark)` (±0,4 sn tam, ±1 sn iyi). Genel kanca: `courtui.js` `oyunBagla`, `realmui.js` `OYUN` tablosu; karardan açılan yeni oyunlar buraya eklenir.
- 1.54.0 (lucid-dirac): - `kacis.js`: `kacisSahne()` (seçim `{ kacis: 1 }`, `courtui.js` `kacisBagla`), `damlar()` rastgele dam dizisi, `yuzey(d, x)` kubbe eğrisi, `kacisYaz(g, ok)`. `court.js` çöküşünde bir kez (`C.done.kacis`); ikincisi gerçek çöküş.
- 1.53.0 (lucid-dirac): - `zehir.js`: `zehirSahne(sus)` (seçim `{ zehir: sus }`, `courtui.js` `zehirBagla`), `zehirAc`, `zehirYaz`. `court.js`: tertip baskınlarının yarısı buraya gelir; yaşlılıktaki "zehirlenerek öldü" artık bu oyundan geçer. Başarıda `afterScene` açılır.
- 1.52.0 (lucid-dirac): - `yerebatan.js`: `sarnicVar/sarnicAc/sarnicYaz`, aylık lanet `sarnicMonth` (`ISLER.sarnic`), iade `lanetIade` (ajanda `lanet`). Kayıt `court.yb = { at, lanet: { bed, at } }`; beş yılda bir. Yalancı üç boyut: `P(x, y, z)`.
- 1.51.0 (lucid-dirac): - `casus.js`: `casusVar/casusAc/casusYaz`. Sefer kaydında `cas` (bulunan sayısı), `casOk` (kuşatmaya eklendi mi). Karanlık, yarım boy ayrı tuvalde `destination-out` ile delinir. Dikey ekranda yerler yan çevrilir.
- 1.50.0 (lucid-dirac): - `mahya.js`: `mahyaVar/mahyaAc/mahyaYaz`, şekiller `SEKIL` (13×8 ızgara). Ramazan ayı `elci.js` `ramazanAyi(y)`; yılda bir (`court.mahyaY`). Yatayda cami küçülür ki kandiller parmağa sığsın.
- 1.49.0 (lucid-dirac): - `kusat.js`: `topAc(p, fort)` → `{ p, gedik, oto }`; çizimsiz çekirdek `topKur/carp/vurdu` (denge denemesi için). Seçimde `top: şehir` varsa `courtui.finish` → `topBagla`. Sonucu `ikmal.js` `topYaz` yazar. `S.ku === "aclik"` ayda +0,10 ilerleme, −3 zahire. Sadrazam seçerse top oyunu açılmaz.
- 1.48.0 (lucid-dirac): - `canlidaire.js`: `daireCiz` (400×200 sahneler, `SAHNE`), `ihsanEt(g, id, "ihsan"|"gazap")` ve etkileri `ISI`. Bekleme `court.ihs[id]`, sayaç `court.ihsN`. Panel `sade.js` `sarayYan`, çizim `realmui.js` saray döngüsünde.
- 1.47.0 (lucid-dirac): - `surek.js`: sürek avı ekranı (`surekAc`, `surekVar`, `surekYaz`); oyun kısmı `av.js` `hunt()`. Oraya `zemin`, `ust`, `yoldas` seçenekleri ve sonda çıkan `geyik` eklendi; şehzadelikteki av aynı kaldı. Teklif `ajanda.js` fırsatlarından gelir (`act: "surek"`).
- 1.46.0 (lucid-dirac): - `sulh.js`: barış terazisi. `sulhAc(g, c, teklif)` söz döndürür; gizli sınır `sulhSinir` (savaş puanı, güç, süre, ikna; ilk altı ay cezalı), dört ay aynı kalır (`court.sulh[c]`). Sonucu `realm.js` `sulhYaz` yazar.
- Bir sahne seçeneğinde `sulh: ülke` varsa `courtui.js` bitişte `sulhBagla` ile bağlanan masayı açar. Vezire bırakılan işlerde (`sade.js`) bu seçenek atlanır.
- 1.45.0 (lucid-dirac): `meydan.js` deniz kipi (`o.deniz`): `FILO`, `TIP` gemileri, `ruzgar()`, `don()`, ada/sığlık, `deniz()` zemini, `gemi()`/`kalyon()` çizimi. `realm.js`: `navalBattle` artık `geri` tutar, `filoCek`, `denizYaz(g,b,s,r)`. `acilis.js` (yeni): `FILM3.acilis` (kubbe, su, kızak, döküm, kapı), `acilisScene`; ortak `golge` ve `halk` buraya taşındı (toren.js ve film.js buradan alır, döngüsel çağrı olmasın diye). `padisah.js` eser bitince şehzade saltanatında bu sahneyi gönderir.
- 1.44.0 (lucid-dirac): film.js FILM2 (kus, hucum, lagim, amanok, amanyok, kazan, coktu) toren.js FILM'e eklenir; ikmal.js kusatmaScene seçeneklerinde film alanı. rapor.js cokusSebep/cokusAc; reignEnd çöküşte önce filmOynat("coktu") sonra cokusAc (court.cokAt aynı ayda tekrarı önler). tahtodasi TAHT_BOS boş taht çizer; zengin castle son parametre cami.
- 1.43.0 (lucid-dirac): rapor.js: baskiMonth (ISLER'in sonunda, court.baski), yilHazir (finishTurn, ocak ayı, court.yil), raporAc/raporKapat; akış raporOn iken durur. son.js "kurtulus" sonu (court.kurtar). toren.js FILM.tebdil; ajanda.js firsat "tebdil", realmui data-rw "tebdil". court.js courtMonth: C.p[id] yoksa atlanır.
- 1.42.0 (lucid-dirac): meydan.js: 8x5 kareli, sıra tabanlı savaş. realmui nextMonth endMonth sonrası meydanUygun bulursa meydanAc açar; sonuç ayDevam (ayIsle) çalışmadan önce realm.js savasYaz ile orduya yazılır, "Paşaya bırak" null döner ve eski sonuç kalır. landBattle res.geri savaş öncesi orduları taşır (kayda girmez). court.meydan son ay; iki meydan arası en az 4 ay.
- 1.41.0 (lucid-dirac): toren.js: torenMonth (ISLER son sırada; durum court.toren) kılıç kuşanma, Cuma selamlığı, sefer çıkışı, bayramlaşma, sünnet düğünü, kafes sahnelerini üretir. Sahnede film:"id" varsa realmui huzuraAl önce filmOynat ile ara sahneyi oynatır (U.busy açık kalır), seçenekte film varsa sahne kapanınca oynar. Çizimler FILM tablosunda, oynatıcı gerilim.js oynat.
- 1.40.0 (lucid-dirac): tahtsahne.js: sahneCiz() #sd-hero tuvalini çizer; S.A bekleyen(g).l'den gelen kişiler (YER yuvaları), dokunma realmui sahneIs()/odaAc() ile. tahtCiz'e isteğe bağlı görünüm {s,ox,oy} eklendi; drawRoom hazine, nizam, huzursuzluk, savaş ve mevsimi okur. Yankı: court.yanki {ay,t,iyi}, yankiKur/yankiVar/yankiAl.
- 1.39.0 (lucid-dirac): gecmis.js: ★ kararda (showCourt'un 4. parametresi secim) ve savaş sorusunda öteki cevap gerçek G üstünde denenir, JSON'u saklanır, notAl() her nesnenin içini yerinde geri koyar (nesne kimliği bozulmaz). Kayıt: localStorage throne_gecmis_<cag>, gzip, saltanat başına en çok 14 an, en yeni 3+1 saltanat. gecmiseDon() (realmui) seçilen anı putRealmRaw ile yükler. karar.js: etkiGoster mühür ve rozetler. miras.js son listesi artık empeira_sonlar_kisa.
- 1.38.0 (lucid-dirac): sarayview.js YAK (yakinlas, yakKaydir, yakSavur, yakOdak): layout() önce yerles() ile temel yerleşimi kurar, sonra yakınlığı uygular; V.s0 temel ölçek. sarayZemin iki netlikte önbellek tutar. Dokunma: realmui.js syBas/syGit/syBit.
- 1.37.0 (lucid-dirac): Kullanıcı isteğiyle asıl padişahlık yeniden realmui.js (1.26–1.28 düzeni). tahtta.js/miras.js yalnız `settings.kisa` ya da `?kisa=1` ile. main.js halSec(): kapalı hâlin durumu `S.w.kisaTaht`ta bekler, silinmez. `settings.detay` artık okunmaz.
- 1.36.0 (funny-archimedes): yeni miras.js: miras() cülusta göstergelere puan ekler ve T().miras olarak saklanır (eski kayıtta yoktur), zorBas/zorYip zorluk, yaslandir(t) LOOKS yaşları, sonYaz/sonSayi (cihazda `empeira_sonlar`). tahtta.js: kabul() cevap yerini kart kimliğinden seçer (uygula dizini değişmez: 0=a, 1=b), geriSec → geriYil, defter().
- 1.35.0 (lucid-dirac): Kartlı saltanat ("huzur*", "hayat*" dosyaları) kullanıcı isteğiyle kaldırıldı; geri ekleme. Tahttan sonrası `tahtta.js`: durum `S.w.taht`, `tahtta()` (state.js) doğruysa sim/scenes/ui aynı ekranları padişah içeriğiyle çizer. Kararlar `tahtkart.js`, geçiş sahneleri `manzara.js` + `istanbul.js`. Eski ayrıntılı saltanat yalnızca Ayarlar ya da `?detay=1` ile. `cevir(g)` eski realm kaydını taşır, kaydı silmez. missing.py artık tek kelimelik sözleri de sayar.
- 1.34.1 (lucid-dirac): "Başka yere git" düğmesi kullanıcı isteğiyle kaldırıldı; geri ekleme. gecis.js'de yalnızca hooks.gorevGit kaldı.
- 1.34.0 (lucid-dirac): huzur.js yazDf/defterSatir/defterAc; h.df = [yıl, simge, metin, tür, kişi]; metin kaydedildiği dilde kalır; h.df yoksa h.bit/h.sec ile kurulur.
- 1.33.0 (lucid-dirac): huzuryol.js (carsi/kisla/bahce/liman, yolCiz, yolSoz, hal); huzur.js yolSec, V.ak.yer; h.yol = son gösterildiği adım; güvercinli geçişte manzara yok.
- 1.32.0 (lucid-dirac): hayatart.js dergah() ve huzurart.js askerR() hazır resim önbelleği (canvas filter kullanma: yavaş, eski Safari desteklemez); rewards.js showNisan öteki hayatlar; G.over yalnızca yaşanacak hayat kalmayınca 1.
- 1.31.0 (lucid-dirac): huzuris.js (ISLER, isKur/isIle/isBas/isSur/isCiz); huzur.js isAc/isBit, faz "is", n%12==5 adımlarında; h.isl oynananlar, h.isn son adım.
- 1.30.0 (lucid-dirac): huzurart.js salonHal() (göstergeye göre eşya), guvercin(); huzur.js kusSal/kusTut (V.ak.kus), onYil() (faz onyil, h.on), akışta dokunma V.ak.ivme ile hızlandırır.
- 1.29.0 (lucid-dirac): huzur.js (sade saltanat motoru: faz soz/cevap/akis/sefer/savas/eser/son/donus/catal/unvan), huzurkart.js (kartlar), huzurart.js (sahneler), hayatkart.js (5 öteki hayat, HAYATLAR), hayatart.js (geri sarma, yurt sahneleri, sema). realmui.js sadeMi() ile seçer; ayrıntılı saltanat settings.detay ya da ?detay=1 (testler bununla). Kararlar h.sec, yaşanan hayatlar localStorage throne_hayatlar. Test kapısı: THRONE.realm.hz.
- 1.28.0 (lucid-dirac): gerilim.js (yeni) tam ekran sahneleri oynatır: kavga(n) üç karşılaşma, atlama({yol}) zaman atlaması. Sayaçlar: kavga 0–3, taht_yol, cag (saltanat kimliği; realm G.cag ile eşleşir). places.js solved() → hooks.atlama() (main.js). court.js successionScene yerine yolHazirlik ve yolBedeli. sekizyil.js silindi. Başka şehzadenin canlı saltanatı throne_realm_v1_c<cag> anahtarında bekler.
- 1.27.0 (lucid-dirac): ogretici.js yeniden yazıldı. startTutorial({adimlar, kisi, ad}); `dur` alanı olan adım, koşul sağlanana dek rehberi gizleyip saati bırakır. map.js mapRect(id, canvas) yapının ekran kutusunu verir. realmui culusIntro SALTANAT() adımlarını açar; flowBlocked tutorialOn() da bakar.
- 1.26.2 (lucid-dirac): menuAct exit ve slotMenu yildizVar denetimi. Sekme kapanırsa (pagehide) ★ işi hâlâ sadrazam karara bağlar.
- 1.26.1 (lucid-dirac): .pn-sat small yalnız body.tips-on; menü kısaldı; "throne-rapor" ayarı kalktı.
- 1.26.0 (lucid-dirac): js/sade.js iş kuyruğu (B.l bekleyen, B.sira ikinci ★), sayfa HTML'leri; realmui ISLER e.src, sayfaAc/renderSayfa/renderUst, huzuraAl; html.saltanat CSS'i style.css sonunda. Bekleyen işler kayda yazılmaz: pagehide/closeRealm hepsiniBirak.
- 1.25.1 (lucid-dirac): myArmiesModal "sef" sekmesi; relationsModal0 b() o.bd.
- 1.25.0 (lucid-dirac): pano.js satir, kapali, bedel, etiket; donanma.js donanmaAct (act "dn"); act "teftis"; main.js ACTIONS.vakit; yatayda .pn-hub ızgarası style.css sonunda.
- 1.24.0 (lucid-dirac): yeni gecis.js ([data-yergit], [data-yer]); setChoices sc.leave varsa düğmeyi ekler, sc.noYer kapatır; map.js pe.ad; .ch-exits sticky.
- 1.23.0 (lucid-dirac): sim.js spendNow() + perform a.hemen (scenes.js: talky işler); yeni ajanda.js, #rw-kisa; sarayview.js kilit etiketi ve o.adlar; advisor.js YER.
- 1.22.2 (lucid-dirac): placeintro.js her yer girişinde eski kartı siler; #shelf ve .bov açıkken #toasts gizli; zar yatay düzeni style.css.
- 1.22.1 (lucid-dirac): ui.js modal() tek düğmeli pencereye `tek` sınıfı koyar (yatayda Kapat başlıkta); imar.js fitMine küçük ekran başlangıcı ve drawMap ad çakışma denetimi; yatay telefonda body.mg-on iken #scene tek sütun, .story üstte sönen yazı (mg-yazisiz ve #scene.mg gizler).
- 1.22.0 (lucid-dirac): js/yon.js (yonAcik zamanı durdurur: hooks.frozen ve flowBlocked; tamEkranAc), style.css sonundaki "1.22" bölümü yatay telefon düzeni (max-height 520px), cihanharita.js kamera/savur/suzul ve em.sefer/em.seferVar, haritaTazele. ui.js busyOverlay: saltanatta R.hold hep açık olduğu için bildirimler rw-battle ve rw-court ile bekletilir.
- 1.21.0 (lucid-dirac): cihanharita.js haritaAc(g, ay, em), H.T hedef seçimi, hedef, kacAy (endMonth yürüyüş payıyla aynı: ordu 210, donanma 520), emirVer; realm.js recallFleet.
- 1.20.0 (lucid-dirac): realmui.js U.sonAy (kayda girmez); cihanharita.js haritaAc(g, ay), oynat, ozet; worldmap.js drawWorld anim yolları.
- 1.19.0 (lucid-dirac): gelenek.js (gelenekIsle, gelenekYaz; sahnede `gel` kimliği); realm.js TAHRIR; court.js niyetSec; realmui.js ayIsle, arzTam, arzSeridi, U.yuru, U.mv; sarayview.js PAN, kaydir, mevsimSav; sim.js gec; worldmap.js galley.
- 1.18.0 (funny-archimedes): insan.js bütün kol ve bacakların ortak çizimi (kapsul, dirsek, kol, ayakOn, KOL ölçüleri; yeni figürde bunları kullan); basortu.js Osmanlı başörtüsü; asker.js yandan asker ve atlı (worldmap.js soldier buna gider); el.js'te artık sleeve yok; art.js drawFigure person'a gider; scenes.js gerçek konuşan varken SAHNE.bos ile arka plandakileri çizmez; intro.js devletStep; cihanharita.js padişah haritası (haritaAc, haritaKapat, haritaAcik).
- 1.17.0 (lucid-dirac): canli.js ortak hareket yardımcıları (azHareket, goz, bakis, agiz, kumas); courtui.js cikisYolu ve perde; battle.js çizimleri; realmui.js çöküş → reignEnd, U.kartT, U.dert/U.dertAy; hanedan.js devral(g); dialog.js son cümlede de "dokun".
- 1.16.2 (lucid-dirac): sakal rengi var ama beardLen 0 ise yalnız terlemiş bıyık çizilir (talker.js, face.js); life.js ME ve LOOKS.sen beardLen 0; yillar.js SAKAL(age); padişah çizimleri beardLen 0.5 verir.
- 1.16.1 (lucid-dirac): sahne3.js sahne() genişlik ya da yükseklik 0 iken çizmeden döner.
- 1.15.3 (lucid-dirac): util.js firstSentence(ps); main.js showStory ve realmui.js story() ilk parçayı gösterir.
- 1.15.2 (lucid-dirac): courtui.js layered() SENT ile ilk cümleyi ayırır (ilk paragraf >22 kelimeyse); util.js needWord "{ad} {n} gerekir (sende {x})"; ui.js mal kartı it.info details.rw-tipd içinde.
- 1.15.1 (lucid-dirac): ui.js çarşı/ozellik başlıkları title içinde tam metin, nextTierTxt kısa, tr-does yalnız açıkken; relLine kelimesiz; horse.js kilit kısa. Ölçüm: scratchpad olc.js (8081 eski, 8080 yeni).
- 1.15.0 (lucid-dirac): yazı azaltma. ui.js bugun()/gorev() sade (activeGoals), gunluk ekranı ve nav kalktı (index.html, main.js TABS 1–6); rehber.js tek tek görev (g.cur, hooks.guideRow/Count/Title/Wait), story.js revealGoal; yeni ticker.js (kaynak değişimi çipi + audio.js sfx), yeni advisor.js (ay dönümü tek satır, yüzlü); talker.js face() EY tablosu (ayrıntılı ifadeler); court.js loyalExpr/exprOf, sahnelerde ex:{id:ifade}; courtui.js kısa düğme + 🪙/🎲, layered() Ayrıntı, drawKardesBg (bg "kardes"); realmui.js culusIntro kısa callout'lar, battleChoice (#rw-bdec), palaceBadges l etiketleri, pashaCard yüzleri; court.js NIYET/niyetMonth, rakip2/rakip3, timar/kafes gündemleri, AGENDA_TEST; uzak.js ZOR.cetin ve MEYDAN (data-rwp="mo:id"); sadeleştirme için tools/i18n/en_52.json eski çevirileri yeni anahtarlara taşır. Test: scratchpad gv_t, ex_t, tk_t, dvf_t, cin_t, adv_t, niy_t, bd_t, rk_t, kd_t, mo_t, dc_t.
- 1.14.0 (lucid-dirac): court.js S_TABUT (bg "tabut") → S0; courtui.js drawTabutBg, arka sıra etiketleri başın üstünde + çakışma kaydırma; realmui.js renderTop #rw-reign (index.html, style.css .rw-reign); letters.js sokollu/baba alıcıları, recipients(), GAIN, letterTitle; scenes.js speakerOn oyuncuyu da çizer (dialog.js bubble.current()); yanginart.js drawYangin + events.js düğüm "art" (setArt, ARTS); arcs.js Yahya ve zar; divan.js members(); race.js kale/kamera; yillar.js kasaba.
- 1.13.0 (lucid-dirac): sarayview.js: HALL_INFO + hallInfo(H), qPos(H) ve helpAt(sx,sy) ile "?" simgeleri (adlar yalnızca hover'da). Yardımcılar osmFlag, kadirga, revak, sivriKule, land0. realmui.js clickPalace: helpAt → modal ("Daireye gir" → openHall), yoksa hallAt → openHall. REALM_TEST.endMontage testler için açık.
- 1.12.0 (lucid-dirac): yeni dialog.js: parseDialog(text, fallback, need) sözleri {who, me, narr, t} satırlarına böler (notes: parantez içi ipuçları), makeBubble() → scenes.js bubble (#sc-bubble .art içinde). makeScene.setText: sc.lastSocial (run'da talky/who) ise eşik 0.2, değilse 0.6; sc.busy iken açılmaz. #story.dlg / .dlg-play sınıfları; son söz "?" ise askOn → #scene.asking + #sc-ask. sceneAsk(sc, who, q, list) dışa açık (quiz.js kullanır). main.js art tıklaması bubble.next(), [data-replay]. audio.js footstep/swell/surfaceOf, sound("step", yüzey), "nefes", "nal", "kapi", "kalabalik"; animSound(id, mode, place). sim.js travel sırasında hooks.stepSound. anim.js giving el hizasında; duel.js foeHp 5; minigame.js bonus halka kapalı.
- 1.11.0 (lucid-dirac): yeni callout.js: callout({kind:"new"|"done"|"call"|"gold", kicker, title, text, gains:[[ad,"+%12"]], art:ART.x, buttons, key}), pctGain(önce, sonra), ART.sofra/race/ders/taht; açıkken R.callout ve hooks.frozen saati durdurur. ui.js SCREENS.gorev (R.gSub: gorev/ipucu), Bugün'de gSum özet; main.js TABS'a "gorev" (1–7), ACTIONS.gsub/deduce, hooks.reign/openScene/closeScene/goPlace. story.js tahtPct() (hedefler %60, itibar %20, görevler %10, büyük işler %10), checkGoals duyurusu, %100'de k.taht_hazir duyurusu. gorevler.js takeQuest/checkKesif/görev bitti → callout. sim.js 18:30/19:00 sofra duyurusu (annenin dairesindeyken de). places.js 07:30 okul duyurusu (okul_kac bayrağı), 15:30 devamsızlık, 14:30 yarış duyurusu (R.autoRace → ahır raceMenu), oda menüsünden "İpuçlarını birleştir" kalktı (R.autoDeduce). config.js şifahane hours:null. Üst panelde #taht çipi. Test: scratchpad co_t.js (tr/en).
- 1.10.0 (lucid-dirac): Rapor 2 devamı. saltanat.js kayipScene(g, city, foe), realmui processEvents kaybedilen her şehir için kuyruğa koyar; courtui.js kilitli seçenek .b.locked data-lk + lockHelp (HOW tablosu, gun.js etkinliklerine göre), kısa sonuç ≤15 kelime → toast; sceneBg (BG_RE başlıktan liman/harem), drawHarborBg, drawHaremBg, drawCampBg ön plan; realmui binFmt + "bin altın"; ahd.js metni; court.js ulufeT, saltanat ORDU ulufe olayı paid ise "sefer bahşişi"; court.js sadakat yolu metni. Test: scratchpad crt.js (tr/en), e2e.js.
- 1.09.0 (lucid-dirac): görsel/oynanış listesi. life.js RANK+ME (oyuncu sakal/kavuk/rütbe), person o.backTo; flat.js anneRoom, otHouse/cityView, sedirSeat, SC.ders mektep, SC.yatak, WALKPATH sehir_*; flat2.js lying boyun, şifahane DEVA+hekim döngüsü, mutfak rafları, divanRoom (hooks.divan {pres,talk}); anim.js konus iki kişi, tasi modu, uyuyan yorgan; scenes.js tasi regex, extra.place; sehir.js DUKKAN + yuru; sehirart.js çarşı/kervansaray; kitchen.js 8 tarif; boards.js satranç kuralları+sürükle; karagoz.js 7 oyun; soylenti.js yeni. Test: scratchpad smoke.js (tüm modüller ok), gal.js, sleep_t.js, dream_t.js, dv_t.js, walk_t.js.
- 1.08.0 (lucid-dirac): ilk 10 dakika. intro.js langStep (#ng-main TR/EN + details.ng-more), eraStep kilitliler tek .ng-locked kart; ogretici.js STEPS 6; ui.js bugun() early=!free&&dayIndex()<2 (takvim/söz/taht/beden/boş heybe/questCard gizli, daily kapalı, uyku 18:00 öncesi yok), aile() details.pmore; heybe.js inBag export; sim.js 18:30 notice + yürüme süresi; scenes.js gainsText tam sayı; places.js askAbdi (c().abdi_defter); ui.js notice ≤9 sn. Test: scratchpad ng.js, ng2.js (yeni oyun → öğretici → Bugün/Aile ekran görüntüsü), gain.js.
- 1.07.0 (lucid-dirac): oyun testi düzeltmeleri. realmui.js reportWorth() (arz yalnız gerektiğinde; U.reports ilk 3 ay), defterdar tavsiyesi extra<0 dalı; elci.js bayram E.bayN, yalnız ilk 2 / sünnet / disiplin<60 / y%3==0 sorulur; tabi.js haraç tek logEv; adalet.js man() (son 4 ad tekrar etmez) ve seferde mezalim yok; realm.js pickTarget AI hedefi kendi toprağına ≤500; util.js needWord "(sahip/gerekli)"; story.js kitap hedefi "başla", bölüm 3 bolum_bitti_2 ile erken; style.css html.realm-on #app gizli. Test: scratchpad e2e.js (montaj → taht gecesi → 47 ay, hata yok, arz 10/47).
- 1.06.0 (lucid-dirac): yeni js/hafiza.js; C.hz {soz[], muh, culus, sarAt, ict, seen, tut, tsz, ask, sarBan, sarDebt, muhAsked}; sozAdd/sozBreak; muhacirScene (1609–1614), muafScene, ahdScene (vade ≤3 ay; cülusta osm ahidnameleri now+4), sarrafScene (borç > gelir×6, 24 ayda bir), ictihat() C.adl.log üzerinden; court.js borrow() sarBan varken reddeder; hafizaHtml Divan pad sekmesinde. Test: scratchpad hz_t.js.
- 1.05.0 (lucid-dirac): yeni js/karne.js; şehzade kaydında k.kr (karneler), k.hane, k.lalaTo, k.sinavAt, k.sinav; karneMonth döngünün sonunda (ayda en çok 4 sahne varken çalışır); Ekim–Aralık karneScene, Nisan–Ağustos sinavScene; veliaht olmayanın hanesi ≥60 C.plot'u artırır; karneHtml harem.js çocuk kartında. Test: scratchpad kr_t.js.
- 1.04.0 (lucid-dirac): yeni js/ilim.js; C.il {p:{id:{s,prog,mid}}, done:{id:ay}, crop}; ILIM (tercume, atlas, tohum, tip), en çok 2 aktif; ilimMonth yarı yolda midScene, sonda finish; ilimAct (data-rwp="ilim:id", courtAct); ilimHtml Divan Meclis sekmesinde. Faydalar: tercume hız ×1,25; atlas ikmal.js zahire kaybı ×0,85 ve donanma.js yıpranma ×0,85; tohum C.imarEkin +4/5 (mevsim.js hasadı büyütür); tip kanun.js salgın yayılması ×0,7, sönme +0,04. Test: scratchpad il_t.js.
- 1.03.0 (lucid-dirac): yeni js/yoklama.js; C.yk {esame, next, yokAt, suNext, suBoz}; esame her ay rüşvet/disipline göre büyür ve C.ocak.mevcud'u şişirir; yoklamaScene (esame≥10, 24 ayda bir), suScene/kurakScene (pad.done.kirkcesme); NEW_LAWS (derbend, yetim, ebniye, ases) kanun.js _knScenes.LAW'a Object.assign ile eklenir, LAW_MAX 5; court.js maybeCrisis ebniye varken yangın/deprem %60 elenir; padisah.js Kırkçeşme yaz etkisi suBoz iken kapalı. Test: scratchpad yk_t.js.
- 1.02.0 (lucid-dirac): yeni js/donanma.js; C.dn {kur, ted, us (esir/mahkum/ucretli), next, last}; oyuncu donanmalarında f.gov/f.gn (gemi sayısı artınca gövde ortalaması yükselir); navMul = gövde × kürek; hooksR.fleetMul sarmalayıcısı (__dn), padisah cruiseMonth da hooksR.fleetMul kullanır; seferdeki donanma Q.f, rota Q.rota (kiyi/acik/erken); sahneler kurScene, tedScene, bakimScene, rotaScene; ted<8 iken kızaklar durur; donanmaHtml Tersane penceresinde. Test: scratchpad dn_t.js.
- 1.01.0 (lucid-dirac): yeni js/ikmal.js; sefer kaydında (C.pad.sefer) ikm 0-100, men (ambar/satin/yagma), kis (kal/don/sur), ku (yuruyus/lagim/aman); menzilScene ilk ay, kusatmaScene oyuncu kuşatırken, kisScene Kasım'da; ikm<30 ordu erir; siegeMul sarmalayıcısı lağım ×1,3 (__ik bayrağı); ikmalHtml Sefer kutusunda. Test: scratchpad ik_t/ik2_t/ik3_t.js.
- 1.00.0 (lucid-dirac): yeni js/kriz.js (C.kz {us{sert,uzlas,imar,sefer}, idam, last, lv, next, usNext}); krizMonth döngünün sonunda; KRIZ (ekmek, anadolu, sarraf, saray, eyaletler; ign seçeneği lv'yi artırır), USEV baskın üsluba göre; usAdd(g,k,v) eyalet.js'ten de çağrılır; krizHtml Divan Padişah sekmesinde. Test: scratchpad kz_t.js.
- 0.99.0 (lucid-dirac): yeni js/ahd.js (C.ahd {culus, goals[{id,v,ok,at}], drop, all, offered, yr{y,m}, last, base}); ahdMonth döngünün sonunda: cülustan 2 ay sonra offerScene, ocak ayında bilancoScene; GOALS, KURUM, kurumlar(g), ahdHtml Divan Padişah sekmesinin başında, ahdEpilogue reignEnd'de. Sağ paneldeki Ocak düğmesi _t("Yeniçeri") (İngilizcede January çıkıyordu). Test: scratchpad ahd_t.js.
- 0.98.0 (lucid-dirac): yeni js/eyalet.js (C.ey {e:{id:{v:{nm,hb,dur,sad,kind,since},k:{duz,gel,sik,bag},sal,sk,seen,bribed,fer,hilAt,azlAt,mufAt}},hist,next,sey,seyAt,mufGo}); eyaletMonth döngüde harpMonth'tan sonra; reported() valinin arzı (seen>=now ise gerçek); hooksR.eyIncMul realm.js courtIncMul'e eklenir. realmui eyaletModal (hub ey:ey/yol/sic), eyDetail(id), data-eyd / data-ey="eylem:id", eyTasHtml Divan Taşra sekmesinde. Plan: throne/FIKIR_PLANI.md (100 fikir, 9 dalga). Test: scratchpad ey_t.js.
- 0.97.0 (lucid-dirac): seferModal hedef kartları .pn-tg/.pn-tgs; ordu seçimi .pn-sa (data-n), #sf-tot canlı toplam (.sf-arm change dinleyicisi). Test: scratchpad sefer_t.js. PR #4 (lucid-dirac → funny-archimedes) açık.
- 0.96.0 (lucid-dirac): hassaModal hub hassa:is/yap/bit/def, kartlar .pn-pj (PJI simge haritası), proj eyleminden sonra hubSet("hassa","is") + keepScroll. showReport box(name, v, d, ic) simgeli; .rp-list ▲/▼. Test: scratchpad hassa_t.js, rep_t.js.
- 0.95.0 (lucid-dirac): realmui renderSide ordu/donanma/şehir dalları ve countryPanel pano bileşenleriyle (stat, ring, tiles(...,"side"), hub city:ask/imar). Sınıf çakışması giderildi: imar tablosu artık .rw-imt/.rw-imts, asker listesi .rw-urecs, Enderun vezirleri .rw-gvz; .rw-imar yalnızca bölüm kutusu. Test: scratchpad side_t.js (dil, W, H, önek).
- 0.94.0 (lucid-dirac): pano.js autoHub(key, html, icons): <h3 class="hk-h"> başlıklarından, ilk başlıktan önce her .hk-adl kutusundan sekme üretir (template ile ayrıştırır; simge [türkçe başlık | "#sıra", simge]). realmui subModal(title, head, body, key, icons, acts) + halkModal/ocakModal/mevsimModal/elciModal/istModal/enderunModal (üst şeritler modül durumundan: C.adl, C.ocak, C.ulema, C.mev, C.elc, C.ist, C.end). relationsModal0 hub rel:ali/war/kom/uz, kartlar .pn-rel; intelHtml etiketleri .pn-tags. Test: scratchpad sub_t.js (dil, W, H, önek).

- 0.93.0 (lucid-dirac): yeni js/pano.js (ring, stat, tile, tiles, strip, hub/hubClick, mbar, empty, goodCol/badCol, tipsOn/toggleTips/applyTips). hub(key, panes) bütün bölümleri çizer, yalnız seçileni gösterir; sekme değişimi yeniden çizmez, seçim HUB[key]'de kalır. Açıklamalar: body.tips-on yoksa #modal.rwm .rw-tip ve #rw-side .rw-tip gizli (localStorage throne_tips). realmui: financeModal0, techHtml/techModal0, armyCard/fleetCard/cityCard, myArmiesModal (ordu:ord/kus/seh/tek), fleetModal (fleet:don/ter/lim), yardHtml (pn-slip, pn-ship), courtModal0 + pashaCard + palaceParts (divan:pad/vez/tas/mec/sar; palaceCards kaldırıldı), haremModal0 (harem:har/han/kap; haremHtml(g, "ust"|"kids")), chronModal (KIND simgeleri; chron:all + türler), menu + menuAct (data-mn), renderSide devlet dalı kutucuklu. Tıklama: pnClick (data-hub, data-tips) hem #realm hem #m-body'de. CSS style.css sonunda "0.93 Pano". worldmap kfmt _t("B")/_t(",") → en "k"/".". Test: scratchpad pn_t.js (her sekme ve eylem).

- 0.92.0 (lucid-dirac): kizlar.js (C.kiz {n,nufuz,sad,vakif,haber,hed,guc}; kizlarMonth döngüde haremMonth sonrası; kizlarHtml Harem penceresinin altına; kizAct data-hrm kizhaber/kizhediye; kizSurgun harem.js agarusvet ve kaos.js hal olayında). kaos2 haremeyn (1587+). Konuşan: mevcut "kizlaragasi". realmui navTick DOT eşlemesi palaceBadges üzerinden.

- 0.91.0 (lucid-dirac): index.html #rw-nav; realmui renderNav/navTick/flowBlocked, FLOW {on,spd} localStorage throne_flow, FLOW_MS [9000,5000,2200]; act flow/speed; palaceLeft() ile sarayview layout(w,h,top,left). #rw-top padişahlıkta gizli (style.css sonu). Testlerde zamanı durdurmak için THRONE.realm.FLOW.on=false.

- 0.90.1 (lucid-dirac): padisah.js PROJ rasathane kaldırıldı (daire.js dr() eski P.done/work rasathane kaydını D.b.rasat yapar); court.js rasathane olayı daireyi kurar (cond flags.rasathane), rasathane2 rasatGone/rasatFetvaDone; kaos2 rasatFetva C.done.ag_rasathane2 ile tekil. dr() eksik alanları DR_DEF ile tamamlar.

- 0.90.0 (lucid-dirac): daire.js DAIRE.nakkas (dr: eser[{k,a,y}], kitap{k,a,s,e}, port, portN); eserName, nextEser, nakEpilogue (realmui reignEnd); kaos2.js tasvir; sarayview HALLS nakkas (150,345,120,84).

- 0.89.0 (lucid-dirac): daire.js DAIRE.rasat (dr: zay, zic{s,e}, zicOk, saat, yik, med); C.rasatMul court.js techCost içinde; kaos2.js kuyruk ve rasatFetva; sarayview HALLS rasat (46,136,60,80).

- 0.74.0 (lucid-dirac): realm.js guardTurn (aiTurn sonunda, g.court && player osm): seferde olmayan oyuncu ordularının savunması.
- 0.73.0 (lucid-dirac): padisah.js ARCH/archOf (mimarbaşı ve süre çarpanı), PROJ'a yenicami ve selatin; sarayview surların dışında iki cami.
- 0.72.0 (lucid-dirac): celali.js (C.cel={g,r:{nm,p,since,bought,took},used,killed,last}); celaliMonth döngüde seyirMonth'tan sonra; courtAct celsef/celsan.
- 0.71.0 (lucid-dirac): seyir.js (C.sy: 3 ayda bir {i,y,m,gold,niz,adl,unr}, en çok 140); seyirHtml SVG grafikleri, gunHtml'den sonra.
- 0.70.0 (lucid-dirac): realm.js kayıt yuvaları (throne_realm_slot_1..3; realmSlotInfo, saveRealmSlot, realmSlotRaw, putRealmRaw); realmui menu → slotMenu/loadSlot (closeRealm, REALM_KEY'e yaz, openRealm continue).
- 0.69.0 (lucid-dirac): tabi.js (C.tb={v:{eflak,bogdan,erdel:{nm,sad,since,hil,paid,noHar}},hanSad,akin,hed,mihai}); tabiMonth döngüde gunMonth'tan sonra; courtAct thil/tazl/hhed/akin; world.js SUCCESSION'a Kırım hanları.
- 0.68.0 (lucid-dirac): gun.js (C.gun={m,n,next,seen}); gunMonth realmui döngüsünün sonunda; gunHtml palaceCards'ın başında; courtAct "gun".
- 0.67.0 (lucid-dirac): tebdil-i kıyafet ahval.js içinde (TEB dizisi, tebdilScene, C.ah.tebdil bekleme, tebN sayaç); courtui.js drawStreetBg (bg "sehir").
- 0.66.0 (lucid-dirac): kaymakam padisah.js seferMonth içinde (S.kay: paşa id'si ya da "valide"; kaymakamScene, fesatScene; S.fired azledilenler).
- 0.65.0 (lucid-dirac): ahval.js (C.ah: Surre her yıl recepMonth(y) ayında, Mekke osm ise; kahvehane söylentileri RUMORS öncelik listesi; kahvehane kapatma ahvalAct). Divan ekranındaki kartlar: vazife, makam, ahval, has oda, ocak.
- 0.63.0 (lucid-dirac): vazife.js (C.vz: yıllık 3 vazife, POOL; vazifeMonth/vazifeHtml), makam.js (C.mk: def/nis/kaz; makamMonth, appointScene, müsadere ve kazasker sahneleri; defterdar etkisi realm.js courtIncMul içinde). Kütahya adayları taht.js throneRels'e eklenen hoca/abdi/katip ve anne yakınlığından gelir. Yeni nişanlar rewards.js g:"c".
- 0.62.0 (lucid-dirac): saltanat süresi reignMonths/reignStr (court.js, C.culus), REIGN_END Aralık 1622 lastPage; vasiyet sahnesi (court.js vasiyetCh) ve padişahlık son sözü (padisah.js padEpilogue, realmui reignEnd içinde araya girer). Sayaçlar: pad.seferW/seferL/seferP, mev.kitN/vebaN. Enderun: enderun.js (C.end: pupils, grads; registerGrads court.js'de e_ paşalarını PASHAS'a yazar), enderunMonth realmui aylık döngüde, data-end işleyicisi. 1601-1622 olayları ve SUCCESSION world.js'de. Özellik gelişimi court.js grow(g,id,amt) ve C.tgain. harem.js: hasekiDies, ikbalScene (IKBAL), yetişkin ölümü, nüfuz etkileri. ocak.js: kara savaşı kaybı mevcuttan düşer.
- 0.61.0 (lucid-dirac): padişahlık derinleşti (öbür dalın 0.60.0'ı sakal, 0.59.0'ı sarık tasarımı), kod `www/js/padisah.js` içinde.
  - Ordu sınıfları (UNITS) ve terkip (`a.mix`); savaş gücü `hooksR.armyMul/siegeMul/fleetMul` kancalarıyla `realm.js`'e bağlı.
  - Hassa Mimarları büyük yapıları (PROJ), tersane kızak siparişleri (`P.yard`), gemi türleri (`f.mix`).
  - Sefer-i Hümâyun (`P.sefer`) ve Akdeniz donanma seferi (`P.cruise`; donanma seferdeyken `g.fleets`'ten çıkar).
  - Durum `G.court.pad` içinde; aylık işler `padisahMonth` (realmui `nextMonth`).
  - Sürüm üç yerde: config.js, sw.js ve index.html'deki "Sürüm" yazısı.
- 0.57.0 (lucid-dirac): padişahlıkta harita kaldırıldı, saray görünümü geldi (`www/js/sarayview.js`). Öbür dalın 0.56.0'a kadarki işleri alındı. Çeviriler `tools/i18n/en_51.json` içinde (öbür dal en_50 kullanıyor, çakışmasın diye).
  - Harita yalnızca şehzade yıllarındaki "bakma" ekranında kaldı (Cihan devlet seçimi ekranı kaldırıldı).
  - Hedef seçimi `targetModal`, tersane `fleetModal`, şehir listesi `myArmiesModal` içinde (`realmui.js`).

- 0.44.1 temizliği bitti ve test edildi (aşağıda nasıl). İki dalda da aynı commit var.
- Cihan modundan kalan "devlet seçimi" ekranı ve "Yeni devlet seç" düğmesi kaldırıldı (`claude/cihan-sil` dalı). Devlet yıkılınca/çökünce çıkan düğme Cihan kaydını silip ana menüye döndürür (`realmui.js` içinde `endRealm`).
- PR #1 bu temizlikle 182 dosya / 39.114 satırdan 164 dosya / 34.667 satıra indi.
- Oyunun claude.ai sayfası (slug `19117146-cc0c-4fd3-afe5-552641d34184`) 0.44.1'e güncellendi.

## 03 İlgili dosyalar

- Kodun durduğu yer:
  - `www/js/*.js` oyun kodu, `www/style.css`.
  - Sürüm numarası iki yerde: `www/js/config.js` (VERSION) ve `www/sw.js` (CACHE).
- Çeviri:
  - `tools/i18n/en_*.json` çevirilerin kaynağı; `www/js/i18n/en.js` bunlardan `build.py` ile üretilir, elle düzenlenmez.
  - `tools/i18n/simplify.py` artık eski metni kaynak koddan buluyor; `chunk_*.tsv` dosyaları yok.
- Belgeler: `README.md` (sürüm sürüm değişiklikler), `YOL_HARITASI.md`, `OLAYLAR.md`.

## 04 Yapılan değişiklikler

0.44.1 (temizlik, oyun davranışı değişmedi):

- **Kod:**
  - 26 kullanılmayan fonksiyon ve sabit silindi: `drawSpeaker`, `motes`, `HARITA_TEST`, `haritaOpen`, `realmOpen`, `shelfOpen` vb.
  - 14 kullanılmayan içe aktarma kaldırıldı.
  - 5 boşta CSS kuralı silindi: `.navset`, `.prem-cols`, `.inv-q`, `#t-realm`.
- **Çeviri dökümleri:**
  - `tools/i18n/chunk_*.tsv` silindi: 19 dosya, ~4.400 satır, ilk çeviriden kalma döküm.
  - `simplify.py` güncellendi; kopya bir depoda gerçek bir düz metin ve bir şablon metniyle denendi, ikisi de doğru değişti.
- **Bilerek bırakılanlar:**
  - `ogretici.js` içindeki `tutorialOn`: öğretici taslağı onay bekliyor.
  - Dinamik oluşturulan CSS sınıfları: `k-*`, `kind-*`, `tr-*`, `r1..r3`, `t1..t4`.
- **Doğrulama:**
  - Bütün modüller `node --check` ile denetlendi.
  - Playwright ile oyun Türkçe ve İngilizce açıldı; değişen 22 modül tek tek yüklendi. Konsolda 0 hata çıktı.
  - Oynanış uçtan uca denenmedi. Ancak silinen her şeyin hiçbir yerden çağrılmadığı grep ile tek tek doğrulandı.

## 05 Ne tutmadı + neden

- **Yanlış varsayım: "Kendi dalımda silersem PR #1 küçülür."** Elendi. PR #1 öbür dalın PR'ı. Kullanıcı bu temizlik için öbür dala doğrudan gönderme izni verdi.
- **Yanlış varsayım: "Çok sayıda iptal edilmiş özellik var."** Elendi.
  - Cihan modu, Kürtçe ve "Doğrudan padişah ol" önceki sürümlerde zaten silinmişti.
  - Bütün JS modülleri kullanılıyor.
  - Gerçek ölü kod ~100 satırdı. PR'daki asıl şişkinlik çeviri dökümleriydi.
- **Bilinen hata, düzeltilmedi (geliştirme yasağı):** `sw.js` önbellek listesinde `flat2.js` ve `ogretici.js` yok. Bu yüzden oyun çevrimdışı açılmaz.

## 06 Sıradaki adım

1. İşe başlamadan önce öbür dalı kontrol et: `git fetch origin claude/funny-archimedes-x110pj`. Yeni commit varsa `git merge --no-edit FETCH_HEAD` ile al.
2. Oyun koduna yapılan her değişiklikten sonra claude.ai sayfasını değişen dosyalarla güncelle (slug yukarıda).
3. (0.87.1'de bitti: sw.js tam; İngilizcede gün adı ve paşa ölüm sebebi karşılaştırmaları düzeltildi.)

## 07 1.16.0 modülleri

- **Hikâye ve kural:** `sokollu.js` (kâtiple mektup ve Paşa'nın gönlü), `sekizyil.js` ve `yillar.js` (1567-1574), `ulak.js` (gece ulağı), `iz.js` (şehzadelik kararlarının padişahlıktaki karşılığı), `son.js` (daire kilitleri, Defterdar uyarısı, sonlar, saltanat kartı), `zar.js` (zar atışı), `olcum.js` (cihazda duran oynama özeti).
- **Çizim:** `zengin.js` (ev, cami, kale, halı), `sahne2.js` ve `sahne3.js`, `sehirart2.js`, `sarayart.js`, `esyaart.js`, `ufuk.js`, `ruya2.js`, `tasvir.js`, `hareket.js` (hediye, tımar), `duygu.js` (yüz ifadesi).
- **Dikkat:** `flat.js` içinden `sahne2.js` içe aktarılmaz (`hooks` kullan). `drawTalker` için kendi görünümü olmayan herkes `TABAN`'dan başlar; şehzadenin sakalını oraya ekleme.
- **Yayın:** `npm run build` → `dist/` (git dışında). Yeni js dosyası `sw.js` FILES listesine de yazılır.
