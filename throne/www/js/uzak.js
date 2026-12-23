// Büyük işler ve İstanbul (0.79.0). Kerem Kaya'nın listesinden beşinci parti:
//  kanal projeleri (Süveyş, Don-Volga, Sakarya), Kraliçe Elizabeth ile mektuplaşma, Kutsal İttifak'a karşı denge,
//  fethedilen yerlere iskân, İstanbul paneli, padişahlık zorluğu ve padişahlık rehberi.
// Durum G.court.uz içinde; aylık işler uzakMonth, kart uzakHtml, düğmeler uzakAct.
import { _t, yuzde } from "./i18n.js";
import { kapali, satir, etiket } from "./pano.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost, grow, T } from "./court.js";
import { COUNTRIES, PROV } from "./world.js";
import { esc, clamp } from "./util.js";
import { callout } from "./callout.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const CN = id => (COUNTRIES[id] && COUNTRIES[id].short) || id;
const LIGA = ["hab", "ven", "isp", "pap"];

const KANAL = {
  suveys: { n: _t("Süveyş kanalı"), d: _t("Akdeniz'i Kızıldeniz'e bağlar; donanma Hint Okyanusu'na çıkar, baharat yolu Osmanlı'ya döner."), cost: 60, mo: 48, risk: 0.55, need: "kahire" },
  donvol: { n: _t("Don-Volga kanalı"), d: _t("Karadeniz'i Hazar'a bağlar; ordu Safevi'nin arkasına, Astrahan'a ulaşır."), cost: 45, mo: 36, risk: 0.5, need: "kefe" },
  sakarya: { n: _t("Sakarya-İzmit kanalı"), d: _t("Anadolu'nun keresteleri ve zahiresi gemilerle İstanbul'a iner."), cost: 25, mo: 24, risk: 0.3, need: null },
};
const ZOR = { kolay: [_t("Kolay"), 0.6, -0.004], olagan: [_t("Olağan"), 0, 0], zor: [_t("Zor"), -0.5, 0.004], cetin: [_t("Çetin"), -1, 0.006] };
// Meydan okumalar: başlatılınca geri alınmaz; her tutulan yıl şan getirir, bozulursa biter.
const MEYDAN = {
  toprak: { i: "🛡", n: _t("Toprak kaybetme"), d: _t("Tek bir eyalet bile elden çıkmasın."), bad: (g, m) => provCount(g) < m.base },
  hazine: { i: "🪙", n: _t("Borçsuz hazine"), d: _t("Hazine hiç eksiye düşmesin."), bad: g => g.c.osm.gold < 0 },
  nizam: { i: "⚖", n: _t("Sarsılmaz nizam"), d: _t("Nizam 30'un altına inmesin."), bad: g => g.court.nizam < 30 },
  ocak: { i: "⚔", n: _t("Sadık ocak"), d: _t("Yeniçeri disiplini 25'in altına inmesin."), bad: g => g.court.disiplin < 25 },
};
const provCount = g => Object.values(g.owner).filter(o => o === "osm").length;

export function ensureUz(g) {
  const C = g.court; if (!C) return null;
  const now = monthIdx(g);
  if (!C.uz) C.uz = { kanal: {}, kanalAt: -99, eliz: 0, elizAt: now + 10, liga: -99, iskanAt: -99, zor: (C.rels && C.rels.zor) || "olagan" };
  return C.uz;
}
const U = g => g.court.uz;

// ---------- kanal biter ya da yarım kalır
function kanalEnd(g, id) {
  const uz = U(g), K = KANAL[id], k = uz.kanal[id];
  const ok = Math.random() > K.risk - T(g, "zeka") / 400 - (k.usta ? 0.15 : 0);
  k.done = ok ? 1 : -1;
  const t = ok ? _t`${K.n} tamamlandı` : _t`${K.n} yarım kaldı`;
  const x = ok ? _t`Yıllar süren kazıdan sonra su kanala verildi. ${K.d}` : _t("Kazılar kum, bataklık ve salgınla boğuştu; işçiler dağıldı, mühendisler birbirini suçladı. Kanalın yarım hendekleri bir gün belki başka bir padişaha kalacak.");
  if (ok) { fx.pres(g, 10); grow(g, "zeka", 1); } else { fx.pres(g, -3); }
  logEv(g, t, x, "olay", ["osm"]); return { t, x };
}

// ---------- Kraliçe Elizabeth'le mektuplaşma (1579-1603)
const ELIZ = [
  [_t("Kraliçe, İspanya'nın büyüyen donanmasına karşı padişahın Akdeniz'de bir donanma çıkarmasını rica ediyor. \"Ortak düşmanımız\" diye yazıyor."), "ispanya"],
  [_t("Kraliçe, İngiliz tüccarlarının Fransız bayrağı altında değil, kendi bayraklarıyla gelmesine izin verilmesini istiyor. Bir saat ve bir org hediye ediyor."), "ticaret"],
  [_t("Kraliçe, Cezayir korsanlarının İngiliz gemilerini bıraktırılmasını rica ediyor; tutsak tayfaların listesini yollamış."), "esir"],
  [_t("Kraliçe, Halep'te bir konsolosluk açmak istiyor; tüccarları ipek ve mazı peşinde. Mektuba ince bir yün kumaş iliştirmiş."), "ticaret"],
  [_t("Kraliçe, elçisinin öbür elçilerin gerisinde oturtulmasından yakınıyor. \"Küçük bir ada, büyük bir gönül\" diye bitirmiş."), "yer"],
  [_t("Kraliçe bir portresini yollamış ve senin suretini istiyor. Nakkaşlar şimdiden fırçalarını hazırlıyor."), "suret"],
  [_t("Kraliçe, Lehistan'la arandaki gerginlikte arabulucu olmayı öneriyor."), "leh"],
];
function elizScene(g) {
  const uz = U(g), [x, k] = ELIZ[uz.eliz % ELIZ.length];
  return { bg: "divan", t: _t("Kraliçe Elizabeth'ten mektup"), who: [],
    x: _t`İngiliz elçisi mühürlü bir mektup sundu. ${x}`,
    ch: [
      { t: _t("Sıcak bir cevap yaz, isteği kabul et"), main: true, fx: g => { uz.eliz++; fx.rel(g, "ing", 10); if (k === "ticaret") { fx.gold(g, 5); adlMod(g, "esnaf", -1); } if (k === "ispanya") fx.rel(g, "isp", -6); if (k === "esir") fx.rel(g, "cez", -2); if (k === "yer") { fx.rel(g, "fra", -3); fx.pres(g, 1); } if (k === "suret") fx.pres(g, 2); if (k === "leh") fx.rel(g, "leh", 8); grow(g, "ikna", 0.4); return _t("Cevabın altın yaldızlı tuğranla gitti. Londra'da mektubun okunduğu gün tüccarlar kadeh kaldırmış."); } },
      { t: _t("Nazik ama vaatsiz bir cevap yaz"), fx: g => { uz.eliz++; fx.rel(g, "ing", 3); grow(g, "siyasi", 0.3); return _t("Kâtipler uzun, süslü ve hiçbir şey söylemeyen bir mektup yazdı. Diplomasinin sanatı budur."); } },
      { t: _t("Cevapsız bırak"), fx: g => { uz.eliz++; fx.rel(g, "ing", -6); return _t("Mektup bir sandığa kaldırıldı. İngiliz elçisi her cuma Divan'ın kapısında bekliyor."); } },
    ] };
}

// ---------- Kutsal İttifak: Hristiyan devletler birleşmeye başlarsa
function ligaScene(g, list) {
  const uz = U(g);
  return { bg: "divan", t: _t("Kutsal İttifak hazırlığı"), who: [],
    x: _t`Venedik'teki adamlarımızdan haber var: Papa, ${list.map(CN).join(", ")} arasında yeni bir Kutsal İttifak kurmaya çalışıyor. Hepsi birden üstümüze gelirse hiçbir cephe yetmez.`,
    ch: [
      { t: _t("Venedik'e ticaret ayrıcalığı ver, ittifaktan kopar"), main: true, fx: g => { uz.liga = monthIdx(g); fx.rel(g, "ven", 15); fx.gold(g, -4); grow(g, "siyasi", 0.5); return _t("Venedik balyosu yeni ahidnameyi alınca gülümsedi. Venedik tüccarı savaştan önce kârını düşünür."); } },
      { t: _t("Fransa'yla yakınlaş, Habsburg'u iki cepheye sıkıştır"), fx: g => { uz.liga = monthIdx(g); fx.rel(g, "fra", 12); fx.rel(g, "hab", -5); return _t("Paris'e bir çavuş yollandı. Fransız kralı Habsburg'a karşı her dosta açıktır."); } },
      { t: _t("Gözdağı ver: donanmayı Akdeniz'e çıkar"), cost: 10, fx: g => { uz.liga = monthIdx(g); fx.pres(g, 3); for (const c of list) fx.rel(g, c, -4); fx.mor(g, 0.03); return _t("Yüz kadırga Sarayburnu'ndan çıktı. Papa'nın elçileri bu yaz daha az konuşkan."); } },
    ] };
}

// ---------- fethedilen yere iskân
function iskanScene(g, p) {
  const nm = PROV[p] ? PROV[p].name : p;
  return { bg: "divan", t: _t`İskân: ${nm}`, who: [],
    x: _t`${nm} artık Osmanlı'nın. Defterdar yeni yerin boş köylerini sayıyor. Anadolu'dan Yörük obaları, Rumeli'den sürgün aileler buraya yerleştirilebilir; ya da yerli halk kendi hâline bırakılır.`,
    ch: [
      { t: _t("Yörükleri ve dervişleri yerleştir"), main: true, fx: g => { adlMod(g, "reaya", -2); g.court.nizam = clamp((g.court.nizam || 50) + 3, 0, 100); fx.pres(g, 1); logEv(g, _t`${nm} iskân edildi`, _t("Yeni fethedilen yere Yörük obaları ve zaviye dervişleri yerleştirildi."), "olay", ["osm"]); return _t("Obalar göç yollarına düştü; dervişler boş köylerde zaviyeler kurdu. Birkaç yıl sonra burada Türkçe ezan okunacak."); } },
      { t: _t("Yerli halkı koru, vergiyi hafiflet"), fx: g => { fx.unrest(g, -0.02); fx.gold(g, -2); adlMod(g, "reaya", 2); return _t("Yerli köylülere eski vergilerinden hafif bir istimâlet defteri verildi. Kiliselerin çanları susmadı; isyan da çıkmadı."); } },
      { t: _t("Sürgünle eşkıya ve suçluları gönder"), fx: g => { g.court.rusvet = clamp((g.court.rusvet || 0) - 1, 0, 100); fx.unrest(g, 0.01); return _t("İstanbul'un zindanları boşaldı; yeni sınır boyu ise kavgacı yerleşimcilerle doldu."); } },
    ] };
}

export function uzakMonth(g, R) {
  const uz = ensureUz(g); if (!uz) return;
  const C = g.court, now = monthIdx(g), P = C.pad;
  // zorluk: aylık küçük bir itki
  const Z = ZOR[uz.zor] || ZOR.olagan; if (Z[1]) fx.gold(g, Z[1]); if (Z[2]) fx.unrest(g, Z[2], 3);
  if (uz.zor === "cetin") { if (C.disiplin != null) C.disiplin = Math.max(0, C.disiplin - 0.3); if (C.nizam != null) C.nizam = Math.max(0, C.nizam - 0.12); }
  meydanMonth(g, uz, now);
  // biten kanallar gelir getirir
  for (const id in uz.kanal) { const k = uz.kanal[id]; if (k.done === 1) fx.gold(g, id === "suveys" ? 1.2 : id === "donvol" ? 0.5 : 0.6); }
  // süren kanal
  for (const id in uz.kanal) { const k = uz.kanal[id]; if (!k.done && now >= k.end) { const e = kanalEnd(g, id); if (R && R.events) { R.events.push(e); return; } } }
  if (!R || !R.events) return;
  if (P && P.last && P.last.ok && P.last.p && g.owner[P.last.p] === "osm" && uz.iskanAt < P.last.at && now - P.last.at <= 4 && roll(0.5)) { uz.iskanAt = P.last.at; R.events.push({ court: iskanScene(g, P.last.p) }); return; }
  if (g.y >= 1579 && g.y <= 1603 && now >= uz.elizAt && g.c.ing && g.c.ing.alive) { uz.elizAt = now + 14 + Math.floor(Math.random() * 10); R.events.push({ court: elizScene(g) }); return; }
  const hostile = LIGA.filter(c => g.c[c] && g.c[c].alive && ((g.c.osm.rel[c] || 0) < -20 || g.c.osm.wars.includes(c)));
  if (hostile.length >= 3 && now - uz.liga > 36 && roll(0.3)) { uz.liga = now; R.events.push({ court: ligaScene(g, hostile) }); return; }
}

function meydanMonth(g, uz, now) {
  const mo = uz.mo || {};
  for (const id in mo) {
    const m = mo[id], M = MEYDAN[id]; if (!M || m.st !== "on") continue;
    if (M.bad(g, m)) { m.st = "fail"; callout({ kind: "call", key: "mo-" + id, kicker: _t("Meydan okuma bozuldu"), title: M.i + " " + M.n, text: M.d }); continue; }
    if (now - m.at >= 12 && (now - m.at) % 12 === 0 && m.last !== now) { m.last = now; m.yil = (m.yil || 0) + 1; fx.pres(g, 2); callout({ kind: "done", key: "mo-" + id + m.yil, kicker: _t("Meydan okuma tutuldu"), title: M.i + " " + M.n, gains: [[_t("Şan"), "+2"], [_t("Yıl"), String(m.yil)]] }); }
  }
}

export function uzakAct(g, kind, id) {
  const uz = ensureUz(g), now = monthIdx(g);
  if (kind === "kanal") { const K = KANAL[id]; if (!K) return { err: "?" }; if (uz.kanal[id]) return { err: uz.kanal[id].done ? _t("Bu iş artık tarihe karıştı.") : _t("Kazı sürüyor.") };
    if (Object.values(uz.kanal).some(k => !k.done)) return { err: _t("Aynı anda tek bir kanal kazılabilir.") };
    if (K.need && g.owner[K.need] !== "osm") return { err: _t("Kanalın geçeceği topraklar elinde değil.") };
    const cost = scaledCost(g, K.cost); if (g.c.osm.gold < cost) return { err: _t`Hazine yetmiyor (${cost}).` };
    g.c.osm.gold -= cost; uz.kanal[id] = { at: now, end: now + K.mo, done: 0, usta: T(g, "zeka") >= 55 ? 1 : 0 }; adlMod(g, "reaya", -3);
    logEv(g, _t`${K.n} başladı`, K.d, "olay", ["osm"]);
    return { text: _t`${K.n} için ilk kazmalar vuruldu. Binlerce işçi toplandı; iş ${Math.round(K.mo / 12)} yıl sürecek ve sonu belli değil.` }; }
  if (kind === "mo") { const M = MEYDAN[id]; if (!M) return { err: "?" }; uz.mo = uz.mo || {};
    if (uz.mo[id]) return { err: uz.mo[id].st === "fail" ? _t("Bu meydan okuma bozuldu.") : _t("Zaten sürüyor.") };
    const m = { st: "on", at: now, base: provCount(g) }; if (M.bad(g, m)) return { err: _t("Şu an bu şartı zaten tutmuyorsun.") };
    uz.mo[id] = m; return { text: M.i + " " + M.n + _t(": başladı. Her tutulan yıl şan +2.") }; }
  if (kind === "zor") { const k = Object.keys(ZOR), i = k.indexOf(uz.zor); uz.zor = k[(i + 1) % k.length]; return { text: _t`Padişahlık zorluğu: ${ZOR[uz.zor][0]}.` }; }
  return { err: "?" };
}

export function uzakHtml(g) {
  const uz = ensureUz(g); if (!uz) return "";
  const now = monthIdx(g), c = g.c.osm, C = g.court, M = C.mev, sl = C.sl, mc = C.mc;
  const b = (act, t, n) => `<button type="button" class="b s" data-rwp="${act}"${kapali(n)}>${etiket(t)}</button>`;
  const kan = Object.keys(KANAL).map(k => { const K = KANAL[k], s = uz.kanal[k], cost = scaledCost(g, K.cost);
    const n = K.need && g.owner[K.need] !== "osm" ? _t`Önce ${PROV[K.need].name} senin olmalı.` : c.gold < cost && _t("Hazine yetmiyor.");
    return satir("⛏", K.n, !s ? K.d : s.done === 1 ? "✓ " + _t("Bitti") : s.done === -1 ? _t("Yarım kaldı") : _t`Kazı sürüyor: ${s.end - now} ay`, s ? "" : b("kanal:" + k, _t("Kaz") + " · " + cost, n)); }).join("");
  const A = C.adl && C.adl.k;
  const ist = [
    [_t("Ambar"), M ? _t`${Math.round(M.ambar)} ay` : "?"],
    [_t("Fiyatlar"), M ? "×" + (M.fiyat || 1).toFixed(2) : "?"],
    [_t("Huzursuzluk"), yuzde(Math.round(c.unrest * 100))],
    [_t("Halk"), A ? Math.round(A.reaya) : "?"],
    [_t("Esnaf"), A ? Math.round(A.esnaf) : "?"],
    [_t("Kadılar"), mc ? (mc.kadi >= 70 ? _t("dürüst") : mc.kadi >= 50 ? _t("idare eder") : _t("rüşvetçi")) : "?"],
    [_t("Padişahın sağlığı"), sl ? Math.round(sl.saglik) : "?"],
  ].map(([k, v]) => `<span class="uz-k">${esc(k)}: <b>${esc(String(v))}</b></span>`).join("");
  const reh = [
    _t("Zaman kendiliğinden akar; her ay ordular yürür, hazine dolar ya da boşalır ve saraydan olaylar gelir. Soldaki paneldeki düğmeyle zamanı durdurur, yanındakiyle hızını seçersin. Bir pencere açıkken zaman bekler."),
    _t("Nizam sıfıra inerse devlet çöker. Rüşvet ve huzursuzluk nizamı kemirir; adil hükümler, tahrir ve iyi kadılar onu güçlendirir."),
    _t("Halk katmanları (reaya, esnaf, ulema, asker, saray) her kararınla değişir. Birini sürekli kırarsan isyan çıkar."),
    _t("Saray kartları: Divan işleri, Saltanat, Saray ve hanedan, Ordu ve dış işler, Büyük işler. Her biri ayrı bir dairedir."),
    _t("Sefer için önce Arz Odası'ndan savaş ilan et, sonra Babüsselam'dan orduyu yola çıkar. Padişah ordunun başındaysa savaş meclisi toplanır."),
    _t("'Neden değişti?' satırı geçen aydan bu aya neyin değiştiğini gösterir; altındaki olaylar sebebini anlatır."),
  ].map(t => `<li>${esc(t)}</li>`).join("");
  return `<div class="rw-pal rw-uz"><b>${esc(_t("Büyük işler ve İstanbul"))}</b>`
    + `<p>${esc(_t("İstanbul:"))}</p><div class="uz-ist">${ist}</div>`
    + `<p>${esc(_t("Kanal projeleri:"))}</p><div class="pn-satlar">${kan}</div>`
    + `<p>${esc(_t("Meydan okumalar: başlayınca geri alınmaz; tuttuğun her yıl şan getirir."))}</p><div class="pn-satlar">${Object.keys(MEYDAN).map(k => { const M = MEYDAN[k], m = (uz.mo || {})[k];
      return satir(M.i, M.n, !m ? M.d : m.st === "fail" ? "✗ " + _t("Bozuldu") : "✓ " + _t`Sürüyor: ${m.yil || 0} yıl`, m ? "" : b("mo:" + k, _t("Başla"), M.bad(g, { base: provCount(g) }) && _t("Şu an bu şartı zaten tutmuyorsun."))); }).join("")}`
    + satir("🎚", _t("Zorluk"), ZOR[uz.zor][0], b("zor:x", _t("Değiştir"))) + `</div>`
    + `<details class="uz-reh"><summary>${esc(_t("Padişahlık rehberi"))}</summary><ul>${reh}</ul></details></div>`;
}
export const _uzScenes = { elizScene, ligaScene, iskanScene, kanalEnd };
