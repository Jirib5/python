// Kaos ve seçimler, ikinci parti (0.86): oyunun ilerisinde devletin karşısına çıkan yeni büyük işler.
//  Altı minare tartışması, büyük kaçgun, Nasuh Paşa barışı, Hotin seferi,
//  Valide ile Haseki'nin çekişmesi, Cibali yangını. Olaylar kaos.js'in sırasına ve aralığına katılır.
import { _t } from "./i18n.js";
import { atWar, declare, makePeace, logEv } from "./realm.js";
import { courtFx as fx } from "./court.js";
import { addKaos, KX } from "./kaos.js";
import { clamp } from "./util.js";

const { ks, later, reignMo, ulema, adlK, disip, nizam, tr, roll } = KX;
const pad = g => g.court.pad || { work: [], done: {} };
const hrm = g => g.court.harem;
const huzur = (g, v) => { const H = hrm(g); if (H && H.huzur != null) H.huzur = clamp(H.huzur + v, 0, 100); };
const tarim = (g, v) => { const S = g.court.sat; if (S && S.tarim != null) S.tarim = clamp(S.tarim + v, 0, 100); };
const ticaret = (g, v) => { const S = g.court.sat; if (S && S.ticaret != null) S.ticaret = clamp(S.ticaret + v, 0, 100); };

addKaos({
  // Atmeydanı camiine altı minare: Kâbe ile yarışılmaz (1609–1616)
  minare: {
    ok: g => { const P = pad(g); return !!(P.done.selatin || (P.work || []).some(w => w.id === "selatin")); }, once: 1, w: 3,
    sc: g => ({
      bg: "divan", t: _t("Altı minare"), who: ["kazasker", "sultan"],
      x: _t("Atmeydanı'ndaki selâtin camiine altı minare çiziliyor. Mekke'den haber geldi: Mescid-i Haram'ın minareleri de altıdır. Ulema \"Haremeyn ile yarışılmaz\" diye kürsülerde konuşuyor.") + "\n\n" + _t("Mimarbaşı çizimi bekliyor."),
      adv: [["kazasker", _t("Padişahım, Allah'ın evinden büyük bir ev olmaz. Ama Kâbe'ye bir minare daha yaptırırsanız iş biter.")]],
      ch: [
        { t: _t("Mekke'ye yedinci minareyi yaptır"), cost: 12, main: true, fx: g2 => { ulema(g2, 6); fx.pres(g2, 6); return _t("Harem-i Şerif'e yedinci minarenin temeli atıldı. Atmeydanı'nın altı minaresi artık bir hürmetin işareti sayılıyor."); } },
        { t: _t("Minareleri dörde indir"), fx: g2 => { ulema(g2, 4); fx.pres(g2, -6); return _t("Çizim değişti, cami dört minareyle yükselecek. Ulema memnun; Atmeydanı'nın kahvecileri padişahın geri adımını konuşuyor."); } },
        { t: _t("Padişahın camiine kimse karışamaz"), fx: g2 => { ulema(g2, -8); fx.pres(g2, 4); nizam(g2, -2); return _t("Altı minare yerinde kaldı. Cuma hutbelerinde dualar biraz daha kısa okunuyor."); } },
      ],
    }),
  },
  // Büyük kaçgun: Celali yüzünden köyünü bırakan reaya İstanbul'a akıyor (1603–1610)
  kacgun: {
    ok: g => g.y >= 1596 && !!g.court.cel && g.court.cel.g >= 40, cd: 72, w: 3,
    sc: g => ({
      bg: "sehir", t: _t("Büyük kaçgun"), who: ["kazasker", "reisul"],
      x: _t("Celali bölüklerinden kaçan Anadolu köylüleri kafile kafile Üsküdar'a dayandı. Köyler boş, tarlalar ekilmiyor; İstanbul'da ekmek pahalandı, hanlar ve cami avluları dolu.") + "\n\n" + _t("Kadılar soruyor: bu insanlar ne olacak?"),
      adv: [["kazasker", _t("Kaçan reaya on yıl geçmeden geri döndürülürse kanun böyledir, padişahım.")], ["reisul", _t("Boş köy vergi vermez. Dönenlere bir şey vaat etmek gerek.")]],
      ch: [
        { t: _t("Dönenlere üç yıl vergi muafiyeti"), cost: 14, main: true, fx: g2 => { adlK(g2, "reaya", 6); tarim(g2, 6); fx.unrest(g2, -0.02); return _t("Muafiyet beratları köy köy okundu. Kafileler yavaş yavaş Anadolu yoluna döndü."); } },
        { t: _t("Kadılara emir: zorla geri gönderilsin"), fx: g2 => { adlK(g2, "reaya", -5); tarim(g2, 3); fx.unrest(g2, 0.02, 6); return _t("Subaşılar kafileleri Üsküdar iskelesinden geri çevirdi. Köye dönenler oldu; dağa çıkıp Celaliye katılanlar da."); } },
        { t: _t("İstanbul'da kalsınlar"), fx: g2 => { adlK(g2, "esnaf", -4); nizam(g2, -3); tarim(g2, -4); return _t("Kasımpaşa'dan Eyüp'e yeni mahalleler kuruldu. Şehrin ekmeği ve suyu artık daha çok ağza bölünüyor."); } },
      ],
    }),
  },
  // Safevî barışı: yıllık ipek karşılığı (1612 Nasuh Paşa Antlaşması)
  nasuh: {
    ok: g => g.y >= 1600 && atWar(g, "osm", "saf"), cd: 48, w: 3,
    sc: g => ({
      bg: "divan", t: _t("Şah'ın barış teklifi"), who: ["elci", "reisul"],
      x: _t("Şah Abbas'ın elçisi Bâbüssaade'de: Şah her yıl iki yüz yük ham ipek göndermeye razı, karşılığında eski sınır ve barış istiyor. Sınır boylarında ordular yıllardır yorgun.") + "\n\n" + _t("Divanda kimi paşa ipeği, kimi Tebriz'i istiyor."),
      adv: [["reisul", _t("İpek Bursa tezgâhlarını doyurur, padişahım. Kılıç ise hazineyi kurutuyor.")]],
      ch: [
        { t: _t("Barışı imzala, ipeği al"), main: true, fx: g2 => { makePeace(g2, "osm", "saf"); fx.gold(g2, 20); ticaret(g2, 6); fx.unrest(g2, -0.02); return _t("Ahdname mühürlendi. İlk ipek kervanı Erzurum yolunda; Bursa'nın tezgâhları yeniden ötmeye başlayacak."); } },
        { t: _t("Daha fazlasını iste: Tebriz yolu ve ipek"), chance: clamp(0.3 + tr(g, "siyasi") / 200, 0.25, 0.65), fx: (g2, ok) => {
          if (ok) { makePeace(g2, "osm", "saf"); fx.gold(g2, 30); fx.pres(g2, 8); ticaret(g2, 6); return _t("Şah hepsini kabul etti. Elçisi divandan eğilerek çıktı."); }
          fx.pres(g2, -4); fx.mor(g2, -0.05); return _t("Elçi mührü yeniden kesesine koydu. Savaş sürüyor; ordu bunu duydu."); } },
        { t: _t("Savaş sürecek"), fx: g2 => { fx.mor(g2, 0.06); fx.unrest(g2, 0.02, 6); return _t("Elçi eli boş döndü. Serdar yeni sefer için hazine istiyor."); } },
      ],
    }),
  },
  // Hotin seferi: Kazak akınları ve Lehistan (1620–1621)
  hotin: {
    ok: g => g.y >= 1615 && !!g.c.leh && g.c.leh.alive !== false && !atWar(g, "osm", "leh") && reignMo(g) >= 24, once: 1, w: 3,
    sc: g => ({
      bg: "sefer", t: _t("Kazak akınları"), who: ["yeniceri", "reisul"],
      x: _t("Zaporog Kazakları şaykalarla Karadeniz'e indi, Sinop'u yaktı, Boğaz'ın ağzında görüldü. Kazakları Lehistan kralı besliyor. Divan iki ayrı yol söylüyor; genç ağalar ise padişahın sefere bizzat çıkmasını istiyor.") + "\n\n" + _t("Yeniçeri sefer bahşişini, sipahi ganimeti düşünüyor."),
      adv: [["yeniceri", _t("Ocak sizin atınızın ardından yürür, padişahım. Ama Hotin kalesi Lehlerin elinde ve kış erken gelir.")]],
      ch: [
        { t: _t("Lehistan'a sefer, padişah başta"), need: ["cesaret", 40], fx: g2 => { declare(g2, "osm", "leh"); fx.pres(g2, 10); fx.mor(g2, 0.1);
          if ((g2.court.disiplin ?? 55) < 45 && !ks(g2).done.reform) { ks(g2).done.reform = 1; later(g2, "haile", 14); }
          return _t("Sancak-ı şerif çıkarıldı; ordu Edirne yolunda. Hotin önünde kış gelmeden kalenin düşmesi gerek."); } },
        { t: _t("Kırım hanını Lehistan'a salıver"), cost: 10, fx: g2 => { fx.rel(g2, "kir", 8); fx.rel(g2, "leh", -15); fx.pres(g2, 3); return _t("Tatar akıncıları Podolya'yı yaktı. Kral Kazaklarını bir süre geri çekti."); } },
        { t: _t("Krala sert bir name yaz"), fx: g2 => { fx.pres(g2, -3); fx.unrest(g2, 0.01, 4); return _t("Name gitti, cevap gelmedi. Kazaklar yeniden denizde."); } },
      ],
    }),
  },
  // Valide ile Haseki: haremde iki güç
  kosem: {
    ok: g => { const H = hrm(g); return !!(H && H.valide && H.valide.alive && H.haseki && H.haseki.alive && (H.haseki.nufuz || 0) >= 40); }, cd: 60, w: 2,
    sc: g => { const H = hrm(g), hn = H.haseki.name || _t("Haseki Sultan"); return {
      bg: "gece", t: _t("Haremde iki güç"), who: ["valide", "haseki"],
      x: _t`Valide Sultan ile ${hn} artık aynı sofraya oturmuyor. Kızlarağası iki tarafa da kese taşıyor; vezirler kimin kapısını çalacağını şaşırdı. Valide, Haseki'nin Eski Saray'a gönderilmesini istiyor; Haseki ise Valide'nin devlet işlerinden el çekmesini.`,
      adv: [["valide", _t("Oğlum, bu sarayı ben yıllarca ayakta tuttum. Bir cariyeye mi bırakacaksın?")], ["haseki", _t("Hünkârım, şehzadelerinizin anası ben değil miyim?")]],
      ch: [
        { t: _t("Valide'nin yanında dur"), fx: g2 => { H.haseki.nufuz = clamp(H.haseki.nufuz - 20, 0, 100); H.valide.nufuz = clamp((H.valide.nufuz || 50) + 10, 0, 100); huzur(g2, 4); return _t`${hn} bir süre Has Oda'ya çağrılmadı. Valide'nin kethüdası divanda yeniden söz alıyor.`; } },
        { t: _t("Haseki'nin yanında dur"), fx: g2 => { H.valide.nufuz = clamp((H.valide.nufuz || 50) - 20, 0, 100); H.haseki.nufuz = clamp(H.haseki.nufuz + 12, 0, 100); ulema(g2, -2); huzur(g2, -2); return _t`Valide Sultan'ın mührü divandan geri alındı. ${hn} artık haremin tek sözü.`; } },
        { t: _t("İkisini de dinle, kimseyi kırma"), chance: clamp(0.3 + tr(g, "ikna") / 160, 0.25, 0.75), fx: (g2, ok) => {
          if (ok) { huzur(g2, 8); return _t("İki sultan aynı bayram sofrasında oturdu. Harem nefes aldı; ama ikisi de bekliyor."); }
          huzur(g2, -8); nizam(g2, -2); return _t("Kararsızlık iki tarafı da kızdırdı. Kızlarağası iki kapıya birden kese taşımaya devam ediyor."); } },
      ],
    }; },
  },
  // İstanbul yangını
  yangin: {
    ok: g => g.y >= 1575 && !(g.court.flags && g.court.flags.kagir), cd: 120, w: 2,
    sc: g => ({
      bg: "sehir", t: _t("Cibali yangını"), who: ["yeniceri", "reisul"],
      x: _t("Cibali'de bir mumhaneden çıkan ateş poyrazla Haliç kıyısını sardı. Yeniçeriler ve sakalar üç gün uğraştı; binlerce ahşap ev, iki cami, bir hamam yandı. Evsiz kalanlar cami avlularında.") + "\n\n" + _t("Divan ne yapılacağını soruyor."),
      adv: [["yeniceri", _t("Ahşap evin yanına ahşap ev olunca ateş yolunu bulur, padişahım.")]],
      ch: [
        { t: _t("Hazineden yaptır, evsizlere kese dağıt"), cost: 25, main: true, fx: g2 => { fx.unrest(g2, -0.04); fx.pres(g2, 5); adlK(g2, "reaya", 5); return _t("Yanık mahallelerde kalfalar çalışıyor; padişahın kesesi her kapıya ulaştı."); } },
        { t: _t("Ahşap yapı yasağı: kâgir ev zorunlu"), cost: 8, fx: g2 => { adlK(g2, "esnaf", -4); nizam(g2, 3); g2.court.flags = g2.court.flags || {}; g2.court.flags.kagir = 1; return _t("Ferman çıktı: İstanbul'da yeni evler kâgir yapılacak. Esnaf pahalılıktan şikâyetçi; ama bir sonraki yangın daha küçük olacak."); } },
        { t: _t("Vakıflara bırak"), fx: g2 => { ulema(g2, 2); fx.unrest(g2, 0.03, 8); return _t("Vakıflar camileri onaracak; evleri kimin yapacağı belli değil."); } },
      ],
    }),
  },
});
