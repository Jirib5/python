// Has Oda'nın anları (2.13.0): taht odasında saate, mevsime ve devletin hâline göre kendiliğinden olan on iki küçük olay.
//  Ekranı kesmez, karar istemez: görürsen dokunursun, küçük bir şey olur. Görülenler g.court.anl'da birikir; hepsi bitince şan gelir.
import { _t } from "./i18n.js";
import { azHareket, k01, cik, yumusak, has as rnd } from "./canli.js";
import { oval, cizgi, yol, sacil, isik, nota } from "./dokun.js";
import { person } from "./life.js";
import { ageOf } from "./harem.js";
import { courtFx as fx, grow, alivePashas, whoName, scaledCost } from "./court.js";
import { sound } from "./audio.js";
import { cal } from "./seslendir.js";
import { DOKU, OLAY } from "./doku.js";
import { esc, clamp } from "./util.js";

const TAU = Math.PI * 2, YR = 676;   // odanın ön şeridi
const A = { g: null, M: null, son: 0, ilk: 0, soz: null, id: "" };
export const anDefter = g => g.court.anl || (g.court.anl = {});
const huzur = (g, v) => { const H = g.court.harem; if (H && H.huzur != null) H.huzur = clamp(H.huzur + v, 0, 100); };
const nizam = (g, v) => { g.court.nizam = clamp((g.court.nizam || 0) + v, 0, 100); };
const altin = (g, v) => { const n = scaledCost(g, v); g.c.osm.gold += n; return n; };
const cocuk = g => { const H = g.court.harem; return H && (H.kids || []).find(k => k.alive && ageOf(g, k) >= 3 && ageOf(g, k) <= 11); };
const gir = (u, x0, x1, sn) => x0 + (x1 - x0) * yumusak(u / sn);
// ---------- küçük çizimler
function kediCiz(c, x, y, t, yur, bak = 1) {
  const r = "#d98a3e", k = "#a85f22"; c.save(); c.translate(x, y); c.scale(bak * 1.35, 1.35);
  oval(c, "rgba(0,0,0,.25)", 0, 2, 24, 4);
  if (yur) {
    for (let i = 0; i < 4; i++) { const a = Math.sin(t * 11 + i * 1.7) * 6; cizgi(c, i % 2 ? r : k, 5, [[-14 + i * 9, -14], [-14 + i * 9 + a, 0]]); }
    oval(c, r, 0, -18, 21, 9); cizgi(c, r, 5, [[-19, -20], [-30, -30], [-28 + Math.sin(t * 3) * 3, -42]]);
    oval(c, r, 20, -27, 9, 8); yol(c, r, [[14, -31], [15, -41], [21, -34]]); yol(c, r, [[20, -34], [26, -41], [27, -31]]); oval(c, "#1a1008", 24, -28, 1.4, 1.8); oval(c, "#f2c9a0", 27, -24, 3, 2.4);
  } else {
    cizgi(c, r, 6, [[-12, -4], [-24, -2], [-30, -10 + Math.sin(t * 2.4) * 5]]); oval(c, r, 0, -13, 13, 15); oval(c, "#f4dcc0", 5, -11, 6, 10);
    cizgi(c, r, 5, [[6, -8], [7, 0]]); oval(c, r, 5, -33, 11, 10); yol(c, r, [[-4, -38], [-4, -50], [4, -42]]); yol(c, r, [[6, -42], [14, -50], [14, -37]]);
    const kap = Math.sin(t * 1.1) > 0.93; oval(c, kap ? k : "#2f6a3a", 2, -34, 2, kap ? 0.6 : 2.6); oval(c, kap ? k : "#2f6a3a", 10, -34, 2, kap ? 0.6 : 2.6); oval(c, "#8a3a2a", 6, -30, 1.6, 1.2);
    for (const d of [-1, 1]) cizgi(c, "rgba(255,240,220,.7)", 0.7, [[6 + d * 4, -29], [6 + d * 15, -30 + Math.sin(t) * 0.8]]);
  }
  for (let i = 0; i < 3; i++) cizgi(c, k, 2.2, [[-9 + i * 7, -25 + (yur ? 0 : 3)], [-8 + i * 7, -17]]); c.restore();
}
function kusCiz(c, x, y, s, t, uc, renk = "#c9ccd4", kon = 1) {
  c.save(); c.translate(x, y); c.scale(kon * s, s);
  oval(c, renk, 0, -9, 13, 7.5, -0.25); yol(c, renk, [[-10, -9], [-24, -3], [-10, -4]]); oval(c, "#7a9a8a", 11, -17, 5.5, 5.2); yol(c, "#e0a04a", [[16, -18], [22, -16], [16, -15]]); oval(c, "#1a1008", 12.5, -18, 1.1, 1.1);
  if (uc) { const k = Math.sin(t * 17) * 17; yol(c, "#a8adb8", [[-6, -11], [6, -11], [-3, -11 - k - 5]]); } else { oval(c, "#a8adb8", -2, -9, 9, 5, -0.2); cizgi(c, "#c0563a", 1.6, [[-1, -2], [-1, 3]]); cizgi(c, "#c0563a", 1.6, [[4, -2], [4, 3]]); }
  c.restore();
}
function kagitCiz(c, x, y, a, muhur = 1) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = "#f6ecd2"; c.fillRect(-17, -11, 34, 22); c.strokeStyle = "#c9b489"; c.lineWidth = 1; c.strokeRect(-17, -11, 34, 22); for (let i = 0; i < 3; i++) cizgi(c, "#8a7352", 1.4, [[-12, -5 + i * 5], [i === 2 ? 0 : 11, -5 + i * 5]]); if (muhur) oval(c, "#a8262c", 9, 5, 4, 4); c.restore(); }
const parla = (c, x, y, t, r = 44) => { const g = c.createRadialGradient(x, y, 2, x, y, r), a = 0.34 + 0.16 * Math.sin(t * 3.2); g.addColorStop(0, `rgba(255,226,140,${a})`); g.addColorStop(1, "rgba(255,226,140,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
// ---------- anlar: ad, ne zaman, kaç saniye, nerede, çizim, dokununca. dok true dönerse bitti
const gece = dk => dk >= 1170 || dk < 330, gunduz = dk => dk >= 400 && dk < 1080, her = () => true;
const L = {
  kedi: { n: () => _t("Tahtın kedisi"), ip: () => _t("Gündüz, kapı açıkken"), sa: gunduz, sn: 15,
    yer: M => [M.u < 3.2 ? gir(M.u, 60, 330, 3.2) : 330, YR - 26, 60], ses: "kedi",
    ciz(c, t, M) { const y = M.u < 3.2, x = gir(M.u, 60, 330, 3.2); if (M.b != null) { const v = t - M.b, q = cik(v / 0.7), X = 330 + 128 * q, Y = YR - 140 * q - Math.sin(Math.PI * k01(v / 0.7)) * 50; kediCiz(c, X, Y, t, v < 0.6); for (let i = 0; i < 4; i++) { const w = v - 0.6 - i * 0.25; if (w > 0 && w < 1.5) { c.globalAlpha = 1 - w / 1.5; kalp(c, X + (i - 1.5) * 18, Y - 70 - w * 50, 8); c.globalAlpha = 1; } } } else kediCiz(c, x, YR, t, y); },
    dok: g => { huzur(g, 1.5); grow(g, "sabir", 0.2); return _t("Kedi kucağına kuruldu. Huzur +1"); } },
  guvercin: { n: () => _t("Haberci güvercin"), ip: () => _t("Sabah, pencerede"), sa: dk => dk >= 360 && dk < 720, sn: 15, ses: "guvercin",
    yer: () => [262, 196, 70],
    ciz(c, t, M) { const v = M.b != null ? t - M.b : -1, k = v < 0 ? cik(M.u / 1.4) : 1; if (v < 0) { parla(c, 262, 190, t, 50); kusCiz(c, 150 + 112 * k, 120 + 84 * k, 1.7, t, M.u < 1.4); if (M.u > 1.4) kagitCiz(c, 258, 210, 0.1, 1); } else { kusCiz(c, 262 - v * 170, 204 - v * 120, 1.7, t, true); const q = k01(v / 1.1); kagitCiz(c, 262 + 150 * q, 210 + 250 * yumusak(q) + Math.sin(q * 9) * 16, Math.sin(v * 5) * 0.4); } },
    dok: g => _t`Mısır'dan pusula: surre yolda. Altın +${altin(g, 3)}` },
  cocuk: { n: () => _t("Odaya kaçan çocuk"), ip: () => _t("Gündüz, haremde çocuk varken"), sa: gunduz, ok: g => !!cocuk(g), sn: 12, ses: "kos",
    yer: M => [M.x, YR - 40, 72],
    ciz(c, t, M) { const p = (M.u * 0.16) % 1, d = p < 0.5 ? 1 : -1; M.x = M.b != null ? M.x : 180 + 640 * (p < 0.5 ? p * 2 : 2 - p * 2); const v = M.b != null ? t - M.b : 0, y = YR - (M.b != null ? Math.abs(Math.sin(v * 7)) * 22 * k01(2 - v) : 0); person(c, M.x, y, 104, { t, dir: d, act: M.b != null ? "stand" : "walk", robe: "#3f7a8a", inner: "#f0e2c0", hat: "takke", sash: "#c9a24a", beard: null, seed: 4, cocuk: true }); if (M.b == null) { const bx = M.x + d * 46, by = YR - 12 - Math.abs(Math.sin(t * 6)) * 26; oval(c, "#b8302c", bx, by, 9, 9); cizgi(c, "#f0d9a0", 2, [[bx - 8, by], [bx + 8, by]]); } else { sacil(c, M.x, y - 60, v, 18, 110, ["#ffd25a", "#e86a8a", "#8fd0e8"], 110); } },
    dok: (g, M) => { huzur(g, 2); const k = cocuk(g); return k ? _t`${k.name} gülerek boynuna atladı. Huzur +2` : _t("Çocuk gülerek boynuna atladı. Huzur +2"); } },
  serbet: { n: () => _t("Demirhindi şerbeti"), ip: () => _t("Öğleden sonra"), sa: dk => dk >= 700 && dk < 1080, sn: 15, ses: "tabak",
    yer: M => [gir(M.u, 960, 690, 2.4), YR - 90, 80],
    ciz(c, t, M) { const x = gir(M.u, 960, 690, 2.4), yur = M.u < 2.4, v = M.b != null ? t - M.b : -1; person(c, x, YR, 178, { t, dir: -1, act: yur ? "walk" : v > 0 && v < 0.8 ? "bend" : "stand", robe: "#2f6a72", inner: "#efe2c0", hat: "takke", sash: "#e3b54a", beard: null, seed: 9, armTo: [0.42, -0.42] }); const tx = x - 58, ty = YR - 92; oval(c, "#c9a24a", tx, ty, 32, 7); oval(c, "#f0d480", tx, ty - 2, 28, 5); const s = v < 0 ? 1 : 1 - k01(v / 1); c.fillStyle = "rgba(230,244,250,.75)"; c.fillRect(tx - 9, ty - 34, 18, 30); c.fillStyle = "#a8322c"; c.fillRect(tx - 7, ty - 5 - 24 * s, 14, 24 * s); if (v < 0 && !yur) parla(c, tx, ty - 18, t, 46); },
    dok: g => { grow(g, "dayaniklilik", 0.3); return _t("Buz gibi! İçin ferahladı. Dayanıklılık arttı"); } },
  mum: { n: () => _t("Sönen mumlar"), ip: () => _t("Akşam, rüzgâr esince"), sa: dk => dk >= 1080 && dk < 1320, sn: 18, ses: "yel", adet: 3,
    yer: M => { const i = [0, 1, 2].find(i => !(M.y || [])[i]); return [[330, 500, 670][i ?? 2], YR - 96, 0]; },
    vur: (M, x, y) => { M.y = M.y || []; const i = [330, 500, 670].findIndex((X, i) => !M.y[i] && Math.abs(X - x) < 62 && y > YR - 190); if (i < 0) return 0; M.y[i] = 1; return M.y.filter(Boolean).length >= 3 ? 2 : 1; },
    ciz(c, t, M) { [330, 500, 670].forEach((x, i) => { const on = (M.y || [])[i], g = k01(M.u / 0.6); c.globalAlpha = g; c.fillStyle = "#b8903c"; c.fillRect(x - 4, YR - 62, 8, 60); oval(c, "#d9b25a", x, YR - 2, 20, 5); oval(c, "#d9b25a", x, YR - 62, 13, 4); c.fillStyle = "#f4ead0"; c.fillRect(x - 6, YR - 96, 12, 34); if (on) { isik(c, x, YR - 108, 0.6, 84); oval(c, "#ffb43c", x, YR - 108 - Math.sin(t * 9 + i) * 1.5, 6, 13); oval(c, "#fff2c0", x, YR - 104, 3, 7); } else { cizgi(c, "#3a2a1a", 2, [[x, YR - 96], [x + 2, YR - 103]]); for (let k = 0; k < 3; k++) { const v = (t * 0.5 + k / 3 + i * 0.2) % 1; oval(c, `rgba(210,205,196,${0.4 * (1 - v)})`, x + Math.sin(v * 7 + i) * 7, YR - 106 - v * 52, 4 + v * 8, 4 + v * 6); } parla(c, x, YR - 98, t + i, 34); } c.globalAlpha = 1; }); },
    dok: g => { nizam(g, 1); return _t("Oda yeniden aydınlandı. Nizam +1"); } },
  sikke: { n: () => _t("Yuvarlanan sikke"), ip: () => _t("Hazine doluyken"), sa: her, ok: g => g.c.osm.gold > 600, sn: 9, ses: "coin",
    yer: M => [M.x || 700, YR - 14, 74],
    ciz(c, t, M) { if (M.b == null) M.x = 760 - 560 * k01(M.u / 8); const v = M.b != null ? t - M.b : -1, y = YR - 15 - (v > 0 ? Math.sin(Math.PI * k01(v / 1)) * 150 : 0), w = Math.abs(Math.cos(v > 0 ? v * 14 : 0)); if (v < 0) parla(c, M.x, y, t, 40); c.save(); c.translate(M.x, y); c.rotate(v < 0 ? -M.x / 15 : 0); c.scale(Math.max(0.1, w), 1); oval(c, "#a8741c", 0, 0, 16, 16); oval(c, "#f2c14e", 0, 0, 14, 14); cizgi(c, "#a8741c", 2, [[-6, 4], [-2, -6], [2, 5], [7, -5]]); c.restore(); if (v > 0) sacil(c, M.x, YR - 40, v, 10, 80, ["#ffd25a", "#fff2b8"], 100); },
    dok: g => _t`Yakaladın! Altın +${altin(g, 2)}` },
  kagit: { n: () => _t("Uçuşan evrak"), ip: () => _t("Güz ya da kış, pencere açılınca"), sa: her, ok: g => g.m >= 8 || g.m < 3, sn: 16, ses: "page", adet: 5,
    vur: (M, x, y) => { M.y = M.y || []; const P = kagitYer(M); let en = -1, u = 60; P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (!M.y[i] && d < u) { u = d; en = i; } }); if (en < 0) return 0; M.y[en] = 1; return M.y.filter(Boolean).length >= 5 ? 2 : 1; },
    yer: () => [500, 400, 0],
    ciz(c, t, M) { kagitYer(M).forEach(([x, y, a], i) => { if ((M.y || [])[i]) return; parla(c, x, y, t + i, 32); kagitCiz(c, x, y, a, i % 2); }); const n = (M.y || []).filter(Boolean).length; for (let i = 0; i < n; i++) kagitCiz(c, 500, YR - 6 - i * 5, (i % 3 - 1) * 0.07, 0); for (let i = 0; i < 4; i++) { const v = (M.u * 0.5 + i / 4) % 1; cizgi(c, `rgba(255,255,255,${0.22 * Math.sin(v * Math.PI)})`, 2, [[260 + v * 520, 240 + i * 70 + Math.sin(v * 6) * 20], [330 + v * 520, 236 + i * 70 + Math.sin(v * 6 + 1) * 20]]); } },
    dok: g => { nizam(g, 1); g.court.rusvet = clamp((g.court.rusvet || 0) - 1, 0, 100); return _t("Evrak tamam, tek yaprak eksilmedi. Nizam +1"); } },
  serce: { n: () => _t("İçeri giren serçe"), ip: () => _t("Bahar ya da yaz"), sa: gunduz, ok: g => g.m >= 3 && g.m < 9, sn: 16, ses: "ispinoz", adet: 3,
    yer: M => [...serceYer(M), 66],
    vur: (M, x, y) => { const [a, b] = serceYer(M); if (Math.hypot(a - x, b - y) > 74) return 0; M.k = (M.k || 0) + 1; M.kt = M.u; return M.k >= 3 ? 2 : 1; },
    ciz(c, t, M) { const v = M.b != null ? t - M.b : -1, [x, y] = v > 0 ? [mix(SR[2][0], 262, k01(v / 0.9)), mix(SR[2][1], 170, k01(v / 0.9))] : serceYer(M); if (v < 0) parla(c, x, y - 8, t, 38); if (v < 1.1) kusCiz(c, x, y, 1.05 * (v > 0 ? 1 - 0.5 * k01(v) : 1), t, v > 0 || M.u - (M.kt ?? -9) < 0.7 || M.u < 1, "#a8743c", v > 0 ? -1 : 1); if (v < 0 && M.u > 0.8) nota(c, x + 18, y - 26, (M.u * 1.1) % 2, 2); },
    dok: g => { fx.pres(g, 1); return _t("Serçe pencereyi buldu. Şan +1"); } },
  ney: { n: () => _t("Köşedeki neyzen"), ip: () => _t("Gece yarısına doğru"), sa: dk => dk >= 1140, sn: 20, ses: "", adet: 5,
    yer: () => [820, YR - 60, 0],
    vur: (M, x, y) => { const P = neyNota(M); M.y = M.y || {}; let en = null, u = 62; for (const p of P) { const d = Math.hypot(p.x - x, p.y - y); if (!M.y[p.i] && d < u) { u = d; en = p; } } if (!en) return 0; M.y[en.i] = M.u; return Object.keys(M.y).length >= 5 ? 2 : 1; },
    ciz(c, t, M) { c.globalAlpha = k01(M.u / 0.8); person(c, 832, YR, 168, { t, dir: -1, act: "stand", robe: "#4a5a7a", inner: "#efe2c0", hat: "kulah", sash: "#8a6a3a", beard: "#b8b0a0", seed: 12, armTo: [0.2, -0.62] }); cizgi(c, "#d9b878", 5, [[812, YR - 138], [752, YR - 92]]); c.globalAlpha = 1; for (const p of neyNota(M)) { const b = (M.y || {})[p.i]; if (b != null) { const v = M.u - b; if (v < 0.7) { isik(c, p.x, p.y, v + 0.2, 50); } continue; } parla(c, p.x, p.y, t + p.i, 34); oval(c, "#ffe6a8", p.x - 4, p.y + 8, 9, 7, -0.4); cizgi(c, "#ffe6a8", 3.4, [[p.x + 4, p.y + 6], [p.x + 4, p.y - 20], [p.x + 15, p.y - 13]]); } },
    vurSes: M => { const n = Object.keys(M.y || {}).length; cal("chime", { v: 0.55, hiz: [1, 1.125, 1.19, 1.335, 1.5][Math.min(4, n - 1)], oyn: 0 }); },
    dok: g => { grow(g, "zeka", 0.3); huzur(g, 1); return _t("Ezgi tamamlandı. Zekâ arttı"); } },
  golge: { n: () => _t("Perdedeki gölge"), ip: () => _t("Gece, herkes çekilince"), sa: gece, sn: 13, ses: "gicirti",
    yer: () => [850, 430, 92],
    ciz(c, t, M) { const v = M.b != null ? t - M.b : -1, k = k01((M.u - 0.6) / 2.4), x = 908 - 58 * k + Math.sin(t * 0.9) * 4; { const g = c.createRadialGradient(850, 430, 30, 850, 430, 230), q = k01(M.u) * (v < 0 ? 1 : k01(1 - v * 2)); g.addColorStop(0, `rgba(6,4,14,${0.62 * q})`); g.addColorStop(0.55, `rgba(6,4,14,${0.4 * q})`); g.addColorStop(1, "rgba(6,4,14,0)"); c.fillStyle = g; c.fillRect(620, 200, 460, 460); } if (v < 0) { c.globalAlpha = 0.9 * k; govde(c, x, 520, "#08060c"); if (M.u > 2.4 && Math.sin(t * 2.1) > -0.7) { oval(c, "#ffdf80", x - 9, 520 - 151, 3, 2.2); oval(c, "#ffdf80", x + 2, 520 - 151, 3, 2.2); } cizgi(c, "#c8d4e0", 3, [[x - 26, 455], [x - 40, 432]]); c.globalAlpha = 1; } else { isik(c, 850, 420, Math.min(0.9, v + 0.2), 190); const q = cik(v / 0.9); c.globalAlpha = 1 - k01(v - 1); govde(c, x + 90 * q, 520, "#2a1a20"); c.globalAlpha = 1; person(c, mix(660, 756, q), 560, 176, { t, dir: 1, act: "walk", robe: "#a8262c", hat: "bork", sash: "#e3b54a", beard: "#2a1a10", seed: 3 }); } },
    dok: g => { g.court.plot = clamp((g.court.plot || 0) - 4, 0, 100); return _t("Muhafız gölgeyi kovaladı. Tertip −4"); } },
  damla: { n: () => _t("Damlayan kubbe"), ip: () => _t("Kış ya da bahar, yağmurda"), sa: her, ok: g => g.m >= 10 || g.m < 5, sn: 15, ses: "damla",
    yer: () => [690, 640, 90],
    ciz(c, t, M) { const v = M.b != null ? t - M.b : -1, p = (t * 0.8) % 1, tas = v > 0 ? cik(v / 0.6) : 0, X = 690; oval(c, "rgba(140,170,190,.4)", X, YR - 6, 40 + 4 * Math.sin(t), 9); if (p < 0.75) { const y = 60 + (YR - 90 * tas - 70) * Math.pow(p / 0.75, 2); oval(c, "#a8d8ea", X, y, 4, 7); } else for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.2 + i * 0.15), r = (p - 0.75) * 90; oval(c, "#cfeaf4", X + Math.cos(a) * r, YR - 10 - 30 * tas + Math.sin(a) * r, 2.6, 2.6); } if (v < 0) parla(c, X, YR - 14, t, 52); const bx = mix(900, X, tas); if (v >= 0) { c.fillStyle = "#b87a34"; c.beginPath(); c.moveTo(bx - 40, YR - 38); c.quadraticCurveTo(bx - 32, YR, bx, YR); c.quadraticCurveTo(bx + 32, YR, bx + 40, YR - 38); c.closePath(); c.fill(); oval(c, "#e0a85a", bx, YR - 38, 40, 9); oval(c, "#6aa8c0", bx, YR - 37, 34, 6.5); } },
    dok: g => { nizam(g, 0.5); g.court.damla = (g.court.damla || 0) + 1; return _t("Tası altına sürdün. Tın, tın, tın!"); } },
  mektup: { n: () => _t("Kapı altından mektup"), ip: () => _t("Gece ya da şafakta"), sa: dk => gece(dk) || dk < 480, sn: 14, ses: "page",
    yer: M => [gir(M.u, 90, 210, 1.2), YR - 8, 74],
    ciz(c, t, M) { const v = M.b != null ? t - M.b : -1, x = gir(M.u, 90, 210, 1.2), q = v > 0 ? cik(v / 0.6) : 0; if (v < 0) parla(c, x, YR - 6, t, 46); c.save(); c.translate(x + 60 * q, YR - 6 - 150 * q); c.scale(1.15 + 1.1 * q, 1.15 + 1.1 * q); kagitCiz(c, 0, 0, v < 0 ? -0.12 : -0.04, 1); if (v < 0.3) yol(c, "#e2d3ac", [[-17, -11], [0, 2], [17, -11]]); c.restore(); },
    dok: g => { const P = alivePashas(g), k = P.sort((a, b) => g.court.p[a].sad - g.court.p[b].sad)[0]; return k && g.court.p[k].sad < 45 ? _t`İmzasız: "Gözün ${whoName(g, k)} üstünde olsun."` : _t("İmzasız: \"Divanda sana kötü bakan yok.\""); } },
};
const SR = [[640, 196], [392, 200], [604, 210]], mix = (a, b, k) => a + (b - a) * yumusak(k);
const kalp = (c, x, y, r) => { c.fillStyle = "#e8566a"; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.2, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.6, y - r * 0.2, x, y + r); c.fill(); };
function govde(c, x, y, r) { oval(c, r, x - 3, y - 148, 17, 19); yol(c, r, [[x - 22, y - 150], [x - 4, y - 178], [x + 16, y - 150]]); c.fillStyle = r; c.beginPath(); c.moveTo(x - 20, y - 132); c.quadraticCurveTo(x - 42, y - 80, x - 34, y); c.lineTo(x + 34, y); c.quadraticCurveTo(x + 36, y - 80, x + 14, y - 132); c.closePath(); c.fill(); }
const kagitYer = M => [0, 1, 2, 3, 4].map(i => { const u = M.u; return [230 + rnd(i + 3) * 540 + Math.sin(u * 0.8 + i * 2) * 60, 330 + rnd(i + 9) * 230 + Math.sin(u * 1.3 + i) * 46, Math.sin(u * 1.7 + i * 1.3) * 0.7]; });
const serceYer = M => { const k = M.k || 0, a = SR[Math.max(0, k - 1)], b = SR[k] || SR[2], u = k ? k01((M.u - M.kt) / 0.7) : 1; return [mix(a[0], b[0], u), mix(a[1], b[1], u) - Math.sin(Math.PI * u) * (k ? 50 : 0)]; };
const neyNota = M => { const P = []; for (let i = 0; i < 9; i++) { const v = M.u - 1.2 - i * 1.5; if (v < 0 || v > 6) continue; P.push({ i, x: 740 - v * 74 - rnd(i) * 40, y: YR - 120 - v * 36 + Math.sin(v * 2 + i) * 26 }); } return P; };
export const anOdul = g => scaledCost(g, 30);
export const AN = L, AN_SAY = Object.keys(L).length;
export const anSay = g => Object.keys(anDefter(g)).filter(k => L[k]).length;

function sec(g, dk) {
  const D = anDefter(g), K = Object.keys(L).filter(k => k !== A.id && L[k].sa(dk) && (!L[k].ok || L[k].ok(g))); if (!K.length) return null;
  const y = K.filter(k => !D[k]), H = y.length && (Math.random() < 0.8 || !D[A.id]) ? y : K; return H[Math.floor(Math.random() * H.length)];
}
export function anBasla(g, id, t) { A.g = g; A.id = id; A.M = { id, t0: t, u: 0, b: null }; const s = L[id].ses; if (s) (DOKU[s] || OLAY[s]) ? cal(s, { v: 0.7 }) : sound(s); }
// Odanın tasarım koordinatında çizilir (tahtsahne.js). akis: saat işliyor mu
export function anCiz(c, t, g, dk, akis, yazi, fs) {
  if (A.g !== g) { A.g = g; A.M = null; A.soz = null; A.son = t - 14; }
  if (t < A.son - 60 || t - A.gor > 3) { A.M = null; A.son = t - 14; } A.gor = t;   // sayfaya yeni dönüldü: biraz sonra bir şey olur
  if (!A.M && akis && !azHareket() && t - A.son > (anSay(g) < AN_SAY ? 22 : 45)) { A.son = t; const id = sec(g, dk); if (id) anBasla(g, id, t); }
  const M = A.M;
  if (M) {
    const D = L[M.id]; M.u = t - M.t0; const bitis = M.b != null ? t - M.b > 2.4 : M.u > D.sn;
    if (bitis) { A.M = null; A.son = t; } else { const a = M.b != null ? k01((2.4 - (t - M.b)) * 3) : k01((D.sn - M.u) * 1.6); c.save(); if (a < 1) c.globalAlpha = a; if (a === 1 || M.b == null) D.ciz(c, t, M); else { c.globalAlpha = 1; D.ciz(c, t, M); } c.restore(); }
  }
  if (A.soz) { const v = t - A.soz.t; if (v > 3.2 || v < 0) A.soz = null; else { c.globalAlpha = k01(v * 5) * k01((3.2 - v) * 2); const m = satirla(c, A.soz.m, fs * 1.2, 720); m.forEach((s, i) => yazi(c, s, 500, 232 - 10 * cik(v) + i * fs * 1.5, fs * 1.2, "#ffe9a8")); c.globalAlpha = 1; } }
}
const satirla = (c, m, fs, en) => { c.font = `600 ${fs}px Spectral, Georgia, serif`; const K = m.split(" "), S = [""]; for (const k of K) { const y = S[S.length - 1] ? S[S.length - 1] + " " + k : k; if (c.measureText(y).width > en && S[S.length - 1]) S.push(k); else S[S.length - 1] = y; } return S; };
// dokunuş: an yakaladıysa true. bitti(ilk mi): hepsi tamamlandıysa çağıran kutlar
export function anTut(g, x, y, t, bitti) {
  const M = A.M; if (!M || M.b != null) return false; const D = L[M.id];
  if (D.vur) { const r = D.vur(M, x, y); if (!r) return false; if (D.vurSes) D.vurSes(M); else sound("tik"); if (r < 2) return true; }
  else { const [X, Y, R] = D.yer(M); if (Math.hypot(X - x, (Y - y) * 0.8) > R) return false; }
  M.b = t; const S = anDefter(g), ilk = !S[M.id]; S[M.id] = (S[M.id] || 0) + 1; A.soz = { m: D.dok(g, M), t }; sound(M.id === "golge" ? "kilit" : "chime");
  const hep = ilk && anSay(g) === AN_SAY; if (hep) { fx.pres(g, 8); altin(g, 30); } if (bitti) bitti(ilk, hep); return true;
}
// çok dokunuşlu an sürerken ıskalanan dokunuş odadaki eşyayı açmaz; an biter bitmez gelen fazladan dokunuş da
export const anYut = t => { const M = A.M; return !!M && (M.b == null ? !!L[M.id].vur : t - M.b < 0.7); };
export const anUstu = (x, y) => { const M = A.M; if (!M || M.b != null) return false; const D = L[M.id]; if (D.vur) return true; const [X, Y, R] = D.yer(M); return Math.hypot(X - x, (Y - y) * 0.8) <= R; };
// defter: görülen anlar resmiyle, görülmeyenler ne zaman çıkacağının ipucuyla
export function anlarHtml(g) {
  const D = anDefter(g);
  return `<div class="an-g">${Object.entries(L).map(([k, a]) => `<div class="an-k${D[k] ? "" : " yok"}"><canvas data-an="${k}" aria-hidden="true"></canvas><b>${D[k] ? esc(a.n()) : "?"}</b><small>${D[k] ? (D[k] > 1 ? "×" + D[k] : "✓") : esc(a.ip())}</small></div>`).join("")}</div>`;
}
const KARE = { kedi: [330, 630, 6, 150], guvercin: [262, 196, 4, 150], cocuk: [0, 620, 1, 170], serbet: [650, 590, 4, 200], mum: [500, 600, 2, 200], sikke: [690, 655, 1, 110], kagit: [500, 440, 2, 420], serce: [640, 190, 3, 130], ney: [770, 590, 4, 220], golge: [850, 430, 5, 260], damla: [690, 610, 2, 190], mektup: [210, 664, 4, 120] };
export function anlarCiz(kok, g) {
  const D = anDefter(g); for (const cv of kok.querySelectorAll("[data-an]")) {
    const id = cv.dataset.an, [x0, y0, u, en] = KARE[id], r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = r.width || 120, h = r.height || 72; cv.width = Math.round(w * q); cv.height = Math.round(h * q);
    const c = cv.getContext("2d"), s = w * q / en, M = { id, u, b: null, y: id === "mum" ? [1, 1] : null }; const gr = c.createLinearGradient(0, 0, 0, cv.height); gr.addColorStop(0, "#7a262a"); gr.addColorStop(1, "#4a1418"); c.fillStyle = gr; c.fillRect(0, 0, cv.width, cv.height);
    let x = x0; if (id === "cocuk") x = 180 + 640 * 0.32; c.save(); c.translate(cv.width / 2 - x * s, cv.height / 2 - y0 * s); c.scale(s, s); L[id].ciz(c, 1.3, M); c.restore();
    if (!D[id]) { c.globalCompositeOperation = "saturation"; c.fillStyle = "#777"; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(20,4,8,.72)"; c.fillRect(0, 0, cv.width, cv.height); }
  }
}
export const AN_TEST = { A, L };
if (typeof window !== "undefined") window.__an = AN_TEST;
