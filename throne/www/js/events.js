// Büyük olaylar: günlere serpilmiş, seçimli ve dallanan sahneler.
// Her olay belli bir günde (kaçırılırsa ertesi gün de), belli bir yerde ve saatte olur.
// Vakti gelince haber gelir ("Git" / "Sonra"); o yere gidince olay ★ ile seçeneklerde durur.
// Her seçim yeni seçimler doğurur; bazı yollar özellik, bazıları akçe ister.
// Ayrıca her gün tekrar eden iki iş: selamlıkta arzuhal meclisi (siyaset, adil şehzade şöhreti)
// ve kütüphanede Abdi Efendi'nin akıl oyunu (zekâ).
import { PLACES, TRAITS } from "./config.js";
import { S, R, hooks, dayIndex, mod, isBetween, journal, counter, addCounter, flag, setFlag } from "./state.js";
import { changeRel, growTrait, minuteListeners, addFatigue } from "./sim.js";
import { sceneExtras, withGains, goTo } from "./scenes.js";
import { modal } from "./ui.js";
import { pay, akce, earn, ITEM } from "./shop.js";
import { addItibar } from "./horse.js";
import { fmtTime } from "./util.js";

const EV = () => (S.w.events = S.w.events || {});
const st = id => EV()[id] || (EV()[id] = {});
const T = id => S.p.traits[id] || 0;
const c = () => S.w.counters;
const TNAME = Object.fromEntries(TRAITS.map(t => [t.id, t.name]));
const grant = id => { S.w.inv[id] = (S.w.inv[id] || 0) + 1; };
const adil = (n = 1) => addCounter("adalet", n);

// ============================================================ olaylar
// düğüm: { t: metin | () => metin, who, c: [seçenek] } · seçeneği olmayan düğüm olayı bitirir.
// seçenek: { t, to, min, kind, tr: {özellik: artış}, need: [özellik, değer], cost, fx(), if(), main, small, who, busy }
const EVENTS = [
  // ---------------------------------------------------------- 1. gün sabahı: babanın divanı (siyaset)
  { id: "babadivan", day: 0, span: 0, place: "baba", from: 480, to: 600, who: "baba", title: "Babanın divanı",
    invite: `Babanın çavuşu kapında: "Şehzade Selim hazretleri divanda. 'Oğlum da gelsin, dinlesin,' buyurdu."`,
    star: "Babanın divanında otur",
    n: {
      start: { t: `Selamlıkta baban minderinde; yanında kethüda Bayram Ağa ve kâtip Mehmed Efendi. Kapıda köylüler, sipahiler, bir iki tüccar.\n\nBaban seni görünce yanındaki mindere işaret ediyor. Bir süre dinliyorsun; sonra baban sana dönüyor:\n\n"Söğüt'ün bir köyü geçen kış kıtlıkta tohumluk buğdayını yemiş. Şimdi ekecek tohumları yok. Ne yapmalı, oğlum?"`,
        c: [
          { t: `"Sancak ambarından tohumluk ödünç verelim; hasatta geri alırız."`, to: "odunc", tr: { siyasi: .5, zeka: .2 }, fx: () => { changeRel("baba", "saygi", 3); changeRel("baba", "guven", 2); addCounter("baba_divan_iyi"); } },
          { t: `"Tohumluğunu yiyen ceza görmeli; başkalarına ibret olsun."`, to: "ceza", tr: { siyasi: .2 } },
          { t: `"Bu yıl vergilerini affedelim."`, to: "af", tr: { siyasi: .3, sosyal: .2 } },
          { t: `"Bilmiyorum, baba. Siz ne yapardınız?"`, to: "sor", tr: { siyasi: .3, sabir: .2 } },
        ] },
      odunc: { t: `Baban bir an sana bakıyor, sonra Bayram Ağa'ya dönüyor: "Duydun mu? Ambardan yüz kile tohumluk; hasatta geri alınsın." Sana dönerken bıyığının altında bir gülümseme: "Aç köylü ne vergi verir ne asker. Tok köylü ikisini de verir."`, next: "son" },
      ceza: { t: `Baban başını iki yana sallıyor. "Aç adam tohumu da yer, oğlum. Kanun açlığı bilmez ama sancakbeyi bilmeli. Cezayla tarla ekilmez." Bayram Ağa'ya dönüyor: "Ambardan tohumluk verin, hasatta geri alın."`, fx: () => changeRel("baba", "saygi", -1), next: "son" },
      af: { t: `"Affedersen gelecek yıl hazine neyle asker besler?" diyor baban. "Ama iyi niyetin var. Affetme, ödünç ver: tohumluk ödünç verilir, hasatta geri alınır."`, next: "son" },
      sor: { t: `Baban gülüyor: "Bilmediğini söyleyen öğrenir, oğlum." Bayram Ağa'ya dönüyor: "Ambardan tohumluk verin, hasatta geri alınsın." Sonra sana: "Aç köylü ne vergi verir ne asker. Bunu unutma."`, fx: () => changeRel("baba", "sevgi", 2), next: "son" },
      son: { t: `Divan öğleye doğru dağılıyor. Çıkarken baban elini omzuna koyuyor: "Bir gün senin de bir divanın olacak. Dinlemeyi şimdiden öğren."`,
        fx: () => journal(`Babanın divanında oturdun. Baban, kıtlıkta tohumluğunu yiyen köye ambardan ödünç tohum verdirdi: "Aç köylü ne vergi verir ne asker."`, "olay", ["siyaset"]) },
    } },

  // ---------------------------------------------------------- 1. gün: gezgin derviş (zekâ)
  { id: "dervis", day: 0, place: "bahce", from: 840, to: 1080, who: "dervis", title: "Bahçede bir derviş",
    invite: `Bahçıvan Yusuf Usta haber yolladı: bahçe kapısının dibine keçe külahlı, yaşlı bir derviş oturmuş. Gelene geçene bilmece soruyor; bilene bir sır vereceğini söylüyor.`,
    star: "Keçe külahlı derviş bilmece soruyor",
    n: {
      start: { t: `Derviş bir çınarın dibine bağdaş kurmuş; asası dizinde, gözleri kapalı. Ayak sesini duyunca gülümsüyor.\n\n"Şehzade misin? Ayak sesinden belli; acele eder ama korkar. Üç bilmecem var. Bilirsen sana bir sır veririm, bilemezsen bir dua."`,
        c: [
          { t: `"Sor bakalım, derviş baba."`, to: "b1", min: 5, kind: "sosyal", busy: "Dervişi dinliyorsun", main: true },
          { t: `"Bilmece çocuk işidir."`, to: "kibir", small: true },
        ] },
      kibir: { t: `Derviş gülüyor: "Taht da çocuk işidir, şehzade. Büyükler oynar, çocuklar ölür." Asasını alıp kalkıyor; bir daha dönüp bakmıyor.` },
      b1: { t: `"Ak tarlaya kara tohum ekerler; elle ekilir, dille biçilir. Nedir?"`,
        c: [
          { t: "Ekin", to: "b1y", fx: () => { st("dervis").yanlis = 1; } },
          { t: "Yazı", to: "b1d", tr: { zeka: .4 }, fx: () => { st("dervis").dogru = (st("dervis").dogru || 0) + 1; } },
          { t: "Bahar", to: "b1y", fx: () => { st("dervis").yanlis = 1; } },
          { t: "Biraz düşün", to: "b1x", min: 10, tr: { zeka: .2, sabir: .1 }, busy: "Bilmeceyi düşünüyorsun", if: () => !st("dervis").b1x },
        ] },
      b1x: { t: () => { st("dervis").b1x = 1; return T("zeka") >= 11 ? `Ak tarla… bembeyaz bir şey. Kara tohum… küçük, kara, dizi dizi. Hocanın kâğıdı geliyor gözünün önüne, mürekkep, kalem…` : `Ak tarla… kar mı? Kara tohum… Bir türlü oturtamıyorsun. Derviş sabırla bekliyor.`; },
        c: [
          { t: "Ekin", to: "b1y", fx: () => { st("dervis").yanlis = 1; } },
          { t: "Yazı", to: "b1d", tr: { zeka: .3 }, fx: () => { st("dervis").dogru = (st("dervis").dogru || 0) + 1; } },
          { t: "Bahar", to: "b1y", fx: () => { st("dervis").yanlis = 1; } },
        ] },
      b1d: { t: `"Yazı! Kâğıt tarla, mürekkep tohum. Okuyan biçer." Derviş başını sallıyor. "İkincisi:\n\nBiri ak, biri kara; birbirini kovalar. Ne biri yorulur, ne öteki yetişir."`, c: "b2" },
      b1y: { t: `Derviş başını iki yana sallıyor: "Ekini orakla biçerler, dille değil. Cevap yazıydı: kâğıt tarla, mürekkep tohum." Sonra: "İkincisi:\n\nBiri ak, biri kara; birbirini kovalar. Ne biri yorulur, ne öteki yetişir."`, c: "b2" },
      b2c: { c: [
        { t: "Gece ile gündüz", to: "b2d", tr: { zeka: .4 }, fx: () => { st("dervis").dogru = (st("dervis").dogru || 0) + 1; } },
        { t: "Ak at ile kara at", to: "b2y" },
        { t: "Ak koyun ile kara koyun", to: "b2y" },
      ] },
      b2d: { t: `"Gece ile gündüz. Dünya döndükçe kovalarlar." Derviş sesini alçaltıyor. "Üçüncüsü:\n\nHerkes ister, az kişi bulur. Bulan tutamaz, tutan götüremez."`, c: "b3" },
      b2y: { t: `"Gece ile gündüz, şehzade. Atlar yorulur; onlar yorulmaz." Derviş sesini alçaltıyor. "Üçüncüsü:\n\nHerkes ister, az kişi bulur. Bulan tutamaz, tutan götüremez."`, c: "b3" },
      b3c: { c: [
        { t: "Altın", to: "b3y" },
        { t: "Taht", to: "b3t" },
        { t: "Dünya", to: "b3d", tr: { zeka: .5, siyasi: .2 }, fx: () => { st("dervis").dogru = (st("dervis").dogru || 0) + 1; } },
      ] },
      b3t: { t: `Derviş uzun uzun yüzüne bakıyor. "Taht da dünyadandır, şehzade. Ama ben dünyayı sordum. Sen tahtı düşünüyorsun." Bu sözden sonra ikiniz de susuyorsunuz.`, c: "son" },
      b3y: { t: `"Altını bulan tutar da, şehzade; götüremez ama. Cevap dünyaydı."`, c: "son" },
      b3d: { t: `"Dünya!" Derviş ilk kez gözlerini açıyor; gözleri bulutlu, kör. "Bunu bilen, onu tutmaya da kalkmaz belki."`, c: "son" },
      sonc: { c: [
        { t: "Vaat ettiği sırrı iste", to: "sir", if: () => (st("dervis").dogru || 0) >= 2, main: true },
        { t: "Duasını al", to: "dua", if: () => (st("dervis").dogru || 0) < 2 },
        { t: "Ekmek ve iki akçe sadaka ver", cost: 2, to: "sadaka", small: true, if: () => !st("dervis").sadaka },
      ] },
      sir: { t: `Derviş eğilip kulağına fısıldıyor:\n\n"Taht at üstünde kazanılır, kalem ucunda korunur. Atını iyi besle, kalemini iyi tut. Bir de: kapıyı ilk açan değil, kapının anahtarını tutan girer."\n\nSonra asasına dayanıp kalkıyor ve servilerin arasında kayboluyor.`,
        fx: () => { addCounter("dervis_sir"); journal(`Gezgin derviş bir sır verdi: "Taht at üstünde kazanılır, kalem ucunda korunur. Kapının anahtarını tutan girer."`, "olay", ["sir"]); } },
      dua: { t: `Derviş elini başına koyuyor: "Allah zihnini açsın, yolunu aydınlatsın." Asasına dayanıp kalkıyor. "Yine gelirim belki. Belki gelmem."`, fx: () => journal("Bahçede gezgin bir derviş sana bilmeceler sordu ve dua etti.", "olay") },
      sadaka: { t: `Dervişin avucuna iki akçe ve sıcak bir somun bırakıyorsun. Ekmeği öpüp alnına götürüyor: "Veren el, alan elden üstündür. Bunu unutma, şehzade."`, fx: () => { st("dervis").sadaka = 1; changeRel("bostanci", "sevgi", 2); growTrait("sosyal", .2); }, c: "son" },
    } },

  // ---------------------------------------------------------- 2. gün: arzuhal divanı (siyaset)
  { id: "divan", day: 1, place: "baba", from: 570, to: 750, who: "bayram", title: "Arzuhal divanı",
    invite: `Babanın yokluğunda sancağın kethüdası Bayram Ağa selamlıkta arzuhal dinleyecek. Bir çavuş geldi: "Ağa, şehzademiz de teşrif etsin, halk onu görsün, diyor."`,
    star: "Bayram Ağa'nın arzuhal divanına katıl",
    n: {
      start: { t: `Selamlığın önü köylülerle dolu: ellerinde dilekçeler, bellerinde kuşaklar. Kethüda Bayram Ağa minderin yanında ayakta. Babanın minderi boş.\n\nBayram Ağa seni görünce eğiliyor: "Babanızın yerine siz oturun, şehzadem. Halk adaleti bir yüzde görmek ister."`,
        c: [
          { t: "Babanın minderine otur", to: "su", tr: { cesaret: .3 }, fx: () => { st("divan").minder = 1; addItibar(1); }, need: ["cesaret", 10], main: true },
          { t: "Bayram Ağa'nın yanında ayakta dur, dinle", to: "su" },
          { t: `"Bu iş bana büyük."`, to: "kac", small: true },
        ] },
      kac: { t: `Bayram Ağa bir an duraklıyor, sonra eğiliyor. "Nasıl emrederseniz." Arkandan köylülerin fısıltısını duyuyorsun: "Babası olsa otururdu."`, fx: () => growTrait("siyasi", .1) },
      su: { t: () => (st("divan").minder ? `Minder yumuşak ama sırtın kaskatı. Bütün gözler sende.` : `Bayram Ağa minderin kenarına iliştiriyor; sen yanında duruyorsun.`)
          + `\n\nİlk dava: İki köy, Porsuk'tan ayrılan bir ark için kavgalı. Yukarı köyün ağası arkı kesmiş, aşağı köyün bostanları kuruyor.\n\n"Ark bizim toprağımızdan geçer!" diye bağırıyor ağa. Aşağı köyün ak sakallı ihtiyarı sakin: "Su Allah'ın malıdır, ağa."`,
        c: [
          { t: `"Suyu gün aşırı paylaşın."`, to: "su_pay", min: 15, tr: { siyasi: .4, sabir: .2 } },
          { t: `"Tahrir defterine bakalım: ark kimin adına yazılı?"`, to: "defter", min: 20, tr: { siyasi: .5, zeka: .3 }, need: ["zeka", 11], main: true },
          { t: `"Toprak kimin, su onundur."`, to: "su_zalim", min: 10, tr: { siyasi: .2 } },
        ] },
      su_pay: { t: `İki taraf da homurdanıyor ama boyun eğiyor. Bayram Ağa kulağına eğiliyor: "Fena değil, şehzadem. Yarı yarıya razı olan, kavgayı yarıda bırakır."`, fx: () => adil(), next: "vergi" },
      defter: { t: `Kâtip Mehmed Efendi tozlu defteri getiriyor; parmağını satırlarda gezdirip duruyor. "Burada, şehzadem: ark üç yüz yıllık bir vakıf arkıdır. Şartı açık: iki köy suyu ortak kullanacak."\n\nYukarı köyün ağası kızarıyor. Aşağı köyün ihtiyarı ellerini göğe açıyor.`,
        c: [
          { t: `"Vakfın şartı neyse o."`, to: "defter_son", tr: { siyasi: .3 }, fx: () => { adil(); addItibar(1, "Vakfın hakkını gözettin:"); } },
          { t: `"Arkı kesen ağa, kuruyan bostanın zararını ödesin."`, to: "defter_son", tr: { siyasi: .4, cesaret: .2 }, need: ["siyasi", 8], fx: () => { adil(2); addItibar(2, "Zararı ödettin:"); } },
        ] },
      defter_son: { t: `Divanda bir uğultu yükseliyor. Bayram Ağa sana bakıp gülümsüyor: "Babanız defter açtırmayı severdi. Kalem kılıçtan uzun yaşar, derdi."`, next: "vergi" },
      su_zalim: { t: `Yukarı köyün ağası sırıtıyor. Aşağı köyün ihtiyarı başını öne eğip çıkıyor; kapıda bir an duruyor ama bir şey demiyor. Bayram Ağa sessizce bir not alıyor.`, fx: () => addCounter("divan_zalim"), next: "vergi" },
      vergi: { t: `İkinci dava: Esmer yüzlü bir köylü kadın, kucağında çocuğu. "Sipahi Hızır Bey öşrü iki kat aldı, ağam. Kışa ekmeğimiz kalmadı."\n\nHızır Bey kapıda; kılıcının kabzasına dayanmış, sıkılmış bir yüzle bekliyor.`,
        c: [
          { t: "⚔ Sipahiyi huzura çağır, hesap sor", to: "sipahi", min: 10, kind: "sosyal", who: "bayram", tr: { cesaret: .3, siyasi: .2 }, need: ["cesaret", 11], main: true },
          { t: "Kadına kendi kesenden bir kese ver", cost: 10, to: "kese", tr: { sosyal: .3 } },
          { t: "Bayram Ağa'ya bırak", to: "agaya", tr: { siyasi: .1 } },
        ] },
      sipahi: { t: `Hızır Bey içeri giriyor, gönülsüzce eğiliyor. "Kanunnameyi ben mi yazdım, şehzadem? Köylü yalan söyler. Kıtlık var, herkes ağlar."`,
        c: [
          { t: `"Kadı kanunnameye baksın; fazla alındıysa geri verilsin."`, to: "kadi", tr: { siyasi: .5 }, fx: () => { adil(); addItibar(1); } },
          { t: `"Fazlayı bugün geri ver; yoksa tımarını babama yazarım!"`, to: "tehdit", tr: { cesaret: .5, siyasi: .2 }, need: ["cesaret", 13], fx: () => { adil(); addItibar(2, "Sipahiye diklendin:"); addCounter("sipahi_kin"); } },
          { t: `Hızır Bey'in kulağına eğil: "Yarısını geri ver, mesele kapansın."`, to: "pazarlik", tr: { siyasi: .4, sosyal: .2 }, need: ["siyasi", 9] },
        ] },
      kadi: { t: `Ertesi sabah Kütahya kadısının mührüyle bir hüccet geliyor: Fazla alınan öşür geri verilecek. Kadın, kapıda senin için dua etmiş.\n\nHızır Bey'in seni selamlarken başını biraz daha az eğdiğini fark ediyorsun.`, next: "rusvet" },
      tehdit: { t: `Hızır Bey'in yüzü kıpkırmızı oluyor ama keseyi çıkarıp kadının önüne atıyor. Divan buz kesiyor. Kapıdaki sipahiler birbirine bakıyor.\n\nBayram Ağa fısıldıyor: "Doğru yaptınız. Ama sipahi kinini unutmaz, şehzadem."`, next: "rusvet" },
      pazarlik: { t: `Hızır Bey bir an düşünüyor, sonra omuz silkiyor: "Şehzadem hatırına." Kadın ağlayarak elini öpmeye uzanıyor. Kimse kazanmadı, kimse kaybetmedi; ama herkes yüzünü kurtardı.`, fx: () => adil(), next: "rusvet" },
      kese: { t: `Kadın keseyi alıp elini öpüyor. Bayram Ağa kaşlarını kaldırıyor: "Kendi kesenizden adalet olmaz, şehzadem. Sipahi gelecek yıl yine iki kat alır."`, next: "rusvet" },
      agaya: { t: `Bayram Ağa "Bakarız," diyor ve davayı ertesi haftaya bırakıyor. Kadın çocuğunu bağrına basıp çıkıyor.`, next: "rusvet" },
      rusvet: { t: `Divan dağılırken ipek kaftanlı bir tüccar yanına sokuluyor; kuşağından ağır bir kese çıkarıyor.\n\n"Şehzadem, Kütahya'nın narhı pek düşük. Kadı efendiye bir söz söyleseniz de fiyatlar biraz yükselse… Bu da sizin zahmetiniz için."`,
        c: [
          { t: "Keseyi al", to: "aldi", fx: () => { earn(20, "Tüccarın kesesi:"); addCounter("rusvet_aldi"); addItibar(-1); } },
          { t: "Keseyi geri it", to: "itti", tr: { sabir: .2 }, fx: () => addItibar(1) },
          { t: "Tüccarı Bayram Ağa'ya göster", to: "ihbar", tr: { siyasi: .4, cesaret: .2 }, need: ["siyasi", 8], fx: () => { adil(); addItibar(2, "Rüşveti ihbar ettin:"); } },
        ] },
      aldi: { t: `Kese ağır ve sıcak. Tüccar eğilip uzaklaşıyor. Bayram Ağa'nın gözü bir an keseye takılıyor; sonra başka yere bakıyor.\n\nBu akşam annenin sofrasında bu keseden söz etmesen iyi olur.`,
        fx: () => journal("Divandan sonra bir tüccardan narh için rüşvet aldın.", "olay", ["sir"]), next: "bitti" },
      itti: { t: `Keseyi geri itiyorsun. Tüccar bozuluyor, sonra yüzüne bir gülümseme yapıştırıp eğiliyor. Arkandan Bayram Ağa'nın memnun öksürüğünü duyuyorsun.`, next: "bitti" },
      ihbar: { t: `Bayram Ağa tüccarı yakasından tutup muhtesibe gönderiyor. Çarşıda ertesi gün herkes bunu konuşuyor: "Şehzade keseyi geri itmiş, üstelik ihbar etmiş!"`, next: "bitti" },
      bitti: { t: `Bayram Ağa seni kapıya kadar geçiriyor. "Her sabah arzuhal dinlenir, şehzadem. Babanız dönene kadar gelirseniz kapı size açık." Eğilip ekliyor: "Halk adaleti bir kez görünce, hep onu arar."`,
        fx: () => journal("Babanın yokluğunda arzuhal divanına katıldın. Kethüda Bayram Ağa her sabah selamlıkta arzuhal meclisine gelebileceğini söyledi.", "olay", ["siyaset"]) },
    } },

  // ---------------------------------------------------------- 2. gün gecesi: ahırda hırsız
  { id: "hirsiz", day: 1, place: "avlu", from: 1230, to: 1380, who: "kerem", title: "Ahırda hırsız",
    invite: `Ahırın oradan bir gürültü geliyor: bir at kişniyor, Seyis Hasan'ın sesi yükseliyor: "Hırsız! Tutun!" Muhafızlar yakaladıkları birini avluya, kapının önüne getiriyor.`,
    star: "Seyis Hasan bir at hırsızı yakaladı",
    n: {
      start: { t: `Avlunun ortasında, fenerin ışığında Seyis Hasan bir çocuğu yakasından tutmuş: on üç yaşlarında, yalınayak, saçı başı saman içinde. Kırat'ın yularını çözerken yakalanmış.\n\nÇocuk kurtulmaya çalışmıyor bile; yalnızca sana bakıyor.`,
        c: [
          { t: `"Neden çaldın?"`, to: "neden", min: 10, kind: "sosyal", tr: { sosyal: .2, gozlem: .1 }, busy: "Çocuğu dinliyorsun", main: true },
          { t: "⚔ Kim gönderdi seni? (kapıya bak)", to: "kim", tr: { cesaret: .3, gozlem: .2 }, need: ["cesaret", 11] },
          { t: `"Muhafızları çağır!"`, to: "muhafiz" },
        ] },
      kim: { t: () => T("gozlem") >= 11
          ? `Çocuğun gözü bir an avlu kapısına kayıyor. Dışarıda, duvarın dibinde iki gölge kıpırdıyor, sonra koşmaya başlıyor! "Muhafız! Kapıda iki kişi!" diye bağırıyorsun.\n\nMuhafızlar meşalelerle çıkıyor; birini duvarın dibinde yakalıyorlar. Kütahya'nın bilinen at hırsızlarından biri.`
          : `Çocuk titriyor: "Kimse… kimse göndermedi." Dışarıda bir şey kıpırdıyor gibi ama karanlıkta seçemiyorsun.`,
        fx: () => { if (T("gozlem") >= 11) { st("hirsiz").cete = 1; addItibar(1, "At hırsızını yakalattın:"); } },
        c: [{ t: `Çocuğa dön: "Şimdi anlat."`, to: "neden" }] },
      neden: { t: () => (st("hirsiz").cete ? `Çocuk ağlamaya başlıyor: "O adamlar dedi ki bir at getirirsem babamın borcunu silerler…" ` : ``)
          + `"Babam Yörük, şehzadem. Kışlağa inerken atımız öldü; göç yolda kaldı. Bir at götürsem… Ben Kerem, Karaca Bey'in obasındanım."`,
        c: [
          { t: "Bırakın gitsin; yanına bir somun ve bir battaniye verin", to: "birak", tr: { sosyal: .4, sabir: .2 }, fx: () => { addCounter("yoruk_cocuk"); changeRel("bostanci", "sevgi", 1); } },
          { t: "Kadıya teslim edin; kanun neyse o", to: "kadi", tr: { siyasi: .3 } },
          { t: "Sabaha kadar ahırda çalışsın, sonra gitsin", to: "calis", tr: { siyasi: .2, sosyal: .2 }, fx: () => addCounter("yoruk_cocuk") },
        ] },
      muhafiz: { t: `Muhafızlar çocuğu kolundan sürükleyip götürüyor. Kapıda dönüp sana bakıyor; gözlerinde korku değil, bir tür hayal kırıklığı var.\n\nSeyis Hasan başını sallıyor: "Yörük çocuğu, şehzadem. Kadı ne der bilinmez."`, fx: () => addCounter("yoruk_kin") },
      birak: { t: `Kerem bir an inanamıyor. Sonra elini öpüp karanlığa koşuyor. Seyis Hasan homurdanıyor: "Yarın bütün Yörükler ahırımızı bilir, şehzadem." Ama gülümsüyor.`,
        fx: () => journal("Gece ahırda at çalmaya çalışan Yörük çocuğu Kerem'i bağışladın. Karaca Bey'in obasındanmış.", "olay") },
      kadi: { t: `Kerem'i muhafızlara teslim ediyorsun. Kadı sabah onu dinleyecek; belki sopa, belki zindan. Seyis Hasan bir şey demiyor, yalnızca yemliği dolduruyor.`,
        fx: () => { addCounter("yoruk_kin"); journal("Gece ahırda yakalanan Yörük çocuğunu kadıya teslim ettin.", "olay"); } },
      calis: { t: `Kerem sabaha kadar ahırı temizliyor, atları suluyor. Şafakta yanına bir somun koyup yolluyorsun. Gözleri dolu: "Bunu obada anlatacağım, şehzadem."`,
        fx: () => journal("Yörük çocuğu Kerem'i sabaha kadar ahırda çalıştırıp bağışladın.", "olay") },
    } },

  // ---------------------------------------------------------- 3. gün: Tebrizli tüccarla satranç (zekâ)
  { id: "satranc", day: 2, place: "avlu", from: 780, to: 1020, who: "tuccar", title: "Tebrizli tüccar",
    invite: `Avluda Tebrizli bir ipek tüccarı satranç tahtası açmış. Kendini yenene Tebriz ipeğinden bir mendil vereceğini söylüyor; muhafızlar bile başına toplanmış.`,
    star: "Tebrizli tüccar satranç oynuyor",
    n: {
      start: { t: `Hâce Ferruh, kırmızı sakallı, ipek sarıklı bir Acem tüccarı. Önünde fildişi taşlı bir tahta.\n\n"Şah Tahmasb'ın sarayında bile beni yenen az çıktı, şehzadem. Bir el oynar mısınız? Kaybederseniz bir şey istemem; dua ederim."`,
        c: [
          { t: "Oyna", to: "g1", min: 15, kind: "zihinsel", tr: { zeka: .3 }, busy: "Satranç oynuyorsun", main: true, fx: () => { st("satranc").puan = 0; } },
          { t: "Önce izle, sonra oynarsın", to: "izle", min: 15, tr: { gozlem: .3, zeka: .2 }, busy: "Oyunları izliyorsun" },
        ] },
      izle: { t: `Ferruh iki muhafızı arka arkaya yeniyor. Dikkatini çekiyor: her oyunda erken bir taşını feda ediyor gibi yapıyor; alan kaybediyor.`, fx: () => { st("satranc").izledi = 1; }, c: [{ t: "Şimdi sen oyna", to: "g1", min: 15, kind: "zihinsel", tr: { zeka: .3 }, busy: "Satranç oynuyorsun", fx: () => { st("satranc").puan = 0; } }] },
      g1: { t: `Taşlar dizildi. Ferruh beyazla açıyor: piyadeler öne, filler kanatlarda.\n\nNasıl karşılık verirsin?`,
        c: [
          { t: "Merkezi tut: piyadelerini öne sür", to: "g2", fx: () => { if (T("zeka") >= 10) st("satranc").puan++; } },
          { t: "Atlarınla hemen saldır", to: "g2", fx: () => { if (T("cesaret") >= 14) st("satranc").puan++; } },
          { t: "Bekle, onun planını gör", to: "g2", fx: () => { if (T("sabir") >= 12) st("satranc").puan++; } },
        ] },
      g2: { t: `Ferruh bir atını ortaya, savunmasız bir kareye sürüyor. Bedava bir at!` + `\n\nAlacak mısın?`,
        c: [
          { t: "Atı al", to: "g3", fx: () => { st("satranc").tuzak = 1; } },
          { t: "Almadan şahını sıkıştır", to: "g3", need: ["gozlem", 11], fx: () => { st("satranc").puan += 1; }, if: () => !st("satranc").izledi },
          { t: "Bu bir tuzak: almadan şahını sıkıştır", to: "g3", fx: () => { st("satranc").puan += 1; }, if: () => !!st("satranc").izledi, main: true },
          { t: "Vezirini korumaya çek", to: "g3" },
        ] },
      g3: { t: () => (st("satranc").tuzak ? `Atı alıyorsun. Ferruh gülümsüyor; iki hamle sonra vezirin elinden gidiyor. "Bedava at, pahalı vezir, şehzadem."\n\n` : `Ferruh kaşlarını kaldırıyor: "Hm. Tuzağı gördünüz."\n\n`) + `Oyun sona yaklaşıyor. Kalen ve şahın onun şahını köşeye sıkıştırmış gibi.`,
        c: [
          { t: "Kaleyle mat etmeye çalış", to: "sonuc", min: 10, tr: { zeka: .3 }, fx: () => { if (T("zeka") >= 12 && !st("satranc").tuzak) st("satranc").puan++; } },
          { t: "Beraberlik teklif et", to: "sonuc", fx: () => { st("satranc").beraber = 1; } },
        ] },
      sonuc: { t: () => {
          const s = st("satranc"), p = s.puan - (s.tuzak ? 1 : 0);
          if (s.beraber) { growTrait("sosyal", .2); return `Ferruh elini uzatıyor: "Kabul. Akıllı adam bilmediği savaşı uzatmaz." Muhafızlar alkışlıyor.`; }
          if (p >= 2) { s.kazandi = 1; growTrait("zeka", .8); grant("ipek_mendil"); addItibar(1, "Satrançta Tebrizli tüccarı yendin:"); return `"Şah mat." Avluda bir an sessizlik, sonra muhafızlar bağırıyor! Ferruh şahını eğip çekiyor, sonra koynundan ince bir Tebriz ipeği mendil çıkarıyor: "Söz sözdür, şehzadem. Tebriz'de anlatacağım: Kütahya'da bir çocuk beni yendi."`; }
          growTrait("zeka", .4);
          return p >= 1 ? `Son hamlede şahın kaçıyor; oyun berabere bitiyor. Ferruh başını eğiyor: "İyi oynadınız. Bir dahaki sefere tuzağıma da düşmezsiniz."` : `Ferruh'un şahı ellerinin arasından kayıp gidiyor; üç hamle sonra mat oluyorsun. "Kaybetmek de öğretir, şehzadem. Ben otuz yıl kaybettim."`;
        },
        c: [
          { t: "Tebriz'den, Şah'ın sarayından haber sor", to: "tebriz", min: 15, kind: "sosyal", tr: { siyasi: .5 }, busy: "Ferruh'u dinliyorsun", main: true },
          { t: "İpeğin fiyatını, kervan yollarını sor", to: "ipek", min: 10, kind: "sosyal", tr: { zeka: .2, siyasi: .2 }, busy: "Ferruh'u dinliyorsun" },
          { t: "Teşekkür et, ayrıl", to: "veda", small: true },
        ] },
      tebriz: { t: `Ferruh sesini alçaltıyor: "Şah Tahmasb yaşlandı, şehzadem. Oğulları birbirini yiyor: İsmail Mirza yirmi yıldır Kahkaha kalesinde zindanda, Haydar Mirza sarayda, Kızılbaş beyleri ikiye bölünmüş. Şah ölünce taht kardeş kanıyla boyanır."\n\nBir an duruyor, sana bakıyor. "Taht kavgası her sarayda aynıdır."`,
        fx: () => journal("Tebrizli tüccardan duydun: Şah Tahmasb yaşlı; oğulları İsmail ve Haydar Mirza arasında taht kavgası kapıda.", "duyulan", ["siyaset"]),
        c: [{ t: `"Kim kazanır sence?"`, to: "kim", tr: { siyasi: .3 } }, { t: "Teşekkür et, ayrıl", to: "veda", small: true }] },
      kim: { t: `Ferruh gülümsüyor: "Atı en hızlı olan, şehzadem. Ve hazinenin anahtarını tutan." Taşlarını keseye dolduruyor. "Bir de: kardeşini sevmeyen."` },
      ipek: { t: `"Bursa'nın ipeği Tebriz'den gelir, şehzadem. Savaş olunca yollar kapanır, ipek iki kat pahalanır; Bursa'nın tezgâhları susar, gümrükten hazineye giden akçe de." Parmaklarıyla sayıyor. "Savaş, tüccarın da vergisini yer."`, fx: () => journal("Tebrizli tüccardan öğrendin: İran'la savaş olunca ipek yolu kapanır, Bursa'nın tezgâhları ve hazinenin gümrük geliri zarar görür.", "olay", ["siyaset"]) },
      veda: { t: `Ferruh eğilip taşlarını topluyor. "Allah ısmarladık, şehzadem. Yolunuz açık olsun."` },
    } },

  // ---------------------------------------------------------- 3. gün akşamı: İstanbul'dan ulak (siyaset, gözlem)
  { id: "ulak", day: 2, place: "avlu", from: 1170, to: 1320, who: "ulak", title: "İstanbul'dan bir ulak",
    invite: `Avlunun kapısında tozlu, yorgun bir ulak. Babana bir mektup getirmiş; baban yok, kethüda yok. Muhafızbaşı ne yapacağını bilemiyor: "Şehzademize soralım," diyor.`,
    star: "Kapıdaki ulağın mektubu", awake: true,
    n: {
      start: { t: `Ulak attan iner inmez yere çöküyor; menzil menzil at değiştirmiş, gözleri kan çanağı. Elinde kırmızı mumla mühürlü bir mektup.\n\n"Şehzade Selim hazretlerine, el-acele. Başka kimseye vermem yasak, ama…" Çaresizce sana bakıyor.`,
        c: [
          { t: "Mührü incele", to: "muhur", tr: { gozlem: .3 }, if: () => !st("ulak").muhur, main: true },
          { t: "Ulağa yol haberlerini sor", to: "haber", min: 10, kind: "sosyal", tr: { siyasi: .4 }, busy: "Ulağı dinliyorsun", need: ["siyasi", 8], if: () => !st("ulak").haber },
          { t: "⚔ Mektubu aç", to: "ac", tr: { cesaret: .3 }, need: ["cesaret", 12] },
          { t: "Taze atlı bir ulakla babanın ardından gönder", cost: 5, to: "gonder", main: true },
          { t: "Annene götür", to: "anne" },
        ] },
      muhur: { t: () => { st("ulak").muhur = 1; return T("gozlem") >= 10 ? `Mumun üstündeki mühür tanıdık: sadrazamın, eniştenin, Sokollu Mehmed Paşa'nın mührü. Ordudan, Zigetvar'dan geliyor. Bu kadar acele…` : `Kırmızı mum, bir tuğra gibi kıvrımlı bir mühür. Önemli birinin olduğu belli; kim olduğunu çıkaramıyorsun.`; },
        c: "start" },
      haber: { t: () => { st("ulak").haber = 1; return `Ulak suyunu içip anlatıyor: "Zigetvar düştü, şehzadem. Ama ordu kalkmıyor; padişah hazretlerini kimse görmüyor. Çadırından yalnızca sadrazamın fermanları çıkıyor. Askerler fısıldaşıyor…"\n\nSusuyor; daha fazlasını söylemekten korkuyor.`; },
        fx: () => journal("İstanbul yolundan gelen ulaktan duydun: Zigetvar düşmüş ama ordu kalkmıyor; padişahı kimse görmüyormuş.", "duyulan", ["siyaset"]),
        c: "start" },
      ac: { t: `Mumu bıçağının ucuyla kaldırıyorsun. Kâğıtta tek satır, harf değil rakamlar: 40 · 1000 · 2 · 200\n\nŞifre bu. Ebced hesabı olabilir mi?`,
        fx: () => { st("ulak").acti = 1; },
        c: [
          { t: "Ebced hesabıyla çöz", to: "cozum", min: 20, tr: { zeka: .6, siyasi: .3 }, need: ["zeka", 12], busy: "Şifreyi çözüyorsun", main: true },
          { t: "Çözemezsin; mührü yeniden bas", to: "kapat", need: ["gozlem", 11] },
          { t: "Annene götür", to: "anne" },
        ] },
      cozum: { t: `Hocanın öğrettiği ebced: her harfin bir sayısı var. Kırk mim, bin… hayır, bin yok; sayılar gün olmalı. Bir saat uğraşıyorsun. Sonunda kâğıtta iki kelime kalıyor:\n\n"Kırk gün. Sabır."\n\nNeyi kırk gün saklayacaklar? Kimin için sabır? İçinde bir ürperti var.`,
        fx: () => { addCounter("kirk_gun"); journal(`Sokollu Paşa'nın babana yazdığı şifreli mektubu çözdün: "Kırk gün. Sabır." Ordudan büyük bir şey saklanıyor.`, "olay", ["sir", "siyaset"]); },
        c: [
          { t: "Mührü yeniden bas, kimse bilmesin", to: "kapat", need: ["gozlem", 10] },
          { t: "Annene götür", to: "anne" },
          { t: "Babanın ardından gönder", cost: 5, to: "gonder" },
        ] },
      kapat: { t: `Mumu kandilin alevinde yumuşatıp mührü olduğu gibi yerine bastırıyorsun. Kimse fark etmez; umarsın.`, fx: () => { st("ulak").kapali = 1; growTrait("gozlem", .2); },
        c: [{ t: "Babanın ardından gönder", cost: 5, to: "gonder" }, { t: "Annene götür", to: "anne" }] },
      gonder: { t: () => `Taze bir atlı, mektubu kuşağına sokup karanlığa dörtnala çıkıyor. Yorgun ulağı da mutfağa, sıcak çorbaya yolluyorsun.` + (st("ulak").acti && !st("ulak").kapali ? `\n\nAma mühür açık gitti. Okuyan anlayacak.` : `\n\nGünler sonra öğreneceksin: mektup babana zamanında yetişti, Sokollu Paşa da bunu kimin sağladığını öğrendi.`),
        fx: () => { addItibar(1); if (!(st("ulak").acti && !st("ulak").kapali)) { changeRel("sokollu", "sevgi", 4); changeRel("sokollu", "guven", 5); } else changeRel("sokollu", "guven", -3); journal("İstanbul'dan gelen acil mektubu taze bir atlıyla babanın ardından gönderdin.", "olay", ["siyaset"]); } },
      anne: { t: () => `Annenin dairesine koşuyorsun. Annen mektubu görünce sararıyor.` + (st("ulak").acti && !st("ulak").kapali ? ` Açık mühre bakıyor, sonra sana: "Bunu kim açtı?" Sesinde öfke değil, korku var. "Bir daha devletin mührüne dokunma, oğlum. Mühür, kelle demektir."` : ` "Doğru yaptın," diyor. "Sabah ilk atlıyla babana gider."`),
        fx: () => { if (st("ulak").acti && !st("ulak").kapali) { changeRel("anne", "guven", -2); changeRel("anne", "korku", 3); } else { changeRel("anne", "guven", 3); changeRel("sokollu", "guven", 2); } } },
    } },

  // ---------------------------------------------------------- 4. gün: çarşıda yangın (cesaret, siyaset)
  { id: "yangin", day: 3, place: "avlu", from: 840, to: 1020, who: "agop", title: "Çarşıda yangın",
    invite: `Avludan kara bir duman görünüyor! Kütahya çarşısında, çinici fırınlarının oradan yangın çıkmış. Kapıdaki muhafızlar ne yapacaklarını bilmiyor; kethüda şehirde değil.`,
    star: "Çarşıda yangın var!",
    n: {
      start: { t: `Kapının önünde kalabalık. Yokuş aşağı, çarşının üstünde kara bir duman sütunu. Muhafızbaşı nefes nefese: "Emriniz, şehzadem? Kethüda Ağa Gediz'e gitti."`,
        c: [
          { t: "⚔ Muhafızları al, yangına koş!", to: "carsi", min: 15, kind: "bedensel", physical: 8, tr: { cesaret: .5 }, need: ["cesaret", 12], busy: "Çarşıya koşuyorsun", main: true },
          { t: "Muhafızları gönder, sen burada kal", to: "kal", tr: { siyasi: .2 } },
          { t: "Hacı Ömer'e sor: kimin dükkânı?", to: "kimin", if: () => !st("yangin").sordu },
        ] },
      kimin: { t: `Hacı Ömer ellerini ovuşturuyor: "Ermeni çinici Agop Usta'nın fırını, şehzadem. Kütahya'nın en iyi ustası; Edirne'deki camiye çini yaptı. Yanında üç çırak çalışır."`, fx: () => { st("yangin").sordu = 1; }, c: "start" },
      kal: { t: `Muhafızlar koşarak iniyor. Akşama doğru duman inceliyor. Haber geliyor: üç dükkân yanmış, Agop Usta'nın fırını kül olmuş. Kimse ölmemiş.\n\nAkşam çarşıda konuşuyorlar: "Şehzade kapıdan seyretti."`, fx: () => journal("Kütahya çarşısında yangın çıktı; muhafızları gönderdin, kendin gitmedin.", "olay") },
      carsi: { t: `Çarşı cehennem gibi. Agop Usta'nın fırınından sıçrayan alevler bitişik dükkânların ahşap saçaklarını sarmış. Halk kova zinciri kurmuş ama kuyu uzak, su yetmiyor.\n\nAgop Usta, sakalı yanmış, bağırıyor: "Çırağım içeride! Garabet içeride!"`,
        c: [
          { t: "⚔ Fırına dal, çırağı kurtar!", to: "kurtar", min: 5, kind: "bedensel", physical: 10, tr: { cesaret: .8, kuvvet: .2 }, need: ["cesaret", 15], main: true },
          { t: "Muhafızlara emret: kapıyı kırsınlar, çırağı onlar alsın", to: "emir", tr: { siyasi: .3, cesaret: .2 } },
          { t: "Bitişik dükkânları yıktır, ateşin yolu kesilsin", to: "yik", min: 20, kind: "bedensel", physical: 6, tr: { siyasi: .4, zeka: .3 }, need: ["zeka", 11] },
          { t: "Kova zincirine gir", to: "kova", min: 30, kind: "bedensel", physical: 14, tr: { dayaniklilik: .5, kuvvet: .3, sosyal: .3 } },
        ] },
      kurtar: { t: `Islak bir kaftanı başına geçirip dumanın içine dalıyorsun. Gözlerin yanıyor; tezgâhın altında kıvrılmış bir çocuk. Kucaklayıp dışarı fırlıyorsun; arkanda tavan çöküyor.\n\nÇarşı bir an susuyor, sonra bir uğultu kopuyor: "Şehzade! Şehzade çocuğu çıkardı!"`,
        fx: () => { st("yangin").kurtardi = 1; S.p.health = Math.max(0, S.p.health - 4); addItibar(4, "Yangından bir çocuk kurtardın:"); changeRel("ferhad", "saygi", 4); }, next: "sonra" },
      emir: { t: `"Kırın o kapıyı!" Muhafızlar omuz verip kapıyı kırıyor; biri dumanın içinden çırağı sürükleyip çıkarıyor. Çocuk öksürüyor ama yaşıyor.\n\nAgop Usta ellerini göğe açıyor.`, fx: () => { st("yangin").kurtardi = 1; addItibar(2, "Yangında muhafızlara emir verdin:"); }, next: "sonra" },
      kova: { t: `Kovalar elden ele geçiyor; senin elin de onların arasında. Kolların uyuşuyor. Halk şehzadeyi kova taşırken görüyor; kimse bir şey demiyor ama herkes bakıyor.\n\nMuhafızlar bu arada fırının kapısını kırıp çırağı çıkarıyor.`, fx: () => { st("yangin").kurtardi = 1; addItibar(2, "Halkla birlikte kova taşıdın:"); }, next: "sonra" },
      yik: { t: `"Bitişik iki saçağı yıkın! Ateş yemek bulamazsa söner!" Usta marangozlar baltaları alıyor. Saçaklar çöküyor, ateş yolsuz kalıyor; yarım saat içinde duman beyaza dönüyor.\n\nÇırak dumandan bayılmış hâlde çıkarılıyor; yaşıyor. Ama iki dükkân sahibi enkazın başında ağlıyor.`,
        fx: () => { st("yangin").kurtardi = 1; st("yangin").yikti = 1; addItibar(2, "Yangının yolunu kestin:"); },
        c: [
          { t: "Zararlarını kadı aracılığıyla vakıftan ödet", to: "vakif", tr: { siyasi: .4 }, need: ["siyasi", 10], fx: () => { adil(); addItibar(1); } },
          { t: "Zararlarını kendi kesenden öde", cost: 30, to: "kese", tr: { sosyal: .4 }, fx: () => addItibar(2) },
          { t: `"Çarşı kurtuldu; bu kadarı kader."`, to: "sonra", small: true },
        ] },
      vakif: { t: `Kadı efendi ertesi gün hüccet yazıyor: yıkılan dükkânların zararı çarşı vakfından ödenecek. Dükkân sahipleri kapına gelip dua ediyor.`, next: "sonra" },
      kese: { t: `Kesenden otuz akçe sayıp dükkân sahiplerine veriyorsun. Biri, yaşlı bir semerci, akçeleri avucunda tutup ağlıyor: "Babanız da böyle yapardı."`, next: "sonra" },
      sonra: { t: () => `Sonunda yangın sönüyor. Agop Usta, yüzü is içinde, önünde diz çöküyor.` + (st("yangin").kurtardi ? ` "Garabet benim kardeşimin oğlu, şehzadem. Size bir borcum var; ömrüm yeter mi bilmem."` : ``)
          + `\n\nCebinden yangından kurtardığı tek şeyi çıkarıyor: lacivert, mercan kırmızısı bir çini kâse.`,
        c: [
          { t: "Kâseyi kabul et", to: "kabul", fx: () => grant("cini_kase") },
          { t: `"Sen dükkânını yeniden kur; kâse sende kalsın."`, to: "red", tr: { sosyal: .3 }, fx: () => { addItibar(1); addCounter("agop_dost"); } },
        ] },
      kabul: { t: `Kâse hâlâ sıcak. "Annenize götürün," diyor Agop Usta, "kadınlar çinimizi sever." Gülümsüyor; yanık sakalının altında beyaz dişleri parlıyor.`,
        fx: () => journal("Kütahya çarşısındaki yangında Ermeni çinici Agop Usta'nın çırağı kurtarıldı. Usta sana bir çini kâse verdi.", "olay") },
      red: { t: `Agop Usta kâseyi göğsüne bastırıyor. "Öyleyse yeni fırınımın ilk çinisi sizin olacak, şehzadem. Söz."`,
        fx: () => journal("Kütahya çarşısındaki yangından sonra Agop Usta'nın hediyesini geri çevirdin; yeni fırınının ilk çinisini sana söz verdi.", "olay") },
    } },

  // ---------------------------------------------------------- 5. gün: Yörük beyi (siyaset)
  { id: "yoruk", day: 4, place: "avlu", from: 600, to: 780, who: "yoruk", title: "Yörük beyi Karaca Bey",
    invite: `Germiyan yaylalarından bir Yörük beyi avluya gelmiş: obaların kışlak yolu meselesi için babanı görmek istiyor. Babası yoksa oğluyla konuşurum, diyormuş.`,
    star: "Karaca Bey avluda bekliyor",
    n: {
      start: { t: () => `Karaca Bey ak sakallı, keçe külahlı, gözleri bozkır gibi kısık. Arkasında üç atlı; atları küçük ama sinirli.` + (c().yoruk_cocuk ? `\n\nSeni görünce gözleri yumuşuyor: "Oğlum Kerem'i bağışlayan şehzade sizsiniz. Obada anlattı. Bir Yörük iyiliği unutmaz."` : c().yoruk_kin ? `\n\nSeni süzüyor: "Bir Yörük çocuğunu kadıya teslim eden şehzade siz misiniz?" Sesi soğuk.` : `\n\n"Selamün aleyküm, şehzadem. Babanız yokmuş; o hâlde sizinle konuşurum."`),
        c: [
          { t: `"Derdin ne, Bey?"`, to: "dert", min: 10, kind: "sosyal", tr: { sosyal: .2, siyasi: .2 }, busy: "Karaca Bey'i dinliyorsun", main: true },
          { t: "Ona kımız ikram et, önce hâl hatır sor", to: "kimiz", min: 15, kind: "sosyal", tr: { sosyal: .4 }, busy: "Karaca Bey'le kımız içiyorsun", if: () => !st("yoruk").kimiz },
          { t: "⚔ Önce atlarınızı görelim: bir yarış!", to: "yaris", min: 30, kind: "bedensel", physical: 10, tr: { binicilik: .6, cesaret: .2 }, need: ["binicilik", 12], if: () => !st("yoruk").yaris },
        ] },
      kimiz: { t: `Kımız ekşi ve keskin; yüzünü buruşturmamaya çalışıyorsun. Karaca Bey gülüyor: "Yörük kımızı şehzadeyi de sarhoş eder!" Obalarını, yaylaları, kurtları, kızını everdiği düğünü anlatıyor.`, fx: () => { st("yoruk").kimiz = 1; st("yoruk").gonul = (st("yoruk").gonul || 0) + 1; }, c: "start" },
      yaris: { t: `Kale yamacında, Porsuk boyunca dörtnala. Yörük atları küçük ama rüzgâr gibi; Kırat bir boy farkla geride kalıyor ama hiç vazgeçmiyor. Karaca Bey atından inip seni kucaklıyor: "Yörük atına yetişen yalan söylemez!"`, fx: () => { st("yoruk").yaris = 1; st("yoruk").gonul = (st("yoruk").gonul || 0) + 1; S.w.horse.bond = Math.min(100, S.w.horse.bond + 2); }, c: "start" },
      dert: { t: `"Kışlağa inerken köylünün ekinine girmeyelim diye dedelerimizden kalma bir göç yolunu kullanırız. Şimdi Sipahi Hızır Bey o yolu tarlaya çevirmiş; geçen sürüye ceza kesiyor. Ya ekine gireceğiz ya cezayı ödeyeceğiz. Kış kapıda, şehzadem."`,
        c: [
          { t: `"Göç yolu kanunnamede yazılıdır; sipahi yolu açacak."`, to: "kanun", tr: { siyasi: .5 }, need: ["siyasi", 11], main: true, fx: () => { adil(); addCounter("yoruk_dost"); } },
          { t: `"Sipahiyle aranızı ben bulayım: ortak bir yol çizelim."`, to: "ara", min: 20, kind: "sosyal", tr: { sosyal: .5, siyasi: .3 }, need: ["sosyal", 12], fx: () => { addCounter("yoruk_dost"); addItibar(1); } },
          { t: `"Babam dönünce bakılır."`, to: "bekle", tr: { siyasi: .1 } },
          { t: `"Yolu açtırırım; ama bunun bir bedeli olur."`, to: "bedel", fx: () => { earn(15, "Karaca Bey'in kesesi:"); addCounter("rusvet_aldi"); addItibar(-1); } },
        ] },
      kanun: { t: () => `Karaca Bey ayağa kalkıyor. "Sözünüz senettir, şehzadem." Kemerinden gümüş saplı bir bıçak çıkarıp sana uzatıyor. "Bir gün atınız lazım olursa, Kütahya'dan İznik'e kadar her konakta bir Yörük obası vardır. Bu bıçağı gösterin."` + (c().sipahi_kin ? `\n\nHızır Bey'in sana ikinci kez kin bağlayacağı belli.` : ``),
        fx: () => journal("Yörük beyi Karaca Bey'in göç yolu davasında kanunu gözettin. Karaca Bey dostluğunu verdi: yol boyunca obalar senin.", "olay", ["siyaset"]) },
      ara: { t: `Hızır Bey'i ve Karaca Bey'i aynı halıya oturtuyorsun. Önce birbirlerine bakmıyorlar; sonra kâtibin defteri açılıyor, yol tarlanın kenarından geçirilecek, sürüler hasattan sonra inecek. Sonunda ikisi de el sıkışıyor.\n\nKaraca Bey çıkarken kulağına eğiliyor: "Kılıçsız savaş kazandınız, şehzadem. Bunu unutmam."`,
        fx: () => { if (c().sipahi_kin) addCounter("sipahi_kin", -1); journal("Yörük beyi Karaca Bey ile Sipahi Hızır Bey'in arasını buldun. Karaca Bey dostluğunu verdi.", "olay", ["siyaset"]); } },
      bekle: { t: `Karaca Bey uzun uzun yüzüne bakıyor, sonra kalkıyor. "Kış beklemez, şehzadem." Atlılarıyla birlikte toz bulutu içinde uzaklaşıyor.` },
      bedel: { t: `Karaca Bey keseyi önüne bırakıyor ama gözleri kararıyor. "Babanız böyle değildi." Kalkıp gidiyor. Bu iyilik değil, alışveriş oldu; Yörük alışverişi unutur, iyiliği unutmaz.` },
    } },

  // ---------------------------------------------------------- 5. gün: Bursalı müderrisle münazara (zekâ, siyaset)
  { id: "munazara", day: 4, place: "kutuphane", from: 840, to: 1020, who: "muderris", title: "Bursalı müderris",
    invite: `Bursa'dan gelen müderris Lütfullah Efendi kütüphanede hocan Sinan Efendi'yle tartışıyormuş. Sesleri koridordan duyuluyor; Abdi Efendi seni de çağırtmış.`,
    star: "Müderris ile hocan tartışıyor",
    n: {
      start: { t: `Müderris Lütfullah Efendi ince yüzlü, kara sakallı, sesi kürsüye alışık. Hocan Sinan Efendi kollarını kavuşturmuş.\n\nMüderris seni görünce gülümsüyor: "Tam vaktinde, şehzadem. Hocanızla anlaşamadık; siz söyleyin: Devlet neyle ayakta durur?"`,
        c: [
          { t: `"Kılıçla."`, to: "kilic" },
          { t: `"Adaletle."`, to: "adalet" },
          { t: `"Hazineyle."`, to: "hazine" },
          { t: `"Bilmiyorum; siz öğretin."`, to: "ogret", min: 20, tr: { siyasi: .4, sabir: .3 }, busy: "Müderrisi dinliyorsun" },
        ] },
      kilic: { t: `"Peki kılıcı tutan asker neyle beslenir?"`, c: [{ t: `"Hazineyle."`, to: "hazine" }, { t: `"Ganimetle."`, to: "ganimet" }] },
      ganimet: { t: `Müderris gülüyor: "Ganimet her yıl gelmez, şehzadem. Sefer biter, asker kalır. Asker neyle beslenir?"`, c: [{ t: `"Hazineyle."`, to: "hazine" }] },
      hazine: { t: `"Hazine neyle dolar?"`, c: [{ t: `"Reayanın vergisiyle."`, to: "reaya" }, { t: `"Fetihle."`, to: "fetih" }] },
      fetih: { t: `"Fethedilen yerden de vergi alınır, şehzadem; orada da reaya yaşar. Hazine neyle dolar?"`, c: [{ t: `"Reayanın vergisiyle."`, to: "reaya" }] },
      reaya: { t: `"Peki reaya neyle durur? Neden kaçmaz, neden isyan etmez, neden ekip biçer?"`, c: [{ t: `"Adaletle."`, to: "daire", tr: { siyasi: .6, zeka: .4 } }, { t: `"Korkuyla."`, to: "korku" }] },
      korku: { t: `Hocan Sinan Efendi araya giriyor: "Korkuyla ekilen tarla bir yıl verir, şehzadem; ikinci yıl köy boşalır." Müderris başını sallıyor: "Reaya neyle durur?"`, c: [{ t: `"Adaletle."`, to: "daire", tr: { siyasi: .5, zeka: .3 } }] },
      adalet: { t: `Müderris kaşını kaldırıyor: "Doğrudan sona atladınız. Peki adaleti kim korur?"`, c: [{ t: `"Kılıç; yani asker."`, to: "daire", tr: { siyasi: .6, zeka: .5 } }, { t: `"Kadılar."`, to: "kadilar" }] },
      kadilar: { t: `"Kadının hükmünü kim yürütür, şehzadem? Kâğıdı kim kapıya kadar götürür?"`, c: [{ t: `"Asker, yani kılıç."`, to: "daire", tr: { siyasi: .5, zeka: .4 } }] },
      ogret: { t: `Müderris parmaklarıyla bir daire çiziyor havada: "Asker olmadan mülk olmaz, mal olmadan asker olmaz, reaya olmadan mal olmaz, adalet olmadan reaya olmaz. Daire-i adliye derler buna, şehzadem. Biri kopsa hepsi dağılır."`, next: "daire2" },
      daire: { t: `Müderris ellerini çırpıyor: "İşte! Dairenin etrafını dolaştınız: asker, hazine, reaya, adalet ve yine asker. Daire-i adliye derler buna. Biri kopsa hepsi dağılır." Hocan Sinan Efendi'nin gözlerinde gizli bir gurur.`,
        fx: () => { addCounter("daire_adliye"); changeRel("hoca", "saygi", 2); journal("Bursalı müderrisle münazarada daire-i adliyeyi kendin kurdun: asker, hazine, reaya, adalet.", "olay", ["siyaset"]); }, next: "daire2" },
      daire2: { t: `Müderris bir soru daha soruyor; bu kez sesi tehlikeli derecede yumuşak:\n\n"Peki şehzadem, kanun mu üstündür, şeriat mı?"\n\nHocan sana dikkatle bakıyor. Bu sorunun yanlış cevabı yalnızca bir münazarayı kaybettirmez.`,
        c: [
          { t: `"Şeriat; kanun onun gölgesidir."`, to: "seriat", tr: { siyasi: .3 } },
          { t: `"Kanun; padişahın sözü."`, to: "kanun", tr: { cesaret: .2 } },
          { t: `"İkisi bir; Ebussuud Efendi'nin fetvaları kanunu şeriata bağlar."`, to: "ebussuud", tr: { siyasi: .6, zeka: .3 }, need: ["zeka", 13], main: true },
        ] },
      seriat: { t: `Müderris memnun. Hocan hafifçe gülümsüyor. "Doğru, ama eksik," diyor müderris. "Dedeniz Kanunî hazretleri kanunlarını Şeyhülislam'a onaylatmadan çıkarmadı."` },
      kanun: { t: `Müderrisin yüzü bir an kararıyor. "Padişahın sözü kılıçtır, şehzadem; ama kılıcın da kını var." Hocan araya giriyor, konuyu değiştiriyor. Çıkarken sana fısıldıyor: "Bu cevabı bir daha sarayda verme."`, fx: () => changeRel("hoca", "guven", -1) },
      ebussuud: { t: `Odada bir sessizlik. Sonra müderris kahkahayı basıyor: "Bu çocuk on dört yaşında mı? Sinan Efendi, siz ne öğrettiniz!" Hocan ilk kez açıkça gülümsüyor.\n\nMüderris çıkarken eğiliyor: "Bursa'da medrese kapımız size açık, şehzadem. Gerçi sizi medresede değil, divanda görmeyi umarım."`,
        fx: () => { addItibar(1, "Münazarada parladın:"); changeRel("hoca", "sevgi", 3); changeRel("hoca", "saygi", 3); } },
    } },

  // ---------------------------------------------------------- 6. gün: kethüdanın defteri (siyaset, zekâ)
  { id: "defter", day: 5, place: "baba", from: 600, to: 840, who: "katip", title: "Eksik akçe",
    invite: `Kâtip Mehmed Efendi seni arıyor; yüzü kül gibi: sancağın hazine defterinde bir açık varmış. "Kethüda Ağa'ya söylemeye korkuyorum, şehzadem."`,
    star: "Kâtip hazine defterindeki açığı gösteriyor",
    n: {
      start: { t: `Kâtip defteri önüne açıyor. "Gediz köylerinin öşrü: üç yüz akçe yazılmış, sandığa iki yüz girmiş. Yüz akçe yok, şehzadem. Ve defterin bu sayfası…" Parmağıyla gösteriyor: mürekkep diğer sayfalardan taze.`,
        c: [
          { t: "Defteri satır satır incele", to: "incele", min: 30, tr: { zeka: .5, gozlem: .4, sabir: .2 }, busy: "Defteri inceliyorsun", main: true },
          { t: "Doğrudan Bayram Ağa'ya git", to: "agaya" },
          { t: `"Bu benim işim değil."`, to: "birak", small: true },
        ] },
      incele: { t: () => T("zeka") >= 13 || T("gozlem") >= 14
          ? `Bir saat sonra buluyorsun: Taze mürekkepli satırlar Bayram Ağa'nın el yazısı değil, onun yazıcısı Kasım'ın. Ve Kasım'ın imzaladığı her makbuzda, aynı köyden bir eksik var. Üç aydır.`
          : `Satırlar gözünün önünde dans ediyor. Rakamlar tutmuyor ama nerede kaçtığını bulamıyorsun. Kâtip umutla bakıyor.`,
        fx: () => { if (T("zeka") >= 13 || T("gozlem") >= 14) st("defter").buldu = 1; },
        c: [
          { t: "Kasım'ı Bayram Ağa'nın önünde yüzleştir", to: "yuzles", if: () => !!st("defter").buldu, tr: { siyasi: .5, cesaret: .3 }, main: true, fx: () => { adil(); addItibar(2, "Hazinedeki açığı buldun:"); } },
          { t: "Kasım'a gizlice git: susman için yarısı senin", to: "santaj", if: () => !!st("defter").buldu, fx: () => { earn(50, "Kasım'ın susma payı:"); addCounter("rusvet_aldi"); } },
          { t: "Annene danış", to: "anne" },
          { t: "Bayram Ağa'ya git", to: "agaya", if: () => !st("defter").buldu },
        ] },
      yuzles: { t: `Kasım önce inkâr ediyor; sonra makbuzları yan yana koyduğunda dizlerinin bağı çözülüyor. Bayram Ağa kıpkırmızı: "Benim burnumun dibinde!" Kasım'ı muhafızlara verdiriyor, akçeler evinden çıkarılacak.\n\nBayram Ağa sana dönüyor, sesi titriyor: "Şehzadem, bu iş babanızın kulağına benden önce sizden giderse…"`,
        c: [
          { t: `"Babama sen anlatırsın, Ağa. Senin hatan değildi."`, to: "cömert", tr: { siyasi: .4, sosyal: .3 }, fx: () => { addCounter("bayram_dost"); } },
          { t: `"Babama ben yazacağım; olduğu gibi."`, to: "dogru", tr: { cesaret: .3 }, fx: () => adil() },
        ] },
      cömert: { t: `Bayram Ağa elini göğsüne koyuyor. "Bu iyiliği ölene kadar unutmam." Kâtip Mehmed Efendi arkada derin bir nefes alıyor. Bir dost kazandın; ve bir sır.`, fx: () => journal("Hazine defterindeki açığı buldun; suçlu yazıcı Kasım yakalandı. Kethüda Bayram Ağa'yı babanın önünde mahcup etmedin.", "olay", ["siyaset"]) },
      dogru: { t: `Bayram Ağa başını eğiyor. "Doğrusu bu." Ama o günden sonra seni selamlarken gözlerinin içine bakmıyor.`, fx: () => journal("Hazine defterindeki açığı buldun ve babana olduğu gibi yazacağını söyledin.", "olay", ["siyaset"]) },
      santaj: { t: `Kasım'ın elleri titreyerek kesenin yarısını sayıyor. "Kimse bilmeyecek, değil mi şehzadem?"\n\nKimse bilmeyecek. Ama sen bileceksin. Ve Kasım da bilecek: şehzade susmayı satar.`, fx: () => journal("Hazine defterindeki açığı buldun ama yazıcı Kasım'dan susma payı aldın.", "olay", ["sir"]) },
      anne: { t: `Annen defteri dinliyor, sonra gülümsüyor: "Hesap tutan devleti tutar, oğlum. Ama bir hesabı açan herkes bir düşman da açar. Kimi düşman edeceğini seç."`, fx: () => { changeRel("anne", "guven", 2); growTrait("siyasi", .3); } , c: [{ t: "Bayram Ağa'ya git", to: "agaya" }] },
      agaya: { t: () => `Bayram Ağa defteri hızlıca karıştırıyor, sonra kapatıyor. "Kâtipler hesap bilmez, şehzadem. Ben bakarım."` + (st("defter").buldu ? `` : ` Gözlerinde bir şey var; ama ne olduğunu çıkaramıyorsun.`) },
      birak: { t: `Kâtip boynunu büküyor. Defter kapanıyor. Yüz akçe, kimin kesesindeyse orada kalacak.` },
    } },

  // ---------------------------------------------------------- 7. gün: Manisa'dan elçi (siyaset)
  { id: "manisa", day: 6, place: "anne", from: 660, to: 900, who: "huseyin", title: "Manisa'dan bir elçi",
    invite: `Ağabeyin Murad'ın Manisa'dan gönderdiği bir ağa, annenin dairesinde hediyelerle bekliyor. Annen seni de çağırtmış.`,
    star: "Murad'ın elçisi annenin dairesinde", when: () => S.w.chapter >= 3,
    n: {
      start: { t: `Murad'ın musahibi Hüseyin Ağa, yağlı bir gülümseme, ipek bir kaftan. Önünde iki sandık: biri annene, biri sana.\n\n"Ağabeyiniz Şehzade Murad hazretleri kardeşini çok özlemiş. Bu kılıcı size yolladı." Kınından çıkarıyor: Şam işi, altın kakmalı. "Bir de sordu: Kütahya'da işler nasıl? Kimler gelip gidiyor?"`,
        c: [
          { t: "Kılıcı al, sorulara içten cevap ver", to: "icten", tr: { sosyal: .3 }, fx: () => { changeRel("murad", "sevgi", 4); changeRel("murad", "guven", 3); } },
          { t: "Kılıcı al, sorulara kaçamak cevap ver", to: "kacamak", tr: { siyasi: .5 }, need: ["siyasi", 11], main: true },
          { t: "⚔ Kılıcı geri ver: \"Ağabeyim casusla mı hediye yollar?\"", to: "red", tr: { cesaret: .5 }, need: ["cesaret", 16] },
        ] },
      icten: { t: `Bayram Ağa'yı, arzuhal divanını, yangını anlatıyorsun. Hüseyin Ağa her şeyi dikkatle dinliyor; bir ara annenin yüzü gölgeleniyor, sana bakıyor.\n\nElçi gittikten sonra annen fısıldıyor: "Ağabeyin seni sever, oğlum. Ama musahipleri her sözü Manisa'da tartar."`, fx: () => { changeRel("anne", "guven", -1); journal("Murad'ın elçisine Kütahya'daki işleri olduğu gibi anlattın.", "olay", ["murad"]); } },
      kacamak: { t: `"Kütahya sakin, Ağa. Kitap okuyorum, ata biniyorum. Ağabeyime söyle, kılıcını hak edecek kadar büyümeye çalışıyorum."\n\nHüseyin Ağa'nın gülümsemesi bir an donuyor; sonra eğiliyor. Annen tespihini çekerken dudaklarının kıyısında belli belirsiz bir gülümseme var.`,
        fx: () => { changeRel("anne", "guven", 3); changeRel("anne", "saygi", 2); journal("Murad'ın elçisinin sorularını kaçamak cevaplarla savuşturdun.", "olay", ["murad", "siyaset"]); } },
      red: { t: `Daire buz kesiyor. Hüseyin Ağa'nın yüzü bembeyaz. Annen ayağa kalkıyor: "Oğlum yorgun, Ağa. Ağabeyine selamımızı götür." Elçi gittikten sonra annen sana dönüyor, sesi sert:\n\n"Cesaretin babandan. Ama ağabeyine düşman olmak için on dört yaş erken. Kılıç yarın lazım olur; bugün dil lazım."`,
        fx: () => { changeRel("murad", "sevgi", -6); changeRel("murad", "guven", -4); changeRel("anne", "korku", 3); addItibar(1); journal("Murad'ın elçisinin hediyesini yüzüne geri verdin.", "olay", ["murad"]); } },
    } },
];
const EVT = Object.fromEntries(EVENTS.map(e => [e.id, e]));

// ============================================================ oynatıcı
// Ortak dallar: düğümün c'si bir dize ise o düğümün seçenekleri gelir; "b2" → b2c gibi "<ad>c" düğümleri yalnız seçenek taşır.
const nodeChoices = (ev, n) => {
  if (typeof n.c === "string") { const k = ev.n[n.c] ? n.c : n.c + "c"; const m = ev.n[k] || ev.n[n.c + "c"]; return m && m.c ? (typeof m.c === "string" ? nodeChoices(ev, m) : m.c) : []; }
  return n.c || [];
};
function blockOf(o) {
  if (o.need) { const [k, v] = o.need; if (T(k) < v) return TNAME[k] + " " + v + " gerekir (şu an " + Math.floor(T(k)) + ")."; }
  if (o.cost && akce() < o.cost) return o.cost + " akçen yok.";
  return "";
}
function label(o) {
  let t = o.t;
  if (o.min) t += " (" + o.min + " dk)";
  if (o.cost) t += " · " + o.cost + " akçe";
  return t;
}
function play(sc, ev, id, r) {
  // Düğüm ve "next" ile ardından gelenler tek metinde birleşir
  let n = ev.n[id], text = "", guard = 0;
  while (n && guard++ < 8) {
    const t = typeof n.t === "function" ? n.t() : (n.t || "");
    if (n.fx) n.fx();
    if (t) text += (text ? "\n\n" : "") + t;
    if (!n.next) break;
    n = ev.n[n.next];
  }
  if (!n) { endEvent(ev); sc.after(text || ev.title, r); return; }
  const list = nodeChoices(ev, n).filter(o => !o.if || o.if());
  if (!list.length) { endEvent(ev); sc.after(text, r); return; }
  sc.setText(r ? withGains(text, r) : text);
  sc.setChoices(list.map(o => {
    const why = blockOf(o);
    return { text: label(o), small: o.small, disabled: !!why, reason: why, fn: async () => {
      if (blockOf(o)) return;
      if (o.cost && !pay(o.cost)) return;
      let res = null;
      if (o.min) res = await sc.run({ title: o.busy || ev.title, minutes: o.min, kind: o.kind || "zihinsel", mental: o.kind === "bedensel" ? 1 : Math.max(1, Math.round(o.min / 8)), physical: o.physical || 0, traits: o.tr || {}, who: o.who || ev.who });
      else if (o.tr) res = { gains: Object.fromEntries(Object.entries(o.tr).map(([k, v]) => [k, growTrait(k, v)])) };
      if (o.fx) o.fx();
      play(sc, ev, typeof o.to === "function" ? o.to() : o.to, res);
    } };
  }));
}
function endEvent(ev) {
  const s = st(ev.id); if (s.done != null) return;
  s.done = dayIndex(); addCounter("olay_bitti");
  hooks.render();
}

// ============================================================ zamanlama ve davet
const lastDay = ev => ev.day + (ev.span ?? 1);
const open = ev => {
  const s = st(ev.id), d = dayIndex();
  return s.done == null && d >= ev.day && d <= lastDay(ev) && isBetween(ev.from, ev.to) && (!ev.when || ev.when());
};
export const activeEvents = () => EVENTS.filter(open);
// Bugün sekmesi için: bugünün olayları (geçmiş, açık, yakında)
export function todayEvents() {
  const d = dayIndex(), m = mod();
  return EVENTS.filter(ev => d >= ev.day && d <= lastDay(ev) && (!ev.when || ev.when()) && st(ev.id).done == null && m < ev.to)
    .map(ev => ({ id: ev.id, title: ev.title, place: ev.place, from: ev.from, to: ev.to, now: isBetween(ev.from, ev.to) }));
}
hooks.todayEvents = () => {
  const list = todayEvents().map(e => ({ ...e, placeName: PLACES[e.place].name, when: fmtTime(e.from) + "–" + fmtTime(e.to) }));
  // tekrar eden işler
  const m = mod();
  if (arzuhalOpen() && !flag("arzuhal") && m < ARZ_TO) list.push({ id: "arzuhal", title: "Arzuhal meclisi", place: "baba", placeName: PLACES.baba.name, when: fmtTime(ARZ_FROM) + "–" + fmtTime(ARZ_TO), now: isBetween(ARZ_FROM, ARZ_TO), daily: true });
  if (!flag("akil") && m < AKIL_TO) list.push({ id: "akil", title: "Abdi Efendi'nin akıl oyunu", place: "kutuphane", placeName: PLACES.kutuphane.name, when: fmtTime(AKIL_FROM) + "–" + fmtTime(AKIL_TO), now: isBetween(AKIL_FROM, AKIL_TO), daily: true });
  for (const f of hooks.dailyMore || []) { const x = f(); if (x) list.push({ daily: true, placeName: PLACES[x.place].name, when: fmtTime(x.from) + "–" + fmtTime(x.to), now: isBetween(x.from, x.to), ...x }); }
  return list;
};
function canInvite() {
  if (!S || R.hold || R.spend || R.travelling || S.p.state !== "uyanik") return false;
  if (R.scene && (R.scene.busy || R.scene.life === "sofra")) return false;
  const md = document.getElementById("modal"), tl = document.getElementById("title");
  return md && md.hidden && (!tl || tl.hidden);
}
minuteListeners.push(() => {
  if (!canInvite()) return;
  const d = dayIndex(), m = mod();
  const ev = EVENTS.find(e => open(e) && st(e.id).inv !== d && e.to - m >= 25);
  if (!ev) return;
  st(ev.id).inv = d;
  const here = S.p.loc === ev.place && R.scene;
  hooks.sound("chime");
  if (here) {
    const ch = R.scene.choices || [];
    if (R.scene.menu && ch.length && ch[ch.length - 1].fn === R.scene.leave) R.scene.menu();   // ana menüdeyse ★ hemen görünsün
    hooks.toast("★ " + ev.title + ": " + ev.star);
    return;
  }
  modal("★ " + ev.title, ev.invite + "\n\n" + PLACES[ev.place].name + " · " + fmtTime(ev.from) + "–" + fmtTime(ev.to) + " arası.", [
    { text: "Git: " + PLACES[ev.place].name, main: true, fn: () => { if (R.scene) R.scene.leave(); if (!R.scene) goTo(ev.place); } },
    { text: "Sonra", small: true },
  ]);
});

// Olay, yerinin seçeneklerinde ★ ile durur
sceneExtras.push((sc, place) => {
  const out = [];
  for (const ev of EVENTS) if (ev.place === place && open(ev)) out.push({ text: "★ " + ev.star, main: true, fn: () => { play(sc, ev, "start", null); } });
  if (place === "baba" && arzuhalOpen() && isBetween(ARZ_FROM, ARZ_TO)) out.push(flag("arzuhal") ? { text: "Arzuhal meclisi", disabled: true, reason: "Bugünkü arzuhaller dinlendi. Yarın sabah yine gel." } : { text: "Arzuhal meclisine otur (30 dk)", fn: () => arzuhal(sc), main: !open(EVT.divan) });
  if (place === "kutuphane" && isBetween(AKIL_FROM, AKIL_TO)) out.push(flag("akil") ? { text: "Abdi Efendi'nin akıl oyunu", disabled: true, reason: "Abdi Efendi bugünlük yeter diyor: \"Akıl da at gibidir, şehzadem; fazla koşturulmaz.\"" } : { text: "Abdi Efendi'yle akıl oyunu (20 dk)", fn: () => akil(sc) });
  return out;
});

// ============================================================ her gün: arzuhal meclisi (siyaset, adalet)
const ARZ_FROM = 540, ARZ_TO = 720;
const arzuhalOpen = () => S.w.chapter >= 2 && (st("divan").done != null || dayIndex() >= 3);
const ARZ = [
  { t: `Bir köylü değirmenciyi şikâyet ediyor: "Kilesi eksik ölçüyor, ağam! On kile buğday götürdüm, dokuz kile un aldım."`,
    c: [
      { t: "Değirmencinin kilesini kadıya ölçtür", fair: 1, tr: { zeka: .2 }, r: `Kadının adamı kileyi ölçüyor: dibine ince bir tahta çakılmış! Değirmenci para cezasına çarptırılıyor, köylünün unu tamamlanıyor.` },
      { t: "Değirmenciyi azarla, bir daha yapmasın", tr: { cesaret: .1 }, r: `Değirmenci el pençe divan duruyor, yemin billah ediyor. Ertesi hafta yine aynı kileyle ölçecek; ama sen bilmiyorsun.` },
    ] },
  { t: `Dul bir kadın: "Kocam öldü, kayınbiraderim tarlamıza el koydu. Yetim çocuklarım var."`,
    c: [
      { t: "Kadıya havale et: miras şeriata göre bölünsün", fair: 1, tr: { siyasi: .2 }, r: `Kadı mirası hesaplıyor: tarlanın sekizde biri kadının, kalanı çocukların. Kayınbirader homurdanarak çıkıyor.` },
      { t: "Tarlanın hepsini kadına ver", tr: { sosyal: .2 }, r: `Kadın ağlayarak dua ediyor. Ama kayınbirader kadıya gidiyor; hükmün bozulması an meselesi. Merhamet kanunu bilmezse çabuk çöker.` },
      { t: "Aile meselesi; kendi aralarında halletsinler", tr: {}, r: `Kadın boynunu büküp çıkıyor. Kapıda çocuklarından biri dönüp sana bakıyor.` },
    ] },
  { t: `Bir kaftancı: "Bir yeniçeri kaftanımı giydi, parasını vermeden gitti. 'Padişahın kuluyum,' dedi."`,
    c: [
      { t: "Ağasına mektup yaz, parayı ödetsin", fair: 1, tr: { siyasi: .2, cesaret: .1 }, r: `Ağa mektubu okuyunca yeniçeriyi buluyor; parası kaftancının eline geçiyor, yeniçeri de bir hafta kazan başında nöbet tutuyor.` },
      { t: "Kendi kesenden öde (8 akçe)", cost: 8, tr: { sosyal: .2 }, r: `Kaftancı parasını alıp sevinçle çıkıyor. Bayram Ağa başını sallıyor: "Yeniçeri yarın bir kaftan daha giyer."` },
      { t: "Yeniçeriyle uğraşılmaz; sustur", tr: {}, r: `Kaftancı başını eğip çıkıyor. Çarşıda yarın herkes bilecek: Kütahya'da yeniçeriye söz geçmez.` },
    ] },
  { t: `Rum köyünün papazı eğilip bir arzuhal sunuyor: "Kilisemizin damı çöktü. Onarmak için izninizi istiyoruz."`,
    c: [
      { t: "Kanun böyle: eskisini onarmaya izin ver", fair: 1, tr: { siyasi: .3 }, r: `Kâtip izni yazıyor: eski temel üstüne, eski ölçüde onarım. Papaz eğilip teşekkür ediyor. Bayram Ağa kulağına: "Zimmînin hakkı da emanettir, şehzadem."` },
      { t: "Reddet", tr: {}, r: `Papaz bir şey demeden çıkıyor. Bayram Ağa sessizce not alıyor: Kanunnamede bu iznin verileceği yazar.` },
    ] },
  { t: `Bir Halepli tüccar: "Kervansarayda yükümden iki top kumaş çalındı. Kervansaraycı 'bana ne' diyor!"`,
    c: [
      { t: "Kervansaraycı tazmin eder; âdet böyledir", fair: 1, tr: { siyasi: .2, zeka: .1 }, r: `Kervansaraycı söyleniyor ama ödüyor: kapısını kilitleyen o, malı koruyan da o. Tüccar yolu Kütahya'dan geçen herkese bunu anlatacak.` },
      { t: "Malına sahip çıkmalıydın", tr: {}, r: `Tüccar öfkeyle çıkıyor. Halep yolunun kervanları bir dahaki sefere Kütahya'ya uğramayabilir.` },
    ] },
  { t: `Muhtesip bir fırıncıyı getirmiş: "Ekmeği narhtan pahalı satıyor, ağam."\n\nFırıncı yalvarıyor: "Un pahalandı, ağam! Narhla satarsam batarım."`,
    c: [
      { t: "Un fiyatlarını sor: haklıysa narhı düzelttir", fair: 1, tr: { zeka: .3, siyasi: .2 }, need: ["zeka", 10], r: `Değirmenlerden haber getirtiyorsun: un gerçekten pahalanmış, kuraklıktan. Kadıya narhı yeniden tespit ettiriyorsun. Fırıncı da, halk da razı.` },
      { t: "Fırıncıyı cezalandır: narh narhtır", tr: { cesaret: .1 }, r: `Fırıncıya sopa vuruluyor. Ertesi gün fırının kepenkleri kapalı; mahalle ekmeksiz.` },
      { t: "Görmezden gel", tr: {}, r: `Muhtesip omuz silkiyor. Yarın bütün fırıncılar fiyat artıracak.` },
    ] },
  { t: `İki sipahi aynı köyün öşrü için kavgalı: "Köy benim tımarımda!" "Hayır, sınır derenin öbür yakasında!"`,
    c: [
      { t: "Tahrir defterini getirt, sınıra bak", fair: 1, tr: { zeka: .2, siyasi: .2 }, r: `Defter açılıyor: sınır eski değirmenin taşından geçer. Köy ikinciye düşüyor; birincisi dişlerini sıkarak boyun eğiyor.` },
      { t: "Öşrü yarı yarıya bölün", tr: { sosyal: .2 }, r: `İkisi de memnun değil ama kavga bitiyor. Gelecek yıl aynı kavga yine gelecek.` },
    ] },
  { t: `Bir köyün ihtiyarları: "Kuraklık oldu, ağam. Buğday yanmış. Bu yıl vergiyi veremeyiz."`,
    c: [
      { t: "Kadıya keşif yaptır; zarar kadar indir", fair: 1, tr: { siyasi: .3 }, r: `Kadının naibi köye gidiyor: tarlaların yarısı gerçekten yanmış. Vergi yarıya iniyor. Köy kışı çıkaracak.` },
      { t: "Vergi vergidir", tr: {}, r: `İhtiyarlar boyunlarını büküyor. Bahara kadar köyden üç aile kaçacak; tarla boş kalacak.` },
      { t: "Bu yıl hepsini affet", tr: { sosyal: .2 }, r: `Köylüler sevinçten ağlıyor. Ama Bayram Ağa kaşlarını çatıyor: "Hazine de bir köydür, şehzadem. Her kuraklıkta affederseniz asker aç kalır."` },
    ] },
];
async function arzuhal(sc) {
  if (flag("arzuhal")) return sc.menu();
  setFlag("arzuhal");
  const i = counter("arzuhal_sira") % ARZ.length; addCounter("arzuhal_sira");
  const k = ARZ[i];
  const r = await sc.run({ title: "Arzuhalleri dinliyorsun", minutes: 30, kind: "sosyal", mental: 4, physical: 0, traits: { siyasi: .4, sabir: .1 }, who: "bayram" });
  sc.setText(withGains("Bayram Ağa'nın yanında oturuyorsun; arzuhaller birer birer okunuyor.\n\n" + k.t, r));
  const rot = i % k.c.length;   // adil hüküm hep ilk sırada durmasın
  sc.setChoices([...k.c.slice(rot), ...k.c.slice(0, rot)].map(o => {
    const why = blockOf(o);
    return { text: o.t, disabled: !!why, reason: why, fn: () => {
      if (blockOf(o) || (o.cost && !pay(o.cost))) return;
      const gains = Object.fromEntries(Object.entries(o.tr || {}).map(([t, v]) => [t, growTrait(t, v)]));
      if (o.fair) { adil(); if (counter("adalet") === 4) addItibar(2, "Kütahya'da \"adil şehzade\" diye anılıyorsun:"); }
      journal("Arzuhal meclisinde bir davaya hüküm verdin" + (o.fair ? "; hakkı gözettin." : "."), "olay", ["siyaset"]);
      sc.after(o.r + (o.fair ? "\n\n(Adil hüküm: " + Math.min(counter("adalet"), 99) + ")" : ""), { gains });
    } };
  }));
}

// ============================================================ her gün: Abdi Efendi'nin akıl oyunu (zekâ)
const AKIL_FROM = 780, AKIL_TO = 1020;
const AKIL = [
  { q: `"Babalarından on yedi deve kalan üç kardeş: büyüğe yarısı, ortancaya üçte biri, küçüğe dokuzda biri düşer. Deveyi kesmeden nasıl bölersin?"`,
    a: ["Komşudan bir deve ödünç al", "Deveyi satıp parayı böl", "Bölünemez; kadıya git"], ok: 0,
    r: `"Ödünç bir deveyle on sekiz olur: dokuz, altı, iki. On yedi eder; ödünç deve sahibine döner!" Abdi Efendi kahkahayı basıyor. "Hz. Ali'ye atfedilen eski bir hesap bu."` },
  { q: `"Bir kurbağa on arşınlık bir kuyunun dibinde. Gündüz üç arşın çıkar, gece iki arşın kayar. Kaçıncı gün kuyudan çıkar?"`,
    a: ["Onuncu gün", "Sekizinci gün", "Yedinci gün"], ok: 1,
    r: `"Yedi günde yedi arşın çıkar; sekizinci gün üç arşın daha tırmanır ve kenara varır. Bir daha kaymaz; çıkmıştır!"` },
  { q: `"Bir kayıkçı bir kurdu, bir kuzuyu ve bir demet otu karşıya geçirecek. Kayık bir seferde yalnız birini alır. Kurt kuzuyu, kuzu otu yer. Önce hangisini geçirir?"`,
    a: ["Kurdu", "Kuzuyu", "Otu"], ok: 1,
    r: `"Kuzuyu! Kurt otu yemez. Sonra kurdu geçirir, kuzuyu geri getirir; otu geçirir, en son kuzuyu alır." Abdi Efendi parmağını kaldırıyor: "Bazen ileri gitmek için birini geri getirmek gerekir, şehzadem."` },
  { q: `"Satranç tahtasının ilk karesine bir buğday, ikincisine iki, üçüncüsüne dört koyarsın; her kare bir öncekinin iki katı. Altmış dördüncü kareye ne kadar buğday düşer?"`,
    a: ["Bir çuval", "Kütahya'nın bütün ambarları kadar", "Dünyanın bütün ambarları yetmez"], ok: 2,
    r: `"Dünyanın bütün buğdayı yetmez! Satrancı icat eden bilge hükümdardan bunu istemiş; hükümdar önce güldü, sonra hazinesi boşaldı." Abdi Efendi göz kırpıyor: "Küçük bir şey ikiye katlanınca, şehzadem, devleti yer. Borç da öyledir."` },
  { q: `"Bir tüccar bir atı yüz akçeye alır, yüz yirmiye satar. Sonra yüz kırka geri alır, yüz altmışa satar. Kârı ne kadar?"`,
    a: ["Yirmi akçe", "Kırk akçe", "Altmış akçe"], ok: 1,
    r: `"Kırk! İki ayrı alışveriş say: ilkinde yirmi, ikincisinde yirmi. Ortadaki 'zarar' göz aldanmasıdır."` },
  { q: `"Bir adam bir resme bakıp der ki: 'Kardeşim yok; ama bu adamın babası, babamın oğludur.' Resimdeki kim?"`,
    a: ["Kendisi", "Oğlu", "Babası"], ok: 1,
    r: `"Babamın oğlu, kardeşi olmayan adam için kendisidir. Resimdekinin babası kendisiyse, resimdeki oğludur!"` },
  { q: `"Bir kervan günde sekiz fersah gider; Bursa yirmi dört fersah. Bir gün sonra arkasından günde on iki fersah giden bir ulak çıkar. Ulak kervana nerede yetişir?"`,
    a: ["Yolun yarısında", "Bursa kapısında", "Hiç yetişemez"], ok: 1,
    r: `"Üçüncü günün sonunda kervan yirmi dört fersahta, ulak da iki günde yirmi dört fersahta: Bursa kapısında buluşurlar!"` },
  { q: `"Bir altın on gümüşe denk. Bir kesede üç altın, beş gümüş var. Kese kaç gümüş eder?"`,
    a: ["On sekiz", "Otuz beş", "Elli üç"], ok: 1,
    r: `"Otuz altın değil, otuz gümüş; artı beş: otuz beş. Hazine defterini tutan bunu yanlış yaparsa, şehzadem, bütün sancak yanlış yaşar."` },
];
async function akil(sc) {
  if (flag("akil")) return sc.menu();
  setFlag("akil");
  const i = counter("akil_sira") % AKIL.length; addCounter("akil_sira");
  const k = AKIL[i];
  const r = await sc.run({ title: "Abdi Efendi'yle oturuyorsun", minutes: 20, kind: "zihinsel", mental: 3, physical: 0, traits: { zeka: .3 }, who: "abdi" });
  sc.setText(withGains("Abdi Efendi gözlüğünü burnunun ucuna indiriyor, parmaklarını birbirine kenetliyor:\n\n" + k.q, r));
  let hinted = false;
  const ans = j => () => {
    const ok = j === k.ok;
    const gains = { zeka: growTrait("zeka", ok ? (hinted ? .35 : .6) : .2), ...(ok && !hinted ? { sabir: growTrait("sabir", .1) } : {}) };
    if (ok) addCounter("akil_dogru");
    sc.after((ok ? "Abdi Efendi'nin yüzü aydınlanıyor. " : "Abdi Efendi gülümseyerek başını sallıyor: \"Olmadı, şehzadem. Dinle:\" ") + k.r, { gains });
  };
  const HINT = ["Bazen elinde olmayan bir şeyi ödünç alırsın.", "Son gün geceyi bekleme.", "Kim kimi yer, onu düşün.", "İkiye katlanan her şey, sandığından hızlı büyür.", "İki ayrı alışveriş say.", "Babamın oğlu kimdir, kardeşi olmayana?", "Kervanın kaçıncı günde nerede olduğunu say.", "Altın ile gümüşü karıştırma."];
  const show = () => sc.setChoices([
    ...k.a.map((t, j) => j).sort((a, b) => ((a + i) % k.a.length) - ((b + i) % k.a.length)).map(j => ({ text: k.a[j], fn: ans(j) })),
    hinted ? null : { text: "İpucu iste (kazancın azalır)", small: true, fn: () => { hinted = true; sc.addText("\n\nAbdi Efendi fısıldıyor: \"" + HINT[i] + "\""); show(); } },
  ].filter(Boolean));
  show();
}
