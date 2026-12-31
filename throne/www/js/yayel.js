// yayel.js (2.71): okçunun kendi gözünden Türk yayı: iki kollu gergin yay, ipek kiriş, ok; yayı kavrayan sol el, kirişi zihgirle çeken sağ el.
// okCiz(c, b, d): ucu (0, 0)'da, sola uzanan ok; b boyu, d tüylerin dönüşü · yay(c, w, h, g, nis, tit, ok, now): g gerilme 0…1 · nis nişan noktası · tit bırakalı kaç sn · ok: kirişte ok var mı
import { hooks, tahtta } from "./state.js";
import { ME } from "./life.js";
import { kapsul } from "./insan.js";
import { oval, cizgi, cokgen, koyu, acik, kat } from "./mimari.js";
const TAU = Math.PI * 2, yum = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

export function okCiz(c, b, d) {
  const q = v => v * b; c.save(); c.lineCap = "round";
  // sap: ortası dolgun, iki ucu ince; tüylerin önünde altın ve al halkalar
  const sap = (r, k) => { c.fillStyle = r; c.beginPath(); c.moveTo(q(-1.02), q(-0.014 * k)); c.quadraticCurveTo(q(-0.5), q(-0.03 * k), q(-0.07), q(-0.015 * k)); c.lineTo(q(-0.07), q(0.015 * k)); c.quadraticCurveTo(q(-0.5), q(0.03 * k), q(-1.02), q(0.014 * k)); c.closePath(); c.fill(); }; sap("#4a2812", 1.12); sap("#c08a4e", 0.8); cizgi(c, "rgba(255,232,186,.75)", q(0.009), [q(-0.98), q(-0.007)], [q(-0.1), q(-0.009)]);
  for (const [u, r] of [[-0.72, "#a8202a"], [-0.695, "#e2b548"], [-0.67, "#a8202a"], [-0.12, "#e2b548"]]) cizgi(c, r, q(0.02), [q(u), q(-0.021)], [q(u), q(0.021)]);
  // temren: çelik, sırtı parlak
  cokgen(c, "#5c6672", [[q(0.06), 0], [q(-0.06), q(-0.042)], [q(-0.12), q(-0.016)], [q(-0.12), q(0.016)], [q(-0.06), q(0.042)]]); cokgen(c, "#e9eff4", [[q(0.05), q(-0.002)], [q(-0.06), q(-0.034)], [q(-0.11), q(-0.01)], [q(-0.11), 0]]);
  // üç tüy: dönerken yassılaşır; aralıklarında çizgi
  for (let i = 0; i < 3; i++) { const k = Math.sin(d + i * 2.094) * q(0.1); if (Math.abs(k) < q(0.012)) continue; const r = i ? "#efe4cc" : "#b0222e"; c.fillStyle = koyu(r, 0.4); c.beginPath(); c.moveTo(q(-0.73), 0); c.quadraticCurveTo(q(-0.79), k * 1.08, q(-0.9), k * 1.08); c.lineTo(q(-1.03), k * 1.08); c.lineTo(q(-0.985), 0); c.closePath(); c.fill(); c.fillStyle = r; c.beginPath(); c.moveTo(q(-0.745), k * 0.08); c.quadraticCurveTo(q(-0.8), k * 0.98, q(-0.9), k); c.lineTo(q(-1.015), k); c.lineTo(q(-0.98), k * 0.08); c.closePath(); c.fill(); c.strokeStyle = "rgba(60,34,18,.4)"; c.lineWidth = q(0.007); c.beginPath(); for (let j = 0; j < 5; j++) { c.moveTo(q(-0.82 - j * 0.035), k * 0.1); c.lineTo(q(-0.85 - j * 0.035), k * 0.9); } c.stroke(); }
  cizgi(c, "#2a160c", q(0.034), [q(-1.055), 0], [q(-1.02), 0]); c.restore();
}

// yay kolunun eğrisi: kabzadan başa, dikten sapma açısı (+ hedefe doğru). Gerilince kol kabzaya doğru eğilir, boyu değişmez.
const ACI = [[0, 0.3], [0.14, 0.27], [0.34, -0.02], [0.54, -0.44], [0.72, -0.78], [0.83, -0.66], [0.91, -0.08], [1, 0.36]], BOY = 0.545, N = 40;
const KAL = [[0, 0.0165], [0.08, 0.014], [0.3, 0.0128], [0.6, 0.0122], [0.76, 0.0138], [0.86, 0.0112], [1, 0.0076]];
const ara = (L, s) => { for (let i = 1; i < L.length; i++) if (s <= L[i][0]) { const [a, p] = L[i - 1], [b, q] = L[i], k = (s - a) / (b - a), y = k * k * (3 - 2 * k); return p + (q - p) * y; } return L[L.length - 1][1]; };
function kolYolu(g) { const P = []; let x = 0, y = -0.045; for (let i = 0; i <= N; i++) { const s = i / N, a = ara(ACI, s) - g * 0.34 * yum(s / 0.62); P.push([x, y, a, ara(KAL, s)]); x += Math.sin(a) * BOY / N; y -= Math.cos(a) * BOY / N; } return P; }
const RAHAT = kolYolu(0)[N], KIRIS = -RAHAT[1] * 1.004;   // kirişin yarısı

const renkler = () => { const l = (tahtta() && hooks.tahtLook ? hooks.tahtLook() : hooks.playerLook && hooks.playerLook()) || {}; return { R: l.robe || ME.robe || "#1f4a3b", T: l.trim || ME.trim || "#e3b84c", S: ME.skin || "#dcaa84" }; };

export function yay(c, w, h, g, nis, tit, ok, now) {
  const H = c.canvas.clientHeight || h, b = Math.min(w * 0.56, H), x = w * 0.385 + (nis[0] - w * 0.6) * 0.12, y = H * 0.8 + (h - H) * 1.1 + (nis[1] - H * 0.55) * 0.12 + Math.sin(now / 900) * b * 0.006, { R, T, S } = renkler();
  const ti = tit < 0.4 ? Math.sin(tit * 95) * 0.022 * (1 - tit / 0.4) : 0, P = kolYolu(g), U = P[N], el = [U[0] - Math.sqrt(Math.max(0, KIRIS * KIRIS - U[1] * U[1])) + ti, g * 0.012];
  c.save(); c.translate(x, y); c.rotate(-0.2); c.scale(b, b); c.lineCap = c.lineJoin = "round";
  if (ok) solKolArka(c, el, R, T, S);
  // yayın iki kolu: karnı boynuz, sırtı al lake; üstünde altın dal
  for (const d of [-1, 1]) { c.save(); c.scale(1, d < 0 ? 1 : -1);
    const Q = (k, a = 0, e = N) => { const L = []; for (let i = a; i <= e; i++) { const [px, py, an, t] = P[i]; L.push([px + Math.cos(an) * t * k, py + Math.sin(an) * t * k]); } return L; }, dolu = (r, k0, k1, a, e) => { const A = Q(k0, a, e), B = Q(k1, a, e).reverse(); c.fillStyle = r; c.beginPath(); [...A, ...B].forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p)); c.closePath(); c.fill(); }, iz = (r, k, lw, a = 0, e = N) => { c.strokeStyle = r; c.lineWidth = lw; c.beginPath(); Q(k, a, e).forEach((p, i) => c[i ? "lineTo" : "moveTo"](...p)); c.stroke(); };
    iz("#1c0c08", 0, 0.031, 0, 34); iz("#1c0c08", 0, 0.0185, 33, N); dolu("#3c2a1e", -1, 0.05); iz("rgba(226,196,150,.5)", -0.62, 0.0034); dolu(kat("#8a1f28", "#5a1218", 0.2), 0, 1.02); iz("#c4483e", 0.72, 0.0045, 1, 30); iz("#e6bc58", 0.08, 0.0026); iz("#e6bc58", 0.95, 0.002, 2, 31);
    for (let i = 5; i < 30; i += 3) { const [px, py, an, t] = P[i], k = 0.5, X = px + Math.cos(an) * t * k, Y = py + Math.sin(an) * t * k; oval(c, "#f0cf78", X, Y, 0.0036, 0.0036); cizgi(c, "#e6bc58", 0.0017, [X + Math.sin(an) * 0.006, Y - Math.cos(an) * 0.006], [X + Math.sin(an + 0.5) * 0.013, Y - Math.cos(an + 0.5) * 0.013]); }
    for (const i of [3, 31, 34]) { const [px, py, an, t] = P[i]; cizgi(c, "#e6bc58", 0.0062, [px - Math.cos(an) * t * 1.05, py - Math.sin(an) * t * 1.05], [px + Math.cos(an) * t * 1.05, py + Math.sin(an) * t * 1.05]); } dolu("#d8c39a", -0.9, 0.9, 38, N);
    c.restore(); }
  // kabza: sahtiyan sarılı
  cizgi(c, "#1c0c08", 0.042, [0, -0.062], [0, 0.062]); cizgi(c, "#5a2a1a", 0.034, [0, -0.06], [0, 0.06]); cizgi(c, "rgba(240,190,130,.35)", 0.007, [-0.008, -0.056], [-0.008, 0.056]); for (const v of [-0.058, 0.058]) cizgi(c, "#e6bc58", 0.007, [-0.018, v], [0.018, v]);
  // kiriş: uçlarında renkli tonç
  const uc = d => [U[0], d * -U[1]]; for (const d of [-1, 1]) { const u = uc(d), v = [u[0] + (el[0] - u[0]) * 0.16, u[1] + (el[1] - u[1]) * 0.16]; cizgi(c, "rgba(30,14,8,.4)", 0.0085, u, el); cizgi(c, "#f6ecd2", 0.0056, u, el); cizgi(c, "#8a1f2b", 0.0095, u, v); cizgi(c, "#e6bc58", 0.0036, [u[0] + (v[0] - u[0]) * 0.2, u[1] + (v[1] - u[1]) * 0.2], v); } cizgi(c, "#2f6a52", 0.0088, [el[0] + (uc(-1)[0] - el[0]) * 0.055, el[1] + (uc(-1)[1] - el[1]) * 0.055], el, [el[0] + (uc(1)[0] - el[0]) * 0.055, el[1] + (uc(1)[1] - el[1]) * 0.055]);
  yayEli(c, R, T, S, () => { if (ok) { const a = Math.atan2(-0.082 - el[1], 0.03 - el[0]), L = 0.445; c.save(); c.translate(el[0] + Math.cos(a) * L * 1.04, el[1] + Math.sin(a) * L * 1.04); c.rotate(a); okCiz(c, L, 0.6); c.restore(); } });
  if (ok) kirisEli(c, el, S);
  c.restore();
}

const boya = (c, sk, L) => { const k = koyu(sk, 0.5); for (const [r, ...a] of L) { c.beginPath(); kapsul(c, ...a); c.strokeStyle = k; c.lineWidth = 0.0058; c.stroke(); } for (const [r, ...a] of L) { c.beginPath(); kapsul(c, ...a); c.fillStyle = r; c.fill(); } };
const yuzey = (c, r, k, ...L) => { c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i < L.length; i += 3) c.bezierCurveTo(...L[i], ...L[i + 1], ...L[i + 2]); c.closePath(); c.strokeStyle = k; c.lineWidth = 0.0066; c.stroke(); c.fillStyle = r; c.fill(); };
const gec = (c, x0, y0, x1, y1, ...D) => { const g = c.createLinearGradient(x0, y0, x1, y1); D.forEach((r, i) => g.addColorStop(i / (D.length - 1), r)); return g; };
const tirnak = (c, sk, x, y, a, s = 1) => { c.save(); c.translate(x, y); c.rotate(a); oval(c, koyu(sk, 0.2), 0, 0, 0.0088 * s, 0.0066 * s); oval(c, acik(sk, 0.5), 0.0006, -0.0004, 0.0074 * s, 0.0052 * s); c.restore(); };
// kolluk: entarinin dar yeni, bilekte sırmalı deri kolçak; dibinde kaftan
function kolluk(c, x, y, a, R, T, uz) {
  c.save(); c.translate(x, y); c.rotate(a); const k = koyu(R, 0.55), g = gec(c, 0, -0.07, 0, 0.07, acik(R, 0.16), R, koyu(R, 0.38));
  yuzey(c, g, k, [-0.1, -0.052], [-0.2, -0.066], [-0.3, -0.082], [-uz, -0.1], [-uz, -0.04], [-uz, 0.05], [-uz, 0.112], [-0.3, 0.092], [-0.2, 0.07], [-0.1, 0.054], [-0.088, 0.02], [-0.088, -0.02], [-0.1, -0.052]);
  c.strokeStyle = koyu(R, 0.4); c.lineWidth = 0.0058; c.beginPath(); for (const [p, q, v] of [[-0.13, -0.02, 0.018], [-0.18, 0.026, 0.05], [-0.15, 0.05, 0.03]]) { c.moveTo(p, q); c.quadraticCurveTo(p - 0.08, q + v * 0.5, p - 0.17, q + v); } c.stroke(); cizgi(c, koyu(T, 0.4), 0.021, [-0.108, -0.054], [-0.108, 0.056]); cizgi(c, T, 0.014, [-0.108, -0.053], [-0.108, 0.055]);
  yuzey(c, gec(c, 0, -0.045, 0, 0.045, "#a8683a", "#7c4522", "#4a2412"), "#2a120a", [-0.004, -0.03], [-0.04, -0.036], [-0.07, -0.042], [-0.1, -0.046], [-0.094, -0.016], [-0.094, 0.018], [-0.1, 0.048], [-0.07, 0.044], [-0.04, 0.038], [-0.004, 0.032], [0.004, 0.01], [0.004, -0.01], [-0.004, -0.03]);
  for (const v of [-0.012, -0.088]) cizgi(c, "#e2b548", 0.0046, [v, -0.032 + v * 0.14], [v + 0.004, 0], [v, 0.034 - v * 0.14]); for (let i = 0; i < 3; i++) { const X = -0.032 - i * 0.019; cizgi(c, "#e2b548", 0.0026, [X, -0.02], [X - 0.009, 0], [X, 0.022]); oval(c, "#f2d48a", X, 0.001, 0.0032, 0.0032); } c.restore();
}
// yayı kavrayan sol el: ayası kabzada, dört parmak öbür yandan döner, başparmak üstlerine kapanır
function yayEli(c, R, T, S, okYaz) {
  const sk = S, k = koyu(sk, 0.5); kolluk(c, -0.052, 0.142, -1.36, R, T, 0.62);
  yuzey(c, gec(c, -0.09, -0.02, 0.02, 0.06, acik(sk, 0.14), sk, koyu(sk, 0.24)), k, [-0.082, 0.146], [-0.097, 0.104], [-0.1, 0.04], [-0.084, -0.012], [-0.076, -0.046], [-0.052, -0.066], [-0.022, -0.064], [0.0, -0.062], [0.012, -0.05], [0.012, -0.02], [0.012, 0.03], [0.006, 0.066], [-0.006, 0.1], [-0.012, 0.12], [-0.018, 0.136], [-0.024, 0.15], [-0.044, 0.156], [-0.064, 0.154], [-0.082, 0.146]);
  c.strokeStyle = "rgba(90,40,22,.3)"; c.lineWidth = 0.0034; c.beginPath(); for (const v of [-0.024, 0.006, 0.034]) { c.moveTo(-0.08 - v * 0.1, v); c.quadraticCurveTo(-0.066, v + 0.004, -0.052, v + 0.001); } c.stroke();
  // kabzanın öbür yanından dönen parmak uçları
  boya(c, sk, [0.062, 0.036, 0.009, -0.018].map((v, i) => { const q = 0.0118 + (i === 0 ? -0.0012 : i * 0.0006); return [gec(c, 0.04, 0, -0.006, 0, koyu(sk, 0.3), sk, acik(sk, 0.1)), 0.029, v - 0.004, q + 0.0016, 0.0035 - i * 0.001, v + 0.001, q]; }));
  for (const [i, v] of [0.062, 0.036, 0.009].entries()) tirnak(c, sk, 0.0025 - i * 0.001, v + 0.0008, Math.PI, 0.9);
  okYaz();
  // başparmak
  boya(c, sk, [[gec(c, -0.05, 0.03, 0, -0.04, sk, acik(sk, 0.12)), -0.05, 0.03, 0.0245, -0.016, -0.028, 0.0168], [gec(c, -0.02, -0.03, 0.03, -0.046, acik(sk, 0.08), acik(sk, 0.2)), -0.016, -0.028, 0.0168, 0.024, -0.046, 0.0128]]); tirnak(c, sk, 0.0262, -0.0476, -0.42, 1.12); oval(c, sk, -0.05, 0.034, 0.024, 0.026); c.strokeStyle = "rgba(90,40,22,.34)"; c.lineWidth = 0.003; c.beginPath(); c.moveTo(-0.022, -0.04); c.quadraticCurveTo(-0.012, -0.034, -0.008, -0.022); c.moveTo(-0.03, 0.05); c.quadraticCurveTo(-0.014, 0.03, -0.006, 0.0); c.stroke();
}
// kirişi çeken kolun gerisi (yayın arkasında kalır)
function solKolArka(c, el, R, T) { c.save(); c.translate(...el); kolluk(c, -0.128, 0.098, -0.68, R, T, 0.62); c.restore(); }
// sağ el: başparmak kirişi zihgirle kancalar, işaret parmağı üstüne kapanır; öteki üç parmak avuçta
function kirisEli(c, el, S) {
  const sk = S, k = koyu(sk, 0.5); c.save(); c.translate(...el);
  boya(c, koyu(sk, 0.06), [[koyu(sk, 0.2), -0.07, 0.076, 0.016, -0.03, 0.07, 0.0138], [koyu(sk, 0.13), -0.076, 0.052, 0.0172, -0.02, 0.052, 0.0148], [koyu(sk, 0.06), -0.078, 0.026, 0.018, -0.014, 0.031, 0.0156]]);
  yuzey(c, gec(c, -0.1, -0.04, -0.09, 0.1, acik(sk, 0.18), sk, koyu(sk, 0.22)), k, [-0.142, 0.076], [-0.132, 0.034], [-0.118, -0.006], [-0.09, -0.03], [-0.072, -0.044], [-0.05, -0.04], [-0.044, -0.022], [-0.04, 0.0], [-0.052, 0.03], [-0.058, 0.056], [-0.062, 0.082], [-0.076, 0.1], [-0.09, 0.114], [-0.104, 0.126], [-0.12, 0.118], [-0.13, 0.108], [-0.14, 0.098], [-0.144, 0.088], [-0.142, 0.076]);
  c.strokeStyle = "rgba(90,40,22,.3)"; c.lineWidth = 0.0032; c.beginPath(); c.moveTo(-0.05, 0.022); c.quadraticCurveTo(-0.062, 0.018, -0.076, 0.022); c.moveTo(-0.056, 0.05); c.quadraticCurveTo(-0.068, 0.046, -0.08, 0.052); c.stroke();
  // başparmak ve zihgir
  boya(c, sk, [[sk, -0.062, 0.028, 0.0195, -0.014, 0.017, 0.0148], [acik(sk, 0.08), -0.014, 0.017, 0.0148, 0.0125, 0.0065, 0.0112]]); c.save(); c.translate(-0.0065, 0.0142); c.rotate(-0.36); yuzey(c, gec(c, 0, -0.016, 0, 0.018, "#fffaf0", "#e6dcc0", "#a8966c"), "#5a4626", [-0.0105, -0.0155], [-0.004, -0.0165], [0.002, -0.0165], [0.008, -0.0148], [0.0105, -0.005], [0.0105, 0.006], [0.0085, 0.0148], [0.016, 0.017], [0.02, 0.021], [0.017, 0.0252], [0.006, 0.0262], [-0.006, 0.022], [-0.0105, 0.0158], [-0.0082, 0.005], [-0.0082, -0.005], [-0.0105, -0.0155]); cizgi(c, "#d8a83e", 0.0026, [-0.0055, -0.0135], [-0.0045, 0.0], [-0.0055, 0.0145]); oval(c, "#a8202a", 0.0025, 0.0015, 0.003, 0.0034); c.restore();
  // işaret parmağı
  boya(c, sk, [[gec(c, -0.08, -0.03, -0.03, -0.01, acik(sk, 0.16), sk), -0.076, -0.018, 0.0186, -0.028, -0.0125, 0.0156], [acik(sk, 0.1), -0.028, -0.0125, 0.0156, 0.0065, -0.002, 0.0116]]); oval(c, acik(sk, 0.1), -0.078, -0.012, 0.015, 0.016); tirnak(c, sk, 0.0072, -0.0044, 0.3, 0.95); c.strokeStyle = "rgba(90,40,22,.32)"; c.lineWidth = 0.003; c.beginPath(); c.moveTo(-0.033, -0.0262); c.quadraticCurveTo(-0.027, -0.018, -0.028, -0.004); c.stroke(); c.restore();
}

// at sırtında: önünde koşan atın ensesi, yelesi ve kulakları. (x, y) iki kulağın arası, s resmin ölçüsü, L: { coat, mane }, u: koşu adımı (0…1)
export function atBoynu(c, x, y, s, L, u) {
  const r = L.coat || "#7a4a2a", ye = L.mane || "#2a1a10", k = koyu(r, 0.55), an = u * TAU, ger = Math.sin(an) * 0.03; c.save(); c.translate(x, y + ger * s); c.scale(s, s * (1 + ger * 0.8)); c.rotate(Math.sin(an * 0.5) * 0.012); c.lineJoin = c.lineCap = "round";
  // çene yanları ve kulakların gerisi
  for (const d of [-1, 1]) { c.fillStyle = koyu(r, d > 0 ? 0.34 : 0.12); c.beginPath(); c.moveTo(d * 0.06, 0.0); c.bezierCurveTo(d * 0.15, 0.02, d * 0.165, 0.12, d * 0.13, 0.24); c.lineTo(d * 0.04, 0.24); c.closePath(); c.fill(); c.strokeStyle = k; c.lineWidth = 0.007; c.stroke(); }
  // dizginler
  for (const d of [-1, 1]) for (const [w, q] of [[0.022, "#2a120a"], [0.014, "#7a2430"]]) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.moveTo(d * 0.135, 0.13); c.quadraticCurveTo(d * (0.24 + ger), 0.5, d * 0.17, 1.5); c.stroke(); }
  // ense: soldan ışık
  c.beginPath(); c.moveTo(-0.075, 0.03); c.bezierCurveTo(-0.1, 0.2, -0.13, 0.36, -0.19, 0.6); c.bezierCurveTo(-0.25, 0.86, -0.34, 1.2, -0.42, 1.7); c.lineTo(0.46, 1.7); c.bezierCurveTo(0.36, 1.2, 0.27, 0.86, 0.2, 0.6); c.bezierCurveTo(0.135, 0.36, 0.1, 0.2, 0.075, 0.03); c.closePath(); c.fillStyle = gec(c, -0.26, 0, 0.26, 0, koyu(r, 0.16), acik(r, 0.16), r, koyu(r, 0.4)); c.fill(); c.strokeStyle = k; c.lineWidth = 0.008; c.stroke(); c.strokeStyle = "rgba(20,8,4,.22)"; c.lineWidth = 0.014; c.beginPath(); c.moveTo(-0.13, 0.52); c.quadraticCurveTo(-0.16, 0.8, -0.24, 1.2); c.stroke();
  // kulaklar: rüzgârla geriye yatar
  for (const d of [-1, 1]) { c.save(); c.translate(d * 0.062, 0.02); c.rotate(d * (0.2 + ger * 2)); c.beginPath(); c.moveTo(-0.034, 0.012); c.bezierCurveTo(-0.05, -0.07, -0.03, -0.14, d * 0.012, -0.19); c.bezierCurveTo(0.036, -0.13, 0.05, -0.06, 0.032, 0.012); c.closePath(); c.fillStyle = gec(c, -0.04, 0, 0.04, 0, acik(r, d < 0 ? 0.2 : 0.06), koyu(r, d < 0 ? 0.12 : 0.36)); c.fill(); c.strokeStyle = k; c.lineWidth = 0.007; c.stroke(); c.strokeStyle = koyu(r, 0.34); c.lineWidth = 0.005; c.beginPath(); c.moveTo(0, -0.01); c.quadraticCurveTo(0.004, -0.09, d * 0.01, -0.15); c.stroke(); c.restore(); }
  // başlık kayışı
  cizgi(c, "#2a120a", 0.034, [-0.105, 0.07], [0, 0.045], [0.105, 0.07]); cizgi(c, "#7a2430", 0.024, [-0.104, 0.07], [0, 0.045], [0.104, 0.07]); for (let i = -2; i < 3; i++) oval(c, "#e2b548", i * 0.042, 0.047 + Math.abs(i) * 0.0105, 0.0078, 0.0078);
  // yele: enseden sağa dökülür, koşuda savrulur
  const sac = (r, n, f) => { c.fillStyle = r; for (let i = 0; i < n; i++) { const v = i / n, a = 0.04 + v * 1.3, sal = Math.sin(an + i * 1.3 + f) * 0.024 + 0.02, X = 0.004 + Math.sin(i * 2.3 + f) * 0.012, L1 = 0.17 + 0.15 * Math.min(1, v * 2.4) + 0.05 * Math.sin(i * 3.7 + f), g = 0.03 + v * 0.03; c.beginPath(); c.moveTo(X - g, a - 0.03); c.bezierCurveTo(X + 0.05 + v * 0.05, a - 0.05 - sal, X + 0.11 + v * 0.08, a + 0.02 - sal, X + 0.1 + v * 0.13 + sal, a + L1 - sal * 2); c.bezierCurveTo(X + 0.06 + v * 0.06, a + L1 * 0.7, X + 0.02, a + L1 * 0.36, X - g, a - 0.03); c.fill(); } };
  sac(koyu(ye, 0.4), 17, 0.6); sac(ye, 15, 0); c.strokeStyle = acik(ye, 0.26); c.lineWidth = 0.005; for (let i = 0; i < 13; i++) { const v = i / 13, a = 0.07 + v * 1.2, sal = Math.sin(an + i * 1.5) * 0.02; c.beginPath(); c.moveTo(-0.01, a); c.quadraticCurveTo(0.07 + v * 0.06, a - 0.01 - sal, 0.09 + v * 0.11 + sal, a + 0.17); c.stroke(); }
  // perçem iki kulağın arasında
  c.fillStyle = ye; c.beginPath(); c.moveTo(-0.03, 0.05); c.bezierCurveTo(-0.034, -0.03, -0.012, -0.068, 0.012, -0.062); c.bezierCurveTo(0.03, -0.04, 0.034, 0.01, 0.028, 0.052); c.closePath(); c.fill(); c.restore();
}
