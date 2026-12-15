// Giriş noktası: olayları bağlar, döngüyü başlatır.
import { S, R, hooks, save, load, mod, dayIndex } from "./state.js";
import { step, rest, sleep, sleepBlock, sleepOptions, wakeEarly, newGame } from "./sim.js";
import { render, showTab, modal, closeModal, toast, getModalActs, drawHero, drawWho, drawMapNow, letterHtml } from "./ui.js";
import { openScene, closeScene, drawArt, goTo, hurryAction } from "./scenes.js";
import "./places.js";
import "./story.js";
import "./letters.js";
import { hitPlace } from "./map.js";
import { drawCourtyard } from "./art2.js";
import { preloadPaintings, onPaintings, drawOpening } from "./paint.js";
import { paint } from "./art.js";
import { drawSleep } from "./anim.js";
import { playerLook } from "./shop.js";
import { settings, saveSettings, setSound, initAudio, sound, ambient } from "./audio.js";
import { VERSION } from "./config.js";
import "./shop.js";
import { buy, useItem, wear, ITEM, sell, sellPrice } from "./shop.js";
import { HORSES, switchHorse, equip } from "./horse.js";
import { newGameFlow, darkAnnounce } from "./intro.js";
import { $, clamp, fmtDate, fmtTime, fmtDur } from "./util.js";
import { openRealm, initRealmUI, hasRealmSave, REALM_TEST } from "./realmui.js";
import { formatNarr, speak, stopSpeaking, speaking, canSpeak } from "./text.js";

const TABS = ["bugun", "saray", "carsi", "aile", "gunluk", "ozellik"];
hooks.render = render;
// Mektup: parşömen açılır, mühür kırılır
function openLetter(i) {
  const l = S.w.letters.inbox[i]; if (!l) return;
  sound("page");
  modal(l.from === "murad" ? "Ağabeyin Murad'dan mektup" : "Ablan İsmihan'dan mektup", letterHtml(l), [{ text: "Mektubu katla", main: true }], "", true);
  $("modal").classList.add("letterm");
  l.read = true; R.html.gunluk = null; render();
}
hooks.letter = i => { if (!R.scene && !R.hold && $("modal").hidden) openLetter(i); };
hooks.toast = t => { toast(t); };
hooks.sound = sound;
hooks.sceneMinute = () => { if (R.scene) R.scene.minute(); };
// Hikâyenin büyük anları: tam ekran bir anlatı kutusu.
const storyQueue = [];
hooks.story = (title, text) => {
  storyQueue.push([title, text]);
  if (storyQueue.length === 1) showStory();
};
function showStory() {
  const it = storyQueue[0]; if (!it) return;
  sound("story");
  modal(it[0], formatNarr(it[1]), [
    { text: "Devam", main: true, fn: () => { stopSpeaking(); storyQueue.shift(); if (storyQueue.length) setTimeout(showStory, 200); } },
    ...(canSpeak() ? [{ text: "Sesli dinle", small: true, keep: true, fn: () => speak(it[1]) }] : []),
  ], "", true);
  $("modal").classList.add("story");
  if (settings.voice) speak(it[1]);
}
document.documentElement.classList.toggle("big", !!settings.bigText);

function startNew() {
  if (R.scene) closeScene();
  newGame();
  showTab("bugun");
  toast("Yeni bir gün başlıyor. Haritadan saraya çıkabilirsin; saat akıyor, istersen duraklat.");
}

const ACTIONS = {
  rest: m => rest(+m),
  bed() {
    const r = sleepBlock();
    if (r) { modal("Henüz yatma vakti değil", r); return; }
    const acts = sleepOptions().map((o, i) => ({ text: o.text, main: i === 0, fn: () => sleep(o.minutes) }));
    acts.push({ text: "Vazgeç", small: true });
    modal("Ne kadar uyuyacaksın?", "Uyurken saat hızla akar. Uzun uyku yorgunluğunu ve uykusuzluğun etkisini giderir. İstersen erken kalkabilirsin.", acts);
  },
  body() {
    const p = S.p;
    modal("Bedenin",
      "Zihinsel yorgunluk: " + Math.round(p.mental) + " / 100\nBedensel yorgunluk: " + Math.round(p.physical) + " / 100\nSağlık: " + Math.round(p.health) + " / 100"
      + "\nSon uykudan beri: " + fmtDur(p.awake) + "\nBugün kullanılan gündüz dinlenmesi: " + p.restUsed + " dakika"
      + "\n\nYorgunluk arttıkça faaliyetlerden aldığın verim düşer. Uzun süre uyumamak sağlığını yavaşça etkiler.");
  },
  reign() {
    modal("Yıllar geçsin mi?", "Kütahya'daki günlerin geride kalır. Sekiz yıl geçer; 1574 kışında baban vefat eder ve tarih bu kez başka türlü akar: tahta sen çıkarsın.\n\nŞehzade kaydın silinmez; istediğin zaman ana menüden Kütahya'ya dönebilirsin.", [
      { text: "Tahta çık", main: true, fn: () => { save(); $("title").hidden = true; R.hold = true; openRealm({ mode: "sehzade", name: S.p.name, traits: { ...S.p.traits }, rels: Object.fromEntries(["sokollu", "ferhad", "murad", "anne", "baba"].map(id => { const r = S.w.rels[id] || {}; return [id, Math.round(((r.sevgi || 0) + (r.guven || 0)) / 2)]; }).concat([["itibar", Math.round(S.w.itibar ?? 10)]])), onClose: showTitle }); } },
      { text: "Vazgeç", small: true },
    ]);
  },
  scene: id => openScene(id),
  go: id => goTo(id),
  tab: id => { sound("click"); showTab(id); },
  cat: id => { R.shopCat = id; R.html.carsi = null; render(); },
  buy(id) {
    const it = ITEM[id];
    modal(it.name, it.info + "\n\nFiyatı " + it.price + " akçe. Satın alınsın mı?", [
      { text: "Satın al", main: true, fn: () => { if (buy(id)) { toast(it.name + " heybene kondu."); R.html = {}; render(); } } },
      { text: "Vazgeç", small: true },
    ]);
  },
  ride(id) { switchHorse(id); sound("click"); toast(HORSES[id].name + " artık bindiğin at."); R.html = {}; render(); },
  equip(id) { equip(id); sound("click"); R.html = {}; render(); },
  sell(id) {
    const it = ITEM[id];
    modal(it.name + " satılsın mı?", "Hacı Ömer bunu " + sellPrice(it) + " akçeye geri alır (yarı fiyatı).", [
      { text: "Sat · " + sellPrice(it) + " akçe", main: true, fn: () => { if (sell(id)) { toast(it.name + " satıldı: +" + sellPrice(it) + " akçe"); R.html = {}; drawWho(); render(); } } },
      { text: "Vazgeç", small: true },
    ]);
  },
  use(id) { const t = useItem(id); if (t) { toast(t); R.html = {}; render(); } },
  wear(id) { wear(id); R.html = {}; drawWho(); render(); },
  sel: id => { R.mapSel = id; R.html.saray = null; render(); },
  jmode: v => { R.jAll = v === "1"; R.html.gunluk = null; render(); },
  letter: i => openLetter(+i),
  settings() {
    const acts = [
      { text: "Ses: " + (settings.sound ? "Açık" : "Kapalı"), fn: () => { setSound(!settings.sound); ACTIONS.settings(); } },
      { text: "Yazı: " + (settings.bigText ? "Büyük" : "Normal"), fn: () => { settings.bigText = !settings.bigText; saveSettings(); document.documentElement.classList.toggle("big", settings.bigText); ACTIONS.settings(); } },
    ];
    if (canSpeak()) acts.push({ text: "Sesli anlatım: " + (settings.voice ? "Otomatik" : "Kapalı"), fn: () => { settings.voice = !settings.voice; saveSettings(); if (!settings.voice) stopSpeaking(); ACTIONS.settings(); } });
    if (S) {
      acts.push({ text: "Saat hızı: ×" + S.speed, fn: () => { S.speed = S.speed === 1 ? 5 : S.speed === 5 ? 20 : 1; render(); ACTIONS.settings(); } });
      acts.push({ text: "Şimdi kaydet", fn: () => ACTIONS.save() });
      acts.push({ text: "Ana ekran", fn: showTitle });
      acts.push({ text: "Yeni oyun", fn: () => ACTIONS.newgame() });
    }
    acts.push({ text: "Kapat", small: true, main: true });
    modal("Ayarlar", "Oyun kendini bu cihaza kaydeder. Saat hızı deneme içindir (normal: ×1).", acts);
  },
  about() {
    modal("THRONE " + VERSION, "1566 güzünde, Kütahya'daki şehzade sarayında geçen bir hayat ve hanedan simülasyonu. Şehzade Selim ile Nurbanu'nun kurgusal küçük oğlusun.\n\nTarihî kişiler ve olaylar gerçeğe dayanır; ayrıntılar ve konuşmalar kurgudur. Tarihler o dönemin takvimiyle (Jülyen) verilir.\n\nCihan Hâkimiyeti kipinde 1566 dünyasındaki on beş devletten birini seçip orduları, donanmaları ve diplomasiyle tarihi yeniden yazabilirsin; tarihî olaylar kendi tarihlerinde gelir. Şehzade hikâyesini bitirince de tahta çıkıp aynı dünyaya geçebilirsin.\n\nOyun bu cihaza kendini kaydeder. Mekân tabloları ve portreler yağlı boya üslubundadır; harita, mini oyunlar ve sesler kodla üretilir.");
  },
  save() { toast(save() ? "Oyun kaydedildi." : "Kayıt yapılamadı."); },
  speed: s => { S.speed = clamp(+s, 0.25, 60); render(); },
  newgame() {
    modal("Yeni oyun başlatılsın mı?", "Şu anki kaydın silinir ve 16 Eylül 1566 sabahına dönersin.", [
      { text: "Evet, yeni oyun", fn: () => { $("title").hidden = false; flowNew(); } },
      { text: "Vazgeç", small: true },
    ]);
  },
  info: id => { R.openTraits.has(id) ? R.openTraits.delete(id) : R.openTraits.add(id); R.html = {}; render(); },
};

// ---------- tıklamalar
document.addEventListener("click", e => {
  const m = e.target.closest("[data-modal]");
  if (m) { const a = getModalActs()[+m.dataset.modal]; if (!a || !a.keep) closeModal(); if (a && a.fn) a.fn(); return; }
  if (e.target.closest("#sc-say")) { if (speaking()) stopSpeaking(); else if (R.scene) speak(R.scene.text); return; }
  const t = e.target.closest("[data-tab]");
  if (t) { sound("click"); showTab(t.dataset.tab); return; }
  const c = e.target.closest("[data-choice]");
  if (c && R.scene && !R.scene.busy) { const ch = R.scene.choices[+c.dataset.choice]; if (ch && !ch.disabled && ch.fn) ch.fn(); return; }
  const a = e.target.closest("[data-act]");
  if (a && !a.disabled && ACTIONS[a.dataset.act]) ACTIONS[a.dataset.act](a.dataset.arg);
});
const togglePause = () => { R.paused = !R.paused; render(); };
$("pause").addEventListener("click", togglePause);
$("bo-wake").addEventListener("click", wakeEarly);

// ---------- tam ekran (destekleyen tarayıcılarda)
{
  const fs = $("fs"), root = document.documentElement;
  if (root.requestFullscreen && document.fullscreenEnabled) fs.hidden = false;
  fs.addEventListener("click", () => {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else root.requestFullscreen()
        .then(() => { try { screen.orientation.lock("landscape").catch(() => {}); } catch (e) {} })
        .catch(() => { fs.hidden = true; toast("Bu görünümde tam ekran açılamadı."); });
    } catch (e) { fs.hidden = true; }
  });
}

// ---------- klavye
document.addEventListener("keydown", e => {
  if (R.hold && !$("title").hidden) return;
  if (e.key === "Escape") {
    if (!$("modal").hidden) closeModal();
    else if (R.scene) R.scene.leave();
    else if (R.tab !== "bugun") showTab("bugun");
  } else if (e.key === " ") { e.preventDefault(); togglePause(); }
  else if (!R.scene && $("modal").hidden && $("title").hidden && /^[1-6]$/.test(e.key)) showTab(TABS[+e.key - 1]);
});

// ---------- kayıt: sayfa gizlenirken
document.addEventListener("visibilitychange", () => { if (document.hidden && S) save(); });
window.addEventListener("pagehide", () => { if (S) save(); });

// ---------- yeniden boyutlanma
const resizeObs = window.ResizeObserver ? new ResizeObserver(() => { if (!S) return; drawArt(); drawHero(); drawWho(); drawMapNow(); }) : null;
if (resizeObs) for (const el of [document.querySelector(".art"), document.querySelector(".hero"), $("who-pic"), document.querySelector(".mapbox")]) resizeObs.observe(el);

// ---------- animasyonlu işte resme dokunmak işi hızlandırır
$("art").addEventListener("click", () => { if (hurryAction()) toast("İş hızlandı."); });

// ---------- harita: dokun → seç; seçili yere ikinci dokunuş → git
$("map").addEventListener("click", e => {
  const r = e.currentTarget.getBoundingClientRect();
  const id = hitPlace(e.clientX - r.left, e.clientY - r.top);
  if (!id) return;
  sound("click");
  if (R.mapSel === id && !R.travelling) { goTo(id); return; }
  R.mapSel = id; R.html.saray = null; render();
});

// ---------- ses: ilk dokunuşta açılır; ortam sesi bulunulan yere göre
document.addEventListener("pointerdown", () => initAudio(), { once: false, passive: true });
function updateAmbient() {
  if (!S) return;
  const loc = R.scene ? S.p.loc : null, m = mod(), day = m >= 330 && m < 1170;
  ambient(loc === "bahce" || loc === "hamam" ? "water" : "none", loc === "bahce" && day);
}

// ---------- başlık ekranı
let titleBg = 0;
function drawTitle() {
  if ($("title").hidden) return;
  paint($("title-bg"), (ctx, w, h) => drawOpening(ctx, w, h) || drawCourtyard(ctx, w, h, 1110, { open: true }));
}
function showTitle() {
  closeModal();
  R.hold = true;
  $("t-cont").hidden = !S;
  if (S) $("t-when").textContent = fmtDate(dayIndex()) + " · " + fmtTime(mod());
  $("t-new").classList.toggle("main", !S && !hasRealmSave());
  $("t-rcont").hidden = !hasRealmSave();
  if (hasRealmSave()) { try { const g = JSON.parse(localStorage.getItem("throne_realm_v1")); $("t-rwhen").textContent = (g.c && g.player ? ({ osm: "Osmanlı", saf: "Safevî", hab: "Habsburg", isp: "İspanya", ven: "Venedik", fra: "Fransa", leh: "Lehistan", mos: "Moskova", por: "Portekiz", ing: "İngiltere", kir: "Kırım", fas: "Fas", pap: "Papalık", isv: "İsveç", dan: "Danimarka" }[g.player] || "") : "") + " · " + ["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"][g.m] + " " + g.y; } catch (e) {} }
  $("title").hidden = false;
  drawTitle();
}
function hideTitle() { $("title").hidden = true; R.hold = false; last = performance.now(); render(); }
$("t-cont").addEventListener("click", () => { sound("click"); hideTitle(); });
const flowNew = () => { R.hold = true; newGameFlow(() => { startNew(); hideTitle(); }, () => { if ($("title").hidden) showTitle(); }); };
$("t-new").addEventListener("click", () => {
  sound("click");
  if (!S) { flowNew(); return; }
  modal("Yeni oyun başlatılsın mı?", "Şu anki kaydın silinir ve 16 Eylül 1566 sabahına dönersin.", [
    { text: "Evet, yeni oyun", main: true, fn: flowNew },
    { text: "Vazgeç", small: true },
  ]);
});
hooks.dark = (o, done) => { R.hold = true; darkAnnounce(o, () => { R.hold = false; last = performance.now(); done && done(); }); };
$("t-realm").addEventListener("click", () => {
  sound("click");
  const go = () => { $("title").hidden = true; R.hold = true; openRealm({ mode: "pick", onClose: showTitle }); };
  if (!hasRealmSave()) return go();
  modal("Yeni Cihan oyunu?", "Kayıtlı Cihan oyunun, yeni bir devletle başladığında silinir.", [
    { text: "Devlet seç", main: true, fn: go },
    { text: "Vazgeç", small: true },
  ]);
});
$("t-rcont").addEventListener("click", () => { sound("click"); $("title").hidden = true; R.hold = true; openRealm({ mode: "continue", onClose: showTitle }); });
initRealmUI();
window.addEventListener("resize", drawTitle);

// ---------- uyku sahnesi: uzanma → kararma → sayaç → rüyada savaş
let sleepT0 = 0, sleepT = 0;
function sleepFrame(now) {
  const ov = $("busyov");
  if (!S || S.p.state !== "uyuyor") { if (sleepT0) { sleepT0 = 0; ov.classList.remove("sleep", "p-yatis", "p-karanlik", "p-ruya"); } return; }
  if (!sleepT0) { sleepT0 = now; ov.classList.add("sleep"); }
  if (now - sleepT < 33) return; sleepT = now;
  const e = (now - sleepT0) / 1000;
  const ph = e < 3.6 ? "p-yatis" : e < 5.2 ? "p-karanlik" : "p-ruya";
  if (!ov.classList.contains(ph)) { ov.classList.remove("p-yatis", "p-karanlik", "p-ruya"); ov.classList.add(ph); }
  paint($("bo-art"), (ctx, w, h) => drawSleep(ctx, w, h, mod(), e, playerLook()));
}

// ---------- başlat
let last = performance.now();
let mapT = 0, ambT = 0, artT = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.5);
  last = now;
  step(dt);
  if (R.scene && R.scene.anim && now - artT > 33) { artT = now; drawArt(); }
  else if (R.scene && !R.hold && !R.scene.anim && (R.scene.life || R.scene.speaker) && now - artT > 50) { artT = now; drawArt(); }   // arka planda akan hayat
  sleepFrame(now);
  if (R.tab === "saray" && !R.scene && now - mapT > 66) { mapT = now; drawMapNow(); }
  if (now - ambT > 1000) { ambT = now; updateAmbient(); }
  requestAnimationFrame(frame);
}

preloadPaintings();
onPaintings(() => { drawTitle(); if (!S) return; R.html.aile = null; render(); drawWho(); if (R.scene) { drawArt(); if (R.scene.refreshPortraits) R.scene.refreshPortraits(); } });
const hadSave = load();
if (hadSave) {
  render();
  R.running = true;
  showTitle();
  toast("Kaldığın yer: " + fmtDate(dayIndex()) + ", " + fmtTime(mod()) + ".");
} else {
  R.running = true;
  showTitle();
}
requestAnimationFrame(frame);

// Uygulama olarak kurulduğunda çevrimdışı çalışsın (sanal çerçevede sessizce atlanır).
if ("serviceWorker" in navigator && location.protocol === "https:") {
  try { if (window.top === window) navigator.serviceWorker.register("sw.js").catch(() => {}); } catch (e) {}
}

// Deneme kancaları (oyuncu görmez)
window.THRONE = {
  state: () => S, rt: R, step, act: (n, a) => ACTIONS[n](a), openScene,
  choose: i => { const ch = R.scene && R.scene.choices[i]; if (ch && !ch.disabled && !R.scene.busy) return ch.fn(); },
  choices: () => R.scene ? R.scene.choices.map(c => c.text + (c.disabled ? " [kapalı]" : "")) : [],
  narr: () => R.scene ? R.scene.text : "",
  modalPick: i => { const a = getModalActs()[i]; closeModal(); if (a && a.fn) return a.fn(); },
  save, load, mod, render, goTo, hideTitle, showTitle, realm: REALM_TEST,
};
