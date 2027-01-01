// Her şehzadenin saraydakilerle kendi sohbetleri: sözü o açar, kendi huyuyla. Korkud kitaptan, Ahmed gönülden, Orhan dobra, Yakub gördüğünden.
// Kişiyle aynı yerdeyken menüye kendi sözü eklenir (kendi.js: kendi yüzü ve lakabıyla). Aynı kişiyle iki günde bir; her sohbet bir kere.
// sohbet(kişi, { Ad: [{ t: açılış sözü, r: karşılık, j: günlük satırı, tr: özellikler, rel: yakınlık, itb, akce, bag: atla bağ, yer, when: (here) => koşul }] })
import { _t } from "./i18n.js";
import { S, hooks, dayIndex, journal, tahtta } from "./state.js";
import { changeRel, isKnown } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { addItibar } from "./horse.js";
import { earn } from "./shop.js";
import { benKim } from "./sehzadeler.js";

const SOHBET = {};
const sohbet = (kisi, L) => { SOHBET[kisi] = L; };
const YER = { anne: ["anne"], hoca: ["ders", "kutuphane"], ferhad: ["talim"], bostanci: ["bahce"], baba: ["bahce"], abdi: ["kutuphane"], seyis: ["ahir"], asci: ["mutfak"] };
const IS = {
  anne: _t("Annenle konuşuyorsun"), hoca: _t("Hocanla sohbet ediyorsun"), ferhad: _t("Ferhad Ağa'yla konuşuyorsun"), bostanci: _t("Bahçıvanla konuşuyorsun"),
  baba: _t("Babanla konuşuyorsun"), abdi: _t("Abdi Efendi'yle fısıldaşıyorsun"), seyis: _t("Seyis Hasan'la konuşuyorsun"), asci: _t("Hüseyin Usta'yla konuşuyorsun"),
};
const ARA = 2;   // aynı kişiyle iki sohbetin arası (gün)
const kayit = kisi => { const h = (S.w.huyS = S.w.huyS || {}); return h[kisi] || (h[kisi] = { v: [], g: -9 }); };
const var_ = (yer, ad) => { const k = hooks.kimVar && hooks.kimVar(yer); return !k || !!k[ad]; };
const burada = (kisi, yer, here) => ["abdi", "seyis", "asci"].includes(kisi) ? var_(yer, "acik") : here(kisi, yer) && (kisi !== "bostanci" || isKnown("bostanci"));
const aliIste = () => { const k = hooks.kimVar && hooks.kimVar("bahce"); return !k || k.ali === "is" || k.ali === "siginmis"; };   // çırak Ali işinin başında (ağlamıyor, seni beklemiyor)

sceneExtras.push((sc, yer, here) => {
  if (tahtta()) return null;
  const ad = benKim(), out = [];
  for (const kisi in SOHBET) {
    const L = SOHBET[kisi][ad]; if (!L || !YER[kisi].includes(yer)) continue;
    const h = kayit(kisi); if (dayIndex() - h.g < ARA || h.v.length >= L.length || !burada(kisi, yer, here)) continue;
    const i = L.findIndex((o, i) => !h.v.includes(i) && (!o.yer || o.yer === yer) && (!o.when || o.when(here)));
    if (i >= 0) out.push({ text: L[i].t, kendi: ad, dk: 10, fn: () => konus(sc, kisi, L[i], i) });
  }
  return out;
});
async function konus(sc, kisi, o, i) {
  const r = await sc.run({ title: IS[kisi], minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: o.tr, who: kisi });
  const h = kayit(kisi); h.v.push(i); h.g = dayIndex();
  for (const k in o.rel || {}) changeRel(kisi, k, o.rel[k]);
  if (o.itb) addItibar(o.itb, _t("Talebenin karnını doyurdun:"));
  if (o.akce) earn(o.akce, "");
  if (o.bag && S.w.horse) S.w.horse.bond = Math.min(100, (S.w.horse.bond || 0) + o.bag);
  journal(o.j, "olay", [kisi]);
  sc.tamSoz = 1; sc.after(o.r, r); sc.tamSoz = 0;   // uzun konuşmanın başı da baloncukta okunur
}
export const SOHBET_TEST = { SOHBET, YER };

// ============================================================ annesiyle
sohbet("anne", {
  Korkud: [
    { t: _t("\"Anne, sen yazmayı ne zaman öğrendin?\""),
      r: _t("Annen kalemini hokkaya bırakıyor: \"On iki yaşındaydım. Harfler bana yürüyen karıncalar gibi görünürdü.\" Sandığından sararmış bir kâğıt çıkarıyor; üstünde hep aynı kelime, yüz kere, hepsi eğri: sabır.\n\nAnnen gülümsüyor: \"Kalfam bitirmeden sofraya oturtmadı. Saklıyorum ki nereden geldiğimi unutmayayım. Haydi, altına sen de yaz.\" Yazıyorsun. Seninkiler daha düzgün, onunkiler daha güzel."),
      j: _t("Annen yazmayı öğrendiği ilk kâğıdı gösterdi. Altına sen de ‘sabır’ yazdın."), tr: { sabir: .3, zeka: .2 }, rel: { sevgi: 2 } },
    { t: _t("\"Anne, dün gece kapımın önünden geçen sen miydin?\""),
      r: _t("Annen kaşını kaldırıyor: \"Kandilin sabaha kadar yandı. Işık kapının altından sızıyordu, ben de peşinden geldim.\" Küçük bir kutu açıyor; içinde iki yuvarlak cam: \"Venedik'ten. Hocan da bunlardan takar. Sen daha takma, ama yerini bil.\"\n\n\"Gözlerim iyi, anne,\" diyorsun.\n\nAnnen saçına dokunuyor: \"Bugün iyi. Kitaplar senden önce de vardı, oğlum. Bir gece beklerler.\""),
      j: _t("Annen gece okuduğunu biliyor. Bir kutuda senin için gözlük saklıyormuş."), tr: { gozlem: .2, dayaniklilik: .2 }, rel: { sevgi: 2, guven: 1 } },
    { t: _t("\"Anne, adımı neden Korkud koydunuz?\""),
      r: _t("Annen önce kapıya bakıyor, sonra sesini alçaltıyor: \"Dedenin amcasından. Şehzade Korkud. Kitap yazdı, şiir yazdı, bir de saz yaptı; adına ‘ruhun gıdası’ dedi.\"\n\n\"Sonra ona ne oldu?\" diyorsun.\n\nAnnenin gözleri bir an uzaklara gidiyor: \"Kardeşi padişah oldu.\" Başka bir şey söylemiyor. Elini tutuyor: \"Sen kalemini bırakma, oğlum. Ama kapını da açık unutma.\""),
      j: _t("Annen adını dedenin amcası Şehzade Korkud'dan aldığını anlattı. Sonunu söylemedi."), tr: { siyasi: .4, gozlem: .2 }, rel: { guven: 3 } },
  ],
  Ahmed: [
    { t: _t("\"Anne, kapıdaki Nergis Kalfa bugün hiç gülmüyor.\""),
      r: _t("Annen hesap defterinden başını kaldırıyor: \"Üç aydır yanımda, ben fark etmedim.\" Sesini alçaltıyor: \"Neden gülmüyormuş?\"\n\n\"Kardeşinden haber alamıyormuş. İstanbul'daymış,\" diyorsun.\n\nAnnen önüne temiz bir kâğıt çekiyor: \"Ablan İsmihan'a yazayım, sordursun.\" Sonra annen gülümsüyor: \"Ben bu sarayı kulağımla yönetirim, oğlum. Sen gönlünle. Hangimiz daha çok duyuyor, artık bilmiyorum.\""),
      j: _t("Annen, Nergis Kalfa'nın kardeşini sordurmak için ablan İsmihan'a yazdı."), tr: { sosyal: .4, gozlem: .2 }, rel: { sevgi: 2, saygi: 1 } },
    { t: _t("\"Anne, bugün beş kişiye söz verdim. Hepsini nasıl tutacağım?\""),
      r: _t("Annen gülmesini tutamıyor: \"Beş mi? Say bakalım.\"\n\n\"Çırak Ali'ye uçurtma, Abdi Efendi'ye kalem, seyise çizme, aşçıya bal, kapıdaki muhafıza eldiven,\" diyorsun.\n\nAnnen ciddileşiyor: \"Uçurtmayı bugün yap; çocuk beklemez. Ötekilere git, ‘gecikecek’ de. Geciken söz affedilir, oğlum, unutulan affedilmez.\" Avucuna beş düğüm atılmış bir ip koyuyor: \"Her birini tuttukça birini çöz.\""),
      j: _t("Beş kişiye söz verdin. Annen sana beş düğümlü bir ip verdi: her sözde bir düğüm çözülecek."), tr: { sabir: .3, sosyal: .3 }, rel: { sevgi: 2 } },
    { t: _t("\"Anne, herkes beni seviyor. Bu iyi bir şey, değil mi?\""),
      r: _t("Annen hemen cevap vermiyor: \"Herkesin sevdiği adam, herkesin işine gelen adam da olabilir, oğlum. Bugün sana kim ‘hayır’ dedi?\" Düşünüyorsun; aklına kimse gelmiyor.\n\nAnnen elini yanağına koyuyor: \"Öyleyse onu bul. Sana ilk ‘hayır’ diyen, en çok güveneceğin kişidir.\""),
      j: _t("Annen dedi ki: sana ilk ‘hayır’ diyeni bul, en çok ona güven."), tr: { siyasi: .4, gozlem: .2 }, rel: { guven: 3 } },
  ],
  Orhan: [
    { t: _t("\"Anne, kaşımdaki ize neden hep öyle bakıyorsun?\""),
      r: _t("Annen parmağının ucuyla kaşına dokunuyor: \"On iki yaşındaydın, talimin ilk günüydü. Kan gözüne akıyordu, sen ‘bir daha!’ diye bağırıyordun. Ben şu pencereden bakıyordum.\"\n\n\"Acımamıştı,\" diyorsun.\n\nAnnen gülümsüyor: \"Bana acımıştı. O gün anladım: seni durduramam, ancak dönmeni beklerim. Her seferinde dön, oğlum. Başka bir şey istemem.\""),
      j: _t("Annen kaşındaki izin gününü anlattı: pencereden seni seyrediyormuş."), tr: { cesaret: .3, sabir: .2 }, rel: { sevgi: 3 } },
    { t: _t("\"Anne, vazoyu ben kırdım. Kedi değildi.\""),
      r: _t("Annen başını defterden kaldırmıyor: \"Biliyorum.\"\n\n\"Nereden biliyorsun?\" diyorsun.\n\nAnnen sayfayı çeviriyor: \"Bizim kedimiz yok, oğlum.\" Kalemi bırakıp sana bakıyor; gözleri gülüyor: \"Ama ilk defa ben sormadan söyledin. Bir vazo buna değer.\""),
      j: _t("Vazoyu kırdığını annene kendin söyledin. Zaten biliyormuş."), tr: { cesaret: .3, sosyal: .2 }, rel: { guven: 3 } },
    { t: _t("\"Anne, bir gün sefere gidersem bana ne verirsin?\""),
      r: _t("Annen sandığını açıp katlanmış bir gömlek çıkarıyor; kolları ince yazılarla dolu, göğsü bembeyaz: \"Dualı gömlek. Baban için de böylesini yazdılar. Hattat buna her ay üç satır ekliyor.\"\n\n\"Neden bu kadar yavaş?\" diyorsun.\n\nAnnen gömleği yeniden katlıyor: \"Ben öyle istedim. Bitince gideceksin sanıyorum.\" Bir süre ikiniz de konuşmuyorsunuz."),
      j: _t("Annen senin için dualı bir gömlek yazdırıyor. Bitmesin diye ağır ağır."), tr: { sabir: .3, cesaret: .3 }, rel: { sevgi: 3 } },
  ],
  Yakub: [
    { t: _t("\"Anne, kethüdan bugün iki kere kapıya baktı.\""),
      r: _t("Annen yazmayı bırakmadan konuşuyor: \"Üç. Birini kaçırdın.\"\n\n\"Ne bekliyor?\" diyorsun.\n\nAnnen kaleminin ucunu siliyor: \"Edirne'deki kız kardeşinden mektup. Her ay bu vakit gelir, bu ay gecikti.\" Annen başını kaldırıp sana bakıyor: \"Gördüğünü bana söylemen güzel, oğlum. Ona ‘neyin var’ demen daha güzel olurdu.\""),
      j: _t("Kethüda Hatun'un kapıya baktığını gördün. Annen üçüncüsünü de saymış."), tr: { gozlem: .4, sosyal: .2 }, rel: { saygi: 2, sevgi: 1 }, when: () => var_("anne", "kethuda") },
    { t: _t("\"Anne, avludan geçen şu adam kim?\""),
      r: _t("Annen yanına gelip kafesin ardından bakıyor: \"Sen söyle.\"\n\n\"Çizmesi çamurlu, uzun yoldan gelmiş. Atı yok; ya ölmüş ya satmış,\" diyorsun.\n\nAnnen gözünü adamdan ayırmıyor: \"Güzel. Peki neden kapıya değil de pencerelere bakıyor?\" Bunu görmemiştin. Annen omzuna dokunuyor: \"Ayakkabıya herkes bakar, oğlum. Sen adamın nereye baktığına bak.\""),
      j: _t("Annenle pencereden avluyu okudunuz. Senden bir şey fazla gördü."), tr: { gozlem: .5 }, rel: { saygi: 2, guven: 1 } },
    { t: _t("\"Anne, her ay bir mektup yakıyorsun. Kimden geliyor?\""),
      r: _t("Annenin eli şamdanın üstünde kalıyor: \"Her insanda kapalı bir oda vardır, oğlum. Sen benimkinin kapısını bulmuşsun.\" Bir süre alevi seyrediyor: \"Denizin öbür yakasından desem, yeter mi?\"\n\n\"Yeter,\" diyorsun.\n\nAnnen elini elinin üstüne koyuyor: \"Kapıyı bulup da açmadığın için sana borçluyum. Bunu yapabilen az insan tanıdım.\""),
      j: _t("Annenin her ay yaktığı mektuplar denizin öbür yakasından geliyormuş. Gerisini sormadın."), tr: { gozlem: .3, sabir: .3 }, rel: { guven: 5 } },
  ],
});

// ============================================================ hocasıyla
sohbet("hoca", {
  Korkud: [
    { t: _t("\"Hocam, kitapta bir yanlış buldum. Söylesem ayıp olur mu?\""),
      r: _t("Hoca gözlüğünü burnunun ucuna indirip satıra eğiliyor, bir daha okuyor, sonra sakalını sıvazlıyor: \"Otuz yıldır okuturum, görmemişim! Kâtip bir noktayı unutmuş. Bizim yazıda ‘göz’ün noktası düşerse ‘kör’ okunur.\"\n\nHoca kırmızı mürekkebi sana uzatıyor: \"Fuzuli böyle kâtiplere beddua eder, şehzadem. Sen etme, noktayı koy. Kenarına adını da yaz; yüz yıl sonra okuyan, düzelteni de bilsin.\""),
      j: _t("Hocanın otuz yıldır okuttuğu kitapta eksik bir nokta buldun ve yerine koydun."), tr: { zeka: .5 }, rel: { saygi: 2, sevgi: 1 } },
    { t: _t("\"Hocam, bütün kitapları okumuş biri var mıdır?\""),
      r: _t("Hoca gülmeye başlıyor: \"Büyük kadı Ebu Yusuf'a bir mesele sormuşlar, ‘Bilmiyorum,’ demiş. ‘Hazine sana bilmediğin için mi para veriyor?’ diye çıkışmışlar.\" Hoca parmağını kaldırıyor: \"Demiş ki: ‘Bildiklerim için veriyor. Bilmediklerim için verse hazine yetmezdi.’\"\n\n\"Yani kimse hepsini okuyamaz,\" diyorsun.\n\nHoca önündeki kitapları ikiye ayırıyor: \"Okuyamaz, şehzadem. Onun için önce seçmeyi öğren.\""),
      j: _t("Hoca, ‘Bilmiyorum’ diyebilen büyük kadının hikâyesini anlattı."), tr: { zeka: .3, sabir: .3 }, rel: { sevgi: 2 } },
    { t: _t("\"Hocam… Ben de bir kitap yazmaya başladım.\""),
      r: _t("Hoca kâğıtları alıp uzun uzun okuyor, bir satırın altını çiziyor: \"Bunu hangi kitaptan aldın?\"\n\n\"Hiçbirinden, hocam,\" diyorsun.\n\nHoca kâğıtları dizine koyuyor: \"Öyleyse yirmi sayfada bir satır senin. Gerisi okudukların.\" Yüzünün düştüğünü görünce hoca gülümsüyor: \"Üzülme. Ben ilk kitabımı yazdığımda içinde bana ait tek satır yoktu. O satırdan devam et, şehzadem.\""),
      j: _t("Kendi kitabını hocana okuttun. Yirmi sayfada bir satır tam senin; oradan devam edeceksin."), tr: { zeka: .4, cesaret: .3 }, rel: { sevgi: 2, saygi: 2 } },
  ],
  Ahmed: [
    { t: _t("\"Hocam, siz hiç dersten kaçtınız mı?\""),
      r: _t("Hoca öksürüyor, kapıya bakıyor, sonra gülüyor: \"Bir kere. Kahire'de, Nil kıyısında maymun oynatan bir adam vardı.\" Hoca sakalını sıvazlıyor: \"Ertesi gün hocam sordu: ‘Maymun ne öğrendi?’ ‘Takla atmayı,’ dedim. ‘Peki sen?’ dedi. Cevap veremedim.\"\n\nHoca önündeki kitabı açıyor: \"Gel, bugün cevabını verebileceğin bir şey öğrenelim.\""),
      j: _t("Hoca Kahire'de bir kere dersten kaçmış: Nil kıyısında maymun seyretmeye."), tr: { sosyal: .3, zeka: .3 }, rel: { sevgi: 3 } },
    { t: _t("\"Hocam, arkadaki rahlede oturan çocuk iki gündür aç.\""),
      r: _t("Hocanın yüzü değişiyor: \"Sana mı söyledi? Ben kaç gündür soruyorum, ‘iyiyim hocam’ diyor.\"\n\n\"Ona bir şey sormadım. Yanına oturdum,\" diyorsun.\n\nHoca önündeki kitabı yavaşça kapatıyor: \"Otuz yıldır ders veririm, şehzadem. Bugün dersi sen verdin.\" Kapıdaki çırağı çağırıyor: \"Mutfağa söyle: yarından başlayarak her öğle talebelere bir kazan çorba.\""),
      j: _t("Aç kalan bir talebeyi hocana söyledin. Artık her öğle dershaneye bir kazan çorba gelecek."), tr: { sosyal: .4, gozlem: .2 }, rel: { saygi: 3 }, itb: 1, yer: "ders", when: () => var_("ders", "talebe") },
    { t: _t("\"Hocam, dün bir şaka yaptım. Herkes güldü, biri gülmedi.\""),
      r: _t("Hoca kalemini bırakıyor: \"Kim gülmedi?\"\n\n\"Talebelerden Halil. Kekelemesini taklit etmiştim,\" diyorsun.\n\nHoca ağır ağır başını sallıyor: \"Şaka kılıç gibidir, şehzadem. Tersiyle dokunursan gıdıklar, keskin yanıyla dokunursan keser.\" Hoca kapıyı gösteriyor: \"Git, aynı kalabalığın önünde bu sefer kendini taklit et. Halil gülerse yara kapanmıştır.\""),
      j: _t("Kekemeliğiyle eğlendiğin Halil'in önünde bu sefer kendini taklit ettin. Halil güldü."), tr: { sosyal: .4, sabir: .2 }, rel: { saygi: 2, sevgi: 1 } },
  ],
  Orhan: [
    { t: _t("\"Hocam, kılıç tutan adam hesabı ne yapsın?\""),
      r: _t("Hoca hiç kızmıyor, rahlenin üstüne bir avuç fındık döküyor: \"Bunlar bin askerin. Günde bin somun yerler. Yol yirmi gün, arabaların on iki günlük ekmek taşıyor. On üçüncü gün ne olur?\"\n\n\"Savaş olmaz, hocam. Geri döneriz,\" diyorsun.\n\nHoca bir fındığı ağzına atıyor: \"İşte hesap bu, şehzadem. Kılıcı kol tutar, kolu ekmek tutar.\""),
      j: _t("Hoca bir avuç fındıkla bin askerin ekmeğini hesaplattı."), tr: { zeka: .4, siyasi: .2 }, rel: { sevgi: 2 } },
    { t: _t("\"Hocam, otura otura ayaklarım uyuştu. Dersi yürüyerek yapsak?\""),
      r: _t("Hoca kitabını kapatıp ayağa kalkıyor: \"Aristo da İskender'e yürüyerek ders verirmiş. O da yerinde duramazmış.\" Avluda üç tur atıyorsunuz; mantık ilk defa sana kısa geliyor.\n\nDördüncü turda hoca durup soluklanıyor: \"Şehzadem… Aristo o zaman kaç yaşındaymış, onu yazmamışlar.\" Koluna giriyorsun, kalan yolu yavaş yürüyorsunuz."),
      j: _t("Mantık dersini avluda yürüyerek yaptınız. Son turu hocanın kolunda."), tr: { zeka: .3, dayaniklilik: .2 }, rel: { sevgi: 3 }, yer: "ders" },
    { t: _t("\"Hocam, herkes bana ‘kılıç’ diyor. Ben yalnız kılıç mıyım?\""),
      r: _t("Hoca gözlüğünü siliyor: \"Belindeki kılıcın namlusunda ne yazıyor?\" Kılıcı yarıya kadar çekip yazıyı ilk defa okuyorsun: \"Zaferin zekâtı affetmektir.\"\n\nHoca gülümsüyor: \"Dört yıldır taşıyorsun, bugün okudun. Kılıç olmaktan korkma, şehzadem. Yazısız kılıç olmaktan kork.\""),
      j: _t("Kılıcının namlusundaki yazıyı ilk defa okudun: Zaferin zekâtı affetmektir."), tr: { siyasi: .3, sabir: .3 }, rel: { saygi: 2, guven: 2 } },
  ],
  Yakub: [
    { t: _t("\"Hocam, her gün odada bir şeyin yeri değişiyor. Bugün hokkanın.\""),
      r: _t("Hoca sevinçle ellerini çırpıyor: \"Nihayet! Biri görsün diye her gün bir şeyi oynatıyorum. Önce minderi, sonra rahleyi…\"\n\n\"Onları da gördüm. Söylemedim,\" diyorsun.\n\nHoca şaşırıyor: \"Neden söylemedin?\"\n\n\"Kimi sınadığınızı bilmiyordum,\" diyorsun.\n\nHoca sakalını sıvazlıyor: \"Öyleyse sınavda kalan benim, şehzadem.\""),
      j: _t("Hoca her gün odada bir şeyin yerini değiştiriyormuş, biri görsün diye. Sen hepsini görmüşsün."), tr: { gozlem: .4, zeka: .2 }, rel: { saygi: 3 }, yer: "ders" },
    { t: _t("\"Hocam, bir yazıyı yalnız sahibi okusun istesem ne yaparım?\""),
      r: _t("Hoca seni köşeye çekip bomboş bir kâğıt uzatıyor: \"Oku.\" Kâğıdı kandile yaklaştırıyorsun; kahverengi harfler ağır ağır beliriyor: \"İki kişiyi geçen sır, sır değildir.\"\n\nHoca sevinçle ellerini ovuşturuyor: \"Soğan suyu! Kahire'de, Kalkaşandî'nin kitabında okumuştum. Ama en iyi saklanan yazı hiç yazılmayandır, şehzadem.\""),
      j: _t("Hoca soğan suyuyla yazılan gizli yazıyı öğretti: kâğıdı ateşe tutunca okunuyor."), tr: { zeka: .3, gozlem: .3 }, rel: { guven: 2 } },
    { t: _t("\"Hocam, herkes bir şey saklıyor. Kimseye güvenemiyorum.\""),
      r: _t("Hoca kitabını kapatıyor: \"Bende ne görüyorsun?\"\n\n\"Gözleriniz kızarmış. Yeninizde bir mektup saklıyorsunuz,\" diyorsun.\n\nHoca buruşuk mektubu çıkarıp rahlenin üstüne koyuyor: \"Kahire'deki dostum ölmüş.\" Bir süre susuyor, sonra ekliyor: \"İnsanların sakladığı şeylerin çoğu tuzak değil, şehzadem. Acıdır. Yine bak; ama baktıktan sonra bir de ‘nasılsın’ de.\""),
      j: _t("Hocanın Kahire'deki dostu ölmüş. İnsanların sakladığı şeylerin çoğu acıymış."), tr: { sosyal: .4, gozlem: .2 }, rel: { sevgi: 3, guven: 2 } },
  ],
});

// ============================================================ Ferhad Ağa'yla
sohbet("ferhad", {
  Korkud: [
    { t: _t("\"Ferhad Ağa, kılıç üstüne bir kitap okudum.\""),
      r: _t("Ferhad Ağa mürekkepli parmaklarına bakıyor: \"Kılıcın ağırlığını da yazıyor mu?\"\n\n\"Yazıyor: bir okkadan az,\" diyorsun.\n\nFerhad Ağa kılıcını eline veriyor: \"Kolunuzu uzatın, tutun. Ben ‘yeter’ diyene kadar.\" Yüz nefes geçiyor; kolun titriyor. Ferhad Ağa sonunda başını sallıyor: \"Yeter. Kitabın kenarına şunu da yazın, şehzadem: bir okka, yüz nefes sonra on okka eder.\""),
      j: _t("Kitaba göre kılıç bir okkadan az çeker. Ferhad Ağa'ya göre yüz nefes sonra on okka."), tr: { kuvvet: .4, dayaniklilik: .2 }, rel: { sevgi: 1, saygi: 1 } },
    { t: _t("\"Ferhad Ağa, istersen sana okumayı öğreteyim.\""),
      r: _t("Ferhad Ağa bileği taşını bırakıyor. Uzun bir sessizlikten sonra kılıcının ucuyla toprağa dümdüz bir çizgi çekiyor: \"Elif bu mu?\"\n\n\"Bu. İlk harf bu,\" diyorsun.\n\nFerhad Ağa çizgiye bakıyor: \"Kılıç gibi dimdik duruyor. Bunu unutmam.\" Ayak sesleri duyunca çizgiyi çizmesiyle çabucak siliyor: \"Kimseye söylemeyin, şehzadem. Yarın ikinci harfe bakarız.\""),
      j: _t("Ferhad Ağa'ya okumayı öğretmeye başladın. İlk harf: elif. Aranızda sır."), tr: { sosyal: .3, sabir: .3 }, rel: { sevgi: 3, guven: 2 } },
    { t: _t("\"Ferhad Ağa, harfler nasıl gidiyor?\""),
      r: _t("Ferhad Ağa çevresine bakınıp koynundan buruşuk bir kâğıt çıkarıyor, parmağını harflerin altında gezdiriyor: \"Elif… te… At!\" Başını kaldırıp ahıra bakıyor: \"Bunca yıldır binerim, adını ilk kez okudum.\"\n\nFerhad Ağa kâğıdı özenle katlıyor: \"Siz bana harf öğrettiniz, şehzadem. Gelin, ben de size kimseye göstermediğim bir vuruş göstereyim.\""),
      j: _t("Ferhad Ağa ilk kelimesini okudu: at. Karşılığında sana kimseye göstermediği bir vuruş öğretti."), tr: { kuvvet: .4, cesaret: .3 }, rel: { sevgi: 4, sadakat: 3 } },
  ],
  Ahmed: [
    { t: _t("\"Ferhad Ağa, Bali'yle bahse girdim: seni bugün güldüreceğim.\""),
      r: _t("Ferhad Ağa'nın yüzü taş gibi: \"Kaç akçesine?\"\n\n\"Beş,\" diyorsun. Üç fıkra anlatıyorsun, kılı kıpırdamıyor. Omuz silkip dönerken kendi kılıcının kayışına takılıp toza oturuyorsun. Ferhad Ağa'dan tuhaf bir ses çıkıyor; Bali'nin ağzı açık kalıyor. Ferhad Ağa gülüyor!\n\nFerhad Ağa gözünü silip elini uzatıyor: \"Bahsi kazandınız, şehzadem. Ama iki akçesi benim; düşmeyi size ben öğrettim.\""),
      j: _t("Bali'yle bahsi kazandın: Ferhad Ağa güldü. Fıkraya değil, düşmene."), tr: { sosyal: .4, cesaret: .2 }, rel: { sevgi: 3 }, akce: 3 },
    { t: _t("\"Ferhad Ağa, bu kadar adamı birbirinden nasıl ayırıyorsun?\""),
      r: _t("Ferhad Ağa meydana bakıyor: \"Yaralarından. Şu Mustafa, sağ dizi yağmurda tutulur. Şu Kâmil, sol kulağı duymaz; onu hep sol uca koyarım.\"\n\n\"Kâmil'in dün bir kızı oldu. Onu biliyor muydun?\" diyorsun.\n\nFerhad Ağa dönüp sana bakıyor: \"Bilmiyordum.\" Sonra meydana sesleniyor: \"Kâmil! Bugünlük yeter, evine git!\" Kâmil kılıcını bile almadan koşuyor. Ferhad Ağa mırıldanıyor: \"Siz sevinçlerini bilirsiniz, ben yaralarını. İkimizden bir iyi ağa çıkar, şehzadem.\""),
      j: _t("Ferhad Ağa adamlarını yaralarından tanıyor, sen sevinçlerinden."), tr: { sosyal: .3, siyasi: .3 }, rel: { sevgi: 1, saygi: 3 } },
    { t: _t("\"Ferhad Ağa, karşımda Bali olunca kılıcım yavaşlıyor.\""),
      r: _t("Ferhad Ağa hiç şaşırmıyor: \"Biliyorum. Bali de biliyor; sizi onun için yeniyor.\" Tahta kılıcı eline veriyor: \"Ona yavaş vurursanız yavaş korunmayı öğrenir, şehzadem. Bir gün karşısındaki siz olmayacaksınız.\"\n\nBu kez bütün gücünle vuruyorsun; Bali'nin kılıcı toprağa düşüyor. Bali elini ovuşturup sırıtıyor: \"Nihayet! Beni adam yerine koydunuz, şehzadem.\""),
      j: _t("Dostuna yavaş vurmak iyilik değilmiş. Bali ilk defa kılıcını düşürdü, sevindi."), tr: { kuvvet: .3, cesaret: .3 }, rel: { saygi: 3 } },
  ],
  Orhan: [
    { t: _t("\"Ferhad Ağa, bugün tahta kılıç istemem. Gerçeğini ver!\""),
      r: _t("Ferhad Ağa kılıcını uzatıyor, sonra havaya bir tülbent atıyor: \"Olur. Ama önce şu tülbenti kesin bakalım.\" Var gücünle savuruyorsun; tülbent kılıca dolanıp kalıyor.\n\nFerhad Ağa başını iki yana sallıyor: \"Kızgın kol kumaşı iter, sakin kol keser. Nefesinizi bırakın, şehzadem.\" Üçüncüde ağır ağır çekiyorsun. Tülbent ikiye ayrılıp yere süzülüyor. Ferhad Ağa bir şey demiyor; bir parçasını alıp koynuna koyuyor."),
      j: _t("Havada uçan tülbenti kılıçla ikiye ayırdın: güçle değil, sakin kolla."), tr: { kuvvet: .3, sabir: .3 }, rel: { saygi: 3 } },
    { t: _t("\"Ferhad Ağa, sen hiç kaçtın mı?\""),
      r: _t("Ferhad Ağa uzun süre susuyor: \"Kaçtım. Kırk kişiydik, dört yüz geldi. Ağamız ‘geri’ dedi, döndük.\"\n\n\"Utandın mı?\" diyorsun.\n\nFerhad Ağa kılıcının ağzına bakıyor: \"Bir hafta. Sonra o dört yüzü dar bir boğazda bekledik.\" Gözünü kısıyor: \"Geri adım da adımdır, şehzadem. Yeter ki nereye bastığınızı bilin.\""),
      j: _t("Ferhad Ağa da bir kere geri çekilmiş. Geri adım da adımmış."), tr: { siyasi: .3, cesaret: .3 }, rel: { sevgi: 2, guven: 2 } },
    { t: _t("\"Ferhad Ağa, kaşımdaki izi sen açtın. Hiç söylemedin.\""),
      r: _t("Ferhad Ağa'nın eli bileği taşında duruyor: \"Babanıza ‘taşa çarptı’ dedim. Dört yıldır her sabah kovulmayı bekliyorum.\"\n\n\"Annem pencereden görmüş. O da kimseye söylememiş,\" diyorsun.\n\nFerhad Ağa uzun uzun harem pencerelerine bakıyor, sonra başını hafifçe eğiyor: \"Demek bu sarayda sır tutan üç kişiymişiz.\" Ferhad Ağa tahta kılıcı uzatıyor: \"Gelin, şehzadem. Bu sefer kaşınızı da koruyun.\""),
      j: _t("Kaşındaki izi açan Ferhad Ağa'ymış. Üç kişi bunu dört yıl saklamış: o, annen ve sen."), tr: { cesaret: .3, sosyal: .3 }, rel: { sevgi: 4, sadakat: 3 } },
  ],
  Yakub: [
    { t: _t("\"Ferhad Ağa, Bali vurmadan önce sol topuğunu kaldırıyor.\""),
      r: _t("Ferhad Ağa sesini alçaltıyor: \"Kaç gündür bakıyorsunuz?\"\n\n\"Dört,\" diyorsun. Bali'nin karşısına geçiyorsun; sol topuğu kalkıyor, sen yana çekiliyorsun, tahta kılıcı havayı dövüyor. Bali'nin gözleri açılıyor: \"Nereden bildiniz?\"\n\nFerhad Ağa kulağına eğiliyor: \"Söylemeyin, şehzadem. Bir hafta daha kazanırsınız.\""),
      j: _t("Bali vurmadan önce sol topuğunu kaldırıyor. Bunu yalnız sen ve Ferhad Ağa biliyorsunuz."), tr: { gozlem: .4, kuvvet: .2 }, rel: { saygi: 3 } },
    { t: _t("\"Ferhad Ağa, hep sırtını duvara verip oturuyorsun.\""),
      r: _t("Ferhad Ağa'nın eli kılıcının kabzasına gidiyor, sonra iniyor: \"Yirmi yıldır bunu soran olmadı.\" Karşıdaki ağaçlara bakıyor: \"Bir gece arkamızdan geldiler. Üç arkadaştık, sabaha bir ben kaldım.\" Bir şey demeden yanına oturuyorsun; sen de sırtını duvara veriyorsun.\n\n\"Artık iki kişi bakıyoruz,\" diyorsun. Ferhad Ağa uzun zamandır ilk defa gözlerini kapatıyor."),
      j: _t("Ferhad Ağa'nın neden hep sırtını duvara verdiğini öğrendin. Yanına oturdun."), tr: { gozlem: .2, sosyal: .4 }, rel: { sevgi: 3, guven: 3 } },
    { t: _t("\"Ferhad Ağa, bana gözüm kapalı dövüşmeyi öğret.\""),
      r: _t("Ferhad Ağa kuşağını çözüp gözlerini bağlıyor: \"Siz hep gözünüzle kazanıyorsunuz. Bakalım o olmayınca ne kalıyor.\" Omzuna bir dokunuş, koluna bir dokunuş, dizine bir dokunuş. Dördüncüde çakılın sesini duyup kılıcını kaldırıyorsun. Tahta tahtaya çarpıyor!\n\nFerhad Ağa kuşağı çözüyor: \"Kulağınız kalmış. Karanlıkta çok konuşan ölür, şehzadem. Siz susmayı zaten biliyorsunuz.\""),
      j: _t("Gözün bağlıyken Ferhad Ağa'nın kılıcını kulağınla karşıladın."), tr: { kuvvet: .3, gozlem: .3 }, rel: { saygi: 4 } },
  ],
});

// ============================================================ bahçıvan Yusuf Usta'yla
sohbet("bostanci", {
  Korkud: [
    { t: _t("\"Yusuf Usta, sana lalenin bir sırrını söyleyeyim mi?\""),
      r: _t("Yusuf Usta belini doğrultuyor: \"Lale benden bir şey mi saklıyormuş?\"\n\n\"Bizim yazıda lale, hilal ve Allah aynı harflerle yazılır,\" diyorsun ve harfleri parmağınla toprağa çiziyorsun.\n\nYusuf Usta önce harflere, sonra elindeki soğana bakıyor: \"Kırk yıldır dikerim. Demek ondan bu kadar güzelmiş.\" Soğanı ötekilerden daha yavaş, iki eliyle gömüyor."),
      j: _t("Yusuf Usta'ya lale, hilal ve Allah kelimelerinin aynı harflerle yazıldığını gösterdin."), tr: { zeka: .3, sosyal: .2 }, rel: { sevgi: 3 } },
    { t: _t("\"Yusuf Usta, burada yüksek sesle okusam çiçekler rahatsız olur mu?\""),
      r: _t("Yusuf Usta gülüyor: \"Yıllardır benim aynı lafımı dinliyorlar. Sevinirler!\" Elindeki Gülistan'ın ilk sayfalarını açıyorsun.\n\n\"Sadi der ki: gül beş altı gün yaşar, bu gül bahçesi hep taze kalır,\" diyorsun.\n\nYusuf Usta gülleri tek tek süzüyor: \"Doğru demiş de, şehzadem, onun gülleri kokmuyor.\" Yusuf Usta bir gül kesip kitabın arasına koyuyor: \"Şimdi kokar.\""),
      j: _t("Bahçede çiçeklere Gülistan okudun. Yusuf Usta kitabın arasına bir gül koydu."), tr: { zeka: .3, sosyal: .2 }, rel: { sevgi: 3 } },
  ],
  Ahmed: [
    { t: _t("\"Yusuf Usta, çiçeklere ne anlatıyorsun?\""),
      r: _t("Yusuf Usta kızarıyor: \"Havadan sudan, şehzadem. Bir de sizi anlatırım.\"\n\n\"Beni mi?\" diyorsun.\n\nYusuf Usta kırmızı bir gülü gösteriyor: \"Dün buna ‘Şehzadem bugün bana selam verdi’ dedim. Sabaha açmış.\" Eğilip güle selam veriyorsun. Yusuf Usta'nın elleri havaya kalkıyor: \"Aman, hepsine verin! Ötekiler küser.\""),
      j: _t("Yusuf Usta çiçeklere seni anlatıyormuş. Bütün güllere tek tek selam verdin."), tr: { sosyal: .4 }, rel: { sevgi: 4 } },
    { t: _t("\"Yusuf Usta, uyurken türkü söylediğini biliyor musun?\""),
      r: _t("Yusuf Usta makasını düşürüyor: \"Ben mi? Uykuda mı?\" Kulaklarına kadar kızarıyor.\n\n\"Güzel söylüyorsun. Kime söylüyorsun?\" diyorsun.\n\nYusuf Usta bir süre nar ağacına bakıyor: \"Rahmetli hanımıma. Uyanıkken söyleyemem, sesim titrer. Demek uykuda söylüyormuşum.\" Yanına oturuyorsun. Yusuf Usta'nın sesi önce titriyor, sonra düzeliyor; türküyü ilk defa gözleri açıkken bitiriyor."),
      j: _t("Yusuf Usta uykusunda rahmetli hanımına türkü söylüyormuş. İlk defa uyanıkken söyledi, sen dinledin."), tr: { sosyal: .4, sabir: .2 }, rel: { sevgi: 3, guven: 3 } },
  ],
  Orhan: [
    { t: _t("\"Yusuf Usta, şu uzayan dalı kılıçla keseyim mi?\""),
      r: _t("Yusuf Usta önce dala, sonra sana bakıyor: \"Kesin, ama benim dediğim yerden: gözün bir parmak üstünden, eğik. Yağmur üstünde durmasın.\" Nefesini tutup vuruyorsun; dal tertemiz ayrılıyor.\n\nYusuf Usta kesiğe parmağını sürüyor: \"Bu ağaç baharda en güzel çiçeğini buradan açar. Kılıcınız ilk defa bir şeyi büyüttü, şehzadem.\""),
      j: _t("Bahçede bir dalı kılıçla budadın. Yusuf Usta'ya göre bahara oradan çiçek açacak."), tr: { sabir: .2, kuvvet: .2, gozlem: .1 }, rel: { sevgi: 3 } },
    { t: _t("\"Yusuf Usta, o kütüğü kimse sökemedi mi? Bana bırak!\""),
      r: _t("Yusuf Usta nar ağacının gölgesine çekiliyor: \"Buyurun, şehzadem.\" Var gücünle asılıyorsun; kütük kıpırdamıyor bile. Yusuf Usta ibriği alıp köklerin dibine su döküyor, biraz bekliyor, sonra tek eliyle çekip çıkarıyor.\n\n\"Bunu baştan söyleseydin ya!\" diyorsun.\n\nYusuf Usta ibriği sallıyor: \"Öyle güzel çekiyordunuz ki kıyamadım.\""),
      j: _t("Var gücünle sökemediğin kütüğü Yusuf Usta bir ibrik suyla çıkardı."), tr: { sabir: .4, kuvvet: .1 }, rel: { sevgi: 3 } },
  ],
  Yakub: [
    { t: _t("\"Yusuf Usta, gece bu tarhtan biri geçmiş.\""),
      r: _t("Yusuf Usta çömelip toprağa bakıyor: \"Çıplak ayak, küçük. Parmakları derin basmış; koşuyormuş.\"\n\n\"Nar ağacına gidip dönmüş,\" diyorsun. İkiniz aynı anda dönüp çırak Ali'ye bakıyorsunuz. Ali'nin ağzı kıpkırmızı.\n\nÇırak Ali bir adım geriliyor: \"Ben uyuyordum!\"\n\nYusuf Usta başını sallıyor: \"Uykunda iyi nar seçmişsin, oğlum.\""),
      j: _t("Tarhtaki izlerin sahibini buldun: çırak Ali, uykusunda nar toplamış."), tr: { gozlem: .4 }, rel: { sevgi: 2, saygi: 1 }, when: aliIste },
    { t: _t("\"Yusuf Usta, herkes buradan geçiyor. Sen neler görüyorsun?\""),
      r: _t("Yusuf Usta makasını siliyor: \"Gül görürüm, diken görürüm.\" Sesini alçaltıyor: \"Bir de havuz başında kimin kiminle fısıldaştığını. Ama söyleyen bahçıvanın çiçeği solar, şehzadem.\"\n\n\"Söyleme. Yalnız kötü bir şey görürsen pencereme kırmızı bir gül bırak,\" diyorsun.\n\nYusuf Usta düşünüyor: \"Kışın gül olmaz.\"\n\n\"O zaman nar,\" diyorsun. Yusuf Usta'nın yüzü kırış kırış gülüyor: \"Nar olur.\""),
      j: _t("Yusuf Usta'yla bir işaret kararlaştırdınız: kötü bir şey görürse pencerene kırmızı bir gül bırakacak."), tr: { siyasi: .3, gozlem: .2 }, rel: { guven: 4 } },
  ],
});

// ============================================================ kütüphaneci, seyis, aşçı
sohbet("abdi", {
  Korkud: [{ t: _t("\"Abdi Efendi, her kitabın başında ‘Yâ Kebîkeç’ yazıyor. Kim bu?\""),
    r: _t("Abdi Efendi fısıldıyor: \"Kitap kurtlarının padişahı, şehzadem. Kurt sayfaya gelir, hünkârının adını görür, saygısından yemeden gider.\"\n\n\"İşe yarıyor mu?\" diyorsun.\n\nAbdi Efendi rafın arkasından delik deşik bir cilt çıkarıyor: \"Çoğu kurt okuma bilmiyor.\""),
    j: _t("Kitapların başındaki ‘Yâ Kebîkeç’, kitap kurtlarının padişahına yazılmış bir ricaymış."), tr: { zeka: .3, gozlem: .2 } }],
  Ahmed: [{ t: _t("\"Abdi Efendi, fısıldaya fısıldaya sesini unutmadın mı?\""),
    r: _t("Abdi Efendi parmağını dudağına götürüyor: \"Şşş! Burada yalnız kitaplar konuşur, şehzadem.\" Sonra etrafına bakıyor; kimse yok. Derin bir nefes alıp bağırıyor: \"Kitaaaap!\" Raflardan toz iniyor, uzakta bir cilt yere düşüyor.\n\nAbdi Efendi ağzını iki eliyle kapatıyor; omuzları sarsılıyor: \"On dokuz yıldır içimdeydi, şehzadem.\""),
    j: _t("Abdi Efendi on dokuz yıl sonra ilk defa kütüphanede bağırdı. Senin yüzünden."), tr: { sosyal: .4 }, when: here => !here("hoca", "kutuphane") }],
  Orhan: [{ t: _t("\"Abdi Efendi, içinde savaş olan bir kitap ver. Kalın olmasın.\""),
    r: _t("Abdi Efendi en alt rafa uzanıyor: \"Battalname, şehzadem. Seyyid Battal kılıcını bir sallar, bin kişi devrilir. Türbesi de buraya iki günlük yol.\" Bir sayfa okuyup geri verecektin; on sayfa sonra hâlâ ayaktasın.\n\nAbdi Efendi parmak uçlarında gelip yanına bir minder bırakıyor: \"Oturun, şehzadem. Seyyid Battal da oturarak savaşırdı. At üstünde.\""),
    j: _t("Bir sayfa okuyup bırakacağın Battalname'yi ayakta on sayfa okudun."), tr: { zeka: .3, cesaret: .2 } }],
  Yakub: [{ t: _t("\"Abdi Efendi, üçüncü raftaki şu boşluk dün yoktu.\""),
    r: _t("Abdi Efendi'nin yüzü sararıyor: \"Şşş! Bir cilt kayıp, şehzadem. Sabahtan beri arıyorum.\" Rafın önüne eğiliyorsun; tozda iki diz izi, yanında bir mum damlası.\n\n\"Biri gece burada diz çöküp okumuş. Mum ışığında,\" diyorsun.\n\nAbdi Efendi'nin eli alnına gidiyor: \"Mum mu? Dün gece ben burada…\" Minderini kaldırıyor; kayıp cilt altında. Abdi Efendi sana yalvaran gözlerle bakıyor: \"Kimseye söylemeyin, şehzadem.\""),
    j: _t("Kayıp cildi buldun. Gece gizlice okuyan, Abdi Efendi'nin kendisiymiş."), tr: { gozlem: .4 } }],
});
sohbet("seyis", {
  Korkud: [{ t: _t("\"Hasan, baytarnamede okudum: atın yaşı dişinden anlaşılırmış.\""),
    r: _t("Seyis Hasan sırıtıyor: \"Onu yazan, elini hiç atın ağzına sokmuş mu?\" Atın dudağını kaldırıyor, sen dişlere eğiliyorsun. At tam o sırada hapşırıyor; yüzün gözün saman içinde.\n\nSeyis Hasan gülmemek için yere bakıyor: \"Kaç yaşındaymış, şehzadem?\"\n\n\"Yaşını bilmem, ama terbiyesi yokmuş,\" diyorsun."),
    j: _t("Atın yaşını dişinden okuyacaktın. At yüzüne hapşırdı."), tr: { zeka: .2, binicilik: .3 } }],
  Ahmed: [{ t: _t("\"Hasan, çizmelerinin altı delinmiş.\""),
    r: _t("Seyis Hasan ayağını samanın altına saklıyor: \"Atların nalı yeni ya, şehzadem, gerisi mühim değil.\"\n\n\"Yarın onları nalbanda götürürken sen de sıraya gir,\" diyorsun.\n\nSeyis Hasan geri geri gidiyor: \"Aman şehzadem, bana da nal çakar!\" İkiniz de gülüyorsunuz. Akşama kapısının önünde bir çift yeni çizme buluyor. Kimin bıraktığını sormuyor; ama atın o günden sonra iki kere tımar ediliyor."),
    j: _t("Seyis Hasan'ın kapısına bir çift yeni çizme bıraktın. Atın artık iki kere tımar ediliyor."), tr: { sosyal: .3, binicilik: .2 }, bag: 3 }],
  Orhan: [{ t: _t("\"Hasan, şu huysuz taya bir de ben bineyim!\""),
    r: _t("Seyis Hasan yuları arkasına saklıyor: \"Üç kişiyi attı, şehzadem!\"\n\n\"Dördüncüsü ben olayım,\" diyorsun. Sırtına atlıyorsun; bir nefes, iki nefes, üçüncüde saman yığınının içindesin. Tay eğilip burnunu yüzüne sürüyor.\n\nSeyis Hasan gülmekten iki büklüm: \"Ötekilere dönüp bakmadı bile. Sizi sevdi!\""),
    j: _t("Huysuz tay seni de attı. Ama dönüp bir tek sana baktı."), tr: { cesaret: .3, binicilik: .3 } }],
  Yakub: [{ t: _t("\"Hasan, şu ize bak. Atın nalı ters çakılmış.\""),
    r: _t("Seyis Hasan ize bakıyor, çenesini kaşıyor, sonra dizine vurup gülmeye başlıyor: \"Nal ters değil, şehzadem. At ters!\"\n\n\"Nasıl ters?\" diyorsun.\n\nSeyis Hasan atın boynuna vuruyor: \"Kapıdan çıkmayı sevmez bu. Dün suya götürürken inat etti, geri geri yürüdü.\" At başını çeviriyor; hiç utanmıyor. Bir iz ilk defa seni kandırdı."),
    j: _t("Ters nal izini çözdün sandın. Nal düzmüş, at geri geri yürümüş."), tr: { gozlem: .3, binicilik: .2 } }],
});
sohbet("asci", {
  Korkud: [{ t: _t("\"Hüseyin Usta, bu yemekler bir yerde yazılı mı?\""),
    r: _t("Hüseyin Usta kaşığıyla şakağına vuruyor: \"Burada yazılı, şehzadem. Bana ustam söyledi, ben de çırağıma söylerim.\"\n\n\"Ya unutursan?\" diyorsun.\n\nHüseyin Usta'nın eli havada kalıyor: \"Bunca yıldır bunu soran olmadı…\" O anlatıyor, sen yazıyorsun: pirinci şu kadar, şekeri bu kadar. Hüseyin Usta birden elini kaleminin önüne koyuyor: \"Safranı yazmayın! Orası bende kalsın.\""),
    j: _t("Hüseyin Usta'nın zerdesini yazdın. Safranın ölçüsü onda kaldı."), tr: { zeka: .3, sosyal: .2 } }],
  Ahmed: [{ t: _t("\"Hüseyin Usta, bugün kimin canı ne çekiyor?\""),
    r: _t("Hüseyin Usta parmaklarıyla sayıyor: \"Anneniz hafif bir şey ister. Hoca Efendi'nin dişi ağrıyor, ona çorba. Ferhad Ağa ne koysam yer.\"\n\n\"Ya senin canın ne çekiyor?\" diyorsun.\n\nHüseyin Usta'nın eli havada kalıyor: \"Benim mi? Anamın tarhanası…\" Önlüğü bağlayıp ocağın başına geçiyorsun; o tarif ediyor, sen karıştırıyorsun. Çorba biraz yanıyor. Hüseyin Usta bir kaşık alıp uzun uzun susuyor: \"Anam da yakardı.\""),
    j: _t("Hüseyin Usta'ya anasının tarhanasını pişirdin. Yaktın; tam öyleymiş."), tr: { sosyal: .4 } }],
  Orhan: [{ t: _t("\"Hüseyin Usta, talimden geldim. Bir koyun yerim!\""),
    r: _t("Hüseyin Usta önüne bir tepsi pilav koyuyor: \"Koyun kalmadı, bununla idare edin.\" İki tabak, üç tabak; çıraklar işi bırakmış seni sayıyor. Köşede kazan ovan küçük çırağın gözü tabağında.\n\n\"Gel, otur. Tek başıma yenmiyor,\" diyorsun.\n\nÇırak ustasına bakıyor. Hüseyin Usta kaşığı ona kendi eliyle uzatıyor: \"Şehzade emretti, oğlum. Otur.\""),
    j: _t("Mutfakta üç tabak pilav yedin. Dördüncüyü kazan ovan küçük çırakla paylaştın."), tr: { dayaniklilik: .3, sosyal: .2 } }],
  Yakub: [{ t: _t("\"Hüseyin Usta, dün akşam sofradan bir tabak eksik döndü.\""),
    r: _t("Hüseyin Usta kepçeyi sıkı sıkı tutuyor: \"Kırıldı, şehzadem.\"\n\n\"Kırılsa sesini duyardım. Arka kapıdan bir kadın çıktı, önlüğünün altında bir şey vardı,\" diyorsun.\n\nHüseyin Usta bir tabureye çöküyor: \"Çocuğu hasta. Tabağı da götürsün dedim, yemek soğumasın.\"\n\n\"Yarın iki tabak eksilsin,\" diyorsun.\n\nHüseyin Usta önlüğüyle gözünü siliyor: \"Soğandan, şehzadem. Soğandan.\""),
    j: _t("Sofradan eksilen tabağın hasta bir çocuğa gittiğini öğrendin. Yarın iki tabak eksilecek."), tr: { gozlem: .3, sosyal: .3 } }],
});

// ============================================================ babasıyla (haber gelmeden önceki tek gün)
sohbet("baba", {
  Korkud: [{ t: _t("\"Baba, senin şiirlerini ben de okuyabilir miyim?\""),
    r: _t("Baban bir an sertleşiyor, sonra koynundan katlanmış bir kâğıt çıkarıp sana uzatıyor. Kâğıtta tek bir beyit var: \"Biz ayrılık bahçesinin yanık sesli bülbülüyüz; / sabah rüzgârı geçse bizim bahçeden, ateş kesilir.\"\n\nBaban gözünü yüzünden ayırmıyor: \"Ne dersin?\"\n\n\"İkinci mısra yakıyor, baba. Esen rüzgâr bile tutuşuyor,\" diyorsun.\n\nBaban kâğıdı geri alıp katlıyor: \"Musahiplerim her şiirime ‘şaheser’ der. Neresinin yandığını ilk defa biri söyledi.\""),
    j: _t("Baban kimseye göstermediği bir beytini sana okuttu."), tr: { zeka: .4, sosyal: .2 }, rel: { sevgi: 3, saygi: 2 } }],
  Ahmed: [{ t: _t("\"Baba, bugün seni kim güldürdü?\""),
    r: _t("Baban yüzüğünü parmağında çeviriyor: \"Kimse. Sabahtan beri dert dinliyorum.\"\n\n\"Öyleyse sıra bende,\" diyorsun. Omuzlarını düşürüp Bayram Ağa oluyorsun. \"Devletlim, ambar… Devletlim, defter… Devletlim, belim!\" diyorsun.\n\nBaban gülmekten yastığına yaslanıyor. Arkadan bir öksürük geliyor; Bayram Ağa orada duruyor: \"Belim gerçekten ağrıyor, şehzadem.\" Baban bu sefer gözlerini siliyor."),
    j: _t("Kethüda Bayram Ağa'yı taklit edip babanı güldürdün. Ağa arkandaymış."), tr: { sosyal: .5 }, rel: { sevgi: 5 } }],
  Orhan: [{ t: _t("\"Baba, dedem senin yaşındayken kaç sefere çıkmıştı?\""),
    r: _t("Babanın eli yüzüğünde duruyor: \"Altı.\" Uzun bir sessizlik oluyor. Baban sesini alçaltıyor: \"Ben bir kere kılıç çektim, oğlum. O da kardeşime.\" Dilinin ucundaki söz geri gidiyor. Kılıcını çıkarıp yere bırakıyor, yanına oturuyorsun.\n\nBaban elini omzuna koyuyor: \"Senin yaşında ben de seferleri sayardım. Şimdi dönmeyenleri sayıyorum.\""),
    j: _t("Baban hayatında bir kere kılıç çekmiş, o da kardeşine. Bunu sana kendisi söyledi."), tr: { siyasi: .3, sabir: .3 }, rel: { guven: 4, sevgi: 2 } }],
  Yakub: [{ t: _t("\"Baba, divanda karar vermeden önce hep Bayram Ağa'ya bakıyorsun.\""),
    r: _t("Babanın kaşları kalkıyor: \"Bakıyor muyum?\"\n\n\"O burnunu kaşırsa dilekçeyi geri çeviriyorsun,\" diyorsun.\n\nBaban bir an donup kalıyor, sonra gür bir kahkaha atıyor: \"Dört yıldır kimse çözemedi sanıyordum!\" Baban sana eğilip sesini alçaltıyor: \"İşareti yarın değiştiririz. Yenisini de bulursan bir dileğin benden.\""),
    j: _t("Babanla Bayram Ağa'nın gizli işaretini çözdün: burun kaşımak, ‘hayır’ demek."), tr: { gozlem: .4, siyasi: .3 }, rel: { saygi: 5 } }],
});
