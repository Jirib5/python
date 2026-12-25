// Ordu kutularının arkasındaki şehir (2.13): her ordugâhın ardında bulunduğu yerin kendi görünüşü durur.
// 240 × 130'luk kutuda y 30–86 arası çizilir; çadırlar bunun önüne gelir.
import { castle, house, mosque, cypress, tree } from "./zengin.js";
const TAU = Math.PI * 2;
const O = (c, r, x, y, a, b = a) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const R = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const P = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const tepe = (c, r, L) => P(c, r, [...L, [240, 130], [0, 130]]);
const hurma = (c, x, y, h, t) => { const e = Math.sin(t * 0.9 + x) * 1.2; c.strokeStyle = "#7a5a34"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 1, y - h * 0.5, x + e, y - h); c.stroke(); c.strokeStyle = "#4f7a3a"; c.lineWidth = 1.7; for (let i = 0; i < 7; i++) { const a = -Math.PI * (i / 6), l = h * 0.42; c.beginPath(); c.moveTo(x + e, y - h); c.quadraticCurveTo(x + e + Math.cos(a) * l * 0.6, y - h + Math.sin(a) * l * 0.7 - 2, x + e + Math.cos(a) * l, y - h + Math.sin(a) * l * 0.35 + 3); c.stroke(); } };
const kup = (c, x, y, w, h, r = "#f3efe4") => { R(c, r, x, y - h, w, h); R(c, "rgba(0,0,0,.13)", x + w * 0.72, y - h, w * 0.28, h); R(c, "#4a5a6a", x + w * 0.3, y - h * 0.62, w * 0.16, h * 0.24); };
const suseridi = (c, t, y, h, r = "#4a9ab8") => { R(c, r, 0, y, 240, h); c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 0.8; for (let i = 0; i < 9; i++) { const x = (i * 31 + t * 3) % 250 - 6; c.beginPath(); c.moveTo(x, y + 2 + (i % 3) * h / 3); c.lineTo(x + 9, y + 2 + (i % 3) * h / 3); c.stroke(); } };
const minare = (c, x, y, h, r = "#e9dcc0", ust = "#8b95a1") => { R(c, r, x - 1.6, y - h, 3.2, h); R(c, r, x - 2.8, y - h * 0.74, 5.6, 1.8); P(c, ust, [[x - 2, y - h], [x + 2, y - h], [x, y - h - 7]]); };
const kubbe = (c, x, y, r, renk = "#8b95a1") => { c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill(); R(c, "#d2a93e", x - 0.5, y - r - 4, 1, 4); };

const CIZ = {
  payitaht(c, t) {   // yedi tepe, ardı ardına kubbeler, önde Boğaz
    tepe(c, "#8fa39a", [[0, 78], [34, 62], [74, 72], [120, 58], [170, 70], [210, 60], [240, 74]]); mosque(c, 46, 73, 26, t); mosque(c, 122, 68, 36, t); mosque(c, 200, 72, 24, t);
    for (const [x, r] of [[8, 0], [76, 1], [92, 2], [154, 0], [172, 1], [222, 2]]) house(c, x, 78, 13, 11, ["#a8452f", "#9a3b2e", "#b0553a"][r]); suseridi(c, t, 78, 8);
  },
  serhad(c, t) {   // nehir üstünde kale
    tepe(c, "#7d8f6a", [[0, 80], [52, 62], [120, 50], [186, 62], [240, 78]]); castle(c, 120, 68, 74, t, false, undefined, false); house(c, 22, 80, 15, 12); house(c, 196, 80, 15, 12, "#9a3b2e"); house(c, 214, 82, 13, 10); suseridi(c, t, 79, 8, "#5a94b0");
  },
  rumeli(c, t) {   // yeşil ova, cami, evler
    tepe(c, "#7d9468", [[0, 78], [60, 60], [120, 70], [180, 58], [240, 74]]); mosque(c, 122, 78, 32, t); for (const [x, r] of [[60, 0], [80, 2], [150, 1], [170, 0]]) house(c, x, 82, 15, 12, ["#a8452f", "#9a3b2e", "#b0553a"][r]); for (const x of [36, 48, 196, 210]) cypress(c, x, 84, 24, t);
  },
  misir(c, t) {   // ehramlar, hurmalar, Nil
    tepe(c, "#e0bd7a", [[0, 74], [80, 70], [160, 74], [240, 70]]); for (const [x, s] of [[54, 34], [102, 46], [146, 26]]) { P(c, "#d9ae62", [[x - s, 78], [x, 78 - s * 0.98], [x + s, 78]]); P(c, "#b98a46", [[x + s * 0.28, 78], [x, 78 - s * 0.98], [x + s, 78]]); } minare(c, 196, 78, 34, "#e6cf9e", "#c9a45e"); kubbe(c, 208, 78, 9, "#d9b878"); suseridi(c, t, 78, 8, "#5aa0a8"); hurma(c, 178, 84, 24, t); hurma(c, 226, 84, 28, t); hurma(c, 14, 84, 26, t);
  },
  irak(c, t) {   // kerpiç evler, altın kubbe, hurma
    tepe(c, "#d8b67c", [[0, 74], [120, 70], [240, 74]]); for (const [x, w, h] of [[18, 22, 15], [44, 18, 20], [146, 20, 17], [170, 24, 14]]) kup(c, x, 80, w, h, "#d9b483"); R(c, "#c99a5e", 84, 62, 40, 18); kubbe(c, 104, 62, 14, "#2f8a94"); minare(c, 78, 80, 34, "#d9b483", "#2f8a94"); minare(c, 131, 80, 34, "#d9b483", "#2f8a94"); suseridi(c, t, 79, 7, "#5a9aa0"); hurma(c, 206, 84, 28, t); hurma(c, 224, 84, 22, t); hurma(c, 8, 84, 24, t);
  },
  garp(c, t) {   // beyaz evler basamak basamak denize iner
    tepe(c, "#c9ae7c", [[0, 72], [70, 52], [150, 46], [240, 66]]); for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r; i++) kup(c, 24 + r * 12 + i * 21, 79 - r * 10, 17, 9 + (i * 7 + r) % 5); minare(c, 128, 60, 26, "#f3efe4", "#3a8a6a"); kubbe(c, 142, 54, 7, "#f3efe4"); suseridi(c, t, 78, 8, "#2f8ab4"); hurma(c, 12, 84, 24, t); hurma(c, 226, 84, 26, t);
  },
  daglik(c, t) {   // karlı tepeler, kara taş kale
    P(c, "#7f8ea4", [[-10, 82], [44, 32], [86, 66], [132, 26], [184, 64], [214, 40], [252, 82]]); for (const [x, y, w] of [[44, 32, 15], [132, 26, 18], [214, 40, 12]]) P(c, "#f4f8fc", [[x, y], [x + w, y + w * 0.95], [x + w * 0.35, y + w * 0.7], [x, y + w * 1.05], [x - w * 0.4, y + w * 0.7], [x - w, y + w * 0.95]]);
    tepe(c, "#8d8a6a", [[0, 82], [70, 70], [150, 66], [240, 80]]); castle(c, 124, 76, 56, t, false, undefined, false); house(c, 40, 84, 14, 11, "#7a5a44"); house(c, 188, 84, 14, 11, "#7a5a44");
  },
  sam(c, t) {   // tepede iç kale, altında kubbeler
    tepe(c, "#cdb283", [[0, 78], [60, 66], [96, 50], [150, 50], [186, 68], [240, 76]]); castle(c, 123, 58, 54, t, false, undefined, false); for (const [x, w] of [[24, 18], [46, 20], [176, 20], [200, 18]]) kup(c, x, 82, w, 13, "#e6d2a6"); kubbe(c, 88, 80, 11, "#7f93a0"); minare(c, 72, 82, 28); kubbe(c, 160, 80, 9, "#7f93a0"); cypress(c, 12, 84, 22, t); cypress(c, 228, 84, 24, t);
  },
  kudus(c, t) {   // surların ardında altın kubbe
    tepe(c, "#cdb283", [[0, 76], [70, 64], [180, 62], [240, 74]]); R(c, "#2f7a94", 98, 52, 46, 14); R(c, "#e6d2a6", 94, 64, 54, 6); kubbe(c, 121, 52, 18, "#e2b23c"); R(c, "#d9c290", 14, 70, 212, 14); for (let x = 14; x < 226; x += 9) R(c, "#d9c290", x, 66, 5, 5); R(c, "#5a4228", 116, 74, 10, 10); for (const x of [30, 200]) cypress(c, x, 70, 22, t);
  },
  col(c, t) {   // kum tepeleri, hurmalık
    tepe(c, "#e6c486", [[0, 74], [50, 60], [110, 72], [170, 56], [240, 70]]); tepe(c, "#d8b06c", [[0, 82], [80, 72], [160, 80], [240, 72]]); for (const [x, w, h] of [[92, 22, 14], [118, 26, 18], [148, 20, 13]]) kup(c, x, 82, w, h, "#e2c08c"); for (const [x, h] of [[30, 26], [46, 20], [190, 28], [212, 22]]) hurma(c, x, 84, h, t);
  },
  bozkir(c, t) {   // geniş ova, ahşap palanka, otlar
    tepe(c, "#a8b070", [[0, 74], [120, 68], [240, 74]]); R(c, "#7a5a38", 78, 66, 84, 16); for (let x = 78; x < 162; x += 6) P(c, "#8a6a44", [[x, 66], [x + 3, 60], [x + 6, 66]]); for (const x of [78, 150]) { R(c, "#6a4a2c", x, 54, 13, 28); P(c, "#4a3420", [[x - 3, 54], [x + 16, 54], [x + 6.5, 44]]); } c.strokeStyle = "#8a9a50"; c.lineWidth = 1; for (let i = 0; i < 26; i++) { const x = i * 9.4, e = Math.sin(t * 1.4 + i) * 2; c.beginPath(); c.moveTo(x, 86); c.lineTo(x + e, 78); c.stroke(); }
  },
  sahil(c, t) {   // liman kasabası: kule, evler, deniz
    tepe(c, "#93a474", [[0, 74], [60, 56], [130, 66], [200, 54], [240, 68]]); for (const [x, r] of [[48, 0], [68, 1], [90, 2], [150, 1], [172, 0]]) house(c, x, 79, 16, 13, ["#a8452f", "#b0553a", "#9a3b2e"][r]); castle(c, 216, 80, 34, t, false, undefined, false); minare(c, 124, 80, 30); kubbe(c, 136, 78, 9); suseridi(c, t, 78, 8, "#3a94b8");
  },
  frenk(c, t) {   // sivri kuleli şehir
    tepe(c, "#7f9468", [[0, 78], [70, 62], [150, 68], [240, 74]]); for (const [x, w, h] of [[40, 16, 16], [58, 18, 20], [146, 18, 18], [166, 16, 22], [184, 18, 15]]) { R(c, "#e2d4bc", x, 82 - h, w, h); P(c, "#8a4a3a", [[x - 1.5, 82 - h], [x + w + 1.5, 82 - h], [x + w / 2, 82 - h - w * 0.8]]); } R(c, "#cfc2aa", 88, 56, 44, 26); P(c, "#6a5a6a", [[86, 56], [134, 56], [110, 40]]); for (const x of [84, 130]) { R(c, "#c2b49a", x, 42, 8, 40); P(c, "#5a4a5c", [[x - 1, 42], [x + 9, 42], [x + 4, 22]]); } O(c, "#4a6a8a", 110, 60, 4.5); tree(c, 18, 84, 11, t); tree(c, 222, 84, 12, t);
  },
};
const G = { payitaht: "istanbul", serhad: "belgrad budin temesvar zigetvar egri kanije yanikkale nigbolu kamanice bosna hersek", misir: "kahire iskenderiye said suveys", irak: "bagdat basra musul huzistan lahsa", garp: "cezayir tunus trablusgarp tilimsan oran fes merakes sale tanca seuta sus tafilalt mazagan malta",
  daglik: "erzurum van revan tiflis diyarbekir sivas tebriz sirvan kuban hemedan kazvin gilan mazenderan erdel", sam: "sam halep trablussam adana isfahan siraz yezd kirman meshed herat kandahar lar", kudus: "kudus", col: "mekke yemen aden habes hurmuz maskat bahreyn merv hive buhara", bozkir: "kefe azak ozi bahcesaray orkapi eflak bogdan bratslav kiev samara astrahan kazan kursk cernigov",
  sahil: "selanik izmir antalya trabzon sinop varna rodos kibris girit korfu avlonya mora atina zara venedik cenova napoli sicilya mayorka", rumeli: "edirne bursa sofya yanya konya ankara" };
const YER = {}; for (const [k, l] of Object.entries(G)) for (const y of l.split(" ")) YER[y] = k;
export const sehirSirti = (c, t, id) => CIZ[YER[id] || "frenk"](c, t);
