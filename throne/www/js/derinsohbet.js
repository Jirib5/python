// Uzun sohbetler (2.68): karşındaki tek söz söyleyip susmaz. Sen sorarsın, o anlatır, sen cevap verirsin, sözü oradan yürür.
//  Her sohbet iki üç tur sürer; hangi sözü seçtiğine göre başka yere varır. Bazı sözler bir özelliğin yeterliyse söylenir.
//  Kayıt: S.w.derin = { v: [biten sohbetler], g: { kişi: son gün } }. Aynı kişiyle iki günde bir; her sohbet bir kere.
//  konu(kişi, { id, t: sözü sen açarsın, x: onun anlattığı, c: [{ s: sözün, r: karşılığı, rel, tr, need: [özellik, kaç], c: [sonraki tur] }], son: ortak ikinci tur, j: günlük })
import { _t } from "./i18n.js";
import { S, hooks, dayIndex, journal, tahtta } from "./state.js";
import { changeRel, growTrait, isKnown } from "./sim.js";
import { sceneExtras, withGains } from "./scenes.js";
import { meets, needWord } from "./util.js";

const OZ = { zeka: _t("Zekâ"), gozlem: _t("Gözlem"), ikna: _t("İkna") };
const KONU = {};
const konu = (kisi, o) => { (KONU[kisi] = KONU[kisi] || []).push(o); };
const YER = { anne: ["anne"], hoca: ["ders", "kutuphane"], ferhad: ["talim"], bostanci: ["bahce"], baba: ["bahce"], abdi: ["kutuphane"], seyis: ["ahir"], asci: ["mutfak"] };
const IS = {
  anne: _t("Annenle konuşuyorsun"), hoca: _t("Hocanla sohbet ediyorsun"), ferhad: _t("Ferhad Ağa'yla konuşuyorsun"), bostanci: _t("Bahçıvanla konuşuyorsun"),
  baba: _t("Babanla konuşuyorsun"), abdi: _t("Abdi Efendi'yle fısıldaşıyorsun"), seyis: _t("Seyis Hasan'la konuşuyorsun"), asci: _t("Hüseyin Usta'yla konuşuyorsun"),
};
const ARA = 2;
const kayit = () => (S.w.derin = S.w.derin || { v: [], g: {} });
const burada = (kisi, yer, here) => { if (["abdi", "seyis", "asci"].includes(kisi)) { const k = hooks.kimVar && hooks.kimVar(yer); return !k || !!k.acik; } return here(kisi, yer) && (kisi !== "bostanci" || isKnown("bostanci")); };

sceneExtras.push((sc, yer, here) => {
  if (tahtta() || dayIndex() < 1) return null;
  const k = S.w.derin || { v: [], g: {} }, out = [];
  for (const kisi in KONU) {
    if (!YER[kisi].includes(yer) || dayIndex() - (k.g[kisi] ?? -9) < ARA || !burada(kisi, yer, here)) continue;
    const o = KONU[kisi].find(o => !k.v.includes(o.id) && (!o.when || o.when())); if (!o) continue;
    out.push({ text: o.t, dk: 15, fn: () => ac(sc, kisi, o) });
  }
  return out;
});
async function ac(sc, kisi, o) {
  const r = await sc.run({ title: IS[kisi], minutes: 15, kind: "sosyal", mental: 1, physical: 0, traits: { sosyal: .2 }, who: kisi });
  const k = kayit(); k.v.push(o.id); k.g[kisi] = dayIndex(); journal(o.j, "olay", [kisi]);
  sc.tamSoz = 1; sc.setText(withGains(o.x, r)); sc.tamSoz = 0; tur(sc, kisi, o, o.c);
}
function tur(sc, kisi, o, L) {
  sc.setChoices(L.map(c => {
    const v = c.need ? Math.floor(S.p.traits[c.need[0]] || 0) : 0, kapali = !!c.need && !meets(v, c.need[1]);
    return { text: c.s, disabled: kapali, reason: kapali ? needWord(OZ[c.need[0]] || "", c.need[1], v) : c.need ? (OZ[c.need[0]] || "") + " " + v : "", fn: () => {
      for (const d in c.rel || {}) changeRel(kisi, d, c.rel[d]); for (const t in c.tr || {}) growTrait(t, c.tr[t]);
      const son = c.c || (L === o.c ? o.son : null); sc.tamSoz = 1;
      if (son) { sc.setText(c.r); sc.tamSoz = 0; tur(sc, kisi, o, son); } else { sc.after(c.r); sc.tamSoz = 0; }
    } };
  }));
}
export const DERIN_TEST = { KONU, YER };

// ============================================================ annen
konu("anne", { id: "anne_gun", t: _t("\"Anne, senin bir günün nasıl geçiyor?\""),
  x: _t("Annen şaşırıyor: \"Bunu bana kimse sormaz.\" Parmaklarıyla saymaya başlıyor: \"Sabah namazından sonra kethüda gelir; kim hasta, kim küs, hangi sandığın kilidi bozuk. Öğlene kadar defter. Öğleden sonra dilekçeler: kocası borçlu kadınlar, çeyizi eksik kızlar.\"\n\n\"Akşam da siz,\" diyor annen. \"Günün en kısa yeri orası.\""),
  c: [
    { s: _t("\"En çok hangisi yoruyor?\""), r: _t("\"Küsler,\" diyor annen hiç düşünmeden. \"Kilit yenilenir, borç ödenir. İki kadın aynı koridorda üç ay konuşmazsa, o koridor buz tutar. Dün ikisini aynı tepsinin başına oturttum. Pilav bir taneydi, kaşık bir taneydi.\"\n\nAnnen gülüyor: \"Barıştılar mı bilmem. Ama ikisi de aç kalkmadı.\""), rel: { saygi: 2 }, tr: { ikna: .3 } },
    { s: _t("\"Yarın bir saat ben bakayım deftere.\""), r: _t("Annen defteri sana çeviriyor. İlk satırda üç top bez, ikincide iki top. \"Farkı bul,\" diyor.\n\nParmağın satırda geziniyor. \"Biri çeyize gitmiş,\" diyorsun.\n\nAnnenin kaşları kalkıyor: \"Yazmamıştım. Nereden bildin?\""), rel: { sevgi: 2, guven: 1 }, tr: { gozlem: .3 } },
  ],
  son: [
    { s: _t("\"Sen kimden öğrendin bunları?\""), r: _t("\"Hata yaparak,\" diyor annen. \"İlk yılımda bir kıza haksız yere kızdım. Ertesi gün suçsuz olduğunu öğrendim. Özür diledim. Koca haremde bir sessizlik oldu; kimse böyle bir şey görmemişti.\"\n\nAnnen defteri kapatıyor: \"O kız bugün kethüdam. Beni bir daha hiç yanıltmadı.\""), rel: { saygi: 2 }, tr: { siyasi: .3 } },
    { s: _t("\"Akşamları sofraya hep geleceğim.\""), r: _t("Annen cevap vermiyor, saçındaki tozu alıyor. Uzun bir süre öyle duruyorsunuz.\n\n\"Hep deme,\" diyor sonra. \"Büyüyorsun. Gelebildiğin akşam gel. Ben yerini her akşam hazırlatırım.\""), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
  ], j: _t("Annene bir gününün nasıl geçtiğini sordun. Bunu ona kimse sormazmış.") });
konu("anne", { id: "anne_korku", t: _t("\"Anne, sen neden korkarsın?\""),
  x: _t("Annen iğnesini kumaşta bırakıyor: \"Kapı sesinden,\" diyor. \"Gece yarısı çalınan kapıdan. Gündüz gelen haber beklemiş haberdir. Gece gelen, beklememiş demektir.\"\n\nSonra sana bakıyor: \"Sen neden korkuyorsun?\""),
  c: [
    { s: _t("\"Bir gün yalnız kalmaktan.\""), r: _t("Annen seni yanına çekiyor: \"Kalabalık bir sarayda herkes yalnızdır, oğlum. Fark şu: kimi yalnızlığını saklar, kimi birine söyler. Sen bugün söyledin.\""), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
    { s: _t("\"Kötü bir hükümdar olmaktan.\""), r: _t("Annen iğneyi alıp dikişine dönüyor. Üç dikiş atıyor, sonra konuşuyor: \"Kötü hükümdarlar bundan korkmaz. Hiçbiri aynaya bakıp bu soruyu sormadı. Sen sorduğun sürece ben rahat uyurum.\""), rel: { saygi: 2, guven: 1 }, tr: { siyasi: .3 } },
    { s: _t("\"Hiçbir şeyden!\""), r: _t("Annen elindeki kumaşı birden silkeliyor; yerinden sıçrıyorsun. Annen gülmekten iğnesini düşürüyor.\n\n\"Bir şeyden korkmayan, bir şeyi görmemiştir,\" diyor. \"Korktuğunu bil, sonra yine yürü. Cesaret odur.\""), rel: { sevgi: 2 }, tr: { cesaret: .3 } },
  ],
  son: [
    { s: _t("\"O gece kapı çalınırsa beni de uyandır.\""), r: _t("Annen uzun uzun bakıyor. \"Çocuklar uyandırılmaz,\" diyecek gibi oluyor, demiyor.\n\n\"Peki,\" diyor annen. \"Söz. Kapıyı birlikte açarız.\""), rel: { guven: 3 }, tr: { cesaret: .3 } },
    { s: _t("\"Kapına bir çan asalım, gelen önce kendini belli etsin.\""), r: _t("Annen önce gülüyor, sonra kethüdayı çağırıyor: \"Koridorun başına küçük bir çan.\" Kethüda ikinize birden şaşkın şaşkın bakıyor.\n\n\"Bazı korkuların çaresi üç akçelik bir çanmış,\" diyor annen."), rel: { saygi: 2 }, tr: { zeka: .3 } },
  ], j: _t("Annen gece yarısı çalınan kapılardan korkuyormuş. Bunu yalnız sana söyledi.") });
// ============================================================ hocan
konu("hoca", { id: "hoca_adil", t: _t("\"Hocam, iki kişi de haklıysa kadı ne yapar?\""),
  x: _t("Hoca kitabını kapatıyor; bu iyiye işaret. \"Bir değirmenci ile bir bahçıvan,\" diyor. \"Aynı su. Değirmenci der ki: su dönmezse şehir ekmeksiz kalır. Bahçıvan der ki: su gelmezse ağacım kurur. İkisi de yalan söylemiyor.\"\n\nHoca sana bakıyor: \"Kadı sensin. Buyur.\""),
  c: [
    { s: _t("\"Ekmek önce gelir. Su değirmenin.\""), r: _t("\"Güzel. Hızlı hüküm,\" diyor hoca. \"Beş yıl sonra ağaçlar kurudu. Bahçıvan şehre göçtü. Şimdi değirmenin var, ama öğütecek meyvesi, gölgesi, komşusu yok.\" Gözlüğünü siliyor. \"Yanlış demedim. Bedelini söyledim.\""), rel: { saygi: 1 }, tr: { siyasi: .3 } },
    { s: _t("\"Gündüz değirmene, gece bahçeye.\""), r: _t("Hoca sakalını sıvazlıyor: \"Gece su çevirmek için bahçıvan uykusuz kalacak. Razı olur mu?\"\n\n\"Ağacı onunsa olur,\" diyorsun.\n\nHoca başını sallıyor: \"Hükmün iyisi, iki tarafın da biraz homurdandığı hükümdür. Biri çok sevinirse, terazi bozuktur.\""), rel: { saygi: 2 }, tr: { zeka: .3, siyasi: .2 } },
    { s: _t("\"Suyun başına gidip kendim bakarım.\""), need: ["gozlem", 14], r: _t("Hoca doğruluyor: \"İşte bunu bekliyordum.\" Sesi alçalıyor: \"Ben bu soruyu yirmi yıldır sorarım. Herkes odadan hüküm verdi. Suyun başına giden kadı, yukarıda tarlasına gizlice ark açmış üçüncü adamı bulur.\"\n\n\"Su ikisine de yetiyormuş,\" diyorsun.\n\n\"Yetiyormuş,\" diyor hoca."), rel: { saygi: 3, guven: 1 }, tr: { gozlem: .4 } },
  ],
  son: [
    { s: _t("\"Siz hiç yanlış hüküm verdiniz mi?\""), r: _t("Hoca pencereye dönüyor. \"Bir kere. Gençtim, kadı vekiliydim. Hırsızlıkla suçlanan bir oğlana inanmadım. Ertesi ay asıl hırsız yakalandı.\"\n\n\"Oğlan ne oldu?\" diyorsun.\n\n\"Affetti,\" diyor hoca. \"En ağırı oydu. O günden sonra kadılığı bıraktım, hoca oldum. Burada yanlışım en çok bir satır tutar.\""), rel: { guven: 3 }, tr: { sabir: .3 } },
    { s: _t("\"Bu davayı deftere yazalım, sonra okurum.\""), r: _t("Hoca sana boş bir sayfa uzatıyor: \"Davayı yaz. Hükmünü de yaz. On yıl sonra aç. Aynı hükmü verirsen ya çok akıllıymışsındır, ya hiç büyümemişsindir.\"\n\nAltına tarihi atıyorsun. Hoca imzanın yanına küçük bir terazi çiziyor."), rel: { sevgi: 2 }, tr: { zeka: .3 } },
  ], j: _t("Hocan sana değirmenci ile bahçıvanın su davasını sordu. İkisi de haklıydı.") });
konu("hoca", { id: "hoca_yildiz", t: _t("\"Hocam, yıldızlar insanın kaderini bilir mi?\""),
  x: _t("Hoca masadaki pirinç usturlabı eline alıyor: \"Müneccim ‘bilir’ der, çünkü ekmeğini oradan yer. Ben derim ki yıldız yolu gösterir, yolcuyu değil.\"\n\nHalkayı parmağına geçirip sana uzatıyor: \"Bununla kıble bulunur, vakit bulunur, deniz geçilir. Kader bulunmaz. Ama merak edene kızmam.\""),
  c: [
    { s: _t("\"Öyleyse müneccimler yalancı mı?\""), r: _t("\"Hepsi değil,\" diyor hoca. \"Ay ne zaman tutulacak, onu bilirler; hesaptır. ‘Ay tutulursa kral ölür’ dediklerinde hesap biter, masal başlar. Sen ikisinin arasındaki çizgiyi gör, yeter.\""), rel: { saygi: 2 }, tr: { zeka: .3 } },
    { s: _t("\"Nasıl kullanılıyor, gösterir misiniz?\""), r: _t("Hoca seni pencereye götürüyor. Usturlabı göz hizanda tutuyorsun, güneşin ışığı iki küçük delikten geçip avucuna düşüyor.\n\n\"Şimdi oku,\" diyor hoca.\n\n\"Öğleye bir saat var,\" diyorsun. O anda dışarıdan vakit ustasının çırağı sesleniyor. Hoca gülümsüyor: \"Birkaç nefes şaşmışsın. Vakit ustası da her gün şaşar.\""), rel: { sevgi: 2 }, tr: { gozlem: .3, zeka: .2 } },
  ],
  son: [
    { s: _t("\"Dünyanın yuvarlak olduğunu gerçekten biliyor muyuz?\""), r: _t("\"Gemiye bak,\" diyor hoca. \"Uzaklaşırken önce gövdesi kaybolur, en son direği. Düz olsaydı bütünüyle küçülürdü.\" Masadan bir nar alıp üstünde karınca yürütüyor: \"Bağdatlı hesapçılar yedi yüz yıl önce çevresini bile ölçtüler. Karınca narın yuvarlak olduğunu bilmez. İnsan, karıncadan bir fazlasını sorar.\""), rel: { saygi: 2 }, tr: { zeka: .4 } },
    { s: _t("\"Benim yıldızım hangisi olsun?\""), r: _t("Hoca düşünüyor: \"En parlağını seçerler. O akşam doğar, gece yarısı batar. Sen kuzeydekini seç: parlak değildir, ama yerinden oynamaz. Bütün gemiciler ona bakar.\""), rel: { sevgi: 3 }, tr: { sabir: .3 } },
  ], j: _t("Hocan usturlabı eline verdi: yıldız yolu gösterir, yolcuyu değil.") });
// ============================================================ Ferhad Ağa
konu("ferhad", { id: "ferhad_dost", t: _t("\"Ferhad Ağa, seferde en iyi dostun kimdi?\""),
  x: _t("Ferhad Ağa kalkanının kayışını çekiştiriyor. \"Mahmud,\" diyor sonunda. \"Uzun boylu, sakar. Yürürken kendi mızrağına takılırdı. Bütün orta onunla eğlenirdi.\"\n\n\"Sonra bir gece su almaya gittik,\" diyor. \"Dönüş yolunu ben şaşırdım. Mahmud şaşırmadı. Meğer takıla takıla bütün taşları ezberlemiş.\""),
  c: [
    { s: _t("\"Şimdi nerede?\""), r: _t("Ferhad Ağa gülümsüyor; beklediğin cevap bu değil. \"Bursa'da ekmekçi. Dört kızı var. Her yıl bir çuval kuru ekmek yollar, üstünde bir kâğıt: ‘Yolunu şaşırırsan diye.’\""), rel: { sevgi: 2 }, tr: { sosyal: .3 } },
    { s: _t("\"Eğlenenler ne dedi peki?\""), r: _t("\"Hiçbir şey,\" diyor Ferhad Ağa. \"Ertesi gün kimse takılmasına gülmedi. Bir hafta sonra bütün orta gece yolunu ayağıyla ezberliyordu.\" Sana bakıyor: \"Zayıf dediğin adamın neyi bildiğini sor, şehzadem. Komutanlık biraz da budur.\""), rel: { saygi: 2 }, tr: { gozlem: .3 } },
  ],
  son: [
    { s: _t("\"Onu bir gün saraya çağıralım.\""), r: _t("Ferhad Ağa'nın eli kayışta duruyor. \"Gelmez,\" diyor önce. \"Üstüm unlu der.\" Sonra sesi değişiyor: \"Ama çağrıldığını duyarsa… bir hafta uyumaz, şehzadem.\"\n\nMektubu birlikte yazıyorsunuz. Ferhad Ağa altına bir şey yazdırmıyor, yalnız mührünün yanına bir taş resmi çizdiriyor."), rel: { sevgi: 3, guven: 1 }, tr: { ikna: .3 } },
    { s: _t("\"Bana da gece yolunu öğret.\""), r: _t("Ferhad Ağa çizmelerini çıkartıyor, seninkileri de çıkarttırıyor. Meydanı gözün kapalı, yalınayak üç kere geçiyorsun. İlkinde kütüğe, ikincisinde Ferhad Ağa'ya çarpıyorsun.\n\nÜçüncüsünde kapıya kadar varıyorsun. \"Mahmud beşincide başarmıştı,\" diyor Ferhad Ağa. \"Ona söyleme.\""), rel: { saygi: 2 }, tr: { gozlem: .3, dayaniklilik: .2 } },
  ], j: _t("Ferhad Ağa'nın sefer arkadaşı Mahmud şimdi Bursa'da ekmekçiymiş.") });
konu("ferhad", { id: "ferhad_emir", t: _t("\"Ferhad Ağa, yanlış bir emir alırsan ne yaparsın?\""),
  x: _t("Ferhad Ağa etrafına bakıyor; talimdekiler uzakta. \"Tehlikeli soru,\" diyor. \"Bir kere aldım. Ağamız bir köyü yakın dedi, içinde asi var diye. Kapıyı açtım: üç ihtiyar, bir keçi.\"\n\nFerhad Ağa susuyor. \"Sen olsan?\""),
  c: [
    { s: _t("\"Emir emirdir.\""), r: _t("Ferhad Ağa başını sallıyor, kızmıyor. \"Ordu böyle ayakta durur, doğru. Ama o emri veren adam kapıyı açmamıştı. Ben açmıştım.\" Kılıcını bırakıyor: \"Emir verdiğin gün hatırla, şehzadem: kapıyı açan sen olmayacaksın. Açanın gözüne güven.\""), rel: { saygi: 1 }, tr: { siyasi: .3 } },
    { s: _t("\"Dönüp ‘asi yok’ derim.\""), r: _t("\"Öyle dedim,\" diyor Ferhad Ağa. \"Ağa yüzüme uzun uzun baktı. ‘Emin misin?’ dedi. ‘Keçiden emin değilim,’ dedim.\"\n\nGülmeye başlıyorsun. Ferhad Ağa gülmüyor: \"O da güldü. Gülmeseydi başım giderdi. İnsan bazen bir keçiye borçlanır.\""), rel: { sevgi: 2 }, tr: { ikna: .3 } },
    { s: _t("\"Emri yazılı isterim. Yanlış emir yazıya gelmez.\""), need: ["zeka", 14], r: _t("Ferhad Ağa ıslık çalıyor: \"Bunu sana hocan mı öğretti?\" Bir süre düşünüyor. \"Yazmazdı,\" diyor. \"Altına mührünü basıp ‘ihtiyarları yakın’ yazmazdı. Otuz yıldır bunu düşünürüm, bu cevabı ilk defa duyuyorum.\""), rel: { saygi: 3 }, tr: { zeka: .3, siyasi: .2 } },
  ],
  son: [
    { s: _t("\"Bana yanlış emir verirsem söyler misin?\""), r: _t("Ferhad Ağa dizinin üstüne çöküyor, gözleri senin hizanda. \"Bir kere söylerim,\" diyor. \"Alçak sesle, kimse yokken. İkinciyi söyletme.\"\n\nElini uzatıyor. Bir asker gibi sıkıyorsun."), rel: { guven: 3 }, tr: { cesaret: .3 } },
    { s: _t("\"İhtiyarlar ne yaptı sonra?\""), r: _t("\"Keçiyi bana vermeye kalktılar,\" diyor Ferhad Ağa. \"Almadım. Yolda peşimden geldi. Üç konak.\" Yüzü ilk defa yumuşuyor: \"Adını Ağa koyduk. Asıl ağa duymasın diye çok uğraştık.\""), rel: { sevgi: 2 }, tr: { sosyal: .3 } },
  ], j: _t("Ferhad Ağa bir zamanlar yanlış bir emri yerine getirmemiş. Onu bir keçi kurtarmış.") });
// ============================================================ Yusuf Usta
konu("bostanci", { id: "yusuf_sabir", t: _t("\"Yusuf Usta, bu ağaçları diken kim?\""),
  x: _t("Yusuf Usta büyük çınarın gövdesine elini koyuyor: \"Bunu diken gölgesinde hiç oturmadı, şehzadem. Yüz yıl önce bir bostancı. Adını bilen yok.\"\n\nÇömelip ayağının dibindeki ince fidanı gösteriyor: \"Bunu da ben diktim. Ben de oturmayacağım.\""),
  c: [
    { s: _t("\"O zaman niye dikiyorsun?\""), r: _t("\"Birinin gölgesinde oturdum da ondan,\" diyor Yusuf Usta. \"Borç bu. Alacaklı ölmüş, ben de sonrakine ödüyorum.\""), rel: { sevgi: 2 }, tr: { sabir: .3 } },
    { s: _t("\"Adını bir taşa yazalım.\""), r: _t("Yusuf Usta başını sallıyor: \"Taş yosun tutar.\" Biraz düşünüyor. \"Siz bir gün gölgesinde oturursanız ‘Yusuf dikmişti’ deyin. Ağız, taştan uzun yaşar.\""), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
  ],
  son: [
    { s: _t("\"Bir fidan da ben dikeyim.\""), r: _t("Yusuf Usta kazmayı sana veriyor, karışmıyor. Çukuru ilkinde sığ, ikincide derin kazıyorsun. Üçüncüsünde kökler rahat ediyor.\n\n\"Ne ağacı bu?\" diyorsun.\n\n\"Ceviz,\" diyor Yusuf Usta. \"On yılda meyve verir. Sabırsızlara armut veririm, size ceviz verdim.\""), rel: { saygi: 2 }, tr: { sabir: .4 } },
    { s: _t("\"Bahçedeki en yaşlı canlı hangisi?\""), r: _t("Yusuf Usta gülerek havuzu gösteriyor. Taşın altından kocaman bir kaplumbağa başını uzatıyor.\n\n\"Benden önceki ustadan kaldı,\" diyor. \"Ona da öncekinden kalmış. Ustalar değişti, havuz değişti, o yerinden kıpırdamadı.\""), rel: { sevgi: 2 }, tr: { gozlem: .3 } },
  ], j: _t("Yusuf Usta gölgesinde oturamayacağı ağaçlar dikiyor. Borç ödüyormuş.") });
konu("bostanci", { id: "yusuf_koku", t: _t("\"Yusuf Usta, bu koku nereden geliyor?\""),
  x: _t("Yusuf Usta gözlerini kapatıyor: \"Kapatın siz de. Şimdi sayın: gül önde. Arkasından ıhlamur. En arkada, incecik, ıslak toprak.\"\n\n\"Bir de yanık bir şey,\" diyorsun.\n\nYusuf Usta'nın gözleri açılıyor: \"O benim çorba.\""),
  c: [
    { s: _t("\"Koş, tencere yanıyor!\""), r: _t("İkiniz birden kulübeye koşuyorsunuz. Tencerenin dibi kapkara. Yusuf Usta kaşığı daldırıp tadıyor, yüzünü buruşturuyor.\n\n\"Üstü çorba, altı kömür,\" diyor. \"Üstünü yeriz.\" İki kase dolduruyor. Tuhaf ama sıcak."), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
    { s: _t("\"Ihlamurun arkasında bir koku daha var.\""), need: ["gozlem", 12], r: _t("Yusuf Usta havayı kokluyor, sonra yüzü ciddileşiyor. Çardağın arkasına yürüyor; bir kütüğün içinden ince bir duman çıkıyor. Birinin söndürmeden bıraktığı köz.\n\nÜstüne bir ibrik su döküyor. \"Rüzgâr çıksa bütün çardak giderdi,\" diyor. \"Burnunuz bir çardak kurtardı, şehzadem.\""), rel: { saygi: 3 }, tr: { gozlem: .4 } },
  ],
  son: [
    { s: _t("\"En sevdiğin koku hangisi?\""), r: _t("\"Yağmurdan önceki,\" diyor Yusuf Usta. \"Daha yağmamıştır ama toprak anlamıştır.\" Eğilip bir avuç toprak alıyor. \"İnsanlar da böyledir. İyi bir şey olacağını önce susuşlarından anlarsınız.\""), rel: { sevgi: 2 }, tr: { gozlem: .3 } },
    { s: _t("\"Annem için bir demet yapalım.\""), r: _t("Yusuf Usta makası sana veriyor: \"Üç gül, iki dal reyhan, bir tane de kusurlu çiçek koyun.\"\n\n\"Neden kusurlu?\" diyorsun.\n\n\"Yoksa elinizden çıktığına inanmaz,\" diyor Yusuf Usta."), rel: { sevgi: 2 }, tr: { sosyal: .3 } },
  ], j: _t("Yusuf Usta'yla gözünüzü kapatıp bahçenin kokularını saydınız. Biri yanan çorbaydı.") });
// ============================================================ baban
konu("baba", { id: "baba_yorgun", t: _t("\"Baba, bugün yorgun görünüyorsun.\""),
  x: _t("Baban sedire yaslanıyor: \"Sabahtan beri kırk kişi dinledim. Kırkı da haklıydı, kırkı da benden bir şey istedi.\" Şakaklarını ovuyor. \"Biri hariç. Bir çocuk geldi, babasının unuttuğu külahı almaya. Hiçbir şey istemedi. Bugün en çok onu sevdim.\""),
  c: [
    { s: _t("\"Ben de bir şey istemeye gelmedim.\""), r: _t("Baban bir an duruyor, sonra gülüyor: \"Öyleyse otur.\" Oturuyorsun. Bir süre ikiniz de konuşmuyorsunuz; havuzun sesi var.\n\n\"İyi geldi,\" diyor baban."), rel: { sevgi: 3 }, tr: { sabir: .3 } },
    { s: _t("\"Kırkından birini bana anlat.\""), r: _t("\"İki kardeş,\" diyor baban. \"Babaları ölmüş, tek katır kalmış. Biri ‘ben büyüğüm’ diyor, öbürü ‘ben besledim’.\"\n\n\"Katırı salalım,\" diyorsun. \"Kime giderse onundur.\"\n\nBaban doğruluyor: \"Yarın tam böyle yapacağım. Kimden duyduğumu da söyleyeceğim.\""), rel: { saygi: 3 }, tr: { zeka: .3, siyasi: .2 } },
  ],
  son: [
    { s: _t("\"Hiç ‘yeter’ demek istedin mi?\""), r: _t("Baban etrafına bakıyor, sonra sana eğiliyor: \"Her salı.\" İkiniz de gülüyorsunuz.\n\n\"Ama çarşamba sabahı yine giyinirim,\" diyor baban. \"İnsan sevdiği için değil, bekleyen olduğu için de kalkar.\""), rel: { guven: 3 }, tr: { sabir: .3 } },
    { s: _t("\"Bir şiir söyleyelim, kafan dağılsın.\""), r: _t("\"Bugün sıra sende,\" diyor baban. \"İlk mısrayı sen söyle, ben bağlayayım.\"\n\nDüşünüyorsun: \"Kırk kişi geldi kapıya…\"\n\nBaban hiç beklemeden bağlıyor: \"…biri külahını aradı, gerisi padişahı.\" Gülmekten yorgunluğunu unutuyor."), rel: { sevgi: 3 }, tr: { zeka: .3 } },
  ], j: _t("Baban bir günde kırk kişi dinlemiş. En çok, hiçbir şey istemeyen çocuğu sevmiş.") });
konu("baba", { id: "baba_av", t: _t("\"Baba, sen bir şeyi hiç kaçırdın mı elinden?\""),
  x: _t("Baban yüzüğünü çeviriyor: \"Bir şahinim vardı. Senin yaşındaydım. Ak, tırnakları gümüş gibi. Bir gün saldım, dönmedi.\"\n\n\"Üç gün aynı tepede bekledim,\" diyor baban. \"Lalam ‘gel’ dedi, gitmedim. Dördüncü gün yağmur yağdı.\""),
  c: [
    { s: _t("\"Döndü mü?\""), r: _t("\"Hayır,\" diyor baban. \"Ama iki yıl sonra aynı tepede bir çift şahin gördüm. Biri aktı.\" Havuza bakıyor. \"Ben onu kaybettim sanıyordum. O kendine bir yer bulmuş.\""), rel: { sevgi: 2 }, tr: { sabir: .3 } },
    { s: _t("\"Ben olsam ormana dalardım.\""), r: _t("Baban gülümsüyor: \"Dedene çekmişsin. O da öyle derdi.\" Gülümsemesi yavaşça sönüyor. \"Bazı şeyin peşinden gidilir, bazısı beklenir. Hangisinin hangisi olduğunu hep geç öğrendim ben.\""), rel: { saygi: 2 }, tr: { cesaret: .3 } },
  ],
  son: [
    { s: _t("\"Bir gün o tepeye birlikte gidelim.\""), r: _t("Baban sana bakıyor; sanki uzun zamandır kimse ona bir yere gitmeyi teklif etmemiş. \"Hava açsın,\" diyor. \"Ekmek de alırız. Lalam yok artık, ‘gel’ diyen olmaz.\""), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
    { s: _t("\"Şahinin adı neydi?\""), r: _t("\"Sabırsız,\" diyor baban. Sonra ikiniz de aynı anda gülmeye başlıyorsunuz.\n\n\"Adını ben koymuştum,\" diyor. \"İnsan, verdiği ada da dikkat etmeli.\""), rel: { sevgi: 2, guven: 1 }, tr: { gozlem: .3 } },
  ], j: _t("Baban çocukken ak bir şahini üç gün beklemiş. Adı Sabırsız'mış.") });
// ============================================================ Abdi Efendi
konu("abdi", { id: "abdi_yangin", t: _t("\"Abdi Efendi, yangın çıksa hangi kitabı kurtarırsın?\""),
  x: _t("Abdi Efendi'nin yüzü bembeyaz oluyor. \"Öyle söz söylenmez,\" diye fısıldıyor. Sonra dayanamıyor; gözü raflarda dolaşıyor.\n\n\"Herkes altın cildi alır,\" diyor. \"Ben şunu.\" Parmağı en alttaki kabı sökük, ince bir defterde duruyor."),
  c: [
    { s: _t("\"Ne yazıyor içinde?\""), r: _t("\"Buradaki bütün kitapların listesi,\" diyor Abdi Efendi. \"Kim yazmış, kaç yaprak, nerede bulunur. Ötekiler yanarsa yeniden yazdırırım. Bu yanarsa neyi kaybettiğimi bile bilemem.\""), rel: { saygi: 2 }, tr: { zeka: .3 } },
    { s: _t("\"Ben seni kurtarırdım.\""), r: _t("Abdi Efendi ağzını açıyor, kapıyor. On dokuz yıldır kitaplardan konuşan adam söz bulamıyor.\n\n\"Ben…\" diye fısıldıyor sonunda, \"demirbaş defterinde yazılı değilim, şehzadem.\" Ama gözleri gülüyor."), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
  ],
  son: [
    { s: _t("\"O defterin bir kopyasını çıkaralım.\""), r: _t("Abdi Efendi alnına vuruyor: \"On dokuz yıl! On dokuz yıldır aklıma gelmedi!\" Hemen kâğıt çıkarıyor. İlk sayfayı birlikte yazıyorsunuz; o okuyor, sen yazıyorsun.\n\n\"Kopya nerede dursun?\" diyorsun.\n\n\"Kütüphanede olmasın da,\" diyor Abdi Efendi."), rel: { saygi: 3 }, tr: { zeka: .3 } },
    { s: _t("\"Listede olup da rafta olmayan var mı?\""), need: ["gozlem", 14], r: _t("Abdi Efendi kapıya bakıyor, sonra defteri açıyor. Bir satırın yanında kurşun bir nokta var.\n\n\"Bir tane,\" diye fısıldıyor. \"Denizcilerin haritaları. Beş yıl önce biri ödünç aldı, imzası okunmuyor.\" Defteri kapatıyor. \"Her gece o satıra bakarım. Siz bugün ilk soruşta buldunuz.\""), rel: { guven: 2 }, tr: { gozlem: .4 } },
  ], j: _t("Abdi Efendi yangında altın ciltleri değil, kitap listesini kurtarırmış.") });
konu("abdi", { id: "abdi_yazar", t: _t("\"Abdi Efendi, sen hiç kitap yazdın mı?\""),
  x: _t("Abdi Efendi merdivenin üstünde kalakalıyor. \"Yazmadım,\" diyor. Bir basamak iniyor. \"Yani… başladım.\" Bir basamak daha. \"Yani… bitirdim. Ama kimse bilmez.\"\n\nYere indiğinde fısıltısı duyulmaz olmuş."),
  c: [
    { s: _t("\"Okuyabilir miyim?\""), r: _t("Abdi Efendi rafın arkasından bir tomar çıkarıyor. İlk sayfada tek cümle var: ‘Bu kitap sessiz insanlar içindir.’\n\nOn sayfa okuyorsun. Bir kütüphanecinin gün boyu duyduğu küçük sesler: yaprak, kandil, fare, yağmur."), rel: { saygi: 2 }, tr: { sabir: .3 } },
    { s: _t("\"Neden sakladın?\""), r: _t("\"Bu rafların yanında,\" diyor Abdi Efendi, eliyle bütün odayı göstererek, \"benimki bir sinek vızıltısı.\"\n\n\"Sinek de Allah'ın kulu,\" diyorsun. Abdi Efendi gülmemek için elini ağzına kapatıyor."), rel: { sevgi: 2 }, tr: { sosyal: .3 } },
  ],
  son: [
    { s: _t("\"Rafa koyalım. Adsız.\""), r: _t("Birlikte yer arıyorsunuz. Büyük kitapların arasına, orta rafa koyuyorsunuz. Abdi Efendi üç adım geri çekilip bakıyor.\n\n\"Biri okur mu dersiniz?\" diyor.\n\n\"Biri okudu bile,\" diyorsun."), rel: { sevgi: 3, guven: 1 }, tr: { ikna: .3 } },
    { s: _t("\"Bir cümlesini değiştirirdim.\""), need: ["zeka", 14], r: _t("Abdi Efendi'nin gözleri açılıyor. Cümleyi gösteriyorsun: ‘Yağmur, damın üstünde okur.’ \"‘Dam’ yerine ‘kubbe’,\" diyorsun. \"Ses uzasın.\"\n\nAbdi Efendi cümleyi iki kere fısıldıyor. Kalemi alıp çiziyor. \"On dokuz yıldır aksayan yer orasıydı,\" diyor."), rel: { saygi: 3 }, tr: { zeka: .3 } },
  ], j: _t("Abdi Efendi gizlice bir kitap yazmış: ‘Sessiz insanlar için.’") });
// ============================================================ Seyis Hasan
konu("seyis", { id: "seyis_dil", t: _t("\"Hasan, atla konuşuyorsun. Cevap veriyor mu?\""),
  x: _t("Seyis Hasan ciddi ciddi başını sallıyor: \"Verir. Kulağıyla. Önde dik: dinliyorum. Yana düşük: canım sıkkın. Geriye yapışık…\" Bir adım geri çekiliyor. \"…o zaman ben de çekilirim.\"\n\nAtın kulağı ikinize dönüyor. \"Bakın,\" diyor Hasan, \"kendinden bahsedildiğini biliyor.\""),
  c: [
    { s: _t("\"Şimdi ne diyor?\""), r: _t("Hasan eğilip bakıyor: \"Bir kulak bende, bir kulak sizde. ‘Hanginiz elma getirdi?’ diyor.\"\n\nCebinden çıkardığın elmayı görünce iki kulak birden öne dikiliyor. Hasan omuz silkiyor: \"Her zaman derin şeyler söylemez.\""), rel: { sevgi: 2 }, tr: { gozlem: .3 } },
    { s: _t("\"Kimse bakmazken sen ona ne anlatıyorsun?\""), r: _t("Hasan'ın kulakları kızarıyor. \"Günümü,\" diyor. \"Kim bağırdı, kim güldü. O dinler, araya girmez, kimseye de söylemez.\" Fırçayı eline alıyor. \"Bütün dertlerimi biliyor bu hayvan. İyi ki konuşamıyor.\""), rel: { guven: 2 }, tr: { sosyal: .3 } },
  ],
  son: [
    { s: _t("\"Bana da atın dilini öğret.\""), r: _t("\"Önce susun,\" diyor Hasan. Yüz nefes boyu atın yanında hiç konuşmadan duruyorsun. Sonunda at başını omzuna bırakıyor; ağır, sıcak.\n\n\"İlk ders bitti,\" diyor Hasan. \"Çoğu adam bu dersi geçemez.\""), rel: { saygi: 2 }, tr: { binicilik: .3, sabir: .2 } },
    { s: _t("\"Senin kulakların şimdi ne diyor, Hasan?\""), r: _t("Hasan eliyle kulaklarını yokluyor, sonra gülmeye başlıyor. \"Önde, dik,\" diyor. \"Yıllardır biri bana soru sormadı da ondan.\""), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
  ], j: _t("Seyis Hasan sana atların kulak dilini anlattı. Bütün dertlerini ata anlatıyormuş.") });
konu("seyis", { id: "seyis_dus", t: _t("\"Hasan, seyis olmasan ne olurdun?\""),
  x: _t("Hasan kürek sapına yaslanıyor: \"Köyde olsam çoban. Şehirde olsam hamal.\" Biraz susuyor. \"Ama rüyamda hep denizciyim. Hiç deniz görmedim, şehzadem. Kütahya'dan nereden göreyim?\"\n\n\"Atın yelesi rüzgârda dalgalanınca,\" diyor, \"herhalde böyledir diyorum.\""),
  c: [
    { s: _t("\"Annem adadan. Denizi ondan dinle.\""), r: _t("\"Anneniz mi?\" Hasan'ın kürek elinden kayıyor. \"Bana mı anlatacak?\"\n\n\"Ben sorar, sana getiririm,\" diyorsun. Akşama ona tek cümle taşıyorsun: ‘Deniz, duran bir şeyin hiç durmamasıdır.’ Hasan cümleyi ata da söylüyor."), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
    { s: _t("\"Denizde at yok, Hasan.\""), r: _t("Hasan'ın yüzü düşüyor; bunu hiç düşünmemiş. Ata bakıyor, at ona bakıyor.\n\n\"Olmaz o zaman,\" diyor Hasan kesin bir sesle. \"Rüyada kalsın.\" At burnunu omzuna sürtüyor, sanki o da rahatlamış."), rel: { sevgi: 2 }, tr: { gozlem: .3 } },
  ],
  son: [
    { s: _t("\"Bir gün denize gidersem seni de götürürüm.\""), r: _t("Hasan elini göğsüne koyuyor. \"Söz vermeyin, şehzadem,\" diyor. \"Söz verirseniz beklerim.\"\n\n\"Bekle,\" diyorsun."), rel: { guven: 3 }, tr: { cesaret: .2 } },
    { s: _t("\"Burada iyi ki sen varsın.\""), r: _t("Hasan cevap vermiyor. Fırçayı alıp hiç kirli olmayan bir yeri uzun uzun fırçalıyor.\n\n\"Toz kaçtı,\" diyor gözünü silerken. \"Ahır işte.\""), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
  ], j: _t("Seyis Hasan hiç deniz görmemiş ama rüyasında hep denizciymiş.") });
// ============================================================ Hüseyin Usta
konu("asci", { id: "asci_tuz", t: _t("\"Hüseyin Usta, sultana yemek pişirmek korkutur mu?\""),
  x: _t("Hüseyin Usta kepçesini havada durduruyor: \"Korkutmaz mı! İlk günüm. Elim titredi, tuzu iki kere attım. Tabak gitti. Ben de bohçamı topladım.\"\n\n\"Sonra çeşnigir geldi,\" diyor. \"‘Usta kim?’ dedi. ‘Benim,’ dedim, bohça elimde.\""),
  c: [
    { s: _t("\"Kovuldun mu?\""), r: _t("\"‘Bu akşam ilk defa bir şeyin tadını aldım’ demiş baban,\" diyor Hüseyin Usta. \"O gün nezleymiş!\" Göbeğini tuta tuta gülüyor. \"Ertesi gün iyileşti. Ben de tuzu düzelttim. Yirmi yıldır kimse anlamadı.\""), rel: { sevgi: 3 }, tr: { sosyal: .3 } },
    { s: _t("\"Sen de çeşnigire çorba verip kaçtın mı?\""), r: _t("\"Kaçacaktım,\" diyor Hüseyin Usta, \"ama çeşnigir bohçamı elimden aldı, içinden ekmeğimi çıkarıp oturdu yedi. ‘Bu daha güzel,’ dedi.\" Gözlerini kısıyor. \"Sarayın bütün ekmekleri o günden beri anamın mayasıyla tutulur.\""), rel: { saygi: 2 }, tr: { gozlem: .3 } },
  ],
  son: [
    { s: _t("\"Bana da bir yemek öğret. Kolayından.\""), r: _t("Hüseyin Usta önüne bir soğan koyuyor: \"Kolay yemek yoktur, kısa yemek vardır.\" Soğanı doğruyorsun; gözünden yaş akıyor, mutfaktaki bütün çıraklar sana bakıyor.\n\n\"Bakmayın,\" diye bağırıyor Hüseyin Usta. \"Şehzade soğana ağlıyor. Hepiniz ağladınız!\""), rel: { sevgi: 2 }, tr: { dayaniklilik: .2, sabir: .2 } },
    { s: _t("\"Mutfakta kaç kişi doyuyor her gün?\""), r: _t("\"Sofrada altı,\" diyor Hüseyin Usta. \"Sarayda dört yüz. Kapıda otuz fakir. Bir de…\" Pencereye bakıyor; pervazda bir kedi. \"…bir de Kâhya Efendi. O, önce yer.\"\n\nKedi, adını duyunca başını çeviriyor."), rel: { sevgi: 2 }, tr: { siyasi: .2, gozlem: .2 } },
  ], j: _t("Hüseyin Usta ilk gününde tuzu iki kere atmış. Baban o gün nezleymiş.") });
konu("asci", { id: "asci_kitlik", t: _t("\"Hüseyin Usta, hiç aç kaldın mı?\""),
  x: _t("Mutfağın gürültüsü bir an uzaklaşıyor gibi. Hüseyin Usta kepçeyi bırakıyor. \"Yedi yaşındaydım. Kıtlık yılı,\" diyor. \"Anam tencerede taş kaynatırdı. Sesini duyalım, ‘pişiyor’ diye uyuyalım diye.\"\n\n\"Taş çorbası,\" diyor. \"Hâlâ kimse ondan güzelini yapamadı.\""),
  c: [
    { s: _t("\"Bunu kimseye anlattın mı?\""), r: _t("\"Çıraklara,\" diyor Hüseyin Usta. \"Her yeni gelene, ekmek kabuğunu çöpe attığı ilk gün. Bir kere anlatırım. İkinci kabuk çöpe gitmez.\""), rel: { saygi: 2 }, tr: { sabir: .3 } },
    { s: _t("\"Kim kurtardı sizi?\""), r: _t("\"Bir imaret,\" diyor Hüseyin Usta. \"Üç gün yürüdük. Kapıda bir adam kâseye çorba koydu, adımı sormadı. İki kâse içtim. ‘Bir daha,’ dedi.\" Gözlerini kolunun tersiyle siliyor. \"O gün karar verdim. Ben o kapıdaki adam olacaktım.\""), rel: { sevgi: 3 }, tr: { siyasi: .3 } },
  ],
  son: [
    { s: _t("\"Artan yemekler nereye gidiyor?\""), r: _t("\"Artmaz,\" diyor Hüseyin Usta. Sonra sesini alçaltıyor: \"Yani deftere ‘artmadı’ yazarım. Arka kapıdan her akşam otuz tas çıkar. Kethüda bilir. Bilmez gibi yapar.\"\n\n\"Ben de bilmiyorum,\" diyorsun.\n\nHüseyin Usta sana koca bir parça helva kesiyor: \"Helal olsun, hiç duymadınız!\""), rel: { guven: 3 }, tr: { siyasi: .3 } },
    { s: _t("\"Bu akşam arka kapıda ben de dağıtayım.\""), r: _t("Akşam önlüğü sana iki kere dolanıyor. Kapıda kimse kim olduğunu sormuyor; sen de kimsenin adını sormuyorsun.\n\nSon tası küçük bir kıza veriyorsun. \"Bir daha,\" diyorsun ona. Arkanda Hüseyin Usta burnunu çekiyor: \"Soğan,\" diyor."), rel: { sevgi: 3 }, tr: { sosyal: .3, ikna: .2 } },
  ], j: _t("Hüseyin Usta çocukken kıtlık görmüş; annesi tencerede taş kaynatırmış.") });
