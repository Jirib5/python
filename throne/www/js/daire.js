// Saray daireleri (0.84): mühürlü üç daire padişahın emriyle kurulur.
//  Darphane: akçenin ayarı (mevsim.js'teki ayar ve fiyatlarla aynı). Ayar düşükse ocak bozuk akçeyle maaşa isyan eder (1589 Beylerbeyi vakası); kalpazan avı.
//  Defterhane: tahrir gelirleri sağlamlaştırır; iltizam bugün para getirir, reayayı yıllarca ezer.
//  Yalı Köşkü ve Bostancı Ocağı: saray güvenliği, fesat azalır, hal' teşebbüsü daha kolay bastırılır; Boğaz'da kayık gezisi.
// Durum G.court.dr; aylık işler daireMonth, panel openDaire. Gelir çarpanı C.drMul realm.js finance içinde kullanılır.
import { _t, yuzde } from "./i18n.js";
import { monthIdx, logEv, atWar } from "./realm.js";
import { courtFx as fx, scaledCost, EXTRA_LOOKS, WHO_NAME } from "./court.js";
import { modal, toast } from "./ui.js";
import { ensureMev, mevsimAct } from "./mevsim.js";
import { clamp, esc } from "./util.js";
import { COUNTRIES, PROV } from "./world.js";
const countryName = k => (COUNTRIES[k] && COUNTRIES[k].short) || k;
const atWarO = (g, k) => atWar(g, "osm", k);

const roll = p => Math.random() < p;
EXTRA_LOOKS.darpemin = { full: true, age: 55, skin: "#d4a684", robe: "#5a4a2a", trim: "#c9a24a", inner: "#ece2cc", hat: "orfi", beard: "#8a8478", beardLen: 0.8 };
WHO_NAME.darpemin = _t("Darphane emini");
EXTRA_LOOKS.defteremin = { full: true, age: 48, skin: "#dcae8c", robe: "#2a4a3a", trim: "#b8963a", inner: "#ece2cc", hat: "orfi", beard: "#3a2a1a", beardLen: 0.6 };
WHO_NAME.defteremin = _t("Defter emini");
EXTRA_LOOKS.muneccim = { full: true, age: 52, skin: "#d8ab88", robe: "#2a3a6a", trim: "#c9a24a", inner: "#ece2cc", hat: "kavuk", beard: "#6a5a4a", beardLen: 0.9 };
WHO_NAME.muneccim = _t("Müneccimbaşı Takiyüddin");
EXTRA_LOOKS.nakkas = { full: true, age: 44, skin: "#dcae8c", robe: "#6a2a3a", trim: "#c9a24a", inner: "#ece2cc", hat: "takke", beard: "#2a1a10", beardLen: 0.5 };
WHO_NAME.nakkas = _t("Nakkaş Osman");

export const DAIRE = {
  darphane: { n: () => _t("Darphane"), cost: 30, mo: 6, who: "darpemin",
    d: () => _t("Darphane-i Amire kurulursa akçe ve sultani sarayın gözü önünde basılır. Ayar sağlam kaldıkça hazine her ay biraz kazanır."),
    od: () => _t("Ocakta gümüş eriyor, çekiçler sikke basıyor. Tağşiş hazineyi bir anda doldurur ama fiyatları hızlandırır; ayar 70'in altına düşerse ocak bozuk akçeyle maaşa razı olmaz.") },
  defter: { n: () => _t("Defterhane"), cost: 20, mo: 4, who: "defteremin",
    d: () => _t("Defterhane kurulursa vilayetler yeniden yazılır, gizlenen tımarlar ve kaçan vergiler ortaya çıkar."),
    od: () => _t("Raflarda vilayet vilayet tahrir defterleri. Yeni tahrir geliri kalıcı artırır; iltizam peşin para getirir ama köylüyü ezer.") },
  yali: { n: () => _t("Yalı Köşkü"), cost: 25, mo: 5, who: "bostanci",
    d: () => _t("Yalı Köşkü ve Bostancı Ocağı kurulursa saray kapıları sıkı tutulur; fesat azalır, ayaklanma günü padişahın yanında sadık bir ocak olur."),
    od: () => _t("Bostancıbaşı saray kapılarını, Boğaz kıyısını ve saltanat kayığını tutar. Fesat her ay biraz söner.") },
  // 0.90: nakkaşhane: şehnameler, surname, padişah portreleri
  nakkas: { n: () => _t("Nakkaşhane"), cost: 18, mo: 4, who: "nakkas",
    d: () => _t("Şehnameci Seyyid Lokman ile Nakkaş Osman saltanatın resimli tarihini yazmak istiyor. Nakkaşhane kurulursa seferler, düğünler ve padişahın hünerleri altın yaldızlı minyatürlerle kitaplaşır; bu kitaplar saltanatın sonunda da anılır."),
    od: () => _t("Uzun tezgâhlarda nakkaşlar, cetvelkeşler ve müzehhipler çalışıyor; boya taşları dövülüyor, altın varak kesiliyor.") },
  // 0.89: Takiyüddin'in Tophane rasathanesi (1577–1580)
  rasat: { n: () => _t("Rasathane"), cost: 35, mo: 8, who: "muneccim",
    d: () => _t("Müneccimbaşı Takiyüddin, Tophane sırtında yıldızları ölçecek bir rasathane istiyor: dev usturlablar, duvar kadranları, kandilli saatler. Kurulursa topçunun, gemicinin ve kâtibin hesabı düzelir. Ulema ise göğün sırlarına bakılmasından hoşlanmaz."),
    od: () => _t("Kulenin tepesinde halkalı küre dönüyor, kâtipler gece boyu yıldızların yerini yazıyor. Cebehane ve tersane geliştirmeleri daha ucuza çıkar. Ama medreselerde rasathane lafı açılınca kaşlar çatılıyor.") },
};
const DR_DEF = { kal: -99, tah: null, tahN: 0, ilt: 0, iltAt: -99, kay: -99, tef: -99, riot: -99, zay: -99, zic: null, zicOk: 0, saat: -99, yik: -999, med: 0, kitap: null, port: -99, portN: 0 };
export const dr = g => {
  const C = g.court; if (!C.dr) C.dr = { b: {} }; const D = C.dr;
  if (!D.b) D.b = {}; if (!D.eser) D.eser = [];
  for (const k in DR_DEF) if (D[k] === undefined) D[k] = DR_DEF[k];
  // 0.90.1: Hassa Mimarları'nın eski "İstanbul Rasathanesi" yapısı artık Rasathane dairesidir
  const P = C.pad; if (P && !D.b.rasat) {
    const w = (P.work || []).find(x => x.id === "rasathane"), t = monthIdx(g);
    if (P.done && P.done.rasathane != null) { D.b.rasat = { s: t, e: t, done: 1 }; delete P.done.rasathane; }
    else if (w) { D.b.rasat = { s: t, e: t + Math.max(1, Math.round((1 - w.prog) * 8)) }; P.work = P.work.filter(x => x !== w); }
  }
  return D;
};
// 1 açık, 0–1 arası yapım ilerleyişi, null kurulmamış
export function daireState(g) {
  if (!g.court || !g.court.dr) return {};
  const D = g.court.dr, now = monthIdx(g), o = {};
  for (const id in DAIRE) { const b = D.b[id]; if (b == null) continue; o[id] = now >= b.e ? 1 : clamp((now - b.s) / Math.max(1, b.e - b.s), 0, 0.99); }
  return o;
}
export const isOpen = (g, id) => daireState(g)[id] === 1;
const now = g => monthIdx(g);
const disip = (g, v) => { g.court.disiplin = clamp((g.court.disiplin ?? 55) + v, 0, 100); };
const nizam = (g, v) => { g.court.nizam = clamp((g.court.nizam ?? 50) + v, 0, 100); };
const adlK = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const pay = (g, v) => { const c = scaledCost(g, v); if (g.c.osm.gold < c) return false; g.c.osm.gold -= c; return true; };

// gelir çarpanı: darphanenin kazancı, tahrirler, bozuk ayar, iltizam
function mulOf(g) {
  const D = dr(g); let m = 0;
  if (isOpen(g, "darphane")) m += 0.02;
  m += Math.min(4, D.tahN) * 0.03;
  if (D.ilt > 0) m -= 0.03;
  return clamp(m, -0.15, 0.15);
}
// nakkaşhanenin kitapları: konu saltanattan seçilir
export function eserName(e) {
  if (e.k === "feth") return _t`${(PROV[e.a] && PROV[e.a].name) || e.a} Fetihnamesi`;
  if (e.k === "sur") return _t("Surname-i Hümayun");
  if (e.k === "huner") return _t("Hünername");
  return _t`Şehinşâhname, ${e.a}. cilt`;
}
function nextEser(g) {
  const D = dr(g), P = g.court.pad || {}, has = (k, a) => D.eser.some(e => e.k === k && (a == null || e.a === a));
  const fp = (P.seferP || []).filter(p => !has("feth", p)); if (fp.length) return { k: "feth", a: fp[fp.length - 1] };
  const H = g.court.harem; if (H && H.kids && H.kids.some(k => k.sunnet) && !has("sur")) return { k: "sur" };
  if (!has("huner")) return { k: "huner" };
  return { k: "sehinsah", a: D.eser.filter(e => e.k === "sehinsah").length + 1 };
}
export function nakEpilogue(g) {
  const D = g.court && g.court.dr; if (!D || !D.eser || !D.eser.length) return null;
  return _t("Nakkaşhane saltanatı kitaplara geçirdi: ") + D.eser.map(eserName).join(", ") + "." + (D.portN ? " " + _t`Padişahın ${D.portN} portresi yapıldı.` : "");
}
// hal' günü bostancıların katkısı (kaos.js)
export const yaliBonus = g => (g.court && isOpen(g, "yali") ? 0.12 : 0);

export function daireMonth(g, R) {
  const C = g.court; if (!C) return;
  const D = dr(g), t = now(g);
  for (const id in D.b) { const b = D.b[id]; if (!b.done && t >= b.e) { b.done = 1; fx.pres(g, 3); logEv(g, DAIRE[id].n(), _t`${DAIRE[id].n()} kuruldu; mührü söküldü.`, "olay", ["osm"]); } }
  // tahrir biter
  if (D.tah && t >= D.tah.e) {
    D.tah = null; D.tahN++;
    logEv(g, _t("Tahrir tamamlandı"), _t`Defterhane yeni tahriri bitirdi (${D.tahN}. defter). Vergiler sağlam kayda geçti.`, "olay", ["osm"]);
    if (roll(0.45)) R && R.events.push({ court: gizliTimar(g) });
  }
  if (D.ilt > 0) { D.ilt--; adlK(g, "reaya", -0.25); if (roll(0.08)) fx.unrest(g, 0.01, 4); }
  if (isOpen(g, "yali") && C.plot != null) C.plot = clamp(C.plot - 0.5, 0, 100);
  // bozuk akçeyle maaş: ocak ayaklanır
  const ay = ensureMev(g).ayar;
  if (ay < 70 && t - D.riot >= 24 && roll((70 - ay) * 0.006)) { D.riot = t; R && R.events.push({ court: beylerbeyi(g) }); }
  // rasathane: ziç tabloları, ulemanın homurtusu, geliştirme indirimi (court.js techCost)
  if (D.kitap && t >= D.kitap.e) { const k = D.kitap; D.kitap = null; D.eser.push({ k: k.k, a: k.a, y: g.y }); fx.pres(g, 5); logEv(g, eserName(k), _t`${eserName(k)} tamamlandı. Nakkaşhanenin minyatürleri Has Oda'da padişaha sunuldu.`, "olay", ["osm"]); }
  if (D.zic && t >= D.zic.e) { D.zic = null; D.zicOk = 1; fx.pres(g, 6); logEv(g, _t("Ziç-i Şehinşâhî"), _t("Rasathanenin yıldız tabloları tamamlandı. Takvim düzeldi; topçu ve gemici hesapları yeni cetvellerle yapılıyor."), "olay", ["osm"]); }
  if (isOpen(g, "rasat") && C.flags) C.flags.rasathane = 1;
  if (isOpen(g, "rasat") && !D.med && roll(0.2)) { const U = C.ulema; if (U && U.rel != null) U.rel = clamp(U.rel - 1, 0, 100); }
  C.rasatMul = isOpen(g, "rasat") ? (D.zicOk ? 0.82 : 0.9) : 1;
  C.drMul = mulOf(g);
}

// ------------------------------------------------------------ sahneler
function beylerbeyi(g) {
  const M = ensureMev(g), quell = clamp(0.3 + (g.court.disiplin ?? 55) / 250 + yaliBonus(g) * 2, 0.15, 0.8);
  return {
    bg: "divan", t: _t("Bozuk akçe divanı"), who: ["yeniceri", "darpemin"],
    x: _t`Ulufe günü kullara dağıtılan akçeler eğri ve kara çıktı; akçede gümüş yüzde ${Math.round(M.ayar)}. Yeniçeriler kazanları devirip Divan'a yürüdü. Akçeyi kestiren defterdarla Rumeli beylerbeyinin başını istiyorlar.`,
    adv: [["yeniceri", _t("Ağalar sözümü dinlemiyor hünkârım. Kaşıkla verdiğin akçe bakırdan ibaret.")], ["darpemin", _t("Hazine boştu efendim; ferman böyleydi.")]],
    ch: [
      { t: _t("Başları ver"), fx: g2 => { fx.pres(g2, -8); nizam(g2, -4); disip(g2, 4); fx.unrest(g2, -0.03); return _t("İki başı Divan avlusuna attılar. Ocak dağıldı ama kullar padişahtan baş almayı öğrendi."); } },
      { t: _t("Ulufeyi sağlam akçeyle yeniden öde"), cost: 40, fx: g2 => { M.ayar = Math.min(100, M.ayar + 5); disip(g2, 6); fx.pres(g2, 2); return _t("Hazineden eski sultaniler çıktı, ulufe yeniden sayıldı. Kazanlar yerine kondu."); } },
      { t: _t("Bostancılarla kapıyı tut"), chance: quell, fx: (g2, ok) => {
        if (ok) { disip(g2, -6); fx.pres(g2, 4); return _t("Bostancılar Orta Kapı'yı tuttu; ağalar kapı önünde dağıldı. Kimse baş alamadı ama ocak kinini sakladı."); }
        fx.unrest(g2, 0.06, 10); nizam(g2, -10); fx.pres(g2, -12); return _t("Kapı kırıldı. Yeniçeriler iki başı kendileri aldı; İstanbul üç gün yağmalandı."); } },
    ],
  };
}
function gizliTimar(g) {
  return {
    bg: "divan", t: _t("Gizlenen tımarlar"), who: ["defteremin"],
    x: _t("Yeni tahrir defterinde sipahilerin yıllardır deftere yazdırmadığı köyler çıktı. Kimi bey bu köyleri kendi çiftliği gibi işletiyor."),
    adv: [["defteremin", _t("Defter yalan söylemez hünkârım. Ama sipahi de kılıcıyla yaşar.")]],
    ch: [
      { t: _t("Köyleri hassaya geçir"), fx: g2 => { fx.gold(g2, 18); adlK(g2, "asker", -6); return _t("Köyler hass-ı hümayuna yazıldı. Hazine doldu, sipahiler surat astı."); } },
      { t: _t("Yeni tımar olarak dağıt"), fx: g2 => { adlK(g2, "asker", 6); fx.mor(g2, 0.05); return _t("Köyler genç sipahilere berat edildi. Ordu bir alay atlı kazandı."); } },
      { t: _t("Göz yum"), fx: g2 => { adlK(g2, "asker", 2); adlK(g2, "reaya", -3); return _t("Defter kapandı. Köylüler eski beylerine vergi vermeye devam etti."); } },
    ],
  };
}

// ------------------------------------------------------------ panel
function opts(g, id) {
  const D = dr(g), t = now(g), A = [];
  if (id === "darphane") {
    const M = ensureMev(g), act = k => { const r = mevsimAct(g, k); if (!r) return; if (r.err) { toast(r.err); openDaire(g, id, { onChange: onChg }); return; } again(g, id, r.text); };
    A.push({ text: _t("Akçenin ayarını düşür (tağşiş)"), danger: true, disabled: t - (M.ownTag ?? -99) < 24, reason: _t("Akçenin ayarı yakın zamanda düşürüldü. Bir daha denemek kıyamet koparır."), fn: () => act("tagsis") });
    A.push({ text: _t("Akçeyi tashih et") + " (" + scaledCost(g, 30) + ")", disabled: M.ayar >= 100 || t - (M.tasT ?? -99) < 12 || g.c.osm.gold < scaledCost(g, 30), reason: M.ayar >= 100 ? _t("Akçenin ayarı zaten tam.") : _t("Darphane hâlâ eski akçeleri topluyor. Biraz bekle."), fn: () => act("tashih") });
    const kc = t - D.kal < 12;
    A.push({ text: _t("Kalpazan avı") + " (" + scaledCost(g, 6) + ")", disabled: kc || M.ayar >= 100 || g.c.osm.gold < scaledCost(g, 6), reason: kc ? _t("Kalpazanlar daha yeni dağıtıldı.") : M.ayar >= 100 ? _t("Akçenin ayarı zaten tam.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 6)) return; D.kal = t; M.ayar = Math.min(100, M.ayar + 3); adlK(g, "esnaf", 2); again(g, id, roll(0.5)
        ? _t("Darphane emini Galata'da bir mahzen buldu: kalıplar, kırpılmış akçe, bakır külçe. Kalpazanlar kürek mahkûmu oldu.")
        : _t("Muhtesipler çarşıda kırpık akçe kesenleri yakaladı. Esnaf terazileri yeniden mühürlendi.")); } });
  } else if (id === "defter") {
    A.push({ text: _t("Yeni tahrir başlat") + " (" + scaledCost(g, 15) + ")", main: true, disabled: !!D.tah || D.tahN >= 4 || g.c.osm.gold < scaledCost(g, 15), reason: D.tah ? _t("Kâtipler hâlâ vilayetlerde.") : D.tahN >= 4 ? _t("Bütün vilayetler yeni yazıldı.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 15)) return; D.tah = { s: t, e: t + 12 }; adlK(g, "reaya", -4); fx.unrest(g, 0.02, 6); again(g, id, _t("Kâtipler ve emirler yola çıktı. Köy köy hane, çift, değirmen sayılacak; bir yıl sürer.")); } });
    const ic = t - D.iltAt < 36;
    A.push({ text: _t("Mukataaları iltizama ver") + " (+" + scaledCost(g, 40) + ")", danger: true, disabled: ic, reason: _t("Mültezimlerin sözleşmesi daha bitmedi."),
      fn: () => { D.iltAt = t; D.ilt = 24; fx.gold(g, 40); adlK(g, "reaya", -6); adlK(g, "esnaf", 3); again(g, id, _t("Mukataalar peşin akçeyle mültezimlere satıldı. Hazine bir anda doldu; köylü iki yıl mültezimin insafına kaldı.")); } });
  } else if (id === "yali") {
    const kc = t - D.kay < 6, tc = t - D.tef < 12;
    A.push({ text: _t("Kayıkla Boğaz gezisi") + " (" + scaledCost(g, 4) + ")", main: true, disabled: kc || g.c.osm.gold < scaledCost(g, 4), reason: kc ? _t("Kayıkhane yeni gezi için hazırlanıyor.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 4)) return; D.kay = t; fx.pres(g, 3); nizam(g, 1); again(g, id, pick([
        _t("Saltanat kayığı Kuruçeşme önünden geçerken kıyıdaki halk el salladı. Bostancıbaşı dümende, padişah köşkte."),
        _t("Rumelihisarı önünde bir balıkçı kayığına yaklaşıldı; padişah balıkçıya bir kese bağışladı. Hikâyesi bütün İstanbul'a yayıldı."),
        _t("Beykoz çayırında mola verildi; bostancılar helva pişirdi. Padişah bir gün olsun devlet işini unuttu."),
      ])); } });
    A.push({ text: _t("Bostancıbaşı'na teftiş emri") + " (" + scaledCost(g, 8) + ")", disabled: tc || g.c.osm.gold < scaledCost(g, 8), reason: tc ? _t("Bostancılar yeni teftişten döndü.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 8)) return; D.tef = t; if (g.court.plot != null) g.court.plot = clamp(g.court.plot - 12, 0, 100); fx.unrest(g, 0.01, 3); again(g, id, _t("Bostancılar geceleyin kahvehaneleri ve yalıları bastı. Fısıldayanlar sustu; birkaç ağa Bursa'ya sürüldü.")); } });
  } else if (id === "nakkas") {
    const nx = nextEser(g), full = D.eser.length >= 6;
    A.push({ text: _t`Kitap yazdır: ${eserName(nx)}` + " (" + scaledCost(g, 10) + ")", main: true, disabled: !!D.kitap || full || g.c.osm.gold < scaledCost(g, 10), reason: D.kitap ? _t("Nakkaşlar hâlâ öbür kitabın sayfalarında.") : full ? _t("Saltanatın kitapları yazıldı; nakkaşlar artık yalnızca tamir ediyor.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 10)) return; D.kitap = { ...nx, s: t, e: t + 18 }; again(g, id, _t`Seyyid Lokman metni yazmaya, Nakkaş Osman ilk sayfaların çizimine başladı: ${eserName(nx)}. On sekiz ay sürer.`); } });
    const pc = t - D.port < 24;
    A.push({ text: _t("Padişahın portresini yaptır") + " (" + scaledCost(g, 4) + ")", disabled: pc || g.c.osm.gold < scaledCost(g, 4), reason: pc ? _t("Son portrenin boyası daha kurumadı.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 4)) return; D.port = t; D.portN++; fx.pres(g, 2); again(g, id, pick([
        _t("Nakkaş Osman padişahı Has Oda'da, elinde mendil ve kalem, sağa dönük çizdi. Portre silsilenamede atalarının yanına kondu."),
        _t("Padişah atının üstünde, ardında bostancılar, avda resmedildi. Venedik balyosu bir kopyasını istedi."),
        _t("Nakkaşlar padişahı tahtında, vezirler sağında ve solunda çizdi. Sadrazam kendi yüzünün fazla yaşlı yapıldığından yakındı."),
      ])); } });
  } else if (id === "rasat") {
    const zc = t - D.zay < 12;
    A.push({ text: _t("Sefer için zayiçe çıkar") + " (" + scaledCost(g, 3) + ")", main: true, disabled: D.med || zc || g.c.osm.gold < scaledCost(g, 3), reason: D.med ? _t("Rasathane medreseyle paylaşıldı; zayiçe çıkarılmıyor.") : zc ? _t("Müneccimbaşı yıldızların yeniden dizilmesini bekliyor.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 3)) return; D.zay = t; const good = roll(0.6);
        if (good) { fx.mor(g, 0.06); fx.pres(g, 1); } else fx.mor(g, -0.03);
        again(g, id, good ? _t("Müneccimbaşı Merih'in Akrep burcuna girdiğini, sancağın uğurlu bir saatte açılacağını yazdı. Zayiçe ordugâhta okundu; askerin yüzü güldü.")
          : _t("Zayiçe kara çıktı: Zühal ters yürüyor. Müneccimbaşı susmayı önerdi ama haber ocağa sızdı; kullar söyleniyor.")); } });
    A.push({ text: _t("Ziç tablolarını yazdır") + " (" + scaledCost(g, 12) + ")", disabled: !!D.zic || D.zicOk || g.c.osm.gold < scaledCost(g, 12), reason: D.zicOk ? _t("Ziç tamamlandı.") : D.zic ? _t("Kâtipler hâlâ yıldız sayıyor.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 12)) return; D.zic = { s: t, e: t + 24 }; again(g, id, _t("Takiyüddin ve on altı yardımcısı Uluğ Bey'in eski tablolarını yeniden ölçmeye başladı. İki yıl sürer.")); } });
    const sc = t - D.saat < 24, rivals = ["ven", "fra", "ing", "hab"].filter(k => g.c[k] && g.c[k].alive && !atWarO(g, k));
    A.push({ text: _t("Elçiye kandilli saat hediye et") + " (" + scaledCost(g, 6) + ")", disabled: sc || !rivals.length || g.c.osm.gold < scaledCost(g, 6), reason: sc ? _t("Saatçiler yeni saati daha bitirmedi.") : !rivals.length ? _t("Hediye götürülecek dost bir elçi yok.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 6)) return; D.saat = t; const k = pick(rivals); fx.rel(g, k, 10); fx.pres(g, 2); again(g, id, _t`Rasathanede yapılan kandilli saat ${countryName(k)} elçisine verildi. Elçi saatin her saat başı çaldığını efendisine uzun bir mektupla anlattı.`); } });
  }
  A.push({ text: _t("Kapat") });
  return A;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
let onChg = null;
function again(g, id, msg) { toast(msg); onChg && onChg(); openDaire(g, id, { onChange: onChg }); }

function statusHtml(g, id) {
  const D = dr(g), t = now(g), rows = [];
  if (id === "darphane") {
    const M = ensureMev(g);
    rows.push([_t("Akçenin ayarı"), yuzde(Math.round(M.ayar))]);
    rows.push([_t("Fiyatlar (1566 = 100)"), Math.round(M.fiyat * 100) + ""]);
    rows.push([_t("Hazineye etkisi"), yuzde("+2")]);
    if (M.ayar < 70) rows.push([_t("Uyarı"), _t("Ocak bozuk akçeyle maaş almaktan bıktı.")]);
  } else if (id === "defter") {
    rows.push([_t("Biten tahrir"), D.tahN + " / 4" + "  (" + yuzde("+" + Math.min(4, D.tahN) * 3) + ")"]);
    if (D.tah) rows.push([_t("Süren tahrir"), _t`${D.tah.e - t} ay kaldı`]);
    if (D.ilt > 0) rows.push([_t("İltizam"), _t`${D.ilt} ay daha mültezimlerde (gelir −%3, reaya kırgın)`]);
  } else if (id === "yali") {
    rows.push([_t("Fesat"), g.court.plot != null ? Math.round(g.court.plot) + "" : "-"]);
    rows.push([_t("Hal' gününde"), _t("bastırma şansı +%12")]);
  } else if (id === "nakkas") {
    rows.push([_t("Biten kitaplar"), D.eser.length ? D.eser.map(eserName).join(", ") : "-"]);
    if (D.kitap) rows.push([_t("Süren kitap"), eserName(D.kitap) + " · " + _t`${D.kitap.e - t} ay kaldı`]);
    rows.push([_t("Portreler"), D.portN + ""]);
  } else if (id === "rasat") {
    rows.push([_t("Geliştirme masrafı"), yuzde(D.zicOk ? "−18" : "−10")]);
    rows.push([_t("Ziç"), D.zicOk ? _t("tamamlandı") : D.zic ? _t`${D.zic.e - t} ay kaldı` : _t("başlanmadı")]);
    if (g.court.ulema && g.court.ulema.rel != null) rows.push([_t("Ulemanın gönlü"), Math.round(g.court.ulema.rel) + ""]);
    if (D.med) rows.push([_t("Medrese"), _t("Rasathane müderrislerle paylaşılıyor.")]);
  }
  return `<p>${esc(DAIRE[id].od())}</p><table class="rwd-t">${rows.map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</table>`;
}

export function openDaire(g, id, o = {}) {
  onChg = o.onChange || null;
  const X = DAIRE[id]; if (!X || !g.court) return;
  const D = dr(g), st = daireState(g)[id];
  if (st == null) {
    const c = scaledCost(g, X.cost);
    if (id === "rasat" && now(g) - D.yik < 120) { modal(X.n(), _t("Rasathane fetvayla yıkıldı. Şeyhülislam yaşadıkça ve halk o geceyi unutmadıkça yeniden kurulamaz.") + "\n\n" + _t`${D.yik + 120 - now(g)} ay sonra yeniden konuşulabilir.`, [{ text: _t("Tamam"), main: true }]); return; }
    modal(X.n(), X.d() + "\n\n" + _t`Kuruluşu ${c} bin altın, ${X.mo} ay sürer.`, [
      { text: _t("Mührü sök, daireyi kur") + " (" + c + ")", main: true, disabled: g.c.osm.gold < c, reason: _t("Hazine yetmiyor."),
        fn: () => { if (!pay(g, X.cost)) return; const t = now(g); D.b[id] = { s: t, e: t + X.mo }; logEv(g, X.n(), _t`${X.n()} için temel atıldı.`, "olay", ["osm"]); toast(_t`${X.n()} için ustalar çağrıldı.`); onChg && onChg(); } },
      { text: _t("Şimdilik kalsın") },
    ]);
    return;
  }
  if (st < 1) { modal(X.n(), X.d() + "\n\n" + _t`Yapım sürüyor: ${D.b[id].e - now(g)} ay kaldı.`, [{ text: _t("Tamam"), main: true }]); return; }
  modal(X.n(), statusHtml(g, id), opts(g, id), "", true);
}
export const DAIRE_TEST = { beylerbeyi, gizliTimar, mulOf, nextEser };
