// Başka yere git (1.24): bir odadan ötekine haritaya dönmeden geçiş. Yürüme süresi, orada olanlar ve günün olayı görünür.
import { _t } from "./i18n.js";
import { S, R, hooks, mod, flag } from "./state.js";
import { PLACES, MAP_PEOPLE, CHAR } from "./config.js";
import { esc, fmtDur, fmtTime } from "./util.js";
import { placeNow, isKnown, placeClosedOnly, walkMinutes, freeAt } from "./sim.js";
import { ITEMS, count } from "./shop.js";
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

// ---------- Görevin yeri (1.25): Görevler ve Bugün'de tek dokunuşla oraya. Aradığın kişi orada değilse vakti yazar, saat o vakte akar.
const c = () => S.w.counters, arc = id => ((S.w.arcs || {})[id] || {}).st || 0;
const hediyeVar = () => ITEMS.some(i => i.kind === "gift" && count(i.id) > 0);
const ipucu = () => {
  const k = c(), n = ["ipucu_anne", "ipucu_ahir", "ipucu_katip", "ipucu_avlu"].filter(x => k[x]).length;
  if (n >= 3 || k.tahmin) return { yer: "oda" };
  if (!k.ipucu_ahir && !flag("seyis_sor")) return { yer: "ahir" };
  if (!k.ipucu_katip && !flag("katip_kapali")) return { yer: "baba", bas: 480, son: 1080 };
  if (!k.ipucu_avlu) return k.avlu_gece ? { yer: "avlu", bas: 1260, son: 1410 } : { yer: "avlu" };
  return { yer: "anne", kisi: "anne" };
};
const casus = () => [{ yer: "ders", kisi: "hoca" }, { yer: "oda" }, { yer: "avlu", bas: 1260, son: 1410 }, { yer: "baba", bas: 480, son: 1080 }][arc("casus")];
const IS = {
  bahce: { yer: "bahce" }, ders: { yer: "ders", kisi: "hoca" }, talim: { yer: "talim" }, sofra: { yer: "anne", bas: 1140, son: 1170 }, carsi: { sekme: "carsi" },
  ipucu, mektup: { yer: "oda" }, at: { yer: "ahir" }, kitap: { yer: "kutuphane" },
  anne_dinle: { yer: "anne", kisi: "anne" }, hoca_sor: { yer: "ders", kisi: "hoca" }, mektup3: { yer: "oda" }, ok35: { yer: "talim" },
  hediye: () => hediyeVar() ? { yer: "anne", kisi: "anne" } : { sekme: "carsi" }, ferhad: { yer: "talim", kisi: "ferhad" }, kulak: casus, kosu: { yer: "ahir" },
  // başlangıç görevleri
  gez: { sekme: "saray" }, uc_is: { sekme: "saray" }, ders_talim: () => hooks.guideDers && hooks.guideDers() ? { yer: "talim" } : { yer: "ders", kisi: "hoca" },
  // birinin istediği işler
  husrev: () => mod() < 780 ? { yer: "baba", bas: 360, son: 780 } : { yer: "baba", bas: 1050, son: 1140 }, diyar: { yer: "oda" }, katip_defter: () => c().katip_defter === 2 ? { yer: "baba", bas: 480, son: 1080 } : { yer: "kutuphane" },
};
function vakit({ yer, kisi, bas = 0, son = 1440 }) {
  const h = PLACES[yer].hours, m0 = mod();
  for (let m = m0; m < 1380; m += m === m0 ? 5 - m0 % 5 : 5) if (m >= bas && m < son && (!h || (m >= h[0] && m < h[1])) && (!kisi || freeAt(kisi, m, yer))) return m;
  return -1;
}
hooks.gorevGit = id => {
  const y = typeof IS[id] === "function" ? IS[id]() : IS[id];
  if (!y || S.p.state !== "uyanik" || R.gec || R.travelling || R.spend) return "";
  const b = (act, arg, t, ana) => `<button type="button" class="b s gg${ana ? " main" : ""}" data-act="${act}" data-arg="${arg}">${esc(t)}</button>`;
  if (y.sekme) return b("tab", y.sekme, _t("Git"), 1);
  const m = vakit(y);
  if (m < 0) return `<em class="gg-yarin">${esc(_t("Yarın"))}</em>`;
  return m === mod() ? b("go", y.yer, S.p.loc === y.yer ? _t("İçeri gir") : _t("Git"), 1) : b("vakit", y.yer + ":" + m, _t("Vaktinde git") + " · " + fmtTime(m));
};
