// Görevler: Bugün ekranında bir kart.
// 1) Keşif görevi: sarayın her binasına bir kez gir (önce açık yapılar, sonra kilitli üç yapı).
// 2) Üstlenilen işler: biri bir şey kaybettiğini ya da bir şey istediğini söyleyince "Görevi üstlen / Üstlenme"
//    seçeneği çıkar; üstlenilenler bitene kadar burada durur.
import { _t } from "./i18n.js";
import { PLACES } from "./config.js";
import { S, R, hooks, dayIndex, journal } from "./state.js";
import { sceneEnterHooks } from "./scenes.js";
import { minuteListeners } from "./sim.js";
import { earn } from "./shop.js";
import { addItibar } from "./horse.js";
import { esc } from "./util.js";
import { callout, pctGain, pct, pctSigned } from "./callout.js";

const VAULT_NAMES = { hazine: _t("Hazine Dairesi"), mahzen: _t("Mahzen"), gozlemevi: _t("Müneccim kulesi") };
const G = () => S.w.gorev ||= { seen: { [S.p.loc]: dayIndex() + 1 }, kesif: 0, acc: {} };
const OPEN = () => Object.keys(PLACES);
const ALL = () => OPEN().concat(Object.keys(VAULT_NAMES));
// Ödül duyurusu: kesenin ve itibarın yüzde kaç arttığını gösteren bulanık ekran
function doneCallout(title, text, akce = 0, itb = 0) {
  const a0 = S.w.akce, i0 = S.w.itibar ?? 10, t0 = hooks.tahtPct ? hooks.tahtPct() : 0;
  if (akce) earn(akce);
  if (itb) addItibar(itb);
  const t1 = hooks.tahtPct ? hooks.tahtPct() : 0;
  const gains = [];
  if (akce) gains.push([_t("Kese") + " · +" + akce + _t(" akçe"), pctGain(a0, S.w.akce)]);
  if (itb) gains.push([_t("İtibar") + " · +" + itb, pctGain(i0, S.w.itibar)]);
  if (t1 > t0) gains.push([_t("Taht hazırlığı"), pctSigned(t1 - t0)]);
  hooks.sound && hooks.sound("chime");
  callout({ kind: "done", title, text, gains });
}

function checkKesif() {
  const g = G(), open = OPEN().every(k => g.seen[k]), all = ALL().every(k => g.seen[k]);
  if (open && g.kesif < 1) {
    g.kesif = 1;
    doneCallout(_t("Sarayın kâşifi"), _t("Sarayın açık bütün binalarına girdin. Sırada kilitli üç kapı var: Hazine, Mahzen ve Müneccim kulesi."), 40);
    journal(_t("Sarayın açık bütün binalarını gezdin."), "olay", ["kesif"]);
  }
  if (all && g.kesif < 2) {
    g.kesif = 2;
    doneCallout(_t("Her kapının ardı"), _t("Kilitli yapılar dahil sarayın her köşesini gördün."), 100, 2);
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
  hooks.sound && hooks.sound("page");
  callout({ kind: "new", title: q.t(), text: (q.who ? q.who() + " · " : "") + q.how(), gains: [[_t("Görevler sekmesine yazıldı"), "✦"]] });
  R.html.bugun = null; R.html.gorev = null;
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
hooks.questCount = () => { if (!S) return 0; const g = G(); return Object.entries(g.acc).filter(([id, a]) => QUESTS[id] && !a.end).length + (g.kesif < 2 && g.kShown ? 1 : 0) + (hooks.guideCount ? hooks.guideCount() : 0); };
// Keşif görevi baştan değil, ilk başlangıç görevi bitince (ya da ikinci gün) bulanık ekranla gelir.
minuteListeners.push(() => {
  if (!S || R.scene || S.p.state !== "uyanik") return;
  const g = G(); if (g.kShown || g.kesif >= 2) return;
  const rb = S.w.rehber;
  if (!(rb && rb.done && rb.done.gez) && dayIndex() < 1) return;
  g.kShown = 1;
  callout({ kind: "new", title: _t("Sarayın her binasına gir"), text: _t("Kilitli üç kapı da var."), gains: [[_t("Akçe"), "+40"]] });
  R.html.gorev = null;
});
function questCard() {
  if (!S) return "";
  const g = G(), rows = [];
  for (const [id, a] of Object.entries(g.acc)) {
    const q = QUESTS[id]; if (!q || a.end) continue;
    const st = q.state ? q.state() : "";
    if (st === "done" || st === "lost") {
      a.end = st;
      if (st === "done") { journal(_t("Görev bitti: ") + q.t() + ".", "olay", ["gorev"]); doneCallout(q.t(), q.who ? q.who() : "", 0, 1); }
      continue;
    }
    rows.push(`<li class="cur"><i aria-hidden="true">✦</i><span>${esc(q.t())}${q.who ? ` <em>${esc(q.who())}</em>` : ""}<small class="g-how">${esc(q.how())}</small></span>${hooks.gorevGit ? hooks.gorevGit(id) : ""}</li>`);
  }
  const n = ALL().filter(k => g.seen[k]).length, nOpen = OPEN().filter(k => g.seen[k]).length;
  const gr = hooks.guideRow ? hooks.guideRow() : "";
  if (gr) rows.unshift(gr);
  if (g.kesif < 2 && g.kShown) {
    const tier = g.kesif < 1;
    const left = (tier ? OPEN() : ALL()).filter(k => !g.seen[k]).map(k => PLACES[k] ? PLACES[k].short : VAULT_NAMES[k]);
    rows.push(`<li${rows.length ? "" : ' class="cur"'}><i aria-hidden="true">${tier ? "⌂" : "🗝"}</i><span>${esc(tier ? _t("Sarayın her binasına gir") : _t("Kilitli yapılara da gir"))} <em>${tier ? nOpen + "/" + OPEN().length : n + "/" + ALL().length}</em>`
      + `<small class="g-how">${esc(_t("Girilmedi: ") + left.join(", "))}</small><small class="g-rw">${esc(tier ? _t("+40 akçe · ✪ Sarayın kâşifi") : _t("+100 akçe · +2 itibar · ✪ Her kapının ardı"))}</small></span></li>`);
  }
  if (!rows.length) return "";
  return `<div class="card wide guide quests"><h3>${esc(_t("Görevler"))}</h3><ul class="goals">${rows.join("")}</ul></div>`;
}
