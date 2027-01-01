// Yerlerin karşılama sözü (2.13): aynı kapıdan her gün girilir, aynı cümle her gün okunmaz. İlk gün asıl söz, sonra gün gün sıradaki.
import { _t } from "./i18n.js";
import { dayIndex } from "./state.js";
export const sira = n => Math.max(0, dayIndex()) % n;   // o gün kaçıncı söz okunuyor: resim de ona uyar (sehzadesifa.js, sehzadehamam.js …)
const sec = L => L[sira(L.length)]();
export const YERSOZ = {
  oda: () => sec([
    () => _t("Odan derli toplu. Yazı masanda kalemlerin ve divitin duruyor; pencereden Kütahya'nın damları ve Ulu Cami görünüyor."),
    () => _t("Yatağın düzeltilmiş, ibriğin dolmuş. Pencerenin önünde dün okuduğun kitap yüzüstü kapanmış duruyor."),
    () => _t("Dün bıraktığın kâğıt hâlâ masada. Duvardaki haritada Zigetvar'a giden yol parmak izinden parlamış."),
    () => _t("Kalfa sedirin minderlerini yeni çevirmiş. Oda sessiz; bir tek mangalın külü hışırdıyor."),
    () => _t("Kalfa odana taze lavanta bırakmış. Ulu Cami'nin kubbesinden bir güvercin sürüsü kalkıyor."),
  ]),
  kutuphane: () => sec([
    () => _t("Deri ciltli yazmalar, mürekkep ve eski kâğıt kokusu."),
    () => _t("İçeride çıt yok. Bir kitabın kenarından ipek bir ayraç sarkıyor."),
    () => _t("Raflar tavana kadar. Üst sıradaki ciltlere yetişmek için merdiven gerek."),
    () => _t("Işık demetinde tozlar ağır ağır dönüyor. Biri dün buradan bir kitap almış; yeri boş duruyor."),
    () => _t("Yeni ciltlenen bir kitabın tutkalı daha kurumamış. Kokusu bütün odayı tutmuş."),
  ]),
  avlu: () => sec([
    () => _t("Kapıda muhafızlar, avluda ulaklar ve dilekçeciler."),
    () => _t("Çeşmenin başında testiler sıra bekliyor. Kapıda bir köylü, elindeki kâğıdı evirip çeviriyor."),
    () => _t("Avlunun taşları yeni süpürülmüş. Kapıdan giren her yük tek tek açılıp bakılıyor."),
    () => _t("Bir ulak atından iner inmez kaleme koşuyor. Nöbetçiler birbirine bakıyor: haber ne ki?"),
    () => _t("Kapının önünde iki dilekçeci sıra yüzünden tartışıyor. Muhafızbaşı kaşını kaldırınca ikisi de susuyor."),
  ]),
  hamam: () => sec([
    () => _t("Kubbenin yıldız biçimli ışık gözlerinden buhar yükseliyor. Kurnalardan sıcak su akıyor; tellak seni bekliyor."),
    () => _t("Göbek taşı ısınmış. Kubbedeki ışık gözlerinden yere yuvarlak yuvarlak ışık düşüyor."),
    () => _t("Su sesi kubbede çoğalıyor. Tellak peştemalini uzatıp nalınlarını önüne diziyor."),
    () => _t("Hava defne sabunu kokuyor. Buhar öyle yoğun ki karşı kurnayı seçemiyorsun."),
  ]),
  sifahane: () => sec([
    () => _t("Raflarda sıra sıra kavanozlar; otların keskin kokusu havaya sinmiş. Sedirlerde iki hasta yatıyor. Hekim Mahmud Efendi havanda bir şeyler dövüyor, seni görünce eğiliyor."),
    () => _t("Sedirdeki hastalardan biri bugün daha iyi; doğrulup sana selam veriyor. Hekim Mahmud Efendi bir karışımı süzüyor."),
    () => _t("Ocakta ıhlamur kaynıyor. Hekim Mahmud Efendi defterine bir şey yazıyor, seni görünce kalemini bırakıyor."),
    () => _t("Kurutulmuş otlar tavandan demet demet sarkıyor. Hekim Mahmud Efendi birini koklayıp başını sallıyor, sonra sana dönüyor."),
  ]),
  mutfak: () => sec([
    () => _t("Üç ocakta ateş harlı, bakır kazanlarda çorba fokurduyor. Taze ekmek kokusu her yere sinmiş. Aşçıbaşı Hüseyin Usta önlüğünü silip eğiliyor: \"Şehzadem, mutfağa hoş geldiniz! Burada sarayın bütün haberi pişer.\""),
    () => _t("Bakır kazanlar fokurduyor, tahtada soğanlar tıkır tıkır doğranıyor. Hüseyin Usta gözünü siliyor: \"Ağlamıyorum şehzadem, soğan!\""),
    () => _t("Fırından yeni çıkan ekmekler bezin altında buğulanıyor. Hüseyin Usta gururla gösteriyor: \"Dokunmayın şehzadem, elinizi yakar. Ama bir lokma koparırsanız görmedim.\""),
    () => _t("Koca bir kazanda zerde sarı sarı kaynıyor. Hüseyin Usta tahta kaşığı uzatıyor: \"Tadına siz bakın, şehzadem. Az mı şekeri?\""),
    () => _t("Mutfak telaşlı; herkes bir yere koşuyor. Hüseyin Usta alnını siliyor: \"Bugün elçi varmış, yarın yokmuş. Ben yine de kazanı büyük koydum.\""),
  ]),
  talim: () => sec([
    () => _t("Toz kalkan meydanda sipahi çocukları ok atıyor. Ferhad Ağa kollarını kavuşturmuş, seni bekliyor: \"Gel bakalım şehzadem, bugün ne çalışacağız?\""),
    () => _t("Hedefin ortasında üç ok yan yana titriyor. Ferhad Ağa çenesiyle gösteriyor: \"Onlar benim değil, on yaşındaki çocuğun. Sıra sizde, şehzadem.\""),
    () => _t("Meydan sulanmış, toprak kokuyor. Ferhad Ağa bir yayı gerip bırakıyor: \"Kiriş bugün sert, şehzadem. Kolunuz ne diyor?\""),
    () => _t("Sipahi çocukları halka olmuş, güreş tutanları seyrediyor. Ferhad Ağa seni görünce halkayı açıyor: \"Seyretmek kolay, şehzadem. Buyurun.\""),
    () => _t("Ferhad Ağa bir ok ucunu parmağıyla yokluyor. \"Kör ok da öldürür, şehzadem, ama yavaş. Çalışmak bilemektir.\""),
  ]),
  kapali: () => sec([
    () => _t("Bugün divan günü değil; baban sabah işlerini defterdarla görüyor. Kapıdaki çavuş seni durduruyor: \"Babanızın huzuruna çağrılmadan girilmez, şehzadem.\""),
    () => _t("Kapının ardından babanın sesi geliyor, kelimeler seçilmiyor. Çavuş önüne geçiyor: \"Defterdar içeride, şehzadem. Hesap uzun.\""),
    () => _t("Çavuş seni görünce doğruluyor: \"Bugün divan yok, şehzadem. Babanız mektup yazdırıyor; kimseyi almayın dedi.\""),
  ]),
  hal: () => sec([
    () => _t("\"Böyle devam et. Ölçülü ye, ölçülü uyu; hekime az uğrayan uzun yaşar.\""),
    () => _t("\"Sana ilaç yok, öğüt var: her gün biraz yürü, biraz da sus.\""),
    () => _t("\"Bu renkle beni işsiz bırakırsın, şehzadem.\""),
    () => _t("\"Soğuk suyu terliyken içme, gerisini bedenin bilir.\""),
  ]),
  nabiz: () => sec([
    () => _t("\"Nabzın düzgün, rengin yerinde. Bünyen sağlam.\""),
    () => _t("\"Kalbin bir at gibi düzenli yürüyor.\""),
    () => _t("\"Dilin temiz, gözün parlak. Şikâyetin ne, yoksa canın mı sıkıldı?\""),
  ]),
  hoca: () => sec([
    () => _t("Hoca Sinan Efendi rahlesinin başında. "),
    () => _t("Hoca Sinan Efendi kamış kalemini yontuyor. "),
    () => _t("Hoca Sinan Efendi rahleye bir kitap açmış, sayfanın kenarına not düşüyor. "),
    () => _t("Hoca Sinan Efendi dünkü yazılarını önüne dizmiş, tek tek bakıyor. "),
  ]),
  bahce: () => sec([
    () => "",
    () => _t(" Havuzun kıyısında bir serçe su içip kaçıyor."),
    () => _t(" Bir kedi duvarın üstünden herkesi süzüyor."),
    () => _t(" Uzakta bir kapı gıcırdıyor, sonra yine sessizlik."),
    () => _t(" Taş yolda birinin düşürdüğü bir düğme parlıyor."),
  ]),
  ahir: () => sec([
    () => _t("Saman ve at kokusu. "),
    () => _t("Seyis yemlikleri yeni doldurmuş; her bölmeden kıtır kıtır çiğneme sesi geliyor. "),
    () => _t("Taşlar yıkanmış, koşumlar yağlanıp duvara asılmış. "),
    () => _t("Köşede bir nal kızgın kızgın soğuyor; hava demir ve saman kokuyor. "),
  ]),
};
