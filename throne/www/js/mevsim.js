// Mevsim, hasat ve ambar, iklim olayları, akçe ve fiyatlar (0.41).
// Devletin ambarı aylarca yetecek zahireyi tutar; her ağustos hasat ambarı doldurur, her ay şehirler ve ordu yer.
// Kuraklık, çekirge, sel ve sert kış hasadı ve halkı vurur. Amerika gümüşü ve tağşiş fiyatları yükseltir.
import { _t, yuzde } from "./i18n.js";
import { monthIdx, logEv, incomeBase, ownedBy } from "./realm.js";
import { PROV } from "./world.js";
import { courtFx as fx, WHO_NAME, EXTRA_LOOKS, scaledCost, goldScale, T, alivePashas } from "./court.js";
import { kapali, satir, bedel } from "./pano.js";
import { esc, num1 } from "./util.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];

EXTRA_LOOKS.koylu = { full: true, age: 48, skin: "#b9805a", robe: "#6a5038", trim: "#8a7050", inner: "#d8c8a8", hat: "takke", cap: "#5a4030", mustache: true, beard: "#4a3a2a", beardLen: 0.5 };
WHO_NAME.koylu = _t("Köy kethüdası");

export const SEASON = [
  { id: "kis", t: _t("Kış"), x: _t("Yollar çamur, dağlar karlı. Düşman toprağında kışlayan ordu erir; denizde fırtına gemileri batırır; Mısır'dan gemi gelmez.") },
  { id: "bahar", t: _t("Bahar"), x: _t("Tarlalar sürülür, yollar açılır. Sefer mevsimi başlıyor; bahar yağmurları hasadı belirler.") },
  { id: "yaz", t: _t("Yaz"), x: _t("Sefer ve hasat mevsimi. Ekinler sararıyor; ağustosta harman kalkar ve ambar dolar.") },
  { id: "guz", t: _t("Güz"), x: _t("Ordular kışlağa döner, kervanlar son seferine çıkar. Ambarın kışa yetip yetmeyeceğini şimdi düşün.") },
];
export const seasonOf = m => SEASON[m === 11 || m <= 1 ? 0 : m <= 4 ? 1 : m <= 7 ? 2 : 3];
export const HASAT = {
  bereket: { t: _t("bereketli"), v: 16 }, iyi: { t: _t("iyi"), v: 14 }, orta: { t: _t("orta"), v: 12 }, kotu: { t: _t("kötü"), v: 8 }, kitlik: { t: _t("felaket"), v: 5 },
};
const HKEYS = ["bereket", "iyi", "orta", "kotu", "kitlik"];

export function ensureMev(g) {
  const C = g.court; if (!C) return null;
  if (!C.mev) C.mev = { ambar: 9, lvl: 0, hasat: null, kot: 0, iklim: null, nextIk: monthIdx(g) + 4, dag: -1, narh: false, ayar: 100, fiyat: 1 + Math.max(0, g.y - 1566) * 0.022, f12: [], tagT: C.flags.tagsis || 0, tasT: -99, ownTag: -99, last: [] };
  return C.mev;
}
export const ambarCap = M => 18 + M.lvl * 6;
export const ihtiyac = g => need(g);
const need = g => 1 + (g.c.osm.wars.length ? 0.3 : 0) + (g.armies.some(a => a.o === "osm" && g.owner[a.p] !== "osm") ? 0.2 : 0);
const A_ = g => g.court.adl;
const mod = (g, k, v) => { const A = A_(g); if (A) A.mod[k] = clamp(A.mod[k] + v, -30, 30); };
const adv = g => { const ps = alivePashas(g); const C = g.court; return C.sadr && ps.includes(C.sadr) ? C.sadr : ps[0]; };
const note = (g, t) => { const M = g.court.mev; M.last.unshift({ m: monthIdx(g), t }); if (M.last.length > 6) M.last.pop(); };

// ---------- iklim olayları
const IKLIM = {
  kuraklik: { mo: [3, 4, 5, 6], scene: g => ({ bg: "divan", t: _t("Kuraklık"), who: ["koylu", adv(g)].filter(Boolean),
    x: _t("Bahar geldi ama yağmur gelmedi. Anadolu'nun tarlaları çatlıyor, kuyular dibe vurdu. Köy kethüdaları divana koşuyor: bu gidişle harman yarı yarıya düşer."),
    adv: [["koylu", _t("Padişahım, ekin boy vermedi. Çocuklar şimdiden aç.")]],
    ch: [
      { t: _t("Ulemaya yağmur duasına çıkmalarını emret"), chance: g => clamp(0.3 + (g.court.ulema ? g.court.ulema.rel / 300 : 0.15), 0.2, 0.6), fx: (g, ok) => { mod(g, "ulema", 3); if (ok) { g.court.mev.kot = Math.max(0, g.court.mev.kot - 1); return _t("Musalla'da binlerce kişi el açtı. Üç gün sonra bulutlar toplandı; yağmur geç ama geldi."); } return _t("Dualar edildi, gökyüzü yine bulutsuz kaldı. Halk en azından padişahın derdine ortak olduğunu gördü."); } },
      { t: _t("Su yolları ve kuyular açtır"), cost: 15, fx: g => { g.court.mev.kot = Math.max(0, g.court.mev.kot - 0.6); mod(g, "reaya", 4); return _t("Mimarlar ve suyolcular köy köy dolaştı. Kuyular derinleşti, arklar açıldı. Harman tamamen kurtulmaz, ama çok daha az kayıp olur."); } },
      { t: _t("Allah'tan umut kesilmez, bekle"), fx: () => _t("Beklemeye karar verildi. Köylüler gökyüzüne bakıyor.") },
    ] }), fx: M => { M.kot += 1.5; } },
  cekirge: { mo: [4, 5, 6], scene: g => ({ bg: "divan", t: _t("Çekirge sürüleri"), who: ["koylu", adv(g)].filter(Boolean),
    x: _t("Güneyden kara bir bulut geldi: çekirge. Geçtiği tarlada yeşil bir yaprak kalmıyor. Köylüler davul çalıp ateş yakarak sürüyü kovmaya çalışıyor."),
    adv: [["koylu", _t("Bütün köyü tarlaya çıkardık ama yetmiyor. Asker gönderin, padişahım!")]],
    ch: [
      { t: _t("Sancak askerini ve köylüyü seferber et"), fx: g => { g.court.mev.kot += 0.5; mod(g, "reaya", -2); mod(g, "asker", -1); return _t("Sipahiler ve köylüler hendekler kazdı, sürüleri ateşe sürdü. Kayıp yarıya indi; ama herkes yorgun ve öfkeli."); } },
      { t: _t("Etkilenen köylerin öşrünü bu yıl affet"), cost: 12, fx: g => { g.court.mev.kot += 1; mod(g, "reaya", 6); return _t("Harman yine kötü olacak, ama köylü açlıkla vergi arasında kalmayacak."); } },
      { t: _t("Bu bir bela, geçer"), fx: g => { g.court.mev.kot += 1.4; mod(g, "reaya", -3); return _t("Sürü geçti. Ardında çıplak tarlalar kaldı."); } },
    ] }), fx: () => {} },
  sel: { mo: [2, 3, 4], scene: g => { const ps = ownedBy(g, "osm").filter(p => PROV[p] && PROV[p].inc >= 3); const p = pick(ps.length ? ps : ownedBy(g, "osm")); const n = PROV[p] ? PROV[p].name : p; return { bg: "divan", t: _t`Sel: ${n}`, who: ["koylu", adv(g)].filter(Boolean),
    x: _t`Erken eriyen karlar ve günlerce süren yağmur ırmakları taşırdı. ${n} ovasında köprüler yıkıldı, değirmenler sular altında, ambarların bir kısmı çürüdü.`,
    adv: [["koylu", _t("Evlerimiz çamur içinde. Tohumluk buğdayı bile su götürdü.")]],
    ch: [
      { t: _t("İmdat gönder: ekmek, kereste, tohumluk"), cost: 12, fx: g => { mod(g, "reaya", 5); g.court.mev.ambar = Math.max(0, g.court.mev.ambar - 1); return _t("Kervanlar yola çıktı. Köprüler bahara kadar yeniden kurulacak."); } },
      { t: _t("Bölgenin bir yıllık vergisini affet"), fx: g => { fx.gold(g, -8); mod(g, "reaya", 4); mod(g, "esnaf", 1); return _t("Ferman okundu: sel köylerinden bu yıl vergi alınmayacak."); } },
      { t: _t("Halk kendi başının çaresine baksın"), fx: g => { mod(g, "reaya", -5); fx.unrest(g, 0.02, 6); g.court.mev.ambar = Math.max(0, g.court.mev.ambar - 1.5); return _t("Yardım gelmedi. Köylerde \"padişah bizi unuttu\" deniyor."); } },
    ] }; }, fx: () => {} },
  sertkis: { mo: [11, 0, 1], scene: g => ({ bg: "gece", t: _t("Sert kış"), who: ["koylu", adv(g)].filter(Boolean),
    x: _t("Haliç dondu; İstanbul'a odun ve kömür gelmiyor. Fırınların önünde kuyruklar uzuyor, kurtlar köylere iniyor. Kışlaktaki askerler bile üşüyor."),
    adv: [["koylu", _t("Ahırda hayvan donuyor, ocakta yakacak yok. Bu kış çok can gidecek.")]],
    ch: [
      { t: _t("Devlet ambarından ekmek ve odun dağıt"), cost: 8, fx: g => { g.court.mev.ambar = Math.max(0, g.court.mev.ambar - 2); mod(g, "reaya", 6); mod(g, "esnaf", 2); return _t("Saray mutfaklarından ve ambarlardan şehre ekmek, ormanlardan odun taşındı. Kimse donmadı."); } },
      { t: _t("Narhı sıkı tut, vurgunculara ceza ver"), fx: g => { mod(g, "reaya", 3); mod(g, "esnaf", -3); return _t("Muhtesipler fırın fırın dolaştı. Ekmeği pahalı satan fırıncı dükkanının önünde teşhir edildi."); } },
      { t: _t("Kış biter, bekle"), fx: g => { mod(g, "reaya", -4); g.court.mev.ambar = Math.max(0, g.court.mev.ambar - 1.5); g.court.mev.sert = monthIdx(g) + 2; return _t("Kış uzun ve acımasız geçti. Mezarlıklar doldu."); } },
    ] }), fx: (M, g) => { M.sert = monthIdx(g) + 1; } },
  veba: { mo: [5, 6, 7], scene: g => { const ds = !!(g.court.pad && g.court.pad.done && g.court.pad.done.darussifa != null); return { bg: "divan", t: _t("Veba"), who: ["hekim", adv(g)].filter(Boolean),
    x: _t("Galata'ya yanaşan bir gemiyle gelen veba İstanbul'un mahallelerine yayıldı. Her sabah mezarlıklara yeni tabutlar taşınıyor; çarşıda dükkânların yarısı kapalı.") + (ds ? " " + _t("Darüşşifa'nın hekimleri gece gündüz çalışıyor; şehir öbür salgınlara göre daha dayanıklı.") : ""),
    adv: [["hekim", ds ? _t("Darüşşifa hazır, padişahım. Hastaları ayırırsak salgını yavaşlatırız.") : _t("Hastaları ayıracak bir yerimiz yok, padişahım. Hiç değilse limanı kapatalım.")]],
    ch: [
      { t: _t("Limanı ve kapıları kapat, hastaları ayır"), fx: g => { fx.gold(g, -6); mod(g, "esnaf", -4); mod(g, "reaya", 2); g.c.osm.mp = Math.round(g.c.osm.mp * (ds ? 0.99 : 0.97)); return _t("Gemiler açıkta bekletildi, hastalar Yedikule dışındaki çadırlara ayrıldı. Ticaret durdu; ama salgın yavaşladı."); } },
      { t: ds ? _t("Darüşşifa'yı herkese aç, ilaç dağıt") : _t("Hekimleri mahallelere gönder"), cost: ds ? 6 : 10, fx: g => { mod(g, "reaya", 5); mod(g, "ulema", 1); g.c.osm.mp = Math.round(g.c.osm.mp * (ds ? 0.985 : 0.96)); fx.pres(g, ds ? 2 : 0); return ds ? _t("Darüşşifa'nın kapıları gece gündüz açık kaldı. Halk \"padişahın hastanesi\" diye dua ediyor.") : _t("Hekimler mahalle mahalle dolaştı; elleri yetmedi ama halk yalnız bırakılmadığını gördü."); } },
      { t: _t("Takdir-i İlahî; tevekkül et"), fx: g => { mod(g, "reaya", -3); fx.unrest(g, 0.02, 6); g.c.osm.mp = Math.round(g.c.osm.mp * (ds ? 0.96 : 0.92)); return _t("Salgın yazın sonuna kadar sürdü. Binlerce kişi öldü; asker kaynağı da eridi."); } },
    ] }; }, fx: (M, g) => { g.c.osm.unrest = clamp(g.c.osm.unrest + 0.01, 0, 0.6); } },
  bereket: { mo: [2, 3, 4], scene: g => ({ bg: "divan", t: _t("Bahar yağmurları"), who: ["koylu"],
    x: _t("Bu bahar yağmurlar tam vaktinde ve bol yağdı. Ekinler diz boyu; köylüler yılların en iyi harmanını bekliyor."),
    ch: [{ t: _t("Şükürler olsun"), main: true, fx: () => _t("Camilerde şükür duaları edildi.") }] }), fx: M => { M.kot -= 1.2; } },
};

function harvestScene(g, key, gain) {
  const M = g.court.mev, H = HASAT[key]; M.hb = gain;
  const good = key === "bereket" || key === "iyi", bad = key === "kotu" || key === "kitlik";
  return { bg: "divan", t: _t`Harman: ${H.t}`, who: ["koylu", adv(g)].filter(Boolean),
    x: _t`Ağustos geldi, ekin biçiliyor. Bu yılın hasadı ${H.t}. Öşür ambarlara akıyor: devlet ambarına ${Math.round(gain * 10)} bin kile zahire girecek.` + (bad ? " " + _t("Köylerde şimdiden kıtlık korkusu var.") : ""),
    adv: [["koylu", good ? _t("Ekin bol, padişahım. Bu kış kimse aç kalmaz.") : bad ? _t("Başaklar cılız, padişahım. Öşrü tam alırsanız köylü tohumluğunu yer.") : _t("Ne bolluk ne kıtlık; şükür.")]],
    ch: [
      { t: _t("Harmana in, orağı sen salla"), main: true, oyun: "harman" },
      { t: _t("Öşrün tamamını ambara koy"), fx: g => { M.ambar = Math.min(ambarCap(M), M.ambar + gain); if (bad) mod(g, "reaya", -3); return _t("Zahire devlet ambarlarına kaldırıldı."); } },
      ...(bad ? [{ t: _t("Öşrü yarıya indir, köylü tohumluğunu korusun"), fx: g => { M.ambar = Math.min(ambarCap(M), M.ambar + gain * 0.5); mod(g, "reaya", 7); M.kot -= 0.5; return _t("Fermanla öşür yarıya indi. Köylü bu yıl aç kalmayacak; ambar ise zayıf."); } }] : []),
      ...(good ? [{ t: _t("Fazlasını tüccara sat"), fx: g => { const keep = Math.min(ambarCap(M), M.ambar + gain * 0.6); M.ambar = keep; fx.gold(g, gain * 0.9); mod(g, "esnaf", 3); return _t("Buğdayın bir kısmı Galata tüccarına satıldı. Hazine kazandı."); } }] : []),
    ] };
}

// Tağşişin fiyatı itmesi yedi yılda büyük ölçüde diner (2.12): piyasa yeni ayara alışır. Eskiden hiç dinmiyordu, bir kez ayar bozan devlet otuz yıl sonra batıyordu.
const tagEtki = g => clamp(1 - (monthIdx(g) - (g.court.mev.tagT || -99)) / 84, 0.3, 1);
// ---------- aylık işleyiş
export function mevsimMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return;
  const M = ensureMev(g), now = monthIdx(g), k = g.c.osm;
  const busy = () => R.events.filter(e => e.court).length;
  // tüketim
  M.ambar = Math.max(0, M.ambar - need(g));
  if (M.ambar < 2) { mod(g, "reaya", -1.5); mod(g, "esnaf", -0.5); k.unrest = clamp(k.unrest + 0.008, 0, 0.6); for (const a of g.armies) if (a.o === "osm") a.mor = clamp(a.mor - 0.01, 0.1, 1); if (!M.ac || now - M.ac > 6) { M.ac = now; logEv(g, _t("Ambarlar boşaldı"), _t("Devlet ambarlarında zahire kalmadı; şehirlerde ekmek bulunmuyor."), "olay", ["osm"]); } }
  // kış: düşman toprağında kışlayan ordu erir, denizdeki donanma fırtınaya yakalanabilir
  const s = seasonOf(g.m).id;
  if (s === "kis") {
    const hard = M.sert && M.sert >= now ? 2 : 1;
    for (const a of g.armies) if (!a.ship && g.owner[a.p] !== a.o) { a.n = Math.round(a.n * (1 - 0.012 * hard)); a.mor = clamp(a.mor - 0.015 * hard, 0.1, 1); }
    for (const f of g.fleets) if (f.o === "osm" && f.path && roll(0.05 * hard)) { const lost = Math.max(1, Math.round(f.n * 0.12)); f.n = Math.max(1, f.n - lost); logEv(g, _t("Fırtına"), _t`Kış fırtınası donanmadan ${lost} gemiyi batırdı.`, "olay", ["osm"]); note(g, _t`Fırtına ${lost} gemi batırdı`); }
  }
  // fiyatlar: Amerika gümüşü, ayarı düşük akçe, kıtlık
  if (C.flags.tagsis && C.flags.tagsis !== M.tagT) { M.tagT = C.flags.tagsis; M.ayar = Math.max(40, M.ayar - 15); note(g, _t("Akçenin ayarı düşürüldü")); }
  const rate = (g.y >= 1570 ? 0.0018 : 0.0008) + (100 - M.ayar) * 0.00012 * tagEtki(g) + (M.ambar < 2 ? 0.004 : 0) - (M.narh ? 0.0008 : 0);
  // 2.30: fiyatlar sonsuza dek katlanmaz: iki katını geçince artış yavaşlar, dört katında durulur (uzun hanedanda ulufe hazineyi boğmasın)
  M.fiyat = Math.max(1, M.fiyat * (1 + (rate > 0 ? (M.fiyat > 4.4 ? -0.002 : rate * clamp(1 - (M.fiyat - 2.2) / 2, 0, 1)) : rate)));
  M.f12.push(M.fiyat); if (M.f12.length > 13) M.f12.shift();
  if (rate > 0.0025) { mod(g, "reaya", -(rate - 0.0025) * 260); mod(g, "esnaf", -(rate - 0.0025) * 200); mod(g, "asker", -(rate - 0.0025) * 150); }
  if (M.narh) { mod(g, "reaya", 0.3); mod(g, "esnaf", -0.4); C.rusvet = clamp(C.rusvet + 0.03, 0, 100); }
  // hasat
  if (g.m === 7) {
    const sh = clamp(M.kot, -2, 4);
    const w = [0.12 - sh * 0.04, 0.28 - sh * 0.05, 0.35 - sh * 0.02, 0.18 + sh * 0.06, 0.07 + sh * 0.05].map(x => Math.max(0.01, x));
    let r = Math.random() * w.reduce((a, b) => a + b), key = "orta";
    for (let i = 0; i < 5; i++) { r -= w[i]; if (r <= 0) { key = HKEYS[i]; break; } }
    M.hasat = key; M.kot = 0; const gain = HASAT[key].v * (1 + M.lvl * 0.05) * (1 + Math.min(0.3, (C.imarEkin || 0) * 0.02));   // İmar'ın tarla ve değirmenleri ambarı büyütür
    logEv(g, _t`Hasat: ${HASAT[key].t}`, _t`Bu yılın harmanı ${HASAT[key].t} geçti.`, "olay", ["osm"]); note(g, _t`Hasat ${HASAT[key].t}`);
    if (key === "kitlik") { mod(g, "reaya", -4); M.kitN = (M.kitN || 0) + 1; }
    if (busy() < 3) R.events.push({ court: harvestScene(g, key, gain) }); else M.ambar = Math.min(ambarCap(M), M.ambar + gain);
    return;
  }
  // iklim olayları
  if (now >= M.nextIk && busy() < 2 && roll(0.08)) {
    const ids = Object.keys(IKLIM).filter(id => IKLIM[id].mo.includes(g.m));
    if (ids.length) { const id = pick(ids), E = IKLIM[id]; E.fx(M, g); M.iklim = { id, at: now }; if (id === "veba") M.vebaN = (M.vebaN || 0) + 1; M.nextIk = now + 7 + Math.floor(Math.random() * 6); const sc = E.scene(g); note(g, sc.t); R.events.push({ court: sc }); }
  }
}

// ---------- eylemler
export function mevsimAct(g, kind) {
  const C = g.court, M = ensureMev(g), now = monthIdx(g), k = g.c.osm;
  if (kind === "dagit") {
    if (M.dag === now) return { err: _t("Bu ay ambar zaten açıldı.") };
    if (M.ambar < 2) return { err: _t("Ambarda dağıtacak zahire yok.") };
    M.ambar -= 2; M.dag = now; mod(g, "reaya", 6); k.unrest = Math.max(0, k.unrest - 0.03);
    return { text: _t("Ambar kapıları açıldı; yoksullara ekmek ve buğday dağıtıldı.") };
  }
  if (kind === "sat") {
    if (M.ambar < 8) return { err: _t("Ambarda satacak kadar fazla yok.") };
    M.ambar -= 4; fx.gold(g, 5 * M.fiyat); mod(g, "esnaf", 2);
    return { text: _t("Ambarın fazlası tüccara satıldı.") };
  }
  if (kind === "misir") {
    if (seasonOf(g.m).id === "kis") return { err: _t("Kışın deniz kapalı; Mısır gemileri bahara kadar gelmez.") };
    const cost = Math.round(scaledCost(g, 10) * M.fiyat); if (k.gold < cost) return { err: _t("Hazine yetmiyor.") };
    k.gold -= cost; M.ambar = Math.min(ambarCap(M), M.ambar + 5);
    return { text: _t("İskenderiye'den buğday gemileri yola çıktı; zahire ambara kondu.") };
  }
  if (kind === "insa") {
    if (M.lvl >= 2) return { err: _t("Ambarlar en büyük hâlinde.") };
    const cost = scaledCost(g, 25 + M.lvl * 15); if (k.gold < cost) return { err: _t("Hazine yetmiyor.") };
    k.gold -= cost; M.lvl++; return { text: _t("Yeni devlet ambarları yapıldı; daha çok zahire saklanabilecek.") };
  }
  if (kind === "narh") { M.narh = !M.narh; return { text: M.narh ? _t("Narh konuldu: ekmek ve et fiyatı devlet eliyle sabitlendi.") : _t("Narh kaldırıldı; fiyatlar serbest.") }; }
  if (kind === "tagsis") {
    if (now - M.ownTag < 24) return { err: _t("Akçenin ayarı yeni düşürüldü. Bir daha denersen kıyamet kopar.") };
    const gain = Math.round(incomeBase(g, "osm") * 2.5); k.gold += gain; M.ownTag = now; C.flags.tagsis = now; M.tagT = now; M.ayar = Math.max(40, M.ayar - 15);
    C.nizam = clamp(C.nizam - 4, 0, 100); mod(g, "esnaf", -6); note(g, _t("Akçenin ayarı düşürüldü"));
    logEv(g, _t("Tağşiş"), _t("Darphane daha hafif, daha bakırlı akçe basmaya başladı."), "olay", ["osm"]);
    return { text: _t`Darphane daha hafif akçe basıyor: hazineye ${gain} bin altın girdi. Ama fiyatlar artık daha hızlı yükselecek.` };
  }
  if (kind === "tashih") {
    if (M.ayar >= 100) return { err: _t("Akçenin ayarı zaten tam.") };
    if (now - M.tasT < 12) return { err: _t("Darphane hâlâ eski akçeleri topluyor. Biraz bekle.") };
    const cost = scaledCost(g, 30); if (k.gold < cost) return { err: _t("Hazine yetmiyor.") };
    k.gold -= cost; M.tasT = now; M.ayar = Math.min(100, M.ayar + 10); mod(g, "esnaf", 5); mod(g, "asker", 3); C.nizam = clamp(C.nizam + 2, 0, 100);
    if (M.ayar >= 100 && C.flags.tagsis) C.flags.tagsis = 0;
    return { text: _t("Bozuk akçeler toplanıp eritildi; sağlam gümüşle yeniden basıldı. Çarşı rahat bir nefes aldı.") };
  }
  return {};
}

// ---------- pencere
const bar = (v, col) => `<span class="rw-bar"><i style="width:${Math.round(clamp(v, 0, 100))}%;background:${col}"></i></span>`;
const b = (t, data, on, dis) => `<button type="button" class="b s${on ? " main" : ""}" data-mev="${data}"${kapali(dis)}>${t}</button>`;
export function mevsimHtml(g) {
  const C = g.court, M = ensureMev(g), now = monthIdx(g), S = seasonOf(g.m), cap = ambarCap(M), nd = need(g);
  const left = nd ? M.ambar / nd : 99, low = M.ambar < 4;
  let h = `<div class="hk-adl"><div><b>${esc(S.t)}</b></div><p>${esc(S.x)}</p>${g.m >= 3 && g.m <= 6 && M.kot > 0.5 ? `<p class="mv-warn">${esc(_t("Bu yılın harmanı kötü bekleniyor."))}</p>` : g.m >= 3 && g.m <= 6 && M.kot < -0.5 ? `<p class="mv-good">${esc(_t("Bu yıl bereketli bir harman bekleniyor."))}</p>` : ""}</div>`;
  h += `<div class="hk-adl"><div><b>${esc(_t("Devlet ambarı"))}</b> ${bar(M.ambar / cap * 100, low ? "#c0392b" : "#c9a24a")} <span>${esc(_t`${Math.round(M.ambar * 10)} / ${cap * 10} bin kile`)}</span></div>
    <p class="rw-tip">${esc(_t`Şehirler ve ordu her ay ${Math.round(nd * 10)} bin kile yiyor (savaş ve sefer daha çok yer). Ambar aşağı yukarı ${Math.floor(left)} ay yeter.`)}${M.hasat ? " " + esc(_t`Son hasat: ${HASAT[M.hasat].t}.`) : ""}</p>
    ${low ? `<p class="mv-warn">${esc(_t("Ambar boşalmak üzere! Boşalırsa şehirlerde ekmek bulunmaz; halk ayaklanır, ordunun morali düşer."))}</p>` : ""}</div>
    <div class="pn-satlar">`
    + satir("🍞", _t("Yoksula dağıt"), _t("20 bin kile gider"), b(esc(_t("Ambarı aç")), "dagit", false, M.dag === now ? _t("Bu ay dağıtım yapıldı.") : M.ambar < 2 ? _t("Ambarda dağıtacak buğday yok.") : ""), _t("Halk sevinir, huzursuzluk azalır. Ayda bir kez."))
    + satir("🐪", _t("Fazlayı sat"), _t`40 bin kile gider, ${Math.round(5 * M.fiyat * goldScale(g))} bin altın gelir`, b(esc(_t("Tüccara sat")), "sat", false, M.ambar < 8 && _t("Satacak kadar fazla buğday yok.")))
    + satir("🚢", _t("Mısır'dan buğday getir"), _t("50 bin kile gelir"), b(esc(_t("Gemi gönder")) + bedel(Math.round(scaledCost(g, 10) * M.fiyat)), "misir", false, S.id === "kis" && _t("Kışın deniz kapalı; Mısır'dan gemi gelmez.")), _t("Kışın deniz kapalıdır."))
    + (M.lvl < 2 ? satir("🏗", _t("Yeni ambarlar"), _t`Ambarlar ${cap * 10} yerine ${(cap + 6) * 10} bin kile alır`, b(esc(_t("Yaptır")) + bedel(scaledCost(g, 25 + M.lvl * 15)), "insa")) : "")
    + `</div>`;
  const f0 = M.f12[0] || M.fiyat, yr = (M.fiyat / f0 - 1) * 100;
  h += `<div class="hk-adl"><div><b>${esc(_t("Akçe ve fiyatlar"))}</b></div>
    <div><span>${esc(_t("Akçenin ayarı"))}</span> ${bar(M.ayar, M.ayar < 75 ? "#c0392b" : "#bfc6cc")} <span>${yuzde(Math.round(M.ayar))}</span></div>
    <p>${esc(_t`Fiyatlar (1566 = 100): ${Math.round(M.fiyat * 100)} · son bir yılda %${num1(Math.max(0, yr))} arttı`)}</p>
    <p class="rw-tip">${esc(_t("Amerika'dan gelen gümüş akçenin değerini yavaşça eritiyor. Pahalılık halkı, esnafı ve ulufesi eriyen askeri kızdırır; ulufe gideri de fiyatlarla birlikte artar."))}</p></div>
    <div class="pn-satlar">`
    + satir("🏷", _t("Narh (fiyat sınırı)"), M.narh ? _t("Yürürlükte") : _t("Yok"), b(esc(M.narh ? _t("Narhı kaldır") : _t("Narh koy")), "narh", M.narh), _t("Fiyatlar yavaşlar, halk sevinir; esnaf kızar, muhtesiplerin rüşveti artar."))
    + satir("⬇", _t("Tağşiş (akçeyi hafiflet)"), _t`Hazineye hemen ${Math.round(incomeBase(g, "osm") * 2.5)} bin altın girer`, b(esc(_t("Hafiflet")), "tagsis", false, now - M.ownTag < 24 && _t("Akçenin ayarı yeni düşürüldü. Bir daha denersen kıyamet kopar.")), _t("Ama fiyatlar hızlanır; esnaf ve asker kızar, nizam düşer."))
    + satir("⬆", _t("Tashih (akçeyi düzelt)"), _t("Akçenin ayarı 10 artar"), b(esc(_t("Düzelt")) + bedel(scaledCost(g, 30)), "tashih", false, M.ayar >= 100 ? _t("Akçenin ayarı zaten tam.") : now - M.tasT < 12 && _t("Darphane hâlâ eski akçeleri topluyor. Biraz bekle.")), _t("Esnaf ve asker rahatlar, nizam artar."))
    + `</div>`;
  if (M.last.length) h += `<h3 class="hk-h">${esc(_t("Son olaylar"))}</h3><div class="hk-log">${M.last.map(l => `<p>${esc(l.t)}</p>`).join("")}</div>`;
  void T;
  return h;
}
export const seasonLabel = g => seasonOf(g.m).t;
export { IKLIM, harvestScene };
