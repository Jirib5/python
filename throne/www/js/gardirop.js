// Gardırop: odada sahip olduğun kaftanları ve sorgucu seçip giyersin.
// Güne göre öneri verir (divan, bayram, Cuma, talim). İstersen hizmetkâr talime giderken
// tören kaftanını çıkarıp sade kaftanı giydirir, dönüşte yine değiştirir.
import { _t } from "./i18n.js";
import { S, R, hooks, dayIndex, mod } from "./state.js";
import { changeRel } from "./sim.js";
import { ITEMS, ITEM, ownsOutfit, wear, has } from "./shop.js";
import { sceneExtras, sceneEnterHooks } from "./scenes.js";
import { modal, drawWho } from "./ui.js";
import { holy } from "./calendar.js";
import { divanDay, DIVAN_TO } from "./divan.js";
import { weekday } from "./util.js";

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
  if (weekday(d) === "Cuma")
    return { want: "any", text: _t("Cuma günü. Temiz ve sade bir kaftan yeter; namaza gösteriş için gidilmez.") };
  return { want: "plain", text: _t("Sıradan bir gün. Talime ya da ahıra gideceksen sade kaftan giy; tören kaftanı çamura bulanır.") };
}

function open(sc) {
  const g = G(), c = cur(), adv = advice(), list = owned();
  const fit = adv.want === "lux" ? lux(c) : adv.want === "plain" ? !lux(c) : true;
  const acts = list.map(it => ({
    text: (it.id === c.id ? "✓ " : "") + it.name, keep: true, main: it.id !== c.id && (adv.want === "lux" ? best() && it.id === best().id : adv.want === "plain" && it.id === PLAIN && lux(c)),
    disabled: it.id === c.id, reason: it.id === c.id ? _t("Şu an üstünde.") : it.info,
    fn: () => put(it.id, sc),
  }));
  if (has("sorguc")) acts.push({ text: S.p.plume ? _t("Sorgucu çıkar") : _t("Sorgucu tak"), keep: true, fn: () => { wear("sorguc"); look(); open(sc); } });
  acts.push({ text: g.auto ? _t("Talimde sade kaftan: açık") : _t("Talimde sade kaftan: kapalı"), small: true, keep: true,
    reason: _t("Açıksa hizmetkâr talime giderken tören kaftanını çıkarıp sade kaftanı giydirir, dönüşte yine değiştirir."),
    fn: () => { g.auto = g.auto ? 0 : 1; open(sc); } });
  acts.push({ text: _t("Kapat"), small: true });
  const n = list.length;
  const body = _t("Ceviz dolabın kapakları gıcırdıyor. İçinde ") + n + _t(" kaftan asılı; üstündeki: ") + c.name + (S.p.plume && has("sorguc") ? _t(", kavuğunda sorguç") : "") + ".\n\n"
    + adv.text + (fit ? _t(" Üstündeki bugüne uygun.") : "")
    + (n < 3 ? _t("\n\nDolap boş sayılır. Çarşıdaki terzide yeni kaftanlar var.") : "");
  modal(_t("Gardırop"), body, acts);
}

function put(id, sc) {
  const g = G();
  wear(id); g.prev = null; g.n++;
  S.w.counters.giyin = (S.w.counters.giyin || 0) + 1;
  hooks.sound("click");
  look();
  hooks.toast(_t("Üstünde artık: ") + ITEM[id].name + ".");
  open(sc);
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
