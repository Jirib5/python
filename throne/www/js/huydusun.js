// Şehzadenin bir yere ilk gelişinde aklından geçen: yer kartında kendi yüzüyle, kendi huyundan bir iki cümle (placeintro.js gösterir).
import { _t } from "./i18n.js";
import { benKim } from "./sehzadeler.js";

const D = {
  oda: {
    Korkud: _t("Yastığımın altında yarım kalmış üç kitap var. Dördüncüsü masada."),
    Ahmed: _t("Burada en çok konuşan benim. Duvarlar iyi dinler."),
    Orhan: _t("Duvardaki kılıçlar süs. Benimki yastığımın yanında durur."),
    Yakub: _t("Üçüncü tahta gıcırdar. Kapı çalınmadan birinin geldiğini bilirim."),
  },
  ders: {
    Korkud: _t("Başkası bu kapıdan sürüklenerek girer. Ben koşarak."),
    Ahmed: _t("Hoca sakalını sıvazladığı an, onu güldürmenin tam vaktidir."),
    Orhan: _t("Bir saat oturmak, üç saat kılıç tutmaktan zor."),
    Yakub: _t("En iyi yer en arkasıdır. Herkesi görürsün."),
  },
  kutuphane: {
    Korkud: _t("Cennet nasıl bir yer, kimse bilmez. Benim bir tahminim var."),
    Ahmed: _t("Bu kadar kitap, hepsi susuyor. Birinin onları konuşturması lazım."),
    Orhan: _t("Yüzlerce kitap. Birinde mutlaka savaş vardır."),
    Yakub: _t("Tozsuz duran kitap, birinin okuduğu kitaptır."),
  },
  anne: {
    Korkud: _t("Annemin kalemi hiç durmaz. Benimki her satırda üç kere durur."),
    Ahmed: _t("Gül kokusu gelince çocukluğum da geliyor."),
    Orhan: _t("Kılıcımı bir tek bu kapıda bırakırım."),
    Yakub: _t("Annem kimse konuşmadan ne olduğunu bilir. Bunu ondan aldım."),
  },
  hamam: {
    Korkud: _t("Kitap sokamadığım tek yer. Onun için burada düşünürüm."),
    Ahmed: _t("Buharın içinde herkes birbirine benzer. En iyi sohbet burada olur."),
    Orhan: _t("Talimden sonra bu taş, kuş tüyünden yumuşak."),
    Yakub: _t("Kubbe sesi taşır. Şu köşede fısıldananı bu köşede duyarsın."),
  },
  bahce: {
    Korkud: _t("Şairler bahçeyi anlata anlata bitiremez. Bakınca hak verdim."),
    Ahmed: _t("Er geç herkes buradan geçer. Ben de burada beklerim."),
    Orhan: _t("Şu havuzun üstünden atlanır mı? Atlanır."),
    Yakub: _t("Bütün pencereler buraya bakıyor. Demek burada herkes herkesi görüyor."),
  },
  baba: {
    Korkud: _t("Burada söylenen söz deftere geçer. Önce düşün."),
    Ahmed: _t("Kapıdaki çavuşun adı Veli. Bugüne kadar soran olmamış."),
    Orhan: _t("Burada herkes fısıldıyor. Biri doğruyu yüksek sesle söylese ne olur?"),
    Yakub: _t("Babam yüzüğünü çevirirse sıkılmıştır. Galiba bunu bir tek ben biliyorum."),
  },
  talim: {
    Korkud: _t("Kitapta ok hep hedefi buluyordu."),
    Ahmed: _t("Ferhad Ağa'yı bir gün güldüreceğim. Söz."),
    Orhan: _t("İşte. Benim evim burası."),
    Yakub: _t("Herkes hedefe bakıyor. Ben ok atanın ayaklarına."),
  },
  mutfak: {
    Korkud: _t("Bu pilavın tarifi hiçbir kitapta yok. Çok ayıp."),
    Ahmed: _t("Sarayın asıl divanı burada toplanır. Üstelik çorbası var."),
    Orhan: _t("Önce ekmek. Sonra ne derlerse."),
    Yakub: _t("Kim aç, kim dertli, kim yalan söylüyor: hepsi tabaktan belli olur."),
  },
  ahir: {
    Korkud: _t("Kitaba göre at korkunun kokusunu alırmış. Bu benim için kötü haber."),
    Ahmed: _t("Atın kulağına adını fısılda, o da seni dinler."),
    Orhan: _t("En hızlısı hangisi? Ona bineceğim."),
    Yakub: _t("At yalan söyleyemez. Kulaklarına bakman yeter."),
  },
  sifahane: {
    Korkud: _t("İbn Sina'nın kitabı açık duruyor. Doğru sayfada mı, merak ettim."),
    Ahmed: _t("İlaç hekimden, güldürmek benden."),
    Orhan: _t("Kılıçtan korkmam. Bu kokudan korkarım."),
    Yakub: _t("Hasta neresinin ağrıdığını söylemez. Eli söyler."),
  },
  avlu: {
    Korkud: _t("Her ulak yarım bir cümledir. Gerisi çantasında."),
    Ahmed: _t("Burada herkese selam versen akşama kadar bitmez. Vereceğim."),
    Orhan: _t("Şu kapının dışında bütün dünya var. Üstelik kapı açık."),
    Yakub: _t("Giren çok, çıkan az. Saymaya değer."),
  },
  sehir_carsi: {
    Korkud: _t("Burada bir sahaf var mıdır acaba?"),
    Ahmed: _t("Önce selam, sonra pazarlık. Bu sıra şaşmaz."),
    Orhan: _t("Demirciler nerede? Çekiç sesini duydum."),
    Yakub: _t("En çok bağıranın malı en kötüsüdür."),
  },
  sehir_cami: {
    Korkud: _t("Kapının üstündeki yazıyı okumadan girmem."),
    Ahmed: _t("Güvercinler bile saf tutmuş."),
    Orhan: _t("Burada ben bile yavaş yürüyorum."),
    Yakub: _t("Ayakkabılar kapıda durur. İçeride kim var, söylerler."),
  },
  sehir_han: {
    Korkud: _t("Bu handa yirmi dil konuşuluyor. Ben üçünü biliyorum."),
    Ahmed: _t("Yolcunun önce karnını doyur, sonra hikâyesini sor."),
    Orhan: _t("Bu develer İsfahan'ı görmüş. Ben daha Bursa'yı görmedim."),
    Yakub: _t("Handa herkes yorgundur. Yorgun adam doğruyu söyler."),
  },
};
export const dusun = yer => (D[yer] || {})[benKim()] || "";
