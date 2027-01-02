// Eyaletler ve beylerbeyileri (0.98.0). Kerem Kaya'nın 100 fikirlik listesinden taşra bölümü:
//  altı büyük eyalet, her birinin valisi (beylerbeyi), dört ölçülü karne (düzen, gelir, şikâyet, bağlılık),
//  valinin kendi arzı ile gerçeğin farkı (müfettiş ya da padişahın seyahati gerçeği gösterir),
//  biriken şikâyet defteri ve toplu arzuhal, görev süresiyle gelen yerleşme ve özerklik,
//  salyaneli eyalet (gelir eyalette kalır), yolda geçen ve sürüncemede kalabilen fermanlar, valilerin sicili.
// Durum G.court.ey içinde; aylık işler eyaletMonth, pencere realmui eyaletModal, düğmeler eyaletAct.
import { kis } from "./meclikis.js";
import { kisiAdi } from "./adlar.js";
import { _t } from "./i18n.js";
import { ek, unvan } from "./ek.js";
import { monthIdx, logEv, incomeBase, hooksR } from "./realm.js";
import { courtFx as fx, scaledCost, grow } from "./court.js";
import { PROV } from "./world.js";
import { clamp } from "./util.js";
import { usAdd } from "./kriz.js";
import { sira } from "./varyant.js";
import { ARZ } from "./arzyuz.js";

const roll = p => Math.random() < p;
const pick = a => a[Math.floor(Math.random() * a.length)];
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const rnd = (a, b) => a + Math.random() * (b - a);
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };

// [id, ad, merkez vilayet, vilayetler, simge]
export const EYALET = [
  ["rumeli", () => _t("Rumeli"), "sofya", ["edirne", "selanik", "sofya", "nigbolu", "varna", "belgrad", "bosna", "hersek", "yanya", "avlonya", "mora", "atina"], "🏔"],
  ["anadolu", () => _t("Anadolu"), "bursa", ["bursa", "izmir", "ankara", "konya", "antalya", "sinop"], "🌾"],
  ["budin", () => _t("Budin"), "budin", ["budin", "temesvar", "zigetvar", "egri", "kanije"], "🏰"],
  ["sam", () => _t("Şam"), "sam", ["sam", "halep", "trablussam", "kudus"], "🕌"],
  ["bagdat", () => _t("Bağdat"), "bagdat", ["bagdat", "basra", "musul"], "🌴"],
  ["misir", () => _t("Mısır"), "kahire", ["kahire", "iskenderiye", "said", "suveys"], "🐫"],
];
export const eyName = id => { const e = EYALET.find(x => x[0] === id); return e ? e[1]() : id; };
export const eyIcon = id => { const e = EYALET.find(x => x[0] === id); return e ? e[4] : "🗺"; };
const KEYS = ["duz", "gel", "sik", "bag"];
export const KN = { duz: () => _t("Düzen"), gel: () => _t("Gelir"), sik: () => _t("Şikâyet"), bag: () => _t("Bağlılık") };

const NAMES = ["Arnavud Mehmed Paşa", "Boşnak Hasan Paşa", "Çerkes Ahmed Paşa", "Gürcü Mustafa Paşa", "Kara Ali Paşa", "Uzun Hüseyin Paşa",
  "Deli Cafer Paşa", "Topal Osman Paşa", "Sarı Mahmud Paşa", "Hadım Yusuf Paşa", "Lala Mehmed Paşa", "Hırvat Ömer Paşa",
  "Tiryaki Hasan Paşa", "Kuyucu Murad Paşa", "Nasuh Paşa", "Derviş Paşa", "Hafız Ahmed Paşa", "Halil Paşa", "Ekmekçizade Ahmed Paşa",
  "Sofu Sinan Paşa", "Mere Hüseyin Paşa", "Dilaver Paşa", "Kasım Paşa", "Bıyıklı Mustafa Paşa", "Tatar Ali Paşa"];
const freeName = E => { const used = new Set(Object.values(E.e).map(x => x.v && x.v.nm).concat((E.hist || []).slice(-6).map(h => h.nm))); const f = NAMES.filter(n => !used.has(n)); return E.yil > 1622 ? kisiAdi("vali", [...used]) : pick(f.length ? f : NAMES); };
// vali: hüner (1-10), dürüstlük (0-100), bağlılık eğilimi (0-100)
const newVali = (E, o = {}) => ({ nm: o.nm || freeName(E), hb: o.hb != null ? o.hb : ri(3, 8), dur: o.dur != null ? o.dur : ri(30, 85), sad: o.sad != null ? o.sad : ri(45, 85), kind: o.kind || "" });

const owned = (g, id) => { const e = EYALET.find(x => x[0] === id); return e && g.owner[e[2]] === "osm"; };
export const activeEy = g => EYALET.filter(e => g.owner[e[2]] === "osm").map(e => e[0]);
export const eyInc = (g, id) => { const e = EYALET.find(x => x[0] === id); return e ? e[3].filter(p => PROV[p] && g.owner[p] === "osm").reduce((t, p) => t + PROV[p].inc, 0) : 0; };

export function ensureEy(g) {
  const C = g.court; if (!C) return null;
  const now = monthIdx(g);
  if (!C.ey) C.ey = { e: {}, hist: [], next: now + 5, sey: null, seyAt: -99, lastArz: {} };
  const E = C.ey; E.yil = g.y;
  for (const [id] of EYALET) {
    if (!owned(g, id)) continue;
    if (!E.e[id]) {
      const v = newVali(E);
      E.e[id] = { v: { ...v, since: now - ri(0, 36) }, k: { duz: ri(45, 65), gel: ri(45, 60), sik: ri(20, 40), bag: v.sad }, sal: 0, sk: ri(0, 4), seen: -99, bribed: 0, fer: null, hilAt: -99, azlAt: -99, mufAt: -99 };
    }
  }
  if (!hooksR.eyIncMul) hooksR.eyIncMul = eyIncMul;
  return E;
}
const tenure = (g, x) => monthIdx(g) - x.v.since;

// valinin kendi arzı: dürüstlüğü azsa rakamları güzelleştirir
export function reported(g, id) {
  const x = g.court.ey.e[id]; if (!x) return null;
  const now = monthIdx(g);
  if (x.seen >= now && !x.bribed) return { ...x.k, src: "muf" };
  const lie = (100 - x.v.dur) * 0.32 + (x.bribed && x.seen >= now ? 6 : 0);
  const r = { src: x.seen >= now ? "muf" : "arz" };
  for (const k of KEYS) r[k] = clamp(Math.round(k === "sik" ? x.k[k] - lie : x.k[k] + lie * (k === "bag" ? 0.6 : 1)), 0, 100);
  return r;
}

// gelir: eyaletlerin gelir karnesi devletin gelirine küçük bir çarpan olarak eklenir; salyaneli eyaletin gelirinin bir kısmı eyalette kalır
export function eyIncMul(g) {
  const E = g.court && g.court.ey; if (!E) return 0;
  const base = Math.max(1, incomeBase(g, "osm")); let m = 0;
  for (const id in E.e) { if (!owned(g, id)) continue; const x = E.e[id], w = eyInc(g, id) / base; m += w * ((x.k.gel - 50) * 0.003 - (x.sal ? 0.35 : 0) - (x.k.bag < 15 && !x.sal ? 0.5 : 0)); }
  return m;
}

// ---------- vali adayları: kapıkulu, yerli bey, peşkeşçi; bazen eski bir vali (sicili belli)
export function candidates(g, id) {
  const E = g.court.ey;
  const L = [
    { ...newVali(E, { hb: ri(4, 7), dur: ri(65, 90), sad: ri(75, 92), kind: "kul" }), x: _t("Enderun'dan yetişme bir kapıkulu. Sadakati tam; eyaleti tanımıyor.") },
    { ...newVali(E, { hb: ri(7, 9), dur: ri(40, 70), sad: ri(35, 55), kind: "yerli" }), x: _t("Eyaletin yerli beylerinden. Yolları, aşiretleri, kadıları tanır; ama İstanbul'dan çok kendi ailesine bağlı.") },
    { ...newVali(E, { hb: ri(3, 6), dur: ri(15, 40), sad: ri(55, 75), kind: "peskes" }), x: _t`Kapıya ağır bir peşkeş yolladı: ${scaledCost(g, 6)} altın. Kesesi dolu; dürüstlüğü şüpheli.`, peskes: 6 },
  ];
  const old = (E.hist || []).filter(h => h.e !== id && monthIdx(g) - (h.at || 0) < 240 && h.why !== "olum" && h.why !== "isyan" && !Object.values(E.e).some(x => x.v.nm === h.nm)).slice(-5);
  if (old.length && roll(0.6)) { const h = pick(old); L[ri(0, 1)] = { nm: h.nm, hb: h.hb, dur: h.dur, sad: clamp(h.sad + ri(-5, 5), 20, 95), kind: "eski", x: _t`Daha önce ${eyName(h.e)} valisiydi; ${Math.max(1, Math.round(h.ay / 12))} yıl kaldı, eyaleti ${h.duz >= 55 ? _t("düzenli") : h.duz >= 40 ? _t("idare eder hâlde") : _t("karışık")} bıraktı.` }; }
  return L;
}
function leave(g, id, why) {
  const E = g.court.ey, x = E.e[id]; if (!x) return;
  E.hist.push({ nm: x.v.nm, hb: x.v.hb, dur: x.v.dur, sad: x.v.sad, e: id, ay: tenure(g, x), duz: Math.round(x.k.duz), why, at: monthIdx(g) });
  if (E.hist.length > 24) E.hist.shift();
}
export function appoint(g, id, c) {
  const E = g.court.ey, x = E.e[id], now = monthIdx(g);
  x.v = { nm: c.nm, hb: c.hb, dur: c.dur, sad: c.sad, kind: c.kind, since: now };
  x.k.bag = clamp(c.sad - (x.sal ? 0 : 5), 0, 100); x.k.sik = clamp(x.k.sik - 10, 0, 100); x.sk = Math.max(0, x.sk - 4); x.seen = -99; x.bribed = 0; x.azlAt = now; x.fer = null;
  if (c.peskes) fx.gold(g, c.peskes);
  if (c.peskes) g.court.rusvet = clamp((g.court.rusvet || 0) + 2, 0, 100);
  logEv(g, _t`${eyName(id)} beylerbeyiliğine ${unvan(c.nm)}`, _t`${unvan(c.nm)} ${eyName(id)} eyaletine vali olarak gönderildi.`, "hukumdar", ["osm"]);
}
export function appointScene(g, id, why) {
  const L = candidates(g, id);
  return { bg: "divan", t: _t`${eyName(id)} beylerbeyiliği`, ...kis(g, "beylerbeyi"),
    x: (why ? why + " " : "") + _t`${eyName(id)} eyaletine yeni bir beylerbeyi gerek. Sadrazam üç ad getirdi.`,
    ch: L.map((c, i) => ({ t: `${unvan(c.nm)} · ${_t("hüner")} ${c.hb}/10 · ${c.x}`, main: i === 0, fx: g => { appoint(g, id, c); return _t`Berat yazıldı, tuğra çekildi. ${unvan(c.nm)} yola çıktı.`; } })) };
}

// ---------- fermanlar: yola çıkar, bir iki ayda varır; valinin bağlılığı uygulanıp uygulanmayacağını belirler
export const FERMAN = {
  af: { t: () => _t("Vergi affı"), d: () => _t("Ağır yük altındaki köylünün bir yıllık ek vergi affedilir. Şikâyet azalır; hazine biraz kaybeder."), ic: "📜", cost: 3 },
  eskiya: { t: () => _t("Eşkıya takibi"), d: () => _t("Valiye yollarda eşkıyayı temizleme emri. Düzen artar; Anadolu'da celali gücü azalır."), ic: "⚔", cost: 2 },
  asker: { t: () => _t("Asker yazımı"), d: () => _t("Eyaletten sefer için yiğit yazılır. Kaynak asker artar; köylü hoşnutsuz olur."), ic: "🛡", cost: 1 },
};
export function sendFerman(g, id, t) {
  const E = ensureEy(g), x = E.e[id], now = monthIdx(g);
  if (!x || !FERMAN[t]) return { err: "?" };
  if (x.fer) return { err: _t("Bu eyalete giden bir ferman hâlâ yolda.") };
  const cost = scaledCost(g, FERMAN[t].cost); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
  g.c.osm.gold -= cost;
  const far = { rumeli: 1, anadolu: 1, budin: 2, sam: 2, bagdat: 3, misir: 2 }[id] || 2;
  x.fer = { t, at: now, due: now + far };
  return { text: _t`${FERMAN[t].t()} fermanı mühürlendi; ulak ${eyName(id)} yoluna çıktı. ${far} ay içinde varır.` };
}
function fermanArrives(g, id, x) {
  const f = x.fer; x.fer = null;
  const ok = roll(clamp(0.3 + x.k.bag / 100 * 0.55 + (x.v.dur - 50) / 300 + (x.seen >= monthIdx(g) ? 0.1 : 0), 0.1, 0.95));
  const half = !ok && roll(0.5);
  const nm = eyName(id), F = FERMAN[f.t].t();
  if (f.t === "af") {
    usAdd(g, "uzlas", 1); if (ok) { x.k.sik = clamp(x.k.sik - 25, 0, 100); x.sk = Math.max(0, x.sk - 5); x.k.duz = clamp(x.k.duz + 4, 0, 100); adlMod(g, "reaya", 2); fx.gold(g, -3); }
    else { x.k.sik = clamp(x.k.sik - 4, 0, 100); g.court.rusvet = clamp((g.court.rusvet || 0) + 1, 0, 100); }
  } else if (f.t === "eskiya") {
    const k = ok ? 14 : half ? 5 : 0; x.k.duz = clamp(x.k.duz + k, 0, 100);
    if (id === "anadolu" && g.court.cel) g.court.cel.g = Math.max(0, g.court.cel.g - (ok ? 6 : half ? 2 : 0));
  } else if (f.t === "asker") {
    const n = Math.round(eyInc(g, id) * (ok ? 260 : half ? 120 : 0)); g.c.osm.mp += n; adlMod(g, "reaya", ok ? -2 : -1);
    x.k.sik = clamp(x.k.sik + (ok ? 6 : 3), 0, 100);
  }
  const txt = ok ? _t`${F} fermanı ${nm} kazalarında okundu ve uygulandı.` : half ? _t`${F} fermanı ${ek(nm, "de")} yarım yamalak uygulandı; kadılar valiyi ağırdan almakla suçluyor.` : _t`${F} fermanı ${ek(nm, "de")} sürüncemede kaldı. Vali "mahallin şartları müsait değil" diye cevap yazdı.`;
  logEv(g, ok ? _t`Ferman uygulandı: ${nm}` : _t`Ferman sürüncemede: ${nm}`, txt, "olay", ["osm"]);
  if (!ok && !half) x.k.bag = clamp(x.k.bag - 2, 0, 100);
}

// ---------- sahneler
function arzuhalScene(g, id) {
  const E = g.court.ey, x = E.e[id], n = ri(120, 480), nm = eyName(id), yuz = sira(g, "arz", ARZ.length + 1);
  if (yuz < ARZ.length) return { bg: "divan", gel: "arzuhal:" + id, ...ARZ[yuz](g, x, nm) };
  const fake = x.v.dur >= 60 && roll(0.35);   // rakip beylerin düzdüğü sahte imzalar
  return { bg: "divan", t: _t`Toplu dilekçe: ${nm}`, gel: "arzuhal:" + id, ...kis(g, "arzuhal"), nes: "rulo",
    x: _t`${nm} kazalarından ${n} imzalı bir dilekçe geldi. Köylü valinin adamlarının salgın üstüne salgın saldığını, kadıların sustuğunu yazıyor. Dilekçeyi getiren ihtiyarlar Kubbealtı'nın kapısında bekliyor.`,
    ch: [
      { t: _t("Müfettiş gönder"), cost: 3, main: true, fx: g => { E.mufGo = E.mufGo || {}; E.mufGo[id] = monthIdx(g) + 2; x.sk = Math.max(0, x.sk - 4); return _t("Hassa'dan güvenilir bir müfettiş, kâtipleriyle yola çıktı. İki ay sonra defterini getirecek."); } },
      { t: _t("İmzaları soruştur"), fx: g => { x.sk = 0; if (fake) { x.k.bag = clamp(x.k.bag + 5, 0, 100); fx.pres(g, 1); return _t("Kâtipler imzaları tek tek okudu: yarısı aynı elden çıkmış. Dilekçeyi valinin rakibi olan bir sancak beyi düzmüş. Vali, padişahın adaletine dua ediyor."); } adlMod(g, "reaya", 2); x.k.sik = clamp(x.k.sik + 4, 0, 100); return _t("İmzalar gerçek; köy köy, mahalle mahalle. Soruşturma uzadıkça köylünün sabrı daralıyor ama sesinin duyulduğunu biliyor."); } },
      { t: _t("Valiyi hemen görevden al"), fx: g => { leave(g, id, "azl"); x.sk = 0; adlMod(g, "reaya", 3); return { text: _t("Görevden alma fermanı yazıldı. İhtiyarlar sevinçle köylerine döndü."), next: appointScene(g, id, _t("Eski vali halkın şikâyetiyle görevden alındı.")) }; } },
      { t: _t("Dilekçeyi kadıya havale et"), fx: g => { x.sk = Math.round(x.sk / 2); adlMod(g, "reaya", -2); return _t("Dilekçe mahallin kadısına gönderildi. Kadı valiyle aynı sofrada yemek yer; köylü bunu biliyor."); } },
    ] };
}
function mufettisScene(g, id) {
  const E = g.court.ey, x = E.e[id], nm = eyName(id), now = monthIdx(g);
  x.mufAt = now;
  const bribed = roll((100 - x.v.dur) / 260);
  x.seen = now + 12; x.bribed = bribed ? 1 : 0;
  const r = reported(g, id);
  const show = k => `${KN[k]()} ${Math.round(r[k])}`;
  const corrupt = !bribed && x.v.dur < 45;
  return { bg: "divan", t: _t`Müfettişin defteri: ${nm}`, ...kis(g, "mufettis"), nes: "rulo",
    x: _t`Müfettiş ${ek(nm, "den")} döndü ve defterini açtı: ${KEYS.map(show).join(" · ")}.` + " " + (bribed ? _t("Defter temiz; vali hakkında tek kötü söz yok. Müfettiş yeni bir kürk giymiş.") : corrupt ? _t`Defterde valinin kâtiplerinin kayda geçmeyen salgınları, el konan tımarlar var. ${unvan(x.v.nm)} keseyi doldurmuş.` : _t`Defter valinin raporuyla aşağı yukarı aynı. ${unvan(x.v.nm)} eyaleti dürüstçe yönetiyor.`),
    ch: corrupt ? [
      { t: _t("Görevden al ve malına el koy"), main: true, fx: g => { fx.gold(g, 4 + Math.round((100 - x.v.dur) / 15)); adlMod(g, "reaya", 3); leave(g, id, "musadere"); usAdd(g, "sert", 3); return { text: _t("Valinin konağı mühürlendi, sandıkları Hazine'ye taşındı."), next: appointScene(g, id, _t("Eski vali müfettişin defteriyle görevden alındı.")) }; } },
      { t: _t("Uyar, bir daha olmasın"), fx: g => { x.v.dur = clamp(x.v.dur + 15, 0, 100); x.k.bag = clamp(x.k.bag + 3, 0, 100); return _t("Valiye sert bir name yazıldı. Bir süre eli ayağı titreyecek."); } },
      { t: _t("Defteri kapat, bir payı Hazine'ye girsin"), fx: g => { fx.gold(g, 3); g.court.rusvet = clamp((g.court.rusvet || 0) + 2, 0, 100); adlMod(g, "reaya", -3); return _t("Vali sessizce bir kese yolladı. Defter rafa kaldırıldı; köylü beklemeye devam ediyor."); } },
    ] : [{ t: _t("Defteri Defterhane'ye kaldır"), main: true, fx: g => { if (!bribed) x.k.bag = clamp(x.k.bag + 3, 0, 100); return _t("Bir yıl boyunca bu eyaletin gerçek hâlini biliyorsun."); } }] };
}
function ozerkScene(g, id) {
  const E = g.court.ey, x = E.e[id], nm = eyName(id), y = Math.floor(tenure(g, x) / 12);
  return { bg: "divan", t: _t`${ek(nm, "den")} yıllık vergi gelmiyor`, ...kis(g, "asivali"), nes: "sandik",
    x: _t`${unvan(x.v.nm)} ${y} yıldır ${nm} valisi. Kendi sekbanlarını besliyor, kadıları kendisi atıyor; bu yıl İstanbul'un payını "yollar emin değil" diye göndermedi. Divanda "vali kendi adına hutbe okutacak" diyenler var.`,
    ch: [
      { t: _t("Hil'at ve name gönder"), cost: 3, main: true, fx: g => { x.k.bag = clamp(x.k.bag + 14, 0, 100); return _t("Samur kürk ve padişahın namesi vardı. Vali hazineyi yola çıkardı; ama gücünü de gösterdi."); } },
      { t: _t("Görevden al"), fx: g => { if (x.k.bag < 30 && roll(0.45)) { leave(g, id, "isyan"); x.k.duz = clamp(x.k.duz - 25, 0, 100); fx.unrest(g, 0.05); logEv(g, _t`${nm} valisi isyan etti`, _t`Görevden alınan ${unvan(x.v.nm)} beratı tanımadı; yeni vali eyalete kılıçla girdi.`, "savas", ["osm"]); return { text: _t`${unvan(x.v.nm)} görevden alma fermanını yırttı. Eyalet karıştı; yeni vali sekbanlarla girmek zorunda.`, next: appointScene(g, id, _t("Eski vali isyan etti.")) }; } leave(g, id, "azl"); return { text: _t("Vali fermanı öptü, başına koydu ve konağını boşalttı."), next: appointScene(g, id) }; } },
      { t: _t("Eyaleti salyaneli yap"), fx: g => { x.sal = 1; x.k.bag = clamp(x.k.bag + 20, 0, 100); return _t("Eyaletin geliri artık eyalette harcanacak; İstanbul'a yalnız artan pay gelecek. Vali memnun."); } },
    ] };
}
function seyahatScene(g) {
  const E = g.court.ey, S = E.sey;
  return { bg: "sehir", t: S.to === "edirne" ? _t("Edirne'de padişah") : _t("Bursa'da padişah"), ...kis(g, "halk"),
    x: (S.to === "edirne" ? _t("Padişah Edirne Sarayı'na indi. Av meydanlarından dönerken köylülerin, kadıların, sipahilerin derdini kendi dinledi.") : _t("Padişah Bursa'da, atalarının türbelerini ziyaret etti. Ulu Cami'nin avlusunda köylü önünü kesti; tek tek dinlendi."))
      + " " + _t("Artık bu eyaletlerin gerçek hâlini kendi gözünle gördün. Ama İstanbul'dan uzakta geçen her ay, sarayda fısıltılar büyüyor."),
    ch: [{ t: _t("Saraya dön"), main: true, fx: g => { return _t("Alay İstanbul'a döndü. Görüp işittiklerin bir yıl boyunca aklında."); } }] };
}

// ---------- aylık işler
export function eyaletMonth(g, R) {
  const E = ensureEy(g); if (!E) return;
  const C = g.court, now = monthIdx(g), cel = C.cel ? C.cel.g : 0;
  let ev = null;
  for (const id of Object.keys(E.e)) {
    const x = E.e[id];
    if (!owned(g, id)) { delete E.e[id]; continue; }
    const v = x.v, ty = tenure(g, x) / 12;
    const set = ty >= 4 ? 4 : ty;   // görev süresi: ilk dört yıl yerleşme, sonrası kökleşme
    const T = {
      duz: 28 + v.hb * 4.5 + (v.dur - 50) * 0.12 + (C.nizam - 50) * 0.35 - (id === "anadolu" ? cel * 0.35 : 0) + (x.sal ? 8 : 0) + set * 2,
      gel: 38 + v.hb * 4 + (v.dur - 50) * 0.35 + (x.k.duz - 50) * 0.25 + set,
      sik: 62 - v.dur * 0.5 - (x.k.duz - 50) * 0.3 + ((C.rusvet || 0) - 30) * 0.3 - (x.sal ? 6 : 0),
      bag: v.sad - Math.max(0, ty - 4) * 4 + (x.sal ? 12 : 0),
    };
    for (const k of KEYS) x.k[k] = clamp(x.k[k] + (T[k] - x.k[k]) * 0.1 + rnd(-1.5, 1.5), 0, 100);
    x.sk += x.k.sik / 100 * rnd(0.4, 1.4);
    if (x.k.duz < 22) fx.unrest(g, 0.004);
    if (x.fer && now >= x.fer.due) fermanArrives(g, id, x);
    if (E.mufGo && E.mufGo[id] && now >= E.mufGo[id]) { delete E.mufGo[id]; if (!ev) ev = mufettisScene(g, id); }
    // valinin ölümü: uzun görevde nadiren
    if (ty > 6 && roll(0.006)) { leave(g, id, "olum"); logEv(g, _t`${eyName(id)} valisi vefat etti`, _t`${unvan(v.nm)} ${ek(eyName(id), "de")} vefat etti.`, "olay", ["osm"]); appoint(g, id, candidates(g, id)[0]); }
  }
  // padişahın seyahati
  if (E.sey && now >= E.sey.back) {
    for (const id of E.sey.ey) if (E.e[id]) { E.e[id].seen = now + 12; E.e[id].bribed = 0; }
    if (!ev) ev = seyahatScene(g); E.sey = null;
  } else if (E.sey) C.plot = clamp((C.plot || 0) + 2.5, 0, 100);
  if (!R || !R.events) return;
  if (ev) { R.events.push({ court: ev }); return; }
  if (now < E.next) return;
  // eşik: biriken şikâyet → toplu arzuhal; uzun görev + düşük bağlılık → irsaliye kesilir
  const ids = Object.keys(E.e);
  const arz = ids.filter(id => E.e[id].sk >= 10 && now - ((E.arzAt || {})[id] ?? -99) >= 20).sort((a, b) => E.e[b].sk - E.e[a].sk)[0];
  if (arz) { E.next = now + 6; (E.arzAt || (E.arzAt = {}))[arz] = now; R.events.push({ court: arzuhalScene(g, arz) }); return; }
  const oz = ids.find(id => !E.e[id].sal && tenure(g, E.e[id]) >= 60 && E.e[id].k.bag < 40 && now - (E.lastArz[id] || -99) > 24);
  if (oz) { E.next = now + 4; E.lastArz[oz] = now; R.events.push({ court: ozerkScene(g, oz) }); return; }
}

// ---------- oyuncu eylemleri
// Kapıya gelen köylü (2.2): üç ayda bir, en çok şikâyeti olan eyaletten; dinleyince o ay gerçek karne görünür ve vali hakkında doğruyu söyler
export function dertVar(g) { const E = ensureEy(g), now = monthIdx(g); if (!E || now - (E.dertAt ?? -99) < 3) return null; return Object.keys(E.e).filter(id => E.e[id].sk >= 3).sort((a, b) => E.e[b].sk - E.e[a].sk)[0] || null; }
export function eyaletAct(g, kind, id) {
  const E = ensureEy(g), x = E.e[id], now = monthIdx(g);
  if (kind === "sey") {
    if (E.sey) return { err: _t("Padişah zaten yolda.") };
    if (g.court.pad && g.court.pad.sefer) return { err: _t("Padişah seferde.") };
    if (now - E.seyAt < 24) return { err: _t`Son seyahatten bu yana iki yıl geçmedi (${24 - (now - E.seyAt)} ay).` };
    const cost = scaledCost(g, 6); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= cost; E.seyAt = now;
    const ey = id === "edirne" ? ["rumeli", "budin"] : ["anadolu", "sam"];
    E.sey = { to: id, back: now + 3, ey };
    for (const e of ey) if (E.e[e]) { E.e[e].k.duz = clamp(E.e[e].k.duz + 5, 0, 100); E.e[e].k.bag = clamp(E.e[e].k.bag + 6, 0, 100); E.e[e].sk = Math.max(0, E.e[e].sk - 3); }
    adlMod(g, "reaya", 3); grow(g, "siyasi", 0.4);
    logEv(g, id === "edirne" ? _t("Padişah Edirne yolunda") : _t("Padişah Bursa yolunda"), _t("Padişah alayı üç aylığına İstanbul'dan çıktı."), "hukumdar", ["osm"]);
    return { text: id === "edirne" ? _t("Alay Edirne yoluna çıktı. Üç ay sonra Rumeli ve Budin'in gerçek hâlini kendi gözünle görmüş olacaksın.") : _t("Alay Bursa yoluna çıktı. Üç ay sonra Anadolu ve Şam'ın gerçek hâlini kendi gözünle görmüş olacaksın.") };
  }
  if (!x) return { err: _t("Bu eyalet elinde değil.") };
  if (kind === "dinle") {
    if (dertVar(g) !== id) return {};
    E.dertAt = now; x.sk = Math.max(0, x.sk - 3); x.k.sik = clamp(x.k.sik - 5, 0, 100); if (x.seen < now + 1) { x.seen = now + 1; x.bribed = 0; } adlMod(g, "reaya", 1);
    return { text: x.v.dur < 45 ? _t("Vali rüşvet yiyor, hünkârım!") : x.k.duz < 42 ? _t("Yolda eşkıya var, vali yetişemiyor.") : x.k.gel < 45 ? _t("Vali iyi adam ama tarla kurudu.") : _t("Vali dürüsttür. Vergi ağır, o kadar.") };
  }
  if (kind === "hil") {
    if (now - x.hilAt < 12) return { err: _t("Bu valiye bu yıl hil'at gitti.") };
    const cost = scaledCost(g, 3); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= cost; x.hilAt = now; usAdd(g, "uzlas", 1); x.k.bag = clamp(x.k.bag + 10, 0, 100); x.v.sad = clamp(x.v.sad + 3, 0, 100);
    return { text: _t`${unvan(x.v.nm)} samur kürkü giydi, namenin önünde üç kez yer öptü.` };
  }
  if (kind === "muf") {
    if (E.mufGo && E.mufGo[id]) return { err: _t("Müfettiş zaten yolda.") };
    if (now - x.mufAt < 12) return { err: _t("Bu eyalete bu yıl müfettiş gitti.") };
    const cost = scaledCost(g, 3); if (g.c.osm.gold < cost) return { err: _t("Hazine yetmiyor.") };
    g.c.osm.gold -= cost; E.mufGo = E.mufGo || {}; E.mufGo[id] = now + 2;
    return { text: _t`Müfettiş ${eyName(id)} yoluna çıktı; iki ay sonra defterini getirecek.` };
  }
  if (kind === "sal") {
    x.sal = x.sal ? 0 : 1;
    if (x.sal) { x.k.bag = clamp(x.k.bag + 8, 0, 100); usAdd(g, "uzlas", 2); return { text: _t`${eyName(id)} salyaneli oldu: geliri eyaletin askerine ve yollarına harcanacak, İstanbul'a az gelecek.` }; }
    x.k.bag = clamp(x.k.bag - 10, 0, 100); return { text: _t`${eyName(id)} yeniden hazineye bağlandı. Vali kesesinin daraldığını biliyor.` };
  }
  if (kind === "azl") {
    if (now - x.azlAt < 6) return { err: _t("Vali daha yeni atandı.") };
    leave(g, id, "azl"); usAdd(g, "sert", 2);
    return { scene: appointScene(g, id, _t`${unvan(x.v.nm)} padişahın emriyle görevden alındı.`) };
  }
  if (FERMAN[kind]) return sendFerman(g, id, kind);
  return { err: "?" };
}
export const eySummary = g => {
  const E = g.court && g.court.ey; if (!E) return null;
  const ids = Object.keys(E.e); if (!ids.length) return null;
  const r = ids.map(id => reported(g, id));
  return { n: ids.length, duz: Math.round(r.reduce((t, x) => t + x.duz, 0) / ids.length), sal: ids.filter(id => E.e[id].sal).length, sk: Math.max(...ids.map(id => Math.round(E.e[id].sk))) };
};
export const _eyScenes = { arzuhalScene, mufettisScene, ozerkScene, seyahatScene, appointScene };
