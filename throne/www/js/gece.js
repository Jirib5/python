// Parti G: hamamda sohbet ve soğuk su, selamlıkta babanın huzuru ve gece meclisi,
// odada gece işleri (yıldız seyri, günce, bekçiyi dinlemek).
// Hepsi sceneExtras ile mekân menülerine eklenir; places.js'ye dokunmaz.
import { _t } from "./i18n.js";
import { S, hooks, mod, dayIndex, isBetween, journal, flag, setFlag, counter, addCounter } from "./state.js";
import { changeRel, fatherAway, growTrait } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { pick, dateFor } from "./util.js";
import { earn } from "./shop.js";
import { weatherOf } from "./calendar.js";

const ch = () => S.w.chapter;
const T = id => S.p.traits[id] || 0;
const lock = (text, reason) => ({ text, disabled: true, reason });

// ============================================================ hamam
const GOSSIP = [
  _t("Soğuklukta iki çinici ustası peştemallerine sarınmış, fırın sırasını tartışıyor: \"Bu ay lonca yine Bursa'ya iki yüz tabak yollayacak; çamur yetişmez.\""),
  _t("Yaşlı bir hacı efendi, Şam yolundaki kervansarayları sayıyor; her birinin suyunu, ekmeğini ayrı ayrı anlatıyor. Kimse sözünü kesmeye cesaret edemiyor."),
  _t("Bir esnaf yanındakine fısıldıyor: \"Kadı efendi dün bir ekmekçiyi eksik tartıdan dükkânının önünde teşhir ettirdi. Bütün çarşı gördü.\""),
  _t("Kapıdaki natır kadın bugün mahallede bir düğün olduğunu söylüyor; gelin hamamı öğleden sonraymış. Tellak homurdanıyor: \"Yine şarkı türkü, yine su biter.\""),
  _t("Kervancı kılıklı bir adam Bursa'dan geldiğini anlatıyor: ipek fiyatı düşmüş, yollarda eşkıya yokmuş. \"Allah sancakbeyimizden razı olsun,\" diyor."),
  _t("İki sipahi, tımarlarındaki köylerin ürününü kıyaslıyor. Biri \"Bu yıl arpa iyi,\" diyor, öteki \"Bizimkini dolu vurdu\" diye iç çekiyor."),
];
const GOSSIP3 = [
  _t("Soğuklukta herkes yeni padişahı konuşuyor. Bir esnaf: \"Cülus bahşişi dağıtılınca yeniçeri sakinleşir,\" diyor. \"Sakinleşmezse bizim dükkânlar yanar.\""),
  _t("Bir kâtip, İstanbul'a giden sandıkları sayıyor: \"Kütahya'dan saraya kırk deve yük gidecekmiş. Bizim hamamın tellakları bile gitmek istiyor.\""),
];
sceneExtras.push((sc, place) => {
  if (place !== "hamam") return null;
  const out = [];
  out.push(flag("hamam_soz") ? lock(_t("Soğuklukta sohbete kulak ver"), _t("Bugün yeterince dedikodu dinledin."))
    : { text: _t("Soğuklukta sohbete kulak ver (20 dk)"), fn: async () => {
      const r = await sc.run({ title: _t("Sohbete kulak veriyorsun"), minutes: 20, kind: "sosyal", mental: -2, physical: -3, traits: { gozlem: .2, sosyal: .15, siyasi: .05 } });
      setFlag("hamam_soz"); addCounter("hamam_soz");
      const t = pick(ch() >= 3 ? GOSSIP.concat(GOSSIP3, GOSSIP3) : GOSSIP);
      if (counter("hamam_soz") === 1) journal(_t("Hamamın soğukluğunda halkın ne konuştuğunu dinledin. Saraya gelmeyen haberler orada dolaşıyor."), "gozlem", ["hamam"]);
      sc.after(t + _t("\n\nKimse seni tanımıyor gibi davranıyor; peştemal herkesi eşitliyor."), r);
    } });
  out.push(flag("hamam_soguk") ? lock(_t("Soğuk suyla yıkan"), _t("Bir kez yeter; ikincisi hasta eder."))
    : { text: _t("Soğuk suyla yıkan (5 dk)"), fn: async () => {
      const r = await sc.run({ title: _t("Soğuk su"), minutes: 5, kind: "bedensel", mental: -4, physical: 1, traits: { cesaret: .15, dayaniklilik: .15 } });
      setFlag("hamam_soguk"); addCounter("hamam_soguk");
      const mo = dateFor(dayIndex()).mo, cold = mo === 12 || mo <= 2;
      sc.after(cold
        ? _t("Tası başından aşağı boşaltıyorsun. Kış suyu nefesini kesiyor; dişlerin birbirine vuruyor. Tellak gülüyor: \"Ferhad Ağa'nın askerleri böyle yıkanır, şehzadem.\"")
        : _t("Kurnanın soğuk musluğundan doldurduğun tası başından aşağı boşaltıyorsun. Bir an her şey susuyor; sonra kanın ısınıyor, gözlerin açılıyor."), r);
    } });
  return out;
});

// ============================================================ selamlık: babanın huzuru (akşamüstü, dairesinde)
// Baban yalnızca ilk günlerde burada. Gidişini hiçbir konuşma ima etmez.
const TALKS = [
  { q: _t("Baban kâğıtlarını bir yana itiyor, sana yer gösteriyor: \"Gel, otur. Hocan ne okutuyor bu aralar? Doğru söyle; Sinan Efendi bana başka anlatıyor.\""),
    a: [
      { text: _t("\"Arapça zor geliyor, baba. Ama bırakmıyorum.\""), rel: [["guven", 3], ["sevgi", 1]], tr: { sabir: .2 },
        res: _t("Baban başını sallıyor: \"Zor olduğunu söyleyen öğrenir. Kolay diyen yerinde sayar.\" Divitinden bir kalem çıkarıp sana veriyor. \"Bununla yaz.\"") },
      { text: _t("\"Hepsini biliyorum zaten.\""), rel: [["saygi", -2]], tr: { cesaret: .1 },
        res: _t("Baban kaşını kaldırıyor: \"Öyle mi? Söyle bakalım, Kâbusnâme'yi kim yazdı?\" Cevabı ararken gülümsüyor. \"Bilmek iyidir; bildiğini sanmak tehlikeli.\"") },
      { text: _t("\"Sen benim yaşımdayken ne okurdun, baba?\""), rel: [["sevgi", 3]], tr: { sosyal: .15 },
        res: _t("Babanın yüzü yumuşuyor. \"Ben mi? Ben şiir okurdum, gizli gizli. Hocam yakalardı, kulağımı çekerdi.\" Bir süre Manisa'daki çocukluğunu anlatıyor; sesi hiç bu kadar sakin olmamıştı.") },
    ] },
  { q: _t("Baban Manisa'dan gelen bir mektubu katlıyor. \"Ağabeyin Murad yazmış. Sancağında işler yolundaymış.\" Sana bakıyor: \"Sen ona ne yazardın?\""),
    a: [
      { text: _t("\"Selamımı, hürmetimi yazardım.\""), rel: [["guven", 2], ["sadakat", 2]], tr: { siyasi: .1 },
        res: _t("Baban onaylıyor: \"Kardeşler birbirine hürmet ederse devlet yıkılmaz. Bunu unutma.\"") },
      { text: _t("\"Bana da bir sancak gerek, derdim.\""), rel: [["saygi", 2], ["korku", 1]], tr: { cesaret: .2, siyasi: .1 },
        res: _t("Baban bir an susuyor, sonra kısa bir kahkaha atıyor: \"Aslan! Sırası gelince olur. Önce kendi atını idare et, sonra sancağı.\"") },
      { text: _t("\"Bilmiyorum, onu pek tanımıyorum.\""), rel: [["guven", 1], ["sevgi", 1]], tr: { gozlem: .1 },
        res: _t("Baban iç çekiyor: \"Haklısın. Siz ayrı büyüdünüz. Bir gün onu tanıyacaksın; o gün dikkatli konuş.\"") },
    ] },
  { q: _t("Baban önündeki dilekçeyi okuyor: \"Bir köylü, sipahisinin fazla öşür aldığını yazmış. Sipahi de köylünün ürününü sakladığını söylüyor. Sen olsan ne yapardın?\""),
    a: [
      { text: _t("\"Kadıya defterleri getirtirdim.\""), rel: [["saygi", 3]], tr: { siyasi: .25, zeka: .1 },
        res: _t("Baban memnun: \"Doğru. Defter yalan söylemez; söylerse kâtibi söyler.\" Dilekçenin altına bir şey yazıp mühürlüyor.") },
      { text: _t("\"Köylünün tarafını tutardım; o zayıf.\""), rel: [["sevgi", 2]], tr: { sosyal: .2 },
        res: _t("Baban başını sallıyor: \"Merhametli olmak iyidir. Ama haklıyı zayıflığından değil, delilinden bil. Yoksa yarın her köylü yalan yazar.\"") },
      { text: _t("\"İkisini de dinler, sonra karar verirdim.\""), rel: [["guven", 2], ["saygi", 1]], tr: { sabir: .2, siyasi: .1 },
        res: _t("Baban bir süre sana bakıyor: \"Deden de böyle yapardı. Acele eden hüküm, çabuk bozulur.\"") },
    ] },
  { q: _t("Baban pencerenin önünde duruyor; kale tepesinde güneş batıyor. \"Bir şey sorayım: insanlar sana neden itaat eder, oğlum?\""),
    a: [
      { text: _t("\"Korktukları için.\""), rel: [["korku", 1], ["saygi", 1]], tr: { cesaret: .1, siyasi: .1 },
        res: _t("\"Korku bir gün biter,\" diyor baban. \"Korkan adam fırsat kollar. Korkuyu tuz gibi kullan: azı lezzet verir, çoğu zehirler.\"") },
      { text: _t("\"Adaletli olduğum için.\""), rel: [["saygi", 3]], tr: { siyasi: .2 },
        res: _t("Baban gülümsüyor: \"Güzel cevap. Ama adaleti göstermek de lazım; göstermezsen kimse bilmez.\"") },
      { text: _t("\"Padişahın torunu olduğum için.\""), rel: [["sevgi", 1]], tr: { gozlem: .1 },
        res: _t("Baban başını iki yana sallıyor: \"Bu kapıyı açar, içeride tutmaz. Soy bir kez işe yarar; sonrası senin elinde.\"") },
    ] },
];
function fatherTalk(sc) {
  const i = counter("baba_huzur") % TALKS.length, tk = TALKS[i];
  sc.setText(tk.q);
  sc.setChoices(tk.a.map(a => ({ text: a.text, fn: async () => {
    const r = await sc.run({ title: _t("Babanla konuşuyorsun"), minutes: 20, kind: "sosyal", mental: 2, physical: 0, traits: a.tr, who: "baba" });
    setFlag("baba_huzur"); addCounter("baba_huzur");
    a.rel.forEach(([d, n]) => changeRel("baba", d, n));
    if (counter("baba_huzur") === 1) journal(_t("Akşamüstü babanın dairesinde oturup konuştunuz. Seni bir çocuk gibi değil, bir bey gibi dinledi."), "aile", ["baba"]);
    if (counter("baba_huzur") === 3) { earn(20, _t("Babanın verdiği kese:")); journal(_t("Baban üçüncü sohbetinizin sonunda eline bir kese tutuşturdu: \"Harca ama say.\""), "aile", ["baba"]); }
    sc.after(a.res + (counter("baba_huzur") === 3 ? _t("\n\nKalkarken eline bir kese tutuşturuyor: \"Harca ama say.\"") : ""), r);
  } })));
}
(hooks.dailyMore = hooks.dailyMore || []).push(
  () => !fatherAway() && !flag("baba_huzur") && mod() < 1140 ? { id: "babahuzur", title: _t("Akşamüstü babanın huzuruna çık"), place: "baba", from: 1050, to: 1140 } : null);
// Gece meclisi: şairler ve sazendeler. Baban şiire düşkün.
const MECLIS = [
  _t("Meclisin kapısı aralık. İçeride bir neyzen üflüyor; baban gözlerini kapamış dinliyor. Sonra bir şair gazel okuyor, herkes bir mısraı tekrarlıyor."),
  _t("Baban bir beyit okuyor, musahipleri nazire yapmaya çalışıyor. Biri vezni kaçırınca baban gülüyor: \"Kalemini sudan değil mürekkepten doldur!\""),
  _t("Bir meddah İstanbul'dan duyduğu bir hikâyeyi anlatıyor; elindeki mendili bir gelin, sopasını bir paşa yapıyor. Kahkahalar avluya kadar taşıyor."),
];
sceneExtras.push((sc, place) => {
  if (place !== "baba") return null;
  const out = [];
  if (!fatherAway() && isBetween(1050, 1140)) {
    out.push(flag("baba_huzur") ? lock(_t("Babanın huzuruna çık"), _t("Bugün babanla konuştun. \"Yarın yine gel, aslanım.\""))
      : { text: _t("★ Babanın huzuruna çık"), main: true, reason: _t("Akşamüstü dairesinde; seni kabul eder."), fn: () => fatherTalk(sc) });
  }
  if (!fatherAway() && isBetween(1230, 1260)) {
    out.push(flag("meclis") ? lock(_t("Babanın meclisini dinle"), _t("Bu gece yeterince dinledin."))
      : { text: _t("Babanın gece meclisini dinle (20 dk)"), fn: async () => {
        const r = await sc.run({ title: _t("Meclisi dinliyorsun"), minutes: 20, kind: "sakin", mental: -4, physical: 0, traits: { sosyal: .2, zeka: .1 } });
        setFlag("meclis"); addCounter("meclis");
        sc.after(MECLIS[(counter("meclis") - 1) % MECLIS.length], r);
      } });
  }
  if (fatherAway() && ch() === 2 && isBetween(600, 1260)) {
    out.push(flag("minder") ? lock(_t("Babanın minderinin başında dur"), _t("Bugün durdun.")) : { text: _t("Babanın boş minderinin başında dur (5 dk)"), fn: async () => {
      const r = await sc.run({ title: _t("Minderin başındasın"), minutes: 5, kind: "sakin", mental: -1, physical: 0, traits: { sabir: .1 } });
      setFlag("minder");
      sc.after(pick([
        _t("Minderde babanın yastığı hâlâ çökük duruyor. Yanında yarım kalmış bir mektup; mürekkebi kurumuş. Dokunmuyorsun."),
        _t("Babanın kavuğu askıda. Kâtip Mehmed Efendi bakışını görüyor, başını eğiyor: \"Döner, şehzadem. Elbet döner.\""),
        _t("Minderin önündeki halıda babanın çizmelerinin izi kalmış. Selamlık, sahibi olmayınca çok büyük görünüyor."),
      ]), r);
    } });
  }
  return out;
});

// ============================================================ odada gece
const night = () => { const m = mod(); return m >= 1200 || m < 300; };
const STARS = mo => mo === 12 || mo <= 2
  ? _t("Kış göğü buz gibi berrak. Avcı'nın kemerindeki üç yıldızı buluyorsun; Ülker tepede, küçük bir avuç inci gibi. Nefesin camı buğuluyor.")
  : mo <= 5
    ? _t("Bahar gecesi. Yedi Kardeş başının üstünde dönüyor; kepçenin ucundan çizgiyi uzatınca Demirkazık'ı buluyorsun. Kervancılar yolu ona bakarak bulurmuş.")
    : mo <= 8
      ? _t("Yaz gecesi sıcak. Hacılar Yolu gökyüzünü bir uçtan bir uca bölüyor; saymaya kalksan sabah olur. Bir yıldız kayıyor, dilek tutuyorsun.")
      : _t("Güz gecesi. Ülker doğudan yükseliyor; köylüler onu görünce ekim zamanı geldi derler. Batıda Çoban Yıldızı parlıyor.");
const BEKCI = [
  _t("Uzaktan bekçinin sopası taşlara vuruyor: \"Yangın yok, uyuyun! Hey Allah'ım, sen bekle!\" Ses sokak sokak uzaklaşıyor."),
  _t("Kalenin burçlarında nöbetçiler birbirine sesleniyor. Bir köpek havlıyor, sonra yine sessizlik. Kütahya uyuyor."),
  _t("Gece bekçisi saray kapısının önünden geçerken feneri pencerene doğru kaldırıyor; ışığı görünce başını eğip yürüyor."),
];
sceneExtras.push((sc, place) => {
  if (place !== "oda" || !night() || S.p.state !== "uyanik") return null;
  const out = [];
  const w = weatherOf();
  const cloudy = w.id === "yagmur" || w.id === "kar";
  out.push(flag("yildiz") ? lock(_t("Yıldızlara bak"), _t("Bu gece yeterince baktın."))
    : cloudy ? lock(_t("Yıldızlara bak"), w.id === "kar" ? _t("Kar yağıyor; gök kapalı.") : _t("Yağmur yağıyor; gök kapalı."))
      : { text: _t("Pencereden yıldızlara bak (20 dk)"), fn: async () => {
        const r = await sc.run({ title: _t("Yıldızları seyrediyorsun"), minutes: 20, kind: "sakin", mental: -3, physical: 0, traits: { gozlem: .15, zeka: .1 } });
        setFlag("yildiz"); addCounter("yildiz");
        if (counter("yildiz") === 1) journal(_t("Gece pencereden yıldızları seyrettin; Demirkazık'ı bulmayı öğrendin."), "gozlem", ["gece"]);
        sc.after(STARS(dateFor(dayIndex()).mo), r);
      } });
  out.push(flag("gunce") ? lock(_t("Günceni yaz"), _t("Bugünü yazdın."))
    : { text: _t("Kandilin ışığında günceni yaz (15 dk)"), fn: async () => {
      const r = await sc.run({ title: _t("Günceni yazıyorsun"), minutes: 15, kind: "zihinsel", mental: -2, physical: 0, traits: { sabir: .15, zeka: .1 } });
      setFlag("gunce"); addCounter("gunce");
      const n = S.j.filter(e => e.day === dayIndex()).length;
      const t = n >= 6 ? _t("Bugün o kadar çok şey oldu ki kâğıt yetmiyor. Kenarlara da yazıyorsun; kalemin ucunu iki kez açıyorsun.")
        : n >= 2 ? _t("Bugünü birkaç satıra sığdırıyorsun. Okuyunca fark ediyorsun: yazınca, yaşadıkların yerine oturuyor.")
          : _t("Sakin bir gündü. Yine de bir satır yazıyorsun; hocan \"Boş geçen gün de yazılır\" der.");
      if (counter("gunce") === 7) { growTrait("sabir", .5); journal(_t("Yedi gecedir günceni yazıyorsun. Alışkanlık oldu."), "gozlem", ["gece"]); }
      sc.after(t, r);
    } });
  if (!flag("bekci") && (mod() >= 1320 || mod() < 300)) out.push({ text: _t("Gece seslerini dinle (5 dk)"), small: true, fn: async () => {
    const r = await sc.run({ title: _t("Dinliyorsun"), minutes: 5, kind: "sakin", mental: -1, physical: 0, traits: { gozlem: .05 } });
    setFlag("bekci");
    sc.after(pick(BEKCI), r);
  } });
  return out;
});
