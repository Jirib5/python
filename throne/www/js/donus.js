// Geri dönen kararlar (2.30): tahtta verdiğin bazı hükümler unutulmaz. Yıllar sonra o kararın insanı ya da izi, seçtiğin yola göre başka bir yüzle karşına çıkar.
//  Kayıt: g.court.dns = { b: [[karar, seçenek, verildiği yıl, döneceği ay]], son: son dönüşün ayı, n: kaç kez döndü }. court.js resolveChoice kararı buraya bildirir, maybeCrisis dönüşü buradan alır.
//  Asıl sahnelere dokunulmaz: karar, başlığı ve seçeneğinin sözüyle tanınır (denetim: her söz oyunda bir sahnede geçmeli).
import { _t } from "./i18n.js";
import { clamp } from "./util.js";
import { courtFx as fx, T, donusKapi, WHO_NAME, EXTRA_LOOKS } from "./court.js";
import { ensureAdl } from "./adalet.js";

const kisi = (id, ad, o) => { WHO_NAME[id] = ad; EXTRA_LOOKS[id] = { full: true, age: 30, skin: "#d8ab88", trim: "#c9a24a", inner: "#ece2cc", hat: "sarik", ...o }; };
kisi("dsipahi", _t("Sipahi"), { age: 48, skin: "#c48a62", robe: "#6a2a22", trim: "#d8b060", beard: "#4a3a2a", beardLen: 0.35, mustache: true });
kisi("dgenc", _t("Delikanlı"), { age: 17, skin: "#d9a57c", robe: "#3a5a6a", trim: "#a8a07a", hat: "takke", cap: "#e8dcc4" });
kisi("ddeniz", _t("Genç denizci"), { age: 24, skin: "#b87a50", robe: "#24507a", trim: "#e0c070", hat: "kulah", cap: "#c83a2a", beard: "#1c120c", beardLen: 0.12, mustache: true });
kisi("dbekci", _t("Fener bekçisi"), { age: 58, skin: "#b06f48", robe: "#4a5a5a", trim: "#c8b070", hat: "takke", cap: "#d8d0b8", beard: "#c9c4ba", beardLen: 0.6, mustache: true });
kisi("dcasus", _t("Casus"), { age: 52, skin: "#e0b896", robe: "#2a2a36", trim: "#6a6a72", hat: "takke", cap: "#3a3a46", beard: "#a8a096", beardLen: 0.35, mustache: true });
kisi("dorgcu", _t("Org ustası"), { age: 41, skin: "#ecc8ac", robe: "#5a4a2a", trim: "#b8a070", hat: "takke", cap: "#6a1f2b", beard: "#a8763e", beardLen: 0.3, mustache: true });
kisi("dkurek", _t("Eski kürekçi"), { age: 36, skin: "#a86e46", robe: "#6a5a3a", trim: "#8a7a5a", hat: "takke", cap: "#c8a878", beard: "#1c120c", beardLen: 0.4, mustache: true });
kisi("dkumas", _t("Kumaşçı kadın"), { age: 31, woman: true, hair: "#3a2418", robe: "#6a2a5a", trim: "#d8b45a", inner: "#d8ccb8", hat: "yasmak", cap: "#f2ece0", veil: true });
kisi("dmarangoz", _t("Marangoz"), { age: 22, skin: "#d2a07a", robe: "#7a5a32", trim: "#c8a060", hat: "takke", cap: "#efe6d0", beard: "#3a2414", beardLen: 0.12, mustache: true });
const adl = (g, k, v) => { const A = ensureAdl(g); if (A) A.mod[k] = clamp((A.mod[k] || 0) + v, -30, 30); };
// etki yazısı: "p2 r3 g-4" → itibar +2, reaya +3, akçe −4
const ET = {
  p: (g, v) => fx.pres(g, v), g: (g, v) => fx.gold(g, v), m: (g, v) => fx.mor(g, v / 100), i: (g, v) => fx.unrest(g, v / 100),
  r: (g, v) => adl(g, "reaya", v), u: (g, v) => adl(g, "ulema", v), e: (g, v) => adl(g, "esnaf", v), a: (g, v) => adl(g, "asker", v), s: (g, v) => adl(g, "saray", v),
  n: (g, v) => { g.court.nizam = clamp((g.court.nizam || 0) + v, 5, 100); }, f: (g, v) => { g.court.plot = Math.max(0, (g.court.plot || 0) + v); },
  d: (g, v) => { g.court.disiplin = clamp((g.court.disiplin || 0) + v, 0, 100); }, y: (g, v) => { g.court.rusvet = clamp((g.court.rusvet || 0) + v, 0, 100); },
  V: (g, v) => fx.rel(g, "ven", v), I: (g, v) => fx.rel(g, "ing", v),
};
export const et = (g, s) => { for (const p of (s || "").split(" ")) if (p) ET[p[0]](g, +p.slice(1)); };
// seçenek: [söz, etki, sonuç, bedel | [özellik, kötü etki, kötü sonuç]]
export const sec = (g, c, i) => { const z = Array.isArray(c[3]) ? c[3] : null; return { t: c[0], main: !i, cost: z ? 0 : c[3] || 0, ...(z ? { chance: clamp(0.4 + T(g, z[0]) / 200, 0.25, 0.88) } : {}), fx: (g, ok) => { et(g, z && !ok ? z[1] : c[1]); return z && !ok ? z[2] : c[2]; } }; };

// karar: [ad, sahnenin başlığı, [en az yıl, en çok yıl], { yol: [seçeneğin sözü, kötü sonuçta da döner mi] }, { yol: [yer, kişiler, nesne, başlık, anlatı, seçenekler] }]
export const DONUS = [
  ["korsan", _t("Zincirli korsan"), [3, 7], { k: [_t("Kılavuz yap, gözünü ayırma")], y: [_t("Limanda herkesin önünde yargıla"), 1], t: [_t("Malta'daki esirlerle takas et"), 1] }, {
    k: ["divan", ["reis"], "harita", _t("Söylenmeyen koy"), _t("Korsan artık kır sakallı bir kılavuz. Önüne eski bir harita serdi: \"Sana bütün koyları söyledim, biri hariç. Orada kendi altınım vardı.\""), [
      [_t("Altınını al, evini kur"), "p3 r2", _t("Yarısını aldı, yarısını tersaneye bıraktı. Kapısına bir çapa astı; ucu karaya bakıyor.")],
      [_t("O altın hazinenindir"), "g9 p-1", _t("Üç sandık geldi. Korsan güldü: \"Beni ilk kez soydular.\" Ertesi gün yine dümendeydi.")]]],
    y: ["divan", ["ddeniz"], "zincir", _t("Korsanın oğlu"), _t("Kapıya genç bir denizci geldi: \"Babamı herkesin önünde dinlediniz, sözünü kesmediniz. Ben onun yolundan döndüm. Beni de dinler misiniz?\""), [
      [_t("Dinle, tersaneye al"), "m4 p2", _t("Bir yılda reis oldu. Gemisine babasının adını değil, yargıcın sözünü yazdırdı: \"Önce dinle.\"")],
      [_t("Bir gemi ver, sözünü tutsun"), "p3 e3", _t("Üç ay sonra gemi döndü, ardında kurtardığı iki tüccar teknesiyle."), ["gozlem", "g-4 p-1", _t("Gemi ufukta kayboldu. Bir yıl sonra parası geldi, kendisi gelmedi.")]]]],
    t: ["divan", ["reis"], "gemi", _t("Kırk birinci kişi"), _t("Bir kaptan diz çöktü: \"Malta'dan kırk kişi döndük, hünkârım. Otuz dokuzu evine gitti, ben denize. Bugün kendi gemimle geldim.\""), [
      [_t("Gemisini donanmaya kat"), "m5 a3", _t("Direğe kırk düğümlü bir ip bağladı. Her sabah birine dokunuyormuş.")],
      [_t("Kırkını da saraya çağır"), "r6 p2", _t("Otuz altısı geldi. Dört boş yere de tabak kondu; kimse sofradan önce kalkmadı."), 3]]] }],

  ["fener", _t("Adadaki sahte fener"), [3, 8], { k: [_t("Oraya gerçek bir fener kulesi yap"), 1], y: [_t("Boş bir gemiyi yem olarak yolla")] }, {
    k: ["gece", ["dbekci"], "fener", _t("Fenerin bekçisi"), _t("Kulenin bekçisi ilk kez karaya indi. Koltuğunda bir defter var: yaktığı her gece ve o gece geçen her gemi. \"Bin iki yüz gemi, hünkârım. Biri bile batmadı.\""), [
      [_t("Defteri herkese okut"), "p4 e3", _t("Limanda üç gün okundu. Kaptanlar adlarını duyunca ayağa kalktı, bekçi utandı.")],
      [_t("Bir ada daha göster, bir kule daha"), "e6 n1", _t("Bekçi haritada parmağını hiç duraksamadan koydu. Yıllardır oraya bakıyormuş."), 8]]],
    y: ["sehir", ["kihtiyar"], "fener", _t("Karanlık kalan ada"), _t("Adanın yaşlısı geldi: \"Korsanları söndürdünüz, sağ olun. Ama şimdi gerçekten karanlık. Geçen kış oğlum o kayada kaldı.\""), [
      [_t("Bu kez biz yakalım: kule yap"), "r5 e4", _t("İlk ışığı ihtiyar yaktı. Elinde oğlunun feneri vardı."), 8],
      [_t("Adalılara yağ ve maaş bağla"), "r4", _t("Her gece başka bir ev yakıyor. Sırayı hiç karıştırmıyorlar."), 3]]] }],

  ["senj", _t("Senj'den kaçan çocuk"), [5, 10], { e: [_t("Çocuğu Enderun'a al"), 1], b: [_t("Haritayı Bosna beyine gönder"), 1], v: [_t("Haritayı Venedik'e sat"), 1] }, {
    e: ["divan", ["kharita"], "harita", _t("Duvardaki harita"), _t("Haritacıbaşının genç yardımcısı seni bekliyordu: \"Bu haritayı çocukken çizmiştim. Duvarımda durdu. Kalenin su yolu yanlışmış, düzelttim.\""), [
      [_t("Onu serhada yolla"), "m6 p2", _t("Doğduğu kaleyi tepeden gördü ve hiçbir şey demedi. Haritası bir tek taşı bile atlamamış.")],
      [_t("Bütün sahili çizsin"), "p3 n2", _t("İki yıl sürdü. Köşesine küçük bir kayık çizmiş, içinde bir çocuk."), 5]]],
    b: ["divan", ["dgenc"], "harita", _t("Haritayı çizen el"), _t("Bir delikanlı kapıda: \"Haritamı aldınız, kaleyi yaktınız. Bana ne oldu diye kimse sormadı. Ben sorayım dedim.\""), [
      [_t("Haklısın. Ne istersin?"), "r4 p2", _t("Uzun düşündü. \"Bir kâğıt,\" dedi, \"yakılmayacak bir yer çizeyim.\" Şimdi köprü haritaları çiziyor.")],
      [_t("Bir kese ver, uğurla"), "p-1", _t("Keseyi aldı, eşikte bıraktı. Bostancı ardından koştu, bulamadı."), 2]]],
    v: ["divan", ["elci"], "harita", _t("Harita geri geldi"), _t("Venedik balyosu eski bir haritayı hediye diye sundu. Kendi sattığın harita. Köşesine yeni bir şey çizilmiş: senin kalelerin."), [
      [_t("Teşekkür et, kalelerin yerini değiştir"), "n2 V-3", _t("Üç yıl sonra Venedik gemileri boş bir kayalığa top atarken görüldü."), 5],
      [_t("Yanlış çizilmiş yerleri nazikçe göster"), "p4 V4", _t("Balyos kızardı. Haritanın doğrusunu öğrenmek için iki yıl daha hediye getirdi."), ["zeka", "V-6 p-1", _t("Balyos not aldı. Meğer yanlış bildiği yerleri senden öğrenmiş.")]]]] }],

  ["batik", _t("Batıktan çıkan sandık"), [2, 6], { s: [_t("Açmadan sahiplerini ara"), 1], d: [_t("Dalgıçlara bırak"), 1] }, {
    s: ["divan", ["ntuccar"], "sandik", _t("Dedenin saati"), _t("İzmirli bir genç, elinde küçük bir kutuyla geldi. \"Dedemin saatini bulmuştunuz. Ustası öldü, ben öğrendim. Bu benim ilk saatim.\""), [
      [_t("Divana koy, vakti o söylesin"), "p3 e3", _t("Saat günde bir dakika geri kalıyor. Divan artık her gün bir dakika daha konuşuyor.")],
      [_t("Ona Galata'da dükkân aç"), "e6", _t("Dükkânın camında eski sandık duruyor, üç kilidi de açık."), 4]]],
    d: ["sehir", ["nkayik"], "sandik", _t("Beş düğünün köyü"), _t("Dalgıçların köyünden bir heyet geldi. Beş düğünden dokuz çocuk olmuş; hepsine deniz adları koymuşlar. Onuncusunun adını sana sormaya gelmişler."), [
      [_t("Bir ad ver: \"Sahip\""), "r5 p2", _t("Heyet birbirine baktı, sonra alkışladı. Dönüşte bütün yol adı çağırarak yürüdüler.")],
      [_t("Adı annesi koysun; sen beşiğini yolla"), "r7", _t("Beşik denizden gitti. Köyde onu kıyıya kadar yüzerek karşıladılar."), 2]]] }],

  ["casus", _t("Bir casus"), [3, 7], { a: [_t("Onu kendi adamın yap"), 1], f: [_t("Fidye karşılığı geri ver"), 1], i: [_t("İdam ettir"), 1] }, {
    a: ["gece", ["dcasus"], "mektup", _t("İki efendili adam"), _t("Casus gece yarısı geldi. Saçı ağarmış. \"Yıllardır iki isimle yaşıyorum, hünkârım. Dün annem hangisiyle çağıracağını sordu. Bırakmak istiyorum.\""), [
      [_t("Serbestsin. Tek isimle yaşa"), "p3 f-1", _t("Adalarda bir han açmış. Tabelasında isim yok; herkes orayı biliyor.")],
      [_t("Bir yıl daha"), "V-3 g6", _t("Bir yıl daha çalıştı. Son mektubu yalnız iki kelimeydi: \"Artık yeter.\"")]]],
    f: ["divan", ["elci"], "rulo", _t("Tanıdık bir balyos"), _t("Venedik'in yeni balyosu önünde eğildi. Yüzünü tanıdın: bir zamanlar fidyeyle geri verdiğin adam. \"Hünkârım, borcum var,\" dedi."), [
      [_t("Borcunu ticaretle ödesin"), "g8 V8", _t("Bir yıl boyunca gümrükte hiç kavga çıkmadı. İki taraf da alışamadı.")],
      [_t("Tersaneyi ona sen gezdir"), "p4 V3", _t("Bu kez planları açık açık gösterdin. Balyos ne yazacağını bilemedi; mektubu bir hafta gecikti."), ["ikna", "V-5 p-2", _t("Çok beğendi. O kadar beğendi ki aynısı Venedik'te yapılıyor.")]]]],
    i: ["divan", ["elci"], "mektup", _t("Casusun kardeşi"), _t("Venedik heyetinde sessiz bir genç var. Sonunda konuştu: \"Ağabeyim Galata surundaydı. Onu nereye gömdüğünüzü sormaya geldim.\""), [
      [_t("Yerini göster, yalnız bırak"), "V9 p1", _t("Akşama kadar oturdu. Giderken Tersane'nin önünden başını çevirmeden geçti.")],
      [_t("Casusun mezarı olmaz"), "V-8 f1", _t("Genç başını eğdi. O yıl Venedik'ten gelen mektupların hepsi bir satır kısaydı.")]]] }],

  ["hiciv", _t("Duvardaki hiciv"), [2, 6], { c: [_t("Altına cevabını yaz"), 1], s: [_t("Şairi bul, saraya al"), 1], b: [_t("Duvarı badanala"), 1] }, {
    c: ["sehir", ["ksair"], "rulo", _t("Bitmeyen duvar"), _t("Duvar dolmuş. Yıllardır biri yazıyor, biri cevap veriyor. Mimar başı kaşıyor: \"Hünkârım, duvarı onarmam lazım ama kimse sildirmiyor.\""), [
      [_t("Yanına boş bir duvar ör"), "r5 p3", _t("Yeni duvar bir haftada doldu. En altta bir çocuk yazısı var: \"Ben de buradayım.\""), 4],
      [_t("Hepsini bir kitaba geçirt"), "p3 u2", _t("Kitabın yarısı seninle dalga geçiyor. En çok o yarısı okunuyor."), 2]]],
    s: ["divan", ["ksair"], "kitap", _t("Çırağın ilk kitabı"), _t("Duvara hiciv yazan çırak kitabını bitirmiş. İlk sayfa sana. İkinci sayfa yine sana, ama daha az nazik."), [
      [_t("İkinci sayfayı sesli oku"), "p5", _t("Divan nefesini tuttu. Sen gülünce kırk kişi birden güldü.")],
      [_t("Bir sonrakinde vergiyi yazsın"), "r4 n1", _t("Vergi üstüne şiir yazdı. Defterdar üç gece uyumadı, sonra iki maddeyi değiştirdi.")]]],
    b: ["sehir", ["bostanci"], "rulo", _t("Badananın altı"), _t("Yağmur duvarın badanasını döktü. Altından yılların bütün yazıları birden çıktı. Mahalle toplanmış okuyor."), [
      [_t("Sen de git, oku"), "p3 r5", _t("Kalabalık açıldı. Bir satırda uzun kaldın: \"Bunu okuyorsa hâlâ umut var.\"")],
      [_t("Duvarı yıktır"), "r-5 e-1", _t("Taşlar başka evlere gitti. Her evde bir mısra var artık."), 2]]] }],

  ["org", _t("Kendi çalan org"), [3, 7], { k: [_t("Hareme kur, ustayı misafir et"), 1], s: [_t("Söktür, nasıl çalıştığına bak"), 1] }, {
    k: ["divan", ["dorgcu"], "mektup", _t("Kalan usta"), _t("Org ustası memleketine dönmemiş. Artık Türkçe rüya görüyor, sabahları simit alıyor. Londra'dan annesinin mektubu geldi: \"Oğlum ne zaman döner?\""), [
      [_t("Yol parasını ver, seçimi ona bırak"), "I6 p2", _t("Gitti, üç ay kaldı, annesiyle döndü. Kadın simidi daha çok sevdi."), 3],
      [_t("Annesine bir küçük org yollat"), "I9", _t("Kutunun içinde saat başı bir ezgi çalıyor. Nakaratta bizim makam var."), 4]]],
    s: ["divan", ["nkuyum"], "cevher", _t("Artan üç parça"), _t("Yıllar önce sökülen orgdan artan parçaları bir çırak saklamış. \"Hünkârım,\" dedi, \"ben bunlardan başka bir şey yaptım.\" Küçük tahta bir kuş öttü."), [
      [_t("Hünkâr kuşçusu yap"), "p3 e4", _t("Has Bahçe'de on iki tahta kuş ötüyor. Gerçekleri önce sustu, sonra eşlik etti."), 3],
      [_t("Kuşu Kraliçe'ye yolla"), "I10", _t("Kraliçe kuşu pencereye koymuş. Mektubunda bir tek soru var: \"Ne yer?\"")]]] }],

  ["kurek", _t("Zincirsiz sıra"), [3, 7], { z: [_t("Zincirlerini çöz, ücretli yaz"), 1], k: [_t("Geminin kaptanını küreğe oturt"), 1] }, {
    z: ["divan", ["reis"], "kurek", _t("Gönüllü kürekçiler"), _t("Zincirini çözdüğün gemi yıllar sonra yine limanda. Kürekçilerin hiçbiri ayrılmamış. \"Bir isteğimiz var,\" diyorlar: \"Gemiye bir ad.\""), [
      [_t("Adı onlar koysun"), "m5 r3", _t("Üç gece tartıştılar. Pruvada şimdi tek kelime var: \"Beraber.\"")],
      [_t("Yanlarına çırak ver"), "m3 a3", _t("Çocuklar önce ritmi öğrendi, sonra küreği. Türkü karadan duyuluyor."), 3]]],
    k: ["divan", ["reis"], "kurek", _t("Üçüncü sıradaki kaptan"), _t("Küreğe oturttuğun kaptan yıllar sonra huzurda. Avuçları nasır. \"Gemi üçüncü sıradan başka görünüyormuş, hünkârım. Şimdi dümene geçsem, kimseye bağırmam.\""), [
      [_t("Dümeni geri ver"), "m6 d3", _t("Her sabah bir saat kürek çekiyor. Kimse söylemedi, kendi yapıyor.")],
      [_t("Kaptanlara hoca olsun"), "d6 n1", _t("İlk dersi hep aynı: bütün kaptanlar küreğe. İkinci ders için kimse geç kalmıyor.")]]] }],

  ["ney", _t("Neyi kırılan derviş"), [3, 8], { v: [_t("Kendi neyini ver"), 1], a: [_t("Kırığı altınla tamir ettir"), 1] }, {
    v: ["gece", ["kseyh"], "mektup", _t("Neyin döndüğü gece"), _t("Şeyh vefat etmiş. Vasiyeti bir satır: \"Ney sahibine dönsün.\" Kutuyu açtın; neyin yanında eskimiş bir ağızlık var, onunki."), [
      [_t("Bu gece kendin üfle"), "p4 u2", _t("Ses önce çıkmadı. Sonra avlunun öbür ucundan biri usulca karşılık verdi.")],
      [_t("En genç dervişe ver"), "u5 r3", _t("Çocuk neyi iki eliyle aldı. \"Kimin nefesi var içinde?\" diye sordu. \"İki kişinin,\" dedin.")]]],
    a: ["divan", ["kseyh"], "cevher", _t("Altın çatlaklar"), _t("Neyzenler sıra olmuş, ellerinde kırık neyler: \"Bizimkini de altınla onarın.\" Şeyh gülüyor: \"Bir kırığı güzelleştirdiniz, hünkârım; şimdi herkes kırmak istiyor.\""), [
      [_t("Yalnız gerçekten kırılanı onar"), "p3 u3", _t("Şeyh neyi değil, neyzeni dinleyerek ayırıyor. Hiç yanılmamış."), 4],
      [_t("Ustasına tamiri öğretsinler"), "e4", _t("Çarşıda bir sokak doğdu: Kırıkçılar. Kâse, ney, bazen gönül.")]]] }],

  ["kandil", _t("Işığı sönmeyen tekke"), [2, 7], { k: [_t("Yağı kendin götür"), 1], b: [_t("Bir yıllık yağ bağla"), 1] }, {
    k: ["gece", ["kseyh"], "fener", _t("Bekleyen kandil"), _t("Tekkeden bir haber: şeyh hastaymış, kandili artık kimseye doldurtmuyormuş. \"O gece gelen genç gelsin,\" diyormuş. Kim olduğunu hâlâ bilmiyor."), [
      [_t("Yağı al, yine yalnız git"), "p4 u3 r3", _t("Şeyh yüzüne baktı: \"Elin hâlâ titriyor.\" Kandil parladı. Bildiğini hiç söylemedi.")],
      [_t("Bu kez kaftanınla git"), "p5 u4", _t("Şeyh gülümsedi: \"Ben genci beklemiştim. O da gelmiş.\"")]]],
    b: ["gece", ["kseyh"], "fener", _t("İki kandil"), _t("Tekkede senin adına yanan kandil dün gece sönmüş. Şeyh yakmamış, haber yollamış: \"Kendi sönen kandili sahibi yakar.\""), [
      [_t("Git, kendin yak"), "p3 u4", _t("Fitilde kum tanesi varmış. Çıkardın, yandı. Şeyh: \"Bazen yağ değil, göz gerekir.\"")],
      [_t("Yağı on yıllık gönder"), "u3 g-3", _t("Kandil yanıyor. Şeyhin selamı biraz kısa."), 5]]] }],

  ["ikiana", _t("İki ana, bir çocuk"), [7, 12], { a: [_t("Çocuk büyüten kadında kalsın"), 1], b: [_t("Çocuk onu arayan anaya verilsin"), 1], m: [_t("İki kadın aynı mahalleye yerleşsin, çocuk ikisini de görsün"), 1] }, {
    a: ["divan", ["dgenc"], "mektup", _t("Çocuk büyüdü"), _t("On beşinde bir delikanlı huzurda: \"Beni büyüten anam hasta, hünkârım. Dün bana öbür kadını anlattı. Onu bulmak istiyorum ama anam üzülür diye korkuyorum.\""), [
      [_t("Önce anana sor, sonra yola çık"), "r5 p2", _t("Anası sormadan bohçasını hazırlamış: iki kat çamaşır, bir de öbür kadın için şal.")],
      [_t("Öbür kadını saraya çağırt"), "r4 s2", _t("Kadın geldi, gence uzun uzun baktı: \"Gülüşü değişmemiş.\" İkisi birlikte hastanın yanına gittiler."), 2]]],
    b: ["divan", ["dgenc"], "mektup", _t("Öbür kapı"), _t("Bir delikanlı her cuma bir kapıya ekmek bırakırken yakalanmış. Bekçi hırsız sanmış. \"Beni üç yıl o kadın büyüttü,\" diyor. \"Yüzüne çıkmaya cesaretim yok.\""), [
      [_t("Bu cuma birlikte gidin: kapıyı çaldır"), "r6 p2", _t("Kadın kapıyı açtı, elinde dokuz kuru ekmek kabuğu vardı. Hepsini saklamış.")],
      [_t("Bekçi bıraksın, kimse sormasın"), "r3", _t("Ertesi cuma kapıda ekmeğin yanında bir çift çorap duruyordu. Tam onun ayağına göre.")]]],
    m: ["sehir", ["dmarangoz", "kdul"], "somun", _t("İki kapılı ev"), _t("İki kadın yan yana yaşlanmış, çocuk usta marangoz olmuş. İki evin arasındaki duvarı yıkmış. Şimdi mahalle soruyor: bu ev kimin?"), [
      [_t("İkisinin. Tapuya iki ad yaz"), "r6 u1", _t("Kadı ilk kez bir tapuya \"ana\" kelimesini iki kez yazdı.")],
      [_t("Çocuğun. O birleştirdi"), "r4 e2", _t("Delikanlı kapının üstüne iki el oydu. Arasında küçük bir üçüncüsü var.")]]] }],

  ["samdan", _t("Bedestende hırsızlık"), [4, 9], { k: [_t("Hırsız kürek cezasına gönderilsin"), 1], s: [_t("Genç serbest, tüccar onu doyursun"), 1], c: [_t("Borcunu dükkânda çalışarak ödesin"), 1] }, {
    k: ["divan", ["dkurek"], "kurek", _t("Kürekten dönen"), _t("Cezası biten bir adam huzura çıkmak istedi. Elinde gümüş bir şamdan var: \"Çaldı dediniz, çaldım saydım. Kürek paramla aldım. Artık borcum yok.\""), [
      [_t("Şamdanı tüccara birlikte götürün"), "r4 e3", _t("Tüccar şamdanı aldı, sonra dükkânın anahtarını uzattı. İkisi de konuşmadı.")],
      [_t("Şamdan sende kalsın"), "r6 p2", _t("Adam şamdanı evinin penceresine koydu. O sokak artık karanlık değil.")]]],
    s: ["sehir", ["kfirinci"], "somun", _t("Aç gencin fırını"), _t("Çarşıda yeni bir fırın. Kapısında yazıyor: \"Üç gündür yemeyen, para vermez.\" Fırıncı seni görünce unlu eliyle selam verdi."), [
      [_t("Kuyruğa gir, sıranı bekle"), "p3 r5", _t("Sıra sana gelince sordu: \"Üç gün oldu mu?\" Güldünüz. Parasını ödedin.")],
      [_t("Fırına saray ununu bağla"), "r7", _t("Tabela değişti: \"Bir gündür yemeyen de vermez.\""), 5]]],
    c: ["divan", ["klonca"], "sikke", _t("Çırağın dükkânı"), _t("Şamdan davasındaki tüccar ölmüş, dükkânını çırağına bırakmış. Oğulları karşı çıkıyor: \"Babamızı soyan adam!\""), [
      [_t("Vasiyet vasiyettir"), "u3 e3", _t("Çırak dükkânın yarısını oğullara verdi, tabelayı değiştirmedi. Bir yıl sonra yine birlikte çalışıyorlardı.")],
      [_t("Vitrindeki şamdanı kim koymuş, sor"), "r3 p3", _t("Tüccar koymuş. Altında bir not: \"Bununla başladık.\" Oğullar davadan vazgeçti."), ["gozlem", "e-2", _t("Kimse bilmiyordu. Dava bir yıl sürdü, dükkân kapalı kaldı.")]]]] }],

  ["kan", _t("Bir kan davası"), [4, 9], { s: [_t("Delil yetersiz: sanık serbest"), 1], m: [_t("Diyet ödensin, kan dökülmesin"), 1], k: [_t("Kısas: sanık cezasını çeksin"), 1] }, {
    s: ["divan", ["kihtiyar"], "kitap", _t("Geç gelen itiraf"), _t("Yaşlı bir zorba ölüm döşeğinde konuşmuş: çarşıdaki o cinayeti kendisi işlemiş. Serbest bıraktığın genç bu haberi avluda, ayakta dinledi."), [
      [_t("Adını meydanda temize çıkar"), "r7 p2", _t("Tellal üç kez bağırdı. Üçüncüsünde maktulün kardeşi geldi, gence sarıldı.")],
      [_t("Gence soralım, ne ister?"), "r5 u2", _t("\"Hiç,\" dedi. \"Siz o gün emin değildiniz ve yine de bıraktınız. Bana o yeter.\"")]]],
    m: ["sehir", ["kihtiyar", "kaltmis"], "somun", _t("Diyet düğünü"), _t("Barıştırdığın iki aile kapıda. Bu kez dava yok: birinin kızı öbürünün oğluyla evleniyor. Nikâha seni şahit istiyorlar."), [
      [_t("Şahit ol"), "p4 r5", _t("İki dede el sıkıştı. Bu kez kimse zorlamadı.")],
      [_t("Diyetin kalan yarısını düğüne say"), "r8", _t("Sofra meydanın öbür ucuna uzadı. Kasap bile para almadı."), 4]]],
    k: ["gece", ["kaltmis"], "fener", _t("Bir ananın sorusu"), _t("Yaşlı bir kadın her akşam saray kapısında bekliyor. Bağırmıyor, yalnız soruyor: \"Oğlumun şahitleri doğru mu söyledi?\""), [
      [_t("Dosyayı aç, yeniden dinle"), "u3 r4", _t("Şahitlerin sözü tutuyor. Kadın dinledi, ağladı ve ilk kez evine döndü."), ["gozlem", "r-3 u2 n1", _t("Bir şahit yalan söylemiş. Geri gelmeyen bir şey için ferman çıkardın: kısas artık üç kez sorulacak.")]],
      [_t("İçeri al, çorba ver, dinle"), "r5 p1", _t("Bütün gece oğlunu anlattı. Sabah olunca \"Artık bir kişi daha onu tanıyor,\" dedi."), 1]]] }],

  ["doru", _t("Çalınan doru at"), [3, 7], { s: [_t("At sipahiye geri verilsin"), 1], c: [_t("At cambazda kalsın"), 1], h: [_t("Has ahırdan sipahiye bir at verilsin"), 1] }, {
    s: ["divan", ["dsipahi"], "mektup", _t("Dorunun tayı"), _t("Sipahi kapıda, yanında ince bacaklı bir tay. \"Doru öldü, hünkârım. Son yavrusu bu. Islığımı tanımıyor. Belki sizinkini tanır.\""), [
      [_t("Islık çal"), "a4 p2", _t("Tay kulağını dikti, sonra doğruca sana yürüdü. Sipahi başını çevirdi, gözünü sildi.")],
      [_t("Tay sende kalsın; öğret ona"), "a6", _t("Bir yıl sonra alayın önünde ıslıkla dönen bir at vardı.")]]],
    c: ["sehir", ["dsipahi"], "sikke", _t("Geri dönen at"), _t("Cambazdaki doru at, her satıldığında kaçıp aynı kapıya dönüyormuş: sipahinin kapısına. Dördüncü kez dönmüş. Cambaz da yorulmuş."), [
      [_t("Hükmü at verdi: orada kalsın"), "a5 r3 p2", _t("Cambaz yuları kendi eliyle bağladı. \"Ben satıcıyım,\" dedi, \"at şahit.\"")],
      [_t("Cambazın zararını hazine ödesin"), "a4 e4", _t("Üç taraf da memnun. En çok at."), 3]]],
    h: ["divan", ["dsipahi"], "mektup", _t("Kır atın hesabı"), _t("Sipahiye verdiğin kır at onu iki kez savaştan çıkarmış. Şimdi at yaşlı. Adam soruyor: \"Has ahırda yeri hâlâ var mı?\""), [
      [_t("Yeri hiç doldurulmadı"), "a6 p2", _t("At kapıdan girince doğru eski bölmesine yürüdü. Seyis yemini koymuştu bile.")],
      [_t("İkisi de emekli olsun, bir çayır ver"), "a5", _t("Çayırdan her bahar bir demet kır çiçeği geliyor. Dişlenmiş."), 3]]] }],

  ["cini", _t("İznik çinicileri"), [3, 8], { k: [_t("Sırrı mühürlü bir kitaba yazdır"), 1], c: [_t("Ustalara çırak seçme şartı koy"), 1] }, {
    k: ["divan", ["ncini"], "kitap", _t("Mühürlü kitabın kapağı"), _t("Üç ustanın üçü de göçmüş. Çıraklar kırmızıyı tutturamıyor. Hazinede mühürlü bir kitap duruyor; ustalar \"yüz yıl açılmasın\" demişti."), [
      [_t("Mührü sen kır"), "e7 u-1", _t("Son sayfada bir not: \"Demek dayanamadınız. İyi ki dayanamadınız.\"")],
      [_t("Çırağa bir yıl daha ver"), "e4 p3", _t("On birinci ayda fırından kırmızı bir lale çıktı. Kitap hâlâ mühürlü."), ["sabir", "e-3", _t("Kırmızı kahverengi çıktı. Kahverengi de çok tuttu ama kimse sevinmedi.")]]]],
    c: ["sehir", ["ncini"], "cini", _t("Çırağın kırmızısı"), _t("Ustalara zorla verdiğin çırak şimdi kendi fırınını yakıyor. Getirdiği tabakta iki kırmızı var: ustanınki ve kendisininki. \"Hangisi?\" diye soruyor."), [
      [_t("Ustanınki camiye, seninki saraya"), "e5 u2", _t("Çırak tabağı iki eliyle tuttu. Ustası köşede, duvara dönüp öylece durdu.")],
      [_t("İkisini aynı çiniye koy"), "e4 p3", _t("Yeni bir lale çıktı. Yaprağının yarısı eski, yarısı yeni.")]]] }],

  ["kuyruk", _t("Fırın önünde bir çocuk"), [6, 11], { e: [_t("Sırayı satın al, ekmeği ona ver"), 1], h: [_t("Annesine saray hekimini yolla"), 1], f: [_t("Kuyruğu bitirecek emri yaz"), 1] }, {
    e: ["sehir", ["dgenc"], "somun", _t("Sıra on akçe"), _t("Tebdil geziyorsun. Bir delikanlı önüne geçip kolunu uzattı: \"Sıram senin, ağam. Para istemem. Yıllar önce biri bana ekmek almıştı.\""), [
      [_t("Sırayı al, teşekkür et"), "r4 p2", _t("Ekmeği böldünüz. Yüzüne uzun baktı ama sormadı. Sen de söylemedin.")],
      [_t("\"O bendim\" de"), "r6 p1", _t("Delikanlı güldü: \"Herkes öyle diyor.\" Sonra yüzüğünü gördü, sustu.")]]],
    h: ["divan", ["dgenc"], "kitap", _t("Hekimin çırağı"), _t("Annesine hekim yolladığın çocuk, o hekimin çırağı olmuş. Bugün ilk hastasına bakacak: hocasına."), [
      [_t("Yanında dur"), "r4 s3", _t("Eli titredi, sesi titremedi. Hocası bir hafta sonra ayağa kalktı.")],
      [_t("Mahallesine bir şifa odası aç"), "r8", _t("Kapıda para sorulmuyor. Yalnız bir kural var: çocuklar önce."), 5]]],
    f: ["sehir", ["kfirinci"], "ekmek", _t("Gece fırınları"), _t("Yıllar önce \"gece de çalışsın\" dediğin fırınlar hâlâ çalışıyor. Ama fırıncıların çocukları babalarını uyurken görüyor yalnız."), [
      [_t("Fırınlar sırayla uyusun"), "e6 r2", _t("Her mahallede haftada bir gece ışık sönüyor. O geceler çocuklar uyumuyor.")],
      [_t("Gece işine iki kat yevmiye"), "e5 r3", _t("Fırıncılar kendi aralarında geceyi paylaştı. Kuyruk hâlâ yok."), 5]]] }],

  ["dul", _t("Dul kadının mirası"), [5, 10], { a: [_t("Ev ve bağ dul kadına ve yetimlere"), 1] }, {
    a: ["divan", ["kaltmis"], "somun", _t("Bağın üzümü"), _t("Evini geri verdiğin dul kadın bir sepet üzümle geldi. Arkasında üç kişi: biri kadı kâtibi, biri marangoz, en küçüğü asker. \"Yetimlerim,\" dedi."), [
      [_t("Üzümden ilk salkımı ona ver"), "r5 p2", _t("Kadın salkımı üçe böldü. Alışkanlık, dedi.")],
      [_t("Bağın vergisini kaldır"), "r6 u2", _t("Ertesi yıl sepet iki tane geldi. Biri kayınbiraderdenmiş."), 2]]] }],

  ["dilsiz", _t("Dilsiz şair"), [3, 7], { o: [_t("Şiiri kendin oku"), 1], k: [_t("Kütüphaneye kâtip yap"), 1] }, {
    o: ["divan", ["ksair"], "divit", _t("Şairin sesi"), _t("Dilsiz şair huzura çıktı ve konuştu. Tek kelime, kısık: \"Bu.\" Elinde yeni bir şiir var. Yıllardır yalnız bu kelimeyi çalışmış."), [
      [_t("Bu kez sen sus, o okusun"), "p4 s3", _t("İki satır, bir saat sürdü. Kimse kımıldamadı.")],
      [_t("Birlikte okuyun"), "p3 r3", _t("O ilk heceyi, sen kalanını. Salon hangisinin kimin olduğunu ayıramadı.")]]],
    k: ["divan", ["ksair"], "kitap", _t("Defter kenarları"), _t("Defterdar şaşkın: devletin defterleri çarşıda kopya ediliyor. Hesap için değil; dilsiz kâtibin kenarlara yazdığı şiirler için."), [
      [_t("Şiirleri ayrı bastır"), "p3 e3", _t("Kitabın adı: \"Hesap Dışı.\" İlk nüsha Defterdar'a gitti, o da gizlice okudu."), 2],
      [_t("Bırak, defterleri herkes okusun"), "y-4 r3", _t("Şiire bakan rakamı da gördü. O yıl üç hırsızlık defterin kenarından yakalandı.")]]] }],

  ["gerdan", _t("Haremde kayıp gerdanlık"), [3, 8], { c: [_t("Cariyeyi azat et, konuyu kapat"), 1], a: [_t("Ağanın kendi odasını arat")], y: [_t("Yenisini yaptır"), 1] }, {
    c: ["sehir", ["dkumas"], "gerdanlik", _t("Azat ettiğin kız"), _t("Çarşıda küçük bir kumaşçı dükkânı. Sahibi seni sesinden tanıdı: \"Bana suçlu musun diye sormadınız, git dediniz. Yıllardır merak ederim, inanmış mıydınız?\""), [
      [_t("\"Evet, inanmıştım\""), "s3 r3 p1", _t("Kadın kumaşı katlamayı bıraktı. \"O zaman söyleseydiniz ya,\" dedi. Haklıydı.")],
      [_t("\"Bilmiyordum. Yanlış yaptım\""), "p4 r3", _t("Uzun sustu. Sonra en güzel topunu indirdi: \"Bunu doğruyu söyleyene satıyorum.\"")]]],
    a: ["gece", ["kizlaragasi"], "gerdanlik", _t("Ağanın itirafı"), _t("Yastığından gerdanlık çıkan ağa yaşlandı. \"Ben çalmadım, hünkârım,\" dedi. \"Çalanı koruyordum. Kimdi diye bir gün sorarsınız sandım.\""), [
      [_t("Şimdi soruyorum"), "f-2 s2", _t("Adı söyledi. Çoktan ölmüş biri. İkiniz de bir süre mangala baktınız.")],
      [_t("Sır seninle kalsın"), "s4 p2", _t("Ağa eğildi. O günden sonra haremde bir tek iğne kaybolmadı.")]]],
    y: ["divan", ["valide", "kizlaragasi"], "gerdanlik", _t("İki gerdanlık"), _t("Eski gerdanlık bulundu: bir kuşun yuvasından. Şimdi haremde birbirinin aynı iki gerdanlık var ve herkes kendisininkinin eski olduğunu söylüyor."), [
      [_t("İkisini de sat, çeşme yap"), "r6 s-2", _t("Çeşmenin adı Gerdanlık. Suyu tane tane akıyor.")],
      [_t("Kuyumcu eskisini gizlice işaretlesin"), "s3", _t("Kuyumcu ikisine de aynı işareti koydu, sana göz kırptı. Kavga bitti."), 1]]] }],

  ["konak", _t("Ağanın gizli konağı"), [3, 8], { s: [_t("Konak şifahane olsun"), 1], g: [_t("Görmezden gel, bir gün lazım olur"), 1] }, {
    s: ["sehir", ["hekim"], "cesme", _t("Kırk odanın kırkıncısı"), _t("Şifahane otuz dokuz odayla çalışıyormuş; kırkıncının kapısı hep kapalı. Hekim anahtarı uzattı: \"Ağa her cuma orada temizlik yapıyor, hünkârım. Kimseye söylemiyor.\""), [
      [_t("Kapıyı çal"), "r4 s3", _t("Ağa elinde süpürgeyle kaldı. İçeride çocuklar için oyuncaklar var. \"Alışmışım,\" dedi.")],
      [_t("Anahtarı geri ver, hiç görmedin"), "s4 p2", _t("Hekim gülümsedi. Kırkıncı oda o kış ilk hastasını aldı: ağanın kendisini.")]]],
    g: ["gece", ["kizlaragasi", "defteremin"], "sikke", _t("Konağın bedeli"), _t("Görmezden geldiğin konak bitmiş, yanına ikincisi başlamış. Defter emini kâğıdı bu kez iki eliyle uzatıyor: \"Bir gün lazım olur demiştiniz. O gün bugün mü?\""), [
      [_t("Bugün. İkisine de mühür"), "g12 y-5 f2", _t("Ağa mührü görünce şaşırmadı. \"Ben de ne zaman diye bekliyordum,\" dedi.")],
      [_t("Bir gün daha bekle"), "y5 f-1", _t("Defter emini kâğıdı katladı. Yüzünde bir şey kapandı.")]]] }],

  ["basma", _t("Basma kitaplar"), [3, 8], { i: [_t("Satışına izin veren ferman çıkar"), 1], y: [_t("Yasakla, kitapları geri gönder"), 1] }, {
    i: ["sehir", ["nsahaf"], "kitap", _t("Müstensihin dükkânı"), _t("Basma kitaptan korkan yaşlı müstensihin önünde kuyruk var. \"Herkesin kitabı olunca,\" diyor, \"herkes bir tane de güzelini istedi.\""), [
      [_t("Senin için bir sayfa yazsın"), "p2 e4", _t("Bir sayfa istedin, yazdığı kelime birdi: \"Yanılmışım.\" Çok güzel yazmış."), 1],
      [_t("Çıraklarına medresede yer aç"), "u4 e3", _t("Medresede artık iki ders var: okumak ve güzel yazmak."), 3]]],
    y: ["gece", ["kmuderris"], "kitap", _t("Geri dönmeyen sandık"), _t("Bir müderris gece kitap getirdi. Kapağı yıpranmış, basma. \"Gemiye yüklediğiniz sandıklardan biri eksikti,\" dedi. \"Yıllardır yirmi kişi sırayla okuyoruz.\""), [
      [_t("Yasağı kaldır"), "u-2 r3 p4", _t("Sandık gündüz çıktı. Yirmi okurun yirmisi de hoca olmuş.")],
      [_t("Ver, bu gece sıra bende"), "p3 u2", _t("Sabaha kadar okudun. Kenarda yirmi ayrı yazı vardı; yirmi birincisi senin.")]]] }],

  ["yasak", _t("Sahaflar çarşısı"), [2, 6], { o: [_t("Bezi aç, ilk sayfayı kendin oku"), 1], k: [_t("Kütüphaneye kilitle"), 1], g: [_t("Sahaflara geri ver"), 1] }, {
    o: ["sehir", ["nsahaf"], "kitap", _t("Baklavanın sırrı"), _t("Yasak yemek kitabındaki baklava bütün şehre yayılmış. Ama sahaf telaşlı: \"Son sayfa eksikmiş, hünkârım. Biri yırtmış. Baklava hep bir şey eksik çıkıyor.\""), [
      [_t("Saray aşçısına tattır"), "e3 p2", _t("Aşçı gözünü kapattı: \"Gül suyu.\" Kuyruk Eminönü'ne uzadı."), ["gozlem", "e1", _t("Aşçı on yedi tepsi yedi, hiçbir şey bulamadı. Çok mutlu.")]],
      [_t("Eksiği herkes kendi tamamlasın"), "e5 r3", _t("Artık her mahallenin baklavası başka. Kavga da başka.")]]],
    k: ["gece", ["knisan"], "kitap", _t("Kilitli kitaptan ses"), _t("Kütüphaneciler dilekçe vermiş: kilitli kitap geceleri tıkırdıyormuş. İmza sayısı on bir. Kütüphanede dokuz kişi çalışıyor."), [
      [_t("Bu gece sen aç"), "p4 u1", _t("Kapaktan bir fare çıktı, arkasından yavrusu. İki fazla imza aydınlandı.")],
      [_t("Kilidi büyüt"), "u1 p-1", _t("Yeni kilit takıldı. Ertesi sabah imza sayısı on dörttü."), 1]]],
    g: ["sehir", ["nsahaf"], "kitap", _t("On kopyanın sonuncusu"), _t("Geri verdiğin yasak kitabın on kopyası on dile çevrilmiş. Sahaf birini uzattı: \"Okuyunca anladık, hünkârım. Yasak olan kitap değilmiş, ilk sahibinin borcuymuş.\""), [
      [_t("Borcu öde, kitap rahat etsin"), "e5 p2", _t("Alacaklının torunu parayı aldı, ilk iş kitabı satın aldı."), 2],
      [_t("Kapağına bu hikâyeyi yaz"), "e4", _t("Kitap iki kat satıyor. Herkes yalnız kapağını okuyor.")]]] }],

  ["kalp", _t("Kalpazanlar"), [3, 7], { n: [_t("Darphaneyi baştan yeniden düzenle"), 1], o: [_t("Önemseme"), 1] }, {
    n: ["divan", ["darpemin"], "sikke", _t("Son sahte akçe"), _t("Darphane emini avucunda tek bir akçe getirdi: \"Yılların son sahte akçesi, hünkârım. Dilenciden çıktı. Adam sahte olduğunu biliyormuş, harcamaya kıyamamış.\""), [
      [_t("Gerçeğiyle değiş, sahtesini sakla"), "e4 n1", _t("Sahte akçe darphanenin duvarında, camın ardında. Altında dilencinin adı var.")],
      [_t("Dilenciyi darphaneye bekçi yap"), "r5 y-2", _t("Akçeye bakmıyor, dinliyor. Bir kez bile yanılmadı.")]]],
    o: ["sehir", ["ksarraf"], "sikke", _t("Kimsenin almadığı para"), _t("Çarşıda çocuklar akçeyle misket oynuyor; esnaf tartmadan para almıyor. Sarraf omuz silkiyor: \"Zamanında bakılsaydı bir kâtipti. Şimdi bir âdet.\""), [
      [_t("Bütün akçeyi topla, yeniden kes"), "e8 n2 y-3", _t("Üç ay çarşı takasla döndü. Yeni akçe çıkınca ilkini bir çocuk ısırdı: \"Gerçek!\""), 14],
      [_t("Tartıları devlet dağıtsın"), "e4", _t("Her köşede bir terazi. Kimse kimseye güvenmiyor ama kimse de aldanmıyor."), 5]]] }],

  ["kapi", _t("Saray kapısında kalabalık"), [3, 7], { t: [_t("Kapıyı aç, dilekçeleri bizzat topla"), 1], b: [_t("Bostancılar meydanı boşaltsın"), 1] }, {
    t: ["divan", ["kihtiyar", "kazasker"], "rulo", _t("Cevap bekleyen dilekçe"), _t("Yaşlı bir adam, elinde sararmış bir kâğıt: \"O gün dilekçemi elimden siz aldınız. Cevap gelmedi. Kızmadım, sıra uzundur dedim. Yaşım uzun değil.\""), [
      [_t("Şimdi, burada oku"), "r6 p3", _t("Köyüne bir kuyu istemiş. Emir akşam çıktı, kazmayı adamın torunu vurdu."), 2],
      [_t("Bütün eski dilekçeleri çıkart"), "r5 n3 y-2", _t("Bir mahzen dolusu kâğıt. Kâtipler üç ay uyumadı, şehir üç ay konuştu."), 6]]],
    b: ["gece", ["bostanci"], "zincir", _t("Boş meydan"), _t("Boşalttığın meydandan yıllardır kimse geçmiyor. Pazar başka yere kurulmuş, çocuklar yolu dolanıyor. Bostancı sıkılmış: \"Susturduk, hünkârım. Fazla sustu.\""), [
      [_t("Her cuma kapıyı aç, kendin otur"), "r8 i-3 p2", _t("İlk cuma kimse gelmedi. İkincisinde bir çocuk geldi, topunu sordu. Üçüncüde yer kalmadı.")],
      [_t("Meydana bir çeşme yap"), "r5", _t("Su sesi önce kuşları, sonra kadınları, sonra pazarı geri getirdi."), 6]]] }],
];

// ---------------------------------------------------------------- annenin sandığı tahtta geri döner (annesohbet.js kaydı)
const anneSag = g => { const H = g.court.harem; return !(g.court.dyn && g.court.dyn.length) && (!H || !H.valide || H.valide.alive !== false); };
const ANNE = [
  { id: "mektup", sart: g => g.court.annS && g.court.annS.n >= 7, bas: [1577, 5], yol: g => g.court.annS.c[6] === 0 ? "g" : "s",
    g: ["divan", ["valide"], "mektup", _t("Adadan gelen cevap"), _t("Annen elinde tuzlu bir zarfla geldi, açmamış. Yıllar önce birlikte gönderdiğiniz mektubun cevabı. \"Sen oku,\" dedi, \"benim gözüm yetmiyor.\" Yetiyordu."), [
      [_t("Yüksek sesle oku"), "s5 p2", _t("\"Kızım, kabuğu almışsın, ben de öbür yarısını sakladım.\" Zarfın dibinden beyaz bir kabuk düştü. Annen o akşam ilk kez bütün pencereleri açtırdı.")],
      [_t("Önce ona ver, elini tut"), "s6", _t("Satırları parmağıyla izledi. Sonunda güldü: \"Bana hâlâ ‘yavaş ye’ diyor.\"")]]],
    s: ["divan", ["valide"], "mektup", _t("Annen hazır"), _t("Annen mühürlü mektubu önüne koydu; yıllar önce sandıkta kalanı. \"‘Hazır olunca söylersin’ demiştin,\" dedi. \"Hazırım.\""), [
      [_t("Donanmanın en hızlı kadırgasını ver"), "s5 p2", _t("Kadırga on dokuz gün sonra döndü. Annesi yaşıyormuş; cevabın mürekkebi üç yerde dağılmış."), 4],
      [_t("Mektuba bir satır da sen ekle"), "s6 p1", _t("\"Torunun\" diye imzaladın. Cevap bir ay sonra geldi, sana yazılmıştı: \"Kızıma iyi bak.\"")]]] },
  { id: "goz", sart: g => g.court.annS && g.court.annS.n >= 8, bas: [1580, 10], yol: g => ["ok", "soz", "bos"][g.court.annS.c[7]] || "bos",
    ok: ["gece", ["valide"], "sandik", _t("Sandıktaki ok"), _t("Annenin sandığı odana getirilmiş. İçinde küt uçlu, tüyü yolunmuş bir ok çapraz yatıyor; altında başka bir şey daha var: yeşil bir patiğin eşi. \"Dereyi üç gün arattım,\" diyor annen."), [
      [_t("İkisini yan yana koy"), "s5 p2", _t("Çift tamamlandı. Annen kapağı kapatmadı: \"Artık saklamaya gerek yok.\"")],
      [_t("\"Ağabeyim de aradı sanıyordum\""), "s4 n1", _t("\"O da aradı,\" dedi annen. \"İkinizden de sakladım. Bulduğumu bilseniz büyürdünüz.\"")]]],
    soz: ["gece", ["valide"], "sandik", _t("Sayılmış mektuplar"), _t("Annen sandığın boş gözünü açtı. Boş değil: ona yıllarca yazdığın bütün mektuplar, sırayla. \"Hep yazacağım demiştin,\" diyor. \"Tahta çıkınca kestin. Aynı sarayda oturuyoruz, biliyorum.\""), [
      [_t("Hemen şimdi bir mektup yaz"), "s6 p2", _t("Koridorun öbür ucuna ulakla gönderdin. Cevap yarım saatte geldi: \"Yazın bozulmuş.\"")],
      [_t("Her cuma birlikte yemek sözü ver"), "s7", _t("Annen parmağını kaldırdı: \"Bunu da sayacağım.\"")]]],
    bos: ["gece", ["valide"], "sandik", _t("Boş göz"), _t("Annen sandığını açtı. Bir göz hâlâ boş, kadifesi hâlâ yeni. \"Geri geleceğim demiştin,\" diyor. \"Geldin. Şimdi buraya ne koyacağız?\""), [
      [_t("Kabuğu oraya koy; ada da burada dursun"), "s6", _t("Kabuk kadifeye tam oturdu. Annen kulağını yaklaştırdı: \"Artık iki deniz sesi geliyor.\"")],
      [_t("Boş kalsın. Bir dahaki yolculuk için"), "s5 p2", _t("Annen kadifeyi düzeltti. Kapağı bu kez sen kapattın.")]]] },
];

// ---------------------------------------------------------------- kayıt ve dönüş
const kur = (g, D, giris) => ({ bg: D[0], who: D[1], nes: D[2], t: D[3], x: (giris ? giris + "\n\n" : "") + D[4], tam: 1, donus: 1, ch: D[5].map((c, i) => sec(g, c, i)) });
const ayI = g => g.y * 12 + g.m;
export const dns = g => g.court.dns || (g.court.dns = { b: [], son: 0, n: 0 });
donusKapi.yaz = (g, s, c, ok) => {
  if (!g.court || !s || !s.t || s.donus) return;
  for (const [id, t, yil, yol] of DONUS) {
    if (s.t !== t && !s.t.endsWith(": " + t)) continue;
    const L = Object.keys(yol), i = L.findIndex(k => yol[k][0] === c.t); if (i < 0 || (!ok && !yol[L[i]][1])) return;
    const K = dns(g); if (K.b.some(x => x[0] === id)) return;   // aynı işin ilk kararı akılda kalır
    K.b.push([id, i, g.y, ayI(g) + yil[0] * 12 + Math.floor(Math.random() * ((yil[1] - yil[0]) * 12 + 1))]); return;
  }
};
donusKapi.al = g => {
  const K = g.court.dns || dns(g), now = ayI(g); if (now - K.son < 7) return null;
  const A = anneSag(g) && ANNE.find(a => a.sart(g) && !K[a.id] && now >= a.bas[0] * 12 + a.bas[1] && now >= (K.ilk || (K.ilk = now)) + 24);
  if (A) { K[A.id] = 1; K.son = now; K.n++; return kur(g, A[A.yol(g)]); }
  const x = K.b.find(b => b[3] > 0 && now >= b[3]); if (!x) return null;
  const D = DONUS.find(d => d[0] === x[0]); x[3] = -1; if (!D) return null;
  const k = Object.keys(D[3])[x[1]], S = D[4][k]; if (!S) return null;
  K.son = now; K.n++;
  return kur(g, S, (x[2] * 12 + 11 < (g.court.culus || 0) ? _t`${x[2]} yılında tahttaki padişah şöyle buyurmuştu: "${D[3][k][0].replace(/^"|"$/g, "")}."` : _t`${x[2]} yılında şöyle demiştin: "${D[3][k][0].replace(/^"|"$/g, "")}."`));
};
export const DONUS_TEST = { DONUS, ANNE, kur };
