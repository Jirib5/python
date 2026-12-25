// Yılda bir gelen işlerin başka yüzleri (2.21): aynı iş art arda aynı sahneyle gelmesin.
//  sira(g, ad, n): 0..n-1 arasından sıradaki yüz; hepsi görülmeden hiçbiri tekrar etmez.
import { _t } from "./i18n.js";
import { clamp } from "./util.js";
import { courtFx as fx, T } from "./court.js";
import { ensureAdl } from "./adalet.js";

export function sira(g, ad, n) {
  const V = g.court.vry || (g.court.vry = {}); let L = (V[ad] || []).filter(i => i < n);
  if (!L.length) { L = [...Array(n).keys()].sort(() => Math.random() - 0.5); if (n > 1 && L[L.length - 1] === V[ad + "_"]) L.unshift(L.pop()); }
  const i = L.pop(); V[ad] = L; V[ad + "_"] = i; return i;
}
const adlMod = (g, k, v) => { const A = ensureAdl(g); if (A) A.mod[k] = clamp((A.mod[k] || 0) + v, -30, 30); };
const rusvet = (g, v) => { g.court.rusvet = clamp((g.court.rusvet || 0) + v, 0, 100); };
const fitne = (g, v) => { g.court.plot = Math.max(0, (g.court.plot || 0) + v); };
const kor = (g, v) => { const I = g.court.ist; I.kor = clamp(I.kor + v, 0, 100); };
const sans = (g, k, a = 0.35) => clamp(a + T(g, k) / 220, 0.2, 0.85);

export const AGA = [
  g => ({ bg: "divan", t: _t("Haremde kayıp gerdanlık"), who: ["kizlaragasi"], x: _t("Haremin en değerli gerdanlığı kayboldu. Kızlar ağası suçu en genç cariyeye yükledi. Kız ağlıyor, ağa gözlerini kaçırıyor."), ch: [
    { t: _t("Ağanın kendi odasını arat"), chance: sans(g, "gozlem"), main: true, fx: (g, ok) => { if (ok) { g.court.sr.dus = clamp(g.court.sr.dus - 12, 0, 100); rusvet(g, -2); adlMod(g, "reaya", 2); return _t("Gerdanlık ağanın yastığından çıktı. Kız serbest, ağa kıpkırmızı."); } fitne(g, 1); return _t("Odadan bir şey çıkmadı. Ağa bunu unutmayacak."); } },
    { t: _t("Cariyeyi azat et, konuyu kapat"), fx: g => { adlMod(g, "saray", 2); return _t("Kız dualarla çıktı. Gerdanlık bir hafta sonra kendiliğinden bulundu."); } },
    { t: _t("Yenisini yaptır"), cost: 8, fx: g => { adlMod(g, "saray", 4); return _t("Kuyumcular üç gece çalıştı. Haremde kimse eskisini anmıyor."); } }] }),
  g => ({ bg: "divan", t: _t("Ağanın gizli konağı"), who: ["kizlaragasi", "defteremin"], x: _t("Defter emini bir kâğıt uzattı: kızlar ağası Üsküdar'da kırk odalı bir konak yaptırıyormuş. Maaşıyla kırk yılda ödeyemez."), ch: [
    { t: _t("Konağa hazine adına el koy"), main: true, fx: g => { fx.gold(g, 7); rusvet(g, -3); g.court.sr.dus = clamp(g.court.sr.dus - 14, 0, 100); fitne(g, 1); return _t("Konağın kapısına mühür vuruldu. Ağa eski odasına döndü."); } },
    { t: _t("Konak şifahane olsun"), fx: g => { adlMod(g, "reaya", 5); adlMod(g, "ulema", 2); g.court.sr.dus = clamp(g.court.sr.dus - 6, 0, 100); return _t("Kırk odaya kırk yatak kondu. Kapısına ağanın adı yazıldı; itiraz edemedi."); } },
    { t: _t("Görmezden gel, bir gün lazım olur"), fx: g => { rusvet(g, 3); g.court.sr.dus = clamp(g.court.sr.dus + 10, 0, 100); fitne(g, -2); return _t("Ağa bildiğini biliyor. Artık her fısıltıyı önce sana getiriyor."); } }] }),
  g => ({ bg: "gece", t: _t("Ağanın gece ziyareti"), who: ["kizlaragasi"], x: _t("Kızlar ağası gece yarısı elinde fenerle geldi. \"Haremde biri dışarıya mektup taşıyor, hünkârım. Adını söylersem canımı korur musunuz?\""), ch: [
    { t: _t("Söz ver, adı dinle"), main: true, fx: g => { fitne(g, -4); g.court.sr.dus = clamp(g.court.sr.dus + 8, 0, 100); return _t("Bir ad fısıldadı. Sabah olmadan mektuplar masandaydı."); } },
    { t: _t("Mektup taşıyanı kendin yakala"), chance: sans(g, "gozlem", 0.3), fx: (g, ok) => { if (ok) { fitne(g, -6); fx.pres(g, 2); return _t("Perdenin ardında bekledin. Mektup tam elinde kaldı."); } fitne(g, 2); return _t("Biri ayak sesini duydu. Mektup ocakta kül oldu."); } },
    { t: _t("Ağayı da gözaltına al"), fx: g => { fitne(g, -2); g.court.sr.dus = clamp(g.court.sr.dus - 15, 0, 100); adlMod(g, "saray", -4); return _t("Fener yerde kaldı. Haremde o gece kimse uyumadı."); } }] }),
];
export const DENIZ = [
  g => ({ bg: "divan", t: _t("Zincirli korsan"), who: ["reis"], x: _t("Kaptanlar ünlü bir Malta korsanını zincirle getirdi. Gülerek konuştu: \"Beni asarsan bir korsan ölür. Bırakırsan bütün koylarını öğrenirsin.\""), ch: [
    { t: _t("Kılavuz yap, gözünü ayırma"), chance: sans(g, "ikna"), main: true, fx: (g, ok) => { if (ok) { kor(g, -25); fx.pres(g, 2); return _t("Üç gizli koy bir ayda temizlendi. Korsan bile şaştı."); } kor(g, 8); return _t("İlk gece denize atladı. Zinciri güvertede kaldı."); } },
    { t: _t("Limanda herkesin önünde yargıla"), fx: g => { kor(g, -8); adlMod(g, "reaya", 4); return _t("Esir düşenlerin aileleri tek tek konuştu. Hüküm verilirken kimse bağırmadı."); } },
    { t: _t("Malta'daki esirlerle takas et"), fx: g => { adlMod(g, "reaya", 6); kor(g, 4); return _t("Bir korsana karşılık kırk kişi eve döndü."); } }] }),
  g => ({ bg: "gece", t: _t("Adadaki sahte fener"), who: ["reis"], x: _t("Korsanlar ıssız bir adada sahte fener yakıyor. Işığa giden gemiler kayaya oturuyor. Bu gece yine yanmış."), ch: [
    { t: _t("Boş bir gemiyi yem olarak yolla"), chance: sans(g, "zeka"), main: true, fx: (g, ok) => { if (ok) { kor(g, -28); fx.pres(g, 3); return _t("Korsanlar yeme koştu, ambardan leventler çıktı. Fener söndü."); } kor(g, 3); return _t("Yemi anladılar. Ada sabaha bomboştu."); } },
    { t: _t("Oraya gerçek bir fener kulesi yap"), cost: 10, fx: g => { kor(g, -15); adlMod(g, "esnaf", 5); return _t("Kule bir mevsimde yükseldi. Artık o ışık yol gösteriyor."); } },
    { t: _t("Gemiler gece o yoldan geçmesin"), fx: g => { kor(g, -4); adlMod(g, "esnaf", -2); return _t("Yol uzadı, mallar gecikti. Ama kayada gemi kalmadı."); } }] }),
  g => ({ bg: "divan", t: _t("Senj'den kaçan çocuk"), who: ["casus"], x: _t("Uskok yuvası Senj'den bir çocuk kayıkla kaçıp sahile çıktı. Koynunda kalenin elle çizilmiş haritası var."), ch: [
    { t: _t("Haritayı Bosna beyine gönder"), main: true, fx: g => { kor(g, -18); fx.rel(g, "hab", -4); return _t("Harita doğru çıktı. Kalenin arka iskelesi bir gecede yandı."); } },
    { t: _t("Haritayı Venedik'e sat"), fx: g => { fx.gold(g, 7); fx.rel(g, "ven", 6); kor(g, -8); return _t("Balyos altını saydı, haritayı koynuna soktu. Uskoklar bu kez Venedik'le uğraşacak."); } },
    { t: _t("Çocuğu Enderun'a al"), fx: g => { adlMod(g, "saray", 2); fx.pres(g, 2); return _t("Çocuk ilk kez kendi yatağında uyudu. Haritayı duvarına astı."); } }] }),
  g => ({ bg: "divan", t: _t("Batıktan çıkan sandık"), who: ["reis"], x: _t("Dalgıçlar eski bir korsan batığından demir bir sandık çıkardı. Kapağında üç kilit var, içinden ses geliyor."), ch: [
    { t: _t("Burada, herkesin önünde açın"), main: true, chance: 0.6, fx: (g, ok) => { if (ok) { fx.gold(g, 12); return _t("Altınlar mermere saçıldı. Ses, dibindeki kurmalı saattenmiş."); } fx.pres(g, -1); return _t("İçinden deniz suyu ve öfkeli bir yengeç çıktı. Divan gülmemek için dudağını ısırdı."); } },
    { t: _t("Açmadan sahiplerini ara"), fx: g => { adlMod(g, "esnaf", 5); fx.pres(g, 1); return _t("Sandık İzmirli bir ailenin çıktı. Dedelerinin saatini duyunca ağladılar."); } },
    { t: _t("Dalgıçlara bırak"), fx: g => { adlMod(g, "reaya", 4); return _t("Dalgıçlar sandığı şarkıyla taşıdı. O köyde o yıl beş düğün oldu."); } }] }),
];
