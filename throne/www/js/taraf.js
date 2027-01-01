// Tarafını kur (2.69): tahta çıkmak yetmez. Yeni padişahın sözü saray kapısında durur; önce beş gücü yanına alır, sonra büyük işleri yapar.
//  Güçler: divan, ocak, ulema, saray, halk. Her biri üç iş ister (gerçekten yapılan işler), sonra karşısına geçilip sözü kesilir (ikna).
//  Yanına gelen güç bir kudreti açar: vezir değiştirmek, savaş açmak, kanun koymak, casus salmak, vergiyi artırmak. Karşı taraf da boş durmaz:
//  adam çeler, fermanı tutmaz, sen yalnızken ayak divanı kurar. Takvim kilidi yoktur, yalnız kazanılan taraf sayılır.
//  Kayıt: g.court.trf = { cul, v0: ilk vergiler, d: { id: { y, b, bek, sart, sa, kir } }, rk, rkm, bah, dv, hal, son, tam, bit, kn }.
import { _t, isEN } from "./i18n.js";
import { clamp } from "./util.js";
import { monthIdx, logEv, hooksR } from "./realm.js";
import { PASHAS, WHO_NAME, EXTRA_LOOKS, KANCA, alivePashas, reignMonths, courtFx as fx, scaledCost, dismiss, execute, T, grow } from "./court.js";
import { ensureOcak } from "./ocak.js";
import { ensureAdl } from "./adalet.js";
import { ensureHarem } from "./harem.js";
import { depose, continueDynasty, canContinue } from "./hanedan.js";

const roll = p => Math.random() < p, sec = L => L[Math.floor(Math.random() * L.length)];
WHO_NAME.lonca = _t("Loncalar şeyhi");
EXTRA_LOOKS.lonca = { full: true, age: 58, skin: "#c98e68", robe: "#3f6a4a", trim: "#d8b060", inner: "#efe4cc", hat: "sarik", mustache: true, beard: "#cfc8bc", beardLen: 0.75 };

const sadr = g => { const C = g.court; return C.sadr && PASHAS[C.sadr] && C.p[C.sadr] && C.p[C.sadr].alive ? C.sadr : alivePashas(g).find(id => id !== (C.trf || {}).rkm) || "hekim"; };
const ort = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : 40;
const rel = g => (g.court.ulema || {}).rel ?? 55, ik = g => g.court.ik || {};
const say = (g, k) => (R(g).kn[k] || 0);

// ---------- beş güç: kim konuşur, ne ister, üç işi, hangi huya bakar, neyi açar
export const GUC = {
  divan: { ad: () => _t("Divan"), kim: sadr, ic: "divan", huy: "siyasi", olcu: g => ort(alivePashas(g).map(id => g.court.p[id].sad)),
    ne: () => _t("Fermanı yazan, yürüten, geciktiren onlardır."),
    is: [
      { t: () => _t("İki paşayla baş başa konuş"), git: "s-divan", ok: g => Object.values(ik(g).p || {}).filter(a => a >= R(g).cul).length >= 2 },
      { t: () => _t("Önüne gelen dört işi kendin karara bağla"), git: "s-bugun", ok: g => say(g, "karar") >= 4, n: g => [Math.min(4, say(g, "karar")), 4] },
      { t: () => _t("Divanda küs paşa kalmasın"), git: "s-divan", ok: g => alivePashas(g).every(id => g.court.p[id].sad >= 58) }],
    sart: { t: () => _t("Bir yıl hiçbir paşayı görevden alma"), x: () => _t("Mührü bir yıl kimsenin elinden alma, hünkârım. Başını düşünen vezir devleti düşünemez.") } },
  ocak: { ad: () => _t("Yeniçeri Ocağı"), kim: () => "yeniceri", ic: "kazan", huy: "cesaret", olcu: g => { const O = ensureOcak(g); return O.moral * 0.55 + g.court.disiplin * 0.45; },
    ne: () => _t("Saray kapısını da onlar bekler, sefere de onlar yürür."),
    is: [
      { t: () => _t("Cülus bahşişinin tamamını öde"), git: "trf-bah", ok: g => R(g).bah >= 1 },
      { t: () => _t("Kışlaya git, askere konuş"), git: "s-ocak", ok: g => (ik(g).oc ?? -9) >= R(g).cul },
      { t: g => _t`Ocağın disiplini ${R(g).dh} olsun`, git: "s-ocak", ok: g => g.court.disiplin >= R(g).dh, n: g => [Math.round(Math.min(g.court.disiplin, R(g).dh)), R(g).dh] }],
    sart: { t: () => _t("Bir yıl maaşı tam ve vaktinde öde"), x: () => _t("Bir yıl maaşımız eksilmesin, gecikmesin. Kazan o zaman yalnız çorba için kaynar.") } },
  ulema: { ad: () => _t("Ulema"), kim: () => "seyhulislam", ic: "cami", huy: "zeka", olcu: g => (ensureAdl(g).k.ulema + rel(g)) / 2,
    ne: () => _t("Fetva onların kalemindedir. Fetvasız kanun kâğıtta kalır."),
    is: [
      { t: () => _t("Kürsüye çık, iki dava dinle"), git: "s-halk", ok: g => (ensureAdl(g).n || 0) - R(g).dv >= 2, n: g => [Math.min(2, Math.max(0, (ensureAdl(g).n || 0) - R(g).dv)), 2] },
      { t: () => _t("Medreselere kese yolla"), git: "ocak-tam", ok: g => ((g.court.ulema || {}).ask || {}).ihsan >= R(g).cul },
      { t: g => _t`Rüşveti ${R(g).rh} altına indir`, git: "s-halk", ok: g => g.court.rusvet <= R(g).rh }],
    sart: { t: () => _t("Bir yıl kimseyi fetvasız öldürtme"), x: () => _t("Bir yıl kimsenin kanı fetvasız akmasın. Kılıç hızlıdır, ama hesabı uzun sürer.") } },
  saray: { ad: () => _t("Saray"), kim: g => { const H = ensureHarem(g); return H && H.valide && H.valide.alive ? "valide" : "hasoda"; }, ic: "lale", huy: "sosyal", olcu: g => { const H = ensureHarem(g), h = g.court.has; return ort([H.huzur, H.valide && H.valide.alive ? H.valide.sev : 45, h && h.alive ? h.sad : 30]); },
    ne: () => _t("Uyuduğun odanın kapısı, içtiğin şerbet, duyduğun fısıltı."),
    is: [
      { t: () => _t("Annenin dairesine uğra, onunla otur"), git: "s-harem", ok: g => { const H = ensureHarem(g); return !H.valide || !H.valide.alive || (H.done.z_valide ?? -9) >= R(g).cul; } },
      { t: () => _t("Has odabaşının gönlünü al"), git: "ihsan", ok: g => g.court.has && g.court.has.alive && g.court.has.sad >= 80 },
      { t: () => _t("Haremin huzurunu 64'e çıkar"), git: "s-harem", ok: g => ensureHarem(g).huzur >= 64, n: g => [Math.round(Math.min(64, ensureHarem(g).huzur)), 64] }],
    sart: { t: () => _t("Bir yıl anneni altı aydan uzun yalnız bırakma"), x: () => _t("Taht insanı yalnız bırakır, oğlum. Bir yıl boyunca beni altı ay kapıda bekletme. Başka bir şey istemem.") } },
  halk: { ad: () => _t("Halk ve esnaf"), kim: () => "lonca", ic: "terazi", huy: "ikna", olcu: g => { const k = ensureAdl(g).k; return (k.reaya + k.esnaf) / 2; },
    ne: () => _t("Vergiyi veren de, duayı eden de, kepengi indiren de onlardır."),
    is: [
      { t: () => _t("Meydana in, halka konuş"), git: "s-halk", ok: g => (ik(g).ha ?? -9) >= R(g).cul },
      { t: () => _t("Dertli bir topluluğa kese dağıt"), git: "s-halk", ok: g => (ensureAdl(g).ihsan ?? -9) >= R(g).cul },
      { t: g => _t`Ambarda ${R(g).ah} aylık buğday olsun`, git: "s-ambar", ok: g => !g.court.mev || g.court.mev.ambar >= R(g).ah, n: g => [Math.floor(Math.min(R(g).ah, (g.court.mev || {}).ambar || 0)), R(g).ah] }],
    sart: { t: () => _t("Bir yıl hiçbir vergiyi artırma"), x: () => _t("Bir yıl vergiye dokunma, hünkârım. Biz kepengi açık tutarız, sen de sözünü.") } },
};
export const SIRA = ["divan", "ocak", "ulema", "saray", "halk"];
// ---------- kudretler: hangi güç yanındaysa hangi emir yürür
export const KUDRET = {
  atama: { ic: "divan", ad: () => _t("Sadrazamı ve kaptanı değiştirmek, vezir görevden almak"), g: ["divan"], red: () => _t("Mühür yerinden oynamadı. Divan bu emri duymazdan geldi.") },
  sefer: { ic: "kilic", ad: () => _t("Savaş açmak"), g: ["ocak"], red: () => _t("Sancaklar çıkmadı. Ocak yanında olmadan ordu yürümez.") },
  kanun: { ic: "kalem", ad: () => _t("Kanun koymak, devletin düzenini değiştirmek"), g: ["ulema"], red: () => _t("Kâtip kalemi bıraktı. Fetvası olmayan kanunu kadılar okumaz.") },
  casus: { ic: "goz", ad: () => _t("Yabancı saraylara casus salmak"), g: ["saray"], red: () => _t("Adam yola çıkmadan adı çarşıda dolaştı. Kendi sarayın sır tutmuyor.") },
  vergi: { ic: "kese", ad: () => _t("Vergiyi artırmak"), g: ["halk"], red: () => _t("Tahsildarlar eli boş döner. Halk yanında değilken vergi artmaz, ama indirebilirsin.") },
  eser: { ic: "cami", ad: () => _t("Mimarlara büyük eser yaptırmak"), n: 2, red: () => _t("Mimarbaşı çizimi topladı. Bu kadar akçeyi harcatacak sözün henüz yok.") },
  katl: { ic: "tac", ad: () => _t("İdam: bir vezirin canına hükmetmek"), g: ["ulema"], n: 3, red: () => _t("Fermanı gören cellat başını eğdi, ama yerinden kalkmadı.") },
};

// ============================================================ kayıt
const yeniD = () => Object.fromEntries(SIRA.map(k => [k, { y: 0, b: 0 }]));
function rakipSec(g) { const L = alivePashas(g).filter(id => id !== g.court.sadr); return L.includes("lala") && !(g.court.dyn || []).length ? "lala" : L.sort((a, b) => g.court.p[a].sad - g.court.p[b].sad)[0] || null; }
function kur(g) {
  const C = g.court, A = ensureAdl(g), now = monthIdx(g), sonra = (C.dyn || []).length > 0, bas = C.culus != null ? C.culus : now, r = C.trf = { cul: bas, v0: { ...C.tax }, d: yeniD(), rk: 0, bah: 0, dv: (A && A.n) || 0, hal: 0, son: now, kn: {} };
  r.dh = Math.min(74, Math.round(C.disiplin) + 9); r.rh = Math.max(12, Math.round(C.rusvet) - 5); r.ah = Math.min(12, Math.max(6, Math.floor((C.mev ? C.mev.ambar : 8) + 1)));
  // sürüm gelmeden önce kurulmuş saltanat: herkes çoktan yanında
  if (!C.sehzade || (now - bas > 24 && !sonra)) { r.bit = 1; for (const k of SIRA) r.d[k].y = 1; return r; }
  r.rk = sonra ? 24 : { sokollu: 30, sadakat: 28, yeniceri: 38, zehir: 48 }[C.yol] ?? 30; r.rkm = rakipSec(g);
  if (sonra) { r.zd = 0.6; let n = 0; for (const k of SIRA.slice().sort((a, b) => GUC[b].olcu(g) - GUC[a].olcu(g))) if (n < 2 && GUC[k].olcu(g) >= 62) { r.d[k].y = 1; n++; } }
  else { if (C.yol === "sokollu") r.d.divan.b = 10; if (C.yol === "yeniceri") r.d.ocak.b = 10; if (C.yol === "sadakat") r.d.saray.b = 8; if (C.yol === "zehir") { r.d.ulema.b = -8; r.d.halk.b = -6; } }
  return r;
}
export function R(g) { const C = g.court, r = C.trf; return r && r.cul === (C.culus != null ? C.culus : r.cul) ? r : kur(g); }
export const tarafAcikMi = g => !!(g && g.court && g.court.sehzade && !R(g).bit);
export const yanSay = g => SIRA.filter(k => R(g).d[k].y).length;
export const isler = (g, k) => GUC[k].is.map(q => { let ok = false; try { ok = !!q.ok(g); } catch (e) { ok = false; } return { t: q.t(g), git: q.git, ok, n: q.n ? q.n(g) : null }; });
export const isSay = (g, k) => isler(g, k).filter(q => q.ok).length;
// 0–100: yanında değilse ne kadar yaklaştı, yanındaysa ne kadar sağlam duruyor
export const guc = (g, k) => { const d = R(g).d[k], o = GUC[k].olcu(g); return clamp(Math.round(d.y ? o * 0.7 + 20 + d.b : o * 0.5 + isSay(g, k) * 11 + d.b), 0, 100); };
// ilk iki güç iki isteğe razı olur; elin güçlenince sonrakiler üçünü birden ister
export const gerek = g => yanSay(g) < 2 ? 2 : 3;
export const sozLock = (g, k) => { const d = R(g).d[k], now = monthIdx(g), n = isSay(g, k); return d.y ? _t("Zaten yanında.") : n < gerek(g) ? (gerek(g) > 2 ? _t`Elin güçlendikçe daha çok isterler. Üçünü de yap (${n}/3)` : _t`Önce istediklerinden ikisini yap (${n}/2)`) : d.bek > now ? _t`Düşünüyorlar. ${d.bek - now} ay sonra yine çağır.` : null; };
// Kilit: bu emir yürür mü? Yürümezse { k, red, eksik: [güç], n: kaç güç daha }
export function kilit(g, k) {
  if (!g || !g.court || !g.court.sehzade) return null; const r = R(g), q = KUDRET[k]; if (r.bit || !q) return null;
  const eksik = (q.g || []).filter(x => !r.d[x].y), n = Math.max(0, (q.n || 0) - yanSay(g)); return eksik.length || n ? { k, red: q.red(), eksik, n } : null;
}
// cümlenin içindeki adı: İngilizcede küçük harfle ve "the" ile
const IC_EN = { divan: "the Divan", ocak: "the Janissary Corps", ulema: "the ulema", saray: "the palace", halk: "the people and the guilds" }, icAd = k => isEN ? IC_EN[k] : GUC[k].ad();
export const kilitSoz = (g, L) => L.eksik.length ? _t`Gereken: ${L.eksik.map(icAd).join(", ")} yanında olsun` + (L.n > L.eksik.length ? " · " + _t`en az ${KUDRET[L.k].n} güç` : "") : _t`Gereken: en az ${KUDRET[L.k].n} güç yanında olsun (şimdi ${yanSay(g)})`;
// yanında kimse yokken memur vergiyi eksik yollar
hooksR.tarafMul = g => { const r = g.court && g.court.trf; return r && !r.bit && g.court.sehzade ? -0.03 * Math.max(0, 4 - SIRA.filter(k => r.d[k].y).length) * (r.zd || 1) : 0; };
KANCA.karar = g => { const C = g.court; if (C && C.sehzade && C.trf && !C.trf.bit) C.trf.kn.karar = (C.trf.kn.karar || 0) + 1; };
KANCA.azl = g => sartBoz(g, "divan"); KANCA.katl = g => { sartBoz(g, "divan"); sartBoz(g, "ulema"); };
function sartBoz(g, k) { const r = g.court && g.court.trf, d = r && !r.bit && r.d[k]; if (d && d.y && d.sart > monthIdx(g) && !d.boz) d.boz = 1; }
export const bahBedel = g => scaledCost(g, Math.round(56 * (1 - R(g).bah)));
export function bahOde(g) { const c = bahBedel(g); if (R(g).bah >= 1) return _t("Bahşiş zaten ödendi."); if (g.c.osm.gold < c) return _t("Hazine yetmiyor."); g.c.osm.gold -= c; R(g).bah = 1; ensureOcak(g).moral = clamp(ensureOcak(g).moral + 8, 0, 100); return null; }

// ============================================================ sahneler
const kisi = (g, k) => GUC[k].kim(g);
const SOZ1 = {
  divan: [_t("Mühür önünde, kalem elinde, ama kimse yazmaya başlamıyor. \"Hünkârım,\" diyor sadrazam, \"paşalar sizi tanımaya başladı. Bir de sizden duymak istiyorlar.\""), _t("Divan dağıldı, paşalar kapıda oyalanıyor. İçlerinden en yaşlısı dönüp sordu: \"Hünkârım, bizimle mi yürüyeceksiniz, bizsiz mi?\"")],
  ocak: [_t("Ağa kaşığını külahından çıkarıp önüne koydu. \"Bu kaşık babamdan kaldı,\" dedi. \"Kimin çorbasını içtiysek onun kapısını bekledik. Söyleyin, hünkârım. Kapınızı bekleyelim mi?\""), _t("Kışla avlusunda herkes ayakta. Ağa öne çıktı. \"Bağıran çok olur,\" dedi. \"Biz sözünde durana bakarız.\"")],
  ulema: [_t("Şeyhülislam kitabını kapattı ama elini üstünden çekmedi. \"Padişah iki türlü sevilir,\" dedi. \"Ya korkudan ya adaletten. Medreseler hangisini yazsın?\""), _t("Hocalar halka olmuş, seni dinliyor. En gençleri sordu: \"Hünkârım, siz bize danışacak mısınız, yoksa yalnız mühür mü isteyeceksiniz?\"")],
  saray: [_t("Mangalda sandal ağacı yanıyor. \"Bu duvarlar çok padişah gördü,\" dedi sana bakan. \"Kimi fısıltıdan korktu, kimi fısıltıyı dinledi. Sen hangisi olacaksın?\""), _t("Hizmetkârlar çekildi, kapı kapandı. \"Şimdi kimse duymuyor,\" dedi. \"Bana doğruyu söyle. Bu yükü tek başına mı taşıyacaksın?\"")],
  halk: [_t("Loncalar şeyhi avucunu açtı: içinde bir çivi, bir tutam yün, bir buğday tanesi. \"Demirci, dokumacı, çiftçi,\" dedi. \"Üçü de aynı şeyi soruyor: bu padişah bizim adımıza bir şey diyecek mi?\""), _t("Çarşının yaşlıları sedirin ucuna ilişti. Rahat oturamıyorlar. \"Biz söz sahibi değiliz, hünkârım,\" dedi şeyh. \"Ama söz tutulmazsa ilk biz anlarız.\"")],
};
const HUYSOZ = {
  divan: [_t("Devletin hâlini anlat"), _t("Üç defteri yan yana açtın: gelir, gider, sınır. \"Bu üçünü ben tek başıma okuyamam,\" dedin. \"Siz okuyacaksınız, ben sorumluluğunu alacağım.\"")],
  ocak: [_t("Göz göze konuş"), _t("Muhafızları dışarı yolladın. Kapının önündeki en iri neferin karşısına geçtin. \"Beni burada devirebilirsin,\" dedin. \"Ama yarın sınırda kimin yanında duracağını düşün.\"")],
  ulema: [_t("Bildiğini göster"), _t("Kitabın adını sordun, sonra içinden bir hükmü ezbere okudun. \"Bunu altı yaşımda öğrettiler,\" dedin. \"Yirmimde anladım. Unutmaya da niyetim yok.\"")],
  saray: [_t("Gönlüne dokun"), _t("\"Korkuyorum,\" dedin. Bunu ilk kez yüksek sesle söylemiştin. \"Bunu yalnız sana söylüyorum. Dışarıda söyleyemem.\"")],
  halk: [_t("Derdini kendi ağzından anlat"), _t("\"Bu buğdayın tarladaki fiyatını biliyorum,\" dedin, \"çarşıdakini de. Arada kimin cebi doluyor, birlikte bulacağız.\"")],
};
const EVET = {
  divan: _t("Sadrazam kalktı, öteki paşalar da kalktı. Teker teker eteğini öptüler. En son küskün olan geldi. O da öptü."),
  ocak: _t("Ağa kaşığı aldı, kendi külahına değil senin önündeki kâseye bıraktı. Avluda binlerce kaşık kazana vurdu. Artık bu kapı senin kapın."),
  ulema: _t("Şeyhülislam ayağa kalktı. \"Cuma hutbesinde adınız bu kez içten okunacak,\" dedi. Hocalar başlarını eğdi."),
  saray: _t("Elini tuttu. \"Bu gece rahat uyu,\" dedi. Sabah olduğunda kapındaki nöbetçiler değişmişti. Hepsi senin adamındı."),
  halk: _t("Şeyh buğday tanesini avucuna bıraktı ve parmaklarını kapattı. \"Bu sende kalsın,\" dedi. Akşama kadar bütün çarşı bu hikâyeyi anlatıyordu."),
};
const HAYIR = [_t("Dinlediler, eğildiler, çıktılar. Kapı kapanınca koridorda kısa bir gülüş duydun."), _t("\"Düşünelim, hünkârım,\" dediler. Bu sarayda düşünelim demek, hayır demektir."), _t("Sözlerin odada asılı kaldı. Kimse uzanıp almadı.")];
const KESE = { divan: [12, _t("Her paşaya bir samur kürk")], ocak: [14, _t("Her ortaya bir koyun, bir çuval pirinç")], ulema: [12, _t("Medreselere kitap ve kandil")], saray: [10, _t("Annene inci, hizmetkârlara kumaş")], halk: [14, _t("Kışlık buğday ve odun")] };
function yaninda(g, k, sart) {
  const r = R(g), d = r.d[k], n = yanSay(g) + 1; d.y = 1; d.b = clamp(d.b, -5, 12); d.at = monthIdx(g); d.kir = 0; d.boz = 0; if (sart) d.sart = monthIdx(g) + 12; else delete d.sart;
  r.rk = clamp(r.rk - 6, 0, 100); fx.pres(g, 3); g.court.nizam = clamp(g.court.nizam + 2, 0, 100); if (k === "divan") fx.allSad(g, 4);
  logEv(g, _t`${GUC[k].ad()} senin tarafında`, _t`${GUC[k].ad()} padişaha bağlılığını bildirdi. Yanındaki güç: ${n}/5.`, "saray", ["osm"]);
}
// Birini kazanınca bir başkası darılır: beşi birden kolay kolay memnun olmaz
const DARIL = {
  divan: ["saray", _t("Haremde o akşam perdeler erken kapandı. \"Artık paşaların padişahı,\" dediler.")],
  ocak: ["halk", _t("Çarşıda birkaç kepenk erken indi. Askerin yüz bulduğu yerde esnafın yüzü gülmez.")],
  ulema: ["ocak", _t("Kışlada biri kazana iki kez vurdu. Hocaların sözünün geçmesini sevmezler.")],
  saray: ["ulema", _t("Medresede ders kısa kesildi. \"Devlet işi perde arkasında mı görülecek?\" diye sordular.")],
  halk: ["divan", _t("Paşalardan ikisi göz göze geldi. Halkın sesi yükselince onların sesi kısılır.")],
};
function daril(g, k) { const r = R(g), [o, x] = DARIL[k], d = r.d[o]; d.b = clamp(d.b - (d.y ? 7 : 10), -30, 30); return yanSay(g) >= 5 ? "" : "\n\n" + x; }
const sansTaban = (g, k) => 0.08 + (guc(g, k) - 45) / 75 + T(g, GUC[k].huy) / 420;
// Bir gücün karşısına geç: şartını kabul et, huyunla kazan, kese yolla ya da bugün dön
export function sozSahne(g, k) {
  if (sozLock(g, k)) return null; const G = GUC[k], w = kisi(g, k), s0 = sansTaban(g, k), [kc, kt] = KESE[k], son = (g, ok, ek, sart) => {
    grow(g, G.huy, ok ? 0.8 : 0.4); if (ok) { yaninda(g, k, sart); return ek + "\n\n" + EVET[k] + daril(g, k); } const d = R(g).d[k]; d.b = clamp(d.b - 4, -30, 30); d.bek = monthIdx(g) + 2; return ek + "\n\n" + sec(HAYIR); };
  return { bg: k === "ocak" || k === "halk" ? "sehir" : k === "saray" ? "gece" : "divan", t: _t`${G.ad()}: söz kesme`, who: [w], x: sec(SOZ1[k]) + "\n\n" + _t`Şartı şu: "${G.sart.x()}"`, tam: 1, acil: 1, ikna: 1, taraf: k, ch: [
    { t: _t("Şartını kabul et"), chance: clamp(s0 + 0.3, 0.1, 0.93), huy: G.huy, fx: (g, ok) => son(g, ok, _t("\"Kabul,\" dedin. \"Kâtip yazsın. Bir yıl boyunca bu kâğıt masamda duracak.\""), 1) },
    { t: HUYSOZ[k][0], chance: clamp(s0 + 0.06, 0.05, 0.88), huy: G.huy, fx: (g, ok) => son(g, ok, HUYSOZ[k][1], 0) },
    { t: _t`Önce kese yolla: ${kt}`, cost: kc, chance: clamp(s0 + 0.16, 0.08, 0.88), huy: "ikna", fx: (g, ok) => { g.court.rusvet = clamp(g.court.rusvet + 1.5, 0, 100); return son(g, ok, _t("Hediyeler sözden önce vardı. Yüzler biraz açıldı."), 0); } },
    { t: _t("Bugün değil"), fx: () => _t("\"Biraz daha düşüneceğim,\" dedin. Kimse şaşırmadı. Herkes bekliyor.") }] };
}
// ---------- tahta çıkınca: bahşiş ve ilk kapı
function bahsisSahne(g) {
  const w = sadr(g); return { bg: "divan", t: _t("Cülus bahşişi"), who: ["yeniceri", w], tam: 1, acil: 1, oz: 1, x: _t("Biat bitti, kaftanın eteği yüzlerce dudak gördü. Ama kapının dışındaki kalabalık dağılmıyor. Yeniçeri ağası eğildi: \"Âdettir, hünkârım. Yeni padişah askerine bahşiş verir. Ortalar kazanın başında, sizi bekliyor.\""),
    adv: [[w, _t("Bütün kasayı açmayın, hepsini de geri çevirmeyin. Bugün tahta oturdunuz; sözünüz henüz bu kapıyı geçmiyor. Önce kendinize taraf bulun.")], ["yeniceri", _t("Biz kimin tahta oturduğuna değil, kimin sözünü tuttuğuna bakarız.")]], ch: [
      { t: _t("Bahşişin tamamını ver"), cost: 56, fx: g => { R(g).bah = 1; R(g).d.ocak.b += 6; const O = ensureOcak(g); O.moral = clamp(O.moral + 8, 0, 100); return { text: _t("Keseler elden ele geçti. Hazinenin yarısı bir günde boşaldı, ama kazanlar yerine kondu."), next: ilkKapi(g) }; } },
      { t: _t("Yarısını ver, gerisine söz ver"), cost: 28, vezir: 1, fx: g => { R(g).bah = 0.5; return { text: _t("Ağa keseyi tarttı, bir şey demedi. Verdiğin sözü bütün ocak duydu."), next: ilkKapi(g) }; } },
      { t: _t("Hazine boş, bekleyecekler"), fx: g => { const r = R(g); r.d.ocak.b -= 8; r.rk += 6; fx.unrest(g, 0.03, 6); const O = ensureOcak(g); O.moral = clamp(O.moral - 8, 0, 100); return { text: _t("Uğultu sabaha kadar dinmedi. Sokakta iki vezir konağının camı indi."), next: ilkKapi(g) }; } }] };
}
function ilkKapi(g) {
  const r = R(g), w = sadr(g), rn = r.rkm && PASHAS[r.rkm] ? PASHAS[r.rkm].short : _t("bir paşa"), ch = SIRA.map(k => ({ t: _t`Önce ${GUC[k].ad()}` + ": " + GUC[k].ne(), taraf: k, fx: g => { const d = R(g).d[k]; d.b = clamp(d.b + 8, -30, 30); R(g).ilk = k; return _t`İlk kapını seçtin: ${icAd(k)}. Bugün sayfasındaki "Tarafını kur" kartında senden ne istedikleri yazıyor.`; } }));
  return { bg: "gece", t: _t("Beş kapı"), who: [w], tam: 1, acil: 1, oz: 1, x: _t`Gece herkes çekilince sadrazam kapıyı kapattı. "Hünkârım," dedi, "taht sizin, ama söz henüz sizin değil. Divan, ocak, ulema, saray, halk: beşi de uzaktan bakıyor. Onlar yanınızda olmadan büyük emriniz yürümez."` + "\n\n" + _t`Sesini alçalttı: "${rn} de boş durmuyor. Hangi kapıdan başlıyoruz?"`, ch };
}
// ---------- karşı taraf
const rk = g => { const r = R(g); if (!r.rkm || !g.court.p[r.rkm] || !g.court.p[r.rkm].alive) r.rkm = rakipSec(g); return r.rkm; };
const rkAd = id => id && PASHAS[id] ? PASHAS[id].short : _t("Karşı taraf");
function celmeSahne(g) {
  const r = R(g), id = rk(g), nm = rkAd(id), k = SIRA.slice().sort((a, b) => guc(g, a) - 8 * !r.d[a].y - (guc(g, b) - 8 * !r.d[b].y))[r.d.divan.y ? 0 : Math.floor(Math.random() * 2)], G = GUC[k], w = kisi(g, k); r.cel = (r.cel || 0) + 1;
  const vur = (g, n, a) => { const d = R(g).d[k]; d.b = clamp(d.b + n, -30, 30); R(g).rk = clamp(R(g).rk + a, 0, 100); };
  const L = [_t`Bostancıbaşı akşam karanlığında geldi: "${nm} üç gündür aynı kapıya gidiyor, hünkârım. ${icAd(k)} ile oturup kalkıyor. Giderken keseli, dönerken kesesiz."`, _t`Sofrada bir mektup düştü eline. Mühür ${nm} adına. İçinde tek cümle: "Bu çocuk bir yıl dayanmaz, yanımda durun." Mektup ${icAd(k)} için yazılmış.`, _t`Bir hizmetkâr fısıldadı: "${nm} dün gece ${icAd(k)} için sofra kurmuş. Sizin adınız geçince gülmüşler."`];
  return { bg: "gece", t: _t`Karşı taraf adam çeliyor`, who: ["bostanci", ...(id ? [id] : [])], tam: 1, acil: 1, oz: 1, taraf: k, x: L[r.cel % 3], adv: [["bostanci", _t("Kese keseyi yener, söz de sözü. Ama geç kalan ikisini de kaybeder.")]], ch: [
    { t: _t`Sofranı kur, ${icAd(k)} için kendin konuş`, chance: clamp(0.25 + T(g, G.huy) / 150 + (guc(g, k) - 40) / 200, 0.12, 0.88), huy: G.huy, fx: (g, ok) => { grow(g, G.huy, 0.5); if (ok) { vur(g, 7, -6); return _t("Gece uzun sürdü. Kalkarken hepsi senin elini öptü, onun değil. Kesesi yanına kâr kaldı."); } vur(g, -9, 3); return _t("Kibarca dinlediler. Ama gözleri kapıdaydı; bir yere geç kalıyor gibiydiler."); } },
    { t: _t("Daha ağır bir kese yolla"), cost: 13, fx: g => { vur(g, 3, -2); g.court.rusvet = clamp(g.court.rusvet + 2, 0, 100); return _t("Kese gitti, sofra dağıldı. Bugünlük. Herkes artık senin de kese verdiğini biliyor."); } },
    { t: _t("Mektubun peşine düş, yüzüne vur"), chance: clamp(0.2 + T(g, "gozlem") / 140, 0.12, 0.85), huy: "gozlem", fx: (g, ok) => { grow(g, "gozlem", 0.6); if (ok) { vur(g, 6, -14); fx.pres(g, 3); return _t`Divanda mektubu önüne koydun ve hiçbir şey söylemedin. ${nm} okudu, rengi gitti. O gün kimse onun yanına oturmadı.`; } vur(g, -5, 5); return _t`${nm} gülümsedi: "Benim mührümü çalan çok, hünkârım." Kanıtın yoktu. Divan bunu gördü.`; } },
    { t: _t("Görmezden gel"), fx: g => { vur(g, -12, 6); return _t`Bir hafta sonra ${icAd(k)} selamını biraz daha geç aldı.`; } }] };
}
function fermanSahne(g) {
  const nm = rkAd(rk(g)), n = yanSay(g), L = [_t("Bir eyaletten fermanın geri geldi. Üstünde tek satır: \"Bu emri kim verdi?\" Altında senin mührün duruyor."), _t("Divanda bir emir verdin, kâtip yazmadı. Kalemini kurutur gibi yaptı. Odadaki herkes senin ne yapacağına bakıyor."), _t("İki kadı aynı günde aynı davaya ayrı hüküm vermiş. Biri senin fermanına bakmış, öteki karşı tarafın mektubuna.")];
  return { bg: "divan", t: _t("Fermanın tutulmadı"), who: [sadr(g)], tam: 1, acil: 1, oz: 1, x: L[(R(g).fer = (R(g).fer || 0) + 1) % 3] + "\n\n" + _t`Herkes bunun ardında ${nm} olduğunu biliyor. Yanında olan güç sayısı: ${n}/5.`, ch: [
    { t: _t("Emri aynen yinele"), chance: clamp(0.12 + n * 0.17 + T(g, "cesaret") / 400, 0.1, 0.92), huy: "cesaret", fx: (g, ok) => { const r = R(g); if (ok) { r.rk = clamp(r.rk - 10, 0, 100); fx.pres(g, 4); g.court.nizam = clamp(g.court.nizam + 2, 0, 100); return _t("\"Yaz,\" dedin. Sesin yükselmedi. Arkanda duranlar öne bir adım attı. Kâtip yazdı."); } r.rk = clamp(r.rk + 5, 0, 100); fx.pres(g, -5); g.court.nizam = clamp(g.court.nizam - 4, 0, 100); return _t("\"Yaz,\" dedin. Kimse kıpırdamadı. Arkana baktın, orada yeterince adam yoktu."); } },
    { t: _t("Kendi adamını yolla, işi yerinde gördür"), cost: 10, fx: g => { R(g).rk = clamp(R(g).rk - 4, 0, 100); return _t("Has odadan bir ağa gece yola çıktı. Üç hafta sonra döndü: emir yürümüştü. Pahalı ama sessiz."); } },
    { t: _t("Emri yumuşat"), fx: g => { fx.pres(g, -4); R(g).rk = clamp(R(g).rk + 3, 0, 100); return _t("Ferman yeniden yazıldı, bu kez daha kısa ve daha kibar. Herkes rahatladı. Sen hariç."); } }] };
}
// Ayak divanı: yalnız padişahın sınavı. İlki uyarıdır; ikincisinde taht gider.
function tahtGitti(g, x) {
  const C = g.court, M = C.murad; logEv(g, _t("Yalnız padişah"), _t("Yanında kimse kalmayan padişah ayak divanında tahttan indirildi."), "hukumdar", ["osm"]);
  if (M && M.st !== "olu" && !(C.dyn || []).length) { C.sonu = "kanun"; return { text: x + "\n\n" + _t("Sabaha karşı Saltanat Kapısı açıldı. İçeri giren alayın önünde ağabeyin Murad vardı. Sana bakmadı."), died: true, gameover: true }; }
  const sc = depose(g) || (canContinue(g) ? continueDynasty(g, { hal: 1 }) : null); if (sc) return { text: x, next: sc };
  C.nizam = clamp(C.nizam - 14, 0, 100); R(g).rk = 60; return x + "\n\n" + _t("Ama tahta çıkarılacak bir şehzade bulamadılar. Kalabalık şaşkın dağıldı. Sana bir gün daha kaldı.");
}
function ayakSahne(g) {
  const r = R(g), id = rk(g), nm = rkAd(id), n = yanSay(g), son = r.hal >= 1, s = sadr(g), kayip = (g, x) => { const r = R(g); if (r.hal++ >= 1) return tahtGitti(g, x); r.rk = 62; g.court.nizam = clamp(g.court.nizam - 8, 0, 100); fx.pres(g, -10); fx.gold(g, -40); fx.unrest(g, 0.06, 10); return x + "\n\n" + _t("Hazinenin kapısı kırıldı, iki konak yandı. Sabah olunca kalabalık çekildi ama kapıda bir kâğıt bıraktılar: \"Bir dahaki sefere yalnız gelmeyiz.\""); };
  return { bg: "gece", t: _t("Ayak divanı"), who: ["yeniceri", ...(id ? [id] : [])], tam: 1, acil: 1, oz: 1, x: _t`Gece yarısı meşaleler avluyu doldurdu. Kalabalığın önünde ${nm}, elinde bir liste. "Hünkâr çıksın!" diye bağırıyorlar. Seni ayakta, kapının önünde istiyorlar.` + "\n\n" + (n ? _t`Arkana baktın: ${SIRA.filter(k => r.d[k].y).map(icAd).join(", ")} yanında.` : _t("Arkana baktın: kimse yok.")) + (son ? "\n\n" + _t("Bu ikinci. Listenin sonunda bir fetva için boş yer bırakmışlar.") : ""),
    adv: [["bostanci", son ? _t("Bu kez kapıyı tutamayız, hünkârım. Ya onları bölün ya da…") : _t("Yanımızda daha çok adam olsaydı bu kapı hiç çalınmazdı, hünkârım.")]], ch: [
      { t: _t("Kapıya çık, yüzlerine konuş"), chance: clamp(0.1 + n * 0.2 + T(g, "cesaret") / 350 + T(g, "ikna") / 500, 0.1, 0.92), huy: "cesaret", fx: (g, ok) => { if (ok) { const r = R(g); r.rk = 38; r.hal = 0; fx.pres(g, 10); grow(g, "cesaret", 2); return _t`Merdivenin başında durdun. "Liste kimin?" diye sordun. Kimse cevap vermedi. "Kimin?" Kalabalık ${nm} ile arasında bir adım boşluk bıraktı. O boşluk yetti.`; } return kayip(g, _t("Sözün ilk taşla kesildi. Bostancılar seni içeri çekti.")); } },
      { t: _t`İstediklerini ver: ${PASHAS[s] ? PASHAS[s].short : _t("sadrazam")} gitsin`, fx: g => { const r = R(g); if (PASHAS[s]) dismiss(g, s); r.d.divan.y = 0; r.d.divan.b = -14; r.rk = 55; fx.pres(g, -8); return _t("Mührü tepsiyle dışarı yolladın. Avlu boşaldı. Ertesi gün divanda kimse gözünün içine bakmadı; sırada kim var, onu düşünüyorlardı."); } },
      { t: _t("Kese kese akçe dağıt"), cost: 48, fx: g => { R(g).rk = 58; ensureOcak(g).moral = clamp(ensureOcak(g).moral + 6, 0, 100); return _t("Meşaleler teker teker söndü. Para bitince geri gelecekler, bunu herkes biliyor."); } }] };
}
// Hesaplaşma: dört güç yanındayken karşı tarafın başı kapına gelir
function hesapSahne(g) {
  const id = rk(g), nm = rkAd(id); R(g).hes = 1; if (!id) return null;
  return { bg: "divan", t: _t`${nm} kapında`, who: [id], tam: 1, acil: 1, x: _t`Kapıcı şaşkın: "${nm} geldi, hünkârım. Kılıcını kapıda bırakmış." İçeri girdi, diz çökmedi ama başını eğdi. "Beş kapının dördü sizin," dedi. "Beşincisini çalacak yüzüm kalmadı. Ne yapacaksanız yapın."`, ch: [
      { t: _t("Kılıcını geri ver, yanına al"), fx: g => { fx.sad(g, id, 34); fx.bond(g, id, { guv: 20, sev: 14, say: 12 }); R(g).rk = 12; fx.pres(g, 6); return _t`Kılıcı iki elinle uzattın. ${nm} almadan önce uzun uzun baktı. "Beni utandırdınız, hünkârım," dedi. "Bunu unutmam."`; } },
      { t: _t("Taşraya gönder, bir daha görme"), fx: g => { const P = g.court.p[id]; P.alive = false; P.cause = "sürgün"; if (g.court.sadr === id) g.court.sadr = null; if (g.court.kaptan === id) g.court.kaptan = null; for (const a of g.armies) if (a.gen === id) a.gen = null; R(g).rk = 4; fx.allBond(g, { say: 4 }); return _t`${nm} o gece bir at ve iki heybeyle yola çıktı. Konağının ışıkları bir hafta yanmadı. Sonra başkası taşındı.`; } },
      { t: _t("Cezasını ver"), need: ["cesaret", 30], fx: g => { execute(g, id); R(g).rk = 0; for (const k of ["divan", "ulema"]) R(g).d[k].b = clamp(R(g).d[k].b - 10, -30, 30); return _t("Emir verildi. Kimse itiraz etmedi. Ama o günden sonra huzuruna girenler önce ellerine bakıyor.") ; } }] };
}
function tamSahne(g) {
  return { bg: "divan", film: "", t: _t("Söz artık senin"), who: [sadr(g), "yeniceri", "seyhulislam"], tam: 1, acil: 1, ex: { yeniceri: "mutlu", seyhulislam: "mutlu", [sadr(g)]: "mutlu" }, x: _t("Aynı gün, aynı odada beşi birden: paşalar, ağalar, hocalar, saray ve çarşı. İlk kez hiçbiri ötekinin yüzüne bakmıyor. Hepsi sana bakıyor.") + "\n\n" + _t("Sadrazam mührü iki eliyle uzattı: \"İlk gün size taht sizin, söz değil demiştim. Bugün geri alıyorum, hünkârım.\""), ch: [
    { t: _t("\"Birlikte yürüyeceğiz\""), main: true, fx: g => { fx.pres(g, 14); g.court.nizam = clamp(g.court.nizam + 8, 0, 100); fx.allSad(g, 6); fx.gold(g, 40); return _t("O akşam beş yerden beş ayrı hediye geldi. En küçüğü çarşıdandı: bir buğday tanesi, altın telle sarılmış."); } },
    { t: _t("\"Şimdi asıl işler başlıyor\""), fx: g => { fx.pres(g, 20); g.court.nizam = clamp(g.court.nizam + 4, 0, 100); fx.mor(g, 0.15); return _t("Kimse alkışlamadı. Herkes yazmaya başladı. Kalemlerin sesi, duyduğun en güzel sesti."); } }] };
}
function gitti(g, k) {
  const d = R(g).d[k], boz = d.boz; d.y = 0; d.b = boz ? -16 : -8; d.boz = 0; d.kir = 0; delete d.sart; d.bek = monthIdx(g) + 3; R(g).rk = clamp(R(g).rk + 8, 0, 100); fx.pres(g, -4); const G = GUC[k], w = kisi(g, k);
  logEv(g, _t`${G.ad()} yanından ayrıldı`, _t`${G.ad()} padişahtan yüz çevirdi.`, "saray", ["osm"]);
  return { bg: "divan", t: _t`${G.ad()} yanından ayrıldı`, who: [w], tam: 1, acil: 1, x: boz ? _t`Bir yıllık söz kâğıdı ortadan yırtılmış, iki parçası da masanda duruyor. "Şart buydu, hünkârım," diyor karşındaki. "${G.sart.t()}. Biz tuttuk."` : _t`Kapıda beklemiyorlar artık. Yalnız biri geldi, o da eğilip çıkmak için: "Uzun zamandır bizi görmüyorsunuz, hünkârım. Biz de görmemeyi öğrendik."`, ch: [
    { t: _t("Kusuru üstüne al"), fx: g => { R(g).d[k].b = clamp(R(g).d[k].b + 7, -30, 30); fx.pres(g, -2); return _t("\"Haklısınız,\" dedin. Padişahların pek kullanmadığı bir söz. Kapıdan çıkarken adımları biraz yavaşladı."); } },
    { t: _t("Dönmelerini bekle"), fx: () => _t("Kapı kapandı. Gelirken kaç ayda geldiklerini hesapladın. Uzun sürmüştü.") }] };
}
// ============================================================ her ay
export function tarafMonth(g, Rs) {
  const C = g.court; if (!C || !C.sehzade || g.player !== "osm" || C.collapsed) return; const r = R(g); if (r.bit) return;
  const now = monthIdx(g), n = yanSay(g), yolla = s => { if (s) { r.son = now; Rs.events.push({ court: s }); } };
  if (!r.ac) { r.ac = 1; if (!(C.dyn || []).length) return yolla(bahsisSahne(g)); r.bah = 1; return; }
  for (const k of SIRA) { const d = r.d[k]; if (Math.abs(d.b) > 0.2) d.b *= 0.94; else d.b = 0;
    if (!d.y) continue; if (d.sart > now) { if (k === "ocak" && ensureOcak(g).pol !== "tam") d.boz = 1; if (k === "halk" && Object.keys(r.v0).some(t => C.tax[t] > r.v0[t] + 0.5)) d.boz = 1; if (k === "saray") { const H = ensureHarem(g); if (H.valide && H.valide.alive && now - Math.max(d.at || now, H.done.z_valide ?? 0) > 6) d.boz = 1; } } }
  // azalan destek: üst üste iki ay zayıfsa gider; bozulan söz hemen gider
  const git = SIRA.find(k => r.d[k].y && r.d[k].boz) || SIRA.find(k => { const d = r.d[k]; if (!d.y) return false; if (guc(g, k) < 40) d.kir = (d.kir || 0) + 1; else d.kir = 0; return d.kir >= 2; }); if (git && !Rs.events.length) return yolla(gitti(g, git));
  if (n >= 5 && !r.tam && !Rs.events.length) { r.tam = 1; return yolla(tamSahne(g)); }
  r.rk = clamp(r.rk + ((2.7 - 0.8 * n) + (g.c.osm.gold < 0 ? 1.4 : 0) + (g.c.osm.unrest > 0.2 ? 0.8 : 0) + (C.nizam < 35 ? 0.7 : 0)) * (r.zd || 1), 0, 100);
  if (Rs.events.length || now - r.son < 3 || C.plotNow) return;
  if (r.rk >= 78 && n < 3) return yolla(ayakSahne(g));
  if (n >= 4 && !r.hes && r.rk < 40) return yolla(hesapSahne(g));
  if (n < 5 && r.rk >= 54 && now - (r.fat ?? -99) >= 7 && roll(0.4)) { r.fat = now; return yolla(fermanSahne(g)); }
  if (n < 5 && r.rk >= 26 && now - (r.cat ?? -99) >= 5 && roll(0.34)) { r.cat = now; return yolla(celmeSahne(g)); }
}
// karşı tarafı dinlet: üç ayda bir, gözlemle
export const dinleBedel = g => scaledCost(g, 7);
export const dinleLock = g => { const w = R(g).din, now = monthIdx(g); return w != null && now - w < 3 ? _t`Adamların henüz dönmedi. ${3 - (now - w)} ay sonra.` : g.c.osm.gold < dinleBedel(g) ? _t("Hazine yetmiyor.") : null; };
export function dinle(g) {
  const L = dinleLock(g); if (L) return { err: L }; const r = R(g), nm = rkAd(rk(g)), ok = roll(clamp(0.3 + T(g, "gozlem") / 130, 0.2, 0.9)); g.c.osm.gold -= dinleBedel(g); r.din = monthIdx(g); grow(g, "gozlem", 0.6); r.rk = clamp(r.rk - (ok ? 11 : 3), 0, 100);
  return { ok, text: ok ? _t`${nm} kiminle, nerede, ne zaman buluşuyor, hepsi yazılı geldi. İki sofrası kurulmadan dağıldı.` : _t`Adamların tanındı. ${nm} artık daha dikkatli, ama biraz da korktu.` };
}
export const rakipAd = g => rkAd(rk(g));
export const rakipKim = g => rk(g);
export const rakipSoz = v => v >= 72 ? _t("Kapına dayanmak üzereler.") : v >= 50 ? _t("Fermanlarını tutmuyorlar.") : v >= 26 ? _t("Adam topluyorlar.") : _t("Şimdilik sessizler.");
export const agirlik = n => [_t("Sözün odanın kapısında kalıyor."), _t("Bir kapı açıldı. Sözün koridora çıktı."), _t("İki kapı açık. Artık seni dinliyorlar."), _t("Sözün avluyu geçiyor."), _t("Emrin sınıra kadar gidiyor."), _t("Söz de taht da senin.")][n];
window.__trf = { R, GUC, SIRA, kilit, sozSahne, tarafMonth, bahsisSahne, ilkKapi, celmeSahne, fermanSahne, ayakSahne, hesapSahne, tamSahne, gitti, guc, isler, sozLock, yanSay, dinle, bahOde };
