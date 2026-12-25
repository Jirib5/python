// Sefer ikmali ve kuşatma usulü (1.01.0). Kerem Kaya'nın 100 fikrinden 31, 32 ve 33.
//  İkmal: Sefer-i Hümayun'a çıkan ordunun zahiresi (0-100). Kendi topraklarında menzilhanelerden dolar;
//   düşman topraklarında her ay biraz daha hızlı tükenir. Az kalırsa asker açlık ve hastalıktan erir.
//   Seferin başında menzil usulü seçilir: devlet ambarından menzilhaneler, yerli halktan satın alma ya da yağma.
//   Düşman akıncıları menzil hattını vurabilir.
//  Kışlak: Kasım gelince sefer bitmemişse karar: düşman topraklarında kışla, geri çekil ya da kış seferi.
//  Kuşatma usulü: hedef kuşatılınca meclis toplanır: yürüyüş (hızlı, kanlı), lağım ve top (yavaş, sağlam), aman (teslim şartı).
// Durum Sefer-i Hümayun kaydının içinde (G.court.pad.sefer: ikm, men, kis, ku); aylık işler ikmalMonth, kart ikmalHtml.
import { kis } from "./meclikis.js";
import { _t } from "./i18n.js";
import { monthIdx, logEv, hooksR } from "./realm.js";
import { courtFx as fx, scaledCost, grow } from "./court.js";
import { PROV } from "./world.js";
import { esc, clamp } from "./util.js";
import { usAdd } from "./kriz.js";

const roll = p => Math.random() < p;
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const S_ = g => g.court && g.court.pad && g.court.pad.sefer;
const armies = (g, S) => S.ids.map(id => g.armies.find(a => a.id === id)).filter(Boolean);

export const MEN = {
  ambar: { ic: "🌾", t: () => _t("Menzilhaneler"), d: () => _t("Yol boyunca menzilhaneler kurulur, zahire devlet ambarından gelir. İkmal yavaş tükenir; ambar azalır.") },
  satin: { ic: "💰", t: () => _t("Satın alma"), d: () => _t("Zahire yol üstündeki köylerden parayla alınır. Her ay hazineden para gider; halk memnun.") },
  yagma: { ic: "🔥", t: () => _t("Yağma"), d: () => _t("Ordu bulduğunu yer. Hazineye yük yok; ama ikmal hızlı tükenir ve geçilen yerler düşman olur.") },
};
export const KU = {
  yuruyus: { ic: "⚔", t: () => _t("Yürüyüş") }, lagim: { ic: "💥", t: () => _t("Lağım ve top") }, aclik: { ic: "⏳", t: () => _t("Aç bırakma") }, aman: { ic: "🏳", t: () => _t("Aman") },
};

function menzilScene(g, S) {
  const M = g.court.mev, set = (k, t) => g => { S.men = k; return t; };
  return { bg: "sefer", t: _t("Menzil hattı"), ...kis(g, "menzil"),
    x: _t`Ordu-yı Hümayun ${PROV[S.p].name} yolunda. Nüzul emini soruyor: yüz bin kişilik bir ordunun ekmeği, arpası, barutu nereden gelecek? Devlet ambarında ${Math.round((M ? M.ambar : 0) * 10)} günlük zahire var.`,
    ch: [
      { t: _t("Menzilhaneler kur, zahire ambardan gelsin"), cost: 3, main: true, fx: set("ambar", _t("Yol boyunca menzilhaneler kuruldu. Kağnılar ve develer ambarlardan ordunun ardına zahire taşıyacak.")) },
      { t: _t("Yol üstündeki köylerden satın al"), fx: g => { S.men = "satin"; adlMod(g, "reaya", 2); return _t("Nüzul emini kesesini açtı. Köylüler arpayı, ekmeği ordunun önüne getiriyor; her ay hazineden para gidecek."); } },
      { t: _t("Ordu bulduğunu yesin"), fx: g => { S.men = "yagma"; usAdd(g, "sert", 1); return _t("Akıncılar ve sekbanlar önden dağıldı. Ordu yolda ne bulursa onu yiyecek; geride kalan köyler ne diyecek, kimse sormadı."); } },
    ] };
}
function kisScene(g, S) {
  const al = armies(g, S);
  return { bg: "sefer", hava: "kar", t: _t("Kış kapıda"), ...kis(g, "kis"),
    x: _t`Kasım geldi; yollar çamur, geçitler karla kapanmak üzere. ${PROV[S.p].name} hâlâ düşmanda. Tımarlı sipahiler dirliklerine dönmek istiyor; yeniçeriler "kışı burada mı geçireceğiz" diye soruyor. Ordunun zahiresi: ${Math.round(S.ikm)}/100.`,
    ch: [
      { t: _t("Düşman topraklarında kışla"), main: true, fx: g => { S.kis = "kal"; S.start += 5; S.ikm = clamp(S.ikm - 20, 0, 100); fx.mor(g, -0.06); grow(g, "sabir", 0.5); usAdd(g, "sefer", 1); return _t("Ordu kışlağa çekildi. Baharda kaldığı yerden devam edecek; ama kış uzun, zahire kısa."); } },
      { t: _t("Edirne'ye çekil, baharda yeniden çık"), fx: g => { S.kis = "don"; for (const a of al) a.path = []; S.ret = 1; return _t("Tuğlar geri döndü. Asker evine, sipahi tımarına; Divan'da \"bir yıl boşa gitti\" diyenler var, ama ordu sağ salim."); } },
      { t: _t("Kış seferi: durmak yok"), fx: g => { S.kis = "sur"; for (const a of al) a.n = Math.round(a.n * 0.94); S.ikm = clamp(S.ikm - 12, 0, 100); fx.mor(g, -0.04); grow(g, "cesaret", 0.6); usAdd(g, "sefer", 2); return _t("Ordu karın içinde yürüyor. Atlar donuyor, çadırlar yırtılıyor; ama düşman da bu kadar delice bir şey beklemiyordu."); } },
    ] };
}
function kusatmaScene(g, S) {
  const p = S.p, fort = g.fort[p] || 0, sg = g.siege[p];
  const amanP = clamp(0.25 + (3 - fort) * 0.12 + (S.ikm - 50) / 300 + (sg ? sg.prog * 0.4 : 0) + (g.c.osm.pres > 80 ? 0.08 : 0), 0.08, 0.85);
  const am = {}; return { bg: "sefer", film: "kus", t: _t`${PROV[p].name} önünde kuşatma meclisi`, ...kis(g, "kusatma"),
    x: _t`Toplar ${PROV[p].name} surlarının karşısına çekildi. Kalenin ${fort} kat suru var. Yürü, topla döv, aman ver ya da aç bırak.`,
    ch: [
      { t: _t("Yürüyüş: gedikten hücum"), main: true, film: "hucum", fx: g => { S.ku = "yuruyus"; const s = g.siege[p]; if (s) s.prog = Math.min(0.98, s.prog + 0.3); for (const a of armies(g, S)) a.n = Math.round(a.n * 0.9); grow(g, "cesaret", 0.4); usAdd(g, "sert", 1); return _t("Mehter vurdu, yeniçeriler surlara atıldı. Gedik açıldı ama hendekler şehitle doldu."); } },
      { t: _t("Lağım ve top: sabırla döv"), cost: 4, film: "lagim", top: p, fx: g => { S.ku = "lagim"; grow(g, "sabir", 0.4); return _t("Lağımcılar toprağın altına girdi, humbaracılar havanlarını kurdu. Kale gün gün çökecek; acele eden yok."); } },
      Object.assign(am, { t: _t`Aman ver (kabul ihtimali %${Math.round(amanP * 100)})`, fx: g => { S.ku = "aman"; am.film = "amanyok"; if (roll(amanP)) { am.film = "amanok"; const s = g.siege[p] || (g.siege[p] = { by: g.player, prog: 0, start: monthIdx(g) }); s.prog = 0.99; S.amanOk = 1; adlMod(g, "ulema", 3); fx.pres(g, 2); usAdd(g, "uzlas", 2); return _t("Kale halkı amannameyi okudu; ihtiyarlar anahtarları bir gümüş tepside getirdi. Şehir yağmalanmadan teslim olacak."); } fx.mor(g, -0.04); return _t("Kale komutanı amannameyi yırttı: \"Gelin de alın.\" Surlardaki askerin morali yükseldi; kuşatma uzayacak."); } }),
      { t: _t("Aç bırak: yolları kes, bekle"), fx: g => { S.ku = "aclik"; grow(g, "sabir", 0.5); return _t("Yollar tutuldu, değirmenler sustu. Kan dökülmeyecek ama senin ordun da yiyecek."); } },
    ] };
}

export function ikmalMonth(g, R) {
  const C = g.court; if (!C || !C.pad) return;
  // kuşatma usulü: lağım ve top kuşatmayı hızlandırır
  if (!hooksR.siegeMul || !hooksR.siegeMul.__ik) { const base = hooksR.siegeMul; hooksR.siegeMul = (gg, list) => { const S2 = S_(gg); return (base ? base(gg, list) : 1) * (S2 && S2.ku === "lagim" && list && list.some(a => a.o === gg.player && a.p === S2.p) ? 1.3 : 1); }; hooksR.siegeMul.__ik = true; hooksR.siegeMul.__hr = base && base.__hr; hooksR.siegeMul.__mc = base && base.__mc; }
  const S = S_(g); if (!S) return;
  const now = monthIdx(g), al = armies(g, S); if (!al.length) return;
  if (S.ikm == null) S.ikm = 100;
  if (S.ret) { S.ret = 0; g.court.pad.sefer = null; g.court.pad.last = { p: S.p, ok: false, at: now }; logEv(g, _t("Ordu kışlağa döndü"), _t("Sefer-i Hümayun kış yüzünden geri çekildi."), "savas", ["osm", S.foe]); return; }
  // ikmal: kendi topraklarında menzil, düşman topraklarında tükeniş
  const inFoe = al.filter(a => g.owner[a.p] && g.owner[a.p] !== g.player).length / al.length;
  const away = now - S.start;
  if (inFoe < 0.5) S.ikm = clamp(S.ikm + (S.men === "ambar" ? 12 : 8), 0, 100);
  else {
    let d = 7 + Math.min(10, away * 0.9);
    if (S.men === "ambar") { d *= 0.6; const M = C.mev; if (M && M.ambar > 0) M.ambar = Math.max(0, M.ambar - 0.35); else d *= 1.6; }
    else if (S.men === "satin") { d *= 0.75; fx.gold(g, -0.6); }
    else if (S.men === "yagma") { d *= 1.25; adlMod(g, "reaya", -0.3); }
    if (g.m === 11 || g.m <= 1) d *= S.kis === "sur" ? 1.6 : 1.3;
    if (g.court.il && g.court.il.done && g.court.il.done.atlas != null) d *= 0.85;   // Memalik atlası (1.04)
    S.ikm = clamp(S.ikm - d, 0, 100);
    // düşman akıncıları menzili vurur
    if (roll(0.07) && S.ikm > 15) { S.ikm = clamp(S.ikm - 18, 0, 100); logEv(g, _t("Menzil hattı vuruldu"), _t`Düşman akıncıları ${PROV[S.p].name} yolundaki zahire kafilesini bastı.`, "savas", ["osm", S.foe]); }
  }
  if (S.cas && !S.casOk) { const s = g.siege[S.p]; if (s && s.by === g.player) { s.prog = Math.min(0.98, s.prog + S.cas * 0.06); S.casOk = 1; } }   // gece casusunun getirdiği (casus.js)
  if (S.ku === "aclik") { const s = g.siege[S.p]; if (s && s.by === g.player) { s.prog = Math.min(0.99, s.prog + 0.1); S.ikm = clamp(S.ikm - 3, 0, 100); } }   // aç bırakma: kansız, ama kendi zahiren de erir
  if (S.ikm < 30) { const k = S.ikm < 10 ? 0.94 : 0.97; for (const a of al) { a.n = Math.round(a.n * k); a.mor = clamp(a.mor - 0.04, 0.1, 1); } if (!S.acW && S.ikm < 20) { S.acW = 1; logEv(g, _t("Orduda açlık"), _t("Ordugâhta ekmek kesildi; asker atlarını kesiyor, hastalık başladı."), "savas", ["osm"]); } }
  if (!R || !R.events) return;
  if (S.men === undefined) { S.men = null; R.events.push({ court: menzilScene(g, S) }); return; }
  const sg = g.siege[S.p];
  if (sg && sg.by === g.player && S.ku === undefined) { S.ku = null; R.events.push({ court: kusatmaScene(g, S) }); return; }
  if (g.m === 10 && S.kis === undefined && away >= 2 && g.owner[S.p] !== g.player) { S.kis = null; R.events.push({ court: kisScene(g, S) }); return; }
}

export function ikmalHtml(g) {
  const S = S_(g); if (!S || S.ikm == null) return "";
  const col = S.ikm >= 60 ? "#9db37a" : S.ikm >= 30 ? "#d9a04a" : "#d0574a";
  const bits = [S.men ? `${MEN[S.men].ic} ${MEN[S.men].t()}` : "", S.ku ? `${KU[S.ku].ic} ${KU[S.ku].t()}` : "", S.kis === "kal" ? "❄ " + _t("kışlakta") : S.kis === "sur" ? "❄ " + _t("kış seferi") : ""].filter(Boolean);
  return `<p class="ik-l">🌾 ${esc(_t("Zahire"))} <span class="pn-mb"><i style="width:${Math.round(S.ikm)}%;background:${col}"></i></span> <em>${Math.round(S.ikm)}</em>${bits.length ? ` · ${esc(bits.join(" · "))}` : ""}</p>`;
}
// Kuşatma topunun sonucu (kusat.js): r = { p: yıkılan pay, gedik, oto }
export function topYaz(g, p, r) {
  const s = g.siege[p] || (g.siege[p] = { by: g.player, prog: 0, start: monthIdx(g) }); s.prog = clamp(s.prog + (r.oto ? 0.1 : r.p * 0.45 + (r.gedik ? 0.25 : 0)), 0, 0.98);
  if (r.gedik) { fx.pres(g, 2); fx.mor(g, 0.04); logEv(g, _t("Surda gedik"), _t`${PROV[p].name} surunda gediği padişahın nişanladığı top açtı.`, "savas", ["osm", g.owner[p]]); return _t("Gedik açıldı! Asker adını haykırıyor."); }
  if (r.oto) return _t("Topçubaşı dövmeye devam ediyor."); if (r.p > 0.1) return _t("Sur yara aldı. Kuşatma kısaldı."); fx.mor(g, -0.02); return _t("Gülleler boşa gitti. Kaleden kahkahalar geldi.");
}
export const _ikScenes = { menzilScene, kisScene, kusatmaScene };
