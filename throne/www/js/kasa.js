// Hazine sayfası (1.87): solda yaşayan hazine odası, sağda yüzü değişen vergiler. Hesap realm.js finance'ta, kurallar court.js'te.
import { zemin as zeminBas, seyrek } from "./katman.js";
import { disari, DIS_RENK, pencereden } from "./sahnehava.js";
import { _t, isEN, DATE_LOC } from "./i18n.js";
import { esc, clamp, sayi } from "./util.js";
import { finance, upkeep, monthIdx } from "./realm.js";
import { SECTORS, satTarget } from "./devlet.js";
import { POLICIES, scaledCost, esameVar } from "./court.js";
import { drawTalker } from "./talker.js";
import { person } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik, has } from "./canli.js";

const yuzde = v => isEN ? v + "%" : "%" + v;
const TAU = Math.PI * 2, W = 400, H = 300, U = { m: null, sik: [], kac: -9e9, basili: 0, tart: 0 };
const KISA = { tarim: [() => _t("Tarım"), "basak"], ticaret: [() => _t("Çarşı"), "kese"], zanaat: [() => _t("Esnaf"), "cekic"], gumruk: [() => _t("Gümrük"), "gemi"], cizye: [() => _t("Cizye"), "ev"], maden: [() => _t("Maden"), "kazan"] };
const LOOK = {
  tarim: { skin: "#b87e56", robe: "#7a5a32", trim: "#a8843a", inner: "#e0d0a8", hat: "kulah", cap: "#d8c89a", beard: "#6a5a4a", beardLen: 0.5, mustache: true, age: 50 },
  ticaret: { skin: "#d8a67e", robe: "#2a6a5a", trim: "#e8c27a", inner: "#f0e4c8", hat: "sarik", beard: "#3a2414", beardLen: 0.6, mustache: true, age: 44 },
  zanaat: { skin: "#c48a62", robe: "#a8502a", trim: "#c9a24a", inner: "#ece0c4", hat: "takke", cap: "#f0e8d8", beard: "#2a1a10", beardLen: 0.3, mustache: true, age: 34 },
  gumruk: { skin: "#c08860", robe: "#24507a", trim: "#d8b060", inner: "#efe4cc", hat: "kulah", cap: "#b8323a", beard: "#1e1610", beardLen: 0.2, mustache: true, age: 38 },
  cizye: { skin: "#e2b894", robe: "#5a3a6a", trim: "#b8963a", inner: "#ece2cc", hat: "takke", cap: "#2a2430", beard: "#a89a88", beardLen: 0.8, age: 60 },
  maden: { skin: "#a8704a", robe: "#4a4a50", trim: "#8a8a80", inner: "#c8c0b0", hat: "takke", cap: "#6a5a4a", beard: "#1a1410", beardLen: 0.4, mustache: true, age: 36 },
};
const DEFTER = { full: true, skin: "#dcae8c", robe: "#2a4a3a", trim: "#d8b060", inner: "#ece2cc", hat: "kallavi", beard: "#e2ded4", beardLen: 0.8, age: 60 };
const YUZ = {};
export const kasaYuz = (id, r, def) => { const v = satTarget(r, def), e = v >= 66 ? "mutlu" : v >= 48 ? "sakin" : v >= 26 ? "endiseli" : "ofkeli", a = id + e; if (YUZ[a]) return YUZ[a];
  const c = document.createElement("canvas"); c.width = c.height = 112; const x = c.getContext("2d"), q = x.createRadialGradient(56, 42, 4, 56, 56, 72), R = { mutlu: ["#7ab87a", "#1e4a34"], sakin: ["#d8a85a", "#5a3218"], endiseli: ["#d8843a", "#5a2010"], ofkeli: ["#e0503a", "#5a0c10"] }[e]; q.addColorStop(0, R[0]); q.addColorStop(1, R[1]); x.fillStyle = q; x.fillRect(0, 0, 112, 112); const s = 196; drawTalker(x, 56, 63 + s * 0.605, s, "sen", { t: 0.4, expr: e, look: { full: true, ...LOOK[id] } }); return (YUZ[a] = c.toDataURL("image/jpeg", 0.92)); };

// ============================================================ hazine odası
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const dusey = (c, L, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => q.addColorStop(i / (L.length - 1), r)); return q; };
const kemer = (c, x, w, y0, y1) => { c.beginPath(); c.moveTo(x - w, y1); c.lineTo(x - w, y0 + w * 0.8); c.quadraticCurveTo(x - w * 0.9, y0 + w * 0.15, x, y0); c.quadraticCurveTo(x + w * 0.9, y0 + w * 0.15, x + w, y0 + w * 0.8); c.lineTo(x + w, y1); c.closePath(); };
let ARKA = null, YIG = null;
function arka(mv = "") {
  if (ARKA && ARKA.mv === mv) return ARKA; const R = DIS_RENK[mv]; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3);
  kut(c, dusey(c, ["#2a1a1c", "#6a4030"], 0, 214), 0, 0, W, 216);
  for (let y = 0; y < 11; y++) for (let x = -1; x < 11; x++) { const X = x * 42 + (y % 2) * 21, Y = y * 20; c.fillStyle = `rgba(${has(x * 7 + y * 31) > 0.5 ? "255,200,140" : "10,2,4"},${0.03 + has(x + y * 13) * 0.06})`; c.fillRect(X + 0.8, Y + 0.8, 40.4, 18.4); }
  for (const x of [118, 282]) { kut(c, dusey(c, ["#8a5a3c", "#5a3424"], 40, 214), x - 11, 40, 22, 174); kutu(c, "#b8804e", x - 16, 34, 32, 10, 3); kutu(c, "#b8804e", x - 15, 204, 30, 12, 3); kut(c, "rgba(255,220,160,.18)", x - 8, 46, 4, 156); }
  for (const x of [50, 350]) { kemer(c, x, 42, 58, 214); c.fillStyle = "#b8804e"; c.fill(); kemer(c, x, 35, 66, 214); c.fillStyle = dusey(c, x < 200 || mv === "kis" ? [R[0], R[1]] : ["#e8a860", "#fbe2b0"], 66, 200); c.fill(); c.save(); c.clip(); oval(c, mv === "kis" ? R[3] : x < 200 ? mv ? R[2] : "#7a9a5a" : "#a87a4a", x, 214, 60, 24); if (x < 200) { oval(c, mv === "kis" ? "#6a8078" : mv ? "#b8662c" : "#4a7a4a", x - 24, 176, 13, 22); oval(c, mv === "kis" ? "#7a9086" : mv ? "#d0923a" : "#5a8a52", x + 26, 180, 12, 18); if (mv === "kis") { oval(c, "#f3f6f8", x - 25, 161, 9, 7); oval(c, "#f3f6f8", x + 25, 168, 8, 6); } } else for (const k of [-20, 0, 20]) { c.fillStyle = "#c8483c"; c.beginPath(); c.moveTo(x + k - 13, 192); c.lineTo(x + k, 164); c.lineTo(x + k + 13, 192); c.fill(); if (mv === "kis") { c.fillStyle = "#f3f6f8"; c.beginPath(); c.moveTo(x + k - 6, 177); c.lineTo(x + k, 163); c.lineTo(x + k + 6, 177); c.quadraticCurveTo(x + k + 3, 173, x + k, 177); c.quadraticCurveTo(x + k - 3, 173, x + k - 6, 177); c.fill(); } } c.restore(); }
  kemer(c, 200, 54, 48, 214); c.fillStyle = "#1c0e10"; c.fill(); c.save(); c.clip(); for (let r = 0; r < 3; r++) { const y = 104 + r * 38; kut(c, "#7a4a26", 140, y, 120, 5); for (let i = 0; i < 5; i++) { const x = 156 + i * 22, k = Math.floor(has(r * 5 + i) * 3); if (k === 0) { kutu(c, "#9a5a2a", x - 9, y - 16, 18, 16, 3); kut(c, "#e8c67a", x - 9, y - 10, 18, 2); } else if (k === 1) { oval(c, "#c8a06a", x, y - 8, 8, 9); kut(c, "#8a5a2a", x - 4, y - 18, 8, 3); } else { oval(c, "#e8c050", x, y - 13, 7, 6); kut(c, "#e8c050", x - 1.500, y - 10, 3, 8); oval(c, "#e8c050", x, y - 1.500, 5, 2); } } } c.restore();
  kut(c, dusey(c, ["#7a5038", "#321a14"], 214, 300), 0, 214, W, 86); for (let i = -6; i < 15; i++) ciz(c, "rgba(20,6,4,.35)", 1, [[200 + (i - 4) * 34, 214], [200 + (i - 4) * 74, 300]]); for (const y of [230, 252, 278]) ciz(c, "rgba(20,6,4,.35)", 1, [[0, y], [W, y]]);
  cv.mv = mv; return (ARKA = cv);
}
const boyu = gold => gold <= 0 ? 0 : clamp(Math.log10(1 + gold / 60) * 0.42, 0.08, 1);
function yigin(k) {   // altın yığını: boy değişmedikçe bir kez çizilir
  const key = Math.round(k * 24); if (YIG && YIG.key === key) return YIG.cv; k = key / 24;
  const cv = document.createElement("canvas"); cv.width = 780; cv.height = 510; const c = cv.getContext("2d"); c.scale(3, 3); c.translate(130, 160); const w = 34 + k * 84, h = 10 + k * 106;
  oval(c, "rgba(10,2,2,.5)", 0, 1, w + 10, 10); const L = []; const n = Math.round(60 + k * 460);
  c.fillStyle = "#b87818"; c.beginPath(); c.moveTo(-w, 0); for (let i = 0; i <= 40; i++) { const a = -1 + i / 20; c.lineTo(a * w * 0.97, -(1 - Math.pow(Math.abs(a), 0.72)) * h); } c.quadraticCurveTo(0, 12, -w, 0); c.fill();
  for (let i = 0; i < n; i++) { const a = has(i * 7 + 2) * 2 - 1, x = a * Math.pow(Math.abs(a), 0.25) * w, ust = (1 - Math.pow(Math.abs(x) / w, 0.72)) * h, y = i % 4 ? has(i * 3 + 1) : 1; L.push([x, -y * ust + (1 - y) * (1 - Math.abs(x) / w) * 5, has(i + 9)]); } L.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of L) { const a = 5 + r * 1.6, q = (r - 0.5) * 1.1; oval(c, "#9a5e10", x, y + 1.6, a, a * 0.5, q); oval(c, r > 0.6 ? "#ffdf7a" : r > 0.25 ? "#f4c040" : "#e0a428", x, y, a, a * 0.5, q); oval(c, "rgba(150,90,10,.35)", x, y, a * 0.6, a * 0.28, q); }
  if (k > 0.35) { for (const [x, y, r] of [[-w * 0.36, -h * 0.34, "#d8344a"], [w * 0.3, -h * 0.42, "#2a9a8a"], [0.1 * w, -h * 0.16, "#5a6ad8"]]) { c.fillStyle = r; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x - 3, y - 5); c.lineTo(x + 3, y - 5); c.lineTo(x + 6, y); c.lineTo(x, y + 7); c.fill(); c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.moveTo(x - 3, y - 5); c.lineTo(x, y); c.lineTo(x - 6, y); c.fill(); } }
  if (k > 0.6) { const x = -w * 0.1, y = -h * 0.98; oval(c, "#ffe48a", x, y - 12, 9, 8); kut(c, "#e8b030", x - 1.5, y - 7, 3, 9); oval(c, "#e8b030", x, y + 2, 7, 2.6); oval(c, "#a86a14", x, y - 17, 8, 2.4); }
  YIG = { key, cv }; return cv;
}
function hamal(c, x, y, dir, t, yuk, seed, robe) {
  person(c, x, y, 82, { act: "walk", t, dir, seed, robe, hat: seed % 2 ? "takke" : "sarik", beard: "#3a2414", kal: 1, yav: "ks" + seed }); if (!yuk) return;
  const b = Math.abs(Math.sin(t * 6.5 + seed)) * 1.5; c.save(); c.translate(x - dir * 10, y - 60 - b); c.rotate(-dir * 0.25); oval(c, "#a87a42", 0, 0, 12, 15); oval(c, "#d0a062", -2, -2, 9, 12); kut(c, "#7a4a1e", -5, -17, 10, 4); oval(c, "#d0a062", 0, -19, 6, 3.4); oval(c, "#e8b030", 0, 1, 4.6, 4.6); oval(c, "#ffe48a", -0.6, 0.4, 3, 3); c.restore();
}
function fare(c, x, y, dir, t, para) {
  c.save(); c.translate(x, y - Math.abs(Math.sin(t * 14)) * 1.6); c.scale(dir * 1.25, 1.25); oval(c, "rgba(10,2,2,.4)", 0, 3, 14, 2.6); c.strokeStyle = "#c08a80"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-10, -2); c.quadraticCurveTo(-20, -4 + Math.sin(t * 9) * 5, -26, -9); c.stroke(); oval(c, "#6a5a5a", -2, -5, 11, 7); oval(c, "#7a6a68", 8, -6, 7, 5.4); oval(c, "#d8a098", 5, -12, 3.6, 4); oval(c, "#7a6a68", 5, -12, 2, 2.4); oval(c, "#ff4a3a", 10, -7.4, 1.4, 1.4); oval(c, "#e8a0a0", 15, -5, 1.5, 1.3); if (para) { oval(c, "#a86a14", 16, -4, 5, 5); oval(c, "#ffd860", 15.4, -4.6, 4.2, 4.2); } c.restore();
}
const hesap = g => { const F = finance(g), gi = upkeep(g, g.player); return { F, gel: F.total, gid: gi, net: F.total - gi }; };
const bin = n => Math.round(n).toLocaleString(DATE_LOC);
const levha = (c, x, y, s, r) => { c.font = "700 17px Cormorant Garamond, Georgia, serif"; const w = c.measureText(s).width + 20; ciz(c, "#e8c67a", 1.2, [[x - w / 2 + 8, y - 15], [x, y - 26], [x + w / 2 - 8, y - 15]]); kutu(c, "#e8c67a", x - w / 2 - 1.5, y - 16.500, w + 3, 27, 6); kutu(c, "#3a1a10", x - w / 2, y - 15, w, 24, 5); c.fillStyle = r; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, x, y - 2.500); };
const fareSay = g => { const r = g.court.rusvet || 0; return r < 12 ? 0 : r < 35 ? 1 : r < 60 ? 2 : 3; };
export function kasaCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), D = hesap(g), gold = g.c[g.player].gold; if (azHareket()) t = 1.7;
  const s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = h - H * s, B = (U.m = { s, ox, oy, F: [] }).F; c.save(); c.translate(ox, oy); c.scale(s, s); const mv = disari(g); zeminBas(c, arka(mv), W, H); for (const x of [50, 350]) pencereden(c, t, mv, c => kemer(c, x, 35, 66, 214), x - 35, 66, 70, 146, 16);
  const al = 0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 3.1); for (const x of [118, 282]) { isik(c, x, 92, 80, "255,170,70", 0.34 * al); kutu(c, "#3a2018", x - 3, 100, 6, 20, 2); oval(c, "#c8923a", x, 101, 8, 3.4); for (let i = 0; i < 3; i++) oval(c, ["#e8481c", "#f8a030", "#ffe48a"][i], x + Math.sin(t * 8 + i + x) * 1.4, 92 - i * -2, 5.6 - i * 1.6, 11 - i * 3 + Math.sin(t * 11 + x) * 1.4); }
  const n1 = clamp(Math.round(D.gel / Math.max(D.gel, D.gid, 1) * 3), 1, 3), n2 = clamp(Math.round(D.gid / Math.max(D.gel, D.gid, 1) * 3), 1, 3);
  const yol = (i, n, k) => { const u = (t * 0.075 + i / n + k * 0.13) % 1; return u < 0.5 ? [u * 2, 1] : [2 - u * 2, 0]; };
  for (let i = 0; i < n1; i++) { const [u, ic] = yol(i, n1, 0); hamal(c, -14 + u * 128, 226 + i * 3, ic ? 1 : -1, t, ic, 1 + i * 2, ["#7a5a32", "#4a6a4a", "#6a3a2a"][i]); }
  for (let i = 0; i < n2; i++) { const [u, ic] = yol(i, n2, 1); hamal(c, 414 - u * 128, 226 + i * 3, ic ? -1 : 1, t, !ic, 2 + i * 2, ["#2a4a7a", "#8a2a2a", "#4a4a5a"][i]); }
  levha(c, 50, 42, "+" + bin(D.gel), "#b8e08a"); levha(c, 350, 42, "−" + bin(D.gid), "#ff9a80");
  const k = boyu(gold); if (k > 0) { isik(c, 200, 232 - k * 40, 70 + k * 80, "255,200,80", 0.2 + k * 0.25); c.drawImage(yigin(k), 70, 110, 260, 170); const wY = 34 + k * 84, hY = 10 + k * 106; for (let i = 0; i < 9; i++) { const u = (t * 0.5 + has(i)) % 1, a = Math.sin(u * Math.PI), q = Math.floor(t * 0.5 + has(i)), y = has(i * 5 + q), x = 200 + (has(i * 9 + q) * 2 - 1) * wY * (1 - y) * 0.8, Y = 268 - y * hY; ciz(c, `rgba(255,252,220,${a})`, 1.2, [[x - 5 * a, Y], [x + 5 * a, Y]]); ciz(c, `rgba(255,252,220,${a})`, 1.2, [[x, Y - 6 * a], [x, Y + 6 * a]]); } }
  else { for (const [x, y] of [[176, 272], [214, 276], [240, 268]]) { oval(c, "#9a5e10", x, y + 1.5, 6, 3); oval(c, "#f4c040", x, y, 6, 3); } c.strokeStyle = "rgba(230,220,220,.35)"; c.lineWidth = 0.8; for (let r = 8; r < 44; r += 9) { c.beginPath(); c.arc(146, 48, r, 0, Math.PI / 2); c.stroke(); } }
  // defterdar ve terazisi: gelir ağırsa sol kefe iner
  { const e = D.net < 0 ? "endiseli" : now - U.tart < 2000 ? "mutlu" : "sakin"; seyrek(c, "ksdefter", 330, 292, [94, 146, 94, 12], e, c => drawTalker(c, 0, 0, 104, "sen", { look: DEFTER, t, dir: -1, expr: e, seed: 4 })); } kutu(c, dusey(c, ["#8a4a22", "#4a2210"], 272, 300), 276, 274, 118, 30, 4); kut(c, "#e8c67a", 276, 276, 118, 2);
  const eg = clamp(D.net / Math.max(40, D.gel) * 1.2, -0.38, 0.38) + Math.sin(t * 1.4) * 0.03 + (now - U.tart < 1600 ? Math.sin((now - U.tart) / 90) * 0.24 * (1 - (now - U.tart) / 1600) : 0); c.save(); c.translate(288, 274); ciz(c, "#e8c050", 3, [[0, 0], [0, -46]]); oval(c, "#e8c050", 0, 0, 11, 3); oval(c, "#ffe48a", 0, -48, 3.4, 3.4); for (const d of [-1, 1]) { const x = d * 25 * Math.cos(eg), y = -44 - d * 25 * Math.sin(eg); ciz(c, "#e8c050", 2.4, [[0, -44], [x, y]]); ciz(c, "#c89a3a", 0.8, [[x, y], [x - 9, y + 20]]); ciz(c, "#c89a3a", 0.8, [[x, y], [x + 9, y + 20]]); oval(c, "#e8b030", x, y + 21, 11, 3.6); for (let i = 0; i < 3; i++) oval(c, d < 0 ? "#ffd860" : "#c8483c", x - 5 + i * 5, y + 18 - (i % 2) * 2.4, 3.4, 2.6); } c.restore();
  // fareler: rüşvet büyüdükçe çoğalır, altın kaçırır
  const kac = (now - U.kac) / 1000, nf = fareSay(g); if (kac < 1.1) { for (let i = 0; i < Math.max(1, nf); i++) fare(c, U.kx - kac * 260 - i * 22, 288 - i * 7, -1, t * 2, 0); }
  else if (kac > 7) for (let i = 0; i < nf; i++) { const u = (t * 0.085 + i * 0.37) % 1, ic = u < 0.5, x = -20 + (ic ? u * 2 : 2 - u * 2) * 158, y = 290 - i * 8; fare(c, x, y, ic ? 1 : -1, t, !ic); B.push([x, y - 6]); }
  U.sik = U.sik.filter(p => now - p.t < 1000); for (const p of U.sik) { const u = (now - p.t) / 1000, x = p.x + p.vx * u, y = p.y - p.vy * u + 210 * u * u; if (u < 0) continue; oval(c, "#a86a14", x, y + 1.2, 5, 5 * Math.abs(Math.cos(u * 12 + p.vx))); oval(c, "#ffd860", x, y, 5, 5 * Math.abs(Math.cos(u * 12 + p.vx))); }
  c.restore();
  if (!cv.dataset.ks) { cv.dataset.ks = 1; cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(), M = U.m; if (M) dokun((e.clientX - r.left - M.ox) / M.s, (e.clientY - r.top - M.oy) / M.s, ac); }); }
}
const sacil = (x, y, n) => { const t = performance.now(); for (let i = 0; i < n; i++) U.sik.push({ x, y, vx: (Math.random() - 0.5) * 150, vy: 90 + Math.random() * 90, t: t + i * 18 }); };
function dokun(x, y, ac) {
  if (U.m.F.some(([a, b]) => Math.hypot(a - x, b - y) < 30)) { U.kx = x; U.kac = performance.now(); sacil(x, y - 6, 6); sound("hit"); return ac("ks-fare"); }
  if (x > 262 && y > 190) { U.tart = performance.now(); return sound("chime"); }
  if (Math.abs(x - 200) < 110 && y > 150) { sacil(x, Math.min(y, 262), 12); return sound("coin"); }
  if (y > 150) sound("step");
}

// ============================================================ sağ taraf
const kart = (g, F, [id, ad, , def, bilgi]) => { const C = g.court, r = C.tax[id], K = KISA[id], sat = C.sat[id], v = F.rows.find(q => q.id === id).v;
  return `<div class="ks-v" title="${esc(ad + ". " + bilgi)}"><img id="kf-${id}" src="${kasaYuz(id, r, def)}" alt=""><div><b>${esc(K[0]())}<u id="ky-${id}">${Math.round(v)}</u></b><input type="range" min="0" max="${def * 3}" step="1" value="${r}" data-tax="${id}" aria-label="${esc(ad)}" style="--def:33.300%"><i class="${sat < 30 ? "kirik" : ""}" style="--k:${Math.round(sat)}%" title="${esc(_t("Memnuniyet"))}"></i></div><em id="kv-${id}">${yuzde(r)}</em></div>`; };
const POLIC = { devsirme: ["kalkan", ["ayak", "terazi", "kilic"]], timar: ["basak", ["at", "kese", "divan"]], saray: ["cami", ["mum", "fener", "yildiz"]] };
export function kasaSayfa(g) {
  const C = g.court, { F } = hesap(g), d = (fin, ic, ad, o = {}) => `<button type="button" class="al-d${o.ana ? " ana" : ""}" data-fin="${fin}"${o.k ? ` disabled title="${esc(o.k)}"` : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${o.c ? `<u>${sayi(o.c)}</u>` : ""}</button>`;
  const den = C.lastInspect === monthIdx(g), rus = Math.round(C.rusvet), nz = Math.round(C.nizam);
  const o = (ic, ad, v, kir) => `<div class="al-o${kir ? " kirik" : ""}">${simgeSvg(ic)}<span>${esc(ad)}</span><i style="--k:${v}%"></i></div>`;
  const pol = Object.entries(POLICIES).map(([key, P]) => `<div class="al-m" data-bl="${key === "saray" ? esc(_t("Düzen")) : esc(_t("Kanun"))}" data-bi="${key === "saray" ? "terazi" : "kitap"}"><div class="al-h"><em>${esc(P.name)}</em>${P.opts.map(([v, n, info], i) => `<button type="button" class="al-d${C.pol[key] === v ? " on" : ""}" data-pol="${key}:${v}" title="${esc(info)}">${simgeSvg((POLIC[key] || POLIC.saray)[1][i])}<b>${esc(n)}</b></button>`).join("")}<small>${esc(P.opts.find(q => q[0] === C.pol[key])[2])}</small></div></div>`).join("");
  return `<div class="im al ks"><div class="im-l"><canvas id="ks-cv" aria-label="${esc(_t("Hazine odası"))}"></canvas><button type="button" class="ks-ay" data-rw="finance-tam">${simgeSvg("kitap")}${esc(_t("Defter"))}</button></div><div class="im-r">
    <div class="ks-vs" data-bl="${esc(_t("Vergi"))}" data-bi="kese">${SECTORS.map(q => kart(g, F, q)).join("")}</div>
    <div class="al-k" data-bl="${esc(_t("Düzen"))}" data-bi="terazi"><div class="al-os">${o("terazi", _t("Nizam"), nz, nz < 35)}${o("kese", _t("Rüşvet"), rus, rus >= 40)}</div><div class="al-ds">${d("inspect", "goz", _t("Çarşıyı denetle"), { ana: !den && rus >= 20, c: den ? 0 : scaledCost(g, 2), k: den && _t("Muhtesib bu ay zaten çarşıyı dolaştı.") })}${esameVar(g) ? d("esame", "kitap", _t("Ölü maaşlarını kes"), { ana: hesap(g).net < 0 }) : ""}${d("borrow", "kese", _t("Borç al"))}${C.debt ? d("repay", "geri", _t("Borç öde"), { c: Math.round(C.debt) }) : ""}</div></div>
    ${pol}</div></div>`;
}
// kaydırırken yalnız ilgili kart değişir
export function kasaKaydir(g, id) {
  const S = SECTORS.find(q => q[0] === id), r = g.court.tax[id], F = finance(g), $ = q => document.getElementById(q), f = $("kf-" + id); if (!S || !f) return;
  $("kv-" + id).textContent = yuzde(r); const u = kasaYuz(id, r, S[3]); if (f.getAttribute("src") !== u) { f.src = u; sound("tap"); } for (const x of F.rows) { const y = $("ky-" + x.id); if (y) y.textContent = Math.round(x.v); }
}
export const kasaTut = v => v === undefined ? U.basili : (U.basili = v);
// fare kovmak: ayda bir kez işe yarar
export function kasaIs(g, name) {
  const C = g.court, now = monthIdx(g); if (name !== "ks-fare" || C.fareAt === now) return null;
  C.fareAt = now; C.rusvet = clamp(C.rusvet - 1.5, 0, 100); const n = Math.max(1, scaledCost(g, 0.5)); g.c[g.player].gold += n; return _t`Fareler kaçtı, ${n} bin altın geri geldi.`;
}
window.__ks = { U };
