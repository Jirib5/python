// Akşam sofrası (2.34): annenin sofra sonunda anlattıkları (HIKAYE), sorduğu sorular (IKILEM) ve gününü anlatışı (GUNU); scenes.js dinnerScene buradan alır.
// Yalnız söz: scenes.js'i içeri almaz, yoksa dosyalar birbirini bekler.
import { _t } from "./i18n.js";

// ============================================================ sofra: hikâyeler [anlatı, günlük]
export const HIKAYE = [
  [_t("Annen Nasreddin Hoca'nın göle maya çalışını anlatıyor. \"‘Göl yoğurt tutar mı?’ demişler. ‘Ya tutarsa?’ demiş.\"\n\nGülmesi bitince kaşığını sana doğrultuyor: \"Buna herkes güler, oğlum. Ama devlet kuranların hepsi bir göle maya çalmıştır.\""), _t("Annen Nasreddin Hoca'nın göle maya çalışını anlattı.")],
  [_t("\"Bir dilsiz vardı haremde,\" diyor annen. \"Kapıda dururdu, herkes yanında rahat konuşurdu. On yıl sonra bir gün konuştu: tek cümle. O cümleyle üç kişi sürgüne gitti.\"\n\nAnnen kâsesini bırakıyor: \"Susan adama dikkat et.\""), _t("Annen on yıl susan bir dilsizin hikâyesini anlattı.")],
  [_t("Annen iki cariyenin bir ayna için yıllarca küs kaldığını anlatıyor. \"Ayna bir gün düştü, ortadan çatladı. İkisi birer yarısını aldı ve barıştı. Yarım aynada yüz daha küçük görünür, oğlum; kibir de.\""), _t("Annen bir ayna yüzünden küs kalan iki cariyeyi anlattı.")],
  [_t("\"Murad'ın ilk şiirini ben buldum,\" diyor annen. \"Yastığın altında. Bir kediye yazmış. Kedi üç satırda ölüyor, dördüncü satırda diriliyor.\"\n\nGülüyor: \"Sordum, ‘ölmesine dayanamadım’ dedi. Ağabeyin böyledir.\""), _t("Annen ağabeyin Murad'ın bir kediye yazdığı ilk şiiri anlattı.")],
  [_t("Annen bir terzi anlatıyor: padişahın kaftanını bir parmak kısa dikmiş, korkudan üç gün yemek yememiş. \"Deden giydi, aynaya baktı, ‘Demek ki uzamışım’ dedi.\"\n\nSesi yumuşuyor: \"Büyük adam, küçük adamın korkusunu görür.\""), _t("Annen dedenin bir terziyi nasıl affettiğini anlattı.")],
  [_t("\"Manisa'da bir yıl kış hiç bitmedi,\" diyor annen. \"Odun tükendi, sandık kapaklarını yaktık. Baban son sandığa el sürmedi; içinde senin beşiğin vardı.\"\n\nBaşını sallıyor: \"Sen o yıl doğdun. Beşik de duruyor, baban da.\""), _t("Annen doğduğun yılın uzun kışını anlattı.")],
  [_t("Annen Keloğlan'ı anlatıyor: padişahın sorusuna bütün âlimler susunca Keloğlan \"Bilmiyorum\" demiş; padişah ona kese vermiş. \"Âlimler şaşırmış. Padişah da ‘Kırk kişiden bir tek o doğruyu söyledi’ demiş.\""), _t("Annen Keloğlan'ın ‘bilmiyorum’ cevabını anlattı.")],
  [_t("\"Saraya bir fil gelmişti,\" diyor annen. \"Hint'ten hediye. Herkes dişine, hortumuna baktı. Ben bakıcısına baktım. Küçücük bir adam, elinde ince bir dal.\"\n\n\"Fili dal mı tutuyordu sanıyorsun? Fil, dalı tutan eli seviyordu.\""), _t("Annen saraya hediye gelen fili ve bakıcısını anlattı.")],
  [_t("Annen parmağıyla tuzun üstüne bir çizgi çekiyor: \"Eskiden iki komşu bey varmış, sınır diye bir dereyi kavga etmişler. Dere bir gece yatağını değiştirmiş. İkisi de sabah kalkmış, kavga edecek yer bulamamış.\"\n\n\"Ne yapmışlar?\" diyorsun. \"Köprü,\" diyor annen."), _t("Annen dere için kavga eden iki beyi anlattı.")],
  [_t("\"Kethüda Hatun gençken çok güzel şarkı söylerdi,\" diye fısıldıyor annen. \"Bir gece sesi avluya taşmış, nöbetçiler uyumuş. Ertesi gün şarkı yasaklandı.\"\n\nGöz kırpıyor: \"Bazen hamamda hâlâ söyler. Duymadın say.\""), _t("Annen Kethüda Hatun'un gençliğindeki şarkısını anlattı.")],
  [_t("Annen bir satranç ustasını anlatıyor: herkesi yenermiş, bir çocuğa yenilmiş. \"‘Nasıl oldu?’ demişler. ‘Çocuk kazanmak istemiyordu,’ demiş, ‘oynamak istiyordu. Ne yapacağını bilemedim.’\""), _t("Annen bir çocuğa yenilen satranç ustasını anlattı.")],
  [_t("\"Bir yıldız vardır,\" diyor annen, \"gemiciler ona ‘yalnız’ der. Hiçbir takıma girmez, ama yolunu kaybeden hep onu arar.\"\n\nPencereye bakıyor: \"Ben de gemide onu buldum. Bu akşam da orada.\""), _t("Annen gemicilerin yalnız yıldızını anlattı.")],
];

// ============================================================ sofra: annenin soruları
export const IKILEM = [
  { q: _t("\"Bir sır ağzından kaçsa, önce kime gidersin?\""), a: [
    [_t("\"Sırrın sahibine.\""), { cesaret: .3 }, _t("Annen yavaşça başını sallıyor: \"En zor kapı orasıdır. Ama bir tek o kapıdan geri dönülür.\"")],
    [_t("\"Duyana. Susmasını isterim.\""), { ikna: .3 }, _t("Annen gülümsüyor: \"O zaman iki kişiye borçlanırsın, oğlum. Biri sır için, biri susmak için.\"")],
    [_t("\"Kimseye. Belki fark etmezler.\""), { sabir: .2 }, _t("Annen kaşığını bırakıyor: \"Sarayda fark etmeyen yoktur. Yalnız söylemeyen vardır.\"")]] },
  { q: _t("\"Sofrada tek ekmek kalsa, bir tarafta aç bir asker, bir tarafta aç bir çocuk… Kime?\""), a: [
    [_t("\"Çocuğa.\""), { sosyal: .3 }, _t("\"Asker de öyle derdi,\" diyor annen. \"Bunu bilen, askeri de kazanır.\"")],
    [_t("\"İkiye bölerim.\""), { siyasi: .3 }, _t("Annen gülüyor: \"İkisi de yarı aç kalkar, ikisi de sana kızmaz. Vezirler böyle yapar.\"")],
    [_t("\"Üçüncü bir ekmek bulmaya giderim.\""), { cesaret: .2, dayaniklilik: .2 }, _t("Annen başını yana eğiyor: \"Baban da böyle söylerdi. Bazen gerçekten bulurdu.\"")]] },
  { q: _t("\"Haksız olduğunu bilsen ama herkes seni alkışlasa, ne yaparsın?\""), a: [
    [_t("\"Alkışı durdururum.\""), { cesaret: .4 }, _t("Annen uzun süre sana bakıyor: \"Bunu yapanı bir kez gördüm. Bir daha hiç yalnız bırakmadılar.\"")],
    [_t("\"Susarım, sonra düzeltirim.\""), { siyasi: .3 }, _t("\"Sonra,\" diyor annen, \"sarayın en kalabalık odasıdır. Herkes oraya bir şey bırakır.\"")],
    [_t("\"Demek ki haklıyım, derim.\""), { sosyal: .2 }, _t("Annen gülmüyor: \"İşte tahtın en tatlı zehri bu, oğlum. İlk yudumu burada içtin; ikincisini içme.\"")]] },
  { q: _t("\"Düşmanın kapına yaralı gelse?\""), a: [
    [_t("\"Yarasını sararım, sonra konuşuruz.\""), { sosyal: .3, sabir: .1 }, _t("Annen elini yanağına koyuyor: \"Sardığın yara, imzaladığın barıştan sağlamdır.\"")],
    [_t("\"Kılıcını alır, içeri alırım.\""), { gozlem: .3 }, _t("\"Hem merhamet hem akıl,\" diyor annen. \"İkisi aynı eve sığıyorsa o ev ayakta kalır.\"")],
    [_t("\"Kapıyı açmam.\""), { siyasi: .2 }, _t("Annen bir an susuyor: \"Güvenli. Ama kapının ardında ne kaldığını bütün gece düşünürsün.\"")]] },
  { q: _t("\"Bir dileğin olsa, ama bedelini başkası ödese?\""), a: [
    [_t("\"O zaman dilemem.\""), { sabir: .3 }, _t("Annen gözlerini kapatıp açıyor: \"Bunu tahtta da söyle, oğlum. Orada her dileğin bedelini başkası öder.\"")],
    [_t("\"Bedelini sorarım.\""), { zeka: .3 }, _t("\"Aferin,\" diyor annen. \"Sormayan çok ağlatır.\"")],
    [_t("\"Kim ödeyecek, önce ona sorarım.\""), { sosyal: .3, siyasi: .1 }, _t("Annen şaşırıyor: \"Bunu bana hiç kimse söylemedi.\" Bir süre kâsesine dokunmuyor.")]] },
  { q: _t("\"Bir gün herkes senden korksa, sevinir misin?\""), a: [
    [_t("\"Hayır. Kimse doğruyu söylemez olur.\""), { zeka: .3 }, _t("Annen derin bir nefes alıyor: \"Bunu bilen şehzade az, unutmayan padişah daha az.\"")],
    [_t("\"Biraz. Korku düzen getirir.\""), { siyasi: .3 }, _t("\"Getirir,\" diyor annen. \"Ama korkanlar bir gün bir araya gelir. O gün düzen gider.\"")],
    [_t("\"Sen de mi korkardın?\""), { sosyal: .4 }, _t("Annen kaşığını düşürüyor. Sonra saçını düzeltiyor: \"Senden değil. Senin için.\"")]] },
];

// ============================================================ sofra: "Annene gününü sor" için yeni cevaplar (her havada)
export const GUNU = [
  _t("\"Bugün sandıkları havalandırdık,\" diyor annen. \"Güveler babanın eski kaftanını yemiş, yenisine dokunmamış. Güvenin bile zevki var.\""),
  _t("Annen parmağındaki mürekkebi gösteriyor: \"Üç mektup yazdım, ikisini yırttım. Yırttıklarım daha doğruydu.\""),
  _t("\"Bir cariye bugün ilk kez Türkçe rüya görmüş,\" diyor annen. \"Sabah koşup anlattı. Ona bir çift küpe verdim. O günü ben de hatırlarım.\""),
  _t("Annen gülmemeye çalışıyor: \"Kethüdayla kedi bugün aynı mindere oturmak istedi. Üç saat sürdü. Kedi kazandı.\""),
  _t("\"Bugün kimse benden bir şey istemedi,\" diyor annen. \"Ne güzel, diyeceksin. İnsan ürküyor, oğlum; istemeyen ya mutludur ya plan yapar.\""),
  _t("Annen bileğini ovuyor: \"Bütün öğleden sonra nakış işledik. En küçük kız benimkinden güzel yaptı. Söyledim, ağladı. Yarın iki katını isterim ondan.\""),
];
