// kelime.js : eski kelimelerin açıklaması. Metinlerde geçen Osmanlı kelimesi noktalı çizgiyle görünür,
// dokununca kısa açıklaması bir kâğıtta açılır, bir sonraki dokunuş kapatır. Kelime listesi iki dilde ayrıdır:
// Türkçede bilinen sözler (padişah, vezir…), İngilizcede çevrilmiş sözler (Treasurer…) işaretlenmez.
// Kelimeye dokunulunca ya da birkaç kez görülünce çizgisi kalkar; hepsi Ayarlar → Eski kelimeler'de durur.
import { _t, isEN } from "./i18n.js";
import { modal } from "./ui.js";
import { esc } from "./util.js";

// [Türkçe söz, Türkçe desen, İngilizce söz, İngilizce desen, açıklama]   desende * = ek, baştaki harfin büyüğü de aranır, = büyük/küçük harf aynen
const K = [
  // — para, vergi, toprak
  ["akçe", "akçe*", "akçe", "akçe", _t("Küçük gümüş para. Bir yeniçeri günde birkaç akçe alır.")],
  ["duka", "duka*", "ducat", "ducats?", _t("Venedik'in altın parası; Akdeniz'in her limanında geçer.")],
  ["tımar", "tımar*(?! (?:et|ed|bit))", "timar", "timars?", _t("Bir köyün vergisi. Devlet bunu maaş yerine atlı askere bırakır.")],
  ["iltizam", "iltizam*", "", "", _t("Bir yerin vergisini toplama hakkının peşin parayla satılması.")],
  ["mültezim", "mültezim*", "", "", _t("Vergi toplama hakkını devletten satın alan kişi.")],
  ["öşür", "öşür*|öşr[a-zü]*", "tithe", "tithes?", _t("Köylünün ürününden alınan vergi; aşağı yukarı onda biri.")],
  ["avarız", "avarız*", "", "", _t("Savaş zamanı halktan toplanan ek vergi.")],
  ["cizye", "cizye*", "", "", _t("Müslüman olmayan erkeklerden alınan yıllık vergi.")],
  ["haraç", "haraç|haraçlar*|hara[cç](?:ı|ını|a|ta|tan)", "", "", _t("Bağlı ülkelerin padişaha her yıl ödediği vergi.")],
  ["tahrir", "tahrir*", "", "", _t("Köylerin, evlerin ve ürünün sayılıp deftere yazılması. Vergi buna göre alınır.")],
  ["tağşiş", "tağşiş*", "", "", _t("Paranın içindeki gümüşü azaltmak.")],
  ["müsadere", "müsadere*", "", "", _t("Birinin malına devletin el koyması.")],
  ["narh", "narh*", "", "", _t("Devletin mallara koyduğu en yüksek fiyat.")],
  ["ulufe", "ulufe*", "", "", _t("Yeniçerilere üç ayda bir verilen maaş.")],
  ["reaya", "reaya*", "", "", _t("Vergi veren halk: köylü, esnaf, göçebe.")],
  ["surre", "surre*", "surre", "surre", _t("Her yıl hacılarla birlikte Mekke ve Medine'ye gönderilen altın.")],
  ["kile", "kile|kilelik|kilesi", "kile", "kile", _t("Tahıl ölçüsü. Bir kile buğday yaklaşık 25 kilodur.")],
  ["okka", "okka*", "", "", _t("Ağırlık ölçüsü; yaklaşık 1,3 kilo.")],
  ["arşın", "arşın*", "arşın", "arşın", _t("Uzunluk ölçüsü; yaklaşık 70 santim.")],
  // — devlet
  ["", "", "divan", "divan(?!s| of [A-Z])", _t("Devlet işlerinin görüşüldüğü, dertlerin dinlendiği kurul.")],
  ["", "", "vizier", "viziers?", _t("Padişahın bakanı. Başlarındaki sadrazam, padişahın mührünü taşır.")],
  ["", "", "padishah", "padishahs?", _t("Osmanlı hükümdarı; sultan da denir.")],
  ["", "", "pasha", "pashas?", _t("Komutanların ve valilerin en yüksek unvanı.")],
  ["", "", "bey", "beys?", _t("Valilere ve ileri gelenlere verilen unvan.")],
  ["", "", "agha", "aghas?", _t("Komutanlara ve saraydaki büyük görevlilere verilen unvan.")],
  ["", "", "efendi", "=[Ee]fendi", _t("Okumuş adamlara ve kâtiplere verilen unvan.")],
  ["", "", "usta", "=Usta", _t("İşinde yetişmiş zanaatkâra, aşçıya, seyise verilen unvan.")],
  ["", "", "hatun", "=Hatun", _t("Kadınlara verilen unvan; hanım.")],
  ["", "", "reis", "=Reis", _t("Gemi kaptanlarına verilen unvan.")],
  ["", "", "hoca, hodja", "=Hodja|Hoca", _t("Öğretmenlere ve din bilginlerine verilen unvan.")],
  ["sancak", "sancak(?:ta|tan|lar|ların|lara)?|sancağ[a-zı]*|sancakbey[a-zı]*", "sanjak", "sanjaks?", _t("Eyaletin bir bölümü; başında sancakbeyi durur. Şehzadeler yönetmeyi burada öğrenir.")],
  ["beylerbeyi", "beylerbey[a-zı]*", "", "", _t("Bir eyaletin başındaki paşa.")],
  ["kazasker", "kazasker*", "", "", _t("Kadıların başı; divanda adalet işlerine bakar.")],
  ["defterdar", "defterdar*", "", "", _t("Hazinenin gelirini ve giderini tutan devlet adamı.")],
  ["nişancı", "nişancı(?!l)*", "", "", _t("Padişahın tuğrasını çeken, fermanları yazdıran devlet adamı.")],
  ["kaymakam", "kaymakam*", "", "", _t("Sadrazam seferdeyken İstanbul'da onun yerine bakan vezir.")],
  ["kethüda", "kethüda*", "", "", _t("Bir sarayın, konağın ya da ocağın işlerini sahibi adına yürüten görevli.")],
  ["subaşı", "subaşı*", "", "", _t("Şehrin düzenini koruyan, suçluyu yakalayan görevli.")],
  ["alaybeyi", "alaybeyi*|alaybeyler*", "", "", _t("Sancaktaki sipahilerin başı.")],
  ["muhtesip, ihtisap", "muhtesi[bp]*|ihtisa[bp]*", "", "", _t("Muhtesip çarşıda malı, tartıyı ve fiyatı denetler; bu işe ihtisap denir.")],
  ["dizdar", "dizdar*", "castellan", "castellans?", _t("Kalenin komutanı.")],
  ["lonca", "lonca*", "", "", _t("Aynı işi yapan esnafın birliği.")],
  ["berat", "berat*(?! [Kk]andil| gece)", "", "", _t("Görev ya da hak veren padişah belgesi.")],
  ["ahidname", "ah[iı]dname*|ahitname*", "capitulations", "capitulations?", _t("Padişahın yabancı bir devlete verdiği belge: tüccarı Osmanlı limanlarında serbestçe ticaret yapar.")],
  ["tuğra", "tuğra*", "tughra", "tughras?", _t("Padişahın imzası; fermanların başına çekilir.")],
  ["tuğ", "tuğ|tuğu*|tuğlar*|tuğun*", "horsetail", "horsetails?", _t("Direğe takılan at kuyruğu, rütbe işaretidir. Kuyruk ne kadar çoksa rütbe o kadar büyüktür.")],
  ["hil'at", "hil'at*|hilat*", "", "", _t("Padişahın onurlandırdığı kişiye giydirdiği değerli kaftan.")],
  ["", "", "kaftan", "kaftans?", _t("Uzun üst giysisi. Padişahın verdiği kaftan bir onurdur.")],
  ["cülus", "cülus*", "", "", _t("Padişahın tahta çıkması. Askere dağıtılan bahşişe de bu ad verilir.")],
  ["biat", "biat*", "", "", _t("Yeni padişahın önünde bağlılık sözü vermek.")],
  ["hutbe", "hutbe*", "", "", _t("Cuma namazında okunan konuşma; padişahın adı burada anılır.")],
  ["sikke", "sikke*", "", "", _t("Maden para.")],
  ["arzuhal", "arzuhal*", "", "", _t("Halkın padişaha ya da divana sunduğu dilekçe.")],
  // — asker
  ["", "", "janissary", "janissar(?:y|ies)", _t("Padişahın maaşlı piyadesi; tüfek kullanır, İstanbul'daki kışlalarda yaşar.")],
  ["sipahi", "sipahi*", "sipahi", "sipahis?", _t("Atlı asker. Tımar denen köy geliriyle geçinir, çağrılınca atıyla sefere gider.")],
  ["kapıkulu", "kapıkulu*|kapıkulları*", "", "", _t("Padişahtan maaş alan askerler: yeniçeriler, topçular, atlı bölükler.")],
  ["sekban", "sekban*", "", "", _t("Parayla tutulan tüfekli asker.")],
  ["azap", "=Azap(?= ve| yaz)|azaplar*|azaplık*|azap yaz*", "", "", _t("Kıyı kalelerinde ve donanmada görev yapan hafif asker.")],
  ["levent", "levent*|levend*", "", "", _t("Donanma askeri. İşsiz kalıp dağda dolaşanlara da bu ad verilir.")],
  ["akıncı", "akıncı*", "", "", _t("Sınırda düşman toprağına baskın yapan hafif atlı.")],
  ["martolos", "martolos*", "", "", _t("Sınır kalelerinde görev yapan Hristiyan asker.")],
  ["cebeci, cebehane", "cebeci*|cebehane*", "", "", _t("Cebeci silahları yapar, onarır, korur; cebehane silah deposudur.")],
  ["lağımcı", "lağımcı*", "sapper", "sappers?", _t("Surların altını kazıp barutla patlatan asker.")],
  ["bostancı", "bostancı*", "", "", _t("Sarayı ve Boğaz'ı bekleyen asker; has bahçelere de onlar bakar.")],
  ["serdar", "serdar*", "", "", _t("Orduyu padişah adına yöneten komutan.")],
  ["kadırga", "kadırga*", "", "", _t("Hem kürekle hem yelkenle giden uzun savaş gemisi.")],
  ["otağ", "otağ*", "", "", _t("Padişahın sefer çadırı.")],
  ["derbent", "derben[dt]*", "", "", _t("Dağ geçidi. Orayı bekleyen köylüler vergi vermez.")],
  ["menzil, menzilhane", "menzilhane*|menziller*|menzil menzil|menzil hattı*|menzil atlar*", "", "", _t("Ulakların at değiştirdiği yol durağı.")],
  ["devşirme", "devşirme*", "devşirme", "devşirme", _t("Hristiyan köylerinden alınıp asker ya da devlet adamı olarak yetiştirilen çocuklar.")],
  ["celali", "celali*", "Celali", "celalis?", _t("Anadolu'da ayaklanan işsiz askerlere ve topraksız köylülere verilen ad.")],
  ["", "", "Ortacami", "=Ortacami", _t("Yeniçeri kışlasının camisi; ayaklanmalar burada başlar.")],
  ["", "", "corsair", "corsairs?", _t("Denizde düşman gemilerini basan akıncı; padişahın iznini taşır.")],
  // — saray
  ["enderun", "enderun*", "", "", _t("Sarayın iç bölümü ve oradaki okul. Devletin büyükleri burada yetişir.")],
  ["selamlık", "(?<![Cc]uma )(?:[Ss]elamlık*|[Ss]elamlığ[a-zı]*)", "", "", _t("Sarayın erkeklere ve misafirlere açık bölümü; devlet işleri burada görülür.")],
  ["Has Oda", "has oda*", "Privy Chamber", "=Privy Chamber", _t("Padişahın kendi odaları; en güvendiği iç oğlanları hizmet eder.")],
  ["iç oğlanı", "iç ?oğlan*", "", "", _t("Sarayın içinde hizmet eden, Enderun'da okuyan genç.")],
  ["Kubbealtı", "kubbealtı*", "", "", _t("Topkapı Sarayı'nda divanın toplandığı kubbeli oda.")],
  ["", "", "harem", "harem", _t("Sarayın, ailenin kadınlarının ve çocuklarının yaşadığı kapalı bölümü.")],
  ["valide sultan", "valide*", "Valide Sultan", "=Valide(?: Sultan)?", _t("Padişahın annesi; haremin başıdır.")],
  ["haseki", "haseki*", "Haseki", "=Haseki", _t("Padişahın haremdeki gözdesi, çocuğunun annesi.")],
  ["Darüssaade ağası", "darüssaade*", "", "", _t("Haremin kapısından ve işlerinden sorumlu ağa.")],
  ["Kafes", "=Kafes(?=['’]| yetmez)", "Kafes", "=Kafes", _t("Padişahın kardeşlerinin sarayda kapalı yaşadığı odalar.")],
  ["", "", "mutes", "mutes", _t("Sarayın konuşamayan görevlileri. İşaretle anlaşırlar; sırlar onlarda kalır.")],
  ["lala", "lala(?! Mustafa| Paşa)*", "", "", _t("Şehzadeyi yetiştiren, ona yol gösteren devlet adamı.")],
  ["musahip", "musahi[bp]*", "", "", _t("Padişahın sohbet arkadaşı ve danışmanı.")],
  ["çeşnigir", "çeşnigir*", "taster", "tasters?", _t("Yemeği padişahtan önce tadan görevli; zehre karşı.")],
  ["kalfa", "kalfa*", "", "", _t("Ustalığa hazırlanan yardımcı. Haremde, işleri yürüten kıdemli kadın.")],
  ["solak, peyk", "solaklar*|solakbaşı*|peykler*", "", "", _t("Törenlerde padişahın atının yanında yürüyen muhafızlar.")],
  ["sorguç", "sorgu[cç]*", "", "", _t("Kavuğa takılan tüylü mücevher.")],
  // — din, ilim, sanat
  ["ulema", "ulema*", "ulema", "ulema", _t("Din ve hukuk bilginleri: kadılar, müderrisler, vaizler.")],
  ["şeyhülislam", "şeyhülislam*", "Grand Mufti", "=Grand Mufti", _t("Din bilginlerinin başı. Bir işin dine uygun olup olmadığını o söyler.")],
  ["fetva", "fetva*", "fatwa", "fatwas?", _t("Bir işin dine uygun olup olmadığını bildiren yazı.")],
  ["", "", "kadi", "kadis?", _t("Şehrin hâkimi; çarşının ve belediyenin işlerine de bakar.")],
  ["", "", "madrasa", "madrasas?", _t("Din, hukuk ve bilim okutulan yüksek okul.")],
  ["müderris", "müderris*", "", "", _t("Medresede ders veren hoca.")],
  ["", "", "dervish", "dervish(?:es)?", _t("Bir tarikata bağlı, sade yaşayan kişi.")],
  ["tekke, zaviye", "tekke*|zaviye*", "", "", _t("Dervişlerin yaşadığı, yolcuların konuk edildiği yer.")],
  ["siyer", "siyer*", "Siyer", "siyer", _t("Peygamberin hayatını anlatan kitap.")],
  ["", "", "mevlid", "mevlid", _t("Peygamberin doğumunu anlatan uzun şiir; kutsal gecelerde okunur.")],
  ["mahya", "mahya*", "", "", _t("Ramazan geceleri iki minare arasına kandillerle yazılan yazı.")],
  ["külliye", "külliye*", "", "", _t("Caminin çevresinde kurulan medrese, hastane, aşevi ve hamamın tamamı.")],
  ["imaret", "imaret*", "", "", _t("Yoksula ve yolcuya parasız yemek veren aşevi.")],
  ["mütevelli", "mütevelli*", "", "", _t("Bir vakfın malını ve parasını yöneten kişi.")],
  ["şifahane", "şifahane*", "", "", _t("Hastane.")],
  ["müneccim", "müneccim*", "", "", _t("Yıldızlara bakıp uğurlu günü ve saati söyleyen kişi.")],
  ["zayiçe", "zayiçe*", "", "", _t("Birinin doğduğu andaki gökyüzünün çizimi; geleceği buradan okurlar.")],
  ["rasathane", "rasathane*", "", "", _t("Yıldızların ölçüldüğü gözlemevi.")],
  ["usturlap", "usturla[bp]*", "astrolabe", "astrolabes?", _t("Yıldızların yüksekliğini ölçen pirinç alet.")],
  ["ebced", "ebced*", "abjad", "abjad", _t("Harflerin sayı yerine geçtiği hesap. Bir mısranın harfleri toplanınca tarih çıkar.")],
  ["gazel", "gazel*", "ghazal", "ghazals?", _t("Beyitlerle yazılan kısa aşk şiiri.")],
  ["kaside", "kaside*", "", "", _t("Birini övmek için yazılan uzun şiir.")],
  ["şehname", "şehname(?!ci)*", "Shahnameh", "=Shahnameh", _t("İran'ın eski krallarını anlatan büyük destan.")],
  ["nakkaş, nakkaşhane", "nakkaş*(?! Osman)", "", "", _t("Kitaplara resim ve süs yapan sanatçı. Atölyesine nakkaşhane denir.")],
  ["rahle", "rahle*", "", "", _t("Üstüne kitap konup okunan alçak sehpa.")],
  ["divit", "divit*", "", "", _t("Kamış kalemle mürekkebin birlikte taşındığı kutu.")],
  ["", "", "ney", "ney", _t("Kamıştan yapılan, sesi nefese benzeyen flüt.")],
  ["", "", "Karagöz", "=Karagöz", _t("Gölge oyunu: ışıklı perdenin ardında oynatılan deri kuklalar. Baş kişisi Karagöz'dür.")],
  // — çarşı, sofra, oyun
  ["bedesten", "bedesten*", "", "", _t("Değerli malların satıldığı, kapıları kilitlenen taş çarşı.")],
  ["un kapanı", "un kapan*|kapan han*", "", "", _t("Buğday, un, yağ gibi malların tartılıp dağıtıldığı yer.")],
  ["", "", "caravanserai", "caravanserais?", _t("Kervanların hayvanlarıyla birlikte geceyi geçirdiği duvarlı han.")],
  ["külhan", "külhan(?!bey)*", "", "", _t("Hamamın suyunu ve taşını ısıtan ocak.")],
  ["zerde", "zerde(?!çal)*", "zerde", "zerde", _t("Safranla sararan pirinç tatlısı.")],
  ["keşkek", "keşkek*|keşkeğ[a-zi]*", "keşkek", "keşkek", _t("Buğdayla etin saatlerce dövülerek pişirildiği düğün yemeği.")],
  ["", "", "börek", "böreks?", _t("Peynirli ya da etli, kat kat yufka.")],
  ["", "", "sherbet", "sherbets?", _t("Meyveden ya da baldan yapılan soğuk, tatlı içecek.")],
  ["cirit", "cirit*|cirid[a-zi]*", "jereed", "jereed", _t("At üstünde oynanan oyun: atlılar birbirine değnek atar.")],
  ["", "", "mangala", "mangala", _t("Çukurlar ve taşlarla oynanan çok eski bir oyun.")],
  // — ülkeler, komşular
  ["balyos", "balyos*", "bailo", "bailos?", _t("Venedik'in İstanbul'daki elçisi.")],
  ["voyvoda", "voyvoda*", "voivode", "voivodes?", _t("Eflak'ı ve Boğdan'ı padişaha bağlı olarak yöneten prens.")],
  ["Safevî", "=Safev[iî]*", "Safavids", "=Safavids?", _t("İran'ı yöneten şahların soyu; Osmanlı'nın doğudaki rakibi.")],
  ["Habsburg", "=Habsburg*", "Habsburgs", "=Habsburgs?", _t("Avusturya'yı ve İspanya'yı yöneten hanedan.")],
  ["", "", "Frankish", "=Frankish|Franks", _t("Osmanlıların Batı Avrupalılara verdiği ad.")],
  ["", "", "Yörük", "=Yörüks?", _t("Anadolu'nun göçebeleri; sürüleriyle yazın yaylaya, kışın ovaya inerler.")],
  ["", "", "Anatolia", "=Anatolian?", _t("Osmanlı'nın Asya'daki ana toprakları.")],
  ["", "", "Rumelia", "=Rumelian?", _t("Osmanlı'nın Avrupa'daki toprakları.")],
  ["", "", "Topkapı", "=Topkapı", _t("Padişahın İstanbul'daki sarayı.")],
  ["", "", "Üsküdar", "=Üsküdar", _t("İstanbul'un Asya yakası; doğuya giden yollar buradan başlar.")],
  ["", "", "Galata", "=Galata", _t("Haliç'in karşısındaki semt; Avrupalı tüccarlar burada oturur.")],
];

const H = "a-zA-ZçğıöşüâîûÇĞİÖŞÜÂÎÛ";
const BUYUK = { i: "İ", ı: "I" };
const buyuk = h => BUYUK[h] || h.toLocaleUpperCase("tr");
// desendeki her parça ayrı yazılır: "=Kafes" aynen, "akçe*" → [aA]kçe + ek
function parca(p) {
  let ayni = p[0] === "="; if (ayni) p = p.slice(1);
  p = p.replace(/\*/g, `[${H}]*`);
  if (!ayni && /[a-zçğıöşü]/.test(p[0]) ) { const b = isEN ? p[0].toUpperCase() : buyuk(p[0]); p = `[${p[0]}${b}]` + p.slice(1); }
  return p;
}
// "|" ile ayrılan parçalar: parantez içindekiler bölünmez
function bol(s) { const L = []; let d = 0, k = 0, a = ""; for (const c of s) { if (c === "(" || c === "[") d++; if (c === ")" || c === "]") d--; if (c === "|" && !d) { L.push(a); a = ""; } else a += c; k++; } L.push(a); return L; }
const S = K.map((x, i) => ({ i, ad: isEN ? x[2] : x[0], d: isEN ? x[3] : x[1], a: x[4] })).filter(x => x.ad && x.d);
let RE = null;
function desen() {
  if (RE) return RE;
  RE = new RegExp(`(?<![${H}'’-])(?:${S.map((x, j) => `(?<k${j}>${(x.d[0] === "=" ? bol(x.d.slice(1)).map(p => "=" + p) : bol(x.d)).map(parca).join("|")})`).join("|")})(?![${H}])`, "g");
  return RE;
}
// bir metindeki kelimeler: [{ s: kayıt, i, m }]; aynı metin yeniden çizilince hazırı kullanılır
const hazir = new Map();
export function kelimeBul(t) {
  const v = hazir.get(t); if (v) return v;
  const L = [], r = desen(); r.lastIndex = 0; let m;
  if (hazir.size > 600) hazir.clear(); hazir.set(t, L);
  while ((m = r.exec(t))) { if (!m[0]) { r.lastIndex++; continue; } let j = -1; for (const k in m.groups) if (m.groups[k] !== undefined) { j = +k.slice(1); break; } L.push({ s: S[j], i: m.index, m: m[0] }); }
  return L;
}
const kelimeler = () => S.map(x => ({ ad: x.ad, a: x.a })).sort((a, b) => a.ad.localeCompare(b.ad, isEN ? "en" : "tr"));
export function kelimeListe() {
  modal(_t("Eski kelimeler"), `<dl class="kl-liste">${kelimeler().map(x => `<dt>${esc(x.ad)}</dt><dd>${esc(x.a)}</dd>`).join("")}</dl>`, [{ text: _t("Kapat"), small: true }], "", true);
}

// — görülme sayısı bu cihazda durur: dokunulan ya da beş ayrı yerde görülen kelimenin çizgisi kalkar
const ANAHTAR = "empeira.kelime", YETER = 5;
let G = null;
const oku = () => { if (G) return G; try { G = JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { G = {}; } return G; };
let yazSaat = 0;
const yaz = () => { clearTimeout(yazSaat); yazSaat = setTimeout(() => { try { localStorage.setItem(ANAHTAR, JSON.stringify(G)); } catch (e) {} }, 800); };
const bilir = x => (oku()[x.ad] || 0) >= YETER;
const gorulen = new Map();   // aynı metin yeniden çizilince bir daha sayılmaz
function gordu(x, metin) { const k = x.ad + "|" + metin.slice(0, 60); if (gorulen.has(k)) return; if (gorulen.size > 400) gorulen.clear(); gorulen.set(k, 1); oku()[x.ad] = (G[x.ad] || 0) + 1; yaz(); }

// — metinleri işaretle
const KAP = "#sc-bubble,#sc-narr,#sc-ask,#m-body,#rw-sayfa,#rwc-x,#rwc-adv,#yer-tanit";
const ATLA = "button,a,input,select,textarea,summary,label,h1,h2,h3,h4,canvas,svg,script,style,.kl,.bb-who,.bb-gez,.st,.kl-liste,[data-act],[data-ch],[data-adv],[role=switch]";
const COK = 3;   // bir kutuda en çok üç kelime işaretlenir, yazı boğulmasın
export function isaretle(kap) {
  let n = kap.querySelectorAll(".kl").length; if (n >= COK) return;
  const var_ = new Set([...kap.querySelectorAll(".kl")].map(e => e.dataset.kl)), L = [];
  const w = document.createTreeWalker(kap, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, { acceptNode: d => (d.nodeType === 3 ? (d.data.trim().length > 14 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) : d.matches(ATLA) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) });
  while (w.nextNode()) L.push(w.currentNode);
  for (const d of L) {
    if (n >= COK) break;
    let t = d, kay = 0; const metin = d.data;
    for (const b of kelimeBul(metin)) {
      if (n >= COK) break;
      if (var_.has(b.s.ad) || bilir(b.s)) continue;
      var_.add(b.s.ad); n++; gordu(b.s, metin);
      // esnek kutuda (flex/grid) yazı bölününce parçaların arasına boşluk girer; önce tek parçaya sarılır
      if (t === d && !d.parentNode.matches("kl-sar") && /flex|grid/.test(getComputedStyle(d.parentNode).display)) { const z = document.createElement("kl-sar"); d.replaceWith(z); z.appendChild(d); }
      const son = t.splitText(b.i - kay), kal = son.splitText(b.m.length), e = document.createElement("span");
      e.className = "kl"; e.dataset.kl = b.s.ad; e.setAttribute("role", "button"); e.tabIndex = 0; e.setAttribute("aria-label", b.m + " · " + _t("anlamını göster"));
      son.replaceWith(e); e.appendChild(son); t = kal; kay = b.i + b.m.length;
    }
  }
}

// — açıklama kâğıdı
let kagit = null, acan = null, ipSaat = 0, bekci = 0;
const bul = ad => S.find(x => x.ad === ad);
function kagitKoy(e, ad, soz) {
  if (!kagit) { kagit = document.createElement("div"); kagit.id = "kl-kagit"; kagit.setAttribute("role", "status"); document.body.appendChild(kagit); }
  kagit.innerHTML = `${ad ? `<b>${esc(ad)}</b>` : ""}<p>${esc(soz)}</p><i aria-hidden="true"></i>`;
  kagit.hidden = false; kagit.className = ""; kagit.style.left = kagit.style.top = "0"; acan = e;
  const r = e.getClientRects()[0] || e.getBoundingClientRect(), g = kagit.offsetWidth, y = kagit.offsetHeight, or = r.left + r.width / 2;
  const sol = Math.max(10, Math.min(innerWidth - g - 10, or - g / 2)), ust = r.top - y - 12, alta = ust < 8;
  kagit.style.left = sol + "px"; kagit.style.top = (alta ? Math.min(innerHeight - y - 8, r.bottom + 12) : ust) + "px";
  kagit.classList.toggle("alta", alta); kagit.querySelector("i").style.left = Math.max(16, Math.min(g - 16, or - sol)) + "px";
  void kagit.offsetWidth; kagit.classList.add("ac");
  // kelime ekrandan gider ya da yerinden kayarsa (sahne değişti, yazı kaydırıldı) kâğıt boşta kalmasın
  clearInterval(bekci); bekci = setInterval(() => { const q = acan && acan.isConnected && acan.getClientRects()[0]; if (!q || Math.abs(q.left - r.left) + Math.abs(q.top - r.top) > 14) kapat(); }, 160);
}
function ac(e) {
  const x = bul(e.dataset.kl); if (!x) return;
  kagitKoy(e, x.ad, x.a); e.classList.add("bakildi"); oku()[x.ad] = YETER; G._ip = 9; yaz();
}
// ipucu okunan yazının üstünü örtmez: kutunun üst kenarının dışına, yer yoksa altına konur (ikisi de dar ise kelimenin üstünde kalır)
function kenaraKoy(kap) {
  const k = (kap.closest("[role=dialog]") || kap).getBoundingClientRect(), y = kagit.offsetHeight, g = kagit.offsetWidth;
  const rs = kap.closest("#scene") && document.querySelector("#scene .art"), q = rs && rs.offsetParent ? rs.getBoundingClientRect() : null;   // odada: adı ve Ayrıl düğmesini örtmesin, resmin üst köşesine
  if (q && q.width > g + 20 && q.height > y + 60) { const yan = q.width > g + 100; kagit.style.top = Math.max(8, q.top) + (yan ? 8 : 46) + "px"; kagit.style.left = Math.max(10, q.right - g - 10) + "px"; kagit.classList.add("ucsuz"); return; }
  const pn = kap.closest(".rwc-panel"), pr = pn && pn.getBoundingClientRect();   // divanda: seçenekleri değil, resmin altını kullanır
  if (pr) { const yan = pr.left > g + 16, ad = pn.querySelector("#rwc-adv"), ar = ad && ad.childElementCount && ad.getBoundingClientRect(), soz = ar && ar.height && ar.right < pr.left + 8 ? ar.top + 8 : innerHeight; if (yan || pr.top > y + 60) { kagit.style.top = (yan ? Math.max(8, soz - y - 18) : pr.top - y - 10) + "px"; kagit.style.left = Math.max(10, ((yan ? pr.left : innerWidth) - g) / 2) + "px"; kagit.classList.add("ucsuz"); return; } }
  const bar = document.querySelector("#rw-ust"), tavan = bar && bar.offsetParent ? bar.getBoundingClientRect().bottom + 2 : 8;   // padişahlıkta saat ve altın örtülmesin
  const nav = document.querySelector("#rw-nav"), nr = nav && nav.offsetParent ? nav.getBoundingClientRect() : null, taban = nr && nr.width > nr.height && nr.top > innerHeight / 2 ? nr.top : innerHeight;
  const ust = k.top - y - 8, alt = k.bottom + 8, kon = ust >= tavan ? ust : alt + y <= taban - 8 ? alt : null; if (kon === null) { kapat(); const o = oku(); o._ip = Math.max(0, (o._ip || 1) - 1); yaz(); return; }   // yer yoksa hiçbir yazının ya da düğmenin üstüne konmaz, başka sayfada yeniden denenir
  kagit.style.top = kon + "px"; kagit.style.left = Math.max(10, Math.min(innerWidth - g - 10, k.left + k.width / 2 - g / 2)) + "px"; kagit.classList.add("ucsuz");
}
// ilk işaretli kelimelerde bir kerelik ipucu: noktalı kelimeye dokunulabildiği söylenir
function ipucu(kap) {
  const g = oku(); if (g._ip >= 2 || ipSaat || kap.closest("[hidden]")) return;
  ipSaat = setTimeout(() => {
    ipSaat = 0; const e = kap.querySelector(".kl"); if (!e || e.closest("#sc-bubble") || kelimeAcik() || !e.offsetParent || document.querySelector("#og, #yon, #co-serit, #toasts > *")) return;
    const r = e.getClientRects()[0]; if (!r || !e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) return;
    g._ip = (g._ip || 0) + 1; yaz(); kagitKoy(e, "", _t("Noktalı kelimeye dokun, anlamını gör.")); kagit.classList.add("ipucu"); kenaraKoy(kap); setTimeout(() => { if (kagit.classList.contains("ipucu")) kapat(); }, 5200);
  }, 1100);
}
const kapat = () => { if (!kagit || kagit.hidden) return false; clearInterval(bekci); kagit.hidden = true; if (acan && acan.isConnected && document.activeElement === acan) acan.blur(); acan = null; return true; };
export const kelimeAcik = () => !!kagit && !kagit.hidden;

export function kelimeKur() {
  if (typeof MutationObserver !== "function") return;
  // tıklama en önce buraya gelir: kelimeye dokunuş konuşmayı ilerletmez, kâğıt açıkken ilk dokunuş yalnız onu kapatır
  document.addEventListener("click", e => {
    const h = e.target && e.target.closest && e.target.closest(".kl[data-kl]");
    if (h) { e.stopPropagation(); e.preventDefault(); if (acan === h && kelimeAcik()) kapat(); else ac(h); return; }
    if (kelimeAcik() && kagit.classList.contains("ipucu")) { kapat(); return; }   // ipucu dokunuşu yutmaz
    if (kapat()) { e.stopPropagation(); e.preventDefault(); }
  }, true);
  document.addEventListener("keydown", e => {
    const h = e.target && e.target.classList && e.target.classList.contains("kl") && e.target.dataset.kl;
    if (h && (e.key === "Enter" || e.key === " ")) { e.stopPropagation(); e.preventDefault(); if (kelimeAcik()) kapat(); else ac(e.target); return; }
    if (kelimeAcik() && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) { e.stopPropagation(); e.preventDefault(); kapat(); }
  }, true);
  addEventListener("resize", kapat);
  const goz = new MutationObserver(L => {
    if (document.body.classList.contains("mg-on")) return;   // küçük oyun sürerken bakılmaz
    const kap = new Set(); for (const m of L) { const h = m.target.nodeType === 1 ? m.target : m.target.parentElement, k = h && h.closest(KAP); if (k) kap.add(k); }
    if (!kap.size) return;
    kap.forEach(k => { isaretle(k); if (k.querySelector(".kl")) ipucu(k); }); goz.takeRecords();
  });
  goz.observe(document.body, { childList: true, subtree: true });
}
