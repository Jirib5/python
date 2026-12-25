// Tezgâh (2.22): lonca huzura gelince padişah peştamalı kuşanıp ustanın yanına geçer. Dört zanaat, dört kısa iş:
//  ekmek (pişince çek) · kuyum (tacın taşlarını hatırla) · deri (boyayı tuttur) · cini (deseni aynala).
//  Kayıt: g.court.tzg = { n, ok: { ekmek: 1, … } }; dördü de tutunca "Zanaatkâr padişah".
import { _t } from "./i18n.js";
import { T, courtFx as fx } from "./court.js";
import { logEv } from "./realm.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { masaOyunu, masa } from "./delil.js";
import { oval, ciz, cokgen, kutu, dusey, isik } from "./mektepsayfa.js";
import { azHareket, k01, cik } from "./canli.js";

const TAU = Math.PI * 2, kar = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const ara = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), rgb = a => `rgb(${a.map(v => Math.round(v)).join(",")})`;
const nokta = (c, n, m, x, y) => { for (let i = 0; i < m; i++) { oval(c, "rgba(0,0,0,.4)", x + (i - (m - 1) / 2) * 20, y, 7, 7); oval(c, i < n ? "#ffd45a" : "rgba(255,240,200,.3)", x + (i - (m - 1) / 2) * 20, y, 5, 5); } };

// ---------------------------------------------------------------- fırın: dört ekmek, her biri kendi hızında pişer
const HAM = [244, 226, 190], NAR = [222, 146, 56], YAN = [48, 30, 24], ALTIN = [0.62, 0.92];
const EKMEK = {
  kur(O) { O.dok = 1; O.iyi2 = 0; O.kot = 0; O.uc = []; O.E = [0, 1, 2, 3].map(i => ({ k: -0.12 * i, v: 0.13 + Math.random() * 0.1 })); },
  yer(O, i) { const [w, h] = O.b, dik = h > w; return dik ? [w / 2 + (i % 2 ? 72 : -72), 300 + (i > 1 ? 88 : 0)] : [w / 2 + (i - 1.5) * 108, 232]; },
  ciz(c, O, t) {
    const [w, h] = O.b, dik = h > w, dt = Math.min(0.05, t - (O.ct || t)); O.ct = t; c.fillStyle = dusey(c, ["#7a4a2e", "#3a1e12"], 0, h); c.fillRect(-900, -900, w + 1800, h + 1800);
    for (let y = -10; y < h / 24 + 10; y++) for (let x = -12; x < w / 48 + 12; x++) { c.fillStyle = (x * 7 + y * 13) % 5 ? "rgba(255,200,140,.07)" : "rgba(0,0,0,.12)"; c.fillRect(x * 48 + (y % 2 ? 24 : 0) + 1, y * 24 + 1, 46, 22); }
    const X = w / 2, R = dik ? 164 : 246, U = dik ? 196 : 92, A = dik ? 440 : 276; c.fillStyle = "#c0845a"; c.beginPath(); c.moveTo(X - R - 18, A); c.bezierCurveTo(X - R - 18, U - 40, X + R + 18, U - 40, X + R + 18, A); c.fill(); c.fillStyle = "#1c0a06"; c.beginPath(); c.moveTo(X - R, A); c.bezierCurveTo(X - R, U - 12, X + R, U - 12, X + R, A); c.fill();
    c.save(); c.clip(); isik(c, X, A - 40, R * 1.2, "255,120,40", 0.75); for (let i = 0; i < 13; i++) { const x = X + (i - 6) * R / 6.4, z = (dik ? 74 : 58) * (0.7 + 0.3 * Math.sin(i * 2.1)) * (azHareket() ? 1 : 0.85 + 0.2 * Math.sin(t * 7 + i * 1.7)), y = dik ? 280 : 196; c.fillStyle = i % 2 ? "#ff8a28" : "#e8501c"; c.beginPath(); c.moveTo(x - 17, y); c.quadraticCurveTo(x - 13, y - z * 0.5, x, y - z); c.quadraticCurveTo(x + 13, y - z * 0.5, x + 17, y); c.fill(); c.fillStyle = "#ffd45a"; c.beginPath(); c.moveTo(x - 8, y); c.quadraticCurveTo(x, y - z * 0.7, x + 8, y); c.fill(); } c.fillStyle = "#5a2a18"; c.fillRect(X - R, dik ? 276 : 192, R * 2, 200); c.fillStyle = "rgba(255,150,60,.22)"; c.fillRect(X - R, dik ? 276 : 192, R * 2, 30); c.restore();
    c.fillStyle = "#8a5230"; c.fillRect(X - R - 26, A - 2, R * 2 + 52, 14);
    O.E.forEach((e, i) => { if (!O.son && O.dok) e.k += e.v * dt * (1 + O.iyi2 * 0.07); if (e.k < 0) return; const [x, y] = EKMEK.yer(O, i), k = e.k; if (k > 1.25 && !O.son) { O.kot++; sound("bozgun"); O.uc.push({ x, y, t, r: YAN, d: 0 }); e.k = -0.15; e.v = 0.13 + Math.random() * 0.1; if (O.kot > 2) O.bit(false); return; } const al = k > ALTIN[0] && k < ALTIN[1]; if (al) isik(c, x, y, 62, "255,226,120", 0.6); somun(c, x, y, 1, k < 0.62 ? ara(HAM, NAR, k / 0.62) : ara(NAR, YAN, k01((k - 0.92) / 0.3))); if (al && !O.son) { c.strokeStyle = "#ffe89a"; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y - 4, 48, 27, 0, 0, TAU); c.stroke(); } if (k > 0.98) for (let j = 0; j < 3; j++) { const v = (t * 0.7 + j / 3) % 1; oval(c, `rgba(60,50,50,${0.5 * (1 - v)})`, x + Math.sin(v * 5 + j) * 7, y - 22 - v * 34, 7 + v * 8, 6 + v * 7); } });
    const ty = dik ? 540 : 326; kutu(c, "#6a3a1c", X - 150, ty, 300, 14, 6); for (let i = 0; i < O.iyi2; i++) if (!O.uc.some(u => u.d === i + 1 && t - u.t < 0.5)) somun(c, X - 112 + i * 45, ty - 6, 0.52, NAR);
    O.uc = O.uc.filter(u => t - u.t < 0.5); for (const u of O.uc) { const k = cik((t - u.t) / 0.5); if (u.d) somun(c, u.x + (X - 112 + (u.d - 1) * 45 - u.x) * k, u.y + (ty - 6 - u.y) * k - Math.sin(k * Math.PI) * 50, 1 - 0.48 * k, u.r); else { c.globalAlpha = 1 - k; somun(c, u.x, u.y + k * 30, 1, u.r); c.globalAlpha = 1; } }
    nokta(c, 3 - O.kot, 3, dik ? w / 2 : 90, dik ? 82 : 26);
  },
  bas(O, x, y) { let b = -1, en = 58; O.E.forEach((e, i) => { if (e.k < 0) return; const [a, d] = EKMEK.yer(O, i), u = Math.hypot(x - a, (y - d) * 1.2); if (u < en) { en = u; b = i; } }); if (b < 0) return; const e = O.E[b], [a, d] = EKMEK.yer(O, b), ok = e.k > ALTIN[0] - 0.02 && e.k < ALTIN[1] + 0.05; if (ok) { O.iyi2++; O.uc.push({ x: a, y: d, t: O.t, r: NAR, d: O.iyi2 }); sound("wood2"); titre(12); if (O.iyi2 > 5) O.bit(true); } else { O.kot++; O.mesaj = [e.k < 0.62 ? _t("Daha hamur!") : _t("Yandı!"), O.t]; O.uc.push({ x: a, y: d, t: O.t, r: e.k < 0.62 ? HAM : YAN, d: 0 }); sound("wood"); if (O.kot > 2) O.bit(false); } e.k = -0.1; e.v = 0.13 + Math.random() * 0.1; },
  oyna() {}, birak() {}, ipucu: () => null,
};
function somun(c, x, y, z, r) { c.save(); c.translate(x, y); c.scale(z, z); oval(c, "rgba(0,0,0,.35)", 0, 12, 40, 9); const k = ara(r, [40, 20, 8], 0.35), a = ara(r, [255, 246, 214], 0.35); oval(c, rgb(k), 0, 4, 40, 18); oval(c, rgb(r), 0, -2, 39, 18); oval(c, rgb(a), -6, -8, 25, 8); for (const d of [-16, 0, 16]) ciz(c, rgb(k), 3, [[d - 5, -13], [d + 5, 4]]); c.restore(); }

// ---------------------------------------------------------------- taç: taşları bir an gör, aynı sırayla diz
const TAS = [["#e0243e", "#ff9aa6"], ["#1f8a4a", "#8ae0a8"], ["#2458c8", "#9ac0ff"], ["#f0e8f4", "#ffffff"], ["#8a3ac0", "#d8a8f8"]];
const KUYUM = {
  kur(O) { O.tur2 = O.tur2 || 0; const n = 4 + O.tur2, L = []; while (L.length < n) { const v = Math.floor(Math.random() * 5); if (v !== L[L.length - 1]) L.push(v); } O.H = L; O.D = []; O.gor = O.t; O.kirp = -9; },
  yer(O, i) { const [w, h] = O.b, dik = h > w, n = O.H.length, a = (i - (n - 1) / 2), s = dik ? 52 : 72; return [w / 2 + a * s, (dik ? 250 : 142) + a * a * 3.4, 1 - Math.abs(a) * 0.05]; },
  tepsi(O, i) { const [w, h] = O.b, dik = h > w; return [w / 2 + (i - 2) * (dik ? 64 : 92), h - (dik ? 128 : 52)]; },
  ciz(c, O, t) {
    const [w, h] = O.b, dik = h > w, X = w / 2, n = O.H.length, Y = dik ? 250 : 142, R = (n / 2) * (dik ? 52 : 72) + 14, sure = 1.6 + n * 0.45, a = t - O.gor, acik = a < sure; masa(c, w, h); oval(c, "rgba(0,0,0,.35)", X, Y + 92, R + 14, 18); oval(c, "#7a1624", X, Y + 82, R + 10, 20); oval(c, "#a8283a", X, Y + 78, R + 4, 15); isik(c, X, Y, R * 1.5, "255,220,130", 0.32);
    c.fillStyle = dusey(c, ["#ffe48a", "#c8902a"], Y - 70, Y + 70); c.beginPath(); c.moveTo(X - R, Y + 64); c.quadraticCurveTo(X, Y + 84, X + R, Y + 64); c.lineTo(X + R + 6, Y + 4); for (let i = n - 1; i >= 0; i--) { const [x, y] = KUYUM.yer(O, i), s = R / n; c.lineTo(x + s * 0.94, y + 10); c.quadraticCurveTo(x + s * 0.5, y - 24, x, y - 52); c.quadraticCurveTo(x - s * 0.5, y - 24, x - s * 0.94, y + 10); } c.lineTo(X - R - 6, Y + 4); c.fill(); c.strokeStyle = "#8a5a14"; c.lineWidth = 2; c.stroke(); c.lineWidth = 5; c.strokeStyle = "rgba(140,90,20,.5)"; c.beginPath(); c.moveTo(X - R + 6, Y + 48); c.quadraticCurveTo(X, Y + 68, X + R - 6, Y + 48); c.stroke();
    for (let i = 0; i < n; i++) { const [x, y] = KUYUM.yer(O, i); oval(c, "#fff0b0", x, y - 54, 5, 5); oval(c, "#6a4210", x, y + 12, 21, 23); oval(c, "#3a2008", x, y + 12, 17, 19); const v = acik ? O.H[i] : O.D[i]; if (v != null) tas(c, v, x, y + 12, acik ? cik(k01((a - i * 0.12) * 5)) * k01((sure - a) * 5) : 1); else if (i === O.D.length && !acik) { c.strokeStyle = `rgba(255,240,170,${0.6 + 0.4 * Math.sin(t * 5)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y + 12, 22, 24, 0, 0, TAU); c.stroke(); } if (O.son && O.ok) { const u = (t * 1.2 + i * 0.2) % 1; isik(c, x, y + 8, 30 * Math.sin(u * Math.PI), "255,255,220", 0.7); } }
    for (let i = 0; i < 5; i++) { const [x, y] = KUYUM.tepsi(O, i); oval(c, "rgba(0,0,0,.4)", x, y + 6, 29, 29); oval(c, acik ? "#4a3024" : "#a8722a", x, y, 29, 29); oval(c, acik ? "#33201a" : "#5a1a26", x, y, 25, 25); c.globalAlpha = acik ? 0.3 : 1; tas(c, i, x, y, 1.05); c.globalAlpha = 1; }
    if (t - O.kirp < 0.6) { c.fillStyle = `rgba(200,30,40,${0.35 * (1 - (t - O.kirp) / 0.6)})`; c.fillRect(-900, -900, w + 1800, h + 1800); }
    nokta(c, O.son && O.ok ? 3 : O.tur2, 3, dik ? w / 2 : 90, dik ? 82 : 26); O.dok = 1;
  },
  bas(O, x, y) { if (O.t - O.gor < 1.6 + O.H.length * 0.45) return; const i = [0, 1, 2, 3, 4].find(i => Math.hypot(...KUYUM.tepsi(O, i).map((v, j) => v - [x, y][j])) < 40); if (i == null) return; if (i === O.H[O.D.length]) { O.D.push(i); sound("altin"); titre(8); if (O.D.length === O.H.length) { if (O.tur2 > 1) return O.bit(true); O.tur2++; setTimeout(() => !O.son && KUYUM.kur(O), 500); } } else { O.kirp = O.t; O.kalan -= 6; sound("wood"); O.D = []; O.gor = O.t + 0.3; } },
  oyna() {}, birak() {}, ipucu: () => null,
};
function tas(c, v, x, y, z) { if (z <= 0) return; const [a, b] = TAS[v], r = 14 * z; c.save(); c.translate(x, y); if (v === 0) { cokgen(c, a, [[-r, -r * 0.3], [-r * 0.5, -r], [r * 0.5, -r], [r, -r * 0.3], [0, r * 1.1]]); cokgen(c, b, [[-r * 0.5, -r], [r * 0.5, -r], [r * 0.3, -r * 0.3], [-r * 0.3, -r * 0.3]]); } else if (v === 1) { cokgen(c, a, [[-r * 0.8, -r * 0.6], [-r * 0.4, -r], [r * 0.4, -r], [r * 0.8, -r * 0.6], [r * 0.8, r * 0.6], [r * 0.4, r], [-r * 0.4, r], [-r * 0.8, r * 0.6]]); cokgen(c, b, [[-r * 0.4, -r * 0.6], [r * 0.4, -r * 0.6], [r * 0.4, -r * 0.1], [-r * 0.4, -r * 0.1]]); } else if (v === 2) { oval(c, a, 0, 0, r * 0.85, r * 1.1); oval(c, b, -r * 0.25, -r * 0.4, r * 0.3, r * 0.38); } else if (v === 3) { oval(c, "#cfc0d8", 0, 0, r, r); oval(c, a, -r * 0.1, -r * 0.1, r * 0.85, r * 0.85); oval(c, b, -r * 0.35, -r * 0.35, r * 0.25, r * 0.25); } else { cokgen(c, a, [[0, -r * 1.15], [r * 0.85, 0], [0, r * 1.15], [-r * 0.85, 0]]); cokgen(c, b, [[0, -r * 1.15], [r * 0.4, -r * 0.1], [-r * 0.4, -r * 0.1]]); } c.restore(); }

// ---------------------------------------------------------------- boya kazanı: kırmızı, sarı, mavi kepçeyle aynı rengi tuttur
const BOYA = [["#d02a30", [208, 42, 48]], ["#f0c02a", [240, 192, 42]], ["#2a58b8", [42, 88, 184]]], BEYAZ = [238, 222, 192];
const KOSE = { "000": BEYAZ, "100": [208, 42, 48], "010": [240, 192, 42], "001": [42, 88, 184], "110": [230, 118, 30], "101": [118, 46, 128], "011": [52, 138, 66], "111": [84, 56, 40] };
const karis = m => { const s = m[0] + m[1] + m[2]; if (!s) return BEYAZ; const M = Math.max(...m), [r, y, b] = m.map(v => v / M); let o = [0, 0, 0]; for (const k in KOSE) { const q = [...k].map(Number), g = (q[0] ? r : 1 - r) * (q[1] ? y : 1 - y) * (q[2] ? b : 1 - b); o = o.map((v, i) => v + KOSE[k][i] * g); } return o; };
const ayni = (a, b) => { const f = m => { const s = m[0] + m[1] + m[2]; return m.map(v => v / s); }, p = f(a), q = f(b); return p.every((v, i) => Math.abs(v - q[i]) < 0.02); };
const DERI = {
  kur(O) { if (!O.HL) O.HL = [kar([[1, 1, 0], [1, 0, 1], [0, 1, 1]])[0], kar([[2, 1, 0], [1, 2, 0], [2, 0, 1], [0, 2, 1], [0, 1, 2], [1, 0, 2]])[0], kar([[1, 3, 0], [0, 3, 1], [3, 1, 0], [1, 0, 3], [0, 1, 3], [2, 1, 1], [1, 2, 1]])[0]]; O.tur2 = O.tur2 || 0; O.m = [0, 0, 0]; O.r = O.r || BEYAZ; O.dam = null; },
  yer(O, i) { const [w, h] = O.b, dik = h > w; return dik ? [w / 2 + (i - 1.5) * 84, h - 128] : [w / 2 + (i - 1.5) * 104, h - 48]; },
  ciz(c, O, t) {
    const [w, h] = O.b, dik = h > w, X = w / 2, KY = dik ? 368 : 214; c.fillStyle = dusey(c, ["#4a5a52", "#2a2420"], 0, h); c.fillRect(-900, -900, w + 1800, h + 1800); c.fillStyle = "#3a2618"; c.fillRect(-900, KY + 44, w + 1800, 900);
    const post = (x, y, r, z) => { c.save(); c.translate(x, y); c.scale(z, z); c.fillStyle = rgb(ara(r, [0, 0, 0], 0.35)); const yol = () => { c.beginPath(); c.moveTo(-34, -44); c.quadraticCurveTo(-18, -34, 0, -44); c.quadraticCurveTo(18, -34, 34, -44); c.quadraticCurveTo(26, -20, 32, -4); c.quadraticCurveTo(28, 18, 42, 42); c.quadraticCurveTo(18, 34, 0, 50); c.quadraticCurveTo(-18, 34, -42, 42); c.quadraticCurveTo(-28, 18, -32, -4); c.quadraticCurveTo(-26, -20, -34, -44); }; c.save(); c.translate(3, 5); yol(); c.fill(); c.restore(); c.fillStyle = rgb(r); yol(); c.fill(); c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.ellipse(-8, -10, 12, 24, 0.2, 0, TAU); c.fill(); c.restore(); };
    const ip = dik ? 130 : 66; ciz(c, "#c8a870", 3, [[-200, ip], [w + 200, ip]]); const hx = i => X + (i - 1) * (dik ? 108 : 190); O.HL.forEach((m, i) => { const bu = i === O.tur2 && !O.son; if (bu) isik(c, hx(i), ip + 56, 90, "255,240,180", 0.5); c.globalAlpha = i > O.tur2 ? 0.35 : 1; post(hx(i), ip + 50 + (bu && !azHareket() ? Math.sin(t * 2) * 2 : 0), karis(m), dik ? 0.95 : 1); for (const d of [-22, 22]) kutu(c, "#e8cf9a", hx(i) + d - 3, ip - 4, 6, 14, 2); c.globalAlpha = 1; if (i < O.tur2 || (O.son && O.ok)) { oval(c, "#2f7a4a", hx(i) + 34, ip + 96, 12, 12); ciz(c, "#fff", 3, [[hx(i) + 28, ip + 96], [hx(i) + 33, ip + 101], [hx(i) + 41, ip + 90]]); } });
    O.r = ara(O.r, karis(O.m), 0.12); const kz = dik ? 92 : 104; oval(c, "rgba(255,120,40,.6)", X, KY + 64, kz * 0.9, 14); c.fillStyle = dusey(c, ["#6a5a52", "#2a201c"], KY - 20, KY + 60); c.beginPath(); c.moveTo(X - kz, KY - 14); c.quadraticCurveTo(X - kz * 0.96, KY + 60, X, KY + 62); c.quadraticCurveTo(X + kz * 0.96, KY + 60, X + kz, KY - 14); c.fill(); oval(c, "#8a786c", X, KY - 14, kz + 5, 25); oval(c, rgb(ara(O.r, [0, 0, 0], 0.25)), X, KY - 13, kz - 4, 20); oval(c, rgb(O.r), X, KY - 10, kz - 10, 16); if (!azHareket()) for (let i = 0; i < 4; i++) { const u = (t * 0.6 + i / 4) % 1; c.strokeStyle = `rgba(255,255,255,${0.35 * (1 - u)})`; c.lineWidth = 1.5; c.beginPath(); c.ellipse(X + (i - 1.5) * 34, KY - 10, 5 + u * 13, 2 + u * 5, 0, 0, TAU); c.stroke(); }
    if (O.dam && t - O.dam.t < 0.4) { const k = (t - O.dam.t) / 0.4, [x, y] = DERI.yer(O, O.dam.i); oval(c, BOYA[O.dam.i][0], x + (X - x) * k, y + (KY - 14 - y) * k - Math.sin(k * Math.PI) * 60, 12, 14); }
    const top = O.m[0] + O.m[1] + O.m[2]; let n = 0; O.m.forEach((v, j) => { for (let k = 0; k < v; k++) { oval(c, "rgba(0,0,0,.45)", X + (n - (top - 1) / 2) * 20, KY + 28, 8, 8); oval(c, BOYA[j][0], X + (n - (top - 1) / 2) * 20, KY + 28, 6.5, 6.5); n++; } });
    for (let i = 0; i < 4; i++) { const [x, y] = DERI.yer(O, i); oval(c, "rgba(0,0,0,.4)", x, y + 28, 36, 9); c.fillStyle = dusey(c, i < 3 ? ["#b8783c", "#6a3e1a"] : ["#7a8a90", "#3a464c"], y - 20, y + 30); c.beginPath(); c.moveTo(x - 34, y - 16); c.lineTo(x - 28, y + 28); c.lineTo(x + 28, y + 28); c.lineTo(x + 34, y - 16); c.fill(); ciz(c, "rgba(0,0,0,.3)", 3, [[x - 32, y + 6], [x + 32, y + 6]]); oval(c, "#e8c48a", x, y - 16, 35, 12); oval(c, i < 3 ? BOYA[i][0] : "#9adcf0", x, y - 15, 30, 9); if (i > 2) { c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(x, y + 9, 8, 0.6, 5.4); c.stroke(); cokgen(c, "#fff", [[x + 3, y + 1], [x + 12, y + 1], [x + 9, y + 9]]); } }
  },
  bas(O, x, y) { const i = [0, 1, 2, 3].find(i => { const [a, b] = DERI.yer(O, i); return Math.abs(x - a) < 42 && Math.abs(y - b) < 42; }); if (i == null || O.bekle) return; if (i > 2) { O.m = [0, 0, 0]; sound("pour"); return; } O.m[i]++; O.dam = { i, t: O.t }; sound("tap"); titre(8); const top = O.m[0] + O.m[1] + O.m[2]; if (ayni(O.m, O.HL[O.tur2])) { O.bekle = 1; setTimeout(() => { O.bekle = 0; if (O.son) return; sound("gorev"); if (O.tur2 > 1) return O.bit(true); O.tur2++; O.m = [0, 0, 0]; }, 700); } else if (top > 5) { O.bekle = 1; O.mesaj = [_t("Boya karardı, suyu değiştir."), O.t]; setTimeout(() => { O.bekle = 0; O.m = [0, 0, 0]; sound("pour"); }, 700); } },
  oyna() {}, birak() {}, ipucu: O => O.t < 6 && [DERI.yer(O, 0), DERI.yer(O, 1)],
};

// ---------------------------------------------------------------- çini: sağ yarıyı soldakinin aynası yap
const SIR = [null, "#1f4aa8", "#22a0a8", "#d03a28"];
const CINI = {
  kur(O) { if (O.S) return; const F = [[0, 1, 0], [2, 0, 1], [0, 2, 3], [0, 2, 3], [2, 0, 1], [0, 1, 0]], D = [[1, 0, 2], [0, 3, 1], [2, 1, 0], [2, 1, 0], [0, 3, 1], [1, 0, 2]], K = [[3, 0, 1], [0, 2, 0], [1, 0, 3], [0, 1, 2], [2, 0, 0], [3, 0, 1]]; O.S = kar([F, D, K])[0]; const p = kar([1, 2, 3]); O.S = O.S.map(r => r.map(v => v ? p[v - 1] : 0)); O.M = O.S.map(() => [0, 0, 0]); O.fr = 1; },
  olc(O) { const [w, h] = O.b, dik = h > w, a = dik ? 54 : 43; return { a, x: (dik ? w / 2 : w / 2 - 60) - a * 3, y: dik ? 112 : 66, dik }; },
  renk(O, i) { const [w, h] = O.b, dik = h > w; return dik ? [w / 2 + (i - 1.5) * 76, 500] : [w / 2 + 170 + ((i % 2) * 74), i > 1 ? 226 : 152]; },
  ciz(c, O, t) {
    const [w, h] = O.b, { a, x, y } = CINI.olc(O), W = a * 6; masa(c, w, h); isik(c, x + W / 2, y + W / 2, 260, "255,220,150", 0.25); kutu(c, "rgba(0,0,0,.4)", x - 6, y - 2, W + 16, W + 16, 6); kutu(c, "#17408a", x - 10, y - 10, W + 20, W + 20, 6); kutu(c, "#f6f2e6", x - 4, y - 4, W + 8, W + 8, 3);
    for (let r = 0; r < 6; r++) for (let q = 0; q < 6; q++) { const sag = q > 2, v = sag ? O.M[r][q - 3] : O.S[r][q]; c.strokeStyle = "rgba(31,74,168,.16)"; c.lineWidth = 1; c.strokeRect(x + q * a, y + r * a, a, a); if (v) motif(c, x + (q + 0.5) * a, y + (r + 0.5) * a, a, v, sag, r > 2); else if (sag) oval(c, "rgba(31,74,168,.18)", x + (q + 0.5) * a, y + (r + 0.5) * a, 3, 3); }
    c.setLineDash([7, 6]); ciz(c, "#c8922c", 3, [[x + W / 2, y - 8], [x + W / 2, y + W + 8]]); c.setLineDash([]); if (O.son && O.ok) { const k = ((t - O.son) * 0.9) % 1.4; c.save(); c.beginPath(); c.rect(x, y, W, W); c.clip(); c.fillStyle = "rgba(255,255,255,.45)"; c.beginPath(); c.moveTo(x + W * (k * 1.4 - 0.4), y); c.lineTo(x + W * (k * 1.4 - 0.2), y); c.lineTo(x + W * (k * 1.4 - 0.5), y + W); c.lineTo(x + W * (k * 1.4 - 0.7), y + W); c.fill(); c.restore(); }
    for (let i = 0; i < 4; i++) { const [X, Y] = CINI.renk(O, i), s = O.fr === i; oval(c, "rgba(0,0,0,.4)", X, Y + 6, 31, 29); oval(c, s ? "#ffe08a" : "#8a5a2a", X, Y, 31, 29); oval(c, "#f4ecd8", X, Y, 26, 24); if (i) oval(c, SIR[i], X, Y, 20, 18); else { oval(c, "#d8c8a8", X, Y, 20, 18); ciz(c, "#8a3a2a", 4, [[X - 8, Y - 7], [X + 8, Y + 7]]); ciz(c, "#8a3a2a", 4, [[X + 8, Y - 7], [X - 8, Y + 7]]); } }
  },
  boya(O, X, Y) { const { a, x, y } = CINI.olc(O), q = Math.floor((X - x) / a) - 3, r = Math.floor((Y - y) / a); if (q < 0 || q > 2 || r < 0 || r > 5 || O.M[r][q] === O.fr) return; O.M[r][q] = O.fr; sound("tik"); titre(6); if (O.M.every((L, i) => L.every((v, j) => v === O.S[i][2 - j]))) O.bit(true); },
  bas(O, x, y) { const i = [0, 1, 2, 3].find(i => Math.hypot(x - CINI.renk(O, i)[0], y - CINI.renk(O, i)[1]) < 36); if (i != null) { O.fr = i; sound("tap"); return; } CINI.boya(O, x, y); },
  oyna(O, x, y) { CINI.boya(O, x, y); }, birak() {},
  ipucu: O => { const { a, x, y } = CINI.olc(O); for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) if (O.S[r][q]) return O.t < 7 && [[x + (q + 0.5) * a, y + (r + 0.5) * a], [x + (5.5 - q) * a, y + (r + 0.5) * a]]; },
};
function motif(c, x, y, a, v, sag, alt) { const s = a * 0.46; c.save(); c.translate(x, y); c.scale(sag ? -1 : 1, alt ? -1 : 1); c.fillStyle = SIR[v]; if (v === 1) { c.beginPath(); c.moveTo(-s, -s); c.bezierCurveTo(s * 0.4, -s, s, -s * 0.4, s, s); c.bezierCurveTo(-s * 0.4, s, -s, s * 0.4, -s, -s); c.fill(); ciz(c, "#f6f2e6", 2, [[-s * 0.6, -s * 0.6], [s * 0.6, s * 0.6]]); } else if (v === 2) { for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(Math.cos(i * TAU / 6) * s * 0.5, Math.sin(i * TAU / 6) * s * 0.5, s * 0.42, s * 0.25, i * TAU / 6, 0, TAU); c.fill(); } oval(c, "#f6f2e6", 0, 0, s * 0.22, s * 0.22); } else { c.beginPath(); c.moveTo(0, s); c.bezierCurveTo(-s * 1.1, s * 0.5, -s * 0.8, -s * 0.4, -s * 0.5, -s); c.quadraticCurveTo(-s * 0.2, -s * 0.5, 0, -s); c.quadraticCurveTo(s * 0.2, -s * 0.5, s * 0.5, -s); c.bezierCurveTo(s * 0.8, -s * 0.4, s * 1.1, s * 0.5, 0, s); c.fill(); oval(c, "#f6f2e6", 0, s * 0.2, s * 0.14, s * 0.3); } c.restore(); }

export const ZANAAT = {
  ekmek: { Y: EKMEK, ad: () => _t("Nar gibi olunca çek"), sure: 60, ok: () => _t("Altı ekmek de nar gibi! Fırıncılar alkışladı.") },
  kuyum: { Y: KUYUM, ad: () => _t("Taşların sırasını hatırla"), sure: 55, ok: () => _t("Taç kusursuz. Kuyumcular birbirine baktı.") },
  deri: { Y: DERI, ad: () => _t("İpteki rengi tuttur"), sure: 70, ok: () => _t("Üç renk de tuttu. Debbağlar elini boyalı elleriyle sıktı.") },
  cini: { Y: CINI, ad: () => _t("Deseni aynala"), sure: 75, ok: () => _t("Çini fırına girdi. Adın arkasına yazıldı.") },
};
export const tezgahSec = ad => ({ t: _t("Peştamalı kuşan, tezgâha geç"), main: true, oyun: "tezgah-" + ad });
export const tezgahAc = (g, ad) => { const Z = ZANAAT[ad]; return masaOyunu(g, { tur: ad, Y: Z.Y, bas: Z.ad(), iyi: _t("Ustalar seni tanıdı!"), kotu: _t("Ustalar güldü, sen de güldün."), cik: _t("Bırak"), sure: Z.sure + T(g, "sabir") * 0.15 }); };
export function tezgahYaz(g, ad, r) {
  const C = g.court, Z = C.tzg || (C.tzg = { n: 0, ok: {} }), m = v => { if (C.adl && C.adl.mod) C.adl.mod.esnaf = clamp((C.adl.mod.esnaf || 0) + v, -30, 30); };
  if (r == null) return _t("Peştamalı astın. Lonca işini kadıyla çözecek."); Z.n++; m(r ? 8 : 3); if (!r) return _t("İş yarım kaldı ama çarşı günlerce bunu anlattı. Esnaf memnun.");
  const yeni = !Z.ok[ad]; Z.ok[ad] = 1; fx.pres(g, yeni ? 3 : 1); const n = Object.keys(Z.ok).length;
  if (yeni && n === 4) { fx.pres(g, 6); C.nizam = clamp(C.nizam + 4, 0, 100); logEv(g, _t("Zanaatkâr padişah"), _t("Dört loncanın dördü de padişaha ustalık peştamalı bağladı."), "hukumdar", ["osm"]); return ZANAAT[ad].ok() + " " + _t("Artık sana \"Zanaatkâr padişah\" diyorlar."); }
  return ZANAAT[ad].ok() + (yeni ? " " + _t`Ustalık peştamalı: ${n} / 4.` : "");
}
