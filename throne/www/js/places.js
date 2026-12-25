// Saraydaki mekânların sahneleri: odan, annenin dairesi, hamam, ders, kütüphane, talim, ahır, avlu, selamlık.
import { _t, LOC, isEN, yuzde, ord } from "./i18n.js";
import { ek } from "./ek.js";
import { C, CHAR, PLACES, BOOKS, TRAITS, WEEKDAYS } from "./config.js";
import { S, R, hooks, mod, dayIndex, dayPart, isBetween, journal, flag, setFlag, counter, addCounter } from "./state.js";
import {
  changeRel, mood, placeNow, availableNow, fatherAway, addFatigue, growTrait,
  rest, restBlock, restRemaining, sleep, sleepBlock, sleepOptions, efficiency, dinnerOpen, minuteListeners,
} from "./sim.js";
import { fmtTime, num1, pick, weekday, weekdayNo, dateFor, esc, meets, needWord } from "./util.js";
import { modal } from "./ui.js";
import { isSupporter } from "./premium.js";
import { SCENES, makeScene, withGains, gainsText, giftChoice, informantChoice, sceneExtras, sceneEnterHooks, introYaz, idleChoice, openScene } from "./scenes.js";
import { learn, knows } from "./facts.js";
import { BOOK_LEVEL } from "./config.js";
import { MAP_PEOPLE } from "./config.js";
import { has, take, earn, pay, akce, BOOK_ITEMS, playerLook, ITEM, bestSword, swordDull, swordPower, swordUse, armorFatigue } from "./shop.js";
import { showTab } from "./ui.js";
import { drawPlace } from "./placeart.js";
import { archery, ARCH_LV } from "./minigame.js";
import { divanDay } from "./divan.js";
import { swordDuel } from "./duello.js";
import { horseRace } from "./race.js";
import { weatherOf } from "./calendar.js";
import { ciritGame, CIRIT } from "./cirit.js";
import { groomHorse } from "./groom.js";
import { RACES, racesToday, raceBlock, raceDayNames, raceReward, raceState, curHorse, horseDraw, horseState, tackFx, worn, itibar, itibarWord, addItibar, RACE_FROM } from "./horse.js";
import { writeLetter, RECIPIENTS, TONES, recipients } from "./letters.js";
import { useTalk } from "./talks.js";
import { clues, CLUE_KISA } from "./story.js";
import { bookDone, bookTip, BOOK_INFO } from "./books.js";
import { mapPending, mapNewsTitle } from "./harita.js";
import { openShelf } from "./shelf.js";
import { defineQuest, offerQuest, questTaken } from "./gorevler.js";
import { callout, ART } from "./callout.js";
import { huzurAc } from "./huzur.js";

const ch = () => S.w.chapter;
defineQuest("katip_defter", {
  t: () => _t("Kâtibin kayıp tımar defterini bul"), who: () => _t("Kâtip Mehmed Efendi"),
  how: () => S.w.counters.katip_defter === 2 ? _t("Defter sende. Selamlıkta kâtibe ver.") : _t("Kütüphanede raflara bak; Abdi Efendi yardım edebilir."),
  state: () => (S.w.counters.katip_defter || 0) >= 3 || S.w.counters.ipucu_katip ? "done" : ch() !== 2 ? "lost" : "",
});
const c = () => S.w.counters;
const here = (id, loc) => placeNow(id) === loc && availableNow(id);
const tired = () => S.p.physical >= 85 ? _t("Bunun için fazla yorgunsun. Biraz dinlen ya da uyu.") : "";
const T = id => S.p.traits[id] || 0;

// Devamlılık: üst üste günlerde ders ya da talime çıkanın kazancı artar (en çok %30).
// Bir gün atlanırsa sayaç baştan başlar. Her gün oynayanla ara sıra oynayan burada ayrılır.
function streak(kind) {
  const s = (S.w.streak = S.w.streak || {}), d = dayIndex(), cur = s[kind] || { last: -9, n: 0 };
  const fresh = cur.last !== d;
  if (fresh) { cur.n = cur.last === d - 1 ? cur.n + 1 : 1; cur.last = d; s[kind] = cur; }
  return { n: cur.n, fresh, mul: 1 + Math.min(0.3, (cur.n - 1) * 0.06) };
}
const scaled = (traits, mul) => { const o = {}; for (const k in traits) o[k] = traits[k] * mul; return o; };
const streakNote = (st, who) => {
  if (st.n < 2) return "";
  let t = _t("\n\nDevamlılık: ") + st.n + _t(" gündür aksatmadın (kazanç ") + yuzde("+" + Math.round((st.mul - 1) * 100)) + ").";
  if (st.fresh && [3, 5, 7, 10, 14].includes(st.n)) t += who === "hoca"
    ? _t(" Hoca bunu fark etmiş: \"") + st.n + _t(" gündür bir gün bile aksatmadın. İlmin anahtarı budur, şehzadem.\"")
    : _t(" Ferhad Ağa sırtına vuruyor: \"") + st.n + _t(" gündür meydandasın. Asker böyle yetişir!\"");
  return t;
};

// Sohbetler: her konuşmada başka bir konu (talks.js)
async function hocaChat(sc) {
  const r = await sc.run({ title: _t("Hocanla sohbet ediyorsun"), minutes: 15, kind: "zihinsel", mental: 1, physical: 0, traits: { zeka: .3, siyasi: .15, gozlem: .1 } });
  setFlag("hoca_soru"); changeRel("hoca", "sevgi", 1); changeRel("hoca", "guven", .5);
  const tk = useTalk("hoca");
  if (tk.j) journal(tk.j, tk.hint ? "ogut" : "olay", ["hoca"]);
  sc.after(tk.text, r);
}
async function ferhadChat(sc) {
  const r = await sc.run({ title: _t("Ferhad Ağa'yla konuşuyorsun"), minutes: 10, kind: "sosyal", mental: 0, physical: 0, traits: { sosyal: .2, cesaret: .1 } });
  setFlag("ferhad_sohbet"); changeRel("ferhad", "sevgi", 1);
  const tk = useTalk("ferhad");
  if (tk.j) journal(tk.j, tk.hint ? "ogut" : "olay", ["ferhad"]);
  sc.after(tk.text, r);
}

// Kapanış sözleri: herkes kendi diliyle uğurlar
const CLOSE_TEXT = {
  sifahane: _t("Hekim Mahmud Efendi kavanozların ağzını kapatıyor: \"Hastalar uyusun, şehzadem. Bir derdin olursa sabah ezanından sonra gel.\""),
  anne: _t("Annen yanına gelip saçını okşuyor: \"Geç oldu yavrum. Haydi odana, yarın yine gel.\""),
  hamam: _t("Külhancı ateşi söndürüyor: \"Hamam soğudu şehzadem, yarın sabah yine ısıtırız.\""),
  ders: _t("Hoca Sinan Efendi kitabını kapatıyor: \"Bugünlük bu kadar, şehzadem. Gözlerini dinlendir.\""),
  kutuphane: _t("Abdi Efendi kandili alıyor: \"Kitaplar da uyur, şehzadem. Yarın yine buyurun.\""),
  bahce: _t("Yusuf Usta kapıyı kapatıyor: \"Gece bahçe serinler, şehzadem. Üşütmeyin.\""),
  baba: _t("Kapıdaki ağa eğiliyor: \"Selamlık kapanıyor, şehzadem.\""),
  talim: _t("Ferhad Ağa yayları topluyor: \"Karanlıkta ok atılmaz, şehzadem. Yarın erkenden!\""),
  ahir: _t("Seyis Hasan feneri asıyor: \"Atlar uyuyor, şehzadem. Sabah görüşürüz.\""),
  mutfak: _t("Aşçıbaşı Hüseyin Usta ocakların külünü örtüyor: \"Kazanlar soğudu, şehzadem. Sabah çorbası ezanla kaynar.\""),
};
// Ortak: mekân sahnesi iskeleti. menu() her işten sonra seçenekleri yeniler.
function placeScene(id, def) {
  const pl = PLACES[id];
  let closing = false;
  const sc = makeScene({ title: pl.name, life: id, draw: (ctx, w, h, m) => drawPlace(ctx, w, h, m, id), ...def });
  sc.menu = () => {
    if (closing) return;
    const list = def.choices().filter(Boolean);
    for (const f of sceneExtras) { const x = f(sc, id, here); if (Array.isArray(x)) list.push(...x.filter(Boolean)); else if (x) list.push(x); }
    list.sort((a, b) => (/^\s*★/.test(b.text) && !b.disabled) - (/^\s*★/.test(a.text) && !a.disabled));   // büyük olaylar en üstte
    const g = giftChoice(sc, MAP_PEOPLE.filter(p => here(p, id) && p !== "baba"), sc.menu);
    if (g) list.push(g);
    list.push({ text: _t("Ayrıl"), fn: sc.leave, small: true });
    sc.setChoices(list);
  };
  sc.after = (text, r) => { sc.setText(r ? withGains(text, r) : text); sc.sonuc = 1; sc.menu(); };
  sc.onMinute = () => {
    if (sc.busy || closing || !pl.hours) return;
    if (!isBetween(pl.hours[0], pl.hours[1])) {
      closing = true;
      sc.setText(CLOSE_TEXT[id] || (pl.name + _t(" kapanıyor. Kandiller sönüyor; yarın yine gelirsin.")));
      sc.setChoices([{ text: _t("Ayrıl"), fn: sc.leave }]);
    }
  };
  sc.enter = () => { S.p.loc = id; sc.setText(introYaz(id, def.intro())); sc.menu(); };
  return sc;
}

// ============================================================ odan
SCENES.oda = () => {
  const sc = placeScene("oda", {
    intro: () => {
      const m = mod();
      if (m < 360 || m >= 1260) return _t("Odan karanlık; yalnızca kandilin titrek ışığı yanıyor. Pencerede uyuyan şehrin ışıkları var.");
      return _t("Odan derli toplu. Yazı masanda kalemlerin ve divitin duruyor; pencereden Kütahya'nın damları ve Ulu Cami görünüyor.") + (isSupporter() ? _t(" Duvarda gece mavisi kurucu sancağın asılı; altın mührü kandil ışığında parlıyor.") : "");
    },
    choices: () => {
      const s = sleepBlock(), r = restBlock(5);
      const sentToday = flag("mektup_yazildi");
      return [
        { text: _t("Mektup yaz (30 dk)"), fn: letter, disabled: sentToday, reason: sentToday ? _t("Bugün mektup gönderdin. Ulak yarın yine gelir.") : "" },
        mapPending().length ? { text: _t("Duvardaki haritayı düzelt (15 dk)"), fn: fixMap, main: true, reason: _t("Duyduğun haber haritada yok: ") + mapPending().map(mapNewsTitle).join(", ") + "." } : null,
        { text: _t("Duvardaki haritaya bak"), fn: lookMap, reason: _t("Babanın hediyesi: Osmanlı ülkesi ve komşuları.") },
        { text: _t("Sedire uzan"), fn: restMenu, disabled: !!r, reason: r || _t("Ne kadar uzanacağını seç (en çok ") + restRemaining() + _t(" dk)") },
        { text: _t("Yatağa yat"), fn: bed, disabled: !!s, reason: s },
      ];
    },
  });
  // Duvardaki harita: dünya haritasını bakmak için açar; kapatınca odaya dönülür.
  function lookMap() {
    if (!hooks.openWorld) return;
    sc.busy = true;
    hooks.sound("page");
    const pend = mapPending();
    hooks.openWorld(() => { sc.busy = false; addCounter("harita_bak"); sc.after(pend.length
      ? _t("Haritayı yeniden duvara asıyorsun. Ama harita eskidi: ") + pend.map(mapNewsTitle).join(", ") + _t(" haberi daha üstünde yok. Kalemi alıp işlemelisin.")
      : _t("Haritayı yeniden duvara asıyorsun. Kütahya'dan Zigetvar'a, Bağdat'tan Kefe'ye: hepsi bir gün senin derdin olabilir.")); });
  }
  // Duyulan haberleri haritaya kendi elinle işle
  async function fixMap() {
    const ids = mapPending(); if (!ids.length || !hooks.openWorld) return;
    const r = await sc.run({ title: _t("Haritayı düzeltiyorsun"), minutes: 15, kind: "zihinsel", mental: 2, physical: 0, traits: { siyasi: .15, gozlem: .1, sabir: .05 } });
    sc.busy = true;
    hooks.sound("page");
    hooks.openWorld(() => {
      sc.busy = false; addCounter("harita_isle");
      journal(_t("Duvardaki haritaya işledin: ") + ids.map(mapNewsTitle).join(", ") + ".", "olay", ["harita"]);
      sc.after(_t("Kalemi bırakıp haritayı yeniden duvara asıyorsun. Mürekkep daha kurumadı; ama harita artık bugünün dünyasını gösteriyor."), r);
    }, { mark: ids });
  }
  async function restNow(m = 10) { await rest(m); sc.after(m >= 30 ? _t("Sedirde uzun uzun uzandın; yorgunluğun epey geçti.") : m >= 20 ? _t("Sedire uzanıp bir süre gözlerini kapadın. İyice toparlandın.") : _t("Sedire uzanıp gözlerini kapadın. Biraz toparlandın.")); }
  function restMenu() {
    const left = restRemaining();
    sc.setText(_t("Sedire uzanıyorsun. Ne kadar dinleneceksin?\n\nGündüz en çok 30 dakika dinlenebilirsin; bugün ") + left + _t(" dakikan kaldı."));
    sc.setChoices([5, 10, 15, 20, 25, 30].filter(m => m <= left).map(m => ({ text: m + _t(" dakika"), fn: () => restNow(m) }))
      .concat([{ text: _t("Vazgeç"), small: true, exit: true, fn: () => sc.menu() }]));
  }
  // ---------- ikinci bölüm: ipuçlarını birleştir (önce nereye, sonra neden)
  { const en0 = sc.enter; sc.enter = () => { en0(); if (R.autoDeduce) { R.autoDeduce = false; if (ch() === 2 && !c().tahmin_dogru && clues() >= 3 && !flag("tahmin_dene")) deduce(); } }; }
  const knownClues = () => Object.keys(CLUE_KISA).filter(k => c()[k]).map(k => "• " + CLUE_KISA[k]).join("\n");
  async function deduce() {
    if (hooks.kavgaBitir) await hooks.kavgaBitir();   // son parça yerine oturmadan önce taht kavgası yaşanmış olur
    const r = await sc.run({ title: _t("İpuçlarını birleştiriyorsun"), minutes: 20, kind: "zihinsel", mental: 4, physical: 0, traits: { zeka: .3, siyasi: .2, gozlem: .1 } });
    if (c().tahmin) return whyStep(r);
    sc.setText(_t("Yazı masana oturup bildiklerini alt alta yazıyorsun:\n\n") + knownClues() + _t("\n\nBaban nereye gidiyor?"));   // kazanç, cevaptan sonra yazılır: şıklar ekrana sığsın
    sc.setChoices([
      { text: _t("Zigetvar'a, dedenin ordusuna"), sik: 1, fn: () => wrong(_t("Ordu Tuna'nın ötesinde, kuzeyde. Baban orduya gidecek olsaydı bu kadar gizli gitmez, yanına asker alırdı."), r) },
      { text: _t("İstanbul'a"), sik: 1, fn: () => rightPlace(r) },
      { text: _t("Manisa'ya, ağabeyin Murad'ın yanına"), sik: 1, fn: () => wrong(_t("Ağabeyini görmeye giden adam gece yarısı gizlice çıkıp menzil menzil at değiştirmez."), r) },
      { text: _t("Bursa'ya"), sik: 1, fn: () => wrong(_t("Bursa yolun üstünde, evet. Ama Seyis Hasan'a \"Bursa'da bile durmayacağım\" demiş. Yol daha ileri gidiyor olmalı."), r) },
    ]);
  }
  function wrong(why, r) {
    setFlag("tahmin_dene");
    journal(_t("İpuçlarını birleştirmeye çalıştın ama bir şey yerine oturmadı."), "gozlem", ["tahmin"]);
    sc.after(_t("Kâğıda yazdığına bakıyorsun. Bir şey tutmuyor: ") + why + _t("\n\nYarın kafan dinçken yeniden düşün. Belki bir ipucu daha işine yarar."), r);
  }
  function rightPlace(r) {
    c().tahmin = 1;
    journal(_t("İpuçlarını birleştirdin: baban İstanbul'a gidiyor olmalı."), "gozlem", ["tahmin"]);
    whyStep(r);
  }
  function whyStep(r) {
    const t = _t("İstanbul. Her şey oraya çıkıyor. Peki bu acele, bu gizlilik neden?");
    sc.setText(r ? withGains(t, r) : t);
    sc.setChoices([
      { text: _t("Ordu yenildi; baban yardım toplamaya gidiyor"), sik: 1, fn: () => wrongWhy(_t("Ordu yenilseydi haber saklanmazdı. Saray yasa bürünür, camilerde dua okunurdu.")) },
      { text: _t("Padişah babanı hesap sormaya çağırdı"), sik: 1, fn: () => wrongWhy(_t("Hesap verecek adam gece yarısı menzil menzil at değiştirerek koşmaz; ağır ağır gider, yolu uzatır.")) },
      { text: _t("Deden vefat etti; baban tahta oturmaya gidiyor"), sik: 1, fn: solved },
    ]);
  }
  function wrongWhy(why) {
    setFlag("tahmin_dene");
    sc.after(_t("Yazıp bozuyorsun. ") + why + _t("\n\nNereye gittiğinden eminsin; nedenini yarın yeniden düşün."));
  }
  function solved() {
    c().tahmin_dogru = 1;
    growTrait("siyasi", 1); growTrait("zeka", .5);
    addItibar(2, _t("Sırrı çözdün:"));
    journal(_t("İpuçlarını birleştirdin: ordudan gelen mektubu okuyunca babanın Fatiha okuması, emri padişah yerine Sokollu Paşa'nın vermesi, sancaksız gece yolculuğu, Üsküdar'a kadar hazır atlar. Deden Sultan Süleyman vefat etmiş olmalı; Sokollu Paşa bunu saklıyor ve baban tahta oturmak için İstanbul'a gidiyor. Bunu kimseye söylemedin."), "gozlem", ["tahmin", "sir"]);
    hooks.atlama();   // soru yok: yıllar akar, taht gecesi gelir (gerilim.js)
  }
  function bed() {
    const acts = sleepOptions().map((o, i) => ({ text: o.text, main: i === 0, fn: async () => { if (hooks.golgeYatak) await hooks.golgeYatak(); await sleep(o.minutes); if (hooks.ulakAc && (S.w.counters.ulak === 1 || S.w.counters.sabah === 1)) { hooks.closeScene && hooks.closeScene(); hooks.ulakAc(); return; } sc.after(_t("Uyandın. Odana sabahın ışığı doluyor.")); } }));
    acts.push({ text: _t("Vazgeç"), small: true });
    const mr = hooks.merakSoz ? hooks.merakSoz() : ""; modal(_t("Ne kadar uyuyacaksın?"), (mr ? mr + "\n\n" : "") + _t("Uyurken saat hızla akar. İstersen erken kalkabilirsin."), acts);
  }
  function letter() {
    sc.setText(_t("Kime yazacaksın? Mektup ulakla gider; cevabın gelmesi birkaç gün sürer."));
    sc.setChoices([
      ...recipients().map(to => ({ text: RECIPIENTS[to], fn: () => tone(to) })),
      { text: _t("Vazgeç"), fn: () => sc.after(_t("Kalemi bıraktın.")), small: true },
    ]);
  }
  function tone(to) {
    sc.setText(_t("Mektubun nasıl olsun?"));
    sc.setChoices([
      ...Object.keys(TONES).map(k => ({ text: TONES[k], fn: () => write(to, k) })),
      { text: _t("Vazgeç"), fn: () => sc.after(_t("Kalemi bıraktın.")), small: true },
    ]);
  }
  async function write(to, k) {
    const fast = has("ulak");
    sc.setText(_t("Kalemi mürekkebe batırıp yazmaya başlıyorsun…"));
    const r = await sc.run({ title: _t("Mektup yazıyorsun"), minutes: 30, kind: "zihinsel", mental: 3, physical: 0, traits: { sosyal: .3, ikna: .2, zeka: .2 }, anim: "mektup", real: 13, extra: { fast } });
    take("ulak");
    writeLetter(to, k, fast); setFlag("mektup_yazildi");
    const name = { murad: _t("ağabeyin Murad'a"), ismihan: _t("ablan İsmihan'a"), sokollu: _t("Sokollu Paşa'ya"), baba: _t("babana") }[to];
    sc.after(_t("Mektubunu ") + name + _t(" yazıp mühürledin. ") + (fast ? _t("Atlı ulak menzil atlarıyla hemen yola çıktı; cevap bir iki günde gelir.") : _t("Ulak yarın sabah yola çıkacak; cevap birkaç gün içinde gelir. (Çarşıdan atlı ulak tutarsan daha hızlı gider.)")), r);
  }
  return sc;
};

// ============================================================ annenin dairesi
SCENES.anne = () => {
  const sc = placeScene("anne", {
    intro: () => {
      if (!here("anne", "anne")) return _t("Annenin dairesi sessiz. Kapıdaki kalfa, annenin dinlendiğini, şimdi görüşemeyeceğini fısıldıyor.");
      const m = mood("anne");
      if (mod() >= 1110) return mod() < C.DINNER_START ? _t("Kalfalar sofrayı kuruyor; sini yere indi, tabaklar diziliyor. Annen Nurbanu sana yanındaki minderi gösteriyor.") + (S.w.dinner === "bekliyor" ? _t("\n\nAkşam sofrası 19:00'da burada kurulacak.") : "")
        : here("baba", "anne") ? _t("Sini yerde, çorbanın buğusu tütüyor. Baban ve annen sofranın başında.") : _t("Sini yerde, çorbanın buğusu tütüyor. Annen sofranın başında oturuyor.");
      let t = _t("Annen Nurbanu sedirinde oturmuş, önünde mektuplar ve hesap defterleri.");
      if (m === "neseli") t += _t(" Seni görünce yüzü aydınlanıyor.");
      else if (m === "endiseli") t += _t(" Kaşları çatık; seni görünce zorla gülümsüyor.");
      else t += _t(" Başını kaldırıp sana yer gösteriyor.");
      if (S.w.dinner === "bekliyor" && mod() < C.DINNER_START) t += _t("\n\nAkşam sofrası 19:00'da burada kurulacak.");
      return t;
    },
    choices: () => {
      const ok = here("anne", "anne");
      const talked = flag("anne_sohbet");
      const list = [{ text: _t("Annenle sohbet et (20 dk)"), fn: talk, disabled: !ok || talked, reason: !ok ? _t("Annen şu an görüşemiyor.") : talked ? _t("Bugün annenle zaten uzun uzun konuştun.") : "" }];
      if (ok && ch() === 2 && !c().ipucu_anne) list.push({ text: _t("Babamı sor (10 dk)"), fn: askFather, disabled: flag("anne_babasor"), reason: flag("anne_babasor") ? _t("Annen bu konuyu kapattı. Yarın yine sor.") : _t`Gereken güven: 60 · şu anki: ${Math.floor((S.w.rels.anne || {}).guven || 0)}` });
      if (ok && ch() === 3 && !c().anne_haber) list.push({ text: _t("Annenin yanına otur, onu dinle (30 dk)"), fn: listen, main: true });
      if (isBetween(480, 1140)) list.push(informantChoice(sc, "kethuda", sc.after, KETHUDA));
      // Sofra burada kurulur: buradayken doğrudan katıl
      if (dinnerOpen()) list.unshift({ text: _t("Akşam sofrasına otur"), main: true, fn: sofraya });
      const kala = C.DINNER_START - mod(); if (ok && S.w.dinner === "bekliyor" && kala > 0 && kala <= 60) list.unshift({ text: _t`Sofrayı bekle (${kala} dk)`, main: true, fn: sofraBekle });   // 18:30 çağrısıyla gelen burada boş yere kalmasın
      return list;
    },
  });
  const sofraya = () => { sc.leave(); if (!R.scene) openScene("yemek"); };
  async function sofraBekle() { await sc.run({ title: _t("Sofra hazırlanırken bekliyorsun"), minutes: C.DINNER_START - mod(), kind: "sakin", mental: -2, physical: -1, traits: {}, live: false, real: 2.6 }); if (dinnerOpen()) sofraya(); else sc.menu(); }
  const KETHUDA = [
    _t("Kethüda Hatun hesap defterini kapatıyor: \"Bugün harem sakin, şehzadem. Cariyeler güz için yorgan dikiyor.\""),
    _t("Kethüda Hatun gülümsüyor: \"Anneniz bu sabah sizi sordu. Derslerinize gidip gitmediğinizi.\""),
    _t("Kethüda Hatun fısıldıyor: \"Mutfakta bugün helva kavruluyor. Akşam sofraya gelirse şaşırmayın.\""),
  ];
  async function talk() {
    const r = await sc.run({ title: _t("Annenle sohbet ediyorsun"), minutes: 20, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .4, ikna: .15, siyasi: .2 } });
    setFlag("anne_sohbet"); addCounter("anne_sohbet_n");
    changeRel("anne", "sevgi", 2); changeRel("anne", "guven", 1);
    const tk = useTalk("anne");
    if (tk.j) journal(tk.j, tk.hint ? "ogut" : "aile", ["anne"]);
    let t = tk.text;
    if (!knows("anne_murad") && (S.w.rels.anne || {}).sevgi >= 70) {
      learn("anne_murad");
      t += _t("\n\nSonra sesi alçalıyor: \"Geceleri ağabeyin için dua ediyorum. Manisa'dan mektup gecikince gözüme uyku girmiyor.\" Bunu sana ilk kez söylüyor.\n\nÖğrendin: Annen geceleri Murad için dua eder.");
    }
    sc.after(t, r);
  }
  async function askFather() {
    const r = await sc.run({ title: _t("Annene babanı soruyorsun"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { siyasi: .3 } });
    const g = Math.floor((S.w.rels.anne || {}).guven || 0);
    if (g < 60) {
      setFlag("anne_babasor"); changeRel("anne", "saygi", 1);
      sc.after(_t("Annen kalemini bırakıp sana uzun uzun bakıyor. \"Bu işler senin yaşına göre değil, oğlum. Baban ne yaptığını bilir.\" Konuyu kapatıyor; ama elindeki mektubu defterin altına itişini görüyorsun.\n\n") + _t("Yetmedi: Annenin sana güveni en az 60 olmalı; şu an ") + g + _t(". Onunla sohbet et, sofrasına katıl, sevdiği bir hediye ver; sonra yeniden sor."), r);
      return;
    }
    c().ipucu_anne = 1; changeRel("anne", "guven", 2);
    journal(_t("Annen anlattı: o gece ordudan, enişten Sokollu Paşa'dan bir mektup gelmiş. Baban okuyunca kıbleye dönüp Fatiha okumuş, sonra \"Bu gece gidiyorum, kimse bilmeyecek\" demiş."), "duyulan", ["ipucu"]);
    sc.after(_t("Annen bir süre susuyor, sonra cariyeleri dışarı gönderiyor. Fısıltıyla: \"O gece ordudan bir mektup geldi; enişten Sokollu Paşa'dan. Baban okuyunca uzun uzun sustu; sonra kalkıp yüzünü kıbleye döndü, Fatiha okudu. Ardından 'Bu gece gidiyorum, kimse bilmeyecek' dedi. Gerisini sorma.\"\n\nİpucu: ordudan bir mektup geldi; baban okuyunca Fatiha okudu ve aynı gece gitmeye karar verdi."), r);
  }
  async function listen() {
    const r = await sc.run({ title: _t("Annenle oturuyorsun"), minutes: 30, kind: "sosyal", mental: 2, physical: 0, traits: { siyasi: .6, sosyal: .3 } });
    addCounter("anne_haber"); changeRel("anne", "sevgi", 3); changeRel("anne", "guven", 3);
    journal(_t("Annen yeni düzeni anlattı: yakında İstanbul'a, Yeni Saray'a geçeceksiniz. Ağabeyin Murad artık tahtın varisi. Ona sadık kalmanı ve dilini tutmanı istedi."), "aile", ["taht"]);
    sc.after(_t("Annenin gözleri kızarmış ama sesi sakin: \"Deden Zigetvar önlerinde vefat etti, oğlum. Ölümünü ordudan bile sakladılar.\"\n\n") + (c().tahmin_dogru ? _t("Sonra sana dikkatle bakıyor: \"Sen bunu çoktan anlamıştın, değil mi? Kimseye söylemedin. Aferin, oğlum. Sır tutan, devlet tutar.\"\n\n") : "") + _t("Elini tutuyor. \"Yakında İstanbul'a, Yeni Saray'a geçeceğiz. Baban artık padişah, ağabeyin Murad onun varisi.\"\n\nSesi titriyor: \"Hanedanın kanunları serttir, oğlum. Ağabeyine sadık ol. Ne olursa olsun önce bana gel.\""), r);
  }
  return sc;
};

// ============================================================ hamam
SCENES.hamam = () => {
  const sc = placeScene("hamam", {
    intro: () => _t("Kubbenin yıldız biçimli ışık gözlerinden buhar yükseliyor. Kurnalardan sıcak su akıyor; tellak seni bekliyor."),
    choices: () => {
      const done = flag("hamam");
      return [
        { text: _t("Tellak seni yıkasın, sonra dinlen (45 dk)"), fn: bathe, disabled: done, reason: done ? _t("Bugün zaten hamama girdin.") : "" },
        { text: _t("Göbek taşında terle (15 dk)"), fn: sweat, disabled: flag("terle"), reason: flag("terle") ? _t("Bugün yeterince terledin. Fazlası başını döndürür.") : "" },
      ];
    },
  });
  async function bathe() {
    const r = await sc.run({ title: _t("Yıkanıyorsun"), minutes: 45, kind: "sakin", mental: -10, physical: -30, traits: { sabir: .2 } });
    setFlag("hamam"); S.p.health = Math.min(100, S.p.health + 2);
    journal(_t("Hamamda yıkandın; yorgunluğun büyük ölçüde geçti."), "beden");
    sc.after(_t("Sıcak su omuzlarından akıp gidiyor. Tellak sırtını keseliyor, sonra serin soğuklukta şerbet içiyorsun. Bedenin hafifledi."), r);
  }
  async function sweat() {
    const r = await sc.run({ title: _t("Terliyorsun"), minutes: 15, kind: "sakin", mental: -3, physical: -4, traits: {} });
    setFlag("terle");
    sc.after(_t("Sıcak mermerin üstüne uzanıp kubbedeki ışık gözlerini sayıyorsun. On yedi tane."), r);
  }
  return sc;
};

// ============================================================ ders odası
const LESSONS = [
  { id: "arapca", name: _t("Arapça ve Kur'an"), traits: { zeka: 1.2, sabir: .5 }, text: [_t("Hoca Sinan Efendi Arapça sarf kurallarını tahtaya yazdırıyor. Fiillerin çekimleri kafanda dönüp duruyor."), _t("Bugün Kur'an'dan bir sure okuyup anlamını konuşuyorsunuz. Hoca okuyuşunu düzeltiyor.")] },
  { id: "tarih", name: _t("Tarih"), traits: { siyasi: 1, zeka: .7 }, text: [_t("Hoca, Osman Gazi'nin rüyasını ve Söğüt'ten çıkan beyliği anlatıyor."), _t("Bugünün konusu Fatih'in İstanbul'u alışı. Hoca topların döküldüğü yeri haritada gösteriyor."), _t("Hoca Yavuz Sultan Selim'in Mısır seferini anlatıyor; deden Süleyman'ın babası.")] },
  { id: "siir", name: _t("Şiir ve hat"), traits: { zeka: .6, sabir: .8, sosyal: .2 }, text: [_t("Hoca bir gazelin vezinini çözdürüyor, sonra senden bir beyit yazmanı istiyor."), _t("Kamış kalemle harfleri çiziyorsun; hoca elif'in nasıl dik durması gerektiğini gösteriyor.")] },
];
SCENES.ders = () => {
  const sc = placeScene("ders", {
    intro: () => {
      if (!here("hoca", "ders") && weekdayNo(dayIndex()) === 4) return _t("Dershane boş. Bugün cuma, ders yok.");
      if (!here("hoca", "ders")) return _t("Dershane boş. Hoca Sinan Efendi burada 07:30–12:00 ve 13:00–15:30 arası ders verir; ikindiden sonra kütüphanededir.");
      if (weekdayNo(dayIndex()) === 4) return _t("Bugün cuma, ders yok; talebeler evlerinde. Hoca Sinan Efendi rahlesinin başında, kendi kitabını okuyor.");
      const m = mood("hoca");
      return _t("Hoca Sinan Efendi rahlesinin başında. ") + (m === "sert" ? _t("Bugün yüzü asık; tembelliğe tahammülü olmayacak gibi.") : m === "dalgin" ? _t("Gözlüğünün üstünden pencereye bakıyor, düşünceli.") : _t("Seni görünce ak sakalını sıvazlayıp gülümsüyor."));
    },
    choices: () => {
      const ok = here("hoca", "ders"), friday = weekdayNo(dayIndex()) === 4;
      // Günde en çok iki ders: üçüncüsü için hoca "yarın gel" der.
      const doneN = LESSONS.filter(l => flag("ders_" + l.id)).length, full = doneN >= 2;
      const list = LESSONS.map(l => {
        const done = flag("ders_" + l.id);
        const reason = friday ? _t("Cuma günleri ders yapılmaz.") : !ok ? _t("Hoca şu an burada değil.") : done ? _t("Bu dersi bugün yaptın.") : full ? _t("Bugün iki ders yaptın; hoca \"Yeter, gerisi yarına\" diyor.") : "";
        return { text: l.name + _t(" dersi (60 dk)"), fn: () => lesson(l), disabled: !!reason, reason: reason && (l === LESSONS[0] || done || full) ? reason : "" };
      });
      if (ok && ch() === 3 && !c().hoca_haber) list.push({ text: _t("Hocana yeni düzeni sor (20 dk)"), fn: askNew });
      if (ok && !flag("hoca_soru")) list.push({ text: _t("Hocanla sohbet et (15 dk)"), fn: () => hocaChat(sc) });
      return list;
    },
  });
  async function lesson(l) {
    const sert = mood("hoca") === "sert", st = streak("ders");
    const traits = scaled(l.traits, (sert ? 1.25 : 1) * st.mul);
    const r = await sc.run({ title: _t`${l.name} dersi`, minutes: 60, kind: "zihinsel", mental: sert ? 9 : 7, physical: 0, traits });
    setFlag("ders_" + l.id); addCounter("ders_toplam"); changeRel("hoca", "sevgi", 1);
    let t = pick(l.text);
    if (r.efficiency < 0.6) { t += _t("\n\nGözlerin kapanıyor; hoca sesini yükseltiyor: \"Uykusuz gelme derse!\""); changeRel("hoca", "saygi", -1); }
    else if (sert) t += _t("\n\nHoca bugün hiçbir hatanı affetmiyor. Yorucu ama çok şey öğrendin.");
    journal(l.name + _t(" dersine girdin."), "olay", ["ders"]);
    t += streakNote(st, "hoca");
    if (st.fresh && st.n >= 3) changeRel("hoca", "saygi", 1);
    sc.after(t, r);
  }
  async function askNew() {
    const r = await sc.run({ title: _t("Hocanla konuşuyorsun"), minutes: 20, kind: "zihinsel", mental: 2, physical: 0, traits: { siyasi: .8, zeka: .3 } });
    addCounter("hoca_haber"); changeRel("hoca", "guven", 2);
    journal(_t("Hoca Sinan Efendi, Fatih'in kanunnamesinden ve şehzadelerin kaderinden çekinerek söz etti. Seni sabırlı ve sadık olmaya çağırdı."), "olay", ["taht"]);
    sc.after(_t("Hoca kapıyı kapatıyor. \"Fatih'in kanunnamesini okuduk, hatırlar mısın? Nizam-ı âlem için…\" Cümleyi bitirmiyor.\n\n\"İlmine sarıl, oğlum. Ağabeyine sadık ol, kimsenin oyununa alet olma. Kalemle de devlete hizmet edilir.\""), r);
  }
  return sc;
};

// ============================================================ kütüphane
SCENES.kutuphane = () => {
  const sc = placeScene("kutuphane", {
    intro: () => _t("Deri ciltli yazmalar, mürekkep ve eski kâğıt kokusu.") + (here("hoca", "kutuphane") ? _t(" Hoca Sinan Efendi köşede okuyor.") : ""),
    choices: () => [
      { text: _t("Kitap oku (60 dk)"), fn: shelf, main: true },
      informantChoice(sc, "abdi", sc.after, ABDI),
      here("hoca", "kutuphane") && !flag("hoca_soru") ? { text: _t("Hocanla sohbet et (15 dk)"), fn: () => hocaChat(sc), small: true } : null,
      ch() === 2 && c().katip_defter === 1 && !c().ipucu_katip && !c().katip_red && !c().abdi_defter ? { text: _t("Abdi Efendi'ye kayıp defteri sor (10 dk)"), fn: askAbdi, small: true } : null,
      ch() === 2 && c().katip_defter === 1 && !c().ipucu_katip && !c().katip_red ? { text: _t("Kâtibin kayıp defterini ara (30 dk)"), fn: findLedger, disabled: flag("defter_ara"), reason: flag("defter_ara") ? _t("Bugün raflarda aradın. Yarın başka raflara bakarsın.") : _t("Mehmed Efendi'nin tımar defteri buralarda olmalı.") } : null,
    ],
  });
  // Kitaplar rafta dizili: büyük kitaplık açılır, kitaba dokununca raftan çekilir ve açılır (shelf.js).
  const shelfBooks = () => [...BOOKS.filter(b => !b.secret || c()[b.secret]), ...BOOK_ITEMS.filter(b => has(b.id))].map(b => {
    const d = Math.floor(S.w.books[b.id] || 0);
    return { ...b, read: d, done: d >= b.days, today: flag("oku_" + b.id), badge: !!(S.w.rozet || {})[b.id] };
  });
  function shelf() {
    sc.setText(_t("Abdi Efendi rafları gösteriyor: \"Hangisini istersiniz, şehzadem?\""));
    openShelf({ books: shelfBooks(), onRead: b => read(b, true), onClose: () => sc.menu() });
  }
  async function askAbdi() {
    const r = await sc.run({ title: _t("Abdi Efendi'ye defteri soruyorsun"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { gozlem: .2 } });
    c().abdi_defter = 1;
    sc.after(_t("Abdi Efendi gözlüğünü düzeltiyor: \"Kâtipler defterlerini hep alt rafa unutur, şehzadem. Tarih kitaplarının arkasına bakın.\""), r);
  }
  async function findLedger() {
    const helped = flag("bilgi_abdi") || !!c().abdi_defter;
    const r = await sc.run({ title: _t("Rafların arasında defter arıyorsun"), minutes: 30, kind: "zihinsel", mental: 3, physical: 1, traits: { gozlem: .5, sabir: .3 }, rep: "defter" });
    setFlag("defter_ara");
    const chance = .45 + T("gozlem") * .02 + (helped ? .2 : 0);
    if (Math.random() < chance) {
      c().katip_defter = 2;
      journal(_t("Kütüphanede kâtip Mehmed Efendi'nin kayıp tımar defterini buldun."), "olay", ["ipucu"]);
      sc.after((helped ? _t("Abdi Efendi'nin sözünü hatırlıyorsun: \"Kâtipler defterlerini hep alt rafa unutur.\" ") : "") + _t("Tarih kitaplarının arkasında, tozlu bir köşede kırmızı meşin ciltli bir defter: Kütahya'nın tımar kayıtları. Mehmed Efendi'nin mührü kapağında.\n\nDefteri kâtibe selamlıkta verebilirsin."), r);
    } else sc.after(_t("Rafları tek tek dolaşıyorsun ama defter yok.") + (helped ? "" : _t(" Belki kütüphaneci Abdi Efendi'ye sormak işe yarar; bu rafları ondan iyi bilen yok.")) + _t(" Yarın yeniden bakabilirsin."), r);
  }
  const ABDI = [
    _t("Abdi Efendi bir yazmanın sırtını onarıyor: \"Kitap da insan gibidir, şehzadem. İlgilenmezsen dağılır.\""),
    _t("Abdi Efendi rafları gösteriyor: \"Babanızın kitaplarının yarısını Manisa'dan biz taşıdık. Develerden biri neredeyse dereye düşüyordu!\""),
    _t("Abdi Efendi gülüyor: \"Hocanız bu hafta üç kez Siyer'i sordu. Okuyor musunuz diye.\""),
  ];
  async function read(b, fromShelf) {
    const before = Math.floor(S.w.books[b.id] || 0);
    const traits = {}; for (const k in b.traits) traits[k] = b.traits[k] * .35;
    const r = await sc.run({ title: _t`${b.name} okuyorsun`, minutes: 60, kind: "zihinsel", mental: bookDone("kitap_mesnevi") ? 3 : 6, physical: 0, traits, anim: "okuma", real: fromShelf ? 5 : 6 });
    setFlag("oku_" + b.id);
    // Çok yorgunken okunan bölüm akılda kalmaz, gün sayılmaz.
    const counted = r.efficiency >= .5;
    const now = Math.min(b.days, before + (counted ? 1 : 0));
    S.w.books[b.id] = now;
    hooks.sound("page");
    const tip = counted ? bookTip(b.id, before) : "";
    const calm = counted && !tip ? _t("Bugünkü bölüm dünkü konuyu derinleştirdi. Yeni bir şey yok, ama öğrendiklerin aklına iyice yerleşti.") : "";
    const perk = (BOOK_INFO[b.id] || {}).perk || "";
    if (tip) journal(b.name + ": " + tip, "bilgi", ["kitap"]);
    let t = (counted ? _t("Bugünkü bölümü bitirdin: ") + now + "/" + b.days + _t(" gün.") : _t("Çok yorgunsun; satırlar gözünün önünde kaydı. Bugünkü okuma sayılmadı."))
      + (tip ? _t("\n\n📜 Bu sayfadan öğrendin: ") + tip : calm ? "\n\n" + calm : "");
    const done = now >= b.days && before < b.days;
    if (done) {
      for (const k in b.traits) growTrait(k, b.traits[k]);
      journal(b.done, "olay", ["kitap"]);
      earn(10, _t("Hoca Sinan Efendi kitabı bitirdiğini duyup ödül gönderdi:"));
      t = b.done + (tip ? _t("\n\n📜 Bu sayfadan öğrendin: ") + tip : "") + _t("\n\nKitabı bitirmek sana kalıcı bir kazanç sağladı.") + (perk ? _t("\n✦ Kazancın: ") + perk : "");
      if (b.id === "siyer") changeRel("hoca", "sevgi", 3);
    }
    sc.after(t, r);
    return { tip, calm, read: now, done: now >= b.days, perk, line: gainsText(r) || (counted ? "" : _t("Çok yorgunsun; satırlar gözünün önünde kaydı. Bugünkü okuma sayılmadı.")) };
  }
  return sc;
};

// ============================================================ talim meydanı
SCENES.talim = () => {
  let mini = false;
  const sc = placeScene("talim", {
    intro: () => here("ferhad", "talim")
      ? weatherOf().id === "yagmur" ? _t("Yağmur çiseliyor; meydanın toprağı koyulaşmış ama sipahi çocukları ok atmayı bırakmıyor. Ferhad Ağa kollarını kavuşturmuş, seni bekliyor: \"Gel bakalım şehzadem, bugün ne çalışacağız?\"")
      : weatherOf().id === "kar" ? _t("Meydan karla kaplı; sipahi çocukları üşüyen ellerine hohlayıp ok atıyor. Ferhad Ağa kollarını kavuşturmuş, seni bekliyor: \"Gel bakalım şehzadem, bugün ne çalışacağız?\"")
      : _t("Toz kalkan meydanda sipahi çocukları ok atıyor. Ferhad Ağa kollarını kavuşturmuş, seni bekliyor: \"Gel bakalım şehzadem, bugün ne çalışacağız?\"")
      : isBetween(1050, 1080) ? _t("Talim dağılıyor. Ferhad Ağa atlara bakmaya ahıra geçmiş; Sipahi Bali hâlâ meydanda.")
      : _t("Sipahiler kendi aralarında çalışıyor, hedefler duvar dibinde. Ferhad Ağa sabahları ve ikindiden sonra burada olur."),
    choices: () => {
      const t = tired(), f = here("ferhad", "talim");
      return [
        { text: _t("Ok talimi (20 dk)"), fn: archMenu, disabled: !!t, reason: t || _t("Seviye ") + archOpen() + "/5 · " + _t("En iyi puanın: ") + S.w.best.archery + " / 50" },
        tournOpen() ? { text: _t("Okmeydanı müsabakası (ayın ilk üç günü)"), fn: tournMenu, main: !tournBlock(), disabled: !!(t || tournBlock()), reason: t || tournBlock() || _t("Giriş 15 akçe · birinciye 120 akçe") } : null,
        { text: _t("Zırhlı sipahiyle kılıç düellosu (30 dk)"), fn: sword, disabled: !!t, reason: t || "" },
        { text: _t("Meydanda koş (20 dk)"), fn: run, disabled: !!t },
        f ? { text: _t("Ferhad Ağa'yla konuş (10 dk)"), fn: () => ferhadChat(sc), disabled: flag("ferhad_sohbet"), reason: flag("ferhad_sohbet") ? _t("Ferhad Ağa'yla bugün konuştun. Şimdi talim zamanı.") : "" } : null,
        informantChoice(sc, "bali", sc.after, BALI),
      ];
    },
  });
  const BALI = [
    _t("Sipahi Bali kılıcını biliyor: \"Zırh ağırdır, şehzadem, ama alışırsınız. Ben ilk yıl her akşam ağladım.\""),
    _t("Bali gülüyor: \"Ferhad Ağa'nın bağırdığına bakmayın. Sizi en çok o över, arkanızdan.\""),
    _t("Bali ufka bakıyor: \"Sefere gidenlerden haber yok. Benim de iki kardeşim orada.\""),
  ];
  const baseDraw = sc.draw;
  sc.draw = (...a) => { if (!mini) baseDraw(...a); };
  // Okçuluk seviyeleri: bir seviyede 35 puan, sonrakini açar; atlı okçuluk binicilik ister
  const ARCH_NAME = [null, _t("Yakın hedef"), _t("Uzak hedef"), _t("Küçük hedef"), _t("Hareketli hedef"), _t("Atlı okçuluk"), _t("Direkteki elma"), _t("Mumun alevi")];
  const ARCH_INFO = [null, _t("Elli adımda büyük nişan tahtası."), _t("Yüz adım: hedef küçülür, rüzgâr daha çok savurur."), _t("Kabak büyüklüğünde bir nişan."), _t("İpe bağlı tahta sağa sola kayar."), _t("Dörtnala giden attan, kayan hedefe. Atın her adımı nişanı sarsar."),
    _t("Direğin tepesine bir elma konur. Ya vurursun ya ıskalarsın; her elma 10 puan."), _t("Şamdandaki mumun alevini okla söndür. Akşam karanlığında alev daha iyi görünür; her sönen mum 10 puan.")];
  const arch = () => S.w.okcu || (S.w.okcu = { best: {}, tourn: -1, wins: 0 });
  const archNeed = lv => lv === 6 ? ((arch().best[3] || 0) < 35 ? _t("Önce küçük hedef seviyesinde 35 puan al.") : "") : lv === 7 ? ((arch().best[6] || 0) < 20 ? _t("Önce bir atışta iki elma vur.") : "") : lv === 1 ? "" : (arch().best[lv - 1] || 0) < 35 ? _t("Önce ") + ARCH_NAME[lv - 1].toLowerCase() + _t(" seviyesinde 35 puan al.") : lv === 5 && S.p.traits.binicilik < 20 ? _t("Atlı okçuluk için binicilik en az 20 olmalı (şimdi ") + Math.floor(S.p.traits.binicilik) + ")." : "";
  const archOpen = () => { let n = 1; while (n < 5 && !archNeed(n + 1)) n++; return n; };
  // İlk talimde bir kez: nasıl oynanır kartı; "Anladım" deyince talim başlar, bir daha çıkmaz
  const OKI = {
    el: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V12M11 11.5V4.5a1.5 1.5 0 0 1 3 0V12M14 11.5V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7s-5-1.5-7-5l-1.3-2.4a1.4 1.4 0 0 1 2.4-1.4L8 13"/>',
    hedef: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    nefes: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/>',
    ruzgar: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
    yildiz: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  };
  function archHelp(then) {
    const row = (ic, t) => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${OKI[ic]}</svg><span>${t}</span></li>`;
    const body = `<div class="okh"><p class="okh-q">${_t("Ferhad Ağa yayı eline verir: \"Beş okun var. Acele etme, nefesine hâkim ol.\"")}</p>
      <div class="okh-hr"><i></i><b>➶</b><i></i></div>
      <ol>${row("el", _t("Ekrana basılı tut: nefesini tutarsın, nişangâh durulur."))}${row("hedef", _t("Nişangâh hedefin ortasına gelince parmağını kaldır; ok yaydan çıkar."))}
      ${row("nefes", _t("Nefesini en çok iki buçuk saniye tutabilirsin; sonra kolun titrer. Alttaki yeşil çizgi nefesini gösterir."))}
      ${row("ruzgar", _t("Rüzgâr oku savurur. Üstteki ok rüzgârın yönünü gösterir."))}
      ${row("yildiz", _t("Her talimde 5 ok atarsın. Merkeze ne kadar yakın vurursan o kadar çok puan."))}</ol>
      <p class="okh-not">${_t("Bir hedefte 35 puan alırsan sonraki hedef açılır.")}</p></div>`;
    modal(_t("Ok talimi"), body, [{ text: _t("Anladım"), main: true, fn: () => { arch().help = 1; then(); } }], "", true);
  }
  function archMenu() {
    if (!arch().help) return archHelp(archMenu);
    const open = archOpen();
    if (open === 1) return shoot(1);
    const acts = [1, 2, 3, 4, 5, 6, 7].map(lv => { const b = archNeed(lv); return { text: lv + ". " + ARCH_NAME[lv] + (arch().best[lv] ? " · " + _t("en iyi ") + arch().best[lv] : ""), main: lv === open && !b, disabled: !!b, reason: b || ARCH_INFO[lv], fn: () => shoot(lv) }; });
    acts.push({ text: _t("Kapat"), small: true });
    modal(_t("Ok talimi: hangi hedef?"), _t("Bir seviyede 35 puan alırsan sonraki açılır. 35 iyi, 40 çok iyi, 45 ve üstü mükemmel sayılır. Zor hedef daha çok geliştirir.\n\nBasılı tutarsan nefesini tutarsın ve nişan durulur; ama 2,5 saniyeden sonra kolun titrer. Her oktan sonra yay yeniden gerilirken nişan bir an geniş salınır."), acts);
  }
  const archSkill = lv => (lv === 5 ? S.p.traits.kuvvet * .4 + S.p.traits.gozlem * .2 + S.p.traits.binicilik * .4 : S.p.traits.kuvvet * .7 + S.p.traits.gozlem * .3) + (has("yay_kemankes") ? 32 : has("yay") ? 20 : 0) + (bookDone("kitap_okculuk") ? 8 : 0);
  const archWind = () => (has("oklar") ? 0.45 : 1) * (bookDone("kitap_okculuk") ? 0.8 : 1);
  async function shoot(lv = 1) {
    if (typeof lv !== "number") lv = 1;
    mini = true; sc.busy = true;
    sc.setText(lv + ". " + ARCH_NAME[lv] + ": " + ARCH_INFO[lv]);
    sc.setChoices([]);
    const res = await archery(document.getElementById("art"), {
      skill: archSkill(lv), wind: archWind(), m: mod(), level: lv, title: ARCH_NAME[lv],
      onShot: s => hooks.sound(s.score ? "hit" : "bow"),
    });
    mini = false; sc.busy = false;
    const score = res.score, best = S.w.best.archery, A = arch(), lvBest = A.best[lv] || 0;
    if (score > best && lv <= 5) S.w.best.archery = score;   // elma ve mum ayrı sayılır
    if (score > lvBest) A.best[lv] = score;
    const unlocked = lv < 5 && score >= 35 && lvBest < 35;
    addCounter("ok_toplam");
    const st = streak("talim"), lm = 1 + (lv - 1) * 0.12;
    const r = await sc.run({ title: _t("Okları topluyorsun"), minutes: 20, kind: "bedensel", mental: 2, physical: (5 + (lv === 5 ? 4 : 0)) * armorFatigue(), traits: scaled({ kuvvet: (.3 + score / 50 * 1.2) * lm, gozlem: .15 * lm, sabir: .2, ...(lv === 5 ? { binicilik: .4 } : {}) }, st.mul), rep: "ok" });
    let t = lv === 6 ? _t("Beş oktan ") + score / 10 + _t(" elmayı direğin tepesinden düşürdün.") : lv === 7 ? _t("Beş oktan ") + score / 10 + _t(" mumu söndürdün.") : _t`Beş oktan ${score} puan aldın.`;
    if (lv === 7 && score / 10 >= 3) t += _t(" Meydandaki askerler alkışlıyor: alevi okla söndürmek kemankeşlerin bile her gün yaptığı iş değil.");
    if (lv <= 5) t += score >= 45 ? _t(" Mükemmel!") : score >= 40 ? _t(" Çok iyi.") : score >= 35 ? _t(" İyi.") : lv < 5 ? _t(" Sonraki hedef için 35 puan gerekir.") : "";
    if (res.bonus) t += _t(" Altın halkayı ") + res.bonus + _t(" kez vurdun.");
    if (score > best && best > 0 && lv <= 5) t += _t(" Bu senin en iyi atışın!");
    if (lv === 3 && unlocked) t += "\n\n" + _t("Ferhad Ağa bir direğin tepesine elma koyuyor: \"Kabağı vurduysan, sıra elmada.\" Yeni hedef: ") + ARCH_NAME[6] + ".";
    if (lv === 6 && score >= 20 && lvBest < 20) t += "\n\n" + _t("Yeni hedef açıldı: ") + ARCH_NAME[7] + ".";
    if (unlocked) t += "\n\n" + (lv === 4 && archNeed(5) ? _t("Hareketli hedefi geçtin. Atlı okçuluk için biniciliğin daha çok gelişmeli.") : _t("Yeni seviye açıldı: ") + ARCH_NAME[lv + 1] + ".");
    if (here("ferhad", "talim")) t += score >= 45 ? _t(" Ferhad Ağa başını sallıyor: \"Bu el, dedenizin okçularına layık.\"") : score >= 35 ? _t(" Ferhad Ağa: \"İyi. Şimdi aynısını her gün yap.\"") : score >= 20 ? _t(" Ferhad Ağa: \"Fena değil. Nefesini tut, öyle bırak.\"") : _t(" Ferhad Ağa gülümsüyor: \"Ok gözle değil, sabırla atılır, şehzadem.\"");
    if (score >= 35) changeRel("ferhad", "saygi", 2);
    if (here("ferhad", "talim") && score >= 35 && !flag("ok_odul")) {
      setFlag("ok_odul");
      const prize = score >= 45 ? 30 : score >= 40 ? 20 : 10;
      earn(prize, _t("Babanın ihsanı:"));
      t += _t(" \"Bunu babanıza arz edeceğim.\" Akşamüstü babandan bir kese geliyor: ") + prize + _t(" akçe, okçuluğuna ihsan.");
    }
    journal(_t`Talim meydanında ok attın: ${score} puan.`, "olay", ["talim"]);
    t += streakNote(st, "ferhad");
    sc.after(t, r);
  }
  // Okmeydanı müsabakası: her ayın ilk üç günü, ayda bir kez
  const RIVALS = [_t("Kemankeş Davud"), _t("Sipahi Bali"), _t("Okçu Hasan Çelebi"), _t("Yeniçeri Kara Memi"), _t("Tatar Ali")];
  const monthKey = () => { const d = dateFor(dayIndex()); return d.y * 12 + d.mo; };
  const tournOpen = () => dateFor(dayIndex()).d <= 3;
  const tournBlock = () => !tournOpen() ? _t("Müsabaka ayın ilk üç günü olur.") : arch().tourn === monthKey() ? _t("Bu ayın müsabakasına katıldın.") : !isBetween(600, 960) ? _t("Müsabaka 10:00–16:00 arası.") : archOpen() < 3 ? _t("Katılmak için küçük hedef seviyesini aç.") : akce() < 15 ? _t("Giriş için 15 akçe gerek.") : "";
  function tournMenu() {
    const b = tournBlock();
    modal(_t("Okmeydanı müsabakası"), _t("Her ayın başında Kütahya'nın okçuları talim meydanında yarışır. Herkes küçük hedefe beş ok atar.\n\nGiriş 15 akçe. Birinciye 120 akçe ve itibar +4, ikinciye 40 akçe ve itibar +2, üçüncüye itibar +1.") + (A0() ? _t("\n\nŞimdiye kadar ") + A0() + _t(" kez birinci oldun.") : ""), [
      { text: _t("Katıl (15 akçe)"), main: !b, disabled: !!b, reason: b, fn: runTourn },
      { text: _t("Kapat"), small: true },
    ]);
  }
  const A0 = () => arch().wins || 0;
  async function runTourn() {
    if (tournBlock()) return;
    pay(15); arch().tourn = monthKey();
    mini = true; sc.busy = true;
    const rivals = [...RIVALS].sort(() => Math.random() - .5).slice(0, 3).map((n, i) => ({ n, s: Math.round(18 + Math.random() * 16 + i * 2 + Math.min(8, dayIndex() / 30)) }));
    sc.setText(_t("Davul vuruluyor. Rakiplerin sırayla atıyor:\n") + rivals.map(r => "• " + r.n + ": " + r.s).join("\n") + _t("\n\nŞimdi sıra sende. Basılı tut, nefesini tut, bırak."));
    sc.setChoices([]);
    const res = await archery(document.getElementById("art"), { skill: archSkill(3), wind: archWind(), m: mod(), level: 3, title: _t("Okmeydanı müsabakası"), onShot: s => hooks.sound(s.score ? "hit" : "bow") });
    mini = false; sc.busy = false;
    const A = arch(); if (res.score > (A.best[3] || 0)) A.best[3] = res.score;
    if (res.score > S.w.best.archery) S.w.best.archery = res.score;
    const rank = 1 + rivals.filter(r => r.s >= res.score).length;
    const prize = [0, 120, 40, 0, 0][rank], rep = [0, 4, 2, 1, 0][rank];
    if (rank === 1) A.wins = (A.wins || 0) + 1;
    if (prize) earn(prize, _t("Müsabaka ödülü:"));
    if (rep) addItibar(rep);
    const r = await sc.run({ title: _t("Müsabakadan dönüyorsun"), minutes: 90, kind: "bedensel", mental: 4, physical: 8 * armorFatigue(), traits: { kuvvet: .4 + res.score / 50, gozlem: .4, sabir: .3, cesaret: rank === 1 ? .4 : .1 }, rep: "ok" });
    let t = _t("Senin puanın: ") + res.score + _t(". Sıran: ") + rank + "/4.";
    t += rank === 1 ? _t("\n\nKazandın! Kemankeşler başlarını eğiyor; kadı efendi kesesini kendi eliyle uzatıyor.") : rank === 2 ? _t("\n\nİkincisin. Birinci gelen usta okçu elini sıkıyor: \"Gelecek ay belki siz.\"") : rank === 3 ? _t("\n\nÜçüncüsün. Kalabalık yine de alkışlıyor.") : _t("\n\nSonuncusun. Kimse bir şey demiyor, ama gelecek aya kadar talim etmen gerek.");
    if (here("ferhad", "talim") && rank === 1) { changeRel("ferhad", "saygi", 3); t += _t(" Ferhad Ağa'nın gözleri parlıyor."); }
    journal(_t`Okmeydanı müsabakasında ${ord(rank)} oldun (${res.score} puan).`, "olay", ["talim"]);
    sc.after(t, r);
  }
  // Kılıç düellosu: zırhlı sipahiye karşı zamanlama
  async function sword() {
    mini = true; sc.busy = true;
    sc.setText(_t("Zırhlı Bali kılıcını çekti. Gözünü gözünden ayırma."));
    sc.setChoices([]);
    const res = await swordDuel(document.getElementById("art"), {
      skill: S.p.traits.kuvvet + swordPower(), courage: S.p.traits.cesaret, endurance: S.p.traits.dayaniklilik, m: mod(), look: playerLook(), lives: (has("kalkan") ? 4 : 3) + (has("zirh_zincir") ? 1 : 0),
    });
    mini = false; sc.busy = false;
    addCounter("kilic_toplam"); if (res.won) addCounter("kilic_zafer");
    const st = streak("talim"), sw = bestSword(), wasDull = swordDull();
    const swMul = sw ? 1 + ({ 1: .1, 2: .2, 3: .35 }[sw.tier] || 0) * (wasDull ? 0.5 : 1) : 1;
    swordUse();
    const kr = Math.min(5, res.crits);
    const r = await sc.run({ title: _t("Kılıç talimi"), minutes: 30, kind: "bedensel", mental: 3, physical: 12 * armorFatigue(), traits: scaled({ kuvvet: (.5 + kr * .25 + (res.won ? .4 : 0)) * swMul, dayaniklilik: .25, cesaret: .3 + kr * .08 }, st.mul), rep: "kilic" });
    const f = here("ferhad", "talim");
    let t = res.won ? _t("Bali kılıcını indirip eğiliyor: \"Teslim, şehzadem.\"") : _t("Bali bugün seni yendi. Kalkmana elini uzatıyor.");
    t += _t("\n\nKritik: ") + res.crits + _t(" · Savuşturma: ") + res.parries + _t(" · Aldığın darbe: ") + res.hits;
    if (f) {
      changeRel("ferhad", "saygi", res.won ? 2 : 0); changeRel("ferhad", "sevgi", 1);
      if (res.won && !flag("kilic_odul")) { setFlag("kilic_odul"); earn(15, _t("Babanın ihsanı:")); t += _t("\n\nFerhad Ağa: \"Aferin! Bunu babanıza anlatacağım.\" Akşam babandan 15 akçelik bir ihsan kesesi geliyor."); }
      else if (!res.won) t += _t("\n\nFerhad Ağa: \"Kılıca değil, omuza bak; nereden geleceğini söyler.\"");
    }
    if (sw && !wasDull && swordDull()) t += "\n\n" + sw.name + _t(" köreldi. Çarşıdaki demirciye bileylet (10 akçe); yoksa etkisi yarıya iner.");
    else if (sw && wasDull) t += "\n\n" + _t("Kılıcın kör; darbelerin kesmiyor. Demirciye bileylet.");
    journal(res.won ? _t("Talimde kılıç düellosunu kazandın.") : _t("Talimde kılıç düellosunu kaybettin."), "olay", ["talim"]);
    t += streakNote(st, "ferhad");
    sc.after(t, r);
  }
  async function run() {
    const st = streak("talim");
    const r = await sc.run({ title: _t("Koşuyorsun"), minutes: 20, kind: "bedensel", mental: -1, physical: 8, traits: scaled({ dayaniklilik: .7, kuvvet: .15, sabir: .2 }, st.mul), rep: "kosu", anim: "kosu", real: 8 });
    sc.after(_t("Meydanın çevresinde tur atıyorsun. Nefesin açılıyor, bacakların yanıyor.") + streakNote(st, "ferhad"), r);
  }
  return sc;
};

// ============================================================ ahır
SCENES.ahir = () => {
  let mini = false;
  const sc = placeScene("ahir", {
    intro: () => {
      const b = S.w.horse.bond, hz = curHorse();
      let t = _t("Saman ve at kokusu. ") + hz.name + _t(" seni görünce ") + (b >= 60 ? _t("kişneyip başını omzuna dayıyor.") : b >= 40 ? _t("kulaklarını dikip sana dönüyor.") : _t("huysuzca başını sallıyor.")) + "\n\n" + _t`${hz.name} ile bağın: ${bondWord(b)}.`;
      const today = racesToday();
      if (today.length && mod() < 1050) t += _t("\n\nSeyis Hasan: \"Bugün Porsuk çayırında koşu var, şehzadem: ") + today.map(r => isEN ? "the " + r.name.replace(/^The /, "") : r.name.toLocaleLowerCase(LOC)).join(_t(" ve ")) + _t(". İkindi vakti başlar.\"");
      if (here("ferhad", "ahir")) t += _t("\n\nFerhad Ağa atların arasında; dizginleri, nalları tek tek yokluyor.");
      return t;
    },
    choices: () => {
      const fed = S.w.horse.fed === dayIndex(), t = tired(), hz = curHorse();
      const list = [
        { text: _t`${ek(hz.name, "i")} tımar et ve yemle (20 dk)`, fn: groom, disabled: fed, reason: fed ? _t`${ek(hz.name, "i")} bugün tımar ettin.` : _t("Kendi elinle bakarsan bağınız güçlenir.") },
        fed ? null : { text: _t("Seyis Hasan'a tımar ettir (10 dk)"), fn: hireGroom, small: true, reason: _t("Çabuk biter ama bağ pek güçlenmez.") },
        { text: _t`${ek(hz.name, "e")} bin (45 dk)`, fn: ride, disabled: !!t || !isBetween(420, 1080), reason: t || (!isBetween(420, 1080) ? _t("At binişi 07:00 ile 18:00 arasında.") : "") },
        { text: _t("At koşusu"), gun: "kosu", fn: raceMenu, main: racesToday().some(r => !raceBlock(r)), reason: racesToday().length ? _t("Bugün koşu günü · ikindi vakti") : _t("Koşu günleri: Salı, Perşembe, Cuma, Cumartesi, Pazar") },
        { text: _t("Cirit oyunu"), gun: "cirit", fn: ciritMenu, main: ciritDay() && CIRIT.some(g => !ciritBlock(g)), reason: ciritDay() ? _t("Bugün cirit günü · 14:00–17:00") : _t("Pazartesi ve Çarşamba öğleden sonra") },
        { text: _t("Atlarına ve takımına bak"), fn: () => { sc.leave(); R.stableOnly = true; R.html = {}; showTab("carsi"); } },
        here("ferhad", "ahir") ? { text: _t("Ferhad Ağa'yla konuş (10 dk)"), fn: () => ferhadChat(sc), disabled: flag("ferhad_sohbet"), reason: flag("ferhad_sohbet") ? _t("Ferhad Ağa'yla bugün konuştun.") : "" } : null,
      ];
      if (ch() === 2 && !c().ipucu_ahir) list.push({ text: _t("Seyis Hasan'a babanın atlarını sor (10 dk)"), fn: askGroom, disabled: flag("seyis_sor"), reason: flag("seyis_sor") ? _t("Hasan bugün ağzını açmayacak. Yarın yeniden dene.") : "" });
      return list.filter(Boolean);
    },
  });
  const baseDraw = sc.draw;
  sc.draw = (...a) => { if (!mini) baseDraw(...a); };
  // Tımar: önce el emeği (mini oyun), sonra yem seçimi. Bağ, tımarın kalitesine göre artar.
  async function groom() {
    const hz = curHorse();
    if (S.w.horse.fed === dayIndex()) return sc.menu();
    mini = true; sc.busy = true;
    const scEl = document.getElementById("scene"); scEl.classList.add("mg");
    sc.setText(hz.name + _t(" direğin yanında seni bekliyor. Seyis Hasan kaşağı, fırça, tarak ve toynak kazmasını diziyor.\n\nSürükleyerek tımar et: önce kaşağıyla çamuru ovala, sonra kuyruğa doğru fırçala. Yeleyi yukarıdan aşağı tara, en son toynaklara basılı tut."));
    sc.setChoices([]);
    const res = await groomHorse(document.getElementById("art"), {
      m: mod(), name: hz.name, horse: horseDraw(), bond: S.w.horse.bond,
      onEvent: k => hooks.sound(k === "annoy" ? "hit" : k === "step" || k === "done" ? "chime" : "click"),
    });
    mini = false; sc.busy = false; scEl.classList.remove("mg");
    const q = res.quality;
    let t = q >= 0.9 ? _t`${ek(hz.name, "in")} tüyleri ayna gibi parlıyor. Seyis Hasan ıslık çalıyor: "Sancakbeyinin ahırında böylesini görmedim, şehzadem."`
      : q >= 0.7 ? hz.name + _t(" tertemiz. Başını omzuna dayayıp burnuyla seni dürtüyor.")
      : q >= 0.45 ? _t("İş biraz aceleye geldi ama ") + hz.name + _t(" yine de memnun.")
      : hz.name + _t(" hâlâ tozlu. Seyis Hasan kaşlarını kaldırıp kalanını kendisi bitiriyor.");
    if (res.annoy >= 2) t += _t("\n\nKılın tersine fırçalarken huysuzlandı; bir süre sana kulak asmadı.");
    if (q >= 0.9) addCounter("timar_iyi");
    addCounter("timar");
    const feed = async kind => {
      const oats = kind === "yulaf" && take("yulaf");
      const r = await sc.run({ title: _t`${ek(hz.name, "i")} yemliyorsun`, minutes: 20, kind: "bedensel", mental: -2, physical: 3, traits: { binicilik: .15 + .3 * q, sabir: .15 + .3 * q }, anim: "timar", real: 4, extra: { oats, horse: horseDraw() } });
      const gain = Math.max(1, Math.round(2 + q * 6) + (oats ? 3 : 1) - Math.min(3, res.annoy));
      S.w.horse.fed = dayIndex(); S.w.horse.bond = Math.min(100, S.w.horse.bond + gain);
      journal(q >= 0.85 ? _t`${ek(hz.name, "i")} tımar ettin; ayna gibi parladı.` : _t`${ek(hz.name, "i")} tımar ettin.`, "olay", ["at"]);
      sc.after((oats ? _t("Önüne taze yulaf koyuyorsun. ") : _t("Önüne arpa koyuyorsun. ")) + (oats ? _t("Yulafı görünce sevinçle kişniyor.") : _t("Burnunu avucuna sürtüyor.")) + _t(" Bağın: ") + bondWord(S.w.horse.bond) + " (+" + gain + ").", r);
    };
    sc.setText(t + _t("\n\nŞimdi yemini ver."));
    sc.setChoices([
      { text: _t("Taze yulaf ver"), fn: () => feed("yulaf"), main: has("yulaf"), disabled: !has("yulaf"), reason: has("yulaf") ? _t("Atlar yulafa bayılır: bağ daha çok güçlenir.") : _t("Heybende yulaf yok. Hacı Ömer'in sandıklarında bulunur.") },
      { text: _t("Yemliğe arpa koy"), fn: () => feed("arpa") },
    ]);
  }
  // Seyise bırakmak: mini oyunsuz, az bağ
  async function hireGroom() {
    const hz = curHorse();
    const r = await sc.run({ title: _t`Seyis Hasan ${ek(hz.name, "i")} tımar ediyor`, minutes: 10, kind: "sakin", mental: -1, physical: 0, traits: { gozlem: .05 } });
    S.w.horse.fed = dayIndex(); S.w.horse.bond = Math.min(100, S.w.horse.bond + 1);
    sc.after(_t("Hasan atını tımar edip yemliyor. ") + hz.name + _t(" temiz ama gözü sende değil; bağınız ancak kendi elinle bakarsan güçlenir. Bağın: ") + bondWord(S.w.horse.bond) + " (+1).", r);
  }
  async function ride() {
    const bond = S.w.horse.bond, hz = curHorse(), k = (.6 + bond / 100) * (worn("eyer") ? 1.3 : 1);
    const r = await sc.run({ title: _t`${ek(hz.name, "e")} biniyorsun`, minutes: 45, kind: "bedensel", mental: -3, physical: 9, traits: { binicilik: 1 * k, dayaniklilik: .25, cesaret: .3 }, rep: "binis", anim: "binis", real: 8, extra: { horse: horseDraw() } });
    S.w.horse.bond = Math.min(100, bond + 2); addCounter("binis");
    let t = bond < 40 ? hz.name + _t(" bugün huysuz; iki kez seni üstünden atmaya yeltendi. Yine de dış avluda birkaç tur attınız.")
      : pick([_t`${ek(hz.name, "i")} dış avlunun etrafında tırısa kaldırıyorsun. Rüzgâr yüzüne çarpıyor.`, _t("Seyisle birlikte kale yamacına kadar çıkıyorsunuz. Aşağıda Kütahya ova gibi seriliyor."), _t`${ek(hz.name, "le")} dörtnala bir tur atıyorsun; seyis arkandan bağırıyor ama içinden gülüyor.`]);
    journal(_t`${ek(hz.name, "e")} bindin.`, "olay", ["at"]);
    sc.after(t, r);
  }
  // ---------- at koşusu
  // Koşu ve cirit pencereleri: durum şeridi, kısa bilgi çipleri, her yarış için bir kart
  const gi = {
    chip: (k, v, cls = "") => `<span class="gi-chip ${cls}"><small>${esc(k)}</small><b>${esc(v)}</b></span>`,
    card: (o) => `<div class="gi-card${o.lock ? " lock" : ""}${o.today ? " today" : ""}"><div class="gi-h"><b>${esc(o.name)}</b><span class="gi-days">${esc(o.days)}</span></div>`
      + `<div class="gi-meta">${o.meta.map(m => `<span>${esc(m)}</span>`).join("")}</div><p>${esc(o.info)}</p>`
      + (o.won ? `<div class="gi-won">🏆 ${esc(o.won)}</div>` : "") + (o.lock ? `<div class="gi-lock">🔒 ${esc(o.lock)}</div>` : "") + `</div>`,
    how: (t) => `<details class="gi-how"><summary>${esc(_t("Nasıl oynanır?"))}</summary><p>${esc(t)}</p></details>`,
    band: (on, t) => `<div class="gi-band${on ? " on" : ""}">${esc(t)}</div>`,
  };
  { const en0 = sc.enter; sc.enter = () => { en0(); if (R.autoRace) { R.autoRace = false; if (racesToday().some(r => !raceBlock(r))) raceMenu(); } }; }
  function raceMenu() {
    const st = raceState(), hz = curHorse();
    const wd = posWeek(), wx = weatherOf(), fedToday = S.w.horse.fed === dayIndex();
    const acts = RACES.filter(r => r.days.includes(wd) || !raceBlock(r)).map(r => {
      const b = raceBlock(r);
      return { text: _t("Katıl: ") + r.name + (r.entry ? " (" + r.entry + _t(" akçe)") : ""), main: !b, disabled: !!b, reason: b, fn: () => runRace(r) };
    });
    acts.push({ text: _t("Kapat"), small: true });
    const today = RACES.filter(r => r.days.includes(wd));
    let band;
    if (today.length) band = gi.band(true, _t("🏇 Bugün koşu günü: ") + today.map(r => r.name).join(", ") + _t(" · ikindi vakti 14:30–17:30"));
    else { let d = 1; while (d < 7 && !RACES.some(r => r.days.includes((wd + d) % 7))) d++;
      band = gi.band(false, _t("Bugün koşu yok. Sıradaki: ") + (d === 1 ? _t("yarın") : WEEKDAYS[(wd + d) % 7]) + " · " + RACES.filter(r => r.days.includes((wd + d) % 7)).map(r => r.name).join(", ")); }
    const chips = `<div class="gi-chips">` + gi.chip(_t("Atın"), hz.name + " · " + hz.breed)
      + gi.chip(_t("Hız / nefes / uysallık"), hz.hiz + " / " + hz.dayan + " / " + hz.uysal)
      + gi.chip(_t("Kondisyon"), fedToday ? _t("Yemlendi · hız +%2") : _t("Yemlenmedi · hız −%3"), fedToday ? "good" : "bad")
      + gi.chip(_t("Hava"), wx.name + (wx.slip > 1 ? _t(" · zemin kaygan") : ""), wx.slip > 1 ? "bad" : "")
      + gi.chip(_t("İtibarın"), Math.floor(itibar()) + " · " + itibarWord()) + `</div>`;
    const cards = RACES.map(r => gi.card({ name: r.name, days: raceDayNames(r), today: r.days.includes(wd),
      meta: [r.entry ? _t("Giriş ") + r.entry + _t(" akçe") : _t("Giriş ücretsiz"), _t("Ödül ") + r.prize.join(" / "), r.jumps + _t(" engel")],
      info: r.info, won: st.won[r.id] ? _t`${st.won[r.id]} kez kazandın` : "", lock: raceBlock(r) })).join("");
    const body = band + chips + (wx.slip > 1 ? `<p class="gi-note">${esc(_t("Kaygan zeminde atlamak zorlaşır, düşmek kolaylaşır; ama kazanırsan cesaretin daha çok artar."))}</p>` : "")
      + `<div class="gi-cards">${cards}</div>`
      + gi.how(_t("Sol taraf (ya da boşluk) basılı tutulunca atı zorlarsın; hızlanır ama nefesi biter. Soluksuz kalırsa yavaşlar. Orta düğme (ya da K) kamçıdır: 3 hakkın var, her biri iki saniye ani hız verir; birden fazla kamçı atını küstürür. Sağ taraf (ya da ↑) atlar: engelin önündeki yeşil şeritte bas."));
    modal(_t("At koşusu · Porsuk çayırı"), body, acts, "", true);
    document.getElementById("modal").classList.add("wide", "gim");
  }
  const posWeek = () => ((C.START_WEEKDAY + dayIndex()) % 7 + 7) % 7;
  async function runRace(r) {
    if (raceBlock(r)) return;
    if (r.entry) pay(r.entry);
    const nal = take("nal"), hz = curHorse(), hd = horseDraw(), fx = tackFx(), wx = weatherOf();
    fx.speed = (fx.speed || 1) * (S.w.horse.fed === dayIndex() ? 1.02 : 0.97);
    mini = true; sc.busy = true;
    const scEl = document.getElementById("scene"); scEl.classList.add("mg");
    sc.setText(r.name + _t(" başlıyor. Davullar vuruluyor, seyirciler çayırın kenarına dizilmiş.") + (nal ? _t` Nalbant sabah ${ek(hz.name, "i")} yeni nallarla nalladı.` : "") + _t("\n\nSol: basılı tut, atı zorla. Orta: kamçı (3 hak). Sağ: atla."));
    sc.setChoices([]);
    sc.amb = "cayir";
    const res = await horseRace(document.getElementById("art"), {
      race: r, m: Math.max(mod(), RACE_FROM), fx, nal, weather: wx,
      horse: { name: hz.name, hiz: hz.hiz, dayan: hz.dayan, uysal: hz.uysal, coat: hd.coat, mane: hd.mane, tack: hd.tack },
      rider: { binicilik: S.p.traits.binicilik, cesaret: S.p.traits.cesaret, dayaniklilik: S.p.traits.dayaniklilik, bond: S.w.horse.bond, look: playerLook() },
      onEvent: k => hooks.sound(k === "fall" || k === "stumble" || k === "winded" ? "hit" : k === "perfect" ? "coin" : k === "jump" || k === "whip" ? "click" : "chime"),
    });
    mini = false; sc.busy = false; sc.amb = ""; scEl.classList.remove("mg");
    const firstWin = res.place === 1 && !raceState().won[r.id];
    const rw = raceReward(r, res.place, fx);
    addCounter("kosu_toplam");
    const rr = await sc.run({ title: _t("Koşudan dönüyorsun"), minutes: 60, kind: "bedensel", mental: -2, physical: 14, traits: { binicilik: .8 + res.clean * .15, cesaret: .35 + (res.place === 1 ? .3 : 0) + res.perfect * .05 + (wx.slip > 1 ? .5 : 0), dayaniklilik: .3 }, rep: "kosu" });
    let t = res.place === 1 ? _t("Bitiş tuğunu herkesten önce geçiyorsun! Seyirciler ayağa kalkıyor, davullar susmuyor. Sancakbeyinin kethüdası ödül kesesini eline tutuşturuyor.")
      : res.place === 2 ? _t("İkinci geldin. Bir boy daha olsa birinciydin; çayırda herkes adını konuşuyor.")
      : res.place === 3 ? _t("Üçüncü oldun. Fena değil; ama ") + res.order[0].name + _t(" seni geçti.")
      : _t("Sonuncu geldin. ") + res.order[0].name + (wx.slip > 1 ? _t(" kazandı. Üstün başın çamur içinde atından iniyorsun.") : _t(" kazandı. Toz toprak içinde atından iniyorsun."));
    t += _t("\n\nTemiz atlayış: ") + res.clean + "/" + res.jumps + (res.falls ? _t(" · düşüş: ") + res.falls : "") + (rw.money ? _t(" · ödül: ") + rw.money + _t(" akçe") : "") + (rw.rep ? _t(" · itibar +") + rw.rep : "");
    if (firstWin) {
      const nx = RACES.find(x => x.after === r.id);
      t += nx ? _t("\n\nArtık \"") + nx.name + _t("\" yarışına da katılabilirsin (") + raceDayNames(nx) + ")." : _t("\n\nKütahya'nın en büyük koşusunu kazandın. Adın sancağın her köşesinde anılıyor.");
      if (r.tier >= 2) changeRel("ferhad", "saygi", 3);
      changeRel("anne", "sevgi", 1);
    }
    if (res.whipped > 1) { S.w.horse.bond = Math.max(0, S.w.horse.bond - (res.whipped - 1)); t += "\n\n" + hz.name + _t(" kamçıdan incindi; sana küskün bakıyor. Bağınız biraz zayıfladı."); }
    if (wx.slip > 1 && res.place === 1) t += _t("\n\nKaygan zeminde kazanmak cesaret ister; herkes bunu konuşuyor.");
    if (res.falls) t += _t("\n\nDüşerken dizini incittin.");
    if (res.falls) S.p.health = Math.max(0, S.p.health - 3 * res.falls);
    sc.after(t, rr);
  }
  // ---------- cirit
  function ciritMenu() {
    const cs = ciritState(), wx = weatherOf();
    const acts = CIRIT.map(g => { const b = ciritBlock(g); return { text: _t("Oyna: ") + g.name + (g.entry ? " (" + g.entry + _t(" akçe)") : ""), main: !b, disabled: !!b, reason: b, fn: () => runCirit(g) }; })
      .filter((a, i) => !CIRIT[i].after || cs.won[CIRIT[i].after]);
    acts.push({ text: _t("Kapat"), small: true });
    const cwd = posWeek(), cnext = cwd < 2 ? 2 - cwd : 7 - cwd;   // Pazartesi (0) ve Çarşamba (2)
    const band = ciritDay() ? gi.band(true, _t("🐎 Bugün cirit günü · öğleden sonra 14:00–17:00"))
      : gi.band(false, _t("Bugün cirit yok. Sıradaki: ") + (cnext === 1 ? _t("yarın öğleden sonra") : WEEKDAYS[(cwd + cnext) % 7] + _t(" öğleden sonra")));
    const chips = `<div class="gi-chips">` + gi.chip(_t("Günler"), _t("Pazartesi, Çarşamba · 14:00–17:00"))
      + gi.chip(_t("Binicilik"), String(Math.floor(S.p.traits.binicilik || 0)))
      + gi.chip(_t("Hava"), wx.name + (wx.slip > 1 ? _t(" · nişan zor") : ""), wx.slip > 1 ? "bad" : "")
      + gi.chip(_t("İtibarın"), Math.floor(itibar()) + " · " + itibarWord()) + `</div>`;
    const cards = CIRIT.map(g => gi.card({ name: g.name, days: g.entry ? g.entry + _t(" akçe") : _t("ücretsiz"),
      meta: [g.prize[0] ? _t("Kazanan takıma ") + g.prize[0] + _t(" akçe") : _t("Ödül yok · itibar ve binicilik kazanırsın"), _t("Binicilik en az ") + g.need],
      info: g.info, won: cs.won[g.id] ? _t`${cs.won[g.id]} kez kazandın` : "", lock: ciritBlock(g) })).join("");
    const body = band + `<p class="gi-intro">${esc(_t("Cirit, Türklerin eski atlı oyunudur: iki takım karşı karşıya dizilir, biniciler dörtnala çıkıp birbirine değnek fırlatır. Binici vurulursa puan; ata vurmak ayıptır. Havada yakalanan cirit en büyük ustalıktır."))}</p>`
      + chips + `<div class="gi-cards">${cards}</div>`
      + gi.how(_t("Hücumda rakibin üstünde bir nişan çizgisi iner çıkar; beyaz çizgi yeşildeyken bas. Savunmada halka sana doğru daralır; kesik çizgiye oturduğu an bas."));
    modal(_t("Cirit oyunu · Porsuk çayırı"), body, acts, "", true);
    document.getElementById("modal").classList.add("wide", "gim");
  }
  async function runCirit(g) {
    if (ciritBlock(g)) return;
    if (g.entry) pay(g.entry);
    const hz = curHorse(), hd = horseDraw(), wx = weatherOf(), cs = ciritState();
    const mates = [...g.mates];
    const husrev = (S.w.arcs && S.w.arcs.husrev && S.w.arcs.husrev.st >= 4);
    if (husrev) mates.push({ name: _t("Deli Hüsrev"), short: "Hüsrev", robe: "#7a1f2b", coat: "#3a2a22", mane: "#100806", skill: .8, dodge: .6 });
    mini = true; sc.busy = true;
    const scEl = document.getElementById("scene"); scEl.classList.add("mg");
    sc.setText(g.name + _t(" başlıyor. Takımlar çayırın iki ucuna dizildi; davul vuruldu.") + (husrev ? _t(" Deli Hüsrev senin takımında: \"Korkma şehzadem, arkanı ben kollarım!\"") : ""));
    sc.setChoices([]);
    sc.amb = "cayir";
    const res = await ciritGame(document.getElementById("art"), {
      m: Math.max(mod(), 540), weather: wx, mates, foes: g.foes,
      horse: { coat: hd.coat, mane: hd.mane, tack: hd.tack },
      rider: { binicilik: S.p.traits.binicilik, cesaret: S.p.traits.cesaret, gozlem: S.p.traits.gozlem, kuvvet: S.p.traits.kuvvet, bond: S.w.horse.bond, look: playerLook(), javelin: has("cirit_takimi") },
      onEvent: k => hooks.sound(k === "struck" || k === "foul" ? "hit" : k === "catch" || k === "hit" ? "coin" : k === "throw" ? "click" : "chime"),
    });
    mini = false; sc.busy = false; sc.amb = ""; scEl.classList.remove("mg");
    cs.last = dayIndex(); cs.played[g.id] = (cs.played[g.id] || 0) + 1; addCounter("cirit");
    const first = res.win && !cs.won[g.id];
    let money = 0, rep = res.win ? g.itibar[0] : res.draw ? g.itibar[1] : 0;
    if (res.win) { cs.won[g.id] = (cs.won[g.id] || 0) + 1; money = g.prize[0]; if (first) rep += 3; }
    else if (res.draw) money = g.prize[1];
    rep += res.catches; rep -= res.fouls * 2; if (g.tier === 1) rep = Math.max(-1, rep);   // talim maçı: acemi şehzade ilk denemesinde adını yitirmesin
    if (money) earn(money, _t("Cirit ödülü:"));
    if (rep) addItibar(rep);
    const rr = await sc.run({ title: _t("Ciritten dönüyorsun"), minutes: 75, kind: "bedensel", mental: -2, physical: 16,
      traits: { binicilik: .9 + res.dodges * .1, cesaret: .5 + res.catches * .25 + (wx.slip > 1 ? .4 : 0), kuvvet: .3 + res.hits * .1, gozlem: .2 + res.catches * .1, dayaniklilik: .3 }, rep: "cirit" });
    S.w.horse.bond = Math.min(100, S.w.horse.bond + 2);
    let t = res.win ? _t("Takımın kazandı! Seyirciler \"Maşallah!\" diye bağırıyor; sipahiler seni omuzlarında taşımaya yelteniyor.")
      : res.draw ? _t("Oyun berabere bitti. İki takım da atlarından inip birbirini kutluyor.")
      : _t("Takımın yenildi. Rakipler kibarca selam veriyor; ama bir dahaki sefere daha çok çalışman gerektiğini biliyorsun.");
    t += "\n\n" + _t("Skor ") + res.us + " – " + res.them + _t(" · isabet ") + res.hits + _t(" · yakalama ") + res.catches + _t(" · vurulma ") + res.hitBy + (money ? _t(" · ödül ") + money + _t(" akçe") : "") + (rep ? _t(" · itibar ") + (rep > 0 ? "+" + rep : "−" + -rep) : "");
    if (res.catches) t += _t("\n\nHavada cirit yakalamak az görülür; seyirciler adını birbirine soruyor.");
    if (res.fouls) { t += _t("\n\nAta cirit değdirdin. Yaşlı sipahiler başlarını sallıyor: \"Ata vurmak, yiğide yakışmaz.\""); changeRel("ferhad", "saygi", -1); }
    if (res.hitBy >= 3) { S.p.health = Math.max(0, S.p.health - 3); t += _t("\n\nÇok cirit yedin; omzun ve sırtın mosmor."); }
    if (first) {
      changeRel("ferhad", "saygi", 3); changeRel("baba", "saygi", 1);
      const nx = CIRIT.find(x => x.after === g.id);
      t += nx ? _t("\n\nArtık \"") + nx.name + _t("\" oyununa da çağrılırsın.") : _t("\n\nSancakbeyinin büyük ciridini kazandın. Babana bile haber gitti.");
      if (husrev) t += _t("\n\nDeli Hüsrev kahkahayla sırtına vuruyor: \"İşte Zigetvar'da böyle çarpışırdık!\"");
    }
    journal(g.name + ": " + res.us + "–" + res.them + (res.win ? _t(", kazandınız.") : res.draw ? _t(", berabere.") : _t(", yenildiniz.")), "olay", ["cirit"]);
    sc.after(t, rr);
  }
  async function askGroom() {
    const r = await sc.run({ title: _t("Seyisle konuşuyorsun"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2, gozlem: .3 } });
    const b = Math.floor(S.w.horse.bond);
    if (b >= 45) return groomClue(r, _t("Seyis Hasan, Kırat'ın parlayan yelesine bakıp gülümsüyor: \"Atına bu kadar iyi bakan bir şehzadeden bir şey saklamam.\" Sesini alçaltıyor.\n\n"));
    setFlag("seyis_sor");
    sc.setText(withGains(_t("Seyis Hasan yemliği doldurmaya devam ediyor. \"Atlar konuşmaz, şehzadem. Seyis de konuşmaz.\" Kırat'ın boynunu sıvazlayıp ekliyor: \"Hem atına bakmayan şehzadeye at sırrı söylenmez.\"\n\n") + _t("Yetmedi: Kırat'la bağın en az 45 olmalı; şu an ") + b + _t(". Atını tımar et, yemle, bin. Ya da…"), r));
    sc.setChoices([
      { text: _t("Avucuna 15 akçe sıkıştır"), disabled: akce() < 15, reason: akce() < 15 ? _t("15 akçen yok.") : "", fn: async () => {
        if (!pay(15)) return sc.menu();
        const r2 = await sc.run({ title: _t("Seyise bahşiş veriyorsun"), minutes: 5, kind: "sosyal", mental: 0, physical: 0, traits: { siyasi: .1 } });
        groomClue(r2, _t("Hasan akçeleri kuşağına sokuyor, etrafına bakınıyor. "));
      } },
      { text: _t("Peki, sonra konuşuruz"), fn: () => sc.after(_t("Hasan başını sallayıp işine dönüyor. Kırat'ı her gün tımar edersen belki dili çözülür.")), small: true },
    ]);
  }
  function groomClue(r, lead) {
    c().ipucu_ahir = 1;
    journal(_t("Seyis Hasan anlattı: baban yüksüz, çadırsız, en hızlı yol atlarıyla gitmiş; \"Bursa'da bile durmayacağım, menzillerde taze at bekliyor\" demiş."), "duyulan", ["ipucu"]);
    sc.after(lead + _t("\"Babanız en hızlı yol atlarını aldırdı, şehzadem. Ne yük ne çadır; yalnız bir heybe. Eyerini ben vurdum, kulağıma eğilip 'Bursa'da bile durmayacağım, Hasan; menzillerde taze at bekliyor' dedi.\"\n\nİpucu: Bursa yolu yalnızca başlangıç; baban çok daha uzağa, durmadan gidiyor."), r);
  }
  return sc;
};
const ciritState = () => (S.w.cirit ||= { won: {}, played: {}, last: -1 });
const ciritDay = () => [0, 2].includes(((C.START_WEEKDAY + dayIndex()) % 7 + 7) % 7);
function ciritBlock(g) {
  const cs = ciritState();
  if (g.after && !cs.won[g.after]) return _t("Önce ") + (isEN ? CIRIT.find(x => x.id === g.after).name : CIRIT.find(x => x.id === g.after).name.toLocaleLowerCase(LOC)) + _t(" kazanmalısın.");
  if (!ciritDay()) return _t("Cirit Pazartesi ve Çarşamba öğleden sonra oynanır.");
  const m = mod();
  if (m < 840) return _t("Oyun 14:00'te başlar.");
  if (m >= 1020) return _t("Bugünün ciridi bitti.");
  if (ciritState().last === dayIndex()) return _t("Bugün zaten cirit oynadın.");
  if (!meets(S.p.traits.binicilik || 0, g.need)) return _t("Ferhad Ağa: \"Önce at üstünde dengede dur, şehzadem.\"") + " " + needWord(_t("Binicilik"), g.need, S.p.traits.binicilik || 0);
  if (S.w.akce < g.entry) return g.entry + _t(" akçen yok.");
  if (S.p.physical >= 80) return _t("Cirit için fazla yorgunsun.");
  return "";
}
const bondWord = b => b >= 80 ? _t("çok güçlü") : b >= 60 ? _t("sıcak") : b >= 40 ? _t("gelişiyor") : _t("zayıf");

// ============================================================ avlu ve kapı
SCENES.avlu = () => {
  const kapali = (m = mod()) => { const k = hooks.kimVar && hooks.kimVar("avlu", m); return k ? !k.acik : m < 390 || m >= 1170; };   // resimle aynı saat
  const sc = placeScene("avlu", {
    intro: () => {
      if (kapali()) return _t("Avlu karanlık; muhafızlar ateşin başında.");
      return _t("Kapıda muhafızlar, avluda ulaklar ve arzuhalciler.") + (isBetween(480, 1080) ? _t(" Hacı Ömer sandıklarını açmış.") : "");
    },
    choices: () => {
      const list = [idleChoice("avlu", _t("Kapıdan dışarıyı izle (30 dk)"), watch)];
      if (isBetween(480, 1080)) list.push({ text: _t("Hacı Ömer'in sandıklarına bak"), fn: () => { sc.leave(); R.chestOnly = true; R.html = {}; showTab("carsi"); }, main: true });
      if (!flag("muhafiz")) list.push({ text: _t("Muhafızlarla konuş (15 dk)"), fn: guards });
      if (ch() === 2 && !c().ipucu_avlu && c().avlu_gece && isBetween(1260, 1410)) list.push({ text: _t("Davud'la konuş (15 dk)"), fn: nightGuard, main: true });
      return list;
    },
  });
  async function watch() {
    const r = await sc.run({ title: _t("Dışarıyı izliyorsun"), minutes: 30, kind: "sakin", mental: 1, physical: 1, traits: { gozlem: .12, siyasi: .04 }, rep: "avlu", anim: "disari", real: 14 });
    const m = mod(), wet = ["yagmur", "kar"].includes(weatherOf().id);
    const events = kapali(m) ? [_t("Gece sessiz. Yalnızca nöbet değişimini görüyorsun.")]
      : [_t("Bir çömlekçi, sarayın mutfağı için çini kâseler getiriyor. Muhafızlar sandıkları tek tek açıyor."),
        wet ? _t("Sırılsıklam bir ulak geliyor; mektubunu kâtibe verip hemen geri dönüyor.") : _t("Toz içinde bir ulak geliyor; mektubunu kâtibe verip hemen geri dönüyor."),
        _t("Köylüler arzuhal getirmiş. Kâtip onları sıraya diziyor, çoğunu yarına bırakıyor."),
        _t("Bir grup sipahi atlarını sulamak için avluya giriyor. Seni görünce selama duruyorlar."),
        _t("Bursa'dan bir kervan geçiyor: develer ipek ve kumaş yüklü. Kervancı başı kapıda yol izni gösteriyor."),
        wet ? _t("İki sipahi dörtnala kapıdan çıkıyor; nallar çamur sıçratıyor. Ovada kuşlar havalanıyor.") : _t("İki sipahi dörtnala kapıdan çıkıyor; arkalarında toz bulutu. Ovada kuşlar havalanıyor.")];
    const t = pick(events);
    journal(_t("Avluda gözledin: ") + t.charAt(0).toLocaleLowerCase(LOC) + t.slice(1), "gozlem");
    sc.after(t, r);
  }
  async function guards() {
    const r = await sc.run({ title: _t("Muhafızlarla konuşuyorsun"), minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .3, gozlem: .2 } });
    setFlag("muhafiz");
    let t;
    if (ch() === 2 && !c().ipucu_avlu) {
      c().avlu_gece = 1;
      sc.setText(withGains(_t("Muhafızbaşı dikleşiyor: \"O gece kimse bir şey görmedi, şehzadem.\" Genç muhafız Davud gözlerini kaçırıyor. Geceleri kapıda o bekliyor."), r));
      const can = T("cesaret") >= 14 || itibar() >= 16;
      sc.setChoices([
        { text: _t("Rüşvet ver (10 akçe)"), disabled: akce() < 10, reason: akce() < 10 ? _t("10 akçen yok.") : "", fn: async () => {
          if (!pay(10)) return sc.menu();
          const r2 = await sc.run({ title: _t("Muhafıza bahşiş veriyorsun"), minutes: 5, kind: "sosyal", mental: 0, physical: 0, traits: { siyasi: .1, cesaret: -0.2 } });
          addItibar(-1); r2.itb = -1;   // şehzade rüşvetle iş görürse adı küçülür
          gateClue(r2, _t("Muhafızbaşı akçeyi cebine atıp Davud'a başını sallıyor: "));
        } },
        { text: _t("⚔ Emret: \"Konuş!\""), disabled: !can, reason: can ? "" : _t("Cesaret 14 ya da itibar 16 gerekir."), fn: async () => {
          const r2 = await sc.run({ title: _t("Muhafızbaşına emrediyorsun"), minutes: 5, kind: "sosyal", mental: 2, physical: 0, traits: { cesaret: .4, siyasi: .1 } });
          addCounter("muhafiz_emir");
          gateClue(r2, _t("Muhafızbaşı gözlerini indiriyor: \"Söyle, Davud!\" "));
        } },
        { text: _t("Gece Davud'a gel"), fn: () => sc.after(_t("Gece, muhafızbaşı uyurken gelirsin.")), small: true },
      ]);
      return;
    } else if (ch() === 3) t = _t("Muhafızlar heyecanlı: \"İstanbul'a taşınıyormuşuz, şehzadem!\"");
    else t = pick([_t("Muhafızbaşı gülüyor: \"Bu kapıdan her gün yüz dert geçer, şehzadem.\""), _t("\"Zigetvar düştü mü acaba?\" diye soruyor bir muhafız. Kimse bilmiyor.")]);
    sc.after(t, r);
  }
  async function nightGuard() {
    const r = await sc.run({ title: _t("Gece nöbetçisiyle konuşuyorsun"), minutes: 15, kind: "sosyal", mental: 2, physical: 0, traits: { sosyal: .4, cesaret: .15 } });
    gateClue(r, _t("Davud meşale başında üşüyor. Bir parça peynir uzatıyorsun; dili çözülüyor: "));
  }
  function gateClue(r, lead) {
    c().ipucu_avlu = 1;
    journal(_t("Davud anlattı: akşam ezanında Zigetvar'dan köpük içinde bir ulak gelmiş; birkaç saat sonra baban, sancak açmadan, yalnız üç adamla batı kapısından çıkıp Bursa yoluna sapmış."), "duyulan", ["ipucu"]);
    sc.after(lead + _t("\"Akşam ezanında bir ulak geldi, şehzadem; atı köpük içindeydi, Zigetvar'dan geliyorum dedi. Gece yarısı babanız çıktı: sancak açmadan, davul çalmadan, yanında yalnız üç adam. Batı kapısından Bursa yoluna saptı.\"\n\nİpucu: ulak ordudan geldi, baban birkaç saat sonra gizlice batıya çıktı."), r);
  }
  return sc;
};

// ============================================================ selamlık
// baban dairesinde, uyanık ve divan kurulu değil: huzura çıkılabilir
export const babaIceride = () => !fatherAway() && placeNow("baba") === "baba" && !(divanDay() && isBetween(420, 600)) && (isBetween(600, 780) || isBetween(1050, 1140));
hooks.babaIceride = () => { try { return !!S && babaIceride(); } catch (e) { return false; } };
hooks.simdiNe = id => id === "baba" && !fatherAway() && isBetween(480, 600) && (divanDay() || dayIndex() === 0) ? _t("Sancağın divanında, beylerle") : "";   // Aile sayfası: yalnız divan sabahında divanda
SCENES.baba = () => {
  const sc = placeScene("baba", {
    intro: () => {
      if (!fatherAway() && dayIndex() === 0 && mod() < 600) return ((S.w.events || {}).babadivan || {}).done == null
        ? _t("Selamlıkta babanın divanı kuruluyor. Çavuş seni görünce eğiliyor: \"Babanız sizi yanına istedi, şehzadem. Buyurun.\"")
        : _t("Divan dağılıyor; beyler avluda atlarını istiyor. Çavuş gülümsüyor: \"Babanız sizden memnun kaldı, şehzadem.\"");
      if (!fatherAway() && divanDay() && mod() < 420) return _t("Bugün divan günü. Beyler sekizde toplanacak; kâtip Mehmed Efendi defterlerini sıraya diziyor.");
      if (!fatherAway() && divanDay() && mod() < 600) return _t("Bugün divan günü. Sancağın beyleri babanın huzurunda toplanıyor; baban çavuşla haber yollamış: \"Oğlum da gelsin, yanımda otursun.\"");
      if (!fatherAway() && isBetween(1050, 1140)) return _t("Babanın dairesinin kapısı aralık. Çavuş seni görünce eğiliyor: \"Babanız akşamüstü kimseyi beklemiyor, şehzadem. Size kapısı açıktır.\"");
      if (!fatherAway() && isBetween(1230, 1260)) return _t("Selamlığın içinden ney sesi ve kahkahalar geliyor. Baban gece meclisinde, şairler ve musahipleriyle.");
      if (!fatherAway()) return mod() < 600
        ? _t("Bugün divan günü değil; baban sabah işlerini defterdarla görüyor. Kapıdaki çavuş seni durduruyor: \"Babanızın huzuruna çağrılmadan girilmez, şehzadem.\"")
        : babaIceride() ? _t("Baban içeride. Çavuş eğiliyor: \"Haber vereyim mi, şehzadem?\"") : placeNow("baba") === "bahce" ? _t("Selamlığın kapısı kapalı. Çavuş eğiliyor: \"Babanız bahçede, musahipleriyle, şehzadem.\"")
          : placeNow("baba") === "anne" ? _t("Selamlığın kapısı kapalı. Çavuş eğiliyor: \"Babanız akşam sofrasında, şehzadem.\"")
          : placeNow("baba") === "disari" ? _t("Selamlığın kapısı kapalı. Çavuş eğiliyor: \"Babanız ata bindi, şehzadem. İkindide döner.\"")
          : _t("Selamlığın kapısı kapalı. Çavuş eğiliyor: \"Babanız meşgul, şehzadem. Çağırırsa haber veririm.\"");
      if (divanDay() && mod() < 600) return _t("Bugün divan günü. Babanın yokluğunda divanı kethüda Bayram Ağa topluyor; kâtipler minderleri diziyor.");
      if (ch() >= 3) return _t("Selamlıkta sandıklar hazırlanıyor. Kâtipler defterleri bağlıyor; herkes İstanbul'a taşınmanın telaşında.");
      if (isBetween(540, 750)) return _t("Selamlığın önünde dilekçeli köylüler birikmiş. Babanın minderi boş; kâtip Mehmed Efendi arzuhalleri sıraya diziyor.");
      return _t("Selamlık bomboş. Babanın minderi yerinde ama divan kurulmuyor. Yalnızca yaşlı kâtip Mehmed Efendi defterlerin başında.");
    },
    choices: () => {
      const list = [];
      if (babaIceride()) list.push({ text: _t("Babanın huzuruna çık (20 dk)"), gun: "babahuzur", fn: huzur, main: !flag("huzur"), disabled: flag("huzur"), reason: flag("huzur") ? _t("Yarın yine gel.") : _t("Seni bekliyor.") });
      if (!fatherAway() && mod() < 600 && !divanDay() && dayIndex() > 0) list.push({ text: _t("Sabah işlerini kapı aralığından dinle (20 dk)"), fn: listen, disabled: flag("divan"), reason: flag("divan") ? _t("Bugün yeterince dinledin.") : "" });
      const kd = c().katip_defter || 0;
      if (fatherAway() && ch() === 2 && !c().ipucu_katip) {
        if (!kd) list.push({ text: _t("Kâtiple konuş (15 dk)"), fn: clerk });
        else if (kd === 2) list.push({ text: _t("Defteri kâtibe ver (10 dk)"), fn: giveLedger, main: true });
        if (kd === 1) list.push({ text: _t("Kâtibi sıkıştır: menzilleri sor (10 dk)"), fn: bluff, disabled: !meets(T("siyasi"), 10) || flag("katip_kapali"), reason: flag("katip_kapali") ? _t("Kâtip bugün tetikte; ağzını açmaz.") : !meets(T("siyasi"), 10) ? needWord(_t("Siyasi bilgin"), 10, T("siyasi")) + _t(" Yoksa defterini bul.") : _t("Ferman yazdığını bildiğini sezdir.") });
        if (kd === 1 && !questTaken("katip_defter")) list.push({ text: _t("Kâtibe defterini aramayı öner"), fn: () => { sc.speaker = "katip"; sc.lastSocial = true; sc.setText(_t("Kâtip umutla bakıyor: \"Defteri mi diyorsunuz, şehzadem?\"")); ledgerOffer(); }, small: true });
        if (kd) list.push(informantChoice(sc, "katip", sc.after, KATIP));
      } else if (mod() < 480 || mod() >= 600 || fatherAway()) list.push(informantChoice(sc, "katip", sc.after, KATIP));   // divan sürerken yazıyor
      return list;
    },
  });
  const KATIP = [
    _t("Kâtip Mehmed Efendi divitini siliyor: \"Bugün yazacak çok ferman var, şehzadem. Elim kurudu.\""),
    _t("Kâtip başını sallıyor: \"Kütahya'nın vergi defterleri bitmez. Her köy bir dert.\""),
  ];
  // Kapı açılır: babanla yüz yüze (huzur.js). Kapıdan dönersen gün yanmaz.
  async function huzur() {
    const soh = hooks.babaSohbet && hooks.babaSohbet(), o = await huzurAc({ gece: mod() > 1110, sohbet: soh }); if (!o.girdi) return sc.menu();
    setFlag("huzur"); setFlag("baba_huzur"); addCounter("baba_huzur"); const kac = counter("baba_huzur"), sz = o.sohbet == null ? null : soh.a[o.sohbet], tr = { sosyal: .15 + o.selam * .05 }; if (o.akil) tr[o.akil] = (tr[o.akil] || 0) + .3; if (o.sinav != null) tr.siyasi = (tr.siyasi || 0) + [.1, .25, .5][o.sinav];
    if (sz) for (const [k, n] of Object.entries(sz.tr)) tr[k] = (tr[k] || 0) + n;
    const r = await sc.run({ title: _t("Babanın huzurundasın"), minutes: 20, kind: "sosyal", mental: 1, physical: 0, traits: tr, hemen: true, live: false });
    if (sz) sz.rel.forEach(([d, n]) => changeRel("baba", d, n)); changeRel("baba", "sevgi", o.hal ? 2 : .5); changeRel("baba", "saygi", o.puan - 2); if (o.sinav === 2) changeRel("baba", "guven", 2);
    const kese = kac === 3 || (o.bitti && o.puan >= 5); if (kese) earn(kac === 3 ? 20 : 12, _t("Babanın ihsanı:"));
    journal(o.puan >= 4 ? _t("Babanın huzuruna çıktın; alnından öptü.") : _t("Babanın huzuruna çıktın."), "olay", ["baba"]);
    sc.after(kese ? _t("Kapı ardından kapanıyor. Avucunda babanın verdiği küçük kese var.") : o.puan >= 3 ? _t("Kapı ardından kapanıyor. Babanın sesi hâlâ kulağında.") : o.puan === 2 ? _t("Kapı ardından kapanıyor. Baban yeniden kâğıtlarına dönüyor.") : _t("Kapı ardından kapanıyor. Babanın kaşları çatık kaldı."), r);
  }
  async function listen() {
    const r = await sc.run({ title: _t("Kapı aralığından dinliyorsun"), minutes: 20, kind: "zihinsel", mental: 3, physical: 0, traits: { siyasi: .8, gozlem: .3 } });
    setFlag("divan");
    sc.after(pick([_t("Beyler bir köyün vergisini tartışıyor. Baban kısa kesiyor: \"Reaya ezilmesin.\""), _t("Bir tımar davası görülüyor. İki sipahi aynı köyü istiyor; baban defterleri getirtiyor."), _t("Kütahya kadısı çarşıdaki narh fiyatlarını okuyor. Baban dikkatle dinliyor.")]), r);
  }
  async function clerk() {
    const r = await sc.run({ title: _t("Kâtiple konuşuyorsun"), minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { siyasi: .3, sosyal: .2 } });
    c().katip_defter = 1;
    journal(_t("Kâtip Mehmed Efendi babanı konuşmadı; kütüphaneye götürdüğü tımar defterini kaybettiği için başı dertteymiş."), "olay", ["ipucu"]);
    sc.setText(withGains(_t("Kâtip Mehmed Efendi defterlerini karıştırıyor. \"Bir şey bilmem, şehzadem.\" Terini siliyor: \"Kütahya'nın tımar defterini kütüphaneye götürmüştüm, kayboldu. Babanız sorarsa başım gider.\"\n\nDefterini bulursan belki dili çözülür."), r));
    ledgerOffer();
  }
  // Defteri aramayı üstlenmek oyuncunun seçimi; üstlenmezse kâtibe sonra yine söyleyebilir
  function ledgerOffer() {
    offerQuest(sc, "katip_defter", {
      yesText: _t("\"Defterini ben ararım, Efendi.\""), noText: _t("\"Bu senin işin, Efendi.\""),
      yes: () => { c().katip_red = 0; sc.after(_t("Kâtibin yüzü aydınlanıyor: \"Allah sizden razı olsun! Kütüphanede, tarih kitaplarının oralarda bırakmış olmalıyım.\"")); },
      no: () => { c().katip_red = 1; sc.after(_t("Kâtip başını eğiyor. \"Haklısınız, şehzadem.\" Ama elleri hâlâ titriyor.")); },
    });
  }
  async function giveLedger() {
    const r = await sc.run({ title: _t("Defteri kâtibe veriyorsun"), minutes: 10, kind: "sosyal", mental: 0, physical: 0, traits: { sosyal: .2, ikna: .15, siyasi: .2 } });
    c().katip_defter = 3; clerkClue();
    sc.after(_t("Mehmed Efendi defteri alnına götürüyor. \"Allah razı olsun, şehzadem!\" Sesini alçaltıyor: \"Babanız gitmeden Üsküdar'a kadar bütün menzillere at hazırlansın diye ferman yazdırdı. Ben yazdım. Tuhafı şu: emir padişahımızdan değil, ordudaki Sokollu Paşa'nın mektubundan geliyordu. Altında da 'kimseye bir şey söylenmesin' kaydı vardı.\"\n\nİpucu: yol Üsküdar'a, İstanbul'un karşısına gidiyor; emri padişah değil Sokollu Paşa vermiş."), r);
  }
  async function bluff() {
    const r = await sc.run({ title: _t("Kâtibi sıkıştırıyorsun"), minutes: 10, kind: "sosyal", mental: 2, physical: 0, traits: { siyasi: .4, cesaret: .1 } });
    if (Math.random() < .5 + (T("siyasi") - 10) * .05) {
      c().katip_defter = 3; clerkClue();
      sc.after(_t("\"Menzillere at hazırlansın diye ferman yazdınız, değil mi?\" Kâtip bembeyaz kesiliyor, sonra pes ediyor: \"Üsküdar'a kadar… bütün menzillere. Emir padişahımızdan değil, Sokollu Paşa'nın mektubundan geldi. Ne olur benden duyduğunuzu söylemeyin.\"\n\nİpucu: yol Üsküdar'a, İstanbul'un karşısına gidiyor; emri padişah değil Sokollu Paşa vermiş."), r);
    } else {
      setFlag("katip_kapali");
      sc.after(_t("\"Menzillere ferman yazdınız, değil mi?\" Kâtip gözlerini kısıyor. \"Ben ferman yazarım, şehzadem; hangisini, kime yazdığımı söyleyemem.\" Kapanıyor. Bugün ondan bir şey çıkmaz."), r);
    }
  }
  function clerkClue() {
    c().ipucu_katip = 1;
    journal(_t("Kâtip Mehmed Efendi anlattı: baban Üsküdar'a kadar bütün menzillere at hazırlatmış; emir padişahtan değil, ordudaki Sokollu Paşa'nın mektubundan gelmiş."), "duyulan", ["ipucu"]);
  }
  return sc;
};

// ============================================================ şifahane: hekim muayenesi, şurup, otlar
const HERBS = [
  [_t("Papatya"), _t("sinir yatıştırır, uykuyu tatlandırır")],
  [_t("Nane"), _t("mideyi rahatlatır, baş ağrısını hafifletir")],
  [_t("Ihlamur"), _t("öksürüğe ve soğuk algınlığına iyi gelir")],
  [_t("Adaçayı"), _t("boğazı temizler, yarayı kurutur")],
  [_t("Kekik"), _t("nefes yolunu açar, bağırsak kurtlarını düşürür")],
  [_t("Rezene"), _t("gaz söker, emzikli kadına süt yapar")],
  [_t("Sarı kantaron"), _t("yarayı iyileştirir; kantaron yağı her ordunun heybesindedir")],
  [_t("Meyankökü"), _t("öksürüğü keser ama çok içilirse yüzü şişirir")],
];
// ============================================================ mutfak
// Sarayın bütün dedikodusu önce mutfağa ulaşır. Aşçılarla dost olan şehzade, İstanbul'daki has mutfakta da bir tanıdık bulur.
const KITCHEN_GOSSIP = [
  _t("Şerbetçi kız fısıldıyor: \"Nurbanu Sultan geçen gün bir Acem tüccarının getirdiği Kâşân gülsuyunu koklayıp uzun uzun dalmış. Almamış ama; pahalıymış.\""),
  _t("Kasap çırağı anlatıyor: \"Selamlıkta bir elçi Şam çeliği bir hançer göstermiş. Sancakbeyimiz gözünü ondan ayıramamış, derler.\""),
  _t("Aşçılardan biri gülüyor: \"Ferhad Ağa'nın kemeri yine kopmuş, ip bağlamış. Süslü kemer istemez; sağlam, asker işi bir deri kemer arıyormuş.\""),
  _t("Kilerci anlatıyor: \"Hoca Sinan Efendi Hacı Ömer'e eski bir Siyâsetname nüshası sormuş. Bulursan haber ver demiş.\""),
  _t("Bahçeden sebze getiren çocuk diyor ki: \"Yusuf Usta'nın babası ömrü boyunca bir kara lale aramış. Usta hâlâ anar.\""),
  _t("Kazanı karıştıran çırak fısıldıyor: \"Manisa'dan gelen tüccar söyledi: Şehzade Murad'ın sofrasında her lokmayı önce çeşnigir tadarmış. Zehirden korkuyormuş.\""),
  _t("Ekmekçi gülüyor: \"Selamlığın kâtibi dün gece iki tabak pilav yedi, üçüncüsünü de cebine koydu. Karısı aç bırakıyormuş!\""),
  _t("Yaşlı aşçı kaşığı bırakıyor: \"Sokollu Paşa'nın adamları İstanbul'da her şeyi bilir derler. Has mutfağın kilerciyi bile onun adamıymış.\""),
  _t("Çırak gözlerini kırpıştırıyor: \"Sipahi Bali dün akşam iki kâse hoşaf içti, sonra Ferhad Ağa'ya yeniçerileri anlattı. 'Kapıkulu kimin akçesini alırsa onun kılıcıdır' demiş.\""),
  _t("Aşçıbaşı sesini alçaltıyor: \"İstanbul'dan gelen ulak padişahın iştahının kesildiğini söyledi. Hekimler et yerine tavuk suyu veriyormuş.\""),
  _t("Bulaşıkçı kadın başını sallıyor: \"Annenizin kethüdası her sabah buraya gelip ekmeği kendi seçer. Kimseye güvenmez o kadın.\""),
  _t("Kasap çırağı anlatıyor: \"Yörükler bu yıl koyunu pahalı verdi. Karaca Bey 'sancakbeyi bizi unuttu' diye söylenmiş.\""),
  _t("Aşçı Mustafa kepçeyi sallıyor: \"Hoca Efendi'nin sofrasında yalnız mercimek çorbası olur. Kırk yıldır aynı çorba! Ama aklı kırk kitaba sığmaz.\""),
];
const KITCHEN_DISH = [
  [_t("Zerde"), _t("Pirinç, bal ve safranla pişer; üstüne nar tanesi serpilir. Düğünlerin ve sünnetlerin tatlısıdır.")],
  [_t("Keşkek"), _t("Döğülmüş buğday ve et, kazanda bütün gece kaynar. Tokmakla dövülürken davul çalınır.")],
  [_t("Hoşaf"), _t("Kuru üzüm ve kayısı soğuk suda bekler. Padişahın sofrasında pilavın yanından eksik olmaz.")],
  [_t("Mutancana"), _t("Kuzu eti, kuru kayısı ve badem: tatlı ile tuzlunun bir arada piştiği saray yemeği.")],
  [_t("Pilav"), _t("Pirinç önce tuzlu suda bekler, sonra tereyağında kavrulur. Taneleri birbirine yapışırsa aşçı utanır.")],
  [_t("Gül şerbeti"), _t("Gül yaprağı, şeker ve limon. Yazın karla soğutulur; dağdan kar getiren karcılar vardır.")],
  [_t("Börek"), _t("Yufka ince açılır, arasına peynir ya da kıyma konur. İyi yufkadan güneş görünür derler.")],
];
SCENES.mutfak = () => {
  const sc = placeScene("mutfak", {
    intro: () => _t("Üç ocakta ateş harlı, bakır kazanlarda çorba fokurduyor. Taze ekmek kokusu her yere sinmiş. Aşçıbaşı Hüseyin Usta önlüğünü silip eğiliyor: \"Şehzadem, mutfağa hoş geldiniz! Burada sarayın bütün haberi pişer.\""),
    choices: () => [
      { text: _t("Aşçılarla sohbet et (20 dk)"), main: !flag("mutfak_sohbet"), fn: gossip, disabled: flag("mutfak_sohbet"), reason: flag("mutfak_sohbet") ? _t("Aşçılar işe döndü. \"Yarın yine gelin; yeni haber de pişer.\"") : "" },
      { text: _t("Aşçıbaşından bir yemeğin sırrını öğren (30 dk)"), fn: dish, disabled: flag("mutfak_yemek"), reason: flag("mutfak_yemek") ? _t("Hüseyin Usta bugünlük bu kadar anlattı.") : "" },
      { text: _t("Sıcak bir pide ve ayran iste"), fn: snack, disabled: flag("mutfak_pide"), reason: flag("mutfak_pide") ? _t("Bugün zaten yedin. \"Akşam sofrası bozulmasın, şehzadem.\"") : "" },
      counter("mutfak_sohbet") >= 2 && !counter("cesnigir") ? { text: _t("Padişahın yemeği nasıl korunur, sor (15 dk)"), fn: taster } : null,
    ],
  });
  async function gossip() {
    const r = await sc.run({ title: _t("Aşçılarla sohbet ediyorsun"), minutes: 20, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .25, gozlem: .2, ikna: .1 } });
    setFlag("mutfak_sohbet"); addCounter("mutfak_sohbet");
    const n = counter("mutfak_sohbet");
    const g = KITCHEN_GOSSIP[(dayIndex() * 3 + n) % KITCHEN_GOSSIP.length];
    journal(g, "olay", ["mutfak"]);
    let text = g;
    if (n === 3) {
      addItibar(1, _t("Aşçılar şehzadenin mutfağa inip onlarla sohbet ettiğini anlatıyor:"));
      text += _t("\n\nHüseyin Usta seni bir kenara çekiyor: \"Şehzadem, size bir şey söyleyeyim. İstanbul'da has mutfakta helvacıbaşının yardımcısı benim hemşehrim. Bir gün işiniz düşerse benim adımı verin.\"\n\nİstanbul'daki has mutfakta bir tanıdığın oldu.");
    }
    sc.after(text, r);
  }
  async function dish() {
    const d = KITCHEN_DISH[(dayIndex() + counter("mutfak_yemek")) % KITCHEN_DISH.length];
    const r = await sc.run({ title: _t("Aşçıbaşını izliyorsun"), minutes: 30, kind: "zihinsel", mental: 2, physical: 1, traits: { gozlem: .3, sabir: .2 } });
    setFlag("mutfak_yemek"); addCounter("mutfak_yemek");
    journal(_t("Mutfakta öğrendin: ") + d[0] + ": " + d[1], "bilgi", ["mutfak"]);
    sc.after(_t`Hüseyin Usta kepçeyi uzatıyor: "Tadına bakın, şehzadem. Bu ${d[0].toLowerCase()}." ${d[1]}\n\n"Aşçının sabrı yemeğin tadıdır," diyor. "Acele eden aşçı tuzu iki kere atar."`, r);
  }
  function snack() {
    setFlag("mutfak_pide");
    S.p.mental = Math.max(0, S.p.mental - 3); S.p.health = Math.min(100, S.p.health + 1);
    sc.after(_t("Fırından yeni çıkmış, üstü çörekotlu bir pide ve bakır taşta soğumuş ayran. Aşçılar seni yerken izliyor, gülümsüyor.\n\nDurum: Zihin yorgunluğu −3 · Sağlık +1"));
  }
  async function taster() {
    const r = await sc.run({ title: _t("Aşçıbaşını dinliyorsun"), minutes: 15, kind: "zihinsel", mental: 1, physical: 0, traits: { gozlem: .3, siyasi: .2 } });
    addCounter("cesnigir");
    journal(_t("Hüseyin Usta anlattı: padişahın yemeğini çeşnigirbaşı tadar, kapları mühürlenir, şerbet ayrı kilerde durur."), "bilgi", ["mutfak"]);
    sc.after(_t("Hüseyin Usta etrafına bakınıp sesini alçaltıyor: \"Padişahın yemeği kazandan çıkınca kapağı mühürlenir. Çeşnigirbaşı her tabaktan bir lokma tadar. Ama şerbet ayrı kilerden gelir, onu kimse tatmaz. Bunu niye sordunuz, şehzadem?\"\n\nGülüp geçiyorsun. Ama aklında kaldı."), r);
  }
  return sc;
};

SCENES.sifahane = () => {
  const sc = placeScene("sifahane", {
    intro: () => _t("Raflarda sıra sıra kavanozlar; otların keskin kokusu havaya sinmiş. Sedirlerde iki hasta yatıyor. Hekim Mahmud Efendi havanda bir şeyler dövüyor, seni görünce eğiliyor."),
    choices: () => {
      const low = S.p.health >= 95;
      return [
        { text: _t("Hekime muayene ol (15 dk)"), main: !flag("muayene"), fn: examine, disabled: flag("muayene"), reason: flag("muayene") ? _t("Bugün muayene oldun. \"Nabzını yarın yine yoklarım.\"") : "" },
        { text: _t("Şifa şurubu iç"), fn: syrup, disabled: flag("surup") || low, reason: flag("surup") ? _t("Günde bir kâseden fazlası zehir olur, diyor hekim.") : low ? _t("Hekim gülüyor: \"Sağlığın yerinde; ilaç hastaya verilir.\"") : "" },
        { text: _t("Otların sırrını öğren (30 dk)"), fn: herbs, disabled: flag("otlar"), reason: flag("otlar") ? _t("Bugünlük bu kadar. Yarın başka bir ot gösterecek.") : "" },
        { text: _t("Hastalara geçmiş olsun de (15 dk)"), fn: visit, disabled: flag("hastaziyaret"), reason: flag("hastaziyaret") ? _t("Bugün hastaları ziyaret ettin.") : "" },
      ];
    },
  });
  async function examine() {
    const r = await sc.run({ title: _t("Hekim nabzını yokluyor"), minutes: 15, kind: "sakin", mental: 0, physical: 0, traits: {}, who: "hekim" });
    setFlag("muayene");
    const p = S.p, out = [];
    out.push(p.health >= 85 ? _t("\"Nabzın düzgün, rengin yerinde. Bünyen sağlam.\"") : p.health >= 60 ? _t("\"Nabzın biraz zayıf. Bedenin yorgun düşmüş; iyi beslen.\"") : _t("\"Nabzın ince, dilin paslı. Hastalık kapıda bekliyor, şehzadem. Bugün kendini yorma.\""));
    if (p.awake > 16 * 60) out.push(_t("\"Gözlerin kızarmış. Uykusuz kalan beden hastalığa kapı açar. Bu gece erken yat.\""));
    else if (p.physical > 60) out.push(_t("\"Kasların gergin. Hamama gir, sıcak su düğümleri çözer.\""));
    else if (p.mental > 60) out.push(_t("\"Zihnin yorulmuş. Bahçede biraz otur, kitabı bir gün kapat.\""));
    else out.push(_t("\"Böyle devam et. Ölçülü ye, ölçülü uyu; hekime az uğrayan uzun yaşar.\""));
    const word = p.health >= 85 ? "iyi" : p.health >= 60 ? "orta" : _t("zayıf");
    journal(_t("Hekim muayene etti: sağlığın ") + word + ".", "beden", ["saglik"]);
    const bas = [_t("Hekim bileğini tutup nabzını sayıyor, dilini, gözlerinin akını yokluyor.\n\n"), _t("Hekim seni pencerenin ışığına çeviriyor, göz kapağını kaldırıyor, sonra bileğini bulup sessizce sayıyor.\n\n"), _t("Hekim ellerini gül suyuyla yıkıyor. Kulağını sırtına dayayıp \"Derin soluk al\" diyor, bekliyor, başını sallıyor.\n\n"), _t("\"Yine mi siz, şehzadem?\" Hekim gülümseyerek minderi gösteriyor, iki parmağını nabzına koyuyor.\n\n")];
    addCounter("muayene_n"); const kac = S.w.counters.muayene_n || 1;
    sc.after(bas[kac < 2 ? 0 : 1 + kac % 3] + out.join(" ") + "\n\n" + _t`(Sağlık ${Math.round(p.health)} · Beden yorgunluğu ${Math.round(p.physical)} · Zihin yorgunluğu ${Math.round(p.mental)})`, r);
  }
  function syrup() {
    setFlag("surup");
    S.p.health = Math.min(100, S.p.health + 8);
    sc.after(_t("Hekim kehribar renkli koyu bir şurup uzatıyor: bal, zencefil, tarçın ve içinde ne olduğunu söylemediği bir kök. Acı, sonra tatlı. Göğsünde bir sıcaklık yayılıyor.\n\nDurum: Sağlık +8"));
  }
  async function herbs() {
    const k = HERBS[(dayIndex() + counter("ot_ders")) % HERBS.length];
    const r = await sc.run({ title: _t("Otları öğreniyorsun"), minutes: 30, kind: "zihinsel", mental: 3, physical: 0, traits: { gozlem: .5, zeka: .3 }, who: "hekim" });
    setFlag("otlar"); addCounter("ot_ders");
    journal(_t("Hekimden öğrendin: ") + k[0] + " " + k[1] + ".", "bilgi", ["ot"]);
    sc.after(_t`Hekim bir kavanozu açıp avucuna bir tutam döküyor: "Kokla. Bu ${k[0].toLowerCase()}. ${k[1].charAt(0).toUpperCase() + k[1].slice(1)}. Ama unutma: dozunu bilmeyen hekimin ilacı zehirdir."\n\nÖğrendin: ${k[0]}, ${k[1]}.`, r);
  }
  async function visit() {
    const r = await sc.run({ title: _t("Hastaların yanındasın"), minutes: 15, kind: "sosyal", mental: 2, physical: 0, traits: { sosyal: .3, sabir: .2 } });
    setFlag("hastaziyaret"); addCounter("hasta_ziyaret");
    if (counter("hasta_ziyaret") === 3) addItibar(1, _t("Hizmetkârlar şehzadenin hastaları ziyaret ettiğini konuşuyor:"));
    sc.after(pick([
      _t("Ateşler içinde yatan genç bir bostancının alnına ıslak bez koyuyorsun. Gözlerini aralayıp fısıldıyor: \"Şehzadem… siz mi?\" Hekim başını sallıyor: \"Ziyaretin ilaçtan iyi gelir.\""),
      _t("Ayağı kırılmış yaşlı bir aşçı, seni görünce doğrulmaya çalışıyor. \"Yat, baba,\" diyorsun. Gözleri doluyor."),
      _t("Sedirdeki çocuk, ahırın çırağı Kerem. Attan düşmüş. Ona Kırat'ın hikâyesini anlatıyorsun; ağrısını unutup gülüyor."),
    ]), r);
  }
  return sc;
};

// ---------- kıyafetin yeri: tören kaftanı selamlıkta itibar, talimde çamur
sceneEnterHooks.push(id => {
  const it = ITEM[S.p.outfit], c = S.w.counters, d = dayIndex();
  const lux = it && (it.price >= 140 || it.id === "hilat" || it.special === "sup");
  if (!lux) return;
  if (id === "baba" && c.kaftan_divan !== d) { c.kaftan_divan = d; addItibar(1, it.name + _t(" selamlıkta göze çarpıyor; kâtipler sana yer açıyor.")); }
  if (id === "talim" && c.kaftan_camur !== d) {
    c.kaftan_camur = d; const fee = Math.min(20, S.w.akce); S.w.akce -= fee;
    hooks.toast(_t("Talim meydanına tören kaftanıyla geldin; etekler çamura bulandı. Temizletmek ") + fee + _t(" akçe. (Talime sade kaftanla gel.)"));
  }
});

// At koşusu ve cirit: Bugün listesinde görünür; başlamadan yarım saat önce ve başlarken haber gelir.
(hooks.dailyMore = hooks.dailyMore || []).push(() => racesToday().length && mod() < 1050 ? { id: "kosu", title: _t("At koşusu: ") + racesToday().map(r => r.name).join(", "), place: "ahir", from: RACE_FROM, to: 1050 } : null);
(hooks.dailyMore = hooks.dailyMore || []).push(() => ciritDay() && mod() < 1020 ? { id: "cirit", title: _t("Cirit oyunu"), place: "ahir", from: 840, to: 1020 } : null);
minuteListeners.push(() => {
  if (!S || S.p.state === "uyuyor") return;
  const m = mod(), say = (t, x) => hooks.notice ? hooks.notice(t, x, "gold") : hooks.toast(t + ": " + x);
  if (racesToday().length) {
    if (m === RACE_FROM - 30) say(_t("Yarım saat sonra at koşusu"), _t("Porsuk çayırında 14:30'da başlıyor. Ahırdan katılabilirsin."));
    else if (m === RACE_FROM && racesToday().some(r => !raceBlock(r))) callout({ kind: "call", kicker: _t("At koşusu başladı"), title: racesToday().map(r => r.name).join(" · "), art: ART.race, key: "kosu",
      text: _t("Porsuk çayırında atlar sıraya giriyor. 17:30'a kadar katılabilirsin."),
      gains: [[_t("Birincilik ödülü"), "+" + Math.max(...racesToday().map(r => (r.prize || [])[0] || 0)) + _t(" akçe")], [_t("Binicilik"), "↑"]].filter(g => !/^\+0 /.test(g[1])),
      buttons: [{ text: _t("Yarışa katıl"), main: true, fn: () => { R.autoRace = true; hooks.goPlace && hooks.goPlace("ahir"); } }, { text: _t("Bu sefer değil") }] });
  }
  // Medrese her gün zorunlu (Cuma hariç): 07:30'da ders vakti duyurusu; kaçarsan annene hasta olduğunu söylersin.
  if (m === 450 && dayIndex() > 0 && weekdayNo(dayIndex()) !== 4 && !flag("okul_kac") && S.p.loc !== "ders") {
    callout({ kind: "call", kicker: _t("Saat 07:30"), title: _t("Okul vakti geldi"), art: ART.ders, key: "okul",
      text: _t("Hoca Sinan Efendi dershanede bekliyor. Okula git ya da okuldan kaç ve annene hasta olduğunu söyle."),
      gains: [[_t("Ders başına bilgi"), "↑"], [_t("Hocanın saygısı"), "+1"]],
      buttons: [
        { text: _t("Okula git"), main: true, fn: () => hooks.goPlace && hooks.goPlace("ders") },
        { text: _t("Okuldan kaç: annene hasta olduğunu söyle"), fn: () => {
          setFlag("okul_kac");
          const g = (S.w.rels.anne || {}).guven || 0, ok = Math.random() < 0.35 + g / 200;
          if (ok) { changeRel("anne", "sevgi", 1); changeRel("hoca", "saygi", -1); callout({ kind: "call", kicker: _t("Yalan tuttu"), title: _t("Annen inandı"), text: _t("Annen alnına dokunup ıhlamur kaynattırdı. Bugün okul yok; ama hoca yokluğunu not etti."), gains: [[_t("Hocanın saygısı"), "−1"], [_t("Annenin sevgisi"), "+1"]] }); }
          else { changeRel("anne", "guven", -3); changeRel("hoca", "saygi", -2); addItibar(-1); callout({ kind: "call", kicker: _t("Yakalandın"), title: _t("Annen inanmadı"), text: _t("Annen ateşine baktı, yalan olduğunu anladı. \"Bir şehzade yalanla gün kazanmaz.\" Hocaya da haber gitti."), gains: [[_t("Annenin güveni"), "−3"], [_t("Hocanın saygısı"), "−2"], [_t("İtibar"), "−1"]] }); }
          journal(ok ? _t("Okuldan kaçtın; annene hasta olduğunu söyledin, inandı.") : _t("Okuldan kaçmak için annene hasta olduğunu söyledin; yakalandın."), "aile");
        } },
      ] });
  }
  // Ders yapmadan öğleden sonra olursa hoca kırılır
  if (m === 930 && weekdayNo(dayIndex()) !== 4 && !flag("okul_kac") && !LESSONS.some(l => flag("ders_" + l.id)) && dayIndex() > 0) {
    changeRel("hoca", "saygi", -1); hooks.toast(_t("Bugün derse gitmedin. Hoca Sinan Efendi yokluğunu fark etti."));
  }
  if (ciritDay()) {
    const ahirda = S.p.loc === "ahir", sc = R.scene, ch = (sc && sc.choices) || [];
    if (m === 840 && ahirda && sc && !sc.busy && sc.menu && ch.length && ch[ch.length - 1].fn === sc.leave) sc.menu();   // ahırda bekleyenin karşısına cirit düğmesi gelsin
    if (S.p.travel && S.p.travel.to === "ahir") return;   // zaten ahıra yürüyor
    if (m === 810) say(_t("Yarım saat sonra cirit"), ahirda ? _t("Cirit oyunu 14:00'te burada başlıyor.") : _t("Cirit oyunu 14:00'te başlıyor. Ahırdan katılabilirsin."));
    else if (m === 840) say(_t("Cirit başladı"), ahirda ? _t("Buradan katılabilirsin; 17:00'ye kadar sürer.") : _t("Ahıra gidip cirite katılabilirsin; 17:00'ye kadar sürer."));
  }
});
