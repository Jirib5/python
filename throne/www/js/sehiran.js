// sehiran.js (2.71): şehirde o an anlatılan. sehir.js yazıyı koyarken burayı doldurur, resimler okur: yazıda ne geçiyorsa resimde de o olur.
//  an: "gelis0"… "gez5", "teftis1", "ali", "talebe0", "vaaz1", "haber1"… · dukkan: içine girilen dükkân (resim ona yaklaşır) · at: başladığı an (saniye) · yatay: resim geniş ve basık (yatay telefon)
export const SEHIR = { an: "", dukkan: "", at: 0, yatay: false };
export const sehirAn = (an = "", dukkan = "") => { if (SEHIR.an === an && SEHIR.dukkan === dukkan) return; SEHIR.an = an; SEHIR.dukkan = dukkan; SEHIR.at = performance.now() / 1000; };
export const camiIci = () => /^(namaz|vaaz)/.test(SEHIR.an);   // namaz ve vaaz caminin içinde geçer
// Resim bir yere yavaşça yaklaşır, iş bitince geri çekilir. H: { id, x, yatay: [büyütme, bakış y'si], dikey: [...] } ya da null · fy0: sahnenin olağan dikey payı
const KAM = { k: 0, H: null, at: 0 };
export function yaklas(w, h, H, fy0, sure = 0.9) {
  SEHIR.yatay = h < w * 0.55; const an = performance.now() / 1000, dt = Math.min(0.1, an - KAM.at); KAM.at = an; if (H && KAM.H && H.id !== KAM.H.id) KAM.k = 0; if (H) KAM.H = H; KAM.k = Math.max(0, Math.min(1, KAM.k + (H ? dt : -dt) / sure)); if (!KAM.k || !KAM.H) return {};
  const D = KAM.H, k = KAM.k * KAM.k * (3 - 2 * KAM.k), [z1, y1] = h < w * 0.55 ? D.yatay : D.dikey, zoom = 1 + (z1 - 1) * k, s0 = Math.max(w / 1200, h / 800), s = s0 * zoom, c0 = (h / 2 - (h - 800 * s0) * fy0) / s0, cx = 600 + (D.x - 600) * k, cy = c0 + (y1 - c0) * k, yer = (en, bo, m) => Math.max(0, Math.min(1, (en / 2 - m * s) / (en - bo * s || -1)));
  return { zoom, fx: yer(w, 1200, cx), fy: yer(h, 800, cy) };
}
