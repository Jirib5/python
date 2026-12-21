// Yılları yaşa (1.16): 1567–1574, sekiz kısa bölüm. Her yılda bir sancak kararı, bir aile mektubu ve yılın odağı var.
// Her adımdan sonra kaydedilir; oyuncu çıkıp aynı yıldan devam edebilir.
import { _t } from "./i18n.js";
import { EXTRA_LOOKS, WHO_NAME, PASHA_LOOK } from "./court.js";
import { TRAITS } from "./config.js";
import { FOCUS, focusGain } from "./yillar.js";

export const YIL_KEY = "empeira_yillar";
export const yilKayit = () => { try { return JSON.parse(localStorage.getItem(YIL_KEY)) || null; } catch (e) { return null; } };
export const yilSil = () => { try { localStorage.removeItem(YIL_KEY); } catch (e) {} };
const yaz = M => { try { localStorage.setItem(YIL_KEY, JSON.stringify({ name: M.name, traits: M.traits, rels: M.rels, yil: M.yil, adim: M.adim, odak: M.odak })); } catch (e) {} };

EXTRA_LOOKS.kucuk = { full: true, age: 10, skin: "#efc9aa", robe: "#2f6b55", trim: "#e3c06a", inner: "#f4ead2", hat: "takke", cap: "#b0222e" };
EXTRA_LOOKS.ismihan = { full: true, woman: true, age: 27, skin: "#efcfb4", robe: "#5a3a6a", trim: "#f0d79a", inner: "#f4e6cc", hat: "yasmak", cap: "#2a5a5a", jewel: true, scarf: "#eef2ee", pearls: true };
EXTRA_LOOKS.koylu2 = { plume: false, full: true, age: 52, skin: "#b9805a", robe: "#6a5038", trim: "#8a7050", inner: "#d8c8a8", hat: "sarik", mustache: true, beard: "#8a8076", beardLen: 0.7 };
EXTRA_LOOKS.lalan = { full: true, age: 60, skin: "#d6a684", robe: "#3a4a2a", trim: "#c9a24a", inner: "#e8e0cc", hat: "kallavi", beard: "#d8d4cc", beardLen: 1 };
EXTRA_LOOKS.babaSelim = { full: true, age: 45, skin: "#e6b692", robe: "#8a2a2a", trim: "#e8c27a", inner: "#efe4cc", hat: "kavuk", top: "#f4ede0", plume: true, beard: "#a8703a", beardLen: 0.8, mustache: true };
EXTRA_LOOKS.annen = { ...PASHA_LOOK("valide"), age: 42 };
Object.assign(WHO_NAME, { annen: _t("Annen Nurbanu"), kucuk: _t("Küçük Mustafa"), ismihan: _t("Ablan İsmihan"), koylu2: _t("Köyün ihtiyarı"), lalan: _t("Lalan"), babaSelim: _t("Baban Sultan Selim") });

// Etki: yetenek adı ya da yakınlık adı → miktar
const TS = new Set(TRAITS.map(t => t.id));
function etki(M, e) { for (const k in e) { if (TS.has(k)) M.traits[k] = (M.traits[k] ?? 10) + e[k]; else if (k === "itibar") M.rels.itibar = (M.rels.itibar ?? 10) + e[k]; else if (k === "iz") M.rels[e.iz] = 1; else M.rels[k] = Math.max(0, Math.min(100, (M.rels[k] ?? 30) + e[k])); } }

// c: karar (kim, başlık, metin, seçenekler) · m: mektup (kimden, metin, cevaplar). Seçenek: [düğme, sonuç, etki]
export const YILLAR = [
  { y: 1567, se: 1,
    c: { who: "koylu2", t: _t("İki köy, bir su"), x: _t("İki köy değirmenin suyu için kavga etti; bir çocuğun başı yarıldı. Lalan sana bakıyor: \"Bu davayı siz görün, şehzadem.\"\n\nO yaz Yemen ayaklandı, İstanbul'un gözü oradaydı. Sancağın küçük dertleri sana kaldı."), o: [
      [_t("Atına bin, suyu yerinde gör"), _t("Değirmenin arkını kendi gözünle gördün. Hileyi yapan taş yerinden oynatılmıştı."), { gozlem: 2, itibar: 2 }],
      [_t("Eski defterleri aç, hakkı oradan bul"), _t("Dedenin zamanından kalma bir hüccet çıktı. İki köy de sustu."), { siyasi: 2, sabir: 1 }],
      [_t("İki ihtiyarı aynı sofraya oturt"), _t("Sofradan kalktıklarında suyu gün aşırı paylaşmaya söz vermişlerdi."), { ikna: 2, itibar: 1 }]] },
    m: { who: "murad", t: _t("Manisa'dan mektup"), x: _t("\"Kardeşim. Oğlum Mehmed yürümeye başladı; sana benzettiler, güldüm. Bu güz av var. Gelir misin?\""), o: [
      [_t("\"Geliyorum ağabey.\""), _t("Üç gün birlikte at sürdünüz. İkiniz de tahttan hiç söz etmediniz."), { murad: 6, binicilik: 1 }],
      [_t("\"Sancağı bırakamam; yeğenime bir tay yolluyorum.\""), _t("Tay Manisa'ya vardı. Mehmed ona senin adını vermiş."), { murad: 4, itibar: 1 }],
      [_t("Kısa ve ölçülü bir cevap yaz"), _t("Mektubun kusursuzdu. Belki de fazla kusursuz."), { murad: -3, siyasi: 1 }]] } },
  { y: 1568, se: 0,
    c: { who: "ferhad", t: _t("Yolda eşkıya"), x: _t("Domaniç geçidinde bir kervan soyuldu. Ferhad Ağa eyerini vurmuş: \"Buyruğunuz, şehzadem?\"\n\nBatıda Habsburglarla barış yapıldı; sefer bekleyen işsiz levent dağlara çıktı."), o: [
      [_t("Ferhad'la birlikte sen de çık"), _t("Üç gece dağda yattın. Eşkıyanın reisi, seni görünce silahını yere bıraktı."), { cesaret: 2, kuvvet: 1, ferhad: 4 }],
      [_t("Geçidi Yörüklere emanet et"), _t("Yörükler dağın her taşını bilir. O kış geçitten bir tek düğme bile eksilmedi."), { sosyal: 2, siyasi: 1 }],
      [_t("Levendi bağışla, kapına asker yaz"), _t("On iki eşkıya, on iki muhafız oldu. İkisi kaçtı; onu ömür boyu sana bağlı."), { ikna: 2, itibar: 1, sabir: 1 }]] },
    m: { who: "annen", t: _t("Annenin mektubu"), x: _t("\"Oğlum. Haremin duvarları kalın ama sesler geçiyor. Bir isteğin varsa bana yaz, babana değil.\""), o: [
      [_t("\"Senden dua isterim, anne.\""), _t("Annen mektubu koynunda taşıyormuş; ablandan duydun."), { anne: 6 }],
      [_t("\"Divanda kim kimin yanında, onu yaz.\""), _t("Uzun, dikkatli bir mektup geldi. Annen devleti sandığından iyi biliyor."), { siyasi: 2, anne: 2 }],
      [_t("\"Küçük kardeşlerime göz kulak ol.\""), _t("\"Onlar benim karnımdan değil\" diye yazdı, \"ama senin hatırın için bakarım.\""), { anne: 2, sosyal: 1, iz: "kardesGoz" }]] } },
  { y: 1569, se: 2,
    c: { who: "yoruk", t: _t("İstanbul yanıyor"), x: _t("İstanbul'da büyük yangın çıktı; mahalleler kül oldu. Karaca Bey'in katırları hazır: \"Ne yükleyelim, şehzadem?\""), o: [
      [_t("Kereste ve kiremit yolla"), _t("Kütahya keresteleri iki mahallenin çatısı oldu. Baban ilk kez divanda adını andı."), { baba: 5, itibar: 2 }],
      [_t("Evsiz kalanlara zahire yolla"), _t("Çuvalların üstünde senin mührün vardı. İstanbullu o mührü tanıdı."), { itibar: 3, sosyal: 1 }],
      [_t("Kendin git, yardımı yerinde gör"), _t("İzin istedin, izin gelmedi. Yine de istediğini herkes duydu."), { cesaret: 2, baba: -1, itibar: 2 }]] },
    m: { who: "ismihan", t: _t("Ablandan mektup"), x: _t("\"Paşa, Don ile İdil'i bir kanalla birleştirmek istedi; kış ve Tatar bırakmadı. Geceleri uyumuyor. Sen olsan ne derdin ona?\""), o: [
      [_t("\"Doğru işti, erken geldi. Yine denesin.\""), _t("Sokollu cevabı iki kez okumuş."), { sokollu: 6, zeka: 1 }],
      [_t("\"Askerin kışlığı düşünülmeden sefer olmaz.\""), _t("\"Doğru söylüyor\" demiş Paşa. Yüzü gülmemiş ama."), { sokollu: 2, siyasi: 2 }],
      [_t("\"Onu boş ver, sen nasılsın abla?\""), _t("\"Bunu bana soran bir tek sensin\" diye yazdı."), { sosyal: 2, sokollu: 1 }]] } },
  { y: 1570, se: 0,
    c: { who: "ferhad", t: _t("Kıbrıs seferi"), x: _t("Ferman geldi: Kütahya'dan üç yüz sipahi Kıbrıs'a gidecek. Avlu at ve demir kokuyor. Kapıda kadınlar, çocuklar bekliyor."), o: [
      [_t("Her birini adıyla uğurla"), _t("Üç yüz ad ezberledin. Dönenler bunu ömür boyu anlattı."), { sabir: 1, sosyal: 2, itibar: 2 }],
      [_t("Geride kalanların kışlığını üstlen"), _t("Kıbrıs'ta Kütahyalılar en rahat uyuyan askerdi: evlerinde un vardı."), { siyasi: 1, itibar: 3 }],
      [_t("\"Ben de gideyim\" diye babana yaz"), _t("Cevap tek satır: \"Şehzadenin yeri sancağıdır.\" Altında, silinmiş bir \"aferin\" okunuyordu."), { cesaret: 3, baba: 2 }]] },
    m: { who: "babaSelim", t: _t("Babandan bir gazel"), x: _t("\"Oğlum, dün gece şunu yazdım:\n\nBiz bülbül-i muhrik-dem-i şekvâ-yı firâkız\nÂteş kesilir geçse sabâ gülşenimizden.\n\nBeğendin mi?\""), o: [
      [_t("Aynı vezinle iki beyit yazıp yolla"), _t("\"Vezni aksamış\" diye cevap verdi baban. \"Ama yüreği yerinde.\""), { baba: 6, zeka: 1 }],
      [_t("\"Ayrılık en çok sana yakışıyor, baba.\""), _t("Bir daha uzun uzun yazdı. İlk kez devletten değil, kendinden."), { baba: 5, sosyal: 1 }],
      [_t("\"Kıbrıs'taki askere de iki satır yazsan?\""), _t("Uzun süre cevap gelmedi. Sonra duydun: orduya hilat yollamış."), { baba: -1, siyasi: 2, itibar: 1 }]] } },
  { y: 1571, se: 2,
    c: { who: "lalan", t: _t("İnebahtı'dan dönmeyenler"), x: _t("Donanma İnebahtı'da yandı. Camide gıyabi namaz kılındı; saflarda kırk dul, yüz yetim vardı.\n\nLalan fısıldadı: \"Kesede çok yok, şehzadem.\""), o: [
      [_t("Kendi gelirinden yetimlere maaş bağla"), _t("O kış sofranda et azaldı. Çocuklar seni \"baba\" diye çağırdı."), { itibar: 3, sabir: 1, iz: "adalet" }],
      [_t("Dullar için bir dokuma işliği aç"), _t("Bir yıl sonra işlik kendi ekmeğini çıkarıyordu. Kütahya kumaşı İznik'e kadar gitti."), { zeka: 1, siyasi: 2, itibar: 1 }],
      [_t("Kapı kapı dolaş, başsağlığı dile"), _t("Kırk kapı, kırk hikâye. Bazılarını hiç unutmadın."), { sosyal: 3, itibar: 1 }]] },
    m: { who: "kucuk", t: _t("Topkapı'dan, eğri büğrü bir yazı"), x: _t("\"Ağabey, ben Mustafa. Osman kılıcımı kırdı. Süleyman'ın dişi çıktı. Abdullah hep ağlıyor. Bana Kütahya'dan tahta kılıç yollar mısın?\""), o: [
      [_t("Kılıcı kendi elinle yont, yolla"), _t("\"Çok güzel\" diye yazdı. Yanına bir de at resmi çizmiş; beş bacaklı."), { kuvvet: 1, sosyal: 1, iz: "mustafaKilic" }],
      [_t("Hepsine birer oyuncak yolla"), _t("Beş küçük paket gitti, beş küçük mühür döndü: hepsi parmak izi."), { sosyal: 2, iz: "mustafaKilic" }],
      [_t("\"Büyüyünce sana gerçeğini vereceğim.\""), _t("\"Söz mü?\" diye yazdı. \"Söz\" dedin."), { sabir: 1, iz: "mustafaSoz" }]] } },
  { y: 1572, se: 3,
    c: { who: "koylu2", t: _t("Yeni donanmaya kereste"), x: _t("Tersane bir kışta yüzlerce gemi istiyor. Kütahya ormanından bin çam kesilecek. Köylü karda çalışacak."), o: [
      [_t("Ücretini peşin ver"), _t("Keresteler vaktinden önce indi. Köylü ilk kez bir fermana güldü."), { itibar: 2, siyasi: 1 }],
      [_t("Bir yıl vergi bağışla, gönüllü çağır"), _t("Beklediğinin iki katı geldi. Baltaların sesi dağdan şehre duyuldu."), { ikna: 2, itibar: 1 }],
      [_t("Baltayı alıp ormana sen de gir"), _t("Ellerin su topladı. Köylüler o çama senin adını kazıdı."), { kuvvet: 2, dayaniklilik: 2 }]] },
    m: { who: "sokollu", t: _t("Sokollu'dan tek satır"), x: _t("\"Venedik elçisine dedim ki: siz sakalımızı tıraş ettiniz, biz kolunuzu kestik. Kütahya bunu nasıl konuşuyor?\""), o: [
      [_t("\"Gülüyorlar Paşam. Sonra vergiyi soruyorlar.\""), _t("\"Doğru söyleyen bir göz lazımdı\" diye cevapladı."), { sokollu: 6, gozlem: 1 }],
      [_t("\"Sizi hayırla anıyorlar.\""), _t("Paşa övgüyü sever ama hemen unutur."), { sokollu: 2 }],
      [_t("\"Önce babamı ansınlar, Paşam.\""), _t("Mektup babanın da eline geçti. İkisi de seni bir kenara yazdı."), { baba: 4, sokollu: -2, cesaret: 1 }]] } },
  { y: 1573, se: 1,
    c: { who: "yahya", t: _t("Manisa'dan bir çift göz"), x: _t("Seyis Bekir'in koynundan bir kâğıt çıktı: kimlerle görüştüğün, saat saat. Mektup Manisa'ya gidecekti."), o: [
      [_t("Kâğıdı düzelt, yerine yenisini koy"), _t("Artık Manisa, Kütahya'dan yalnızca senin istediğini okuyor."), { siyasi: 2, gozlem: 1, iz: "casus" }],
      [_t("Adamı hediyeyle ağabeyine geri yolla"), _t("\"Sorsaydın söylerdim ağabey\" diye not düştün. Murad utandı, adamı kovdu."), { murad: 5, cesaret: 1 }],
      [_t("Görmezden gel, bekle"), _t("Bekir seni üç ay daha izledi. Sonra gelip ayağına kapandı."), { sabir: 3 }]] },
    m: { who: "kucuk", t: _t("Mustafa artık düzgün yazıyor"), x: _t("\"Ağabey, on iki yaşındayım. Kılıcın baş ucumda. Osman'la senin yanına gelmek istiyoruz. Babam 'yaza' dedi. Yaza gelir miyiz?\""), o: [
      [_t("\"Odanız hazır.\""), _t("İki küçük yatak yaptırdın. Yaz geçti; izin gelmedi."), { sosyal: 1, iz: "mustafaOda" }],
      [_t("\"Ben gelirim; siz bekleyin.\""), _t("\"Bekliyoruz\" diye yazdı. Altında dört imza daha vardı."), { iz: "mustafaSoz", sabir: 1 }],
      [_t("\"Önce derslerini bitir bakalım.\""), _t("\"Bitirdim bile\" diye cevap geldi, bir hafta sonra."), { zeka: 1, iz: "mustafaKilic" }]] } },
  { y: 1574, se: 3,
    c: { who: "lalan", t: _t("Babanın eli titriyor"), x: _t("Tunus alındı, İstanbul donandı. Ama babanın son fermanında imza titrek. Lalan kapıyı kapattı: \"Hazırlık yapalım mı, şehzadem?\""), o: [
      [_t("Babana Kütahya'nın en iyi hekimini yolla"), _t("Hekim geri dönmedi. Ama baban son mektubunda \"oğlum\" diye yazmıştı."), { baba: 6, anne: 3 }],
      [_t("Ferhad'a söyle, atlar hazır dursun"), _t("Kimse bir şey sormadı. Ahırda kırk at, her gece eyerli yattı."), { cesaret: 2, ferhad: 5, murad: -3 }],
      [_t("Hiçbir şey yapma; konuşulur"), _t("Kar yağdı. Sen bekledin. Bekleyen adamın yüzünü kimse okuyamadı."), { sabir: 3, gozlem: 1 }]] },
    m: { who: "annen", t: _t("Annenden, aceleyle yazılmış"), x: _t("\"Baban hamamda düştü. Kapıları kapattılar. Oğlum, kulağın İstanbul'da olsun. Bu mektubu yak.\""), o: [
      [_t("Mektubu yak"), _t("Kâğıt kıvrıldı, mühür eridi. Dışarıda kar başladı."), { siyasi: 1, anne: 3 }],
      [_t("Mektubu sakla"), _t("Kuşağının içine koydun. Annenin eli değmiş son kâğıttı belki."), { anne: 4, cesaret: 1 }]] } },
];

const BOLME = 8;
// Yılın odağı: seçilen yetenekler o yıl daha çok büyür
function odakUygula(M, f) { for (const tr of TRAITS) M.traits[tr.id] = (M.traits[tr.id] ?? tr.start) + focusGain(f, tr.id) / BOLME; if (f.itb) M.rels.itibar = (M.rels.itibar ?? 10) + f.itb / BOLME; (M.odak = M.odak || []).push(f.id); }

// Bir sonraki ekran: { sahne } ya da bitti (null)
export function yilSahnesi(M) {
  const Y = YILLAR[M.yil]; if (!Y) return null;
  const bg = { yil: Y.y, se: Y.se }, sec = (o, son) => o.map((a, i) => ({ t: a[0], main: i === 0, fx: () => { etki(M, a[2]); son(); return { text: a[1] }; } })), ileri = () => { M.adim++; if (M.adim > 2) { M.adim = 0; M.yil++; } yaz(M); };
  if (M.adim === 0) return { bg: "yil", yil: bg, t: Y.y + " · " + Y.c.t, who: [Y.c.who], x: Y.c.x, ch: sec(Y.c.o, ileri) };
  if (M.adim === 1) return { bg: "yil", yil: { ...bg, mektup: 1 }, t: Y.y + " · " + Y.m.t, who: [Y.m.who], x: Y.m.x, tam: true, ch: sec(Y.m.o, ileri) };
  return { bg: "yil", yil: { ...bg, odak: 1 }, t: _t("Bu yıl en çok neye vakit ayırdın?"), who: [], x: _t`${Y.y} yılı bitiyor. ${16 + M.yil} yaşındasın.`, ch: FOCUS.map((f, i) => ({ t: f.t, main: i === 0, fx: () => { odakUygula(M, f); ileri(); return {}; } })) };
}
export const yilBasla = M => { M.yil = M.yil || 0; M.adim = M.adim || 0; yaz(M); };
