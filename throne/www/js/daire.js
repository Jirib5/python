// Saray daireleri (0.84): mühürlü üç daire padişahın emriyle kurulur.
//  Darphâne: akçenin ayarı (mevsim.js'teki ayar ve fiyatlarla aynı). Ayar düşükse ocak bozuk akçeyle maaşa isyan eder (1589 Beylerbeyi vakası); kalpazan avı.
//  Defterhâne: tahrir gelirleri sağlamlaştırır; iltizam bugün para getirir, reayayı yıllarca ezer.
//  Yalı Köşkü ve Bostancı Ocağı: saray güvenliği, fesat azalır, hal' teşebbüsü daha kolay bastırılır; Boğaz'da kayık gezisi.
// Durum G.court.dr; aylık işler daireMonth, panel openDaire. Gelir çarpanı C.drMul realm.js finance içinde kullanılır.
import { _t } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost, EXTRA_LOOKS, WHO_NAME } from "./court.js";
import { modal, toast } from "./ui.js";
import { ensureMev, mevsimAct } from "./mevsim.js";
import { clamp, esc } from "./util.js";

const roll = p => Math.random() < p;
EXTRA_LOOKS.darpemin = { full: true, age: 55, skin: "#d4a684", robe: "#5a4a2a", trim: "#c9a24a", inner: "#ece2cc", hat: "orfi", beard: "#8a8478", beardLen: 0.8 };
WHO_NAME.darpemin = _t("Darphâne emini");
EXTRA_LOOKS.defteremin = { full: true, age: 48, skin: "#dcae8c", robe: "#2a4a3a", trim: "#b8963a", inner: "#ece2cc", hat: "orfi", beard: "#3a2a1a", beardLen: 0.6 };
WHO_NAME.defteremin = _t("Defter emini");

export const DAIRE = {
  darphane: { n: () => _t("Darphâne"), cost: 30, mo: 6, who: "darpemin",
    d: () => _t("Darphâne-i Âmire kurulursa akçe ve sultani sarayın gözü önünde basılır. Ayar sağlam kaldıkça hazine her ay biraz kazanır."),
    od: () => _t("Ocakta gümüş eriyor, çekiçler sikke basıyor. Tağşiş hazineyi bir anda doldurur ama fiyatları hızlandırır; ayar 70'in altına düşerse ocak bozuk akçeyle maaşa razı olmaz.") },
  defter: { n: () => _t("Defterhâne"), cost: 20, mo: 4, who: "defteremin",
    d: () => _t("Defterhâne kurulursa vilayetler yeniden yazılır, gizlenen tımarlar ve kaçan vergiler ortaya çıkar."),
    od: () => _t("Raflarda vilayet vilayet tahrir defterleri. Yeni tahrir geliri kalıcı artırır; iltizam peşin para getirir ama köylüyü ezer.") },
  yali: { n: () => _t("Yalı Köşkü"), cost: 25, mo: 5, who: "bostanci",
    d: () => _t("Yalı Köşkü ve Bostancı Ocağı kurulursa saray kapıları sıkı tutulur; fesat azalır, ayaklanma günü padişahın yanında sadık bir ocak olur."),
    od: () => _t("Bostancıbaşı saray kapılarını, Boğaz kıyısını ve saltanat kayığını tutar. Fesat her ay biraz söner.") },
};
export const dr = g => { const C = g.court; if (!C.dr) C.dr = { b: {}, kal: -99, tah: null, tahN: 0, ilt: 0, iltAt: -99, kay: -99, tef: -99, riot: -99 }; return C.dr; };
// 1 açık, 0–1 arası yapım ilerleyişi, null kurulmamış
export function daireState(g) {
  if (!g.court || !g.court.dr) return {};
  const D = g.court.dr, now = monthIdx(g), o = {};
  for (const id in DAIRE) { const b = D.b[id]; if (b == null) continue; o[id] = now >= b.e ? 1 : clamp((now - b.s) / Math.max(1, b.e - b.s), 0, 0.99); }
  return o;
}
export const isOpen = (g, id) => daireState(g)[id] === 1;
const now = g => monthIdx(g);
const disip = (g, v) => { g.court.disiplin = clamp((g.court.disiplin ?? 55) + v, 0, 100); };
const nizam = (g, v) => { g.court.nizam = clamp((g.court.nizam ?? 50) + v, 0, 100); };
const adlK = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const pay = (g, v) => { const c = scaledCost(g, v); if (g.c.osm.gold < c) return false; g.c.osm.gold -= c; return true; };

// gelir çarpanı: darphânenin kazancı, tahrirler, bozuk ayar, iltizam
function mulOf(g) {
  const D = dr(g); let m = 0;
  if (isOpen(g, "darphane")) m += 0.02;
  m += Math.min(4, D.tahN) * 0.03;
  if (D.ilt > 0) m -= 0.03;
  return clamp(m, -0.15, 0.15);
}
// hal' günü bostancıların katkısı (kaos.js)
export const yaliBonus = g => (g.court && isOpen(g, "yali") ? 0.12 : 0);

export function daireMonth(g, R) {
  const C = g.court; if (!C || !C.dr) return;
  const D = C.dr, t = now(g);
  for (const id in D.b) { const b = D.b[id]; if (!b.done && t >= b.e) { b.done = 1; fx.pres(g, 3); logEv(g, DAIRE[id].n(), _t`${DAIRE[id].n()} kuruldu; mührü söküldü.`, "olay", ["osm"]); } }
  // tahrir biter
  if (D.tah && t >= D.tah.e) {
    D.tah = null; D.tahN++;
    logEv(g, _t("Tahrir tamamlandı"), _t`Defterhâne yeni tahriri bitirdi (${D.tahN}. defter). Vergiler sağlam kayda geçti.`, "olay", ["osm"]);
    if (roll(0.45)) R && R.events.push({ court: gizliTimar(g) });
  }
  if (D.ilt > 0) { D.ilt--; adlK(g, "reaya", -0.25); if (roll(0.08)) fx.unrest(g, 0.01, 4); }
  if (isOpen(g, "yali") && C.plot != null) C.plot = clamp(C.plot - 0.5, 0, 100);
  // bozuk akçeyle maaş: ocak ayaklanır
  const ay = ensureMev(g).ayar;
  if (ay < 70 && t - D.riot >= 24 && roll((70 - ay) * 0.006)) { D.riot = t; R && R.events.push({ court: beylerbeyi(g) }); }
  C.drMul = mulOf(g);
}

// ------------------------------------------------------------ sahneler
function beylerbeyi(g) {
  const M = ensureMev(g), quell = clamp(0.3 + (g.court.disiplin ?? 55) / 250 + yaliBonus(g) * 2, 0.15, 0.8);
  return {
    bg: "divan", t: _t("Bozuk akçe divanı"), who: ["yeniceri", "darpemin"],
    x: _t`Ulufe günü kullara dağıtılan akçeler eğri ve kara çıktı; akçede gümüş yüzde ${Math.round(M.ayar)}. Yeniçeriler kazanları devirip Divan'a yürüdü. Akçeyi kestiren defterdarla Rumeli beylerbeyinin başını istiyorlar.`,
    adv: [["yeniceri", _t("Ağalar sözümü dinlemiyor hünkârım. Kaşıkla verdiğin akçe bakırdan ibaret.")], ["darpemin", _t("Hazine boştu efendim; ferman böyleydi.")]],
    ch: [
      { t: _t("Başları ver"), fx: g2 => { fx.pres(g2, -8); nizam(g2, -4); disip(g2, 4); fx.unrest(g2, -0.03); return _t("İki başı Divan avlusuna attılar. Ocak dağıldı ama kullar padişahtan baş almayı öğrendi."); } },
      { t: _t("Ulufeyi sağlam akçeyle yeniden öde"), cost: 40, fx: g2 => { M.ayar = Math.min(100, M.ayar + 5); disip(g2, 6); fx.pres(g2, 2); return _t("Hazineden eski sultaniler çıktı, ulufe yeniden sayıldı. Kazanlar yerine kondu."); } },
      { t: _t("Bostancılarla kapıyı tut"), chance: quell, fx: (g2, ok) => {
        if (ok) { disip(g2, -6); fx.pres(g2, 4); return _t("Bostancılar Orta Kapı'yı tuttu; ağalar kapı önünde dağıldı. Kimse baş alamadı ama ocak kinini sakladı."); }
        fx.unrest(g2, 0.06, 10); nizam(g2, -10); fx.pres(g2, -12); return _t("Kapı kırıldı. Yeniçeriler iki başı kendileri aldı; İstanbul üç gün yağmalandı."); } },
    ],
  };
}
function gizliTimar(g) {
  return {
    bg: "divan", t: _t("Gizlenen tımarlar"), who: ["defteremin"],
    x: _t("Yeni tahrir defterinde sipahilerin yıllardır deftere yazdırmadığı köyler çıktı. Kimi bey bu köyleri kendi çiftliği gibi işletiyor."),
    adv: [["defteremin", _t("Defter yalan söylemez hünkârım. Ama sipahi de kılıcıyla yaşar.")]],
    ch: [
      { t: _t("Köyleri hassaya geçir"), fx: g2 => { fx.gold(g2, 18); adlK(g2, "asker", -6); return _t("Köyler hass-ı hümâyuna yazıldı. Hazine doldu, sipahiler surat astı."); } },
      { t: _t("Yeni tımar olarak dağıt"), fx: g2 => { adlK(g2, "asker", 6); fx.mor(g2, 0.05); return _t("Köyler genç sipahilere berat edildi. Ordu bir alay atlı kazandı."); } },
      { t: _t("Göz yum"), fx: g2 => { adlK(g2, "asker", 2); adlK(g2, "reaya", -3); return _t("Defter kapandı. Köylüler eski beylerine vergi vermeye devam etti."); } },
    ],
  };
}

// ------------------------------------------------------------ panel
function opts(g, id) {
  const D = dr(g), t = now(g), A = [];
  if (id === "darphane") {
    const M = ensureMev(g), act = k => { const r = mevsimAct(g, k); if (!r) return; if (r.err) { toast(r.err); openDaire(g, id, { onChange: onChg }); return; } again(g, id, r.text); };
    A.push({ text: _t("Akçenin ayarını düşür (tağşiş)"), danger: true, disabled: t - (M.ownTag ?? -99) < 24, reason: _t("Akçenin ayarı yakın zamanda düşürüldü. Bir daha denemek kıyamet koparır."), fn: () => act("tagsis") });
    A.push({ text: _t("Akçeyi tashih et") + " (" + scaledCost(g, 30) + ")", disabled: M.ayar >= 100 || t - (M.tasT ?? -99) < 12 || g.c.osm.gold < scaledCost(g, 30), reason: M.ayar >= 100 ? _t("Akçenin ayarı zaten tam.") : _t("Darphane hâlâ eski akçeleri topluyor. Biraz bekle."), fn: () => act("tashih") });
    const kc = t - D.kal < 12;
    A.push({ text: _t("Kalpazan avı") + " (" + scaledCost(g, 6) + ")", disabled: kc || M.ayar >= 100 || g.c.osm.gold < scaledCost(g, 6), reason: kc ? _t("Kalpazanlar daha yeni dağıtıldı.") : M.ayar >= 100 ? _t("Akçenin ayarı zaten tam.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 6)) return; D.kal = t; M.ayar = Math.min(100, M.ayar + 3); adlK(g, "esnaf", 2); again(g, id, roll(0.5)
        ? _t("Darphâne emini Galata'da bir mahzen buldu: kalıplar, kırpılmış akçe, bakır külçe. Kalpazanlar kürek mahkûmu oldu.")
        : _t("Muhtesipler çarşıda kırpık akçe kesenleri yakaladı. Esnaf terazileri yeniden mühürlendi.")); } });
  } else if (id === "defter") {
    A.push({ text: _t("Yeni tahrir başlat") + " (" + scaledCost(g, 15) + ")", main: true, disabled: !!D.tah || D.tahN >= 4 || g.c.osm.gold < scaledCost(g, 15), reason: D.tah ? _t("Kâtipler hâlâ vilayetlerde.") : D.tahN >= 4 ? _t("Bütün vilayetler yeni yazıldı.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 15)) return; D.tah = { s: t, e: t + 12 }; adlK(g, "reaya", -4); fx.unrest(g, 0.02, 6); again(g, id, _t("Kâtipler ve emirler yola çıktı. Köy köy hane, çift, değirmen sayılacak; bir yıl sürer.")); } });
    const ic = t - D.iltAt < 36;
    A.push({ text: _t("Mukataaları iltizama ver") + " (+" + scaledCost(g, 40) + ")", danger: true, disabled: ic, reason: _t("Mültezimlerin sözleşmesi daha bitmedi."),
      fn: () => { D.iltAt = t; D.ilt = 24; fx.gold(g, 40); adlK(g, "reaya", -6); adlK(g, "esnaf", 3); again(g, id, _t("Mukataalar peşin akçeyle mültezimlere satıldı. Hazine bir anda doldu; köylü iki yıl mültezimin insafına kaldı.")); } });
  } else if (id === "yali") {
    const kc = t - D.kay < 6, tc = t - D.tef < 12;
    A.push({ text: _t("Kayıkla Boğaz gezisi") + " (" + scaledCost(g, 4) + ")", main: true, disabled: kc || g.c.osm.gold < scaledCost(g, 4), reason: kc ? _t("Kayıkhâne yeni gezi için hazırlanıyor.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 4)) return; D.kay = t; fx.pres(g, 3); nizam(g, 1); again(g, id, pick([
        _t("Saltanat kayığı Kuruçeşme önünden geçerken kıyıdaki halk el salladı. Bostancıbaşı dümende, padişah köşkte."),
        _t("Rumelihisarı önünde bir balıkçı kayığına yaklaşıldı; padişah balıkçıya bir kese bağışladı. Hikâyesi bütün İstanbul'a yayıldı."),
        _t("Beykoz çayırında mola verildi; bostancılar helva pişirdi. Padişah bir gün olsun devlet işini unuttu."),
      ])); } });
    A.push({ text: _t("Bostancıbaşı'na teftiş emri") + " (" + scaledCost(g, 8) + ")", disabled: tc || g.c.osm.gold < scaledCost(g, 8), reason: tc ? _t("Bostancılar yeni teftişten döndü.") : _t("Hazine yetmiyor."),
      fn: () => { if (!pay(g, 8)) return; D.tef = t; if (g.court.plot != null) g.court.plot = clamp(g.court.plot - 12, 0, 100); fx.unrest(g, 0.01, 3); again(g, id, _t("Bostancılar geceleyin kahvehaneleri ve yalıları bastı. Fısıldayanlar sustu; birkaç ağa Bursa'ya sürüldü.")); } });
  }
  A.push({ text: _t("Kapat") });
  return A;
}
const pick = a => a[Math.floor(Math.random() * a.length)];
let onChg = null;
function again(g, id, msg) { toast(msg); onChg && onChg(); openDaire(g, id, { onChange: onChg }); }

function statusHtml(g, id) {
  const D = dr(g), t = now(g), rows = [];
  if (id === "darphane") {
    const M = ensureMev(g);
    rows.push([_t("Akçenin ayarı"), "%" + Math.round(M.ayar)]);
    rows.push([_t("Fiyatlar (1566 = 100)"), Math.round(M.fiyat * 100) + ""]);
    rows.push([_t("Hazineye etkisi"), "+2%"]);
    if (M.ayar < 70) rows.push([_t("Uyarı"), _t("Ocak bozuk akçeyle maaş almaktan bıktı.")]);
  } else if (id === "defter") {
    rows.push([_t("Biten tahrir"), D.tahN + " / 4" + "  (+" + Math.min(4, D.tahN) * 3 + "%)"]);
    if (D.tah) rows.push([_t("Süren tahrir"), _t`${D.tah.e - t} ay kaldı`]);
    if (D.ilt > 0) rows.push([_t("İltizam"), _t`${D.ilt} ay daha mültezimlerde (gelir -3%, reaya kırgın)`]);
  } else if (id === "yali") {
    rows.push([_t("Fesat"), g.court.plot != null ? Math.round(g.court.plot) + "" : "-"]);
    rows.push([_t("Hal' gününde"), _t("bastırma şansı +12%")]);
  }
  return `<p>${esc(DAIRE[id].od())}</p><table class="rwd-t">${rows.map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</table>`;
}

export function openDaire(g, id, o = {}) {
  onChg = o.onChange || null;
  const X = DAIRE[id]; if (!X || !g.court) return;
  const D = dr(g), st = daireState(g)[id];
  if (st == null) {
    const c = scaledCost(g, X.cost);
    modal(X.n(), X.d() + "\n\n" + _t`Kuruluşu ${c} bin altın, ${X.mo} ay sürer.`, [
      { text: _t("Mührü sök, daireyi kur") + " (" + c + ")", main: true, disabled: g.c.osm.gold < c, reason: _t("Hazine yetmiyor."),
        fn: () => { if (!pay(g, X.cost)) return; const t = now(g); D.b[id] = { s: t, e: t + X.mo }; logEv(g, X.n(), _t`${X.n()} için temel atıldı.`, "olay", ["osm"]); toast(_t`${X.n()} için ustalar çağrıldı.`); onChg && onChg(); } },
      { text: _t("Şimdilik kalsın") },
    ]);
    return;
  }
  if (st < 1) { modal(X.n(), X.d() + "\n\n" + _t`Yapım sürüyor: ${D.b[id].e - now(g)} ay kaldı.`, [{ text: _t("Tamam"), main: true }]); return; }
  modal(X.n(), statusHtml(g, id), opts(g, id), "", true);
}
export const DAIRE_TEST = { beylerbeyi, gizliTimar, mulOf };
