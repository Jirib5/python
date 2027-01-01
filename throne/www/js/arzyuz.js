// Eyaletten gelen toplu arzuhalin sekiz başka yüzü (2.28): aynı şikâyet art arda aynı sahneyle gelmesin. Dokuzuncusu eyalet.js'teki müfettişli eski sahne.
//  arzYuz(g, x, nm): x = g.court.ey.e[id]; x.k = { duz, gel, sik, bag }, x.sk = biriken şikâyet
import { _t } from "./i18n.js";
import { clamp } from "./util.js";
import { courtFx as fx, T } from "./court.js";
import { ensureAdl } from "./adalet.js";

const adl = (g, k, v) => { const A = ensureAdl(g); if (A) A.mod[k] = clamp((A.mod[k] || 0) + v, -30, 30); };
const ek = (x, o, sk = 0) => { for (const k in o) x.k[k] = clamp(x.k[k] + o[k], 0, 100); x.sk = Math.round(x.sk * sk); };
const sans = (g, k, a = 0.35) => clamp(a + T(g, k) / 200, 0.2, 0.88);

export const ARZ = [
  (g, x, nm) => ({ t: _t`${nm}: su kavgası`, who: ["kihtiyar"], nes: "cesme", x: _t("İki köy aynı dereye kazma kürekle indi. Vali kendi değirmeni için suyu kapatmış."), ch: [
    { t: _t("Valinin değirmenini yıktır"), main: true, fx: g => { ek(x, { sik: -16, bag: -7 }); adl(g, "reaya", 3); return _t("Set yıkıldı, su iki köye birden yürüdü. Vali o gün kuru ekmek yedi."); } },
    { t: _t("Suyu güne böl: bir gün biri, bir gün öteki"), chance: sans(g, "sabir"), fx: (g, ok) => { if (ok) { ek(x, { duz: 9, sik: -6 }); return _t("Dere başına bir taş dikildi, üstüne günler kazındı. Kazmalar tarlaya döndü."); } ek(x, { duz: -4 }, 0.4); return _t("İlk cuma iki köy de günün kendisinin olduğunu söyledi."); } },
    { t: _t("Vali baksın"), fx: () => { ek(x, { sik: 5, bag: 4 }, 0.5); return _t("Vali baktı: değirmen dönüyor, dere kuru."); } }] }),
  (g, x, nm) => ({ t: _t`${nm}: çekirge indi`, who: ["kihtiyar"], nes: "rulo", x: _t("İhtiyarlar bir torba getirdi. İçinde başak yok, çekirge var. Tohumluk da gitmiş."), ch: [
    { t: _t("Tohum yolla"), main: true, cost: 7, fx: g => { ek(x, { gel: 7, duz: 5 }); adl(g, "reaya", 3); return _t("Kırk araba tohum güz gelmeden yetişti. Arabaları köyün çocukları karşıladı."); } },
    { t: _t("Bu yıl öşür alma"), fx: g => { ek(x, { gel: -8, bag: 3, sik: -10 }); adl(g, "reaya", 4); return _t("Tahsildar boş çuvalla döndü. Köyde ilk kez arkasından el salladılar."); } },
    { t: _t("Çekirgeyi okkayla satın al"), cost: 4, fx: g => { ek(x, { gel: 3, duz: 3 }); fx.pres(g, 2); return _t("Çocuklar bir haftada üç yüz okka çekirge topladı. Kâtipler bunu hangi deftere yazacağını bilemiyor."); } }] }),
  (g, x, nm) => ({ t: _t`${nm}: yıkılan köprü`, who: ["kihtiyar", "mimar"], nes: "harita", x: _t("Sel köprüyü aldı. Pazar bir kıyıda, köyler öteki kıyıda kaldı. İhtiyarlar üç gün dolanıp gelmiş."), ch: [
    { t: _t("Taş köprü yaptır"), main: true, cost: 10, fx: g => { ek(x, { gel: 8, duz: 8 }); fx.pres(g, 1); return _t("Beş gözlü köprü bir yazda bitti. Kervanlar yolunu ona göre değiştirdi."); } },
    { t: _t("Şimdilik sal kurulsun"), cost: 2, fx: () => { ek(x, { gel: 2, duz: 2 }, 0.3); return _t("Sal günde altı kez gidip geliyor. Eşekler hâlâ binmek istemiyor."); } },
    { t: _t("Taşı köylü taşısın, ustayı sen yolla"), chance: sans(g, "ikna"), fx: (g, ok) => { if (ok) { ek(x, { gel: 6, duz: 5 }); return _t("Her ev bir taş getirdi. Köprünün her taşında bir isim var."); } ek(x, { sik: 6 }, 0.6); return _t("Ustalar geldi, taş gelmedi. Hasat zamanıydı."); } }] }),
  (g, x, nm) => ({ t: _t`${nm}: evlerde asker`, who: ["kdul", "yeniceri"], nes: "somun", x: _t("Sipahiler aylardır köylünün evinde yatıyor. Ocak onların, yorgan onların, tavuk da artık yok."), ch: [
    { t: _t("Askeri ordugâha çıkar"), main: true, fx: g => { ek(x, { sik: -16 }); fx.mor(g, -0.03); adl(g, "reaya", 4); adl(g, "asker", -2); return _t("Çadırlar köyün dışına kuruldu. Köyde o gece ilk kez kapılar içeriden sürgülendi."); } },
    { t: _t("Yediklerinin parasını öde"), cost: 6, fx: g => { ek(x, { sik: -8, duz: 3 }); adl(g, "reaya", 3); return _t("Kâtip kapı kapı gezip tavuk saydı. Bir köyde kırk hanede dört yüz tavuk çıktı."); } },
    { t: _t("Biraz daha idare etsinler"), fx: g => { ek(x, { sik: 6, duz: -4 }, 0.6); fx.mor(g, 0.02); return _t("İki ay sonra üç köyün gençleri dağa çıkmıştı."); } }] }),
  (g, x, nm) => ({ t: _t`${nm}: baca vergisi`, who: ["kihtiyar"], nes: "sikke", x: _t("Vali tüten her bacadan akçe alıyor. Köylü ocağını söndürmüş, çorbayı soğuk içiyor."), ch: [
    { t: _t("Vergiyi kaldır, alınanı geri ver"), main: true, fx: g => { ek(x, { sik: -18, gel: -4, bag: -4 }); adl(g, "reaya", 4); return _t("O akşam bütün eyalet tüttü. Dumanı üç konak öteden görenler yangın sandı."); } },
    { t: _t("Aynı vergiyi valinin konağından al"), fx: g => { ek(x, { sik: -10, bag: -10 }); fx.pres(g, 2); return _t("Konağın kırk iki bacası var. Vali ertesi sabah verginin haksız olduğuna karar verdi."); } },
    { t: _t("Defterine yaz, yarısı hazineye gelsin"), fx: g => { ek(x, { sik: 8, gel: 5 }, 0.6); fx.gold(g, 5); adl(g, "reaya", -4); return _t("Hazine biraz ısındı. Köyler biraz daha soğudu."); } }] }),
  (g, x, nm) => ({ t: _t`${nm}: geçitte pusu`, who: ["ktuccar", "kihtiyar"], nes: "zincir", x: _t("Dağ geçidinde eşkıya yol kesiyor. Pazara giden köylü keçisiyle gidip çorabıyla dönüyor."), ch: [
    { t: _t("Geçide derbentçi yaz"), main: true, cost: 6, fx: g => { ek(x, { duz: 12 }); adl(g, "esnaf", 3); return _t("Geçide davul kondu. Davul çalarsa yol açık, susarsa kapalı. Üç aydır susmadı."); } },
    { t: _t("Eşkıyayı affet, geçidin bekçisi yap"), chance: sans(g, "siyasi", 0.3), fx: (g, ok) => { if (ok) { ek(x, { duz: 14, bag: 3 }); fx.pres(g, 2); return _t("Geçidi en iyi bilenler bekliyor. Reisleri artık yolculara yol gösteriyor, çoraplarını da geri verdi."); } ek(x, { duz: -6 }, 0.5); return _t("Beratı aldılar, ertesi hafta beratla yol kestiler."); } },
    { t: _t("Köylü toplu gitsin"), fx: () => { ek(x, { duz: 1 }, 0.5); return _t("Artık yüz kişi birden soyuluyor."); } }] }),
  (g, x, nm) => ({ t: _t`${nm}: büyüyen kile`, who: ["kihtiyar", "kzahire"], nes: "kese", x: _t("Tahsildarın buğday ölçeği her yıl biraz büyüyor. İhtiyarlar dedelerinden kalma kileyi yan yana koydu: yarısı kadar."), ch: [
    { t: _t("Ölçeği meydanda kırdır"), main: true, fx: g => { ek(x, { sik: -15, gel: -3 }); adl(g, "reaya", 4); return _t("Kile baltayla yarıldı. Altından ikinci bir dip çıktı, onun altından da tahsildarın kesesi."); } },
    { t: _t("Bütün eyalete mühürlü ölçek yolla"), cost: 5, fx: g => { ek(x, { sik: -12, duz: 6, gel: 4 }); g.court.nizam = clamp((g.court.nizam || 0) + 2, 5, 100); return _t("Tuğralı ölçekler kadıların kapısına zincirlendi. Artık herkes kendi buğdayını kendi sayıyor."); } },
    { t: _t("Dedelerininki küçükmüş"), fx: g => { ek(x, { sik: 6, gel: 4 }, 0.6); adl(g, "reaya", -4); return _t("İhtiyarlar kileyi alıp gitti. Seneye buğday yerine arpa geldi."); } }] }),
  (g, x, nm) => ({ t: _t`${nm}: mektepteki atlar`, who: ["ncocuk", "kmuderris"], nes: "kitap", x: _t("Bu dilekçeyi çocuklar yazmış; harfler eğri. Vali mektebi ahır yapmış, hoca derenin kıyısında ders veriyor."), ch: [
    { t: _t("Atları çıkar, valiyi ilk derse oturt"), main: true, fx: g => { ek(x, { sik: -10, bag: -5 }); adl(g, "ulema", 4); fx.pres(g, 2); return _t("Vali ön sırada elif çizdi. Çocuklar notunu yüksek sesle okudu."); } },
    { t: _t("Yeni bir mektep yaptır"), cost: 9, fx: g => { ek(x, { duz: 6, gel: 4 }); adl(g, "ulema", 5); return _t("Mektebin kapısına çocukların dilekçesi kazındı; eğri harfler de olduğu gibi."); } },
    { t: _t("Yazıları güzelleşsin, sonra bakarız"), fx: g => { ek(x, { sik: 4 }, 0.6); adl(g, "ulema", -3); return _t("Seneye daha düzgün yazılmış bir dilekçe geldi. İçinde yalnız senin adın vardı."); } }] }),
];
