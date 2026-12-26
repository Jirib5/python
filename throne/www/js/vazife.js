// Saltanat vazifeleri (0.63.0): her yılın başında devletin hâline göre üç vazife çıkar.
// Yıl içinde yerine getirilen vazife şan ve küçük bir ödül getirir; yapılamayan yıl sonunda düşer.
// Sayaçlar başka modüllerin durumundan okunur (adl.n, elc.gonder, pad.seferW, pad.done, end.grads, stats).
import { _t } from "./i18n.js";
import { monthIdx, logEv, fmtN } from "./realm.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { kilit } from "./taraf.js";
import { esc, clamp } from "./util.js";

const pick = a => a[Math.floor(Math.random() * a.length)];
const nDone = C => Object.keys((C.pad && C.pad.done) || {}).length;
const nGrad = C => ((C.end && C.end.grads) || []).length;

// her vazife: ok(g) çıkabilir mi, mk(g) hedefini kurar, test(g, v) tamam mı, t(v) metni, rw ödülü
const POOL = {
  hazine: {
    ok: g => true,
    mk: g => ({ to: Math.round(g.c.osm.gold + scaledCost(g, 60)) }),
    test: (g, v) => g.c.osm.gold >= v.to,
    t: v => _t`Hazineyi doldur: ${fmtN(v.to)} bin altın`,
    rw: g => { fx.pres(g, 3); g.court.nizam = clamp(g.court.nizam + 1, 0, 100); },
  },
  nizam: {
    ok: g => g.court.nizam < 84,
    mk: g => ({ to: Math.min(90, Math.round(g.court.nizam) + 6) }),
    test: (g, v) => g.court.nizam >= v.to,
    t: v => _t`Devlet nizamını yükselt: en az ${v.to}`,
    rw: g => { fx.pres(g, 4); },
  },
  huzur: {
    ok: g => g.c.osm.unrest > 0.06,
    mk: g => ({ to: Math.max(0.02, Math.round(g.c.osm.unrest * 50) / 100) }),
    test: (g, v) => g.c.osm.unrest <= v.to,
    t: v => _t`Huzursuzluğu bastır: en çok %${Math.round(v.to * 100)}`,
    rw: g => { fx.pres(g, 3); fx.gold(g, 20); },
  },
  dava: {
    ok: g => !!g.court.adl,
    mk: g => ({ b: g.court.adl.n || 0, n: 3 }),
    test: (g, v) => (g.court.adl.n || 0) - v.b >= v.n,
    t: v => _t`Divan-ı Hümayun'da ${v.n} davaya bak`,
    rw: g => { fx.pres(g, 2); if (g.court.adl) g.court.adl.v = clamp(g.court.adl.v + 2, 0, 100); },
  },
  elci: {
    ok: g => !!g.court.elc,
    mk: g => ({ b: g.court.elc.gonder || -99 }),
    test: (g, v) => (g.court.elc.gonder || -99) > v.b,
    t: () => _t("Yabancı bir saraya elçi gönder"),
    rw: g => { fx.pres(g, 3); },
  },
  sefer: {
    ok: g => g.c.osm.wars.length > 0,
    mk: g => ({ b: (g.court.pad && g.court.pad.seferW) || 0, w: g.stats.won }),
    test: (g, v) => ((g.court.pad && g.court.pad.seferW) || 0) > v.b || g.stats.won > v.w,
    t: () => _t("Bir meydan savaşı ya da sefer kazan"),
    rw: g => { fx.pres(g, 5); fx.mor(g, 0.05); },
  },
  fetih: {
    ok: g => g.c.osm.wars.length > 0,
    mk: g => ({ b: g.stats.taken }),
    test: (g, v) => g.stats.taken > v.b,
    t: () => _t("Düşmandan bir şehir al"),
    rw: g => { fx.pres(g, 6); },
  },
  deniz: {
    ok: g => g.c.osm.wars.length > 0 && (g.fleets || []).some(f => f.o === "osm"),
    mk: g => ({ b: g.stats.navWon }),
    test: (g, v) => g.stats.navWon > v.b,
    t: () => _t("Denizde bir zafer kazan"),
    rw: g => { fx.pres(g, 5); },
  },
  yapi: {
    ok: g => !!g.court.pad && !kilit(g, "eser"),
    mk: g => ({ b: nDone(g.court) }),
    test: (g, v) => nDone(g.court) > v.b,
    t: () => _t("Hassa Mimarları'na bir yapıyı bitirt"),
    rw: g => { fx.pres(g, 4); g.court.nizam = clamp(g.court.nizam + 1, 0, 100); },
  },
  ambar: {
    ok: g => !!g.court.mev && g.court.mev.ambar < 14,
    mk: g => ({ to: Math.min(18, Math.round(g.court.mev.ambar) + 4) }),
    test: (g, v) => g.court.mev.ambar >= v.to,
    t: v => _t`İstanbul ambarlarını doldur: ${v.to} aylık zahire`,
    rw: g => { fx.pres(g, 2); fx.unrest(g, -0.02); },
  },
  ocak: {
    ok: g => g.court.disiplin < 72,
    mk: g => ({ to: Math.min(85, Math.round(g.court.disiplin) + 10) }),
    test: (g, v) => g.court.disiplin >= v.to,
    t: v => _t`Yeniçeri disiplinini yükselt: en az ${v.to}`,
    rw: g => { fx.pres(g, 2); fx.mor(g, 0.04); },
  },
  enderun: {
    ok: g => !!g.court.end && g.court.end.pupils.some(p => p.prog >= 30),
    mk: g => ({ b: nGrad(g.court) }),
    test: (g, v) => nGrad(g.court) > v.b,
    t: () => _t("Enderun'dan bir vezir yetiştir"),
    rw: g => { fx.pres(g, 2); fx.allSad(g, 2); },
  },
};

export function ensureVz(g) {
  const C = g.court; if (!C) return null;
  if (!C.vz) C.vz = { y: 0, list: [], ok: 0, fail: 0, hist: [] };
  return C.vz;
}
function deal(g) {
  const V = ensureVz(g), ids = Object.keys(POOL).filter(k => { try { return POOL[k].ok(g); } catch (e) { return false; } });
  const mil = ids.filter(k => ["sefer", "fetih", "deniz"].includes(k)), civ = ids.filter(k => !mil.includes(k)).sort(() => Math.random() - 0.5);
  const out = mil.length ? [pick(mil)] : [];   // savaştaysa bir askerî vazife öne çıkar
  for (const k of civ) if (out.length < 3) out.push(k);
  V.y = g.y; V.list = out.map(k => ({ k, v: POOL[k].mk(g), st: 0 }));
}
export function vazifeMonth(g, R) {
  const V = ensureVz(g); if (!V) return;
  if (V.y !== g.y) {
    // geçen yılın düşen vazifeleri
    const miss = V.list.filter(x => !x.st);
    if (V.y && V.list.length) { V.fail += miss.length; V.hist.unshift({ y: V.y, ok: V.list.length - miss.length, n: V.list.length }); V.hist = V.hist.slice(0, 6); }
    if (V.y && miss.length === V.list.length && V.list.length) { fx.pres(g, -2); logEv(g, _t("Vazifeler yarım kaldı"), _t`${V.y} yılının saltanat vazifelerinden hiçbiri yapılamadı. Divanda fısıltılar başladı.`, "olay", ["osm"]); }
    deal(g);
    return;
  }
  for (const x of V.list) {
    if (x.st) continue;
    let ok = false; try { ok = POOL[x.k].test(g, x.v); } catch (e) { ok = false; }
    if (!ok) continue;
    x.st = monthIdx(g); V.ok++;
    POOL[x.k].rw(g);
    logEv(g, _t("Saltanat vazifesi"), _t`Yerine getirildi: ${POOL[x.k].t(x.v)}.`, "olay", ["osm"]);
    if (V.list.every(y => y.st)) { fx.pres(g, 3); fx.gold(g, 30); logEv(g, _t("Bütün vazifeler tamam"), _t`${g.y} yılının bütün saltanat vazifeleri yerine getirildi. Divan padişahına dua etti; hazineye bağışlar geldi.`, "olay", ["osm"]); }
  }
}
export function vazifeHtml(g) {
  const V = ensureVz(g); if (!V) return "";
  if (V.y !== g.y || !V.list.length) deal(g);
  const rows = V.list.map(x => `<li class="${x.st ? "ok" : ""}">${x.st ? "✓" : "○"} ${esc(POOL[x.k].t(x.v))}</li>`).join("");
  const done = V.list.filter(x => x.st).length;
  return `<div class="rw-pal rw-vz"><b>${esc(_t`${g.y} yılının vazifeleri`)}</b><small>${esc(_t`${done} / ${V.list.length} tamam · toplam ${V.ok} vazife`)}</small><ul>${rows}</ul><p>${esc(_t("Her vazife şan getirir; üçü birden yapılırsa hazineye bağış da gelir. Yapılamayan vazife yıl sonunda düşer."))}</p></div>`;
}
// karttaki çubuk (2.47): ne kadar yaklaşıldı, bitince kaç şan gelir (rw ile aynı sayılar)
const SAN = { hazine: 3, nizam: 4, huzur: 3, dava: 2, elci: 3, sefer: 5, fetih: 6, deniz: 5, yapi: 4, ambar: 2, ocak: 2, enderun: 2 };
const oran = (g, x) => { const C = g.court, v = x.v, k = g.c.osm, n = { hazine: () => k.gold / v.to, nizam: () => C.nizam / v.to, huzur: () => v.to / Math.max(0.01, k.unrest), dava: () => ((C.adl.n || 0) - v.b) / v.n, ambar: () => C.mev.ambar / v.to, ocak: () => C.disiplin / v.to }[x.k]; try { return n ? clamp(n() || 0, 0, 0.99) : 0; } catch (e) { return 0; } };
export const vazifeBagis = g => scaledCost(g, 30);   // üçü birden bitince hazineye gelen
export function vazifeList(g) {
  const V = ensureVz(g); if (!V) return [];
  if (V.y !== g.y || !V.list.length) deal(g);
  return V.list.map(x => ({ k: x.k, t: POOL[x.k].t(x.v), ok: !!x.st, p: x.st ? 1 : oran(g, x), od: SAN[x.k] }));
}
export const vazifeOk = g => (g && g.court && g.court.vz && g.court.vz.ok) || 0;
