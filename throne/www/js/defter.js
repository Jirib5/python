// Hanedan defteri (2.34): Görevler > Saltanat'ta gelip geçen padişahlar, meraklarıyla; altında hanedanın sıradaki hedefleri.
//  Hedef dolunca şehnameci defteri huzura getirir (aylık iş: defterAy); her hedefin kendi sahnesi vardır. Kayıt: g.court.hd = { v: { hedef: 1 } }.
//  Yıl hedefleri bitmez: iki yüzden sonra her elli yılda bir yenisi yazılır.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { WHO_NAME, EXTRA_LOOKS } from "./court.js";
import { sec } from "./donus.js";
import { YAR, yaradilis } from "./yaradilis.js";

WHO_NAME.dsehname = _t("Şehnameci"); EXTRA_LOOKS.dsehname = { full: true, age: 62, skin: "#e0b896", robe: "#3a2a4a", trim: "#d8b45a", inner: "#ece2cc", hat: "sarik", mustache: true, beard: "#d8d2c6", beardLen: 0.6 };

const BAS = 1574 * 12 + 11, ay = g => g.y * 12 + g.m, D = g => g.court.dyn || [];
const OLC = {
  y: g => Math.floor((ay(g) - BAS) / 12), p: g => D(g).length + 1,
  u: g => Math.floor(Math.max(ay(g) - (g.court.culus ?? BAS), ...D(g).map(d => d.to - d.from)) / 12),
  m: g => new Set([...D(g).map(d => d.y), g.court.yar && g.court.yar.id].filter(Boolean)).size,
  a: g => (g.court.muh && g.court.muh.altin) || 0,
};
const SOZ = {
  y: n => _t`Hanedan ${n} yıl tahtta kalsın`, p: n => _t`Taht ${n}. padişaha geçsin`, u: n => _t`Bir padişah ${n} yıl hüküm sürsün`,
  m: n => _t`Tahtta ${n} ayrı merak görülsün`, a: n => n > 1 ? _t`${n} altın yıl yaşansın` : _t("Bir altın yıl yaşansın"),
};
// [ölçü, sayı, [yer, kişiler, nesne, başlık, anlatı, seçenekler]]
const H = [
  ["a", 1, ["harem", ["dsehname"], "altin", _t("İlk altın yaprak"), _t("Şehnameci deftere ince bir altın yaprak yapıştırıyor: \"Dört mevsimin dördü de mühürlü, hünkârım. Böyle bir yılı dedem anlatırdı.\""), [
    [_t("Dedesini de deftere yaz"), "s2 p2", _t("Eli titredi. O satır defterin en düzgün satırı oldu.")],
    [_t("Aynı altından çarşıya da dağıt"), "e4 r2", _t("O gün Kapalıçarşı'da kimse pazarlık etmedi."), 10]]]],
  ["p", 2, ["divan", ["dsehname", "valide"], "kitap", _t("İkinci sayfa"), _t("Defterin ilk sayfası dolmuş. Şehnameci kalemi sana uzattı: \"İkinci sayfanın ilk kelimesini padişahlar kendi yazar.\""), [
    [_t("Senden öncekinin adını yaz"), "s3 u2", _t("Valide başını çevirdi. Mürekkep kuruyana kadar kimse konuşmadı.")],
    [_t("Kendi adını yaz"), "p4", _t("Harfler biraz büyük oldu. Şehnameci gülümsedi: \"Hepsi böyle başlar.\"")]]]],
  ["y", 25, ["sehir", ["dsehname", "koylu"], "ekmek", _t("Çeyrek asır"), _t("Hanedanın bu kolu yirmi beş yıldır tahtta. Köyünden yürüyüp gelen köy kethüdası elini uzattı: \"İlk yıl doğan oğlum bugün evlendi. Sofrada bir tabak size ayırdık.\""), [
    [_t("Tabağı ye, düğüne hediye yolla"), "r5 p2", _t("Hediyeyi götüren çavuş üç gün dönmedi. Köy bırakmamış."), 8],
    [_t("Kethüdayı sarayda ağırla"), "r3 s1", _t("Has Oda'nın kapısını görünce çarığını çıkardı; bir daha giydiremediler.")]]]],
  ["u", 20, ["harem", ["dsehname"], "saat", _t("Yirmi yılın sesi"), _t("Şehnameci eski sayfaları okuyor. Aynı padişahın adı yirmi yıldır her satırda. \"Kalemim adınızı artık kendi yazıyor, hünkârım.\""), [
    [_t("En kötü günü oku"), "n4 u2", _t("Okudu. İkiniz de o günü başka türlü hatırlıyordunuz; defterdeki doğruydu.")],
    [_t("En güzel günü oku"), "p3 s2", _t("Sayfanın arasından kurumuş bir gül düştü. Kimin koyduğunu ikiniz de bilmiyordunuz.")]]]],
  ["m", 3, ["divan", ["dsehname"], "usturlap", _t("Üç ayrı el"), _t("Defterin kenarında üç ayrı iz var: üç padişah, üç ayrı merak. Şehnameci soruyor: \"Eşyalarını bir odada toplayalım mı?\""), [
    [_t("Oda kurulsun, kapısı açık dursun"), "u3 e2 p2", _t("İlk hafta içeri giren çıraklar bir şeye dokunmadı. İkinci hafta soru sormaya başladılar."), 12],
    [_t("Her eşya sahibinin türbesine"), "u2 s2", _t("Türbedarlar o günden sonra tozu daha yavaş aldı.")]]]],
  ["p", 4, ["gece", ["dsehname"], "fener", _t("Dört imza"), _t("Gece yarısı şehnameci kapıda. Dört padişahın imzasını yan yana koymuş: \"Birincisi keskin, ikincisi aceleci, üçüncüsü yorgun. Sizinki hangisi olsun?\""), [
    [_t("Bir kez daha imzala"), "n3 p2", _t("Bu imza öncekilere benzemedi. Şehnameci altına tarih atmadı; \"beklesin\" dedi.")],
    [_t("\"Onu sen söyle\""), "u2 p1", _t("Uzun uzun baktı. \"Acelesi yok gibi,\" dedi. Bunu iltifat saydın.")]]]],
  ["y", 50, ["sehir", ["dsehname", "yesnaf"], "fener", _t("Yarım asırlık taht"), _t("Elli yıl doldu. Esnaf üç gün kepenk kapatıp şenlik istiyor; şehnameci defterin cildini yenilemek için aynı parayı istiyor."), [
    [_t("Şenlik kurulsun"), "e4 r4 p3", _t("Üçüncü gece Haliç'te o kadar kandil yandı ki kuşlar sabah sandı."), 25],
    [_t("Cilt yenilensin"), "u4 n3", _t("Yeni cilt ağır oldu. İki kişi taşıyor, üçüncüsü yol açıyor."), 25],
    [_t("İkisi de beklesin"), "g8 e-2", _t("Hazine rahatladı. Defterin sırtı biraz daha çatladı.")]]]],
  ["a", 5, ["harem", ["dsehname", "ybahcivan"], "lale", _t("Beşinci altın yaprak"), _t("Beş altın yıl. Çiçekçibaşı her biri için bir lale yetiştirmiş; beşincisi daha açmadı."), [
    [_t("Açana kadar başında bekle"), "s3 p3", _t("Üçüncü sabah açtı. Rengini görenler susup birbirine baktı.")],
    [_t("Soğanlarını beş şehre yolla"), "r4 e2", _t("Bir yıl sonra beş şehirden beş mektup geldi. Hepsi aynı şeyi soruyordu: bir daha ne zaman?")]]]],
  ["m", 6, ["harem", ["dsehname", "valide"], "yay", _t("Odadaki çocuk"), _t("Merak odasında altı padişahın eşyası duruyor. İçeride bir şehzade yakalanmış; elinde büyük dedesinin yayı var."), [
    [_t("Yanına otur, nasıl tutulacağını göster"), "s4 a2", _t("Ok tavana saplandı. Orada kaldı; altına kimse sedir koymuyor.")],
    [_t("Odayı bütün şehzadelere aç"), "s3 u3", _t("Akşama her eşyanın yeri değişmişti. Şehnameci hiçbirini düzeltmedi.")]]]],
  ["u", 35, ["divan", ["dsehname"], "divit", _t("Kalem yoruldu"), _t("Bir saltanatta otuz beş yıl. Şehnameci kırılmış kalemlerini bir kutuya dizmiş: \"Her biri iki yılınızı yazdı.\""), [
    [_t("Kutuyu yanında sakla"), "p4 n2", _t("Çekmecede bir yer açıldı. Bazı geceler kapağını kaldırıp saydın.")],
    [_t("Ona dinlenmesi için bir ev ver"), "u4 p2", _t("Evi aldı, dinlenmedi. Ertesi sabah aynı saatte aynı minderdeydi."), 12]]]],
  ["p", 7, ["divan", ["dsehname", "yeniceri"], "kese", _t("Kapıdaki aile"), _t("Yeniçeri ağası en yaşlı neferini getirdi: \"Bu adamın dedeleri yedi cülusta da kapıda nöbet tutmuş.\" Nefer sana bakıp, \"Dedem sizi biraz daha uzun anlatmıştı,\" dedi."), [
    [_t("Hangisi en iyisiydi, sor"), "a3 p2", _t("\"Bahşişi geciktirmeyeni, derdi dedem.\" Bütün avlu güldü, ağa gülmedi.")],
    [_t("Kapının anahtarını ona ver"), "a4 d3", _t("Her gece kapıyı iki kez yokluyor. İkincisi, dedi, alışkanlıktan.")]]]],
  ["y", 100, ["gece", ["dsehname"], "kitap", _t("Yüz yıllık defter"), _t("Yüz yıl. Şehnameci ilk sayfayı açtı: Kütahya'dan gelen genç bir padişahın yazısı. Kenarında bir not var: \"Bunu okuyan, uyanık kalsın.\""), [
    [_t("Altına cevabını yaz"), "p5 n3", _t("Ne yazdığını kimse görmedi. Şehnameci sayfayı kapatırken gözünü kaçırdı.")],
    [_t("Sayfayı halka okut"), "r5 u3", _t("Meydanda okundu. O gece bekçiler, evlerin çoğunda ışık yandığını söyledi.")]]]],
  ["m", 12, ["harem", ["dsehname", "yusta"], "sedef", _t("On iki çekmeceli dolap"), _t("Sedefkâr on iki çekmeceli bir dolap yapmış; her çekmecede bir padişahın merakı. \"On üçüncüyü de açtım,\" diyor. \"O boş. Gelecek olanın.\""), [
    [_t("Boş çekmeceye bir not bırak"), "p5 s3", _t("Kâğıdı katlayıp koydun. Dolap kapanırken sedef yıldızlar ışığı tuttu.")],
    [_t("Dolabı medreseye ver"), "u5 e3", _t("Talebeler çekmeceleri sırayla açıyor. En çok boş olanın başında duruyorlar.")]]]],
  ["p", 12, ["divan", ["dsehname", "sadr"], "muhur", _t("On iki tuğra"), _t("On iki tuğra tek bir kâğıda işlenmiş. Sadrazam parmağıyla sayıyor: \"Aralarında bir tanesi bile ötekine benzemiyor.\""), [
    [_t("Kâğıdı Divan'ın duvarına as"), "n4 p3", _t("O günden sonra vezirler söze başlamadan önce duvara bakıyor.")],
    [_t("Bir benzerini her eyalete yolla"), "r3 e2 n2", _t("Uzak bir kalede kâğıdı sancak direğine asmışlar. Yağmurda bile indirmiyorlar."), 15]]]],
  ["y", 150, ["liman", ["dsehname", "reis"], "gemi", _t("Yüz elli yılın gemisi"), _t("Tersanede en eski gemi hâlâ yüzüyor. Reis güvertesine vurdu: \"İçinde ilk günden bir tek çivi kaldı, hünkârım. Ama adı aynı.\""), [
    [_t("O çiviyi de yerinde bırak"), "m5 p3", _t("Marangozlar çevresinden dolaştı. Denizciler sefere çıkarken ona dokunuyor.")],
    [_t("Gemiyi karaya çek, çocuklar gezsin"), "r4 u2", _t("Her cuma dümeninin başında kavga çıkıyor. Hepsi kaptan.")]]]],
  ["y", 200, ["sehir", ["dsehname"], "harita", _t("İki yüz yıl"), _t("Şehnameci tek başına defteri taşıyamıyor; dört hamal getirmiş. \"Hünkârım,\" diyor, \"bunu baştan sona okuyan kimse kalmadı. Bir kişi okusun isterim.\""), [
    [_t("\"Ben okurum\""), "p6 n4", _t("Kırk gece sürdü. Son sayfaya geldiğinde kalem hâlâ ıslaktı.")],
    [_t("Her eve bir sayfa yolla"), "r6 e3", _t("Şimdi defter hiçbir yerde ve her yerde. Herkes kendi sayfasını biliyor."), 30]]]],
];
const ELLI = n => ["gece", ["dsehname"], "kitap", _t`${n} yıllık taht`, _t`Defterin ${n}. yılı bugün yazıldı. Şehnameci artık eskisinin torunu; aynı minderde oturuyor, aynı sözü söylüyor: "Yeni bir cilt gerekecek, hünkârım."`, [
  [_t("Yeni cilt hazırlansın"), "u4 p4", _t("Boş sayfaların kokusu odaya yayıldı."), 25],
  [_t("Son sayfanın kenarına yazın"), "g6 n2", _t("Harfler küçüldü. Okumak için pencereye yaklaşmak gerekiyor.")]]];

const say = g => { const C = g.court, h = C.hd || (C.hd = { v: {} }); return h.v; };
// sıradaki hedefler: her ölçünün alınmamış ilk basamağı
export function siradaki(g) {
  const v = say(g), L = []; for (const k of ["y", "p", "u", "m", "a"]) { let h = H.find(x => x[0] === k && !v[k + x[1]]); if (!h && k === "y") { let n = 250; while (v["y" + n]) n += 50; h = ["y", n, ELLI(n)]; } if (h) L.push({ k, n: h[1], s: Math.min(OLC[k](g), h[1]), sc: h[2], soz: SOZ[k](h[1]) }); }
  return L.sort((a, b) => b.s / b.n - a.s / a.n);
}
// ay sonu: dolan bir hedef varsa ve o ay divan kalabalık değilse defter gelir
export function defterAy(g, R) {
  const C = g.court; if (!C || !C.sehzade || g.player !== "osm" || C.dead || C.collapsed || !R || !R.events || R.events.filter(e => e.court).length > 1) return;
  const h = siradaki(g).find(x => x.s >= x.n); if (!h) return; say(g)[h.k + h.n] = 1;
  const c = h.sc; R.events.push({ court: { bg: c[0], who: c[1].map(w => w === "sadr" ? C.sadr : w).filter(Boolean), nes: c[2], t: c[3], x: c[4], tam: 1, donus: 1, ch: c[5].map((s, i) => sec(g, s, i)) } });
}
export function defterHtml(g) {
  const C = g.court; if (!C || !C.sehzade) return "";
  const yil = m => Math.floor(m / 12), Y = yaradilis(g), ad = id => { const y = YAR.find(x => x[0] === id); return y ? y[1] : ""; };
  const L = D(g).map(d => ({ n: d.n, y: ad(d.y), a: d.from, b: d.to })).concat({ n: String(g.c.osm.ruler[0]).replace(/^(Sultan|Şehzade|Prince) /, ""), y: Y ? Y[1] : "", a: C.culus ?? BAS, b: ay(g), s: 1 }), top = Math.max(60, ...L.map(x => x.b - x.a));
  const li = L.slice(-6).reverse().map(x => `<li${x.s ? ' class="s"' : ""}><b>${esc(x.n)}</b><span>${yil(x.a)}–${x.s ? "" : yil(x.b)}${x.y ? " · " + esc(x.y) : ""}</span><u class="pip"><i style="width:${Math.max(4, Math.round((x.b - x.a) / top * 100))}%"></i></u></li>`).join("");
  const he = siradaki(g).slice(0, 3).map(x => `<li><span>${esc(x.soz)}</span><b>${x.s}/${x.n}</b><u class="pip"><i style="width:${Math.max(3, Math.round(x.s / x.n * 100))}%"></i></u></li>`).join("");
  return `<div class="card hd-c"><h3>${esc(_t("Hanedan defteri"))} · ${Object.keys(say(g)).length}</h3>${Y ? `<p class="hd-y"><b>${esc(Y[1])}.</b> ${esc(Y[2])}</p>` : ""}<div class="hd-g"><ul class="hd-l">${li}</ul><ul class="hd-h">${he}</ul></div></div>`;
}
