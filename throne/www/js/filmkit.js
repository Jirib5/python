// filmkit.js (2.71): saltanatın ara filmlerinin ortak tezgâhı. Her kare 1200 × 800'lük bir resimdir; kamera ekranın biçimine göre onun bir parçasına bakar.
// sahne(c, w, h, K, ad, dur, canli): K { x, y odak · z yakınlık · ust odağın ekrandaki yüksekliği (0–1) · yt: yatay telefonda görünen parçanın üst kenarı } · dur(c) kıpırdamayan resim, bir kez boyanır · canli(c, d) her karede
// tabaka(c, ad, ciz): duran resmin önüne gelen ikinci duran parça · yuru / atliYuru: ayağı yerden kaymayan yürüyüş (hız metre/saniye) · F: göz hizası perspektifi (metre)
import { person } from "./life.js";
import { flatHorse } from "./flat.js";
import { derin } from "./derin.js";
import { hatSonra } from "./hat.js";
import { k01, yumusak } from "./canli.js";
import { kut, oval, cokgen, cizgi, yatay, koyu, acik, rs } from "./mimari.js";
import { kapsul, ense } from "./insan.js";
import { drawHand } from "./el.js";
import { drawSarik } from "./sarik.js";
import { baslikCiz } from "./basliklar.js";

export const FW = 1200, FH = 800, TAU = Math.PI * 2, F = derin(600, 330, 900);
const sikis = (v, a, b) => Math.max(a, Math.min(b, v));
export const arasi = (t, a, b) => yumusak(k01((t - a) / (b - a)));      // a ile b arasında yumuşak 0 → 1
export const orta = (a, b, k) => a + (b - a) * k;
export const mevsimi = g => { const m = g && g.m != null ? ((Math.floor(g.m) % 12) + 12) % 12 : 6; return m > 10 || m < 2 ? "kis" : m < 5 ? "bahar" : m < 8 ? "yaz" : "guz"; };   // ay 0 = ocak

// ---------- kamera ve duran resim deposu
export function kadraj(w, h, K = {}) {
  const k = Math.max(w / FW, h / FH) * (K.z || 1), vw = w / k, vh = h / k;
  return { k, vw, vh, x: sikis((K.x ?? 600) - vw / 2, 0, FW - vw), y: sikis(K.yt != null && w > h * 1.75 ? K.yt : (K.y ?? 400) - vh * (K.ust ?? 0.42), 0, FH - vh) };
}
const DEPO = new Map(), EK = []; let OLC = 1; hatSonra(() => DEPO.clear());      // hat yazı tipi inince duran resimler yeniden boyanır
export const bosalirken = f => { EK.push(f); };
export const depoBosalt = () => { for (const e of DEPO.values()) e.cv.width = 0; DEPO.clear(); for (const f of EK) f(); };      // film bitince (gerilim.js oynat) resimler bellekten iner
function dur(ad, ciz, q) {
  const an = ad + "|" + q; let e = DEPO.get(an);
  if (e) { DEPO.delete(an); DEPO.set(an, e); return e; }
  while (DEPO.size > 4) DEPO.delete(DEPO.keys().next().value);
  const cv = document.createElement("canvas"); cv.width = Math.round(FW * q); cv.height = Math.round(FH * q); const c = cv.getContext("2d"); c.scale(q, q); c.lineJoin = c.lineCap = "round";
  e = { cv, d: ciz(c) }; DEPO.set(an, e); return e;
}
export function sahne(c, w, h, K, ad, durCiz, canli) {
  if (!(w > 0 && h > 0)) return;
  const f = kadraj(w, h, K), m = c.getTransform(), e = Math.hypot(m.a, m.b) || 1, q0 = Math.max(w / FW, h / FH) * e * (K.zEn || K.z || 1);
  OLC = Math.min(2, Math.ceil(q0 * 10) / 10);                            // duran resim, kameranın en yakın hâline göre bir kez boyanır (zEn)
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.scale(f.k, f.k); c.translate(-f.x, -f.y); c.lineJoin = c.lineCap = "round";
  const D = dur(ad, durCiz, OLC); c.drawImage(D.cv, 0, 0, FW, FH); if (canli) canli(c, D.d, f);
  c.restore(); if (!K.kenarsiz) kenar(c, w, h);
}
export function tabaka(c, ad, ciz) { const D = dur(ad, ciz, OLC); c.drawImage(D.cv, 0, 0, FW, FH); return D.d; }
export function kenar(c, w, h, a = 0.5) { const g = c.createRadialGradient(w / 2, h * 0.46, Math.min(w, h) * 0.42, w / 2, h * 0.46, Math.max(w, h) * 0.76); g.addColorStop(0, "rgba(14,6,4,0)"); g.addColorStop(1, `rgba(14,6,4,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }

// ---------- yürüyenler: adımın yerdeki yolu hıza uyar
export const BOY = 1.8;
export function yuru(c, x, y, m, v, t, o = {}) { const r = Math.max(1, v / 0.84), s = BOY * m * (o.b || 1); person(c, x, y, s, { act: "walk", ...o, t: t * r + (o.faz || 0), amp: Math.min(1, v / (0.476 * BOY * r)) }); }
// atın boyu 1.9 m (cidago 1.5 m); binici ve takım o.rider, o.tack
export function atliYuru(c, x, y, m, v, t, o = {}) { flatHorse(c, x, y, m * (o.boy || 1.9), t, { ...o, walk: v > 0.02 ? v / (0.339 * 1.9) : 0 }); }
export const TAKIM = { has: { eyer: { col: "#7a1f2b", trim: "#e8c27a", gold: 1 }, yular: { col: "#5a2a1a", metal: "#e0b64c" }, gogus: { metal: "#d8ac48", bead: "#2f6f92" } }, aga: { eyer: { col: "#2f4a72", trim: "#d8b050" }, yular: { col: "#4a2616", metal: "#c9a24a" } }, sade: { eyer: { col: "#5a3a26", trim: "#b8925a" }, yular: { col: "#4a2a18", metal: "#a89468" } } };

// ---------- kalabalık. L: [[x, y, m, tip, ek]] (m: o uzaklıkta bir metrenin boyu); arkadakiler önce çizilir
const TIP = [
  { robe: "#4f6a4a", hat: "sarik", beard: "#3a2414" }, { robe: "#8a5a32", hat: "takke", beard: null, biyik: "#2a1a10" }, { robe: "#3f5a78", hat: "kavuk", beard: "#7a7068", beardLen: 1 }, { robe: "#6a3f52", hat: "yasmak" },
  { robe: "#a8874e", hat: "sarik", beard: "#2a1a10", beardLen: 0.4 }, { robe: "#5a4a72", hat: "sarik", beard: "#d8d0c2", beardLen: 1.4 }, { robe: "#2f5f5a", hat: "yasmak" }, { robe: "#7a3a30", hat: "takke", beard: "#4a3018", beardLen: 0.7 },
  { robe: "#3a4a42", hat: "kulah", hatColor: "#8a6a40", beard: "#5a4028" }, { robe: "#9a6a4a", hat: "yasmak" }, { robe: "#c2ad84", hat: "sarik", beard: "#1e140e", beardLen: 0.5 }, { robe: "#5e6a72", hat: "takke", beard: null, biyik: "" },
];
export const halktan = (i, t, o = {}) => ({ act: "stand", dir: 1, ...TIP[((i % 12) + 12) % 12], seed: i * 2.3 + 1, t: t + i * 1.7, ...o });
// sevinç: kolunu kaldırıp indiren kişinin eli (kişinin boyu 1); faz kişiden kişiye değişir
export const elKaldir = (t, i, hiz = 3.2) => { const u = 0.5 + 0.5 * Math.sin(t * hiz + i * 2.4); return [0.19 + u * 0.02, -0.93 - u * 0.12]; };
export function kalabalik(c, L, t) { for (const [x, y, m, i, o] of L.slice().sort((a, b) => a[1] - b[1])) person(c, x, y, m * BOY * (o && o.b || 1), halktan(i, t, { ...o, yav: o && o.can ? undefined : `fk${i}|${Math.round(x)}` })); }

// sırtı bize dönük, bağdaş kurmuş seyirci. s: aynı uzaklıkta ayakta duranın boyu × 0.82 · o.kalk: [sol, sağ] kolun kalkıklığı (0–1)
export function sirtOturan(c, x, y, s, o = {}) {
  const R = o.robe || "#5a4a3a", kadin = o.hat === "yasmak", sk = o.skin || "#c08a60", Q = (a, b) => [x + a * s, y + b * s], dolgu = (r, yol) => { c.fillStyle = r; yol(); c.fill(); c.strokeStyle = koyu(R, 0.5); c.lineWidth = Math.max(0.8, s * 0.007); c.stroke(); }, K = o.kalk || [0, 0];
  const kolu = (r, d, ...L) => { for (const son of [0, 1]) for (const [a, ra, b, rb] of L) { kapsul(c, ...Q(d * a[0], a[1]), ra * s, ...Q(d * b[0], b[1]), rb * s); if (son) { c.fillStyle = r; c.fill(); } else { c.strokeStyle = koyu(R, 0.5); c.lineWidth = Math.max(1.6, s * 0.014); c.stroke(); } } };   // iki parça tek kol görünür: önce dış çizgi, sonra dolgu
  oval(c, "rgba(14,6,6,.36)", x, y + s * 0.012, s * 0.37, s * 0.05); const ayna = L => { c.beginPath(); c.moveTo(...Q(-L[0][0], L[0][1])); for (let i = 1; i < L.length; i += 3) c.bezierCurveTo(...Q(-L[i][0], L[i][1]), ...Q(-L[i + 1][0], L[i + 1][1]), ...Q(-L[i + 2][0], L[i + 2][1])); const T = L.slice().reverse(); c.lineTo(...Q(...T[0])); for (let i = 1; i < T.length; i += 3) c.bezierCurveTo(...Q(...T[i]), ...Q(...T[i + 1]), ...Q(...T[i + 2])); c.closePath(); };
  dolgu(yatay(c, x - s * 0.34, x + s * 0.34, koyu(R, 0.06), [0.5, koyu(R, 0.2)], [1, koyu(R, 0.36)]), () => ayna([[0.1, -0.21], [0.25, -0.21], [0.37, -0.11], [0.335, -0.03], [0.3, 0.014], [0.16, 0.014], [0.06, 0.014]]));
  for (const d of [-1, 1]) if (!K[d < 0 ? 0 : 1]) kolu(koyu(R, d > 0 ? 0.24 : 0.08), d, [[0.143, -0.475], 0.05, [0.19, -0.29], 0.04], [[0.19, -0.29], 0.04, [0.13, -0.17], 0.034]);
  kut(c, koyu(sk, 0.2), x - s * 0.036, y - s * 0.64, s * 0.072, s * 0.09); dolgu(yatay(c, x - s * 0.17, x + s * 0.17, acik(R, 0.12), [0.45, R], [1, koyu(R, 0.32)]), () => ayna([[0.04, -0.59], [0.1, -0.572], [0.16, -0.55], [0.168, -0.47], [0.176, -0.37], [0.13, -0.3], [0.15, -0.17], [0.162, -0.1], [0.17, -0.04], [0.15, 0.006]]));
  c.strokeStyle = koyu(R, 0.36); c.lineWidth = Math.max(0.7, s * 0.006); c.beginPath(); c.moveTo(...Q(0.01, -0.54)); c.quadraticCurveTo(...Q(-0.012, -0.4), ...Q(0.004, -0.27)); for (const [a, b] of [[-0.1, -0.12], [0.02, -0.02], [0.1, 0.13]]) { c.moveTo(...Q(a, -0.17)); c.quadraticCurveTo(...Q((a + b) / 2, -0.1), ...Q(b, -0.015)); } c.stroke(); cokgen(c, o.sash || "#8a6a3a", [Q(-0.143, -0.245), Q(0.143, -0.245), Q(0.15, -0.188), Q(-0.15, -0.188)]); cizgi(c, "rgba(20,8,6,.3)", s * 0.008, Q(-0.146, -0.216), Q(0.146, -0.212));
  for (const d of [-1, 1]) { const k = K[d < 0 ? 0 : 1]; if (!k) continue; const A = [d * 0.142, -0.505], B = [d * (0.225 - k * 0.03), -0.6 - k * 0.06], E = [d * (0.235 - k * 0.05), -0.76 - k * 0.12]; drawHand(c, ...Q(...E), -Math.PI / 2 + d * 0.12, s * 0.105, "open", { skin: koyu(sk, 0.1), side: d }); kolu(koyu(R, d > 0 ? 0.14 : 0), 1, [B, 0.042, E, 0.03], [A, 0.052, B, 0.043]); }
  const hr = s * 0.0856, hy = y - s * 0.7; if (kadin) { const v = o.veil || "#ded2bc"; c.fillStyle = yatay(c, x - s * 0.14, x + s * 0.14, acik(v, 0.3), [0.5, v], [1, koyu(v, 0.26)]); c.beginPath(); c.moveTo(...Q(0, -0.81)); c.bezierCurveTo(...Q(-0.08, -0.81), ...Q(-0.105, -0.74), ...Q(-0.1, -0.66)); c.bezierCurveTo(...Q(-0.12, -0.56), ...Q(-0.16, -0.46), ...Q(-0.13, -0.33)); c.quadraticCurveTo(...Q(0, -0.29), ...Q(0.13, -0.33)); c.bezierCurveTo(...Q(0.16, -0.46), ...Q(0.12, -0.56), ...Q(0.1, -0.66)); c.bezierCurveTo(...Q(0.105, -0.74), ...Q(0.08, -0.81), ...Q(0, -0.81)); c.fill(); c.strokeStyle = koyu(v, 0.36); c.lineWidth = Math.max(0.7, s * 0.006); c.stroke(); c.beginPath(); for (const [a, b] of [[-0.05, -0.08], [0.02, 0.01], [0.06, 0.09]]) { c.moveTo(...Q(a, -0.62)); c.quadraticCurveTo(...Q(a * 1.4, -0.48), ...Q(b, -0.33)); } c.stroke(); return; }
  ense(c, x, hy, hr, hr * 1.13, sk, o.beard || "#2a1a10"); const h = o.hat || "sarik"; if (h === "sarik" || h === "kavuk") drawSarik(c, x, hy, hr, { cap: o.hatColor || "#a8452f", w: 1, h: h === "kavuk" ? 1 : 0.85, ry: hr * 1.13, kalem: false, cicek: null, ...(o.sr || null) }); else baslikCiz(c, h, x, hy, hr, { cap: o.hatColor, ry: hr * 1.13, en: 1, arka: true });
}

// ---------- duman, toz, ateş
export function pof(c, x, y, r, a, rgb = "236,230,218") { if (a <= 0.004 || r <= 0) return; const g = c.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.08, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.62})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
// top ağzından çıkan duman: önce ileri fırlar, sonra havada asılı kalıp rüzgârla dağılır (u: atıştan bu yana geçen saniye)
export function topDumani(c, x, y, s, u, dir = 1, o = {}) {
  if (u < 0 || u > (o.omur || 4)) return; const om = o.omur || 4, son = 1 - k01((u - om * 0.35) / (om * 0.65));
  for (let i = 0; i < 26; i++) { const r = rs(i * 5 + (o.no || 0)), z = i / 25, it = 1 - Math.exp(-u * (3 + r * 3)), X = x + dir * s * (0.08 + it * (0.2 + z * 1.55 + rs(i * 3) * 0.25)) + u * s * 0.12, Y = y + s * (rs(i * 7 + 2) - 0.56) * (0.24 + z * 0.62) * it - u * s * (0.08 + r * 0.16); pof(c, X, Y, s * (0.1 + it * (0.12 + z * 0.22) + u * 0.1) * (0.6 + r * 0.7), 0.42 * son * (0.55 + r * 0.45), o.rgb || "238,232,220"); }
}
// namlu alevi (u < 0.14)
export function namlu(c, x, y, s, u, dir = 1) {
  if (u < 0 || u > 0.16) return; const a = 1 - u / 0.16; c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x + dir * s * 0.2, y, 0, x + dir * s * 0.2, y, s * 1.5); g.addColorStop(0, `rgba(255,214,130,${0.85 * a})`); g.addColorStop(0.4, `rgba(255,150,60,${0.3 * a})`); g.addColorStop(1, "rgba(255,120,40,0)"); c.fillStyle = g; c.fillRect(x - s * 1.6, y - s * 1.6, s * 3.2, s * 3.2); c.restore();
  const L = [[0, -0.09], [0.34, -0.2], [0.3, -0.09], [0.78, -0.06], [0.46, 0.0], [0.8, 0.1], [0.32, 0.07], [0.32, 0.19], [0, 0.09]]; cokgen(c, `rgba(255,176,70,${a})`, L.map(([a1, b]) => [x + dir * a1 * s, y + b * s])); cokgen(c, `rgba(255,244,204,${a})`, L.map(([a1, b]) => [x + dir * a1 * s * 0.6, y + b * s * 0.55]));
}
// gövdenin gölgesi: ayağın dibinde yumuşak
export const golgeYer = (c, x, y, a, b, k = 0.3) => oval(c, `rgba(20,10,8,${k})`, x, y, a, b);
export { oval, cokgen, cizgi, rs };
