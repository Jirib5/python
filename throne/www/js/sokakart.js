// sokakart.js (2.71): İstanbul'un ana caddesi (Divanyolu), 1200 × 800. Gözün boyu 1.65 m; evler, dükkânlar, insanlar aynı kaçışla küçülür.
// sokakDur(c, o): duran resim · o.kar kış · o.gece kepenkler inik, ay ışığı · o.kepenk gündüz inik kepenk · dönüş: { cam: yanabilecek pencereler, fener: kandil yerleri }
import { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik, kat, rs, gok, agac, selvi, siva, tasDuvar, kemerYol, kemerTas, yanYuz, mermer } from "./mimari.js";
import { sokakEv, ev, goz } from "./evler.js";
import { selatin } from "./cami.js";
export const S = { vx: 600, vy: 338, f: 900, goz: 1.65, D: 6.4 };      // göz ve sokağın yarı eni (metre)
export const yerde = (X, Z) => { const p = goz(S, X, 0, Z); return [p[0], p[1], S.f / Z]; };   // yerdeki nokta ve o uzaklıkta bir metrenin boyu
const EVL = [   // yan, yakın, uzak, seçenekler
  [-1, 41, 52, { toh: 11, h2: 6.6 }], [1, 43, 54, { toh: 8, h2: 6.2 }], [-1, 32, 41, { toh: 6, h2: 6, kaplama: true }], [1, 34, 43, { toh: 13, h2: 6.8 }],
  [-1, 24.5, 32, { toh: 9, h2: 6.9, dukkan: [[0.08, 0.46], [0.54, 0.92]], mal: 1 }], [-1, 17.6, 24.2, { toh: 4, h2: 6.3, kapi: 0.86, dukkan: [[0.06, 0.62]], mal: 0 }], [1, 18, 25, { toh: 7, h2: 6.7, kapi: 0.08, dukkan: [[0.34, 0.94]], mal: 2 }],
  [-1, 11.4, 17.2, { toh: 5, h2: 6.5, kapi: 0.12, dukkan: [[0.36, 0.94]], mal: 1 }], [1, 11.4, 17.6, { toh: 10, h2: 6.2, kapi: 0.9, dukkan: [[0.06, 0.6]], mal: 0 }],
];
// yuvarlatılmış köşeli taş
function tas(c, r, x, y, a, b, u) { c.fillStyle = r; c.beginPath(); c.moveTo(x - a, y + b * (u - 0.5) * 0.5); c.quadraticCurveTo(x - a * 0.98, y - b, x - a * (0.4 + u * 0.3), y - b); c.lineTo(x + a * (0.7 - u * 0.3), y - b * (0.9 + u * 0.1)); c.quadraticCurveTo(x + a, y - b * 0.9, x + a, y - b * (u - 0.5) * 0.6); c.quadraticCurveTo(x + a * 0.98, y + b, x + a * (0.45 + u * 0.2), y + b); c.lineTo(x - a * (0.6 - u * 0.2), y + b * 0.95); c.quadraticCurveTo(x - a, y + b * 0.9, x - a, y + b * (u - 0.5) * 0.5); c.fill(); }
export function sokakDur(c, o = {}) {
  const kar = o.kar, gece = o.gece, inik = gece || o.kepenk, cam = [], fener = [], P = (X, Y, Z) => goz(S, X, Y, Z); gok(c, 1200, 420, kar ? "kis" : "", { bulut: gece ? 0 : 4, toh: 3 });
  // ufuk: uzak mahalle, tepede selatin camisi
  if (!gece) kut(c, dusey(c, 200, 350, "rgba(250,236,206,0)", "rgba(250,236,206,.7)"), 0, 200, 1200, 160); for (let i = 0; i < 9; i++) selvi(c, 470 + i * 33, 352, 40 + rs(i) * 34, kar ? "kis" : "", i); c.save(); c.globalAlpha = gece ? 1 : 0.84; selatin(c, 600, 352, 236, { kar }); c.restore(); for (let i = 0; i < 10; i++) ev(c, 484 + i * 25, 362, 22, 24, { toh: i * 5 + 2, kar, cati: "#a05a40" });
  // yer: arnavut kaldırımı, ortada su oluğu
  kut(c, dusey(c, 338, 800, kar ? "#cfd3d6" : "#b3a083", kar ? "#e3e6e8" : "#8f7c62"), 0, 338, 1200, 462);
  for (let r = 0; r < 70; r++) { const z0 = 2.7 * Math.pow(1.047, r), z1 = z0 * 1.047, a = P(0, 0, z1)[1], b = P(0, 0, z0)[1], k = S.f / ((z0 + z1) / 2), e = 0.25 * (1 + (r % 3) * 0.14), n = Math.ceil((k > 80 ? 640 / k : S.D) / e); if (b - a < 0.8) break; for (let i = -n; i <= n; i++) { const X = 600 + (i + (r % 2) * 0.5 + (rs(i * 7 + r) - 0.5) * 0.26) * e * k; if (X < -40 || X > 1240) continue; const u = rs(i * 13 + r * 5), q = kar && rs(i * 3 + r) > 0.42; tas(c, "rgba(40,28,20,.3)", X + e * k * 0.03, (a + b) / 2 + (b - a) * 0.1, e * k * 0.49, (b - a) * 0.52, u); tas(c, q ? kat("#eef2f5", "#c8d0d8", u * 0.5) : kat(["#c4b498", "#a8977c", "#b9a587", "#9a8a74"][Math.floor(u * 4)], "#e4d8be", rs(i + r * 3) * 0.3), X, (a + b) / 2, e * k * (0.45 + rs(i + r * 9) * 0.03), (b - a) * 0.47, u); } }
  cokgen(c, kar ? "rgba(120,134,150,.2)" : "rgba(58,44,32,.2)", [P(-0.16, 0, 60), P(0.16, 0, 60), P(0.16, 0, 2.6), P(-0.16, 0, 2.6)]);
  // sağdaki evlerin gölgesi yola düşer
  cokgen(c, "rgba(34,22,40,.3)", [P(S.D, 0, 56), P(2.4, 0, 56), P(2.8, 0, 26), P(2.2, 0, 17.6), P(3.4, 0, 11), P(3.6, 0, 3), P(12, 0, 3)]); cokgen(c, "rgba(40,28,20,.3)", [P(-S.D, 0, 56), P(-S.D + 0.7, 0, 56), P(-S.D + 0.7, 0, 11), P(-S.D, 0, 11)]);
  // evler: uzaktan yakına
  const ek = o.ev || {}; for (const [y, a, b, q] of EVL) {
    if (y > 0 && a === 18) bahce(c, 25.4, 34, kar);
    sokakEv(c, S, y, S.D, a, b, { ...q, kar, golge: y > 0 ? 0.24 : 0, delik: q.dukkan ? null : [0.2, 0.8], kapi: q.dukkan ? q.kapi : 0.5, dukkan: inik ? null : q.dukkan, cam: k => cam.push(k), ...ek });
    if (q.dukkan) for (const [p, r] of q.dukkan) { const z0 = a + (b - a) * p, z1 = a + (b - a) * r; if (inik) kepenk(c, y, z0, z1, kar); else tente(c, y, z0, z1, q.toh, kar); }
    if (a < 26) { const z = a + (b - a) * (y < 0 ? 0.04 : 0.03), f = P(y * (S.D - 0.62), 2.5, z), k = S.f / z; cizgi(c, "#2a2220", k * 0.03, P(y * S.D, 2.8, z), P(y * (S.D - 0.62), 2.78, z)); cizgi(c, "#2a2220", k * 0.02, P(y * (S.D - 0.62), 2.78, z), f); kut(c, "#3a2c24", f[0] - k * 0.09, f[1] - k * 0.02, k * 0.18, k * 0.05); kut(c, gece ? "#ffd98a" : "#d8c088", f[0] - k * 0.07, f[1] + k * 0.03, k * 0.14, k * 0.22); cokgen(c, "#3a2c24", [[f[0] - k * 0.1, f[1]], [f[0] + k * 0.1, f[1]], [f[0], f[1] - k * 0.12]]); kut(c, "#3a2c24", f[0] - k * 0.09, f[1] + k * 0.25, k * 0.18, k * 0.04); fener.push([f[0], f[1] + k * 0.14, k]); }
  }
  // yakın kenarlar: solda sebil köşesi, sağda ağaç dalı
  sebil(c, -1, 7.2, 10.6, kar); if (!gece) { kut(c, yatay(c, 0, 1200, "rgba(255,240,200,.16)", [0.4, "rgba(255,240,200,0)"], [1, "rgba(30,20,44,.12)"]), 0, 0, 1200, 800); kut(c, dusey(c, 640, 800, "rgba(30,16,10,0)", "rgba(30,16,10,.3)"), 0, 640, 1200, 160); }
  return { cam, fener };
}
function tente(c, y, z0, z1, toh, kar) {   // yukarı kalkmış kepenk gölgelik olur
  const D = S.D, a = 2.62, b = 2.36, u = 1.15, r = ["#8a5c36", "#7a4c2a", "#96683e"][toh % 3], P = (X, Y, Z) => goz(S, y * X, Y, Z), k0 = S.f / z0; cokgen(c, koyu(r, 0.42), [P(D, a, z0), P(D, a, z1), P(D - u, b, z1), P(D - u, b, z0)]); const n = Math.round((z1 - z0) / 0.5); for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; cizgi(c, "rgba(20,8,4,.4)", 0.04 * S.f / z, P(D, a, z), P(D - u, b, z)); }
  cokgen(c, kar ? "#f2f5f8" : acik(r, 0.16), [P(D - u, b + 0.05, z0), P(D - u, b + 0.05, z1), P(D - u, b - 0.06, z1), P(D - u, b - 0.06, z0)]); for (const z of [z0 + 0.08, z1 - 0.08]) cizgi(c, koyu(r, 0.3), 0.06 * S.f / z, P(D - u + 0.06, b, z), P(D - 0.02, 1.7, z));
  // tezgâhın önünde mal: sepetler, küpler, çuvallar
  const n2 = Math.round((z1 - z0) / 0.72); for (let i = n2 - 1; i >= 0; i--) { const z = z0 + (z1 - z0) * (i + 0.5) / n2, p = P(D - 0.42, 0, z), k = S.f / z, q = (i + toh) % 4; oval(c, "rgba(20,10,6,.3)", p[0], p[1], k * 0.34, k * 0.06); if (q === 0) { c.fillStyle = yatay(c, p[0] - k * 0.26, p[0] + k * 0.26, "#d8b078", "#8a5c30"); c.beginPath(); c.moveTo(p[0] - k * 0.2, p[1]); c.lineTo(p[0] - k * 0.28, p[1] - k * 0.34); c.lineTo(p[0] + k * 0.28, p[1] - k * 0.34); c.lineTo(p[0] + k * 0.2, p[1]); c.fill(); for (let j = 0; j < 9; j++) oval(c, ["#c23a2a", "#d8942e", "#7a8a34"][toh % 3], p[0] + (rs(j + i) - 0.5) * k * 0.44, p[1] - k * (0.34 + rs(j * 3) * 0.08), k * 0.07); } else if (q === 1) { c.fillStyle = yatay(c, p[0] - k * 0.2, p[0] + k * 0.2, "#d08a50", "#7e4420"); c.beginPath(); c.moveTo(p[0] - k * 0.1, p[1]); c.quadraticCurveTo(p[0] - k * 0.32, p[1] - k * 0.34, p[0] - k * 0.09, p[1] - k * 0.6); c.lineTo(p[0] + k * 0.09, p[1] - k * 0.6); c.quadraticCurveTo(p[0] + k * 0.32, p[1] - k * 0.34, p[0] + k * 0.1, p[1]); c.fill(); oval(c, "#4a2412", p[0], p[1] - k * 0.6, k * 0.09, k * 0.025); } else if (q === 2) { c.fillStyle = yatay(c, p[0] - k * 0.26, p[0] + k * 0.26, "#e0cfa6", "#9c855a"); c.beginPath(); c.moveTo(p[0] - k * 0.24, p[1]); c.quadraticCurveTo(p[0] - k * 0.32, p[1] - k * 0.3, p[0] - k * 0.22, p[1] - k * 0.46); c.lineTo(p[0] + k * 0.22, p[1] - k * 0.46); c.quadraticCurveTo(p[0] + k * 0.32, p[1] - k * 0.3, p[0] + k * 0.24, p[1]); c.fill(); oval(c, ["#e8d8a0", "#b0703a", "#6a4a2a"][i % 3], p[0], p[1] - k * 0.46, k * 0.22, k * 0.07); } }
}
function kepenk(c, y, z0, z1) {   // gece: inmiş ahşap kepenk, demir sürgü
  const P = (X, Y, Z) => goz(S, y * X, Y, Z), D = S.D - 0.03; cokgen(c, "#5e4028", [P(D, 2.5, z0), P(D, 2.5, z1), P(D, 0.1, z1), P(D, 0.1, z0)]); const n = Math.round((z1 - z0) / 0.32); for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; cizgi(c, "rgba(20,10,6,.55)", 0.03 * S.f / z, P(D, 2.5, z), P(D, 0.1, z)); } for (const v of [0.6, 1.9]) cizgi(c, "#2e2622", 0.07 * S.f / z0, P(D, v, z0), P(D, v, z1));
}
// iki ev arasında bahçe duvarı: üstü kiremit harpuştalı, ortasında mahalle çeşmesi, arkasında ağaç
function bahce(c, z0, z1, kar) {
  const D = S.D, p = goz(S, D + 3.4, 0, 30); agac(c, p[0] - 10, p[1] + 4, 255, kar ? "kis" : "", 4); const s = goz(S, D + 6, 0, 33); selvi(c, s[0], s[1], 230, kar ? "kis" : "", 2); const a = goz(S, D, 0, z0), b = goz(S, D, 2.7, z0), p2 = goz(S, D, 0, z1), q2 = goz(S, D, 2.7, z1);
  yanYuz(c, [a[0], b[1], a[1]], [p2[0], q2[1], p2[1]], 300, 96, (g, E, B) => { tasDuvar(g, 0, 0, E, B, "#a89c86", 14, 7); mermer(g, 60, 8, 96, B - 8, "#e4dccb", 1, 2); g.fillStyle = "#cfc4ae"; kemerYol(g, 72, 144, 18, 44, B - 20); g.fill(); kemerTas(g, 72, 144, 18, 44, 6, 11); kut(g, "#1f4a78", 80, 40, 56, 9); kut(g, "#c9a24a", 106, 58, 5, 6); kut(g, "rgba(190,224,236,.8)", 107, 62, 2.4, 16); kut(g, "#d8cdb8", 66, B - 22, 84, 14); kut(g, "#5f8794", 70, B - 21, 76, 5); kut(g, "rgba(30,18,40,.24)", 0, 0, E, B); });
  const e0 = goz(S, D - 0.25, 2.95, z0 - 0.1), e1 = goz(S, D - 0.25, 2.95, z1), e2 = goz(S, D - 0.25, 2.68, z1), e3 = goz(S, D - 0.25, 2.68, z0 - 0.1); cokgen(c, kar ? "#eef2f6" : "#8f4c34", [e0, e1, e2, e3]);
}
// sebil: köşede tunç parmaklıklı, geniş saçaklı su dağıtma yeri
function sebil(c, y, z0, z1, kar) {
  const D = S.D + 0.4, P = (X, Y, Z) => goz(S, y * X, Y, Z), a = P(D, 0, z0), b = P(D, 3.6, z0), p = P(D, 0, z1), q = P(D, 3.6, z1); yanYuz(c, [a[0], b[1], a[1]], [p[0], q[1], p[1]], 200, 220, (g, E, B) => { mermer(g, 0, 0, E, B, "#e6decd", 1.6, 3); for (const X of [8, 104]) { g.fillStyle = "#1c1412"; kemerYol(g, X + 6, X + 82, 34, 70, 150); g.fill(); kemerTas(g, X + 6, X + 82, 34, 70, 9, 13, "#efe6d2", "#a8604a"); g.strokeStyle = "#b8923e"; g.lineWidth = 1.6; g.beginPath(); for (let i = 1; i < 9; i++) { g.moveTo(X + 6 + i * 8.4, 44); g.lineTo(X + 6 + i * 8.4, 150); } for (const v of [74, 98, 122]) { g.moveTo(X + 6, v); g.lineTo(X + 82, v); } g.stroke(); kut(g, "#d6ccb8", X, 150, 88, 9); } kut(g, "#1f4a78", 6, 8, E - 12, 16); for (let i = 0; i < 12; i++) kut(g, "#e6c878", 14 + i * 15, 13, 8, 5); });
  const s0 = P(D, 3.6, z0), s1 = P(D, 3.6, z1), t1 = P(D - 1, 3.42, z1 + 0.3), t0 = P(D - 1, 3.42, z0 - 0.3); cokgen(c, "#3e2a1c", [s0, s1, t1, t0]); cokgen(c, kar ? "#f4f7fa" : "#7d8896", [t0, t1, [t1[0], t1[1] - 10], [t0[0], t0[1] - 18]]);
}
// gece ışıkları: yanan pencereler ve fenerler (canlı)
export function sokakIsik(c, t, d) {
  d.cam.forEach((q, i) => { if (rs(i * 7 + 3) > 0.34) return; const f = 0.86 + 0.14 * Math.sin(t * 3 + i * 1.7), x = (q[0][0] + q[1][0]) / 2, y = (q[0][1] + q[2][1]) / 2, h = Math.abs(q[2][1] - q[0][1]); cokgen(c, `rgba(255,196,102,${0.82 * f})`, q); isik(c, x, y, h * 1.8, "255,180,84", 0.24 * f); });
  d.fener.forEach(([x, y, k], i) => { const f = 0.88 + 0.12 * Math.sin(t * 8 + i * 2.1); isik(c, x, y, k * 2.6, "255,186,92", 0.42 * f); oval(c, `rgba(255,226,150,${f})`, x, y, k * 0.06, k * 0.1); });
}
