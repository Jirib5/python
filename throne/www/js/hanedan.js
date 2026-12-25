// Hanedanla devam (0.80.0): padişah Aralık 1622'den önce ölürse oyun veliahtla sürer.
//  Veliaht (yoksa en büyük oğul) tahta çıkar; özellikleri şehzadeliğinde aldığı ilim, kılıç ve siyaset terbiyesinden gelir.
//  Haseki Valide olur, kardeşler Kafes'e alınır (I. Ahmed'in 1603 usulü), saltanat sayacı yeniden başlar.
//  Oyunun sonu değişmez: tarihin sayfası Aralık 1622'de kapanır; son söz hanedanın bütün padişahlarını anar.
import { _t } from "./i18n.js";
import { monthIdx, logEv, incomeBase } from "./realm.js";
import { courtFx as fx, REIGN_END, devirBasi } from "./court.js";
import { clamp } from "./util.js";

export function heirOf(g) {
  const C = g.court, H = C && C.harem; if (!H || !H.kids) return null;
  const sons = H.kids.filter(k => k.alive && k.g === "e").sort((a, b) => a.born - b.born);
  const v = C.flags && C.flags.veliaht && C.flags.veliaht !== "?" ? sons.find(k => k.name === C.flags.veliaht) : null;
  return v || (H.veliaht != null ? sons.find(k => k.id === H.veliaht) : null) || sons[0] || null;
}
export function canContinue(g) {
  const C = g.court; if (!C || !C.sehzade || C.sonu === "kanun" || C.fullReign || g.player !== "osm") return null;
  if (monthIdx(g) >= REIGN_END - 1) return null;
  return heirOf(g);
}
const T = v => clamp(Math.round(v), 5, 95);
// 1.17: yeni padişah eskisinin eksi hazinesini aynen devralmaz. Açığın bir kısmı sarraf borcuna yazılır, gerisi müsadereyle kapanır;
// çöken devlet de yeni bir cülusla nefes alır. Dönen metin cülus sahnesine eklenir.
function devral(g) {
  const C = g.court, k = g.c.osm, base = incomeBase(g, "osm"); let x = "";
  if (k.gold < 0) { C.debt = Math.max(C.debt || 0, Math.round(Math.min(-k.gold, base * 6))); k.gold = Math.round(base * 2); x = _t("Eski padişahın vezirlerinin malı müsadere edildi. Hazinenin açığı kapandı; kalanı Galata sarraflarına borç yazıldı."); }
  if (C.collapsed) { C.collapsed = 0; C.overShown = 0; }
  // yeni padişaha temiz bir başlangıç: babasının enkazı birkaç ayda onu da götürmesin
  C.nizam = Math.max(C.nizam, 48); C.disiplin = Math.max(C.disiplin || 0, 45); k.unrest = Math.min(k.unrest, 0.1); k.gold = Math.max(k.gold, Math.round(base * 3)); C.baski = {};
  return x ? "\n\n" + x : "";
}

export function continueDynasty(g, o = {}) {
  const C = g.court, H = C.harem, k = g.c.osm, heir = heirOf(g); if (!heir) return null;
  const now = monthIdx(g), old = k.ruler[0], age = Math.floor((now - heir.born) / 12);
  const mal = devral(g);
  // hanedan defteri
  if (!C.dyn) C.dyn = [];
  C.dyn.push({ n: old, from: C.culus != null ? C.culus : 1574 * 12 + 11, to: now });
  // yeni padişah
  k.ruler = [heir.name, Math.floor(heir.born / 12)];
  const I = heir.ilim || 10, K = heir.kilic || 10, S = heir.siyaset || 10;
  C.traits = { zeka: T(28 + I * 0.5), gozlem: T(28 + I * 0.3 + S * 0.2), sabir: T(38 + S * 0.2), kuvvet: T(28 + K * 0.5), dayaniklilik: T(38 + K * 0.3), binicilik: T(28 + K * 0.5), cesaret: T(28 + K * 0.5), sosyal: T(32 + S * 0.3), ikna: T(28 + S * 0.4), siyasi: T(22 + S * 0.6) };
  C.tgain = {};
  C.culus = now; devirBasi(g); C.dead = 0; C.fullReign = 0; C.hurt = null; C.vasiyet = null; C.perhiz = 0;
  C.plot = clamp((C.plot || 20) * 0.5, 0, 100);
  if (C.done) { C.done.ill = 0; }
  // harem: Haseki Valide olur; kardeşler Kafes'e; yeni padişahın Hasekisi bir süre sonra seçilir
  const brothers = H.kids.filter(x => x.alive && x.g === "e" && x !== heir);
  C.kafes = (C.kafes || []).concat(brothers.map(x => x.name));
  H.kids = H.kids.filter(x => x !== heir && !(x.g === "e"));
  if (H.haseki && H.haseki.alive) H.valide = { alive: true, nufuz: clamp(H.haseki.nufuz + 15, 0, 100), sev: 80, born: Math.floor(heir.born / 12) - 20, name: H.haseki.name };
  H.haseki = { alive: false, name: "" }; H.hasekiAt = now - 2; H.veliaht = null;
  if (C.flags) { C.flags.veliaht = null; C.flags.es = null; }
  if (o.hal) C.kafes.push(old);
  logEv(g, _t`Cülus: Sultan ${heir.name}`, o.hal ? _t`Sultan ${old} tahttan indirildi. Oğlu ${heir.name} tahta çıktı.` : _t`Sultan ${old} vefat etti. Oğlu ${heir.name} tahta çıktı.`, "saray", ["osm"]);
  const naib = age < 16;
  const x = (o.hal ? _t`Sultan ${old} Ortacami'deki ayak divanının fetvasıyla tahttan indirildi ve Kafes'e kapatıldı. Babüssaade önüne yeni taht kuruldu.` : _t`Sultan ${old} toprağa verildi. Topkapı'nın Babüssaade kapısının önüne taht kuruldu; vezirler, ulema ve ağalar sırayla el öptü.`) + "\n\n" +
    (naib ? _t`Yeni padişah ${heir.name} henüz ${age} yaşında. Valide Sultan perde arkasından devleti yönetecek; divan buna alışık değil.` : _t`Yeni padişah ${heir.name} ${age} yaşında; şehzadeliğinde aldığı terbiye artık devletin kaderi.`) +
    (brothers.length ? "\n\n" + _t`Kardeşleri boğdurulmadı: ${brothers.map(b => b.name).join(", ")} Kafes'e, harem dairesinin içindeki odalara alındı.` : "") +
    mal + "\n\n" + _t("Yeniçeriler kazanları ters çevirdi: cülus bahşişi isteniyor.");
  return { bg: "divan", t: _t`Cülus: Sultan ${heir.name}`, who: ["yeniceri", "valide"], x, ch: [
    { t: _t("Bahşişi tam ver"), cost: 50, main: true, fx: g2 => { fx.mor(g2, 0.1); g2.court.disiplin = clamp((g2.court.disiplin || 55) + 4, 0, 100); return _t("Keseler dağıtıldı. Ocak yeni padişahı \"Padişahım çok yaşa!\" sesleriyle tanıdı."); } },
    { t: _t("Yarısını ver, gerisini söz ver"), cost: 25, fx: g2 => { fx.unrest(g2, 0.04, 10); g2.court.disiplin = clamp((g2.court.disiplin || 55) - 3, 0, 100); return _t("Ağalar razı oldu, ama ortalarda homurtu var. Söz verilen akçe unutulmayacak."); } },
    { t: _t("Hazine boş, bahşiş yok"), fx: g2 => { fx.unrest(g2, 0.1, 14); fx.mor(g2, -0.15); g2.court.nizam = clamp(g2.court.nizam - 6, 0, 100); return _t("Yeniçeri vezirlerin konaklarını yağmaladı. Yeni saltanat kötü başladı."); } },
  ] };
}
// Hal' (0.82, kaos.js): padişah tahttan indirilir. Kafes'te kardeş varsa o çıkar (I. Mustafa usulü), yoksa veliaht.
// Kafes'te büyüyen şehzade devlet görmemiştir: özellikleri düşük başlar. Eski padişah Kafes'e girer.
export function depose(g) {
  const C = g.court, k = g.c.osm; if (!C || g.player !== "osm") return null;
  if (!(C.kafes && C.kafes.length)) return heirOf(g) ? continueDynasty(g, { hal: 1 }) : null;
  const now = monthIdx(g), old = k.ruler[0], nm = C.kafes.shift(); const mal = devral(g);
  if (!C.dyn) C.dyn = [];
  C.dyn.push({ n: old, from: C.culus != null ? C.culus : 1574 * 12 + 11, to: now });
  k.ruler = [nm, (k.ruler[1] || 1560) + 3];
  C.traits = { zeka: 34, gozlem: 30, sabir: 30, kuvvet: 32, dayaniklilik: 36, binicilik: 24, cesaret: 28, sosyal: 22, ikna: 24, siyasi: 18 };
  C.tgain = {}; C.culus = now; devirBasi(g); C.dead = 0; C.fullReign = 0; C.hurt = null; C.vasiyet = null; C.perhiz = 0;
  C.plot = clamp((C.plot || 20) * 0.4, 0, 100); C.kafes.push(old);
  const H = C.harem; if (H) { H.haseki = { alive: false, name: "" }; H.hasekiAt = now - 2; H.veliaht = null; }
  if (C.flags) { C.flags.veliaht = null; C.flags.es = null; }
  logEv(g, _t`Cülus: Sultan ${nm}`, _t`Sultan ${old} tahttan indirildi. Kardeşi ${nm} Kafes'ten çıkarılıp tahta oturtuldu.`, "saray", ["osm"]);
  return { bg: "divan", t: _t`Cülus: Sultan ${nm}`, who: ["yeniceri", "valide"],
    x: _t`Sultan ${old} tahttan indirildi ve Kafes'e kapatıldı. Yıllardır Kafes'te yaşayan kardeşi ${nm} gün ışığına çıkarıldı; gözleri kamaşıyor, el öpenlerin adlarını bilmiyor.` + mal + "\n\n" + _t("Devlet artık divanın ve Valide'nin elinde. Yeniçeriler cülus bahşişi bekliyor."),
    ch: [
      { t: _t("Bahşişi tam ver"), cost: 50, main: true, fx: g2 => { fx.mor(g2, 0.08); g2.court.disiplin = clamp((g2.court.disiplin || 55) + 3, 0, 100); return _t("Keseler dağıtıldı. Ocak yatıştı; ama tahtı bir kez deviren el, yolunu öğrendi."); } },
      { t: _t("Hazine boş, bahşiş yok"), fx: g2 => { fx.unrest(g2, 0.1, 14); g2.court.nizam = clamp(g2.court.nizam - 8, 0, 100); return _t("Ocak yağmaya döküldü. İstanbul bir hafta sokağa çıkamadı."); } },
    ] };
}
// son sözde hanedanın listesi
export function dynLine(g) {
  const C = g.court; if (!C || !C.dyn || !C.dyn.length) return "";
  const y = m => Math.floor(m / 12);
  const list = C.dyn.map(d => `${d.n} (${y(d.from)}–${y(d.to)})`).concat(`${g.c.osm.ruler[0]} (${y(C.culus)}–${g.y})`);
  return _t`Hanedanın bu sayfası: ${list.join(", ")}.` + (C.kafes && C.kafes.length ? " " + _t`Kafes'te yaşayan şehzadeler: ${C.kafes.join(", ")}.` : "");
}
