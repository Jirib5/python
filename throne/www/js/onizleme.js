// Oyuna başlarken kısa öngösterim: birkaç kartta oyunun özeti, sonunda birinci bölümün açılışı.
// "Geç" ile atlanır; Ayarlar'dan yeniden izlenebilir.
import { _t } from "./i18n.js";
import { S, R, hooks } from "./state.js";
import { modal } from "./ui.js";
import { $ } from "./util.js";

const CARDS = () => [
  { i: "🕰", t: _t("Saat akar"), x: _t("Gün sabah başlar. Saat haritada akar; bir yere girince, biriyle konuşunca ya da bir pencere açıkken bekler.") },
  { i: "🗺", t: _t("Sarayda gez"), x: _t("Saray sekmesinde haritada bir yere dokun, \"Git\"e bas. Yürümek de vakit alır; uzak yerler daha uzun sürer.") },
  { i: "📜", t: _t("Her iş seni büyütür"), x: _t("Ders zekânı, talim kuvvetini, sohbet de insanlarla konuşma becerini geliştirir. Hepsini Özellikler sekmesinde görürsün.") },
  { i: "🌙", t: _t("Yorgunluk ve uyku"), x: _t("Zihnin ve bedenin yorulur; yorgunken işler az verir. Gece uyu. Akşam 19:00'da annenin sofrasına yetiş.") },
  { i: "🪙", t: _t("Akçe ve hediye"), x: _t("Harçlık, ödül ve görevlerle akçe kazanırsın. Çarşıdan alıp sevdiklerine hediye ver; gönüllerini kazan.") },
  { i: "☀", t: _t("Bugün sekmesi"), x: _t("Hedeflerin ve ilk günler rehberi burada. Çağrılar önceden yazmaz; aniden gelir. Rehber ilk gün sana yol gösterir; istemezsen kartındaki \"Gizle\"ye bas.") },
];

export function showPreview(i = 0) {
  if (!S) return;
  R.preview = true;
  const cards = CARDS();
  if (i >= cards.length) return chapterOne();
  const c = cards[i];
  const dots = cards.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("");
  const body = `<div class="pv"><div class="pv-ic" aria-hidden="true">${c.i}</div><p>${c.x}</p><div class="pv-dots">${dots}</div></div>`;
  modal(c.t, body, [
    { text: i === cards.length - 1 ? _t("Başla") : _t("İleri ▸"), main: true, keep: true, fn: () => showPreview(i + 1) },
    { text: _t("Geç"), small: true, fn: chapterOne },
  ], "", true);
  $("modal").classList.add("pvm");
}

// Bölümün adı yalnızca başladığı anda yazılır
function chapterOne() {
  R.preview = false;
  const S0 = S.w.counters;
  if (S0.bolum1_acilis) return;
  S0.bolum1_acilis = 1;
  if (!S.w.ogretici) return;   // rehber birazdan açılacak: aynı şeyi iki pencere söylemesin
  hooks.story(_t("Birinci bölüm: Kütahya'da bir güz"),
    _t("Eylül 1566. Kütahya sarayında on altı yaşında bir şehzadesin. Baban Şehzade Selim burada sancakbeyi; annen iç sarayda, senin her adımını bilir.\n\nSarayı tanı, insanlarını tanı. Bugün öğrendiğin her şey bir gün işine yarayacak."));
}
