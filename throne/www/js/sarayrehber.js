// Saray rehberi (2.68): tahta çıkan oyuncuya sarayda neyin ne işe yaradığını adım adım, yaptırarak öğretir. Üç bölüm:
//  Adım adım (on üç iş; yapılınca kendiliğinden işaretlenir, hazineye küçük bir bağış gelir), Kim, nerede? (bütün daireler), Bir derdim var (o anki hâle göre).
//  Kayıt: g.court.reh = { d: { adım: ay }, g: { gezilen sayfa: 1 }, v: başlangıç vergileri, bit }.
import { HALK, halkResim } from "./sarayhalki.js";
import { _t } from "./i18n.js";
import { $, esc } from "./util.js";
import { modal, closeModal, toast } from "./ui.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { monthIdx, finance, upkeep } from "./realm.js";
import { reignMonths, PASHA_LOOK, PASHAS, alivePashas, courtFx as fx, scaledCost, whoName } from "./court.js";
import { drawTalker } from "./talker.js";
import { yanSay, tarafAcikMi, R as trf } from "./taraf.js";

const R = g => { const C = g.court; if (!C.reh) { C.reh = { d: {}, g: {}, v: { ...C.tax } }; if (reignMonths(g) > 24) C.reh.bit = 1; } return C.reh; };
const sadr = g => { const C = g.court; return C.sadr && PASHAS[C.sadr] ? C.sadr : alivePashas(g)[0] || "hekim"; };
const kaptan = g => { const C = g.court; return C.kaptan && PASHAS[C.kaptan] ? C.kaptan : sadr(g); };
const L = (robe, hat, o = {}) => ({ full: true, age: 48, skin: "#d2a07a", robe, trim: "#c9a24a", inner: "#ece2cc", hat, mustache: true, beard: "#4a3020", beardLen: 0.6, ...o });
const KISI = {
  defterdar: [_t("Defterdar"), L("#2c4a63", "kavuk", { top: "#f0e6d0", beard: "#d8d2c6", age: 60 })], ambar: [_t("Ambar emini"), L("#6e5a3c", "sarik", { top: "#efe6d0", skin: "#c08a62" })],
  aga: [_t("Yeniçeri ağası"), L("#7a2a2a", "kulah", { cap: "#f4ede0", beardLen: 0.2, skin: "#c98e68" })], kadi: [_t("Kazasker Efendi"), L("#1f2f4a", "orfi", { beard: "#e8e4dc", beardLen: 1.1, age: 62, skin: "#dcae8c" })],
  topcu: [_t("Topçubaşı"), L("#5a3a22", "takke", { cap: "#d9b26a", skin: "#b07a54", beardLen: 0.3 })], mimar: [_t("Mimarbaşı"), L("#4a5a3a", "sarik", { top: "#f4ede0", beard: "#cfcac0", beardLen: 0.8, age: 66 })],
  hafiye: [_t("Bostancıbaşı"), L("#5a4630", "kulah", { cap: "#a8282a", beardLen: 0.4, skin: "#c48a62" })], elci: [_t("Reisülküttap"), L("#3a3a5a", "kavuk", { top: "#e8dcc4", beardLen: 0.45, age: 44 })],
};
// ---------- on üç adım: ad, yer, kim, burası ne, ne yapacaksın (sırayla), ipucu, götüren komut, oldu mu
const ADIM = [
  { id: "karar", ic: "mektup", ad: () => _t("İlk kararını ver"), yer: () => _t("Bugün sayfası"), kim: "sadr", ne: () => _t("Her sabah önüne bir iş gelir: bir dilekçe, bir haber, bir kavga. Karar senindir. Karar verirken saat durur, acele etme."), yap: () => [_t("\"Tanış\" ya da \"Huzura al\" düğmesine bas."), _t("Kişiyi dinle. Altındaki adlara basarsan başka danışmanlar da konuşur."), _t("Seçeneklerin altındaki yeşil ok sevinecek olanı, kırmızı ok darılacak olanı gösterir.")], ip: () => _t("Herkesi memnun eden karar yoktur. Bu ay kimi üzdüysen, gelecek ay onun gönlünü al."), git: "s-bugun", ok: (g, r) => r.g.karar },
  { id: "taraf", ic: "tac", ad: () => _t("İlk gücü tarafına al"), yer: () => _t("Taht salonu"), kim: "sadr", ne: () => _t("Tahta oturmak yetmez, hünkârım. Divan, ocak, ulema, saray ve halk size henüz söz vermedi. Söz vermeyenin elinden emriniz geçmez."), yap: () => [_t("Bugün sayfasında \"Tarafını kur\" kartına bas."), _t("Bir gücün üç isteğine bak. Yanındaki \"Git\" seni oraya götürür."), _t("İkisi bitince karşısına geç, sözünü iste. Şartını kabul edersen kazanman kolaylaşır.")], ip: () => _t("Karşı taraf da adam topluyor. Üç gücün olmadan üstüne gelirse seni yalnız bulur. Arada bir onları dinlet."), git: "taraf", ok: g => yanSay(g) >= 1 },
  { id: "divan", ic: "divan", ad: () => _t("Bir paşayla baş başa konuş"), yer: () => _t("Kubbealtı"), kim: "sadr", ne: () => _t("Devleti altı paşayla yönetirsin. Sana küserlerse emirlerini ağırdan alır, sonra arkandan iş çevirirler."), yap: () => [_t("Bir paşanın yüzüne bas. Sadakat çubuğuna bak."), _t("\"Baş başa konuş\" de. Kendi huyuna uygun sözü seç: siyasi bilgin yüksekse devletin hâlini anlat, sohbetin iyiyse gönlüne dokun."), _t("Önce dinlersen şansın artar.")], ip: () => _t("Asker paşalar cesareti, kalem paşaları siyasi bilgiyi sever."), git: "s-divan", ok: g => g.court.ik && g.court.ik.p && Object.keys(g.court.ik.p).length },
  { id: "vergi", ic: "kese", ad: () => _t("Hazineye bak, vergiyi ayarla"), yer: () => _t("Hazine"), kim: "defterdar", ne: () => _t("Üstteki altının yanındaki küçük sayı, her ay ne kadar girip çıktığını gösterir. Kırmızıysa hazine eriyor."), yap: () => [_t("Bir vergi çubuğunu kaydır. Yüzü asılan köylüyü, esnafı hemen görürsün."), _t("Vergiyi çok artırırsan bir ay içinde heyet kapına gelir. Onları ikna edersen yeni vergiyi öderler."), _t("\"Çarşıyı denetle\" rüşveti azaltır.")], ip: () => _t("Vergiyi azar azar artır. Halkın sana güveni yüksekken daha kolay razı olurlar."), git: "s-hazine", ok: (g, r) => Object.keys(r.v).some(k => r.v[k] !== g.court.tax[k]) || r.g.vergi },
  { id: "ambar", ic: "basak", ad: () => _t("Ambardaki buğdayı gör"), yer: () => _t("Ambar"), kim: "ambar", ne: () => _t("Şehrin ekmeği buradan çıkar. Ambar beş aydan az dayanacaksa ekmek pahalanır, halk kızar."), yap: () => [_t("Ambarda kaç aylık buğday var, ona bak."), _t("Hasat bolsa al, kıtlık varsa halka dağıt."), _t("Hazine boşsa fazla buğdayı satabilirsin.")], ip: () => _t("Buğdayı sonbaharda al: harmandan sonra ucuzdur."), git: "s-ambar", ok: (g, r) => r.g.ambar },
  { id: "ocak", ic: "kazan", ad: () => _t("Askere konuş"), yer: () => _t("Yeniçeri Ocağı"), kim: "aga", ne: () => _t("Yeniçeri senin asıl ordundur. Maaşı gecikirse, akçesi bozuksa ya da kimse ona kulak vermezse kazan kaldırır."), yap: () => [_t("\"Askere konuş\" düğmesine bas ve sözünü seç."), _t("Maaşı \"Tam öde\"de tut. Hazine çok darsa bir kez geciktirebilirsin."), _t("Tüfek talimi yaptır: savaşta güçlenirler.")], ip: () => _t("Moral 35'in altına düşerse askerler kendileri kapına gelir."), git: "s-ocak", ok: g => g.court.ik && g.court.ik.oc != null },
  { id: "halk", ic: "terazi", ad: () => _t("Halkın derdini dinle"), yer: () => _t("Adalet Meydanı"), kim: "kadi", ne: () => _t("Beş topluluk sana bakar: köylü, esnaf, ulema, asker ve saray. Güvenleri ne kadar yüksekse sözün o kadar geçer."), yap: () => [_t("\"Halka konuş\" ya da \"Divanı topla\" de."), _t("Davada iki tarafı da dinle, delile bak, sonra hüküm ver."), _t("En dertli topluluğa bir kese yolla.")], ip: () => _t("Yanlış hüküm hemen belli olmaz. Aylar sonra karşına çıkabilir."), git: "s-halk", ok: (g, r) => r.g.dava || (g.court.ik && g.court.ik.ha != null) },
  { id: "tophane", ic: "cekic", ad: () => _t("Fırını büyüt ya da bir silah yap"), yer: () => _t("Tophane"), kim: "topcu", ne: () => _t("Ordunun topu, tüfeği, gemisi ve kılıcı buradan çıkar. Küçük ocakta küçük iş olur; büyük top için önce fırını büyütürsün."), yap: () => [_t("\"Silah\" bölümünü aç. Yatağan ve zırh ilk ocakta yapılır."), _t("Kilitli silahın altında fırının kaçıncı kademesi gerektiği yazar."), _t("\"Fırını büyüt\" deyince yeni silahlar açılır. Gemi için kızağı, harita için harita odasını büyüt.")], ip: () => _t("Yıl beklemen gerekmez. Akçen ve atölyen yetiyorsa istediğini yaparsın."), git: "s-tophane", ok: g => g.court.at && (Object.keys(g.court.at.sil || {}).length > 0 || g.court.at.buy) },
  { id: "imar", ic: "cami", ad: () => _t("İstanbul'a bir şey yap"), yer: () => _t("İmar Dairesi"), kim: "mimar", ne: () => _t("Tarla, değirmen, dükkân, çeşme, cami… Yapılar her ay para, asker ya da huzur getirir."), yap: () => [_t("Boş bir arsaya bas, yapılacakları gör."), _t("Önce para getirenleri yap: tarla ve dükkân."), _t("Büyük camileri Hassa Mimarlarından istersin. Onlar yıllar sürer.")], ip: () => _t("Yarım kalan inşaat para yer. Hazinen dolu değilse büyük işe başlama."), git: "s-imar", ok: (g, r) => r.g.imar },
  { id: "aile", ic: "lale", ad: () => _t("Ailenle otur"), yer: () => _t("Harem"), kim: "valide", ne: () => _t("Annen, eşin ve çocukların burada yaşar. Haremde huzur yoksa sarayda da olmaz. Bir gün tahtına bu evden biri oturacak."), yap: () => [_t("Biriyle otur, konuş, hediye ver."), _t("Çocuklarının dersleriyle ilgilen."), _t("Huzur düşerse sebebini annene sor.")], ip: () => _t("Ailen seni sevdikçe saraydaki dedikodu azalır."), git: "s-harem", ok: (g, r) => r.g.harem },
  { id: "harita", ic: "harita", ad: () => _t("Haritaya bak, ordunu bul"), yer: () => _t("Cihan haritası"), kim: "elci", ne: () => _t("Bütün ülkeler, ordular ve gemiler burada. Savaş ve barış buradan başlar."), yap: () => [_t("Kendi ordunun olduğu şehre bas."), _t("Komşu ülkelerden birine bas, seninle arası nasıl gör."), _t("Kuvvetin yoksa savaş açma. Önce Tophane ve Ocak.")], ip: () => _t("Aynı anda iki savaş hazineyi bitirir."), git: "harita", ok: (g, r) => r.g.harita },
  { id: "elci", ic: "konus", ad: () => _t("Elçilerle tanış"), yer: () => _t("Elçiler"), kim: "elci", ne: () => _t("Yabancı elçiler hediye getirir, söz ister, bazen de casusluk eder. Şanın yükseldikçe gelenler çoğalır."), yap: () => [_t("Kapıda bekleyen elçi varsa huzura al."), _t("Bayramlarda şenlik yaptır: halk sevinir, şan artar."), _t("Dış ilişkilerden bir ülkeye hediye yolla.")], ip: () => _t("İkna huyun yüksekse elçiler daha çok verir, daha az ister."), git: "s-elci", ok: (g, r) => r.g.elci || r.g.rels },
  { id: "gizli", ic: "goz", ad: () => _t("Gizli odaya gir"), yer: () => _t("Casuslar"), kim: "hafiye", ne: () => _t("Casusların, kervanların ve deniz devriyen burada. Sana karşı kurulan düzenleri ilk burası duyar."), yap: () => [_t("Bir ülkeye casus yolla. Ağ büyüdükçe haber artar."), _t("Kervan kurup para kazan."), _t("Şifreli mektup gelirse kendin çöz.")], ip: () => _t("Gözlem huyun yüksekse fısıltıları erken duyarsın."), git: "s-ist", ok: (g, r) => r.g.ist },
];
// ---------- kim, nerede? [simge, ad, kim, ne yapılır, ne zaman gidilir, komut]
const YERLER = () => [
  ["tac", _t("Taht salonu"), _t("Beş güç"), _t("Kim yanında, kim uzakta? İsteklerini görür, sözlerini alır, karşı tarafı dinletirsin."), _t("Bir emrin yürümediğinde ve ilk iki yıl her ay."), "taraf"],
  ["divan", _t("Kubbealtı"), _t("Paşalar"), _t("Paşalarla konuşursun, sadrazamı ve kaptanı seçersin, bahşiş verir ya da görevden alırsın."), _t("Bir paşa küstüğünde ya da makam boşaldığında."), "s-divan"],
  ["kese", _t("Hazine"), _t("Defterdar"), _t("Vergiler, borç, saray masrafı, çarşı denetimi."), _t("Altının yanındaki sayı kırmızıya dönünce."), "s-hazine"],
  ["basak", _t("Ambar"), _t("Ambar emini"), _t("Buğday alır, satar, dağıtırsın. Akçenin ayarı ve fiyatlar da burada."), _t("Harman sonunda ve kıtlıkta."), "s-ambar"],
  ["terazi", _t("Adalet Meydanı"), _t("Kazasker"), _t("Dava dinler, halka konuşur, kese dağıtır, kadılara müfettiş yollarsın."), _t("İki üç ayda bir, dava biriktikçe."), "s-halk"],
  ["kazan", _t("Yeniçeri Ocağı"), _t("Yeniçeri ağası"), _t("Maaş, talim, askerle konuşma, şeyhülislam ve kanunlar."), _t("Moral düşünce; maaş ayından önce."), "s-ocak"],
  ["cekic", _t("Tophane"), _t("Topçubaşı"), _t("Fırını, kızağı ve harita odasını büyütür; top, tüfek, gemi ve silah yaparsın."), _t("Hazinede fazla akçe varken, savaştan önce."), "s-tophane"],
  ["gemi", _t("Tersane"), _t("Kaptan paşa"), _t("Gemi yaptırır, onarır, kürekçi bulur, donanmayı denize çıkarırsın."), _t("İlkbaharda, deniz açılmadan."), "s-tersane"],
  ["kilic", _t("Ordugâh"), _t("Serdar"), _t("Ordular toplanır, serdar seçilir, sefere çıkılır."), _t("Savaş başlayınca."), "sefer"],
  ["harita", _t("Cihan haritası"), _t("Haritacı"), _t("Ülkeler, şehirler, ordular. Savaş, barış ve kuşatma."), _t("Bir haber geldiğinde; ordunu yürütmek için."), "harita"],
  ["cami", _t("İmar Dairesi"), _t("Mimarbaşı"), _t("Tarla, dükkân, değirmen, çeşme, mahalle."), _t("Her fırsatta: küçük yapı erken kazandırır."), "s-imar"],
  ["tac", _t("Hassa Mimarları"), _t("Mimarbaşı"), _t("Büyük camiler, köprüler, su yolları."), _t("Hazinen bir yıllık gideri karşılıyorsa."), "hassa"],
  ["lale", _t("Harem"), _t("Valide Sultan"), _t("Ailenle konuşur, çocuklarını yetiştirir, düğün yaparsın."), _t("Huzur düşünce; çocuklar büyüdükçe."), "s-harem"],
  ["konus", _t("Elçiler"), _t("Reisülküttap"), _t("Elçi kabulü, bayram, şenlik, unvanlar."), _t("Elçi geldiğinde ve bayramlarda."), "s-elci"],
  ["mektup", _t("Dış ilişkiler"), _t("Reisülküttap"), _t("Hediye, ittifak, ticaret, savaş ve barış."), _t("Bir komşu düşmanlaşmadan önce."), "rels"],
  ["goz", _t("Casuslar"), _t("Bostancıbaşı"), _t("Casus ağları, kervan, deniz devriyesi, şifreli mektuplar."), _t("Fısıltılar çoğalınca."), "s-ist"],
  ["kalkan", _t("Enderun Mektebi"), _t("Hocalar"), _t("Genç yetiştirirsin. Mezunlar bir gün paşan olur."), _t("Yılda bir, yeni oğlanlar gelince."), "s-enderun"],
  ["at", _t("Eyaletler"), _t("Beylerbeyleri"), _t("Valileri değiştirir, eyaletleri gezersin."), _t("Taşrada huzursuzluk olunca."), "s-eyalet"],
  ["kaftan", _t("Padişahın hâli"), _t("Has odabaşı"), _t("Huylarını, gününü nasıl geçirdiğini ve koruman olan has odabaşını görürsün."), _t("Bir huyunu geliştirmek istediğinde."), "court-tam:pad"],
];
// ---------- bir derdim var: şu an doğru olanlar başa gelir
const net = g => finance(g).total - upkeep(g, "osm");
const DERT = () => [
  { ic: "kese", ad: _t("Para yetmiyor"), v: g => net(g) < 0 || g.c.osm.gold < 0, x: [_t("Hazine › Düzen: çarşıyı denetle, rüşvet azalınca gelir artar."), _t("Saray masrafını \"Tasarruf\"a al."), _t("Kullanmadığın ordu ve gemi her ay para yer; azalt."), _t("Vergiyi azar azar artır, gelen heyeti ikna et."), _t("Son çare sarraftan borç: faizi unutma.")], git: "s-hazine" },
  { ic: "kilit", ad: _t("Emrim yürümüyor"), v: g => tarafAcikMi(g) && yanSay(g) < 3, x: [_t("Kilidin üstünde hangi gücün gerektiği yazar."), _t("Taht salonunda o gücün üç isteğini gör."), _t("İkisini yap, karşısına geç, sözünü iste."), _t("Hayır derlerse iki ay sonra bir daha dene. Bu sırada üçüncü isteği de bitir.")], git: "taraf" },
  { ic: "goz", ad: _t("Bir paşa bana karşı adam topluyor"), v: g => tarafAcikMi(g) && trf(g).rk >= 45, x: [_t("Yanına aldığın her güç onu zayıflatır."), _t("Taht salonunda \"Onları dinlet\" de."), _t("Hazineyi eksiye düşürme, halkı kızdırma: ikisi de ona adam kazandırır.")], git: "taraf" },
  { ic: "terazi", ad: _t("Halk kızgın"), v: g => g.c.osm.unrest > 0.18 || (g.court.adl && Math.min(g.court.adl.k.reaya, g.court.adl.k.esnaf) < 35), x: [_t("Adalet Meydanı'nda halka konuş."), _t("En dertli topluluğa kese yolla."), _t("En çok kızdıran vergiyi bir iki puan indir."), _t("Ambardan buğday dağıt.")], git: "s-halk" },
  { ic: "kazan", ad: _t("Yeniçeriler homurdanıyor"), v: g => (g.court.ocak && g.court.ocak.moral < 45) || g.court.disiplin < 35, x: [_t("Maaşı \"Tam öde\"ye al."), _t("Askere konuş: cesaretin yüksekse aralarına in."), _t("Kazandan çorba iç. Küçük iştir ama unutmazlar.")], git: "s-ocak" },
  { ic: "divan", ad: _t("Bir paşa bana küs"), v: g => alivePashas(g).some(id => g.court.p[id].sad < 40), x: [_t("Kubbealtı'nda yüzüne bas, baş başa konuş."), _t("Olmazsa bahşiş ver; ama her bahşiş rüşveti de artırır."), _t("Hâlâ küsse makamını elinden al. Fazla bekletme.")], git: "s-divan" },
  { ic: "kulak", ad: _t("Arkamdan iş çeviriyorlar"), v: g => (g.court.plot || 0) >= 30, x: [_t("Has odabaşına ihsan ver: kapını o bekler."), _t("Kubbealtı'nda kulak kabart, konuşanı bul."), _t("En sadakatsiz paşayla konuş ya da onu görevden al.")], git: "s-divan" },
  { ic: "basak", ad: _t("Ekmek pahalı, buğday bitiyor"), v: g => g.court.mev && g.court.mev.ambar < 6, x: [_t("Ambara buğday al."), _t("Fiyatlara sınır koy."), _t("Ambarı büyüt: bir dahaki kışa hazır olursun.")], git: "s-ambar" },
  { ic: "kilic", ad: _t("Savaştayım, ne yapayım?"), v: g => g.c.osm.wars.length > 0, x: [_t("Ordugâhta hedef seç, serdar ata."), _t("Tophanede top ve silah yap."), _t("Hazine eriyorsa Dış ilişkilerden barış iste.")], git: "sefer" },
  { ic: "cekic", ad: _t("Bir silah ya da gemi kilitli"), v: () => false, x: [_t("Kilidin altında hangi atölyenin kaçıncı kademesi gerektiği yazar."), _t("Top, tüfek ve silah için fırını; gemi için kızağı; harita için harita odasını büyüt."), _t("Büyütmenin bedeli düğmede yazar. Yıl beklemen gerekmez.")], git: "s-tophane" },
  { ic: "konus", ad: _t("Kimse sözümü dinlemiyor"), v: g => ["ikna", "siyasi", "sosyal", "cesaret"].every(k => (g.court.traits[k] || 0) < 45), x: [_t("İkna şansı iki şeyden gelir: senin huyun ve karşındakinin sana güveni."), _t("Önce dinle: şansın artar."), _t("Padişahın hâli sayfasında gününü seç: İlim meclisi iknayı, Divan siyaseti, Harem sohbeti, Av cesareti geliştirir."), _t("Verdiğin sözü tut. Tutmazsan güven hızla düşer.")], git: "court-tam:pad" },
  { ic: "kumsaati", ad: _t("Zaman çok hızlı ya da yavaş"), v: () => false, x: [_t("Karar beklerken ve pencere açıkken saat durur."), _t("Bir dairenin içindeyken aylar daha yavaş geçer."), _t("Üstteki saate basınca zamanı durdurabilirsin.")], git: "s-bugun" },
];

// ============================================================ ilerleme
// yapılan işi merak eden öteki kurallar (menzil.js) buraya yazılır: döngüsel yükleme olmasın
export const GOREN = [];
export const rehberSay = g => [ADIM.filter(a => R(g).d[a.id] != null).length, ADIM.length];
export function rehberGor(g, ad) { if (!g || !g.court) return; for (const f of GOREN) f(g, ad); const r = R(g), k = { mezalim: "dava", "s-harita": "harita" }[ad] || String(ad).replace(/^s-/, ""); if (!r.g[k] && /^(karar|dava|vergi|ambar|imar|harem|harita|elci|rels|ist)$/.test(k)) r.g[k] = 1; }
// yapılan adımı bul, işaretle, küçük ödülünü ver; dönüş: bir adım bitti mi
export function rehberBak(g) {
  if (!g || !g.court || g.over) return false; const r = R(g); if (r.bit) return false;
  const a = ADIM.find(q => r.d[q.id] == null && q.ok(g, r)); if (!a) return false;
  r.d[a.id] = monthIdx(g); const od = scaledCost(g, 3), [n, t] = rehberSay(g); g.c.osm.gold += od; sound("tamam");
  if (n >= t) { r.bit = 1; fx.pres(g, 8); g.court.nizam = Math.min(100, g.court.nizam + 4); toast(_t("Rehber tamam: artık sarayın her kapısını biliyorsun. Şan +8, düzen +4"), 5200); }
  else toast(_t`Rehber ${n}/${t}: ${a.ad()} · altın +${od}`, 3600);
  return true;
}
const sirada = g => ADIM.find(a => R(g).d[a.id] == null) || ADIM[ADIM.length - 1];
// biten adım sayısı ve sıradakinin adı; rehber bittiyse hepsi sayılır
export const rehberAdim = g => R(g).bit ? [ADIM.length, ""] : [rehberSay(g)[0], sirada(g).ad()];
// Bugün sayfasındaki kart: sıradaki adım
export function rehberKart(g) {
  const r = R(g); if (r.bit || r.gizle) return ""; const [n, t] = rehberSay(g), a = sirada(g);
  return `<button type="button" class="rhk" data-rw="rehber"><i>${simgeSvg(a.ic)}</i><span><small>${esc(_t("Saray rehberi"))} · ${n}/${t}</small><b>${esc(a.ad())}</b></span><em>›</em></button>`;
}
// ============================================================ pencere
// Yatay telefonda liste kendi içinde kayar; aşağıdaki maddeye basınca açıklamanın başı yine görünür
function ustGor(b) {
  const d = b.querySelector(".rh-d"); let k = d && d.parentElement; while (k && !(k.scrollHeight > k.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(k).overflowY))) k = k.parentElement;
  if (!k) return; const f = d.getBoundingClientRect().top - k.getBoundingClientRect().top - 8; if (f < 0) k.scrollTop += f / (parseFloat(getComputedStyle(k).zoom) || 1);
}
let bol = "adim", secili = null, derdi = 0, git = null;
const kisi = (g, k) => k === "sadr" || k === "kaptan" ? [whoName(g, k === "sadr" ? sadr(g) : kaptan(g)), PASHA_LOOK(k === "sadr" ? sadr(g) : kaptan(g))] : k === "valide" ? [_t("Valide Sultan"), PASHA_LOOK("valide")] : KISI[k];
const gitD = (k, ad) => `<button type="button" class="b main rh-g" data-rhg="${k}">${simgeSvg("ayak")}<span>${esc(ad || _t("Beni oraya götür"))}</span></button>`;
function adimHtml(g) {
  const r = R(g), a = ADIM.find(x => x.id === secili) || sirada(g), i = ADIM.indexOf(a), ok = r.d[a.id] != null, K = kisi(g, a.kim); secili = a.id;
  return `<ol class="rh-l">${ADIM.map((x, j) => `<li><button type="button" data-rha="${x.id}" class="${x.id === a.id ? "on" : ""}${r.d[x.id] != null ? " ok" : ""}" aria-label="${esc(x.ad())}"><i>${r.d[x.id] != null ? simgeSvg("onay") : j + 1}</i><span>${esc(x.ad())}</span></button></li>`).join("")}</ol>
    <div class="rh-d"><div class="rh-u"><canvas id="rh-cv" width="220" height="250" aria-hidden="true"></canvas><div><small>${esc(a.yer())} · ${esc(K[0])}</small><h3>${i + 1}. ${esc(a.ad())}</h3><p>${esc(a.ne())}</p></div></div>
    <ul class="rh-y">${a.yap().map((x, j) => `<li><i>${j + 1}</i><span>${esc(x)}</span></li>`).join("")}</ul><p class="rh-i">${simgeSvg("fener")}<span>${esc(a.ip())}</span></p>${ok ? `<div class="rh-ok">${simgeSvg("onay")}<b>${esc(_t("Bu işi öğrendin"))}</b></div>` : ""}${gitD(a.git)}</div>`;
}
const yerHtml = () => `<div class="rh-yr">${YERLER().map(y => `<button type="button" data-rhg="${y[5]}"><i>${simgeSvg(y[0])}</i><span><b>${esc(y[1])}</b><small>${esc(y[2])}</small><p>${esc(y[3])}</p><p class="n">${simgeSvg("kumsaati")}${esc(y[4])}</p></span></button>`).join("")}</div>`;
const halkHtml = () => `<div class="rh-hl">${[["divan", _t("Orta avlu")], ["ic", _t("İç saray")], ["dis", _t("Dış avlu")], ["halic", _t("Haliç kıyısı")]].map(([av, ad]) => `<h3>${esc(ad)}</h3><div>${HALK.filter(h => h.av === av).map(h => `<figure><img src="${halkResim(h.id)}" alt="" width="66" height="88"><figcaption><b>${esc(h.ad())}</b><p>${esc(h.is())}</p></figcaption></figure>`).join("")}</div>`).join("")}</div>`;
function dertHtml(g) {
  const D = DERT().map(d => ({ ...d, a: !!d.v(g) })).sort((x, y) => y.a - x.a); if (derdi >= D.length) derdi = 0; const d = D[derdi];
  return `<ol class="rh-l dr">${D.map((x, j) => `<li><button type="button" data-rhd="${j}" class="${j === derdi ? "on" : ""}${x.a ? " acil" : ""}"><i>${simgeSvg(x.ic)}</i><span>${esc(x.ad)}</span></button></li>`).join("")}</ol>
    <div class="rh-d"><h3>${esc(d.ad)}</h3>${d.a ? `<p class="rh-a">${esc(_t("Bu şu an başında."))}</p>` : ""}<ul class="rh-y">${d.x.map((x, j) => `<li><i>${j + 1}</i><span>${esc(x)}</span></li>`).join("")}</ul>${gitD(d.git)}</div>`;
}
export function rehberAc(g, acik) {
  git = acik; secili = sirada(g).id; derdi = 0; const [n, t] = rehberSay(g);
  modal(_t("Saray rehberi"), `<div class="rh"><div class="rh-s" role="tablist">${[["adim", "ayak", _t`Adım adım ${n}/${t}`], ["yer", "kapi", _t("Kim, nerede?")], ["halk", "el", _t("Saray halkı")], ["dert", "kulak", _t("Bir derdim var")]].map(([k, ic, ad]) => `<button type="button" role="tab" data-rhs="${k}">${simgeSvg(ic)}<span>${esc(ad)}</span></button>`).join("")}</div><div class="rh-b"></div></div>`, [{ text: _t("Kapat"), small: true }], "", true);
  $("modal").classList.add("rwm", "bulm", "rhm"); const k = document.querySelector("#modal .rh"); let dur = 0;
  const ciz = () => {
    const b = k.querySelector(".rh-b"); b.className = "rh-b " + bol; b.innerHTML = bol === "adim" ? adimHtml(g) : bol === "yer" ? yerHtml() : bol === "halk" ? halkHtml() : dertHtml(g); b.scrollTop = 0; const on = b.querySelector(".rh-l .on"); if (on) on.scrollIntoView({ block: "nearest", inline: "center" });
    ustGor(b);
    for (const q of k.querySelectorAll("[data-rhs]")) { q.classList.toggle("on", q.dataset.rhs === bol); q.setAttribute("aria-selected", q.dataset.rhs === bol); }
    const cv = b.querySelector("#rh-cv"); if (cv) { const K = kisi(g, ADIM.find(x => x.id === secili).kim), no = ++dur, t0 = performance.now(), kare = now => { if (no !== dur || !cv.isConnected) return; const c = cv.getContext("2d"), t = (now - t0) / 1000; c.clearRect(0, 0, 220, 250); drawTalker(c, 110, 285, 250, "rehber", { look: K[1], t, talk: t < 4 ? 1 : 0, expr: "mutlu" }); requestAnimationFrame(kare); }; requestAnimationFrame(kare); }
  };
  ciz(); k.onclick = e => {
    const s = e.target.closest("[data-rhs]"), a = e.target.closest("[data-rha]"), d = e.target.closest("[data-rhd]"), q = e.target.closest("[data-rhg]");
    if (s) { bol = s.dataset.rhs; sound("tik"); return ciz(); } if (a) { secili = a.dataset.rha; sound("page"); return ciz(); } if (d) { derdi = +d.dataset.rhd; sound("tik"); return ciz(); }
    if (q) { sound("page"); closeModal(); const [n, arg] = q.dataset.rhg.split(":"); git(n, arg); }
  };
}
