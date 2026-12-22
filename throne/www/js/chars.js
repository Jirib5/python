// Karakterlerin mizacı: kısa bir tanım, birkaç huy, sevdiği, korktuğu ve dilinden düşmeyen söz.
// Aile sekmesindeki kartta görünür; huylar onu tanıdıkça (sevgi ya da güven 40'ı geçince) açılır.
import { _t } from "./i18n.js";

export const PROFILE = {
  baba: {
    mizac: _t("Şair ruhlu ama sabırsız. Sevdiğine cömert, kızdığına soğuk."),
    huy: [_t("Divanda sıkılınca yüzüğünü parmağında çevirir."), _t("Akşamları Fuzuli okur, kimseye göstermeden gazel yazar.")],
    sever: _t("Av, şiir, sadık adam"),
    korkar: _t("Murad'ın kendisinden önce tahta göz dikmesi"),
    soz: _t("Padişahın oğlu olmak kolaydır; padişah olmak başka iştir."),
  },
  anne: {
    mizac: _t("Sessiz, hesaplı ve çok zeki. Sarayda her şeyi duyar, azını söyler."),
    huy: [_t("Bir şeyi sevmediğinde gülümser, ama gözleri gülmez."), _t("Mektuplarını kendi eliyle mühürler; kethüdaya bile bırakmaz.")],
    sever: _t("Gül suyu, Venedik camı, oğullarının başarısı"),
    korkar: _t("Selim'in başka bir kadına gönül vermesi"),
    soz: _t("Saray kulakla yönetilir, oğlum. Ağızla değil."),
  },
  murad: {
    mizac: _t("Ağırbaşlı, kuşkucu, kardeşine karşı mesafeli. Babasının gözüne girmek için her şeyi yapar."),
    huy: [_t("Mektuplarını kısa yazar; selamı bile ölçülüdür."), _t("Manisa'da dervişlerle sohbeti sever.")],
    sever: _t("Tasavvuf, kitap, kuyumculuk"),
    korkar: _t("Kardeşlerinin taht için önüne geçmesi"),
    soz: _t("Allah kimi seçerse taht onundur."),
  },
  ismihan: {
    mizac: _t("Neşeli, cesur, sözünü sakınmaz. Kardeşlerini korur."),
    huy: [_t("Sokollu'yu \"benim vezirim\" diye anar ve güler."), _t("Mektuplarına hep kurutulmuş bir menekşe koyar.")],
    sever: _t("Nakış, at, kardeşlerinden haber"),
    korkar: _t("Kardeşlerin birbirine düşmesi"),
    soz: _t("Kardeş kavgası düşmanın bayramıdır."),
  },
  sokollu: {
    mizac: _t("Soğukkanlı, sabırlı, devleti her şeyin üstünde tutar. Ne düşündüğünü yüzünden okuyamazsın."),
    huy: [_t("Bir haberi dinlerken gözlerini kapatır."), _t("Bosna'daki köyüne köprü ve çeşme yaptırmaktan söz eder.")],
    sever: _t("Düzen, sadakat, iyi yazılmış bir defter"),
    korkar: _t("Saraydaki kadınların ve musahiplerin devleti yönetmesi"),
    soz: _t("Devlet bir gemidir, şehzadem. Dümen bir elde olmalı."),
  },
  hoca: {
    mizac: _t("Sert görünür ama yumuşak kalplidir. Tembelliği affetmez, merakı ödüllendirir."),
    huy: [_t("Doğru cevaba sevinince sakalını sıvazlar."), _t("Kahire'de okuduğu yılları anlatmaya bayılır.")],
    sever: _t("Eski yazmalar, satranç, iyi bir soru"),
    korkar: _t("Öğrencisinin bilgiyi kibre çevirmesi"),
    soz: _t("İlim, şehzadem, kılıçtan keskindir; ama kını sabırdır."),
  },
  ferhad: {
    mizac: _t("Az konuşur, çok gözler. Savaş görmüş, içinde bir yara taşıyor."),
    huy: [_t("Talimde hata yapınca bağırmaz; susar. Bu daha kötüdür."), _t("Kılıcını her akşam kendi eliyle biler.")],
    sever: _t("İyi bir at, dürüst bir dövüş, sabah ayazı"),
    korkar: _t("Bir gün yine sefere çağrılması"),
    soz: _t("Kılıç kolla değil, gözle tutulur."),
  },
  bostanci: {
    mizac: _t("Güler yüzlü, kendi halinde. Saraydaki herkesi tanır ama kimseye yaranmaz."),
    huy: [_t("Çiçeklerle konuşur; sorarsan \"onlar da dinler\" der."), _t("Nar ağacının altında öğle uykusu çeker.")],
    sever: _t("Lale soğanı, yağmur, çırağı Ali"),
    korkar: _t("Kışın ayazı, bir de muhtesip"),
    soz: _t("Ağacı sabırla büyütürsün, şehzadem. İnsanı da."),
  },
};
