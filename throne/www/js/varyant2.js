// Sık dönen beş işin başka yüzleri (2.28): şair, tekke, Kraliçe Elizabeth, kürek ehli, Kazaklar. Sıra varyant.js'teki sira(g, ad, n) ile döner.
import { _t } from "./i18n.js";
import { clamp } from "./util.js";
import { courtFx as fx, T, grow } from "./court.js";
import { sira } from "./varyant.js";
import { ensureAdl } from "./adalet.js";

const adl = (g, k, v) => { const A = ensureAdl(g); if (A) A.mod[k] = clamp((A.mod[k] || 0) + v, -30, 30); };
const niz = (g, v) => { g.court.nizam = clamp((g.court.nizam || 0) + v, 5, 100); };
const fitne = (g, v) => { g.court.plot = Math.max(0, (g.court.plot || 0) + v); };
const sans = (g, k, a = 0.35) => clamp(a + T(g, k) / 200, 0.2, 0.88);
const kur = (g, v) => { const D = g.court.dn; if (D) D.kur = clamp(D.kur + v, 0, 100); };
const tek = (g, id, v) => { const M = g.court.mc && g.court.mc.tar; if (M && M[id] != null) M[id] = clamp(M[id] + v, 0, 100); };

export const SAIRY = [
  g => ({ bg: "divan", t: _t("Aynı kaside, iki şair"), who: ["ksair", "nsair"], nes: "divit", x: _t("İki şair aynı kasideyle geldi, harfi harfine. İkisi de öbürüne hırsız diyor."), ch: [
    { t: _t("Son beyti şimdi yazsınlar"), main: true, chance: sans(g, "zeka", 0.45), fx: (g, ok) => { if (ok) { fx.pres(g, 2); grow(g, "zeka", 0.3); return _t("Biri yazdı, öteki terledi. Terleyen keseyi değil, kapıyı gördü."); } adl(g, "ulema", -1); return _t("İkisi de aynı beyti yazdı. Sarayda bugün bunu konuşmayan yok."); } },
    { t: _t("Keseyi ikiye böl"), cost: 3, fx: () => _t("Ertesi hafta kapıda aynı kasideyle beş şair vardı.") }] }),
  g => ({ bg: "sehir", t: _t("Duvardaki hiciv"), who: ["bostanci", "ksair"], nes: "rulo", x: _t("Sarayın duvarına dört mısra yazılmış. Seninle dalga geçiyor. Bostancılar gülmemek için dudağını ısırıyor."), ch: [
    { t: _t("Altına cevabını yaz"), main: true, chance: sans(g, "ikna"), fx: (g, ok) => { if (ok) { fx.pres(g, 4); return _t("Dört mısra da sen yazdın. Akşama şehir ikinciyi ezberlemişti, birinciyi değil."); } fx.pres(g, -1); return _t("Ölçüyü kaçırdın. Şair altına düzeltmesini yazmış."); } },
    { t: _t("Şairi bul, saraya al"), cost: 4, fx: g => { g.court.sr && (g.court.sr.sair = "genc"); adl(g, "reaya", 2); return _t("Kütüphanede bir çırakmış. Artık duvara değil, deftere yazıyor."); } },
    { t: _t("Duvarı badanala"), fx: g => { adl(g, "reaya", -2); return _t("Ertesi sabah badananın üstünde sekiz mısra vardı."); } }] }),
  g => ({ bg: "divan", t: _t("Dilsiz şair"), who: ["ksair"], nes: "divit", x: _t("Şair konuşmuyor. Kâğıdı uzattı: \"Sesimi sattım, mürekkep aldım.\" Şiiri iki satır ve çok güzel."), ch: [
    { t: _t("Şiiri kendin oku"), main: true, fx: g => { fx.pres(g, 3); adl(g, "saray", 2); return _t("Salon sustu. Şairin gözü doldu; kendi sözünü ilk kez duyuyordu."); } },
    { t: _t("Kütüphaneye kâtip yap"), cost: 3, fx: g => { niz(g, 2); return _t("Üç ayda bütün defterler okunur oldu. Kenarlarında da küçük şiirler var."); } }] }),
  g => ({ bg: "gece", t: _t("Bin beyitlik destan"), who: ["ksair"], nes: "kitap", x: _t("Şair senin hayatını yazmış: bin beyit. Üçüncü yüzde sen hâlâ beşiktesin."), ch: [
    { t: _t("Sabaha kadar dinle"), main: true, chance: sans(g, "sabir", 0.4), fx: (g, ok) => { if (ok) { fx.pres(g, 4); grow(g, "sabir", 0.4); return _t("Güneş doğarken tahta çıktın. Yanındaki iki vezir uyuyordu; şair onları da yazdı."); } return _t("Beş yüzüncü beyitte uyudun. Şair o kısmı da destana ekledi."); } },
    { t: _t("Son sayfadan başlasın"), fx: g => { fx.pres(g, 1); return _t("Şair sustu: \"Son sayfa boş, hünkârım. Onu siz yazacaksınız.\""); } }] }),
];

export const TEKKE = [
  g => ({ bg: "gece", t: _t("Işığı sönmeyen tekke"), who: ["kseyh"], nes: "fener", x: _t("Şeyh, kapısındaki kandilin kırk yıldır sönmediğini söylüyor. Bu gece yağ bitmiş."), ch: [
    { t: _t("Yağı kendin götür"), main: true, fx: g => { fx.pres(g, 3); tek(g, "halvet", 8); adl(g, "reaya", 3); return _t("Sokakta seni kimse tanımadı. Kandil titredi ama sönmedi."); } },
    { t: _t("Bir yıllık yağ bağla"), cost: 4, fx: g => { tek(g, "halvet", 10); return _t("Kandilin yanına ikinci bir kandil asıldı: seninki."); } }] }),
  g => ({ bg: "sehir", t: _t("Kazanı taşan baba"), who: ["kseyh", "yeniceri"], nes: "somun", x: _t("Bektaşî babası kapıda herkese çorba dağıtıyor. Kuyruk yeniçeri kışlasını iki kez dolanmış; ağa kendi kazanını boş bulmuş."), ch: [
    { t: _t("Sen de kuyruğa gir"), main: true, fx: g => { fx.pres(g, 3); tek(g, "bektas", 10); adl(g, "asker", 3); return _t("Baba kaşığı uzattı: \"Burada padişah da aç, er de.\" Kışla o akşam senden söz etti."); } },
    { t: _t("Kazanlar birleşsin"), cost: 5, fx: g => { g.court.disiplin = clamp(g.court.disiplin + 4, 0, 100); return _t("Kışlanın kazanı tekkenin tarifiyle kaynıyor. Ocak'ta iki aydır kimse kaşık bırakmadı."); } }] }),
  g => ({ bg: "divan", t: _t("Neyi kırılan derviş"), who: ["kseyh"], nes: "fener", x: _t("Mevlevî şeyhi kırık bir ney uzattı. Hocadan hocaya yüz yıl geçmiş. Bu cuma sema var, ses yok."), ch: [
    { t: _t("Kendi neyini ver"), main: true, fx: g => { tek(g, "mevlev", 14); adl(g, "saray", 3); return _t("Cuma günü ilk nefeste şeyh gözünü açtı ve sana baktı. Doğru sesti."); } },
    { t: _t("Kırığı altınla tamir ettir"), cost: 5, fx: g => { tek(g, "mevlev", 8); fx.pres(g, 2); return _t("Altın çatlaktan geçen ses biraz titriyor. Dinleyenler o titremeyi bekliyor artık."); } }] }),
  g => ({ bg: "gece", t: _t("Şeyhin gördüğü rüya"), who: ["kseyh"], nes: "harita", x: _t("Şeyh üç gece aynı rüyayı görmüş: sarayın temelinde su. Divan buna gülüyor."), ch: [
    { t: _t("Temeli açtır, bak"), main: true, cost: 4, fx: g => { niz(g, 3); fx.gold(g, 7); return _t("Su yoktu; eski bir sarnıç ve içinde ağzı mühürlü üç küp vardı."); } },
    { t: _t("Mimarı dinle, rüyayı değil"), chance: 0.5, fx: (g, ok) => { if (ok) return _t("Mimar haklı çıktı: duvar kuru. Şeyh omuz silkti: \"Daha değil.\""); fx.gold(g, -6); return _t("Kış geldi, mahzenin bir duvarı içeri yürüdü. Islaktı."); } }] }),
];

export const ELIZY = [
  g => ({ t: _t("Kraliçe bir soru soruyor"), x: _t("Mektupta tek satır var: \"İnsan sevmediği biriyle devlet için evlenmeli mi? Siz padişahsınız, bilirsiniz.\""), ch: [
    { t: _t("\"Taht zaten yeterince kalabalık\" yaz"), main: true, fx: g => { fx.rel(g, "ing", 12); return _t("Londra'da üç elçi düğün hediyeleriyle geri döndü. Kraliçe mektubu yatağının başında saklıyormuş."); } },
    { t: _t("\"Devlet isterse evet\" yaz"), fx: g => { fx.rel(g, "ing", -3); fx.rel(g, "fra", 5); return _t("Fransız elçisi bu cevabı duyunca pek sevindi. Kraliçe pek sevinmedi."); } }] }),
  g => ({ t: _t("Kendi çalan org"), x: _t("Kraliçe bir makine yollamış: saat başı kendi kendine çalıyor, üstündeki kuşlar kanat çırpıyor. Ustası makineden bir an ayrılmıyor."), ch: [
    { t: _t("Hareme kur, ustayı misafir et"), main: true, fx: g => { fx.rel(g, "ing", 9); adl(g, "saray", 4); return _t("Harem saat başlarını iple çekiyor. Usta üç kez kaçmaya, iki kez kalmaya karar verdi."); } },
    { t: _t("Söktür, nasıl çalıştığına bak"), chance: sans(g, "zeka"), fx: (g, ok) => { if (ok) { fx.pres(g, 3); return _t("Kırk parça çıktı, kırk biri takıldı. Artık bizim havayı çalıyor."); } fx.rel(g, "ing", -5); return _t("Üç parça arttı. Kuşlar kanat çırpıyor ama yalnız geriye doğru."); } }] }),
  g => ({ t: _t("Kraliçenin denizcisi"), x: _t("Kraliçe övünüyor: denizcisi dünyayı dolaşıp dönmüş. Bir de harita yollamış; kenarında kimsenin bilmediği kıyılar var."), ch: [
    { t: _t("Haritayı reislere kopyalat"), main: true, fx: g => { fx.rel(g, "ing", 5); fx.mor(g, 0.03); return _t("Kaptanlar haritanın başında üç gece geçirdi. İki kıyıyı da onlar düzeltti."); } },
    { t: _t("Pîrî Reis'in haritasını yolla"), fx: g => { fx.rel(g, "ing", 10); fx.pres(g, 4); return _t("Cevap iki ay sonra geldi: \"Bunu yetmiş yıldır biliyor muydunuz?\""); } }] }),
  g => ({ t: _t("Kalay yüklü gemi"), x: _t("İngiliz gemisi Haliç'e girdi. Yükü kalay ve kırık çan; top dökmek için biçilmiş kaftan. Papa bunu yasaklamış."), ch: [
    { t: _t("Yükün hepsini al"), main: true, cost: 9, fx: g => { fx.rel(g, "ing", 8); fx.mor(g, 0.07); return _t("Çanlar Tophane'de eridi. Yeni topların sesi biraz tuhaf: pazar günleri daha güzel çalıyor."); } },
    { t: _t("Papa'ya duyur, fiyatı düşsün"), fx: g => { fx.gold(g, 6); fx.rel(g, "ing", -8); return _t("Fiyat yarıya indi. İngiliz kaptan yükü boşaltırken hiç konuşmadı."); } }] }),
  g => ({ t: _t("Bir kış mektubu"), x: _t("Bu kez istek yok. Kraliçe yaşlandığını, sarayının soğuk olduğunu yazıyor ve İstanbul'da kışın nasıl geçtiğini soruyor."), ch: [
    { t: _t("Ona kendi kışını anlat"), main: true, fx: g => { fx.rel(g, "ing", 12); grow(g, "ikna", 0.4); return _t("Dört sayfa yazdın; hiçbirinde devlet yok. Defterhane'ye girmeyen tek mektup bu."); } },
    { t: _t("Bir samur kürk yolla"), cost: 5, fx: g => { fx.rel(g, "ing", 9); return _t("Elçi, kraliçenin kürkü yazın da giydiğini yazıyor."); } }] }),
];

export const KUREK = [
  (g, D) => ({ t: _t("Kürekler türkü istiyor"), nes: "kurek", x: _t("Kaptan şikâyetçi: kürekçiler ayrı ayrı çekiyor, kadırga yengeç gibi yürüyor. Sıraların yarısı da boş."), ch: [
    { t: _t("Her gemiye bir davulcu ver"), main: true, cost: 3, fx: g => { kur(g, 13); fx.mor(g, 0.02); return _t("Davul vurdu, yüz kürek bir indi. Kaptan ilk kez dümeni düz tuttu."); } },
    { t: _t("Kıyı köylerinden balıkçı yaz"), fx: g => { kur(g, 16); adl(g, "reaya", -2); return _t("Balıkçılar küreği biliyor, denizi de. Yalnız her sabah ağ atmak istiyorlar."); } }] }),
  (g, D) => ({ t: _t("Zincirsiz sıra"), nes: "zincir", x: _t("Bir gemide kürekçiler ayaklandı ama kaçmadılar. Dümeni kendileri tutup limana geldiler. Kaptan ne yapacağını bilmiyor."), ch: [
    { t: _t("Zincirlerini çöz, ücretli yaz"), main: true, cost: 5, fx: g => { kur(g, 20); adl(g, "reaya", 3); return _t("Haber öbür gemilere yayıldı. Artık küreğe kaçan var, kürekten kaçan yok."); } },
    { t: _t("Geminin kaptanını küreğe oturt"), fx: g => { kur(g, 9); g.court.disiplin = clamp(g.court.disiplin + 3, 0, 100); return _t("Kaptan üçüncü sırada çekiyor. Donanmada bir gecede bütün kaptanlar nazik oldu."); } }] }),
  (g, D) => ({ t: _t("Limanda boş kadırgalar"), nes: "gemi", x: _t("Kırk kadırga bağlı duruyor; içlerinde yalnız kediler var. Kaptan boş sıraları göstermek için seni kayıkla gezdirdi."), ch: [
    { t: _t("Küreğe ilk sen otur"), main: true, fx: g => { kur(g, 14); fx.pres(g, 4); return _t("Boğazın yarısına kadar çektin. Ertesi sabah tersane kapısında kuyruk vardı; ellerin de su topladı."); } },
    { t: _t("Yarısını kızağa çek, kalanı doldur"), fx: g => { kur(g, 18); fx.pres(g, -1); return _t("Yirmi gemi az, ama yirmisi de yürüyor. Kediler kızaktakileri seçti."); } }] }),
];

export const KAZAK = [
  g => ({ bg: "sefer", t: _t("Sazların arasında kayıklar"), who: ["kdizdar", g.court.kaptan || "ktersane"], nes: "gemi", x: _t("Dizdar yazıyor: Kazaklar sazlıklarda yatıyor, ağızlarında kamışla suyun altından nefes alıyor. Gece çıkıp kıyıyı basıyorlar."), ch: [
    { t: _t("Kamışları say, bütün sazlığı biçtir"), main: true, cost: 6, fx: g => { fx.pres(g, 3); fx.unrest(g, -0.02); return _t("Biçilen sazların altından yetmiş kayık çıktı. Kamışlardan ney yapıldı."); } },
    { t: _t("Nehrin ağzına zincir ger"), chance: 0.6, fx: (g, ok) => { if (ok) { fx.mor(g, 0.04); return _t("Kayıklar karanlıkta zincire dizildi. Sabah yalnız toplamak kaldı."); } fx.pres(g, -2); return _t("Kayıkları sırtlayıp zincirin çevresinden yürümüşler."); } }] }),
  g => ({ bg: "divan", t: _t("Hetmandan mektup"), who: ["kboyar", "reisul"], nes: "mektup", x: _t("Kazak hetmanı bir mektup yollamış. Yarısı küfür, yarısı şiir. Reisülküttap okurken kızardı, sonra güldü."), ch: [
    { t: _t("Aynı dilden cevap ver"), main: true, fx: g => { fx.pres(g, 4); return _t("Cevabını ateş başında yüksek sesle okumuşlar. Hetman o yıl başka kıyıya gitti."); } },
    { t: _t("Yanına bir fıçı şarap koy, geri yolla"), cost: 3, fx: g => { fx.rel(g, "leh", 4); fx.unrest(g, -0.01); return _t("Akın üç hafta gecikti. Üçüncü haftanın sonunda fıçı boş döndü."); } }] }),
];

// court.js'e realmui.js bağlar; burada bağlanırsa dosyalar birbirini bekler
export const gundemYuz = (g, id) => { if (id !== "kazak") return null; const v = sira(g, "kazak", KAZAK.length + 1); return v ? KAZAK[v - 1](g) : null; };
