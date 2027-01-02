// Taktik kartları ve komutan becerileri (2.80, 58–59). Kural burada, resmi ve sırayı meydan.js yürütür.
import { _t, yuzde } from "./i18n.js";
const y = d => `<path d="${d}" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
export const KART = {
  kos: { ad: () => _t("Kös"), ne: () => _t`Bu tur gücün +${yuzde(25)}`, ic: '<path d="M4 8h16l-3 11H7z" fill="currentColor"/><path d="M4 3l6 4M20 3l-6 4" stroke="currentColor" stroke-width="2"/>' },
  yay: { ad: () => _t("Yaylım"), ne: () => _t("Uzaktan vuran herkes ateş eder"), ic: '<path d="M2 7h13M2 12h16M2 17h13" stroke="currentColor" stroke-width="2.4"/><circle cx="20" cy="12" r="2.4" fill="currentColor"/>' },
  kan: { ad: () => _t("Kanat"), ne: () => _t("Kenardakiler 2 adım fazla yürür"), ic: y("M4 20C4 8 10 4 19 5M19 5l-5-3M19 5l-4 4") },
  ok: { ad: () => _t("Ok yağmuru"), ne: () => _t("En kalabalık düşman kümesine ok yağar"), ic: y("M6 3v13M3 13l3 4 3-4M13 2v11M10 10l3 4 3-4M19 6v12M16 15l3 4 3-4") },
  met: { ad: () => _t("Metris"), ne: () => _t`Düşmanın gelecek turu ${yuzde(35)} zayıf vurur`, ic: y("M3 19h18M4 19v-6h4v6M10 19v-9h4v9M16 19v-6h4v6") },
  pus: { ad: () => _t("Pusu"), ne: () => _t("En güçlü düşman bir tur kımıldayamaz"), ic: y("M4 4l7 7M20 4l-7 7M4 20l7-7M20 20l-7-7M12 9a3 3 0 100 6 3 3 0 000-6") },
  gul: { ad: () => _t("Gülbank"), ne: () => _t`Birliklerin gücünün ${yuzde(15)} kadarı geri gelir`, ic: y("M12 20s-8-5-8-11a4.5 4.5 0 018-2.6A4.5 4.5 0 0120 9c0 6-8 11-8 11zM12 9v6M9 12h6") },
  hum: { ad: () => _t("Humbara"), ne: () => _t("En yakın düşmana ağır darbe"), ic: '<circle cx="11" cy="14" r="7" fill="currentColor"/><path d="M15 8l3-4M18 4l3 1M18 4l0-2" stroke="currentColor" stroke-width="2"/>' },
};
export const KART_SAY = 4, KART_ILK = ["kos", "yay", "kan", "ok"];
export const BEC = {
  mey: { ad: () => _t("Yıldırım hücum"), ne: () => _t("Bütün birliklerin yeniden hamle yapar"), ic: '<path d="M13 2L4 14h6l-1 8 10-13h-7z" fill="currentColor"/>' },
  kus: { ad: () => _t("Topların gürlemesi"), ne: () => _t("En sağlam üç düşman dövülür"), ic: '<path d="M3 14l13-7 2 4-13 7z" fill="currentColor"/><circle cx="8" cy="18" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/>' },
  ted: { ad: () => _t("Sarsılmaz saf"), ne: () => _t("Birlikler toparlanır, gelecek tur az kayıp verir"), ic: '<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z" fill="currentColor"/>' },
};
const canli = (M, s) => M.B.filter(b => !b.oldu && b.s === s), yan = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= 1;
const dus = (b, n) => { n = Math.round(n); b.hp = Math.max(0, b.hp - n); if (b.hp <= 0) b.oldu = true; else if (b.hp < b.max * 0.2) b.oldu = b.kacti = true; return [b, n]; };
const ver = (b, n) => { const e = b.hp; b.hp = Math.min(b.max, Math.round(b.hp + n)); return [b, e - b.hp]; };
// kart oynanır: { vur: [[birlik, kayıp (eksi: iyileşme)]], yer: birlik } döner; null: oynanamadı
export function kartOyna(M, k) {
  const D = canli(M, 1), B = canli(M, 0);
  if (k === "ok") { const h = D.map(d => [d, D.filter(x => yan(d, x))]).sort((a, b) => b[1].length - a[1].length)[0]; return h && { vur: h[1].map(d => dus(d, d.max * (d === h[0] ? 0.2 : 0.14))), yer: h[0], ok: h[1] }; }
  if (k === "hum") { const h = D.map(d => [d, Math.min(...B.map(b => Math.abs(b.x - d.x) + Math.abs(b.y - d.y)))]).sort((a, b) => a[1] - b[1])[0]; return h && { vur: [dus(h[0], h[0].max * 0.34)], yer: h[0], pat: 1 }; }
  if (k === "met") { M.metT = M.tur; return { vur: [] }; }
  if (k === "pus") { const h = D.sort((a, b) => b.guc * b.hp - a.guc * a.hp)[0]; if (!h) return null; h.tuz = M.tur; return { vur: [], yer: h, tuz: 1 }; }
  if (k === "gul") return { vur: B.filter(b => b.hp < b.max).map(b => ver(b, b.max * 0.15)) };
  return null;
}
export function beceriOyna(M, t) {
  const D = canli(M, 1), B = canli(M, 0), g = 1 + 0.02 * ((M.kom && M.kom.sv) || 1);
  if (t === "mey") { for (const b of B) b.yaptı = false; return { vur: [] }; }
  if (t === "kus") { const L = D.sort((a, b) => b.hp - a.hp).slice(0, 3); return { vur: L.map(d => dus(d, d.max * 0.24 * g)), pat: 1 }; }
  M.metT = M.tur; return { vur: B.filter(b => b.hp < b.max).map(b => ver(b, b.max * 0.14 * g)) };
}
