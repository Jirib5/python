// Görevler: Bugün ekranında bir kart.
// 1) Keşif görevi: sarayın her binasına bir kez gir (önce açık yapılar, sonra kilitli üç yapı).
// 2) Üstlenilen işler: biri bir şey kaybettiğini ya da bir şey istediğini söyleyince "Görevi üstlen / Üstlenme"
//    seçeneği çıkar; üstlenilenler bitene kadar burada durur.
import { _t } from "./i18n.js";
import { PLACES } from "./config.js";
import { S, R, hooks, dayIndex, journal } from "./state.js";
import { sceneEnterHooks } from "./scenes.js";
import { earn } from "./shop.js";
import { addItibar } from "./horse.js";
import { esc } from "./util.js";

const VAULT_NAMES = { hazine: _t("Hazine Dairesi"), mahzen: _t("Mahzen"), gozlemevi: _t("Gözlemevi") };
const G = () => S.w.gorev ||= { seen: { [S.p.loc]: dayIndex() + 1 }, kesif: 0, acc: {} };
const OPEN = () => Object.keys(PLACES);
const ALL = () => OPEN().concat(Object.keys(VAULT_NAMES));
const note = (title, text, kind = "good") => { if (hooks.notice) hooks.notice(title, text, kind); else hooks.toast(title); };

export const kesifDone = () => !!S && (G().kesif || 0);

function checkKesif() {
  const g = G(), open = OPEN().every(k => g.seen[k]), all = ALL().every(k => g.seen[k]);
  if (open && g.kesif < 1) {
    g.kesif = 1; earn(40, _t("Keşif ödülü:"));
    hooks.sound && hooks.sound("chime");
    note(_t("Görev tamam: Sarayın kâşifi"), _t("Sarayın açık bütün binalarına girdin. +40 akçe · Nişan: Sarayın kâşifi. Sırada kilitli üç kapı var: Hazine, Mahzen ve Gözlemevi."), "gold");
    journal(_t("Sarayın açık bütün binalarını gezdin."), "olay", ["kesif"]);
  }
  if (all && g.kesif < 2) {
    g.kesif = 2; earn(100, _t("Keşif ödülü:")); addItibar(2, _t("Sarayda girmediğin kapı kalmadı:"));
    note(_t("Görev tamam: Her kapının ardı"), _t("Kilitli yapılar dahil sarayın her köşesini gördün. +100 akçe · +2 itibar · Nişan: Her kapının ardı"), "gold");
    journal(_t("Kilitli yapılar dahil sarayın her binasına girdin."), "olay", ["kesif"]);
  }
  R.html.bugun = null;
}
sceneEnterHooks.push(id => {
  if (!S || !ALL().includes(id)) return;
  const g = G(); if (g.seen[id]) return;
  g.seen[id] = dayIndex() + 1; R.html.bugun = null; checkKesif();
});

// ---------- üstlenilen işler
// QUESTS[id]: kim istedi, ne yapılacak, nerede; bitti mi, kaçtı mı
const QUESTS = {};
export function defineQuest(id, def) { QUESTS[id] = def; }
export const questTaken = id => !!S && !!G().acc[id];
export function takeQuest(id) {
  const q = QUESTS[id]; if (!q || !S) return;
  G().acc[id] = { day: dayIndex() + 1 };
  hooks.toast(_t("Yeni görev: ") + q.t());
  R.html.bugun = null;
}
// Sahnede iki seçenek: üstlen / üstlenme. Üstlenmezsen iş kapanmaz; aynı kişiye sonra yine sorabilirsin.
export function offerQuest(sc, id, { yes, no, yesText, noText }) {
  sc.setChoices([
    { text: yesText || _t("✔ Görevi üstlen"), main: true, fn: () => { takeQuest(id); yes && yes(); } },
    { text: noText || _t("✖ Üstlenme"), fn: () => { no && no(); } },
  ]);
}

// ---------- Bugün kartı
hooks.questCard = questCard;
function questCard() {
  if (!S) return "";
  const g = G(), rows = [];
  for (const [id, a] of Object.entries(g.acc)) {
    const q = QUESTS[id]; if (!q || a.end) continue;
    const st = q.state ? q.state() : "";
    if (st === "done" || st === "lost") {
      a.end = st;
      if (st === "done") journal(_t("Görev bitti: ") + q.t() + ".", "olay", ["gorev"]);
      continue;
    }
    rows.push(`<li class="cur"><i aria-hidden="true">✦</i><span>${esc(q.t())}${q.who ? ` <em>${esc(q.who())}</em>` : ""}<small class="g-how">${esc(q.how())}</small></span></li>`);
  }
  const n = ALL().filter(k => g.seen[k]).length, nOpen = OPEN().filter(k => g.seen[k]).length;
  if (g.kesif < 2) {
    const tier = g.kesif < 1;
    const left = (tier ? OPEN() : ALL()).filter(k => !g.seen[k]).map(k => PLACES[k] ? PLACES[k].short : VAULT_NAMES[k]);
    rows.push(`<li${rows.length ? "" : ' class="cur"'}><i aria-hidden="true">${tier ? "⌂" : "🗝"}</i><span>${esc(tier ? _t("Sarayın her binasına gir") : _t("Kilitli yapılara da gir"))} <em>${tier ? nOpen + "/" + OPEN().length : n + "/" + ALL().length}</em>`
      + `<small class="g-how">${esc(_t("Girilmedi: ") + left.join(", "))}</small><small class="g-rw">${esc(tier ? _t("+40 akçe · ✪ Sarayın kâşifi") : _t("+100 akçe · +2 itibar · ✪ Her kapının ardı"))}</small></span></li>`);
  }
  if (!rows.length) return "";
  return `<div class="card wide guide quests"><h3>${esc(_t("Görevler"))}</h3><ul class="goals">${rows.join("")}</ul></div>`;
}
