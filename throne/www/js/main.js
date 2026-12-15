// Giriş noktası: olayları bağlar, döngüyü başlatır.
import { S, R, hooks, save, load, mod, dayIndex } from "./state.js";
import { step, rest, sleep, sleepBlock, sleepOptions, wakeEarly, newGame } from "./sim.js";
import { render, showTab, modal, closeModal, toast, getModalActs, drawHero, drawWho } from "./ui.js";
import { openScene, closeScene, drawArt } from "./scenes.js";
import { $, clamp, fmtDate, fmtTime, fmtDur } from "./util.js";

hooks.render = render;
hooks.toast = toast;
hooks.sceneMinute = () => { if (R.scene) R.scene.minute(); };

function askName(onDone) {
  const field = `<input type="text" id="m-name" maxlength="16" value="Mehmed" autocomplete="off" aria-label="Şehzadenin adı">`;
  modal("Şehzadenin adı", "Şehzade Selim ile Nurbanu Sultan'ın küçük oğlusun, on dört yaşındasın. Adın ne olsun?", [
    { text: "Başla", main: true, fn: () => { const v = (document.getElementById("m-name")?.value || "").trim(); onDone(v || "Mehmed"); } },
  ], field);
  const inp = document.getElementById("m-name");
  if (inp) {
    inp.select();
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("m-acts").querySelector("[data-modal]").click(); } });
  }
}

function startNew(name) {
  if (R.scene) closeScene();
  newGame(name);
  showTab("bugun");
  toast("Yeni bir gün başlıyor. Saat akıyor; istersen üstten duraklatabilirsin.");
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
  scene: id => openScene(id),
  save() { toast(save() ? "Oyun kaydedildi." : "Kayıt yapılamadı."); },
  speed: s => { S.speed = clamp(+s, 0.25, 60); render(); },
  newgame() {
    modal("Yeni oyun başlatılsın mı?", "Şu anki kaydın silinir ve 12 Mayıs 1566 sabahına dönersin.", [
      { text: "Evet, yeni oyun", fn: () => askName(startNew) },
      { text: "Vazgeç", small: true },
    ]);
  },
  info: id => { R.openTraits.has(id) ? R.openTraits.delete(id) : R.openTraits.add(id); R.html = {}; render(); },
};

// ---------- tıklamalar
document.addEventListener("click", e => {
  const m = e.target.closest("[data-modal]");
  if (m) { const a = getModalActs()[+m.dataset.modal]; closeModal(); if (a && a.fn) a.fn(); return; }
  const t = e.target.closest("[data-tab]");
  if (t) { showTab(t.dataset.tab); return; }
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
  if (e.target.tagName === "INPUT") return;
  if (e.key === "Escape") {
    if (!$("modal").hidden) closeModal();
    else if (R.scene) R.scene.leave();
    else if (R.tab !== "bugun") showTab("bugun");
  } else if (e.key === " ") { e.preventDefault(); togglePause(); }
  else if (!R.scene && $("modal").hidden && /^[1-5]$/.test(e.key)) showTab(["bugun", "faaliyet", "aile", "gunluk", "ozellik"][+e.key - 1]);
});

// ---------- kayıt: sayfa gizlenirken
document.addEventListener("visibilitychange", () => { if (document.hidden && S) save(); });
window.addEventListener("pagehide", () => { if (S) save(); });

// ---------- yeniden boyutlanma
const resizeObs = window.ResizeObserver ? new ResizeObserver(() => { drawArt(); drawHero(); drawWho(); }) : null;
if (resizeObs) { resizeObs.observe(document.querySelector(".art")); resizeObs.observe(document.querySelector(".hero")); resizeObs.observe(document.getElementById("who-pic")); }

// ---------- başlat
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.5);
  last = now;
  step(dt);
  requestAnimationFrame(frame);
}

if (load()) {
  render();
  toast("Kaldığın yerden devam ediyorsun: " + fmtDate(dayIndex()) + ", " + fmtTime(mod()) + ".");
  R.running = true;
} else {
  newGame("Mehmed");
  render();
  R.paused = true;
  R.running = true;
  askName(name => { S.p.name = name; R.paused = false; R.html = {}; save(); render(); toast("Saat akıyor; istersen üstten duraklatabilirsin."); });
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
  save, load, mod, render,
};
