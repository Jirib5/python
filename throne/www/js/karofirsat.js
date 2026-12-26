// Fırsat kutularının resimleri (2.68): Galata'dan uçuş, sisteki Kara Kadırga, sur altındaki lağım, Edirne'de sürek avı. Ölçü 240 × 130 (karo.js).
import { person, flicker } from "./life.js";
import { castle, house, mosque, tree } from "./zengin.js";
import { atli } from "./valisayfa.js";

const TAU = Math.PI * 2;
const O = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const R = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const P = (c, r, L, k) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = r; c.fill(); if (k) { c.strokeStyle = k; c.lineWidth = 1; c.stroke(); } };
const C = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const gd = (c, y0, y1, ...L) => { const g = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => g.addColorStop(i / (L.length - 1), r)); return g; };
const isik = (c, x, y, r, a, k = "255,196,96") => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const dalga = (c, y0, t, a) => { for (let r = 0; r < 3; r++) { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 1.3; c.beginPath(); for (let x = -10; x <= 250; x += 6) c.lineTo(x, y0 + r * 9 + Math.sin(x / 11 + t * 1.8 + r) * 1.6); c.stroke(); } };
const kanatCiz = (c, f, on) => { c.fillStyle = on ? "#a8743c" : "#7a4e26"; c.strokeStyle = "#4a2c14"; c.lineWidth = 1; c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(4, -26 - f, -14, -38 - f * 1.4); for (let i = 0; i <= 5; i++) { const k = i / 5, x = -30 + k * 20, y = -36 - f * 1.3 + k * (38 + f * 1.3); c.lineTo(x, y); c.lineTo(x + 3, y + 3); } c.closePath(); c.fill(); c.stroke(); if (on) for (let i = 1; i < 5; i++) C(c, "#5a3618", 0.8, [[4 - i, -3 * i], [-25 + i * 3.4, -30 - f + i * 7]]); };
const geyik = (c, x, y, s, t) => { c.save(); c.translate(x, y - Math.abs(Math.sin(t * 7)) * 3); c.scale(s, s); const a = Math.sin(t * 7) * 5, k = "#8a5630", g = "#6a3e20"; for (const [q, z, r] of [[-9, a, g], [7, -a, g], [-7, -a, k], [9, a, k]]) C(c, r, 2, [[q, -14], [q + z * 0.4, -7], [q + z, 0]]); O(c, k, 0, -18, 12, 5.4, -0.06); O(c, "#c89a68", 0, -15, 8, 2.4); O(c, "#f0e2c8", -11.6, -19, 2, 2.4); C(c, k, 5, [[9, -20], [14, -30]]); O(c, k, 17, -32, 5, 2.6, 0.25); O(c, "#2a1810", 21.4, -30.8, 1); O(c, "#1c100a", 16.6, -33, 0.8); P(c, k, [[13, -33], [10, -37], [15, -35]]); for (const d of [0, 2.6]) { C(c, "#e6d3ac", 1.3, [[14 + d, -34], [11 + d, -41], [14 + d, -48]]); C(c, "#e6d3ac", 1.1, [[11.4 + d, -40], [7 + d, -43]]); C(c, "#e6d3ac", 1.1, [[12.4 + d, -44], [17 + d, -46]]); } c.restore(); };

// korsanın Kara Kadırgası: kara gövde, yırtık kara yelken, fener
const karaGemi = (c, x, y, t) => {
  c.save(); c.translate(x, y + Math.sin(t * 1.1) * 1.4); c.rotate(Math.sin(t * 0.9) * 0.025); for (let i = 0; i < 9; i++) C(c, "#6a625c", 1.2, [[-28 + i * 7, 2], [-35 + i * 7 + Math.sin(t * 2.4) * 4, 13]]);
  C(c, "#2e241e", 2.4, [[2, 0], [2, -52]]); C(c, "#2e241e", 1.8, [[-26, -62], [36, -16]]); P(c, "#241c22", [[-26, -62], [36, -16], [20, -9], [15, -13], [4, -7], [-3, -12], [-12, -7], [-22, -34]], "#5a4c56"); C(c, "#4a3e48", 1, [[-14, -52], [-9, -10]]); C(c, "#4a3e48", 1, [[4, -40], [8, -9]]);
  P(c, "#17110f", [[-48, -6], [-42, 7], [-28, 11], [32, 11], [46, 5], [66, -4], [42, -3], [-30, -1]], "#4a3a30"); P(c, "#2a1c1a", [[-52, -8], [-49, -23], [-36, -22], [-31, -2]], "#6a5040"); P(c, "#3a3038", [[2, -52], [-14, -49 + Math.sin(t * 5) * 1.5], [-10, -46], [-15, -43 + Math.sin(t * 5) * 1.5], [2, -44]]); O(c, "#ff9a4a", -53, -16, 2.2, 3); isik(c, -53, -16, 20, 0.6 * flicker(t), "255,140,70"); c.restore();
};

export const FIRSAT_KARO = {
  kanat(c, t) {
    R(c, gd(c, 0, 92, "#4a5a9c", "#d98a86", "#ffd08a"), 0, 0, 240, 130); isik(c, 178, 74, 62, 0.9, "255,244,200"); for (const [x, y] of [[96, 20], [206, 34]]) for (const [d, e, r] of [[-9, 1, 6], [0, -2, 9], [9, 1, 6]]) O(c, "rgba(255,234,216,.55)", x + d + Math.sin(t * 0.2) * 5, y + e, r, r * 0.55);
    c.globalAlpha = 0.55; mosque(c, 200, 86, 30, t); mosque(c, 150, 86, 20, t); c.globalAlpha = 1; R(c, gd(c, 84, 130, "#d89a78", "#5a6e9c", "#24406e"), 0, 85, 240, 45); dalga(c, 95, t, 0.25);
    P(c, "#7a4e40", [[0, 130], [0, 82], [56, 88], [84, 108], [90, 130]]); house(c, 52, 100, 20, 14, "#a03a2a"); R(c, "#d8bc96", 12, 36, 34, 74); R(c, "#b8977a", 12, 36, 9, 74); R(c, "#8a6a54", 9, 34, 40, 5); for (const y of [50, 70]) for (const x of [21, 35]) { O(c, "#4a2e2a", x, y, 3, 4); } R(c, "#e8cca4", 15, 22, 28, 12); P(c, "#6a7a94", [[10, 23], [29, 0], [48, 23]]);
    const x = 128 + Math.sin(t * 0.5) * 12, y = 52 + Math.sin(t * 0.9) * 6, f = Math.sin(t * 2.6) * 5; c.save(); c.translate(x, y); c.rotate(-0.08 + Math.sin(t * 0.9) * 0.06); c.save(); c.translate(-2, 0); c.scale(0.92, 0.92); kanatCiz(c, f, false); c.restore(); c.save(); c.translate(-23, 6); c.rotate(Math.PI * 0.44); person(c, 0, 0, 50, { act: "stand", robe: "#c22a2a", trim: "#ffd76a", hat: "sarik", dir: 1, t: t * 0.6 }); c.restore(); kanatCiz(c, f, true); c.restore();
  },
  dumen(c, t) {
    R(c, gd(c, 0, 90, "#0c1626", "#25384e", "#50647a"), 0, 0, 240, 130); O(c, "rgba(240,240,220,.85)", 192, 24, 10); isik(c, 192, 24, 44, 0.35, "230,236,240"); R(c, gd(c, 74, 130, "#2a4458", "#0a1824"), 0, 76, 240, 54);
    karaGemi(c, 172 + Math.sin(t * 0.3) * 6, 84, t); for (let i = 0; i < 5; i++) { const x = ((i * 70 + t * 7) % 330) - 45; O(c, "rgba(190,206,218,.20)", x, 72 + (i % 3) * 9, 58, 9); } dalga(c, 96, t, 0.16);
    R(c, "#4a2a16", 0, 112, 240, 18); R(c, "#6a3e20", 0, 110, 240, 4); C(c, "#8a5a2c", 5, [[70, 118], [98, 82]]); O(c, "#e3b84c", 99, 81, 3.4); person(c, 74, 124, 74, { act: "stand", robe: "#a8242e", trim: "#e3b84c", hat: "sarik", beard: "#4a2a18", dir: 1, t, armTo: [0.27, -0.5] }); C(c, "#3a2212", 2, [[28, 112], [28, 66]]); O(c, "#ffd070", 28, 70, 4.4, 6); isik(c, 28, 70, 46, 0.6 * flicker(t));
  },
  lagim(c, t) {
    R(c, gd(c, 0, 40, "#e8a868", "#f4d6a0"), 0, 0, 240, 42); castle(c, 186, 42, 40, t, false); R(c, gd(c, 38, 130, "#8a6438", "#5a3a1e", "#321c0e"), 0, 38, 240, 92); R(c, "#7a9048", 0, 37, 240, 4); for (let i = 0; i < 22; i++) O(c, i % 2 ? "rgba(30,14,6,.45)" : "rgba(200,160,110,.35)", (i * 53) % 240, 48 + (i * 37) % 76, 2 + i % 3, 1.6);
    c.fillStyle = "#1c0f08"; c.beginPath(); c.moveTo(-4, 116); c.lineTo(-4, 66); c.quadraticCurveTo(70, 56, 150, 66); c.quadraticCurveTo(166, 90, 152, 116); c.fill(); for (const x of [18, 66]) { R(c, "#7a5028", x, 64, 5, 52); R(c, "#7a5028", x + 28, 63, 5, 53); R(c, "#94663a", x - 4, 61, 42, 5); } R(c, "#3a2212", -4, 114, 158, 4);
    const u = (t * 1.1) % 1, v = u > 0.7 ? (1 - u) / 0.3 : 0; isik(c, 84, 78, 70, 0.55 * flicker(t)); O(c, "#ffd070", 84, 76, 3.4, 5); C(c, "#2a1810", 1.4, [[84, 66], [84, 71]]); person(c, 122, 114, 44, { act: "stand", robe: "#6a5436", hat: "takke", dir: 1, t, armTo: [0.3, u < 0.7 ? -0.82 : -0.62] }); c.save(); c.translate(134, u < 0.7 ? 80 : 88); c.rotate(u < 0.7 ? -0.9 : 0.15); C(c, "#8a5a2a", 2.4, [[-2, 2], [14, -2]]); C(c, "#b8c0c8", 2.6, [[12, -8], [15, 4]]); c.restore(); for (let i = 0; i < 6; i++) if (v) O(c, `rgba(190,140,90,${v})`, 154 - i * 3 * (1 - v), 86 + i * 4 + (1 - v) * 14, 1.8);
    for (const [x, y] of [[36, 114], [50, 114], [43, 103]]) { O(c, "#6a3e1c", x, y - 6, 6.4, 6.6); C(c, "#2a1810", 1.4, [[x - 6, y - 8], [x + 6, y - 8]]); C(c, "#2a1810", 1.4, [[x - 6, y - 4], [x + 6, y - 4]]); }
  },
  surek(c, t) {
    R(c, gd(c, 0, 86, "#e8b070", "#f8e2b0"), 0, 0, 240, 130); O(c, "rgba(255,246,214,.9)", 52, 26, 11); P(c, "#c08a50", [[0, 82], [50, 58], [110, 76], [170, 54], [240, 78], [240, 130], [0, 130]]); const kay = (t * 26) % 60; for (let i = -1; i < 6; i++) { const x = i * 60 - kay; O(c, ["#c8622a", "#d88a2e", "#a84a24"][((i + Math.floor(t * 26 / 60)) % 3 + 3) % 3], x + 20, 62, 17, 15); R(c, "#5a3418", x + 18, 72, 4, 20); }
    R(c, gd(c, 84, 130, "#b89a4c", "#7a5e28"), 0, 86, 240, 44); for (let i = 0; i < 16; i++) { const x = ((i * 31 - t * 52) % 260 + 260) % 260 - 10; C(c, "#8a7430", 1.3, [[x, 98 + (i % 5) * 6], [x + 2, 93 + (i % 5) * 6]]); }
    geyik(c, 184 + Math.sin(t * 0.6) * 7, 112, 1.2, t); atli(c, 74 + Math.sin(t * 0.5) * 6, 114, 1.55, t, 1, null, "#8a4e26", "#a8242e"); atli(c, 24, 106, 1.05, t + 0.4, 1, null, "#d8cdb8", "#2f6b4a");
  },
};
