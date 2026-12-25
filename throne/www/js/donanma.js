// Donanma bakımı (1.02.0). Kerem Kaya'nın 100 fikrinden 41, 42, 48 ve 49.
//  Gövde: oyuncunun her donanmasının gövdesi (f.gov, 0-100). Denizde ve kışın limansız yıpranır; tersaneli limanda
//   kereste ve zift harcayarak onarılır. Çürük gövde deniz gücünü düşürür, fırtınada gemi batırır.
//  Kürekçi: kadırgalar kürekle yürür. Kürek ehli (C.dn.kur, 0-100) esir, mahkûm ya da ücretli azap ve leventlerle dolar.
//  Tersane tedariki: kereste ve zift (C.dn.ted, 0-100). Kızaktaki gemiler ve onarım bundan yer; azalınca kızaklar durur.
//  Fırtına rotası: Akdeniz seferine çıkarken kaptan-ı derya rota sorar: kıyı boyunca, açık deniz ya da erken dönüş.
// Durum G.court.dn; aylık işler donanmaMonth, kart donanmaHtml, gemi kartına gövde satırı govHtml.
import { kis } from "./meclikis.js";
import { sira } from "./varyant.js";
import { KUREK } from "./varyant2.js";
import { _t } from "./i18n.js";
import { kapali, satir, bedel } from "./pano.js";
import { monthIdx, logEv, hooksR, atWar, GEO } from "./realm.js";
import { courtFx as fx, scaledCost, grow } from "./court.js";
import { esc, clamp } from "./util.js";
import { usAdd } from "./kriz.js";

const roll = p => Math.random() < p;
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const mine = g => g.fleets.filter(f => f.o === g.player);
const cruise = g => g.court.pad && g.court.pad.cruise;
const allFleets = g => { const Q = cruise(g); return Q && Q.f ? [...mine(g), Q.f] : mine(g); };
const yardAt = (g, p) => g.owner[p] === g.player && GEO.isPort[p] && (p === "istanbul" || !!((g.court.bld[p] || {}).tersane));

export const KUR = {
  esir: { ic: "⛓", t: () => _t("Esir kürekçi"), d: () => _t("Savaş esirleri küreğe zincirlenir. Bedava; ama ancak savaş ve deniz zaferiyle dolar.") },
  mahkum: { ic: "⚖", t: () => _t("Kürek cezası"), d: () => _t("Kadılar suçluları küreğe mahkûm eder. Sürekli gelir; ama adalet sertleşir, halk söylenir.") },
  ucretli: { ic: "💰", t: () => _t("Azap ve levent"), d: () => _t("Ücretli kürekçi ve deniz askeri. Gönüllü kol iyi çeker; her ay hazineden para gider.") },
};
export const ROTA = {
  kiyi: { ic: "🏝", t: () => _t("Kıyı boyunca") },
  acik: { ic: "🌊", t: () => _t("Açık deniz") },
  erken: { ic: "⚓", t: () => _t("Erken dönüş") },
};

export function ensureDn(g) {
  const C = g.court; if (!C) return null;
  if (!C.dn) C.dn = { kur: 85, ted: 60, us: "esir", next: monthIdx(g) + 4, last: {}, warned: 0 };
  return C.dn;
}
// yeni gemiler tam gövdeyle gelir: gemi sayısı arttıysa gövde ortalaması yükselir
function syncGov(f) {
  if (f.gov == null) { f.gov = 90; f.gn = f.n; return; }
  if (f.gn != null && f.n > f.gn) f.gov = (f.gov * f.gn + 100 * (f.n - f.gn)) / f.n;
  f.gn = f.n;
}
export const avgGov = g => { const L = allFleets(g); const n = L.reduce((t, f) => t + f.n, 0); return n ? L.reduce((t, f) => t + (f.gov == null ? 90 : f.gov) * f.n, 0) / n : 100; };
export const shipsTotal = g => allFleets(g).reduce((t, f) => t + f.n, 0);
export const navMul = (g, f) => { const D = g.court && g.court.dn; if (!D || f.o !== g.player) return 1; const gov = f.gov == null ? 90 : f.gov; return (0.6 + 0.4 * gov / 100) * (0.7 + 0.3 * D.kur / 100); };

// ------------------------------------------------------------ sahneler
function kurScene(g, D) {
  const v = sira(g, "kurek", KUREK.length + 1); if (v) return { bg: "divan", who: [g.court.kaptan || "ktersane"], ...KUREK[v - 1](g, D) };
  const set = (k, t, extra) => g => { D.us = k; if (extra) extra(g); return t; };
  return { bg: "divan", t: _t("Kürek ehli eksik"), who: [g.court.kaptan],
    x: _t`Kaptan-ı derya Divan'a geldi: kadırgaların kürek sıraları yarı boş. Kürek ehli yüzde ${Math.round(D.kur)}. "Kürekçi olmadan kadırga tahta yığınıdır" diyor. Nereden bulalım?`,
    ch: [
      { t: _t("Esirleri küreğe zincirle"), main: true, fx: set("esir", _t("Esir pazarlarından ve kale zindanlarından kürekçi toplandı. Kölelerin iniltisi kadırgalardan eksik olmayacak."), g => { D.kur = clamp(D.kur + 8, 0, 100); usAdd(g, "sert", 1); }) },
      { t: _t("Kadılara yaz: suçlular küreğe"), fx: set("mahkum", _t("Ferman kadılara gitti: hırsız, kalpazan, eşkıya artık küreğe mahkûm. Kadırgalar dolacak; ama kadılar adaletin ağırlaştığını söylüyor."), g => { D.kur = clamp(D.kur + 12, 0, 100); adlMod(g, "reaya", -3); usAdd(g, "sert", 2); }) },
      { t: _t("Azap ve levent yaz, ücretini ver"), cost: 4, fx: set("ucretli", _t("Kıyı kasabalarında tellallar bağırdı: ulufe peşin, ganimette pay. Gönüllüler kürek başına geçiyor."), g => { D.kur = clamp(D.kur + 18, 0, 100); usAdd(g, "uzlas", 1); }) },
    ] };
}
function tedScene(g, D) {
  return { bg: "divan", t: _t("Tersanede kereste ve zift bitti"), ...kis(g, "tersane"), nes: "gemi",
    x: _t`Tersane emini haber gönderdi: kızaklarda gemiler yarım kaldı, kalafat için zift yok, kereste ambarı boş. Tedarik yüzde ${Math.round(D.ted)}. Karadeniz ormanları uzak, Venedik tüccarları pahalı.`,
    ch: [
      { t: _t("Karadeniz ormanlarına kesim fermanı"), cost: 3, main: true, fx: g => { D.ted = clamp(D.ted + 35, 0, 100); fx.unrest(g, 0.01, 6); return _t("Sinop ve Kastamonu'nun köylüleri baltaya çağrıldı. Tomruklar sallarla İstanbul'a inecek; köylü angaryadan şikâyetçi."); } },
      { t: _t("Venedik'ten zift ve kendir satın al"), cost: 7, fx: g => { D.ted = clamp(D.ted + 45, 0, 100); fx.rel(g, "ven", 5); return _t("Venedik balyosu sevindi; gemiler zift ve kendir dolu geldi. Hazine biraz daha hafifledi ama kızaklar yeniden işliyor."); } },
      { t: _t("Eldekiyle idare et"), fx: g => { D.ted = clamp(D.ted + 8, 0, 100); return _t("Eski gemilerin tahtaları sökülüp yenilerine kondu. Kızaklar yavaş da olsa işliyor."); } },
    ] };
}
function bakimScene(g, D) {
  const av = Math.round(avgGov(g));
  return { bg: "divan", t: _t("Gemiler çürüyor"), who: [g.court.kaptan],
    x: _t`Tersane emini kalafat raporunu okudu: donanmanın gövdeleri ortalama yüzde ${av} sağlam. Kurtlar tahtayı yemiş, bazı kadırgalar limanda bile su alıyor. Yamamak mı, yenisini yapmak mı?`,
    ch: [
      { t: _t("Hepsini kızağa çek, baştan kalafatla"), cost: 6, main: true, fx: g => { let n = 0; for (const f of mine(g)) if (yardAt(g, f.p) && !f.path) { f.gov = clamp(f.gov + 45, 0, 100); n++; } D.ted = clamp(D.ted - 20, 0, 100); return n ? _t("Gemiler kızaklara çekildi; marangozlar ve kalafatçılar bütün kış çalışacak. Bahara donanma yeni gibi olacak.") : _t("Tersanede onarılacak donanma yoktu; para kalafatçıların cebinde kaldı."); } },
      { t: _t("Çürükleri sök, yenisini yap"), fx: g => { let lost = 0; for (const f of mine(g)) { const k = Math.round(f.n * clamp((60 - f.gov) / 100, 0, 0.4)); if (k > 0) { f.n -= k; f.gn = f.n; lost += k; f.gov = clamp(f.gov + 20, 0, 100); } } g.fleets = g.fleets.filter(f => f.n > 0); grow(g, "sabir", 0.4); if (!lost) return _t("Sökülecek kadar çürük gemi çıkmadı; tersane emini gövdeleri bir kez daha gözden geçirdi."); return _t`${lost} çürük gemi söküldü; tahtası yenilerine kalacak. Donanma küçüldü ama kalanı sağlam. Yeni gemi siparişini Tersane'den ver.`; } },
      { t: _t("Yamayla idare et"), fx: g => { for (const f of mine(g)) f.gov = clamp(f.gov + 10, 0, 100); D.ted = clamp(D.ted - 6, 0, 100); return _t("Delikler yamandı, su alan yerler ziftlendi. Bir yaz daha dayanır; sonra bakarız."); } },
    ] };
}
function rotaScene(g, Q) {
  const late = g.m >= 6;
  return { bg: "divan", t: _t("Fırtına mevsiminden önce rota"), who: [g.court.kaptan],
    x: _t`Donanma ${Q.f.n} gemiyle demir aldı. Kaptan-ı derya haritayı açtı: ${late ? _t("Ağustos fırtınaları yaklaşıyor.") : _t("Yaz henüz başında.")} Kıyıyı izlersek limanlar yakın, ganimet az; açık denize çıkarsak tüccar gemileri bol, fırtına da.`,
    ch: [
      { t: _t("Kıyı boyunca, liman liman"), main: true, fx: g => { Q.rota = "kiyi"; grow(g, "sabir", 0.4); return _t("Donanma Mora ve Ege kıyılarını izleyecek; her akşam bir koya sığınacak."); } },
      { t: _t("Açık denize, Sicilya'ya kadar"), fx: g => { Q.rota = "acik"; grow(g, "cesaret", 0.5); usAdd(g, "sefer", 1); return _t("Yelkenler açıldı; donanma karayı gözden kaybetti. Ya büyük ganimet ya büyük fırtına."); } },
      { t: _t("Ağustos'tan önce dön"), fx: g => { Q.rota = "erken"; Q.left = Math.min(Q.left, 2); return _t("Kaptan-ı derya emri aldı: fırtına çıkmadan donanma Haliç'te olacak."); } },
    ] };
}

// ------------------------------------------------------------ aylık işler
export function donanmaMonth(g, R) {
  const C = g.court; if (!C) return;
  const D = ensureDn(g), now = monthIdx(g), winter = g.m >= 10 || g.m <= 2;
  if (!hooksR.fleetMul || !hooksR.fleetMul.__dn) { const base = hooksR.fleetMul; hooksR.fleetMul = (gg, f) => (base ? base(gg, f) : 1) * navMul(gg, f); hooksR.fleetMul.__dn = true; }
  const L = allFleets(g), Q = cruise(g);
  let ships = 0;
  for (const f of L) {
    syncGov(f); ships += f.n;
    const atSea = !!f.path || (Q && f === Q.f);
    let w = (atSea ? 1.6 : 0.5) * ((g.court.il && g.court.il.done && g.court.il.done.atlas != null) ? 0.85 : 1);
    if (winter && atSea) w *= 2;
    if (Q && f === Q.f && Q.rota === "kiyi") w *= 0.5;
    if (Q && f === Q.f && Q.rota === "acik") w *= 1.5;
    // tersaneli limanda bakım: kereste ve zift yer
    if (!atSea && yardAt(g, f.p) && f.gov < 100 && D.ted > 5) { const rep = Math.min(100 - f.gov, 6); f.gov += rep; D.ted = clamp(D.ted - rep * f.n / 400, 0, 100); w = 0; }
    f.gov = clamp(f.gov - w, 0, 100);
    // çürük gövde fırtınada batar
    if (f.gov < 30 && atSea && roll(0.25)) { const k = Math.max(1, Math.round(f.n * 0.05)); f.n -= k; f.gn = f.n; if (Q && f === Q.f) { Q.lost += k; Q.notes.push(_t`Çürük gövdeli ${k} gemi dalgalara dayanamadı.`); } else logEv(g, _t("Çürük gemiler battı"), _t`Gövdesi çürümüş ${k} gemi denizde su aldı ve battı.`, "savas", [g.player]); }
  }
  g.fleets = g.fleets.filter(f => f.n > 0);
  // açık deniz rotası: ek ganimet ve ek fırtına
  if (Q && Q.rota === "acik") {
    if (roll(0.45)) { const v = scaledCost(g, 2 + Math.random() * 3); g.c[g.player].gold += v; Q.loot += v; Q.notes.push(_t("Açık denizde zengin bir kervan gemisi yakalandı.")); }
    if (roll(g.m >= 7 ? 0.2 : 0.1)) { const k = Math.max(1, Math.round(Q.f.n * 0.05)); Q.f.n -= k; Q.lost += k; Q.f.gov = clamp(Q.f.gov - 8, 0, 100); Q.notes.push(_t`Açık denizde fırtına: ${k} gemi battı.`); }
  }
  // kürek ehli: donanma büyüdükçe ve denizde oldukça erir
  const need = ships / 120 + (Q ? 1.5 : 0) + 1;
  let gain = 0;
  if (D.us === "esir") { const war = Object.keys(g.c).some(c => c !== g.player && atWar(g, g.player, c)); gain = war ? 2.5 : 0.8; if (Q && Q.won) gain += 1; }
  else if (D.us === "mahkum") { gain = 2.5; if (roll(0.08)) adlMod(g, "reaya", -1); }
  else if (D.us === "ucretli") { gain = 3.2; fx.gold(g, -0.4); }
  D.kur = clamp(D.kur - need + gain, 0, 100);
  // kereste ve zift: kızaklar yer, ambar yavaş dolar
  const yard = C.pad ? C.pad.yard.length : 0;
  D.ted = clamp(D.ted + 2.2 + (g.owner.sinop === g.player ? 1 : 0) - yard * 0.9, 0, 100);
  if (D.ted < 8 && C.pad) for (const o of C.pad.yard) o.left = Math.min(o.tot, o.left + 1);   // kızaklar duruyor
  if (!R || !R.events) return;
  if (Q && Q.rota === undefined) { Q.rota = null; R.events.push({ court: rotaScene(g, Q) }); return; }
  if (now < D.next || !ships) return;
  const pick = (k, sc) => { D.last[k] = now; D.next = now + 5; R.events.push({ court: sc }); };
  const ok = k => !D.last[k] || now - D.last[k] >= 24;
  if (D.kur < 45 && ok("kur")) return pick("kur", kurScene(g, D));
  if (D.ted < 20 && (yard || avgGov(g) < 70) && ok("ted")) return pick("ted", tedScene(g, D));
  if (avgGov(g) < 50 && ok("bakim")) return pick("bakim", bakimScene(g, D));
}

// ------------------------------------------------------------ görünüm
export function donanmaHtml(g) {
  const D = g.court && g.court.dn; if (!D) return "";
  const av = avgGov(g);
  const now = monthIdx(g), hal = (v, a, b, c) => v >= 60 ? a : v >= 30 ? b : c;
  const b = (k, t, n, on) => `<button type="button" class="b s${on ? " main" : ""}" data-rw="dn" data-arg="${k}"${kapali(n)}>${t}</button>`;
  return `<div class="pn-satlar">`
    + satir("🪵", _t("Gemi gövdeleri"), `${Math.round(av)}/100 · ${hal(av, _t("sağlam"), _t("yıpranmış"), _t("çürüyor"))}`, b("kalafat", esc(_t("Kalafatla")) + bedel(scaledCost(g, 6)), av >= 85 ? _t("Gövdeler zaten sağlam.") : now - (D.kalAt ?? -99) < 12 && _t("Gemiler bu yıl kızağa çekildi.")), _t("Denizde yıpranır, tersaneli limanda yavaşça onarılır. Çürük gemi fırtınada batar."))
    + satir("🛢", _t("Kereste ve zift"), `${Math.round(D.ted)}/100 · ${D.ted < 8 ? _t("kızaklar duruyor") : hal(D.ted, _t("bol"), _t("azalıyor"), _t("yetmiyor"))}`, b("kereste", esc(_t("Satın al")) + bedel(scaledCost(g, 7)), D.ted >= 80 ? _t("Tersane ambarı zaten dolu.") : now - (D.kerAt ?? -99) < 6 && _t("Son sipariş daha yeni geldi.")), _t("Onarım ve yeni gemi bundan yer. Biterse kızaklar durur."))
    + satir("⚓", _t("Kürekçiler"), `${Math.round(D.kur)}/100 · ${hal(D.kur, _t("sıralar dolu"), _t("sıralar seyrek"), _t("sıralar boş"))}`, Object.keys(KUR).map(k => b("kur:" + k, esc(KUR[k].t()), "", D.us === k)).join(""), KUR[D.us].d())
    + `</div>`;
}
// Oyuncunun doğrudan buyruğu (1.25): sahne beklemeden kalafat, kereste ve kürekçi kaynağı
export function donanmaAct(g, arg) {
  const D = ensureDn(g), [k, v] = String(arg).split(":"), now = monthIdx(g), me = g.c[g.player]; if (!D) return {};
  const ode = c => { const n = scaledCost(g, c); if (me.gold < n) return false; me.gold -= n; return true; };
  if (k === "kur" && KUR[v]) { D.us = v; return { text: _t`Kürekçiler artık şuradan gelecek: ${KUR[v].t()}.` }; }
  if (k === "kalafat") {
    if (avgGov(g) >= 85) return { err: _t("Gövdeler zaten sağlam.") };
    if (now - (D.kalAt ?? -99) < 12) return { err: _t("Gemiler bu yıl kızağa çekildi.") };
    const L = mine(g).filter(f => yardAt(g, f.p) && !f.path); if (!L.length) return { err: _t("Tersaneli limanda onarılacak donanma yok.") };
    if (!ode(6)) return { err: _t("Hazine yetmiyor.") };
    for (const f of L) f.gov = clamp((f.gov == null ? 90 : f.gov) + 45, 0, 100); D.ted = clamp(D.ted - 20, 0, 100); D.kalAt = now;
    return { text: _t("Gemiler kızaklara çekildi; marangozlar ve kalafatçılar işe koyuldu.") };
  }
  if (k === "kereste") {
    if (D.ted >= 80) return { err: _t("Tersane ambarı zaten dolu.") };
    if (now - (D.kerAt ?? -99) < 6) return { err: _t("Son sipariş daha yeni geldi.") };
    if (!ode(7)) return { err: _t("Hazine yetmiyor.") };
    D.ted = clamp(D.ted + 45, 0, 100); D.kerAt = now;
    return { text: _t("Kereste, zift ve kendir yüklü gemiler Haliç'e girdi.") };
  }
  return {};
}
export const govHtml = (g, f) => g.court && g.court.dn && f.o === g.player ? ` · 🪵 ${Math.round(f.gov == null ? 90 : f.gov)}` : "";
export const _dnScenes = { kurScene, tedScene, bakimScene, rotaScene };
