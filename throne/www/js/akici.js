// akici.js (2.5.2): telefon çizime yetişemiyorsa resimlerin keskinliği bir kademe iner, oyun akar. Hızlı telefonda hiçbir şey değişmez.
//  Bütün tuvaller keskinliği devicePixelRatio'dan okur; sınır bu yüzden tek yerden, onun üstüne konur.
const KADEME = [2, 1.5, 1.2];
const YAVAS = 43;       // ms: saniyede 23 karenin altı. Pil tasarrufunda 30 kareye inen telefon (33 ms) yavaş sayılmaz
const PENCERE = 2000;   // ms: bu kadar sürenin yarıdan çoğu yavaş geçerse kötü pencere
const SABIR = 3;        // art arda bu kadar kötü pencere: yükleme ve sayfa kurma takılmaları sayılmasın
let k = 0, son = 0, sure = 0, agir = 0, kotu = 0;
export const yavasKademe = () => k;

const asil = Object.getOwnPropertyDescriptor(window, "devicePixelRatio");
export function kademeKoy(yeni) {
  if (!asil || !asil.get || !asil.configurable) return false;
  k = Math.max(0, Math.min(KADEME.length - 1, yeni)); const sinir = k ? KADEME[k] : Infinity;
  try { Object.defineProperty(window, "devicePixelRatio", { configurable: true, enumerable: true, set: asil.set, get: () => Math.min(sinir, asil.get.call(window)) }); } catch (e) { return false; }
  try { if (k) localStorage.setItem("empeira_akici", k + "|" + Date.now()); } catch (e) { /* kayıt kapalı */ }
  return true;
}
// yavaş telefon her açılışta baştan ölçülmesin (2.69): son bulunan kademeyle başlar, üç gün sonra yeniden denenir
export function akiciHatirla() { try { const [n, z] = (localStorage.getItem("empeira_akici") || "").split("|").map(Number); if (n && Date.now() - z < 2592e5) kademeKoy(n); } catch (e) { /* kayıt kapalı */ } }

// main.js her karede çağırır
export function kareOlc(now) {
  const d = now - son; son = now;
  if (document.hidden || d <= 0 || d > 700) { sure = agir = kotu = 0; return; }   // oyun arkadaydı
  sure += d; if (d > YAVAS) agir += d;
  if (sure < PENCERE) return;
  kotu = agir > sure * 0.55 ? kotu + 1 : 0; sure = agir = 0;
  if (kotu < SABIR) return;
  kotu = 0; if (k < KADEME.length - 1 && devicePixelRatio > KADEME[k + 1]) kademeKoy(k + 1);
}
