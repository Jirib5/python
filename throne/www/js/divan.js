// Sancak divanı: her Pazartesi ve Perşembe sabahı (08:00–10:00) selamlıkta toplanır.
// Gündemde bir mesele olur; divan üyelerinden üçü birer görüş söyler, sen birini desteklersin ya da susarsın.
// Baban saraydaysa son sözü o söyler; yoksa divana kethüda Bayram Ağa başkanlık eder ve şehzadenin sözü karar olur.
// Gözlemin 15 ise divandan önce perde arkasından dinleyip kimin gizli bir çıkarı olduğunu öğrenebilirsin.
// Kararın sonucu iki gün sonra haber olarak gelir (yeşil: iyi, kırmızı: kötü, mavi: karışık).
import { _t } from "./i18n.js";
import { C, TRAITS } from "./config.js";
import { S, R, hooks, mod, dayIndex, isBetween, journal, flag, setFlag, counter, addCounter } from "./state.js";
import { changeRel, growTrait, minuteListeners, fatherAway, placeNow, availableNow } from "./sim.js";
import { sceneExtras, withGains, drawArt } from "./scenes.js";
import { modal } from "./ui.js";
import { addItibar, itibar } from "./horse.js";
import { dateFor, fmtTime, esc } from "./util.js";
import { drawTalker } from "./talker.js";

export const DIVAN_FROM = 480, DIVAN_TO = 600, KULAK_FROM = 450;
const posmod = (a, b) => ((a % b) + b) % b;
export const divanDay = (d = dayIndex()) => d >= 3 && [0, 3].includes(posmod(C.START_WEEKDAY + d, 7));
export const divanState = () => S.w.divan || (S.w.divan = { g: {}, pend: [], seen: {}, cur: null, n: 0, wise: 0, heard: -1, went: -1, log: [], ms: {} });
const D = divanState;
const T = id => S.p.traits[id] || 0;

// ---------- divan üyeleri
export const MEMBERS = {
  bayram: { name: _t("Kethüda Bayram Ağa"), gen: _t("Bayram Ağa'nın"), role: _t("sancağın kethüdası; hazineyi ve işleri çevirir") },
  kadi: { name: _t("Kadı Abdülkerim Efendi"), gen: _t("Kadı Efendi'nin"), role: _t("Kütahya kadısı; şeriat ve kanun onun ağzından çıkar") },
  alaybey: { name: _t("Alaybeyi Turgut Bey"), gen: _t("Turgut Bey'in"), role: _t("tımarlı sipahilerin komutanı") },
  subasi: { name: _t("Subaşı Mahmud Ağa"), gen: _t("Mahmud Ağa'nın"), role: _t("şehrin asayişinden sorumlu") },
  katip: { name: _t("Kâtip Mehmed Efendi"), gen: _t("Mehmed Efendi'nin"), role: _t("divan kâtibi; defterleri tutar") },
};
const nm = id => MEMBERS[id].name, gen = id => MEMBERS[id].gen;
// Gönül: −10..10; belli bir eşiği geçince bir kez ödül verir
const gon = id => D().g[id] || 0;
const addGon = (id, n) => { D().g[id] = Math.max(-10, Math.min(10, gon(id) + n)); milestone(id); };
const MILESTONE = {
  kadi: { t: _t("Kadı Abdülkerim Efendi sana güveniyor. Arzuhal meclisinde verdiğin bir adil hüküm fazladan sayıldı."), fx: () => addCounter("adalet") },
  alaybey: { t: _t("Alaybeyi Turgut Bey sipahilerin arasında senden övgüyle söz ediyor."), fx: () => addItibar(2) },
  subasi: { t: _t("Subaşı Mahmud Ağa artık şehirde duyduklarını sana da anlatıyor."), fx: () => growTrait("gozlem", .6) },
  katip: { t: _t("Kâtip Mehmed Efendi divan defterlerini sana açtı; okudukça siyaseti daha iyi kavrıyorsun."), fx: () => growTrait("siyasi", .6) },
  bayram: { t: _t("Kethüda Bayram Ağa seni divanda yanına oturtuyor; sözün daha çok dinleniyor."), fx: () => addItibar(1) },
};
function milestone(id) {
  const m = D().ms; if (m[id] || gon(id) < 5) return;
  m[id] = true; MILESTONE[id].fx();
  journal(MILESTONE[id].t, "olay", ["siyaset"]);
  note(_t("Divanda bir dost"), MILESTONE[id].t, "good");
}
export const gonWord = v => v >= 5 ? _t("dostun") : v >= 2 ? _t("seni tutuyor") : v <= -5 ? _t("sana kin besliyor") : v <= -2 ? _t("sana soğuk") : _t("tarafsız");

// ---------- gündem: q = görüşün isabeti (2 iyi, 1 idare eder, 0 kötü); out = iki gün sonra gelen haber
const A = (who, say, q, out) => ({ who, say, q, out });
export const ISSUES = [
  { id: "kopru", t: _t("Porsuk köprüsü yıkıldı"),
    x: _t("Sonbahar selleri Porsuk çayının üstündeki taş köprünün iki gözünü yıktı. Kervanlar çayı sığ yerden geçmeye çalışıyor; dün bir deve suya kapıldı. Köprüyü kim onaracak?"),
    adv: [A("bayram", _t("Sancak hazinesinden hemen onaralım. Yol kesik kalırsa çarşı ölür."), 1, _t("Köprü hazineden onarıldı. Yol açıldı ama hazine sıkıştı; kış ulufeleri gecikecek.")),
      A("kadi", _t("Bu köprünün vakfı var. Vakfiye onarımı şart koşar; mütevelliye vakıf gelirinden onarttıralım."), 2, _t("Mütevelli vakıf gelirinden köprüyü onarttı. Hazineden tek akçe çıkmadı; kervanlar yeniden geçiyor.")),
      A("alaybey", _t("Köylülere angarya yaptıralım. Kışın zaten boşlar."), 0, _t("Angaryaya çağrılan köylüler söylene söylene taş taşıdı. İki aile göçüp gitti; köprü yarım kaldı."))],
    bias: { who: "bayram", t: _t("Bayram Ağa'nın kayınbiraderi taşçıbaşı. Köprü hazineden yapılırsa iş ona gidecek.") },
    hid: { need: ["zeka", 14], say: _t("Köprü başına küçük bir geçiş akçesi koyalım; onarımı kervanlar ödesin, sonra kaldırılsın."), out: _t("Köprü başındaki küçük geçiş akçesi bir ayda onarımı ödedi. Tüccarlar bile 'akıllıca' diyor.") } },
  { id: "eskiya", t: _t("Uşak yolunda eşkıya"),
    x: _t("Uşak yolunda bir çete iki kervanı soydu. Tüccarlar selamlığın kapısında bekliyor: \"Yol güvenli değilse Kütahya'ya mal getirmeyiz!\""),
    adv: [A("subasi", _t("Yirmi atlıyla peşlerine düşerim, üç günde başlarını getiririm."), 1, _t("Subaşı'nın atlıları iki eşkıyayı yakaladı; gerisi dağa kaçtı. Yol biraz rahatladı.")),
      A("alaybey", _t("Tımarlı sipahileri toplayıp dağı dört yandan saralım."), 2, _t("Sipahiler dağı sardı; çete dağıldı, elebaşı yakalandı. Uşak yolu yeniden açık.")),
      A("bayram", _t("Kervanlar kendi bekçisini tutsun. Sancağın askeri tüccara bekçilik etmez."), 0, _t("İki kervan daha soyuldu. Tüccarlar Kütahya'yı bırakıp Afyon yolundan dolaşıyor; çarşının gümrüğü düştü."))],
    bias: { who: "subasi", t: _t("Subaşı'nın adamlarından biri çeteden haraç alıyormuş. Peşlerine Subaşı düşerse elebaşı 'kaçar'.") },
    hid: { need: ["gozlem", 14], say: _t("Önce köylerden çeteye ekmek götüreni izletelim; inlerini bulunca sipahiler sarsın."), out: _t("Ekmek taşıyan çobanı izleyen adamlar çetenin mağarasını buldu. Sipahiler gece sardı; tek kayıp vermeden hepsi yakalandı.") } },
  { id: "narh", t: _t("Etin narhı"),
    x: _t("Kasaplar et narhının düşük olduğunu, koyunun pahalandığını söylüyor. Bir kısmı kepenk indirmiş; çarşıda et bulunmuyor."),
    adv: [A("kadi", _t("Esnaf ve bilirkişiyle oturup narhı yeniden tespit edelim; koyun gerçekten pahalandıysa narh da artar."), 2, _t("Kadı narhı yeniden tespit etti: biraz arttı. Kasaplar kepenkleri açtı, halk da razı.")),
      A("subasi", _t("Kepenk indireni falakaya yatırırım; yarın hepsi açar."), 0, _t("Falakaya yatırılan kasapbaşı ertesi gün dükkânı oğluna devredip köyüne gitti. Et yine yok; çarşıda öfke var.")),
      A("katip", _t("Narhı olduğu gibi bırakalım; kasaplar zamanla açar."), 1, _t("Narh yerinde kaldı. Et azaldı, çarşıda homurtu var ama kimse aç kalmadı."))],
    bias: { who: "subasi", t: _t("Subaşı kasapbaşıyla kanlı bıçaklı; eski bir alacak meselesi yüzünden ona hınç besliyor.") } },
  { id: "vakif", t: _t("Medrese vakfının açığı"),
    x: _t("Kütahya medresesinin hocaları üç aydır maaş alamamış. Vakfın köylerinden gelen gelir bir yerde kayboluyor; mütevelli \"kıtlık oldu\" diyor."),
    adv: [A("kadi", _t("Mütevelliyi azledip hesabını sorayım."), 2, _t("Kadı mütevelliyi azletti; hesap çıkınca açık bulundu, geri ödettirildi. Hocalar maaşını aldı.")),
      A("bayram", _t("Mütevelli eski dostumuzdur; bir uyarmak yeter."), 0, _t("Mütevelli uyarıldı ve sustu. Hocalar maaşını yine alamadı; ikisi İstanbul'a gitti.")),
      A("katip", _t("Defterleri bana verin, önce hesabı çıkarayım."), 1, _t("Kâtip hesabı çıkardı: açık var. Ama iş uzadı; mütevelli parayı çoktan saklamıştı. Yarısı geri alınabildi."))],
    bias: { who: "bayram", t: _t("Mütevelli her bayram Bayram Ağa'ya bir at hediye ediyormuş.") },
    hid: { need: ["siyasi", 16], say: _t("Hesabı kâtip sessizce çıkarsın, kadı hükmetsin; mütevelliye önceden haber sızmasın."), out: _t("Mütevelli ne olduğunu anlamadan hesap çıktı ve kadı hükmetti. Açığın tamamı geri alındı; hocalar maaşlarını aldı.") } },
  { id: "olet", t: _t("Bir köyde ölet söylentisi"),
    x: _t("Gediz yolundaki bir köyde üç kişinin ateşten öldüğü haberi geldi. Çarşıda \"veba!\" diye fısıldaşıyorlar; bazı tüccarlar şimdiden şehirden çıkmak istiyor."),
    adv: [A("alaybey", _t("Köyü sipahilerle kuşatalım; kimse girip çıkmasın."), 1, _t("Köy kırk gün kuşatıldı. Hastalık yayılmadı ama köylüler aç kaldı; yaşlılardan biri açlıktan öldü.")),
      A("bayram", _t("Söylentidir; çarşıyı korkutmayalım, susalım."), 0, _t("Söylenti büyüdü. Tüccarların yarısı şehri terk etti; haftalık pazar kurulamadı.")),
      A("kadi", _t("Şifahanenin hekimini gönderelim; görsün, ona göre karar verelim."), 2, _t("Hekim köyü gördü: veba değil, kötü sudan gelen ateş. Kuyu kapatıldı; söylenti de, hastalık da sustu."))] },
  { id: "timar", t: _t("Şehidin tımarı"),
    x: _t("Zigetvar'da şehit düşen bir sipahinin tımarı boş kaldı. Geride on altı yaşında bir oğlu var. Tımar kime verilsin?"),
    adv: [A("alaybey", _t("Oğluna verelim; babası şehit düştü, ocağı sönmesin."), 2, _t("Şehidin oğlu babasının kılıcını kuşandı. Sipahiler \"sancakbeyi şehidin hakkını gözetti\" diyor.")),
      A("katip", _t("Kanun gereği İstanbul'a arz edelim; berat oradan gelsin."), 1, _t("Arz İstanbul'a gitti. Cevap gelene kadar tımar boş kaldı, öşür toplanmadı.")),
      A("subasi", _t("Tımarı benim adamlarımdan birine verin; şehri ben koruyorum."), 0, _t("Tımar subaşının adamına verildi. Sipahiler küs; alaybeyi divana iki hafta gelmedi."))],
    bias: { who: "subasi", t: _t("Subaşı tımarı kendi yeğenine istiyor; \"adamım\" dediği yeğeni.") } },
  { id: "yoruk", t: _t("Ekinlere giren sürüler"),
    x: _t("Kışlağa inen Yörük sürüleri bir köyün ekinlerini çiğnemiş. Köylüler sopalarla Yörüklere saldırmış; iki kişi yaralı."),
    adv: [A("kadi", _t("Zararı ehl-i vukuf biçsin, Yörükler ödesin; saldıranlar da cezasını çeksin."), 2, _t("Zarar biçildi, Yörükler ödedi; köylülerden saldıranlar da cezasını çekti. İki taraf da kanuna razı.")),
      A("alaybey", _t("Yörükleri sancaktan sürelim; her yıl aynı dert."), 0, _t("Yörükler sürüldü. Bahar gelince şehre et ve yün gelmedi; fiyatlar ikiye katlandı.")),
      A("bayram", _t("Yörük beyiyle konuşalım; sürüler yolu değiştirsin, mesele büyümesin."), 1, _t("Yörük beyi sürülerin yolunu değiştirdi. Köylünün zararı ödenmedi ama kavga sustu."))],
    bias: { who: "alaybey", t: _t("Zarar gören köy Alaybeyi Turgut Bey'in kendi tımarı.") } },
  { id: "avariz", t: _t("Donanma için avarız"),
    x: _t("İstanbul'dan ferman geldi: donanma için sancaktan olağanüstü bir avarız vergisi toplanacak. Nasıl paylaştırılsın?"),
    adv: [A("bayram", _t("Avarızı köylere eşit dağıtalım; hesabı kolay."), 1, _t("Avarız eşit toplandı. Zengin köyler rahat ödedi; fakir köylerden üç aile borca girdi.")),
      A("katip", _t("Tahrir defterine göre hane sayısına bölelim: büyük köy çok, küçük köy az versin."), 2, _t("Avarız hane sayısına göre toplandı. Ferman zamanında yerine geldi; şikâyet eden olmadı.")),
      A("alaybey", _t("Yörüklerden fazla alalım; sürüleri çok, kimse acımaz."), 0, _t("Yörüklere fazla avarız yazıldı. Obalar yaylaya erken kaçtı; verginin yarısı toplanamadı."))] },
  { id: "acem", t: _t("Acem tüccarları"),
    x: _t("Tebriz'den gelen bir kervan şehre girmek istiyor. Subaşı, Acem tüccarlarının casus olabileceğini söylüyor; çarşı esnafı ise ipek bekliyor."),
    adv: [A("subasi", _t("Acem tüccarı casustur; şehre sokmayalım."), 0, _t("Kervan geri çevrildi. İpek Kütahya'ya uğramadan Bursa'ya gitti; esnaf zarar etti.")),
      A("kadi", _t("Amasya antlaşması var; barış zamanında tüccar emandadır."), 2, _t("Kervan girdi, ipek satıldı, gümrük alındı. Tüccarlar ertesi ay yine gelmeye söz verdi.")),
      A("katip", _t("Girsinler ama hanlarda adları deftere yazılsın."), 1, _t("Tüccarlar deftere yazılıp girdi. Biraz gücendiler; ama alışveriş oldu."))],
    hid: { need: ["gozlem", 16], say: _t("Girsinler; ama hanlarda Subaşı'nın bir adamı kulak versin."), out: _t("Kervan girdi; hanlarda dinleyen adam yalnız ipek pazarlığı duydu. Ama Tebriz'deki saray kavgası hakkında değerli bir haber de geldi.") } },
  { id: "cini", t: _t("Çinicilerin odunu"),
    x: _t("Kütahya çinicileri fırınları için odun bulamıyor. Sancağın ormanından kesmek için izin istiyorlar; İstanbul'dan çini siparişi gelmiş."),
    adv: [A("bayram", _t("Orman sancağındır; odun bedelle verilsin."), 1, _t("Çiniciler odunu bedelle aldı. Fırınlar yandı ama çini pahalandı; İstanbul siparişin yarısını İznik'e verdi.")),
      A("katip", _t("Ormanın bir köşesini çinicilere ayıralım; sırayla kessinler, yerine fidan diksinler."), 2, _t("Çiniciler kendi korularından sırayla kesiyor, fidan dikiyor. İstanbul siparişi zamanında gitti; çarşı şenlendi.")),
      A("alaybey", _t("O orman sipahilerin avlağıdır; vermeyelim."), 0, _t("Orman verilmedi. İki çinici fırınını söndürüp İznik'e taşındı."))],
    bias: { who: "alaybey", t: _t("Turgut Bey o ormanda her hafta ava çıkıyor; avlağını kimseyle paylaşmak istemiyor.") } },
  { id: "derbent", t: _t("Karlı derbentler"), when: () => [12, 1, 2, 3].includes(dateFor(dayIndex()).mo),
    x: _t("Kar dağ yollarını kapattı. Derbent köylerinin halkı, geçitleri açık tutmak için verdikleri emeğe karşılık bu yıl avarızdan muaf tutulmak istiyor."),
    adv: [A("kadi", _t("Derbentçi köyler kanunca avarızdan muaftır; hakları verilsin."), 2, _t("Derbentçiler muafiyetini aldı ve geçitleri bütün kış açık tuttu. Ulaklar yolda kalmadı.")),
      A("bayram", _t("Bu yıl hazine dar; muafiyeti kaldıralım."), 0, _t("Derbentçiler küstü; geçitlerden biri bir hafta kapalı kaldı. Bir ulak donarak öldü.")),
      A("subasi", _t("Derbentleri benim adamlarım tutsun; köylüye gerek yok."), 1, _t("Subaşı'nın adamları geçitleri tuttu ama dağı bilmiyorlardı; iki kez yolu kaybettiler."))],
    bias: { who: "subasi", t: _t("Subaşı, derbent bekçilerinin ücretini kendi adamlarına almak istiyor.") } },
  { id: "bedesten", t: _t("Bedestende hırsızlık"),
    x: _t("Bir haftadır geceleri bedestenden mal çalınıyor. Esnaf korkuyor; kimi dükkânında yatmaya başlamış."),
    adv: [A("subasi", _t("Yatsıdan sonra sokağa çıkanı yakalayalım."), 1, _t("Yasak konuldu; hırsızlık azaldı. Ama yatsıdan sonra camiden dönen iki ihtiyar da bir gece hapiste kaldı.")),
      A("kadi", _t("Bedestene gece bekçisi koyalım; ücretini esnaf ortaklaşa versin."), 2, _t("Bekçiler ikinci gece hırsızı suçüstü yakaladı. Esnaf bekçilere seve seve ödüyor.")),
      A("bayram", _t("Yakalanınca elini keselim; ibret olsun."), 0, _t("Yakalanan genç hırsıza ağır ceza istendi; kadı kanuna aykırı bulup bozdu. Divanın sözü yere düştü."))],
    hid: { need: ["zeka", 15], say: _t("Bit pazarındaki eskicilere haber salalım: çalınan malları satmaya gelen olursa yakalasınlar."), out: _t("Eskicilerden biri çalıntı bir kumaşı tanıdı. Hırsız ertesi gün satarken yakalandı; malların çoğu sahiplerine döndü.") } },
];
const issue = id => ISSUES.find(i => i.id === id);
// Bugünkü gündem: gün başında bir kez seçilir, kulak misafiri de divan da aynı meseleyi görür
export function todayIssue() {
  const d = D(), di = dayIndex();
  if (d.cur && d.cur.day === di) return issue(d.cur.id);
  const pool = ISSUES.filter(i => !d.seen[i.id] && (!i.when || i.when()));
  const list = pool.length ? pool : ISSUES.filter(i => !i.when || i.when());
  if (!pool.length) d.seen = {};
  const it = list[posmod(d.n * 7 + di, list.length)];
  d.cur = { day: di, id: it.id };
  return it;
}

// ---------- haberler: renkli bildirim
function note(title, text, kind) { if (hooks.notice) hooks.notice(title, text, kind); else hooks.toast(title + ": " + text); }
const KIND = q => q >= 2 ? "good" : q === 1 ? "news" : "bad";
function schedule(it, opt, how) {
  D().pend.push({ at: dayIndex() + 2, title: _t("Divan kararının sonucu: ") + it.t, t: opt.out, k: KIND(opt.q), how });
}
minuteListeners.push(() => {
  if (!S || !S.w.divan || R.hold || R.spend || R.travelling || S.p.state !== "uyanik") return;
  if (R.scene && R.scene.busy) return;
  const md = document.getElementById("modal"); if (md && !md.hidden) return;
  const d = D(), di = dayIndex(), m = mod();
  // divana gitmediysen divan yine toplanır; karar kethüdanın (ya da babanın) olur
  if (divanDay(di) && m >= DIVAN_TO && d.went !== di && !(d.cur && d.cur.day === di && d.cur.closed)) {
    const it = todayIssue(); d.cur.closed = true;
    {
      d.seen[it.id] = true; d.n++;
      const best = [...it.adv].sort((a, b) => b.q - a.q)[0], bay = it.adv.find(a => a.who === "bayram");
      const opt = fatherAwayOn() ? (bay || best) : best;
      d.pend.push({ at: di + 1, title: _t("Kaçırdığın divan: ") + it.t, t: (fatherAwayOn() ? _t("Sen yoktun; Bayram Ağa kendi bildiğini yaptı. ") : _t("Sen yoktun; baban kararını verdi. ")) + opt.out, k: KIND(opt.q) });
    }
  }
  if (m < 420 || S.t - (S.w.missT ?? -1e9) < 40) return;
  const due = d.pend.find(p => p.at <= di);
  if (!due) return;
  d.pend = d.pend.filter(p => p !== due);
  hooks.sound && hooks.sound(due.k === "bad" ? "hit" : "chime");
  note(due.title, due.t, due.k);
  S.w.missT = S.t;
  journal(due.title + ": " + due.t, "duyulan", ["siyaset"]);
});
const fatherAwayOn = () => fatherAway();
const presider = () => !fatherAway() && placeNow("baba") === "baba" && availableNow("baba") ? "baba" : "bayram";

// ---------- selamlıkta seçenekler
sceneExtras.push((sc, place) => {
  if (place !== "baba" || !divanDay()) return null;
  const d = D(), di = dayIndex(), out = [];
  if (isBetween(KULAK_FROM, DIVAN_TO) && d.heard !== di && d.went !== di) {
    const ok = T("gozlem") >= 15;
    out.push({ text: _t("Perde arkasından divanı dinle (15 dk)"), fn: () => eavesdrop(sc), small: true, disabled: !ok,
      reason: ok ? _t("Divandan önce kimin ne düşündüğünü öğrenirsin. Yakalanırsan ayıp olur.") : _t("Gözlem en az 15 olmalı (şimdi ") + Math.floor(T("gozlem")) + ")." });
  }
  // divandan önce: toplanmayı bekle (kulak misafirliği 07:50'de biter, divan 08:00'de başlar)
  if (mod() >= KULAK_FROM - 60 && mod() < DIVAN_FROM && d.went !== di) {
    const left = DIVAN_FROM - mod();
    out.push({ text: "★ " + _t("Divanın toplanmasını bekle (") + left + _t(" dk)"), main: true, fn: async () => { const r = await sc.run({ title: _t("Divanın toplanmasını bekliyorsun"), minutes: Math.max(1, DIVAN_FROM - mod()), kind: "zihinsel", mental: 0, physical: 0, traits: { sabir: .05 } }); sc.after(_t("Ağalar birer birer selamlığa giriyor; kâtipler defterlerini açtı. Divan toplanıyor."), r); },
      reason: _t("Divan ") + fmtTime(DIVAN_FROM) + _t("'de toplanır. Gündem: ") + todayIssue().t });
  }
  if (isBetween(DIVAN_FROM, DIVAN_TO)) {
    out.push(d.went === di ? { text: _t("Sancak divanı"), disabled: true, reason: _t("Bugünkü divan dağıldı. Pazartesi ya da Perşembe yine toplanır.") }
      : { text: "★ " + _t("Sancak divanına katıl (60 dk)"), fn: () => divan(sc), main: true, reason: _t("Gündem: ") + todayIssue().t });
  }
  if (isBetween(DIVAN_FROM, DIVAN_TO - 30) && d.went !== di)
    out.push({ text: _t("Kafesli pencereden seyret (60 dk)"), fn: () => kafes(sc), small: true,
      reason: _t("Divana girmeden, üst kattaki kafesin ardından izlersin. Söz söyleyemezsin; ama kimse yüzünü görmezken herkesin yüzünü görürsün.") });
  if (d.n > 0 || d.went >= 0) out.push({ text: _t("Divan üyelerini düşün"), fn: members, small: true });
  return out;
});
(hooks.dailyMore = hooks.dailyMore || []).push(() => divanDay() && D().went !== dayIndex() && mod() < DIVAN_TO
  ? { id: "sdivan", title: _t("Sancak divanı"), place: "baba", from: DIVAN_FROM, to: DIVAN_TO, star: true } : null);

// Her üyenin neye değer verdiği: oyuncu kimin görüşünü destekleyeceğini buradan seçer
const LIKES = {
  bayram: () => _t("Hazineyi korumayı, işlerin aksamamasını sever."),
  kadi: () => _t("Kanuna ve adalete uyan görüşü destekle."),
  alaybey: () => _t("Sipahinin ve tımarın yanında dur."),
  subasi: () => _t("Şehrin düzeni ve güvenliği onun derdi."),
  katip: () => _t("Deftere, hesaba ve usule dayanan görüşleri sever."),
};
const TK_ID = { bayram: "bayram", kadi: "kadi", alaybey: "alaybey", subasi: "subasi", katip: "katip" };
export function members() {
  const d = D();
  const card = id => {
    const v = gon(id), pct = Math.round((v + 10) * 5), col = v >= 2 ? "#6aa86a" : v <= -2 ? "#c0503a" : "#c9a24a";
    const fill = v >= 0 ? `left:50%;width:${pct - 50}%` : `left:${pct}%;width:${50 - pct}%`;
    return `<div class="dvm-c"><canvas class="dvm-pt" data-tk="${TK_ID[id]}"></canvas><div class="dvm-i">`
      + `<b>${esc(nm(id))}${d.ms[id] ? ' <span class="dvm-star" title="' + esc(_t("Bir kez yardım etti")) + '">✦</span>' : ""}</b>`
      + `<small>${esc(MEMBERS[id].role)}</small>`
      + `<div class="dvm-bar" aria-label="${esc(gonWord(v))}"><i style="${fill};background:${col}"></i><u></u></div>`
      + `<span class="dvm-w" style="color:${col}">${esc(gonWord(v))}</span><em>${esc(LIKES[id]())}</em></div></div>`;
  };
  const html = `<div class="dvm">${Object.keys(MEMBERS).map(card).join("")}</div>`
    + `<p class="dvm-s">${esc(_t("Katıldığın divan: "))}<b>${d.log.length}</b> · ${esc(_t("isabetli görüşün: "))}<b>${d.wise}</b></p>`
    + `<p class="dvm-s">${esc(_t("Birinin görüşünü desteklersen gönlünü kazanırsın; çıkarını ortaya dökersen kin besler. Gönlü 5'e çıkan üye sana bir kez yardım eder (✦)."))}</p>`;
  modal(_t("Sancak divanının üyeleri"), html, null, "", true);
  document.getElementById("modal").classList.add("wide");
  // yüze yakın portre: gövdenin yalnızca omuzları görünür
  requestAnimationFrame(() => document.querySelectorAll("#m-body .dvm-pt").forEach(cv => {
    const id = cv.dataset.tk, v = gon(id), dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || 64, h = cv.clientHeight || 80;
    cv.width = w * dpr; cv.height = h * dpr; const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#4a1420"); g.addColorStop(1, "#1d0609"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    drawTalker(ctx, w / 2, h * 1.6, h * 1.7, id, { t: 1.7, expr: v >= 2 ? "mutlu" : v <= -2 ? "supheli" : "" });
  }));
}

// ---------- perde arkası
async function eavesdrop(sc) {
  const d = D(), it = todayIssue();
  d.heard = dayIndex();
  const caught = Math.random() < Math.max(0.05, 0.4 - T("gozlem") * 0.015);
  const r = await sc.run({ title: _t("Perde arkasında kulak kesiliyorsun"), minutes: 15, kind: "zihinsel", mental: 3, physical: 0, traits: { gozlem: .3, sabir: .1 }, rep: "kulak" });
  if (caught) {
    d.heardId = null;
    addGon("bayram", -1); addItibar(-1);
    journal(_t("Divandan önce perde arkasında dinlerken Bayram Ağa seni yakaladı."), "olay", ["siyaset"]);
    return sc.after(_t("Perdenin ardında nefesini tutmuşken bir el omzuna dokunuyor. Bayram Ağa: \"Şehzadem… Divanın sözü divanda dinlenir.\" Yüzü kızarıyor; seninki daha çok.\n\nBugünkü gündemi öğrenemedin."), r);
  }
  d.heardId = it.id;
  let t = _t("Kâtiplerin odasıyla divanhane arasındaki perdenin ardındasın. Üyeler şerbetlerini içerken bugünkü meseleyi konuşuyor: ") + it.t + ".\n\n";
  if (it.bias) t += _t("Bir fısıltı kulağına çalınıyor: ") + it.bias.t + _t("\n\nBunu divanda ortaya dökebilirsin; ama dökersen o kişi sana kin besler.");
  else t += _t("Kimsenin bu işte gizli bir çıkarı yok gibi. Herkes kendi bildiğini söyleyecek.");
  journal(_t("Divandan önce kulak misafiri oldun: ") + it.t + (it.bias ? " — " + it.bias.t : ""), "duyulan", ["siyaset", "sir"]);
  sc.after(t, r);
}

// ---------- kafes ardından: söz yok, göz var
async function kafes(sc) {
  const d = D(), di = dayIndex(), it = todayIssue(), pres = presider();
  if (d.went === di) return sc.menu();
  d.went = di; d.watched = di;
  const r = await sc.run({ title: _t("Kafesin ardından divanı izliyorsun"), minutes: 60, kind: "zihinsel", mental: 4, physical: 0, traits: { gozlem: .4, siyasi: .3, sabir: .2 }, rep: "divan" });
  const best = [...it.adv].sort((a, b) => b.q - a.q)[0];
  const final = pres === "baba" ? best : (it.adv.find(a => a.who === "bayram") || best);
  const sharp = T("gozlem") >= 12, gains = {};
  let t = _t("Üst kattaki dar odada, ağaç kafesin ardındasın. Aşağıda selamlık; senin yerin boş. Kâtip gündemi okuyor: ") + it.t + ".\n\n"
    + it.adv.map(a => "• " + nm(a.who) + ": \"" + a.say + "\"").join("\n") + "\n\n";
  // yüzler: kimse izlendiğini bilmezken daha açık konuşur
  if (it.bias && sharp) {
    t += _t("Sen yokken dilleri daha rahat. ") + nm(it.bias.who) + _t(" konuşurken gözü hep kâtibin defterinde; bir ara yanındakine eğilip fısıldıyor. Kafesin ardından duyuyorsun: ") + it.bias.t + "\n\n";
    journal(_t("Divanı kafesin ardından izledin: ") + it.t + " — " + it.bias.t, "gozlem", ["siyaset", "sir"]);
    gains.gozlem = growTrait("gozlem", .2);
  } else {
    t += sharp ? _t("Yüzleri tek tek süzüyorsun; bu işte kimsenin gizli bir çıkarı yok gibi.\n\n")
      : _t("Kafesin delikleri dar; yüzleri iyi seçemiyorsun. Gözün keskinleştikçe daha çoğunu görürsün.\n\n");
    journal(_t("Divanı kafesin ardından izledin: ") + it.t + ".", "gozlem", ["siyaset"]);
  }
  t += (pres === "baba" ? _t("Baban hepsini dinliyor, sonra kararını veriyor: ") + gen(final.who) + _t(" görüşü.")
    : _t("Senin yerin boş kalınca Bayram Ağa kendi bildiğini yazdırıyor: ") + gen(final.who) + _t(" görüşü."));
  if (pres === "baba") {
    changeRel("baba", "saygi", 1);
    t += _t("\n\nDivan dağılınca baban kafese doğru bakıp hafifçe gülümsüyor. Akşam sana yalnız şunu diyor: \"Dinlemeyi bilen, söz söylemeyi de öğrenir.\"");
  }
  t += _t("\n\nPadişahlar da divanı böyle izlerdi: üyeler kafesin ardında kimin olduğunu hiç bilemezdi, bu yüzden her sözü tartarak söylerlerdi.");
  d.seen[it.id] = true; d.n++;
  if (d.cur) d.cur.closed = true;
  d.log.push({ day: di, id: it.id, pick: "kafes", q: null, final: final.who });
  schedule(it, final);
  addCounter("divan_kafes");
  const g = { ...(r.gains || {}) }; for (const k in gains) g[k] = (g[k] || 0) + gains[k];
  sc.after(t, { ...r, gains: g });
}

// ---------- divan
async function divan(sc) {
  const d = D(), di = dayIndex(), it = todayIssue(), pres = presider();
  if (d.went === di) return sc.menu();
  d.went = di;
  // divan sahnesi: meclis odası çizilir (baban ya da kethüda başta, üyeler sedirde, sen yanında); menüye dönünce kapanır
  hooks.divan = { pres, talk: null };
  const back = sc.menu; sc.menu = () => { hooks.divan = null; sc.menu = back; return back(); };
  const r = await sc.run({ title: _t("Divan toplanıyor"), minutes: 30, kind: "zihinsel", mental: 5, physical: 0, traits: { siyasi: .4, sabir: .2, gozlem: .1 }, rep: "divan", mode: "toz" });
  const knows = d.heardId === it.id && it.bias;
  let exposed = false;
  sc.speaker = null; hooks.divan.talk = it.adv[0] && it.adv[0].who; drawArt();
  const head = (pres === "baba"
    ? _t("Selamlıkta baban minderinde. Sağında kethüda Bayram Ağa ile kadı, solunda alaybeyi ile subaşı; kâtip rahlesinin başında. Sana babanın yanında bir yer açılıyor.\n\n")
    : S.w.chapter >= 3 ? _t("Babanın minderi boş. Divana kethüda Bayram Ağa başkanlık ediyor; seni babanın yerinin yanına oturtuyor: \"Sancakbeyimiz artık padişahımız. Yeni bey gelene dek son söz şehzademizindir.\"\n\n")
    : _t("Babanın minderi boş. Divana kethüda Bayram Ağa başkanlık ediyor; seni babanın yerinin yanına oturtuyor: \"Sancakbeyimizin yokluğunda son söz şehzademizindir.\"\n\n"))
    + _t("Kâtip gündemi okuyor: ") + it.t + ".\n\n" + it.x;
  const opinions = () => it.adv.map(a => "• " + nm(a.who) + ": \"" + a.say + "\"" + (exposed && knows && a.who === it.bias.who ? _t(" (çıkarı ortaya çıktı)") : "")).join("\n");
  const show = (pre = "") => {
    sc.setText(withGains(pre + head + "\n\n" + opinions(), r));
    const ch = it.adv.map(a => {
      const dirty = exposed && knows && a.who === it.bias.who;
      return { text: _t("Destekle: ") + nm(a.who), disabled: dirty, reason: dirty ? _t("Çıkarı ortaya çıktı; kimse bu görüşü dinlemez.") : a.say, fn: () => decide(a) };
    });
    if (it.hid) {
      const [k, v] = it.hid.need, ok = T(k) >= v, nmT = (S.p && traitName(k)) || k;
      ch.push(ok ? { text: _t("Kendi görüşünü söyle"), main: true, reason: it.hid.say, fn: () => decide({ who: "sen", say: it.hid.say, q: 2, out: it.hid.out, own: true }) }
        : { text: _t("Kendi görüşünü söyle"), disabled: true, reason: nmT + _t(" en az ") + v + _t(" olmalı; aklına daha iyi bir yol gelmiyor.") });
    }
    if (knows && !exposed) ch.push({ text: _t("Çıkarını ortaya dök: ") + nm(it.bias.who), fn: expose });
    ch.push({ text: _t("Sus, dinle"), small: true, fn: () => decide(null) });
    sc.setChoices(ch);
  };
  function expose() {
    exposed = true;
    addGon(it.bias.who, -4); for (const id of Object.keys(MEMBERS)) if (id !== it.bias.who) addGon(id, 1);
    growTrait("siyasi", .4); growTrait("gozlem", .3);
    addItibar(1); addCounter("divan_ifsa");
    if (pres === "baba") { changeRel("baba", "saygi", 2); changeRel("baba", "guven", 2); }
    hooks.divan.talk = it.bias.who; drawArt();
    show(_t("Sesin divanhanede yankılanıyor: \"") + it.bias.t + _t("\"\n\nBir sessizlik oluyor. ") + nm(it.bias.who) + _t(" bembeyaz; gözlerini senden kaçırıyor. Kâtip kalemini bırakmış. Diğer üyeler sana başka bir gözle bakıyor (itibar +1).\n\n"));
  }
  async function decide(a) {
    const it0 = itibar(), gains = {};
    const best = [...it.adv].sort((x, y) => y.q - x.q)[0];
    let final, say;
    if (!a) {
      gains.sabir = growTrait("sabir", .2);
      final = pres === "baba" ? best : (it.adv.find(x => x.who === "bayram") || best);
      say = pres === "baba" ? _t("Sesini çıkarmıyorsun. Baban herkesi dinliyor, sonra kararını veriyor: ") + gen(final.who) + _t(" görüşü.")
        : _t("Sesini çıkarmıyorsun. Bayram Ağa bekliyor, sonra omuz silkiyor: \"O hâlde benim dediğim olsun.\"");
    } else {
      if (a.who !== "sen") addGon(a.who, a.q >= 1 ? 2 : 1);
      if (pres === "baba") {
        if (a.q >= 2) { final = a; changeRel("baba", "saygi", 3); changeRel("baba", "guven", 2); addItibar(1);
          say = a.own ? _t("Baban kaşlarını kaldırıyor; divanda bir uğultu. \"Bunu kimseden duymadın, değil mi oğlum?\" Kâtibe dönüyor: \"Şehzadenin dediği yazılsın.\"")
            : _t("Baban başını sallıyor: \"Oğlum doğru söylüyor.\" Kâtibe dönüyor: \"Yaz.\"");
        } else if (a.q === 1) { final = best; changeRel("baba", "saygi", 1);
          say = _t("Baban gülümsüyor: \"Fena düşünmedin, oğlum. Ama bir yolu daha var.\" Sonra ") + gen(best.who) + _t(" görüşünü yazdırıyor.");
        } else { final = best; changeRel("baba", "saygi", -2);
          say = _t("Baban sana uzun uzun bakıyor: \"Aceleyle hüküm verilmez, oğlum. Bir divanın kararı bin kişinin ekmeğidir.\" Sonra ") + gen(best.who) + _t(" görüşünü yazdırıyor.");
        }
      } else {
        final = a;
        if (a.q >= 2) addItibar(a.own ? 3 : 2); else if (a.q === 0) addItibar(-1);
        addGon("bayram", a.q >= 2 ? 1 : 0);
        say = a.own ? _t("Divanda bir uğultu oluyor. Bayram Ağa bir an düşünüyor, sonra gülümsüyor: \"Bunu kimse düşünmemişti.\" Kâtip yazıyor.")
          : _t("Bayram Ağa başını eğiyor: \"Şehzademizin buyruğu.\" Kâtip ") + (a.who === "sen" ? _t("senin") : gen(a.who)) + _t(" görüşünü karar olarak yazıyor.");
      }
      if (a.q >= 2) { d.wise++; gains.siyasi = growTrait("siyasi", a.own ? .6 : .3); if (a.own) addCounter("divan_parlak"); }
      else if (a.q === 0) gains.siyasi = growTrait("siyasi", .05);
    }
    d.seen[it.id] = true; d.n++;
    if (d.cur) d.cur.closed = true;
    d.log.push({ day: di, id: it.id, pick: a ? a.who : null, q: a ? a.q : null, final: final.who });
    schedule(it, final);
    addCounter("divan_katil");
    journal(_t("Sancak divanının gündemi: ") + it.t + _t(". Karar: ") + (final.who === "sen" ? _t("senin görüşün.") : gen(final.who) + _t(" görüşü.")), "olay", ["siyaset"]);
    if (hooks.divan) hooks.divan.talk = final.who === "sen" ? "sen" : final.who;
    const r2 = await sc.run({ title: _t("Divan dağılıyor"), minutes: 30, kind: "sosyal", mental: 2, physical: 0, traits: { siyasi: .2, sosyal: .1 }, mode: "toz" });
    sc.speaker = null;
    const itb = Math.round(itibar() - it0);
    sc.after(say + _t("\n\nKararın sonucu iki gün içinde haber olarak gelecek."), { ...r2, gains: { ...gains, ...(r2.gains || {}) }, itb });
  }
  show();
}
// konuşan yüzü olan üyeler
const LOOK_OK = { bayram: 1, katip: 1, kadi: 1, alaybey: 1, subasi: 1 };
const traitName = k => (TRAITS.find(t => t.id === k) || {}).name;
