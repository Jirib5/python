// Atölyeler (2.68): yıl kilitlerinin yerine geçti. Oyuncu her sanatı istediği yıl yapabilir; sınırı takvim değil, kendi büyüttüğü atölye koyar.
//  firin (top, tüfek, silahlar) · kizak (gemi) · oda (bahriye, harita). Dört kademe; bir sanatın n. basamağı n. kademeyi ister.
//  Silahlar: fırın büyüdükçe açılan sekiz iş. Her biri bir kez yapılır, etkisi kalıcıdır (guc: teknoloji basamağı cinsinden katkı).
//  Kayıt: g.court.at = { firin, kizak, oda, sil: { id: ay } }. Eski kayıtta kademe, ulaşılmış teknolojiden çıkarılır. realm.js'ten import edilir: buradan court.js çağrılmaz.
import { _t } from "./i18n.js";

export const AT_MAX = 4;
export const ATOLYE = {
  firin: { n: () => _t("Top fırını"), buyut: () => _t("Fırını büyüt"), sim: "cekic", bedel: [0, 10, 20, 34],
    kat: [() => _t("Küçük ocak"), () => _t("Çift körüklü fırın"), () => _t("Tunç fırını"), () => _t("Büyük dökümhane")] },
  kizak: { n: () => _t("Gemi kızağı"), buyut: () => _t("Kızağı büyüt"), sim: "gemi", bedel: [0, 9, 18, 30],
    kat: [() => _t("Kıyı kızağı"), () => _t("Kadırga kızağı"), () => _t("Kapalı göz"), () => _t("Büyük havuz")] },
  oda: { n: () => _t("Harita odası"), buyut: () => _t("Harita odasını büyüt"), sim: "harita", bedel: [0, 7, 14, 24],
    kat: [() => _t("Tek masa"), () => _t("Kâtip odası"), () => _t("Pusula odası"), () => _t("Coğrafya dairesi")] },
};
export const HANGI = { top: "firin", tufek: "firin", tersane: "kizak", bahriye: "oda" };
export const SILAH = [
  { id: "yatagan", f: 1, c: 6, n: () => _t("Yatağan"), d: () => _t("Yeniçerinin kısa ve eğri kılıcı. Kara ordusu güçlenir."), guc: { tufek: 0.4 } },
  { id: "zirh", f: 1, c: 9, n: () => _t("Zırh ve miğfer"), d: () => _t("Sipahiye örme zırh, çelik miğfer. Kara ordusu güçlenir."), guc: { tufek: 0.5 } },
  { id: "sakaloz", f: 2, c: 14, n: () => _t("Şakaloz"), d: () => _t("Kale burcuna ve kayığa konan hafif top. Meydanda ve denizde işe yarar."), guc: { top: 0.3, tersane: 0.3 } },
  { id: "havan", f: 2, c: 18, n: () => _t("Havan topu"), d: () => _t("Gülleyi surun üstünden aşırır. Kuşatmalar kısalır."), guc: { top: 0.6 } },
  { id: "kolomborna", f: 3, c: 26, n: () => _t("Kolomborna"), d: () => _t("Uzun namlulu tunç top; uzağa ve doğru atar. Meydan ve kuşatma."), guc: { top: 0.8 } },
  { id: "cakmakli", f: 3, c: 28, n: () => _t("Çakmaklı tüfek"), d: () => _t("Fitil istemez, yağmurda da ateş alır. Kara ordusu çok güçlenir."), guc: { tufek: 1 } },
  { id: "sayka", f: 4, c: 40, n: () => _t("Şayka topu"), d: () => _t("Kadırganın pruvasına konan ağır top. Donanma çok güçlenir."), guc: { tersane: 1.2 } },
  { id: "ejder", f: 4, c: 48, n: () => _t("Ejder ağızlı top"), d: () => _t("Otuz öküzle çekilen dev tunç top. Sesi üç konaktan duyulur; şanın da artar."), guc: { top: 1.4 }, san: 8 },
];
export const SILAH_BY = Object.fromEntries(SILAH.map(s => [s.id, s]));
export function ensureAt(g) {
  const C = g.court; if (!C) return null; const T = C.tech || {}, A = C.at || (C.at = { sil: {} }); A.sil = A.sil || {};
  for (const k in ATOLYE) if (!A[k]) A[k] = Math.max(1, ...Object.keys(HANGI).filter(t => HANGI[t] === k).map(t => T[t] || 0)); return A;
}
export const kademe = (g, k) => (ensureAt(g) || {})[k] || 1;
// sanat kilidi: { at, lv } atölye küçükse; yoksa null
export const atolyeEksik = (g, tek) => { const k = HANGI[tek], iste = (g.court.tech[tek] || 0) + 1; return k && kademe(g, k) < iste ? { at: k, lv: iste } : null; };
export const eksikSoz = e => { const A = ATOLYE[e.at]; return _t`${A.n()} ${e.lv}. kademe olmalı`; };
export const katAd = (g, k) => ATOLYE[k].kat[kademe(g, k) - 1]();
export const silahGuc = (g, tek) => { const S = g.court && g.court.at && g.court.at.sil; let u = 0; if (S) for (const id in S) { const q = SILAH_BY[id]; if (q && q.guc[tek]) u += q.guc[tek]; } return u; };
export const silahSay = g => Object.keys((ensureAt(g) || {}).sil || {}).length;
