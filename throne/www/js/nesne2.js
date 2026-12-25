// Padişahların merak eşyaları (2.34, yaradilis.js): yay, doğan, gürz, kemer, saat, lale, ney, sedef kutu, usturlap, elmas, kaplumbağa. Ölçü nesne.js ile aynı: sehpa eni 2, y yukarı eksi.
import { oval, ciz, cokgen, kutu, dusey, isik, yildiz } from "./mektepsayfa.js";
import { azHareket } from "./canli.js";
import { nesneEkle } from "./nesne.js";

const TAU = Math.PI * 2;
const halka = (c, r, w, x, y, a, b = a, s = 0, e = TAU) => { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); c.ellipse(x, y, a, b, 0, s, e); c.stroke(); };
const parla = (c, x, y, t, r = 0.15) => { if (azHareket()) return; const v = (t * 0.45) % 1.7; if (v < 0.6) yildiz(c, x, y, r * Math.sin(v / 0.6 * Math.PI), v, "#fff6d0"); };
const yol = (c, r, f) => { c.fillStyle = r; c.beginPath(); f(c); c.fill(); };

nesneEkle({
  // Türk yayı ve sadak
  yay(c) {
    kutu(c, "#5a1a22", 0.34, -0.98, 0.34, 0.98, 0.08); kutu(c, "#7a2630", 0.36, -0.96, 0.2, 0.94, 0.07); kutu(c, "#d8b45a", 0.34, -0.9, 0.34, 0.07, 0.02); kutu(c, "#d8b45a", 0.34, -0.2, 0.34, 0.07, 0.02); halka(c, "#d8b45a", 0.03, 0.51, -0.52, 0.09, 0.14);
    for (const [x, r] of [[0.41, "#c83a2a"], [0.51, "#f2e8d0"], [0.61, "#2a6a86"]]) { ciz(c, "#b8864a", 0.025, [[x, -0.96], [x, -1.24]]); cokgen(c, r, [[x - 0.045, -1.1], [x, -1.2], [x + 0.045, -1.1], [x + 0.045, -1.28], [x, -1.34], [x - 0.045, -1.28]]); }
    c.lineCap = "round"; c.strokeStyle = "#4a2412"; c.lineWidth = 0.1; const kol = () => { c.beginPath(); c.moveTo(-0.3, -1.3); c.bezierCurveTo(-0.5, -1.22, -0.34, -1.08, -0.52, -0.98); c.bezierCurveTo(-0.78, -0.82, -0.66, -0.7, -0.6, -0.64); c.bezierCurveTo(-0.66, -0.58, -0.78, -0.46, -0.52, -0.3); c.bezierCurveTo(-0.34, -0.2, -0.5, -0.06, -0.3, 0.02); c.stroke(); };
    kol(); c.strokeStyle = "#a8602a"; c.lineWidth = 0.05; kol(); ciz(c, "#f2ead4", 0.014, [[-0.3, -1.3], [-0.3, 0.02]]); kutu(c, "#d8b45a", -0.68, -0.72, 0.1, 0.16, 0.03);
  },
  // tünekte doğan; arada bir başını çevirir
  dogan(c, t) {
    ciz(c, "#6a3f1c", 0.08, [[0, 0], [0, -0.42]]); oval(c, "#4a2a12", 0, -0.02, 0.3, 0.07); ciz(c, "#8a5a2c", 0.11, [[-0.42, -0.44], [0.42, -0.44]]); for (const e of [-1, 1]) oval(c, "#d8b45a", e * 0.44, -0.44, 0.06, 0.07);
    yol(c, "#5a4634", q => { q.moveTo(-0.02, -0.5); q.lineTo(0.16, -0.02); q.lineTo(0.3, -0.06); q.lineTo(0.2, -0.6); });   // kuyruk
    yol(c, "#efe0c4", q => { q.moveTo(-0.2, -0.52); q.bezierCurveTo(-0.34, -0.86, -0.22, -1.12, 0, -1.14); q.bezierCurveTo(0.2, -1.12, 0.28, -0.84, 0.16, -0.5); });
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) oval(c, "#8a6a4a", -0.17 + x * 0.09 + (y % 2) * 0.04, -0.98 + y * 0.1, 0.018, 0.026);
    yol(c, dusey(c, ["#7a5c40", "#46321f"], -1.1, -0.4), q => { q.moveTo(0.02, -1.1); q.bezierCurveTo(0.34, -1.06, 0.4, -0.7, 0.24, -0.3); q.bezierCurveTo(0.12, -0.5, 0.04, -0.8, 0.02, -1.1); }); for (let i = 0; i < 4; i++) ciz(c, "#d0ae84", 0.016, [[0.12 + i * 0.03, -0.92 + i * 0.13], [0.27 - i * 0.004, -0.84 + i * 0.13]]);
    const d = azHareket() ? 0 : Math.sin(t * 0.7) > 0.8 ? 0.05 : 0; c.save(); c.translate(-0.04 + d, -1.18); oval(c, "#5e4631", 0, 0, 0.17, 0.16); yol(c, "#efe0c4", q => { q.ellipse(-0.06, 0.06, 0.1, 0.08, 0, 0, TAU); }); yol(c, "#3a4048", q => { q.moveTo(-0.13, -0.03); q.quadraticCurveTo(-0.27, 0, -0.24, 0.11); q.quadraticCurveTo(-0.18, 0.05, -0.12, 0.05); }); oval(c, "#e8c25a", -0.15, -0.02, 0.03, 0.025); oval(c, "#e8b83a", -0.06, -0.03, 0.042, 0.042); oval(c, "#120c08", -0.065, -0.03, 0.026, 0.026); ciz(c, "#33241a", 0.03, [[-0.12, -0.085], [0, -0.075]]); c.restore();
    for (const x of [-0.1, 0.06]) for (const k of [-0.04, 0, 0.04]) ciz(c, "#e0b040", 0.03, [[x, -0.52], [x + k, -0.42]]); ciz(c, "#a8322a", 0.025, [[-0.1, -0.48], [-0.2, -0.24], [-0.12, -0.12]]); halka(c, "#f0cc60", 0.025, -0.1, -0.5, 0.04, 0.025);
  },
  // altı dilimli gürz
  gurz(c, t) {
    c.save(); c.translate(0.02, -0.1); c.rotate(-0.42); ciz(c, "#3a2414", 0.12, [[-0.86, 0], [0.34, 0]]); ciz(c, "#7a4a26", 0.07, [[-0.86, -0.02], [0.34, -0.02]]); for (let i = 0; i < 6; i++) ciz(c, "#c89a3a", 0.024, [[-0.78 + i * 0.07, -0.055], [-0.74 + i * 0.07, 0.055]]); oval(c, "#d8b45a", -0.88, 0, 0.08, 0.08); kutu(c, "#d8b45a", 0.24, -0.08, 0.08, 0.16, 0.02);
    oval(c, "#4a525a", 0.58, 0, 0.31, 0.29); for (const [y, r, b] of [[-0.21, "#6a747e", 0.09], [-0.105, "#8a96a0", 0.1], [0, "#b4c0c8", 0.11], [0.11, "#7e8a94", 0.1], [0.21, "#565f68", 0.08]]) oval(c, r, 0.58, y, 0.31 * Math.sqrt(1 - (y / 0.3) ** 2), b * 0.55); oval(c, "#d8b45a", 0.88, 0, 0.055, 0.06); c.restore(); parla(c, 0.45, -0.52, t);
  },
  // altın pehlivan kemeri
  kemer(c, t) {
    oval(c, "#5a1420", 0, -0.08, 0.84, 0.16); oval(c, "#96283a", 0, -0.17, 0.78, 0.14); isik(c, 0, -0.5, 0.9, "255,220,130", 0.35);
    halka(c, "#6a3a12", 0.2, 0, -0.52, 0.62, 0.27); halka(c, "#d8a83a", 0.16, 0, -0.53, 0.62, 0.27); halka(c, "#ffe79a", 0.03, 0, -0.59, 0.62, 0.27, 0.2, Math.PI - 0.2);
    for (let i = 0; i < 7; i++) { const a = 0.24 + i * (Math.PI - 0.48) / 6, x = Math.cos(a) * 0.62, y = -0.53 + Math.sin(a) * 0.27; if (i !== 3) { oval(c, "#8a5a14", x, y, 0.06, 0.065); oval(c, i % 2 ? "#2a8a6a" : "#b82a3a", x, y, 0.042, 0.048); } }
    cokgen(c, "#a87420", [[-0.21, -0.42], [0, -0.54], [0.21, -0.42], [0.21, -0.12], [0, 0], [-0.21, -0.12]]); cokgen(c, "#ffd968", [[-0.17, -0.4], [0, -0.5], [0.17, -0.4], [0.17, -0.14], [0, -0.04], [-0.17, -0.14]]); oval(c, "#1f4aa8", 0, -0.27, 0.085, 0.1); oval(c, "#8ab4ff", -0.025, -0.3, 0.03, 0.035); parla(c, 0.1, -0.44, t);
  },
  // masa saati: yelkovan yürür, sarkaç sallanır
  saat(c, t) {
    const az = azHareket(); kutu(c, "#4a2412", -0.5, -0.14, 1, 0.14, 0.03); kutu(c, dusey(c, ["#96602e", "#5a3014"], -1.02, -0.12), -0.4, -1.02, 0.8, 0.9, 0.04); yol(c, "#7a4a22", q => { q.moveTo(-0.46, -1.0); q.quadraticCurveTo(-0.3, -1.1, -0.24, -1.24); q.quadraticCurveTo(0, -1.42, 0.24, -1.24); q.quadraticCurveTo(0.3, -1.1, 0.46, -1.0); }); oval(c, "#e8c25a", 0, -1.4, 0.06, 0.07); for (const e of [-1, 1]) { kutu(c, "#d8b45a", e * 0.38 - 0.035, -0.98, 0.07, 0.82, 0.03); oval(c, "#e8c25a", e * 0.4, -1.06, 0.05, 0.06); }
    kutu(c, "#1c100a", -0.17, -0.4, 0.34, 0.22, 0.05); const s = az ? 0 : Math.sin(t * 3.1) * 0.09; ciz(c, "#e8c25a", 0.02, [[0, -0.42], [s, -0.27]]); oval(c, "#ffd968", s, -0.25, 0.045, 0.045);
    oval(c, "#a87420", 0, -0.74, 0.32, 0.32); oval(c, "#ffe08a", 0, -0.75, 0.3, 0.3); oval(c, "#faf4e2", 0, -0.75, 0.25, 0.25); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, k = i % 3 ? 0.21 : 0.19; ciz(c, "#3a2416", i % 3 ? 0.014 : 0.026, [[Math.cos(a) * k, -0.75 + Math.sin(a) * k], [Math.cos(a) * 0.235, -0.75 + Math.sin(a) * 0.235]]); }
    const a = az ? -0.9 : t * 0.1 - 0.9; ciz(c, "#1c2a5a", 0.03, [[0, -0.75], [Math.cos(a / 12 + 2.6) * 0.12, -0.75 + Math.sin(a / 12 + 2.6) * 0.12]]); ciz(c, "#1c2a5a", 0.022, [[0, -0.75], [Math.cos(a) * 0.19, -0.75 + Math.sin(a) * 0.19]]); oval(c, "#a8222e", 0, -0.75, 0.025, 0.025);
  },
  // iğne uçlu İstanbul lalesi, çini saksıda
  lale(c, t) {
    const k = azHareket() ? 0 : Math.sin(t * 1.1) * 0.02; for (const [x, u, e] of [[-0.24, -0.72, -1], [0.26, -0.66, 1], [0, -0.86, 0]]) { const X = x + k * (1 + Math.abs(x)); c.strokeStyle = "#3f7a3a"; c.lineWidth = 0.045; c.lineCap = "round"; c.beginPath(); c.moveTo(x * 0.3, -0.36); c.quadraticCurveTo(x * 0.5, -0.6, X, u); c.stroke();
      c.save(); c.translate(X, u); c.rotate(e * 0.12 + k); for (const [d, r] of [[-0.075, "#a81e34"], [0.075, "#b8283c"], [0, "#e04a56"]]) yol(c, r, q => { q.moveTo(d * 0.5, 0.02); q.bezierCurveTo(d - 0.1, -0.08, d - 0.08, -0.26, d * 1.9, -0.52); q.bezierCurveTo(d + 0.08, -0.26, d + 0.1, -0.08, d * 0.5, 0.02); }); ciz(c, "#fbeee4", 0.016, [[0, -0.05], [0, -0.32]]); c.restore(); }
    for (const e of [-1, 1]) yol(c, e > 0 ? "#5a9a4a" : "#4a8a40", q => { q.moveTo(0, -0.34); q.quadraticCurveTo(e * 0.44, -0.5, e * 0.5, -0.84); q.quadraticCurveTo(e * 0.22, -0.62, e * 0.04, -0.34); });
    yol(c, dusey(c, ["#fbf8f0", "#cdd6da"], -0.4, 0), q => { q.moveTo(-0.32, -0.38); q.lineTo(0.32, -0.38); q.quadraticCurveTo(0.32, -0.1, 0.2, 0); q.lineTo(-0.2, 0); q.quadraticCurveTo(-0.32, -0.1, -0.32, -0.38); }); kutu(c, "#1f4aa8", -0.36, -0.44, 0.72, 0.09, 0.03); for (const x of [-0.18, 0, 0.18]) { oval(c, "#1f4aa8", x, -0.2, 0.055, 0.07); oval(c, "#d83a3a", x, -0.2, 0.026, 0.034); }
  },
  // ney ve bendir
  ney(c, t) {
    oval(c, "#5a3014", 0.34, -0.5, 0.46, 0.48); oval(c, "#a8682e", 0.33, -0.52, 0.44, 0.46); oval(c, "#f2e2c0", 0.33, -0.52, 0.38, 0.4); isik(c, 0.24, -0.62, 0.34, "255,255,240", 0.35); for (let i = 0; i < 5; i++) { const a = 0.5 + i * TAU / 5; oval(c, "#d8b45a", 0.33 + Math.cos(a) * 0.41, -0.52 + Math.sin(a) * 0.43, 0.032, 0.04); }
    c.save(); c.translate(-0.1, -0.12); c.rotate(-0.5); ciz(c, "#7a4e1e", 0.125, [[-0.76, 0], [0.62, 0]]); ciz(c, "#e0b060", 0.085, [[-0.76, -0.01], [0.62, -0.01]]); for (let i = 0; i < 7; i++) ciz(c, "#a87430", 0.022, [[-0.62 + i * 0.19, -0.055], [-0.62 + i * 0.19, 0.045]]); for (let i = 0; i < 6; i++) oval(c, "#2a160a", -0.4 + i * 0.13, -0.012, 0.024, 0.024); cokgen(c, "#1c120c", [[0.6, -0.055], [0.74, -0.095], [0.74, 0.085], [0.6, 0.05]]); kutu(c, "#c8ccd0", -0.8, -0.06, 0.07, 0.11, 0.02); c.restore();
  },
  // sedef kakma kutu
  sedef(c, t) {
    kutu(c, "#2a160c", -0.62, -0.56, 1.24, 0.56, 0.04); yol(c, dusey(c, ["#6a3c1c", "#3f2010"], -0.86, -0.54), q => { q.moveTo(-0.66, -0.54); q.lineTo(-0.5, -0.86); q.lineTo(0.5, -0.86); q.lineTo(0.66, -0.54); }); kutu(c, "#4a2814", -0.58, -0.5, 1.16, 0.46, 0.02);
    const R = ["#f6f2ec", "#d6ecec", "#f2dce6", "#e2ead2"]; for (let i = 0; i < 5; i++) { const x = -0.44 + i * 0.22; cokgen(c, R[i % 4], [[x, -0.43], [x + 0.085, -0.27], [x, -0.11], [x - 0.085, -0.27]]); cokgen(c, "#7a2a34", [[x, -0.32], [x + 0.028, -0.27], [x, -0.22], [x - 0.028, -0.27]]); if (i < 4) for (const y of [-0.42, -0.12]) oval(c, R[(i + 1) % 4], x + 0.11, y, 0.025, 0.025); }
    for (let i = 0; i < 4; i++) { const x = -0.33 + i * 0.22; cokgen(c, R[(i + 2) % 4], [[x, -0.82], [x + 0.08, -0.7], [x, -0.59], [x - 0.08, -0.7]]); } ciz(c, "#f2ece2", 0.018, [[-0.6, -0.555], [0.6, -0.555]]); kutu(c, "#e8c25a", -0.06, -0.6, 0.12, 0.13, 0.03); oval(c, "#3a2010", 0, -0.54, 0.02, 0.03); parla(c, -0.36, -0.72, t);
  },
  // pirinç usturlap ve gök küresi
  usturlap(c, t) {
    const d = azHareket() ? 0.4 : t * 0.12; isik(c, 0, -0.7, 1, "160,190,255", 0.25); ciz(c, "#8a5a1a", 0.06, [[-0.26, 0], [0, -0.3]]); ciz(c, "#8a5a1a", 0.06, [[0.26, 0], [0, -0.3]]); halka(c, "#e8c25a", 0.04, 0, -1.34, 0.08); oval(c, "#8a5a1a", 0, -0.76, 0.54, 0.54); oval(c, "#e0b048", 0, -0.77, 0.52, 0.52); oval(c, "#2a3a6a", 0, -0.77, 0.41, 0.41);
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24; ciz(c, "#5a3a10", 0.014, [[Math.cos(a) * 0.45, -0.77 + Math.sin(a) * 0.45], [Math.cos(a) * 0.5, -0.77 + Math.sin(a) * 0.5]]); } c.save(); c.translate(0, -0.77); c.rotate(d); halka(c, "#f0cc68", 0.035, 0.09, 0, 0.27); halka(c, "#f0cc68", 0.02, 0, 0, 0.37); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; yildiz(c, Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.05, a, "#fff2c0"); } ciz(c, "#fff0b8", 0.035, [[-0.46, 0.04], [0.46, -0.04]]); c.restore(); oval(c, "#a8222e", 0, -0.77, 0.04, 0.04);
  },
  // kadife üstünde iri elmas
  elmas(c, t) {
    oval(c, "#1c2450", 0, -0.08, 0.8, 0.17); oval(c, "#34409a", 0, -0.18, 0.72, 0.15); isik(c, 0, -0.6, 1, "190,230,255", 0.45); const U = [[-0.42, -0.72], [-0.24, -0.92], [0.24, -0.92], [0.42, -0.72]]; cokgen(c, "#9ad0ea", [...U, [0, -0.2]]); cokgen(c, "#e6f8ff", [[-0.24, -0.92], [0.24, -0.92], [0.15, -0.72], [-0.15, -0.72]]); cokgen(c, "#c4e8f8", [[-0.42, -0.72], [-0.24, -0.92], [-0.15, -0.72]]); cokgen(c, "#86bede", [[0.42, -0.72], [0.24, -0.92], [0.15, -0.72]]); cokgen(c, "#d8f2ff", [[-0.15, -0.72], [0.15, -0.72], [0, -0.2]]); cokgen(c, "#6aa6cc", [[0.15, -0.72], [0.42, -0.72], [0, -0.2]]); ciz(c, "rgba(20,40,80,.55)", 0.014, [[0.05, -0.86], [0.0, -0.7], [0.05, -0.58], [0.01, -0.42]]); parla(c, -0.26, -0.84, t, 0.2);
  },
  // sırtında mum taşıyan kaplumbağalar
  kaplumbaga(c, t) {
    const az = azHareket(); [[-0.46, -0.04, 0.8, 0], [0.42, 0.02, 1, 1]].forEach(([x, y, s, n]) => { c.save(); c.translate(x + (az ? 0 : Math.sin(t * 0.3 + n * 2) * 0.05), y); c.scale(s, s); for (const e of [-0.24, 0.22]) oval(c, "#6a7a3a", e, -0.03, 0.09, 0.06); oval(c, "#7e8e48", 0.42, -0.17, 0.11, 0.09); ciz(c, "#7e8e48", 0.1, [[0.3, -0.1], [0.4, -0.16]]); oval(c, "#14100a", 0.46, -0.19, 0.018, 0.02); yol(c, dusey(c, ["#a87e3e", "#5a3e1a"], -0.42, -0.04), q => { q.moveTo(-0.36, -0.06); q.bezierCurveTo(-0.34, -0.5, 0.32, -0.5, 0.34, -0.06); }); for (const a of [-0.17, 0, 0.17]) cokgen(c, "#6e4c20", [[a - 0.065, -0.2], [a, -0.32], [a + 0.065, -0.2], [a, -0.1]]);
      const f = az ? 1 : 1 + 0.12 * Math.sin(t * 8 + n * 3); kutu(c, "#f2e8d0", -0.045, -0.62, 0.09, 0.25, 0.02); isik(c, 0, -0.74, 0.5 * f, "255,190,90", 0.55); oval(c, "#ff9a2a", 0, -0.7, 0.035, 0.075 * f); oval(c, "#fff0b0", 0, -0.68, 0.018, 0.04 * f); c.restore(); });
  },
});
