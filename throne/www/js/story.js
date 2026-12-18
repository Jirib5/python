// Hikâye bölümleri, hedefler ve büyük olaylar.
import { _t } from "./i18n.js";
import { S, R, hooks, mod, dayIndex, journal, counter } from "./state.js";
import { minuteListeners, changeRel } from "./sim.js";
import { BOOKS } from "./config.js";
import { earn } from "./shop.js";
import { mapLearn } from "./harita.js";

const c = () => S.w.counters;
export const clues = () => ["ipucu_avlu", "ipucu_ahir", "ipucu_anne", "ipucu_katip"].filter(k => c()[k]).length;
// Odadaki "İpuçlarını birleştir" ekranında bildiklerin
export const CLUE_TEXT = {
  ipucu_anne: _t("Annen: o gece ordudan, enişten Sokollu Paşa'dan bir mektup geldi; baban okuyunca kıbleye dönüp Fatiha okudu, sonra \"bu gece gidiyorum, kimse bilmeyecek\" dedi."),
  ipucu_avlu: _t("Davud: Zigetvar'dan gelen ulaktan birkaç saat sonra baban, sancak açmadan, üç adamla batı kapısından çıkıp Bursa yoluna saptı."),
  ipucu_ahir: _t("Seyis Hasan: yüksüz, çadırsız, en hızlı atlarla gitti; \"Bursa'da bile durmayacağım\" dedi."),
  ipucu_katip: _t("Kâtip: Üsküdar'a kadar bütün menzillere at hazırlansın diye ferman yazıldı; emir padişahtan değil, Sokollu Paşa'nın mektubundan geliyordu."),
};
const arc = id => (((S.w.arcs || {})[id]) || {}).st || 0;
const sentTo = (id, since = 0) => S.w.letters.out.some(l => l.to === id && l.day >= since);
const booksDone = () => BOOKS.filter(b => (S.w.books[b.id] || 0) >= b.days).length;

export const CHAPTERS = {
  1: {
    title: _t("Kütahya'da bir güz"),
    intro: _t("Baban sancağın başında, deden seferde. Saray her zamanki düzeninde."),
    goals: [
      { id: "bahce", text: _t("Saray bahçesini gez"), how: _t("Saray sekmesinde haritadan Bahçe'ye dokun."), done: () => counter("bahce_ziyaret") > 0 },
      { id: "ders", text: _t("Hoca Sinan Efendi'yle bir ders yap"), how: _t("Sabah Saray sekmesinden Dershaneye git, bir ders seç."), done: () => counter("ders_toplam") > 0 },
      { id: "talim", text: _t("Talim meydanında ok at"), how: _t("Saray sekmesinden Talim meydanına git, \"Ok at\" seç."), done: () => S.w.best.archery > 0 },
      { id: "sofra", text: _t("Akşam sofrasına katıl"), how: _t("Sofra saat 19:00'da annenin dairesinde kurulur; vaktinde orada ol."), done: () => counter("sofra_toplam") > 0 },
      { id: "carsi", text: _t("Saray tüccarı Hacı Ömer'den bir şey satın al (Çarşı sekmesi)"), how: _t("Alttaki Çarşı sekmesinden bir şey seç ve al."), done: () => counter("alisveris") > 0 },
    ],
  },
  2: {
    title: _t("Sessiz saray"),
    intro: _t("Baban gece saraydan ayrıldı. Kimse nereye gittiğini söylemiyor."),
    goals: [
      { id: "ipucu", text: _t("Babanın nereye gittiğini çöz: ipuçlarını topla (avlu, ahır, selamlık, annen), sonra odanda birleştir"), how: _t("İnsanlarla konuş; üç ipucu toplanınca odanda birleştir."), done: () => !!c().tahmin_dogru, progress: () => clues() < 3 ? clues() + _t("/3 ipucu") : c().tahmin ? _t("Neden bu acele? Odanda düşün") : _t("Odanda birleştir") },
      { id: "mektup", text: _t("Ağabeyin Murad'a mektup yaz"), how: _t("Odanda \"Mektup yaz\" seç, alıcı olarak Murad'ı işaretle."), done: () => sentTo("murad") },
      { id: "at", text: _t("Atın Kırat'a bin"), how: _t("Ahır'a git, \"Kırat'a bin\" seç (gündüz)."), done: () => counter("binis") > 0 },
      { id: "kitap", text: _t("Kütüphaneden bir kitap bitir"), how: _t("Kütüphanede bir kitap seç; her gün bir oturum oku."), done: () => booksDone() > 0, progress: () => { const b = BOOKS.map(b => (S.w.books[b.id] || 0) / b.days); return Math.round(Math.min(1, Math.max(0, ...b)) * 100) + "%"; } },
    ],
  },
  3: {
    title: _t("Yeni padişahın oğlu"),
    intro: _t("Deden vefat etti; baban İstanbul'da tahta oturdu. Hayatın değişmek üzere."),
    goals: [
      { id: "anne_dinle", text: _t("Annenin dairesine git, onu dinle"), done: () => counter("anne_haber") > 0 },
      { id: "hoca_sor", text: _t("Hocana bu yeni düzeni sor"), done: () => counter("hoca_haber") > 0 },
      { id: "mektup3", text: _t("Murad'a ya da İsmihan'a mektup yaz"), done: () => sentTo("murad", c().taht_gun || 0) || sentTo("ismihan", c().taht_gun || 0) },
      { id: "hediye", text: _t("Annene bir hediye ver"), done: () => counter("hediye_anne") > 0 },
      { id: "ok35", text: _t("Talimde 35 puan ya da üstü ok at"), done: () => S.w.best.archery >= 35, progress: () => _t("En iyi: ") + S.w.best.archery },
      { id: "ferhad", text: _t("Ferhad Ağa'nın derdine ortak ol (talim meydanı)"), done: () => arc("ferhad") >= 3, progress: () => arc("ferhad") + "/3" },
      { id: "kulak", text: _t("Saraydaki kulağı bul"), done: () => arc("casus") >= 4 || !!c().casus_kacti, progress: () => arc("casus") ? _t("İz sürüyorsun") : _t("Hocan bir şey biliyor olabilir") },
      { id: "kosu", text: _t("Bir at koşusunda ilk üçe gir (Ahır → At koşusu)"), done: () => ((S.w.race || {}).bestPlace || 9) <= 3, progress: () => (S.w.race && S.w.race.bestPlace) ? _t("En iyi: ") + S.w.race.bestPlace + "." : _t("Henüz koşmadın") },
    ],
  },
};

export const chapter = () => CHAPTERS[S.w.chapter] || CHAPTERS[1];
// İlk beş gün öğrenme günleridir: hedefler yol gösterir. Beşinci gün haber gelir; ondan sonra oyun serbesttir.
export const LEARN_DAYS = 5;
export const isFree = () => !!(S && S.w.counters.taht);

export function checkGoals() {
  if (!S) return;
  const ch = chapter();
  for (const g of ch.goals) {
    const key = S.w.chapter + ":" + g.id;
    if (!S.w.goalsDone.includes(key) && g.done()) {
      S.w.goalsDone.push(key);
      hooks.toast(_t("Hedef tamamlandı: ") + g.text.split(/[:(]/)[0].trim());
      hooks.sound("chime");
      earn(15, _t("Hedef ödülü:"));
      S.w.itibar = Math.min(100, (S.w.itibar ?? 10) + 1);
      if (ch.goals.every(x => S.w.goalsDone.includes(S.w.chapter + ":" + x.id)) && !c()["bolum_bitti_" + S.w.chapter]) {
        c()["bolum_bitti_" + S.w.chapter] = 1;
        journal(_t("Bölümün bütün hedeflerini tamamladın: ") + ch.title + ".", "olay", ["bolum"]);
        if (S.w.chapter === 3) hooks.story(_t("Bütün fırsatları değerlendirdin"), _t("Yeni padişahın oğlu olarak ilk günlerin geride kaldı. Taht için elinden geleni yaptın.\n\nKütahya'da yaşamaya devam edebilir ya da Bugün sekmesindeki \"Yıllar geçsin\" kartından tahta yürüyebilirsin."));
      }
    }
  }
}
export const goalDone = g => S.w.goalsDone.includes(S.w.chapter + ":" + g.id);

// Her dakika: bölüm geçişleri ve ipuçlarının birleşmesi
minuteListeners.push(m => {
  const k = c();
  checkGoals();
  if (S.w.chapter === 1 && k.baba_yolda && S.p.state === "uyanik" && !R.scene) {
    S.w.chapter = 2;
    hooks.story(_t("İkinci bölüm: Sessiz saray"), _t("Baban gece birkaç adamıyla saraydan ayrıldı. Annen konuşmuyor, muhafızlar susuyor.\n\nSarayda dolaş, insanlarla konuş: muhafızlar, seyis, kâtip ya da annen bir şey biliyor olabilir. Güven kazan, iyilik yap ya da kesene el at.\n\nÜç ipucu toplayınca odanda hepsini birleştir."));
  }
  // Beşinci gün: haber resmen gelir (oyunun kurgusunda tarih sabitlenmiştir)
  if (S.w.chapter === 2 && dayIndex() >= 5 && !k.taht && S.p.state === "uyanik" && m >= 480 && m < 1200 && !R.scene) {
    k.taht = 1; k.taht_gun = dayIndex();
    mapLearn("zig"); mapLearn("kanuni");
    S.w.chapter = 3;
    changeRel("anne", "guven", 3);
    journal(_t("Annen seni dairesine çağırdı. Deden Sultan Süleyman, Zigetvar önlerinde vefat etmiş; ölümü ordu dönene kadar gizli tutulmuş. Baban İstanbul'a varmış ve tahta oturmuş. Artık padişahın oğlusun."), "dogrulanmis", ["taht"]);
    const ch3 = () => hooks.story(_t("Üçüncü bölüm: Yeni padişahın oğlu"),
      _t("Bir ağa seni annenin dairesine çağırıyor. Annenin gözleri kızarmış ama sesi sakin:\n\n\"Deden Sultan Süleyman, Zigetvar önlerinde vefat etti. Ölümü gizli tutuldu. Baban İstanbul'a gitti; şimdi tahtta.\"\n\nSonra ekliyor: \"Artık padişahın oğlusun. Her sözün tartılacak.\"\n\nÖğrenme günlerin bitti. Bundan sonra yol senin: hedefler artık zorunlu değil, birer fırsat. İstediğin zaman Bugün sekmesindeki \"Yıllar geçsin\" kartından tahta yürüyebilirsin; ne kadar hazırlanırsan o gece şansın o kadar yüksek olur.") +
      (k.tahmin_dogru ? _t("\n\nSonra sana dikkatle bakıyor: \"Sen bunu çoktan anlamıştın, değil mi? Yüzünden okudum. Kimseye söylemedin.\" Elini yanağına koyuyor. \"Aferin, oğlum. Sır tutan, devlet tutar.\"") : ""));
    if (k.tahmin_dogru) { changeRel("anne", "guven", 3); changeRel("anne", "saygi", 2); }
    const dark = { kicker: _t("Beşinci gün"), title: _t("Sultan Süleyman Han vefat etti"),
      lines: [_t("Kırk altı yıl hüküm süren Kanunî, Zigetvar önlerinde, kalenin düştüğü sabaha çıkamadı."),
        _t("Sadrazam Sokollu ölümü ordudan gizledi. Çadırda bir hekim, padişah sanki hastaymış gibi ilaç kaynattı."),
        _t("Baban Şehzade Selim gizli bir ulakla haberi aldı ve gece yarısı İstanbul'a at sürdü."),
        _t("Bir devrin sonu. Hanedanın yükü artık sizin omuzlarınızda; bir gün senin.")],
      button: _t("Annenin dairesine koş") };
    if (hooks.dark) hooks.dark(dark, ch3); else ch3();
  }
});
