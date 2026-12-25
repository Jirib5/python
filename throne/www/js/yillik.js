// Yıllık işler elinde (2.23): her yıl gelen dört iş bir yıl eski hâliyle, bir yıl oyunla gelir (gelenek.js seçeneği ekler).
//  surre (kervanı kuyudan kuyuya götür) · irsaliye (dolu sandığı gözden kaçırma) · arzuhal (aynı elden çıkan mühürleri bul) · harac (kırpık altını yakala).
import { _t } from "./i18n.js";
import { T, courtFx as fx, scaledCost } from "./court.js";
import { logEv } from "./realm.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { masaOyunu, masa } from "./delil.js";
import { nesneSade } from "./nesne.js";
import { oval, ciz, cokgen, kutu, dusey, isik, yildiz } from "./mektepsayfa.js";
import { azHareket, k01, cik } from "./canli.js";

const TAU = Math.PI * 2, kar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), rn = (a, b) => a + Math.random() * (b - a);
const nokta = (c, n, m, x, y) => { for (let i = 0; i < m; i++) { oval(c, "rgba(0,0,0,.45)", x + (i - (m - 1) / 2) * 20, y, 7, 7); oval(c, i < n ? "#ffd45a" : "rgba(255,240,200,.3)", x + (i - (m - 1) / 2) * 20, y, 5, 5); } };
const canYer = O => { const [w, h] = O.b; return h > w ? [w / 2, 70] : [90, 26]; };
const can = (c, O) => nokta(c, 3 - O.kot, 3, ...canYer(O));
const hata = (O, m) => { O.kot++; if (m) O.mesaj = [m, O.t]; sound("wood"); titre(40); if (O.kot > 2) O.bit(false); };

// ---------------------------------------------------------------- surre: gece çölünde kervanın yolunu parmakla çiz
const SURRE = {
  kur(O) {
    if (!O.K) { const a = Math.random() < 0.5 ? 1 : -1; O.K = [[0.27, a * rn(0.35, 0.8)], [0.5, -a * rn(0.35, 0.85)], [0.75, a * rn(0.3, 0.75)]]; O.kot = 0;
      const N = [[0, 0], ...O.K, [1, 0]]; O.H = []; for (let i = 0; i < 4; i++) O.H.push([(N[i][0] + N[i + 1][0]) / 2, (N[i][1] + N[i + 1][1]) / 2]); O.H.splice(Math.floor(Math.random() * 2) * 3, 1); O.ic = [0, 0, 0]; O.Y = [[0, 0]]; O.son2 = 0; O.su = 1; }
  },
  yer(O, p) { const [w, h] = O.b; return h > w ? [180 + p[1] * 125, 118 + p[0] * 400] : [62 + p[0] * 516, 196 + p[1] * 112]; },
  geri(O, x, y) { const [w, h] = O.b; return h > w ? [(y - 118) / 400, (x - 180) / 125] : [(x - 62) / 516, (y - 196) / 112]; },
  ciz(c, O, t) {
    const [w, h] = O.b, dik = h > w, az = azHareket(); c.fillStyle = dusey(c, ["#141a3c", "#3a2a4a", "#7a4a3a"], 0, h); c.fillRect(-900, -900, w + 1800, h + 1800);
    for (let i = 0; i < 46; i++) { const p = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.8 + i * 2.3)); oval(c, `rgba(255,244,210,${0.5 * p})`, ((i * 0.618) % 1) * (w + 240) - 120, ((i * 0.377) % 1) * h * 0.24, 1.3, 1.3); }
    for (let i = 0; i < 5; i++) { const y = h * (0.24 + i * 0.17); c.fillStyle = `rgba(${206 - i * 6},${150 - i * 8},${92 - i * 4},${0.42 + i * 0.1})`; c.beginPath(); c.moveTo(-900, h + 900); c.lineTo(-900, y); for (let x = -160; x <= w + 160; x += 40) c.lineTo(x, y + Math.sin(x * 0.012 + i * 1.9) * 17); c.lineTo(w + 900, y); c.lineTo(w + 900, h + 900); c.fill(); }
    O.H.forEach((p, i) => { const [x, y] = SURRE.yer(O, p), f = az ? 1 : 1 + 0.12 * Math.sin(t * 8 + i); isik(c, x, y, 62, "255,90,40", 0.42 * f); c.setLineDash([6, 7]); c.strokeStyle = "rgba(255,120,80,.75)"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 33, t * 0.3, t * 0.3 + TAU); c.stroke(); c.setLineDash([]); for (const e of [-1, 1]) cokgen(c, e < 0 ? "#2a1a1e" : "#3a2226", [[x + e * 19 - 12, y + 9], [x + e * 19, y - 14], [x + e * 19 + 12, y + 9]]); cokgen(c, "#ff7a2a", [[x - 6 * f, y + 9], [x, y - 13 * f], [x + 6 * f, y + 9]]); cokgen(c, "#ffd45a", [[x - 3, y + 9], [x, y - 4 * f], [x + 3, y + 9]]); });
    O.K.forEach((p, i) => { const [x, y] = SURRE.yer(O, p), d = O.ic[i]; isik(c, x, y, 42, d ? "120,120,140" : "110,210,255", d ? 0.12 : 0.4 + (az ? 0 : 0.1 * Math.sin(t * 3))); for (const [a, b] of [[-19, -4], [17, -2]]) { ciz(c, "#4a2e1a", 3.5, [[x + a, y + 6], [x + a * 1.1, y - 20]]); for (let j = 0; j < 5; j++) { const q = -Math.PI * (0.05 + j * 0.225); ciz(c, "#3a7a3a", 3.5, [[x + a * 1.1, y - 20], [x + a * 1.1 + Math.cos(q) * 13, y - 20 + Math.sin(q) * 8 + 4]]); } } oval(c, "#8a7a68", x, y + 5, 14, 8); oval(c, d ? "#4a4440" : "#5ac8ee", x, y + 3, 10, 5); });
    const kent = (p, m) => { const [x, y] = SURRE.yer(O, p); if (m) { isik(c, x, y, 70, "255,220,120", 0.5); kutu(c, "#16120e", x - 15, y - 17, 30, 30, 2); kutu(c, "#e8c25a", x - 15, y - 10, 30, 5, 0); for (const e of [-26, 26]) { kutu(c, "#e8dcc0", x + e - 2.5, y - 28, 5, 41, 1); cokgen(c, "#c89a3a", [[x + e - 4, y - 28], [x + e, y - 38], [x + e + 4, y - 28]]); } } else { oval(c, "#d8ccb0", x, y - 8, 14, 13); kutu(c, "#b8a888", x - 18, y - 6, 36, 17, 2); kutu(c, "#e8dcc0", x + 20, y - 26, 5, 37, 1); } }; kent([0, 0]); kent([1, 0], 1);
    const P = O.Y.map(p => SURRE.yer(O, p)); if (P.length > 1) { c.setLineDash([2, 9]); ciz(c, "#fff0c0", 4, P); c.setLineDash([]); }
    const L = O.son && O.ok ? Math.max(0, P.length - 1) : P.length - 1; for (let i = 2; i >= 0; i--) { let k = L, m = i * 29; while (k > 0 && m > 0) { m -= Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); k--; } const [x, y] = P[k], o = P[Math.max(0, k - 3)]; c.save(); c.translate(x - (k === 0 ? i * 12 : 0), y + 7); const s = i ? 18 : 24; c.scale(P[k][0] < o[0] - 1 ? -s : s, s); nesneSade(c, "deve", t + i); c.restore(); }
    const X = dik ? 60 : w / 2 - 110, G = dik ? 240 : 220, y = h - (dik ? 72 : 22); kutu(c, "rgba(20,8,6,.75)", X - 6, y - 10, G + 12, 20, 10); kutu(c, O.su < 0.25 ? "#ff7a5a" : "#5ac8ee", X, y - 5, Math.max(10, G * O.su), 10, 5); oval(c, "#5ac8ee", X - 18, y + 2, 7, 8); cokgen(c, "#5ac8ee", [[X - 24, y - 1], [X - 18, y - 13], [X - 12, y - 1]]); can(c, O);
  },
  don(O, m) { O.Y.length = O.son2 + 1; O.su = 1; O.el = 0; hata(O, m); },
  bas(O, x, y) { const [a, b] = SURRE.yer(O, O.Y[O.Y.length - 1]); if (Math.hypot(x - a, y - b) < 52) O.el = 1; },
  oyna(O, x, y) {
    if (!O.el) return; const [w, h] = O.b; let [a, b] = SURRE.yer(O, O.Y[O.Y.length - 1]); let u = Math.hypot(x - a, y - b); while (u > 5 && O.el && !O.son) { const s = Math.min(6, u); a += (x - a) / u * s; b += (y - b) / u * s; O.Y.push(SURRE.geri(O, a, b)); O.su -= s / (h > w ? 300 : 335);
      if (O.H.some(p => { const q = SURRE.yer(O, p); return Math.hypot(q[0] - a, q[1] - b) < 31; })) return SURRE.don(O, _t("Eşkıya! Son kuyuya dön.")); if (O.su <= 0) return SURRE.don(O, _t("Su bitti! Son kuyuya dön."));
      O.K.forEach((p, i) => { const q = SURRE.yer(O, p); if (!O.ic[i] && Math.hypot(q[0] - a, q[1] - b) < 19) { O.ic[i] = 1; O.su = 1; O.son2 = O.Y.length - 1; sound("pour"); titre(16); } }); const m = SURRE.yer(O, [1, 0]); if (Math.hypot(m[0] - a, m[1] - b) < 46) return O.bit(true); u = Math.hypot(x - a, y - b); }
  },
  birak(O) { O.el = 0; }, ipucu: O => [SURRE.yer(O, [0, 0]), SURRE.yer(O, O.K[0])],
};

// ---------------------------------------------------------------- irsaliye: üç sandık, biri dolu
const IRS = {
  kur(O) { if (O.S) return; O.dok = 1; O.kot = 0; O.tur2 = 0; IRS.tur(O); },
  tur(O) { O.S = [0, 1, 2]; O.dolu = Math.floor(Math.random() * 3); O.e = "gor"; O.et = O.t; O.say = 5 + O.tur2 * 2; O.sw = null; O.sec = null; },
  yer(O, i) { const [w, h] = O.b, d = h > w; return d ? [w / 2 + (i - 1) * 112, 340] : [w / 2 + (i - 1) * 176, 252]; },
  ciz(c, O, t) {
    const [w, h] = O.b, d = h > w; masa(c, w, h); const u = t - O.et, sure = Math.max(0.24, 0.52 - O.tur2 * 0.1);
    if (!O.son) { if (O.e === "gor" && u > 1.7) { O.e = "kar"; O.et = t; sound("kapi"); } else if (O.e === "kar") { if (!O.sw) { if (O.say-- > 0) { const p = kar([0, 1, 2]); O.sw = [p[0], p[1], t]; sound("wood2"); } else { O.e = "sor"; O.et = t; } } else if (t - O.sw[2] > sure) { const [a, b] = O.sw; [O.S[a], O.S[b]] = [O.S[b], O.S[a]]; O.sw = null; } } else if (O.e === "ac" && u > 1.3) { if (O.S[O.sec] === O.dolu) O.tur2++; if (O.tur2 > 2) O.bit(true); else if (O.kot > 2) O.bit(false); else IRS.tur(O); } }
    const acik = O.e === "gor" ? 1 : O.e === "ac" || O.son ? 1 : 0, L = O.S.map((k, i) => { let [x, y] = IRS.yer(O, i), z = 1; if (O.sw) { const [a, b, t0] = O.sw, q = k01((t - t0) / sure), e = q * q * (3 - 2 * q); if (i === a || i === b) { const o = IRS.yer(O, i === a ? b : a), yon = i === a ? 1 : -1; x += (o[0] - x) * e; y += Math.sin(q * Math.PI) * 48 * yon; z = 1 + Math.sin(q * Math.PI) * 0.1 * yon; } } return { k, x, y, z, i }; }).sort((a, b) => a.y - b.y);
    for (const s of L) { const B = (d ? 62 : 88) * s.z; oval(c, "rgba(0,0,0,.4)", s.x, s.y + 4, B * 0.86, B * 0.16); if (O.e === "sor") isik(c, s.x, s.y - B * 0.4, B * 1.3, "255,220,130", 0.18 + 0.1 * Math.sin(t * 4)); c.save(); c.translate(s.x, s.y); c.scale(B, B); if (acik && s.k === O.dolu) nesneSade(c, "altin", t); else nesneSade(c, "sandik", O.e === "sor" ? t : 0.8); c.restore(); if (O.e === "ac" && O.sec === s.i) nesneIz(c, s.x, s.y + 30, s.k === O.dolu); }
    nokta(c, O.tur2, 3, d ? w / 2 : w / 2, d ? 130 : 92); can(c, O);
  },
  bas(O, x, y) { if (O.e !== "sor") return; const i = [0, 1, 2].find(i => { const [a, b] = IRS.yer(O, i); return Math.abs(x - a) < (O.b[1] > O.b[0] ? 56 : 84) && y > b - 130 && y < b + 40; }); if (i == null) return; O.sec = i; O.e = "ac"; O.et = O.t; if (O.S[i] === O.dolu) { sound("altin"); titre(16); } else { O.kot++; sound("wood"); titre(40); } },
  oyna() {}, birak() {}, ipucu: () => null,
};
const nesneIz = (c, x, y, ok) => { oval(c, ok ? "#2f8a4a" : "#a82430", x, y, 14, 14); ok ? ciz(c, "#fff", 3.5, [[x - 6, y], [x - 1, y + 5], [x + 7, y - 5]]) : (ciz(c, "#fff", 3.5, [[x - 5, y - 5], [x + 5, y + 5]]), ciz(c, "#fff", 3.5, [[x + 5, y - 5], [x - 5, y + 5]])); };

// ---------------------------------------------------------------- arzuhal: on iki mühür, üç çift aynı elden
const MUH = {
  kur(O) { if (!O.M) { const H = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 5; b++) H.push([a, b]); const S = kar(H).slice(0, 9); O.M = kar([...S, S[0], S[1], S[2]]).map(q => ({ q: q.join(""), a: q[0], b: q[1], r: rn(-0.35, 0.35), ok: 0 })); O.kot = 0; O.sc = -1; O.bul = 0; } },
  yer(O, i) { const [w, h] = O.b, d = h > w, n = d ? 3 : 6; return d ? [w / 2 + (i % n - 1) * 92, 196 + Math.floor(i / n) * 92] : [w / 2 + (i % n - 2.5) * 86, 172 + Math.floor(i / n) * 94]; },
  ciz(c, O, t) {
    const [w, h] = O.b, d = h > w; masa(c, w, h); isik(c, w / 2, h / 2, 330, "255,200,110", 0.25); const [x0, y0, W, H] = d ? [28, 98, 304, 432] : [w / 2 - 276, 62, 552, 262]; kutu(c, "rgba(0,0,0,.4)", x0 + 5, y0 + 7, W, H, 4); c.fillStyle = dusey(c, ["#f4e6bc", "#e2cc94"], y0, y0 + H); c.fillRect(x0, y0, W, H); for (const y of [y0 - 5, y0 + H - 5]) { kutu(c, "#b8925a", x0 - 9, y, W + 18, 11, 5); }
    for (let i = 0; i < 3; i++) ciz(c, "rgba(70,40,20,.55)", 2.2, [...Array(22).keys()].map(j => [x0 + 26 + j * (W - 52 - (i === 2 ? 90 : 0)) / 21, y0 + 18 + i * 9 + Math.sin(j * 2.3 + i) * 2.2]));
    O.M.forEach((m, i) => { const [x, y] = MUH.yer(O, i), s = O.sc === i; if (s) { oval(c, "rgba(255,196,60,.55)", x, y, 41, 41); } c.save(); c.translate(x, y); c.rotate(m.r + (s && !azHareket() ? Math.sin(t * 9) * 0.05 : 0)); if (m.ok) c.globalAlpha = 0.55; muhur(c, m.a, m.b); c.restore(); if (m.ok) { const k = cik(k01((t - m.ok) * 4)); ciz(c, "#b02030", 6, [[x - 25, y - 25], [x - 25 + 50 * k, y - 25 + 50 * k]]); if (k > 0.6) ciz(c, "#b02030", 6, [[x + 25, y - 25], [x - 25, y + 25]]); } }); can(c, O); nokta(c, O.bul, 3, d ? w / 2 : w / 2, d ? 550 : 341);
  },
  bas(O, x, y) { let b = -1, en = 42; O.M.forEach((m, i) => { if (m.ok) return; const [a, d] = MUH.yer(O, i), u = Math.hypot(x - a, y - d); if (u < en) { en = u; b = i; } }); if (b < 0) return; if (O.sc < 0) { O.sc = b; sound("tap"); return; } if (O.sc === b) { O.sc = -1; return; } const p = O.M[O.sc], q = O.M[b]; O.sc = -1; if (p.q === q.q) { p.ok = q.ok = O.t; O.bul++; sound("wood2"); titre(16); if (O.bul > 2) O.bit(true); } else hata(O, _t("Bunlar başka eller.")); },
  oyna() {}, birak() {}, ipucu: () => null,
};
function muhur(c, a, b) {
  const R = "#24356e", s = 33; c.strokeStyle = R; c.fillStyle = R; c.lineWidth = 3.4; const bic = k => { c.beginPath(); if (a === 0) c.arc(0, 0, s * k, 0, TAU); else if (a === 1) for (let i = 0; i < 8; i++) c.lineTo(Math.cos((i + 0.5) * TAU / 8) * s * 1.06 * k, Math.sin((i + 0.5) * TAU / 8) * s * 1.06 * k); else if (a === 2) { c.moveTo(0, -s * 1.12 * k); c.bezierCurveTo(s * 0.5 * k, -s * 0.75 * k, s * 1.05 * k, -s * 0.2 * k, s * 0.8 * k, s * 0.45 * k); c.bezierCurveTo(s * 0.5 * k, s * 1.05 * k, -s * 0.5 * k, s * 1.05 * k, -s * 0.8 * k, s * 0.45 * k); c.bezierCurveTo(-s * 1.05 * k, -s * 0.2 * k, -s * 0.5 * k, -s * 0.75 * k, 0, -s * 1.12 * k); } else c.roundRect(-s * 0.86 * k, -s * 0.86 * k, s * 1.72 * k, s * 1.72 * k, 5); c.closePath(); };
  bic(1); c.stroke(); c.lineWidth = 1.4; bic(0.84); c.stroke();
  if (b === 0) yildiz(c, 0, 0, 17, 0, R); else if (b === 1) { c.beginPath(); c.arc(-2, 0, 16, 0.75, TAU - 0.75); c.arc(5, 0, 12, TAU - 1.05, 1.05, true); c.fill(); } else if (b === 2) { c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(-17, 8, -12, -8, -9, -16); c.quadraticCurveTo(-4, -8, 0, -17); c.quadraticCurveTo(4, -8, 9, -16); c.bezierCurveTo(12, -8, 17, 8, 0, 12); c.fill(); ciz(c, R, 2.5, [[0, 12], [0, 20]]); } else if (b === 3) { for (const y of [-11, 0, 11]) ciz(c, R, 4, [[-15 + Math.abs(y) * 0.3, y], [-5, y - 4], [5, y + 4], [15 - Math.abs(y) * 0.3, y]]); } else { c.lineWidth = 3; for (const e of [-1, 1]) { c.beginPath(); c.moveTo(0, 16); c.bezierCurveTo(e * 18, 6, e * 14, -12, 0, -16); c.stroke(); } oval(c, R, 0, 0, 5, 5); }
}

// ---------------------------------------------------------------- haraç: altınlar akar, kırpık olanı yakala
const HRC = {
  kur(O) { if (O.P) return; O.dok = 1; O.kot = 0; O.bul = 0; O.P = []; O.sir = 0.4; O.U = []; },
  yer(O, p) { const [w, h] = O.b, d = h > w; return d ? [w / 2 + (p.s - 1) * 98, 190 + p.u * 320] : [40 + p.u * 560, 118 + p.s * 78]; },
  ciz(c, O, t) {
    const [w, h] = O.b, d = h > w, dt = Math.min(0.05, t - (O.ct || t)); O.ct = t; masa(c, w, h); for (let i = 0; i < 3; i++) { const [a, b] = HRC.yer(O, { s: i, u: d ? -0.08 : -0.3 }), [e, f] = HRC.yer(O, { s: i, u: d ? 1.08 : 1.3 }); ciz(c, "#4a0f1a", 66, [[a, b], [e, f]]); ciz(c, "#8a1e2c", 58, [[a, b], [e, f]]); c.setLineDash([10, 12]); for (const q of [-25, 25]) ciz(c, "#d8a83a", 1.6, d ? [[a + q, b], [e + q, f]] : [[a, b + q], [e, f + q]]); c.setLineDash([]); }
    if (!O.son) { O.sir -= dt; const hiz = 0.2 + Math.min(0.16, O.t * 0.004); if (O.sir <= 0) { O.sir = 0.62 - Math.min(0.2, O.t * 0.006); let s = Math.floor(Math.random() * 3); if (s === O.ss) s = (s + 1) % 3; O.ss = s; O.P.push({ s, u: -0.06, k: Math.random() < 0.36, r: rn(0, TAU), y: Math.floor(rn(0, 4)) }); } for (const p of O.P) p.u += hiz * dt; for (const p of O.P.filter(p => p.u > 1.07)) if (p.k) hata(O, _t("Kırpık altın sandığa girdi!")); O.P = O.P.filter(p => p.u <= 1.07); }
    for (const p of O.P) altin(c, ...HRC.yer(O, p), p, 1); O.U = O.U.filter(u => t - u.t < 0.5); for (const u of O.U) { const k = (t - u.t) / 0.5; c.globalAlpha = 1 - k; altin(c, u.x, u.y - 60 * k, u.p, 1 + k * 0.5); c.globalAlpha = 1; }
    can(c, O); nokta(c, O.bul, 8, w / 2, d ? 104 : 64);
  },
  bas(O, x, y) { let b = null, en = 44; for (const p of O.P) { const [a, d] = HRC.yer(O, p), u = Math.hypot(x - a, y - d); if (u < en) { en = u; b = p; } } if (!b) return; if (b.k) { const [a, d] = HRC.yer(O, b); O.P.splice(O.P.indexOf(b), 1); O.U.push({ x: a, y: d, p: b, t: O.t }); O.bul++; sound("coin"); titre(12); if (O.bul > 7) O.bit(true); } else if (!b.v) { b.v = 1; hata(O, _t("O altın sağlamdı.")); } },
  oyna() {}, birak() {}, ipucu: () => null,
};
function altin(c, x, y, p, z) { c.save(); c.translate(x, y); oval(c, "rgba(0,0,0,.4)", 2, 5, 25 * z, 24 * z); c.rotate(p.r); c.scale(z, z); c.beginPath(); if (p.k) { c.arc(0, 0, 25, 0.62, TAU - 0.62); c.lineTo(9, -5); c.lineTo(13, 1); c.lineTo(8, 6); } else c.arc(0, 0, 25, 0, TAU); c.closePath(); c.fillStyle = "#a86e14"; c.fill(); c.save(); c.clip(); oval(c, "#ffcf4a", -1, -1, 22, 22); oval(c, "#f0b83a", 0, 0, 17, 17); const R = "#a86e14"; if (p.y === 0) yildiz(c, 0, 0, 12, 0, R); else if (p.y === 1) { ciz(c, R, 4, [[-11, 0], [11, 0]]); ciz(c, R, 4, [[0, -11], [0, 11]]); } else if (p.y === 2) cokgen(c, R, [[-11, 8], [-11, -5], [-5, 1], [0, -9], [5, 1], [11, -5], [11, 8]]); else { oval(c, R, 0, -4, 6, 7); oval(c, R, 0, 11, 11, 7); } c.restore(); oval(c, "rgba(255,255,255,.55)", -11, -13, 5, 3, -0.7); c.restore(); }

const mod = (g, k, v) => { const A = g.court.adl; if (A && A.mod) A.mod[k] = clamp((A.mod[k] || 0) + v, -30, 30); };
export const YILLIK = {
  surre: { Y: SURRE, t: () => _t("Kervanı kendin götür"), cost: 15, ad: () => _t("Kuyudan kuyuya yol çiz"), sure: 80, iyi: () => _t("Kervan Mekke'de!"), kotu: () => _t("Kervan Şam'a döndü."),
    yaz(g, id, r) { const A = g.court.ah; if (A) A.surre++; logEv(g, _t("Surre alayı yola çıktı"), r ? _t("Padişah kervanın yolunu kendi çizdi; hiçbir hacı susuz kalmadı.") : _t("Surre her yılki gibi yollandı."), "olay", ["osm"]); if (r) { fx.pres(g, 5); mod(g, "ulema", 5); fx.unrest(g, -0.01); return _t("Hiçbir hacı susuz kalmadı. Çizdiğin yol artık haritalarda."); } fx.pres(g, 1); return _t("Surre emini yolu devraldı. Kervan geç ama sağ salim vardı."); } },
  irsaliye: { Y: IRS, t: () => _t("Sandıkları önünde karıştırsınlar"), ad: () => _t("Dolu sandığı gözden kaçırma"), sure: 75, iyi: () => _t("Üçünde de buldun!"), kotu: () => _t("Beyler bıyık altından güldü."),
    yaz(g, id, r) { fx.gold(g, r ? 23 : 12); logEv(g, _t("Mısır irsaliyesi"), _t("Mısır hazinesi Hazine-i Amire'ye indi."), "olay", ["osm"]); if (r) { fx.pres(g, 2); return _t("Memlûk beyleri gizledikleri sandıkları da önüne koydu."); } return _t("Hazine geldi ama bir sandık eksik. Kimin aldığını herkes biliyor."); } },
  arzuhal: { Y: MUH, t: () => _t("Mühürlere kendin bak"), ad: () => _t("Aynı elden çıkan mühürleri bul"), sure: 80, iyi: () => _t("Üç çift sahte mühür!"), kotu: () => _t("Mühürler gözünde birbirine karıştı."),
    yaz(g, id, r) { const x = g.court.ey && g.court.ey.e[id]; if (r) { if (x) { x.sk = 0; x.k.bag = clamp(x.k.bag + 4, 0, 100); x.k.duz = clamp(x.k.duz + 4, 0, 100); } mod(g, "reaya", 4); fx.pres(g, 1); return _t("Sahteleri ayıkladın, geri kalan şikâyet gerçekti. Vali de köylü de hakkını aldı."); } if (x) x.sk = Math.round(x.sk / 2); mod(g, "reaya", 1); return _t("Arzuhal kâtiplere kaldı. İhtiyarlar yine de padişahı gördüklerine sevindi."); } },
  harac: { Y: HRC, t: () => _t("Altınları önünde saydır"), ad: () => _t("Kırpık altını yakala"), sure: 70, iyi: () => _t("Elçi kızardı!"), kotu: () => _t("Kırpıklar araya karıştı."),
    yaz(g, id, r) { const v = scaledCost(g, 8); g.c.osm.gold += Math.round(v * (r ? 1.4 : 1)); if (r) { fx.pres(g, 2); return _t`Elçi kırpık altınların yerine yenisini koydu: ${Math.round(v * 1.4)} bin altın.`; } return _t`Haraç alındı: ${v} bin altın. Birkaçı biraz hafif.`; } },
};
export const yillikSec = id => { const [k] = id.split(":"), Z = YILLIK[k]; return Z && { t: Z.t(), cost: Z.cost, oyun: "yil-" + id }; };
export const yillikAc = (g, id) => { const Z = YILLIK[id.split(":")[0]]; return masaOyunu(g, { tur: id, Y: Z.Y, bas: Z.ad(), iyi: Z.iyi(), kotu: Z.kotu(), cik: _t("Bırak"), sure: Z.sure + T(g, "sabir") * 0.15 }); };
export const yillikYaz = (g, id, r) => { const [k, e] = id.split(":"); return YILLIK[k].yaz(g, e, r); };
