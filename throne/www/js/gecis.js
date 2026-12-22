// Başka yere git (1.24): bir odadan ötekine haritaya dönmeden geçiş. Yürüme süresi, orada olanlar ve günün olayı görünür.
import { _t } from "./i18n.js";
import { S, R, hooks } from "./state.js";
import { PLACES, MAP_PEOPLE, CHAR } from "./config.js";
import { esc, fmtDur, fmtTime } from "./util.js";
import { placeNow, isKnown, placeClosedOnly, walkMinutes } from "./sim.js";
import { modal, closeModal } from "./ui.js";
import { goTo } from "./scenes.js";

const $ = id => document.getElementById(id);
function yerSec() {
  const sc = R.scene; if (!sc || sc.busy || !sc.canLeave()) return;
  const evs = hooks.todayEvents ? hooks.todayEvents() : [];
  const satir = id => {
    const pl = PLACES[id], kapali = placeClosedOnly(id), ev = evs.find(e => e.place === id && e.now);
    const kim = MAP_PEOPLE.filter(c => placeNow(c) === id && isKnown(c)).map(c => CHAR[c].name.replace(/^(Şehzade|Hoca|Bahçıvan) /, ""));
    const alt = kapali ? _t("Kapalı") + (pl.hours ? " · " + fmtTime(pl.hours[0]) + "–" + fmtTime(pl.hours[1]) : "") : [ev ? "★ " + ev.title : "", kim.join(", ")].filter(Boolean).join(" · ");
    return `<button type="button" class="yg${ev ? " ev" : ""}" data-yer="${id}"${kapali ? " disabled" : ""}><b>${esc(pl.short)}</b><em>${esc(fmtDur(walkMinutes(S.p.loc, id)))}</em>${alt ? `<small>${esc(alt)}</small>` : ""}</button>`;
  };
  // açık yerler önce, sonra yakından uzağa
  const ids = Object.keys(PLACES).filter(id => id !== S.p.loc).sort((a, b) => placeClosedOnly(a) - placeClosedOnly(b) || walkMinutes(S.p.loc, a) - walkMinutes(S.p.loc, b));
  modal(_t("Nereye gidiyorsun?"), `<div class="ygs">${ids.map(satir).join("")}</div>`, [{ text: _t("Vazgeç"), small: true }], "", true);
  $("modal").classList.add("wide");
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-yergit]")) { e.stopPropagation(); hooks.sound && hooks.sound("click"); return yerSec(); }
  const y = e.target.closest("[data-yer]"); if (!y || !R.scene) return;
  e.stopPropagation(); closeModal();
  R.scene.leave(); if (!R.scene) goTo(y.dataset.yer);
}, true);
