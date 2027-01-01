// Mimarbaşının dokuz eseri: her biri kendi planıyla (hepsi kubbeli değil). Y: Insaat; ön yüz +z, ortası (0, 0).
// Sıra hep aynı: temel ve alt duvar, üst duvar ve kemerler, kasnak ve kubbe ya da çatı, kaplama. Kurallar padisah.js'te; burada yalnız görünüş var.
import * as T from "./three.js";
const pen = (L, y, w, h, kemer = 1) => L.map(u => ({ u, w, y, h, kemer })), dizi = (n, L, bas = 0) => Array.from({ length: n }, (_, i) => bas + (i + 0.5) * (L - bas * 2) / n);
const AK = ["#ece2c8", "#e2d6b6", "#f0e8d2"], KIZIL = ["#e6d6ae", "#c98a5f"], SIVA = ["#ece0c4", "#e6d8b8", "#f0e6cc"];

// Selimiye: sekiz payanda, tek büyük kubbe, dört uzun minare, solda avlu
function selimiye(Y) {
  const G = 17, d = 34;
  Y.oda(0, 0, d, d, 0, 11.5, 0.03, 0.34, { kal: 1.5, yuz: { on: [{ u: 17, w: 4, y: 0, h: 7.6, kemer: 1, kapi: 1 }, ...pen([4.4, 9.4, 24.6, 29.6], 1.2, 1.7, 3.2, 0), ...pen([4.4, 9.4, 24.6, 29.6], 6.6, 1.9, 3.2)], sag: [...pen(dizi(6, d, 2), 1.2, 1.7, 3.2, 0), ...pen(dizi(6, d, 2), 6.6, 1.9, 3.2)], sol: pen(dizi(6, d, 2), 6.6, 1.9, 3.2), arka: pen([6, 28], 6.6, 1.9, 3.2) } });
  for (const [x, z] of [[-G, 7], [-G, -7], [G, 7], [G, -7], [-7.4, G], [7.4, G], [-7.4, -G], [7.4, -G]]) Y.oda(x, z, 3.6, 3.6, 0, 15.5, 0.06, 0.46, { kal: 0.9 });
  Y.oda(0, 0, 29, 29, 11.5, 17.2, 0.34, 0.55, { kal: 1.2, yuz: { on: pen(dizi(5, 29, 3), 12.6, 1.8, 3.4), sag: pen(dizi(5, 29, 3), 12.6, 1.8, 3.4), sol: pen(dizi(5, 29, 3), 12.6, 1.8, 3.4) } }); Y.dam(0, 11.7, 0, 33, 33, 0.6);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); for (const q of [-7.2, 7.2]) Y.kemer(s * 13.6 + c * q, 15.2, c * 13.6 - s * q, 5.7, a, 0.46, 0.6, { kal: 1.5, der: 2 }); }
  Y.dam(0, 17.4, 0, 30, 30, 0.72);
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) * Math.PI / 4, x = Math.sin(a) * 15.4, z = Math.cos(a) * 15.4; Y.kasnak(x, 15.4, z, 1.9, 8.6, 0.5, 0.72, { n: 8, pen: 0 }); Y.kubbe(x, 24.3, z, 1.9, 0.76, 0.84, 0.94, { n: 10, bas: 1, alem: 0 }); }
  Y.kasnak(0, 17.4, 0, 14, 6.4, 0.6, 0.73, { n: 32 }); Y.kubbe(0, 23.9, 0, 14, 0.72, 0.87, 0.97, { n: 40, bas: 0.82 });
  for (const [x, z, t] of [[19.6, 19.6, 0.14], [-19.6, 19.6, 0.24], [19.6, -19.6, 0.3], [-19.6, -19.6, 0.36]]) Y.minare(x, z, 1.75, 50, t, 0.93, { ser: 3 });
  Y.revak(-13, 13, 21.5, 0, 5, 0.5, 0.9, { h: 6.4, der: 5.5 });
  // avlu solda
  Y.duvar([-44, 15], [-21, 15], 0, 6.6, 0.05, 0.42, { delik: [{ u: 11.5, w: 3.6, y: 0, h: 5.2, kemer: 1, kapi: 1 }, ...pen([3.5, 7, 16, 19.5], 1.5, 1.4, 2.6, 0)], disli: 0.6 }); Y.duvar([-44, -15], [-44, 15], 0, 6.6, 0.08, 0.5, { disli: 0.6 }); Y.duvar([-21, -15], [-44, -15], 0, 6.6, 0.1, 0.5, { disli: 0.6 }); for (let i = 0; i < 5; i++) { Y.kubbe(-41 + i * 4.4, 6.8, 11.6, 2.05, 0.66, 0.78, 0.9, { n: 12, alem: 0, bas: 0.75 }); }
  Y.iskele([-16, 17.8], [-9.6, 17.8], 12, 0.04, 0.5); Y.iskele([-5, 17.8], [5, 17.8], 14, 0.1, 0.6); Y.iskele([9.6, 17.8], [16, 17.8], 12, 0.04, 0.5); Y.iskele([17.8, 15], [17.8, -15], 12, 0.06, 0.52); Y.iskele([-41, 15.8], [-33, 15.8], 6, 0.06, 0.45); Y.vinc(-24, 15, 15, 0.5, 0.05, 0.86);
  return { uzak: 92, boy: 46, en: 46, x: -2 };
}
// Selâtin camisi: orta kubbe ve dört yarım kubbe basamak basamak iner; kenarda minareler, önde revaklı avlu
function selatin(Y, { min, r = 11, avlu = 1, ser = 3, renk = AK, boy = 46 }) {
  const d = r * 3.5, g = d / 2, e = r * 1.16, y2 = 10, y3 = 15.5; const sira = n => [...pen(dizi(n, d, 2.5), 1.3, 1.6, 2.9, 0), ...pen(dizi(n, d, 2.5), 5.7, 1.7, 2.9)];
  Y.oda(0, 0, d, d, 0, y2, 0.03, 0.36, { kal: 1.5, renk, yuz: { on: [...sira(8).filter(q => Math.abs(q.u - g) > 3.4), { u: g, w: 4.2, y: 0, h: 7.6, kemer: 1, kapi: 1 }], sag: sira(8), sol: sira(8) } }); Y.dam(0, y2 + 0.2, 0, d - 1, d - 1, 0.56);
  for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { Y.oda(x * e, z * e, 4, 4, y2, y3 + 4.4, 0.34, 0.62, { kal: 1, renk }); Y.kasnak(x * e, y3 + 4.4, z * e, 2, 2, 0.62, 0.72, { n: 8, pen: 0 }); Y.kubbe(x * e, y3 + 6.5, z * e, 2, 0.74, 0.82, 0.92, { n: 12, alem: 0, bas: 0.95 }); Y.kasnak(x * r * 1.36, y2 + 0.4, z * r * 1.36, 3.1, 1.6, 0.58, 0.66, { n: 12 }); Y.kubbe(x * r * 1.36, y2 + 2, z * r * 1.36, 3.1, 0.68, 0.78, 0.9, { n: 16, alem: 0, bas: 0.8 }); }
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, s = Math.sin(a), c = Math.cos(a); Y.kemer(s * e, y3 - 2.2, c * e, r * 0.84, a, 0.46, 0.62, { kal: 1.6, der: 2.2, renk }); Y.kubbe(s * e, y3 - 3.4, c * e, r * 0.86, 0.66, 0.78, 0.92, { yar: 1, yn: a, n: 30, bas: 0.86 }); for (const q of [-1, 1]) Y.kubbe(s * (e + r * 0.56) + c * q * r * 0.52, y2 + 0.5, c * (e + r * 0.56) - s * q * r * 0.52, r * 0.4, 0.6, 0.72, 0.9, { yar: 1, yn: a + q * 0.6, n: 18 }); }
  Y.kasnak(0, y3 + 3, 0, r, 4.6, 0.62, 0.74, { n: 28, renk }); Y.kubbe(0, y3 + 7.7, 0, r, 0.74, 0.88, 0.97, { n: 36, bas: 0.86 });
  const A = r * 2.9; if (avlu) { const z0 = g, z1 = g + A; Y.duvar([-g, z1], [g, z1], 0, 6.4, 0.06, 0.46, { renk, disli: 0.6, delik: [{ u: g, w: 3.8, y: 0, h: 5.4, kemer: 1, kapi: 1 }, ...pen(dizi(8, d, 2).filter(u => Math.abs(u - g) > 3.5), 2, 1.5, 2.8, 0)] }); Y.duvar([g, z1], [g, z0], 0, 6.4, 0.08, 0.5, { renk, disli: 0.6, delik: pen(dizi(6, A, 1.5), 2, 1.5, 2.8, 0) }); Y.duvar([-g, z0], [-g, z1], 0, 6.4, 0.08, 0.5, { renk, disli: 0.6, delik: pen(dizi(6, A, 1.5), 2, 1.5, 2.8, 0) }); const n = Math.round(d / 4.8); for (let i = 0; i < n; i++) Y.kubbe(-g + (i + 0.5) * d / n, 6.8, z1 - 2.6, 2.1, 0.66, 0.78, 0.92, { n: 12, alem: 0, bas: 0.72 }); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) Y.kubbe(s * (g - 2.6), 6.8, z1 - 2.6 - i * 4.8, 2.1, 0.68, 0.8, 0.92, { n: 12, alem: 0, bas: 0.72 }); Y.iskele([-g + 1, z1 + 0.8], [-g + 12, z1 + 0.8], 6, 0.06, 0.5); Y.iskele([g + 0.8, z1 - 3], [g + 0.8, z0], 6, 0.08, 0.5); }
  min.forEach(([x, z, h, s], i) => Y.minare(x * (g + 1.6), z > 1 ? g + A : z * (g + 1.4), 1.6, h || boy, 0.12 + i * 0.05, 0.92, { ser: s || ser }));
  Y.iskele([-g + 2, g + 0.9], [-5, g + 0.9], y2, 0.05, 0.5); Y.iskele([5, g + 0.9], [g - 2, g + 0.9], y2, 0.05, 0.5); Y.iskele([g + 0.9, g - 2], [g + 0.9, -g + 2], y2, 0.06, 0.52); Y.vinc(-g - 7, 8, 14, 0.9, 0.05, 0.86); return { boy: 42, en: d + 6 };
}
const yenicami = Y => ({ ...selatin(Y, { min: [[1, 1, 46, 3], [-1, 1, 46, 3]], r: 10.5 }), dz: -25, z: -8, on: 26 });
const selatin6 = Y => ({ ...selatin(Y, { min: [[1, 1, 50, 3], [-1, 1, 50, 3], [1, -1, 50, 3], [-1, -1, 50, 3], [1, 2, 38, 2], [-1, 2, 38, 2]], r: 12 }), dz: -29, z: -8, on: 28 });
// Kırkçeşme: vadiyi aşan iki katlı su kemeri; ortada üstünden oluk geçer
function kirkcesme(Y) {
  const X = 52, alt = [], ust = []; for (let i = -3; i <= 3; i++) alt.push({ u: X + i * 11, w: 7, y: 0.4, h: 12.5 - Math.abs(i) * 0.6, kemer: 1 }); for (let i = -6; i <= 6; i++) ust.push({ u: X + i * 7.4, w: 4.5, y: 16, h: 6.8, kemer: 1 });
  Y.duvar([-X, 1.6], [X, 1.6], 0, 15, 0.04, 0.5, { kal: 1.6, delik: alt, cam: 0, renk: AK, disli: 0.7 }); Y.duvar([X, -1.6], [-X, -1.6], 0, 15, 0.05, 0.5, { kal: 1.6, delik: alt, cam: 0, renk: AK, disli: 0.7 });
  for (const d of alt) Y.kemer(d.u - X, d.h - 3.1, 0, 3.5, 0, 0.2, 0.44, { kal: 0.9, der: 5.2, renk: KIZIL }); if (Y.var(0.5)) Y.silme(0, 15, 0, X * 2, 5.8);
  Y.duvar([-X, 1.2], [X, 1.2], 15.4, 25, 0.5, 0.86, { kal: 1.2, delik: ust, cam: 0, renk: AK, disli: 0.7 }); Y.duvar([X, -1.2], [-X, -1.2], 15.4, 25, 0.51, 0.86, { kal: 1.2, delik: ust, cam: 0, renk: AK, disli: 0.7 }); for (const d of ust) Y.kemer(d.u - X, 20.6, 0, 2.25, 0, 0.58, 0.78, { kal: 0.7, der: 3.9, renk: KIZIL, kalip: !Y.kaba });
  if (Y.var(0.86)) { Y.silme(0, 25, 0, X * 2, 4.4); } if (Y.var(0.94)) Y.parca(0, 25.3, 0, 0, K => { K.kutu(X * 2, 0.9, 0.5, "#e6d9b8", { z: 1.3, y: 0.4 }); K.kutu(X * 2, 0.9, 0.5, "#e6d9b8", { z: -1.3, y: 0.4 }); K.kutu(X * 2, 0.1, 2.2, Y.bit ? "#63b3c4" : "#8a7a5c", { y: 0.45 }); });
  for (let i = -3; i < 3; i++) Y.parca((i + 0.5) * 11, 0, 3.2, 0, K => { const h = 11 * Y.k(0.06, 0.4); if (h > 0.5) { K.kutu(3, h, 2, AK[(i + 3) % 3], { y: h / 2 }); K.yuzey((u, v) => [(u - 0.5) * 3, h + (1 - v) * 0, 1 - v * 2], 1, 1, "#d2c49c"); } });
  Y.iskele([-30, 3.6], [-20, 3.6], 15, 0.06, 0.56, { uz: 1.8 }); Y.iskele([-4, 3.6], [8, 3.6], 24, 0.2, 0.8, { uz: 1.8 }); Y.iskele([20, 3.6], [34, 3.6], 15, 0.1, 0.56, { uz: 1.8 }); Y.vinc(13, 10, 17, Math.PI, 0.05, 0.9); return { uzak: 96, boy: 24, en: 66, kup: 0, egim: 0.24, yon: 0.42 };
}
// Darüşşifa: alçak avlu, sıra sıra oda kubbeleri, altıgen şifa salonu, ocak bacaları
function darussifa(Y) {
  const W = 46, D = 30, on = [...pen([5, 10, 15, 31, 36, 41], 1.3, 1.5, 2.6, 0), { u: 23, w: 3.4, y: 0, h: 5.4, kemer: 1, kapi: 1 }];
  Y.oda(0, 0, W, D, 0, 6.6, 0.04, 0.45, { kal: 1.1, yuz: { on, sag: pen(dizi(6, D, 2), 1.3, 1.5, 2.6, 0), sol: pen(dizi(6, D, 2), 1.3, 1.5, 2.6, 0) } }); Y.duvar([18, 9], [-18, 9], 0, 6, 0.06, 0.48); Y.duvar([-18, -9], [18, -9], 0, 6, 0.08, 0.48); Y.duvar([-17.5, 9], [-17.5, -9], 0, 6, 0.08, 0.48); Y.duvar([17.5, -9], [17.5, 9], 0, 6, 0.08, 0.48);
  Y.oda(0, D / 2 + 0.3, 6.5, 2.4, 0, 9.2, 0.08, 0.55, { kal: 0.9, yuz: { on: [{ u: 3.25, w: 3.4, y: 0, h: 6.4, kemer: 1, kapi: 1 }] } });
  const S = [0.56, 0.72, 0.9]; for (let i = 0; i < 9; i++) for (const z of [12, -12]) if (!(z > 0 && i === 4)) Y.kubbe(-20 + i * 5, 6.9, z, 2.2, S[0] + i * 0.008, S[1] + i * 0.008, S[2], { n: 14, alem: 0, bas: 0.82 }); for (let i = 1; i < 5; i++) for (const x of [-20.2, 20.2]) Y.kubbe(x, 6.9, 12 - i * 4.9, 2.2, S[0] + 0.03, S[1] + 0.05, S[2], { n: 14, alem: 0, bas: 0.82 });
  for (const z of [12, -12]) Y.dam(0, 6.7, z, W - 1, 5.6, 0.56); for (const x of [-20.2, 20.2]) Y.dam(x, 6.7, 0, 5, D - 7, 0.56);
  Y.kasnak(0, 0, -9, 8.4, 9.6, 0.1, 0.6, { n: 12 }); Y.kasnak(0, 9.8, -9, 6.6, 2.8, 0.6, 0.7, { n: 18 }); Y.kubbe(0, 12.7, -9, 6.6, 0.7, 0.84, 0.95, { n: 24 });
  for (let i = 0; i < 9; i += 2) Y.baca(-20 + i * 5, 6.6, 9.3, 0.55, 3.4, 0.6, 0.74); for (const x of [-16, 16]) Y.baca(x, 6.6, -14, 0.55, 3.4, 0.62, 0.76); if (Y.var(0.72)) Y.parca(0, 0, 1, 0, K => { K.boru(2.1, 2.3, 1, "#f2eee2", { y: 0.5, n: 8 }); K.boru(1.8, 1.8, 0.1, "#5fb0ae", { y: 0.98, n: 8 }); K.boru(0.3, 0.4, 2, "#f2eee2", { y: 1.4 }); });
  Y.iskele([-22, 15.8], [-10, 15.8], 6.6, 0.05, 0.52); Y.iskele([10, 15.8], [22, 15.8], 6.6, 0.07, 0.52); Y.iskele([23.8, 12], [23.8, -6], 6.6, 0.07, 0.52); Y.vinc(-29, 6, 12, 0.8, 0.05, 0.84); return { uzak: 74, boy: 20, en: 34, egim: 0.34 };
}
// Tophane: kalın duvarlı döküm ocağı, beş kubbe, yüksek bacalar; önünde namlular
function tophane(Y) {
  const W = 40, D = 26; Y.oda(0, 0, W, D, 0, 10, 0.03, 0.5, { kal: 1.8, renk: ["#d8c398", "#cdb588", "#e0cca2", "#c4ab7e"], yuz: { on: [{ u: 20, w: 5.6, y: 0, h: 7.6, kemer: 1, kapi: 1 }, ...pen([7, 33], 0, 4.2, 6), ...pen([12.8, 27.2], 5.6, 2, 2.6)], sag: pen(dizi(3, D, 2), 4.6, 2.6, 3.2), sol: pen(dizi(3, D, 2), 4.6, 2.6, 3.2) } });
  for (const x of [-20, -6.6, 6.6, 20]) Y.oda(x, 13.8, 2.6, 2.4, 0, 9, 0.05, 0.46, { kal: 0.8, renk: ["#d8c398", "#cdb588"] }); Y.dam(0, 10.2, 0, W - 1, D - 1, 0.56);
  for (const x of [-13.3, 0, 13.3]) for (const z of [-6.4, 6.4]) { const b = x === 0 && z > 0 ? 5.9 : 4.9; Y.kasnak(x, 10.4, z, b, 2, 0.54, 0.64, { n: 14 }); Y.kubbe(x, 12.5, z, b, 0.64 + Math.abs(x) * 0.002, 0.8, 0.94, { n: 20, alem: x === 0 ? 1 : 0, bas: 0.84 }); }
  Y.baca(-19, 0, -16, 2, 24, 0.14, 0.78); Y.baca(19, 0, -16, 2, 24, 0.2, 0.84); Y.baca(0, 0, -17, 1.7, 19, 0.24, 0.8);
  if (Y.var(0.86)) for (let i = 0; i < 5; i++) Y.parca(-15 + i * 2.2, 0.45, 20.5, 0, K => K.torna([[0, -2.6], [0.42, -2.5], [0.46, -1.8], [0.36, 0.4], [0.42, 2], [0.5, 2.2], [0.28, 2.3], [0, 1.8]], "#b88a3c", { rx: Math.PI / 2, n: 9 })); if (Y.var(0.8)) for (let i = 0; i < 10; i++) Y.parca(14 + (i % 4) * 0.9 + (i > 7 ? 0.9 : i > 3 ? 0.45 : 0), 0.45 + (i > 7 ? 1.5 : i > 3 ? 0.75 : 0), 20, 0, K => K.kure(0.45, "#4b4d50"));
  Y.iskele([-18.5, 15], [-8, 15], 10, 0.05, 0.56); Y.iskele([8, 15], [18.5, 15], 10, 0.07, 0.56); Y.iskele([21.2, 11], [21.2, -11], 10, 0.07, 0.56); Y.vinc(-28, 5, 14, 0.9, 0.04, 0.84); return { uzak: 80, boy: 24, en: 36, egim: 0.22 };
}
// Kasımpaşa: kıyıda yan yana tersane gözleri; önleri suya açık, içlerinde kadırga iskeleti
function kasimpasa(Y) {
  const n = 5, g = 11, D = 30, L = n * g, alt = y => ({ kal: 1.4, disli: 0.5 }); for (let i = 0; i <= n; i++) { const x = -L / 2 + i * g; Y.duvar([x, -D / 2], [x, D / 2], 0, 7.4, 0.04 + i * 0.03, 0.42 + i * 0.02, { ...alt(), delik: pen([6, 13, 20], 1.2, 3, 4.4) }); Y.oda(x, D / 2, 2.2, 2.2, 0, 8, 0.06 + i * 0.03, 0.46, { kal: 0.8 }); } Y.duvar([L / 2, -D / 2], [-L / 2, -D / 2], 0, 7.4, 0.05, 0.46, { delik: pen(dizi(n, L), 2.4, 2, 3.4) });
  for (let i = 0; i < n; i++) { const x = -L / 2 + (i + 0.5) * g, t = 0.5 + i * 0.045; Y.kemer(x, 6.4, D / 2, 4.3, 0, 0.42 + i * 0.02, 0.56 + i * 0.02, { kal: 1, der: 1.8 }); Y.cati(x, 11.6, 0, D, g - 0.6, 3.6, t + 0.06, 0.78 + i * 0.045, { yn: Math.PI / 2, sac: 0.5, kir: 0.25 }); Y.duvar([x - g / 2, D / 2], [x + g / 2, D / 2], 10.6, 11.8, t, t + 0.06); for (const s of [-1, 1]) Y.duvar([x + s * (g / 2 - 0.3), -D / 2], [x + s * (g / 2 - 0.3), D / 2], 7.4, 11.5, t, t + 0.08, { kal: 0.8, disli: 0.5 });
    Y.parca(x, 0, D / 2 + 7, 0, K => { K.kutu(6, 0.3, 20, "#8a6a44", { rx: 0.09, y: -0.5 }); for (let q = 0; q < 8; q++) K.kutu(6.2, 0.2, 0.4, "#6b4527", { z: -8 + q * 2.2, y: 0.2 - q * 0.2 }); });
    const ge = (i * 0.37 + Y.p * 1.3) % 1, kab = Y.bit ? 1 : i % 2 ? 0 : ge; if (Y.var(0.3) && (i % 2 === 0 || Y.bit)) Y.parca(x, 1, D / 2 - 4, 0, K => { K.kutu(0.4, 0.5, 22, "#6b4527", { y: 0.2 }); for (let q = 0; q < 12; q++) { const z = -10 + q * 1.85, e = 2.1 * Math.sqrt(Math.max(0.05, 1 - (z / 12) ** 2)); for (const s of [-1, 1]) { K.cubuk([0, 0.3, z], [s * e, 1.3, z], 0.12, "#8a5a30", { n: 4 }); K.cubuk([s * e, 1.3, z], [s * e * 1.12, 3, z], 0.11, "#8a5a30", { n: 4 }); } } if (kab > 0.3) for (const s of [-1, 1]) K.yuzey((u, v) => { const z = -10.6 + u * 21.2, e = 2.15 * Math.sqrt(Math.max(0.03, 1 - (z / 12) ** 2)); return [s * e * (0.75 + v * 0.4), 0.7 + v * 2.3 * Math.min(1, kab * 1.2), z]; }, 12, 3, (u, v) => v > 0.8 ? "#a3322b" : "#7a4a28"); }); }
  Y.iskele([-L / 2 - 1.2, -12], [-L / 2 - 1.2, 12], 11, 0.05, 0.56, { uz: 1.2 }); Y.vinc(L / 2 + 7, 8, 14, -0.9, 0.05, 0.9); return { uzak: 82, boy: 16, en: 40, egim: 0.34, yon: 0.5 };
}
// Yeni Odalar: iki uzun koğuş, ortada meydan kapısı; kiremit çatı, önü revaklı, ocak bacaları
function yeniodalar(Y) {
  for (const s of [-1, 1]) { const x = s * 20.5, W = 29; Y.oda(x, 0, W, 12, 0, 9, 0.04 + (s + 1) * 0.02, 0.52, { kal: 1, renk: SIVA, yuz: { on: [...pen(dizi(7, W, 1.5), 1.1, 1.3, 2.3, 0), ...pen(dizi(7, W, 1.5), 5.5, 1.3, 2.3)], sag: [...pen([3.5, 8.5], 1.1, 1.3, 2.3, 0), ...pen([3.5, 8.5], 5.5, 1.3, 2.3)], sol: [...pen([3.5, 8.5], 1.1, 1.3, 2.3, 0), ...pen([3.5, 8.5], 5.5, 1.3, 2.3)] } }); if (Y.var(0.5)) Y.silme(x, 4.5, 6.1, W, 0.5); Y.cati(x, 9.5, 0, W, 12, 4.4, 0.56 + (s + 1) * 0.02, 0.9); for (let i = 0; i < 4; i++) Y.baca(x - 10 + i * 6.7, 9.4, -2.6, 0.6, 5.6, 0.62, 0.78); }
  for (const s of [-1, 1]) Y.parca(s * 20.5, 0, 9, 0, K => { const n = Math.ceil(9 * Y.k(0.5, 0.66)); for (let i = 0; i < n; i++) { K.cubuk([-14 + i * 3.5, 0, 0], [-14 + i * 3.5, 4, 0], 0.17, "#7a4f2a", { n: 6 }); K.kutu(0.7, 0.4, 0.7, "#d8cba6", { x: -14 + i * 3.5, y: 0.2 }); } if (Y.var(0.72)) K.yuzey((u, v) => [(u - 0.5) * 30, 3.9 + v * 1.2, 0.9 - v * 3.8], 20, 1, (u, v) => Y.kis ? "#eef3f6" : Math.round(u * 20) % 2 ? "#b8492f" : "#a63f29"); });
  Y.oda(0, 1, 9, 9, 0, 12.5, 0.05, 0.6, { kal: 1.3, yuz: { on: [{ u: 4.5, w: 4, y: 0, h: 7, kemer: 1, kapi: 1 }, ...pen([4.5], 8.6, 1.7, 2.6)] } }); Y.cati(0, 13, 1, 9, 9, 3.6, 0.66, 0.92, { sac: 1.6 }); if (Y.var(0.95)) Y.parca(0, 17, 1, 0, K => Y.alem(K, 0, -0.6, 0, 0.7));
  Y.duvar([-35, -22], [35, -22], 0, 4.4, 0.06, 0.4, { disli: 0.6, renk: SIVA }); if (Y.bit) for (let i = 0; i < 3; i++) Y.parca(-10 + i * 2.4, 0, 16, 0, K => { K.torna([[0.2, 0], [0.85, 0.15], [1, 0.7], [0.86, 1.1], [0.95, 1.2]], "#b8753a", { y: 0.35, n: 12 }); K.boru(0.9, 0.9, 0.3, "#4a3a30", { y: 0.16 }); });
  Y.iskele([-33, 6.8], [-20, 6.8], 9, 0.05, 0.58); Y.iskele([9, 6.8], [20, 6.8], 9, 0.07, 0.58); Y.iskele([-4, 6.8], [4, 6.8], 12, 0.08, 0.66); Y.vinc(-12, 15, 13, Math.PI * 0.9, 0.05, 0.8); return { uzak: 88, boy: 16, en: 46, egim: 0.3 };
}
// Harem: teraslı daireler, Hünkâr Sofası'nın kubbesi, adalet kulesi, cumbalı köşk, hamam
function harem(Y) {
  Y.duvar([-34, 15], [34, 15], 0, 5, 0.02, 0.24, { kal: 2, delik: dizi(9, 68, 3).map(u => ({ u, w: 4, y: 0, h: 4, kemer: 1 })), cam: 1 }); Y.duvar([34, 15], [34, -14], 0, 5, 0.03, 0.26, { kal: 2 }); Y.duvar([-34, -14], [-34, 15], 0, 5, 0.03, 0.26, { kal: 2 }); if (Y.var(0.24)) Y.parca(0, 4.8, 0, 0, K => K.kutu(67, 0.4, 29, Y.kis ? "#eef3f6" : "#d8caa4"));
  const O = (x, z, w, d, h, t0, t1, n) => Y.oda(x, z, w, d, 5, 5 + h, t0, t1, { kal: 0.9, renk: SIVA, yuz: { on: [...pen(dizi(n, w, 1), 6, 1.2, 2.2, 0), ...pen(dizi(n, w, 1), 9.3, 1.1, 1.7)], sag: pen(dizi(3, d, 1), 6.2, 1.2, 2.2, 0), sol: pen(dizi(3, d, 1), 6.2, 1.2, 2.2, 0) } });
  O(0, 2, 17, 17, 9, 0.24, 0.56, 4); Y.dam(0, 14.2, 2, 17, 17, 0.58); Y.kasnak(0, 14.4, 2, 6.8, 2.6, 0.58, 0.68, { n: 20 }); Y.kubbe(0, 17.1, 2, 6.8, 0.68, 0.84, 0.95, { n: 26 });
  O(-20, 3, 19, 14, 7.6, 0.26, 0.58, 5); Y.cati(-20, 13, 3, 19, 14, 4, 0.62, 0.88, { sac: 1.5 }); O(20, 0, 17, 15, 6.6, 0.28, 0.58, 4); for (const [x, z, r] of [[16, 4, 2.9], [23.4, 4, 2.9], [16, -3.6, 2.9], [23.4, -3.6, 2.9]]) Y.kubbe(x, 12, z, r, 0.62, 0.76, 0.92, { n: 16, alem: 0, bas: 0.8 }); Y.dam(20, 11.8, 0, 17, 15, 0.6);
  Y.oda(8, -15, 7, 7, 0, 25, 0.1, 0.72, { kal: 1, yuz: { on: pen([3.5], 20, 1.6, 3), sag: pen([3.5], 20, 1.6, 3) } }); if (Y.var(0.8)) Y.parca(8, 25.4, -15, 0, K => { K.boru(0.06, 4.6, 9 * Y.k(0.78, 0.9), Y.kis ? "#eef3f6" : "#8296a6", { y: 4.5 * Y.k(0.78, 0.9), n: 4, ry: Math.PI / 4 }); if (Y.var(0.92)) Y.alem(K, 0, 8.8, 0, 0.7); });
  if (Y.var(0.66)) for (const x of [-25, -16]) Y.parca(x, 9, 10.9, 0, K => { K.kutu(4, 3.4, 1.8, "#a8452e", { y: 0.2 }); for (const q of [-1.2, 0, 1.2]) K.kutu(0.85, 2, 0.1, "#3a2c22", { x: q, y: 0.4, z: 0.94 }); K.yuzey((u, v) => [(u - 0.5) * 4.8, 1.9 + v * 0.9, 1.6 - v * 2.2], 4, 1, "#9b3a26"); for (const q of [-1.5, 1.5]) K.cubuk([q, -2.8, -0.8], [q, -1.4, 0.8], 0.13, "#7a4f2a", { n: 4 }); });
  for (const [x, z] of [[-26, -2], [-20, -2], [-14, -2], [13, -6], [26, -6]]) Y.baca(x, 11, z, 0.6, 7.5, 0.64, 0.8); Y.iskele([-29, 11], [-12, 11], 7.5, 0.26, 0.6, { uz: 1 }); Y.iskele([-33, 16.2], [-22, 16.2], 5, 0.02, 0.28); Y.iskele([18, 16.2], [32, 16.2], 5, 0.03, 0.28); Y.iskele([-6, 11.5], [6, 11.5], 9, 0.26, 0.6, { uz: 0.6 }); Y.vinc(-41, 8, 13, 1, 0.04, 0.84); return { uzak: 84, boy: 26, en: 42, egim: 0.3 };
}
export const ESER = { selimiye, kirkcesme, darussifa, tophane, kasimpasa, yeniodalar, harem, yenicami, selatin: selatin6 };
// her eserin yeri: su (kıyı), orman, tepe, şehrin sıklığı
export const YER3 = {
  selimiye: { sehir: 1, tepe: 1, td: 11 }, kirkcesme: { orman: 1, dere: 1, tepe: 2.2, sehir: 0, td: 23 }, darussifa: { sehir: 1.3, tepe: 0.8, td: 37, bahce: 1 }, tophane: { sehir: 1.2, tepe: 1.6, td: 41, deniz: 52 }, kasimpasa: { sehir: 0.9, tepe: 1.5, td: 53, deniz: 24 }, yeniodalar: { sehir: 1.4, tepe: 0.7, td: 61 }, harem: { sehir: 0.3, orman: 0.5, tepe: 0.9, td: 71, bahce: 1, deniz: 66 }, yenicami: { sehir: 1.3, tepe: 1.3, td: 83, deniz: 74 }, selatin: { sehir: 1.5, tepe: 0.5, td: 97 },
};
