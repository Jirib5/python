// Sohbetler: annen, hocan ve Ferhad Ağa her konuşmada başka bir şey anlatır.
// Konuların bir kısmı öğüttür: oyunun işleyişini (yorgunluk, hamam, hediyeler, at, itibar,
// kitaplar, rüyalar, devlet işleri) kendi ağızlarından, üstü kapalı anlatırlar.
// Bir konu bir kez anlatılır; bazı öğütler (again) birkaç gün sonra yeniden açılabilir.
import { _t, isEN } from "./i18n.js";
import { S, dayIndex, counter, addCounter, hasTagToday } from "./state.js";
import { changeRel, fatherAway, growTrait } from "./sim.js";
import { knows } from "./facts.js";
import { BOOKS } from "./config.js";
import { weekday, weekdayNo } from "./util.js";

const T = id => S.p.traits[id] || 0;
const rel = (id, d) => ((S.w.rels[id] || {})[d] || 0);
const ch = () => S.w.chapter;
const day = () => dayIndex();
const told = () => (S.w.told = S.w.told || {});
const booksDone = () => BOOKS.filter(b => (S.w.books[b.id] || 0) >= b.days).length;
const giftsGiven = () => Object.keys(S.w.counters).some(k => k.startsWith("hediye_") && S.w.counters[k] > 0);
const sentTo = id => S.w.letters.out.some(l => l.to === id);
const itb = () => S.w.itibar ?? 10;
const raceWonRecently = () => { const r = S.w.race || {}; return r.lastPlace === 1 && r.last >= day() - 1; };
const tomorrow = () => weekday(day() + 1);

// p: öncelik (3 acil öğüt, 2 duruma uygun öğüt, 1 hikâye). seq: hikâyeler sırayla anlatılır.
// hint: öğüt (günlüğe "Öğüt" olarak düşer). again: kaç gün sonra yeniden açılabilir.
export const TALKS = {
  anne: [
    // ---------- duruma göre öğütler
    { id: "a_zihin", p: 3, hint: 1, again: 3, when: () => S.p.mental >= 60,
      text: _t`Annen yüzüne dikkatle bakıyor: "Gözlerin kızarmış. Kafanı bu kadar yorma, oğlum; yorgun akıl ne ders tutar ne söz. Bu gece erken yat. Sabah her şey daha açık görünür."`,
      j: _t("Annen yorgun kafanın ders tutmadığını, erken yatmanı söyledi.") },
    { id: "a_beden", p: 3, hint: 1, again: 3, when: () => S.p.physical >= 60,
      text: _t`"Omuzların düşmüş." Annen eliyle omzunu yokluyor. "Hamama git; tellak bir keselesin, sıcak su yorgunluğu alır götürür. Yalnız geç kalma, külhan akşam ezanıyla söner."`,
      j: _t("Annen yorgunluğunu atmak için hamama gitmeni öğütledi.") },
    { id: "a_harclik_az", p: 3, hint: 1, again: 4, when: () => S.w.akce < 10,
      text: _t`Annen keseni görüp gülümsüyor: "Yine dibini mi gördün? Harçlığın haftada bir, cuma sabahı gelir. Hepsini bir anda harcama; cumayı düşünen, cumartesi aç kalmaz."`,
      j: _t("Annen harçlığının her cuma sabahı geldiğini hatırlattı.") },
    { id: "a_kosu", p: 3, when: raceWonRecently,
      text: _t`"Koşuyu kazanmışsın!" Annenin gözleri parlıyor. "Bütün harem konuşuyor; cariyeler pencereden seyretmiş." Sonra sesi yavaşlıyor: "Ama dikkat et, oğlum. Övgü en tatlı zehirdir. Bugün alkışlayan, yarın düşmeni bekler."`,
      fx: () => changeRel("anne", "saygi", 2) },
    { id: "a_kitap_bitti", p: 3, when: () => hasTagToday("kitap"),
      text: _t`"Hocan bugün kethüdaya haber göndermiş: 'Şehzade kitabını bitirdi,' diyormuş." Annen başını okşuyor. "Baban da çok okurdu senin yaşında. Kitap insanı yalnız bırakmaz."`,
      fx: () => changeRel("anne", "sevgi", 1) },
    { id: "a_ok", p: 2, when: () => S.w.best.archery >= 35,
      text: _t`"Ferhad Ağa'nın senin okunu övdüğünü duydum. O adam kolay kolay kimseyi övmez." Annen gülümsüyor. "Ama okun kadar sözün de hedefi bulsun isterim."` },
    { id: "a_mektup", p: 2, hint: 1, when: () => !sentTo("murad") && day() >= 1,
      text: _t`Annen kalemini bırakıyor: "Ağabeyine yazdın mı? Kardeşler arasındaki yol uzarsa araya başkaları girer, oğlum. Odanda kâğıt kalem var; ulak her sabah yola çıkar."`,
      j: _t("Annen Murad'a mektup yazmanı istedi.") },
    { id: "a_sofra", p: 2, hint: 1, when: () => !counter("sofra_toplam") && day() >= 1,
      text: _t`"Dün akşam yerin boştu." Annenin sesi sitemli. "Sofra bu sarayda yalnız yemek yenen yer değildir; kim kime yakın, orada belli olur. Akşam yedide seni bekliyorum."`,
      j: _t("Annen akşam sofrasına gelmeni istedi (19:00).") },
    { id: "a_hediye", p: 2, hint: 1, when: () => !giftsGiven() && day() >= 1,
      text: _t`"İnsanın gönlü küçük bir hediyeyle açılır," diyor annen. "Ama rastgele hediye verme; kimin neyi sevdiğini bil. Kethüda Hatun bu sarayda herkesin neyi sevdiğini bilir." Göz kırpıyor. "Benim neyi sevdiğimi de."`,
      j: _t("Annen hediyeden önce kimin neyi sevdiğini öğrenmeni söyledi; Kethüda Hatun bilirmiş.") },
    { id: "a_bahsis", p: 2, hint: 1, when: () => S.w.akce >= 100,
      text: _t`"Kesen dolmuş görüyorum." Annen kaşını kaldırıyor. "Akçe yerinde durmaz: ya iş görür ya kaybolur. Bahşişi bilerek ver. Bir dili çözen beş akçe, on dedikodudan iyidir."`,
      j: _t("Annen bahşişin bilerek verildiğinde dil çözdüğünü söyledi.") },
    { id: "a_at", p: 2, hint: 1, when: () => S.w.horse.bond < 40 && day() >= 1,
      text: _t`"Seyis Hasan'ı gördüm, Kırat'tan yakınıyordu: 'Şehzadem binmeden önce onu bir tımar etse, hayvan sahibini tanır,' diyor." Annen gülümsüyor. "Hayvan da insan gibidir. Emeği görür, unutmaz. Hasan da hayvanına iyi bakanı sever."`,
      j: _t("Annen Kırat'ı tımar etmeni, seyisin atına iyi bakanı sevdiğini söyledi.") },
    { id: "a_itibar", p: 2, hint: 1, when: () => itb() < 15 && day() >= 2,
      text: _t`"Kütahya halkı seni tanımıyor, oğlum." Annen pencereye bakıyor. "Şehzade yalnız sarayın içinde yaşamaz. Porsuk çayırındaki koşularda görün. Halk at üstündeki şehzadeyi unutmaz."`,
      j: _t("Annen adını duyurmak için koşulara katılmanı öğütledi.") },
    { id: "a_kitap", p: 2, hint: 1, when: () => !booksDone() && day() >= 1,
      text: _t`"Hocan Siyer'i bitirmeni bekliyor, bana da söyledi." Annen gülüyor. "Kitap bir oturuşta bitmez. Her gün bir bölüm okursan bir gün bakarsın, sonuna gelmişsin."`,
      j: _t("Annen kitapların her gün birer bölüm okunarak bittiğini söyledi.") },
    { id: "a_ruya", p: 2, hint: 1, when: () => ((S.w.dreams || {}).seen || []).length > 0,
      text: _t`"Bu gece rüya gördün mü? Sabah olunca bana anlat." Annen tespihini çeviriyor. "Rüyayı tabir etmeden bırakmazlar. Bazısı uyarıdır, bazısı müjde. Hocana da anlat; o başka türlü yorar."`,
      j: _t("Annen rüyalarını ona ya da hocana anlatmanı istedi.") },
    { id: "a_ferhad", p: 2, hint: 1, when: () => rel("ferhad", "sevgi") < 33,
      text: _t`"Ferhad Ağa'yı kırmışsın, duydum." Annen ciddileşiyor. "Asker gönlü kolay kazanılmaz, ama bir kez kaybettin mi bir daha bulamazsın. Onun dostluğu bir gün sana bir ordudan değerli olabilir."` },
    { id: "a_yol", p: 2, hint: 1, when: () => day() >= 2,
      text: _t`"Her şehzade bir şeyde iyi olur," diyor annen. "Murad şiirde, ablan sözde… Sen kendini dinle. Ok mu, kalem mi, söz mü? Hepsini birden isteyen hiçbirine ulaşamaz. Ama birini seçen, öbürlerini de sonra kazanır."`,
      j: _t("Annen bir yolda ustalaşmanı öğütledi.") },
    { id: "a_sabir", p: 2, hint: 1, when: () => T("sabir") < 14 && day() >= 1,
      text: _t`"Sabırsız adam sarayda ilk düşendir." Annen hafifçe gülüyor. "Baban gençken çok sabırsızdı; dedeni kaç kez kızdırdı, bilsen… Bahçede havuzun başına otur, suyun sesini dinle. Sabır da öğrenilir."`,
      j: _t("Annen sabrı bahçede havuz başında oturarak öğrenebileceğini söyledi.") },
    { id: "a_gozlem", p: 2, hint: 1, when: () => T("gozlem") < 14 && day() >= 1,
      text: _t`"Bir odaya girdiğinde önce kimin nerede oturduğuna bak," diyor annen. "Kim susuyor, kim fazla gülüyor? Sofrada sessizce izlemek de bir derstir. Sarayda gözünü açık tutan yaşar."`,
      j: _t("Annen sofrada ve sarayda gözünü açık tutmanı öğütledi.") },
    // ---------- ikinci bölüm
    { id: "a_ch2_kulak", p: 2, hint: 1, need: 65, when: () => ch() === 2,
      text: _t`Annen cariyeleri dışarı gönderiyor, sonra fısıldıyor: "Bu günlerde herkes fısıldıyor. Fısıltıya kulak ver ama kimseye bir şey söyleme. Bu sarayın duvarlarının kulağı var, oğlum. Hem de iki kulağı."`,
      j: _t("Annen sarayda kulak olduğunu ima etti.") },
    { id: "a_ch2_guven", p: 3, when: () => ch() === 2 && !S.w.counters.ipucu_anne && rel("anne", "guven") < 60,
      text: _t`Annen gözlerinin içine bakıyor: "Bana babanı soracaksın, biliyorum. Sabret. Bir gün sana her şeyi anlatacağım. O gün bana güvendiğini bileyim, ben de sana güveneyim."`,
      j: _t("Annen babanı anlatmak için önce sana güvenmek istediğini söyledi.") },
    { id: "a_ch2_metin", p: 1, when: () => ch() === 2,
      text: _t`Annen hesap defterine eğilmiş ama kalemi oynamıyor. "Ben bu sarayda çok gece geçirdim, oğlum. Bekleyen gecenin uzun olduğunu bilirim. Sen üzülme; annen burada."`,
      fx: () => changeRel("anne", "sevgi", 1) },
    // ---------- üçüncü bölüm
    { id: "a_ch3_istanbul", p: 2, when: () => ch() >= 3,
      text: _t`"İstanbul'da her şey başka olacak." Annen sandıklara bakıyor. "Yeni Saray'da her köşede bir göz, her kapıda bir kulak var. Orada dostunu da düşmanını da gülümserken tanıyamazsın."` },
    { id: "a_ch3_murad", p: 2, when: () => ch() >= 3,
      text: _t`"Ağabeyin artık veliaht." Annen sesini alçaltıyor. "Ona yazacağın her mektup okunacak, yalnız onun tarafından değil. Kelimelerini seç, oğlum. Bir kelime bir ömür hatırlanır."` },
    { id: "a_ch3_yuk", p: 2, hint: 1, need: 65, when: () => ch() >= 3,
      text: _t`Annen ellerini dizine koyuyor: "Bir gün devletin yükü omzuna binerse, bil ki yalnız kılıç yetmez. Hazineyi bilen, askerin ulufesini vaktinde veren, reayayı ezmeyen ayakta kalır. Baban bunu bilir. Sen de öğren."`,
      j: _t("Annen devletin hazine, ulufe ve reaya üzerinde durduğunu anlattı.") },
    { id: "a_ch3_dede", p: 2, when: () => ch() >= 3,
      text: _t`"Deden kırk altı yıl hüküm sürdü," diyor annen. "Onu ilk gördüğümde yüzüne bakamadım. Herkes ondan korkardı ama torunlarını görünce yumuşardı." Gözlerini siliyor. "Rahmetli seni bir kez kucağına almıştı. Sen hatırlamazsın."`,
      fx: () => changeRel("anne", "sevgi", 1) },
    // ---------- yaptıklarına tepki
    { id: "a_kotu_hediye", p: 3, when: () => counter("kotu_hediye_anne") > 0,
      text: _t`Annen sana bir süre bakıyor: "Geçen gün verdiğin hediye… neyse." Kalemini bırakıyor. "Bazen insan ne verildiğini değil, neden verildiğini merak eder, oğlum. Bir derdin varsa bana söyle; hediyeyle değil, dilinle."` },
    { id: "a_kordon", p: 3, when: () => ((S.w.tastes || {}).ipek_kordon || {}).anne != null,
      text: _t`Annen kapıyı kendi eliyle kapatıyor, sürgüyü çekiyor. "O kordonu nereden buldun? Kim verdi sana?" Ellerin arasına alıyor yüzünü. "Bu sarayda biri sana bir şey mi fısıldıyor? Bana söyle. Kim olursa olsun."`,
      fx: () => changeRel("anne", "guven", -2) },
    // ---------- yakınlaştıkça açılanlar (dost ve sırdaş)
    { id: "a_taslar", p: 2, hint: 1, need: 55, when: () => day() >= 2,
      text: _t`Annen satranç taşlarını diziyor. "Saray bir satranç tahtasıdır, oğlum. Ferhad Ağa'nın sipahileri, hocanın sözü, kâtibin kalemi… Her biri bir taş. Taşlarını tanımayan ilk hamlede kaybeder."`,
      j: _t("Annen sarayın bir satranç tahtası olduğunu, herkesin bir taş olduğunu söyledi: insanları kazan.") },
    { id: "a_sokollu", p: 2, hint: 1, need: 72, when: () => day() >= 3,
      text: _t`Annen sesini iyice alçaltıyor: "Enişten Sokollu'yu unutma. Devletin kapısı onun elindedir; bir gün o kapıyı kime açacağına o karar verir." Gözlerini senden ayırmıyor. "Ablan İsmihan'a sık yaz. Sokollu karısını dinler."`,
      j: _t("Annen devletin kapısının Sokollu'nun elinde olduğunu, ablan İsmihan aracılığıyla onun gönlünü kazanmanı ima etti.") },
    { id: "a_sir_murad", p: 1, seq: 1, need: 80,
      text: _t`Annen içini döküyor: "Ağabeyin tahtın varisi. Ama ben anayım. Bir rüya görüyorum: ikiniz bir köprünün iki ucundasınız ve köprü yanıyor." Elini sıkıyor. "Sakın birbirinize kılıç çekmeyin."`,
      j: _t("Annen, Murad'la aranızda bir gün taht kavgası çıkmasından korktuğunu söyledi."), fx: () => { changeRel("anne", "sadakat", 4); changeRel("anne", "guven", 2); } },
    { id: "a_sir_ayna", p: 1, seq: 1, need: 68,
      text: _t`Annen sandığından altın işlemeli küçük bir ayna çıkarıyor. "Bunu bana babam vermişti. Saraya geldiğimde elimde bir bu kalmıştı." Aynayı sana tutuyor. "Babanın kaşları, benim gözlerim. Ama bakışın senin."`,
      fx: () => changeRel("anne", "sevgi", 2) },
    // ---------- hikâyeler (sırayla)
    { id: "a_manisa", p: 1, seq: 1,
      text: _t`Annen sana Manisa'daki yıllarını anlatıyor: ağabeyin Murad'ın doğduğu sarayı, bahçedeki büyük çınarı. "Sen orada doğdun," diyor, "o çınarın gölgesinde sekiz yaşına kadar koştun. Hatırlıyor musun?"`, j: _t("Annen Manisa yıllarını anlattı.") },
    { id: "a_harem", p: 1, seq: 1,
      text: _t`Annen hesap defterini kapatıyor: "Harem bir devlet gibidir, oğlum. Kimin ne istediğini bilmezsen, kimin ne yapacağını da bilemezsin."`, j: _t("Annen haremin düzeninden söz etti.") },
    { id: "a_ismihan", p: 1, seq: 1,
      text: _t`Annen İsmihan'dan gelen eski bir mektubu okuyor sana. Ablanın İstanbul'daki konağını, Paşa'nın uzun yokluklarını anlatıyor. "Kadın kısmı bekler," diyor, "ama beklerken boş durmaz."`, j: _t("Annen ablan İsmihan'ın mektubunu okudu.") },
    { id: "a_hurrem", p: 1, seq: 1, need: 50,
      text: _t`"Büyükannen Hürrem Sultan beni çok severdi," diyor annen. "Sekiz yıl oldu vefat edeli. Bana bir şey öğretti: 'Sarayda sevgi bir kalkandır, ama tek kalkan değildir.' O gün anlamadım. Şimdi her gün anlıyorum."`, j: _t("Annen büyükannen Hürrem Sultan'ın öğüdünü anlattı.") },
    { id: "a_uzak", p: 1, seq: 1, need: 65,
      text: _t`Annen pencereden bakıyor. "Ben bu saraya çok uzaklardan, denizin öbür yakasından geldim. Dilimi de adımı da burada yeniden öğrendim. Nurbanu: 'ışığın hanımı'. Adımı hak etmeye çalıştım, oğlum."`, j: _t("Annen saraya uzaklardan geldiğini anlattı.") },
    { id: "a_iyi", p: 1, seq: 1,
      text: _t`Annen ellerini tutuyor: "Sen yumuşak kalpli çocuksun. Bu iyi; ama sarayda herkes senin kadar iyi niyetli değil."`, j: _t("Annen seni sarayın insanlarına karşı uyardı.") },
    { id: "a_bayezid", p: 1, seq: 1, need: 65, when: () => ch() >= 2,
      text: _t`Annen bir adı fısıldıyor: "Bayezid." Amcan. "Babanla amcan birbirine kılıç çekti. Sonra İran'a kaçtı, oradan da…" Bitirmiyor. "Kardeş kavgası nereye varır, gördük."`,
      j: _t("Annen amcan Bayezid'in babanla savaşını ve acı sonunu anlattı."), fx: () => changeRel("anne", "guven", 1) },
    { id: "a_cini", p: 1, seq: 1,
      text: _t`Annen rafındaki mavi beyaz kâseyi gösteriyor. "Kütahya'nın çinisi İznik'inki kadar ünlü değil, ama bana daha sıcak gelir. Usta Ermeni çinicilerin elinden çıkar; her birinde bir dua saklıdır."`, j: _t("Annen Kütahya çinilerini anlattı.") },
  ],
  hoca: [
    // ---------- gerçek beyitler (yalnızca kaynağı bilinen dizeler)
    { id: "h_fuzuli", p: 2, when: () => day() >= 2,
      text: _t`Hoca kitabını kapatıp bir beyit okuyor: "Aşk derdiyle hoşem, el çek ilâcımdan tabîb / Kılma dermân kim helâkim zehr-i dermânındadır." Sonra açıklıyor: "Fuzuli'nin sözü. Yani 'Aşk derdinden memnunum, hekim, ilacını bırak; senin ilacın beni öldürür.' Bağdat'ta yaşadı, geçen yıllarda vefat etti. Şiir böyle olur: az sözle çok şey söyler."`,
      j: _t("Hoca Fuzuli'nin 'Aşk derdiyle hoşem' beytini okuyup anlattı.") },
    { id: "h_baki", p: 3, when: () => ch() >= 2,
      text: _t`Hoca gözlerini siliyor: "Şair Bâkî, deden Süleyman Han için bir mersiye yazmış, İstanbul'da dilden dile dolaşıyor: 'Kadrini seng-i musallâda bilip ey Bâkî / Durup el bağlayalım karşına nevbet nevbet.' Yani 'Değerini musalla taşında anladık; sırayla önünde el bağlayıp duralım.' Büyük adamın kıymeti çoğu zaman gidince bilinir, oğlum."`,
      j: _t("Hoca Bâkî'nin Kanuni için yazdığı mersiyeden bir beyit okudu.") },
    // ---------- öğütler
    { id: "h_uyku", p: 3, hint: 1, again: 3, when: () => S.p.mental >= 55,
      text: _t`Hoca gözlüğünün üstünden bakıyor: "Uykusuz göz harf tanımaz, şehzadem. Yorgunken okuduğun satır akılda durmaz. Kitabı kapatıp uyumak da ilimdendir."`,
      j: _t("Hoca yorgunken okunan satırın akılda durmadığını söyledi.") },
    { id: "h_dersler", p: 2, hint: 1,
      text: _t`Hoca parmaklarını sayıyor: "Arapça zihnini açar, tarih siyasete gözünü, şiir ve hat sabrını. Hangisine çalışırsan o yanın güçlenir. Ama her dersi günde bir kez yaparız; zihin de toprak gibidir, dinlenmek ister."`,
      j: _t("Hoca derslerin hangi yanını geliştirdiğini, aynı işin günde ikinci kez yarım fayda verdiğini anlattı.") },
    { id: "h_kitap", p: 2, hint: 1, when: () => !booksDone(),
      text: _t`"Bir kitap bir günde okunmaz," diyor hoca. "Her gün bir bölüm, ne fazla ne eksik. Acele eden çok okur, az anlar. Kolay kitap üç günde, zoru beş günde biter. Kütüphane sekizde açılır."`,
      j: _t("Hoca kitapların her gün bir bölüm okunarak bittiğini söyledi.") },
    { id: "h_divan", p: 2, hint: 1, when: () => !fatherAway(),
      text: _t`Hoca sesini alçaltıyor: "Babanın divanı sabahları kurulur. Kapı aralığından dinlemek de derstir, şehzadem. Benim derslerimden çok şey öğrenirsin orada: kim ne istiyor, nasıl istiyor, kim susuyor."`,
      j: _t("Hoca sabahları babanın divanını dinlemenin siyaset öğrettiğini ima etti.") },
    { id: "h_cuma", p: 3, hint: 1, again: 6, when: () => weekdayNo(day() + 1) === 4,
      text: _t`"Yarın Cuma, ders yok," diyor hoca. "Ama ilim tatil bilmez. Kütüphaneye uğra; ben de öğleden sonra oradayım."`,
      j: _t("Hoca Cuma günleri ders olmadığını, kütüphanede olacağını söyledi.") },
    { id: "h_ruya", p: 2, hint: 1, when: () => ((S.w.dreams || {}).seen || []).length > 0,
      text: _t`"Gece bir rüya gördüysen sabah bana anlat," diyor hoca. "Rüya nefsin aynasıdır; tabir eden de aynaya bakandır. Bazen bir rüya, insanın kendine söyleyemediğini söyler."`,
      j: _t("Hoca rüyalarını sabah ona anlatmanı istedi.") },
    { id: "h_gozlem", p: 2, hint: 1, when: () => T("gozlem") < 15,
      text: _t`Hoca pencereyi gösteriyor: "Gözlem de ilimdir. Pencereden şehre bak, avlunun kapısında kimin girip çıktığını izle. Dünyayı okumayan kitabı da okuyamaz."`,
      j: _t("Hoca gözlemin pencereden ve avludan dünyayı izleyerek geliştiğini söyledi.") },
    { id: "h_sabir", p: 2, hint: 1,
      text: _t`"Sabır acıdır, meyvesi tatlıdır," diyor hoca. "Sarayda en çok sabırsızlık yüzünden kelle gitmiştir. Sabırlı adamın aceleyle verdiği karar az olur; az olan pişmanlık da az olur."`,
      j: _t("Hoca sabrın aceleci kararların bedelini azalttığını söyledi.") },
    { id: "h_hazine", p: 2, hint: 1, when: () => ch() >= 2,
      text: _t`Hoca tahtaya bir zincir çiziyor: "Devletin direği hazinedir, hazinenin direği reaya. Reaya ezilirse hazine boşalır; hazine boşalırsa asker kazan kaldırır. Bu zinciri unutma, şehzadem. Bir halkası kopan zincir, zincir değildir."`,
      j: _t("Hoca devlet zincirini anlattı: reaya, hazine, asker.") },
    { id: "h_rusvet", p: 2, hint: 1, when: () => ch() >= 2,
      text: _t`"Rüşvet," diyor hoca, "bir devleti kurt gibi içten yer. Önce kimse görmez. Sonra bir sabah bakarsın, ev çökmüş. Rüşveti kesmek de pahalıdır: alanlar da susmaz. Ama kesmeyen, evini kurda bırakır."`,
      j: _t("Hoca rüşvetin devleti içten çürüttüğünü anlattı.") },
    { id: "h_tagsis", p: 2, hint: 1, when: () => ch() >= 3,
      text: _t`Hoca bir akçeyi parmaklarında çeviriyor: "Akçenin ayarını düşürmek kolay çözüm gibi görünür. Hazine bir gecede dolar. Ama asker parayı tartar, esnaf tartar; ertesi ay fiyatlar uçar, asker kazan kaldırır. Kolay yol çoğu zaman en pahalı yoldur."`,
      j: _t("Hoca akçenin ayarını düşürmenin bedelini anlattı.") },
    { id: "h_elci", p: 2, hint: 1, when: () => ch() >= 3,
      text: _t`"Komşuyla dost olmak, iki düşmanla birden savaşmaktan ucuzdur," diyor hoca. "Elçi göndermek de kılıç çekmek kadar cesaret ister. Hediye gönderen, mektup yazan devlet savaşı kazanmadan önce kazanır."`,
      j: _t("Hoca diplomasinin savaştan ucuz olduğunu söyledi.") },
    { id: "h_arzuhal", p: 2, hint: 1, need: 50, when: () => day() >= 1,
      text: _t`"Siyaset kitapta yazılı değildir, şehzadem," diyor hoca. "İnsanın yüzünde yazılıdır. Selamlıkta arzuhaller dinlenirken git, bir köşeye otur. Bir köylünün derdini dinlemek, Siyasetname'nin on sayfasına bedeldir."`,
      j: _t("Hoca selamlıkta arzuhal dinlemenin siyaseti öğrettiğini söyledi.") },
    { id: "h_satranc", p: 2, hint: 1, need: 50,
      text: _t`Hoca parmağıyla masaya bir kare çiziyor: "Satranç bilir misin? Abdi Efendi kütüphanede öğleden sonra tahtayı kurar. Satranç savaşın kitabıdır: her hamlenin bir bedeli var, her taşın bir görevi. Zihnini açar."`,
      j: _t("Hoca kütüphanede Abdi Efendi'yle satranç oynamanın zihni açtığını söyledi.") },
    { id: "h_taht", p: 2, hint: 1, need: 70, when: () => day() >= 2,
      text: _t`Hoca kapıyı kapatıyor: "Taht boşalınca İstanbul'a ilk varan oturur, şehzadem. Ama iki şeyi bilmek gerekir: yol nasıl kısalır, kapıyı kim açar." Parmağını kaldırıyor. "Yol ata, kapı sadrazama bakar."`,
      j: _t("Hoca, taht boşalınca İstanbul'a ilk varanın oturduğunu; yolun ata, kapının sadrazama baktığını ima etti.") },
    { id: "h_kahve", p: 3, when: () => ((S.w.tastes || {}).kahve_kese || {}).hoca != null && !told().h_kahve,
      text: _t`Hoca burnunu çekiyor, sonra sana dönüyor: "Üstün başın kahve kokuyor mu, şehzadem?" Gülümsüyor ama gözleri gülmüyor. "Şaka ediyorum. Ama o kese hâlâ aklımda."` },
    { id: "h_sir_bayezid", p: 1, seq: 1, need: 80,
      text: _t`Hoca pencereden bakıyor. "Bu odada bir şehzadeye daha ders verdim: amcan Bayezid'e. Zekiydi, cesurdu. Ama sabırsızdı. Sabırsız akıl önce sahibini keser." Sana dönüyor. "Bu yüzden sana sabrı öğretiyorum."`,
      j: _t("Hoca bir zamanlar amcan Bayezid'e de Kütahya'da ders verdiğini anlattı."), fx: () => { changeRel("hoca", "sadakat", 5); growTrait("sabir", 0.5); growTrait("siyasi", 0.3); } },
    // ---------- ikinci ve üçüncü bölüm
    { id: "h_ch2_sancak", p: 3, need: 55, when: () => ch() === 2,
      text: _t`"Hocam, bir şehzade sancağını izinsiz bırakabilir mi?" Hoca susuyor. "Ancak padişahın emriyle… ya da çok büyük bir hâl olunca." Bakışını kaçırıyor. "Bugün tarih çalışalım."`,
      j: _t("Hoca, bir şehzadenin sancağını ancak padişahın emriyle ya da büyük bir hâlde bırakabileceğini söyledi.") },
    { id: "h_ch2_kapi", p: 2, need: 50, when: () => ch() === 2,
      text: _t`Hoca dersin başında kapıyı kapatıyor, sürgüsünü çekiyor. "Fark ettin mi? Bu günlerde sözler sarayda çok yol alıyor. Ne söylediğine değil, kime söylediğine dikkat et."` },
    { id: "h_ch3_enderun", p: 2, when: () => ch() >= 3,
      text: _t`Hoca gülümsüyor ama gözleri buğulu: "İstanbul'da seni Enderun'un hocaları okutacak. Onlar beni çoktan geride bırakır." Sonra parmağını kaldırıyor: "Ama sen benim öğrencimsin. Bunu unutma."`,
      fx: () => changeRel("hoca", "sevgi", 1) },
    // ---------- tarih ve hikâyeler (sırayla)
    { id: "h_osman", p: 1, seq: 1,
      text: _t`Hoca Osman Gazi'nin rüyasını anlatıyor: Şeyh Edebali'nin evinde uyurken göbeğinden bir ağaç bitmiş, dalları dünyayı sarmış. "Rüya bir devlet oldu, şehzadem. Ama ağacı büyüten rüya değil, iki yüz altmış yıllık emektir."` },
    { id: "h_germiyan", p: 1, seq: 1,
      text: _t`"Bu şehrin hikâyesini bilir misin?" diyor hoca. "Kütahya Germiyanoğulları'nın başkentiydi. Yıldırım Bayezid, Germiyan beyinin kızıyla evlendi; Kütahya çeyiz olarak geldi. Bazen bir düğün, bir savaştan çok toprak kazandırır."` },
    { id: "h_fatih", p: 1, seq: 1,
      text: _t`Hoca Fatih'in İstanbul'u alışını anlatıyor: gemilerin karadan yürütülüşünü, Urban'ın döktüğü büyük topu. "Yirmi bir yaşındaydı, şehzadem. Ağabeyinden bir yaş büyük. Ama kırk yıllık vezirleri dinlemeyi de bilirdi."` },
    { id: "h_cem", p: 1, seq: 1, need: 50,
      text: _t`Hoca Cem Sultan'ı anlatıyor: ağabeyiyle taht kavgasını, Rodos'u, Avrupa'daki sürgününü. "Şairdi. Ama Frenkler onu rehine gibi elden ele dolaştırdı. Kardeş kavgasının bedelini hep devlet öder."`,
      j: _t("Hoca Cem Sultan'ın sürgün hikâyesini anlattı.") },
    { id: "h_yavuz", p: 1, seq: 1,
      text: _t`"Büyük deden Yavuz Sultan Selim sekiz yılda Mısır'ı aldı, kutsal emanetleri İstanbul'a getirdi," diyor hoca. "Ama kılıçla alınan kalemle tutulur. Onun aldığını deden kanunla tuttu."` },
    { id: "h_sinan", p: 1, seq: 1,
      text: _t`Hoca gülüyor: "Benim adaşım Koca Sinan İstanbul'da Süleymaniye'yi yaptı; kubbesi göğe asılı gibi durur. Sakın ikimizi karıştırma, şehzadem: o taşla yazar, ben mürekkeple. Onunki daha uzun yaşar."` },
    { id: "h_ezher", p: 1, seq: 1, when: () => knows("hoca_misir"),
      text: _t`Ezher'i sorunca hocanın gözleri parlıyor; Kahire'yi, Nil'i, kitapçılar çarşısını anlatıyor. "Gençtim; cebimde iki akçe, kafamda bin soru. İlim yolculuk ister, şehzadem. Ayakla değilse kitapla."`,
      fx: () => { changeRel("hoca", "sevgi", 3); growTrait("zeka", 0.3); } },
    { id: "h_gulistan", p: 1, seq: 1,
      text: _t`Hoca Sadi'den bir söz okuyor: "Ademoğulları bir bedenin uzuvlarıdır; bir uzuv acırsa öbürleri de rahat durmaz." Sonra ekliyor: "Bunu bir gün reayana bakarken hatırla."` },
    { id: "h_kanun", p: 1, seq: 1, need: 65, when: () => ch() >= 2,
      text: _t`Hoca Fatih'in kanunnamesinden söz açıyor, sonra yarıda bırakıyor. "Bazı kanunlar mürekkeple değil, kanla yazılmıştır. Okuması da zordur, şehzadem." Kitabı kapatıyor.` },
  ],
  ferhad: [
    { id: "f_yunus", p: 2, when: () => day() >= 3,
      text: _t`Ferhad Ağa kılıcını kınına koyup Yunus Emre'den bir dize mırıldanıyor: "Gelin tanış olalım, işi kolay kılalım / Sevelim sevilelim, dünya kimseye kalmaz." Sana dönüyor: "Askerin gönlünü kazanan komutan savaşı yarı kazanmıştır, şehzadem."`,
      j: _t("Ferhad Ağa Yunus Emre'nin 'dünya kimseye kalmaz' dizesini okudu.") },
    { id: "f_yorgun", p: 3, hint: 1, again: 3, when: () => S.p.physical >= 70,
      text: _t`Ferhad Ağa seni süzüyor: "Bugün olmaz, şehzadem. Bu hâlde kılıç tutarsan kendi bileğini kesersin. Git dinlen. Hamama gir, terini at; yarın gel."`,
      j: _t("Ferhad Ağa yorgunken talim etmemeni söyledi.") },
    { id: "f_ruzgar", p: 2, hint: 1,
      text: _t`Ferhad Ağa bayrağı gösteriyor: "Ok atarken önce şuna bak. Rüzgâr nişanı kaydırır; gözü keskin olan rüzgârı okur. Bir de iyi bir yay ve düzgün oklar… Hacı Ömer'in sandığında görürsün. Kötü okla iyi okçu olunmaz."`,
      j: _t("Ferhad Ağa okta rüzgârı okumayı, iyi yay ve oku anlattı.") },
    { id: "f_kilic", p: 2, hint: 1,
      text: _t`"Kılıçta acele eden ölür," diyor Ferhad Ağa. "Çizgiyi izle; tam altına geldiğinde vur. Kalkan taşıyan bir darbe fazla kaldırır, unutma. Cesaretin arttıkça vuracağın yer de genişler."`,
      j: _t("Ferhad Ağa kılıçta zamanlamayı, kalkanın bir darbe fazla taşıttığını anlattı.") },
    { id: "f_kosu", p: 2, hint: 1,
      text: _t`"Koşmak sıkıcı gelir," diyor Ferhad Ağa, "ama nefesi olmayan kılıcı da kaldıramaz. Dayanıklılık her şeyin anasıdır. Dayanıklı adam geç yorulur, çabuk toparlanır."`,
      j: _t("Ferhad Ağa koşunun dayanıklılık getirdiğini söyledi.") },
    { id: "f_at", p: 2, hint: 1,
      text: _t`Ferhad Ağa ahıra doğru bakıyor: "Koşuyu at kazanır, binici kaybeder. Atınla bağın güçlüyse son düzlükte sana her şeyini verir. Eyer, çul işe yarar ama gönül her şeyden önce gelir. Her gün tımar et."`,
      j: _t("Ferhad Ağa koşuda atla bağın önemini anlattı.") },
    { id: "f_cesaret", p: 2, hint: 1,
      text: _t`"Cesaret korkmamak değildir, şehzadem," diyor Ferhad Ağa. "Korkup yine de ileri adım atmaktır. Meydanda kendini sına. Cesaret de kol gibidir: çalıştırdıkça büyür."`,
      j: _t("Ferhad Ağa cesaretin meydanda sınanarak büyüdüğünü söyledi.") },
    { id: "f_ulufe", p: 2, hint: 1, when: () => ch() >= 2,
      text: _t`Ferhad Ağa kılıcını biliyor: "Asker ulufesini vaktinde alırsa dağı deler. Geç alırsa kendi ağasını deler. Bunu bir gün hatırla, şehzadem; benden duymuş ol."`,
      j: _t("Ferhad Ağa askerin ulufesinin vaktinde ödenmesi gerektiğini söyledi.") },
    { id: "f_sefer", p: 2, hint: 1, when: () => ch() >= 3,
      text: _t`"Seferde en çok askeri kılıç öldürmez," diyor Ferhad Ağa. "Hastalık öldürür, kış öldürür, açlık öldürür. Büyük orduyu uzağa götüren, dönüşünü de düşünmeli. Deden bunu bilirdi."`,
      j: _t("Ferhad Ağa seferde kışın ve hastalığın orduyu erittiğini anlattı.") },
    { id: "f_sipahi", p: 2, hint: 1, need: 55, when: () => day() >= 2,
      text: _t`Ferhad Ağa sipahileri gösteriyor: "Bunlar Germiyan sipahisi, şehzadem. Kütahya'da kime bağlanırlarsa, iş sıkışınca onun arkasında dururlar." Sana bakıyor. "Bir gün işaretinizi bekleyecek adamlar isterseniz, onları tanıyın."`,
      j: _t("Ferhad Ağa, Germiyan sipahisinin Kütahya'da bağlandığı kişinin arkasında durduğunu söyledi.") },
    { id: "f_engel", p: 2, hint: 1, need: 50,
      text: _t`"Koşuda engeli at atlamaz, binici atlatır," diyor Ferhad Ağa. "Engelden üç boy önce atı topla, son boyda bırak. Erken kalkarsan çite takılırsın, geç kalkarsan hendeğe düşersin. Kamçıyı da hep basma; atın nefesi kesesindeki akçe gibidir."`,
      j: _t("Ferhad Ağa koşuda engel zamanlamasını ve atın nefesini idareli kullanmayı anlattı.") },
    { id: "f_kordon", p: 3, when: () => ((S.w.tastes || {}).ipek_kordon || {}).ferhad != null,
      text: _t`Ferhad Ağa seni meydanın kenarına çekiyor: "O kordon meselesini kimseye anlatmadım, şehzadem. Sipahiler duysa bir daha yüzünüze bakmazlar." Sesi sert ama alçak. "Bir daha olmasın."`,
      fx: () => changeRel("ferhad", "saygi", -1) },
    { id: "f_sir_vuk", p: 1, seq: 1, need: 80,
      text: _t`Ferhad Ağa yere oturuyor. "Köyümde bana Vuk derlerdi; kurt demek. Ferhad adını devşirme kâtibi verdi." Gülüyor. "Bunu kimseye söylemedim. Bir gün bana 'Vuk' derseniz, nerede olursam gelirim."`,
      j: _t("Ferhad Ağa sana köyündeki adını söyledi: Vuk, yani kurt. Otuz yıldır kimseye söylememiş."), fx: () => { changeRel("ferhad", "sadakat", 8); addCounter("ferhad_vuk"); } },
    { id: "f_ocak", p: 1, seq: 1, need: 50,
      text: _t`Ferhad Ağa yayını bırakıyor: "Ocakta ilk öğrendiğim şey sabırdı. Sonra ok. Sonra susmak. Susmayı öğrenmesi en uzun sürdü." Gülüyor. "Hâlâ öğreniyorum."` },
    { id: "f_mohac", p: 1, seq: 1,
      text: _t`"Mohaç'ı eski sipahilerden dinledim," diyor Ferhad Ağa. "İki saat sürmüş derler. Macar kralı kaçarken bir derede boğulmuş. Ama o iki saatin hazırlığı iki yıl sürmüş. Savaş, savaştan önce kazanılır."` },
    { id: "f_bali", p: 1, seq: 1,
      text: _t`Ferhad Ağa Bali'yi gösteriyor: "Şu oğlanı görüyor musun? Geldiğinde yayı geremiyordu. Şimdi meydanın en iyi kılıççısı. İnsan çalışınca kendine bile şaşırır, şehzadem."` },
    { id: "f_kirat", p: 1, seq: 1, need: 45,
      text: _t`"Kırat iyi hayvandır," diyor Ferhad Ağa. "Ama huysuzdur; sahibini sınar. Sabırla yaklaşırsan seni ölüme bile taşır. Benim ilk atım da öyleydi; adı Yıldız'dı."` },
  ],
};

// Tekrar tekrar söylenebilecek gündelik sözler
const SMALL = {
  anne: [
    _t`Annen sana günün dedikodularını anlatıyor: hangi cariyenin kime küstüğünü, mutfakta helvanın neden yandığını. Gülüyorsunuz.`,
    _t`Annen kethüdayla hesaplara bakıyor; arada sana dönüp bir şey soruyor, cevabını dinliyor, sonra yine deftere eğiliyor.`,
    _t`Annen saçını düzeltiyor, yakanı ilikliyor. "Şehzade gibi dur," diyor. "Herkes seni görüyor."`,
    _t`Annen nakışındaki yanlış ilmeği söküyor. "Bak," diyor, "tek ilmek bütün gülü bozmuş." Bir süre onu seyrediyorsun; gül yavaş yavaş düzeliyor.`,
    _t`Annen iki şerbet doldurtuyor, senin kâseni kendi eliyle tadıyor. "Âdet," diyor. Gülüyor ama tatmayı hiç unutmuyor.`,
    _t`Annen bir kuru gül yaprağını mektubun arasına koyuyor. "İsmihan açınca Kütahya kokacak." Zarfı mühürlemeyi sana bırakıyor.`,
    _t`Kedi ikinizin arasına yatıyor. Annen konuşmayı bırakıp fısıldıyor: "Kalkma sakın." İkiniz de uzun süre kıpırdamıyorsunuz.`,
    _t`Annen eski bir türkü mırıldanıyor, sözlerini yarıda unutuyor. Sen tamamlıyorsun. "Nereden biliyorsun?" diyor. "Senden," diyorsun.`,
    _t`Annen pencereden avluyu gösteriyor: "Şu yürüyen adam bugün üç kez geçti." Sen de saymaya başlıyorsun. Dördüncüde ikiniz de gülüyorsunuz.`,
  ],
  hoca: [
    _t`Hoca bir beyit okuyor, sonra anlamını soruyor. Cevabını beğenince sakalını sıvazlıyor.`,
    _t`Hoca sana harflerin ebcet değerlerini gösteriyor; bir kelimenin sayısını bulmak, bir bilmeceyi çözmek gibi.`,
    _t`Hoca kitaplardan, eski hocalarından, Kahire'nin kalabalığından söz ediyor. Zaman nasıl geçiyor, anlamıyorsun.`,
  ],
  ferhad: [
    _t`Ferhad Ağa yayının kirişini değiştiriyor, sana nasıl gerileceğini gösteriyor.`,
    _t`Ferhad Ağa sipahilerin talimini seyrediyor, arada bir bağırıp birinin duruşunu düzeltiyor.`,
    _t`Ferhad Ağa sana kışladan bir hikâye anlatıyor; sonunda ikiniz de kahkahayı basıyorsunuz.`,
  ],
};

// ---------- yakınlık: sevgi ve güvenin ortalaması
// Öğütler "Yakın" (50), sırlar "Dost" (65) ve "Sırdaş" (80) olunca açılır. Kimse bildiğini
// ilk gün söylemez; önce seni tanımak ister.
export const closeness = id => { const r = S.w.rels[id] || {}; return ((r.sevgi || 0) + (r.guven || 0)) / 2; };
// İngilizcede ayrı yazılır: "Close" sözü "Friend"den yakın durduğu için sıra ters okunuyordu
export const TIERS = isEN ? [[80, "Trusted"], [65, "Close"], [50, "Friendly"], [35, "Familiar"], [0, "Distant"]] : [[80, _t("Sırdaş")], [65, _t("Dost")], [50, _t("Yakın")], [35, _t("Tanıdık")], [0, _t("Mesafeli")]];
export const tierOf = v => TIERS.find(t => v >= t[0])[1];
export const nextTier = v => { const up = TIERS.slice().reverse().find(t => t[0] > v); return up ? { at: up[0], name: up[1] } : null; };
const needOf = t => t.need ?? (t.p >= 3 ? 0 : t.hint ? 50 : 0);
// Bilgiyi saklarken söyledikleri: aranız ısınınca anlatacaklarını sezdirirler
const HOLD = {
  anne: [
    _t`Annen bir şey söyleyecek gibi oluyor, sonra vazgeçiyor: "Bazı şeyleri zamanı gelince anlatırım, oğlum."`,
    _t`Annen gözlerini kaçırıyor: "Sen daha bunları düşünme." Ama bir şey sakladığı belli.`,
    _t`Annen tespihini çekiyor, susuyor. "Bana biraz daha yakın dur," diyor sonunda. "O zaman konuşuruz."`,
  ],
  hoca: [
    _t`Hoca seni süzüyor: "Önce dersine çalış, şehzadem. Sohbetin sırası sonra gelir."`,
    _t`Hoca bir şey söyleyecek gibi oluyor, sonra kitabına dönüyor: "Her sözün bir vakti var."`,
    _t`Hoca sakalını sıvazlıyor: "Bilgi emanettir, şehzadem. Emanet, ehline verilir." Sonra konuyu değiştiriyor.`,
  ],
  ferhad: [
    _t`Ferhad Ağa omuz silkiyor: "Asker lafı meydanda edilir, şehzadem. Önce bir ok at, sonra konuşuruz."`,
    _t`Ferhad Ağa seni tepeden tırnağa süzüyor: "Seni daha iyi tanımam lazım, şehzadem."`,
    _t`Ferhad Ağa kılıcını biliyor, cevap vermiyor. Sipahileri gösterip "Onlar bile bana güvenmeyi yıllarca öğrendi," diyor.`,
  ],
};
const pickR = a => a[Math.floor(Math.random() * a.length)];

export function pickTalk(who) {
  const d = day(), list = TALKS[who] || [], cl = closeness(who);
  const elig = list.filter(t => (!t.when || t.when()) && (told()[t.id] === undefined || (t.again && d - told()[t.id] >= t.again)));
  const ok = elig.filter(t => cl >= needOf(t)), locked = elig.filter(t => cl < needOf(t) && (t.hint || t.need >= 65));
  const urgent = ok.filter(t => t.p >= 3), hints = ok.filter(t => t.p === 2), lore = ok.filter(t => t.p === 1);
  if (urgent.length) return pickR(urgent);
  // Anlatacakları var ama aranız henüz yetmiyor: bazen bunu sezdirirler
  if (locked.length && (Math.random() < 0.35 || (!hints.length && !lore.length))) return { hold: true, need: Math.min(...locked.map(needOf)) };
  // Öğütle hikâye karışık gelir: öğüt üstü kapalı kalsın.
  if (hints.length && (!lore.length || Math.random() < 0.55)) return pickR(hints);
  if (lore.length) return lore.find(t => t.seq) || lore[0];
  return null;
}

// Bir sohbeti yaşa: metni döndürür, etkilerini uygular, günlüğe yazar.
export function useTalk(who) {
  const t = pickTalk(who);
  if (t && t.hold) {
    const cl = closeness(who), nx = nextTier(cl);
    return { text: pickR(HOLD[who] || SMALL[who]) + "\n\n" + (nx ? _t`(Aranız ısındıkça daha çok şey anlatır. Yakınlık: ${tierOf(cl)}; ${nx.name} olunca yeni şeyler açılır.)` : _t`(Aranız ısındıkça daha çok şey anlatır. Yakınlık: ${tierOf(cl)}.)`), j: null, hint: false, hold: true };
  }
  if (!t) return { text: SMALL[who][Math.floor(Math.random() * SMALL[who].length)], j: null, hint: false };
  told()[t.id] = day();
  if (t.fx) t.fx();
  return { text: typeof t.text === "function" ? t.text() : t.text, j: t.j || null, hint: !!t.hint, id: t.id };
}
// Aranız ısınınca anlatacağı, henüz anlatmadığı şeyler: sayısı ve en yakın eşik (Aile kartı için)
export function lockedTalks(who) {
  const cl = closeness(who), l = (TALKS[who] || []).filter(t => told()[t.id] === undefined && needOf(t) > cl);
  return { n: l.length, at: l.length ? Math.min(...l.map(needOf)) : null };
}
