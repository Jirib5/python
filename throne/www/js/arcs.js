// Karakter hikâyeleri: günlere yayılan, seçimli küçük hikâyeler.
// Ferhad Ağa'nın Zigetvar'daki dostu, hocanın soruları, saraydaki kulak, Çırak Ali'nin borcu.
// Her aşama belli bir yerde, belli bir saatte ve öncekinden en az bir gün sonra açılır:
// iki günde her şeyi görmek mümkün değil. Seçimler Cihan'daki saltanat kavgasına kadar uzanır.
import { _t } from "./i18n.js";
import { S, hooks, dayIndex, isBetween, journal, counter, addCounter } from "./state.js";
import { changeRel, growTrait } from "./sim.js";
import { sceneExtras, brave, withGains } from "./scenes.js";
import { learn, knows } from "./facts.js";
import { pay, akce } from "./shop.js";
import { addItibar } from "./horse.js";

const A = () => (S.w.arcs = S.w.arcs || {});
export const arc = id => A()[id] || (A()[id] = { st: 0, day: -9 });
const set = (id, st, extra) => Object.assign(arc(id), { st, day: dayIndex() }, extra || {});
const gap = (id, n = 1) => dayIndex() - arc(id).day >= n;
const T = id => S.p.traits[id] || 0;
const rel = (id, d) => ((S.w.rels[id] || {})[d] || 0);
const ch = () => S.w.chapter;
const c = () => S.w.counters;
const lack = (n, what) => akce() < n ? n + _t(" akçen yok.") : what || "";

// ============================================================ Ferhad Ağa: Zigetvar'daki dost
sceneExtras.push((sc, place, here) => {
  if (place !== "talim" || !here("ferhad", "talim")) return null;
  const a = arc("ferhad");
  if (a.st === 0 && dayIndex() >= 1) return { text: _t("Ferhad Ağa'ya dalgınlığının sebebini sor (15 dk)"), fn: () => ferhad1(sc) };
  if (a.st === 1 && dayIndex() >= 3 && gap("ferhad", 2)) return { text: _t("Ferhad Ağa meydanın kenarında tek başına oturuyor"), fn: () => ferhad2(sc), main: true };
  if (a.st === 2 && gap("ferhad")) return { text: _t("Ferhad Ağa seninle konuşmak istiyor (10 dk)"), fn: () => ferhad3(sc), main: true };
  if (a.st === 3 && ch() >= 3 && gap("ferhad")) return { text: _t("Ferhad Ağa'nın sözü (15 dk)"), fn: () => ferhad4(sc), main: true };
  return null;
});

async function ferhad1(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'yla konuşuyorsun"), minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .3, gozlem: .2 } });
  set("ferhad", 1);
  journal(_t("Ferhad Ağa'nın Zigetvar'da savaşan bir dostu varmış: Deli Hüsrev. Bıçağını sefere giderken ona vermiş."), "olay", ["ferhad"]);
  sc.setText(withGains(_t("Ferhad Ağa bugün sipahilere bağırmıyor. Gözü hep batıda, yolda.\n\n\"Zigetvar'da bir dostum var, şehzadem. Hüsrev. Deli Hüsrev derler. Benimle aynı köyden, aynı devşirme kafilesinden; on iki yaşındaydık, birlikte yürüdük İstanbul'a.\" Kuşağına dokunuyor: boş bir kın. \"Bıçağımı ona verdim, sefere giderken. 'Getir bana geri,' dedim.\""), r));
  sc.setChoices([
    { text: _t("\"Dostun için dua ederim, Ağa.\""), fn: () => { changeRel("ferhad", "sevgi", 3); sc.after(_t("Ferhad Ağa başını eğiyor. \"Amin, şehzadem.\" Bir süre ikiniz de susuyorsunuz. Sonra yayı alıp sana uzatıyor: \"Hadi. Ok bekler.\"")); } },
    { text: _t("\"Zigetvar nasıl bir kale?\""), fn: () => { growTrait("siyasi", .3); growTrait("gozlem", .2); changeRel("ferhad", "saygi", 1); sc.after(_t("Ferhad Ağa bir çöple toprağa çiziyor: bataklığın ortasında bir kale, iki ayrı şehir, aralarında köprüler. \"Dört bir yanı su. Asker bataklıkta batar, top yaklaşamaz. Sabır kalesi, şehzadem.\" Çöpü kırıyor. \"Hüsrev'in sabrı hiç yoktu.\"")); } },
  ]);
}

async function ferhad2(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'nın yanına gidiyorsun"), minutes: 10, kind: "sosyal", mental: 2, physical: 0, traits: { gozlem: .2 } });
  sc.setText(withGains(_t("Ferhad Ağa'nın elinde buruşmuş bir kâğıt var; ordudan dönen bir sipahi getirmiş. \"Zigetvar düşmüş, şehzadem. Son hücumda…\" Sesi kırılıyor. \"Hüsrev surun dibinde kalmış. Bıçağım da onunla.\"\n\nSipahiler uzaktan bakıyor; kimse yaklaşmaya cesaret edemiyor."), r));
  sc.setChoices([
    { text: _t("Yanına otur, sessizce dinle (30 dk)"), fn: async () => {
      const r2 = await sc.run({ title: _t("Ferhad Ağa'yı dinliyorsun"), minutes: 30, kind: "sosyal", mental: 3, physical: 0, traits: { sosyal: .6, sabir: .4 } });
      set("ferhad", 2, { yol: "dinle" });
      changeRel("ferhad", "sevgi", 5); changeRel("ferhad", "guven", 5);
      const f = learn("ferhad_bosna");
      journal(_t("Ferhad Ağa'nın dostu Hüsrev Zigetvar'da son hücumda şehit düşmüş. Yanına oturup onu dinledin."), "olay", ["ferhad"]);
      sc.after(_t("Yanına oturuyorsun. Uzun süre hiçbir şey söylemiyor. Sonra anlatmaya başlıyor: Bosna'daki köyünü, Drina'nın buz gibi suyunu, devşirme kafilesine katıldıkları sabahı. \"Annesi arkamızdan koştu. Hüsrev dönüp bakmadı; ben baktım. Ömrüm boyunca o bakışı taşıdım.\"") + (f ? _t("\n\nÖğrendin: Ferhad Ağa Bosnalıdır; devşirme gelmiş, köyünü hiç unutmaz.") : ""), r2);
    } },
    brave(_t("\"Kalk Ağa, içini kılıçla dök!\" (30 dk)"), async () => {
      const r2 = await sc.run({ title: _t("Ferhad Ağa'yla kılıç kılıca"), minutes: 30, kind: "bedensel", mental: 2, physical: 12, traits: { kuvvet: .5, cesaret: .6, dayaniklilik: .3 } });
      set("ferhad", 2, { yol: "kilic" });
      changeRel("ferhad", "saygi", 6); changeRel("ferhad", "sevgi", 2);
      journal(_t("Ferhad Ağa'nın dostu Zigetvar'da şehit düşmüş. Onu kılıç talimine kaldırdın; acısını kılıçla döktü."), "olay", ["ferhad"]);
      sc.after(_t("Ferhad Ağa sana uzun uzun bakıyor, sonra kalkıyor. Her darbesi bir öncekinden ağır; kolların titriyor ama geri adım atmıyorsun. Sonunda kılıcını toprağa saplıyor, nefes nefese gülüyor; gözleri yaşlı.\n\n\"Hüsrev de böyle dövüşürdü. Delice.\" Omzuna vuruyor. \"Sağ ol, şehzadem.\""), r2);
    }, 14),
    { text: _t("Onu yalnız bırak"), small: true, fn: () => {
      set("ferhad", 2, { yol: "yalniz" });
      changeRel("ferhad", "saygi", 1);
      sc.after(_t("Bazı acılar yalnız taşınır. Sipahileri de alıp meydanın öbür ucuna çekiliyorsun. Ferhad Ağa akşama kadar yerinden kalkmıyor."));
    } },
  ]);
}

async function ferhad3(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'yı dinliyorsun"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2 } });
  sc.setText(withGains(_t("Ferhad Ağa sesini alçaltıyor: \"Hüsrev'in anası hâlâ yaşıyor, Bosna'da, köyde. Ona haber gitmeli; ama yabancı bir kâtibin kuru sözleriyle değil.\" Utanarak gülüyor. \"Ben kılıç tutarım, şehzadem, kalem tutamam. Harflerim karga ayağı.\""), r));
  sc.setChoices([
    { text: _t("Mektubu sen yaz (30 dk)"), fn: async () => {
      sc.setText(_t("Kalemi mürekkebe batırıyorsun. Ferhad Ağa yanında, kelime kelime anlatıyor…"));
      const r2 = await sc.run({ title: _t("Hüsrev'in anasına mektup yazıyorsun"), minutes: 30, kind: "zihinsel", mental: 4, physical: 0, traits: { sosyal: .6, zeka: .2, sabir: .3 }, anim: "mektup", real: 10.5, extra: { fast: false } });
      set("ferhad", 3, { mektup: "kendin" });
      changeRel("ferhad", "sadakat", 15); changeRel("ferhad", "sevgi", 5);
      addCounter("ferhad_mektup");
      journal(_t("Ferhad Ağa için, Zigetvar'da şehit düşen dostu Hüsrev'in Bosna'daki anasına mektup yazdın."), "olay", ["ferhad", "mektup"]);
      sc.after(_t("Mektubu bitirip mühürlüyorsun: Hüsrev'in son hücumda sancağın önünde düştüğünü, arkadaşlarının onu çok sevdiğini, Ferhad'ın ona her cuma dua edeceğini yazdın. Ferhad Ağa mektubu göğsüne bastırıyor.\n\n\"Bunu unutmayacağım, şehzadem. Ömrüm boyunca.\""), r2);
    } },
    { text: _t("Saray kâtibine yazdır (8 akçe)"), disabled: akce() < 8, reason: lack(8), fn: () => {
      if (!pay(8)) return sc.menu();
      set("ferhad", 3, { mektup: "katip" });
      changeRel("ferhad", "sadakat", 6); changeRel("ferhad", "sevgi", 2);
      journal(_t("Ferhad Ağa'nın dostunun anasına saray kâtibine mektup yazdırdın."), "olay", ["ferhad"]);
      sc.after(_t("Kâtip mektubu düzgün bir hatla yazıyor. Ferhad Ağa teşekkür ediyor, akçeyi senin ödemene mahcup oluyor. \"Sağ olun, şehzadem.\" Ama mektuba uzun uzun bakıyor; satırlarda Hüsrev'den pek bir şey yok gibi."));
    } },
    { text: _t("\"Bu benim işim değil, Ağa.\""), small: true, fn: () => {
      set("ferhad", 3, { mektup: "yok" });
      changeRel("ferhad", "sadakat", -6); changeRel("ferhad", "sevgi", -3);
      sc.after(_t("Ferhad Ağa başını sallıyor. \"Haklısınız, şehzadem. Haddimi aştım.\" Sesi soğuk değil, ama aranızda bir kapı kapanıyor."));
    } },
  ]);
}

async function ferhad4(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'yı dinliyorsun"), minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2, siyasi: .2 } });
  const sad = rel("ferhad", "sadakat");
  if (sad < 60) {
    set("ferhad", 4, { yemin: 0 });
    sc.after(_t("Ferhad Ağa İstanbul'a taşınacağınızı duymuş. \"Kışla burada kalıyor, şehzadem. Yolunuz açık olsun.\" Elini göğsüne koyup eğiliyor. Kibar ve saygılı; ama bir dostun vedası değil, bir ağanın vedası."), r);
    return;
  }
  sc.setText(withGains(_t("Ferhad Ağa seni meydanın ortasına çağırıyor; sipahiler sıra olmuş. Kılıcını çekip iki eliyle önüne tutuyor:\n\n\"Şehzadem. Yarın İstanbul'a gideceksiniz, ben Kütahya'da kalacağım. Bilin ki bir gün bir meydanda yalnız kalırsanız, arkanızda ben olurum. Kütahya sipahisi de benimle.\" Sesi titremiyor. \"Hüsrev'in anasına yazdığınız mektubu ömrüm boyunca unutmam.\""), r));
  sc.setChoices([
    { text: _t("Yeminini kabul et"), main: true, fn: () => {
      set("ferhad", 4, { yemin: 1 }); c().ferhad_yemin = 1;
      changeRel("ferhad", "sadakat", 5); growTrait("cesaret", .4);
      journal(_t("Ferhad Ağa sipahilerin önünde sana yemin etti: bir gün yalnız kalırsan arkanda olacak."), "olay", ["ferhad", "sir"]);
      hooks.toast(_t("Ferhad Ağa'nın yemini: Kütahya sipahisi arkanda."));
      sc.after(_t("Kılıcın kabzasına elini koyuyorsun. Sipahiler hep bir ağızdan tekbir getiriyor. Ferhad Ağa'nın yemini artık senin; bir gün bu meydana dönmen gerekebilir."));
    } },
    { text: _t("\"Yemin etme, Ağa. Dostluğun bana yeter.\""), fn: () => {
      set("ferhad", 4, { yemin: 1 }); c().ferhad_yemin = 1;
      changeRel("ferhad", "saygi", 4); changeRel("ferhad", "sevgi", 3);
      journal(_t("Ferhad Ağa'nın yeminini istemedin; dostluğunun yeteceğini söyledin. O yine de sözünden dönmeyeceğini söyledi."), "olay", ["ferhad", "sir"]);
      sc.after(_t("Ferhad Ağa kılıcını indiriyor, gözleri parlıyor. \"Yemin istemeyen adama yemin edilir, şehzadem.\" Gülüyor. \"Söz verdim bir kere. Dönmem.\""));
    } },
  ]);
}

// ============================================================ Hoca Sinan Efendi: sorular, Kahire ve kulak
sceneExtras.push((sc, place, here) => {
  if (!["ders", "kutuphane"].includes(place) || !here("hoca", place)) return null;
  const a = arc("hoca"), e = arc("ezher");
  const out = [];
  if (a.st === 0 && dayIndex() >= 1 && counter("ders_toplam") >= 1) out.push({ text: _t("Hocanın zor sorusu (20 dk)"), fn: () => hoca1(sc) });
  if (a.st === 1 && ch() >= 2 && gap("hoca")) out.push({ text: _t("Hoca seni bir kenara çekiyor (15 dk)"), fn: () => hoca2(sc), main: true });
  if (a.st === 2 && ch() >= 3 && gap("hoca")) out.push({ text: _t("Hocanın son sorusu (20 dk)"), fn: () => hoca3(sc), main: true });
  if (e.st === 0 && a.st >= 1 && gap("hoca") && (knows("hoca_misir") || rel("hoca", "sevgi") >= 46)) out.push({ text: _t("Hocana Kahire'deki yıllarını sor (20 dk)"), fn: () => ezher(sc) });
  return out;
});

async function hoca1(sc) {
  const r = await sc.run({ title: _t("Hocanın sorusunu dinliyorsun"), minutes: 20, kind: "zihinsel", mental: 3, physical: 0, traits: { zeka: .3, siyasi: .3 } });
  sc.setText(withGains(_t("Hoca kitabı kapatıyor. \"Bugün sana kitapta olmayan bir soru soracağım, şehzadem.\n\nBir padişah düşün. Hazinesi boşalmış; yeniçeri üç aydır ulufe bekliyor, kazanlar kaynamıyor. Vezirler susuyor. Sen o padişah olsan ne yaparsın?\""), r));
  const answer = (k, text, fx) => () => {
    set("hoca", 1, { cevap: k }); c()["hoca_cevap_" + k] = 1; fx();
    journal(_t("Hocanın zor sorusuna cevap verdin: boş hazine ve ulufe bekleyen asker."), "olay", ["hoca"]);
    sc.after(text);
  };
  sc.setChoices([
    { text: _t("\"Önce sarayın masrafını kısarım, kendi soframdan başlarım.\""), fn: answer("israf", _t("Hocanın yüzü aydınlanıyor. \"Devlet bir evin büyüğüdür, şehzadem. Ev ağası kendi lokmasını kısmadan kimseden fedakârlık isteyemez.\" Sonra parmağını kaldırıyor. \"Ama unutma: masraf kısmak hazineyi bir anda doldurmaz. Zaman kazandırır. O zamanı iyi kullanmak gerek.\""),
      () => { growTrait("siyasi", .8); growTrait("zeka", .4); changeRel("hoca", "saygi", 3); changeRel("hoca", "sevgi", 2); }) },
    { text: _t("\"Vergiyi artırırım.\""), fn: answer("vergi", _t("Hoca kaşlarını çatıyor. \"Kolay cevap. Vergiyi kim öder? Reaya. Reaya ezilirse toprağını bırakıp kaçar; ertesi yıl vergi verecek kimse kalmaz. Bazen gerekir, şehzadem, ama ilk çare değil, son çare olmalı.\""),
      () => { growTrait("siyasi", .4); changeRel("hoca", "saygi", -1); }) },
    brave(_t("\"Sefere çıkar, hazineyi ganimetle doldururum.\""), answer("sefer", _t("Hoca gülümsüyor. \"Cesur cevap. Ama ganimet bir kerelik, ulufe her ay. Üstelik sefer de akçe ister: hazinesi boş padişah borçla sefere çıkar. Ya yenilirsen?\" Parmağını kaldırıyor. \"Yine de korkak bir cevaptan iyidir.\""),
      () => { growTrait("cesaret", .3); growTrait("siyasi", .3); }), 12),
    T("zeka") >= 22
      ? { text: _t("\"Sarraflardan borç alır, gelecek yılın vergisiyle öderim.\""), fn: answer("borc", _t("Hoca uzun süre sana bakıyor. \"Akıllıca. Ve tehlikeli. Borç zaman satın alır ama faiziyle geri döner. Borcunu ödeyemeyen padişah, sarrafların padişahı olur.\" Sakalını sıvazlıyor. \"Bunu bilerek seçiyorsan iyi düşünmüşsün demektir.\""),
          () => { growTrait("zeka", .5); growTrait("siyasi", .6); changeRel("hoca", "saygi", 2); }) }
      : { text: _t("Başka bir yol…"), disabled: true, reason: _t("Zekân 22 olunca bir cevap daha görürsün (şu an ") + Math.floor(T("zeka")) + ")." },
  ]);
}

async function hoca2(sc) {
  const r = await sc.run({ title: _t("Hocanı dinliyorsun"), minutes: 15, kind: "zihinsel", mental: 2, physical: 0, traits: { siyasi: .3, gozlem: .2 } });
  set("hoca", 2);
  if (!arc("casus").st) set("casus", 1);
  changeRel("hoca", "guven", 3);
  journal(_t("Hoca seni uyardı: sarayda Manisa'ya haber taşıyan biri varmış; mektuplarının mühürlerine dikkat etmelisin."), "duyulan", ["casus", "sir"]);
  sc.setText(withGains(_t("Hoca kapıyı kapatıp sürgüyü çekiyor. Sesi fısıltıya dönüyor:\n\n\"Şehzadem, kulağıma bir şey geldi. Bu sarayda Manisa'ya haber taşıyan biri var. Kimin mektubu kime gidiyor, kim ne konuşuyor… Senin mektuplarının da açılıp kapandığını sanıyorum. Mühürlerine dikkat et.\""), r));
  sc.setChoices([
    { text: _t("\"Kim olduğunu biliyor musun?\""), fn: () => sc.after(_t("Hoca başını sallıyor. \"Bilsem söylerdim. Ama gece kapıda ulaklar dolaşıyor; kâtiplerin odasında mum geç sönüyor. Gözünü açık tut. Önce odandaki mektuplarına bak.\"")) },
    { text: _t("\"Bunu anneme söylemeliyim.\""), fn: () => sc.after(_t("\"Önce emin ol,\" diyor hoca. \"Yanlış birini suçlarsan asıl kulak saklanır, sen de iftiracı olursun. Odandaki mektuplarına bak; mühürler yalan söylemez.\"")) },
  ]);
}

async function hoca3(sc) {
  const r = await sc.run({ title: _t("Hocanın sorusunu dinliyorsun"), minutes: 20, kind: "zihinsel", mental: 4, physical: 0, traits: { siyasi: .4, sabir: .3 } });
  sc.setText(withGains(_t("Hoca uzun süre pencereden dışarı bakıyor. Sonra sana dönüyor; sesi hiç olmadığı kadar ağır:\n\n\"Fatih Sultan Mehmed'in kanunnamesini okuduk. 'Nizâm-ı âlem için…' Cümlenin devamını biliyorsun. Bir gün ağabeyin tahta çıkar. Ya da Allah bilir, sen. O gün kardeşlerine ne yaparsın, şehzadem?\""), r));
  const way = (k, text, fx) => () => {
    set("hoca", 3, { yol: k }); c()["yol_" + k] = 1; fx();
    journal(_t("Hocanın son sorusuna cevap verdin: bir gün tahta çıkarsan kardeşlerine ne yapacağını."), "olay", ["hoca", "sir"]);
    sc.after(text);
  };
  sc.setChoices([
    { text: _t("\"Kanun neyse o. Devlet her şeyden önce gelir.\""), fn: way("kanun", _t("Hoca gözlerini kapatıp başını yavaşça sallıyor. \"Devlet adamı cevabı.\" Bir süre susuyor. \"Doğru olabilir, şehzadem. Ama bu cevabı verirken sesin titremediyse, ben seni iyi yetiştirememişim.\""),
      () => { growTrait("siyasi", 1); changeRel("hoca", "saygi", 2); changeRel("hoca", "sevgi", -1); }) },
    { text: _t("\"Kardeş kanına girmem. Merhamet ederim.\""), fn: way("merhamet", _t("Hocanın gözleri doluyor. \"Allah kalbini korusun, şehzadem.\" Sonra parmağını kaldırıyor. \"Ama merhametin de bedeli olur: Cem Sultan'ı hatırla. Merhamet edeceksen gözünü de dört açacaksın.\""),
      () => { changeRel("hoca", "sevgi", 4); growTrait("sosyal", .5); }) },
    { text: _t("\"Susarım. Bunu bugün kimse bilmemeli.\""), fn: way("sukut", _t("Hoca ilk kez gülümsüyor. \"Belki de en akıllı cevap bu. Tahtı olmayanın kanun hakkında konuşması, tahtı olana düşman kazandırır.\" Kitabını açıyor. \"Sabır, şehzadem. Sabır ve dua.\""),
      () => { growTrait("sabir", .6); growTrait("siyasi", .5); changeRel("hoca", "saygi", 3); }) },
  ]);
}

async function ezher(sc) {
  const r = await sc.run({ title: _t("Hocana Kahire'yi soruyorsun"), minutes: 20, kind: "zihinsel", mental: 2, physical: 0, traits: { zeka: .4, sosyal: .2 } });
  set("ezher", 1); learn("hoca_misir");
  changeRel("hoca", "sevgi", 3); changeRel("hoca", "guven", 3);
  c().siyasetname = 1;
  journal(_t("Hoca Sinan Efendi Kahire'deki talebelik yıllarını anlattı ve sana kendi eliyle istinsah ettiği Siyasetnâme'yi emanet etti."), "olay", ["hoca", "kitap"]);
  sc.after(_t("Hocanın gözleri parlıyor. Kahire'yi anlatıyor: Nil'in taşkınını, Ezher'in avlusunda ders veren hocaları, kitapçılar çarşısının mürekkep kokusunu. \"Gençtim; cebimde iki akçe, kafamda bin soru.\"\n\nSonra rahlesinin altından eski, deri kaplı bir kitap çıkarıyor. \"Bunu orada kendi elimle istinsah ettim: Nizâmülmülk'ün Siyasetnâme'si. Selçuklu'nun büyük veziri, sultanına devletin nasıl yönetileceğini yazmış.\" Kitabı sana uzatıyor. \"Kimseye vermedim. Sana emanet.\"\n\nKütüphanede okuyabilirsin. Çok zor bir kitap, ama siyasette eşi yok."), r);
}

// ============================================================ saraydaki kulak
sceneExtras.push((sc, place) => {
  const a = arc("casus");
  if (place === "oda") {
    if (a.st === 0 && ch() >= 2 && T("gozlem") >= 13 && S.w.letters.inbox.length) return { text: _t("Bir mektubunun mührü tuhaf görünüyor"), fn: () => casus1(sc, true), main: true };
    if (a.st === 1) return { text: _t("Mektuplarının mühürlerini incele (15 dk)"), fn: () => casus1(sc), main: true };
  }
  if (place === "avlu" && a.st === 2 && isBetween(1260, 1410)) return { text: _t("Avluda bir gölge kıpırdıyor…"), fn: () => casus2(sc), main: true };
  if (place === "baba" && a.st === 3 && gap("casus") && isBetween(480, 1080)) return { text: _t("Yahya meselesini çöz (20 dk)"), fn: () => casus3(sc), main: true };
  return null;
});

async function casus1(sc, self) {
  const r = await sc.run({ title: _t("Mühürleri inceliyorsun"), minutes: 15, kind: "zihinsel", mental: 2, physical: 0, traits: { gozlem: .5, sabir: .2 } });
  set("casus", 2);
  journal(_t("Mektuplarının mühürlerini inceledin: biri ısıtılıp yeniden basılmış. Biri mektuplarını okuyor."), "gozlem", ["casus", "sir"]);
  sc.setText(withGains((self ? _t("Gözün masandaki mektuba takılıyor. ") : "") + _t("Mektupları kandilin ışığına tutuyorsun. Birinin mumu iki kat: biri mührü ısıtıp kaldırmış, sonra yeniden basmış. Kenarında incecik bir bıçak izi.\n\nBiri mektuplarını okuyor. Mektuplar saraydan ancak gece, avlunun kapısından çıkar."), r));
  sc.setChoices([
    { text: _t("Annene haber ver"), fn: () => { c().casus_anne = 1; changeRel("anne", "guven", 2); sc.after(_t("Annene gidip mührü gösteriyorsun. Yüzü taş kesiliyor. \"Kimseye bir şey söyleme. Gece avluyu gözle; kim olduğunu bul, gerisini bana bırak.\"")); } },
    { text: _t("Kimseye söyleme; kendin araştır"), fn: () => { growTrait("cesaret", .2); sc.after(_t("Mektubu yerine koyuyorsun. Kimseye bir şey söylemeyeceksin; önce kim olduğunu bulmalısın. Geceleri avluyu gözlemek gerek (21:00 sonrası).")); } },
  ]);
}

async function casus2(sc) {
  const r = await sc.run({ title: _t("Karanlıkta gözlüyorsun"), minutes: 15, kind: "zihinsel", mental: 2, physical: 0, traits: { gozlem: .4 } });
  sc.setText(withGains(_t("Meşalelerin ışığı oraya yetişmiyor. Kâtip Mehmed Efendi'nin çırağı Yahya duvar dibinden kapıya süzülüyor. Kapının dışında bir atlı bekliyor. Yahya kuşağından mühürlü bir paket çıkarıyor…"), r));
  sc.setChoices([
    brave(_t("Üstüne yürü, yakala!"), async () => {
      const r2 = await sc.run({ title: _t("Yahya'yı yakalıyorsun"), minutes: 10, kind: "bedensel", mental: 3, physical: 5, traits: { cesaret: .6, kuvvet: .2 } });
      set("casus", 3, { nasil: "yakala" });
      journal(_t("Gece avluda kâtibin çırağı Yahya'yı mühürlü bir paketi bir atlıya verirken yakaladın. Atlı kaçtı."), "olay", ["casus", "sir"]);
      sc.after(_t("Karanlıktan fırlıyorsun. Yahya bağırıp kaçmaya çalışıyor ama bileğini yakalıyorsun. Atlı mahmuzlayıp gecede kayboluyor. Paket yere düşüyor: içinde senin ve annenin mektuplarının suretleri, bir de Manisa'ya yazılmış kısa bir not.\n\nYahya titriyor: \"Şehzadem, ne olur…\" Yarın selamlıkta bu işi çözmelisin."), r2);
    }, 16),
    { text: _t("Gölgede kal, izle"), disabled: T("gozlem") < 14, reason: T("gozlem") < 14 ? _t("Gözlem 14 gerekir (şu an ") + Math.floor(T("gozlem")) + ")." : "", fn: async () => {
      const r2 = await sc.run({ title: _t("Yahya'yı izliyorsun"), minutes: 20, kind: "zihinsel", mental: 3, physical: 1, traits: { gozlem: .6, sabir: .3 } });
      set("casus", 3, { nasil: "izle" });
      journal(_t("Gece kâtibin çırağı Yahya'yı izledin: mektupların suretlerini Manisa'ya bir atlıyla gönderiyor, karşılığında akçe alıyor."), "gozlem", ["casus", "sir"]);
      sc.after(_t("Nefesini tutuyorsun. Atlı paketi alıyor, Yahya'nın avucuna bir kese bırakıyor. Yahya keseyi kâtiplerin odasında gevşek bir tahtanın altına saklıyor.\n\nArtık elinde delil var; Yahya'nın ise bir şeyden haberi yok. Yarın selamlıkta bu işi çözebilirsin."), r2);
    } },
    { text: _t("Muhafızları çağır"), small: true, fn: () => {
      set("casus", 4, { nasil: "kacti" }); c().casus_kacti = 1;
      journal(_t("Gece avluda bir hain gördün ama muhafızları çağırınca kaçtı. Kâtibin çırağı Yahya ertesi sabah ortadan kaybolmuştu."), "olay", ["casus"]);
      sc.after(_t("\"Muhafız!\" diye bağırıyorsun. Yahya bir kedi gibi sıçrıyor, atlı mahmuzlayıp gecede kayboluyor. Muhafızlar meşalelerle koşuşturuyor ama iş işten geçmiş.\n\nErtesi sabah kâtibin çırağı Yahya'yı kimse bulamıyor. Kulak kaçtı; ama artık bu sarayda değil."));
    } },
  ]);
}

async function casus3(sc) {
  const caught = arc("casus").nasil === "yakala";
  const r = await sc.run({ title: _t("Yahya'yla yüzleşiyorsun"), minutes: 20, kind: "sosyal", mental: 4, physical: 0, traits: { siyasi: .4, sosyal: .3 } });
  sc.setText(withGains((caught
    ? _t("Yahya selamlığın köşesinde diz çökmüş; kâtip Mehmed Efendi başında, yüzü kül gibi. \"Şehzadem, bu çocuğu ben yetiştirdim… Bilmiyordum, yemin ederim.\"")
    : _t("Yahya kâtibin yanında defter yazıyor; seni görünce gülümseyerek eğiliyor. Tahtanın altındaki keseyi önüne koyduğunda gülümsemesi donuyor, kalem elinden düşüyor."))
    + _t("\n\nYahya ağlıyor: \"Manisa'dan bir ağa geldi, şehzadem. 'Sadece mektupları göster,' dedi, 'kimseye zararı yok.' Anam hasta, akçeye ihtiyacım vardı…\"\n\nNe yapacaksın?"), r));
  sc.setChoices([
    { text: _t("Annene teslim et"), fn: () => {
      set("casus", 4, { son: "teslim" }); c().casus_teslim = 1;
      changeRel("anne", "guven", 5); changeRel("anne", "saygi", 2); addItibar(2, _t("Saraydaki kulağı buldun:"));
      journal(_t("Kâtibin çırağı Yahya'yı annene teslim ettin. Sarayın kulağı kapandı."), "olay", ["casus", "sir"]);
      sc.after(_t("Yahya'yı annenin dairesine götürüyorsun. Annen onu dinliyor, sonra kethüdaya dönüp tek bir söz söylüyor. Yahya o gün saraydan çıkarılıyor.\n\nAnnen sana dönüyor: \"Gözünü açık tuttun. Bu sarayın artık bir kulağı eksik.\" Sesinde gurur var."));
    } },
    T("siyasi") >= 12
      ? { text: _t("Onu kendi adamın yap: Manisa'ya senin istediğin gitsin"), fn: () => {
          set("casus", 4, { son: "cift" }); c().casus_cift = 1;
          growTrait("siyasi", 1); growTrait("cesaret", .3);
          journal(_t("Kâtibin çırağı Yahya'yı kendi adamın yaptın: bundan sonra Manisa'ya senin istediğin haberler gidecek, oradan gelen her şey de önce sana."), "olay", ["casus", "sir"]);
          sc.after(_t("Yahya'nın gözlerinin içine bakıyorsun. \"Mektupları göstermeye devam edeceksin. Ama hangisini, ne zaman göstereceğine ben karar vereceğim. Manisa'dan ne istenirse önce bana söyleyeceksin.\"\n\nYahya hıçkırarak elini öpüyor. Bugünden sonra Manisa'nın kulağı senin ağzın."));
        } }
      : { text: _t("Onu kendi adamın yap…"), disabled: true, reason: _t("Bu oyunu kurmaya siyasî bilgin yetmiyor: 12 gerekir (şu an ") + Math.floor(T("siyasi")) + ")." },
    { text: _t("Affet; bir daha yapmasın"), fn: () => {
      set("casus", 4, { son: "af" }); c().casus_af = 1;
      growTrait("sosyal", .5); changeRel("anne", "guven", -1);
      journal(_t("Kâtibin çırağı Yahya'yı affettin. Bir daha yapmayacağına yemin etti."), "olay", ["casus"]);
      sc.after(_t("\"Anana ilaç al,\" diyorsun ve keseyi geri veriyorsun. \"Bir daha olursa seni ben bile kurtaramam.\" Yahya yere kapanıyor.\n\nAffetmek kolay değildi. Doğru muydu, zaman gösterecek."));
    } },
  ]);
}

// ============================================================ Çırak Ali'nin borcu
sceneExtras.push((sc, place) => {
  if (place !== "bahce" || !isBetween(420, 1080)) return null;
  const a = arc("ali");
  if (a.st === 0 && dayIndex() >= 2) return { text: _t("Çırak Ali bir köşede ağlıyor"), fn: () => ali1(sc), main: true };
  if (a.st === 1 && gap("ali", 2)) return { text: _t("Çırak Ali seni bekliyor"), fn: () => ali2(sc), main: true };
  return null;
});

async function ali1(sc) {
  const r = await sc.run({ title: _t("Ali'nin yanına gidiyorsun"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2 } });
  sc.setText(withGains(_t("Yusuf Usta'nın çırağı Ali nar ağacının arkasında gözlerini siliyor. Seni görünce toparlanmaya çalışıyor ama dayanamıyor:\n\n\"Çarşıda zar attım, şehzadem. Kara Mahmud'a kırk akçe borçlandım. Cumaya kadar ödemezsem ustama söyleyecekmiş… Bir de dövecekmiş.\" Burnunu çekiyor. \"Ustam beni kovar.\""), r));
  sc.setChoices([
    { text: _t("Borcunu öde (40 akçe)"), disabled: akce() < 40, reason: lack(40), fn: () => {
      if (!pay(40)) return sc.menu();
      set("ali", 1, { yol: "ode" });
      journal(_t("Çırak Ali'nin zar borcunu (40 akçe) ödedin."), "olay", ["ali"]);
      sc.after(_t("Keseni açıp kırk akçeyi Ali'nin avucuna sayıyorsun. Ali elini öpmeye uzanıyor. \"Bir daha zarın yüzüne bakarsam iki gözüm kör olsun, şehzadem!\""));
    } },
    { text: _t("Yusuf Usta'ya söyle"), fn: () => {
      set("ali", 1, { yol: "yusuf" });
      changeRel("bostanci", "guven", 4); changeRel("bostanci", "sevgi", 1);
      journal(_t("Çırak Ali'nin zar borcunu Yusuf Usta'ya söyledin."), "olay", ["ali"]);
      sc.after(_t("Yusuf Usta'yı çağırıyorsun. Usta önce kıpkırmızı kesiliyor, Ali'nin kulağını çekiyor; sonra kesesini açıyor. \"Borcunu ben öderim, ama bahçenin bütün kuyularını sen temizleyeceksin!\" Sana dönüyor: \"Sağ olun, şehzadem. Benden saklasaydı daha kötü olurdu.\""));
    } },
    brave(_t("Kara Mahmud'la ben konuşurum (30 dk)"), async () => {
      const r2 = await sc.run({ title: _t("Kara Mahmud'la konuşuyorsun"), minutes: 30, kind: "sosyal", mental: 3, physical: 2, traits: { cesaret: .6, siyasi: .2 } });
      set("ali", 1, { yol: "zarci" }); addItibar(1, _t("Zarcıya dikildin:"));
      journal(_t("Çarşıda zarcı Kara Mahmud'a dikildin; Ali'nin borcunu sildirdin."), "olay", ["ali"]);
      sc.after(_t("Kara Mahmud'u çarşının girişinde buluyorsun: iri, yüzü yara izli. Kim olduğunu duyunca sırıtması donuyor. \"Hileli zarla çocuk dolandırdığını kadı duyarsa ne olur, Mahmud?\" Adam bir süre sana bakıyor, sonra borcu sildiğini söylüyor.\n\nAli'nin yanına döndüğünde çocuk sevinçten ne diyeceğini bilmiyor."), r2);
    }, 15),
    { text: _t("\"Bu senin derdin, Ali.\""), small: true, fn: () => { set("ali", 1, { yol: "yok" }); sc.after(_t("Ali başını eğiyor. \"Haklısınız, şehzadem.\" Giderken arkandan hıçkırığını duyuyorsun.")); } },
  ]);
}

async function ali2(sc) {
  const a = arc("ali");
  const r = await sc.run({ title: _t("Ali'yle konuşuyorsun"), minutes: 10, kind: "sosyal", mental: 0, physical: 0, traits: { sosyal: .2 } });
  set("ali", 2);
  let t;
  if (a.yol === "ode") {
    S.w.inv.lale = (S.w.inv.lale || 0) + 1; learn("yusuf_nar"); changeRel("bostanci", "sevgi", 3);
    t = _t("Ali etrafına bakınıp heybene küçük bir kese sıkıştırıyor. \"Ustamın sakladığı İstanbul lalelerinden, şehzadem. Borcu öğrendi; ben söyledim. Kızmadı, 'Şehzade iyi adammış,' dedi. Size vermemi o istedi.\"\n\nHeybene bir kese lale soğanı girdi. Ali bir de sır veriyor: havuz başındaki nar ağacını ustası kendi eliyle aşılamış; kimse dalını kıramazmış.");
  } else if (a.yol === "yusuf") {
    learn("yusuf_nar"); learn("yusuf_lale"); changeRel("bostanci", "guven", 2);
    t = _t("Ali kuyulardan çamur içinde çıkıyor ama gülüyor. \"Ustam beni affetti, şehzadem. Size kırgın değilim; iyi ki söylediniz.\" Sonra fısıldıyor: \"Ustam yıllardır İstanbul lalesi arar. Bir kese bulsanız, sevinçten ağlar.\"");
  } else if (a.yol === "zarci") {
    changeRel("bostanci", "saygi", 4); S.p.mental = Math.max(0, S.p.mental - 5);
    t = _t("Bahçıvanların hepsi seni selamlıyor; Kara Mahmud'un hikâyesi bütün saraya yayılmış. Ali sana bir avuç taze incir getiriyor. \"Bahçenin en tatlısı, şehzadem.\" Yusuf Usta da uzaktan başını eğiyor.");
  } else {
    changeRel("bostanci", "sevgi", -3); changeRel("bostanci", "guven", -2);
    t = _t("Ali'nin gözünün altı mor. Kara Mahmud'un adamları onu çarşıda yakalamış. Yusuf Usta borcu ödemiş, ama senin bildiğini de öğrenmiş. Sana selam vermeden geçip gidiyor.");
  }
  journal(_t("Çırak Ali'nin borç meselesinin sonunu gördün."), "olay", ["ali"]);
  sc.after(t, r);
}
