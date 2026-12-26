// Yapılacaklar (1.23): saltanatta ilgi bekleyen işler tek listede; satıra dokununca ilgili pencere açılır.
import { sifreVar } from "./sifre.js";
import { surekVar, surekBedel } from "./surek.js";
import { kanatVar, kanatBedel } from "./kanat.js";
import { dumenVar } from "./dumen.js";
import { lagimVar } from "./lagim.js";
import { sarnicVar, lanetVar } from "./yerebatan.js";
import { casusVar, casusBedel } from "./casus.js";
import { mahyaVar, mahyaBedel } from "./mahya.js";
import { fisekVar, fisekBedel } from "./fisek.js";
import { devranAcil } from "./devran.js";
import { golgeAcil } from "./golgevezir.js";
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { income, upkeep, monthIdx, fmtN } from "./realm.js";
import { TECH } from "./devlet.js";
import { kilit } from "./taraf.js";
import { alivePashas, whoName, techLock, techCost, reignMonths, atolyeBedel, silahLock, silahBedel } from "./court.js";
import { ATOLYE, SILAH, AT_MAX, HANGI, atolyeEksik, kademe } from "./atolye.js";
import { PROJ, MAX_WORKS, projLock, projCost, seferTargets, seferArmies, cruiseSeason, cruiseFleets, ensurePad } from "./padisah.js";
import { vazifeList } from "./vazife.js";
import { kaziFirsat } from "./kazi.js";
import { kulFirsat } from "./kulsayfa.js";
import { tatOynanir, tatK } from "./tatbikat.js";

const VAZIFE_YER = { hazine: "finance", nizam: "halk", huzur: "eyalet", dava: "halk", elci: "elci", sefer: "sefer", fetih: "harita", deniz: "fleet", yapi: "hassa", ambar: "mevsim", ocak: "ocak", enderun: "enderun" };

// Dönen: { acil: [...], firsat: [...], vazife: [...] }; her iş { i, t, act }
export function ajanda(g) {
  const C = g.court, k = g.c[g.player], acil = [], firsat = [];
  if (!C || !k) return { acil, firsat, vazife: [] };
  const P = ensurePad(g), net = income(g, g.player) - upkeep(g, g.player);
  if (net < 0) acil.push({ i: "💰", t: k.gold > 0 ? _t`Hazine her ay ${fmtN(-net)} bin altın eriyor` : _t("Hazine boş ve açık veriyor"), act: "finance" });
  if (k.wars.length && !P.sefer && seferTargets(g).length && seferArmies(g).length) acil.push({ i: "⚔", t: _t("Savaş sürüyor ama sefer hedefi seçilmedi"), act: "sefer" });
  { const d = golgeAcil(g); if (d) acil.push({ i: "👁", t: d, act: "court-tam" }); }
  { const d = devranAcil(g); if (d) acil.push({ i: "🚩", t: d, act: "sefer" }); }
  if (C.nizam < 35) acil.push({ i: "📉", t: _t`Nizam düşük: ${Math.round(C.nizam)}`, act: "halk" });
  if (C.disiplin < 35) acil.push({ i: "🛡", t: _t("Yeniçeri Ocağı kızgın"), act: "ocak" });
  if (k.unrest > 0.25) acil.push({ i: "🔥", t: _t("Taşrada huzursuzluk büyüyor"), act: "eyalet" });
  if (P.work.some(w => w.stall)) acil.push({ i: "🧱", t: _t("Bir inşaat durdu"), act: "hassa" });
  if (C.sehzade && C.harem && C.harem.huzur != null && C.harem.huzur < 30) acil.push({ i: "🌙", t: _t("Haremde huzur bozuldu"), act: "harem" });
  const kus = alivePashas(g).filter(id => C.p[id].sad < 30);
  if (kus.length) acil.push({ i: "📜", t: _t`Sana küskün: ${kus.slice(0, 2).map(id => whoName(g, id)).join(", ")}`, act: "court" });
  if (C.mev && C.mev.ambar < 5) acil.push({ i: "🌾", t: _t`Ambarda ${Math.max(0, Math.round(C.mev.ambar))} aylık zahire kaldı`, act: "mevsim" });
  if (lanetVar(g) && k.gold >= C.yb.lanet.bed) acil.push({ i: "🐍", t: _t`Medusa'nın laneti sürüyor. Altını geri ver (${C.yb.lanet.bed})`, act: "lanet" });
  if (C.end && C.end.kaf) acil.push({ i: "🎓", t: _t("Enderun kapısında yeni oğlanlar bekliyor"), act: "enderun" });
  if (sifreVar(g)) acil.push({ i: "🗝", t: _t("Casustan şifreli mektup var"), act: "ist" });
  // fırsatlar: hazine rahatken yapılabilecekler
  if (casusVar(g) && k.gold >= casusBedel(g)) firsat.push({ i: "🌘", t: _t("Düşman ordugâhına casus sal"), act: "casus" });
  if (lagimVar(g)) firsat.unshift({ i: "⛏", t: _t("Surun altına lağım kaz"), act: "lagim" });
  if (dumenVar(g)) firsat.push({ i: "🏴", t: _t("Sisin içinde Kara Kadırgayı kovala"), act: "dumen" });
  if (mahyaVar(g) && k.gold >= mahyaBedel(g)) firsat.push({ i: "🕯", t: _t("Ramazan gecesi mahya yak"), act: "mahya" });
  if (fisekVar(g) && k.gold >= fisekBedel(g) * 3) firsat.push({ i: "🕯", t: _t("Yaz gecesi: Haliç'te fişek attır"), act: "fisek" });
  if (kanatVar(g) && k.gold >= kanatBedel(g)) firsat.push({ i: "🦅", t: _t`Kartal kanadıyla Galata'dan uç (${fmtN(kanatBedel(g))})`, act: "kanat" });
  if (sarnicVar(g)) firsat.push({ i: "🛶", t: _t("Gece gizlice Yerebatan'a in"), act: "sarnic" });
  if (surekVar(g) && k.gold >= surekBedel(g)) firsat.push({ i: "🦌", t: _t("Edirne'de sürek avına çık"), act: "surek" });
  if (C.sehzade && reignMonths(g) >= 3 && monthIdx(g) - ((C.ah && C.ah.tebdil) ?? -99) >= 6) firsat.push({ i: "🏮", t: _t("Kılık değiştirip şehre in"), act: "tebdil" });
  const rahat = k.gold - Math.max(0, -net) * 6;
  const tek = Object.keys(TECH).find(id => !techLock(g, id) && techCost(g, id) > 0 && techCost(g, id) <= rahat * 0.5);
  if (tek) firsat.push({ i: "🔧", t: _t`Cebehanede geliştirme yapılabilir (${techCost(g, tek)} bin altın)`, act: "tech" });
  // atölye küçükse büyüt, fırın yetiyorsa yeni silah yap (atolye.js)
  const at = Object.keys(HANGI).filter(t => atolyeEksik(g, t) && (g.court.tech[t] || 0) < TECH[t].max).map(t => HANGI[t]).find(a => kademe(g, a) < AT_MAX && atolyeBedel(g, a) <= rahat * 0.5);
  if (at) firsat.push({ i: "🔨", t: _t`${ATOLYE[at].buyut()} (${atolyeBedel(g, at)} bin altın): yeni işler açılır`, act: "tech" });
  const sl = SILAH.find(q => !silahLock(g, q.id) && silahBedel(g, q.id) <= rahat * 0.5);
  if (sl) firsat.push({ i: "🔧", t: _t`Fırın yeni bir silah yapabilir: ${sl.n()} (${silahBedel(g, sl.id)} bin altın)`, act: "tech" });
  if (P.work.length < MAX_WORKS && !kilit(g, "eser")) {
    const X = PROJ.filter(x => P.done[x.id] == null && !P.work.some(w => w.id === x.id) && !projLock(g, x.id) && projCost(g, x.id) <= rahat * 0.6)[0];
    if (X) firsat.push({ i: "🏗", t: _t`Mimarlar boşta: ${X.n()} başlatılabilir`, act: "hassa" });
  }
  { const kz = kaziFirsat(g); if (kz) firsat.push({ i: "⛏", t: kz, act: "kazi" }); const kf = !kilit(g, "eser") && kulFirsat(g); if (kf) firsat.push({ i: "🕌", t: kf, act: "kul" }); if (!k.wars.length && !P.sefer && tatOynanir(g) && tatK(g).ust < 5) firsat.push({ i: "⚔", t: _t("Kum masasında bir paşayla tatbikat yap"), act: "sefer" }); }
  if (!P.cruise && cruiseSeason(g) && cruiseFleets(g).length) firsat.push({ i: "⛵", t: _t("Deniz mevsimi: donanma sefere çıkabilir"), act: "fleet" });
  const vazife = vazifeList(g).map(x => ({ i: x.ok ? "✓" : "○", t: x.t, ok: x.ok, p: x.p, od: x.od, act: VAZIFE_YER[x.k] || "finance" }));
  return { acil, firsat, vazife };
}

export function ajandaHtml(g) {
  const A = ajanda(g);
  const satir = x => `<button type="button" class="aj-s${x.ok ? " ok" : ""}" data-aj="${x.act}"${x.ok ? " disabled" : ""}><i>${x.i}</i><span>${esc(x.t)}</span>${x.ok ? "" : "<em>›</em>"}</button>`;
  const bolum = (ad, l, cls = "") => l.length ? `<section class="aj-b ${cls}"><h3>${esc(ad)}</h3>${l.map(satir).join("")}</section>` : "";
  const sol = (A.acil.length ? bolum(_t("Bekleyen işler"), A.acil, "acil") : `<p class="aj-yok">✓ ${esc(_t("Bekleyen acil iş yok."))}</p>`) + bolum(_t("Şimdi yapılabilir"), A.firsat);
  return `<div class="aj"><div>${sol}</div><div>${bolum(_t`${g.y} yılının vazifeleri`, A.vazife)}</div></div>`;
}
