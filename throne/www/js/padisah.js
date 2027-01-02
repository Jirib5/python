// Padişahlık derinliği: ordunun sınıfları, Hassa Mimarları'nın büyük yapıları, tersane siparişleri ve gemi türleri.
// Veri g.court.pad içinde durur; ordu ve donanmanın terkibi a.mix / f.mix (oranlar, toplamı 1).
import { _t } from "./i18n.js";
import { sifat } from "./ek.js";
import { PROV, MONTHS_TR } from "./world.js";
import { COUNTRIES } from "./world.js";
import { GEO, addArmy, addFleet, logEv, hooksR, tech, monthIdx, orderMove, atWar, pasha, landPath } from "./realm.js";
import { scaledCost, assignGen, PASHAS, grow, alivePashas, courtFx } from "./court.js";
import { clamp } from "./util.js";
import { ordMul, kusMul } from "./ordugah.js";
import { acilisScene } from "./acilis.js";

// ------------------------------------------------------------ birlikler
// w: meydan gücü katsayısı, cost: 1.000 kişi için bin altın (ölçeksiz, eski toplama bedeliyle aynı birim)
export const UNITS = [
  { id: "yen", n: () => _t("Yeniçeri"), cost: 12, w: 1.4, need: "kapi", info: () => _t("Kapıkulu piyadesi, tüfekli ve talimli. Meydanın belkemiği. Yalnız İstanbul'da ya da kışlası olan şehirde yazılır; çok yazılırsa ocağa yabancı karışır, disiplin düşer.") },
  { id: "sip", n: () => _t("Tımarlı sipahi"), cost: 4, w: 1.1, winter: 0.6, info: () => _t("Dirliği karşılığı sefere gelen atlı. Ucuzdur; ama kışın tımarına döner. Kasım'dan Mart'a yazılmaz, kışın gücü azalır.") },
  { id: "top", n: () => _t("Topçu ve cebeci"), cost: 10, w: 1.05, need: "tophane", info: () => _t("Top döker, top çeker. Meydanda az, kuşatmada çok iş görür. Tophanesi olan şehirde ya da İstanbul'da yazılır.") },
  { id: "aza", n: () => _t("Azap ve levend"), cost: 3, w: 0.72, info: () => _t("Ücretli hafif piyade ve gönüllü. Ucuz ve çok; ama ilk saldırıda dağılabilir.") },
];
export const UNIT = Object.fromEntries(UNITS.map(u => [u.id, u]));
export const DEF_MIX = { yen: 0.24, sip: 0.42, top: 0.05, aza: 0.29 };
const winterNow = g => g.m >= 10 || g.m <= 2;   // Kasım–Mart: tımarlılar kışlakta
export function blend(m1, n1, m2, n2) {
  const a = m1 || DEF_MIX, b = m2 || DEF_MIX, t = Math.max(1, n1 + n2), o = {};
  for (const k of Object.keys(DEF_MIX)) o[k] = ((a[k] || 0) * n1 + (b[k] || 0) * n2) / t;
  return o;
}
export function armyMul(g, a) {
  const ust = g.court && a.o === g.player && g.court.tat ? 1 + 0.01 * (g.court.tat.ust || 0) : 1;   // tatbikat ustalığı
  if (!a.mix || !g.court || a.o !== g.player) return ust * ordMul(g, a);
  let m = 0; const sh = g.court.g88 && g.court.g88.sehir, ahir = sh ? sh.b.reduce((t, b) => b.t === "ahir" ? Math.max(t, b.sv) : t, 0) : 0;   // has ahır: atlı gücü seviye başına yüzde bir
  for (const u of UNITS) m += (a.mix[u.id] || 0) * (u.id === "sip" ? (winterNow(g) ? u.w * u.winter : u.w) * (1 + ahir * 0.01) : u.w);
  // yeniçerinin hâli ocağın disiplinine bağlı
  const d = g.court.disiplin == null ? 55 : g.court.disiplin;
  m += (a.mix.yen || 0) * (d - 55) / 140;
  return (clamp(m, 0.6, 1.5)) * ust * ordMul(g, a);
}
export function siegeMul(g, list) {
  const mine = list.filter(a => a.o === g.player && a.mix), sh = g.court && g.court.g88 && g.court.g88.sehir; if (sh && list.length && list[0].o !== g.player && list[0].p === "istanbul" && (!sh.kapi || sh.hasar)) return (sh.kapi ? 1 : 0.8) * (1 + (sh.hasar || 0) * 0.003);   // payitahtın kapısı kapalı: surlar daha çok dayanır; hasarlı sur çabuk düşer
  if (!mine.length || !g.court) return kusMul(g, list);
  const n = mine.reduce((t, a) => t + a.n, 0), tp = mine.reduce((t, a) => t + a.n * (a.mix.top || 0), 0) / Math.max(1, n);
  return kusMul(g, list) * clamp(1 + (tp - 0.05) * 4 + (pDone(g, "tophane") ? 0.1 : 0), 0.85, 1.8) * (spyMap(g, mine[0].p) ? 1.15 : 1);
}
const atCapital = p => p === "istanbul";
export function canRecruit(g, p, id) {
  const C = g.court, b = (C && C.bld[p]) || {};
  if (id === "yen" && !atCapital(p) && !b.kisla) return _t("Yeniçeri yalnız İstanbul'da ya da kışlası olan şehirde yazılır.");
  if (id === "top" && !atCapital(p) && !b.tophane) return _t("Topçu için bu şehirde tophane gerekir.");
  if (id === "sip" && winterNow(g)) return _t("Tımarlılar kışlakta. Sipahi baharda, Hıdrellez'den önce yazılır.");
  return null;
}
export const unitCost = (g, id, n) => Math.round(UNIT[id].cost * n / 1000 * (id === "top" && pDone(g, "tophane") ? 0.7 : 1) * 10) / 10;
export function recruitType(g, p, id, n) {
  const pl = g.player, k = g.c[pl], C = g.court;
  if (g.owner[p] !== pl) return _t("Burası senin toprağın değil.");
  if (g.siege[p]) return _t("Kuşatma altındaki şehirde asker toplanamaz.");
  const lock = canRecruit(g, p, id); if (lock) return lock;
  const cost = unitCost(g, id, n);
  if (k.gold < cost) return _t("Hazine yetmiyor (") + Math.ceil(cost) + _t(" bin altın gerek).");
  const mpNeed = id === "yen" ? n * 0.5 : n;   // devşirme: kaynağın yarısı kadar yer tutar
  if (k.mp < mpNeed) return _t("Yeterli asker kaynağı yok.");
  k.gold -= cost; k.mp -= mpNeed;
  const mix = { yen: 0, sip: 0, top: 0, aza: 0, [id]: 1 }, mor = id === "yen" ? 0.75 : id === "aza" ? 0.5 : 0.62;
  const here = g.armies.find(a => a.o === pl && a.p === p && !a.path.length && !a.ship);
  if (here) { here.mix = blend(here.mix, here.n, mix, n); here.mor = (here.mor * here.n + mor * n) / (here.n + n); if (here.kg) here.kg *= here.n / (here.n + n); here.n += n; }
  else addArmy(g, pl, p, n, { mor, mix });
  if (id === "yen" && C) C.disiplin = clamp(C.disiplin - n / 1000 * (pDone(g, "yeniodalar") ? 0.3 : 0.6), 0, 100);
  if (id === "yen" && C && C.ocak) C.ocak.mevcud += n;   // ocağın defterine yazılır, ulufesi artar
  return null;
}

// ------------------------------------------------------------ gemiler ve tersane
export const SHIPS = [
  { id: "kad", n: () => _t("Kadırga"), cost: 2.5, mo: 2, batch: 10, w: 1, info: () => _t("Kürekli savaş gemisi; donanmanın çoğu budur.") },
  { id: "bas", n: () => _t("Baştarda"), cost: 7, mo: 3, batch: 1, w: 2.4, info: () => _t("Kaptan Paşa'nın büyük kadırgası. Fenerli, kalabalık, ağır toplu.") },
  { id: "mav", n: () => _t("Mavna"), cost: 5, mo: 3, batch: 3, w: 2, tech: 2, info: () => _t("Ağır kadırga: yandan da top atar. Gemi inşasının ikinci seviyesi gerekir.") },
  { id: "kal", n: () => _t("Kalyon"), cost: 8, mo: 5, batch: 2, w: 3, tech: 3, info: () => _t("Yelkenli, yüksek bordalı. Açık denizde üstün. Gemi inşasının son seviyesi gerekir.") },
];
export const SHIP = Object.fromEntries(SHIPS.map(s => [s.id, s]));
export const DEF_FMIX = { kad: 1, bas: 0, mav: 0, kal: 0 };
export function fblend(m1, n1, m2, n2) {
  const a = m1 || DEF_FMIX, b = m2 || DEF_FMIX, t = Math.max(1, n1 + n2), o = {};
  for (const k of Object.keys(DEF_FMIX)) o[k] = ((a[k] || 0) * n1 + (b[k] || 0) * n2) / t;
  return o;
}
export function fleetMul(g, f) {
  if (!f.mix || f.o !== g.player) return 1;
  let m = 0; for (const s of SHIPS) m += (f.mix[s.id] || 0) * s.w;
  return clamp(m, 1, 2.6);
}
export const isYard = (g, p) => g.owner[p] === g.player && GEO.isPort[p] && (atCapital(p) || !!((g.court.bld[p] || {}).tersane));
export const slipways = (g, p) => atCapital(p) ? 4 + (pDone(g, "kasimpasa") ? 4 : 0) : 2;
export const shipOrderCost = (g, p, id) => { const S = SHIP[id]; return Math.round(S.cost * S.batch * ((g.court.bld[p] || {}).tersane || atCapital(p) ? 0.8 : 1) * (pDone(g, "kasimpasa") ? 0.85 : 1)); };
export const shipMonths = (g, id) => Math.max(1, SHIP[id].mo - (pDone(g, "kasimpasa") ? 1 : 0));
export function shipLock(g, id) { const S = SHIP[id]; if (S.tech && tech(g, g.player, "tersane") < S.tech) return _t("Gemi inşası seviyesi yetmiyor."); return null; }
export function orderShips(g, p, id) {
  const P = ensurePad(g), S = SHIP[id];
  if (!isYard(g, p)) return _t("Burada tersane yok.");
  const lock = shipLock(g, id); if (lock) return lock;
  if (P.yard.filter(o => o.p === p).length >= slipways(g, p)) return _t("Bütün kızaklar dolu.");
  const cost = shipOrderCost(g, p, id), k = g.c[g.player];
  if (k.gold < cost) return _t("Hazine yetmiyor (") + cost + _t(" bin altın gerek).");
  k.gold -= cost;
  P.yard.push({ p, id, n: S.batch, left: shipMonths(g, id), tot: shipMonths(g, id) });
  return null;
}

// Çekiç (2.1): padişah kızağa inip çekiç vurursa o gemi bir ay erken biter; dört ayda bir
export function cekicVar(g) { const P = ensurePad(g), now = g.y * 12 + g.m; if (now - (P.cekic ?? -99) < 4) return null; return P.yard.filter(o => o.left >= 2 && isYard(g, o.p)).sort((a, b) => b.left - a.left)[0] || null; }
export function cekicVur(g, o) { if (!o || cekicVar(g) !== o) return false; ensurePad(g).cekic = g.y * 12 + g.m; o.left--; return true; }

// ------------------------------------------------------------ Hassa Mimarları: büyük yapılar
// cost: ölçekli (gelir katı), mo: ay, from: en erken yıl
export const PROJ = [
  { id: "selimiye", n: () => _t("Selimiye Camii (Edirne)"), cost: 70, mo: 9, info: () => _t("Mimar Sinan'ın 'ustalık eserim' dediği cami. Kubbesi Ayasofya'nınkini geçecek. Şan, huzur ve devlet düzeni getirir."), done: () => _t("Edirne'de Selimiye'nin kubbesi kapandı. Dört minaresi ovanın her yanından görünüyor.") },
  { id: "kirkcesme", n: () => _t("Kırkçeşme su yolları"), cost: 16, mo: 4, info: () => _t("Belgrad ormanından şehre su getiren kemerlerin onarımı. Yazın susuzluk biter, halk rahatlar."), done: () => _t("Kırkçeşme sularına yeniden bol su aktı; çeşmelerin başında dualar okundu.") },
  { id: "darussifa", n: () => _t("Şifahane"), cost: 18, mo: 5, info: () => _t("Hekimbaşının idaresinde hastane. Salgında ölümleri ve halkın huzursuzluğunu azaltır."), done: () => _t("Şifahane kapılarını açtı. İlk hastalara şerbet ve ilaç dağıtıldı.") },
  { id: "tophane", n: () => _t("Tophane'nin genişletilmesi"), cost: 30, mo: 6, info: () => _t("Yeni ocaklar ve kalıplar. Topçu %30 ucuzlar, kuşatmalar hızlanır, topçuluk geliştirilebilir."), done: () => _t("Tophane'nin yeni ocaklarında ilk balyemez döküldü.") },
  { id: "kasimpasa", n: () => _t("Kasımpaşa tersane gözleri"), cost: 34, mo: 6, info: () => _t("Haliç kıyısına yeni kızaklar. İstanbul'da 4 kızak daha açılır; gemiler bir ay erken ve daha ucuza yapılır."), done: () => _t("Kasımpaşa'da yeni gözler tamam. Haliç baştan başa kızak oldu.") },
  { id: "yeniodalar", n: () => _t("Yeni Odalar kışlası"), cost: 22, mo: 5, info: () => _t("Yeniçeriler için yeni koğuşlar. Disiplin artar, asker kaynağı büyür, yeni yazılan yeniçeri ocağı daha az bozar."), done: () => _t("Yeni Odalar'a ilk ortalar yerleşti. Kazanlar yeni ocaklarda kaynıyor.") },
  { id: "harem", n: () => _t("Harem'in genişletilmesi"), cost: 20, mo: 5, info: () => _t("Sinan'ın elinden yeni daireler, hamam ve Hünkâr Sofası. Saltanatın şanı artar; ama sarayın masrafı da büyür."), done: () => _t("Harem'in yeni daireleri tamam; Hünkâr Sofası'nın kubbesi altında ilk meclis kuruldu.") },
  { id: "yenicami", n: () => _t("Yeni Cami (Eminönü)"), cost: 40, mo: 8, once: "kirkcesme", info: () => _t("Eminönü'nde, Haliç'in ağzında Valide Sultan'ın camii. Mimarbaşının planı; çarşı ve hünkâr kasrıyla. Şan getirir, Valide'nin nüfuzunu artırır."), done: () => _t("Eminönü'nde Yeni Cami'nin kubbesi kapandı. Haliç'ten bakan herkes onu görüyor.") },
  { id: "selatin", n: () => _t("At Meydanı Padişah Camii"), cost: 85, mo: 10, once: "selimiye", info: () => _t("At Meydanı'nda, Ayasofya'nın karşısında altı minareli büyük bir cami. İçi İznik çinileriyle mavi. Büyük şan, huzur ve ulemanın gönlü; ama hazineye ağır gelir."), done: () => _t("At Meydanı'nda altı minare göğe yükseldi. İçeri giren yolcular mavi çinilerin arasında sustu.") },
];
export const PROJ_BY = Object.fromEntries(PROJ.map(x => [x.id, x]));
// Son söz için padişahlık yılları: eserler, seferler, deniz, ambar ve hanedan
export function padEpilogue(g) {
  const C = g.court, P = C && C.pad, out = []; if (!P) return out;
  const done = Object.keys(P.done || {}).filter(id => PROJ_BY[id]);
  if (done.includes("selimiye")) out.push(_t("Edirne'de Selimiye'nin kubbesi gökyüzüne açıldı. Sinan ona \"ustalık eserim\" dedi; yüzyıllar sonra da yolcular Edirne'ye varmadan minarelerini görecek."));
  if (done.includes("selatin")) out.push(_t("At Meydanı'nda altı minareli padişah camisin yükseldi; Ayasofya'nın karşısında, mavi çinileriyle."));
  const rest = done.filter(id => id !== "selimiye" && id !== "selatin");
  if (rest.length) out.push(_t("Hassa Mimarları senin fermanınla şunları yaptı: ") + rest.map(id => PROJ_BY[id].n()).join(", ") + ".");
  const w = P.seferW || 0, l = P.seferL || 0;
  if (w || l) out.push(w > l ? _t`Padişahın ordusu ${w} seferden zaferle döndü` + (P.seferP && P.seferP.length ? _t(": ") + P.seferP.map(p => PROV[p] ? PROV[p].name : p).join(", ") : "") + (l ? _t`; ${l} sefer bozgunla bitti.` : ".")
    : _t`Seferlerin talihsizdi: ${l} bozgun, ${w} zafer. Tuğların dönüşünde davul çalınmadı.`);
  if ((P.navWins || 0) >= 3) out.push(_t`Padişahın donanması ${P.navWins} deniz savaşı kazandı; Akdeniz yine "Türk gölü" diye anıldı.`);
  const kz = Object.values((C.uz && C.uz.kanal) || {}).filter(k => k.done === 1).length;
  if (kz) out.push(kz >= 4 ? _t("Senden öncekilerin yalnızca düşlediği dört büyük işi bitirdin. Haritayı değiştiren padişah diye anıldın.") : _t`Büyük kazılardan ${kz} tanesini bitirdin; haritacılar yeni çizgiler çekti.`);
  const M = C.mev; if (M && (M.kitN || 0) >= 2) out.push(_t`${M.kitN} yıl kıtlık yaşandı; ` + ((M.ambar || 0) > 20 ? _t("ama ambarlar hiç boşalmadı, açlıktan ölen olmadı.") : _t("köylerde açlık uzun yıllar unutulmadı.")));
  if (M && M.vebaN) out.push(P.done.darussifa != null ? _t("Veba geldiğinde Şifahane'nin kapıları açıktı; salgın şehri yıkmadan geçti.") : _t("Veba yıllarında İstanbul'un mezarlıkları genişledi."));
  const H = C.harem; if (H && H.kids) { const s = H.kids.filter(k => k.alive && k.g === "e").length, d = H.kids.filter(k => k.alive && k.g !== "e").length;
    if (s + d) out.push(_t`Ardında kalan hanedan: ${s} şehzade, ${d} sultan.`); }
  return out;
}
export const pDone = (g, id) => !!(g.court && g.court.pad && g.court.pad.done[id]);
const SINAN_DIES = 1588 * 12 + 3;   // Nisan 1588
export const sinanAlive = g => monthIdx(g) < SINAN_DIES;
// Sinan'dan sonra Hassa Mimarları'nın başı: çırakları sırayla geçer; her birinin elinde yapılar başka hızda yürür
export const ARCH = [
  { from: 0, n: () => _t("Koca Sinan Ağa"), mul: 1, d: () => _t("Yaşı seksenin üstünde; ama eli hâlâ cetvelde.") },
  { from: SINAN_DIES, n: () => _t("Davud Ağa"), mul: 1.15, d: () => _t("Sinan'ın çırağı, su yollarının ustası. Yapılar Sinan'ınkinden biraz uzun sürüyor.") },
  { from: 1599 * 12 + 1, n: () => _t("Dalgıç Ahmed Ağa"), mul: 1.25, d: () => _t("Eskiden dalgıçmış, sonra Sinan'ın yanında taş işçisi. Dikkatli ama yavaş.") },
  { from: 1606 * 12 + 6, n: () => _t("Sedefkâr Mehmed Ağa"), mul: 1.1, d: () => _t("Sedef kakmacısıyken mimar oldu; Sinan'ın son çırağı. Büyük bir padişah camisi için sabırsızlanıyor.") },
  { from: 1617 * 12 + 8, n: () => _t("Kasım Ağa"), mul: 1.15, d: () => _t("Çiniyi taş kadar iyi bilir. Çizimden önce uzun uzun ışığa bakar.") },
  { from: 1652 * 12 + 4, n: () => _t("Mustafa Ağa"), mul: 1.1, d: () => _t("Eski yapıları onararak yetişti; bir duvarın neresinden çatlayacağını önceden bilir.") },
  { from: 1688 * 12 + 2, n: () => _t("Hüseyin Ağa"), mul: 1.2, d: () => _t("Az konuşur, çok ölçer. Kalfaları onun ipini saat gibi bekler.") },
  { from: 1720 * 12 + 5, n: () => _t("Kayserili Mehmed Ağa"), mul: 1.1, d: () => _t("Çeşme ustası; en küçük taşa bile çiçek işletir.") },
  { from: 1755 * 12 + 1, n: () => _t("Tahir Ağa"), mul: 1.1, d: () => _t("Eğri çizgiyi sever. Yıkılan kubbeyi yeniden kurmakta üstüne yok.") },
];
export const archOf = g => { let a = ARCH[0]; for (const x of ARCH) if (monthIdx(g) >= x.from) a = x; return a; };
export const MAX_WORKS = 2;
export const projCost = (g, id) => scaledCost(g, PROJ_BY[id].cost);
export const projCity = id => id === "selimiye" ? "edirne" : "istanbul";
export function projLock(g, id) {
  const P = ensurePad(g), X = PROJ_BY[id];
  if (P.done[id]) return _t("Tamamlandı.");
  if (P.work.some(w => w.id === id)) return _t("Yapılıyor.");
  if (X.once && P.done[X.once] == null) return _t`Önce şu bitmeli: ${PROJ_BY[X.once].n()}`;
  if (P.work.length >= MAX_WORKS) return _t("Mimarbaşının elinde iki yapı var.");
  if (g.owner.istanbul !== g.player) return _t("Başkent elinde değil.");
  if (g.owner[projCity(id)] !== g.player) return PROV[projCity(id)].name + _t(" düşman elinde.");
  return null;
}
export function startProj(g, id) {
  const lock = projLock(g, id); if (lock) return lock;
  const P = ensurePad(g), X = PROJ_BY[id], cost = projCost(g, id), first = Math.round(cost * 0.3), k = g.c[g.player];
  if (k.gold < first) return _t("Temel atmak için hazine yetmiyor (") + first + _t(" bin altın).");
  k.gold -= first;
  const mo = Math.round(X.mo * archOf(g).mul);
  P.work.push({ id, prog: 0, mo, rest: cost - first, stall: 0 });
  logEv(g, X.n() + _t(": temel atıldı"), _t`Mimarbaşı ${archOf(g).n()}, ${X.n()} için ilk taşı koydu.`, "olay", [g.player]);
  return null;
}
function applyDone(g, id) {
  const C = g.court, k = g.c[g.player], bi = (C.bld.istanbul = C.bld.istanbul || {});
  if (id === "selimiye") { k.pres += 20; C.nizam = clamp(C.nizam + 6, 0, 100); k.unrest = Math.max(0, k.unrest - 0.04); }
  if (id === "kirkcesme") { C.nizam = clamp(C.nizam + 2, 0, 100); k.unrest = Math.max(0, k.unrest - 0.03); }
  if (id === "darussifa") { C.nizam = clamp(C.nizam + 2, 0, 100); k.pres += 3; }
  if (id === "tophane") bi.tophane = 1;
  if (id === "kasimpasa") bi.tersane = 1;
  if (id === "yeniodalar") { C.disiplin = clamp(C.disiplin + 8, 0, 100); bi.kisla = 1; }
  if (id === "harem") { k.pres += 6; C.nizam = clamp(C.nizam + 1, 0, 100); }
  if (id === "yenicami") { k.pres += 8; k.unrest = Math.max(0, k.unrest - 0.02); const H = C.harem; if (H && H.valide && H.valide.alive) H.valide.nufuz = clamp(H.valide.nufuz + 5, 0, 100); }
  if (id === "selatin") { k.pres += 18; C.nizam = clamp(C.nizam + 4, 0, 100); k.unrest = Math.max(0, k.unrest - 0.03); if (C.adl) C.adl.k.ulema = clamp(C.adl.k.ulema + 6, 0, 100); }
}

// ------------------------------------------------------------ kurulum ve ay sonu
export function ensurePad(g) {
  const C = g.court; if (!C) return null;
  if (!C.pad) C.pad = { work: [], done: {}, yard: [], sinanNote: 0 };
  for (const a of g.armies) if (a.o === g.player && !a.mix) a.mix = { ...DEF_MIX };
  for (const f of g.fleets) if (f.o === g.player && !f.mix) f.mix = { ...DEF_FMIX };
  return C.pad;
}
export function padisahMonth(g, R) {
  const P = ensurePad(g); if (!P) return;
  const k = g.c[g.player], C = g.court;
  // yapılar: her ay taksit ödenir; para yoksa iş durur
  for (const w of P.work.slice()) {
    const X = PROJ_BY[w.id], left = Math.max(1, w.mo - Math.round(w.prog * w.mo)), pay = Math.round(w.rest / left);
    if (g.owner[projCity(w.id)] !== g.player) { w.stall = (w.stall || 0) + 1; w.why = "foe"; if (w.stall === 1) logEv(g, X.n() + _t(": iş durdu"), PROV[projCity(w.id)].name + _t(" düşman elinde; ustalar iskeleyi bırakıp kaçtı."), "olay", [g.player]); continue; }
    w.why = "gold";
    if (k.gold < pay) { w.stall = (w.stall || 0) + 1; if (w.stall === 1) logEv(g, X.n() + _t(": iş durdu"), _t("Hazine ustaların gündeliğini ödeyemedi; iskelede kimse yok."), "olay", [g.player]); continue; }
    k.gold -= pay; w.rest -= pay; w.stall = 0;
    w.prog = Math.min(1, w.prog + 1 / w.mo);
    if (w.prog >= 0.999) {
      P.work = P.work.filter(x => x !== w); P.done[w.id] = monthIdx(g);
      applyDone(g, w.id);
      logEv(g, X.n() + _t(" tamamlandı"), X.done(), "olay", [g.player]);
      if (R && R.events && C.sehzade) R.events.push({ court: acilisScene(w.id, X.n(), X.done()) });
      else if (R && R.events) R.events.push({ t: X.n(), x: X.done() + _t("\n\nBu yapı artık sarayın görünümünde de duruyor."), quiet: false });
    }
  }
  if (!sinanAlive(g) && !P.sinanNote) { P.sinanNote = 1; logEv(g, _t("Mimar Sinan vefat etti"), _t("Koca Mimar Sinan doksanını aşkın yaşında göçtü. Hassa Mimarları'nın başına Davud Ağa geçti; yapılar artık daha uzun sürecek."), "olay", [g.player]); }
  { const ai = ARCH.indexOf(archOf(g)); if (ai >= 2 && (P.archN || 1) < ai) { P.archN = ai; const A = ARCH[ai]; logEv(g, _t("Yeni mimarbaşı"), _t`Hassa Mimarları'nın başına ${A.n()} geçti.` + " " + A.d(), "olay", [g.player]); } }
  seferMonth(g, R);
  cruiseMonth(g, R);
  // tersane: siparişler ilerler, biten gemiler limandaki donanmaya katılır
  for (const o of P.yard.slice()) {
    if (g.owner[o.p] !== g.player) { P.yard = P.yard.filter(x => x !== o); continue; }
    o.left--;
    if (o.left > 0) continue;
    P.yard = P.yard.filter(x => x !== o);
    const mix = { kad: 0, bas: 0, mav: 0, kal: 0, [o.id]: 1 };
    const here = g.fleets.find(f => f.o === g.player && f.p === o.p && !f.path);
    if (here) { here.mix = fblend(here.mix, here.n, mix, o.n); here.n += o.n; } else addFleet(g, g.player, o.p, o.n, { mor: 0.7, mix });
    logEv(g, PROV[o.p].name + _t(" tersanesi"), _t`${o.n} ${SHIP[o.id].n().toLowerCase()} kızaktan denize indi.`, "olay", [g.player]);
  }
  // tamamlanan yapıların sürekli etkileri
  if (P.done.darussifa) k.unrest = Math.max(0, k.unrest - 0.004);
  if (P.done.kirkcesme && !(g.court.yk && g.court.yk.suBoz) && g.m >= 5 && g.m <= 7) k.unrest = Math.max(0, k.unrest - 0.004);
  if (P.done.harem) k.gold -= 1;   // genişleyen sarayın masrafı
}
// ------------------------------------------------------------ Büyük Sefer: ordular tek hedefe yürür
export const seferCost = g => scaledCost(g, 6);
// casus ağı (istihbarat) 2. seviyedeyse sefer hedefinin kale planları elimizde: kuşatma hızlanır
export function spyMap(g, p) { const C = g.court, S = C && C.pad && C.pad.sefer, foe = g.owner[p]; return !!(S && S.p === p && C.ist && (C.ist.net[foe] || 0) >= 2); }
export const spyNet = (g, foe) => !!(g.court && g.court.ist && (g.court.ist.net[foe] || 0) >= 2);
export function seferTargets(g) {
  const pl = g.player, me = g.c[pl], out = [];
  const from = g.owner.istanbul === pl ? "istanbul" : Object.keys(g.owner).find(p => g.owner[p] === pl);
  for (const p in g.owner) { const o = g.owner[p]; if (o === pl || !atWar(g, pl, o)) continue; const path = landPath(g, from, p, pl); if (path) out.push({ p, foe: o, d: path.length }); }
  void me; return out.sort((a, b) => a.d - b.d).slice(0, 24);
}
export function seferArmies(g) { return g.armies.filter(a => a.o === g.player && !a.ship && g.owner[a.p] === g.player && a.n >= 3000); }
export function startSefer(g, p, ids, sultan) {
  const P = ensurePad(g), pl = g.player;
  if (P.sefer) return _t("Bir sefer zaten sürüyor.");
  const foe = g.owner[p]; if (!foe || foe === pl || !atWar(g, pl, foe)) return _t("Bu şehrin sahibiyle savaşta değilsin.");
  const cost = seferCost(g); if (g.c[pl].gold < cost) return _t("Sefer bahşişi için hazine yetmiyor (") + cost + _t(" bin altın).");
  const go = [];
  for (const id of ids) { const a = g.armies.find(x => x.id === id && x.o === pl); if (a && !orderMove(g, id, p)) { go.push(a); a.mor = Math.min(1, a.mor + 0.08); } }
  if (!go.length) return _t("Seçilen ordulardan hiçbiri oraya yol bulamadı.");
  g.c[pl].gold -= cost;
  if (g.court) g.court.disiplin = clamp(g.court.disiplin + 3, 0, 100);
  if (sultan) { const big = go.slice().sort((a, b) => b.n - a.n)[0]; assignGen(g, big.id, "sultan"); }
  P.sefer = { p, foe, start: monthIdx(g), ids: go.map(a => a.id), sultan: !!sultan, yol: Math.max(1, ...go.map(a => (a.path || []).length)) };
  logEv(g, _t("Büyük Sefer"), _t("Tuğlar Üsküdar'a dikildi. Padişahın ordusu ") + PROV[p].name + _t(" üzerine yürüyor."), "savas", [pl, foe]);
  return null;
}
// Seferde el uzatma (2.3): üç ayda bir zahire kafilesi, üç ayda bir ateş başı
export const seferOrdu = g => { const S = ensurePad(g).sefer; return S ? S.ids.map(id => g.armies.find(a => a.id === id)).filter(Boolean) : []; };
export const kafileVar = g => { const S = ensurePad(g).sefer; return !!S && (S.ikm ?? 100) < 90 && monthIdx(g) - (S.kafAt ?? -99) >= 3; };
export const atesVar = g => { const S = ensurePad(g).sefer; return !!S && monthIdx(g) - (S.atesAt ?? -99) >= 3 && seferOrdu(g).some(a => a.mor < 0.98); };
export function seferEl(g, k) {
  const S = ensurePad(g).sefer; if (!S) return _t("Ordu seferde değil.");
  if (k === "kafile") { if (!kafileVar(g)) return (S.ikm ?? 100) >= 90 ? _t("Çuvallar zaten dolu.") : _t("Kafile daha yeni gitti."); const b = scaledCost(g, 2); if (g.c[g.player].gold < b) return _t("Hazine yetmiyor."); g.c[g.player].gold -= b; S.ikm = clamp((S.ikm ?? 100) + 25, 0, 100); S.kafAt = monthIdx(g); return null; }
  if (!atesVar(g)) return _t("Asker zaten coşkulu."); for (const a of seferOrdu(g)) a.mor = Math.min(1, a.mor + 0.07); S.atesAt = monthIdx(g); return null;
}
function seferMonth(g, R) {
  const P = g.court.pad, S = P.sefer; if (!S) return;
  const pl = g.player, k = g.c[pl], C = g.court;
  const alive = S.ids.map(id => g.armies.find(a => a.id === id)).filter(Boolean);
  const end = (t, x, good, lost) => { if (S.sultan && S.kay && S.kay !== "valide" && C.p[S.kay] && C.p[S.kay].alive) { const K = C.p[S.kay]; if (K.sad >= 45) { courtFx.sad(g, S.kay, 5); x += _t`\n\nKaymakam ${PASHAS[S.kay].short} İstanbul'u iyi korudu.`; } } P.sefer = null; P.last = { p: S.p, ok: good, at: monthIdx(g) }; if (good) P.seferW = (P.seferW || 0) + 1; else if (lost) P.seferL = (P.seferL || 0) + 1; if (good) P.seferP = (P.seferP || []).concat(S.p).slice(-6); logEv(g, t, x, "savas", [pl, S.foe]); if (R && R.events) R.events.push({ t, x }); };
  if (g.owner[S.p] === pl) { k.pres += 8; C.nizam = clamp(C.nizam + 3, 0, 100); if (S.sultan) { grow(g, "cesaret", 1.5); grow(g, "kuvvet", 0.5); } return end(_t("Sefer zaferle bitti"), PROV[S.p].name + _t(" alındı. Padişahın ordusu davullar ve mehterle dönüyor; şehirde donanma kuruldu."), true); }
  if (!atWar(g, pl, S.foe) && g.owner[S.p] !== pl) { for (const a of alive) a.path = []; return end(_t("Sefer barışla bitti"), _t("Barış yapıldı; tuğlar indirildi. Ordular bulundukları yerde konakladı, kimse gazi olmadan döndü."), false); }
  if (!alive.length) { k.pres -= 5; C.nizam = clamp(C.nizam - 3, 0, 100); return end(_t("Sefer bozgunla bitti"), _t("Sefere çıkan ordulardan geriye bir şey kalmadı. İstanbul'da kahvehanelerde fısıltı, Divan'da sessizlik."), false, true); }
  if (monthIdx(g) - S.start >= 10) { C.nizam = clamp(C.nizam - 2, 0, 100); return end(_t("Sefer uzadı"), _t("On ay sonra ordu hedefe varamadan kışlağa çekildi. Asker yorgun, hazine boş; sefer sonuçsuz kaldı."), false); }
  if (S.sultan && g.armies.some(a => a.o === pl && a.gen === "sultan")) {   // padişah başkentte değil: İstanbul kaymakama emanet
    if (S.kay === undefined) { S.kay = null; if (R && R.events) R.events.push({ court: kaymakamScene(g, S) }); C.nizam = clamp(C.nizam - 0.4, 0, 100); return; }
    const K = S.kay && S.kay !== "valide" ? C.p[S.kay] : null;
    const kaySiy = S.kay === "valide" ? 6 : K && K.alive ? K.siyaset : 3;
    C.nizam = clamp(C.nizam - 0.4 + (kaySiy - 5) * 0.06, 0, 100);
    if (S.kay === "valide" && C.harem && C.harem.valide) C.harem.valide.nufuz = clamp(C.harem.valide.nufuz + 0.6, 0, 100);
    if (K && K.alive && K.sad < 45 && !S.fesat && Math.random() < 0.05 && R && R.events) { S.fesat = 1; R.events.push({ court: fesatScene(g, S) }); }
  }
}
// ------------------------------------------------------------ sefer ve kaymakam (0.66.0)
// Padişah bizzat sefere çıkınca İstanbul'u bir kaymakam paşaya (ya da Valide Sultan'a) bırakır.
// Kaymakamın siyaset becerisi nizamın aşınmasını azaltır; sadakatsiz kaymakam padişahın yokluğunda fesat çevirebilir.
function kaymakamScene(g, S) {
  const C = g.court, onCamp = new Set(g.armies.filter(a => a.o === g.player && a.gen).map(a => a.gen));
  const list = alivePashas(g).filter(id => !onCamp.has(id) && C.p[id].up !== false && !(S.fired || []).includes(id)).sort((a, b) => C.p[b].siyaset + C.p[b].sad / 20 - C.p[a].siyaset - C.p[a].sad / 20).slice(0, 3);
  const H = C.harem, val = H && H.valide && H.valide.alive;
  return {
    bg: "sefer", t: _t("İstanbul kime emanet?"), who: list.slice(0, 2),
    x: _t("Tuğlar Üsküdar'a dikildi; padişahın ordusu yola çıkmak üzere. Padişah sefere çıkarken payitahtı bir kaymakama bırakır: mührün gölgesi onda olur, divanı o toplar. Kaymakamın becerisi İstanbul'un düzenini korur; ama sadakatsiz bir kaymakam, padişahın yokluğunda kendi işini görebilir."),
    ch: [
      ...list.map((id, i) => ({ t: _t`${PASHAS[id].short} (siyaset ${C.p[id].siyaset}, sadakat ${Math.round(C.p[id].sad)})`, main: i === 0, fx: g => { S.kay = id; courtFx.sad(g, id, 4); logEv(g, _t("Kaymakam paşa"), _t`${PASHAS[id].name} padişah seferdeyken İstanbul'a kaymakam bırakıldı.`, "hukumdar", [g.player]); return _t`${PASHAS[id].name} kaymakamlık mührünü aldı. "Payitaht emin ellerde, padişahım; siz zaferle dönün."`; } })),
      ...(val ? [{ t: _t("Valide Sultan'a emanet et"), fx: g => { S.kay = "valide"; logEv(g, _t("Valide Sultan İstanbul'da"), _t("Padişah seferdeyken payitahtın işleri Valide Sultan'a emanet edildi."), "hukumdar", [g.player]); return _t("Valide Sultan perde arkasından divanı yönetecek. Paşalar bundan hoşlanmadı; ama kimse annesinin sözünden çıkmaya cesaret edemez."); } }] : []),
    ],
  };
}
function fesatScene(g, S) {
  const C = g.court, id = S.kay, nm = PASHAS[id].short;
  return {
    bg: "gece", t: _t("Kaymakamın fesadı"), who: [id],
    x: _t`Ordugâha İstanbul'dan gizli bir ulak geldi. Kaymakam ${nm} yeniçeri ağalarına bahşiş dağıtıyor, şehzadelerin hocalarıyla görüşüyormuş. "Padişah seferden dönmezse..." diye konuşulduğunu duyan olmuş.`,
    ch: [
      { t: _t("Görevden al; yerine sadık bir paşa gönder"), main: true, fx: g => { courtFx.sad(g, id, -15); delete S.kay; S.fesat = 0; S.fired = (S.fired || []).concat(id); C.nizam = clamp(C.nizam - 1, 0, 100); return _t`Ulak senin elinle yazdığın emirle geri döndü: ${nm} görevden alındı. Kaymakamlık için yeni bir paşa seçeceksin.`; } },
      { t: _t("Muhafızları artır, onu gözlet"), cost: 8, fx: g => { C.plot = clamp((C.plot || 0) - 6, 0, 100); return _t("Bostancıbaşı kaymakamın konağını gece gündüz gözlüyor. Fısıltılar kesildi; ama güven de kalmadı."); } },
      { t: _t("Ulağa inanma"), fx: g => { C.plot = clamp((C.plot || 0) + 12, 0, 100); return _t("Ulak zindana atıldı. Kaymakam İstanbul'da rahat; sarayda kimin kime ne söylediğini artık bilmiyorsun."); } },
    ],
  };
}

// ------------------------------------------------------------ Padişahın donanması'un yaz seferi
export const cruiseCost = g => scaledCost(g, 4);
export const cruiseSeason = g => g.m >= 3 && g.m <= 7;   // Nisan–Ağustos
export function cruiseFleets(g) { return g.fleets.filter(f => f.o === g.player && !f.path && f.n >= 20 && !(f.carry && f.carry.length)); }
export function startCruise(g, fid) {
  const P = ensurePad(g), pl = g.player;
  if (P.cruise) return _t("Donanma zaten seferde.");
  if (!cruiseSeason(g)) return _t("Donanma yalnız Nisan ile Ağustos arasında denize çıkar.");
  const f = g.fleets.find(x => x.id === fid && x.o === pl); if (!f || f.path || f.n < 20) return _t("Sefere en az 20 gemilik, limanda bekleyen bir donanma gerekir.");
  const cost = cruiseCost(g); if (g.c[pl].gold < cost) return _t("Erzak ve barut için hazine yetmiyor (") + cost + _t(" bin altın).");
  g.c[pl].gold -= cost;
  g.fleets = g.fleets.filter(x => x !== f);
  P.cruise = { f, home: f.p, left: 3, loot: 0, won: 0, lost: 0, took: 0, notes: [] };
  const kap = pasha(g, g.court.kaptan);
  logEv(g, _t("Donanma denize açıldı"), _t`${kap ? PASHAS[g.court.kaptan].short + _t(" Paşa") : _t("Donanma")} ${f.n} gemiyle Akdeniz'e açıldı.`, "olay", [pl]);
  return null;
}
function cruiseMonth(g, R) {
  const P = g.court.pad, Q = P.cruise; if (!Q) return;
  const pl = g.player, f = Q.f, kap = pasha(g, g.court.kaptan), sk = kap ? kap.deniz : 3, r = () => Math.random();
  // ganimet: tüccar gemileri ve kıyı akınları
  if (r() < 0.55 + sk * 0.03) { const v = Math.round(scaledCost(g, 2 + r() * 4) * (1 + sk * 0.06)); g.c[pl].gold += v; Q.loot += v; Q.notes.push(_t("Sicilya açıklarında tüccar gemileri ele geçirildi.")); }
  if (r() < 0.18 + sk * 0.01) { const n = 1 + Math.floor(r() * 3); f.n += n; f.mix = fblend(f.mix, f.n - n, { kad: 1 }, n); Q.took += n; Q.notes.push(n + _t(" düşman kadırgası esir alındı.")); }
  // fırtına
  if (r() < (g.m >= 7 ? 0.22 : 0.1) - sk * 0.008) { const n = Math.max(1, Math.round(f.n * (0.04 + r() * 0.08))); f.n -= n; Q.lost += n; Q.notes.push(_t`Fırtınada ${n} gemi battı.`); }
  // düşman donanmasıyla karşılaşma
  const foes = g.fleets.filter(x => x.o !== pl && atWar(g, pl, x.o) && x.n >= 10);
  if (foes.length && r() < 0.3) {
    const e = foes[Math.floor(r() * foes.length)];
    const sA = f.n * f.mor * (hooksR.fleetMul || fleetMul)(g, f) * (1 + sk * 0.03) * (0.75 + r() * 0.5), sB = e.n * e.mor * (0.75 + r() * 0.5);
    if (sA >= sB) { const sunk = Math.round(e.n * 0.3), lost = Math.round(f.n * 0.06); e.n -= sunk; f.n -= lost; Q.won++; P.navWins = (P.navWins || 0) + 1; if (g.court.ist) g.court.ist.kor = clamp(g.court.ist.kor - 10, 5, 100); Q.lost += lost; g.c[pl].pres += 4; Q.notes.push(_t`${sifat(COUNTRIES[e.o].short)} donanması yenildi: ${sunk} gemisi battı.`); }
    else { const lost = Math.round(f.n * 0.3); f.n -= lost; Q.lost += lost; f.mor = Math.max(0.2, f.mor - 0.3); g.c[pl].pres -= 3; Q.notes.push(_t`${sifat(COUNTRIES[e.o].short)} donanmasına yenildik; ${lost} gemi kaybettik.`); }
    g.fleets = g.fleets.filter(x => x.n > 0);
  }
  Q.left--;
  if (Q.left > 0 && f.n >= 5 && g.m <= 8) return;
  // dönüş
  P.cruise = null; f.path = null; f.carry = [];
  if (f.n > 0) { f.p = g.owner[Q.home] === pl ? Q.home : "istanbul"; g.fleets.push(f); }
  const t = _t("Donanma limana döndü"), x = _t`Ganimet: ${Q.loot} bin altın · esir gemi: ${Q.took} · kayıp: ${Q.lost} gemi.` + (Q.notes.length ? "\n\n" + Q.notes.slice(-4).join("\n") : "");
  P.lastCruise = { loot: Q.loot, took: Q.took, lost: Q.lost, won: Q.won };
  logEv(g, t, x, "olay", [pl]);
  if (R && R.events) R.events.push({ t, x });
}

export const monthName = i => MONTHS_TR[((i % 12) + 12) % 12];

// realm.js savaş hesabına kancalar
hooksR.armyMul = armyMul;
hooksR.siegeMul = siegeMul;
hooksR.fleetMul = fleetMul;
hooksR.blend = blend;
