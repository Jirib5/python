// Hikâye bölümleri, hedefler ve büyük olaylar.
import { S, R, hooks, mod, dayIndex, journal, counter } from "./state.js";
import { minuteListeners, changeRel } from "./sim.js";
import { BOOKS } from "./config.js";
import { earn } from "./shop.js";

const c = () => S.w.counters;
export const clues = () => ["ipucu_avlu", "ipucu_ahir", "ipucu_anne", "ipucu_katip"].filter(k => c()[k]).length;
// Odadaki "İpuçlarını birleştir" ekranında bildiklerin
export const CLUE_TEXT = {
  ipucu_anne: "Annen: o gece gelen mektup enişten Sokollu Paşa'dan, yani ordudan geldi.",
  ipucu_avlu: "Muhafız: baban gece batı kapısından çıkıp Bursa yoluna saptı.",
  ipucu_ahir: "Seyis Hasan: en hızlı yol atlarını aldırdı, menzil menzil at değiştirecek.",
  ipucu_katip: "Kâtip: Üsküdar'a kadar bütün menzillere at hazır tutulsun diye ferman yazıldı.",
};
const arc = id => (((S.w.arcs || {})[id]) || {}).st || 0;
const sentTo = (id, since = 0) => S.w.letters.out.some(l => l.to === id && l.day >= since);
const booksDone = () => BOOKS.filter(b => (S.w.books[b.id] || 0) >= b.days).length;

export const CHAPTERS = {
  1: {
    title: "Kütahya'da bir güz",
    intro: "Baban sancağın başında, deden seferde. Saray her zamanki düzeninde.",
    goals: [
      { id: "bahce", text: "Saray bahçesini gez", done: () => counter("bahce_ziyaret") > 0 },
      { id: "ders", text: "Hoca Sinan Efendi'yle bir ders yap", done: () => counter("ders_toplam") > 0 },
      { id: "talim", text: "Talim meydanında ok at", done: () => S.w.best.archery > 0 },
      { id: "sofra", text: "Akşam sofrasına katıl", done: () => counter("sofra_toplam") > 0 },
      { id: "carsi", text: "Saray tüccarı Hacı Ömer'den bir şey satın al (Çarşı sekmesi)", done: () => counter("alisveris") > 0 },
    ],
  },
  2: {
    title: "Sessiz saray",
    intro: "Baban gece saraydan ayrıldı. Kimse nereye gittiğini söylemiyor.",
    goals: [
      { id: "ipucu", text: "Babanın nereye gittiğini çöz: ipuçlarını topla (avlu, ahır, selamlık, annen), sonra odanda birleştir", done: () => !!c().tahmin_dogru, progress: () => clues() < 3 ? clues() + "/3 ipucu" : c().tahmin ? "Neden bu acele? Odanda düşün" : "Odanda birleştir" },
      { id: "mektup", text: "Ağabeyin Murad'a mektup yaz", done: () => sentTo("murad") },
      { id: "at", text: "Atın Kırat'a bin", done: () => counter("binis") > 0 },
      { id: "kitap", text: "Kütüphaneden bir kitap bitir", done: () => booksDone() > 0, progress: () => { const b = BOOKS.map(b => (S.w.books[b.id] || 0) / b.days); return Math.round(Math.min(1, Math.max(0, ...b)) * 100) + "%"; } },
    ],
  },
  3: {
    title: "Yeni padişahın oğlu",
    intro: "Deden vefat etti; baban İstanbul'da tahta oturdu. Hayatın değişmek üzere.",
    goals: [
      { id: "anne_dinle", text: "Annenin dairesine git, onu dinle", done: () => counter("anne_haber") > 0 },
      { id: "hoca_sor", text: "Hocana bu yeni düzeni sor", done: () => counter("hoca_haber") > 0 },
      { id: "mektup3", text: "Murad'a ya da İsmihan'a mektup yaz", done: () => sentTo("murad", c().taht_gun || 0) || sentTo("ismihan", c().taht_gun || 0) },
      { id: "hediye", text: "Annene bir hediye ver", done: () => counter("hediye_anne") > 0 },
      { id: "ok35", text: "Talimde 35 puan ya da üstü ok at", done: () => S.w.best.archery >= 35, progress: () => "En iyi: " + S.w.best.archery },
      { id: "ferhad", text: "Ferhad Ağa'nın derdine ortak ol (talim meydanı)", done: () => arc("ferhad") >= 3, progress: () => arc("ferhad") + "/3" },
      { id: "kulak", text: "Saraydaki kulağı bul", done: () => arc("casus") >= 4 || !!c().casus_kacti, progress: () => arc("casus") ? "İz sürüyorsun" : "Hocan bir şey biliyor olabilir" },
      { id: "kosu", text: "Bir at koşusunda ilk üçe gir (Ahır → At koşusu)", done: () => ((S.w.race || {}).bestPlace || 9) <= 3, progress: () => (S.w.race && S.w.race.bestPlace) ? "En iyi: " + S.w.race.bestPlace + "." : "Henüz koşmadın" },
    ],
  },
};

export const chapter = () => CHAPTERS[S.w.chapter] || CHAPTERS[1];

export function checkGoals() {
  if (!S) return;
  const ch = chapter();
  for (const g of ch.goals) {
    const key = S.w.chapter + ":" + g.id;
    if (!S.w.goalsDone.includes(key) && g.done()) {
      S.w.goalsDone.push(key);
      hooks.toast("Hedef tamamlandı: " + g.text.split(/[:(]/)[0].trim());
      hooks.sound("chime");
      earn(15, "Hedef ödülü:");
      S.w.itibar = Math.min(100, (S.w.itibar ?? 10) + 1);
      if (ch.goals.every(x => S.w.goalsDone.includes(S.w.chapter + ":" + x.id)) && !c()["bolum_bitti_" + S.w.chapter]) {
        c()["bolum_bitti_" + S.w.chapter] = 1;
        journal("Bölümün bütün hedeflerini tamamladın: " + ch.title + ".", "olay", ["bolum"]);
        if (S.w.chapter === 3) hooks.story("0.9'un sonu", "Yeni padişahın oğlu olarak ilk günlerini geride bıraktın. Saray İstanbul'a taşınmaya hazırlanıyor.\n\nİstersen Kütahya'da yaşamaya devam edebilirsin: saat akmaya, sofra kurulmaya, Kırat seni beklemeye devam ediyor.\n\nYa da Bugün sekmesindeki 'Yıllar geçsin' kartından yılları geçirip tahta çıkabilirsin. Orada seni dünya haritası, ordular, donanmalar ve fetihler bekliyor.");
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
    hooks.story("İkinci bölüm: Sessiz saray", "Baban gece birkaç adamıyla saraydan ayrıldı. Annen konuşmuyor, muhafızlar susuyor.\n\nNereye gittiğini öğrenmek için sarayda dolaş: avludaki muhafızlar, ahırdaki seyis, selamlıktaki kâtip ya da annen bir şey biliyor olabilir. Ama kimse sana bedavaya bir şey söylemeyecek: güven kazan, iyilik yap ya da kesene el at.\n\nÜç ipucu topladığında odanda oturup hepsini birleştir.");
  }
  // Beşinci gün: haber resmen gelir (oyunun kurgusunda tarih sabitlenmiştir)
  if (S.w.chapter === 2 && dayIndex() >= 5 && !k.taht && S.p.state === "uyanik" && m >= 480 && m < 1200 && !R.scene) {
    k.taht = 1; k.taht_gun = dayIndex();
    S.w.chapter = 3;
    changeRel("anne", "guven", 3);
    journal("Annen seni dairesine çağırdı. Deden Sultan Süleyman, Zigetvar önlerinde vefat etmiş; ölümü ordu dönene kadar gizli tutulmuş. Baban İstanbul'a varmış ve tahta oturmuş. Artık padişahın oğlusun.", "dogrulanmis", ["taht"]);
    const ch3 = () => hooks.story("Üçüncü bölüm: Yeni padişahın oğlu",
      "Bir ağa seni annenin dairesine çağırıyor. Annen ayakta, gözleri kızarmış ama sesi sakin:\n\n\"Deden Sultan Süleyman, Zigetvar önlerinde vefat etti. Ölümü ordu dönene kadar gizli tutuldu. Baban o gece haberi aldı ve İstanbul'a gitti. Şimdi tahtta oturuyor.\"\n\nBir an susuyor, sonra ekliyor: \"Artık padişahın oğlusun. Her sözün, her adımın tartılacak.\"" +
      (k.tahmin_dogru ? "\n\nSonra sana dikkatle bakıyor: \"Sen bunu çoktan anlamıştın, değil mi? Yüzünden okudum. Kimseye söylemedin.\" Elini yanağına koyuyor. \"Aferin, oğlum. Sır tutan, devlet tutar.\"" : ""));
    if (k.tahmin_dogru) { changeRel("anne", "guven", 3); changeRel("anne", "saygi", 2); }
    const dark = { kicker: "Beşinci gün", title: "Sultan Süleyman Han vefat etti",
      lines: ["Kırk altı yıl hüküm süren Kanunî, Zigetvar önlerinde, kalenin düştüğü sabaha çıkamadı.",
        "Sadrazam Sokollu ölümü ordudan gizledi. Çadırda bir hekim, padişah sanki hastaymış gibi ilaç kaynattı.",
        "Baban Şehzade Selim gizli bir ulakla haberi aldı ve gece yarısı İstanbul'a at sürdü.",
        "Bir devrin sonu. Hanedanın yükü artık sizin omuzlarınızda; bir gün senin."],
      button: "Annenin dairesine koş" };
    if (hooks.dark) hooks.dark(dark, ch3); else ch3();
  }
});
