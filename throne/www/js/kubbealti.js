// Kubbealtı sayfası (1.90): divan odası. Mührü, sancağı, keseyi ya da kemendi bir paşanın üstüne sürüklersin. Kurallar court.js'te.
import { zemin as zeminBas, seyrek } from "./katman.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx } from "./realm.js";
import { PROV } from "./world.js";
import { PASHAS, PASHA_LOOK, alivePashas, armyOfPasha, pashaAge, scaledCost, plotSuspect } from "./court.js";
import { pasaLock } from "./ikna.js";
import { drawTalker } from "./talker.js";
import { bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik, has } from "./canli.js";
import { kaCiz, kaSoz, kaTut } from "./kubbean.js";

const TAU = Math.PI * 2, W = 400, H = 300, U = { m: null, sec: null, soz: null, el: null, geri: null, P: [], n: 0, bas: {}, ogr: 0 };
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const dusey = (c, L, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => q.addColorStop(i / (L.length - 1), r)); return q; };
const duygu = s => s >= 72 ? "mutlu" : s >= 48 ? "sakin" : s >= 28 ? "supheli" : "ofkeli";
const gorev = (g, id) => g.court.sadr === id ? _t("Sadrazam") : g.court.kaptan === id ? _t("Kaptan-ı derya") : _t("Vezir");
const burada = g => alivePashas(g).filter(id => !armyOfPasha(g, id));
const YUZ = {};
function yuz(id, sad) {
  const e = duygu(sad), a = id + e; if (YUZ[a]) return YUZ[a]; const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), q = x.createRadialGradient(64, 48, 4, 64, 64, 82), R = { mutlu: ["#7ab87a", "#1e4a34"], sakin: ["#b8683a", "#4a1220"], supheli: ["#d8843a", "#5a2010"], ofkeli: ["#e0503a", "#5a0c10"] }[e];
  q.addColorStop(0, R[0]); q.addColorStop(1, R[1]); x.fillStyle = q; x.fillRect(0, 0, 128, 128); const s = 212; drawTalker(x, 64, 76 + s * 0.605, s, "sen", { t: 0.4, expr: e, look: PASHA_LOOK(id) }); return (YUZ[a] = c.toDataURL("image/jpeg", 0.92));
}
const SOZ = [[() => _t("Ferman padişahımındır."), () => _t("Devlet sağ olsun, biz çalışırız."), () => _t("Bu divan sizinle nur buldu.")], [() => _t("Emriniz ne ise odur."), () => _t("Hazine biraz nefes almalı."), () => _t("Askerin gözü sınırda.")], [() => _t("Hizmetimiz unutuldu galiba."), () => _t("Kimi paşa kayırılıyor."), () => _t("Sabrın da bir sonu var.")]];
// herkesin kendi sözü: ilk dokunuşta söylenir; sonra ortak sözler sırayla, yan yana oturan iki paşa aynı şeyi söylemez
const KENDI = { sokollu: () => _t("Dedenize de hizmet ettim, hünkârım. Masa aynı masa."), lala: () => _t("Ordu yürür, hünkârım. Yeter ki yol olsun."), piyale: () => _t("Rüzgâr poyraza döndü. Donanma hazır, hünkârım."), kilicali: () => _t("Karada başım döner, hünkârım. Bana deniz verin."), sinan: () => _t("Kısa keseyim: iş çok, para az."), ferhad: () => _t("Atım kapıda, kılıcım belimde. Nereye, hünkârım?") };
function konus(g, id) {
  const s = g.court.p[id].sad, k = s >= 62 ? 0 : s >= 38 ? 1 : 2, L = k < 2 && KENDI[id] ? [KENDI[id], ...SOZ[k]] : SOZ[k], y = U.soyledi ||= {}, n = y[id] = (y[id] ?? -1) + 1, i = Math.max(0, U.P.findIndex(q => q.id === id)); U.sec = id;
  U.soz = { id, x: L[n === 0 && L.length > 3 ? 0 : (n + i) % L.length](), t0: performance.now() }; U.soz.n = sozSure(U.soz.x); }

// ---------- eşyalar: masada ya da makam sahibinin göğsünde durur
const ESYA = { sadr: { x: 128, ad: () => _t("Mühür") }, kaptan: { x: 176, ad: () => _t("Çapa") }, bahsis: { x: 224, ad: () => _t("Kese") }, katl: { x: 272, ad: () => _t("Kement") } }, MY = 268;
function esya(c, k, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (k === "sadr") { oval(c, "#7a4a10", 0, 1.6, 12, 12); oval(c, "#ffd860", 0, 0, 12, 12); oval(c, "#c8921c", 0, 0, 9.4, 9.4); oval(c, "#ffe48a", 0, 0, 8, 8); c.strokeStyle = "#8a5a10"; c.lineWidth = 1.3; c.beginPath(); c.arc(-1.5, 1.5, 4, 0.4, 5.2); c.stroke(); for (const q of [-1.6, 0.8, 3.2]) ciz(c, "#8a5a10", 1.2, [[q, 1], [q, -5.4]]); oval(c, "rgba(255,255,255,.7)", -4, -5, 2.6, 1.5, -0.6); }
  else if (k === "kaptan") { for (const [r, l] of [["#14304a", 5.6], ["#bcd8ec", 3]]) { ciz(c, r, l, [[0, -8], [0, 10]]); ciz(c, r, l, [[-6, -4], [6, -4]]); c.strokeStyle = r; c.lineWidth = l; c.beginPath(); c.arc(0, 1, 9.5, 0.35, Math.PI - 0.35); c.stroke(); c.beginPath(); c.arc(0, -11, 2.8, 0, TAU); c.stroke(); } }
  else if (k === "bahsis") { c.fillStyle = "#7a1c22"; c.beginPath(); c.moveTo(-4, -7); c.bezierCurveTo(-16, 1, -13, 12, 0, 12); c.bezierCurveTo(13, 12, 16, 1, 4, -7); c.fill(); oval(c, "#c8383c", -2, 3, 8, 7); kutu(c, "#ffd860", -6, -9.500, 12, 4, 2); for (const [a, b] of [[-5, -13], [0, -15], [5, -13]]) oval(c, "#ffd860", a, b, 3.4, 2.6); }
  else { c.strokeStyle = "#5a0c10"; c.lineWidth = 5.4; c.beginPath(); c.ellipse(0, 1, 9, 10, 0, 0, TAU); c.stroke(); c.strokeStyle = "#d8283a"; c.lineWidth = 3; c.stroke(); ciz(c, "#d8283a", 3, [[5, 9], [12, 13]]); ciz(c, "#ffb0a0", 0.9, [[-9, -2], [-5, -7], [0, -9]]); }
  c.restore();
}
let ARKA = null;
function arka() {
  if (ARKA) return ARKA; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3);
  kut(c, dusey(c, ["#4a1620", "#8a3630"], 0, 200), 0, 0, W, 200);
  // kubbe: altın dilimler
  c.save(); c.beginPath(); c.ellipse(200, 6, 214, 66, 0, 0, Math.PI); c.fillStyle = "#1a5264"; c.fill(); c.clip(); for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; ciz(c, "#e0b050", 1.4, [[200, -26], [200 + Math.cos(a) * 224, 6 + Math.sin(a) * 68]]); } for (const k of [0.45, 0.72]) { c.strokeStyle = "#e0b050"; c.lineWidth = 1.2; c.beginPath(); c.ellipse(200, 0, 214 * k, 66 * k, 0, 0, Math.PI); c.stroke(); } for (let i = 0; i < 16; i++) { const a = Math.PI * (i + 0.5) / 16; oval(c, "#f4e8c8", 200 + Math.cos(a) * 184, 4 + Math.sin(a) * 57, 6, 3.4, a + 1.57); oval(c, "#c8383c", 200 + Math.cos(a) * 184, 4 + Math.sin(a) * 57, 2.6, 1.6, a + 1.57); } c.restore(); c.strokeStyle = "#e8c67a"; c.lineWidth = 3; c.beginPath(); c.ellipse(200, 6, 214, 66, 0, 0, Math.PI); c.stroke();
  // çini kuşağı
  kut(c, "#1f6a80", 0, 128, W, 34); for (let i = 0; i < 21; i++) { const x = i * 20 + 2; oval(c, "#f2ead6", x, 145, 7.500, 12); oval(c, i % 2 ? "#d8443a" : "#1f6a80", x, 145, 4.6, 8.4); } kut(c, "#e0b860", 0, 126, W, 2.4); kut(c, "#e0b860", 0, 161, W, 2.4);
  // yan pencereler
  for (const x of [34, 366]) { c.fillStyle = "#e8c67a"; c.beginPath(); c.moveTo(x - 23, 122); c.lineTo(x - 23, 74); c.quadraticCurveTo(x, 44, x + 23, 74); c.lineTo(x + 23, 122); c.fill(); c.fillStyle = dusey(c, ["#8ac0dc", "#fbe6bc"], 50, 120); c.beginPath(); c.moveTo(x - 19, 119); c.lineTo(x - 19, 76); c.quadraticCurveTo(x, 50, x + 19, 76); c.lineTo(x + 19, 119); c.fill(); for (const q of [-7, 7]) ciz(c, "#c89a4a", 1.2, [[x + q, 60], [x + q, 119]]); for (const q of [80, 99]) ciz(c, "#c89a4a", 1.2, [[x - 19, q], [x + 19, q]]); }
  // kafesli pencere: padişah buradan dinler
  kutu(c, "#7a4a18", 164, 74, 72, 46, 4); kutu(c, "#e8c050", 166, 76, 68, 42, 3); kut(c, "#1a0a0c", 170, 80, 60, 34); c.save(); c.beginPath(); c.rect(170, 80, 60, 34); c.clip(); for (let i = -4; i < 14; i++) { ciz(c, "#e0b050", 1.7, [[170 + i * 7, 80], [204 + i * 7, 114]]); ciz(c, "#e0b050", 1.7, [[170 + i * 7, 114], [204 + i * 7, 80]]); } c.restore();
  // sedir ve zemin
  kut(c, dusey(c, ["#b02a34", "#6a1420"], 162, 214), 0, 176, W, 44); for (let i = 0; i < 8; i++) { kutu(c, i % 2 ? "#c8923a" : "#1f5a6a", 4 + i * 50, 160, 42, 26, 9); oval(c, "rgba(255,240,200,.35)", 25 + i * 50, 173, 7, 7); } for (let i = 0; i < 50; i++) ciz(c, "#e8c050", 1.4, [[4 + i * 8, 216], [4 + i * 8, 223]]); kut(c, "#e8c050", 0, 213, W, 3);
  kut(c, dusey(c, ["#5a2a1c", "#2a100e"], 220, 300), 0, 220, W, 80); oval(c, "#7a1822", 200, 282, 196, 54); c.strokeStyle = "#e0b050"; c.lineWidth = 1.6; c.beginPath(); c.ellipse(200, 282, 186, 48, 0, 0, TAU); c.stroke();
  return (ARKA = cv);
}
const YER = { 1: [200], 2: [140, 260], 3: [92, 200, 308], 4: [62, 154, 246, 338], 5: [48, 124, 200, 276, 352], 6: [40, 104, 168, 232, 296, 360] };
function otur(g) {   // sadrazam ortada, ötekiler kıdemle yanlarda
  const L = burada(g), s = g.court.sadr; L.sort((a, b) => (b === s) - (a === s)); const n = L.length, on = n > 6 ? Math.ceil(n / 2) : n, out = [];
  const diz = (A, y, b) => { const X = YER[A.length] || A.map((_, i) => 30 + i * 340 / Math.max(1, A.length - 1)), sira = X.map((x, i) => i).sort((i, j) => Math.abs(X[i] - 200) - Math.abs(X[j] - 200)); A.forEach((id, i) => { const x = X[sira[i]]; out.push({ id, x, y: y + Math.abs(x - 200) * 0.03, s: b }); }); };
  if (n > 6) diz(L.slice(on), 218, 88); diz(L.slice(0, on), n > 6 ? 252 : 246, n > 6 ? 98 : n > 5 ? 104 : 116); return out;
}
const sahibi = (g, k) => k === "sadr" ? g.court.sadr : k === "kaptan" ? g.court.kaptan : null;
const fisilti = g => (g.court.plot || 0) >= 22 && g.court.kulakAt !== monthIdx(g) && burada(g).length > 1;
export function kubbeCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), C = g.court; if (azHareket()) t = 1.4; const s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = h - H * s; U.m = { s, ox, oy, g }; c.save(); c.translate(ox, oy); c.scale(s, s); zeminBas(c, arka(), W, H);
  for (const [x, y] of [[110, 92], [290, 92]]) { const q = 1 + 0.08 * Math.sin(t * 6 + x); isik(c, x, y, 66 * q, "255,190,90", 0.42); ciz(c, "#e0b050", 1.2, [[x, 58], [x, y - 10]]); oval(c, "#e8c050", x, y, 9, 11); oval(c, "#fff2c0", x, y + 1, 5.4, 7.4); }
  if (Math.sin(t * 0.6) > 0.2) for (const x of [194, 206]) oval(c, "rgba(255,214,130,.85)", x, 96, 2, 1.4 * (Math.sin(t * 2.3) > 0.96 ? 0.1 : 1));
  const P = U.P = otur(g), E = U.el, fs = fisilti(g), sus = fs ? plotSuspect(g) : null; let hed = null; if (E && E.mov) hed = kim(E.x, E.y); const ids = P.map(p => p.id); if (sus && ids.includes(sus)) { const A = P.filter(p => p.id !== sus).sort((a, b) => Math.abs(a.x - P.find(q => q.id === sus).x) - Math.abs(b.x - P.find(q => q.id === sus).x))[0]; U.fs = A ? { a: P.find(p => p.id === sus), b: A } : null; } else U.fs = null;
  for (const p of P) { const o = C.p[p.id], sec = U.sec === p.id, kn = U.soz && U.soz.id === p.id && now - U.soz.t0 < U.soz.n - 400, z = 1 - cik(k01((now - (U.bas[p.id] || -9e9)) / 450)), f = U.fs && (U.fs.a === p || U.fs.b === p), yon = f ? (U.fs.a.x < U.fs.b.x) === (U.fs.a === p) ? 1 : -1 : p.x < 200 ? 1 : -1, eg = f ? yon * (6 + Math.sin(t * 2) * 2) : 0;
    if (hed === p.id || sec) isik(c, p.x, p.y - p.s * 0.55, p.s * 0.75, hed === p.id && E.k === "katl" ? "255,60,50" : "255,220,130", hed === p.id ? 0.8 : 0.4);
    const bo = p.s * (hed === p.id ? 1.07 : 1), yz = hed === p.id ? { sadr: "gururlu", kaptan: "gururlu", bahsis: "mutlu", katl: "saskin" }[E.k] : duygu(o.sad), kisi = (c, x, y) => drawTalker(c, x, y, bo, "sen", { look: PASHA_LOOK(p.id), t: t + p.x, dir: yon, seed: p.x, talk: kn ? 1 : f ? 0.4 : 0, expr: yz });
    if (kn) kisi(c, p.x + eg, p.y - z * 7); else seyrek(c, "kb" + p.id, p.x + eg, p.y - z * 7, [bo * 0.9, bo * 1.4, bo * 0.9, bo * 0.12], [Math.round(bo), yon, yz, f].join(), c => kisi(c, 0, 0));
  }
  if (U.fs) { const x = (U.fs.a.x + U.fs.b.x) / 2, y = Math.min(U.fs.a.y - U.fs.a.s, U.fs.b.y - U.fs.b.s) + 8 + Math.sin(t * 2) * 2; U.fs.x = x; U.fs.y = y; isik(c, x, y, 26, "255,90,70", 0.5 + 0.2 * Math.sin(t * 4)); kutu(c, "#2a0c12", x - 17, y - 10, 34, 20, 10); c.strokeStyle = "#ff8a6a"; c.lineWidth = 1.4; c.stroke(); for (let i = 0; i < 3; i++) oval(c, "#ffd0b0", x - 8 + i * 8, y + Math.sin(t * 6 - i) * 2, 2.4, 2.4); }
  // masa ve eşyalar
  kutu(c, "rgba(10,2,4,.45)", 98, 282, 204, 14, 7); kutu(c, dusey(c, ["#a86a34", "#5a2e14"], 252, 294), 100, 252, 200, 40, 9); c.strokeStyle = "#e8c67a"; c.lineWidth = 1.6; c.stroke(); c.font = "700 9.500px Cormorant Garamond, Georgia, serif"; c.textAlign = "center"; c.textBaseline = "alphabetic";
  for (const k in ESYA) { const e = ESYA[k], sh = sahibi(g, k), p = sh && P.find(q => q.id === sh), tas = E && E.k === k && E.mov; let x = e.x, y = MY, bz = 1; oval(c, "rgba(30,8,4,.45)", e.x, MY, 14, 12); c.fillStyle = "#ffe8b8"; c.fillText(e.ad(), e.x, 289); if (p) { x = p.x + p.s * 0.17; y = p.y - p.s * 0.2; bz = 0.72; } e.X = x; e.Y = y; e.uzak = sh && !p; if (e.uzak) { c.globalAlpha = 0.35; esya(c, k, e.x, MY, 0.9, t); c.globalAlpha = 1; continue; } if (tas) continue;
    const G = U.geri; if (G && G.k === k) { const u = cik(k01((now - G.t) / 300)); if (u >= 1) U.geri = null; else { x = G.x + (x - G.x) * u; y = G.y + (y - G.y) * u; } } if (!sh && k !== "bahsis" && k !== "katl") isik(c, x, y, 24, "255,230,140", 0.5 + 0.3 * Math.sin(t * 4)); esya(c, k, x, y, bz, t); }
  kaCiz(c, t, g, P, !E && !U.fs);
  if (E && E.mov) { isik(c, E.x, E.y - 8, 34, E.k === "katl" ? "255,70,60" : "255,230,150", 0.6); esya(c, E.k, E.x, E.y - 8, 1.5, t); if (!hed && (E.k === "sadr" || E.k === "kaptan") && sahibi(g, E.k) && E.y > 246) { c.strokeStyle = "#ffe48a"; c.lineWidth = 2; c.beginPath(); c.roundRect(100, 252, 200, 40, 9); c.stroke(); } }
  if (!U.ogr && !E && P.length) { const u = (t * 0.32) % 1, a = ESYA.bahsis, p = P[P.length > 1 ? 1 : 0], q = cik(k01(u / 0.8)), x = a.X + (p.x - a.X) * q, y = a.Y + (p.y - p.s * 0.5 - a.Y) * q; c.globalAlpha = Math.sin(u * Math.PI) * 0.85; esya(c, "bahsis", x, y, 1.1, t); oval(c, "rgba(255,250,230,.5)", x + 4, y + 10, 9, 9); c.globalAlpha = 1; }
  if (U.soz && now - U.soz.t0 < U.soz.n) { const p = P.find(q => q.id === U.soz.id); if (p) { const a = (now - U.soz.t0) / U.soz.n; bubble(c, clamp(p.x, 92, 308), p.y - p.s * 1.02, U.soz.x, Math.min(1, a * 12, (1 - a) * 8), Math.max(12, 13.5 / s)); } } kaSoz(c, t, s);
  c.restore();
  if (!cv.dataset.kb) { cv.dataset.kb = 1; const yer = e => { const r = cv.getBoundingClientRect(), M = U.m; return [(e.clientX - r.left - M.ox) / M.s, (e.clientY - r.top - M.oy) / M.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = yer(e); let en = null, m = 21; for (const k in ESYA) { const q = ESYA[k]; if (q.uzak) continue; const d = Math.hypot(q.X - x, q.Y - y); if (d < m) { m = d; en = k; } } U.el = { k: en, x, y, x0: x, y0: y, mov: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = yer(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { E.mov = true; U.ogr = 1; sound(E.k === "bahsis" ? "coin" : "tik"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; [E.x, E.y] = yer(e); const g = U.m.g;
      if (E.mov) { const id = kim(E.x, E.y), sh = sahibi(g, E.k); if (id && id !== sh) { U.sec = id; U.bas[id] = performance.now(); return ac("kb-ver", E.k + ":" + id); } if (!id && sh && E.y > 240) return ac("kb-ver", "azl:" + sh); U.geri = { k: E.k, x: E.x, y: E.y - 8, t: performance.now() }; return sound("tap"); }
      if (U.fs && Math.hypot(U.fs.x - E.x, U.fs.y - E.y) < 26) return ac("kb-kulak"); const ka = !E.mov && kaTut(g, E.x, E.y); if (ka) { U.soz = null; return ac("kb-an", ka); } const id = kim(E.x, E.y); if (id) { konus(g, id); U.bas[id] = performance.now(); sound("tap"); return ac("kb-sec", id); } if (Math.abs(E.x - 200) < 38 && E.y > 70 && E.y < 122) sound("tik"); }); }
}
function kim(x, y) { let en = null, m = 1e9; for (const p of U.P) { const d = Math.hypot(p.x - x, (p.y - p.s * 0.5 - y) * 0.8); if (d < p.s * 0.46 && d < m) { m = d; en = p.id; } } return en; }
export const kubbeTut = () => !!(U.el && U.el.mov);
export const kubbeBirak = () => { U.el = null; U.soz = null; };
export function kubbeIs(g, name, arg) {   // sayfanın kendi işleri; dönüş: söylenecek söz
  if (name === "kb-sec") { if (arg && g.court.p[arg]) { if (U.sec !== arg) konus(g, arg); U.sec = arg; } return ""; }
  if (name === "kb-an") return arg.hep ? _t`Divanın ${arg.n} anı tamam! Şan +6, altın +${arg.altin}` : arg.ilk ? _t`Divanda yeni an: ${arg.n}/8` : "";
  if (name === "kb-kulak") { const C = g.court, s = plotSuspect(g); if (!fisilti(g) || !s) return ""; C.kulakAt = monthIdx(g); C.plot = clamp((C.plot || 0) - 5, 0, 100); U.sec = s; return _t`Kulak kabarttın: ${PASHAS[s].short} arkandan konuşuyor. Fısıltı kesildi.`; }
  return null;
}
export function kubbeSayfa(g) {
  const C = g.court, L = alivePashas(g); if (!L.length) return ""; if (!L.includes(U.sec)) U.sec = L.includes(C.sadr) ? C.sadr : L[0];
  const id = U.sec, P = C.p[id], A = armyOfPasha(g, id), c = scaledCost(g, 10), gm = C.sadr === id || C.kaptan === id;
  const d = (k, ic, ad, z = {}) => `<button type="button" class="al-d${z.s || ""}" data-rwp="${k}:${id}"${z.k ? ` disabled title="${esc(z.k)}"` : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${z.c ? `<u>${sayi(z.c)}</u>` : ""}</button>`;
  const o = (ic, ad, v, kir) => `<div class="al-o${kir ? " kirik" : ""}">${simgeSvg(ic)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i></div>`, b = (ic, ad, v) => `<span title="${esc(ad)}">${simgeSvg(ic)}<b>${v}</b><small>${esc(ad)}</small></span>`;
  const t = (tab, ic, ad) => `<button type="button" class="al-d" data-rw="court-tam" data-arg="${tab}">${simgeSvg(ic)}<b>${esc(ad)}</b></button>`;
  return `<div class="im al kb"><div class="im-l"><canvas id="kb-cv" aria-label="${esc(_t("Kubbealtı"))}"></canvas></div><div class="im-r">
    <div class="al-yz" data-bl="${esc(_t("Vezirler"))}" data-bi="konus">${L.map(q => `<button type="button" class="${q === id ? "on" : ""}" data-rw="kb-sec" data-arg="${q}" aria-label="${esc(PASHAS[q].name)}"><img src="${yuz(q, C.p[q].sad)}" alt=""></button>`).join("")}</div>
    <div class="al-k" data-bl="${esc(_t("Vezirler"))}" data-bi="tac"><div class="al-b"><img src="${yuz(id, P.sad)}" alt=""><div><b>${esc(PASHAS[id].name)}</b><small>${esc(gorev(g, id))} · ${esc(_t`${pashaAge(g, id)} yaşında`)}${A ? " · " + esc(PROV[A.p].name) : ""}</small></div></div>
      <div class="al-os">${o("hediye", _t("Sadakat"), P.sad, P.sad < 30)}</div><div class="kb-b">${b("kilic", _t("Sevk"), P.sevk)}${b("divan", _t("Siyaset"), P.siyaset)}${b("gemi", _t("Deniz"), P.deniz)}</div>
      <div class="al-ds">${d("konus", "konus", _t("Baş başa konuş"), { s: " ana", k: pasaLock(g, id) })}${d("bahsis", "kese", _t("Bahşiş"), { c, k: g.c.osm.gold < c && _t("Hazine yetmiyor.") })}${C.sadr !== id ? d("sadr", "terazi", _t("Sadrazam yap")) : ""}${C.kaptan !== id ? d("kaptan", "gemi", _t("Kaptan yap")) : ""}${gm ? d("azl", "geri", _t("Azlet")) : ""}${d("katl", "kilic", _t("Katlettir"), { s: " kb-kan" })}</div></div>
    <div class="al-m" data-bl="${esc(_t("Meclis"))}" data-bi="divan">${C.plot != null ? o("kulak", _t("Fesat"), C.plot, C.plot >= 30) : ""}<div class="al-ds">${t("pad", "tac", _t("Padişah"))}${t("tas", "harita", _t("Taşra"))}${t("mec", "cami", _t("Meclis"))}${t("sar", "kapi", _t("Saray"))}</div></div></div></div>`;
}
window.__kb = { U, ESYA, MY };
