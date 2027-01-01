// Karakter hikâyeleri: günlere yayılan, seçimli küçük hikâyeler.
// Ferhad Ağa'nın Zigetvar'daki dostu, hocanın soruları, saraydaki kulak, Çırak Ali'nin borcu.
// Her aşama belli bir yerde, belli bir saatte ve öncekinden en az bir gün sonra açılır:
// iki günde her şeyi görmek mümkün değil. Seçimler Cihan'daki saltanat kavgasına kadar uzanır.
import { playZar } from "./zar.js";
import { _t } from "./i18n.js";
import { meets, needWord } from "./util.js";
import { S, hooks, dayIndex, isBetween, journal, counter, addCounter } from "./state.js";
import { changeRel, growTrait, placeNow } from "./sim.js";
import { sceneExtras, brave, withGains } from "./scenes.js";
import { learn, knows } from "./facts.js";
import { mapLearn } from "./harita.js";
import { pay, akce, earn } from "./shop.js";
import { addItibar } from "./horse.js";
import { defineQuest, takeQuest } from "./gorevler.js";
import { kendiSoz, kendiEtki, kendiSonuc } from "./huysoz.js";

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
  const a = arc("ferhad"), h = arc("husrev");
  if (a.st === 0 && dayIndex() >= 1) return { text: _t("Ferhad Ağa'ya dalgınlığının sebebini sor (15 dk)"), fn: () => ferhad1(sc) };
  // Ricası: haber gelmeden önce, Ferhad'ın ilk sözünden bir gün sonra
  if (a.st === 1 && h.st === 0 && gap("ferhad", 1) && h.later !== dayIndex()) return { text: _t("Ferhad Ağa'nın sizden bir ricası var (10 dk)"), fn: () => husrevRica(sc), main: true };
  // Haber: babana arz etmeyi kabul ettiysen bir gün daha beklenir
  const news = dayIndex() >= (h.st === 1 ? 4 : 3) && gap("ferhad", 2);
  if (a.st === 1 && news) return h.st === 2
    ? { text: _t("Ferhad Ağa elinde bir kâğıtla koşarak geliyor"), fn: () => ferhadSag(sc), main: true }
    : { text: _t("Ferhad Ağa meydanın kenarında tek başına oturuyor"), fn: () => ferhad2(sc), main: true };
  if (h.st === 3 && gap("husrev", 1)) return { text: _t("Talim meydanına tozlu bir atlı girdi"), fn: () => husrevGeldi(sc), main: true };
  if (h.st === 4 && !c()["husrev_talim_" + dayIndex()]) return { text: _t("Deli Hüsrev'le kılıç talimi (30 dk)"), fn: () => husrevTalim(sc) };
  if (a.st === 2 && gap("ferhad")) return { text: _t("Ferhad Ağa seninle konuşmak istiyor (10 dk)"), fn: () => ferhad3(sc), main: true };
  if (a.st === 3 && ch() >= 2 && gap("ferhad")) return { text: _t("Ferhad Ağa'nın sözü (15 dk)"), fn: () => ferhad4(sc), main: true };
  return null;
});

async function ferhad1(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'yla konuşuyorsun"), minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .3, gozlem: .2 } });
  set("ferhad", 1);
  journal(_t("Ferhad Ağa'nın Zigetvar'da savaşan bir dostu varmış: Deli Hüsrev. Bıçağını sefere giderken ona vermiş."), "olay", ["ferhad"]);
  sc.setText(withGains(_t("Ferhad Ağa'nın gözü hep batıda, yolda.\n\n\"Zigetvar'da bir dostum var, şehzadem: Deli Hüsrev. Aynı köyden, aynı devşirme kafilesinden.\" Boş kınına dokunuyor. \"Bıçağımı ona verdim. 'Getir bana geri,' dedim.\""), r));
  sc.setChoices(kendiSoz("ferhad1", sc, [
    { text: _t("\"Dostun için dua ederim, Ağa.\""), fn: () => { changeRel("ferhad", "sevgi", 3); sc.after(_t("Ferhad Ağa başını eğiyor. \"Amin, şehzadem.\" Bir süre ikiniz de susuyorsunuz. Sonra yayı alıp sana uzatıyor: \"Hadi. Ok bekler.\"")); } },
    { text: _t("\"Zigetvar nasıl bir kale?\""), fn: () => { growTrait("siyasi", .3); growTrait("gozlem", .2); changeRel("ferhad", "saygi", 1); sc.after(_t("Ferhad Ağa bir çöple toprağa çiziyor: bataklığın ortasında bir kale, iki ayrı şehir, aralarında köprüler. \"Dört bir yanı su. Asker bataklıkta batar, top yaklaşamaz. Sabır kalesi, şehzadem.\" Çöpü kırıyor. \"Hüsrev'in sabrı hiç yoktu.\"")); } },
  ]));
}

// ============================================================ Deli Hüsrev'i Zigetvar'dan getirtmek
// Tarihte Zigetvar'ın son hücumunda şehit düşer. Oyunda şehzade babasına arz ederse kurtulabilir.
defineQuest("husrev", {
  t: () => _t("Babana Ferhad Ağa'nın ricasını arz et"), who: () => _t("Ferhad Ağa"),
  how: () => _t("Selamlıkta babanın huzuruna çık; Zigetvar'dan haber gelmeden."),
  state: () => { const st = arc("husrev").st; return st >= 9 || st < 0 ? "lost" : st >= 2 ? "done" : ""; },
});
async function husrevRica(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'yı dinliyorsun"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2 } });
  sc.setText(withGains(_t("Ferhad Ağa elini göğsüne koyup eğiliyor. Sesi titrek:\n\n\"Şehzadem, haddimi aşarsam affola. Zigetvar'dan gelen haberler kötü; kale her gün biraz daha yanıyor. Hüsrev oradan sağ çıkmaz, bilirim onu.\"\n\n\"Pederiniz sancakbeyi hazretleri bir tezkere yazsa, 'Kütahya sarayına bir talim ağası lazımdır' dese, Hüsrev'i kaleden çekerler. Bu ricamı pederinize arz etmek lütfunda bulunur musunuz?\""), r));
  sc.setChoices(kendiSoz("husrevRica", sc, [
    { text: _t("✔ \"Başüstüne, Ağa. Ricanı pederime ben arz ederim.\""), main: true, fn: () => {
      set("husrev", 1);
      changeRel("ferhad", "sevgi", 4); changeRel("ferhad", "guven", 4);
      journal(_t("Ferhad Ağa'nın ricası: babandan, Deli Hüsrev'i Zigetvar'dan Kütahya sarayına getirtmesini isteyeceksin. Selamlıkta babana arz et; Zigetvar'dan haber gelmeden."), "olay", ["ferhad", "gorev"]);
      takeQuest("husrev");
      sc.after(_t("Ferhad Ağa'nın gözleri doluyor. \"Allah razı olsun, şehzadem. Ömrüm oldukça bu iyiliği unutmam.\" Sonra kendini toparlıyor: \"Yalnız acele edin. Kale fazla dayanmaz.\""));
    } },
    { text: _t("✖ \"Sefer işine karışmak bana düşmez, Ağa. Kusura bakma.\""), fn: () => {
      set("husrev", -1);
      changeRel("ferhad", "sevgi", -3); changeRel("ferhad", "saygi", 1);
      journal(_t("Ferhad Ağa, dostu Hüsrev için babana arz etmeni rica etti. Sefer işine karışmadın."), "olay", ["ferhad"]);
      sc.after(_t("Ferhad Ağa başını eğiyor. \"Haklısınız, şehzadem. Haddimi bildim.\" Yayını alıp meydanın öbür ucuna yürüyor. Sırtı her zamankinden kambur."));
    } },
    { text: _t("\"Biraz düşüneyim, Ağa.\""), small: true, fn: () => {
      arc("husrev").later = dayIndex();
      sc.after(_t("\"Elbette, şehzadem.\" Ferhad Ağa bekliyor; ama gözü yine batıdaki yolda."));
    } },
  ]));
}

// Selamlıkta: babana arz et. Üç yol, her birinin şansı bir yeteneğe bağlı; olmazsa ertesi gün yeniden denenir.
sceneExtras.push((sc, place, here) => {
  if (place !== "baba" || arc("husrev").st !== 1) return null;
  if (placeNow("baba") !== "baba") return null;   // divanda olsa da huzura çıkılır
  const tried = c()["husrev_arz_" + dayIndex()];
  return { text: _t("Babana Ferhad Ağa'nın ricasını arz et (15 dk)"), fn: () => babaArz(sc), main: !tried, disabled: !!tried, reason: tried ? _t("Baban bugün bu konuyu kapattı. Yarın yeniden dene.") : _t("Zigetvar'dan haber gelmeden.") };
});
const odds = p => p >= .6 ? _t("şansı yüksek") : p >= .4 ? _t("şansı orta") : _t("şansı düşük");
async function babaArz(sc) {
  const r = await sc.run({ title: _t("Babanın huzurundasın"), minutes: 15, kind: "sosyal", mental: 3, physical: 0, traits: { ikna: .3, siyasi: .2 } });
  c()["husrev_arz_" + dayIndex()] = 1;
  const pI = Math.min(.85, .3 + (T("ikna") - 6) * .05), pS = Math.min(.85, .3 + (T("siyasi") - 6) * .05), pG = Math.min(.85, .15 + rel("baba", "sevgi") * .007);
  sc.setText(withGains(_t("Babanın elini öpüp divanın ucuna diz çöküyorsun. Kâtipler susuyor.\n\n\"Söyle oğlum. Yüzünden bir derdin olduğu belli.\"\n\nFerhad Ağa'nın ricasını nasıl arz edeceksin?"), r));
  const done = ok => {
    if (ok) {
      set("husrev", 2);
      changeRel("baba", "saygi", 3);
      journal(_t("Babana Ferhad Ağa'nın ricasını arz ettin. Baban Zigetvar'a tezkere yazdırdı: Deli Hüsrev Kütahya sarayına çağrılıyor."), "olay", ["baba", "ferhad", "gorev"]);
      hooks.toast(_t("Babanın tezkeresi Zigetvar yoluna çıktı."));
      sc.after(_t("Baban bir süre susuyor, sonra kâtibe dönüyor: \"Yaz. Serdar paşaya: Kütahya sarayına talim için Deli Hüsrev nam yiğit lazımdır; kaleden çekilip bu yana gönderile.\"\n\nTezkereyi mühürlüyor. \"Ulak bu gece yola çıkar. Yetişir mi bilmem, oğlum. Gerisi Allah'ın takdiri.\""));
    } else {
      changeRel("baba", "saygi", -1);
      sc.after(_t("Baban kaşlarını çatıyor. \"Sefer padişahın işidir, oğlum. Kaleden bir yiğit çekmek, ötekilerin yüreğini zayıflatır.\" Eliyle seni savıyor. \"Bunu bir daha düşünürüz.\"\n\nOlmadı. Yarın başka bir yoldan yeniden deneyebilirsin."));
    }
  };
  sc.setChoices([
    { text: _t("Hüsrev'in yiğitliğini ve Ferhad'ın sadakatini anlat (ikna, ") + odds(pI) + ")", fn: () => done(Math.random() < pI) },
    { text: _t("\"Sarayın talimine usta bir gazi lazım, baba\" (siyaset, ") + odds(pS) + ")", fn: () => done(Math.random() < pS) },
    { text: _t("\"Sizden bir lütuf diliyorum, baba\" (babanın sevgisi, ") + odds(pG) + ")", fn: () => done(Math.random() < pG) },
  ]);
}

async function ferhadSag(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'nın yanına koşuyorsun"), minutes: 10, kind: "sosyal", mental: 0, physical: 1, traits: { sosyal: .2 } });
  set("ferhad", 3, { yol: "kurtuldu", mektup: "kurtuldu" });
  set("husrev", 3);
  mapLearn("zig");
  changeRel("ferhad", "sevgi", 10); changeRel("ferhad", "sadakat", 25); changeRel("ferhad", "guven", 8);
  addItibar(2);
  journal(_t("Zigetvar düştü; ama son hücumdan bir gün önce babanın tezkeresi yetişti. Deli Hüsrev kaleden çekildi, Kütahya'ya geliyor. Tarihte orada şehit düşmüştü."), "olay", ["ferhad", "sir"]);
  sc.after(_t("Ferhad Ağa nefes nefese: \"Zigetvar düştü, şehzadem! Ama Hüsrev… son hücumdan bir gün önce pederinizin tezkeresi yetişmiş. Serdar onu kaleden çekip Kütahya yoluna çıkarmış!\"\n\nKâğıdı sana uzatıyor, elleri titriyor. \"Yaşıyor, şehzadem. Sizin sayenizde yaşıyor.\"\n\nSipahiler tekbir getiriyor; meydanda bir sevinç dalgası."), r);
}

async function husrevGeldi(sc) {
  const r = await sc.run({ title: _t("Atlıyı karşılıyorsun"), minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .3, cesaret: .2 } });
  sc.setText(withGains(_t("Tozlu, kolu sargılı, iri yarı bir sipahi atından iniyor. Ferhad Ağa koşup ona sarılıyor; iki koca adam çocuk gibi ağlıyor.\n\nSonra Deli Hüsrev kuşağından bir bıçak çıkarıp Ferhad'a uzatıyor: \"Getirdim işte. Söz sözdür.\"\n\nSana dönüp diz çöküyor: \"Şehzadem, canımı size borçluyum. Bu kılıç bundan sonra sizindir.\""), r));
  const fin = extra => {
    set("husrev", 4); c().husrev_sag = 1;
    journal(_t("Deli Hüsrev Zigetvar'dan sağ geldi; Ferhad'ın bıçağını geri getirdi ve kılıcını sana adadı. Artık talim meydanında."), "olay", ["ferhad", "husrev"]);
    sc.after(extra);
  };
  sc.setChoices(kendiSoz("husrevGeldi", sc, [
    { text: _t("\"Hoş geldin, gazi. Kılıcını kabul ediyorum.\""), main: true, fn: () => { growTrait("cesaret", .4); fin(_t("Hüsrev'in kılıcının kabzasına dokunuyorsun. \"Emriniz olur, şehzadem.\" Ferhad Ağa gülerek omzuna vuruyor: \"Deli, şimdi şehzadeye de kılıç öğreteceksin. Bakalım sabrın yeter mi?\"")); } },
    { text: _t("\"Canını bana değil, Ferhad Ağa'ya borçlusun.\""), fn: () => { changeRel("ferhad", "sevgi", 5); growTrait("sosyal", .3); fin(_t("Hüsrev şaşırıp Ferhad'a bakıyor. Ferhad Ağa kızarıyor. \"Bu şehzade başka, Hüsrev,\" diyor. \"Görürsün.\" Hüsrev ayağa kalkıp sana bir kez daha eğiliyor; bu sefer daha derin.")); } },
  ]));
}

const HUSREV_TALK = [
  _t("Hüsrev kılıcını indirip soluklanıyor: \"Zigetvar'da hendek dolana kadar kırk gün bekledik. Sabır kalesiydi, şehzadem. Ben sabırsızdım; beni orada tutsalar ölürdüm.\""),
  _t("Hüsrev bir hamleni savuşturup gülüyor: \"Zrinski son hücumda kapıyı kendisi açtı, ipekler giyip çıktı. Ölmeye çıkan adam korkusuz olur, şehzadem. Ondan uzak dur.\""),
  _t("Hüsrev terini siliyor: \"Kâfirin topçusu iyiydi, bizimkiler cesur. Cesaret topu yenmez; ama iyi bir kumandan ikisini birleştirir.\""),
];
async function husrevTalim(sc) {
  c()["husrev_talim_" + dayIndex()] = 1;
  const r = await sc.run({ title: _t("Deli Hüsrev'le kılıç kılıca"), minutes: 30, kind: "bedensel", mental: 2, physical: 10, traits: { kuvvet: .4, cesaret: .5, dayaniklilik: .3 } });
  addCounter("husrev_talim");
  sc.after(HUSREV_TALK[counter("husrev_talim") % HUSREV_TALK.length], r);
}

async function ferhad2(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'nın yanına gidiyorsun"), minutes: 10, kind: "sosyal", mental: 2, physical: 0, traits: { gozlem: .2 } });
  const gec = arc("husrev").st === 1;   // ricayı kabul ettin ama babana arz edemedin
  if (gec) set("husrev", 9);
  mapLearn("zig");
  sc.setText(withGains((gec ? _t("Babana zamanında arz edemedin.\n\n") : "") + _t("Ferhad Ağa'nın elinde buruşuk bir kâğıt. \"Zigetvar düşmüş, şehzadem. Son hücumda…\" Sesi kırılıyor. \"Hüsrev surun dibinde kalmış. Bıçağım da onunla.\"\n\nSipahiler uzaktan bakıyor; kimse yaklaşamıyor."), r));
  sc.setChoices(kendiSoz("ferhad2", sc, [
    { text: _t("Yanına otur, sessizce dinle (30 dk)"), fn: async () => {
      const r2 = await sc.run({ title: _t("Ferhad Ağa'yı dinliyorsun"), minutes: 30, kind: "sosyal", mental: 3, physical: 0, traits: { sosyal: .6, sabir: .4 } });
      set("ferhad", 2, { yol: "dinle" });
      changeRel("ferhad", "sevgi", 5); changeRel("ferhad", "guven", 5);
      const f = learn("ferhad_bosna", "ferhad");
      journal(_t("Ferhad Ağa'nın dostu Hüsrev Zigetvar'da son hücumda şehit düşmüş. Yanına oturup onu dinledin."), "olay", ["ferhad"]);
      sc.after(_t("Yanına oturuyorsun. Uzun süre susuyor. Sonra Bosna'daki köyünü, Drina'nın soğuk suyunu anlatıyor. \"Annesi arkamızdan koştu. Hüsrev dönüp bakmadı; ben baktım. O bakışı ömrüm boyu taşıdım.\"") + (f ? _t("\n\nÖğrendin: Ferhad Ağa Bosnalıdır; devşirme gelmiş, köyünü hiç unutmaz.") : ""), r2);
    } },
    brave(_t("\"Kalk Ağa, içini kılıçla dök!\" (30 dk)"), async () => {
      const r2 = await sc.run({ title: _t("Ferhad Ağa'yla kılıç kılıca"), minutes: 30, kind: "bedensel", mental: 2, physical: 12, traits: { kuvvet: .5, cesaret: .6, dayaniklilik: .3 } });
      set("ferhad", 2, { yol: "kilic" });
      changeRel("ferhad", "saygi", 6); changeRel("ferhad", "sevgi", 2);
      journal(_t("Ferhad Ağa'nın dostu Zigetvar'da şehit düşmüş. Onu kılıç talimine kaldırdın; acısını kılıçla döktü."), "olay", ["ferhad"]);
      sc.after(_t("Ferhad Ağa kalkıyor. Her darbesi daha ağır; kolların titriyor ama geri adım atmıyorsun. Sonunda kılıcını toprağa saplıyor, gözleri yaşlı gülüyor.\n\n\"Hüsrev de böyle dövüşürdü. Delice. Sağ ol, şehzadem.\""), r2);
    }, 14),
    { text: _t("Onu yalnız bırak"), small: true, fn: () => {
      set("ferhad", 2, { yol: "yalniz" });
      changeRel("ferhad", "saygi", 1);
      sc.after(_t("Bazı acılar yalnız taşınır. Sipahileri de alıp meydanın öbür ucuna çekiliyorsun. Ferhad Ağa akşama kadar yerinden kalkmıyor."));
    } },
  ]));
}

async function ferhad3(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'yı dinliyorsun"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2 } });
  sc.setText(withGains(_t("Ferhad Ağa sesini alçaltıyor: \"Hüsrev'in anası hâlâ yaşıyor, Bosna'da, köyde. Ona haber gitmeli; ama yabancı bir kâtibin kuru sözleriyle değil.\" Utanarak gülüyor. \"Ben kılıç tutarım, şehzadem, kalem tutamam. Harflerim karga ayağı.\""), r));
  sc.setChoices(kendiSoz("ferhad3", sc, [
    { text: _t("Mektubu sen yaz (30 dk)"), fn: async () => {
      sc.setText(_t("Kalemi mürekkebe batırıyorsun. Ferhad Ağa yanında, kelime kelime anlatıyor…"));
      const r2 = await sc.run({ title: _t("Hüsrev'in anasına mektup yazıyorsun"), minutes: 30, kind: "zihinsel", mental: 4, physical: 0, traits: { sosyal: .6, zeka: .2, sabir: .3 }, anim: "mektup", real: 7.9, extra: { fast: false, kime: "ana", yazi: _t("Oğlun son hücumda sancağın önünde düştü. Arkadaşları onu çok severdi. Ben de ona her cuma dua edeceğim.") } });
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
  ]));
}

async function ferhad4(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'yı dinliyorsun"), minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2, siyasi: .2 } });
  const sad = rel("ferhad", "sadakat");
  if (sad < 60) {
    set("ferhad", 4, { yemin: 0 });
    sc.after(_t("Ferhad Ağa bir gün İstanbul'a gideceğini biliyor. \"Kışla burada kalıyor, şehzadem. Yolunuz açık olsun.\" Elini göğsüne koyup eğiliyor. Kibar ve saygılı; ama bir dostun vedası değil, bir ağanın vedası."), r);
    return;
  }
  sc.setText(withGains(_t("Ferhad Ağa seni meydanın ortasına çağırıyor; sipahiler sıra olmuş. Kılıcını iki eliyle tutuyor:\n\n\"Taht büyükse kavgası da büyüktür. Bir gün bir meydanda yalnız kalırsanız, arkanızda ben ve Kütahya sipahisi oluruz. Hüsrev'in anasına yazdığınız mektubu unutmam.\""), r));
  if (arc("husrev").st >= 3) sc.setText(withGains(_t("Ferhad Ağa seni meydanın ortasına çağırıyor; sipahiler sıra olmuş, Deli Hüsrev en önde. Ferhad kılıcını iki eliyle tutuyor:\n\n\"Taht büyükse kavgası da büyüktür. Hüsrev'i ölümün elinden siz çektiniz. Bir gün bir meydanda yalnız kalırsanız, arkanızda ben, Hüsrev ve Kütahya sipahisi oluruz.\""), r));
  sc.setChoices(kendiSoz("ferhad4", sc, [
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
  ]));
}

// ============================================================ Hoca Sinan Efendi: sorular, Kahire ve kulak
sceneExtras.push((sc, place, here) => {
  if (!["ders", "kutuphane"].includes(place) || !here("hoca", place)) return null;
  const a = arc("hoca"), e = arc("ezher");
  const out = [];
  if (a.st === 0 && dayIndex() >= 1 && counter("ders_toplam") >= 1) out.push({ text: _t("Hocanın zor sorusu (20 dk)"), fn: () => hoca1(sc) });
  if (a.st === 1 && ch() >= 2 && gap("hoca")) out.push({ text: _t("Hoca seni bir kenara çekiyor (15 dk)"), fn: () => hoca2(sc), main: true });
  if (a.st === 2 && ch() >= 2 && gap("hoca")) out.push({ text: _t("Hocanın son sorusu (20 dk)"), fn: () => hoca3(sc), main: true });
  if (e.st === 0 && a.st >= 1 && gap("hoca") && (knows("hoca_misir") || rel("hoca", "sevgi") >= 46)) out.push({ text: _t("Hocana Kahire'deki yıllarını sor (20 dk)"), fn: () => ezher(sc) });
  return out;
});

async function hoca1(sc) {
  const r = await sc.run({ title: _t("Hocanın sorusunu dinliyorsun"), minutes: 20, kind: "zihinsel", mental: 3, physical: 0, traits: { zeka: .3, siyasi: .3 } });
  sc.setText(withGains(_t("Hoca kitabı kapatıyor. \"Bugün sana kitapta olmayan bir soru soracağım, şehzadem.\n\nBir padişah düşün. Hazinesi boşalmış; yeniçeri üç aydır ulufe bekliyor, kazanlar kaynamıyor. Vezirler susuyor. Sen o padişah olsan ne yaparsın?\""), r));
  const answer = (k, text, fx, son) => () => {
    set("hoca", 1, { cevap: k }); c()["hoca_cevap_" + k] = 1; fx();
    journal(_t("Hocanın zor sorusuna cevap verdin: boş hazine ve ulufe bekleyen asker."), "olay", ["hoca"]);
    son ? son(sc, text) : sc.after(text);
  };
  sc.setChoices(kendiSoz("hoca1", sc, [
    { text: _t("\"Önce sarayın masrafını kısarım, kendi soframdan başlarım.\""), fn: answer("israf", _t("Hocanın yüzü aydınlanıyor. \"Devlet bir evin büyüğüdür. Kendi lokmasını kısmadan kimseden fedakârlık isteyemez.\" Parmağını kaldırıyor. \"Ama masraf kısmak hazineyi doldurmaz; zaman kazandırır. O zamanı iyi kullan.\""),
      () => { growTrait("siyasi", .8); growTrait("zeka", .4); changeRel("hoca", "saygi", 3); changeRel("hoca", "sevgi", 2); }) },
    { text: _t("\"Vergiyi artırırım.\""), fn: answer("vergi", _t("Hoca kaşlarını çatıyor. \"Kolay cevap. Vergiyi kim öder? Reaya. Reaya ezilirse toprağını bırakıp kaçar; ertesi yıl vergi verecek kimse kalmaz. Bazen gerekir, şehzadem, ama ilk çare değil, son çare olmalı.\""),
      () => { growTrait("siyasi", .4); changeRel("hoca", "saygi", -1); }) },
    brave(_t("\"Sefere çıkar, hazineyi ganimetle doldururum.\""), answer("sefer", _t("Hoca gülümsüyor. \"Cesur cevap. Ama ganimet bir kerelik, ulufe her ay. Üstelik sefer de akçe ister: hazinesi boş padişah borçla sefere çıkar. Ya yenilirsen?\" Parmağını kaldırıyor. \"Yine de korkak bir cevaptan iyidir.\""),
      () => { growTrait("cesaret", .3); growTrait("siyasi", .3); }), 12),
    T("zeka") >= 22
      ? { text: _t("\"Sarraflardan borç alır, gelecek yılın vergisiyle öderim.\""), fn: answer("borc", _t("Hoca uzun süre sana bakıyor. \"Akıllıca. Ve tehlikeli. Borç zaman satın alır ama faiziyle geri döner. Borcunu ödeyemeyen padişah, sarrafların padişahı olur.\" Sakalını sıvazlıyor. \"Bunu bilerek seçiyorsan iyi düşünmüşsün demektir.\""),
          () => { growTrait("zeka", .5); growTrait("siyasi", .6); changeRel("hoca", "saygi", 2); }) }
      : { text: _t("Başka bir yol…"), disabled: true, reason: _t("Zekân 22 olunca bir cevap daha görürsün (şu an ") + Math.floor(T("zeka")) + ")." },
  ], { yap: o => answer(o.k, o.r, () => kendiEtki(o), kendiSonuc)() }));
}

async function hoca2(sc) {
  const r = await sc.run({ title: _t("Hocanı dinliyorsun"), minutes: 15, kind: "zihinsel", mental: 2, physical: 0, traits: { siyasi: .3, gozlem: .2 } });
  set("hoca", 2);
  if (!arc("casus").st) set("casus", 1);
  changeRel("hoca", "guven", 3);
  journal(_t("Hoca seni uyardı: sarayda Manisa'ya haber taşıyan biri varmış; mektuplarının mühürlerine dikkat etmelisin."), "duyulan", ["casus", "sir"]);
  sc.setText(withGains(_t("Hoca kapıyı sürgülüyor, fısıldıyor:\n\n\"Bu sarayda Manisa'ya haber taşıyan biri var, şehzadem. Senin mektuplarının da açılıp kapandığını sanıyorum. Mühürlerine dikkat et.\""), r));
  sc.setChoices(kendiSoz("hoca2", sc, [
    { text: _t("\"Kim olduğunu biliyor musun?\""), fn: () => sc.after(_t("Hoca başını sallıyor. \"Bilsem söylerdim. Ama gece kapıda ulaklar dolaşıyor; kâtiplerin odasında mum geç sönüyor. Gözünü açık tut. Önce odandaki mektuplarına bak.\"")) },
    { text: _t("\"Bunu anneme söylemeliyim.\""), fn: () => sc.after(_t("\"Önce emin ol,\" diyor hoca. \"Yanlış birini suçlarsan asıl kulak saklanır, sen de iftiracı olursun. Odandaki mektuplarına bak; mühürler yalan söylemez.\"")) },
  ]));
}

async function hoca3(sc) {
  const r = await sc.run({ title: _t("Hocanın sorusunu dinliyorsun"), minutes: 20, kind: "zihinsel", mental: 4, physical: 0, traits: { siyasi: .4, sabir: .3 } });
  sc.setText(withGains(_t("Hoca pencereden dönüyor; sesi çok ağır:\n\n\"Fatih'in kanunnamesini okuduk: 'Nizâm-ı âlem için…' Devamını biliyorsun. Bir gün ağabeyin tahta çıkar. Ya da sen. O gün kardeşlerine ne yaparsın, şehzadem?\""), r));
  const way = (k, text, fx, son) => () => {
    set("hoca", 3, { yol: k }); c()["yol_" + k] = 1; fx();
    journal(_t("Hocanın son sorusuna cevap verdin: bir gün tahta çıkarsan kardeşlerine ne yapacağını."), "olay", ["hoca", "sir"]);
    son ? son(sc, text) : sc.after(text);
  };
  sc.setChoices(kendiSoz("hoca3", sc, [
    { text: _t("\"Kanun neyse o. Devlet her şeyden önce gelir.\""), fn: way("kanun", _t("Hoca gözlerini kapatıp başını yavaşça sallıyor. \"Devlet adamı cevabı.\" Bir süre susuyor. \"Doğru olabilir, şehzadem. Ama bu cevabı verirken sesin titremediyse, ben seni iyi yetiştirememişim.\""),
      () => { growTrait("siyasi", 1); changeRel("hoca", "saygi", 2); changeRel("hoca", "sevgi", -1); }) },
    { text: _t("\"Kardeş kanına girmem. Merhamet ederim.\""), fn: way("merhamet", _t("Hocanın gözleri doluyor. \"Allah kalbini korusun, şehzadem.\" Sonra parmağını kaldırıyor. \"Ama merhametin de bedeli olur: Cem Sultan'ı hatırla. Merhamet edeceksen gözünü de dört açacaksın.\""),
      () => { changeRel("hoca", "sevgi", 4); growTrait("sosyal", .5); }) },
    { text: _t("\"Susarım. Bunu bugün kimse bilmemeli.\""), fn: way("sukut", _t("Hoca ilk kez gülümsüyor. \"Belki de en akıllı cevap bu. Tahtı olmayanın kanun hakkında konuşması, tahtı olana düşman kazandırır.\" Kitabını açıyor. \"Sabır, şehzadem. Sabır ve dua.\""),
      () => { growTrait("sabir", .6); growTrait("siyasi", .5); changeRel("hoca", "saygi", 3); }) },
  ], { yap: o => way(o.k, o.r, () => kendiEtki(o), kendiSonuc)() }));
}

async function ezher(sc) {
  const r = await sc.run({ title: _t("Hocana Kahire'yi soruyorsun"), minutes: 20, kind: "zihinsel", mental: 2, physical: 0, traits: { zeka: .4, sosyal: .2 } });
  set("ezher", 1); learn("hoca_misir", "hoca");
  changeRel("hoca", "sevgi", 3); changeRel("hoca", "guven", 3);
  c().siyasetname = 1;
  journal(_t("Hoca Sinan Efendi Kahire'deki talebelik yıllarını anlattı ve sana kendi eliyle istinsah ettiği Siyasetname'yi emanet etti."), "olay", ["hoca", "kitap"]);
  sc.after(_t("Hoca Kahire'yi anlatıyor: Nil'i, Ezher'in avlusunu, kitapçılar çarşısının mürekkep kokusunu.\n\nSonra deri kaplı eski bir kitap çıkarıyor: \"Bunu orada kendi elimle yazdım: Nizâmülmülk'ün Siyasetname'si. Selçuklu veziri, devletin nasıl yönetileceğini yazmış. Sana emanet.\"\n\nKütüphanede okuyabilirsin. Zor bir kitap, ama siyasette eşi yok."), r);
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
  sc.setChoices(kendiSoz("casus1", sc, [
    { text: _t("Annene haber ver"), fn: () => { c().casus_anne = 1; changeRel("anne", "guven", 2); sc.after(_t("Annene gidip mührü gösteriyorsun. Yüzü taş kesiliyor. \"Kimseye bir şey söyleme. Gece avluyu gözle; kim olduğunu bul, gerisini bana bırak.\"")); } },
    { text: _t("Kimseye söyleme; kendin araştır"), fn: () => { growTrait("cesaret", .2); sc.after(_t("Mektubu yerine koyuyorsun. Kimseye bir şey söylemeyeceksin; önce kim olduğunu bulmalısın. Geceleri avluyu gözlemek gerek (21:00 sonrası).")); } },
  ]));
}

async function casus2(sc) {
  const r = await sc.run({ title: _t("Karanlıkta gözlüyorsun"), minutes: 15, kind: "zihinsel", mental: 2, physical: 0, traits: { gozlem: .4 } });
  sc.setText(withGains(_t("Meşalelerin ışığı oraya yetişmiyor. Kâtip Mehmed Efendi'nin çırağı Yahya duvar dibinden kapıya süzülüyor. Kapının dışında bir atlı bekliyor. Yahya kuşağından mühürlü bir paket çıkarıyor…"), r));
  sc.setChoices(kendiSoz("casus2", sc, [
    brave(_t("Üstüne yürü, yakala!"), async () => {
      const r2 = await sc.run({ title: _t("Yahya'yı yakalıyorsun"), minutes: 10, kind: "bedensel", mental: 3, physical: 5, traits: { cesaret: .6, kuvvet: .2 } });
      set("casus", 3, { nasil: "yakala" });
      journal(_t("Gece avluda kâtibin çırağı Yahya'yı mühürlü bir paketi bir atlıya verirken yakaladın. Atlı kaçtı."), "olay", ["casus", "sir"]);
      sc.after(_t("Karanlıktan fırlayıp Yahya'nın bileğini yakalıyorsun. Atlı gecede kayboluyor. Paket yere düşüyor: senin ve annenin mektuplarının suretleri, bir de Manisa'ya yazılmış bir not.\n\nYahya titriyor. Yarın selamlıkta bu işi çözmelisin."), r2);
    }, 16),
    { text: _t("Gölgede kal, izle"), disabled: !meets(T("gozlem"), 14), reason: !meets(T("gozlem"), 14) ? needWord(_t("Gözlem"), 14, T("gozlem")) : "", fn: async () => {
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
  ], { yap: async o => {
    const iz = o.nasil === "izle";
    const r2 = await sc.run({ title: iz ? _t("Yahya'yı izliyorsun") : _t("Yahya'yı yakalıyorsun"), minutes: iz ? 20 : 10, kind: iz ? "zihinsel" : "bedensel", mental: 3, physical: iz ? 1 : 3, traits: o.tr });
    set("casus", 3, { nasil: o.nasil }); kendiEtki({ ...o, tr: null });
    kendiSonuc(sc, o.r, r2);
  } }));
}

async function casus3(sc) {
  const caught = arc("casus").nasil === "yakala";
  const r = await sc.run({ title: _t("Yahya'yla yüzleşiyorsun"), minutes: 20, kind: "sosyal", mental: 4, physical: 0, traits: { siyasi: .4, sosyal: .3 } });
  sc.setText(withGains((caught
    ? _t("Yahya selamlığın köşesinde diz çökmüş; kâtip Mehmed Efendi başında, yüzü kül gibi. \"Şehzadem, bu çocuğu ben yetiştirdim… Bilmiyordum, yemin ederim.\"")
    : _t("Yahya kâtibin yanında defter yazıyor; seni görünce gülümseyerek eğiliyor. Tahtanın altındaki keseyi önüne koyduğunda gülümsemesi donuyor, kalem elinden düşüyor."))
    + _t("\n\nYahya ağlıyor: \"Manisa'dan bir ağa geldi, şehzadem. 'Sadece mektupları göster,' dedi, 'kimseye zararı yok.' Anam hasta, akçeye ihtiyacım vardı…\"\n\nNe yapacaksın?"), r));
  sc.setChoices(kendiSoz("casus3", sc, [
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
          sc.after(_t("\"Mektupları göstermeye devam edeceksin. Ama hangisini, ne zaman, ben söyleyeceğim. Manisa ne isterse önce bana gelirsin.\"\n\nYahya ağlayarak elini öpüyor. Artık Manisa'nın kulağı senin ağzın."));
        } }
      : { text: _t("Onu kendi adamın yap…"), disabled: true, reason: _t("Siyasi bilgin yetmiyor.") + " " + needWord(_t("Siyasi bilgi"), 12, T("siyasi")) },
    { text: _t("Affet; bir daha yapmasın"), fn: () => {
      set("casus", 4, { son: "af" }); c().casus_af = 1;
      growTrait("sosyal", .5); changeRel("anne", "guven", -1);
      journal(_t("Kâtibin çırağı Yahya'yı affettin. Bir daha yapmayacağına yemin etti."), "olay", ["casus"]);
      sc.after(_t("\"Anana ilaç al,\" diyorsun ve keseyi geri veriyorsun. \"Bir daha olursa seni ben bile kurtaramam.\" Yahya yere kapanıyor.\n\nAffetmek kolay değildi. Doğru muydu, zaman gösterecek."));
    } },
  ], { yap: o => { set("casus", 4, { son: o.son }); c()["casus_" + o.son] = 1; kendiEtki(o); kendiSonuc(sc, o.r); } }));
}

// ============================================================ Çırak Ali'nin borcu
hooks.aliHal = () => { const a = arc("ali"); return a.st === 0 && dayIndex() >= 2 ? "agliyor" : a.st === 1 && gap("ali", 2) ? "bekliyor" : ""; };   // resimde de öyle durur (kimvar.js)
sceneExtras.push((sc, place) => {
  if (place !== "bahce" || !isBetween(420, 1080)) return null;
  const a = arc("ali");
  const hal = hooks.aliHal();
  if (hal === "agliyor") return { text: _t("Çırak Ali bir köşede ağlıyor"), fn: () => ali1(sc), main: true };
  if (hal === "bekliyor") return { text: _t("Çırak Ali seni bekliyor"), fn: () => ali2(sc), main: true };
  return null;
});

async function ali1(sc) {
  const r = await sc.run({ title: _t("Ali'nin yanına gidiyorsun"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2 } });
  sc.setText(withGains(_t("Çırak Ali nar ağacının arkasında ağlıyor:\n\n\"Çarşıda zar attım, şehzadem. Kara Mahmud'a kırk akçe borçlandım. Cumaya kadar ödemezsem ustama söyleyecek, bir de dövecek.\" Burnunu çekiyor. \"Ustam beni kovar.\""), r));
  sc.setChoices(kendiSoz("ali1", sc, [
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
      sc.after(_t("Yusuf Usta'yı çağırıyorsun. Usta kızarıp Ali'nin kulağını çekiyor, sonra kesesini açıyor: \"Borcu ben öderim, ama bütün kuyuları sen temizleyeceksin!\" Sana dönüyor: \"Sağ olun, şehzadem.\""));
    } },
    brave(_t("Kara Mahmud'la ben konuşurum (30 dk)"), async () => {
      const r2 = await sc.run({ title: _t("Kara Mahmud'la konuşuyorsun"), minutes: 30, kind: "sosyal", mental: 3, physical: 2, traits: { cesaret: .6, siyasi: .2 } });
      set("ali", 1, { yol: "zarci" }); addItibar(1, _t("Zarcıya dikildin:"));
      journal(_t("Çarşıda zarcı Kara Mahmud'a dikildin; Ali'nin borcunu sildirdin."), "olay", ["ali"]);
      sc.after(_t("Kara Mahmud'u çarşı girişinde buluyorsun: iri, yüzü yara izli. Kim olduğunu duyunca sırıtması donuyor. \"Hileli zarla çocuk dolandırdığını kadı duyarsa?\" Adam borcu siliyor.\n\nAli sevinçten ne diyeceğini bilmiyor."), r2);
    }, 15),
    { text: _t("\"Bu senin derdin, Ali.\""), small: true, fn: () => { set("ali", 1, { yol: "yok" }); sc.after(_t("Ali başını eğiyor. \"Haklısınız, şehzadem.\" Giderken arkandan hıçkırığını duyuyorsun.")); } },
  ], { yap: async o => {
    const guc = !!o.tr.kuvvet;
    const r2 = await sc.run({ title: _t("Ali'nin borcunu çözüyorsun"), minutes: 30, kind: guc ? "bedensel" : "sosyal", mental: 3, physical: guc ? 8 : 2, traits: o.tr });
    set("ali", 1, { yol: o.yolu }); kendiEtki({ ...o, tr: null });
    kendiSonuc(sc, o.r, r2);
  } }));
}

async function ali2(sc) {
  const a = arc("ali");
  const r = await sc.run({ title: _t("Ali'yle konuşuyorsun"), minutes: 10, kind: "sosyal", mental: 0, physical: 0, traits: { sosyal: .2 } });
  set("ali", 2);
  let t;
  if (a.yol === "ode") {
    S.w.inv.lale = (S.w.inv.lale || 0) + 1; learn("yusuf_nar"); changeRel("bostanci", "sevgi", 3);
    t = _t("Ali heybene küçük bir kese sıkıştırıyor. \"Ustamın İstanbul lalelerinden, şehzadem. Ustam kızmadı, 'Şehzade iyi adammış,' dedi. Size o yolladı.\"\n\nHeybene bir kese lale soğanı girdi.");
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

// ============================================================ selamlık: kâtibin çırağı Yahya ve zar
// Yahya selamlıkta kâtibin yanında defter yazar. Casus olduğu anlaşılmadan önce sözlerinde küçük ipuçları vardır.
const yahyaHere = () => { const a = arc("casus"); return !(a.st >= 4 && (a.son === "teslim" || a.nasil === "kacti")); };
sceneExtras.push((sc, place) => {
  if (place !== "baba" || !isBetween(480, 1080) || !yahyaHere()) return null;
  const dun = (S.w.flags || {}).yahya_gun === dayIndex();
  return { text: _t("Kâtibin çırağı Yahya ile konuş (10 dk)"), fn: () => yahyaTalk(sc), small: true, disabled: dun, reason: dun ? _t("Yahya bugün defterine gömüldü. Yarın yine konuşursunuz.") : "" };
});
async function yahyaTalk(sc) {
  const a = arc("casus");
  const r = await sc.run({ title: _t("Kâtibin çırağı Yahya ile konuşuyorsun"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { gozlem: .2, sosyal: .1 } });
  (S.w.flags = S.w.flags || {}).yahya_gun = dayIndex(); addCounter("yahya_konus");
  let lines;
  if (a.st >= 4 && a.son === "cift") lines = [_t("Yahya kalemini bırakmadan fısıldıyor: \"Manisa'dan yeni mektup gelmedi, şehzadem. Gelince ilk size getiririm.\""), _t("Yahya göz kırpıyor: \"Dün Manisa'ya sizin istediğiniz mektubu gönderdim. Ağa hiç şüphelenmedi.\"")];
  else if (a.st >= 4 && a.son === "af") lines = [_t("Yahya önünde eğiliyor: \"Anam iyileşiyor, şehzadem. Her namazda size dua ediyor.\""), _t("Yahya hiç başını kaldırmadan yazıyor. \"Bir daha yanlış yapmayacağım, şehzadem. Söz verdim.\"")];
  else if (a.st >= 2) lines = [_t("Yahya seni görünce kalemini düşürüyor. \"Şehzadem… bir emriniz mi var?\" Elleri titriyor."), _t("Yahya mürekkebi karıştırıyor, sana bakmıyor. \"Mehmed Efendi bugün çok iş verdi, şehzadem. Gece de yazacağım.\"")];
  else lines = [
    _t("Yahya sesini alçaltıyor: \"Mehmed Efendi'nin yeninde bir çift zar var, şehzadem. Öğleden sonra, kapı tenhalaşınca çıkarır. Benden duymadınız.\""),
    _t("Yahya kalemini açıyor: \"Mehmed Efendi'nin yazısını taklit etmeyi öğreniyorum, şehzadem. Bir gün ben de divan kâtibi olacağım.\""),
    _t("Yahya'nın gözleri kızarmış. \"Dün gece geç yattım, şehzadem. Mumlar bitmeden işi bitirmem gerekti.\""),
    _t("Yahya'nın belinde yeni bir ipek kuşak var; pahalı görünüyor. \"Anamdan hediye,\" diyor, gözlerini kaçırarak."),
    _t("Yahya iç çekiyor: \"Anam aşağı mahallede hasta yatıyor, şehzadem. Hekimin ilacı çok pahalı.\""),
  ];
  const n = counter("yahya_konus");
  sc.after(lines[(n - 1) % lines.length], r);
}

sceneExtras.push((sc, place) => {
  if (place !== "baba" || !isBetween(720, 1080)) return null;
  const played = (S.w.flags || {}).zar_gun === dayIndex();
  return { text: _t("Kâtiple zar at"), fn: () => zarOyunu(sc), small: true,
    disabled: played || akce() < 5, reason: played ? _t("Bugün oynadın. Kâtip işine dönmek istiyor.") : akce() < 5 ? _t("Ortaya koyacak 5 akçen yok.") : _t("Kumar yasaktır. Biri görürse itibarın düşer.") };
});
async function zarOyunu(sc) {
  (S.w.flags = S.w.flags || {}).zar_gun = dayIndex();
  const g = await playZar({ purse: akce(), risk: 0.24 });
  if (!g.hands && !g.caught) { S.w.flags.zar_gun = -1; return sc.after(_t("Zarlar yeniden yene giriyor. Kâtip omuz silkiyor: \"Belki başka gün, şehzadem.\"")); }
  if (g.net > 0) earn(g.net, _t("Zarda kazandın:")); else if (g.net < 0) pay(-g.net);
  let text = g.net > 0 ? _t("Kâtip akçeleri homurdanarak önüne itiyor: \"Talih sizden yana, şehzadem.\"") : g.net < 0 ? _t("Kâtip akçeleri kesesine atıyor, gülümsüyor: \"Bir dahakine, şehzadem.\"") : _t("Ne kazandın ne kaybettin. Kâtip zarları yenine sokuyor.");
  if (g.caught) {
    addItibar(-3, _t("Zar oynarken yakalandın:"));
    journal(_t("Selamlıkta kâtiple zar oynarken kethüda Bayram Ağa sizi gördü. Kumar oynayan şehzadenin adı saraya yayıldı."), "olay", ["katip"]);
    text = _t("Kapıda kethüda Bayram Ağa duruyor. Önce zarlara, sonra sana bakıyor: \"Kumar yasaktır, şehzadem. Bunu duyan ne der?\" Kâtip kıpkırmızı oluyor.") + "\n\n" + text;
  }
  const r = await sc.run({ title: _t("Zarları toplayıp kalkıyorsunuz"), minutes: 5 + g.hands * 3, kind: "sosyal", mental: 1, physical: 0, traits: { cesaret: .1 } });
  sc.after(text, r);
}
