// Parti I: şehre çıkış. Dış avludan muhafızlarla Kütahya'ya inersin:
// çarşı (Attar Musa, muhtesibin teftişi, çırak Ali), Ulu Cami (namaz, vaaz, Cuma, medrese),
// kervansaray (kervancıların haberleri, dervişin fıkraları, yük indirmek).
// Günde bir kez, 08:00–17:00 arası çıkılır; akşam ezanından (18:00) önce saraya dönülür.
import { _t } from "./i18n.js";
import { S, R, hooks, mod, dayIndex, isBetween, journal, flag, setFlag, counter, addCounter } from "./state.js";
import { enterSound } from "./yerses.js";
import { SCENES, makeScene, withGains, sceneExtras, openScene, closeScene } from "./scenes.js";
import { drawFlat, frame, MEWALK } from "./flat.js";
import { $ } from "./util.js";
import { ITEM, ITEMS, akce, pay, earn, count, FRIDAY } from "./shop.js";
import { needBlock } from "./horse.js";
import { modal } from "./ui.js";
import { addItibar, weekdayIdx } from "./horse.js";
import { growTrait } from "./sim.js";
import { kendiSoz, kendiEtki, kendiSonuc } from "./huysoz.js";
import "./sahne2.js";
import { CARSI_SHOPS, kamera } from "./sehircarsi.js";
import { kameraCami } from "./sehircami.js";
import { kameraHan } from "./sehirhan.js";
import { SEHIR, sehirAn, camiIci } from "./sehiran.js";
import { LOOKS } from "./talker.js";
import { KISI_IS } from "./kimdir.js";
import "./sehzadeoda.js";
import "./sehzadeavlu.js";
import "./sehzadeanne.js";
import "./sehzadeselam.js";
import "./sehzadekitap.js";
import "./sehzadehamam.js";
import "./sehzadesifa.js";
import "./sehzadeahir.js";
import "./sehzadebahce.js"; import "./sehzadetalim.js"; import "./sehzadeok.js"; import "./sehzademutfak.js";
import "./hareket.js"; import "./mektupfilm.js";
import "./ruyaart2.js";
import { placeIntro } from "./placeintro.js";

const ch = () => S.w.chapter;
const W = () => (S.w.sehir ||= { n: 0, ali: 0, musa: 0, hamdi: 0, yakub: 0, vaaz: 0, fikra: 0, haber: 0, tef: 0, aliHaber: 0, sadaka: -1 });
const lock = (text, reason) => ({ text, disabled: true, reason });
const nextOf = (arr, key) => { const w = W(), i = (w[key] || 0) % arr.length; w[key] = (w[key] || 0) + 1; return arr[i]; };
export const SEHIR_FROM = 480, SEHIR_LAST = 1020, SEHIR_UNTIL = 1080;
export const sehirBlock = () => {
  if (flag("sehir_gun")) return _t("Bugün şehre bir kez indin. Muhafızlar ikinci kez çıkmana razı olmaz.");
  if (!isBetween(SEHIR_FROM, SEHIR_LAST)) return mod() < SEHIR_FROM ? _t("Şehir kapıları 08:00'de açılır.") : mod() < SEHIR_UNTIL ? _t("Akşama az kaldı. Muhafızlar seni şehre çıkarmaz.") : _t("Şehir kapıları kapandı. Sabah inebilirsin.");
  if (S.p.health < 35) return _t("Hastasın. Hekim Mahmud Efendi saraydan çıkmana izin vermez.");
  return "";
};

// ============================================================ avludan çıkış
sceneExtras.push((sc, place) => {
  if (place !== "avlu") return null;
  const why = sehirBlock();
  return { text: _t("Muhafızlarla şehre in (20 dk)"), gun: "sehir", main: !why && !W().n, disabled: !!why,
    reason: why || _t("Çarşı, Ulu Cami, kervansaray. Akşam ezanından önce dön."),
    fn: async () => {
      const first = !W().n;
      MEWALK.yoldas = true;   // muhafızlar yanında yürür
      const r = await sc.run({ title: _t("Şehre iniyorsun"), mode: "yuru", minutes: 20, kind: "bedensel", mental: -2, physical: 3, traits: { dayaniklilik: .05 } });
      setFlag("sehir_gun"); W().n++; addCounter("sehir_cikis");
      if (first) journal(_t("İlk kez muhafızlarla Kütahya'ya indin. Sarayın kapısından çıkınca başka bir dünya başlıyor."), "olay", ["sehir", "kesif"]);
      MEWALK.yoldas = false; void r; sc.leave(); setTimeout(() => openScene("sehir"), 60);
    } };
});
(hooks.dailyMore = hooks.dailyMore || []).push(
  () => !flag("sehir_gun") && mod() < SEHIR_LAST ? { id: "sehir", title: _t("Muhafızlarla şehre in"), place: "avlu", from: SEHIR_FROM, to: SEHIR_LAST } : null);

// ============================================================ yerler
const SPOT = {
  carsi: { name: _t("Kütahya çarşısı"), walk: _t("Çarşıya yürü (10 dk)") },
  cami: { name: _t("Ulu Cami"), walk: _t("Ulu Cami'ye yürü (10 dk)") },
  han: { name: _t("Kervansaray"), walk: _t("Kervansaraya yürü (10 dk)") },
};

// ---------- çarşı (GEZI, MUSA, TEFTIS, VAAZ… sırası resimdeki olaylarla aynıdır: gez0, musa0, teftis0…)
const GEZI = [
  _t("Arastanın iki yanında dükkânlar dizili: attar, kuruyemişçi, kumaşçı, çinici, yaycı, fırıncı. Fırından taze ekmek kokusu bütün çarşıyı dolduruyor; çiniciler fırından yeni çıkmış tabakları güneşe dizmiş."),
  _t("Bir kumaşçı Bursa ipeğini açıp kapatıyor, alıcı kadınlar kumaşı parmaklarıyla yokluyor. Seni görünce bir an susuyorlar, sonra fısıldaşmaya başlıyorlar."),
  _t("Çiniciler sokağında çamur, sır ve odun kokusu var. Bir usta fırçasını mavi boyaya batırıp tabağa tek hamlede bir lale çiziyor. Çırağı nefesini tutmuş seyrediyor."),
  _t("Bakırcılar çarşısında bir usta kazanın dibini döverken bir yandan şarkı söylüyor; çekiç şarkının usulüne uyuyor. Kalaycı çırakları tencereleri ateşte döndürüyor."),
  _t("Bir köylü eşeğine yüklediği üzümleri satmaya çalışıyor; pazarlık uzadıkça fiyat düşüyor, köylünün yüzü asılıyor. Sonunda bir kadın hepsini alıyor."),
  _t("Bir dellal elindeki eski kılıcı havaya kaldırıp bağırıyor: \"Kırk akçe! Kırk beş! Acem seferinden kalma, sahibinin adı kabzasında!\" Kimse almıyor."),
];
const MUSA = [
  _t("Attar Musa kavanozların kapaklarını bir bir açıp seni koklatıyor: tarçın, karanfil, zencefil, çörekotu. \"Hepsi Halep'ten gelir, şehzadem. Halep'e de Hind'den. Bir tutam karanfil buraya gelene kadar on el değiştirir.\""),
  _t("Musa terazisini gösteriyor: \"Bakın, kefeler bir. Muhtesip ayda iki kez gelir, ağırlıkları tartar. Hileli tartan çarşıda bir daha dükkân açamaz.\""),
  _t("Musa sesini alçaltıyor: \"Karabiber geçen yıldan beri pahalandı. Portekiz gemileri Hind denizini tutmuş diyorlar. Biberin yolu uzadıkça fiyatı da uzuyor.\""),
  _t("Musa bir avuç kurutulmuş gül yaprağı uzatıyor: \"Bunu annenize götürün; sandığına koysun, kumaşları gül kokar. Benden olsun.\" Teşekkür edince gülüyor: \"Şehzadenin attarı olmak bana yeter.\""),
  _t("Musa babasından kalan defteri gösteriyor: \"Kırk yıllık hesap. Dedem bu dükkânı Yavuz Sultan Selim'in Mısır seferinden dönen bir kervandan aldığı mallarla açmış.\""),
];
// Yalnız şehirde satılan mallar (shop.js'te special: "sehir")
// Çarşının altı dükkânı: her birinde yalnız burada satılan mallar (shop.js'te shop: alanıyla).
const DUKKAN = {
  attar: { name: _t("Attar Musa'nın dükkânı"), who: _t("Attar Musa"), hi: _t("Musa kantarını siliyor: \"Hind'den, Seylan'dan, Sakız'dan… Yemeğe bir tutam katın, şehzadem; işiniz açılır.\"") },
  kuru: { name: _t("Kuruyemişçi Halil"), who: _t("Halil"), hi: _t("Halil avucuna fıstık dolduruyor: \"Tadına bakın! Mutfağa götürün, Hüseyin Usta bununla iki tepsi çıkarır.\"") },
  bezzaz: { name: _t("Kumaşçı İsmail"), who: _t("Kumaşçı İsmail"), hi: _t("İsmail bir topu açıp ışığa tutuyor: \"Hind muslini, Tebriz atlası, Venedik kadifesi… Hepsi kervanla geldi.\"") },
  cini: { name: _t("Çinici Mehmed Usta"), who: _t("Mehmed Usta"), hi: _t("Usta fırından yeni çıkan bir kâseyi gösteriyor: \"Firuzesi Kütahya'nın, laleleri benim elimden.\"") },
  yayci: { name: _t("Yaycı Ahmed Usta"), who: _t("Ahmed Usta"), hi: _t("Usta bir yayı kurup kirişini çekiyor: \"Okçunun ne lazımsa burada, şehzadem.\"") },
  firin: { name: _t("Fırıncı Kara Hasan"), who: _t("Kara Hasan"), hi: _t("Hasan küreği fırından çekiyor; sıcak ekmek kokusu sokağa yayılıyor: \"Buyurun, yeni çıktı!\"") },
};
const shopItems = id => ITEMS.filter(i => i.special === "sehir" && i.shop === id);
const priceOf = id => Math.max(1, Math.round(ITEM[id].price * (W().musa >= 3 ? 0.8 : 1)));

// muhtesibin teftişi: üç vaka, sırayla
const TEFTIS = [
  { q: _t("Muhtesip Hüseyin Ağa seni görünce eğiliyor, sonra bir fırının önünde duruyor. Kalfası ekmekleri teraziye koyuyor: her somun yüz dirhem eksik. Fırıncı titriyor: \"Un pahalı, ağam. Değirmenci ununu sakladı; ekmeği küçültmezsem dükkânı kapatırım.\" Muhtesip sana dönüyor: \"Ne buyurursunuz, şehzadem?\""),
    a: [
      { text: _t("\"Kanun ne diyorsa o: dükkânının önünde teşhir edilsin.\""), tr: { siyasi: .3, cesaret: .1 }, it: 1,
        res: _t("Muhtesip başını sallıyor; fırıncının boynuna bir somun asıp dükkânının önüne oturtuyorlar. Çarşı toplanıp seyrediyor. Bir yaşlı kadın \"Doğrusu bu,\" diyor; bir başkası başını çevirip gidiyor.") },
      { text: _t("\"Bu seferlik uyarın; terazisini düzeltsin.\""), tr: { sosyal: .3, sabir: .1 }, it: 0,
        res: _t("Fırıncı ellerini öpmeye kalkıyor. Muhtesip homurdanıyor: \"Merhametiniz bol olsun, şehzadem. Ama yarın bütün fırıncılar ekmeği küçültürse bana kızmayın.\"") },
      { text: _t("\"Önce değirmenciyi sorun. Un nerede?\""), tr: { zeka: .25, gozlem: .2, siyasi: .1 }, it: 2, need: { gozlem: 18 },
        res: _t("Muhtesip kaşlarını kaldırıyor, iki adamını değirmene yolluyor. Akşamüstü haber geliyor: değirmencinin ambarında kırk çuval un saklıymış, fiyat yükselsin diye. Çarşı bir ağızdan senin adını anıyor.") },
    ] },
  { q: _t("Kasaplar çarşısında bir kalabalık var. Bir kasap koyun etini narhın üstünde satmış; alıcı bağırıyor. Kasap dikleniyor: \"Koyunu Afyon'dan ben getirdim, yolu ben yürüdüm! Narhı yazan kâtip bir gün çobanlık etsin!\" Muhtesip sana bakıyor."),
    a: [
      { text: _t("\"Narh narhtır. Fazlasını geri versin.\""), tr: { siyasi: .3 }, it: 1,
        res: _t("Kasap söylene söylene parayı geri sayıyor. Alıcı sana dua ediyor. Muhtesip defterine bir not düşüyor: \"Bir daha olursa dükkânı mühürlenir.\"") },
      { text: _t("\"Haklı olabilir. Narhı kadıya yeniden sordurun.\""), tr: { zeka: .2, sosyal: .2 }, it: 0,
        res: _t("Kasaplar birbirine bakıyor; kimse bir şehzadenin bunu söylemesini beklemiyordu. Muhtesip \"Kadı efendiye bildiririm,\" diyor. Alıcı memnun değil ama susuyor.") },
      { text: _t("\"Bu adam kâtibe dil uzattı. Sopa atılsın.\""), tr: { cesaret: .2, siyasi: .1 }, it: 1, cruel: 1,
        res: _t("Kasabı yere yatırıp ayak tabanına sopa atıyorlar. Çarşı susuyor. Muhtesip bile yüzünü buruşturuyor: \"Ağır oldu, şehzadem.\" Akşama kadar kimse senin önünde yüksek sesle konuşmuyor.") },
    ] },
  { q: _t("Bir kumaşçının dükkânında muhtesip kumaşı arşınla ölçüyor: top, söylenenden iki arşın kısa. Kumaşçı yemin ediyor: \"Bursa'dan böyle geldi, ağam! Ben de aldatıldım!\" Elinde bir tüccar mektubu var."),
    a: [
      { text: _t("\"Mektubu görelim.\""), tr: { gozlem: .25, zeka: .15 }, it: 1,
        res: _t("Mektubu okuyorsun: Bursalı tüccar kırk arşın yazmış, mühürlemiş. Kumaşçı doğru söylüyor. Muhtesip kadıya Bursa'ya bir yazı yazdıracak. Kumaşçı sana dönüp eğiliyor: \"Allah adaletinizi artırsın.\"") },
      { text: _t("\"Satan sorumludur. Cezasını ödesin.\""), tr: { siyasi: .2, cesaret: .1 }, it: 0,
        res: _t("Kumaşçı cezayı ödüyor, gözleri dolu. Muhtesip işini kısa kestiğin için memnun. Ama arkandan biri mırıldanıyor: \"Mektuba bakmadı bile.\"") },
    ] },
];

// çırak Ali: hırsızlıktan çıraklığa, sonra şehirdeki kulağın
const ALI_HABER = [
  _t("Ali koşarak geliyor: \"Şehzadem! Kervansaraya Halep'ten bir kervan geldi; develer gülsuyu ve ipek taşıyor. Musa Usta bütün sabah pazarlık etti.\""),
  _t("Ali fısıldıyor: \"Değirmenci yine un saklıyormuş diyorlar. Muhtesip Ağa gözünü dikmiş.\""),
  _t("Ali gülüyor: \"Çiniciler sokağında iki usta kavga etti; biri ötekinin lale desenini çalmış. Kadı efendi ikisini de çağırdı.\""),
  _t("Ali sesini alçaltıyor: \"Hanın arka odasında iki yabancı kalıyor; kendilerini tüccar diye tanıtıyorlar ama hiç mal almıyorlar. Hancı onlardan hoşlanmıyor.\""),
  _t("Ali heyecanla anlatıyor: \"Bir sipahi atını at pazarında sattı; Ferhad Ağa'nın talim meydanında görülen kır at bu muymuş, herkes onu konuşuyor.\""),
];

// ---------- Ulu Cami
const VAAZ = [
  _t("Vaiz Şeyh Hamdi Efendi kürsüde: \"Adalet mülkün temelidir. Bir köylünün ahı bir ordudan ağırdır; çünkü ordu yenilir, ah yenilmez.\" Cemaat başını sallıyor; birkaç sipahi yere bakıyor."),
  _t("Şeyh Hamdi sabrı anlatıyor: \"Eyyûb'un sabrı bir günde olmadı. Sabır, kızdığın anda susmaktır; susup da kin tutmamaktır.\""),
  _t("Şeyh Hamdi bir hikâye anlatıyor: Bir hükümdar ava çıkmış, susamış, bir köylüden su istemiş. Köylü nar suyu sunmuş. Hükümdar içinden \"Bu bağa vergi koymalı\" demiş. Bir sonraki narın suyu az çıkmış. \"Hükümdarın niyeti bozulunca bağın bereketi kaçar,\" diyor vaiz."),
  _t("Şeyh Hamdi ilim üzerine konuşuyor: \"İlim Çin'de de olsa arayın, denmiştir. Bilmeyen bilene sormaktan utanmasın; asıl ayıp, sormayıp yanlış yapmaktır.\""),
  _t("Şeyh Hamdi yetimleri anlatıyor: \"Bir şehrin hâlini öğrenmek isterseniz yetimlerine bakın. Yetimi doyuran şehir ayakta kalır.\" Sözün bir yerinde gözü sana takılıyor."),
];
const CUMA = [
  _t("Ulu Cami ağzına kadar dolu; avluya bile seccadeler serilmiş. Hutbede padişahın adı okunurken cemaatin arasında bir dalgalanma oluyor: herkes senin de orada olduğunu fark ediyor."),
  _t("Cuma namazından sonra kapıda dilekçeli bir kalabalık seni bekliyor. Muhafızlar onları itmek istiyor; sen bir eliyle durduruyorsun. Biri yalnızca elini öpmek istiyor."),
];
const TALEBE = [
  _t("Medresenin revakında üç talebe bir mesele tartışıyor: bir yolcu namazı kısaltır mı, yolu ne kadar uzunsa? Biri kitaptan okuyor, öteki itiraz ediyor. Sana da soruyorlar; cevabını dikkatle dinliyorlar."),
  _t("Talebeler sana medresenin derslerini anlatıyor: sabah Arapça dil bilgisi, öğleden sonra mantık. \"Hocamız bir mantık sorusu sorar, cevap veremeyen akşam yemeğini kaçırır,\" diyorlar gülerek."),
  _t("Genç bir talebe İstanbul'a, Süleymaniye medreselerine gitmek istediğini anlatıyor. \"Orada müderris olursam, belki bir gün kadı olurum,\" diyor. Gözleri parlıyor."),
];
const HAMDI = [
  _t("Şeyh Hamdi seni avludaki çınarın altına oturtuyor. \"Şehzadem, bugün kürsüden size bakıp konuştum, darılmadınız ya? Sizin gibilerin kulağına söz gitsin diye konuşuruz.\" Gülümsüyor. \"Bir gün çok kişi sizin sözünüzü dinleyecek. O gün kimi dinleyeceğinizi şimdiden seçin.\""),
  _t("Şeyh Hamdi tespihini çekerken anlatıyor: \"Gençken ben de öfkeliydim. Hocam bana bir kandil verdi, 'Rüzgârda yanık tut,' dedi. Bütün gece eliyle korudum. Sabah anladım: öfke rüzgârdır, akıl kandil.\""),
  _t("Şeyh Hamdi sesini alçaltıyor: \"Şehzadelerin başına gelenleri hepimiz biliriz. Size tek bir şey söyleyeyim: kardeşinize kılıç çekmek için gerekçe arayan, onu her zaman bulur. Gerekçe aramayın.\""),
];

// ---------- kervansaray
const HABER = [
  _t("Kervanbaşı Yakub, Halep'ten gelmiş: \"Ordu Macar diyarında, Zigetvar önünde diyorlar. Biz Halep'te duyduk, siz burada duymuşsunuzdur. Kervanlar yine de yürür; savaş uzakta.\""),
  _t("Bir Bursalı tüccar Venedik gemilerini anlatıyor: \"Galata'ya her ay bir gemi gelir; Frenk kumaşı getirir, ipek alır götürür. Venedikliler hesabı akçesi akçesine tutar; bir akçe eksiği bile sorarlar.\""),
  _t("Kırım'dan gelen bir kervancı anlatıyor: \"Han'ın atlıları bir günde altmış fersah gider. Kefe limanında köle pazarı kurulur; görmeyin, iyi değil.\""),
  _t("Tebriz yolundan dönen bir tüccar: \"Amasya'da yapılan barıştan beri yol sakin. Acem tüccarları ipeğini Bursa'ya rahat getiriyor. Allah barışı uzun etsin.\""),
  _t("Mısır'dan gelen bir kervancı Nil'i anlatıyor: \"Su her yıl taşar, bütün ova göle döner. Su çekilince toprak kara ve yağlıdır; ne ekersen biter. Mısır'ın hazinesi buradan gelir.\""),
  _t("Bir deveci Kütahya'dan İzmir'e giden yolu anlatıyor: \"Gediz'in ötesinde eşkıya türedi. Sancakbeyi asker yollamazsa kervanlar Manisa'dan dolaşacak.\""),
];
const FIKRA = [
  _t("Derviş anlatıyor: Nasreddin Hoca bir gün eşeğine ters binmiş. \"Hocam, niye ters bindin?\" demişler. \"Ben düz binsem talebelerime sırtım döner; onlar önüme geçse saygısızlık olur. Böylesi herkes için iyi.\""),
  _t("Derviş anlatıyor: Hoca'ya komşusu kazan ödünç almış, geri getirirken içine bir tencere koymuş: \"Kazanın doğurdu.\" Hoca sevinmiş. Sonra Hoca kazanı ödünç almış, geri vermemiş: \"Kazanın öldü.\" \"Kazan ölür mü?\" \"Doğurduğuna inandın da öldüğüne niye inanmıyorsun?\""),
  _t("Derviş anlatıyor: Hoca'ya bir davacı gelmiş, derdini anlatmış. \"Haklısın,\" demiş Hoca. Sonra öteki gelmiş. \"Sen de haklısın,\" demiş. Karısı \"İkisi birden haklı olur mu?\" deyince Hoca: \"Sen de haklısın, hanım.\""),
  _t("Derviş anlatıyor: Hoca'yı bir düğüne eski kaftanıyla çağırmışlar, kimse yüzüne bakmamış. Eve gidip kürkünü giymiş, dönmüş; baş köşeye oturtmuşlar. Hoca kürkün yenini çorbaya sokmuş: \"Ye kürküm ye! İtibar sana.\""),
  _t("Derviş anlatıyor: Hoca göle maya çalıyormuş. \"Ne yapıyorsun?\" demişler. \"Göle maya çalıyorum.\" \"Göl maya tutar mı?\" \"Ya tutarsa?\""),
];
const YUK = [
  _t("Kolları sıvayıp develerin yükünü indirmeye yardım ediyorsun. Bir denk beklediğinden ağır; dizlerin titriyor ama bırakmıyorsun. Deveciler önce şaşırıyor, sonra gülüp sana \"Yiğidim!\" diye bağırıyorlar."),
  _t("Bir deve yükü taşımayı reddedip çöküyor. Deveci ne yaptıysa kaldıramıyor. Sen hayvanın başını okşayıp yularını yavaşça çekiyorsun; deve homurdana homurdana kalkıyor. Kervancılar alkışlıyor."),
];

// ============================================================ sahne
SCENES.sehir = () => {
  let spot = "carsi", back = false, warned = false;
  const sc = makeScene({ title: SPOT.carsi.name, life: "avlu", flow: true, adas: { ali: "simitci" }, draw: (ctx, w, h, m) => { const ic = spot === "cami" && camiIci(); drawFlat(ctx, w, h, m, "sehir_" + spot + (ic ? "ic" : ""), ic ? {} : spot === "carsi" ? kamera(w, h) : spot === "cami" ? kameraCami(w, h) : kameraHan(w, h)); } });
  // sehirAn(olay, dükkân): yazıda anlatılan olay resimde de görünür (sehiran.js; çarşı carsihalk.js, cami camihalk.js, kervansaray hanhalk.js)
  const yuru = a => { sehirAn(); MEWALK.yoldas = true; return sc.run({ ...a, mode: "yuru" }).finally(() => { MEWALK.yoldas = false; }); };
  const setSpot = id => { if (id !== spot && R.scene === sc) enterSound("sehir_" + id); spot = id; sc.amb = "sehir_" + id; sc.title = SPOT[id].name; sc.city = _t("Kütahya şehri") + " · " + SPOT[id].name; const el = $("sc-title"); if (el) el.textContent = SPOT[id].name; };
  // yer kartı varınca çıkar: yürürken ya da sahne açılırken konan kart görülmeden silinir
  const kart = (id, ms = 0) => setTimeout(() => { if (R.scene === sc && spot === id) placeIntro("sehir_" + id); }, ms);
  const T = id => S.p.traits[id] || 0;
  const goBack = async () => {
    if (sc.busy || back) return; back = true;
    const r = await yuru({ title: _t("Saraya dönüyorsun"), minutes: 20, kind: "bedensel", mental: -1, physical: 3, traits: {} });
    void r; closeScene();
  };
  sc.leave = goBack;   // şehirden saraya kendi yolundan dönülür
  sc.after = (text, r) => { sc.setText(r ? withGains(text, r) : text); sc.sonuc = 1; sc.menu(); };

  const walkTo = id => async () => {
    setSpot(id);   // gideceğin yerin sokağında yürürken görünürsün
    const r = await yuru({ title: _t("Şehirde yürüyorsun"), minutes: 10, kind: "bedensel", mental: -1, physical: 1, traits: { gozlem: .03 } });
    sc.setText(intro()); void r; sc.menu(); kart(id);
  };
  // Çarşı her gelişte başka bir anıyla karşılar
  const CARSI = [
    _t("Arastaya giriyorsun. Muhafızların biri önünde, biri arkanda yürüyor; esnaf seni görünce tezgâhın ardında doğruluyor. Kalabalığın içinden bir fısıltı geçiyor: \"Şehzade!\""),
    _t("Bakırcıların çekici arastayı çın çın öttürüyor. Sen geçerken bir an susuyor, sonra daha neşeli başlıyor."),
    _t("Simitçi tablasını başından indirip sana yol veriyor. Bir çocuk muhafızın kılıcına bakakalmış, annesi onu eteğinden çekiyor."),
    _t("Çini tezgâhlarının önü kalabalık. Bir usta elindeki tabağı güneşe tutuyor: mavisi, Kütahya göğünün mavisi."),
    _t("Baharatçının önünden geçerken genzin yanıyor: tarçın, karanfil, safran. Esnaf artık seni tanıyor; selamlar daha rahat, gülüşler daha içten."),
  ]; let gelis = null;
  const intro = () => {
    const m = mod();
    if (spot === "carsi") {
      if (m < 480 || m >= 1080) { sehirAn(); return _t("Çarşının kepenkleri inik. Yalnızca bekçi feneriyle dolaşıyor."); }
      const i = (gelis = gelis ?? (S.w.counters.arasta_n = (S.w.counters.arasta_n || 0) + 1) - 1) % CARSI.length; sehirAn("gelis" + i); return CARSI[i];
    }
    sehirAn();
    if (spot === "cami") return _t("Ulu Cami'nin avlusu serin. Şadırvanın başında abdest alanlar, revakta kitap okuyan talebeler, kubbenin üstünde güvercinler.")
      + (weekdayIdx() === FRIDAY && m < 810 ? _t(" Bugün cuma; avlu yavaş yavaş doluyor.") : "");
    return _t("Kervansarayın büyük kapısından giriyorsun. Avluda çökmüş develer, denkler, bir ocağın dumanı; revaklardan Arapça, Farsça, Rumca sesler geliyor.");
  };

  const WARN = _t("Muhafızların büyüğü yanına geliyor: \"Şehzadem, akşam ezanı yaklaştı. Sizi saraya karanlıktan önce götürmezsem Ferhad Ağa kellemi alır.\"");
  sc.menu = () => {
    if (back) return;
    if (!warned && mod() >= SEHIR_UNTIL) { warned = true; sehirAn("uyari"); sc.setText(WARN + (sc.text ? "\n\n" + sc.text : "")); }
    if (warned) { sc.setChoices([{ text: _t("Saraya dön (20 dk)"), fn: goBack, exit: true }]); return; }
    const list = spot === "carsi" ? carsiChoices() : spot === "cami" ? camiChoices() : hanChoices();
    for (const id of Object.keys(SPOT)) if (id !== spot) list.push({ text: SPOT[id].walk, fn: walkTo(id), small: true });
    list.push({ text: _t("Saraya dön (20 dk)"), fn: goBack, exit: true });
    sc.setChoices(list.filter(Boolean));
  };
  sc.onMinute = () => {
    if (sc.busy || back || warned || mod() < SEHIR_UNTIL) return;
    warned = true; sehirAn("uyari"); sc.setText(WARN); sc.menu();
  };
  sc.enter = () => { setSpot("carsi"); sc.setText(intro()); sc.menu(); kart("carsi", 500); setTimeout(firstIntro, 400); };

  // ---------------------------------------------------------- çarşı
  function carsiChoices() {
    KISI_IS.simitci = W().ali >= 2 ? _t("Attar Musa'nın çırağı") : _t("simitçi çırağı"); LOOKS.simitci.robe = W().ali >= 2 ? "#4a5a6a" : "#9a6a3a";
    const open = isBetween(480, 1080), w = W(), out = [];
    out.push(flag("sehir_gez") ? lock(_t("Dükkânları gez"), _t("Çarşıyı bugün baştan sona dolaştın."))
      : { text: _t("Dükkânları gez (20 dk)"), main: true, fn: gez });
    if (open) out.push({ text: _t("Bir dükkâna gir"), fn: alis, reason: _t("Altı dükkân. Resimdeki dükkâna dokunarak da girebilirsin.") });
    out.push(flag("sehir_musa") ? lock(_t("Attar Musa'yla sohbet et"), _t("Musa'nın bugün müşterisi çok."))
      : { text: _t("Attar Musa'yla sohbet et (15 dk)"), fn: musa, disabled: !open, reason: open ? "" : _t("Dükkân kapalı.") });
    if (open && !flag("sehir_teftis") && dayIndex() - (w.tefDay ?? -9) >= 3)
      out.push({ text: _t("★ Muhtesibin teftişine katıl (30 dk)"), fn: teftis, reason: _t("Ölçüyü, tartıyı denetleyen muhtesip bugün turda.") });
    if (w.ali === 1 && !flag("sehir_ali")) out.push({ text: _t("★ Simitçi çırağı Ali'yle konuş (10 dk)"), yuz: "simitci", fn: aliKonus });
    if (w.ali >= 2 && !flag("sehir_ali")) out.push({ text: _t("Ali'den şehrin haberlerini al (10 dk)"), yuz: "simitci", fn: aliHaber, reason: _t("Musa'nın çırağı artık çarşının kulağı.") });
    return out;
  }
  async function gez() {
    sehirAn("geziyor");
    const r = await sc.run({ title: _t("Çarşıyı geziyorsun"), minutes: 20, kind: "sakin", mental: -3, physical: 2, traits: { gozlem: .15, sosyal: .1 } });
    setFlag("sehir_gez"); addCounter("sehir_gez");
    const w = W();
    if (w.ali === 0 && counter("sehir_gez") >= 2 && isBetween(480, 1080)) return aliOlay(r);
    const i = Math.floor(Math.random() * GEZI.length); sehirAn("gez" + i); sc.after(GEZI[i], r);
  }
  function aliOlay(r) {
    sehirAn("ali");
    sc.setText(withGains(_t("Bir meyvecinin önünden geçerken küçük bir çocuk tezgâhtan bir elma kapıp kaçıyor; doğruca senin ayaklarının dibine çarpıp yere düşüyor. Simit tablası dağılmış, yüzü kül gibi. Meyveci arkasından koşarak geliyor: \"Tutun şu hırsızı!\" Çocuk sana bakıyor; on yaşında ya var ya yok."), r));
    const w = W();
    sc.setChoices([
      { text: _t("Çocuğu meyveciye teslim et"), fn: () => { w.ali = -1; sehirAn("ali_kac"); growTrait("siyasi", .1); journal(_t("Çarşıda elma çalan bir çocuğu meyveciye teslim ettin."), "olay", ["sehir"]); sc.after(_t("Çocuğu yakasından tutup meyveciye veriyorsun. Meyveci bir tokat atıyor, çocuk ağlayarak kaçıyor. Muhafızlar onaylıyor; çarşı bir süre senden söz ediyor. Akşam aklına o yüz geliyor.")); } },
      { text: _t("Elmanın parasını öde (2 akçe)"), disabled: akce() < 2, reason: akce() < 2 ? _t("Kesende iki akçe bile yok.") : "", fn: () => { pay(2); w.ali = 1; sehirAn("ali_topla"); setFlag("sehir_ali"); growTrait("sosyal", .15); journal(_t("Çarşıda elma çalan bir çocuğun borcunu ödedin. Adı Ali; simitçi çırağıymış."), "olay", ["sehir"]); sc.after(_t("İki akçeyi meyveciye uzatıyorsun. Meyveci şaşırıp eğiliyor, söylene söylene gidiyor. Çocuk simitlerini toplarken \"Adım Ali,\" diyor, \"Simitçi Kara Hasan'ın çırağıyım.\" Sonra kalabalığın içinde kayboluyor.")); } },
      { text: _t("Görmezden gel"), small: true, fn: () => { sehirAn("ali_gec"); sc.after(_t("Başını çeviriyorsun. Meyveci çocuğu köşede yakalıyor; bağırışlar uzaklaşıyor.")); } },
    ]);
  }
  async function aliKonus() {
    sehirAn("ali1");
    const r = await sc.run({ title: _t("Ali'yle konuşuyorsun"), minutes: 10, kind: "sosyal", mental: -1, physical: 0, traits: { sosyal: .1, gozlem: .05 } });
    setFlag("sehir_ali");
    const w = W();
    sc.setText(withGains(_t("Ali seni görünce tablasını bırakıp koşuyor. Anlatıyor: köyü Simav yakınlarındaymış, babası geçen kış ölmüş, anası onu Kara Hasan'ın yanına vermiş. Hasan ona simit satar, gece fırının önünde yatırırmış. \"Çok döver mi?\" diye soruyorsun. Omuz silkiyor. \"Karnım doyuyor.\""), r));
    sc.setChoices([
      { text: _t("Ona biraz akçe ver (5 akçe)"), disabled: akce() < 5, reason: akce() < 5 ? _t("Kesende yeterince akçe yok.") : "", fn: () => { pay(5); growTrait("sosyal", .05); sc.after(_t("Ali akçeleri avucunda sıkıyor, sonra kuşağının içine saklıyor. \"Hasan Usta görmesin,\" diyor gülümseyerek.")); } },
      w.musa >= 2
        ? { text: _t("★ Musa'dan onu çırak almasını iste"), fn: () => { w.ali = 2; w.musa++; sehirAn("ali2"); addItibar(1); journal(_t("Çarşıdaki yetim Ali'yi Attar Musa'nın yanına çırak verdirdin."), "olay", ["sehir"]); sc.after(_t("Ali'yi elinden tutup Musa'nın dükkânına götürüyorsun. Musa bir süre çocuğa bakıyor, sonra sana: \"Şehzadem söylüyorsa olur. Okuma yazma da öğretirim, terazi tutmayı da.\" Ali'nin gözleri doluyor. Kara Hasan'a giden muhafız döndüğünde Hasan'ın itiraz etmediğini söylüyor.")); } }
        : lock(_t("Musa'dan onu çırak almasını iste"), _t("Önce Attar Musa'yla tanış; sözünü dinletecek kadar.")),
      { text: _t("Ona iyi bak demekle yetin"), small: true, fn: () => sc.after(_t("Ali başını sallıyor ve kalabalığa karışıyor.")) },
    ]);
  }
  async function aliHaber() {
    sehirAn("ali2");
    const r = await sc.run({ title: _t("Ali'yi dinliyorsun"), minutes: 10, kind: "sosyal", mental: -1, physical: 0, traits: { gozlem: .15, siyasi: .05 } });
    setFlag("sehir_ali");
    sc.after(nextOf(ALI_HABER, "aliHaber"), r);
  }
  async function musa() {
    const r = await sc.run({ title: _t("Attar Musa'yla konuşuyorsun"), minutes: 15, kind: "sosyal", mental: -2, physical: 0, traits: { sosyal: .12, zeka: .05 } });
    setFlag("sehir_musa"); const w = W(); w.musa++;
    if (w.musa === 1) journal(_t("Kütahya çarşısında Attar Musa'yla tanıştın. Baharatın yolunu Hind'den Halep'e bilir."), "olay", ["sehir"]);
    sehirAn("musa" + (w.musaTalk || 0) % MUSA.length, "attar");
    sc.after(nextOf(MUSA, "musaTalk") + (w.musa === 3 ? _t("\n\nMusa elini göğsüne koyuyor: \"Bundan sonra size dostluk fiyatı, şehzadem.\"") : ""), r);
  }
  // Dükkâna gir: dükkâncı selam verir, mallar kısa açıklamalarıyla sıralanır.
  function dukkan(id) {
    const D = DUKKAN[id];
    if (!isBetween(480, 1080)) { sc.setText(_t("Bu dükkânın kepenkleri inik.")); return sc.menu(); }
    sehirAn("", id);
    const list = shopItems(id).map(it => {
      const p = priceOf(it.id), n = count(it.id), nb = needBlock(it), own = it.kind === "outfit" && n > 0;
      return { text: it.name + " · " + p + _t(" akçe") + (n && !own ? " (" + n + ")" : ""), disabled: akce() < p || !!nb || own,
        reason: own ? _t("Sende var.") : nb || it.info,
        fn: () => { pay(p); S.w.inv[it.id] = n + 1; S.w.counters.alisveris = (S.w.counters.alisveris || 0) + 1; hooks.sound && hooks.sound("coin");
          journal(_t`${D.name}: ${it.name} aldın (${p} akçe).`, "olay", ["alisveris", "sehir"]);
          sc.setText(_t("Heybene koydun: ") + it.name + "."); setTimeout(() => R_ok() && dukkan(id), 0); } };
    });
    sc.setText(D.hi + "\n\n" + _t("Kesende ") + akce() + _t(" akçe var.") + (W().musa >= 3 ? _t(" Musa'nın dostluk fiyatı: her şey beşte bir ucuz.") : ""));
    sc.title = D.name; const el = $("sc-title"); if (el) el.textContent = D.name;
    list.push({ text: _t("Çarşıya çık"), small: true, exit: true, fn: () => { setSpot("carsi"); sc.setText(intro()); sc.menu(); } });
    sc.setChoices(list);
  }
  const R_ok = () => !back && spot === "carsi";
  function alis() {
    sehirAn();
    sc.setText(_t("Hangi dükkâna gireceksin? Resimdeki dükkânlara dokunarak da girebilirsin."));
    sc.setChoices([...CARSI_SHOPS.map(x => ({ text: DUKKAN[x.id].name, reason: shopItems(x.id).map(i => i.name).slice(0, 3).join(", ") + "…", fn: () => dukkan(x.id) })),
      { text: _t("Geri"), small: true, exit: true, fn: () => { sc.setText(intro()); sc.menu(); } }]);
  }
  // Resimde dükkâna dokun: o dükkâna girilir.
  const art = $("art");
  const onArt = e => {
    if (R.scene !== sc) { art.removeEventListener("click", onArt, true); return; }
    if (spot !== "carsi" || sc.busy || back || warned || SEHIR.dukkan || !isBetween(480, 1080)) return;
    const r = art.getBoundingClientRect(), M = frame(r.width, r.height, { fy: 0.7 });
    const vx = (e.clientX - r.left - M.ox) / M.s, vy = (e.clientY - r.top - M.oy) / M.s;
    if (vy < 170 || vy > 600) return;
    const hit = CARSI_SHOPS.find(x => vx >= x.x && vx <= x.x + x.w);
    if (hit) { e.stopPropagation(); dukkan(hit.id); }
  };
  art.addEventListener("click", onArt, true);
  // ilk gelişte bir kez: çarşıda neler yapılır
  function firstIntro() {
    const w = W(); if (w.intro) return; w.intro = 1;
    modal(_t("Çarşıda ne yapabilirsin?"), "<p>" + [
      _t("Dükkânlara dokunarak gir: attar, kuruyemişçi, kumaşçı, çinici, yaycı, fırıncı."),
      _t("Baharatı mutfakta yemeğe katarsan bir süre işlerin daha verimli olur."),
      _t("Fıstık, pirinç, üzüm, buğday mutfakta yemeğe girer: iki kap çıkar."),
      _t("Kumaşçıda başka diyarların kumaşından kaftanlar var."),
      _t("Attar Musa'yla dost olursan her şey beşte bir ucuzlar. Saat akar; akşam ezanında saraya dönülür."),
    ].join("</p><p>") + "</p>", [{ text: _t("Anladım"), main: true }], "", true);
  }
  async function teftis() {
    const w = W(), cs = TEFTIS[(w.tef || 0) % TEFTIS.length]; sehirAn("teftise");
    const r = await sc.run({ title: _t("Muhtesiple çarşıyı dolaşıyorsun"), minutes: 30, kind: "sosyal", mental: 3, physical: 2, traits: { siyasi: .1, gozlem: .1 } });
    setFlag("sehir_teftis"); w.tefDay = dayIndex(); w.tef = (w.tef || 0) + 1;
    const no = (w.tef - 1) % TEFTIS.length, ilk = w.tef <= TEFTIS.length; sehirAn("teftis" + no);   // aynı olaya ikinci gelişte kendi cevabın yok
    sc.setText(withGains(cs.q, r));
    sc.setChoices(kendiSoz(ilk ? "teftis_" + no : "", sc, cs.a.map(a => {
      const nb = a.need && Object.entries(a.need).find(([k, v]) => T(k) < v);
      return { text: a.text, disabled: !!nb, reason: nb ? _t("Bunu görmek için gözlem gerek.") : "", fn: () => {
        for (const [k, v] of Object.entries(a.tr)) growTrait(k, v);
        if (a.it) addItibar(a.it, _t("Çarşı senden söz ediyor."));
        if (a.cruel) addCounter("sehir_sert");
        journal(_t("Kütahya çarşısında muhtesiple teftişe çıktın: ") + a.text.replace(/["“”]/g, ""), "olay", ["sehir"]);
        sc.after(a.res);
      } };
    }), { yap: o => {
      kendiEtki({ tr: o.tr }); addItibar(o.it, _t("Çarşı senden söz ediyor.")); if (o.akce) earn(o.akce, _t("Çoban gündeliği:"));
      journal(_t("Kütahya çarşısında muhtesiple teftişe çıktın: ") + o.t.replace(/["“”]| \(.*\)$/g, ""), "olay", ["sehir"]);
      kendiSonuc(sc, o.r);
    } }));
  }

  // ---------------------------------------------------------- Ulu Cami
  function camiChoices() {
    const m = mod(), w = W(), fri = weekdayIdx() === FRIDAY, out = [];
    if (fri && m >= 720 && m < 810 && !flag("sehir_cuma")) out.push({ text: _t("★ Cuma namazına katıl (45 dk)"), fn: cuma, main: true });
    out.push(flag("sehir_namaz") ? lock(_t("Namaz kıl"), _t("Bugün burada namazını kıldın."))
      : { text: _t("Namaz kıl (15 dk)"), fn: namaz });
    if (!fri) out.push(flag("sehir_vaaz") ? lock(_t("Vaazı dinle"), _t("Bugünün vaazını dinledin."))
      : m >= 840 && m < 960 ? { text: _t("Şeyh Hamdi'nin vaazını dinle (30 dk)"), fn: vaaz } : lock(_t("Şeyh Hamdi'nin vaazını dinle"), _t("Vaaz ikindi vakti, 14:00 ile 16:00 arası.")));
    out.push(flag("sehir_talebe") ? lock(_t("Medrese talebeleriyle konuş"), _t("Talebeler derse girdi."))
      : { text: _t("Medrese talebeleriyle konuş (20 dk)"), fn: talebe });
    if (w.hamdi >= 3 && !flag("sehir_hamdi")) out.push({ text: _t("★ Şeyh Hamdi'yle baş başa konuş (20 dk)"), fn: hamdi });
    out.push(w.sadaka === dayIndex() ? lock(_t("Yoksullara sadaka dağıt"), _t("Bugün dağıttın."))
      : { text: _t("Yoksullara sadaka dağıt (10 akçe)"), fn: sadaka, disabled: akce() < 10, reason: akce() < 10 ? _t("Kesende yeterince akçe yok.") : _t("Caminin kapısında bekleyenler var.") });
    return out;
  }
  async function namaz() {
    sehirAn("namaz");
    const r = await sc.run({ title: _t("Namaz kılıyorsun"), mode: "sade", minutes: 15, kind: "sakin", mental: -8, physical: 0, traits: { sabir: .1 } });
    setFlag("sehir_namaz");
    sc.after(_t("Kalabalığın arasında, kimse sana yer açmadan saf tutuyorsun. Bir an yalnızca bir cemaat üyesisin; bu sana tuhaf bir huzur veriyor."), r);
  }
  async function vaaz() {
    const no = "vaaz" + (W().vaaz || 0) % VAAZ.length; sehirAn(no);
    const r = await sc.run({ title: _t("Vaazı dinliyorsun"), mode: "sade", minutes: 30, kind: "zihinsel", mental: 2, physical: 0, traits: { sabir: .2, zeka: .1, siyasi: .05 } });
    setFlag("sehir_vaaz"); const w = W(); w.hamdi++;
    if (w.hamdi === 1) journal(_t("Ulu Cami'de Vaiz Şeyh Hamdi Efendi'yi dinledin. Sözünü sakınmayan biri."), "olay", ["sehir"]);
    if (w.hamdi === 3) sehirAn(no + "s");   // kürsüden inip başını eğer
    sc.after(nextOf(VAAZ, "vaaz") + (w.hamdi === 3 ? _t("\n\nVaazdan sonra Şeyh Hamdi kürsüden inip sana doğru başını eğiyor. Bir dahaki sefere seninle konuşmak istiyor gibi.") : ""), r);
  }
  async function cuma() {
    sehirAn("cuma0");
    const r = await sc.run({ title: _t("Cuma namazı"), mode: "sade", minutes: 45, kind: "sakin", mental: -6, physical: 1, traits: { sabir: .15, sosyal: .15 } });
    setFlag("sehir_cuma"); setFlag("sehir_namaz"); addCounter("sehir_cuma"); W().hamdi++;
    const first = counter("sehir_cuma") === 1;
    addItibar(first ? 2 : 1, _t("Cemaat seni gördü."));
    if (first) journal(_t("Kütahya Ulu Camii'nde halkla birlikte cuma namazı kıldın."), "olay", ["sehir"]);
    sehirAn("cuma" + (W().cuma || 0) % CUMA.length); sc.after(nextOf(CUMA, "cuma"), r);
  }
  async function talebe() {
    const r = await sc.run({ title: _t("Talebelerle konuşuyorsun"), minutes: 20, kind: "sosyal", mental: 2, physical: 0, traits: { zeka: .2, sosyal: .1 } });
    setFlag("sehir_talebe"); sehirAn("talebe" + (W().talebe || 0) % TALEBE.length);
    sc.after(nextOf(TALEBE, "talebe"), r);
  }
  async function hamdi() {
    const r = await sc.run({ title: _t("Şeyh Hamdi'yle konuşuyorsun"), minutes: 20, kind: "sosyal", mental: -3, physical: 0, traits: { sabir: .25, siyasi: .15 } });
    setFlag("sehir_hamdi"); const w = W(); w.hamdiTalk = (w.hamdiTalk || 0) + 1;
    if (w.hamdiTalk === 1) { addItibar(1); journal(_t("Vaiz Şeyh Hamdi Efendi seninle baş başa konuştu: \"Kimi dinleyeceğini şimdiden seç.\""), "olay", ["sehir"]); }
    sehirAn("hamdi" + (w.hamdiSoz || 0) % HAMDI.length); sc.after(nextOf(HAMDI, "hamdiSoz"), r);
  }
  async function sadaka() {
    if (!pay(10)) return; sehirAn("sadaka");
    const r = await sc.run({ title: _t("Sadaka dağıtıyorsun"), minutes: 10, kind: "sosyal", mental: -3, physical: 0, traits: { sosyal: .1 } });
    const w = W(), wk = Math.floor(dayIndex() / 7), firstWk = w.sadakaWk !== wk;
    w.sadaka = dayIndex(); w.sadakaWk = wk;
    if (firstWk) addItibar(1, _t("Yoksullar adını dua ile anıyor."));
    sc.after(_t("Kapıdaki yoksullara, dul kadınlara, bir köşede oturan kör bir dilenciye akçe dağıtıyorsun. Kör adam elini havada tutup dua ediyor; senin kim olduğunu bilmiyor bile."), r);
  }

  // ---------------------------------------------------------- kervansaray
  function hanChoices() {
    const w = W(), out = [];
    out.push(flag("sehir_haber") ? lock(_t("Kervancılardan haber dinle"), _t("Bugün yeterince haber dinledin."))
      : { text: _t("Kervancılarla otur, haber dinle (30 dk)"), fn: haber, main: true });
    out.push(flag("sehir_fikra") ? lock(_t("Gezgin dervişin hikâyesini dinle"), _t("Derviş uyukluyor."))
      : { text: _t("Gezgin dervişin hikâyesini dinle (20 dk)"), fn: fikra });
    out.push(flag("sehir_yuk") ? lock(_t("Develerin yükünü indirmeye yardım et"), _t("Yükler indi."))
      : { text: _t("Develerin yükünü indirmeye yardım et (20 dk)"), fn: yuk, reason: w.yuk ? "" : _t("Bir şehzade için alışılmış iş değil.") });
    return out;
  }
  async function haber() {
    const r = await sc.run({ title: _t("Kervancıları dinliyorsun"), minutes: 30, kind: "sosyal", mental: -2, physical: 0, traits: { siyasi: .15, gozlem: .12 } });
    setFlag("sehir_haber"); const w = W(); w.yakub++; sehirAn("haber" + (w.haber || 0) % HABER.length);
    if (w.yakub === 1) journal(_t("Kervansarayda Kervanbaşı Yakub'la tanıştın. Halep'ten Bursa'ya her yolu bilir."), "olay", ["sehir"]);
    sc.after(nextOf(HABER, "haber"), r);
  }
  async function fikra() {
    sehirAn("fikra" + (W().fikra || 0) % FIKRA.length);
    const r = await sc.run({ title: _t("Dervişi dinliyorsun"), minutes: 20, kind: "sakin", mode: "sade", mental: -6, physical: 0, traits: { zeka: .08, sabir: .08, sosyal: .05 } });
    setFlag("sehir_fikra");
    sc.after(nextOf(FIKRA, "fikra") + _t("\n\nKervancılar kahkahayı basıyor; derviş gülmüyor, yalnızca gözleri gülüyor."), r);
  }
  async function yuk() {
    sehirAn("yuk" + (W().yukT || 0) % YUK.length);
    const r = await sc.run({ title: _t("Yük indiriyorsun"), minutes: 20, kind: "bedensel", mode: "sade", mental: -2, physical: 8, traits: { kuvvet: .2, dayaniklilik: .15 } });
    setFlag("sehir_yuk"); const w = W(); w.yuk = (w.yuk || 0) + 1;
    if (w.yuk === 1) { addItibar(1, _t("Deveciler senden söz ediyor.")); journal(_t("Kervansarayda devecilerle birlikte yük indirdin. Kervanbaşı Yakub bunu unutmayacağını söyledi."), "olay", ["sehir"]); }
    sc.after(nextOf(YUK, "yukT"), r);
  }
  return sc;
};
