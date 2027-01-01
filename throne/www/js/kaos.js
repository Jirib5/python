// Kaos ve seçimler (0.82): oyunun ilerisinde, devlet yorulunca gelen büyük olaylar.
//  Hal' teşebbüsü (ayak divanı), Ocak ıslahı ve Haile, sahte şehzade Yahya, hac kervanı, Felemenk ahdnamesi,
//  Kafes'te fısıltı, Yemen'de İmam Kasım, terhis edilen sekbanlar, Mısır'da sipahi isyanı, esnaflaşan yeniçeri.
//  Her ay en çok bir olay; olaylar arasında 4–8 ay. Bazı seçimlerin sonucu aylar sonra döner (C.ks.pend).
import { _t } from "./i18n.js";
import { kizSurgun } from "./kizlar.js";
import { monthIdx, logEv, atWar, declare, addArmy } from "./realm.js";
import { courtFx as fx, PASHAS, dismiss, EXTRA_LOOKS, WHO_NAME } from "./court.js";
import { depose } from "./hanedan.js";
import { yaliBonus } from "./daire.js";
import { clamp } from "./util.js";

const roll = p => Math.random() < p;
EXTRA_LOOKS.reisul = { full: true, age: 50, skin: "#dcae8c", robe: "#2a3a5a", trim: "#c9a24a", inner: "#ece2cc", hat: "orfi", beard: "#4a3a2a", beardLen: 0.7 };
WHO_NAME.reisul = _t("Reisülküttap");
const ks = g => { const C = g.court; if (!C.ks) C.ks = { done: {}, last: {}, next: monthIdx(g) + 8, pend: [] }; return C.ks; };
const reignMo = g => monthIdx(g) - (g.court.culus != null ? g.court.culus : monthIdx(g));
const ulema = (g, v) => { const U = g.court.ulema; if (U) U.rel = clamp(U.rel + v, 0, 100); };
const adlK = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const disip = (g, v) => { g.court.disiplin = clamp((g.court.disiplin ?? 55) + v, 0, 100); };
const nizam = (g, v) => { g.court.nizam = clamp((g.court.nizam ?? 50) + v, 0, 100); };
const tr = (g, k) => ((g.court.traits || {})[k] || 30);
const later = (g, id, mo) => ks(g).pend.push({ id, at: monthIdx(g) + mo });
// isyancı bir şehir: celali.js'teki gibi asiler alır
function revolt(g, p, men) {
  if (g.owner[p] !== "osm") return false;
  g.c.reb.alive = true; if (!atWar(g, "reb", "osm")) declare(g, "reb", "osm", true);
  g.owner[p] = "reb"; g.rebFrom = g.rebFrom || {}; g.rebFrom[p] = "osm";
  addArmy(g, "reb", p, men, { mor: 0.75 });
  return true;
}
// tahttan indirme: Kafes'te kardeş ya da veliaht yoksa devlet sarsılır ama padişah kalır
function halNext(g, why) {
  const sc = depose(g);
  if (sc) return { text: why, next: sc };
  nizam(g, -14); fx.unrest(g, 0.08, 12); fx.pres(g, -15);
  return why + "\n\n" + _t("Ama tahta çıkarılacak bir şehzade yok. Ağalar şaşırdı; padişah sarayda kaldı, devlet ise ağır yara aldı.");
}
// ------------------------------------------------------------ olaylar
const EV = {
  // ayak divanı: ocak ve ulemanın bir kısmı baş ister, yoksa hal'
  hal: {
    ok: g => g.y >= 1590 && reignMo(g) >= 36 && ((g.court.nizam ?? 50) < 38 || (g.c.osm.unrest || 0) > 0.28 || (g.court.disiplin ?? 55) < 30 || (g.court.plot || 0) > 55), cd: 48, w: 3,
    sc: g => {
      const C = g.court, sadr = C.sadr && PASHAS[C.sadr] ? C.sadr : null, nm = sadr ? PASHAS[sadr].short : _t("sadrazam");
      const quell = clamp(0.25 + (C.disiplin ?? 55) / 220 + (g.c.osm.pres || 0) / 900 - (g.c.osm.unrest || 0) * 0.6 + yaliBonus(g), 0.12, 0.8);
      return {
        bg: "divan", t: _t("Ortacami'de ayak divanı"), who: ["yeniceri", "kazasker"],
        x: _t`Yeniçeriler Ortacami'de toplandı, kazanlar meydana çıktı. Yanlarında birkaç müderris ve bir kazasker var. İstekleri açık: ${nm} ile musahiplerin başları.` + "\n\n" + _t("Ağalar fısıldıyor: \"İstediğimiz olmazsa, Kafes'te başka şehzade de var.\""),
        adv: [["yeniceri", _t("Padişahım, ocak ekmeğini helal etmez. Başlar gelsin, kazanlar yerine dönsün.")], ["kazasker", _t("Bir fetva yazılmak üzere. Yazılırsa geri alınmaz.")]],
        ch: [
          { t: _t`${nm} görevden alınsın, başları verilsin`, main: true, fx: g2 => { if (sadr) dismiss(g2, sadr); disip(g2, 6); fx.unrest(g2, -0.05); nizam(g2, -3); fx.pres(g2, -6); g2.court.plot = Math.max(0, (g2.court.plot || 0) - 20); return _t("Başlar Saltanat Kapısı'nın önüne kondu. Kazanlar yerine döndü. Ocak bu yolu artık biliyor."); } },
          { t: _t("Bahşiş dağıt, ağaları satın al"), cost: 30, fx: g2 => { fx.unrest(g2, -0.04); disip(g2, -3); g2.court.rusvet = clamp((g2.court.rusvet || 0) + 3, 0, 100); g2.court.plot = Math.max(0, (g2.court.plot || 0) - 12); return _t("Keseler ağaların koynuna girdi. Kalabalık dağıldı; ama gelecek sefer daha çok isteyecekler."); } },
          { t: _t("Bostancılar ve sipahilerle bastır"), chance: quell, fx: (g2, ok) => {
            if (ok) { disip(g2, 8); nizam(g2, 6); fx.pres(g2, 8); g2.court.plot = Math.max(0, (g2.court.plot || 0) - 30); return _t("Sipahiler At Meydanı'nı tuttu, bostancılar Ortacami'nin kapısını kırdı. Elebaşları Yedikule'ye gitti. Ocak sustu."); }
            return halNext(g2, _t("Sipahiler gelmedi; bostancılar kapıda dağıldı. Fetva yazıldı, mühürlendi.")); } },
          { t: _t("Ayak divanına kendin çık"), need: ["ikna", 40], chance: clamp(0.3 + tr(g, "ikna") / 140 + tr(g, "cesaret") / 300, 0.2, 0.85), fx: (g2, ok) => {
            if (ok) { fx.unrest(g2, -0.06); disip(g2, 4); fx.pres(g2, 10); g2.court.plot = Math.max(0, (g2.court.plot || 0) - 25); return _t("Atını Ortacami'nin avlusuna sürdün, kazanın başında konuştun. Önce sessizlik, sonra \"Padişahım çok yaşa!\". Ağalar el öptü."); }
            return halNext(g2, _t("Sözün kalabalığın uğultusunda kayboldu. Bir taş, sonra bir ok. Muhafızlar seni zor kurtardı; fetva o gece yazıldı.")); } },
        ],
      };
    },
  },
  // Genç Osman'ın planı: yeni ordu ve Ocak'ın kırılması
  reform: {
    ok: g => g.y >= 1617 && reignMo(g) >= 12, once: 1, w: 2,
    sc: g => ({
      bg: "gece", t: _t("Genç zabitlerin planı"), who: ["hasoda", "bostanci"],
      x: _t("Has odada gece yarısı. Hocan ve birkaç genç zabit bir plan getirdi: hac bahanesiyle Anadolu'ya geçmek, Şam ve Mısır'dan, sekbanlardan yeni bir ordu kurmak; Ocak'ı kırmak.") + "\n\n" + _t("Yeniçeri ağası bundan habersiz. Şimdilik."),
      adv: [["hasoda", _t("Padişahım, ocak artık esnaf oldu; sefere gitmez, tahta dikilir. Ya şimdi ya hiç.")], ["bostanci", _t("Sır üç kişiden çıktı mı, saray duvarlarının kulağı olur.")]],
      ch: [
        { t: _t("Hac bahanesiyle Anadolu'ya geç, yeni ordu kur"), fx: g2 => { disip(g2, -8); later(g2, "haile", 4 + Math.floor(Math.random() * 4)); return _t("Hac hazırlığı başladı. Hazine Üsküdar'a taşınıyor. Ocak'ta bir koku var."); } },
        { t: _t("Ocağı yavaş ıslah et: yoklama ve sayım"), cost: 20, main: true, fx: g2 => { disip(g2, 6); fx.unrest(g2, 0.02, 6); return _t("Kışlalarda yoklama yapıldı; ölü yeniçerinin ulufesini alan binlerce ad defterden silindi. Ocak homurdandı ama sustu."); } },
        { t: _t("Zamanı değil, plan sandığa"), fx: () => _t("Plan sandığa kondu. Zabitler başlarını eğip çıktı.") },
      ],
    }),
  },
  haile: {
    follow: 1,
    sc: g => ({
      bg: "gece", t: _t("Haile"), who: ["yeniceri", "valide"],
      x: _t("Plan duyuldu. Yeniçeriler ve sipahiler At Meydanı'nda birleşti: \"Padişah ocağı kırıp Anadolu'ya kaçacak!\" Saray kuşatıldı; Valide Sultan seni bekliyor.") + "\n\n" + _t("Bu gece ya Ocak kırılacak ya da taht el değiştirecek."),
      adv: [["valide", _t("Oğlum, inat etme. Planı bırak, ağalara yemin et. Tahtın gitsin, canın gitmesin.")]],
      ch: [
        { t: _t("Planı bırak, Ocağa yemin et"), main: true, fx: g2 => { fx.pres(g2, -12); disip(g2, -4); fx.unrest(g2, -0.04); return _t("Hac iptal edildi; hazine geri getirildi. Ağalar el öptü. Ama artık herkes biliyor: bu sarayda son sözü kazan söylüyor."); } },
        { t: _t("Hassa askeri ve sekbanlarla direniş"), chance: clamp(0.2 + tr(g, "cesaret") / 250 + (g.court.disiplin ?? 55) / 400, 0.15, 0.55), fx: (g2, ok) => {
          if (ok) { disip(g2, 30); nizam(g2, 12); fx.mor(g2, 0.15); fx.pres(g2, 20); logEv(g2, _t("Ocak kırıldı"), _t("Yeniçeri ayaklanması bastırıldı; ocak yeni bir düzenle yeniden kuruldu."), "saray", ["osm"]); return _t("Sekbanlar At Meydanı'na girdi. Sabaha kazanlar devrilmiş, ağalar zincirdeydi. Ocak yeni kanunla yeniden yazılacak: sayılı, yoklamalı, talimli."); }
          return halNext(g2, _t("Sekbanlar gelmedi. Ocak sarayın kapısını kırdı. Sabaha karşı ayak divanı fetvayı aldı."));
        } },
      ],
    }),
  },
  // III. Murad'ın oğlu olduğunu söyleyen Yahya Avrupa saraylarında
  yahya: {
    ok: g => g.y >= 1596, once: 1, w: 2,
    sc: g => ({
      bg: "gece", t: _t("Sahte şehzade"), who: ["reisul", "kementci"],
      x: _t("Floransa'dan, Prag'dan haber geliyor: Yahya adında biri kendini Sultan Murad'ın oğlu, tahtın gerçek varisi ilan etmiş. Papa ve imparatorla görüşüyor; Kazaklara İstanbul'u vaat ediyor.") + "\n\n" + _t("Kimi bir deli diyor, kimi saraydan kaçırılmış bir şehzade."),
      adv: [["reisul", _t("Bunu bilen hükümdar onu bir koz gibi tutar, padişahım. Koz oynanmadan alınmalı.")]],
      ch: [
        { t: _t("Hançerli adam gönder"), cost: 8, chance: 0.45, fx: (g2, ok) => { if (ok) return _t("Yahya Livorno'da bir handa ölü bulundu. Hekimler \"sıtma\" dedi."); fx.rel(g2, "hab", -10); later(g2, "yahya2", 10); return _t("Adamlar yakalandı. İmparatorun sarayında dilden dile: \"Padişah kardeşinin oğlunu da öldürtmek istiyor.\""); } },
        { t: _t("İmparatora elçi gönder, sürsün"), cost: 6, main: true, fx: g2 => { if (!atWar(g2, "osm", "hab") && roll(0.6)) { fx.rel(g2, "hab", 6); return _t("İmparator Yahya'yı sarayından çıkardı. Şimdi Akdeniz'de gemi gemi dolaşan bir serseri."); } later(g2, "yahya2", 12); return _t("Prag elçiyi bekletti, sonra cevap verdi: \"Misafire kapı kapanmaz.\""); } },
        { t: _t("Bir sürgün delisi, aldırma"), fx: g2 => { later(g2, "yahya2", 14); return _t("Divan güldü geçti. Yahya ise Ukrayna bozkırına doğru yola çıktı."); } },
      ],
    }),
  },
  yahya2: {
    follow: 1,
    sc: g => ({
      bg: "sefer", t: _t("Yahya Kazaklarla"), who: ["reisul", "yeniceri"],
      x: _t("Kendini şehzade ilan eden Yahya Zaporog Kazaklarının arasında. Şayka denilen kayıklar Karadeniz'e indi; Rumeli kıyısındaki köylerde \"gerçek padişah geliyor\" sözü dolaşıyor.") + "\n\n" + _t("Karadeniz kıyısı yangın yeri."),
      ch: [
        { t: _t("Donanmayı Özi ağzına gönder"), cost: 14, chance: 0.6, main: true, fx: (g2, ok) => { if (ok) { fx.pres(g2, 8); return _t("Kadırgalar şaykaları Özi ağzında sıkıştırdı. Yahya kaçtı, Kazaklar dağıldı."); } fx.unrest(g2, 0.04, 8); fx.pres(g2, -6); return _t("Şaykalar sazlıklara kaçtı; kadırgalar sığ suda karaya oturdu. Kıyı köyleri yine yandı."); } },
        { t: _t("Hatmana kese gönder, Yahya'yı versin"), cost: 18, fx: g2 => { if (roll(0.55)) return _t("Hatman keseyi aldı; Yahya Kazak sürüsünden kovuldu. Şimdi kimsenin şehzadesi değil."); fx.unrest(g2, 0.02, 6); return _t("Hatman keseyi aldı, Yahya'yı vermedi. Kazak sözü rüzgâra yazılır."); } },
        { t: _t("Kıyı kalelerini güçlendir, bekle"), fx: g2 => { fx.unrest(g2, 0.03, 8); return _t("Kıyı kalelerine azap yazıldı. Yahya'nın sesi bir süre sonra kesildi; Kazakların sesi kesilmedi."); } },
      ],
    }),
  },
  // Bedevîler hac kervanını bastı
  hac: {
    ok: g => g.y >= 1575 && g.owner.mekke === "osm", cd: 96, w: 2,
    sc: g => ({
      bg: "divan", t: _t("Hac kervanı basıldı"), who: ["kazasker", "yeniceri"],
      x: _t("Şam'dan çıkan hac kervanı Medine'ye iki konak kala Bedevî aşiretlerince basıldı. Hacılar soyuldu, suyu tükenenler çölde kaldı. Ulema cuma hutbelerinde \"Kutsal Şehirlerin Hizmetkârı\" unvanını soruyor.") + "\n\n" + _t("Padişahın en büyük unvanı yolun güvenliğidir."),
      adv: [["kazasker", _t("Padişahım, hacının kanı yerde kalırsa minberler sizi sorar.")]],
      ch: [
        { t: _t("Aşiret şeyhlerinin surresini artır"), cost: 10, main: true, fx: g2 => { ulema(g2, 4); return _t("Şeyhlere kese ve kaftan gitti. Yol bir süre güvende; ama surre her yıl biraz daha artacak."); } },
        { t: _t("Şam beylerbeyine cezalandırma emri ver"), cost: 15, chance: 0.6, fx: (g2, ok) => { if (ok) { ulema(g2, 6); fx.pres(g2, 8); return _t("Şam askeri aşiretin kuyularını tuttu. Şeyhler kılıçlarını boyunlarına asıp affa geldi."); } ulema(g2, -4); fx.pres(g2, -6); return _t("Asker çölde susuz kaldı, aşiret dağıldı ve kayboldu. Gelecek yılın kervanı korkuyla yola çıkacak."); } },
        { t: _t("Hac başını görevden al, suçu ona yükle"), fx: g2 => { ulema(g2, -3); fx.pres(g2, -4); return _t("Hac başı görevden alındı. Divanda kimse ikna olmadı; yol da güvenli olmadı."); } },
      ],
    }),
  },
  // Felemenk tüccarları ahdname istiyor (1612)
  felemenk: {
    ok: g => g.y >= 1610, once: 1, w: 1,
    sc: g => ({
      bg: "divan", t: _t("Felemenk ahdnamesi"), who: ["elci", "reisul"],
      x: _t("İspanya'ya karşı ayaklanmış Felemenk eyaletlerinin elçisi Cornelis Haga Saadet Kapısı'nda. Bayraklarıyla ticaret ve konsolos istiyorlar; karşılığında İspanya'nın düşmanı bir dost ve kalay, kumaş, barut vaat ediyorlar.") + "\n\n" + _t("Venedik ve Fransa elçileri bu kapıyı kapatmak için kese açmış."),
      ch: [
        { t: _t("Ahdnameyi ver"), main: true, fx: g2 => { fx.gold(g2, 12); fx.rel(g2, "ven", -8); fx.rel(g2, "fra", -6); fx.rel(g2, "isp", -10); g2.court.sat && (g2.court.sat.ticaret = clamp(g2.court.sat.ticaret + 5, 0, 100)); return _t("Ahdname mühürlendi. Felemenk gemileri Galata'ya bayrakla giriyor; gümrük doluyor."); } },
        { t: _t("Venedik ve Fransa'yı kırma, reddet"), fx: g2 => { fx.gold(g2, 6); fx.rel(g2, "ven", 6); fx.rel(g2, "fra", 6); return _t("Haga eli boş döndü. Venedik balyosu teşekkür kesesini divana gönderdi."); } },
      ],
    }),
  },
  // Kafes'teki şehzadenin etrafında bir halka
  kafes: {
    ok: g => (g.court.kafes || []).length > 0 && reignMo(g) >= 18, cd: 60, w: 2,
    sc: g => {
      const nm = g.court.kafes[0], devrik = (g.court.dyn || []).some(d => d.n === nm);
      return {
        bg: "gece", t: _t("Kafes'te fısıltı"), who: ["kizlaragasi", "valide"],
        x: (devrik ? _t`Tahttan indirilen Sultan ${nm} Kafes'te yaşıyor; dairesine son aylarda çok gidilip gelindi.` : _t`Kafes'teki Şehzade ${nm} dairesine son aylarda çok gidilip gelindi.`) + " " + _t("Darüssaade ağası, iki vezir ve bir müderris. Bostancıbaşı adlarını yazdı.") + "\n\n" + _t("Bir tahtın etrafında halka büyüdükçe, tahtın üstündeki daralır."),
        adv: [["valide", _t`${nm} benim de evladım. Kafes yetmez mi?`]],
        ch: [
          { t: _t("Kafes'in kapısını sıkılaştır"), main: true, fx: g2 => { g2.court.plot = Math.max(0, (g2.court.plot || 0) - 10); return _t("Kafes'in kapısına dilsizler kondu. İçerideki artık bahçeye bile çıkamıyor."); } },
          { t: _t("Halkayı dağıt: ağayı Mısır'a sür"), fx: g2 => { kizSurgun(g2); g2.court.plot = Math.max(0, (g2.court.plot || 0) - 18); fx.unrest(g2, 0.01, 4); return _t("Darüssaade ağası bir sabah Mısır yolundaydı. Vezirler bir hafta divana gelmedi."); } },
          { t: _t`Fatih kanununu işlet: ${nm} için fetva iste`, need: ["cesaret", 35], fx: g2 => { g2.court.kafes = g2.court.kafes.filter(x => x !== nm); g2.court.plot = Math.max(0, (g2.court.plot || 0) - 30); ulema(g2, -8); fx.unrest(g2, 0.03, 8); fx.pres(g2, -4); const H = g2.court.harem; if (H && H.valide && H.valide.sev != null) H.valide.sev = clamp(H.valide.sev - 25, 0, 100); return _t`Şeyhülislam fetvayı titreyen elle yazdı. ${nm} o gece Kafes'te boğuldu. Valide Sultan bir ay kimseyle konuşmadı.`; } },
          { t: _t("Aldırma, kapısı kilitli biri ne yapabilir"), fx: g2 => { g2.court.plot = (g2.court.plot || 0) + 15; return _t("Bostancıbaşı defterini kapattı. Kafes'in kapısı gece de açılıp kapanıyor."); } },
        ],
      };
    },
  },
  // Yemen'de Zeydi imam
  yemen: {
    ok: g => g.y >= 1597 && g.owner.yemen === "osm", once: 1, w: 2,
    sc: g => ({
      bg: "sefer", t: _t("Yemen'de İmam Kasım"), who: ["reisul", "yeniceri"],
      x: _t("Zeydi imam Kasım dağ kabilelerini topladı; Sana'nın kuzeyindeki kaleler bir bir düşüyor. Yemen beylerbeyi Mısır'dan asker ve akçe istiyor.") + "\n\n" + _t("Yemen uzak, sıcak ve pahalı; ama Hint ticaretinin kapısı."),
      ch: [
        { t: _t("Mısır'dan asker ve hazine yolla"), cost: 20, chance: 0.55, main: true, fx: (g2, ok) => { if (ok) { fx.pres(g2, 6); return _t("Mısır askeri dağ kalelerini geri aldı. İmam Şehare'ye çekildi; ama ölmedi."); } later(g2, "yemen2", 10); fx.pres(g2, -5); return _t("Asker sıtmaya ve pusulara yenildi. İmam güçleniyor."); } },
        { t: _t("İmamla anlaş: dağlar onun, sahil bizim"), fx: g2 => { fx.pres(g2, -6); fx.unrest(g2, -0.01); return _t("Anlaşma yazıldı. Muha ve Zebid gümrükleri işliyor; dağlarda hutbe imamın adına okunuyor."); } },
        { t: _t("Uzak bir dert, sonra bakılır"), fx: g2 => { later(g2, "yemen2", 16); return _t("Divan başka işlere döndü. Yemen'den gelen ulaklar kapıda bekliyor."); } },
      ],
    }),
  },
  yemen2: {
    follow: 1,
    sc: g => ({
      bg: "sefer", t: _t("Sana kuşatmada"), who: ["reisul"],
      x: _t("İmam Kasım'ın kabileleri Sana'yı kuşattı. Beylerbeyi son ulağını yolladı: \"Yardım gelmezse kale düşer.\""),
      ch: [
        { t: _t("Son bir yardım: Cidde'den kadırgalar"), cost: 25, chance: 0.5, main: true, fx: (g2, ok) => { if (ok) return _t("Kuşatma kalktı. Yemen bir süre daha devletin."); if (revolt(g2, "yemen", 9000)) logEv(g2, _t("Yemen elden çıktı"), _t("İmam Kasım Sana'ya girdi; Yemen'de hutbe artık Zeydi imam adına."), "savas", ["osm", "reb"]); return _t("Yardım geç kaldı. Sana düştü; Yemen artık imamın."); } },
        { t: _t("Yemen'i bırak"), fx: g2 => { if (revolt(g2, "yemen", 9000)) logEv(g2, _t("Yemen elden çıktı"), _t("İmam Kasım Sana'ya girdi; Yemen'de hutbe artık Zeydi imam adına."), "savas", ["osm", "reb"]); fx.pres(g2, -10); return _t("Beylerbeyi Muha'dan gemiye bindi. Yemen elden çıktı."); } },
      ],
    }),
  },
  // barıştan sonra terhis edilen sekbanlar eşkıya olur
  sekban: {
    ok: g => g.y >= 1600 && !atWar(g, "osm", "hab"), once: 1, w: 2,
    sc: g => ({
      bg: "sefer", t: _t("Terhis edilen sekbanlar"), who: ["yeniceri", "reisul"],
      x: _t("Batı cephesinde barış var; tüfekli sekban bölükleri ulufesiz kaldı. Yirmi bin silahlı adam Anadolu'ya dönüyor. Celali reisleri onları şimdiden çağırıyor.") + "\n\n" + _t("Bir tüfek ve bir at: Anadolu'da bunun adı ya asker ya eşkıyadır."),
      ch: [
        { t: _t("Kale muhafızlarına yaz"), cost: 18, main: true, fx: g2 => { const E = g2.court.cel; if (E) E.g = Math.max(0, E.g - 10); fx.unrest(g2, -0.01); return _t("Sekbanlar kalelerin muhafız defterlerine yazıldı. Ulufe ağır; ama dağlar sakin."); } },
        { t: _t("Şark serhaddine gönder"), fx: g2 => { if (atWar(g2, "osm", "saf")) { fx.mor(g2, 0.06); return _t("Sekbanlar Revan ve Tebriz cephesine yürüdü. Şah Abbas'ın tüfekçilerine karşı tüfek."); } const E = g2.court.cel; if (E) E.g += 6; return _t("Şarkta savaş yok; serhad beyleri sekbanları beslemedi. Yarısı yolda dağıldı."); } },
        { t: _t("Dağıtın, evlerine dönsünler"), fx: g2 => { const E = g2.court.cel; if (E) E.g += 18; fx.unrest(g2, 0.02, 8); return _t("Sekbanlar evlerine dönmedi. Tüfeklerini bir reisin bayrağı altına götürdüler."); } },
      ],
    }),
  },
  // Mısır sipahileri valiyi öldürdü (1604–1609)
  misir: {
    ok: g => g.y >= 1603 && g.owner.kahire === "osm", once: 1, w: 2,
    sc: g => ({
      bg: "divan", t: _t("Mısır'da sipahi isyanı"), who: ["reisul", "kazasker"],
      x: _t("Kahire'de sipahiler köylülerden \"tulba\" denen haracı zorla alıyordu; vali yasaklayınca onu Şubra'da öldürdüler. Mısır'ın altını gelmedi.") + "\n\n" + _t("Mısır'ın hazinesi gelmezse İstanbul'un ekmeği gelmez."),
      ch: [
        { t: _t("Sert bir vali gönder: Kul Kıran"), cost: 12, chance: 0.65, main: true, fx: (g2, ok) => { if (ok) { fx.gold(g2, 20); nizam(g2, 3); return _t("Yeni vali sipahi ağalarını Kahire kalesinde topladı; elebaşları asıldı. Yıllık altın yeniden yolda."); } fx.unrest(g2, 0.03, 8); return _t("Vali Kahire'ye giremedi; sipahiler Nil'i tuttu. Bir yıllık altın kayıp."); } },
        { t: _t("Afv ilan et, tulbayı kaldır, yıllık altını iste"), fx: g2 => { fx.gold(g2, 8); fx.pres(g2, -5); return _t("Sipahiler affedildi ve yıllık altının yarısını yolladı. Mısır'da kimin sözü geçtiği artık belli."); } },
      ],
    }),
  },
  // yeniçeri esnaflaşıyor
  esnaf: {
    ok: g => g.y >= 1598, once: 1, w: 1,
    sc: g => ({
      bg: "sehir", t: _t("Dükkân açan yeniçeri"), who: ["yeniceri", "kazasker"],
      x: _t("Esnaf loncaları divana şikâyete geldi: yeniçeriler çarşıda dükkân açıyor, vergi vermiyor, narha uymuyor. Ocak ağası \"ulufe yetmiyor\" diyor.") + "\n\n" + _t("Kılıç ile terazi aynı elde durur mu?"),
      ch: [
        { t: _t("Yasakla: yeniçeri kışlasına dönsün"), main: true, fx: g2 => { adlK(g2, "esnaf", 6); adlK(g2, "asker", -6); disip(g2, 4); fx.unrest(g2, 0.02, 6); return _t("Ferman okundu. Dükkânlar kapandı; kışlalarda homurtu var. Ama talim meydanı yeniden doldu."); } },
        { t: _t("Göz yum: ulufe yükü hafifler"), fx: g2 => { adlK(g2, "esnaf", -6); adlK(g2, "asker", 5); disip(g2, -7); fx.gold(g2, 8); return _t("Yeniçeri artık hem esnaf hem asker. Hazine rahatladı; sefer meydanı boşaldı."); } },
      ],
    }),
  },
};
let OUR = Object.keys(EV);
// başka dosyalardan olay eklemek için (kaos2.js)
export function addKaos(o) { Object.assign(EV, o); OUR = Object.keys(EV); }
export const KX = { ks, later, reignMo, ulema, adlK, disip, nizam, tr, revolt, halNext, roll, EV: id => EV[id] };
// ------------------------------------------------------------ ay sonu
export function kaosMonth(g, R) {
  if (!g.court || g.player !== "osm" || !R || !R.events) return;
  const S = ks(g), now = monthIdx(g);
  // vadesi gelen sonuçlar
  const due = S.pend.findIndex(x => x.at <= now);
  if (due >= 0) { const x = S.pend.splice(due, 1)[0]; if (EV[x.id]) { R.events.push({ court: EV[x.id].sc(g) }); S.last[x.id] = now; S.next = now + 4; return; } }
  if (now < S.next || (R.events.length > 1)) return;
  const can = OUR.filter(id => { const E = EV[id]; if (E.follow) return false; if (E.once && S.done[id]) return false; if (E.cd && S.last[id] != null && now - S.last[id] < E.cd) return false; try { return E.ok(g); } catch (e) { return false; } });
  if (!can.length || !roll(0.35)) return;
  let tot = can.reduce((t, id) => t + (EV[id].w || 1), 0), r = Math.random() * tot, pick = can[0];
  for (const id of can) { r -= EV[id].w || 1; if (r <= 0) { pick = id; break; } }
  S.done[pick] = 1; S.last[pick] = now; S.next = now + 4 + Math.floor(Math.random() * 5);
  R.events.push({ court: EV[pick].sc(g) });
}
export const KAOS_TEST = { EV, ks, depose };
