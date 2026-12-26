// Yer sesleri: haritada bir yere dokununca her yerin kendi küçük sesi; içeri girerken kapı sesi; sekmelerin tıkı.
// Seslerin kendisi tini.js ile doku.js'te hesaplanır (tahta, demir, su, kuş); burada yalnız sırası ve gürlüğü yazar.
import { audioCore } from "./audio.js";
import { cal } from "./seslendir.js";
import { nota } from "./calgi.js";
import { girisSes } from "./giris.js";

const tel = (f, v, when = 0, c = "kanun", s = .9) => nota(c, f, s, v, when, "efekt");

// ---------- içeri girerken: her yerin kendi kapısı giris.js'te
export const enterSound = girisSes;
export const doorSound = k => girisSes({ door: "oda", bigdoor: "baba" }[k] || k);

// ---------- haritada yer seçilince: her yerin kendine has kısa sesi
const PICK = {
  oda: () => { cal("wood2", { v: .7, hiz: 1.3 }); cal("wood2", { v: .55, hiz: 1.24, when: .16 }); },   // kapıya iki tık
  ders: () => cal("kalem", { v: 1.25 }),                                                              // kamış kalem kâğıtta
  kutuphane: () => cal("page", { v: 1.25 }),                                                          // sayfa çevrilir
  anne: () => { tel(440, .34); tel(660, .3, .12); },                                                  // kanundan iki nota
  hamam: () => { cal("damla", { v: 1.1 }); cal("damla", { v: .6, when: .2, yan: .3 }); },
  bahce: () => cal("serce", { v: .95 }),
  baba: () => { cal("davul", { v: .5, hiz: 1.15 }); cal("davul", { v: .3, hiz: 1.2, when: .26 }); },     // hünkârın davulu
  talim: () => cal("bow", { v: 1.1 }),                                                                // yay kirişi
  mutfak: () => cal("tabak", { v: 1.2 }),
  yemek: () => cal("tabak", { v: 1, hiz: 1.15 }),
  ahir: () => cal("toynak", { v: 1.15 }),
  sifahane: () => cal("tabak", { v: 1, hiz: 1.55 }),                                                  // cam şişeler
  avlu: () => cal("adimtas", { v: 1.1 }),
  hazine: () => cal("kilitdon", { v: 1.2, hiz: .9 }),
  mahzen: () => { cal("gicirti", { v: .9 }); cal("damla", { v: .6, when: .35, uzak: .3 }); },
  gozlemevi: () => { tel(880, .3); tel(1174.66, .26, .1); },
  karagoz: () => cal("def", { v: .75 }),
  sehir: () => cal("kapikapan", { v: .9, hiz: .8 }),
};
export function pickSound(id) { const f = PICK[id]; if (!f || !audioCore()) return false; f(); return true; }

// ---------- sekmeler: her birinin kendi tıkı
const TAB = {
  saray: () => cal("wood", { v: .6, hiz: 1.05 }),
  bugun: () => { tel(587.33, .26, 0, "kanun", .7); tel(880, .24, .06, "kanun", .8); },
  gunluk: () => cal("page", { v: 1.1, hiz: 1.08 }),
  carsi: () => cal("coin", { v: .8 }),
  aile: () => { tel(392, .3, 0, "ut", .8); tel(493.88, .28, .08, "ut", .9); },
  ozellik: () => tel(293.66, .36, 0, "ut", .9),
};
export function tabSound(id) { const f = TAB[id]; if (!f || !audioCore()) return false; f(); return true; }
