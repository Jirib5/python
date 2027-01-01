// Birleşik krizler ve yönetim üslubu (1.00.0). Kerem Kaya'nın 100 fikrinden 93 ve 99.
//  Birleşik kriz: birkaç gösterge aynı anda eşiği aşınca tek tek olaylardan büyük, kendine özgü bir devlet krizi doğar.
//   Görmezden gelinen kriz bir yıl sonra daha ağır döner (C.kz.lv).
//  Üslup: padişahın kararları dört sayaçta birikir (sertlik, uzlaşma, imar, sefer); sayaçlar yavaşça unutulur.
//   Baskın üslup belirginleşince ona özgü fırsatlar ve dertler gelir; Divan'da padişahın "üslubu" yazılır.
// Durum G.court.kz içinde; aylık işler krizMonth, kart krizHtml; başka modüller usAdd ile sayaç besler.
import { kis } from "./meclikis.js";
import { _t, isEN } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, grow } from "./court.js";
import { esc, clamp } from "./util.js";

const roll = p => Math.random() < p;
const adlMod = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export function ensureKz(g) {
  const C = g.court; if (!C) return null;
  if (!C.kz) C.kz = { us: { sert: 0, uzlas: 0, imar: 0, sefer: 0 }, idam: C.p ? Object.values(C.p).filter(x => x.cause === "idam").length : 0, last: {}, lv: {}, next: monthIdx(g) + 6, usNext: monthIdx(g) + 18, seen: [] };
  return C.kz;
}
export function usAdd(g, k, v) { const K = ensureKz(g); if (K && K.us[k] != null) K.us[k] += v; }

export const US = {
  sert: { ic: "🗡", t: () => _t("Sert"), d: () => _t("Görevden alma, mala el koyma, idam. Paşalar korkar, rüşvet azalır; ama kimse sana doğruyu söylemez.") },
  uzlas: { ic: "🤝", t: () => _t("Uzlaşmacı"), d: () => _t("Hil'at, af, salyane. Gönüller hoş; ama yumuşak eli herkes biraz istismar eder.") },
  imar: { ic: "🕌", t: () => _t("Mimar"), d: () => _t("Camiler, su yolları, köprüler. Halk ve ulema seni sever; hazine hep inşaata akar.") },
  sefer: { ic: "⚔", t: () => isEN ? "Warrior" : _t("Gazi"), d: () => _t("Sefer üstüne sefer. Asker seni sever; köylü ve hazine yorulur.") },
};
export function usDominant(g) {
  const K = g.court && g.court.kz; if (!K) return null;
  const tot = Object.values(K.us).reduce((t, v) => t + v, 0); if (tot < 12) return null;
  const [k, v] = Object.entries(K.us).sort((a, b) => b[1] - a[1])[0];
  return v / tot >= 0.4 ? k : null;
}

// ---------- birleşik krizler: koşul, sahne
const sons = g => { const H = g.court.harem; return H && H.kids ? H.kids.filter(k => k.alive && k.g === "e").length : 0; };
const eyLow = g => { const E = g.court.ey; return E ? Object.keys(E.e).filter(id => E.e[id].k.bag < 28) : []; };
const KRIZ = {
  ekmek: {
    cond: g => { const C = g.court; return C.mev && C.mev.ambar < 5 && C.ocak && C.ocak.gecik > 0 && (C.rusvet || 0) > 38; },
    scene: (g, lv) => ({ bg: "sehir", t: _t("Ekmek ve ulufe buhranı"), ...kis(g, "buhran"),
      x: _t("Üç dert aynı anda kapıya dayandı: ambarlar boşaldı, ekmeğin narhı iki katına çıktı; yeniçerinin ulufesi gecikti; erzak ağaları buğdayı karaborsaya satıyor. Fırınların önünde yeniçeriler ve esnaf yan yana bağırıyor. Tek başına her biri savuşturulurdu; birlikte bir yangın.") + (lv ? " " + _t("Geçen sefer bu buhran savuşturulmadı; bu kez kalabalık daha büyük ve daha öfkeli.") : ""),
      ch: [
        { t: _t("Hazineyi aç: ulufe ve Mısır buğdayı birlikte"), cost: 14 + lv * 6, main: true, fx: g => { const C = g.court; C.mev.ambar += 5; C.ocak.gecik = 0; C.ocak.moral = clamp(C.ocak.moral + 15, 0, 100); fx.unrest(g, -0.05); usAdd(g, "uzlas", 3); return _t("Kapan hanlarına buğday, At Meydanı'na ulufe keseleri taşındı. Kalabalık dağıldı; hazine derin bir yara aldı."); } },
        { t: _t("Karaborsacıları as, depoları aç"), fx: g => { const C = g.court; C.mev.ambar += 3; C.rusvet = clamp(C.rusvet - 8, 0, 100); adlMod(g, "esnaf", -4); adlMod(g, "reaya", 5); usAdd(g, "sert", 4); C.kz.idam++; return _t("Üç zahire nazırı Unkapanı'nda asıldı; depolarından çıkan buğday fırınlara dağıtıldı. Ekmek ucuzladı. Ocak ise ulufesini hâlâ bekliyor."); } },
        { t: _t("Kapıları kapa, bekle"), fx: g => { fx.unrest(g, 0.08 + lv * 0.04); g.court.nizam = clamp(g.court.nizam - 6 - lv * 3, 0, 100); g.court.ocak.moral = clamp(g.court.ocak.moral - 12, 0, 100); return _t("Saray kapıları sürgülendi. Gece boyunca şehrin üç yerinde yangın çıktı; kimse söndürmeye koşmadı."); }, ign: 1 },
      ] }),
  },
  anadolu: {
    cond: g => { const C = g.court, A = C.ey && C.ey.e.anadolu; return C.cel && C.cel.g > 25 && A && A.k.duz < 38 && C.mev && C.mev.ambar < 8; },
    scene: (g, lv) => ({ bg: "divan", t: _t("Anadolu yangın yeri"), ...kis(g, "yangin"),
      x: _t("Anadolu'dan gelen arzlar birbirini tutuyor: celali bölükleri kasabaları basıyor, beylerbeyinin sekbanları kaçmış, kıtlık yüzünden köylüler tarlayı bırakıp dağa çıkıyor. Her biri ötekini büyütüyor: aç köylü celaliye katılıyor, celali yolu kesiyor, kesilen yoldan zahire gelmiyor.") + (lv ? " " + _t("Bir yıl önce de böyleydi; şimdi Bursa'nın kapılarında duman görülüyor.") : ""),
      ch: [
        { t: _t("Serdar gönder, ardından tohumluk ve vergi affı"), cost: 12 + lv * 5, main: true, fx: g => { const C = g.court; C.cel.g = Math.max(0, C.cel.g - 18); if (C.ey.e.anadolu) C.ey.e.anadolu.k.duz = clamp(C.ey.e.anadolu.k.duz + 15, 0, 100); adlMod(g, "reaya", 4); usAdd(g, "uzlas", 2); usAdd(g, "sefer", 2); return _t("Serdar kılıcıyla, kadılar tohumluk ve af fermanıyla Anadolu'ya girdi. Dağdaki köylülerin bir kısmı tarlasına döndü."); } },
        { t: _t("Kuyu kazdır: celaliye katılanı affetme"), fx: g => { const C = g.court; C.cel.g = Math.max(0, C.cel.g - 25); if (C.ey.e.anadolu) C.ey.e.anadolu.k.duz = clamp(C.ey.e.anadolu.k.duz + 8, 0, 100); adlMod(g, "reaya", -8); usAdd(g, "sert", 5); C.kz.idam += 3; return _t("Celalilerin cesetleri kuyulara dolduruldu. Yollar açıldı; ama boşalan köylere kimse dönmüyor."); } },
        { t: _t("Anadolu kendi başının çaresine baksın"), fx: g => { const C = g.court; C.cel.g = clamp(C.cel.g + 10 + lv * 5, 0, 100); C.nizam = clamp(C.nizam - 5, 0, 100); return _t("Divan başka işlere döndü. Anadolu'dan gelen ulaklar artık yalnızca yanan kasabaların adını getiriyor."); }, ign: 1 },
      ] }),
  },
  sarraf: {
    cond: g => { const C = g.court; return g.c.osm.gold < 0 && g.c.osm.wars.length > 0 && C.mev && C.mev.ayar < 88; },
    scene: (g, lv) => ({ bg: "divan", t: _t("Sarraflar kapıyı kapadı"), ...kis(g, "kapali"),
      x: _t("Hazine eksiye düştü, savaş sürüyor, akçenin ayarı bozuk. Galata sarrafları artık devlete borç vermiyor: \"Hafif akçeyle ödenen borç, borç değildir\" diyorlar. Ordunun zahiresi, tersanenin kerestesi, ocağın ulufesi aynı keseden çıkacak; kese boş.") + (lv ? " " + _t("Bu ikinci kez oluyor; sarrafların kapısı bu sefer daha sıkı kapalı.") : ""),
      ch: [
        { t: _t("Ayarı düzelt, sarraflara kefil ol"), main: true, fx: g => { const C = g.court; C.mev.ayar = clamp(C.mev.ayar + 10, 0, 100); C.mev.fiyat = Math.max(1, (C.mev.fiyat || 1) - 0.05); fx.gold(g, 18); C.debt = (C.debt || 0) + 18; adlMod(g, "esnaf", 4); usAdd(g, "uzlas", 2); return _t("Darphane tam ayar sikkeye döndü. Sarraflar kesesini açtı; faizi ağır ama ordu yemeğini yiyecek."); } },
        { t: _t("Zengin paşaların ve sarrafların malına el koy"), fx: g => { const C = g.court; fx.gold(g, 22); fx.allSad(g, -8); C.rusvet = clamp(C.rusvet - 5, 0, 100); adlMod(g, "esnaf", -8); usAdd(g, "sert", 5); return _t("El konulan malların defterleri açıldı. Hazine doldu; Galata'da sarrafların yarısı Venedik'e kaçtı, paşalar geceleri uyumuyor."); } },
        { t: _t("Barış iste: savaşı bitir"), fx: g => { fx.pres(g, -6); const foe = g.c.osm.wars[0]; if (foe) fx.rel(g, foe, 20); g.court.kz.peace = foe || null; return _t("Elçiler beyaz bayrakla yola çıktı. Divan'da \"dedelerimiz böyle barış istemezdi\" diye homurdananlar var."); } },
      ] }),
  },
  saray: {
    cond: g => { const C = g.court, H = C.harem; return (C.plot || 0) > 40 && H && H.huzur < 35 && sons(g) <= 1; },
    scene: (g, lv) => ({ bg: "divan", t: _t("Saray buhranı"), ...kis(g, "saray"),
      x: _t("Fesat koridorlarda dolaşıyor, harem huzursuz, ve tahtın ardında tek bir şehzade bile yok ya da bir tane var. Ağalar fısıldıyor: \"Padişaha bir şey olursa taht kime?\" Bu soru sorulmaya başlayınca kimin hangi kapıya gittiği belli olmaz.") + (lv ? " " + _t("Bu soru geçen yıl da soruldu; cevapsız kaldı.") : ""),
      ch: [
        { t: _t("Haremi yatıştır, Valide'yi yanına al"), cost: 8, main: true, fx: g => { const C = g.court; C.harem.huzur = clamp(C.harem.huzur + 20, 0, 100); C.plot = clamp(C.plot - 15, 0, 100); usAdd(g, "uzlas", 2); return _t("Valide Sultan'ın dairesinde uzun bir akşam geçti. Harem sustu; ağaların fısıltısı da onunla birlikte."); } },
        { t: _t("Bostancıbaşı fesatçıları yakalasın"), fx: g => { const C = g.court; C.plot = clamp(C.plot - 25, 0, 100); C.harem.huzur = clamp(C.harem.huzur - 5, 0, 100); usAdd(g, "sert", 4); C.kz.idam++; return _t("Bir gece üç ağa Bostancı Ocağı'na götürüldü; biri geri dönmedi. Saray sustu, ama korkuyla."); } },
        { t: _t("Görmezden gel"), fx: g => { g.court.plot = clamp(g.court.plot + 10 + lv * 5, 0, 100); return _t("Fısıltılar büyüdü. Has odabaşı geceleri kapının önünde uyuyor."); }, ign: 1 },
      ] }),
  },
  eyaletler: {
    cond: g => eyLow(g).length >= 2 && g.court.nizam < 38,
    scene: (g, lv) => { const L = eyLow(g), E = g.court.ey, nm = L.map(id => ({ rumeli: _t("Rumeli"), anadolu: _t("Anadolu"), budin: _t("Budin"), sam: _t("Şam"), bagdat: _t("Bağdat"), misir: _t("Mısır") })[id] || id).join(", ");
      return { bg: "divan", t: _t("Valiler başını kaldırıyor"), ...kis(g, "valiler"),
        x: _t`Merkezin düzeni zayıfladı ve aynı anda ${nm} valileri İstanbul'u dinlemez oldu. Biri yıllık vergiyi kesti, öteki kendi kadısını atadı. Birbirlerine mektup yazıyorlar; divanda "bir olurlarsa ne yaparız" diye soruluyor.`,
        ch: [
          { t: _t("Hepsine hil'at ve tatlı name"), cost: 6 + L.length * 2, main: true, fx: g => { for (const id of L) E.e[id].k.bag = clamp(E.e[id].k.bag + 15, 0, 100); usAdd(g, "uzlas", 3); return _t("Samur kürkler yola çıktı. Valiler kürkleri giydi; mektuplaşmayı bırakmadılar ama yavaşladılar."); } },
          { t: _t("En güçlüsünü görevden al, ötekilere ibret olsun"), fx: g => { const id = L.sort((a, b) => E.e[a].k.bag - E.e[b].k.bag)[0]; E.e[id].k.bag = clamp(E.e[id].k.bag + 30, 0, 100); E.e[id].v.since = monthIdx(g); E.e[id].v.nm = E.e[id].v.nm.startsWith("Kuyucu") ? "Ekmekçizade Ahmed Paşa" : "Kuyucu Murad Paşa"; E.e[id].v.sad = 80; for (const o of L) if (o !== id) E.e[o].k.bag = clamp(E.e[o].k.bag + 10, 0, 100); usAdd(g, "sert", 4); g.court.nizam = clamp(g.court.nizam + 3, 0, 100); logEv(g, _t("Vali görevden alındı"), _t("Padişah valilerin en güçlüsünü görevden aldı; yerine sert bir paşa gönderildi."), "hukumdar", ["osm"]); return _t("Görevden alma fermanı okundu; yeni vali kılıçla girdi. Öteki valiler mektuplarını yaktı."); } },
          { t: _t("Bekle"), fx: g => { for (const id of L) E.e[id].k.bag = clamp(E.e[id].k.bag - 8, 0, 100); g.court.nizam = clamp(g.court.nizam - 4, 0, 100); return _t("Divan bekledi. Valiler beklemedi."); }, ign: 1 },
        ] }; },
  },
};

// ---------- üsluba göre gelen olaylar
const USEV = {
  sert: g => ({ bg: "divan", t: _t("Korkuyla gelen itaat"), ...kis(g, "korku"),
    x: _t("Divan'da kimse sesini yükseltmiyor. Paşalar her raporu \"padişahım nasıl buyurursa\" diye bitiriyor; rüşvet azaldı, ama kötü haberler de azaldı: kimse sana kötü haber getirmek istemiyor. Kazasker, \"korku doğruyu saklar\" diye fısıldadı."),
    ch: [
      { t: _t("Doğruyu söyleyene dokunulmayacak diye ferman çıkar"), main: true, fx: g => { fx.allBond(g, { guv: 6 }); g.court.kz.us.sert *= 0.7; usAdd(g, "uzlas", 2); return _t("Ferman okundu. İlk hafta kimse inanmadı; sonra bir paşanın kâtibi eksik bir hesabı getirdi ve başı yerinde kaldı."); } },
      { t: _t("Korku iyidir; böyle devam"), fx: g => { g.court.rusvet = clamp((g.court.rusvet || 0) - 4, 0, 100); fx.allBond(g, { sev: -6 }); usAdd(g, "sert", 2); return _t("Divan sessiz, defterler temiz görünüyor. Ama defterlerin ne kadarının gerçek olduğunu artık kimse bilmiyor."); } },
    ] }),
  uzlas: g => ({ bg: "divan", t: _t("Yumuşak el"), ...kis(g, "yumusak"),
    x: _t("Padişahın affı, hil'ati ve hoşgörüsü dillerde. Ama bunu fırsat bilenler de çoğaldı: bir sancak beyi ceza yerine af diledi, bir mültezim üçüncü kez vergiyi geciktirdi, bir paşa \"padişahımız bağışlar\" diye kendi işini yaptı."),
    ch: [
      { t: _t("Bir ibret göster: mültezimin iltizamını al"), main: true, fx: g => { g.court.nizam = clamp(g.court.nizam + 4, 0, 100); usAdd(g, "sert", 3); g.court.kz.us.uzlas *= 0.8; return _t("Mültezimin defteri elinden alındı. Herkes padişahın yumuşak olduğunu, ama sınırsız olmadığını öğrendi."); } },
      { t: _t("Bağışlamak padişaha yakışır"), fx: g => { adlMod(g, "reaya", 3); g.court.nizam = clamp(g.court.nizam - 3, 0, 100); g.court.rusvet = clamp((g.court.rusvet || 0) + 2, 0, 100); usAdd(g, "uzlas", 2); return _t("Köylü seni seviyor. Paşalar da; çünkü onları kimse hesaba çekmiyor."); } },
    ] }),
  imar: g => ({ bg: "sehir", t: _t("Taş ve harç"), ...kis(g, "harc"),
    x: _t("İstanbul'un her köşesinde iskele var. Mimarbaşının çırakları taş ocaklarından, kireç ustaları Gebze'den geliyor; şehir büyüyor. Ulema ve halk memnun. Ama defterdar, hazinenin yarısının inşaata aktığını hatırlattı; ordunun kışlaları ise eskiyor."),
    ch: [
      { t: _t("Ustalar bir süre de kışlaları ve kaleleri onarsın"), main: true, fx: g => { g.court.disiplin = clamp(g.court.disiplin + 5, 0, 100); fx.mor(g, 0.05); usAdd(g, "sefer", 2); return _t("Ustalar At Meydanı kışlalarına geçti. Yeniçeriler yeni damların altında padişaha dua ediyor."); } },
      { t: _t("Bir vakıf kur: yapıların bakımı ondan ödensin"), cost: 6, fx: g => { adlMod(g, "ulema", 4); adlMod(g, "reaya", 2); fx.pres(g, 3); usAdd(g, "imar", 2); return _t("Vakfiyeye kırk dükkân, iki han ve bir değirmen yazıldı. Yapılar yüz yıl ayakta kalacak."); } },
    ] }),
  sefer: g => ({ bg: "sefer", t: _t("Sefer yorgunluğu"), ...kis(g, "yorgun"),
    x: _t("Tuğlar yine dikildi. Gaziler seni seviyor, sipahiler tımar bekliyor; ama köylerde tarlayı sürecek erkek kalmadı, yollar seferden dönen yaralılarla dolu. Kahvehanelerde \"bu yıl da mı sefer\" deniyor."),
    ch: [
      { t: _t("Bu yıl sefer yok: asker tarlasına dönsün"), main: true, fx: g => { adlMod(g, "reaya", 5); g.c.osm.mp += 6000; g.court.kz.us.sefer *= 0.6; usAdd(g, "uzlas", 2); return _t("Tımarlı sipahiler köylerine döndü. Hasat bu yıl bereketli olacak."); } },
      { t: _t("Gazilere tımar dağıt, sefer sürsün"), cost: 5, fx: g => { adlMod(g, "asker", 5); adlMod(g, "reaya", -3); fx.mor(g, 0.08); usAdd(g, "sefer", 2); grow(g, "cesaret", 0.3); return _t("Beratlar dağıtıldı. Gaziler tuğun altında yeniden toplandı; köyler biraz daha boşaldı."); } },
    ] }),
};

export function krizMonth(g, R) {
  const K = ensureKz(g); if (!K) return;
  const C = g.court, now = monthIdx(g), P = C.pad;
  // üslup sayaçları: unutulma ve sürekli işler
  for (const k in K.us) K.us[k] *= 0.985;
  if (P && P.sefer) K.us.sefer += 0.6;
  if (P && P.work && P.work.length) K.us.imar += 0.3 * P.work.length;
  const id = C.p ? Object.values(C.p).filter(x => x.cause === "idam").length : 0;
  if (id > K.idam) { K.us.sert += (id - K.idam) * 3; K.idam = id; }
  if (!R || !R.events || C.culus == null) return;
  // birleşik kriz: en çok iki yılda bir, aynı kriz dört yılda bir
  if (now >= K.next) {
    for (const k of Object.keys(KRIZ)) {
      if (now - (K.last[k] || -99) < 48 || !KRIZ[k].cond(g)) continue;
      const lv = K.lv[k] && now - K.last[k] < 60 ? K.lv[k] : 0;
      K.last[k] = now; K.next = now + 10;
      const sc = KRIZ[k].scene(g, lv);
      sc.ch = sc.ch.map(c => c.ign ? { ...c, fx: g2 => { K.lv[k] = (K.lv[k] || 0) + 1; K.last[k] = now - 36; return c.fx(g2); } } : { ...c, fx: g2 => { K.lv[k] = 0; return c.fx(g2); } });
      logEv(g, _t("Birleşik kriz"), sc.t, "olay", ["osm"]);
      R.events.push({ court: sc }); return;
    }
  }
  if (now >= K.usNext) {
    const d = usDominant(g);
    if (d) { K.usNext = now + ri(14, 22); R.events.push({ court: USEV[d](g) }); }
    else K.usNext = now + 6;
  }
}

export function krizHtml(g) {
  const K = ensureKz(g); if (!K) return "";
  const tot = Math.max(1, Object.values(K.us).reduce((t, v) => t + v, 0)), d = usDominant(g);
  const bars = Object.keys(US).map(k => `<span class="us-b${d === k ? " on" : ""}" title="${esc(US[k].d())}"><i>${US[k].ic}</i><b>${esc(US[k].t())}</b><u><s style="width:${Math.round(K.us[k] / tot * 100)}%"></s></u></span>`).join("");
  return `<div class="rw-pal us"><b>🧭 ${esc(_t("Yönetim üslubu"))}</b><small>${esc(d ? _t`Divan seni "${US[d].t()}" bir padişah olarak anıyor.` : _t("Üslubun henüz belirginleşmedi."))}</small><div class="us-bs">${bars}</div><p class="rw-tip">${esc(_t("Baskın üslubun, karşına çıkacak dertleri ve fırsatları belirler. Sayaçlar yıllar içinde yavaşça unutulur."))}</p></div>`;
}
export const _kzScenes = { KRIZ, USEV };
