// Mektup konuları (2.71): kime ne yazabileceğin, yakınlığa ve öğrendiklerine bağlıdır.
// Her kişinin kendi listesi ve kendi üslubu var: Sokollu Paşa'ya resmî ve ölçülü, ağabeyine ve ablana kardeşçe, babana hürmetle yazılır.
// id · ad: düğmedeki konu · y: yazdığın · c: gelen cevap (dizi ise sırayla) · yk: gereken yakınlık · bil: önce öğrenmen gereken · kos: kilitliyken yazan ipucu
// sim: düğmedeki simge (yuz: simge yerine o kişinin yüzü) · fx: [sevgi, güven, saygı] (cevap gelince) · tr: gelişen özellik · ek: cevap gelince olan başka şey · tekrar: yeniden yazılabilir
import { _t } from "./i18n.js";
import { S, counter } from "./state.js";
import { changeRel } from "./sim.js";
import { knows, learn, FACT } from "./facts.js";
import { bookDone } from "./books.js";
import { has } from "./shop.js";

const ark = id => ((S.w.arcs || {})[id] || {}).st || 0, ipucu = () => ["ipucu_avlu", "ipucu_ahir", "ipucu_anne", "ipucu_katip"].filter(k => S.w.counters[k]).length;
const kitap = (...l) => l.some(id => bookDone(id));
const cevapladi = (to, id) => (S.w.letters.out || []).some(l => l.to === to && l.konu === id && l.answered);

export const KONU = {
  // ---------------------------------------------------------------- Sokollu Mehmed Paşa: sadrazam; mektubu herkesin gözü önündedir
  sokollu: [
    { id: "hal", sim: "mektup", tekrar: 1, ad: _t("Hürmet ve selam"), fx: [0, 2, 1],
      y: _t("Devletlü Paşa hazretleri, sefer yolunda sıhhatte olmanızı dilerim. Kütahya'da düzen yerindedir; duanızı beklerim."),
      c: [_t("Şehzadem, selamınız ulaştı. Ordugâhta geceler soğudu; mektubunuz kısa ve yerindeydi. Böylesi makbuldür."),
        _t("Şehzadem, hürmetinizi aldım. İşim çok, vaktim az; kısa yazdığım için kusura bakmayın. Mektubun kısası, okunanıdır."),
        _t("Şehzadem, mektubunuz gece yarısı geldi. Kâtibime okutmadım, kendim okudum. Kütahya'nın düzeninden söz edişiniz hoşuma gitti.")] },
    { id: "sancak", sim: "terazi", ad: _t("Sancağın işleri"), fx: [1, 5, 2], tr: { siyasi: 0.4 },
      y: _t("Pazardaki tartıları, kışlık zahireyi ve yol emniyetini sordum; aldığım cevapları sırayla aşağıya yazdım."),
      c: _t("Şehzadem, üç işte üç doğru soru sormuşsunuz. Bir de dördüncüsü vardır: Cevabı kim verdi ve o cevaptan ne kazanır? Onu da sorun; gerisi kendiliğinden gelir.") },
    { id: "abla", yuz: "ismihan", ad: _t("Ablamın sıhhati"), fx: [3, 2, 1],
      y: _t("Ablam Sultan hazretlerinin sıhhatini sual ederim. Kendisi bana her mektupta 'iyiyim' yazar."),
      c: _t("Şehzadem, Sultan hazretleri sıhhattedir. Bana da 'iyiyim' yazar; ikimiz de inanmış görünelim. Konağın kışlık odunu ve hekimi için emir verdim, içiniz rahat olsun.") },
    { id: "ogut", sim: "kulak", yk: 33, ad: _t("Devlet işinde öğüt"), fx: [1, 4, 2], tr: { siyasi: 0.5, sabir: 0.3 },
      y: _t("Bir gün bana da iş düşerse ilk önce neyi öğrenmeliyim? Cevabınızı kimseye göstermem."),
      c: _t("Şehzadem, önce susmayı, sonra saymayı öğrenin. Susan, yanılmadan dinler; sayan, aldatılmaz. Kılıç üçüncü derstir. Onu da öfkeyle değil, hak yerini bulsun diye çekin.") },
    { id: "yarali", sim: "sifa", yk: 35, ad: _t("Ordunun yaralıları"), fx: [3, 4, 3],
      y: _t("Kuşatmadan gelen haber az. Askerin hâlini, yaralıların nerede yattığını ve neye muhtaç olduklarını öğrenmek isterim."),
      c: _t("Şehzadem, yaralılar nehrin öte yakasındaki çadırlarda. Hekim az, sargı bezi ondan da az. Zaferi soran çok; yaralıyı soran ilk siz oldunuz. Bunu unutmam.") },
    { id: "kitap", sim: "kitap", bil: () => kitap("tarih", "siyasetname", "kitap_ahlak", "kitap_humayun", "kitap_mukaddime", "kitap_kanunname"), kos: _t("Tarih ya da devlet üzerine bir kitap bitirince"), ad: _t("Bitirdiğim kitap"), fx: [2, 5, 3], tr: { siyasi: 0.5 },
      y: _t("Devlet üzerine bir kitap bitirdim. Kazanılan savaşlardan çok, kış ortasında boş kalan ambarlar dikkatimi çekti."),
      c: _t("Şehzadem, kitabı doğru yerinden okumuşsunuz. Ben de sefere çıkarken topçudan önce ambarcıyla konuşurum. Bir gün divanda oturursanız siz de öyle yapın; paşalar şaşırır, asker doyar.") },
    { id: "zahire", sim: "basak", bil: () => cevapladi("ismihan", "pasa"), kos: _t("Ablan, Paşa'ya nasıl yazılacağını anlatınca"), ad: _t("Rakamlarla kışlık zahire"), fx: [3, 6, 3], tr: { siyasi: 0.4, zeka: 0.3 },
      y: _t("Sancakta kışlık on bir bin kile buğday vardır. Geçen yıl on üç bindi; eksilen iki binin sebebini üç köyden ayrı ayrı sordum."),
      c: _t("Şehzadem, ilk satırda sayı, ikinci satırda sebep… Mektup böyle yazılır. Bunu kâtiplerime okuttum, kimin yazdığını söylemedim. Onlar tecrübeli bir defterdar sandılar.") },
    { id: "hukum", sim: "terazi", bil: () => counter("adalet") >= 1, kos: _t("Arzuhal meclisinde adil bir hüküm verince"), ad: _t("Verdiğim hüküm"), fx: [1, 6, 3], tr: { siyasi: 0.4 },
      y: _t("Arzuhal meclisinde bir davaya baktım. Hükmü verdim ama o gece uyuyamadım. Doğru mu yaptım, bilmek isterim."),
      c: _t("Şehzadem, hüküm verdikten sonra uykusu kaçan adamdan korkulmaz. Kararınızı kadıdan sordurdum, yerindeymiş. Bir dahaki sefere şahitleri ayrı ayrı dinleyin; birlikte gelen şahitler aynı masalı anlatır.") },
    { id: "nehir", sim: "harita", yk: 34, bil: () => counter("harita_bak") >= 1 || kitap("kitap_bahriye"), kos: _t("Odandaki haritaya bakınca"), ad: _t("Haritadaki iki nehir"), fx: [4, 4, 2], tr: { zeka: 0.4 },
      y: _t("Haritada Karadeniz'in kuzeyindeki iki büyük nehrin bir yerde birbirine ne kadar yaklaştığını gördüm. Siz de fark ettiniz mi?"),
      c: _t("Şehzadem, o iki nehre ben de yıllardır bakarım. Aradaki toprak dar, hayali geniştir. Şimdilik yalnız bakıyoruz; baktığımızı da kimseye söylemiyoruz. Siz de öyle yapın.") },
    { id: "kardes", yuz: "murad", yk: 39, ad: _t("Ağabeyimle aramızdakiler"), fx: [2, 5, 2], tr: { sabir: 0.3 },
      y: _t("Ağabeyimle aramızı açmak isteyenler var. Hiçbirine kulak asmadığımı bilmenizi isterim."),
      c: _t("Şehzadem, iki kardeşin arasına giren, önce ikisine de ayrı ayrı dost görünür. Adlarını yazmayın; kâğıt konuşur. Yalnız 'geldiler' deyin, ben anlarım.") },
    { id: "menzil", sim: "at", bil: () => !!S.w.counters.ipucu_katip, kos: _t("Selamlıktaki kâtipten babanın yolculuğunu öğrenince"), ad: _t("Menzillerdeki atlar"), fx: [2, 7, 3], tr: { sabir: 0.3, gozlem: 0.3 },
      y: _t("Üsküdar'a kadar bütün menzillerde at hazırlatmışsınız. Sebebini sormuyorum. Yalnız bildiğimi ve sustuğumu bilmenizi isterim."),
      c: _t("Şehzadem, okuduğunu anlayan bir gözünüz var; daha kıymetlisi, susmuşsunuz. Bu satırı okuyunca mumun üstüne tutun. Ben sizinkini öyle yaptım.") },
    { id: "bosna", sim: "ayak", yk: 45, ad: _t("Doğduğu köy"), fx: [6, 6, 2],
      y: _t("Drina boyunda doğduğunuzu işittim. Oradan buraya gelen yolu merak ederim. Yazmak istemezseniz sorulmamış sayın."),
      c: _t("Şehzadem, bunu bana yirmi yıldır kimse sormadı. Nehir taşınca karşıya geçilmezdi; anam bir yakada durur, ben öbür yakadan el sallardım. Bir gün oraya bir köprü yaptırırsam sebebini siz bilirsiniz.") },
    { id: "uyku", sim: "mum", yk: 52, ad: _t("Uykusuz geceleri"), fx: [6, 5, 1],
      y: _t("Ablam az uyuduğunuzu yazdı. Haddim değilse bir ricam var: Bir geceyi de kendinize ayırın."),
      c: _t("Şehzadem, uykuyu ablanıza bıraktım; o ikimizin yerine de uyur. Mektubunuzu kâtip görmesin diye kendim açtım. Teşekkür ederim. Bunu da kimse görmesin.") },
    { id: "culus", sim: "tac", bil: () => !!S.w.counters.taht, gizli: 1, ad: _t("Babamın cülusu"), fx: [2, 3, 2],
      y: _t("Babamın tahta oturduğunu öğrendim. Devletin emin ellerde olduğunu bilmek bize yeter."),
      c: _t("Şehzadem, devlet yeni padişahımıza emanet. Ben de onun kuluyum. Sizden ricam, sancağınızda adaletle hükmetmeniz. Kulağıma iyi haberler gelsin.") },
  ],
  // ---------------------------------------------------------------- Ağabeyin Murad: Manisa sancakbeyi; şiir, saat ve uykusuzluk
  murad: [
    { id: "hal", sim: "mektup", tekrar: 1, ad: _t("Hal hatır"), fx: [3, 1, 0],
      y: _t("Ağabeyciğim, Manisa'da havalar nasıl? Burada kestaneler düştü, Kırat huysuzlandı, hocam yine başını iki yana salladı."),
      c: [_t("Kardeşim, mektubun Manisa'ya güz yağmurlarıyla geldi. Oğlum Mehmed büyüyor; ağlayınca bütün saray ayağa kalkıyor. Sen ata binmeyi ihmal etme, bir gün geldiğimde yarışırız."),
        _t("Kardeşim, mektubunu üç kere okudum. Burada bana kimse kestaneden söz etmiyor; hep defter, hep para. Yine yaz."),
        _t("Mektubunu aldım. Kalemin güzelleşmiş; hocana selamımı söyle. Kırat'a da bir avuç arpa benden.")] },
    { id: "yegen", sim: "hediye", ad: _t("Yeğenim Mehmed"), fx: [5, 2, 0],
      y: _t("Yeğenime tahtadan bir at yontturdum, bu mektupla geliyor. Binecek yaşa gelince beni hatırlasın."),
      c: _t("Kardeşim, at sağ salim geldi. Mehmed önce kulağını ısırdı, sonra sarılıp uyudu. Dadısı elinden alamıyor. Ona senin adını öğretiyorum; şimdilik yalnız 'ba' diyor.") },
    { id: "babam", sim: "fener", bil: () => ipucu() >= 1, kos: _t("Babanın gidişi hakkında bir ipucu bulunca"), ad: _t("Babamın gece gidişi"), fx: [0, 4, 1], tr: { gozlem: 0.3 },
      y: _t("Babam bir gece üç adamıyla çıkıp gitti. Burada herkes susuyor. Senin tarafta ne konuşuluyor?"),
      c: _t("Sorduğun şeyi yazamam, kardeşim. Mektuplar yolda çok el değiştirir. Yalnız şunu bil: Bu günlerde sözünü tart, dilini tut.") },
    { id: "kosu", sim: "at", bil: () => ((S.w.race || {}).bestPlace || 9) <= 3, kos: _t("Bir at koşusunda ilk üçe girince"), ad: _t("Kazandığım koşu"), fx: [4, 2, 2],
      y: _t("Koşuda ilk üçe girdim! Bir gün Manisa ovasında seninle de koşalım."),
      c: _t("Haberin senden önce geldi; seyisler günlerdir seni konuşuyor. Benim doru at rüzgârı geçer ama köprüden korkar. Köprüsüz bir yol seçersek seni yenerim.") },
    { id: "cocukluk", sim: "agac", yk: 53, ad: _t("Çocukluğumuz"), fx: [6, 4, 0],
      y: _t("Manisa'daki dut ağacından düştüğün günü hatırladım. Dizini ben sarmıştım; anneme de ben söylemiştim, affet."),
      c: _t("Demek sendin! On yıldır Kethüda Hatun'dan şüpheleniyordum. Ağaç hâlâ burada; geçen gün altından geçtim, dizim sızladı. O yıllarda birbirimizden saklayacak hiçbir şeyimiz yoktu.") },
    { id: "siir", sim: "kalem", bil: () => knows("baba_siir") || kitap("gulistan", "kitap_fuzuli", "kitap_leyla", "kitap_mesnevi"), kos: _t("Bir şiir kitabı bitirince"), ad: _t("Bir beyit"), fx: [5, 3, 1], tr: { sosyal: 0.4 },
      y: _t("Sana sevdiğim bir beyti yazdım. Altına da kendi acemi beytimi ekledim; hangisi benim, bul bakalım."),
      c: _t("Kardeşim, seninkini hemen buldum: İkinci mısra aksıyor ama aksadığı yer güzel. Ben de geceleri yazıyorum. Bunu yalnız sana söylüyorum, gülme.") },
    { id: "anne", sim: "mum", bil: () => knows("anne_murad") || knows("anne_mektup"), kos: _t("Annenin mektuplarını merak edip öğrenince"), ad: _t("Annemizin geceleri"), fx: [4, 5, 1], ek: () => changeRel("anne", "sevgi", 3),
      y: _t("Senden haber gelmeyince annemizin kandili sönmüyor. Ona iki satır yazsan geceleri kısalır."),
      c: _t("Bunu bana o hiç yazmadı. Bundan sonra her cuma bir mektup yollayacağım; sen söylemiş olma. Kandilinin geç söndüğünü bilmek bana da dokundu.") },
    { id: "dava", sim: "terazi", bil: () => counter("adalet") >= 1, kos: _t("Arzuhal meclisinde adil bir hüküm verince"), ad: _t("İlk davam"), fx: [3, 4, 2], tr: { siyasi: 0.3 },
      y: _t("İlk davamı dinledim. Herkes bana bakınca ne diyeceğimi unuttum. Sana da oldu mu?"),
      c: _t("Oldu! Ben kadıya baktım, kadı bana baktı; biz bakışırken davacılar kapıda barışıp gitmiş. Sonra öğrendim: Önce en sessiz olana söz ver, o en doğrusunu bilir.") },
    { id: "saat", sim: "kumsaati", bil: () => knows("hoca_saat") || has("frenk_saati"), kos: _t("Frenk saatini birinden duyunca"), ad: _t("Frenk saati"), fx: [5, 2, 0], tr: { zeka: 0.3 },
      y: _t("Hocam Kahire'de gördüğü bir Frenk saatini anlatıp duruyor. Sen hiç içini gördün mü?"),
      c: _t("Gördüm, hatta söktüm! Toplarken bir çark arttı, kutuya sakladım. Saat hâlâ çalışıyor. Demek ki dünyada fazladan bir çark varmış. Saatçiye söyleme.") },
    { id: "casus", sim: "goz", bil: () => ark("casus") >= 4, kos: _t("Mektuplarını kimin okuduğunu bulunca"), ad: _t("Mektuplarımı okuyan"), fx: [2, 7, 2],
      y: _t("Sarayımda mektuplarımı Manisa'ya taşıyan birini buldum. Başkasına değil, sana soruyorum: Senin haberin var mıydı?"),
      c: _t("Kardeşim, ben yollamadım. Ama kapımda 'sizin iyiliğiniz için yaptık' diyenler var; onları buldum, uzak bir göreve yolladım. Önce bana sorduğun için sağ ol. Başka bir kardeş olsa sormazdı.") },
    { id: "soz", sim: "el", yk: 58, ad: _t("Aramızdaki söz"), fx: [5, 9, 3], ek: () => { S.w.counters.kardes_sozu = (S.w.counters.kardes_sozu || 0) + 1; },
      y: _t("Ne olursa olsun birbirimizin kapısına kılıçla gitmeyelim. Ben kendi adıma söz veriyorum."),
      c: _t("Kardeşim, mektubunu aldığım gece uyuyamadım. Söz büyük şeydir. Önce sen söyledin; ikinci olmaktan utanmam. Benim sözüm de sende dursun.") },
    { id: "gece", sim: "mum", yk: 63, ad: _t("Uykusuz geceler"), fx: [6, 5, 0],
      y: _t("Bazı geceler uyuyamıyorum. Sarayda herkes uyurken kendi adımlarımı duyuyorum."),
      c: _t("Ben de, kardeşim. Bunun yalnız bana mahsus olduğunu sanırdım. Uyku gelmeyince kandili yakıp bir gazel yazıyorum. Sen de yak; iki ayrı şehirde iki pencere aydınlık olsun.") },
    { id: "culus", sim: "tac", bil: () => !!S.w.counters.taht, gizli: 1, ad: _t("Babamın cülusu"), fx: [2, 3, 1],
      y: _t("Haberi aldım, ağabey. Babamız artık padişah. Bundan sonra ne yapacağız?"),
      c: _t("Kardeşim, haberi aldın. Babamız artık padişah; ben de onun büyük oğlu olarak Manisa'da kalıyorum. Bu yeni düzende hepimize düşen, ona sadık kalmak. Anneme benden el öp.") },
  ],
  // ---------------------------------------------------------------- Ablan İsmihan: İstanbul'da, liman kıyısındaki sarayında
  ismihan: [
    { id: "hal", sim: "mektup", tekrar: 1, ad: _t("Hal hatır"), fx: [3, 1, 0],
      y: _t("Ablacığım, seni özledim. Burada her şey yerli yerinde; yalnız sofrada senin yerin boş."),
      c: [_t("Canım kardeşim, mektubunu okurken güldüm; hâlâ o yaramaz çocuksun. İstanbul'a güz geldi, Boğaz'dan serin rüzgâr esiyor. Annemizi üzme."),
        _t("Canım kardeşim, mektubunu kalfalara da okudum. Hepsi 'ne kadar büyümüş' dedi. Ben demedim; sen benim için hep o dizine kadar çamurlu çocuksun."),
        _t("Kardeşim, mektubun tam sıkıldığım saatte geldi. Paşa seferde, konak sessiz. Sen yazınca bir oda daha ısınıyor.")] },
    { id: "konak", sim: "gemi", ad: _t("Penceresinden görünenler"), fx: [4, 2, 0],
      y: _t("Sarayının penceresinden ne görünüyor? Burada dağdan başka şey yok."),
      c: _t("Penceremden liman görünüyor. Sabahları kayıkları sayıyorum; elliyi geçerse o günü uğurlu sayıyorum. Dün kırk dokuzdu, birini ben uydurdum.") },
    { id: "yegenler", sim: "hediye", ad: _t("Yeğenlerime oyuncak"), fx: [5, 1, 0],
      y: _t("Yeğenlerime Kütahya işi iki topaç yolluyorum. Kavga etmesinler diye ikisi de aynı renk."),
      c: _t("Topaçlar geldi, iki vazo gitti. Döndüre döndüre Paşa'nın yazı odasına kadar girmişler. O odaya bu kadar rahat giren ilk misafirler onlar oldu.") },
    { id: "pasa", sim: "kalem", yk: 58, ad: _t("Paşa'ya nasıl yazmalıyım?"), fx: [3, 4, 0], tr: { siyasi: 0.3, sosyal: 0.3 }, ek: () => changeRel("sokollu", "guven", 1),
      y: _t("Enişteme yazarken her cümlemi üç kere siliyorum. Onunla nasıl konuşulur?"),
      c: _t("Kısa yaz, ölçülü yaz, iltifat etme. Bir de rakam koy; Paşa rakam görünce yumuşar. Evliliğimizin ilk ayında ona mektup değil, mutfak defterini yollamıştım. İlk o zaman güldü.") },
    { id: "tespih", sim: "hediye", bil: () => knows("anne_tespih"), kos: _t("Kethüda Hatun'dan annenin tespihini öğrenince"), ad: _t("Anneme hediye"), fx: [3, 3, 0], ek: () => { if (FACT.anne_bicak) learn("anne_bicak", "ismihan"); },
      y: _t("Annemizin tespihinin ipi kopmuş, taneleri halının altından çıktı. Ona ne alsam sevinir?"),
      c: _t("Kehribar, kardeşim; açık sarısından değil, balın koyusundan. Bir de sakın bıçak verme, 'dostluğu keser' der. Bir beyin karısı getirmişti, annem bir hafta yüzüne bakmadı.") },
    { id: "kase", sim: "tabak", bil: () => knows("anne_cini"), kos: _t("Kethüda Hatun'dan annenin kâselerini öğrenince"), ad: _t("Bir Kütahya kâsesi"), fx: [6, 2, 1],
      y: _t("Sana mavi beyaz bir Kütahya kâsesi yolluyorum. Annemin kimseye sildirmediklerinden."),
      c: _t("Kâse sağ salim geldi. İçine hiçbir şey koymadım, baş ucumda duruyor. Silmek isteyen kalfayı da kovaladım. Anneme çekmişim, ne yapayım.") },
    { id: "yol", sim: "fener", bil: () => ipucu() >= 1, kos: _t("Babanın gidişi hakkında bir ipucu bulunca"), ad: _t("Babamın yolculuğu"), fx: [1, 6, 1], tr: { gozlem: 0.3 },
      y: _t("Babam geceleyin, sancak açmadan yola çıktı. Oraya mı geliyor, bilen var mı?"),
      c: _t("Bana söylemediler, ben de sormadım. Yalnız dün gece limanda tek fener yanmadı; balıkçılar bile fısıldıyordu. Bir şey duyarsam 'havalar düzeldi' diye yazarım, sen anlarsın.") },
    { id: "kitap", sim: "kitap", bil: () => kitap("gulistan", "sehname", "kabusname", "siyer", "kitap_fuzuli", "kitap_leyla", "kitap_mesnevi", "kitap_humayun"), kos: _t("Bir kitap bitirince"), ad: _t("Bitirdiğim kitap"), fx: [4, 2, 1], tr: { zeka: 0.3 },
      y: _t("Bir kitap bitirdim. Sonunu sana yazmamak için kendimi zor tutuyorum."),
      c: _t("Sakın yazma! Aynısını Bedesten'den aldırdım, geceleri okuyorum. Kalfalar kapıda 'Sultanım uyudu' diyor, ben içeride sayfa çeviriyorum. Bakalım aynı yerde mi iç çekmişiz.") },
    { id: "golge", sim: "fener", bil: () => counter("karagoz") >= 1, kos: _t("Bir Karagöz gösterisi izleyince"), ad: _t("Karagöz gecesi"), fx: [5, 1, 0],
      y: _t("Karagöz izledik; Hocam gülmemek için sakalını ısırdı. Orada da perde kuruluyor mu?"),
      c: _t("Kuruluyor! Geçen gece perdedeki kapı ağası bizimkine tıpatıp benziyordu. Bizimki en önde oturdu, herkes güldü, o da güldü. Neye güldüğünü kimse söylemeye cesaret edemedi.") },
    { id: "sehir", sim: "kulak", yk: 63, ad: _t("İstanbul'da konuşulanlar"), fx: [2, 5, 1], tr: { siyasi: 0.3, gozlem: 0.3 },
      y: _t("Çarşıda, kapıda, hamamda ne konuşuluyor? Burada kimse bana doğrusunu söylemiyor."),
      c: _t("Ekmek küçüldü, söz büyüdü. Herkes seferden haber bekliyor; haber gelmeyince de uyduruyorlar. Sen uydurulanı değil, susulanı dinle. Kim konuşurken susuyorsa haber ondadır.") },
    { id: "murad", yuz: "murad", yk: 65, ad: _t("Ağabeyimiz"), fx: [3, 5, 0], ek: () => changeRel("murad", "sevgi", 3),
      y: _t("Ağabeyimle aramız iyi ama kapısındakiler beni sevmiyor. Bunu yalnız sana yazıyorum."),
      c: _t("Murad'ın kapısında çok adam var, gönlünde az. Sen gönlündekilerdensin; kapıdakilere değil, ona yaz. Ben de bu akşam ona yazacağım; içinde senin adın da geçecek, iyi bir yerde.") },
    { id: "gelin", sim: "kapi", yk: 69, ad: _t("Gelin gittiği yıl"), fx: [7, 6, 1],
      y: _t("Seni on yedi yaşında gelin ettiler. Sana hiç sormadım: Zor muydu?"),
      c: _t("İlk kış zordu. Konak büyüktü, ben küçüktüm; sofrada aramızda kırk adım vardı. Paşa bir gün hiçbir şey demeden sofrayı kısalttı. O gün alıştım. Bunu ilk soran sen oldun, kardeşim.") },
    { id: "culus", sim: "tac", bil: () => !!S.w.counters.taht, gizli: 1, ad: _t("Babamın cülusu"), fx: [2, 3, 1],
      y: _t("Babamın tahta oturduğunu öğrendim. Orada her şey nasıl?"),
      c: _t("Kardeşim! İstanbul baştan başa babamızın adıyla çalkalanıyor. Ben de annemizin yanına gelmeyi umuyorum. Sen kendine iyi bak.") },
  ],
  // ---------------------------------------------------------------- Baban Sultan Selim: yalnız tahta çıktıktan sonra yazılır
  baba: [
    { id: "hal", sim: "mektup", tekrar: 1, ad: _t("Hürmet ve selam"), fx: [2, 1, 1],
      y: _t("Devletlü babam, ellerinizden öperim. Kütahya sizi soruyor; bahçedeki yolunuzu her akşam süpürüyorlar."),
      c: [_t("Oğlum, mektubunu okurken Kütahya'nın bahçesi geldi gözümün önüne. Burada her şey mermer ve tören; orada sen vardın. Annene benden selam söyle."),
        _t("Mektubunu aldım. Yazın düzelmiş, sözün yerinde. Hocanı dinle, ata binmeyi bırakma. Seni unutmadım.")] },
    { id: "culus", sim: "tac", ad: _t("Cülus tebriği"), fx: [2, 3, 3],
      y: _t("Saltanatınız mübarek olsun, babam. Sancağınız emniyettedir; aklınız burada kalmasın."),
      c: _t("Oğlum, mektubunu aldım. Saltanat ağır bir yük; seni burada görmek isterdim. Sancağında iyi işler yap ki adın bana kadar gelsin.") },
    { id: "istanbul", sim: "cami", yk: 40, ad: _t("İstanbul nasıl?"), fx: [2, 2, 0],
      y: _t("İstanbul'u merak ediyorum, babam. Topkapı'nın sabahı nasıl olur?"),
      c: _t("Kalabalık, yorucu, gürültülü… Paşalar her gün başka bir şey ister. Sabah ezanından önce bir an sessizlik olur, bütün gün o anı ararım. Sen sancağının kıymetini bil.") },
    { id: "siir", sim: "kalem", bil: () => knows("baba_siir"), kos: _t("Kâtipten babanın gizli defterini öğrenince"), ad: _t("Selîmî mahlaslı beyit"), fx: [6, 4, 2],
      y: _t("Selîmî mahlaslı bir beyit okudum. Kimin yazdığını sormadım; yalnız çok beğendim."),
      c: _t("Defterimi ciltleyen kâtibe söyle, kızmadım, rahat uyusun. Beyti beğendiysen bir gün sana kendim okurum. Padişaha herkes 'güzel' der; doğrusunu sen söylersin.") },
    { id: "bahce", sim: "lale", bil: () => knows("baba_bahce"), kos: _t("Kâtipten babanın akşam yürüyüşünü öğrenince"), ad: _t("Bahçedeki yolu"), fx: [7, 3, 1],
      y: _t("Akşamüstü yürüdüğünüz yolda şimdi ben yürüyorum. Bahçe sizi arıyor, babam."),
      c: _t("Bu satırı okurken kapıyı kapattırdım. Havuzun başındaki üçüncü taş oynaktır, dikkat et; ben her seferinde basardım. Bir akşam benim yerime de otur.") },
  ],
};

export const yakinlik = to => { const r = S.w.rels[to] || {}; return Math.round(((r.sevgi || 0) + (r.guven || 0)) / 2); };
export const konuBul = (to, id) => (KONU[to] || []).find(k => k.id === id);
const yazildi = (to, id) => (S.w.letters.out || []).some(l => l.to === to && l.konu === id);
export const konuAcik = (to, k) => (!k.yk || yakinlik(to) >= k.yk) && (!k.bil || !!k.bil());
// Şimdi yazılabilecek konular: yeniler önce, her zaman yazılabilen selam en sonda
export const acikKonular = to => KONU[to].filter(k => konuAcik(to, k) && (k.tekrar || !yazildi(to, k.id))).sort((a, b) => (a.tekrar || 0) - (b.tekrar || 0));
// Kapalı konular: açılmaya en yakın olan önce
export const kapaliKonular = to => KONU[to].filter(k => !k.gizli && !konuAcik(to, k)).sort((a, b) => (a.bil && !a.bil() ? 1 : 0) - (b.bil && !b.bil() ? 1 : 0) || (a.yk || 0) - (b.yk || 0));
export const konuNeden = (to, k) => k.bil && !k.bil() ? k.kos : _t`Yakınlık ${k.yk} olunca (şimdi ${yakinlik(to)})`;
// Kaç konu açıldı, toplam kaç konu var (gizli olanlar sayılmaz)
export const konuSayi = to => { const l = KONU[to].filter(k => !k.gizli); return [l.filter(k => konuAcik(to, k) || yazildi(to, k.id)).length, l.length]; };
