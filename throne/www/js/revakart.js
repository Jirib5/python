// revakart.js (2.71): Divan Avlusu'na bakan mermer revak. "Kiminle konuşacaksın?" ekranında altı adam burada bekler; her birinin arkasında kendi kemeri durur.
// revakDur(c, w, h, o): o.orta kemerlerin orta yerleri (0–1) · o.en kemer aralığı (0–1) · o.ayak arkadakilerin bastığı y · o.m orada bir metrenin boyu · o.basamak: önde alçak avlu varsa [üst y, alt y] · o.mv "" | "kis" | "guz"
import { kut, oval, cokgen, cizgi, dusey, yatay, kirp, koyu, acik, kat, rs, gok, selvi, agac, tasDuvar, tahta, mermer, kemerYol, kemerTas, sutun, kubbe, minare, tasYer, yerYuz, karSer } from "./mimari.js";

// karşı kanat: kurşun kubbeli revak, matbahın bacaları, arkada Adalet Kulesi
function karsi(c, w, y, m, kar) {
  const n = Math.ceil(w / (m * 3.6)) + 1, e = m * 3.6, x0 = w / 2 - n * e / 2, h = m * 4.4;
  for (let i = 0; i < 7; i++) { const x = w * (0.62 + i * 0.062), t = y - h - m * 3.6; cokgen(c, yatay(c, x - m * 1.5, x + m * 1.5, "#cdbf9f", [0.35, "#f1e6cb"], [1, "#a8946e"]), [[x - m * 1.5, y - h], [x - m * 0.8, t + m], [x + m * 0.8, t + m], [x + m * 1.5, y - h]]); kubbe(c, x, t + m, m * 0.9, { kar, alem: false, y: 0.7 }); kut(c, "#d9cba9", x - m * 0.42, t - m * 0.7, m * 0.84, m * 1.2); kut(c, "#5a4a3c", x - m * 0.3, t - m * 0.62, m * 0.6, m * 0.3); }
  { const x = w * 0.27, W = m * 2.6, H = m * 15; kut(c, yatay(c, x - W, x + W, "#cbbb98", [0.32, "#f2e7cc"], [1, "#a08c66"]), x - W, y - H * 0.66, W * 2, H * 0.66); tasDuvar(c, x - W, y - H * 0.66, W * 2, H * 0.36, "#dfd0ae", m * 0.7, 3); kut(c, "#b8a47c", x - W * 1.12, y - H * 0.68, W * 2.24, m * 0.5); for (const k of [-0.6, 0, 0.6]) { c.fillStyle = "#3a2f36"; kemerYol(c, x + W * k - m * 0.5, x + W * k + m * 0.5, y - H * 0.6, y - H * 0.55, y - H * 0.47); c.fill(); }
    cokgen(c, kar ? "#f1f4f8" : yatay(c, x - W, x + W, "#5f6b79", [0.3, "#a9b4c0"], [1, "#4a5461"]), [[x - W * 1.16, y - H * 0.68], [x + W * 1.16, y - H * 0.68], [x, y - H * 1.02]]); cizgi(c, "#d8ac48", m * 0.14, [x, y - H * 1.02], [x, y - H * 1.09]); }
  tasDuvar(c, 0, y - h, w, h, "#e2d4b2", m * 0.62, 6); for (let i = 0; i < n; i++) { const a = x0 + i * e + m * 0.24, b = a + e - m * 0.48; c.fillStyle = dusey(c, y - h * 0.8, y, "#4a3530", "#6e5344"); kemerYol(c, a, b, y - h * 0.82, y - h * 0.5, y); c.fill(); kemerTas(c, a, b, y - h * 0.82, y - h * 0.5, m * 0.3, 9, "#efe4cc", "#b06a56"); kut(c, "#ece2cc", x0 + i * e - m * 0.2, y - h * 0.52, m * 0.4, h * 0.52); }
  kut(c, "#b7a47c", 0, y - h - m * 0.3, w, m * 0.36); for (let i = 0; i < n; i++) kubbe(c, x0 + (i + 0.5) * e, y - h - m * 0.28, m * 1.5, { kar, y: 0.62, ince: 3, al: 0.2 });
}

// ceylan: s sırt yüksekliği (piksel); ince bacak, açık karın, geriye kıvrık boynuz
export function ceylan(c, x, y, s, d = 1) {
  const r = "#bf8a4e", k = "#8f6030"; c.save(); c.translate(x, y); c.scale(d * s, s); c.lineCap = c.lineJoin = "round"; oval(c, "rgba(26,46,18,.32)", 0, 0, 0.62, 0.08);
  const bacak = (X, b, uz, r1) => { c.fillStyle = r1; c.beginPath(); c.moveTo(X - 0.075, -0.62); c.quadraticCurveTo(X + b - 0.05, -0.42, X + b - 0.022, -0.3); c.lineTo(X + uz - 0.02, -0.03); c.lineTo(X + uz + 0.035, -0.0); c.lineTo(X + uz + 0.02, -0.04); c.lineTo(X + b + 0.024, -0.3); c.quadraticCurveTo(X + b + 0.06, -0.44, X + 0.085, -0.62); c.fill(); c.fillStyle = "#2c1a10"; c.fillRect(X + uz - 0.025, -0.03, 0.062, 0.03); };
  bacak(-0.3, -0.05, 0.0, k); bacak(0.3, 0.02, 0.05, k); bacak(-0.38, -0.05, -0.02, r); bacak(0.36, 0.0, 0.01, r);
  c.fillStyle = r; c.beginPath(); c.moveTo(-0.52, -0.78); c.bezierCurveTo(-0.42, -0.98, -0.1, -0.94, 0.22, -0.96); c.bezierCurveTo(0.34, -0.98, 0.4, -1.12, 0.44, -1.32); c.lineTo(0.58, -1.32); c.bezierCurveTo(0.58, -1.08, 0.56, -0.8, 0.46, -0.66); c.bezierCurveTo(0.2, -0.52, -0.16, -0.54, -0.42, -0.58); c.bezierCurveTo(-0.52, -0.62, -0.56, -0.7, -0.52, -0.78); c.fill();
  c.fillStyle = "#f0e4cc"; c.beginPath(); c.moveTo(-0.36, -0.6); c.quadraticCurveTo(0.02, -0.66, 0.42, -0.68); c.quadraticCurveTo(0.2, -0.5, -0.16, -0.53); c.quadraticCurveTo(-0.3, -0.54, -0.36, -0.6); c.fill(); cizgi(c, "#5e3c1e", 0.035, [-0.34, -0.66], [0.02, -0.7], [0.38, -0.72]);
  c.fillStyle = r; c.beginPath(); c.moveTo(0.42, -1.36); c.quadraticCurveTo(0.5, -1.5, 0.62, -1.44); c.quadraticCurveTo(0.76, -1.38, 0.82, -1.28); c.quadraticCurveTo(0.8, -1.22, 0.68, -1.24); c.quadraticCurveTo(0.52, -1.22, 0.44, -1.26); c.fill(); oval(c, "#f0e4cc", 0.72, -1.27, 0.07, 0.025, 0.3); oval(c, "#1c100a", 0.6, -1.38, 0.022, 0.024); oval(c, "#1c100a", 0.81, -1.29, 0.018, 0.018); oval(c, k, 0.42, -1.46, 0.035, 0.1, -0.7);
  c.strokeStyle = "#3a281a"; c.lineWidth = 0.04; c.beginPath(); c.moveTo(0.52, -1.46); c.bezierCurveTo(0.5, -1.62, 0.38, -1.68, 0.42, -1.82); c.moveTo(0.56, -1.46); c.bezierCurveTo(0.56, -1.62, 0.46, -1.7, 0.5, -1.84); c.stroke(); cizgi(c, "#2c1a10", 0.04, [-0.53, -0.76], [-0.57, -0.62]); c.restore();
}
export function revakDur(c, w, h, o) {
  const kar = o.mv === "kis", m = o.m, ay = o.ayak, hz = ay - 1.62 * m, D = 1.62, yer = z => hz + (ay - hz) / z, X = o.orta.map(v => v * w), e = o.en * w, zy = yer(D), k = m / D, kol = [X[0] - e / 2, ...X.map(x => x + e / 2)], r = Math.max(3, k * 0.13);
  const ye = zy + 1.62 * k * 0, uz = hz - (1.98 - 1.62) * k, tepe = uz - Math.min(e * 0.52, k * 1.15), ust = tepe - k * 0.62, f = m * 0.108;   // f: karşı kanatta bir metre
  // ---- avlu
  gok(c, w, hz + 4, o.mv, { bulut: 5, toh: 2 }); const ky = hz + 1.9 * f;
  karsi(c, w, ky, f, kar);
  kut(c, dusey(c, ky, zy, kar ? "#dfe6ec" : o.mv === "guz" ? "#a8a05a" : "#9db36a", kar ? "#f3f6f8" : o.mv === "guz" ? "#8a7f3f" : "#6f9247"), 0, ky, w, zy - ky + 2);
  for (let i = 0; i < 240; i++) { const v = rs(i * 3) ** 1.6, y = ky + (zy - ky) * v, q = 0.6 + v * 2.4; oval(c, kar ? "rgba(150,170,196,.16)" : i % 3 ? "rgba(38,66,26,.2)" : "rgba(226,236,150,.2)", rs(i * 7) * w, y, q * 3.4, q * 0.6); }
  { const g = kar ? "#d3d8dc" : "#d9c9a4", p = (u, y) => [w / 2 + u * (y - hz + f * 2) * 1.0, y]; cokgen(c, g, [p(-0.55, ky), p(0.55, ky), p(0.55, zy), p(-0.55, zy)]); for (let i = 0; i < 9; i++) { const y = ky + (zy - ky) * (i / 9) ** 1.7; cizgi(c, "rgba(90,66,44,.24)", 0.5 + i * 0.1, p(-0.55, y), p(0.55, y)); } for (const u of [-0.28, 0, 0.28]) cizgi(c, "rgba(90,66,44,.2)", 0.7, p(u, ky), p(u, zy)); }
  const A = [[0.045, 5.2, 0], [0.13, 6.6, 1], [0.215, 4.4, 0], [0.36, 7.4, 0], [0.42, 5.4, 0], [0.585, 5.8, 0], [0.655, 7.2, 0], [0.79, 4.8, 0], [0.87, 6.4, 1], [0.955, 5.6, 0]]; for (const [u, b, cin] of A) { const y = ky + (zy - ky) * (0.12 + rs(u * 99) * 0.3), g = (y - hz) / 1.62; oval(c, kar ? "rgba(96,116,146,.3)" : "rgba(26,46,18,.36)", u * w + g * 0.8, y, g * 1.5, g * 0.24); (cin ? agac : selvi)(c, u * w, y + 1, b * g * (cin ? 0.9 : 1), o.mv, Math.round(u * 40)); }
  // avlunun ceylanları (sarayda serbest gezerlerdi)
  if (!kar) for (const [u, v, d] of [[0.3, 0.5, 1], [0.72, 0.62, -1]]) { const y = ky + (zy - ky) * v; ceylan(c, u * w, y, (y - hz) / 1.62 * 0.78, d); }
  // ---- revağın döşemesi: mermer levhalar, kemerlerden içeri vuran ışık
  const alt = o.basamak ? o.basamak[0] : h, tas = kar ? "#cfc9c4" : "#d9cbb0"; kut(c, koyu(tas, 0.34), 0, zy - k * 0.07, w, k * 0.1); tasYer(c, w, zy, alt, hz, tas, { sira: o.basamak ? 4 : 6, en: m * 1.25 });
  for (let i = 0; i < X.length; i++) { const a = kol[i] + r * 1.5, b = kol[i + 1] - r * 1.5, y1 = Math.min(alt, yer(0.86)), q = (y1 - hz) / (zy - hz), P = x => w / 2 + (x - w / 2) * q + (y1 - zy) * 0.24; const g = dusey(c, zy, y1, kar ? "rgba(236,242,250,.5)" : "rgba(255,240,196,.62)", kar ? "rgba(236,242,250,.0)" : "rgba(255,238,190,0)"); cokgen(c, g, [[a, zy], [b, zy], [P(b), y1], [P(a), y1]]); }
  // ---- basamaklar ve önde alçak avlu
  if (o.basamak) { const [y0, y1] = o.basamak, n = 3, bs = (y1 - y0) / n; for (let i = 0; i < n; i++) { const y = y0 + i * bs; mermer(c, 0, y, w, bs * 0.42, kar ? "#e9eaea" : "#efe6d2", 1, i + 3); kut(c, dusey(c, y + bs * 0.42, y + bs, "#b5a88e", "#8e806a"), 0, y + bs * 0.42, w, bs * 0.6); cizgi(c, "rgba(40,22,14,.4)", 1, [0, y + bs * 0.44], [w, y + bs * 0.44]); for (let j = 0; j < 6; j++) cizgi(c, "rgba(60,40,28,.26)", 0.8, [w * (j + 0.3 + (i % 2) * 0.4) / 6, y + bs * 0.44], [w * (j + 0.3 + (i % 2) * 0.4) / 6, y + bs]); }
    tasYer(c, w, y1, h, y1 - (h - y1) * 0.9, kar ? "#c9c8c6" : "#c4b494", { sira: 7, en: w * 0.24 }); kut(c, dusey(c, y1, y1 + h * 0.03, "rgba(30,14,10,.42)", "rgba(30,14,10,0)"), 0, y1, w, h * 0.03); }
  // ---- tavan: boyalı ahşap, bize doğru gelir
  if (ust > 2) { const Y = 0, q = (hz - Y) / (hz - ust), G = w * 0.5 * q; kut(c, "#3a1c18", 0, 0, w, ust + 1); yerYuz(c, [ust, 0, w], [Y, w / 2 - G, w / 2 + G], 700, 160, (g, E, B) => { tahta(g, 0, 0, E, B, "#6a2f24", 18, { toh: 4 }); for (let i = 0; i <= 14; i++) { kut(g, "#8a5a2c", i * E / 14 - 4, 0, 8, B); kut(g, "#c79a4a", i * E / 14 - 1, 0, 2, B); } for (let j = 0; j <= 3; j++) kut(g, "#9a6a34", 0, j * B / 3 - 3, E, 6); for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) { const x = (i + 0.5) * E / 14, y = (j + 0.5) * B / 3; for (let a = 0; a < 8; a++) oval(g, "#d8b060", x + Math.cos(a * 0.785) * 10, y + Math.sin(a * 0.785) * 10, 3.4, 2, a * 0.785); oval(g, "#2f6a72", x, y, 5); } }); kut(c, dusey(c, 0, ust, "rgba(20,8,8,.62)", "rgba(20,8,8,.16)"), 0, 0, w, ust); }
  // ---- kemerler ve sütunlar
  const du = Math.max(-2, ust); c.save(); c.beginPath(); c.rect(-4, du, w + 8, uz - du); for (let i = 0; i < X.length; i++) kemerYol(c, kol[i] + r * 1.1, kol[i + 1] - r * 1.1, tepe, uz, uz + 0.01, true); c.clip("evenodd"); tasDuvar(c, -4, du, w + 8, uz - du + 1, "#d8c7a4", k * 0.34, 9); kut(c, dusey(c, du, uz, "rgba(46,20,26,.42)", "rgba(46,20,26,.16)"), -4, du, w + 8, uz - du); c.restore();
  for (let i = 0; i < X.length; i++) kemerTas(c, kol[i] + r * 1.1, kol[i + 1] - r * 1.1, tepe, uz, k * 0.2, 15, "#eadfc6", "#a34d3e");
  for (let i = 0; i < X.length; i++) for (const s of [0]) { const x = kol[i + 1], q = k * 0.15; if (x > w - q || tepe - q < 2) continue; oval(c, "#8a5a2c", x, tepe + k * 0.06, q * 1.08); oval(c, "#2f5f78", x, tepe + k * 0.06, q); for (let a = 0; a < 6; a++) oval(c, "#e8d8a8", x + Math.cos(a * 1.047) * q * 0.56, tepe + k * 0.06 + Math.sin(a * 1.047) * q * 0.56, q * 0.22, q * 0.13, a * 1.047); oval(c, "#a8323c", x, tepe + k * 0.06, q * 0.2); }
  cizgi(c, "#3a2c28", Math.max(1, k * 0.035), [0, uz + r * 0.3], [w, uz + r * 0.3]);   // demir gergi
  if (ust > 2) { kut(c, "#4a261c", 0, ust - k * 0.05, w, k * 0.1); kut(c, "#c79a4a", 0, ust + k * 0.03, w, Math.max(1, k * 0.02)); }
  kol.forEach((x, i) => { oval(c, "rgba(28,14,12,.34)", x + r * 1.6, zy + r * 0.4, r * 3.4, r * 0.7); sutun(c, x, uz - r * 0.2, zy + r * 0.5, r, { renk: i % 2 ? "#8fa694" : "#e2d8c4" }); });
  if (kar) for (let i = 0; i < X.length; i++) karSer(c, kol[i] + r * 2, zy, kol[i + 1] - kol[i] - r * 4, k * 0.05, i + 2);
  // revağın içi gölgeli; yazıların altı koyulaşır
  kut(c, dusey(c, 0, h * 0.26, "rgba(28,8,14,.62)", "rgba(28,8,14,0)"), 0, 0, w, h * 0.26);
}
