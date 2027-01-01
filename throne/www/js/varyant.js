// Yılda bir gelen işlerin başka yüzleri (2.21): aynı iş art arda aynı sahneyle gelmesin.
//  sira(g, ad, n): 0..n-1 arasından sıradaki yüz; hepsi görülmeden hiçbiri tekrar etmez. Yeni tur kurulurken geçen turun son yarısı en sona kalır (2.72).
//  ilk: destenin eski boyu. Yeni sürümde büyüyen destenin yeni yüzleri eski kayıtta öne geçer.
import { _t } from "./i18n.js";
import { clamp } from "./util.js";
import { courtFx as fx, T } from "./court.js";
import { tezgahSec } from "./tezgah.js";
import { ensureAdl } from "./adalet.js";

const kar = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
export function sira(g, ad, n, ilk = n) {
  const V = g.court.vry || (g.court.vry = {}), b = V[ad] ? V[ad + "#"] || ilk : n; let L = (V[ad] || []).filter(i => i < n);
  if (n > b) L.push(...kar([...Array(n - b).keys()].map(i => i + b)));
  if (ilk !== n) V[ad + "#"] = n;
  const son = (V[ad + "~"] || [V[ad + "_"]]).filter(i => i < n);
  if (!L.length) L = [...kar(son.slice()), ...kar([...Array(n).keys()].filter(i => !son.includes(i)))];
  const i = L.pop(); V[ad] = L; V[ad + "_"] = i; if (n > 2) V[ad + "~"] = [...son.filter(x => x !== i), i].slice(-(n >> 1)); return i;
}
const adlMod = (g, k, v) => { const A = ensureAdl(g); if (A) A.mod[k] = clamp((A.mod[k] || 0) + v, -30, 30); };
const rusvet = (g, v) => { g.court.rusvet = clamp((g.court.rusvet || 0) + v, 0, 100); };
const fitne = (g, v) => { g.court.plot = Math.max(0, (g.court.plot || 0) + v); };
const kor = (g, v) => { const I = g.court.ist; I.kor = clamp(I.kor + v, 0, 100); };
const sans = (g, k, a = 0.35) => clamp(a + T(g, k) / 220, 0.2, 0.85);

export const AGA = [
  g => ({ bg: "divan", t: _t("Haremde kayıp gerdanlık"), who: ["kizlaragasi"], nes: "gerdanlik", x: _t("Haremin en değerli gerdanlığı kayboldu. Kızlar ağası suçu en genç cariyeye yükledi. Kız ağlıyor, ağa gözlerini kaçırıyor."), ch: [
    { t: _t("Ağanın kendi odasını arat"), chance: sans(g, "gozlem"), main: true, fx: (g, ok) => { if (ok) { g.court.sr.dus = clamp(g.court.sr.dus - 12, 0, 100); rusvet(g, -2); adlMod(g, "reaya", 2); return _t("Gerdanlık ağanın yastığından çıktı. Kız serbest, ağa kıpkırmızı."); } fitne(g, 1); return _t("Odadan bir şey çıkmadı. Ağa bunu unutmayacak."); } },
    { t: _t("Cariyeyi azat et, konuyu kapat"), fx: g => { adlMod(g, "saray", 2); return _t("Kız dualarla çıktı. Gerdanlık bir hafta sonra kendiliğinden bulundu."); } },
    { t: _t("Yenisini yaptır"), cost: 8, fx: g => { adlMod(g, "saray", 4); return _t("Kuyumcular üç gece çalıştı. Haremde kimse eskisini anmıyor."); } }] }),
  g => ({ bg: "divan", t: _t("Ağanın gizli konağı"), who: ["kizlaragasi", "defteremin"], x: _t("Defter emini bir kâğıt uzattı: kızlar ağası Üsküdar'da kırk odalı bir konak yaptırıyormuş. Maaşıyla kırk yılda ödeyemez."), ch: [
    { t: _t("Konağa hazine adına el koy"), main: true, fx: g => { fx.gold(g, 7); rusvet(g, -3); g.court.sr.dus = clamp(g.court.sr.dus - 14, 0, 100); fitne(g, 1); return _t("Konağın kapısına mühür vuruldu. Ağa eski odasına döndü."); } },
    { t: _t("Konak şifahane olsun"), fx: g => { adlMod(g, "reaya", 5); adlMod(g, "ulema", 2); g.court.sr.dus = clamp(g.court.sr.dus - 6, 0, 100); return _t("Kırk odaya kırk yatak kondu. Kapısına ağanın adı yazıldı; itiraz edemedi."); } },
    { t: _t("Görmezden gel, bir gün lazım olur"), fx: g => { rusvet(g, 3); g.court.sr.dus = clamp(g.court.sr.dus + 10, 0, 100); fitne(g, -2); return _t("Ağa bildiğini biliyor. Artık her fısıltıyı önce sana getiriyor."); } }] }),
  g => ({ bg: "gece", t: _t("Ağanın gece ziyareti"), who: ["kizlaragasi"], nes: "fener", x: _t("Kızlar ağası gece yarısı elinde fenerle geldi. \"Haremde biri dışarıya mektup taşıyor, hünkârım. Adını söylersem canımı korur musunuz?\""), ch: [
    { t: _t("Söz ver, adı dinle"), main: true, fx: g => { fitne(g, -4); g.court.sr.dus = clamp(g.court.sr.dus + 8, 0, 100); return _t("Bir ad fısıldadı. Sabah olmadan mektuplar masandaydı."); } },
    { t: _t("Mektup taşıyanı kendin yakala"), chance: sans(g, "gozlem", 0.3), fx: (g, ok) => { if (ok) { fitne(g, -6); fx.pres(g, 2); return _t("Perdenin ardında bekledin. Mektup tam elinde kaldı."); } fitne(g, 2); return _t("Biri ayak sesini duydu. Mektup ocakta kül oldu."); } },
    { t: _t("Ağayı da gözaltına al"), fx: g => { fitne(g, -2); g.court.sr.dus = clamp(g.court.sr.dus - 15, 0, 100); adlMod(g, "saray", -4); return _t("Fener yerde kaldı. Haremde o gece kimse uyumadı."); } }] }),
];
const ambar = (g, v) => { const M = g.court.mev; if (M) M.ambar = Math.max(0, (M.ambar || 0) + v); };
export const LONCA = [
  g => ({ bg: "sehir", t: _t("İznik çinicileri"), who: ["ncini"], nes: "cini", x: _t("İznik'in kırmızısını yalnız üç usta biliyor. Üçü de yaşlı, sırrı kimseye söylemiyorlar. Çırakları ağlayarak geldi."), ch: [
    tezgahSec("cini"),
    { t: _t("Sırrı mühürlü bir kitaba yazdır"), fx: g => { adlMod(g, "esnaf", 2); fx.pres(g, 2); return _t("Kitap hazineye kondu. Kapağında tek bir kırmızı lale var."); } },
    { t: _t("Ustalara çırak seçme şartı koy"), fx: g => { adlMod(g, "esnaf", -2); adlMod(g, "reaya", 3); return _t("Ustalar söylendi ama üç genç o akşam fırının başındaydı."); } }] }),
  g => ({ bg: "sehir", t: _t("Boğaz kayıkçıları"), who: ["nkayik"], nes: "kurek", x: _t("Kayıkçılar kavgalı: Üsküdar yakası, Eminönü'nden yolcu alınmasını istemiyor. İki yaka üç gündür karşıya geçemiyor."), ch: [
    { t: _t("Yarış yapsınlar, kazanan iskeleyi seçsin"), main: true, fx: g => { adlMod(g, "esnaf", 4); adlMod(g, "reaya", 3); fx.pres(g, 1); return _t("Bütün şehir kıyıya döküldü. Berabere bitti, iki yaka kucaklaştı."); } },
    { t: _t("Her yaka kendi gününde çalışsın"), fx: g => { adlMod(g, "esnaf", 1); return _t("Cuma günleri iki yaka da boş kaldı. Balıkçılar sevindi."); } },
    { t: _t("İskeleler hazinenin olsun"), fx: g => { fx.gold(g, 5); adlMod(g, "esnaf", -5); return _t("Kürekler bir gün boyunca dik tutuldu. Sessiz bir küskünlük bu."); } }] }),
  g => ({ bg: "sehir", t: _t("Sahaflar çarşısı"), who: ["nsahaf"], nes: "kitap", x: _t("Sahaflar yasak bir kitap bulmuş. Kimse okumamış ama herkes korkuyor. Kitap bezle sarılı, önünde duruyor."), ch: [
    { t: _t("Bezi aç, ilk sayfayı kendin oku"), main: true, fx: g => { adlMod(g, "ulema", 1); adlMod(g, "esnaf", 4); return _t("Yasak kitap bir yemek kitabı çıktı. Son sayfasında baklavanın sırrı vardı."); } },
    { t: _t("Kütüphaneye kilitle"), fx: g => { adlMod(g, "ulema", 3); return _t("Kitap kilit altında. O geceden beri kütüphaneciler daha az uyuyor."); } },
    { t: _t("Sahaflara geri ver"), fx: g => { adlMod(g, "esnaf", 3); adlMod(g, "ulema", -2); return _t("Kitap bir haftada on kopya oldu. Kimse yasak olduğunu hatırlamıyor."); } }] }),
];
export const IASE = [
  g => ({ bg: "sehir", t: _t("Buğday gemisi kayıp"), who: ["ntuccar"], nes: "gemi", x: _t("İstanbul'a buğday taşıyan üç gemi Marmara'ya girdi, ama limana yanaşmadı. Tüccarlar fiyatın yükselmesini bekliyor."), ch: [
    { t: _t("Gece baskınıyla gemileri limana çek"), chance: sans(g, "cesaret", 0.45), main: true, fx: (g, ok) => { if (ok) { ambar(g, 6); fx.pres(g, 2); adlMod(g, "reaya", 4); return _t("Sabah uyananlar limanda üç gemi gördü. Fırınlar öğlene kadar tüttü."); } ambar(g, 2); adlMod(g, "esnaf", -3); return _t("Biri kaçtı, ikisi yanaştı. Tüccarlar kadıya koştu."); } },
    { t: _t("Limana ilk gelene ödül ver"), cost: 7, fx: g => { ambar(g, 5); adlMod(g, "esnaf", 3); return _t("Üç gemi birbirini geçmek için yelken bastı."); } },
    { t: _t("Buğdayı bekleme, bakla dağıt"), fx: g => { ambar(g, 1); fx.unrest(g, -0.01); return _t("Şehir bir ay bakla yedi. Şikâyet eden çok, aç kalan yok."); } }] }),
  g => ({ bg: "sehir", t: _t("Ambarda fareler"), who: ["nambar"], nes: "kedi", x: _t("Unkapanı ambarında fareler çuvalları bitiriyor. Ambar emini utançtan gözünü yerden kaldıramıyor."), ch: [
    { t: _t("Şehrin bütün kedilerini ambara topla"), main: true, fx: g => { ambar(g, 4); adlMod(g, "reaya", 3); return _t("Yüz elli kedi tek kapıdan girdi. Üç günde ambarda fare kalmadı, kediler de çıkmadı."); } },
    { t: _t("Ambarı taştan yeniden yap"), cost: 12, fx: g => { ambar(g, 7); adlMod(g, "esnaf", 2); return _t("Yeni ambarın duvarı iki arşın. Fareler bile hayran kaldı."); } },
    { t: _t("Kalan buğdayı hemen halka dağıt"), fx: g => { ambar(g, -1); adlMod(g, "reaya", 5); fx.unrest(g, -0.02); return _t("Çuvallar bir günde boşaldı. Şehir doydu, ambar çınlıyor."); } }] }),
  g => ({ bg: "sehir", t: _t("Fırın önünde bir çocuk"), who: ["ncocuk"], nes: "somun", x: _t("Tebdil gezerken bir çocuk gördün. Ekmek kuyruğunda yerini satıyor: \"Sıram on akçe, ağam. Annem hasta.\""), ch: [
    { t: _t("Sırayı satın al, ekmeği ona ver"), main: true, cost: 1, fx: g => { adlMod(g, "reaya", 5); return _t("Çocuk ekmeği koklayıp koştu. Fırıncı seni tanıdı ama sustu."); } },
    { t: _t("Annesine saray hekimini yolla"), fx: g => { adlMod(g, "reaya", 4); fx.pres(g, 1); return _t("Hekim bir hafta gidip geldi. Mahalle kapıyı süpürüp bekledi."); } },
    { t: _t("Kuyruğu bitirecek emri yaz"), fx: g => { ambar(g, 4); adlMod(g, "esnaf", -3); fx.unrest(g, -0.02); return _t("Fırınlar gece de çalışacak. Sabah kuyrukta kimse yoktu."); } }] }),
];
export const DENIZ = [
  g => ({ bg: "divan", t: _t("Zincirli korsan"), who: ["reis"], nes: "zincir", x: _t("Kaptanlar ünlü bir Malta korsanını zincirle getirdi. Gülerek konuştu: \"Beni asarsan bir korsan ölür. Bırakırsan bütün koylarını öğrenirsin.\""), ch: [
    { t: _t("Kılavuz yap, gözünü ayırma"), chance: sans(g, "ikna"), main: true, fx: (g, ok) => { if (ok) { kor(g, -25); fx.pres(g, 2); return _t("Üç gizli koy bir ayda temizlendi. Korsan bile şaştı."); } kor(g, 8); return _t("İlk gece denize atladı. Zinciri güvertede kaldı."); } },
    { t: _t("Limanda herkesin önünde yargıla"), fx: g => { kor(g, -8); adlMod(g, "reaya", 4); return _t("Esir düşenlerin aileleri tek tek konuştu. Hüküm verilirken kimse bağırmadı."); } },
    { t: _t("Malta'daki esirlerle takas et"), fx: g => { adlMod(g, "reaya", 6); kor(g, 4); return _t("Bir korsana karşılık kırk kişi eve döndü."); } }] }),
  g => ({ bg: "gece", t: _t("Adadaki sahte fener"), who: ["reis"], nes: "fener", x: _t("Korsanlar ıssız bir adada sahte fener yakıyor. Işığa giden gemiler kayaya oturuyor. Bu gece yine yanmış."), ch: [
    { t: _t("Boş bir gemiyi yem olarak yolla"), chance: sans(g, "zeka"), main: true, fx: (g, ok) => { if (ok) { kor(g, -28); fx.pres(g, 3); return _t("Korsanlar yeme koştu, ambardan leventler çıktı. Fener söndü."); } kor(g, 3); return _t("Yemi anladılar. Ada sabaha bomboştu."); } },
    { t: _t("Oraya gerçek bir fener kulesi yap"), cost: 10, fx: g => { kor(g, -15); adlMod(g, "esnaf", 5); return _t("Kule bir mevsimde yükseldi. Artık o ışık yol gösteriyor."); } },
    { t: _t("Gemiler gece o yoldan geçmesin"), fx: g => { kor(g, -4); adlMod(g, "esnaf", -2); return _t("Yol uzadı, mallar gecikti. Ama kayada gemi kalmadı."); } }] }),
  g => ({ bg: "divan", t: _t("Senj'den kaçan çocuk"), who: ["casus"], nes: "harita", x: _t("Uskok yuvası Senj'den bir çocuk kayıkla kaçıp sahile çıktı. Koynunda kalenin elle çizilmiş haritası var."), ch: [
    { t: _t("Haritayı Bosna beyine gönder"), main: true, fx: g => { kor(g, -18); fx.rel(g, "hab", -4); return _t("Harita doğru çıktı. Kalenin arka iskelesi bir gecede yandı."); } },
    { t: _t("Haritayı Venedik'e sat"), fx: g => { fx.gold(g, 7); fx.rel(g, "ven", 6); kor(g, -8); return _t("Balyos altını saydı, haritayı koynuna soktu. Uskoklar bu kez Venedik'le uğraşacak."); } },
    { t: _t("Çocuğu Enderun'a al"), fx: g => { adlMod(g, "saray", 2); fx.pres(g, 2); return _t("Çocuk ilk kez kendi yatağında uyudu. Haritayı duvarına astı."); } }] }),
  g => ({ bg: "divan", t: _t("Batıktan çıkan sandık"), who: ["reis"], nes: "sandik", x: _t("Dalgıçlar eski bir korsan batığından demir bir sandık çıkardı. Kapağında üç kilit var, içinden ses geliyor."), ch: [
    { t: _t("Burada, herkesin önünde açın"), main: true, chance: 0.6, fx: (g, ok) => { if (ok) { fx.gold(g, 12); return _t("Altınlar mermere saçıldı. Ses, dibindeki kurmalı saattenmiş."); } fx.pres(g, -1); return _t("İçinden deniz suyu ve öfkeli bir yengeç çıktı. Divan gülmemek için dudağını ısırdı."); } },
    { t: _t("Açmadan sahiplerini ara"), fx: g => { adlMod(g, "esnaf", 5); fx.pres(g, 1); return _t("Sandık İzmirli bir ailenin çıktı. Dedelerinin saatini duyunca ağladılar."); } },
    { t: _t("Dalgıçlara bırak"), fx: g => { adlMod(g, "reaya", 4); return _t("Dalgıçlar sandığı şarkıyla taşıdı. O köyde o yıl beş düğün oldu."); } }] }),
];
