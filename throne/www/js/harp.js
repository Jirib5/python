// Ordu, sınır ve dış işler (0.79.0). Kerem Kaya'nın listesinden dördüncü parti:
//  savaş meclisi (sefer düzeni), serhad kaleleri, Kırım'dan yardımcı kuvvet, dragomanlar, sığınmacı şehzadeler,
//  madenler ve İstanbul'un iaşesi.
// Durum G.court.hr içinde; aylık işler harpMonth, kart harpHtml, düğmeler harpAct.
import { kis } from "./meclikis.js";
import { sira, IASE } from "./varyant.js";
import { _t } from "./i18n.js";
import { devlet, sifat } from "./ek.js";
import { kapali, satir, etiket } from "./pano.js";
import { monthIdx, logEv, hooksR, GEO } from "./realm.js";
import { courtFx as fx, scaledCost, grow } from "./court.js";
import { COUNTRIES, PROV, PIDS } from "./world.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const CN = id => (COUNTRIES[id] && COUNTRIES[id].short) || id;
const CNc = id => devlet(CN(id)), CNs = id => sifat(CN(id)), DN = id => devlet(COUNTRIES[id].name);   // İngilizce cümlede: the Habsburgs · Venetian · the Kingdom of Spain
const EURO = ["ven", "fra", "ing", "hab", "fel", "isp", "pap", "leh"];

export function ensureHr(g) {
  const C = g.court; if (!C) return null;
  const now = monthIdx(g);
  if (!C.hr) C.hr = { duzen: null, duzenTo: -99, meclisAt: -99, serhadAt: now + 8, tatar: -99, tatarAt: -99, drag: "rum", dragAt: -99, sigAt: now + 30, sig: null, madenAt: now + 10, maden: 0, iaseAt: -99 };
  return C.hr;
}
const H = g => g.court.hr;
const active = (g, d) => { const h = g.court && g.court.hr; return h && h.duzen === d && monthIdx(g) <= h.duzenTo; };

// ---------- savaş meclisi: padişah sefere çıkınca ordunun düzeni seçilir
function meclisScene(g, foe) {
  const hr = H(g), to = monthIdx(g) + 10;
  return { bg: "sefer", t: _t("Savaş meclisi"), ...kis(g, "savas"),
    x: _t`Padişahın otağında savaş meclisi toplandı. ${CNs(foe)} ordusu karşıda. Serdarlar haritanın başında: kimi meydan muharebesi, kimi önce kaleleri düşürmeyi, kimi akıncıları ileri salmayı istiyor. Son söz senin.`,
    ch: [
      { t: _t("Hilal düzeni: meydan muharebesi ara"), main: true, fx: g => { hr.duzen = "hilal"; hr.duzenTo = to; grow(g, "cesaret", 0.4); return _t("Sağ ve sol kollar ileri, merkezde yeniçeriler ve toplar. Düşman ortaya çekilirse kanatlar kapanacak."); } },
      { t: _t("Önce kaleler: kuşatmaya ağırlık ver"), fx: g => { hr.duzen = "kale"; hr.duzenTo = to; grow(g, "sabir", 0.4); return _t("Toplar öne alındı, lağımcılar ve humbaracılar kalelerin önüne gönderildi. Yavaş ama sağlam."); } },
      { t: _t("Akıncıları ileri sal: yağma ve keşif"), fx: g => { hr.duzen = "akin"; hr.duzenTo = to; fx.gold(g, 6); adlMod(g, "asker", 2); return _t("Akıncılar düşman topraklarına dağıldı. Ganimet geliyor, haber geliyor; ama ana ordu biraz yalnız kaldı."); } },
    ] };
}

// ---------- serhad kaleleri: sınır beyleri tamir ve ulufe ister
function serhadScene(g) {
  const border = p => { const A = GEO.adj && GEO.adj[p]; return A && [...A].some(q => g.owner[q] && g.owner[q] !== "osm"); };
  const own = PIDS.filter(p => g.owner[p] === "osm" && !PROV[p].cap && (g.fort[p] || 0) < 4 && border(p));
  const p = own.length ? pick(own) : null; if (!p) return null;
  return { bg: "divan", t: _t`Serhad: ${PROV[p].name}`, ...kis(g, "serhad"), nes: "harita",
    x: _t`${PROV[p].name} dizdarından haber geldi: surlar yıpranmış, azaplar ve martoloslar üç aydır ulufe alamamış. Sınırın öbür yanında düşman kalelerini onarıyormuş.`,
    ch: [
      { t: _t("Kaleyi güçlendir, ulufeleri öde"), cost: 12, main: true, fx: g => { g.fort[p] = (g.fort[p] || 0) + 1; adlMod(g, "asker", 2); logEv(g, _t`${PROV[p].name} kalesi onarıldı`, _t("Serhad kalesinin surları yükseltildi."), "olay", ["osm"]); return _t("Mimarlar ve taşçılar yola çıktı. Bir yıl içinde surlar bir kat yükselecek; dizdar padişaha dua ediyor."); } },
      { t: _t("Yalnız ulufeleri öde"), cost: 4, fx: g => { adlMod(g, "asker", 1); return _t("Ulufeler ödendi; martoloslar kalede kaldı. Surlar ise bir kış daha böyle dayanacak."); } },
      { t: _t("Sınır beyleri kendi başının çaresine baksın"), fx: g => { adlMod(g, "asker", -3); if (roll(0.3)) { g.fort[p] = Math.max(0, (g.fort[p] || 0) - 1); return _t("Martolosların yarısı kaleyi bırakıp gitti. Bir yağmurlu gece surun bir köşesi çöktü."); } return _t("Dizdar sesini kesti. Serhad halkı İstanbul'un kendilerini unuttuğunu söylüyor."); } },
    ] };
}

// ---------- sığınmacı şehzade
function sigScene(g) {
  const hr = H(g);
  const L = pick([
    ["saf", _t("Safevi şehzadesi"), _t("Şah'ın kardeşi, Tebriz'den kaçıp Erzurum'a sığındı. Kızılbaş beylerinin bir kısmı onu destekliyor; Şah onun teslimini istiyor.")],
    ["mos", _t("Moskova'dan kaçan bir boyar"), _t("Çar'ın gazabından kaçan bir boyar, Kırım üzerinden İstanbul'a geldi. Moskova sarayının sırlarını bildiğini söylüyor.")],
    ["hab", _t("Erdel'den bir talip"), _t("Erdel tahtında hak iddia eden bir soylu, Habsburg'a karşı padişahın himayesini istiyor.")],
  ].filter(x => g.c[x[0]] && g.c[x[0]].alive));
  if (!L) return null;
  const [c, n, d] = L;
  return { bg: "divan", t: _t`Sığınmacı: ${n}`, ...kis(g, c), x: d,
    ch: [
      { t: _t("Himaye et, sarayda ağırla"), main: true, fx: g => { hr.sig = { c, at: monthIdx(g) }; fx.rel(g, c, -12); fx.pres(g, 2); grow(g, "siyasi", 0.4); logEv(g, _t("Sığınmacı himaye edildi"), d, "olay", ["osm", c]); return _t`Konuk Eyüp'te bir konağa yerleşti. ${CNc(c)} sarayı öfkeli; ama elinde bir koz var artık.`; } },
      { t: _t("Teslim et"), fx: g => { fx.rel(g, c, 15); fx.pres(g, -2); adlMod(g, "ulema", -1); return _t`Konuk zincire vurulup sınıra götürüldü. ${CNc(c)} elçisi teşekkür etti; İstanbul'da ise "padişah sığınanı vermez" diyenler var.`; } },
      { t: _t("Sessizce başka bir ülkeye geçir"), cost: 3, fx: g => { fx.rel(g, c, -3); return _t("Konuk bir gece Venedik gemisine bindirildi. Kimse bir şey görmedi; herkes bir şey biliyor."); } },
    ] };
}

// ---------- madenler
function madenScene(g) {
  const hr = H(g);
  const M = pick([[_t("Sidrekapsı gümüş madeni"), _t("Selanik yakınındaki Sidrekapsı madeninde yeni bir damar bulundu; emin, ocakları derinleştirmek için para ve işçi istiyor.")],
    [_t("Kratova ve Novobrdo madenleri"), _t("Rumeli madenlerinde sular ocakları bastı. Emin, Sakson ustalarının su çarkları kurmasını öneriyor.")]]);
  return { bg: "divan", t: M[0], soy: "maden", ...kis(g, "maden"), nes: "cevher", x: M[1],
    ch: [
      { t: _t("Yatırım yap, ustalar getirilsin"), cost: 10, main: true, fx: g => { hr.maden++; grow(g, "zeka", 0.3); return _t("Ustalar yola çıktı. Gelecek yıllarda darphaneye daha çok gümüş akacak."); } },
      { t: _t("Madenciler köylerden zorla toplansın"), fx: g => { hr.maden++; adlMod(g, "reaya", -5); return _t("Köylerden adam toplandı. Ocaklar işliyor; ama köylerde tarlalar boş kaldı."); } },
      { t: _t("Şimdilik bırak"), fx: g => _t("Emin elleri boş döndü. Ocaklar eskisi gibi az verimle çalışıyor.") },
    ] };
}

// ---------- İstanbul'un iaşesi: ambar azalınca
function iaseScene(g) {
  const v = sira(g, "iase", IASE.length + 1); if (v) return IASE[v - 1](g);
  return { bg: "sehir", t: _t("İstanbul'un yiyeceği"), ...kis(g, "iase"), nes: "ekmek",
    x: _t("Kapan hanlarında buğday azaldı; fırınların önünde kuyruklar uzuyor. İstanbul kalabalık bir şehirdir ve aç kaldığında sabrı kısadır. Erzak ağası üç yol gösteriyor."),
    ch: [
      { t: _t("Rumeli'den devletin fiyatıyla zahire topla"), main: true, fx: g => { const M = g.court.mev; if (M) M.ambar = (M.ambar || 0) + 4; adlMod(g, "reaya", -3); fx.unrest(g, -0.02); return _t("Rumeli köylerinden ucuz fiyatla buğday toplandı. İstanbul doydu; Rumeli köylüsü ise bu kışı dar geçirecek."); } },
      { t: _t("Mısır'dan gemilerle buğday getirt"), cost: 9, fx: g => { const M = g.court.mev; if (M) M.ambar = (M.ambar || 0) + 5; fx.unrest(g, -0.03); return _t("Mısır gemileri Unkapanı'na yanaştı. Ekmeğin narhı yerinde kaldı."); } },
      { t: _t("Fiyatlar kendiliğinden düzelsin"), fx: g => { fx.unrest(g, 0.04); adlMod(g, "reaya", -4); adlMod(g, "esnaf", 2); return _t("Ekmek pahalandı. Mahallelerde \"saray tok, biz açız\" deniyor."); } },
    ] };
}

export function harpMonth(g, R) {
  const hr = ensureHr(g); if (!hr) return;
  const C = g.court, now = monthIdx(g), P = C.pad;
  // savaş düzeni ve Tatar kuvveti: ordu ve kuşatma çarpanları
  if (!hooksR.armyMul || !hooksR.armyMul.__hr) { const base = hooksR.armyMul; hooksR.armyMul = (gg, a) => (base ? base(gg, a) : 1) * (a.o === "osm" ? (active(gg, "hilal") ? 1.06 : 1) * (gg.court && gg.court.hr && monthIdx(gg) <= gg.court.hr.tatar ? 1.05 : 1) : 1); hooksR.armyMul.__hr = true; hooksR.armyMul.__sl = base && base.__sl; }
  if (!hooksR.siegeMul || !hooksR.siegeMul.__hr) { const base = hooksR.siegeMul; hooksR.siegeMul = (gg, list) => (base ? base(gg, list) : 1) * (active(gg, "kale") && list && list.some(a => a.o === "osm") ? 1.12 : 1); hooksR.siegeMul.__hr = true; hooksR.siegeMul.__mc = base && base.__mc; }
  if (active(g, "akin") && P && P.sefer) fx.gold(g, 0.5);
  if (P && !P.sefer && hr.duzen && now > hr.duzenTo) hr.duzen = null;
  // madenler darphaneye gümüş verir
  if (hr.maden) fx.gold(g, 0.35 * hr.maden);
  // dragoman: baş tercümanın kökeni Avrupa ile ilişkiyi iter
  if (now % 6 === 0) { const c = pick(EURO.filter(x => g.c[x] && g.c[x].alive)); if (c) { if (hr.drag === "rum") fx.rel(g, c, 1); else if (hr.drag === "donme") { fx.rel(g, c, 2); g.court.rusvet = clamp((g.court.rusvet || 0) + 0.5, 0, 100); } else adlMod(g, "ulema", 0.5); } }
  if (!R || !R.events) return;
  if (P && P.sefer && P.sefer.sultan && hr.meclisAt < P.sefer.start) { hr.meclisAt = P.sefer.start; R.events.push({ court: meclisScene(g, P.sefer.foe) }); return; }
  const M = C.mev; if (M && M.ambar != null && M.ambar < 4 && now - hr.iaseAt > 14) { hr.iaseAt = now; R.events.push({ court: iaseScene(g) }); return; }
  if (now >= hr.serhadAt) { hr.serhadAt = now + 14 + Math.floor(Math.random() * 8); const s = serhadScene(g); if (s) { R.events.push({ court: s }); return; } }
  if (now >= hr.madenAt) { hr.madenAt = now + 24 + Math.floor(Math.random() * 12); R.events.push({ court: madenScene(g) }); return; }
  if (now >= hr.sigAt) { hr.sigAt = now + 48 + Math.floor(Math.random() * 30); const s = sigScene(g); if (s) { R.events.push({ court: s }); return; } }
}

const DRAG = { rum: [_t("Fenerli bir Rum"), _t("Avrupa dillerini bilir; ilişkileri yavaşça ısıtır.")], donme: [_t("Din değiştirmiş bir Venedikli"), _t("Frenk saraylarını içeriden bilir; ilişkileri hızla ısıtır ama kesesi açıktır.")], saray: [_t("Enderun yetiştirmesi"), _t("Sadakati tam; ulema güvenir, Frenkler biraz soğuk bulur.")] };
export function harpAct(g, kind, id) {
  const hr = ensureHr(g), now = monthIdx(g);
  if (kind === "tatar") { const k = g.c.kir; if (!k || !k.alive) return { err: _t("Kırım Hanlığı ayakta değil.") }; if (!g.c.osm.wars.length) return { err: _t("Savaşta değilsin; han atlılarını boşuna yollamaz.") }; if (now - hr.tatarAt < 12) return { err: _t("Han bu yıl atlılarını zaten yolladı.") };
    const cost = scaledCost(g, 8); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") }; g.c.osm.gold -= cost; hr.tatarAt = now; hr.tatar = now + 4; fx.mor(g, 0.04); fx.rel(g, "kir", 3);
    logEv(g, _t("Kırım atlıları sefere katıldı"), _t("Han, padişahın çağrısıyla atlılarını yolladı."), "savas", ["osm", "kir"]);
    return { text: _t("Han'a samur kürk, kılıç ve kese yollandı. Bir ay içinde Tatar atlıları ordunun kanatlarında olacak; dört ay boyunca savaşta yanında.") }; }
  if (kind === "drag") { if (now - hr.dragAt < 12) return { err: _t("Baş tercüman yeni atandı.") }; const k = Object.keys(DRAG), i = k.indexOf(hr.drag); hr.drag = k[(i + 1) % k.length]; hr.dragAt = now; return { text: _t`Divan tercümanı artık ${DRAG[hr.drag][0]}. ${DRAG[hr.drag][1]}` }; }
  return { err: "?" };
}

export function harpHtml(g) {
  const hr = ensureHr(g); if (!hr) return "";
  const now = monthIdx(g);
  const DZ = { hilal: _t("hilal düzeni"), kale: _t("önce kaleler"), akin: _t("akıncılar önde") };
  const dz = hr.duzen && now <= hr.duzenTo ? DZ[hr.duzen] : _t("yok");
  const tat = now <= hr.tatar ? _t`yanında (${hr.tatar - now + 1} ay)` : _t("yok");
  const k = g.c.kir, c = scaledCost(g, 8), b = (act, t, n) => `<button type="button" class="b s" data-rwp="${act}"${kapali(n)}>${etiket(t)}</button>`;
  const tn = !k || !k.alive ? _t("Kırım Hanlığı ayakta değil.") : !g.c.osm.wars.length ? _t("Savaşta değilsin; han atlılarını boşuna yollamaz.") : now - hr.tatarAt < 12 ? _t("Han bu yıl atlılarını zaten yolladı.") : g.c.osm.gold < c && _t("Hazine yetmiyor.");
  return `<div class="rw-pal rw-hr"><b>${esc(_t("Ordu ve dış işler"))}</b><small>${esc(_t`Sefer düzeni: ${dz} · Maden ocakları: ${hr.maden}`)}</small><div class="pn-satlar">`
    + satir("🏇", _t("Tatar atlıları"), now <= hr.tatar ? tat : _t("Savaşta ordunun kanatlarını tutar."), b("tatar:x", _t("Kırım'dan iste") + " · " + c, tn))
    + satir("🗣", _t("Baş tercüman"), DRAG[hr.drag][0], b("drag:x", _t("Değiştir"), now - hr.dragAt < 12 && _t("Baş tercüman yeni atandı.")), DRAG[hr.drag][1]) + `</div></div>`;
}
export const _hrScenes = { meclisScene, serhadScene, sigScene, madenScene, iaseScene };
