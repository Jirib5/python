// Şehzadeyi görenin ilk sözü: herkes Korkud'u, Ahmed'i, Orhan'ı ve Yakub'u kendi huyuna göre karşılar.
// Bir yere girince açılış yazısının sonuna eklenir. Her söz bir kez çıkar; aynı kişiden ikincisi en az iki gün sonra gelir.
import { _t } from "./i18n.js";
import { S, hooks, dayIndex, mod, tahtta } from "./state.js";
import { placeNow, availableNow, isKnown } from "./sim.js";
import { introHooks } from "./scenes.js";
import { benKim } from "./sehzadeler.js";

const L = {
  anne: {
    Korkud: [_t("Annen koltuğunun altındaki kitaba bakıyor: \"Onu da mı getirdin? Peki. Önce annen, sonra kitap.\""),
      _t("Annen yakandaki mürekkep lekesini görüyor: \"Bu kaftan da mı yazı yazıyor, oğlum?\"")],
    Ahmed: [_t("Annen parmaklarıyla sayıyor: \"Koridorda dört kişiye selam verdin. Saydım, oğlum.\""),
      _t("Annen başını iki yana sallıyor: \"Kalfalar bu sabah iş yapmıyor, seni anlatıp gülüyor. Yine ne yaptın?\"")],
    Orhan: [_t("Annen kalemini bırakıyor: \"Koşarak geldiğini duydum. Senden başka kimse benim kapıma koşmaz, oğlum.\""),
      _t("Annen kolundaki sıyrığı görüyor: \"Bana düştüm deme. Düşen adam böyle gülmez.\"")],
    Yakub: [_t("Annen elini kalbine götürüyor: \"Seni yine duymadım. Bir gün de kapıdan ses çıkararak gir, oğlum.\""),
      _t("Annen mektubunu ters çeviriyor: \"Oradan okuyabildiğini biliyorum, oğlum. Sormak daha kolay.\"")],
  },
  hoca: {
    Korkud: [_t("Hoca önündeki kitabı sana doğru itiyor: \"Dün gece ilk cildi bitirmişsindir diye ikincisini getirdim, şehzadem.\""),
      _t("Hoca gözlüğünü siliyor: \"Bugün zor bir soru hazırladım. Dünkünü bir nefeste çözünce gücüme gitti, şehzadem.\"")],
    Ahmed: [_t("Hoca parmağını kaldırıyor: \"Önce ders, sonra şaka, şehzadem. Dün tersini yaptık, derse sıra gelmedi.\""),
      _t("Hoca arkana bakıyor: \"Yalnız mı geldin, şehzadem? Senin arkandan hep üç kişi daha girer.\"")],
    Orhan: [_t("Hoca önce beline bakıyor: \"Kılıcı kapıya as, şehzadem. Burada yalnız sorular keskindir.\""),
      _t("Hoca kum saatini ters çeviriyor: \"Kum bitene kadar yerinde oturursan, şehzadem, seni erken bırakırım.\"")],
    Yakub: [_t("Hoca başını iki yana sallıyor: \"Az önce ‘Şehzade Yakub nerede?’ diye sordum. Meğer yanımdaymışsın.\""),
      _t("Hoca seni uzun uzun süzüyor: \"Dün bütün ders sustun, şehzadem. Bugün bana bir soru sormadan çıkamazsın.\"")],
  },
  // talim ve mutfak: yazının sonundaki söz bununla değişir
  ferhad: {
    Korkud: [_t("\"Kitabı bırakın, şehzadem. Bugün sayfayı kolunuz çevirecek.\""),
      _t("\"Okçuluk üstüne kitap yazan çok, şehzadem. Hedefi vuran az. Buyurun.\"")],
    Ahmed: [_t("\"Önce talim, şehzadem, sonra sohbet. Sipahileri güldürünce yayları titriyor.\""),
      _t("\"Herkese selam verdiyseniz başlayalım, şehzadem. Yarım gün sürdü.\"")],
    Orhan: [_t("\"Dün üç tahta kılıç kırdınız, şehzadem. Bugün marangozu da çağırdım.\""),
      _t("\"Yavaş, şehzadem. Hedef bir yere kaçmıyor.\"")],
    Yakub: [_t("\"Duvarın dibinden geldiğinizi gördüm, şehzadem. Bu sefer ben kazandım.\""),
      _t("\"Dün siz herkesi seyrettiniz, şehzadem. Bugün onlar sizi seyretsin.\"")],
  },
  bostanci: {
    Korkud: [_t("Yusuf Usta bir gülü gösteriyor: \"Bunun adını kitapta bulursanız bana da söyleyin, şehzadem. Ben ona ‘kızım’ diyorum.\""),
      _t("Yusuf Usta havuzun kenarını siliyor: \"Oturduğunuz taşı kuruttum, şehzadem. Geçen sefer kitabınız ıslandı.\"")],
    Ahmed: [_t("Yusuf Usta makasını bırakıyor: \"Buyurun, şehzadem! Dünkü fıkranın sonunu söylemeden gitmiştiniz. Gece uyuyamadım.\""),
      _t("Yusuf Usta sana bir elma uzatıyor: \"Çırağa da verdim, muhafıza da. Sizin âdetiniz bana da geçti, şehzadem.\"")],
    Orhan: [_t("Yusuf Usta kollarını açıp gül tarhının önüne geçiyor: \"Kestirmeden gitmeyin, şehzadem! Geçen sefer üç gülün boynu kırıldı.\""),
      _t("Yusuf Usta kırık bir dalı gösteriyor: \"Bunu rüzgâr yaptı dediler, şehzadem. Rüzgârın ayak izi olur mu?\"")],
    Yakub: [_t("Yusuf Usta yerinden sıçrıyor: \"Aman şehzadem! Yapraklar bile hışırdıyor, siz hışırdamıyorsunuz.\""),
      _t("Yusuf Usta göz kırpıyor: \"Selvinin arkasındaki yeriniz boş, şehzadem. Daha kimse bulamadı.\"")],
  },
  abdi: {
    Korkud: [_t("Abdi Efendi fısıldıyor: \"Yerinizi ayırdım, şehzadem: pencere kenarı, ışık soldan.\""),
      _t("Abdi Efendi uzun bir liste gösteriyor: \"Bu ay okuduklarınız, şehzadem. Ben de okumaya başladım, yoksa size yetişemem.\"")],
    Ahmed: [_t("Abdi Efendi parmağını dudağına götürüyor: \"Bugün kimseyi güldürmeyin, şehzadem. Son seferinde raf devrildi.\""),
      _t("Abdi Efendi ilk kez senden önce konuşuyor: \"Ben de iyiyim, şehzadem. Sormadan söyleyeyim dedim.\"")],
    Orhan: [_t("Abdi Efendi telaşla mürekkep hokkasını yolundan çekiyor: \"Siz rahat geçin diye, şehzadem.\""),
      _t("Abdi Efendi fısıldıyor: \"Savaş kitapları alt rafta, şehzadem. Resimli olanları öne koydum.\"")],
    Yakub: [_t("Abdi Efendi başını kaldırmadan fısıldıyor: \"Girdiğinizi duymadım, şehzadem, ama toz kalktı.\""),
      _t("Abdi Efendi anahtarlarını sayıyor: \"Biri kayıptı, şehzadem. Masama bırakan siz miydiniz?\"")],
  },
  seyis: {
    Korkud: [_t("Seyis Hasan sırıtıyor: \"At kitabınızı sevdi, şehzadem. Köşesinden başladı.\""),
      _t("Seyis Hasan yuları uzatıyor: \"Bugün okumak yok, şehzadem. Bugün at sizi okuyacak.\"")],
    Ahmed: [_t("Seyis Hasan atın kulaklarını gösteriyor: \"Sesinizi avludan tanıdı, şehzadem. Deminden beri kişniyor.\""),
      _t("Seyis Hasan cebinden bir havuç çıkarıyor: \"Siz her isteyişinde veriyorsunuz, şehzadem. Artık benden de istiyor.\"")],
    Orhan: [_t("Seyis Hasan eyeri eline almış bile: \"Sormadım, şehzadem. Siz buraya yürümeye gelmezsiniz.\""),
      _t("Seyis Hasan atın bacaklarını yokluyor: \"Dün ikiniz de uçtunuz, şehzadem. Bugün biriniz dinlensin.\"")],
    Yakub: [_t("Seyis Hasan ahırın loş köşesine bakıyor: \"At size dönünce anladım geldiğinizi, şehzadem. Ben hiç duymadım.\""),
      _t("Seyis Hasan atın toynağını gösteriyor: \"Dün ‘sol arka ayağına bak’ demiştiniz, şehzadem. İçinde taş varmış.\"")],
  },
  asci: {
    Korkud: [_t("\"Kitabı tezgâha koymayın, şehzadem. Geçen sefer yağ üçüncü bölüme kadar geçti.\""),
      _t("\"Okurken yemeği unutuyorsunuz, şehzadem. Tepsinizi hazır tuttum.\"")],
    Ahmed: [_t("\"Hoş geldiniz, şehzadem! Çıraklar sabahtan beri kapıya bakıyor, soğanlar yandı.\""),
      _t("\"Dün bulaşıkçıya teşekkür etmişsiniz, şehzadem. Adam iki kazanı şarkı söyleyerek ovdu.\"")],
    Orhan: [_t("\"Ekmekleri saydım, şehzadem. Siz gidince bir daha sayacağım.\""),
      _t("\"Kapıyı yavaş, şehzadem! Raftaki taslar dünden beri sallanıyor.\"")],
    Yakub: [_t("\"Aman şehzadem, ne zaman geldiniz? Az kalsın kepçeyi çorbaya düşürüyordum.\""),
      _t("\"Bir börek eksik, şehzadem. Kimin aldığını size mi sorsam?\"")],
  },
  muhafiz: {
    Korkud: [_t("Kapıdaki muhafız boğazını temizliyor: \"Okurken yürüyorsunuz, şehzadem. Direğe iki adım kaldı.\""),
      _t("Kapıdaki muhafız arkadaşına dönüyor: \"Bahsi kaybettin. Şehzadem yine kitapla geldi.\"")],
    Ahmed: [_t("Kapıdaki muhafız sen gelmeden gülümsüyor: \"Siz uğrayınca nöbet daha çabuk geçiyor, şehzadem.\""),
      _t("Kapıdaki muhafız selama duruyor: \"Oğlum iyileşti, şehzadem. Bir tek siz sormuştunuz.\"")],
    Orhan: [_t("Kapıdaki muhafız mızrağına sıkı sıkı sarılıyor: \"Bugün güreş yok, şehzadem! Belim daha düzelmedi.\""),
      _t("Kapıdaki muhafız kapının kanadını düzeltiyor: \"Açıktı, şehzadem. İtmenize gerek yoktu.\"")],
    Yakub: [_t("Kapıdaki muhafız dört bir yana selam veriyor: \"Nereden çıkacağınızı hiç bilmiyorum, şehzadem.\""),
      _t("Kapıdaki muhafız sesini alçaltıyor: \"Dün sorduğunuz adam bugün de geldi, şehzadem. Haklıymışsınız: pabucu yeni, hikâyesi eski.\"")],
  },
};
// yer → karşılayan ve karşılayabildiği an (v: kimVar, resimde kim varsa o konuşur)
const da = (id, yer) => placeNow(id) === yer && availableNow(id);
const YER = {
  anne: ["anne", () => da("anne", "anne") && mod() < 1110], ders: ["hoca", () => da("hoca", "ders")], talim: ["ferhad", () => da("ferhad", "talim")],
  bahce: ["bostanci", v => v.bostanci === "is" && !v.baba && isKnown("bostanci") && availableNow("bostanci")], kutuphane: ["abdi", v => v.acik && !v.hoca],
  ahir: ["seyis", v => v.acik && !v.ferhad], mutfak: ["asci", v => v.acik], avlu: ["muhafiz", v => v.acik],
};

introHooks.push((yer, metin) => {
  const [kim, var_] = YER[yer] || []; if (!kim || tahtta() || !hooks.kimVar) return metin;
  const v = hooks.kimVar(yer); if (!v || !var_(v)) return metin;
  const k = ((S.w.huyK ||= {})[kim] ||= { n: 0, g: -9 }), soz = (L[kim][benKim()] || [])[k.n]; if (!soz || dayIndex() - k.g < 2) return metin;
  const son = /"[^"]*"\s*$/, P = metin.split("\n\n");
  if (soz[0] === '"') { if (!son.test(metin)) return metin; metin = metin.replace(son, () => soz); }   // talim ve mutfakta yazı zaten onun sözüyle biter: o söz değişir
  else if (metin.includes('"')) return metin;   // o an başka bir şey söylüyor (koşu haberi)
  else { P.splice(1, 0, soz); metin = P.join("\n\n"); }
  k.n++; k.g = dayIndex(); return metin;
});
export const SELAM_TEST = { L, YER };
