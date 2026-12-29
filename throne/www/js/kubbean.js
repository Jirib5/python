// Divanın anları (2.29): Kubbealtı sayfasında kendiliğinden olan sekiz küçük olay. avluan.js ile aynı düzen: görürsen dokunursun, küçük bir şey olur.
//  Ölçü kubbealti.js'in 400×300 sahnesidir. P: oturan paşalar [{ id, x, y, s, tepe }]; odanın ölçüleri kubbeart.js'te. Görülenler g.court.kba'da birikir; sekizi bitince şan ve altın gelir.
import { _t } from "./i18n.js";
import { azHareket, k01, cik } from "./canli.js";
import { courtFx as fx, scaledCost, PASHAS } from "./court.js";
import { sound } from "./audio.js";
import { clamp } from "./util.js";
import { KAFES, KANDIL, masaYol } from "./kubbeart.js";

const TAU = Math.PI * 2, A = { g: null, M: null, son: 0, gor: -99, soz: null, id: "" };
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, Q) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const kutu = (c, r, x, y, w, h, q = 3) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const defter = g => g.court.kba || (g.court.kba = {});
const artir = (g, k, v) => { if (g.court[k] != null) g.court[k] = clamp(g.court[k] + v, 0, 100); };
const ad = id => PASHAS[id] ? PASHAS[id].short : "";
const bas = p => [p.x, p.y - p.s * 0.7];   // yüzün ortası
const bul = (P, id) => P.find(p => p.id === id);
const kus = (c, x, y, s, u, d) => { c.save(); c.translate(x, y); c.scale(s * d, s); const k = u ? Math.sin(u * 30) : 0; oval(c, "#8a5a34", 0, 0, 8, 5.4, -0.2); oval(c, "#a06a3e", 6.4, -4.4, 4.2, 4); oval(c, "#f0dcb8", 1.6, 2, 5, 3); c.fillStyle = "#5a3a20"; c.beginPath(); c.moveTo(-6, -1); c.lineTo(-15, -3); c.lineTo(-13, 3); c.fill(); if (u) for (const q of [-1, 1]) { c.beginPath(); c.moveTo(-3, -2); c.quadraticCurveTo(-6 + q * 3, -10 * k - 4, -10 + q * 6, -15 * k); c.lineTo(3, -2); c.fill(); } c.fillStyle = "#e8a030"; c.beginPath(); c.moveTo(10, -5); c.lineTo(14.5, -3.6); c.lineTo(10, -2.6); c.fill(); oval(c, "#1a100a", 7.6, -5.2, 1); c.restore(); };
const fare = (c, x, y, t, d) => { c.save(); c.translate(x, y); c.scale(d, 1); c.strokeStyle = "#d8a0a0"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-8, -3); c.quadraticCurveTo(-16, -8 + 3 * Math.sin(t * 12), -21, -3); c.stroke(); oval(c, "#8a8488", 0, -5, 9, 5.4); oval(c, "#9a9498", 8, -6, 5, 4, 0.2); oval(c, "#e0b0b0", 5.4, -10, 2.8, 2.8); oval(c, "#1a100a", 10, -7, 1); oval(c, "#e08a90", 13, -5, 1.2); for (const k of [-4, 4]) ciz(c, "#d8a0a0", 1.4, [[k, -1], [k + 2.4 * Math.sin(t * 30 + k), 1.4]]); c.restore(); };
// n: ad · sn: kaç saniye durur · ok: olabilir mi · kur: başlarken · yer: [x, y, yarıçap] · ciz · dok: ne olur
// lokumu ağzına götüren elin bileği (s birimi, oturduğu yere göre): [x, y, kalkış 0…1, çevrim]
const lokumEl = M => { const u = M.b != null ? 0 : (M.u * 0.45) % 1, k = u < 0.5 ? Math.sin(u * Math.PI) : u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3, q = k * k * (3 - 2 * k); return [0.165 - 0.11 * q, -0.2 - 0.345 * q, q, u]; };
const L = {
  uyku: { n: () => _t("Uyuyan vezir"), sn: 12, ok: P => P.length > 1, kur: (M, P, g) => { M.p = P.filter(p => p.id !== g.court.sadr).sort((a, b) => (PASHAS[a.id].born || 0) - (PASHAS[b.id].born || 0))[0].id; }, yer: (M, P) => { const p = P.find(q => q.id === M.p); return p ? [...bas(p), p.s * 0.42] : null; },
    ciz(c, t, M, P) { const [x, y, R] = this.yer(M, P), r = R * 0.3, k = M.b != null; if (k) { for (let i = 0; i < 7; i++) { const a = -Math.PI * (i + 0.5) / 7; ciz(c, "#ffe48a", 2.2, [[x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.7]]); } return; }
      c.fillStyle = "#fff6dc"; c.strokeStyle = "rgba(40,8,12,.8)"; c.lineWidth = 3; c.textAlign = "center"; for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI) * M.a; c.font = `700 ${9 + u * 9}px Spectral, Georgia, serif`; const X = x + r * (1.1 + u * 1.6) + Math.sin(u * 7) * 3, Y = y - r * (0.9 + u * 2.4); c.strokeText("z", X, Y); c.fillText("z", X, Y); } c.globalAlpha = M.a; },
    dok: (g, M) => { artir(g, "nizam", 1); return _t`${ad(M.p)} sıçradı: "Katılıyorum!" Neye katıldığını kimse sormadı.`; } },
  kus: { n: () => _t("Kavuktaki serçe"), sn: 13, ok: P => P.length > 0, kur: (M, P) => { M.p = P[Math.floor(Math.random() * P.length)].id; M.d = Math.random() < 0.5 ? 1 : -1; }, yer: (M, P) => { const p = P.find(q => q.id === M.p); if (!p) return null; const X = p.x, Y = p.y - p.tepe - 3.5, u = cik(k01(M.u / 2)), x0 = M.d > 0 ? 34 : 366; return [x0 + (X - x0) * u, 82 + (Y - 82) * u - Math.sin(u * Math.PI) * 22, 24]; },
    ciz(c, t, M, P) { let [x, y] = this.yer(M, P); const v = M.b != null ? k01((t - M.b) / 1.4) : 0, uc = v > 0 || M.u < 2; if (v) { const x1 = M.d > 0 ? 366 : 34; y = y + (84 - y) * v - Math.sin(v * Math.PI) * 26; x += (x1 - x) * v; } else if (!uc) y -= Math.max(0, Math.sin(t * 5)) * 1.6; kus(c, x, y, 0.72, uc ? t : 0, M.d); },
    dok: (g, M) => { fx.sad(g, M.p, 2); return _t`Serçe uçtu. ${ad(M.p)} bir saattir kıpırdamıyormuş.`; } },
  murekkep: { n: () => _t("Devrilen mürekkep"), sn: 9, ok: () => true, kur: M => { M.x = 112; }, yer: M => [130 + 62 * k01(M.u / 9), 262, 26],
    ciz(c, t, M) { const u = k01((M.b != null ? M.bu : M.u) / 9), en = 10 + 68 * u, d = M.b != null ? k01((t - M.b) * 2.2) : 0; c.save(); masaYol(c); c.clip(); oval(c, "#0e1430", 116 + en * 0.6, 263, en * (1 - d), 7 + 3 * u); for (let i = 0; i < 4; i++) oval(c, "#0e1430", 116 + en * (0.5 + i * 0.32) * (1 - d), 262 + (i % 2 ? 6 : -3), 6 * (1 - d), 4); oval(c, "rgba(120,140,220,.5)", 114 + en * 0.5, 260, en * 0.3 * (1 - d), 1.4); c.restore(); c.save(); c.translate(113, 258); c.rotate(-1.3 * (1 - d)); kutu(c, "#b8862c", -5, -8, 10, 11, 3); kutu(c, "#e8c25a", -3.4, -11, 6.8, 4, 1.4); c.restore(); if (d) kutu(c, "#f4ecd8", 122 + 60 * (1 - d), 255, 26, 14, 3); },
    dok: g => { artir(g, "nizam", 1.5); return _t("Fermana bir parmak kala durdurdun. Kâtip derin bir nefes aldı."); } },
  not: { n: () => _t("Elden ele geçen kâğıt"), sn: 11, ok: P => P.length > 1, kur: (M, P) => { const a = P[Math.floor(Math.random() * P.length)], b = P.filter(p => p !== a).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; M.p = a.id; M.q = b.id; },
    yer: (M, P) => { const a = bul(P, M.p), b = bul(P, M.q); if (!a || !b) return null; const u = k01(M.u / 11), k = u * u * (3 - 2 * u), Y = p => p.y - p.s * 0.19; return [a.x + (b.x - a.x) * k, Y(a) + (Y(b) - Y(a)) * k - Math.sin(u * Math.PI) * 6, 24]; },
    ciz(c, t, M, P) { const [x, y] = this.yer(M, P), v = M.b != null ? cik(k01((t - M.b) / 0.6)) : 0; c.save(); c.translate(x, y - v * 26); c.rotate(Math.sin(t * 5) * 0.14 * (1 - v)); c.scale(0.62 + v * 1.38, 0.62 + v * 1.38); kutu(c, "rgba(20,6,8,.5)", -9, -5, 20, 14, 2); kutu(c, "#fbf0d0", -10, -7, 20, 14, 1.5); ciz(c, "#c8ae7a", 0.9, [[-10, -7], [0, 1], [10, -7]]); oval(c, "#b8202c", 0, 1, 2.6); c.restore(); },
    dok: (g, M) => { artir(g, "plot", -3); return _t`Kâğıtta tek kelime var: "Sus." ${ad(M.p)} yutkundu.`; } },
  fare: { n: () => _t("Masadaki fare"), sn: 9, ok: () => true, kur: M => { M.d = Math.random() < 0.5 ? 1 : -1; }, yer: M => { const u = k01(M.u / 9), k = u < 0.4 ? u / 0.4 * 0.5 : u < 0.6 ? 0.5 : 0.5 + (u - 0.6) / 0.4 * 0.5; return [200 + M.d * (-86 + 172 * k), 264, 24]; },
    ciz(c, t, M, P) { const [x, y] = this.yer(M, P), v = M.b != null ? k01((t - M.b) / 0.9) : 0; if (v) fare(c, x + M.d * v * 130, y + v * 40, t, M.d); else { fare(c, x, y, t, M.d); if (M.u > 3.4 && M.u < 5.6) { oval(c, "#e8c25a", x + M.d * 15, y - 3, 4, 3); } } },
    dok: g => { const V = g.court.mev; if (V && V.ambar != null) V.ambar = Math.min(V.ambar + 0.1, Math.max(V.ambar, 18)); return _t("Fare kaçtı, mührün kurdelesini de götürdü. En cesur paşa ayağını yukarı çekmişti."); } },
  lokum: { n: () => _t("Koldan çıkan lokum"), sn: 11, ok: P => P.length > 0, kur: (M, P) => { M.p = P[Math.floor(Math.random() * P.length)].id; }, yer: (M, P) => { const p = bul(P, M.p); if (!p) return null; const q = lokumEl(M); return [p.x + p.s * (q[0] - 0.028 * q[2]), p.y + p.s * (q[1] + 0.05 - 0.12 * q[2]), 26]; },
    ciz(c, t, M, P) { const p = bul(P, M.p), [x, y] = this.yer(M, P), u = M.b != null ? 0 : lokumEl(M)[3], b = p.s * 0.042; if (u < 0.66) { kutu(c, "#e87a9a", x - b, y - b * 0.8, b * 2, b * 1.6, b * 0.4); oval(c, "rgba(255,255,255,.75)", x - b * 0.3, y - b * 0.5, b * 0.5, b * 0.26); for (let i = 0; i < 4; i++) oval(c, "#fff", x - b * 0.7 + i * b * 0.46, y + (i % 2) * b * 0.4, 0.7); }
      if (M.b != null) for (let i = 0; i < 5; i++) { const v = k01((t - M.b) / 1.2), a = i / 5 * TAU; c.globalAlpha = M.a * (1 - v); kutu(c, i % 2 ? "#8ac07a" : "#e87a9a", x + Math.cos(a) * v * 34 - 3, y + Math.sin(a) * v * 24 - 3, 6, 5, 1.6); c.globalAlpha = M.a; } },
    dok: (g, M) => { fx.sad(g, M.p, 3); return _t`${ad(M.p)} yakalandı. Bir tane de sana uzattı; güllüymüş.`; } },
  golge: { n: () => _t("Kafesin ardındaki"), sn: 10, ok: () => true, kur: () => {}, yer: () => [200, KAFES.y + 17, 40],
    ciz(c, t, M) { const v = M.b != null ? k01((t - M.b) / 0.8) : 0, k = k01(M.u / 2.5) * (1 - v); c.save(); c.translate(0, KAFES.y - 80); c.beginPath(); c.rect(170, 80, 60, 34); c.clip(); c.globalAlpha = M.a * k * 0.92; c.fillStyle = "#050204"; c.beginPath(); c.moveTo(178, 116); c.quadraticCurveTo(180, 84, 200, 82); c.quadraticCurveTo(220, 84, 222, 116); c.fill(); const g2 = Math.sin(M.u * 1.7) > 0.93 ? 0.15 : 1; for (const x of [193, 207]) { oval(c, "rgba(255,60,40,.35)", x, 97, 6, 5); oval(c, "#ff5a3a", x, 97, 2.6, 2.2 * g2); oval(c, "#ffe0a0", x, 97, 1, 1.2 * g2); } c.restore(); c.globalAlpha = M.a; if (v) for (let i = 0; i < 4; i++) { const u = k01(v * 1.4 - i * 0.12); oval(c, `rgba(200,190,200,${0.5 * (1 - u)})`, 190 + i * 7, KAFES.y + 24 - u * 34, 4 + u * 9); } },
    dok: g => { artir(g, "plot", -4); return _t("Orası senin yerin. Kapıyı açtırdın: içeride yalnız hâlâ tüten bir mum vardı."); } },
  kandil: { n: () => _t("Sönen kandil"), sn: 11, ok: () => true, kur: M => { M.x = KANDIL[Math.random() < 0.5 ? 0 : 1][0]; }, yer: M => [M.x, KANDIL[0][1], 32],
    ciz(c, t, M) { const v = M.b != null ? k01((t - M.b) / 0.7) : 0, k = k01(M.u / 1.2) * (1 - v), y = KANDIL[0][1], q = c.createRadialGradient(M.x, 130, 10, M.x, 130, 170); q.addColorStop(0, `rgba(8,2,10,${0.72 * k})`); q.addColorStop(1, "rgba(8,2,10,0)"); c.fillStyle = q; c.fillRect(M.x - 170, 0, 340, 300); oval(c, `rgba(44,34,34,${k * 0.9})`, M.x, y + 1, 5.4, 6.4); if (k > 0.2) for (let i = 0; i < 3; i++) { const u = (t * 0.4 + i / 3) % 1; oval(c, `rgba(200,190,190,${0.4 * k * (1 - u)})`, M.x + Math.sin(u * 6) * 4, y - 9 - u * 34, 2 + u * 5); } if (v) { const z = c.createRadialGradient(M.x, y, 2, M.x, y, 70); z.addColorStop(0, `rgba(255,230,150,${0.9 * (1 - v)})`); z.addColorStop(1, "rgba(255,230,150,0)"); c.fillStyle = z; c.fillRect(M.x - 70, y - 70, 140, 140); } },
    dok: g => { artir(g, "plot", -2); return _t("Kandil yandı. İki paşa birbirine uzattığı eli geri çekti."); } },
};
// kubbealti.js oturan kişiyi çizerken sorar: "uyku" (gözü kapalı) ya da ellerinin yeri { tut, agzina }
export function kaKim(id) {
  const M = A.M, P = A.P; if (!M || !P) return null; if (M.id === "uyku") return M.p === id && M.b == null ? "uyku" : null;
  if (M.id === "lokum" && M.p === id) { const q = lokumEl(M); return { tut: [[-0.17, -0.178], [q[0], q[1]], "rest", "fist"], agzina: 1 }; }
  if (M.id === "not" && M.b == null && (M.p === id || M.q === id)) { const p = bul(P, id), a = bul(P, M.p), b = bul(P, M.q), Y = L.not.yer(M, P), u = k01(M.u / 11), ver = M.p === id; if (!p || !Y || (ver ? u > 0.62 : u < 0.38)) return null; const yon = Math.sign((ver ? b.x - a.x : a.x - b.x)) || 1, el = [(Y[0] - p.x) / p.s - yon * 0.055, (Y[1] - p.y) / p.s], dur = [-yon * 0.17, -0.178]; return { tut: yon > 0 ? [dur, el, "rest", "fist"] : [el, dur, "fist", "rest"] }; }
  return null;
}
export const KA = L, KA_SAY = Object.keys(L).length;
const say = g => Object.keys(defter(g)).filter(k => L[k]).length;
export function kaBasla(id, t, P, g) { A.id = id; A.M = { id, t0: t, u: 0, a: 0, b: null }; L[id].kur(A.M, P, g); }
// kubbealti.js her karede çağırır; bos: oyuncunun elinde eşya yok, fısıltı balonu yok
export function kaCiz(c, t, g, P, bos) {
  if (A.g !== g) { A.g = g; A.M = null; A.soz = null; A.son = t - 8; } if (t - A.gor > 3 || t < A.gor) { A.M = null; A.soz = null; A.son = t - 9; } A.gor = t; A.P = P;
  if (!A.M && bos && P.length && !azHareket() && t - A.son > (say(g) < KA_SAY ? 14 : 32)) { const D = defter(g), y = Object.keys(L).filter(k => !D[k] && L[k].ok(P)), H = y.length > 1 ? y.filter(k => k !== A.id) : y;   // görülen an bir daha gelmez
     A.son = t; if (H.length) kaBasla(H[Math.floor(Math.random() * H.length)], t, P, g); }
  const M = A.M; if (M) { const D = L[M.id], Y = D.yer(M, P); M.u = M.b != null ? M.bu : t - M.t0; if (!Y || (M.b != null ? t - M.b > 1.8 : M.u > D.sn)) { A.M = null; A.son = t; } else {
    M.a = M.b != null ? k01((1.8 - (t - M.b)) * 3) : k01(M.u * 3) * k01((D.sn - M.u) * 1.6); if (M.b == null && M.id !== "golge") { const r = Y[2] * (1.35 + 0.1 * Math.sin(t * 4)), q = c.createRadialGradient(Y[0], Y[1], 2, Y[0], Y[1], r); q.addColorStop(0, `rgba(255,236,150,${0.27 * M.a})`); q.addColorStop(1, "rgba(255,236,150,0)"); c.fillStyle = q; c.fillRect(Y[0] - r, Y[1] - r, r * 2, r * 2); }
    c.save(); c.globalAlpha = M.a; D.ciz(c, t, M, P); c.restore(); } }
}
export function kaSoz(c, t, s) {
  const S = A.soz; if (!S) return; const v = t - S.t; if (v > 4.6 || v < 0) { A.soz = null; return; }
  const f = Math.max(12, 13 / s); c.save(); c.globalAlpha = Math.min(1, v * 6, (4.6 - v) * 3); c.font = `600 ${f}px "Cormorant Garamond", Georgia, serif`; const R = [""]; for (const k of S.m.split(" ")) { const y = (R[R.length - 1] + " " + k).trim(); if (c.measureText(y).width > 340 && R[R.length - 1]) R.push(k); else R[R.length - 1] = y; }
  const w = Math.max(...R.map(r => c.measureText(r).width)) + f * 1.8, h = R.length * f * 1.2 + f * 0.8, y0 = Math.max(6, 82 - h); c.fillStyle = "rgba(40,8,16,.95)"; c.strokeStyle = "#e8c06a"; c.lineWidth = 1.4; c.beginPath(); c.roundRect(200 - w / 2, y0, w, h, f * 0.8); c.fill(); c.stroke(); c.fillStyle = "#ffe9b0"; c.textAlign = "center"; c.textBaseline = "middle"; R.forEach((r, i) => c.fillText(r, 200, y0 + f * 0.4 + f * 1.2 * (i + 0.5))); c.restore();
}
// yakaladıysa { ilk, hep, n }
export function kaTut(g, x, y) {
  const M = A.M; if (!M || M.b != null || !A.P) return null; const Y = L[M.id].yer(M, A.P); if (!Y || Math.hypot(Y[0] - x, (Y[1] - y) * 0.85) > Math.max(24, Y[2])) return null;
  M.bu = M.u; M.b = A.gor; const D = defter(g), ilk = !D[M.id]; D[M.id] = (D[M.id] || 0) + 1; A.soz = { m: L[M.id].dok(g, M), t: A.gor }; sound(M.id === "golge" || M.id === "kandil" ? "nefes" : "chime");
  const hep = ilk && say(g) === KA_SAY; if (hep) { fx.pres(g, 6); g.c.osm.gold += scaledCost(g, 25); } return { ilk, hep, n: say(g), altin: scaledCost(g, 25) };
}
if (typeof window !== "undefined") window.__ka = { A, L, kaBasla };
