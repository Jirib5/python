// gecefilm.js (2.71): ilk gece gelen ulak filminin resimleri; yazısı, düğmeleri ve oyunu ulak.js'te.
// Avlu, oda ve babanın kapısı oyundaki yerlerin kendisidir (sehzadeavlu.js, sehzadeoda.js, sehzadeselam.js): film onları gece ışığında boş çizdirir (flat.js, o.film), içindekileri kendi koyar.
// Her sahne { R(bicim, st): ekranda mutlaka görünecek yer [x0, y0, x1, y1] · S: boyalı alan · ciz(ctx, w, h, t, kam, st) }; bicim "dik" | "yan" (yatay telefon) | "genis".
import { addFlat, drawFlat, kamera, sky, skyColors, hilal, flatHorse, seated, SEAS, H } from "./flat.js";
import * as M from "./mimari.js";
import { B as AV, ates } from "./sehzadeavlu.js";
import { GOZLER, gozYol, LAMBA, MANGAL, mangalKoy, semadan, yerYatagi, kalem } from "./sehzadeoda.js";
import { KAFES, kafesli, kapi as babaKapisi, altigen, divanDur } from "./sehzadeselam.js";
import { derin } from "./derin.js";
import { dongu } from "./katman.js";
import { hooks } from "./state.js";
import { person, ME, flicker } from "./life.js";
import { SADE } from "./sehzadeler.js";
import { siradan } from "./atcins.js";
import { TAKIM, arasi } from "./filmkit.js";

const { kut, oval, cokgen, cizgi, dusey, isik, rs } = M, TAU = Math.PI * 2, GECE = 1365, SAFAK = 392;

// ---------- kamera: yazı kutusunun dışında kalan yere (bos) R sığar; boyalı alanın bittiği kenar karanlığa karışır
export function bicim(w, h) { return w < h ? "dik" : h < 480 ? "yan" : "genis"; }
export function kare(ctx, w, h, sahne, t, st, bos, R) {
  const b = bicim(w, h), [x0, y0, x1, y1] = R || sahne.R(b, st), S = sahne.S, s = Math.min(bos.w / (x1 - x0), bos.h / (y1 - y0));
  let ox = bos.x + bos.w / 2 - s * (x0 + x1) / 2, oy = bos.y + bos.h - s * y1;
  // boyalı alan ekrandan taşıyorsa boşluk bırakmayacak kadar kaydırılır; R yine görünür kalır
  { const q = ox + s * S[0], p = ox + s * S[2]; if (q > 0 && p > w) ox -= Math.min(q, p - w, Math.max(0, ox + s * x0 - bos.x)); else if (p < w && q < 0) ox += Math.min(w - p, -q, Math.max(0, bos.x + bos.w - ox - s * x1)); }
  const Z = sahne.zemin || "10,14,32", ZEMIN = `rgb(${Z})`, YOK = `rgba(${Z},0)`; ctx.fillStyle = ZEMIN; ctx.fillRect(0, 0, w, h); ctx.save(); sahne.ciz(ctx, w, h, t, kamera(s, ox, oy), st); ctx.restore();
  const e = (sahne.pay || 0.11) * Math.min(w, h), X0 = ox + s * S[0], X1 = ox + s * S[2], Y0 = oy + s * S[1], sol = (a, d) => { const g = ctx.createLinearGradient(a, 0, a + d, 0); g.addColorStop(0, ZEMIN); g.addColorStop(1, YOK); ctx.fillStyle = g; ctx.fillRect(Math.min(a, a + d), 0, Math.abs(d), h); };
  if (X0 > 0) { kut(ctx, ZEMIN, 0, 0, X0 + 1, h); sol(X0, e); } if (X1 < w) { kut(ctx, ZEMIN, X1 - 1, 0, w - X1 + 1, h); sol(X1, -e); } if (Y0 > 0) { kut(ctx, ZEMIN, 0, 0, w, Y0 + 1); kut(ctx, dusey(ctx, Y0, Y0 + e, ZEMIN, YOK), 0, Y0, w, e); }
  // yazının altında kalan yer kararır
  if (b === "dik") kut(ctx, dusey(ctx, bos.h - e * 0.5, bos.h + e, YOK, `rgba(${Z},.85)`), 0, bos.h - e * 0.5, w, h);
}

// ============================================================ avlu, gece: kapı açılır, meşaleli üç atlı tek sıra girer; öndeki muhafıza katlı kâğıdı gösterir
// yol metreyle [X, Z]: surun dışından sağdan gelir, kapıdan geçer, sola kıvrılır
export function yolBoyu(YOL) {   // d metre ilerideki yer; köşeler yumuşak (Catmull-Rom); .son yolun boyu
  const UZ = [0]; for (let i = 1; i < YOL.length; i++) UZ.push(UZ[i - 1] + Math.hypot(YOL[i][0] - YOL[i - 1][0], YOL[i][1] - YOL[i - 1][1])); const son = UZ[UZ.length - 1];
  return Object.assign(d => {
    d = Math.max(-6, Math.min(son, d)); if (d < 0) { const [a, b] = YOL, u = d / (UZ[1] - UZ[0]); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
    let i = 0; while (i < UZ.length - 2 && UZ[i + 1] < d) i++; const u = (d - UZ[i]) / (UZ[i + 1] - UZ[i]), P = j => YOL[Math.max(0, Math.min(YOL.length - 1, j))];
    return [0, 1].map(k => { const [a, b, c, e] = [P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k]]; return b + (c - a) / 2 * u + (a - 2.5 * b + 2 * c - 0.5 * e) * u * u + (1.5 * (b - c) + (e - a) / 2) * u * u * u; });
  }, { son });
}
const yolda = yolBoyu([[6, 20.5], [2.2, 19], [0.4, 16.4], [-1.4, 14.1], [-3.3, 12.3]]), SONU = yolda.son, ARA = 3;   // iki at arası, metre
const ATLI = [
  { at: 8, robe: "#8c4a1e", trim: "#e0bc62", beard: "#2a1a10", rank: "aga" },
  { at: 2, robe: "#2f4a72", trim: "#c9a24a", beard: "#5a3a20", hat: "dolama", hatColor: "#c8b48a" },
  { at: 4, robe: "#4a5a34", trim: "#b8925a", beard: "#3a2a1a", hat: "keceli" },
];
const GELIS = 5.4, KAGIT = [GELIS + 0.9, GELIS + 2.1], YOLVER = GELIS + 4.6;   // duruş; kâğıdın koyundan çıkışı; muhafızın çekilişi (saniye)
const gidilen = t => { const u = Math.min(1, t / GELIS); return 1.6 + (SONU - 1.6) * (u < 0.72 ? u * 1.163 : 0.8372 + 0.1628 * (1 - Math.pow(1 - (u - 0.72) / 0.28, 2))); };   // öndeki atın yolu: sabit adım, sonda yavaşlar
const tozlu = (c, s) => { const g = c.createLinearGradient(0, -s * 0.8, 0, -s * 0.4); g.addColorStop(0, "rgba(206,180,134,.06)"); g.addColorStop(1, "rgba(206,180,134,.42)"); c.fillStyle = g; c.fillRect(-s * 0.7, -s * 1.2, s * 1.8, s * 0.9); c.fillStyle = "rgba(96,70,40,.6)"; for (let i = 0; i < 34; i++) c.fillRect((-0.46 + rs(i * 3) * 0.94) * s, (-0.42 - rs(i * 7) * 0.16) * s, s * 0.012, s * 0.008); };
function atlilar(c, icerde) {   // icerde: surun önündekiler; değilse kapının dışındakiler
  const { ctx, t } = c, on = gidilen(t), dur = t >= GELIS; c.mes = c.mes || [];
  for (let i = 2; i >= 0; i--) {
    const d = on - i * ARA, [X, Z] = yolda(d); if ((Z < 16) !== icerde || X > 6.6) continue; const [x, y] = AV.P(X, 0, Z), m = AV.m(Z), s = 1.9 * m, A = ATLI[i], u = arasi(t, KAGIT[0], KAGIT[1]);
    const at = siradan(A.at), hiz = dur ? 0 : 1;
    flatHorse(ctx, x, y, s, t + i * 1.3, { ...at, dir: -1, walk: hiz, faz: d / 0.92 + i * 0.31, tack: TAKIM.aga, overlay: tozlu, toz: 0.3, kopuk: 1, rider: { ...A, seed: 3 + i * 4, mesale: 1, toz: 1, kilic: 1, ...(i ? null : { uzat: dur ? u : null }) } });
    c.mes.push([x - 0.295 * s, y - 1.46 * s, s, i]);
    if (!dur) for (let k = 0; k < 5; k++) { const q = (t * 1.3 + k / 5 + i * 0.2) % 1; oval(ctx, `rgba(214,196,158,${0.24 * (1 - q)})`, x + s * (0.1 + q * 0.7), y - s * (0.02 + q * 0.1), s * (0.06 + q * 0.13), s * (0.03 + q * 0.07)); }
  }
}
function avluFilm(c) {
  const { ctx, t } = c, boy = y => (y - 476) * 0.771;
  { const [x, y, k] = ates(ctx, t, 3.62, 12.5); c.kor = [x, y, k]; }
  // kapıdaki nöbetçi: mızrağı elinde, gelenlere bakıyor
  { const x = 792, y = 660, s = boy(y), e = x - s * 0.24; person(ctx, x, y, s, { act: "stand", t: t + 2, dir: -1, robe: "#24406e", hat: "bork", sash: "#c9a24a", beard: "#5a3a20", seed: 9, armTo: [0.24, -0.62], look: 1, expr: "supheli", sade: true }); cizgi(ctx, "#5a3a20", s * 0.022, [e, y - 1], [e, y - s * 1.2]); cokgen(ctx, "#dfe4ea", [[e, y - s * 1.38], [e - s * 0.034, y - s * 1.2], [e + s * 0.034, y - s * 1.2]]); }
  // dışarıdaysan: soldaki revağın gölgesinde, bir eli direkte
  if (c.o.st && c.o.st.disari) { const [x, y] = AV.P(-6.92, 0.42, 10.7), s = 1.76 * AV.m(10.7); person(ctx, x, y, s, { ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined, act: "stand", t, dir: 1, look: 1, expr: t > 2 ? "supheli" : "saskin", armTo: [0.2, -0.7], frontPose: "open", backTo: [-0.05, -0.5] }); }
  atlilar(c, true);
  // öndeki muhafız: feneri kaldırıp kâğıda bakar; tek söz etmeden kenara çekilir
  const cek = arasi(t, YOLVER, YOLVER + 1.3), x = 214 - 40 * cek, y = 662 - 6 * cek, s = boy(y), yur = cek > 0 && cek < 1, son = cek >= 1, F = son ? [0.2, -0.6] : [0.235, -0.78];
  person(ctx, x, y, s, { act: yur ? "walk" : "stand", t: yur ? t * 1.1 : t, amp: yur ? 0.6 : undefined, dir: yur ? -1 : 1, robe: "#24406e", hat: "bork", plume: "#f4efe4", sash: "#c9a24a", beard: "#2a1a10", seed: 3, sade: true, look: 1, expr: son ? "sogukkanli" : "supheli", ...(yur ? { armTo: [0.16, -0.56] } : { armTo: F, backTo: son ? [-0.02, -0.66] : [-0.06, -0.49], backPose: son ? "open" : "rest" }) });
  const fx = x + (yur ? -0.16 : F[0]) * s, fy = y + (yur ? -0.56 : F[1]) * s; fenerCiz(ctx, fx, fy, s); c.fen = [fx, fy + s * 0.1, s];
  for (const [mx, my, q, i] of c.mes) c.lamps.push([mx, my, q * (i ? 0.42 : 0.7)]); c.lamps.push([c.kor[0], c.kor[1] - 20, 150], [fx, fy + s * 0.1, 74]);
}
function fenerCiz(c, x, y, s) {   // elden sarkan teneke fener
  cizgi(c, "#3a2a1a", Math.max(0.8, s * 0.01), [x, y], [x, y + s * 0.045]); cokgen(c, "#4a3218", [[x - s * 0.02, y + s * 0.045], [x + s * 0.02, y + s * 0.045], [x + s * 0.042, y + s * 0.07], [x - s * 0.042, y + s * 0.07]]); kut(c, "#ffdf8a", x - s * 0.034, y + s * 0.07, s * 0.068, s * 0.09); oval(c, "#fff6d8", x, y + s * 0.118, s * 0.014, s * 0.03); for (const d of [-0.034, 0, 0.034]) kut(c, "#4a3218", x + (d - 0.004) * s, y + s * 0.07, s * 0.008, s * 0.09); kut(c, "#4a3218", x - s * 0.042, y + s * 0.158, s * 0.084, s * 0.016);
}
// gece göğü: bütün geniş alan; ay ve yıldızlar karanlık indikten sonra (gokUst)
function gok(c) { const { ctx, m } = c, [a, b] = skyColors(m), g = ctx.createLinearGradient(0, -260, 0, 470); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(-900, -1100, 3000, 1600); }
const acikGok = (x, y) => y < 188 && !(x > 330 && x < 860 && y > 0) && !(x > 850 && x < 1290 && y > 70);   // önünde yapı ve ağaç olmayan gök
function gokUst(c, ay, acik = acikGok) {
  const { ctx, t } = c; if (SEAS.over > 0.6) return; for (let i = 0; i < 520; i++) { const x = -420 + rs(i * 3 + 1) * 2040, y = -860 + rs(i * 7 + 2) * 1050; if (!acik(x, y) || Math.hypot(x - ay[0], y - ay[1]) < 60) continue; const a = (0.35 + rs(i + 3) * 0.6) * (0.72 + 0.28 * Math.sin(t * (1 + rs(i + 9) * 2) + i)), z = i % 11 ? 0.9 + rs(i + 20) * 0.9 : 2; oval(ctx, `rgba(236,240,255,${a})`, x, y, z, z); if (i % 11 === 0) { oval(ctx, `rgba(200,220,255,${a * 0.5})`, x, y, z * 4.4, 0.6); oval(ctx, `rgba(200,220,255,${a * 0.5})`, x, y, 0.6, z * 4.4); } }
  hilal(ctx, ay[0], ay[1], 30, 0.95, 0.24);
}
function avluUst(c, ay) {
  const { ctx, t } = c; gokUst(c, ay);
  for (const x of [447, 753]) { oval(ctx, "#ffe9a8", x, 418, 3.6, 6.4 * flicker(t + x)); isik(ctx, x, 416, 60, "255,196,104", 0.3); }
  { const [x, y, k] = c.kor; M.alevGur(ctx, x, y + 3, k * 0.74, k * 0.95, t, { n: 6 }); M.kivilcimlar(ctx, x, y - 14, k * 1.2, t, 7); }
  for (const [x, y, s, i] of c.mes) { const f = 1 + 0.18 * Math.sin(t * 17 + i) + 0.08 * Math.sin(t * 29 + i * 2); isik(ctx, x, y - s * 0.05, s * 0.66 * f, "255,168,80", 0.34); M.alevGur(ctx, x, y + s * 0.012, s * 0.034, s * 0.3 * f, t + i, { n: 3, egim: t < GELIS ? 0.34 : 0.06, kalin: 2.3 }); }
  { const [x, y, s] = c.fen; oval(ctx, "#fff0bc", x, y + s * 0.018, s * 0.014, s * 0.03 * flicker(t)); isik(ctx, x, y + s * 0.02, s * 0.36, "255,204,120", 0.42); }
  if (t > GELIS) for (const [x, y, s, i] of c.mes) { const u = (t * 0.42 + i * 0.37) % 1, nx = x - s * 0.36, ny = y + s * 0.62; isik(ctx, nx - u * s * 0.2, ny + u * s * 0.03, s * (0.05 + u * 0.12), "206,216,238", 0.3 * Math.sin(u * Math.PI)); }   // atların buğulu soluğu
}
export const AVLU_GECE = {
  S: [-400, -900, 1600, 1060], R: (b, st) => { const D = st && st.disari; return b === "dik" ? [D ? -26 : 128, 40, 862, 742] : b === "yan" ? [D ? -26 : 150, 60, 850, 760] : [D ? -26 : 150, 62, 950, 742]; },
  ciz(ctx, w, h, t, kam, st) { const ay = bicim(w, h) === "dik" ? [st && st.disari ? 250 : 306, -72] : [214, 118]; return drawFlat(ctx, w, h, GECE, "avlu", { t, kam, kapi: 1, noTalk: 1, gok, disi: c => atlilar(c, false), film: avluFilm, ust: c => avluUst(c, ay), st }); },
};

// ============================================================ oda: mumlar sönük; pencerenin kafesinde aşağıdan vuran meşale ışığı oynar
// st.uyku: nal sesiyle uyanıp yatağında doğrulmuş · değilse kandili yanan odada, sedirde
const gecelik = () => ({ ...ME, ...SADE, robe: "#e9e0cc", inner: "#f6f0e0", trim: "#d6c8a4", hat: "takke", hatColor: "#f4ecd8", plume: null, cap: undefined, veil: undefined, kilik: null });
const YATAK = [262, 780, 430];   // döşek: sol ucu, taban, boy
function yataktaSen(c, t) {   // uyuyan.js'in ölçüsüyle: beli yorganın içinde, iki eli yorganın kenarında
  const s = 500, x = 548, y = 572, g = gecelik(); c.fillStyle = dusey(c, 440, 520, "#e2d8c2", "#c8bca2"); c.beginPath(); c.moveTo(x - 62, 440); c.lineTo(x + 62, 440); c.quadraticCurveTo(x + 84, 480, x + 70, 540); c.lineTo(x - 58, 540); c.quadraticCurveTo(x - 80, 490, x - 62, 440); c.fill(); c.save(); c.beginPath(); c.rect(0, 0, 1200, 452); c.clip(); seated(c, x, y, s, { ...g, t, cushion: false, dir: 1, gaze: 0.9, expr: "endiseli", tut: [[-0.02, -0.36], [0.17, -0.26], "rest", "fist"], sash: "#e9e0cc" }); c.restore();
}
function odaFilm(c, st) {
  const { ctx, t } = c, uyku = st && st.uyku; { const [x, y] = LAMBA.oda; oval(ctx, "#caa04c", x, y + 8, 8, 4); if (!uyku) { ctx.fillStyle = `rgba(255,214,130,${flicker(t)})`; ctx.beginPath(); ctx.ellipse(x + 3, y, 2.6, 6, 0, 0, TAU); ctx.fill(); c.lamps.push([x + 3, y, 230]); } }
  const [mx, my] = LAMBA.mum; semadan(ctx, mx + 88, my + 44, 92); M.rahle(ctx, uyku ? 742 : 486, 716, 96, { renk: "#7a4826", divit: false });
  if (uyku) yerYatagi(ctx, ...YATAK, t, { oturan: z => yataktaSen(z, t) });
  else { mangalKoy(ctx, ...MANGAL, t); c.lamps.push([MANGAL[0], MANGAL[1] - 56, 90]); H.me(ctx, 300, 540, 186, t, { cushion: false, dir: 1, gaze: 0.9, expr: "supheli" }); M.mum(ctx, mx + 88, my - 48, 10, t); c.lamps.push([mx + 88, my - 54, 150]); }
}
// dışarıda üç meşale sağdan sola geçer: her birinin yeri ve parlaklığı (0…1)
const gecen = t => [0, 1, 2].map(i => { const u = (t * 0.13 - i * 0.17 + 9) % 1.45; return { x: 850 - u * 520, a: Math.max(0, Math.min(1, u * 5, (1.12 - u) * 5)) * (0.86 + 0.14 * Math.sin(t * 15 + i * 2)) }; });
function odaUst(c, st) {
  const { ctx, t } = c, L = GOZLER.oda, G = gecen(t), top = Math.min(1, 0.4 + G.reduce((n, g) => n + g.a, 0) * 0.5);
  ctx.save(); gozYol(ctx, L); ctx.clip(); kut(ctx, dusey(ctx, 100, 452, "rgba(8,8,26,.6)", "rgba(20,8,8,.3)"), 400, 90, 400, 370); isik(ctx, 600, 540, 420, "255,112,36", 0.72 * top); for (const g of G) if (g.a > 0) { isik(ctx, g.x, 470, 240, "255,140,54", 0.88 * g.a); isik(ctx, g.x, 452, 110, "255,206,120", 0.88 * g.a); }
  // kafes: ışığın önünde kapkara baklavalar
  for (const [f, w, d] of [["rgba(10,4,6,.97)", 5.4, 0], ["rgba(255,170,90,.2)", 0.9, -1.8]]) { ctx.strokeStyle = f; ctx.lineWidth = w; ctx.beginPath(); for (let k = -23; k < 24; k++) { const X = 600 + k * 24 + d; ctx.moveTo(X, 100); ctx.lineTo(X + 360, 460); ctx.moveTo(X, 100); ctx.lineTo(X - 360, 460); } ctx.stroke(); }
  for (const [x0, x1, y0, , y1] of L) { kut(ctx, "#140a08", x0, y0 + (y1 - y0) * 0.56, x1 - x0, 8); kut(ctx, "#140a08", (x0 + x1) / 2 - 3.6, y0, 7.2, y1 - y0); } ctx.restore();
  // aşağıdan giren ışık tavana ve kirişlere vurur; meşale sola giderken tavandaki aydınlık sağa kayar
  ctx.save(); ctx.globalCompositeOperation = "lighter"; for (const g of G) if (g.a > 0) for (const [i, [x0, x1]] of L.entries()) { const k = (600 - g.x) * 0.36 + (i - 1) * 26, a = 0.2 * g.a, q = ctx.createLinearGradient(0, 4, 0, 104); q.addColorStop(0, `rgba(255,150,64,${a})`); q.addColorStop(1, "rgba(255,150,64,0)"); ctx.fillStyle = q; ctx.beginPath(); ctx.moveTo(x0 + 8, 104); ctx.lineTo(x1 - 8, 104); ctx.lineTo(x1 + k + 30, 4); ctx.lineTo(x0 + k - 30, 4); ctx.closePath(); ctx.fill(); } ctx.restore();
  for (const g of G) if (g.a > 0) isik(ctx, g.x, 452, 250, "255,140,56", 0.2 * g.a);   // sedire ve yastıklara taşan ışık
  // yüzüne ve yorgana vuran ışık
  if (st && st.uyku) { const [x, y, l] = YATAK, k = l / 680, hx = x + (548 - 230) * k, hy = y - l * 0.08 - (560 - 222) * k; isik(ctx, hx + 26, hy - 6, 74, "255,160,80", 0.34 * top); isik(ctx, hx + 110, y - 60, 170, "255,150,70", 0.13 * top); }
  else isik(ctx, 330, 420, 70, "255,160,80", 0.2 * top);
}
export const ODA_GECE = {
  zemin: "13,8,10", pay: 0.24, S: [0, 0, 1200, 800], R: (b, st) => st && st.uyku ? b === "dik" ? [300, 70, 860, 800] : [250, 84, 900, 800] : b === "dik" ? [206, 100, 806, 800] : [190, 84, 900, 800],
  ciz: (ctx, w, h, t, kam, st) => drawFlat(ctx, w, h, GECE, "oda", { t, kam, noTalk: 1, empty: true, film: c => odaFilm(c, st), ust: c => odaUst(c, st) }),
};

// ============================================================ babanın kapısı: selamlığın revağı. Ay ışığı kemerlerin altından taşlara düşer; her sütunun solu, kapıdaki muhafızın görmediği yerdir
// arka duvar 9 m, sütunlar 6,12 m ötede; kapı ve kafesli pencereler selamlığın kendi çizimi (107 birim aşağı, 360 sağa kaydırılmış)
const G = derin(600, 350, 900, 2.87, 100), SUTUN = [130, 390, 650], YER = [72, 332, 592], KP = [360, 107], NOB = [868, 690], BOY = y => (y - 350) * 0.627;
const REVAK = [[-650, -390], [-390, -130], [-130, 130], [130, 390], [390, 650], [650, 1270], [1270, 1530], [1530, 1790]];
function koridorArka(c) {
  // duvar: sıva, üstte kalem işi, altta çini etek
  M.siva(c, -420, 96, 2020, 372, "#dccfae", 3, 4); kut(c, dusey(c, 60, 230, "#2a1c1c", "rgba(42,28,28,0)"), -420, 60, 2020, 170); kalem(c, -420, 1600, 196, 26); M.cini(c, -420, 466, 2020, 172, 42, 2, 3); M.ciniBordur(c, -420, 452, 2020, 14, "#8f2f36"); kut(c, "#d9b25a", -420, 449, 2020, 2.6); kut(c, dusey(c, 600, 638, "rgba(14,8,8,0)", "rgba(14,8,8,.4)"), -420, 600, 2020, 38);
  for (const [i, X] of [-260, 0, 260, 520, 1400].entries()) { c.save(); c.translate(X - 266, KP[1]); kafesli(c, KAFES[0], i % 2); c.restore(); }
  c.globalCompositeOperation = "destination-over"; for (const X of [-260, 0, 260, 520, 1400]) kut(c, X === 520 ? dusey(c, 320, 524, "#c08a3c", "#8a4a1c") : "#1a1016", X - 70, 316, 140, 212); c.globalCompositeOperation = "source-over";
  c.save(); c.translate(...KP); babaKapisi(c, 0); c.restore();
  // döşeme: altıgen tuğla, boydan boya yolluk; önde basamak ve avlunun taşları
  G.yer(c, -9.4, 9.4, 5.9, 9, (g, e, b) => { altigen(g, e, b); kut(g, dusey(g, 0, b, "rgba(20,8,6,.42)", [0.3, "rgba(20,8,6,.12)"], [1, "rgba(20,8,6,0)"]), 0, 0, e, b); });
  G.yer(c, -9.2, 9.2, 6.85, 8.05, (g, e, b) => { kut(g, "#7a1f2b", 0, 0, e, b); for (const y of [0, b - 15]) { kut(g, "#1f3f6e", 0, y, e, 15); for (let i = 0; i < e / 22; i++) oval(g, i % 2 ? "#e6c67a" : "#f0e2c2", i * 22 + 11, y + 7.5, 4.6, 3.6); } kut(g, "#d9b25a", 0, 16, e, 2); kut(g, "#d9b25a", 0, b - 18, e, 2);
    for (let i = 0; i < e / 92; i++) { const x = i * 92 + 46, y = b / 2; cokgen(g, i % 2 ? "#1f4a5e" : "#c9962e", [[x - 34, y], [x, y - 34], [x + 34, y], [x, y + 34]], "#f0e2c2", 2); cokgen(g, "#7a1f2b", [[x - 17, y], [x, y - 17], [x + 17, y], [x, y + 17]], "#f0e2c2", 1.4); oval(g, "#f0e2c2", x, y, 4, 4); } kut(g, dusey(g, 0, b, "rgba(20,8,6,.3)", "rgba(20,8,6,0)"), 0, 0, e, b); });
  M.mermer(c, -420, 787, 2020, 24, "#d8ccb4", 3, 7); kut(c, "rgba(255,255,255,.4)", -420, 787, 2020, 2); c.save(); c.translate(-420, 0); M.tasYer(c, 2020, 811, 1100, 350, "#b8a98a", { vx: 1020, sira: 7, en: 288 }); kut(c, dusey(c, 811, 836, "rgba(30,16,8,.5)", "rgba(30,16,8,0)"), 0, 811, 2020, 25); c.restore();
}
function koridorOn(c) {   // öndeki dizi: kemerler, sütunlar, saçak, kurşun kubbeler
  for (const [x, h, t] of [[-330, 380, 3], [-196, 270, 6], [250, 250, 8], [706, 330, 2], [1238, 360, 5], [1480, 260, 9]]) M.selvi(c, x, -20, h, "yaz", t); M.agac(c, 90, 10, 250, "yaz", 5); M.agac(c, 1380, 12, 280, "yaz", 7);
  for (const [a, b] of REVAK) if (b - a < 400) M.kubbe(c, (a + b) / 2, -46, 112, { y: 0.66, kasnak: 24, al: 0.3 }); M.kubbe(c, 960, -92, 268, { y: 0.6, kasnak: 40, al: 0.24 });
  // taş yüz: kemerlerin içi boş
  c.save(); c.beginPath(); c.rect(-420, -24, 2020, 352); c.rect(664, -56, 592, 40); for (const [a, b] of REVAK) M.kemerYol(c, a + 25, b - 25, b - a > 400 ? 62 : 176, 322, 328, 1); c.clip("evenodd"); M.tasDuvar(c, -420, -60, 2020, 388, "#dccfb0", 34, 6, { derz: 0.2 }); kut(c, dusey(c, -24, 60, "rgba(30,16,8,.34)", "rgba(30,16,8,0)"), -420, -24, 2020, 84); c.restore();
  for (const [a, b] of REVAK) { const g = b - a > 400; M.kemerTas(c, a + 25, b - 25, g ? 62 : 176, 322, g ? 28 : 20, g ? 23 : 15, "#efe4cc", "#a8483a"); }
  // köşeliklerde çini rozetler; saçak kornişi
  for (const x of [-390, -130, ...SUTUN, 1270, 1530]) { oval(c, "#f0e6d0", x, 214, 21, 21); oval(c, "#1c4f96", x, 214, 18, 18); for (let k = 0; k < 8; k++) { const z = k / 8 * TAU; oval(c, k % 2 ? "#c2432e" : "#f4efe2", x + Math.cos(z) * 10, 214 + Math.sin(z) * 10, 4, 4); } oval(c, "#f4efe2", x, 214, 4.6, 4.6); }
  for (const [x0, x1, y] of [[-420, 664, -26], [1256, 1600, -26], [650, 1270, -66]]) { M.mermer(c, x0, y - 16, x1 - x0, 17, "#e6dcc6", 3, 4); kut(c, "rgba(255,255,255,.5)", x0, y - 16, x1 - x0, 2); for (let x = x0; x < x1; x += 15) cokgen(c, "#c9b890", [[x, y + 1], [x + 15, y + 1], [x + 7.5, y + 13]], "rgba(90,66,40,.5)", 0.8); }
  for (const [a, b] of REVAK) { cizgi(c, "#2e231c", 5, [a + 20, 319], [b - 20, 319]); cizgi(c, "rgba(255,240,214,.28)", 1.2, [a + 20, 317.4], [b - 20, 317.4]); }   // demir gergiler
  for (const x of [-390, -130, ...SUTUN, 1270, 1530]) M.sutun(c, x, 312, 776, 27);
}
// şehzade sütundan sütuna ayak ucunda koşar; bacakları gittiği yola göre açılır
function yuruYerine(st, t) {
  const H = YER[Math.min(2, st.adim || 0)], dt = Math.max(0, Math.min(0.1, t - (st._t ?? t))); st._t = t; if (st._x == null) st._x = H; const d = H - st._x, v = Math.min(Math.abs(d), 300 * dt); st._x += Math.sign(d) * v; st._yol = (st._yol || 0) + v; return Math.abs(H - st._x) > 1;
}
function koridorFilm(c, st) {
  const { ctx, t } = c, kos = yuruYerine(st, t), x = st._x, sen = st.giyik ? { ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined } : gecelik(), [nx, ny] = NOB, ns = BOY(ny), bak = st.bak || st.gordu;
  for (const [i, X] of [742, 1180].entries()) M.kandil(ctx, X, 372, 25, t + i * 2, 120);
  c.lamps.push([742, 372, 150], [1180, 372, 150]);
  // muhafız: başını çevirince feneri de koridora döner
  const e = bak ? [0.235, -0.76] : [0.19, -0.56], d = bak ? -1 : 1; person(ctx, nx, ny, ns, { act: "stand", t, dir: d, robe: "#24406e", inner: "#e8dcc0", trim: "#c9a24a", sash: "#c9a24a", hat: "bork", plume: "#f4efe4", beard: "#2a1a10", seed: 7, sade: true, look: 1, expr: st.gordu ? "saskin" : bak ? "supheli" : "sogukkanli", armTo: e, backTo: [-0.1, -0.5] }); const fx = nx + d * e[0] * ns, fy = ny + e[1] * ns; fenerCiz(ctx, fx, fy, ns); c.fen = [fx, fy + ns * 0.1, ns]; c.lamps.push([fx, fy + ns * 0.1, bak ? 120 : 70]);
  const ben = () => { const y = kos ? 754 : 768, s = BOY(y) * 0.96, dik = !kos && !bak && !st.gordu;   // sütunun yanında: eli mermerde, muhafız bakmıyorsa başını uzatır
    person(ctx, x + (dik ? 7 : 0), y, s, { ...sen, act: kos ? "walk" : "stand", run: kos, t: kos ? (st._yol || 0) / (0.476 * s * 0.7) : t, dir: 1, look: dik ? 1 : 0.6, expr: st.gordu ? "saskin" : bak ? "endiseli" : "supheli", kal: true, ...(kos ? {} : { armTo: [0.25, bak ? -0.62 : -0.69], frontPose: "open", backTo: bak ? [0.0, -0.6] : [-0.1, -0.5] }) }); };
  if (kos) ben(); ctx.save(); ctx.translate(-420, -420); M.sabit(ctx, "gecekapi|on", 2020, 1220, g => { g.translate(420, 420); koridorOn(g); }); ctx.restore(); if (!kos) ben();
}
function koridorUst(c, st) {
  const { ctx, t } = c; gokUst(c, AY_KORIDOR, (x, y) => y < -350 || (y < -190 && x > 330 && x < 630));
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  // ay ışığı: kemer altlarından taşlara ve basamağa düşen parçalar
  for (const [a, b] of REVAK) { const g = ctx.createLinearGradient(0, 690, 0, 812); g.addColorStop(0, "rgba(120,150,235,0)"); g.addColorStop(1, `rgba(120,150,235,${b - a > 400 ? 0.09 : 0.2})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a + 34, 812); ctx.lineTo(b - 34, 812); ctx.lineTo(b - 2, 690); ctx.lineTo(a + 84, 690); ctx.closePath(); ctx.fill(); }
  // muhafızın feneri koridoru tarar; sütunların ardı karanlıkta kalır, muhafıza bakan yüzleri aydınlanır
  if (st.bak || st.gordu) {
    const [x, y] = c.fen, son = st.gordu ? st._x - 60 : Math.max(-200, st._x + 46), uz = x - son + 30, g = ctx.createLinearGradient(x, 0, son - 30, 0), N = 28, K = i => y + 10 - uz * 0.3 + (i / N) * uz * 0.74; g.addColorStop(0, "rgba(255,206,120,.62)"); g.addColorStop(0.55, `rgba(255,190,100,${st.gordu ? 0.4 : 0.3})`); g.addColorStop(1, `rgba(255,180,90,${st.gordu ? 0.24 : 0})`);
    ctx.save(); ctx.beginPath(); ctx.rect(-500, 330, 1500, 480); for (const X of SUTUN) ctx.rect(X - 26, 330, 52, 446); ctx.clip("evenodd"); ctx.fillStyle = g; for (let i = 0; i < N; i++) { ctx.globalAlpha = Math.pow(Math.sin(Math.PI * (i + 0.5) / N), 1.3); ctx.beginPath(); ctx.moveTo(x, y - 6 + i / N * 24); ctx.lineTo(son - 30, K(i)); ctx.lineTo(son - 30, K(i + 1)); ctx.lineTo(x, y - 6 + (i + 1) / N * 24); ctx.fill(); } ctx.restore();
    for (const X of SUTUN) if (X > st._x && X < x) for (let i = 0; i < 7; i++) { const v = 0.34 * (1 - (x - X) / 1100) * (1 - i / 7), q = ctx.createLinearGradient(0, y - 170, 0, y + 200); q.addColorStop(0, "rgba(255,196,110,0)"); q.addColorStop(0.45, `rgba(255,200,116,${v})`); q.addColorStop(1, "rgba(255,190,100,0)"); ctx.fillStyle = q; ctx.fillRect(X + 22.5 - i * 4.5, y - 170, 4.5, 370); }
  }
  ctx.restore(); { const [x, y, s] = c.fen; oval(ctx, "#fff0bc", x, y + s * 0.018, s * 0.014, s * 0.03 * flicker(t)); isik(ctx, x, y + s * 0.02, s * 0.5, "255,204,120", st.bak ? 0.6 : 0.34); }
  for (const X of [742, 1180]) oval(ctx, "#fff0b0", X, 376, 5, 8 * flicker(t + X));
  if (st.don && (st.gordu || !st.bak)) { const [nx, ny] = NOB, y = ny - BOY(ny) * 1.22; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.font = "700 62px \"Cormorant Garamond\", Georgia, serif"; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(20,8,10,.8)"; const w = st.gordu ? "!" : "…"; ctx.strokeText(w, nx, y); ctx.fillStyle = "#ffd060"; ctx.fillText(w, nx, y); }   // "…" sana dönmek üzere, "!" seni gördü
}
const AY_KORIDOR = [470, -430];
addFlat("gecekapi", c => { const { ctx } = c; if (c.o.gok) c.o.gok(c); else gok(c); ctx.save(); ctx.translate(-420, 0); M.sabit(ctx, "gecekapi|arka", 2020, 1100, g => { g.translate(420, 0); koridorArka(g); }); ctx.restore(); koridorFilm(c, c.o.st || {}); }, 0.9);
export const KORIDOR = {
  S: [-420, -1000, 1600, 1100], R: (b, st) => { const x = st && st._x != null ? st._x : YER[0]; return b === "dik" ? [x - 84, 160, 1010, 806] : b === "yan" ? [x - 90, 168, 1034, 806] : [x - 96, 168, 1130, 806]; },
  ciz: (ctx, w, h, t, kam, st) => drawFlat(ctx, w, h, GECE, "gecekapi", { t, kam, st: st || {}, noTalk: 1, gok, film: 1, ust: c => koridorUst(c, st || {}) }),
};

// ============================================================ kapı aralığı: iki kanadın arasından babanın odası. Mumlar yanıyor; mühürlü mektup elinde, başını kaldırmadan konuşuyor
const KANAT = b => b === "dik" ? [470, 736] : [440, 776];
const MUMLAR = [[488, 604, 160], [662, 594, 146]];
function aralikFilm(c) {
  const { ctx, t } = c, dik = c.o.bicim === "dik", soz = t > 1.1 && t < 5.6; for (const [x, y, h] of MUMLAR) { semadan(ctx, x, y, h); c.lamps.push([x, y - h - 8, 120]); }
  const s = 176, x = 600, y = 530; seated(ctx, x, y, s, { robe: "#7a1f2b", trim: "#E8C27A", rank: "padisah", beard: "#a8562e", brow: "#8a4a26", eye: "#5a7488", beardLen: 1.2, t, seed: 2.6, dir: 0, gaze: 0, expr: "uyku", say: soz, cushion: "#2f5a4a", tut: [[-0.12, -0.37], [0.12, -0.37], "fist", "fist"] });
  // mektup: yazısı ona dönük; bize bakan yüzünde kırmızı mumdan iri mühür
  { const w = s * 0.25, h = s * 0.27, Y = y - s * 0.5; ctx.save(); ctx.translate(x, Y); ctx.fillStyle = dusey(ctx, 0, h, "#fbf3dd", "#d9cba6"); ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.quadraticCurveTo(0, -s * 0.02, w / 2, 0); ctx.lineTo(w / 2 - 1, h); ctx.quadraticCurveTo(0, h + s * 0.02, -w / 2 + 1, h); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#a08a5c"; ctx.lineWidth = 0.9; ctx.stroke(); for (const k of [0.34, 0.67]) cizgi(ctx, "rgba(120,96,56,.45)", 0.8, [-w / 2 + 1, h * k], [w / 2 - 1, h * k]); const r = s * 0.052, X = 0, Z = h * 0.52; ctx.fillStyle = "#8e1420"; ctx.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * TAU, q = r * (1 + 0.13 * Math.sin(i * 2.7)); ctx.lineTo(X + Math.cos(a) * q, Z + Math.sin(a) * q); } ctx.closePath(); ctx.fill(); oval(ctx, "#c8283a", X, Z, r * 0.74, r * 0.74); oval(ctx, "#a81c2c", X, Z, r * 0.52, r * 0.52); cokgen(ctx, "#d84a56", [[X, Z - r * 0.4], [X + r * 0.3, Z], [X, Z + r * 0.4], [X - r * 0.3, Z]]); oval(ctx, "rgba(255,210,200,.6)", X - r * 0.3, Z - r * 0.4, r * 0.2, r * 0.1); ctx.restore(); }
  // ulak: tozlu, elleri önünde; söz bitince eli göğsünde eğilir gibi
  { const X = dik ? 700 : 724, Y = 640, q = 254, el = t > 4.6; person(ctx, X, Y, q, { act: "stand", t, dir: -1, look: 1, robe: "#8c4a1e", trim: "#e0bc62", inner: "#e8dcc0", beard: "#2a1a10", rank: "aga", seed: 3, expr: el ? "sogukkanli" : "endiseli", armTo: el ? [0.02, -0.665] : [0.035, -0.5], frontPose: el ? "open" : undefined, backTo: [-0.03, -0.495] }); for (let i = 0; i < 26; i++) kut(ctx, "rgba(214,192,150,.4)", X - 34 + rs(i * 3) * 66, Y - q * (0.02 + rs(i * 7) * 0.5), 2.2, 1.4); }
}
function aralikUst(c, st) {
  const { ctx, t } = c, [L, R] = KANAT(c.o.bicim), K = 4.4; for (const [x, y, h] of MUMLAR) M.mum(ctx, x, y - h + 2, 9.5, t + x);
  // kanatlar: koridordaki kapının ta kendisi, çok yakından; oda ışığı yalnız kenarlarına vurur
  ctx.save(); ctx.beginPath(); ctx.rect(-2400, -2400, 2400 + L, 5200); ctx.rect(R, -2400, 3000, 5200); ctx.clip(); kut(ctx, "#140a0a", -2400, -2400, 6000, 5200);
  for (const [x, k, ad] of [[L, 0, "sol"], [R, 1, "sag"]]) { ctx.save(); ctx.beginPath(); ctx.rect(k ? R : L - 412, -700, 412, 1700); ctx.clip(); ctx.translate(k ? R : L - 412, -140); M.sabit(ctx, "gecearalik|" + ad, 412, 1180, g => { g.translate(k ? 0 : 412, 0); g.scale(K, K); g.translate(-600, -262); babaKapisi(g, 0); }); ctx.restore(); kut(ctx, k ? M.yatay(ctx, x, x + 320, "rgba(24,10,8,.5)", "rgba(8,5,12,.93)") : M.yatay(ctx, x - 320, x, "rgba(8,5,12,.93)", "rgba(24,10,8,.5)"), k ? x : x - 1500, -2400, 1500, 5200); }
  ctx.restore();
  for (const [x, d] of [[L, -1], [R, 1]]) { kut(ctx, "#1c0e08", d > 0 ? x : x - 13, -2400, 13, 5200); kut(ctx, "rgba(255,186,98,.62)", d > 0 ? x : x - 5, -2400, 5, 5200); kut(ctx, d > 0 ? M.yatay(ctx, x, x + 90, "rgba(255,160,70,.2)", "rgba(255,160,70,0)") : M.yatay(ctx, x - 90, x, "rgba(255,160,70,0)", "rgba(255,160,70,.2)"), d > 0 ? x : x - 90, -2400, 90, 5200); }
  bakanSen(ctx, L + (c.o.bicim === "dik" ? 26 : 8), 548 + Math.sin(t * 1.3) * 1.4, 580, st.giyik);
}
// aralıktan bakan sen, arkadan: gövden karanlık, yalnız odaya bakan kenarın aydınlık. (x, y) başının ortası
function bakanSen(ctx, x, y, s, giyik) {
  const sen = giyik ? { ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined } : gecelik(), kisi = g => person(g, 0, s * 0.905, s, { ...sen, act: "stand", t: 0, dir: 1, look: 1, arka: true, kal: true, sade: true });
  dongu(ctx, `gecebakan|${sen.robe}|${sen.hat}|${sen.hatColor}|${sen.plume || ""}`, 1, 0, x, y, [s * 0.3, s * 0.24, s * 0.3, s * 0.36], c => {
    const q = document.createElement("canvas"); q.width = c.canvas.width; q.height = c.canvas.height; const g = q.getContext("2d"), k = c.getTransform().a; g.setTransform(c.getTransform()); kisi(g); g.globalCompositeOperation = "source-atop"; kut(g, "rgba(14,8,18,.7)", -s, -s, s * 2, s * 2); kut(g, M.yatay(g, -s * 0.12, s * 0.16, "rgba(255,170,84,0)", "rgba(255,170,84,.2)"), -s, -s, s * 2, s * 2);
    kisi(c); c.globalCompositeOperation = "source-atop"; kut(c, dusey(c, -s * 0.2, s * 0.2, "#ffd590", "#d08a46"), -s, -s, s * 2, s * 2); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q, -s * 0.0058 * k, s * 0.0028 * k);
  });
}
addFlat("gecearalik", c => { const { ctx } = c; kut(ctx, "#1a1c3a", 0, 0, 1200, 800); M.sabit(ctx, "divanodasi|0", 1200, 800, g => divanDur(g, "yaz", 0)); aralikFilm(c); }, 0.5, true);
export const ARALIK = {
  S: [-2000, -2000, 3200, 2400], zemin: "20,10,10", R: b => b === "dik" ? [452, 236, 754, 560] : [420, 286, 796, 562],
  ciz: (ctx, w, h, t, kam, st) => drawFlat(ctx, w, h, GECE, "gecearalik", { t, kam, bicim: bicim(w, h), st: st || {}, noTalk: 1, film: 1, ust: c => aralikUst(c, st || {}) }),
};

// ============================================================ sabah: kapı açık, taşlarda nal izleri kapıya gidiyor; mangal sönmüş. Sorduğunda muhafızlar susuyor
function izler(ctx) {   // [X, Z] metre: beş atın izi ortadan kapıya, oradan yola
  for (let a = 0; a < 5; a++) for (let i = 0; i < 15; i++) { const Z = 9.4 + i * 0.78 + rs(a * 31 + i) * 0.3, X = (a - 2) * (0.62 - Math.min(0.3, i * 0.022)) + (i % 2 ? 0.13 : -0.13) + (rs(a * 17 + i * 3) - 0.5) * 0.24; if (Z > 15.3 && Z < 16.9) continue; const [x, y] = AV.P(X, 0, Z), k = AV.m(Z) * 0.085; ctx.strokeStyle = Z > 16 ? "rgba(84,58,32,.5)" : `rgba(84,56,30,${0.62 - i * 0.016})`; ctx.lineWidth = k * 0.42; ctx.lineCap = "round"; ctx.beginPath(); ctx.ellipse(x, y, k, k * 0.42, 0, -0.15 * Math.PI, 1.15 * Math.PI); ctx.stroke(); }
}
function sabahFilm(c) {
  const { ctx, t } = c, boy = y => (y - 476) * 0.771; izler(ctx);
  { const [x, y, k] = ates(ctx, 0, 3.62, 12.5); oval(ctx, "#5a524c", x, y + k * 0.02, k * 0.46, k * 0.085); for (let i = 0; i < 9; i++) oval(ctx, ["#8a827a", "#3a322e", "#a8a098"][i % 3], x + (rs(i * 3) - 0.5) * k * 0.76, y + k * 0.02 + (rs(i * 5) - 0.5) * k * 0.09, k * 0.07, k * 0.028); M.buhar(ctx, x, y, k * 0.9, t, "ak", 0.5, 6); }
  const nob = (x, y, d, o) => { const s = boy(y), e = x + d * s * 0.24; person(ctx, x, y, s, { act: "stand", t: t + x, dir: d, robe: "#24406e", hat: "bork", sash: "#c9a24a", plume: "#f4efe4", sade: true, armTo: [0.24, -0.62], ...o }); cizgi(ctx, "#5a3a20", s * 0.022, [e, y - 1], [e, y - s * 1.2]); cokgen(ctx, "#dfe4ea", [[e, y - s * 1.38], [e - s * 0.034, y - s * 1.2], [e + s * 0.034, y - s * 1.2]]); };
  nob(792, 662, 1, { beard: "#5a3a20", seed: 9, look: 1, expr: "sogukkanli" }); nob(690, 700, -1, { beard: "#2a1a10", seed: 3, expr: "uyku" });
  person(ctx, 440, 752, boy(752), { ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined, act: "stand", t, dir: 1, look: 1, ...(c.o.st && c.o.st.sir ? { expr: "dusunceli", armTo: [0.03, -0.565], backTo: [-0.035, -0.555] } : { expr: "endiseli", armTo: [0.27, -0.6], frontPose: "open", backTo: [-0.09, -0.5] }) });
}
export const SABAH = {
  S: [-400, -300, 1600, 1060], zemin: "58,46,58", R: b => b === "dik" ? [330, 40, 850, 780] : b === "yan" ? [300, 90, 860, 786] : [240, 62, 960, 770],
  ciz: (ctx, w, h, t, kam, st) => drawFlat(ctx, w, h, SAFAK, "avlu", { t, kam, kapi: 1, noTalk: 1, gok: c => sky(c.ctx, c.m, -420, -320, 2040, 790, t), film: sabahFilm, st }),
};
