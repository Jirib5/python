// Görevin yeri (1.25): Görevler ve Bugün'de tek dokunuşla oraya. Aradığın kişi orada değilse yalnız vakti yazar; saati oyuncu ileri sarmak zorunda kalmaz.
import { _t } from "./i18n.js";
import { S, R, hooks, mod, flag } from "./state.js";
import { PLACES } from "./config.js";
import { esc, fmtTime } from "./util.js";
import { freeAt } from "./sim.js";
import { ITEMS, count } from "./shop.js";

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
  bahce: { yer: "bahce" }, kesif: { sekme: "saray" }, ders: { yer: "ders", kisi: "hoca" }, talim: { yer: "talim" }, sofra: { yer: "anne", bas: 1140, son: 1170 }, carsi: { sekme: "carsi" },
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
// görev kartının resmi: işin yapılacağı yer
hooks.gorevYer = id => { const y = typeof IS[id] === "function" ? IS[id]() : IS[id]; return !y ? "avlu" : y.sekme === "carsi" ? "carsi" : y.sekme ? "bahce" : y.yer; };
hooks.gorevGit = id => {
  const y = typeof IS[id] === "function" ? IS[id]() : IS[id];
  if (!y || S.p.state !== "uyanik" || R.gec || R.travelling || R.spend) return "";
  const b = (act, arg, t, ana) => `<button type="button" class="b s gg${ana ? " main" : ""}" data-act="${act}" data-arg="${arg}">${esc(t)}</button>`;
  if (y.sekme) return b("tab", y.sekme, _t("Git"), 1);
  const m = vakit(y);
  if (m < 0) return `<em class="gg-yarin">${esc(_t("Yarın"))}</em>`;
  return m === mod() ? b("go", y.yer, S.p.loc === y.yer ? _t("İçeri gir") : _t("Git"), 1) : `<em class="gg-yarin">🕗 ${fmtTime(m)}</em>`;
};
