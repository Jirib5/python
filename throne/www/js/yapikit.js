// yapikit.js (2.71): dıştan görünen saray yapılarının ortak parçaları. Yapı üç boyutlu düşünülür, yüksekten bakışla eğik izdüşümle çizilir:
// ön yüz düz durur, derinlik resmin ortasına doğru kaçar. Ölçü: 10 birim = 1 metre. x sağa, y yukarı, z geriye.
// Işık sol önden gelir: sol yüz aydınlık, sağ yüz gölgede; gölge yerde sağa düşer.
import { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, kat, rs, tasDuvar, tahta, kemerYol, kemerTas, sutun, cati as kiremitYuz, alem, karSer } from "./mimari.js";
const TAU = Math.PI * 2, PI = Math.PI;
export const KX = 0.42, KZ = 0.36, T = "#e3d7bb", T2 = "#d3c4a0", KURSUN = "#7f8b99", KIREMIT = "#a9583a", MERMER = "#ece5d6";
// G: o an çizilen yapı. e: 1 sağ yüzü görünür (solda duran yapı), -1 sol yüzü görünür, 0 karşıdan; pen: gece yanacak pencerelerin yeri
export const G = { c: null, e: 0, kar: false, mv: "", pen: [], n: 0, uc: {} };
export function basla(c, e, mv) { G.c = c; G.e = e; G.mv = mv; G.kar = mv === "kis"; G.pen = []; G.n = 0; G.uc = {}; c.lineJoin = c.lineCap = "round"; return G; }
export const P = (x, y, z = 0) => [x + z * KX * G.e, -y - z * KZ];
const golgeRenk = () => G.e > 0 ? "rgba(38,24,46,.34)" : "rgba(255,240,200,.1)";

// ---------- düzlemler
export function on(x, z, f) { const c = G.c, [X, Y] = P(x, 0, z); c.save(); c.translate(X, Y); f(c); c.restore(); }   // ön yüz: (0,0) sol alt köşe, yukarı eksi
// yan yüz: x'te duran, z'den d kadar geriye giden duvar. f: (0..d, -h..0); sonra yüzün ışığı biner
export function yan(x, z, d, h, f, isikla = true, y0 = 0) { if (!G.e) return; const c = G.c, [X, Y] = P(x, 0, z); c.save(); c.translate(X, Y); c.transform(KX * G.e, -KZ, 0, 1, 0, 0); c.save(); f(c); c.restore(); if (isikla) kut(c, golgeRenk(), 0, -h, d, h - y0); c.restore(); }
export const yanX = (x, w) => G.e > 0 ? x + w : x;   // görünen yan yüzün x'i
// genel düzlem: O köşesi, U kenarı (boyu w), V kenarı (boyu h) üç boyutlu; L: düzlemin içindeki çokgen
export function duzlem(O, U, V, w, h, L, f) {
  const c = G.c, o = P(...O), u = P(O[0] + U[0], O[1] + U[1], O[2] + U[2]), v = P(O[0] + V[0], O[1] + V[1], O[2] + V[2]);
  c.save(); c.transform((u[0] - o[0]) / w, (u[1] - o[1]) / w, -(v[0] - o[0]) / h, -(v[1] - o[1]) / h, o[0], o[1]); c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p[0], -p[1]) : c.moveTo(p[0], -p[1])); c.closePath(); c.clip(); f(c, w, h); c.restore();
}
export const cok3 = (r, ...L) => cokgen(G.c, r, L.map(p => P(...p)));   // üç boyutlu noktalardan çokgen
// pencere yeri: gece ışığı için ekrandaki dikdörtgen
export function penYaz(c, x, y, w, h) { const m = c.getTransform(), X = x + w / 2, Y = y + h / 2; G.pen.push([m.a * X + m.c * Y + m.e, m.b * X + m.d * Y + m.f, Math.abs(m.a) * w, Math.abs(m.d) * h]); }

// ---------- yüzeyler
export function kursunYuz(c, w, h, o = {}) {   // kurşun levha: dikey kenetler, şaşırtmalı yatay ekler. (0..w, -h..0)
  const r = o.renk || KURSUN, ad = o.ad || 7; if (G.kar) { kut(c, dusey(c, -h, 0, "#ffffff", "#dfe7ef"), 0, -h, w, h); c.strokeStyle = "rgba(120,138,160,.24)"; c.lineWidth = 0.5; for (let x = ad; x < w; x += ad * 2) cizgi(c, "rgba(120,138,160,.24)", 0.5, [x, 0], [x, -h * 0.2]); return; }
  kut(c, dusey(c, -h, 0, acik(r, 0.24), r), 0, -h, w, h); const n = Math.ceil(w / ad); for (let i = 0; i < n; i++) { const u = rs(i * 7 + (o.toh || 1)); kut(c, u > 0.5 ? `rgba(236,242,246,${(u - 0.5) * 0.34})` : `rgba(30,36,50,${(0.5 - u) * 0.3})`, i * ad, -h, ad, h); }
  for (let i = 0; i <= n; i++) { cizgi(c, "rgba(36,44,58,.5)", ad * 0.09, [i * ad, 0], [i * ad, -h]); cizgi(c, "rgba(240,246,250,.4)", ad * 0.08, [i * ad + ad * 0.1, 0], [i * ad + ad * 0.1, -h]); if (i < n) for (let y = ad * (1 + rs(i) * 1.6); y < h; y += ad * 3) cizgi(c, "rgba(36,44,58,.3)", ad * 0.06, [i * ad, -y], [i * ad + ad, -y]); }
}
export const kiremitDoku = (c, w, h, o = {}) => kiremitYuz(c, 0, w, 0, h, { gir: 0, b: o.b || 3.4, renk: o.renk || KIREMIT, kar: G.kar });
const yuz = (tur, c, w, h, o) => tur === "kursun" ? kursunYuz(c, w, h, o) : kiremitDoku(c, w, h, o);
export function tasYuz(c, w, h, o = {}) {   // kesme taş yüz: taş sıraları, altta su taşı, üstte silme, dipte rutubet
  const r = o.renk || T, s = o.sira || 4; if (o.tugla) { tasDuvar(c, 0, -h, w, h, r, s, o.toh || 1, { derz: 0.18 }); c.save(); c.beginPath(); c.rect(0, -h, w, h); c.clip(); for (let y = s * 1.6; y < h - 2; y += s * 2.6) { kut(c, koyu(o.tugla, 0.24), 0, -y - s * 0.7, w, s * 0.7); for (let x = -rs(y) * 3; x < w; x += 3.2) kut(c, kat(o.tugla, "#c98a66", rs(x * 3 + y) * 0.5), x, -y - s * 0.66, 2.9, s * 0.28), kut(c, kat(o.tugla, "#7a3a2a", rs(x + y * 5) * 0.4), x + 1.4, -y - s * 0.32, 2.9, s * 0.28); } c.restore(); } else tasDuvar(c, 0, -h, w, h, r, s, o.toh || 1, { derz: 0.17 });
  kut(c, dusey(c, -h, 0, "rgba(255,248,222,.16)", [0.6, "rgba(120,84,50,0)"], [1, "rgba(84,62,40,.3)"]), 0, -h, w, h); kut(c, koyu(r, 0.1), -0.5, -3.6, w + 1, 3.6); kut(c, "rgba(255,250,230,.4)", -0.5, -3.6, w + 1, 0.6); if (o.silme !== false) { kut(c, acik(r, 0.35), -0.6, -h, w + 1.2, 1.8); kut(c, "rgba(60,38,26,.34)", -0.4, -h + 1.8, w + 0.8, 0.8); }
}
export const sacakGolge = (c, w, h, b = 9, a = 0.42) => kut(c, dusey(c, -h, -h + b, `rgba(34,16,24,${a})`, "rgba(34,16,24,0)"), 0, -h, w, b);

// ---------- pencere ve kapı (taban ortası x, y; y aşağı artar)
export function pen(c, x, y, w, h, o = {}) {   // kemerli taş söveli pencere; o.kafes ahşap ya da altın kafes, o.demir parmaklık, o.cini çevresinde çini, o.vitray üst cam
  const s = Math.max(0.7, w * 0.16), uz = y - h + w * 0.55; if (o.cini) { kut(c, "#1b4f94", x - w / 2 - s * 2.4, y - h - s * 2.6, w + s * 4.8, h + s * 3.6); for (let i = 0; i < 5; i++) for (const d of [-1, 1]) oval(c, i % 2 ? "#f1efe8" : "#c0392b", x + d * (w / 2 + s * 1.7), y - h * (0.1 + i * 0.2), s * 0.34, s * 0.34); }
  c.fillStyle = o.sove || "#efe5cd"; kemerYol(c, x - w / 2 - s, x + w / 2 + s, y - h - s * 1.3, uz, y + s * 0.6); c.fill(); c.strokeStyle = "rgba(70,44,28,.4)"; c.lineWidth = Math.max(0.3, s * 0.24); c.stroke(); penYaz(c, x - w / 2, y - h * 0.86, w, h * 0.86);
  kirp(c, () => kemerYol(c, x - w / 2, x + w / 2, y - h, uz, y), () => {
    kut(c, o.ic || dusey(c, y - h, y, "#1e2a36", "#3b4c5a"), x - w / 2, y - h, w, h); if (o.vitray) for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) oval(c, ["#d8a83a", "#b03a34", "#2f7a5a", "#3a6ab0"][(i + j * 2) % 4], x + (i - 1) * w * 0.3, y - h * (0.16 + j * 0.24), w * 0.11, w * 0.13);
    else cokgen(c, "rgba(190,214,226,.3)", [[x - w * 0.4, y - h], [x + w * 0.06, y - h], [x - w * 0.24, y], [x - w * 0.5, y]]);
    if (o.kafes) { c.strokeStyle = o.kafes; c.lineWidth = Math.max(0.28, w * 0.05); const a = w / 4; c.beginPath(); for (let i = -Math.ceil(h / a); i <= 5; i++) { c.moveTo(x - w / 2 + i * a, y - h); c.lineTo(x - w / 2 + i * a + h, y); c.moveTo(x - w / 2 + i * a + h, y - h); c.lineTo(x - w / 2 + i * a, y); } c.stroke(); }
    if (o.demir !== false && !o.kafes && !o.vitray) { c.strokeStyle = "rgba(26,24,30,.85)"; c.lineWidth = Math.max(0.28, w * 0.055); c.beginPath(); for (const u of [-0.17, 0.17]) { c.moveTo(x + w * u, y); c.lineTo(x + w * u, y - h); } for (let v = w * 0.42; v < h; v += w * 0.42) { c.moveTo(x - w / 2, y - v); c.lineTo(x + w / 2, y - v); } c.stroke(); }
    kut(c, dusey(c, y - h, y - h * 0.5, "rgba(12,6,14,.6)", "rgba(12,6,14,0)"), x - w / 2, y - h, w, h * 0.5); kut(c, "rgba(12,6,14,.34)", x - w / 2, y - h, w * 0.12, h);
  });
  kut(c, "#f3ecd8", x - w / 2 - s * 1.3, y, w + s * 2.6, s * 0.9); kut(c, "rgba(50,30,20,.35)", x - w / 2 - s, y + s * 0.9, w + s * 2, s * 0.6);
}
export function kapi(c, x, y, w, h, o = {}) {   // taç kapı: almaşık kemer, çift kanat ahşap; o.acik içi görünür, o.demir demir kaplama, o.cini iki yanı çini
  const s = w * 0.16, uz = y - h + w * 0.42; if (o.cerceve !== false) { kut(c, o.sove || MERMER, x - w / 2 - s * 1.7, y - h - s * 2.4, w + s * 3.4, h + s * 2.4); c.strokeStyle = o.yaldiz ? "#c99a3a" : "rgba(80,54,36,.5)"; c.lineWidth = Math.max(0.4, s * 0.2); c.strokeRect(x - w / 2 - s * 1.3, y - h - s * 2, w + s * 2.6, h + s * 2); }
  kirp(c, () => kemerYol(c, x - w / 2, x + w / 2, y - h, uz, y), () => {
    if (o.acik) { kut(c, dusey(c, y - h, y, "#160c10", [0.7, "#3a261e"], [1, "#7a5c40"]), x - w / 2, y - h, w, h); for (const d of [-1, 1]) cokgen(c, yatay(c, x - w / 2, x + w / 2, "#5a3420", "#8a5634", "#5a3420"), [[x + d * w / 2, y], [x + d * w / 2, y - h], [x + d * w * 0.3, y - h * 0.94], [x + d * w * 0.3, y - h * 0.05]]); }
    else { const r = o.demir ? "#4a4a50" : o.renk || "#6a3e22"; kut(c, r, x - w / 2, y - h, w, h); if (o.demir) for (let j = 0; j * w * 0.17 < h; j++) for (let i = 0; i < 6; i++) oval(c, "#b89a5a", x - w / 2 + (i + 0.5) * w / 6, y - (j + 0.5) * w * 0.17, w * 0.026, w * 0.026); else { for (const d of [-1, 1]) for (const [a, b] of [[0.06, 0.4], [0.46, 0.84]]) { c.strokeStyle = "rgba(230,190,110,.6)"; c.lineWidth = w * 0.018; c.strokeRect(x + (d < 0 ? -w * 0.44 : w * 0.08), y - h * b, w * 0.36, h * (b - a)); oval(c, "#d9b25a", x + d * w * 0.26, y - h * (a + b) / 2, w * 0.05, w * 0.05); } } kut(c, "rgba(14,6,4,.8)", x - w * 0.012, y - h, w * 0.024, h); }
    kut(c, dusey(c, y - h, y - h * 0.45, "rgba(12,4,8,.62)", "rgba(12,4,8,0)"), x - w / 2, y - h, w, h * 0.55);
  });
  kemerTas(c, x - w / 2, x + w / 2, y - h, uz, s, 11, o.t1 || "#efe5cf", o.t2 || "#a8473a"); if (o.levha) { kut(c, "#143c30", x - w * 0.42, y - h - s * 1.9, w * 0.84, s * 0.95); c.strokeStyle = "#dcb050"; c.lineWidth = s * 0.12; c.strokeRect(x - w * 0.42, y - h - s * 1.9, w * 0.84, s * 0.95); for (let i = 0; i < 9; i++) kut(c, "#ecc868", x - w * 0.36 + i * w * 0.083, y - h - s * (1.62 + rs(i) * 0.14), w * 0.05, s * 0.36); }
}

// ---------- gövdeler
export function golge(x, z, w, d, h) {   // yerde: dipte sıkı, sağa doğru açılan gölge
  const c = G.c, ux = h * 0.52, uz = h * 0.26; c.save(); c.fillStyle = "rgba(22,20,44,.052)"; for (const k of [1.04, 1, 0.96, 0.92, 0.87, 0.81]) { c.beginPath(); [[x + 4, z], [x + w, z], [x + w + ux * k, z + uz * k], [x + w + ux * k, z + d + uz * k], [x + w, z + d]].forEach((p, i) => { const q = P(p[0], 0, p[1]); i ? c.lineTo(...q) : c.moveTo(...q); }); c.closePath(); c.fill(); } c.restore();
  const [X, Y] = P(x, 0, z); kut(c, dusey(c, Y, Y + 3.4, "rgba(20,14,26,.42)", "rgba(20,14,26,0)"), X - 1, Y, w + 2, 3.4);
}
export function duvar(x, z, w, d, h, f, g, o = {}) {   // taş kütle: ön ve görünen yan yüz; f(c) ön yüzün, g(c) yan yüzün ayrıntısı
  yan(yanX(x, w), z, d, h, c => { tasYuz(c, d, h, { ...o, toh: (o.toh || 1) + 5 }); g && g(c); if (o.sacak !== 0) sacakGolge(c, d, h, o.sacak); }); on(x, z, c => { tasYuz(c, w, h, o); f && f(c); if (o.sacak !== 0) sacakGolge(c, w, h, o.sacak); });
}
export const ust = (x, z, w, d, y, r) => cok3(r || (G.kar ? "#eef2f6" : acik(KURSUN, 0.12)), [x, y, z], [x + w, y, z], [x + w, y, z + d], [x, y, z + d]);
// kırma çatı: dört yana eğimli; tur "kiremit" | "kursun". s saçak payı
export function kirma(x, z, w, d, y, h, tur = "kursun", o = {}) {
  const s = o.s ?? 6, X0 = x - s, X1 = x + w + s, Z0 = z - s, Z1 = z + d + s, W = X1 - X0, D = Z1 - Z0, q = Math.min(W, D) / 2 * (o.k ?? 1), a = [X0 + q, y + h, Z0 + (W >= D ? D / 2 : q)], b = [X1 - q, y + h, Z1 - (W >= D ? D / 2 : q)], r = o.renk || (tur === "kursun" ? KURSUN : KIREMIT), en = o.en || 2.4, c = G.c;
  const L = Math.hypot(h, a[2] - Z0), Ly = Math.hypot(h, q); cok3(koyu(r, 0.2), [X0, y, Z1], [X1, y, Z1], b, [a[0], y + h, b[2]]);
  const yanCiz = d => { const X = d > 0 ? X1 : X0, U = d > 0 ? [0, 0, D] : [0, 0, D], V = [d > 0 ? -q : q, h, 0]; duzlem([X, y, Z0], U, V, D, Ly, [[0, 0], [D, 0], [b[2] - Z0, Ly], [a[2] - Z0, Ly]], (g, w2, h2) => { yuz(tur, g, w2, h2, { renk: r, toh: 9, b: o.b }); kut(g, d > 0 ? "rgba(30,20,44,.34)" : "rgba(255,244,214,.14)", 0, -h2, w2, h2); }); };
  yanCiz(G.e > 0 ? -1 : 1); yanCiz(G.e > 0 ? 1 : -1); duzlem([X0, y, Z0], [W, 0, 0], [0, h, a[2] - Z0], W, L, [[0, 0], [W, 0], [b[0] - X0, L], [a[0] - X0, L]], (g, w2, h2) => yuz(tur, g, w2, h2, { renk: r, toh: 2, b: o.b }));
  const mah = G.kar ? "rgba(140,156,178,.5)" : tur === "kursun" ? "rgba(236,242,246,.55)" : acik(r, 0.16); for (const [p, k] of [[[X0, y, Z0], a], [[X1, y, Z0], [b[0], y + h, a[2]]], [a, [b[0], y + h, b[2]]]]) cizgi(c, mah, tur === "kursun" ? 0.9 : 1.5, P(...p), P(...k));
  if (G.e) { const X = G.e > 0 ? X1 : X0; cok3(koyu(o.alin || "#6a4a32", 0.3), [X, y, Z0], [X, y, Z1], [X, y - en, Z1], [X, y - en, Z0]); } cok3(o.alin || "#7a563a", [X0, y, Z0], [X1, y, Z0], [X1, y - en, Z0], [X0, y - en, Z0]); cizgi(c, "rgba(255,236,196,.5)", 0.5, P(X0, y - 0.3, Z0), P(X1, y - 0.3, Z0)); if (o.yaldiz) { cizgi(c, "#dcb050", 0.8, P(X0, y - en, Z0), P(X1, y - en, Z0)); }
  if (G.kar) { const [u, v] = P(X0, y, Z0); karSer(c, u, v, W, 2.4, 3); }
}
// tek yana eğimli saçak (revak örtüsü): duvardaki y2'den öndeki y1'e iner
export function sundurma(x, z, w, d, y1, y2, tur = "kursun", o = {}) {
  const s = o.s ?? 5, X0 = x - (o.yanS ?? s), X1 = x + w + (o.yanS ?? s), W = X1 - X0, Z0 = z - s, D = d + s, L = Math.hypot(y2 - y1, D), r = o.renk || (tur === "kursun" ? KURSUN : KIREMIT), en = o.en || 2.6, c = G.c;
  if (G.e) { const X = G.e > 0 ? X1 : X0; cok3(koyu(r, 0.34), [X, y1, Z0], [X, y2, Z0 + D], [X, y2 - en, Z0 + D], [X, y1 - en, Z0]); }
  duzlem([X0, y1, Z0], [W, 0, 0], [0, y2 - y1, D], W, L, [[0, 0], [W, 0], [W, L], [0, L]], (g, w2, h2) => yuz(tur, g, w2, h2, { renk: r, b: o.b, toh: 4 }));
  cok3(o.alin || "#7a563a", [X0, y1, Z0], [X1, y1, Z0], [X1, y1 - en, Z0], [X0, y1 - en, Z0]); if (o.nakis) { const [u, v] = P(X0, y1 - en, Z0), n = Math.round(W / 6); for (let i = 0; i < n; i++) { oval(c, i % 2 ? "#e8c25a" : "#d8604a", u + (i + 0.5) * W / n, v - en * 0.5, en * 0.26, en * 0.24); } } cizgi(c, o.yaldiz ? "#e0b650" : "rgba(255,236,196,.5)", o.yaldiz ? 0.9 : 0.5, P(X0, y1 - 0.3, Z0), P(X1, y1 - 0.3, Z0)); if (o.yaldiz) cizgi(c, "#e0b650", 0.9, P(X0, y1 - en, Z0), P(X1, y1 - en, Z0)); if (G.kar) { const [u, v] = P(X0, y1, Z0); karSer(c, u, v, W, 2.2, 5); }
}
// kubbe: kasnağı pencereli, kurşun dilimli; yüksekten görünür. y kasnağın dibi
export function kubbe(x, z, y, r, o = {}) {
  const c = G.c, [X, Y0] = P(x, y, z), k = o.kasnak ?? r * 0.34, t = o.renk || T, L = o.kursun || KURSUN, q = KZ * 0.92, Y = Y0 - k, hh = r * (o.y || 0.9), ca = 0.94;
  if (k > 0) { const R = r * 1.03; c.fillStyle = yatay(c, X - R, X + R, koyu(t, 0.02), [0.3, acik(t, 0.35)], [0.62, t], [1, koyu(t, 0.42)]); c.beginPath(); c.ellipse(X, Y0, R, R * q, 0, 0, PI); c.lineTo(X - R, Y); c.ellipse(X, Y, R, R * q, 0, PI, 0, true); c.closePath(); c.fill(); const n = o.pen ?? Math.max(4, Math.round(r / 2.6)); for (let i = 0; i < n; i++) { const a = -1.32 + 2.64 * (i + 0.5) / n, e = Math.max(0.5, k * 0.24) * Math.cos(a), px = X + Math.sin(a) * R, py = Y0 + Math.cos(a) * R * q - k * 0.14; c.fillStyle = "#2a3440"; kemerYol(c, px - e, px + e, py - k * 0.62, py - k * 0.36, py); c.fill(); if (i % 2 === 0) penYaz(c, px - e, py - k * 0.6, e * 2, k * 0.6); } }
  const R = r * 1.02; c.beginPath(); c.moveTo(X - R, Y); c.bezierCurveTo(X - R, Y - hh * 0.62, X - R * 0.56, Y - hh, X, Y - hh); c.bezierCurveTo(X + R * 0.56, Y - hh, X + R, Y - hh * 0.62, X + R, Y); c.ellipse(X, Y, R, R * q, 0, 0, PI); c.closePath();
  const g = c.createRadialGradient(X - r * 0.38, Y - hh * 0.56, r * 0.06, X - r * 0.1, Y - hh * 0.3, r * 1.36), K = G.kar; g.addColorStop(0, K ? "#ffffff" : acik(L, 0.62)); g.addColorStop(0.42, K ? "#eef3f8" : acik(L, 0.12)); g.addColorStop(0.78, K ? "#c4d0de" : koyu(L, 0.2)); g.addColorStop(1, K ? "#93a4ba" : koyu(L, 0.52)); c.fillStyle = g; c.fill();
  if (r > 4) { c.save(); c.clip(); c.strokeStyle = K ? "rgba(110,128,152,.32)" : "rgba(34,42,56,.4)"; c.lineWidth = Math.max(0.3, r * 0.02); const m = r > 14 ? 11 : 7; for (let i = 0; i < m; i++) { const a = -1.75 + 3.5 * i / (m - 1); c.beginPath(); for (let j = 0; j <= 8; j++) { const f = j / 8 * PI / 2, u = X + R * Math.cos(f) * Math.sin(a), v = Y - hh * Math.sin(f) * ca + R * Math.cos(f) * Math.cos(a) * q; j ? c.lineTo(u, v) : c.moveTo(u, v); } c.stroke(); } if (r > 10) for (const f of [0.42, 0.85]) { c.beginPath(); c.ellipse(X, Y - hh * Math.sin(f) * ca, R * Math.cos(f), R * Math.cos(f) * q, 0, 0, PI); c.stroke(); } c.restore(); }
  c.strokeStyle = K ? "#dfe7ef" : koyu(L, 0.3); c.lineWidth = Math.max(0.5, r * 0.055); c.beginPath(); c.ellipse(X, Y, R, R * q, 0, 0, PI); c.stroke(); if (o.alem !== false) alem(c, X, Y - hh + r * 0.02, Math.max(4.5, r * (o.al || 0.42)));
}
// sivri kurşun külah (sekizgen kule, baca): y dibi
export function kulah(x, z, y, r, h, o = {}) {
  const c = G.c, [X, Y] = P(x, y, z), L = o.renk || KURSUN, q = KZ * 0.9, K = G.kar; c.fillStyle = K ? yatay(c, X - r, X + r, "#ffffff", [0.5, "#e6edf4"], [1, "#a3b3c8"]) : yatay(c, X - r, X + r, acik(L, 0.42), [0.36, acik(L, 0.14)], [0.6, koyu(L, 0.1)], [1, koyu(L, 0.5)]); c.beginPath(); c.moveTo(X - r, Y); c.lineTo(X, Y - h); c.lineTo(X + r, Y); c.ellipse(X, Y, r, r * q, 0, 0, PI); c.closePath(); c.fill(); c.strokeStyle = K ? "rgba(120,138,160,.4)" : "rgba(34,42,56,.45)"; c.lineWidth = Math.max(0.3, r * 0.03); for (const a of [-0.95, -0.35, 0.3, 0.92]) { c.beginPath(); c.moveTo(X, Y - h); c.lineTo(X + r * Math.sin(a), Y + r * q * Math.cos(a)); c.stroke(); } if (o.alem !== false) alem(c, X, Y - h + 0.6, o.al || Math.max(6, r * 0.62));
}
// yuvarlak ya da çokgen kule gövdesi
export function kule(x, z, y, r, h, o = {}) {
  const c = G.c, [X, Y] = P(x, y, z), t = o.renk || T, q = KZ * 0.92, r2 = o.r2 ?? r; c.save(); c.beginPath(); c.moveTo(X - r, Y); c.ellipse(X, Y, r, r * q, 0, PI, 0, true); c.lineTo(X + r2, Y - h); c.ellipse(X, Y - h, r2, r2 * q, 0, 0, PI, true); c.closePath(); c.clip(); tasDuvar(c, X - r, Y - h - 2, r * 2, h + r * q + 4, t, o.sira || 4, o.toh || 3, { derz: 0.16 }); kut(c, yatay(c, X - r, X + r, "rgba(255,246,216,.1)", [0.28, "rgba(255,250,230,.34)"], [0.6, "rgba(60,36,40,.06)"], [1, "rgba(34,20,40,.56)"]), X - r, Y - h - 2, r * 2, h + r * q + 4); if (o.yuzlu) { c.strokeStyle = "rgba(60,40,34,.32)"; c.lineWidth = 0.6; for (const a of [-0.42, 0.42]) { c.beginPath(); c.moveTo(X + r * a * 2, Y + 4); c.lineTo(X + r2 * a * 2, Y - h); c.stroke(); } } c.restore();
}
export const halka = (x, z, y, r, h, t = T) => { const c = G.c, [X, Y] = P(x, y, z), q = KZ * 0.92; c.fillStyle = yatay(c, X - r, X + r, acik(t, 0.1), [0.3, acik(t, 0.5)], [1, koyu(t, 0.44)]); c.beginPath(); c.ellipse(X, Y, r, r * q, 0, 0, PI); c.lineTo(X - r, Y - h); c.ellipse(X, Y - h, r, r * q, 0, PI, 0, true); c.closePath(); c.fill(); };
export function mazgal(c, w, y, s, r = T) {   // dişli duvar başı; yüz üstünde (0..w), y: üst kenar
  for (let x = 0; x < w - s * 0.6; x += s * 1.7) { const e = Math.min(s, w - x); kut(c, r, x, y - s * 1.1, e, s * 1.1); kut(c, "rgba(255,250,230,.4)", x, y - s * 1.1, e, s * 0.16); kut(c, "rgba(40,24,30,.24)", x + e * 0.82, y - s * 1.1, e * 0.18, s * 1.1); if (G.kar) kut(c, "#f5f8fb", x - 0.2, y - s * 1.28, e + 0.4, s * 0.3); }
}
// revak: n gözlü sütunlu geçit. Önce içi (döşeme, gölge), sonra kemerler ve sütunlar. arka(c): dip duvarı (0..w, -h..0)
export function revak(x, z, w, d, n, h, arka, o = {}) {
  const a = w / n, sr = o.sr || Math.min(1.9, a * 0.085), kp = o.kaide ?? 2.4, bas = h - a * 0.42 - (o.alin ?? 5), c = G.c, X1 = yanX(x, w); cok3(o.zem || "#cbbd9d", [x, kp, z], [x + w, kp, z], [x + w, kp, z + d], [x, kp, z + d]); on(x, z + d, g => { tasYuz(g, w, h, { renk: o.duvar || T2, toh: 7, silme: false }); arka && arka(g); kut(g, dusey(g, -h, 0, "rgba(26,12,20,.6)", [0.55, "rgba(26,12,20,.3)"], [1, "rgba(26,12,20,.2)"]), 0, -h, w, h); });
  cok3(o.kaideR || "#d9ceb4", [x - 1, kp, z], [x + w + 1, kp, z], [x + w + 1, 0, z], [x - 1, 0, z]); cizgi(c, "rgba(255,250,232,.6)", 0.6, P(x - 1, kp, z), P(x + w + 1, kp, z));
  const goz = (g, en, k) => { const e = en / k, dl = e * 0.1; g.fillStyle = o.renk || "#eee4cd"; g.beginPath(); g.rect(0, -h, en, h - bas); for (let i = 0; i < k; i++) kemerYol(g, i * e + dl, (i + 1) * e - dl, -h + (o.alin ?? 5), -bas, -bas + 0.01, 1); g.fill("evenodd"); for (let i = 0; i < k; i++) kemerTas(g, i * e + dl, (i + 1) * e - dl, -h + (o.alin ?? 5), -bas, Math.min(2.8, e * 0.12), 11, "#f1e7d0", o.kemer || "#b0503f"); };
  if (G.e) yan(X1, z, d, h, g => { const k = Math.max(1, Math.round(d / a)); goz(g, d, k); });
  on(x, z, g => { goz(g, w, n); for (let i = 0; i <= n; i++) sutun(g, i * a, -bas - 0.4, -kp + 0.4, sr, { damar: false, golge: false, renk: o.sutun || (i % 2 && o.porfir ? "#8a4a44" : MERMER) }); });
}
// yol üstündeki ufak tefek
export const basamak = (x, z, w, n, r = MERMER) => { for (let i = 0; i < n; i++) { const k = n - i, h = (i + 1) * 1.5; cok3(koyu(r, 0.06), [x - k * 2, 0, z - k * 3], [x + w + k * 2, 0, z - k * 3], [x + w + k * 2, h, z - k * 3], [x - k * 2, h, z - k * 3]); cok3(acik(r, 0.2), [x - k * 2, h, z - k * 3], [x + w + k * 2, h, z - k * 3], [x + w + k * 2, h, z], [x - k * 2, h, z]); } };
export function iskele(x, z, w, d, h, k) {   // yapım: yükselen duvar, önünde ve yanında duvarla birlikte çıkan ahşap iskele, yerde taş ve harç teknesi
  const c = G.c, H = Math.max(9, h * (0.16 + 0.84 * k)), kat3 = Math.max(1, Math.ceil(H / 16)), n = Math.max(4, Math.round(w / 21)), YX = yanX(x, w), D1 = "#9a7040", D2 = "#7c5630"; golge(x, z, w, d, H); cok3("#a89878", [x + 5, 0, z + 5], [x + w - 5, 0, z + 5], [x + w - 5, 0, z + d], [x + 5, 0, z + d]);
  on(x, z + d, g => { tasYuz(g, w, H, { toh: 9, silme: false }); kut(g, "rgba(30,20,34,.34)", 0, -H, w, H); }); const bos = (g, en, a) => { for (let i = 0; i < a; i++) { const X = (i + 0.5) * en / a, b = Math.min(H - 7, 20); if (b < 6) continue; g.fillStyle = "#3a2c2a"; H > 30 ? kemerYol(g, X - 4.6, X + 4.6, -7 - b, -7 - b * 0.62, -7) : (g.beginPath(), g.rect(X - 4.6, -7 - b, 9.2, b)); g.fill(); g.strokeStyle = "#efe2c6"; g.lineWidth = 1.2; g.stroke(); } }, dis = (g, en) => { for (let i = 0, X = 0; X < en; i++) { const e = 6 + rs(i * 3 + en) * 6, b = rs(i * 7 + en) * 4.4; kut(g, i % 2 ? "#e2d5b8" : "#d3c4a2", X, -H - b, Math.min(e, en - X), b + 0.6); X += e; } };
  yan(YX, z, d, H, g => { tasYuz(g, d, H, { toh: 5, silme: false }); bos(g, d, Math.max(2, Math.round(d / 26))); }); on(x, z, g => { dis(g, w); tasYuz(g, w, H, { toh: 3, silme: false }); bos(g, w, n); });
  const dik = (X, Z, i) => cizgi(c, i % 2 ? D1 : D2, 1.7, P(X, 0, Z), P(X, kat3 * 16 + 5 + rs(i * 5) * 5, Z)); if (G.e) { const X = YX + G.e * 5; for (const q of [0.06, 0.5, 0.94]) dik(X, z + d * q, q * 7 | 0); for (let j = 1; j <= kat3; j++) { cizgi(c, D2, 1.4, P(X, j * 16 - 1, z - 4), P(X, j * 16 - 1, z + d)); cok3("#b08a54", [X, j * 16, z - 4], [X, j * 16, z + d], [YX, j * 16, z + d], [YX, j * 16, z - 4]); } }
  for (let j = 1; j <= kat3; j++) { const y = j * 16; cok3("#c09a62", [x - 5, y, z - 7], [x + w + 5, y, z - 7], [x + w + 5, y, z - 1], [x - 5, y, z - 1]); cok3("#8a6236", [x - 5, y, z - 7], [x + w + 5, y, z - 7], [x + w + 5, y - 1.7, z - 7], [x - 5, y - 1.7, z - 7]); } for (let i = 0; i <= n; i++) dik(x + i * w / n, z - 7.4, i); for (let j = 0; j < kat3; j++) { const X = x + (j % 2 ? w - w / n : 0); cizgi(c, D1, 1.3, P(X, j * 16, z - 7.6), P(X + w / n, j * 16 + 16, z - 7.6)); }
  { const X = x + w * 0.58, y0 = 0, y1 = Math.min(kat3, 2) * 16; for (const q of [-2.4, 2.4]) cizgi(c, "#6a4626", 1.3, P(X + q, y0, z - 12), P(X + q, y1 + 4, z - 7.8)); for (let y = 3; y < y1; y += 4) { const Z = z - 12 + 4.2 * y / y1; cizgi(c, "#6a4626", 1, P(X - 2.4, y, Z), P(X + 2.4, y, Z)); } }
}
export { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, kat, rs, tasDuvar, tahta, kemerYol, kemerTas, sutun, alem };
