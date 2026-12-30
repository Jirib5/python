// kislanefer.js (2.71): kışla avlusunun adamları. Davulcu, tüfekçiler, teberli nefer, ocağın aşçısı ve bölüğün çorbacısı; her biri yerinin uzaklığı kadar boylu.
// nefer(c, i, o): o { t, kot, kalk (0–1 tüfek havada), a (ateşlemeden bu yana sn), dav (davul çalınıyor), afi (çorba içiliyor), bas (börksüz), yer (başka yerde duran nefer: NEF alanları) } · NEF: yerleri (kislaan.js de kullanır)
import { person } from "./life.js";
import { drawHand } from "./el.js";
import { tufek } from "./odalar.js";
import { oval, cokgen, cizgi, isik, yatay, koyu, rs } from "./mimari.js";
import { kos } from "./kislaart.js";
export const boy = y => (y - 143) / 1.65 * 1.76;
export const NEF = [
  { x: 27, y: 246, is: "davul", dir: 1, robe: "#2a4a7a", sash: "#e8c050", skin: "#d29a70", biyik: "#2a1a10" },
  { x: 91, y: 223, is: "yer", dir: 1, robe: "#8a2430", sash: "#e8c050", skin: "#c98f66", biyik: "#241610", gen: 1.05 },
  { x: 128, y: 219, is: "omuz", dir: 1, robe: "#2f6248", sash: "#c8a04a", skin: "#dfac86", biyik: "#8a8078", brow: "#8a8078" },
  { x: 163, y: 215, is: "teber", dir: 1, robe: "#6a4a2c", sash: "#a8323c", skin: "#b97e56", biyik: "#1a100c" },
  { x: 268, y: 251, is: "asci", dir: -1, robe: "#e2d6ba", sash: "#a8323c", skin: "#d8a47a", biyik: "#3a2416" },
  { x: 308, y: 217, is: "on", dir: -1, robe: "#4a3a6a", sash: "#e8c050", skin: "#e2b48e", biyik: "", gen: 0.95 },
  { x: 343, y: 221, is: "omuz", dir: -1, robe: "#8a4a22", sash: "#3a5a7a", skin: "#c08a60", biyik: "#2a1a10", gen: 1.04 },
  { x: 380, y: 226, is: "corbaci", dir: -1, robe: "#9a2230", sash: "#e8d8a0", skin: "#cf9a72", trim: "#e6bd5a" },
].map(q => ({ ...q, s: boy(q.y) }));
// tüfeğin duruşu (kişinin boyu 1): dipçik, namlu ağzı, iki elin namlu üstündeki yeri (yakın, uzak)
const POZ = { yer: [[0.215, -0.004], [0.178, -0.87], 0.7, null], omuz: [[0.078, -0.45], [0.232, -1.27], 0.07, null], on: [[0.03, 0], [0.012, -0.84], 0.77, 0.68], ates: [[0.02, -0.7], [0.45, -1.45], 0.42, 0.1] };
const ara = (a, b, k) => a + (b - a) * k, ar2 = (p, q, k) => [ara(p[0], q[0], k), ara(p[1], q[1], k)];
const canak = (c, x, y, s) => { c.fillStyle = yatay(c, x - s * 0.06, x + s * 0.06, "#d8a868", "#8a5a2c"); c.beginPath(); c.moveTo(x - s * 0.062, y - s * 0.03); c.quadraticCurveTo(x - s * 0.05, y + s * 0.022, x, y + s * 0.024); c.quadraticCurveTo(x + s * 0.05, y + s * 0.022, x + s * 0.062, y - s * 0.03); c.fill(); oval(c, "#f0d9a0", x, y - s * 0.03, s * 0.062, s * 0.015); };
export function nefer(c, i, o) {
  const N = o.yer ? { ...NEF[i], ...o.yer } : NEF[i], { x, y, s, is } = N, t = o.t + i * 1.7, k = o.kalk || 0, G = { hat: o.bas ? "takke" : "bork", hatColor: o.bas ? "#efe6d0" : undefined, robe: N.robe, sash: N.sash, skin: N.skin, beard: null, biyik: N.biyik, brow: N.brow, gen: N.gen, trim: N.trim, inner: "#efe3c8", dir: N.dir, t, seed: i + 3, kal: 1, sade: true, salvar: ["#4a4a5a", "#5a4632", "#3a4a5a"][i % 3] };
  const yz = (q, hx, hy, a = 0.1, sd = 1) => drawHand(c, hx * s, hy * s, a, s * 0.1, "fist", { skin: q ? N.skin : koyu(N.skin, 0.08), side: sd }), ic = f => { c.save(); c.translate(x, y); c.scale(N.dir, 1); c.lineCap = c.lineJoin = "round"; f(); c.restore(); };
  const yavas = k || o.afi || o.dav ? undefined : "kl" + i + (o.bas ? "b" : "") + (o.kot ? "k" : "");
  if (is === "davul") {   // iki tokmakla vurur
    const v = q => o.dav ? Math.abs(Math.sin(o.now / 105 + q)) : o.kedi ? 1.25 : 0.24 + 0.05 * Math.sin(t * 1.2 + q), a = v(0), b = v(1.5), A = [0.185, -0.6 - a * 0.13], D = [0.045, -0.585 - b * 0.13]; person(c, x, y, s, { ...G, armTo: A, backTo: D, act: "stand", yav: yavas });
    const [X, T] = kos(c, 57, 252, 66, o.dav ? 1 - Math.min(a, b) : 0); ic(() => { for (const [h, q, u, z] of [[D, b, -7, 0], [A, a, 8, 1]]) { const px = (X + u - x) / s, py = (T - y) / s - q * 0.09 - 0.006; cizgi(c, "#4a2a14", s * 0.017, [h[0] * s - (px - h[0]) * s * 0.2, h[1] * s - (py - h[1]) * s * 0.2], [px * s, py * s]); oval(c, "#e8dcc0", px * s, py * s, s * 0.02, s * 0.017); yz(z, h[0], h[1], 0.5); } }); return;
  }
  if (is === "asci") { const h = o.kepce, r = 0.315; let q = h && [(h[0] - x) * N.dir / s, (h[1] - y) / s]; if (q && Math.hypot(q[0] - 0.112, q[1] + 0.755) > r) q = null; person(c, x, y, s, { ...G, hat: "kulah", hatColor: "#ece2c8", kilik: "onluk", armTo: q || [0.1, -0.49], backTo: [-0.105, -0.47], act: "stand", expr: o.kot ? "endiseli" : undefined }); if (q) o.tut = [x + q[0] * s * N.dir, y + q[1] * s, N.skin, s]; return; }
  if (is === "corbaci") { person(c, x, y, s, { ...G, trim: N.trim, plume: "#f4f0e6", beard: "#3a2416", beardLen: 0.5, biyik: "", rank: "aga", des: "bulut", kemer: true, asa: true, asaR: "#5a3418", armTo: [0.2, -0.52], backTo: o.afi ? [-0.2, -0.82 - 0.03 * Math.sin(t * 5)] : [-0.1, -0.49], act: "stand", say: o.afi || undefined, talk: 1, expr: o.kot ? "endiseli" : undefined, yav: yavas }); return; }
  if (is === "teber") { person(c, x, y, s, { ...G, teber: 1, armTo: [0.19, -0.55], backTo: o.afi ? [-0.2, -0.8 - 0.04 * Math.sin(t * 5 + i)] : o.kot ? [0.02, -0.56] : null, act: o.kot || o.afi ? "talk" : "stand", say: o.kot ? Math.sin(t * 1.3) > 0 : o.afi || undefined, yav: yavas }); if (o.afi) ic(() => canak(c, -0.2 * s, (-0.84 - 0.04 * Math.sin(t * 5 + i)) * s, s)); return; }
  const P = POZ[o.kot && is === "omuz" ? "yer" : is], Q = POZ.ates, a = ar2(P[0], Q[0], k), b = ar2(P[1], Q[1], k), u = ara(P[2], Q[2], k), el1 = ar2(a, b, u), cift = P[3] != null || k > 0.4, w = P[3] != null ? ara(P[3], Q[3], k) : Q[3], sal = Math.sin(t * 1.9);
  const el2 = o.afi ? [-0.2, -0.8 - 0.04 * Math.abs(Math.sin(t * 3))] : k > 0.4 || !o.kot && cift ? ar2(a, b, w) : o.kot ? [-0.17 - 0.05 * sal, -0.6 - 0.07 * sal] : null;
  person(c, x, y, s, { ...G, armTo: el1, backTo: el2, act: o.kot || o.afi ? "talk" : "stand", say: o.kot ? Math.sin(t * 1.1 + (i % 2) * 3) > 0 : o.afi || undefined, expr: o.kot ? "ofkeli" : o.afi ? "mutlu" : undefined, yav: yavas });
  ic(() => {
    tufek(c, a[0] * s, a[1] * s, b[0] * s, b[1] * s, s * 0.0125); const n = Math.atan2(b[1] - a[1], b[0] - a[0]); yz(1, el1[0], el1[1], n + Math.PI / 2); if (el2 && !o.afi && (k > 0.4 || P[3] != null && !o.kot)) yz(0, el2[0], el2[1], n + Math.PI / 2, -1); if (o.afi) canak(c, el2[0] * s, (el2[1] - 0.04) * s, s);
    const q = o.a; if (q > 0 && q < 0.13) { const X = b[0] * s, Y = b[1] * s; isik(c, X, Y, s * 0.42, "255,206,110", 0.95); cokgen(c, "#fff0b0", [[X - 2, Y + 1], [X + s * 0.05, Y - s * 0.2], [X + s * 0.07, Y - s * 0.08], [X + s * 0.17, Y - s * 0.14], [X + 2, Y + 2]]); oval(c, "rgba(255,226,140,.9)", a[0] * s + s * 0.08, a[1] * s - s * 0.13, s * 0.035); }
    if (q > 0.04 && q < 2.4) { const v = q / 2.4; for (let j = 0; j < 8; j++) { const r = rs(j * 5 + i), e = 1 - Math.pow(1 - v, 3), X = b[0] * s + e * s * (0.16 + r * 0.4) + v * s * 0.2, Y = b[1] * s - e * s * (0.2 + rs(j * 7 + i) * 0.3) - v * s * 0.12, R = s * (0.05 + e * 0.15 * (0.6 + r)); const g = c.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(240,236,228,${0.5 * (1 - v)})`); g.addColorStop(1, "rgba(240,236,228,0)"); c.fillStyle = g; c.fillRect(X - R, Y - R, R * 2, R * 2); } }
  });
}
