// Vekâlet (2.63): divandaki altı adam sırayla gelir ve küçük işleri padişahın yerine görür.
//  Kayıt g.court.el = { ac: [açılan kişiler], son: ay, yeni: "tanışılmamış kişi", oto: { kişi: 1 }, r: { kişi: { k: iş, ay } }, hep: { kişi: 1 } }.
//  Eski kayıtlarda (tahta çıkalı üç aydan çok olmuşsa) herkes baştan açıktır. Hiçbir özellik kilitli değildir: gelmemiş adama dokununca hemen çağrılır.
import { _t } from "./i18n.js";
import { monthIdx, diplo, atWar } from "./realm.js";
import { repay, inspect, drill, drillCost, scaledCost } from "./court.js";
import { mevsimAct, ensureMev } from "./mevsim.js";
import { ihsan, ihsanLock, ihsanCost, teftis, teftisLock, teftisCost } from "./adalet.js";
import { PROJ, projLock, projCost, startProj, ensurePad } from "./padisah.js";
import { haremAct } from "./harem.js";

const SIRA = ["para", "halk", "ordu", "sen", "yapi", "dunya"], ARA = 2;
export function vekil(g) {
  const C = g.court; if (!C.el) { const eski = monthIdx(g) - (C.culus ?? monthIdx(g)) > 3; C.el = { ac: eski ? [...SIRA] : [SIRA[0]], son: monthIdx(g), yeni: eski ? "" : SIRA[0], oto: { para: 1, halk: 1, ordu: 1, sen: 1 }, r: {}, hep: {} }; if (eski) for (const k of SIRA) C.el.hep[k] = 1; }
  return C.el;
}
export const acik = (g, id) => vekil(g).ac.includes(id);
export function kisiCagir(g, id) { const E = vekil(g); if (SIRA.includes(id) && !E.ac.includes(id)) { E.ac.push(id); E.son = monthIdx(g); } if (E.yeni === id) E.yeni = ""; }
export const otoCevir = (g, id) => { const E = vekil(g); E.oto[id] = E.oto[id] ? 0 : 1; return E.oto[id]; };
export const hepsiniAc = (g, id) => { vekil(g).hep[id] = 1; };

// Her kişinin küçük işleri: sırayla bakılır, ayda en çok biri yapılır. Hazinede bedelin altı katı yoksa para harcanmaz.
const var6 = (g, c) => g.c.osm.gold > c * 6, ok = r => r && !r.err;
const IS = {
  para: [
    ["borc", g => g.court.debt > 0 && g.c.osm.gold > g.court.debt * 2 && !repay(g)],
    ["ekmek", g => ensureMev(g).ambar < 4 && var6(g, scaledCost(g, 10)) && ok(mevsimAct(g, "misir"))],
    ["carsi", g => g.court.rusvet >= 25 && var6(g, scaledCost(g, 2)) && ok(inspect(g))]],
  halk: [
    ["kadilar", g => g.court.rusvet >= 40 && !teftisLock(g) && var6(g, teftisCost(g)) && ok(teftis(g))],
    ["kese", g => { const K = g.court.adl && g.court.adl.k; if (!K || ihsanLock(g) || !var6(g, ihsanCost(g))) return false; const k = Object.keys(K).sort((a, b) => K[a] - K[b])[0]; return K[k] < 40 && ok(ihsan(g, k)); }]],
  ordu: [["talim", g => g.court.disiplin < 50 && var6(g, drillCost(g)) && !drill(g)]],
  sen: [["hediye", g => { const H = g.court.harem; return !!H && H.huzur < 45 && ok(haremAct(g, "ziyaret", H.haseki && H.haseki.alive ? "haseki" : "valide")); }]],
  yapi: [["temel", g => { if (ensurePad(g).work.length) return false; const x = PROJ.filter(p => !projLock(g, p.id)).sort((a, b) => a.cost - b.cost)[0]; return !!x && g.c.osm.gold > projCost(g, x.id) * 2 && !startProj(g, x.id); }]],
  dunya: [["elci", g => { const R = g.c.osm.rel || {}, c = Object.keys(R).filter(k => g.c[k] && !g.c[k].dead && !atWar(g, g.player, k) && R[k] < -10 && R[k] > -90).sort((a, b) => R[a] - R[b])[0]; return !!c && g.c.osm.gold > 200 && diplo(g, "gift", g.player, c).ok; }]],
};
const SOZ = { borc: () => _t("Borcun bir kısmını ödedim."), ekmek: () => _t("Mısır'dan buğday getirttim."), carsi: () => _t("Çarşıyı denetlettim."), kadilar: () => _t("Rüşvet yiyen kadıları görevden aldım."), kese: () => _t("Küskün olanlara kese dağıttım."), talim: () => _t("Ocağa talim yaptırdım."), hediye: () => _t("Ailenle seni buluşturdum."), temel: () => _t("Yeni bir yapının temelini attım."), elci: () => _t("Dargın komşuya hediye yolladım.") };
const VAAT = { para: () => _t("Borcu öder, çarşıyı denetler, buğday alır"), halk: () => _t("Davalara kadılar bakar, küskünlere kese gider"), ordu: () => _t("Düzen bozulunca talim yaptırır"), sen: () => _t("Aileni ihmal ettirmez"), yapi: () => _t("Para bolsa yeni yapıya başlar"), dunya: () => _t("Dargın komşulara hediye yollar") };
export const otoSoz = (g, id) => { const E = vekil(g), r = E.oto[id] && E.r[id]; return r && SOZ[r.k] && monthIdx(g) - r.ay < 6 ? SOZ[r.k]() : VAAT[id](); };

export function vekilMonth(g) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return; const E = vekil(g), now = monthIdx(g);
  if (E.son > now) E.son = now;
  if (E.ac.length < SIRA.length && now - E.son >= (E.yeni ? ARA * 3 : ARA)) {
    const kalan = SIRA.filter(k => !E.ac.includes(k)), k = g.c.osm.wars.length && kalan.includes("ordu") ? "ordu" : kalan[0]; E.ac.push(k); E.yeni = k; E.son = now;
  }
  for (const id of SIRA) { if (!E.oto[id] || (E.r[id] && now - E.r[id].ay < 2 && now >= E.r[id].ay)) continue; for (const [k, f] of IS[id]) if (f(g)) { E.r[id] = { k, ay: now }; break; } }
}
