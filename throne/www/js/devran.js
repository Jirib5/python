// Devran (2.46): uzun ve rahat giden saltanat kendi derdini doğurur.
//  1) Denge: dolu kasa masraf çıkarır (realm.js finance → dolu), 80'in üstündeki nizam ve 200'ün üstündeki şan yavaşça erir.
//  2) Büyük İttifak: yıllarca barış ve bolluk olunca komşular birleşir. Haber → son hazırlık → savaş → iki cephe meclisi → hesap.
//     Durum G.court.dvr = { next, st, who, at, n0, w0, b, kac }: st 0 sakin, 1 haber geldi, 2 hazırlık bitti, 3 savaş.
import { _t } from "./i18n.js";
import { monthIdx, logEv, declare, makePeace, addArmy, armyTotal, incomeBase, atWar, pxy, setOwner, fleetTotal } from "./realm.js";
import { courtFx as fx, scaledCost, reignMonths } from "./court.js";
import { COUNTRIES, PROV, PIDS } from "./world.js";
import { kis } from "./meclikis.js";
import { clamp } from "./util.js";

const ADAY = ["hab", "ven", "isp", "pap", "saf", "rus", "leh"];
const AD = id => COUNTRIES[id].short;
const liste = L => L.map(AD).join(", ");
const benim = g => PIDS.filter(p => g.owner[p] === "osm");
const uzak = (a, b) => { const p = pxy(a), q = pxy(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
// düşmanın bize en yakın şehri ve onun karşısındaki şehrimiz
function sinir(g, c) { let b = null, bd = 1e9; const M = benim(g); for (const p of PIDS) if (g.owner[p] === c) for (const q of M) { const d = uzak(p, q); if (d < bd) { bd = d; b = [p, q]; } } return b; }

export function dengeMonth(g) {
  const C = g.court, k = g.c.osm; if (!C) return;
  if (C.nizam > 80) C.nizam -= (C.nizam - 80) * 0.045;
  if (k.pres > 200) k.pres -= (k.pres - 200) * 0.02;
}

const adaylar = g => ADAY.filter(c => g.c[c] && g.c[c].alive && !g.c.osm.allies.includes(c) && !atWar(g, "osm", c) && sinir(g, c)).sort((a, b) => (g.c.osm.rel[a] || 0) - (g.c.osm.rel[b] || 0));

function haber(g, D) {
  return { bg: "divan", sor: 1, tam: 1, t: _t("Tek masada düşmanlar"), ...kis(g, "liga"), nes: "harita",
    x: _t`Seni tek başına kimse yenemiyor. Bu yüzden birleştiler: ${liste(D.who)}. Bahara kadar yürüyecekler.`,
    ch: [
      { t: _t`${AD(D.who[D.who.length - 1])} ayrılsın: altın yolla`, cost: 160, fx: g => { const c = D.who.length > 1 ? D.who.pop() : D.who[0]; fx.rel(g, c, 25); return _t`Keseler gece yarısı el değiştirdi. ${AD(c)} masadan kalktı; mühürlerden biri eksik.`; } },
      { t: _t("Sınır kalelerini berkit"), cost: 90, main: true, fx: g => { let n = 0; for (const c of D.who) { const s = sinir(g, c); if (s) { g.fort[s[1]] = Math.min(5, (g.fort[s[1]] || 1) + 1); n++; } } return _t`${n} kalede taş taşındı, hendekler derinleşti.`; } },
      { t: _t("Gelsinler. Bekliyoruz"), fx: g => { fx.pres(g, 8); fx.mor(g, 0.1); D.b = 1; return _t("Cevabın tek satırdı. Elçiler onu her dile çevirdi; hepsinde kısa kaldı."); } },
    ] };
}
function hazirlik(g, D) {
  return { bg: "sefer", sor: 1, t: _t("Karlar eriyor"), ...kis(g, "liga2"), nes: "top",
    x: _t`${liste(D.who)} orduları yola çıktı. Son bir hazırlığa vakit var.`,
    ch: [
      { t: _t("Yirmi bin asker yaz"), cost: 120, main: true, fx: g => { asker(g, 20000); return _t("Davullar üç gün çaldı. Tuğların altında yer kalmadı."); } },
      { t: _t("Topları sınıra yürüt"), cost: 60, fx: g => { fx.mor(g, 0.2); asker(g, 6000); return _t("Her topu kırk öküz çekti. Yol boyunca köylüler su taşıdı."); } },
      { t: _t("Olanla yetin"), fx: g => { fx.mor(g, -0.05); return _t("Ağa selam verip çıktı. Kapıda bir an durdu, sonra yürüdü."); } },
    ] };
}
function asker(g, n) { const a = g.armies.filter(a => a.o === "osm" && !a.ship).sort((x, y) => y.n - x.n)[0]; if (a) a.n += n; else addArmy(g, "osm", g.owner.istanbul === "osm" ? "istanbul" : benim(g)[0], n); }

function savas(g, D) {
  const guc = clamp(armyTotal(g, "osm") * 0.3, 24000, 110000) * (1 + Math.min(4, D.kac || 0) * 0.12), L = D.who.filter(c => g.c[c].alive && sinir(g, c));
  for (const c of L) { const s = sinir(g, c); declare(g, c, "osm", true); addArmy(g, c, s[0], guc / L.length, { mor: 0.9 }); g.c[c].gold += 300; }
  D.st = L.length ? 3 : 0; D.at = monthIdx(g); D.who = L; D.b0 = benim(g); D.n0 = D.b0.length; D.cp = 0; D.w0 = (g.stats && g.stats.won) || 0;
  if (!L.length) return null;
  const s = sinir(g, L[0]); logEv(g, _t("Büyük İttifak"), _t`${liste(L)} aynı anda savaş açtı.`, "savas", ["osm", ...L]);
  return { bg: "gece", sor: 1, tam: 1, t: _t("Büyük İttifak"), ...kis(g, "liga2"), nes: "kilic",
    x: _t`${liste(L)} aynı anda yürüdü. İlk çanlar ${PROV[s[1]].name} surlarında çalıyor.`,
    ch: [{ t: _t("Tuğları dik"), main: true, fx: g => { fx.mor(g, 0.05); return _t("Bütün divan ayağa kalktı. Haritaya hançerler saplandı."); } }] };
}
// Cephe meclisi: savaş boyunca iki kez sorulur. Seçilen düşmanın ordusu kırılır, aldığı şehirlerden biri geri döner.
function cephe(g, D, L) {
  return { bg: "sefer", sor: 1, t: D.cp > 1 ? _t("Son hamle") : _t("Hangi cephe?"), ...kis(g, D.cp > 1 ? "liga4" : "liga2"), nes: D.cp > 1 ? "kilic" : "harita",
    x: D.cp > 1 ? _t("Kış bastırıyor. Tek bir büyük vuruşa daha vakit var.") : _t("Ordu tek, cephe çok. Ağırlığı nereye vereceksin?"),
    ch: L.map((c, i) => ({ t: _t`${AD(c)} üstüne yürü`, chance: clamp(0.72 - i * 0.04 + g.court.disiplin / 500, 0.5, 0.9), main: i === 0, fx: (g, ok) => {
      const geri = D.b0.filter(p => g.owner[p] === c); for (const a of g.armies) if (a.o === c) a.n = Math.round(a.n * (ok ? 0.4 : 0.8)); g.armies = g.armies.filter(a => a.n >= 200);
      if (!ok) { fx.mor(g, -0.05); return _t("Yağmur üç gün sürdü, toplar çamura saplandı. Düşman yoruldu ama çekilmedi."); }
      fx.pres(g, 8); if (geri.length) { setOwner(g, geri[0], "osm"); return _t`${PROV[geri[0]].name} geri alındı. Kale kapısını içeriden bir ihtiyar açtı.`; }
      return _t`${AD(c)} ordusu gece yarısı çadırlarını bırakıp çekildi. Kazanları hâlâ sıcaktı.`; } })).concat([BASKIN(), { t: _t("Kalelerde bekle"), fx: g => { fx.mor(g, 0.08); return _t("Kapılar kapandı, ambarlar açıldı. Kış düşmana da kış."); } }]) };
}
const BASKIN = main => ({ t: _t("Gece baskını"), oyun: "baskin", main, fx: () => _t("Akıncılar yüzlerini kömürle karaladı. Önde kimin gittiğini kimse sormadı.") });
// Donanması olan düşman Boğaz'a dayanır (oyun: bogaz.js)
export const denizDusman = g => (g.c.osm.wars || []).filter(c => fleetTotal(g, c) >= 8).sort((a, b) => fleetTotal(g, b) - fleetTotal(g, a));
function bogaz(g) {
  return { bg: "liman", sor: 1, tam: 1, t: _t("Yelkenler Boğaz'da"), ...kis(g, "bogaz"), nes: "gemi", x: _t`Şafakta gözcü saydı: on yedi yelken Çanakkale'ye giriyor. Bayraklar: ${COUNTRIES[denizDusman(g)[0]].short}.`,
    ch: [{ t: _t("İki kalenin toplarını yönet"), oyun: "bogaz", main: true, fx: () => _t("Fitiller yandı. İki yakada iki kale, arada bir donanma.") },
      { t: _t("Donanmayı çıkar"), chance: clamp(0.35 + fleetTotal(g, "osm") / (fleetTotal(g, "osm") + fleetTotal(g, denizDusman(g)[0]) + 1) * 0.6, 0.3, 0.9), fx: (g, ok) => {
        const c = denizDusman(g)[0]; for (const f of g.fleets) { if (f.o === c) f.n = Math.max(1, Math.round(f.n * (ok ? 0.5 : 0.85))); if (f.o === "osm") f.n = Math.max(1, Math.round(f.n * (ok ? 0.92 : 0.75))); }
        if (ok) { fx.pres(g, 8); return _t("Kadırgalar rüzgârı arkasına aldı. Öğleye kadar yirmi direk suya yattı."); } fx.mor(g, -0.05); return _t("Akıntı ters döndü. İki taraf da yaralı gemilerini çekip götürdü."); } },
      { t: _t("Haliç'in zincirini ger, bekle"), fx: g => { fx.unrest(g, 0.03); return _t("Zincir gerildi. Şehir üç gün denize bakarak uyudu."); } }] };
}
// Sıradan savaşta da arada bir: düşman uykuda, fırsat bir gecelik
function uyku(g) {
  return { bg: "gece", sor: 1, t: _t("Uyuyan ordugâh"), ...kis(g, "baskin"), nes: "fener", x: _t("Düşman nehrin kıyısında uyuyor. Barutları açıkta, nöbetçileri üç kişi."),
    ch: [BASKIN(true), { t: _t("Topları karanlıkta yaklaştır"), cost: 30, fx: g => { fx.mor(g, 0.08); return _t("Tekerleklere keçe sarıldı. Sabah düşman topları karşısında buldu."); } }, { t: _t("Uyusunlar"), fx: g => { fx.unrest(g, -0.01); return _t("O gece iki ordu da aynı aya baktı."); } }] };
}
function hesap(g, D) {
  const n = benim(g).length - D.n0, iyi = n >= 0; D.st = 0; D.kac = (D.kac || 0) + 1; D.next = monthIdx(g) + 132 + Math.floor(Math.random() * 60);
  return { bg: "divan", sor: 1, t: iyi ? _t("Mühürler söküldü") : _t("İttifak doydu"), ...kis(g, "liga3"), nes: iyi ? "tac" : "mum",
    x: iyi ? _t("Büyük İttifak dağıldı. Masadaki mühürler bugün senin çekmecende.") : _t`Büyük İttifak eve döndü. Haritada ${-n} şehrin adı artık başka mürekkeple yazılı.`,
    ch: iyi ? [
      { t: _t("Zafer alayı düzenle"), main: true, fx: g => { fx.pres(g, D.b ? 40 : 25); fx.unrest(g, -0.08); return _t("Şehir üç gece uyumadı. Çocuklar tahta kılıçlarla senin savaşını oynuyor."); } },
      { t: _t("Ganimeti hazineye koy"), fx: g => { fx.gold(g, 80); fx.pres(g, 8); return _t("Arabalar arka kapıdan girdi. Defterdar saymaktan yoruldu ama şikâyet etmedi."); } },
    ] : [
      { t: _t("Yaraları sar"), cost: 60, main: true, fx: g => { fx.unrest(g, -0.08); g.court.nizam = clamp(g.court.nizam + 4, 0, 100); return _t("Göçenlere ev, gazilere maaş bağlandı."); } },
      { t: _t("Unutma, unutturma"), fx: g => { fx.mor(g, 0.12); fx.pres(g, -5); return _t("Kaybedilen şehirlerin adları kışlanın duvarına yazıldı."); } },
    ] };
}
// Balıkçının ağına altın takılır (oyun: batik.js). Kayıt: g.court.batik = { n, bitti, bas }, g.court.dvr.bt = son çağrı
const batik = g0 => ({ bg: "liman", sor: 1, tam: 1, t: _t("Ağa takılan altın kupa"), ...kis(g0, "batik"), nes: "gemi", x: _t("Bir balıkçı Haliç'ten altın bir kupa çekti. Aşağıda, çamurun içinde eski bir gemi yatıyor."),
  ch: [{ t: _t("Tunç çanla dalgıç indir"), oyun: "batik", main: true, fx: () => _t("Çan suya girdi. Işık bir süre göründü, sonra o da kayboldu.") },
    { t: _t("Kupa balıkçının olsun"), fx: g => { fx.unrest(g, -0.05); fx.pres(g, 2); g.court.batik = { ...(g.court.batik || { n: 0 }), bitti: 1 }; return _t("Balıkçı o yıl kızını evlendirdi. Adını sana koyduğu bir kayığı var şimdi."); } }] });
// Arslanhane'nin kapısı açık kalır (oyun: arslan.js). g.court.dvr.as = son kaçış
const arslan = g0 => ({ bg: "gece", sor: 1, tam: 1, t: _t("Aslan kaçtı"), ...kis(g0, "arslan"), nes: "zincir", x: _t("Arslanhane'nin kilidi kırık. Aslan karanlık avluda geziyor, üç bekçi de uyuyor."),
  ch: [{ t: _t("Meşaleyi bana ver"), oyun: "arslan", main: true, fx: () => _t("Kapı arkandan kapandı. Karanlıkta iki göz yandı.") },
    { t: _t("Bostancılar halletsin"), cost: 30, fx: g => { fx.mor(g, -0.02); return _t("Kırk bostancı, dört ağ, bir gece. Aslan sabah kendi kafesine döndü."); } }] });
// Sefer öncesi mehter (oyun: mehter.js). g.court.dvr.mh = son çalış
const mehter = g0 => ({ bg: "sefer", sor: 1, tam: 1, t: _t("Kösler dövülsün"), ...kis(g0, "mehter"), nes: "gurz", x: _t("Sancak açıldı, asker meydanda. Mehterbaşı tokmağı sana uzatıyor."),
  ch: [{ t: _t("Tokmağı al"), oyun: "mehter", main: true, fx: () => _t("Meydan sustu. Herkes ilk vuruşu bekliyor.") },
    { t: _t("Sen çal, ben dinlerim"), fx: g => { fx.mor(g, 0.02); return _t("Mehterbaşı çaldı, asker yürüdü. Güzeldi, ama kimse bunu torununa anlatmaz."); } }] });
// Şenlik gecesi ip cambazı sakatlanır (oyun: cambaz.js). g.court.dvr.cb = son ip
const cambaz = g0 => ({ bg: "sokakgece", sor: 1, tam: 1, t: _t("Maskeli cambaz"), ...kis(g0, "cambaz"), nes: "fener", x: _t("Şenlikte baş cambazın ayağı burkuldu. İp iki kule arasında gerili, on bin kişi bekliyor. Maskesi boşta."),
  ch: [{ t: _t("Maskeyi ben takarım"), oyun: "cambaz", main: true, fx: () => _t("Maske yüzüne oturdu. Aşağıda on bin meşale yandı.") },
    { t: _t("Fişek atılsın, unutsunlar"), cost: 14, fx: g => { const M = g.court.adl && g.court.adl.mod; if (M) M.reaya = clamp((M.reaya || 0) + 3, -30, 30); return _t("Gök üç saat yandı. Kimse ipi hatırlamadı."); } }] });
// Enderun kütüphanesinde gece yangını (oyun: kitapyangin.js). g.court.dvr.kf = son yangın
const kitapYangin = g0 => ({ bg: "gece", sor: 1, tam: 1, t: _t("Kütüphane yanıyor"), ...kis(g0, "kitapyangin"), nes: "kova", x: _t("Enderun kütüphanesinden duman çıkıyor. İçeride dünyada tek kalmış kitaplar var. Kovalar elden ele geliyor."),
  ch: [{ t: _t("Kovayı bana verin"), oyun: "kitapyangin", main: true, fx: () => _t("Kaftanının kolunu sıvadın. Kapı açılınca sıcaklık yüzüne vurdu.") },
    { t: _t("Bostancılar girsin"), cost: 16, fx: () => _t("Ateş sabaha söndü. Rafların yarısı boş kaldı.") }] });

export function devranMonth(g, R) {
  dengeMonth(g);
  const C = g.court; if (!C || !R || !R.events) return;
  const now = monthIdx(g), k = g.c.osm, D = C.dvr || (C.dvr = { next: now + 90 + Math.floor(Math.random() * 48), st: 0 });
  if (g.owner.istanbul === "osm" && now - (D.bz ?? -99) >= 42 && denizDusman(g).length && !R.events.some(e => e.court) && Math.random() < (D.st === 3 ? 0.5 : 0.22)) { D.bz = now; R.events.push({ court: bogaz(g) }); }
  if (g.owner.istanbul === "osm" && g.m >= 4 && g.m <= 8 && !(C.batik && C.batik.bitti) && now - (D.bt ?? now - 40) >= 60 && !R.events.some(e => e.court) && Math.random() < 0.2) { D.bt = now; R.events.push({ court: batik(g) }); } else D.bt ??= now - 40;
  D.as ??= now - 54; if (g.owner.istanbul === "osm" && now - D.as >= 66 && !R.events.some(e => e.court) && Math.random() < 0.15) { D.as = now; R.events.push({ court: arslan(g) }); }
  D.kf ??= now - 50; if ((g.m >= 10 || g.m <= 2) && now - D.kf >= 72 && !R.events.some(e => e.court) && Math.random() < 0.18) { D.kf = now; R.events.push({ court: kitapYangin(g) }); }
  D.cb ??= now - 44; if (g.owner.istanbul === "osm" && g.m >= 4 && g.m <= 8 && !k.wars.length && now - D.cb >= 60 && !R.events.some(e => e.court) && Math.random() < 0.2) { D.cb = now; R.events.push({ court: cambaz(g) }); }
  if (k.wars.length && now - (D.mh ?? -99) >= 36 && !R.events.some(e => e.court) && Math.random() < 0.4) { D.mh = now; R.events.push({ court: mehter(g) }); }
  if (D.st !== 3 && k.wars.length && now - (D.bs ?? -99) >= 30 && !R.events.some(e => e.court) && Math.random() < 0.3) { D.bs = now; R.events.push({ court: uyku(g) }); }
  if (D.st === 0) {
    if (now < D.next || g.y < 1575 || k.wars.length || (C.pad && C.pad.sefer) || C.nizam < 55 || reignMonths(g) < 36 || k.gold < incomeBase(g, "osm") * 3) return;
    const L = adaylar(g).slice(0, 3); if (L.length < 2) { D.next = now + 24; return; }
    D.st = 1; D.who = L; D.at = now; D.b = 0; R.events.push({ court: haber(g, D) });
  } else if (D.st === 1 && now - D.at >= 4) { D.who = D.who.filter(c => g.c[c] && g.c[c].alive); D.at = now; D.st = D.who.length ? 2 : 0; if (D.st) R.events.push({ court: hazirlik(g, D) });   // hepsi ayrıldıysa ya da yıkıldıysa ittifak dağılmıştır
  } else if (D.st === 2 && now - D.at >= 2) { const s = savas(g, D); if (s) R.events.push({ court: s });
  } else if (D.st === 3) {
    // İttifakın bir doyumu var: iki şehir alan ya da yirmi ay dövüşen düşman çekilir, toplam üç şehirde ittifak dağılır (2.61; yoksa savaş hiç bitmiyordu)
    const alan = c => (D.b0 || []).filter(p => g.owner[p] === c).length, hepsi = D.who.reduce((n, c) => n + alan(c), 0);
    for (const c of D.who) if (atWar(g, "osm", c) && (alan(c) >= 2 || hepsi >= 3 || now - D.at >= 20)) makePeace(g, "osm", c);
    const L = D.who.filter(c => atWar(g, "osm", c));
    if (!L.length) R.events.push({ court: hesap(g, D) });
    else if (D.cp < 2 && now - D.at >= 3 + D.cp * 4) { D.cp++; R.events.push({ court: cephe(g, D, L) }); }
    else if (now - D.at >= 10 && (now - D.at - 10) % 4 === 0 && R.asks) for (const c of L) if (!R.asks.some(a => a.from === c)) R.asks.push({ kind: "peaceOffer", from: c });
  }
}
// Bugün listesi (ajanda.js): savaş yaklaşırken ve sürerken görünür
export const devranAcil = g => { const D = g.court && g.court.dvr; return !D || !D.st ? "" : D.st === 3 ? _t`Büyük İttifak'la savaştasın: ${liste(D.who.filter(c => atWar(g, "osm", c)))}` : _t`Büyük İttifak yaklaşıyor: ${liste(D.who)}`; };
