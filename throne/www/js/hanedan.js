// Hanedanla devam (0.80.0): padişah Aralık 1622'den önce ölürse oyun veliahtla sürer.
//  Veliaht (yoksa en büyük oğul) tahta çıkar; özellikleri şehzadeliğinde aldığı ilim, kılıç ve siyaset terbiyesinden gelir.
//  Haseki Valide olur, kardeşler Kafes'e alınır (I. Ahmed'in 1603 usulü), saltanat sayacı yeniden başlar.
//  2.34: Aralık 1622 artık son değildir. O gün son söz okunur, sonra hanedan sürer (C.sonsuz). Oğul yoksa taht hanedanın öteki kolundan bir şehzadeye geçer.
import { _t, isEN } from "./i18n.js";
import { monthIdx, logEv, incomeBase } from "./realm.js";
import { courtFx as fx, REIGN_END, devirBasi } from "./court.js";
import { clamp } from "./util.js";
import { yarSec } from "./yaradilis.js";
import { yeniValideAdi } from "./harem.js";

export function heirOf(g) {
  const C = g.court, H = C && C.harem; if (!H || !H.kids) return null;
  const sons = H.kids.filter(k => k.alive && k.g === "e").sort((a, b) => a.born - b.born);
  const v = C.flags && C.flags.veliaht && C.flags.veliaht !== "?" ? sons.find(k => k.name === C.flags.veliaht) : null;
  return v || (H.veliaht != null ? sons.find(k => k.id === H.veliaht) : null) || sons[0] || null;
}
export function canContinue(g) {
  const C = g.court; if (!C || !C.sehzade || C.sonu === "kanun" || g.player !== "osm") return null;
  return heirOf(g) || uzakKol(g);
}
// oğul yoksa: Kafes'teki ya da taşradaki en yakın şehzade. Aynı ölümde hep aynı kişi gelir.
const KOL = ["Mustafa", "Süleyman", "İbrahim", "Osman", "Mahmud", "Ahmed", "Orhan", "Selim", "Alaeddin", "Mehmed"];
function uzakKol(g) {
  const C = g.court, eski = new Set((C.dyn || []).slice(-6).map(d => yalin(d.n)).concat(yalin(g.c.osm.ruler[0]))), now = monthIdx(g), kf = (C.kafes || []).find(n => !eski.has(yalin(n)) && yalin(n) === n);
  const L = KOL.filter(n => !eski.has(n)), nm = kf || (L.length ? L : KOL)[now % (L.length || KOL.length)], z = now % 7;
  return { id: 0, uzak: 1, name: nm, g: "e", alive: true, born: now - (19 + z) * 12, ilim: 24 + z * 3, kilic: 22 + (z * 5) % 16, siyaset: 18 + (z * 3) % 14 };
}
// Hanedanda ad sırası (2.34): aynı adı taşıyan önceki padişahlar sayılır ("III. Mehmed"). Kayıtta padişahın adı bu hâliyle durur.
export const roma = n => { let s = ""; for (const [v, r] of [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (n >= v) { s += r; n -= v; } return s; };
export const siraAd = (ad, n) => n < 2 ? ad : isEN ? `${ad} ${roma(n)}` : `${roma(n)}. ${ad}`;
const yalin = n => String(n).replace(/^Sultan /, "").replace(/^[IVX]+\. | [IVX]+$/g, "");
const ONCE = { Osman: 1, Orhan: 1, Murad: 2, Bayezid: 2, Mehmed: 2, Selim: 2, "Süleyman": 1 };
const padAd = (g, ad) => siraAd(ad, (ONCE[ad] || 0) + 1 + (g.court.dyn || []).filter(d => yalin(d.n) === ad).length);
const unvansiz = n => String(n).replace(/^Sultan /, "");
const T = v => clamp(Math.round(v), 5, 95);
// 1.17: yeni padişah eskisinin eksi hazinesini aynen devralmaz. Açığın bir kısmı sarraf borcuna yazılır, gerisi müsadereyle kapanır;
// çöken devlet de yeni bir cülusla nefes alır. Dönen metin cülus sahnesine eklenir.
function devral(g) {
  const C = g.court, k = g.c.osm, base = incomeBase(g, "osm"), now0 = monthIdx(g); let x = "";
  if (k.gold < 0) { C.debt = Math.max(C.debt || 0, Math.round(Math.min(-k.gold, base * 6))); k.gold = Math.round(base * 2); x = _t("Eski padişahın vezirlerinin malına el konuldu. Hazinenin açığı kapandı; kalanı Galata sarraflarına borç yazıldı."); }
  if (C.collapsed) { C.collapsed = 0; C.overShown = 0; }
  // eski padişahın kayıp şehirlerinin yarası ve rüşvet düzeni yeni devre taşınmaz; her saltanatta bir kez olan işler yeniden açılır
  C.enSehir = Object.values(g.owner).filter(o => o === "osm").length; C.rusvet = Math.min(C.rusvet ?? 34, 40);
  C.debt = Math.min(C.debt || 0, Math.round(base * 3));
  if (C.sl) C.sl.culus = 0;   // yeni padişah kendi sikkesini bastırır
  if (C.dns && C.dns.b) C.dns.b = C.dns.b.filter(b => b[3] > 0);   // dönmüş kararlar yeni devirde yeniden sorulabilir
  C.kafT ||= {}; for (const n of C.kafes || []) C.kafT[n] ??= now0; C.kafes = (C.kafes || []).filter(n => now0 - C.kafT[n] < 420).slice(-8); for (const n in C.kafT) if (!C.kafes.includes(n)) delete C.kafT[n];   // Kafes'tekiler de ölür
  if (C.done) for (const q of ["zehir", "tutulma", "kacis", "plotT"]) delete C.done[q];
  const K = C.ks, now = monthIdx(g); if (K && K.done) for (const q in K.done) if (now - (K.last[q] ?? now) > 240) delete K.done[q];
  // yeni padişaha temiz bir başlangıç: babasının enkazı birkaç ayda onu da götürmesin
  C.nizam = Math.max(C.nizam, 48); C.disiplin = Math.max(C.disiplin || 0, 45); k.unrest = Math.min(k.unrest, 0.1); k.gold = Math.max(k.gold, Math.round(base * 3)); C.baski = {};
  const M = C.mev; if (M && M.fiyat > 1.8) { M.fiyat = 1 + (M.fiyat - 1) * 0.6; M.ayar = Math.max(M.ayar || 0, 92); x += (x ? " " : "") + _t("Yeni padişahın adına yeni akçe kesildi; çarşıda fiyatlar biraz indi."); }
  return x ? "\n\n" + x : "";
}

export function continueDynasty(g, o = {}) {
  const C = g.court, H = C.harem || (C.harem = { kids: [], done: {}, seq: 0 }), k = g.c.osm, heir = heirOf(g) || uzakKol(g);
  const now = monthIdx(g), old = unvansiz(k.ruler[0]), age = Math.floor((now - heir.born) / 12);
  const mal = devral(g);
  if (now >= REIGN_END - 1 || C.fullReign) C.sonsuz = 1;
  if (heir.uzak) C.kafes = (C.kafes || []).filter(n => n !== heir.name);
  // hanedan defteri
  if (!C.dyn) C.dyn = [];
  C.dyn.push({ n: old, from: C.culus != null ? C.culus : 1574 * 12 + 11, to: now, ...(C.yar ? { y: C.yar.id } : {}) });
  // yeni padişah
  const nm = padAd(g, heir.name); k.ruler = [nm, Math.floor(heir.born / 12)];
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
  if (H.haseki && H.haseki.name) H.eskiAd = [...(H.eskiAd || []), H.haseki.name].slice(-4);
  if (H.haseki && H.haseki.alive) H.valide = { alive: true, nufuz: clamp(H.haseki.nufuz + 15, 0, 100), sev: 80, born: Math.floor(heir.born / 12) - 20, name: H.haseki.name === _t("Haseki") ? yeniValideAdi(H) : H.haseki.name };
  else if (heir.uzak) H.valide = { alive: true, nufuz: 45, sev: 55, born: Math.floor(heir.born / 12) - 21, name: yeniValideAdi(H) };
  else if (H.valide) H.valide.alive = false;   // annesi babasından önce ölmüştü
  H.haseki = { alive: false, name: "" }; H.hasekiAt = now - 2; H.veliaht = null;
  if (C.flags) { C.flags.veliaht = null; C.flags.es = null; }
  if (o.hal) C.kafes.push(old);
  logEv(g, _t`Cülus: Sultan ${nm}`, o.hal ? _t`Sultan ${old} tahttan indirildi. Oğlu ${nm} tahta çıktı.` : heir.uzak ? _t`Sultan ${old} vefat etti. ${nm} tahta çıktı.` : _t`Sultan ${old} vefat etti. Oğlu ${nm} tahta çıktı.`, "saray", ["osm"]);
  const naib = age < 16, uzak = heir.uzak ? "\n\n" + _t`${old} ardında oğul bırakmadı. Taht hanedanın öteki kolundan ${heir.name} için boşaltıldı; yıllarca kapalı bir dairede yaşamış, kimse yüzünü tanımıyor.` : "";
  const x = (o.hal ? _t`Sultan ${old} Ortacami'deki ayak divanının fetvasıyla tahttan indirildi ve Kafes'e kapatıldı. Saadet Kapısı'nın önüne yeni taht kuruldu.` : _t`Sultan ${old} toprağa verildi. Topkapı'nın Saadet Kapısı'nın önüne taht kuruldu; vezirler, ulema ve ağalar sırayla el öptü.`) + "\n\n" +
    (naib ? _t`Yeni padişah ${nm} henüz ${age} yaşında. Valide Sultan perde arkasından devleti yönetecek; divan buna alışık değil.` : _t`Yeni padişah ${nm} ${age} yaşında; şehzadeliğinde aldığı terbiye artık devletin kaderi.`) +
    (brothers.length ? "\n\n" + _t`Kardeşleri boğdurulmadı: ${brothers.map(b => b.name).join(", ")} Kafes'e, harem dairesinin içindeki odalara alındı.` : "") +
    uzak + "\n\n" + yarSec(g)[2] + mal + "\n\n" + _t("Yeniçeriler kazanları ters çevirdi: cülus bahşişi isteniyor.");
  return { bg: "divan", t: _t`Cülus: Sultan ${nm}`, who: ["yeniceri", "valide"], x, ch: [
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
  const now = monthIdx(g), old = unvansiz(k.ruler[0]), ham = C.kafes.shift(); const mal = devral(g);
  if (!C.dyn) C.dyn = [];
  C.dyn.push({ n: old, from: C.culus != null ? C.culus : 1574 * 12 + 11, to: now, ...(C.yar ? { y: C.yar.id } : {}) });
  const nm = /^[IVX]+\.|[IVX]+$/.test(ham) ? ham : padAd(g, ham); k.ruler = [nm, g.y - clamp(g.y - (k.ruler[1] || g.y - 40) - 3, 19, 52)];
  C.traits = { zeka: 34, gozlem: 30, sabir: 30, kuvvet: 32, dayaniklilik: 36, binicilik: 24, cesaret: 28, sosyal: 22, ikna: 24, siyasi: 18 };
  C.tgain = {}; C.culus = now; devirBasi(g); C.dead = 0; C.fullReign = 0; C.hurt = null; C.vasiyet = null; C.perhiz = 0;
  C.plot = clamp((C.plot || 20) * 0.4, 0, 100); C.kafes.push(old);
  const H = C.harem; if (H) { H.haseki = { alive: false, name: "" }; H.hasekiAt = now - 2; H.veliaht = null; }
  if (C.flags) { C.flags.veliaht = null; C.flags.es = null; }
  logEv(g, _t`Cülus: Sultan ${nm}`, _t`Sultan ${old} tahttan indirildi. Kardeşi ${nm} Kafes'ten çıkarılıp tahta oturtuldu.`, "saray", ["osm"]);
  return { bg: "divan", t: _t`Cülus: Sultan ${nm}`, who: ["yeniceri", "valide"],
    x: _t`Sultan ${old} tahttan indirildi ve Kafes'e kapatıldı. Yıllardır Kafes'te yaşayan kardeşi ${nm} gün ışığına çıkarıldı; gözleri kamaşıyor, el öpenlerin adlarını bilmiyor.` + "\n\n" + yarSec(g)[2] + mal + "\n\n" + _t("Devlet artık divanın ve Valide'nin elinde. Yeniçeriler cülus bahşişi bekliyor."),
    ch: [
      { t: _t("Bahşişi tam ver"), cost: 50, main: true, fx: g2 => { fx.mor(g2, 0.08); g2.court.disiplin = clamp((g2.court.disiplin || 55) + 3, 0, 100); return _t("Keseler dağıtıldı. Ocak yatıştı; ama tahtı bir kez deviren el, yolunu öğrendi."); } },
      { t: _t("Hazine boş, bahşiş yok"), fx: g2 => { fx.unrest(g2, 0.1, 14); g2.court.nizam = clamp(g2.court.nizam - 8, 0, 100); return _t("Ocak yağmaya döküldü. İstanbul bir hafta sokağa çıkamadı."); } },
    ] };
}
// son sözde hanedanın listesi
export function dynLine(g) {
  const C = g.court; if (!C || !C.dyn || !C.dyn.length) return "";
  const y = m => Math.floor(m / 12);
  const list = C.dyn.slice(-7).map(d => `${d.n} (${y(d.from)}–${y(d.to)})`).concat(`${g.c.osm.ruler[0]} (${y(C.culus)}–${g.y})`);
  return _t`Hanedanın bu sayfası: ${list.join(", ")}.` + (C.kafes && C.kafes.length ? " " + _t`Kafes'te yaşayan şehzadeler: ${C.kafes.join(", ")}.` : "");
}
