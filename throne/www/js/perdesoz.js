// Karagöz oyunlarının sözleri (1.79). Oyun adları gerçek Karagöz dağarındandır; sözler kısa ve gülünçtür.
// sor: Karagöz'ün sana sorduğu soru: [hangi sözden önce, soru, [[düğme, cevabı, hareket, eşya], …]].
// Satır: [kim: h Hacivat, k Karagöz; söz; hareket; eşyanın hâli]. ezgi: şarkı gibi söylenir. Hareketler perde.js'te.
import { _t } from "./i18n.js";

// giriş: Hacivat perde gazelini söyler, Karagöz'ü çağırır; Karagöz üstüne atlar
export const GIRIS = [
  [["h", _t("Hay Hak! Yâr, bana bir eğlence!"), "gir", 0, 1], ["k", _t("Al sana eğlence!"), "atla"]],
  [["h", _t("Hay Hak! Karagöz'üm, in aşağı!"), "gir", 0, 1], ["k", _t("İniyorum, tut beni!"), "atla"]],
  [["h", _t("Hay Hak! Akşamın hayrolsun!"), "gir", 0, 1], ["k", _t("Şerbet mi dolsun? Dolsun, dolsun!"), "atla"]],
];
export const BITIS = [
  ["h", _t("Yıktın perdeyi, eyledin viran! Varayım sahibine haber vereyim heman!"), "cik"],
  ["k", _t("Dilimiz sürçtüyse affola! Yarın akşam yakanı bir elime geçireyim, Hacivat!"), "selam"],
];
export const OYUNLAR = [
  { ad: _t("Salıncak"), sor: [3, _t("Şehzadem! Bineyim mi, kaçayım mı?"), [[_t("Bin!"), _t("Duydun mu Hacivat? Ferman yukarıdan!"), "zipla"], [_t("Kaç!"), _t("Kaçamam! Alacaklılar kapıda, salıncak daha güvenli!"), "gul"]]], esya: "salincak", soz: [
    ["h", _t("Karagöz'üm, bir salıncak kurdum. Binen derdini unutur!"), "goster", "gel"],
    ["k", _t("Ben borcumu unutayım, bana yeter!"), "gul"],
    ["h", _t("Yavaş yavaş sallan. Salıncak sabır ister."), "egil"],
    ["k", _t("Sabır bende ne arar? Çekil, biniyorum!"), "bin", "bin"],
    ["h", _t("Yavaş Karagöz'üm, yavaş! İpi çürük!"), "kiz", "hizli"],
    ["k", _t("Uçuyorum Hacivat! Aşağıda ne küçük kalmışsın!"), "uc", "hizli"],
    ["h", _t("Eyvah, ip koptu!"), "kork", "kop"],
    ["k", _t("Derdimi unuttum Hacivat. Adımı da unuttum!"), "yerde", "kop"],
  ] },
  { ad: _t("Ters Evlenme"), sor: [5, _t("Şehzadem! Güzel bir gelin oldum mu?"), [[_t("Çok güzel!"), _t("Sağ ol şehzadem! Ben kendi ayağımı bile göremiyorum!"), "gul", "ort"], [_t("Sakalın görünüyor!"), _t("Sus! Damat onu saçak sanır!"), "kiz", "ort"]]], esya: "duvak", soz: [
    ["h", _t("Karagöz'üm, bu akşam düğün var. Gelin sensin!"), "goster"],
    ["k", _t("Gelin mi? Peki sakalımı nereye koyayım?"), "zipla"],
    ["h", _t("Duvağın altına. Damat pek huysuz, ona ders vereceğiz."), "ort", "ort"],
    ["k", _t("Hacivat, burası karanlık! Gece mi oldu?"), "sendele", "ort"],
    ["h", _t("Nazlı nazlı yürü. Sakın konuşma!"), "kiz", "ort"],
    ["k", _t("Damat Bey! Çeyizimde üç kazan, beş sopa var!"), "zipla", "ort"],
    ["h", _t("Damat kaçtı, Karagöz'üm! Şehrin dışına vardı bile!"), "gul", "kacti"],
    ["k", _t("Kaçtı mı? Vah başıma, evde kaldım!"), "dus", "kacti"],
  ] },
  { ad: _t("Tahmis"), sor: [3, _t("Şehzadem! Kahveyi mi döveyim, Hacivat'ı mı?"), [[_t("Kahveyi döv"), _t("Peki. Hacivat'ı yarın döverim!"), "gul"], [_t("Hacivat'ı döv"), _t("Duydun mu Hacivat? Bu iş fermanlı!"), "zipla"]]], esya: "dibek", soz: [
    ["h", _t("Karagöz'üm, sana iş buldum. Kahve döver misin?"), "goster", "gel"],
    ["k", _t("Kahvenin ne suçu var, niye döveyim?"), "zipla"],
    ["h", _t("Dibekte dövülür ki toz olsun. Al tokmağı, vur!"), "egil"],
    ["k", _t("Al sana! Al sana! Söyle bakalım, Yemen'de kiminleydin?"), "dov", "dov"],
    ["h", _t("Aman, ayağıma vurdun!"), "zipla"],
    ["k", _t("Kahve sandım Hacivat. İkiniz de acısınız!"), "gul"],
    ["h", _t("Bir fincan iç de aklın başına gelsin."), "goster", "fincan"],
    ["k", _t("İçtim. Üç gündür uyumuyorum, aklım hâlâ gelmedi!"), "titre", "fincan"],
  ] },
  { ad: _t("Şairlik"), sor: [5, _t("Şehzadem! Ben mi iyi şairim, Hacivat mı?"), [[_t("Sen, Karagöz!"), _t("Duydun mu Hacivat? Keseyi buraya at!"), "zipla"], [_t("Hacivat!"), _t("Olsun! Onun şiiri uyutur, benimki doyurur!"), "gul"]]], esya: "saz", soz: [
    ["h", _t("Karagöz'üm, kahvede şiir yarışı var. Kazanana bir kese altın!"), "goster", "gel"],
    ["k", _t("Altın mı? Ben anamdan şair doğdum!"), "zipla"],
    ["h", _t("Gökte yıldız, yerde gül…"), "egil", "cal", 1],
    ["k", _t("Karnım acıktı, kaşık bul!"), "gul", "cal", 1],
    ["h", _t("Olmadı! Gönlüm bir kuş, uçar gider…"), "kiz", "kus", 1],
    ["k", _t("Bizim kedi görür, kapar yer!"), "zipla", "kedi", 1],
    ["h", _t("Karagöz, şiire kedi girmez!"), "kiz"],
    ["k", _t("Girdi bile, Hacivat. Kuşunu da yedi!"), "gul"],
  ] },
  { ad: _t("Kayık"), sor: [3, _t("Şehzadem! Sağa mı çekeyim, sola mı?"), [[_t("Sağa çek"), _t("Sağa çektim, karaya oturduk. Karayı biraz itiver!"), "kurek", "yuz"], [_t("Sola çek"), _t("Sola çektim, dönüp duruyoruz. Başım döndü!"), "titre", "yuz"]]], esya: "kayik", soz: [
    ["h", _t("Karagöz'üm, kayıkçı oldum. Atla, karşıya geçelim!"), "goster", "gel"],
    ["k", _t("Ben karada bile sallanırım, Hacivat!"), "bin", "bin"],
    ["h", _t("Sen kürek çek, ben türkü söyleyeyim."), "egil", "yuz"],
    ["k", _t("Ben çekeyim, sen söyle. Ne güzel bölüştük!"), "kurek", "yuz"],
    ["h", _t("Aman, kayık su alıyor!"), "kork", "su"],
    ["k", _t("Dur, dibine bir delik açayım da su dışarı çıksın!"), "vur", "su"],
    ["h", _t("Batıyoruz Karagöz, batıyoruz!"), "kork", "bat"],
    ["k", _t("Üzülme Hacivat, kayık senindi!"), "gul", "bat"],
  ] },
  { ad: _t("Hamam"), sor: [4, _t("Şehzadem! Sıcak su mu dökeyim, soğuk mu?"), [[_t("Sıcak dök"), _t("Haşlandı! Pancar gibi bir adam oldu!"), "gul", "buhar"], [_t("Soğuk dök"), _t("Dondu! Güneşe koyarız, çözülür!"), "gul", "buhar"]]], esya: "hamam", soz: [
    ["h", _t("Karagöz'üm, sana bir hamam tuttum. Tellak olacaksın."), "goster", "gel"],
    ["k", _t("Tellal mı? Duyduk duymadık demeyin, hamam yanıyor!"), "bagir"],
    ["h", _t("Tellal değil, tellak! Müşteriyi keseleyeceksin."), "kiz"],
    ["k", _t("Kolay! Kese bende kalsın, akçesi de bende!"), "gul"],
    ["h", _t("Aman, müşterinin derisi soyuldu!"), "kork", "buhar"],
    ["k", _t("Altından tertemiz bir adam çıktı. Fena mı?"), "zipla", "buhar"],
    ["h", _t("Su da soğudu! Külhan sönmüş, Karagöz!"), "titre", "buhar"],
    ["k", _t("Müşterinin çarığını yaktım, birazdan ısınır!"), "gul", "buhar"],
  ] },
  { ad: _t("Yazıcı"), sor: [3, _t("Şehzadem! Mektup uzun mu olsun, kısa mı?"), [[_t("Uzun olsun"), _t("Uzun yazarım, kâğıt yetmezse duvara geçerim!"), "zipla"], [_t("Kısa olsun"), _t("Kısa yazarım, zaten iki harf biliyorum!"), "gul"]]], esya: "rahle", soz: [
    ["h", _t("Karagöz'üm, sana dükkân açtım. Mektup yazacaksın."), "goster", "gel"],
    ["k", _t("Ben yazı bilmem ki!"), "zipla"],
    ["h", _t("Müşteri de okuma bilmiyor. Kim anlayacak?"), "egil"],
    ["k", _t("Yazıyorum: Anacığım, kaz gönder. Kaz yoksa kendin gel!"), "yaz", "yaz"],
    ["h", _t("Adam yalnız selam yazdıracaktı!"), "kiz", "yaz"],
    ["k", _t("Selam karın doyurmaz, Hacivat!"), "gul", "kaz"],
    ["h", _t("Ya mektubu kadıya götürürse?"), "kork"],
    ["k", _t("Eyvah! Kazı kadı yer, sopayı ben!"), "dus"],
  ] },
];
