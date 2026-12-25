// Avluların anları (2.16): saray sayfasında avluda kendiliğinden olan on iki küçük olay, her avluda üç tane.
//  Kutu açmaz, karar istemez: görürsen dokunursun, küçük bir şey olur. Görülenler g.court.avl'da birikir; on ikisi bitince şan gelir.
//  Yerler avlunun kendi ölçüsündedir (avlu.js'in verdiği W: w, h, L yapılar, boy kişi boyu, fs yazı). x: 0–1 arası, avlunun eni
import { _t } from "./i18n.js";
import { azHareket, k01, cik } from "./canli.js";
import { oval, cizgi, yol } from "./dokun.js";
import { person } from "./life.js";
import { rider } from "./sarayview.js";
import { ageOf } from "./harem.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { ensureAdl } from "./adalet.js";
import { sound } from "./audio.js";
import { clamp, esc } from "./util.js";

const TAU = Math.PI * 2, A = { g: null, M: null, son: 0, gor: -99, soz: null, id: "", W: null };
export const avDefter = g => g.court.avl || (g.court.avl = {});
const huzur = (g, v) => { const H = g.court.harem; if (H && H.huzur != null) H.huzur = clamp(H.huzur + v, 0, 100); }, artir = (g, k, v) => { if (g.court[k] != null) g.court[k] = clamp(g.court[k] + v, 0, 100); };
const ambar = (g, v) => { const M = g.court.mev; if (M && M.ambar != null) M.ambar = Math.min(M.ambar + v, Math.max(M.ambar, 18)); }, altin = (g, v) => { const n = scaledCost(g, v); g.c.osm.gold += n; return n; };
const yan = (W, r = 1) => W.L.find(k => k.r === r).f + 4, gir = (M, x) => (M.sag ? 1.08 : -0.08) + (x - (M.sag ? 1.08 : -0.08)) * cik(M.u / 2.2), yurur = M => M.u < 1.7 ? "walk" : "stand", yon = M => M.sag ? -1 : 1;
const cocuk = g => { const H = g.court.harem; return H && (H.kids || []).find(k => k.alive && ageOf(g, k) >= 3 && ageOf(g, k) <= 11); };
function balon(c, x, y, s, t, ciz) { const z = 1 + 0.06 * Math.sin(t * 5); c.save(); c.translate(x, y); c.scale(s * z, s * z); c.fillStyle = "#fff6dc"; c.strokeStyle = "#a8782c"; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -12, 12, 0.72 * Math.PI, 0.28 * Math.PI); c.lineTo(0, 6); c.closePath(); c.fill(); c.stroke(); c.translate(0, -12); ciz(); c.restore(); }
const harf = (c, m, r = "#8a1c26") => { c.fillStyle = r; c.font = "700 15px Spectral, Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(m, 0, 1); };
const kagit = c => { c.fillStyle = "#e9d8a8"; c.fillRect(-6, -7, 12, 14); c.strokeStyle = "#8a6a3a"; c.lineWidth = 1.3; c.beginPath(); for (const y of [-3, 0, 3]) { c.moveTo(-4, y); c.lineTo(4, y); } c.stroke(); };
function karpuz(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a); oval(c, "#2f7a3a", 0, 0, r, r * 0.92); c.strokeStyle = "#17512a"; c.lineWidth = r * 0.16; for (const d of [-0.5, 0, 0.5]) { c.beginPath(); c.ellipse(0, 0, Math.abs(d) * r + 0.5, r * 0.9, 0, d < 0 ? Math.PI / 2 : -Math.PI / 2, d < 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); } c.restore(); }
function kedi(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = "#e08a3a"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(-12, -4); c.quadraticCurveTo(-24, -6, -20 + 3 * Math.sin(t * 3), -20); c.stroke(); oval(c, "#e08a3a", 0, -8, 14, 9); oval(c, "#e89a4c", 12, -18, 8, 7.4); c.fillStyle = "#e08a3a"; c.beginPath(); c.moveTo(6, -22); c.lineTo(7, -30); c.lineTo(12, -24); c.lineTo(17, -30); c.lineTo(18, -22); c.fill(); oval(c, "#fff3dc", 5, -5, 6, 4); const g = Math.sin(t * 1.3) > 0.92 ? 0.4 : 1.7; oval(c, "#2a1a10", 10, -19, 1.3, g); oval(c, "#2a1a10", 15, -19, 1.3, g); c.restore(); }
function yunus(c, x, y, s, a, d) { c.save(); c.translate(x, y); c.scale(s * d, s); c.rotate(a); c.fillStyle = "#4a6e8c"; c.beginPath(); c.moveTo(-24, 2); c.quadraticCurveTo(-8, -14, 12, -8); c.quadraticCurveTo(20, -6, 28, 0); c.quadraticCurveTo(14, 6, -4, 5); c.lineTo(-22, 5); c.lineTo(-32, 12); c.lineTo(-29, 2); c.lineTo(-34, -7); c.fill(); c.beginPath(); c.moveTo(-3, -10); c.lineTo(-8, -20); c.lineTo(7, -10); c.fill(); c.fillStyle = "#dfe9ee"; c.beginPath(); c.moveTo(24, 2); c.quadraticCurveTo(8, 7, -10, 4); c.quadraticCurveTo(8, 1, 24, 2); c.fill(); oval(c, "#12202c", 17, -3, 1.5, 1.5); c.restore(); }
// n: ad, ip: nerede ve ne zaman, av: avlu, sn: kaç saniye durur, yer: dokunulacak yer [x, y, yarıçap], ciz, dok: ne olur
const L = {
  arzuhal: { av: "divan", n: () => _t("Köylünün kâğıdı"), sn: 12, yer: (M, W) => [gir(M, 0.34) * W.w, yan(W) - W.boy * 0.6, W.boy],
    ciz(c, t, M, W) { const x = gir(M, 0.34) * W.w, y = yan(W); person(c, x, y, W.boy * 1.12, { t, act: M.b != null ? "bend" : yurur(M), dir: yon(M), robe: "#7a6a48", hat: "takke", beard: "#6a4a2a", beardLen: 0.8, seed: 7 }); if (M.u > 1.6 && M.b == null) balon(c, x, y - W.boy * 1.3, W.fs / 12, t, () => kagit(c)); },
    dok: g => { const K = ensureAdl(g).k; if (K.reaya != null) K.reaya = Math.min(100, K.reaya + 3); return _t("Kâğıdını kendi elinle aldın. Köyde adın söylenecek."); } },
  karpuz: { av: "divan", n: () => _t("Kaçan karpuzlar"), sn: 13, coklu: 3, yer: (M, W, i = 0) => [((M.sag ? 0.86 - i * 0.09 : 0.14 + i * 0.09) + (M.sag ? -1 : 1) * 0.42 * k01(M.u / 13)) * W.w, yan(W, 0) - W.boy * 0.2, W.boy * 0.62],
    ciz(c, t, M, W) { const y = yan(W, 0), h = M.sag ? 0.94 : 0.06; person(c, h * W.w, y, W.boy, { t, act: M.b != null ? "bend" : "talk", dir: yon(M), robe: "#8a6a3a", hat: "takke", beard: "#3a2414", beardLen: 0.4, seed: 3 }); for (let i = 0; i < 3; i++) { if (M.al[i]) continue; const [X, Y] = this.yer(M, W, i); karpuz(c, X, Y - Math.abs(Math.sin(M.u * 3 + i)) * W.boy * 0.12, W.boy * 0.24, M.u * 2 * yon(M)); } },
    dok: g => { ambar(g, 0.1); return _t("Üçünü de tuttun. Aşçılar bu akşam sana karpuz kesecek."); } },
  fisilti: { av: "divan", n: () => _t("Fısıldaşan ağalar"), sn: 12, yer: (M, W) => [0.67 * W.w, yan(W) - W.boy * 0.6, W.boy * 1.1],
    ciz(c, t, M, W) { const y = yan(W), k = M.b != null ? cik((t - M.b) / 1.6) : 1 - cik(M.u / 1.8); for (const d of [-1, 1]) person(c, (0.67 + d * (0.022 + k * 0.2)) * W.w, y, W.boy * 1.06, { t: t + d, act: k > 0.04 && k < 0.97 ? "walk" : "stand", dir: M.b != null ? d : -d, robe: d < 0 ? "#4a2a5a" : "#2a4a3a", hat: "sarik", beard: "#2a1a10", beardLen: 0.7, seed: d + 4 }); if (k < 0.1 && M.b == null) balon(c, 0.67 * W.w, y - W.boy * 1.25, W.fs / 12, t, () => harf(c, "…")); },
    dok: g => { if (g.court.plot != null) g.court.plot = Math.max(0, g.court.plot - 2); return _t("Seni görünce sustular, sonra dağıldılar."); } },
  top: { av: "ic", n: () => _t("Avludaki top"), sn: 12, yer: (M, W) => { const u = k01(M.u / 12); return [((M.sag ? 1 : 0) + (M.sag ? -1 : 1) * (0.1 + u * 0.75)) * W.w, yan(W) - W.boy * 0.2, W.boy * 0.9]; },
    ciz(c, t, M, W, g) { const [X, Y] = this.yer(M, W), v = M.b != null ? t - M.b : 0, y = Y - Math.abs(Math.sin(M.u * 3.4)) * W.boy * 0.7 * (M.b != null ? 1 - k01(v) : 1), r = W.boy * 0.2; person(c, X - yon(M) * W.boy * (1.1 - 0.7 * k01(v)), yan(W), W.boy * 0.74, { t, act: M.b != null ? "stand" : "walk", dir: yon(M), robe: "#3a7a9a", hat: "takke", hatColor: "#b0222e", beard: null, seed: 2 }); oval(c, "#c8462e", X, y, r, r); c.fillStyle = "#f4dca0"; c.beginPath(); c.arc(X, y, r, M.u * 3, M.u * 3 + 1.1); c.lineTo(X, y); c.fill(); },
    dok: g => { huzur(g, 2); const k = cocuk(g); return k ? _t("Topu çocuğuna geri attın. Kahkahası haremden duyuldu.") : _t("Topu geri attın. İç oğlanı gözlerine inanamadı."); } },
  damkedi: { av: "ic", n: () => _t("Damdaki kedi"), sn: 14, yer: (M, W) => { const k = W.L.find(q => q.id === "harem"), im = k.im || [k.e, k.b]; return [k.x + k.w / 2 - im[0] * 0.3 + im[0] * 0.55 * k01((M.u - 1) / 12), k.f - im[1] * 0.47, W.boy * 0.95]; },
    ciz(c, t, M, W) { const [X, Y] = this.yer(M, W), v = M.b != null ? k01((t - M.b) / 0.7) : 0, y = Y + (yan(W) - Y) * v * v; kedi(c, X, y, W.boy / 30, t); if (M.b == null && Math.sin(t * 1.6) > 0) balon(c, X + W.boy * 0.4, Y - W.boy * 0.9, W.fs / 13, t, () => harf(c, "♪")); },
    dok: g => { huzur(g, 1); return _t("Çağırdın, atladı, ayağına dolandı."); } },
  mendil: { av: "ic", n: () => _t("Rüzgârdaki mendil"), sn: 12, yer: (M, W) => [((M.sag ? 1.04 : -0.04) + (M.sag ? -1 : 1) * M.u * 0.088) * W.w, W.h * 0.5 + Math.sin(M.u * 1.5) * W.h * 0.14, W.boy * 0.85],
    ciz(c, t, M, W) { let [X, Y] = this.yer(M, W); const s = W.boy / 30, b = M.b != null ? k01((t - M.b) * 2) : 0; c.save(); c.translate(X, Y); c.rotate(Math.sin(M.u * 2.4) * 0.5 * (1 - b)); c.scale(s, s); c.fillStyle = "#f7eef0"; c.strokeStyle = "#c04a6a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-13, -9); c.quadraticCurveTo(0, -14 + 5 * Math.sin(M.u * 6), 13, -9); c.quadraticCurveTo(17, 0, 12, 10); c.quadraticCurveTo(0, 6 + 5 * Math.sin(M.u * 5), -12, 10); c.closePath(); c.fill(); c.stroke(); oval(c, "#d8506e", 0, -1, 3, 3); oval(c, "#4a8a4a", 4, 2, 3, 1.4); c.restore(); },
    dok: g => { huzur(g, 1.5); return _t("İpek, gül kokulu. Harem penceresinde biri gülümsedi."); } },
  ulak: { av: "dis", n: () => _t("Dörtnala ulak"), sn: 7, ses: "nal", yer: (M, W) => [((M.sag ? 1.1 : -0.1) + (M.sag ? -1 : 1) * 1.2 * (M.b != null ? M.bu : M.u) / 7) * W.w, yan(W) - W.boy * 0.5, W.boy * 1.25],
    ciz(c, t, M, W) { const [X] = this.yer(M, W), y = yan(W); c.save(); c.translate(X, y); c.scale(yon(M), 1); rider(c, 0, -(M.b != null ? 0 : Math.abs(Math.sin(t * 9)) * W.boy * 0.12), W.boy * 0.95, "#a8282e", M.b != null ? M.b : t * 2.4); c.restore(); if (M.b == null) for (let i = 1; i < 4; i++) oval(c, `rgba(230,210,170,${0.4 - i * 0.1})`, X - yon(M) * W.boy * (0.5 + i * 0.4), y - 3, W.boy * 0.16 * i, W.boy * 0.09 * i); },
    dok: g => { artir(g, "nizam", 1); return (g.c.osm.wars || []).length ? _t("Ulağı durdurdun: cepheden haber taze, ordu yerinde.") : _t("Ulağı durdurdun: hudut sakin, yollar açık."); } },
  nobetci: { av: "dis", n: () => _t("Uyuyan nöbetçi"), sn: 13, yer: (M, W) => [0.335 * W.w, yan(W) - W.boy * 0.55, W.boy],
    ciz(c, t, M, W) { const x = 0.335 * W.w, y = yan(W), u = M.b != null; c.save(); c.translate(x, y); if (!u) c.rotate(0.13 + 0.05 * Math.sin(t * 1.6)); else c.translate(0, -Math.max(0, Math.sin(k01((t - M.b) * 2.5) * Math.PI)) * W.boy * 0.25); person(c, 0, 0, W.boy * 1.1, { t: u ? t : 1, act: u ? "talk" : "stand", dir: 1, robe: "#8a2a2e", hat: "bork", sash: "#d8ab3c", beard: "#3a2414", beardLen: 0.3, seed: 9 }); c.restore(); if (!u) for (let i = 0; i < 3; i++) { const p = (t * 0.4 + i / 3) % 1; c.globalAlpha = Math.sin(p * Math.PI); c.save(); c.translate(x + W.boy * (0.3 + p * 0.5), y - W.boy * (1.1 + p * 0.7)); c.scale(W.fs / 16 + p * 0.5, W.fs / 16 + p * 0.5); harf(c, "z", "#fff6dc"); c.restore(); c.globalAlpha = 1; } },
    dok: g => { artir(g, "disiplin", 1.5); return _t("\"Buradayım hünkârım!\" Bir daha gözünü kırpmaz."); } },
  serbetci: { av: "dis", n: () => _t("Şerbetçi"), sn: 12, yer: (M, W) => [gir(M, 0.72) * W.w, yan(W, 0) - W.boy * 0.55, W.boy],
    ciz(c, t, M, W) { const x = gir(M, 0.72) * W.w, y = yan(W, 0), s = W.boy / 40; person(c, x, y, W.boy * 1.05, { t, act: yurur(M), dir: yon(M), robe: "#c87a2a", hat: "sarik", beard: "#4a3018", beardLen: 0.5, seed: 5 }); c.save(); c.translate(x - yon(M) * 11 * s, y - 24 * s); c.scale(s, s); oval(c, "#d8a03a", 0, 0, 8, 11); c.fillStyle = "#b07a20"; c.fillRect(-3, -17, 6, 8); oval(c, "#fff0b8", -3, -3, 1.6, 4); c.restore(); if (M.u > 1.6 && M.b == null) balon(c, x, y - W.boy * 1.22, W.fs / 12, t, () => { c.fillStyle = "#c8324a"; c.beginPath(); c.moveTo(-5, -6); c.lineTo(5, -6); c.lineTo(3.4, 7); c.lineTo(-3.4, 7); c.fill(); }); },
    dok: g => { artir(g, "nizam", 0.5); artir(g, "disiplin", 0.5); return _t("Demirhindi! Kapıdaki askerlere de dağıttırdın."); } },
  yunus: { av: "halic", n: () => _t("Yunuslar"), sn: 11, yer: (M, W) => [((M.sag ? 1 : 0) + (M.sag ? -1 : 1) * (0.05 + 0.09 * (M.b != null ? M.bu : M.u))) * W.w, W.h * 0.33, W.boy * 1.5],
    ciz(c, t, M, W) { const [X] = this.yer(M, W), s = W.boy / 34; for (let i = 0; i < 3; i++) { const p = ((M.u + 9) * 0.55 - i * 0.16) % 1, x = X - yon(M) * i * W.boy * 0.95; if (p < 0.6) { const q = p / 0.6; yunus(c, x + yon(M) * (q - 0.5) * W.boy, W.h * 0.375 - Math.sin(q * Math.PI) * W.boy * (0.85 + (M.b != null ? 0.4 : 0)), s, (q - 0.5) * 1.5, yon(M)); } else { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x + yon(M) * W.boy * 0.5, W.h * 0.378, W.boy * (p - 0.5), W.boy * 0.12, 0, 0, TAU); c.stroke(); } } },
    dok: g => { fx.pres(g, 0.5); return _t("Üçü birden sıçradı. Kaptanlar uğur saydı."); } },
  balikci: { av: "halic", n: () => _t("Balıkçı"), sn: 13, yer: (M, W) => [gir(M, 0.5) * W.w, yan(W) + W.boy * 0.2, W.boy * 1.1],
    ciz(c, t, M, W) { const x = gir(M, 0.5) * W.w, y = Math.min(W.h - 4, yan(W) + W.boy * 0.75) + Math.sin(t * 1.8) * 1.5, s = W.boy / 34, d = yon(M), v = M.b != null ? k01((t - M.b) / 0.8) : 0; person(c, x - 8 * s * d, y - 3 * s, W.boy * 0.86, { t, act: "stand", dir: d, robe: "#3a6a7a", hat: "takke", beard: "#5a4a3a", beardLen: 0.6, seed: 6 }); c.save(); c.translate(x, y); c.scale(s * d, s); c.fillStyle = "#9a6234"; c.beginPath(); c.moveTo(-34, -9); c.quadraticCurveTo(0, 12, 38, -11); c.lineTo(28, 5); c.lineTo(-24, 5); c.fill(); cizgi(c, "#6a4424", 2, [[0, -22], [34, -38 - v * 6]]); cizgi(c, "rgba(255,255,255,.8)", 0.9, [[34, -38 - v * 6], [38, 2 - v * 24]]); if (v > 0) { c.translate(38, 2 - v * 24); c.rotate(-1.2 + Math.sin(t * 16) * 0.3); oval(c, "#b8ccd8", 0, 0, 8, 3.6); yol(c, "#8aa4b4", [[-6, 0], [-13, -4], [-13, 4]]); } c.restore(); if (M.b == null && M.u > 1.8) balon(c, x + 26 * s * d, y - W.boy * 1.35, W.fs / 13, t, () => harf(c, "!")); },
    dok: g => { ambar(g, 0.1); return _t("Koca bir lüfer! \"Bu hünkârın kısmeti\" dedi."); } },
  sise: { av: "halic", n: () => _t("Denizden gelen şişe"), sn: 14, yer: (M, W) => [((M.sag ? 1.02 : -0.02) + (M.sag ? -1 : 1) * M.u * 0.05) * W.w, Math.min(W.h - 8, yan(W) + W.boy * 0.55), W.boy * 0.9],
    ciz(c, t, M, W) { const [X, Y] = this.yer(M, W), v = M.b != null ? cik((t - M.b) / 0.7) : 0, s = W.boy / 28; c.save(); c.translate(X, Y - v * W.boy * 1.3 + Math.sin(t * 2.2) * 2 * (1 - v)); c.rotate(0.9 + Math.sin(t * 1.7) * 0.2 - v * 0.9); c.scale(s * (1 + v * 0.5), s * (1 + v * 0.5)); c.fillStyle = "rgba(120,190,150,.92)"; c.beginPath(); c.roundRect(-6, -10, 12, 20, 4); c.fill(); c.fillRect(-2.6, -17, 5.2, 8); c.fillStyle = "#9a6234"; c.fillRect(-2.6, -20, 5.2, 4); c.fillStyle = "#f4e6bc"; c.fillRect(-3, -6, 6, 13); c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(-4.6, -7, 1.6, 12); c.restore(); if (!v) { c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.4; c.beginPath(); c.ellipse(X, Y + W.boy * 0.22, W.boy * (0.4 + 0.1 * Math.sin(t * 2)), W.boy * 0.09, 0, 0, TAU); c.stroke(); } },
    dok: g => { const n = altin(g, 2); return _t`Bir denizcinin vasiyeti: "Bulana ${n} altın." Yemini tutuldu.`; } },
};
export const AV_SAY = Object.keys(L).length, AV = L;
export const avSay = g => Object.keys(avDefter(g)).filter(k => L[k]).length;
export const avOdul = g => scaledCost(g, 30);
function sec(g, av) { const D = avDefter(g), K = Object.keys(L).filter(k => L[k].av === av && k !== A.id), y = K.filter(k => !D[k]), H = y.length && Math.random() < 0.8 ? y : K; return H[Math.floor(Math.random() * H.length)]; }
export function avBasla(id, t) { A.id = id; A.M = { id, t0: t, u: 0, b: null, sag: Math.random() < 0.5, al: [] }; if (L[id].ses) sound(L[id].ses); }
// avlu.js her karede çağırır; W o avlunun ölçüsü, av avlunun adı. akis: saat işliyor mu
export function avCiz(c, t, g, W, av, akis) {
  A.W = W; if (A.g !== g) { A.g = g; A.M = null; A.soz = null; } if (t - A.gor > 3 || t < A.gor) { A.M = null; A.son = t - 9; } A.gor = t; if (A.M && L[A.M.id].av !== av) { A.M = null; A.son = t - 9; }
  if (!A.M && akis && !azHareket() && t - A.son > (avSay(g) < AV_SAY ? 15 : 34)) { A.son = t; avBasla(sec(g, av), t); }
  const M = A.M; if (M) {
    const D = L[M.id]; M.u = t - M.t0; if (M.b != null ? t - M.b > 2.4 : M.u > D.sn) { A.M = null; A.son = t; } else {
      const a = M.b != null ? k01((2.4 - (t - M.b)) * 3) : k01((D.sn - M.u) * 1.6);
      if (M.b == null) for (let i = 0; i < (D.coklu || 1); i++) { if (M.al[i]) continue; const [X, Y, R] = D.yer(M, W, i), r = R * (1.05 + 0.08 * Math.sin(t * 4)), q = c.createRadialGradient(X, Y, r * 0.1, X, Y, r); q.addColorStop(0, `rgba(255,236,150,${0.75 * a})`); q.addColorStop(1, "rgba(255,236,150,0)"); c.fillStyle = q; c.fillRect(X - r, Y - r, r * 2, r * 2); }
      c.save(); c.globalAlpha = a; D.ciz(c, t, M, W, g); c.restore(); } }
}
// yakalanan anın sözü: levhaların da üstünde
export function avSoz(c, t, W) {
  const S = A.soz; if (S) { const v = t - S.t; if (v > 3.4 || v < 0) A.soz = null; else {
    const f = W.fs * 1.05, en = W.w * 0.8; c.save(); c.globalAlpha = k01(v * 5) * k01((3.4 - v) * 2); c.font = `600 ${f}px Spectral, Georgia, serif`; const R = [""]; for (const k of S.m.split(" ")) { const y = (R[R.length - 1] + " " + k).trim(); if (c.measureText(y).width > en && R[R.length - 1]) R.push(k); else R[R.length - 1] = y; }
    const w = Math.max(...R.map(r => c.measureText(r).width)) + f * 1.8, h = R.length * f * 1.3 + f * 0.9, y0 = W.h * 0.46 - h / 2 - 8 * cik(v); c.fillStyle = "rgba(40,8,16,.94)"; c.strokeStyle = "#e8c06a"; c.lineWidth = 1.5; c.beginPath(); c.roundRect(W.w / 2 - w / 2, y0, w, h, f * 0.8); c.fill(); c.stroke(); c.fillStyle = "#ffe9b0"; c.textAlign = "center"; c.textBaseline = "middle"; R.forEach((r, i) => c.fillText(r, W.w / 2, y0 + f * 0.45 + f * 1.3 * (i + 0.5))); c.restore(); } }
}
// x, y avlunun kendi ölçüsünde. Yakaladıysa true; bitti(ilk mi, hepsi mi)
export function avTut(g, x, y, bitti) {
  const M = A.M; if (!M || M.b != null || !A.W) return false; const D = L[M.id], vur = i => { const [X, Y, R] = D.yer(M, A.W, i); return Math.hypot(X - x, (Y - y) * 0.8) <= Math.max(R, 24); };
  if (D.coklu) { let i = -1; for (let j = 0; j < D.coklu; j++) if (!M.al[j] && vur(j)) { i = j; break; } if (i < 0) return false; M.al[i] = 1; sound("tik"); if (M.al.filter(Boolean).length < D.coklu) return true; } else if (!vur(0)) return false;
  M.bu = M.u; M.b = A.gor; const S = avDefter(g), ilk = !S[M.id]; S[M.id] = (S[M.id] || 0) + 1; A.soz = { m: D.dok(g), t: A.gor }; sound("chime"); const hep = ilk && avSay(g) === AV_SAY; if (hep) { fx.pres(g, 8); altin(g, 30); } bitti(ilk, hep); return true;
}
// defter: görülenler resmiyle, görülmeyenler hangi avluda çıkacağıyla
export const avlarHtml = (g, ad) => { const D = avDefter(g); return `<div class="an-g">${Object.entries(L).map(([k, a]) => `<div class="an-k${D[k] ? "" : " yok"}"><canvas data-av="${k}" aria-hidden="true"></canvas><b>${D[k] ? esc(a.n()) : "?"}</b><small>${D[k] ? (D[k] > 1 ? "×" + D[k] : "✓") : esc(ad(a.av))}</small></div>`).join("")}</div>`; };
export function avlarCiz(kok, g) {
  const D = avDefter(g); for (const cv of kok.querySelectorAll("[data-av]")) { const id = cv.dataset.av, r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = r.width || 120, h = r.height || 72; cv.width = Math.round(w * q); cv.height = Math.round(h * q); const c = cv.getContext("2d"); c.scale(q, q);
    const de = L[id].av === "halic" && id !== "x", gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, de ? "#8ac4d8" : "#e8c890"); gr.addColorStop(1, de ? "#2a6c8c" : "#7a9a4a"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const boy = h * 0.52, W = { w: w * 3, h: h * 2.2, boy, fs: 9, L: ["harem", "x"].map((id, i) => ({ id: i ? "x" : "harem", r: i ? 0 : 1, x: w, w, f: h * 1.5, e: w, b: h })) }; const M = { id, u: 4.2, b: null, sag: false, al: [] }, [X, Y] = L[id].yer(M, W, 1); c.save(); c.translate(w / 2 - X, h * 0.62 - Y); L[id].ciz(c, 4.2, M, W, g); c.restore();
    if (!D[id]) { c.globalCompositeOperation = "saturation"; c.fillStyle = "#777"; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(20,4,8,.72)"; c.fillRect(0, 0, w, h); } }
}
if (typeof window !== "undefined") window.__av = { A, L, avBasla };
