// İkna (2.68): padişahın huyları söz sırasında işe yarar. Vergi artınca köylü, esnaf, tüccar ya da zimmi heyeti; düzen değişince divan;
// ulufe ve sefer yorgunluğunda yeniçeri karşına çıkar. Dört yol: devletin hâlini anlat (siyasi), gönlüne dokun (sohbet), söz ver (ikna), önce dinle (sabır);
// askere bir de "aralarına in" (cesaret). Şans = huy + karşındakinin sana güveni + doğru yolu bulmak. Kayıt: g.court.ik.
import { _t, yuzde } from "./i18n.js";
import { clamp, sayi } from "./util.js";
import { monthIdx, incomeBase } from "./realm.js";
import { SECTORS } from "./devlet.js";
import { T, grow, courtFx as fx, PASHAS, alivePashas, WHO_NAME, EXTRA_LOOKS, setPolicy, POLICIES } from "./court.js";
import { ensureOcak } from "./ocak.js";
import { ensureAdl } from "./adalet.js";

const S = g => { const C = g.court, k = C.ik || (C.ik = {}); k.n = k.n || {}; k.razi = k.razi || {}; k.soz = k.soz || []; if (!k.vz) k.vz = { ...C.tax }; return k; };
const sira = (g, ad, L) => { const n = S(g).n, i = (n[ad] == null ? Math.floor(Math.random() * L.length) : n[ad] + 1) % L.length; n[ad] = i; return L[i]; };
const kisi = (id, ad, o) => { WHO_NAME[id] = ad; EXTRA_LOOKS[id] = { full: true, age: 44, skin: "#d2a07a", trim: "#b89a5a", inner: "#e8dcc0", mustache: true, ...o }; return id; };
const K = {
  tarim: [kisi("ikk1", _t("Köy kethüdası"), { skin: "#b9835c", age: 62, robe: "#6e5a3c", hat: "sarik", top: "#e8dcc4", beard: "#d8d2c6", beardLen: 0.9 }), kisi("ikk2", _t("Genç çiftçi"), { skin: "#c48a62", age: 26, robe: "#8a6a44", hat: "takke", cap: "#d9c9a4", beard: "#3a2416", beardLen: 0.2 })],
  ticaret: [kisi("ikt1", _t("Çarşı yiğitbaşısı"), { skin: "#dcae8c", age: 47, robe: "#2f5a50", hat: "sarik", top: "#f0e6d0", beard: "#5a3a22", beardLen: 0.6 }), kisi("ikt2", _t("Kumaşçı"), { skin: "#cf9a72", age: 38, robe: "#7a3a5a", hat: "takke", cap: "#efe0c0", beard: "#2a1a10", beardLen: 0.4 })],
  zanaat: [kisi("ikz1", _t("Bakırcı ustası"), { skin: "#c08a62", age: 55, robe: "#8a4a2a", hat: "takke", cap: "#e0d0b0", beard: "#9a8a7a", beardLen: 0.7 }), kisi("ikz2", _t("Derici ustası"), { skin: "#a8744e", age: 41, robe: "#4a4a36", hat: "sarik", top: "#dccfae", beard: "#1f140c", beardLen: 0.5 })],
  gumruk: [kisi("ikg1", _t("Gemi reisi"), { skin: "#b07a54", age: 50, robe: "#2a4a6e", hat: "sarik", top: "#e8d8b4", beard: "#4a3a2c", beardLen: 0.6 }), kisi("ikg2", _t("Baharat tüccarı"), { skin: "#9a6a48", age: 45, robe: "#a06a2a", hat: "sarik", top: "#f2e8d2", beard: "#2a1a10", beardLen: 0.7 })],
  cizye: [kisi("ikc1", _t("Kocabaşı Mihal"), { skin: "#dcb494", age: 58, robe: "#3a4434", hat: "takke", cap: "#4a2a20", beard: "#c8c0b4", beardLen: 0.3 }), kisi("ikc2", _t("Papaz Yani"), { skin: "#e0bc9e", age: 60, robe: "#24242c", trim: "#5a5a60", inner: "#30303a", hat: "takke", cap: "#1a1a1e", beard: "#bdb6aa", beardLen: 1.1 })],
  asker: [kisi("ika1", _t("Çorbacı"), { skin: "#c98e68", age: 44, robe: "#7a2a2a", hat: "kulah", cap: "#f4ede0", beard: "#3a2416", beardLen: 0.2 }), kisi("ika2", _t("Eski nefer"), { skin: "#b47c56", age: 56, robe: "#2a4a7a", hat: "kulah", cap: "#efe6d0", beard: "#b8b0a4", beardLen: 0.15 })],
  halk: [kisi("ikh1", _t("Mahalle imamı"), { skin: "#d6a684", age: 57, robe: "#2a4a3a", hat: "orfi", beard: "#cfcac0", beardLen: 0.9 }), kisi("ikh2", _t("Fırıncı"), { skin: "#d2a07a", age: 40, robe: "#a08858", hat: "takke", cap: "#efe6d0", beard: "#4a3020", beardLen: 0.4 })],
};
// ---------- söz yolları
const AD = { siyasi: _t("Devletin hâlini anlat"), sosyal: _t("Gönlüne dokun"), ikna: _t("Söz ver, bağla"), sabir: _t("Önce onu dinle"), cesaret: _t("Aralarına in, göz göze konuş") };
// devletin hâli gerçekten zorsa bu söz daha inandırıcıdır; sözün kendisi de o anki gerçek hâli anlatır
function hal(g) {
  const C = g.court, k = g.c.osm, ay = incomeBase(g, "osm");
  if (k.gold < 0) return [0.14, _t("Hazinenin dibi göründü. Askerin maaşını borçla ödüyorum. Bu yükü ya hep birlikte taşırız ya hep birlikte ezilir gideriz.")];
  if (k.wars.length) return [0.12, _t("Sınırda ordumuz var. O asker orada durmazsa düşman sizin kapınıza gelir. Bu akçe onun ekmeği.")];
  if (C.debt > ay * 4) return [0.1, _t`Sarrafa ${sayi(Math.round(C.debt))} altın borcumuz var. Borçlu devletin sözü dinlenmez. Bir yıl dişimizi sıkarsak kurtuluruz.`];
  if (C.nizam < 40) return [0.08, _t("Yollar bozuldu, eşkıya çoğaldı. Kadı, bekçi, köprü: hepsi bu akçeyle durur.")];
  return [k.gold > ay * 14 ? -0.12 : 0, k.gold > ay * 14 ? _t("Yarın kıtlık olur, yangın olur. O gün hazine doluysa ilk size açılır.") : _t("Bu akçeyle köprü yapılıyor, su getiriliyor, yol bekleniyor. Yılda bir kez çıkıp hesabını veririm.")];
}
const GONUL = {
  tarim: [_t("Şehzadeyken bir köy sofrasında ekmek yedim. O ekmeğin tadını unutmadım, onu yapan eli de. Seni ezmek için değil, tarlan yanmasın diye istiyorum."), _t("Nasır tutmuş elini tuttun. \"Bu el olmasa bu saray aç kalır,\" dedin. \"Bunu bilerek istiyorum.\"")],
  ticaret: [_t("Bu çarşı bu şehrin kalbidir. Kalp durursa ben de dururum. Sizden bu yıl biraz daha hızlı atmanızı istiyorum."), _t("Dükkânının adını sordun, babasından kaldığını öğrendin. \"Oğluna da kalsın istiyorum,\" dedin.")],
  zanaat: [_t("Şu kaftanın düğmesi bile sizin elinizden çıktı. Emeğin ne olduğunu biliyorum. Bu yük geçicidir, emeğiniz değil."), _t("Ustanın yanık parmaklarına baktın. \"Ben de demir dövdüm,\" dedin. \"Kıvılcımın nereye sıçradığını bilirim.\"")],
  gumruk: [_t("Denizden dönmeyen gemilerin adını bana okuyorlar. Her birini dinliyorum. O sularda size bekçi gerek, bu akçe o bekçidir."), _t("\"Evden kaç aydır uzaksın?\" diye sordun. Kimse ona bunu sormamıştı.")],
  cizye: [_t("Dualarımız ayrı ama toprağımız bir. Selde de yangında da kapınıza aynı asker koşuyor. Sizi başkasından ayırmıyorum."), _t("Köyünün kilisesinin çatısını sordun. \"Akıyor,\" dedi utanarak. \"Onarım izni bugün çıksın,\" dedin.")],
  asker: [_t("Sizinle aynı kazandan çorba içtim. O kaşığın hatırı bende duruyor. Sizde de duruyorsa beni bir kez daha dinleyin."), _t("Şehit düşen orta arkadaşlarının adlarını saydın. Hiçbirini unutmamıştın. Meydan sessizleşti.")],
  halk: [_t("Ben de geceleri uyuyamıyorum. Bu şehirde bir çocuk aç yatıyorsa benim yüzümdendir. Bana biraz zaman verin."), _t("Kalabalığın içinden yaşlı bir kadının elini öptün. Arkadakiler birbirine baktı.")],
  pasa: [_t("Bu sofraya kaç kez oturduk. Bana kızgın olabilirsin, ama yalnız bırakma."), _t("Oğlunun hastalığını sordun. Paşa ilk kez gözlerini yerden kaldırdı.")],
};
const SOZ = {
  vergi: _t("Bir yıl sonra bu vergiyi indireceğim. Kâtip yazsın, mührümü basayım. Sözümde durmazsam yüzüme vurun."),
  asker: _t("Bir sonraki maaş gününde kese eksik çıkarsa ilk ben inerim bu meydana. Sözüm söz."),
  halk: _t("Kış gelmeden bu işin hesabını bu meydanda vereceğim. Sözüm söz."),
  pasa: _t("Bugün yanımda durursan yarın kimse seni yerinden oynatamaz. Sözüm söz."),
};
const DINLE = {
  tarim: [_t("\"Mesele akçe değil hünkârım,\" dedi sonunda. \"Tahsildar iki kez geldi. Birini size, birini kendine topladı.\""), _t("\"Öküzüm öldü,\" dedi. \"Vergiyi veririm de, tarlayı neyle süreyim?\"")],
  ticaret: [_t("\"Vergiyi öderiz,\" dedi. \"Ama komşu dükkân ödemiyor. Kadının akrabasıymış.\""), _t("\"Yağmur çatıdan giriyor, kumaş çürüyor. Asıl derdimiz çarşının damı.\"")],
  zanaat: [_t("\"Çırak bulamıyoruz,\" dedi usta. \"Vergi bahane. Asıl işimiz ölüyor.\""), _t("\"Kömür iki kat pahalı oldu,\" dedi. \"Vergi onun üstüne bindi.\"")],
  gumruk: [_t("\"Malımız gümrükte on gün bekliyor,\" dedi. \"Bozuluyor. Vergiden çok o yakıyor bizi.\""), _t("\"Korsan bir kez, gümrük bir kez alıyor,\" dedi. \"Korsan hiç değilse selam veriyor.\"")],
  cizye: [_t("\"Ölmüş babamın vergisi hâlâ benden isteniyor,\" dedi. \"Defterde yaşıyor.\""), _t("\"Köyün yarısı göçtü,\" dedi. \"Kalanlar gidenlerin payını da ödüyor.\"")],
  asker: [_t("\"Mesele para değil,\" dedi eski nefer. \"Bize kimse bir şey sormuyor. Sefere de, kışlaya da öylece sürülüyoruz.\""), _t("\"Yaralı arkadaşlarımıza bakan yok,\" dedi. \"Gençler bunu görüyor.\"")],
  halk: [_t("\"Biz şikâyet etmeye değil, görülmeye geldik,\" dedi. \"Şimdi gördünüz.\""), _t("\"Çeşme kuruyalı iki ay oldu,\" dedi. \"Kimse bakmadı.\"")],
  pasa: [_t("\"Beni en son duyan siz oluyorsunuz,\" dedi paşa. \"Kararı çarşıdan öğreniyorum.\""), _t("\"Adamlarım tek tek yerinden alınıyor,\" dedi. \"Sıra bende sandım.\"")],
};
const SEVER = { tarim: "sosyal", ticaret: "siyasi", zanaat: "sosyal", gumruk: "siyasi", cizye: "ikna", asker: "cesaret", halk: "sosyal" };
const pasaSever = id => { const P = PASHAS[id] || {}; return (P.sevk || 0) > (P.siyaset || 0) ? "cesaret" : "siyasi"; };
export const guvenSoz = v => v >= 75 ? _t("Sana sonuna kadar güveniyor.") : v >= 55 ? _t("Sana saygısı var.") : v >= 35 ? _t("Sana mesafeli duruyor.") : _t("Sana güvenmiyor.");
export function iknaSans(g, huy, guven, ek = 0) { return clamp(0.1 + T(g, huy) / 170 + (guven - 45) / 130 + ek, 0.05, 0.95); }
// o: { t, x, who, grup, guven, sever, sozTur, iyi(g, huy), kotu(g, huy), vaz: {t, fx}, bg }
function sahne(g, o, dinledi) {
  const [hEk, hSoz] = hal(g), yol = o.grup === "asker" || (o.grup === "pasa" && o.sever === "cesaret") ? ["siyasi", "cesaret", "ikna"] : ["siyasi", "sosyal", "ikna"];
  const soz = (g, h) => h === "siyasi" ? [1, hSoz] : h === "ikna" ? [1, SOZ[o.sozTur]] : h === "cesaret" ? [0, o.grup === "pasa" ? _t("Kapıyı kapattın, karşısına oturdun. \"Lafı dolandırma,\" dedin. \"Ya yanımdasın ya karşımda. Ben ikisine de hazırım.\"") : _t("Muhafızlara \"Siz burada kalın,\" dedin. Tek başına aralarına yürüdün. Kimse yolunu kesmedi.")] : (L => [L === GONUL[o.grup][0], L])(sira(g, "g" + o.grup, GONUL[o.grup]));
  const ch = yol.map(h => {
    const s = iknaSans(g, h, o.guven, (h === o.sever ? 0.12 : 0) + (dinledi ? 0.16 : 0) + (h === "siyasi" ? hEk : 0));
    return { t: AD[h], huy: h, chance: s, fx: (g, ok) => { grow(g, h, ok ? 0.8 : 0.4); const [soyle, L] = soz(g, h), r = ok ? o.iyi(g, h) : o.kotu(g, h); return (soyle ? `"${L}"` : L) + "\n\n" + r; } };
  });
  if (!dinledi) ch.push({ t: AD.sabir, huy: "sabir", fx: g => { grow(g, "sabir", 0.5); const a = sira(g, "d" + o.grup, DINLE[o.grup]); return { text: "", next: sahne(g, { ...o, x: a, guven: o.guven + 4 }, 1) }; } });
  if (o.vaz) ch.push({ t: o.vaz.t, fx: o.vaz.fx });
  return { bg: o.bg || "divan", t: o.t, who: o.who, x: o.x + "\n\n" + guvenSoz(o.guven) + (dinledi ? " " + _t("Dinlediğin için yüzü yumuşadı.") : ""), ch, ikna: 1, tam: 1 };
}
const mod = (g, k, v) => { const A = ensureAdl(g); if (A) A.mod[k] = clamp((A.mod[k] || 0) + v, -30, 30); };
const halkGuven = (g, k) => { const A = ensureAdl(g); return A ? A.k[k] : 50; };

// ============================================================ vergi heyeti
const KATMAN = { tarim: "reaya", ticaret: "esnaf", zanaat: "esnaf", gumruk: "esnaf", cizye: "reaya" };
const DERT = {
  tarim: [_t("Kapıda köyden gelen bir heyet var. Ayakkabılarını eşikte çıkarmışlar. \"Hünkârım, öşür arttı. Harman aynı harman,\" diyor kethüda."), _t("Üç köyün kethüdası yan yana duruyor. Biri avucunu açtı: içinde bir avuç buğday. \"Vergiden sonra kalan bu.\""), _t("Genç bir çiftçi ihtiyarın önüne geçti: \"Yük artarsa tarlayı bırakır, şehre gelirim. Benim gibi yüz kişi var.\"")],
  ticaret: [_t("Çarşının yiğitbaşısı kepenk anahtarlarını masaya koydu. \"Vergi bu kadar olursa biz açmayalım, siz açın.\""), _t("Kumaşçı bir top kumaş serdi. \"Şu kadarı vergi,\" dedi ve yarısını katladı."), _t("Dükkâncılar sırayla konuşuyor. Hepsinin sözü aynı: \"Vergiyi müşteriye yazsak müşteri kaçıyor.\"")],
  zanaat: [_t("Lonca ustaları önlükleriyle gelmiş. En yaşlısı çekicini yere bıraktı: \"Bu vergiyle iki çırağı salmam gerek.\""), _t("Dericilerin kokusu divana kadar geldi. Usta mahcup ama kararlı: \"İhtisab artınca deriyi zararına veriyoruz.\"")],
  gumruk: [_t("Gemi reisleri limandan geldi. \"Gümrük böyle giderse yükü başka limana indiririz,\" diyorlar."), _t("Baharat tüccarı küçük bir kese uzattı. \"Koklayın hünkârım. Bu fiyata bunu kimse almaz.\"")],
  cizye: [_t("Balkan köylerinden kocabaşılar geldi. \"Cizye arttı,\" diyorlar. \"Çocuklar için de isteniyor.\""), _t("Papaz elinde bir defterle geldi. İçinde evini bırakıp giden ailelerin adları var.")],
};
function vergiSahne(g, id, eski) {
  const C = g.court, q = S(g), S0 = SECTORS.find(x => x[0] === id), v = C.tax[id], now = monthIdx(g), kat = KATMAN[id];
  return sahne(g, { t: `${S0[1].split(" (")[0]}: ${yuzde(eski)} → ${yuzde(v)}`, x: sira(g, "v" + id, DERT[id]), who: K[id].slice(0, 2), grup: id, sozTur: "vergi", guven: halkGuven(g, kat) * 0.7 + C.sat[id] * 0.3, sever: SEVER[id],
    iyi: (g, h) => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; q.razi[id] = now + 18; C.sat[id] = clamp(C.sat[id] + 10, 0, 100); mod(g, kat, 3); if (h === "ikna") { q.soz = q.soz.filter(s => s.id !== id); q.soz.push({ id, v, at: now + 13 }); } return h === "ikna" ? _t("Heyet birbirine baktı. \"Padişah sözü,\" dedi en yaşlısı. \"Bir yıl bekleriz.\" Yeni vergiyi ödeyecekler.") : _t("Uzun bir sessizlik oldu. \"Tamam hünkârım,\" dedi en yaşlısı. \"Siz böyle diyorsanız veririz.\" Bir buçuk yıl ses çıkarmadan ödeyecekler."); },
    kotu: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; C.sat[id] = clamp(C.sat[id] - 7, 0, 100); mod(g, kat, -3); fx.unrest(g, 0.012, 4); return _t("Başlarını eğip çıktılar. Ama kapıda biri ötekine fısıldadı: \"Boşuna geldik.\""); },
    vaz: { t: _t("Vergiyi eski hâline indir"), fx: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; C.tax[id] = eski; q.vz[id] = eski; mod(g, kat, 4); C.sat[id] = clamp(C.sat[id] + 6, 0, 100); return _t("Vergi eski hâline döndü. Haber köyden köye, dükkândan dükkâna koştu."); } } });
}
// ============================================================ divan: düzen değişince itiraz
const DIVAN = [_t("Karar okununca kubbenin altı sessizleşti. Paşalardan biri öne çıktı: \"Hünkârım, bunu doğru bulmuyoruz.\""), _t("Divanda kimse kalemini oynatmıyor. En öndeki paşa söz istedi: \"Emir sizin. Ama önce sebebini bilelim.\""), _t("Toplantı bitti ama paşalar kalkmadı. \"Bu karar bizi adamlarımızın önünde küçültür,\" dedi biri.")];
const TEKLIF = [_t("Paşa selam verdi ama gözlerini kaçırdı. Bir derdi var."), _t("Paşa evraka bakıyor gibi yapıyor. Sayfayı çoktan bitirmiş."), _t("\"Beni çağırmışsınız,\" dedi paşa. Sesi nazik ama soğuk."), _t("Paşa kapıda bekliyordu. \"Uzun zamandır baş başa konuşmadık,\" dedi.")];
const bag = P => (P.sad + ((P.guv ?? 50) + (P.say ?? 50)) / 2) / 2;
function divanSahne(g, key, v, eski) {
  const C = g.court, L = alivePashas(g).filter(id => C.p[id]).sort((a, b) => C.p[a].sad - C.p[b].sad), id = L[0]; if (!id) return null;
  const P0 = POLICIES[key].opts, ad = P0.find(x => x[0] === v), ort = L.reduce((t, q) => t + bag(C.p[q]), 0) / L.length;
  return sahne(g, { t: _t`Divanda itiraz: ${ad[1]}`, x: sira(g, "divan", DIVAN), who: L.slice(0, 2), grup: "pasa", sozTur: "pasa", guven: ort, sever: "siyasi",
    iyi: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; fx.allSad(g, 3); fx.allBond(g, { say: 4 }); C.nizam = clamp(C.nizam + 1.5, 0, 100); return _t("Paşa bir adım geri çekildi. \"Öyleyse bizim de mührümüz altında olsun,\" dedi. Divan arkanda."); },
    kotu: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; fx.allSad(g, -4); C.plot = clamp((C.plot || 0) + 5, 0, 100); C.nizam = clamp(C.nizam - 1, 0, 100); return _t("Paşalar eğilip çıktı. Karar yürüyor ama koridorda alçak sesle konuşuyorlar."); },
    vaz: { t: _t("Kararı geri al"), fx: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; setPolicy(g, key, eski); q.pol = { ...C.pol }; fx.allSad(g, 2); fx.pres(g, -2); return _t("Eski düzen sürecek. Paşalar memnun; ama artık itirazın işe yaradığını da biliyorlar."); } } });
}
export const pasaLock = (g, id) => { const w = (S(g).p || {})[id], now = monthIdx(g); return w != null && now - w < 3 ? _t`Az önce konuştunuz. ${3 - (now - w)} ay sonra yine konuşabilirsin.` : null; };
export function pasaKonus(g, id) {
  const C = g.court, q = S(g), P = C.p[id]; if (!P || pasaLock(g, id)) return null; (q.p || (q.p = {}))[id] = monthIdx(g);
  return sahne(g, { t: _t`${PASHAS[id].short} ile baş başa`, x: sira(g, "pasa", TEKLIF), who: [id], grup: "pasa", sozTur: "pasa", guven: bag(P), sever: pasaSever(id),
    iyi: (g, h) => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; fx.sad(g, id, 9); fx.bond(g, id, { guv: h === "ikna" ? 8 : 4, say: h === "cesaret" || h === "siyasi" ? 8 : 3, sev: h === "sosyal" ? 9 : 3 }); C.plot = clamp((C.plot || 0) - 5, 0, 100); return _t`${PASHAS[id].short} doğruldu. "Yanınızdayım, hünkârım," dedi. Bu kez gözlerine bakarak.`; },
    kotu: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; fx.sad(g, id, -4); fx.bond(g, id, { guv: -3 }); return _t`${PASHAS[id].short} kibarca eğildi. Söylediklerin bir yere değmedi.`; } });
}
// ============================================================ ocak
const OCAK = [_t("Ortalar avluda toplandı. Kaşıklar keçe külahlarda, ama kimse çorbaya uzanmıyor. Çorbacı öne çıktı."), _t("Talimden sonra kimse dağılmadı. Eski bir nefer konuşuyor: \"Hünkâr bizi görmeye değil, saymaya gelir.\""), _t("Kışla kapısında tüfekler çatılmış, askerler ayakta. Bir şey bekliyorlar: senden bir söz."), _t("Ocakta bir türkü söyleniyordu; sen girince kesildi. Çorbacı selam verdi ama ağır ağır.")];
export const ocakLock = g => { const w = S(g).oc, now = monthIdx(g); return w != null && now - w < 3 ? _t`Askerle yeni konuştun. ${3 - (now - w)} ay sonra yine gel.` : null; };
export function ocakKonus(g, kendi) {
  const C = g.court, O = ensureOcak(g), q = S(g); q.oc = monthIdx(g);
  return sahne(g, { t: kendi ? _t("Ocak homurdanıyor") : _t("Askere konuş"), x: sira(g, "ocak", OCAK), who: K.asker, grup: "asker", sozTur: "asker", guven: O.moral * 0.6 + C.disiplin * 0.4, sever: "cesaret", bg: "sehir",
    iyi: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; O.moral = clamp(O.moral + 13, 0, 100); C.disiplin = clamp(C.disiplin + 5, 0, 100); mod(g, "asker", 4); return _t("Önce bir kaşık sesi geldi, sonra yüzlercesi. Çorba içiliyor. Ocak bu akşam senin."); },
    kotu: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; O.moral = clamp(O.moral - 5, 0, 100); C.disiplin = clamp(C.disiplin - 2, 0, 100); return _t("Kimse bağırmadı. Bu daha kötüydü. Sen çıkarken kapı arkandan ağır ağır kapandı."); } });
}
// ============================================================ halk
const HALK = { reaya: _t("Köylü"), esnaf: _t("Esnaf"), ulema: _t("Ulema"), asker: _t("Asker"), saray: _t("Saray") };
const MEYDAN = [_t("Meydanda kalabalık var. Seni görünce susup iki yana açıldılar. Öndekiler bir şey söylemek istiyor."), _t("Cuma çıkışı halk dağılmadı. Herkes senin ne diyeceğini bekliyor."), _t("Çeşme başında toplanmışlar. \"Hünkâr gelmiş,\" sözü ağızdan ağıza yürüdü. Şimdi hepsi sana bakıyor.")];
export const halkLock = g => { const w = S(g).ha, now = monthIdx(g); return w != null && now - w < 3 ? _t`Halk son sözünü daha konuşuyor. ${3 - (now - w)} ay sonra.` : null; };
export function halkKonus(g) {
  const C = g.court, A = ensureAdl(g), q = S(g), en = ["reaya", "esnaf"].sort((a, b) => A.k[a] - A.k[b])[0]; q.ha = monthIdx(g);
  return sahne(g, { t: _t("Halkın karşısında"), x: sira(g, "halk", MEYDAN), who: K.halk, grup: "halk", sozTur: "halk", guven: (A.k.reaya + A.k.esnaf) / 2, sever: "sosyal", bg: "sehir",
    iyi: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; mod(g, en, 8); fx.unrest(g, -0.02); fx.pres(g, 2); return _t`Kalabalıktan bir "Âmin" yükseldi, ardından ötekiler. En çok gönlü olan: ${HALK[en]}.`; },
    kotu: g => { const C = g.court, q = S(g), O = C.ocak; void [C, q, O]; mod(g, en, -3); return _t("Kalabalık sessizce dağıldı. Sözlerin havada kaldı."); } });
}
// ============================================================ huyların her ay kendiliğinden yaptığı
export const HUY_IS = {
  zeka: () => _t("Hesabı iyi tutarsın: hazineye her ay biraz daha akçe girer."), gozlem: () => _t("Fısıltıları erken duyarsın: sana karşı kurulan düzenler yavaşlar."),
  sabir: () => _t("Önce dinlersin: karşındakini ikna etmek kolaylaşır, ocak sakin kalır."), cesaret: () => _t("Asker seni sayar: ordunun morali yükselir, ocağa sözün geçer."),
  kuvvet: () => _t("Kılıç çekmen gereken anda ayakta kalırsın."), siyasi: () => _t("Devletin hâlini anlatırsın: divanı ve tüccarı ikna eder, düzeni korursun."),
  ikna: () => _t("Sözün tutulur: paşaların sadakati ağır ağır artar, elçiler yumuşar."), sosyal: () => _t("Gönül alırsın: köylü ve esnaf yeni vergiye daha kolay razı olur."),
};
function huyAy(g) {
  const C = g.court, u = id => clamp((T(g, id) - 35) / 65, -0.3, 1), O = ensureOcak(g);
  fx.gold(g, Math.max(0, u("zeka")) * 0.7); if (C.plot) C.plot = clamp(C.plot - Math.max(0, u("gozlem")) * 0.25, 0, 100); O.moral = clamp(O.moral + u("sabir") * 0.15, 0, 100);
  fx.mor(g, Math.max(0, u("cesaret")) * 0.004); C.nizam = clamp(C.nizam + u("siyasi") * 0.06, 0, 100); fx.allSad(g, u("ikna") * 0.12); for (const id in C.sat) C.sat[id] = clamp(C.sat[id] + u("sosyal") * 0.25, 0, 100);
}
export function iknaMonth(g, R) {
  const C = g.court; if (!C || !C.tax) return; const q = S(g), now = monthIdx(g), O = ensureOcak(g); huyAy(g);
  for (const id in q.razi) { if (q.razi[id] <= now) delete q.razi[id]; else C.sat[id] = clamp(Math.max(C.sat[id], 46), 0, 100); }   // razı olan ses çıkarmadan öder
  // verdiğin sözün günü geldi mi?
  const i = q.soz.findIndex(s => s.at <= now);
  if (i >= 0) { const s = q.soz.splice(i, 1)[0], tut = C.tax[s.id] < s.v, kat = KATMAN[s.id]; mod(g, kat, tut ? 8 : -10); C.sat[s.id] = clamp(C.sat[s.id] + (tut ? 12 : -16), 0, 100); if (!tut) delete q.razi[s.id];
    R.events.push({ court: { bg: "divan", t: tut ? _t("Sözünü tuttun") : _t("Verdiğin söz"), who: K[s.id].slice(0, 1), x: tut ? _t("Bir yıl önceki heyetten biri geldi. Elinde küçük bir sepet var. \"Vergi indi,\" dedi. \"Padişah sözüymüş. Çocuklar inanmamıştı, şimdi inanıyorlar.\"") : _t("Bir yıl önceki heyetten biri geldi. Mühürlü kâğıdı açıp önüne koydu. \"Bir yıl doldu, hünkârım. Vergi aynı.\""), ch: tut ? [{ t: _t("Sepeti birlikte açın"), fx: g => { fx.pres(g, 2); return _t("İçinde sıcak bir ekmek vardı."); } }] : [
      { t: _t("Vergiyi bugün indir"), fx: g => { const d = SECTORS.find(x => x[0] === s.id)[3]; C.tax[s.id] = Math.max(0, Math.min(d, s.v - 2)); q.vz[s.id] = C.tax[s.id]; mod(g, kat, 12); C.sat[s.id] = clamp(C.sat[s.id] + 14, 0, 100); return _t("Kâğıdı geri aldı ve öptü. \"Geç oldu ama oldu,\" dedi."); } },
      { t: _t("Biraz daha beklesinler"), fx: g => { fx.pres(g, -4); fx.unrest(g, 0.015, 5); return _t("Kâğıdı masanda bıraktı. Mührün üstüne bakıp çıktı."); } }] } }); return; }
  for (const id in C.tax) if (C.tax[id] < (q.vz[id] ?? 99)) q.vz[id] = C.tax[id];
  const art = SECTORS.map(s => [s[0], C.tax[s[0]] - q.vz[s[0]], Math.max(2, s[3] * 0.2)]).filter(a => a[1] >= a[2] && DERT[a[0]]).sort((a, b) => b[1] / b[2] - a[1] / a[2])[0];
  if (art) { const eski = q.vz[art[0]]; q.vz[art[0]] = C.tax[art[0]]; R.events.push({ court: vergiSahne(g, art[0], eski) }); return; }
  if (!q.pol) q.pol = { ...C.pol }; for (const k in C.pol) if (C.pol[k] !== q.pol[k]) { const e = q.pol[k]; q.pol[k] = C.pol[k]; const s = POLICIES[k] && divanSahne(g, k, C.pol[k], e); if (s) { R.events.push({ court: s }); return; } }
  if (O.moral < 34 && now - (q.oc ?? -99) >= 8) R.events.push({ court: ocakKonus(g, 1) });
}
window.__ik = { vergiSahne, divanSahne, ocakKonus, halkKonus, pasaKonus, iknaMonth, S };
