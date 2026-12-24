// Hikâyelerde, akşam sofrasında, çarşı teftişinde ve babanın akşam sohbetinde her şehzadenin kendi cevabı. Metinler huycevap.js'te.
// Seçenek listesi verilirken adı söylenir: sc.setChoices(kendiSoz("ferhad1", sc, [ … ])); kendi cevap listenin başına geçer (kendi.js: kendi yüzü ve lakabıyla).
// kendiEkle(ad, { Korkud: { t: düğme, r: karşılık, dk: süre, cost: akçe, yol: sonucu öteki yollardan hangisiyle aynı (sıra no; yalnız sözü ve karşılığı başka),
//   tr: özellikler, rel: [[kişi, "sevgi", n]], itb: [n, sebep], j: [günlük satırı, tür, etiketler], fx }, … })
import { _t } from "./i18n.js";
import { journal, tahtta } from "./state.js";
import { changeRel, growTrait } from "./sim.js";
import { addItibar } from "./horse.js";
import { akce, pay } from "./shop.js";
import { benKim } from "./sehzadeler.js";

const K = {};
export const kendiEkle = (ad, L) => { K[ad] = L; };
export const kendiSec = ad => (K[ad] && !tahtta() && K[ad][benKim()]) || null;
export const kendiYaz = ad => (K[ad] && K[ad][benKim()] || {}).t || "";   // yıllar sonra hatırlanan söz (padişahlıkta da)
export function kendiEtki(o) {
  for (const k in o.tr || {}) growTrait(k, o.tr[k]);
  for (const [id, d, n] of o.rel || []) changeRel(id, d, n);
  if (o.itb) addItibar(...o.itb);
  if (o.j) journal(o.j[0], o.j[1] || "olay", o.j[2]);
  if (o.fx) o.fx();
}
// karşılık konuşmaysa kısaltılmadan, bütün paragraflarıyla görünür
export const kendiSonuc = (sc, metin, r) => { sc.lastSocial = true; sc.tamSoz = 1; try { sc.after(metin, r); } finally { sc.tamSoz = 0; } };
// ek: düğme yazısının sonuna eklenen (şansı) · yap: sonucu o yerin kendi hesabıyla işleyen iş; yoksa etkisi ve karşılığı buradan verilir
export function kendiSoz(ad, sc, liste, { yap, ek = "" } = {}) {
  const o = kendiSec(ad); if (!o) return liste;
  const az = !!o.cost && akce() < o.cost;
  const fn = () => {
    if (o.cost && !pay(o.cost)) return sc.menu();
    if (yap) return yap(o);
    kendiEtki(o);
    if (o.yol == null) return kendiSonuc(sc, o.r);
    const eski = sc.after;   // öteki yolun bütün sonuçları işler, yalnız ekrana gelen söz onun olur
    sc.after = (t, r) => { sc.after = eski; kendiSonuc(sc, [o.r, ...String(t).split("\n\n").filter(p => /^(?:Öğrendin|Learned):/.test(p))].join("\n\n"), r); };
    return Promise.resolve(liste[o.yol].fn()).finally(() => { sc.after = eski; });
  };
  return [{ text: o.t + ek, kendi: benKim(), dk: o.dk, disabled: az, reason: az ? o.cost + _t(" akçen yok.") : "", fn }, ...liste];
}
