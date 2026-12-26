// Giriş noktası: olayları bağlar, döngüyü başlatır.
import { yerDokun, yerOyna, yerSakla } from "./yerdokun.js";
import { _t, DATE_LOC, isEN, applyStatic } from "./i18n.js";
import { S, R, hooks, save, load, mod, dayIndex, SLOTS, curSlot, setSlot, setS, slotData, deleteSlot, tahtta } from "./state.js";
import { CHAPTERS } from "./story.js";
import { PLACES, LOCATIONS } from "./config.js";
import { growTrait, placeNow, availableNow, cagriSor } from "./sim.js";
import { gec, gecBlock, gecOptions, gecDur, step, rest, sleep, sleepBlock, sleepOptions, wakeEarly, newGame, walkMinutes } from "./sim.js";
import { heybeInfo } from "./heybe.js";
import { render, showTab, modal, closeModal, toast, notice, getModalActs, drawHero, drawWho, drawMapNow, letterHtml } from "./ui.js";
import { pickSound, tabSound } from "./yerses.js";
import { openScene, closeScene, drawArt, goTo, hurryAction, adHurry, bubble, bastanOku, yildizlar } from "./scenes.js";
import "./places.js";
import "./story.js";
import { letterTitle } from "./letters.js";
import "./dream.js";
import "./ulak.js";
import { donus } from "./iz.js";
import "./arcs.js";
import "./sokollu.js";
import "./events.js";
import "./huyolay.js";   // dört şehzadenin olaylardaki kendi cevapları
import "./annesohbet.js";   // annenin sandığı: sekiz eşya, sekiz hatıra
import "./huysohbet.js";   // dört şehzadenin saraydakilerle kendi sohbetleri
import "./huyselam.js";   // şehzadeyi görenin ilk sözü
import "./huycevap.js";   // hikâyelerde, sofrada, teftişte kendi cevapları
import { weatherOf } from "./calendar.js";
import { ambience } from "./ambience.js";
import "./placeintro.js";
import "./karagoz.js";
import "./karsilik.js";
import "./kitchen.js";
import "./soylenti.js";
import "./quiz.js";
import "./divan.js";
import "./vaults.js";
import "./rehber.js";
import { startTutorial, tutorialOn } from "./ogretici.js";
import { initCloud, onCloud, cloudState, googleSignIn, googleSignOut, googleReady, cloudSaveNow } from "./bulut.js";
import "./gorevler.js";
import "./cagriresim.js";
import "./kimvar.js";
import "./av.js";
import "./diyarlar.js";
import "./kervan.js";
import "./gardirop.js";
import { showPreview } from "./onizleme.js";
import { kareOlc } from "./akici.js";
import "./boards.js";
import "./gece.js";
import { golgeOn, golgeYatak } from "./golge.js";
import { takipOn } from "./takip.js";
import { dehlizOn } from "./dehliz.js";
import { gokOn } from "./gokyuzu.js";
import { sahinOn } from "./sahin.js";
import { kurtOn } from "./kurt.js";
import { sandikOn } from "./sandik.js";
import { aynaOn } from "./ayna.js";
import { kuyuOn } from "./kuyu.js";
import { zirhOn } from "./zirh.js";
import { gozcuOn } from "./gozcu.js";
import { kuklaOn } from "./kukla.js";
import { buzOn } from "./buz.js";
import { karaOn } from "./karamektup.js";
import { minyaOn } from "./minyatur.js";
import { isikOn } from "./isikyolu.js";
import { hayaletOn } from "./hayalet.js";
import { simyaOn } from "./simya.js";
import { duvarOn, cozulenler } from "./sirduvar.js";
import { izOn, izVar, izGit, izAdi } from "./geceizi.js";
import { ruyaAdim, ruyaCiz } from "./ruyadokun.js";
import "./sehir.js";
import "./mevsimart.js";
import { dreamCaption } from "./dream.js";
import { hitPlace, golgeMi } from "./map.js";
import { drawCourtyard } from "./art2.js";
import { preloadPaintings, onPaintings, drawOpening } from "./paint.js";
import { paint } from "./art.js";
import { drawSleep, RUYA_T } from "./anim.js";
import { playerLook, kumas } from "./shop.js";
import { kayitYuzu } from "./sehzadesec.js";
import { azHareket } from "./canli.js";
import { settings, saveSettings, setSound, initAudio, sound, surfaceOf } from "./audio.js";
import { kanalKapali } from "./miks.js";
import { titre, titrerMi } from "./titresim.js";
import { VERSION, princeName } from "./config.js";
import { kelimeKur, kelimeListe } from "./kelime.js";
import "./shop.js";
import { buy, useItem, wear, ITEM, sell, sellPrice } from "./shop.js";
import { HORSES, switchHorse, equip, horseDraw } from "./horse.js";
import { yonBaslat, yonAcik, tamEkranVar, tamEkranAc, tamEkranKapat, tamEkranda } from "./yon.js";
import { newGameFlow, darkAnnounce, secilenZorluk } from "./intro.js";
import { LANGS, lang } from "./lang.js";
import { $, clamp, fmtDate, fmtTime, fmtDur, dateFor, firstSentence, sayi } from "./util.js";
import { ac as tahtAc, cevir, tahtaCik, tahtOzet, TAHT_TEST } from "./tahtta.js";
import { openRealm, tahtYukle, TAHT } from "./tahtkapi.js";
import { tahtYeri } from "./tahtses.js";
import { haritaAcik } from "./cihanharita.js";
import "./ticker.js";
import "./advisor.js";
import "./gecis.js";
import { openHarita } from "./harita.js";
import { formatNarr } from "./text.js";
import { olcumBaslat, olcumMetni, olcumSil } from "./olcum.js";
import { isPremium, setPremium, rewardedAd, adsLeftToday, speedMult, nextSpeed, isSupporter, setSupporter, VOTE_OPTS, myVote, castVote } from "./premium.js";
import { grantSupporter } from "./shop.js";
import { showIhsan, showNisan, ihsanDue } from "./rewards.js";
import { throneRels, showThrone } from "./taht.js";
import { realmSlotInfo, hasRealmSave } from "./realm.js";
import { gerilimOn, kavgaUyum } from "./gerilim.js";

// Geliştirici kipi (adres sonunda ?dev): saat hızı gibi deneme ayarlarını açar.
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform || "") && navigator.maxTouchPoints > 1);
const DEV = /[?&]dev\b/.test(location.search) || (() => { try { return localStorage.getItem("throne-dev") === "1"; } catch (e) { return false; } })();

const TABS = ["bugun", "gorev", "saray", "carsi", "aile", "ozellik"];
hooks.render = render;
// Mektup: parşömen açılır, mühür kırılır
function openLetter(i) {
  const l = S.w.letters.inbox[i]; if (!l) return;
  sound("page");
  modal(l.from === "murad" ? _t("Ağabeyin Murad'dan mektup") : l.from === "ismihan" ? _t("Ablan İsmihan'dan mektup") : letterTitle(l.from), letterHtml(l), [{ text: _t("Mektubu katla"), main: true }], "", true);
  $("modal").classList.add("letterm");
  l.read = true; R.html.aile = null; render();
}
hooks.letter = i => { if (!R.scene && !R.hold && $("modal").hidden) openLetter(i); };
hooks.toast = (t, ms, cls) => { toast(t, ms, cls); };
hooks.notice = (t, x, k) => { notice(t, x, k); };
hooks.openWorld = (done, o = {}) => { R.hold = true; openHarita({ ...o, onClose: () => { R.hold = false; last = performance.now(); render(); done && done(); } }); };
hooks.sound = sound;
hooks.stepSound = place => sound("step", surfaceOf(place));
hooks.sceneMinute = () => { if (R.scene) R.scene.minute(); };
// Hikâyenin büyük anları: tam ekran bir anlatı kutusu.
const storyQueue = [];
hooks.story = (title, text, act) => {
  storyQueue.push([title, text, act]);
  if (storyQueue.length === 1) showStory();
};
function showStory() {
  const it = storyQueue[0]; if (!it) return;
  sound("story");
  // ilk bakışta tek parça (uzunsa ilk cümle), gerisi "Ayrıntı" altında
  const ps = firstSentence(String(it[1] || "").split(/\n{2,}/));
  const body = ps.length > 1 ? formatNarr(ps[0]) + `<details class="rwc-more"><summary>${_t("Ayrıntı")}</summary>${formatNarr(ps.slice(1).join("\n\n"))}</details>` : formatNarr(it[1]);
  modal(it[0], body, [
    { text: _t("Devam"), main: true, fn: () => { storyQueue.shift(); if (storyQueue.length) setTimeout(showStory, 200); } },
    ...(it[2] ? [{ text: it[2].text, fn: () => { storyQueue.shift(); it[2].fn(); } }] : []),
  ], "", true);
  $("modal").classList.add("story");
}
document.documentElement.classList.toggle("big", !!settings.bigText);

function startNew(given) {
  if (R.scene) closeScene();
  newGame(given, secilenZorluk()); hooks.tahtAdla();
  showTab("bugun");
  R.preview = true; setTimeout(() => showPreview(99), 300);   // öngösterim kartları açılışta gösterilmez (ekran rehberi yeterli); Ayarlar'dan izlenebilir
}

const ACTIONS = {
  rest: m => rest(+m),
  gec() {
    if (R.gec) { R.vakit = true; gecDur(); return; }
    const r = gecBlock(); if (r) { modal(_t("Günü hızlı geç"), r); return; }
    modal(_t("Günü hızlı geç"), _t("Saat hızla akar. Bir çağrı, mektup ya da sofra vakti gelince kendiliğinden durur."), [...gecOptions().map((o, i) => ({ text: o.text, main: i === 0, fn: () => gec(o.minutes) })), { text: _t("Vazgeç"), small: true }]);
  },
  // "Vaktinde git": yürüme payı bırakıp saati ileri akıtır, sonra yola çıkar.
  // Araya duyuru girerse kapanmasını bekler ve sürer; oyuncu başka bir yere giderse ya da durdurursa bırakır.
  async vakit(a) {
    const [yer, bas, gun] = a.split(":"), t = S.t - mod() + +bas, kim = S;
    const mesgul = () => S !== kim || R.scene || R.travelling || S.p.state !== "uyanik" || !$("title").hidden;
    if (R.gec || R.spend || R.callout || mesgul()) return;
    sound("click");
    for (let i = 0; i < 40; i++) {
      const dk = t - S.t - walkMinutes(S.p.loc, yer);
      if (dk <= 0) break;
      R.vakit = false;
      await gec(dk);
      if (R.vakit) return;                                  // "Durdur"a basıldı
      while (S === kim && (R.callout || !$("modal").hidden)) await new Promise(r => setTimeout(r, 150));
      await new Promise(r => setTimeout(r, 260));           // sıradaki duyuruya ya da seçilen işe yer bırak
      if (mesgul()) return;
    }
    if (!mesgul() && !R.callout && $("modal").hidden) { R.hedef = { yer, gun }; goTo(yer); }
  },
  bed() {
    const r = sleepBlock();
    if (r) { modal(_t("Henüz yatma vakti değil"), r); return; }
    const acts = sleepOptions().map((o, i) => ({ text: o.text, main: i === 0, fn: async () => { await golgeYatak(); return sleep(o.minutes); } }));
    acts.push({ text: _t("Vazgeç"), small: true });
    const mr = hooks.merakSoz ? hooks.merakSoz() : ""; modal(_t("Ne kadar uyuyacaksın?"), (mr ? mr + "\n\n" : "") + _t("Uyurken saat hızla akar. Uzun uyku yorgunluğunu ve uykusuzluğun etkisini giderir. İstersen erken kalkabilirsin."), acts);
  },
  body() {
    const p = S.p;
    modal(_t("Bedenin"),
      _t("Zihinsel yorgunluk: ") + Math.round(p.mental) + _t(" / 100\nBedensel yorgunluk: ") + Math.round(p.physical) + _t(" / 100\nSağlık: ") + Math.round(p.health) + " / 100"
      + _t("\nSon uykudan beri: ") + fmtDur(p.awake) + _t("\nBugün kullanılan gündüz dinlenmesi: ") + p.restUsed + _t(" dakika")
      + _t("\n\nYorgunluk arttıkça faaliyetlerden aldığın verim düşer. Uzun süre uyumamak sağlığını yavaşça etkiler."));
  },
  world() {
    R.hold = true;
    openHarita({ onClose: () => { R.hold = false; last = performance.now(); render(); } });
  },
  taht: id => showThrone(id),
  scene: id => openScene(id),
  go: a => { const [yer, gun] = a.split(":"); R.hedef = { yer, gun }; goTo(yer); },   // hedef: "Bugün"den gidilen iş, varınca düğmesi parlar
  backahir: () => { R.stableOnly = false; R.html = {}; showTab("saray"); goTo("ahir"); },
  backavlu: () => { R.chestOnly = false; R.html = {}; showTab("saray"); goTo("avlu"); },
  gsub: k => { sound("click"); R.gSub = k; R.html.gorev = null; render(); },
  deduce: () => { sound("click"); R.autoDeduce = true; if (S.p.loc === "oda") openScene("oda"); else goTo("oda"); },
  tab: id => { tabSound(id) || sound("click"); R.stableOnly = false; R.chestOnly = false; showTab(id); },
  cat: id => { R.shopCat = id; R.html.carsi = null; render(); },
  buy(id) {
    const it = ITEM[id];
    modal(it.name, it.info + _t("\n\nFiyatı ") + it.price + _t(" akçe. Satın alınsın mı?"), [
      { text: _t("Satın al"), main: true, fn: () => { if (buy(id)) { toast(it.name + _t(" heybene kondu.")); R.html = {}; render(); } } },
      { text: _t("Vazgeç"), small: true },
    ]);
  },
  ride(id) { switchHorse(id); sound("click"); toast(HORSES[id].name + _t(" artık bindiğin at.")); R.html = {}; render(); },
  equip(id) { equip(id); sound("click"); R.html = {}; render(); },
  sell(id) {
    const it = ITEM[id];
    modal(_t`${it.name} satılsın mı?`, _t("Hacı Ömer bunu ") + sellPrice(it) + _t(" akçeye geri alır (yarı fiyatı)."), [
      { text: _t("Sat · ") + sellPrice(it) + _t(" akçe"), main: true, fn: () => { if (sell(id)) { toast(it.name + _t(" satıldı: +") + sellPrice(it) + _t(" akçe")); R.html = {}; drawWho(); render(); } } },
      { text: _t("Vazgeç"), small: true },
    ]);
  },
  use(id) { const t = useItem(id); if (t) { toast(t); R.html = {}; render(); } },
  heybe(id) { sound("click"); heybeInfo(id, modal, ACTIONS.use); },
  wear(id) { wear(id); R.html = {}; drawWho(); render(); },
  sel: id => { R.mapSel = id; R.html.saray = null; render(); },
  preview: () => { closeModal(); showPreview(); },
  letter: i => openLetter(+i),
  settings() {
    // Düzenli ayarlar: bölümler, anahtarlar, dil seçimi, premium kartı, oyun işleri
    const sw = (id, label, on, sub = "") => `<button type="button" class="st-row" data-set="${id}" role="switch" aria-checked="${on}"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ""}</span><i class="st-sw${on ? " on" : ""}" aria-hidden="true"></i></button>`;
    const seg = (id, label, opts, cur) => `<div class="st-row st-segrow"><span><b>${label}</b></span><span class="st-seg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button type="button" data-set="${id}:${v}" class="${v === cur ? "on" : ""}" aria-pressed="${v === cur}">${t}</button>`).join("")}</span></div>`;
    const tile = (id, ic, label, sub) => `<button type="button" class="st-tile" data-set="${id}"><i aria-hidden="true">${ic}</i><b>${label}</b><small>${sub}</small></button>`;
    const prem = isPremium();
    let h = `<div class="st">`
      + `<section><h4>${_t("Ses ve görünüm")}</h4>`
      + sw("sound", _t("Ses"), !!settings.sound, IOS ? _t("Ses gelmiyorsa telefonun sessiz düğmesini kapat") : _t("Bütün sesleri açar, kapatır"))
      + (settings.sound ? sw("ortam", _t("Arka plan sesleri"), settings.ortam !== false, _t("Kuş, rüzgâr, çeşme, çarşı kalabalığı"))
        + sw("muzik", _t("Müzik"), settings.muzik !== false, _t("Ut, kanun ve ney ezgileri")) : "")
      + (titrerMi() && matchMedia("(pointer: coarse)").matches ? sw("titresim", _t("Titreşim"), settings.titresim !== false, _t("Şah çekilince telefon titrer")) : "")
      + seg("text", _t("Yazı boyutu"), [["n", _t("Normal")], ["b", _t("Büyük")]], settings.bigText ? "b" : "n")
      + sw("kisa", _t("Kısa saltanat"), settings.kisa === true, _t("Padişahlık iki cevaplı kararlarla ilerler"))
      + `<button type="button" class="st-row" data-set="kelime"><span><b>${_t("Eski kelimeler")}</b><small>${_t("Oyunda geçen Osmanlı sözlerinin anlamı")}</small></span><i class="st-ok" aria-hidden="true">›</i></button>`
      + `</section>`
      + `<section><h4>Dil · Language</h4>` + seg("lang", isEN ? "Language" : "Dil", [["tr", "Türkçe"], ["en", "English"]], isEN ? "en" : "tr")
        + `<label class="st-row"><span><b>${_t("Mektup dili")}</b><small>${_t("Kalemin yazdığı mektuplar bu dilde ve alfabede görünür")}</small></span><select id="st-mlang" class="st-sel">${LANGS.map(([c, n, t]) => `<option value="${c}"${c === lang() ? " selected" : ""}>${n === t ? n : n + " · " + t}</option>`).join("")}</select></label></section>`
      + `<button type="button" class="st-prem${prem ? " on" : ""}" data-set="premium"><span class="st-crown" aria-hidden="true">♛</span><span><b>Empeira Premium</b><small>${prem ? _t("Açık · desteğin için teşekkürler") : _t("3×·5× hız, reklamsız ödüller, tek seferlik")}</small></span><em>${prem ? "✓" : _t("İncele")}</em></button>`
      + `<section><h4>${_t("Ödüller")}</h4><div class="st-tiles">`
      + tile("nisan", "✪", _t("Nişanlar"), _t("Kazandığın nişanlar"))
      + (S ? tile("ihsan", "✦", _t("Günlük ihsan"), _t("Her gün küçük bir hediye")) : "")
      + `</div></section>`;
    if (S) h += `<section><h4>${_t("Oyun")}</h4>` + sw("guide", _t("Başlangıç görevleri"), settings.guide !== false, _t("İlk günlerde birer birer verilen görevler")) + `<div class="st-acts">`
      + `<button type="button" class="b s" data-set="ogretici">${_t("Ekran rehberini yeniden aç")}</button>`
      + `<button type="button" class="b s" data-set="preview">${_t("Oyun özetini yeniden gör")}</button>`
      + `<button type="button" class="b s" data-set="olcum">${_t("Oyun izi")}</button>`
      + `<button type="button" class="b s" data-set="save">${_t("Şimdi kaydet")}</button>`
      + `<button type="button" class="b s" data-set="title">${_t("Ana ekran")}</button>`
      + (DEV ? `<button type="button" class="b s" data-set="speed">${_t("Saat hızı (geliştirici): ×") + S.speed}</button>` : "")
      + `<button type="button" class="b s danger" data-set="new">${_t("Yeni oyun")}</button></div></section>`;
    h += `<p class="st-note">${_t("Oyun kendini bu cihaza kaydeder.")} · Empeira ${VERSION}</p></div>`;
    modal(_t("Ayarlar"), h, [{ text: _t("Kapat"), small: true, main: true }], "", true);
    $("modal").classList.add("setm");
  },
  olcum() {
    modal(_t("Oyun izi"), olcumMetni() + "\n\n" + _t("Bu bilgiler yalnız bu cihazda durur, hiçbir yere gönderilmez."), [{ text: _t("Kapat"), main: true },
      { text: _t("Kopyala"), small: true, fn: () => { try { navigator.clipboard.writeText(olcumMetni()).then(() => toast(_t("Kopyalandı.")), () => {}); } catch (e) {} } }, { text: _t("Sil"), small: true, fn: () => { olcumSil(); toast(_t("Silindi.")); } }]);
  },
  about() {
    modal("Empeira " + VERSION, _t("1566 güzünde Kütahya'daki şehzade sarayında geçen bir hayat ve hanedan oyunu. Şehzade Selim ile Nurbanu'nun kurgusal küçük oğlusun.\n\nTarihî kişiler ve olaylar gerçektir; ayrıntılar ve konuşmalar kurgudur.\n\nOyun bu cihaza kendini kaydeder.") + "\n\n" + _t("Yapımcılar: ") + "Şeref Ali Kalaycı · Kerem Kaya");
  },
  save() { toast(save() ? _t("Oyun kaydedildi.") : _t("Kayıt yapılamadı.")); },
  speed: s => { S.speed = clamp(+s, 0.25, 60); render(); },
  newgame() {
    modal(_t("Yeni oyun başlatılsın mı?"), _t("Şu anki kaydın silinir ve 16 Eylül 1566 sabahına dönersin."), [
      { text: _t("Evet, yeni oyun"), fn: () => { if (R.scene) closeScene(); deleteSlot(curSlot()); showTitle(); flowNew(); } },
      { text: _t("Vazgeç"), small: true },
    ]);
  },
  info: id => { R.huner = id; R.html = {}; sound("tik"); render(); },
  bgn: id => { R.pano = id; sound("tik"); render(); },
  mal: id => { R.mal = id; R.html.carsi = null; sound("tik"); render(); },
  ehil: id => { R.ehil = id; R.html = {}; sound("tik"); render(); const e = document.querySelector(".ehl-p"); if (e && innerHeight > innerWidth) e.scrollIntoView({ block: "nearest", behavior: azHareket() ? "auto" : "smooth" }); },
  ihsan: () => showIhsan("sehzade", true),
  nisan: () => showNisan(),
  premium() {
    const on = isPremium(), sup = isSupporter();
    const tile = (ic, h, t) => `<div class="pm-tile"><i aria-hidden="true">${ic}</i><b>${h}</b><span>${t}</span></div>`;
    const vote = myVote();
    const body = _t`<div class="pm">
      <div class="pm-hero"><div class="pm-crest" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M10 44 L14 20 L24 32 L32 14 L40 32 L50 20 L54 44 Z" fill="url(#pmg)" stroke="#fff3c4" stroke-width="1.5" stroke-linejoin="round"/><rect x="10" y="46" width="44" height="6" rx="2" fill="url(#pmg)"/><circle cx="32" cy="12" r="3" fill="#fff3c4"/><defs><linearGradient id="pmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset="1" stop-color="#c8902e"/></linearGradient></defs></svg></div>
        <h2>${on ? _t("Premium açık") : _t("Empeira Premium")}</h2><p>${on ? _t("Desteğin için teşekkürler, şehzadem.") : _t("Hikâyenin tamamı ücretsiz. Premium yalnızca rahatlık verir.")}</p></div>
      <div class="pm-grid">
        ${tile("»", _t("3× ve 5× hız"), _t("Saatin üstündeki düğmeyle"))}
        ${tile("✦", _t("Reklamsız"), _t("İhsan doğrudan iki kat"))}
        ${tile("♛", _t("Her ihsanda kozmetik"), _t("Yeni kaftan renkleri"))}
        ${tile("⚡", _t("Dokun, iş bitsin"), _t("Beklemeden geç"))}
      </div>
      <div class="pm-price"><span>Tek seferlik</span><b>Abonelik yok</b></div>
      <div class="pm-sup"><h3>${sup ? _t("✦ Kurucu destekçisin") : _t("Destekçi paketi")}</h3>
        <p>${_t("Bütün kaftanlar, at takımları ve atlar bu oyunda hemen senin; hepsine hemen binebilirsin. Yalnız destekçilere: kurucu kaftanı, kurucu çulu, odana kurucu sancağı. Adının yanında \"Kurucu destekçi\" mührü, oyun sonunda destekçiler listesinde adın ve sıradaki içeriğe oy.")}</p>
        ${sup ? `<div class="pm-vote"><b>${_t("Sıradaki içerik için oyun")}</b>${VOTE_OPTS.map(([id, t]) => `<button type="button" class="chip${vote === id ? " on" : ""}" data-vote="${id}">${vote === id ? "✓ " : ""}${t}</button>`).join("")}</div>` : ""}
      </div>
      <p class="pm-note">${_t("Güç satılmaz: akçe, özellik, itibar ya da hikâye parayla alınmaz.")}</p></div>`;
    modal("", body, [
      { text: on ? _t("Premium açık ✓") : _t("Premium'u al"), main: !on, disabled: on, fn: () => modal(_t("Satın alma"), _t("Bu web sürümünde satın alma yok. Mağaza sürümünde tek seferlik alınacak."), [{ text: _t("Tamam") }]) },
      DEV && { text: on ? _t("Deneme: Premium kapat") : _t("Deneme: Premium aç"), small: true, fn: () => { setPremium(!on); toast(on ? _t("Premium kapatıldı (deneme).") : _t("Premium açıldı (deneme).")); R.html = {}; render(); ACTIONS.premium(); } },
      DEV && { text: sup ? _t("Deneme: destekçiyi kapat") : _t("Deneme: destekçi ol"), small: true, fn: () => { setSupporter(!sup); if (!sup) grantSupporter(); toast(sup ? _t("Destekçi paketi kapatıldı (deneme).") : _t("Kurucu destekçi oldun (deneme). Kaftanlar ve atlar çarşıda seni bekliyor.")); R.html = {}; render(); ACTIONS.premium(); } },
      { text: _t("Kapat"), small: true },
    ].filter(Boolean), "", true);
    $("modal").classList.add("premm");
  },
};

// ---------- tıklamalar
document.addEventListener("click", e => {
  const m = e.target.closest("[data-modal]");
  if (m) { const a = getModalActs()[+m.dataset.modal]; if (!a || !a.keep) closeModal(); if (a && a.fn) a.fn(); return; }
  if (e.target.closest("[data-replay]") && R.scene && R.scene.dlg) return bastanOku();
  const t = e.target.closest("[data-tab]");
  // Bir odadayken üst çubuktaki yüzde ve kese sekme açamaz: ne olduğunu ve ne yapılacağını söyler
  if (t && R.scene && t.closest("#top")) { if (R.hold) return; sound("tap", S.p.loc); toast(t.id === "akce" ? _t("Kesende {a} akçe var. Çarşıya gitmek için önce buradan ayrıl.").replace("{a}", $("akce-n").textContent) : _t("Tahta hazırlığın: {a}. Görevlerine bakmak için önce buradan ayrıl.").replace("{a}", $("taht-n").textContent)); return; }
  if (t) { tabSound(t.dataset.tab) || sound("click"); if (R.stableOnly || R.chestOnly) { R.stableOnly = R.chestOnly = false; R.html = {}; } showTab(t.dataset.tab); return; }
  const c = e.target.closest("[data-choice]");
  if (c && R.scene && !R.scene.busy) { const ch = R.scene.choices[+c.dataset.choice]; if (ch && !ch.disabled && ch.fn) { sound("tap", S.p.loc); ch.fn(); } return; }
  const v = e.target.closest("[data-vote]");
  if (v) { castVote(v.dataset.vote); sound("click"); toast(_t("Oyun kaydedildi. Teşekkürler!")); ACTIONS.premium(); return; }
  const a = e.target.closest("[data-act]");
  if (a && !a.disabled && ACTIONS[a.dataset.act]) ACTIONS[a.dataset.act](a.dataset.arg);
});
// Saat: konuşma, sahne, çarşı ya da bir pencere açıkken kendiliğinden durur; bir iş sürerken akar.
hooks.speedMult = speedMult;
olcumBaslat(() => { const rl = $("realm"); if (rl && !rl.hidden) return { yer: _t("Padişahlık") }; if (!$("title").hidden || !S) return { yer: _t("Ana menü") }; return { yer: (LOCATIONS[S.p.loc] || S.p.loc), gun: dayIndex() + 1, bolum: S.w.chapter }; });
hooks.yeniOyun = () => showSlots();
// Şehzadelikten padişahlığa: sorulmaz. Kayıt "cag" ile işaretlenir; o kayda dönülünce kaldığı saltanat açılır.
// Asıl padişahlık şehzade düzenindeki uzun saltanattır (realmui.js); iki cevaplı kısa hâli (tahtta.js) Ayarlar'dan açılır.
const detayli = () => settings.kisa !== true && !/[?&]kisa=1/.test(location.search);
// Hangi hâl açıksa o oynanır; öteki hâlin durumu silinmez, kenarda bekler
function halSec() {
  if (!S || !S.w.counters.cag) return;
  if (detayli() && S.w.taht) { S.w.kisaTaht = S.w.taht; delete S.w.taht; save(); }
  else if (!detayli() && !S.w.taht && S.w.kisaTaht) { S.w.taht = S.w.kisaTaht; delete S.w.kisaTaht; save(); }
}
hooks.anaMenu = () => showTitle();
hooks.atlama = () => {
  if (tahtta()) return;
  const c = S.w.counters; if (!c.cag) c.cag = Date.now(); c.bolum_bitti_3 = 1;
  closeModal(); if (R.scene) closeScene(); save();
  if (!detayli()) { $("title").hidden = true; R.hold = true; tahtaCik(c.taht_yol); return; }   // aynı saray, aynı saat (tahtta.js)
  rafaKaldir(); $("title").hidden = true; R.hold = true;
  openRealm({ mode: "sehzade", name: S.p.given || "Korkud", traits: { ...S.p.traits }, rels: throneRels(), yol: c.taht_yol, uyum: kavgaUyum(), cag: c.cag, kara: (S.w.kara || {}).yol, minya: (S.w.minya || {}).yol, sirlar: cozulenler(), annS: S.w.annS, onClose: showTitle });
};
hooks.devam = () => { last = performance.now(); render(); };
hooks.mesgul = () => !$("modal").hidden || !!R.callout || R.hold || !!R.preview || tutorialOn() || gerilimOn() || golgeOn() || takipOn() || dehlizOn() || gokOn() || sahinOn() || kurtOn() || sandikOn() || aynaOn() || kuyuOn() || zirhOn() || gozcuOn() || kuklaOn() || buzOn() || karaOn() || minyaOn() || isikOn() || hayaletOn() || simyaOn() || duvarOn() || izOn() || izOn();
// Canlı saltanat kaydı tektir; başka şehzadeninki silinmez, kendi adıyla rafa kalkar ve sırası gelince geri gelir.
const REALM_LS = "throne_realm_v1", rafAnahtari = g => REALM_LS + "_c" + (g.cag || 0);
const canli = () => { try { return JSON.parse(localStorage.getItem(REALM_LS)); } catch (e) { return null; } };
function rafaKaldir() {
  const g = canli(); if (!g || g.over || g.cag === S.w.counters.cag) return;
  try { const bos = g.cag ? 0 : [1, 2, 3].find(i => !realmSlotInfo(i)); localStorage.setItem(bos ? "throne_realm_slot_" + bos : rafAnahtari(g), JSON.stringify(g)); } catch (e) { hooks.toast(_t("Eski saltanat saklanamadı: cihazda yer kalmadı.")); }
}
function cagSaltanat() {
  const cag = S.w.counters.cag, g = canli(); if (g && !g.over && g.cag === cag) return true;
  const raf = localStorage.getItem(REALM_LS + "_c" + cag); if (!raf) return false;
  rafaKaldir(); try { localStorage.setItem(REALM_LS, raf); localStorage.removeItem(REALM_LS + "_c" + cag); return true; } catch (e) { return false; }
}
// 1.28 öncesinden kalan kayıt: aynı şehzadenin süren saltanatı varsa ona bağlanır, baştan başlamaz
function eskiSaltanat() {
  const g = canli(), c = S && S.w.counters; if (!c || c.cag || S.w.chapter < 3 || !g || g.over || g.cag || g.mode !== "sehzade" || g.c.osm.ruler[0] !== _t("Sultan ") + (S.p.given || "Korkud")) return;
  g.cag = c.cag = Date.now(); c.bolum_bitti_3 = 1; localStorage.setItem(REALM_LS, JSON.stringify(g)); save();
}
hooks.openScene = id => openScene(id);
hooks.tahtAc = tahtAc;
hooks.closeScene = () => closeScene();
hooks.goPlace = id => { if (R.scene) closeScene(); goTo(id); };
// Haritada bir yer seçip gitmeyi düşünürken de saat bekler: gösterilen yürüme süresi neyse o kadar geçer.
// Şehir çarşısında ve saray çarşısı sekmesinde saat akar (kalabalığın içindesin, gün geçiyor).
// bir yerden çıkınca, harita açıkken sırların haberi sorulur (sim.js cagriSor)
{ let bos = 0; setInterval(() => { bos = S && $("title").hidden && !R.scene && !R.travelling && !document.hidden ? bos + 1 : 0; if (bos === 3 || bos > 3 && bos % 20 === 0) cagriSor(); }, 400); }
hooks.frozen = () => yonAcik() || golgeOn() || takipOn() || dehlizOn() || gokOn() || sahinOn() || kurtOn() || sandikOn() || aynaOn() || kuyuOn() || zirhOn() || gozcuOn() || kuklaOn() || buzOn() || karaOn() || minyaOn() || isikOn() || hayaletOn() || simyaOn() || duvarOn() || !!S && $("title").hidden && !R.spend && (!!R.callout || (!!R.scene && !R.scene.flow) || !$("modal").hidden
  || (R.tab === "saray" && !!R.mapSel && R.mapSel !== S.p.loc && !R.travelling));
// Hız düğmesi: herkese 1× → 2×; Premium'da 3× ve 5× de var.
const speedClick = () => {
  const v = nextSpeed(); sound("click"); toast(_t("Hız: ") + v + "×" + (v === 2 && !isPremium() ? " · " + _t("3× ve 5× Premium'da") : "")); render();
};
$("pause").addEventListener("click", speedClick);
$("bo-wake").addEventListener("click", wakeEarly);

// ---------- tam ekran (destekleyen tarayıcılarda)
{
  const fs = $("fs"); fs.hidden = !tamEkranVar();
  fs.addEventListener("click", async () => {
    if (tamEkranda()) return tamEkranKapat();
    if (await tamEkranAc() === "yok") { fs.hidden = true; toast(_t("Bu görünümde tam ekran açılamadı.")); }
  });
  yonBaslat();
}

// ---------- klavye
document.addEventListener("keydown", e => {
  if (R.hold && !$("title").hidden) return;
  if (e.key === "Escape") {
    if (!$("modal").hidden) closeModal();
    else if (R.scene) R.scene.leave();
    else if (R.tab !== "bugun") showTab("bugun");
  } else if (e.key === " " && isPremium()) { e.preventDefault(); speedClick(); }
  else if (!R.scene && $("modal").hidden && $("title").hidden && /^[1-6]$/.test(e.key)) showTab(TABS[+e.key - 1]);
});

// ---------- kayıt: sayfa gizlenirken
document.addEventListener("visibilitychange", () => {
  if (!S) return;
  // arka plana geçince oyun kendiliğinden durur, dönünce kendiliğinden devam eder
  if (!document.hidden) { if (R.autoPaused) { R.paused = false; R.autoPaused = false; last = performance.now(); render(); } return; }
  save();
  if (R.running && !R.paused && !R.hold && $("title").hidden) { R.paused = true; R.autoPaused = true; render(); }
});
window.addEventListener("pagehide", () => { if (S) save(); });

// ---------- yeniden boyutlanma
const resizeObs = window.ResizeObserver ? new ResizeObserver(() => { if (!S) return; drawArt(); drawHero(); drawWho(); drawMapNow(); }) : null;
if (resizeObs) for (const el of [document.querySelector(".art"), document.querySelector(".hero"), $("who-pic"), document.querySelector(".mapbox")]) resizeObs.observe(el);

// ---------- animasyonlu işte resme dokunmak: Premium'da iş hızlanır; ücretsiz oyunda
// küçük bir öneri çıkar (isteğe bağlı reklamla o işi hızlandır). Öneri kendiliğinden kaybolur.
$("art").addEventListener("click", e => {
  if (bubble.active()) { bubble.next(); sound("page"); return; }
  if (yerDokun(e)) return;
  document.querySelectorAll("#scene .pintro").forEach(x => x.remove());
  const r = hurryAction();
  if (r === "fast") toast(_t("İş hızlandı."));
  else if (r === "offer") hurryOffer();
});
function hurryOffer() {
  const host = $("art").parentElement;
  if (host.querySelector("#hurryov")) return;
  const el = document.createElement("div");
  el.id = "hurryov"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", _t("Hızlandırma"));
  const ads = adsLeftToday() > 0;
  el.innerHTML = _t`<p>Dokununca hızlanma Premium'a özel. İş birkaç saniyede kendiliğinden biter.</p><div class="row">`
    + (ads ? _t`<button type="button" class="b main s" data-h="ad">▶ Kısa reklamla hızlandır</button>` : "")
    + _t`<button type="button" class="b s" data-h="prem">Premium nedir?</button><button type="button" class="b s" data-h="x" aria-label="Kapat">✕</button></div>`;
  host.appendChild(el);
  const kill = () => { clearInterval(iv); el.remove(); };
  const iv = setInterval(() => { if (!R.spend || !R.scene || !R.scene.busy) kill(); }, 300);
  setTimeout(kill, 6000);
  el.addEventListener("click", e => {
    e.stopPropagation();
    const b = e.target.closest("[data-h]"); if (!b) return;
    kill();
    if (b.dataset.h === "ad") rewardedAd("hizlandir").then(ok => { if (ok && adHurry()) toast(_t("İş hızlandı.")); });
    else if (b.dataset.h === "prem") ACTIONS.premium();
  });
}

// Gece haritada bahçeden geçen gölgeye dokunulursa: gecede bir kez, o gece bekleyen bir sırrın yerini fısıldar
function golgeTut() {
  if (izVar()) { sound("nefes"); izGit(); return true; }
  if (S.w.haritaGolge === dayIndex()) return false; S.w.haritaGolge = dayIndex(); const y = Object.entries(yildizlar((id, loc) => placeNow(id) === loc && availableNow(id))).filter(([id]) => id !== S.p.loc)[0], n = S.w.haritaGolgeSay = (S.w.haritaGolgeSay || 0) + 1;
  sound("nefes"); growTrait("gozlem", 0.4); if (y) R.mapSel = y[0]; R.html.saray = null; render();
  const dost = izAdi(); if (dost && y) { toast(_t`${dost} el salladı. Haber getirmiş: ${PLACES[y[0]].name}.`, 5000, "note"); return true; }
  toast(y ? _t`Gölge durdu, sana baktı. Eliyle şurayı gösterdi: ${PLACES[y[0]].name}.` : [_t("Gölge durdu, sana baktı. Sonra ağaçların arasında dağıldı."), _t("Gölge parmağını dudağına götürdü ve kayboldu."), _t("Gölgenin durduğu yerde ıslak bir ayak izi kaldı. Yalnız bir tane.")][n % 3], 5000, "note"); return true;
}
// ---------- harita: dokun → seç; seçili yere ikinci dokunuş → git
$("map").addEventListener("click", e => {
  const r = e.currentTarget.getBoundingClientRect();
  if (golgeMi(e.clientX - r.left, e.clientY - r.top) && golgeTut()) return;
  const id = hitPlace(e.clientX - r.left, e.clientY - r.top);
  if (!id) return;
  if (!pickSound(id)) sound("click");
  if (R.mapSel === id && !R.travelling) { goTo(id); return; }
  R.mapSel = id; R.html.saray = null; render();
});

// ---------- ses: ilk dokunuşta açılır; ortam sesi bulunulan yere göre
// iPhone sesi yalnız dokunuş bitince açmaya izin verir: bu yüzden basış da bırakış da dinlenir
for (const e of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) document.addEventListener(e, () => initAudio(), { capture: true, passive: true });
// tam ekran sahnenin kimliği → arka planı ve (varsa) sahnenin kendi saati
const USTTE = [["dz", "dehliz"], ["tk", "sehir_sokak", 1320], ["kg", "karagoz"], ["gr", ""], ["gl", "golge", 1380], ["gk", "avlu", 1320], ["hz", "huzur"],
  ["yb", "sarnic", 1380], ["tt", "meydan", 720], ["ob", "kir", 960], ["sv", "koru", 600], ["mh", "mahya", 1290], ["kt", "kusatma", 720], ["my", "ordugah", 600], ["cs", "ordugah", 1380], ["kn", "gokte", 700], ["kc", "damlar", 1380], ["zh", "golge", 1290],
  ["ky", "sarnic", 1380], ["zr", "oda", 1380], ["dg", "kule", 1380], ["kk", "karagoz", 1380], ["bz", "oda", 1380], ["sd", "oda", 1380], ["ay", "hamam"], ["sn", "oda", 1320], ["ku", "bogaz", 1380], ["sh", "kir"], ["dm", "gemi", 720], ["lg", "lagim", 720], ["nr", "sehir_carsi", 1200], ["yg", "yangin", 1380], ["sl", "huzur"], ["iy", "avlu", 1380]];
function updateAmbient() {
  // ana menü ve saltanat ekranlarının da kendi arka planı var; yolda ve uykuda susar
  if (!($("title") || {}).hidden) return ambience("baslik", 1080, 5, "acik");
  // tam ekran sahnelerin kendi arka planı: dehliz, gece sokağı, Karagöz seyircisi; taht kavgası filmi kendi sesini çalar
  const ust = USTTE.find(([id]) => $(id)), taht = (rl => rl && !rl.hidden)($("realm"));
  if (ust && (taht || !S)) return ambience(ust[1], ust[2] || 720, 5, "acik", 1);
  if (taht && TAHT.durum) return ambience(...tahtYeri(TAHT.durum, haritaAcik()));   // padişahlıkta her sayfanın kendi sesi var (tahtses.js)
  if (!S) return ambience("");
  let di = 0; try { di = dayIndex(); } catch (e) { return; }
  if (ust) return ambience(ust[1], ust[2] || mod(), dateFor(di).mo, weatherOf(di).id, 1);
  const uyan = S.p.state === "uyanik" && !R.travelling, sahne = !!R.scene, yer = !uyan ? "" : sahne ? (R.scene.amb || S.p.loc) : R.tab === "saray" ? "harita" : S.p.loc;
  ambience(yer, mod(), dateFor(di).mo, weatherOf(di).id, sahne ? 1 : .6);
}

// ---------- başlık ekranı
let titleBg = 0;
function drawTitle() {
  if ($("title").hidden) return;
  paint($("title-bg"), (ctx, w, h) => drawOpening(ctx, w, h) || drawCourtyard(ctx, w, h, 1110, { open: true }));
}
function showTitle() {
  halSec();
  closeModal();
  R.hold = true;
  $("t-cont").hidden = !S;
  if (S) $("t-when").textContent = S.p.name + " · " + _t`${dayIndex() + 1}. gün` + " · " + fmtTime(mod()) + " · " + sayi(S.w.akce) + _t(" akçe");
  const ay = g => (g.c.osm.ruler[0] || "") + " · " + [_t("Ocak"),_t("Şubat"),_t("Mart"),_t("Nisan"),_t("Mayıs"),_t("Haziran"),_t("Temmuz"),_t("Ağustos"),_t("Eylül"),_t("Ekim"),_t("Kasım"),_t("Aralık")][g.m] + " " + g.y, sg = canli();
  if (tahtta()) $("t-when").textContent = tahtOzet(S);
  else if (S && S.w.counters.cag) $("t-when").textContent = sg && sg.cag === S.w.counters.cag ? ay(sg) : _t("Sultan ") + (S.p.given || "Korkud");   // bu şehzade artık padişah
  $("t-new").classList.toggle("main", !S);
  $("t-new").innerHTML = kayitYok() ? `${_t("Yeni oyun")}<small>${_t("Bir şehzade olarak başla")}</small>` : `${_t("Yeni oyun · Kayıtlar")}<small>${_t("Üç kayıt yeri · yeni oyun başlat ya da kayıtlı oyunu aç")}</small>`;
  if (isEN) Object.assign($("t-dil"), { textContent: "Türkçe", lang: "tr" }).dataset.set = "lang:tr";   // dil iki ekran sonra soruluyordu; başlıktan tek dokunuşla değişir
  // Padişahlık kaydı (şehzade yolu): kaldığın saltanata dön. Ayrı Cihan modu yok.
  $("t-rcont").hidden = true;
  if (hasRealmSave()) { try { const g = JSON.parse(localStorage.getItem("throne_realm_v1")); if (g && g.mode === "sehzade" && !g.over && !(S && S.w.counters.cag && g.cag === S.w.counters.cag)) { $("t-rcont").hidden = false; $("t-rwhen").textContent = ay(g); } } catch (e) {} }
  const tv = document.querySelector(".tver"); if (tv) tv.textContent = _t("Sürüm ") + VERSION + " · Şeref Ali Kalaycı · Kerem Kaya";
  $("title").hidden = false;
  renderCloud();
  drawTitle();
}
// ---------- bulut kaydı: Claude hesabı ya da Google ile giriş (bulut.js)
const escH = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const GSVG = '<svg class="tc-gl" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
function renderCloud() {
  const el = $("t-cloud"); if (!el) return;
  const c = cloudState(); let h = "";
  if (c.kind === "claude") h = `<span class="tc-ok">${escH(_t("İlerlemen Claude hesabına kaydediliyor"))}</span> <button type="button" class="lnk" data-cloud="now">${escH(_t("Şimdi kaydet"))}</button>`;
  else if (c.kind === "google") h = `<span class="tc-ok">${escH(_t`Google ile giriş yapıldı: ${c.user}`)}</span> <button type="button" class="lnk" data-cloud="now">${escH(_t("Şimdi kaydet"))}</button> <button type="button" class="lnk" data-cloud="out">${escH(_t("Çıkış"))}</button>`;
  else if (googleReady()) h = `<button type="button" class="b s tc-g" data-cloud="google">${GSVG}<span>${escH(_t("Google ile giriş yap"))}</span></button><small>${escH(_t("İlerlemen hesabına kaydedilsin, başka cihazda devam et."))}</small>`;
  if (c.kind) h += `<small>${escH(c.busy ? _t("Kaydediliyor…") : c.last ? _t("Son kayıt: ") + new Date(c.last).toLocaleTimeString(DATE_LOC, { hour: "2-digit", minute: "2-digit" }) : "")}</small>`;
  if (c.err) h += `<small class="tc-err">${escH(_t("Bulut kaydı olmadı: ") + c.err)}</small>`;
  el.innerHTML = h;
}
onCloud(() => { if (!$("title").hidden) renderCloud(); });
$("t-cloud").addEventListener("click", e => {
  const b = e.target.closest("[data-cloud]"); if (!b) return; sound("click");
  const k = b.dataset.cloud;
  if (k === "now") cloudSaveNow();
  else if (k === "out") googleSignOut();
  else if (k === "google") {
    if (!googleReady()) { modal(_t("Google ile giriş"), _t("Google ile giriş bu sürümde henüz açılmadı: oyunun Google projesi kurulunca çalışacak. O zamana kadar ilerlemen bu cihazda kaydediliyor. claude.ai'daki oyun sayfasında ise ilerlemen Claude hesabına kendiliğinden kaydedilir."), [{ text: _t("Tamam"), main: true }]); return; }
    googleSignIn().then(r => { if (r && r.err) toast(_t("Giriş olmadı: ") + r.err); });
  }
});
const cloudAsk = text => new Promise(res => modal(_t("Kaydını eşitle"), text, [
  { text: _t("Hesabındakini yükle"), main: true, fn: () => res(true) },
  { text: _t("Bu cihazdakini kullan"), fn: () => res(false) },
  { text: _t("Sonra karar ver"), fn: () => res(null) },
]));
function hideTitle() {
  eskiSaltanat(); halSec();
  hooks.tahtAdla();   // yer adları oynanan döneme göre
  if (tahtta()) { $("title").hidden = true; last = performance.now(); tahtAc(); return; }
  if (S && S.w.counters.cag && !detayli() && cagSaltanat()) { cevir(canli()); $("title").hidden = true; last = performance.now(); tahtAc(); return; }   // eski saltanat kaydı silinmez, durumu buraya taşınır
  if (S && S.w.counters.cag) { if (cagSaltanat()) { $("title").hidden = true; R.hold = true; openRealm({ mode: "continue", onClose: showTitle }); } else hooks.atlama(); return; }
  $("title").hidden = true; R.hold = false; last = performance.now();
  grantSupporter();
  if (S && !DEV && S.speed > 1) S.speed = 1;
  render();
  if (S) donus(S.savedAt);
  // günün ihsanı: açık bir pencere yoksa biraz sonra göster
  // Günlük ihsan kendiliğinden yalnız odandayken ve boştayken açılır; ilk gün (rehber ve tur varken) hiç açılmaz.
  // Açılmazsa Bugün sekmesindeki ihsan satırı bekler: ders ya da sahne ortasında pencere çıkmaz.
  if (ihsanDue() && dayIndex() > 0) { let tries = 0; const t = () => { if (!S || !$("title").hidden) return;
    if ($("modal").hidden && !R.hold && !R.preview && !(R.scene && R.scene.busy) && S.p.loc === "oda" && !R.travelling) showIhsan("sehzade"); else if (tries++ < 20) setTimeout(t, 2500); }; setTimeout(t, 1500); }
  // yeni oyunda ekran rehberi: giriş pencereleri kapanınca bir kez açılır
  if (S && !S.w.ogretici && dayIndex() === 0) { let n = 0; const go = () => { if (!S || !$("title").hidden || S.w.ogretici) return;
    if ($("modal").hidden && !R.hold && !R.preview && !(R.scene && R.scene.busy) && !tutorialOn()) { S.w.ogretici = 1; startTutorial(); } else if (n++ < 120) setTimeout(go, 1000); }; setTimeout(go, 750); }
}
$("t-cont").addEventListener("click", () => { sound("click"); hideTitle(); });
// Dili oyuncu kendisi seçtiyse (başlıktaki düğme, Ayarlar) yeni oyunda bir daha sorulmaz
const flowNew = skipLang => { R.hold = true; newGameFlow(given => { startNew(given); hideTitle(); }, () => showTitle(), skipLang === "dil" ? "dil" : !!settings.lang); };
// ---------- kayıt yerleri: üç ayrı oyun
function slotHtml(i) {
  const d = slotData(i);
  if (!d || !d.w || !d.p) return _t`<div class="slot empty"><button type="button" class="slot-open" data-slot-open="${i}"><b>${i}. kayıt</b><span>Boş · yeni bir şehzade hikâyesi başlat</span></button></div>`;
  const padisah = !!d.w.taht, day = Math.floor(d.t / 1440), m = ((d.t % 1440) + 1440) % 1440;
  const ch = CHAPTERS[d.w.chapter] || CHAPTERS[1];
  const pl = (PLACES[d.p.loc] || PLACES.oda).name;
  const when = d.savedAt ? new Date(d.savedAt).toLocaleDateString(DATE_LOC, { day: "numeric", month: "long" }) + " " + new Date(d.savedAt).toLocaleTimeString(DATE_LOC, { hour: "2-digit", minute: "2-digit" }) : "";
  return _t`<div class="slot${i === curSlot() && S ? " cur" : ""}"><button type="button" class="slot-open" data-slot-open="${i}"><canvas class="slot-yuz" data-yuz="${i}" aria-hidden="true"></canvas><div class="slot-yazi"><i>${i}. kayıt</i><b>${padisah ? _t("Sultan ") + (d.p.given || "Korkud") : princeName(d.p.given || "Korkud")}</b>`
    + _t`<span>${padisah ? fmtDate(day) : _t`${day + 1}. gün · ${fmtDate(day)} · ${fmtTime(m)}`}</span><span>${pl} · ${sayi(d.w.akce)} akçe</span>${when ? _t`<em>Son oynama: ${when}</em>` : ""}</div></button>`
    + `<button type="button" class="slot-del" data-slot-del="${i}" aria-label="${_t("Kaydı sil")} (${i})" title="${_t("Kaydı sil")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`;
}
const kayitYok = () => !SLOTS.some(i => slotData(i));   // ilk oyun: seçecek kayıt yok, yer sorulmadan başlar
function showSlots() {
  modal(_t("Kayıtlar"), _t`<p class="small">Üç ayrı oyun tutabilirsin. Birine dokun: kaldığın yerden devam et ya da boş yerde yeni oyun başlat.</p><div class="slots">${SLOTS.map(slotHtml).join("")}</div>`, [{ text: _t("Kapat"), small: true }], "", true);
  // her kaydın yanında o şehzadenin yüzü: yaşı, kaftanı ve tahttaysa padişah hâliyle
  document.querySelectorAll("canvas[data-yuz]").forEach(cv => { const p = slotData(+cv.dataset.yuz), it = p.p.outfit !== "kaftan_yesil" && ITEM[p.p.outfit]; kayitYuzu(cv, p.p.given || "Korkud", p.p.age || 16, !!p.w.taht, it ? kumas(it.look) : null); });
}
function openSlot(i) {
  sound("click");
  if (S) save();
  if (!slotData(i)) { setSlot(i); closeModal(); flowNew(); return; }
  if (R.scene) closeScene();
  setSlot(i);
  const bozuk = () => { setS(null); modal(_t("Kayıt açılamadı"), _t("Bu kayıt bozulmuş görünüyor.")); };
  if (!load(i)) return bozuk();
  try { render(); } catch (e) { console.error(e); return bozuk(); }
  closeModal(); hideTitle();
}
function askDelete(i) {
  modal(_t("Kaydı sil?"), _t`<p>${i}. kayıt silinecek.</p><p class="danger">Emin misiniz? Bu kayda bir daha ulaşamayacaksınız.</p>`, [
    { text: _t("Evet, kalıcı olarak sil"), danger: true, fn: () => { if (i === curSlot() && R.scene) closeScene(); deleteSlot(i); showTitle(); showSlots(); } },
    { text: _t("Vazgeç"), small: true, fn: showSlots },
  ], "", true);
}
document.addEventListener("click", e => {
  const o = e.target.closest("[data-slot-open]"); if (o) { openSlot(+o.dataset.slotOpen); return; }
  const d = e.target.closest("[data-slot-del]"); if (d) { sound("click"); askDelete(+d.dataset.slotDel); }
});
$("t-new").addEventListener("click", () => { sound("click"); if (kayitYok()) { setSlot(1); flowNew(); } else showSlots(); });
document.addEventListener("change", e => { if (e.target.id === "st-mlang") { settings.mlang = e.target.value; saveSettings(); } });
document.addEventListener("click", e => {
  const b = e.target.closest("[data-set]"); if (!b) return;
  const [k, v] = b.dataset.set.split(":"); sound("click");
  if (k === "sound") { setSound(!settings.sound); return ACTIONS.settings(); }
  if (k === "ortam" || k === "muzik") { settings[k] = settings[k] === false; saveSettings(); kanalKapali(k, settings[k] === false); return ACTIONS.settings(); }
  if (k === "titresim") { settings.titresim = settings.titresim === false; saveSettings(); titre([120, 60, 120]); return ACTIONS.settings(); }
  if (k === "kisa") { settings.kisa = settings.kisa !== true; saveSettings(); return ACTIONS.settings(); }
  if (k === "text") { settings.bigText = v === "b"; saveSettings(); document.documentElement.classList.toggle("big", settings.bigText); return ACTIONS.settings(); }
  if (k === "lang") { if ((v === "en") === isEN) return; if (S) save(); settings.lang = v; saveSettings(); location.reload(); return; }
  if (k === "guide") { settings.guide = settings.guide === false; saveSettings(); R.html = {}; render(); return ACTIONS.settings(); }
  if (k === "kelime") return kelimeListe();
  if (k === "premium") return ACTIONS.premium();
  if (k === "nisan") return showNisan();
  if (k === "ihsan") return showIhsan("sehzade", true);
  if (k === "save") { closeModal(); return ACTIONS.save(); }
  if (k === "preview") { closeModal(); return showPreview(); }
  if (k === "ogretici") { closeModal(); return startTutorial(); }
  if (k === "title") return showTitle();
  if (k === "speed") { S.speed = S.speed === 1 ? 5 : S.speed === 5 ? 20 : 1; render(); return ACTIONS.settings(); }
  if (k === "olcum") return ACTIONS.olcum();
  if (k === "new") return ACTIONS.newgame();
});
hooks.dark = (o, done) => { R.hold = true; darkAnnounce(o, () => { R.hold = false; last = performance.now(); done && done(); }); };
$("t-rcont").addEventListener("click", () => { sound("click"); $("title").hidden = true; R.hold = true; openRealm({ mode: "continue", onClose: showTitle }); });
setTimeout(() => tahtYukle().catch(() => { /* tahta çıkarken yeniden denenir */ }), 0);
window.addEventListener("resize", drawTitle);
// bildirimler üst çubuğun (Zihin/Beden/Sağlık) hemen altında başlar; çubuk iki satıra inse de üstüne binmez
const hdrH = () => { const t = document.getElementById("top"); if (t) document.documentElement.style.setProperty("--hdr", Math.round(t.getBoundingClientRect().bottom) + "px"); };
window.addEventListener("resize", hdrH); hdrH();
if (window.ResizeObserver && document.getElementById("top")) new ResizeObserver(hdrH).observe(document.getElementById("top"));

// ---------- uyku sahnesi: uzanma → kararma → sayaç → rüya (ya da rüyasız gece)
let sleepT0 = 0, sleepT = 0;
function sleepFrame(now) {
  const ov = $("busyov");
  if (!S || S.p.state !== "uyuyor") { if (sleepT0) { sleepT0 = 0; if (hooks.uykuBitti) hooks.uykuBitti(); ov.classList.remove("sleep", "p-yatis", "p-karanlik", "p-ruya"); } return; }
  if (!sleepT0) { sleepT0 = now; ov.classList.add("sleep"); }
  if (now - sleepT < 33) return; sleepT = now;
  const e = (now - sleepT0) / 1000;
  const ph = e < RUYA_T - 1 ? "p-yatis" : e < RUYA_T ? "p-karanlik" : "p-ruya";
  if (!ov.classList.contains(ph)) { ov.classList.remove("p-yatis", "p-karanlik", "p-ruya"); ov.classList.add(ph); }
  const note = $("bo-note"), cap = dreamCaption(R.dream);
  if (note.dataset.dream !== cap) note.dataset.dream = cap;
  const rd = ruyaAdim(e > RUYA_T ? R.dream : null, e - RUYA_T);
  paint($("bo-art"), (ctx, w, h) => { drawSleep(ctx, w, h, mod(), e, playerLook(), R.dream, { horse: horseDraw(), ...rd }); ruyaCiz(ctx, w, h); });
}

// ---------- başlat
let last = performance.now();
let mapT = 0, ambT = 0, artT = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.5);
  last = now; kareOlc(now);
  step(dt);
  yerSakla();
  if (R.scene && R.scene.anim && now - artT > 33) { artT = now; drawArt(); }
  else if (R.scene && !R.hold && !R.scene.anim && (R.scene.life || R.scene.speaker) && now - artT > (yerOyna() ? 15 : 50)) { artT = now; drawArt(); }   // arka planda akan hayat
  sleepFrame(now);
  if (R.tab === "saray" && !R.scene && now - mapT > 66) { mapT = now; drawMapNow(); }
  if (now - ambT > 1000) { ambT = now; updateAmbient(); }
  requestAnimationFrame(frame);
}

applyStatic();
preloadPaintings();
onPaintings(() => { drawTitle(); if (!S) return; R.html.aile = null; render(); drawWho(); if (R.scene) { drawArt(); if (R.scene.refreshPortraits) R.scene.refreshPortraits(); } });
// bozuk bir kayıt oyunun açılmasını engellemesin: o kayıt yüklenmez (yerinde durur), başlık yine gelir
if (load()) try { render(); } catch (e) { console.error(e); setS(null); }
R.running = true;
showTitle();
requestAnimationFrame(frame);
{ const y = $("yukle"), kalk = () => { if (!y || y.classList.contains("yu-git")) return; y.classList.add("yu-git"); setTimeout(() => y.remove(), 500); }; onPaintings(kalk); setTimeout(kalk, 900); }   // yükleme ekranı (yukle.js) açılış tablosu gelince kalkar
kelimeKur();
if (document.fonts) setTimeout(() => document.fonts.load('16px "Empeira Simge"', "\u{1F512}").catch(() => {}), 1200);   // simge yazı tipi (tools/simge) ilk simgeden önce insin
initCloud(cloudAsk);
// Yeni oyunda dil değişince sayfa yenilendi: akış devlet seçiminden sürsün.
try { if (sessionStorage.getItem("throne_ng")) { sessionStorage.removeItem("throne_ng"); flowNew("dil"); } } catch (e) {}

// Uygulama olarak kurulduğunda çevrimdışı çalışsın (sanal çerçevede sessizce atlanır).
if ("serviceWorker" in navigator && location.protocol === "https:") {
  try { if (window.top === window) navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) {}
}

// Deneme kancaları (oyuncu görmez)
window.THRONE = {
  taht: TAHT_TEST,
  ogretici: () => startTutorial(),
  state: () => S, rt: R, step, act: (n, a) => ACTIONS[n](a), openScene,
  closeScene: () => { if (R.scene) closeScene(); },
  choose: i => { const ch = R.scene && R.scene.choices[i]; if (ch && !ch.disabled && !R.scene.busy) return ch.fn(); },
  choices: () => R.scene ? R.scene.choices.map(c => c.text + (c.disabled ? _t(" [kapalı]") : "")) : [],
  narr: () => R.scene ? R.scene.text : "",
  modalPick: i => { const a = getModalActs()[i]; closeModal(); if (a && a.fn) return a.fn(); },
  save, load, mod, render, goTo, hideTitle, showTitle, get realm() { return TAHT.test; },
};
