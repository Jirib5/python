// Adalet Divanı ve halk (0.38): padişah iki üç ayda bir halkın şikâyetini bizzat dinler.
// Her davanın gizli bir doğrusu vardır; şahit dinleyip defter getirtirsen öğrenebilirsin. Hükümlerin adalet puanını,
// adalet puanı da halkın beş katmanının (reaya, esnaf, ulema, asker, saray) gönlünü belirler.
import { _t } from "./i18n.js";
import { kapali, satir, bedel } from "./pano.js";
import { monthIdx, incomeBase } from "./realm.js";
import { courtFx as fx, T, grow, alivePashas, WHO_NAME, EXTRA_LOOKS, scaledCost } from "./court.js";
import { esc } from "./util.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
// aynı davada iki taraf aynı adı almasın: son birkaç ad tekrar seçilmez
const lastMen = [];
const man = () => { let n, i = 0; do n = pick(MEN); while (lastMen.includes(n) && ++i < 20); lastMen.push(n); if (lastMen.length > 4) lastMen.shift(); return n; };
const roll = p => Math.random() < p;

export const LAYERS = [
  ["reaya", _t("Köylü"), _t("Köylü ve çiftçi: hafif öşür, adil kadı, güvenli yol ister."), "#9db37a"],
  ["esnaf", _t("Esnaf ve tüccar"), _t("Çarşı: makul vergi, sağlam akçe, dürüst narh ister."), "#d8b060"],
  ["ulema", _t("Ulema"), _t("Medrese ve cami ehli: şeriata uygun hüküm, vakıflara saygı ister."), "#7fa6c9"],
  ["asker", _t("Asker"), _t("Yeniçeri ve sipahi: zamanında ulufe, talim, itibar ister."), "#c97a5a"],
  ["saray", _t("Saray çevresi"), _t("Paşalar ve ağalar: makam, ihsan, padişahın teveccühü ister."), "#b48ac9"],
];

export function ensureAdl(g) {
  const C = g.court; if (!C) return null;
  if (!C.adl) C.adl = { v: C.sehzade ? 52 : 48, k: { reaya: 55, esnaf: 58, ulema: 60, asker: 56, saray: 62 }, mod: { reaya: 0, esnaf: 0, ulema: 0, asker: 0, saray: 0 }, next: monthIdx(g) + 2, last: -99, n: 0, log: [], title: null };
  return C.adl;
}
export const adlWord = v => v >= 80 ? _t("Adil padişah") : v >= 60 ? _t("Hakkaniyetli") : v >= 40 ? _t("Sıradan") : v >= 20 ? _t("Sert ve keyfî") : _t("Zalim");

// ---------- davacı ve davalılar
const MEN = ["Hasan", "Mehmed", "Ali", "Hüseyin", "İbrahim", "Mustafa", "Osman", "Yusuf", "Ömer", "Halil", "Musa", "Süleyman"];
const WOMEN = ["Fatma", "Ayşe", "Emine", "Hatice", "Zeynep", "Rabia"];
const ZIMMI = ["Yorgi", "Kostantin", "Mihal", "Yani", "Nikola"];
const TOWN = ["Silivri", "Tekirdağ", "İznik", "Bolu", "Manisa", "Bursa", "Kütahya", "Edirne", "Gelibolu", "Amasya"];
const son = () => _t`${man()} oğlu ${man()}`;
const hatun = () => _t`${pick(WOMEN)} Hatun`;
const L = {
  koylu: () => ({ full: true, age: 45, skin: "#c08a62", robe: "#7a6a4a", trim: "#8a7a5a", inner: "#d8ccb0", hat: "takke", cap: "#efe6d0", mustache: true, beard: "#4a3a2a", beardLen: 0.5 }),
  sipahi: () => ({ full: true, age: 38, skin: "#cf9a72", robe: "#6a2a22", trim: "#c9a24a", inner: "#e6d6b6", hat: "kulah", cap: "#b8322a", mustache: true, beard: "#2a1a10", beardLen: 0.3 }),
  esnaf: () => ({ full: true, age: 50, skin: "#d2a07a", robe: "#4a5a3a", trim: "#b89a5a", inner: "#ece0c4", hat: "takke", cap: "#e8dcc4", mustache: true, beard: "#8a7a6a", beardLen: 0.7 }),
  memur: () => ({ full: true, age: 42, skin: "#dcae8c", robe: "#3a3a5a", trim: "#a89a6a", inner: "#ece2cc", hat: "orfi", beard: "#3a2a1a", beardLen: 0.45 }),
  kadin: () => ({ full: true, age: 34, woman: true, skin: "#e8c4a6", hair: "#3a2016", robe: "#5a4a6a", trim: "#c9b07a", inner: "#efe4cc", hat: "yasmak", veil: true }),
  genc: () => ({ full: true, age: 17, skin: "#c99a74", robe: "#6a5a44", trim: "#7a6a4a", inner: "#d8ccb0", hat: "takke", cap: "#d8ccb0" }),
  papaz: () => ({ full: true, age: 58, skin: "#e2bc9c", robe: "#1e1e24", trim: "#5a5a60", inner: "#2a2a30", hat: "takke", cap: "#1a1a1e", beard: "#bdb6aa", beardLen: 1.2 }),
  imam: () => ({ full: true, age: 55, skin: "#d6a684", robe: "#2a4a3a", trim: "#c9a24a", inner: "#efe6d0", hat: "orfi", beard: "#cfcac0", beardLen: 1.0 }),
  nefer: () => ({ full: true, age: 27, skin: "#c98e68", robe: "#2a4a7a", trim: "#9a8a5a", inner: "#d8c8a8", hat: "kulah", cap: "#efe6d0", mustache: true, beard: "#2a1a10", beardLen: 0.1 }),
  sarraf: () => ({ full: true, age: 48, skin: "#e2bc9c", robe: "#3a2a4a", trim: "#d8c08a", inner: "#efe4cc", hat: "takke", cap: "#3a2a1a", beard: "#5a4a3a", beardLen: 0.6 }),
  kadi: () => ({ full: true, age: 60, skin: "#dcae8c", robe: "#1f2f4a", trim: "#e3c06a", inner: "#f0e6d0", hat: "orfi", beard: "#e8e4dc", beardLen: 1.1 }),
};
EXTRA_LOOKS.kazasker = L.kadi();
WHO_NAME.kazasker = _t("Kazasker Efendi");

// Bir dava: iki taraf, gizli doğru (a ya da b), padişahın seçenekleri.
// side: a / b / m (orta yol). k: katman etkileri. r: hüküm sonrası metin.
const CASES = [
  () => { const a = son(), b = _t`Sipahi ${man()} Bey`, town = pick(TOWN); return {
    id: "toprak", la: _t("O tarlayı dedem taşından ayıkladı, padişahım. Toprağım elimden gitti."), lb: _t("Ekilmeyen toprak vergi vermez, padişahım; vergi vermeyen toprak asker beslemez."), t: _t("Tarla davası"), A: [a, L.koylu()], B: [b, L.sipahi()], ta: 0.6,
    x: _t`${town} köylerinden ${a} huzura çıktı: "Babamdan kalma tarlamı tımar sahibi ${b} 'boş kaldı' diye elimden aldı, başkasına verdi." Sipahi ise "Üç yıl ekilmedi; kanun böyle" diyor.`,
    kadi: _t("Kanunnameye göre üç yıl sebepsiz ekilmeyen toprak geri alınır. Ama sebep varsa, hastalık, sefer, kıtlık, hak köylünündür."),
    probe: _t("Sayım defterini ve köyün imamını getirt"),
    pa: _t("Köyün imamı yemin etti: köylü o yıllarda Kıbrıs seferinde azaplık etmiş. Tarla bu yüzden boş kalmış. Sipahi bunu bile bile toprağı yeğenine vermiş."),
    pb: _t("Defterde köylünün adı üç yıldır öşür vermeyenler arasında. Komşular da söylüyor: tarlayı bırakıp şehre gitmiş, şimdi geri dönünce hak arıyor."),
    o: [
      { side: "a", t: _t("Tarla köylüye geri verilsin"), k: { reaya: 6, asker: -3 }, r: _t("Köylü yerlere kadar eğildi. Sipahi yüzünü buruşturarak çekildi.") },
      { side: "b", t: _t("Sipahi kanuna uydu; tarla onundur"), k: { reaya: -5, asker: 3 }, r: _t("Sipahi mühürlü kararı aldı. Köylü gözyaşlarıyla saraydan çıktı.") },
      { side: "m", t: _t("Tarla ikiye bölünsün, kira bağlansın"), need: ["zeka", 30], k: { reaya: 2, asker: 1 }, r: _t("İkisi de tam istediğini alamadı, ama ikisi de razı oldu. Kâtipler hükmü deftere geçirdi.") },
    ] }; },
  () => { const a = _t`Kethüda ${man()} Usta`, b = _t`Mültezim ${man()} Ağa`; return {
    id: "vergi", la: _t("Bugün dükkânı kapatan yarın dileniyor, padişahım."), lb: _t("Defterini saklayan esnaf, vergisini de saklar, hünkârım."), t: _t("Esnafın vergi şikâyeti"), A: [a, L.esnaf()], B: [b, L.memur()], ta: 0.55,
    x: _t`Saraçlar loncasından ${a} şikâyetçi: "${b} kanunda yazandan iki kat vergi alıyor. Dükkân kapatan kapatana." Mültezim "Esnaf malını saklıyor, defterden kaçıyor" diye karşılık veriyor.`,
    kadi: _t("Vergi, kanunnamede yazılı olandan fazla alınamaz. Ama esnaf malını saklamışsa ceza gerekir."),
    probe: _t("Gümrük defterleriyle loncanın kayıtlarını karşılaştırt"),
    pa: _t("Kâtipler buldu: mültezim makbuzlara bir rakam, deftere başka rakam yazmış. Farkı kendi kesesine atmış."),
    pb: _t("Loncanın ambarında defterde olmayan yüz top işlenmiş deri çıktı. Esnaf gerçekten mal saklıyormuş."),
    o: [
      { side: "a", t: _t("Mültezim fazlayı geri ödesin, görevden alınsın"), k: { esnaf: 7 }, rusvet: -1.5, gold: -4, r: _t("Mültezimin malları satılıp esnafa iade yapıldı. Çarşıda padişaha dualar okundu.") },
      { side: "b", t: _t("Esnaf saklanan malın cezasını ödesin"), k: { esnaf: -6 }, gold: 5, r: _t("Lonca cezayı ödedi. Kethüda başını eğdi; ama çarşıda homurtu var.") },
      { side: "m", t: _t("Vergi yeniden yazılsın, iki taraf da defterlensin"), need: ["siyasi", 30], k: { esnaf: 3 }, rusvet: -0.5, r: _t("Yeni bir vergi defteri yazıldı. Kimse tam kazanmadı, ama çarşı rahatladı.") },
    ] }; },
  () => { const a = son(), b = son(), town = pick(TOWN); return {
    id: "cinayet", la: _t("Kardeşimin kanı daha yerde, padişahım. Kısas isterim!"), lb: _t("Vallahi ben vurmadım! Eğildim, belki nefesi vardır diye baktım…"), t: _t("Bir kan davası"), A: [a, L.koylu()], B: [b, L.genc()], ta: 0.5,
    x: _t`${town} çarşısında bir adam öldürüldü. Maktulün kardeşi ${a} kısas istiyor: "Kardeşimi ${b} bıçakladı, herkes gördü!" Genç sanık titriyor: "Ben oraya vardığımda yerde yatıyordu."`,
    kadi: _t("Kısas için iki âdil şahit gerekir. Şüphe varsa had düşer; diyet ya da beraat yoluna gidilir."),
    probe: _t("Şahitleri ayrı ayrı sorguya çek"),
    pa: _t("Üç şahit de aynı şeyi anlattı: kavga, bıçak, kaçış. Gencin elbisesindeki kan da onu ele veriyor."),
    pb: _t("Şahitlerin ikisi olayı görmemiş, duyduklarını anlatıyor. Üçüncüsü itiraf etti: asıl katil başka biri; maktulün borçlu olduğu bir zorba."),
    o: [
      { side: "a", t: _t("Kısas: sanık cezasını çeksin"), k: { reaya: 2, ulema: 2 }, r: _t("Hüküm verildi. Meydanda sessizlik vardı. Maktulün ailesi taziyeyi kabul etti.") },
      { side: "b", t: _t("Delil yetersiz: sanık serbest"), k: { reaya: -1, ulema: 1 }, r: _t("Genç zincirlerinden kurtuldu; annesi yere kapandı. Maktulün kardeşi öfkeyle çıktı.") },
      { side: "m", t: _t("Diyet ödensin, kan dökülmesin"), need: ["sosyal", 30], k: { reaya: 3 }, gold: -2, r: _t("Hazine diyetin yarısını üstlendi. İki aile padişahın huzurunda el sıkıştı.") },
    ] }; },
  () => { const a = _t`Tüccar ${man()} Çelebi`, b = son(); return {
    id: "hirsiz", la: _t("Şamdan gitti, itibarım gitti. Bedesten kilitsiz kapı olur mu, padişahım?"), lb: _t("Aç olduğumu saklamam, padişahım. Ama hırsız değilim."), t: _t("Bedestende hırsızlık"), A: [a, L.esnaf()], B: [b, L.genc()], ta: 0.65,
    x: _t`Bedestenden ${a} bir genci sürükleyerek getirdi: "Dükkânımdan gümüş şamdan çaldı!" Genç ${b}: "Üç gündür ağzıma lokma girmedi; ama şamdana el sürmedim."`,
    kadi: _t("Açlıktan çalanın haddi düşer; Hazreti Ömer kıtlık yılında el kesmeyi kaldırmıştı. Ama hırsızlık sabitse ceza gerekir."),
    probe: _t("Gencin üstünü ve dükkânın çırağını sorgulat"),
    pa: _t("Şamdan gencin kuşağına sarılı bulundu. Çırak da onu dükkândan kaçarken görmüş."),
    pb: _t("Çırak itiraf etti: şamdanı kendisi alıp sattı, suçu kapıda dolaşan aç gence attı."),
    o: [
      { side: "a", t: _t("Hırsız kürek cezasına gönderilsin"), k: { esnaf: 4, reaya: -2 }, r: _t("Genç Kasımpaşa'daki kadırgalara gönderildi. Çarşı esnafı rahat bir nefes aldı.") },
      { side: "b", t: _t("Genç serbest, tüccar onu doyursun"), k: { esnaf: -3, reaya: 3, ulema: 1 }, r: _t("Tüccar dişlerini sıkarak gence bir kese akçe verdi. Kalabalık padişahın merhametini konuşuyor.") },
      { side: "m", t: _t("Borcunu dükkânda çalışarak ödesin"), need: ["sabir", 25], k: { esnaf: 2, reaya: 2 }, r: _t("Genç bir yıl tüccarın yanında çırak olacak. Belki bir zanaat öğrenir.") },
    ] }; },
  () => { const a = _t`Mütevelli ${man()} Efendi`, b = _t`Mahalleli ${man()}`; return {
    id: "vakif", t: _t("Vakıf gelirleri"), A: [a, L.imam()], B: [b, L.esnaf()], ta: 0.45,
    la: _t("Dükkânlar yandı, padişahım; vakfa ihanet etmedim."), lb: _t("Aşevinde çorba kaynamıyor, padişahım! Hakkımızı ancak siz verirsiniz."),
    x: _t`Bir imaret vakfının mahallelileri şikâyetçi: "Aşevinde artık çorba kaynamıyor, ${a} vakfın gelirini kendi konağına harcıyor." Mütevelli "Vakfın dükkânları yandı, gelir yok" diyor.`,
    kadi: _t("Vakıf mülkü dokunulmazdır; mütevelli hesap vermekle yükümlüdür."),
    probe: _t("Vakfın muhasebe defterini teftiş ettir"),
    pa: _t("Defterler doğru: dükkânlardan üçü geçen yılki yangında yanmış. Mütevelli kendi cebinden bile aşa yardım etmiş."),
    pb: _t("Defterde 'tamir' diye yazılan paralar mütevellinin yeni konağının kerestesine gitmiş."),
    o: [
      { side: "a", t: _t("Mütevelli haklı; dükkânlar hazineden onarılsın"), k: { ulema: 4, reaya: 1 }, gold: -4, r: _t("Dükkânlar onarıldı; imaretin kazanı yeniden kaynıyor.") },
      { side: "b", t: _t("Mütevelli görevden alınsın, mal vakfa dönsün"), k: { reaya: 4, ulema: -2 }, rusvet: -1, r: _t("Mütevellinin konağı satıldı, parası vakfa döndü. Ulemadan bazıları 'vakıf işine saray karıştı' diye söyleniyor.") },
      { side: "m", t: _t("Vakfı kazaskerin teftişine bağla"), need: ["siyasi", 25], k: { ulema: 2, reaya: 2 }, r: _t("Vakıf artık her yıl kazaskerin kâtiplerince denetlenecek.") },
    ] }; },
  () => { const a = son(), b = _t`${pick(TOWN)} Sancakbeyi ${man()} Bey`; return {
    id: "yolsuz", la: _t("Bu mektubu getirmek için üç gece dağdan yürüdüm, padişahım."), lb: _t("Mührü taklit etmek kolaydır, hünkârım. Yazana değil, taşıyana sorun."), t: _t("Bir ihbar"), A: [a, L.koylu()], B: [b, L.sipahi()], ta: 0.5,
    x: _t`Bir köylü elinde mühürlü bir mektupla geldi: "${b} her köyden 'ek vergi' adıyla kanunsuz para topluyor. Bu mektup onun kâhyasının eli." Sancakbeyinin adamı "İftira! Bu adam kâhyadan intikam alıyor" diyor.`,
    kadi: _t("Mektup sahte olabilir. Ama doğruysa sancakbeyinin cezası görevden alınmaktır."),
    probe: _t("Bir müfettiş gönder, köyleri dolaştır"),
    pa: _t("Müfettiş on iki köyde aynı şeyi duydu. Sancakbeyinin konağında kanunsuz toplanan paranın defteri bile çıktı."),
    pb: _t("Mektuptaki mühür sahte. İhbarcı, kâhyanın elinden tarlası alınmış biri; öç almak istemiş."),
    o: [
      { side: "a", t: _t("Sancakbeyi görevden alınsın, malı hazineye"), k: { reaya: 5, saray: -3 }, rusvet: -2, gold: 6, r: _t("Sancakbeyinin mallarına el konuldu. Taşradaki beyler bu hükmü uzun süre konuşacak.") },
      { side: "b", t: _t("İhbarcı iftiradan cezalandırılsın"), k: { reaya: -4, saray: 2 }, rusvet: 0.8, r: _t("İhbarcı zindana atıldı. Köylerde artık kimse ağzını açmayacak.") },
      { side: "m", t: _t("Sancakbeyini uyar, gözünü üstünden ayırma"), k: { saray: 1 }, rusvet: 0.3, r: _t("Sancakbeyine sert bir mektup gitti. Ne kadar işe yarayacak, belli değil.") },
    ] }; },
  () => { const a = hatun(), b = son(); return {
    id: "miras", la: _t("Çocuklarım bu gece de kapı önünde uyudu, padişahım."), lb: _t("Ağabeyimin alacaklıları kapıma dayandı. Borcu ödeyen benim, padişahım."), t: _t("Dul kadının mirası"), A: [a, L.kadin()], B: [b, L.esnaf()], ta: 0.7,
    x: _t`Dul ${a} ağlayarak huzura geldi: "Kocam öldü; kayınbiraderim ${b} evi, bağı, her şeyi aldı. Çocuklarımla sokakta kaldık." Kayınbirader "Ağabeyim borçluydu, borcunu ben ödedim" diyor.`,
    kadi: _t("Miras hukuku açıktır: dul kadının ve yetimlerin payı kimse tarafından alınamaz. Borç varsa önce o ödenir."),
    probe: _t("Kadı sicilini ve borç senetlerini getirt"),
    pa: _t("Sicilde böyle bir borç yok. Senet sonradan yazılmış; mürekkebi bile taze."),
    pb: _t("Senetler gerçek: merhum ağır borç içindeymiş, kardeşi de alacaklıları bizzat ödemiş."),
    o: [
      { side: "a", t: _t("Ev ve bağ dul kadına ve yetimlere"), k: { reaya: 4, ulema: 3 }, r: _t("Kadın evine döndü. Mahallede 'padişah yetimin hakkını gözetti' deniyor.") },
      { side: "b", t: _t("Borcu ödeyen kardeşin hakkı var"), k: { reaya: -3, esnaf: 2 }, r: _t("Mal kardeşte kaldı. Kadın yetimleriyle akrabalarının yanına sığındı.") },
      { side: "m", t: _t("Ev yetimlere, bağ borca karşılık kardeşe"), need: ["zeka", 25], k: { reaya: 2, ulema: 2 }, r: _t("Hüküm ikiye bölündü. Çocukların başını sokacak bir evi var.") },
    ] }; },
  () => { const a = _t`Papaz ${pick(ZIMMI)}`, b = _t`İmam ${man()} Efendi`, town = pick(TOWN); return {
    id: "kilise", la: _t("Yağmur ayinin ortasına yağıyor, hünkârım. Yalnız bir dam isteriz."), lb: _t("Dam derler, duvar çıkar; duvar derler, kubbe çıkar, padişahım."), t: _t("Bir kilisenin damı"), A: [a, L.papaz()], B: [b, L.imam()], ta: 0.6,
    x: _t`${town} Rum cemaatinden ${a}: "Kilisemizin damı çöktü; onarmak istiyoruz ama ${b} izin vermiyor." İmam: "Bu yeni bir yapı; eskiden burada kilise yoktu."`,
    kadi: _t("Ahidnameye göre eski kiliseler onarılabilir, yenisi yapılamaz. Mesele, yapının eski olup olmadığıdır."),
    probe: _t("Eski sayım defterlerinde kiliseyi arat"),
    pa: _t("Fatih devrinin sayımında kilise yazılı: cemaatin hakkı açık."),
    pb: _t("Eski defterlerde orada bir ahır yazılı. Cemaat yeni bir kilise yapmaya çalışıyor."),
    o: [
      { side: "a", t: _t("Onarıma izin ver"), k: { ulema: -2, esnaf: 2 }, sat: ["cizye", 5], r: _t("Cemaat damı onardı. Cizye defterlerinde o yıl tek bir kaçak yok.") },
      { side: "b", t: _t("İzin verme"), k: { ulema: 3 }, sat: ["cizye", -5], r: _t("Cemaat sessizce dağıldı. Bazı aileler Venedik adalarına göçmeyi konuşuyor.") },
      { side: "m", t: _t("Eski temeller üstünde, eski ölçüde onarılsın"), need: ["siyasi", 30], k: { ulema: 1, esnaf: 1 }, sat: ["cizye", 2], r: _t("Ne bir taş fazla ne bir taş eksik. İki taraf da hükme boyun eğdi.") },
    ] }; },
  () => { const a = _t`Muhtesib ${man()} Ağa`, b = _t`Fırıncı ${man()} Usta`; return {
    id: "narh", la: _t("Terazi yalan söylemez, hünkârım. Yirmi dirhem halkın boğazından gidiyor."), lb: _t("Ununu bana verin, ekmeği size yüz elli dirhem çıkarayım, padişahım!"), t: _t("Eksik ekmek"), A: [a, L.memur()], B: [b, L.esnaf()], ta: 0.6,
    x: _t`${a} huzura ${b} ile birlikte geldi: "Narhta yüz dirhem yazan ekmeği seksen dirhem çıkarıyor." Fırıncı: "Un pahalandı, narh eski kaldı; yüz dirhemi bu fiyata çıkarırsam batarım."`,
    kadi: _t("Narha uymayan cezalandırılır. Ama narh piyasadan kopmuşsa onu da kadılar düzeltmelidir."),
    probe: _t("Un kapanındaki fiyatları sordur"),
    pa: _t("Unun fiyatı değişmemiş. Fırıncı hamura kepek katıp gramajı da düşürüyormuş."),
    pb: _t("Un kapanında un gerçekten yarı yarıya pahalanmış. Narh altı ay önceki fiyata göre yazılmış."),
    o: [
      { side: "a", t: _t("Fırıncı cezalansın, dükkânı kapansın"), k: { reaya: 3, esnaf: -3 }, r: _t("Fırının önünde fırıncı falakaya yatırıldı. Ertesi gün bütün fırınlarda ekmek tam tartıldı.") },
      { side: "b", t: _t("Narh yeniden yazılsın"), k: { esnaf: 4, reaya: -1 }, r: _t("Ekmeğin fiyatı biraz arttı ama fırınlar kapanmadı. Esnaf narhın düzeltilmesine sevindi.") },
      { side: "m", t: _t("Hazine un kapanına buğday versin"), k: { reaya: 3, esnaf: 2 }, gold: -5, r: _t("Hazinenin buğdayı un kapanına indi. Ekmek tam tartıda, eski fiyatta.") },
    ] }; },
  () => { const a = _t`Bakkal ${man()}`, b = _t`Yeniçeri ${man()} Beşe`; return {
    id: "zorba", la: _t("Kolum kırıldı, padişahım; korkarım yarın dükkânım da kırılır."), lb: _t("Sefere giden biziz, hünkârım. Hileli teraziyi bir de bizden mi çekeceğiz?"), t: _t("Çarşıda yeniçeri"), A: [a, L.esnaf()], B: [b, L.nefer()], ta: 0.65,
    x: _t`${a} kolu sargılı geldi: "${b} dükkânımdan mal alıp para vermedi; isteyince de dövdü." Yeniçeri omuz silkiyor: "Bakkal hileli terazi kullanıyor; ben sadece hakkımı aldım."`,
    kadi: _t("Kul taifesi de kanuna tabidir; ama yeniçeriyi cezalandırmak ağasının işidir."),
    probe: _t("Çarşıdaki komşu dükkânları ve teraziyi yoklat"),
    pa: _t("Terazi doğru çıktı. Komşu esnaf da aynı yeniçerinin haftalardır çarşıyı haraca bağladığını anlattı."),
    pb: _t("Bakkalın terazisinin altına kurşun yapıştırılmış. Yeniçeri gerçekten aldatılmış; ama yine de dövmüş."),
    o: [
      { side: "a", t: _t("Yeniçeri ağasına teslim et, cezası verilsin"), k: { esnaf: 5, asker: -4 }, disiplin: 1.5, r: _t("Yeniçeri falakaya yatırıldı. Ocakta bazıları söyleniyor; çarşı ise rahat.") },
      { side: "b", t: _t("Hileli terazi asıl suç; bakkal cezalansın"), k: { esnaf: -4, asker: 4 }, disiplin: -1, r: _t("Bakkalın dükkânı mühürlendi. Yeniçeriler çarşıda yine kasılarak yürüyor.") },
      { side: "m", t: _t("İkisi de suçlu: biri teraziden, biri sopadan"), need: ["gozlem", 30], k: { esnaf: 1, asker: 1 }, disiplin: 0.8, r: _t("İkisi de cezasını aldı. Çarşıda 'padişahın gözünden kaçmıyor' diye konuşuluyor.") },
    ] }; },
  () => { const a = son(), n = pick(ZIMMI), b = _t`Sarraf ${n}`; return {
    id: "tefeci", la: _t("On altın aldım, kırk altın oldu. Bu nasıl hesaptır, padişahım?"), lb: _t("İmzası var, şahidi var. Senedi yırtarsanız kim kime borç verir, hünkârım?"), t: _t("Faiz borcu"), A: [a, L.koylu()], B: [b, L.sarraf()], ta: 0.55,
    x: _t`Köylü ${a} ağlıyor: "Galata sarrafı ${n} on altın borç verdi; iki yılda borç kırka çıktı, şimdi tarlama el koyacak." Sarraf senedi gösteriyor: "Şeriata uygun; kadının önünde yazıldı."`,
    kadi: _t("Kanun yüzde on beşe kadar faize izin verir. Fazlası yasaktır, geçersizdir."),
    probe: _t("Senedi ve hesabı kâtiplere yeniden yaptır"),
    pa: _t("Hesap açık: yıllık yüzde altmış faiz işletilmiş. Kanunun dört katı."),
    pb: _t("Hesap kanuna uygun. Köylü aldığı borcu iki kez daha yenilemiş; borç bundan büyümüş."),
    o: [
      { side: "a", t: _t("Kanun dışı faiz silinsin"), k: { reaya: 5, esnaf: -3 }, r: _t("Senet yeniden yazıldı; köylü tarlasını kurtardı. Galata'da sarraflar suratını astı.") },
      { side: "b", t: _t("Senet geçerli; borç ödenecek"), k: { reaya: -4, esnaf: 3 }, r: _t("Tarla sarrafa geçti. Köylü artık o tarlada ırgat.") },
      { side: "m", t: _t("Borcu hazine üstlensin, taksitle alsın"), k: { reaya: 3, esnaf: 1 }, gold: -3, r: _t("Hazine sarrafa ödedi; köylü borcunu hazineye beş yılda ödeyecek.") },
    ] }; },
  () => { const a = son(), b = _t`Kadı ${man()} Efendi`, town = pick(TOWN); return {
    id: "kadi", la: _t("Kadının kapısında önce kese sorulur, sonra dava, padişahım."), lb: _t("Görevden aldığım vekil iftira atıyor, hünkârım. Hükümlerim defterde durur."), t: _t("Kadıdan şikâyet"), A: [a, L.koylu()], B: [b, L.kadi()], ta: 0.5,
    x: _t`${town} kazasından gelen köylüler toplu dilekçe verdi: "${b} rüşvetsiz hüküm vermiyor. Parası olan haklı çıkıyor." Kadı "Beni görevden alınan vekilim karalıyor" diyor.`,
    kadi: _t("Bir kadıyı görevden almak ulemanın gücüne dokunur. Ama rüşvet sabitse onu korumak bütün kadıları kirletir."),
    probe: _t("Gizlice bir müfettiş gönder, sicilleri incele"),
    pa: _t("Sicillerde aynı davada iki ayrı hüküm, araya sıkıştırılmış satırlar… Kadının hizmetkârı da rüşvet keselerini itiraf etti."),
    pb: _t("Sicil temiz. Dilekçeyi yazdıran görevden alınmış vekil; köylülere 'kadıyı şikâyet edin, vergi düşer' demiş."),
    o: [
      { side: "a", t: _t("Kadı görevden alınsın, sicil yeniden görülsün"), k: { reaya: 5, ulema: -3 }, rusvet: -2, r: _t("Kadı görevden alındı. Yerine gönderilen genç kadı ilk hafta otuz dava gördü.") },
      { side: "b", t: _t("Kadıya güvenim tam; şikâyet reddedildi"), k: { reaya: -3, ulema: 3 }, rusvet: 0.6, r: _t("Köylüler eli boş döndü. Kadı efendi sarayın arkasında olduğunu artık biliyor.") },
      { side: "m", t: _t("Kadının yerini değiştir, soruşturma sürsün"), need: ["siyasi", 25], k: { reaya: 2, ulema: 1 }, rusvet: -0.5, r: _t("Kadı başka bir kazaya gönderildi. Müfettişler işini bitirince karar verilecek.") },
    ] }; },
  () => { const a = _t`${pick(TOWN)} Aşağı Köyü kethüdası ${man()}`, b = _t`Değirmenci ${man()}`; return {
    id: "su", la: _t("Bostanda kabak kurudu, çocuklar suyu iki saat uzaktan taşıyor, padişahım."), lb: _t("Değirmen dönmezse onların buğdayını kim öğütecek, padişahım?"), t: _t("Su hakkı"), A: [a, L.koylu()], B: [b, L.esnaf()], ta: 0.55,
    x: _t`${a} şikâyetçi: "${b} dereye bent çekti, değirmenine su topluyor. Aşağıdaki bostanlarımız kurudu." Değirmenci "Bent atamdan kalma; köylüler suyu israf ediyor" diyor.`,
    kadi: _t("Su, eskiden nasıl paylaşılıyorsa öyle paylaşılır. Yeni bent eski hakkı bozamaz; ama eski bendi kimse yıkamaz."),
    probe: _t("Köyün yaşlılarını ve eski belgeleri getirt"),
    pa: _t("Yaşlılar tek ağızdan söyledi: bent geçen yıl yükseltilmiş. Eski belgede suyun yarısı aşağı köyün."),
    pb: _t("Belge bulundu: bent yüz yıllık, değirmenin hakkı yazılı. Köylüler suyu kendi aralarında kavga edip harcamış."),
    o: [
      { side: "a", t: _t("Bent eski yüksekliğine indirilsin"), k: { reaya: 6, esnaf: -2 }, r: _t("Mimarlar gidip bendi ölçtü, fazlası söküldü. Su aşağı köye yeniden aktı.") },
      { side: "b", t: _t("Bent eskidir; değirmencinin hakkı"), k: { reaya: -4, esnaf: 3 }, r: _t("Değirmenci belgeyi göğsüne bastı. Köylüler başları önde döndü.") },
      { side: "m", t: _t("Su günlere bölünsün, nöbetle kullanılsın"), need: ["zeka", 30], k: { reaya: 3, esnaf: 1 }, r: _t("Kadı bir su nöbeti defteri yazdı: üç gün değirmene, dört gün bostanlara.") },
    ] }; },
  () => { const a = _t`Tüccar ${man()} Çelebi`, b = _t`Derbentçi ${man()} Ağa`; return {
    id: "derbent", la: _t("Yolu koruyan yolu keserse, kervan kime sığınsın, padişahım?"), lb: _t("Geçitte iki adam gömdüm, hünkârım. Tüccarın saydığı akçeyi ben kanla saydım."), t: _t("Geçitte haraç"), A: [a, L.sarraf()], B: [b, L.sipahi()], ta: 0.6,
    x: _t`Halep'ten gelen ${a} anlatıyor: "Toroslardaki geçitte ${b} kanunda olmayan bir 'yol akçesi' istedi, vermeyince yükümü bir gece alıkoydu." Derbentçi "Eşkıya yolu kesiyor; muhafızların parasını kim verecek?" diyor.`,
    kadi: _t("Derbentçi yolu korur, karşılığında vergiden muaf olur. Kervandan para almak ona yasaktır."),
    probe: _t("Kervandaki öbür tüccarları ve sancakbeyinin mektubunu getirt"),
    pa: _t("Öbür tüccarlar da aynı şeyi anlattı: derbentçi her kervandan para alıyor, eşkıyayla da iş birliği yapıyormuş."),
    pb: _t("Sancakbeyi yazmış: o ay geçitte gerçekten eşkıya baskını olmuş, derbentçi iki adamını kaybetmiş. Tüccar korumanın bedelini vermek istememiş."),
    o: [
      { side: "a", t: _t("Derbentçi görevden alınsın, alınan geri verilsin"), k: { esnaf: 6, asker: -2 }, rusvet: -1, r: _t("Derbentçinin muafiyeti kaldırıldı. Kervancılar haberi Halep'ten Bursa'ya taşıdı.") },
      { side: "b", t: _t("Derbentçi yolu korudu; tüccar ödesin"), k: { esnaf: -4, asker: 2 }, r: _t("Tüccar parayı saydı, yüzü kıpkırmızı. Derbentçi selam verip çıktı.") },
      { side: "m", t: _t("Geçide hazineden muhafız ücreti bağlansın"), gold: -3, k: { esnaf: 3, asker: 2 }, r: _t("Derbentçilere hazineden ücret bağlandı; artık kervandan tek akçe alamayacaklar.") },
    ] }; },
  () => { const a = _t`Kalfa ${man()}`, b = _t`Kazancı ${man()} Usta`; return {
    id: "gedik", la: _t("On iki yıl çekiç salladım, padişahım. Elim onun elinden aşağı kalmaz."), lb: _t("Çürük kazan can yakar, padişahım. Acele eden kalfa, usta olmaz."), t: _t("Ustalık hakkı"), A: [a, L.genc()], B: [b, L.esnaf()], ta: 0.5,
    x: _t`Kazancılar çarşısından ${a} huzurda: "On iki yıldır ${b} yanında çalışırım. Ustalık icazetimi vermiyor, dükkân açmamı engelliyor." Usta "Eli daha olgun değil; lonca kanunu böyle" diyor.`,
    kadi: _t("Ustalığı lonca ihtiyarları verir. Ama usta, kalfasını haksız yere tutarsa kethüda ona hesap sorar."),
    probe: _t("Kalfanın yaptığı bir kazanı lonca ihtiyarlarına muayene ettir"),
    pa: _t("İhtiyarlar kazanı evirip çevirdi: kusursuz. Ustanın, kalfayı ucuz işçi olarak elde tutmak istediği anlaşıldı."),
    pb: _t("İhtiyarlar kazanın lehimini kırdı: içi çürük. Kalfa sabırsız; usta haklı."),
    o: [
      { side: "a", t: _t("Kalfaya icazet verilsin"), k: { esnaf: 3, reaya: 2 }, r: _t("Kalfanın beline peştamal bağlandı. Çarşıya yeni bir dükkân açıldı.") },
      { side: "b", t: _t("Lonca kanunu sürer; kalfa beklesin"), k: { esnaf: 2, reaya: -2 }, r: _t("Kalfa başını eğdi. Usta onu yine örsün başına gönderdi.") },
      { side: "m", t: _t("Bir yıl sonra ihtiyarlar yeniden sınasın"), need: ["zeka", 25], k: { esnaf: 2, reaya: 1 }, r: _t("Hüküm deftere geçti: bir yıl sonra kalfa yeniden sınanacak.") },
    ] }; },
  () => { const a = son(), b = _t`Ev sahibi ${man()} Ağa`; return {
    id: "define", la: _t("Kazmayı ben vurdum, küpü ben buldum, padişahım."), lb: _t("Toprak benim, padişahım; altındaki de benimdir."), t: _t("Kuyudan çıkan küp"), A: [a, L.koylu()], B: [b, L.memur()], ta: 0.5,
    x: _t`Kuyucu ${a}, ${b} için kuyu kazarken bir küp altın buldu. İkisi de "benim" diyor. Küp huzurda, ağzı mühürlü.`,
    kadi: _t("Eski define bulanındır, beşte biri hazineye düşer. Ama evin kendi emanetiyse sahibine döner."),
    probe: _t("Küpteki paraları darphane defteriyle karşılaştırt"),
    pa: _t("Paralar Bizans'tan kalma. Ev sahibinin ailesi oraya yüz yıl sonra yerleşmiş."),
    pb: _t("Paralar on yıllık. Ev sahibinin babası onları yangın korkusuyla gömmüş; defterde kaydı var."),
    o: [
      { side: "a", t: _t("Küp kuyucunun, beşte biri hazinenin"), k: { reaya: 5 }, gold: 4, r: _t("Kuyucu küpü kucağına aldı, sevincinden kazmasını unuttu.") },
      { side: "b", t: _t("Küp ev sahibine dönsün"), k: { reaya: -3, saray: 3 }, r: _t("Ev sahibi küpü sardırıp götürdü. Kuyucuya gündeliği kaldı.") },
      { side: "m", t: _t("Altın ikiye bölünsün"), need: ["zeka", 25], k: { reaya: 2, saray: 1 }, r: _t("Altınlar huzurda tek tek sayıldı. İkisi de gülerek çıktı.") },
    ] }; },
  () => { const a = _t`Sipahi ${man()} Bey`, b = _t`Cambaz ${man()}`; return {
    id: "at", la: _t("Yavruyken elimle süt içirdim, padişahım. Sesimi tanır."), lb: _t("Parasını saydım, atı aldım, padişahım. Pazar pazardır."), t: _t("Çalınan doru at"), A: [a, L.sipahi()], B: [b, L.esnaf()], ta: 0.6,
    x: _t`${a} at pazarında kendi doru atını gördü: "Geçen kış ahırımdan çalındı!" At satan ${b} ise atı Edirne'den aldığını söylüyor.`,
    kadi: _t("Çalınan mal kimin elinde bulunursa bulunsun sahibine döner. Ama sahiplik ispat ister."),
    probe: _t("Pazardaki üç seyisi ayrı ayrı dinle"),
    pa: _t("Seyisler atın sağrısındaki eski damgayı tanıdı: sipahinin damgası, üstü boyayla örtülmüş."),
    pb: _t("Seyisler atı Edirne'de tay iken görmüş. Sipahinin atı başka; benzerlik onu yanıltmış."),
    o: [
      { side: "a", t: _t("At sipahiye geri verilsin"), k: { asker: 5, esnaf: -3 }, r: _t("Sipahi ıslık çaldı, at başını kaldırdı. Avludakiler gülümsedi.") },
      { side: "b", t: _t("At cambazda kalsın"), k: { asker: -4, esnaf: 3 }, r: _t("Cambaz yuları çekti. Sipahi atın arkasından uzun uzun baktı.") },
      { side: "m", t: _t("Has ahırdan sipahiye bir at verilsin"), k: { asker: 3, esnaf: 2 }, gold: -3, r: _t("Has ahırın kapısı açıldı. Sipahi bu kez kır bir atla döndü.") },
    ] }; },
  () => { const a = hatun(), b = hatun(); return {
    id: "cocuk", la: _t("Gece ağladığında adımı söyler, padişahım. Başka delilim yok."), lb: _t("Beşiği hâlâ evimde duruyor, padişahım. Üç yıldır onu ararım."), t: _t("İki ana, bir çocuk"), A: [a, L.kadin()], B: [b, { ...L.kadin(), robe: "#2a5a52", trim: "#d8b45a" }], ta: 0.5,
    x: _t`Üç yıl önceki yangında kaybolan bir çocuk bulundu. ${a} onu büyütmüş; ${b} "O benim oğlum" diyor. Çocuk ikisinin arasında duruyor.`,
    kadi: _t("Nesep şahitle sabit olur. Ama çocuğun yararı her iki kadının hakkından önce gelir."),
    probe: _t("Yangın gecesinin şahitlerini dinle"),
    pa: _t("Ebe yemin etti: çocuk, onu büyüten kadının kendi oğlu. Öbür kadının oğlu o gece kurtulamamış."),
    pb: _t("Tulumbacı anlattı: çocuğu yanan evden kendisi çıkarmış. Ev, onu üç yıldır arayan kadınınmış."),
    o: [
      { side: "a", t: _t("Çocuk büyüten kadında kalsın"), k: { reaya: 4 }, r: _t("Çocuk koşup kadının eteğine sarıldı. Öbürü yüzünü örttü.") },
      { side: "b", t: _t("Çocuk onu arayan anaya verilsin"), k: { reaya: 1, ulema: 3 }, r: _t("Kadın diz çöküp oğlunun yüzünü iki eline aldı. Divan sustu.") },
      { side: "m", t: _t("İki kadın aynı mahalleye yerleşsin, çocuk ikisini de görsün"), need: ["sosyal", 25], k: { reaya: 5, ulema: 1 }, gold: -2, r: _t("Yan yana iki ev verildi. Çocuğun artık iki kapısı var.") },
    ] }; },
  () => { const a = _t`Tüccar ${man()} Çelebi`, b = _t`Reis ${man()}`; return {
    id: "gemi", la: _t("Gemi sağlam, tayfa sağlam; yalnız benim ipeğim boğulmuş, padişahım!"), lb: _t("Ya yük gidecekti ya otuz can, padişahım. Yükü seçtim."), t: _t("Denize atılan yük"), A: [a, L.sarraf()], B: [b, L.nefer()], ta: 0.45,
    x: _t`${a} ipek yüklü denklerini gemiyle yolladı; gemi boş geldi. ${b} "Fırtınada yükü denize attık" diyor. Limandan yırtılmış bir mektup çıktı.`,
    kadi: _t("Can kurtarmak için atılan yük tazmin edilmez, zarar bütün yük sahiplerine bölünür. Fırtına yoksa reis öder."),
    probe: _t("Yırtık mektubu birleştirt"),
    pa: _t("Mektup reisin elinden: ipekleri Sakız'da bir tüccara satmış, fiyatını bile yazmış."),
    pb: _t("Mektup Sakız kadısından: o gece limanda üç gemi batmış. Reisin gemisi mucizeyle kurtulmuş."),
    o: [
      { side: "a", t: _t("Reis ipeğin bedelini ödesin"), k: { esnaf: 5, asker: -2 }, r: _t("Reis gemisini rehin bıraktı. Tüccar sandığını doldurup çıktı.") },
      { side: "b", t: _t("Reis canı kurtardı; borcu yok"), k: { esnaf: -4, asker: 3 }, r: _t("Tayfa kapıda reisi omzuna aldı. Tüccar defterine kara bir satır çekti.") },
      { side: "m", t: _t("Zarar bütün yük sahiplerine bölünsün"), need: ["siyasi", 25], k: { esnaf: 2, asker: 1 }, r: _t("Her tüccara küçük bir pay düştü. Kimse batmadı.") },
    ] }; },
  () => { const a = hatun(), b = _t`Kuyumcu ${man()} Usta`; return {
    id: "tas", la: _t("Anamın yüzüğünü bıraktım, cam parçası aldım, padişahım."), lb: _t("Ne getirdiyse onu verdim, padişahım. Anası da aldanmış olabilir."), t: _t("Sahte yakut"), A: [a, L.kadin()], B: [b, L.esnaf()], ta: 0.55,
    x: _t`${a} ana yadigârı yakut yüzüğünü tamire bıraktı. Geri alınca taşın rengi donuk geldi. ${b} "Taş aynı taş" diyor.`,
    kadi: _t("Emanete ihanet eden iki katını öder. Ama iftira atan da özür borçludur."),
    probe: _t("Taşı hassas terazide tarttır"),
    pa: _t("Taş gerçek bir yakuttan hafif çıktı: boyalı cam. Asıl yakut kuyumcunun çekmecesinde bulundu."),
    pb: _t("Tartı, eski mehir kaydındaki ağırlıkla birebir. Taş baştan beri aynı taşmış."),
    o: [
      { side: "a", t: _t("Kuyumcu yakutu ve bedelini versin"), k: { reaya: 4, esnaf: -2 }, r: _t("Kadın yüzüğü parmağına taktı. Kuyumcunun dükkânı bir ay kapalı kaldı.") },
      { side: "b", t: _t("Kuyumcu temiz; dava düşsün"), k: { reaya: -2, esnaf: 4 }, r: _t("Kuyumcu yüzüğü bedava parlatıp geri verdi.") },
      { side: "m", t: _t("Kuyumcular artık her taşı tartıp yazsın"), need: ["gozlem", 25], k: { reaya: 2, esnaf: 1 }, r: _t("Çarşıya tartı defteri geldi. Kimse kimsenin taşına söz edemiyor.") },
    ] }; },
  () => { const a = _t`${pick(TOWN)} Kethüdası ${man()}`, b = _t`Kalfa ${man()} Ağa`; return {
    id: "kopru", la: _t("Köprü değil kum kalesiymiş, padişahım. İlk selde gitti."), lb: _t("Taşı keseri suçlamayın, padişahım. O sel dağı bile yerinden oynattı."), t: _t("Yıkılan köprü"), A: [a, L.koylu()], B: [b, L.memur()], ta: 0.55,
    x: _t`Hazine parasıyla yapılan taş köprü bir yılda çöktü. ${a} "Malzemeden çalındı" diyor. ${b} suçu sele atıyor.`,
    kadi: _t("Yapan ustası kusurluysa zararı öder. Âfet ise kimseden sorulmaz."),
    probe: _t("İnşaatın masraf defterini incele"),
    pa: _t("Defterde yüz araba taş yazılı, ocaktan kırk araba çıkmış. Harca da kireç yerine çamur katılmış."),
    pb: _t("Defter tertemiz. Köylüler o yıl selin değirmenleri de götürdüğünü söylüyor."),
    o: [
      { side: "a", t: _t("Kalfa köprüyü kendi kesesinden yapsın"), k: { reaya: 5, saray: -2 }, rusvet: -1, r: _t("Kalfa kolları sıvadı. Bu kez her taşı köylüler saydı.") },
      { side: "b", t: _t("Suç selin; köprüyü hazine yapsın"), k: { reaya: 2, saray: 2 }, gold: -5, r: _t("Yeni köprünün ayakları daha geniş atıldı.") },
      { side: "m", t: _t("Mimarbaşı gitsin, iki taraf birlikte çalışsın"), need: ["sabir", 25], k: { reaya: 3 }, r: _t("Köylü taş taşıdı, kalfa ördü. Köprüye iki adın da yazılması istendi.") },
    ] }; },
];

// ---------- sahne
let seq = 0;
function setParty(cs) {
  const n = ++seq; cs.ia = "dv" + n + "a"; cs.ib = "dv" + n + "b";
  EXTRA_LOOKS[cs.ia] = cs.A[1]; EXTRA_LOOKS[cs.ib] = cs.B[1];
  WHO_NAME[cs.ia] = cs.A[0]; WHO_NAME[cs.ib] = cs.B[0];
}
function verdict(g, cs, o, known) {
  const C = g.court, A = ensureAdl(g), now = monthIdx(g);
  const right = o.side === cs.truth;
  const d = o.side === "m" ? (o.need ? 3 : 1) : known ? (right ? 6 : -8) : (right ? 3 : -4);
  A.v = clamp(A.v + d, 0, 100);
  for (const k in o.k || {}) A.mod[k] = clamp((A.mod[k] || 0) + o.k[k], -30, 30);
  if (o.gold > 0) g.c.osm.gold += scaledCost(g, o.gold);   // giderler seçimin bedeli olarak düşülür
  if (o.rusvet) C.rusvet = clamp(C.rusvet + o.rusvet, 0, 100);
  if (o.disiplin) C.disiplin = clamp(C.disiplin + o.disiplin, 0, 100);
  if (o.sat) C.sat[o.sat[0]] = clamp(C.sat[o.sat[0]] + o.sat[1], 0, 100);
  A.n++; A.log.unshift({ i: now, t: cs.t, v: o.t, d, known: !!known || o.side === "m" }); A.log = A.log.slice(0, 8);
  let tail;
  if (o.side === "m") tail = _t("Orta yolu buldun. Adalet terazisi biraz doğruldu.");
  else if (known) tail = right ? _t("Gerçeği bilerek hükmettin. Adalet terazisi doğruldu.") : _t("Gerçeği bildiğin hâlde öbür tarafı tuttun. Bunu duyan herkes hükümlerine artık şüpheyle bakacak.");
  else { tail = _t("Hükmün doğru muydu? Belki bir gün öğrenirsin."); (A.pend || (A.pend = [])).push({ at: now + 3 + Math.floor(rnd(0, 4)), i: now, t: cs.t, right, x: cs.truth === "a" ? cs.pa : cs.pb }); }
  return { text: o.r + "\n\n" + tail };
}
const optList = (g, cs, known) => cs.o.map(o => ({ t: o.t, need: o.need, vezir: known && o.side === cs.truth, cost: o.gold && o.gold < 0 ? -o.gold : 0, fx: g => verdict(g, cs, o, known) }));
export const davaSecim = (g, cs) => [...cs.o.map((o, i) => ({ ...optList(g, cs, true)[i], dava: o.side })), { ...reject(), dava: "kadi" }];   // dava.js
const reject = () => ({ t: _t("Davayı kadıya havale et"), fx: g => { const A = ensureAdl(g); A.v = clamp(A.v - 1, 0, 100); g.court.rusvet = clamp(g.court.rusvet + 0.5, 0, 100); return _t("Taraflar kadının kapısına gönderildi. Orada kimin kesesi ağırsa onun sözü geçer, derler."); } });

export function mezalimScene(g) {
  const A = ensureAdl(g); if (!A) return null;
  const seen = A.seen || (A.seen = {});
  const pool = CASES.map(f => f).sort(() => Math.random() - 0.5);
  let cs = pool[0]();
  for (const f of pool) { const c = f(); if (!seen[c.id] || monthIdx(g) - seen[c.id] > 24) { cs = c; break; } }
  seen[cs.id] = monthIdx(g);
  cs.truth = roll(cs.ta) ? "a" : "b";
  setParty(cs);
  A.last = monthIdx(g);
  const chance = clamp(0.42 + T(g, "gozlem") / 140 + T(g, "zeka") / 400, 0.3, 0.93);
  const known = { bg: "divan", t: cs.t, who: [cs.ia, cs.ib, "kazasker"], x: cs.truth === "a" ? cs.pa : cs.pb, adv: [["kazasker", cs.kadi]], ch: optList(g, cs, true) };
  const fog = { bg: "divan", t: cs.t, who: [cs.ia, cs.ib, "kazasker"], x: _t("Şahitler birbirini tutmadı, defterler eksik çıktı. Gerçek bulanık kaldı; hükmü yine de sen vereceksin."), adv: [["kazasker", cs.kadi]], ch: [...optList(g, cs, false), reject()] };
  return {
    bg: "divan", t: _t("Adalet Divanı: ") + cs.t, who: [cs.ia, cs.ib, "kazasker"], mezalim: 1, dava: cs,
    x: cs.x, adv: [[cs.ia, cs.la || _t("Hakkımı ancak padişahım verir!")], [cs.ib, cs.lb || _t("Padişahım, ben kanuna uydum.")], ["kazasker", cs.kadi]],
    ch: [
      { t: cs.probe, chance, main: true, delil: cs.id, fx: (g, ok) => ({ text: ok ? _t("Bostancılar ve kâtipler işe koyuldu. Akşama doğru sonuç geldi.") : _t("Bostancılar ve kâtipler bütün gün uğraştı…"), next: ok ? known : fog }) },
      ...optList(g, cs, false), reject(),
    ] };
}

// ---------- halkın ayağa kalkması (zalim padişah)
function crowdScene(g) {
  return { bg: "divan", t: _t("Saray kapısında kalabalık"), who: ["bostanci", "kazasker"],
    x: _t("Saltanat Kapısı'nın önünde yüzlerce kişi toplandı. Ellerinde dilekçeler, ağızlarında tek söz: \"Zulme son!\" Bostancıbaşı emir bekliyor."),
    adv: [["bostanci", _t("Bir emrinizle meydanı boşaltırız, padişahım.")], ["kazasker", _t("Halkın feryadı arşa çıkar. Dinlemek, susturmaktan ucuzdur.")]],
    ch: [
      { t: _t("Kapıyı aç, dilekçeleri bizzat topla"), fx: g => { const A = ensureAdl(g); A.v = clamp(A.v + 6, 0, 100); A.mod.reaya = clamp(A.mod.reaya + 6, -30, 30); fx.unrest(g, -0.03); return _t("Bütün gün kapıda durdun. Yüzlerce dilekçe kâtiplere dağıtıldı. Kalabalık dualarla dağıldı."); } },
      { t: _t("Bostancılar meydanı boşaltsın"), fx: g => { const A = ensureAdl(g); A.v = clamp(A.v - 4, 0, 100); A.mod.reaya = clamp(A.mod.reaya - 8, -30, 30); A.mod.asker = clamp(A.mod.asker + 3, -30, 30); fx.unrest(g, 0.05, 8); return _t("Sopalar indi, kalabalık dağıldı. Ama İstanbul'un mahallelerinde öfke birikiyor."); } },
    ] };
}

// ---------- aylık işleyiş
export function adaletMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return;
  const A = ensureAdl(g), now = monthIdx(g), K = A.k, M = A.mod;
  const avg = (...ks) => ks.reduce((s, k) => s + (C.sat[k] == null ? 60 : C.sat[k]), 0) / ks.length;
  const pashas = alivePashas(g), sadAvg = pashas.length ? pashas.reduce((s, id) => s + C.p[id].sad, 0) / pashas.length : 55;
  const bc = id => { let n = 0; for (const p in C.bld) if (g.owner[p] === "osm" && C.bld[p][id]) n += C.bld[p][id]; return n; };
  const unrest = g.c.osm.unrest || 0, broke = g.c.osm.gold < 0;
  const tgt = {
    reaya: avg("tarim", "cizye") * 0.5 + A.v * 0.3 + 12 - unrest * 50,
    esnaf: avg("ticaret", "zanaat", "gumruk") * 0.55 + A.v * 0.2 + 14 - (broke ? 12 : 0),
    ulema: 30 + Math.min(24, bc("cami") * 3 + bc("medrese") * 4) + A.v * 0.25 - (C.flags.rasathane ? 4 : 0),
    asker: C.disiplin * 0.6 + 24 - (broke ? 22 : 0),
    saray: sadAvg * 0.75 + 12 + (C.pol.saray === "satafat" ? 10 : C.pol.saray === "tasarruf" ? -10 : 0),
  };
  for (const [k] of LAYERS) {
    K[k] = clamp(K[k] + (clamp(tgt[k] + M[k], 0, 100) - K[k]) * 0.15, 0, 100);
    M[k] *= 0.93;
  }
  // katmanların etkisi
  if (K.reaya < 25) fx.unrest(g, 0.008, 3); else if (K.reaya > 75) fx.unrest(g, -0.004);
  if (K.esnaf < 25) g.c.osm.gold -= Math.round(incomeBase(g, "osm") * 0.03); else if (K.esnaf > 75) g.c.osm.gold += Math.round(incomeBase(g, "osm") * 0.02);
  if (K.ulema < 25) C.nizam -= 0.12; else if (K.ulema > 75) C.nizam += 0.05;
  if (K.asker < 25) C.disiplin = clamp(C.disiplin - 0.3, 0, 100); else if (K.asker > 75) C.disiplin = clamp(C.disiplin + 0.15, 0, 100);
  if (K.saray < 25) C.plot = (C.plot || 0) + 1; else if (K.saray > 75 && C.plot > 0) C.plot = Math.max(0, C.plot - 0.5);
  // adalet: aynı zamanda nizamın direği
  A.v = clamp(A.v + (50 - A.v) * 0.004 - (C.rusvet > 60 ? 0.15 : 0), 0, 100);
  C.nizam = clamp(C.nizam + (A.v - 50) / 1500, 0, 100);
  if (A.v < 35) C.rusvet = clamp(C.rusvet + 0.08, 0, 100);
  // bulanık kalan hükümlerin gerçeği aylar sonra ortaya çıkar
  for (const P of (A.pend || []).filter(P => P.at <= now).slice(0, 1)) {
    A.pend = A.pend.filter(x => x !== P);
    const d = P.right ? 2 : -3; A.v = clamp(A.v + d, 0, 100); if (P.right) { grow(g, "zeka", 0.8); grow(g, "gozlem", 0.5); } else grow(g, "sabir", 0.4);
    const e = A.log.find(e => e.i === P.i && e.t === P.t && !e.known); if (e) { e.known = true; e.d = d; }
    g.log.push({ y: g.y, m: g.m, t: _t("Gerçek ortaya çıktı: ") + P.t, x: P.x + "\n\n" + (P.right ? _t("Hükmün doğruymuş. Halk \"padişah gerçeği sezdi\" diyor.") : _t("Hükmün yanlışmış. Haksızlığa uğrayan taraf yeniden dilekçe yazdı; çarşıda söylenti dolaşıyor.")) });
  }
  // lakap
  const t = A.v >= 80 ? "adil" : A.v <= 20 ? "zalim" : A.title === "adil" && A.v >= 72 ? "adil" : A.title === "zalim" && A.v <= 28 ? "zalim" : null;
  if (t !== A.title) {
    A.title = t;
    if (t === "adil") fx.pres(g, 5);
    if (t) g.log.push({ y: g.y, m: g.m, t: t === "adil" ? _t("\"Adil padişah\"") : _t("\"Zalim\" diyorlar"), x: t === "adil" ? _t("Mahallelerde, kahvelerde, köy meydanlarında senin için \"adil padişah\" deniyor.") : _t("Halk arasında senin için \"zalim\" denmeye başlandı. Hükümlerin korku salıyor, güven değil."), k: "hukumdar", who: ["osm"] });
  }
  if (A.title === "zalim" && roll(0.07) && !(A.crowdAt && now - A.crowdAt < 10)) { A.crowdAt = now; R.events.push({ court: crowdScene(g) }); return; }
  // sıradaki mezalim divanı: ay başında en çok bir sahne daha
  const courtEvs = R.events.filter(e => e.court).length;
  const seferde = g.armies.some(a => a.o === g.player && a.gen === "sultan");   // padişah ordudaysa divan dönüşü bekler
  if (now >= A.next && courtEvs < 2 && !seferde && !(C.el && C.el.oto.halk)) {   // kazaskere vekâlet verildiyse dava kendiliğinden gelmez (vekil.js)
    const sc = mezalimScene(g);
    A.next = now + 12 + Math.floor(rnd(0, 7));   // davalara kadılar bakar; padişahın önüne yılda bir gelir (2.63)
    if (sc) R.events.push({ court: sc });
  }
}
// kadı teftişi: yılda bir, rüşveti azaltır; kadılar ve saray çevresi hoşnut olmaz
export const teftisCost = g => scaledCost(g, 8);
export function teftisLock(g) { const A = ensureAdl(g); if (A.teftis != null && monthIdx(g) - A.teftis < 12) return _t`Son teftişten bu yana bir yıl geçmedi (${12 - (monthIdx(g) - A.teftis)} ay).`; if (g.c.osm.gold < teftisCost(g)) return _t("Hazine yetmiyor."); return null; }
export function teftis(g) {
  const lock = teftisLock(g); if (lock) return { err: lock };
  const A = ensureAdl(g), C = g.court; g.c.osm.gold -= teftisCost(g); A.teftis = monthIdx(g);
  const n = 2 + Math.floor(rnd(0, 4)), cut = 6 + n * 2;
  C.rusvet = clamp(C.rusvet - cut, 0, 100); A.v = clamp(A.v + 2, 0, 100); grow(g, "gozlem", 0.6);
  A.mod.reaya = clamp(A.mod.reaya + 4, -30, 30); A.mod.esnaf = clamp(A.mod.esnaf + 2, -30, 30); A.mod.saray = clamp(A.mod.saray - 3, -30, 30);
  const t = _t`Müfettişler ${n} kadıyı rüşvetten görevden aldı. Rüşvet ${cut} puan düştü; köylü sevindi, kadıları kayıran paşalar somurttu.`;
  g.log.push({ y: g.y, m: g.m, t: _t("Kadılar teftiş edildi"), x: t });
  return { text: t };
}
// kese ihsanı: üç ayda bir, halkın tek bir katmanına. O sevinir, ötekiler biraz kıskanır.
export const ihsanCost = g => scaledCost(g, 5);
export function ihsanLock(g) { const A = ensureAdl(g), n = A.ihsan == null ? 0 : 3 - (monthIdx(g) - A.ihsan); return n > 0 ? _t`Yeni kese ${n} ay sonra` : g.c.osm.gold < ihsanCost(g) ? _t("Hazine yetmiyor.") : null; }
export function ihsan(g, k) {
  const lock = ihsanLock(g), A = ensureAdl(g); if (lock) return { err: lock }; if (A.k[k] == null) return {};
  g.c.osm.gold -= ihsanCost(g); A.ihsan = monthIdx(g); A.k[k] = clamp(A.k[k] + 5, 0, 100); for (const [q] of LAYERS) A.mod[q] = clamp(A.mod[q] + (q === k ? 6 : -1), -30, 30); grow(g, "sosyal", 0.4);
  return { text: _t`Kese dağıtıldı: ${LAYERS.find(q => q[0] === k)[1]} sevindi, ötekiler biraz kıskandı.` };
}
export const canConvene = g => { const A = ensureAdl(g); return !!A && monthIdx(g) - A.last >= 1; };
export function conveneNow(g) { const A = ensureAdl(g); if (!canConvene(g)) return null; A.next = monthIdx(g) + 12; return mezalimScene(g); }

// ---------- pencere
const KATSIM = { reaya: "basak", esnaf: "kese", ulema: "kitap", asker: "kalkan", saray: "tac" };
const bar = (v, col) => `<span class="rw-bar"><i style="width:${Math.round(clamp(v, 0, 100))}%;background:${col}"></i></span>`;
const MONTH3 = i => { const y = Math.floor(i / 12), m = i % 12; return (m + 1) + "/" + y; };
export function halkHtml(g) {
  const A = ensureAdl(g); if (!A) return "";
  const v = Math.round(A.v);
  const lk = A.title === "adil" ? `<em class="hk-lak ok">${esc(_t("Lakabın: Adil"))}</em>` : A.title === "zalim" ? `<em class="hk-lak bad">${esc(_t("Lakabın: Zalim"))}</em>` : "";
  let h = `<div class="hk-adl"><div><b>${esc(_t("Adalet"))}</b> ${bar(v, v < 30 ? "#c0392b" : v >= 70 ? "#9db37a" : "#d8b060")} <span>${v} · ${esc(adlWord(v))}</span>${lk}</div>
    <p class="rw-tip">${esc(_t("Adalet Divanı'nda verdiğin hükümler adaleti belirler. Gerçeği bilerek doğru hüküm vermek en çok yükseltir; bile bile haksızlık en çok düşürür. 80'in üstü \"Adil\", 20'nin altı \"Zalim\" lakabı getirir."))}</p></div>`;
  const wait = Math.max(0, A.next - monthIdx(g));
  h += `<div class="pn-satlar">` + satir("⚖", _t("Adalet Divanı"), wait ? _t`${wait} ay sonra kendiliğinden toplanacak` : _t("Bu ay toplanacak"), `<button type="button" class="b s main" data-rw="mezalim"${kapali(!canConvene(g) && _t("Divan bu ay toplandı. Gelecek ay yeniden toplayabilirsin."))}>${esc(_t("Şimdi topla"))}</button>`, _t("Halkın şikâyetini dinler, hükmü sen verirsin. Doğru hüküm adaleti yükseltir.")) + `</div>`;
  h += `<h3 class="hk-h">${esc(_t("Halkın gönlü"))}</h3><div class="hk-ks">`;
  for (const [k, n, d, col] of LAYERS) {
    const x = Math.round(A.k[k]), w = x >= 75 ? _t("memnun") : x >= 50 ? _t("razı") : x >= 25 ? _t("huzursuz") : _t("öfkeli");
    h += `<div class="hk-k${x < 25 ? " bad" : ""}" data-sim="${KATSIM[k]}" data-dol="${x}" data-renk="${x < 25 ? "#c0392b" : col}"><b>${esc(n)}</b>${bar(x, x < 25 ? "#c0392b" : col)}<span>${x} · ${esc(w)}</span><small>${esc(d)}</small></div>`;
  }
  h += `</div><p class="rw-tip">${esc(_t("Öfkeli köylü isyanı büyütür, öfkeli esnaf hazineyi kurutur, küskün ulema düzeni aşındırır, huzursuz asker disiplini bozar, küskün saray tertip kurar. Memnun olanlar tersini yapar."))}</p>`;
  if (A.log.length) h += `<h3 class="hk-h">${esc(_t("Son hükümler"))}</h3><div class="hk-log">` + A.log.map(e => `<p><span>${MONTH3(e.i)}</span> <b>${esc(e.t)}</b> — ${esc(e.v)} ${e.known ? (e.d > 0 ? "<i class='ok'>⚖ +" + e.d + "</i>" : "<i class='bad'>⚖ " + e.d + "</i>") : "<i>⚖ ?</i>"}</p>`).join("") + `</div>`;
  const pn = (A.pend || []).length; if (pn) h += `<p class="rw-tip">${esc(_t`Gerçeği bulanık kalan ${pn} hükmün aslı zamanla ortaya çıkacak.`)}</p>`;
  h += `<h3 class="hk-h">${esc(_t("Kadı teftişi"))}</h3><div class="pn-satlar">` + satir("🔍", _t("Kadıları teftiş ettir"), _t`Rüşvet şu an ${Math.round(g.court.rusvet)}/100`, `<button type="button" class="b s main" data-rw="teftis"${kapali(teftisLock(g))}>${esc(_t("Müfettiş gönder"))}${bedel(teftisCost(g))}</button>`, _t("Rüşvet alan kadılar görevden alınır: rüşvet düşer, köylü sevinir; onları kayıran saray çevresi bozulur. Yılda bir kez.")) + `</div>`;
  return h;
}
