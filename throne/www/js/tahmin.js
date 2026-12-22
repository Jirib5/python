// Kararın öngörüsü (1.61): her seçenek devletin bir kopyasında denenir, sonucu düğmenin üstünde simge ve okla görünür.
// Asıl kayda dokunulmaz: denemeden sonra kayıt eski hâliyle karşılaştırılır, kayan bir şey varsa yerine konur.
import { _t } from "./i18n.js";
import { olc } from "./karar.js";
import { scaledCost, whoName } from "./court.js";
import { COUNTRIES } from "./world.js";

const AD = { gold: _t("Hazine"), nizam: _t("Nizam"), halk: _t("Halk"), pres: _t("Şan"), ocak: _t("Yeniçeri"), ordu: _t("Ordu"), reaya: _t("Köylü"), esnaf: _t("Esnaf"), ulema: _t("Ulema"), asker: _t("Asker"), saray: _t("Saray") };
// bir okun ağırlığı: bu kadar değişim bir ok, iki katından çoğu iki, beş katından çoğu üç
const BIR = { nizam: 1, halk: 1.2, pres: 2, ocak: 2, reaya: 2, esnaf: 2, ulema: 2, asker: 2, saray: 2, sad: 3, rel: 5 };
function kopar(g) {
  const C = g.court, o = { ...olc(g) }, K = C.adl && C.adl.k; if (K) for (const k in K) o[k] = K[k] + ((C.adl.mod || {})[k] || 0);
  const p = {}; for (const id in C.p) { const P = C.p[id]; if (P && P.alive !== false && !P.sultan) p[id] = (P.sad || 0) + ((P.guv == null ? 50 : P.guv) + (P.say == null ? 50 : P.say) + (P.sev == null ? 50 : P.sev)) / 3; }
  return { o, p, w: g.c.osm.wars.slice(), rel: { ...g.c.osm.rel } };
}
// kayıt denemeden etkilendiyse yerinde düzeltilir (nesne kimlikleri korunur)
function onar(a, b) {
  let n = 0;
  for (const k of Object.keys(a)) if (!(k in b)) { delete a[k]; n++; }
  if (Array.isArray(a) && a.length !== b.length) { a.length = b.length; n++; }
  for (const k of Object.keys(b)) { const x = a[k], y = b[k]; if (Object.is(x, y)) continue; if (x && y && typeof x === "object" && typeof y === "object" && Array.isArray(x) === Array.isArray(y)) n += onar(x, y); else { a[k] = y; n++; } }
  return n;
}
function dene(g, a, c, ok) {
  const k = structuredClone(g); if (c.cost) k.c.osm.gold -= scaledCost(k, c.cost);
  let r = c.fx(k, ok); if (c.fx2) c.fx2(k); if (typeof r === "string" || !r) r = {};
  const b = kopar(k), L = [];
  for (const q in AD) if (a.o[q] != null && b.o[q] != null) { const d = b.o[q] - a.o[q], bir = q === "gold" ? Math.max(4, Math.abs(a.o.gold) * 0.04) : q === "ordu" ? 800 : BIR[q]; if (Math.abs(d) >= bir * 0.45) L.push({ k: q, ad: AD[q], v: d / bir }); }
  let kisi = null; for (const id in a.p) if (b.p[id] != null) { const v = (b.p[id] - a.p[id]) / BIR.sad; if (Math.abs(v) >= 0.9 && (!kisi || Math.abs(v) > Math.abs(kisi.v))) kisi = { k: "p:" + id, ad: whoName(g, id), v }; } if (kisi) L.push(kisi);
  let ulke = null; for (const id in b.rel) { const v = (b.rel[id] - (a.rel[id] || 0)) / BIR.rel; if (COUNTRIES[id] && Math.abs(v) >= 0.6 && (!ulke || Math.abs(v) > Math.abs(ulke.v))) ulke = { k: "u:" + id, ad: COUNTRIES[id].short, v }; } if (ulke) L.push(ulke);
  if (b.w.some(x => !a.w.includes(x))) L.push({ k: "savas", ad: _t("Savaş"), v: -9, yalin: 1 }); else if (a.w.some(x => !b.w.includes(x))) L.push({ k: "baris", ad: _t("Barış"), v: 9, yalin: 1 });
  if (r.died || r.gameover) L.push({ k: "olum", ad: _t("Ölüm tehlikesi"), v: -20, yalin: 1 });
  return L;
}
// üç denemede hep aynı yöne giden etkiler gösterilir; rastgele olanlar gösterilmez
function ortak(D) { return D[0].map(x => { const e = D.map(L => L.find(y => y.k === x.k)); return e.every(y => y && y.v > 0 === x.v > 0) ? { ...x, v: e.reduce((t, y) => t + y.v, 0) / e.length } : null; }).filter(Boolean).sort((x, y) => Math.abs(y.v) - Math.abs(x.v)).slice(0, 3); }
export const oyunMu = c => !!(c.oyun || c.sulh || c.top || c.kacis || "zehir" in c);
// Dönen: { iyi: [etki], kotu: [etki] | null, bos: hiç görünür etki yok }; denenemiyorsa null
export function tahmin(g, c) {
  if (!g || !g.court || !g.c || !g.c.osm || (c.fx && !c.fx.length) || oyunMu(c)) return null;
  if (!c.fx) return c.cost ? { iyi: [{ k: "gold", ad: AD.gold, v: -scaledCost(g, c.cost) / Math.max(4, Math.abs(g.c.osm.gold) * 0.04) }], kotu: null } : null;
  let once; try { once = structuredClone(g); } catch (e) { return null; }
  let R = null;
  try {
    const a = kopar(g), uc = ok => ortak([0, 1, 2].map(() => dene(g, a, c, ok)));
    R = { iyi: uc(true), kotu: c.chance != null ? uc(false) : null }; R.bos = !R.iyi.length && !(R.kotu && R.kotu.length);
  } catch (e) { R = null; }
  const n = onar(g, once); if (n && window.__tahmin) window.__tahmin.push([c.t, n]);
  return R;
}
export const okSay = v => Math.abs(v) >= 5 ? 3 : Math.abs(v) >= 2 ? 2 : 1;
