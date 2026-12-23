// Yıllar akarken görülen İstanbul (1.35): şehrin silueti ve padişahın diktirdiği eserler.
import { galley, banner } from "./worldmap.js";
import { asker } from "./asker.js";
import { person } from "./life.js";

const TAU = Math.PI * 2;
export const rs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const k01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const lin = (c, y0, y1, ...st) => { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach(([o, r]) => g.addColorStop(o, r)); return g; };
const isik = (c, x, y, r, renk, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const P = (c, renk, ...n) => { c.fillStyle = renk; c.beginPath(); n.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const O = (c, renk, x, y, a, b = a) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };

// ============================================================ İstanbul'un eserleri (0,0: taban ortası; s: genişlik)
const kubbe = (c, x, y, r, renk = "#7f8fa3") => { c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill(); c.fillStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.arc(x - r * 0.25, y, r * 0.55, Math.PI, Math.PI * 1.6); c.lineTo(x - r * 0.25, y); c.fill(); c.strokeStyle = "#e0b04a"; c.lineWidth = Math.max(1, r * 0.09); c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y - r * 1.3); c.stroke(); };
const minare = (c, x, y, w, h) => { c.fillStyle = "#efe4cc"; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = "#cdbd98"; c.fillRect(x, y - h, w / 2, h); c.fillStyle = "#dccca6"; c.fillRect(x - w, y - h * 0.72, w * 2, h * 0.035); P(c, "#66768a", [x - w * 0.7, y - h], [x + w * 0.7, y - h], [x, y - h * 1.24]); };
const duvar = (c, x, y, w, h, r = "#e9dcbf") => { c.fillStyle = r; c.fillRect(x, y - h, w, h); c.fillStyle = "rgba(90,60,30,.14)"; c.fillRect(x + w * 0.6, y - h, w * 0.4, h); };
const pencere = (c, x, y, w, h, n, r = "#5a6a7a") => { for (let i = 0; i < n; i++) { const a = w / n, px = x + a * (i + 0.5); c.fillStyle = r; c.beginPath(); c.moveTo(px - a * 0.24, y); c.lineTo(px - a * 0.24, y - h * 0.6); c.quadraticCurveTo(px, y - h * 1.2, px + a * 0.24, y - h * 0.6); c.lineTo(px + a * 0.24, y); c.fill(); } };
export const YAPI = {
  cami(c, s) { for (const d of [-0.46, 0.46]) minare(c, d * s, 0, s * 0.045, s * 0.82); duvar(c, -s * 0.36, 0, s * 0.72, s * 0.24); pencere(c, -s * 0.34, -s * 0.04, s * 0.68, s * 0.12, 7); for (const d of [-0.25, 0.25]) kubbe(c, d * s, -s * 0.24, s * 0.12); duvar(c, -s * 0.24, -s * 0.24, s * 0.48, s * 0.1, "#ddcfae"); kubbe(c, 0, -s * 0.33, s * 0.23); for (const d of [-0.32, 0.32]) minare(c, d * s, 0, s * 0.04, s * 0.68); },
  carsi(c, s) { duvar(c, -s * 0.48, 0, s * 0.96, s * 0.22, "#d8bd8c"); for (let i = 0; i < 6; i++) kubbe(c, -s * 0.4 + i * s * 0.16, -s * 0.22, s * 0.08, "#a86a4a"); for (let i = 0; i < 5; i++) { c.fillStyle = ["#b8302c", "#2a6a9a", "#d8a43a", "#3a8a5a", "#8a3a7a"][i]; P(c, c.fillStyle, [-s * 0.45 + i * s * 0.19, -s * 0.13], [-s * 0.3 + i * s * 0.19, -s * 0.13], [-s * 0.28 + i * s * 0.19, -s * 0.06], [-s * 0.47 + i * s * 0.19, -s * 0.06]); } },
  kisla(c, s, t = 0) { duvar(c, -s * 0.46, 0, s * 0.92, s * 0.28, "#d6c4a0"); pencere(c, -s * 0.44, -s * 0.12, s * 0.88, s * 0.1, 8, "#6a3a2a"); P(c, "#a4492f", [-s * 0.5, -s * 0.28], [s * 0.5, -s * 0.28], [s * 0.4, -s * 0.4], [-s * 0.4, -s * 0.4]); duvar(c, -s * 0.09, 0, s * 0.18, s * 0.46, "#e9dcbf"); banner(c, 0, -s * 0.45, s * 0.2, "#b3312c", t, "osm"); },
  medrese(c, s) { duvar(c, -s * 0.44, 0, s * 0.88, s * 0.2); pencere(c, -s * 0.42, 0, s * 0.84, s * 0.13, 6); for (let i = 0; i < 6; i++) kubbe(c, -s * 0.36 + i * s * 0.144, -s * 0.2, s * 0.065); duvar(c, -s * 0.13, 0, s * 0.26, s * 0.33, "#f3e8cf"); pencere(c, -s * 0.13, 0, s * 0.26, s * 0.24, 1, "#2f6a8a"); kubbe(c, 0, -s * 0.33, s * 0.12); },
  kopru(c, s) { c.fillStyle = "#c9b48c"; c.beginPath(); c.moveTo(-s * 0.5, 0); c.lineTo(-s * 0.5, -s * 0.1); c.quadraticCurveTo(0, -s * 0.38, s * 0.5, -s * 0.1); c.lineTo(s * 0.5, 0); for (let i = 3; i >= 0; i--) { const x0 = -s * 0.44 + i * s * 0.22, k = i === 1 || i === 2 ? 0.2 : 0.12; c.lineTo(x0 + s * 0.2, 0); c.quadraticCurveTo(x0 + s * 0.1, -s * k * 1.7, x0, 0); } c.closePath(); c.fill(); c.strokeStyle = "#8a7448"; c.lineWidth = s * 0.02; c.beginPath(); c.moveTo(-s * 0.5, -s * 0.11); c.quadraticCurveTo(0, -s * 0.39, s * 0.5, -s * 0.11); c.stroke(); },
  tersane(c, s, t = 0) { for (let i = 0; i < 3; i++) { const x = -s * 0.32 + i * s * 0.32; c.fillStyle = "#c8a878"; c.beginPath(); c.moveTo(x - s * 0.15, 0); c.lineTo(x - s * 0.15, -s * 0.2); c.quadraticCurveTo(x, -s * 0.42, x + s * 0.15, -s * 0.2); c.lineTo(x + s * 0.15, 0); c.fill(); c.fillStyle = "#3a2618"; c.beginPath(); c.moveTo(x - s * 0.11, 0); c.lineTo(x - s * 0.11, -s * 0.17); c.quadraticCurveTo(x, -s * 0.33, x + s * 0.11, -s * 0.17); c.lineTo(x + s * 0.11, 0); c.fill(); } galley(c, 0, -s * 0.02, s * 0.42, "#b3312c", t, 1); },
  sifahane(c, s) { duvar(c, -s * 0.4, 0, s * 0.8, s * 0.26, "#f1ead9"); pencere(c, -s * 0.38, -s * 0.05, s * 0.76, s * 0.12, 6, "#4a8a7a"); P(c, "#4f8f82", [-s * 0.45, -s * 0.26], [s * 0.45, -s * 0.26], [s * 0.36, -s * 0.35], [-s * 0.36, -s * 0.35]); kubbe(c, 0, -s * 0.35, s * 0.15, "#5fa394"); },
  kosk(c, s) { duvar(c, -s * 0.3, 0, s * 0.6, s * 0.12, "#cdbd98"); duvar(c, -s * 0.36, -s * 0.12, s * 0.72, s * 0.24, "#a83a34"); pencere(c, -s * 0.35, -s * 0.15, s * 0.7, s * 0.16, 7, "#ffe2a0"); P(c, "#5a6b7e", [-s * 0.48, -s * 0.36], [s * 0.48, -s * 0.36], [s * 0.14, -s * 0.52], [-s * 0.14, -s * 0.52]); c.fillStyle = "#e0b04a"; c.fillRect(-s * 0.012, -s * 0.62, s * 0.024, s * 0.1); },
  kemer(c, s) { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = -s * 0.5 + i * s / 6, y = -r * s * 0.21; c.fillStyle = r ? "#d8c498" : "#c9b286"; c.beginPath(); c.rect(x, y - s * 0.22, s / 6 + 0.5, s * 0.22); c.moveTo(x + s * 0.13, y); c.lineTo(x + s * 0.13, y - s * 0.1); c.quadraticCurveTo(x + s * 0.083, y - s * 0.21, x + s * 0.036, y - s * 0.1); c.lineTo(x + s * 0.036, y); c.closePath(); c.fill("evenodd"); } c.fillStyle = "#5aa6c8"; c.fillRect(-s * 0.5, -s * 0.445, s, s * 0.025); },
  kule(c, s, t = 0) { duvar(c, -s * 0.09, 0, s * 0.18, s * 0.56, "#e4d3ae"); duvar(c, -s * 0.13, -s * 0.54, s * 0.26, s * 0.07, "#cbb88e"); c.save(); c.globalCompositeOperation = "screen"; isik(c, 0, -s * 0.66, s * (0.32 + Math.sin(t * 4) * 0.03), "255,200,90", 0.8); c.restore(); c.fillStyle = "#ffd76a"; c.fillRect(-s * 0.06, -s * 0.7, s * 0.12, s * 0.1); P(c, "#8a3a2a", [-s * 0.11, -s * 0.7], [s * 0.11, -s * 0.7], [0, -s * 0.86]); },
};
export const YERLER = [[0.5, 0.5, 1.15], [0.24, 0.53, 1], [0.76, 0.52, 1], [0.38, 0.6, 0.8], [0.63, 0.61, 0.8], [0.1, 0.6, 0.85], [0.9, 0.6, 0.85], [0.5, 0.68, 0.7], [0.25, 0.7, 0.75], [0.76, 0.7, 0.75]];
// yeni: { id, k } yapılmakta olan eser
export function sehirSahne(c, w, h, t, yapi, o = {}) {
  const kis = o.kis, su = h * 0.72, sx = w < h ? 0.42 : 0.24, S = w * sx;
  c.fillStyle = lin(c, 0, su, [0, kis ? "#7f97b5" : "#e98a52"], [0.45, kis ? "#c4d0dc" : "#f8c67e"], [1, kis ? "#eef2f4" : "#fdebc0"]); c.fillRect(0, 0, w, su);
  O(c, "rgba(255,246,214,.95)", w * 0.72, h * 0.3, h * 0.055); c.save(); c.globalCompositeOperation = "screen"; isik(c, w * 0.72, h * 0.3, h * 0.42, "255,214,140", 0.7); c.restore();
  for (let i = 0; i < 5; i++) { const x = ((rs(i) + t * 0.004) % 1.2 - 0.1) * w, y = h * (0.12 + rs(i + 4) * 0.2); for (const q of [-1, 0, 1]) O(c, "rgba(255,240,220,.4)", x + q * h * 0.08, y, h * 0.1, h * 0.025); }
  c.fillStyle = kis ? "#a9b7c4" : "#c0906a"; c.beginPath(); c.moveTo(0, su); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * w, h * (0.5 - 0.06 * Math.sin(i * 0.33) - 0.03 * Math.sin(i * 0.9))); c.lineTo(w, su); c.fill();
  c.fillStyle = kis ? "#dfe7ec" : "#8d8a56"; c.beginPath(); c.moveTo(0, su); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * w, h * (0.56 - 0.05 * Math.sin(i * 0.26 + 0.6))); c.lineTo(w, su); c.fill();
  // evler
  const ev = Math.round(w / 20); for (let r = 0; r < 3; r++) for (let i = 0; i < ev; i++) { const x = (i + rs(i + r * 50)) / ev * w, y = h * (0.585 + r * 0.052), e = h * (0.035 + rs(i + r * 9) * 0.02); c.fillStyle = ["#e8d6b4", "#d8b890", "#c99c78", "#efe2c8"][(i + r) % 4]; c.fillRect(x, y - e, e * 1.1, e * 1.1); P(c, kis ? "#f2f5f7" : "#a5452e", [x - e * 0.15, y - e], [x + e * 1.25, y - e], [x + e * 0.85, y - e * 1.5], [x + e * 0.25, y - e * 1.5]); if (rs(i * 3 + r) > 0.6) { c.fillStyle = "#6b4a2a"; c.fillRect(x + e * 0.4, y - e * 0.7, e * 0.25, e * 0.35); } if (rs(i * 7 + r) > 0.86) P(c, "#33553a", [x + e * 1.5, y - e * 2.2], [x + e * 1.8, y], [x + e * 1.2, y]); }
  yapi.forEach((id, i) => { const [x, y, k] = YERLER[i % 10]; c.save(); c.translate(x * w, y * h + h * 0.03); (YAPI[id] || YAPI.cami)(c, S * k * 0.62, t); c.restore(); });
  if (o.yeni) { const [x, y, k] = YERLER[yapi.length % 10], s = S * k * 0.62, X = x * w, Y = y * h + h * 0.03, u = o.yeni.k; c.save(); c.translate(X, Y); c.save(); c.beginPath(); c.rect(-s, -s * 1.15 * u, s * 2, s * 1.2); c.clip(); YAPI[o.yeni.id](c, s, t); c.restore();
    if (u < 1) { c.strokeStyle = "#7a5228"; c.lineWidth = Math.max(1.5, s * 0.014); for (let q = -2; q <= 2; q++) { c.beginPath(); c.moveTo(q * s * 0.24, 0); c.lineTo(q * s * 0.24, -s * (u + 0.14)); c.stroke(); } for (let q = 0; q <= u * 5 + 0.6; q++) { c.beginPath(); c.moveTo(-s * 0.52, -q * s * 0.2); c.lineTo(s * 0.52, -q * s * 0.2); c.stroke(); } for (let q = 0; q < 3; q++) person(c, (q - 1) * s * 0.3, -Math.floor(u * 5) * s * 0.2, s * 0.2, { t, act: "carry", dir: q % 2 ? 1 : -1, robe: ["#8a4a2a", "#3a6a7a", "#7a6a3a"][q], seed: q, kal: true }); }
    c.restore(); }
  // deniz
  c.fillStyle = lin(c, su, h, [0, kis ? "#86a3b5" : "#d99a62"], [0.3, kis ? "#567d94" : "#6a8f96"], [1, "#1f4a5e"]); c.fillRect(0, su, w, h - su);
  c.strokeStyle = "rgba(255,240,205,.5)"; c.lineWidth = 1.5; for (let i = 0; i < 46; i++) { const y = su + (h - su) * rs(i) ** 1.3, x = (rs(i + 8) * w + Math.sin(t * 0.7 + i) * 14), l = 8 + rs(i + 5) * 26 * ((y - su) / (h - su) + 0.3); c.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t + i)); c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y); c.stroke(); } c.globalAlpha = 1;
  galley(c, ((t * 0.016 + 0.1) % 1.3 - 0.15) * w, su + (h - su) * 0.45, h * 0.13, "#b3312c", t, 1);
}

const AK = new Map();   // yürüyen askerin hazır kareleri
export function askerR(c, s, renk, o) {
  const d = Math.min(3, c.getTransform().d || 1), f = Math.floor(o.t * 9 / TAU * 8) & 7, k = [Math.round(s * 2), renk, o.cult, o.walk, o.silah, f, d].join(); let r = AK.get(k);
  if (!r) { if (AK.size > 260) AK.clear(); r = document.createElement("canvas"); r.width = Math.ceil(s * 1.7 * d); r.height = Math.ceil(s * 2 * d); const g = r.getContext("2d"); g.scale(d, d); g.translate(s * 0.85, s * 1.7); asker(g, 0, 0, s, renk, { ...o, t: f / 8 * TAU / 9 }); AK.set(k, r); }
  c.drawImage(r, -s * 0.85, -s * 1.7, r.width / d, r.height / d);
}
