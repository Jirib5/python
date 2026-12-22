// Düzenli oynayanı ödüllendiren şeyler: günlük ihsan (gerçek takvim), nişanlar ve unvan.
// İlke: ihsan herkese bedavadır. Reklam ya da premium yalnızca akçesini iki katına çıkarır.
// Nişanlar ve ihsan zinciri cihaza kaydedilir; yeni oyuna başlasan da kaybolmaz.
import { HAYATLAR, HAYAT_ID } from "./hayatkart.js";
import { nisan } from "./hayatart.js";
import { _t, LOC, isEN } from "./i18n.js";
const one = s => isEN ? s.replace(/(^|[^\d.])1 days/g, "$11 day") : s;   // "1 days" → "1 day"
import { BOOKS } from "./config.js";
import { S, dayIndex, hooks } from "./state.js";
import { minuteListeners } from "./sim.js";
import { addItibar } from "./horse.js";
import { isPremium, rewardedAd, adsLeftToday, premiumCos, addPremiumCos } from "./premium.js";
import { ITEMS } from "./shop.js";
import { modal } from "./ui.js";
import { G, incomeBase } from "./realm.js";
import { esc } from "./util.js";

const rd = k => { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } };
const wr = (k, o) => { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} };
const dstr = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const dnum = s => Math.round(new Date(s + "T12:00:00").getTime() / 864e5);

// ============================================================ günlük ihsan
const IK = "throne-ihsan";
export const ihsanInfo = () => { const o = rd(IK); return { streak: o.streak || 0, best: o.best || 0, total: o.total || 0, last: o.last || "", hilat: !!o.hilat }; };
export const ihsanDue = () => rd(IK).last !== dstr();
// Bir gün ara vermek zinciri koparmaz; iki gün üst üste gelmezsen zincir baştan başlar.
function nextStreak() {
  const o = rd(IK); if (!o.last) return 1;
  const gap = dnum(dstr()) - dnum(o.last);
  return gap <= 0 ? (o.streak || 1) : gap <= 2 ? (o.streak || 0) + 1 : 1;
}
const cycleDay = s => ((s - 1) % 7) + 1;
const AKCE = [10, 15, 20, 25, 30, 35, 50];
const GOLDF = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.5];
const EXTRA = { 3: ["serbet", _t("Gül şerbeti")], 5: ["yulaf", _t("Bir çuval yulaf")] };

function rewardFor(streak, mode) {
  const d = cycleDay(streak);
  if (mode === "cihan") return { d, gold: Math.max(2, Math.round(incomeBase(G, G.player) * GOLDF[d - 1])), pres: d === 7 ? 2 : 0 };
  const first7 = d === 7 && !rd(IK).hilat;
  return { d, akce: AKCE[d - 1], item: EXTRA[d] || (d === 7 && !first7 ? ["macun", _t("Mesir macunu")] : null), hilat: first7, itibar: d === 7 && streak >= 14 ? 1 : 0 };
}
const dayLabel = (d, mode) => mode === "cihan"
  ? (d === 7 ? _t("Hazine + şan") : _t("Hazine"))
  : AKCE[d - 1] + _t(" akçe") + (EXTRA[d] ? " + " + EXTRA[d][1].toLocaleLowerCase(LOC) : d === 7 ? (rd(IK).hilat ? _t(" + mesir macunu") : _t(" + hil'at")) : "");

function apply(rw, mult, mode) {
  const parts = [];
  if (mode === "cihan") {
    const k = G.c[G.player]; k.gold += rw.gold * mult; parts.push("+" + rw.gold * mult + _t(" bin altın"));
    if (rw.pres) { k.pres += rw.pres; parts.push(_t("şan +") + rw.pres); }
    return parts.join(", ");
  }
  S.w.akce += rw.akce * mult; parts.push("+" + rw.akce * mult + _t(" akçe"));
  if (rw.item) { S.w.inv[rw.item[0]] = (S.w.inv[rw.item[0]] || 0) + 1; parts.push(rw.item[1].toLocaleLowerCase(LOC)); }
  if (rw.hilat) parts.push(_t("Sadakat hil'ati (Çarşı → Kıyafet'ten giyebilirsin)"));
  if (rw.itibar) { addItibar(rw.itibar); parts.push(_t("itibar +1")); }
  // Premium: her ihsanda henüz açılmamış bir kozmetik kaftan
  if (isPremium()) { const next = ITEMS.find(i => i.special === "prem" && !premiumCos().includes(i.id)); if (next) { addPremiumCos(next.id); parts.push(next.name + _t(" (Çarşı → Kıyafet)")); } }
  return parts.join(", ");
}
function claim(mult, mode) {
  const s = nextStreak(), rw = rewardFor(s, mode), o = rd(IK);
  const got = apply(rw, mult, mode);
  wr(IK, { last: dstr(), streak: s, best: Math.max(o.best || 0, s), total: (o.total || 0) + 1, hilat: !!(o.hilat || rw.hilat) });
  hooks.sound("coin");
  hooks.toast(_t("Günlük ihsan: ") + got + (mult > 1 ? _t(" (iki katı)") : ""));
  checkNisan();
  hooks.render();
}

// Günün ihsanını göster. mode: "sehzade" | "cihan". force: alınmış olsa da durumu göster.
export function showIhsan(mode, force = false) {
  if (mode === "cihan" && !G) return;
  if (mode === "sehzade" && !S) return;
  const due = ihsanDue();
  if (!due && !force) return;
  const s = due ? nextStreak() : ihsanInfo().streak, cd = cycleDay(Math.max(1, s)), info = ihsanInfo();
  const days = [1, 2, 3, 4, 5, 6, 7].map(d => _t`<div class="ih-d${d < cd || (!due && d === cd) ? " got" : ""}${due && d === cd ? " now" : ""}${d === 7 ? " big" : ""}"><small>${d}. gün</small><b>${esc(dayLabel(d, mode))}</b></div>`).join("");
  const body = `<p>${due ? _t("Saraya her gün uğrayana küçük bir ihsan verilir. Bugün zincirinin <b>") + s + _t(". günü</b>.") : _t("Bugünkü ihsanını aldın. Yarın yine gel.")}</p>`
    + `<div class="ih-week">${days}</div>`
    + one(_t`<p class="small">Zincir: ${due ? s : info.streak} gün · En uzun zincir: ${info.best} gün · Toplam: ${info.total} ihsan. Bir gün ara vermek zinciri koparmaz; iki gün üst üste gelmezsen baştan başlar.</p>`)
    + (mode === "cihan" ? "" : _t`<p class="small">Yedinci gün ilk kez dolduğunda çarşıda satılmayan mor <b>Sadakat hil'ati</b> senin olur.</p>`);
  if (!due) return modal(_t("Günlük ihsan"), body, [{ text: _t("Tamam"), main: true }], "", true);
  const acts = [];
  if (isPremium()) acts.push({ text: _t("İhsanı al · Premium: iki katı"), main: true, fn: () => claim(2, mode) });
  else {
    acts.push({ text: _t("İhsanı al"), main: true, fn: () => claim(1, mode) });
    if (adsLeftToday() > 0) acts.push({ text: _t("▶ Kısa reklam izle, iki katını al"), fn: () => rewardedAd("ihsan").then(ok => ok ? claim(2, mode) : showIhsan(mode)) });
  }
  acts.push({ text: _t("Sonra"), small: true });
  modal(_t("Günlük ihsan"), body, acts, "", true);
}

// ============================================================ nişanlar
const NK = "throne-nisan";
const c = () => (S && S.w.counters) || {};
const arcSt = id => (S && S.w.arcs && S.w.arcs[id] && S.w.arcs[id].st) || 0;
const booksDone = () => BOOKS.filter(b => (S.w.books[b.id] || 0) >= b.days).length;
const gifts = () => Object.keys(c()).filter(k => k.startsWith("hediye_")).reduce((t, k) => t + c()[k], 0);
const racesWon = () => Object.keys((S.w.race && S.w.race.won) || {}).length;
const streakN = k => (S.w.streak && S.w.streak[k] && S.w.streak[k].n) || 0;
const me = () => G && G.c[G.player];

// g: "s" şehzade, "c" cihan, "b" bağlılık. secret: kazanılana kadar adı gizli.
export const NISAN = [
  { id: "ilk_gun", g: "s", name: _t("İlk sabah"), desc: _t("Saraydaki ilk gününü bitir."), test: () => S && dayIndex() >= 1 },
  { id: "kitap1", g: "s", name: _t("İlk kitap"), desc: _t("Kütüphanede bir kitabı baştan sona oku."), test: () => S && booksDone() >= 1 },
  { id: "kitap3", g: "s", name: _t("Kitap kurdu"), desc: _t("Üç kitap bitir."), test: () => S && booksDone() >= 3 },
  { id: "gizli_kitap", g: "s", secret: true, name: _t("Gizli kitap"), desc: _t("Hocanın sakladığı kitabı bul ve sonuna kadar oku."), test: () => S && (S.w.books.siyasetname || 0) >= 10 },
  { id: "sir", g: "s", name: _t("Sır perdesi"), desc: _t("Babanın nereye gittiğini ipuçlarından kendin çıkar."), test: () => !!c().tahmin_dogru },
  { id: "kulak", g: "s", name: _t("Duvarların kulağı"), desc: _t("Saraydaki casusu yakala."), test: () => arcSt("casus") >= 4 && !c().casus_kacti },
  { id: "yemin", g: "s", name: _t("Kan kardeşliği"), desc: _t("Ferhad Ağa'nın yeminini kazan."), test: () => !!c().ferhad_yemin },
  { id: "ali", g: "s", secret: true, name: _t("Bahçenin dostu"), desc: _t("Çırak Ali'nin derdine çare ol."), test: () => arcSt("ali") >= 2 && S.w.arcs.ali.yol !== "yok" },
  { id: "kemankes", g: "s", name: _t("Kemankeş"), desc: _t("Talimde 40 puan ya da üstü ok at."), test: () => S && (S.w.best.archery || 0) >= 40 },
  { id: "atli_okcu", g: "s", name: _t("Atlı kemankeş"), desc: _t("Atlı okçulukta 30 puan ya da üstü al."), test: () => S && ((S.w.okcu || {}).best || {})[5] >= 30 },
  { id: "alim", g: "s", name: _t("Âlim"), desc: _t("On kitabın rozetini hocandan al; hocan sana icazet yazsın."), test: () => S && !!S.w.alim },
  { id: "elma3", g: "s", name: _t("Elma avcısı"), desc: _t("Talimde bir atışta üç elma vur."), test: () => S && (((S.w.okcu || {}).best || {})[6] || 0) >= 30 },
  { id: "mum3", g: "s", secret: true, name: _t("Alev söndüren"), desc: _t("Talimde bir atışta üç mumun alevini söndür."), test: () => S && (((S.w.okcu || {}).best || {})[7] || 0) >= 30 },
  { id: "okmeydani", g: "s", name: _t("Okmeydanı birincisi"), desc: _t("Ayın okçuluk müsabakasını kazan."), test: () => S && ((S.w.okcu || {}).wins || 0) >= 1 },
  { id: "rozet3", g: "s", name: _t("Okuyup anlayan"), desc: _t("Üç kitabın rozetini hocandan al."), test: () => S && Object.keys(S.w.rozet || {}).length >= 3 },
  { id: "divan5", g: "s", name: _t("Divan ehli"), desc: _t("Sancak divanında beş kez isabetli görüş söyle."), test: () => S && ((S.w.divan || {}).wise || 0) >= 5 },
  { id: "ifsa", g: "s", secret: true, name: _t("Perde arkası"), desc: _t("Divanda bir üyenin gizli çıkarını ortaya dök."), test: () => (c().divan_ifsa || 0) >= 1 },
  { id: "hazine12", g: "s", name: _t("Hazinenin kâtibi"), desc: _t("Hazine Dairesi'ndeki bütün belgeleri bul."), test: () => S && ((((S.w.vault || {}).hz) || {}).docs || []).length >= 12 },
  { id: "rehber_gez", g: "s", name: _t("Meraklı Şehzade"), desc: _t("Başlangıç görevi: bir günde 5 farklı yere git."), test: () => S && !!(((S.w.rehber || {}).done || {}).gez) },
  { id: "rehber_uc", g: "s", name: _t("Vaktin ustası"), desc: _t("Başlangıç görevi: bir günde üç türde iş yap."), test: () => S && !!(((S.w.rehber || {}).done || {}).uc_is) },
  { id: "rehber_sir", g: "s", name: _t("Dikkatli Şehzade"), desc: _t("Başlangıç görevi: bir sır öğren."), test: () => S && !!(((S.w.rehber || {}).done || {}).sir) },
  { id: "rehber_hepsi", g: "s", name: _t("Hazır Şehzade"), desc: _t("Beş başlangıç görevini de bitir."), test: () => S && !!((S.w.rehber || {}).all) },
  { id: "avci", g: "s", name: _t("Avcı"), desc: _t("Bir avda 150 puan ya da üstü topla."), test: () => S && ((S.w.av || {}).best || 0) >= 150 },
  { id: "turna", g: "s", secret: true, name: _t("Turna gözlü"), desc: _t("Gökten geçen bir turnayı okla düşür."), test: () => S && !!(((S.w.av || {}).tot || {}).turna) },
  { id: "cihan", g: "s", name: _t("Cihannümâ"), desc: _t("Odadaki haritanın bütün bilinmez diyarlarını doldur."), test: () => S && !!((S.w.diyar || {}).done) },
  { id: "kesif1", g: "s", name: _t("Sarayın kâşifi"), desc: _t("Sarayın açık bütün binalarına gir."), test: () => S && ((S.w.gorev || {}).kesif || 0) >= 1 },
  { id: "kesif2", g: "s", secret: true, name: _t("Her kapının ardı"), desc: _t("Kilitli yapılar dahil sarayın her binasına gir."), test: () => S && ((S.w.gorev || {}).kesif || 0) >= 2 },
  { id: "muneccim", g: "s", name: _t("Müneccimbaşı"), desc: _t("Müneccim kulesindeki müneccim defterinin on sayfasını da çöz."), test: () => S && ((((S.w.vault || {}).gz) || {}).pages || 0) >= 10 },
  { id: "tutulma", g: "s", secret: true, name: _t("Kızıl ay"), desc: _t("Bir ay tutulmasını müneccim kulesinden sonuna kadar izle."), test: () => S && ((((S.w.vault || {}).gz) || {}).eclSeen ?? -1) >= 0 },
  { id: "germiyan", g: "s", secret: true, name: _t("Germiyan'ın sırrı"), desc: _t("Mahzenin üçüncü tünelindeki gizli odayı aç."), test: () => S && !!((((S.w.vault || {}).mz) || {}).oda) },
  { id: "kilic", g: "s", name: _t("Kılıç ehli"), desc: _t("Zırhlı sipahiyi beş kez yen."), test: () => (c().kilic_zafer || 0) >= 5 },
  { id: "timar", g: "s", name: _t("Ayna gibi"), desc: _t("Atını kusursuz tımar et: dört yıldız."), test: () => (c().timar_iyi || 0) > 0 },
  { id: "yaris1", g: "s", name: _t("İlk zafer"), desc: _t("Bir at koşusu kazan."), test: () => S && racesWon() >= 1 },
  { id: "yaris3", g: "s", name: _t("Altın nal"), desc: _t("Üç koşunun üçünü de kazan."), test: () => S && racesWon() >= 3 },
  { id: "ders7", g: "s", name: _t("Devamlı talebe"), desc: _t("Yedi gün aralıksız derse git."), test: () => S && streakN("ders") >= 7 },
  { id: "talim7", g: "s", name: _t("Demir bilek"), desc: _t("Yedi gün aralıksız talim yap."), test: () => S && streakN("talim") >= 7 },
  { id: "soz5", g: "s", name: _t("Sözünün eri"), desc: _t("Sofrada annene verdiğin beş sözü tut."), test: () => (c().soz_tuttu || 0) >= 5 },
  { id: "ruya5", g: "s", name: _t("Rüya defteri"), desc: _t("Beş farklı rüya gör."), test: () => S && Object.keys((S.w.dreams && S.w.dreams.seen) || {}).length >= 5 },
  { id: "hediye5", g: "s", name: _t("Gönül alan"), desc: _t("Beş hediye ver."), test: () => S && gifts() >= 5 },
  { id: "itibar30", g: "s", name: _t("Adı dilden dile"), desc: _t("İtibarını 30'a çıkar."), test: () => S && (S.w.itibar || 0) >= 30 },
  { id: "akce500", g: "s", name: _t("Dolu kese"), desc: _t("Kesende 500 akçe biriktir."), test: () => S && S.w.akce >= 500 },
  { id: "bolum3", g: "s", name: _t("Yeni devir"), desc: _t("Üçüncü bölüme ulaş."), test: () => S && S.w.chapter >= 3 },
  { id: "tahta", g: "s", name: _t("Tahtın vârisi"), desc: _t("Şehzadeliği bitir, tahta çıkmaya hazır ol."), test: () => !!c().bolum_bitti_3 },
  { id: "c_fetih", g: "c", name: _t("Fatih"), desc: _t("Padişahken bir şehir fethet."), test: () => G && G.stats && G.stats.taken >= 1 },
  { id: "c_fetih10", g: "c", name: _t("Cihangir"), desc: _t("Padişahken on şehir fethet."), test: () => G && G.stats && G.stats.taken >= 10 },
  { id: "c_ahd", g: "c", name: _t("Ahdname"), desc: _t("Padişahken bir ittifak ya da ticaret antlaşması yap."), test: () => G && G.stats && ((G.stats.ally || 0) + (G.stats.trade || 0)) >= 1 },
  { id: "c_on_yil", g: "c", name: _t("On yıllık saltanat"), desc: _t("On yıl hüküm sür."), test: () => G && G.turn >= 120 },
  { id: "c_nizam", g: "c", name: _t("Nizam-ı âlem"), desc: _t("Devlet nizamını 75'in üstüne çıkar."), test: () => G && G.court && G.court.nizam >= 75 },
  { id: "c_hazine", g: "c", secret: true, name: _t("Borçsuz hazine"), desc: _t("Hiç borcun yokken hazineyi 1.000 bin altının üstüne çıkar."), test: () => G && me() && me().gold >= 1000 && !(G.court && G.court.debt > 0) },
  { id: "c_vazife", g: "c", name: _t("Vazifeşinas"), desc: _t("On saltanat vazifesini yerine getir."), test: () => G && G.court && G.court.vz && G.court.vz.ok >= 10 },
  { id: "c_enderun", g: "c", name: _t("Enderun'un hocası"), desc: _t("Enderun'dan bir vezir yetiştir."), test: () => G && G.court && G.court.end && G.court.end.grads.length >= 1 },
  { id: "c_selimiye", g: "c", name: _t("Ustalık eseri"), desc: _t("Selimiye Camii'ni tamamlat."), test: () => G && G.court && G.court.pad && !!G.court.pad.done.selimiye },
  { id: "c_sefer3", g: "c", name: _t("Gazi padişah"), desc: _t("Üç seferden zaferle dön."), test: () => G && G.court && G.court.pad && (G.court.pad.seferW || 0) >= 3 },
  { id: "c_deniz5", g: "c", name: _t("Denizlerin hâkimi"), desc: _t("Beş deniz savaşı kazan."), test: () => G && G.stats && G.stats.navWon >= 5 },
  { id: "c_adil", g: "c", name: _t("Adil padişah"), desc: _t("Adalet ününü 80'in üstüne çıkar."), test: () => G && G.court && G.court.adl && G.court.adl.v >= 80 },
  { id: "c_asir", g: "c", name: _t("Yeni asır"), desc: _t("Padişahken 1601 yılını gör."), test: () => G && G.court && G.y >= 1601 },
  { id: "c_tam", g: "c", secret: true, name: _t("Döşeğinde ölen padişah"), desc: _t("Saltanatını Aralık 1622'ye kadar sürdür."), test: () => G && G.court && !!G.court.fullReign },
  { id: "ihsan7", g: "b", name: _t("Sadakat"), desc: _t("Yedi gün üst üste günlük ihsanını al."), test: () => ihsanInfo().best >= 7 },
  { id: "ihsan30", g: "b", secret: true, name: _t("Kadim dost"), desc: _t("Otuz gün günlük ihsan al."), test: () => ihsanInfo().total >= 30 },
];
const GROUPS = { s: _t("Şehzade"), c: _t("Saltanat"), b: _t("Bağlılık") };
export const nisanGot = () => rd(NK);
export const nisanCount = () => NISAN.filter(n => nisanGot()[n.id]).length;

const UNVAN = [[0, _t("Acemi")], [3, _t("Meraklı şehzade")], [6, _t("Gözü açık şehzade")], [10, _t("Sarayın umudu")], [15, _t("Devlet adamı adayı")], [20, _t("Cihan şehzadesi")], [25, _t("Âl-i Osman'ın gözbebeği")]];
export function unvan(n = nisanCount()) { let t = UNVAN[0][1]; for (const [k, v] of UNVAN) if (n >= k) t = v; return t; }
export function nextUnvan(n = nisanCount()) { const x = UNVAN.find(([k]) => k > n); return x ? { need: x[0] - n, name: x[1] } : null; }

export function checkNisan() {
  const got = nisanGot(); let changed = false;
  for (const n of NISAN) {
    if (got[n.id]) continue;
    let ok = false; try { ok = !!n.test(); } catch (e) { ok = false; }
    if (!ok) continue;
    const before = unvan(Object.keys(got).length);
    got[n.id] = dstr(); changed = true;
    hooks.sound("chime");
    hooks.toast(_t("Nişan kazandın: ") + n.name);
    const after = unvan(Object.keys(got).length);
    if (after !== before) hooks.toast(_t("Yeni unvan: ") + after);
  }
  if (changed) { wr(NK, got); hooks.render(); }
}
// her yarım oyun saatinde bir bak
minuteListeners.push(m => { if (m % 30 === 0) checkNisan(); });

// Sayılabilen nişanlarda ilerleme: [şimdiki, hedef]
const okcuB = k => (((S.w.okcu || {}).best || {})[k] || 0);
const PROG = {
  kitap1: () => [booksDone(), 1], kitap3: () => [booksDone(), 3], gizli_kitap: () => [S.w.books.siyasetname || 0, 10],
  kemankes: () => [S.w.best.archery || 0, 40], atli_okcu: () => [okcuB(5), 30], elma3: () => [okcuB(6), 30], mum3: () => [okcuB(7), 30],
  rozet3: () => [Object.keys(S.w.rozet || {}).length, 3], divan5: () => [(S.w.divan || {}).wise || 0, 5],
  hazine12: () => [((((S.w.vault || {}).hz) || {}).docs || []).length, 12], avci: () => [(S.w.av || {}).best || 0, 150],
  muneccim: () => [(((S.w.vault || {}).gz) || {}).pages || 0, 10], kilic: () => [c().kilic_zafer || 0, 5],
  yaris1: () => [racesWon(), 1], yaris3: () => [racesWon(), 3], ders7: () => [streakN("ders"), 7], talim7: () => [streakN("talim"), 7],
  soz5: () => [c().soz_tuttu || 0, 5], ruya5: () => [Object.keys((S.w.dreams && S.w.dreams.seen) || {}).length, 5], hediye5: () => [gifts(), 5],
  itibar30: () => [Math.floor(S.w.itibar || 0), 30], akce500: () => [Math.floor(S.w.akce), 500], bolum3: () => [S.w.chapter || 1, 3],
  c_fetih: () => [(G.stats || {}).taken || 0, 1], c_fetih10: () => [(G.stats || {}).taken || 0, 10], c_on_yil: () => [Math.floor((G.turn || 0) / 12), 10],
  c_nizam: () => [Math.round((G.court || {}).nizam || 0), 75], c_hazine: () => [Math.round(me().gold), 1000],
  ihsan7: () => [ihsanInfo().best, 7], ihsan30: () => [ihsanInfo().total, 30],
};
export function nisanProg(id) {
  const f = PROG[id]; if (!f) return null;
  const NEED = { s: () => S, c: () => G && me() };
  const g = (NISAN.find(n => n.id === id) || {}).g;
  if (NEED[g] && !NEED[g]()) return null;
  try { const [a, b] = f(); return Number.isFinite(a) ? [Math.max(0, Math.min(a, b)), b] : null; } catch (e) { return null; }
}
const bar = id => {
  const p = nisanProg(id); if (!p) return "";
  return `<span class="ni-bar" role="progressbar" aria-valuenow="${p[0]}" aria-valuemax="${p[1]}"><span style="width:${Math.round(p[0] / p[1] * 100)}%"></span></span><em class="ni-num">${p[0]} / ${p[1]}</em>`;
};

export function showNisan() {
  checkNisan();
  const got = nisanGot(), n = nisanCount(), nx = nextUnvan(n);
  const from = [...UNVAN].reverse().find(([k]) => k <= n)[0], pct = nx ? Math.round((n - from) / (n - from + nx.need) * 100) : 100;
  let html = _t`<p>Unvanın: <b>${esc(unvan(n))}</b> · ${n}/${NISAN.length} nişan${nx ? " · " + nx.need + _t(" nişan sonra: ") + esc(nx.name) : ""}</p>`
    + `<div class="ni-top"><span class="ni-bar big"><span style="width:${pct}%"></span></span><em class="ni-num">${nx ? esc(unvan(n)) + " → " + esc(nx.name) : esc(_t("En yüksek unvan"))}</em></div>`
    + _t`<p class="small">Nişanlar bu cihaza kaydedilir; yeni oyuna başlasan da seninle kalır.</p>`;
  // öteki hayatlar: saltanat bitince geri sarılıp yaşanan ömürler (1.32)
  let ya = []; try { ya = JSON.parse(localStorage.getItem("throne_hayatlar")) || []; } catch (e) {}
  const ka = (S && S.p.given) || "Korkud", ha = i => i === "korsan" ? _t`${ka} Reis` : i === "dervis" ? _t`Derviş ${ka}` : HAYATLAR[i].ad;
  html += `<h4 class="ni-g">${esc(_t("Öteki hayatlar"))} · ${ya.length}/${HAYAT_ID.length}</h4><div class="ni-ht">${HAYAT_ID.map(i => `<figure><canvas width="180" height="180" data-n="${i}" data-a="${ya.includes(i) ? 1 : ""}"></canvas><figcaption>${ya.includes(i) ? esc(ha(i)) : "…"}</figcaption></figure>`).join("")}</div>`;
  for (const g of Object.keys(GROUPS)) {
    html += `<h4 class="ni-g">${GROUPS[g]}</h4><div class="ni-grid">`;
    html += NISAN.filter(x => x.g === g).map(x => {
      const ok = !!got[x.id], hide = x.secret && !ok;
      return `<div class="ni${ok ? " ok" : ""}${hide ? " sec" : ""}"><i aria-hidden="true">${ok ? "✦" : hide ? "?" : "✧"}</i><div><b>${esc(hide ? _t("Gizli nişan") : x.name)}</b><small>${esc(hide ? _t("Oynadıkça ortaya çıkar.") : x.desc)}${ok ? " · " + esc(got[x.id]) : ""}</small>${ok || hide ? "" : bar(x.id)}</div></div>`;
    }).join("") + `</div>`;
  }
  modal(_t("Nişanlar"), html, [{ text: _t("Kapat"), main: true }], "", true);
  document.getElementById("modal").classList.add("wide");
  document.querySelectorAll(".ni-ht canvas").forEach(k => nisan(k.getContext("2d"), k.dataset.n, 180, 1, !!k.dataset.a));
}

// Bugün sekmesi için kısa özet
export function ihsanLine() {
  const i = ihsanInfo();
  return ihsanDue() ? _t("Bugünün ihsanı seni bekliyor (zincirin ") + nextStreak() + _t(". günü).") : one(_t("Bugünkü ihsanını aldın. Zincir: ") + i.streak + _t(" gün."));
}
