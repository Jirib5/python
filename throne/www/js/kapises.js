// Kapı ve giriş sesleri (2.69): kapıcıbaşının asası, kapı tokmağı, ipek perde, cam şişeler, zincir, yelken, buğday…
// Hepsi hesapla üretilir. doku.js listeye ekler; hangi yerin hangisini çaldığı giris.js'te yazar.
import { SR, rnd, ara, yeni, his, kip, govde } from "./tini.js";
const o = (v, k = .05) => v * (1 + (rnd() * 2 - 1) * k), L_ = (L, k = .05) => L.map(([f, a, s]) => [o(f, k), a * ara(.85, 1.15), s * ara(.9, 1.1)]);
const demir = (d, t, f, g, sn, P = [1, 2.31, 3.87, 5.6]) => { his(d, t, .004, { f: Math.min(9000, f * 3.6), q: .7, a: .22 * g, ac: .0003 }); return kip(d, t, P.map((k, i) => [f * k, .9 / (1 + i * .7), sn / (1 + i * .6)]), .42 * g, .3); };
const agac = (d, t, k = 1, g = 1) => { his(d, t, .006, { f: 2600 * k, q: .6, a: .4 * g, ac: .0003 }); return govde(d, t, L_([[150 * k, 1, .11], [268 * k, .9, .085], [455 * k, .7, .06], [810 * k, .5, .04], [1500 * k, .3, .025]]), .9 * g, 2.4); };

// ad: [kaç çeşit, gürlük, üretici]
export const KAPI_SES = {
  // gümüş başlı asanın mermere vuruşu: içeri giren padişahın ya da şehzadenin haberi
  asa: [3, .62, () => { const d = yeni(.8); his(d, 0, .005, { f: 3300, q: .7, a: .6, ac: .0002 }); kip(d, .0006, L_([[88, .8, .16], [214, .7, .12], [431, .9, .1], [905, .7, .075], [1740, .42, .05], [3060, .2, .035]], .03), .7, .6); demir(d, .001, o(2350, .03), .22, .42); return d; }],
  // demir tokmak ahşap kapıda: iki vuruş
  tokmak: [3, .55, () => { const d = yeni(1.05), a = ara(.26, .34); for (const [t, g] of [[.002, 1], [a, .72]]) { demir(d, t, o(690, .03), .5 * g, .2); agac(d, t + .002, .8, g); } return d; }],
  // ağır ipek perde ve halkaları
  perde: [3, .34, () => { const d = yeni(.95); his(d, 0, .62, { f: 1300, f2: 3100, q: .5, a: .34, ac: .16, egri: .5 }); his(d, .3, .55, { f: 2600, f2: 1100, q: .5, a: .2, ac: .12, egri: .6 }); for (let i = 0; i < 7; i++) demir(d, .05 + i * ara(.055, .08), ara(3400, 4800), ara(.05, .14), .07, [1, 1.9]); return d; }],
  // ecza rafında cam şişeler
  cam: [3, .34, () => { const d = yeni(1.1), n = 3 + rnd() * 2 | 0; for (let i = 0; i < n; i++) kip(d, .004 + i * ara(.09, .16), L_([[ara(2100, 3300), .9, .34], [ara(4600, 6100), .4, .2], [ara(7600, 9000), .2, .12]], .02), ara(.3, .6), .25); return d; }],
  // tahta kepenk: çıtalar art arda açılır, sonda tok bir vuruş
  kepenk: [3, .5, () => { const d = yeni(.85); let t = .004; for (let i = 0; i < 7; i++) { agac(d, t, ara(1.5, 2.1), ara(.22, .4)); t += .052 - i * .003; } agac(d, t + .05, .85, 1); return d; }],
  // mühür: balmumuna basılır, kâğıt kalkar
  muhur: [3, .55, () => { const d = yeni(.6); his(d, 0, .03, { f: 420, tip: "lp", q: .6, a: .8, ac: .002 }); govde(d, .001, L_([[112, 1, .13], [205, .8, .09], [390, .5, .06]]), 1, 4); his(d, .24, .2, { f: 3400, f2: 5200, q: .6, a: .12, ac: .03 }); return d; }],
  // rulo ferman açılır: uzun bir hışırtı ve küçük çıtırtılar
  ferman: [3, .4, () => { const d = yeni(1.0); his(d, 0, .8, { f: 2100, f2: 4600, q: .45, a: .3, ac: .1, egri: .45 }); for (let i = 0; i < 42; i++) his(d, .03 + Math.pow(rnd(), .8) * .78, ara(.003, .012), { f: ara(2200, 7200), q: 1, a: ara(.05, .3), ac: .0004 }); return d; }],
  // demir zincir
  zincir: [3, .42, () => { const d = yeni(1.0); let t = .004; while (t < .74) { demir(d, t, ara(1500, 3900), ara(.12, .42), ara(.04, .1), [1, 1.7, 2.9]); t += ara(.022, .075); } return d; }],
  // yelken bezi rüzgârda çırpar, halat gerilir
  yelken: [3, .5, () => { const d = yeni(1.3); for (let i = 0; i < 4; i++) his(d, .02 + i * ara(.17, .25), .19, { f: ara(380, 640), f2: ara(900, 1400), tip: "lp", q: .7, a: ara(.55, 1), ac: .018, egri: .8 }); for (let i = 0; i < 9; i++) his(d, .72 + i * .04, .016, { f: 1500 + i * 70, q: 4, a: .16, ac: .002 }); return d; }],
  // ambarda buğday akar
  tane: [3, .4, () => { const S = 1.25, d = yeni(S + .1); for (let i = 0; i < 620; i++) { const u = rnd(), t = u * S, k = Math.sin(Math.PI * Math.pow(u, .7)); his(d, t, ara(.002, .006), { f: ara(2600, 7600), q: 1.1, a: ara(.04, .3) * k, ac: .0003 }); } his(d, 0, S, { f: 3800, q: .5, a: .1, ac: .3, egri: .3 }); return d; }],
  // halıda terlik: iki yumuşak adım
  terlik: [4, .5, () => { const d = yeni(.72); for (const t of [.004, ara(.34, .4)]) { his(d, t, .085, { f: 330, tip: "lp", q: .6, a: .9, ac: .008 }); his(d, t + .03, .09, { f: 1900, q: .5, a: .07, ac: .02 }); } return d; }],
  // ocağın soluğu: körük basınca alev kabarır
  korukalev: [2, .5, () => { const d = yeni(1.5); his(d, 0, 1.2, { f: 240, f2: 760, tip: "lp", q: .7, a: 1, ac: .28, egri: .35 }); his(d, .1, .9, { f: 1500, f2: 2600, q: .5, a: .09, ac: .25, egri: .5 }); for (let i = 0; i < 26; i++) his(d, ara(.2, 1.35), ara(.002, .009), { f: ara(1400, 5200), q: .8, a: ara(.05, .32), ac: .0004 }); return d; }],
  // taşçı kalemi: üç kısa vuruş, dökülen kırıntı
  tasci: [3, .42, () => { const d = yeni(1.0); let t = .004; for (let i = 0; i < 3; i++) { demir(d, t, o(2650, .02), .42, .12); govde(d, t, L_([[620, .8, .04], [1180, .6, .03]]), .5, 1); t += ara(.2, .25); } for (let i = 0; i < 16; i++) his(d, ara(.1, .85), ara(.002, .007), { f: ara(2500, 6500), q: .9, a: ara(.03, .16), ac: .0004 }); return d; }],
  // kazma toprağa iner, kürek çakılı sıyırır
  kazma: [3, .5, () => { const d = yeni(1.15); his(d, 0, .05, { f: 620, q: .5, a: .9, ac: .001 }); govde(d, .001, L_([[94, 1, .12], [172, .8, .08], [520, .3, .03]]), .9, 5); demir(d, .001, 1500, .16, .16); his(d, .46, .42, { f: 2400, f2: 1500, q: .5, a: .32, ac: .06, egri: .5 }); for (let i = 0; i < 18; i++) his(d, ara(.5, 1), .004, { f: ara(2200, 6000), q: 1, a: ara(.05, .2), ac: .0004 }); return d; }],
  // demir bahçe kapısı
  parmaklik: [3, .42, () => { const s = .5, d = yeni(1.05); let t = .01; const f0 = ara(900, 1100); while (t < s) { const u = t / s; his(d, t, .009, { f: f0 * (1 + .55 * Math.sin(u * 2.6)), q: 7, a: .5 * Math.sin(Math.PI * u), ac: .001 }); t += .0075; } demir(d, .62, o(760, .03), .55, .32); demir(d, .69, o(1010, .03), .3, .25); return d; }],
  // usturlabın pirinç halkaları döner, saat gibi tıklar
  usturlap: [2, .36, () => { const d = yeni(1.15); for (let i = 0; i < 6; i++) kip(d, .01 + i * .085, L_([[2900, .6, .03], [5100, .4, .018]], .02), .4, .2); kip(d, .6, L_([[1318, .8, .5], [2637, .5, .4], [3960, .28, .28]], .003), .5, .4); return d; }],
};
