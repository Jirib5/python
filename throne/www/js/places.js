// Saraydaki mekânların sahneleri: odan, annenin dairesi, hamam, ders, kütüphane, talim, ahır, avlu, selamlık.
import { C, CHAR, PLACES, BOOKS, TRAITS } from "./config.js";
import { S, R, hooks, mod, dayIndex, dayPart, isBetween, journal, flag, setFlag, counter, addCounter } from "./state.js";
import {
  changeRel, mood, placeNow, availableNow, fatherAway, addFatigue, growTrait,
  rest, restBlock, sleep, sleepBlock, sleepOptions, efficiency,
} from "./sim.js";
import { fmtTime, num1, pick, weekday } from "./util.js";
import { modal } from "./ui.js";
import { SCENES, makeScene, withGains, gainsText, giftChoice } from "./scenes.js";
import { MAP_PEOPLE } from "./config.js";
import { has, take, earn, pay, akce, BOOK_ITEMS } from "./shop.js";
import { showTab } from "./ui.js";
import { drawPlace } from "./placeart.js";
import { archery } from "./minigame.js";
import { writeLetter, RECIPIENTS, TONES } from "./letters.js";

const ch = () => S.w.chapter;
const c = () => S.w.counters;
const here = (id, loc) => placeNow(id) === loc && availableNow(id);
const tired = () => S.p.physical >= 85 ? "Bunun için fazla yorgunsun. Biraz dinlen ya da uyu." : "";

// Ortak: mekân sahnesi iskeleti. menu() her işten sonra seçenekleri yeniler.
function placeScene(id, def) {
  const pl = PLACES[id];
  let closing = false;
  const sc = makeScene({ title: pl.name, draw: (ctx, w, h, m) => drawPlace(ctx, w, h, m, id), ...def });
  sc.menu = () => {
    if (closing) return;
    const list = def.choices().filter(Boolean);
    const g = giftChoice(sc, MAP_PEOPLE.filter(p => here(p, id) && p !== "baba"), sc.menu);
    if (g) list.push(g);
    list.push({ text: id === "oda" ? "Saraya çık" : "Ayrıl", fn: sc.leave, small: true });
    sc.setChoices(list);
  };
  sc.after = (text, r) => { sc.setText(r ? withGains(text, r) : text); sc.menu(); };
  sc.onMinute = () => {
    if (sc.busy || closing || !pl.hours) return;
    if (!isBetween(pl.hours[0], pl.hours[1])) {
      closing = true;
      sc.setText(pl.name + " kapanıyor. Görevliler kandilleri söndürüp seni nazikçe dışarı uğurluyor.");
      sc.setChoices([{ text: "Ayrıl", fn: sc.leave }]);
    }
  };
  sc.enter = () => { S.p.loc = id; sc.setText(def.intro()); sc.menu(); };
  return sc;
}

// ============================================================ odan
SCENES.oda = () => {
  const sc = placeScene("oda", {
    intro: () => {
      const m = mod();
      if (m < 360 || m >= 1260) return "Odan karanlık; yalnızca kandilin titrek ışığı yanıyor. Pencereden kalenin siluetini görüyorsun.";
      return "Odan derli toplu. Yazı masanda kalemlerin ve divitin duruyor; pencereden Kütahya kalesi görünüyor.";
    },
    choices: () => {
      const s = sleepBlock(), r = restBlock(10);
      const sentToday = flag("mektup_yazildi");
      return [
        { text: "Mektup yaz (30 dk)", fn: letter, disabled: sentToday, reason: sentToday ? "Bugün zaten bir mektup gönderdin. Ulak yarın yine gelir." : "" },
        { text: "Pencereden kaleyi seyret (10 dk)", fn: windowLook },
        { text: "Sedire uzan (10 dk)", fn: () => restNow(), disabled: !!r, reason: r },
        { text: "Yatağa yat", fn: bed, disabled: !!s, reason: s },
      ];
    },
  });
  async function windowLook() {
    const r = await sc.run({ title: "Pencereden bakıyorsun", minutes: 10, kind: "sakin", mental: -2, physical: 0, traits: { gozlem: .2, sabir: .1 } });
    const m = mod();
    let t = m < 420 ? "Şafak kalenin burçlarını pembeye boyuyor. Aşağıda çarşının ilk dumanları yükseliyor."
      : m < 1080 ? "Kale tepesinin eteklerinde çömlekçilerin fırınları tütüyor. Kütahya'nın çinileri bütün memlekete gider."
      : "Gün batıyor. Kalenin üstünde ilk yıldızlar beliriyor; şehrin ezan sesleri birbirine karışıyor.";
    if (ch() === 2) t += " Batıya giden yola bakıyorsun. Baban o yoldan mı gitti?";
    sc.after(t, r);
  }
  async function restNow() { await rest(10); sc.after("Sedire uzanıp gözlerini kapadın. Biraz toparlandın."); }
  function bed() {
    const acts = sleepOptions().map((o, i) => ({ text: o.text, main: i === 0, fn: async () => { await sleep(o.minutes); sc.after("Uyandın. Odana sabahın ışığı doluyor."); } }));
    acts.push({ text: "Vazgeç", small: true });
    modal("Ne kadar uyuyacaksın?", "Uyurken saat hızla akar. İstersen erken kalkabilirsin.", acts);
  }
  function letter() {
    sc.setText("Kime yazacaksın? Mektup ulakla gider; cevabın gelmesi birkaç gün sürer.");
    sc.setChoices([
      ...Object.keys(RECIPIENTS).map(to => ({ text: RECIPIENTS[to], fn: () => tone(to) })),
      { text: "Vazgeç", fn: () => sc.after("Kalemi bıraktın."), small: true },
    ]);
  }
  function tone(to) {
    sc.setText("Mektubun nasıl olsun?");
    sc.setChoices([
      ...Object.keys(TONES).map(k => ({ text: TONES[k], fn: () => write(to, k) })),
      { text: "Vazgeç", fn: () => sc.after("Kalemi bıraktın."), small: true },
    ]);
  }
  async function write(to, k) {
    const r = await sc.run({ title: "Mektup yazıyorsun", minutes: 30, kind: "zihinsel", mental: 3, physical: 0, traits: { sosyal: .4, bilgi: .2 } });
    const fast = take("ulak");
    writeLetter(to, k, fast); setFlag("mektup_yazildi");
    const name = to === "murad" ? "ağabeyin Murad'a" : "ablan İsmihan'a";
    sc.after("Mektubunu " + name + " yazıp mühürledin. " + (fast ? "Atlı ulak menzil atlarıyla hemen yola çıktı; cevap bir iki günde gelir." : "Ulak yarın sabah yola çıkacak; cevap birkaç gün içinde gelir. (Çarşıdan atlı ulak tutarsan daha hızlı gider.)"), r);
  }
  return sc;
};

// ============================================================ annenin dairesi
SCENES.anne = () => {
  const sc = placeScene("anne", {
    intro: () => {
      if (!here("anne", "anne")) return "Annenin dairesi sessiz. Bir cariye annenin dinlendiğini, şimdi görüşemeyeceğini fısıldıyor.";
      const m = mood("anne");
      let t = "Annen Nurbanu sedirinde oturmuş, önünde mektuplar ve hesap defterleri.";
      if (m === "neseli") t += " Seni görünce yüzü aydınlanıyor.";
      else if (m === "endiseli") t += " Kaşları çatık; seni görünce zorla gülümsüyor.";
      else t += " Başını kaldırıp sana yer gösteriyor.";
      if (S.w.dinner === "bekliyor" && mod() < C.DINNER_START) t += "\n\nAkşam sofrası 19:00'da burada kurulacak.";
      return t;
    },
    choices: () => {
      const ok = here("anne", "anne");
      const talked = flag("anne_sohbet");
      const list = [{ text: "Annenle sohbet et (20 dk)", fn: talk, disabled: !ok || talked, reason: !ok ? "Annen şu an görüşemiyor." : talked ? "Bugün annenle zaten uzun uzun konuştun." : "" }];
      if (ok && ch() === 2 && !c().ipucu_anne) list.push({ text: "Babamı sor (10 dk)", fn: askFather });
      if (ok && ch() === 3 && !c().anne_haber) list.push({ text: "Annenin yanına otur, onu dinle (30 dk)", fn: listen, main: true });
      return list;
    },
  });
  const TOPICS = [
    ["Annen sana Manisa'daki yıllarını anlatıyor: ağabeyin Murad'ın doğduğu sarayı, bahçedeki büyük çınarı. \"Sen orada doğdun,\" diyor, \"ama hatırlamazsın.\"", "Annen Manisa yıllarını anlattı."],
    ["Annen hesap defterini kapatıyor: \"Harem bir devlet gibidir, oğlum. Kimin ne istediğini bilmezsen, kimin ne yapacağını da bilemezsin.\"", "Annen haremin düzeninden söz etti."],
    ["Annen İsmihan'dan gelen eski bir mektubu okuyor sana. Ablanın İstanbul'daki konağını, Paşa'nın uzun yokluklarını anlatıyor.", "Annen ablan İsmihan'ın mektubunu okudu."],
    ["Annen ellerini tutuyor: \"Sen yumuşak kalpli çocuksun. Bu iyi; ama sarayda herkes senin kadar iyi niyetli değil.\"", "Annen seni sarayın insanlarına karşı uyardı."],
  ];
  async function talk() {
    const r = await sc.run({ title: "Annenle sohbet ediyorsun", minutes: 20, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .5, siyasi: .2 } });
    setFlag("anne_sohbet");
    const tp = TOPICS[counter("anne_sohbet_n") % TOPICS.length]; addCounter("anne_sohbet_n");
    changeRel("anne", "sevgi", 2); changeRel("anne", "guven", 1);
    journal(tp[1], "aile", ["anne"]);
    sc.after(tp[0], r);
  }
  async function askFather() {
    const r = await sc.run({ title: "Annene babanı soruyorsun", minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { siyasi: .3 } });
    c().ipucu_anne = 1; changeRel("anne", "guven", 2);
    journal("Annen, o gece gelen mektubun enişten Sokollu Paşa'dan, yani ordudan geldiğini söyledi. Fazlasını söylemedi.", "duyulan", ["ipucu"]);
    sc.after("Annen bir süre susuyor, sonra cariyeleri dışarı gönderiyor. Fısıltıyla: \"O gece gelen mektup enişten Sokollu Paşa'dandı. Ordudan. Gerisini sorma; baban dönünce öğrenirsin.\"\n\nİpucu: mektup ordudan geldi.", r);
  }
  async function listen() {
    const r = await sc.run({ title: "Annenle oturuyorsun", minutes: 30, kind: "sosyal", mental: 2, physical: 0, traits: { siyasi: .6, sosyal: .3 } });
    addCounter("anne_haber"); changeRel("anne", "sevgi", 3); changeRel("anne", "guven", 3);
    journal("Annen yeni düzeni anlattı: yakında İstanbul'a, Yeni Saray'a geçeceksiniz. Ağabeyin Murad artık tahtın varisi. Ona sadık kalmanı ve dilini tutmanı istedi.", "aile", ["taht"]);
    sc.after("Annen elini avucuna alıyor. \"Yakında hepimiz İstanbul'a, Yeni Saray'a geçeceğiz. Baban artık padişah, ağabeyin Murad onun varisi.\"\n\nBir an duruyor, sesi titriyor: \"Hanedanın kanunları serttir, oğlum. Ağabeyine sadık ol, kimseye onun aleyhine söz verme. Ne olursa olsun önce bana gel.\"", r);
  }
  return sc;
};

// ============================================================ hamam
SCENES.hamam = () => {
  const sc = placeScene("hamam", {
    intro: () => "Kubbenin yıldız biçimli ışık gözlerinden buhar yükseliyor. Kurnalardan sıcak su akıyor; tellak seni bekliyor.",
    choices: () => {
      const done = flag("hamam");
      return [
        { text: "Tellakla yıkan ve dinlen (45 dk, 5 akçe)", fn: bathe, disabled: done || akce() < 5, reason: done ? "Bugün zaten hamama girdin." : akce() < 5 ? "Tellağın bahşişi için 5 akçe gerekiyor." : "" },
        { text: "Göbek taşında terle (15 dk)", fn: sweat },
      ];
    },
  });
  async function bathe() {
    if (!pay(5)) return sc.menu();
    const r = await sc.run({ title: "Yıkanıyorsun", minutes: 45, kind: "sakin", mental: -10, physical: -30, traits: { sabir: .2 } });
    setFlag("hamam"); S.p.health = Math.min(100, S.p.health + 2);
    journal("Hamamda yıkandın; yorgunluğun büyük ölçüde geçti.", "beden");
    sc.after("Sıcak su omuzlarından akıp gidiyor. Tellak sırtını keseliyor, sonra serin soğuklukta şerbet içiyorsun. Bedenin hafifledi.", r);
  }
  async function sweat() {
    const r = await sc.run({ title: "Terliyorsun", minutes: 15, kind: "sakin", mental: -3, physical: -4, traits: {} });
    sc.after("Sıcak mermerin üstüne uzanıp kubbedeki ışık gözlerini sayıyorsun. On yedi tane.", r);
  }
  return sc;
};

// ============================================================ ders odası
const LESSONS = [
  { id: "arapca", name: "Arapça ve Kur'an", traits: { bilgi: 1.2, sabir: .5 }, text: ["Hoca Sinan Efendi Arapça sarf kurallarını tahtaya yazdırıyor. Fiillerin çekimleri kafanda dönüp duruyor.", "Bugün Kur'an'dan bir sure okuyup anlamını konuşuyorsunuz. Hoca okuyuşunu düzeltiyor."] },
  { id: "tarih", name: "Tarih", traits: { siyasi: 1, bilgi: .7 }, text: ["Hoca, Osman Gazi'nin rüyasını ve Söğüt'ten çıkan beyliği anlatıyor.", "Bugünün konusu Fatih'in İstanbul'u alışı. Hoca topların döküldüğü yeri haritada gösteriyor.", "Hoca Yavuz Sultan Selim'in Mısır seferini anlatıyor; deden Süleyman'ın babası."] },
  { id: "siir", name: "Şiir ve hat", traits: { bilgi: .6, sabir: .8, sosyal: .2 }, text: ["Hoca bir gazelin vezinini çözdürüyor, sonra senden bir beyit yazmanı istiyor.", "Kamış kalemle harfleri çiziyorsun; hoca elif'in nasıl dik durması gerektiğini gösteriyor."] },
];
SCENES.ders = () => {
  const sc = placeScene("ders", {
    intro: () => {
      if (!here("hoca", "ders")) return "Ders odası boş. Rahlelerin üstünde kitaplar duruyor. Hoca Sinan Efendi sabahları burada ders verir (07:30–12:00).";
      const m = mood("hoca");
      return "Hoca Sinan Efendi rahlesinin başında. " + (m === "sert" ? "Bugün yüzü asık; tembelliğe tahammülü olmayacak gibi." : m === "dalgin" ? "Gözlüğünün üstünden pencereye bakıyor, düşünceli." : "Seni görünce ak sakalını sıvazlayıp gülümsüyor.");
    },
    choices: () => {
      const ok = here("hoca", "ders"), friday = weekday(dayIndex()) === "Cuma";
      const list = LESSONS.map(l => {
        const done = flag("ders_" + l.id);
        const reason = !ok ? "Hoca şu an burada değil." : friday ? "Cuma günleri ders yapılmaz." : done ? "Bu dersi bugün yaptın." : "";
        return { text: l.name + " dersi (60 dk)", fn: () => lesson(l), disabled: !!reason, reason: reason && (l === LESSONS[0] || done) ? reason : "" };
      });
      if (ok && ch() === 3 && !c().hoca_haber) list.push({ text: "Hocana yeni düzeni sor (20 dk)", fn: askNew });
      if (ok && !flag("hoca_soru")) list.push({ text: "Hocana bir soru sor (15 dk)", fn: ask, small: true });
      return list;
    },
  });
  async function lesson(l) {
    const sert = mood("hoca") === "sert", traits = {};
    for (const k in l.traits) traits[k] = l.traits[k] * (sert ? 1.25 : 1);
    const r = await sc.run({ title: l.name + " dersi", minutes: 60, kind: "zihinsel", mental: sert ? 9 : 7, physical: 0, traits });
    setFlag("ders_" + l.id); addCounter("ders_toplam"); changeRel("hoca", "sevgi", 1);
    let t = pick(l.text);
    if (r.efficiency < 0.6) { t += "\n\nGözlerin kapanıyor; hoca sesini yükseltiyor: \"Uykusuz gelme derse!\""; changeRel("hoca", "saygi", -1); }
    else if (sert) t += "\n\nHoca bugün hiçbir hatanı affetmiyor. Yorucu ama çok şey öğrendin.";
    journal(l.name + " dersine girdin.", "olay", ["ders"]);
    sc.after(t, r);
  }
  async function ask() {
    const r = await sc.run({ title: "Hocana soru soruyorsun", minutes: 15, kind: "zihinsel", mental: 1, physical: 0, traits: { merak: .4, bilgi: .2 } });
    setFlag("hoca_soru");
    const t = ch() === 2
      ? "\"Hocam, bir şehzade sancağını izinsiz bırakabilir mi?\" Hoca uzun süre susuyor. \"Ancak padişahın emriyle… ya da çok büyük bir hâl olduğunda.\" Bakışlarını kaçırıyor."
      : pick(["\"Hocam, Zigetvar neresi?\" Hoca haritayı açıp Tuna'nın ötesini gösteriyor: \"Macar diyarında, bataklıklar içinde bir kale.\"", "\"Hocam, bir padişah neden sefere kendisi çıkar?\" \"Çünkü asker padişahını görmek ister, oğlum. Orduyu bir arada tutan budur.\""]);
    sc.after(t, r);
  }
  async function askNew() {
    const r = await sc.run({ title: "Hocanla konuşuyorsun", minutes: 20, kind: "zihinsel", mental: 2, physical: 0, traits: { siyasi: .8, bilgi: .3 } });
    addCounter("hoca_haber"); changeRel("hoca", "guven", 2);
    journal("Hoca Sinan Efendi, Fatih'in kanunnamesinden ve şehzadelerin kaderinden çekinerek söz etti. Seni sabırlı ve sadık olmaya çağırdı.", "olay", ["taht"]);
    sc.after("Hoca kapıyı kapatıyor. \"Fatih Sultan Mehmed'in kanunnamesini okuduk, hatırlar mısın? Nizam-ı âlem için…\" Cümlesini bitirmiyor.\n\n\"Sen ilmine sarıl, oğlum. Ağabeyine sadık ol, kimsenin hevesine alet olma. Allah ömür verirse, kalemle de devlete hizmet edilir.\"", r);
  }
  return sc;
};

// ============================================================ kütüphane
SCENES.kutuphane = () => {
  const sc = placeScene("kutuphane", {
    intro: () => "Raflarda deri ciltli yazmalar, pencere önünde okuma rahleleri. Mürekkep ve eski kâğıt kokusu." + (here("hoca", "kutuphane") ? " Hoca Sinan Efendi köşede bir kitaba gömülmüş." : "") + "\n\nÇarşıdan aldığın kitaplar da burada rafına konur.",
    choices: () => [...BOOKS, ...BOOK_ITEMS.filter(b => has(b.id))].map(b => {
      const h = S.w.books[b.id] || 0, done = h >= b.hours;
      return { text: done ? b.name + " (bitti)" : b.name + " oku (60 dk) · " + Math.floor(h) + "/" + b.hours + " saat", fn: () => read(b), disabled: done };
    }),
  });
  async function read(b) {
    const before = S.w.books[b.id] || 0;
    const traits = {}; for (const k in b.traits) traits[k] = b.traits[k] * .35;
    const r = await sc.run({ title: b.name + " okuyorsun", minutes: 60, kind: "zihinsel", mental: 6, physical: 0, traits });
    const now = Math.min(b.hours, before + Math.max(.5, r.efficiency));
    S.w.books[b.id] = now;
    hooks.sound("page");
    let t = b.info;
    if (now >= b.hours) {
      for (const k in b.traits) growTrait(k, b.traits[k]);
      journal(b.done, "olay", ["kitap"]);
      earn(10, "Hoca Sinan Efendi kitabı bitirdiğini duyup ödül gönderdi:");
      t = b.done + "\n\nKitabı bitirmek sana kalıcı bir kazanç sağladı.";
      if (b.id === "siyer") changeRel("hoca", "sevgi", 3);
    } else if (r.efficiency < .75) t += "\n\nYorgunsun; satırlar gözünün önünde kayıyor. Bu kez az ilerleyebildin.";
    sc.after(t, r);
  }
  return sc;
};

// ============================================================ talim meydanı
SCENES.talim = () => {
  let mini = false;
  const sc = placeScene("talim", {
    intro: () => here("ferhad", "talim")
      ? "Toz kalkan meydanda sipahi çocukları ok atıyor. Ferhad Ağa kollarını kavuşturmuş, seni bekliyor: \"Gel bakalım şehzadem, bugün ne çalışacağız?\""
      : "Meydan şu an boş. Hedefler duvar dibinde duruyor. Ferhad Ağa sabahları ve ikindiden sonra burada olur.",
    choices: () => {
      const t = tired(), f = here("ferhad", "talim");
      return [
        { text: "Ok at: 5 ok (20 dk)", fn: shoot, disabled: !!t, reason: t || "En iyi puanın: " + S.w.best.archery + " / 50" },
        { text: "Ferhad Ağa ile kılıç talimi (40 dk)", fn: sword, disabled: !f || !!t, reason: !f ? "Ferhad Ağa şu an meydanda değil." : "" },
        { text: "Meydanda koş (20 dk)", fn: run, disabled: !!t },
      ];
    },
  });
  const baseDraw = sc.draw;
  sc.draw = (...a) => { if (!mini) baseDraw(...a); };
  async function shoot() {
    mini = true; sc.busy = true;
    sc.setText("Yayı ger, nişangâh hedefin ortasına geldiğinde bırak. Rüzgâra dikkat et.\n\nResme dokun ya da boşluk tuşuna bas.");
    sc.setChoices([]);
    const res = await archery(document.getElementById("art"), {
      skill: S.p.traits.askeri + (has("yay") ? 20 : 0), wind: has("oklar") ? 0.45 : 1, m: mod(),
      onShot: s => hooks.sound(s.score ? "hit" : "bow"),
    });
    mini = false; sc.busy = false;
    const score = res.score, best = S.w.best.archery;
    if (score > best) S.w.best.archery = score;
    addCounter("ok_toplam");
    const r = await sc.run({ title: "Okları topluyorsun", minutes: 20, kind: "bedensel", mental: 2, physical: 5, traits: { askeri: .3 + score / 50 * 1.2, sabir: .2 } });
    let t = "Beş oktan " + score + " puan aldın.";
    if (score > best && best > 0) t += " Bu senin en iyi atışın!";
    if (here("ferhad", "talim")) t += score >= 35 ? " Ferhad Ağa başını sallıyor: \"Bu el, dedenizin okçularına layık.\"" : score >= 20 ? " Ferhad Ağa: \"Fena değil. Nefesini tut, öyle bırak.\"" : " Ferhad Ağa gülümsüyor: \"Ok gözle değil, sabırla atılır, şehzadem.\"";
    if (score >= 35) changeRel("ferhad", "saygi", 2);
    if (here("ferhad", "talim") && score >= 30 && !flag("ok_odul")) {
      setFlag("ok_odul");
      const prize = score >= 40 ? 20 : 10;
      earn(prize, "Ferhad Ağa'nın talim ödülü:");
      t += " Kesesinden " + prize + " akçe çıkarıp avucuna koyuyor: \"Bugünün ödülü.\"";
    }
    journal("Talim meydanında ok attın: " + score + " puan.", "olay", ["talim"]);
    sc.after(t, r);
  }
  // Kılıç: Ferhad'ın duruşunu oku, doğru karşılığı seç.
  const STANCES = [
    { text: "Ferhad Ağa kılıcını yukarı kaldırıyor, ağırlığı ön ayağında.", best: 1 },   // sert iniş → savun
    { text: "Ferhad Ağa geri çekiliyor, kılıcının ucu yere bakıyor.", best: 0 },        // açık → saldır
    { text: "Ferhad Ağa yana kayıyor, gözleri senin ayaklarında.", best: 2 },            // aldatma → bekle
  ];
  const MOVES = ["Saldır", "Savun", "Bekle ve gözle"];
  function sword() {
    let round = 0, hits = 0;
    const next = () => {
      if (round >= 3) return finish();
      const st = pick(STANCES); round++;
      sc.setText((round === 1 ? "Tahta kılıçları alıyorsunuz. Ferhad Ağa karşına geçiyor.\n\n" : "") + "Tur " + round + "/3. " + st.text);
      sc.setChoices(MOVES.map((m, i) => ({ text: m, fn: () => {
        const ok = i === st.best;
        if (ok) hits++;
        hooks.sound("hit");
        sc.addText("\n\n" + (ok ? "Hamlen yerinde! Ferhad Ağa'nın kılıcı boşa gidiyor." : "Ferhad Ağa hamleni okuyor; tahta kılıç omzuna dokunuyor."));
        setTimeout(next, 900);
      } })));
    };
    async function finish() {
      const r = await sc.run({ title: "Kılıç talimi", minutes: 40, kind: "bedensel", mental: 3, physical: 12, traits: { askeri: .6 + hits * .35, cesaret: .3 + hits * .1 } });
      changeRel("ferhad", "saygi", hits); changeRel("ferhad", "sevgi", 1);
      addCounter("kilic_toplam");
      const t = hits === 3 ? "Üç turun üçünde de doğru hamleyi buldun. Ferhad Ağa kılıcını indiriyor: \"Duruşu okumayı öğrenmişsin. Asıl kılıç budur.\""
        : hits === 2 ? "İki turu aldın. Ferhad Ağa omzuna vuruyor: \"Gözün açılıyor.\""
        : "Ferhad Ağa bugün seni terletti. \"Kılıcıma değil, duruşuma bak,\" diyor. \"Yukarı kalkan kılıç iner; geri çekilen adam açık verir; yana kayan aldatır.\"";
      sc.after(t, r);
    }
    next();
  }
  async function run() {
    const r = await sc.run({ title: "Koşuyorsun", minutes: 20, kind: "bedensel", mental: -1, physical: 8, traits: { askeri: .3, sabir: .2 } });
    sc.after("Meydanın çevresinde tur atıyorsun. Nefesin açılıyor, bacakların yanıyor.", r);
  }
  return sc;
};

// ============================================================ ahır
SCENES.ahir = () => {
  const sc = placeScene("ahir", {
    intro: () => {
      const b = S.w.horse.bond;
      return "Saman ve at kokusu. Kırat, gümüşe çalan kır atın, seni görünce " + (b >= 60 ? "kişneyip başını omzuna dayıyor." : b >= 40 ? "kulaklarını dikip sana dönüyor." : "huysuzca başını sallıyor.") + "\n\nKırat'la bağın: " + bondWord(b) + ".";
    },
    choices: () => {
      const fed = S.w.horse.fed === dayIndex(), t = tired();
      const list = [
        { text: "Kırat'ı tımar et ve yemle (20 dk)", fn: groom, disabled: fed, reason: fed ? "Kırat'ı bugün zaten tımar ettin." : "" },
        { text: "Kırat'a bin (45 dk)", fn: ride, disabled: !!t || !isBetween(420, 1080), reason: t || (!isBetween(420, 1080) ? "At binişi 07:00 ile 18:00 arasında." : "") },
      ];
      if (ch() === 2 && !c().ipucu_ahir) list.push({ text: "Seyis Hasan'a babanın atlarını sor (10 dk)", fn: askGroom });
      return list;
    },
  });
  async function groom() {
    const r = await sc.run({ title: "Kırat'ı tımar ediyorsun", minutes: 20, kind: "bedensel", mental: -2, physical: 3, traits: { binicilik: .3, sabir: .3 } });
    const oats = take("yulaf");
    S.w.horse.fed = dayIndex(); S.w.horse.bond = Math.min(100, S.w.horse.bond + (oats ? 8 : 4));
    sc.after("Kırat'ın yelesini tarayıp önüne " + (oats ? "taze yulaf" : "arpa") + " koyuyorsun. " + (oats ? "Yulafı görünce sevinçle kişniyor." : "Burnunu avucuna sürtüyor.") + " Bağın: " + bondWord(S.w.horse.bond) + ".", r);
  }
  async function ride() {
    const bond = S.w.horse.bond, k = (.6 + bond / 100) * (has("eyer") ? 1.3 : 1);
    const r = await sc.run({ title: "Kırat'la at sürüyorsun", minutes: 45, kind: "bedensel", mental: -3, physical: 9, traits: { binicilik: 1 * k, cesaret: .3 } });
    S.w.horse.bond = Math.min(100, bond + 2); addCounter("binis");
    let t = bond < 40 ? "Kırat bugün huysuz; iki kez seni üstünden atmaya yeltendi. Yine de dış avluda birkaç tur attınız."
      : pick(["Kırat'ı dış avlunun etrafında tırısa kaldırıyorsun. Rüzgâr yüzüne çarpıyor.", "Seyisle birlikte kale yamacına kadar çıkıyorsunuz. Aşağıda Kütahya ova gibi seriliyor.", "Kırat'la dörtnala bir tur atıyorsun; seyis arkandan bağırıyor ama içinden gülüyor."]);
    journal("Kırat'a bindin.", "olay", ["at"]);
    sc.after(t, r);
  }
  async function askGroom() {
    const r = await sc.run({ title: "Seyisle konuşuyorsun", minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2, gozlem: .3 } });
    c().ipucu_ahir = 1;
    journal("Seyis Hasan anlattı: baban en iyi yol atlarını aldırmış, yol boyunca menzillerde at değiştirecekmiş. Uzun ve çok acele bir yolculuk.", "duyulan", ["ipucu"]);
    sc.after("Seyis Hasan etrafına bakınıyor: \"Babanız en hızlı yol atlarını aldırdı, şehzadem. Menzil menzil at değiştirecekmiş. Bu kadar acele, ancak uzak ve çok önemli bir yere olur.\"\n\nİpucu: uzun ve acele bir yolculuk.", r);
  }
  return sc;
};
const bondWord = b => b >= 80 ? "çok güçlü" : b >= 60 ? "sıcak" : b >= 40 ? "gelişiyor" : "zayıf";

// ============================================================ avlu ve kapı
SCENES.avlu = () => {
  const sc = placeScene("avlu", {
    intro: () => {
      const m = mod();
      if (m < 360 || m >= 1260) return "Avlu karanlık. Kapı kapalı; muhafızlar meşale ışığında nöbet tutuyor.";
      return "Kapının önünde muhafızlar, avluda ulaklar, tüccarlar ve arzuhal getirenler. Saray burada dünyayla buluşuyor." + (isBetween(480, 1080) ? "\n\nSaray tüccarı Hacı Ömer sandıklarını açmış: kumaşlar, çiniler, kitaplar, şerbetler." : "");
    },
    choices: () => {
      const list = [{ text: "Kapıyı gözle (30 dk)", fn: watch }];
      if (isBetween(480, 1080)) list.push({ text: "Hacı Ömer'in sandıklarına bak", fn: () => { sc.leave(); showTab("carsi"); }, main: true });
      if (!flag("muhafiz")) list.push({ text: "Muhafızlarla konuş (15 dk)", fn: guards });
      return list;
    },
  });
  async function watch() {
    const r = await sc.run({ title: "Kapıyı gözlüyorsun", minutes: 30, kind: "sakin", mental: 1, physical: 1, traits: { gozlem: .6, siyasi: .2 } });
    const m = mod();
    const events = m < 360 || m >= 1260 ? ["Gece sessiz. Yalnızca nöbet değişimini görüyorsun."]
      : ["Bir çömlekçi, sarayın mutfağı için çini kâseler getiriyor. Muhafızlar sandıkları tek tek açıyor.",
        "Toz içinde bir ulak geliyor; mektubunu kâtibe verip hemen geri dönüyor.",
        "Köylüler arzuhal getirmiş. Kâtip onları sıraya diziyor, çoğunu yarına bırakıyor.",
        "Bir grup sipahi atlarını sulamak için avluya giriyor. Seni görünce selama duruyorlar."];
    const t = pick(events);
    journal("Avluda gözledin: " + t.charAt(0).toLocaleLowerCase("tr") + t.slice(1), "gozlem");
    sc.after(t, r);
  }
  async function guards() {
    const r = await sc.run({ title: "Muhafızlarla konuşuyorsun", minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .3, gozlem: .2 } });
    setFlag("muhafiz");
    let t;
    if (ch() === 2 && !c().ipucu_avlu) {
      c().ipucu_avlu = 1;
      journal("Kapı muhafızından duydun: baban gece batı kapısından çıkıp Bursa yoluna sapmış.", "duyulan", ["ipucu"]);
      t = "Genç bir muhafız sesini alçaltıyor: \"Babanız gece batı kapısından çıktı, şehzadem. Bursa yoluna saptılar. Bu kadarını gördüm, gerisini bilmem.\"\n\nİpucu: batıya, Bursa yoluna.";
    } else if (ch() === 3) t = "Muhafızlar heyecanlı: \"Padişahımız çok yaşa! Saray yakında İstanbul'a taşınacakmış diyorlar, şehzadem.\"";
    else t = pick(["Muhafızbaşı gülüyor: \"Bu kapıdan her gün yüz kişi geçer, şehzadem. Hepsinin bir derdi var.\"", "Muhafızlar seferden haber bekliyor. \"Zigetvar düştü mü acaba?\" diye soruyor biri; kimse bilmiyor."]);
    sc.after(t, r);
  }
  return sc;
};

// ============================================================ selamlık
SCENES.baba = () => {
  const sc = placeScene("baba", {
    intro: () => {
      if (!fatherAway()) return mod() < 600
        ? "Divan kurulmuş; sancağın beyleri babanın huzurunda. Kapıdaki çavuş seni durduruyor: \"Babanızın huzuruna çağrılmadan girilmez, şehzadem.\""
        : "Selamlığın kapısı kapalı. Çavuş eğiliyor: \"Babanız meşgul, şehzadem. Çağırırsa haber veririm.\"";
      if (ch() >= 3) return "Selamlıkta sandıklar hazırlanıyor. Kâtipler defterleri bağlıyor; herkes İstanbul'a taşınmanın telaşında.";
      return "Selamlık bomboş. Babanın minderi yerinde ama divan kurulmuyor. Yalnızca yaşlı kâtip Mehmed Efendi defterlerin başında.";
    },
    choices: () => {
      const list = [];
      if (!fatherAway() && mod() < 600) list.push({ text: "Divanı kapı aralığından dinle (20 dk)", fn: listen, disabled: flag("divan"), reason: flag("divan") ? "Bugün yeterince dinledin." : "" });
      if (fatherAway() && ch() === 2 && !c().ipucu_katip) list.push({ text: "Kâtiple konuş (15 dk)", fn: clerk });
      return list;
    },
  });
  async function listen() {
    const r = await sc.run({ title: "Divanı dinliyorsun", minutes: 20, kind: "zihinsel", mental: 3, physical: 0, traits: { siyasi: .8, gozlem: .3 } });
    setFlag("divan");
    sc.after(pick(["Beyler bir köyün vergisini tartışıyor. Baban kısa kesiyor: \"Reaya ezilmesin.\"", "Bir tımar davası görülüyor. İki sipahi aynı köyü istiyor; baban defterleri getirtiyor.", "Kütahya kadısı çarşıdaki narh fiyatlarını okuyor. Baban dikkatle dinliyor."]), r);
  }
  async function clerk() {
    const r = await sc.run({ title: "Kâtiple konuşuyorsun", minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { siyasi: .3, sosyal: .2 } });
    c().ipucu_katip = 1;
    journal("Kâtip Mehmed Efendi, babanın Üsküdar'a kadar menzillere haber gönderttiğini ağzından kaçırdı.", "duyulan", ["ipucu"]);
    sc.after("Kâtip Mehmed Efendi defterini kapatıyor. \"Bir şey bilmem, şehzadem…\" Sonra dayanamayıp fısıldıyor: \"Ama Üsküdar'a kadar bütün menzillere at hazır tutulsun diye ferman yazdım.\"\n\nİpucu: yol Üsküdar'a, yani İstanbul'un karşısına gidiyor.", r);
  }
  return sc;
};
