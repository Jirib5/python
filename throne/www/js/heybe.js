// Heybe: elindeki eşyalar kare kare bir ızgarada. Her eşyanın çizilmiş ikonu ve nadirlik çerçevesi var;
// dokununca adı, nadirliği, açıklaması ve (yiyecekse) "Kullan" düğmesi çıkar.
import { _t } from "./i18n.js";
import { ITEMS, ITEM, count, has, tastes } from "./shop.js";
import { esc } from "./util.js";
import { knownFans, knownHaters, whoName } from "./facts.js";

// 0 sıradan (beyaz) · 1 nadir (yeşil) · 2 çok nadir (mavi) · 3 efsanevi (mor)
export const RARITY = [_t("Sıradan"), _t("Nadir"), _t("Çok nadir"), _t("Efsanevi")];
export function rarity(it) {
  if (!it) return 0;
  if (it.secret) return 3;                       // gizli favoriler
  if (it.special === "kervan" || it.price >= 150) return 2;
  if (it.price >= 60) return 1;
  return 0;
}
export const inBag = i => (i.use || i.buff || i.ing || i.kind === "gift" || i.id === "yulaf" || i.id === "ulak") && has(i.id);

export function heybeHtml() {
  const items = ITEMS.filter(inBag).sort((a, b) => (b.use ? 1 : 0) - (a.use ? 1 : 0) || rarity(b) - rarity(a));
  const tiles = items.map(i => {
    const n = count(i.id), r = rarity(i);
    return `<button type="button" class="hb-it r${r}" data-act="heybe" data-arg="${esc(i.id)}" title="${esc(i.name + " · " + RARITY[r])}">`
      + `<canvas data-icon="${esc(i.id)}" aria-hidden="true"></canvas>${n > 1 ? `<b>×${n}</b>` : ""}${i.use ? `<i aria-hidden="true">✦</i>` : ""}<span>${esc(i.name)}</span></button>`;
  }).join("");
  const body = items.length
    ? `<div class="hb-grid">${tiles}</div><p class="small muted">${esc(_t("Bir eşyaya dokun: ne olduğunu ve kimin sevdiğini gör. ✦ işaretliler kullanılabilir."))}</p>`
    : `<p class="muted">${esc(_t("Heyben boş."))}</p>`;
  return `<div class="card"><h2>${esc(_t("Heybe"))}</h2>${body}<div class="row"><button type="button" class="b s" data-act="tab" data-arg="carsi">${esc(_t("Çarşıya git"))}</button></div></div>`;
}

// Bilgi kartı: modal(title, body, acts) dışarıdan verilir (döngüsel içe aktarmayı önlemek için)
export function heybeInfo(id, modal, useFn) {
  const it = ITEM[id]; if (!it) return;
  const r = rarity(it), n = count(id);
  let t = RARITY[r] + " · " + (n > 1 ? _t("Sende: ") + n : _t("Sende bir tane")) + "\n\n" + (it.info || "");
  if (it.kind === "gift") {
    const lines = [];
    for (const f of knownFans(id)) lines.push("♥ " + whoName(f.about) + _t(" bunu sever"));
    for (const f of knownHaters(id)) lines.push("✗ " + whoName(f.about) + _t(" bundan hoşlanmaz"));
    const tried = tastes()[id] || {};
    for (const who in tried) lines.push((tried[who] > 0 ? "♥ " : tried[who] < 0 ? "✗ " : "· ") + whoName(who) + (tried[who] > 0 ? _t(" sevdi (denedin)") : tried[who] < 0 ? _t(" hoşlanmadı (denedin)") : _t(" nazikçe aldı (denedin)")));
    t += "\n\n" + (lines.length ? lines.join("\n") : _t("Kimin sevdiğini henüz bilmiyorsun. Onları tanıyanlara sor."));
  }
  const acts = [];
  if (it.use || it.buff) acts.push({ text: it.buff ? _t("Yemeğe kat") : _t("Kullan"), main: true, fn: () => useFn(id) });
  acts.push({ text: _t("Kapat"), small: !!(it.use || it.buff) });
  modal(it.name, t, acts);
}
