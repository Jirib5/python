// Annenin yeni sohbetleri (2.34).
//  Annenin sandığı: sekiz eşya, sekiz hatıra. Günde bir tane; her birinde sen de bir söz söylersin, annen unutmaz.
//   Kayıt: S.w.annS = { n: kaçıncı eşyada, g: son gün, c: [verdiğin cevaplar] }. Tahta geçince G.court.annS olur (main.js → realmui.js) ve donus.js'te geri döner.
//  Sofradaki yeni hikâyeler ve sorular annesofra.js'te.
import { _t } from "./i18n.js";
import { S, dayIndex, journal, tahtta } from "./state.js";
import { changeRel, growTrait } from "./sim.js";
import { sceneExtras, withGains } from "./scenes.js";

// { ad: düğmedeki eşya, x: annenin anlattığı, c: [[sözün, annenin karşılığı, yakınlık, özellik]], j: günlük }
const SANDIK = [
  { ad: _t("Sandıktaki deniz kabuğunu sor"), x: _t("Annen sandığın kapağını kaldırıyor, küçük beyaz bir kabuk çıkarıp kulağına tutuyor. İçinde deniz var.\n\n\"Doğduğum ada,\" diyor annen. \"Evleri bembeyazdı. Sabahları balıkçılar şarkıyla dönerdi. Bu kabuğu kumdan, buraya geldiğim yılın yazında aldım.\""),
    c: [[_t("\"Adanı özlüyor musun?\""), _t("Annen kabuğu avucunda çeviriyor: \"Eskiden her gün. Şimdi yalnız rüzgâr güneyden esince.\" Kapağı yavaşça kapatıyor."), { sevgi: 2 }, { sosyal: .3 }],
      [_t("\"Bir gün seni oraya götürürüm.\""), _t("Annen gülüyor ama gözleri dolu: \"Bunu bana senden önce kimse söylemedi.\" Kabuğu avucuna bırakıp geri alıyor: \"Bu söz bende dursun.\""), { sevgi: 3 }, { cesaret: .3 }]],
    j: _t("Annen sandığından bir deniz kabuğu çıkardı: doğduğu adadan.") },
  { ad: _t("Sandıktaki kırmızı ipi sor"), x: _t("Bu kez sandıktan solmuş kırmızı bir ip çıkıyor. Üstünde on dört düğüm var.\n\n\"Beni getiren gemide saydım,\" diyor annen. \"Her gece bir düğüm attım. On dördüncü gece bir kıyı gördüm; kubbeler, minareler. İpi kesmedim. Belki geri sayarım dedim.\""),
    c: [[_t("\"Hiç korkmadın mı?\""), _t("\"Çok korktum,\" diyor annen. \"Ama düğüm atarken elin titremez, oğlum. Korkunca ellerine bir iş ver.\""), { guven: 2 }, { sabir: .3 }],
      [_t("\"Ben olsam denize atlardım.\""), _t("Annen kaşını kaldırıyor: \"Ben de düşündüm. Sonra yanımdaki kız uyuyakaldı, başı omzuma düştü. Kıpırdayamadım.\" Gülümsüyor. \"Bazen insanı bir baş tutar.\""), { saygi: 2 }, { cesaret: .3 }]],
    j: _t("Annen gemide geçen on dört geceyi bir ipteki düğümlerle saymış.") },
  { ad: _t("Sandıktaki tahta kaşığı sor"), x: _t("Sandıktan ucu yanık bir tahta kaşık çıkıyor.\n\n\"Sarayda ilk öğrendiğim söz ‘ekmek’ti,\" diyor annen. \"İkincisi ‘yavaş’. Çünkü ekmeği hızlı yiyordum. Bu kaşıkla çorba karıştırdım, dilinizi de o kazanın başında öğrendim.\""),
    c: [[_t("\"Kim öğretti sana?\""), _t("\"Yaşlı bir aşçı,\" diyor annen. \"Yanlış söyleyince kaşıkla parmağıma vururdu. Doğru söyleyince bir kuru üzüm. Ben Türkçeyi üzüm tadında bilirim.\""), { sevgi: 2 }, { zeka: .3 }],
      [_t("\"Bana kendi dilinden bir söz öğret.\""), _t("Annen çok kısa susuyor, sonra fısıldıyor: \"Mare.\" Sen de söylüyorsun. \"Deniz demek,\" diyor. \"Yıllardır ilk kez sesli söyledim.\""), { sevgi: 3, guven: 1 }, { sosyal: .3 }]],
    j: _t("Annen Türkçeyi saray mutfağında, bir kazanın başında öğrenmiş.") },
  { ad: _t("Sandıktaki katlı kâğıdı sor"), x: _t("Kâğıt o kadar çok katlanmış ki kat yerleri ağarmış. İçinde dört mısra var; yazısı babanın yazısı, ama daha genç ve daha aceleci.\n\n\"Bana değil, aya yazmış gibi yapmış,\" diyor annen. \"Altına da ‘pencereyi kapatma’ diye eklemiş.\""),
    c: [[_t("\"Kapattın mı?\""), _t("Annen kahkahasını eliyle kapatıyor: \"Üç gece kapattım. Dördüncü gece rüzgâr açtı.\" Kâğıdı aynı kat yerlerinden katlıyor."), { sevgi: 2 }, { sosyal: .3 }],
      [_t("\"Ölçüsü bozuk, anne.\""), _t("\"Biliyorum,\" diyor annen. \"Hoca da öyle demiş. Kusursuz şiirlerini herkese yazdı, oğlum. Bozuk olanı yalnız bana.\""), { saygi: 2 }, { zeka: .3 }]],
    j: _t("Annen babanın gençken yazdığı bir şiiri saklıyormuş; ölçüsü bozukmuş.") },
  { ad: _t("Sandıktaki patikleri sor"), x: _t("Üç patik çıkıyor sandıktan. İkisi eş, mavi: ağabeyin Murad'ın. Üçüncüsü yeşil ve tek.\n\n\"Seninki,\" diyor annen. \"Öbürünü yürümeye başladığın gün Manisa'nın deresine attın. Sonra da arkasından ağladın.\""),
    c: [[_t("\"Ağabeyim ne yaptı?\""), _t("\"Dereye girdi,\" diyor annen. \"Beline kadar. Bulamadı ama sana kendi patiğini giydirdi. Ayağına büyük geldi, bütün gün düştün, bütün gün güldün.\""), { sevgi: 2 }, { sosyal: .3 }, "murad"],
      [_t("\"O zaman da mı inatçıydım?\""), _t("\"Doğduğunda ebe ‘bu çocuk yumruğunu açmıyor’ dedi,\" diyor annen. \"Hâlâ açmıyorsun.\" Yumruğunu öpüyor."), { sevgi: 3 }, { cesaret: .3 }]],
    j: _t("Annen çocukluk patiğinin tekini saklamış; öbürünü dereye atmışsın.") },
  { ad: _t("Sandıktaki inci küpeyi sor"), x: _t("Tek bir inci küpe, siyah kadifeye sarılı.\n\n\"Büyükannen Hürrem Sultan verdi,\" diyor annen. \"Tekini. ‘Öbürü bende dursun,’ dedi. ‘Çift isteyen dost, tek saklayan sırdaş olur.’ Vefat ettiğinde öbürünü aradım. Kulağındaydı.\""),
    c: [[_t("\"Seni severdi demek.\""), _t("\"Beni sınardı,\" diyor annen. \"Bazen ikisi aynı şeydir.\" Küpeyi kadifeye sararken yüzü bir an çok genç."), { guven: 2 }, { gozlem: .3 }],
      [_t("\"Sen bana neyin tekini verirsin?\""), _t("Annen seni uzun uzun süzüyor, sonra gülüyor: \"Tam bir Hürrem torunusun.\" Parmağından ince bir halka çıkarıp ipe diziyor: \"Bunun eşi bende. Kaybolursan sorarım.\""), { guven: 3, saygi: 1 }, { siyasi: .3 }]],
    j: _t("Büyükannen Hürrem Sultan annene bir inci küpenin tekini vermiş.") },
  { ad: _t("Sandıktaki mühürlü mektubu sor"), x: _t("Mektup kalın ve mühürlü. Üstünde senin okuyamadığın harflerle bir ad yazılı.\n\n\"Anneme,\" diyor annen. \"Saraya geldiğimin üçüncü yılında yazdım. Yaşıyor mu bilmem. Göndermeye cesaret edemedim; cevap gelmezse ne yapacaktım?\""), iz: "mektup",
    c: [[_t("\"Gönderelim, anne. Ulak bulurum.\""), _t("Annenin eli titriyor ama mektubu uzatıyor: \"Sakız'a giden bir tüccar var. Ablan İsmihan tanır.\" O akşam pencerede her zamankinden uzun duruyor."), { sevgi: 3, guven: 2 }, { cesaret: .4 }],
      [_t("\"Sende kalsın. Hazır olunca söylersin.\""), _t("Annen mektubu göğsüne bastırıyor: \"Baban olsa hemen gönderirdi. Sen bekliyorsun.\" Sandığa koyarken mührü bir kez okşuyor."), { guven: 4 }, { sabir: .4 }]],
    j: _t("Annenin yıllar önce kendi annesine yazdığı, hiç göndermediği bir mektup varmış.") },
  { ad: _t("Sandıktaki boş gözü sor"), x: _t("Sandıkta bir göz boş duruyor. Kadifesi yepyeni, hiç ezilmemiş.\n\n\"Burası senin,\" diyor annen. \"Murad giderken kalemini bıraktı, İsmihan bir tutam saçını. Sen de bir gün gideceksin. Bana ne bırakırsın?\""), iz: "goz",
    c: [[_t("\"İlk okumu bırakırım.\""), _t("Oku getiriyorsun; tüyü yolunmuş, ucu küt. Annen ölçüp gülüyor: \"Sığmaz bu.\" Sonra çapraz koyuyor. Sığıyor."), { sevgi: 3 }, { cesaret: .3 }],
      [_t("\"Bir söz bırakırım: hep yazacağım.\""), _t("Annen boş kadifeye bakıyor: \"En ağır eşya bu, oğlum.\" Kapağı kapatırken ekliyor: \"Sayacağım mektupları.\""), { sevgi: 2, guven: 2 }, { sabir: .3 }],
      [_t("\"Hiçbir şey. Çünkü geri geleceğim.\""), _t("Annen susuyor. Sonra kadifeyi parmağıyla düzeltiyor: \"O zaman boş dursun. Boş göz, yol gözler.\""), { sevgi: 3 }, { dayaniklilik: .3 }]],
    j: _t("Annenin sandığında senin için boş bir göz varmış.") },
];
export const sandikKayit = () => (S.w.annS = S.w.annS || { n: 0, g: -9, c: [] });
sceneExtras.push((sc, yer, here) => {
  if (yer !== "anne" || tahtta() || !here("anne", "anne")) return null;
  const k = S.w.annS || { n: 0, g: -9, c: [] }, o = SANDIK[k.n];
  if (!o || dayIndex() < 1 || dayIndex() - k.g < 1) return null;
  return [{ text: o.ad, dk: 10, fn: () => ac(sc, o) }];
});
async function ac(sc, o) {
  const r = await sc.run({ title: _t("Annenin sandığı açılıyor"), minutes: 10, kind: "sosyal", mental: 1, physical: 0, traits: { gozlem: .2 }, who: "anne" });
  const k = sandikKayit(), no = k.n; k.n++; k.g = dayIndex(); k.c[no] = -1;
  journal(o.j, "aile", ["anne"]);
  sc.tamSoz = 1; sc.setText(withGains(o.x, r)); sc.tamSoz = 0;
  sc.setChoices(o.c.map(([text, cevap, rel, tr, kim], i) => ({ text, fn: () => {
    k.c[no] = i; for (const d in rel) changeRel("anne", d, rel[d]); if (kim) changeRel(kim, "sevgi", 1); for (const t in tr) growTrait(t, tr[t]);
    sc.tamSoz = 1; sc.after(cevap); sc.tamSoz = 0;
  } })));
}
export const SANDIK_TEST = SANDIK;
