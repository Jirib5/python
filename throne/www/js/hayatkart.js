// Öteki hayatlar (1.29): ömür bitince zaman geri sarılır, bir dönüm noktasında ötekini seçmiş olursun.
// İlk ömür hep Osmanlı tahtındadır; buradaki hayatlar yalnız geri dönüşte yaşanır.
import { _t } from "./i18n.js";
import { K, c } from "./huzurkart.js";

const cat = (id, S, y, w, soz, a, b, eski, cevap) => ({ id, S, uy: h => eski == null || (h.sec || {})[id] === eski, eski: eski || 0, y, w, soz, a, b, cevap });
// savaş: { sv: sahne, ad, soz: kazanınca, yen: kaybedince, col, cult, g }
export const HAYATLAR = {
  kutahya: {
    ad: _t("Kütahya Sultanlığı"), alt: _t("Kendi ülkeni kurdun."), bas: 1575, adim: 6, robe: "#17808a", hat: "kavuk",
    cat: cat("taht", "kutahya", 1574, "sokollu", _t("Babanız öldü. Taht sizi bekliyor, şehzadem."), _t("İstanbul'a git"), _t("Kütahya'da kal"), null, _t("Öyleyse tahta Murad oturacak.")),
    L: [
      K("ku1", "ferhad", _t("Murad tahta oturdu. Biz de kendi bayrağımızı açalım mı?"), c(_t("Aç bayrağı"), "o8s8", _t("Kalede ilk kez kendi bayrağımız dalgalanıyor!"), { f: "kilic", x: "gururlu" }), c(_t("Önce surları ör"), "p-6o6h4", _t("Taş üstüne taş. Sonra bayrak."), { f: "muhur" })),
      K("ku2", "kadin", _t("Çinilerimizi Venedik istiyor. Dükkânı büyütelim mi?"), c(_t("Fırınları çoğalt"), "p12h5", _t("Kırk fırın yanıyor. Gece bile mavi!"), { f: "ates", x: "mutlu" }), c(_t("Her mahalleye bir usta"), "h12p4", _t("Kızım da artık çini ustası."), { f: "gul", x: "mutlu" })),
      K("ku3", "murad", _t("Kardeşim, bayrağı indir. Yoksa ordumla gelirim."), c(_t("Gel, ovada buluşalım"), "s8o4", _t("Demek öyle. Hazırlan."), { f: "kilic", x: "ofkeli" }), c(_t("Gel, sofrada buluşalım"), "h8s2", _t("Yemeğe gelirim. Ama ordum da gelir."), { f: "gul", x: "saskin" })),
      { sv: "meydan", ad: _t("Kütahya ovası"), soz: _t("Murad kılıcını kınına soktu. Artık ayrı bir ülkesin!"), yen: _t("Yenildin ama Murad kaleye giremedi. Ülken ayakta."), biz: "#17808a", col: "#8a1f2a", cult: "osm", g: 1 },
      K("ku4", "acem", _t("Şahım yeni ülkenizi tanıyor. Adını ne yazalım?"), c(_t("Kütahya Sultanlığı"), "s10", _t("Haritaya yazıldı. Hem de turkuazla."), { f: "muhur", x: "gururlu" }), c(_t("Çini Ülkesi"), "h8s4", _t("Şahım bu adı çok sevecek."), { f: "yildiz", x: "mutlu" })),
      K("ku5", "koylu", _t("İlk paramızı basıyoruz. Üstünde ne olsun?"), c(_t("Bir lale"), "h9p4", _t("Lalemiz cebimizde açtı!"), { f: "gul", x: "mutlu" }), c(_t("Benim yüzüm"), "s9p4", _t("Biraz gülümseseydiniz iyiydi."), { f: "altin" })),
      K("ku6", "sehzade", _t("Baba, bu küçük ülkeyi büyüteyim mi?"), c(_t("Küçük kalsın, mutlu olsun"), "h12", _t("Herkesin adını bilirim o zaman."), { f: "gul", x: "mutlu" }), c(_t("Ufkun geniş olsun"), "o8s8", _t("Denizi de görürüz bir gün."), { f: "yildiz", x: "gururlu" })),
    ],
    son: [_t("Haritada küçücük bir ülke. Ama her penceresinde mavi bir çini var."), _t("Oğlun bayrağını denize taşıdı. Kütahya'nın gemileri mavi yelken açtı.")],
  },
  suveys: {
    ad: _t("İki Denizin Padişahı"), alt: _t("Sokollu yaşadı. Çölden deniz geçti."), bas: 1580, adim: 6, robe: "#2456a0", hat: "kallavi",
    cat: cat("suikast", "oda", 1579, "sokollu", _t("Kapımda derviş kılığında biri dolaşıyor. Belki bir şey değildir."), _t("Yanına muhafız ver"), _t("Paşam korkmaz"), 1, _t("Hançeri tuttular! Hayatımı size borçluyum.")),
    L: [
      K("su1", "sokollu", _t("Bana bir ömür verdiniz. Size bir deniz vereyim mi?"), c(_t("Süveyş'i kaz"), "p-8s10", _t("Yarın ilk kazma vurulacak!"), { f: "yildiz", x: "mutlu" }), c(_t("Önce kum ölçülsün"), "p-3h4", _t("Kum bile sizi bekliyor."), { f: "muhur" })),
      K("su2", "mimar2", _t("Kazma suya değdi! İşçiler ne istesin sizden?"), c(_t("Gölge ve soğuk su"), "h12p-4", _t("Çölde ilk kez gülen işçi gördüm."), { f: "gul", x: "mutlu" }), c(_t("Çift yevmiye"), "p-9o4h6", _t("Kazmalar kendi kendine iniyor!"), { f: "altin", x: "mutlu" })),
      K("su3", "kaptan", _t("İlk gemi çölden geçecek. Adı ne olsun?"), c(_t("Kütahya"), "h7s5", _t("Develer gemiye bakakaldı!"), { f: "yildiz", x: "mutlu" }), c(_t("Sokollu"), "s8o3", _t("Paşa duydu, gözlerini sildi."), { f: "gul", x: "gururlu" })),
      { sv: "deniz", ad: _t("Hint Denizi"), soz: _t("Portekiz çekildi. Baharat yolu senin!"), yen: _t("Gemiler yaralı döndü. Ama kanal açık kaldı."), col: "#2f7a45", cult: "eu", g: 2 },
      K("su4", "tuccar", _t("Biber ekmekten ucuz oldu! Ne yapalım?"), c(_t("Herkes bol bol yesin"), "h12", _t("Bütün İstanbul hapşırıyor!"), { f: "gul", x: "mutlu" }), c(_t("Avrupa'ya sat"), "p14", _t("Venedik bizden biber dileniyor."), { f: "altin", x: "gururlu" })),
      K("su5", "rasit", _t("Doğuda haritada olmayan adalar var."), c(_t("Git, selam ver"), "s8h5", _t("Bize çiçekten taç taktılar!"), { f: "gul", x: "mutlu" }), c(_t("Çiz, bayrak dik"), "s8o6", _t("Haritam artık iki masaya sığıyor."), { f: "muhur" })),
      K("su6", "sokollu", _t("Gözlerim görmüyor artık. Ama denizin sesi geliyor."), c(_t("Elini tut"), "h10", _t("O gece hançeri tutmasaydınız..."), { f: "gul", x: "mutlu" }), c(_t("Onu gemiye bindir"), "s10", _t("Çölün ortasında martı sesi. Başardık."), { f: "yildiz", x: "mutlu" })),
    ],
    son: [_t("İki deniz birleşti. Sokollu yüz yaşını gördü, kanalın başında oturarak."), _t("Gemilerin çölün içinden yürüdü. Bütün dünya haritasını yeniden çizdi.")],
  },
  korsan: {
    alt: _t("Tahtını kaybettin, denizi buldun."), bas: 1580, adim: 6, robe: "#5a2430", hat: "takke",
    cat: cat("suikast", "oda", 1579, "sokollu", _t("Kapımda derviş kılığında biri dolaşıyor. Belki bir şey değildir."), _t("Yanına muhafız ver"), _t("Paşam korkmaz"), 0, _t("O gece Sokollu öldü. Saray basıldı.")),
    L: [
      K("ko1", "kaptan", _t("Kaçmalıyız! Kadırgam arka kapıda, küreği ben çekerim!"), c(_t("Atla, gidelim"), "h4s6", _t("Tutunun! Bu gece dalga var!"), { f: "yildiz", x: "saskin" }), c(_t("Kılıcımı alıp geliyorum"), "o8s3", _t("Taç kaldı, kılıç geldi. Doğru seçim."), { f: "kilic", x: "gururlu" })),
      K("ko2", "cocuk", _t("Fıçıda saklanmıştım. Beni denize atmayın!"), c(_t("Miçomuz ol"), "h10", _t("Direğe benden hızlı çıkan yok!"), { f: "gul", x: "mutlu" }), c(_t("Gözcümüz ol"), "o6h5", _t("Şimdiden bir gemi gördüm, reis!"), { f: "yildiz", x: "mutlu" })),
      { sv: "deniz", ad: _t("Malta açıkları"), soz: _t("Malta kalyonu teslim oldu. Esirler serbest!"), yen: _t("Sis bizi sakladı. Yarın yine deneriz."), biz: "#5a2430", col: "#8a8a92", cult: "eu", g: 1 },
      K("ko3", "elci", _t("Venedik başınıza bin altın koydu."), c(_t("Az koymuş"), "s12", _t("Söylerim. İki bin yaparlar."), { f: "yildiz", x: "saskin" }), c(_t("Kesesini ver, geleyim"), "p12", _t("Keseyi aldı, gelmedi. Yazın bunu!"), { f: "altin", x: "saskin" })),
      K("ko4", "kadin", _t("Adamızı kimse korumuyor. Bizimle kalır mısın?"), c(_t("Liman benim evim"), "h13", _t("Sana en yüksek evi verdik. Denizi görür."), { f: "gul", x: "mutlu" }), c(_t("Yazları gelirim"), "h6p6", _t("Kapıda balık asılıysa evdeyiz."), { f: "yildiz", x: "mutlu" })),
      K("ko5", "valide", _t("Oğlum, affedildin. Saraya dön."), c(_t("Benim sarayım yüzüyor"), "s10h4", _t("Öyleyse bana da bir kamara ver."), { f: "yildiz", x: "mutlu" }), c(_t("Bir çorbanı içer dönerim"), "h10", _t("Tarhana kaynıyor. Gemidekiler de gelsin!"), { f: "gul", x: "mutlu" })),
    ],
    son: [_t("Tahtın olmadı. Ama bütün Akdeniz yelkenini görünce el salladı."), _t("Her yaz annenin çorbasına, her kış açık denize döndün.")],
  },
  dervis: {
    alt: _t("Tahtı bıraktın, uykunu buldun."), bas: 1597, adim: 4, robe: "#e8e0cc", hat: "kulah",
    cat: cat("hacova", "oda", 1596, "vezir", _t("Ordu sizi başında görmek istiyor. Sefere çıkar mısınız?"), _t("Atımı hazırlayın"), _t("Sen git, ben beklerim"), 0, _t("Ordu sizsiz dağıldı, padişahım.")),
    L: [
      K("de1", "sehzade", _t("Baba, divan tahta beni istiyor. Ne yapayım?"), c(_t("Taht senin, yol benim"), "h8s4", _t("Kavuğun hâlâ sıcak, baba."), { f: "muhur", x: "uzgun" }), c(_t("Tacını ben giydireyim"), "s8h4", _t("Elin hiç titremedi."), { f: "yildiz", x: "gururlu" })),
      K("de2", "dervis", _t("Bu kapı alçaktır. Kavukla geçilmez."), c(_t("Kavuğu bırak"), "h10", _t("Hoş geldin, kardeşim."), { f: "gul", x: "mutlu" }), c(_t("Eğilerek geç"), "h6s4", _t("Kapıyı bunun için alçak yaptık."), { f: "gul", x: "gururlu" })),
      { sv: "sema", ad: _t("Sema"), soz: _t("Bütün meydan seninle döndü."), yen: _t("Başın döndü, güldüler. Sen de güldün."), col: "#e8e0cc", cult: "osm", g: 1 },
      K("de3", "cocuk", _t("Dede, sen eskiden padişah mıymışsın?"), c(_t("Bir rüyaydı"), "h9", _t("Benimkinde uçuyordum!"), { f: "yildiz", x: "saskin" }), c(_t("Evet, ama ney daha zor"), "s8", _t("Bir üflesene!"), { f: "gul", x: "mutlu" })),
      K("de4", "sehzade", _t("Baba, taht çok ağır. Nasıl taşıdın?"), c(_t("Taşımadım, bıraktım"), "h8", _t("Bu gece burada uyuyabilir miyim?"), { f: "gul", x: "uzgun" }), c(_t("Gel, gülleri sula"), "h12", _t("Yıllardır ilk kez ellerim toprak oldu."), { f: "gul", x: "mutlu" })),
      K("de5", "ferhad", _t("Seni bir bahçede bulacağımı biliyordum."), c(_t("Otur, çay koyayım"), "h10", _t("Çay mı? O da ne? Güzelmiş!"), { f: "gul", x: "saskin" }), c(_t("Kılıcın duruyor mu?"), "o8", _t("Duruyor. Ama artık odun kesiyor."), { f: "kilic", x: "mutlu" })),
    ],
    son: [_t("Kütahya'da bir bahçe. Kapısında yazmaz ama herkes bilir: burada bir padişah gül yetiştirdi."), _t("Son sözün kısa oldu: “Güller sulansın.”")],
  },
  viyana: {
    ad: _t("Viyana Fatihi"), alt: _t("O gün ata bindin. Durmadın."), bas: 1597, adim: 4, robe: "#a8202c", hat: "kallavi",
    cat: cat("hacova", "oda", 1596, "vezir", _t("Ordu sizi başında görmek istiyor. Sefere çıkar mısınız?"), _t("Atımı hazırlayın"), _t("Sen git, ben beklerim"), 1, _t("Haçova sizin! Yol Viyana'ya açık!")),
    L: [
      K("vi1", "vezir", _t("Dedeniz Viyana'dan dönmüştü. Siz dener misiniz?"), c(_t("Yürüyelim"), "o8s6", _t("Mehter çalsın! Tuna boyunca!"), { f: "kilic", x: "gururlu" }), c(_t("Baharı bekle, topları getir"), "o10p-5", _t("Dedeniz topları çamurda bırakmıştı. Biz bırakmayız."), { f: "muhur" })),
      { sv: "kusat", ad: _t("Viyana"), soz: _t("Viyana'nın kapısı açıldı!"), yen: _t("Sur yıkılmadı. Ama kapıyı içeriden açtılar: barış!"), col: "#d9b84a", cult: "eu", g: 3 },
      K("vi2", "nemce", _t("Şehrin anahtarı. Evlerimize dokunacak mısınız?"), c(_t("Kimsenin evine dokunulmaz"), "h13", _t("Annem bunu duyunca kapıyı açtı."), { f: "gul", x: "saskin" }), c(_t("Kahvemi getirin yeter"), "h8s5", _t("Bu siyah su da ne? Bir tane daha!"), { f: "ates", x: "mutlu" })),
      K("vi3", "frenk", _t("Orkestra mehterle birlikte çalmak istiyor!"), c(_t("Çalsınlar"), "h9s6", _t("Davulla keman. Kimse yerinde duramadı!"), { f: "yildiz", x: "mutlu" }), c(_t("Mehter önden gitsin"), "o6s6", _t("Kemancılar koşarak yetişti."), { f: "kilic", x: "saskin" })),
      K("vi4", "mimar2", _t("Tuna'nın iki yakası ayrı. Köprü kurayım mı?"), c(_t("Kur, üstünde çarşı olsun"), "p9h7", _t("Bir ucunda lokum, bir ucunda çörek."), { f: "altin", x: "mutlu" }), c(_t("Kur, adı barış olsun"), "h12", _t("İki yakadan çocuklar koşup buluştu."), { f: "gul", x: "mutlu" })),
      K("vi5", "sehzade", _t("Baba, iki başkentimiz var. Hangisinde oturayım?"), c(_t("Yazın orada, kışın burada"), "h8s5", _t("O zaman yılda iki kez taşınırız!"), { f: "gul", x: "saskin" }), c(_t("At sırtında"), "o9s5", _t("Senin gibi yani."), { f: "kilic", x: "gururlu" })),
    ],
    son: [_t("Tuna'nın iki yakasında aynı kahve pişti. Kızıl Elma artık bir sofraydı."), _t("Bir ayağın İstanbul'da, bir ayağın Viyana'da. Atın hiç eyersiz kalmadı.")],
  },
};
export const HAYAT_ID = Object.keys(HAYATLAR);
