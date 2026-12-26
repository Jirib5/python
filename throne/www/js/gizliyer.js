// Gizli yerlerin resimleri (2.34): hazine dairesi, mahzen, müneccim kulesi. Durağan kısım bir kez çizilip saklanır; ışık, alev, toz ve yıldız her karede.
//  Sanal alan: yükseklik 800, x ortadan ölçülür (dik telefonda yanlar da görünür, yatayda ortası).
import { ates } from "./flat.js";
import { rug } from "./zengin.js";
const TAU = Math.PI * 2, rn = i => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
const E = (c, r, x, y, a, b = a) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const D = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const P = (c, r, n) => { c.fillStyle = r; c.beginPath(); n.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const cizgi = (c, r, k, n) => { c.strokeStyle = r; c.lineWidth = k; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); n.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const ton = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };
const XX = 900;   // yarı genişlik

const SAK = new Map();
function sahne(ctx, w, h, ad, sabit, canli) {
  const T = ctx.getTransform(), W = Math.round(w * T.a), H = Math.round(h * T.d), k = `${ad}|${W}|${H}`; let q = SAK.get(k);
  if (!q) { for (const z of SAK.keys()) if (z.split("|")[0].split(":")[0] === ad.split(":")[0]) SAK.delete(z); q = document.createElement("canvas"); q.width = Math.max(1, W); q.height = Math.max(1, H); const c = q.getContext("2d"), s = H / 800; c.setTransform(s, 0, 0, s, W / 2, 0); sabit(c); SAK.set(k, q); }
  ctx.drawImage(q, 0, 0, w, h); ctx.save(); ctx.translate(w / 2, 0); ctx.scale(h / 800, h / 800); canli(ctx, performance.now() / 1000); ctx.restore();
}
// taş duvar: ince derz, komşu taşlar birbirine yakın tonda (göz yormasın)
function duvar(c, y0, y1, r, sira = 58) {
  D(c, ton(r, 0.72), -XX, y0, XX * 2, y1 - y0);
  for (let j = 0, y = y0; y < y1; j++, y += sira) for (let x = -XX - rn(j) * 90, i = 0; x < XX; i++) { const g = 96 + rn(i * 7 + j * 13) * 58; c.fillStyle = ton(r, 0.9 + rn(i * 3 + j * 17) * 0.16); c.beginPath(); c.roundRect(x + 1.5, y + 1.5, g - 3, Math.min(sira, y1 - y) - 3, 7); c.fill(); D(c, "rgba(255,240,210,.05)", x + 8, y + 4, g - 18, 3); x += g; }
}
function kemer(c, cx, ry, yy, alt, r, kal = 26) {   // kemer taşları ve söveler
  for (let i = 0; i < 13; i++) { const a = Math.PI + i / 13 * Math.PI, b = a + Math.PI / 13; c.fillStyle = ton(r, i % 2 ? 1.02 : 0.9); c.beginPath(); c.arc(cx, yy, ry + kal, a + 0.008, b - 0.008); c.arc(cx, yy, ry, b - 0.008, a + 0.008, true); c.closePath(); c.fill(); }
  for (const s of [-1, 1]) for (let y = yy, i = 0; y < alt; y += 46, i++) D(c, ton(r, i % 2 ? 0.92 : 1.02), s > 0 ? cx + ry : cx - ry - kal, y + 1, kal, Math.min(44, alt - y));
}
const kemerYol = (c, cx, ry, yy, alt) => { c.beginPath(); c.moveTo(cx - ry, alt); c.lineTo(cx - ry, yy); c.arc(cx, yy, ry, Math.PI, 0); c.lineTo(cx + ry, alt); c.closePath(); };
const isik = (c, x, y, r, a = 0.5, renk = "255,200,110") => { const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(0.45, `rgba(${renk},${a * 0.32})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const karart = (c, a = 0.55) => { const g = c.createRadialGradient(0, 430, 240, 0, 430, 760); g.addColorStop(0, "rgba(8,4,3,0)"); g.addColorStop(1, `rgba(8,4,3,${a})`); D(c, g, -XX, 0, XX * 2, 800); };
// yatık duran yazmalar: sırtı değil ağzı dışa bakar
const CILT = ["#6e2a24", "#2f4a44", "#3a3a5e", "#7a5a2c", "#54303e"];
function yigin(c, x, y, n, w, sd) { for (let i = 0; i < n; i++) { const g = w * (0.84 + rn(sd + i) * 0.16), k = 13 + rn(sd * 3 + i) * 5, r = CILT[Math.floor(rn(sd + i * 5) * 5)], dx = (rn(sd * 7 + i) - 0.5) * 8; y -= k; c.fillStyle = r; c.beginPath(); c.roundRect(x + dx, y, g, k - 1, 2); c.fill(); D(c, "#bfae88", x + dx + 5, y + 3.5, g - 8, k - 8); D(c, ton("#bfae88", 0.86), x + dx + 5, y + k / 2 - 0.5, g - 8, 1); } return y; }
const tomar = (c, x, y, w, r = 8) => { c.fillStyle = "#c9b68a"; c.beginPath(); c.roundRect(x, y - r * 2, w, r * 2, r); c.fill(); E(c, "#a8925f", x + w - 3, y - r, 4, r); D(c, "#8a2a24", x + w * 0.42, y - r * 2, 6, r * 2); };
function sandik(c, x, y, w, acik) {   // demir kuşaklı ceviz sandık; açıksa altın görünür
  const h = w * 0.46; E(c, "rgba(0,0,0,.35)", x + w / 2, y + 2, w * 0.56, 9);
  if (acik) { P(c, "#4a2c18", [[x + 6, y - h], [x - 2, y - h - w * 0.36], [x + w + 2, y - h - w * 0.36], [x + w - 6, y - h]]); P(c, "#2c1a10", [[x + 14, y - h], [x + 8, y - h - w * 0.3], [x + w - 8, y - h - w * 0.3], [x + w - 14, y - h]]); E(c, "#a87a26", x + w / 2, y - h + 2, w * 0.44, w * 0.11); for (let i = 0; i < 26; i++) { const a = rn(i) * TAU, q = Math.sqrt(rn(i + 40)); E(c, i % 3 ? "#d9a83e" : "#f0cb6a", x + w / 2 + Math.cos(a) * q * w * 0.4, y - h - 3 + Math.sin(a) * q * w * 0.09, 7, 3.4); } }
  else { c.fillStyle = "#5a3820"; c.beginPath(); c.moveTo(x, y - h); c.quadraticCurveTo(x + w / 2, y - h - w * 0.36, x + w, y - h); c.closePath(); c.fill(); cizgi(c, "#8a6a30", 5, [[x + w * 0.2, y - h - w * 0.11], [x + w * 0.2, y - h]]); cizgi(c, "#8a6a30", 5, [[x + w * 0.8, y - h - w * 0.11], [x + w * 0.8, y - h]]); }
  const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, "#6b4427"); g.addColorStop(1, "#452a17"); c.fillStyle = g; c.beginPath(); c.roundRect(x, y - h, w, h, 4); c.fill(); D(c, "rgba(0,0,0,.18)", x, y - h * 0.5, w, 2);
  for (const u of [0.17, 0.77]) { D(c, "#8a6a30", x + w * u, y - h, w * 0.06, h); for (const v of [0.2, 0.5, 0.8]) E(c, "#c9a24a", x + w * (u + 0.03), y - h * v, 2.4); }
  D(c, "#8a6a30", x, y - h, w, 5); c.fillStyle = "#b08a3c"; c.beginPath(); c.roundRect(x + w * 0.44, y - h + 2, w * 0.12, h * 0.36, 4); c.fill(); E(c, "#2a1a10", x + w / 2, y - h * 0.8, 3, 4);
}
function kandil(c, x, y, t, ust = 0) {   // üç zincirli cam kandil
  for (const d of [-17, 0, 17]) cizgi(c, "#8a6a30", 1.6, [[x, ust], [x + d, y - 20]]);
  isik(c, x, y, 300 * (1 + 0.03 * Math.sin(t * 6.1) + 0.02 * Math.sin(t * 11)), 0.42);
  c.fillStyle = "rgba(220,232,220,.42)"; c.beginPath(); c.moveTo(x - 19, y - 20); c.quadraticCurveTo(x - 23, y + 16, x, y + 24); c.quadraticCurveTo(x + 23, y + 16, x + 19, y - 20); c.closePath(); c.fill(); E(c, "rgba(240,200,110,.7)", x, y + 7, 15, 9); D(c, "#b08a3c", x - 21, y - 23, 42, 4);
  E(c, "#ffdf94", x, y - 9, 4, 10 + Math.sin(t * 8) * 1.2); E(c, "#fff6d8", x, y - 6, 2, 5);
}
const toz = (c, t, x, y, w, h, n) => { for (let i = 0; i < n; i++) { const u = (t * 0.012 * (1 + rn(i)) + rn(i + 9)) % 1; E(c, `rgba(255,226,160,${0.4 * Math.sin(u * Math.PI)})`, x + rn(i + 3) * w + Math.sin(t * 0.4 + i) * 14, y + (1 - u) * h, 1.8); } };

// ============================================================ hazine dairesi
export function cizHazine(ctx, w, h) {
  sahne(ctx, w, h, "hazine", c => {
    duvar(c, 0, 640, "#5e4e3c"); const Z = c.createLinearGradient(0, 640, 0, 800); Z.addColorStop(0, "#40321f"); Z.addColorStop(1, "#2a2015"); D(c, Z, -XX, 640, XX * 2, 160);
    for (let i = -9; i <= 9; i++) cizgi(c, "rgba(0,0,0,.22)", 2, [[i * 92, 640], [i * 190, 800]]); for (const y of [676, 726]) cizgi(c, "rgba(0,0,0,.2)", 2, [[-XX, y], [XX, y]]);
    // orta niş: sancak, zırh ve miğfer
    kemerYol(c, 0, 172, 300, 640); const N = c.createLinearGradient(0, 130, 0, 640); N.addColorStop(0, "#2a1c14"); N.addColorStop(1, "#4a2a22"); c.fillStyle = N; c.fill(); kemer(c, 0, 172, 300, 640, "#8a745a");
    c.save(); kemerYol(c, 0, 172, 300, 640); c.clip(); for (const [x, r] of [[-118, "#7a1f2b"], [118, "#2f5a44"]]) { cizgi(c, "#6b4a2a", 7, [[x, 640], [x, 208]]); E(c, "#d0a548", x, 200, 11); E(c, "#d0a548", x, 184, 5, 9); const s = Math.sign(x); P(c, r, [[x, 222], [x - s * 74, 240], [x - s * 66, 400], [x - s * 40, 372], [x, 410]]); cizgi(c, "#c9a24a", 3, [[x, 226], [x - s * 70, 243], [x - s * 62, 392]]); E(c, "#d8b86a", x - s * 36, 306, 13); E(c, r, x - s * 41, 303, 11); }
    // askıda zincir zırh, göğüs aynası, miğfer
    cizgi(c, "#4a2f17", 9, [[0, 640], [0, 330]]); cizgi(c, "#4a2f17", 9, [[-52, 372], [52, 372]]); c.fillStyle = "#6d737a"; c.beginPath(); c.moveTo(-32, 352); c.lineTo(32, 352); c.lineTo(76, 386); c.lineTo(66, 436); c.lineTo(46, 424); c.lineTo(52, 548); c.lineTo(-52, 548); c.lineTo(-46, 424); c.lineTo(-66, 436); c.lineTo(-76, 386); c.closePath(); c.fill(); c.save(); c.clip(); c.strokeStyle = "rgba(30,34,40,.35)"; c.lineWidth = 1.5; for (let j = 0; j < 26; j++) { c.beginPath(); for (let i = -9; i < 9; i++) c.arc(i * 9 + (j % 2) * 4.5, 352 + j * 8, 4, 0, Math.PI); c.stroke(); } c.restore();
    E(c, "#a98a48", 0, 430, 36); E(c, "#c9ac68", 0, 430, 29); E(c, "#a98a48", 0, 430, 12); c.fillStyle = "#8b929a"; c.beginPath(); c.moveTo(-31, 340); c.quadraticCurveTo(-30, 292, 0, 262); c.quadraticCurveTo(30, 292, 31, 340); c.closePath(); c.fill(); D(c, "#c9a24a", -33, 332, 66, 9); E(c, "#c9a24a", 0, 258, 4, 12); cizgi(c, "#c9a24a", 4, [[0, 316], [0, 362]]); c.restore();
    // raflar: yatık defterler, tomarlar, mühürlü kutular
    for (const s of [-1, 1]) { const x0 = s < 0 ? -470 : 220, W = 250; D(c, "#33200f", x0, 120, W, 520); D(c, "#22150a", x0 + 10, 130, W - 20, 510); D(c, "#6b4527", x0 - 6, 112, W + 12, 14); for (const k of [0, 1]) D(c, "#5a3a20", x0 + k * (W - 12), 120, 12, 520);
      for (let r = 0; r < 4; r++) { const y = 250 + r * 126; for (let i = 0; i < 3; i++) { const x = x0 + 20 + i * 72, q = (r * 3 + i + (s > 0 ? 1 : 0)) % 5; if (q === 3) { tomar(c, x, y, 60); tomar(c, x + 5, y - 15, 52); if (i % 2) tomar(c, x + 9, y - 30, 44); } else if (q === 4) { c.fillStyle = "#6a4226"; c.beginPath(); c.roundRect(x, y - 40, 58, 40, 4); c.fill(); D(c, "#8f6c34", x, y - 30, 58, 4); E(c, "#a8262a", x + 29, y - 17, 8); } else yigin(c, x, y, 3 + ((i + r) % 3), 60, r * 11 + i * 3 + s + 5); } D(c, "#5a3a20", x0 + 6, y, W - 12, 9); D(c, "rgba(0,0,0,.3)", x0 + 10, y + 9, W - 20, 7); } }
    for (const s of [-1, 1]) { D(c, "#33200f", s < 0 ? -880 : 640, 150, 240, 490); for (let r = 0; r < 3; r++) { const y = 300 + r * 150, x0 = s < 0 ? -866 : 654; for (let i = 0; i < 3; i++) yigin(c, x0 + i * 72, y, 3 + (i + r) % 3, 62, r * 5 + i + 60); D(c, "#5a3a20", s < 0 ? -880 : 640, y, 240, 9); } }
    c.save(); c.translate(0, 728); c.scale(1, 0.34); rug(c, -330, -170, 660, 340, "#6e1f2a", "#25406a"); c.restore();
    sandik(c, -420, 712, 190); sandik(c, 236, 706, 170, 1); sandik(c, 400, 764, 150); sandik(c, -560, 770, 150);
    // rahlede açık defter
    cizgi(c, "#5a3820", 11, [[-52, 752], [46, 690]]); cizgi(c, "#6b4527", 11, [[52, 752], [-46, 690]]); P(c, "#7a2a24", [[-74, 672], [0, 694], [74, 672], [72, 690], [0, 710], [-72, 690]]); P(c, "#e6d8b2", [[-68, 660], [-34, 664], [0, 686], [0, 700], [-70, 680]]); P(c, "#f0e4c2", [[68, 660], [34, 664], [0, 686], [0, 700], [70, 680]]); for (let i = 0; i < 4; i++) { cizgi(c, "rgba(60,40,24,.5)", 1.4, [[-58, 667 + i * 3.4], [-12, 681 + i * 3.4]]); cizgi(c, "rgba(60,40,24,.5)", 1.4, [[58, 667 + i * 3.4], [12, 681 + i * 3.4]]); }
    karart(c, 0.62);
  }, (c, t) => { for (let i = 0; i < 5; i++) { const a = Math.max(0, Math.sin(t * 0.9 + i * 1.7)); E(c, `rgba(255,240,180,${a * a * 0.8})`, 262 + i * 28, 622 - (i % 2) * 6, 2.6); } kandil(c, 0, 118, t); toz(c, t, -220, 160, 440, 420, 16); });
}

// ============================================================ mahzen
export function cizMahzen(ctx, w, h, acik) {
  const X = [-300, 0, 300];
  sahne(ctx, w, h, "mahzen:" + (acik ? 1 : 0), c => {
    duvar(c, 0, 630, "#4a4038", 62); const Z = c.createLinearGradient(0, 630, 0, 800); Z.addColorStop(0, "#2c2622"); Z.addColorStop(1, "#1a1614"); D(c, Z, -XX, 630, XX * 2, 170);
    for (let i = 0; i < 46; i++) { const y = 648 + rn(i) * 146, k = 0.5 + (y - 630) / 170; c.fillStyle = `rgba(120,104,88,${0.09 + rn(i + 5) * 0.09})`; c.beginPath(); c.ellipse(-XX + rn(i + 30) * XX * 2, y, 52 * k, 11 * k, 0, 0, TAU); c.fill(); }
    // tavan tonozu
    for (let i = 0; i < 4; i++) { c.strokeStyle = `rgba(14,9,7,${0.34 - i * 0.07})`; c.lineWidth = 26; c.beginPath(); c.ellipse(0, 210 - i * 4, 860 - i * 60, 210 - i * 34, 0, Math.PI, 0); c.stroke(); }
    X.forEach((x, i) => { c.save(); kemerYol(c, x, 104, 330, 632); D(c, "#060404", 0, 0, 0, 0); c.fillStyle = "#060404"; c.fill(); c.clip();
      for (let k = 5; k > 0; k--) { const r = 104 * (0.36 + k * 0.128), yy = 330 + (5 - k) * 17, a = 632 - (5 - k) * 15; kemerYol(c, x, r, yy, a); c.fillStyle = `rgb(${12 + k * 7},${10 + k * 6},${8 + k * 5})`; c.fill(); }
      kemerYol(c, x, 40, 424, 552); c.fillStyle = "#050303"; c.fill();
      if (i === 0) for (let k = 0; k < 5; k++) D(c, ton("#5a4c40", 0.95 - k * 0.14), x - 84 + k * 9, 616 - k * 17, 168 - k * 18, 13);
      if (i === 1) { const G = c.createRadialGradient(x, 480, 4, x, 480, 80); G.addColorStop(0, "rgba(130,170,190,.3)"); G.addColorStop(1, "rgba(130,170,190,0)"); D(c, G, x - 100, 380, 200, 200); }
      c.restore(); kemer(c, x, 104, 330, 632, "#7a6a58", 28);
      if (i === 2 && !acik) { for (let k = -3; k <= 3; k++) { const X_ = x + k * 28, y = 330 - Math.sqrt(Math.max(0, 104 * 104 - (k * 28) ** 2)); cizgi(c, "#2e2520", 11, [[X_, y + 4], [X_, 632]]); cizgi(c, "#6e4e38", 4, [[X_ - 2, y + 6], [X_ - 2, 630]]); } for (const y of [400, 540]) { D(c, "#3a2c24", x - 104, y, 208, 12); D(c, "#6e4e38", x - 104, y + 1, 208, 3); } c.fillStyle = "#7a6034"; c.beginPath(); c.roundRect(x - 19, 452, 38, 44, 6); c.fill(); E(c, "#1a100a", x, 470, 5); D(c, "#1a100a", x - 2, 470, 4, 14); }
      c.fillStyle = "#8d7a62"; c.beginPath(); c.roundRect(x - 30, 160, 60, 40, 6); c.fill(); c.fillStyle = "#2a1f18"; c.font = "700 27px Cormorant Garamond, Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(["I", "II", "III"][i], x, 182); });
    // köşede küpler, fıçı; duvardan sızan kökler ve örümcek ağı
    for (const [x, y, s] of [[-452, 700, 1], [-392, 742, 0.8], [-560, 730, 1.1], [610, 720, 1.1]]) { E(c, "rgba(0,0,0,.4)", x, y, 52 * s, 11 * s); c.fillStyle = "#7a4c32"; c.beginPath(); c.moveTo(x - 20 * s, y - 122 * s); c.bezierCurveTo(x - 72 * s, y - 92 * s, x - 48 * s, y - 14 * s, x - 21 * s, y); c.lineTo(x + 21 * s, y); c.bezierCurveTo(x + 48 * s, y - 14 * s, x + 72 * s, y - 92 * s, x + 20 * s, y - 122 * s); c.closePath(); c.fill(); E(c, "#8f6040", x, y - 122 * s, 25 * s, 7 * s); E(c, "#2a1810", x, y - 122 * s, 18 * s, 4.5 * s); cizgi(c, "rgba(40,20,12,.4)", 3, [[x - 45 * s, y - 72 * s], [x, y - 66 * s], [x + 45 * s, y - 72 * s]]); }
    c.fillStyle = "#5a3a22"; c.beginPath(); c.ellipse(462, 690, 66, 58, 0, 0, TAU); c.fill(); for (let i = -2; i <= 2; i++) cizgi(c, "rgba(20,10,6,.4)", 2, [[462 + i * 22, 690 - 50 + Math.abs(i) * 6], [462 + i * 22, 690 + 50 - Math.abs(i) * 6]]); c.strokeStyle = "#5c5a58"; c.lineWidth = 7; c.beginPath(); c.ellipse(462, 690, 66, 58, 0, 0, TAU); c.stroke();
    for (let i = 0; i < 7; i++) { const x = -430 + i * 146 + rn(i) * 40; c.strokeStyle = "rgba(74,54,38,.8)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 16, 30, x - 18, 58, x + 8, 78 + rn(i + 3) * 60); c.stroke(); }
    c.strokeStyle = "rgba(220,214,200,.16)"; c.lineWidth = 1.4; for (let i = 0; i < 5; i++) { const a = i * 0.36 + 0.06; cizgi(c, "rgba(220,214,200,.16)", 1.4, [[-468, 0], [-468 + Math.cos(a) * 130, Math.sin(a) * 130]]); } for (const r of [46, 78, 110]) { c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 0.36 + 0.06, x = -468 + Math.cos(a) * r, y = Math.sin(a) * r; if (i) c.quadraticCurveTo(-468 + Math.cos(a - 0.18) * r * 0.88, Math.sin(a - 0.18) * r * 0.88, x, y); else c.moveTo(x, y); } c.stroke(); }
    E(c, "#141b20", 96, 748, 200, 24); E(c, "rgba(120,150,165,.13)", 86, 745, 176, 17);
    karart(c, 0.6);
  }, (c, t) => {
    for (const x of [-150, 150]) { P(c, "#4a4440", [[x - 13, 356], [x + 13, 356], [x + 6, 400], [x - 6, 400]]); cizgi(c, "#5a3820", 9, [[x, 396], [x, 446]]); isik(c, x, 340, 330 * (1 + 0.03 * Math.sin(t * 5 + x)), 0.4, "255,168,80"); ates(c, x, 360, 30, 58, t + x); E(c, `rgba(255,180,90,${0.12 + 0.03 * Math.sin(t * 4 + x)})`, x * 0.5 + 96, 748, 26, 6); }
    const u = (t * 0.55) % 1, y = 60 + u * u * 700; if (u < 0.98) E(c, "rgba(180,206,220,.75)", 60, y, 2.4, 6); for (const k of [0, 0.4]) { const v = (t * 0.55 + k) % 1; c.strokeStyle = `rgba(180,206,220,${0.35 * (1 - v)})`; c.lineWidth = 2; c.beginPath(); c.ellipse(60, 748, 12 + v * 74, 2 + v * 9, 0, 0, TAU); c.stroke(); }
  });
}

// ============================================================ müneccim kulesi
export function cizKule(ctx, w, h, { gece, tutulma, gun, aksam = 0 }) {   // aksam: 0 gündüz, 1 gün alçak, 2 alacakaranlık
  sahne(ctx, w, h, `kule:${gece ? 1 : 0}${tutulma ? 1 : 0}${aksam}-${gun}`, c => {
    const k = gece ? 0.5 : [1, 0.86, 0.68][aksam], uz = gece ? 0.3 : [1, 0.75, 0.45][aksam]; D(c, ton("#a58f6c", k), -XX, 0, XX * 2, 650);
    // kubbe: dilimler tepedeki göbeğe toplanır
    c.save(); c.beginPath(); c.ellipse(0, 330, 760, 330, 0, Math.PI, 0); c.lineTo(XX, 330); c.lineTo(XX, 0); c.lineTo(-XX, 0); c.lineTo(-XX, 330); c.closePath(); D(c, ton("#5a4a38", k), -XX, 0, XX * 2, 330); c.restore();
    c.save(); c.beginPath(); c.ellipse(0, 330, 760, 330, 0, Math.PI, 0); c.closePath(); const G = c.createRadialGradient(0, 60, 40, 0, 200, 720); G.addColorStop(0, ton("#d8c39a", k)); G.addColorStop(1, ton("#97805c", k)); c.fillStyle = G; c.fill(); c.clip();
    for (let i = 0; i <= 12; i++) { const a = -Math.PI + i / 12 * Math.PI; c.strokeStyle = ton("#7c6646", k); c.lineWidth = 6; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(Math.cos(a) * 520, 60 + Math.sin(a) * 60, Math.cos(a) * 780, 332); c.stroke(); } c.restore();
    D(c, ton("#5f7f88", k), -XX, 322, XX * 2, 46); for (let i = -14; i < 14; i++) { const x = i * 66 + 33; E(c, ton("#d8caa0", k), x, 345, 9); E(c, ton("#8a2a2a", k), x, 345, 4); for (const s of [-1, 1]) cizgi(c, ton("#d8caa0", k), 3, [[x + s * 14, 345], [x + s * 24, 335], [x + s * 33, 345], [x + s * 24, 355], [x + s * 14, 345]]); } for (const y of [320, 368]) D(c, ton("#c9a656", k), -XX, y, XX * 2, 4);
    // kubbe yarığı: dar, uzun, tahta çerçeveli; içinden gök
    c.beginPath(); c.moveTo(-118, 560); c.lineTo(-118, 170); c.quadraticCurveTo(-112, 52, 0, 26); c.quadraticCurveTo(112, 52, 118, 170); c.lineTo(118, 560); c.closePath(); c.fillStyle = ton("#6b4a2c", k); c.fill();
    c.beginPath(); c.moveTo(-98, 542); c.lineTo(-98, 176); c.quadraticCurveTo(-92, 72, 0, 48); c.quadraticCurveTo(92, 72, 98, 176); c.lineTo(98, 542); c.closePath(); const S = c.createLinearGradient(0, 40, 0, 542); (gece ? [[0, "#060a20"], [0.7, "#142050"], [1, "#2c3a6c"]] : [[[0, "#5f95c4"], [0.7, "#b4d2e6"], [1, "#ead9b8"]], [[0, "#5a80b4"], [0.6, "#d8b8a8"], [1, "#f2bc78"]], [[0, "#232c5e"], [0.6, "#7a5478"], [1, "#d8845a"]]][aksam]).forEach(q => S.addColorStop(...q)); c.fillStyle = S; c.fill(); c.save(); c.clip();
    if (gece) { for (let i = 0; i < 70; i++) E(c, `rgba(255,248,226,${0.35 + rn(i) * 0.5})`, -98 + rn(i + 7) * 196, 50 + rn(i + 80) * 420, 0.8 + rn(i + 4) * 1.4); const B = [[-70, 150], [-46, 132], [-20, 140], [2, 160], [34, 156], [40, 186], [8, 190]]; cizgi(c, "rgba(200,214,255,.28)", 1.4, [...B, B[3]]); B.forEach(([x, y]) => E(c, "#fff8e2", x, y, 2.6));
      const mx = 42, my = 270, r = 27; if (tutulma) { isik(c, mx, my, 90, 0.4, "190,70,40"); E(c, "#94341f", mx, my, r); E(c, "rgba(40,8,6,.35)", mx + 8, my + 5, r * 0.8); } else { const ph = Math.cos(gun / 29.5 * TAU); isik(c, mx, my, 92, 0.3 * (1 - ph) / 2 + 0.05, "230,232,255"); c.save(); c.beginPath(); c.arc(mx, my, r, 0, TAU); c.clip(); E(c, "#f2ead0", mx, my, r); E(c, "rgba(170,160,130,.35)", mx - 8, my - 5, 6); E(c, "rgba(170,160,130,.3)", mx + 7, my + 9, 8); if (ph > -0.92) E(c, "#0c1434", mx + r * (1 - ph) * (gun > 15 ? 1 : -1), my, r + 0.5); c.restore(); } }
    else for (const [x, y, s] of [[-50, 150, 1], [46, 236, 0.8], [-20, 320, 0.7]]) { for (const [a, b, q] of [[-22, 0, 14], [0, -8, 20], [24, 1, 15]]) E(c, ["rgba(255,255,255,.72)", "rgba(255,222,196,.7)", "rgba(196,140,150,.5)"][aksam], x + a * s, y + b * s, q * s * 1.3, q * s * 0.8); }
    P(c, ton("#6f7f6a", uz), [[-98, 542], [-98, 486], [-56, 470], [-6, 482], [40, 462], [98, 478], [98, 542]]); P(c, ton("#4e6350", uz * 0.9), [[-98, 542], [-98, 512], [-40, 502], [22, 514], [98, 500], [98, 542]]); E(c, ton("#8c96a0", uz), 26, 508, 17, 13); D(c, ton("#cdbf9c", uz), 9, 508, 34, 12); D(c, ton("#cdbf9c", uz), 47, 474, 5, 46); P(c, ton("#8c96a0", uz), [[46, 475], [49.5, 460], [53, 475]]); c.restore(); D(c, ton("#7c5834", k), -130, 554, 260, 15);
    // zemin tahtası ve kilim
    D(c, ton("#7a5836", k), -XX, 650, XX * 2, 150); for (let i = 0; i < 5; i++) D(c, "rgba(30,16,8,.22)", -XX, 650 + i * i * 7 + i * 6, XX * 2, 2); D(c, ton("#5e4226", k), -XX, 636, XX * 2, 16); c.save(); c.globalAlpha = gece ? 0.6 : 1; c.translate(20, 742); c.scale(1, 0.3); rug(c, -330, -170, 660, 340, "#25406a", "#7a2430"); c.restore();
    // duvara çakılı büyük rubu tahtası: taksimat yayları, delikli nişan, şakul
    const ox = -424, oy = 632, R = 260; c.fillStyle = "rgba(30,16,8,.3)"; c.beginPath(); c.moveTo(ox + 8, oy + 7); c.arc(ox + 8, oy + 7, R, -Math.PI / 2, 0); c.closePath(); c.fill(); const Q = c.createLinearGradient(ox, oy - R, ox + R, oy); Q.addColorStop(0, ton("#b98a4c", k)); Q.addColorStop(1, ton("#8c6230", k)); c.fillStyle = Q; c.beginPath(); c.moveTo(ox, oy); c.arc(ox, oy, R, -Math.PI / 2, 0); c.closePath(); c.fill(); c.strokeStyle = ton("#5a3a1a", k); c.lineWidth = 5; c.stroke();
    c.lineWidth = 2; for (const r of [246, 222, 172, 122, 72]) { c.strokeStyle = ton(r > 200 ? "#e8cc84" : "#6a4620", k); c.beginPath(); c.arc(ox, oy, r, -Math.PI / 2, 0); c.stroke(); } for (let i = 0; i <= 45; i++) { const a = -Math.PI / 2 + i / 45 * Math.PI / 2, u = i % 5 ? 234 : 222; cizgi(c, ton("#e8cc84", k), i % 5 ? 1.2 : 2.4, [[ox + Math.cos(a) * u, oy + Math.sin(a) * u], [ox + Math.cos(a) * 246, oy + Math.sin(a) * 246]]); } for (let i = 1; i < 6; i++) { c.strokeStyle = ton("#6a4620", k); c.lineWidth = 1.4; c.beginPath(); c.arc(ox + i * 40, oy, i * 40, Math.PI, -Math.PI / 2 + i * 0.05); c.stroke(); }
    c.save(); c.translate(-48, 0);
    // sağ duvarda raf: tomarlar, yazmalar; altta masa
    D(c, ton("#5a3a20", k), 208, 474, 270, 12); for (const x of [232, 448]) P(c, ton("#4a2e18", k), [[x, 486], [x + 12, 486], [x + 6, 510]]); c.save(); if (gece) c.globalAlpha = 0.75; yigin(c, 222, 474, 4, 76, 3); tomar(c, 312, 474, 72); tomar(c, 318, 458, 62); yigin(c, 398, 474, 3, 70, 21); c.restore();
    D(c, ton("#4a2e18", k), 216, 640, 16, 138); D(c, ton("#4a2e18", k), 446, 640, 16, 138); D(c, ton("#7a5030", k), 192, 624, 294, 18); D(c, ton("#94663e", k), 192, 624, 294, 5);
    // masadaki müneccim defteri, kum saati ve gök küresi
    P(c, ton("#7a2a24", k), [[300, 624], [306, 604], [386, 604], [392, 624]]); P(c, ton("#e6d8b2", k), [[306, 616], [310, 600], [346, 604], [346, 620]]); P(c, ton("#f0e4c2", k), [[386, 616], [382, 600], [346, 604], [346, 620]]); for (let i = 0; i < 3; i++) cizgi(c, "rgba(60,40,24,.5)", 1.2, [[314, 606 + i * 4], [340, 609 + i * 4]]);
    cizgi(c, ton("#8a6a30", k), 5, [[446, 622], [446, 602]]); E(c, ton("#3d5a7e", k), 446, 572, 31); c.strokeStyle = ton("#d8b86a", k); c.lineWidth = 3; c.beginPath(); c.ellipse(446, 572, 37, 10, -0.4, 0, TAU); c.stroke(); c.lineWidth = 2; c.beginPath(); c.ellipse(446, 572, 12, 31, 0.3, 0, TAU); c.stroke(); for (let i = 0; i < 9; i++) E(c, ton("#f0dca0", k), 446 - 20 + rn(i) * 40, 572 - 18 + rn(i + 5) * 36, 1.7); D(c, ton("#8a6a30", k), 428, 618, 36, 6);
    c.restore();
    karart(c, gece ? 0.6 : 0.34);
  }, (c, t) => {
    const k = gece ? 0.72 : [1, 0.92, 0.8][aksam];
    if (gece) { for (let i = 0; i < 12; i++) E(c, `rgba(255,250,232,${Math.max(0, Math.sin(t * (0.7 + rn(i)) + i * 2)) * 0.8})`, -90 + rn(i + 50) * 180, 66 + rn(i + 60) * 380, 1.9); } else { c.save(); c.beginPath(); c.moveTo(-98, 542); c.lineTo(98, 542); c.lineTo(250, 790); c.lineTo(-10, 790); c.closePath(); const g = c.createLinearGradient(0, 542, 60, 790); g.addColorStop(0, ["rgba(255,240,200,.22)", "rgba(255,190,120,.2)", "rgba(230,140,110,.08)"][aksam]); g.addColorStop(1, "rgba(255,240,200,0)"); c.fillStyle = g; c.fill(); c.restore(); toz(c, t, -60, 240, 280, 460, 18); }
    // rubu tahtasının şakulü hafifçe sallanır
    cizgi(c, "#e8dcc0", 1.6, [[-424, 372 + 8], [-424 + Math.sin(Math.sin(t * 1.3) * 0.05 + 0.16) * 216, 380 + 216]]); E(c, ton("#c9a24a", k), -424 + Math.sin(Math.sin(t * 1.3) * 0.05 + 0.16) * 216, 602, 6, 10);
    c.save(); c.translate(-48, 0);
    // masada pirinç usturlab: örümceği ağır ağır döner
    const ux = 252, uy = 566, r = 42; cizgi(c, ton("#7a5a24", k), 4, [[ux, uy + r], [ux, 624]]); D(c, ton("#7a5a24", k), ux - 20, 618, 40, 6); E(c, ton("#a87e34", k), ux, uy, r); E(c, ton("#d0a950", k), ux, uy, r - 4); for (let i = 0; i < 24; i++) { const q = i / 24 * TAU; cizgi(c, ton("#6e5020", k), 1.4, [[ux + Math.cos(q) * (r - 10), uy + Math.sin(q) * (r - 10)], [ux + Math.cos(q) * (r - 5), uy + Math.sin(q) * (r - 5)]]); }
    c.save(); c.translate(ux, uy); c.rotate(t * 0.12); c.strokeStyle = ton("#7a5a24", k); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 9, 14, 0, TAU); c.stroke(); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, -26); c.quadraticCurveTo(6, -20, 3, -14); c.stroke(); } c.restore(); c.save(); c.translate(ux, uy); c.rotate(-0.6); D(c, ton("#5e431a", k), -r + 5, -2.4, (r - 5) * 2, 4.8); c.restore(); E(c, ton("#5e431a", k), ux, uy, 4); c.strokeStyle = ton("#a87e34", k); c.lineWidth = 4; c.beginPath(); c.arc(ux, uy - r - 8, 8, 0, TAU); c.stroke();
    if (gece || aksam > 1) { D(c, "#e8dcc0", 404, 598, 9, 26); isik(c, 408, 590, 260 * (1 + 0.03 * Math.sin(t * 6)), 0.42); E(c, "#ffdf94", 408, 588, 4, 9 + Math.sin(t * 8)); } c.restore();
  });
}
