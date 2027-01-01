// Büyük olaylar: günlere serpilmiş, seçimli ve dallanan sahneler.
// Her olay belli bir günde (kaçırılırsa ertesi gün de), belli bir yerde ve saatte olur.
// Vakti gelince haber gelir ("Git" / "Sonra"); o yere gidince olay ★ ile seçeneklerde durur.
// Her seçim yeni seçimler doğurur; bazı yollar özellik, bazıları akçe ister.
// Ayrıca her gün tekrar eden iki iş: selamlıkta arzuhal meclisi (siyaset, adil şehzade şöhreti)
// ve kütüphanede Abdi Efendi'nin akıl oyunu (zekâ).
import { _t } from "./i18n.js";
import { PLACES, TRAITS } from "./config.js";
import { S, R, hooks, isteMi, dayIndex, mod, isBetween, journal, counter, addCounter, flag, setFlag, tahtta } from "./state.js";
import { changeRel, growTrait, minuteListeners } from "./sim.js";
import { sceneExtras, withGains, goTo } from "./scenes.js";
import { modal } from "./ui.js";
import { mapLearn } from "./harita.js";
import { pay, akce, earn } from "./shop.js";
import { addItibar, itibar } from "./horse.js";
import { fmtTime, MIN, esc, meets, needWord, tamCumle } from "./util.js";
import { talkerCanvas, hasTalker } from "./talker.js";
import { playChess } from "./boards.js";
import { drawYangin } from "./yanginart.js";

const EV = () => (S.w.events = S.w.events || {});
const st = id => EV()[id] || (EV()[id] = {});
const T = id => S.p.traits[id] || 0;
const c = () => S.w.counters;
const TNAME = Object.fromEntries(TRAITS.map(t => [t.id, t.name]));
const grant = id => { S.w.inv[id] = (S.w.inv[id] || 0) + 1; };
const adil = (n = 1) => addCounter("adalet", ((S.w.books || {}).kitap_ahlak || 0) >= 5 ? n * 2 : n);   // Ahlâk-ı Alâî: adil hüküm iki sayılır

// ============================================================ olaylar
// düğüm: { t: metin | () => metin, who, c: [seçenek] } · seçeneği olmayan düğüm olayı bitirir.
// seçenek: { t, to, min, kind, tr: {özellik: artış}, need: [özellik, değer], cost, fx(), if(), main, small, who, busy }
const EVENTS = [
  // ---------------------------------------------------------- 1. gün sabahı: babanın divanı (siyaset)
  { id: "babadivan", planned: true, day: 0, span: 0, place: "baba", from: 480, to: 600, who: "baba", title: _t("Babanın divanı"),
    invite: _t`Babanın çavuşu kapında: "Şehzade Selim hazretleri divanda. 'Oğlum da gelsin, dinlesin,' buyurdu."`,
    star: _t("Babanın divanında otur"),
    n: {
      start: { t: _t`Selamlıkta baban minderinde; yanında kethüda Bayram Ağa ve kâtip. Kapıda köylüler, sipahiler, tüccarlar.\n\nBaban seni yanına oturtuyor, sonra soruyor:\n\n"Altıntaş'ın bir köyü kıtlıkta tohumluk buğdayını yemiş. Şimdi ekecek tohumu yok. Ne yapmalı, oğlum?"`,
        c: [
          { t: _t`"Sancak ambarından tohumluk ödünç verelim; hasatta geri alırız."`, to: "odunc", min: 90, busy: _t("Divanı dinliyorsun"), tr: { siyasi: .5, zeka: .2 }, fx: () => { changeRel("baba", "saygi", 3); changeRel("baba", "guven", 2); addCounter("baba_divan_iyi"); } },
          { t: _t`"Tohumluğunu yiyen ceza görmeli; başkalarına ibret olsun."`, to: "ceza", min: 90, busy: _t("Divanı dinliyorsun"), tr: { sosyal: -0.2 }, itb: -1 },
          { t: _t`"Bu yıl vergilerini affedelim."`, to: "af", min: 90, busy: _t("Divanı dinliyorsun"), tr: { siyasi: .3, sosyal: .2 } },
          { t: _t`"Bilmiyorum, baba. Siz ne yapardınız?"`, to: "sor", min: 90, busy: _t("Divanı dinliyorsun"), tr: { siyasi: .3, sabir: .2 } },
        ] },
      odunc: { t: _t`Baban bir an sana bakıyor, sonra Bayram Ağa'ya dönüyor: "Duydun mu? Ambardan yüz kile tohumluk; hasatta geri alınsın." Sana dönerken bıyığının altında bir gülümseme: "Aç köylü ne vergi verir ne asker. Tok köylü ikisini de verir."`, next: "son" },
      ceza: { t: _t`Baban başını iki yana sallıyor. "Aç adam tohumu da yer, oğlum. Kanun açlığı bilmez ama sancakbeyi bilmeli. Cezayla tarla ekilmez." Bayram Ağa'ya dönüyor: "Ambardan tohumluk verin, hasatta geri alın."`, fx: () => changeRel("baba", "saygi", -1), next: "son" },
      af: { t: _t`"Affedersen gelecek yıl hazine neyle asker besler?" diyor baban. "Ama iyi niyetin var. Affetme, ödünç ver: tohumluk ödünç verilir, hasatta geri alınır."`, next: "son" },
      sor: { t: _t`Baban gülüyor: "Bilmediğini söyleyen öğrenir, oğlum." Bayram Ağa'ya dönüyor: "Ambardan tohumluk verin, hasatta geri alınsın." Sonra sana: "Aç köylü ne vergi verir ne asker. Bunu unutma."`, fx: () => changeRel("baba", "sevgi", 2), next: "son" },
      son: { t: _t`Divan kuşluk vaktine doğru dağılıyor. Çıkarken baban elini omzuna koyuyor: "Bir gün senin de bir divanın olacak. Dinlemeyi şimdiden öğren."`,
        fx: () => journal(_t`Babanın divanında oturdun. Baban, kıtlıkta tohumluğunu yiyen köye ambardan ödünç tohum verdirdi: "Aç köylü ne vergi verir ne asker."`, "olay", ["siyaset"]) },
    } },

  // ---------------------------------------------------------- 1. gün: gezgin derviş (zekâ)
  { id: "dervis", day: 0, place: "bahce", from: 840, to: 1080, who: "dervis", goz: "kapali", title: _t("Bahçede bir derviş"),
    invite: _t`Bahçıvan Yusuf Usta haber yolladı: bahçe kapısının dibine keçe külahlı, yaşlı bir derviş oturmuş. Gelene geçene bilmece soruyor; bilene bir sır vereceğini söylüyor.`,
    star: _t("Keçe külahlı derviş bilmece soruyor"),
    n: {
      start: { t: _t`Derviş bir çınarın dibine bağdaş kurmuş; asası dizinde, gözleri kapalı. Ayak sesini duyunca gülümsüyor.\n\n"Şehzade misin? Ayak sesinden belli; acele eder ama korkar. Üç bilmecem var. Bilirsen sana bir sır veririm, bilemezsen bir dua."`,
        c: [
          { t: _t`"Sor bakalım, derviş baba."`, to: "b1", min: 5, kind: "sosyal", busy: _t("Dervişi dinliyorsun"), main: true },
          { t: _t`"Bilmece çocuk işidir."`, to: "kibir", small: true, tr: { sosyal: -0.2 } },
        ] },
      kibir: { t: _t`Derviş gülüyor: "Taht da çocuk işidir, şehzade. Büyükler oynar, çocuklar ölür." Asasını alıp kalkıyor; bir daha dönüp bakmıyor.` },
      b1: { t: _t`"Ak tarlaya kara tohum ekerler; elle ekilir, dille biçilir. Nedir?"`, sik: 1,
        c: [
          { t: _t("Ekin"), to: "b1y", fx: () => { st("dervis").yanlis = 1; } },
          { t: _t("Yazı"), to: "b1d", tr: { zeka: .4 }, fx: () => { st("dervis").dogru = (st("dervis").dogru || 0) + 1; } },
          { t: _t("Bahar"), to: "b1y", fx: () => { st("dervis").yanlis = 1; } },
          { t: _t("Biraz düşün"), to: "b1x", min: 10, tr: { zeka: .2, sabir: .1 }, busy: _t("Bilmeceyi düşünüyorsun"), if: () => !st("dervis").b1x },
        ] },
      b1x: { t: () => { st("dervis").b1x = 1; return T("zeka") >= 11 ? _t`Ak tarla… bembeyaz bir şey. Kara tohum… küçük, kara, dizi dizi. Hocanın kâğıdı geliyor gözünün önüne, mürekkep, kalem…` : _t`Ak tarla… kar mı? Kara tohum… Bir türlü oturtamıyorsun. Derviş sabırla bekliyor.`; }, sik: 1,
        c: [
          { t: _t("Ekin"), to: "b1y", fx: () => { st("dervis").yanlis = 1; } },
          { t: _t("Yazı"), to: "b1d", tr: { zeka: .3 }, fx: () => { st("dervis").dogru = (st("dervis").dogru || 0) + 1; } },
          { t: _t("Bahar"), to: "b1y", fx: () => { st("dervis").yanlis = 1; } },
        ] },
      b1d: { t: _t`"Yazı! Kâğıt tarla, mürekkep tohum. Okuyan biçer." Derviş başını sallıyor: "İkincisi."\n\n"Biri ak, biri kara; birbirini kovalar. Ne biri yorulur, ne öteki yetişir."`, nod: 1, c: "b2" },
      b1y: { t: _t`Derviş başını iki yana sallıyor: "Ekini orakla biçerler, dille değil. Cevap yazıydı: kâğıt tarla, mürekkep tohum." Sonra: "İkincisi."\n\n"Biri ak, biri kara; birbirini kovalar. Ne biri yorulur, ne öteki yetişir."`, hayir: 1, c: "b2" },
      b2c: { sik: 1, c: [
        { t: _t("Gece ile gündüz"), to: "b2d", tr: { zeka: .4 }, fx: () => { st("dervis").dogru = (st("dervis").dogru || 0) + 1; } },
        { t: _t("Ak at ile kara at"), to: "b2y" },
        { t: _t("Ak koyun ile kara koyun"), to: "b2y" },
      ] },
      b2d: { t: _t`"Gece ile gündüz. Felek döndükçe kovalarlar." Derviş başını sallıyor, sonra sesini alçaltıyor: "Üçüncüsü."\n\n"Herkes ister, az kişi bulur. Bulan tutamaz, tutan götüremez."`, nod: 1, c: "b3" },
      b2y: { t: _t`"Gece ile gündüz, şehzade. Atlar yorulur; onlar yorulmaz." Derviş sesini alçaltıyor: "Üçüncüsü."\n\n"Herkes ister, az kişi bulur. Bulan tutamaz, tutan götüremez."`, hayir: 1, c: "b3" },
      b3c: { sik: 1, c: [
        { t: _t("Altın"), to: "b3y" },
        { t: _t("Taht"), to: "b3t" },
        { t: _t("Dünya"), to: "b3d", tr: { zeka: .5, siyasi: .2 }, fx: () => { st("dervis").dogru = (st("dervis").dogru || 0) + 1; } },
      ] },
      b3t: { t: _t`Derviş yüzünü sana dönüyor; gözleri hâlâ kapalı. "Taht da dünyadandır, şehzade. Ama ben dünyayı sordum. Sen tahtı düşünüyorsun." Bu sözden sonra ikiniz de susuyorsunuz.`, hayir: 1, c: "son" },
      b3y: { t: _t`"Altını bulan tutar da, şehzade; götüremez ama. Cevap dünyaydı."`, hayir: 1, c: "son" },
      b3d: { t: _t`"Dünya!" Derviş ilk kez gözlerini açıyor; gözleri bulutlu, kör. "Bunu bilen, onu tutmaya da kalkmaz belki."`, nod: 1, goz: "kor", c: "son" },
      sonc: { c: [
        { t: _t("Vaat ettiği sırrı iste"), to: "sir", if: () => (st("dervis").dogru || 0) >= 1, main: true },
        { t: _t("Duasını al"), to: "dua" },
        { t: _t("Ekmek ve iki akçe sadaka ver"), cost: 2, to: "sadaka", small: true, if: () => !st("dervis").sadaka },
      ] },
      // bildiğin bilmece sayısı arttıkça sözleri değerlenir
      sir: { t: () => {
          const n = Math.min(3, st("dervis").dogru || 0);
          let t = n >= 3 ? _t("Derviş seni yanına çekiyor: \"Üçünü de bildin. Üç söz hakkın var, şehzade; dinle.\"")
            : n === 2 ? _t("Derviş kulağına eğiliyor: \"İki bilmece bildin; iki söz hakkın var.\"")
            : _t("Derviş kulağına eğiliyor: \"Bir bilmece bildin; bir söz hakkın var.\"");
          t += "\n\n" + _t("\"Sarayda bir soru doğduğunda cevabı yüksek yerlerde arama. Atların, kapıların ve anaların bildiği çoktur.\"");
          if (n >= 2) t += "\n\n" + _t("\"Bu sarayda duvarların da kulağı var. En çok konuşandan değil, en az konuşandan sakın.\"");
          if (n >= 3) t += "\n\n" + _t("\"Sonuncusu, en değerlisi: bildiğini hemen söyleme. Bir sırrı tutan, onu söyleyenden güçlüdür; divanda da, sofrada da.\"");
          return t + "\n\n" + _t("Sonra servilerin arasında kayboluyor.");
        },
        fx: () => {
          const n = Math.min(3, st("dervis").dogru || 0);
          addCounter("dervis_sir");
          growTrait("gozlem", .1 + .15 * n); if (n >= 3) growTrait("siyasi", .4);
          journal(_t("Derviş: Bir soru doğunca cevabı atlara, kapılara ve analara sor."), "duyulan", ["sir"]);
          if (n >= 2) journal(_t("Derviş: Sarayda duvarların kulağı var; en az konuşandan sakın."), "duyulan", ["sir"]);
          if (n >= 3) journal(_t("Derviş: Sırrı tutan, söyleyenden güçlüdür."), "duyulan", ["sir"]);
        } },
      dua: { t: _t`Derviş elini başına koyuyor: "Allah zihnini açsın, yolunu aydınlatsın." Asasına dayanıp kalkıyor. "Yine gelirim belki. Belki gelmem."`, fx: () => journal(_t("Bahçede gezgin bir derviş sana bilmeceler sordu ve dua etti."), "olay") },
      sadaka: { t: _t`Dervişin avucuna iki akçe ve sıcak bir somun bırakıyorsun. Ekmeği öpüp alnına götürüyor: "Veren el, alan elden üstündür. Bunu unutma, şehzade."`, fx: () => { st("dervis").sadaka = 1; changeRel("bostanci", "sevgi", 2); growTrait("sosyal", .2); }, c: "son" },
    } },

  // ---------------------------------------------------------- 2. gün: arzuhal divanı (siyaset)
  { id: "divan", planned: true, day: 1, place: "baba", from: 570, to: 750, who: "bayram", title: _t("Dilekçe divanı"),
    invite: _t`Babanın yokluğunda sancağın kethüdası Bayram Ağa selamlıkta dilekçe dinleyecek. Bir çavuş geldi: "Ağa, şehzademiz de teşrif etsin, halk onu görsün, diyor."`,
    star: _t("Bayram Ağa'nın dilekçe divanına katıl"),
    n: {
      start: { t: _t`Selamlığın önü dilekçeli köylülerle dolu. Babanın minderi boş; Bayram Ağa yanında ayakta.\n\n"Babanızın yerine siz oturun, şehzadem. Halk adaleti bir yüzde görmek ister."`,
        c: [
          { t: _t("Babanın minderine otur"), to: "su", tr: { cesaret: .3 }, fx: () => { st("divan").minder = 1; addItibar(1); }, need: ["cesaret", 10], main: true },
          { t: _t("Bayram Ağa'nın yanında ayakta dur, dinle"), to: "su" },
          { t: _t`"Bu iş bana büyük."`, to: "kac", small: true, kork: true, tr: { siyasi: -0.2 } },
        ] },
      kac: { t: _t`Bayram Ağa bir an duraklıyor, sonra eğiliyor. "Nasıl emrederseniz." Arkandan köylülerin fısıltısını duyuyorsun: "Babası olsa otururdu."`, fx: () => addCounter("divan_kac") },
      su: { t: () => (st("divan").minder ? _t`Minder yumuşak ama sırtın kaskatı. Bütün gözler sende.` : _t`Bayram Ağa minderin kenarına iliştiriyor; sen yanında duruyorsun.`)
          + _t`\n\nİlk dava: İki köy, Porsuk'tan ayrılan bir ark için kavgalı. Yukarı köyün ağası arkı kesmiş, aşağı köyün bostanları kuruyor.\n\n"Ark bizim toprağımızdan geçer!" diye bağırıyor ağa. Aşağı köyün ak sakallı ihtiyarı sakin: "Su Allah'ın malıdır, ağa."`,
        c: [
          { t: _t`"Suyu gün aşırı paylaşın."`, to: "su_pay", min: 15, tr: { siyasi: .4, sabir: .2 } },
          { t: _t`"Sayım defterine bakalım: ark kimin adına yazılı?"`, to: "defter", min: 20, tr: { siyasi: .5, zeka: .3 }, need: ["zeka", 11], main: true },
          { t: _t`"Toprak kimin, su onundur."`, to: "su_zalim", min: 10, tr: { siyasi: -0.2 }, itb: -1 },
        ] },
      su_pay: { t: _t`İki taraf da homurdanıyor ama boyun eğiyor. Bayram Ağa kulağına eğiliyor: "Fena değil, şehzadem. Yarı yarıya razı olan, kavgayı yarıda bırakır."`, fx: () => adil(), next: "vergi" },
      defter: { t: _t`Kâtip tozlu defteri açıyor: "Burada, şehzadem: ark üç yüz yıllık bir vakıf arkı. Şartı açık: iki köy suyu ortak kullanacak."\n\nYukarı köyün ağası kızarıyor. Aşağı köyün ihtiyarı ellerini göğe açıyor.`,
        c: [
          { t: _t`"Vakfın şartı neyse o."`, to: "defter_son", min: 10, tr: { siyasi: .3 }, fx: () => { adil(); addItibar(1, _t("Vakfın hakkını gözettin:")); } },
          { t: _t`"Arkı kesen ağa, kuruyan bostanın zararını ödesin."`, to: "defter_son", min: 10, tr: { siyasi: .4, cesaret: .2 }, need: ["siyasi", 8], fx: () => { adil(2); addItibar(2, _t("Zararı ödettin:")); } },
        ] },
      defter_son: { t: _t`Divanda bir uğultu yükseliyor. Bayram Ağa sana bakıp gülümsüyor: "Babanız defter açtırmayı severdi. Kalem kılıçtan uzun yaşar, derdi."`, next: "vergi" },
      su_zalim: { t: _t`Yukarı köyün ağası sırıtıyor. Aşağı köyün ihtiyarı başını öne eğip çıkıyor; kapıda bir an duruyor ama bir şey demiyor. Bayram Ağa sessizce bir not alıyor.`, fx: () => addCounter("divan_zalim"), next: "vergi" },
      vergi: { t: _t`İkinci dava: Esmer yüzlü bir köylü kadın, kucağında çocuğu. "Sipahi Hızır Bey öşrü iki kat aldı, ağam. Kışa ekmeğimiz kalmadı."\n\nHızır Bey kapıda; kılıcının kabzasına dayanmış, sıkılmış bir yüzle bekliyor.`,
        c: [
          { t: _t("⚔ Sipahiyi huzura çağır, hesap sor"), to: "sipahi", min: 10, kind: "sosyal", who: "bayram", tr: { cesaret: .3, siyasi: .2 }, need: ["cesaret", 11], main: true },
          { t: _t("Kadına kendi harçlığından on akçe ver"), cost: 10, to: "kese", min: 5, tr: { sosyal: .3 } },
          { t: _t("Bayram Ağa'ya bırak"), to: "agaya", min: 5, tr: { siyasi: .1, cesaret: -0.1 } },
        ] },
      sipahi: { t: _t`Hızır Bey içeri giriyor, gönülsüzce eğiliyor. "Kanunnameyi ben mi yazdım, şehzadem? Köylü yalan söyler. Kıtlık var, herkes ağlar."`,
        c: [
          { t: _t`"Kadı kanunnameye baksın; fazla alındıysa geri verilsin."`, to: "kadi", min: 15, tr: { siyasi: .5 }, fx: () => { adil(); addItibar(1); } },
          { t: _t`"Fazlayı bugün geri ver; yoksa tımarını babama yazarım!"`, to: "tehdit", min: 10, tr: { cesaret: .5, siyasi: .2 }, need: ["cesaret", 13], fx: () => { adil(); addItibar(2, _t("Sipahiye diklendin:")); addCounter("sipahi_kin"); } },
          { t: _t`Hızır Bey'in kulağına eğil: "Yarısını geri ver, mesele kapansın."`, to: "pazarlik", min: 15, tr: { siyasi: .3, ikna: .4, sosyal: .1 }, need: ["siyasi", 9] },
        ] },
      kadi: { t: _t`Ertesi sabah Kütahya kadısının mührüyle bir karar geliyor: Fazla alınan öşür geri verilecek. Kadın, kapıda senin için dua etmiş.\n\nHızır Bey'in seni selamlarken başını biraz daha az eğdiğini fark ediyorsun.`, next: "rusvet" },
      tehdit: { t: _t`Hızır Bey'in yüzü kıpkırmızı oluyor ama keseyi çıkarıp kadının önüne atıyor. Divan buz kesiyor. Kapıdaki sipahiler birbirine bakıyor.\n\nBayram Ağa fısıldıyor: "Doğru yaptınız. Ama sipahi kinini unutmaz, şehzadem."`, next: "rusvet" },
      pazarlik: { t: _t`Hızır Bey bir an düşünüyor, sonra omuz silkiyor: "Şehzadem hatırına." Kadın ağlayarak elini öpmeye uzanıyor. Kimse kazanmadı, kimse kaybetmedi; ama herkes yüzünü kurtardı.`, fx: () => adil(), next: "rusvet" },
      kese: { t: _t`Kadın akçeleri alıp elini öpüyor. Bayram Ağa kaşlarını kaldırıyor: "Kendi harçlığınızdan adalet olmaz, şehzadem. Sipahi gelecek yıl yine iki kat alır."`, next: "rusvet" },
      agaya: { t: _t`Bayram Ağa "Bakarız," diyor ve davayı ertesi haftaya bırakıyor. Kadın çocuğunu bağrına basıp çıkıyor.`, next: "rusvet" },
      rusvet: { t: _t`Divan dağılırken ipek kaftanlı bir tüccar yanına sokuluyor; kuşağından ağır bir kese çıkarıyor.\n\n"Şehzadem, Kütahya'nın narhı pek düşük. Kadı efendiye bir söz söyleseniz de fiyatlar biraz yükselse… Bu da sizin zahmetiniz için."`,
        c: [
          { t: _t("Keseyi al"), to: "aldi", min: 5, tr: { siyasi: -0.4, cesaret: -0.3 }, itb: -3, fx: () => { earn(20, _t("Tüccarın kesesi:")); addCounter("rusvet_aldi"); changeRel("baba", "saygi", -2); } },
          { t: _t("Keseyi geri it"), to: "itti", min: 5, tr: { sabir: .2 }, fx: () => addItibar(1) },
          { t: _t("Tüccarı Bayram Ağa'ya göster"), to: "ihbar", min: 10, tr: { siyasi: .4, cesaret: .2 }, need: ["siyasi", 8], fx: () => { adil(); addItibar(2, _t("Rüşveti ihbar ettin:")); } },
        ] },
      aldi: { t: _t`Kese ağır ve sıcak. Tüccar eğilip uzaklaşıyor. Bayram Ağa'nın gözü bir an keseye takılıyor; sonra başka yere bakıyor.\n\nBu akşam annenin sofrasında bu keseden söz etmesen iyi olur.`,
        fx: () => journal(_t("Divandan sonra bir tüccardan narh için rüşvet aldın."), "olay", ["sir"]), next: "bitti" },
      itti: { t: _t`Keseyi geri itiyorsun. Tüccar bozuluyor, sonra yüzüne bir gülümseme yapıştırıp eğiliyor. Arkandan Bayram Ağa'nın memnun öksürüğünü duyuyorsun.`, next: "bitti" },
      ihbar: { t: _t`Bayram Ağa tüccarı yakasından tutup muhtesibe gönderiyor. Çarşıda ertesi gün herkes bunu konuşuyor: "Şehzade keseyi geri itmiş, üstelik ihbar etmiş!"`, next: "bitti" },
      bitti: { t: _t`Bayram Ağa seni kapıya kadar geçiriyor. "Her sabah dilekçe dinlenir, şehzadem. Babanız dönene kadar gelirseniz kapı size açık." Eğilip ekliyor: "Halk adaleti bir kez görünce, hep onu arar."`,
        fx: () => journal(_t("Babanın yokluğunda dilekçe divanına katıldın. Kethüda Bayram Ağa her sabah selamlıkta dilekçe meclisine gelebileceğini söyledi."), "olay", ["siyaset"]) },
    } },

  // ---------------------------------------------------------- 2. gün gecesi: ahırda hırsız
  { id: "hirsiz", day: 1, place: "avlu", from: 1230, to: 1380, who: "kerem", title: _t("Ahırda hırsız"),
    invite: _t`Ahırın oradan bir gürültü geliyor: bir at kişniyor, Seyis Hasan'ın sesi yükseliyor: "Hırsız! Tutun!" Muhafızlar yakaladıkları birini avluya, kapının önüne getiriyor.`,
    star: _t("Seyis Hasan bir at hırsızı yakaladı"),
    n: {
      start: { t: _t`Avlunun ortasında, fenerin ışığında Seyis Hasan bir çocuğu yakasından tutmuş: on üç yaşlarında, yalınayak, saçı başı saman içinde. Kırat'ın yularını çözerken yakalanmış.\n\nÇocuk kurtulmaya çalışmıyor bile; yalnızca sana bakıyor.`,
        c: [
          { t: _t`"Neden çaldın?"`, to: "neden", min: 10, kind: "sosyal", tr: { sosyal: .2, gozlem: .1 }, busy: _t("Çocuğu dinliyorsun"), main: true },
          { t: _t("⚔ Kim gönderdi seni? (kapıya bak)"), to: "kim", tr: { cesaret: .3, gozlem: .2 }, need: ["cesaret", 11] },
          { t: _t`"Muhafızları çağır!"`, to: "muhafiz" },
        ] },
      kim: { t: () => T("gozlem") >= 11
          ? _t`Çocuğun gözü avlu kapısına kayıyor. Duvarın dibinde iki gölge koşmaya başlıyor! "Muhafız! Kapıda iki kişi!"\n\nMuhafızlar birini yakalıyor: Kütahya'nın bilinen at hırsızlarından biri.`
          : _t`Çocuk titriyor: "Kimse… kimse göndermedi." Dışarıda bir şey kıpırdıyor gibi ama karanlıkta seçemiyorsun.`,
        fx: () => { if (T("gozlem") >= 11) { st("hirsiz").cete = 1; addItibar(1, _t("At hırsızını yakalattın:")); } },
        c: [{ t: _t`Çocuğa dön: "Şimdi anlat."`, to: "neden" }] },
      neden: { t: () => (st("hirsiz").cete ? _t`Çocuk ağlamaya başlıyor: "O adamlar dedi ki bir at getirirsem babamın borcunu silerler…" ` : ``)
          + _t`"Babam Yörük, şehzadem. Kışlağa inerken atımız öldü; göç yolda kaldı. Bir at götürsem… Ben Kerem, Karaca Bey'in obasındanım."`,
        c: [
          { t: _t("Bırakın gitsin; yanına bir somun ve bir battaniye verin"), to: "birak", tr: { sosyal: .4, sabir: .2 }, fx: () => { addCounter("yoruk_cocuk"); changeRel("bostanci", "sevgi", 1); } },
          { t: _t("Kadıya teslim edin; kanun neyse o"), to: "kadi", tr: { siyasi: .3 } },
          { t: _t("Sabaha kadar ahırda çalışsın, sonra gitsin"), to: "calis", tr: { siyasi: .2, sosyal: .2 }, fx: () => addCounter("yoruk_cocuk") },
        ] },
      muhafiz: { t: _t`Muhafızlar çocuğu kolundan sürükleyip götürüyor. Kapıda dönüp sana bakıyor; gözlerinde korku değil, bir tür hayal kırıklığı var.\n\nSeyis Hasan başını sallıyor: "Yörük çocuğu, şehzadem. Kadı ne der bilinmez."`, fx: () => addCounter("yoruk_kin") },
      birak: { t: _t`Kerem bir an inanamıyor. Sonra elini öpüp karanlığa koşuyor. Seyis Hasan homurdanıyor: "Yarın bütün Yörükler ahırımızı bilir, şehzadem." Ama gülümsüyor.`,
        fx: () => journal(_t("Gece ahırda at çalmaya çalışan Yörük çocuğu Kerem'i bağışladın. Karaca Bey'in obasındanmış."), "olay") },
      kadi: { t: _t`Kerem'i muhafızlara teslim ediyorsun. Kadı sabah onu dinleyecek; belki sopa, belki zindan. Seyis Hasan bir şey demiyor, yalnızca yemliği dolduruyor.`,
        fx: () => { addCounter("yoruk_kin"); journal(_t("Gece ahırda yakalanan Yörük çocuğunu kadıya teslim ettin."), "olay"); } },
      calis: { t: _t`Kerem sabaha kadar ahırı temizliyor, atları suluyor. Şafakta yanına bir somun koyup yolluyorsun. Gözleri dolu: "Bunu obada anlatacağım, şehzadem."`,
        fx: () => journal(_t("Yörük çocuğu Kerem'i sabaha kadar ahırda çalıştırıp bağışladın."), "olay") },
    } },

  // ---------------------------------------------------------- 3. gün: Tebrizli tüccarla satranç (zekâ)
  { id: "satranc", day: 2, place: "avlu", from: 780, to: 1020, who: "tuccar", title: _t("Tebrizli tüccar"),
    invite: _t`Avluda Tebrizli bir ipek tüccarı satranç tahtası açmış. Kendini yenene Tebriz ipeğinden bir mendil vereceğini söylüyor; muhafızlar bile başına toplanmış.`,
    star: _t("Tebrizli tüccar satranç oynuyor"),
    n: {
      start: { t: _t`Hâce Ferruh, kırmızı sakallı, ipek sarıklı bir Acem tüccarı. Önünde fildişi taşlı bir tahta.\n\n"Şah Tahmasb'ın sarayında bile beni yenen az çıktı, şehzadem. Bir el oynar mısınız? Kaybederseniz bir şey istemem; dua ederim."`,
        c: [
          { t: _t("Oyna"), to: "sonuc", board: () => ferruhGame(), min: 15, kind: "zihinsel", busy: _t("Taşları topluyorsunuz"), main: true },
          { t: _t("Önce izle, sonra oynarsın"), to: "izle", min: 15, tr: { gozlem: .3, zeka: .2 }, busy: _t("Oyunları izliyorsun") },
        ] },
      izle: { t: _t`Ferruh iki muhafızı arka arkaya yeniyor. Dikkatini çekiyor: her oyunda erken bir taşını feda ediyor gibi yapıyor; alan kaybediyor.`, fx: () => { st("satranc").izledi = 1; }, c: [{ t: _t("Şimdi sen oyna"), to: "sonuc", board: () => ferruhGame(), min: 15, kind: "zihinsel", busy: _t("Taşları topluyorsunuz"), main: true }] },
      sonuc: { t: () => {
          const s = st("satranc"), p = s.puan || 0;
          if (s.resigned) { return _t`Taşlarını topluyorsun. Ferruh gülümsüyor: "Akıllı adam bilmediği savaşı uzatmaz. Yine gelin, şehzadem."`; }
          if (s.beraber) { return _t`Ferruh elini uzatıyor: "Kabul. Akıllı adam bilmediği savaşı uzatmaz." Muhafızlar alkışlıyor.`; }
          if (p >= 2) { s.kazandi = 1; grant("ipek_mendil"); addItibar(1, _t("Satrançta Tebrizli tüccarı yendin:")); return _t`"Şah mat." Avluda bir an sessizlik, sonra muhafızlar sevinçle bağırıyor! Ferruh şahını eğip çekiyor, sonra koynundan ince bir Tebriz ipeği mendil çıkarıyor: "Söz sözdür, şehzadem. Tebriz'de anlatacağım: Kütahya'da bir çocuk beni yendi."`; }
          return p >= 1 ? _t`Son hamlede şahın kaçıyor; oyun berabere bitiyor. Ferruh başını eğiyor: "İyi oynadınız. Bir dahaki sefere tuzağıma da düşmezsiniz."` : _t`Ferruh'un şahı ellerinin arasından kayıp gidiyor; üç hamle sonra mat oluyorsun. "Kaybetmek de öğretir, şehzadem. Ben otuz yıl kaybettim."`;
        },
        c: [
          { t: _t("Tebriz'den, Şah'ın sarayından haber sor"), to: "tebriz", min: 15, kind: "sosyal", tr: { siyasi: .5 }, busy: _t("Ferruh'u dinliyorsun"), main: true },
          { t: _t("İpeğin fiyatını, kervan yollarını sor"), to: "ipek", min: 10, kind: "sosyal", tr: { zeka: .2, siyasi: .2 }, busy: _t("Ferruh'u dinliyorsun") },
          { t: _t("Teşekkür et, ayrıl"), to: "veda", small: true },
        ] },
      tebriz: { t: _t`Ferruh sesini alçaltıyor: "Şah Tahmasb yaşlandı. Oğulları birbirini yiyor; biri yirmi yıldır zindanda. Şah ölünce taht kardeş kanıyla boyanır."\n\nSana bakıyor. "Taht kavgası her sarayda aynıdır."`,
        fx: () => journal(_t("Tebrizli tüccardan duydun: Şah Tahmasb yaşlı; oğulları İsmail ve Haydar Mirza arasında taht kavgası kapıda."), "duyulan", ["siyaset"]),
        c: [{ t: _t`"Kim kazanır sence?"`, to: "kim", tr: { siyasi: .3 } }, { t: _t("Teşekkür et, ayrıl"), to: "veda", small: true }] },
      kim: { t: _t`Ferruh gülümsüyor: "Atı en hızlı olan, şehzadem. Ve hazinenin anahtarını tutan." Taşlarını keseye dolduruyor. "Bir de: kardeşini sevmeyen."` },
      ipek: { t: _t`"Bursa'nın ipeği Tebriz'den gelir, şehzadem. Savaş olunca yollar kapanır, ipek iki kat pahalanır; Bursa'nın tezgâhları susar, gümrükten hazineye giden akçe de." Parmaklarıyla sayıyor. "Savaş, tüccarın da vergisini yer."`, fx: () => journal(_t("Tebrizli tüccardan öğrendin: İran'la savaş olunca ipek yolu kapanır, Bursa'nın tezgâhları ve hazinenin gümrük geliri zarar görür."), "olay", ["siyaset"]) },
      veda: { t: _t`Ferruh eğilip taşlarını topluyor. "Allah ısmarladık, şehzadem. Yolunuz açık olsun."` },
    } },

  // ---------------------------------------------------------- 3. gün akşamı: İstanbul'dan ulak (siyaset, gözlem)
  { id: "ulak", day: 2, place: "avlu", from: 1170, to: 1320, who: "ulak", title: _t("İstanbul'dan bir ulak"),
    invite: _t`Avlunun kapısında tozlu, yorgun bir ulak. Babana bir mektup getirmiş; baban yok, kethüda yok. Muhafızbaşı ne yapacağını bilemiyor: "Şehzademize soralım," diyor.`,
    star: _t("Kapıdaki ulağın mektubu"), awake: true,
    n: {
      start: { t: _t`Ulak attan iner inmez yere çöküyor; menzil menzil at değiştirmiş, gözleri kan çanağı. Elinde kırmızı mumla mühürlü bir mektup.\n\n"Şehzade Selim hazretlerine, el-acele. Başka kimseye vermem yasak, ama…" Çaresizce sana bakıyor.`,
        c: [
          { t: _t("Mührü incele"), to: "muhur", tr: { gozlem: .3 }, if: () => !st("ulak").muhur, main: true },
          { t: _t("Ulağa yol haberlerini sor"), to: "haber", min: 10, kind: "sosyal", tr: { siyasi: .4 }, busy: _t("Ulağı dinliyorsun"), need: ["siyasi", 8], if: () => !st("ulak").haber },
          { t: _t("⚔ Mektubu aç"), to: "ac", tr: { cesaret: .3 }, need: ["cesaret", 12] },
          { t: _t("Taze atlı bir ulakla babanın ardından gönder"), cost: 5, to: "gonder", main: true },
          { t: _t("Annene götür"), to: "anne" },
        ] },
      muhur: { t: () => { st("ulak").muhur = 1; return T("gozlem") >= 10 ? _t`Mumun üstündeki mühür tanıdık: sadrazamın, eniştenin, Sokollu Mehmed Paşa'nın mührü. Ordudan, Zigetvar'dan geliyor. Bu kadar acele…` : _t`Kırmızı mum, bir tuğra gibi kıvrımlı bir mühür. Önemli birinin olduğu belli; kim olduğunu çıkaramıyorsun.`; },
        c: "start" },
      haber: { t: () => { st("ulak").haber = 1; return _t`Ulak suyunu içip anlatıyor: "Zigetvar düştü, şehzadem. Ama ordu kalkmıyor; padişah hazretlerini kimse görmüyor. Çadırından yalnızca sadrazamın fermanları çıkıyor. Askerler fısıldaşıyor…"\n\nSusuyor; daha fazlasını söylemekten korkuyor.`; },
        fx: () => { journal(_t("İstanbul yolundan gelen ulaktan duydun: Zigetvar düşmüş ama ordu kalkmıyor; padişahı kimse görmüyormuş."), "duyulan", ["siyaset"]); mapLearn("zig"); },
        c: "start" },
      ac: { t: _t`Mumu bıçağının ucuyla kaldırıyorsun. Kâğıtta tek satır, harf değil rakamlar: 40 · 1000 · 2 · 200\n\nŞifre bu. Ebced hesabı olabilir mi?`,
        fx: () => { st("ulak").acti = 1; },
        c: [
          { t: _t("Ebced hesabıyla çöz"), to: "cozum", min: 20, tr: { zeka: .6, siyasi: .3 }, need: ["zeka", 12], busy: _t("Şifreyi çözüyorsun"), main: true },
          { t: _t("Annene götür"), to: "anne" },
        ] },
      cozum: { t: _t`Hocanın öğrettiği ebced: her harfin bir sayısı var. Bir saat uğraşıyorsun. Sonunda kâğıtta iki kelime kalıyor:\n\n"Kırk gün. Sabır."\n\nNeyi kırk gün saklayacaklar? İçin ürperiyor.`,
        fx: () => { addCounter("kirk_gun"); journal(_t`Sokollu Paşa'nın babana yazdığı şifreli mektubu çözdün: "Kırk gün. Sabır." Ordudan büyük bir şey saklanıyor.`, "olay", ["sir", "siyaset"]); },
        c: [
          { t: _t("Mührü yeniden bas, kimse bilmesin"), to: "kapat", need: ["gozlem", 10] },
          { t: _t("Annene götür"), to: "anne" },
          { t: _t("Babanın ardından gönder"), cost: 5, to: "gonder" },
        ] },
      kapat: { t: _t`Mumu kandilin alevinde yumuşatıp mührü olduğu gibi yerine bastırıyorsun. Kimse fark etmez; umarsın.`, fx: () => { st("ulak").kapali = 1; growTrait("gozlem", .2); },
        c: [{ t: _t("Babanın ardından gönder"), cost: 5, to: "gonder" }, { t: _t("Annene götür"), to: "anne" }] },
      gonder: { t: () => _t`Taze bir atlı, mektubu kuşağına sokup karanlığa dörtnala çıkıyor. Yorgun ulağı da mutfağa, sıcak çorbaya yolluyorsun.` + (st("ulak").acti && !st("ulak").kapali ? _t`\n\nAma mühür açık gitti. Okuyan anlayacak.` : _t`\n\nGünler sonra öğreneceksin: mektup babana zamanında yetişti, Sokollu Paşa da bunu kimin sağladığını öğrendi.`),
        fx: () => { addItibar(1); if (!(st("ulak").acti && !st("ulak").kapali)) { changeRel("sokollu", "sevgi", 4); changeRel("sokollu", "guven", 5); } else changeRel("sokollu", "guven", -3); journal(_t("İstanbul'dan gelen acil mektubu taze bir atlıyla babanın ardından gönderdin."), "olay", ["siyaset"]); } },
      anne: { t: () => _t`Annenin dairesine koşuyorsun. Annen mektubu görünce sararıyor.` + (st("ulak").acti && !st("ulak").kapali ? _t` Açık mühre bakıyor, sonra sana: "Bunu kim açtı?" Sesinde öfke değil, korku var. "Bir daha devletin mührüne dokunma, oğlum. Mühür, kelle demektir."` : _t` "Doğru yaptın," diyor. "Sabah ilk atlıyla babana gider."`),
        fx: () => { if (st("ulak").acti && !st("ulak").kapali) { changeRel("anne", "guven", -2); changeRel("anne", "korku", 3); } else { changeRel("anne", "guven", 3); changeRel("sokollu", "guven", 2); } } },
    } },

  // ---------------------------------------------------------- 4. gün: çarşıda yangın (cesaret, siyaset)
  { id: "yangin", day: 3, place: "avlu", from: 840, to: 1020, who: "agop", title: _t("Çarşıda yangın"),
    invite: _t`Avludan kara bir duman görünüyor! Kütahya çarşısında, çinici fırınlarının oradan yangın çıkmış. Kapıdaki muhafızlar ne yapacaklarını bilmiyor; kethüda şehirde değil.`,
    star: _t("Çarşıda yangın var!"),
    n: {
      start: { t: _t`Kapının önünde kalabalık. Yokuş aşağı, çarşının üstünde kara bir duman sütunu. Muhafızbaşı nefes nefese: "Emriniz, şehzadem? Kethüda Ağa Gediz'e gitti."`,
        c: [
          { t: _t("⚔ Muhafızları al, yangına koş!"), to: "carsi", min: 15, kind: "bedensel", physical: 8, tr: { cesaret: .5 }, need: ["cesaret", 12], busy: _t("Çarşıya koşuyorsun"), main: true },
          { t: _t("Muhafızları gönder, sen burada kal"), to: "kal", tr: { siyasi: .2 }, kork: true },
          { t: _t("Hacı Ömer'e sor: kimin dükkânı?"), to: "kimin", if: () => !st("yangin").sordu },
        ] },
      kimin: { t: _t`Hacı Ömer ellerini ovuşturuyor: "Ermeni çinici Agop Usta'nın fırını, şehzadem. Kütahya'nın en iyi ustası; Edirne'deki camiye çini yaptı. Yanında üç çırak çalışır."`, fx: () => { st("yangin").sordu = 1; }, c: "start" },
      kal: { t: _t`Muhafızlar koşarak iniyor. Akşama doğru duman inceliyor. Haber geliyor: üç dükkân yanmış, Agop Usta'nın fırını kül olmuş. Kimse ölmemiş.\n\nAkşam çarşıda konuşuyorlar: "Şehzade kapıdan seyretti."`, fx: () => journal(_t("Kütahya çarşısında yangın çıktı; muhafızları gönderdin, kendin gitmedin."), "olay") },
      carsi: { art: "yangin", t: _t`Çarşı cehennem gibi. Agop Usta'nın fırınından sıçrayan alevler bitişik dükkânların ahşap saçaklarını sarmış. Halk kova zinciri kurmuş ama kuyu uzak, su yetmiyor.\n\nAgop Usta, sakalı yanmış, bağırıyor: "Çırağım içeride! Garabet içeride!"`,
        c: [
          { t: _t("⚔ Fırına dal, çırağı kurtar!"), to: "kurtar", min: 5, kind: "bedensel", physical: 10, tr: { cesaret: .8, kuvvet: .2 }, need: ["cesaret", 15], main: true },
          { t: _t("Muhafızlara emret: kapıyı kırsınlar, çırağı onlar alsın"), to: "emir", tr: { siyasi: .3, cesaret: .2 } },
          { t: _t("Bitişik dükkânları yıktır, ateşin yolu kesilsin"), to: "yik", min: 20, kind: "bedensel", physical: 6, tr: { siyasi: .4, zeka: .3 }, need: ["zeka", 11] },
          { t: _t("Kova zincirine gir"), to: "kova", min: 30, kind: "bedensel", physical: 14, tr: { dayaniklilik: .5, kuvvet: .3, sosyal: .3 } },
        ] },
      kurtar: { t: _t`Islak bir kaftanı başına geçirip dumana dalıyorsun. Tezgâhın altında kıvrılmış bir çocuk! Kucaklayıp dışarı fırlıyorsun; arkanda tavan çöküyor.\n\nÇarşı uğulduyor: "Şehzade çocuğu çıkardı!"`,
        fx: () => { st("yangin").kurtardi = 1; S.p.health = Math.max(0, S.p.health - 4); addItibar(4, _t("Yangından bir çocuk kurtardın:")); changeRel("ferhad", "saygi", 4); }, next: "sonra" },
      emir: { t: _t`"Kırın o kapıyı!" Muhafızlar omuz verip kapıyı kırıyor; biri dumanın içinden çırağı sürükleyip çıkarıyor. Çocuk öksürüyor ama yaşıyor.\n\nAgop Usta ellerini göğe açıyor.`, fx: () => { st("yangin").kurtardi = 1; addItibar(2, _t("Yangında muhafızlara emir verdin:")); }, next: "sonra" },
      kova: { t: _t`Kovalar elden ele geçiyor; senin elin de onların arasında. Kolların uyuşuyor. Halk şehzadeyi kova taşırken görüyor; kimse bir şey demiyor ama herkes bakıyor.\n\nMuhafızlar bu arada fırının kapısını kırıp çırağı çıkarıyor.`, fx: () => { st("yangin").kurtardi = 1; addItibar(2, _t("Halkla birlikte kova taşıdın:")); }, next: "sonra" },
      yik: { t: _t`"Bitişik iki saçağı yıkın! Ateş yemek bulamazsa söner!" Saçaklar çöküyor; yarım saatte duman beyaza dönüyor.\n\nÇırak baygın ama sağ çıkarılıyor. İki dükkân sahibi enkazın başında ağlıyor.`,
        fx: () => { st("yangin").kurtardi = 1; st("yangin").yikti = 1; addItibar(2, _t("Yangının yolunu kestin:")); },
        c: [
          { t: _t("Zararlarını kadı aracılığıyla vakıftan ödet"), to: "vakif", tr: { siyasi: .4 }, need: ["siyasi", 10], fx: () => { adil(); addItibar(1); } },
          { t: _t("Zararlarını kendi kesenden öde"), cost: 30, to: "kese", tr: { sosyal: .4 }, fx: () => addItibar(2) },
          { t: _t`"Çarşı kurtuldu; bu kadarı kader."`, to: "sonra", small: true, tr: { sosyal: -0.2 }, itb: -1 },
        ] },
      vakif: { t: _t`Kadı efendi ertesi gün karar yazıyor: yıkılan dükkânların zararı çarşı vakfından ödenecek. Dükkân sahipleri kapına gelip dua ediyor.`, next: "sonra" },
      kese: { t: _t`Kesenden otuz akçe sayıp dükkân sahiplerine veriyorsun. Biri, yaşlı bir semerci, akçeleri avucunda tutup ağlıyor: "Babanız da böyle yapardı."`, next: "sonra" },
      sonra: { art: "yangin_son", t: () => _t`Sonunda yangın sönüyor. Agop Usta, yüzü is içinde, önünde diz çöküyor.` + (st("yangin").kurtardi ? _t` "Garabet benim kardeşimin oğlu, şehzadem. Size bir borcum var; ömrüm yeter mi bilmem."` : ``)
          + _t`\n\nCebinden yangından kurtardığı tek şeyi çıkarıyor: lacivert, mercan kırmızısı bir çini kâse.`,
        c: [
          { t: _t("Kâseyi kabul et"), to: "kabul", fx: () => grant("cini_kase") },
          { t: _t`"Sen dükkânını yeniden kur; kâse sende kalsın."`, to: "red", tr: { sosyal: .3 }, fx: () => { addItibar(1); addCounter("agop_dost"); } },
        ] },
      kabul: { t: _t`Kâse hâlâ sıcak. "Annenize götürün," diyor Agop Usta, "kadınlar çinimizi sever." Gülümsüyor; yanık sakalının altında beyaz dişleri parlıyor.`,
        fx: () => journal(_t("Kütahya çarşısındaki yangında Ermeni çinici Agop Usta'nın çırağı kurtarıldı. Usta sana bir çini kâse verdi."), "olay") },
      red: { t: _t`Agop Usta kâseyi göğsüne bastırıyor. "Öyleyse yeni fırınımın ilk çinisi sizin olacak, şehzadem. Söz."`,
        fx: () => journal(_t("Kütahya çarşısındaki yangından sonra Agop Usta'nın hediyesini geri çevirdin; yeni fırınının ilk çinisini sana söz verdi."), "olay") },
    } },

  // ---------------------------------------------------------- 4. gün sabahı: sipahinin hakareti (cesaret)
  { id: "hakaret", day: 3, place: "avlu", from: 600, to: 780, who: "hizir", title: _t("Sipahinin sözü"),
    invite: _t`Avluda sipahiler toplanmış; aralarında Sipahi Hızır Bey yüksek sesle konuşuyor. Muhafızlar seni görünce susuyor; Hızır Bey susmuyor.`,
    star: _t("Hızır Bey avluda senin hakkında konuşuyor"),
    n: {
      start: { t: () => (counter("sipahi_kin") ? _t`Hızır Bey divandaki keseyi unutmamış. Seni görünce sesini daha da yükseltiyor:` : _t`Hızır Bey seni görünce sesini yükseltiyor; herkes duysun diye:`)
          + _t`\n\n"Sütten yeni kesilmiş kuzu sancak yönetirmiş! Babası İstanbul'a gitti; Kütahya'yı artık mektep çocukları mı yönetecek?"\n\nSipahiler gülüyor. Muhafızlar yere bakıyor. Talim meydanının kenarında Ferhad Ağa durmuş, seni izliyor.`,
        c: [
          { t: _t`⚔ Yanına yürü: "Bir daha söyle, Hızır Bey."`, to: "yuru", tr: { cesaret: .6 }, need: ["cesaret", 11], main: true, fx: () => { addItibar(2, _t("Sipahiye boyun eğmedin:")); changeRel("ferhad", "saygi", 3); changeRel("ferhad", "guven", 2); addCounter("hakaret_karsilik"); } },
          { t: _t`Keskin bir sözle karşılık ver`, to: "soz", tr: { sosyal: .3, ikna: .3, siyasi: .1, cesaret: .2 }, need: ["sosyal", 11], fx: () => { addItibar(1); changeRel("ferhad", "saygi", 2); addCounter("hakaret_karsilik"); } },
          { t: _t`Ferhad Ağa'ya bak; o halletsin`, to: "ferhad", tr: { cesaret: -0.2 }, itb: -1, fx: () => changeRel("ferhad", "guven", -1) },
          { t: _t`Duymamış gibi yap, yürü`, to: "sus", small: true, kork: true, tr: { cesaret: -0.4 }, itb: -2, fx: () => { changeRel("ferhad", "guven", -3); changeRel("ferhad", "saygi", -2); addCounter("hakaret_sustu"); } },
        ] },
      yuru: { t: () => T("cesaret") >= 14
          ? _t`Avlunun ortasından ona doğru yürüyorsun. Gözünü kaçırmıyorsun. Hızır Bey'in gülüşü yüzünde donuyor; bir adım geri çekiliyor.\n\n"Şaka ettik, şehzadem," diyor sonunda, başını eğerek. "Sipahi dili kabadır."\n\nSipahilerden kimse gülmüyor artık.`
          : _t`Ona doğru yürüyorsun; dizlerin titriyor ama durmuyorsun. Hızır Bey bir an seni süzüyor, sonra omuz silkiyor: "Kuzunun boynuzu çıkıyor." Ama atına binip gidiyor.\n\nMuhafızlardan biri sana gizlice başıyla selam veriyor.`,
        next: "son" },
      soz: { t: _t`"Kuzu büyür, Hızır Bey," diyorsun, herkes duysun diye. "Kurt ise yaşlanır. Öşrü iki kat alan dişlerini çabuk döker."\n\nSipahiler bu kez Hızır Bey'e gülüyor. Hızır Bey bir şey diyemeden atını çeviriyor.`, next: "son" },
      ferhad: { t: _t`Ferhad Ağa yanına gelip Hızır Bey'e sert bir şey söylüyor; sipahiler dağılıyor. Sonra sana dönüyor, sesini alçaltarak:\n\n"Bu sefer ben konuştum, şehzadem. Bir dahakine siz konuşun. Arkasına adam saklanan beyi asker sevmez."`, next: "son" },
      sus: { t: _t`Başını önüne eğip geçiyorsun. Arkandan bir kahkaha daha yükseliyor. Ferhad Ağa bir şey demiyor; ama o akşam talimde sana bakmıyor.\n\nBir muhafız ötekine fısıldıyor: "Babası olsa kılıcını çekerdi."`, next: "son" },
      son: { t: "", fx: () => journal(counter("hakaret_sustu") ? _t("Sipahi Hızır Bey avluda herkesin önünde seninle alay etti; karşılık vermedin.") : _t("Sipahi Hızır Bey avluda herkesin önünde seninle alay etti; ona karşılık verdin."), "olay", ["cesaret"]) },
    } },

  // ---------------------------------------------------------- 5. gün: Yörük beyi (siyaset)
  { id: "yoruk", day: 4, place: "avlu", from: 600, to: 780, who: "yoruk", title: _t("Yörük beyi Karaca Bey"),
    invite: _t`Germiyan yaylalarından bir Yörük beyi avluya gelmiş: obaların kışlak yolu meselesi için babanı görmek istiyor. Babası yoksa oğluyla konuşurum, diyormuş.`,
    star: _t("Karaca Bey avluda bekliyor"),
    n: {
      start: { t: () => _t`Karaca Bey ak sakallı, keçe külahlı, gözleri bozkır gibi kısık. Arkasında üç atlı; atları küçük ama sinirli.` + (c().yoruk_cocuk ? _t`\n\nSeni görünce gözleri yumuşuyor: "Oğlum Kerem'i bağışlayan şehzade sizsiniz. Obada anlattı. Bir Yörük iyiliği unutmaz."` : c().yoruk_kin ? _t`\n\nSeni süzüyor: "Bir Yörük çocuğunu kadıya teslim eden şehzade siz misiniz?" Sesi soğuk.` : _t`\n\n"Selamün aleyküm, şehzadem. Babanız yokmuş; o hâlde sizinle konuşurum."`),
        c: [
          { t: _t`"Derdin ne, Bey?"`, to: "dert", min: 10, kind: "sosyal", tr: { sosyal: .2, siyasi: .2 }, busy: _t("Karaca Bey'i dinliyorsun"), main: true },
          { t: _t("Ona kımız ikram et, önce hâl hatır sor"), to: "kimiz", min: 15, kind: "sosyal", tr: { sosyal: .4 }, busy: _t("Karaca Bey'le kımız içiyorsun"), if: () => !st("yoruk").kimiz },
          { t: _t("⚔ Önce atlarınızı görelim: bir yarış!"), to: "yaris", min: 30, kind: "bedensel", physical: 10, tr: { binicilik: .6, cesaret: .2 }, need: ["binicilik", 12], if: () => !st("yoruk").yaris },
        ] },
      kimiz: { t: _t`Kımız ekşi ve keskin; yüzünü buruşturmamaya çalışıyorsun. Karaca Bey gülüyor: "Yörük kımızı şehzadeyi de sarhoş eder!" Obalarını, yaylaları, kurtları, kızını everdiği düğünü anlatıyor.`, fx: () => { st("yoruk").kimiz = 1; st("yoruk").gonul = (st("yoruk").gonul || 0) + 1; }, c: "start" },
      yaris: { t: _t`Kale yamacında, Porsuk boyunca dörtnala. Yörük atları küçük ama rüzgâr gibi; Kırat bir boy farkla geride kalıyor ama hiç vazgeçmiyor. Karaca Bey atından inip seni kucaklıyor: "Yörük atına yetişen yalan söylemez!"`, fx: () => { st("yoruk").yaris = 1; st("yoruk").gonul = (st("yoruk").gonul || 0) + 1; S.w.horse.bond = Math.min(100, S.w.horse.bond + 2); }, c: "start" },
      dert: { t: _t`"Kışlağa inerken köylünün ekinine girmeyelim diye dedelerimizden kalma bir göç yolunu kullanırız. Şimdi Sipahi Hızır Bey o yolu tarlaya çevirmiş; geçen sürüye ceza kesiyor. Ya ekine gireceğiz ya cezayı ödeyeceğiz. Kış kapıda, şehzadem."`,
        c: [
          { t: _t`"Göç yolu kanunnamede yazılıdır; sipahi yolu açacak."`, to: "kanun", tr: { siyasi: .5 }, need: ["siyasi", 11], main: true, fx: () => { adil(); addCounter("yoruk_dost"); } },
          { t: _t`"Sipahiyle aranızı ben bulayım: ortak bir yol çizelim."`, to: "ara", min: 20, kind: "sosyal", tr: { sosyal: .4, ikna: .5, siyasi: .2 }, need: ["sosyal", 12], fx: () => { addCounter("yoruk_dost"); addItibar(1); } },
          { t: _t`"Babam dönünce bakılır."`, to: "bekle", tr: { siyasi: -0.1, cesaret: -0.1 }, itb: -1 },
          { t: _t`"Yolu açtırırım; ama bunun bir bedeli olur."`, to: "bedel", tr: { siyasi: -0.4, sosyal: -0.2 }, itb: -3, fx: () => { earn(15, _t("Karaca Bey'in kesesi:")); addCounter("rusvet_aldi"); } },
        ] },
      kanun: { t: () => _t`Karaca Bey ayağa kalkıyor. "Sözünüz senettir, şehzadem." Kemerinden gümüş saplı bir bıçak çıkarıp sana uzatıyor. "Bir gün atınız lazım olursa, Kütahya'dan İznik'e kadar her konakta bir Yörük obası vardır. Bu bıçağı gösterin."` + (c().sipahi_kin ? _t`\n\nHızır Bey'in sana ikinci kez kin bağlayacağı belli.` : ``),
        fx: () => journal(_t("Yörük beyi Karaca Bey'in göç yolu davasında kanunu gözettin. Karaca Bey dostluğunu verdi: yol boyunca obalar senin."), "olay", ["siyaset"]) },
      ara: { t: _t`Hızır Bey'le Karaca Bey'i aynı halıya oturtuyorsun. Yol tarlanın kenarından geçecek, sürüler hasattan sonra inecek. Sonunda el sıkışıyorlar.\n\nKaraca Bey çıkarken eğiliyor: "Kılıçsız savaş kazandınız, şehzadem. Unutmam."`,
        fx: () => { if (c().sipahi_kin) addCounter("sipahi_kin", -1); journal(_t("Yörük beyi Karaca Bey ile Sipahi Hızır Bey'in arasını buldun. Karaca Bey dostluğunu verdi."), "olay", ["siyaset"]); } },
      bekle: { t: _t`Karaca Bey uzun uzun yüzüne bakıyor, sonra kalkıyor. "Kış beklemez, şehzadem." Atlılarıyla birlikte toz bulutu içinde uzaklaşıyor.` },
      bedel: { t: _t`Karaca Bey keseyi önüne bırakıyor ama gözleri kararıyor. "Babanız böyle değildi." Kalkıp gidiyor. Bu iyilik değil, alışveriş oldu; Yörük alışverişi unutur, iyiliği unutmaz.` },
    } },

  // ---------------------------------------------------------- 5. gün: Bursalı müderrisle münazara (zekâ, siyaset)
  { id: "munazara", planned: true, day: 4, place: "kutuphane", from: 930, to: 1050, who: "muderris", title: _t("Bursalı müderris"),
    invite: _t`Bursa'dan gelen müderris Lütfullah Efendi kütüphanede hocan Sinan Efendi'yle tartışıyormuş. Sesleri koridordan duyuluyor; Abdi Efendi seni de çağırtmış.`,
    star: _t("Müderris ile hocan tartışıyor"),
    n: {
      start: { t: _t`Müderris Lütfullah Efendi ince yüzlü, kara sakallı, sesi kürsüye alışık. Hocan Sinan Efendi kollarını kavuşturmuş.\n\nMüderris seni görünce gülümsüyor: "Tam vaktinde, şehzadem. Hocanızla anlaşamadık; siz söyleyin: Devlet neyle ayakta durur?"`,
        c: [
          { t: _t`"Kılıçla."`, to: "kilic" },
          { t: _t`"Adaletle."`, to: "adalet" },
          { t: _t`"Hazineyle."`, to: "hazine" },
          { t: _t`"Bilmiyorum; siz öğretin."`, to: "ogret", min: 20, tr: { siyasi: .4, sabir: .3 }, busy: _t("Müderrisi dinliyorsun") },
        ] },
      kilic: { t: _t`"Peki kılıcı tutan asker neyle beslenir?"`, c: [{ t: _t`"Hazineyle."`, to: "hazine" }, { t: _t`"Ganimetle."`, to: "ganimet" }] },
      ganimet: { t: _t`Müderris gülüyor: "Ganimet her yıl gelmez, şehzadem. Sefer biter, asker kalır. Asker neyle beslenir?"`, c: [{ t: _t`"Hazineyle."`, to: "hazine" }] },
      hazine: { t: _t`"Hazine neyle dolar?"`, c: [{ t: _t`"Köylünün vergisiyle."`, to: "reaya" }, { t: _t`"Fetihle."`, to: "fetih" }] },
      fetih: { t: _t`"Fethedilen yerden de vergi alınır, şehzadem; orada da köylü yaşar. Hazine neyle dolar?"`, c: [{ t: _t`"Köylünün vergisiyle."`, to: "reaya" }] },
      reaya: { t: _t`"Peki köylü neyle durur? Neden kaçmaz, neden isyan etmez, neden ekip biçer?"`, c: [{ t: _t`"Adaletle."`, to: "daire", tr: { siyasi: .6, zeka: .4 } }, { t: _t`"Korkuyla."`, to: "korku" }] },
      korku: { t: _t`Hocan Sinan Efendi araya giriyor: "Korkuyla ekilen tarla bir yıl verir, şehzadem; ikinci yıl köy boşalır." Müderris başını sallıyor: "Köylü neyle durur?"`, c: [{ t: _t`"Adaletle."`, to: "daire", tr: { siyasi: .5, zeka: .3 } }] },
      adalet: { t: _t`Müderris kaşını kaldırıyor: "Doğrudan sona atladınız. Peki adaleti kim korur?"`, c: [{ t: _t`"Kılıç; yani asker."`, to: "daire", tr: { siyasi: .6, zeka: .5 } }, { t: _t`"Kadılar."`, to: "kadilar" }] },
      kadilar: { t: _t`"Kadının hükmünü kim yürütür, şehzadem? Kâğıdı kim kapıya kadar götürür?"`, c: [{ t: _t`"Asker, yani kılıç."`, to: "daire", tr: { siyasi: .5, zeka: .4 } }] },
      ogret: { t: _t`Müderris parmaklarıyla bir daire çiziyor havada: "Asker olmadan mülk olmaz, mal olmadan asker olmaz, köylü olmadan mal olmaz, adalet olmadan köylü olmaz. Adalet çemberi derler buna, şehzadem. Biri kopsa hepsi dağılır."`, next: "daire2" },
      daire: { t: _t`Müderris ellerini çırpıyor: "İşte! Dairenin etrafını dolaştınız: asker, hazine, köylü, adalet ve yine asker. Adalet çemberi derler buna. Biri kopsa hepsi dağılır." Hocan Sinan Efendi'nin gözlerinde gizli bir gurur.`,
        fx: () => { addCounter("daire_adliye"); changeRel("hoca", "saygi", 2); journal(_t("Bursalı müderrisle münazarada adalet çemberini kendin kurdun: asker, hazine, köylü, adalet."), "olay", ["siyaset"]); }, next: "daire2" },
      daire2: { t: _t`Müderris bir soru daha soruyor; bu kez sesi tehlikeli derecede yumuşak:\n\n"Peki şehzadem, kanun mu üstündür, şeriat mı?"\n\nHocan sana dikkatle bakıyor. Bu sorunun yanlış cevabı yalnızca bir münazarayı kaybettirmez.`,
        c: [
          { t: _t`"Şeriat; kanun onun gölgesidir."`, to: "seriat", tr: { siyasi: .3 } },
          { t: _t`"Kanun; padişahın sözü."`, to: "kanun", tr: { cesaret: .2 } },
          { t: _t`"İkisi bir; Ebussuud Efendi'nin fetvaları kanunu şeriata bağlar."`, to: "ebussuud", tr: { siyasi: .6, zeka: .3 }, need: ["zeka", 13], main: true },
        ] },
      seriat: { t: _t`Müderris memnun. Hocan hafifçe gülümsüyor. "Doğru, ama eksik," diyor müderris. "Dedeniz Kanuni hazretleri kanunlarını Şeyhülislam'a onaylatmadan çıkarmadı."` },
      kanun: { t: _t`Müderrisin yüzü bir an kararıyor. "Padişahın sözü kılıçtır, şehzadem; ama kılıcın da kını var." Hocan araya giriyor, konuyu değiştiriyor. Çıkarken sana fısıldıyor: "Bu cevabı bir daha sarayda verme."`, fx: () => changeRel("hoca", "guven", -1) },
      ebussuud: { t: _t`Bir sessizlik. Sonra müderris gülüyor: "Bu çocuk on altı yaşında mı? Sinan Efendi, siz ne öğrettiniz!" Hocan ilk kez açıkça gülümsüyor.\n\n"Bursa'da medrese kapımız size açık, şehzadem. Gerçi sizi divanda görmeyi umarım."`,
        fx: () => { addItibar(1, _t("Münazarada parladın:")); changeRel("hoca", "sevgi", 3); changeRel("hoca", "saygi", 3); } },
    } },

  // ---------------------------------------------------------- 6. gün: kethüdanın defteri (siyaset, zekâ)
  { id: "defter", day: 5, place: "baba", from: 600, to: 840, who: "katip", title: _t("Eksik akçe"),
    invite: _t`Kâtip Mehmed Efendi seni arıyor; yüzü kül gibi: sancağın hazine defterinde bir açık varmış. "Kethüda Ağa'ya söylemeye korkuyorum, şehzadem."`,
    star: _t("Kâtip hazine defterindeki açığı gösteriyor"),
    n: {
      start: { t: _t`Kâtip defteri önüne açıyor. "Gediz köylerinin öşrü: üç yüz akçe yazılmış, sandığa iki yüz girmiş. Yüz akçe yok, şehzadem. Ve defterin bu sayfası…" Parmağıyla gösteriyor: mürekkep diğer sayfalardan taze.`,
        c: [
          { t: _t("Defteri satır satır incele"), to: "incele", min: 30, tr: { zeka: .5, gozlem: .4, sabir: .2 }, busy: _t("Defteri inceliyorsun"), main: true },
          { t: _t("Doğrudan Bayram Ağa'ya git"), to: "agaya" },
          { t: _t`"Bu benim işim değil."`, to: "birak", small: true, tr: { siyasi: -0.2 }, itb: -1 },
        ] },
      incele: { t: () => T("zeka") >= 13 || T("gozlem") >= 14
          ? _t`Bir saat sonra buluyorsun: Taze mürekkepli satırlar Bayram Ağa'nın el yazısı değil, onun yazıcısı Kasım'ın. Ve Kasım'ın imzaladığı her makbuzda, aynı köyden bir eksik var. Üç aydır.`
          : _t`Satırlar gözünün önünde dans ediyor. Rakamlar tutmuyor ama nerede kaçtığını bulamıyorsun. Kâtip umutla bakıyor.`,
        fx: () => { if (T("zeka") >= 13 || T("gozlem") >= 14) st("defter").buldu = 1; },
        c: [
          { t: _t("Kasım'ı Bayram Ağa'nın önünde yüzleştir"), to: "yuzles", if: () => !!st("defter").buldu, tr: { siyasi: .5, cesaret: .3 }, main: true, fx: () => { adil(); addItibar(2, _t("Hazinedeki açığı buldun:")); } },
          { t: _t("Kasım'a gizlice git: susman için yarısı senin"), to: "santaj", if: () => !!st("defter").buldu, tr: { siyasi: -0.4, cesaret: -0.2 }, itb: -3, fx: () => { changeRel("baba", "saygi", -2); earn(50, _t("Kasım'ın susma payı:")); addCounter("rusvet_aldi"); } },
          { t: _t("Annene danış"), to: "anne" },
          { t: _t("Bayram Ağa'ya git"), to: "agaya", if: () => !st("defter").buldu },
        ] },
      yuzles: { t: _t`Kasım önce inkâr ediyor; makbuzları görünce çöküyor. Bayram Ağa kıpkırmızı: "Benim burnumun dibinde!" Kasım muhafızlara veriliyor.\n\nBayram Ağa sana dönüyor: "Şehzadem, bu iş babanızın kulağına benden önce gitmesin…"`,
        c: [
          { t: _t`"Babama sen anlatırsın, Ağa. Senin hatan değildi."`, to: "cömert", tr: { siyasi: .3, sosyal: .2, ikna: .3 }, fx: () => { addCounter("bayram_dost"); } },
          { t: _t`"Babama ben yazacağım; olduğu gibi."`, to: "dogru", tr: { cesaret: .3 }, fx: () => adil() },
        ] },
      cömert: { t: _t`Bayram Ağa elini göğsüne koyuyor. "Bu iyiliği ölene kadar unutmam." Kâtip Mehmed Efendi arkada derin bir nefes alıyor. Bir dost kazandın; ve bir sır.`, fx: () => journal(_t("Hazine defterindeki açığı buldun; suçlu yazıcı Kasım yakalandı. Kethüda Bayram Ağa'yı babanın önünde mahcup etmedin."), "olay", ["siyaset"]) },
      dogru: { t: _t`Bayram Ağa başını eğiyor. "Doğrusu bu." Ama o günden sonra seni selamlarken gözlerinin içine bakmıyor.`, fx: () => journal(_t("Hazine defterindeki açığı buldun ve babana olduğu gibi yazacağını söyledin."), "olay", ["siyaset"]) },
      santaj: { t: _t`Kasım'ın elleri titreyerek kesenin yarısını sayıyor. "Kimse bilmeyecek, değil mi şehzadem?"\n\nKimse bilmeyecek. Ama sen bileceksin. Ve Kasım da bilecek: şehzade susmayı satar.`, fx: () => journal(_t("Hazine defterindeki açığı buldun ama yazıcı Kasım'dan susma payı aldın."), "olay", ["sir"]) },
      anne: { t: _t`Annen defteri dinliyor, sonra gülümsüyor: "Hesap tutan devleti tutar, oğlum. Ama bir hesabı açan herkes bir düşman da açar. Kimi düşman edeceğini seç."`, fx: () => { changeRel("anne", "guven", 2); growTrait("siyasi", .3); } , c: [{ t: _t("Bayram Ağa'ya git"), to: "agaya" }] },
      agaya: { t: () => _t`Bayram Ağa defteri hızlıca karıştırıyor, sonra kapatıyor. "Kâtipler hesap bilmez, şehzadem. Ben bakarım."` + (st("defter").buldu ? `` : _t` Gözlerinde bir şey var; ama ne olduğunu çıkaramıyorsun.`) },
      birak: { t: _t`Kâtip boynunu büküyor. Defter kapanıyor. Yüz akçe, kimin kesesindeyse orada kalacak.` },
    } },

  // ---------------------------------------------------------- 7. gün: Manisa'dan elçi (siyaset)
  { id: "manisa", day: 6, place: "anne", from: 660, to: 900, who: "huseyin", title: _t("Manisa'dan bir elçi"),
    invite: _t`Ağabeyin Murad'ın Manisa'dan gönderdiği bir ağa, annenin dairesinde hediyelerle bekliyor. Annen seni de çağırtmış.`,
    star: _t("Murad'ın elçisi annenin dairesinde"), when: () => S.w.chapter >= 3,
    n: {
      start: { t: _t`Murad'ın musahibi Hüseyin Ağa geldi: yağlı bir gülümseme, ipek kaftan, iki sandık.\n\n"Ağabeyiniz sizi çok özlemiş. Bu kılıcı yolladı." Şam işi, altın kakmalı. "Bir de sordu: Kütahya'da kimler gelip gidiyor?"`,
        c: [
          { t: _t("Kılıcı al, sorulara içten cevap ver"), to: "icten", tr: { sosyal: .3 }, fx: () => { changeRel("murad", "sevgi", 4); changeRel("murad", "guven", 3); } },
          { t: _t("Kılıcı al, sorulara kaçamak cevap ver"), to: "kacamak", tr: { siyasi: .4, ikna: .3 }, need: ["siyasi", 11], main: true },
          { t: _t("⚔ Kılıcı geri ver: \"Ağabeyim casusla mı hediye yollar?\""), to: "red", tr: { cesaret: .5 }, need: ["cesaret", 16] },
        ] },
      icten: { t: _t`Bayram Ağa'yı, dilekçe divanını, yangını anlatıyorsun. Hüseyin Ağa dikkatle dinliyor; annenin yüzü gölgeleniyor.\n\nElçi gidince annen fısıldıyor: "Ağabeyin seni sever. Ama adamları her sözü Manisa'da tartar."`, fx: () => { changeRel("anne", "guven", -1); journal(_t("Murad'ın elçisine Kütahya'daki işleri olduğu gibi anlattın."), "olay", ["murad"]); } },
      kacamak: { t: _t`"Kütahya sakin, Ağa. Kitap okuyorum, ata biniyorum. Ağabeyime söyle, kılıcını hak etmeye çalışıyorum."\n\nHüseyin Ağa'nın gülümsemesi donuyor. Annen tespihini çekerken belli belirsiz gülümsüyor.`,
        fx: () => { changeRel("anne", "guven", 3); changeRel("anne", "saygi", 2); journal(_t("Murad'ın elçisinin sorularını kaçamak cevaplarla savuşturdun."), "olay", ["murad", "siyaset"]); } },
      red: { t: _t`Daire buz kesiyor. Annen ayağa kalkıyor: "Oğlum yorgun, Ağa. Selamımızı götür." Elçi gidince sana dönüyor:\n\n"Cesaretin babandan. Ama ağabeyine düşman olmak için erken. Bugün kılıç değil, dil lazım."`,
        fx: () => { changeRel("murad", "sevgi", -6); changeRel("murad", "guven", -4); changeRel("anne", "korku", 3); addItibar(1); journal(_t("Murad'ın elçisinin hediyesini yüzüne geri verdin."), "olay", ["murad"]); } },
    } },
];
export const EVT = Object.fromEntries(EVENTS.map(e => [e.id, e]));
export { st as olayDurum, adil };   // huyolay.js: şehzadelerin kendi cevapları

// ============================================================ oynatıcı
// Ortak dallar: düğümün c'si bir dize ise o düğümün seçenekleri gelir; "b2" → b2c gibi "<ad>c" düğümleri yalnız seçenek taşır.
const nodeChoices = (ev, n) => {
  if (typeof n.c === "string") { const k = ev.n[n.c] ? n.c : n.c + "c"; const m = ev.n[k] || ev.n[n.c + "c"]; return m && m.c ? (typeof m.c === "string" ? nodeChoices(ev, m) : m.c) : []; }
  return n.c || [];
};
// Tebrizli Ferruh'la gerçek tahtada satranç. İzlediysen onun tuzağını bilirsin: daha kolay oynar.
async function ferruhGame() {
  const s = st("satranc");
  const res = await playChess({ opp: "tuccar", oppName: _t("Hâce Ferruh"), level: s.izledi ? 1 : 2, lines: { start: _t("Fildişi taşlar Tebriz'den geldi, şehzadem. Beyazlar sizin."), took: _t("Vay! Bu hamleyi Şah'ın sarayında görmedim."), check: _t("Şah, şehzadem! Kaçın bakalım.") } });
  s.puan = res.win ? 2 : res.draw ? 1 : 0; s.beraber = res.draw ? 1 : 0; s.resigned = res.resigned ? 1 : 0;
  // Yenmek zekâ, yenilmek sabır öğretir: yenilgi zekâdan biraz götürür.
  const g = res.win ? { zeka: 1.2, cesaret: .2 } : res.draw ? { zeka: .5, sosyal: .3 } : res.resigned ? { sabir: .2 } : { sabir: .6, zeka: .1 };   // yenilgi zekâyı düşürmez, sabrı büyütür
  for (const k in g) growTrait(k, g[k]);
}
// Büyük olaylarda kararın ağırlığı: kazançlar sıradan işlerden belirgin büyük (×1,5).
// "⚔" ile başlayan cesur seçim en az +0,3 cesaret verir; korkakça seçim (kork) cesaret ve itibar götürür.
const BIG = 1.5;
function bigTr(o) {
  const t = { ...(o.tr || {}) };
  if (typeof o.t === "string" && o.t.startsWith("⚔") && !(t.cesaret > 0.3)) t.cesaret = 0.3;
  if (o.kork) t.cesaret = Math.min(t.cesaret || 0, -0.3);
  for (const k in t) if (t[k] > 0) t[k] = Math.round(t[k] * BIG * 100) / 100;
  return t;
}
function blockOf(o) {
  if (o.need) { const [k, v] = o.need; if (!meets(T(k), v)) return needWord(TNAME[k], v, T(k)); }
  if (o.cost && akce() < o.cost) return o.cost + _t(" akçen yok.");
  return "";
}
function label(o) {
  let t = o.t;
  if (o.min) t += " (" + o.min + MIN() + ")";
  if (o.cost) t += " · " + o.cost + _t(" akçe");
  return t;
}
function play(sc, ev, id, r) {
  // Düğüm ve "next" ile ardından gelenler tek metinde birleşir
  let n = ev.n[id], text = "", guard = 0;
  // olayın kişisi sahnede durur; "başını sallar" dendiğinde gerçekten sallar
  if (ev.who && hasTalker(ev.who)) { sc.speaker = ev.who; sc.nodAt = sc.hayirAt = 0; if (id === "start") sc.goz = ev.goz ? { id: ev.who, e: ev.goz } : null; }   // goz: gözü kapalı ya da görmeyen kişi
  while (n && guard++ < 8) {
    if (n.nod) sc.nodAt = performance.now() + 700;
    if (n.hayir) sc.hayirAt = performance.now() + 500;
    if (n.goz) sc.goz = { id: ev.who, e: n.goz };
    if (n.art) setArt(sc, n.art);
    const t = typeof n.t === "function" ? n.t() : (n.t || "");
    if (n.fx) n.fx();
    if (t) text += (text ? "\n\n" : "") + t;
    if (!n.next) break;
    n = ev.n[n.next];
  }
  if (sc.artOn) sc.speaker = null;   // olay resmi kendi kişilerini çizer
  const bitir = () => { endEvent(ev); sc.olayKim = sc.artOn || !hasTalker(ev.who) ? null : ev.who; sc.speaker = null; sc.after(text || ev.title, r); };   // son sayfada da söz olayın kişisinindir
  if (!n) return bitir();
  const list = nodeChoices(ev, n).filter(o => !o.if || o.if());
  if (!list.length) return bitir();
  sc.setText(r ? withGains(text, r) : text);
  const sik = n.sik || typeof n.c === "string" && (ev.n[n.c + "c"] || {}).sik;   // bilmece: şıklar A, B, C
  sc.setChoices(list.map(o => {
    const why = blockOf(o);
    return { text: label(o), small: o.small, kendi: o.kendi, sik: sik && !o.min && !o.kendi, disabled: !!why, reason: why, fn: async () => {
      if (blockOf(o)) return;
      if (o.cost && !pay(o.cost)) return;
      let res = null;
      const tr0 = { ...S.p.traits }, it0 = itibar();
      if (o.board) await o.board();
      const trE = bigTr(o);
      if (o.min) res = await sc.run({ title: o.busy || ev.title, minutes: o.min, kind: o.kind || "zihinsel", mental: o.kind === "bedensel" ? 1 : Math.max(1, Math.round(o.min / 8)), physical: o.physical || 0, traits: trE, who: o.who || ev.who });
      else Object.entries(trE).forEach(([k, v]) => growTrait(k, v));
      if (o.itb) addItibar(o.itb); else if (o.kork) addItibar(-1);
      if (o.fx) o.fx();
      // Kazanç ve kayıplar: koşunun ve fx'in toplamı, itibar dahil.
      const gains = {}; for (const k in S.p.traits) { const d = S.p.traits[k] - (tr0[k] || 0); if (Math.abs(d) >= 0.05) gains[k] = d; }
      const itb = Math.round(itibar() - it0);
      if (Object.keys(gains).length || itb) res = { ...(res || {}), gains, itb };
      play(sc, ev, typeof o.to === "function" ? o.to() : o.to, res);
    } };
  }));
}
// Olayın bir düğümü kendi resmini açabilir (ör. yangın): mekânın resmi o sahne boyunca yerini ona bırakır.
const ARTS = { yangin: (ctx, w, h) => drawYangin(ctx, w, h, performance.now() / 1000, "yan"), yangin_son: (ctx, w, h) => drawYangin(ctx, w, h, performance.now() / 1000, "son") };
function setArt(sc, id) {
  if (!sc.draw0) sc.draw0 = sc.draw;
  const f = ARTS[id]; if (!f) return;
  sc.artOn = id; sc.draw = f;
  const prevLeave = sc.after;
  if (!sc.artHooked) { sc.artHooked = true; sc.after = (...a) => { sc.draw = sc.draw0; sc.artOn = null; sc.artHooked = false; sc.after = prevLeave; return prevLeave.apply(sc, a); }; }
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
// Bugün sekmesi için: bugünün olayları (geçmiş, açık, yakında)
export function todayEvents() {
  const d = dayIndex(), m = mod();
  // Sürprizler önceden bilinmez: yalnız önceden duyurulan işler (divan, misafir âlim) saatinden önce görünür.
  return EVENTS.filter(ev => d >= ev.day && d <= lastDay(ev) && (!ev.when || ev.when()) && st(ev.id).done == null && m < ev.to && (ev.planned || m >= ev.from))
    .map(ev => ({ id: ev.id, title: ev.title, place: ev.place, from: ev.from, to: ev.to, now: isBetween(ev.from, ev.to) }));
}
hooks.todayEvents = () => {
  if (tahtta()) return [];
  const list = todayEvents().map(e => ({ ...e, placeName: PLACES[e.place].name, when: fmtTime(e.from) + "–" + fmtTime(e.to) }));
  // tekrar eden işler
  const m = mod();
  if (arzuhalOpen() && !flag("arzuhal") && m < ARZ_TO) list.push({ id: "arzuhal", from: ARZ_FROM, to: ARZ_TO, title: _t("Dilekçe meclisi"), place: "baba", placeName: PLACES.baba.name, when: fmtTime(ARZ_FROM) + "–" + fmtTime(ARZ_TO), now: isBetween(ARZ_FROM, ARZ_TO), daily: true, star: true });
  if (!flag("akil") && m < AKIL_TO) list.push({ id: "akil", from: AKIL_FROM, to: AKIL_TO, title: _t("Abdi Efendi'nin akıl oyunu"), place: "kutuphane", placeName: PLACES.kutuphane.name, when: fmtTime(AKIL_FROM) + "–" + fmtTime(AKIL_TO), now: isBetween(AKIL_FROM, AKIL_TO), daily: true });
  for (const f of hooks.dailyMore || []) { const x = f(); if (x) list.push({ daily: true, placeName: PLACES[x.place].name, when: fmtTime(x.from) + "–" + fmtTime(x.to), now: isBetween(x.from, x.to), ...x }); }
  return list;
};
// Çağrı kartı: kim çağırıyorsa yüzüyle ekrana gelir. ev: { id, title, who, invite, place, from, to }
export function davetGoster(ev) {
  modal("★ " + ev.title, inviteHtml(ev, mod()), [
    { text: S.p.loc === ev.place && !R.scene ? _t("İçeri gir") : _t("Git: ") + PLACES[ev.place].name, main: true, fn: () => { if (R.scene) R.scene.leave(); if (!R.scene) { R.hedef = { yer: ev.place, gun: ev.id }; goTo(ev.place); } } },
    { text: _t("Sonra"), small: true },
  ], "", true);
  document.getElementById("modal").classList.add("invm");
  const cv = document.getElementById("inv-pt"); if (cv && hasTalker(ev.who)) talkerCanvas(cv, ev.who, { expr: ev.yuz || DAVET_YUZ[ev.id] || "sakin", goz: ev.goz });
}
// Çağrılmış, "Sonra" denmiş ve hâlâ süren işler: Bugün'de yalnız bunlar durur
hooks.bekleyenler = () => {
  if (tahtta() || !S) return [];
  const d = dayIndex(), D = S.w.davet || {};
  return hooks.todayEvents().filter(e => e.now && (e.daily ? D[e.id] === d : st(e.id).inv === d)).map(e => { const k = e.to - mod(), h = Math.floor(k / 60), m = k % 60; return { ...e, kalan: (h ? h + _t(" sa ") : "") + (m ? m + _t(" dk") : "") + " " + _t("kaldı") }; });
};
export function canInvite() {
  if (!S || R.hold || isteMi() || R.travelling || S.p.state !== "uyanik") return false;
  if (R.scene && (R.scene.busy || R.scene.life === "sofra")) return false;
  if (document.querySelector(".bov, #shelf, #og")) return false;   // mini oyun, tahta ya da kitaplık açıkken bekle; bitince haber verilir
  const md = document.getElementById("modal"), tl = document.getElementById("title");
  return md && md.hidden && (!tl || tl.hidden);
}
// Davet resmindeki yüz haberin kendisine uyar: yangında telaş, hediyede gülümseme, sataşmada öfke
const DAVET_YUZ = { babadivan: "gururlu", hirsiz: "ofkeli", satranc: "mutlu", ulak: "endiseli", yangin: "endiseli", hakaret: "ofkeli", yoruk: "gururlu", munazara: "dusunceli", defter: "endiseli", manisa: "mutlu" };
minuteListeners.push(() => {
  if (!canInvite()) return;
  const d = dayIndex(), m = mod();
  const ev = EVENTS.find(e => open(e) && st(e.id).inv !== d && e.to - m >= 10);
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
  davetGoster(ev);
});

// Bir işle meşgulken (okçuluk, ders, kitap, mini oyun…) başlayan olay: iş bitince haber verilir.
// Olay hâlâ sürüyorsa yukarıdaki davet zaten gelir; biterse "meşgulken oldu" notu düşer.
minuteListeners.push(() => {
  if (!S) return;
  const d = dayIndex(), m = mod();
  if (!canInvite()) {
    if (S.p.state !== "uyanik") return;
    for (const e of EVENTS) if (open(e) && st(e.id).inv !== d) st(e.id).pend = d;
    return;
  }
  const gone = EVENTS.filter(e => st(e.id).pend === d && st(e.id).inv !== d && !(open(e) && e.to - m >= 10));
  for (const e of gone) {
    st(e.id).inv = d; st(e.id).pend = -1;
    hooks.notice("★ " + e.title, _t("Sen bir işle meşgulken başladı. Yer: ") + PLACES[e.place].name + ". " + (open(e) ? _t("Son dakikalar; koşarsan yetişebilirsin.") : _t("Bu kez kaçırdın.")), "gold");
  }
});

// Kaçırılan olaylar: sen gelmeden de bir şeyler olur; ertesi sabah kısa bir haber gelir (yalnız olmuş olanı söyler).
const MISSED = {
  babadivan: _t("Babanın divanına gitmedin. Kıtlıkta tohumluğunu yiyen köye ambardan ödünç tohum verildi; baban seni sordu."),
  dervis: _t("Bahçedeki keçe külahlı derviş akşama kadar bekledi, sonra asasını alıp yoluna gitti. Bilmecelerini başkası da bilemedi."),
  divan: _t`Bayram Ağa dilekçe divanını sensiz topladı. Halk şehzadeyi görmek istemişti; "Belki başka sefere," dediler.`,
  hirsiz: _t("Gece ahırda bir hırsız yakalandı; sen gelmeden muhafızlar işi kendi aralarında hallettiler."),
  satranc: _t("Tebrizli tüccar satranç tahtasını toplayıp kervanıyla Bursa'ya gitti. İpek mendil kimseye kısmet olmadı."),
  ulak: _t("İstanbul'dan gelen ulak geceyi kapıda bekleyerek geçirdi; sabah mektubu kethüdanın kâtibine bırakıp döndü."),
  yangin: _t`Çarşıdaki yangını esnaf ve muhafızlar kendi başına söndürdü. Birkaç dükkân yandı; "Şehzade neredeydi?" diye soran oldu.`,
  hakaret: _t("Sipahi Hızır Bey avluda arkandan konuşmayı sürdürdü. Söyledikleri sana başkalarından ulaştı."),
  yoruk: _t("Yörük beyi Karaca Bey seni bekledi, sonra derdini kethüdaya anlatıp obasına döndü."),
  munazara: _t`Bursalı müderris ile hocanın münazarası sensiz bitti. Abdi Efendi "Çok şey kaçırdınız" dedi.`,
  defter: _t("Kâtip Mehmed Efendi defterdeki açığı kimseye söyleyemedi. Açık hâlâ orada duruyor."),
  manisa: _t("Ağabeyinin elçisi seni bekledi; sonra hediyelerini annene bırakıp Manisa'ya döndü."),
};
minuteListeners.push(() => {
  if (!canInvite() || mod() < 420 || S.t - (S.w.missT ?? -1e9) < 40) return;   // haberler üst üste yığılmasın
  const d = dayIndex();
  for (const ev of EVENTS) {
    const s = st(ev.id);
    if (s.done != null || s.miss || d <= lastDay(ev) || (ev.when && !ev.when())) continue;
    s.miss = 1;
    if (!MISSED[ev.id] || d - lastDay(ev) > 2) continue;
    hooks.notice ? hooks.notice(_t("Kaçırdığın olay: ") + ev.title, MISSED[ev.id], "news") : hooks.toast(MISSED[ev.id]);
    journal(_t("Kaçırdın: ") + ev.title + ". " + MISSED[ev.id], "duyulan");
    S.w.missT = S.t;
    return;
  }
});

// Davet kartı: kim çağırıyor (yüz), ilk cümle başlık gibi, konuşmalar ayrı balonda, yer ve saat rozetlerde
function inviteHtml(ev, m) {
  const txt = String(ev.invite || "");
  const cut = tamCumle(txt), lead = cut ? txt.slice(0, cut) : txt, rest = cut ? txt.slice(cut).trim() : "";
  // konuşmalar cümlenin içinde kalır ama ayrı renkte görünür
  const plain = rest.split(/("[^"]+")/).map(x => /^".+"$/.test(x) ? `<q class="inv-qi">${esc(x.slice(1, -1))}</q>` : esc(x)).join("");
  const left = ev.to - m, h = Math.floor(left / 60), mi = left % 60;
  const leftTxt = (h ? h + _t(" sa ") : "") + (mi ? mi + _t(" dk") : "");
  return `<div class="inv">${hasTalker(ev.who) ? `<canvas id="inv-pt" class="inv-pt" aria-hidden="true"></canvas>` : ""}<div class="inv-main">`
    + `<p class="inv-lead">${esc(lead)}</p>${plain ? `<p class="inv-txt">${plain}</p>` : ""}</div></div>`
    + `<div class="inv-meta"><span>📍 ${esc(PLACES[ev.place].name)}</span>`
    + (isBetween(ev.from, ev.to) ? `<span class="now">${esc(_t("Şimdi"))}</span>` : "") + (leftTxt ? `<span>⏳ ${esc(leftTxt)} ${esc(_t("kaldı"))}</span>` : "") + `</div>`;
}

// ★ ile bekleyen kişi resimde de durur (kimvar.js)
(hooks.bekleyen = hooks.bekleyen || []).push((yer, m) => m === mod() ? EVENTS.filter(ev => ev.place === yer && ev.who && open(ev)).map(ev => ev.who) : []);
// Olay, yerinin seçeneklerinde ★ ile durur
sceneExtras.push((sc, place) => {
  const out = [];
  for (const ev of EVENTS) if (ev.place === place && open(ev)) out.push({ text: "★ " + ev.star, main: true, fn: () => { play(sc, ev, "start", null); } });
  if (place === "baba" && arzuhalOpen() && isBetween(ARZ_FROM, ARZ_TO)) out.push(flag("arzuhal") ? { text: _t("Dilekçe meclisi"), disabled: true, reason: _t("Bugünkü dilekçeler dinlendi. Yarın sabah yine gel.") } : { text: _t("Dilekçe meclisine otur (30 dk)"), gun: "arzuhal", fn: () => arzuhal(sc), main: !open(EVT.divan) });
  if (place === "kutuphane" && isBetween(AKIL_FROM, AKIL_TO)) out.push(flag("akil") ? { text: _t("Abdi Efendi'nin akıl oyunu"), disabled: true, reason: _t("Abdi Efendi: \"Akıl da at gibidir, şehzadem; fazla koşturulmaz.\"") } : { text: _t("Abdi Efendi'yle akıl oyunu (20 dk)"), gun: "akil", fn: () => akil(sc) });
  return out;
});

// ============================================================ her gün: arzuhal meclisi (siyaset, adalet)
const ARZ_FROM = 540, ARZ_TO = 720;
const arzuhalOpen = () => S.w.chapter >= 2 && (st("divan").done != null || dayIndex() >= 3);
const ARZ = [
  { t: _t`Bir köylü değirmenciyi şikâyet ediyor: "Kilesi eksik ölçüyor, ağam! On kile buğday götürdüm, dokuz kile un aldım."`,
    c: [
      { t: _t("Değirmencinin kilesini kadıya ölçtür"), fair: 1, tr: { zeka: .2 }, r: _t`Kadının adamı kileyi ölçüyor: dibine ince bir tahta çakılmış! Değirmenci para cezasına çarptırılıyor, köylünün unu tamamlanıyor.` },
      { t: _t("Değirmenciyi azarla, bir daha yapmasın"), tr: { cesaret: .1 }, r: _t`Değirmenci el pençe divan duruyor, yemin billah ediyor. Ertesi hafta yine aynı kileyle ölçecek; ama sen bilmiyorsun.` },
    ] },
  { t: _t`Dul bir kadın: "Kocam öldü, kayınbiraderim tarlamıza el koydu. Yetim çocuklarım var."`,
    c: [
      { t: _t("Kadıya havale et: miras şeriata göre bölünsün"), fair: 1, tr: { siyasi: .2 }, r: _t`Kadı mirası hesaplıyor: tarlanın sekizde biri kadının, kalanı çocukların. Kayınbirader homurdanarak çıkıyor.` },
      { t: _t("Tarlanın hepsini kadına ver"), tr: { sosyal: .2 }, r: _t`Kadın ağlayarak dua ediyor. Ama kayınbirader kadıya gidiyor; hükmün bozulması an meselesi. Merhamet kanunu bilmezse çabuk çöker.` },
      { t: _t("Aile meselesi; kendi aralarında halletsinler"), tr: {}, r: _t`Kadın boynunu büküp çıkıyor. Kapıda çocuklarından biri dönüp sana bakıyor.` },
    ] },
  { t: _t`Bir kaftancı: "Bir yeniçeri kaftanımı giydi, parasını vermeden gitti. 'Padişahın kuluyum,' dedi."`,
    c: [
      { t: _t("Ağasına mektup yaz, parayı ödetsin"), fair: 1, tr: { siyasi: .2, cesaret: .1 }, r: _t`Ağa mektubu okuyunca yeniçeriyi buluyor; parası kaftancının eline geçiyor, yeniçeri de bir hafta kazan başında nöbet tutuyor.` },
      { t: _t("Kendi kesenden öde (8 akçe)"), cost: 8, tr: { sosyal: .2 }, r: _t`Kaftancı parasını alıp sevinçle çıkıyor. Bayram Ağa başını sallıyor: "Yeniçeri yarın bir kaftan daha giyer."` },
      { t: _t("Yeniçeriyle uğraşılmaz; sustur"), tr: {}, r: _t`Kaftancı başını eğip çıkıyor. Çarşıda yarın herkes bilecek: Kütahya'da yeniçeriye söz geçmez.` },
    ] },
  { t: _t`Rum köyünün papazı eğilip bir dilekçe sunuyor: "Kilisemizin damı çöktü. Onarmak için izninizi istiyoruz."`,
    c: [
      { t: _t("Kanun böyle: eskisini onarmaya izin ver"), fair: 1, tr: { siyasi: .3 }, r: _t`Kâtip izni yazıyor: eski temel üstüne, eski ölçüde onarım. Papaz eğilip teşekkür ediyor. Bayram Ağa kulağına: "Hristiyan'ın, Yahudi'nin hakkı da emanettir, şehzadem."` },
      { t: _t("Reddet"), tr: {}, r: _t`Papaz bir şey demeden çıkıyor. Bayram Ağa sessizce not alıyor: Kanunnamede bu iznin verileceği yazar.` },
    ] },
  { t: _t`Bir Halepli tüccar: "Kervansarayda yükümden iki top kumaş çalındı. Kervansaraycı 'bana ne' diyor!"`,
    c: [
      { t: _t("Kervansaraycı tazmin eder; âdet böyledir"), fair: 1, tr: { siyasi: .2, zeka: .1 }, r: _t`Kervansaraycı söyleniyor ama ödüyor: kapısını kilitleyen o, malı koruyan da o. Tüccar yolu Kütahya'dan geçen herkese bunu anlatacak.` },
      { t: _t("Malına sahip çıkmalıydın"), tr: {}, r: _t`Tüccar öfkeyle çıkıyor. Halep yolunun kervanları bir dahaki sefere Kütahya'ya uğramayabilir.` },
    ] },
  { t: _t`Muhtesip bir fırıncıyı getirmiş: "Ekmeği narhtan pahalı satıyor, ağam."\n\nFırıncı yalvarıyor: "Un pahalandı, ağam! Narhla satarsam batarım."`,
    c: [
      { t: _t("Un fiyatlarını sor: haklıysa narhı düzelttir"), fair: 1, tr: { zeka: .3, siyasi: .2 }, need: ["zeka", 10], r: _t`Değirmenlerden haber getirtiyorsun: un gerçekten pahalanmış, kuraklıktan. Kadıya narhı yeniden tespit ettiriyorsun. Fırıncı da, halk da razı.` },
      { t: _t("Fırıncıyı cezalandır: narh narhtır"), tr: { cesaret: .1 }, r: _t`Fırıncıya sopa vuruluyor. Ertesi gün fırının kepenkleri kapalı; mahalle ekmeksiz.` },
      { t: _t("Görmezden gel"), tr: {}, r: _t`Muhtesip omuz silkiyor. Yarın bütün fırıncılar fiyat artıracak.` },
    ] },
  { t: _t`İki sipahi aynı köyün öşrü için kavgalı: "Köy benim tımarımda!" "Hayır, sınır derenin öbür yakasında!"`,
    c: [
      { t: _t("Sayım defterini getirt, sınıra bak"), fair: 1, tr: { zeka: .2, siyasi: .2 }, r: _t`Defter açılıyor: sınır eski değirmenin taşından geçer. Köy ikinciye düşüyor; birincisi dişlerini sıkarak boyun eğiyor.` },
      { t: _t("Öşrü yarı yarıya bölün"), tr: { sosyal: .2 }, r: _t`İkisi de memnun değil ama kavga bitiyor. Gelecek yıl aynı kavga yine gelecek.` },
    ] },
  { t: _t`Bir köyün ihtiyarları: "Kuraklık oldu, ağam. Buğday yanmış. Bu yıl vergiyi veremeyiz."`,
    c: [
      { t: _t("Kadıya keşif yaptır; zarar kadar indir"), fair: 1, tr: { siyasi: .3 }, r: _t`Kadının vekili köye gidiyor: tarlaların yarısı gerçekten yanmış. Vergi yarıya iniyor. Köy kışı çıkaracak.` },
      { t: _t("Vergi vergidir"), tr: {}, r: _t`İhtiyarlar boyunlarını büküyor. Bahara kadar köyden üç aile kaçacak; tarla boş kalacak.` },
      { t: _t("Bu yıl hepsini affet"), tr: { sosyal: .2 }, r: _t`Köylüler sevinçten ağlıyor. Ama Bayram Ağa kaşlarını çatıyor: "Hazine de bir köydür, şehzadem. Her kuraklıkta affederseniz asker aç kalır."` },
    ] },
];
async function arzuhal(sc) {
  if (flag("arzuhal")) return sc.menu();
  setFlag("arzuhal");
  const i = counter("arzuhal_sira") % ARZ.length; addCounter("arzuhal_sira");
  const k = ARZ[i];
  const r = await sc.run({ title: _t("Dilekçeleri dinliyorsun"), minutes: 30, kind: "sosyal", mental: 4, physical: 0, traits: { siyasi: .4, sabir: .1 }, who: "bayram" });
  sc.setText(withGains(_t("Bayram Ağa'nın yanında oturuyorsun; dilekçeler birer birer okunuyor.\n\n") + k.t, r));
  const rot = i % k.c.length;   // adil hüküm hep ilk sırada durmasın
  sc.setChoices([...k.c.slice(rot), ...k.c.slice(0, rot)].map(o => {
    const why = blockOf(o);
    return { text: o.t, disabled: !!why, reason: why, fn: () => {
      if (blockOf(o) || (o.cost && !pay(o.cost))) return;
      const gains = Object.fromEntries(Object.entries(o.tr || {}).map(([t, v]) => [t, growTrait(t, v)]));
      const it0 = itibar();
      if (o.fair) { adil(); if (counter("adalet") === 4) addItibar(2, _t("Kütahya'da \"adil şehzade\" diye anılıyorsun:")); }
      else if (!Object.keys(o.tr || {}).length) { addItibar(-1); gains.siyasi = growTrait("siyasi", -0.2); }   // halkı geri çevirmek: ad gider
      journal(_t("Dilekçe meclisinde bir davaya hüküm verdin") + (o.fair ? _t("; hakkı gözettin.") : "."), "olay", ["siyaset"]);
      sc.after(o.r + (o.fair ? _t("\n\n(Adil hüküm: ") + Math.min(counter("adalet"), 99) + ")" : ""), { gains, itb: Math.round(itibar() - it0) });
    } };
  }));
}

// ============================================================ her gün: Abdi Efendi'nin akıl oyunu (zekâ)
const AKIL_FROM = 780, AKIL_TO = 1020;
const AKIL = [
  { q: _t`"Babalarından on yedi deve kalan üç kardeş: büyüğe yarısı, ortancaya üçte biri, küçüğe dokuzda biri düşer. Deveyi kesmeden nasıl bölersin?"`,
    a: [_t("Komşudan bir deve ödünç al"), _t("Develeri satıp parayı böl"), _t("Bölünemez; kadıya git")], ok: 0,
    r: _t`"Ödünç bir deveyle on sekiz olur: dokuz, altı, iki. On yedi eder; ödünç deve sahibine döner!" Abdi Efendi kahkahayı basıyor. "Hz. Ali'ye atfedilen eski bir hesap bu."` },
  { q: _t`"Bir kurbağa on arşınlık bir kuyunun dibinde. Gündüz üç arşın çıkar, gece iki arşın kayar. Kaçıncı gün kuyudan çıkar?"`,
    a: [_t("Onuncu gün"), _t("Sekizinci gün"), _t("Yedinci gün")], ok: 1,
    r: _t`"Yedi günde yedi arşın çıkar; sekizinci gün üç arşın daha tırmanır ve kenara varır. Bir daha kaymaz; çıkmıştır!"` },
  { q: _t`"Bir kayıkçı bir kurdu, bir kuzuyu ve bir demet otu karşıya geçirecek. Kayık bir seferde yalnız birini alır. Kurt kuzuyu, kuzu otu yer. Önce hangisini geçirir?"`,
    a: [_t("Kurdu"), _t("Kuzuyu"), _t("Otu")], ok: 1,
    r: _t`"Kuzuyu! Kurt otu yemez. Sonra kurdu geçirir, kuzuyu geri getirir; otu geçirir, en son kuzuyu alır." Abdi Efendi parmağını kaldırıyor: "Bazen ileri gitmek için birini geri getirmek gerekir, şehzadem."` },
  { q: _t`"Satranç tahtasının ilk karesine bir buğday, ikincisine iki, üçüncüsüne dört koyarsın; her kare bir öncekinin iki katı. Altmış dördüncü kareye ne kadar buğday düşer?"`,
    a: [_t("Bir çuval"), _t("Kütahya'nın bütün ambarları kadar"), _t("Dünyanın bütün ambarları yetmez")], ok: 2,
    r: _t`"Dünyanın bütün buğdayı yetmez! Satrancı icat eden bilge hükümdardan bunu istemiş; hükümdar önce güldü, sonra hazinesi boşaldı." Abdi Efendi göz kırpıyor: "Küçük bir şey ikiye katlanınca, şehzadem, devleti yer. Borç da öyledir."` },
  { q: _t`"Bir tüccar bir atı yüz akçeye alır, yüz yirmiye satar. Sonra yüz kırka geri alır, yüz altmışa satar. Kârı ne kadar?"`,
    a: [_t("Yirmi akçe"), _t("Kırk akçe"), _t("Altmış akçe")], ok: 1,
    r: _t`"Kırk! İki ayrı alışveriş say: ilkinde yirmi, ikincisinde yirmi. Ortadaki 'zarar' göz aldanmasıdır."` },
  { q: _t`"Bir adam bir resme bakıp der ki: 'Kardeşim yok; ama bu adamın babası, babamın oğludur.' Resimdeki kim?"`,
    a: [_t("Kendisi"), _t("Oğlu"), _t("Babası")], ok: 1,
    r: _t`"Babamın oğlu, kardeşi olmayan adam için kendisidir. Resimdekinin babası kendisiyse, resimdeki oğludur!"` },
  { q: _t`"Bir kervan günde sekiz fersah gider; Bursa yirmi dört fersah. Bir gün sonra arkasından günde on iki fersah giden bir ulak çıkar. Ulak kervana nerede yetişir?"`,
    a: [_t("Yolun yarısında"), _t("Bursa kapısında"), _t("Hiç yetişemez")], ok: 1,
    r: _t`"Üçüncü günün sonunda kervan yirmi dört fersahta, ulak da iki günde yirmi dört fersahta: Bursa kapısında buluşurlar!"` },
  { q: _t`"Bir altın on gümüşe denk. Bir kesede üç altın, beş gümüş var. Kese kaç gümüş eder?"`,
    a: [_t("On sekiz"), _t("Otuz beş"), _t("Elli üç")], ok: 1,
    r: _t`"Otuz altın değil, otuz gümüş; artı beş: otuz beş. Hazine defterini tutan bunu yanlış yaparsa, şehzadem, bütün sancak yanlış yaşar."` },
];
async function akil(sc) {
  if (flag("akil")) return sc.menu();
  setFlag("akil");
  const i = counter("akil_sira") % AKIL.length; addCounter("akil_sira");
  const k = AKIL[i];
  const r = await sc.run({ title: _t("Abdi Efendi'yle oturuyorsun"), minutes: 20, kind: "zihinsel", mental: 3, physical: 0, traits: { zeka: .3 }, who: "abdi" });
  sc.setText(withGains(_t("Abdi Efendi gözlüğünü burnunun ucuna indiriyor, parmaklarını birbirine kenetliyor:\n\n") + k.q, r));
  let hinted = false;
  const ans = j => () => {
    const ok = j === k.ok;
    const gains = { zeka: growTrait("zeka", ok ? (hinted ? .35 : .6) : .2), ...(ok && !hinted ? { sabir: growTrait("sabir", .1) } : {}) };
    if (ok) addCounter("akil_dogru");
    sc.after((ok ? _t("Abdi Efendi'nin yüzü aydınlanıyor. ") : _t("Abdi Efendi gülümseyerek başını sallıyor: \"Olmadı, şehzadem. Dinle:\" ")) + k.r, { gains });
  };
  const HINT = [_t("Bazen elinde olmayan bir şeyi ödünç alırsın."), _t("Son gün geceyi bekleme."), _t("Kim kimi yer, onu düşün."), _t("İkiye katlanan her şey, sandığından hızlı büyür."), _t("İki ayrı alışveriş say."), _t("Babamın oğlu kimdir, kardeşi olmayana?"), _t("Kervanın kaçıncı günde nerede olduğunu say."), _t("Altın ile gümüşü karıştırma.")];
  const show = () => sc.setChoices([
    ...k.a.map((t, j) => j).sort((a, b) => ((a + i) % k.a.length) - ((b + i) % k.a.length)).map(j => ({ text: k.a[j], sik: 1, fn: ans(j) })),
    hinted ? null : { text: _t("İpucu iste (kazancın azalır)"), small: true, fn: () => { hinted = true; sc.addText(_t("\n\nAbdi Efendi fısıldıyor: \"") + HINT[i] + "\""); show(); } },
  ].filter(Boolean));
  show();
}
