// Yeniçeri Ocağı sayfası (1.88): kışla avlusu, ortada kazan. Kurallar ocak.js'te; burada yalnız sahne, çorba ve düğmeler var.
import { zemin as zeminBas } from "./katman.js";
import { disari, DIS_RENK, pencereden } from "./sahnehava.js";
import { _t } from "./i18n.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx, fmtN } from "./realm.js";
import { ensureOcak, ULUFE } from "./ocak.js";
import { scaledCost, drillCost } from "./court.js";
import { ocakLock } from "./ikna.js";
import { person, bubble } from "./life.js";
import { drawTalker } from "./talker.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik, has } from "./canli.js";
import { klaCiz, klaSoz, klaTut, klaBassiz } from "./kislaan.js";

const TAU = Math.PI * 2, W = 400, H = 300, KX = 200, KY = 208, TUR = 5;
const U = { m: null, a: -0.6, don: 0, tut: 0, son: null, sic: [], ates: -9e9, davul: -9e9, bay: 0, soz: null, afiyet: -9e9, ses: 0 };
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const dusey = (c, L, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => q.addColorStop(i / (L.length - 1), r)); return q; };

let ARKA = null;
function arka(kot, mv = "") {   // kar: dam, avlu ve revak beyaz; gök kapalı
  const kis = mv === "kis", R = DIS_RENK[mv]; if (ARKA && ARKA.kot === kot && ARKA.mv === mv) return ARKA.cv; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3);
  kut(c, dusey(c, kot ? kis ? ["#2a2438", "#6a4650", "#b87a5a"] : ["#2a1a34", "#8a3a34", "#e0803a"] : [R[0], mv ? R[1] : "#f8e2b4"], 0, 130), 0, 0, W, 140);
  if (!kis) oval(c, kot ? "#ffb060" : "#fff4cc", 318, 46, 15, 15); for (const [x, y, s] of [[60, 34, 1], [220, 24, 0.7]]) for (let i = 0; i < 4; i++) oval(c, kot ? "rgba(90,40,60,.55)" : "rgba(255,255,255,.75)", x + i * 15 * s, y - (i % 2) * 6 * s, 16 * s, 8 * s);
  // uzakta cami
  c.fillStyle = kot ? "#4a2438" : "#9ab0b8"; c.beginPath(); c.arc(92, 96, 26, Math.PI, 0); c.fill(); c.fillRect(56, 95, 72, 30); for (const x of [48, 134]) { c.fillRect(x - 2.5, 48, 5, 76); c.beginPath(); c.moveTo(x - 4, 49); c.lineTo(x, 34); c.lineTo(x + 4, 49); c.fill(); }
  // kışla: revak ve kiremit çatı
  kut(c, kot ? "#8a5444" : "#e8d2a8", 0, 112, W, 76); c.fillStyle = kot ? "#6a2420" : "#b84e36"; c.beginPath(); c.moveTo(-4, 114); c.lineTo(10, 94); c.lineTo(390, 94); c.lineTo(404, 114); c.fill(); for (let i = 0; i < 34; i++) ciz(c, "rgba(60,10,8,.28)", 1, [[12 + i * 11.4, 95], [i * 12.2, 113]]); if (kis) { c.fillStyle = kot ? "#c8c0cc" : "#f3f6f9"; c.beginPath(); c.moveTo(-4, 108); c.lineTo(9, 91); c.lineTo(391, 91); c.lineTo(404, 108); for (let i = 0; i < 17; i++) c.quadraticCurveTo(392 - i * 24, 104 + has(i + 3) * 11, 380 - i * 24, 107); c.fill(); for (let i = 0; i < 26; i++) { const X = 8 + i * 15.6, b = 4 + has(i * 3) * 7; c.fillStyle = "rgba(226,240,250,.9)"; c.beginPath(); c.moveTo(X - 1.6, 115); c.lineTo(X, 115 + b); c.lineTo(X + 1.6, 115); c.fill(); } } kut(c, "#7a3424", 0, 113, W, 3);
  for (let i = 0; i < 9; i++) { const x = 24 + i * 44; if (i === 4) continue; c.fillStyle = kot ? "#3a1a1c" : "#8a5c3c"; c.beginPath(); c.moveTo(x - 15, 188); c.lineTo(x - 15, 146); c.quadraticCurveTo(x, 118, x + 15, 146); c.lineTo(x + 15, 188); c.fill(); kutu(c, kot ? "#f0a040" : "#5a3422", x - 7, 152, 14, 20, 6); ciz(c, "rgba(30,8,4,.5)", 1, [[x, 152], [x, 172]]); kut(c, kot ? "#a87058" : "#f6e6c4", x + 16, 128, 12, 60); kutu(c, "#c8a468", x + 14, 124, 16, 6, 2); }
  c.fillStyle = "#6a2a1e"; c.beginPath(); c.moveTo(172, 188); c.lineTo(172, 134); c.quadraticCurveTo(200, 100, 228, 134); c.lineTo(228, 188); c.fill(); c.fillStyle = "#4a1a12"; c.beginPath(); c.moveTo(178, 188); c.lineTo(178, 138); c.quadraticCurveTo(200, 111, 222, 138); c.lineTo(222, 188); c.fill(); ciz(c, "#c89a4a", 1.4, [[200, 122], [200, 188]]); for (const x of [186, 214]) for (const y of [146, 160, 174]) oval(c, "#e8c050", x, y, 1.7, 1.7);
  kut(c, dusey(c, kot ? kis ? ["#8a8090", "#4a3e4c"] : ["#7a4a3a", "#3a1e1c"] : kis ? ["#eef2f6", "#c3cfdb"] : ["#d8b27a", "#a87a4a"], 186, 300), 0, 186, W, 114); for (let i = 0; i < 90; i++) oval(c, `rgba(${i % 2 ? kis ? "255,255,255" : "255,236,190" : kis ? "80,100,130" : "70,36,16"},${kis && i % 2 ? 0.5 : 0.16})`, has(i) * W, 192 + has(i + 40) * 106, 3 + has(i + 9) * 7, 1.6); 
  // nişan sancağı direkleri
  for (const x of [22, 378]) { kut(c, "#6a3a1e", x - 2, 40, 4, 160); oval(c, "#e8c050", x, 38, 4, 5); if (kis) oval(c, "#f3f6f9", x, 199, 9, 3); }
  if (kis) { oval(c, "rgba(120,84,56,.55)", 200, 286, 84, 15); oval(c, "rgba(96,62,40,.6)", 200, 288, 64, 11); }   // ateşin çevresinde kar erimiş
  ARKA = { kot, mv, cv }; return cv;
}
function sancak(c, x, d, t) { c.save(); c.translate(x, 46); c.scale(d, 1); for (const [y, r] of [[0, "#c8242e"], [17, "#e8b830"]]) { c.fillStyle = r; c.beginPath(); c.moveTo(2, y); for (let i = 0; i <= 10; i++) c.lineTo(2 + i * 5.2, y + Math.sin(t * 4 - i * 0.7) * i * 0.35); for (let i = 10; i >= 0; i--) c.lineTo(2 + i * 5.2, y + 17 + Math.sin(t * 4 - i * 0.7) * i * 0.35); c.fill(); } const w = Math.sin(t * 4 - 3) * 1.6; c.strokeStyle = "#fff4d0"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(20, 11 + w); c.lineTo(28, 17 + w); c.moveTo(20, 25 + w); c.lineTo(28, 17 + w); c.lineTo(36, 9 + w); c.moveTo(28, 17 + w); c.lineTo(36, 25 + w); c.stroke(); c.restore(); }
function nefer(c, x, y, i, t, kot, now) {
  const a = (now - U.ates - i * 110) / 1000, dav = now - U.davul < 1800, kalk = a > -0.3 && a < 1.5 ? k01((a + 0.3) / 0.25) * (1 - k01((a - 1.1) / 0.4)) : 0, afi = now - U.afiyet < 3600;
  person(c, x, y, 84, { act: afi ? "talk" : kot ? "talk" : "stand", say: kot && !afi ? Math.sin(t * 2 + i * 2) > 0 : false, t: t + i, dir: i < 4 ? 1 : -1, hat: klaBassiz(i) ? "takke" : "bork", robe: ["#8a2430", "#2a4a7a", "#2a6a4a"][i % 3], sash: "#e8c050", seed: i, kal: 1, yav: "oc" + i + (y < 210 ? "a" : "") + (klaBassiz(i) ? "b" : "") });
  const bob = dav ? Math.abs(Math.sin(now / 110 + i)) * 2 : 0, q = -1.35 + (kot ? 0.35 * Math.sin(t * 3 + i) : 0) * 0.4 + kalk * (i < 4 ? 0.35 : -0.35) , bx = x + (i < 4 ? 9 : -9), by = y - 34 - bob - kalk * 12; c.save(); c.translate(bx, by); c.rotate(i < 4 ? q + 0.0 : -Math.PI - q); if (afi) { c.restore(); kutu(c, "#e8c050", x + (i < 4 ? 5 : -15), y - 44 - Math.abs(Math.sin(t * 3 + i)) * 8, 10, 5, 2.5); return; }
  kutu(c, "#6a3a1a", -14, -2.4, 26, 5, 2); kutu(c, "#5a6068", 6, -1.8, 34, 2.8, 1); kut(c, "#e8c050", 10, -2.4, 2, 4.4); if (a > 0 && a < 0.14) { isik(c, 44, 0, 20, "255,200,90", 0.9); oval(c, "#fff2b0", 46, 0, 9, 4); }
  if (a > 0 && a < 1.5) for (let k = 0; k < 6; k++) { const u = a / 1.5; oval(c, `rgba(236,230,222,${(1 - u) * 0.55})`, 48 + u * 30 + has(k + i) * 14, (has(k * 3 + i) - 0.5) * 26 * u - u * 5, 5 + u * 13, 5 + u * 11); } c.restore();
}
export function kislaCiz(cv, c, w, h, t, g, ac) {
  const O = ensureOcak(g), now = performance.now(), kot = O.moral < 30; if (azHareket()) t = 1.3;
  const s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = h - H * s; U.m = { s, ox, oy }; c.save(); c.translate(ox, oy); c.scale(s, s); const mv = disari(g); zeminBas(c, arka(kot, mv), W, H); sancak(c, 22, 1, t); sancak(c, 378, -1, t);
  for (let i = 0; i < 8; i++) if (i !== 3 && i !== 4) nefer(c, 30 + i * 48.5, 226 - Math.abs(i - 3.5) * 1.5, i, t, kot, now); nefer(c, 158, 206, 3, t, kot, now); nefer(c, 242, 206, 4, t, kot, now);
  // ateş ve kazan
  const pis = O.corAt === monthIdx(g), al = k01(U.don / TUR); isik(c, KX, 270, 100, "255,130,40", 0.4 + Math.sin(t * 6) * 0.06); for (const [x, q] of [[-24, 0.25], [0, -0.1], [24, -0.3]]) { c.save(); c.translate(KX + x, 288); c.rotate(q); kutu(c, "#6a3a1c", -20, -4, 40, 8, 4); oval(c, "#d8a060", 20, 0, 2.4, 4); c.restore(); } for (let i = 0; i < 9; i++) { const x = KX - 40 + i * 10, b = 17 + 7 * Math.abs(Math.sin(t * 7 + i * 1.9)); oval(c, ["#e0401c", "#f88a28", "#ffd860"][i % 3], x, 284 - b * 0.7, 6, b); }
  const eg = kot ? Math.sin(t * 5) * 0.03 + 0.07 : 0; c.save(); c.translate(KX, 250); c.rotate(eg); c.translate(-KX, -250);
  for (const d of [-1, 1]) { c.strokeStyle = "#c8782c"; c.lineWidth = 5; c.beginPath(); c.arc(KX + d * 57, KY + 14, 10, 0, TAU); c.stroke(); }
  c.fillStyle = (() => { const q = c.createLinearGradient(KX - 60, 0, KX + 60, 0); q.addColorStop(0, "#7a3a14"); q.addColorStop(0.3, "#e89a4a"); q.addColorStop(0.55, "#c06a26"); q.addColorStop(1, "#5a240c"); return q; })(); c.beginPath(); c.moveTo(KX - 54, KY); c.bezierCurveTo(KX - 68, KY + 34, KX - 48, KY + 58, KX - 18, KY + 60); c.lineTo(KX + 18, KY + 60); c.bezierCurveTo(KX + 48, KY + 58, KX + 68, KY + 34, KX + 54, KY); c.fill();
  oval(c, "#f0b060", KX, KY, 59, 17); oval(c, "#5a240c", KX, KY, 53, 13.500); oval(c, al >= 1 || pis ? "#e8b050" : "#c88a3a", KX, KY + 1.5, 49, 11); for (let i = 0; i < 7; i++) { const q = U.a * 0.7 + i * 0.9, r = 0.35 + has(i) * 0.5; oval(c, ["#d8482a", "#5a8a3a", "#fff0c0"][i % 3], KX + Math.cos(q) * 44 * r, KY + 1.5 + Math.sin(q) * 9.500 * r, 3, 1.6); } c.strokeStyle = "rgba(255,236,190,.6)"; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 22; i++) { const q = U.a - i * 0.3, r = 1 - i / 26; c.lineTo(KX + Math.cos(q) * 40 * r, KY + 1.5 + Math.sin(q) * 8.500 * r); } c.stroke();
  for (let i = 0; i < 5; i++) { const u = (t * 0.7 + has(i)) % 1; c.strokeStyle = `rgba(255,240,200,${1 - u})`; c.lineWidth = 1; c.beginPath(); c.ellipse(KX + (has(i * 3) - 0.5) * 74, KY + 1 + (has(i * 5) - 0.5) * 12, u * 5, u * 2.4, 0, 0, TAU); c.stroke(); }
  // kepçe: parmakla döner
  const kx = KX + Math.cos(U.a) * 38, ky = KY + 1 + Math.sin(U.a) * 8, tx = KX + Math.cos(U.a) * 58, ty = KY - 62 + Math.sin(U.a) * 8; ciz(c, "#4a2410", 7, [[kx, ky], [tx, ty]]); ciz(c, "#b8763a", 4.6, [[kx, ky], [tx, ty]]); oval(c, "#e8c050", tx, ty, 5, 5); oval(c, "rgba(255,236,190,.55)", kx, ky + 1, 11, 3.2); if (U.tut) isik(c, tx, ty, 24, "255,230,150", 0.7);
  c.fillStyle = "#f0b060"; c.beginPath(); c.ellipse(KX, KY, 59, 17, 0, 0.1, Math.PI - 0.1); c.ellipse(KX, KY, 53, 13.500, 0, Math.PI - 0.1, 0.1, true); c.fill(); oval(c, "#ffe0a0", KX - 26, KY + 30, 5, 14, 0.2); c.restore();
  for (let i = 0; i < 6; i++) { const u = (t * 0.22 + i / 6) % 1; oval(c, `rgba(255,250,240,${0.3 * Math.sin(u * Math.PI)})`, KX - 26 + i * 10 + Math.sin(u * 6 + i) * 8, KY - 10 - u * 92, 7 + u * 13, 6 + u * 9); }
  if (!pis && (U.tut || U.don > 0) && al < 1) { c.lineWidth = 6; c.strokeStyle = "rgba(30,8,4,.55)"; c.beginPath(); c.arc(KX, KY - 96, 15, 0, TAU); c.stroke(); c.strokeStyle = "#ffd860"; c.beginPath(); c.arc(KX, KY - 96, 15, -Math.PI / 2, -Math.PI / 2 + al * TAU); c.stroke(); }
  else if (!pis && !U.don && now - U.afiyet > 4000) { const u = (t * 0.35) % 1, q = u * TAU, x = KX + Math.cos(q) * 30, y = KY - 30 + Math.sin(q) * 9; c.globalAlpha = 0.9 * Math.sin(u * Math.PI); c.strokeStyle = "#fff4cc"; c.lineWidth = 2.4; c.beginPath(); c.ellipse(KX, KY - 30, 30, 9, 0, 0, q); c.stroke(); oval(c, "#fff4cc", x, y, 5, 5); c.globalAlpha = 1; }
  U.sic = U.sic.filter(p => now - p.t < 700); for (const p of U.sic) { const u = (now - p.t) / 700; oval(c, "#e8b050", p.x + p.vx * u, p.y - p.vy * u + 120 * u * u, 3 * (1 - u) + 1, 3 * (1 - u) + 1); }
  pencereden(c, t, mv, c => c.rect(0, 0, W, H), 0, 0, W, H, 60);
  // davul
  const dv = k01(1 - (now - U.davul) / 260); c.save(); c.translate(52, 284); c.scale(1 + dv * 0.08, 1 - dv * 0.1); oval(c, "rgba(20,4,4,.35)", 0, 4, 34, 6); kutu(c, dusey(c, ["#c8303a", "#7a141c"], -34, 2), -28, -34, 56, 36, 6); for (let i = 0; i < 5; i++) ciz(c, "#f0d090", 1.6, [[-26 + i * 11, -30], [-20 + i * 11, 0], [-15 + i * 11, -30]]); oval(c, "#e8c050", 0, -34, 30, 9); oval(c, "#f8ecd0", 0, -35, 26, 7); ciz(c, "#7a4a20", 3.4, [[-8, -38 + dv * 3], [-24, -54 - (1 - dv) * 6]]); oval(c, "#7a4a20", -8, -38 + dv * 3, 4, 3.4); c.restore();
  klaCiz(c, t, g, !U.tut && now - U.afiyet > 3600);
  if (now - U.afiyet < 3600) { const u = (now - U.afiyet) / 3600, a = Math.sin(k01(u) * Math.PI); drawTalker(c, 346, 304 + (1 - Math.min(1, a * 3)) * 60, 124, "sen", { look: { full: true, skin: "#c98e68", robe: "#7a2a2a", trim: "#e8c050", inner: "#efe4cc", hat: "kulah", cap: "#f4ede0", mustache: true, beard: "#2a1a10", beardLen: 0.2, age: 36 }, t, dir: -1, talk: 1, expr: "mutlu", seed: 3 }); bubble(c, 336, 186, _t("Padişahım çok yaşa!"), k01(a * 3), Math.max(12, 14 / s)); }
  klaSoz(c, t, s); c.restore();
  if (!cv.dataset.kl) { cv.dataset.kl = 1; const yer = e => { const r = cv.getBoundingClientRect(), M = U.m; return [(e.clientX - r.left - M.ox) / M.s, (e.clientY - r.top - M.oy) / M.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = yer(e), an = klaTut(g, x, y); if (an) return ac("kl-an", an); if (Math.abs(x - KX) < 84 && y > 120 && y < 280) { U.tut = 1; U.son = Math.atan2((y - (KY - 20)) * 2.2, x - KX); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } sound("wood"); } else if (Math.hypot(x - 52, y - 262) < 42) { U.davul = performance.now(); sound("davul"); } else if (y > 130 && y < 236) { if (performance.now() - U.ates > 1800) atesle(); } });
    cv.addEventListener("pointermove", e => { if (!U.tut) return; const [x, y] = yer(e), q = Math.atan2((y - (KY - 20)) * 2.2, x - KX); let d = q - U.son; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; U.son = q; U.a += d; const n0 = Math.floor(U.don * 2); U.don += Math.abs(d) / TAU; if (Math.floor(U.don * 2) !== n0) sound("pour"); if (Math.abs(d) > 0.5) for (let i = 0; i < 2; i++) U.sic.push({ x: KX + Math.cos(U.a) * 44, y: KY, vx: Math.cos(U.a) * 40 + (Math.random() - 0.5) * 20, vy: 40 + Math.random() * 30, t: performance.now() });
      if (U.don >= TUR) { U.tut = 0; U.don = 0; ac("kl-corba"); } });
    for (const q of ["pointerup", "pointercancel"]) cv.addEventListener(q, () => { U.tut = 0; }); }
}
function atesle() { U.ates = performance.now(); for (let i = 0; i < 8; i++) setTimeout(() => sound("dron"), i * 110); }
export const kislaTut = () => !!U.tut;
export const kislaBirak = () => { U.tut = 0; U.don = 0; };
export function kislaTepki(k) { if (k === "tufek") atesle(); else if (k === "ulufe") U.davul = performance.now(); }
// çorba içmek: ayda bir moral verir
export function kislaIs(g, name, arg) {
  if (name === "kl-an") return arg.hep ? _t`Kışlanın ${arg.n} anı tamam! Moral +6, altın +${arg.altin}` : arg.ilk ? _t`Kışlada yeni an: ${arg.n}/8` : "";
  if (name !== "kl-corba") return null; const O = ensureOcak(g), now = monthIdx(g); U.afiyet = performance.now(); if (O.corAt === now) return ""; O.corAt = now; O.moral = clamp(O.moral + 4, 0, 100); return _t("Askerle aynı kazandan çorba içtin. Ocağın morali yükseldi.");
}
export function kislaSayfa(g) {
  const C = g.court, O = ensureOcak(g), now = monthIdx(g), az = n => g.c.osm.gold < n, ay = Math.max(0, O.next - now), tc = scaledCost(g, 14 + O.tufek * 8);
  const o = (ic, ad, v, kir) => `<div class="al-o${kir ? " kirik" : ""}">${simgeSvg(ic)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i></div>`;
  const d = (q, ic, ad, z = {}) => `<button type="button" class="al-d${z.on ? " on" : ""}${z.ana ? " ana" : ""}" data-ock="${q}"${z.k ? ` disabled title="${esc(z.k)}"` : z.t ? ` title="${esc(z.t)}"` : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${z.c ? `<u>${sayi(z.c)}</u>` : ""}</button>`;
  const uk = { tam: ["kese", _t("Tam öde")], bozuk: ["terazi", _t("Bozuk akçe")], gecik: ["kumsaati", _t("Geciktir")] };
  return `<div class="im al kisl"><div class="im-l"><canvas id="kl-cv" aria-label="${esc(_t("Kışla avlusu"))}"></canvas></div><div class="im-r">
    <div class="al-k" data-bl="${esc(_t("Neferler"))}" data-bi="kazan"><div class="al-b"><div><b>${esc(_t("Yeniçeri Ocağı"))}</b><small>${esc(_t`${fmtN(O.mevcud)} nefer`)}</small></div></div><div class="al-os">${o("yildiz", _t("Moral"), O.moral, O.moral < 30)}${o("kalkan", _t("Disiplin"), C.disiplin, C.disiplin < 30)}</div></div>
    <div class="al-k" data-bl="${esc(_t("Neferler"))}" data-bi="kese"><div class="al-h"><em>${esc(_t("Asker maaşı"))} · ${esc(ay ? _t`${ay} ay sonra` : _t("bu ay"))} <u class="kl-p">${scaledCost(g, O.mevcud / 2000)}</u></em>${Object.keys(ULUFE).map(k => d("ulufe:" + k, uk[k][0], uk[k][1], { on: O.pol === k, t: ULUFE[k][1] })).join("")}<small>${esc(ULUFE[O.pol][1])}</small></div></div>
    <div class="al-m" data-bl="${esc(_t("Talim"))}" data-bi="ok"><div class="al-ds">${d("konus:x", "konus", _t("Askere konuş"), { ana: !ocakLock(g) && O.moral < 55, k: ocakLock(g) })}<button type="button" class="al-d" data-rwp="talim:"${az(drillCost(g)) || C.done.drill != null && now - C.done.drill < 2 ? ` disabled title="${esc(az(drillCost(g)) ? _t("Hazine yetmiyor.") : _t("Ocak bu ay zaten talimde. İki ayda bir yapılabilir."))}"` : ""}>${simgeSvg("kilic")}<b>${esc(_t("Meydan talimi"))}</b><u>${sayi(drillCost(g))}</u></button>${d("tufek:x", "ok", _t("Tüfek talimi") + " " + O.tufek + "/3", { c: O.tufek < 3 ? tc : 0, k: O.tufek >= 3 ? _t("Ocak tüfekte ustalaştı.") : az(tc) && _t("Hazine yetmiyor.") })}${d("evlilik:x", "hediye", _t("Evlenme izni"), { on: O.evlilik, t: _t("Moral yükselir; ama kışlalar boşalır, disiplin yavaşça aşınır.") })}${d("ecnebi:x", "kalem", _t("Dışarıdan asker"), { on: O.ecnebi, t: _t("Her ay asker artar; ama disiplin aşınır, kayıtlarda rüşvet döner.") })}<button type="button" class="al-d" data-rw="ocak-tam">${simgeSvg("kitap")}<b>${esc(_t("Ulema ve kanunlar"))}</b></button></div></div></div></div>`;
}
window.__kl = { U };
