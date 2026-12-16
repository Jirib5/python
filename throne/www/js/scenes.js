// Sahneler: ortak iskelet, saray bahçesi, akşam sofrası; mekâna gitme.
import { C, CHAR, TRAITS, MOODS, PLACES } from "./config.js";
import { hurryRate, isPremium } from "./premium.js";
import { S, R, hooks, mod, dayIndex, dayPart, isBetween, journal, flag, setFlag, counter, addCounter, hasTagToday } from "./state.js";
import {
  perform, setLoc, changeRel, mood, isKnown, meet, availableNow, placeNow, addFatigue, growTrait,
  joinDinner, dinnerJoinReason, dinnerOpen, placeBlock, travel, fatherAway,
} from "./sim.js";
import { $, esc, lower, num1, fmtDur, pick } from "./util.js";
import { paint, drawGarden, drawDinner, drawPortrait } from "./art.js";
import { modal, render, showTab } from "./ui.js";
import { giftsOwned, giveGift, playerLook, ITEM, tasteOf, triedTaste } from "./shop.js";
import { drawAction } from "./anim.js";
import { drawFlat } from "./flat.js";
import { drawSpeakerFlat, hasTalker, talkerCanvas, MOOD_EXPR } from "./talker.js";
import { INFORMANTS, nextFrom, hasMoreFrom, learn, FACT, whoName } from "./facts.js";
import { formatNarr, splitNarr, formatChoice, speak, stopSpeaking } from "./text.js";
import { settings, animSound } from "./audio.js";

const moodName = m => (MOODS[m] || [m])[0];
const expression = m => (MOODS[m] || [0, "Sakin"])[1];

export function drawArt() {
  const sc = R.scene; if (!sc) return;
  paint($("art"), (ctx, w, h) => {
    if (sc.anim && drawAction(ctx, w, h, mod(), sc.anim.id, (performance.now() - sc.anim.t0) / 1000, playerLook(), sc.anim.extra)) return;
    sc.draw(ctx, w, h, mod());
  });
  if (sc.speaker && !(sc.anim && sc.anim.id === "hediye")) speakerOn($("art"), sc.speaker);
}
// Konuşulan kişiyi işin başlığından bul: "Hocana soru…", "Kethüda Hatun ile…"
const SPEAKERS = [[/Hoca/, "hoca"], [/Annen/, "anne"], [/Bahçıvan|Yusuf/, "bostanci"], [/Ferhad/, "ferhad"], [/Kethüda/, "kethuda"], [/Abdi/, "abdi"], [/Bali/, "bali"], [/Ali\b/, "ali"], [/Kâtip/, "katip"], [/Ömer/, "omer"]];
const exprOf = id => (CHAR[id] && CHAR[id].moods ? MOOD_EXPR[mood(id)] : null) || "dusunceli";
const speakerOf = title => { for (const [re, id] of SPEAKERS) if (re.test(title)) return id; return null; };
function speakerOn(cv, id) {
  const ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const name = (CHAR[id] && CHAR[id].name) || (INFORMANTS[id] && INFORMANTS[id].name) || "";
  const sc = R.scene;
  drawSpeakerFlat(ctx, cv.width / dpr, cv.height / dpr, id, name.replace(/^(Şehzade|Bahçıvan) /, ""), { t: performance.now() / 1000, talk: sc && sc.anim ? 1 : 0, expr: exprOf(id), seed: id.length });
}
// Animasyon sırasında sahneye dokunmak: Premium'da iş hızlanır ("fast"); ücretsiz oyunda
// reklamla hızlandırma önerisi açılır ("offer"). Hızlandırılacak bir iş yoksa "none".
export function hurryAction() {
  const sc = R.scene; if (!sc || !sc.anim || !R.spend) return "none";
  if (!isPremium() && !R.spend.adHurry) return "offer";
  const before = R.spend.rate; R.spend.rate = hurryRate(R.spend); return R.spend.rate > before ? "fast" : "none";
}
// Reklam izlendikten sonra o anki işi hızlandırır.
export function adHurry() {
  if (!R.spend) return false;
  R.spend.adHurry = true; R.spend.rate = hurryRate(R.spend); return true;
}

// Mekân sahnelerine başka modüllerin eklediği seçenekler: (sc, mekân, here) => seçenek | [seçenekler] | null
export const sceneExtras = [];

// ============================================================ iskelet
export function makeScene(def) {
  const sc = { busy: false, choices: [], text: "", ...def };
  sc.setText = t => {
    sc.text = t;
    const parts = splitNarr(t), g = $("sc-gains");
    $("sc-narr").innerHTML = parts.story;
    if (g) { g.hidden = !parts.has; g.innerHTML = parts.has ? `<span class="sg-l">Kazandıkların</span>` + parts.side : ""; if (parts.has) { g.classList.remove("pop"); void g.offsetWidth; g.classList.add("pop"); } }
    if (settings.voice && t) speak(t.split(/\n{2,}/).slice(-2).join("\n\n"));
  };
  sc.addText = t => sc.setText(sc.text + t);
  sc.setChoices = list => {
    sc.choices = list;
    $("sc-choices").innerHTML = list.map((c, i) =>
      `<button type="button" class="b${c.small ? " s" : ""}" data-choice="${i}"${c.disabled || sc.busy ? " disabled" : ""}>${formatChoice(c.text)}</button>`
      + (c.reason ? `<p class="small">${esc(c.reason)}</p>` : "")).join("");
    const st = $("story"); st.scrollTop = st.scrollHeight;
  };
  sc.run = async a => {
    sc.busy = true;
    const who = a.who || (a.kind === "sosyal" ? speakerOf(a.title) : null);
    sc.speaker = who && hasTalker(who) ? who : null;
    $("sc-choices").querySelectorAll("button").forEach(b => b.disabled = true);
    const bl = $("sc-busy");
    if (!a.anim && a.live !== false) { // her işin canlı bir sahnesi olur
      const mode = a.mode || (sc.speaker ? "konus" : /havuz/i.test(a.title) ? "havuz" : a.kind === "sosyal" ? "konus" : /yürü|keşf|koş|topluyor/i.test(a.title) ? "yuru"
        : /yıkan|terli/i.test(a.title) ? "buhar" : a.kind === "zihinsel" ? "kalem" : "toz");
      a.real = a.real || Math.min(7, 3 + a.minutes / 15);
      a.anim = "sahne"; a.extra = { mode, bg: sc.draw, dur: a.real, seed: Math.floor(Math.random() * 50) };
    }
    if (a.anim) { sc.anim = { id: a.anim, t0: performance.now(), extra: a.extra }; a.real = a.real || 8; }
    bl.textContent = a.title + " (" + fmtDur(a.minutes) + ")" + (a.anim && isPremium() ? " · hızlandırmak için resme dokun" : ""); bl.hidden = false;
    const stopSnd = sc.anim ? animSound(sc.anim.id, sc.anim.extra && sc.anim.extra.mode) : () => {};
    let r; try { r = await perform(a); } finally { stopSnd(); }
    if (sc.anim) { sc.anim = null; drawArt(); }
    bl.hidden = true; sc.busy = false;
    return r;
  };
  sc.canLeave = sc.canLeave || (() => !sc.busy);
  sc.leave = () => { if (!sc.canLeave()) return; closeScene(); };
  sc.minute = () => { drawArt(); if (sc.onMinute) sc.onMinute(); };
  return sc;
}

// Yanındaki birine heybendeki bir hediyeyi ver. who: kişi id listesi; back: menüye dönüş.
// Önce kime (birden çok kişi varsa), sonra ne vereceğini seçersin. Daha önce denediğin
// hediyenin tepkisini hatırlarsın; sevmeyeceği bir şeyi bile bile de verebilirsin.
const TASTE_MARK = { 2: " ♥", 1: " ♡", 0: "", "-1": " ✗", "-2": " ✗✗" };
const DAT = { anne: "Annene", hoca: "Hocana", ferhad: "Ferhad Ağa'ya", bostanci: "Yusuf Usta'ya", baba: "Babana" };
export function giftChoice(sc, who, back) {
  const gifts = giftsOwned();
  if (!gifts.length || !who.length) return null;
  const pickGift = p => {
    sc.setText(DAT[p] + " ne vereceksin? Heybende şunlar var." + (gifts.some(g => triedTaste(g.id, p) != null) ? "\n\n♥ bayılır · ♡ sever · ✗ sevmez (daha önce denediklerin)" : ""));
    const list = gifts.map(g => {
      const tr = triedTaste(g.id, p);
      return { text: g.name + (S.w.inv[g.id] > 1 ? " (" + S.w.inv[g.id] + ")" : "") + (tr != null ? TASTE_MARK[tr] : ""), fn: () => give(g, p) };
    });
    list.push({ text: who.length > 1 ? "Başka birine ver" : "Vazgeç", small: true, fn: who.length > 1 ? start : () => { sc.setText("Hediyeyi heybene geri koydun."); back(); } });
    sc.setChoices(list);
  };
  const give = async (g, p) => {
    const ts = tasteOf(g.id, p), fav = ts >= 2;
    sc.setText(`Heybenden ${lower(g.name)} çıkarıp uzatıyorsun…`);
    await sc.run({ title: "Hediye veriyorsun", minutes: 4, kind: "sosyal", mental: 0, physical: 0, traits: {}, anim: "hediye", real: 3.6,
      extra: { to: p, look: CHAR[p].look, name: CHAR[p].name.replace(/^(Şehzade|Hoca|Bahçıvan) /, ""), fav, taste: ts, face: exprOf(p),
        faceAfter: ts >= 2 ? "mutlu" : ts === 1 ? "gururlu" : ts === 0 ? "dusunceli" : ts === -1 ? "supheli" : (ITEM[g.id].dark ? "saskin" : "ofkeli"), bg: sc.draw } });
    sc.setText(giveGift(g.id, p)); back();
  };
  const start = () => {
    if (who.length === 1) return pickGift(who[0]);
    sc.setText("Kime hediye vereceksin?");
    sc.setChoices([...who.map(p => ({ text: CHAR[p].name, fn: () => pickGift(p) })), { text: "Vazgeç", small: true, fn: () => { sc.setText("Hediyeyi heybene geri koydun."); back(); } }]);
  };
  return { text: "Hediye ver", fn: start };
}

export function gainsText(res) {
  const parts = [];
  for (const id in res.gains) if (res.gains[id] >= 0.05) parts.push(TRAITS.find(t => t.id === id).name + " +" + num1(res.gains[id]));
  if (!parts.length) return res.rep === 0 ? "Tekrar: Bunu bugün yeterince yaptın; artık özelliklerine bir şey katmıyor. Yarın yine işe yarar." : "";
  let t = "Gelişim: " + parts.join(", ");
  if (res.rep > 0 && res.rep < 1) t += " (bugün ikinci kez: yarım kazanç)";
  if (res.efficiency < 0.75) t += " (yorgunluk verimini düşürdü)";
  return t;
}
// Cesaret isteyen seçenek: yeterli değilse kilitli görünür ve neden kilitli olduğu yazılır.
export function brave(text, fn, need = 35) {
  const v = Math.floor(S.p.traits.cesaret || 0);
  return v >= need ? { text: "⚔ " + text, fn } : { text: "⚔ " + text, fn, disabled: true, reason: "Cesaret " + need + " gerekir (şu an " + v + ")." };
}

// Bir aracıyla konuş: karakterler hakkındaki bilgiler buradan gelir.
export function informantChoice(sc, src, done, gossip) {
  const inf = INFORMANTS[src], k = "bilgi_" + src, used = flag(k);
  // Bugün zaten konuştuysan: bahşişle biraz daha konuşturabilirsin
  if (used && !flag("bahsis_" + src)) {
    const cost = S.w.chapter >= 3 ? 15 : 8, poor = S.w.akce < cost;
    return {
      text: inf.name + "'a bahşiş ver, biraz daha anlatsın (" + cost + " akçe, 10 dk)", disabled: poor, reason: poor ? "Bahşiş için " + cost + " akçe gerekiyor." : "Avucuna birkaç akçe sıkıştırırsan dili çözülür.",
      fn: async () => {
        S.w.akce -= cost; hooks.sound("coin");
        const r = await sc.run({ title: inf.name + " ile fısıldaşıyorsun", minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .25, siyasi: .2 }, rep: "bilgi" });
        setFlag("bahsis_" + src); addCounter("bahsis");
        const f = nextFrom(src);
        let t = inf.name + " akçeleri koynuna koyup etrafına bakınıyor. ";
        if (f) { learn(f.id); t += f.say + "\n\nÖğrendin: " + whoName(f.about) + ": " + f.short; }
        else t += "Sesini alçaltıyor: \"Bildiğim her şeyi anlattım, şehzadem. Ama bundan sonra kulağıma bir şey çalınırsa önce size gelirim.\"\n\n" + pick(gossip);
        journal(inf.name + "'a " + cost + " akçe bahşiş verdin.", "olay", ["bahsis"]);
        done(t, r);
      },
    };
  }
  return {
    text: inf.name + " ile konuş (10 dk)", disabled: used, reason: used ? "Bugün " + inf.name + " ile zaten konuştun." : inf.role ? inf.name + ", " + inf.role + "." : "",
    fn: async () => {
      const r = await sc.run({ title: inf.name + " ile konuşuyorsun", minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2, gozlem: .2 }, rep: "bilgi" });
      setFlag(k);
      const f = nextFrom(src);
      let t;
      if (f) { learn(f.id); t = f.say + "\n\nÖğrendin: " + whoName(f.about) + ": " + f.short; }
      else {
        t = pick(gossip);
        const left = FACT_LEFT(src);
        if (left) t += "\n\n" + inf.name + " bundan fazlasını anlatmıyor. " + whoName(left) + " ile aran ısındıkça belki daha çok şey paylaşır.";
      }
      done(t, r);
    },
  };
}
const FACT_LEFT = src => { if (!hasMoreFrom(src)) return null; const f = Object.values(FACT).find(f => f.src === src && !(S.w.facts || {})[f.id]); return f ? f.about : null; };

export const withGains = (text, res) => { const g = gainsText(res); return g ? text + "\n\n" + g : text; };

// ============================================================ boş vakit sınırı
// Havuz başında oturmak, yürümek, pencereden kaleyi seyretmek gibi işler saati hızla
// ileri sarar. Oyuncu günü bunlarla geçirmesin diye: her biri günde bir kez yapılır,
// günde en çok IDLE_MAX boş iş olur ve her birinin makul bir sebebi gerekir
// (yorgunluk ya da vakit). Kapalı seçenek sebebini her zaman yazar.
export const IDLE_MAX = 2;
const IDLE_AGAIN = {
  havuz: "Bugün havuz başında zaten oturdun. Aynı fıskiyeyi ikinci kez seyretmek içini daraltır.",
  yuru: "Bugün servilerin arasında zaten yürüdün.",
  kesif: "Bahçenin bugün görülecek köşelerini gezdin. Yarın başka şeyler çıkar.",
  pencere: "Bugün pencereden yeterince baktın; kale yerinden kımıldamıyor.",
  avlu: "Bugün kapıdan dışarıyı zaten izledin. Muhafızlar seni merakla süzmeye başladı.",
};
const IDLE_FULL = [
  "Bugün yeterince boş durdun. Hocanın sözü kulağında: \"Vakit kılıç gibidir; sen onu kesmezsen o seni keser.\"",
  "Hizmetkârlar \"Şehzade bugün hep boş geziyor\" diye fısıldaşmaya başladı. Bir işe koyulmanın vakti.",
  "Annenin sözü aklına geliyor: \"Boş duran şehzadeye şeytan iş bulur.\" Bugün yeterince oyalandın.",
];
const IDLE_NEED = {
  // oturup dinlenmek için önce yorulmak gerekir
  havuz: () => S.p.mental >= 25 || S.p.physical >= 40 ? "" : "Kafan dinç, bedenin dinlenmiş. Şimdi oturup fıskiye seyretmek tembellik olur. Önce bir işe koyul, yorulunca gel.",
  // yürüyüş kafayı dağıtmak içindir
  yuru: () => S.p.mental >= 18 ? "" : "Kafan zaten berrak. Amaçsızca dolaşmak için bir sebebin yok; ders ya da kitap seni yorunca kafanı dağıtmaya gel.",
  // keşfe çıkmak için bacakların taşıması gerekir
  kesif: () => S.p.physical < 60 ? "" : "Bacakların yorgun; duvar diplerinde dolaşacak hâlin yok. Önce dinlen.",
  // kaleyi seyretmenin vakti şafak ya da gün batımıdır
  pencere: () => { const m = mod(); return m < 450 || m >= 1050 || S.p.mental >= 40 ? "" : "Gün ortasında pencere başında oyalanırsan hizmetkârlar dedikodu eder. Kaleyi seyretmenin vakti şafak (07:30'a kadar) ya da gün batımı (17:30'dan sonra)."; },
  // kapı ancak gündüz kalabalık olur
  avlu: () => isBetween(420, 1140) ? "" : "Kapı kapalı, yol boş. İzlenecek bir şey yok.",
};
export const idleCount = () => S.w.flags.bos_n || 0;
export function idleBlock(kind) {
  if (S.w.flags["bos_" + kind]) return IDLE_AGAIN[kind];
  if (idleCount() >= IDLE_MAX) return IDLE_FULL[dayIndex() % IDLE_FULL.length];
  return IDLE_NEED[kind] ? IDLE_NEED[kind]() : "";
}
export function idleDone(kind) { S.w.flags["bos_" + kind] = true; S.w.flags.bos_n = idleCount() + 1; }
export function idleChoice(kind, text, fn) {
  const why = idleBlock(kind);
  return { text, fn: () => { idleDone(kind); return fn(); }, disabled: !!why, reason: why };
}

// ============================================================ bahçe
const YUSUF_TOPICS = [
  { text: "Yusuf Usta toprağı avucunda ufalıyor. \"Kütahya toprağı inattır, şehzadem. Çömlekçiler bayılır ona, ben pek sevmem. Güllerim yine de açıyor, bakın.\"",
    journal: "Bahçıvan Yusuf Usta, Kütahya toprağından ve güllerinden bahsetti.", kind: "olay" },
  { text: "Yusuf Usta sesini alçaltıyor: \"Padişahımız bahar başında büyük orduyla Macar diyarına yürümüş. Yaşı ilerlemiş, yolu atla değil arabayla gidiyormuş diyorlar. Ben duyduğumu söylerim, gerisini bilmem.\"",
    journal: "Bahçıvandan duydun: deden padişah baharda Macaristan seferine çıkmış, yolu arabayla gidiyormuş.", kind: "duyulan" },
  { text: "\"Çarşıda Zigetvar diye bir kalenin adı geçiyor,\" diyor Yusuf Usta. \"Ordu orayı kuşatmış. Kale düştü mü, düşmedi mi, kimse bilmiyor.\"",
    journal: "Bahçıvandan duydun: ordu Zigetvar adlı bir kaleyi kuşatmış; sonucu bilinmiyor.", kind: "duyulan", tags: ["zigetvar"] },
  { text: "Yusuf Usta kaşlarını çatıyor: \"Kapıdaki sipahiler Sokollu Paşa'yı konuşuyor. Devletin dizgini onun elindeymiş diyorlar. Hem de sizin enişteniz! Bu işler bana büyük, şehzadem.\"",
    journal: "Bahçıvandan duydun: askerler, enişten Sokollu Paşa'nın devlet işlerinde çok güçlü olduğunu konuşuyor.", kind: "duyulan" },
  { text: "Yusuf Usta ayva ağaçlarının dibini çapalarken sana hangi meyvenin ne zaman olgunlaştığını anlatıyor. Sohbet uzayıp gidiyor.",
    journal: "Yusuf Usta ile meyve ağaçları üzerine sohbet ettin.", kind: "olay" },
];

const ALI = [
  "Çırak Ali terini siliyor: \"Usta beni sabah ezanında kaldırdı, şehzadem. Güller su istermiş.\"",
  "Ali kıkırdıyor: \"Dün havuza bir kurbağa düştü, Usta yarım gün onu kovaladı.\"",
];
function gardenScene() {
  let closing = false;
  const sc = makeScene({ title: "Saray bahçesi", life: "bahce", draw: (ctx, w, h, m) => drawFlat(ctx, w, h, m, "bahce") || drawGarden(ctx, w, h, m) });
  const menu = () => {
    if (closing) return;
    const talked = flag("bostanci_konustu"), avail = availableNow("bostanci");
    const reason = talked ? "Bugün onunla zaten konuştun." : !avail ? "Bahçıvanlar şu an ortada yok." : "";
    sc.setChoices([
      idleChoice("havuz", "Havuzun yanında otur (20 dk)", sit),
      { text: (isKnown("bostanci") ? "Yusuf Usta ile" : "Bahçıvanla") + " konuş (15 dk)", fn: talk, disabled: !!reason, reason },
      idleChoice("kesif", "Bahçeyi keşfet (30 dk)", explore),
      idleChoice("yuru", "Biraz yürü (15 dk)", walk),
      isBetween(420, 1080) ? informantChoice(sc, "ali", (t, r) => { sc.setText(withGains(t, r)); menu(); }, ALI) : null,
      giftChoice(sc, avail && isKnown("bostanci") ? ["bostanci"] : [], menu),
      ...gardenExtras(),
      { text: "Bahçeden ayrıl", fn: sc.leave, small: true },
    ].filter(Boolean));
  };
  // Karakter hikâyeleri gibi dışarıdan eklenen seçenekler (arcs.js)
  const gardenExtras = () => {
    const out = [], here = (id, loc) => placeNow(id) === loc && availableNow(id);
    for (const f of sceneExtras) { const x = f(sc, "bahce", here); if (Array.isArray(x)) out.push(...x.filter(Boolean)); else if (x) out.push(x); }
    return out;
  };
  sc.menu = menu;
  sc.after = (text, r) => { sc.setText(r ? withGains(text, r) : text); menu(); };
  async function sit() {
    const r = await sc.run({ title: "Havuzun yanında oturuyorsun", minutes: 20, kind: "sakin", mental: -3, physical: 0, traits: { sabir: .4, gozlem: .2 }, rep: "havuz" });
    let t = "Mermer kenara oturup fıskiyenin sesini dinliyorsun. Düşüncelerin yavaşlıyor.";
    if (fatherAway()) t += " Aklın ister istemez babanın boş kalan dairesine gidiyor.";
    else if (mood("anne") === "endiseli") t += " Aklına bu sabah annenin yüzündeki gölge geliyor.";
    sc.setText(withGains(t, r)); menu();
  }
  async function talk() {
    if (flag("bostanci_konustu") || !availableNow("bostanci")) { menu(); return; }
    const r = await sc.run({ title: "Bahçıvanla konuşuyorsun", minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .5, siyasi: .1 } });
    const first = !isKnown("bostanci");
    meet("bostanci"); setFlag("bostanci_konustu");
    const topic = YUSUF_TOPICS[Math.min(counter("bostanci_sohbet"), YUSUF_TOPICS.length - 1)];
    addCounter("bostanci_sohbet");
    changeRel("bostanci", "sevgi", 2); changeRel("bostanci", "guven", 1);
    let t = first ? "Yaşlıca bir bahçıvan eğilerek selam veriyor: \"Ben Yusuf, şehzadem. Babanız Kütahya'ya geldiğinden beri bu bahçe benim emanetim.\"\n\n" : "";
    t += topic.text;
    journal(topic.journal, topic.kind, ["bostanci", ...(topic.tags || [])]);
    sc.setText(withGains(t, r)); menu();
  }
  async function explore() {
    const r = await sc.run({ title: "Bahçeyi keşfediyorsun", minutes: 30, kind: "bedensel", mental: 1, physical: 3, traits: { gozlem: .6, zeka: .15 }, rep: "kesif" });
    let t = "Yollardan sapıp duvar diplerine, eski çınarın arkasına kadar yürüyorsun.";
    if (Math.random() < .5) t += "\n\n" + randomEvent();
    sc.setText(withGains(t, r)); menu();
  }
  async function walk() {
    const r = await sc.run({ title: "Bahçede yürüyorsun", minutes: 15, kind: "bedensel", mental: -1, physical: 1.5, traits: { gozlem: .15 }, rep: "yuru" });
    let t = "Servilerin arasındaki yolda ağır ağır yürüyorsun.";
    if (Math.random() < .2) t += "\n\n" + randomEvent();
    sc.setText(withGains(t, r)); menu();
  }
  function randomEvent() {
    const o = [];
    if (placeNow("baba") === "bahce" && !flag("olay_baba")) o.push("baba");
    if (isBetween(360, 1140) && !flag("olay_hizmetkar")) o.push("hizmetkar");
    if (isBetween(360, 1170) && !flag("olay_nar")) o.push("nar");
    if (isBetween(360, 1140) && !flag("olay_turna")) o.push("turna");
    if (!isBetween(360, 1200) && !flag("olay_aga")) o.push("aga");
    if (!o.length) return "Bu kez dikkatini çeken bir şey olmuyor.";
    const e = o[0] === "baba" ? "baba" : pick(o);
    setFlag("olay_" + e);
    if (e === "baba") {
      setFlag("baba_bahcede"); changeRel("baba", "sevgi", 2);
      journal("Bahçede babanla karşılaştın.", "aile", ["baba"]);
      const m = mood("baba");
      if (m === "dalgin") return "Baban havuzun başında, elinde bir kâğıt. Seni görünce başıyla selam veriyor ama aklı kâğıttaki satırlarda.";
      if (m === "neseli") return "Baban seni uzaktan görüp el ediyor. \"Akşam sofrada görüşürüz, aslanım!\" diye sesleniyor; musahipleri gülüşüyor.";
      return "Servilerin arasında baban Şehzade Selim, iki musahibiyle yürüyor. Seni görünce durup \"Bahçeyi sen de mi seversin?\" diyor ve omzunu sıvazlıyor.";
    }
    if (e === "hizmetkar") {
      journal("İki hizmetkârdan duydun: Manisa'ya, ağabeyinin oğlu için hediye sandıkları hazırlanıyormuş.", "duyulan", ["mehmed"]);
      return "Duvar dibinde iki hizmetkâr fısıldaşıyor: Manisa'ya gidecek hediye sandıkları hazırlanıyormuş, ağabeyinizin oğlu için. Seni görünce susup işlerine dönüyorlar.";
    }
    if (e === "nar") {
      growTrait("gozlem", .3);
      journal("Nar ağaçlarının meyveden eğilen dallarının ince iplerle duvara bağlandığını fark ettin.", "gozlem");
      return "Nar ağaçlarının dalları meyveden yere eğilmiş. Birisi onları ince iplerle duvara bağlamış ki kırılmasın. Bunu çok düşünmüş biri.";
    }
    if (e === "turna") { addFatigue(-2, 0); return "Gökyüzünden bir turna sürüsü geçiyor, güneye doğru. Bir süre onları izliyorsun; içine bir hafiflik geliyor."; }
    return "Bir harem ağası elinde fenerle geçiyor. Seni görünce eğiliyor ve geç olduğunu, odana dönmeni hatırlatıyor.";
  }
  sc.onMinute = () => {
    if (sc.busy) return;
    if (!isBetween(C.GARDEN_FROM, C.GARDEN_UNTIL) && !closing) {
      closing = true;
      sc.setText("Bir harem ağası fenerle yaklaşıyor: bahçe kapıları kapanacak. Odana dönme vakti.");
      sc.setChoices([{ text: "Bahçeden çık", fn: sc.leave }]);
    }
  };
  sc.enter = () => {
    setLoc("bahce"); setFlag("bahceye_cikti"); addCounter("bahce_ziyaret");
    const texts = {
      sabah: "Eylül sabahının serinliği taşların üstünde. Bahçıvanlar çoktan işe koyulmuş; havuzun fıskiyesi sessizce şırıldıyor.",
      ogle: "Öğle güneşi hâlâ yakıyor. Hizmetkârlar nar ağaçlarının gölgesinde dinleniyor.",
      ikindi: "İkindi ışığı, kalenin oturduğu tepeyi altına boyuyor. Bahçede ayak sesleri artıyor.",
      aksam: "Akşam iniyor. Kandiller yakılmaya başlanmış; güz serinliği çabuk çöküyor.",
    };
    const part = dayPart().id;
    let t = texts[part] || "Gece bahçesi sessiz. Yalnızca fıskiye ve uzaktan bir bekçinin adımları duyuluyor.";
    if (fatherAway() && part !== "gece") t += " Babanın musahipleri bugün ortada yok.";
    sc.setText(t);
    menu();
  };
  return sc;
}

// ============================================================ akşam sofrası
function dinnerScene() {
  let beat = 0, done = false;
  const summary = [];
  const withFather = !fatherAway();
  const chap = S.w.chapter, day = dayIndex();
  const present = withFather ? ["anne", "baba"] : ["anne"];
  const sc = makeScene({
    title: "Akşam sofrası", life: "sofra",
    draw: (ctx, w, h, m) => drawFlat(ctx, w, h, m, "sofra", { anne: CHAR.anne.look, baba: withFather ? CHAR.baba.look : null }) || drawDinner(ctx, w, h, m, { anne: CHAR.anne.look, baba: withFather ? CHAR.baba.look : null }),
  });
  sc.canLeave = () => done && !sc.busy;

  const portraits = () => {
    $("sc-hdr").innerHTML = `<div class="ports">` + present.map(id =>
      `<div class="port"><canvas data-p="${id}" aria-hidden="true"></canvas><div><div class="gold">${esc(CHAR[id].name)}</div><div class="small">Yüz ifadesi: ${esc(expression(mood(id)))}</div></div></div>`).join("") + `</div>`;
    $("sc-hdr").querySelectorAll("[data-p]").forEach(cv => talkerCanvas(cv, cv.dataset.p, { expr: exprOf(cv.dataset.p), t: 2 }));
  };
  sc.refreshPortraits = portraits;
  const motherGone = () => mod() >= C.MOTHER_LEAVES || mod() < C.DAYTIME_FROM;
  const early = () => ({ text: "Sofradan erken kalk", fn: leaveEarly, small: true });
  const talk = (title, traits, mental = 1) => sc.run({ title, minutes: 10, kind: "sosyal", mental, physical: 0, traits });
  const say = (t, r, sum) => { summary.push(sum); sc.setText(withGains(t, r)); next(); };
  // Her akşam başka konular: liste her gün bir adım kayar, aynı sorular üst üste gelmez.
  const rotate = (arr, n, salt = 0) => { const a = arr.filter(Boolean); const out = []; for (let i = 0; i < Math.min(n, a.length); i++) out.push(a[(day + salt + i) % a.length]); return out; };
  const turn = (key, arr) => { const i = counter(key) % arr.length; addCounter(key); return arr[i]; };

  function next() {
    if (done) return;
    if (beat > 0 && motherGone()) { finish("Saat ilerledi. Annen kalkıyor: \"Geç oldu, ben iç odaya çekiliyorum.\" Sofra toplanıyor."); return; }
    beat++;
    if (beat === 1) sc.setChoices([
      { text: "Annene gününü sor", fn: askMother },
      { text: "Kendi gününü anlat", fn: tellDay },
      { text: "Sessizce sofrayı gözle", fn: observe },
      day % 2 === 1 ? { text: "Bu akşamki yemeği sor", fn: askFood } : null,
      early(),
    ].filter(Boolean));
    else if (beat === 2) sc.setChoices([...middle(), early()]);
    else if (beat === 3) closing();
    else finish("Sofra kaldırılıyor. Annen alnından öpüp iç odaya çekiliyor.");
  }

  // ---------- ortadaki sorular: bölüme göre
  function middle() {
    if (withFather) {
      const list = rotate([
        { text: "Babana ordudan haber sor", fn: askArmy },
        { text: "Babandan bir beyit iste", fn: askPoem },
        counter("sofra_yegen") ? null : { text: "Manisa'daki yeğenini sor", fn: askNephew },
        { text: "Babana sancağın işlerini sor", fn: askDivan },
        { text: "Babana bugünkü avı sor", fn: askHunt },
        { text: "Babana dedeni sor", fn: askGrandpa },
      ], 3);
      if (!counter("cesur_soz")) list.push(brave("\"Ben de dedemin ordusunda olmak isterim!\"", wantArmy, 30));
      return list;
    }
    if (chap >= 3) return rotate([
      { text: "İstanbul'daki yeni hayatı sor", fn: askIstanbul },
      { text: "Babanın tahta çıkışını sor", fn: askCulus },
      { text: "Dedeni an", fn: rememberGrandpa },
      { text: "Ağabeyin Murad'ı sor", fn: askHeir },
      { text: "Annene korkup korkmadığını sor", fn: askFear },
    ], 3);
    // ikinci bölüm: baban yok, kimse bir şey söylemiyor
    return [
      counter("sofra_nerede") ? { text: "Babandan haber var mı diye sor", fn: askNews } : { text: "Babanın nereye gittiğini sor", fn: askWhere },
      ...rotate([
        counter("sofra_yegen") ? { text: "Ablan İsmihan'ı sor", fn: askIsmihan } : { text: "Manisa'daki yeğenini sor", fn: askNephew },
        { text: "Annene yanında olduğunu söyle", fn: comfort },
        { text: "Sarayda neler konuşulduğunu sor", fn: askGossip },
      ], 2),
    ];
  }

  // ---------- sofranın sonu: her akşam başka
  function closing() {
    if (!counter("sofra_gelecek_" + chap)) return futureQuestion();
    [promiseQuestion, motherStory, dilemma][day % 3]();
  }

  // ============================================================ açılış
  async function askMother() {
    const r = await talk("Annenle konuşuyorsun", { sosyal: .4 });
    const m = mood("anne");
    let t;
    if (chap === 2) t = turn("sofra_anne_n", [
      "Annen kâsesini bırakıyor: \"Bugün kimseyle görüşmedim. Kapımı kapattım; herkes bir şey soruyor, ben de bir şey bilmiyormuş gibi yapmaktan yoruldum.\"",
      "\"Bugün kethüdayla mahzeni saydık,\" diyor annen. \"Kış uzun olacak. Ne olacağı belli olmayan günlerde ambar dolu olmalı.\"",
      "Annen yorgun gülümsüyor: \"Bugün dua ettim, oğlum. Çok dua ettim. Gerisi Allah'ın elinde.\"",
    ]);
    else if (chap >= 3) t = turn("sofra_anne_n", [
      "Annen sandıkların listesine bakıyor: \"Bugün İstanbul'a götüreceklerimizi seçtim. Götüreceğini seçmek, bırakacağını seçmekten zormuş.\"",
      "\"Bugün sabahtan beri ziyaretçi geldi,\" diyor annen. \"Dün selam vermeyenler bugün eteğimi öpüyor. Saray böyledir, oğlum; unutma.\"",
      "Annen bir mektubu gösteriyor: \"Baban yazmış. Kısa; hep kısa yazar. Ama sonunda senin adın var: 'Oğlumuza söyle, dersini aksatmasın.'\"",
    ]);
    else if (m === "neseli") t = turn("sofra_anne_n", [
      "Annen gülümsüyor: \"Bugün İsmihan'dan mektup geldi. İstanbul'da hepsi iyiymiş, çocukları da büyüyormuş.\" Sorduğun için memnun.",
      "\"Bahçedeki güller ikinci kez açmış,\" diyor annen. \"Yusuf Usta'nın eli bereketli. Güz gülü, bahar gülünden daha kıymetlidir.\"",
      "Annen gülüyor: \"Cariyeler bugün mutfakta helvayı yaktı, kethüda hepsini sıraya dizdi. Gülmekten hesabımı şaşırdım.\"",
    ]);
    else if (m === "endiseli") t = turn("sofra_anne_n", [
      "Annen bir an duraksıyor: \"Sarayda konuşulan çok, oğlum. Sen dikkatli ol; kime ne söylediğine bak.\"",
      "\"Bugün kethüda hesaplarda bir yanlış buldu,\" diyor annen. \"Bir yanlış kendiliğinden olmaz. Birinin işine yarar.\"",
      "Annen tespihini çeviriyor: \"Manisa'dan mektup gecikti. Ağabeyinin yazmadığı her hafta gözüme uyku girmez.\"",
    ]);
    else t = turn("sofra_anne_n", [
      "Annen sakin bir sesle cevap veriyor: \"Haremin hesaplarıyla uğraştım. Her işin bir düzeni var; düzeni bozan da hep bir kişi olur.\" Bakışı sende kalıyor.",
      "\"Çinicilerden yeni kâseler geldi,\" diyor annen. \"Mavisi bu yıl daha koyu. Usta, kobaltı İran'dan getirtmiş.\"",
      "Annen eliyle sofrayı gösteriyor: \"Bu sofrada otuz kişinin emeği var, oğlum. Bir kâse çorba bile bir zincirdir.\"",
    ]);
    changeRel("anne", "sevgi", m === "memnun" ? 1 : 2); if (m === "endiseli") changeRel("anne", "guven", 1);
    say(t, r, "Annene gününü sordun.");
  }

  async function tellDay() {
    const r = await talk("Gününü anlatıyorsun", { sosyal: .3 });
    const did = [];
    const race = S.w.race || {};
    if (race.last === day && race.lastPlace) did.push(() => { changeRel("anne", "sevgi", 1); return race.lastPlace === 1 ? "At koşusunu kazandığını anlatıyorsun. Annen ellerini çırpıyor: \"Bütün Kütahya'nın gözü önünde! Ama dikkat et, düşenin ilk dostu yere düşmeyen olmaz.\"" : "Koşuyu anlatıyorsun: " + race.lastPlace + ". gelmişsin. Annen gülümsüyor: \"Kazanmak bir kez olur, koşmak her gün. Kırat'a iyi bak.\""; });
    if (hasTagToday("kitap")) did.push(() => { changeRel("anne", "saygi", 2); return "Kitabını bitirdiğini anlatıyorsun. Annen başını okşuyor: \"Kitap insanın kendine bıraktığı mirastır.\""; });
    if (["arapca", "tarih", "siir"].some(l => flag("ders_" + l))) did.push(() => { const l = flag("ders_tarih") ? "tarih" : flag("ders_siir") ? "şiir" : "Arapça"; changeRel("anne", "sevgi", 1); return "Hocanın " + l + " dersini anlatıyorsun. Annen dikkatle dinliyor, sonra bir soru soruyor; cevabını bilince gözleri gülüyor."; });
    if (hasTagToday("talim")) did.push(() => { changeRel("anne", "saygi", 1); return "Talim meydanını anlatıyorsun: okları, kılıcı, Ferhad Ağa'nın bağırışlarını. Annen gülüyor: \"Ferhad'ın sesi buraya kadar geliyor zaten.\""; });
    if (hasTagToday("hediye")) did.push(() => "Bugün birine hediye verdiğini anlatıyorsun. Annen kaşını kaldırıyor: \"Hediye vermeyi bilen, istemeyi de bilir. Ama hediyeyi hesapla verme; kalpten ver.\"");
    if (flag("mektup_yazildi")) did.push(() => { changeRel("anne", "sevgi", 1); return "Mektup yazdığını söylüyorsun. Annen memnun: \"Kalemle gönül bağlanır. Mektubun cevabını bana da oku.\""; });
    if (flag("hamam")) did.push(() => "Hamamda yıkandığını anlatıyorsun. Annen gülüyor: \"Yüzüne renk gelmiş. Tellak Mustafa'nın eli ağırdır ama yorgunluğu alır.\"");
    if (flag("baba_bahcede") && withFather) did.push(() => { changeRel("baba", "sevgi", 1); changeRel("anne", "sevgi", 1); return "Bahçede babana rastladığını anlatıyorsun. Baban gülüyor: \"Gözü her yerde bu oğlanın.\" Annen ikinize bakıp memnun başını sallıyor."; });
    if (flag("bostanci_konustu")) did.push(() => { changeRel("anne", "guven", 1); return "Bahçıvan Yusuf Usta'yla konuştuğunu anlatıyorsun. Annen kaşını kaldırıyor: \"Bahçıvanlar çok konuşur. Dinle ama her duyduğuna inanma.\""; });
    if (flag("bahceye_cikti")) did.push(() => { changeRel("anne", "sevgi", 1); return "Bahçede dolaştığını anlatıyorsun. Annen \"Güz havası iyi gelir,\" diyor."; });
    const t = did.length ? did[day % did.length]() : pick(["Anlatacak pek bir şeyin yok. Annen hafifçe gülümsüyor: \"Yarın daha dolu geçsin.\"", "Bugün pek bir şey yapmadığını söylüyorsun. Annen başını sallıyor: \"Boş geçen gün geri gelmez, oğlum. Ama dinlenmek de bir iştir.\""]);
    say(t, r, "Gününü anlattın.");
  }

  async function observe() {
    const r = await talk("Sofrayı gözlüyorsun", { gozlem: .6 }, .5);
    const a = lower(moodName(mood("anne")));
    let t = "Konuşmadan herkesi izliyorsun. Annen bu akşam " + a + " görünüyor";
    let j = "Sofrada gözledin: annen " + a + " görünüyordu";
    if (withFather) { const b = lower(moodName(mood("baba"))); t += "; baban ise " + b; j += ", baban " + b; }
    else if (chap >= 3) { t += ". Babanın minderine bu akşam yeni bir yastık konmuş, kimse oturmuyor"; j += ". Babanın yerine yeni bir yastık konmuştu"; }
    else { t += ". Babanın minderine kimse oturmamış"; j += ". Babanın yeri boştu"; }
    t += ".";
    const keen = (S.p.traits.gozlem || 0) >= 14;
    if (keen) t += " " + rotate([
      chap === 2 ? "Bir ara Kethüda Hatun annenin kulağına bir şey fısıldıyor; annenin yüzü bir an gölgeleniyor, sonra hemen toparlıyor." : null,
      "Hizmetkârlardan biri tabağını hep annenin önüne bırakıyor, sonra geri çekiliyor. Yeni gelmiş olmalı; eli titriyor.",
      "Annen yemeğe neredeyse hiç dokunmuyor; ama sana bakarken ikinci kez gülümsüyor.",
      chap >= 3 ? "Annenin parmağında yeni bir yüzük var: İstanbul'dan gelmiş olmalı." : null,
    ], 1, 1)[0];
    t += " Annen sessizliğini fark ediyor: \"Dilini mi yuttun?\"";
    changeRel("anne", "sevgi", -1);
    journal(j + ".", "gozlem");
    say(t, r, "Sofrada sessizce herkesi gözledin.");
  }

  async function askFood() {
    const r = await talk("Yemeği soruyorsun", { sosyal: .2, gozlem: .1 }, .5);
    const t = turn("sofra_yemek", [
      "Sinide zerde var: safranlı, gül suyu kokulu tatlı pirinç. Annen \"Zerde düğün yemeğidir,\" diyor, \"ama ben her cuma pişirtirim; evin bereketi için.\"",
      "Bu akşam dane pilavı: kuzu etiyle pişmiş tane tane pirinç. Annen \"Pirincin çoğu Mısır'dan gelir, oğlum. Deniz yolu kapanırsa sofralar ilk önce pirinçsiz kalır,\" diyor.",
      "Bakır kâselerde keşkek var: dövülmüş buğdayla etin saatlerce piştiği yemek. \"Kütahya köylüleri bayramda keşkek döver,\" diyor annen. \"Sabaha kadar tokmak sesi gelir.\"",
      "Ayva hoşafı geliyor. Annen kâseyi sana uzatıyor: \"Ayva kışın ilacıdır. Ye ki hastalanma.\"",
      "Sofrada kuzu yahnisi ve mercimek çorbası var. Annen \"Mutfakta otuz kişi çalışıyor,\" diyor. \"Bir sofra kurulur, arkasındaki emeği kimse görmez.\"",
      "Tatlı olarak irmik helvası geliyor. Annen gülüyor: \"Helva kavrulurken mutfaktan bütün saraya koku gider. Kethüda bugün onu kimin yaktığını hâlâ arıyor.\"",
    ]);
    changeRel("anne", "sevgi", 1);
    say(t, r, "Akşam yemeğini sordun.");
  }

  // ============================================================ baban sofradayken
  async function askArmy() {
    const r = await talk("Babana ordudan haber soruyorsun", { siyasi: .3, sosyal: .1 });
    let t = "Baban kaşığını bırakıyor: \"Deden bahar başında Macar diyarına yürüdü. Ordudan haber seyrek gelir. Enişten Sokollu Paşa yanında; bu bize yeter.\"";
    t += mood("baba") === "dalgin" ? "\n\nSonra uzun süre susuyor. Annen konuyu değiştiriyor." : "\n\nAnnen kısa bir an babana bakıyor, sonra yemeğine dönüyor.";
    if (hasTagToday("zigetvar")) t += "\n\nBahçıvanın sözünü ettiği Zigetvar'ı soracak oluyorsun, ama babanın yüzünü görünce vazgeçiyorsun.";
    changeRel("baba", "guven", 1); changeRel("baba", "saygi", 1);
    journal("Baban anlattı: deden Sultan Süleyman baharda Macaristan seferine çıkmış; enişten Sokollu Paşa yanındaymış.", "aile", ["sefer"]);
    say(t, r, "Babana ordudan haber sordun.");
  }
  async function wantArmy() {
    const r = await talk("Babana sefere gitmek istediğini söylüyorsun", { cesaret: .5, siyasi: .1 });
    changeRel("baba", "saygi", 3); changeRel("anne", "guven", -1);
    addCounter("cesur_soz");
    let t = "Sofrada bir an kimse kıpırdamıyor. Sonra baban gülüyor, ama gözleri ciddi: \"Kılıcı tutmadan seferi isteyen çok olur, oğlum. Ferhad Ağa'ya söyle, seni bundan böyle daha sert çalıştırsın.\"";
    t += "\n\nAnnen kâsesini yavaşça bırakıyor: \"Sefer çocuk oyunu değil.\" Ama sesinde bir parça da gurur var.";
    journal("Sofrada babana dedemin ordusunda olmak istediğimi söyledim. Baban Ferhad Ağa'nın beni daha sert çalıştırmasını istedi.", "aile", ["sefer"]);
    say(t, r, "Sefere gitmek istediğini söyledin.");
  }
  async function askPoem() {
    const r = await talk("Babandan bir beyit istiyorsun", { zeka: .3, sosyal: .2 });
    let t;
    if (mood("baba") === "dalgin") { t = "Baban gülümsüyor ama başını sallıyor: \"Bu akşam kalemim kurudu, oğlum. Başka bir gece.\""; changeRel("baba", "sevgi", 1); }
    else { t = turn("sofra_beyit", ["Babanın yüzü aydınlanıyor. Son yazdığı bir gazelden iki dize okuyor. Sözlerin hepsini anlamasan da sesindeki keyfi seviyorsun. Annen de gülümsüyor.", "Baban bir an düşünüyor, sonra bir dostunun şiirinden iki mısra okuyor: \"Şiir paylaşılınca çoğalır, oğlum. Akçe gibi değildir.\"", "Baban gülüyor: \"Senin için bir beyit mi? Önce sen bir beyit yaz, ben düzelteyim.\" Annen kahkahayı basıyor."]); changeRel("baba", "sevgi", 3); }
    say(t, r, "Babandan bir beyit istedin.");
  }
  async function askDivan() {
    const r = await talk("Babana sancağın işlerini soruyorsun", { siyasi: .5 });
    const t = turn("sofra_divan", [
      "Baban sancağın işlerini anlatıyor: bir köyde köprü yıkılmış, iki köy su yüzünden kavgalı. \"Bir sancakbeyi önce suyu düşünür, sonra yolu, sonra adaleti,\" diyor. \"Susuz köyde adalet de kurur.\"",
      "\"Bugün bir tımar davası gördük,\" diyor baban. \"İki sipahi aynı köyü istiyor. İkisi de haklı, ikisi de haksız. Defterler olmasa kılıçlar konuşurdu.\"",
      "Baban kaşını kaldırıyor: \"Sancağın vergisi geçen yıldan az. Kıtlık değil, kaçak. Reaya ağır vergiden kaçarsa toprağı boş kalır, oğlum. Boş toprak da vergi vermez.\"",
    ]);
    changeRel("baba", "guven", 1);
    say(t, r, "Babana sancağın işlerini sordun.");
  }
  async function askHunt() {
    const r = await talk("Babana avı soruyorsun", { sosyal: .2, binicilik: .1 });
    const t = turn("sofra_av", [
      "Baban gözleri parlayarak anlatıyor: Porsuk kıyısında doğanı bir turnayı yakalamış. \"Doğan acele etmez, oğlum. Bekler, bekler… sonra bir anda.\"",
      "\"Bugün av yoktu,\" diyor baban. \"Atım topalladı, döndük. Seyis Hasan nalın gevşediğini sabah görmeliydi.\" Sonra yumuşuyor: \"Ama Hasan iyi adamdır; atına iyi bakanı da sever.\"",
      "Baban bir tavşanın onu nasıl atlattığını anlatıyor; annen gülmekten kâsesini bırakıyor. \"Tavşan bile bilir, oğlum: kaçan kovalandığını bilmeli.\"",
    ]);
    changeRel("baba", "sevgi", 2);
    say(t, r, "Babana avı sordun.");
  }
  async function askGrandpa() {
    const r = await talk("Babana dedeni soruyorsun", { siyasi: .3 });
    const t = turn("sofra_dede", [
      "Baban bir süre susuyor. \"Babam kolay övmez. Beni bir kez övdü, bilir misin? Bir kez.\" Kâsesini çeviriyor. \"Ne için övdüğünü hâlâ bilmiyorum.\"",
      "\"Deden kırk altı yıldır tahtta,\" diyor baban. \"Ben doğduğumda o zaten Sultan Süleyman'dı. Bir babanın gölgesinde büyümek… serin ama karanlıktır.\" Annen babana bakıyor; baban konuyu değiştiriyor.",
    ]);
    changeRel("baba", "guven", 1); changeRel("baba", "sevgi", 1);
    say(t, r, "Babana dedeni sordun.");
  }

  // ============================================================ ikinci bölüm
  async function askWhere() {
    const r = await talk("Babanın nereye gittiğini soruyorsun", { siyasi: .2, cesaret: .2 });
    addCounter("sofra_nerede"); changeRel("anne", "guven", 1);
    journal("Annen babanın nereye gittiğini sofrada söylemedi; konuyu kimseyle konuşmamanı istedi.", "aile", ["sir"]);
    say("Annen elini elinin üstüne koyuyor, sesini alçaltıyor: \"Bunu sofrada sorma; hizmetkârların da kulağı var. Baban dönünce her şeyi duyacaksın. O zamana kadar bu konuyu kimseyle konuşmayacaksın, anladın mı?\"" + (c().ipucu_anne ? "" : "\n\nBelki gündüz, dairesinde baş başayken sorsan… ama önce sana güvenmeli."),
      r, "Babanın nereye gittiğini sordun; annen sofrada cevap vermedi.");
  }
  async function askNews() {
    const r = await talk("Babandan haber soruyorsun", { siyasi: .2 });
    const t = turn("sofra_haber", [
      "Annen başını sallıyor: \"Haber yok.\" Ama akşamüstü kethüdanın bir mektup getirdiğini görmüştün. Annen bakışını yakalayıp gülümsüyor: \"Haber yok, dedim.\"",
      "\"Baban sağ salim,\" diyor annen. \"Bu kadarını bil, yeter.\" Sesi bu kez daha sakin. Bir şey biliyor; ama söylemeyecek.",
      "Annen kaşığını bırakıyor: \"Bir sorunun cevabını beklerken sabır, cevabın kendisinden kıymetlidir.\" Gülümsüyor. \"Bunu hocan da söyler.\"",
    ]);
    changeRel("anne", "guven", .5);
    say(t, r, "Annene babandan haber sordun.");
  }
  async function askGossip() {
    const r = await talk("Sarayda konuşulanları soruyorsun", { siyasi: .2, gozlem: .2 });
    const k = c(), hints = [];
    if (!k.ipucu_katip) hints.push("\"Kâtip Mehmed Efendi bu aralar çok dalgın,\" diyor annen. \"Bir şeyini kaybetmiş derler; selamlıkta kendi kendine söylenip duruyormuş.\"");
    if (!k.ipucu_ahir) hints.push("Annen gülümsüyor: \"Seyis Hasan'ın ağzı sıkıdır. Ama atına iyi bakana yumuşar; bir de bahşişe.\"");
    if (!k.ipucu_avlu) hints.push("\"Muhafızbaşı herkesi susturmuş,\" diyor annen. \"Ama gece nöbetinde gençler kalır. Gençlerin dili gece çözülür.\"");
    hints.push("Annen omuz silkiyor: \"Herkes babanı konuşuyor, kimse bir şey bilmiyor. Bilmeyen çok konuşur, oğlum; bilen susar.\"");
    const t = hints[day % hints.length];
    if (hints.length > 1) journal("Annen sofrada saraydaki dedikodulardan söz etti.", "duyulan", ["ipucu"]);
    say(t, r, "Sarayda neler konuşulduğunu sordun.");
  }
  async function askNephew() {
    const r = await talk("Yeğenini soruyorsun", { sosyal: .3 });
    addCounter("sofra_yegen");
    let t = "Annenin yüzü aydınlanıyor: \"Torunum Mehmed bu bahar Manisa'da doğdu. Ağabeyin artık baba; sen de amca oldun.\"";
    if (withFather) t += " Baban kâsesini kaldırıyor: \"Murad'ın soyu sağlam olsun.\"";
    if (hasTagToday("mehmed")) t += "\n\nBahçede duyduğun hediye sandıkları demek bunun içinmiş.";
    changeRel("anne", "sevgi", 2);
    journal("Annen anlattı: ağabeyin Murad'ın oğlu Mehmed bu bahar Manisa'da doğmuş; artık amcasın.", "aile", ["mehmed"]);
    say(t, r, "Manisa'daki yeğenini sordun.");
  }
  async function askIsmihan() {
    const r = await talk("Ablanı soruyorsun", { sosyal: .3 });
    const t = turn("sofra_ismihan", [
      "Annen ablanın son mektubunu anlatıyor: Sokollu Paşa'nın konağında bahçe düzenletmiş, çocuklarına hoca tutmuş. \"İsmihan akıllı kızdır,\" diyor annen. \"Paşanın yanında, ama gölgesinde değil.\"",
      "\"Ablan seni çok sorar,\" diyor annen. \"Ona bir mektup yaz. Kadın kısmı sarayda çok şey duyar; İsmihan'ın kulağı İstanbul'un kulağıdır.\"",
      "Annen gülüyor: \"İsmihan küçükken senin beşiğini sallardı; sen ağlayınca o da ağlardı. Şimdi bir paşanın hanımı. Zaman ne çabuk geçiyor.\"",
    ]);
    changeRel("anne", "sevgi", 1); changeRel("ismihan", "sevgi", 1);
    say(t, r, "Annene ablan İsmihan'ı sordun.");
  }
  async function comfort() {
    const r = await talk("Annenle konuşuyorsun", { sosyal: .4 });
    changeRel("anne", "sevgi", 3);
    say(turn("sofra_teselli", [
      "Annen yorgun bir gülümsemeyle sana bakıyor: \"Biliyorum, oğlum.\" Bir süre ikiniz de konuşmuyorsunuz; sessizlik bu kez rahatsız etmiyor.",
      "Annen elini tutuyor, sıkıyor. \"Sen yanımdayken bu saray o kadar büyük gelmiyor.\"",
      "Annenin gözleri doluyor ama gülüyor: \"Ben seni korumalıyım, sen beni değil.\" Sonra fısıldıyor: \"Ama sağ ol.\"",
    ]), r, "Annene yanında olduğunu söyledin.");
  }

  // ============================================================ üçüncü bölüm
  async function askIstanbul() {
    const r = await talk("İstanbul'u soruyorsun", { siyasi: .3, sosyal: .1 });
    const t = turn("sofra_ist", [
      "Annen Yeni Saray'ı anlatıyor: denize bakan avlular, Has Oda, Enderun'un sessiz koridorları. \"Orada her kapının bir ağası, her ağanın bir efendisi vardır. Kimin kimin adamı olduğunu öğrenmeden kimseye güvenme.\"",
      "\"İstanbul'da seni Enderun'un hocaları okutacak,\" diyor annen. \"Hoca Sinan Efendi'yi özleyeceksin. Ama orada ilim bir deniz; Kütahya bir çeşmeydi.\"",
      "Annen gülümsüyor: \"Boğaz'ı göreceksin. Bir yanı Rumeli, bir yanı Anadolu. Derler ki: 'Bu şehri tutan, dünyayı tutar.'\"",
    ]);
    changeRel("anne", "sevgi", 1);
    say(t, r, "İstanbul'daki yeni hayatı sordun.");
  }
  async function askCulus() {
    const r = await talk("Babanın tahta çıkışını soruyorsun", { siyasi: .5 });
    const t = turn("sofra_culus", [
      "Annen sesini alçaltıyor: \"Kethüdanın duyduğuna göre baban İstanbul'da vezirlerden biat aldı. Şimdi ordunun dönüş yolunu karşılamaya Belgrad'a gidecekmiş. Asker padişahını görmeden tanımaz.\"",
      "\"Yeniçeri cülus bahşişi ister,\" diyor annen. \"Âdettir. Vermezsen kazan kaldırır, verirsen hazine boşalır. Baban şimdi bu ikisinin arasında.\" Kâsesini bırakıyor. \"Padişahlık, oğlum, iki kötü arasında seçim yapmaktır.\"",
    ]);
    say(t, r, "Babanın tahta çıkışını sordun.");
  }
  async function rememberGrandpa() {
    const r = await talk("Dedeni anıyorsun", { sabir: .3, siyasi: .2 });
    changeRel("anne", "sevgi", 2);
    say(turn("sofra_kanuni", [
      "Annen uzun süre susuyor. \"Ölümünü kırk günden fazla sakladılar, biliyor musun? Ordu her sabah bir ölüyü padişah diye selamladı. Sokollu'nun aklı olmasa ordu dağılırdı.\" Başını sallıyor. \"Deden ölürken bile devleti düşündü; ya da devlet onu.\"",
      "\"Deden şiir de yazardı,\" diyor annen. \"Muhibbî mahlasıyla. 'Halk içinde muteber bir nesne yok devlet gibi' diye başlar bir beyti. Devlet… Hep devlet.\"",
    ]), r, "Sofrada dedeni andın.");
  }
  async function askHeir() {
    const r = await talk("Ağabeyini soruyorsun", { siyasi: .3, sosyal: .2 });
    changeRel("anne", "guven", 1);
    say(turn("sofra_murad", [
      "Annen gururla gülümsüyor: \"Murad artık veliaht. Manisa'dan İstanbul'a, oradan tahta… Allah ömür verirse.\" Sonra sana bakıyor. \"Ona yaz. Bir kardeşin mektubu, bir vezirin sözünden çok tutar.\"",
      "\"Ağabeyin iyi çocuktur,\" diyor annen, ama sesi bir an titriyor. \"Ama taht insanı değiştirir. Dedeni gördüm, babanı görüyorum. Murad'ı da göreceğim.\" Konuyu kapatıyor.",
    ]), r, "Annene ağabeyin Murad'ı sordun.");
  }
  async function askFear() {
    const r = await talk("Annene korkup korkmadığını soruyorsun", { sosyal: .4, cesaret: .2 });
    changeRel("anne", "sevgi", 3); changeRel("anne", "guven", 2);
    journal("Annene korkup korkmadığını sordun. Bir anne her gün korkarmış; ama korkusunu kimseye göstermezmiş.", "aile", ["anne"]);
    say("Annen bir an şaşırıyor; kimse ona bunu sormamış belli ki. \"Korkmak mı?\" Gülümsüyor. \"Bir anne her gün korkar, oğlum. Ama korkusunu kimseye göstermez. Saray korkanı koklar.\" Elini yanağına koyuyor. \"Sen sordun ya. Yeter.\"", r, "Annene korkup korkmadığını sordun.");
  }

  // ============================================================ sofranın sonu
  function futureQuestion() {
    addCounter("sofra_gelecek_" + chap);
    sc.addText(withFather
      ? "\n\nYemeğin sonunda baban şerbet kâsesini bırakıp sana dönüyor: \"Bir gün benim yerime ağabeyin Murad geçecek. O gün sen nerede duracaksın?\" Annen sessizce seni izliyor."
      : chap >= 3
        ? "\n\nYemeğin sonunda annen sana uzun uzun bakıyor: \"Baban artık padişah, ağabeyin veliaht. Bir gün Murad tahta çıkacak. O gün sen nerede duracaksın?\""
        : "\n\nYemeğin sonunda annen sana uzun uzun bakıyor: \"Bir gün babanın yerine ağabeyin Murad geçecek. O gün sen nerede duracaksın?\"");
    sc.setChoices([
      { text: "\"Ağabeyimin yanında.\"", fn: futureBrother },
      { text: "\"Kendi yolumu bulacağım.\"", fn: futureOwn },
      { text: withFather ? "\"Siz ne derseniz o olur.\"" : "\"Babamız ne derse o olur.\"", fn: futureFather },
    ]);
  }
  async function futureBrother() {
    const r = await talk("Cevap veriyorsun", { sosyal: .2 });
    changeRel("anne", "sevgi", 3); changeRel("anne", "sadakat", 2);
    let t = "Annenin gözleri doluyor, elini elinin üstüne koyuyor.";
    if (withFather) { changeRel("baba", "saygi", 1); t = "Baban memnun, başını sallıyor: \"İşte kardeş dediğin.\" Annenin gözleri doluyor."; }
    say(t, r, "Ağabeyinin yanında duracağını söyledin.");
  }
  async function futureOwn() {
    const r = await talk("Cevap veriyorsun", { cesaret: .3 });
    changeRel("anne", "guven", -1); changeRel("anne", "saygi", 2);
    let t = "Annen uzun süre susuyor. \"Kendi yolun… Bu sarayda kimse yolunu yalnız bulmaz, oğlum.\"";
    if (withFather) { changeRel("baba", "saygi", 1); t = "Baban kahkaha atıyor: \"Kendi yolun! Dedeni bir görsen…\" Annen ise gülmüyor; sana uzun uzun bakıyor."; }
    say(t, r, "Kendi yolunu bulacağını söyledin.");
  }
  async function futureFather() {
    const r = await talk("Cevap veriyorsun", { siyasi: .4 });
    let t;
    if (withFather) { changeRel("baba", "saygi", 2); changeRel("anne", "saygi", 1); t = "Baban başını sallıyor: \"Akıllı cevap.\" Annen ise dudaklarını sıkıyor; bir şey söylemiyor."; }
    else { changeRel("anne", "saygi", 1); t = "Annen dudaklarını sıkıyor: \"Doğru. Ama babanın kararını da insanlar şekillendirir.\" Konuyu kapatıyor."; }
    say(t, r, "Kararın babana ait olduğunu söyledin.");
  }
  // Söz: ertesi akşam annen hatırlar. Tutan da tutmayan da belli olur.
  function promiseQuestion() {
    sc.addText("\n\nYemeğin sonunda annen şerbetini yudumluyor: \"Yarın ne yapacaksın bakalım?\"");
    const P = [["ders", "\"Hocamın dersine gideceğim.\""], ["talim", "\"Talim meydanına çıkacağım.\""], ["kitap", "\"Kitabımı okuyacağım.\""], ["at", "\"Kırat'ı tımar edeceğim.\""]];
    sc.setChoices([
      ...P.map(([k, text]) => ({ text, fn: () => { S.w.promise = { k, day: day + 1 }; summary.push("Annene yarın için söz verdin."); sc.addText("\n\nAnnen başını sallıyor: \"Söz mü?\" Gülümsüyor. \"Bakalım.\""); next(); } })),
      { text: "\"Daha bilmiyorum.\"", small: true, fn: () => { sc.addText("\n\n\"Günün nereye gideceğini bilmeyen, nereye gittiğini de bilmez,\" diyor annen, ama gülerek."); next(); } },
    ]);
  }
  function motherStory() {
    const [text, j] = turn("sofra_hikaye", [
      ["Annen gülerek Nasreddin Hoca'nın kazan fıkrasını anlatıyor: Hoca komşusundan kazan ödünç almış, geri verirken içine küçük bir tencere koymuş: \"Kazanınız doğurdu.\" Komşu sevinmiş. Sonra Hoca kazanı yine almış ama geri vermemiş: \"Kazanınız öldü.\" Komşu \"Kazan ölür mü?\" deyince Hoca: \"Doğurduğuna inandın da öldüğüne neden inanmıyorsun?\"\n\nAnnen gözlerinin içine bakıyor: \"İşine geleni inanan, işine gelmeyeni de yutmak zorunda kalır, oğlum.\"", "Annen Nasreddin Hoca'nın kazan fıkrasını anlattı."],
      ["Annen Nasreddin Hoca'nın kürk fıkrasını anlatıyor: Hoca eski giysisiyle düğüne gitmiş, kimse yüzüne bakmamış. Eve dönüp kürkünü giymiş; bu kez baş köşeye buyur etmişler. Hoca kürkünün yenini çorbaya batırmış: \"Ye kürküm ye!\"\n\nAnnen gülüyor: \"Saray da biraz öyledir. Ama sen kürke değil, kürkün içindekine bak.\"", "Annen Nasreddin Hoca'nın kürk fıkrasını anlattı."],
      ["Annen Manisa'dan bir hikâye anlatıyor: ağabeyin Murad küçükken bahçede bir serçe yakalamış, kafese koymuş. Kuş üç gün hiç ötmemiş. Murad ağlayarak kafesin kapısını açmış; kuş da dalın ucuna konup ötmeye başlamış.\n\n\"Bazı şeyleri tutunca kaybedersin, oğlum. Sevgi de öyle.\"", "Annen ağabeyin Murad'ın çocukluğundan bir hikâye anlattı."],
      ["Annen haremde söylenen eski bir sözü aktarıyor: \"Saray bir bahçedir; her gül diken taşır, ama her diken gül taşımaz.\" Gülüyor. \"Ne demek istediğini yıllarca anlamadım. Şimdi her gün biraz daha anlıyorum.\"", "Annen haremde söylenen eski bir sözü aktardı."],
    ]);
    journal(j, "aile", ["anne"]);
    changeRel("anne", "sevgi", 1);
    sc.addText("\n\n" + text);
    next();
  }
  function dilemma() {
    const D = turn("sofra_ikilem", [
      { q: "\"Bir dostun sana yalan söylediğini anlarsan ne yaparsın?\"", a: [
        ["\"Yüzüne söylerim.\"", { cesaret: .3 }, "Annen başını sallıyor: \"Dürüst. Ama önce neden yalan söylediğini anla; bazen yalan, bir korkunun kalkanıdır.\""],
        ["\"Belli etmem, onu izlerim.\"", { gozlem: .3, siyasi: .2 }, "Annenin gözleri parlıyor: \"Sarayda bilgi kılıçtan keskindir. Ama dikkat et: izleyen de izlenir.\""],
        ["\"Affederim.\"", { sosyal: .3 }, "Annen gülümsüyor: \"Merhametli bir kalp. Allah korusun. Yalnız bir kez affet, iki kez değil.\""]] },
      { q: "\"Bir hizmetkâr senin en sevdiğin kâseyi kırsa ne yaparsın?\"", a: [
        ["\"Cezasını veririm.\"", { siyasi: .2 }, "Annen kaşını kaldırıyor: \"Bir kâse için mi? Hizmetkâr korkudan çalışır ama sevgiden sadık kalır.\""],
        ["\"Kâse kırılır; insan kırılmasın.\"", { sosyal: .3, sabir: .2 }, "Annen gülümsüyor: \"Eskiler de öyle der.\" Sonra ekliyor: \"Ama bir daha dikkat etmesini de söyle.\""],
        ["\"Kendi kesemden yenisini aldırırım, kimseye söylemem.\"", { sabir: .3 }, "Annen şaşırıyor, sonra gülüyor: \"Sessiz iyilik en uzun hatırlanandır.\""]] },
      { q: "\"İki ağa aynı köy için kavga etse, kime hak verirsin?\"", a: [
        ["\"Defterlere bakarım.\"", { siyasi: .4 }, "\"Akıllı cevap,\" diyor annen. \"Kanun kâğıtta yazılıdır; kâğıt yalan söylemez, ama kâğıdı yazan söyleyebilir.\""],
        ["\"Köylülere sorarım.\"", { sosyal: .3, gozlem: .2 }, "Annen düşünüyor: \"Reayayı dinleyen bey az bulunur. İyi bir bey olurdun.\""],
        ["\"Köyü ikisine de vermem, kendime alırım.\"", { cesaret: .2 }, "Annen kahkahayı basıyor: \"Baban da gençken böyle konuşurdu!\" Sonra ciddileşiyor: \"Ama bu cevap düşman kazandırır, oğlum.\""]] },
    ]);
    sc.addText("\n\nYemeğin sonunda annen sana bir soru soruyor: " + D.q);
    sc.setChoices(D.a.map(([text, traits, reply]) => ({ text, fn: async () => {
      const r = await talk("Cevap veriyorsun", traits, .5);
      changeRel("anne", "saygi", 1);
      say(reply, r, "Annenin sorusuna cevap verdin.");
    } })));
  }

  function leaveEarly() {
    changeRel("anne", "sevgi", -1);
    summary.push("Sofradan erken kalktın.");
    finish("Müsaade isteyip kalkıyorsun. Annen başıyla izin veriyor ama yüzündeki kırgınlık gözünden kaçmıyor.");
  }
  function finish(text) {
    done = true;
    let s = withFather ? "Akşam sofrasında annen ve babanla oturdun." : chap >= 3 ? "Akşam sofrasında annenle oturdun; baban artık İstanbul'da, tahtta." : "Akşam sofrasında annenle oturdun; babanın yeri boştu.";
    if (summary.length) s += " " + summary.join(" ");
    journal(s, "aile", ["sofra"]);
    present.forEach(id => S.w.memories[id].push(s));
    sc.addText("\n\n" + text);
    addCounter("sofra_toplam");
    const kg = hooks.afterDinner && hooks.afterDinner();
    sc.setChoices([kg ? { ...kg, fn: () => { sc.leave(); if (!R.scene) openScene("karagoz"); } } : null, { text: "Sofradan kalk", fn: sc.leave, small: !!kg }].filter(Boolean));
    portraits();
  }
  const c = () => S.w.counters;
  // Dün akşam verilen söz: annen unutmaz.
  function promiseCheck() {
    const pr = S.w.promise; if (!pr || pr.day !== day) return "";
    S.w.promise = null;
    const rep = S.w.rep && S.w.rep.day === day ? S.w.rep.n : {};
    const did = {
      ders: ["arapca", "tarih", "siir"].some(l => flag("ders_" + l)),
      talim: !!(rep.ok || rep.kilic || rep.kosu),
      kitap: Object.keys(S.w.flags).some(f => f.startsWith("oku_")),
      at: S.w.horse.fed === day,
    }[pr.k];
    if (did) { changeRel("anne", "sevgi", 2); changeRel("anne", "guven", 1); addCounter("soz_tuttu"); summary.push("Dün verdiğin sözü tuttun."); return "\n\nAnnen seni görünce gülümsüyor: \"Dün akşam verdiğin sözü tutmuşsun, duydum.\" Bu küçük şey onu belli ki çok memnun etmiş."; }
    changeRel("anne", "guven", -1); summary.push("Dün verdiğin sözü tutmadın.");
    return "\n\nAnnen kaşını kaldırıyor: \"Hani bugün " + { ders: "derse gidecektin", talim: "talime çıkacaktın", kitap: "kitabını okuyacaktın", at: "Kırat'ı tımar edecektin" }[pr.k] + "?\" Başka bir şey demiyor ama hatırladığı belli.";
  }

  sc.enter = () => {
    if (S.w.dinner !== "katildi" && !joinDinner()) {
      done = true; sc.setText(dinnerJoinReason()); sc.setChoices([{ text: "Geri dön", fn: sc.leave }]); return;
    }
    setLoc("anne");
    portraits();
    let intro = "Annenin dairesinde bakır sini kurulmuş, kandiller yanıyor. Annen Nurbanu minderinde oturuyor.";
    const m = mood("anne");
    if (m === "neseli") intro += " Yüzü bu akşam açık; seni görünce gülümsüyor.";
    else if (m === "endiseli") intro += " Dalgın; elindeki tespihi farkında olmadan çeviriyor.";
    else intro += " Dimdik oturuyor, her şeyi yerli yerinde görmek istiyor.";
    if (withFather) {
      const b = mood("baba");
      intro += "\n\nBaban Şehzade Selim de bu akşam sofrada. ";
      if (b === "neseli") intro += "Seni görünce \"Gel bakalım, aslanım,\" diyor.";
      else if (b === "dalgin") intro += "Aklı başka yerde; parmakları minderin püskülüyle oynuyor.";
      else intro += "Keyfi yerinde, hizmetkârlarla şakalaşıyor.";
    } else if (chap >= 3) intro += "\n\nBabanın minderi boş; o artık İstanbul'da, tahtta. Hizmetkârlar sofraya her zamankinden özenli diziliyor; sarayda yeni bir hava var.";
    else intro += "\n\nBabanın minderi boş. Annen onun adını hiç anmıyor; hizmetkârlar her zamankinden sessiz.";
    intro += promiseCheck();
    sc.setText(intro);
    next();
  };
  return sc;
}

// ============================================================ aç / kapat
// Mekân sahneleri places.js'te buraya eklenir.
export const SCENES = { bahce: gardenScene, yemek: dinnerScene };

// Haritadan bir yere git: gerekirse yürü, sonra sahneyi aç.
export async function goTo(id) {
  if (R.scene || R.travelling || !PLACES[id]) return;
  const sceneId = id === "anne" && dinnerOpen() ? "yemek" : id;
  const reason = sceneId === "yemek" ? dinnerJoinReason() : placeBlock(id);
  if (reason) { modal("Şimdi olmaz", reason); return; }
  if (S.p.loc !== id) {
    R.travelling = true;
    if (R.tab !== "saray") showTab("saray");
    try { await travel(id); } finally { R.travelling = false; }
  }
  openScene(sceneId);
}

export function openScene(id) {
  if (R.scene || !SCENES[id]) return;
  const reason = id === "yemek" ? dinnerJoinReason() : PLACES[id] ? placeBlock(id) : "";
  if (reason) { modal("Şimdi olmaz", reason); return; }
  const sc = SCENES[id]();
  R.scene = sc;
  $("sc-title").textContent = sc.title; $("sc-hdr").innerHTML = ""; $("sc-busy").hidden = true;
  document.querySelectorAll(".screen").forEach(s => s.hidden = true);
  $("app").classList.add("scene-open");
  const el = $("scene"); el.hidden = false; el.classList.remove("fade"); void el.offsetWidth; el.classList.add("fade");
  hooks.sound("page");
  sc.enter();
  drawArt();
  render();
}

export function closeScene() {
  stopSpeaking();
  const sc = R.scene;
  R.scene = null;
  if (sc && sc.exit) sc.exit();
  $("scene").hidden = true;
  $("app").classList.remove("scene-open");
  R.html = {};
  showTab(R.tab === "bugun" ? "bugun" : "saray");
}
