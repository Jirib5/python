// filmkavga3.js (2.71): zaman atlamasının ikinci yarısı. Gece yarısı kapıda ayak sesleri ve kement; sonra seçilen yolun sonu (devrilen kazanlar, kapıda Sokollu, celladı durduran Murad, düşen kadeh); en son gece vakti taht.
// Oda gece renkleriyle bir kez boyanır; kapının ardı ayrı bir kattır, kapı kanadı açılınca meşale ışığı içeri dolar.
import { kut, oval, cokgen, cizgi, dusey, yatay, koyu, acik, kat, rs, kirp, siva, tasDuvar, tahta, cini, ciniBordur, kemerYol, kemerTas, hali, pencere, tasYer, alevGur, alev, mum, buhar } from "./mimari.js";
import { FW, FH, TAU, F, BOY, sahne, tabaka, arasi, orta, sirtOturan } from "./filmkit.js";
import { carp, parla, titre, yuva, darMi, boyu, simsek, cakim, kagitYuz } from "./filmkavga.js";
import { kazanKaldir } from "./filmisyan.js";
import { tahtOdasi, kapiAksam, penIci, askiKandil, PEN, UST, SAMDAN, TAHTYER, ASKI } from "./tahtart.js";
import { geceDur } from "./icoda.js";
import { uyuyan } from "./uyuyan.js";
import { kalemliEl } from "./elbuyuk.js";
import { tugra } from "./tugra.js";
import { tahtFigur } from "./sehzadeler.js";
import { princeLook } from "./yillar.js";
import { drawTalker, LOOKS } from "./talker.js";
import { person } from "./life.js";
import { seated } from "./oturan.js";
import { dirsek, kol, kapsul } from "./insan.js";
import { derin } from "./derin.js";
import { hat } from "./hat.js";
import { k01 } from "./canli.js";

export * from "./filmkavga.js";      // gerilim.js filmin bütün karelerini tek paketle, bu kapıdan alır
export * from "./filmkavga2.js";
export const kazan = (c, w, h, t) => kazanKaldir(c, w, h, t, { m: 0 });

// ---------- kapılı oda: karşı duvar 6,6 m ötede, ortada iki kanatlı kapı
const ZD = 6.6, MD = 900 / ZD, YD = 330 + 1.65 * MD, KE = 1.02, KH = 2.5, KX = KE * MD, KT = YD - KH * MD, P = F.P, M = F.m, yerY = Z => P(0, 0, Z)[1];
function sekizYildiz(c, x, y, r, dol, cz) { c.fillStyle = dol; c.strokeStyle = cz; c.lineWidth = r * 0.12; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - Math.PI / 2, q = i % 2 ? r * 0.765 : r; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); }
// tek kanat, santimetreyle: ceviz çerçeve, sedef kakmalı geçmeler
let KNT = null;
function kanatTuval() {
  if (KNT) return KNT; const v = document.createElement("canvas"); v.width = 408; v.height = 1000; const c = v.getContext("2d"); c.scale(4, 4); c.lineJoin = c.lineCap = "round"; tahta(c, 0, 0, 102, 250, "#6b3f24", 26, { dik: true, toh: 3 }); c.strokeStyle = "rgba(20,8,4,.7)"; c.lineWidth = 1.4; c.strokeRect(0.7, 0.7, 100.600, 248.6);
  const pano = (y, h, n, m) => { kut(c, "#2c150a", 10, y, 82, h); kut(c, dusey(c, y, y + h, "#8a5632", "#5c351d"), 12, y + 2, 78, h - 4); c.save(); c.beginPath(); c.rect(13, y + 3, 76, h - 6); c.clip(); const e = 76 / n, b = (h - 6) / m; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const X = 13 + e * (i + 0.5), Y = y + 3 + b * (j + 0.5), r = Math.min(e, b) * 0.43; c.strokeStyle = "rgba(236,222,190,.55)"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(X - e / 2, Y); c.lineTo(X + e / 2, Y); c.moveTo(X, Y - b / 2); c.lineTo(X, Y + b / 2); c.moveTo(X - e / 2, Y - b / 2); c.lineTo(X + e / 2, Y + b / 2); c.moveTo(X + e / 2, Y - b / 2); c.lineTo(X - e / 2, Y + b / 2); c.stroke(); sekizYildiz(c, X, Y, r, "#4a2614", "#e9ddc0"); oval(c, "#e9ddc0", X, Y, r * 0.3, r * 0.3); oval(c, "#7a2a20", X, Y, r * 0.15, r * 0.15); oval(c, "#e9ddc0", X - e / 2, Y - b / 2, 1.4, 1.4); } c.restore(); kut(c, "rgba(255,226,170,.2)", 12, y + 2, 78, 0.8); };
  pano(12, 40, 2, 1); pano(62, 112, 3, 4); pano(184, 54, 2, 1); for (const y of [57, 179]) { kut(c, "rgba(20,8,4,.5)", 4, y, 94, 0.9); }
  for (const y of [30, 118, 212]) { kut(c, "#2a2626", 0, y - 3, 26, 6); kut(c, "rgba(255,240,210,.25)", 0, y - 3, 26, 0.9); for (let i = 0; i < 4; i++) oval(c, "#9a9088", 4 + i * 6, y, 1.1, 1.1); }
  oval(c, "#4a3210", 92, 136, 5.6, 5.6); oval(c, "#d2a650", 92, 135.6, 4.8, 4.8); oval(c, "#fff0c0", 90.6, 134, 1.3, 1.3);
  c.globalCompositeOperation = "source-atop"; kut(c, dusey(c, 0, 250, "rgba(24,22,58,.62)", [0.6, "rgba(28,20,48,.5)"], [1, "rgba(30,18,40,.42)"]), 0, 0, 102, 250); return KNT = v;
}
// d −1 sol, 1 sağ kanat; q: içeri açılma açısı (0 kapalı); hk: halkanın dönüşü
function kanat(c, d, q, hk = 0) {
  const v = kanatTuval(), n = q < 0.01 ? 1 : 26, N = u => { const Z = ZD - u * KE * Math.sin(q); return [600 + d * (KE - u * KE * Math.cos(q)) * 900 / Z, Z]; }; c.save();
  for (let i = 0; i < n; i++) { const a = N(i / n), b = N((i + 1) / n), z = (a[1] + b[1]) / 2, m = 900 / z, ust = 330 + (1.65 - KH) * m, x0 = Math.min(a[0], b[0]), en = Math.abs(b[0] - a[0]); if (en < 0.05) continue; const ters = b[0] < a[0]; c.save(); if (ters) { c.translate(x0 + en, 0); c.scale(-1, 1); c.drawImage(v, i * v.width / n, 0, v.width / n, v.height, -0.3, ust, en + 0.6, KH * m); } else c.drawImage(v, i * v.width / n, 0, v.width / n, v.height, x0 - 0.3, ust, en + 0.6, KH * m); c.restore(); }
  if (q > 0.01) { const a = N(0), b = N(1), k = Math.sin(q), y = Z => [330 + (1.65 - KH) * 900 / Z, 330 + 1.65 * 900 / Z]; cokgen(c, `rgba(10,6,20,${0.3 * k})`, [[a[0], y(a[1])[0]], [b[0], y(b[1])[0]], [b[0], y(b[1])[1]], [a[0], y(a[1])[1]]]); cizgi(c, `rgba(255,190,110,${0.7 * k})`, 2.4, [b[0], y(b[1])[0]], [b[0], y(b[1])[1]]); }
  { const [x, Z] = N(0.9), m = 900 / Z, y = 330 + (1.65 - 1.14) * m, r = 0.062 * m; c.translate(x, y); c.rotate(d * hk); c.scale(Math.max(0.24, Math.abs(Math.cos(q))), 1); c.strokeStyle = "#1a0e08"; c.lineWidth = r * 0.42; c.beginPath(); c.arc(0, r, r, 0, TAU); c.stroke(); c.strokeStyle = "#b08a42"; c.lineWidth = r * 0.24; c.beginPath(); c.arc(0, r, r, 0, TAU); c.stroke(); if (Math.abs(hk) > 0.05) { c.strokeStyle = `rgba(255,226,150,${Math.min(1, Math.abs(hk) * 2)})`; c.lineWidth = r * 0.12; c.beginPath(); c.arc(0, r, r, 0.4, 1.8); c.stroke(); } }
  c.restore();
}
const SAM = P(1.42, 0, 5.2);      // odadaki şamdanın yeri
function odaDur(c) {
  const m = MD, X = q => 600 + q * m, sol = X(-3.4), sag = X(3.4), T = YD - 3.7 * m; kut(c, "#2a1a14", 0, 0, FW, FH);
  // tavan ve yan duvarlar
  for (let i = 0; i < 20; i++) { const a = -3.4 + i * 0.34, b = a + 0.34; cokgen(c, kat("#7a4e2e", "#593520", rs(i * 3)), [P(a, 3.7, ZD), P(b, 3.7, ZD), P(b, 3.7, 4), P(a, 3.7, 4)], "rgba(24,10,4,.6)", 1.4); }
  for (const d of [-1, 1]) { const q = (Y, Z) => P(d * 3.4, Y, Z); cokgen(c, d < 0 ? "#a8926c" : "#b49c74", [q(3.7, ZD), q(3.7, 4), q(1.12, 4), q(1.12, ZD)]); cokgen(c, d < 0 ? "#2f5a78" : "#386684", [q(1.12, ZD), q(1.12, 4), q(0, 4), q(0, ZD)]); F.yan(c, d * 3.4, 4.2, ZD, 0, 1.22, (g, en, boy) => { cini(g, 0, 4, en, boy - 4, 11.2, 1, 5 + d); ciniBordur(g, 0, 0, en, 4); kut(g, d < 0 ? "rgba(20,8,30,.22)" : "rgba(20,8,30,.1)", 0, 0, en, boy); }); cizgi(c, "#c9a24a", 3, q(1.12, ZD), q(1.12, 4)); }
  // karşı duvar
  siva(c, sol, T, sag - sol, YD - T, "#d3bb93", 3, 6); ciniBordur(c, sol, T, sag - sol, 26); cini(c, sol, YD - 1.12 * m, sag - sol, 1.12 * m, 38, 1, 5); ciniBordur(c, sol, YD - 1.22 * m, sag - sol, 0.1 * m); kut(c, "#d8b05a", sol, YD - 1.235 * m, sag - sol, 2.4);
  // solda niş: kitaplar, ibrik, kâse
  { const x0 = X(-2.14), x1 = X(-1.42), t = YD - 2.62 * m, al = YD - 1.42 * m; c.fillStyle = "#ece0c6"; kemerYol(c, x0 - 8, x1 + 8, t - 10, t + 40, al + 8); c.fill(); c.fillStyle = "#4a3426"; kemerYol(c, x0, x1, t, t + 42, al); c.fill(); kirp(c, () => kemerYol(c, x0, x1, t, t + 42, al), () => { kut(c, dusey(c, t, al, "rgba(10,4,4,.6)", "rgba(10,4,4,.1)"), x0, t, x1 - x0, al - t); const r = t + (al - t) * 0.56; kut(c, "#7a4e2e", x0, r, x1 - x0, 7); for (let i = 0; i < 6; i++) { const e = 8 + rs(i) * 5, b = 34 + rs(i * 3) * 12; kut(c, ["#7a2a2a", "#2f5a4a", "#3a4a7a", "#8a6a2a", "#5a2a4a", "#2a4a5a"][i], x0 + 8 + i * 13, r - b, e, b); kut(c, "#e0c070", x0 + 8 + i * 13, r - b * 0.72, e, 2); } oval(c, "#dfe8ec", x0 + 26, al - 12, 19, 7); c.fillStyle = "#c8d6de"; c.beginPath(); c.moveTo(x0 + 7, al - 12); c.quadraticCurveTo(x0 + 12, al + 2, x0 + 26, al + 1); c.quadraticCurveTo(x0 + 40, al + 2, x0 + 45, al - 12); c.fill(); oval(c, "#b07a3a", x1 - 24, al - 16, 13, 15); kut(c, "#b07a3a", x1 - 29, al - 44, 10, 20); oval(c, "#d8a860", x1 - 24, al - 44, 7, 2.6); }); }
  // sağda pencere: karlı gece
  pencere(c, X(1.42), YD - 2.62 * m, 0.72 * m, 1.24 * m, { kepenk: false, sove: 8, mermer: "#dcd0ba", nx: 3, dis: (c, x, y, w, h) => { kut(c, dusey(c, y, y + h, "#48598c", [0.6, "#8a98c4"], [1, "#c4cee4"]), x, y, w, h); for (let i = 0; i < 4; i++) { const X = x + w * (0.1 + i * 0.27), b = 20 + rs(i) * 16; cokgen(c, "#eef3fa", [[X - 18, y + h - b], [X, y + h - b - 14], [X + 18, y + h - b]]); kut(c, "#6a6076", X - 15, y + h - b, 30, b); } } });
  // kapı: mermer söve, kitabe, kemer aynası
  kut(c, "rgba(40,20,10,.3)", 600 - KX - 30, KT - 26, KX * 2 + 66, YD - KT + 26); kut(c, yatay(c, 600 - KX - 30, 600 + KX + 30, "#f4ecda", [0.5, "#e2d7c0"], [1, "#c9bca2"]), 600 - KX - 30, KT - 30, KX * 2 + 60, YD - KT + 30); kut(c, "rgba(110,90,66,.4)", 600 - KX - 12, KT - 12, KX * 2 + 24, YD - KT + 12); kut(c, "#e9dfc9", 600 - KX - 8, KT - 8, KX * 2 + 16, YD - KT + 8); kut(c, "#0c080e", 600 - KX, KT, KX * 2, YD - KT);
  { const y = KT - 88, e = KX * 1.5; kut(c, "#c9a24a", 600 - e / 2 - 4, y - 4, e + 8, 46); kut(c, "#1f4a40", 600 - e / 2, y, e, 38); hat(c, "bab", 600, y + 19, e - 26, 28, "#f0d28a"); }
  // döşeme: hasır, ortada halı
  F.yer(c, -3.4, 3.4, 2.9, ZD, (g, en, boy) => { kut(g, "#c0a878", 0, 0, en, boy); g.strokeStyle = "rgba(90,64,30,.34)"; g.lineWidth = 1.2; g.beginPath(); for (let y = 0; y < boy; y += 5) { g.moveTo(0, y); g.lineTo(en, y); } for (let x = 0; x < en; x += 11) { g.moveTo(x, 0); g.lineTo(x, boy); } g.stroke(); }); F.yer(c, -1.3, 1.5, 3.1, 6.05, (g, en, boy) => hali(g, 0, 0, en, boy, "#8a2832", { lac: "#24406a" })); cizgi(c, "rgba(20,8,4,.5)", 4, [sol, YD + 1], [sag, YD + 1]);
  // şamdan: sekiz köşe sehpa üstünde
  { const [x, y] = SAM, k = M(5.2); oval(c, "rgba(14,6,4,.5)", x, y + 2, k * 0.26, k * 0.06); for (const d of [-1, -0.36, 0.36, 1]) cokgen(c, kat("#8a5632", "#5c351d", d < 0 ? 0 : 0.7), [[x + d * k * 0.19 - 4, y - k * 0.38], [x + d * k * 0.19 + 4, y - k * 0.38], [x + d * k * 0.2 + 3, y], [x + d * k * 0.2 - 3, y]]); kut(c, "#7a4a2a", x - k * 0.22, y - k * 0.36, k * 0.44, k * 0.05); oval(c, "#a87444", x, y - k * 0.38, k * 0.24, k * 0.055); c.fillStyle = yatay(c, x - k * 0.1, x + k * 0.1, "#7a5418", [0.35, "#ffe39a"], [1, "#6a4414"]); c.beginPath(); c.moveTo(x - k * 0.1, y - k * 0.38); c.quadraticCurveTo(x, y - k * 0.34, x + k * 0.1, y - k * 0.38); c.quadraticCurveTo(x + k * 0.02, y - k * 0.44, x + k * 0.022, y - k * 0.54); c.lineTo(x - k * 0.022, y - k * 0.54); c.quadraticCurveTo(x - k * 0.02, y - k * 0.44, x - k * 0.1, y - k * 0.38); c.fill(); oval(c, "#ffe9b0", x, y - k * 0.54, k * 0.045, k * 0.014); kut(c, "#fff4d8", x - k * 0.02, y - k * 0.68, k * 0.04, k * 0.14); cizgi(c, "#2a1610", 1.4, [x, y - k * 0.68], [x, y - k * 0.7]); }
  carp(c, dusey(c, 0, FH, "#2e3058", [0.42, "#43426c"], [0.7, "#4c4668"], [1, "#2a2644"]));
}
const FITIL = [SAM[0], SAM[1] - M(5.2) * 0.72];
// kapının ardı: taş geçit, duvarda iki meşalelik
const GECIT = [[-0.98, 9.4], [0.98, 9.4]].map(([X, Z]) => P(X, 1.95, Z));
function gecitDur(c) { const y = yerY(9.6); kut(c, "#3a2a20", 440, 180, 320, 400); tasDuvar(c, 430, 170, 340, y - 170, "#c4ab88", 21, 8, { derz: "rgba(50,30,20,.5)" }); c.fillStyle = "#2a1c18"; kemerYol(c, 556, 644, 268, 318, y); c.fill(); kemerTas(c, 556, 644, 268, 318, 14, 11, "#d8c4a0", "#a8785a"); for (const x of [542, 644]) kut(c, "#cdb58e", x, 318, 14, y - 318); tasYer(c, FW, y, YD + 4, 330, "#a8937a", { vx: 600, sira: 6 }); for (const [x, Y] of GECIT) { kut(c, "#1e1a1c", x - 3, Y, 6, 38); cizgi(c, "#1e1a1c", 5, [x, Y + 34], [x, Y + 46]); cokgen(c, "#2a2426", [[x - 9, Y - 8], [x + 9, Y - 8], [x + 4, Y + 6], [x - 4, Y + 6]]); } }
const CELLAT = [{ robe: "#5a2a2e", trim: "#8a6a3a", sash: "#c9a24a", skin: "#b07a54", beard: "#1a100a", beardLen: 0.3, seed: 3 }, { robe: "#3f4a4a", trim: "#7a6a4a", sash: "#8a2a30", skin: "#8a5a3c", beard: null, biyik: "#140c08", seed: 8 }, { robe: "#4a4030", trim: "#7a6a4a", sash: "#6a2a30", skin: "#c08a60", beard: "#2a1a10", beardLen: 0.6, seed: 14 }];
// i. adam; o.kord: kementin gerginliği (0 sarkık … 1 gergin); loş: odanın karanlığında duran
function cellat(c, i, X, Z, t, o = {}) {
  const [x, y] = P(X, 0, Z), m = M(Z), S = BOY * [1.03, 1, 0.97][i] * m, L = { ...CELLAT[i] }, los = o.los || 0; if (los) for (const k of ["robe", "trim", "sash", "skin", "beard"]) if (L[k]) L[k] = kat(L[k], "#1c1834", los); oval(c, "rgba(10,4,8,.45)", x, y, m * 0.3, m * 0.07);
  person(c, x, y, S, { act: "stand", dir: o.dir ?? (X > 0 ? -1 : 1), hat: "barata", hatColor: kat("#b02a32", "#1c1834", los), inner: kat("#cbb892", "#1c1834", los), shoe: kat("#6a3020", "#1c1834", los), kilik: "cepken", sade: true, kal: true, t: t + i * 2, expr: "sogukkanli", ...L, ...o.ek });
  if (o.kord != null) { const d = o.dir ?? 1, [A, B] = o.el || [[0.2, -0.6], [-0.17, -0.6]], a = [x + d * A[0] * S, y + A[1] * S], b = [x + d * B[0] * S, y + B[1] * S], s = orta(0.17, 0.018, o.kord) * S; for (const [r, w] of [["rgba(30,4,8,.8)", 0.021], ["#c01f2e", 0.0145], ["rgba(255,150,130,.6)", 0.005]]) { c.strokeStyle = r; c.lineWidth = Math.max(1, w * S); c.beginPath(); c.moveTo(a[0] + d * 0.03 * S, a[1] + 0.13 * S); c.quadraticCurveTo(a[0] + d * 0.035 * S, a[1] + 0.04 * S, a[0], a[1]); c.bezierCurveTo(orta(a[0], b[0], 0.25), a[1] + s, orta(a[0], b[0], 0.75), b[1] + s, b[0], b[1]); c.quadraticCurveTo(b[0] - d * 0.035 * S, b[1] + 0.05 * S, b[0] - d * 0.02 * S, b[1] + 0.15 * S); c.stroke(); } }
}
const KORD = { armTo: [0.2, -0.6], backTo: [-0.17, -0.6] };
// açık kapıdan görünen geçit; insanlar(c) gündüz renkleriyle çizilir, sonra meşale ışığına boyanır
function gecit(c, t, insanlar, guc = 1) {
  c.save(); c.beginPath(); c.rect(600 - KX, KT, KX * 2, YD - KT + 1); c.clip(); tabaka(c, "kavgagecit", gecitDur); insanlar(c); c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = yuva(c, 600, 330, 260, [[0, "#e0a47c"], [0.5, "#a8685a"], [1, "#4a2a3a"]]); c.fillRect(600 - KX, KT, KX * 2, YD - KT + 2); c.restore();
  GECIT.forEach(([x, y], i) => { alevGur(c, x, y - 4, 8, 44, t + i * 2.3, { n: 4 }); parla(c, x, y - 24, 150 * titre(t + i), "255,160,78", 0.42 * guc); }); c.restore();
}
// kapıdan içeri düşen ışık; golgeler: ışığı kesenlerin [yer, yarı eni]
function yerIsigi(c, a, uz, golgeler = [], kac = 1.54) {
  if (a <= 0.01) return; const Z1 = ZD - uz, y0 = yerY(ZD), y1 = yerY(Z1), g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,170,92,${a})`); g.addColorStop(0.5, `rgba(255,150,76,${a * 0.42})`); g.addColorStop(1, "rgba(255,140,70,0)"); const K = [-KE]; for (const [x, e] of golgeler.slice().sort((p, q) => p[0] - q[0])) K.push(x - e, x + e); K.push(KE);
  c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; for (let i = 0; i < K.length; i += 2) { const p = Math.max(-KE, K[i]), q = Math.min(KE, K[i + 1]); if (q <= p) continue; c.beginPath(); c.moveTo(...P(p, 0, ZD)); c.lineTo(...P(q, 0, ZD)); c.lineTo(...P(q * kac, 0, Z1)); c.lineTo(...P(p * kac, 0, Z1)); c.closePath(); c.fill(); } c.restore();
}
// yatağında doğrulmuş şehzade, sırtı bize dönük
function yatak(c, t, irkil = 0, isik = 0) {
  const p = (X, Z, Y = 0.17) => P(X, Y, Z); oval(c, "rgba(8,4,14,.5)", 330, 700, 200, 34); cokgen(c, "#6c6a90", [p(-1.86, 5.4), p(-0.72, 5.4), p(-0.72, 3.4), p(-1.86, 3.4)]); cokgen(c, "#45436a", [p(-0.72, 5.4), p(-0.72, 3.4), p(-0.72, 3.4, 0), p(-0.72, 5.4, 0)]); cokgen(c, "#54527a", [p(-1.86, 3.4), p(-0.72, 3.4), p(-0.72, 3.4, 0), p(-1.86, 3.4, 0)]); for (let i = 1; i < 9; i++) cizgi(c, "rgba(140,150,200,.35)", 2, p(-1.86 + i * 0.127, 3.4, 0.16), p(-1.86 + i * 0.127, 3.4, 0.01));
  { const a = p(-1.92, 5.45, 0.2), b = p(-0.66, 5.45, 0.2), d = p(-0.58, 4.3, 0.26), e = p(-1.98, 4.3, 0.26), g = p(-0.52, 4.36, 0.03), k = p(-0.56, 5.4, 0.02); c.fillStyle = yatay(c, 230, 520, "#4a1c34", [0.6, "#6a2a40"], [1, "#4c1c34"]); c.beginPath(); c.moveTo(...a); c.quadraticCurveTo((a[0] + b[0]) / 2, a[1] - 26, ...b); c.quadraticCurveTo(k[0], k[1] - 14, ...k); c.lineTo(g[0], g[1] - 12); c.quadraticCurveTo(g[0] + 2, g[1], g[0] - 14, g[1] - 2); c.lineTo(...d); c.quadraticCurveTo((d[0] + e[0]) / 2, d[1] - 20, ...e); c.closePath(); c.fill(); c.strokeStyle = "rgba(24,6,20,.55)"; c.lineWidth = 2; c.stroke(); for (let i = 0; i < 4; i++) { const u = 0.2 + i * 0.22; cizgi(c, "rgba(24,6,20,.3)", 2, [orta(b[0], d[0], u), orta(b[1], d[1], u)], [orta(k[0], g[0], u), orta(k[1], g[1], u) - 6]); }
    c.fillStyle = "#9a98c0"; c.beginPath(); c.moveTo(...e); c.quadraticCurveTo((d[0] + e[0]) / 2, d[1] - 20, ...d); c.lineTo(d[0] + 5, d[1] + 24); c.quadraticCurveTo((d[0] + e[0]) / 2, d[1] + 6, e[0] - 5, e[1] + 24); c.closePath(); c.fill(); }
  const [x, y0] = p(-1.29, 4.24), y = y0 + irkil * 9, s = 0.82 * 1.82 * M(4.24), n = Math.sin(t * 1.6) * 1.2; sirtOturan(c, x, y + n, s, { robe: "#8582ac", sash: "#8582ac", skin: "#74546a", hat: "takke", hatColor: "#a8a6c8", beard: "#1c1428" });
  if (isik > 0.02) { c.save(); c.globalCompositeOperation = "lighter"; for (const [w, a] of [[7, 0.16], [2.6, 0.5]]) { c.strokeStyle = `rgba(255,176,104,${a * isik})`; c.lineWidth = w; c.beginPath(); c.moveTo(x + s * 0.03, y - s * 0.786); c.quadraticCurveTo(x + s * 0.08, y - s * 0.76, x + s * 0.083, y - s * 0.665); c.moveTo(x + s * 0.07, y - s * 0.578); c.quadraticCurveTo(x + s * 0.158, y - s * 0.556, x + s * 0.17, y - s * 0.44); c.stroke(); } c.restore(); }
  // yastık: önde
  c.fillStyle = dusey(c, 640, 740, "#8a88b0", "#4a486c"); c.beginPath(); const [ya, yb] = p(-1.29, 3.62, 0.2); c.moveTo(ya - 124, yb + 16); c.quadraticCurveTo(ya - 134, yb - 26, ya - 96, yb - 26); c.quadraticCurveTo(ya, yb - 40, ya + 96, yb - 26); c.quadraticCurveTo(ya + 134, yb - 26, ya + 124, yb + 16); c.quadraticCurveTo(ya, yb + 40, ya - 124, yb + 16); c.fill(); c.strokeStyle = "rgba(30,24,60,.6)"; c.lineWidth = 2; c.stroke();
}

// ============================================================ 1. gece yarısı: kapının altındaki ışıkta duran ayaklar, dönen halka, sonra kement
export const KAPI = 7.2; const ADIM = [0.8, 1.5, 2.2, 2.8];
export function kapi(c, w, h, t) {
  const dar = w < h * 1.1, u = t - KAPI, q = u <= 0 ? 0 : 1.95 * (1 - Math.exp(-u * 9) * Math.cos(u * 13)), zm = arasi(t, KAPI + 0.05, KAPI + 1.9), z = 1 + 0.04 * k01(t / KAPI) + 0.36 * zm, sr = u > 0 && u < 0.5 ? (1 - u / 0.5) * 7 : 0, F1 = simsek(t, KAPI + 0.05);
  sahne(c, w, h, { x: orta(dar ? 560 : 580, 600, zm) + Math.sin(t * 71) * sr, y: orta(430, 392, zm) + Math.sin(t * 83) * sr, ust: 0.5, yt: orta(172, 168, zm), z, zEn: 1.4 }, "kavgakapi", odaDur, (c, d, f) => {
    const mumu = u < 0.12 ? 1 : 0, S = ADIM.reduce((a, b) => a + arasi(t, b - 0.1, b + 0.25), 0) / 4, ay = -1.5 + 1.5 * ADIM.reduce((a, b, i) => a + arasi(t, b - 0.28, b) * [0.34, 0.24, 0.24, 0.18][i], 0);
    if (u > 0) gecit(c, t, c => { cellat(c, 1, -0.62, 8.3, t, { ek: { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] } }); cellat(c, 2, 0.64, 8.3, t, { ek: { armTo: [0.1, -0.49] } }); cellat(c, 0, 0, 7.15, t, { dir: 1, kord: arasi(t, KAPI + 0.7, KAPI + 0.95), ek: KORD }); }); else kut(c, "#0c080e", 600 - KX, KT, KX * 2, YD - KT);
    // yerdeki ışık: önce eşikten sızar, ayaklar onu keser; kapı açılınca oda aydınlanır
    if (u <= 0) { const I = S * (0.94 + 0.06 * Math.sin(t * 9)), ayak = [[ay - 0.15, 0.075], [ay + 0.15, 0.075]]; yerIsigi(c, 0.75 * I, 1.5, ayak); for (const [e, dy] of [[3.4, 0]]) { c.fillStyle = `rgba(255,214,140,${0.95 * I})`; let p = -KE; for (const [x, r] of [...ayak, [KE + 1, 0]]) { const a = Math.max(-KE, p), b = Math.min(KE, x - r); if (b > a) c.fillRect(600 + a * MD, YD - e + dy, (b - a) * MD, e); p = x + r; } } parla(c, 600, YD, 210, "255,150,76", 0.16 * I); }
    else yerIsigi(c, 0.55 * arasi(u, 0, 0.3), 3.3, [[0, 0.2], [-0.62, 0.13], [0.62, 0.13]], 1.9);
    const hk = [5.4, 6.2].reduce((a, b) => a + (t > b && t < b + 0.55 ? Math.sin((t - b) / 0.55 * Math.PI) : 0), 0); for (const d of [-1, 1]) kanat(c, d, q, d > 0 ? hk * 0.75 : hk * 0.12); if (u <= 0) { cizgi(c, "rgba(6,2,8,.85)", 2, [600, KT], [600, YD - 3]); if (S > 0.3) cizgi(c, `rgba(255,190,110,${0.35 * S})`, 1, [600.500, KT + 60], [600.500, YD - 3]); }
    if (F1 > 0.02) parla(c, 850, YD - 270, 300, "170,190,255", 0.7 * F1);
    yatak(c, t, u > 0 ? arasi(u, 0.1, 0.3) : 0, u > 0 ? arasi(u, 0, 0.3) : 0.25 * S);
    // mum: kapı açılınca rüzgârla söner
    if (mumu) { alev(c, FITIL[0], FITIL[1] + 4, 20, t, { odun: false, isik: 1 }); parla(c, FITIL[0], FITIL[1], 330 * titre(t), "255,160,84", 0.3); parla(c, FITIL[0], FITIL[1], 90, "255,206,130", 0.4); } else buhar(c, FITIL[0], FITIL[1], 60, t, "ak", k01(1.4 - u) * 0.8, 5);
    if (u > 0) { parla(c, 600, 380, 560, "255,150,74", 0.2 * arasi(u, 0, 0.3)); cakim(c, F1, 0.34); }
  });
}

// ============================================================ 2. seçilen yolun sonu
const kaldir = (d, q, poz, don) => { const sx = d * 0.202, sy = -0.386, u = arasi(-q[1], -0.2, 0.55), dx = q[0] - sx, dy = q[1] - sy, D = Math.max(0.02, Math.hypot(dx, dy)), R = 0.3, y = Math.sqrt(Math.max(0, R * R - Math.min(R * R, D * D / 4))), nx = -dy / D, ny = dx / D, yon = nx * d > 0 ? 1 : -1, ic = dirsek(sx, sy, q[0], q[1], 0.33, 0.33, d); return [q[0], q[1], orta(ic[0], sx + dx / 2 + nx * y * yon, u), orta(ic[1], sy + dy / 2 + ny * y * yon, u), poz, don]; };
// kapısı ardına kadar açık oda: arka plan
function acikOda(c, t, arkada, onde) { gecit(c, t, arkada, 0.9); yerIsigi(c, 0.42, 3.3, [], 1.9); for (const d of [-1, 1]) kanat(c, d, 1.95); if (onde) onde(c); parla(c, 600, 360, 520, "255,150,74", 0.16); }
const karanlik = (c, a) => { if (a > 0.005) { c.fillStyle = `rgba(4,3,8,${a})`; c.fillRect(0, 0, FW, FH); } };
export function pasa(c, w, h, t) {
  if (t < 3.05) return sahne(c, w, h, { x: 600, y: 420, ust: 0.5, yt: 168, z: 1.02 + 0.04 * k01(t / 3), zEn: 1.06 }, "kavgakapi", odaDur, (c, d, f) => {
    acikOda(c, t, c => { for (const [X, i] of [[-0.74, 1], [0.76, 2]]) { const [x, y] = P(X, 0, 7.6), m = M(7.6); person(c, x, y, BOY * m, { act: "stand", dir: -Math.sign(X), robe: i > 1 ? "#2f5a4a" : "#7a2a34", trim: "#c9a24a", sash: "#e0c27a", inner: "#e8dcc0", hat: "bork", skin: "#c99a72", beard: null, biyik: "#2a1a10", yuk: "fener", amp: 0, t: t + i, seed: i * 5, sade: true }); } }, c => { cellat(c, 0, -1.36, 5.7, t, { dir: 1, los: 0.42, ek: { armTo: [0.035, -0.5], backTo: [-0.03, -0.495], expr: "endiseli", look: -1 } }); cellat(c, 2, 1.4, 5.7, t, { dir: -1, los: 0.42, ek: { armTo: [0.035, -0.5], backTo: [-0.03, -0.495], expr: "endiseli" } }); });
    const s = boyu(f), X = f.x + f.vw * 0.5, Y = f.y + f.vh * 1.08, k = arasi(t, 0.05, 0.6), q = [orta(0.2, 0.315, k), orta(0.2, -0.5, k)], el = kaldir(1, q, "fist"); drawTalker(c, X, Y, s, "sokollu", { t, expr: "sogukkanli", talk: t > 0.3 && t < 0.9 ? 1 : 0, dir: 1, eller: [null, el] });
    carp(c, yuva(c, X, Y - s * 0.55, s * 1.1, [[0, "#f6dcc0"], [0.45, "#d8b0a0"], [1, "#6a6088"]]));
    // mühr-i hümayun: ipek kaytanın ucunda, altın
    if (k > 0.35) { const hx = X + q[0] * s, hy = Y + q[1] * s - s * 0.07, a = Math.sin(t * 2.1) * 0.1 * (1 + 2 * Math.exp(-t * 1.6)), r = s * 0.036; c.save(); c.translate(hx, hy + s * 0.045); c.rotate(a); for (const d of [-1, 1]) cizgi(c, "#a3202c", s * 0.006, [d * s * 0.012, 0], [0, s * 0.085]); c.translate(0, s * 0.085 + r * 1.2); oval(c, "rgba(40,16,4,.6)", 2, 3, r * 1.08, r * 1.34); oval(c, yuva(c, -r * 0.4, -r * 0.5, r * 2, [[0, "#fff2c0"], [0.4, "#ecc25a"], [1, "#8a5c14"]]), 0, 0, r, r * 1.26); c.strokeStyle = "#7a4e10"; c.lineWidth = s * 0.003; c.beginPath(); c.ellipse(0, 0, r * 0.84, r * 1.08, 0, 0, TAU); c.stroke(); hat(c, "adl", 0, 0, r * 1.4, r * 1.2, "#4a2a08"); c.restore(); const g = Math.exp(-Math.pow((t - 0.85) / 0.22, 2)), gx = hx, gy = hy + s * 0.13 + r; if (g > 0.03) { parla(c, gx, gy, s * 0.16, "255,232,170", 0.5 * g); c.save(); c.globalCompositeOperation = "lighter"; c.translate(gx - r * 0.3, gy - r * 0.4); for (const a of [0, Math.PI / 2]) { c.save(); c.rotate(a); cokgen(c, `rgba(255,248,220,${g})`, [[-s * 0.072 * g, 0], [0, -s * 0.0045], [s * 0.072 * g, 0], [0, s * 0.0045]]); c.restore(); } c.restore(); } }
    karanlik(c, 1 - arasi(t, 0, 0.18)); karanlik(c, arasi(t, 2.8, 3.05));
  });
  // divanın kararı: kâğıda basılan mühür
  sahne(c, w, h, { x: 600, y: 410, ust: 0.5, yt: 92, z: 1.04 + 0.04 * k01((t - 3) / 3.4), zEn: 1.08 }, "kavgaferman", fermanDur, (c, d) => {
    const L = LOOKS.sokollu, [mx, my] = MUHUR, iz = t >= 3.4; if (iz) { c.save(); c.translate(mx, my); c.rotate(-0.05); muhurIzi(c, 58, 40, "mulk"); c.restore(); } const k = t < 3.4 ? 1 - arasi(t, 3.08, 3.4) : arasi(t, 3.72, 4.5), bas = iz && t < 3.72 ? 1 : 0; if (k < 1) kalemliEl(c, mx + 10 + k * 520, my + 6 - (bas ? 0 : 14) + k * 300, 215, { yen: L.robe, skin: L.skin, trim: L.trim, kurk: L.fur, alet: "muhur" });
    carp(c, yuva(c, 420, 300, 820 * titre(t), [[0, "#fff0d0"], [0.36, "#e6b684"], [0.7, "#7a4e50"], [1, "#2a1a2c"]])); alev(c, MSAM[0], MSAM[1] - 132, 26, t, { odun: false, isik: 2 }); parla(c, MSAM[0], MSAM[1] - 150, 280 * titre(t), "255,178,92", 0.36); karanlik(c, 1 - arasi(t, 3.05, 3.2));
  });
}
const MUHUR = [742, 482], MSAM = [212, 330];
function muhurIzi(c, a, b, soz) { oval(c, "rgba(24,12,10,.9)", 0, 0, a, b); c.strokeStyle = "#efe0ba"; c.lineWidth = a * 0.045; c.beginPath(); c.ellipse(0, 0, a * 0.87, b * 0.82, 0, 0, TAU); c.stroke(); hat(c, soz, 0, 0, a * 1.34, b * 0.9, "#f3e6c4"); }
function fermanDur(c) {
  tahta(c, 0, -20, FW, 860, "#5e3822", 150, { toh: 4 }); for (let i = 0; i < 40; i++) { const y = rs(i * 3) * FH, x = rs(i * 7) * FW; cizgi(c, `rgba(34,14,6,${0.08 + rs(i) * 0.1})`, 1 + rs(i) * 1.6, [x, y], [x + 60 + rs(i * 5) * 200, y + 3]); }
  kut(c, "rgba(10,4,2,.4)", 324, 10, 580, 800); c.save(); c.translate(606, 400); kagitYuz(c, 560, 860, () => { c.beginPath(); c.rect(-280, -430, 560, 860); }); tugra(c, -8, -166, 0.9); [1, 3, 4, 5].forEach((n, i) => { c.save(); c.translate(0, -112 + i * 46); c.rotate(0.03); hat(c, "nisan" + n, i === 3 ? 30 : 0, 0, i === 3 ? 380 : 452, 34, i ? "#1e100a" : "#a8782a"); c.restore(); });
  for (const [x, y, a, s] of [[-186, 196, 0.08, "adl"], [-92, 210, -0.05, "su"], [4, 198, 0.04, "huve"], [100, 212, -0.09, "rabbi"], [-140, 278, -0.03, "edeb"], [-40, 286, 0.06, "adl"]]) { c.save(); c.translate(x, y); c.rotate(a); muhurIzi(c, 36, 25, s); c.restore(); } c.restore(); c.restore();
  { const [x, y] = MSAM; oval(c, "rgba(8,2,2,.5)", x + 12, y + 8, 78, 24); c.fillStyle = yatay(c, x - 66, x + 66, "#6a4414", [0.3, "#ffe39a"], [0.62, "#b88632"], [1, "#4e3010"]); c.beginPath(); c.moveTo(x - 66, y); c.quadraticCurveTo(x, y + 30, x + 66, y); c.quadraticCurveTo(x + 50, y - 26, x + 18, y - 34); c.lineTo(x + 14, y - 62); c.lineTo(x - 14, y - 62); c.lineTo(x - 18, y - 34); c.quadraticCurveTo(x - 50, y - 26, x - 66, y); c.fill(); oval(c, "#ffe9b0", x, y - 62, 24, 7); kut(c, yatay(c, x - 14, x + 14, "#fff6dc", [0.6, "#efdcb0"], [1, "#b89a64"]), x - 14, y - 124, 28, 62); oval(c, "#fff8e2", x, y - 124, 14, 4.5); cizgi(c, "#2a1610", 2.4, [x, y - 124], [x, y - 132]); }
}
// ---------- Murad celladı durdurur; o kış hasta yatağında
const MURAT = { ...LOOKS.murad, full: true, rank: "padisah", plume: true, robe: "#2b1a26", trim: "#c9a24a", inner: "#d8ccb4", fur: "#3a2a22" };
export function sadakat(c, w, h, t) {
  if (t < 3.2) return sahne(c, w, h, { x: 600, y: 420, ust: 0.5, yt: 168, z: 1.02 + 0.04 * k01(t / 3), zEn: 1.06 }, "kavgakapi", odaDur, (c, d, f) => {
    acikOda(c, t, c => cellat(c, 1, -0.6, 7.9, t, { ek: { armTo: [0.035, -0.5], backTo: [-0.03, -0.495], expr: "uzgun" } }), c => { const k = arasi(t, 0.7, 1.4), el = [[orta(0.2, 0.12, k), orta(-0.6, -0.47, k)], [orta(-0.17, -0.1, k), orta(-0.6, -0.47, k)]]; cellat(c, 0, 1.42, 5.7, t, { dir: -1, los: 0.36, kord: 1 - k, el, ek: { armTo: el[0], backTo: el[1], expr: "endiseli" } }); });
    const s = boyu(f), X = f.x + f.vw * (darMi(f) ? 0.44 : 0.46), Y = f.y + f.vh * 1.08, k = arasi(t, 0.05, 0.5), q = [orta(0.2, 0.33, k), orta(0.2, -0.44, k)]; drawTalker(c, X, Y, s, null, { look: MURAT, t, seed: 3, expr: "uzgun", talk: t > 0.4 && t < 1.8 ? 1 : 0, dir: 1, gaze: 0.6, eller: [null, kaldir(1, q, "open")] });
    carp(c, yuva(c, X, Y - s * 0.55, s * 1.1, [[0, "#f6dcc0"], [0.45, "#d8b0a0"], [1, "#6a6088"]])); karanlik(c, 1 - arasi(t, 0, 0.18)); karanlik(c, arasi(t, 2.95, 3.2));
  });
  sahne(c, w, h, { x: w < h * 1.1 ? 664 : 640, y: 500, ust: 0.5, yt: 232, z: 1.04 + 0.05 * k01((t - 3.2) / 3.6), zEn: 1.09 }, "kavgahasta", c => { geceDur(c); carp(c, "#a8a4c4"); }, (c, d, f) => {
    const L = { ...LOOKS.murad, skin: "#dcb79a", full: true, plume: false };
    // yanında oturan kardeş; önde iki kat döşek, üstünde hasta
    seated(c, 812, 716, 520, { ...princeLook(24), t: t * 0.8, dir: -1, oturus: "diz", el: "diz", cushion: false, expr: "uzgun", gaze: -1, seed: 5, kal: true, tut: [[-0.3, -0.16], [-0.17, -0.13], "rest", "rest"] });
    oval(c, "rgba(8,2,10,.5)", 700, 776, 420, 24); for (const [x, y, e, b, r] of [[330, 712, 748, 62, "#5a2430"], [344, 664, 720, 58, "#e6dcc6"]]) { c.fillStyle = dusey(c, y, y + b, acik(r, 0.1), [0.6, r], [1, koyu(r, 0.4)]); c.beginPath(); c.roundRect(x, y, e, b, 22); c.fill(); c.strokeStyle = koyu(r, 0.45); c.lineWidth = 2; c.stroke(); } for (let i = 0; i < 30; i++) { const x = 366 + i * 23; oval(c, i % 2 ? "#a8323c" : "#2f5f86", x, 704, 3.4, 3.4); } cizgi(c, "#c9a24a", 2, [352, 714], [1056, 714]); cizgi(c, "#c9a24a", 2, [352, 694], [1056, 694]);
    c.save(); c.translate(120, 116); c.scale(0.95, 0.95); uyuyan(c, { L, t: t * 0.8, goz: t > 5.6 ? 1 - arasi(t, 5.6, 6.2) : 0.62, ort: 0.9, dog: 0, renk: "#3a2a5a", nefes: 0.6 }); c.restore();
    carp(c, yuva(c, 420, 560, 860, [[0, "#ffe2bc"], [0.42, "#d8aa94"], [1, "#524a78"]])); alev(c, 222, 632, 40, t, { isik: 2 }); parla(c, 222, 600, 420 * titre(t), "255,150,70", 0.2); karanlik(c, 1 - arasi(t, 3.2, 3.5));
  });
}
// ---------- İstanbul'da düşen kadeh: göz yerden 12 santim yukarıda
const Y2 = derin(600, 300, 900, 0.12), BIRAK = 1.66, EL = 172, KDH = [[BIRAK, 446, 236, 0.04], [1.9, 470, 431, 1.5], [2.06, 520, 398, 2.4], [2.22, 560, 436, 1.75], [2.32, 590, 424, 1.9], [2.42, 612, 440, 1.6], [3.1, 700, 462, 1.62]];
function sedirDibi(c) {
  // uzakta oda: çini, mangalın kızıllığı; yakında sedirin eteği
  kut(c, dusey(c, 0, 330, "#8a7454", "#a88c62"), 0, 0, FW, 340); cini(c, 700, 150, 520, 180, 58, 1, 3); ciniBordur(c, 700, 128, 520, 24); Y2.yer(c, -3, 3.4, 0.2, 4.2, (g, en, boy) => { kut(g, "#d9cdb8", 0, 0, en, boy); const e = 12; for (let j = 0; j * e < boy; j++) for (let i = 0; i * e < en; i++) { kut(g, kat("#ddd2c0", "#cdbfaa", rs(i * 7 + j * 13)), i * e + 0.2, j * e + 0.2, e - 0.4, e - 0.4); for (let k = 0; k < 3; k++) { const a = rs(i * 3 + j * 5 + k) * e, b = rs(i * 5 + j * 3 + k * 7) * e; g.strokeStyle = `rgba(140,120,104,${0.1 + 0.14 * rs(i + j + k)})`; g.lineWidth = 0.07; g.beginPath(); g.moveTo(i * e + a, j * e + b); g.lineTo(i * e + a + 1.6, j * e + b + 0.7); g.lineTo(i * e + a + 2.6, j * e + b + 0.5); g.stroke(); } } });
  kut(c, dusey(c, 424, 640, "rgba(120,24,40,.42)", [0.5, "rgba(120,24,40,.14)"], [1, "rgba(120,24,40,0)"]), 0, 424, 836, 216); const x1 = 836, yt = 424; c.fillStyle = "rgba(20,8,10,.5)"; c.fillRect(0, yt - 4, x1 + 26, 16); c.fillStyle = yatay(c, 0, x1, "#7a1c2a", [0.5, "#9a2836"], [0.94, "#74182a"], [1, "#3f0c18"]); c.fillRect(0, 0, x1, yt); for (let i = 0; i < 17; i++) { const x = 20 + i * 49, e = 15 + rs(i) * 8; c.fillStyle = yatay(c, x - e, x + e, "rgba(30,2,8,0)", [0.45, "rgba(30,2,8,.4)"], [0.62, "rgba(255,150,130,.16)"], [1, "rgba(255,150,130,0)"]); c.fillRect(x - e, 0, e * 2, yt); } for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const x = 46 + i * 98 + (j % 2) * 49, y = 40 + j * 84; for (const [a, b] of [[0, -9], [-10, 7], [10, 7]]) { oval(c, "#d8b05a", x + a, y + b, 7, 7); oval(c, "#8a2230", x + a + 1.6, y + b - 1, 4, 4); } } kut(c, "#c9a24a", 0, yt - 38, x1, 6); for (let i = 0; i < 120; i++) { const x = i * 7; cizgi(c, i % 2 ? "#d8b05a" : "#a87e34", 3.4, [x, yt - 32], [x + rs(i) * 2 - 1, yt - 2 + rs(i * 3) * 4]); }
}
function kadehCiz(c, x, y, r, a) {      // altın yaldızlı bakır kadeh, a: yana yatış
  c.save(); c.translate(x, y); c.rotate(a); const g = yatay(c, -r, r, "#6a4210", [0.24, "#ffe7a0"], [0.5, "#d8a03c"], [0.8, "#a06a1c"], [1, "#5a360c"]); c.fillStyle = g; c.beginPath(); c.moveTo(-r, -r * 0.9); c.bezierCurveTo(-r, r * 0.5, -r * 0.5, r * 0.72, -r * 0.2, r * 0.8); c.lineTo(-r * 0.16, r * 1.1); c.quadraticCurveTo(-r * 0.5, r * 1.2, -r * 0.56, r * 1.34); c.lineTo(r * 0.56, r * 1.34); c.quadraticCurveTo(r * 0.5, r * 1.2, r * 0.16, r * 1.1); c.lineTo(r * 0.2, r * 0.8); c.bezierCurveTo(r * 0.5, r * 0.72, r, r * 0.5, r, -r * 0.9); c.closePath(); c.fill(); c.strokeStyle = "#5a360c"; c.lineWidth = r * 0.03; c.stroke();
  c.strokeStyle = "rgba(90,50,10,.6)"; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(-r * 0.97, -r * 0.4); c.quadraticCurveTo(0, -r * 0.16, r * 0.97, -r * 0.4); c.moveTo(-r * 0.86, r * 0.06); c.quadraticCurveTo(0, r * 0.32, r * 0.86, r * 0.06); c.stroke(); for (let i = 0; i < 5; i++) { const q = -0.66 + i * 0.33; oval(c, "rgba(255,240,190,.55)", q * r, -r * 0.06 - Math.abs(q) * r * 0.1, r * 0.07, r * 0.13); } oval(c, "#ffe7a0", 0, -r * 0.9, r, r * 0.3); oval(c, yatay(c, -r, r, "#3a1e06", [0.6, "#8a5a18"], [1, "#c08a34"]), 0, -r * 0.89, r * 0.9, r * 0.25); c.restore();
}
// aşağı sarkan el: bilek yukarıda, parmaklar yerde; b 0 kadehi kavrar … 1 gevşer. on 0: elin üstü ve parmaklar, 1: kadehin önüne gelen başparmak
function sarkanEl(c, x, y, L, ten, b, on) {
  c.save(); c.translate(x, y); c.scale(L, L); c.rotate(-0.05 * b); const cz = koyu(ten, 0.44), lw = 2.2 / L, dol = (r, yol) => { c.fillStyle = r; c.beginPath(); yol(); c.fill(); c.strokeStyle = cz; c.lineWidth = lw; c.stroke(); }, tirnak = (X, Y, a) => { c.fillStyle = acik(ten, 0.4); c.beginPath(); c.ellipse(X, Y, 0.027, 0.04, a, 0, TAU); c.fill(); c.strokeStyle = koyu(ten, 0.24); c.lineWidth = lw * 0.6; c.stroke(); };
  if (!on) {
    for (const [X, Y, l1, l2, r, e] of [[0.17, 0.47, 0.2, 0.15, 0.052, 0.05], [0.066, 0.52, 0.24, 0.18, 0.056, 0.02], [-0.046, 0.525, 0.25, 0.19, 0.056, -0.02], [-0.152, 0.49, 0.23, 0.17, 0.053, -0.05]]) { const a = orta(e * 0.6, e + 0.02, b), X1 = X + a, Y1 = Y + l1, X2 = X1 + orta(-a * 0.8, a * 0.5 - 0.03, b), Y2 = Y1 + l2 * orta(0.8, 1, b), g = yatay(c, X - r, X + r, acik(ten, 0.1), [0.55, ten], [1, koyu(ten, 0.22)]); dol(g, () => { kapsul(c, X, Y - 0.06, r * 1.08, X1, Y1, r * 0.95); }); dol(g, () => { kapsul(c, X1, Y1, r * 0.95, X2, Y2, r * 0.78); }); c.fillStyle = ten; c.beginPath(); c.ellipse(X1, Y1, r * 0.84, r * 0.6, 0, 0, TAU); c.fill(); for (const q of [-0.012, 0.014]) cizgi(c, koyu(ten, 0.24), lw * 0.7, [X1 - r * 0.5, Y1 + q], [X1 + r * 0.5, Y1 + q]); tirnak(X2, Y2 + r * 0.1, 0); }
    dol(yatay(c, -0.24, 0.26, acik(ten, 0.12), [0.5, ten], [1, koyu(ten, 0.24)]), () => { c.moveTo(-0.125, -0.12); c.bezierCurveTo(-0.13, 0.06, -0.21, 0.2, -0.215, 0.4); c.bezierCurveTo(-0.22, 0.5, -0.17, 0.55, -0.1, 0.55); c.bezierCurveTo(-0.05, 0.59, 0.06, 0.59, 0.11, 0.55); c.bezierCurveTo(0.2, 0.54, 0.236, 0.46, 0.226, 0.38); c.bezierCurveTo(0.21, 0.2, 0.14, 0.06, 0.135, -0.12); c.closePath(); }); c.strokeStyle = koyu(ten, 0.18); c.lineWidth = lw * 0.9; for (const [a, d] of [[-0.05, -0.13], [0, -0.04], [0.05, 0.06], [0.09, 0.15]]) { c.beginPath(); c.moveTo(a * 0.7, 0.16); c.quadraticCurveTo(a, 0.32, d, 0.45); c.stroke(); } for (const X of [-0.15, -0.045, 0.065, 0.165]) { c.fillStyle = "rgba(255,226,200,.26)"; c.beginPath(); c.ellipse(X - 0.01, 0.49, 0.036, 0.024, 0, 0, TAU); c.fill(); }
  }
  if (on || b > 0.99) { const A = [-0.17, 0.2], B = [orta(-0.24, -0.29, b), orta(0.44, 0.42, b)], C = [orta(-0.13, -0.27, b), orta(0.7, 0.62, b)]; dol(yatay(c, -0.34, -0.06, acik(ten, 0.14), [0.6, ten], [1, koyu(ten, 0.18)]), () => { kapsul(c, ...A, 0.082, ...B, 0.062); }); dol(yatay(c, -0.34, -0.06, acik(ten, 0.14), [0.6, ten], [1, koyu(ten, 0.18)]), () => { kapsul(c, ...B, 0.062, ...C, 0.048); }); c.fillStyle = ten; c.beginPath(); c.ellipse(...B, 0.052, 0.04, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(A[0] + 0.05, A[1], 0.09, 0.1, 0, 0, TAU); c.fill(); tirnak(C[0] - 0.006, C[1] + 0.006, -0.3); }
  c.restore();
}
export function kadeh(c, w, h, t) {
  if (t >= 3.12) return dizCok(c, w, h, t);
  sahne(c, w, h, { x: 600, y: 330, ust: 0.44, yt: 28, z: 1.03 + 0.05 * k01(t / 3), zEn: 1.08 }, "kavgakadeh", sedirDibi, (c, d, f) => {
    // arkada bekleyen hizmetkâr: yalnız eteği ve ayakları görünür
    { const Z = 2.5, [x, y] = Y2.P(1.02, 0, Z), m = Y2.m(Z); oval(c, "rgba(20,8,10,.4)", x, y + 2, m * 0.3, m * 0.02); person(c, x, y, BOY * m, { act: "stand", dir: -1, robe: "#3a4a5e", trim: "#a08a5a", inner: "#cdbd98", sash: "#7a4a2a", hat: "takke", skin: "#c08a60", beard: null, armTo: [0.035, -0.5], backTo: [-0.03, -0.495], t, sade: true, kal: true }); }
    // sedirden sarkan kol
    const birak = arasi(t, BIRAK - 0.14, BIRAK + 0.08), sal = Math.sin(t * 1.7) * 3 * (1 - birak) + Math.exp(-Math.max(0, t - BIRAK) * 1.8) * Math.sin((t - BIRAK) * 5) * 9 * birak, W = [436 + sal, 96], R = MURAT.robe; oval(c, "rgba(16,2,8,.3)", W[0] + 26, W[1] + 70, 62, 150); sarkanEl(c, W[0], W[1], EL, "#dcae8c", birak, 0);
    kol(c, [372, -210, 390, -60, W[0], W[1] + 8], [78, 66, 45], { fill: yatay(c, 330, 480, acik(R, 0.16), [0.5, acik(R, 0.08)], [1, koyu(R, 0.3)]), line: "#160a12", lw: 3, trim: "#c9a24a" });
    // kadeh: elden kayar, mermere çarpar, sekip yuvarlanır
    let i = 0; while (i < KDH.length - 2 && t > KDH[i + 1][0]) i++; const A = KDH[i], B = KDH[i + 1], u = k01((t - A[0]) / (B[0] - A[0])), dus = i === 0 ? u * u : i < KDH.length - 2 ? (B[2] > A[2] ? u * u : 1 - (1 - u) * (1 - u)) : 1 - (1 - u) * (1 - u), x = orta(A[1], B[1], i === KDH.length - 2 ? 1 - (1 - u) * (1 - u) : u) + (t < BIRAK ? sal : 0), y = orta(A[2], B[2], dus), a = orta(A[3], B[3], u) + (t < BIRAK ? sal * 0.006 : 0), r = orta(40, 54, arasi(t, 1.9, 3.1));
    // şerbet: bal rengi; önce damlalar, sonra yayılan ıslaklık
    if (t > 1.9) { const k = 1 - Math.exp(-(t - 1.9) * 1.7), cx = 480 + k * 60, cy = 452; c.save(); c.globalAlpha *= 0.86; for (const [dx, dy, e] of [[0, 0, 1], [66, 10, 0.72], [-54, 8, 0.56], [120, 3, 0.4]]) oval(c, "#c0822e", cx + dx * k, cy + dy * k, 116 * e * k, 21 * e * k); c.globalAlpha *= 0.7; oval(c, "#f0c878", cx - 26 * k, cy - 5 * k, 58 * k, 6 * k); oval(c, "rgba(255,240,200,.7)", cx + 34 * k, cy - 3 * k, 24 * k, 2.4 * k); c.restore(); for (let n = 0; n < 16; n++) { const q = (t - 1.9) / (0.34 + rs(n) * 0.2); if (q > 1) continue; oval(c, "#c07a28", 476 + (rs(n * 3) - 0.42) * 260 * q, 440 - Math.sin(q * Math.PI) * (40 + rs(n * 7) * 90), 5 - q * 2, 6 - q * 2); } } else if (t > BIRAK) for (let n = 0; n < 6; n++) oval(c, "#c07a28", x + (rs(n) - 0.5) * 46, y - 30 - rs(n * 3) * 60 * u, 4, 7);
    if (t > BIRAK) oval(c, `rgba(20,8,10,${0.44 * arasi(y, 260, 430)})`, x, Math.max(y + r * 0.5, 446) + 5, r * 1.3, r * 0.24); kadehCiz(c, x, y - (t < BIRAK ? 0 : r * 0.2), r, a); if (t < BIRAK + 0.3) sarkanEl(c, W[0], W[1], EL, "#dcae8c", birak, 1);
    carp(c, yuva(c, 980, 250, 900, [[0, "#ffdcae"], [0.4, "#c8927a"], [0.76, "#5a4260"], [1, "#2a2240"]])); parla(c, 1010, 236, 330 * titre(t), "255,160,80", 0.28); { c.save(); c.translate(960, 470); c.scale(1, 0.4); parla(c, 0, 0, 330, "255,180,104", 0.2 * titre(t)); c.restore(); } const v = t > 1.9 ? Math.exp(-(t - 1.9) * 9) : 0; if (v > 0.03) parla(c, 470, 440, 200, "255,226,170", 0.5 * v); karanlik(c, 1 - arasi(t, 0, 0.3)); karanlik(c, arasi(t, 2.9, 3.12));
  });
}
function dizCok(c, w, h, t) {      // haber geldi: cellat önünde diz çökmüş, kement yerde
  sahne(c, w, h, { x: 600, y: 420, ust: 0.5, yt: 168, z: 1.08 + 0.06 * k01((t - 3.1) / 3.1), zEn: 1.14 }, "kavgakapi", odaDur, (c, d, f) => {
    acikOda(c, t, c => { cellat(c, 1, -0.56, 7.7, t, { ek: { armTo: [0.035, -0.5], backTo: [-0.03, -0.495], expr: "uzgun" } }); cellat(c, 2, 0.58, 7.7, t, { ek: { armTo: [0.035, -0.5], backTo: [-0.03, -0.495], expr: "uzgun" } }); }, c => {
      const [x, y] = P(0.05, 0, 5.3), m = M(5.3), L = CELLAT[0], n = "#1c1834", g = k => kat(L[k], n, 0.2); oval(c, "rgba(8,3,10,.5)", x, y + 4, m * 0.5, m * 0.1); seated(c, x, y, 0.83 * 1.86 * m, { robe: g("robe"), trim: g("trim"), sash: g("sash"), skin: g("skin"), beard: L.beard, beardLen: 0.3, inner: "#a8946c", hat: "barata", hatColor: "#8a222c", oturus: "diz", el: "diz", dir: 0, cushion: false, expr: "uzgun", t: t * 0.8, seed: 3, kal: true });
      for (const [r, e] of [["rgba(20,2,6,.8)", 7], ["#b01c2a", 4.6], ["rgba(255,150,130,.5)", 1.6]]) { c.strokeStyle = r; c.lineWidth = e; c.beginPath(); c.moveTo(x - 92, y + 40); c.bezierCurveTo(x - 60, y + 22, x - 30, y + 64, x + 6, y + 46); c.bezierCurveTo(x + 40, y + 30, x + 12, y + 20, x - 4, y + 36); c.bezierCurveTo(x - 10, y + 60, x + 60, y + 66, x + 104, y + 44); c.stroke(); }
    });
    carp(c, yuva(c, 600, 480, 620, [[0, "#ffe6c8"], [0.5, "#d8b0a0"], [1, "#6a6088"]])); karanlik(c, 1 - arasi(t, 3.12, 3.4));
  });
}

// ============================================================ 3. taht: gece odasında mumlar birer birer yanar
export function taht(c, w, h, t) {
  const K = 1.2, H = FH / K; sahne(c, w, h, { x: 600, y: 520, ust: 0.5, yt: 236, z: 1.02 + 0.12 * arasi(t, 0, 4.4), zEn: 1.14 }, "kavgataht", c => {
    c.save(); c.scale(K, K); tahtOdasi(c, 0, 1000, 0, H, { mv: "", dert: 0, dolu: 0.7, sir: -1, bas: false }); c.save(); c.translate(80, 280); c.beginPath(); c.rect(0, 0, 104, 300); c.clip(); c.translate(-80, -280); kapiAksam(c, 0, 1); c.restore(); c.save(); c.translate(PEN.x, PEN.y); penIci(c, "", 0, 1); c.restore(); for (const [x, y, e, b] of UST) { c.fillStyle = "rgba(12,14,44,.66)"; kemerYol(c, x, x + e, y, y + e * 0.62, y + b); c.fill(); } c.restore();
  }, (c, d, f) => {
    const Y = SAMDAN.map((_, i) => arasi(t, 0.45 + i * 0.2, 0.8 + i * 0.2)), as = arasi(t, 0.95, 1.7), I = (Y[0] + Y[1]) / 2; c.save(); c.scale(K, K); seated(c, TAHTYER.x, TAHTYER.y - 70 * TAHTYER.k, 178 * TAHTYER.k, { ...tahtFigur(24), dir: 0, t: t * 0.8, pose: "lap", cushion: false, kal: true, expr: "gururlu" });
    c.save(); c.globalCompositeOperation = "multiply"; const q = c.createRadialGradient(500, 430, 70, 500, 440, 620); q.addColorStop(0, kat("#4a4c86", "#ffe8c6", I * 0.6 + as * 0.4)); q.addColorStop(0.42, kat("#34366a", "#b8907c", I * 0.6 + as * 0.4)); q.addColorStop(1, kat("#1c1e46", "#5a4a68", I * 0.5 + as * 0.5)); c.fillStyle = q; c.fillRect(0, 0, 1000, H); c.restore();
    SAMDAN.forEach(([x, y], i) => { if (Y[i] <= 0.02) return; mum(c, x, y - 2, 9 * Y[i], t + i); parla(c, x, y, 230 * titre(t + i * 2), "255,170,84", 0.34 * Y[i]); }); ASKI.forEach((a, i) => { for (const [x, y] of askiKandil(a)) { oval(c, `rgba(255,220,140,${as})`, x, y, 2.2, 3.4); } parla(c, a[0], a[1] + 14, 130, "255,176,92", 0.3 * as); }); parla(c, 500, 420, 260, "255,196,110", 0.14 * as); c.restore(); karanlik(c, 1 - arasi(t, 0, 0.5));
  });
}
