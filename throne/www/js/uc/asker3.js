// Asker, atlı, top, gemi ve sancak kalıpları: 16. yüzyıl kılıkları, düşük çokgenli. Yüzü +z'ye bakar; ölçü metre.
// Parçalar (bol): 1 sol bacak, 2 sağ bacak, 3 silah ve kollar, 4 baş, 5-8 atın bacakları, 9 top namlusu, 10/11 kürekler, 12 atın başı, 13 atlının gövdesi, 14 flama
import * as T from "./three.js";
import { Kalip } from "./kalip.js";
const TEN = "#c98f66", SAKAL = "#2c1d14", CELIK = "#a9b0b6", DEMIR = "#4a4d52", TAHTA = "#6b4424", ALTIN = "#d9ab45", BEYAZ = "#efe6d2";

// başlıklar: y başın ortası
function baslik(K, tur, y, n, o) {
  const B = { ...o, n };
  if (tur === "bork") { K.boru(0.168, 0.16, 0.1, "#caa04a", { ...B, y: y + 0.1 }); K.boru(0.15, 0.17, 0.36, BEYAZ, { ...B, y: y + 0.32, z: -0.01, rx: -0.08 }); K.kutu(0.3, 0.52, 0.045, BEYAZ, { ...o, y: y + 0.19, z: -0.2, rx: 0.1 }); K.kutu(0.3, 0.06, 0.16, BEYAZ, { ...o, y: y + 0.47, z: -0.13 }); K.kutu(0.045, 0.28, 0.03, ALTIN, { ...o, y: y + 0.25, z: 0.155, rx: -0.08 }); }
  else if (tur === "kulah") { K.boru(0.05, 0.125, 0.17, "#8e2b2b", { ...B, y: y + 0.3 }); K.kure(0.05, "#8e2b2b", { ...B, y: y + 0.38, m: 3 }); K.ekle(halka(0.15, 0.078, n), BEYAZ, { ...o, y: y + 0.13, rx: Math.PI / 2 + 0.1 }); K.ekle(halka(0.125, 0.062, n), "#ddd2b8", { ...o, y: y + 0.215, rx: Math.PI / 2 - 0.14 }); }   // kısa külâhın çevresinde iki kat sarık
  else if (tur === "sarik") { K.kure(0.2, BEYAZ, { ...B, y: y + 0.16, sy: 0.72 }); K.boru(0.03, 0.09, 0.16, "#8e2b2b", { ...B, y: y + 0.33 }); K.cubuk([0, y + 0.2, 0.17], [0.02, y + 0.46, 0.14], 0.018, ALTIN, { ...o, r2: 0.004, n: 4 }); }
  else if (tur === "migfer") { K.torna([[0.18, 0], [0.175, 0.1], [0.11, 0.22], [0.02, 0.36], [0, 0.44]], CELIK, { ...B, y: y + 0.05 }); K.boru(0.186, 0.19, 0.09, "#8a6a2c", { ...B, y: y + 0.08 }); K.kutu(0.2, 0.2, 0.04, "#8d9297", { ...o, y: y - 0.06, z: -0.16 }); }
  else if (tur === "tac") { K.kure(0.19, BEYAZ, { ...B, y: y + 0.14, sy: 0.66 }); K.boru(0.022, 0.034, 0.34, "#c5261d", { ...o, n: 5, y: y + 0.4 }); K.kutu(0.05, 0.1, 0.05, "#c5261d", { ...o, y: y + 0.24, z: 0.13 }); }
  else if (tur === "kalpak") { K.boru(0.15, 0.2, 0.19, "#4b3423", { ...B, y: y + 0.14 }); K.kure(0.145, "#7c2f2a", { ...B, y: y + 0.22, sy: 0.7, ust: 1, m: 3, boya: 1 }); }
  else if (tur === "morion") { K.kure(0.185, CELIK, { ...B, y: y + 0.05, ust: 1, m: 4, sy: 1.15 }); K.kutu(0.03, 0.12, 0.36, "#8b9197", { ...o, y: y + 0.25 }); K.boru(0.2, 0.31, 0.05, "#9aa1a7", { ...B, y: y + 0.06, sx: 0.78, sz: 1.12 }); }
  else if (tur === "bere") { K.boru(0.27, 0.22, 0.07, "#2c2430", { ...B, y: y + 0.13, rz: 0.12, boya: 1 }); K.cubuk([0.14, y + 0.15, 0], [-0.02, y + 0.42, -0.24], 0.035, "#f4ead2", { ...o, r2: 0.008, n: 4 }); }
  else if (tur === "burnus") { K.kure(0.215, "#e6dcc4", { ...B, y: y + 0.05, z: -0.03, sy: 1.05 }); K.kutu(0.2, 0.16, 0.06, TEN, { ...o, y: y - 0.01, z: 0.17 }); }
  else { K.boru(0.13, 0.18, 0.13, "#6d5136", { ...B, y: y + 0.13 }); }
}
const halka = (r, k, n) => new T.TorusGeometry(r, k, 4, n + 1);
function bas(K, y, sapka, n, o, yas) { K.kure(0.155, TEN, { ...o, y, n, m: 5, sy: 1.12 }); K.kutu(0.17, 0.05, 0.05, SAKAL, { ...o, y: y - 0.055, z: 0.14 }); if (yas) K.kure(0.13, SAKAL, { ...o, y: y - 0.1, z: 0.055, n: 6, m: 4, sy: 0.85 }); K.kutu(0.05, 0.07, 0.06, "#b97e58", { ...o, y: y + 0.005, z: 0.155 }); baslik(K, sapka, y, n, o); }
// kalkan: nakışlı Osmanlı kalkanı ya da düz tahta
function kalkan(K, x, y, z, r, o) { K.ekle(new T.ConeGeometry(r, 0.12, 9), "#b8402f", { ...o, x, y, z, rz: 0, rx: Math.PI / 2, boya: 1 }); K.ekle(new T.TorusGeometry(r * 0.98, 0.022, 4, 9), ALTIN, { ...o, x, y, z: z - 0.05 }); K.kure(0.055, ALTIN, { ...o, x, y, z: z + 0.06, n: 5, m: 3 }); }

// Silah ve kollar omuzdan (y 1,36) döner: dinlenirken dik, vuruşta öne iner
function silah(K, s, B) {
  const o = { bol: B }, kol = "#8f2f28";
  if (s === "tufek") { K.cubuk([0.25, 1.36, 0], [0.24, 1.12, 0.22], 0.06, kol, { ...o, boya: 1 }); K.cubuk([-0.25, 1.36, 0], [0.1, 1.2, 0.27], 0.055, kol, { ...o, boya: 1 }); K.kutu(0.055, 0.34, 0.1, TAHTA, { ...o, x: 0.24, y: 1.02, z: 0.24 }); K.cubuk([0.24, 1.1, 0.22], [0.24, 2.28, 0.1], 0.024, DEMIR, o); K.cubuk([0.24, 1.1, 0.25], [0.24, 1.9, 0.165], 0.03, TAHTA, { ...o, n: 4 }); }
  else if (s === "mizrak" || s === "kargi") { const L = s === "kargi" ? 3.3 : 2.7; K.cubuk([0.26, 1.36, 0], [0.27, 1.16, 0.22], 0.06, kol, { ...o, boya: 1 }); K.cubuk([-0.26, 1.34, 0], [0.2, 1.36, 0.25], 0.055, kol, { ...o, boya: 1 }); K.cubuk([0.27, 0.15, 0.24], [0.27, L, 0.24], 0.024, "#7d5a34", { ...o, n: 4 }); K.ekle(new T.ConeGeometry(0.05, 0.28, 4), CELIK, { ...o, x: 0.27, y: L + 0.12, z: 0.24 }); }
  else if (s === "yay") { K.cubuk([0.25, 1.36, 0], [0.16, 1.2, 0.2], 0.055, kol, { ...o, boya: 1 }); K.cubuk([-0.25, 1.36, 0], [-0.2, 1.3, 0.4], 0.055, kol, { ...o, boya: 1 }); K.ekle(new T.TorusGeometry(0.42, 0.02, 4, 8, 2.4), "#5a3115", { ...o, x: -0.2, y: 1.3, z: 0.1, ry: -Math.PI / 2, rz: 0, rx: -1.2 + Math.PI }); K.boru(0.07, 0.055, 0.5, "#5b2f1d", { x: 0.16, y: 1.16, z: -0.24, rz: 0.35, n: 5 }); }
  else { K.cubuk([0.26, 1.36, 0], [0.34, 1.1, 0.2], 0.06, kol, { ...o, boya: 1 }); if (s === "balta") { K.cubuk([0.34, 0.75, 0.22], [0.34, 2.0, 0.26], 0.024, "#6d4a2a", { ...o, n: 4 }); K.kutu(0.03, 0.34, 0.2, CELIK, { ...o, x: 0.34, y: 1.82, z: 0.36 }); } else if (s) K.ekle(new T.TorusGeometry(0.75, 0.03, 3, 6, 1.1), CELIK, { ...o, x: 0.34, y: 1.1, z: 0.98, ry: -Math.PI / 2, rx: 0, rz: 0, sz: 0.5 }); K.cubuk([-0.26, 1.36, 0], [-0.33, 1.08, 0.18], 0.06, kol, { boya: 1 }); }
}
// kılıklar: sapka, kaftan rengi (boyali: birliğin rengi), salvar, silah
export const KILIK = {
  yen: { sapka: "bork", silah: "tufek", kaftan: "#a82b28", salvar: "#2f4a78", cizme: "#c98b2c", etek: 1 }, aza: { sapka: "kulah", silah: "mizrak", kaftan: "#8c5a34", salvar: "#e2d5b6", cizme: "#5b3a22", yelek: 1 }, topcu: { sapka: "kulah", silah: "", kaftan: "#4d5f3a", salvar: "#d9cba8", cizme: "#3f2a1c" },
  piyeu: { sapka: "morion", silah: "kargi", kaftan: "#555", salvar: "#d6c69e", cizme: "#6b4a2c", zirh: 1 }, tufeu: { sapka: "bere", silah: "tufek", kaftan: "#555", salvar: "#3b3540", cizme: "#5d4028" }, pirus: { sapka: "kalpak", silah: "balta", kaftan: "#555", salvar: "#4a4238", cizme: "#7d2f24", etek: 1, sakal: 1 }, okrus: { sapka: "kalpak", silah: "yay", kaftan: "#555", salvar: "#4a4238", cizme: "#5b3a22", etek: 1, sakal: 1 },
  pisaf: { sapka: "tac", silah: "mizrak", kaftan: "#555", salvar: "#d8c48e", cizme: "#7a4a24", etek: 1, sakal: 1 }, oksaf: { sapka: "tac", silah: "yay", kaftan: "#555", salvar: "#e0d2a8", cizme: "#7a4a24", etek: 1 }, tusaf: { sapka: "tac", silah: "tufek", kaftan: "#555", salvar: "#e0d2a8", cizme: "#7a4a24", etek: 1 }, oktat: { sapka: "kalpak", silah: "yay", kaftan: "#555", salvar: "#6a4e33", cizme: "#4a2f1e" },
  pifas: { sapka: "burnus", silah: "mizrak", kaftan: "#555", salvar: "#eadfc6", cizme: "#a06a34", etek: 1, sakal: 1 }, tufas: { sapka: "sarik", silah: "tufek", kaftan: "#555", salvar: "#eadfc6", cizme: "#a06a34", etek: 1 }, okfas: { sapka: "burnus", silah: "yay", kaftan: "#555", salvar: "#eadfc6", cizme: "#a06a34", etek: 1 }, asi: { sapka: "kep", silah: "balta", kaftan: "#7a6a4a", salvar: "#8a7a5a", cizme: "#4a3524", sakal: 1 }, okasi: { sapka: "kep", silah: "yay", kaftan: "#7a6a4a", salvar: "#8a7a5a", cizme: "#4a3524" },
  usta: { sapka: "sarik", silah: "", kaftan: "#8a6a3c", salvar: "#d8c8a0", cizme: "#4a3524", etek: 1, sakal: 1 }, isci: { sapka: "kulah", silah: "", kaftan: "#a08a5c", salvar: "#cdbb92", cizme: "#4a3524" },
};
export function asker(ad, ince) {
  const A = KILIK[ad] || KILIK.asi, K = new Kalip(), n = ince ? 8 : 5;
  for (const [b, x] of [[1, -0.12], [2, 0.12]]) { K.boru(0.125, 0.095, 0.48, A.salvar, { x, y: 0.56, n: n - 1, bol: b }); K.boru(0.075, 0.085, 0.34, A.cizme, { x, y: 0.2, n: n - 1, bol: b }); K.kutu(0.13, 0.1, 0.28, A.cizme, { x, y: 0.05, z: 0.05, bol: b }); }
  const e = A.etek ? 0.5 : 0.72; K.torna([[A.etek ? 0.33 : 0.27, e], [0.245, 0.86], [0.215, 1.02], [0.255, 1.26], [0.24, 1.4], [0.1, 1.48], [0, 1.49]], A.kaftan, { n, sz: 0.78, boya: 1 });
  if (A.etek) K.kutu(0.05, 0.9, 0.02, ALTIN, { y: 0.95, z: 0.2, rx: -0.06 }); K.boru(0.225, 0.235, 0.12, ad === "yen" ? "#e0c068" : "#7c2a24", { y: 1.0, n, sz: 0.8 });
  if (A.yelek) K.torna([[0.262, 0.98], [0.275, 1.26], [0.25, 1.41]], "#7a2420", { n, sz: 0.8 }); if (A.zirh) { K.torna([[0.26, 0.98], [0.275, 1.2], [0.24, 1.41], [0.1, 1.48]], CELIK, { n, sz: 0.86 }); }
  silah(K, A.silah, 3); if (A.silah === "tufek" && ince) K.kutu(0.05, 0.05, 0.5, "#3a2a1c", { x: -0.22, y: 0.92, z: -0.05, rx: 0.5 }); bas(K, 1.63, A.sapka, n, { bol: 4 }, A.sakal); return K.bitir();
}
// Atlı: at y 0–1,6, binicinin beli 1,45'te
const ATLI = { sip: { sapka: "migfer", silah: "kargi", at: "#6b4427", zirh: 1, kalkan: 1 }, aki: { sapka: "kalpak", silah: "kilic", at: "#8a6a48", kalkan: 1 }, sueu: { sapka: "morion", silah: "kilic", at: "#4b3526", zirh: 1 }, sutat: { sapka: "kalpak", silah: "yay", at: "#a58a5e" }, susaf: { sapka: "tac", silah: "kilic", at: "#8b6b4a", kalkan: 1 }, surus: { sapka: "migfer", silah: "kilic", at: "#5a4330", zirh: 1 }, sufas: { sapka: "burnus", silah: "kargi", at: "#d8cdb8" }, suasi: { sapka: "kep", silah: "kilic", at: "#75583a" }, sultan: { sapka: "sarik", silah: "kilic", at: "#efe9dc", zirh: 0 } };
export function atli(ad, ince) {
  const A = ATLI[ad] || ATLI.suasi, K = new Kalip(), n = ince ? 8 : 5, yele = ad === "sultan" ? "#d8d0c0" : "#2a1c12", AT = A.at;
  K.torna([[0, -0.82], [0.24, -0.72], [0.31, -0.4], [0.27, 0], [0.31, 0.42], [0.22, 0.72], [0, 0.82]], AT, { n, y: 1.12, rx: Math.PI / 2, sx: 0.95 });
  K.cubuk([0, 1.2, 0.58], [0, 1.78, 0.98], 0.2, AT, { n: n - 1, r2: 0.12, bol: 12 }); K.cubuk([0, 1.84, 0.9], [0, 1.56, 1.38], 0.135, AT, { n: n - 1, r2: 0.075, bol: 12 }); K.kutu(0.05, 0.56, 0.16, yele, { y: 1.63, z: 0.7, rx: 0.6, bol: 12 }); for (const x of [-0.06, 0.06]) K.ekle(new T.ConeGeometry(0.035, 0.13, 4), AT, { x, y: 1.97, z: 0.9, bol: 12 });
  K.cubuk([0, 1.25, -0.78], [0, 0.62, -1.02], 0.075, yele, { n: 4, r2: 0.03 });
  [[5, -0.17, 0.52], [6, 0.17, 0.52], [7, -0.17, -0.56], [8, 0.17, -0.56]].forEach(([b, x, z]) => { K.cubuk([x, 1.0, z], [x, 0.5, z + 0.02], 0.1, AT, { n: 4, r2: 0.06, bol: b }); K.cubuk([x, 0.52, z + 0.02], [x, 0.04, z], 0.055, AT, { n: 4, r2: 0.05, bol: b }); K.kutu(0.11, 0.09, 0.14, "#221a14", { x, y: 0.045, z: z + 0.02, bol: b }); });
  K.ekle(new T.CylinderGeometry(0.325, 0.325, 0.72, n, 1, true, -Math.PI * 0.62, Math.PI * 1.24), "#9a2b28", { y: 1.12, z: -0.05, rx: Math.PI / 2, ry: 0, boya: 1 }); K.kutu(0.34, 0.12, 0.42, "#5b2c1a", { y: 1.45, z: -0.02 });
  const S = { bol: 13 }; K.torna([[0.24, 1.38], [0.21, 1.62], [0.25, 1.88], [0.23, 2.0], [0.09, 2.08], [0, 2.09]], "#8a2a28", { ...S, n, sz: 0.8, boya: 1 }); if (A.zirh) K.torna([[0.245, 1.6], [0.265, 1.84], [0.235, 2.01]], "#9aa1a8", { ...S, n, sz: 0.86 });
  for (const x of [-1, 1]) { K.cubuk([x * 0.16, 1.45, 0.02], [x * 0.37, 1.12, 0.22], 0.1, "#d9cba6", { n: 4, r2: 0.08 }); K.cubuk([x * 0.37, 1.14, 0.22], [x * 0.37, 0.76, 0.14], 0.075, "#7a4a22", { n: 4 }); }
  const H = new Kalip(); silah(H, A.silah, 3); const t0 = K.p.length / 3; for (let i = 0; i < H.p.length; i += 3) { K.p.push(H.p[i], H.p[i + 1] + 0.6, H.p[i + 2]); K.n.push(H.n[i], H.n[i + 1], H.n[i + 2]); K.c.push(H.c[i], H.c[i + 1], H.c[i + 2]); } K.b.push(...H.b.map((v, i) => i % 2 === 0 && v === 0 ? 13 : i % 2 === 0 ? 15 : v)); K.i.push(...H.i.map(v => v + t0));
  if (A.kalkan) kalkan(K, -0.36, 1.72, 0.2, 0.28, S); if (A.silah === "kargi") K.yuzey((u, v) => [0.27, 3.5 - v * 0.22 - u * 0.05 * v, 0.24 - u * 0.62], 2, 1, "#c33", { bol: 15, boya: 1 }); if (ad === "sip") for (const x of [-0.2, 0.2]) K.cubuk([x, 1.7, -0.24], [x * 1.6, 2.5, -0.5], 0.05, "#e9dfc8", { ...S, n: 4, r2: 0.012 });
  bas(K, 2.22, A.sapka, n, S, ad === "sultan" || ad === "susaf"); if (ad === "sultan") { K.cubuk([0, 2.45, 0.16], [0, 2.95, 0.05], 0.05, "#1d1a18", { ...S, n: 4, r2: 0.02 }); K.kure(0.05, "#d33", { ...S, y: 2.45, z: 0.2, n: 5, m: 4 }); } return K.bitir();
}
// Sahra topu: kundak, iki teker, namlu
export function top3(ince) {
  const K = new Kalip(), n = ince ? 10 : 7; K.cubuk([0, 0.62, 0.2], [0, 0.12, -1.35], 0.13, TAHTA, { n: 4 }); for (const x of [-0.5, 0.5]) { K.ekle(new T.TorusGeometry(0.5, 0.055, 4, n + 2), "#4f331b", { x, y: 0.55, ry: Math.PI / 2 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; K.cubuk([x, 0.55 - Math.cos(a) * 0.48, -Math.sin(a) * 0.48], [x, 0.55 + Math.cos(a) * 0.48, Math.sin(a) * 0.48], 0.028, "#6b4826", { n: 3 }); } K.boru(0.09, 0.09, 0.14, "#3b2815", { x, y: 0.55, rz: Math.PI / 2, n: 6 }); } K.cubuk([-0.5, 0.55, 0], [0.5, 0.55, 0], 0.055, "#4f331b", { n: 4 });
  K.torna([[0, -0.86], [0.1, -0.84], [0.19, -0.74], [0.2, -0.6], [0.175, -0.56], [0.155, 0.2], [0.175, 0.22], [0.175, 0.28], [0.14, 0.3], [0.125, 1.02], [0.165, 1.05], [0.165, 1.14], [0.09, 1.14], [0.085, 0.95]], "#8b6a35", { n, y: 0.8, rx: Math.PI / 2 - 0.1, z: 0.14, bol: 9 }); return K.bitir();
}
// Kadırga: ince gövde, kürekler (10 sol, 11 sağ), üçgen yelkenler. Yüzü +z; boy ~13
export function kadirga(tur, ince) {
  const K = new Kalip(), L = tur === "bas" ? 7.4 : tur === "kal" ? 5 : 6.3, en = tur === "bas" ? 1.3 : tur === "kal" ? 0.85 : 1.05, kat = ince ? 14 : 8;
  const Y = (u, v) => { const z = -L + u * 2 * L, w = en * (u > 0.82 ? 1 - Math.pow((u - 0.82) / 0.18, 1.7) : u < 0.08 ? 0.7 + u * 3.75 : 1), a = (v - 0.5) * Math.PI, yuk = 0.95 + Math.pow(Math.abs(u - 0.45) * 1.7, 2.4) * 0.9; return [Math.sin(a) * w, -0.55 + (1 - Math.cos(a) ** 0.8) * yuk, z]; };
  K.yuzey(Y, kat, ince ? 6 : 4, (u, v) => Math.abs(v - 0.5) > 0.36 ? "#8a5a30" : "#4a2d18", {}); K.yuzey((u, v) => { const P = Y(Math.min(0.97, 0.03 + u * 0.94), 0); return [P[0] * (1 - 2 * v) * -0.96, P[1] - 0.24, P[2]]; }, kat, 1, "#b98a54");
  for (const x of [-1, 1]) { K.kutu(0.16, 0.16, L * 1.35, "#a3322b", { x: x * (en + 0.14), y: 0.52, z: -0.2, boya: 1 }); K.kutu(0.05, 0.06, L * 1.35, ALTIN, { x: x * (en + 0.23), y: 0.6, z: -0.2 }); }
  K.cubuk([0, 0.55, L * 0.9], [0, 0.85, L * 1.28], 0.1, "#5b3820", { r2: 0.05 }); K.ekle(new T.ConeGeometry(0.09, 0.4, 5), ALTIN, { y: 0.88, z: L * 1.3, rx: Math.PI / 2 - 0.2 });
  const ku = ince ? 11 : 7; for (const s of [-1, 1]) for (let i = 0; i < ku; i++) { const z = -L * 0.72 + i * L * 1.32 / (ku - 1); K.cubuk([s * (en + 0.05), 0.56, z], [s * (en + 2.3), -0.5, z - 0.25], 0.035, "#c9a06a", { n: 3, bol: s < 0 ? 10 : 11 }); K.kutu(0.5, 0.03, 0.16, "#a87f4c", { x: s * (en + 2.1), y: -0.42, z: z - 0.24, rz: -s * 0.44, bol: s < 0 ? 10 : 11 }); }
  const yel = (z0, h, g) => { K.cubuk([0, 0.3, z0], [0, h * 0.82, z0], 0.09, "#4b2f1a", { r2: 0.06 }); K.cubuk([0.12, h * 0.42, z0 + g * 0.62], [0.12, h * 1.16, z0 - g * 0.72], 0.055, "#5d3c20", { r2: 0.03, n: 4 }); K.yuzey((u, v) => { const a = [h * 0.42, z0 + g * 0.62], b = [h * 1.16, z0 - g * 0.72], c = [h * 0.3, z0 - g * 0.55], p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], y = p[0] + (c[0] - p[0]) * v, zz = p[1] + (c[1] - p[1]) * v; return [0.14 + Math.sin(Math.PI * v * 0.9) * Math.sin(Math.PI * Math.min(1, u + 0.12)) * 0.85, y, zz]; }, ince ? 10 : 6, ince ? 5 : 3, (u) => Math.floor(u * 10 + 0.01) % 2 ? "#ffffff" : BEYAZ, { boya: u => Math.floor(u * 10 + 0.01) % 2 ? 2 : 0 }); };
  if (tur === "bas") { yel(1.6, 7.6, 4.6); yel(4.9, 5.4, 3.0); yel(-2.9, 5.8, 3.2); } else if (tur === "kal") yel(0.8, 5.6, 3.4); else { yel(1.1, 6.8, 4.2); yel(4.4, 4.6, 2.5); }
  K.kutu(en * 1.5, 0.5, 0.1, "#7a2420", { y: 1.05, z: -L * 0.93, boya: 1 }); K.ekle(new T.CylinderGeometry(en * 0.95, en * 0.95, 2.0, 8, 1, true, -Math.PI / 2, Math.PI), "#b5352c", { y: 1.25, z: -L * 0.76, rx: Math.PI / 2, boya: 1 }); for (const x of [-1, 1]) for (const z of [-0.9, -0.63]) K.cubuk([x * en * 0.9, 0.5, L * z], [x * en * 0.9, 1.3, L * z], 0.04, ALTIN, { n: 4 }); K.kure(0.15, ALTIN, { y: 2.35, z: -L * 0.92, n: 6, m: 5 }); K.cubuk([0, 1.3, -L * 0.96], [0, 2.3, -L * 0.96], 0.04, ALTIN, { n: 4 });
  for (const x of [-0.35, 0, 0.35]) K.cubuk([x, 0.62, L * 0.62], [x * 1.1, 0.68, L * 0.86], 0.075, "#8b6a35", { n: 5 }); return K.bitir();
}
// Kalyon ve mavna: yüksek borda, kare yelkenler
export function kalyon(ince, mavna) {
  const K = new Kalip(), L = 6, en = 1.65, Y = (u, v) => { const z = -L + u * 2 * L, w = en * (u > 0.72 ? 1 - Math.pow((u - 0.72) / 0.28, 1.9) : u < 0.1 ? 0.78 + u * 2.2 : 1), a = (v - 0.5) * Math.PI, yuk = 1.9 + (u < 0.28 ? (0.28 - u) * 5.2 : 0) + (u > 0.8 ? (u - 0.8) * 3 : 0); return [Math.sin(a) * w, -0.7 + (1 - Math.cos(a) ** 0.7) * yuk, z]; };
  K.yuzey(Y, ince ? 16 : 10, ince ? 8 : 6, (u, v) => { const k = Math.abs(v - 0.5); return k > 0.44 ? "#c79a4c" : k > 0.36 ? "#6d4223" : k > 0.3 ? "#8c5a30" : "#4b2d18"; }, { boya: (u, v) => Math.abs(Math.abs(v - 0.5) - 0.42) < 0.03 ? 1 : 0 }); K.yuzey((u, v) => { const P = Y(Math.min(0.97, 0.03 + u * 0.94), 0); return [P[0] * (1 - 2 * v) * -0.96, P[1] - 0.3, P[2]]; }, 10, 1, "#b98a54");
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -L * 0.5 + i * L * 0.2; K.kutu(0.06, 0.26, 0.26, "#2a1a10", { x: s * en * 0.99, y: 0.52, z }); K.cubuk([s * en * 0.95, 0.5, z], [s * en * 1.22, 0.52, z], 0.07, "#4a4d52", { n: 5 }); }
  K.cubuk([0, 1.6, L * 0.85], [0, 2.9, L * 1.42], 0.09, "#5b3820", { r2: 0.04 });
  const dir = (z0, h, L2) => { K.cubuk([0, 0.5, z0], [0, h, z0], 0.12, "#4b2f1a", { r2: 0.06 }); for (const [y0, y1, g] of L2) { K.cubuk([-g, y1, z0 + 0.12], [g, y1, z0 + 0.12], 0.05, "#5d3c20", { n: 4 }); K.yuzey((u, v) => [(u - 0.5) * 2 * g * (0.92 + 0.12 * v), y1 + (y0 - y1) * v, z0 + 0.16 + Math.sin(Math.PI * v) * Math.sin(Math.PI * (0.12 + u * 0.76)) * 0.75], ince ? 6 : 4, ince ? 4 : 3, BEYAZ, { boya: (u, v) => mavna ? (Math.floor(u * 6) % 2 ? 2 : 0) : v < 0.2 ? 2 : 0 }); } };
  dir(0.4, 8.6, [[2.6, 5.2, 2.5], [5.5, 7.7, 1.8]]); dir(3.7, 7.2, [[2.7, 4.8, 1.9], [5.0, 6.6, 1.3]]); dir(-3.3, 6.6, [[3.3, 5.6, 1.6]]); K.kutu(en * 1.5, 1.2, 0.08, "#7a2420", { y: 2.1, z: -L * 1.0, boya: 1 }); K.kure(0.16, ALTIN, { y: 3.2, z: -L * 1.0, n: 6, m: 5 }); return K.bitir();
}
// Sancak direği; kumaşı bayrak3 çizer
export const direk = () => { const K = new Kalip(); K.cubuk([0, 0, 0], [0, 5, 0], 0.055, "#4a2f1a", { n: 5, r2: 0.04 }); K.kure(0.13, ALTIN, { y: 5.08, n: 6, m: 5 }); return K; };
