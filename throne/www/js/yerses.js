// Yer sesleri: haritada bir yere dokununca her yerin kendi küçük sesi; içeri girerken kapı sesi; sekmelerin tıkı.
// Ev ve oda kapısı tahta kapı, selamlık ve divan büyük çift kanatlı kapı, ahır sürgülü ahşap kapı, mahzen kapak.
// Seslerin kendisi tini.js ile doku.js'te hesaplanır (tahta, demir, su, kuş); burada yalnız sırası ve gürlüğü yazar.
import { audioCore, anlik } from "./audio.js";
import { cal } from "./seslendir.js";
import { nota } from "./calgi.js";

const r_ = (a, b) => a + Math.random() * (b - a), tel = (f, v, when = 0, c = "kanun", s = .9) => nota(c, f, s, v, when, "efekt");

// ---------- içeri girerken
const DOOR = {
  // tahta oda kapısı: mandal, kısa gıcırtı, kapanış
  door() { cal("kilitdon", { v: .7, hiz: 1.05 }); cal("gicirti", { v: .8, hiz: r_(1, 1.25), when: .1 }); cal("kapikapan", { v: .85, when: .56 }); },
  // büyük çift kanatlı kapı: demir halka, iki kanadın ağır gıcırtısı, gürleyen kapanış ve yankısı
  bigdoor() {
    cal("kilitdon", { v: 1.1, hiz: .85 }); cal("gicirti", { v: .9, hiz: r_(.82, .9), when: .2, yan: -.3 }); cal("gicirti", { v: .7, hiz: r_(.74, .8), when: .66, yan: .3 });
    cal("kapikapan", { v: 1.05, hiz: .62, when: 1.32 }); cal("kapikapan", { v: .55, hiz: .58, when: 1.44, uzak: .5 }); cal("kapikapan", { v: .4, hiz: .55, when: 1.86, uzak: .85 });
  },
  // sürgülü ahır kapısı, saman, burnundan soluyan at
  ahir() { cal("gicirti", { v: .8, hiz: .95 }); cal("kapikapan", { v: .8, hiz: .86, when: .56 }); cal("saman", { v: .7, when: .75, yan: .3 }); cal("soluma", { v: .85, when: 1.05, yan: -.35 }); },
  // ağır kapak, taş merdivende yankı
  mahzen() { cal("gicirti", { v: .9, hiz: .8 }); cal("kapikapan", { v: 1, hiz: .64, when: .72 }); cal("kapikapan", { v: .5, hiz: .6, when: 1, uzak: .7 }); cal("damla", { v: .7, when: 1.7, uzak: .4, yan: .4 }); },
  // ahşap kapı, içeride damlalar
  hamam() { DOOR.door(); cal("damla", { v: .8, when: .95, yan: -.3 }); cal("damla", { v: .6, when: 1.3, uzak: .3, yan: .4 }); },
  // demir kapı: iki kez dönen kilit, ağır demir
  hazine() { cal("kilitdon", { v: 1.2, hiz: .9 }); cal("kilitdon", { v: 1.1, hiz: .85, when: .4 }); cal("gicirti", { v: .9, hiz: .76, when: .8 }); cal("clang", { v: .14, hiz: .42, when: 1.5 }); cal("kapikapan", { v: 1, hiz: .6, when: 1.5 }); },
  bahce() { for (let i = 0; i < 2; i++) cal("adimcimen", { v: 1, when: i * .3, yan: i ? .15 : -.15 }); cal("serce", { v: .8, when: .55, uzak: .2, yan: r_(-.6, .6) }); },
  talim() { for (let i = 0; i < 3; i++) cal("adimcimen", { v: .85, when: i * .26, yan: i % 2 ? .15 : -.15 }); },
  avlu() { for (let i = 0; i < 3; i++) cal("adimtas", { v: .8, when: i * .32, yan: i % 2 ? .15 : -.15 }); },
  // saray kapısı açılır, dışarıdan şehrin uğultusu gelir
  sehir() { DOOR.bigdoor(); anlik("kalabalik", 3.2, 1.1, { ac_: 2 }); },
};
const ENTER = { oda: "door", ders: "door", kutuphane: "door", anne: "door", yemek: "door", mutfak: "door", sifahane: "door", gozlemevi: "door",
  baba: "bigdoor", karagoz: "door", hamam: "hamam", ahir: "ahir", mahzen: "mahzen", hazine: "hazine", bahce: "bahce", talim: "talim", avlu: "avlu", sehir: "sehir" };
// sahne açılırken: kapısı olan yerde kapı sesi döner (true), yoksa çağıran eski sayfa sesini çalar
export function enterSound(id) { const k = ENTER[id]; if (!k || !audioCore()) return false; DOOR[k](); return true; }
export const doorSound = k => { if (audioCore() && DOOR[k]) DOOR[k](); };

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
