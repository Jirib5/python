// Huzurda soru sormak (2.68): karar vermeden önce karşındakine sorarsın, o da kendi ağzıyla cevap verir.
//  "Kim sevinir, kim darılır?" · "Sen olsan ne yapardın?" · "Hazine kaldırır mı?" · "Eskiden olmuş muydu?"
//  Cevaplar uydurma değil: kararın gerçek öngörüsünden (tahmin.js), devletin o günkü hâlinden ve yaşanmış eski olaylardan gelir.
//  Sana güvenmeyen adam lafı dolandırır; gözlemin iyiyse bunu yüzünden okursun. Her soru bir kere sorulur.
//  Kayıt: C.sorE = { eski olayın sırası: anlatıldığı ay }.
import { _t, LOC } from "./i18n.js";
import { whoName, choiceLock, scaledCost, T } from "./court.js";
import { oyunMu } from "./tahmin.js";
import { income, upkeep, monthIdx } from "./realm.js";

const DANISMAN = new Set(["valide", "hasoda", "yeniceri", "bostanci", "yahya", "ferhad", "hekim"]);
const kisi = (g, id) => g.court && g.court.p && g.court.p[id];
// Soruya kim cevap verir: konuşan bir danışmansa o, dertli bir yabancıysa sadrazam
export function soran(g, id) {
  const P = kisi(g, id); if (P && !P.sultan && P.alive !== false) return id;
  if (DANISMAN.has(id)) return id;
  const s = g.court && g.court.sadr, S = s && kisi(g, s); return S && S.alive !== false ? s : null;
}
const ay = g => monthIdx(g);
const kisa = t => { t = String(t).replace(/^(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)\s*/u, ""); const i = t.indexOf(": "); return (i > 6 ? t.slice(0, i) : t).replace(/["“”]/g, "").replace(/[.!?…]+$/, ""); };
const acik = (g, s) => (s.ch || []).filter(c => !choiceLock(g, c) && !c.cikis);
const on = c => c.__ong && !c.__ong.bos ? c.__ong : null;

// Yaşanmış olaylar: 1574'ten öncesi. [konu, söz]
const ESKI = [
  [/vergi|öşür|haraç|tahsildar|salgun|tax|tithe/i, _t("Rahmetli dedene Mısır'dan beklenenden fazla vergi gelmişti, padişahım. Sevinmedi. \"Halk ezilmiş olmasın\" diye müfettiş yolladı, fazlasını da su yollarına harcattı.")],
  [/vergi|köylü|reaya|çiftçi|göçebe|yörük|peasant|farmer|nomad/i, _t("Şahkulu ayaklandığında yıl 1511'di. Ardına düşenlerin çoğu tımarı alınmış sipahi ile vergisini ödeyemeyen köylüydü. Kılıçtan önce defter konuşsaydı belki o kan akmazdı.")],
  [/kıtlık|buğday|ekmek|zahire|ambar|famine|wheat|bread|grain/i, _t("Deden zamanında ekin tutmayınca buğdayın dışarı satılması yasak edilmişti. Tüccar homurdandı, gemiler limanda bekledi, ama İstanbul ekmeksiz kalmadı.")],
  [/ulufe|kazan|ocak|yeniçeri|bahşiş|janissar|barracks/i, _t("Fatih Han çocuk yaşta tahta çıktığında ocak Edirne'de bir tepeye yürüdü. Yarım akçe zamla indiler. O tepenin adı o günden beri Buçuktepe'dir.")],
  [/yeniçeri|ocak|asker|disiplin|janissar|soldier/i, _t("Çaldıran'dan sonra ocak Amasya'da ayaklandı, vezirlerin konağını bastı. Yavuz Han sustu, bekledi, sonra tek tek kışkırtanı buldu. Önce kim olduğunu öğrendi, sonra cezalandırdı.")],
  [/sefer|ordu|savaş|cephe|campaign|army|war\b/i, _t("Yavuz Han koca orduyu Mısır yolunda çölden geçirdi, padişahım. İki hafta bile sürmedi. Çünkü yürümeden önce su yükünü saymıştı; kılıcı sonra saydı.")],
  [/kuşatma|kalesi|kaleyi|surlar|siege|fortress|castle|walls/i, _t("Rodos beş ay dayandı. Deden sonunda kapıyı açana canını bağışladı, şövalyeler gemilerine binip gitti. Kale yıkılmadan alındı, içinde yaşayan da kaldı.")],
  [/kuşatma|topçu|toplar|topu|dökümhane|gülle|cannon|foundry|guns?\b/i, _t("Fatih Han'ın büyük topu günde birkaç kere atılabilirmiş; fazlası namluyu çatlatırmış. Ustası her atıştan sonra yağla soğuturmuş. Güç, dinlenmesini bilirse iş görür.")],
  [/donanma|gemi|kadırga|deniz|kaptan|fleet|galley|ship|sea\b/i, _t("İnebahtı'da donanma gitti, padişahım. Herkes bitti sandı. Tersane bir kış gece gündüz çalıştı, bahara yeni bir donanma indi. Ağaç bulunur; işini bilen denizciyi yetiştirmek uzun sürdü.")],
  [/donanma|gemi|ada|deniz|kaptan|fleet|island|admiral/i, _t("Malta'da iki komutan vardı, iki de ayrı fikir. Biri karayı, öbürü denizi düşündü. Yaz bitti, ada duruyordu. Bir gemide iki dümen olmaz derler ya, oradan kalmadır.")],
  [/elçi|barış|ahidname|mektup|kral|envoy|peace|treaty|king/i, _t("Nemçe elçisi dedenin kapısında yıllarca bekledi. Ne kovdular ne acele ettiler. Sonunda sekiz yıllık barışı imzalayıp gitti. Bazen en iyi cevap, bekletmektir.")],
  [/şah(?!i[nr])|iran|tebriz|acem|kızılbaş|persia|shah/i, _t("İran'la otuz yıl uğraşıldı, sonra Amasya'da bir masaya oturuldu. Yıl 1555'ti. Sınır çizildi, hacıların yolu açıldı. O imza, birkaç seferden çok iş gördü.")],
  [/ipek|tüccar|ticaret|gümrük|kervan|silk|merchant|trade|caravan/i, _t("Yavuz Han İran ipeğini yasaklamıştı, düşman kazanmasın diye. Ama Bursa'nın tezgâhları da sustu. Deden tahta çıkınca yasağı kaldırdı, tüccarın malını da geri verdi.")],
  [/yangın|ateş|tulumba|fire\b|blaze/i, _t("1569'daki yangını hatırlayan çoktur. Yeniçeri ağası hastaydı, ocak geç kaldı, mahalleler gitti. Yangında yitirilen ilk şey ev değil, vakittir.")],
  [/deprem|zelzele|yıkıl|earthquake|collaps/i, _t("1509'un zelzelesine halk hâlâ ‘küçük kıyamet’ der. Bayezid Han ülkenin dört yanından usta topladı; surlar birkaç ayda ayağa kalktı. Halk, padişahın enkaza geldiğini unutmadı.")],
  [/hasta|veba|hekim|şifahane|salgın|plague|sick|physician|hospital/i, _t("Bayezid Han Edirne'de bir şifahane yaptırdı, padişahım. Aklı yorulanı zincirle değil, su sesi ve musikiyle iyi ederler. Yabancı elçiler gelip şaşar.")],
  [/kadı(?!r|n)|dava|hüküm|adalet|suçlu|idam|judge|verdict|justice|court case|execut/i, _t("Yavuz Han hazineden yüz elli kişiyi idam ettirecekti. Müftü Zenbilli Ali Efendi huzuruna girdi, ‘Bu hüküm senin ahiretine dokunur’ dedi. Padişah öfkelendi, sonra vazgeçti. İkisi de o gün büyüdü.")],
  [/molla|ulema|medrese|hoca|kitap|müderris|scholar|school|book/i, _t("Fatih Han, Ali Kuşçu'yu Semerkant ellerinden çağırttı; yolda her konağa bin akçe verdiği söylenir. ‘Pahalı’ dediler. Bugün İstanbul'un çocukları gökyüzünü onun kitabından öğrenir.")],
  [/yapı|cami|köprü|mimar|su yolu|kemer|çeşme|mosque|bridge|architect|aqueduct|fountain/i, _t("1563'te sel, Mimar Sinan'ın yeni bitirdiği su kemerlerini yıktı. Deden sordu: ‘Yeniden yapılır mı?’ Yapıldı, hem de daha sağlam. İstanbul hâlâ o suyu içiyor.")],
  [/esnaf|narh|çarşı|terazi|fırıncı|loncalar|guild|market|scales|baker/i, _t("Bayezid Han 1502'de Bursa çarşısına bir kanun yazdırdı: ekmeğin ağırlığından ipeğin enine kadar. Esnaf önce söylendi, sonra o kâğıdı dükkânına astı. Çünkü hileciyle bir tutulmaktan kurtulmuştu.")],
  [/akçe|sikke|darphane|hazine|para|coin|mint|treasury/i, _t("Fatih Han birkaç kere akçeyi küçülttü. Hazine bir gecede doldu, çarşı bir ayda boşaldı. Elindeki akçe küçülen adam, padişahını da küçük görmeye başlar.")],
  [/rüşvet|hediye|kese|makam|bribe|gift|office/i, _t("Lütfi Paşa vezirliği bırakınca bir kitap yazdı, padişahım. İçinde der ki: rüşvet öyle bir hastalıktır ki, devlete bir girdi mi ilacı yoktur. İlk keseyi geri çeviren, bin keseyi çevirmiş olur.")],
  [/şehzade|kardeş|taht|prince|brother|throne/i, _t("Cem Sultan ömrünü yaban ellerde bitirdi. Ağabeyi Bayezid Han onu yanlarında tutanlara her yıl kese kese altın yolladı. Barışmak, belki o keselerin birinden ucuza gelirdi.")],
  [/düğün|şenlik|bayram|sünnet|sanat|nakkaş|wedding|festival|feast|artist/i, _t("Dedenin 1530'daki sünnet düğününde Matrakçı Nasuh At Meydanı'na kâğıttan iki kale kurdu, içinden askerler çıkıp dövüştü. Halk üç hafta güldü. O yılın vergisi de gülerek ödendi derler.")],
  [/macar|budin|nemçe|avusturya|viyana|hungar|austria|vienna|buda/i, _t("Deden Budin'i aldığında kale kapısında top değil, kundakta bir çocuk vardı: Macar tahtının varisi. Çocuğu annesiyle birlikte Erdel'e yolladı, bey yaptı. O bölge yıllarca sadık kaldı.")],
  [/venedik|frenk|ceneviz|fransa|galata|venice|venetian|french|france/i, _t("Fransa ile ahidnameyi ilk konuştuklarında çok kişi yüzünü buruşturdu, padişahım. Ama Fransız gemisi limana mal getirdi, Nemçe de arkasını kollamak zorunda kaldı. Dost, bazen haritada seçilir.")],
];
const eskiBul = (g, s) => { const C = g.court, K = C.sorE || {}; let en = -1, p = 1;
  ESKI.forEach(([re], i) => { if (K[i] != null && ay(g) - K[i] <= 180) return; const say = x => (String(x || "").match(new RegExp("(?<!\\p{L})(?:" + re.source + ")", "giu")) || []).length, n = say(s.t) * 3 + say(s.x); if (n > p) { p = n; en = i; } });
  return en;   // konu başlıkta geçer ya da metinde en az iki kere geçer
};

const NEDEN = {   // kararın en belirgin iyi yanına göre gerekçe
  gold: [_t("Boş hazineyle ne ordu yürür ne söz dinlenir."), _t("Önce kese dolsun, öfkenin çaresi sonra bulunur."), _t("Dolu kasa, bağırmadan sözünü geçirir.")],
  nizam: [_t("Nizam bir kere bozulursa, toplamak on yıl sürer."), _t("Herkes yerini bilirse, siz de geceleri uyursunuz."), _t("Kural herkese aynıysa kimse kapınıza dayanmaz.")],
  halk: [_t("Duası alınan padişahın ordusu eksilmez."), _t("Halk sizi severse, taşra kendi kendini bekler."), _t("Sokaktaki adam bugünü yıllarca anlatır.")],
  pres: [_t("Bunu yalnız İstanbul değil, bütün elçiler konuşur."), _t("Şan bir ordudur, padişahım; yürümeden kazanır."), _t("Adınız büyürse, işiniz küçülür.")],
  ocak: [_t("Kışla sustuğunda şehir rahat uyur."), _t("Asker sizden yana olursa, kimse sesini yükseltmez."), _t("Ocağın gönlü bugün ucuz; yarın pahalanır.")],
  ordu: [_t("Sınırda adam eksikken burada söz fazla gelir."), _t("Asker çoğalırsa komşular mektubu daha kibar yazar.")],
  asker: [_t("Karnı tok, gönlü hoş asker emri iki kere sormaz."), _t("Kılıcı tutan el küserse, kılıç da küser.")],
  reaya: [_t("Tarladaki adam rahatlarsa, ambar da hazine de rahatlar."), _t("Köylüyü yormayan, askerini aç bırakmaz."), _t("Bu yıl bıraktığınız tohum, gelecek yıl ekmek olur.")],
  esnaf: [_t("Kepenk açık kalsın yeter; gerisi kendiliğinden gelir."), _t("Çarşı güldü mü, şehir güler."), _t("Akçe çarşıda döndükçe size de uğrar.")],
  ulema: [_t("Medresenin gönlü alınırsa, minberden de iyi söz iner."), _t("Fetva bizden yana olursa, kimse itiraz edemez."), _t("Hocalar bugünü talebelerine anlatır.")],
  saray: [_t("Kendi evinizde huzur olmazsa, dışarısı hiç düzelmez."), _t("Sarayın içi size bağlandıkça, duvarların kulağı azalır."), _t("Size yakın olanlar bunu unutmaz.")],
};
const UYARI = {   // en belirgin kötü yanı
  gold: [_t("Yalnız kese hafifler, onu bilin."), _t("Bedelini hazine öder."), _t("Defterdar biraz söylenir, o kadar.")], nizam: [_t("Yalnız düzen biraz sarsılır, gözünüz üstünde olsun.")], halk: [_t("Yalnız halk homurdanır, bir de gönül alacak iş bulun.")],
  pres: [_t("Yalnız dışarıda bunu zayıflık sayan çıkar.")], ocak: [_t("Yalnız ocak bunu sevmez; ağayla konuşmayı unutmayın.")], ordu: [_t("Yalnız ordu eksilir, sınırı kollayın.")], asker: [_t("Yalnız asker bunu bir kenara yazar.")],
  reaya: [_t("Yalnız köylünün beli bükülür.")], esnaf: [_t("Yalnız çarşı yüzünü asar.")], ulema: [_t("Yalnız ulema bunu unutmaz.")], saray: [_t("Yalnız sarayda fısıltı başlar.")],
};
const YOK = [_t("Öteki yolların sonu daha karanlık."), _t("İçimden bu geçiyor; gerisi sizin bileceğiniz iş."), _t("En az pişman olacağınız yol budur."), _t("Hangisini seçseniz bir bedeli var; bununki ödenir.")];
const puan = c => { const T = on(c); return T ? [...T.iyi, ...(T.kotu || [])].reduce((t, e) => t + Math.max(-6, Math.min(6, e.v)), 0) : 0; };
const guven = (g, id) => { const P = kisi(g, id); return P && P.guv != null ? P.guv : 60; };
const sec = (L, n) => L[Math.abs(n) % L.length];

// Hazine sorusu ancak gerçekten soruysa: pahalı bir yol var ya da kasa eriyor
const bin = v => Number(v).toLocaleString(LOC === "en" ? "en-US" : "tr-TR");
const keseSor = (g, L) => { const p = Math.max(0, ...L.map(c => c.cost ? scaledCost(g, c.cost) : 0)); return p > 0 && (p > g.c.osm.gold * 0.15 || income(g, "osm") < upkeep(g, "osm")); };
// O sahnede sorulabilecekler: [{ k, q }]
export function sorular(g, s, id, sorulan = {}) {
  if (!g || !g.court || !s || s.ikna || s.golge || !soran(g, id)) return [];
  const L = acik(g, s), out = []; if (L.length < 2) return [];
  const O = L.filter(c => on(c) && !oyunMu(c));
  if (O.filter(c => [...on(c).iyi, ...(on(c).kotu || [])].some(e => e.k !== "gold")).length > 1 && !sorulan.kim) out.push({ k: "kim", q: _t("Kim sevinir?") });
  if (O.length > 1 && !sorulan["sen:" + soran(g, id)]) out.push({ k: "sen", q: _t("Sen olsan?") });
  if (!sorulan.kese && keseSor(g, L)) out.push({ k: "kese", q: _t("Hazine yeter mi?") });
  if (!sorulan.eski && (s.__eski != null ? s.__eski : (s.__eski = eskiBul(g, s))) >= 0) out.push({ k: "eski", q: _t("Eskiden oldu mu?") });
  return out.slice(0, 3);
}
// Dönen: { kim, x: söz, not: yüzünden okuduğun }
export function cevap(g, s, id, k) {
  const kim = soran(g, id), L = acik(g, s), O = L.filter(c => on(c) && !oyunMu(c)), n = ay(g) + String(s.t).length;
  if (k === "eski") { const i = s.__eski; (g.court.sorE = g.court.sorE || {})[i] = ay(g); return { kim, x: ESKI[i][1] }; }
  if (k === "kese") {
    const pahali = Math.max(...L.map(c => c.cost ? scaledCost(g, c.cost) : 0)), kasa = Math.round(g.c.osm.gold), net = Math.round(income(g, "osm") - upkeep(g, "osm")), kalir = kasa - pahali;
    const bir = kalir < 0 ? _t`En pahalı yol ${bin(pahali)} bin altın ister, padişahım. Kasada ${bin(kasa)} var. Yetmez.` : _t`En pahalı yolu seçseniz kasada ${bin(kalir)} bin altın kalır.`;
    const iki = net < 0 ? kalir > 0 && kalir / -net < 200 ? _t`Ama her ay ${-net} bin altın eksiliyoruz; o para ${Math.max(1, Math.floor(kalir / -net))} ay yeter.` : _t`Üstelik her ay ${-net} bin altın eksiliyoruz.` : pahali > 0 && net > 0 && pahali / net < 60 ? _t`Ayda ${net} bin altın artıyoruz; harcadığınız ${Math.max(1, Math.ceil(pahali / net))} ayda yerine gelir.` : "";
    return { kim, x: [bir, iki].filter(Boolean).join(" ") };
  }
  if (k === "kim") {
    const satir = O.slice(0, 3).map(c => { const T = on(c), H = [...T.iyi, ...(T.kotu || [])], ad = f => [...new Set(H.filter(f).map(e => e.ad))].slice(0, 2).join(", "), i = ad(e => e.v > 0), k = ad(e => e.v < 0), t = kisa(c.t);
      return i && k ? _t`‘${t}’ derseniz kazanan: ${i}. Kaybeden: ${k}.` : i ? _t`‘${t}’ derseniz kazanan: ${i}.` : _t`‘${t}’ derseniz kaybeden: ${k}.`; });
    return { kim, x: satir.join("\n") };
  }
  // sen olsan
  if (guven(g, kim) < 35) return { kim, x: sec([_t("Siz daha iyi bilirsiniz, padişahım. Bana söz düşmez."), _t("Ne buyurursanız doğrusu odur, padişahım."), _t("Benim fikrim neye yarar, padişahım? Siz karar verin, biz yaparız.")], n),
    not: T(g, "gozlem") >= 30 ? _t("Gözlerini kaçırıyor. Fikri var ama size güvenmiyor; önce gönlünü almalı.") : _t("Lafı dolandırıyor.") };
  const c = s.ogut && kim === g.court.sadr ? s.ogut : O.slice().sort((a, b) => puan(b) - puan(a))[0], Tn = on(c), H = Tn ? [...Tn.iyi, ...(Tn.kotu || [])] : [];
  const iyi = H.filter(e => e.v > 0 && NEDEN[e.k]).sort((a, b) => b.v - a.v)[0], kotu = H.filter(e => e.v < 0 && UYARI[e.k]).sort((a, b) => a.v - b.v)[0], t = kisa(c.t);
  return { kim, x: [_t`Ben olsam ‘${t}’ derdim.`, iyi ? sec(NEDEN[iyi.k], n) : sec(YOK, n), kotu ? sec(UYARI[kotu.k], n >> 1) : ""].filter(Boolean).join(" ") };
}
export const soranAdi = (g, id) => whoName(g, id);
export const SORU_TEST = { ESKI, eskiBul };
