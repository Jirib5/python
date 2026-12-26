// Giriş sesleri (2.69): her odanın, her saray dairesinin ve padişahlıktaki her sayfanın kendi kapısı vardır. Odan terlik ve perdeyle açılır,
// Selamlık'ta kapıcıbaşı asasını üç kez mermere vurur, ambarda buğday akar, tersanede yelken çırpar. Kısa kalır, üst üste binmez.
import { audioCore, anlik } from "./audio.js";
import { cal, isit } from "./seslendir.js";
import { nota } from "./calgi.js";

const r_ = (a, b) => a + Math.random() * (b - a), tel = (f, v, when = 0, c = "kanun", s = 1.1) => nota(c, f, s, v, when, "efekt");
const oda = (hiz = 1, v = 1, when = 0) => { cal("kilitdon", { v: .7 * v, hiz: 1.05 * hiz, when }); cal("gicirti", { v: .8 * v, hiz: r_(1, 1.2) * hiz, when: when + .1 }); cal("kapikapan", { v: .85 * v, hiz, when: when + .56 }); };
const cift = (when = 0, v = 1) => {   // iki kanatlı ağır kapı
  cal("kilitdon", { v: 1.1 * v, hiz: .85, when }); cal("gicirti", { v: .9 * v, hiz: r_(.82, .9), when: when + .2, yan: -.3 }); cal("gicirti", { v: .7 * v, hiz: r_(.74, .8), when: when + .66, yan: .3 });
  cal("kapikapan", { v: 1.05 * v, hiz: .62, when: when + 1.32 }); cal("kapikapan", { v: .55 * v, hiz: .58, when: when + 1.44, uzak: .5 }); cal("kapikapan", { v: .4 * v, hiz: .55, when: when + 1.86, uzak: .85 });
};
const adim = (ad, n, ar, v = .8, when = 0) => { for (let i = 0; i < n; i++) cal(ad, { v, when: when + i * ar, yan: i % 2 ? .15 : -.15 }); };

// ---------- şehzadenin yerleri
const YER = {
  oda() { oda(1.06, .8); cal("terlik", { v: 1, when: .85 }); cal("perde", { v: .7, when: 1.35, yan: .4 }); },                                             // kendi odan: yumuşak kapı, terlik, perde
  baba() { for (let i = 0; i < 3; i++) cal("asa", { v: i === 2 ? 1.1 : .85, when: i * .44 }); cift(1.25); },                                               // Selamlık: asa üç kez, sonra büyük kapı
  anne() { cal("perde", { v: 1.1 }); cal("terlik", { v: .7, when: .45 }); tel(440, .26, .8, "ut", 1.4); tel(659.26, .22, 1.02, "ut", 1.6); cal("cam", { v: .5, when: 1.25, yan: .5 }); },   // ipek perde, uttan iki nota, şerbet kadehi
  ders() { oda(1.12, .75); cal("page", { v: 1.1, when: .95 }); cal("kalem", { v: 1, when: 1.3, yan: .25 }); },                                             // sınıf: defter açılır, kalem yürür
  kutuphane() { oda(.9, .7); cal("ferman", { v: .8, when: .95, yan: -.3 }); cal("wood", { v: .5, hiz: .8, when: 1.7, yan: .3 }); },                        // ağır kapı, tomar, rahleye konan kitap
  yemek() { cal("kapikapan", { v: .7, hiz: 1.05 }); cal("tabak", { v: 1, when: .32, yan: -.3 }); cal("tabak", { v: .8, hiz: 1.2, when: .6, yan: .35 }); cal("pour", { v: .7, when: .85 }); },   // sofra kurulmuş
  mutfak() { cal("kapikapan", { v: .9, hiz: 1.1 }); cal("bicak", { v: .8, when: .3, yan: .35 }); cal("tabak", { v: .9, when: .75, yan: -.35 }); anlik("kaynar", 2.2, .8); anlik("ates", 2.4, .5); },   // bıçak, kap kacak, kaynayan kazan
  sifahane() { oda(1, .65); cal("cam", { v: 1.4, when: .85, yan: -.25 }); cal("havan", { v: .55, when: 1.25, yan: .35, uzak: .25 }); },                     // cam şişeler, havanda dövülen ot
  gozlemevi() { adim("adimtas", 3, .3, .75); cal("gicirti", { v: .6, hiz: 1.2, when: .95 }); cal("usturlap", { v: 1, when: 1.35 }); },                    // kule merdiveni, dönen usturlap
  karagoz() { cal("perde", { v: 1 }); cal("def", { v: .7, when: .55 }); cal("nareke", { v: .5, when: 1.1 }); },                                            // perde kurulur, def vurur
  hamam() { oda(.96, .8); cal("damla", { v: .8, when: .9, yan: -.3 }); cal("damla", { v: .6, when: 1.25, uzak: .3, yan: .4 }); anlik("kurna", 2.4, .5); },
  ahir() { cal("gicirti", { v: .8, hiz: .95 }); cal("kapikapan", { v: .8, hiz: .86, when: .56 }); cal("saman", { v: .7, when: .75, yan: .3 }); cal("soluma", { v: .85, when: 1.05, yan: -.35 }); cal("toynak", { v: .5, when: 1.5, uzak: .2 }); },
  mahzen() { cal("zincir", { v: .7 }); cal("gicirti", { v: .9, hiz: .8, when: .5 }); cal("kapikapan", { v: 1, hiz: .64, when: 1.15 }); cal("kapikapan", { v: .5, hiz: .6, when: 1.45, uzak: .7 }); cal("damla", { v: .7, when: 2, uzak: .4, yan: .4 }); },
  hazine() { cal("kilitdon", { v: 1.2, hiz: .9 }); cal("kilitdon", { v: 1.1, hiz: .85, when: .4 }); cal("gicirti", { v: .9, hiz: .76, when: .8 }); cal("clang", { v: .14, hiz: .42, when: 1.5 }); cal("kapikapan", { v: 1, hiz: .6, when: 1.5 }); cal("coin", { v: .5, when: 2, uzak: .3 }); },
  bahce() { cal("parmaklik", { v: .8 }); adim("adimcimen", 2, .3, 1, .8); cal("serce", { v: .8, when: 1.2, uzak: .2, yan: r_(-.6, .6) }); anlik("su", 2.6, .4); },   // demir kapı, ot, kuş, fıskiye
  talim() { adim("adimcimen", 3, .26, 1.5); cal("bow", { v: 1.4, when: .85, yan: -.4 }); cal("clang", { v: .8, when: 1.2, uzak: .45, yan: .5 }); },         // çayırda yay ve uzakta kılıç
  avlu() { adim("adimtas", 3, .32); cal("guvercin", { v: .8, when: .9, uzak: .2, yan: .5 }); },
  sehir() { cal("tokmak", { v: .8 }); cift(.55, .9); anlik("kalabalik", 3.4, 1); },
  sehir_carsi() { cal("kepenk", { v: .9 }); cal("cekic", { v: .45, when: .7, uzak: .4, yan: .5 }); anlik("kalabalik", 2.6, .8); },                         // kepenkler açılır
  sehir_cami() { adim("adimtas", 2, .42, .6); cal("guvercin", { v: 1, when: .55, uzak: .15, yan: -.4 }); anlik("su", 2.8, .5); },                         // avlu, şadırvan
  sehir_han() { cal("tokmak", { v: .7 }); cal("can", { v: .7, when: .6, yan: .4 }); cal("toynak", { v: .8, when: 1, yan: -.3 }); },                       // kervan çanı
};

// ---------- padişahlığın sayfaları: daha kısa, çünkü sık gezilir
const SAYFA = {
  bugun: () => { cal("asa", { v: .55 }); cal("perde", { v: .7, when: .22 }); },                                                                          // taht odası
  saray: () => { adim("adimtas", 2, .26, .7); cal("guvercin", { v: .5, when: .45, uzak: .35, yan: .4 }); },
  taraf: () => { cal("asa", { v: .8 }); cal("asa", { v: .95, when: .36 }); cal("gicirti", { v: .6, hiz: .84, when: .66 }); cal("kapikapan", { v: .7, hiz: .62, when: 1.15 }); },
  divan: () => { cal("kapikapan", { v: .8, hiz: .72 }); cal("muhur", { v: .8, when: .38 }); cal("page", { v: .7, when: .8, yan: .3 }); },                 // kubbealtı: mühür ve kâğıt
  hazine: () => { cal("kilitdon", { v: 1.1, hiz: .9 }); cal("kapikapan", { v: .6, hiz: .7, when: .3 }); cal("coin", { v: .8, when: .55 }); },
  harem: () => { cal("perde", { v: 1 }); tel(440, .22, .4, "ut"); tel(523.25, .2, .58, "ut", 1.4); },
  ocak: () => { cal("davul", { v: .55, hiz: 1.05 }); cal("clang", { v: .4, hiz: .6, when: .3, yan: .3 }); cal("davul", { v: .4, hiz: 1.12, when: .5 }); }, // kazan ve davul
  tersane: () => { cal("yelken", { v: 1 }); cal("marti", { v: .55, when: .8, uzak: .25, yan: .5 }); },
  tophane: () => { cal("korukalev", { v: 1 }); cal("zincir", { v: .55, when: .55, yan: -.35 }); },
  elci: () => { cal("toynak", { v: .8, yan: -.35 }); cal("ferman", { v: .7, when: .6 }); },
  halk: () => { cal("tokmak", { v: .7 }); anlik("kalabalik", 1.7, .9); },
  imar: () => { cal("cekic", { v: .55, uzak: .15 }); cal("wood", { v: .7, when: .12, hiz: .8 }); },
  eser: () => { cal("tasci", { v: 1.6 }); },
  kazi: () => { cal("kazma", { v: 1 }); },
  kul: () => { cal("tasci", { v: 1 }); cal("usturlap", { v: 1, when: .5 }); },
  ambar: () => { cal("tane", { v: 1 }); cal("wood", { v: .5, hiz: .7, when: 1 }); },
  arz: () => { cal("ferman", { v: 1 }); cal("muhur", { v: .5, when: .75 }); },
  eyalet: () => { cal("page", { v: 1.1 }); cal("can", { v: .5, when: .4, uzak: .3, yan: .4 }); },
  ist: () => { cal("gicirti", { v: .5, hiz: 1.15 }); cal("terlik", { v: .9, when: .42 }); },                                                             // gizli oda: kapı aralanır, sessiz adım
  enderun: () => { cal("kalem", { v: 1.1 }); cal("clang", { v: .28, when: .55, uzak: .5, yan: .5 }); },
  otag: () => { cal("yelken", { v: .7, hiz: 1.15 }); cal("kisneme", { v: .4, when: .6, uzak: .5, yan: -.4 }); },
  vaka: () => { cal("page", { v: 1.1 }); cal("kalem", { v: 1, when: .35 }); },
  gorev: () => { cal("ferman", { v: .7, hiz: 1.2 }); },
  isler: () => { cal("wood", { v: .7 }); cal("page", { v: .7, when: .15 }); },
};
let son = 0;
export function girisSes(id) { const f = YER[id]; if (!f || !audioCore()) return false; f(); return true; }
export function sayfaSes(s) { const f = SAYFA[s], t = performance.now(); if (!f || !audioCore() || t - son < 260) return false; son = t; f(); return true; }   // art arda gezince yığılmaz
export const girisYerleri = () => [Object.keys(YER), Object.keys(SAYFA)];
// kapı sesleri arka planda önceden hazırlanır; ilk girişte takılma olmaz
export const girisIsit = taht => taht ? isit("asa", "perde", "muhur", "ferman", "terlik", "tokmak", "yelken", "korukalev", "zincir", "tane", "tasci", "kazma", "usturlap", "davul", "clang", "kalem") : isit("terlik", "perde", "asa", "cam", "ferman", "parmaklik", "usturlap", "kepenk", "tokmak", "zincir", "kalem", "tabak", "damla");
