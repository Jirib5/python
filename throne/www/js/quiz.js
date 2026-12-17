// Kitap soruları: bitirdiğin kitabı hocana anlatırsın; iki soruyu da bilirsen kitabın rozetini kazanırsın.
// Doğru cevap her zaman dizide ilk sıradadır; ekranda karıştırılır.
import { _t } from "./i18n.js";
import { S, dayIndex, flag, setFlag, journal } from "./state.js";
import { changeRel, growTrait } from "./sim.js";
import { sceneExtras } from "./scenes.js";
import { modal } from "./ui.js";
import { earn } from "./shop.js";
import { allBooks, bookDone } from "./books.js";

const Q = (q, ...a) => ({ q, a });
export const QUIZ = {
  kabusname: [
    Q(_t("Keykâvus bu öğütleri kime yazmıştı?"), _t("Oğluna"), _t("Vezirine"), _t("Halifeye")),
    Q(_t("Aynı kişiye aynı hediyeyi üç gün dolmadan yeniden verirsen ne olur?"), _t("Yarısı kadar bile sevindirmez"), _t("İki kat sevindirir"), _t("Hiçbir şey değişmez")),
    Q(_t("Kâbusnâme'yi Türkçeye kim çevirdi?"), _t("Mercimek Ahmed"), _t("Âşıkpaşazâde"), _t("Ali Çelebi")),
  ],
  sehname: [
    Q(_t("Şehnâme'nin en büyük kahramanı kimdir?"), _t("Rüstem"), _t("Mecnûn"), _t("Hızır")),
    Q(_t("Taht gecesinde kılıçla karşılamak için ne kadar cesaret gerekir?"), _t("18"), _t("8"), _t("30")),
    Q(_t("Şehnâme hangi hükümdarları anlatır?"), _t("Eski İran şahlarını"), _t("Abbasi halifelerini"), _t("Bizans imparatorlarını")),
  ],
  gulistan: [
    Q(_t("Gülistan'ın yazarı Sâdî hangi şehirlidir?"), _t("Şirazlı"), _t("Bağdatlı"), _t("Konyalı")),
    Q(_t("Yorgunken okunan sayfa için kitap ne der?"), _t("Akılda kalmaz; önce dinlen"), _t("İki kat akılda kalır"), _t("Hiç fark etmez")),
    Q(_t("Bilgili bir adama bahşiş uzatırsan ne olabilir?"), _t("Gücenir"), _t("İki katını ister"), _t("Seni hocana şikâyet eder")),
  ],
  siyer: [
    Q(_t("Siyer-i Nebî kimin hayatını anlatır?"), _t("Peygamberin"), _t("Osman Gazi'nin"), _t("Rüstem'in")),
    Q(_t("Zekânı en hızlı büyüten iş hangisidir?"), _t("Her sabah ders almak"), _t("Bahçede oturmak"), _t("At yarışı")),
    Q(_t("Aynı kitap aynı gün kaç kez okunabilir?"), _t("Bir kez"), _t("İki kez"), _t("İstediğin kadar")),
  ],
  tarih: [
    Q(_t("Âşıkpaşazâde tarihi hangi hanedanı anlatır?"), _t("Osmanoğullarını"), _t("Selçukluları"), _t("Timurluları")),
    Q(_t("Gurbette ölen kaçak şehzade kimdir?"), _t("Cem Sultan"), _t("Şehzade Mustafa"), _t("Şehzade Korkud")),
    Q(_t("Padişahın ölümünü kim saklar?"), _t("Vezir"), _t("Kadı"), _t("Aşçıbaşı")),
  ],
  siyasetname: [
    Q(_t("Siyasetnâme'yi kim yazdı?"), _t("Nizâmülmülk"), _t("İbn Haldûn"), _t("Kınalızâde")),
    Q(_t("Nizâmülmülk'e göre devlet neyle yönetilmez?"), _t("Casussuz"), _t("Hazinesiz bir gün bile"), _t("Şairsiz")),
    Q(_t("Divanı kazanmak için kimin gönlünü kazanmalısın?"), _t("Sokollu'nun"), _t("Aşçıbaşının"), _t("Bostancının")),
  ],
  kitap_fuzuli: [
    Q(_t("Fuzûlî hangi şehirde yaşadı?"), _t("Bağdat"), _t("Bursa"), _t("Edirne")),
    Q(_t("Kırdığın birinin gönlünü en iyi ne alır?"), _t("Söz"), _t("Akçe"), _t("Susmak")),
  ],
  kitap_bahriye: [
    Q(_t("Kitâb-ı Bahriye'nin yazarı kimdir?"), _t("Pîrî Reis"), _t("Barbaros Hayreddin"), _t("Seydi Ali Reis")),
    Q(_t("Ölü taklidi yapıp kaçmak için ne kadar sabır gerekir?"), _t("14"), _t("4"), _t("24")),
    Q(_t("Kitap hangi denizin limanlarını ve adalarını anlatır?"), _t("Akdeniz'in"), _t("Hazar'ın"), _t("Hint Okyanusu'nun")),
  ],
  kitap_ahlak: [
    Q(_t("Ahlâk-ı Alâî'nin yazarı kimdir?"), _t("Kınalızâde Ali Efendi"), _t("Nizâmülmülk"), _t("Keykâvus")),
    Q(_t("Kınalızâde'ye göre mülkün temeli nedir?"), _t("Adalet"), _t("Hazine"), _t("Ordu")),
    Q(_t("\"Adil şehzade\" diye anılmak için arzuhal meclisinde kaç adil hüküm vermelisin?"), _t("4"), _t("1"), _t("10")),
  ],
  kitap_humayun: [
    Q(_t("Hümâyûnnâme hangi kitabın Türkçesidir?"), _t("Kelile ve Dimne"), _t("Gülistan"), _t("Şehnâme")),
    Q(_t("Saraydaki her haberi ilk kim duyar?"), _t("Mutfaktaki aşçılar"), _t("Kütüphaneci"), _t("Seyisler")),
    Q(_t("Sokollu'yu ikna etmeyi denemek için en az ne kadar ikna gerekir?"), _t("15"), _t("5"), _t("25")),
  ],
  kitap_mesnevi: [
    Q(_t("Mesnevî hangi hikâyeyle başlar?"), _t("Ney'in hikâyesi"), _t("Leylâ ile Mecnûn"), _t("Rüstem ile Sührab")),
    Q(_t("Yorgunluğu ne alır?"), _t("Hamam ve bahçede oturmak"), _t("Gece yarısı okumak"), _t("Kılıç talimi")),
  ],
  kitap_leyla: [
    Q(_t("Leylâ vü Mecnûn'u kim yazdı?"), _t("Fuzûlî"), _t("Sâdî"), _t("Mevlânâ")),
    Q(_t("Sevdiğin birini kırdıysan en kısa yol nedir?"), _t("Sevdiği bir hediye"), _t("Onu görmezden gelmek"), _t("Babana şikâyet etmek")),
  ],
  kitap_mukaddime: [
    Q(_t("İbn Haldûn'un devleti kuran bağ için kullandığı söz nedir?"), _t("Asabiyet"), _t("Hilafet"), _t("Tımar")),
    Q(_t("İbn Haldûn'a göre devletler neye benzer?"), _t("İnsana: doğar, büyür, yaşlanır"), _t("Dağa: hiç değişmez"), _t("Nehre: hep aynı yöne akar")),
  ],
  kitap_kanunname: [
    Q(_t("Bu kanunnameyi hangi padişah koydu?"), _t("Fatih Sultan Mehmed"), _t("Yavuz Sultan Selim"), _t("Orhan Gazi")),
    Q(_t("Kanunu kim yorumlar?"), _t("Ulema"), _t("Yeniçeri ağası"), _t("Kapı kethüdası")),
  ],
  kitap_okculuk: [
    Q(_t("Yayı gerince ne yapmalısın?"), _t("Nefesini tutmalısın"), _t("Gözünü kapamalısın"), _t("Hızlıca bırakmalısın")),
    Q(_t("Rüzgârın etkisini ne azaltır?"), _t("İyi oklar"), _t("Ağır kaftan"), _t("Yüksek ses")),
    Q(_t("Okçulukta hangisi daha iyidir?"), _t("Her gün biraz atmak"), _t("Ayda bir çok atmak"), _t("Hiç atmadan okumak")),
  ],
};

// On kitabın rozetini toplayan şehzadeye hoca icazet yazar: "Âlim" unvanı (profilde görünür)
export const ALIM_NEED = 10;
const rozet = () => S.w.rozet || (S.w.rozet = {});
export const hasBadge = id => !!rozet()[id];
export const badgeCount = () => Object.keys(rozet()).filter(k => rozet()[k]).length;
const pending = () => allBooks().filter(b => QUIZ[b.id] && bookDone(b.id) && !hasBadge(b.id));
const shuffle = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

// Hoca ders odasında ya da kütüphanedeyken
sceneExtras.push((sc, place, here) => {
  const ok = (place === "ders" && here("hoca", "ders")) || (place === "kutuphane" && here("hoca", "kutuphane"));
  if (!ok) return null;
  const list = pending();
  if (!list.length) return null;
  const today = flag("hoca_sinav");
  return { text: _t("Bitirdiğin kitabı hocana anlat (15 dk)"), fn: () => pickBook(sc, list), main: !today, disabled: today,
    reason: today ? _t("Hocan bugün seni dinledi. Yarın başka bir kitabı sorar.") : list.length + _t(" kitabın rozeti bekliyor.") + (S.w.alim ? "" : _t(" Âlim unvanına: ") + badgeCount() + "/" + ALIM_NEED + _t(" rozet.")) };
});

function pickBook(sc, list) {
  if (list.length === 1) return ask(sc, list[0]);
  modal(_t("Hangi kitabı anlatacaksın?"), _t("Hoca Sinan Efendi iki soru sorar. İkisini de bilirsen o kitabın rozetini kazanırsın."),
    [...list.map(b => ({ text: b.name, fn: () => ask(sc, b) })), { text: _t("Vazgeç"), small: true }]);
}

function ask(sc, b) {
  setFlag("hoca_sinav");
  const qs = shuffle(QUIZ[b.id]).slice(0, 2);
  let right = 0, i = 0;
  const next = () => {
    if (i >= qs.length) return finish(sc, b, right, qs.length);
    const q = qs[i], opts = shuffle(q.a.map((t, k) => ({ t, ok: k === 0 })));
    modal(b.name + " · " + (i + 1) + "/" + qs.length, _t("Hoca Sinan Efendi kitabı kapatıp soruyor:\n\n\"") + q.q + "\"",
      opts.map(o => ({ text: o.t, fn: () => { if (o.ok) right++; i++; next(); } })));
  };
  next();
}

async function finish(sc, b, right, n) {
  const full = right === n;
  const r = await sc.run({ title: _t("Hocana kitabı anlatıyorsun"), minutes: 15, kind: "zihinsel", mental: 3, physical: 0, traits: { zeka: full ? .5 : .2, sabir: .1 } });
  let t;
  if (full) {
    rozet()[b.id] = dayIndex() + 1;
    changeRel("hoca", "sevgi", 1); changeRel("hoca", "guven", .5);
    for (const k in (b.traits || {})) growTrait(k, b.traits[k] * .25);
    earn(15, _t("Hocanın ödülü:"));
    journal(b.name + _t(" rozetini kazandın."), "olay", ["kitap"]);
    t = _t("Hoca Sinan Efendi gülümsüyor: \"Okumuşsun, anlamışsın da. Okuyup anlamayan, kitap taşıyan merkebe benzer.\"\n\n✦ ") + b.name + _t(" rozeti senin. Kitaplıkta adının yanında bir kurdele duruyor.");
    if (!S.w.alim && badgeCount() >= ALIM_NEED) {
      S.w.alim = dayIndex() + 1;
      growTrait("zeka", 1); growTrait("siyasi", .5); changeRel("hoca", "saygi", 4); changeRel("hoca", "sevgi", 2);
      journal(_t("Hoca Sinan Efendi sana icazet yazdı. Artık sarayda sana \"Âlim şehzade\" diyorlar."), "olay", ["kitap", "unvan"]);
      t += _t("\n\nHoca bir süre susuyor. Sonra rahlesinin çekmecesinden bir kâğıt çıkarıp kamışını mürekkebe batırıyor. Yavaş yavaş, tezhipli bir başlıkla bir icazetname yazıyor: okuduğun kitapların adları, sorduğu sorular, en altta kendi mührü.\n\n\"Kahire'de hocam bana bunu yazdığında yirmi beş yaşındaydım,\" diyor. \"Sen daha çok gençsin. Bundan sonra sana şehzadem değil, âlim şehzadem diyeceğim.\"\n\n✦ Unvan: Âlim");
    }
  } else if (right) {
    t = _t("Hoca başını sallıyor: \"Yarısını biliyorsun. Yarım bilgi tehlikelidir, şehzadem. Bir kez daha göz at, yarın yine sorarım.\"");
  } else {
    t = _t("Hoca kaşlarını çatıyor: \"Bu kitabı okudun mu, yoksa sayfalarını mı çevirdin?\" Yarın yeniden sorar.");
  }
  sc.after(t, r);
}
