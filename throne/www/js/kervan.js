// Hacı Ömer'in kervanı: on günde bir gelir, iki gün avluda kalır (10:00–17:00).
// Nadir mallar (yalnız kervanla gelir, her birinden bir tane), kervana ortaklık (bir sonraki gelişte kâr ya da zarar)
// ve kervancılardan yol haberleri.
import { _t } from "./i18n.js";
import { S, R, hooks, dayIndex, mod, isBetween, journal } from "./state.js";
import { minuteListeners, growTrait } from "./sim.js";
import { ITEM, earn, pay, akce } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { modal } from "./ui.js";

const FIRST = 8, EVERY = 10, STAY = 2, FROM = 600, TO = 1020;
const K = () => S.w.kervan ||= { stock: {}, inv: null, news: -1, seen: -1, n: 0 };
export const caravanIdx = (d = dayIndex()) => d < FIRST ? -1 : (d - FIRST) % EVERY < STAY ? Math.floor((d - FIRST) / EVERY) : -1;
export const caravanHere = () => caravanIdx() >= 0;
const nextIn = () => { const d = dayIndex(); if (d < FIRST) return FIRST - d; const k = (d - FIRST) % EVERY; return k < STAY ? 0 : EVERY - k; };
const open = () => caravanHere() && isBetween(FROM, TO);
const T = id => Math.floor(S.p.traits[id] || 0);

// her kervan altı nadir maldan üçünü getirir
const GOODS = ["misk", "venedik_ayna", "cin_fincan", "lal_yuzuk", "hint_kumas", "kemankes_oku"];
const goods = (i = caravanIdx()) => [0, 1, 2].map(k => GOODS[(i * 2 + k) % GOODS.length]);
const ROUTE = [_t("Bursa'dan, ipek yüklü"), _t("Halep'ten, Basra yoluyla Hint malı getirerek"), _t("Tebriz'den, Acem halısı ve ipekle"), _t("İzmir iskelesinden, Frenk malıyla"), _t("Kefe'den, Kırım yoluyla")];
const route = (i = caravanIdx()) => ROUTE[i % ROUTE.length];

// Yol haberleri: kervancılar ne görmüşse
const NEWS = [
  { t: _t("Bir deveci, Afyon ile Kütahya arasındaki hanlardan birinin yandığını anlatıyor. Kervanlar artık bir konak fazla yürüyor."), tr: { gozlem: .3 } },
  { t: _t("Halepli bir tüccar, Basra'ya Portekiz gemilerinin yanaştığını, baharatın pahalandığını söylüyor. \"Deniz yolu kimin elindeyse kese de onun elinde.\""), tr: { siyasi: .4 } },
  { t: _t("Kervanbaşı, Bursa'daki ipek tartısının yeniden ayarlandığını, kadının hileli kantarları kırdırdığını anlatıyor."), tr: { siyasi: .3, gozlem: .1 } },
  { t: _t("Tebrizli bir genç, Acem şahının sarayında kardeşler arasında soğukluk olduğunu fısıldıyor. Gözleri seni tartıyor: bir şehzade buna ne der?"), tr: { siyasi: .3, sabir: .1 } },
  { t: _t("Kervanın aşçısı sana Halep'te yediği bir yemeği tarif ediyor: fıstıklı, narlı, ekşili. Mutfakta Aşçıbaşı'na anlatmalısın."), tr: { sosyal: .3 } },
  { t: _t("Yaşlı bir deveci yıldızlara bakarak yol bulmayı anlatıyor: \"Çölde pusula da yalan söyler, şehzadem; Kutup Yıldızı söylemez.\""), tr: { gozlem: .3, zeka: .1 } },
];

// ---------- Bugün sarayda listesi
(hooks.dailyMore = hooks.dailyMore || []).push(() => caravanHere() && mod() < TO
  ? { id: "kervan", title: _t("Hacı Ömer'in kervanı"), place: "avlu", from: FROM, to: TO } : null);

// ---------- geliş: haber ve ortaklığın sonucu
minuteListeners.push(() => {
  if (!S || mod() !== FROM || !caravanHere()) return;
  const k = K(), i = caravanIdx();
  if (k.seen === i) return;
  k.seen = i; k.n++; k.stock = {};
  hooks.sound("chime");
  if (hooks.notice) hooks.notice(_t("Hacı Ömer'in kervanı geldi"), _t("Develer avluya çöktü: kervan ") + route(i) + _t(" geldi. İki gün avluda kalacak; nadir mallar, yol haberleri ve ortaklık hesabı onu bekliyor."), "news");
  journal(_t("Hacı Ömer'in kervanı avluya geldi."), "olay", ["kervan"]);
  settle(i);
});

// ortaklığın sonucu: kervan geri dönünce
function settle(i) {
  const k = K(), v = k.inv;
  if (!v || v.idx >= i) return;
  k.inv = null;
  const back = Math.round(v.amt * v.mul);
  if (back > 0) earn(back, _t("Kervan ortaklığı:"));
  const txt = v.mul >= 1.4 ? _t("Hacı Ömer keseyi gülerek uzatıyor: \"Bereketli bir sefer oldu, şehzadem! ") + v.amt + _t(" akçenin karşılığı ") + back + _t(" akçe.\"")
    : v.mul >= 1 ? _t("Hacı Ömer omuz silkiyor: \"Ne kâr ne zarar, şehzadem. Yol uzun, mal ucuzdu.\" ") + back + _t(" akçe geri geldi.")
    : _t("Hacı Ömer'in yüzü asık: \"Yolda bir han yandı, yükün yarısı gitti. Kervancılık budur, şehzadem.\" ") + v.amt + _t(" akçeden yalnız ") + back + _t(" akçe döndü.");
  if (hooks.notice) hooks.notice(_t("Kervan ortaklığının hesabı"), txt, v.mul >= 1 ? "good" : "bad");
  journal(_t("Kervan ortaklığı: ") + v.amt + _t(" akçe verdin, ") + back + _t(" akçe döndü."), "olay", ["kervan"]);
}

// ---------- avlu seçenekleri
sceneExtras.push((sc, place) => {
  if (place !== "avlu" || !caravanHere()) return null;
  const k = K(), i = caravanIdx();
  if (!open()) return { text: _t("Hacı Ömer'in kervanı"), disabled: true, reason: _t("Kervancılar 10:00'da yüklerini açar, 17:00'de toplar.") };
  const talked = k.news === dayIndex(), inv = k.inv;
  return [
    { text: _t("Kervanın yüklerine bak"), main: true, fn: () => wares(sc), reason: route(i) + _t(" gelen nadir mallar. Her birinden bir tane.") },
    { text: _t("Kervancılarla konuş (20 dk)"), disabled: talked, reason: talked ? _t("Bugün kervancıları dinledin.") : _t("Uzak yollardan haber."), fn: () => talk(sc) },
    { text: inv ? _t("Kervan ortaklığı: ") + inv.amt + _t(" akçe yolda") : _t("Kervana ortak ol"), disabled: !!inv && inv.idx === i, reason: inv && inv.idx === i ? _t("Paran bu kervanla yola çıkacak; hesabı bir dahaki gelişte.") : _t("Akçeni kervana koy: bir sonraki gelişte kâr ya da zarar."), fn: () => invest(sc) },
  ];
});

function wares(sc) {
  const k = K(), list = goods();
  const acts = list.map(id => {
    const it = ITEM[id], sold = k.stock[id] === caravanIdx(), poor = akce() < it.price;
    return { text: it.name + " · " + it.price + _t(" akçe"), disabled: sold || poor, reason: sold ? _t("Satıldı; bir tane getirmişti.") : poor ? _t("Kesende yeterli akçe yok.") : it.info,
      fn: () => {
        if (!pay(it.price)) return;
        k.stock[id] = caravanIdx(); S.w.inv[id] = (S.w.inv[id] || 0) + 1;
        S.w.counters.alisveris = (S.w.counters.alisveris || 0) + 1; S.w.counters.kervan_al = (S.w.counters.kervan_al || 0) + 1;
        hooks.sound("coin");
        journal(_t("Hacı Ömer'in kervanından ") + it.name + _t(" aldın (") + it.price + _t(" akçe)."), "olay", ["alisveris", "kervan"]);
        hooks.toast(it.name + _t(" heybene kondu. Hediye olarak verebilirsin."));
        R.html = {}; sc.menu();
      } };
  });
  acts.push({ text: _t("Kapat"), small: true });
  modal(_t("Hacı Ömer'in kervanı"), _t("Hacı Ömer denkleri tek tek açıyor: \"Bunlar çarşıya düşmez, şehzadem. Yolda kaç han, kaç gümrük geçti; her birinden bir tane getirdim.\""), acts);
}

async function talk(sc) {
  const k = K(); k.news = dayIndex();
  const x = NEWS[(k.n * 2 + dayIndex()) % NEWS.length];
  const r = await sc.run({ title: _t("Kervancıları dinliyorsun"), minutes: 20, kind: "sosyal", mental: 2, physical: 0, traits: { sosyal: .2 } });
  const g = {}; for (const t in x.tr) g[t] = growTrait(t, x.tr[t]);
  r.gains = r.gains || {}; for (const t in g) r.gains[t] = (r.gains[t] || 0) + g[t];
  sc.after(x.t, r);
}

function invest(sc) {
  const k = K(), i = caravanIdx();
  if (k.inv && k.inv.idx === i) return;
  // bilgi ve sağduyu riski azaltır
  const skill = (T("siyasi") + T("zeka")) / 2, good = Math.min(0.75, 0.5 + skill / 200);
  const acts = [25, 50, 100].map(a => ({ text: a + _t(" akçe koy"), disabled: akce() < a, reason: akce() < a ? _t("Kesende yeterli akçe yok.") : "", fn: () => {
    if (!pay(a)) return;
    const roll = Math.random(), mul = roll < good ? 1.4 + Math.random() * 0.4 : roll < good + 0.15 ? 1 : 0.5;
    k.inv = { amt: a, idx: i, mul, day: dayIndex() };
    hooks.sound("coin");
    journal(_t("Hacı Ömer'in kervanına ") + a + _t(" akçe koydun. Hesabı bir sonraki gelişte."), "olay", ["kervan"]);
    sc.after(_t("Hacı Ömer akçeyi sayıp deftere yazıyor, altına senin adını koyuyor: \"Kervan on gün sonra döner, şehzadem. Bereket de olur, kayıp da; ticaret böyledir.\""));
  } }));
  acts.push({ text: _t("Vazgeç"), small: true });
  modal(_t("Kervana ortak ol"), _t("Kervan bir sonraki gelişinde hesabı getirir: çoğu sefer kâr eder (yarısından fazlası), bazen ancak masrafını çıkarır, bazen de yolda yükün yarısı gider.\n\nSiyasî bilgin ve zekân ne kadar iyiyse Hacı Ömer'e o kadar doğru mal seçtirirsin. Kâr ihtimali şimdi: %") + Math.round(good * 100) + ".", acts);
}

// Bugün sekmesi ve çarşı için küçük bilgi
export const caravanInfo = () => caravanHere() ? _t("Hacı Ömer'in kervanı avluda (10:00–17:00).") : _t("Hacı Ömer'in kervanı ") + nextIn() + _t(" gün sonra gelir.");
hooks.caravanInfo = caravanInfo;
