// avluzemin.js (2.71): dört avlunun duran arka planı: gök, ufukta şehir, avluyu çeviren revak ya da sur, çimen, taş yol, ağaçlar; Haliç'te su ve rıhtım.
// Yapılar gibi yüksekten bakılır; ışık sol önden gelir, gölgeler sağa düşer. avlu.js bir kez boyayıp saklar.
import { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, kat, rs, gok, istanbul, selvi, agac, kemerYol, kubbe, karSer } from "./mimari.js";
import { selatin } from "./cami.js";
const TAU = Math.PI * 2;
export const CIM = { "": ["#a3b86c", "#7f9c4e"], bahar: ["#a9c86e", "#80a950"], guz: ["#bda866", "#94834a"], kis: ["#eef3f7", "#d5dfe9"] };
const YOL = { "": "#d8c8a4", bahar: "#d9caa8", guz: "#cdb78e", kis: "#d3cfc8" }, SU = { "": ["#8fc0c8", "#3f8aa0", "#256a86"], bahar: ["#9ccbd0", "#4a98aa", "#2c7690"], guz: ["#a9b4b0", "#5a8290", "#3a6276"], kis: ["#a9bccb", "#5f7f98", "#41617c"] };
// avlunun yükseklikleri: ufuk duvarının dibi (zy), boyu (hh), denizin üst kenarı (ys)
export const olcuZemin = (a, h, L) => { const k = L[0], zy = k.f - k.b * (a.id === "halic" ? 0.24 : 0.32), hh = k.b * 0.32; return { zy, hh, ys: zy - k.b * 0.46 }; };

const golgeli = (c, x, y, r) => { oval(c, "rgba(22,24,44,.12)", x + r * 0.8, y, r * 1.7, r * 0.42); oval(c, "rgba(22,24,44,.14)", x + r * 0.4, y, r, r * 0.3); };
const selviG = (c, x, y, h, mv, toh) => { golgeli(c, x, y, h * 0.12); selvi(c, x, y, h, mv, toh); }, agacG = (c, x, y, h, mv, toh) => { golgeli(c, x, y, h * 0.24); agac(c, x, y, h, mv, toh); };
// çimen: geniş açık koyu lekeler, küme küme ot; kışın kar ve mavi gölge
function cimen(c, w, y0, y1, mv, toh) {
  const [a, b] = CIM[mv] || CIM[""], n = Math.round(w * (y1 - y0) / 420); kut(c, dusey(c, y0, y1, a, b), 0, y0, w, y1 - y0); kirp(c, () => { c.beginPath(); c.rect(0, y0, w, y1 - y0); }, () => {
    for (let i = 0; i < n * 0.4; i++) { const x = rs(i * 3 + toh) * w, y = y0 + rs(i * 7 + toh) * (y1 - y0), r = 12 + rs(i * 11) * 34, u = rs(i * 5 + toh), g = c.createRadialGradient(x, y / 0.36, 0, x, y / 0.36, r), q = mv === "kis" ? (u > 0.5 ? "255,255,255" : "150,176,204") : u > 0.5 ? "240,232,160" : "50,78,40"; g.addColorStop(0, `rgba(${q},${mv === "kis" ? 0.34 : 0.17})`); g.addColorStop(1, `rgba(${q},0)`); c.save(); c.scale(1, 0.36); c.fillStyle = g; c.fillRect(x - r, y / 0.36 - r, r * 2, r * 2); c.restore(); }
    if (mv === "kis") { for (let i = 0; i < n * 0.5; i++) { const x = rs(i * 13 + toh) * w, y = y0 + rs(i * 17 + toh) * (y1 - y0); cizgi(c, "rgba(128,140,110,.55)", 0.6, [x, y], [x + 0.8, y - 2.6]); } return; }
    c.lineWidth = 0.6; for (let i = 0; i < n * 3.4; i++) { const x = rs(i * 13 + toh) * w, y = y0 + rs(i * 17 + toh) * (y1 - y0), u = rs(i * 19 + toh), s = 1 + rs(i * 23) * 1.3; c.strokeStyle = u > 0.62 ? (mv === "guz" ? "rgba(226,196,112,.6)" : "rgba(206,222,140,.6)") : mv === "guz" ? "rgba(98,82,40,.4)" : "rgba(56,88,42,.42)"; c.beginPath(); c.moveTo(x - s, y - s * 1.5); c.lineTo(x, y); c.lineTo(x + s * 0.4, y - s * 2); c.moveTo(x, y); c.lineTo(x + s * 1.4, y - s * 1.2); c.stroke(); }
    if (mv === "bahar" || mv === "") for (let i = 0; i < n * (mv ? 1 : 0.4); i++) { const x = rs(i * 29 + toh) * w, y = y0 + rs(i * 31 + toh) * (y1 - y0); oval(c, ["#f4efe0", "#e8c94a", "#d8586a", "#b46ab0"][i % 4], x, y, 0.8, 0.7); } else if (mv === "guz") for (let i = 0; i < n; i++) oval(c, ["#c8702c", "#dca044", "#a84a22"][i % 3], rs(i * 29 + toh) * w, y0 + rs(i * 31 + toh) * (y1 - y0), 1.4, 0.7, rs(i) * 3);
  });
}
// taş kaldırım: her sıranın önünde; sıralar öne geldikçe genişler, ön kenarda bordür
export function kaldirim(c, w, y0, y1, mv, toh, o = {}) {
  const r = YOL[mv] || YOL[""], H = y1 - y0, S = [0, 0.18, 0.4, 0.67, 1]; kut(c, dusey(c, y0, y1, acik(r, 0.14), koyu(r, 0.06)), 0, y0, w, H);
  for (let i = 0; i < 4; i++) { const a = y0 + H * S[i], b = y0 + H * S[i + 1], en = (b - a) * 2.7; for (let x = -rs(i * 9 + toh) * en, j = 0; x < w; j++) { const e = en * (0.75 + rs(i * 31 + j * 7 + toh) * 0.6), u = rs(i * 17 + j * 5 + toh); kut(c, u > 0.5 ? `rgba(255,250,232,${(u - 0.5) * 0.5})` : `rgba(76,54,40,${(0.5 - u) * 0.3})`, x, a, e, b - a); cizgi(c, "rgba(74,54,42,.32)", 0.5, [x, a], [x, b]); x += e; } cizgi(c, "rgba(74,54,42,.3)", 0.5, [0, b], [w, b]); }
  kut(c, dusey(c, y0 - 1.6, y0 + 1, "rgba(40,34,30,0)", "rgba(40,34,30,.24)"), 0, y0 - 1.6, w, 2.6); if (mv === "kis") for (let i = 0; i < w / 26; i++) oval(c, "rgba(248,251,253,.9)", rs(i * 3 + toh) * w, y0 + rs(i * 7 + toh) * H, 5 + rs(i) * 9, 1.4 + rs(i * 5) * 1.6);
  if (o.bordur !== false) { kut(c, acik(r, 0.4), 0, y1 - 1, w, 1.2); kut(c, koyu(r, 0.32), 0, y1 + 0.2, w, 2.2); kut(c, dusey(c, y1 + 2, y1 + 7, "rgba(24,24,40,.24)", "rgba(24,24,40,0)"), 0, y1 + 2, w, 5); }
}
// uzakta revak: kurşun örtü, kemerler gölgede, ince sütunlar
function uzakRevak(c, w, y, hh, mv, o = {}) {
  const a = hh * 0.62, n = Math.ceil(w / a) + 1, kis = mv === "kis", T = kis ? "#d8d8d8" : "#ded1b2", x0 = -a * 0.4, ky = y - hh * 0.7, K = kis ? "#eef3f7" : "#8893a0"; kut(c, dusey(c, ky, y, "#4a3a3a", "#8a7560"), 0, ky, w, y - ky); kut(c, "#b9aa8c", 0, y - hh * 0.05, w, hh * 0.07);
  for (let i = 0; i < n; i++) if (i % 3 === 1) { c.fillStyle = "#33262a"; kemerYol(c, x0 + (i + 0.32) * a, x0 + (i + 0.68) * a, y - hh * 0.46, y - hh * 0.34, y - hh * 0.03); c.fill(); }
  c.fillStyle = dusey(c, ky, y, acik(T, 0.2), T); c.beginPath(); c.rect(0, ky, w, hh * 0.34); for (let i = 0; i < n; i++) kemerYol(c, x0 + (i + 0.09) * a, x0 + (i + 0.91) * a, ky + hh * 0.07, ky + hh * 0.25, ky + hh * 0.35, 1); c.fill("evenodd");
  c.lineWidth = Math.max(0.5, hh * 0.028); for (let i = 0; i < n; i++) for (const k of [0, 1, 2]) { c.strokeStyle = "#b4604c"; c.beginPath(); c.arc(x0 + (i + 0.5) * a, ky + hh * 0.31, a * 0.45, -2.5 + k * 0.78, -2.2 + k * 0.78); c.stroke(); }
  for (let i = 0; i <= n; i++) { const X = x0 + i * a, r = hh * 0.032; kut(c, yatay(c, X - r, X + r, "#f4eee0", koyu(T, 0.24)), X - r, ky + hh * 0.3, r * 2, hh * 0.38); kut(c, "#efe7d2", X - r * 1.7, ky + hh * 0.27, r * 3.4, hh * 0.05); }
  if (o.kubbe) for (let i = 0; i < n; i++) kubbe(c, x0 + (i + 0.5) * a, ky - hh * 0.02, a * 0.4, { kar: kis, alem: false, ince: 5, y: 0.72 }); else { cokgen(c, dusey(c, y - hh, ky, acik(K, 0.3), koyu(K, 0.06)), [[0, ky], [0, y - hh], [w, y - hh], [w, ky]]); c.strokeStyle = kis ? "rgba(120,138,160,.2)" : "rgba(50,58,74,.34)"; c.lineWidth = 0.5; c.beginPath(); for (let x = 0; x < w; x += hh * 0.13) { c.moveTo(x, y - hh); c.lineTo(x, ky); } c.stroke(); }
  kut(c, "#7a563a", 0, ky - hh * 0.03, w, hh * 0.05); kut(c, "rgba(30,14,20,.3)", 0, ky + hh * 0.02, w, hh * 0.05); if (kis) karSer(c, 0, ky - hh * 0.03, w, hh * 0.05, 3);
}
// saray suru: mazgallı, aralarında dört köşe kuleler; dibinde çalılar
function uzakSur(c, w, y, hh, mv) {
  const kis = mv === "kis", T = kis ? "#c9c9cc" : mv === "guz" ? "#c4ab82" : "#cbb890", duv = (x, e, ust, k) => { kut(c, yatay(c, x, x + e, acik(T, 0.12 + k), koyu(T, 0.12 - k * 0.4)), x, ust, e, y - ust); const s = hh * 0.13; for (let i = 0, Y = ust + s; Y < y; i++, Y += s) { cizgi(c, "rgba(80,58,40,.3)", 0.5, [x, Y], [x + e, Y]); for (let X = x + (i % 2 ? s : 0) + rs(i) * s; X < x + e; X += s * 2.2) cizgi(c, "rgba(80,58,40,.26)", 0.5, [X, Y - s], [X, Y]); } for (let X = x; X < x + e - 1; X += hh * 0.2) { kut(c, acik(T, 0.16 + k), X, ust - hh * 0.13, Math.min(hh * 0.12, x + e - X), hh * 0.14); if (kis) kut(c, "#fff", X, ust - hh * 0.15, hh * 0.12, hh * 0.03); } kut(c, "rgba(255,248,224,.3)", x, ust, e, 0.8); };
  duv(0, w, y - hh * 0.72, 0); for (const k of [0.03, 0.34, 0.66, 0.95]) { const x = w * k - hh * 0.25; kut(c, "rgba(34,24,40,.2)", x + hh * 0.5, y - hh * 0.72, hh * 0.24, hh * 0.72); duv(x, hh * 0.5, y - hh, 0.1); kut(c, "#33262a", x + hh * 0.22, y - hh * 0.72, hh * 0.06, hh * 0.2); }
  for (let i = 0; i < w / 14; i++) { const x = rs(i * 7) * w, r = hh * (0.05 + rs(i * 3) * 0.08); oval(c, kis ? "#dfe7ee" : mv === "guz" ? "#8a7a3a" : ["#5f8040", "#6f8f4a", "#4f7038"][i % 3], x, y - r * 0.5, r * 1.6, r); }
}
export function deniz(c, w, y0, y1, mv, toh = 1) {   // yatay pırıltılı su
  const [a, b, d] = SU[mv] || SU[""], n = Math.round(w * (y1 - y0) / 150); kut(c, dusey(c, y0, y1, a, [0.35, b], d), 0, y0, w, y1 - y0); for (let i = 0; i < n; i++) { const k = rs(i * 7 + toh), y = y0 + k * (y1 - y0), x = rs(i * 3 + toh) * w, e = 3 + k * 12 * rs(i * 11); cizgi(c, i % 3 ? `rgba(255,255,255,${0.1 + rs(i) * 0.2})` : "rgba(16,44,66,.2)", 0.5 + k * 0.7, [x, y], [x + e, y]); }
}
const pus = (c, w, y0, y1, rgb, a0, a1) => kut(c, dusey(c, y0, y1, `rgba(${rgb},${a0})`, `rgba(${rgb},${a1})`), 0, y0, w, y1 - y0);

export function avluZemin(c, a, S, w, h, PD, L) {
  const mv = S === "yaz" ? "" : S, kis = mv === "kis", { zy, hh, ys } = olcuZemin(a, h, L), b0 = L[0].b, on = L.find(k => k.r === 1), lv = on.lv, sis = kis ? "226,233,240" : mv === "guz" ? "240,214,168" : "236,238,220", TP = kis ? "#a9b6c4" : mv === "guz" ? "#a99a86" : "#9fb2ab";
  gok(c, w, zy, mv, { bulut: w > 560 ? 5 : 3, toh: a.id.length * 7 });
  // ---- ufuk
  if (a.id === "ic") {   // Marmara ve karşıda Üsküdar tepeleri
    const y = zy - hh * 1.02; for (const [k, r, q] of [[0.42, kat(TP, "#dfe6e4", 0.45), 3], [0.26, kat(TP, "#dfe6e4", 0.16), 5]]) { c.fillStyle = r; c.beginPath(); c.moveTo(0, y); for (let i = 0; i <= 14; i++) c.lineTo(i * w / 14, y - b0 * k * (0.45 + rs(i * q) * 0.55)); c.lineTo(w, y); c.fill(); } istanbul(c, w, y, b0 * 0.3, kat(TP, "#6f8a8c", 0.4), { toh: 6, cami: [[0.2, 0.7], [0.78, 0.8]] }); deniz(c, w, y, zy, mv, 4);
  } else if (a.id === "halic") {   // karşı kıyı: suriçinin tepeleri, camiler, evler
    c.fillStyle = kat(TP, "#e6ebe6", 0.4); c.beginPath(); c.moveTo(0, ys); for (let i = 0; i <= 12; i++) c.lineTo(i * w / 12, ys - b0 * (0.1 + 0.16 * Math.sin(i * 0.9 + 1) ** 2 + rs(i) * 0.05)); c.lineTo(w, ys); c.fill(); istanbul(c, w, ys - b0 * 0.12, b0 * 0.56, kat(TP, "#dfe6e4", 0.18), { toh: 3, cami: [[0.16, 0.9], [0.44, 1.15], [0.74, 0.95]] }); istanbul(c, w, ys + 1, b0 * 0.36, kat(TP, "#5f7a80", 0.34), { toh: 8, cami: [[0.3, 0.8], [0.6, 0.9], [0.92, 0.8]] }); pus(c, w, ys - b0 * 0.5, ys + 1, sis, 0, 0.42); deniz(c, w, ys, zy + 4, mv, 7);
    for (let i = 0; i < 34; i++) { const x = rs(i * 3) * w; kut(c, `rgba(${kis ? "190,204,218" : "70,96,104"},.22)`, x, ys, 2 + rs(i) * 5, 2 + rs(i * 5) * b0 * 0.09); }
  } else {
    istanbul(c, w, zy - hh * 0.5, b0 * 0.66, kat(TP, "#e4e9e4", 0.42), { toh: a.id.length, cami: a.id === "dis" ? [[0.3, 1]] : [[0.14, 0.95], [0.47, 0.8], [0.9, 1.1]] }); istanbul(c, w, zy - hh * 0.4, b0 * 0.42, kat(TP, "#6f8a8c", 0.24), { toh: a.id.length + 4, cami: [] });
    if (a.id === "dis") { selatin(c, w * 0.5, zy - hh * 0.3, b0 * 1.12, { kar: kis, tas: kis ? "#cfd2d6" : "#dccbb0" }); for (const [id, k, m, s] of [["selimiye", 0.1, 4, 1.05], ["selatin", 0.78, 4, 0.92], ["yenicami", 0.95, 2, 0.8]]) if (PD[id]) selatin(c, w * k, zy - hh * 0.3, b0 * s, { kar: kis, minare: m }); }
    pus(c, w, zy - hh - b0 * 0.6, zy, sis, 0, 0.5);
  }
  // ---- avluyu çeviren duvar ve ardındaki ağaçlar
  if (a.id !== "halic") { for (let i = 0; i < 11; i++) { const x = (i + 0.2 + rs(i * 3 + a.id.length) * 0.7) * w / 11, s = hh * (1.25 + rs(i * 5) * 0.6); i % 3 === 2 ? agac(c, x, zy, s * 1.05, mv, i) : selvi(c, x, zy - 2, s * 1.1, mv, i); } a.id === "dis" ? uzakSur(c, w, zy, hh, mv) : uzakRevak(c, w, zy, hh, mv, { kubbe: a.id === "ic" }); }
  // ---- yer
  cimen(c, w, zy, h, mv, a.id.length); if (a.id === "halic") { for (let i = 0; i < w / 7; i++) { const x = i * 7 + rs(i) * 5; oval(c, kat("#b9a98a", "#8c7c64", rs(i * 3)), x, zy + 2 + rs(i * 5) * 2.4, 3.6, 1.7); } cizgi(c, "rgba(255,255,255,.6)", 1, [0, zy + 0.6], [w, zy + 0.6]); } else kut(c, dusey(c, zy, zy + hh * 0.3, "rgba(24,26,44,.3)", "rgba(24,26,44,0)"), 0, zy, w, hh * 0.3);
  const f0 = L[0].f, f1 = on.f, ara = a.on.length === 2 ? [0.5] : [1 / 3, 2 / 3], r = YOL[mv] || YOL[""], yk = f0 + lv * 0.72;
  // iki sırayı bağlayan çakıl yollar: öne doğru genişler, iki yanı taş kenarlı
  for (const k of ara) { const x1 = w * k, x0 = w / 2 + (x1 - w / 2) * 0.9, d0 = w * 0.014, d1 = w * 0.026, y0 = yk - 2, y1 = f1; cokgen(c, dusey(c, y0, y1, koyu(r, 0.02), acik(r, 0.12)), [[x0 - d0, y0], [x0 + d0, y0], [x1 + d1, y1], [x1 - d1, y1]]); for (let i = 0; i < 60; i++) { const u = rs(i * 7), X = x0 + (x1 - x0) * u + (rs(i * 3) - 0.5) * 1.7 * (d0 + (d1 - d0) * u); oval(c, i % 2 ? "rgba(255,252,238,.6)" : "rgba(92,72,54,.3)", X, y0 + (y1 - y0) * u, 0.8, 0.5); } for (const q of [-1, 1]) cizgi(c, koyu(r, 0.26), 1, [x0 + q * d0, y0], [x1 + q * d1, y1]); }
  kaldirim(c, w, f0 - 3, yk, mv, 3); const bos = f1 - on.b * 0.62 - yk;   // yapıların arasında kalan boşluk
  // ---- ağaçlar: hücrelerin arasında, yapıların arkasında; geniş ekranda çeşme, ceylan, çiçek tarhı
  for (const k of ara) for (const q of [-1, 1]) selviG(c, w * k + q * w * 0.036, f1 - on.b * 0.3, on.b * (0.78 + rs(k * 9 + q) * 0.16), mv, q + 3); for (const [x, q] of [[0.008, 1], [0.99, 2]]) agacG(c, w * x, f1 - on.b * 0.26, on.b * 1.12, mv, q);
  if (a.arka.length === 2) for (const q of [-1, 1]) { agacG(c, w * (0.5 + q * 0.07), f0 - b0 * 0.14, b0 * 0.86, mv, q + 6); }
  if (bos > 30) { const y = yk + bos * 0.55, s = Math.min(1, bos / 60) * (h / 480); if (a.id === "divan") for (const [x, d, ot] of [[0.18, 1, 1], [0.24, -1, 0], [0.8, 1, 0]]) ceylan(c, w * x, y + rs(x * 90) * bos * 0.2, 34 * s, d, ot); if (a.id === "ic") for (const x of [0.17, 0.5, 0.83]) tarh(c, w * x, y, 86 * s, mv); if (a.id === "dis" && bos > 84) cesme(c, w * 0.5, yk + bos * 0.44, Math.min(60 * s, bos * 0.36)); }
  // ---- öndeki kaldırım; Haliç'te rıhtım ve su
  if (a.id === "halic") { const y1 = f1 + Math.max(7, lv * 0.26); kaldirim(c, w, f1 - 4, y1, mv, 9, { bordur: false }); kut(c, dusey(c, y1, y1 + 9, "#cbbb98", "#8f8066"), 0, y1, w, 9); for (let x = 0, i = 0; x < w; i++) { const e = 11 + rs(i) * 9; cizgi(c, "rgba(60,44,34,.4)", 0.6, [x, y1], [x, y1 + 9]); x += e; } cizgi(c, "rgba(60,44,34,.4)", 0.6, [0, y1 + 4.5], [w, y1 + 4.5]); kut(c, "#efe4c8", 0, y1 - 1, w, 1.4); deniz(c, w, y1 + 9, h, mv, 11); kut(c, dusey(c, y1 + 9, y1 + 15, "rgba(12,34,50,.5)", "rgba(12,34,50,0)"), 0, y1 + 9, w, 6); for (let i = 0; i < w / 60; i++) { const x = (i + 0.3 + rs(i) * 0.4) * 60; kut(c, "#4a3626", x, y1 - 3.4, 2.6, 4); } }
  else kaldirim(c, w, f1 - 4, f1 + lv * 0.8, mv, 5);
}
// ceylan: ikinci avluda serbest gezerdi. ot: başı otta
function ceylan(c, x, y, s, d, ot) {
  c.save(); c.translate(x, y); c.scale(d * s / 100, s / 100); c.lineCap = "round"; oval(c, "rgba(22,24,44,.2)", 14, 0, 44, 6); const R = "#c08a52"; for (const [X, k] of [[-20, 1], [16, 1], [-26, 0], [22, 0]]) { c.strokeStyle = k ? koyu(R, 0.3) : R; c.lineWidth = 5.4; c.beginPath(); c.moveTo(X, -44); c.quadraticCurveTo(X + (X < 0 ? -5 : 3), -24, X + 1, 0); c.stroke(); }
  c.fillStyle = dusey(c, -66, -34, acik(R, 0.16), [0.7, R], "#efe0c8"); c.beginPath(); c.ellipse(-2, -50, 33, 15, -0.05, 0, TAU); c.fill(); c.fillStyle = "#f4ead6"; c.beginPath(); c.ellipse(-33, -52, 5, 7, 0.3, 0, TAU); c.fill(); c.strokeStyle = R; c.lineWidth = 11; const [bx, by] = ot ? [48, -14] : [38, -88]; c.beginPath(); c.moveTo(22, -56); c.quadraticCurveTo(ot ? 40 : 34, ot ? -50 : -64, bx - 3, by); c.stroke(); oval(c, R, bx + 3, by, 10, 6, ot ? 1 : 0.3); oval(c, "#2a1a12", bx + (ot ? 8 : 12), by + (ot ? 6 : 3), 2, 1.6); c.strokeStyle = "#4a382a"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(bx - 1, by - 5); c.quadraticCurveTo(bx - 12, by - 18, bx - 3, by - 28); c.stroke(); c.restore();
}
function tarh(c, x, y, s, mv) {   // şimşir çerçeveli lale tarhı
  const r = mv === "kis" ? "#c6d4d0" : mv === "guz" ? "#7a7a3c" : "#4f7a3c"; oval(c, "rgba(22,24,44,.2)", x + s * 0.05, y + s * 0.02, s * 0.62, s * 0.15); for (const [X, Y, e, b] of [[-0.56, -0.17, 1.12, 0.05], [-0.56, 0.05, 1.12, 0.07]]) { kut(c, dusey(c, y + Y * s, y + (Y + b) * s, acik(r, 0.24), koyu(r, 0.22)), x + X * s, y + Y * s, e * s, b * s); } for (const q of [-0.56, 0.5]) kut(c, r, x + q * s, y - s * 0.16, s * 0.06, s * 0.24); if (mv === "kis" || mv === "guz") return; for (let i = 0; i < 34; i++) { const X = x + (rs(i * 3) - 0.5) * s * 0.96, Y = y - s * 0.1 + rs(i * 7) * s * 0.14; cizgi(c, "#4f7a3c", 0.7, [X, Y + s * 0.03], [X, Y]); oval(c, ["#d8324a", "#e8b83a", "#f0e6da", "#c8486a"][i % 4], X, Y - s * 0.008, s * 0.012, s * 0.02); }
}
function cesme(c, x, y, s) {   // mermer meydan çeşmesi, önünde yalak
  oval(c, "rgba(22,24,44,.22)", x + s * 0.2, y, s * 0.8, s * 0.12); kut(c, yatay(c, x - s * 0.4, x + s * 0.4, "#f4eee0", "#c4b89e"), x - s * 0.4, y - s, s * 0.8, s); c.fillStyle = "#b9ab90"; kemerYol(c, x - s * 0.26, x + s * 0.26, y - s * 0.84, y - s * 0.6, y - s * 0.12); c.fill(); kut(c, "#1f4a78", x - s * 0.2, y - s * 0.56, s * 0.4, s * 0.12); oval(c, "#c9a04a", x, y - s * 0.32, s * 0.03, s * 0.03); cizgi(c, "rgba(230,246,250,.9)", s * 0.03, [x, y - s * 0.3], [x, y - s * 0.12]); cokgen(c, "#8893a0", [[x - s * 0.54, y - s], [x + s * 0.54, y - s], [x + s * 0.3, y - s * 1.26], [x - s * 0.3, y - s * 1.26]]); kut(c, "#7a563a", x - s * 0.54, y - s * 1.02, s * 1.08, s * 0.06); kut(c, dusey(c, y - s * 0.16, y + s * 0.02, "#efe7d6", "#b4a78c"), x - s * 0.34, y - s * 0.16, s * 0.68, s * 0.18); kut(c, "#4a8ea4", x - s * 0.3, y - s * 0.16, s * 0.6, s * 0.05);
}
