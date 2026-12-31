// sehiran.js (2.71): şehirde o an anlatılan. sehir.js yazıyı koyarken burayı doldurur, resimler okur: yazıda ne geçiyorsa resimde de o olur.
//  an: "gelis0"… "gez5", "teftis1", "ali", "talebe", "vaaz", "haber1"… · dukkan: içine girilen dükkân (resim ona yaklaşır) · at: başladığı an (saniye)
export const SEHIR = { an: "", dukkan: "", at: 0 };
export const sehirAn = (an = "", dukkan = "") => { if (SEHIR.an === an && SEHIR.dukkan === dukkan) return; SEHIR.an = an; SEHIR.dukkan = dukkan; SEHIR.at = performance.now() / 1000; };
