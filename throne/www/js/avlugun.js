// avlugun.js (2.71): ön avluda o günün sözü (yersoz.js, avlu) resimde de görünür.
// 0 yola hazır ulak ile arzuhalci · 1 çeşmede testi sırası, kâğıdını evirip çeviren köylü · 2 süpürülen taşlar, kapıda açılan yükler · 3 atından inip kaleme koşan ulak · 4 sıra için atışan iki arzuhalci
import { flatHorse } from "./flat.js";
import * as M from "./mimari.js";
import { person, SAHNE } from "./life.js";
import { seated } from "./oturan.js";
import { siradan } from "./atcins.js";
import { SADE_TAKIM } from "./binici.js";
import { dongu } from "./katman.js";
import { hooks } from "./state.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, koyu, acik, rs } = M, TAU = Math.PI * 2;
const boy = y => (y - 476) * 0.771, golge = (c, x, y, a, b = a * 0.16, k = 0.28) => oval(c, `rgba(30,16,8,${k})`, x, y, a, b);
const ARZ1 = { robe: "#4a4a66", inner: "#e8dcc0", sash: "#a83a2e", hat: "sarik", skin: "#cf9a70", beard: "#8a8078", beardLen: 0.8, seed: 11 }, ARZ2 = { robe: "#6a3f34", inner: "#efe3c8", sash: "#2f6a5a", hat: "sarik", skin: "#b97f55", beard: "#2a1a12", beardLen: 0.5, seed: 23 };
const KOYLU = { robe: "#8a6c46", inner: "#e4d6b4", sash: "#a8482e", hat: "keceli", hatColor: "#cdbb98", skin: "#b0764a", beard: "#4a3422", beardLen: 0.5, brow: "#2a1c12", seed: 5 };
const duran = (c, ad, x, y, g, ciz) => dongu(c, `avgun|${ad}`, 1, 0, x, y, g, z => ciz(z));

function kagit(c, x, y, w, h, a) {   // yazılı kâğıt: (x, y) ortası, a açısı
  c.save(); c.translate(x, y); c.rotate(a); cokgen(c, "#fbf2da", [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], "#b99c66", 0.8); for (let i = 0; i < 4; i++) cizgi(c, "rgba(50,32,22,.7)", 1, [-w * 0.36, -h * 0.3 + i * h * 0.17], [w * (0.36 - (i % 2) * 0.16), -h * 0.3 + i * h * 0.17]); oval(c, "rgba(40,50,96,.8)", w * 0.2, h * 0.34, w * 0.1, h * 0.06); c.restore();
}
function testi(c, x, y, h, r) {   // toprak testi: dar boyun, tek kulp
  golge(c, x + 2, y, h * 0.36, h * 0.07, 0.34); c.strokeStyle = koyu(r, 0.24); c.lineWidth = h * 0.075; c.beginPath(); c.moveTo(x + h * 0.1, y - h * 0.9); c.quadraticCurveTo(x + h * 0.42, y - h * 0.84, x + h * 0.27, y - h * 0.5); c.stroke();
  c.fillStyle = yatay(c, x - h * 0.33, x + h * 0.33, koyu(r, 0.2), [0.34, acik(r, 0.3)], [1, koyu(r, 0.42)]); c.beginPath(); c.moveTo(x - h * 0.1, y - h); c.lineTo(x + h * 0.1, y - h); c.lineTo(x + h * 0.08, y - h * 0.8); c.bezierCurveTo(x + h * 0.42, y - h * 0.66, x + h * 0.36, y - h * 0.18, x + h * 0.17, y); c.lineTo(x - h * 0.17, y); c.bezierCurveTo(x - h * 0.36, y - h * 0.18, x - h * 0.42, y - h * 0.66, x - h * 0.08, y - h * 0.8); c.closePath(); c.fill(); oval(c, koyu(r, 0.55), x, y - h, h * 0.1, h * 0.03); cizgi(c, "rgba(255,236,200,.35)", h * 0.03, [x - h * 0.26, y - h * 0.52], [x + h * 0.24, y - h * 0.52]);
}
function at(ctx, x, y, i) {   // eyerli, dizgini sarkan ulak atı
  const s = 1.88 * (y - 476) / 2.36; duran(ctx, `at${i}|${Math.round(s)}`, x, y, [s * 0.8, s * 1.3, s * 0.95, s * 0.14], z => { flatHorse(z, 0, 0, s, 3.1, { ...siradan(i), tack: SADE_TAKIM, dir: 1 }); });
}
const ulak = () => ({ ...(hooks.kucuk ? hooks.kucuk("ulak") : { robe: "#7a4a22", hat: "kulah" }), yan: null });
function canta(c, x, y, s, d) {   // çapraz asılı deri evrak çantası
  cizgi(c, "#4a2a14", s * 0.02, [x - d * s * 0.09, y - s * 0.76], [x + d * s * 0.1, y - s * 0.47]); kut(c, dusey(c, y - s * 0.49, y - s * 0.34, "#a8703a", "#6a3f1c"), x + (d > 0 ? s * 0.03 : -s * 0.17), y - s * 0.49, s * 0.14, s * 0.14); cokgen(c, "#7a4a22", [[x + (d > 0 ? s * 0.03 : -s * 0.17), y - s * 0.49], [x + (d > 0 ? s * 0.17 : -s * 0.03), y - s * 0.49], [x + (d > 0 ? s * 0.1 : -s * 0.1), y - s * 0.41]]); oval(c, "#e0b85c", x + (d > 0 ? s * 0.1 : -s * 0.1), y - s * 0.415, s * 0.012);
}
const DUR = { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] };

// Dönüş: true ise kapı önündeki iki tüccar yerine o günün kişileri konuşur; söz balonunun yerleri `c.sozYeri`'nde
export function avluGun(c, g, say) {
  const { ctx, t } = c, bos = SAHNE.bos;
  if (g === 0) {
    at(ctx, 516, 664, 3); if (!bos) { const y = 668, s = boy(y), x = 652; person(ctx, x, y, s, { ...ulak(), act: "stand", t, dir: -1, seed: 7, armTo: [0.24, -0.64], backTo: [-0.03, -0.5] }); canta(ctx, x, y, s, 1); cizgi(ctx, "#4a2a14", 1.8, [x - s * 0.25, y - s * 0.64], [628, 578]); }
    // arzuhalci: hasırında rahlesi, karşısında derdini anlatan köylü
    duran(ctx, "hasir", 892, 706, [70, 24, 80, 24], z => { cokgen(z, "#c9a866", [[-52, -14], [58, -14], [66, 14], [-58, 14]], "#8a6a36", 1); for (let i = 0; i < 8; i++) cizgi(z, i % 2 ? "#a8482e" : "rgba(120,86,40,.5)", 2, [-50 + i * 14.4, -13], [-56 + i * 16, 13]); });
    if (bos) { M.rahle(ctx, 890, 722, 76, { renk: "#7a4826" }); return true; }
    const y = 706, s = boy(y) * 0.82; seated(ctx, 892, y, s, { ...ARZ1, t, dir: 1, pose: "read", say: say === 0, talk: true, tut: [[-0.13, -0.2], [0.13, -0.24 + Math.sin(t * 6) * 0.006], "rest", "fist"], cushion: false }); M.rahle(ctx, 890, 722, 76, { renk: "#7a4826" }); cizgi(ctx, "#5a3418", 2, [892 + s * 0.15, y - s * 0.36], [892 + s * 0.1, y - s * 0.16]);
    person(ctx, 978, 704, boy(704), { ...KOYLU, ...DUR, act: "stand", t, dir: -1, say: say === 1, talk: true, kilik: "aba" }); c.sozYeri = [[892, y - s * 1.02], [978, 704 - boy(704) * 1.12]]; return true;
  }
  if (g === 1) {
    for (const [i, x] of [906, 958, 986, 1013].entries()) testi(ctx, x, 650 + (i % 2) * 4, 33 + (i % 3) * 3, ["#b8653a", "#a8542e", "#c07a4a", "#9c5a34"][i % 4]);
    testi(ctx, 929, 590, 24, "#b8653a"); if (bos) return true;
    const y = 688, h = boy(y); person(ctx, 872, y, h, { act: "talk", t, dir: 1, robe: "#4f6a4a", hat: "takke", seed: 14, sash: "#a83a2e", say: say === 0, talk: true, ...DUR }); person(ctx, 1064, y, h, { act: "talk", t, dir: -1, robe: "#3c5a6e", hat: "sarik", seed: 6, beard: "#4a3020", say: say === 1, talk: true, ...DUR });
    c.sozYeri = [[872, y - h * 1.12], [1064, y - h * 1.12]];
    { const Y = 652, s = boy(Y), x = 566, u = t * 0.42, k = Math.floor(u), q = Math.min(1, (u - k) * 3.4), a = (k + (q * q * (3 - 2 * q))) * Math.PI / 2; person(ctx, x, Y, s, { ...KOYLU, act: "stand", t, dir: 1, kilik: "aba", armTo: [0.155, -0.56], backTo: [0.05, -0.545], look: 0.35 }); kagit(ctx, x + s * 0.13, Y - s * 0.6, s * 0.15, s * 0.2, a); }   // kâğıdı evirir çevirir: okuması yok
    return true;
  }
  if (g === 2) {
    duran(ctx, "yuk", 640, 662, [60, 60, 130, 20], z => {   // yere indirilmiş, ağzı açılmış yükler
      golge(z, 22, 2, 84, 12, 0.34); M.sandikTahta(z, 62, 0, 58, 26, { renk: "#7a4a26", acik: true, bos: true }); for (const [x, r] of [[46, "#2f6a4a"], [60, "#c9862e"], [74, "#8a1f2e"]]) { kut(z, yatay(z, x - 7, x + 7, koyu(r, 0.2), acik(r, 0.3), koyu(r, 0.3)), x - 7, -36, 14, 13); oval(z, acik(r, 0.4), x, -36, 7, 2.4); }
      M.cuval(z, -18, 0, 24, "#cdb68a", 3); oval(z, "#e8c878", -18, -34, 9, 3.4); M.cuval(z, 14, 5, 20, "#b8a074", 5); });
    if (!bos) { const y = 660, s = boy(y); person(ctx, 578, y, s, { act: "bend", t: t * 0.4, dir: 1, robe: "#24406e", hat: "bork", sash: "#c9a24a", beard: "#5a3a20", seed: 31, sade: true, armTo: [0.3, -0.36 - 0.03 * Math.sin(t * 1.4)], backTo: [0.2, -0.42] }); person(ctx, 748, y + 6, boy(y + 6), { act: "stand", t, dir: -1, robe: "#7a5a34", hat: "dolama", seed: 41, kilik: "yelek", armTo: [0.24, -0.93], backTo: [-0.04, -0.5] });
      // süpürgeci: uzun saplı çalı süpürge, önünde küçük bir yaprak öbeği
      const Y = 706, h = boy(Y), X = 452, q = Math.sin(t * 2.4), el = [0.2, -0.56 + q * 0.012], ar = [0.09, -0.62]; for (let i = 0; i < 12; i++) oval(ctx, ["#b9793e", "#d9a24a", "#8a6a34"][i % 3], 546 + (rs(i * 3) - 0.5) * 46, 712 - rs(i * 5) * 9 * (1 - Math.abs(rs(i * 3) - 0.5)), 4.4, 2, rs(i) * 3);
      const ux = X + h * (0.42 + q * 0.09), uy = Y - 3, kx = X + ar[0] * h - (ux - X - el[0] * h) * 0.34, ky = Y + ar[1] * h - 14; person(ctx, X, Y, h, { act: "stand", t, dir: 1, robe: "#6a6248", hat: "takke", seed: 52, kilik: "cepken", armTo: el, backTo: ar });
      cizgi(ctx, "#8a6236", 4, [kx, ky], [ux - 5, uy - 26]); cokgen(ctx, "#a88446", [[ux - 9, uy - 30], [ux - 1, uy - 28], [ux + 17, uy], [ux - 13, uy + 2]], "#5a3f1c", 0.9); for (let i = 0; i < 6; i++) cizgi(ctx, "rgba(80,54,20,.6)", 1, [ux - 6 + i * 1.2, uy - 27], [ux - 11 + i * 5, uy]); if (q > 0.2) for (let i = 0; i < 4; i++) oval(ctx, `rgba(190,168,130,${0.24 * q})`, ux + 14 + i * 9, uy - 3 - i * 2, 9, 4); }
    return false;
  }
  if (g === 3) {
    at(ctx, 640, 662, 6); if (bos) return false;
    for (let i = 0; i < 2; i++) { const q = (t * 0.55 + i * 0.5) % 1; oval(ctx, `rgba(240,240,236,${0.26 * (1 - q)})`, 768 + q * 22, 552 - q * 10, 5 + q * 10, 4 + q * 6); }   // terli atın soluğu
    return false;
  }
  if (bos) return false;
  const u = t % 9, sus = u > 6.2, y = 664, s = boy(y), q = Math.sin(t * 5.2), p = Math.sin(t * 4.1 + 1.4);
  person(ctx, 546, y, s, { ...ARZ1, act: "stand", t, dir: 1, say: !sus && u % 2 < 1.1, talk: !sus, expr: sus ? "uzgun" : "ofkeli", armTo: sus ? DUR.armTo : [0.27, -0.72 + q * 0.03], backTo: sus ? DUR.backTo : [0.02, -0.56] });
  person(ctx, 640, y + 2, s, { ...ARZ2, act: "stand", t, dir: -1, say: !sus && u % 2 >= 1.1, talk: !sus, expr: sus ? "uzgun" : "ofkeli", armTo: sus ? DUR.armTo : [0.24, -0.86 + p * 0.05], backTo: sus ? DUR.backTo : [-0.17, -0.58 + p * 0.02] });
  if (!sus) { kagit(ctx, 546 + s * 0.31, y - s * 0.79 + q * 4, s * 0.1, s * 0.15, 0.3 + q * 0.12); kagit(ctx, 640 - s * 0.27, y - s * 0.95 + p * 7, s * 0.1, s * 0.15, -0.3 + p * 0.14); }
  const Y = 676, h = boy(Y), X = 742; person(ctx, X, Y, h, { ...(hooks.kucuk ? hooks.kucuk("muhafiz") : {}), act: "stand", t, dir: -1, seed: 9, rank: undefined, sade: true, expr: "supheli", armTo: [0.075, -0.6], backTo: [-0.03, -0.585], look: 0 });   // muhafızbaşı: kaşını kaldırınca ikisi de susar
  return false;
}
// Nöbetçilerin önünden geçen (kimvar.js nöbetçilerden sonra çağırır): ulak atından iner inmez sola, kalemin kapısına koşar
export function avluOn(c, g) {
  if (g !== 3 || SAHNE.bos) return; const { ctx, t } = c, u = t % 13, L = 520, v = 104; if (u * v > L) return;
  const x = 590 - u * v, y = 672 - (u * v / L) * 22, s = boy(y); person(ctx, x, y, s, { ...ulak(), act: "walk", run: true, t: t * 1.05, dir: -1, seed: 7 }); canta(ctx, x, y, s, -1);
  if (u < 1.4) for (let i = 0; i < 4; i++) oval(ctx, `rgba(196,176,140,${0.3 * (1 - u / 1.4)})`, 604 - u * 40 + i * 12, 670 - i, 10 + u * 8, 4 + u * 2);
}
