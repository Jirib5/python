// Sahneler: ortak iskelet, saray bahçesi, akşam sofrası.
import { C, CHAR, TRAITS, MOODS } from "./config.js";
import { S, R, mod, dayPart, isBetween, journal, flag, setFlag, counter, addCounter, hasTagToday } from "./state.js";
import {
  perform, setLoc, changeRel, mood, isKnown, meet, availableNow, addFatigue, growTrait,
  joinDinner, dinnerJoinReason, gardenBlock,
} from "./sim.js";
import { $, esc, lower, num1, fmtDur, pick } from "./util.js";
import { paint, drawGarden, drawDinner, drawPortrait } from "./art.js";
import { modal, render, showTab } from "./ui.js";

const moodName = m => (MOODS[m] || [m])[0];
const expression = m => (MOODS[m] || [0, "Sakin"])[1];
const P = () => S.p.name;

export function drawArt() {
  const sc = R.scene; if (!sc) return;
  paint($("art"), (ctx, w, h) => sc.draw(ctx, w, h, mod()));
}

// ============================================================ iskelet
function makeScene(def) {
  const sc = { busy: false, choices: [], text: "", ...def };
  sc.setText = t => { sc.text = t; $("sc-narr").textContent = t; };
  sc.addText = t => sc.setText(sc.text + t);
  sc.setChoices = list => {
    sc.choices = list;
    $("sc-choices").innerHTML = list.map((c, i) =>
      `<button type="button" class="b${c.small ? " s" : ""}" data-choice="${i}"${c.disabled || sc.busy ? " disabled" : ""}>${esc(c.text)}</button>`
      + (c.reason ? `<p class="small">${esc(c.reason)}</p>` : "")).join("");
    const st = $("story"); st.scrollTop = st.scrollHeight;
  };
  sc.run = async a => {
    sc.busy = true;
    $("sc-choices").querySelectorAll("button").forEach(b => b.disabled = true);
    const bl = $("sc-busy"); bl.textContent = a.title + " (" + fmtDur(a.minutes) + ")"; bl.hidden = false;
    const r = await perform(a);
    bl.hidden = true; sc.busy = false;
    return r;
  };
  sc.canLeave = sc.canLeave || (() => !sc.busy);
  sc.leave = () => { if (!sc.canLeave()) return; setLoc("oda"); closeScene(); };
  sc.minute = () => { drawArt(); if (sc.onMinute) sc.onMinute(); };
  return sc;
}

function gainsText(res) {
  const parts = [];
  for (const id in res.gains) if (res.gains[id] >= 0.05) parts.push(TRAITS.find(t => t.id === id).name + " +" + num1(res.gains[id]));
  if (!parts.length) return "";
  let t = "Gelişim: " + parts.join(", ");
  if (res.efficiency < 0.75) t += " (yorgunluk verimini düşürdü)";
  return t;
}
const withGains = (text, res) => { const g = gainsText(res); return g ? text + "\n\n" + g : text; };

// ============================================================ bahçe
const HALIL_TOPICS = [
  { text: "Halil Usta toprağı elinden bırakıp selam veriyor. \"Şehzadem, bu tarhlara İstanbul'dan gelen lale soğanlarını diktik. Sabır ister; çiçek acele edeni sevmez.\"",
    journal: "Bahçıvan Halil Usta İstanbul'dan gelen lale soğanlarından bahsetti.", kind: "olay" },
  { text: "Halil Usta sesini alçaltıyor: \"Ulaklar söylüyor, Padişahımız Edirne'yi geçmiş. Bu yaşında yine atın üstünde, Allah ömür versin. Ben duyduğumu söylerim, gerisini bilmem.\"",
    journal: "Bahçıvandan duydun: Sultan Süleyman ordusuyla Edirne'yi geçmiş.", kind: "duyulan", tags: ["sefer"] },
  { text: "\"Şehirdeki çini ustaları kubbe için yeni bir mavi tutturmuşlar,\" diyor Halil Usta. \"Kütahya'nın çinisi İznik'inkini geçecek diyorlar. Bana sorarsanız toprağın hakkı.\"",
    journal: "Bahçıvandan duydun: Kütahya'nın çini ustaları yeni bir mavi tutturmuş.", kind: "duyulan" },
  { text: "Halil Usta etrafına bakınıyor: \"Ağabeyiniz Murad Han'ın Manisa'dan ulak gönderdiği konuşuluyor. Ne yazdığını bilen yok tabii.\"",
    journal: "Bahçıvandan duydun: ağabeyin Murad Manisa'dan ulak göndermiş.", kind: "duyulan", tags: ["murad"] },
  { text: "Halil Usta güllerin dibini çapalarken sana hangi çiçeğin ne zaman açtığını anlatıyor. Sohbet uzayıp gidiyor.",
    journal: "Halil Usta ile çiçekler üzerine sohbet ettin.", kind: "olay" },
];

function gardenScene() {
  let closing = false;
  const sc = makeScene({ title: "Saray bahçesi", draw: drawGarden });
  const menu = () => {
    if (closing) return;
    const talked = flag("halil_konustu"), avail = availableNow("bostanci");
    const reason = talked ? "Bugün onunla zaten konuştun." : !avail ? "Bahçıvanlar şu an ortada yok." : "";
    sc.setChoices([
      { text: "Şadırvanın yanında otur (20 dk)", fn: sit },
      { text: (isKnown("bostanci") ? "Halil Usta ile" : "Bahçıvanla") + " konuş (15 dk)", fn: talk, disabled: !!reason, reason },
      { text: "Bahçeyi keşfet (30 dk)", fn: explore },
      { text: "Biraz yürü (15 dk)", fn: walk },
      { text: "Bahçeden ayrıl", fn: sc.leave, small: true },
    ]);
  };
  async function sit() {
    const r = await sc.run({ title: "Şadırvanın yanında oturuyorsun", minutes: 20, kind: "sakin", mental: -3, physical: 0, traits: { sabir: .4, gozlem: .2 } });
    let t = "Mermer kenara oturup suyun sesini dinliyorsun. Düşüncelerin yavaşlıyor.";
    if (mood("anne") === "endiseli") t += " Aklına bu sabah annenin yüzündeki gölge geliyor.";
    if (hasTagToday("sefer")) t += " Bir yandan da dedenin şu an nerede olduğunu düşünüyorsun.";
    sc.setText(withGains(t, r)); menu();
  }
  async function talk() {
    if (flag("halil_konustu") || !availableNow("bostanci")) { menu(); return; }
    const r = await sc.run({ title: "Bahçıvanla konuşuyorsun", minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .5, siyasi: .1 } });
    const first = !isKnown("bostanci");
    meet("bostanci"); setFlag("halil_konustu");
    const topic = HALIL_TOPICS[Math.min(counter("halil_sohbet"), HALIL_TOPICS.length - 1)];
    addCounter("halil_sohbet");
    changeRel("bostanci", "sevgi", 2); changeRel("bostanci", "guven", 1);
    let t = first ? "Yaşlıca bir bahçıvan eğilerek selam veriyor: \"Ben Halil, şehzadem. Bu bahçe yirmi yıldır benim emanetim.\"\n\n" : "";
    t += topic.text;
    journal(topic.journal, topic.kind, ["halil", ...(topic.tags || [])]);
    sc.setText(withGains(t, r)); menu();
  }
  async function explore() {
    const r = await sc.run({ title: "Bahçeyi keşfediyorsun", minutes: 30, kind: "bedensel", mental: 1, physical: 3, traits: { merak: .5, gozlem: .4 } });
    let t = "Yollardan sapıp duvar diplerine, eski çınarın arkasına kadar yürüyorsun.";
    if (Math.random() < .5) t += "\n\n" + randomEvent();
    sc.setText(withGains(t, r)); menu();
  }
  async function walk() {
    const r = await sc.run({ title: "Bahçede yürüyorsun", minutes: 15, kind: "bedensel", mental: -1, physical: 1.5, traits: { gozlem: .15 } });
    let t = "Servilerin arasındaki yolda ağır ağır yürüyorsun.";
    if (Math.random() < .25) t += "\n\n" + randomEvent();
    sc.setText(withGains(t, r)); menu();
  }
  function randomEvent() {
    const o = [];
    if (isBetween(780, 1020) && !flag("olay_baba")) o.push("baba");
    if (isBetween(360, 1140) && !flag("olay_hizmetkar")) o.push("hizmetkar");
    if (isBetween(360, 1170) && !flag("olay_lale")) o.push("lale");
    if (isBetween(360, 1140) && !flag("olay_kus")) o.push("kus");
    if (!isBetween(360, 1200) && !flag("olay_aga")) o.push("aga");
    if (!o.length) return "Bu kez dikkatini çeken bir şey olmuyor.";
    const e = pick(o);
    setFlag("olay_" + e);
    if (e === "baba") {
      setFlag("baba_bahcede"); changeRel("baba", "sevgi", 1);
      journal("Bahçede babanı musahipleriyle yürürken gördün.", "aile", ["baba"]);
      const m = mood("baba");
      if (m === "neseli") return "Revakların altından babanın sesi geliyor; musahipleriyle bir beyit üzerine gülüşüyorlar. Seni görünce elini kaldırıp selam veriyor.";
      if (m === "dalgin") return "Baban tek başına havuzun kenarında duruyor, gözleri suda. Seni fark etmiyor; yanına gitmeye cesaret edemiyorsun.";
      return "Baban iki musahibiyle yürüyor. Yanından geçerken başıyla seni selamlıyor: \"Derslerini aksatma, " + P() + ".\"";
    }
    if (e === "hizmetkar") {
      journal("İki hizmetkârdan duydun: İstanbul'dan gelen bir ulak dün gece babanla uzun uzun görüşmüş.", "duyulan", ["ulak"]);
      return "Duvar dibinde iki hizmetkâr fısıldaşıyor: İstanbul'dan bir ulak gelmiş, dün gece babanla uzun uzun görüşmüş. Seni görünce susup işlerine dönüyorlar.";
    }
    if (e === "lale") {
      growTrait("gozlem", .3);
      journal("Lale tarhlarının renklere göre özenle sıralandığını fark ettin.", "gozlem");
      return "Lale tarhlarının gelişigüzel değil, renklerine göre sıra sıra dizildiğini fark ediyorsun. Birisi bunu çok düşünmüş.";
    }
    if (e === "kus") { addFatigue(-2, 0); return "Çınarın dalına bir çift kumru konuyor. Bir süre onları izliyorsun; içine bir hafiflik geliyor."; }
    return "Bir harem ağası elinde fenerle geçiyor. Seni görünce eğiliyor ve geç olduğunu, odana dönmeni hatırlatıyor.";
  }
  sc.onMinute = () => {
    if (sc.busy) return;
    if (!isBetween(C.GARDEN_FROM, C.GARDEN_UNTIL) && !closing) {
      closing = true;
      sc.setText("Bir harem ağası fenerle yaklaşıyor: bahçe kapıları kapanacak. Odana dönme vakti.");
      sc.setChoices([{ text: "Odana dön", fn: sc.leave }]);
    }
  };
  sc.enter = () => {
    setLoc("bahce"); setFlag("bahceye_cikti");
    const texts = {
      sabah: "Sabah serinliği taşların üstünde. Bahçıvanlar çoktan işe koyulmuş; şadırvanın şırıltısı avluyu dolduruyor. Uzakta kale tepesi pembe bir ışıkla aydınlanıyor.",
      ogle: "Öğle güneşi servilerin gölgesini kısaltmış. Hizmetkârlar gölge yerlerde dinleniyor; şehirden çini fırınlarının dumanı yükseliyor.",
      ikindi: "İkindi ışığı duvarları altına boyuyor. Revakların altında ayak sesleri artıyor.",
      aksam: "Akşam iniyor. Kandiller yakılmaya başlanmış, şadırvanın sesi daha belirgin.",
    };
    sc.setText(texts[dayPart().id] || "Gece bahçesi sessiz. Yalnızca şadırvan ve uzaktan bir bekçinin adımları duyuluyor.");
    menu();
  };
  return sc;
}

// ============================================================ akşam sofrası
function dinnerScene() {
  let beat = 0, done = false;
  const summary = [];
  const father = () => S.w.fatherAtDinner;
  const sc = makeScene({
    title: "Akşam sofrası",
    draw: (ctx, w, h, m) => drawDinner(ctx, w, h, m, { anne: CHAR.anne.look, baba: father() ? CHAR.baba.look : null }),
  });
  sc.canLeave = () => done && !sc.busy;

  const portraits = () => {
    const ids = father() ? ["anne", "baba"] : ["anne"];
    $("sc-hdr").innerHTML = `<div class="ports">` + ids.map(id =>
      `<div class="port"><canvas data-p="${id}" aria-hidden="true"></canvas><div><div class="gold">${esc(CHAR[id].name)}</div><div class="small">Yüz ifadesi: ${esc(expression(mood(id)))}</div></div></div>`).join("") + `</div>`;
    $("sc-hdr").querySelectorAll("[data-p]").forEach(cv => drawPortrait(cv, CHAR[cv.dataset.p].look, mod()));
  };
  const motherGone = () => mod() >= C.MOTHER_LEAVES || mod() < C.DAYTIME_FROM;
  const early = () => ({ text: "Sofradan erken kalk", fn: leaveEarly, small: true });
  const talk = (title, traits, mental = 1) => sc.run({ title, minutes: 10, kind: "sosyal", mental, physical: 0, traits });
  const say = (t, r, sum) => { summary.push(sum); sc.setText(withGains(t, r)); next(); };

  function next() {
    if (done) return;
    if (beat > 0 && motherGone()) { finish("Saat ilerledi. Annen kalkıyor: \"Geç oldu, ben iç odama çekiliyorum.\" Sofra toplanıyor."); return; }
    beat++;
    if (beat === 1) sc.setChoices([
      { text: "Annene gününü sor", fn: askMother },
      { text: "Kendi gününü anlat", fn: tellDay },
      { text: "Sessizce sofrayı gözle", fn: observe },
      early(),
    ]);
    else if (beat === 2) sc.setChoices([
      { text: "Ağabeyin Murad'dan haber sor", fn: askMurad },
      { text: "Dedenin seferini sor", fn: askCampaign },
      father() ? { text: "Babana bir beyit oku", fn: recite } : { text: "Annene nakışını sor", fn: askEmbroidery },
      early(),
    ]);
    else if (beat === 3) {
      const asker = father() ? "Baban kadehini bırakıp sana dönüyor" : "Yemeğin sonunda annen sana uzun uzun bakıyor";
      sc.addText("\n\n" + asker + ": \"Deden yaşlandı, " + P() + ". Bir gün bu kapıların önünde büyük işler olacak. O gün sen nerede duracaksın?\"");
      sc.setChoices([
        { text: "\"Babamın yanında.\"", fn: futureFather },
        { text: "\"Ağabeyim Murad'ın yanında.\"", fn: futureBrother },
        { text: "\"Kendi yolumu bulacağım.\"", fn: futureOwn },
      ]);
    } else finish(father()
      ? "Sofra kaldırılıyor. Baban selamlığa geçiyor; annen alnından öpüp iç odasına çekiliyor."
      : "Sofra kaldırılıyor. Annen alnından öpüp iç odasına çekiliyor.");
  }

  async function askMother() {
    const r = await talk("Annenle konuşuyorsun", { sosyal: .4 });
    const m = mood("anne");
    let t;
    if (m === "neseli") { t = "Annen gülümsüyor: \"Bugün İstanbul'daki kızlarımdan mektup geldi. Gevherhan ile İsmihan seni soruyor.\" Sorduğun için memnun."; changeRel("anne", "sevgi", 2); }
    else if (m === "endiseli") { t = "Annen bir an duraksıyor: \"Ulaklar gelip gidiyor, oğlum. Sen dikkatli ol; kime ne söylediğine bak.\""; changeRel("anne", "sevgi", 2); changeRel("anne", "guven", 1); }
    else if (m === "sert") { t = "Annen kısa cevap veriyor: \"Harem hesaplarıyla uğraştım.\" Bakışları kapıda; yine de sorduğunu fark ediyor."; changeRel("anne", "sevgi", 1); }
    else { t = "Annen elindeki ekmeği bölüyor: \"Mektup yazdım, mektup okudum. Bir sarayın yükü mektuplarla taşınır.\""; changeRel("anne", "sevgi", 1); changeRel("anne", "saygi", 1); }
    say(t, r, "Annene gününü sordun.");
  }
  async function tellDay() {
    const r = await talk("Gününü anlatıyorsun", { sosyal: .3 });
    let t;
    if (flag("baba_bahcede")) { t = "Bahçede babanı gördüğünü anlatıyorsun. Annen hafifçe gülümsüyor: \"Baban bahçeyi sever. Orada daha rahat nefes alır.\""; changeRel("anne", "sevgi", 1); }
    else if (flag("halil_konustu")) { t = "Bahçıvan Halil Usta'yla konuştuğunu anlatıyorsun. Annen kaşını kaldırıyor: \"Bahçıvanlar çok konuşur. Dinle ama her duyduğuna inanma.\""; changeRel("anne", "guven", 1); }
    else if (flag("bahceye_cikti")) { t = "Bahçede dolaştığını anlatıyorsun. Annen \"Bahar havası iyi gelir,\" diyor."; changeRel("anne", "sevgi", 1); }
    else t = "Anlatacak pek bir şeyin yok. Annen hafifçe gülümsüyor: \"Yarın daha dolu geçsin.\"";
    if (father()) t += "\n\nBaban dinliyor ama bir şey söylemiyor.";
    say(t, r, "Gününü anlattın.");
  }
  async function observe() {
    const r = await talk("Sofrayı gözlüyorsun", { gozlem: .6 }, .5);
    const a = lower(moodName(mood("anne")));
    let t = "Konuşmadan herkesi izliyorsun. Annen bu akşam " + a + " görünüyor";
    let j = "Sofrada gözledin: annen " + a + " görünüyordu";
    if (father()) { const b = lower(moodName(mood("baba"))); t += "; baban ise " + b; j += ", baban " + b; }
    t += ". Annen sessizliğini fark ediyor: \"Dilini mi yuttun?\"";
    changeRel("anne", "sevgi", -1);
    journal(j + ".", "gozlem");
    say(t, r, "Sofrada sessizce herkesi gözledin.");
  }
  async function askMurad() {
    const r = await talk("Murad'ı soruyorsun", { sosyal: .3, siyasi: .1 });
    let t = "Annenin yüzü yumuşuyor: \"Ağabeyin Manisa'da iyi. Son mektubunda avdan, kitaplarından yazmış. Senin için de selam göndermiş.\"";
    if (hasTagToday("murad")) t += "\n\nHalil Usta'nın söylediği ulak demek buymuş.";
    if (father()) t += "\n\nBaban kısaca ekliyor: \"Murad sancağını iyi yönetiyor.\"";
    changeRel("anne", "sevgi", 1); changeRel("murad", "sevgi", 1);
    journal("Annen anlattı: ağabeyin Murad Manisa'dan mektup yazmış, sana selam göndermiş.", "aile", ["murad"]);
    say(t, r, "Ağabeyin Murad'ı sordun.");
  }
  async function askCampaign() {
    const r = await talk("Seferi soruyorsun", { siyasi: .4 });
    let t;
    if (father()) {
      t = "Baban bir süre susuyor. \"Deden yetmişini geçti ve yine atın üstünde. Macaristan'a, Zigetvar'a gidiyor. Bu yaşta sefer…\" Sözünü bitirmiyor. Annen ona bir bakış atıyor.";
      changeRel("baba", "guven", 1); growTrait("siyasi", .2);
      journal("Baban söyledi: Sultan Süleyman ordusuyla Zigetvar üzerine yürüyor.", "dogrulanmis", ["sefer"]);
    } else {
      t = "Annen sesini alçaltıyor: \"Deden Macaristan yolunda. Bu sefer uzun sürecek derler. Biz burada dua ederiz.\"";
      journal("Annen söyledi: Sultan Süleyman'ın Macaristan seferi uzun sürecekmiş.", "aile", ["sefer"]);
    }
    if (hasTagToday("sefer") && counter("sefer_dogru") === 0) { addCounter("sefer_dogru"); t += "\n\nHalil Usta'nın anlattıkları doğru çıktı."; }
    say(t, r, "Dedenin seferini sordun.");
  }
  async function recite() {
    const r = await talk("Babana beyit okuyorsun", { cesaret: .4, bilgi: .2 }, 1.5);
    const m = mood("baba");
    let t;
    if (m === "neseli" || m === "memnun") { t = "Ezberindeki bir beyti okuyorsun. Babanın kaşları kalkıyor, sonra gülümsüyor: \"Fena değil. Vezni biraz kaçırdın ama sesin güzel.\""; changeRel("baba", "sevgi", 3); changeRel("baba", "saygi", 1); }
    else { t = "Beyti okurken sesin titriyor. Baban dalgın, yalnızca başını sallıyor. Annen masanın altından elini sıkıyor."; changeRel("baba", "sevgi", 1); }
    journal("Sofrada babana bir beyit okudun.", "aile", ["baba"]);
    say(t, r, "Babana bir beyit okudun.");
  }
  async function askEmbroidery() {
    const r = await talk("Annenin nakışını soruyorsun", { sosyal: .3, sabir: .1 });
    changeRel("anne", "sevgi", 2);
    say("Annen gözleri parlayarak anlatıyor: Murad'a gönderilecek bir mendil, köşelerinde lale ve karanfil. \"Bir gün senin için de işleyeceğim.\"", r, "Annene nakışını sordun.");
  }
  async function futureFather() {
    const r = await talk("Cevap veriyorsun", { siyasi: .2 });
    changeRel("baba", "sadakat", 2); changeRel("baba", "sevgi", father() ? 2 : 0); changeRel("anne", "saygi", 1);
    say(father() ? "Babanın yüzünde nadir görülen bir sıcaklık beliriyor. \"Aferin,\" diyor yalnızca." : "Annen başını sallıyor: \"Doğru. Babanın yanından ayrılma.\"", r, "Babanın yanında duracağını söyledin.");
  }
  async function futureBrother() {
    const r = await talk("Cevap veriyorsun", { sosyal: .2 });
    changeRel("anne", "sevgi", 3); changeRel("murad", "sadakat", 2);
    say("Annenin gözleri doluyor: \"Kardeş kardeşin yanında durmalı. Bunu hiç unutma.\"" + (father() ? " Baban bir şey demiyor." : ""), r, "Ağabeyin Murad'ın yanında duracağını söyledin.");
  }
  async function futureOwn() {
    const r = await talk("Cevap veriyorsun", { cesaret: .3 });
    changeRel("anne", "guven", -1); changeRel("anne", "saygi", 2);
    if (father()) changeRel("baba", "saygi", 1);
    say("Uzun bir sessizlik oluyor. Annen sonunda konuşuyor: \"Kendi yolun… Bu sarayda kimse yolunu yalnız bulmaz, oğlum.\"", r, "Kendi yolunu bulacağını söyledin.");
  }
  function leaveEarly() {
    changeRel("anne", "sevgi", -1);
    if (father()) changeRel("baba", "saygi", -1);
    summary.push("Sofradan erken kalktın.");
    finish("Müsaade isteyip kalkıyorsun. Annen başıyla izin veriyor ama yüzündeki kırgınlık gözünden kaçmıyor.");
  }
  function finish(text) {
    done = true;
    let s = father() ? "Akşam sofrasında annen ve babanla oturdun." : "Akşam sofrasında annenle oturdun.";
    if (summary.length) s += " " + summary.join(" ");
    journal(s, "aile", ["sofra"]);
    S.w.memories.anne.push(s);
    if (father()) S.w.memories.baba.push(s);
    sc.addText("\n\n" + text);
    sc.setChoices([{ text: "Odana dön", fn: sc.leave }]);
    portraits();
  }

  sc.enter = () => {
    if (S.w.dinner !== "katildi" && !joinDinner()) {
      done = true; sc.setText(dinnerJoinReason()); sc.setChoices([{ text: "Geri dön", fn: sc.leave }]); return;
    }
    setLoc("yemek");
    portraits();
    let intro = "Annenin dairesinde bakır sini kurulmuş; mumlar yanıyor. Annen Nurbanu minderinde oturuyor.";
    const m = mood("anne");
    if (m === "neseli") intro += " Yüzü bu akşam açık, seni görünce gülümsüyor.";
    else if (m === "endiseli") intro += " Dalgın; elindeki tespihi farkında olmadan çeviriyor.";
    else if (m === "sert") intro += " Dimdik oturuyor, selamını kısa alıyor.";
    intro += father()
      ? "\n\nBu akşam baban Şehzade Selim de sofrada. Hizmetkârlar onun gelişiyle daha da sessizleşmiş."
      : "\n\nBaban bu akşam selamlıkta, kendi sofrasında.";
    sc.setText(intro);
    next();
  };
  return sc;
}

// ============================================================ aç / kapat
const SCENES = { bahce: gardenScene, yemek: dinnerScene };

export function openScene(id) {
  if (R.scene || !SCENES[id]) return;
  const reason = id === "bahce" ? gardenBlock() : dinnerJoinReason();
  if (reason) { modal("Şimdi olmaz", reason); return; }
  const sc = SCENES[id]();
  R.scene = sc;
  $("sc-title").textContent = sc.title; $("sc-hdr").innerHTML = ""; $("sc-busy").hidden = true;
  document.querySelectorAll(".screen").forEach(s => s.hidden = true);
  $("app").classList.add("scene-open");
  $("scene").hidden = false;
  sc.enter();
  drawArt();
  render();
}

export function closeScene() {
  R.scene = null;
  $("scene").hidden = true;
  $("app").classList.remove("scene-open");
  R.html = {};
  showTab(R.tab);
}
