// carsihalk.js (2.71): Kütahya çarşısının insanları: dükkânlarında esnaf, sokakta alıcılar, muhafızlarıyla şehzade ve yazıda o an anlatılan olay (sehiran.js).
// Yazı "simitçi tablasını indiriyor" diyorsa resimde simitçi tablasını indirir. Sıra: arkadan geçenler · olaydakiler · öndeki tezgâhlar.
import { _t } from "./i18n.js";
import { person, SAHNE, ME } from "./life.js";
import { seated } from "./oturan.js";
import { flatHorse, MEWALK } from "./flat.js";
import * as M from "./mimari.js";
import { speaker } from "./face.js";
import { halktan } from "./filmkit.js";
import { dongu, seyrek } from "./katman.js";
import { kilic, yayCiz } from "./talimart.js";
import { hooks } from "./state.js";
import { SEHIR } from "./sehiran.js";
import { tabak, somun, simit, terazi } from "./carsimal.js";
import { sepet } from "./icmekan.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, rs } = M, TAU = Math.PI * 2;
const boy = y => (y - 328) * 0.4286, golge = (c, x, y, a, b = a * 0.17, k = 0.28) => oval(c, `rgba(26,14,6,${k})`, x, y, a, b);
const k01 = v => Math.max(0, Math.min(1, v)), yum = v => (v = k01(v), v * v * (3 - 2 * v)), wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);
// Hafiflik: duran ve oturan kişiler saniyede on iki kez tazelenir (katman.js seyrek); yürüyenler, örs başındaki usta ve yakından bakılan dükkân her karede çizilir
const adi = c => "cr" + (c.no = (c.no || 0) + 1), duran = (c, o) => { if (!o.kare && !/walk|carry|bend/.test(o.act)) o.yav = adi(c); return o; };
const kisi = (c, x, y, o = {}) => person(c.ctx, x, y, boy(y) * (o.k || 1), duran(c, { act: "stand", t: c.t, ...o }));
const cocuk = (c, x, y, o = {}) => person(c.ctx, x, y, boy(y) * (o.k || 0.64), duran(c, { act: "stand", t: c.t, cocuk: true, sade: true, beard: null, biyik: null, ...o }));
const otur = (c, x, y, s, o) => seyrek(c.ctx, adi(c), x, y, [s * 0.62, s * 1.14, s * 0.62, s * 0.2], o.robe + o.expr + SEHIR.an + SAHNE.bos, k => seated(k, 0, 0, s, o));
const bak = id => hooks.kucuk ? hooks.kucuk(id) : {};
const KAVUS = { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] }, BAGLI = { armTo: [0.03, -0.565], backTo: [-0.035, -0.555] }, GOGUS = { armTo: [0.02, -0.665], backTo: [-0.03, -0.495] };

export const CARSI_TALK = [
  [_t("Bu kâse kaça?"), _t("Sana on beş akçe, ağam.")],
  [_t("Taze kimyon geldi!"), _t("Halep'ten mi?")],
  [_t("Muhtesip geliyor!"), _t("Terazini düzelt, çabuk.")],
  [_t("Kumaşın eni dar."), _t("Bursa'dan geldi, eni bu.")],
];

// ============================================================ dükkâncılar: yüksek tahta döşemede bağdaş kurup otururlar (fırıncı ayakta)
const YO = 541, SO = 91;
const HALIL = { robe: "#5a6a3a", hat: "takke", hatColor: "#e8dcc0", beard: "#6a5a4a", beardLen: 0.5, skin: "#c98f63", seed: 3, sash: "#b8562e" }, ISMAIL = { robe: "#5a2a4a", hat: "sarik", beard: "#2a1a12", beardLen: 0.45, skin: "#dcae88", seed: 7, sash: "#c9a24a", trim: "#d8b46a" };
const MEHMED = { robe: "#3c5a6e", hat: "takke", hatColor: "#cfd8dc", beard: "#cfc6b8", beardLen: 0.9, brow: "#a89c90", skin: "#c98f68", seed: 11, sash: "#8a3a2e" }, AHMED = { robe: "#4a3a2a", hat: "sarik", beard: "#2a1a10", beardLen: 0.35, skin: "#b97f55", seed: 13, sash: "#7a1f2b" };
const HASAN = { robe: "#8a6a48", inner: "#efe6d2", hat: "takke", hatColor: "#f1ead8", beard: "#17100b", beardLen: 0.55, brow: "#17100b", skin: "#b0744a", seed: 17, sash: "#5a4630", kilik: "onluk", onlukRenk: "#efe6d2", sade: true };
const oturt = (c, x, L, o) => seated(c.ctx, x, YO, SO, { t: c.t, oturus: "bagdas", cushion: "#7a1f2b", ...L, ...o });
const kefe = (c, x, y, r) => { c.fillStyle = dusey(c, y - 2, y + r * 0.5, "#f0cc74", "#8a5a1e"); c.beginPath(); c.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI); c.fill(); oval(c, "#6a4418", x, y, r, r * 0.2); };

function musa(c, x, an) {   // Attar Musa: sohbette ne anlatıyorsa elinde o var
  const { ctx, t } = c, L = bak("musa"), s = SO, P = (u, v) => [x + u * s, YO + v * s], q = Math.sin(t * 2.1), gulen = { expr: "mutlu" }; if (SAHNE.kim === "musa") return;
  if (an === "musa0") {   // kavanozların kapağını bir bir açıp koklatır
    const u = t % 5.4, ac = yum(u / 0.8) * (1 - yum((u - 4.6) / 0.7)), hx = 0.3, hy = -0.36 - ac * 0.12; oturt(c, x, L, { ...gulen, tut: [[-0.13, -0.2], [hx, hy], "rest", "fist"] }); const [a, b] = P(hx, hy); oval(ctx, "#6e1f1c", a + 2, b + 2.4, 7, 2.6); oval(ctx, "#a83a30", a + 2, b + 1.2, 7, 2.6);
    for (let i = 0; i < 4; i++) { const k = (t * 0.32 + i * 0.25) % 1; oval(ctx, `rgba(236,190,120,${0.2 * ac * Math.sin(k * Math.PI)})`, x + 27 + Math.sin(k * 5 + i) * 6, 524 - k * 46, 4 + k * 8, 3 + k * 5); } return; }
  if (an === "musa1") { const [a, b] = P(0.29, -0.62); oturt(c, x, L, { ...gulen, tut: [[-0.13, -0.2], [0.29, -0.6], "rest", "fist"] }); terazi(ctx, a, b, 21, Math.sin(t * 1.3) * 0.05 * Math.exp(-(t % 9) * 0.4)); return; }
  if (an === "musa2") { oturt(c, x, L, { expr: "endiseli", tut: [[-0.13, -0.2], [0.17, -0.6], "rest", "open"], say: true, talk: true }); return; }
  if (an === "musa3") { const [a, b] = P(0.22, -0.44); oturt(c, x, L, { ...gulen, tut: [[0.1, -0.42], [0.24, -0.42], "open", "open"] }); for (let i = 0; i < 17; i++) oval(ctx, ["#b8405a", "#9a2f48", "#d0647c"][i % 3], a - 5 + (rs(i) - 0.5) * 20, b - 1 - rs(i * 3) * 6, 3, 1.9, rs(i) * 3); return; }
  if (an === "musa4") { const [a, b] = P(0.02, -0.4); oturt(c, x, L, { ...gulen, tut: [[-0.17, -0.38], [0.2, -0.38], "fist", "fist"], gaze: "asagi" }); ctx.save(); ctx.translate(a, b); cokgen(ctx, "#5a2f1c", [[-19, -9], [0, -6], [19, -9], [19, 5], [0, 8], [-19, 5]]); for (const d of [-1, 1]) { cokgen(ctx, "#f4e6c4", [[0, -5], [d * 17, -8], [d * 17, 3.4], [0, 6.4]]); for (let i = 0; i < 4; i++) cizgi(ctx, "rgba(50,30,18,.7)", 0.7, [d * 3, -2.4 + i * 2.2], [d * (14 - (i % 2) * 4), -4.4 + i * 2.2]); } ctx.restore(); return; }
  // terazisini siler
  terazi(ctx, x + 45, 436, 22, Math.sin(t * 1.7) * 0.03); oturt(c, x, L, { ...gulen, tut: [[-0.13, -0.2], [0.27 + q * 0.03, -0.61 + Math.cos(t * 2.1) * 0.015], "rest", "fist"] }); { const [a, b] = P(0.28 + q * 0.03, -0.6); oval(ctx, "#efe9da", a, b + 3, 5.4, 3.4, 0.3); }
}
const DUKKANCI = [["attar", 104, 80], ["kuru", 298, 64], ["bezzaz", 494, 72], ["cini", 700, 60], ["yayci", 882, 74], ["firin", 1068, 92]];
export function esnaf(c, dk) {
  if (SAHNE.bos) return; if (dk) { dukkanci(c, dk, dk); return; }
  for (const [id, x, g] of DUKKANCI) seyrek(c.ctx, "cr|" + id, x, YO, [g, 118, g, 36], SEHIR.an + (c.T > 1.6), k => { k.translate(-x, -YO); dukkanci({ ...c, ctx: k }, id, ""); });
  isik(c.ctx, 1010, 462, 60, "255,140,50", 0.16 + 0.04 * Math.sin(c.t * 9));
}
function dukkanci(c, id, dk) {   // id: çizilecek dükkân · dk: içine girilen dükkân (yoksa boş)
  const { ctx, t } = c, an = SEHIR.an, s = SO, selam = !dk && (an === "gelis0" || an === "gelis4") && c.T > 1.6, el = selam ? { tut: [[-0.13, -0.2], [0.04, -0.42], "rest", "open"], expr: "mutlu" } : null;
  if (id === "attar") el && an !== "gelis4" ? oturt(c, 104, bak("musa"), el) : an === "gelis4" ? oturt(c, 104, bak("musa"), { tut: [[-0.13, -0.2], [0.04, -0.42], "rest", "open"], expr: "mutlu" }) : musa(c, 104, an);
  if (id === "kuru") {   // Halil: avucuna fıstık doldurur, uzatır
    const x = 298, u = t % 7, al = yum(u / 0.7) * (1 - yum((u - 1.6) / 0.7)), hx = 0.22 + al * 0.05, hy = -0.44 + al * 0.27; if (el) oturt(c, x, HALIL, el); else { oturt(c, x, HALIL, { expr: "mutlu", tut: [[-0.13, -0.2], [hx, hy], "rest", al > 0.4 ? "fist" : "open"] }); if (al < 0.4) for (let i = 0; i < 9; i++) { const a = x + (hx + 0.03) * s + (rs(i) - 0.5) * 11, b = YO + hy * s - 3 - rs(i * 3) * 4; oval(ctx, "#7c8a3a", a, b, 2.3, 1.7, rs(i) * 2); oval(ctx, "#d8c890", a + 0.5, b - 0.4, 1.3, 0.9, rs(i) * 2); } }
  }
  if (id === "bezzaz") {   // İsmail: topu açıp ışığa tutar
    const x = 494, q = Math.sin(t * 0.8), ac = an === "gez1" ? 0.5 + 0.5 * Math.sin(t * 1.5) : 1, a = [0.07, -0.63 - q * 0.012], b = [0.12 + 0.27 * ac, -0.66 + q * 0.012]; if (an === "teftis2") { /* dükkânının önünde, muhtesibin yanında */ } else if (el) oturt(c, x, ISMAIL, el); else {
      oturt(c, x, ISMAIL, { tut: [a, b, "fist", "fist"], expr: dk ? "gururlu" : "sakin" }); const X = v => x + v * s, Y = v => YO + v * s, g = yatay(ctx, X(a[0]), X(b[0]) + 1, "rgba(36,84,142,.92)", [0.3, "rgba(96,154,206,.8)"], [0.62, "rgba(52,104,164,.9)"], [1, "rgba(126,178,220,.8)"]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.quadraticCurveTo(X((a[0] + b[0]) / 2), Y(-0.6), X(b[0]), Y(b[1])); ctx.quadraticCurveTo(X(b[0] + 0.03 + q * 0.01), Y(-0.44), X(b[0] - 0.01), Y(-0.23)); ctx.quadraticCurveTo(X((a[0] + b[0]) / 2), Y(-0.19 + q * 0.01), X(a[0] + 0.01), Y(-0.23)); ctx.quadraticCurveTo(X(a[0] - 0.02), Y(-0.44), X(a[0]), Y(a[1])); ctx.fill();
      for (let i = 0; i < 9; i++) { const u = a[0] + (b[0] - a[0]) * (0.2 + (i % 3) * 0.3), v = -0.52 + Math.floor(i / 3) * 0.1 + (i % 2) * 0.02; for (const [p, z] of [[0, -0.012], [-0.012, 0.008], [0.012, 0.008]]) oval(ctx, "#f4d88a", X(u + p * ac), Y(v + z), 1.1 * (0.4 + 0.6 * ac), 1.1); } }
  }
  if (id === "cini") {   // Mehmed Usta: fırından yeni çıkan kâseyi gösterir
    const x = 700, h = -0.37 - 0.015 * Math.sin(t * 1.1); if (an === "gelis3" || an === "gez2") { /* sokakta */ } else if (el) oturt(c, x, MEHMED, el); else { oturt(c, x, MEHMED, { expr: "gururlu", tut: [[-0.1, h + 0.03], [0.12, h + 0.03], "open", "open"] }); const X = x + 0.01 * s, Y = YO + h * s, w = 0.17 * s; ctx.fillStyle = yatay(ctx, X - w, X + w, "#2a8f98", [0.35, "#7fd4d2"], [0.6, "#3aa6ac"], [1, "#1c6a74"]); ctx.beginPath(); ctx.moveTo(X - w, Y - w * 0.4); ctx.bezierCurveTo(X - w * 0.86, Y + w * 0.36, X - w * 0.4, Y + w * 0.5, X, Y + w * 0.5); ctx.bezierCurveTo(X + w * 0.4, Y + w * 0.5, X + w * 0.86, Y + w * 0.36, X + w, Y - w * 0.4); ctx.closePath(); ctx.fill(); oval(ctx, "#e9f6f2", X, Y - w * 0.4, w, w * 0.24); oval(ctx, "#4fb4b8", X, Y - w * 0.36, w * 0.84, w * 0.17); for (let i = -1; i < 2; i++) { oval(ctx, "#c23a2a", X + i * w * 0.46, Y + w * 0.02, w * 0.075, w * 0.12); oval(ctx, "#f4f0e2", X + i * w * 0.46 + w * 0.2, Y + w * 0.12, w * 0.05, w * 0.08); } }
  }
  if (id === "yayci") {   // Ahmed Usta: kurduğu yayın kirişini çeker, yavaşça bırakır
    const x = 882, u = t % 5, g = yum(u / 1.6) * (1 - yum((u - 3.2) / 0.5)), H = 34, bx = 0.36, k = [x + (0.17 - g * 0.19) * s, YO - 0.52 * s]; if (el) oturt(c, x, AHMED, el); else { oturt(c, x, AHMED, { expr: "gururlu", dir: 1, tut: [[(k[0] - x) / s - 0.01, -0.5], [bx - 0.02, -0.5], "fist", "fist"] }); yayCiz(ctx, x + bx * s, YO - 0.52 * s, H, k); }
  }
  if (id === "firin" && an !== "teftis0") {   // Kara Hasan: küreği fırından çeker
    const u = t % 6.4, g = yum(u / 1.3) * (1 - yum((u - 4.4) / 1.2)), x = 1102 + g * 14, y = 574, h = 111, kx = 1024 + g * 34, ky = 464 + g * 18, el1 = [0.3, -0.62], el2 = [0.12, -0.56], ucu = (v) => [x - el1[0] * h + (x - el1[0] * h - kx) * v, y + el1[1] * h + (y + el1[1] * h - ky) * v];
    cizgi(ctx, "#8a5e34", 2.6, [kx, ky], ucu(0.95)); cokgen(ctx, "#b98a54", [[kx - 22, ky - 3], [kx + 4, ky - 3.6], [kx + 6, ky + 3], [kx - 24, ky + 4]], "#6a4422", 0.7); if (g > 0.03) for (const d of [-14, -2]) somun(ctx, kx + d, ky - 4, 6.4, d + 20);
    person(ctx, x, y, h, { ...HASAN, act: "stand", t, dir: -1, armTo: el1, backTo: el2, expr: "mutlu" }); cizgi(ctx, "#8a5e34", 2.6, ucu(-0.1), ucu(0.95)); if (dk) isik(ctx, 1010, 462, 60, "255,140,50", 0.16 + 0.04 * Math.sin(t * 9));
  }
}
// tezgâhın üstünde canlı duranlar: sıcak ekmeğin ve baharatın kokusu
export function koku(c, dk) { const { ctx, t } = c; if (!dk || dk === "firin") M.buhar(ctx, 1080, 526, 26, t, "ak", 0.5, 3); }

// ============================================================ sokaktakiler
function muhafiz(c, x, y, d, act, n) {
  const s = boy(y); kisi(c, x, y, { ...bak("muhafiz"), act, dir: d, seed: 5 + n * 3, rank: undefined, sade: true, kim: undefined, ...(act === "stand" ? n % 2 ? { armTo: [0.1, -0.49] } : KAVUS : {}) });
  if (!SAHNE.bos) kilic(c.ctx, x - d * s * 0.05, y - s * 0.485, d > 0 ? 2.55 : 0.59, s * 0.4, true);
}
// Şehzade ve iki muhafızı: biri önünde, biri arkasında. İlk saniyelerde yürüyerek gelirler, sonra dururlar. o: d yön, yol uzaklık, tek (yalnız arkadaki muhafız), bak yönü, el duruş
function heyet(c, X, o = {}) {
  if (MEWALK.on || c.o.meWalk || SAHNE.bos) return; const d = o.d || 1, y = o.y || 690, s = boy(y), yol = Math.max(0, (o.yol ?? 230) - 0.476 * s * c.T), yur = yol > 0.5, act = yur ? "walk" : "stand", x = X - d * yol, lk = hooks.playerLook ? hooks.playerLook() : {};
  muhafiz(c, x - d * 92, y - 10, d, act, 2); if (!o.tek) muhafiz(c, x + d * 98, y - 8, d, act, 1);
  kisi(c, x, y, { ...ME, plume: lk.plume, act, dir: yur ? d : o.bak || d, look: yur ? undefined : 0.5, ...(yur ? {} : o.el ? o.el(c.T) : KAVUS) });
}
function cift(c, x, y, L = CARSI_TALK, ara = 74, o = {}) {   // ayakta konuşan iki kişi, balonlarıyla
  const { t } = c, sp = speaker(t, 0), s = boy(y); kisi(c, x, y, { act: "talk", dir: 1, robe: "#2f4a3a", hat: "sarik", beard: "#4a3020", seed: 2, say: sp === 0, ...KAVUS, ...o.a }); kisi(c, x + ara, y, { act: "talk", t: t + 1.3, dir: -1, robe: "#7a5a2a", hat: "sarik", seed: 3, say: sp === 1, ...KAVUS, ...o.b }); if (!SAHNE.bos) c.talk.push([L, [x, y - s * 1.13], [x + ara, y - s * 1.13], 0]);
}
hooks.yoldas = (ctx, x, y, s, T, d) => { for (const [q, n] of [[-1, 2], [1, 1]]) { const X = x + q * d * s * 0.6, Y = y - s * 0.06; person(ctx, X, Y, s * 0.98, { ...bak("muhafiz"), act: "walk", dir: d, t: T + n * 0.37, seed: 5 + n * 3, rank: undefined, sade: true, kim: undefined }); if (!SAHNE.bos) kilic(ctx, X - d * s * 0.05, Y - s * 0.475, d > 0 ? 2.55 : 0.59, s * 0.4, true); } };
const FISILTI = { armTo: [0.14, -0.85], backTo: [-0.03, -0.495] };
const nota = (c, x, y, t, n = 4) => { for (let i = 0; i < n; i++) { const v = (t * 0.42 + i / n) % 1, X = x + Math.sin(v * 5 + i * 2) * 9 + i * 3, Y = y - v * 46, a = Math.sin(v * Math.PI); c.globalAlpha = a; oval(c, "#fff2c8", X, Y, 3.4, 2.5, -0.4); cizgi(c, "#fff2c8", 1.4, [X + 3, Y], [X + 3, Y - 11], [X + 7.4, Y - 8]); c.globalAlpha = 1; } };
const sinTepsi = (c, x, y, a, n = 9, q = 0.3) => { oval(c, "rgba(26,14,6,.3)", x + 2, y + a * 0.16, a, a * q); oval(c, "#6a4422", x, y + a * 0.09, a, a * q); oval(c, "#b07a42", x, y, a, a * q); oval(c, "#8f5f30", x, y, a * 0.9, a * q * 0.86); for (let i = 0; i < n; i++) { const g = i / n * TAU + 0.4, k = i % 3 ? 0.56 : 0.2; simit(c, x + Math.cos(g) * a * k, y - a * 0.05 + Math.sin(g) * a * k * q - (i % 2) * a * 0.05, a * 0.21, 0.42); } };

// arkadan geçenler: sırık hamalı, kolunda sepetiyle bir kadın, tablasıyla simitçi çırağı (y 646–652: tezgâhlarla olaydakilerin arasında)
function gecen(c, ali = true) {
  const { t } = c, y = 648, v = 0.476 * boy(y); kisi(c, wrap(160 + t * v * 0.8, -90, 1290), y, { act: "carry", t: t * 0.8, dir: 1, robe: "#6a5a3a", hat: "takke", yuk: "sirik", seed: 8, kare: 1 }); kisi(c, wrap(1020 - t * v * 0.86, -90, 1290), y - 2, { act: "carry", t: t * 0.86 + 0.6, dir: -1, robe: "#5a2a4a", hat: "yasmak", yuk: "sepet", seed: 5, kare: 1 });
  if (ali) cocuk(c, wrap(700 + t * v * 0.92, -90, 1290), y - 3, { act: "carry", t: t * 1.45, dir: 1, robe: "#9a6a3a", hat: "takke", hatColor: "#7a2a2a", yuk: "tabla", seed: 9, kare: 1, k: 0.68 });
}
// bakırcı: örsteki kazanı döver. hiz 0: durdu bakıyor · 1 olağan · >1 neşeli; sarki: söylüyor
const kazanTers = (c, x, y, a, h, r = "#c4703a") => { c.fillStyle = yatay(c, x - a, x + a, koyu(r, 0.34), [0.26, acik(r, 0.4)], [0.55, r], [1, koyu(r, 0.5)]); c.beginPath(); c.moveTo(x - a, y); c.bezierCurveTo(x - a * 1.08, y - h * 0.7, x - a * 0.6, y - h, x, y - h); c.bezierCurveTo(x + a * 0.6, y - h, x + a * 1.08, y - h * 0.7, x + a, y); c.closePath(); c.fill(); oval(c, koyu(r, 0.5), x, y, a * 1.06, a * 0.16); oval(c, koyu(r, 0.72), x, y + a * 0.02, a * 0.94, a * 0.12); for (let i = 0; i < 26; i++) oval(c, i % 2 ? "rgba(255,226,180,.24)" : "rgba(70,26,8,.2)", x + (rs(i * 3) - 0.5) * a * 1.6, y - h * (0.16 + rs(i * 7) * 0.7), a * 0.06, a * 0.045); };
export function bakirMal(c) {   // (0,0): ustanın oturduğu yer; arkasında ve yanında bitmiş işler
  golge(c, -60, 4, 62, 10); for (const [x, y, r] of [[-104, -6, 20], [-72, -8, 23]]) { const g = c.createRadialGradient(x - r * 0.3, y - r - r * 0.4, r * 0.1, x, y - r, r); g.addColorStop(0, "#f6c088"); g.addColorStop(0.5, "#c8743c"); g.addColorStop(1, "#7a3c1a"); oval(c, "#5a2a12", x + 1.4, y - r + 1.4, r, r); oval(c, g, x, y - r, r, r); for (const k of [0.82, 0.5]) { c.strokeStyle = "rgba(90,40,16,.5)"; c.lineWidth = 1; c.beginPath(); c.arc(x, y - r, r * k, 0, TAU); c.stroke(); } }
  for (const [x, h, r] of [[-44, 42, "#b8642e"], [-122, 34, "#d09a52"]]) { c.strokeStyle = koyu(r, 0.4); c.lineWidth = 3; c.beginPath(); c.moveTo(x + h * 0.1, -h * 0.84); c.bezierCurveTo(x + h * 0.46, -h * 0.86, x + h * 0.44, -h * 0.4, x + h * 0.22, -h * 0.34); c.stroke(); c.fillStyle = yatay(c, x - h * 0.3, x + h * 0.3, koyu(r, 0.36), [0.3, acik(r, 0.42)], [0.6, r], [1, koyu(r, 0.5)]); c.beginPath(); c.moveTo(x - h * 0.16, 0); c.bezierCurveTo(x - h * 0.4, -h * 0.16, x - h * 0.3, -h * 0.52, x - h * 0.09, -h * 0.62); c.lineTo(x - h * 0.12, -h * 0.94); c.lineTo(x + h * 0.12, -h * 0.94); c.lineTo(x + h * 0.09, -h * 0.62); c.bezierCurveTo(x + h * 0.3, -h * 0.52, x + h * 0.4, -h * 0.16, x + h * 0.16, 0); c.closePath(); c.fill(); oval(c, koyu(r, 0.6), x, -h * 0.94, h * 0.12, h * 0.035); }
}
function bakirci(c, x, y, hiz = 1, sarki = false, faz = 0) {
  const { ctx, t } = c, s = boy(y) * 0.82; dongu(ctx, "carsi|bakirmal", 1, 0, x, y, [150, 70, 20, 16], bakirMal); const p = hiz ? ((t * 1.5 * hiz + faz) % 1) : 0.35, vur = p < 0.62 ? yum(p / 0.62) : 1 - yum((p - 0.62) / 0.16), kx = x + s * 0.52, ky = y - s * 0.2;
  golge(ctx, kx, y + 3, s * 0.24, s * 0.05); kut(ctx, yatay(ctx, kx - s * 0.11, kx + s * 0.11, "#8a6238", "#4e3218"), kx - s * 0.11, y - s * 0.12, s * 0.22, s * 0.14); oval(ctx, "#b88c58", kx, y - s * 0.12, s * 0.11, s * 0.03); kut(ctx, "#4a464a", kx - s * 0.03, y - s * 0.28, s * 0.06, s * 0.17);
  if (!SAHNE.bos) seated(ctx, x, y, s, { robe: "#6e4a34", inner: "#e6d8b8", hat: "takke", hatColor: "#8a2f2a", beard: "#3a2616", beardLen: 0.5, skin: "#b87e52", seed: 21, sash: "#3f5a4a", t, dir: 1, oturus: "bagdas", cushion: "#5a4632", expr: hiz ? "mutlu" : "saskin", say: sarki, talk: sarki, tut: [[0.17, -0.34], [0.27 - vur * 0.07, -0.5 - vur * 0.16], "open", "fist"] });
  kazanTers(ctx, kx, ky, s * 0.25, s * 0.27); if (SAHNE.bos) return;
  { const hx = x + (0.27 - vur * 0.07) * s, hy = y + (-0.52 - vur * 0.16) * s, a = 0.42 - vur * 1.15, ux = hx + Math.cos(a) * s * 0.26, uy = hy + Math.sin(a) * s * 0.26; cizgi(ctx, "#7a5230", s * 0.024, [hx - Math.cos(a) * s * 0.05, hy - Math.sin(a) * s * 0.05], [ux, uy]); ctx.save(); ctx.translate(ux, uy); ctx.rotate(a); kut(ctx, yatay(ctx, -s * 0.03, s * 0.03, "#3a3638", "#8a8688", "#3a3638"), -s * 0.03, -s * 0.05, s * 0.06, s * 0.13); ctx.restore();
    if (hiz && p > 0.76 && p < 0.92) for (let i = 0; i < 5; i++) { const g = -2.5 + i * 0.42, k = (p - 0.76) / 0.16; cizgi(ctx, `rgba(255,232,170,${1 - k})`, 1.5, [ux + Math.cos(g) * (5 + k * 6), uy + 5 + Math.sin(g) * (5 + k * 6)], [ux + Math.cos(g) * (10 + k * 10), uy + 5 + Math.sin(g) * (10 + k * 10)]); } }
  if (sarki) nota(ctx, x + s * 0.12, y - s * 0.78, t);
}
function kalayci(c, x, y) {   // kalaycı çırakları: tencereyi ateşte döndürürler
  const { ctx, t } = c; golge(ctx, x, y + 4, 44, 8); kut(ctx, yatay(ctx, x - 34, x + 34, "#6e5a44", "#a08664", "#5a4632"), x - 34, y - 22, 68, 24); oval(ctx, "#2a1a14", x, y - 22, 34, 8); for (let i = 0; i < 9; i++) oval(ctx, i % 2 ? "#e0601e" : "#8a2a10", x + (rs(i) - 0.5) * 52, y - 23 + (rs(i * 3) - 0.5) * 6, 6, 3); M.alevGur(ctx, x, y - 22, 22, 30, t, { n: 4 }); isik(ctx, x, y - 30, 74, "255,150,60", 0.26);
  for (const [d, i] of [[-1, 0], [1, 1]]) { const X = x + d * 62, Y = y - 2 + i * 6, h = boy(Y) * (0.8 + i * 0.05), q = t * 1.7 + i * 2, hx = 0.27, hy = -0.5 + Math.sin(q) * 0.015; cocuk(c, X, Y, { k: 0.8 + i * 0.05, dir: -d, robe: ["#5a6a4a", "#7a4a3a"][i], hat: "takke", hatColor: ["#c9b48a", "#3f5a6a"][i], seed: 30 + i * 4, kilik: "onluk", onlukRenk: "#8a7050", armTo: [hx, hy], backTo: [0.14, -0.47], look: 0.7 }); if (SAHNE.bos) continue;
    const ax = X - d * hx * h, ay = Y + hy * h, px = x + d * 16, py = y - 44 - i * 8 + Math.sin(q) * 2; cizgi(ctx, "#4a464a", 2.4, [ax + d * 6, ay - 3], [px + d * 15, py]); oval(ctx, "#5a2e16", px, py + 3, 17, 6.5); oval(ctx, yatay(ctx, px - 17, px + 17, "#8a8e92", "#f4f6f8", "#9aa0a6"), px, py, 17, 6); oval(ctx, "#c8ccd0", px, py, 13, 4.2); oval(ctx, "rgba(255,255,255,.85)", px + Math.cos(q * 2) * 7, py + Math.sin(q * 2) * 2, 4, 1.5); }
}
// meyveci: sepetleriyle sokağın sağında oturur
const MEYVE = [["#b8302a", 5.4], ["#c8a83a", 5.6], ["#5a2a52", 3], ["#8aa84a", 5.2]];
export const meyveSepet = (c, x, y, a, i) => { sepet(c, x, y, a, a * 0.7); const [r, k] = MEYVE[i % 4]; for (let j = 0; j < (k < 4 ? 34 : 15); j++) { const u = (rs(j * 3 + i) - 0.5) * 1.62, v = rs(j * 7 + i) * (1 - Math.abs(u) / 1.05), X = x + u * a, Y = y - a * 0.74 - v * a * 0.62; oval(c, koyu(r, 0.34), X, Y, k, k * 0.94); oval(c, acik(r, 0.1), X - k * 0.14, Y - k * 0.16, k * 0.74, k * 0.68); oval(c, "rgba(255,255,255,.4)", X - k * 0.3, Y - k * 0.36, k * 0.2, k * 0.14); } };
function meyveDur(c) { golge(c, 0, 6, 100, 13); meyveSepet(c, -66, -6, 30, 0); meyveSepet(c, 4, -8, 31, 1); meyveSepet(c, -34, 14, 30, 2); meyveSepet(c, 40, 13, 31, 3); }
function meyveci(c, x, y, kendi = true) { if (kendi) otur(c, x + 88, y + 4, boy(y) * 0.82, { ...MEYVECI, t: c.t, dir: -1, oturus: "bagdas", cushion: "#5a4632", pose: "lap" }); dongu(c.ctx, "carsi|meyve", 1, 0, x, y, [110, 70, 110, 26], meyveDur); }
const MEYVECI = { robe: "#4a5a34", inner: "#e8dcc0", hat: "sarik", beard: "#5a4a3a", beardLen: 0.5, skin: "#b87e52", seed: 27, sash: "#b8562e" };
const Meyve0 = c => meyveci(c, 1040, 712), Bakir0 = c => bakirci(c, 150, 716, 0.8);

// üzüm yüklü eşek: kulakları uzun, burnu ak, boyu attan bir karış kısa
const ESEK = { by: 0.86, kl: 0.98, bs: 1.12, pr: 0.35, gz: 1.05, ag: 1.06, ky: 0.92, kr: 0.02, yk: 0.98, en: 0.97, kul: 1.8, yl: "dik", kq: "kisa", bn: "#ece3d6", uc: "#6e665e" };
const salkim = (c, x, y, k, r) => { for (let j = 0; j < 13; j++) { const v = Math.floor(j / 3), u = (j % 3 - 1) * (1 - v * 0.17); oval(c, koyu(r, 0.32), x + u * k * 1.7, y + v * k * 1.5, k, k); oval(c, acik(r, 0.24), x + u * k * 1.7 - k * 0.22, y + v * k * 1.5 - k * 0.26, k * 0.5, k * 0.44); } };
export function esek(c, x, y, s, dir = 1, uzum = true) {
  dongu(c, `carsi|esek${uzum ? 1 : 0}|${Math.round(s)}`, 1, 0, x, y, [s * 0.85, s * 1.3, s, s * 0.12], z => {
    flatHorse(z, 0, 0, s, 1.1, { coat: "#9b9189", mane: "#4d453e", cins: ESEK, tack: { yular: { col: "#8a6a3a", metal: "#8a7440", rope: true } } });
    cokgen(z, "#7a2f26", [[-s * 0.3, -s * 0.78], [s * 0.17, -s * 0.76], [s * 0.19, -s * 0.58], [-s * 0.32, -s * 0.6]]); for (let i = 0; i < 6; i++) cizgi(z, i % 2 ? "#d8b46a" : "#e8dcc0", s * 0.012, [-s * 0.29 + i * s * 0.09, -s * 0.77], [-s * 0.31 + i * s * 0.096, -s * 0.59]); cokgen(z, dusey(z, -s * 0.92, -s * 0.76, "#a87a48", "#5a3a1e"), [[-s * 0.24, -s * 0.77], [-s * 0.21, -s * 0.9], [-s * 0.14, -s * 0.82], [s * 0.04, -s * 0.82], [s * 0.1, -s * 0.9], [s * 0.13, -s * 0.76]]);
    if (!uzum) return; sepet(z, -s * 0.06, -s * 0.36, s * 0.24, s * 0.36, "#a8824a"); for (let i = 0; i < 11; i++) salkim(z, -s * 0.06 + (rs(i * 3) - 0.5) * s * 0.4, -s * (0.79 - (i % 3) * 0.022), s * 0.017, i % 3 ? "#5a2a52" : "#9ab04e"); for (const q of [-0.15, 0.03]) cizgi(z, "#6a4a26", s * 0.016, [s * q, -s * 0.86], [s * q, -s * 0.7]);
  }, dir);
}
const elma = (c, x, y, k) => { golge(c, x, y + k * 0.8, k * 1.1, k * 0.3); oval(c, "#8a1f1c", x, y, k, k * 0.95); oval(c, "#d0463a", x - k * 0.2, y - k * 0.2, k * 0.64, k * 0.56); cizgi(c, "#4a3018", k * 0.2, [x, y - k * 0.8], [x + k * 0.2, y - k * 1.3]); };

const AN = {
  // esnaf doğrulur, kalabalıktan bir fısıltı geçer
  gelis0(c) {
    kisi(c, 262, 664, { ...halktan(4, c.t), dir: 1, ...GOGUS, look: 1 }); kisi(c, 330, 668, { ...halktan(6, c.t), dir: 1, ...KAVUS, look: 1 }); const sp = speaker(c.t, 0), y = 668, s = boy(y), hal = c.T > 1.2;
    kisi(c, 846, y, { ...halktan(7, c.t), dir: -1, look: 0.9, ...(hal && sp !== 1 ? FISILTI : KAVUS), say: sp === 0 }); kisi(c, 914, y, { ...halktan(10, c.t), dir: -1, look: 0.9, ...(sp === 1 ? FISILTI : KAVUS), say: sp === 1 }); if (hal && !SAHNE.bos) c.talk.push([[[_t("Şehzade!"), _t("Yol verin, yol!")]], [846, y - s * 1.12], [914, y - s * 1.12], 0]); heyet(c, 610);
  },
  // bakırcının çekici bir an susar, sonra neşelenir
  gelis1(c) { const u = c.T % 17; cift(c, 890, 664); bakirci(c, 372, 706, u < 4 ? 1 : u < 6.6 ? 0 : 1.5); heyet(c, 670, { bak: c.T > 3.4 ? -1 : 1 }); },
  // simitçi tablasını indirip yol verir; çocuk muhafızın kılıcına bakakalır, annesi çeker
  gelis2(c) {
    const { ctx, t } = c, y = 676, s = boy(y), x = 392; kisi(c, x, y, { robe: "#a8874e", inner: "#efe6d2", hat: "takke", hatColor: "#f1ead8", beard: "#2a1a10", beardLen: 0.4, seed: 33, sade: true, kilik: "onluk", onlukRenk: "#efe6d2", dir: 1, armTo: [0.24, -0.5], backTo: [0.1, -0.49], look: 0.8, expr: "mutlu" }); if (!SAHNE.bos) sinTepsi(ctx, x + s * 0.2, y - s * 0.52, s * 0.21);
    heyet(c, 566); const q = 0.5 + 0.5 * Math.sin(t * 1.9); cocuk(c, 752 + q * 3, 694, { dir: -1, robe: "#3f6a7a", hat: "takke", hatColor: "#b8402a", seed: 41, expr: "saskin", look: 1, backTo: [-0.05, -0.42], armTo: [0.16, -0.62] }); kisi(c, 812, 696, { act: "bend", t: t * 0.3, dir: -1, robe: "#7a3a5a", hat: "yasmak", seed: 44, armTo: [0.3, -0.37 - q * 0.012], backTo: [0.2, -0.4] });
  },
  // çini tezgâhının önü kalabalık; usta tabağı güneşe tutar
  gelis3(c) {
    const { ctx, t } = c, y = 670, s = boy(y), x = 706, q = Math.sin(t * 1.2) * 0.012; kisi(c, 634, 666, { ...halktan(6, t), dir: 1, look: 1, ...KAVUS }); kisi(c, 782, 664, { ...halktan(5, t), dir: -1, look: 1, armTo: [0.02, -0.7], backTo: [-0.035, -0.555] });
    kisi(c, x, y, { ...MEHMED, sade: true, dir: 1, armTo: [0.17, -1.0 + q], backTo: [-0.04, -0.5], expr: "gururlu", look: 0.6 }); if (!SAHNE.bos) { const X = x + s * 0.19, Y = y - s * (1.09 - q); tabak(ctx, X, Y, s * 0.115, 0); isik(ctx, X - 6, Y - 8, 34, "255,250,220", 0.4 + 0.2 * Math.sin(t * 2.4)); const g = 0.6 + 0.4 * Math.sin(t * 2.4); for (const [a, b] of [[14, 0], [0, 14]]) { cizgi(ctx, `rgba(255,255,240,${g})`, 1.6, [X - 6 - a, Y - 8 - b], [X - 6 + a, Y - 8 + b]); } }
    kisi(c, 588, 686, { ...halktan(10, t), dir: 1, look: 1, ...BAGLI }); kisi(c, 838, 684, { ...halktan(2, t), dir: -1, look: 1, ...KAVUS }); heyet(c, 420, { yol: 180 });
  },
  // baharatçının önünde genzi yanar; esnafın selamı daha içten
  gelis4(c) {
    kisi(c, 452, 664, { ...halktan(4, c.t), dir: -1, ...GOGUS, look: 1, expr: "mutlu" }); kisi(c, 516, 668, { ...halktan(0, c.t), dir: -1, ...GOGUS, look: 1, expr: "mutlu" }); cift(c, 800, 662);
    heyet(c, 262, { yol: 170, bak: -1, el: T => (T % 9) < 5.5 ? { armTo: [0.075, -0.855], backTo: [-0.03, -0.495], expr: "saskin" } : { ...KAVUS, expr: "mutlu" } }); if (!SAHNE.bos) for (let i = 0; i < 6; i++) { const k = (c.t * 0.16 + i / 6) % 1; oval(c.ctx, `rgba(${i % 2 ? "214,150,60" : "190,110,60"},${0.16 * Math.sin(k * Math.PI)})`, 90 + i * 14 + k * 80, 600 - k * 34 + Math.sin(k * 6 + i) * 8, 16 + k * 16, 8 + k * 7); }
  },
  // fırından ekmek kokusu; çiniciler tabakları güneşe diziyor
  gez0(c) {
    const { ctx, t } = c; kisi(c, 1130, 660, { ...halktan(3, t), dir: -1, armTo: [0.16, -0.53], backTo: [0.05, -0.525], look: 0.7 }); if (!SAHNE.bos) somun(ctx, 1130 - 0.13 * boy(660), 660 - 0.55 * boy(660), 12, 1); const q = 0.5 + 0.5 * Math.sin(t * 0.9), x = 832, y = 660, h = boy(y) * 0.8; cocuk(c, x, y, { act: "bend", t: t * 0.4, k: 0.8, dir: -1, robe: "#4f6a7a", hat: "takke", hatColor: "#e0d2b0", seed: 52, armTo: [0.36, -0.36 + q * 0.05], backTo: [0.24, -0.4] }); if (!SAHNE.bos) tabak(ctx, x - h * 0.4, y - h * (0.36 - q * 0.05), 13, 1, 0.9); cift(c, 250, 664); heyet(c, 520, { yol: 170 });
  },
  // bezzaz ipeği açıp kapatır, kadınlar yoklar; şehzadeyi görünce susar, fısıldaşırlar
  gez1(c) {
    const T = c.T, y = 654, s = boy(y), bakis = T > 3.6, fis = T > 5.4, sp = speaker(c.t, 0), tut = (x, d) => ({ armTo: [Math.abs((d > 0 ? 474 : 524) - x) / s, -0.46 + Math.sin(c.t * 2.6 + x) * 0.02], backTo: [-0.03, -0.495] });
    kisi(c, 444, y, { ...halktan(3, c.t), dir: 1, look: 0.9, robe: "#6a3f52", ...(fis ? sp === 0 ? FISILTI : KAVUS : tut(444, 1)), say: fis ? sp === 0 : undefined }); kisi(c, 552, y, { ...halktan(6, c.t), dir: -1, look: bakis && !fis ? -0.9 : 0.8, ...(fis ? sp === 1 ? FISILTI : KAVUS : tut(552, -1)), say: fis ? sp === 1 : undefined }); if (fis && !SAHNE.bos) c.talk.push([[[_t("Şehzade bu!"), _t("Ne kadar da genç…")]], [444, y - s * 1.12], [552, y - s * 1.12], 0]); heyet(c, 800, { d: -1 });
  },
  // usta tabağa tek hamlede bir lale çizer, çırağı nefesini tutar
  gez2(c) {
    const { ctx, t } = c, x = 690, y = 706, s = boy(y) * 0.82, u = t % 11, cek = yum((u - 2.4) / 2.6), bat = u < 2.2 || u > 10.4, L = [[0, 10], [0.4, 1], [-3.4, -3], [-3, -9.6], [0, -13], [3, -9.6], [3.4, -3], [0.6, 1]], px = x + s * 0.42, py = y - s * 0.4, r = s * 0.17, n = cek * (L.length - 1), k = Math.floor(n), p0 = L[k], p1 = L[Math.min(k + 1, L.length - 1)], uc = [px + (p0[0] + (p1[0] - p0[0]) * (n - k)) * r / 16, py + (p0[1] + (p1[1] - p0[1]) * (n - k)) * r / 16], el = bat ? [x + s * 0.3, y - s * 0.17 - Math.abs(Math.sin(u * 3)) * 5] : u > 5.4 ? [x + s * 0.2, y - s * 0.42] : [uc[0] - 6, uc[1] - 9];
    dongu(ctx, "carsi|boya", 1, 0, x, y, [30, 60, 130, 22], z => { cokgen(z, "#b8985a", [[-10, -8], [118, -8], [126, 16], [-18, 16]]); for (let i = 0; i < 15; i++) cizgi(z, "rgba(90,60,24,.3)", 1, [-8 + i * 9, -8], [-14 + i * 10, 16]); golge(z, s * 0.42, 2, 22, 5); kut(z, yatay(z, s * 0.42 - 5, s * 0.42 + 5, "#8a5e34", "#4e3218"), s * 0.42 - 5, -s * 0.2, 10, s * 0.2); oval(z, "#9a6c3e", s * 0.42, -s * 0.21, 20, 5); });
    if (!SAHNE.bos) seated(ctx, x, y, s, { ...MEHMED, t, dir: 1, oturus: "bagdas", cushion: "#5a4632", expr: "sogukkanli", tut: [[0.19, -0.33], [(el[0] - x) / s, (el[1] - y) / s], "open", "fist"] });
    for (const [a, q] of [[0.27, "#24539a"], [0.72, "#2f9aa0"], [0.86, "#b8342a"]]) { oval(ctx, "#8a4a2a", x + a * s, y + 6, 8.6, 5); oval(ctx, "#efe4cc", x + a * s, y + 3.2, 8.6, 3.4); oval(ctx, q, x + a * s, y + 3.4, 6.8, 2.4); }
    // tabak: dalları, yaprakları çizilmiş; ortadaki lale fırçanın altında belirir
    ctx.save(); ctx.translate(px, py); ctx.rotate(-0.16); ctx.scale(0.86, 1); ctx.translate(-px, -py); oval(ctx, "rgba(26,14,6,.35)", px + 1.6, py + 2, r * 1.03, r); oval(ctx, "#fbf8ee", px, py, r, r); ctx.strokeStyle = "#2f9aa0"; ctx.lineWidth = r * 0.17; ctx.beginPath(); ctx.arc(px, py, r * 0.87, 0, TAU); ctx.stroke(); ctx.strokeStyle = "#23508f"; ctx.lineWidth = r * 0.045; for (const k of [0.97, 0.77]) { ctx.beginPath(); ctx.arc(px, py, r * k, 0, TAU); ctx.stroke(); } for (let i = 0; i < 30; i++) oval(ctx, "#f4f0e0", px + Math.cos(i / 30 * TAU) * r * 0.87, py + Math.sin(i / 30 * TAU) * r * 0.87, r * 0.035, r * 0.055, i / 30 * TAU);
    for (const d of [-1, 1]) { ctx.strokeStyle = "#3a7a4a"; ctx.lineWidth = r * 0.055; ctx.beginPath(); ctx.moveTo(px, py + r * 0.66); ctx.bezierCurveTo(px + d * r * 0.2, py + r * 0.4, px + d * r * 0.5, py + r * 0.24, px + d * r * 0.46, py - r * 0.16); ctx.stroke(); oval(ctx, "#4a8a56", px + d * r * 0.28, py + r * 0.46, r * 0.24, r * 0.065, -d * 0.62); for (let i = 0; i < 5; i++) oval(ctx, "#b8342a", px + d * r * 0.46 + Math.cos(i * TAU / 5) * r * 0.1, py - r * 0.24 + Math.sin(i * TAU / 5) * r * 0.1, r * 0.075, r * 0.075); oval(ctx, "#f0c050", px + d * r * 0.46, py - r * 0.24, r * 0.05, r * 0.05); }
    if (cek > 0) { ctx.strokeStyle = "#1f4f9c"; ctx.lineWidth = r * 0.1; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(px + L[0][0] * r / 16, py + L[0][1] * r / 16); for (let i = 1; i <= k; i++) ctx.lineTo(px + L[i][0] * r / 16, py + L[i][1] * r / 16); ctx.lineTo(...uc); ctx.stroke(); if (cek >= 1) { ctx.fillStyle = "#2f6ab8"; ctx.beginPath(); ctx.moveTo(px, py + r * 0.06); ctx.bezierCurveTo(px - r * 0.34, py - r * 0.1, px - r * 0.24, py - r * 0.5, px, py - r * 0.7); ctx.bezierCurveTo(px + r * 0.24, py - r * 0.5, px + r * 0.34, py - r * 0.1, px, py + r * 0.06); ctx.fill(); cizgi(ctx, "#8fb8e4", r * 0.045, [px, py - r * 0.52], [px, py - r * 0.06]); } }
    ctx.restore();
    if (!SAHNE.bos) { const X = bat ? x + s * 0.27 : u > 5.4 ? el[0] + 8 : uc[0], Y = bat ? y + 1 - Math.abs(Math.sin(u * 3)) * 5 : u > 5.4 ? el[1] + 12 : uc[1]; cizgi(ctx, "#7a5230", 2, [el[0] - (X - el[0]) * 0.8, el[1] - (Y - el[1]) * 0.9], [X, Y]); cizgi(ctx, "#1f4f9c", 2.6, [X - (X - el[0]) * 0.2, Y - 3], [X, Y]); }
    cocuk(c, 838, 704, { act: "bend", t: 0.4, k: 0.78, dir: -1, robe: "#6a7a4a", hat: "takke", hatColor: "#b8402a", seed: 54, armTo: [0.13, -0.32], backTo: [0.04, -0.32], expr: "saskin" }); cift(c, 196, 664); heyet(c, 470);
  },
  // bakırcı şarkısına çekiciyle usul tutar; kalaycı çırakları tencere döndürür
  gez3(c) { cift(c, 1010, 662); bakirci(c, 330, 704, 1, true); kalayci(c, 610, 704); heyet(c, 850, { d: -1, tek: 1, yol: 160 }); },
  // köylünün üzümü: fiyat düşer, yüzü asılır; sonunda bir kadın hepsini alır
  gez4(c) {
    const { ctx, t } = c, T = c.T % 20, al = T > 8, sp = speaker(t, 0), y = 690, s = boy(y); kisi(c, 948 + (al ? Math.min(1, (T - 8) / 4) * 90 : 0), 672, { ...halktan(4, t), act: al && T < 12 ? "walk" : "stand", dir: al ? 1 : -1, ...(al ? {} : BAGLI), look: 0.8 });
    esek(ctx, 528, 692, 122); kisi(c, 684, y, { robe: "#8a6c46", inner: "#e4d6b4", sash: "#a8482e", hat: "keceli", hatColor: "#cdbb98", skin: "#b0764a", beard: "#4a3422", beardLen: 0.5, brow: "#2a1c12", seed: 5, kilik: "aba", dir: 1, expr: "uzgun", ...(al ? { armTo: [0.24, -0.53], backTo: [-0.03, -0.495] } : KAVUS), say: sp === 0, look: 0.7 });
    if (al) kisi(c, 774, y, { robe: "#2f5f5a", hat: "yasmak", seed: 14, dir: -1, armTo: [0.25, -0.55], backTo: [0.03, -0.5], look: 0.8 }); else kisi(c, 782, y, { ...halktan(3, t), dir: -1, look: 0.7, ...KAVUS }); if (al && !SAHNE.bos) for (let i = 0; i < 3; i++) oval(ctx, i ? "#d8dde2" : "#f0f4f6", 728 + i * 4 - 4, y - s * 0.56 - i, 3, 1.6);
    if (!SAHNE.bos) c.talk.push([[[_t("Kütahya üzümü, bal gibi!"), _t("Yarı fiyatına alırım.")], [_t("Kurtarmaz, ağam."), _t("Hepsini ben alıyorum.")]], [684, y - s * 1.12], [778, y - s * 1.12], 0]); heyet(c, 318);
  },
  // dellal eski kılıcı havaya kaldırıp bağırır; kimse almaz
  gez5(c) {
    const { ctx, t } = c, y = 684, s = boy(y), x = 640, q = Math.sin(t * 1.6) * 0.02, sp = speaker(t, 0); kisi(c, 540, 670, { ...halktan(2, t), dir: 1, ...BAGLI, look: 0.8, expr: "supheli" }); kisi(c, 742, 668, { ...halktan(5, t), dir: -1, ...KAVUS, look: 0.8, expr: "supheli" }); kisi(c, wrap(820 + t * 0.476 * boy(676) * 0.9, 820, 1300), 676, { ...halktan(7, t), act: "walk", t: t * 0.9, dir: 1 });
    kisi(c, x, y, { robe: "#8a3a2a", inner: "#efe3c8", hat: "sarik", beard: "#3a2414", beardLen: 0.5, skin: "#c08a60", seed: 61, sash: "#d8a83e", sade: true, dir: 1, act: "talk", say: sp !== 1, armTo: [0.23, -0.98 + q], backTo: [-0.17, -0.6], expr: "saskin" }); if (!SAHNE.bos) { const X = x + s * 0.24, Y = y - s * (1.0 - q); kilic(ctx, X, Y, -1.05 + q * 2, s * 0.56); for (let i = 0; i < 6; i++) oval(ctx, "rgba(140,74,30,.55)", X + Math.cos(-1.1) * s * (0.12 + i * 0.07), Y + Math.sin(-1.1) * s * (0.12 + i * 0.07) - 1, 2.4, 1.2, 1); c.talk.push([[[_t("Kırk akçe!"), ""], [_t("Kırk beş! Acem seferinden kalma!"), _t("Paslı bu, dellal.")]], [x, y - s * 1.36], [742, 668 - boy(668) * 1.12], 0]); } heyet(c, 340);
  },
  // muhtesip fırının önünde: kalfası ekmeği tartar, fırıncı titrer
  teftis0(c) {
    const { ctx, t } = c, y = 688, s = boy(y), x = 948, tit = Math.sin(t * 31) * 0.9; kisi(c, 858, y, { ...bak("muhtesip"), dir: 1, ...BAGLI, look: 0.7, expr: "supheli" }); kisi(c, x, 686, { robe: "#3f5a4a", hat: "takke", beard: null, biyik: "#2a1a10", seed: 66, sade: true, dir: 1, armTo: [0.3, -0.84], backTo: [-0.03, -0.5], look: 0.7 });
    if (!SAHNE.bos) { const X = x + s * 0.33, Y = 686 - s * 0.85; terazi(ctx, X, Y, 27, -0.13 + Math.sin(t * 1.3) * 0.02); const a = -0.13; somun(ctx, X + 27 * Math.cos(a), Y + 4 + 27 * Math.sin(a) + 20, 10.5, 1); for (const q of [-6, 2]) kut(ctx, "#5a5450", X - 27 * Math.cos(a) + q, Y + 4 - 27 * Math.sin(a) + 13, 5, 9); }
    kisi(c, 1072 + tit, y - 2, { ...HASAN, dir: -1, armTo: [0.05, -0.62], backTo: [-0.03, -0.6], expr: "endiseli" }); heyet(c, 730, { tek: 1, yol: 160 }); kisi(c, 1150, 664, { ...halktan(3, t), dir: -1, ...KAVUS, look: 0.8 }); kisi(c, 520, 664, { ...halktan(0, t), dir: 1, ...KAVUS, look: 0.9 });
  },
  // kasap narhın üstünde satmış: alıcı bağırır, kasap diklenir
  teftis1(c) {
    const { ctx, t } = c, sp = speaker(t, 0), q = Math.sin(t * 5) * 0.025, y = 688, s = boy(y); for (const [i, x, d] of [[2, 604, 1], [9, 1010, -1], [8, 1066, -1]]) kisi(c, x, 660 + (i % 3) * 3, { ...halktan(i, t), dir: d, ...KAVUS, look: 0.9 });
    dongu(ctx, "carsi|kasap", 1, 0, 872, 676, [70, 176, 90, 20], kasapDur); kisi(c, 842, 684, { robe: "#7a3a30", inner: "#efe3c8", hat: "takke", hatColor: "#e8dcc0", beard: "#2a1a10", beardLen: 0.5, seed: 71, sade: true, kilik: "onluk", onlukRenk: "#e6dcc6", dir: -1, act: "talk", say: sp === 1, expr: "ofkeli", armTo: [0.27, -0.7 + (sp === 1 ? q : 0)], backTo: [-0.18, -0.56] });
    kisi(c, 716, y, { ...halktan(4, t), sade: true, dir: 1, act: "talk", say: sp === 0, expr: "ofkeli", armTo: [0.25, -0.9 + (sp === 0 ? q : 0)], backTo: [-0.03, -0.5] }); if (!SAHNE.bos) c.talk.push([[[_t("Narhın üstünde sattın!"), _t("Koyunu Afyon'dan ben getirdim!")]], [716, y - s * 1.14], [842, 684 - s * 1.14], 0]); kisi(c, 520, y, { ...bak("muhtesip"), dir: -1, ...BAGLI, look: 0.7 }); heyet(c, 390, { yol: 180, tek: 1 });
  },
  // muhtesip kumaşı arşınla ölçer; bezzaz mektubunu gösterip yemin eder
  teftis2(c) {
    const { ctx, t } = c, y = 652, s = boy(y), x = 440, q = 0.5 + 0.5 * Math.sin(t * 1.1), e = 0.03 + q * 0.03; if (!SAHNE.bos && SAHNE.kim !== "muhtesip") { kisi(c, x, y, { ...bak("muhtesip"), dir: 1, look: 0.8, armTo: [0.27, -0.64], backTo: [e, -0.63] }); const Y = y - s * 0.645; cizgi(ctx, "#5a3418", 4.4, [x + s * e - 4, Y], [x + s * e + 52, Y]); cizgi(ctx, "#c99a5c", 2.4, [x + s * e - 4, Y - 0.6], [x + s * e + 52, Y - 0.6]); for (let i = 0; i < 9; i++) cizgi(ctx, "#4a2a12", 0.9, [x + s * e - 2 + i * 6.6, Y - 2], [x + s * e - 2 + i * 6.6, Y + 1.6]); }
    { const X = 576, Z = 660, h = boy(Z); kisi(c, X, Z, { ...ISMAIL, sade: true, dir: 1, expr: "endiseli", armTo: [0.26, -0.72 + Math.sin(t * 3) * 0.012], backTo: [0.02, -0.665], say: true, talk: true }); if (!SAHNE.bos) { ctx.save(); ctx.translate(X + h * 0.28, Z - h * 0.8); ctx.rotate(0.14 + Math.sin(t * 3) * 0.04); cokgen(ctx, "#fbf2da", [[-9, -13], [9, -13], [9, 13], [-9, 13]], "#b99c66", 0.8); for (let i = 0; i < 5; i++) cizgi(ctx, "rgba(50,32,22,.7)", 1, [-6, -8 + i * 3.6], [6 - (i % 2) * 3, -8 + i * 3.6]); oval(ctx, "rgba(40,50,96,.8)", 4, 10, 2.4, 1.8); ctx.restore(); } } kisi(c, 300, 666, { ...halktan(5, t), dir: 1, ...KAVUS, look: 0.9 }); heyet(c, 770, { d: -1, tek: 1 });
  },
  // elma çalan çocuk ayağının dibine düşer; simitler dağılır, meyveci koşarak gelir
  ali(c) {
    const { ctx, t, T } = c, y = 704, v = 0.476 * boy(694) * 1.75, X = Math.max(792, 1010 - v * T), ko = X > 793; if (SAHNE.bos) return; for (const [i, x, d] of [[3, 420, 1], [10, 356, 1]]) kisi(c, x, 664 + (i % 3) * 2, { ...halktan(i, t), dir: d, ...KAVUS, look: 0.9 });
    kisi(c, X, 694, { ...MEYVECI, sade: true, act: ko ? "walk" : "talk", run: ko, t: ko ? t * 1.3 : t, dir: -1, say: ko ? undefined : speaker(t, 0) === 0, expr: "ofkeli", ...(ko ? {} : { armTo: [0.3, -0.72 + Math.sin(t * 6) * 0.02], backTo: [-0.18, -0.56] }) }); if (!ko) c.talk.push([[[_t("Tutun şu hırsızı!"), ""]], [792, 694 - boy(694) * 1.14], [792, 694 - boy(694) * 1.14], 0]);
    heyet(c, 540, { yol: 0 }); otur(c, 652, y, boy(y) * 0.6, { robe: "#9a6a3a", inner: "#e6d8b8", hat: "takke", hatColor: "#7a2a2a", genc: true, beard: null, biyik: null, seed: 9, t, dir: -1, oturus: "dik", cushion: false, expr: "uzgun", tut: [[-0.2, -0.14], [0.2, -0.1], "rest", "rest"] });
    dokuntu(c);
  },
  // çocuğu meyveciye verdin: ağlayarak kaçıyor, meyveci tezgâhına dönüyor
  ali_kac(c) {
    const { t, T } = c, v = 0.476 * boy(692) * 0.64 * 2, x = 690 + Math.max(0, T - 1.6) * v, mx = Math.min(1010, 800 + Math.max(0, T - 3.4) * 0.476 * boy(694)); if (SAHNE.bos) return; dokuntu(c); heyet(c, 500, { yol: 0 });
    if (x < 1270) cocuk(c, x, 692, { ...ALI, act: T > 1.6 ? "walk" : "stand", run: T > 1.6, t: T > 1.6 ? t * 1.7 : t, dir: T > 1.6 ? 1 : -1, expr: "uzgun", agla: true, ...(T > 1.6 ? {} : { armTo: [0.05, -0.86], backTo: [-0.05, -0.46] }) }); kisi(c, mx, 696, { ...MEYVECI, sade: true, act: T > 3.4 && mx < 1010 ? "walk" : "stand", dir: T > 3.4 ? 1 : -1, expr: "ofkeli", ...(T > 3.4 ? {} : { armTo: [0.26, -0.72], backTo: [-0.18, -0.56] }) });
  },
  // borcunu ödedin: çocuk simitlerini toplarken adını söylüyor, meyveci söylene söylene gidiyor
  ali_topla(c) {
    const { t, T } = c, mx = Math.min(1010, 800 + Math.max(0, T - 0.8) * 0.476 * boy(696)); if (SAHNE.bos) return; dokuntu(c, Math.min(6, Math.floor(T / 2.2))); heyet(c, 520, { yol: 0 }); cocuk(c, 668, 700, { ...ALI, act: "bend", t: t * 0.6, dir: 1, armTo: [0.3, -0.33 + 0.05 * Math.sin(t * 2.8)], backTo: [0.2, -0.4], expr: "mutlu", say: Math.sin(t * 0.8) > 0 }); kisi(c, mx, 696, { ...MEYVECI, sade: true, act: mx < 1010 ? "walk" : "stand", dir: 1, ...(mx < 1010 ? {} : KAVUS) });
  },
  // başını çevirdin: meyveci çocuğu köşede yakalıyor
  ali_gec(c) {
    const { t, T } = c, q = Math.max(150, 520 - T * 0.476 * boy(690)); if (SAHNE.bos) return; dokuntu(c); kisi(c, 884, 694, { ...MEYVECI, sade: true, dir: -1, expr: "ofkeli", armTo: [0.2, -0.56], backTo: [-0.18, -0.56] }); cocuk(c, 844, 698, { ...ALI, dir: 1, expr: "uzgun", armTo: [0.05, -0.86], backTo: [-0.05, -0.46] });
    if (q > 150) { const y = 690, s = boy(y); hooks.yoldas(c.ctx, q, y, s, t, -1); kisi(c, q, y, { ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined, act: "walk", dir: -1 }); } else heyet(c, 150, { yol: 0, d: -1, tek: 1 });
  },
  // Ali tablasını bırakıp koşmuş, konuşuyorsunuz
  ali1(c) { cift(c, 210, 664); heyet(c, 540, { tek: 1, yol: 60 }); ali(c, 636, 692); if (!SAHNE.bos) { golge(c.ctx, 742, 700, 34, 6); kut(c.ctx, yatay(c.ctx, 728, 756, "#8a5e34", "#4e3218"), 728, 670, 28, 30); sinTepsi(c.ctx, 742, 668, 34); } },
  ali2(c) { cift(c, 700, 664); heyet(c, 322, { tek: 1, yol: 60, d: -1 }); ali(c, 224, 692, 1, "#4a5a6a"); },
  musa(c) { cift(c, 700, 664); },
};
const ALI = { robe: "#9a6a3a", hat: "takke", hatColor: "#7a2a2a", seed: 9 };
function dokuntu(c, al = 0) {   // yere düşen tabla, dağılan simitler (al: kaçı toplandı) ve elma
  const { ctx } = c; ctx.save(); ctx.translate(716, 712); ctx.rotate(-0.12); oval(ctx, "rgba(26,14,6,.3)", 2, 5, 34, 9); oval(ctx, "#6a4422", 0, 2.4, 33, 8.6); oval(ctx, "#a87440", 0, 0, 33, 8.4); oval(ctx, "#8a5c2e", 0, 0, 29, 7); ctx.restore(); for (let i = 0; i < al; i++) simit(ctx, 700 + (i % 3) * 14, 712 - (i % 2) * 5, 7.4, 0.44);
  for (const [a, b] of [[610, 722], [640, 730], [676, 724], [700, 734], [742, 726], [770, 716], [590, 712], [724, 709]].slice(al)) { golge(ctx, a, b + 2, 8, 2.4); simit(ctx, a, b, 7.4, 0.44); } if (!al) elma(ctx, 618, 706, 5.4);
}
const ali = (c, x, y, d = -1, robe = "#9a6a3a") => { const sp = Math.sin(c.t * 0.9) > -0.2; cocuk(c, x, y, { act: "talk", dir: d, robe, hat: "takke", hatColor: "#7a2a2a", seed: 9, say: sp, expr: "mutlu", armTo: [0.17 + 0.03 * Math.sin(c.t * 2.2), -0.55], backTo: [-0.04, -0.46], look: 0.4 }); };
function kasapDur(c) {   // kasap sehpası: askıda iki but, altında kütük ve satır
  golge(c, 10, 2, 74, 10); for (const x of [-46, 66]) { kut(c, yatay(c, x - 3, x + 3, "#8a5e34", "#4e3218"), x - 3, -146, 6, 148); cizgi(c, "#6a4422", 4, [x, -20], [x + (x < 0 ? -12 : 12), 2]); } kut(c, dusey(c, -150, -142, "#a87a48", "#5a3a1e"), -54, -150, 128, 8);
  for (const [x, k] of [[-8, 1], [34, 0.9]]) { cizgi(c, "#5a5658", 2, [x, -142], [x, -130]); c.fillStyle = yatay(c, x - 15 * k, x + 15 * k, "#a8524a", [0.35, "#d98a7a"], [0.7, "#b8605a"], [1, "#843a36"]); c.beginPath(); c.moveTo(x - 3, -131); c.bezierCurveTo(x - 5, -112, x - 18 * k, -100, x - 15 * k, -78 * k - 6); c.bezierCurveTo(x - 10 * k, -66 * k - 4, x + 12 * k, -66 * k - 4, x + 16 * k, -82 * k - 4); c.bezierCurveTo(x + 17 * k, -100, x + 5, -112, x + 3, -131); c.closePath(); c.fill(); cizgi(c, "#f0e2cc", 3, [x, -130], [x, -120]); c.fillStyle = "rgba(250,236,214,.62)"; c.beginPath(); c.moveTo(x - 9 * k, -92); c.quadraticCurveTo(x, -98, x + 8 * k, -84); c.quadraticCurveTo(x, -86, x - 9 * k, -92); c.fill(); }
  kut(c, yatay(c, -2, 46, "#8a5e34", [0.4, "#b98654"], "#5a3a1e"), -2, -42, 48, 44); oval(c, "#d8b078", 22, -42, 24, 7); oval(c, "rgba(120,80,40,.4)", 22, -42, 14, 4); c.save(); c.translate(30, -47); c.rotate(-0.3); kut(c, "#c4ccd2", -20, -7, 22, 12); kut(c, "#5a3a1e", 2, -4, 15, 5); c.restore();
}

export function sokak(c) {
  const { ctx } = c, an = SEHIR.an, f = AN[an] || (an.startsWith("musa") ? AN.musa : null), yurur = MEWALK.on || c.o.meWalk; c.T = SEHIR.at ? Math.max(0, c.t - SEHIR.at) : c.t;
  gecen(c, !/^(ali|gelis2)/.test(an)); if (f && !yurur) f(c); else { cift(c, 420, 664); if (/^(geziyor|teftise)$/.test(an) && !yurur) { const q = 330 + c.T * 0.476 * boy(690), y = 688; if (an === "teftise") kisi(c, q + 196, y, { ...bak("muhtesip"), act: "walk", dir: 1 }); c.T = 0; heyet(c, q + 0.6, { yol: 0.6 }); } }
  if (!/^(gelis1|gelis4|gez3|ali2)$/.test(an)) Bakir0(c); if (/^ali(_|$)/.test(an)) dongu(ctx, "carsi|meyve", 1, 0, 1040, 712, [110, 70, 110, 26], meyveDur); else if (!/^(teftis0|gez0)$/.test(an)) Meyve0(c);
}
export function gececi(c) {   // kepenkler inik: bekçi feneriyle dolaşır, direklerde kandiller
  const { ctx, t } = c; for (const x of [203, 599, 995]) { kut(ctx, "#3a2a1e", x - 1, 440, 2, 14); oval(ctx, "#ffd87a", x, 463, 6, 9); kut(ctx, "#3a3436", x - 7, 452, 14, 3); kut(ctx, "#3a3436", x - 7, 472, 14, 3); for (const d of [-6, 6]) cizgi(ctx, "#3a3436", 1.2, [x + d, 454], [x + d, 473]); c.lamps.push([x, 463, 130]); }
  if (SEHIR.an === "uyari" && !MEWALK.on && !c.o.meWalk && !SAHNE.bos) { c.T = SEHIR.at ? Math.max(0, t - SEHIR.at) : t; const Y = 700, S = boy(Y), sol = Math.min(1, c.T / 1.6), X = 470 + sol * 84; muhafiz(c, 716, Y - 8, -1, "stand", 1); kisi(c, 640, Y, { ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined, dir: -1, ...KAVUS, look: 0.6 }); kisi(c, X, Y - 2, { ...bak("muhafiz"), act: sol < 1 ? "walk" : "carry", dir: 1, seed: 11, rank: undefined, sade: true, kim: undefined, yuk: "fener", say: sol >= 1 }); c.lamps.push([X + S * 0.19, Y - S * 0.42, 170]); return; }
  const y = 684, s = boy(y), v = 0.476 * s * 0.6, L = 760, u = ((t * v) % (2 * L) + 2 * L) % (2 * L), d = u < L ? 1 : -1, x = 220 + (u < L ? u : 2 * L - u); kisi(c, x, y, { act: "carry", t: t * 0.6, dir: d, robe: "#4a4034", hat: "takke", hatColor: "#6a2f26", beard: "#8a8078", seed: 77, yuk: "fener", sade: true, kilik: "aba" }); if (!SAHNE.bos) c.lamps.push([x + d * s * 0.19, y - s * 0.42, 150]);
}
