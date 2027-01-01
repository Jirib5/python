// Gelenekler (1.19): her yıl tekrar eden işler.
//  Aynı sahne üst üste aynı sözle gelmez: her seferinde yeni bir durum ve o duruma özel bir seçenek eklenir.
//  İkinci seferden sonra oyuncu "Her yıl böyle olsun" diyebilir; iş dört yıl boyunca sessizce yürür, sonra yeniden sorulur.
import { _t } from "./i18n.js";
import { courtFx as fx, resolveChoice, choiceLock, scaledCost, grow } from "./court.js";
import { clamp } from "./util.js";
import { yillikSec } from "./yillik.js";

const SUS = 5;   // emirden sonraki dört yıl sorulmaz, beşincide yeniden sorulur
const G = g => { const C = g.court; if (!C.gelnk) C.gelnk = {}; return C.gelnk; };
const kay = (g, id) => G(g)[id] || (G(g)[id] = { n: 0, v: Math.floor(Math.random() * 5) });
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const niz = (g, v) => { g.court.nizam = clamp(g.court.nizam + v, 0, 100); };
const rus = (g, v) => { g.court.rusvet = clamp((g.court.rusvet || 0) + v, 0, 100); };

// x: duruma eklenen cümle; c: o yıla özel seçenek
export const OYUNLU = {};   // oyunla geçen yılların girişleri: yuzler.js doldurur
export const CESIT = {
  surre: [
    { x: _t("Bu yıl hac yolunda kuyuların kuruduğu haberi de geldi."), c: { t: _t("Kuyuları onart, sonra yolla"), cost: 22, fx: g => { fx.pres(g, 5); adl(g, "ulema", 3); adl(g, "reaya", 2); return _t("Hac yolunda yedi kuyu yeniden kazıldı. Hacılar suyun başında padişaha dua ediyor."); } } },
    { x: _t("Kâbe'nin altın oluğu yıllardır onarılmamış; Mekke şerifi yeni bir oluk istiyor."), c: { t: _t("Altın oluğu saray kuyumcularına yaptır"), cost: 26, fx: g => { fx.pres(g, 6); adl(g, "ulema", 5); return _t("Altın oluk ipek örtüler içinde yola çıktı. Üzerinde tuğran var."); } } },
    { x: _t("Bedevî şeyhleri bu yıl keselerini peşin istiyor; yoksa yolu açmayacaklar."), c: { t: _t("Kese yerine muhafız gönder"), fx: g => { if (Math.random() < 0.6) { fx.pres(g, 3); niz(g, 1); return _t("Beş yüz sipahiyi gören şeyhler yolu açtı. Kervan sağ salim vardı."); } fx.pres(g, -3); return _t("Çölde çatışma çıktı; kervan bir ay gecikti. Şeyhler bunu unutmayacak."); } } },
    { x: _t("Bir ihtiyar hattat, otuz yılda yazdığı mushafı surreyle Medine'ye yollamak istiyor."), c: { t: _t("Mushafı surrenin başına koy"), cost: 12, fx: g => { fx.pres(g, 2); adl(g, "ulema", 4); grow(g, "zeka", 0.3); return _t("Mushaf en öndeki devenin üstündeki kafeste yola çıktı. İhtiyar hattat Üsküdar'a kadar yürüdü."); } } },
    { x: _t("Surre emininin geçen yıl keselerden eksilttiği söyleniyor."), c: { t: _t("Emini değiştir, defteri saydır"), cost: 14, fx: g => { rus(g, -2); adl(g, "ulema", 2); return _t("Eski eminin konağında üç mühürlü kese bulundu. Yeni emin her keseyi iki şahitle saydı."); } } },
  ],
  irsaliye: [
    { x: _t("Bu yıl sandıkların arasında Habeş'ten gelen fildişi ve abanoz da var."), c: { t: _t("Fildişini Galata'da sattır"), fx: g => { fx.gold(g, 15); adl(g, "esnaf", 2); return _t("Frenk tüccarları fildişi için birbirini ezdi. Hazineye umulandan çok akçe girdi."); } } },
    { x: _t("Kahire'deki sipahiler ulufelerinin geciktiğini yazmış."), c: { t: _t("Bir payı Kahire sipahilerine bırak"), fx: g => { fx.gold(g, 7); fx.unrest(g, -0.02); fx.mor(g, 0.02); return _t("Kahire'de davullar çaldı. Sipahiler bir yıl daha kışlalarında duracak."); } } },
    { x: _t("Beylerbeyi, Süveyş'teki kadırgalar için kereste istiyor; Portekiz gemileri yine görülmüş."), c: { t: _t("Payın bir kısmıyla Süveyş'i donat"), fx: g => { fx.gold(g, 6); fx.pres(g, 3); grow(g, "siyasi", 0.3); return _t("Süveyş tersanesinde çekiç sesleri yükseldi. Hint yolundaki tüccarlar rahatladı."); } } },
    { x: _t("Kervanın yolunu Sina'da urban kesmiş; iki sandık eksik."), c: { t: _t("Urbanın üstüne asker sal"), fx: g => { fx.gold(g, 9); niz(g, 1.5); adl(g, "reaya", -1); return _t("Sandıklardan biri bulundu. Sina yolu bu kış sessiz."); } } },
    { x: _t("Nil'in taşkın ölçüsünü gösteren defter de geldi; hoca efendi inceliyor."), c: { t: _t("Vergiyi Nil ölçüsüne bağla"), fx: g => { fx.gold(g, 12); adl(g, "reaya", 3); grow(g, "zeka", 0.4); return _t("Az taşkında az vergi, çok taşkında çok vergi. Kahire'de köylü ilk kez defterdara gülümsedi."); } } },
  ],
  ramazan: [
    { x: _t("Bu bayram iki yakada mahyalar kurulmuş; kandiller Boğaz'a vuruyor."), c: { t: _t("Kayıkla Boğaz'a çık, halkın arasından geç"), fx: g => { fx.pres(g, 2); fx.unrest(g, -0.02); grow(g, "sosyal", 0.4); return _t("Saltanat kayığı kıyılara yakın geçti. Çocuklar kıyı boyunca koştu."); } } },
    { x: _t("Borç yüzünden zindanda yatan yüz kişinin listesi önünde."), c: { t: _t("Borçlarını öde, bayramı evlerinde geçirsinler"), cost: 9, fx: g => { adl(g, "reaya", 5); fx.pres(g, 2); return _t("Zindanın kapısı bayram sabahı açıldı. Kapının önünde yüz aile bekliyordu."); } } },
    { x: _t("Ocak ağaları bayramlaşmada sana en son geldi; herkes fark etti."), c: { t: _t("Ağaları yanına oturt, gönüllerini sor"), fx: g => { fx.mor(g, 0.04); grow(g, "ikna", 0.4); return _t("Ağalar önce sustu, sonra konuştu: odunları ıslak, ulufeleri geçti. Dinlemen bile yetti."); } } },
    { x: _t("Valide bu bayram bütün aileyi tek sofrada görmek istiyor."), c: { t: _t("Haremde büyük bir bayram sofrası kurdur"), cost: 5, fx: g => { const H = g.court.harem; if (H && H.huzur != null) H.huzur = clamp(H.huzur + 8, 0, 100); return _t("Çocuklar baklavaya, büyükler eski hikâyelere doydu. Harem o gece erken uyudu."); } } },
  ],
  kurban: [
    { x: _t("Rumeli'den gelen sürüler bu yıl cılız; sürü tüccarları otlakların kuruduğunu söylüyor."), c: { t: _t("Hassa sürülerinden halka kurbanlık ver"), cost: 7, fx: g => { adl(g, "reaya", 5); fx.unrest(g, -0.01); return _t("Her mahalleye bir koyun düştü. İmamlar hutbede adını iki kez andı."); } } },
    { x: _t("Derilerin kime gideceği yüzünden dericilerle vakıf mütevellileri kavgalı."), c: { t: _t("Derileri medrese talebesine vakfet"), fx: g => { adl(g, "ulema", 4); adl(g, "esnaf", -2); return _t("Derilerin parasıyla talebelere kışlık cüppe dikildi. Dericiler söylendi, ama sustu."); } } },
    { x: _t("Bir şehit kervanı sınırdan döndü; dullar sarayın kapısında."), c: { t: _t("İlk eti şehit ailelerine kendi elinle ver"), fx: g => { fx.mor(g, 0.04); fx.pres(g, 2); adl(g, "asker", 3); return _t("Kadınlardan biri oğlunun adını söyledi. Adı bütün gün aklında kaldı."); } } },
    { x: _t("Yabancı elçiler kurban törenini görmek için izin istedi."), c: { t: _t("Elçileri törene çağır"), fx: g => { for (const c of ["ven", "fra", "leh"]) if (g.c[c] && g.c[c].alive) fx.rel(g, c, 4); return _t("Elçiler avluda sessizce izledi. O akşam üç ayrı ülkeye üç ayrı mektup yazıldı."); } } },
  ],
  arzuhal: [
    { x: _t("Dilekçenin altında bu kez kadınların da mühürleri var: kocaları salgın borcu yüzünden kaçmış."), c: { t: _t("Kaçanların borcunu sil, köylerine çağır"), cost: 6, fx: g => { adl(g, "reaya", 6); fx.unrest(g, -0.02); return _t("Dağdan inenler tarlalarına döndü. O kış köylerde yeniden duman tüttü."); } } },
    { x: _t("İhtiyarların yanında on yaşında bir çocuk var; okuma bilen tek kişi oymuş, dilekçeyi o yazmış."), c: { t: _t("Çocuğu Enderun'a al, dilekçeyi kabul et"), fx: g => { adl(g, "reaya", 3); fx.pres(g, 2); return _t("Çocuk önce kapıya, sonra sana baktı. Yıllar sonra bu sarayda bir kâtip olacak."); } } },
    { x: _t("Dilekçede bir de köprü derdi var: yıkılan köprü yüzünden ürün pazara gidemiyor."), c: { t: _t("Köprüyü yaptır"), cost: 10, fx: g => { adl(g, "reaya", 4); adl(g, "esnaf", 3); niz(g, 1); return _t("Taş köprü güze yetişti. İlk geçen, üzüm yüklü bir araba oldu."); } } },
    { x: _t("Dilekçeyi getirenlerin yolda dövüldüğü anlaşılıyor; birinin kolu sargıda."), c: { t: _t("Yol kesenleri buldur, ihtiyarları koru"), fx: g => { niz(g, 2); adl(g, "reaya", 4); return _t("Yol kesenler valinin sekbanları çıktı. Vali özür için üç at yolladı; atlar geri gönderildi."); } } },
  ],
  harac: [
    { x: _t("Elçi bu yıl paranın yanında çalar saatler ve cam avizeler getirdi."), c: { t: _t("Saatleri Enderun'daki ustalara aç, inceletsin"), fx: g => { fx.gold(g, 12); grow(g, "zeka", 0.5); return _t("Ustalar bir saati söküp yeniden kurdu. Bu kez dakika da gösteriyor."); } } },
    { x: _t("Elçi, haracı 'hediye' diye yazdırmak istiyor; kelimeler uzun uzun tartışılıyor."), c: { t: _t("Kelimeyi ver, yüzde onu iste"), fx: g => { fx.gold(g, 18); fx.pres(g, -1); grow(g, "ikna", 0.4); return _t("Defterde 'hediye' yazıyor. Hazinede ise her zamankinden fazlası duruyor."); } } },
    { x: _t("Elçinin heyetinde sınır kalelerini soran bir mühendis var."), c: { t: _t("Mühendisi şehri gezdirip oyala"), fx: g => { fx.gold(g, 12); grow(g, "gozlem", 0.4); return _t("Mühendis üç hafta boyunca yalnız cami kubbesi gördü. Defterine kubbeleri çizdi."); } } },
  ],
};
// Süslü ad → çeşit anahtarı (eyalet arzuhalleri tek havuzdan beslenir)
const havuz = id => CESIT[id] ? id : id.split(":")[0];

// Aylık işleyişin sonunda: tekrar eden sahnelere yeni durum ekler; emri verilmiş işleri sessizce yürütür
export function gelenekIsle(g, R) {
  if (!g.court || !R || !R.events) return;
  const kal = [];
  for (const e of R.events) {
    const s = e.court, id = s && s.gel;
    if (!id) { kal.push(e); continue; }
    const K = kay(g, id);
    if (K.emir && g.y - K.at < SUS) {
      const c = s.ch[K.emir.i];
      if (c && c.t === K.emir.t && !choiceLock(g, c) && !(c.cost && g.c.osm.gold < scaledCost(g, c.cost))) {
        resolveChoice(g, s, c); (R.satir = R.satir || []).push(s.t + ": " + c.t); if (g.court.gelnk) { K.son = c.t; K.sonY = g.y; } continue;
      }
    }
    if (K.emir) { K.emir = null; s.x += " " + _t("Dört yıldır aynı usulle yürüyordu; bu yıl yeniden soruyorlar."); }
    s.gelN = s.ch.length;
    const oy = K.n % 2 === 0 && yillikSec(id); if (oy) { s.ch.splice(s.gelN, 0, oy); const Y = OYUNLU[havuz(id)]; if (Y && K.n > 0) { s.x = Y[(K.n / 2 - 1) % Y.length]; s.tam = 1; } }   // bir yıl oyunla, bir yıl yeni durumla
    else if (K.n > 0) {
      const H = CESIT[havuz(id)], V = H && H[(K.v = (K.v + 1) % H.length)];
      if (V) { V.g = g; s.x = V.tek ? V.x : V.x + " " + s.x; if (V.tek) s.tam = 1;   // yeni durum ilk cümledir: pencere önce onu gösterir
        s.ch.splice(s.gelN, 0, { ...V.c }); }
    }
    K.n++; s.gelSor = K.n >= 2 && !id.startsWith("arzuhal"); kal.push(e);
  }
  R.events = kal;
}
// Oyuncunun geçen seferki seçimi: kartın üstünde küçük bir işaret olur
export function usulYaz(g, s, c) { if (s && s.gel && g.court) { const K = kay(g, s.gel); K.son = c.t; K.sonY = g.y; } }
export const gecenYil = (g, s, c) => { const K = s && s.gel && g && g.court && G(g)[s.gel]; return !!(K && K.son === c.t && g.y - K.sonY === 1); };
// Seçim yapılınca: "Her yıl böyle olsun" işaretliyse emri yaz
export function gelenekYaz(g, s, i, r) {
  if (!s || !s.gel || !s.gelSor || i >= s.gelN || (r && (r.next || r.gameover))) return false;
  const K = kay(g, s.gel); K.emir = { i, t: s.ch[i].t }; K.at = g.y; return true;
}
