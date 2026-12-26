// Kara mühürlü mektuplar (2.24): ilk sabah odanın kapısının altından bir mektup atılır. Beş mektup, beş gizli yazı; her biri elle çözülür:
//  isi (mum ısısıyla çıkan yazı) · ayna (ters yazı, aynada kızaran harfler) · kafes (delikli çark) · golge (fenerle duvarda birleşen gölge) · el (yazının üstünden geç).
//  Son mektupta el, şehzadenin kendi elidir: tarih 1579. O gün gelince tahtta aynı masa, aynı mum bekler (KARA_TAHT, court.js TIMED).
// Kayıt: S.w.kara = { n: okunan mektup, son: gün, bitti: gün, yol: yaz|sakla|yak }. Tahta g.court.kara = yol olarak geçer (main.js → realmui.js).
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, cagriDinle } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen } from "./callout.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { clamp } from "./util.js";
import { k01, has, azHareket } from "./canli.js";
import { TIMED, courtFx as fx } from "./court.js";
import { masaOyunu, masa, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";

const TAU = Math.PI * 2, YAZI = '"Cormorant Garamond", Georgia, serif', ARA = [0, 2, 4, 6, 9];
const K = () => S && S.w.kara;
let acik = 0;
export const karaOn = () => !!acik;
export function karaVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || S.w.chapter >= 3) return false; const m = mod(), g = dayIndex(); if (m < (g ? 450 : 590) || m > 1290) return false;
  const k = K(); return !k || k.bitti == null && g - k.son >= ARA[k.n];
}

// ---- ortak: kâğıt, mum
const kagitYer = O => { const [w, h] = O.b; return h > w ? [20, 116, 320, 300] : [92, 58, 456, 236]; };
function kagit(c, x, y, w, h, a = 1) {
  c.save(); c.globalAlpha *= a; kutu(c, "rgba(0,0,0,.4)", x + 5, y + 7, w, h, 5); kutu(c, "#ead8ac", x, y, w, h, 5); const g = c.createRadialGradient(x + w / 2, y + h / 2, h * 0.2, x + w / 2, y + h / 2, w * 0.62); g.addColorStop(0, "rgba(255,248,220,.55)"); g.addColorStop(1, "rgba(150,96,40,.4)"); c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, 5); c.fill();
  for (const i of [1, 2]) { c.fillStyle = "rgba(120,80,40,.16)"; c.fillRect(x + w * i / 3, y, 1.6, h); c.fillStyle = "rgba(255,255,240,.3)"; c.fillRect(x + w * i / 3 + 1.6, y, 1.4, h); } for (let i = 0; i < 16; i++) oval(c, "rgba(140,90,40,.1)", x + has(i) * w, y + has(i + 20) * h, 2 + has(i + 5) * 7); c.restore();
}
function mum(c, x, y, t, s = 1) { const f = Math.sin(t * 11) * 1.4 + Math.sin(t * 17) * 0.8; isik(c, x, y - 6 * s, 92 * s, "255,176,70", 0.5); kutu(c, "#2a1a20", x - 9 * s, y + 8 * s, 18 * s, 34 * s, 3); kutu(c, "#4a323a", x - 6 * s, y + 9 * s, 4 * s, 31 * s, 2); ciz(c, "#1a0c08", 1.6 * s, [[x, y + 8 * s], [x, y + 2 * s]]); for (const [r, a, b] of [["#ff9a2a", 7, 15], ["#ffd45a", 4.6, 10.5], ["#fff6d8", 2.2, 5]]) { c.fillStyle = r; c.beginPath(); c.moveTo(x - a * s, y); c.quadraticCurveTo(x - a * s * 0.7, y - b * s * 0.7, x + f * s, y - b * s * 1.35); c.quadraticCurveTo(x + a * s * 0.8, y - b * s * 0.6, x + a * s, y); c.arc(x, y, a * s, 0, Math.PI); c.fill(); } }
const oda = (c, w, h) => { masa(c, w, h); const V = c.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, Math.max(w, h) * 0.75); V.addColorStop(0, "rgba(10,4,8,0)"); V.addColorStop(1, "rgba(8,2,8,.8)"); c.fillStyle = V; c.fillRect(-900, -900, w + 1800, h + 1800); };
function goz(c, x, y, s, r) { c.strokeStyle = r; c.lineWidth = s * 0.09; c.lineCap = "round"; c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x, y - s * 0.95, x + s, y); c.quadraticCurveTo(x, y + s * 0.95, x - s, y); c.stroke(); c.beginPath(); c.arc(x, y, s * 0.36, 0, TAU); c.stroke(); oval(c, r, x, y, s * 0.16); for (let i = -2; i < 3; i++) ciz(c, r, s * 0.07, [[x + i * s * 0.34, y - s * 0.6 + Math.abs(i) * s * 0.07], [x + i * s * 0.44, y - s * 0.86 + Math.abs(i) * s * 0.1]]); }

// ---------------------------------------------------------------- 1: ısıyla çıkan yazı
const ISI = {
  kur(O) {
    const [x, y, w, h] = kagitYer(O), E = O.E = 15, nx = O.nx = Math.ceil(w / E), ny = O.ny = Math.ceil(h / E), cv = O.cv = document.createElement("canvas"); cv.width = nx * E * 2; cv.height = ny * E * 2; const c = cv.getContext("2d"); c.scale(2, 2); c.fillStyle = "#5a2a0c"; c.textAlign = "center"; c.textBaseline = "middle";
    const L = _t("BU GECE|UYUMA").split("|"); let b = 74; c.font = `700 ${b}px ${YAZI}`; const en = Math.max(...L.map(s => c.measureText(s).width)); b = Math.min(b, b * (w - 44) / en); c.font = `700 ${b}px ${YAZI}`; L.forEach((s, i) => c.fillText(s, w / 2, h * 0.26 + i * b * 0.94)); goz(c, w / 2, h * 0.84, Math.min(26, h * 0.1), "#5a2a0c");
    const D = c.getImageData(0, 0, cv.width, cv.height).data; O.I = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let v = 0; v < E * 2; v += 3) for (let u = 0; u < E * 2; u += 3) if (D[((j * E * 2 + v) * cv.width + i * E * 2 + u) * 4 + 3] > 60) s++; O.I.push(s > 5); }
    O.H = new Float32Array(nx * ny); O.top = O.I.filter(Boolean).length; O.yan ||= 0; O.del = []; O.el = null; O.onT = O.t; O.say = 0;
  },
  ciz(c, O, t) {
    const [w, h] = O.b, [x, y, pw, ph] = kagitYer(O), dt = clamp(t - O.onT, 0, 0.05), E = O.E; O.onT = t;
    if (O.el && !O.son) { const [ex, ey] = O.el; for (let j = 0; j < O.ny; j++) for (let i = 0; i < O.nx; i++) { const d = Math.hypot(x + (i + 0.5) * E - ex, y + (j + 0.5) * E - ey); if (d > 62) continue; const n = j * O.nx + i; if (O.H[n] < 0) continue; O.H[n] += dt * 2.1 * (1 - d / 62); if (O.H[n] > 2.1) { O.yan++; O.del.push([x + (i + 0.5) * E, y + (j + 0.5) * E, t]); for (let a = 0; a < O.H.length; a++) if (Math.hypot(a % O.nx - i, Math.floor(a / O.nx) - j) < 3) O.H[a] = Math.min(O.H[a], 0.9); O.mesaj = [_t("Fazla tutma, yanar!"), t]; sound("ates"); titre("ihlal"); if (O.yan >= 4) O.bit(false); break; } } }
    if (!O.son) { let s = 0; O.I.forEach((v, i) => { if (v && O.H[i] > 0.5) s++; }); if (Math.floor(s / 8) > O.say) { O.say = Math.floor(s / 8); sound("tik"); } O.oran = s / O.top; if (O.oran > 0.9) O.bit(true); } else if (O.ok) O.I.forEach((v, i) => { O.H[i] = Math.min(1.1, O.H[i] + dt * 1.4); });
    oda(c, w, h); const m = O.el || (h > w ? [w / 2, h - 110] : [w - 46, h * 0.62]); mum(c, m[0], m[1] + 4, t, 1.15); kagit(c, x, y, pw, ph); if (O.el) { c.save(); c.beginPath(); c.roundRect(x, y, pw, ph, 5); c.clip(); c.globalCompositeOperation = "lighter"; isik(c, m[0], m[1], 84 + Math.sin(t * 12) * 3, "255,150,50", 0.5); isik(c, m[0], m[1], 26, "255,230,160", 0.6); c.restore(); }
    c.save(); c.beginPath(); c.roundRect(x, y, pw, ph, 5); c.clip(); for (let j = 0; j < O.ny; j++) for (let i = 0; i < O.nx; i++) { const q = O.H[j * O.nx + i]; if (q < 0.12) continue; if (q > 0.8) { c.fillStyle = `rgba(130,70,20,${0.16 * k01((q - 0.8) / 1.2)})`; c.fillRect(x + i * E, y + j * E, E, E); } c.globalAlpha = k01((q - 0.12) / 0.5); c.drawImage(O.cv, i * E * 2, j * E * 2, E * 2, E * 2, x + i * E, y + j * E, E, E); c.globalAlpha = 1; } c.restore();
    for (const [a, b, z] of O.del) { const r = 17 * k01((t - z) / 0.5), L = []; for (let i = 0; i < 14; i++) { const q = i / 14 * TAU, d = r * (0.8 + has(i + a) * 0.4); L.push([a + Math.cos(q) * d, b + Math.sin(q) * d]); } isik(c, a, b, 40, "255,120,20", 0.7 * (1 - k01((t - z) / 2))); cokgen(c, "#1a0a06", L); ciz(c, t - z < 1.6 ? "#ff9a30" : "#6a3410", 3, [...L, L[0]]); }
    if (O.el) mum(c, m[0], m[1] + 4, t, 0.5);
  },
  bas(O, x, y) { O.el = [x, y]; }, oyna(O, x, y) { O.el = [x, y]; }, birak(O) { O.el = null; },
  ipucu(O) { const [x, y, w, h] = kagitYer(O); return [[x + w * 0.2, y + h * 0.28], [x + w * 0.8, y + h * 0.28]]; },
};

// ---------------------------------------------------------------- 2: ters yazı ve ayna
const AYNA = {
  kur(O) { const [x, y, w, h] = kagitYer(O), S0 = [..._t("GÖLGE")]; O.S = S0; const sira = O.sira ||= S0.map((_, i) => i).sort(() => Math.random() - 0.5); O.N = sira.map((s, i) => ({ s, x: x + w * ((i + 0.5) / S0.length) + (has(i * 7 + 1) - 0.5) * 16, y: y + 46 + has(i * 5 + 2) * (h - 92), b: (O.N && O.N[i] || {}).b || 0, k: 0 })); O.onT = O.t; O.r = 50; },
  ciz(c, O, t) {
    const [w, h] = O.b, [x, y, pw, ph] = kagitYer(O), dt = clamp(t - O.onT, 0, 0.05), n = O.S.length; O.onT = t; oda(c, w, h); mum(c, h > w ? w - 40 : 48, h > w ? 78 : 120, t); kagit(c, x, y, pw, ph);
    const L = _t("Arkanda biri var, şehzadem.|Yürürken durursan o da durur.|Geceleri taşlar üşür,|o üşümez.").split("|"), b = Math.min(27, pw / 12.5), yz = (ters, r) => { c.save(); if (ters) { c.translate(x * 2 + pw, 0); c.scale(-1, 1); } c.font = `italic 600 ${b}px ${YAZI}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = r; L.forEach((s, i) => c.fillText(s, x + pw / 2, y + ph * (0.2 + i * 0.2))); c.restore(); };
    yz(1, "#4a2c18"); const e = O.el || (h > w ? [x + pw * 0.5, y + ph + 60] : [w - 48, 176]);
    c.save(); c.translate(e[0], e[1]); c.rotate(0.6); kutu(c, "#5a3410", -7, O.r - 2, 14, 46, 6); kutu(c, "#d8a83c", -5, O.r, 5, 42, 3); c.restore(); oval(c, "#5a3410", e[0], e[1], O.r + 8); oval(c, "#e0b04a", e[0], e[1], O.r + 6); oval(c, "#8a5a1c", e[0], e[1], O.r + 1);
    c.save(); c.beginPath(); c.arc(e[0], e[1], O.r, 0, TAU); c.clip(); c.fillStyle = dusey(c, ["#f8f0d8", "#d8d0c0"], e[1] - O.r, e[1] + O.r); c.fillRect(e[0] - O.r, e[1] - O.r, O.r * 2, O.r * 2); if (O.el) { yz(0, "rgba(74,44,24,.5)"); for (const q of O.N) if (!q.b) { isik(c, q.x, q.y, 34, "255,40,20", 0.4 + q.k * 0.5); c.font = `700 ${40 + q.k * 12}px ${YAZI}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#b8141c"; c.fillText(O.S[q.s], q.x, q.y + 2); } } c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(e[0] - O.r * 0.4, e[1] - O.r * 0.45, O.r * 0.5, O.r * 0.16, -0.7, 0, TAU); c.fill(); c.restore();
    if (O.el && !O.son) for (const q of O.N) if (!q.b) { const d = Math.hypot(q.x - O.el[0], q.y - O.el[1]); q.k = clamp(q.k + (d < 30 ? dt * 2.2 : -dt * 2), 0, 1); if (q.k >= 1) { q.b = t || 0.01; sound("chime"); titre("tik"); if (O.N.every(v => v.b)) O.bit(true); } }
    const ku = 40, X = w / 2 - (n * ku) / 2, Y = h > w ? y + ph + 118 : h - 52; for (let i = 0; i < n; i++) { kutu(c, "rgba(20,8,8,.85)", X + i * ku + 2, Y, ku - 4, 44, 6); c.strokeStyle = "rgba(232,194,122,.6)"; c.lineWidth = 1.4; c.stroke(); } c.font = `700 32px ${YAZI}`; c.textAlign = "center"; c.textBaseline = "middle";
    for (const q of O.N) if (q.b) { const k = k01((t - q.b) / 0.5), s = 1 - (1 - k) ** 3; c.fillStyle = "#ff6a5a"; c.fillText(O.S[q.s], q.x + (X + q.s * ku + ku / 2 - q.x) * s, q.y + (Y + 24 - q.y) * s); }
  },
  bas(O, x, y) { O.el = [x, y - 14]; }, oyna(O, x, y) { O.el = [x, y - 14]; }, birak() {},
  ipucu(O) { const [x, y, w, h] = kagitYer(O); return O.b[1] > O.b[0] ? [[x + w * 0.5, y + h], [x + w * 0.3, y + h * 0.5]] : [[x + w, 176], [x + w * 0.4, y + h * 0.4]]; },
};

// ---------------------------------------------------------------- 3: delikli çark (kafes yazı)
const HARF = "ABCDEFGHİKLMNOPRSTUVYZ", YON = 18;
const KAFES = {
  kur(O) {
    const [w, h] = O.b; O.K = _t("BEN|SENDEN|BÜYÜK").split("|"); O.n ||= 0; O.top = Math.max(...O.K.map(s => [...s].length)); O.c = h > w ? [180, 300] : [214, 194]; O.R = h > w ? 160 : 144; O.a ??= 0.4; O.r0 = 44; O.ar = (O.R - O.r0 - 12) / Math.max(1, O.top - 1);
    if (!O.D) { const D = [4, 13, 8]; O.D = D; O.H = []; for (let i = 0; i < YON; i++) { const k = D.indexOf(i), s = k < 0 ? "" : O.K[k]; O.H.push([...Array(O.top)].map((_, j) => k < 0 ? HARF[Math.floor(has(i * 31 + j * 7) * HARF.length)] : [...s][j] || "·")); } } O.onT = O.t; O.tut ??= 0;
  },
  ciz(c, O, t) {
    const [w, h] = O.b, [X, Y] = O.c, R0 = O.R, dt = clamp(t - O.onT, 0, 0.05); O.onT = t; oda(c, w, h); mum(c, h > w ? 40 : 34, h > w ? 92 : 100, t); oval(c, "rgba(0,0,0,.45)", X + 4, Y + 8, R0 + 10); oval(c, "#ead8ac", X, Y, R0 + 8);
    const har = (i, r) => { c.save(); c.translate(X, Y); c.rotate(i / YON * TAU); O.H[i].forEach((s, j) => { const d = O.r0 + j * O.ar; c.font = `700 ${Math.min(30, 13 + d * 0.12)}px ${YAZI}`; c.fillStyle = r; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, d, 1); }); c.restore(); };
    for (let i = 0; i < YON; i++) har(i, "#5a3a20"); const he = O.D[O.n] / YON * TAU, fark = O.n < 3 ? Math.abs(((O.a - he) % TAU + TAU * 1.5) % TAU - Math.PI) : 9, yak = k01(1 - fark / 0.5);
    // çark: tahta, bir sıra delik
    c.save(); c.translate(X, Y); c.rotate(O.a); c.beginPath(); c.arc(0, 0, R0 + 4, 0, TAU); for (let j = 0; j < O.top; j++) { const d = O.r0 + j * O.ar, r = Math.min(17, O.ar * 0.49); c.moveTo(d + r, 0); c.arc(d, 0, r, 0, TAU, true); } c.fillStyle = "#6a3a1c"; c.fill("evenodd"); c.strokeStyle = "#e0b04a"; c.lineWidth = 2.4; c.stroke(); for (let i = 0; i < 12; i++) if (i) { const q = i / 12 * TAU; ciz(c, "rgba(224,176,74,.55)", 2, [[Math.cos(q) * 40, Math.sin(q) * 40], [Math.cos(q + 0.12) * 84, Math.sin(q + 0.12) * 84], [Math.cos(q) * (R0 - 8), Math.sin(q) * (R0 - 8)]]); } oval(c, "#c8923a", 0, 0, 26); oval(c, "#8a2430", 0, 0, 21); goz(c, 0, 0, 13, "#ffe2a0"); cokgen(c, "#ffd45a", [[R0 + 3, -9], [R0 + 16, 0], [R0 + 3, 9]]); c.restore();
    if (yak > 0.1) isik(c, X, Y, R0 * 1.3, "255,200,90", yak * 0.3 * (0.8 + 0.2 * Math.sin(t * 9)));
    if (!O.son && O.n < 3) { if (fark < 0.085) { O.tut += dt; if (O.tut > 0.45) { O.a = he; O.bul = [O.n, t]; O.n++; O.tut = 0; sound("kilit"); titre("tamam"); if (O.n >= 3) O.bit(true); } } else O.tut = 0; }
    const x = h > w ? 180 : 500, y0 = h > w ? 494 : 118; c.textAlign = "center"; c.textBaseline = "middle"; O.K.forEach((s, i) => { const y = y0 + i * (h > w ? 34 : 62); if (i < O.n) { const k = O.bul && O.bul[0] === i ? k01((t - O.bul[1]) / 0.4) : 1; c.font = `700 ${(h > w ? 28 : 36) * (1.5 - 0.5 * k)}px ${YAZI}`; c.globalAlpha = k; c.fillStyle = "#ffdf8a"; c.strokeStyle = "#1a0808"; c.lineWidth = 4; c.strokeText(s, x, y); c.fillText(s, x, y); c.globalAlpha = 1; } else for (let j = 0; j < 5; j++) oval(c, "rgba(232,194,122,.5)", x + (j - 2) * 15, y, 3); });
  },
  aci(O, x, y) { return Math.atan2(y - O.c[1], x - O.c[0]); },
  bas(O, x, y) { O.el = this.aci(O, x, y); }, oyna(O, x, y) { if (O.el == null) return; const q = this.aci(O, x, y); let d = q - O.el; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; O.a += d; O.yol = (O.yol || 0) + Math.abs(d); if (O.yol > 0.35) { O.yol = 0; sound("tik"); } O.el = q; }, birak(O) { O.el = null; },
  ipucu(O) { const [X, Y] = O.c, r = O.R * 0.8; return [[X + Math.cos(-0.9) * r, Y + Math.sin(-0.9) * r], [X + Math.cos(0.5) * r, Y + Math.sin(0.5) * r]]; },
};

// ---------------------------------------------------------------- 4: gölgeler birleşir
const RESIM = [
  c => { c.save(); goz(c, 0, 0, 62, "#0c0610"); oval(c, "#0c0610", 0, 0, 20); c.restore(); },
  c => { const r = "#0c0610"; cokgen(c, r, [[-52, 78], [-52, -10], [-40, -10], [-40, -58], [-22, -78], [0, -92], [22, -78], [40, -58], [40, -10], [52, -10], [52, 78], [36, 78], [36, 40], [-36, 40], [-36, 78]]); c.save(); c.globalCompositeOperation = "destination-out"; cokgen(c, "#000", [[-30, -6], [-30, -52], [0, -78], [30, -52], [30, -6], [22, 0], [22, -22], [-22, -22], [-22, 0]]); c.restore(); oval(c, r, 0, -46, 24, 19); oval(c, r, 0, -62, 11, 9); oval(c, r, 0, -24, 11, 14); cokgen(c, r, [[-30, 40], [-24, -8], [0, -16], [24, -8], [30, 40]]); ciz(c, r, 4, [[0, -66], [7, -84]]); },
];
const GOLGE = {
  kur(O) { const [w, h] = O.b; O.n ||= 0; O.A = h > w ? [30, 440, 300, 110] : [70, 262, 500, 74]; O.L = O.L && [clamp(O.L[0], O.A[0], O.A[0] + O.A[2]), clamp(O.L[1], O.A[1], O.A[1] + O.A[3])] || [O.A[0] + O.A[2] * 0.12, O.A[1] + O.A[3] * 0.5]; O.P = RESIM.map(f => { const v = document.createElement("canvas"); v.width = v.height = 440; const c = v.getContext("2d"); c.translate(220, 220); c.scale(2, 2); f(c); return v; }); O.onT = O.t; O.tut = 0; this.hedef(O); },
  hedef(O) { const [x, y, w, h] = O.A; O.H = O.n ? [x + w * 0.3, y + h * 0.7] : [x + w * 0.68, y + h * 0.35]; O.d = [...Array(16)].map((_, i) => (0.55 + has(i * 3 + O.n * 50) * 1.1) * (has(i * 5 + 1 + O.n * 20) < 0.5 ? -1 : 1)); },
  ciz(c, O, t) {
    const [w, h] = O.b, dik = h > w, dt = clamp(t - O.onT, 0, 0.05), [lx, ly] = O.L, X = w / 2, Y = dik ? 230 : 142, B = dik ? 1.5 : 1.12; O.onT = t; c.fillStyle = dusey(c, ["#5a4030", "#7a5a40", "#2a1810"], 0, h); c.fillRect(-900, -900, w + 1800, h + 1800); for (let j = 0; j < 8; j++) for (let i = -8; i < 20; i++) { c.fillStyle = `rgba(20,8,4,${0.1 + has(i * 7 + j) * 0.12})`; c.fillRect(i * 62 + (j % 2) * 31, j * 34, 60, 32); }
    isik(c, X + (lx - X) * 0.3, Y, 330, "255,190,100", 0.5); const u = O.n < 2 ? Math.hypot(lx - O.H[0], ly - O.H[1]) : 0, yk = k01(1 - u / 90); if (O.n < 2 && yk > 0) isik(c, X, Y, 210, "255,230,160", yk * 0.35);
    const r = Math.min(O.n, 1), z = O.n > r ? 0 : 1, dx = (lx - O.H[0]) * z, dy = (ly - O.H[1]) * z, gc = O.gec && t - O.gec < 1.1 ? 1 : 0, P = O.P[gc ? 0 : r]; c.save(); c.globalAlpha = gc ? 1 - k01((t - O.gec - 0.7) / 0.4) : 0.82;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const d = gc || O.son ? 0 : O.d[j * 4 + i], s = 110; c.drawImage(P, i * s, j * s, s, s, X + (-110 + i * 55 - (gc ? 0 : dx * d * 0.62)) * B, Y + (-110 + j * 55 - (gc ? 0 : dy * d * 0.9)) * B, 55 * B + 0.5, 55 * B + 0.5); } c.restore();
    if (O.son && O.ok) { isik(c, X, Y, 150, "255,60,30", 0.22 + 0.1 * Math.sin(t * 6)); for (const s of [-1, 1]) oval(c, "#ff5a3a", X + s * 8 * B, Y - 45 * B, 2.6 * B, 1.7 * B); }
    kutu(c, "#3a1c10", O.A[0] - 24, O.A[1] - 8, O.A[2] + 48, O.A[3] + 24, 12); kutu(c, "#5a2e18", O.A[0] - 20, O.A[1] - 5, O.A[2] + 40, O.A[3] + 16, 10); for (let i = 0; i < 9; i++) { const q = O.A[0] + (i + 0.5) * O.A[2] / 9, s = Math.sin(t * 1.4 + i) * 2, y = O.A[1] - (dik ? 52 : 30) - has(i + 3) * 12; ciz(c, "rgba(30,14,8,.7)", 1, [[q, -20], [q + s, y]]); c.save(); c.translate(q + s, y); c.rotate(s * 0.08); cokgen(c, "#ead8ac", [[-11, 0], [9, -3], [13, 14], [-4, 20]]); ciz(c, "#8a6a40", 1.2, [[-6, 6], [7, 4]]); c.restore(); }
    isik(c, lx, ly, 120, "255,190,90", 0.75); mum(c, lx, ly - 2, t, 0.9); kutu(c, "rgba(224,176,74,.95)", lx - 15, ly + 24, 30, 6, 3); c.strokeStyle = "#e0b04a"; c.lineWidth = 2.4; c.beginPath(); c.roundRect(lx - 14, ly - 22, 28, 48, 8); c.stroke(); c.beginPath(); c.arc(lx, ly - 24, 8, Math.PI, 0); c.stroke();
    if (!O.son && O.n < 2 && !gc) { if (u < 11) { O.tut += dt; if (O.tut > 0.4) { O.tut = 0; O.n++; sound("def"); titre("tamam"); if (O.n >= 2) O.bit(true); else { O.gec = t; this.hedef(O); } } } else O.tut = 0; }
  },
  git(O, x, y) { const [a, b, w, h] = O.A; O.L = [clamp(x, a, a + w), clamp(y, b, b + h)]; }, bas(O, x, y) { this.git(O, x, y); }, oyna(O, x, y) { this.git(O, x, y); }, birak() {},
  ipucu(O) { const [a, b, w, h] = O.A; return [[a + w * 0.15, b + h * 0.5], [a + w * 0.6, b + h * 0.5]]; },
};

// ---------------------------------------------------------------- 5: yazının üstünden geç (tahtta da bu oynanır)
const duz = Q => { const L = []; for (let i = 0; i < Q.length - 1; i++) { const a = Q[Math.max(0, i - 1)], b = Q[i], d = Q[i + 1], e = Q[Math.min(Q.length - 1, i + 2)]; for (let k = 0; k < 9; k++) { const u = k / 9, f = j => 0.5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3); L.push([f(0), f(1)]); } } L.push(Q[Q.length - 1]); return L; };
const TUGRA = [[[78, 118], [104, 138], [150, 142], [198, 132], [232, 108], [222, 92], [196, 104], [176, 124]], [[150, 122], [148, 74], [150, 22], [164, 34], [166, 108], [172, 60], [176, 18], [190, 32], [192, 100], [198, 56], [204, 24], [218, 40], [220, 92]], [[214, 88], [150, 62], [70, 54], [22, 84], [30, 128], [84, 154], [170, 158], [250, 134], [292, 92]]].map(duz);
export function tugraCiz(c, x, y, s, r, kac = 99, w = 5) { c.save(); c.translate(x, y); c.scale(s, s); let n = 0; for (const Q of TUGRA) { const L = Q.slice(0, Math.max(0, Math.ceil((kac - n) * Q.length))); if (L.length > 1) ciz(c, r, w, L); n++; } c.restore(); }
const EL = {
  kur(O) { const [w, h] = O.b, dik = h > w; O.s = dik ? 1.02 : 1.3; O.o = dik ? [20, 226] : [118, 76]; O.i ||= 0; O.k ||= 0; },
  nok(O, i, k) { const p = TUGRA[i][k]; return [O.o[0] + p[0] * O.s, O.o[1] + p[1] * O.s]; },
  ciz(c, O, t) {
    const [w, h] = O.b, dik = h > w; oda(c, w, h); mum(c, dik ? 44 : 40, dik ? 96 : 110, t); kagit(c, dik ? 12 : 84, dik ? 160 : 54, dik ? 336 : 472, dik ? 262 : 246); c.font = `italic 600 ${dik ? 17 : 19}px ${YAZI}`; c.textAlign = "center"; c.fillStyle = "rgba(74,44,24,.75)"; c.fillText(O.esya === "taht" ? _t("Bu gece uyuma.") : _t("Mart 1579, Topkapı"), dik ? 180 : 320, dik ? 196 : 82);
    c.save(); c.setLineDash([2, 9]); TUGRA.forEach((Q, i) => ciz(c, i === O.i ? "rgba(120,60,20,.75)" : "rgba(120,60,20,.32)", 3.4, Q.map((_, k) => this.nok(O, i, k)))); c.restore();
    for (let i = 0; i <= Math.min(O.i, 2); i++) { const L = TUGRA[i].slice(0, i < O.i ? 999 : O.k + 1).map((_, k) => this.nok(O, i, k)); if (L.length > 1) { ciz(c, "#1a0c08", 7.6, L); ciz(c, O.son && O.ok ? `rgba(255,${120 + Math.sin(t * 8) * 40},40,.95)` : "#6a2a12", 2.4, L); } }
    if (O.i < 3) { const [x, y] = this.nok(O, O.i, O.k), v = 0.5 + 0.5 * Math.sin(t * 5); c.strokeStyle = "#c8202a"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 12 + v * 5, 0, TAU); c.stroke(); oval(c, "rgba(200,32,42,.35)", x, y, 9); const e = O.el || [x + 4, y - 4]; c.save(); c.translate(e[0], e[1]); c.rotate(0.7); cokgen(c, "#2a1408", [[0, 0], [-4, -16], [4, -16]]); kutu(c, "#c8923a", -4.5, -78, 9, 63, 3); kutu(c, "#ffdf9a", -2.5, -76, 2.6, 58, 1); c.restore(); }
  },
  yuru(O, x, y) { O.el = [x, y]; if (O.i > 2) return; let n = 0; while (O.i < 3 && n++ < 14) { const [a, b] = this.nok(O, O.i, O.k); if (Math.hypot(a - x, b - y) > 24) break; O.k++; if (O.k % 9 === 0) sound("page"); if (O.k >= TUGRA[O.i].length - 1) { O.i++; O.k = 0; O.el = null; sound("chime"); titre("tik"); if (O.i > 2) O.bit(true); break; } } },
  bas(O, x, y) { O.bk = O.i; this.yuru(O, x, y); }, oyna(O, x, y) { if (O.bk !== O.i) return; this.yuru(O, x, y); }, birak(O) { O.el = null; },
  ipucu(O) { return [this.nok(O, 0, 0), this.nok(O, 0, 24)]; },
};

const OYN = [ISI, AYNA, KAFES, GOLGE, EL], BAS = [() => _t("Mumu kâğıdın altında gezdir"), () => _t("Aynayı yazının üstünde gezdir"), () => _t("Çarkı çevir, kelimeyi bul"), () => _t("Feneri gezdir, gölgeyi birleştir"), () => _t("İmzanın üstünden geç")];
const IYI = [() => _t("Yazı ortaya çıktı!"), () => _t("Kelime tamam!"), () => _t("Çark konuştu!"), () => _t("Biri sana bakıyor"), () => _t("Bu senin elin!")];
export const karaOyna = (n, o = {}) => masaOyunu(null, { tur: "kara", esya: o.taht ? "taht" : "", Y: OYN[n], bas: BAS[n](), iyi: o.taht ? _t("Mektup hazır") : IYI[n](), kotu: _t("Mum söndü."), cik: _t("Bırak"), sure: [55, 60, 75, 60, 60][n] });

// ---------------------------------------------------------------- hikâye
function kapiArt(c, w, h, t) {   // karanlık oda, kapının altından sızan ışık, kayan mektup, kapının ardında iki ayak
  c.fillStyle = dusey(c, ["#140a18", "#2a141a"], 0, h); c.fillRect(0, 0, w, h); const X = w * 0.5, kw = Math.min(w * 0.42, h * 0.72), y = h * 0.7; kutu(c, "#3a1c10", X - kw / 2 - 10, -20, kw + 20, y + 20, 0); kutu(c, dusey(c, ["#5a2e18", "#7a4424"], 0, y), X - kw / 2, -20, kw, y + 16, 0); for (let j = 0; j < 3; j++) for (const s of [-1, 1]) { c.strokeStyle = "rgba(224,176,74,.45)"; c.lineWidth = 2; c.strokeRect(X + (s < 0 ? -kw * 0.44 : kw * 0.06), h * 0.05 + j * h * 0.2, kw * 0.38, h * 0.16); } oval(c, "#e0b04a", X + kw * 0.02, h * 0.42, 6);
  const f = 0.8 + 0.2 * Math.sin(t * 5); c.fillStyle = `rgba(255,190,90,${f})`; c.fillRect(X - kw / 2, y - 6, kw, 7); const g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, `rgba(255,170,70,${0.5 * f})`); g.addColorStop(1, "rgba(255,170,70,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(X - kw / 2, y); c.lineTo(X + kw / 2, y); c.lineTo(X + kw * 0.85, h); c.lineTo(X - kw * 0.85, h); c.fill();
  const git = k01((t - 2.6) / 1.2); for (const s of [-1, 1]) { const a = X + s * kw * 0.1 + git * kw * 0.6; if (a < X + kw * 0.5) { c.fillStyle = "#1a0a08"; c.fillRect(a - 9, y - 6, 18, 7); cokgen(c, "rgba(10,4,6,.55)", [[a - 9, y], [a + 9, y], [a + 26 * s + 16, h], [a + 26 * s - 16, h]]); } }
  const k = k01((t - 0.5) / 0.9), s = h * 0.12; c.save(); c.translate(X - kw * 0.04, y + (h * 0.17) * (1 - (1 - k) ** 3)); c.rotate(-0.12 * k); c.scale(1, 0.62); if (k > 0) { kutu(c, "rgba(0,0,0,.45)", -s * 1.5 + 4, -s + 6, s * 3, s * 2, 3); kutu(c, "#ead8ac", -s * 1.5, -s, s * 3, s * 2, 3); ciz(c, "#b89a68", 2, [[-s * 1.5, -s], [0, s * 0.2], [s * 1.5, -s]]); oval(c, "#0c0608", 0, s * 0.15, s * 0.5); oval(c, "#2c1a20", -1, s * 0.12, s * 0.4); goz(c, 0, s * 0.13, s * 0.26, "#8a6a70"); } c.restore();
}
function sonArt(c, w, h, t) { c.fillStyle = "#1a0a0c"; c.fillRect(0, 0, w, h); c.save(); const s = Math.min(w / 380, h / 250); c.translate(w / 2 - 190 * s, h / 2 - 125 * s); c.scale(s, s); isik(c, 190, 120, 260, "255,170,70", 0.4); kagit(c, 26, 18, 328, 206); c.font = `italic 600 18px ${YAZI}`; c.textAlign = "center"; c.fillStyle = "#5a3a20"; c.fillText(_t("Mart 1579, Topkapı"), 190, 44); tugraCiz(c, 40, 48, 1, "#1a0c08", azHareket() ? 99 : Math.min(3, t * 1.1), 6); mum(c, 336, 172, t, 0.8); c.restore(); }
const SOZ = [
  () => _t("Tek satır: \"Bu gece uyuma.\" Altında bir göz.\n\nKapıyı açtın. Koridor bomboş."),
  () => _t("Aynada tek kelime kaldı: GÖLGE.\n\nBiri seni uyarıyor. Adını yazmaya korkuyor."),
  () => _t("Çark üç kelime söyledi: BEN, SENDEN, BÜYÜK.\n\nYazan, odandaki çatlağı bile biliyor. Bu odada büyümüş gibi."),
  () => _t("Duvarda bir taht belirdi. Üstünde biri oturuyor.\n\nBaşını senin gibi eğiyor."),
];
const DEFTER = [() => _t("Kapımın altından kara mühürlü bir mektup atıldı. Mum ısısında yazı çıktı: \"Bu gece uyuma.\""), () => _t("İkinci mektup ters yazılmış. Aynada bir kelime kızardı: GÖLGE."), () => _t("Üçüncü mektupta delikli bir çark vardı. Üç kelime söyledi: BEN, SENDEN, BÜYÜK. Yazan beni tanıyor."), () => _t("Dördüncü mektup parça parçaydı. Fenerin önünde bir taht çizdiler.")];
async function oku() {
  acik = 1; let r; const k0 = K() || { n: 0, son: -1 }, n = k0.n; try { r = await karaOyna(n); } finally { acik = 0; } if (!r) return r === false ? _t("Mum söndü, yazı çıkmadı. Mektup masanda duruyor.") : null;
  const k = S.w.kara ||= k0; k.n = n + 1; k.son = dayIndex(); addCounter("kara"); growTrait("gozlem", 1.4); growTrait("zeka", 0.8); earn(10 + n * 4, _t("Kara mühürlü mektup")); let s; if (n < 4) { journal(DEFTER[n](), "gozlem", ["sir"]); s = SOZ[n](); } else s = await sonu(k); save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("kara_bitti"); journal(_t("Son mektup benim elimle yazılmış. Tarihi yıllar sonrası. Altında bir padişah imzası var: benim adım."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "kara_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Mektupları sen yazmışsın"), text: _t("El senin elin. Tarih 1579. İmza bir padişahın: adı senin adın. Mürekkep hâlâ ıslak."), art: sonArt, buttons: [
    { text: _t("Altına cevap yaz"), main: true, fn: () => { k.yol = "yaz"; growTrait("siyasi", 2.5); ver(_t("\"Uyumadım,\" yazdın. Sabah kâğıt masada yoktu.")); } },
    { text: _t("Beşini de sakla"), fn: () => { k.yol = "sakla"; growTrait("sabir", 2.5); ver(_t("Mektupları döşemenin altına koydun. Bir gün o masaya oturursan ne yazacağını biliyorsun.")); } },
    { text: _t("Hepsini yak"), fn: () => { k.yol = "yak"; growTrait("cesaret", 2.5); ver(_t("Beş mektup birden tutuştu. Dumanda bir an bir yüz belirdi: yaşlı, sakallı, senin yüzün.")); } },
  ] }));
}
async function ac(sc) { soylendi = dayIndex(); const s = await oku(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Kara mühürlü mektup"), minutes: 10, kind: "zihinsel", mental: 1, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "oda" && R.kara) { R.kara = 0; if (karaVar()) setTimeout(() => R.scene && !acik && ac(sc), 350); } return null; });
sceneExtras.push((sc, yer) => yer !== "oda" || !karaVar() ? null : { text: "★ " + _t("Kara mühürlü mektubu aç"), fn: () => ac(sc) });
let soylendi = -1;
cagriDinle(() => {   // günde bir kez haber verir
  if (!karaVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "kara", kind: "call", kicker: _t("Odanın kapısı"), title: [_t("Kapının altından kara mühürlü bir mektup kaydı"), _t("Bir mektup daha. Bu kez yazı ters"), _t("Üçüncü mektubun içinde delikli bir çark var"), _t("Mektup parça parça. Işığa tut"), _t("Son mektup. Mürekkebi hâlâ ıslak")][n], art: kapiArt, buttons: [{ text: _t("Mektubu aç"), main: true, fn: () => { R.kara = 1; hooks.goPlace && hooks.goPlace("oda"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});

// ---------------------------------------------------------------- 1579: aynı masa, tahttaki el
export const karaTaht = (g, r) => { const C = g.court; if (r) { fx.pres(g, 5); C.nizam = Math.min(100, C.nizam + 6); C.karaYaz = 1; return _t("Mektubu kapının altına ittin. Öte yandan küçük ayak sesleri geldi. (Nizam +6)"); } return _t("Kalem elinden düştü. Kâğıt boş kaldı."); };
TIMED.push({ id: "kara79", y: 1579, m: 2, ok: g => !!(g.court && g.court.kara), sc: g => ({ bg: "gece", who: [], nes: "mektup", t: _t("Gece yarısı. Masanda kara bir mum, boş bir kâğıt. Bu geceyi tanıyorsun."),
  x: g.court.kara === "yak" ? _t("Yaktığın beş mektup da orada, tek leke yok. Kapının altından çocuk nefesi geliyor.") : _t("Kapının altından bir çocuğun nefesi geliyor. Kütahya'daki odanın kapısı bu."), ch: [
    { t: _t("Otur, ona yaz"), main: true, oyun: "kara" },
    { t: _t("Kapıyı aç"), fx: g => { fx.pres(g, 2); return _t("Koridor boş. Yerde bir çocuk terliği duruyor: seninki."); } },
    { t: _t("Mumu söndür"), fx: g => { g.court.nizam = Math.max(5, g.court.nizam - 3); return _t("Karanlıkta biri güldü: \"Geçen sefer de böyle yaptın.\" (Nizam -3)"); } }] }) });
