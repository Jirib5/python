// santiye.js (2.71): Yapılar sayfasında eserin çevresi: arkadaki şehir, şantiye toprağı, taş ve kereste istifleri, taşçı çardağı, kireç teknesi, mimarbaşının maketi,
// duvarla birlikte çıkan iskele, kağnı, sırık hamalları, yontucular. Ölçü eserresim.js'teki B: metreyle; resim 1200 × 900.
// santiyeDur(c, id, s, hal, p): duran arka · santiyeOn(c, id, s, hal): duran ön (saydam; uzaktakiler bunun ardından geçer) · santiyeCanli(c, t, id, s, hal, p, tas, on): kıpırdayanlar
// hal: "yok" (temel atılmadı) | "is" | "dur" (iş durdu) | "bit"
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, kirp, gok, selvi, agac, tasDuvar, tahta, kubbe, minare, buhar, cuval, kazan } from "./mimari.js";
import { seyrek } from "./katman.js";
import { mvs, KIR, uzakSirt, yamac, bayir, deniz, denizCanli, kagni, karsiKiyi } from "./acikart.js";
import { W, H, HZ, B, TAU, ESERLER, cephe, SK, vadi, kemerler } from "./eserresim.js";
import { ev } from "./evler.js";
import { cami, selatin } from "./cami.js";
import { iskele, cesme } from "./eserart.js";
import { topCiz, sancakCiz } from "./cadirart.js";
import { ayasofya, dikilitas, ormeSutun, burmali } from "./filmsaray.js";
import { USTA, MIMAR } from "./filmacilis.js";
import { insaat, DUR, golge } from "./insaatkit.js";
import { halktan, pof, BOY } from "./filmkit.js";
import { siradan } from "./atcins.js";
import { flatHorse } from "./flat.js";
import { person, birds } from "./life.js";
import { kadirga, kayik } from "./gemi.js";
import { okuz, guvercin } from "./hayvanart.js";

const SULU = { kasimpasa: { y0: 612, y1: 646, kizak: 1 }, yenicami: { y0: 548, y1: 616 } }, KAY = { selimiye: 0, yenicami: 5, selatin: 2, darussifa: 7, tophane: 9, kasimpasa: 1, yeniodalar: 4, harem: 0, kirkcesme: 6 };   // önü deniz olanlar: kara şeridi, suyun başladığı yer
const { kutu3, istif, tomruk, yigin, tekne, cardak, sehpa, halat, torba, kisi, yurut, yontucu, sirik, vinc, hamur } = insaat(B);
const evSira = (c, x0, x1, y, k, kar, toh = 1, bos) => { for (let x = x0, i = 0; x < x1; i++) { const e = k * (0.8 + rs(i * 5 + toh) * 0.4), z = rs(i * 7 + toh * 3); if (!(bos && bos(x + e / 2))) { if (z < 0.12) selvi(c, x + e / 2, y + 2, k * 1.7, kar ? "kis" : "", i); else if (z < 0.2) agac(c, x + e / 2, y + 2, k * 1.3, kar ? "kis" : "", i); else ev(c, x, y, e, k * (0.72 + rs(i * 11 + toh) * 0.3), { toh: i * 7 + toh, kar }); } x += e * 1.02; } };

// ============================================================ arkadaki yer
const ARKA = {
  selimiye(c, s, k) {   // Edirne: alçak sırtlar, Eski Cami ile üç şerefeli minare, evler
    uzakSirt(c, s, -10, 1210, 545, 44, 3); yamac(c, s, -10, 1210, x => 514 - 10 * Math.sin(x * 0.009 + 1) - 5 * Math.sin(x * 0.03), 552, 25, { sira: 3, boy: 44 });
    cami(c, 1052, 553, 118, { kar: k, toh: 4 }); minare(c, 192, 552, 13, 176, { kar: k, serefe: 3 }); cami(c, 124, 553, 104, { kar: k, toh: 2 }); for (const [x, h] of [[262, 78], [282, 60], [930, 82], [952, 66], [30, 72]]) selvi(c, x, 556, h, mvs(s), x);
  },
  yenicami(c, s, k) {   // Eminönü: solda Topkapı'nın servili sırtı, sağda Süleymaniye
    yamac(c, s, -10, 1210, x => 520 - 92 * Math.exp(-Math.pow((x - 90) / 210, 2)) - 118 * Math.exp(-Math.pow((x - 1040) / 170, 2)) - 26 * Math.exp(-Math.pow((x - 600) / 260, 2)), 552, 24, { sira: 6, boy: 120 });
    for (let i = 0; i < 24; i++) { const x = -6 + i * 13 + rs(i) * 6; selvi(c, x, 520 - 84 * Math.exp(-Math.pow((x - 90) / 200, 2)) + 24 + rs(i * 3) * 34, 40 + rs(i * 5) * 26, mvs(s), i); } for (let i = 0; i < 7; i++) kubbe(c, 46 + i * 22, 440 + (i % 2) * 6, 10, { kasnak: 5, kar: k, ince: 80, alem: false }); kut(c, "#ddd0b2", 34, 441, 158, 16); { const x = 118; kut(c, yatay(c, x - 8, x + 8, "#efe6d0", "#b7a988"), x - 7, 392, 14, 60); cokgen(c, k ? "#f2f5f8" : "#76828f", [[x - 10, 393], [x + 10, 393], [x, 378]]); }
    selatin(c, 1040, 424, 176, { kar: k, minare: 4 }); evSira(c, -14, 1220, 556, 34, k, 3);
  },
  selatin(c, s, k) {   // Atmeydanı: solda Ayasofya, önde dikilitaş ve örme sütun
    yamac(c, s, -10, 1210, x => 512 - 16 * Math.sin(x * 0.008), 552, 24, { sira: 3, boy: 40 }); ayasofya(c, 176, 556, 3.7, k); evSira(c, 380, 1220, 556, 36, k, 5); for (const [x, h] of [[330, 96], [352, 74], [880, 104], [1110, 92], [1140, 70]]) selvi(c, x, 560, h, mvs(s), x);
  },
  kirkcesme(c, s, k) {   // Belgrad ormanı
    uzakSirt(c, s, -10, 1210, 470, 90, 5); const f = x => 408 - 40 * Math.sin(x * 0.006 + 2) + 40 * Math.exp(-Math.pow((x - 600) / 240, 2)); bayir(c, s, f, -10, 1210, 610, { parsel: 0, cali: 10 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 38; i++) { const x = -10 + i * 33 + rs(i * 3 + r) * 20, y = f(x) + 26 + r * 30 + rs(i * 5 + r) * 14; if (y < vadi(x) + 6) agac(c, x, y, 50 + r * 12 + rs(i * 7 + r) * 14, mvs(s), i + r * 9); }
  },
  darussifa(c, s, k) {   // çarşı yanı: evler, mahalle camisi, çınarlar
    yamac(c, s, -10, 1210, x => 470 - 40 * Math.sin(x * 0.0042 + 0.4) - 10 * Math.sin(x * 0.02), 560, 34, { sira: 4, boy: 110 }); cami(c, 1010, 470, 92, { kar: k, toh: 6 }); evSira(c, -14, 1220, 590, 62, k, 7); for (const [x, h] of [[40, 190], [1164, 176]]) agac(c, x, 598, h, mvs(s), x);
  },
  tophane(c, s, k) {   // Galata yamacı ve kulesi
    yamac(c, s, -10, 1210, x => 452 - 116 * Math.exp(-Math.pow((x - 500) / 330, 2)) - 40 * Math.exp(-Math.pow((x - 1060) / 220, 2)), 566, 32, { sira: 7, boy: 170 }); { const x = 510, y = 372, r = 26; kut(c, yatay(c, x - r, x + r, "#e6d8b8", [0.4, "#cfbf9c"], [1, "#85765a"]), x - r, y - 124, r * 2, 138); for (let i = 1; i < 14; i++) cizgi(c, "rgba(80,60,40,.24)", 0.9, [x - r, y - 124 + i * 9.6], [x + r, y - 124 + i * 9.6]); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) kut(c, "#3a2c24", x - 17 + i * 10.6, y - 112 + j * 30, 4, 9); kut(c, "#d8caa8", x - r - 3, y - 129, r * 2 + 6, 7); cokgen(c, k ? "#f2f5f8" : yatay(c, x - r, x + r, "#a3adb8", "#4f5a66"), [[x - r - 4, y - 128], [x + r + 4, y - 128], [x, y - 186]]); cizgi(c, "#d8ac48", 2, [x, y - 184], [x, y - 198]); }
    evSira(c, -14, 1220, 594, 60, k, 4);
  },
  kasimpasa(c, s, k) { yamac(c, s, -10, 1210, x => 448 - 58 * Math.sin(x * 0.0034 + 0.5) - 12 * Math.sin(x * 0.017), 590, 34, { sira: 5, boy: 140 }); cami(c, 196, 482, 120, { kar: k, toh: 3 }); for (const [x, h] of [[96, 96], [116, 74], [302, 90], [980, 104], [1004, 80], [1030, 92]]) selvi(c, x, 512, h, mvs(s), x); evSira(c, -14, 1220, 604, 56, k, 9); },
  yeniodalar(c, s, k) { yamac(c, s, -10, 1210, x => 494 - 26 * Math.sin(x * 0.005 + 1.4) - 8 * Math.sin(x * 0.021), 560, 34, { sira: 4, boy: 90 }); cami(c, 150, 520, 150, { kar: k, toh: 7 }); evSira(c, -14, 1220, 590, 60, k, 2); for (const [x, h] of [[34, 150], [1150, 168]]) agac(c, x, 598, h, mvs(s), x); },
  harem(c, s, k) {   // sarayın kendi bahçesi: servilerin ardında matbah bacaları ve kubbeler; uzakta Haliç
    deniz(c, s, 0, W, 492, 560, { n: 60, b: 0.6 }); karsiKiyi(c, s, -10, 1210, 496, 34, { toh: 4, cami: [[0.08, 0.8], [0.92, 0.9]] }); for (let i = 0; i < 58; i++) { const x = -10 + i * 21.6 + rs(i) * 10; (i % 4 === 1 ? agac : selvi)(c, x, 566 + rs(i * 3) * 12, i % 4 === 1 ? 84 + rs(i) * 20 : 90 + rs(i * 7) * 62, mvs(s), i); }
  },
};

// ============================================================ yer
function maket(c, X, Z, id, en) {   // sehpa üstünde eserin ağaçtan maketi; en: maketin eni (m)
  const [x, by, m] = sehpa(c, X, Z, en), g = en * m / (id === "kirkcesme" ? 1000 : ESERLER[id].w * 2 + 40); if (id === "kirkcesme") kirp(c, () => { c.beginPath(); c.rect(x - en * m * 0.5, by - 400 * g, en * m, 400 * g + 2); }, () => cephe(c, id, x, by, g, false, { is: 2 })); else cephe(c, id, x, by, g, false, { is: 2 });
}
function yer(c, id, s, hal) {
  const kar = s === "kis", y0 = ESERLER[id].y - 6, bit = hal === "bit" && id !== "harem", T = kar ? ["#eef2f6", "#c6d1dc"] : s === "guz" ? ["#d0bb92", "#a08259"] : ["#d9c69c", "#ad8f61"]; kut(c, dusey(c, y0, H, ...T), 0, y0, W, H - y0);
  if (bit) B.yer(c, -26, 26, 12, 4500 / (y0 - HZ), (g, e, b) => { tasDuvar(g, 0, 0, e, b, kar ? "#dfe6ec" : "#cbb88e", 42, 21, { derz: 0.18 }); }); if (bit) kut(c, dusey(c, y0, y0 + 60, kar ? "rgba(255,255,255,.4)" : "rgba(255,246,224,.36)", "rgba(255,246,224,0)"), 0, y0, W, 60);
  if (hal !== "bit") {   // çiğnenmiş toprak: taş tozu, kağnı izleri, yongalar
    for (let i = 0; i < 150; i++) { const u = Math.pow(rs(i * 3), 1.4), y = y0 + 8 + u * (H - y0), k = (y - HZ) / 200; oval(c, kar ? `rgba(150,140,128,${0.05 + rs(i) * 0.08})` : i % 2 ? "rgba(255,246,222,.16)" : "rgba(90,60,30,.09)", rs(i * 7) * W, y, 60 * k + 8, 7 * k + 1); }
    for (const z of [32.4, 33.6]) { const y = B.P(0, 0, z)[1]; kut(c, kar ? "rgba(120,100,84,.4)" : "rgba(80,52,28,.2)", 0, y, W, 2.4); } for (let i = 0; i < 170; i++) { const u = Math.pow(rs(i * 3 + 1), 1.2), y = y0 + 30 + u * (H - y0 - 34), k = (y - HZ) / 260, x = 600 + (rs(i * 7 + 2) - 0.5) * 1150; if (kar && i % 3) continue; cokgen(c, i % 3 ? "#e9dfc6" : "#b9a680", [[x, y], [x + 7 * k, y - 4 * k], [x + 12 * k, y], [x + 6 * k, y + 2.4 * k]]); }
  }
}
const CIM = (c, s, y0, x0, x1, n, toh = 1) => { if (s === "kis") return; for (let i = 0; i < n; i++) { const x = x0 + rs(i * 7 + toh) * (x1 - x0), y = y0 + 10 + rs(i * 3 + toh) * (H - y0), k = (y - HZ) / 190; c.strokeStyle = i % 2 ? "rgba(70,96,44,.6)" : "rgba(150,164,84,.55)"; c.lineWidth = 1.4 * k; c.beginPath(); for (const d of [-1, 0, 1]) { c.moveTo(x + d * 3 * k, y); c.quadraticCurveTo(x + d * 4 * k, y - 8 * k, x + d * 7 * k, y - 15 * k); } c.stroke(); } };
// ---------- vadi (Kırkçeşme): iki yamaç, ortada dere
const dereU = y => Math.pow(Math.max(0, (y - 590) / 310), 1.15), dereX = y => 663 + 470 * dereU(y), dereW = y => 9 + (y - 590) * 0.135;
function dereArka(c, s) { const R = KIR[s]; cokgen(c, dusey(c, 556, 600, acik(R.deniz[0], 0.1), R.deniz[0]), [[644, 558], [651, 558], [676, 604], [650, 604]]); }   // kemerin ardında görünen su
function vadiYer(c, s) {
  const kar = s === "kis", R = KIR[s], f = x => vadi(x) - 3; c.fillStyle = dusey(c, 420, H, acik(R.cayir[0], 0.06), koyu(R.cayir[1], 0.1)); c.beginPath(); c.moveTo(-10, H + 5); for (let x = -10; x <= 1210; x += 10) c.lineTo(x, f(x)); c.lineTo(1210, H + 5); c.fill();
  kirp(c, () => { c.beginPath(); c.moveTo(-10, H + 5); for (let x = -10; x <= 1210; x += 10) c.lineTo(x, f(x)); c.lineTo(1210, H + 5); }, () => { for (let i = 0; i < 12; i++) { c.strokeStyle = `rgba(40,40,30,${0.055 - i * 0.004})`; c.lineWidth = 4 + i * 5; c.beginPath(); for (let x = -10; x <= 1210; x += 14) c.lineTo(x, f(x)); c.stroke(); } });   // kemerin çimene düşen gölgesi
  { const L = [], S = []; for (let y = 588; y <= H + 6; y += 8) { const w = dereW(y); L.push([dereX(y) - w, y]); S.push([dereX(y) + w, y]); } S.reverse(); cokgen(c, kar ? "#b9c6cf" : "#a48c62", [...L.map(([x, y]) => [x - 3 - (y - 588) * 0.022, y]), ...S.map(([x, y]) => [x + 3 + (y - 588) * 0.022, y])]); cokgen(c, dusey(c, 590, H, R.deniz[0], R.deniz[1]), [...L, ...S]); for (let i = 0; i < 30; i++) { const y = 606 + rs(i * 3) * 290, k = (y - 520) / 200, x = dereX(y) + (rs(i * 7) - 0.5) * dereW(y) * 1.5, d = i % 2 ? 1 : -1; if (i % 3 === 0) { const X = dereX(y) + d * dereW(y) * 1.06; oval(c, "rgba(30,24,16,.2)", X + 2 * k, y + 2 * k, 11 * k, 5.4 * k); oval(c, i % 2 ? "#9a917e" : "#b3aa96", X, y, 10 * k, 5.4 * k); oval(c, "rgba(255,255,255,.22)", X - 2 * k, y - 1.8 * k, 5 * k, 2 * k); } else cizgi(c, "rgba(240,252,255,.4)", 1.4 * k, [x - 9 * k, y], [x + 9 * k, y]); } }
  for (let i = 0; i < 60; i++) { const x = rs(i * 7) * W, y = vadi(x) + 14 + Math.pow(rs(i * 3), 1.2) * (H - vadi(x)); if (Math.abs(x - dereX(y)) < 60 + dereW(y)) continue; oval(c, i % 2 ? "rgba(255,250,214,.12)" : "rgba(40,50,20,.1)", x, y, 60, 9); } CIM(c, s, 560, 0, 1200, 120, 5);
  { const P = B.P, z0 = 22.7, z1 = 24.2, a = 4.75, b = 6.95; cokgen(c, "rgba(20,16,12,.3)", [P(a, -0.1, z0), P(b, -0.1, z0), P(b + 0.1, -0.1, z1), P(a + 0.1, -0.1, z1)]); cokgen(c, kar ? "#eef3f6" : "#a87c4e", [P(a, 0.1, z0), P(b, 0.1, z0), P(b, 0.1, z1), P(a, 0.1, z1)]); for (let i = 1; i < 9; i++) { const X = a + (b - a) * i / 9; cizgi(c, "rgba(60,34,14,.5)", 1, P(X, 0.1, z0), P(X, 0.1, z1)); } cokgen(c, "#6e4a28", [P(a, 0.1, z0), P(b, 0.1, z0), P(b, -0.04, z0), P(a, -0.04, z0)]); }   // derenin üstünde kalas geçit
}
// ---------- rıhtım (Kasımpaşa): gözlerin önü su, önde taş rıhtım
const RIH = B.P(0, 0, 18.6)[1];
function rihtim(c, id, s, hal) {
  const kar = s === "kis", { y0, y1, kizak } = SULU[id], bit = hal === "bit", T = kar ? ["#eef2f6", "#ccd6df"] : bit && !kizak ? ["#d9cba6", "#c2ae84"] : ["#cfbd94", "#ab9268"]; kut(c, dusey(c, y0, y1, ...T), 0, y0, W, y1 - y0);
  if (!kizak) { if (bit) { B.yer(c, -70, 70, 4500 / (y1 - HZ), 4500 / (y0 - HZ), (g, e, b) => { tasDuvar(g, 0, 0, e, b, kar ? "#dfe6ec" : "#cbb88e", 110, 21, { derz: 0.18 }); }); kut(c, dusey(c, y0, y1, "rgba(255,246,224,.4)", "rgba(255,246,224,0)"), 0, y0, W, y1 - y0); } kut(c, acik(T[0], 0.4), 0, y1 - 13, W, 4); kut(c, dusey(c, y1 - 9, y1 + 1, "#a8987a", "#6e6250"), 0, y1 - 9, W, 11); for (let x = 6; x < W; x += 21) kut(c, "rgba(50,36,24,.3)", x + rs(x) * 5, y1 - 9, 1.2, 10); }
  deniz(c, s, 0, W, y1, RIH + 6, { n: 100, b: 1.2 }); kut(c, "rgba(30,24,30,.3)", 0, y1 - 1, W, 5); if (!kizak && hal !== "yok") for (let i = 0; i < 16; i++) { const a = 0.2 * (1 - i / 16); kut(c, yatay(c, 380, 820, "rgba(236,226,200,0)", [0.3, `rgba(236,226,200,${a})`], [0.7, `rgba(236,226,200,${a})`], [1, "rgba(236,226,200,0)"]), 380 + rs(i) * 14, y1 + 4 + i * 5, 440 - rs(i * 3) * 18, 5); }   // yapının suya vuran aksi
  if (kizak && hal !== "yok") for (let i = 0; i < 5; i++) { const m = 600 + (-235 + i * 94 + 47) * 2; for (const d of [-24, 24]) cokgen(c, "#7a5230", [[m + d - 5, 620], [m + d + 5, 620], [m + d * 1.2 + 7, 664], [m + d * 1.2 - 7, 664]]); for (let j = 0; j < 5; j++) cizgi(c, "#5e3c1e", 4, [m - 34, 626 + j * 8], [m + 34, 626 + j * 8]); }
  if (kizak) { const r = kar ? "#e2e8ee" : "#cdbd98"; kut(c, dusey(c, RIH, H, acik(r, 0.1), koyu(r, 0.14)), 0, RIH, W, H - RIH); B.yer(c, -16, 16, 11.5, 18.6, (g, e, b) => tasDuvar(g, 0, 0, e, b, r, 38, 8, { derz: 0.2 })); kut(c, acik(r, 0.5), 0, RIH - 3, W, 9); kut(c, "rgba(40,26,16,.3)", 0, RIH + 6, W, 3); }
  else { const r = kar ? "#d5dde4" : "#a9804f"; kut(c, dusey(c, RIH, H, r, koyu(r, 0.2)), 0, RIH, W, H - RIH); B.yer(c, -16, 16, 11.5, 18.6, (g, e, b) => tahta(g, 0, 0, e, b, r, 14, { dik: true, toh: 3 })); kut(c, dusey(c, RIH - 4, RIH + 9, acik(r, 0.34), koyu(r, 0.2)), 0, RIH - 4, W, 13); for (let i = 0; i < 9; i++) { const x = 40 + i * 140; kut(c, yatay(c, x - 8, x + 8, "#7a5a38", "#3e2a18"), x - 8, RIH + 6, 16, 5); } }
  for (const X of [-8.6, -3.4, 3.6, 8.8]) { const [x, y] = B.P(X, 0, 18), k = B.m(18) / 50, A = kizak ? ["#9a8a6c", "#5e503a", "#b8a888"] : ["#8a6238", "#4a3018", "#b08a58"]; kut(c, yatay(c, x - 9 * k, x + 9 * k, A[0], A[1]), x - 9 * k, y - 26 * k, 18 * k, 26 * k); oval(c, kar ? "#f6f9fb" : A[2], x, y - 26 * k, 11 * k, 4 * k); }
}

// ============================================================ yapı: ne kadarı çıktıysa
const TAKOZ = { en: 36, kt: 30 };
const kesim = (id, p) => { const e = ESERLER[id]; return e.y - Math.max(id === "kirkcesme" ? 46 : 16, e.h * p); };
const ustu = (e, Y) => X => Math.max(e.y - e.sil(X - 600) - 10, Y - 20);
const eskide = (e, x) => !!e.eski && x > 600 + e.eski[0] && x < 600 + e.eski[1];
function kesYol(c, e, Y, st) { const x0 = 600 - e.w * 1.36, n = Math.round(e.w * 2.72 / st), en = e.w * 2.72 / n; c.beginPath(); c.moveTo(x0, e.y + 60); const E = e.eski ? 600 + e.eski[1] : -9e9; for (let i = 0; i < n; i++) { const a = x0 + i * en, b = a + en; for (const [u, v] of a < E && b > E ? [[a, E], [E, b]] : [[a, b]]) { const q = eskide(e, (u + v) / 2) ? 0 : Y + Math.round((rs(i * 7 + 3) - 0.5) * 4) * st * 0.22; c.lineTo(u, q); c.lineTo(v, q); } } c.lineTo(x0 + e.w * 2.72, e.y + 60); c.closePath(); }
function yapi(c, id, s, hal, p) {
  const e = ESERLER[id], k = s === "kis", mv = mvs(s); if (hal === "bit") { if (id !== "kirkcesme") oval(c, "rgba(24,14,8,.2)", 600, e.y, e.w * 1.12, 8); return cephe(c, id, 600, e.y, 1, k, { mv }); }
  if (hal === "yok") { if (id === "kirkcesme") { c.save(); c.beginPath(); c.moveTo(-10, H); for (let i = 0; i <= 30; i++) { const x = i * 40; c.lineTo(x, 470 + 70 * Math.sin(i * 1.3) + rs(i) * 60 - (x < 200 || x > 1040 ? 90 : 0)); c.lineTo(x + 40, 470 + 70 * Math.sin(i * 1.3) + rs(i + 3) * 60 - (x < 200 || x > 1040 ? 90 : 0)); } c.lineTo(1210, H); c.closePath(); c.clip(); cephe(c, id, 600, e.y, 1, k, { mv }); c.restore(); return; }
    if (e.eski) { c.save(); c.beginPath(); c.rect(600 + e.eski[0] - 20, 0, e.eski[1] - e.eski[0] + 20, H); c.clip(); cephe(c, id, 600, e.y, 1, k, { mv, is: 1 }); c.restore(); }
    // ip çekilmiş arsa: temizlenmiş toprak, kazıklar, ipler; ayakların yeri küçük karelerle belli
    const x0 = e.eski ? 600 + e.eski[1] + 14 : 600 - e.w, x1 = 600 + e.w, d = 23, ic = (x1 - x0) * 0.05, N = Math.max(4, Math.round((x1 - x0) / 62)), Y = [e.y - 5, e.y + 7, e.y + d], P = (u, v) => { const y = Y[0] + (Y[2] - Y[0]) * v, q = ic * (1 - v); return [x0 + q + (x1 - x0 - 2 * q) * u, y]; };
    cokgen(c, k ? "rgba(168,150,124,.55)" : "rgba(104,72,38,.3)", [P(-0.02, -0.1), P(1.02, -0.1), P(1.03, 1.12), P(-0.03, 1.12)]); for (let i = 0; i < 26; i++) { const [x, y] = P(rs(i * 3), 1.2 + rs(i * 7) * 0.24); oval(c, i % 2 ? "#a88a5e" : "#8f7048", x, y, 9 + rs(i) * 9, 3 + rs(i * 5) * 2.4); } for (let i = 1; i < N; i++) for (const v of [0.26, 0.74]) { const a = P((i - 0.12) / N, v - 0.09), b = P((i + 0.12) / N, v + 0.09); kut(c, "rgba(56,34,16,.5)", a[0], a[1], b[0] - a[0], b[1] - a[1]); kut(c, "rgba(250,244,226,.5)", a[0], b[1], b[0] - a[0], 0.9); }
    const ip = (a, b, h) => cizgi(c, "#e2c88e", 1.2, [a[0], a[1] - h], [b[0], b[1] - h]); for (const v of [0, 0.5, 1]) { const h = 7 + v * 5; for (let i = 0; i <= N; i++) { const q = P(i / N, v); cizgi(c, "#6e4826", 1.6 + v, q, [q[0], q[1] - h - 2]); if (i) ip(P((i - 1) / N, v), q, h); } } for (let i = 0; i <= N; i++) { const a = P(i / N, 0), b = P(i / N, 1); cizgi(c, "#e2c88e", 1, [a[0], a[1] - 7], [b[0], b[1] - 12]); } return;
  }
  const Y = kesim(id, p), sk = iskeleAcik(e, Y);
  if (id === "kirkcesme") { yarimKemer(c, e, Y, k); return; }
  if (e.kub) { const [dx, ky, r, h] = e.kub, by = e.y - ky, x = 600 + dx; if (Y < by + 6 && Y > by - h - 4) kirp(c, () => { c.beginPath(); c.rect(0, 0, W, Y + 6); }, () => { for (const f of [-1, -0.74, -0.42, 0.42, 0.74, 1]) { c.strokeStyle = "#8a5e36"; c.lineWidth = 2.8; c.beginPath(); c.ellipse(x, by, Math.abs(f) * r, h, 0, f < 0 ? Math.PI : Math.PI * 1.5, f < 0 ? Math.PI * 1.5 : TAU); c.stroke(); } cizgi(c, "#8a5e36", 2.8, [x, by], [x, by - h]); for (const q of [0.3, 0.6, 0.85]) { const w = r * Math.sqrt(1 - q * q); cizgi(c, "#a87444", 2, [x - w, by - h * q], [x + w, by - h * q]); } }); }
  oval(c, "rgba(24,14,8,.2)", 600, e.y, e.w * 1.1, 7); c.save(); kesYol(c, e, Y, e.m > 10 ? 26 : 18); c.clip(); cephe(c, id, 600, e.y, 1, k, { mv, is: 1 }); c.restore();
  for (const [a, b] of sk) iskele(c, a, b, e.y + 1, ustu(e, Y), { ...TAKOZ, lw: e.m > 10 ? 2.6 : 2 });
  for (const [mx, mb] of e.mn) { const dip = Math.abs(mx) > e.w ? e.y + 1 : e.y - e.sil(mx); if (Y > e.y - mb && Y < dip - 6) iskele(c, 600 + mx - 15, 600 + mx + 15, dip, () => Y - 16, { en: 15, kt: 24, lw: 1.3 }); }   // minarenin iskelesi yerden (ya da damdan) çıkar
}
const iskeleAcik = (e, Y) => { void Y; return e.eski ? [[600 + e.eski[1] + 8, 600 + e.w + 6]] : [[600 - e.w - 6, 600 + e.w + 6]]; };
function yarimKemer(c, e, Y, k) {
  const n = Math.round((SK.x1 - SK.x0) / SK.k), en = (SK.x1 - SK.x0) / n; c.save(); kesYol(c, e, Y, 30); c.clip(); cephe(c, "kirkcesme", 600, e.y, 1, k); c.restore();
  // kemer kalıpları: ağaç yay, dikmeler, göğüsleme
  for (const [m, w, t, u, dip] of kemerler()) { if (Y > u + 46 || Y < t - 70) continue; const D = Math.min(dip, u + 150); for (const d of [-0.82, -0.3, 0.3, 0.82]) cizgi(c, "#8a5e36", 4, [m + d * w, D], [m + d * w * 0.96, u - 4]); cizgi(c, "#a87444", 5, [m - w, u], [m + w, u]); for (const d of [-0.62, 0, 0.62]) cizgi(c, "#8a5e36", 3.4, [m, u], [m + d * w, t + (u - t) * d * d * 0.8 + 6]); c.strokeStyle = "#b98a54"; c.lineWidth = 5; c.beginPath(); c.moveTo(m - w * 0.96, u); c.bezierCurveTo(m - w * 0.96, u - (u - t) * 0.6, m - w * 0.44, t + 6, m, t + 3); c.bezierCurveTo(m + w * 0.44, t + 6, m + w * 0.96, u - (u - t) * 0.6, m + w * 0.96, u); c.stroke(); }
  for (let i = 0; i <= n; i++) { const x = SK.x0 + i * en, y = vadi(x); if (y - Y > 24) iskele(c, x - 30, x + 30, y + 3, () => Y - 18, { en: 30, kt: 30, lw: 2.2 }); }
}

// ============================================================ duran resim
export function santiyeDur(c, id, s, hal, p) {
  const kar = s === "kis", e = ESERLER[id], is = hal === "is" || hal === "dur", su = !!SULU[id]; gok(c, W, 560, mvs(s), { bulut: 4, toh: 3 + KAY[id] }); isik(c, 250, 120, 420, "255,246,220", kar ? 0.16 : 0.28); kut(c, kar ? "#e6edf2" : kat(KIR[s].cayir[1], KIR[s].uzak, 0.2), 0, 540, W, H - 540); ARKA[id](c, s, kar);
  { const y = e.y; kut(c, dusey(c, y - 190, y, `rgba(${KIR[s].pus},0)`, `rgba(${KIR[s].pus},.34)`), 0, y - 190, W, 190); }   // uzağın pusu: yapı öne çıksın
  if (id === "kirkcesme") { dereArka(c, s); yapi(c, id, s, hal, p); vadiYer(c, s); } else if (su) { rihtim(c, id, s, hal); yapi(c, id, s, hal, p); } else { yer(c, id, s, hal); yapi(c, id, s, hal, p); }
  if (id === "selatin") { for (const [X, Z, f] of [[-22.5, 60, dikilitas], [23.5, 64, ormeSutun], [18, 74, burmali]]) { const [x, y] = B.P(X, 0, Z); f(c, x, y, B.m(Z)); } }
  if (id === "harem") bahce(c, s, hal);
  if (is && !su && id !== "kirkcesme") { istif(c, -14.6, 26.5, 5, 3, 3, 2); yigin(c, 13.6, 28, 2.1, 1.7, "#d8c69a", 3); yigin(c, 5.2, 31, 1.5, 1, "#f0ebde", 5); cardak(c, -16.4, 36, 7.2, kar)(); } if (hal === "bit" && AVLU.includes(id)) for (const [X, Z, h] of [[-19, 38, 7], [19.6, 40, 6.6]]) agacDik(c, X, Z, h, s);
}
const AVLU = ["selimiye", "selatin", "darussifa", "yeniodalar"], agacDik = (c, X, Z, h, s) => { const [x, y] = B.P(X, 0, Z), m = B.m(Z); oval(c, s === "kis" ? "#dfe6ec" : "#8a6c46", x, y, m * 0.9, m * 0.2); agac(c, x, y, m * h, mvs(s), X); };
// ---------- yakında duranlar
export function santiyeOn(c, id, s, hal) {
  if (hal === "bit") return bitmis(c, id, s); const su = !!SULU[id], vd = id === "kirkcesme"; if (hal === "yok") { arsa(c, id, s); maket(c, vd ? 2.4 : 5, 13.6, id, 3); return; }
  esya(c, id, s); if (!vd) maket(c, 6.7, su ? 16.6 : 17.4, id, 2.5);
}
function bahce(c, s, hal) {   // Harem'in alt bahçesi: şimşir tarhlar, mermer havuz, kumlu yollar
  const kar = s === "kis", R = KIR[s]; if (hal !== "bit") return; cokgen(c, kar ? "rgba(255,255,255,.4)" : "rgba(255,246,222,.4)", [B.P(-2.6, 0, 60), B.P(2.6, 0, 60), B.P(2.8, 0, 12), B.P(-2.8, 0, 12)]);
  for (const d of [-1, 1]) for (const [a, b, z0, z1, gul] of [[4.4, 21, 33, 50], [4, 14, 21.5, 30], [4.4, 11, 13, 19, 1]]) { const L = [B.P(d * a, 0, z1), B.P(d * b, 0, z1), B.P(d * b, 0, z0), B.P(d * a, 0, z0)], w = B.m(z0) * 0.24; cokgen(c, "rgba(40,30,16,.2)", L.map(([x, y]) => [x + w * 0.4, y + w * 0.6])); cokgen(c, kar ? "#dfe7ec" : dusey(c, L[0][1], L[3][1], R.cayir[0], koyu(R.cayir[1], 0.04)), L); c.lineJoin = "round"; for (const [r, q] of [[kar ? "#c8d4de" : "#2f5630", 1], [kar ? "#f6f9fb" : "#4f7f45", 0.62], [kar ? "#ffffff" : "#7aa862", 0.2]]) { c.lineWidth = w * q; c.strokeStyle = r; c.beginPath(); L.forEach((n, i) => c[i ? "lineTo" : "moveTo"](n[0], n[1] - w * (1 - q) * 0.5)); c.closePath(); c.stroke(); }
    if (!kar) for (let i = 0; i < 62; i++) { const X = d * (a + 0.7 + rs(i * 3 + z0) * (b - a - 1.4)), Z = z0 + 0.7 + rs(i * 7 + z0) * (z1 - z0 - 1.4), [x, y] = B.P(X, 0, Z), m = B.m(Z); if (gul) { oval(c, "rgba(30,40,16,.3)", x, y, m * 0.2, m * 0.06); for (let j = 0; j < 5; j++) oval(c, j % 2 ? "#3f7a3a" : "#5a9448", x + (rs(i + j * 3) - 0.5) * m * 0.3, y - m * (0.12 + rs(i * 2 + j) * 0.24), m * 0.1, m * 0.09); for (let j = 0; j < 3; j++) oval(c, ["#c8384a", "#e89aa8", "#f6ead8"][(i + j) % 3], x + (rs(i * 5 + j) - 0.5) * m * 0.3, y - m * (0.2 + rs(i * 3 + j) * 0.2), m * 0.05, m * 0.05); } else { cizgi(c, "#3f6f34", m * 0.03, [x, y], [x, y - m * 0.36]); oval(c, ["#c23a34", "#e2b04a", "#f2ece0", "#b8487a"][i % 4], x, y - m * 0.42, m * 0.075, m * 0.1); } } }
  for (const d of [-1, 1]) for (const [X, Z, h] of [[17, 31.6, 5.6], [15.4, 20.4, 5], [23, 51, 6]]) { const [x, y] = B.P(d * X, 0, Z); oval(c, "rgba(24,20,10,.24)", x + 4, y, B.m(Z) * 0.7, B.m(Z) * 0.14); selvi(c, x, y, B.m(Z) * h, mvs(s), X); }
  { const Z = 25.6, [x, y] = B.P(0, 0, Z), m = B.m(Z), a = m * 2.5, b = m * 0.5; oval(c, "rgba(40,30,20,.25)", x, y + m * 0.1, a * 1.12, b * 1.2); oval(c, "#b8ab92", x, y + m * 0.08, a * 1.06, b * 1.1); oval(c, "#efe7d5", x, y - m * 0.1, a * 1.06, b * 1.1); oval(c, kar ? "#c6d6de" : "#5fa3b6", x, y - m * 0.08, a * 0.94, b * 0.92); kut(c, yatay(c, x - 5, x + 5, "#fff8ea", "#b8ab92"), x - 4, y - m * 1.1, 8, m * 1.08); oval(c, "#efe6d2", x, y - m * 1.08, m * 0.6, m * 0.13); oval(c, kar ? "#dfe8ee" : "#8fc0cc", x, y - m * 1.1, m * 0.5, m * 0.09); }
}
function esya(c, id, s) {   // iş sürerken yakında duranlar
  const kar = s === "kis";
  if (id === "kasimpasa") { tomruk(c, -9.6, 16.6, 4.4, 4, kar); halat(c, -4.6, 16.4); { const [x, y] = B.P(-7.2, 0, 13.4), m = B.m(13.4) * 0.8; c.strokeStyle = "#35302e"; c.lineWidth = m * 0.1; c.lineCap = "round"; oval(c, "rgba(24,14,8,.3)", x, y, m * 1.1, m * 0.12); c.beginPath(); c.moveTo(x - m, y - m * 0.1); c.lineTo(x + m * 0.8, y - m * 0.46); c.moveTo(x + m * 0.5, y - m * 0.95); c.quadraticCurveTo(x + m * 1.1, y - m * 0.5, x + m * 0.94, y - m * 0.02); c.stroke(); cizgi(c, "#7a5230", m * 0.14, [x - m * 1.1, y - m * 0.4], [x - m * 0.7, y + m * 0.1]); } return; }
  if (id === "yenicami") { istif(c, -10.6, 16.2, 4, 1, 3, 2); torba(c, -4.7, 16.8); halat(c, 9.9, 15.4); return; }
  if (id === "kirkcesme") { istif(c, -10.8, 19.4, 3, 2, 2, 4); yigin(c, -6, 21.4, 1.4, 1, "#d8c69a"); tekne(c, -4.7, 18.6); tomruk(c, 9.4, 19, 4.2, 4, kar); return; }
  istif(c, -11.4, 19.6, 3, 2, 2, 7); torba(c, -6.3, 21.4); tekne(c, 4.3, 21.6); tomruk(c, 9.8, 18.6, 4.6, 4, kar);
}
function arsa(c, id, s) { const kar = s === "kis"; if (id === "kasimpasa" || id === "yenicami") { tomruk(c, -9.4, 16.6, 4.2, 3, kar); halat(c, 9.8, 16.4); return; } if (id === "kirkcesme") { istif(c, -10.4, 19.6, 3, 2, 2, 4); return; } istif(c, -13.4, 24.6, 4, 2, 2, 2); tomruk(c, 9.8, 22, 4.6, 3, kar); }
function bitmis(c, id, s) {
  const kar = s === "kis", m27 = B.m(27.5); if (AVLU.includes(id)) for (const [X, Z, h] of id === "darussifa" ? [[-14.6, 27, 6], [14.6, 27, 5.6]] : [[-15, 27, 6.4], [15.4, 28, 6]]) agacDik(c, X, Z, h, s); if (id === "kirkcesme") for (const [X, Z, h] of [[-13.6, 22, 7.4], [14.8, 22.6, 7]]) agacDik(c, X, Z, h, s);
  if (id === "darussifa" || id === "yeniodalar") { const [x, y] = B.P(-8.4, 0, 27.5); cesme(c, x, y, m27 * 3.2, { kar }); }
  if (id === "yeniodalar") for (const X of [8.6, 10.6, 12.6]) { const [x, y] = B.P(X, 0, 26), m = B.m(26); oval(c, "rgba(24,14,8,.3)", x, y, m * 0.7, m * 0.14); for (const d of [-0.5, 0, 0.5]) cizgi(c, "#3a302c", m * 0.07, [x + d * m * 0.8, y - m * 0.3], [x + d * m, y]); kazan(c, x, y - m * 0.16, m * 0.95); }
  if (id === "tophane") for (const [X, Z, d] of [[-13.4, 27, 1], [-10.6, 21, 1], [10.8, 21.6, -1]]) { const [x, y] = B.P(X, 0, Z); topCiz(c, x, y, B.m(Z) * 1.9, d); }
  if (id === "kasimpasa" || id === "yenicami") { if (id === "kasimpasa") tomruk(c, -9.6, 16.6, 4, 3, kar); else halat(c, -8.8, 16); const [x, y] = B.P(9, 0, 16), m = B.m(16); for (let i = 0; i < 4; i++) { const X = x + (i % 2) * m * 0.8 - (i > 1 ? 0 : m * 0.4), Yy = y - (i > 1 ? 0 : m * 0.14); oval(c, "rgba(24,14,8,.28)", X + m * 0.05, Yy, m * 0.38, m * 0.08); c.fillStyle = yatay(c, X - m * 0.33, X + m * 0.33, "#b98a54", [0.4, "#9a6c3e"], [1, "#55371e"]); c.beginPath(); c.moveTo(X - m * 0.28, Yy - m * 0.86); c.quadraticCurveTo(X - m * 0.38, Yy - m * 0.43, X - m * 0.28, Yy); c.quadraticCurveTo(X, Yy + m * 0.09, X + m * 0.28, Yy); c.quadraticCurveTo(X + m * 0.38, Yy - m * 0.43, X + m * 0.28, Yy - m * 0.86); c.fill(); oval(c, "#8a6038", X, Yy - m * 0.86, m * 0.28, m * 0.075); for (const q of [0.2, 0.62]) { c.strokeStyle = "#3a302c"; c.lineWidth = m * 0.05; c.beginPath(); c.moveTo(X - m * 0.34, Yy - m * q); c.quadraticCurveTo(X, Yy - m * q + m * 0.09, X + m * 0.34, Yy - m * q); c.stroke(); } } }
}

// ============================================================ kıpırdayanlar
function ustalar(c, t, id, p) {   // iskelenin üstündekiler
  const e = ESERLER[id], Y = kesim(id, p), kt = TAKOZ.kt, U = ustu(e, Y), S = BOY * e.m; let j = 0; if (id === "kirkcesme") { const n = Math.round((SK.x1 - SK.x0) / SK.k), en = (SK.x1 - SK.x0) / n; for (let i = 1; i < n; i++) { const x = SK.x0 + i * en, y = vadi(x) + 3, k = Math.floor((y - Y + 18) / kt - 0.001); if (k < 1) continue; person(c, x + (i % 2 ? 8 : -10), y - k * kt, S, { ...USTA[i % 4], act: "stand", dir: i % 2 ? 1 : -1, t: t + i, seed: i, armTo: [0.22, -0.56 - 0.14 * Math.sin(t * 5 + i)], backTo: [0.1, -0.5] }); } const x = 780; vinc(c, x, Y - 14, vadi(x), e.m, t); return; }
  for (const [a, b] of iskeleAcik(e, Y)) { const n = Math.round((b - a) / (e.m > 10 ? 78 : 46)); for (let i = 0; i < n; i++, j++) { const x = a + (i + 0.3 + rs(j * 3) * 0.4) * (b - a) / n, kk = Math.floor((e.y + 1 - U(x)) / kt - 0.001); if (kk < 0) continue; const k = j % 3 === 2 ? Math.max(0, kk - 1 - Math.floor(rs(j) * 2)) : kk, y = e.y + 1 - k * kt, d = rs(j * 5) > 0.5 ? 1 : -1; if (j % 4 === 1) { const g = Math.sin(t * 0.22 + j) * 14, dx = Math.cos(t * 0.22 + j); person(c, x + g, y, S, { ...USTA[j % 4], act: "stand", dir: dx > 0 ? 1 : -1, t: t + j, seed: j, yuk: "kova", item: "#c9b98e" }); } else person(c, x, y, S, { ...USTA[j % 4], act: "stand", dir: d, t: t + j, seed: j, armTo: [0.22, -0.56 - 0.16 * Math.sin(t * (4 + rs(j) * 2) + j)], backTo: [0.1, -0.5] }); } const vx = a + (b - a) * 0.72; vinc(c, vx, Math.max(U(vx) + 6, Y - 14), e.y + 4, e.m, t); }
}
function tas(c, t, parlak, kar) {   // öndeki büyük mermer: parlıyorsa oyuncunun vuruşunu bekler
  const X = -1.32, Z = 15.2; if (parlak) { const a = 0.5 + 0.5 * Math.sin(t * 4); c.save(); c.globalCompositeOperation = "lighter"; isik(c, 600, 776, 168, "255,206,100", (kar ? 0.16 : 0.26) + a * 0.14); c.restore(); } const [x, y] = B.P(0, 0, Z), m = B.m(Z), [a, b] = [B.P(X, 1.21, Z), B.P(X + 2.64, 0.13, Z)];
  seyrek(c, "mermer", 600, 816, [130, 116, 130, 44], parlak ? 1 : 0, c => { c.translate(-600, -816); oval(c, "rgba(24,14,8,.34)", x + m * 0.1, y + 2, m * 1.7, m * 0.24); for (const d of [-0.9, 0.9]) kut(c, "#7a5230", x + d * m - m * 0.12, y - m * 0.14, m * 0.24, m * 0.18); kutu3(c, X, Z, 2.64, 1.08, 1.1, parlak ? "#eadfbf" : "#ddd0ae", 0.13, 4); c.strokeStyle = parlak ? "rgba(255,240,180,.95)" : "rgba(120,98,64,.4)"; c.lineWidth = parlak ? 3 : 1.4; c.strokeRect(a[0] + 7, a[1] + 7, b[0] - a[0] - 14, b[1] - a[1] - 14); }, 1e9);
  if (parlak) { const p = B.P(X, 1.21, Z + 1.1), q = B.P(X + 2.64, 1.21, Z + 1.1); cokgen(c, "rgba(255,248,214,.5)", [a, [b[0], a[1]], q, p]); for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i / 3) % 1, n = Math.floor(t * 0.5 + i / 3), x1 = a[0] + 18 + rs(i * 7 + n) * (b[0] - a[0] - 36), y1 = a[1] + 14 + rs(i * 3 + n) * (b[1] - a[1] - 30), r = 11 * Math.sin(u * Math.PI); c.fillStyle = `rgba(255,255,240,${Math.sin(u * Math.PI)})`; c.beginPath(); for (let j = 0; j < 8; j++) { const g = j / 8 * TAU, R = j % 2 ? r * 0.22 : r; c.lineTo(x1 + Math.cos(g) * R, y1 + Math.sin(g) * R); } c.closePath(); c.fill(); } }
}
export const mavna = (c, x, y, s, t, kar) => {   // taş yüklü mavna: s boyu (px); ardında kürekçi ayakta uzun küreğe asılır
  const k = s / 100, Y = y + Math.sin(t * 1.2) * k; c.save(); c.translate(x, Y); c.scale(k, k); oval(c, "rgba(16,32,46,.28)", 0, 9, 52, 3.4); const [a, b] = [-0.5 + 0.12 * Math.sin(t * 1.6), 0]; c.save(); c.translate(38, -6); c.rotate(a * 0.4 + b); cizgi(c, "#8a6238", 1.3, [-15, -9], [20, 15]); c.restore(); for (let v = 0; v < 2; v++) for (let i = 0; i < 6 - v; i++) { const X = -34 + i * 10 + v * 5, r = ["#e2d6b8", "#d5c7a4", "#ded1ae"][(i + v) % 3]; kut(c, dusey(c, -12 - v * 6, -5 - v * 6, acik(r, 0.24), koyu(r, 0.14)), X, -11.4 - v * 6, 9.4, 6.2); if (kar && (v || !i)) kut(c, "#f6f9fb", X, -12.2 - v * 6, 9.4, 1.3); }
  c.fillStyle = dusey(c, -8, 10, "#a87444", "#4e3018"); c.beginPath(); c.moveTo(-52, -9); c.lineTo(-44, -6); c.lineTo(42, -6); c.lineTo(52, -10); c.quadraticCurveTo(48, 6, 38, 9.4); c.lineTo(-38, 9.4); c.quadraticCurveTo(-48, 6, -52, -9); c.fill(); cizgi(c, "#d0a060", 1.4, [-51, -8.4], [-44, -5.4], [42, -5.4], [51, -9.4]); for (const q of [0, 4]) cizgi(c, "rgba(40,22,10,.4)", 0.6, [-46 + q, q], [45 - q, q]); c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i <= 14; i++) c.lineTo(-46 + i * 6.6, 9.6 + Math.sin(i * 1.5 + t * 2.4) * 0.6); c.stroke(); c.restore();
  const S = s * 0.235; person(c, x + 31 * k, Y - 5.6 * k, S, { ...USTA[0], act: "stand", dir: 1, t, seed: 3, armTo: [0.2 + 0.03 * Math.sin(t * 1.6), -0.6], backTo: [0.12, -0.52] });
};
export function santiyeCanli(c, t, id, s, hal, p, parlak, on = () => {}) {
  const kar = s === "kis", rh = !!SULU[id], kp = id === "kasimpasa", vd = id === "kirkcesme"; if (!kar) birds(c, ((t * 26) % 1400) - 100, 190 + 20 * Math.sin(t * 0.3), 5, 9, t);
  if (rh) { const y1 = SULU[id].y1; denizCanli(c, t, 0, W, y1 + 6, RIH, { n: 34, b: 2 }); if (kp) { kayik(c, 1290 - ((t * 15) % 1480), 706, 150, t, -1, { n: 2, toh: 3 }); if (hal === "bit") kadirga(c, 330 + Math.sin(t * 0.1) * 12, 704, 260, t, 1, { sarili: true, n: 0 }); } else { kayik(c, ((t * 17 + 200) % 1480) - 120, 652, 84, t, 1, { n: 3, toh: 2 }); if (hal === "is") mavna(c, 1360 - ((t * 13 + 430) % 1560), 712, 250, t, kar); else kayik(c, 1290 - ((t * 15 + 300) % 1480), 706, 150, t, -1, { n: 2, toh: 3 }); } }
  if (hal === "is") {
    ustalar(c, t, id, p); if (!rh && !vd) { { const u = (t * 0.34 + 20) % 52, [x, y] = B.P(-26 + u, 0, 33); yontucu(c, -13.4, 37.6, t, 1, 1); yontucu(c, -10.4, 37.4, t + 0.4, -1, 2); yurut(c, -20, 20, 38, -0.8, 0.3, t, { ...USTA[1], yuk: "kufe" }); kagni(c, x, y, B.m(33), t, { yuk: "tas" }); } yurut(c, -20, 20, 29.5, 0.9, 0.62, t, { ...USTA[3], yuk: "cuval" }); sirik(c, -13, 14, 24, 0.7, 0.2, t); hamur(c, 2.9, 22, t); on(); }
    else if (vd) { yurut(c, -16.5, 16.5, 23.9, -0.75, 0.4, t, { ...USTA[3], yuk: "cuval" }); sirik(c, -18, 16.5, 23, 0.7, 0.55, t); on(); hamur(c, -6.1, 18.8, t); }
    else { yurut(c, -13, 13, 17.7, 0.8, 0.3, t, { ...USTA[1], yuk: kp ? "odun" : "cuval" }); on(); }
    yontucu(c, -2.15, 15.5, t, 1, 0); tas(c, t, parlak, kar); yontucu(c, 2.15, 14.9, t + 0.33, -1, 3);
    if (vd) { kisi(c, 4.4, 18.6, t, { ...USTA[2], dir: -1, seed: 9, ...DUR }); kisi(c, 3.3, 18.2, t, { ...MIMAR, dir: -1, seed: 5, armTo: [0.26, -0.66 - 0.03 * Math.sin(t * 1.3)], backTo: [-0.03, -0.495] }); }
    else { const Z = rh ? 16.4 : 17.1; kisi(c, 4.7, Z, t, { ...MIMAR, dir: 1, seed: 5, say: Math.sin(t * 0.4) > 0.2, talk: 0.5 + 0.5 * Math.sin(t * 8), armTo: [0.27, -0.6 - 0.03 * Math.sin(t * 1.3)], backTo: [-0.03, -0.495] }); kisi(c, 8.75, Z + 0.4, t, { ...USTA[2], dir: -1, seed: 9, ...DUR }); }
  } else if (hal === "dur") { vincDur(c, id, p, t); on(); tas(c, t, false, kar); kisi(c, -4.7, 16.4, t, { ...USTA[1], dir: 1, seed: 6, armTo: [0.1, -0.49], backTo: [-0.03, -0.495] }); kisi(c, -3.4, 16, t, { ...USTA[0], dir: 1, seed: 3, ...DUR }); kisi(c, vd ? 3.3 : 4.6, rh ? 16.4 : 17.1, t, { ...MIMAR, dir: -1, seed: 5, armTo: [0.03, -0.55], backTo: [-0.03, -0.54] }); }
  else if (hal === "yok") {
    if (rh) { on(); kisi(c, -4.9, 16.6, t, { ...USTA[3], dir: 1, seed: 7, ...DUR }); kisi(c, -3.8, 16.2, t, { ...USTA[0], dir: 1, seed: 4, armTo: [0.1, -0.49], backTo: [-0.03, -0.495] }); }
    else { const Z = vd ? 21 : 25, X1 = vd ? -2 : -0.6; for (const [X, d, i] of [[-6.4, 1, 0], [X1, -1, 3]]) kisi(c, X, Z, t, { ...USTA[i], dir: d, seed: i + 4, armTo: [0.2, -0.6], backTo: [0.06, -0.52] }); const [a, y] = B.P(-6.4, 0, Z), [b] = B.P(X1, 0, Z), S = BOY * B.m(Z); c.strokeStyle = "#7a5a2c"; c.lineWidth = S * 0.034; const ip = () => { c.beginPath(); c.moveTo(a + 0.2 * S, y - 0.6 * S); c.quadraticCurveTo((a + b) / 2, y - (0.5 + 0.02 * Math.sin(t * 2)) * S, b - 0.2 * S, y - 0.6 * S); c.stroke(); }; ip(); c.strokeStyle = "#ecd6a0"; c.lineWidth = S * 0.018; ip(); on(); }   // iki usta ip gerer; mimarbaşı maketi gösterir
    const X = vd ? 0 : 2.6; kisi(c, X + 0.1, 13.5, t, { ...MIMAR, dir: 1, seed: 5, say: true, talk: 0.5 + 0.5 * Math.sin(t * 7), armTo: [0.27, -0.62 - 0.03 * Math.sin(t * 1.3)], backTo: [-0.03, -0.495] }); kisi(c, X + 4.75, 13.8, t, { ...USTA[2], dir: -1, seed: 9, ...DUR });
  } else canliBitmis(c, t, id, s, on);
}
function vincDur(c, id, p, t) { const e = ESERLER[id], Y = kesim(id, p); if (id === "kirkcesme") return vinc(c, 780, Y - 14, vadi(780), e.m, t, 1); const [a, b] = iskeleAcik(e, Y)[0], vx = a + (b - a) * 0.72; vinc(c, vx, Math.max(ustu(e, Y)(vx) + 6, Y - 14), e.y + 4, e.m, t, 1); }
const LEVENT = i => ({ robe: ["#8a2f34", "#2f5078", "#4a6a4a"][i % 3], inner: "#efe3c8", sash: "#e0b050", hat: "kulah", hatColor: "#a8323c", kilik: "yelek", beard: i % 2 ? "#2a1a10" : null, biyik: "#2a1a10", beardLen: 0.35, skin: ["#b97e56", "#c98f66", "#a86f4a"][i % 3], seed: i + 4 });
const YENICERI = i => ({ robe: ["#a8302c", "#2f5a86", "#3f6a4a"][i % 3], inner: "#efe3c8", sash: "#e8c050", hat: "bork", beard: null, biyik: "#2a1a10", skin: "#c98f66", seed: i + 2 });
function canliBitmis(c, t, id, s, on) {
  const K = KAY[id], H1 = (i, o = {}) => ({ ...halktan(i + K, t), ...o }), yol = L => { for (const [Z, v, faz, i, g = 20, o] of L) yurut(c, -g, g, Z, v, faz, t, H1(i, o)); };
  if (id === "tophane") { buhar(c, 600 - 171 * 1.6, 258, 60, t, "kara", 0.9, 7); buhar(c, 600 + 171 * 1.6, 302, 52, t + 2, "kara", 0.8, 7); for (let i = -2; i <= 2; i++) if (i % 2) buhar(c, 600 + i * 114 * 1.6, 352, 26, t + i, "tas", 0.6, 5); }
  if (id === "harem") {
    for (const d of [-1, 1]) kisi(c, d * 2, 38, t, { robe: "#7a1f2b", trim: "#d8b050", inner: "#efe3c8", sash: "#e8c050", hat: "kulah", hatColor: "#e9e0cc", rank: "aga", beard: null, biyik: "", skin: "#5a3a2a", dir: -d, seed: 5 + d, ...DUR }); if (s !== "kis") { const [x, y] = B.P(0, 0, 25.6), m = B.m(25.6); c.strokeStyle = "rgba(226,244,250,.8)"; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.4; c.beginPath(); c.moveTo(x + a * m * 0.6, y - m * 1.08); c.quadraticCurveTo(x + a * m * 1.1, y - m * (1.0 + 0.03 * Math.sin(t * 9 + i)), x + a * m * 1.3, y - m * 0.08); c.stroke(); } cizgi(c, "rgba(236,250,255,.9)", 2.6, [x, y - m * 1.1], [x, y - m * (1.62 + 0.04 * Math.sin(t * 7))]); }
    const BAG = i => ({ robe: ["#8a5a2c", "#6a4a2a"][i], inner: "#efe3c8", sash: "#c23a34", hat: "barata", hatColor: "#a8323c", beard: null, biyik: "#2a1a10", skin: ["#cf9468", "#b97e56"][i], seed: 4 + i }), tir = 0.05 * Math.sin(t * 2.2);
    for (const [X, Z, d, i] of [[-6.2, 20.3, 1, 0], [7.4, 12.6, -1, 1]]) { const [x, y, S] = kisi(c, X, Z, t + i, { ...BAG(i), dir: d, armTo: [0.24, -0.5 + tir], backTo: [0.13, -0.56 + tir] }); cizgi(c, "#8a5e34", S * 0.02, [x + d * S * 0.08, y - S * 0.7], [x + d * S * (0.42 + tir), y - S * 0.03]); for (let j = -2; j <= 2; j++) cizgi(c, "#5a5048", S * 0.012, [x + d * S * (0.42 + tir) + j * S * 0.026, y - S * 0.03], [x + d * S * (0.44 + tir) + j * S * 0.026, y + S * 0.012]); } return on();
  }
  if (id === "kirkcesme") {   // derede testi dolduran, geçitten geçenler, otlayan at
    yol([[23.9, -0.7, 0.2, 1, 17], [23, 0.7, 0.62, 3, 17]]); on(); { const [x, y] = B.P(-6.6, 0, 19.4), m = B.m(19.4); golge(c, x, y, m * 3.4); flatHorse(c, x, y, m * 1.88, t, { ...siradan(4), dir: 1, eat: 1 }); } kisi(c, -3.9, 18.8, t, H1(10, { dir: -1, ...DUR })); kisi(c, 4.7, 18.4, t, H1(0, { ...halktan(6, t), dir: 1, yuk: "testi" })); return;
  }
  if (SULU[id]) {
    if (id === "yenicami") { for (const [Z, v, faz, i] of [[104, 0.8, 0.1, 4], [92, -0.75, 0.5, 2], [80, 0.7, 0.8, 8], [70, -0.8, 0.3, 5]]) yurut(c, -40, 40, Z, v, faz, t, H1(i)); on(); yurut(c, -13, 13, 17.6, 0.75, 0.2, t, H1(1, { yuk: "sepet" })); yurut(c, -13, 13, 16.4, -0.7, 0.7, t, H1(3)); kisi(c, -3.6, 15.4, t, H1(7, { dir: 1, say: Math.sin(t * 0.7) > 0, talk: 0.5 + 0.5 * Math.sin(t * 8), ...DUR })); kisi(c, -2.4, 15.2, t, H1(2, { dir: -1, ...DUR })); kisi(c, 5.6, 14.6, t, { ...USTA[1], dir: -1, seed: 8, yuk: "tabla" }); return; }
    on(); yurut(c, -13, 13, 17.6, 0.75, 0.15, t, { ...LEVENT(2), yuk: "cuval" });  yurut(c, -13, 13, 16, -0.8, 0.6, t, { ...LEVENT(1), yuk: "hali" }); kisi(c, -2.7, 15.4, t, { ...LEVENT(0), dir: 1, armTo: [0.318, -0.755], backTo: [-0.03, -0.495] }); kisi(c, -3.9, 15.7, t, { ...LEVENT(3), dir: 1, ...DUR }); kisi(c, 5.4, 14.8, t, H1(0, { dir: -1, ...DUR })); return;
  }
  if (id === "yeniodalar") { for (const [X, d, i] of [[-3.4, 1, 0], [3.4, -1, 1]]) kisi(c, X, 48, t, { ...YENICERI(i), dir: d, ...DUR }); }
  yol([[46, 0.8, 0.1, 4, 15], [42, -0.75, 0.5, 2, 15]]); if (id === "yeniodalar") { const [x, y] = B.P(5.6, 0, 40); sancakCiz(c, x, y, B.m(40) * 5, t, "#c23a34", { dir: 1 }); }
  if (id !== "tophane") yol([[36, 0.7, 0.7, 6], [33, -0.8, 0.2, 1], [30, 0.75, 0.45, 9]]); else { const u = (t * 0.34 + 15) % 46, [x, y] = B.P(-24 + u, 0, 31), m = B.m(31); golge(c, x, y, m * 3); cizgi(c, "#6a4526", m * 0.08, [x + m * 0.6, y - m * 0.4], [x + m * 3.2, y - m * 1.05]); topCiz(c, x, y, m * 1.8, -1, { gulle: false }); okuz(c, x + m * 3.4, y, m / 100, t, { renk: "boz", poz: "yur", dir: 1, hiz: 0.42 }); yurut(c, -24 + 0, 22, 32.4, 0.34, (20.4 / 46) % 1, t, { ...USTA[0] }); }
  on(); yol([[23.6, 0.8, 0.3, 0], [18.5, -0.75, 0.62, 5]]);
  const GRUP = id === "yeniodalar" ? [[-4.6, 20.4, YENICERI(3)], [-3.6, 20, YENICERI(1)]] : id === "tophane" ? [[-4.6, 20.4, { ...YENICERI(0), hatColor: "#c23a34" }], [-3.6, 20, { ...USTA[3], seed: 8 }]] : [[-4.6, 20.4, H1(3)], [-3.6, 20, H1(10)]]; for (const [X, Z, o] of GRUP) kisi(c, X, Z, t, { ...o, dir: X > -4 ? -1 : 1, ...DUR }); if (id === "yeniodalar") kisi(c, 9.6, 25.2, t, { ...YENICERI(2), dir: 1, armTo: [0.24, -0.56 + 0.04 * Math.sin(t * 3)], backTo: [0.13, -0.6] });
  kisi(c, 6.6, 17.4, t, { ...USTA[1], dir: -1, seed: 8, yuk: K % 2 ? "tabla" : "gugum" }); { const X = -8.8, Z = 16.4; kisi(c, X, Z, t, { ...halktan(6, t), dir: 1, seed: 12 + K, ...DUR }); kisi(c, X + 0.62, Z - 0.2, t, { ...halktan(1 + K, t), dir: 1, cocuk: true, beard: null, biyik: "", hat: "takke", hatColor: "#a8323c", armTo: [0.16, -0.7 + 0.06 * Math.sin(t * 3)] }, 0.62); }
  if (id !== "tophane") for (let i = 0; i < 9; i++) { const X = 0.6 + rs(i * 3) * 3.8, Z = 16 + rs(i * 7) * 3, [x, y] = B.P(X, 0, Z); guvercin(c, x, y, B.m(Z) / 100, t * (0.7 + rs(i) * 0.4) + i, { dir: i % 2 ? 1 : -1, renk: i % 4 ? "gok" : "beyaz" }); }
}
export function toz(c, u) { for (let i = 0; i < 9; i++) { const a = i * 0.7; pof(c, 600 + Math.cos(a) * u * 150, 780 + Math.sin(a) * u * 60 - u * 46, 34 + u * 46, 0.6 * (1 - u), "246,236,212"); } for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.1 + rs(i) * 0.8), v = 90 + rs(i * 3) * 150, x = 600 + Math.cos(a) * v * u, y = 770 + Math.sin(a) * v * u + 190 * u * u; cokgen(c, `rgba(240,230,204,${1 - u})`, [[x, y], [x + 9, y - 5], [x + 13, y + 2], [x + 5, y + 6]]); } }
