// Gardırop: odada sahip olduğun kaftanları ve sorgucu seçip giyersin.
// Güne göre öneri verir (divan, bayram, Cuma, talim). İstersen hizmetkâr talime giderken
// tören kaftanını çıkarıp sade kaftanı giydirir, dönüşte yine değiştirir.
import { _t } from "./i18n.js";
import { S, R, hooks, dayIndex, mod } from "./state.js";
import { changeRel } from "./sim.js";
import { ITEMS, ITEM, ownsOutfit, wear, has, kumas } from "./shop.js";
import { sceneExtras, sceneEnterHooks } from "./scenes.js";
import { modal, drawWho } from "./ui.js";
import { drawTalker } from "./talker.js";
import { benGorunus, tahtGorunus } from "./sehzadeler.js";
import { esc } from "./util.js";
import { holy } from "./calendar.js";
import { divanDay, DIVAN_TO } from "./divan.js";
import { weekday, weekdayNo } from "./util.js";

const G = () => S.w.gard ||= { auto: 1, prev: null, bay: -1, n: 0 };
const PLAIN = "kaftan_yesil";
const lux = it => !!it && it.kind === "outfit" && (it.price >= 140 || it.id === "hilat" || it.special === "sup");
const owned = () => ITEMS.filter(it => it.kind === "outfit" && ownsOutfit(it));
const best = () => owned().filter(lux).sort((a, b) => (b.price || 200) - (a.price || 200))[0] || null;
const cur = () => ITEM[S.p.outfit] || ITEM[PLAIN];

// bugünün öğüdü: ne giymeli, neden
function advice() {
  const h = holy(), b = best(), d = dayIndex();
  const fine = b ? b.name : _t("en iyi kaftanın");
  if (h && (h.kind === "bayram" || h.id === "arefe1" || h.id === "arefe2"))
    return { want: "lux", text: _t("Bugün ") + h.name + _t(". Bayramda en güzel kaftan giyilir; annen seni öyle görmek ister.") + (b ? "" : _t(" Ne yazık ki tören kaftanın yok; çarşıda terzi var.")) };
  if (divanDay(d) && mod() < DIVAN_TO)
    return { want: "lux", text: _t("Bugün divan var. Selamlıkta ") + fine + _t(" giyersen kâtipler sana yer açar.") + (b ? "" : _t(" Tören kaftanın yok; çarşıda bordo kemha ya da seraser bulunur.")) };
  if (weekdayNo(d) === 4)
    return { want: "any", text: _t("Cuma günü. Temiz ve sade bir kaftan yeter; namaza gösteriş için gidilmez.") };
  return { want: "plain", text: _t("Sıradan bir gün. Talime ya da ahıra gideceksen sade kaftan giy; tören kaftanı çamura bulanır.") };
}

// Görsel gardırop: bir yanda sen (yüzün, üstündeki kaftan), öbür yanda ceviz dolap.
// Dolaptan bir kaftana dokununca hemen üstünde görünür; bekleme ya da giyinme animasyonu yok.
const kaftanSvg = (lk, on) => `<svg viewBox="0 0 60 78" aria-hidden="true"><path class="hg" d="M30 3v5M21 10q9-6 18 0"/>`
  + `<path d="M22 11l-14 8-6 22 8 3 4-12v44h32V32l4 12 8-3-6-22-14-8-8 7z" fill="${lk.robe}" stroke="rgba(0,0,0,.45)" stroke-width="1.4" stroke-linejoin="round"/>`
  + `<path d="M22 11l8 9 8-9M30 20v56" fill="none" stroke="${lk.trim}" stroke-width="2.2"/>`
  + `<path d="M14 40h32" stroke="${lk.trim}" stroke-width="1.6" opacity=".8"/>`
  + (on ? `<circle cx="50" cy="12" r="7" fill="#e3c06a" stroke="#5a3a10"/><path d="M46.5 12l2.5 2.5 4.5-5" fill="none" stroke="#3a1a08" stroke-width="1.8"/>` : "") + `</svg>`;
const plumeSvg = on => `<svg viewBox="0 0 60 78" aria-hidden="true"><path class="hg" d="M30 3v5M21 10q9-6 18 0"/><ellipse cx="30" cy="54" rx="16" ry="13" fill="#f3ecdc" stroke="rgba(0,0,0,.4)"/>`
  + `<path d="M30 42c-3-10 0-22 8-30-1 10-2 20-6 30z" fill="#f8f4ea" stroke="#b8a888"/><circle cx="30" cy="42" r="4" fill="#c9302c" stroke="#7a1010"/>`
  + (on ? `<circle cx="50" cy="12" r="7" fill="#e3c06a" stroke="#5a3a10"/><path d="M46.5 12l2.5 2.5 4.5-5" fill="none" stroke="#3a1a08" stroke-width="1.8"/>` : "") + `</svg>`;

function drawMe() {
  const cv = document.getElementById("gw-cv"); if (!cv) return;
  const it = cur(), lk = it.look || {};
  const plume = !!(S.p.plume && has("sorguc"));
  // gövde biraz daha aşağıdan, yüz ve kaftan birlikte görünsün
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || 160, h = cv.clientHeight || 220;
  cv.width = w * dpr; cv.height = h * dpr; const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createRadialGradient(w / 2, h * 0.35, 10, w / 2, h * 0.5, h * 0.75); g.addColorStop(0, "#5a1a26"); g.addColorStop(1, "#1d0609");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  drawTalker(ctx, w / 2, h * 1.0, Math.min(h * 0.98, w * 1.25), "sen", { t: 1.2, expr: "gururlu", look: S.w.taht ? tahtGorunus(S.p.age, undefined, it.id === "kaftan_yesil" ? null : kumas(lk)) : benGorunus(S.p.age, undefined, { ...kumas(lk), sorguc: plume }) });
}
function paintDolap() {
  const el = document.getElementById("gw-dolap"); if (!el) return;
  const c = cur(), adv = advice();
  el.innerHTML = owned().map(it => {
    const on = it.id === c.id, tip = adv.want === "lux" ? lux(it) : adv.want === "plain" ? !lux(it) : false;
    return `<button type="button" class="gw-k${on ? " on" : ""}${tip ? " tip" : ""}" data-k="${it.id}" aria-pressed="${on}">${kaftanSvg(it.look || {}, on)}<span>${esc(it.name)}</span></button>`;
  }).join("") + (has("sorguc") ? `<button type="button" class="gw-k${S.p.plume ? " on" : ""}" data-k="_plume" aria-pressed="${!!S.p.plume}">${plumeSvg(!!S.p.plume)}<span>${esc(_t("Sorguç"))}</span></button>` : "");
  const now = document.getElementById("gw-now");
  if (now) now.textContent = _t("Üstünde: ") + c.name + (S.p.plume && has("sorguc") ? _t(", kavuğunda sorguç") : "");
}

function open(sc) {
  const g = G(), adv = advice(), n = owned().length;
  const body = `<div class="gw"><div class="gw-me"><canvas id="gw-cv" aria-label="${esc(_t("Sen"))}"></canvas><b id="gw-now"></b></div>`
    + `<div class="gw-side"><p class="gw-adv">${esc(adv.text)}</p><div class="gw-cab"><div id="gw-dolap" class="gw-dolap"></div></div>`
    + (n < 3 ? `<p class="small muted">${esc(_t("Dolap boş sayılır. Çarşıdaki terzide yeni kaftanlar var."))}</p>` : "") + `</div></div>`;
  modal(_t("Gardırop"), body, [
    { text: g.auto ? _t("Talimde sade kaftan: açık") : _t("Talimde sade kaftan: kapalı"), small: true, keep: true,
      reason: _t("Açıksa talimde sade kaftanı giyersin, dönüşte yine değişir."),
      fn: () => { g.auto = g.auto ? 0 : 1; open(sc); } },
    { text: _t("Kapat"), main: true },
  ], "", true);
  document.getElementById("modal").classList.add("gwm");
  paintDolap(); drawMe();
  document.getElementById("gw-dolap").onclick = e => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    const id = b.dataset.k;
    if (id === "_plume") wear("sorguc");
    else if (id !== cur().id) { wear(id); G().prev = null; G().n++; S.w.counters.giyin = (S.w.counters.giyin || 0) + 1; }
    hooks.sound("click");
    paintDolap(); drawMe(); look();
  };
}
function look() { R.html = {}; try { drawWho(); } catch (e) { /* başlık yoksa */ } }

// ---------- odada seçenek
sceneExtras.push((sc, place) => place === "oda"
  ? { text: _t("Gardırobu aç"), fn: () => open(sc), reason: _t("Kaftanını seç: ") + cur().name + _t(" üstünde.") }
  : null);

// ---------- hizmetkâr: talime sade kaftanla, dönüşte geri
// places.js'deki çamur cezası da bir giriş kancası; bizimki ondan önce çalışmalı.
sceneEnterHooks.unshift(id => {
  if (!S) return;
  const g = G(), c = cur();
  if (id === "talim") {
    if (g.auto && lux(c) && ownsOutfit(ITEM[PLAIN])) {
      g.prev = c.id; wear(PLAIN); look();
      hooks.toast(_t("Hizmetkâr talime çıkmadan tören kaftanını alıp sade kaftanı giydirdi: ") + c.name + _t(" dolapta temiz kalacak."));
    }
    return;
  }
  if (g.prev && S.p.outfit === PLAIN && ITEM[g.prev] && ownsOutfit(ITEM[g.prev])) {
    const back = ITEM[g.prev]; g.prev = null; wear(back.id); look();
    hooks.toast(_t("Hizmetkâr tören kaftanını yeniden giydirdi: ") + back.name + ".");
  } else g.prev = null;
  // bayramda en güzel kaftanla anneyi ziyaret: annen sevinir (bayramda bir kez)
  const h = holy();
  if (id === "anne" && h && h.kind === "bayram" && lux(c) && g.bay !== dayIndex()) {
    g.bay = dayIndex(); changeRel("anne", "sevgi", 1);
    hooks.toast(_t("Annen seni bayramlığınla görünce gülümsüyor: \"Maşallah, yavrum; tam bir şehzade olmuşsun.\""));
  }
});
