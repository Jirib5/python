// Kitaplar bir işe yarar: her bölüm oyunla ilgili gerçek bir şey öğretir, kitap bitince kalıcı bir fayda verir.
import { _t } from "./i18n.js";
import { BOOKS } from "./config.js";
import { S } from "./state.js";
import { BOOK_ITEMS } from "./shop.js";

// tips: her okuma gününde bir sayfa (sırayla); perk: kitap bitince kazanılan fayda; author: kitabın kapağında
export const BOOK_INFO = {
  kabusname: { author: _t("Keykâvus"), color: "#7a2a24", perk: _t("Hediyelerin %20 daha çok sevindirir."), tips: [
    _t("Hediye, alanın gönlüne göre seçilir. Annen çini kâse ve gül yağı sever, Ferhad Ağa bıçak ve av doğanı, hocan hat levhası ve kehribar tespih."),
    _t("Aynı hediyeyi üç gün geçmeden aynı kişiye yeniden verme. İkinci seferde yarısı kadar bile sevindirmez."),
    _t("Sözü güzel olanın hediyesi de güzel görünür: sosyal becerin arttıkça hediyelerin daha çok sevindirir."),
  ] },
  sehname: { author: _t("Firdevsî"), color: "#2a4a6a", perk: _t("Taht kavgasında kılıçla karşılama yolu +%5."), tips: [
    _t("Rüstem gibi yiğit olmak için talim meydanına git: ok atmak kuvvetini, kılıç talimi cesaretini büyütür."),
    _t("Taht gecesinde boğmaya gelenleri kılıçla karşılamak için cesaret 18 gerekir. Ferhad Ağa'nın yemini bu yolu çok kolaylaştırır."),
    _t("Yiğit tek başına savaşmaz: Yörük beyi Karaca Bey'i ağırlarsan dağdaki atlılar senin olur."),
  ] },
  gulistan: { author: _t("Sâdî"), color: "#3a6a3a", perk: _t("Bahşişi reddeden azalır; gücenenin gönlünü almak için ikna 8 yeter."), tips: [
    _t("Herkes akçe almaz. Bilgili bir adama bahşiş uzatırsan gücenir; ertesi gün özür dileyip gönlünü al."),
    _t("Sabrın sonu selamettir: yorgunken okunan sayfa akılda kalmaz. Önce dinlen, sonra oku."),
    _t("İkna ve itibarın arttıkça, bahşişi geri itmeye niyetli olanlar bile yumuşar."),
  ] },
  siyer: { author: _t("Kazerûnî"), color: "#1f5a4a", perk: _t("Hocanın sevgisi artar; taht kavgasında ulema yolu +%5."), tips: [
    _t("Hocanın sevdiği kitapları bitir: Siyer'i bitirdiğini duyan Hoca Sinan Efendi'nin sana sevgisi artar."),
    _t("Ders odasında her sabah ders almak zekânı en hızlı büyüten yoldur."),
    _t("Bir kitap her gün bir bölüm okunur; aynı kitap aynı gün iki kez okunmaz. Birkaç kitabı birlikte götürebilirsin."),
  ] },
  tarih: { author: _t("Âşıkpaşazâde"), color: "#6a4a1a", perk: _t("Taht kavgasında bütün yollar +%2."), tips: [
    _t("Fatih'ten beri tahta çıkan, kardeşlerini boğdurur. Hazırlıksız şehzade ölür: \"Taht yolu\" penceresinde şanslarını izle."),
    _t("Padişahın ölümünü vezir saklar, haber şehzadeye en son ulaşır. Manisa'da bir kulağın olursa haber sana önce gelir."),
    _t("Cem Sultan kaçtı ve gurbette öldü. Kaçmak da bir yoldur, ama bedeli ağırdır."),
  ] },
  siyasetname: { author: _t("Nizâmülmülk"), color: "#4a1a3a", perk: _t("Taht kavgasında suikast ve zehir +%5."), tips: [
    _t("Devlet casussuz yönetilmez: aracılarla konuş, sarayda kimin ne düşündüğünü öğren."),
    _t("Adil hüküm halkı sana bağlar: selamlıktaki arzuhal meclisinde hakkı gözet."),
    _t("Vezirini iyi tanı: Sokollu'nun gönlünü kazanan divanı kazanır."),
  ] },
  kitap_fuzuli: { author: _t("Fuzûlî"), color: "#8a3a5a", perk: _t("Taht kavgasında annenden yardım yolu +%5."), tips: [
    _t("Annenin sofrasına git, ona mektup yaz: annenle yakınlığın, taht gecesinde ondan yardım istemeni kolaylaştırır."),
    _t("Söz de bir hediyedir: annenle sohbet etmek ikna becerini büyütür."),
    _t("Kırdığın birinin gönlünü akçeyle değil, sözle alırsın."),
  ] },
  kitap_bahriye: { author: _t("Pîrî Reis"), color: "#1a4a6a", perk: _t("Taht kavgasında kaçış ve ölü taklidi +%5."), tips: [
    _t("Dünya haritasında ülkeleri ve denizleri görebilirsin. Limanları bilen, kaçış yolunu da bilir."),
    _t("Ölü taklidi yapıp kaçmak için sabır 14 gerekir. Gözlemin de işe yarar."),
    _t("Şifahanedeki hekimin dostluğu, ölü taklidi yolunda en büyük yardımdır: hastaları ziyaret et."),
  ] },
  kitap_ahlak: { author: _t("Kınalızâde"), color: "#5a3a1a", perk: _t("Arzuhal meclisinde verdiğin her adil hüküm iki sayılır."), tips: [
    _t("Adalet mülkün temelidir: selamlıktaki arzuhal meclisinde dört adil hüküm verirsen Kütahya'da \"adil şehzade\" diye anılırsın."),
    _t("Adil şehzade şöhreti, taht gecesinde ulemayı ve yeniçeriyi senden yana çevirir."),
    _t("Aile de küçük bir devlettir: annenin ve babanın gönlünü kazanmak sarayda sana kapı açar."),
  ] },
  kitap_humayun: { author: _t("Ali Çelebi"), color: "#6a5a1a", perk: _t("Taht kavgasında Sokollu'yu ikna yolu +%5."), tips: [
    _t("Aslanın sarayı gibi Kütahya sarayı da dedikoduyla döner: mutfaktaki aşçılar her haberi ilk duyar."),
    _t("Kurnaz vezir sözle kazanır: ikna 15 olmadan Sokollu'yu ikna etmeyi deneyemezsin."),
    _t("Kementçileri bile sözle durdurabilirsin, ama bunun için ikna 18 gerekir."),
  ] },
  kitap_mesnevi: { author: _t("Mevlânâ"), color: "#2a5a5a", perk: _t("Kitap okumak zihnini yarı yarıya daha az yorar."), tips: [
    _t("Sabır her kapıyı açar: uzun kitaplar on gün sürer ama en büyük kazancı verir."),
    _t("Hamama girmek ve bahçede oturmak yorgunluğu alır. Yorgun zihin öğrenmez."),
    _t("Hastalara geçmiş olsun demek gönülleri kazanır ve itibarını artırır."),
  ] },
  // Çarşıda satılmayan, hediye gelen kitaplar
  kitap_leyla: { author: _t("Fuzûlî"), color: "#9a2a4a", perk: _t("İnsanlar hediyelerine daha çabuk karşılık verir."), tips: [
    _t("Hediye veren hediye alır: insanlara gönüllerine göre hediye verirsen onlar da sana hediye verir."),
    _t("Herkes hediyesini kendi gözüyle seçer: ne yaptığını görürler. Okursan kitap, ok atarsan ok kitabı gelir."),
    _t("Sevdiğin birini kırdıysan, sevdiği bir hediye en kısa yoldur."),
  ] },
  kitap_mukaddime: { author: _t("İbn Haldûn"), color: "#3a3a6a", perk: _t("Taht kavgasında yeniçeri ve Anadolu'yu kaldırma yolları +%5."), tips: [
    _t("Asabiyet: devleti kuran, birbirine bağlı insanlardır. Sipahiler, Yörükler ve ocak senin asabiyetin olabilir."),
    _t("Yeniçeriyi kışkırtmak itibar ve sosyal beceri ister: ocak, sevilen şehzadenin peşinden gider."),
    _t("Devletler de insan gibi doğar, büyür, yaşlanır. Tahta çıkınca hazineye ve halkın huzuruna dikkat et."),
  ] },
  kitap_kanunname: { author: _t("Fatih Sultan Mehmed"), color: "#7a1a1a", perk: _t("Taht kavgasında ulema ve abine yalvarma yolları +%4."), tips: [
    _t("\"Nizâm-ı âlem için kardeş katli\": kanun budur. Ama kanunu ulema yorumlar; ulemayı çeviren kanunu da çevirir."),
    _t("Divanı dinlemek ve arzuhal meclisine katılmak siyaset becerini büyütür."),
    _t("Babanın gönlünü kazan: selamlığın kapısı ona yakın olana açılır."),
  ] },
  kitap_okculuk: { author: _t("Kemankeşler"), color: "#4a5a2a", perk: _t("Okçulukta nişanın daha sabit, rüzgâr daha az etkili."), tips: [
    _t("Yayı gerince nefesini tut; nişangâh hedefin ortasına geldiğinde bırak."),
    _t("Rüzgârı oku: iyi oklar rüzgârın etkisini azaltır, iyi bir yay nişanı sabitler."),
    _t("Okçuluk becerin kuvvetine ve gözlemine bağlıdır. Her gün biraz atmak, bir gün çok atmaktan iyidir."),
  ] },
};

export const allBooks = () => [...BOOKS, ...BOOK_ITEMS];
export const bookById = id => allBooks().find(b => b.id === id);
export function bookDone(id) { const b = bookById(id); return !!b && S && (S.w.books[id] || 0) >= b.days; }
export const doneBooks = () => allBooks().filter(b => bookDone(b.id)).map(b => b.id);
// Bugünkü sayfanın öğrettiği şey: okunan gün sayısına göre sırayla
export function bookTip(id, n) { const t = (BOOK_INFO[id] || {}).tips || []; return t.length ? t[n % t.length] : ""; }
export function learnedTips(id) { const t = (BOOK_INFO[id] || {}).tips || [], n = Math.floor((S.w.books || {})[id] || 0); return t.slice(0, Math.min(n, t.length)); }
