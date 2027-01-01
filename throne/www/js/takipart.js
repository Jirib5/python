// takipart.js (2.71): gece takibi oyununun resimleri; kuralları, düğmeleri ve yazıları takip.js'te.
// Ölçü: yolda yürüyen 62 birim (1,8 m), karşı kaldırımdaki evler biraz uzakta (1 m = 24 birim), ufuk y = 98.
// Duran her şey (evler, uzaktaki kasaba, ağaçlar, taşlar) gündüz renkleriyle bir kez boyanır, ay ve fener ışığıyla çarpılıp saklanır; insanlar her karede aynı ışıktan geçer.
import * as M from "./mimari.js";
import { ev } from "./evler.js";
import { kasaba, mevsimAdi } from "./kutahya.js";
import { bulutTek, mvs } from "./acikart.js";
import { kopek } from "./hayvanart.js";
import { odunYigin, sepet } from "./icmekan.js";
import { yukCiz } from "./halk.js";
import { person, ME } from "./life.js";
import { seated } from "./oturan.js";
import { drawFlat, kamera } from "./flat.js";
import { B as AV, ates } from "./sehzadeavlu.js";
import { yolBoyu } from "./gecefilm.js";
import { cocuk } from "./sehzadetalim.js";
import { hooks } from "./state.js";
import { k01, yumusak as yum } from "./canli.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, kirp, koyu, acik, kat, rs, kemerYol, kemerTas, tasDuvar, tahta, cati, selvi, agac } = M, TAU = Math.PI * 2;
export const YER = 168, ONYOL = 179, EVY = 147, UFUK = 98;   // şehzadenin yürüdüğü çizgi · adamın yolu (ağaçların önü) · evlerin dibi · ufuk
const lerp = (a, b, k) => a + (b - a) * k, ADIM = 0.476, FENER = "255,186,98";
export const buyuk = y => (y - UFUK) * 62 / 70;   // y çizgisinde duran yetişkinin boyu
// gecelerin ışığı: gece = gündüz rengiyle çarpılan ton (üstten alta), kisi = insanların üstüne düşen, tas = yol taşı
const ISIK = [
  { ust: "#8c9ad6", orta: "#6a78b6", alt: "#5562a0", kisi: "#7e8cc8", tas: "#5e6ba8", uzak: "#66749f" },
  { ust: "#55628c", orta: "#46527c", alt: "#3d486e", kisi: "#66739e", tas: "#46537c", uzak: "#424e70" },
  { ust: "#6e7096", orta: "#5e6188", alt: "#53567c", kisi: "#73769e", tas: "#5a5c84", uzak: "#62658a" },
];

// ============================================================ ışık: gündüz renkleriyle çizilen parça, ay ve fener ışığıyla çarpılır
let GA = null, GB = null, GL = null, KASA = new Map(), kasaK = 0;
export function takipBosalt() { KASA.clear(); GA = GB = GL = PERDE = null; kasaK = 0; }
const tuval = (v, w, h) => { v = v || document.createElement("canvas"); if (v.width < w) v.width = w; if (v.height < h) v.height = h; return v; };
const olcek = c => { const m = c.getTransform(); return Math.hypot(m.a, m.b) || 1; };
// g: dayanaktan [sol, üst, sağ, alt] · gece: renk ya da (b) => renk · L: [x, y, yarıçap, "r,g,b", güç], dayanağa göre
function isikVer(B, w, h, k, g, gece, L, ciz) {
  GA = tuval(GA, w, h); GL = tuval(GL, w, h); const a = GA.getContext("2d"), l = GL.getContext("2d"), b = B.getContext("2d"), T = q => q.setTransform(k, 0, 0, k, g[0] * k, g[1] * k), D = q => q.setTransform(1, 0, 0, 1, 0, 0);
  D(a); a.clearRect(0, 0, w, h); T(a); a.save(); ciz(a); a.restore();
  T(l); l.globalCompositeOperation = "source-over"; l.fillStyle = typeof gece === "function" ? gece(l) : gece; l.fillRect(-g[0] - 1, -g[1] - 1, g[0] + g[2] + 2, g[1] + g[3] + 2); l.globalCompositeOperation = "lighter"; for (const q of L) isik(l, ...q);
  D(b); b.globalCompositeOperation = "source-over"; b.fillStyle = "#1b1620"; b.fillRect(0, 0, w, h); b.drawImage(GA, 0, 0, w, h, 0, 0, w, h); b.globalCompositeOperation = "multiply"; b.drawImage(GL, 0, 0, w, h, 0, 0, w, h); b.globalCompositeOperation = "destination-in"; b.drawImage(GA, 0, 0, w, h, 0, 0, w, h); b.globalCompositeOperation = "source-over"; T(b);
}
// her karede çizilen (insan, köpek)
function isikli(c, x, y, g, gece, L, ciz) {
  const k = Math.min(4.5, olcek(c)), w = Math.ceil((g[0] + g[2]) * k), h = Math.ceil((g[1] + g[3]) * k); GB = tuval(GB, w, h); isikVer(GB, w, h, k, g, gece, L, ciz); c.drawImage(GB, 0, 0, w, h, x - g[0], y - g[1], w / k, h / k);
}
// saklanan resimler aygıtın kendi ölçüsünde boyanır ve tam piksele konur
const olc = c => { const k = Math.min(4.5, olcek(c)); if (Math.abs(k - kasaK) > 1e-4) { KASA.clear(); kasaK = k; } return k; };
function koy(c, v, x, y, k) { const m = c.getTransform(); if (Math.abs(m.a - k) < 1e-4 && !m.b) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(v, Math.round(m.e + x * k), Math.round(m.f + y * k)); c.setTransform(m); } else c.drawImage(v, x, y, v.width / k, v.height / k); }
function sakla(c, ad, w, h, ciz) { const k = olc(c); let v = KASA.get(ad); if (!v) { v = document.createElement("canvas"); v.width = Math.ceil(w * k); v.height = Math.ceil(h * k); ciz(v, k); KASA.set(ad, v); } return v; }
// bir kez boyanıp saklanan, ay ve fener ışığından geçen parça; son: ışıktan sonra eklenen (yanan pencereler)
const parcaHaz = (c, ad, g, gece, L, ciz, son) => sakla(c, ad, g[0] + g[2], g[1] + g[3], (v, k) => { isikVer(v, v.width, v.height, k, g, gece, L, ciz); if (son) son(v.getContext("2d")); });
const parca = (c, ad, x, y, g, ...q) => koy(c, parcaHaz(c, ad, g, ...q), x - g[0], y - g[1], kasaK);
// ışık lekesi: bir kez boyanır, "lighter" ile konur
const leke = (c, ad, x, y, l, u, w, h, a, ciz) => { const v = sakla(c, ad, w, h, (z, k) => { const g = z.getContext("2d"); g.scale(k, k); g.translate(l, u); ciz(g); }), e = c.globalAlpha, o = c.globalCompositeOperation; c.globalAlpha = e * Math.min(1, a); c.globalCompositeOperation = "lighter"; koy(c, v, x - l, y - u, kasaK); c.globalAlpha = e; c.globalCompositeOperation = o; };

// ============================================================ sokağın planı: sığınaklar ve fenerler yerinde kalır, aralarına evler ve bahçe duvarları girer
export function sokakKur(L, boy, n) {
  const S = L.filter(q => q.t === "kapi" || q.t === "agac" || q.t === "araba"), F = L.filter(q => q.t === "fener"), son = boy - 30, P = []; let i = 1, x0 = S.length > 1 ? (S[0].x + S[1].x) / 2 + 6 : 60, onceki = "saray";
  const no = Math.floor(L.reduce((a, q) => a * 31 + q.x * 100, 7) % 9973); P.push({ t: "saray", x0: -220, x1: x0, no });
  while (x0 < son - 1) {
    let j = i, x1 = x0; const enaz = onceki === "ev" && rs(no + P.length * 5) > 0.5 ? 58 : 104;   // iki evden sonra araya alçak bahçe duvarı girebilir
    while (j < S.length - 1 && x1 - x0 < enaz) { x1 = (S[j].x + S[j + 1].x) / 2; j++; } if (j >= S.length - 1 || son - x1 < 60) { x1 = son; j = S.length; } if (x1 - x0 > 178) x1 = x0 + 150;
    const en = x1 - x0, t = en < 92 || onceki === "ev" && P[P.length - 2].t === "ev" ? "duvar" : "ev"; P.push({ t, x0, x1, no: no + P.length * 13 }); onceki = t; x0 = x1; while (i < S.length && S[i].x < x1) i++; j = i;
  }
  for (const p of P) { p.kapi = S.filter(q => q.t === "kapi" && q.x > p.x0 && q.x <= p.x1).map(q => q.x); p.fener = F.filter(q => q.x > p.x0 - 60 && q.x < p.x1 + 60).map(q => q.x); }
  P.push({ t: "han", x0: son, x1: boy + 340, no: no + 3, kapi: [], fener: F.filter(q => q.x > son - 60).map(q => q.x) }); return P;
}

// ---------- derin taş kapı: oyuncu buraya sığınır (açıklık 30 × 50)
const kapiYol = (c, x, y = EVY) => kemerYol(c, x - 15, x + 15, y - 50, y - 31, y);
function derinKapi(c, x, toh) {
  const y = EVY, A = ["#6a4428", "#573820", "#7a5232", "#4a5548"][toh % 4]; kut(c, "rgba(20,8,4,.3)", x + 21, y - 57, 3, 57); tasDuvar(c, x - 21, y - 57, 42, 57, "#d2c4a4", 7, toh, { derz: 0.24 }); kut(c, "#e2d6ba", x - 23, y - 59, 46, 3); kut(c, "rgba(40,20,10,.35)", x - 23, y - 56, 46, 1.2);
  kapiYol(c, x); c.fillStyle = dusey(c, y - 50, y, "#120b09", "#35261c"); c.fill();
  kirp(c, () => kapiYol(c, x), () => {
    cokgen(c, "#8d7c62", [[x - 15, y], [x - 15, y - 50], [x - 10, y - 45], [x - 10, y - 3]]); cokgen(c, "#6a5b48", [[x + 15, y], [x + 15, y - 50], [x + 10, y - 45], [x + 10, y - 3]]);   // yan yüzler
    kirp(c, () => kemerYol(c, x - 10, x + 10, y - 44, y - 28, y - 3), () => { tahta(c, x - 10, y - 46, 20, 44, A, 3.4, { dik: true, uzun: true, toh }); for (const v of [10, 24, 36]) { kut(c, koyu(A, 0.5), x - 10, y - 3 - v, 20, 1.5); for (let i = 0; i < 6; i++) oval(c, "#a59c90", x - 8.4 + i * 3.4, y - 2.3 - v, 0.55, 0.55); } c.strokeStyle = "#c9a04a"; c.lineWidth = 0.6; c.beginPath(); c.arc(x + 5.5, y - 20, 1.5, 0, TAU); c.stroke(); });
    cokgen(c, "#b9aa8c", [[x - 15, y + 1], [x + 15, y + 1], [x + 10, y - 3], [x - 10, y - 3]]); kut(c, dusey(c, y - 50, y - 20, "rgba(10,4,2,.72)", "rgba(10,4,2,0)"), x - 15, y - 50, 30, 30);
  });
  kemerTas(c, x - 15, x + 15, y - 50, y - 31, 5, 11, "#ece0c6", "#bfa680"); cokgen(c, "#c9bb9c", [[x - 19, y + 2.6], [x + 19, y + 2.6], [x + 16, y - 0.4], [x - 16, y - 0.4]]); kut(c, "rgba(30,16,8,.4)", x - 19, y + 2.6, 38, 1);
}
// duvara demir kolla asılı fener
const FENY = 104;
function fenerCiz(c, x) {
  cizgi(c, "#1c1614", 1.3, [x, FENY - 13], [x, FENY - 7]); cizgi(c, "#1c1614", 1.5, [x - 9, FENY - 13], [x + 1.6, FENY - 13]); cizgi(c, "#1c1614", 1, [x - 9, FENY - 5], [x - 5, FENY - 8], [x - 2, FENY - 13]); kut(c, "#1c1614", x - 10, FENY - 16, 1.8, 13);
  cokgen(c, "#2a2220", [[x - 1.2, FENY - 7.6], [x + 1.2, FENY - 7.6], [x + 4.6, FENY - 4], [x - 4.6, FENY - 4]]); kut(c, "#ffd884", x - 3.6, FENY - 4, 7.2, 9); oval(c, "#fff6d6", x, FENY + 0.8, 1.5, 3); for (const d of [-3.8, -0.4, 3]) kut(c, "#2a2220", x + d, FENY - 4, 0.8, 9); kut(c, "#2a2220", x - 4.4, FENY + 4.8, 8.8, 1.6);
}
// ışıktan sonra: yanan pencere, kafesinin gölgesiyle
function yanan(c, [x, y, w, h]) {
  isik(c, x + w / 2, y + h / 2, w * 2.4, FENER, 0.34); kut(c, dusey(c, y, y + h, "#ffdc92", "#f0a146"), x, y, w, h); isik(c, x + w * 0.5, y + h * 0.7, w * 0.8, "255,246,206", 0.6); c.strokeStyle = "rgba(74,38,16,.62)"; c.lineWidth = Math.max(0.3, w * 0.055); c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(x + w * i / 4, y); c.lineTo(x + w * i / 4, y + h); } for (let i = 1; i < 7; i++) { c.moveTo(x, y + h * i / 7); c.lineTo(x + w, y + h * i / 7); } c.stroke();
}
const sarmasik = (c, x, y, w, h, toh, mv) => { const R = mv === "guz" ? ["#5a3a20", "#8a5426", "#b8702c"] : ["#2a4a2c", "#3f6a38", "#62904c"]; for (let i = 0; i < 90; i++) { const u = rs(i * 3 + toh), v = rs(i * 7 + toh) * (0.35 + 0.65 * rs(Math.floor(u * 7) + toh)); oval(c, R[i % 3], x + u * w, y + v * h, 1.5 + rs(i) * 1.1, 1.1 + rs(i + 4) * 0.7, rs(i + 9) * 3); } };
const otlar = (c, x0, x1, toh) => { for (let x = x0; x < x1; x += 9 + rs(x + toh) * 26) { c.strokeStyle = ["#4a6a34", "#6a7a3c", "#3c5a32"][Math.floor(rs(x) * 3)]; c.lineWidth = 0.7; c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.9; c.moveTo(x + a * 0.6, EVY + 1); c.quadraticCurveTo(x + a, EVY - 3, x + a * 2.1, EVY - 4 - rs(i + x) * 4); } c.stroke(); } };

function parcaEv(c, p, G, cam) {
  const { mv, kar } = G, w = p.x1 - p.x0, T = p.no;
  if (p.t === "ev") {
    const h = 112 + rs(T) * 18, tip = [0, 2, 1, 5, 0, 3][Math.floor(rs(T * 3) * 6)], pay = w * 0.036, x = p.x0 + pay, en = w - pay * 2, dolu = [...p.kapi.map(q => [q, 30]), ...p.fener.map(q => [q, 13])], delik = [];
    for (let i = 0; i < 9 && delik.length < 2; i++) { const X = x + en * (0.1 + 0.1 * ((i * 4 + T) % 9)); if (dolu.every(([q, r]) => Math.abs(q - X) > r) && delik.every(d => Math.abs(x + en * d - X) > 26)) delik.push((X - x) / en); }
    tasDuvar(c, p.x0 - 1, EVY - 58, w + 2, 58, "#8f8268", 8, T, { derz: 0.3 }); kut(c, "rgba(20,8,4,.4)", p.x0 - 1, EVY - 58, w + 2, 58);
    ev(c, x, EVY, en, h, { toh: T, tip, zemin: 58 / h, m: 21, cikma: 0.036, sacak: 0.075, kapi: null, delik, mv, kar, cam });
  } else {
    const h = p.t === "saray" ? 78 : 50 + rs(T) * 5, y = EVY - h; for (let X = p.x0 + 12; X < p.x1 - 8; X += 24 + rs(X) * 34) { const z = rs(X * 7 + T); if (z < 0.42) selvi(c, X, EVY - 14, h + 48 + z * 60, mv, Math.round(X)); else if (z < 0.86) agac(c, X, EVY - 10, h + 34 + z * 34, mv, Math.round(X)); }
    tasDuvar(c, p.x0, y, w + 1, h, p.t === "saray" ? "#cdbd9a" : "#b5a588", p.t === "saray" ? 9.5 : 6.5, T, { derz: 0.24 });
    if (p.t === "saray") { for (let X = p.x0 + 26; X < p.x1 - 20; X += 78) if (p.kapi.every(q => Math.abs(q - X) > 40)) { tasDuvar(c, X - 8, y + 6, 16, h - 6, "#d8c9a8", 9.5, T + X, { derz: 0.24 }); kut(c, "rgba(24,10,4,.3)", X + 8, y + 6, 3, h - 6); cokgen(c, "#b8a888", [[X - 9, y + 6], [X + 9, y + 6], [X + 6, y], [X - 6, y]]); } kut(c, "#ddd0b2", p.x0, y - 2, w, 3.4); }
    else for (let i = 0; i < 3; i++) { const X = p.x0 + rs(T + i * 5) * w; if (p.kapi.every(q => Math.abs(q - X) > 34)) sarmasik(c, X - 16, y - 3, 32, 30, T + i, mv); }
    cati(c, p.x0 - 2, p.x1 + 2, y, 7, { gir: 0.4, b: 3.6, kar }); if (kar) kut(c, "#f2f6fa", p.x0 - 2, y - 8, w + 4, 3);
  }
  kut(c, dusey(c, EVY - 16, EVY, "rgba(40,30,20,0)", "rgba(40,30,20,.34)"), p.x0, EVY - 16, w, 16); for (const q of p.kapi) derinKapi(c, q, T + Math.round(q)); if (!kar) otlar(c, p.x0 + 6, p.x1 - 4, T); kut(c, "rgba(16,8,6,.42)", p.x0, EVY, w, 2);
}

// ---------- boş han: çatlak taş cephe, kabaralı büyük kapı; üstünü ot bürümüş, korkuluğun bir yanı yıkık
const hanKapi = (c, X, a = 27) => kemerYol(c, X - a, X + a, EVY - 90 + (27 - a) * 1.4, EVY - 55, EVY);
function hanCiz(c, p, G, boy) {
  const { mv, kar } = G, X = boy + 26, T = p.no, r = "#c0b08e", ust = x => EVY - 92 - 5 * Math.sin(x * 0.05) - (x > boy + 150 ? Math.max(0, 26 - Math.abs(x - boy - 214) * 0.6) * -1 : 0);
  c.save(); c.beginPath(); c.moveTo(p.x0, EVY); for (let x = p.x0; x <= p.x1; x += 5) c.lineTo(x, ust(x) + (rs(x * 3) - 0.5) * 6); c.lineTo(p.x1, EVY); c.closePath(); c.clip(); tasDuvar(c, p.x0, EVY - 124, p.x1 - p.x0, 124, r, 11, T, { derz: 0.3 }); kut(c, dusey(c, EVY - 110, EVY - 74, "rgba(60,54,34,.5)", "rgba(60,54,34,0)"), p.x0, EVY - 120, p.x1 - p.x0, 50); for (let i = 0; i < 12; i++) { const x = p.x0 + rs(i * 7) * (p.x1 - p.x0); kut(c, dusey(c, EVY - 100, EVY - 100 + 60 * rs(i), "rgba(50,42,30,.28)", "rgba(50,42,30,0)"), x, EVY - 104, 6 + rs(i + 3) * 10, 70); } c.restore();
  for (const x of [boy + 104, boy + 138, boy + 182, boy + 246]) { kut(c, "#d8caa8", x - 4.4, EVY - 72, 8.8, 25); kut(c, "#140d0b", x - 2.6, EVY - 70, 5.2, 21); }   // mazgal pencereler
  // taç kapı
  const y = EVY - 134; kut(c, "rgba(20,8,4,.34)", X + 47, y + 16, 6, 118); tasDuvar(c, X - 47, y, 94, 134, "#cbbb97", 10, T + 2, { derz: 0.28 }); kut(c, "#ddcfae", X - 50, y - 4, 100, 5); kut(c, "rgba(30,14,8,.4)", X - 47, y + 1, 94, 2); for (let i = 0; i < 7; i++) if (i !== 4 && i !== 5) tasDuvar(c, X - 49 + i * 14.6, y - 14, 10, 11, "#cbbb97", 5.4, i, { derz: 0.28 });
  c.fillStyle = "#d9caa8"; kemerYol(c, X - 38, X + 38, y + 14, EVY - 58, EVY); c.fill(); kirp(c, () => kemerYol(c, X - 38, X + 38, y + 14, EVY - 58, EVY), () => { kut(c, dusey(c, y + 14, y + 60, "rgba(30,14,8,.62)", "rgba(30,14,8,.08)"), X - 40, y + 10, 80, 130); for (let k = 0; k < 6; k++) { const m = 9 - k, w = 64 / 9, by = y + 44 - k * 6; for (let i = 0; i < m; i++) { const a = X + (i - (m - 1) / 2) * w, h = 6.4; c.fillStyle = dusey(c, by - h, by, "#ece0c4", [0.5, "#c6b692"], [1, "#7f7158"]); c.beginPath(); c.moveTo(a - w * 0.46, by); c.lineTo(a - w * 0.46, by - h * 0.42); c.quadraticCurveTo(a - w * 0.4, by - h * 0.86, a, by - h); c.quadraticCurveTo(a + w * 0.4, by - h * 0.86, a + w * 0.46, by - h * 0.42); c.lineTo(a + w * 0.46, by); c.quadraticCurveTo(a, by - h * 0.36, a - w * 0.46, by); c.fill(); } } });   // mukarnaslı niş
  kemerTas(c, X - 38, X + 38, y + 14, EVY - 58, 5, 15, "#e0d2b0", "#b39f7a"); kemerTas(c, X - 27, X + 27, EVY - 90, EVY - 55, 6, 13, "#e6dabd", "#a4604a"); kut(c, "#120b09", X - 27, EVY - 1, 54, 1);
  c.fillStyle = "#1a100c"; hanKapi(c, X); c.fill(); kanatlar(c, X, 0); cokgen(c, "#b8a988", [[X - 33, EVY + 3], [X + 33, EVY + 3], [X + 28, EVY - 0.5], [X - 28, EVY - 0.5]]);
  // çatlaklar, yıkıntı, ot ve incir
  c.strokeStyle = "rgba(30,16,10,.62)"; c.lineWidth = 0.9; c.beginPath(); for (const [a, b, L] of [[X + 40, y + 4, [[-3, 14], [2, 26], [-4, 40], [1, 52]]], [X - 44, y + 30, [[3, 10], [-1, 24], [4, 33]]], [boy + 206, EVY - 74, [[-5, 12], [3, 26], [-2, 44], [4, 60]]]]) { c.moveTo(a, b); for (const [u, v] of L) c.lineTo(a + u, b + v); } c.stroke();
  for (let i = 0; i < 13; i++) { const x = boy + 186 + rs(i * 3) * 62, s = 3 + rs(i) * 5, r2 = kat("#c8b894", "#8f8064", rs(i + 5)); cokgen(c, r2, [[x - s, EVY + 2], [x - s * 0.9, EVY - s * 0.9], [x + s * 0.3, EVY - s * 1.2], [x + s, EVY - s * 0.3], [x + s * 0.9, EVY + 2]]); kut(c, "rgba(20,10,6,.3)", x - s, EVY + 1, s * 2, 1.4); }
  for (const [x, h] of [[boy + 230, 74], [X - 40, 26]]) { const by = x > boy + 100 ? EVY - 40 : y - 4, U = [[-0.52, -0.62], [-0.3, -0.92], [0.02, -1.06], [0.34, -0.9], [0.56, -0.58]], Y = mv === "guz" ? ["#5f4420", "#94702c", "#c49a44"] : ["#2b4a26", "#466f35", "#76984f"]; c.strokeStyle = "#5a4632"; for (const [u, v] of U) { c.lineWidth = h * 0.045; c.beginPath(); c.moveTo(x, by + 2); c.quadraticCurveTo(x + u * h * 0.24, by + v * h * 0.5, x + u * h, by + v * h); c.stroke(); }
    if (mv !== "kis") for (let j = 0; j < 3; j++) U.forEach(([u, v], q) => { for (let i = 0; i < 24; i++) { const a = rs(i * 3 + q * 40 + j * 11) * TAU, d = Math.sqrt(rs(i * 7 + q * 13 + j * 5)) * h * (0.27 - j * 0.045); oval(c, Y[j], x + u * h * 0.92 + Math.cos(a) * d, by + v * h * 0.92 + Math.sin(a) * d * 0.72 - j * 1.2, h * 0.034, h * 0.023, a); } }); }
  for (let x = p.x0 + 4; x < p.x1; x += 13 + rs(x) * 22) { const Y = x > X - 48 && x < X + 48 ? y - 4 : ust(x) + 2; c.strokeStyle = kar ? "#a89a78" : ["#7a7a3c", "#5a6a34", "#96864a"][Math.floor(rs(x) * 3)]; c.lineWidth = 0.7; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(x + i, Y + 1); c.quadraticCurveTo(x + i, Y - 4, x + i * 1.6 - 2, Y - 6 - rs(i + x) * 5); } c.stroke(); }
  if (kar) for (let i = 0; i < 9; i++) M.karYama(c, p.x0 + 20 + i * 40, EVY + 1, 18, 3, i); otlar(c, p.x0 + 4, X - 40, T); otlar(c, X + 42, p.x1, T + 2); kut(c, "rgba(16,8,6,.42)", p.x0, EVY, p.x1 - p.x0, 2);
}
// kapı kanatları; ac 0 kapalı … 1 ardına kadar açık (içeri döner)
function kanatlar(c, X, ac) {
  const A = "#5a3c22"; kirp(c, () => hanKapi(c, X), () => { for (const d of [-1, 1]) { const u = 1 - ac * 0.74, x0 = d < 0 ? X - 27 : X + 27 - 27 * u, w = 27 * u, dip = EVY - ac * 5; c.save(); if (d > 0) { c.translate(X * 2, 0); c.scale(-1, 1); } const a = X - 27; c.save(); c.beginPath(); c.moveTo(a, EVY); c.lineTo(a, EVY - 92); c.lineTo(a + w, EVY - 92 + ac * 6); c.lineTo(a + w, dip); c.closePath(); c.clip(); tahta(c, a, EVY - 92, w, 92, koyu(A, ac * 0.4), 5.6 * u, { dik: true, uzun: true, toh: 3 }); for (const v of [12, 34, 58]) { kut(c, "#2c1c12", a, EVY - v - 2.6, w, 3); for (let i = 0; i < 6; i++) oval(c, "#a39a8c", a + (i + 0.5) * w / 6, EVY - v - 1.1, 0.8 * u, 0.8); } kut(c, "rgba(12,4,2,.7)", a + w - 0.8, EVY - 92, 0.8, 92); c.restore(); if (ac < 0.3) { c.strokeStyle = "#c9a04a"; c.lineWidth = 0.9; c.beginPath(); c.arc(a + w - 4.6, EVY - 42, 2, 0, TAU); c.stroke(); } c.restore(); void x0; } });
}

// ============================================================ yolun üstündeki sığınaklar: ihtiyar dut, saman yüklü kağnı, odun istifi
function dutCiz(c, T, mv, kar) {   // (0, 0) gövdenin dibi; T: eğiliş, boy ve taç ağaçtan ağaca değişir
  const kab = ["#6b5340", "#5f4c3e", "#755a42"][T % 3], b0 = 0.9 + rs(T * 3) * 0.16; c.scale(T % 2 ? -b0 : b0, b0 * (0.94 + rs(T * 7) * 0.12)); oval(c, "rgba(14,8,10,.4)", 5, 1, 24, 3.4); c.fillStyle = yatay(c, -12, 13, acik(kab, 0.2), [0.35, kab], [1, koyu(kab, 0.55)]); c.beginPath(); c.moveTo(-19, 2); c.quadraticCurveTo(-11, -3, -10, -18); c.quadraticCurveTo(-11, -44, -8, -66); c.lineTo(-20, -92); c.lineTo(-15, -95); c.lineTo(-3, -77); c.lineTo(0, -104); c.lineTo(6, -104); c.lineTo(6, -78); c.lineTo(20, -96); c.lineTo(25, -92); c.lineTo(10, -64); c.quadraticCurveTo(9, -40, 11, -18); c.quadraticCurveTo(13, -4, 22, 2); c.quadraticCurveTo(10, 0, 5, 3); c.quadraticCurveTo(-4, -1, -19, 2); c.closePath(); c.fill();
  c.lineWidth = 0.8; for (let i = 0; i < 26; i++) { const x = -9 + rs(i * 3 + T) * 18, y = -6 - rs(i * 7 + T) * 56, h = 6 + rs(i) * 12; c.strokeStyle = i % 3 ? "rgba(30,16,10,.5)" : "rgba(214,190,150,.28)"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (rs(i + 9) - 0.5) * 3, y - h * 0.5, x + (rs(i + 5) - 0.5) * 2, y - h); c.stroke(); } if (T % 5 === 1) { oval(c, "#1c110c", 1, -47, 3, 4.8); c.strokeStyle = koyu(kab, 0.3); c.lineWidth = 1.2; c.beginPath(); c.ellipse(1, -47, 3.5, 5.4, 0, 0, TAU); c.stroke(); } else if (T % 5 === 3) { c.fillStyle = koyu(kab, 0.12); c.beginPath(); c.moveTo(8, -40); c.lineTo(15, -47); c.lineTo(14, -43); c.lineTo(9, -34); c.closePath(); c.fill(); oval(c, "#c9a878", 14.6, -45, 1.2, 2.3, 0.5); }
  c.strokeStyle = koyu(kab, 0.1); for (const [x0, y0, x1, y1, w] of [[-17, -92, -40, -118, 3], [-17, -92, -22, -132, 2.4], [3, -103, -6, -146, 3], [3, -103, 18, -140, 2.6], [22, -93, 44, -116, 3], [22, -93, 30, -134, 2.2]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 3, (y0 + y1) / 2 + 5, x1, y1); c.stroke(); if (mv === "kis") for (let i = 0; i < 6; i++) { const a = -2.4 + i * 0.36 + rs(i + x1) * 0.4, X = lerp(x0, x1, 0.5 + i * 0.09), Y = lerp(y0, y1, 0.5 + i * 0.09); c.lineWidth = 0.9; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + Math.cos(a) * 8, Y + Math.sin(a) * 9, X + Math.cos(a) * 16, Y + Math.sin(a) * 15 - 3); c.stroke(); } if (kar) cizgi(c, "#f2f6fa", w * 0.5, [x0, y0 - w * 0.4], [x1, y1 - w * 0.4]); }
  if (mv === "kis") return; const R = mv === "guz" ? ["#5c3a1a", "#8f5c26", "#c08a3a"] : ["#24401f", "#3e6632", "#6d9450"], K = []; for (let i = 0; i < 19; i++) { const a = i / 19 * TAU + rs(i * 5 + T) * 0.4, q = i < 12 ? 0.68 + rs(i + T) * 0.32 : rs(i * 3 + T) * 0.45; K.push([2 + Math.cos(a) * q * (40 + rs(T) * 10), -128 + Math.sin(a) * q * (28 + rs(T + 1) * 8), 10 + rs(i * 7 + T) * 7]); }
  K.sort((a, b) => b[1] - a[1]); for (const [x, y, r] of K) for (let j = 0; j < 3; j++) for (let i = 0; i < 26; i++) { const a = rs(i * 3 + j * 40 + x) * TAU, q = Math.sqrt(rs(i * 7 + j * 11 + y)) * (1 - j * 0.2); oval(c, kat(R[j], R[Math.min(2, j + 1)], rs(i + x) * 0.6), x + Math.cos(a) * q * r - j * 1.6, y + Math.sin(a) * q * r * 0.78 - j * 1.8, 1.9 + rs(i) * 0.9, 1.2 + rs(i + 2) * 0.5, a); }
}
function arabaCiz(c, T, kar) {   // (0, 0) yer; oku yere indirilmiş kağnı, üstünde saman · ya da örtülü odun istifi
  if (T % 2) {
    odunYigin(c, 0, 0, 5.3, 5, 6, T); const y = -40; c.fillStyle = "#a88a56"; c.beginPath(); c.moveTo(-33, y + 9); c.quadraticCurveTo(-30, y - 6, -14, y - 7); c.lineTo(17, y - 8); c.quadraticCurveTo(31, y - 5, 33, y + 10); c.quadraticCurveTo(16, y + 4, 0, y + 7); c.quadraticCurveTo(-16, y + 3, -33, y + 9); c.fill(); c.strokeStyle = "rgba(70,46,20,.4)"; c.lineWidth = 0.7; c.beginPath(); for (let i = 0; i < 12; i++) { const x = -28 + i * 5.1; c.moveTo(x, y - 5); c.lineTo(x + 2, y + 7); } c.moveTo(-32, y + 2); c.quadraticCurveTo(0, y - 4, 32, y + 3); c.stroke();
    for (const x of [-34, 34]) { kut(c, yatay(c, x - 2, x + 2, "#8a6238", "#4a3018"), x - 2, -50, 4, 51); } if (kar) { c.fillStyle = "#f2f6fa"; c.beginPath(); c.moveTo(-31, y + 1); c.quadraticCurveTo(-14, y - 13, 6, y - 11); c.quadraticCurveTo(26, y - 11, 32, y + 2); c.quadraticCurveTo(0, y - 6, -31, y + 1); c.fill(); } sepet(c, 45, 0, 8, 13); return;
  }
  const teker = (x, y, r, k) => { oval(c, koyu("#6a4626", 0.5), x + 2.4, y, r, r); oval(c, k, x, y, r, r); c.strokeStyle = "#2c1a0e"; c.lineWidth = r * 0.12; c.beginPath(); c.arc(x, y, r * 0.95, 0, TAU); c.stroke(); c.lineWidth = r * 0.05; c.beginPath(); for (const u of [-0.36, 0.34]) { c.moveTo(x + u * r, y - r * 0.9); c.lineTo(x + u * r, y + r * 0.9); } c.stroke(); for (const v of [-0.5, 0.5]) kut(c, "#4a2e18", x - r * 0.86, y + v * r - r * 0.09, r * 1.72, r * 0.18); oval(c, "#3a2412", x, y, r * 0.24, r * 0.24); oval(c, "#8a6238", x - 0.6, y - 0.6, r * 0.13, r * 0.13); };
  oval(c, "rgba(14,8,10,.42)", 2, 1, 44, 4); teker(6, -17, 15, "#5a3a20"); cizgi(c, "#4a2e18", 3.4, [28, -19], [62, -3]); cizgi(c, "#8a6238", 1.3, [28, -20], [61, -4.4]);
  c.fillStyle = "#b8954a"; c.beginPath(); c.moveTo(-36, -20); c.bezierCurveTo(-42, -34, -28, -47, -10, -48); c.bezierCurveTo(8, -52, 32, -46, 36, -32); c.quadraticCurveTo(38, -24, 34, -20); c.closePath(); c.fill(); c.lineWidth = 0.7; for (let i = 0; i < 190; i++) { const u = rs(i * 3 + T) * 2 - 1, v = rs(i * 7 + T), x = u * 36, y = -20 - v * 27 * Math.sqrt(1 - u * u * 0.72), a = -0.5 + rs(i) * 1.6; c.strokeStyle = ["#e2c474", "#8f6c2c", "#cfab58", "#6f5220"][i % 4]; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 4); c.stroke(); }
  for (const x of [-22, 4, 26]) { c.strokeStyle = "#4a3420"; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - 3, -20); c.quadraticCurveTo(x + 3, -38, x - 1, -49 + Math.abs(x) * 0.12); c.stroke(); } if (kar) { c.fillStyle = "rgba(242,246,250,.92)"; c.beginPath(); c.moveTo(-31, -39); c.bezierCurveTo(-24, -50, 14, -56, 33, -38); c.quadraticCurveTo(4, -44, -31, -39); c.fill(); }
  kut(c, "#7a522e", -38, -22, 76, 4.4); kut(c, "#a8784a", -38, -22, 76, 1.1); for (const x of [-34, -12, 12, 32]) { kut(c, yatay(c, x - 1.6, x + 1.6, "#9a6c40", "#54361e"), x - 1.6, -42, 3.2, 24); } teker(-8, -15.5, 16.5, "#7a5230");
}

// ============================================================ yol taşları: her sıra kendi derinliğinde kayar
const PER = 300; let SIRA = null;
function yerCiz(c, G) {
  const { V, cam, n, kar } = G, alt = G.vh - G.alt, R = ISIK[n], A = "yer" + n + (kar ? "k" : ""); if (!SIRA || SIRA.alt !== alt) { SIRA = []; SIRA.alt = alt; for (let y = EVY; y < alt + 2;) { const d = Math.max(1.5, (y - UFUK) * (y - UFUK) / 1631); SIRA.push([y, d]); y += d; } }
  const son = SIRA[SIRA.length - 1], H = son[0] + son[1] - EVY, L = n === 1 ? ["#6f7480", "#848a96", "#5f646e"] : ["#8d877e", "#a39c90", "#77716a"];
  const v = parcaHaz(c, A + alt, [0, 0, PER, H], b => { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, R.alt); g.addColorStop(0.3, R.tas); g.addColorStop(1, koyu(R.tas, 0.45)); return g; }, [], g => {
    kut(g, "#4e4842", 0, 0, PER, H); SIRA.forEach(([Y, d], r) => { const y = Y - EVY, m = Math.max(8, Math.round(PER / ((Y - UFUK) * 0.17))), E = []; let top = 0; for (let i = 0; i < m; i++) { const e = 0.7 + rs(r * 37 + i * 3) * 0.6; E.push(e); top += e; } let x = 0; E.forEach((e, i) => { const w = e / top * PER, u = rs(r * 13 + i * 7), k = kat(L[Math.floor(u * 3)], L[(Math.floor(u * 3) + 1) % 3], rs(i + r * 5)), h = d * (0.8 + rs(i * 5 + r) * 0.12), Q = Math.min(h * 0.42, w * 0.3); g.fillStyle = k; g.beginPath(); g.roundRect(x + w * 0.05, y + d * 0.1, w * 0.9, h, Q); g.fill(); if (d > 2.2) { g.fillStyle = `rgba(255,250,236,${0.12 + u * 0.16})`; g.beginPath(); g.ellipse(x + w * 0.46, y + d * 0.3, w * 0.3, h * 0.17, 0, 0, TAU); g.fill(); g.fillStyle = "rgba(24,14,10,.24)"; g.beginPath(); g.roundRect(x + w * 0.08, y + d * 0.1 + h * 0.78, w * 0.84, h * 0.22, h * 0.1); g.fill(); } if (kar && rs(i * 11 + r * 3) > 0.42) oval(g, "rgba(240,246,252,.86)", x + w * 0.5, y + d * 0.42, w * 0.5, h * 0.36); if (!kar && rs(i * 17 + r * 29) > 0.93) for (let q = 0; q < 4; q++) oval(g, "#5f7a3e", x + w * 0.02 + q * 0.5, y + d * 0.2 - q * d * 0.05, w * 0.025, d * 0.2); x += w; }); });
    if (n === 1) for (let i = 0; i < 40; i++) { const y = rs(i * 3) * H; kut(g, "rgba(214,226,250,.16)", rs(i * 7) * PER, y, 14 + rs(i) * 26, 0.5 + y * 0.012); }
  });
  const k = kasaK, m = c.getTransform(), tam = Math.abs(m.a - k) < 1e-4, W = v.width, on = SIRA.findIndex(([y]) => y > 170); if (tam) c.setTransform(1, 0, 0, 1, 0, 0);
  const serit = (y0, y1, f) => { const kay = (((cam * f) % PER) + PER) % PER, a = Math.round((y0 - EVY) * k), b = Math.min(v.height, Math.round((y1 - EVY) * k)); if (b <= a) return; if (tam) { const Y = Math.round(m.f + EVY * k) + a; for (let X = Math.round(m.e - kay * k); X < m.e + V * k; X += W - 1) c.drawImage(v, 0, a, W, b - a, X, Y, W, b - a); } else for (let x = -kay; x < V; x += PER) c.drawImage(v, 0, a, W, b - a, x, EVY + a / k, PER + 0.4, (b - a) / k + 0.3); };
  serit(EVY, SIRA[on][0], 1); for (let i = on; i < SIRA.length; i++) serit(SIRA[i][0], SIRA[i][0] + SIRA[i][1], (SIRA[i][0] - UFUK) / 74); if (tam) c.setTransform(m);   // uzak sıralar evlerle birlikte, öndekiler daha hızlı kayar
}

// ============================================================ gök ve uzak kasaba
let BULUT = null, bulutN = -1;
function gokCiz(c, G) {
  const { V, vh, alt, n, N, t } = G, mx = V * 0.74, my = -alt + (vh > 260 ? 62 : 21), H = alt + 112;
  koy(c, sakla(c, "gok" + Math.round(V) + "|" + Math.round(vh), V + 1, H, (v, k) => { const g = v.getContext("2d"); g.scale(k, k); g.translate(0, alt); kut(g, dusey(g, -alt, 112, ...N.gok), 0, -alt, V + 1, H);
    if (n !== 1) for (let i = 0; i < (n ? 60 : 190); i++) { const x = rs(i * 3 + 1) * V, y = -alt + rs(i * 7 + 2) * (H - 10), u = 1 - k01((y + 20) / 130), z = i % 13 ? 0.34 + rs(i + 20) * 0.42 : 0.95; if (Math.hypot(x - mx, y - my) < 26) continue; oval(g, `rgba(232,238,255,${(0.3 + rs(i + 3) * 0.6) * (n ? 0.4 : 1) * (0.35 + u * 0.65)})`, x, y, z, z); }
    if (n === 1) { isik(g, mx, my, 80, "150,170,214", 0.34); isik(g, mx, my, 26, "206,218,246", 0.3); }
    else { isik(g, mx, my, n ? 120 : 96, "176,196,255", n ? 0.42 : 0.46); isik(g, mx, my, 34, "226,234,255", n ? 0.4 : 0.5); g.save(); g.globalAlpha = n ? 0.72 : 1; const r = 13, q = g.createRadialGradient(mx - 3, my - 3, 1, mx, my, r); q.addColorStop(0, "#fffdf0"); q.addColorStop(0.7, "#f1eedd"); q.addColorStop(1, "#d6d4cc"); g.fillStyle = q; g.beginPath(); g.arc(mx, my, r, 0, TAU); g.fill(); g.clip(); for (const [a, b, e, f, o] of [[-4, -3.6, 4.6, 3.4, 0.2], [2.6, -4.6, 3, 2.4, 0.16], [4.6, 1, 2.6, 3.4, 0.15], [-5.6, 3, 2.6, 3.2, 0.15], [0.6, 5, 3.6, 2.2, 0.12], [-0.4, 0.4, 2, 1.6, 0.1]]) oval(g, `rgba(116,122,146,${o})`, mx + a, my + b, e, f, 0.3); for (const [a, b] of [[1.6, 8.4], [-3, 7], [6.6, -4]]) oval(g, "rgba(255,255,250,.5)", mx + a, my + b, 0.9, 0.7); g.restore(); }
  }), 0, -alt, kasaK);
  if (!n) for (let i = 0; i < 9; i++) { const x = rs(i * 31 + 4) * V, y = -alt + rs(i * 17 + 5) * (alt + 30), a = Math.max(0, Math.sin(t * (1.1 + rs(i)) + i * 2)); if (Math.hypot(x - mx, y - my) > 30) { oval(c, `rgba(240,244,255,${0.75 * a})`, x, y, 0.9, 0.9); oval(c, `rgba(210,224,255,${0.4 * a})`, x, y, 3, 0.3); oval(c, `rgba(210,224,255,${0.4 * a})`, x, y, 0.3, 3); } }
  if (!BULUT || bulutN !== n) { bulutN = n; BULUT = [0, 1, 2].map(i => { const v = document.createElement("canvas"); v.width = 480; v.height = 210; const g = v.getContext("2d"); bulutTek(g, i, 240, 116, 470, 1, n === 1 ? 1 : 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = dusey(g, 20, 190, n === 1 ? "rgba(52,62,90,.7)" : n ? "rgba(92,96,128,.66)" : "rgba(104,118,170,.6)", n === 1 ? "rgba(22,28,46,.9)" : n ? "rgba(48,50,76,.86)" : "rgba(34,42,84,.86)"); g.fillRect(0, 0, 480, 210); return v; }); }
  const m = n === 1 ? 7 : 4; c.save(); for (let i = 0; i < m; i++) { const w = (n === 1 ? 190 : 118) * (0.7 + rs(i * 3 + n) * 0.6), x = ((rs(i * 7 + n) * (V + w) + i * V / m + t * (1.2 + rs(i) * 1.6)) % (V + w)) - w * 0.5, y = -alt + (vh > 260 ? 20 + rs(i * 5 + 1) * (alt + 10) : 8 + rs(i * 5 + 1) * (alt + 22)); c.globalAlpha = n === 1 ? 0.92 : 0.6 + rs(i) * 0.2; c.drawImage(BULUT[i % 3], x - w / 2, y - w * 0.24, w, w * 0.4375); } c.restore();
}
function uzakCiz(c, G) {
  const { V, cam, n, s } = G, x0 = -70, x1 = G.boy * 0.25 + V + 60, W = x1 - x0, L = [];
  parca(c, "uzak" + n + s + Math.round(V), -cam * 0.25, 0, [70, 24, x1, 116], ISIK[n].uzak, [], g => { kasaba(g, { x0, x1, y: 106, tepe: 26, ev: 19, sira: 4, cami: 214, isik: 1, s, toh: 3 }, L); }, g => { g.globalCompositeOperation = "source-atop"; kut(g, dusey(g, 20, 112, "rgba(60,72,122,0)", n === 2 ? "rgba(124,126,158,.72)" : "rgba(58,68,112,.42)"), x0, 0, W, 116); g.globalCompositeOperation = "source-over"; for (const [x, y, w, h, k] of L) if (rs(k * 3 + x) > 0.35) { isik(g, x + w / 2, y + h / 2, 5, FENER, n === 2 ? 0.3 : 0.5); kut(g, n === 2 ? "#d8b078" : "#ffcf7a", x, y, w, h); } });
}

// ============================================================ kişiler
function kukuleta(c, x, y, r, f, o = {}) {   // başlık: f 1 önüne … -1 arkasına bakar; o.yuz 0…1 yüzüne ışık düşer
  const R = o.renk || "#3a2e28", K = (a, b) => [x + a * r, y + b * r], q = f;
  c.fillStyle = c.createLinearGradient(x - r * 1.5, y - r, x + r * 1.5, y + r); c.fillStyle.addColorStop(0, acik(R, 0.12)); c.fillStyle.addColorStop(0.55, R); c.fillStyle.addColorStop(1, koyu(R, 0.35));
  c.strokeStyle = koyu(R, 0.55); c.lineWidth = Math.max(0.5, r * 0.09); c.lineJoin = "round"; c.beginPath(); c.moveTo(...K(-1.7, 2.1)); c.bezierCurveTo(...K(-1.55, 1.3), ...K(-1.42 - q * 0.12, 0.5), ...K(-1.38 - q * 0.14, -0.2)); c.bezierCurveTo(...K(-1.34 - q * 0.2, -1.3), ...K(-0.75 - q * 0.35, -1.86), ...K(-0.1 - q * 0.45, -1.92)); c.bezierCurveTo(...K(0.7 - q * 0.1, -1.86), ...K(1.24 - q * 0.05, -1.2), ...K(1.36 - q * 0.12, -0.2)); c.bezierCurveTo(...K(1.42 - q * 0.1, 0.5), ...K(1.5, 1.3), ...K(1.7, 2.1)); c.quadraticCurveTo(...K(0, 2.75), ...K(-1.7, 2.1)); c.closePath(); c.fill(); c.stroke();
  const ax = x + q * r * 0.42, en = r * (0.9 - Math.abs(q) * 0.14); c.fillStyle = koyu(R, 0.28); c.beginPath(); c.ellipse(ax, y - r * 0.05, en * 1.2, r * 1.28, 0, 0, TAU); c.fill(); c.fillStyle = "#0d0808"; c.beginPath(); c.ellipse(ax, y, en, r * 1.12, 0, 0, TAU); c.fill();
  c.save(); c.beginPath(); c.ellipse(ax, y, en, r * 1.12, 0, 0, TAU); c.clip(); const z = o.yuz || 0, T = "#c08c66"; c.globalAlpha = 0.24 + 0.76 * z; oval(c, T, ax + q * r * 0.1, y + r * 0.1, en * 0.82, r * 0.98); cizgi(c, "#2a1a10", r * 0.15, [ax - r * 0.5 + q * r * 0.12, y - r * 0.33], [ax - r * 0.14 + q * r * 0.12, y - r * 0.26]); cizgi(c, "#2a1a10", r * 0.15, [ax + r * 0.14 + q * r * 0.12, y - r * 0.26], [ax + r * 0.5 + q * r * 0.12, y - r * 0.33]);
  for (const d of [-0.32, 0.32]) { const gx = ax + (d + q * 0.12) * r, gy = y - r * 0.06; oval(c, "#f2ead8", gx, gy, r * 0.17, r * 0.1); oval(c, "#20120c", gx + q * r * 0.07, gy, r * 0.085, r * 0.095); }
  c.globalAlpha = 1; c.fillStyle = o.atki || "#4a3a34"; c.beginPath(); c.moveTo(ax - r * 1.1, y + r * 0.22); c.quadraticCurveTo(ax + q * r * 0.2, y + r * 0.02, ax + r * 1.1, y + r * 0.22); c.lineTo(ax + r * 1.1, y + r * 1.5); c.lineTo(ax - r * 1.1, y + r * 1.5); c.closePath(); c.fill(); c.strokeStyle = "rgba(16,8,6,.4)"; c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(ax - r * 0.8, y + r * 0.5); c.quadraticCurveTo(ax, y + r * 0.34, ax + r * 0.8, y + r * 0.54); c.moveTo(ax - r * 0.8, y + r * 0.78); c.quadraticCurveTo(ax, y + r * 0.66, ax + r * 0.8, y + r * 0.8); c.stroke(); kut(c, dusey(c, y - r * 1.2, y - r * 0.1, `rgba(8,4,4,${0.9 - z * 0.45})`, "rgba(8,4,4,0)"), ax - r * 1.2, y - r * 1.2, r * 2.4, r * 1.1); c.restore();
  c.strokeStyle = "rgba(12,6,6,.35)"; c.lineWidth = r * 0.08; c.beginPath(); { const z = q < 0 ? -1 : 1, u = Math.abs(q); c.moveTo(...K(-1.24 * z, -0.5)); c.quadraticCurveTo(...K(-1.48 * z, 0.6), ...K(-1.2 * z, 1.9)); if (u > 0.5) { c.moveTo(...K(-0.72 * z, -1.62)); c.quadraticCurveTo(...K(-1.12 * z, -0.8), ...K(-0.98 * z, 0.3)); } c.moveTo(...K(1.2 * z, 1.3)); c.lineTo(...K(1.24 * z, 2)); } c.stroke();
}
const elFeneri = (c, x, y, s, a) => { cizgi(c, "#1c1410", s * 0.012, [x, y], [x, y + s * 0.045]); cokgen(c, "#3a2a1c", [[x - s * 0.018, y + s * 0.045], [x + s * 0.018, y + s * 0.045], [x + s * 0.04, y + s * 0.07], [x - s * 0.04, y + s * 0.07]]); kut(c, a > 0.3 ? "#ffdf8a" : "#6a4a26", x - s * 0.034, y + s * 0.07, s * 0.068, s * 0.09); if (a > 0.3) oval(c, "#fffbe6", x, y + s * 0.116, s * 0.016, s * 0.032); for (const d of [-0.034, -0.004, 0.026]) kut(c, "#3a2a1c", x + d * s, y + s * 0.07, s * 0.009, s * 0.09); kut(c, "#3a2a1c", x - s * 0.042, y + s * 0.158, s * 0.084, s * 0.018); };
// kukuletalı: yür 1 yürür · f başın yönü · kaldir 0…1 feneri arkaya uzatır · cuval · renk
export function kukuletali(c, s, o) {
  const { t = 0, yur = 0, f = 1, kaldir = 0, cuval = 1, renk = "#4a392f", ust = "#382b25", ac = 0 } = o, look = { robe: renk, inner: koyu(renk, 0.3), trim: koyu(renk, 0.25), sash: "#241a16", skin: "#b98a64", hat: "keceli", hatColor: ust, beard: null, biyik: null, kilik: "aba", ustRenk: ust, sade: true, kare: 1, seed: 4, shoe: "#1c1410" };
  if (yur) { person(c, 0, 0, s, { ...look, act: cuval ? "carry" : "walk", yuk: cuval ? "cuval" : undefined, item: "#c9b48a", t, dir: 1, ...(cuval ? null : { armTo: [0.05, -0.53], backTo: [-0.02, -0.52] }) }); const e = cuval ? 0.13 : 0, hx = s * 0.022 + Math.sin(e) * s * 0.425, hy = -s * 0.905 + (1 - Math.cos(e)) * s * 0.42 + Math.abs(Math.sin(t * 6.5)) * s * 0.012; kukuleta(c, hx, hy, s * 0.074, f, { renk: ust }); if (cuval) elFeneri(c, s * 0.02, -s * 0.44, s * 0.8, 0); return; }
  if (cuval) yukCiz(c, s, { yuk: "cuval", item: "#c9b48a", t: 0 }, "arka"); const h = [lerp(-0.14, -0.33, kaldir), lerp(-0.42, -0.735, kaldir)];
  person(c, 0, 0, s, { ...look, act: "stand", t, dir: 1, armTo: cuval ? [0.03, -0.69] : [0.035, -0.5], backTo: cuval ? h : [-0.03, -0.495], backPose: "fist", frontPose: "fist" }); if (cuval) elFeneri(c, h[0] * s, h[1] * s, s, ac); kukuleta(c, s * 0.006, -s * 0.905, s * 0.074, f, { renk: ust, yuz: ac });
}
const golge = (c, x, y, s, a = 0.42) => oval(c, `rgba(8,6,16,${a})`, x + s * 0.03, y + 0.6, s * 0.2, s * 0.034);

// ============================================================ bütün kare: G = { V, vh, alt, cam, O, N, n, t, look, az }; tuvalin ölçüsü oyunun birimi, (0, 0) YER çizgisinin 168 üstü
export function sokakCiz(c, G) {
  const { V, vh, alt, cam, O, N, n, t, look, az } = G, R = ISIK[n], s = mevsimAdi(), a = cam - 10, b = cam + V + 10, son = O.evre === "son", iyi = son && O.ok; G.s = s; G.mv = mvs(s).replace("|", ""); G.kar = s === "kis" && n !== 1; G.boy = N.boy;
  if (!O.plan) O.plan = sokakKur(O.L, N.boy, n); c.save(); gokCiz(c, G); uzakCiz(c, G); if (n === 2) kut(c, dusey(c, 20, 112, "rgba(120,122,154,0)", "rgba(132,134,166,.62)"), 0, 20, V, 92);
  // evler: görünenler çizilir, sıradaki bir parça da her karede önceden hazırlanır
  const geceSer = g => { const q = g.createLinearGradient(0, -20, 0, EVY + 4); q.addColorStop(0, R.ust); q.addColorStop(0.5, R.orta); q.addColorStop(1, R.alt); return q; }; c.translate(-cam, 0); let hazir = 0;
  for (const p of O.plan) {
    const gor = p.x1 + 20 > a && p.x0 - 20 < b, ad = "p" + p.no + p.t + p.x0.toFixed(1); if (!gor && (KASA.has(ad) || hazir++)) continue; const cam2 = [], L = p.fener.map(q => [q, FENY + 4, 54, FENER, 0.86]), don = f => g => { g.translate(-p.x0, 0); f(g); };
    (gor ? parca : (q, z, x, y, ...r) => parcaHaz(q, z, ...r))(c, ad, p.x0, 0, [16, 58, p.x1 - p.x0 + 16, EVY + 4], b2 => { b2.save(); b2.translate(-p.x0, 0); const r = geceSer(b2); b2.restore(); return r; }, L.map(([x, ...q]) => [x - p.x0, ...q]), don(g => p.t === "han" ? hanCiz(g, p, G, N.boy) : parcaEv(g, p, G, (x, y, w, h, i) => cam2.push([x, y, w, h, i]))), don(g => { cam2.forEach((q, i) => { if (rs(p.no * 17 + i * 5) > 0.8) yanan(g, q); }); }));
  }
  for (const q of O.L) if (q.t === "fener" && q.x < N.boy - 40 && q.x > a - 20 && q.x < b + 20) { const f = 1 + 0.05 * Math.sin(t * 9 + q.x) + 0.03 * Math.sin(t * 23 + q.x); fenerCiz(c, q.x); leke(c, "hale", q.x, FENY + 1, 30, 30, 60, 60, 0.86 * f, g => { isik(g, 0, 0, 30, FENER, 0.3); isik(g, 0, 0, 17, "255,220,140", 0.5); }); }
  c.translate(cam, 0); yerCiz(c, G); c.translate(-cam, 0);
  // yerdeki ışık ve su
  for (const q of O.L) { if (q.x < a - 60 || q.x > b + 60) continue; if (q.t === "fener" && q.x < N.boy - 40) { leke(c, "havuz", q.x, YER, 44, 18, 88, 36, 0.9 + 0.1 * Math.sin(t * 9 + q.x), g => { for (const [y, rx, ry, r, z] of [[0, 44, 17, "206,132,56", 0.55], [1, 29, 9.4, "255,196,108", 0.52]]) { g.save(); g.translate(0, y); g.scale(1, ry / rx); isik(g, 0, 0, rx, r, z); g.restore(); } }); if (n === 1) leke(c, "yansi", q.x + Math.sin(t * 2.2 + q.x) * 0.7, EVY + 2, 13, 0, 26, 56, 0.84 + 0.16 * Math.sin(t * 5 + q.x), g => { for (const [y, rx, ry, r, z] of [[23, 12, 32, "255,184,98", 0.3], [25, 5.6, 27, "255,214,140", 0.2]]) { g.save(); g.translate(0, y); g.scale(rx / ry, 1); isik(g, 0, 0, ry, r, z); g.restore(); } }); }
    if (q.t === "su") { const y = YER + 2.4, su = p => { c.beginPath(); for (let i = 0; i <= 18; i++) { const u = i / 18 * TAU, e = q.r * (1.04 + 0.12 * Math.sin(u * 3 + q.x) + 0.07 * Math.sin(u * 5 + q.x * 2)) * p; i ? c.lineTo(q.x + Math.cos(u) * e, y + Math.sin(u) * e * 0.32) : c.moveTo(q.x + Math.cos(u) * e, y + Math.sin(u) * e * 0.32); } c.closePath(); }; su(1.1); c.fillStyle = "rgba(10,10,20,.5)"; c.fill(); su(1); c.fillStyle = yatay(c, q.x - q.r, q.x + q.r, n === 2 ? "#4a4e70" : "#1e2a4e", [0.6, n === 2 ? "#7c80a2" : "#465a92"], [1, "#26335c"]); c.fill(); c.save(); su(1); c.clip(); oval(c, "rgba(214,226,255,.6)", q.x + q.r * 0.2 + Math.sin(t) * 0.6, y - 0.9, q.r * 0.34, 0.8); oval(c, "rgba(190,206,250,.3)", q.x - q.r * 0.3, y + 1.4, q.r * 0.4, 0.6); if (n === 1) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3 + q.x) % 1; c.strokeStyle = `rgba(214,226,255,${0.6 * (1 - u)})`; c.lineWidth = 0.6; c.beginPath(); c.ellipse(q.x + (rs(Math.floor(t * 1.6 + i / 3 + q.x) * 3 + i) - 0.5) * q.r * 1.4, y + (i - 1) * 1.2, u * 5, u * 1.6, 0, 0, TAU); c.stroke(); } c.restore();
      if (q.sic && t - q.sic < 0.6) { const u = (t - q.sic) / 0.6; for (let k = 0; k < 8; k++) oval(c, `rgba(206,222,255,${1 - u})`, q.x + (k - 3.5) * 4.4 * (0.4 + u), YER + 1 - Math.sin(u * Math.PI) * (9 + (k % 3) * 4), 0.8, 1.4); c.strokeStyle = `rgba(214,226,255,${0.7 * (1 - u)})`; c.lineWidth = 0.8; c.beginPath(); c.ellipse(q.x, y, q.r * (0.3 + u * 0.8), q.r * 0.3 * (0.3 + u * 0.8), 0, 0, TAU); c.stroke(); } } }
  // hanın kapısı
  const X = N.boy + 26, ac = iyi ? yum(k01((O.et - 0.45) / 0.7)) * (n === 0 ? 1 - 0.72 * yum(k01((O.et - 2.3) / 0.7)) : 1) : 0;
  if (ac > 0.01 && X < b + 80) { kirp(c, () => hanKapi(c, X), () => { kut(c, dusey(c, EVY - 90, EVY, "#8a4418", [0.5, "#e08a34"], [1, "#ffce7c"]), X - 28, EVY - 92, 56, 92); isik(c, X, EVY - 22, 44, "255,244,196", 0.8); for (const d of [-1, 1]) cokgen(c, "rgba(70,26,10,.5)", [[X + d * 27, EVY], [X + d * 27, EVY - 92], [X + d * 17, EVY - 70], [X + d * 17, EVY - 4]]); }); kanatlar(c, X, ac); c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(0, EVY, 0, EVY + 46); g.addColorStop(0, `rgba(255,176,86,${0.62 * ac})`); g.addColorStop(1, "rgba(255,160,70,0)"); c.globalAlpha = 0.2; for (let i = 0; i < 7; i++) { const e = 1.16 - i * 0.1; cokgen(c, g, [[X - 25 * ac * Math.min(1, e), EVY], [X + 25 * ac * Math.min(1, e), EVY], [X + 56 * e, EVY + 46], [X - 60 * e, EVY + 46]]); } c.globalAlpha = 1; isik(c, X, EVY - 34, 86, FENER, 0.3 * ac); c.restore(); }
  // ışıklar: insanlara düşen
  const FN = O.L.filter(q => q.t === "fener" && q.x < N.boy - 40).map(q => [q.x, FENY + 20, 56, "214,146,74", 0.8]); if (ac) FN.push([X, EVY - 20, 74, "255,176,96", 0.9 * ac]);
  const S2 = buyuk(ONYOL), ax = O.ax, kal = O.bak, fx = ax - S2 * lerp(0.14, 0.33, kal), fy = ONYOL - S2 * lerp(0.42, 0.735, kal) + S2 * 0.115; if (kal > 0.3 && !son) FN.push([fx, fy, 46, "255,196,110", 0.8 * kal]);
  const kisi = (x, y, q, f) => isikli(c, x, y, [q * 0.5, q * 1.22, q * 0.5, q * 0.1], R.kisi, FN.filter(p => Math.abs(p[0] - x) < p[2] + q * 0.5).map(([X2, Y2, ...z]) => [X2 - x, Y2 - y, ...z]), f);
  // köpek fenerin altında, duvar dibinde
  for (const q of O.L) if (q.t === "kopek" && q.x > a - 40 && q.x < b + 40) { const hv = q.hav && t - q.hav < 1.6, k = (158 - UFUK) / 203; oval(c, "rgba(8,6,16,.4)", q.x, 158.5, 11, 2.2); isikli(c, q.x, 158, [30, 34, 34, 6], R.kisi, [[-16, FENY - 150, 70, "214,146,74", 0.8]], g => kopek(g, 0, 0, k * 1.12, t * (hv ? 3 : 1), { poz: hv ? "dur" : "otur", renk: "karakulak", dir: 1, agiz: hv && Math.sin(t * 16) > 0 })); if (hv) for (let r = 1; r < 4; r++) { c.strokeStyle = `rgba(255,232,176,${0.8 - r * 0.18})`; c.lineWidth = 1.1; c.beginPath(); c.arc(q.x + 18, 132, r * 5 + Math.sin(t * 30), -0.6, 0.6); c.stroke(); } }
  // sen: sığınakta kapının içine çekilir ya da ağacın, yükün arkasına çömelirsin
  const kac = son && !O.ok ? O.et : 0, iki = O.kacis === "sen" && kac > 0, sk = iki ? 0 : O.sak || 0, si = sk > 0.02 && O.L.find(q => (q.t === "kapi" || q.t === "agac" || q.t === "araba") && Math.abs(q.x - O.x) < q.r + 1), S1 = buyuk(YER) * 0.93, ben = { ...look, kare: 1 };
  const yuru = O.tut && O.evre === "oyun", dx = O.x - (O.gx ?? O.x); O.gx = O.x; O.faz = (O.faz || 0) + Math.abs(dx) / (ADIM * S1);
  const sonda = iyi && n === 2, sen = () => { const x = O.x + (iki ? kac * 118 : 0), ct = iki ? t * 2.2 : O.faz;
    if (sonda) { const u = yum(k01(O.et / 0.8)), y = lerp(YER, ONYOL - 1, u), S = buyuk(y) * 0.93, don = O.et > 1.55; golge(c, x, y, S); kisi(x, y, S, g => person(g, 0, 0, S, { ...ben, act: u > 0 && u < 1 ? "walk" : "stand", amp: 0.6, dir: don ? -1 : 1, t, look: 1, expr: don ? "saskin" : "endiseli", ...(u < 1 ? null : { armTo: [0.03, -0.55], backTo: [-0.03, -0.53] }) })); return; }
    if (si && si.t === "kapi") { const x2 = lerp(x, si.x, sk), y2 = lerp(YER, EVY - 2, sk), S = lerp(S1, 46, sk), ic = sk > 0.75; if (!ic) golge(c, x2, y2, S); c.save(); if (ic) { kapiYol(c, si.x); c.clip(); } kisi(x2, y2, S, g => person(g, 0, 0, S, { ...ben, act: "stand", dir: 1, t, look: 1, expr: "endiseli", armTo: [0.03, -0.55], backTo: [-0.03, -0.53] })); if (ic) kut(c, "rgba(8,6,18,.34)", si.x - 15, EVY - 50, 30, 52); c.restore(); return; }
    const gizli = si ? sk : 0, x2 = si ? lerp(x, si.t === "agac" ? si.x - 9 : si.x - 4, gizli) : x, y2 = YER + (si && si.t === "araba" ? 10 * gizli : 0); golge(c, x2, YER, S1); c.save(); if (y2 > YER) { c.beginPath(); c.rect(x2 - 60, YER - 90, 120, 90.6); c.clip(); } kisi(x2, y2, S1, g => person(g, 0, 0, S1, { ...ben, act: yuru || iki ? "walk" : "stand", run: iki || undefined, dir: 1, t: yuru || iki ? ct : t, ...(gizli > 0.5 ? { look: 1, expr: "endiseli", armTo: [0.03, -0.55], backTo: [-0.03, -0.53] } : null) })); c.restore(); };
  const parla = () => { if (sk > 0.4 && O.evre === "oyun" && si) { const kp = si.t === "kapi"; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha = sk; c.translate(si.x - (si.t === "agac" ? 7 : 2), kp ? EVY - 24 : YER - 38); c.scale(1, 1.5); isik(c, 0, 0, 27, "96,160,226", 0.4); c.restore(); } };
  if (!sonda) sen(); if (si && si.t === "kapi") parla();
  // önde duran ağaçlar, arabalar
  for (const q of O.L) { if (q.x < a - 66 || q.x > b + 66 || q.x > N.boy - 40) continue; const T = Math.round(q.x), L = FN.map(([X2, Y2, r, ...z]) => [X2 - q.x, Y2 - 174, r * 1.1, ...z]).filter(p => Math.abs(p[0]) < 90); if (q.t === "agac") parca(c, "a" + T + G.mv, q.x, 174, [62, 176, 62, 6], g => { const z = g.createLinearGradient(0, -170, 0, 0); z.addColorStop(0, R.ust); z.addColorStop(1, R.alt); return z; }, L, g => dutCiz(g, T, G.mv, G.kar)); else if (q.t === "araba") parca(c, "b" + T, q.x, 176, [50, 62, 68, 6], R.orta, L, g => arabaCiz(g, T, G.kar)); }
  if (si && si.t !== "kapi") parla(); if (sonda) sen();
  // kukuletalı adam, önde yürür
  const vx = O.ax - (O.gax ?? O.ax); O.gax = O.ax; O.afaz = (O.afaz || 0) + Math.abs(vx) / (ADIM * S2); const gir = iyi ? k01((O.et - 0.95) / 1.15) : 0, akac = O.kacis === "adam" ? kac * 128 : 0;
  { const x = ax + gir * 25 + akac, y = lerp(ONYOL, n === 2 ? EVY + 8 : EVY - 1, yum(gir)), q = buyuk(y), yr = O.evre === "gir" || (O.evre === "oyun" && O.hal === "yuru") || akac > 0 || (gir > 0 && gir < 1), tt = son || O.evre === "gir" ? t * (akac ? 1.9 : 0.86) : O.afaz, son2 = n === 2 ? 0 : yum(k01((O.et - 1.75) / 0.4)) * (iyi ? 1 : 0), f = n === 2 && gir >= 1 ? lerp(1, -1, yum(k01((O.et - 2.1) / 0.4))) : lerp(1, -1, son ? 0 : O.bak);
    if (son2 < 1 && x < b + 60 && !(akac > 150)) { c.save(); c.globalAlpha = (1 - son2) * (1 - k01((akac - 60) / 90)); if (son2 > 0) { hanKapi(c, X); c.rect(cam, EVY - 2, V, 90); c.clip(); } golge(c, x, y, q); if (kal > 0.02 && !son) leke(c, "koni", fx, fy, 190, 38, 194, 116, kal, g => { const r = g.createLinearGradient(0, 0, -190, 0); r.addColorStop(0, "rgba(255,176,86,.62)"); r.addColorStop(0.45, "rgba(250,146,66,.4)"); r.addColorStop(0.82, "rgba(230,110,50,.2)"); r.addColorStop(1, "rgba(220,90,40,0)"); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.17; for (let i = 0; i < 9; i++) { const e = 1 - i * 0.105; cokgen(g, r, [[0, -2.4 * e], [-190, -36 * e], [-190, 74 * e], [0, 3 * e]]); } });
      kisi(x, y, q, g => kukuletali(g, q, { t: tt, yur: yr ? 1 : 0, f, kaldir: son ? 0 : O.bak, ac: son ? 0 : O.bak, cuval: 1 })); if (kal > 0.2 && !son) { c.save(); c.globalCompositeOperation = "lighter"; isik(c, fx, fy, 30, "255,214,130", 0.7 * kal); isik(c, fx, fy, 9, "255,250,220", 0.8 * kal); c.restore(); } c.restore(); } }
  if (iyi && n === 1 && ac > 0) sonEkmek(c, X, O.et, t, kisi);
  if (N.arka && O.arkSoz) arkadaki(c, G, kisi, iyi);
  // yağmur, sis
  if (N.yagmur) { c.strokeStyle = "rgba(190,208,244,.34)"; c.lineWidth = 0.7; c.lineCap = "round"; c.beginPath(); for (let i = 0; i < (az ? 26 : 120); i++) { const x = a + ((rs(i * 3) * (V + 60) - t * 60) % (V + 60) + V + 60) % (V + 60), y = -alt + ((rs(i * 7 + 30) + t * (1.5 + rs(i + 8))) % 1) * (vh + 10), h = 8 + rs(i) * 9; c.moveTo(x, y); c.lineTo(x - h * 0.28, y + h); } c.stroke(); c.strokeStyle = "rgba(206,220,250,.5)"; c.lineWidth = 0.6; c.beginPath(); for (let i = 0; i < (az ? 8 : 26); i++) { const z = t * 2.4 + rs(i * 5) * 9, u = z % 1, k = Math.floor(z) + i * 31, x = a + rs(k * 3) * V, y = EVY + 6 + rs(k * 7) * (vh - alt - EVY - 8); c.moveTo(x + u * 3.4, y); c.ellipse(x, y, u * 3.4, u * 1.1, 0, 0, TAU); } c.stroke(); }
  sisCiz(c, G, a); c.restore();
}
// ikinci gecenin sonu: çuvaldan dökülen pideler, kapıyı açan çocuk
function sonEkmek(c, X, et, t, kisi) {
  const pide = (x, y, a) => { oval(c, "rgba(8,6,12,.4)", x, y + 1, 6.4, 1.8); oval(c, "#a8692c", x, y, 6.2, 2.5, a); oval(c, "#dda656", x, y - 0.6, 5.7, 2, a); c.strokeStyle = "rgba(130,76,28,.7)"; c.lineWidth = 0.5; c.beginPath(); for (const d of [-2.4, 0, 2.4]) { c.moveTo(x + d - 1, y - 1.8); c.lineTo(x + d + 1, y + 0.6); } c.stroke(); };
  [[-34, 163, 0.55], [-17, 171, 0.85], [-6, 158, 1.25]].forEach(([d, y, z], i) => { const u = k01((et - z) / 0.42); if (u > 0) pide(X + d - (1 - u) * 6, y - (1 - u * u) * 52, (1 - u) * 2 + i * 0.2); });
  const g = yum(k01((et - 1.1) / 0.5)); if (g > 0) { c.save(); c.globalAlpha = g; for (const [d, i, b] of [[13, 1, 32], [-12, 4, 27]]) { const y = EVY + 2; golge(c, X + d, y, b); kisi(X + d, y, b * 1.15, k => person(k, 0, 0, b, { ...cocuk(i), robe: i > 2 ? "#7c6a4e" : "#5f6a72", inner: "#d8c8a4", trim: i > 2 ? "#5e4e38" : "#464f56", sash: "#4a3a2a", hat: i > 2 ? "takke" : "keceli", hatColor: i > 2 ? "#a89878" : "#7a5a3a", plume: undefined, act: "stand", dir: -1, t: t + i, look: 0.7, expr: i > 2 ? "saskin" : "mutlu", kare: 1, armTo: i > 2 ? [0.03, -0.5] : [0.22, -0.62], frontPose: "open", backTo: [-0.03, -0.5] })); } c.restore(); }
}
const ferhad = () => { const L = hooks.kucuk ? hooks.kucuk("ferhad") : {}, r = "#2b2734"; return { ...L, kim: undefined, robe: r, inner: L.robe || "#7a1f2b", trim: "#4a4456", kilik: "aba", ustRenk: "#231f2b" }; };
const inikBaslik = (c, s, r) => { c.lineCap = "round"; for (const [w, q] of [[0.044, koyu(r, 0.55)], [0.034, r]]) { c.strokeStyle = q; c.lineWidth = s * w; c.beginPath(); c.moveTo(-s * 0.082, -s * 0.805); c.quadraticCurveTo(s * 0.012, -s * 0.742, s * 0.098, -s * 0.805); c.stroke(); } };   // indirilen kukuleta omuzlarda durur
// üçüncü gece peşindeki gölge; sonunda kukuletasını indirir: Ferhad Ağa
function arkadaki(c, { O, t, V }, kisi, iyi) {
  const y = ONYOL - 2, S = buyuk(y), u = iyi ? yum(k01(O.et / 1.4)) : 0, x = iyi ? lerp(O.ark, O.x - 38, u) : O.ark, dx = x - (O.gark ?? x); O.gark = x; O.rfaz = (O.rfaz || 0) + Math.abs(dx) / (ADIM * S); const ac = iyi ? yum(k01((O.et - 1.45) / 0.5)) : 0; golge(c, x, y, S);
  kisi(x, y, S, g => { if (ac < 0.5) return kukuletali(g, S, { t: O.rfaz, yur: O.evre === "oyun" || (iyi && u < 1) ? 1 : 0, f: 1, cuval: 0, renk: "#26222e", ust: "#1c1924" }); person(g, 0, 0, S, { ...ferhad(), act: "stand", t, dir: 1, kare: 1, look: 1, expr: "sogukkanli", armTo: [0.27, -0.6], frontPose: "open", backTo: [-0.03, -0.5] }); inikBaslik(g, S, "#38333f"); });   // omuzlarına inmiş kukuleta
}
function sisCiz(c, { V, n, N, t }, a) {   // pus kümeleri bir şeride boyanır; iki kat, ayrı hızda kayar
  const W = V + 240, kat2 = n === 2 ? 2 : 1, h = n === 2 ? 150 : 74, y0 = n === 2 ? 62 : 132; for (let j = 0; j < kat2; j++) {
    const v = sakla(c, "sis" + n + j + Math.round(V), W / 3, h / 3, (z, k) => { const g = z.getContext("2d"); g.scale(k / 3, k / 3); const m = n === 2 ? 9 : 6; for (let i = 0; i < m; i++) { const r = 70 + rs(i * 3 + j * 7) * 34, x = (i + rs(i * 5 + j)) * W / m, y = h * (n === 2 ? 0.3 + 0.42 * rs(i * 11 + j * 3) : 0.55); for (const d of [-W, 0, W]) { g.save(); g.translate(x + d, y); g.scale(1.6, n === 2 ? 0.52 : 0.26); isik(g, 0, 0, r, "176,182,218", Math.min(0.9, N.sis * 1.5)); g.restore(); } } });
    const kay = (t * (j ? 9 : 5) + j * 90) % W; for (let x = a - 120 - kay; x < a + V + 20; x += W) c.drawImage(v, x, y0, W, h);
  }
}
let PERDE = null;
export function ustPerde(c, w, h, sup) {   // kenar karartısı; şüphe arttıkça kızarır
  if (!PERDE || PERDE.w !== w || PERDE.h !== h) { PERDE = { w, h, L: ["6,4,14", "150,6,14"].map((r, i) => { const v = document.createElement("canvas"); v.width = Math.ceil(w / 2); v.height = Math.ceil(h / 2); const g = v.getContext("2d"); g.scale(0.5, 0.5); const q = g.createRadialGradient(w / 2, h * 0.58, Math.min(w, h) * 0.42, w / 2, h * 0.55, Math.max(w, h) * 0.68); q.addColorStop(0, `rgba(${r},0)`); q.addColorStop(1, `rgba(${r},${i ? 0.78 : 0.62})`); g.fillStyle = q; g.fillRect(0, 0, w, h); return v; }) }; }
  c.drawImage(PERDE.L[0], 0, 0, w, h); const k = k01((sup - 40) / 60); if (k > 0) { c.save(); c.globalAlpha = k; c.drawImage(PERDE.L[1], 0, 0, w, h); c.restore(); }
}

// ============================================================ duyuru resimleri (640 × 300)
// "Avludan biri süzüldü": çuvallı adam uyuklayan nöbetçinin önünden geçip saray kapısından çıkar, eşikte bir an arkasına bakar
const SUZ = yolBoyu([[-5.6, 12.4], [-3.4, 12.9], [-1.5, 13.9], [-0.6, 15.6], [0.5, 17.6], [2.6, 19.2], [5.4, 20]]), HIZ = 1.15, ESIK = 5.6, DUR = 1.7;
export function cagriArt(c, w, h, t) {
  const s = Math.max(w / 600, h / 282), T = (t + 1.7) % 13, d0 = ESIK / HIZ, d = T < d0 ? T * HIZ : T < d0 + DUR ? ESIK : ESIK + (T - d0 - DUR) * HIZ, [X, Z] = SUZ(d), u = T - d0, bak = u > 0 && u < DUR ? yum(k01(u / 0.35)) * (1 - yum(k01((u - DUR + 0.35) / 0.35))) : 0, yur = bak || (u > 0 && u < DUR) ? 0 : 1; let kor;
  const adam = q => { const [x, y] = AV.P(X, 0, Z), S = 1.8 * AV.m(Z); if (d >= SUZ.son) return; oval(q.ctx, "rgba(20,14,30,.4)", x + S * 0.03, y + 1, S * 0.21, S * 0.034); q.ctx.save(); q.ctx.translate(x, y); kukuletali(q.ctx, S, { t: d / (ADIM * 1.8), yur, f: 1 - 2 * bak, cuval: 1 }); q.ctx.restore(); };
  drawFlat(c, w, h, 1310, "avlu", { kam: kamera(s, w / 2 - s * 604, h - s * 652), t, kapi: 1, dar: 1, noTalk: true, disi: q => { if (Z >= 16) adam(q); kut(q.ctx, dusey(q.ctx, 300, 600, "rgba(22,28,72,.62)", "rgba(20,24,58,.5)"), 440, 290, 320, 330); },
    film: q => { kor = ates(q.ctx, t, 3.3, 12.9); q.lamps.push([kor[0], kor[1] - 18, 190]); if (Z < 16) adam(q);
      const x = 742, y = 640, S = (y - 476) * 0.771, e = x + S * 0.235; person(q.ctx, x, y, S, { act: "stand", t: 0, amp: 0, dir: 1, robe: "#24406e", hat: "bork", sash: "#c9a24a", beard: "#5a3a20", seed: 9, sade: true, armTo: [0.235, -0.62], backTo: [0.05, -0.5], look: 0.4, expr: "uyku" }); cizgi(q.ctx, "#5a3a20", S * 0.024, [e, y - 1], [e, y - S * 1.16]); cokgen(q.ctx, "#dfe4ea", [[e, y - S * 1.36], [e - S * 0.036, y - S * 1.16], [e + S * 0.036, y - S * 1.16]]); },   // nöbetçi mızrağına yaslanmış uyuyor
    ust: q => { const [x, y, k] = kor, g = q.ctx; g.globalCompositeOperation = "multiply"; { const z = g.createRadialGradient(x, y - 20, 20, x, y - 20, 420); z.addColorStop(0, "#fff0dc"); z.addColorStop(0.45, "#c0b8cc"); z.addColorStop(1, "#7f88bc"); kut(g, z, 280, 340, 660, 330); } g.globalCompositeOperation = "source-over"; M.alevGur(q.ctx, x, y + 3, k * 0.74, k * 0.95, t, { n: 6 }); M.kivilcimlar(q.ctx, x, y - 12, k * 1.1, t, 6); for (const a of [447, 753]) isik(q.ctx, a, 416, 56, FENER, 0.3); } });
}

// "Hüseyin Usta!": boş hanın içi; ocak yanıyor, usta çuvaldan pide dağıtıyor, sen ve Ferhad Ağa kapıdasınız
export const pideCiz = (c, x, y, a, q = 0) => { oval(c, "#9a5c24", x, y, a, a * 0.42, q); oval(c, "#dda656", x, y - a * 0.09, a * 0.92, a * 0.34, q); c.save(); c.translate(x, y - a * 0.09); c.rotate(q); c.strokeStyle = "rgba(130,76,28,.75)"; c.lineWidth = a * 0.07; c.beginPath(); for (const d of [-0.5, -0.16, 0.18, 0.52]) { c.moveTo((d - 0.1) * a, -a * 0.24); c.lineTo((d + 0.12) * a, a * 0.24); } c.stroke(); c.restore(); };
function hanIci(g) {
  const T = "#bba888"; tasDuvar(g, -2, -4, 644, 220, T, 12, 5, { derz: 0.3 });
  for (const [x, y, a, b, k] of [[196, 64, 74, 46, 3], [420, 38, 60, 34, 7], [610, 96, 52, 62, 5]]) { g.save(); g.beginPath(); for (let i = 0; i <= 16; i++) { const u = i / 16 * TAU, e = 0.8 + 0.3 * rs(k * 7 + i % 16); i ? g.lineTo(x + Math.cos(u) * a * e, y + Math.sin(u) * b * e) : g.moveTo(x + Math.cos(u) * a * e, y + Math.sin(u) * b * e); } g.closePath(); g.save(); g.clip(); M.siva(g, x - a * 1.2, y - b * 1.2, a * 2.4, b * 2.4, "#d8c8a6", 3, k); g.restore(); g.strokeStyle = "rgba(70,46,26,.45)"; g.lineWidth = 1.6; g.stroke(); g.restore(); }   // yer yer kalmış sıva
  g.strokeStyle = "rgba(40,24,14,.6)"; g.lineWidth = 1.6; g.lineCap = "round"; for (const L of [[[330, -4], [322, 26], [336, 52], [326, 84]], [[322, 26], [304, 40]], [[20, 60], [34, 88], [26, 116]]]) { g.beginPath(); L.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }
  // yemlik gözü: saman, katlı yorganlar, kandil
  { kemerTas(g, 214, 306, 104, 142, 9, 11, "#e2d4b6", "#c6b48e"); g.fillStyle = "#3a2a20"; kemerYol(g, 214, 306, 104, 142, 214); g.fill(); kirp(g, () => kemerYol(g, 214, 306, 104, 142, 214), () => { tasDuvar(g, 210, 96, 100, 120, "#6a5842", 9, 11, { derz: 0.3 }); kut(g, dusey(g, 104, 170, "rgba(14,6,4,.66)", "rgba(14,6,4,.1)"), 210, 96, 100, 120); for (let i = 0; i < 120; i++) { const x = 212 + rs(i * 3) * 96, y = 214 - rs(i * 7) * 22 * (1 - Math.abs(x - 260) / 74); cizgi(g, ["#c9a24e", "#a8823a", "#e2c478"][i % 3], 1.3, [x, y], [x + (rs(i * 5) - 0.5) * 20, y - 2 + (rs(i * 11) - 0.5) * 9]); } [["#7a4a3a", 0], ["#4f6470", 1], ["#a8905e", 2], ["#6a5a3a", 3]].forEach(([r, i]) => { const y = 200 - i * 9.4; g.fillStyle = dusey(g, y - 10, y, acik(r, 0.18), koyu(r, 0.25)); g.beginPath(); g.roundRect(233 + (i % 2) * 3, y - 9.6, 54 - (i % 2) * 5, 10, 4); g.fill(); g.strokeStyle = koyu(r, 0.45); g.lineWidth = 0.8; g.stroke(); }); }); }
  // dış kapı: kanadı açık, ardında gece
  { const x0 = 452, x1 = 596; kut(g, "rgba(30,14,6,.28)", x1 + 13, 64, 6, 150); kemerTas(g, x0, x1, 50, 112, 12, 15, "#e6d8ba", "#c8b690"); g.save(); g.beginPath(); kemerYol(g, x0, x1, 50, 112, 214); g.clip(); kut(g, dusey(g, 46, 190, "#26336e", [0.6, "#4a5a9c"], [1, "#6a78b0"]), x0, 44, x1 - x0, 172); for (let i = 0; i < 26; i++) oval(g, `rgba(240,244,255,${0.4 + rs(i) * 0.6})`, x0 + rs(i * 3) * (x1 - x0), 52 + rs(i * 7) * 84, 0.9, 0.9); isik(g, 558, 88, 44, "226,234,255", 0.6); oval(g, "#fbf8e8", 558, 88, 9.4, 9.4); oval(g, "rgba(150,156,180,.3)", 555, 86, 3.2, 2.4); for (const [a, b] of [[470, 60], [500, 44], [583, 66]]) selvi(g, a, 196, b, "yaz", a % 7); cokgen(g, "#3a4672", [[x0, 182], [500, 172], [548, 178], [x1, 168], [x1, 216], [x0, 216]]); kut(g, "#7a7488", x0, 196, x1 - x0, 20); g.restore();
    cokgen(g, "#8a7a60", [[x0, 214], [x0, 108], [x0 + 9, 104], [x0 + 9, 214]]); g.save(); g.beginPath(); g.moveTo(x1, 214); g.lineTo(x1, 96); g.lineTo(x1 - 34, 70); g.lineTo(x1 - 34, 222); g.closePath(); g.clip(); tahta(g, x1 - 36, 60, 38, 166, "#7a5030", 8, { dik: true, uzun: true, toh: 5 }); kut(g, yatay(g, x1 - 36, x1, "rgba(20,8,2,.05)", "rgba(20,8,2,.5)"), x1 - 36, 60, 38, 166); for (const y of [104, 150, 196]) { kut(g, "#3a3230", x1 - 36, y, 38, 6); for (let i = 0; i < 5; i++) oval(g, "#a59c90", x1 - 32 + i * 7.4, y + 3, 1.5, 1.5); } g.restore(); }
  // döşeme
  M.tasYer(g, 640, 212, 304, 132, "#a8967a", { vx: 320, sira: 7, en: 92 }); kut(g, dusey(g, 210, 226, "rgba(30,14,8,.5)", "rgba(30,14,8,0)"), 0, 210, 640, 16); for (let i = 0; i < 90; i++) { const y = 226 + rs(i * 7) * 74, k = (y - 132) / 90; cizgi(g, ["#c9a24e", "#a8823a", "#8a6a34"][i % 3], 0.9 * k, [rs(i * 3) * 640, y], [rs(i * 3) * 640 + (rs(i * 5) - 0.5) * 16 * k, y + (rs(i * 11) - 0.5) * 4 * k]); }
  M.yerHali(g, 34, 262, 236, 296, "#8a3a32", 132, 150, 60, { vx: 320, kenar: 0.2, lac: "#3a4a5e" });
  M.ocakYeri(g, 92, 216, 124, 176, { cini: false, renk: "#b89a72" });
  // yamalı torba, odun, testi
  odunYigin(g, 172, 216, 9, 3, 4, 7);
}
const yetim = (i, o) => ({ ...cocuk(i), robe: ["#6a7078", "#8a6a4a", "#7c5a4e", "#5e6a4e", "#7a7250"][i % 5], inner: "#d8c8a4", trim: ["#4c525a", "#66492e", "#5a3e34", "#424c34", "#58522e"][i % 5], sash: "#4a3a2a", hat: i % 2 ? "takke" : "keceli", hatColor: ["#7a5a3a", "#b0a080", "#6a4a34", "#988a6a", "#8a5a3a"][i % 5], ...o });
export function sonArt(c, w, h, t) {
  c.save(); c.scale(w / 640, h / 300); M.sabit(c, "takipson", 640, 300, hanIci); const yan = 1 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23), gol = (x, y, s, k = 1) => oval(c, "rgba(26,12,10,.42)", x + s * 0.06, y + 1, s * 0.24 * k, s * 0.036 * k), S = y => (y - 132) * 1.2;
  for (let i = 0; i < 7; i++) { c.strokeStyle = "#2a201c"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(92, 143 + i * 3.4, i % 2 ? 1.1 : 2, 2.3, 0, 0, TAU); c.stroke(); } c.strokeStyle = "#3a2c26"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(73, 176); c.quadraticCurveTo(92, 154, 111, 176); c.stroke(); M.kazan(c, 92, 197, 27, { ic: "#c98a4a" });   // zincire asılı tencere
  // kapıda: sen ve Ferhad Ağa
  { const y = 270, s = S(y); gol(586, y, s); c.save(); c.translate(586, y); person(c, 0, 0, s, { ...ferhad(), act: "stand", t, dir: -1, look: 1, expr: "gururlu", armTo: [0.03, -0.565], backTo: [-0.035, -0.555] }); c.scale(-1, 1); inikBaslik(c, s, "#38333f"); c.restore(); }
  { const y = 280, s = S(y) * 0.93; gol(506, y, s); person(c, 506, y, s, { ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined, act: "stand", t: t + 1, dir: -1, look: 1, expr: "duygulu", armTo: [0.02, -0.665], frontPose: "open", backTo: [-0.03, -0.495] }); }
  // ocağın başında oturup yiyenler
  for (const [i, x, y, s, d, f] of [[0, 40, 262, 92, 1, 0], [3, 152, 257, 88, -1, 1], [4, 94, 297, 94, 1, 2]]) { const q = Math.max(0, Math.sin(t * 0.8 + f * 2.2)), k = q * q * (3 - 2 * q), el = [d * 0.05 + 0.07, -0.33 - 0.17 * k]; seated(c, x, y, s, { ...yetim(i), hat: "takke", t: t + f, cushion: false, expr: k > 0.5 ? "mutlu" : "sakin", tut: [[-0.13, -0.24], el, "rest", "fist"], agzina: k > 0.7 }); pideCiz(c, x + (el[0] - 0.02) * s, y + (el[1] - 0.05) * s, s * 0.1, -0.5); }
  // Usta çuvaldan pide uzatır, çocuk iki eliyle alır
  { const x = 232, y = 288, s = 112; gol(x, y, s); person(c, x, y, s, { ...yetim(1), act: "stand", t: t * 0.8, dir: 1, look: 1, expr: "mutlu", armTo: [0.25, -0.63], backTo: [0.21, -0.6], frontPose: "open", backPose: "open" }); }
  { const x = 338, y = 290, s = S(290), L = hooks.kucuk ? hooks.kucuk("asci") : {}; gol(x, y, s); M.cuval(c, 402, 293, 74, "#c9b48a", 3); for (const [a, b, q] of [[386, 236, 0.2], [414, 234, -0.3], [400, 229, 0.05]]) pideCiz(c, a, b, 17, q); c.save(); c.translate(x, y); person(c, 0, 0, s, { ...L, kim: undefined, act: "stand", t, dir: -1, look: 1, expr: "mutlu", armTo: [0.27, -0.485], backTo: [-0.1, -0.52], frontPose: "open" }); c.scale(-1, 1); inikBaslik(c, s, "#7a6250"); c.restore(); pideCiz(c, x - s * 0.36, y - s * 0.5, 20, -0.1); }
  { const x = 440, y = 291, s = 100; gol(x, y, s); person(c, x, y, s, { ...yetim(2), act: "stand", t: t + 2, dir: -1, look: 1, expr: "mutlu", armTo: [0.08, -0.6 + 0.02 * Math.sin(t * 2)], backTo: [0.03, -0.58], frontPose: "fist" }); pideCiz(c, x - s * 0.08, y - s * 0.64, 13, 0.3); }
  // ocağın ışığı: oda karanlık, ateşin çevresi sıcak
  c.globalCompositeOperation = "multiply"; { const g = c.createRadialGradient(96, 196, 20, 96, 196, 560 * yan); g.addColorStop(0, "#fff4dc"); g.addColorStop(0.3, "#f4c890"); g.addColorStop(0.62, "#a87c70"); g.addColorStop(1, "#5c506e"); kut(c, g, 0, 0, 640, 300); } c.globalCompositeOperation = "source-over";
  M.alevGur(c, 92, 214, 50, 34, t, { n: 7 }); isik(c, 92, 196, 150 * yan, "255,160,70", 0.3); M.kivilcimlar(c, 92, 190, 44, t, 5); c.restore();
}
