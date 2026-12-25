// Eski sırlar (2.26): şehzadelikte çözdüğün her sır, tahtta bir gün geri gelir. Çözdüysen elinde kozu vardır; çözmediysen o iş seni hazırlıksız bulur.
// Kayıt: g.court.sirlar = [çözülen sır adları] (main.js → realmui.js); g.court.sirson = { ad: tahtta nasıl bittiği }.
// Kütahya dolabı: Has Oda'da açılan dolap. Raflarda sırların eşyaları; dokununca hatırası ve tahttaki sonu okunur.
import { _t } from "./i18n.js";
import { TIMED, WHO_NAME, EXTRA_LOOKS, courtFx as fx, T, alivePashas } from "./court.js";
import { ESYA, RESIM } from "./sirduvar.js";
import { clamp, esc } from "./util.js";
import { azHareket, k01, yumusak, has } from "./canli.js";
import { ensureAdl } from "./adalet.js";
import { sound } from "./audio.js";

WHO_NAME.muhurdarak = _t("Mühürdar");
EXTRA_LOOKS.muhurdarak = { ...EXTRA_LOOKS.muhurdar, beard: "#c9c4ba", brow: "#8a857c", age: 68, beardLen: 0.6 };
const niz = (g, v) => { g.court.nizam = clamp((g.court.nizam || 0) + v, 5, 100); };
const fitne = (g, v) => { g.court.plot = Math.max(0, (g.court.plot || 0) + v); };
const adl = (g, k, v) => { const A = ensureAdl(g); if (A) A.mod[k] = clamp((A.mod[k] || 0) + v, -30, 30); };
const divan = (g, v) => alivePashas(g).forEach(p => fx.sad(g, typeof p === "string" ? p : p.id, v));
const sans = (g, k, a = 0.32) => clamp(a + T(g, k) / 200, 0.2, 0.85);

// ad: [yıl, ay, çözülmüşse sahne, çözülmemişse sahne]
const IS = {
  golge: [1575, 9,
    () => ({ bg: "divan", who: ["reisul"], nes: "rulo", t: _t("Dedenin mührüyle bir ferman"), x: _t("Bir bey, Zigetvar'dan kalma bir fermanla üç sancak istiyor. Mühür dedeninki gibi. Gerçeği senin cebinde."), ch: [
      { t: _t("Mührü cebinden çıkar, yan yana koy"), main: true, fx: g => { niz(g, 4); fx.gold(g, 6); return _t("Fermandaki mühürde bir çizgi eksik. Bey sahte kâğıdı yuttu, muhafızlar kalanını aldı."); } },
      { t: _t("Bir şey deme, adamı izlet"), fx: g => { fitne(g, -2); return _t("Bey üç gece sonra aynı kapıya gitti. Kapının ardındakiler artık zindanda."); } }] }),
    g => ({ bg: "divan", who: ["reisul"], nes: "rulo", t: _t("Dedenin mührüyle bir ferman"), x: _t("Bir bey, Zigetvar'dan kalma bir fermanla üç sancak istiyor. Mühür dedeninki gibi. Gerçeği yıllardır kayıp."), ch: [
      { t: _t("Mumu yaklaştır, mührü incele"), main: true, chance: sans(g, "gozlem"), fx: (g, ok) => { if (ok) { niz(g, 3); return _t("Balmumu daha bir haftalık. Bey kapıda yakalandı."); } niz(g, -3); return _t("Kusur bulamadın. Bey üç sancağa oturdu; bir ay sonra ikinci ferman geldi."); } },
      { t: _t("Sancak yerine kese ver"), cost: 10, fx: g => { niz(g, -1); return _t("Bey keseyi tartıp gitti. Aynı mühürle iki kâğıt daha basıldı."); } }] })],
  ayna: [1576, 4,
    () => ({ bg: "gece", who: ["hekim"], nes: "zincir", t: _t("Siyah taşlı yüzük"), x: _t("Yeni şerbetçinin parmağında siyah taşlı bir yüzük var. Kütahya hamamını hatırladın."), ch: [
      { t: _t("Şerbeti ona içir"), main: true, fx: g => { fitne(g, -2); fx.pres(g, 2); return _t("Şerbetçi bardağı düşürdü, dizleri de ardından. Yüzüğün taşı kapakmış."); } },
      { t: _t("Yüzüğü iste"), fx: g => { niz(g, 3); return _t("Taşın altından beyaz toz döküldü. Hekimbaşı kapıyı kilitledi."); } }] }),
    g => ({ bg: "gece", who: ["hekim"], nes: "zincir", t: _t("Şerbet acı geldi"), x: _t("İlk yudumda dilin uyuştu. Şerbetçi kapıya bakıyor. Hekimbaşı koşarak geliyor."), ch: [
      { t: _t("Tuzlu suyu iç, dayan"), main: true, chance: sans(g, "dayaniklilik", 0.45), fx: (g, ok) => { if (ok) { fx.pres(g, 2); return _t("Sabaha ayaktaydın. Şerbetçinin yatağında siyah taşlı bir yüzük bulundu."); } niz(g, -4); return _t("On gün yataktan kalkamadın. Şerbetçi o gece kayboldu."); } },
      { t: _t("Kapıları kapattır"), fx: g => { fitne(g, 1); return _t("Şerbetçi mutfak bacasından kaçtı. Geriye boş bir yüzük yuvası kaldı."); } }] })],
  sahin: [1577, 6,
    () => ({ bg: "sehir", who: ["bostanci"], nes: "mektup", t: _t("Damda bir kuzgun"), x: _t("Bostancılar damda ayağı mektuplu bir kuzgun gördü. Bu oyunu biliyorsun."), ch: [
      { t: _t("Şahini bırak"), main: true, fx: g => { fitne(g, -2); fx.pres(g, 2); return _t("Şahin iki turda indirdi. Mektup Viyana'ya yazılmış; şifresi Kütahya'dakiyle aynı."); } },
      { t: _t("Mektubu değiştir, kuzgunu sal"), fx: g => { fx.rel(g, "hab", 4); fx.mor(g, 0.05); return _t("Viyana artık senin yazdırdığın haberleri okuyor."); } }] }),
    g => ({ bg: "sehir", who: ["bostanci"], nes: "mektup", t: _t("Damda bir kuzgun"), x: _t("Üç gündür aynı kuzgun aynı damdan havalanıyor. Ayağında bir şey parlıyor."), ch: [
      { t: _t("Okla indir"), main: true, chance: sans(g, "sabir"), fx: (g, ok) => { if (ok) { fitne(g, -1); return _t("Ok kanadı sıyırdı, mektup düştü. Her günün tek tek yazılmış."); } fx.rel(g, "hab", -5); return _t("Ok boşa gitti. Bir ay sonra Viyana, Divan'da konuştuklarını biliyordu."); } },
      { t: _t("Bütün güvercinlikleri kapattır"), fx: g => { adl(g, "reaya", -2); return _t("Mahalleli kuşlarını ağlayarak saldı. Kuzgun ertesi gün yine oradaydı."); } }] })],
  sandik: [1578, 3,
    () => ({ bg: "gece", who: ["kizlaragasi"], nes: "sandik", t: _t("Hürrem'in odası açıldı"), x: _t("Eski dairede duvara gömülü bir dolap bulundu. Kilidi yok; yalnız ayna biçiminde bir oyuk var."), ch: [
      { t: _t("Aynayı oyuğa yerleştir"), main: true, fx: g => { fx.gold(g, 12); fx.pres(g, 2); return _t("Dolap iç çekerek açıldı. Keselerin üstünde bir not: \"Oturduysan, harca.\""); } },
      { t: _t("Kapalı kalsın"), fx: g => { niz(g, 2); return _t("Oyuğu ördürdün. Bazı kapıları bilmek yeter."); } }] }),
    () => ({ bg: "gece", who: ["kizlaragasi"], nes: "sandik", t: _t("Hürrem'in odası açıldı"), x: _t("Eski dairede duvara gömülü bir dolap bulundu. Kilidi yok; yalnız ayna biçiminde bir oyuk var. Ayna kimde, bilen yok."), ch: [
      { t: _t("Duvarı kırdır"), main: true, chance: 0.4, fx: (g, ok) => { if (ok) { fx.gold(g, 5); return _t("Keselerin yarısı molozun altından çıktı."); } niz(g, -1); return _t("Duvarla birlikte içindeki de toz oldu. Yalnız bir taç resmi kaldı."); } },
      { t: _t("Oyuğu ört"), fx: () => _t("Ağa oyuğun önüne bir halı astı. Halı bazı geceler kıpırdıyor.") }] })],
  takip: [1579, 9,
    () => ({ bg: "sehir", who: ["ncocuk"], nes: "somun", t: _t("Kapıda on iki delikanlı"), x: _t("Bir zamanlar gece pide taşınan yetimler büyümüş. Seni sormaya gelmişler; ellerinde bir pide."), ch: [
      { t: _t("Saraya al, hepsine iş ver"), main: true, fx: g => { fitne(g, -2); adl(g, "reaya", 4); return _t("On iki çift göz artık senin için bakıyor. Mutfağa yabancı giremez."); } },
      { t: _t("Pideyi bölüş, yollarına gönder"), fx: g => { fx.pres(g, 4); return _t("Pideyi kapıda birlikte yediniz. Çarşı bir hafta bunu anlattı."); } }] }),
    () => ({ bg: "sehir", who: ["ncocuk"], nes: "somun", t: _t("Fırınlar yağmalandı"), x: _t("Şehirde aç yetimler gece ekmek kaçırıyor. Başlarındaki delikanlı Kütahya ağzıyla konuşuyor."), ch: [
      { t: _t("Yetimhane kur"), main: true, cost: 14, fx: g => { adl(g, "reaya", 5); return _t("Kapıya ilk gün kırk çocuk geldi. Fırınlar sustu."); } },
      { t: _t("Gece bekçisini çoğalt"), fx: g => { adl(g, "reaya", -4); adl(g, "esnaf", 2); return _t("Fırınlar korunuyor. Çocuklar artık gündüz çalıyor."); } }] })],
  dehliz: [1580, 2,
    () => ({ bg: "gece", who: ["dervis"], nes: "fener", t: _t("Derviş geri döndü"), x: _t("Meşaleli derviş sarayın mahzeninde bekliyor. Elinde açmadığı o kapının anahtarı var."), ch: [
      { t: _t("Kapıyı birlikte açın"), main: true, fx: g => { fx.pres(g, 3); fx.gold(g, 6); return _t("Ardında Haliç'e inen bir yol ve eski bir hazine sandığı var. Kaçış yolunu yalnız sen biliyorsun."); } },
      { t: _t("Anahtarı al, kapıyı ördür"), fx: g => { fitne(g, -2); niz(g, 2); return _t("Son tuğla konurken arkadan biri kapıyı yokladı. Geç kalmıştı."); } }] }),
    g => ({ bg: "gece", who: ["bostanci"], nes: "fener", t: _t("Döşemenin altında ayak sesi"), x: _t("Gece yarısı mahzenden sesler geliyor. Kimsenin bilmediği bir yol sarayın altına çıkıyor."), ch: [
      { t: _t("Kılıcını al, kendin in"), main: true, chance: sans(g, "cesaret"), fx: (g, ok) => { if (ok) { fx.pres(g, 4); fitne(g, -1); return _t("Üç gölge meşaleyi görünce kaçtı. Yolun ağzı o gece örüldü."); } fx.pres(g, -3); return _t("Karanlıkta biri kaftanını kesti. Ertesi gün şehirde o kumaş parçası satılıyordu."); } },
      { t: _t("Muhafızları yolla"), cost: 6, fx: g => { niz(g, 1); return _t("Muhafızlar boş bir tünel ve sıcak bir mum buldu."); } }] })],
  kuyu: [1581, 3,
    () => ({ bg: "gece", who: ["casus"], nes: "rulo", t: _t("Yeni bir liste"), x: _t("Kapının altından bir kâğıt süzüldü. Altı isim. El yazısı kuyudaki listeyle aynı; bu kez ilk isim senin."), ch: [
      { t: _t("Kalan beşini bu gece saraya al"), main: true, fx: g => { fitne(g, -3); divan(g, 4); return _t("Beş kişi aynı sofrada sabahladı. Kimse öldürülemedi; hepsi sana borçlu."); } },
      { t: _t("Listeyi Divan'da oku"), fx: g => { fx.pres(g, 3); niz(g, 2); return _t("Altıncı ismi okurken bir kâtibin kalemi düştü. Muhafızlar kalemi değil, kâtibi kaldırdı."); } }] }),
    () => ({ bg: "gece", who: ["casus"], nes: "rulo", t: _t("Altı isimlik liste"), x: _t("Bir kuyudan çıkan liste önüne geldi. Beş isim çizili. Altıncısı sensin."), ch: [
      { t: _t("Kapındaki muhafızı ikiye katla"), main: true, cost: 9, fx: g => { niz(g, 1); return _t("O gece pencerede bir gölge durdu, saydı ve gitti."); } },
      { t: _t("Listeyi yak"), fx: g => { fitne(g, 2); return _t("Kâğıt yandı. Yazan hâlâ yazıyor."); } }] })],
  gok: [1582, 6,
    () => ({ bg: "gece", who: ["muneccim"], nes: "harita", t: _t("Aynı yıldız yeniden kaydı"), x: _t("Müneccimbaşı titriyor: \"Boşalacak bir taht.\" Bu yıldıznameyi sen önce okumuştun."), ch: [
      { t: _t("Kendi yıldıznameni göster"), main: true, fx: g => { fx.pres(g, 4); return _t("İki haritayı üst üste koydun. Yıldız senin değil, komşunun tahtını gösteriyor."); } },
      { t: _t("Haberi şehre sen yay"), fx: g => { fx.unrest(g, -0.04); return _t("Söylenti çıkmadan cevabı çıktı. Kahveler rahat uyudu."); } }] }),
    () => ({ bg: "gece", who: ["muneccim"], nes: "harita", t: _t("Yıldız kaydı"), x: _t("Müneccimbaşı titriyor: \"Boşalacak bir taht.\" Haber kapıdan çıkmış bile."), ch: [
      { t: _t("Halkın önüne çık"), main: true, fx: g => { fx.unrest(g, 0.01); fx.pres(g, 1); return _t("Seni görenler sustu, görmeyenler konuşmaya devam etti."); } },
      { t: _t("Sadaka dağıt"), cost: 8, fx: g => { fx.unrest(g, -0.03); return _t("Aç karın yıldıza bakmaz. Üç günde unutuldu."); } }] })],
  kukla: [1583, 5,
    () => ({ bg: "sehir", who: ["cavus"], nes: "kitap", t: _t("Edirne'de ikinci bir sen"), x: _t("Edirne'de biri senin yüzünle halkı selamlıyor. Bacakları biraz geç geliyor. Kuklaları iyi tanırsın."), ch: [
      { t: _t("Çavuşa bir makas ver"), main: true, fx: g => { fx.pres(g, 5); return _t("Çavuş balkonun üstüne tek makas attı. İkinci sen meydana yığıldı; halk gülmekten kırıldı."); } },
      { t: _t("Kuklayı getirt, sakla"), fx: g => { fitne(g, -1); niz(g, 2); return _t("Artık aynı akşam iki yerde görünebiliyorsun. Casuslar deliriyor."); } }] }),
    g => ({ bg: "sehir", who: ["cavus"], nes: "kitap", t: _t("Edirne'de ikinci bir sen"), x: _t("Edirne'de biri senin yüzünle vergi topluyor. Halk eteğini öpüyor."), ch: [
      { t: _t("Edirne'ye at sür"), main: true, chance: sans(g, "binicilik"), fx: (g, ok) => { if (ok) { fx.pres(g, 4); return _t("Aynı balkona çıktın. Yanındaki sen, yüzünü sana çevirirken durdu: ipleri kesilmişti."); } fx.gold(g, -8); return _t("Vardığında balkon boştu. Akçe de öyle."); } },
      { t: _t("Tellal çıkar: o ben değilim"), fx: g => { fx.pres(g, -3); return _t("Edirne'de aynı gün ikinci bir tellal çıktı. Aynı sözü söyledi."); } }] })],
  kurt: [1584, 1,
    () => ({ bg: "sefer", who: ["koylu"], nes: "gerdanlik", t: _t("Kar tuttu, kurtlar indi"), x: _t("Trakya'da sürüler köyleri sardı. Köylüler başlarında ak bir kurt gördüklerini söylüyor. Tasması sende."), ch: [
      { t: _t("Tasmayı al, geçide çık"), main: true, fx: g => { fx.pres(g, 4); adl(g, "reaya", 4); return _t("Ak Kurt tasmayı kokladı, döndü. Sürü ardından dağa çekildi."); } },
      { t: _t("Köylere et yolla"), cost: 6, fx: g => { adl(g, "reaya", 3); return _t("Sürüler doydu, köyler uyudu. Sabah karda tek bir iz senin kapına geliyordu."); } }] }),
    () => ({ bg: "sefer", who: ["koylu"], nes: "fener", t: _t("Kar tuttu, kurtlar indi"), x: _t("Trakya'da sürüler köyleri sardı. Köylüler başlarında ak bir kurt gördüklerini söylüyor."), ch: [
      { t: _t("Avcı yolla"), main: true, cost: 9, fx: g => { adl(g, "reaya", 2); return _t("Avcılar on postla döndü. Hiçbiri ak değil."); } },
      { t: _t("Bahara kadar dayansınlar"), fx: g => { adl(g, "reaya", -4); return _t("Üç köy boşaldı. Şehre inenler kurdu değil seni anlatıyor."); } }] })],
  gozcu: [1585, 3,
    () => ({ bg: "gece", who: ["nihtiyar"], nes: "cevher", t: _t("Demir baykuş kanat çırptı"), x: _t("Rafta yıllardır susan demir baykuş gece döndü ve Tophane'yi gösterdi. Yakub Usta kapıda: \"Çarklarım orada.\""), ch: [
      { t: _t("Tophane'yi bastır"), main: true, fx: g => { fx.mor(g, 0.08); fitne(g, -2); return _t("Kırk çark ve yarım bir demir kol bulundu. Yakub Usta çarkları toplara taktı."); } },
      { t: _t("Baykuşu damına koy"), fx: g => { niz(g, 3); return _t("Baykuş her gece bir kez dönüyor. Döndüğü mahallede o gece hırsız çıkmıyor."); } }] }),
    () => ({ bg: "gece", who: ["nihtiyar"], nes: "cevher", t: _t("Saat gece on üçü vurdu"), x: _t("Kulenin saati olmayan bir saati vurdu. Aynı anda Tophane'nin kapısı içeriden açıldı."), ch: [
      { t: _t("Usta tut, saati söktür"), main: true, cost: 8, fx: g => { niz(g, 1); return _t("İçinden kırk çark eksik çıktı. Saat sustu; Tophane'de barut da eksik."); } },
      { t: _t("Duymazdan gel"), fx: g => { fitne(g, 1); fx.mor(g, -0.04); return _t("Ertesi gece on dört kez vurdu."); } }] })],
  zirh: [1586, 4,
    () => ({ bg: "gece", who: ["yeniceri"], nes: "zincir", t: _t("Silah salonunda bir nöbetçi eksik"), x: _t("Yeniçeri ağası sayıyor: dün on iki zırh vardı, bugün on bir. Boş zırhın nasıl yürüdüğünü bilirsin."), ch: [
      { t: _t("Bütün miğferleri kaldırt"), main: true, fx: g => { fitne(g, -2); fx.mor(g, 0.06); return _t("Yedinci miğferin altından iki göz baktı. Kılıç kaçakçısı, zırhıyla birlikte zindana indi."); } },
      { t: _t("Zırhı kapına nöbetçi dik"), fx: g => { fx.pres(g, 3); return _t("Elçiler kapındaki zırhın nefes aldığına yemin ediyor. Kimse sormaya cesaret edemiyor."); } }] }),
    () => ({ bg: "gece", who: ["yeniceri"], nes: "zincir", t: _t("Silah salonu boşalmış"), x: _t("Yeniçeri ağası sayıyor: yüz kılıç eksik. Kapı kilitli, kilit sağlam."), ch: [
      { t: _t("Yenilerini dövdür"), main: true, cost: 12, fx: g => { fx.mor(g, 0.03); return _t("Demirciler kırk gece çekiç salladı. Eskiler bir yerde birini bekliyor."); } },
      { t: _t("Nöbetçileri değiştir"), fx: g => { fx.mor(g, -0.06); fitne(g, 1); return _t("Yeni nöbetçiler ilk gece bir zırhın el salladığını yazdı. Ertesi gün sustular."); } }] })],
  buz: [1587, 1,
    () => ({ bg: "gece", who: ["darpemin"], nes: "sikke", t: _t("Haliç dondu"), x: _t("Buzun altında bir ışık geziyor. Darphane emini de fısıldıyor: çarşıda sahte sultani var. Kalıbı sen çıkarmıştın."), ch: [
      { t: _t("Kalıbı emine ver"), main: true, fx: g => { fx.gold(g, 9); niz(g, 3); return _t("Aynı usta, aynı çizik. Dökümhane buzun altındaki kayıkhanedeymiş; akçesi hazineye girdi."); } },
      { t: _t("Işığı kendin izle"), fx: g => { fx.pres(g, 4); return _t("Buzun üstünde yürüdün, ışık altında yürüdü. Kıyıda ikiniz de durdunuz. Sönen o oldu."); } }] }),
    () => ({ bg: "gece", who: ["darpemin"], nes: "sikke", t: _t("Haliç dondu, akçe bozuldu"), x: _t("Darphane emini iki sultani uzatıyor: biri sahte, ayıramıyor. Çarşı akçeyi dişleyerek alıyor."), ch: [
      { t: _t("Bütün akçeyi toplat, yeniden bas"), main: true, cost: 15, fx: g => { adl(g, "esnaf", 4); niz(g, 2); return _t("Darphane bacası kırk gün tüttü. Çarşı artık dişini kullanmıyor."); } },
      { t: _t("Sahte akçeyi yasakla"), fx: g => { adl(g, "esnaf", -4); return _t("Kimse hangisinin sahte olduğunu bilmediği için herkes hepsini reddetti."); } }] })],
  muhurdar: [1588, 2,
    () => ({ bg: "gece", who: ["muhurdarak"], nes: "mektup", t: _t("Mühürdar son kez geldi"), x: _t("Kılıcı yok, elinde bir ömürlük isim listesi var. \"Beni yendin, sonra taht seni yendi\" diyor."), ch: [
      { t: _t("Listeyi al, onu bağışla"), main: true, fx: g => { fitne(g, -4); niz(g, 4); return _t("Listede kırk isim var; otuz dokuzu artık sana çalışıyor. Kırkıncısı onunkiydi."); } },
      { t: _t("Yanına al, mührü ona ver"), fx: g => { fx.pres(g, 3); divan(g, -4); g.court.muhurdar = 1; fitne(g, -5); return _t("Paşalar bir hafta konuşmadı. O haftadan sonra sarayda fısıltı da kalmadı."); } },
      { t: _t("Zindana indir"), fx: g => { niz(g, 2); return _t("Kapı kapanırken gülümsedi. Sabah hücre boştu; zincir kilitliydi."); } }] }),
    g => ({ bg: "gece", who: ["muhurdarak"], nes: "mektup", t: _t("Odanda biri var"), x: _t("Karanlıkta siyah taşlı bir yüzük parlıyor. \"Kütahya'da duvarı bitirmedin. Ben bitirdim.\""), ch: [
      { t: _t("Mumu yak, yüzüne bak"), main: true, chance: sans(g, "cesaret"), fx: (g, ok) => { if (ok) { fx.pres(g, 5); fitne(g, -3); return _t("Işık yüzüne vurunca çözüldü: her sabah mührünü taşıyan adam. Muhafızlar kapıdaydı."); } niz(g, -5); fitne(g, 2); return _t("Mum yandığında oda boştu. Mührün de yoktu."); } },
      { t: _t("Ne istediğini sor"), cost: 18, fx: g => { niz(g, -1); return _t("Fiyatını söyledi. Ödedin. Yüzük bir daha görünmedi; ama her kış aynı gün masana boş bir kâğıt konuyor."); } }] })],
};
const AD = Object.keys(IS), cozuldu = (g, ad) => (g.court.sirlar || []).includes(ad);
const yaz = (ad, f) => (g, ok) => { const s = f(g, ok); (g.court.sirson || (g.court.sirson = {}))[ad] = s; return s; };
for (const ad of AD) {
  const [y, m, A, B] = IS[ad];
  TIMED.push({ id: "sir_" + ad, y, m, ok: g => !!(g.court && g.court.sehzade && g.court.sirlar), sc: g => { const s = (cozuldu(g, ad) ? A : B)(g); return { ...s, ch: s.ch.map(c => ({ ...c, fx: yaz(ad, c.fx) })) }; } });
}

// ---------------------------------------------------------------- Kütahya dolabı
const CSS = `#esd{position:fixed;inset:0;z-index:2147480440;background:#0c0606;color:#F4E7CC;font-family:var(--serif);overflow:hidden;outline:none;touch-action:manipulation}#esd canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
#esd .esd-y{position:absolute;left:14px;right:14px;bottom:max(12px,env(safe-area-inset-bottom));margin:0 auto;max-width:620px;padding:9px 14px;border-radius:14px;background:rgba(14,6,8,.86);border:1px solid rgba(230,190,110,.4);text-align:center;font-size:clamp(15px,2.3vw,18px);line-height:1.3;text-wrap:balance;pointer-events:none}#esd .esd-y b{display:block;color:#ffd98a;font-size:1.08em}#esd .esd-y i{display:block;color:#d9b9a0;font-size:.92em}
#esd .esd-k{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));min-width:48px;min-height:48px;border-radius:50%;background:rgba(20,10,12,.8);color:#f0d8a0;border:1px solid rgba(230,190,110,.5);font:700 20px var(--serif);cursor:pointer}#esd .esd-r{position:absolute;padding:0;background:none;border:0;cursor:pointer}#esd button:focus-visible{outline:3px solid #ffe2a6;outline-offset:-3px;border-radius:10px}`;
const TAU = Math.PI * 2;
let cur = null;
export const dolapOn = () => !!cur;
export function dolapKapat() { if (!cur) return; const m = cur; cur = null; cancelAnimationFrame(m.raf); removeEventListener("keydown", m.kd, true); m.kok.remove(); if (m.don) m.don(); }
export function dolapAc(g, don) {
  dolapKapat(); const kok = document.createElement("div"), me = cur = { kok, don, sec: null }, az = azHareket(); kok.id = "esd"; kok.tabIndex = -1; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Kütahya dolabı"));
  const L = AD.filter(a => a !== "muhurdar").map(ad => { const e = ESYA.find(q => q.id === ad); return { ad, e, a: cozuldu(g, ad), son: (g.court.sirson || {})[ad] }; }), say = L.filter(q => q.a).length;
  kok.innerHTML = `<style>${CSS}</style><canvas></canvas><div class="esd-y" role="status"><b>${esc(_t("Kütahya dolabı"))} · ${say}/${L.length}</b>${esc(say ? _t("Çözdüğün sırların eşyaları. Birine dokun.") : _t("Raflar boş. Çözülmeyen sırlar bir gün tahta gelir."))}</div>${L.map((q, i) => `<button type="button" class="esd-r" data-i="${i}" aria-label="${esc(q.a ? q.e.ad() : _t("Çözülmemiş sır"))}"></button>`).join("")}<button type="button" class="esd-k" aria-label="${esc(_t("Kapat"))}">✕</button>`;
  document.body.appendChild(kok); const cv = kok.querySelector("canvas"), yz = kok.querySelector(".esd-y"), B = [...kok.querySelectorAll(".esd-r")]; let W = 0, H = 0, zem = null, t0 = performance.now(), Y = [];
  kok.querySelector(".esd-k").onclick = dolapKapat; me.kd = e => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); dolapKapat(); } }; addEventListener("keydown", me.kd, true);
  B.forEach((b, i) => b.onclick = () => { const q = L[i]; me.sec = i; me.sT = performance.now(); sound(q.a ? "kos" : "wood"); yz.innerHTML = q.a ? `<b>${esc(q.e.ad())}</b>${esc(q.e.ne())}${q.son ? `<i>${esc(q.son)}</i>` : ""}` : `<b>${esc(_t("Çözülmemiş sır"))}</b>${esc(q.son || _t("Bu raf boş. Kütahya'da yarım kaldı."))}`; });
  const kur = (w, h, d) => {   // dolap: ceviz çerçeve, kemerli gözler
    W = w; H = h; const yat = w > h, sut = yat ? 7 : 3, sat = Math.ceil(L.length / sut), alt = 104, x0 = yat ? Math.max(18, w * 0.05) : 16, x1 = w - (yat ? Math.max(66, w * 0.05) : 16), y0 = yat ? 16 : 66, y1 = h - alt, gw = (x1 - x0) / sut, gh = (y1 - y0) / sat;
    Y = L.map((_, i) => { const r = Math.floor(i / sut), n = Math.min(sut, L.length - r * sut), k = i % sut; return [x0 + (x1 - x0 - n * gw) / 2 + k * gw, y0 + r * gh, gw, gh]; });
    B.forEach((b, i) => { const [x, y, a, c] = Y[i]; b.style.cssText = `left:${x}px;top:${y}px;width:${a}px;height:${c}px`; });
    zem = document.createElement("canvas"); zem.width = w * d; zem.height = h * d; const c = zem.getContext("2d"); c.scale(d, d); const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, "#5a2c16"); G.addColorStop(1, "#2c130a"); c.fillStyle = G; c.fillRect(0, 0, w, h);
    c.strokeStyle = "rgba(20,8,4,.35)"; c.lineWidth = 1.2; for (let i = 0; i < 46; i++) { const y = has(i) * h, q = has(i + 50) * 12; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + q, w * 0.6, y - q, w, y + q * 0.4); c.stroke(); }
    L.forEach((q, i) => { const [x, y, a, b] = Y[i], m = 6, X = x + m, V = y + m, A = a - m * 2, C = b - m * 2; const yol = o => { c.beginPath(); c.moveTo(X - o, V + C + o); c.lineTo(X - o, V + C * 0.36); c.quadraticCurveTo(X + A * 0.12, V + C * 0.06 - o, X + A / 2, V - o); c.quadraticCurveTo(X + A * 0.88, V + C * 0.06 - o, X + A + o, V + C * 0.36); c.lineTo(X + A + o, V + C + o); c.closePath(); };
      yol(3); c.fillStyle = "#b98a3e"; c.fill(); yol(0); const g2 = c.createRadialGradient(X + A / 2, V + C * 0.5, 4, X + A / 2, V + C * 0.5, Math.max(A, C) * 0.75); if (q.a) { g2.addColorStop(0, "#7a2c26"); g2.addColorStop(1, "#2a0c10"); } else { g2.addColorStop(0, "#241414"); g2.addColorStop(1, "#0e0708"); } c.fillStyle = g2; c.fill();
      c.fillStyle = "#8a5426"; c.fillRect(X, V + C - 7, A, 7); c.fillStyle = "rgba(255,226,160,.35)"; c.fillRect(X, V + C - 7, A, 1.5); });
  };
  const kare = now => {
    if (cur !== me) return; me.raf = requestAnimationFrame(kare); const r = kok.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), t = (now - t0) / 1000; if (r.width < 2) return;
    if (W !== r.width || H !== r.height || !zem) { cv.width = r.width * d; cv.height = r.height * d; kur(r.width, r.height, d); }
    const c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.drawImage(zem, 0, 0, W, H);
    L.forEach((q, i) => { const [x, y, a, b] = Y[i], s = Math.min(a, b) * 0.33, u = me.sec === i ? k01((now - me.sT) / 260) : 0, X = x + a / 2, V = y + b * 0.54;
      if (me.sec === i) { const G = c.createRadialGradient(X, V, 2, X, V, s * 1.9); G.addColorStop(0, `rgba(255,200,110,${0.5 * u})`); G.addColorStop(1, "rgba(255,200,110,0)"); c.fillStyle = G; c.fillRect(X - s * 2, V - s * 2, s * 4, s * 4); }
      c.save(); if (q.a) { c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(X, y + b - 13, s * 0.75, 4, 0, 0, TAU); c.fill(); c.translate(X, V + (az ? 0 : Math.sin(t * 1.3 + i) * 1.6) - yumusak(u) * 4); const k = s * (1 + 0.16 * yumusak(u)); c.scale(k, k); RESIM[q.ad](c, t + i); }
      else { c.fillStyle = `rgba(220,180,120,${0.3 + 0.3 * u})`; c.font = `700 ${s * 1.1}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", X, V); }
      c.restore(); });
    const k = az ? 1 : k01(t / 0.9); if (k < 1) { const e = yumusak(k), kw = W / 2 * (1 - e); for (const yan of [0, 1]) { const x = yan ? W - kw : 0; c.fillStyle = "#4a2210"; c.fillRect(x, 0, kw, H); c.strokeStyle = "#c99a4e"; c.lineWidth = 3; c.strokeRect(x + kw * 0.12, H * 0.08, kw * 0.76, H * 0.84); c.fillStyle = "#e3b54a"; c.beginPath(); c.ellipse(yan ? x + kw * 0.06 : x + kw * 0.94, H / 2, 4 * (1 - e) + 1, 9, 0, 0, TAU); c.fill(); } }
  };
  sound("kapi"); kok.focus(); me.raf = requestAnimationFrame(kare);
}
