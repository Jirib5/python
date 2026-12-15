// Saraydaki mekânların sahneleri: odan, annenin dairesi, hamam, ders, kütüphane, talim, ahır, avlu, selamlık.
import { C, CHAR, PLACES, BOOKS, TRAITS } from "./config.js";
import { S, R, hooks, mod, dayIndex, dayPart, isBetween, journal, flag, setFlag, counter, addCounter } from "./state.js";
import {
  changeRel, mood, placeNow, availableNow, fatherAway, addFatigue, growTrait,
  rest, restBlock, sleep, sleepBlock, sleepOptions, efficiency,
} from "./sim.js";
import { fmtTime, num1, pick, weekday } from "./util.js";
import { modal } from "./ui.js";
import { SCENES, makeScene, withGains, gainsText, giftChoice, informantChoice } from "./scenes.js";
import { learn, knows } from "./facts.js";
import { BOOK_LEVEL } from "./config.js";
import { MAP_PEOPLE } from "./config.js";
import { has, take, earn, pay, akce, BOOK_ITEMS, playerLook } from "./shop.js";
import { showTab } from "./ui.js";
import { drawPlace } from "./placeart.js";
import { archery } from "./minigame.js";
import { swordDuel } from "./duel.js";
import { horseRace } from "./race.js";
import { RACES, racesToday, raceBlock, raceDayNames, raceReward, raceState, curHorse, horseDraw, horseState, tackFx, worn, itibar, itibarWord, RACE_FROM } from "./horse.js";
import { writeLetter, RECIPIENTS, TONES } from "./letters.js";

const ch = () => S.w.chapter;
const c = () => S.w.counters;
const here = (id, loc) => placeNow(id) === loc && availableNow(id);
const tired = () => S.p.physical >= 85 ? "Bunun için fazla yorgunsun. Biraz dinlen ya da uyu." : "";

// Ortak: mekân sahnesi iskeleti. menu() her işten sonra seçenekleri yeniler.
function placeScene(id, def) {
  const pl = PLACES[id];
  let closing = false;
  const sc = makeScene({ title: pl.name, life: id, draw: (ctx, w, h, m) => drawPlace(ctx, w, h, m, id), ...def });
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
    const r = await sc.run({ title: "Pencereden bakıyorsun", minutes: 10, kind: "sakin", mental: -2, physical: 0, traits: { gozlem: .05, sabir: .03 }, rep: "pencere", anim: "pencere", real: 9 });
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
    const fast = has("ulak");
    sc.setText("Kalemi mürekkebe batırıp yazmaya başlıyorsun…");
    const r = await sc.run({ title: "Mektup yazıyorsun", minutes: 30, kind: "zihinsel", mental: 3, physical: 0, traits: { sosyal: .4, zeka: .2 }, anim: "mektup", real: 10.5, extra: { fast } });
    take("ulak");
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
      if (isBetween(480, 1140)) list.push(informantChoice(sc, "kethuda", sc.after, KETHUDA));
      return list;
    },
  });
  const TOPICS = [
    ["Annen sana Manisa'daki yıllarını anlatıyor: ağabeyin Murad'ın doğduğu sarayı, bahçedeki büyük çınarı. \"Sen orada doğdun,\" diyor, \"ama hatırlamazsın.\"", "Annen Manisa yıllarını anlattı."],
    ["Annen hesap defterini kapatıyor: \"Harem bir devlet gibidir, oğlum. Kimin ne istediğini bilmezsen, kimin ne yapacağını da bilemezsin.\"", "Annen haremin düzeninden söz etti."],
    ["Annen İsmihan'dan gelen eski bir mektubu okuyor sana. Ablanın İstanbul'daki konağını, Paşa'nın uzun yokluklarını anlatıyor.", "Annen ablan İsmihan'ın mektubunu okudu."],
    ["Annen ellerini tutuyor: \"Sen yumuşak kalpli çocuksun. Bu iyi; ama sarayda herkes senin kadar iyi niyetli değil.\"", "Annen seni sarayın insanlarına karşı uyardı."],
  ];
  const KETHUDA = [
    "Kethüda Hatun hesap defterini kapatıyor: \"Bugün harem sakin, şehzadem. Cariyeler güz için yorgan dikiyor.\"",
    "Kethüda Hatun gülümsüyor: \"Anneniz bu sabah sizi sordu. Derslerinize gidip gitmediğinizi.\"",
    "Kethüda Hatun fısıldıyor: \"Mutfakta bugün helva kavruluyor. Akşam sofraya gelirse şaşırmayın.\"",
  ];
  async function talk() {
    const r = await sc.run({ title: "Annenle sohbet ediyorsun", minutes: 20, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .5, siyasi: .2 } });
    setFlag("anne_sohbet");
    const tp = TOPICS[counter("anne_sohbet_n") % TOPICS.length]; addCounter("anne_sohbet_n");
    changeRel("anne", "sevgi", 2); changeRel("anne", "guven", 1);
    journal(tp[1], "aile", ["anne"]);
    let t = tp[0];
    if (!knows("anne_murad") && (S.w.rels.anne || {}).sevgi >= 70) {
      learn("anne_murad");
      t += "\n\nSonra sesi alçalıyor: \"Geceleri ağabeyin için dua ediyorum. Manisa'dan mektup gecikince gözüme uyku girmiyor.\" Bunu sana ilk kez söylüyor.\n\nÖğrendin: Annen geceleri Murad için dua eder.";
    }
    sc.after(t, r);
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
        { text: "Göbek taşında terle (15 dk)", fn: sweat, disabled: flag("terle"), reason: flag("terle") ? "Bugün yeterince terledin. Fazlası başını döndürür." : "" },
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
    setFlag("terle");
    sc.after("Sıcak mermerin üstüne uzanıp kubbedeki ışık gözlerini sayıyorsun. On yedi tane.", r);
  }
  return sc;
};

// ============================================================ ders odası
const LESSONS = [
  { id: "arapca", name: "Arapça ve Kur'an", traits: { zeka: 1.2, sabir: .5 }, text: ["Hoca Sinan Efendi Arapça sarf kurallarını tahtaya yazdırıyor. Fiillerin çekimleri kafanda dönüp duruyor.", "Bugün Kur'an'dan bir sure okuyup anlamını konuşuyorsunuz. Hoca okuyuşunu düzeltiyor."] },
  { id: "tarih", name: "Tarih", traits: { siyasi: 1, zeka: .7 }, text: ["Hoca, Osman Gazi'nin rüyasını ve Söğüt'ten çıkan beyliği anlatıyor.", "Bugünün konusu Fatih'in İstanbul'u alışı. Hoca topların döküldüğü yeri haritada gösteriyor.", "Hoca Yavuz Sultan Selim'in Mısır seferini anlatıyor; deden Süleyman'ın babası."] },
  { id: "siir", name: "Şiir ve hat", traits: { zeka: .6, sabir: .8, sosyal: .2 }, text: ["Hoca bir gazelin vezinini çözdürüyor, sonra senden bir beyit yazmanı istiyor.", "Kamış kalemle harfleri çiziyorsun; hoca elif'in nasıl dik durması gerektiğini gösteriyor."] },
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
    const r = await sc.run({ title: "Hocana soru soruyorsun", minutes: 15, kind: "zihinsel", mental: 1, physical: 0, traits: { zeka: .4, gozlem: .2 } });
    setFlag("hoca_soru");
    const t = ch() === 2
      ? "\"Hocam, bir şehzade sancağını izinsiz bırakabilir mi?\" Hoca uzun süre susuyor. \"Ancak padişahın emriyle… ya da çok büyük bir hâl olduğunda.\" Bakışlarını kaçırıyor."
      : pick(["\"Hocam, Zigetvar neresi?\" Hoca haritayı açıp Tuna'nın ötesini gösteriyor: \"Macar diyarında, bataklıklar içinde bir kale.\"", "\"Hocam, bir padişah neden sefere kendisi çıkar?\" \"Çünkü asker padişahını görmek ister, oğlum. Orduyu bir arada tutan budur.\""]);
    sc.after(t, r);
  }
  async function askNew() {
    const r = await sc.run({ title: "Hocanla konuşuyorsun", minutes: 20, kind: "zihinsel", mental: 2, physical: 0, traits: { siyasi: .8, zeka: .3 } });
    addCounter("hoca_haber"); changeRel("hoca", "guven", 2);
    journal("Hoca Sinan Efendi, Fatih'in kanunnamesinden ve şehzadelerin kaderinden çekinerek söz etti. Seni sabırlı ve sadık olmaya çağırdı.", "olay", ["taht"]);
    sc.after("Hoca kapıyı kapatıyor. \"Fatih Sultan Mehmed'in kanunnamesini okuduk, hatırlar mısın? Nizam-ı âlem için…\" Cümlesini bitirmiyor.\n\n\"Sen ilmine sarıl, oğlum. Ağabeyine sadık ol, kimsenin hevesine alet olma. Allah ömür verirse, kalemle de devlete hizmet edilir.\"", r);
  }
  return sc;
};

// ============================================================ kütüphane
SCENES.kutuphane = () => {
  const sc = placeScene("kutuphane", {
    intro: () => "Raflarda deri ciltli yazmalar, pencere önünde okuma rahleleri. Mürekkep ve eski kâğıt kokusu." + (here("hoca", "kutuphane") ? " Hoca Sinan Efendi köşede bir kitaba gömülmüş." : "") + "\n\nBir kitap günler sürer: her gün bir oturum okursun. Kolay kitap 3, zor kitap 5, çok zor kitap 10 gün.",
    choices: () => [
      ...[...BOOKS, ...BOOK_ITEMS.filter(b => has(b.id))].map(b => {
        const d = Math.floor(S.w.books[b.id] || 0), done = d >= b.days, today = flag("oku_" + b.id);
        return { text: done ? b.name + " (bitti)" : b.name + " oku (60 dk) · " + BOOK_LEVEL(b.days) + " · " + d + "/" + b.days + " gün", fn: () => read(b), disabled: done || today, reason: today && !done ? "Bugünkü bölümü okudun. Yarın devam edersin." : "" };
      }),
      informantChoice(sc, "abdi", sc.after, ABDI),
    ],
  });
  const ABDI = [
    "Abdi Efendi bir yazmanın sırtını onarıyor: \"Kitap da insan gibidir, şehzadem. İlgilenmezsen dağılır.\"",
    "Abdi Efendi rafları gösteriyor: \"Babanızın kitaplarının yarısını Manisa'dan biz taşıdık. Develerden biri neredeyse dereye düşüyordu!\"",
    "Abdi Efendi gülüyor: \"Hocanız bu hafta üç kez Siyer'i sordu. Okuyor musunuz diye.\"",
  ];
  async function read(b) {
    const before = Math.floor(S.w.books[b.id] || 0);
    const traits = {}; for (const k in b.traits) traits[k] = b.traits[k] * .35;
    const r = await sc.run({ title: b.name + " okuyorsun", minutes: 60, kind: "zihinsel", mental: 6, physical: 0, traits, anim: "okuma", real: 6 });
    setFlag("oku_" + b.id);
    // Çok yorgunken okunan bölüm akılda kalmaz, gün sayılmaz.
    const counted = r.efficiency >= .5;
    const now = Math.min(b.days, before + (counted ? 1 : 0));
    S.w.books[b.id] = now;
    hooks.sound("page");
    let t = b.info + "\n\n" + (counted ? "Bugünkü bölümü bitirdin: " + now + "/" + b.days + " gün." : "Çok yorgunsun; satırlar gözünün önünde kaydı. Bugünkü okuma sayılmadı.");
    if (now >= b.days) {
      for (const k in b.traits) growTrait(k, b.traits[k]);
      journal(b.done, "olay", ["kitap"]);
      earn(10, "Hoca Sinan Efendi kitabı bitirdiğini duyup ödül gönderdi:");
      t = b.done + "\n\nKitabı bitirmek sana kalıcı bir kazanç sağladı.";
      if (b.id === "siyer") changeRel("hoca", "sevgi", 3);
    }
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
        { text: "Zırhlı sipahiyle kılıç düellosu (30 dk)", fn: sword, disabled: !!t, reason: t || "" },
        { text: "Meydanda koş (20 dk)", fn: run, disabled: !!t },
        informantChoice(sc, "bali", sc.after, BALI),
      ];
    },
  });
  const BALI = [
    "Sipahi Bali kılıcını biliyor: \"Zırh ağırdır, şehzadem, ama alışırsınız. Ben ilk yıl her akşam ağladım.\"",
    "Bali gülüyor: \"Ferhad Ağa'nın bağırdığına bakmayın. Sizi en çok o över, arkanızdan.\"",
    "Bali ufka bakıyor: \"Sefere gidenlerden haber yok. Benim de iki kardeşim orada.\"",
  ];
  const baseDraw = sc.draw;
  sc.draw = (...a) => { if (!mini) baseDraw(...a); };
  async function shoot() {
    mini = true; sc.busy = true;
    sc.setText("Yayı ger, nişangâh hedefin ortasına geldiğinde bırak. Rüzgâra dikkat et.\n\nResme dokun ya da boşluk tuşuna bas.");
    sc.setChoices([]);
    const res = await archery(document.getElementById("art"), {
      skill: S.p.traits.kuvvet * .7 + S.p.traits.gozlem * .3 + (has("yay") ? 20 : 0), wind: has("oklar") ? 0.45 : 1, m: mod(),
      onShot: s => hooks.sound(s.score ? "hit" : "bow"),
    });
    mini = false; sc.busy = false;
    const score = res.score, best = S.w.best.archery;
    if (score > best) S.w.best.archery = score;
    addCounter("ok_toplam");
    const r = await sc.run({ title: "Okları topluyorsun", minutes: 20, kind: "bedensel", mental: 2, physical: 5, traits: { kuvvet: .3 + score / 50 * 1.2, gozlem: .15, sabir: .2 }, rep: "ok" });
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
  // Kılıç düellosu: zırhlı sipahiye karşı zamanlama
  async function sword() {
    mini = true; sc.busy = true;
    sc.setText("Ferhad Ağa'nın sipahilerinden zırhlı Bali karşına geçiyor.\n\nAşağıdaki ok ileri geri gider. Tam altın bölgenin üstündeyken dokun ya da boşluğa bas: kılıcınla vurursun. Ok üç kez gidip gelir; geç kalırsan sipahinin kılıcı iner.");
    sc.setChoices([]);
    const res = await swordDuel(document.getElementById("art"), {
      skill: S.p.traits.kuvvet, courage: S.p.traits.cesaret, m: mod(), look: playerLook(), lives: has("kalkan") ? 4 : 3,
      onEvent: k => hooks.sound(k === "miss" ? "hit" : "clang"),
    });
    mini = false; sc.busy = false;
    addCounter("kilic_toplam"); if (res.won) addCounter("kilic_zafer");
    const r = await sc.run({ title: "Kılıç talimi", minutes: 30, kind: "bedensel", mental: 3, physical: 12, traits: { kuvvet: .5 + res.crits * .25 + (res.won ? .4 : 0), dayaniklilik: .25, cesaret: .3 + res.crits * .08 }, rep: "kilic" });
    const f = here("ferhad", "talim");
    let t = res.won ? "Bali kılıcını indirip eğiliyor: \"Teslim, şehzadem.\"" : "Bali bugün seni yendi. Kalkmana elini uzatıyor.";
    t += "\n\nKritik: " + res.crits + " · Savuşturma: " + res.parries + " · Aldığın darbe: " + res.hits;
    if (f) {
      changeRel("ferhad", "saygi", res.won ? 2 : 0); changeRel("ferhad", "sevgi", 1);
      if (res.won && !flag("kilic_odul")) { setFlag("kilic_odul"); earn(15, "Ferhad Ağa'nın kılıç ödülü:"); t += "\n\nFerhad Ağa: \"Aferin! Al şu 15 akçeyi.\""; }
      else if (!res.won) t += "\n\nFerhad Ağa: \"Gözünü kılıcına değil, çizgiye dik.\"";
    }
    sc.after(t, r);
  }
  async function run() {
    const r = await sc.run({ title: "Koşuyorsun", minutes: 20, kind: "bedensel", mental: -1, physical: 8, traits: { dayaniklilik: .7, kuvvet: .15, sabir: .2 }, rep: "kosu" });
    sc.after("Meydanın çevresinde tur atıyorsun. Nefesin açılıyor, bacakların yanıyor.", r);
  }
  return sc;
};

// ============================================================ ahır
SCENES.ahir = () => {
  let mini = false;
  const sc = placeScene("ahir", {
    intro: () => {
      const b = S.w.horse.bond, hz = curHorse();
      let t = "Saman ve at kokusu. " + hz.name + " seni görünce " + (b >= 60 ? "kişneyip başını omzuna dayıyor." : b >= 40 ? "kulaklarını dikip sana dönüyor." : "huysuzca başını sallıyor.") + "\n\n" + hz.name + " ile bağın: " + bondWord(b) + ".";
      const today = racesToday();
      if (today.length && mod() < 1050) t += "\n\nSeyis Hasan: \"Bugün Porsuk çayırında koşu var, şehzadem: " + today.map(r => r.name.toLocaleLowerCase("tr")).join(" ve ") + ". İkindi vakti başlar.\"";
      return t;
    },
    choices: () => {
      const fed = S.w.horse.fed === dayIndex(), t = tired(), hz = curHorse();
      const list = [
        { text: hz.name + "'ı tımar et ve yemle (20 dk)", fn: groom, disabled: fed, reason: fed ? hz.name + "'ı bugün zaten tımar ettin." : "" },
        { text: hz.name + "'a bin (45 dk)", fn: ride, disabled: !!t || !isBetween(420, 1080), reason: t || (!isBetween(420, 1080) ? "At binişi 07:00 ile 18:00 arasında." : "") },
        { text: "At koşusu", fn: raceMenu, main: racesToday().some(r => !raceBlock(r)), reason: racesToday().length ? "Bugün koşu günü · ikindi vakti" : "Koşu günleri: Salı, Perşembe, Cuma, Cumartesi, Pazar" },
        { text: "Atlarına ve takımına bak", fn: () => { sc.leave(); R.shopCat = "at"; R.html = {}; showTab("carsi"); } },
      ];
      if (ch() === 2 && !c().ipucu_ahir) list.push({ text: "Seyis Hasan'a babanın atlarını sor (10 dk)", fn: askGroom });
      return list;
    },
  });
  const baseDraw = sc.draw;
  sc.draw = (...a) => { if (!mini) baseDraw(...a); };
  async function groom() {
    const hz = curHorse();
    const r = await sc.run({ title: hz.name + "'ı tımar ediyorsun", minutes: 20, kind: "bedensel", mental: -2, physical: 3, traits: { binicilik: .3, sabir: .3 }, anim: "timar", real: 9, extra: { oats: has("yulaf"), horse: horseDraw() } });
    const oats = take("yulaf");
    S.w.horse.fed = dayIndex(); S.w.horse.bond = Math.min(100, S.w.horse.bond + (oats ? 8 : 4));
    sc.after(hz.name + "'ın yelesini tarayıp önüne " + (oats ? "taze yulaf" : "arpa") + " koyuyorsun. " + (oats ? "Yulafı görünce sevinçle kişniyor." : "Burnunu avucuna sürtüyor.") + " Bağın: " + bondWord(S.w.horse.bond) + ".", r);
  }
  async function ride() {
    const bond = S.w.horse.bond, hz = curHorse(), k = (.6 + bond / 100) * (worn("eyer") ? 1.3 : 1);
    const r = await sc.run({ title: hz.name + "'la at sürüyorsun", minutes: 45, kind: "bedensel", mental: -3, physical: 9, traits: { binicilik: 1 * k, dayaniklilik: .25, cesaret: .3 }, rep: "binis", anim: "binis", real: 8, extra: { horse: horseDraw() } });
    S.w.horse.bond = Math.min(100, bond + 2); addCounter("binis");
    let t = bond < 40 ? hz.name + " bugün huysuz; iki kez seni üstünden atmaya yeltendi. Yine de dış avluda birkaç tur attınız."
      : pick([hz.name + "'ı dış avlunun etrafında tırısa kaldırıyorsun. Rüzgâr yüzüne çarpıyor.", "Seyisle birlikte kale yamacına kadar çıkıyorsunuz. Aşağıda Kütahya ova gibi seriliyor.", hz.name + "'la dörtnala bir tur atıyorsun; seyis arkandan bağırıyor ama içinden gülüyor."]);
    journal(hz.name + "'a bindin.", "olay", ["at"]);
    sc.after(t, r);
  }
  // ---------- at koşusu
  function raceMenu() {
    const st = raceState(), hz = curHorse();
    const lines = RACES.map(r => {
      const b = raceBlock(r), won = st.won[r.id];
      return "• " + r.name + " (" + raceDayNames(r) + ")\n   Giriş " + r.entry + " akçe · ödül " + r.prize[0] + " / " + r.prize[1] + " / " + r.prize[2] + " akçe · " + r.jumps + " engel" + (won ? " · " + won + " kez kazandın" : "") + "\n   " + r.info + (b ? "\n   ⟶ " + b : "");
    }).join("\n\n");
    const acts = RACES.filter(r => r.days.includes(posWeek()) || !raceBlock(r)).map(r => {
      const b = raceBlock(r);
      return { text: "Katıl: " + r.name + " (" + r.entry + " akçe)", main: !b, disabled: !!b, reason: b, fn: () => runRace(r) };
    });
    acts.push({ text: "Kapat", small: true });
    modal("At koşusu", "Koşular Porsuk çayırında, ikindi vakti (14:30–17:30) yapılır. Bir günde bir kez koşabilirsin.\n\nAtın: " + hz.name + " (" + hz.breed + ") · hız " + hz.hiz + " · nefes " + hz.dayan + " · uysallık " + hz.uysal + "\nİtibarın: " + Math.floor(itibar()) + " (" + itibarWord() + ")\n\n" + lines
      + "\n\nNasıl oynanır: sol taraf (ya da boşluk) basılı tutulunca kamçılarsın; at hızlanır ama nefesi biter. Soluksuz kalırsa yavaşlar. Sağ taraf (ya da ↑) atlar: engelin önündeki yeşil şeritte bas.", acts);
  }
  const posWeek = () => ((C.START_WEEKDAY + dayIndex()) % 7 + 7) % 7;
  async function runRace(r) {
    if (raceBlock(r)) return;
    pay(r.entry);
    const nal = take("nal"), hz = curHorse(), hd = horseDraw(), fx = tackFx();
    mini = true; sc.busy = true;
    const scEl = document.getElementById("scene"); scEl.classList.add("mg");
    sc.setText(r.name + " başlıyor. Davullar vuruluyor, seyirciler çayırın kenarına dizilmiş." + (nal ? " Nalbant sabah " + hz.name + "'ı yeni nallarla nalladı." : "") + "\n\nSol tarafı basılı tut: kamçı. Sağ taraf: atla.");
    sc.setChoices([]);
    const res = await horseRace(document.getElementById("art"), {
      race: r, m: Math.max(mod(), RACE_FROM), fx, nal,
      horse: { name: hz.name, hiz: hz.hiz, dayan: hz.dayan, uysal: hz.uysal, coat: hd.coat, mane: hd.mane, tack: hd.tack },
      rider: { binicilik: S.p.traits.binicilik, cesaret: S.p.traits.cesaret, dayaniklilik: S.p.traits.dayaniklilik, bond: S.w.horse.bond, look: playerLook() },
      onEvent: k => hooks.sound(k === "fall" || k === "stumble" || k === "winded" ? "hit" : k === "perfect" ? "coin" : k === "jump" ? "click" : "chime"),
    });
    mini = false; sc.busy = false; scEl.classList.remove("mg");
    const firstWin = res.place === 1 && !raceState().won[r.id];
    const rw = raceReward(r, res.place, fx);
    addCounter("kosu_toplam");
    const rr = await sc.run({ title: "Koşudan dönüyorsun", minutes: 60, kind: "bedensel", mental: -2, physical: 14, traits: { binicilik: .8 + res.clean * .15, cesaret: .35 + (res.place === 1 ? .3 : 0) + res.perfect * .05, dayaniklilik: .3 }, rep: "kosu" });
    let t = res.place === 1 ? "Bitiş tuğunu herkesten önce geçiyorsun! Seyirciler ayağa kalkıyor, davullar susmuyor. Sancakbeyinin kethüdası ödül kesesini eline tutuşturuyor."
      : res.place === 2 ? "İkinci geldin. Bir boy daha olsa birinciydin; çayırda herkes adını konuşuyor."
      : res.place === 3 ? "Üçüncü oldun. Fena değil; ama " + res.order[0].name + " seni geçti."
      : "Sonuncu geldin. " + res.order[0].name + " kazandı. Toz toprak içinde atından iniyorsun.";
    t += "\n\nTemiz atlayış: " + res.clean + "/" + res.jumps + (res.falls ? " · düşüş: " + res.falls : "") + (rw.money ? " · ödül: " + rw.money + " akçe" : "") + (rw.rep ? " · itibar +" + rw.rep : "");
    if (firstWin) {
      const nx = RACES.find(x => x.after === r.id);
      t += nx ? "\n\nArtık \"" + nx.name + "\" yarışına da katılabilirsin (" + raceDayNames(nx) + ")." : "\n\nKütahya'nın en büyük koşusunu kazandın. Adın sancağın her köşesinde anılıyor.";
      if (r.tier >= 2) changeRel("ferhad", "saygi", 3);
      changeRel("anne", "sevgi", 1);
    }
    if (res.falls) t += "\n\nDüşerken dizini incittin.";
    if (res.falls) S.p.health = Math.max(0, S.p.health - 3 * res.falls);
    sc.after(t, rr);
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
      const list = [{ text: "Kapıdan dışarıyı izle (30 dk)", fn: watch }];
      if (isBetween(480, 1080)) list.push({ text: "Hacı Ömer'in sandıklarına bak", fn: () => { sc.leave(); showTab("carsi"); }, main: true });
      if (!flag("muhafiz")) list.push({ text: "Muhafızlarla konuş (15 dk)", fn: guards });
      return list;
    },
  });
  async function watch() {
    const r = await sc.run({ title: "Dışarıyı izliyorsun", minutes: 30, kind: "sakin", mental: 1, physical: 1, traits: { gozlem: .12, siyasi: .04 }, rep: "avlu", anim: "disari", real: 14 });
    const m = mod();
    const events = m < 360 || m >= 1260 ? ["Gece sessiz. Yalnızca nöbet değişimini görüyorsun."]
      : ["Bir çömlekçi, sarayın mutfağı için çini kâseler getiriyor. Muhafızlar sandıkları tek tek açıyor.",
        "Toz içinde bir ulak geliyor; mektubunu kâtibe verip hemen geri dönüyor.",
        "Köylüler arzuhal getirmiş. Kâtip onları sıraya diziyor, çoğunu yarına bırakıyor.",
        "Bir grup sipahi atlarını sulamak için avluya giriyor. Seni görünce selama duruyorlar.",
        "Bursa'dan bir kervan geçiyor: develer ipek ve kumaş yüklü. Kervancı başı kapıda yol izni gösteriyor.",
        "İki sipahi dörtnala kapıdan çıkıyor; arkalarında toz bulutu. Ovada kuşlar havalanıyor."];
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
      else if (mod() >= 600 || fatherAway()) list.push(informantChoice(sc, "katip", sc.after, KATIP));
      return list;
    },
  });
  const KATIP = [
    "Kâtip Mehmed Efendi divitini siliyor: \"Bugün yazacak çok ferman var, şehzadem. Elim kurudu.\"",
    "Kâtip başını sallıyor: \"Kütahya'nın vergi defterleri bitmez. Her köy bir dert.\"",
  ];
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
