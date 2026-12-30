// kaleart.js (2.71): 16. yüzyıl kalesi. Taş perde duvarı, burçlar, mazgal dişleri, iç kale, kapı, yıkık gedik. Ölçü metre: k resimde bir metrenin boyu, y duvarın dibi.
// T: kalenin yapısı (KALE_TUR). avrupa: külahlı yuvarlak burç · rus: ak badanalı, kırlangıç dişli, şatır damlı · sark: kerpiç ve taş, sivri dişli, damsız · osm: almaşık taş ve tuğla
import { kut, oval, cokgen, cizgi, dusey, yatay, koyu, acik, kat, rs, kirp, tasDuvar, almasik, tahta, kemerYol, kemerTas } from "./mimari.js";
import { KIR } from "./acikart.js";

export const KALE_TUR = {
  avrupa: { tas: "#b2a58e", dis: "duz", cati: "#8f4a35", ev: ["#d8c8a8", "#c9b594", "#e0d2b6"], dam: "#94503a", bez: "#6a5a8a" },
  rus: { tas: "#cbbfa9", dis: "kirlangic", cati: "#6d5b48", ev: ["#a8845a", "#94714a", "#b8946a"], dam: "#6a5640", bez: "#7b5fa8" },
  sark: { tas: "#c3a67c", dis: "sivri", cati: null, ev: ["#d2b48a", "#c6a478", "#dcc29a"], dam: null, bez: "#3f8a4a" },
  osm: { tas: "#c8b997", dis: "duz", cati: null, alma: 1, ev: ["#ddd0b4", "#cdb896", "#e4d8c0"], dam: "#a2573c", bez: "#a8242e" },
};
export const kaleTuru = cult => ({ osm: "osm", saf: "sark", tatar: "sark", fas: "sark", reb: "sark", rus: "rus" })[cult] || "avrupa";
const orgu = (c, T, x, y, w, h, k, toh) => T.alma ? almasik(c, x, y, w, h, T.tas, Math.max(2.2, k * 0.36), toh) : tasDuvar(c, x, y, w, h, T.tas, Math.max(2.2, k * 0.44), toh);

// mazgal dişleri: y duvarın üst kenarı
export function disler(c, T, x0, x1, y, k, o = {}) {
  const n = Math.max(2, Math.round((x1 - x0) / (1.75 * k))), a = (x1 - x0) / n, g = a * 0.62, H = k * (o.boy || 0.95), r = o.renk || T.tas;
  for (let i = 0; i < n; i++) {
    const X = x0 + i * a + (a - g) / 2, r2 = kat(r, koyu(r, 0.3), rs(i * 3 + (o.toh || 1)) * 0.4), L = T.dis === "kirlangic" ? [[X, y + 1], [X, y - H * 1.2], [X + g * 0.5, y - H * 0.74], [X + g, y - H * 1.2], [X + g, y + 1]] : T.dis === "sivri" ? [[X, y + 1], [X, y - H * 0.6], [X + g * 0.16, y - H * 0.92], [X + g * 0.5, y - H * 1.22], [X + g * 0.84, y - H * 0.92], [X + g, y - H * 0.6], [X + g, y + 1]] : [[X, y + 1], [X, y - H], [X + g, y - H], [X + g, y + 1]];
    cokgen(c, yatay(c, X, X + g, acik(r2, 0.18), [0.6, r2], [1, koyu(r2, 0.26)]), L); if (k > 13) kut(c, koyu(r, 0.66), X + g * 0.45, y - H * 0.66, g * 0.1, H * 0.4);
    if (T.dis === "duz") { kut(c, acik(r2, 0.3), X - g * 0.05, y - H - k * 0.05, g * 1.1, k * 0.09); } if (o.kar) kut(c, "#f8fbfc", X - g * 0.04, y - H * (T.dis === "duz" ? 1.1 : 0.96), g * 1.08, k * 0.11);
  }
}
// perde duvarı: dibi geniş (şevli), üstünde silme ve dişler
export function surDuvar(c, T, x0, x1, y, k, h, o = {}) {
  const H = h * k, w = x1 - x0, Y = y - H; orgu(c, T, x0, Y, w, H, k, o.toh || 3); kut(c, dusey(c, Y, y, "rgba(255,240,208,.2)", [0.3, "rgba(90,60,40,0)"], [1, "rgba(38,24,20,.36)"]), x0, Y, w, H);
  for (let i = 0; i < w / k / 2.2; i++) { const X = x0 + rs(i * 7 + (o.toh || 3)) * w, b = H * (0.2 + rs(i * 3) * 0.5), e = k * (0.1 + rs(i * 5) * 0.34); kut(c, dusey(c, Y, Y + b, "rgba(44,34,30,.3)", "rgba(44,34,30,0)"), X, Y + k * 0.2, e, b); }   // yağmur izleri
  for (let i = 0; i < w / k / 5; i++) { const X = x0 + rs(i * 13 + 4) * w, V = y - rs(i * 17) * H * 0.7, q = k * (0.5 + rs(i) * 0.8); oval(c, "rgba(96,108,62,.2)", X, V, q, q * 0.5); }   // yosun
  cokgen(c, dusey(c, y - k * 1.5, y, koyu(T.tas, 0.08), koyu(T.tas, 0.42)), [[x0, y - k * 1.5], [x1, y - k * 1.5], [x1, y + k * 0.16], [x0, y + k * 0.16]]); kut(c, "rgba(255,240,210,.24)", x0, y - k * 1.54, w, k * 0.08); for (let i = 0; i < w / k / 1.3; i++) cizgi(c, "rgba(30,18,14,.22)", k * 0.04, [x0 + (i + 0.4 * rs(i)) * k * 1.3, y - k * 1.46], [x0 + (i + 0.4 * rs(i)) * k * 1.3, y]);
  kut(c, koyu(T.tas, 0.4), x0, Y + k * 0.16, w, k * 0.12); kut(c, acik(T.tas, 0.26), x0, Y - k * 0.02, w, k * 0.2); disler(c, T, x0, x1, Y, k, { kar: o.kar, toh: o.toh }); if (o.kar) kut(c, "#f4f8fa", x0, Y - k * 0.06, w, k * 0.1);
}
// yuvarlak burç: hafif daralan gövde, konsollu çıkma, dişler; avrupa ve rus kalesinde külah
export function surKule(c, T, x, y, k, w, h, o = {}) {
  const R = w / 2 * k, H = h * k, Y = y - H, Rd = R * 1.12, Ru = R * 1.13, cy = Y - k * 1.1, g = r => yatay(c, x - Ru, x + Ru, acik(r, 0.3), [0.28, acik(r, 0.1)], [0.62, koyu(r, 0.12)], [1, koyu(r, 0.5)]);
  kirp(c, () => { c.beginPath(); c.moveTo(x - Rd, y); c.lineTo(x - R, y - k * 1.6); c.lineTo(x - R * 0.97, Y); c.lineTo(x + R * 0.97, Y); c.lineTo(x + R, y - k * 1.6); c.lineTo(x + Rd, y); c.quadraticCurveTo(x, y + R * 0.16, x - Rd, y); c.closePath(); }, () => { orgu(c, T, x - Rd, Y, Rd * 2, H + R * 0.2, k, o.toh || 5); kut(c, yatay(c, x - Rd, x + Rd, "rgba(255,242,212,.3)", [0.3, "rgba(255,242,212,.06)"], [0.6, "rgba(40,24,18,.14)"], [1, "rgba(30,16,14,.58)"]), x - Rd, Y, Rd * 2, H + R * 0.2); kut(c, dusey(c, Y, Y + k * 1.4, "rgba(24,12,10,.42)", "rgba(24,12,10,0)"), x - Rd, Y, Rd * 2, k * 1.4); kut(c, dusey(c, y - k * 2, y + R * 0.2, "rgba(30,18,16,0)", "rgba(30,18,16,.36)"), x - Rd, y - k * 2, Rd * 2, k * 2 + R * 0.2); });
  for (const [a, b] of o.goz || [[-0.34, 0.66], [0.3, 0.7], [-0.02, 0.4]]) { const X = x + a * R, V = y - b * H; c.fillStyle = "#231712"; kemerYol(c, X - k * 0.17, X + k * 0.17, V - k * 0.5, V - k * 0.2, V + k * 0.6); c.fill(); cizgi(c, acik(T.tas, 0.3), k * 0.07, [X - k * 0.24, V + k * 0.62], [X + k * 0.24, V + k * 0.62]); }
  const kulah = (r, tepe) => { const e = Ru * 1.1, ty = cy - tepe; for (const [X, u] of [[0, 1]]) { c.fillStyle = yatay(c, x - e, x + e, acik(r, 0.26), [0.36, r], [1, koyu(r, 0.5)]); c.beginPath(); c.moveTo(x, ty); c.quadraticCurveTo(x - e * 0.5 * u + X, ty + tepe * 0.62, x - e, cy + k * 0.2); c.quadraticCurveTo(x, cy + k * 0.2 + e * 0.18, x + e, cy + k * 0.2); c.quadraticCurveTo(x + e * 0.5, ty + tepe * 0.62, x, ty); c.fill(); }
    for (let i = 1; i < 9; i++) { const v = i / 9, yy = ty + (cy + k * 0.2 - ty) * v, e2 = e * Math.pow(v, 1.12); c.strokeStyle = o.kar ? "rgba(110,130,150,.2)" : "rgba(50,18,10,.3)"; c.lineWidth = Math.max(0.5, k * 0.04); c.beginPath(); c.moveTo(x - e2, yy); c.quadraticCurveTo(x, yy + e2 * 0.18, x + e2, yy); c.stroke(); } if (o.kar) { c.save(); c.globalAlpha *= 0.9; c.fillStyle = yatay(c, x - e, x + e, "#ffffff", [0.4, "#eaf0f4"], [1, "#a9bac8"]); c.beginPath(); c.moveTo(x, ty); c.quadraticCurveTo(x - e * 0.5, ty + tepe * 0.62, x - e, cy + k * 0.2); c.quadraticCurveTo(x, cy + k * 0.2 + e * 0.1, x + e, cy + k * 0.2); c.quadraticCurveTo(x + e * 0.5, ty + tepe * 0.62, x, ty); c.fill(); c.restore(); }
    cizgi(c, "#3a2a22", k * 0.09, [x, ty + k * 0.2], [x, ty - k * 1.1]); };
  // çıkma: taş konsollar üstünde halka
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 * 2 - 1, X = x + Math.sin(u * 1.45) * Ru; cokgen(c, koyu(T.tas, 0.3 + Math.max(0, u) * 0.3), [[X - k * 0.2, Y - k * 0.1], [X + k * 0.2, Y - k * 0.1], [X + k * 0.13, Y + k * 0.62], [X - k * 0.13, Y + k * 0.62]]); }
  if (T.cati && o.cati !== false && T.dis === "duz") kulah(o.renk || T.cati, w * k * (o.kulah || 1.05)); c.fillStyle = g(T.tas); c.beginPath(); c.moveTo(x - Ru, cy); c.lineTo(x - Ru, Y); c.quadraticCurveTo(x, Y + Ru * 0.2, x + Ru, Y); c.lineTo(x + Ru, cy); c.quadraticCurveTo(x, cy + Ru * 0.14, x - Ru, cy); c.fill(); c.strokeStyle = "rgba(40,24,18,.3)"; c.lineWidth = k * 0.05; for (const v of [0.34, 0.68]) { c.beginPath(); c.moveTo(x - Ru, cy + (Y - cy) * v); c.quadraticCurveTo(x, cy + (Y - cy) * v + Ru * 0.17, x + Ru, cy + (Y - cy) * v); c.stroke(); }
  // halkanın dişleri: öndekiler geniş, yanlardakiler dar görünür
  const n = Math.max(5, Math.round(w * 0.95)); for (let i = 0; i < n; i++) { const p = (i + 0.2) / n * 2 - 1, q = (i + 0.82) / n * 2 - 1, X = x + Math.sin(p * 1.5) * Ru, V = x + Math.sin(q * 1.5) * Ru, yy = cy + Math.cos((p + q) / 2 * 1.5) * Ru * 0.12, s = koyu(T.tas, Math.max(0, (p + q) / 2) * 0.42), H2 = k * 0.95, G = V - X; cokgen(c, yatay(c, X, V, acik(s, 0.18), koyu(s, 0.14)), T.dis === "kirlangic" ? [[X, yy + 1], [X, yy - H2 * 1.2], [X + G / 2, yy - H2 * 0.74], [V, yy - H2 * 1.2], [V, yy + 1]] : T.dis === "sivri" ? [[X, yy + 1], [X, yy - H2 * 0.6], [X + G / 2, yy - H2 * 1.22], [V, yy - H2 * 0.6], [V, yy + 1]] : [[X, yy + 1], [X, yy - H2], [V, yy - H2], [V, yy + 1]]); if (o.kar) kut(c, "#f8fbfc", X, yy - H2 * (T.dis === "duz" ? 1.06 : 0.9), G, k * 0.12); }
  if (T.cati && o.cati !== false && T.dis !== "duz") kulah(o.renk || T.cati, w * k * (o.kulah || 1.2));
}
// dört köşe kule (iç kale, kapı burcu)
export function surKosk(c, T, x, y, k, w, h, o = {}) {
  const W = w * k, H = h * k, X = x - W / 2, Y = y - H; orgu(c, T, X, Y, W, H, k, o.toh || 9); kut(c, yatay(c, X, X + W, "rgba(255,244,214,.22)", [0.5, "rgba(60,36,24,0)"], [1, "rgba(36,20,16,.42)"]), X, Y, W, H); kut(c, dusey(c, y - H * 0.4, y, "rgba(30,18,16,0)", "rgba(30,18,16,.28)"), X, y - H * 0.4, W, H * 0.4);
  for (const [a, b] of o.goz || [[-0.24, 0.72], [0.24, 0.72], [0, 0.44]]) { const p = x + a * W, q = y - b * H; c.fillStyle = "#241812"; kemerYol(c, p - k * 0.26, p + k * 0.26, q - k * 0.9, q - k * 0.4, q + k * 0.5); c.fill(); kut(c, acik(T.tas, 0.3), p - k * 0.36, q + k * 0.5, k * 0.72, k * 0.12); }
  if (T.cati && o.cati !== false) { const r = o.renk || T.cati, e = W * 0.57, b = W * (o.kulah || 0.62); cokgen(c, yatay(c, x - e, x + e, acik(r, 0.24), [0.46, r], [0.5, koyu(r, 0.2)], [1, koyu(r, 0.46)]), [[x - e, Y + k * 0.1], [x - W * 0.08, Y - b], [x + W * 0.08, Y - b], [x + e, Y + k * 0.1]]); for (let i = 1; i < 8; i++) { const v = i / 8, z = W * 0.08 + (e - W * 0.08) * v; cizgi(c, "rgba(50,18,10,.26)", Math.max(0.5, k * 0.04), [x - z, Y - b + (b + k * 0.1) * v], [x + z, Y - b + (b + k * 0.1) * v]); } if (o.kar) cokgen(c, yatay(c, x - e, x + e, "#ffffff", [0.5, "#e6edf2"], [1, "#a4b6c4"]), [[x - e * 0.94, Y], [x - W * 0.08, Y - b - k * 0.1], [x + W * 0.08, Y - b - k * 0.1], [x + e * 0.94, Y]]); cizgi(c, "#3a2a22", k * 0.09, [x, Y - b], [x, Y - b - k * 1.2]); }
  else { kut(c, koyu(T.tas, 0.34), X - k * 0.2, Y + k * 0.1, W + k * 0.4, k * 0.16); kut(c, acik(T.tas, 0.24), X - k * 0.2, Y - k * 0.12, W + k * 0.4, k * 0.24); disler(c, T, X - k * 0.2, X + W + k * 0.2, Y - k * 0.1, k, { kar: o.kar, toh: 6 }); }
}
// surların ardında yamaca tırmanan damlar
export function kaleIci(c, T, x0, x1, y, k, o = {}) {
  const n = o.n || Math.round((x1 - x0) / k / 3.2); for (let r = (o.sira || 3) - 1; r >= 0; r--) for (let i = 0; i < n; i++) { const w = k * (3.4 + rs(i * 7 + r * 3) * 2), X = x0 + (i + rs(i * 5 + r) * 0.7) * (x1 - x0) / n, u = (X + w / 2 - x0) / (x1 - x0), Y = y - k * r * 2.7 - k * (o.tepe || 3) * Math.sin(Math.PI * u) * (0.4 + r * 0.4), h = k * (2.6 + rs(i * 3 + r) * 1.2), d = T.ev[(i + r) % T.ev.length], m = k * (1.5 + rs(i) * 0.7); kut(c, yatay(c, X, X + w, acik(d, 0.1), koyu(d, 0.22)), X, Y - h, w, h + k * 3.4); for (let q = 0; q < 2; q++) kut(c, "rgba(40,26,20,.7)", X + w * (0.22 + q * 0.4), Y - h * 0.72, k * 0.5, k * 0.8);
    if (T.dam) { cokgen(c, yatay(c, X, X + w, acik(o.kar ? "#e8eef2" : T.dam, 0.16), koyu(o.kar ? "#d2dce4" : T.dam, 0.2)), [[X - k * 0.3, Y - h], [X + w * 0.2, Y - h - m], [X + w * 0.8, Y - h - m], [X + w + k * 0.3, Y - h]]); if (rs(i * 11 + r) > 0.5) kut(c, koyu(d, 0.3), X + w * 0.62, Y - h - m * 1.35, k * 0.6, m * 0.8); } else { kut(c, koyu(d, 0.3), X - k * 0.1, Y - h - k * 0.12, w + k * 0.2, k * 0.26); if (o.kar) kut(c, "#f2f6f8", X - k * 0.1, Y - h - k * 0.22, w + k * 0.2, k * 0.18); if (i % 4 === 1) { const q = k * 1.1; oval(c, yatay(c, X + w / 2 - q, X + w / 2 + q, acik(d, 0.14), koyu(d, 0.3)), X + w / 2, Y - h - k * 0.1, q, q * 0.9); } } }
}
// moloz yığını: kaleden kopmuş taşlar; h tepenin yüksekliği (m), x0..x1 eni
export function moloz(c, x0, x1, y, k, h, r, o = {}) {
  const w = x1 - x0, T = u => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.8), n = o.n || Math.round(w / k * 9); c.fillStyle = dusey(c, y - h * k, y + k * 0.5, koyu(r, 0.24), koyu(r, 0.5)); c.beginPath(); c.moveTo(x0, y + k * 0.3); for (let i = 0; i <= 24; i++) { const u = i / 24; c.lineTo(x0 + w * u, y - h * k * T(u) * (0.9 + rs(i * 3 + 2) * 0.14)); } c.lineTo(x1, y + k * 0.3); c.closePath(); c.fill();
  for (let i = 0; i < n; i++) { const v = i / n, u = rs(i * 3 + (o.toh || 1)), X = x0 + w * u, V = y + k * 0.4 - (h * k * T(u) + k * 0.4) * (1 - v) * (0.86 + rs(i * 5) * 0.2), q = k * (0.16 + rs(i * 7) * 0.36) * (0.8 + v * 0.5), t = kat(acik(r, 0.16), koyu(r, 0.24), rs(i * 11)); oval(c, "rgba(24,14,12,.3)", X + q * 0.2, V + q * 0.36, q * 1.1, q * 0.34); cokgen(c, yatay(c, X - q, X + q, acik(t, 0.22), [0.5, t], [1, koyu(t, 0.36)]), [[X - q, V + q * 0.2], [X - q * 0.7, V - q * 0.5], [X + q * 0.1, V - q * 0.74], [X + q * 0.86, V - q * 0.34], [X + q, V + q * 0.3], [X + q * 0.1, V + q * 0.46]]); if (o.kar && i % 2) oval(c, "#f6f9fb", X, V - q * 0.56, q * 0.6, q * 0.18); }
}
// yarık: duvarın ortasında tırtıklı kenarlı boşluk. L: [[x, yükseklik m]] soldan sağa kırık çizgi (duvar bu çizginin altında kalır)
export const kirikYol = (c, L, x0, x1, y, k, ust) => { c.beginPath(); c.moveTo(x0, ust); c.lineTo(x0, y + k); c.lineTo(x1, y + k); c.lineTo(x1, ust); for (let i = L.length - 1; i >= 0; i--) c.lineTo(L[i][0], y - L[i][1] * k); c.closePath(); };
// kemerli kale kapısı: a = açıklık 0..1 (kanatlar içeri döner)
export function kaleKapi(c, T, x, y, k, w, h, a, o = {}) {
  const W = w * k / 2, H = h * k, uz = y - H * 0.62, tp = y - H; c.fillStyle = koyu(T.tas, 0.2); kemerYol(c, x - W * 1.2, x + W * 1.2, tp - k * 0.5, uz, y); c.fill(); kemerTas(c, x - W, x + W, tp, uz, k * 0.5, 13, acik(T.tas, 0.2), koyu(T.tas, 0.14));
  kirp(c, () => kemerYol(c, x - W, x + W, tp, uz, y + 1), () => {
    kut(c, dusey(c, tp, y, "#1a1210", "#4a3a2c"), x - W, tp, W * 2, H + 2); if (o.ic) o.ic(W, H, tp, uz);
    for (const d of [-1, 1]) { const e = W * (1 - a * 0.84), X0 = x + d * W, X1 = X0 - d * e, dy = a * k * 0.34; c.save(); c.beginPath(); c.moveTo(X0, tp - 2); c.lineTo(X1, tp - 2 + dy); c.lineTo(X1, y - dy * 0.4); c.lineTo(X0, y + 2); c.closePath(); c.clip(); const l = Math.min(X0, X1); tahta(c, l, tp, e, H, a > 0.5 ? "#4a2e1a" : "#6b4526", Math.max(2, e / 4), { dik: 1, toh: d + 3, uzun: 1 }); for (const v of [0.16, 0.44, 0.72, 0.9]) { kut(c, "#2c2624", l, tp + H * v, e, k * 0.12); for (let i = 0; i < 4; i++) oval(c, "#8a8078", l + e * (0.14 + i * 0.24), tp + H * v + k * 0.06, k * 0.045); } kut(c, yatay(c, Math.min(X0, X1), Math.max(X0, X1), d < 0 ? "rgba(0,0,0,0)" : "rgba(0,0,0,.3)", d < 0 ? "rgba(0,0,0,.3)" : "rgba(0,0,0,0)"), l, tp, e, H); c.restore(); }
  });
}
export { KIR };
