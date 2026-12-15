// Sahneler: ortak iskelet, saray bahçesi, akşam sofrası; mekâna gitme.
import { C, CHAR, TRAITS, MOODS, PLACES } from "./config.js";
import { S, R, hooks, mod, dayPart, isBetween, journal, flag, setFlag, counter, addCounter, hasTagToday } from "./state.js";
import {
  perform, setLoc, changeRel, mood, isKnown, meet, availableNow, placeNow, addFatigue, growTrait,
  joinDinner, dinnerJoinReason, dinnerOpen, placeBlock, travel, fatherAway,
} from "./sim.js";
import { $, esc, lower, num1, fmtDur, pick } from "./util.js";
import { paint, drawGarden, drawDinner, drawPortrait } from "./art.js";
import { modal, render, showTab } from "./ui.js";
import { giftsOwned, giveGift, playerLook, ITEM } from "./shop.js";
import { drawAction } from "./anim.js";
import { drawFlat } from "./flat.js";
import { drawSpeakerFlat, hasTalker, talkerCanvas, MOOD_EXPR } from "./talker.js";
import { INFORMANTS, nextFrom, hasMoreFrom, learn, FACT, whoName } from "./facts.js";
import { formatNarr, formatChoice, speak, stopSpeaking } from "./text.js";
import { settings } from "./audio.js";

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
// Animasyon sırasında sahneye dokunmak işi hızlandırır.
export function hurryAction() {
  const sc = R.scene; if (!sc || !sc.anim || !R.spend) return false;
  R.spend.rate = Math.max(R.spend.rate, 120); return true;
}

// ============================================================ iskelet
export function makeScene(def) {
  const sc = { busy: false, choices: [], text: "", ...def };
  sc.setText = t => {
    sc.text = t; $("sc-narr").innerHTML = formatNarr(t);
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
    const bl = $("sc-busy"); bl.textContent = a.title + " (" + fmtDur(a.minutes) + ")" + (a.anim ? " · hızlandırmak için resme dokun" : ""); bl.hidden = false;
    if (!a.anim && a.live !== false) { // her işin canlı bir sahnesi olur
      const mode = a.mode || (/havuz/i.test(a.title) ? "havuz" : a.kind === "sosyal" ? "konus" : /yürü|keşf|koş|topluyor/i.test(a.title) ? "yuru"
        : /yıkan|terli/i.test(a.title) ? "buhar" : a.kind === "zihinsel" ? "kalem" : "toz");
      a.real = a.real || Math.min(7, 3 + a.minutes / 15);
      a.anim = "sahne"; a.extra = { mode, bg: sc.draw, dur: a.real, seed: Math.floor(Math.random() * 50) };
    }
    if (a.anim) { sc.anim = { id: a.anim, t0: performance.now(), extra: a.extra }; a.real = a.real || 8; }
    const r = await perform(a);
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
export function giftChoice(sc, who, back) {
  const gifts = giftsOwned();
  if (!gifts.length || !who.length) return null;
  return { text: "Hediye ver", fn: () => {
    sc.setText("Heybende şunlar var. Kime ne vereceksin?");
    const list = [];
    for (const p of who) for (const g of gifts) list.push({ text: g.name + " → " + CHAR[p].name, fn: async () => {
      const fav = ITEM[g.id].fav.includes(p), face = exprOf(p);
      sc.setText(`Heybenden ${lower(g.name)} çıkarıp uzatıyorsun…`);
      await sc.run({ title: "Hediye veriyorsun", minutes: 4, kind: "sosyal", mental: 0, physical: 0, traits: {}, anim: "hediye", real: 3.6,
        extra: { to: p, look: CHAR[p].look, name: CHAR[p].name.replace(/^(Şehzade|Hoca|Bahçıvan) /, ""), fav, face, faceAfter: fav ? "mutlu" : "gururlu", bg: sc.draw } });
      sc.setText(giveGift(g.id, p)); back();
    } });
    list.push({ text: "Vazgeç", small: true, fn: () => { sc.setText("Hediyeyi heybene geri koydun."); back(); } });
    sc.setChoices(list);
  } };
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
      { text: "Havuzun yanında otur (20 dk)", fn: sit },
      { text: (isKnown("bostanci") ? "Yusuf Usta ile" : "Bahçıvanla") + " konuş (15 dk)", fn: talk, disabled: !!reason, reason },
      { text: "Bahçeyi keşfet (30 dk)", fn: explore },
      { text: "Biraz yürü (15 dk)", fn: walk },
      isBetween(420, 1080) ? informantChoice(sc, "ali", (t, r) => { sc.setText(withGains(t, r)); menu(); }, ALI) : null,
      giftChoice(sc, avail && isKnown("bostanci") ? ["bostanci"] : [], menu),
      { text: "Bahçeden ayrıl", fn: sc.leave, small: true },
    ].filter(Boolean));
  };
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

  function next() {
    if (done) return;
    if (beat > 0 && motherGone()) { finish("Saat ilerledi. Annen kalkıyor: \"Geç oldu, ben iç odaya çekiliyorum.\" Sofra toplanıyor."); return; }
    beat++;
    if (beat === 1) sc.setChoices([
      { text: "Annene gününü sor", fn: askMother },
      { text: "Kendi gününü anlat", fn: tellDay },
      { text: "Sessizce sofrayı gözle", fn: observe },
      early(),
    ]);
    else if (beat === 2 && withFather) sc.setChoices([
      { text: "Babana ordudan haber sor", fn: askArmy },
      { text: "Babandan bir beyit iste", fn: askPoem },
      { text: "Manisa'daki yeğenini sor", fn: askNephew },
      brave("\"Ben de dedemin ordusunda olmak isterim!\"", wantArmy, 30),
      early(),
    ]);
    else if (beat === 2) sc.setChoices([
      { text: "Babanın nereye gittiğini sor", fn: askWhere },
      { text: "Manisa'daki yeğenini sor", fn: askNephew },
      { text: "Annene yanında olduğunu söyle", fn: comfort },
      early(),
    ]);
    else if (beat === 3) {
      sc.addText(withFather
        ? "\n\nYemeğin sonunda baban şerbet kâsesini bırakıp sana dönüyor: \"Bir gün benim yerime ağabeyin Murad geçecek. O gün sen nerede duracaksın?\" Annen sessizce seni izliyor."
        : "\n\nYemeğin sonunda annen sana uzun uzun bakıyor: \"Bir gün babanın yerine ağabeyin Murad geçecek. O gün sen nerede duracaksın?\"");
      sc.setChoices([
        { text: "\"Ağabeyimin yanında.\"", fn: futureBrother },
        { text: "\"Kendi yolumu bulacağım.\"", fn: futureOwn },
        { text: withFather ? "\"Siz ne derseniz o olur.\"" : "\"Babamız ne derse o olur.\"", fn: futureFather },
      ]);
    } else finish("Sofra kaldırılıyor. Annen alnından öpüp iç odaya çekiliyor.");
  }

  async function askMother() {
    const r = await talk("Annenle konuşuyorsun", { sosyal: .4 });
    const m = mood("anne");
    let t;
    if (m === "neseli") { t = "Annen gülümsüyor: \"Bugün İsmihan'dan mektup geldi. İstanbul'da hepsi iyiymiş, çocukları da büyüyormuş.\" Sorduğun için memnun."; changeRel("anne", "sevgi", 2); }
    else if (m === "endiseli") { t = "Annen bir an duraksıyor: \"Sarayda konuşulan çok, oğlum. Sen dikkatli ol; kime ne söylediğine bak.\""; changeRel("anne", "sevgi", 2); changeRel("anne", "guven", 1); }
    else { t = "Annen sakin bir sesle cevap veriyor: \"Haremin hesaplarıyla uğraştım. Her işin bir düzeni var; düzeni bozan da hep bir kişi olur.\" Bakışı sende kalıyor."; changeRel("anne", "sevgi", 1); changeRel("anne", "saygi", 1); }
    say(t, r, "Annene gününü sordun.");
  }
  async function tellDay() {
    const r = await talk("Gününü anlatıyorsun", { sosyal: .3 });
    let t;
    if (flag("baba_bahcede") && withFather) { t = "Bahçede babana rastladığını anlatıyorsun. Baban gülüyor: \"Gözü her yerde bu oğlanın.\" Annen ikinize bakıp memnun başını sallıyor."; changeRel("baba", "sevgi", 1); changeRel("anne", "sevgi", 1); }
    else if (flag("bostanci_konustu")) { t = "Bahçıvan Yusuf Usta'yla konuştuğunu anlatıyorsun. Annen kaşını kaldırıyor: \"Bahçıvanlar çok konuşur. Dinle ama her duyduğuna inanma.\""; changeRel("anne", "guven", 1); }
    else if (flag("bahceye_cikti")) { t = "Bahçede dolaştığını anlatıyorsun. Annen \"Güz havası iyi gelir,\" diyor."; changeRel("anne", "sevgi", 1); }
    else t = "Anlatacak pek bir şeyin yok. Annen hafifçe gülümsüyor: \"Yarın daha dolu geçsin.\"";
    say(t, r, "Gününü anlattın.");
  }
  async function observe() {
    const r = await talk("Sofrayı gözlüyorsun", { gozlem: .6 }, .5);
    const a = lower(moodName(mood("anne")));
    let t = "Konuşmadan herkesi izliyorsun. Annen bu akşam " + a + " görünüyor";
    let j = "Sofrada gözledin: annen " + a + " görünüyordu";
    if (withFather) { const b = lower(moodName(mood("baba"))); t += "; baban ise " + b; j += ", baban " + b; }
    else { t += ". Babanın minderine kimse oturmamış"; j += ". Babanın yeri boştu"; }
    t += ". Annen sessizliğini fark ediyor: \"Dilini mi yuttun?\"";
    changeRel("anne", "sevgi", -1);
    journal(j + ".", "gozlem");
    say(t, r, "Sofrada sessizce herkesi gözledin.");
  }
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
    else { t = "Babanın yüzü aydınlanıyor. Son yazdığı bir gazelden iki dize okuyor. Sözlerin hepsini anlamasan da sesindeki keyfi seviyorsun. Annen de gülümsüyor."; changeRel("baba", "sevgi", 3); }
    say(t, r, "Babandan bir beyit istedin.");
  }
  async function askNephew() {
    const r = await talk("Yeğenini soruyorsun", { sosyal: .3 });
    let t = "Annenin yüzü aydınlanıyor: \"Torunum Mehmed bu bahar Manisa'da doğdu. Ağabeyin artık baba; sen de amca oldun.\"";
    if (withFather) t += " Baban kâsesini kaldırıyor: \"Murad'ın soyu sağlam olsun.\"";
    if (hasTagToday("mehmed")) t += "\n\nBahçede duyduğun hediye sandıkları demek bunun içinmiş.";
    changeRel("anne", "sevgi", 2);
    journal("Annen anlattı: ağabeyin Murad'ın oğlu Mehmed bu bahar Manisa'da doğmuş; artık amcasın.", "aile", ["mehmed"]);
    say(t, r, "Manisa'daki yeğenini sordun.");
  }
  async function askWhere() {
    const r = await talk("Babanın nereye gittiğini soruyorsun", { siyasi: .2, cesaret: .2 });
    changeRel("anne", "guven", 2);
    journal("Annen babanın nereye gittiğini söylemedi; konuyu kimseyle konuşmamanı istedi.", "aile", ["sir"]);
    say("Annen elini elinin üstüne koyuyor, sesini alçaltıyor: \"Bunu sofrada sorma. Baban dönünce her şeyi duyacaksın. O zamana kadar bu konuyu kimseyle konuşmayacaksın, anladın mı?\"",
      r, "Babanın nereye gittiğini sordun; annen cevap vermedi.");
  }
  async function comfort() {
    const r = await talk("Annenle konuşuyorsun", { sosyal: .4 });
    changeRel("anne", "sevgi", 3);
    say("Annen yorgun bir gülümsemeyle sana bakıyor: \"Biliyorum, oğlum.\" Bir süre ikiniz de konuşmuyorsunuz; sessizlik bu kez rahatsız etmiyor.", r, "Annene yanında olduğunu söyledin.");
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
  function leaveEarly() {
    changeRel("anne", "sevgi", -1);
    summary.push("Sofradan erken kalktın.");
    finish("Müsaade isteyip kalkıyorsun. Annen başıyla izin veriyor ama yüzündeki kırgınlık gözünden kaçmıyor.");
  }
  function finish(text) {
    done = true;
    let s = withFather ? "Akşam sofrasında annen ve babanla oturdun." : "Akşam sofrasında annenle oturdun; babanın yeri boştu.";
    if (summary.length) s += " " + summary.join(" ");
    journal(s, "aile", ["sofra"]);
    present.forEach(id => S.w.memories[id].push(s));
    sc.addText("\n\n" + text);
    addCounter("sofra_toplam");
    sc.setChoices([{ text: "Sofradan kalk", fn: sc.leave }]);
    portraits();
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
    } else intro += "\n\nBabanın minderi boş. Annen onun adını hiç anmıyor; hizmetkârlar her zamankinden sessiz.";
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
