// Büyük olaylarda her şehzadenin kendi cevabı: Korkud okuduğundan, Ahmed gönülden, Orhan dobra, Yakub gördüğünden konuşur.
// Seçenek yalnız o ad seçiliyken görünür; düğmede kendi yüzü ve lakabı durur (kendi.js). Olayın öteki yolları dördü için de aynıdır.
// ekle(olay, düğüm, { Ad: { t: düğme, r: karşılık, next | c: ardından gelen düğüm, tr, min, kind, fx, ani: [günlük satırı, etiketler], itb: [n, sebep] } })
import { _t } from "./i18n.js";
import { S, journal, addCounter, counter } from "./state.js";
import { changeRel } from "./sim.js";
import { addItibar } from "./horse.js";
import { benKim } from "./sehzadeler.js";
import { EVT, olayDurum as st, adil } from "./events.js";

function ekle(olay, dugum, L) {
  const n = EVT[olay].n;
  for (const ad in L) {
    const { r, next, c, ani, itb, fx, ...o } = L[ad], k = "kendi_" + dugum + "_" + ad;
    n[k] = { t: r, next, c, fx: () => { if (itb) addItibar(...itb); if (ani) journal(ani[0], ani[2] || "olay", ani[1]); } };
    n[dugum].c.unshift({ ...o, to: k, kendi: ad, if: () => benKim() === ad && !st(olay)[k], fx: () => { st(olay)[k] = 1; if (fx) fx(); } });
  }
}
const kin = n => { if (n > 0 || counter("sipahi_kin") > 0) addCounter("sipahi_kin", n); };
const yara = n => { S.p.health = Math.max(0, S.p.health - n); };

// ---------------------------------------------------------- babanın divanı: tohumluğunu yiyen köy
const DIVANDA = { min: 90, busy: _t("Divanı dinliyorsun"), next: "son" };
ekle("babadivan", "start", {
  Korkud: { ...DIVANDA, t: _t("\"Nizamülmülk yazar, baba: darda kalan köylüye tohum ödünç verilir ki yurdunu bırakıp gitmesin.\""),
    r: _t("Kâtibin kalemi duruyor; başını kaldırıp sana bakıyor. Baban bıyığını sıvazlıyor: \"On altı yaşında Nizamülmülk! Doğru yazmış. Ama kitap tohumu tarlaya atmaz, oğlum. Hasat vakti deftere sen bakacaksın.\" Bayram Ağa'ya dönüyor: \"Ambardan yüz kile tohumluk; hasatta geri alınsın.\""),
    tr: { zeka: .4, siyasi: .4 }, fx: () => { changeRel("baba", "saygi", 4); addCounter("baba_divan_iyi"); } },
  Ahmed: { ...DIVANDA, t: _t("\"Köyün ihtiyarı kapıda bekliyor, baba. Önce onu çağıralım; kaç kile lazım, kendisi söylesin.\""),
    r: _t("Baban kaşını kaldırıyor, sonra eliyle işaret ediyor. Köyün ihtiyarı külahını göğsüne bastırıp içeri giriyor: \"Yüz kile yeter, devletlim. Fazlasını istemek harama girer.\" Baban başını sallıyor: \"Yüz kile verilsin, hasatta geri alınsın.\" İhtiyar çıkınca baban sana eğiliyor: \"Başkası iki yüz isterdi. Adam yerine konan yalan söylemiyor. Aferin.\""),
    tr: { sosyal: .5, siyasi: .3 }, fx: () => { changeRel("baba", "sevgi", 2); changeRel("baba", "saygi", 2); addCounter("baba_divan_iyi"); } },
  Orhan: { ...DIVANDA, t: _t("\"Verin ambarın anahtarını baba, tohumu bugün ben götüreyim!\""),
    r: _t("Divanda bir sessizlik, sonra baban kahkahayı basıyor: \"Duydunuz mu? Biz oturmuş konuşuyoruz, o eyer vuruyor!\" Gülmesi geçince sesi yumuşuyor: \"Acelen yerinde. Güz yağmuru beklemez. Bayram Ağa, yüz kile tohumluk bu akşam yola çıksın, hasatta geri alınsın. Arabaların başında şehrin kapısına kadar bizim aslan gitsin.\""),
    tr: { cesaret: .5, siyasi: .2 }, fx: () => { changeRel("baba", "sevgi", 4); addCounter("baba_divan_iyi"); } },
  Yakub: { ...DIVANDA, t: _t("\"Kıtlık üç köyü vurdu, tohumunu yalnız biri yedi. Neden o, baba?\""),
    r: _t("Kimse konuşmuyor. Baban yavaşça Bayram Ağa'ya dönüyor. Ağa sakalını çekiştiriyor: \"O köyün ambar kâhyası baharda değişti, devletlim…\" Babanın sesi soğuyor: \"Köye ambardan tohumluk verilsin, hasatta geri alınsın. Kâhya da yarın karşıma gelsin.\" Sonra yalnız senin duyacağın bir sesle ekliyor: \"Herkes cevap verdi, oğlum. Soruyu bir tek sen sordun.\""),
    tr: { gozlem: .5, siyasi: .3 }, fx: () => { changeRel("baba", "saygi", 3); changeRel("baba", "guven", 2); addCounter("baba_divan_iyi"); } },
});

// ---------------------------------------------------------- bahçedeki derviş
const DERVIS = { min: 5, kind: "sosyal", busy: _t("Dervişi dinliyorsun"), next: "b1" };
ekle("dervis", "start", {
  Korkud: { ...DERVIS, t: _t("\"Olur. Ama önce ben bir tane sorayım, derviş baba.\""),
    r: _t("Dervişin kaşları kalkıyor; gözleri hâlâ kapalı. \"Dili yok, konuşur; ayağı yok, bin yıl yürür. Nedir?\" diyorsun. Derviş hiç düşünmeden gülüyor: \"Kitap. Bir zamanlar çok okurdum, şehzade. Şimdi okuyanı dinliyorum.\" Asasını dizine vuruyor: \"Sıra bende.\""),
    tr: { zeka: .3 } },
  Ahmed: { ...DERVIS, t: _t("\"Aç mısın, derviş baba? Önce bir tas çorba, sonra bilmece.\""),
    r: _t("Dervişin yüzü aydınlanıyor: \"Kırk kapı dolaştım, şehzade. Hepsi sırrımı sordu; karnımı soran ilk sensin.\" Bahçedeki çırak mutfağa koşuyor, dumanı tüten bir tasla dönüyor. Derviş son yudumu içip bıyığını siliyor: \"Karnı tok derviş kolay sorar derler. Yalan. Dinle.\""),
    tr: { sosyal: .4 }, fx: () => changeRel("bostanci", "sevgi", 1) },
  Orhan: { ...DERVIS, t: _t("\"Korkan kim? Sor, üçünü de bileyim!\""),
    r: _t("Derviş gülüyor: \"İşte bu ses korkmuyor. Ama ayakların daha durmadı, şehzade; sanki bilmece kaçacak.\" Asasının ucuyla yanındaki toprağı gösteriyor: \"Otur. Oturmayı bilen üçünü de bilir.\" Homurdanarak oturuyorsun."),
    tr: { cesaret: .2, sabir: .2 } },
  Yakub: { ...DERVIS, t: _t("\"Gözlerin kapalı, yine de geldiğimi bildin. Önce onu anlat.\""),
    r: _t("Derviş bir an duruyor. \"Herkes sırrımı sorar, sen kulağımı sordun.\" Elini çakılların üstünde gezdiriyor: \"Hizmetkârın adımı telaşlıdır, askerinki sert. Seninki üç kez durdu, şehzade. Korkudan sandım. Değilmiş; bakıyormuşsun.\" Gülümsüyor: \"Böylesine bilmece sormak zordur. Yine de sorayım.\""),
    tr: { gozlem: .4 } },
});

// ---------------------------------------------------------- arzuhal divanı: ark, öşür, rüşvet
ekle("divan", "su", {
  Korkud: { t: _t("\"Fıkıh kitabında yeri var: yukarıdaki tarlasını sular, sonra suyu salar. Kesip tutamaz.\""), min: 15, tr: { siyasi: .4, zeka: .3 }, next: "vergi",
    r: _t("Kâtip başını hızla kaldırıyor. Bayram Ağa ona bakıyor: \"Öyle mi?\" Kâtip yutkunuyor: \"Harfi harfine öyle, ağam.\" Yukarı köyün ağası bir şey diyecek oluyor, diyemiyor. Aşağı köyün ihtiyarı ellerini göğe açıyor: \"Suyun da kitabı varmış!\""),
    itb: [1, _t("Kitaptan hüküm verdin:")], fx: () => adil() },
});
ekle("divan", "vergi", {
  Ahmed: { t: _t("\"Gel, otur bacım. Önce çocuğun karnı doysun, sonra konuşuruz.\""), min: 15, kind: "sosyal", tr: { sosyal: .5, siyasi: .2 }, next: "rusvet",
    r: _t("Mutfaktan süt ve ekmek geliyor. Çocuk yerken kadının dili çözülüyor: \"Yalnız benden almadı, şehzadem. Kapıda altı komşum daha var; korkudan giremiyorlar.\" Altısı da içeri alınıyor, altısı da aynı şeyi söylüyor. Hızır Bey artık sıkılmış görünmüyor; alnında ter var. Bayram Ağa sakin: \"Yedi ağız bir söylüyor, bey. Fazlası bu hafta geri verilecek.\""),
    itb: [1, _t("Kadının derdini dinledin:")], fx: () => adil() },
  Orhan: { t: _t("\"Kılıcını kapıya bırak, Hızır Bey. Bu halının üstünde bu kadınla birsin.\""), min: 10, kind: "sosyal", tr: { cesaret: .5, siyasi: .2 }, next: "rusvet",
    r: _t("Hızır Bey'in eli kabzada donuyor. Kimse nefes almıyor. Sonunda kılıcını çözüp muhafıza uzatıyor; kılıçsız, bir anda küçülmüş gibi. \"Fazlasını yarın gönderirim,\" diyor yere bakarak. \"Bugün,\" diyorsun. Kese akşam ezanından önce kadının avucunda. Bayram Ağa fısıldıyor: \"Babanızı görür gibi oldum. Ama sipahi bunu unutmaz, şehzadem.\""),
    itb: [2, _t("Sipahiye diklendin:")], fx: () => { adil(); kin(1); } },
});
ekle("divan", "rusvet", {
  Yakub: { t: _t("\"Bu kesenin ağzında iki mühür var. Öteki kimin, ağa?\""), min: 5, tr: { gozlem: .5, siyasi: .3 }, next: "bitti",
    r: _t("Tüccarın gülüşü yüzünde donup kalıyor: \"Yanlış… yanlış görmüşsünüz, şehzadem.\" Keseyi kuşağına geri sokup kalabalığa karışıyor. Bayram Ağa yanına geliyor: \"Ne gördünüz?\" \"Un kapanı emininin mührünü,\" diyorsun. Bayram Ağa'nın kaşları çatılıyor: \"Demek narhı yükseltmek isteyen bir kişi değilmiş. Gerisi bende, şehzadem.\""),
    itb: [1, _t("Rüşvetin ucunu buldun:")], ani: [_t("Rüşvet kesesindeki ikinci mührü tanıdın: un kapanının emini de işin içindeymiş."), ["siyaset"]], fx: () => adil() },
});

// ---------------------------------------------------------- gece, ahırda yakalanan çocuk
ekle("hirsiz", "start", {
  Ahmed: { t: _t("\"Üşümüşsün sen. Gel, önce şu ateşin başına otur.\""), min: 10, kind: "sosyal", busy: _t("Çocuğu dinliyorsun"), tr: { sosyal: .4 }, next: "neden",
    r: _t("Omuzlarına Seyis Hasan'ın keçesini atıyorlar. Çocuk ellerini ateşe uzatıyor; titremesi durunca gözleri doluyor. Kimse sormadan konuşmaya başlıyor.") },
  Orhan: { t: _t("\"Yularını çözdüğün ata binebiliyor musun? Göster!\""), min: 10, kind: "sosyal", busy: _t("Çocuğu dinliyorsun"), tr: { cesaret: .3, binicilik: .2 }, next: "neden",
    r: _t("Seyis Hasan'ın ağzı açık kalıyor. Çocuk bir an sana bakıyor, sonra eyersiz Kırat'ın sırtına tek hamlede atlıyor; avluda bir tur atıp tam önünde duruyor. Kapı açıktı. \"Kaçabilirdin,\" diyorsun. Yere atlayıp yuları eline bırakıyor: \"Kaçsaydım bütün obaya hırsız derlerdi.\"") },
  Yakub: { t: _t("\"Ayağındaki çamur kırmızı. Sen bu şehirden değilsin.\""), min: 10, kind: "sosyal", busy: _t("Çocuğu dinliyorsun"), tr: { gozlem: .5 }, next: "neden",
    r: _t("Çocuk ayaklarına bakıp parmaklarını büzüyor. \"Kızıl toprak yalnız Murat Dağı'nın eteğinde olur. İki gün yürümüşsün. At hırsızı yürümez, başka bir atla gelir,\" diyorsun. Dudağı titriyor: \"Hırsız değilim ben. Başka yol bulamadım.\"") },
});
ekle("hirsiz", "neden", {
  Korkud: { t: _t("\"Hazret-i Ömer kıtlık yılında hırsızın elini kesmedi. Bu da kıtlık yılı.\""), min: 5, kind: "sosyal", tr: { zeka: .3, sosyal: .3 },
    r: _t("Seyis Hasan'ın eli çocuğun yakasından düşüyor: \"Kitap böyle diyorsa…\" Köşedeki yaşlı yük beygirini gösterip diyorsun ki: \"Onu al, baharda geri getir. Adını da deftere yazdır: ödünç.\" Kerem adını ilk kez yazılı görüyor; parmağıyla harflere dokunuyor: \"Getireceğim, şehzadem. Bak, burada yazıyor.\""),
    ani: [_t("Gece ahırda yakalanan Yörük çocuğu Kerem'e yaşlı bir yük beygirini ödünç verdin; baharda geri getirecek.")], fx: () => { addCounter("yoruk_cocuk"); changeRel("hoca", "saygi", 1); } },
});

// ---------------------------------------------------------- Tebrizli tüccar
ekle("satranc", "start", {
  Yakub: { t: _t("Tahtaya değil, Ferruh'un ellerine bak"), min: 5, tr: { gozlem: .5 }, busy: _t("Oyunları izliyorsun"), c: "izle",
    r: _t("İyi bir hamleden önce sakalına dokunuyor. Tuzak kurunca elini hemen çekiyor, sanki taş sıcakmış gibi. Ferruh başını kaldırıyor: \"Oyuna bakmıyorsunuz, şehzadem.\" \"Bakıyorum,\" diyorsun."),
    fx: () => { st("satranc").izledi = 1; } },
});
const FERRUH = { min: 10, kind: "sosyal", busy: _t("Ferruh'u dinliyorsun"), c: "sonuc" };
ekle("satranc", "sonuc", {
  Korkud: { ...FERRUH, t: _t("\"Firdevsî, satrancı Hint'ten bir elçinin getirdiğini yazar. Siz de Şehname okur musunuz, Hâce?\""),
    r: _t("Ferruh taşları bırakıyor; gözleri parlıyor: \"Kütahya'da Firdevsî! Babam beni onunla uyuturdu, şehzadem.\" Sesini alçaltıyor: \"Şahımızın sarayında bir Şehname var; ustalar başında yirmi yıl çalıştı, içinde iki yüz elli sekiz resim. Bir kez, bir kapı aralığından gördüm. O günden beri hiçbir mal gözüme güzel görünmüyor.\""),
    tr: { zeka: .5, sosyal: .2 }, ani: [_t("Tebrizli tüccardan duydun: Şah Tahmasb'ın sarayında iki yüz elli sekiz resimli bir Şehname varmış."), ["kitap"], "duyulan"] },
  Ahmed: { ...FERRUH, t: _t("\"Tebriz'i özlüyor musun, Hâce?\""),
    r: _t("Ferruh'un eli şahın üstünde kalıyor: \"On iki yıldır yoldayım, şehzadem. Bana malın fiyatını sormayan ilk sizsiniz.\" Gülümsüyor ama gözleri uzakta: \"Evimin avlusunda bir iğde ağacı var; çiçek açınca bütün sokak kokar. Kızım yazar: 'Baba, iğde açtı.' Ben o mektubu üç ay sonra, kar altında okurum.\""),
    tr: { sosyal: .6 }, ani: [_t("Tebrizli tüccar Ferruh'la memleketini konuştun; avlusundaki iğde ağacını anlattı.")] },
  Orhan: { ...FERRUH, t: _t("\"Dedem Tebriz'e kaç kez girdi, Hâce?\""),
    r: _t("Muhafızlar bıyık altından gülüyor. Ferruh üç parmağını kaldırıyor: \"Üç kez, şehzadem. Üçünde de şehri boş buldu. Şahımız kılıçla değil, boş ambarla savaşır: ekini yakar, kuyuyu kapatır, çekilir. Gerisini kış halleder.\" Omuz silkiyor: \"On bir yıl önce Amasya'da barış yazıldı da herkes evine döndü. Boş şehirle kim ne kadar dövüşsün?\""),
    tr: { siyasi: .5, cesaret: .2 }, ani: [_t("Tebrizli tüccardan duydun: deden Tebriz'e üç kez girmiş, üçünde de şehri boş bulmuş; Şah ekini yakıp çekilirmiş."), ["siyaset"], "duyulan"] },
});

// ---------------------------------------------------------- İstanbul'dan gelen ulak
ekle("ulak", "start", {
  Ahmed: { t: _t("\"Önce su, sonra çorba. Mektup bir yere kaçmıyor.\""), min: 10, kind: "sosyal", busy: _t("Ulağı dinliyorsun"), tr: { sosyal: .5, siyasi: .2 }, c: "start",
    r: _t("Ulak tası iki eliyle tutuyor: \"Dokuz menzilde at değiştirdim, şehzadem. Kimse su uzatmadı.\" İçtikçe dili çözülüyor: \"Zigetvar düştü. Ama ordu kalkmıyor; padişah hazretlerini kimse görmüyor. Çadırından yalnızca sadrazamın fermanları çıkıyor…\" Birden susuyor, ne söylediğini yeni fark etmiş gibi: \"Bunu benden duymadınız.\""),
    fx: () => { if (!st("ulak").haber) { st("ulak").haber = 1; EVT.ulak.n.haber.fx(); } } },
  Orhan: { t: _t("\"Ver mektubu. İlk menzile kadar ben götürürüm.\""), min: 90, kind: "bedensel", physical: 12, busy: _t("Gece yolunda at sürüyorsun"), tr: { cesaret: .6, binicilik: .5 },
    r: _t("Muhafızbaşı itiraz edecek oluyor; sen çoktan üzengidesin. Arkanda iki atlı, önünde karanlık yol. Kırat ilk menzile kadar hiç yavaşlamıyor; mektup orada taze bir ata biniyor.\n\nDöndüğünde avluda tek bir kandil yanıyor; elinde kandille annen bekliyor: \"Bir dahaki sefere bana haber ver.\" Sesi titriyor. Bağırsa daha iyiydi."),
    itb: [2, _t("Mektubu kendin yetiştirdin:")], ani: [_t("İstanbul'dan gelen acil mektubu gece vakti ilk menzile kadar kendin götürdün."), ["siyaset"]],
    fx: () => { changeRel("sokollu", "sevgi", 4); changeRel("sokollu", "guven", 6); changeRel("anne", "korku", 3); S.w.horse.bond = Math.min(100, S.w.horse.bond + 2); } },
  Yakub: { t: _t("\"Kuşağında ikinci bir kâğıt var. O kime?\""), min: 5, kind: "sosyal", busy: _t("Ulağı dinliyorsun"), tr: { gozlem: .6, siyasi: .2 }, c: "start",
    r: _t("Ulağın eli kuşağına gidiyor, sonra düşüyor: \"Gözünüzden bir şey kaçmıyor, şehzadem…\" Katlanmış küçük bir kâğıt uzatıyor; ablan İsmihan annene bir satır yazmış: \"Paşa her hafta mektup yollardı. On gündür tek satır yok.\" Kâğıdı geri katlıyorsun. Bir sadrazam neden karısına yazmayı keser?"),
    ani: [_t("Ulağın kuşağındaki ikinci kâğıdı gördün: Sokollu Paşa on gündür ablan İsmihan'a tek satır yazmamış."), ["sir", "siyaset"], "duyulan"] },
});
ekle("ulak", "ac", {
  Korkud: { t: _t("\"Bu ebced. Harflerin sayısı ezberimde.\""), min: 5, busy: _t("Şifreyi çözüyorsun"), tr: { zeka: .6, siyasi: .2 }, c: "cozum",
    r: _t("Kâğıda bir kez bakıyorsun; harfler kendiliğinden yerine oturuyor. Ulak ağzı açık seni seyrediyor: \"Paşanın kâtibi bunu yazarken yarım saat ter döktü, şehzadem.\" Kâğıtta iki kelime var: \"Kırk gün. Sabır.\" Neyi kırk gün saklayacaklar? İçin ürperiyor."),
    fx: () => EVT.ulak.n.cozum.fx() },
});

// ---------------------------------------------------------- çarşıda yangın
const kurtardi = () => { st("yangin").kurtardi = 1; };
ekle("yangin", "carsi", {
  Korkud: { t: _t("\"Keçeleri sirkeye batırın! Kuşatmada ateşi böyle söndürürler!\""), min: 15, kind: "bedensel", physical: 6, tr: { zeka: .7, siyasi: .2 }, next: "sonra",
    r: _t("Keçeciler bir an bakışıyor, sonra dükkânlarına koşuyor. Islak keçeler saçaklara serildikçe alev tıslayıp siniyor. Açılan yoldan iki muhafız dalıp çırağı çıkarıyor. Yaşlı bir keçeci sana dönüyor: \"Kırk yıldır keçe yaparım, şehzadem. Ateş söndürdüğünü bilmezdim.\" \"Ben de bilmezdim, kitapta okudum,\" diyorsun."),
    itb: [2, _t("Yangını keçeyle söndürttün:")], fx: kurtardi },
  Ahmed: { t: _t("\"Garabet! Ben Ahmed! Sesime doğru gel!\""), min: 5, kind: "bedensel", physical: 4, tr: { sosyal: .6, cesaret: .3 }, next: "sonra",
    r: _t("Dumanın içinden cılız bir öksürük geliyor. \"Buradayım! Yürü, az kaldı!\" diyorsun. Adını söyledikçe öksürük yaklaşıyor. Sonunda kapının dibinde küçük, kapkara bir el beliriyor; muhafızla birlikte tutup çekiyorsun. Çocuk boynuna sarılıyor: \"Kapıyı göremedim… Sesinizi gördüm.\""),
    itb: [3, _t("Yangından bir çocuk kurtardın:")], fx: () => { kurtardi(); yara(1); } },
  Orhan: { t: _t("Omuz ver: kapıyı Agop Usta'yla birlikte kır"), min: 5, kind: "bedensel", physical: 10, tr: { cesaret: .7, kuvvet: .4 }, next: "sonra",
    r: _t("Agop Usta sayıyor: \"Bir… iki… üç!\" İlkinde kapı kıpırdamıyor, omzun uyuşuyor. İkincide menteşe inliyor. Üçüncüde kapıyla birlikte içeri düşüyorsunuz. Çocuk tezgâhın altında; Agop Usta onu kucaklıyor, sen ikisini birden dışarı itiyorsun. Arkanızda tavan çöküyor. Agop Usta öksürürken gülüyor: \"Şehzadenin omzu da demirdenmiş!\""),
    itb: [3, _t("Yangından bir çocuk kurtardın:")], fx: () => { kurtardi(); yara(3); changeRel("ferhad", "saygi", 3); } },
  Yakub: { t: _t("\"Herkes kapıya bakıyor. Fırının arkasında hava deliği var!\""), min: 10, kind: "bedensel", physical: 4, tr: { gozlem: .8, siyasi: .1 }, next: "sonra",
    r: _t("Dumanın bir kolu ötekilerin tersine akıyor; demek arkada bir açıklık var. Muhafızbaşı iki adamıyla fırının ardına dolanıyor. Bir taş sökülüyor, sonra bir taş daha; delikten önce duman, sonra isli bir külah çıkıyor. Agop Usta çırağını kucaklıyor: \"O deliği benden başka kimse bilmez. Nereden bildiniz?\" \"Duman söyledi,\" diyorsun."),
    itb: [2, _t("Çıkış yolunu gördün:")], fx: kurtardi },
});

// ---------------------------------------------------------- Sipahi Hızır Bey'in sözü
const KARSILIK = () => addCounter("hakaret_karsilik");
ekle("hakaret", "start", {
  Korkud: { t: _t("\"Fatih on iki yaşında tahta çıktı, Hızır Bey. O da mektep çocuğuydu.\""), min: 5, kind: "sosyal", tr: { zeka: .4, ikna: .3, cesaret: .2 }, next: "son",
    r: _t("Avlu bir an susuyor. Genç bir sipahi dayanamayıp soruyor: \"Sen on iki yaşında ne yapıyordun, Hızır Bey?\" Arkadan biri cevabı yapıştırıyor: \"Kaz güdüyordu!\" Bu kez bütün kahkahalar Hızır Bey'e. Sakalını çiğneyip atını çeviriyor. Meydanın kenarındaki Ferhad Ağa başını eğiyor; bir kitaba ilk kez selam veriyor."),
    itb: [2, _t("Sipahiyi kitapla susturdun:")], fx: () => { KARSILIK(); changeRel("ferhad", "saygi", 2); changeRel("hoca", "saygi", 1); } },
  Ahmed: { t: _t("\"Kuzuyum, doğru. Ama bak, bütün kurtlar durmuş kuzuyu dinliyor!\""), min: 10, kind: "sosyal", tr: { sosyal: .6, ikna: .3 }, next: "son",
    r: _t("Önce muhafızlar gülüyor, sonra sipahiler. Hızır Bey bıyığını ısırıyor ama dudağının kenarı çoktan kıvrılmış: \"Dili süt dişinden keskinmiş.\" Yanına gidip atının boynunu okşuyorsun, adını soruyorsun. \"Bulut,\" diyor duraksayarak. On dakika sonra sipahilerle at konuşuyorsun; alay kimsenin aklında değil."),
    itb: [2, _t("Alayı şakaya çevirdin:")], fx: () => { KARSILIK(); kin(-1); changeRel("ferhad", "saygi", 2); } },
  Orhan: { t: _t("\"İn atından, Hızır Bey. Güreşelim. Burada, şimdi.\""), min: 20, kind: "bedensel", physical: 12, busy: _t("Hızır Bey'le güreşiyorsun"), tr: { cesaret: .8, dayaniklilik: .4 }, next: "son",
    r: _t("Hızır Bey gülerek kaftanını atıyor. İlkinde sırtın taşlara yapışıyor. Kalkıyorsun. İkincide yine; yine kalkıyorsun, kaşındaki eski iz kanıyor. Üçüncüde artık kimse gülmüyor. Dördüncü kez doğrulduğunda Hızır Bey elini uzatıyor: \"Yeter, şehzadem. Kalkmayı bu kadar bilen kuzu olmaz.\" Ferhad Ağa bir şey demiyor, ama kaşını kendi mendiliyle siliyor."),
    itb: [3, _t("Düştün, kalktın, yılmadın:")], fx: () => { KARSILIK(); kin(-1); yara(3); changeRel("ferhad", "saygi", 5); changeRel("ferhad", "sevgi", 3); } },
  Yakub: { t: _t("\"Dün gece aşağı ambardan altı araba çıktı, Hızır Bey. Saydım.\""), min: 5, kind: "sosyal", tr: { gozlem: .5, siyasi: .4, cesaret: .2 }, next: "son",
    r: _t("Bunu usulca söylüyorsun; yalnız o duyuyor. Gülüşü dudağında kalıyor, gözü ambarın kapısına kayıyor. \"Yanlış görmüşsünüz,\" diyor kısık sesle. \"Olabilir. Belki yediydi,\" diyorsun. Hızır Bey tek söz etmeden atını çeviriyor; sipahiler neden sustuğunu anlamıyor. Akşam Ferhad Ağa merak ediyor: \"Ne dediniz ona, şehzadem?\" \"Bir sayı,\" diyorsun."),
    itb: [1, _t("Sipahiyi tek sözle susturdun:")], fx: () => { KARSILIK(); changeRel("ferhad", "saygi", 2); changeRel("ferhad", "guven", 2); } },
});

// ---------------------------------------------------------- Yörük beyi Karaca Bey
const gonul = () => { st("yoruk").gonul = (st("yoruk").gonul || 0) + 1; };
ekle("yoruk", "start", {
  Korkud: { t: _t("\"Adım Korkud, Bey. Sizin Dede Korkut'tan. Obada hâlâ anlatılır mı?\""), min: 15, kind: "sosyal", busy: _t("Karaca Bey'i dinliyorsun"), tr: { zeka: .3, sosyal: .4 }, c: "start",
    r: _t("Karaca Bey'in kısık gözleri açılıyor: \"Anlatılmaz mı! Kışın, ateşin başında, kopuzla.\" Arkasındaki atlılar da sokuluyor. \"Dedem Korkut der ki, o zamanda bir oğlan baş kesmese, kan dökmese ad koymazlardı. Size adı peşin vermişler, şehzadem.\" Gülüyor: \"Altında ezilmeyin de!\" Bir destan ötekini açıyor, vaktin nasıl geçtiğini anlamıyorsun."),
    fx: gonul },
  Ahmed: { t: _t("\"Obada kaç çocuk var, Bey? Kışlık keçeleri tamam mı?\""), min: 10, kind: "sosyal", busy: _t("Karaca Bey'i dinliyorsun"), tr: { sosyal: .5 }, c: "start",
    r: _t("Karaca Bey şaşırıyor, sonra parmaklarıyla saymaya başlıyor: \"Kırk üç. Bu kış ikisi daha doğacak, Allah izin verirse.\" Duruyor. \"Beyler sürüyü sorar, şehzadem, vergiyi sorar. Çocukları soranı ilk kez görüyorum.\" Arkasındaki en genç atlı dayanamıyor: \"Biri benim! Yani… benim olacak!\" Hepsi gülüyor; sen de."),
    fx: gonul },
});
ekle("yoruk", "dert", {
  Orhan: { t: _t("\"Yarın sürünün önünde ben yürürüm. Kessinler de göreyim o cezayı!\""), tr: { cesaret: .8, siyasi: .2 },
    r: _t("Ertesi sabah sisin içinde üç yüz koyun, kırk deve ve en önde sen. Tarlanın başındaki iki adam önce ellerindeki sopalara, sonra sana bakıyor; sopalar yavaşça iniyor. Hızır Bey o gün ortalıkta görünmüyor. Sürünün sonu geçerken Karaca Bey kemerindeki gümüş saplı bıçağı uzatıyor: \"Yolu kanun da açar, şehzadem. Ama yürüyen daha çabuk açar.\""),
    itb: [2, _t("Göç yolunu yürüyerek açtın:")], ani: [_t("Yörük sürüsünün önünde yürüyüp Hızır Bey'in kapattığı göç yolunu açtırdın. Karaca Bey dostluğunu verdi."), ["siyaset"]],
    fx: () => { adil(); addCounter("yoruk_dost"); kin(1); } },
  Yakub: { t: _t("\"O tarla geçen yıl orada var mıydı, Bey?\""), min: 20, tr: { gozlem: .5, siyasi: .5 },
    r: _t("Karaca Bey başını sallıyor: \"Yoktu. Bu bahar sürdü.\" Öşür defterini açtırıyorsun: o tarla hiçbir sayfada yok. Hızır Bey'e tek cümlelik bir haber gidiyor; ya tarlanın öşrü yazılacak ya yol açılacak. Akşama kalmadan taşlar kaldırılıyor. Karaca Bey sakalını sıvazlıyor: \"Kimse bağırmadı, yol açıldı. Sizden korkulur, şehzadem.\""),
    itb: [1, _t("Yolu sessizce açtırdın:")], ani: [_t("Hızır Bey'in göç yoluna açtığı tarlanın deftere yazılmadığını buldun; yol sessizce açıldı. Karaca Bey dostluğunu verdi."), ["siyaset"]],
    fx: () => { adil(); addCounter("yoruk_dost"); } },
});

// ---------------------------------------------------------- Bursalı müderrisle münazara
const daire = () => EVT.munazara.n.daire.fx();
ekle("munazara", "start", {
  Korkud: { t: _t("\"Kınalızâde'nin dairesiyle, efendim: adaletten başlar, yine adalete döner.\""), min: 5, kind: "sosyal", tr: { zeka: .6, siyasi: .5 }, next: "daire2",
    r: _t("Müderrisin eli havada kalıyor: \"Ahlâk-ı Alâî mi? O kitabın mürekkebi daha iki yıllık!\" Hocan Sinan Efendi öksürüyor; kulakları kızarmış, ama gururdan. Müderris gülerek pes ediyor: \"Asker, hazine, reaya, adalet; biri kopsa hepsi dağılır. Ben bu soruyu akşama kadar sürdürecektim, şehzadem!\""),
    fx: () => { daire(); changeRel("hoca", "saygi", 1); } },
  Ahmed: { t: _t("\"İnsanla, efendim. Kılıcı da kalemi de insan tutar.\""), min: 5, kind: "sosyal", tr: { sosyal: .5, siyasi: .5 }, next: "daire2",
    r: _t("Müderris kaşını kaldırıyor: \"Peki insanı ne tutar?\" \"Gönlü,\" diyorsun. Müderris bir adım yaklaşıyor: \"Gönlü ne kırar?\" \"Haksızlık,\" diyorsun. Müderris susuyor, sonra hocana dönüp gülüyor: \"Adalete arka kapıdan girdi, Sinan Efendi! Biz sabahtan beri ön kapıda itişiyoruz.\""),
    fx: () => { daire(); changeRel("hoca", "sevgi", 2); } },
  Orhan: { t: _t("\"Yürümekle, efendi. Duran devlet yıkılır.\""), min: 5, kind: "sosyal", tr: { cesaret: .3, siyasi: .2 }, c: "kilic",
    r: _t("Hocan gözlerini tavana dikiyor. Müderris ise öne eğiliyor: \"Nereye yürür?\" \"İleri,\" diyorsun. Müderris gülmemek için sakalını tutuyor: \"Güzel. At da ileri yürür, şehzadem, ama akşam yem ister. Yürüyen asker neyle beslenir?\"") },
  Yakub: { t: _t("\"Önce siz söyleyin: hanginiz neyi savunuyor?\""), min: 5, kind: "sosyal", tr: { gozlem: .5, siyasi: .5 }, next: "daire2",
    r: _t("Müderris duraksıyor: \"Ben kılıç dedim. Hocanız adalet dedi.\" Birinden ötekine bakıp diyorsun ki: \"Kılıcı reaya besler, reayayı adalet tutar, adaleti de kılıç korur. Siz aynı daireyi iki ucundan tutmuşsunuz.\" Uzun bir sessizlik. Müderris iç çekiyor: \"Bizi dinlemiş, Sinan Efendi. Biz birbirimizi dinlememişiz.\""),
    fx: () => { daire(); changeRel("hoca", "guven", 2); } },
});
ekle("munazara", "daire2", {
  Ahmed: { t: _t("\"Onu bilsem müderris ben olurdum. Siz anlatın, ikinizi de dinleyeyim.\""), min: 20, kind: "sosyal", busy: _t("Müderrisi dinliyorsun"), tr: { sosyal: .4, siyasi: .3, sabir: .2 },
    r: _t("Müderrisin sesindeki tehlike bir kahkahayla dağılıyor: \"Cevap vermeden kurtulan ilk talebe!\" Hocan belli etmeden derin bir nefes alıyor. İki âlimi uzun uzun dinliyorsun. Çıkarken müderris koluna giriyor: \"Bursa'da medrese kapımız size açık, şehzadem. Soframız da.\""),
    fx: () => { changeRel("hoca", "sevgi", 2); changeRel("hoca", "guven", 2); } },
  Orhan: { t: _t("\"Hangisini çiğnesen başın gider. Bana bu kadarı yeter.\""), min: 5, kind: "sosyal", tr: { cesaret: .4, siyasi: .3 },
    r: _t("Bir sessizlik. Sonra müderris rahleye vuruyor: \"Bu soruya üç cilt şerh yazıldı; bu kadar kısasını okumadım!\" Hocan gözlerini kapatıyor ama gülümsüyor. Çıkarken kulağına eğiliyor: \"Kaba, ama yanlış değil, oğlum. Başka mecliste böyle söyleme.\""),
    itb: [1, _t("Münazarada parladın:")], fx: () => changeRel("hoca", "sevgi", 2) },
  Yakub: { t: _t("\"Bu soruyu bana kim sorduruyor, efendi?\""), min: 5, kind: "sosyal", tr: { siyasi: .6, gozlem: .3 },
    r: _t("Müderrisin gülümsemesi yerinde kalıyor ama gözleri değişiyor: \"Kimse, şehzadem. Yalnızca merak.\" \"Öyleyse bu merak bu odada kalsın,\" diyorsun. Kütüphane bir an kuyu gibi sessiz. Hocan seni kapıya kadar geçirirken elini omzunda biraz uzun tutuyor: \"Bugün en doğru cevabı sen verdin, oğlum. Soru sorarak.\""),
    fx: () => { changeRel("hoca", "guven", 3); changeRel("hoca", "saygi", 2); } },
});

// ---------------------------------------------------------- hazine defterindeki açık
const buldu = () => { st("defter").buldu = 1; };
ekle("defter", "start", {
  Korkud: { t: _t("\"Siyakat okurum, Mehmed Efendi. Bu satırı başka bir el yazmış.\""), min: 15, tr: { zeka: .6, gozlem: .2 }, busy: _t("Defteri inceliyorsun"), c: "incele",
    r: _t("Maliye kâtiplerinin noktasız, karınca ayağı gibi yazısı; kimse bir şehzadenin okuyabileceğini düşünmez. Parmağını satıra koyup diyorsun ki: \"Senin harflerin dik durur. Bunlar sağa yatık. Kasım'ın eli bu.\" Kâtibin rengi yerine geliyor: \"Üç aydır bakıyorum, ben bile görmedim, şehzadem!\" Koşup makbuzları getiriyor: üçü de aynı köyden, üçü de eksik."),
    fx: buldu },
  Ahmed: { t: _t("\"Kaç gecedir uyumuyorsun, Mehmed Efendi? Otur, önce bir nefes al.\""), min: 15, kind: "sosyal", tr: { sosyal: .6, sabir: .2 }, c: "incele",
    r: _t("Kâtip oturur oturmaz omuzları çöküyor: \"Üç gecedir, şehzadem.\" Bir tas su, biraz sessizlik. Sonra kendiliğinden anlatıyor: \"Yazı Kasım'ın; biliyorum. Söylersem Ağa beni kovar diye sustum. Evde dört çocuk var.\" \"Kimse seni kovmayacak,\" diyorsun. Koynundan üç makbuz çıkarıyor; hepsini saklamış."),
    fx: buldu },
  Orhan: { t: _t("\"Sandığı ortaya getirin. Herkesin önünde sayılacak, şimdi!\""), min: 20, tr: { cesaret: .5, siyasi: .3 }, next: "yuzles",
    r: _t("Sandık divanhanenin ortasına konuyor. Akçeler taşın üstüne onar onar diziliyor; herkes susmuş, sayıyor. Üç yüze varmadan bitiyor. O sırada yazıcı Kasım duvar boyunca kapıya kayıyor. \"Kasım!\" diye bağırıyorsun. Donup kalıyor; muhafız kolundan tutunca kuşağından üç makbuz düşüyor."),
    itb: [2, _t("Hazinedeki açığı buldun:")], fx: () => { buldu(); adil(); } },
  Yakub: { t: _t("\"Bu sayfayı kim yazdı? Söyleme, gözünle göster.\""), min: 10, tr: { gozlem: .6, siyasi: .2 }, c: "incele",
    r: _t("Kâtip bir şey demiyor. Ama gözü, bir solukluk bir an, kapının yanındaki boş mindere gidiyor: yazıcı Kasım'ın yeri. \"Kasım bugün nerede?\" diye soruyorsun. Kâtip kekeliyor: \"Hastaymış, şehzadem.\" \"Üç aydır öşür geldiği gün hastalanıyor. Ben de sayıyordum,\" diyorsun. Kâtip yutkunuyor, sonra titreyen eliyle makbuzları önüne seriyor."),
    fx: buldu },
});

// ---------------------------------------------------------- ağabeyin Murad'ın elçisi
ekle("manisa", "start", {
  Korkud: { t: _t("\"Ağabeyim beyit sever. Cevabımı ona gazelle yollayayım, Ağa.\""), min: 20, kind: "sosyal", tr: { zeka: .3, siyasi: .4 },
    r: _t("Annen kalem kâğıt getirtiyor. Hüseyin Ağa sabırsızca bekliyor; sen mısraları ölçe biçe yazıyorsun. Kâğıdı alırken yüzü aydınlanıyor, açıp okuyunca sönüyor: içinde güz, hasret ve bir serçe var; gelip gidenlerden tek ad yok. Elçi gidince annen yaşmağının ardında gülüyor: \"Casusa gazel verdin, oğlum!\""),
    ani: [_t("Murad'ın elçisinin sorularına bir gazelle cevap verdin; içinde kimsenin adı yoktu."), ["murad", "siyaset"]], fx: () => { changeRel("murad", "sevgi", 4); changeRel("murad", "saygi", 2); changeRel("anne", "saygi", 3); } },
  Ahmed: { t: _t("\"Önce sen anlat, Ağa: yeğenim gülmeye başladı mı?\""), min: 15, kind: "sosyal", tr: { sosyal: .5, siyasi: .3 },
    r: _t("Hüseyin Ağa hazırlıksız yakalanıyor: \"Şey… Başladı, maşallah. Geceleri de ağlıyor; ağabeyiniz uyuyamıyor.\" Sen sordukça o anlatıyor: Manisa'nın bağbozumunu, yeni hocayı, sarayın akan damını. Ancak kapıda, kendi sorusuna cevap alamadığını fark ediyor. Annen tespihini bırakıyor: \"Bunu kimden öğrendin?\" \"Senden,\" diyorsun."),
    ani: [_t("Murad'ın elçisini öyle çok konuşturdun ki kendi sorusunu unuttu."), ["murad"]], fx: () => { changeRel("murad", "sevgi", 5); changeRel("anne", "guven", 3); changeRel("anne", "saygi", 2); } },
  Orhan: { t: _t("\"Merak eden kendi gelsin. Söyle ağabeyime, atını alsın, yarışalım.\""), min: 5, kind: "sosyal", tr: { cesaret: .4, sosyal: .3 },
    r: _t("Hüseyin Ağa öksürüyor: \"Sancakbeyi sancağını bırakıp gelemez, şehzadem…\" \"Biliyorum. O yüzden özledim,\" diyorsun. Elçinin yağlı gülümsemesi ilk kez siliniyor: \"Aynen böyle söyleyeceğim.\" O gidince annen sana uzun uzun bakıyor: \"Ya çok açık konuştun ya çok akıllıca. Hangisi, ben bile anlamadım.\""),
    ani: [_t("Murad'ın elçisine ağabeyini özlediğini açıkça söyledin."), ["murad"]], fx: () => { changeRel("murad", "sevgi", 5); changeRel("murad", "guven", 2); changeRel("murad", "saygi", 2); } },
  Yakub: { t: _t("\"Kın yeni, kabza eski. Bu kılıcın önceki sahibi kimdi, Ağa?\""), min: 5, kind: "sosyal", tr: { gozlem: .6, siyasi: .4 },
    r: _t("Hüseyin Ağa'nın gülüşü donuyor: \"Merhum… amcanız Bayezid'in, şehzadem. Bir sandıktan çıkmış.\" Annenin tespihi duruyor. \"Ağabeyim bunu biliyor mu?\" diye soruyorsun. Elçi gözlerini kaçırıyor: \"Sormamıştı.\" \"Öyleyse ona kimin gelip gittiğini anlatırken bunu da söylersin,\" diyorsun. Kapı kapanınca annenin sesi kısık: \"Bir hediye, bir de haber göndermişler. İkisini de gördün.\""),
    ani: [_t("Murad'ın yolladığı kılıcın amcan merhum Bayezid'in kılıcı olduğunu fark ettin."), ["murad", "sir"]], fx: () => { changeRel("anne", "guven", 4); changeRel("anne", "saygi", 2); changeRel("murad", "guven", -1); } },
});
