// İstanbul'un ahvali (0.65.0): Surre alayı ve kahvehane söylentileri.
//  Surre alayı: Mekke elindeyse her yıl Recep ayında (hicri takvim her yıl ~11 gün öne kayar)
//   Haremeyn'e altın ve hediye yollanır; cömert, olağan ya da kısılmış surre.
//  Kahvehane söylentileri: devletin hâlinden doğan iki söz; neyin neden değiştiğini halkın dilinden söyler.
//   Huzursuzluk yüksekken kahvehaneler kapattırılabilir.
import { kis } from "./meclikis.js";
import { _t } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost, grow } from "./court.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;

export function ensureAh(g) {
  const C = g.court; if (!C) return null;
  if (!C.ah) C.ah = { surreY: 0, surre: 0, comert: 0, kis: 0, kapat: -99, tebdil: -99, tebN: 0 };
  if (C.ah.tebdil == null) { C.ah.tebdil = -99; C.ah.tebN = 0; }
  return C.ah;
}
// Recep ayının miladî karşılığı: 1566'da Şubat, her yıl yaklaşık 11 gün öne kayar
export const recepMonth = y => ((1 - Math.floor((y - 1566) * 11 / 30.4)) % 12 + 12) % 12;
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };

function surreScene(g) {
  const A = ensureAh(g);
  return {
    bg: "divan", t: _t("Surre alayı"), gel: "surre", ...kis(g, "surre"), nes: "deve",
    x: _t("Recep geldi. Surre emini kapıda bekliyor. Keseler Mekke ve Medine'nin fakirlerine, Kâbe'nin örtüsüne ve hac yolundaki bedevî şeyhlerine gidecek. Alay Üsküdar'dan törenle yola çıkacak; bütün İstanbul seyre gelir."),
    ch: [
      { t: _t("Cömert bir surre yolla"), cost: 30, main: true, fx: g => { A.surre++; A.comert++; fx.pres(g, 4); fx.unrest(g, -0.01); adlMod(g, "ulema", 4); logEv(g, _t("Surre alayı yola çıktı"), _t("Cömert bir surre Mekke ve Medine'ye yollandı."), "olay", ["osm"]); return _t("Develer yüklendi; alayın başında Kâbe'nin yeni örtüsü. Üsküdar sahilinde halk tekbir getirdi. Mekke şerifi padişahın adını hutbede bir kez daha uzatarak okuttu."); } },
      { t: _t("Olağan surreyi yolla"), cost: 15, fx: g => { A.surre++; fx.pres(g, 1); logEv(g, _t("Surre alayı yola çıktı"), _t("Surre her yılki gibi yollandı."), "olay", ["osm"]); return _t("Surre her yılki gibi yola çıktı. Kimse bir şey demedi; demeleri için bir sebep yoktu."); } },
      { t: _t("Surreyi kıs, hazine dar"), cost: 5, fx: g => { A.surre++; A.kis++; fx.pres(g, -2); adlMod(g, "ulema", -6); logEv(g, _t("Surre kısıldı"), _t("Mekke ve Medine'ye giden surre yarıya indirildi."), "olay", ["osm"]); if (roll(0.4)) fx.unrest(g, 0.02, 6); return _t("Surre yarı yarıya kısıldı. Ulema camilerde söyleniyor: \"Mekke ve Medine'nin hakkı hazineden önce gelir.\" Hac yolundaki bedevî şeyhleri de keselerinin hafiflediğini fark edecek."); } },
    ],
  };
}

export function ahvalMonth(g, R) {
  const A = ensureAh(g); if (!A) return;
  const C = g.court;
  if (g.owner.mekke === "osm" && A.surreY !== g.y && g.m === recepMonth(g.y) && R && R.events) {
    A.surreY = g.y; R.events.push({ court: surreScene(g) }); return;
  }
  // kısılmış surre ya da kargaşa: hac yolunda bedevîler alayı vurabilir
  if (A.surreY === g.y && g.m === (recepMonth(g.y) + 2) % 12 && (C.nizam < 35 || (A.kis && roll(0.15))) && roll(0.35)) {
    fx.pres(g, -3); logEv(g, _t("Surre alayı vuruldu"), _t("Hac yolunda bedevîler surre alayını bastı. Keseler yağmalandı, hacılar Şam'a geri döndü. Halk bunu padişahın gücünün zayıfladığına yoruyor."), "olay", ["osm"]);
  }
}

// ---------- kahvehane söylentileri: devletin hâlinden doğan sözler, öncelik sırasıyla
const RUMORS = [
  [g => g.c.osm.unrest > 0.15, () => _t("\"Vergi tahsildarı köyü üç kez dolaştı. Bu böyle gitmez.\"")],
  [g => { const M = g.court.mev; return M && M.iklim && M.iklim.id === "veba" && monthIdx(g) - M.iklim.at < 4; }, () => _t("\"Galata'da bir evin kapısına daha kara bez asılmış. Kimse kimseye yaklaşmıyor.\"")],
  [g => { const M = g.court.mev; return M && M.ambar < 3; }, () => _t("\"Ekmek bir haftada iki kez pahalandı. Ambarlar boşmuş, öyle diyorlar.\"")],
  [g => { const P = g.court.pad; return P && P.last && !P.last.ok && monthIdx(g) - P.last.at < 6; }, () => _t("\"Ordu bozgunla dönmüş. Kimin yüzünden, onu da söylerler bir gün.\"")],
  [g => { const P = g.court.pad; return P && P.last && P.last.ok && monthIdx(g) - P.last.at < 6; }, () => _t("\"Sefer zaferle bitti! Ganimet develeri Edirnekapı'dan girerken gördüm.\"")],
  [g => g.court.rusvet > 55, () => _t("\"Kadıya gitmeden kesene bak, derler. Artık bir kese yetmiyor.\"")],
  [g => g.court.disiplin < 30, () => _t("\"Yeniçeriler dün yine çarşıda dükkân yağmaladı. Ağaları ses etmedi.\"")],
  [g => { const H = g.court.harem; return H && H.haseki && H.haseki.alive && H.haseki.nufuz >= 70; }, () => _t("\"Sarayda işler Haseki'nin odasında görülüyormuş; vezirler bile önce oraya uğruyor.\"")],
  [g => { const M = g.court.mk; return M && M.def && M.def.dur < 35; }, () => _t("\"Defterdarın Eyüp'teki konağı bir yılda iki kat büyüdü. Maaşıyla mı?\"")],
  [g => g.c.osm.wars.length > 0, () => _t("\"Sınırda yine savaş var. Mahallenin gençlerinden üçü yazıldı.\"")],
  [g => { const P = g.court.pad; return P && P.work && P.work.length; }, () => _t("\"Mimarlar yine taş taşıtıyor. Padişah ne yaptırıyorsa büyük bir şey olacak.\"")],
  [g => g.court.nizam >= 70, () => _t("\"Yollar güvenli, narh yerinde. Allah padişahımıza uzun ömür versin.\"")],
  [g => { const V = g.court.vz; return V && V.list.length && V.list.every(x => x.st); }, () => _t("\"Divan bu yıl ne dediyse yaptı. Böylesini babam bile görmedi.\"")],
  [g => g.y >= 1601, () => _t("\"Yeni asır geldi; kimi kıyamet diyor, kimi yeni bir devir.\"")],
  [g => true, () => _t("\"Kahve bugün de iyi kavrulmuş. Başka bir haber yok; şükür.\"")],
];
export function rumors(g) {
  const out = [];
  for (const [t, s] of RUMORS) { let ok = false; try { ok = t(g); } catch (e) { ok = false; } if (ok) out.push(s()); if (out.length >= 2) break; }
  return out;
}
export function ahvalAct(g, kind) {
  const A = ensureAh(g), now = monthIdx(g);
  if (kind === "kapat") {
    if (now - A.kapat < 24) return { err: _t("Kahvehaneler daha yeni açıldı; bir daha kapatmak halkı kızdırır.") };
    if (g.c.osm.unrest < 0.12) return { err: _t("Kahvehanelerde kimse fitne konuşmuyor; kapatmaya sebep yok.") };
    A.kapat = now; fx.unrest(g, -0.03); fx.pres(g, -1); adlMod(g, "esnaf", -5);
    logEv(g, _t("Kahvehaneler kapatıldı"), _t("Fitne yuvası diye İstanbul'un kahvehaneleri mühürlendi."), "olay", ["osm"]);
    return { text: _t("Subaşılar kahvehaneleri mühürledi. Fısıltılar azaldı; ama kahveciler esnafı ve sürekli müşterileri kırgın.") };
  }
  return { err: "?" };
}
// ---------- tebdil-i kıyafet (0.67.0): padişah kılık değiştirip şehre iner; altı ayda bir
const TEB = [
  g => ({ ...kis(g, "tebcarsi"), t: _t("Kılık değiştirdin: Kapalıçarşı"), x: _t("Sade bir kaftan, başında bir esnaf sarığı; yanında yalnız has odabaşı. Kapalıçarşı'da bir fırının önünde kuyruk var. Ekmeği tartıyorsun: narhtan eksik. Fırıncı göz kırpıp \"Herkes böyle yapıyor, efendi\" diyor."),
    ch: [
      { t: _t("Muhtesibi çağırt, fırıncıyı cezalandır"), main: true, fx: g => { fx.unrest(g, -0.01); adlMod(g, "reaya", 3); adlMod(g, "esnaf", -2); fx.pres(g, 1); return _t("Muhtesip koşarak geldi. Fırıncı dükkânının önünde falakaya yatırıldı; ertesi gün bütün çarşıda ekmek tam tartıldı. \"Padişah tebdil gezer\" sözü bir haftada her mahalleye yayıldı."); } },
      { t: _t("Kesenden ekmek alıp kuyruktakilere dağıt"), cost: 4, fx: g => { fx.pres(g, 2); adlMod(g, "reaya", 2); return _t("Kuyruktaki herkes bir somun aldı. Kimse kim olduğunu bilmedi; ama bir ihtiyar arkandan uzun uzun dua etti."); } },
      { t: _t("Hiçbir şey deme, yürü"), fx: g => _t("Kalabalığa karıştın. Narhın neden tutmadığını artık biliyorsun.") },
    ] }),
  g => ({ ...kis(g, "tebgalata"), t: _t("Kılık değiştirdin: Galata"), x: _t("Galata'da bir kahvehanenin köşesinde iki yeniçeri konuşuyor: ulufe gecikmiş, ağaları bahşişi cebe atmış. Biri \"Bir daha gecikirse kazanı devireceğiz\" diyor."),
    ch: [
      { t: _t("Ertesi sabah ağayı huzura çağırt"), main: true, fx: g => { g.court.disiplin = clamp(g.court.disiplin + 4, 0, 100); g.court.plot = clamp((g.court.plot || 0) - 3, 0, 100); return _t("Yeniçeri ağası huzurda titredi: ulufe o hafta eksiksiz dağıtıldı. Kahvehanedeki iki yeniçeri, padişahın nereden bildiğini hâlâ merak ediyor."); } },
      { t: _t("Dinle, bir şey belli etme"), fx: g => { g.court.plot = clamp((g.court.plot || 0) - 5, 0, 100); return _t("Bir saat daha oturdun. Ocakta kimin kimi kışkırttığını, hangi odanın huzursuz olduğunu öğrendin."); } },
    ] }),
  g => ({ ...kis(g, "tebeyup"), t: _t("Kılık değiştirdin: Eyüp"), x: _t("Eyüp'te bir dul kadın caminin avlusunda ağlıyor: kocasından kalan bağ için kadıya gitmiş, kadı kese istemiş. \"Padişaha kim söyleyecek?\" diyor."),
    ch: [
      { t: _t("Kadıyı görevden aldır, bağı kadına geri ver"), main: true, fx: g => { const A = g.court.adl; if (A) A.v = clamp(A.v + 3, 0, 100); g.court.rusvet = clamp((g.court.rusvet || 0) - 2, 0, 100); adlMod(g, "reaya", 3); return _t("Ertesi gün kadı görevden alındı; bağın belgesi kadının eline verildi. Eyüp'te herkes bu hikâyeyi anlatıyor."); } },
      { t: _t("Kazaskere havale et"), fx: g => { const K = g.court.mk && g.court.mk.kaz, A = g.court.adl; if (K && K.hb >= 6 && A) { A.v = clamp(A.v + 2, 0, 100); return _t("Kazasker işi hemen ele aldı; kadı görevden alındı."); } return _t("Kazasker evrakı bir kenara koydu. Kadın hâlâ bekliyor."); } },
    ] }),
  g => ({ ...kis(g, "tebat"), t: _t("Kılık değiştirdin: At Meydanı"), x: _t("At Meydanı'nda tek kollu bir ihtiyar dilenmiş. Yanına oturunca anlatıyor: Zigetvar'da sağ kolunu bırakmış, tımarı başkasına verilmiş. Birden gözlerin buluşuyor; seni tanıdı."),
    ch: [
      { t: _t("Ona tımar ver"), cost: 3, main: true, fx: g => { fx.pres(g, 2); g.court.disiplin = clamp(g.court.disiplin + 1, 0, 100); return _t("İhtiyar gazi elini öpmek istedi; izin vermedin, sen onun elini öptün. Tımarı ertesi gün beratıyla geri verildi. Ocakta bu, uzun yıllar anlatılacak."); } },
      { t: _t("Parmağını dudağına götür, kalk"), fx: g => { fx.pres(g, 1); return _t("İhtiyar anladı ve sustu. Kalkarken avucuna bir kese bıraktın."); } },
    ] }),
  g => ({ ...kis(g, "tebgece"), t: _t("Kılık değiştirdin: gece"), x: _t("Dönüş yolunda dar bir sokakta üç kişi önünü kesti. Has odabaşı elini kılıcına götürdü. \"Kesen dolu görünüyor, efendi.\""),
    ch: [
      { t: _t("Kılıcını çek"), main: true, fx: g => { grow(g, "cesaret", 1); if (Math.random() < 0.8) { g.court.nizam = clamp(g.court.nizam + 1, 0, 100); return _t("İkisi kaçtı, biri yere düştü. Ertesi gün subaşı görevden alındı: padişahın gezdiği sokakta eşkıya varsa, başkasının sokağında neler vardır?"); } fx.pres(g, -1); return _t("Kolundan hafif bir yara aldın. Hekimbaşı sarayda kimseye bir şey söylememeye yemin etti; ama subaşı o gece görevden alındı."); } },
      { t: _t("Keseyi at, uzaklaş"), fx: g => { g.court.nizam = clamp(g.court.nizam - 1, 0, 100); return _t("Kese yere düştü, eşkıya kaçtı. Sarayın kapısına vardığında İstanbul'un geceleri senin için başka bir şey ifade ediyordu."); } },
    ] }),
];
// tebdil hakkı: çift çıkışlarda çarşı teftişi (narh.js), teklerde yazılı olay
export const narhSirasi = g => { const A = ensureAh(g); return !!A && monthIdx(g) - A.tebdil >= 6 && A.tebN % 2 === 0; };
export function narhBasla(g) { const A = ensureAh(g); A.tebdil = monthIdx(g); A.tebN++; }
export function tebdilScene(g) {
  const A = ensureAh(g), now = monthIdx(g);
  if (now - A.tebdil < 6) return { err: _t("Sık sık kılık değiştirip çıkarsan saray fark eder. Biraz bekle.") };
  A.tebdil = now; A.tebN++;
  grow(g, "gozlem", 0.5); grow(g, "sosyal", 0.4);
  const night = g.court.nizam < 45 && Math.random() < 0.35;
  const sc = night ? TEB[4](g) : TEB[Math.floor(Math.random() * 4)](g);
  return { scene: { bg: night ? "sokakgece" : "sehir", who: [], ...sc } };
}

export function ahvalHtml(g) {
  const A = ensureAh(g); if (!A) return "";
  const r = rumors(g), now = monthIdx(g), can = now - A.kapat >= 24 && g.c.osm.unrest >= 0.12;
  const surre = g.owner.mekke === "osm" ? `<small>${esc(_t`Surre: ${A.surre} kez yollandı`)}${A.comert ? " · " + esc(_t`${A.comert} cömert`) : ""}</small>` : "";
  return `<div class="rw-pal rw-ah"><b>${esc(_t("Kahvehanelerde konuşulanlar"))}</b>${surre}${r.map(x => `<p class="ah-r">${esc(x)}</p>`).join("")}<div class="hm-mas"><button type="button" class="b s" data-rwp="tebdil:x"${now - A.tebdil >= 6 ? "" : " disabled"}>${esc(_t("Kılık değiştirip gez"))}</button><button type="button" class="b s" data-rwp="kapat:x"${can ? "" : " disabled"}>${esc(_t("Kahvehaneleri kapattır"))}</button></div></div>`;
}
