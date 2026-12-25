// Elçiler Yokuşu (1.97): Galata sırtında yabancı elçilerin konakları. Atlı elçini bir konağa sürükler, kapıda bekleyen yabancı elçiyi divan kapısına bırakırsın.
// Kurallar elci.js'te; burası yalnız sahne ve sayfa.
import { zemin as zeminBas } from "./katman.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { tekKisi } from "./ek.js";
import { monthIdx, atWar } from "./realm.js";
import { COUNTRIES, MONTHS_TR } from "./world.js";
import { scaledCost, EXTRA_LOOKS } from "./court.js";
import { ensureElc, bayramlar, BAYRAM, UNVAN } from "./elci.js";
import { seasonOf } from "./mevsim.js";
import { person, bubble } from "./life.js";
import { flatHorse } from "./flat.js";
import { drawTalker } from "./talker.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik, has, yumusak } from "./canli.js";

const TAU = Math.PI * 2, W = 400, H = 300;
const U = { m: null, el: null, soz: null, sayfa: 0, yol: null, cag: -9e9, ogr: 0 };
const SIRA = ["ven", "fra", "hab", "saf", "ing", "leh", "isp", "mos", "por", "kir", "fas", "pap"];
const YER = [[66, 128], [200, 112], [334, 128], [66, 200], [200, 184], [334, 200]];
const ATLI = [66, 284], ELCI = [340, 286], KAPI = [200, 284];
const DOGU = ["saf", "kir", "fas", "ozb"], LOOK = c => c === "osm" ? { full: true, age: 40, skin: "#d2a07a", robe: "#7a1f2b", trim: "#e0b85a", inner: "#efe4cc", hat: "sarik", beard: "#3a2414", beardLen: 0.5, plume: null } : DOGU.includes(c) ? { ...EXTRA_LOOKS.elcidogu, plume: null } : { full: true, age: 38, skin: "#e8c4a8", robe: "#2a2a34", trim: COUNTRIES[c].col, inner: "#f4ecdc", hat: "takke", cap: "#1a1a22", beard: "#6a4a2a", beardLen: 0.3, mustache: true, plume: null };
const hepsi = g => { const L = Object.keys(COUNTRIES).filter(c => c !== "osm" && g.c[c] && g.c[c].alive); return [...SIRA.filter(c => L.includes(c)), ...L.filter(c => !SIRA.includes(c))]; };
const sayfalar = g => Math.max(1, Math.ceil(hepsi(g).length / 6));
const goster = g => { const n = sayfalar(g); U.sayfa = ((U.sayfa % n) + n) % n; return hepsi(g).slice(U.sayfa * 6, U.sayfa * 6 + 6); };
const REL = (g, c) => Math.round(g.c.osm.rel[c] || 0);
const kalan = g => Math.max(0, 6 - (monthIdx(g) - (ensureElc(g).gonder ?? -99))), bekler = g => monthIdx(g) - ensureElc(g).cagir >= 6;
const bay = g => { const L = [...bayramlar(g.y).map(x => [x, g.y]), ...bayramlar(g.y + 1).map(x => [x, g.y + 1])].map(([x, y]) => [x, y, (y - g.y) * 12 + x.m - g.m]).filter(q => q[2] >= 0); return L[0]; };
const cocuk = g => { const H = g.court.harem; return H ? H.kids.filter(k => k.alive && k.g === "e" && !k.sunnet && (g.y * 12 + g.m - k.born) >= 84).length : 0; };

const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const cokgen = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const dusey = (c, L, y0, y1) => { const q = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => q.addColorStop(i / (L.length - 1), r)); return q; };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

const RENK = {
  kis: { gok: ["#5d6f92", "#c4c2d0", "#f0dcd0"], cim: ["#dfe6ee", "#b8c4d2"], yol: "#c2bcbc", yap: "#dce6ee", tas: ["#cfd2d8", "#9a98a2"] },
  bahar: { gok: ["#5a8fc0", "#c8d8d8", "#fbe4bc"], cim: ["#8fb868", "#5f8c4c"], yol: "#dcc498", yap: "#f0a8bc", tas: ["#d8c4a0", "#a08868"] },
  yaz: { gok: ["#4a8cc4", "#bcd8dc", "#ffe6b0"], cim: ["#9cb45c", "#66803c"], yol: "#e4cc9c", yap: "#5a9048", tas: ["#dcc69c", "#a48a64"] },
  guz: { gok: ["#66688e", "#d8a898", "#ffd49a"], cim: ["#b89a54", "#8a6c3c"], yol: "#d4b88c", yap: "#cc6c30", tas: ["#ccb08c", "#94785a"] },
};
let ARKA = null;
function arka(s) {
  if (ARKA && ARKA.s === s) return ARKA.cv; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"), R = RENK[s]; c.scale(3, 3);
  kut(c, dusey(c, R.gok, 0, 96), 0, 0, W, 110);
  // uzak kıyı, Haliç, Galata kulesi
  for (const [x, k] of [[36, 1], [86, 0.74]]) { const y = 76, r = 15 * k; c.fillStyle = "rgba(76,62,100,.42)"; c.beginPath(); c.arc(x, y - 3, r, Math.PI, 0); c.fill(); kut(c, "rgba(76,62,100,.42)", x - r * 1.2, y - 3, r * 2.4, 14); for (const d of [-1, 1]) cokgen(c, "rgba(76,62,100,.42)", [[x + d * r * 1.5 - 1.3, y + 10], [x + d * r * 1.5 - 1.3, y - r * 1.9], [x + d * r * 1.5, y - r * 2.6], [x + d * r * 1.5 + 1.3, y - r * 1.9], [x + d * r * 1.5 + 1.3, y + 10]]); }
  kut(c, dusey(c, s === "kis" ? ["#8ea6b8", "#a8bcc8"] : ["#5a9cb0", "#8cc4c4"], 80, 100), 0, 82, W, 22);
  for (const [y, q, k] of [[92, R.cim[0], 0], [150, R.cim[0], 1], [216, R.cim[1], 2]]) { c.fillStyle = dusey(c, [q, R.cim[1]], y - 14, y + 66); c.beginPath(); c.moveTo(0, y + 6); c.bezierCurveTo(80, y - 12 + k * 3, 130, y - 22 + k * 4, 200, y - 20 + k * 4); c.bezierCurveTo(280, y - 20 + k * 4, 330, y - 8, 400, y + 5); c.lineTo(400, 300); c.lineTo(0, 300); c.fill(); }
  { const x = 292, y = 84; kut(c, dusey(c, ["#c8b496", "#a08a70"], 34, 84), x - 9, 38, 18, 48); kut(c, "rgba(60,30,20,.22)", x + 3, 38, 6, 48); kutu(c, "#b8a284", x - 11, 34, 22, 6, 1); for (let i = -2; i < 3; i++) kutu(c, "#4a3428", x + i * 4 - 1, 42, 2, 5, 1); cokgen(c, "#5c6c86", [[x - 12, 34], [x, 8], [x + 12, 34]]); cokgen(c, "#8494ac", [[x - 12, 34], [x, 8], [x - 3, 34]]); ciz(c, "#e8c060", 1.2, [[x, 8], [x, 2]]); if (s === "kis") cokgen(c, "#f4f8fa", [[x - 8, 25], [x, 8], [x + 8, 25], [x + 3, 22], [x, 26], [x - 4, 22]]); }
  // yokuş: avludan her konağa çıkan yol
  c.strokeStyle = R.yol; c.lineCap = "round"; for (const [w, L] of [[17, [[200, 262], [150, 240, 60, 232, 66, 206]]], [17, [[200, 262], [204, 240, 200, 226, 200, 200]]], [17, [[200, 262], [250, 240, 340, 232, 334, 206]]], [11, [[66, 206], [128, 196, 116, 152, 66, 134]]], [11, [[200, 200], [266, 186, 248, 140, 200, 124]]], [11, [[334, 206], [272, 192, 282, 152, 334, 134]]]]) { c.lineWidth = w; c.beginPath(); c.moveTo(...L[0]); c.bezierCurveTo(...L[1]); c.stroke(); }
  const ag = (x, y, r) => { oval(c, "rgba(30,20,10,.2)", x, y + 1, r, r * 0.22); ciz(c, "#5a3a24", r * 0.22, [[x, y], [x, y - r]]); if (s === "kis") { for (const d of [-1, 0, 1]) ciz(c, "#5a3a24", 1.2, [[x, y - r * 0.8], [x + d * r * 0.6, y - r * 1.9 + Math.abs(d) * 3]]); oval(c, "rgba(255,255,255,.8)", x, y - r * 1.7, r * 0.6, r * 0.3); return; } oval(c, R.yap, x, y - r * 1.5, r, r * 0.95); oval(c, "rgba(255,255,255,.2)", x - r * 0.3, y - r * 1.8, r * 0.5, r * 0.4); };
  const selvi = (x, y, h) => { oval(c, "rgba(30,20,10,.2)", x, y + 1, h * 0.17, h * 0.04); c.fillStyle = "#2f5240"; c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + h * 0.2, y - h * 0.5, x + h * 0.16, y - 4, x, y); c.bezierCurveTo(x - h * 0.16, y - 4, x - h * 0.2, y - h * 0.5, x, y - h); c.fill(); if (s === "kis") oval(c, "rgba(255,255,255,.75)", x - h * 0.04, y - h * 0.6, h * 0.05, h * 0.2, 0.1); };
  for (const [x, y, h] of [[132, 116, 30], [140, 118, 24], [264, 114, 28], [10, 190, 38], [392, 190, 38], [133, 180, 32], [266, 182, 34]]) selvi(x, y, h); for (const [x, y, r] of [[12, 120, 8], [390, 118, 8], [122, 214, 8], [276, 214, 8]]) ag(x, y, r);
  // saray avlusu
  c.fillStyle = dusey(c, R.tas, 238, 300); c.beginPath(); c.moveTo(0, 246); c.quadraticCurveTo(200, 232, 400, 246); c.lineTo(400, 300); c.lineTo(0, 300); c.fill(); for (let r = 0; r < 5; r++) { const y = 250 + r * 12; ciz(c, "rgba(70,40,20,.14)", 0.8, [[0, y], [W, y]]); for (let i = 0; i < 14; i++) { const x = i * 32 + (r % 2) * 16; ciz(c, "rgba(70,40,20,.12)", 0.8, [[x, y], [x, y + 12]]); } }
  ARKA = { s, cv }; return cv;
}
// divan kapısı: iki sivri külah, altın saçak
function kapi(c, x, y, ac, t) {
  c.save(); c.translate(x, y); c.scale(0.8, 0.8); x = y = 0;
  oval(c, "rgba(40,16,8,.3)", x, y + 1, 58, 5); for (const d of [-1, 1]) { const q = x + d * 42; kut(c, dusey(c, ["#f0e2c8", "#c8b08c"], y - 58, y), q - 11, y - 56, 22, 56); kut(c, "rgba(80,40,20,.14)", q + 3, y - 56, 8, 56); kutu(c, "#5a2a22", q - 4, y - 44, 8, 13, 4); kutu(c, "#ffd884", q - 2.4, y - 42, 4.8, 10, 2.4); kutu(c, "#b8956a", q - 13, y - 59, 26, 5, 1); cokgen(c, "#3f5a78", [[q - 14, y - 59], [q, y - 88], [q + 14, y - 59]]); cokgen(c, "#6482a4", [[q - 14, y - 59], [q, y - 88], [q - 4, y - 59]]); ciz(c, "#f0c860", 1.4, [[q, y - 88], [q, y - 94]]); }
  kut(c, dusey(c, ["#8a2a34", "#6a1a26"], y - 52, y), x - 31, y - 50, 62, 50); kutu(c, "#e0b050", x - 36, y - 54, 72, 6, 2); for (let i = -8; i < 9; i++) cokgen(c, "#e0b050", [[x + i * 4 - 2, y - 48], [x + i * 4 + 2, y - 48], [x + i * 4, y - 44]]);
  c.fillStyle = "#2a0c10"; c.beginPath(); c.moveTo(x - 19, y); c.lineTo(x - 19, y - 22); c.quadraticCurveTo(x - 17, y - 36, x, y - 41); c.quadraticCurveTo(x + 17, y - 36, x + 19, y - 22); c.lineTo(x + 19, y); c.fill(); if (ac > 0) isik(c, x, y - 16, 34, "255,214,120", 0.75 * ac);
  const g = 18 * (1 - ac * 0.82); for (const d of [-1, 1]) { c.save(); c.beginPath(); c.moveTo(x - 18, y); c.lineTo(x - 18, y - 22); c.quadraticCurveTo(x - 16, y - 34, x, y - 39); c.quadraticCurveTo(x + 16, y - 34, x + 18, y - 22); c.lineTo(x + 18, y); c.clip(); const a = d < 0 ? x - 18 : x + 18 - g; kut(c, "#7a4a28", a, y - 40, g, 40); for (let i = 0; i < 4; i++) for (const q of [0.3, 0.7]) oval(c, "#e0b050", a + g * q, y - 6 - i * 8, Math.max(0.3, g * 0.06), 1.1); c.restore(); }
  c.strokeStyle = "#e0b050"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 19, y); c.lineTo(x - 19, y - 22); c.quadraticCurveTo(x - 17, y - 36, x, y - 41); c.quadraticCurveTo(x + 17, y - 36, x + 19, y - 22); c.lineTo(x + 19, y); c.stroke(); c.restore();
}
function konak(c, k, x, y, o) {   // her elçinin konağı kendi memleketinden; ilişki pencereden ve bacadan okunur
  const N = COUNTRIES[k], cu = N.cult, sv = o.sav, v = o.v, d = DOGU.includes(k), ic = sv ? "#2a1c1c" : v > 15 ? "#ffd86a" : v < -15 ? "#5c4a48" : "#e8b468", s = o.s, S = 1 + o.yk * 0.06; c.save(); c.translate(x, y); c.scale(S, S); oval(c, "rgba(40,20,10,.25)", 0, 1, 42, 5); if (v > 15 && !sv) isik(c, 0, -20, 46, "255,216,110", 0.3);
  const pen = (a, b, w = 7, h = 11) => { kutu(c, "rgba(60,30,20,.6)", a - w / 2 - 1, b - 1, w + 2, h + 2, d ? 4 : 1.5); kutu(c, ic, a - w / 2, b, w, h, d ? 3.5 : 1); ciz(c, "rgba(60,30,20,.6)", 0.8, [[a, b], [a, b + h]]); if (sv) { ciz(c, "#8a5a34", 2, [[a - w / 2 - 1, b + 1], [a + w / 2 + 1, b + h - 1]]); ciz(c, "#8a5a34", 2, [[a + w / 2 + 1, b + 1], [a - w / 2 - 1, b + h - 1]]); } };
  if (d) { kut(c, dusey(c, ["#f2e2c4", "#d4b88e"], -32, 0), -34, -30, 68, 30); kut(c, "#3f8a94", -34, -32, 68, 4); for (let i = -8; i < 9; i++) oval(c, "#d8f0ea", i * 4, -30, 1); for (const q of [-25, 25]) { c.fillStyle = "#4a9ca4"; c.beginPath(); c.arc(q, -32, 7, Math.PI, 0); c.fill(); } c.fillStyle = N.col; c.beginPath(); c.moveTo(-14, -32); c.bezierCurveTo(-18, -46, -4, -50, 0, -58); c.bezierCurveTo(4, -50, 18, -46, 14, -32); c.fill(); oval(c, "rgba(255,255,255,.28)", -6, -41, 2.6, 6, 0.4); ciz(c, "#e8c060", 1.4, [[0, -58], [0, -63]]); }
  else if (cu === "rus") { kut(c, dusey(c, ["#a8764a", "#7c5230"], -34, 0), -33, -32, 66, 32); for (let i = 1; i < 7; i++) ciz(c, "rgba(50,24,10,.3)", 0.9, [[-33, -32 + i * 5], [33, -32 + i * 5]]); for (const [q, r, h] of [[-22, 7, -36], [22, 7, -36], [0, 10, -42]]) { kut(c, "#e8dcc4", q - r * 0.6, h, r * 1.2, 10); c.fillStyle = q ? "#4a8a6a" : N.col; c.beginPath(); c.moveTo(q - r * 0.6, h); c.bezierCurveTo(q - r * 1.6, h - r * 0.9, q - r * 0.3, h - r * 1.3, q, h - r * 2.2); c.bezierCurveTo(q + r * 0.3, h - r * 1.3, q + r * 1.6, h - r * 0.9, q + r * 0.6, h); c.fill(); oval(c, "rgba(255,255,255,.3)", q - r * 0.4, h - r * 0.6, r * 0.2, r * 0.4); } }
  else { const T = has(k.charCodeAt(0) * 3 + k.charCodeAt(1)), u = ["#f0e0c4", "#e8ccb0", "#dcd4c8", "#ecd49c"][Math.floor(T * 4)]; kut(c, dusey(c, [u, "#bfa684"], -40, 0), -33, -38, 66, 38); kut(c, "rgba(80,40,20,.14)", 14, -38, 19, 38); kut(c, "#fff4dc", -34, -21, 68, 2.4); kut(c, "#3a241c", 17, -60, 6, 14); cokgen(c, "#a8503a", [[-38, -38], [-24, -56], [24, -56], [38, -38]]); for (let i = 0; i < 3; i++) ciz(c, "rgba(70,20,14,.4)", 0.9, [[-35 + i * 4, -42 - i * 5], [35 - i * 4, -42 - i * 5]]); cokgen(c, u, [[-11, -38], [0, -54], [11, -38]]); ciz(c, N.col, 2.2, [[-13, -37], [0, -56], [13, -37]]); if (!sv && !o.az) for (let i = 0; i < 3; i++) { const q = (o.t * 0.3 + i / 3) % 1; oval(c, `rgba(240,236,232,${(1 - q) * (v < -15 ? 0.12 : 0.4)})`, 20 + Math.sin(q * 5) * 4, -62 - q * 20, 2.5 + q * 5); } }
  if (s === "kis") { c.fillStyle = "rgba(250,252,254,.92)"; if (d || cu === "rus") { kutu(c, "rgba(250,252,254,.92)", -35, -35, 70, 4, 2); } else { c.beginPath(); c.moveTo(-31, -47); c.lineTo(-24, -57); c.lineTo(24, -57); c.lineTo(31, -47); for (let i = 1; i < 7; i++) c.quadraticCurveTo(31 - i * 10.3 + 5, -43 - (i % 2) * 3, 31 - i * 10.3, -48); c.fill(); } }
  for (const q of d ? [-24, 24] : [-23, -10, 10, 23]) { if (!d) pen(q, cu === "rus" ? -27 : -35, 7, cu === "rus" ? 9 : 10); if (Math.abs(q) > 12) pen(q, d ? -21 : -15, 7, 10); }
  kutu(c, "#4a2418", -7, -17, 14, 17, d ? 7 : 3); kutu(c, sv ? "#5a3422" : N.col, -5.4, -15.4, 10.8, 15.4, d ? 5.4 : 2); oval(c, "#ffe08a", 3, -8, 1); if (sv) ciz(c, "#c8c0b8", 2, [[-7, -9], [7, -9]]);
  // sancak
  const q = o.az ? 0 : 1, bx = 35; ciz(c, "#4a2a16", 1.8, [[bx, 0], [bx, -66]]); oval(c, "#f0c860", bx, -67, 1.8); if (sv) { c.fillStyle = N.col; c.beginPath(); c.moveTo(bx, -64); c.quadraticCurveTo(bx + 5, -54, bx + 3, -42); c.lineTo(bx, -44); c.fill(); } else { const dl = (i, y0) => y0 + Math.sin(o.t * (3 + (v > 15) * 1.6) - i * 0.7 + x) * i * 0.22 * q + (v < -15 ? i * 0.9 : 0); c.fillStyle = N.col; c.beginPath(); c.moveTo(bx, -65); for (let i = 1; i < 9; i++) c.lineTo(bx + i * 2.6, dl(i, -65)); for (let i = 8; i >= 0; i--) c.lineTo(bx + i * 2.6 - (i === 8 ? 5 : 0), dl(i, -52)); c.fill(); c.fillStyle = "rgba(255,246,220,.85)"; c.beginPath(); c.arc(bx + 9, dl(3.5, -58.5), 3, 0, TAU); c.fill(); }
  c.restore();
}
function yazi(c, k, x, y, v, sv, mut) {   // ad ve bakış
  const ad = COUNTRIES[k].short; c.font = "700 11.5px Mulish, system-ui, sans-serif"; const n = sv ? "" : (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), a = c.measureText(ad).width, b = sv ? 11 : c.measureText(n).width, w = a + b + 17; c.textBaseline = "middle"; c.textAlign = "left"; kutu(c, mut ? "rgba(232,194,122,.95)" : "rgba(30,6,12,.5)", x - w / 2 - 1, y - 8.5, w + 2, 17, 8.5); kutu(c, "rgba(44,8,18,.93)", x - w / 2, y - 7.5, w, 15, 7.5); c.fillStyle = "#fff0d0"; c.fillText(ad, x - w / 2 + 6, y + 0.8); if (sv) for (const d of [-1, 1]) { ciz(c, "#ff9a86", 1.7, [[x + w / 2 - 10 - d * 4, y - 4], [x + w / 2 - 10 + d * 4, y + 4]]); } else { c.fillStyle = v > 15 ? "#a8e08a" : v < -15 ? "#ff9a86" : "#f0d090"; c.fillText(n, x + w / 2 - 6 - b, y + 0.8); }
}
function atli(c, x, y, s, t, dir, kos) {
  c.save(); c.translate(x, y + (kos ? -Math.abs(Math.sin(t * 9)) * 3 : 0)); c.scale(dir * s, s); if (kos) c.rotate(Math.sin(t * 9) * 0.05); flatHorse(c, 0, 0, 46, t, { coat: "#f2ece0", mane: "#b8a888" }); cokgen(c, "#8a1f2c", [[-9, -36], [7, -37], [8, -20], [-10, -20]]); ciz(c, "#f0c860", 1.2, [[-10, -21], [8, -21]]);
  c.fillStyle = "#24427a"; c.beginPath(); c.moveTo(-6, -36); c.lineTo(-6, -54); c.quadraticCurveTo(0, -59, 6, -54); c.lineTo(7, -36); c.fill(); ciz(c, "#24427a", 5, [[1, -36], [6, -28], [4, -19]]); oval(c, "#4a2414", 5, -17, 4, 2); ciz(c, "#e8c27a", 1.4, [[0, -57], [0, -37]]); ciz(c, "#e8c27a", 2, [[-6, -39], [7, -39]]); ciz(c, "#1c3464", 4, [[3, -52], [10, -45], [15, -46]]); oval(c, "#d8a880", 15.5, -46, 2); kutu(c, "#fff4d8", 13, -52, 4.4, 11, 2); oval(c, "#c8283a", 15.2, -46, 1.7); oval(c, "#d8a880", 1.4, -61, 5, 5.6); c.fillStyle = "#3a2414"; c.beginPath(); c.moveTo(-2, -60); c.quadraticCurveTo(1, -51, 6, -58); c.quadraticCurveTo(3, -59, -2, -60); c.fill(); oval(c, "#1c0e08", 4, -62, 0.8); oval(c, "#fbf4e4", 0.6, -68, 7.4, 4.8); oval(c, "#e4d8c0", 0.6, -66.4, 6.4, 1.5); oval(c, "#b8323a", 0.6, -72, 3.4, 2.6); c.restore();
}
function sandik(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); oval(c, "rgba(40,16,8,.3)", 0, 1, 15, 3); kutu(c, "#7a4a26", -13, -12, 26, 12, 1.5); c.fillStyle = "#9a6234"; c.beginPath(); c.moveTo(-14, -12); c.quadraticCurveTo(-13, -20, 0, -20); c.quadraticCurveTo(13, -20, 14, -12); c.fill(); for (const q of [-9, 9]) kut(c, "#e8b850", q - 1.2, -18, 2.4, 18); kutu(c, "#ffd86a", -2.6, -13, 5.2, 6, 1); c.restore(); }
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const yolu = i => { const [x, y] = YER[i], a = YER[i % 3 + 3]; return i > 2 ? [[ATLI[0], ATLI[1]], [150, 258], [(x + 200) / 2, 232], [x, y + 8]] : [[ATLI[0], ATLI[1]], [150, 258], [(a[0] + 200) / 2, 232], [a[0], a[1] + 8], [x + (i === 1 ? 44 : i ? -48 : 48), y + 38], [x, y + 8]]; };
const nokta = (L, k) => { const D = L.slice(1).map((p, i) => Math.hypot(p[0] - L[i][0], p[1] - L[i][1])), T = D.reduce((a, b) => a + b, 0); let r = clamp(k, 0, 1) * T; for (let i = 0; i < D.length; i++) { if (r <= D[i] || i === D.length - 1) { const u = D[i] ? Math.min(1, r / D[i]) : 1; return [L[i][0] + (L[i + 1][0] - L[i][0]) * u, L[i][1] + (L[i + 1][1] - L[i][1]) * u, Math.sign(L[i + 1][0] - L[i][0]) || 1]; } r -= D[i]; } };

export function elciCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), s = seasonOf(g.m).id, az = azHareket(); if (az) t = 1.7; const o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o; U.m = { s: o, ox, oy, g, ac, w, h }; const L = goster(g), E = U.el, sur = E && E.mov ? E.k : null, Y = U.yol; c.save(); c.translate(ox, oy); c.scale(o, o); zeminBas(c, arka(s), W, H);
  // hilal bayrama doğru büyür
  const B = bay(g); if (B) { const k = 1 - Math.min(11, B[2]) / 11, x = 176, y = 26; isik(c, x, y, 30, "255,240,190", 0.25 + k * 0.4); c.save(); c.beginPath(); c.arc(x, y, 9, 0, TAU); c.clip(); oval(c, "rgba(255,250,226,.35)", x, y, 9); c.fillStyle = "#fff6d0"; c.beginPath(); c.arc(x, y, 9, -Math.PI / 2, Math.PI / 2); c.ellipse(x, y, Math.abs(9 * (1 - k * 1.5)), 9, 0, Math.PI / 2, -Math.PI / 2, k < 0.67); c.fill(); c.restore(); if (!B[2]) { for (let i = 0; i < 15; i++) { const X = 14 + i * 6.4, Yy = 46 + Math.sin(i / 14 * Math.PI) * 7; oval(c, "#ffe9a0", X, Yy, 1.4); } isik(c, 60, 50, 44, "255,220,120", 0.35); } }
  for (let i = 0; i < 4; i++) { const x = (i * 117 + t * 3) % 470 - 35, y = 16 + (i % 2) * 22; for (const [a, b, r] of [[0, 0, 14], [13, 3, 10], [-13, 3, 10]]) oval(c, "rgba(255,248,236,.5)", x + a, y + b, r, r * 0.5); }
  for (const [x, d, k] of [[150, 1, 0], [238, -1, 1]]) { const X = x + Math.sin(t * 0.2 + k * 2) * 24, y = 90 + k * 4; cokgen(c, "#6a3c22", [[X - 9, y], [X + 9, y], [X + 6, y + 3.6], [X - 6, y + 3.6]]); cokgen(c, "#fff4dc", [[X, y - 1], [X, y - 14], [X + d * 9, y - 2]]); }
  L.forEach((k, i) => { const [x, y] = YER[i], sv = atWar(g, "osm", k), v = REL(g, k), yk = sur === "atli" && !sv && Math.hypot(E.x - x, E.y - y + 22) < 46 ? 1 : 0; if (sur === "atli" && !sv) isik(c, x, y - 22, 48, "255,226,140", 0.25 + yk * 0.45); konak(c, k, x, y, { sav: sv, v, s, t: t + i, az, yk }); });
  // giden heyet: yokuşu çıkar, kapıda karşılanır, sonucu konağın üstünde belirir
  if (Y && Y.g === g) { const k = (now - Y.t) / 1000, i = L.indexOf(Y.c); if (k > 8.5 || i < 0) U.yol = null; else { const [x, y] = YER[i], G2 = nokta(yolu(i), yumusak(k01(k / 3))); if (k < 6.5) { c.globalAlpha = k > 5.8 ? (6.5 - k) / 0.7 : 1; atli(c, G2[0], G2[1], 0.5 + 0.42 * k01((G2[1] - 130) / 150), t, k < 3 ? G2[2] : -1, k < 3); c.globalAlpha = 1; } if (k > 3 && !Y.ses) { Y.ses = 1; sound(Y.ok ? "davul" : "kapi"); de(clamp(x, 86, 314), y - 74, Y.ok ? _t("Hoş geldiniz! Padişahın dostluğu başımız üstüne.") : _t("Efendim bugün kimseyi kabul etmiyor.")); } if (k > 3 && k < 6) { const u = k - 3; c.globalAlpha = Math.min(1, 3 - u); c.font = "800 20px Mulish, system-ui, sans-serif"; c.textAlign = "center"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgba(40,8,16,.9)"; const f = (Y.f > 0 ? "+" : "−") + Math.abs(Y.f); c.strokeText(f, x, y - 30 - u * 9); c.fillStyle = Y.ok ? "#c4f0a0" : "#ff9a86"; c.fillText(f, x, y - 30 - u * 9); c.globalAlpha = 1; } if (k > 3) for (let j = 0; j < 12; j++) { const u = k01((k - 3 - j * 0.12) / 2.4); if (u > 0 && u < 1) Y.ok ? oval(c, `rgba(255,${200 + j * 4},110,${1 - u})`, x + (has(j) - 0.5) * 80, y - 14 - u * 62, 2.4) : oval(c, `rgba(226,240,255,${1 - u})`, x + (has(j) - 0.5) * 70, y - 66 + u * 56, 2); } } }
  L.forEach((k, i) => yazi(c, k, YER[i][0], YER[i][1] + 9, REL(g, k), atWar(g, "osm", k), sur === "atli" && Math.hypot(E.x - YER[i][0], E.y - YER[i][1] + 22) < 46));
  // sayfa okları
  if (sayfalar(g) > 1) for (const d of [-1, 1]) { const x = 200 + d * (Math.min(200, w / o / 2) - 17), y = 156; oval(c, "rgba(232,194,122,.9)", x, y, 13); oval(c, "rgba(60,12,22,.95)", x, y, 11.6); ciz(c, "#ffe6a8", 2.4, [[x - d * 2.6, y - 5], [x + d * 2.8, y], [x - d * 2.6, y + 5]]); }
  // kapı ve bekleyen elçi
  const cg = (now - U.cag) / 1000, yk = sur === "elci" && Math.hypot(E.x - KAPI[0], E.y - KAPI[1] + 30) < 56, ka = clamp(yk ? 1 : sur === "elci" ? 0.5 : cg < 2 ? 1 : 0, 0, 1); U.ka = (U.ka || 0) + (ka - (U.ka || 0)) * 0.15; if (sur === "elci") isik(c, KAPI[0], KAPI[1] - 24, 66, "255,226,140", 0.35 + (yk ? 0.35 : 0)); kapi(c, ...KAPI, U.ka, t);
  for (const d of [-1, 1]) person(c, KAPI[0] + d * 56, 292, 44, { act: "stand", t: t + d, seed: d + 3, dir: -d, robe: "#a8283a", hat: "bork", sash: "#e8c27a", kal: 1 });
  if (bekler(g) && sur !== "elci") { isik(c, ELCI[0], ELCI[1] - 28, 40, "255,226,140", 0.2 + 0.22 * (0.5 + 0.5 * Math.sin(t * 3))); sandik(c, ELCI[0] + 26, ELCI[1] + 3, 0.9); sandik(c, ELCI[0] + 36, ELCI[1] + 10, 0.7); person(c, ...ELCI, 64, { act: "stand", t, dir: -1, seed: 5, robe: "#2a2a34", trim: "#d8d0c0", inner: "#f4ecdc", hat: "takke", beard: "#6a4a2a", kal: 1 }); if (!U.soz && Math.sin(t * 0.7) > 0) { const x = ELCI[0] - 30, y = ELCI[1] - 56 + Math.sin(t * 2) * 1.5; oval(c, "rgba(255,248,230,.95)", x, y, 13, 10); cokgen(c, "rgba(255,248,230,.95)", [[x + 8, y - 4], [x + 8, y + 5], [x + 18, y + 3]]); kutu(c, "#e8d4a4", x - 7, y - 5, 14, 9, 1.4); ciz(c, "#9a7040", 1, [[x - 7, y - 4], [x, y + 1], [x + 7, y - 4]]); oval(c, "#c8283a", x, y + 2, 2); } }
  // kendi elçin
  const kl = kalan(g); if (!kl && sur !== "atli" && !U.yol) { isik(c, ATLI[0], ATLI[1] - 26, 44, "255,226,140", 0.25 + 0.25 * (0.5 + 0.5 * Math.sin(t * 3))); atli(c, ...ATLI, 0.88, t, 1); }
  else if (kl && !U.yol) { const [x, y] = ATLI; ciz(c, "#5a3420", 3, [[x - 22, y], [x - 22, y - 26]]); ciz(c, "#5a3420", 3, [[x + 22, y], [x + 22, y - 26]]); ciz(c, "#7a4a2a", 3.4, [[x - 28, y - 22], [x + 28, y - 22]]); oval(c, "#5a3420", x, y - 4, 17, 4); kutu(c, "#c8a060", x - 14, y - 10, 28, 7, 3); const yz = _t`${kl} ay sonra`; c.font = "700 11.5px Mulish, system-ui, sans-serif"; const lw = c.measureText(yz).width + 16; kutu(c, "rgba(44,8,18,.93)", x - lw / 2, y - 48, lw, 17, 8.5); c.fillStyle = "#ffe6b0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, x, y - 38.6); }
  if (sur === "atli") atli(c, E.x, E.y + 22, 1.05, t, E.x < E.x0 - 4 ? -1 : 1, true); else if (sur === "elci") person(c, E.x, E.y + 34, 68, { act: "walk", t, dir: -1, seed: 5, robe: "#2a2a34", trim: "#d8d0c0", inner: "#f4ecdc", hat: "takke", beard: "#6a4a2a", kal: 1 });
  else if (!U.ogr && !kl && !U.yol) { const u = (t * 0.35) % 1, q = cik(u), x = ATLI[0] + 8 + q * 4, y = ATLI[1] - 30 - q * 64; c.globalAlpha = Math.sin(u * Math.PI); oval(c, "#fff6e0", x + 5, y + 8, 6, 7, -0.4); ciz(c, "#fff6e0", 5, [[x + 1, y + 5], [x - 3, y - 6]]); oval(c, "rgba(255,230,150,.5)", x - 3, y - 7, 8); c.globalAlpha = 1; }
  if (s === "kis" && !az) for (let i = 0; i < 40; i++) { const u = (t * (0.07 + has(i) * 0.05) + has(i * 3)) % 1; oval(c, "rgba(255,255,255,.9)", (has(i * 5) * 430 + Math.sin(t + i) * 9 - u * 24 + 400) % 400, u * 300, 1 + has(i + 2) * 1.4); }
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, Z.x, Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.ey) { cv.dataset.ey = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e), G = U.m.g; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, k: !kalan(G) && Math.hypot(x - ATLI[0], y - ATLI[1] + 28) < 36 ? "atli" : bekler(G) && Math.hypot(x - ELCI[0], y - ELCI[1] + 30) < 34 ? "elci" : null }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 6) { E.mov = 1; U.ogr = 1; sound(E.k === "atli" ? "nal" : "step"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { g: G, ac: A } = U.m; if (!E.mov) { if (Math.abs(x - E.x0) > 40) { U.sayfa += x < E.x0 ? 1 : -1; return sound("page"); } return dokun(x, y); } if (E.k === "atli") { const L = goster(G), i = YER.findIndex((p, i) => L[i] && Math.hypot(x - p[0], y - p[1] + 22) < 46); return i < 0 ? sound("nal") : A("el-ver", "gonder:" + L[i]); } if (Math.hypot(x - KAPI[0], y - KAPI[1] + 30) < 56) { U.cag = performance.now(); sound("kapi"); return A("el-ver", "cagir"); } sound("step"); }); }
}
const LAF = {
  ven: () => _t("Venedik ticaret ister, hünkârım. Savaş kötü alışveriştir."), fra: () => _t("Kralım, padişahın eski dostudur."), hab: () => _t("Viyana barışı sever… şimdilik."), saf: () => _t("Şahım selam eder. Dağlar aramızda, söz ortada."), ing: g => /Elizabeth|Mary/.test(g.c.ing.ruler[0]) ? _t("Kraliçem size bir org göndermek istiyor!") : _t("Kralım ticareti savaştan çok sever, hünkârım."), leh: () => _t("Bozkırda komşuyuz, sofrada dost olalım."),
  isp: () => _t("Akdeniz ikimize dar geliyor, hünkârım."), mos: () => _t("Çarım size samur kürk yolladı."), por: () => _t("Hint yolu uzun, hünkârım. Paylaşmak zor."), kir: () => _t("Atlarımız hazır, hünkârım. Bir haber yeter."), fas: () => _t("Fas'tan hurma ve altın getirdim."), pap: () => _t("Papa hazretleri… şey, selam söylemedi."),
};
const SOGUK = [() => _t("Efendim size güvenmiyor, hünkârım."), () => _t("Kapımız açık, hünkârım; gönlümüz henüz değil."), () => _t("Önce sınırlar sussun, sonra biz konuşalım."), () => _t("Güzel söz çok, hünkârım. Efendim iş görmek ister."), () => _t("Hoş geldiniz demem beklenir. Dedim sayın.")];
function dokun(x, y) {
  const { g, ac, w, s: o } = U.m, L = goster(g); if (sayfalar(g) > 1 && Math.abs(y - 156) < 20 && Math.abs(Math.abs(x - 200) - (Math.min(200, w / o / 2) - 17)) < 20) { U.sayfa += x > 200 ? 1 : -1; return sound("page"); }
  if (bekler(g) && Math.hypot(x - ELCI[0], y - ELCI[1] + 30) < 34) return de(ELCI[0] - 26, 196, _t("Efendimin mektubunu sunmak isterim. Kapı açılır mı?"));
  if (!kalan(g) && Math.hypot(x - ATLI[0], y - ATLI[1] + 28) < 36) return de(104, 204, _t("Hangi konağa gideyim, hünkârım?"));
  if (Math.hypot(x - KAPI[0], y - KAPI[1] + 30) < 50) { U.cag = performance.now(); return sound("kapi"); }
  const i = YER.findIndex((p, i) => L[i] && Math.abs(x - p[0]) < 46 && y > p[1] - 62 && y < p[1] + 18); if (i >= 0) { const k = L[i], v = REL(g, k), sv = atWar(g, "osm", k); return de(clamp(YER[i][0], 86, 314), YER[i][1] - 74, sv ? _t("Savaştayız! Kapı kapalı.") : v < -15 ? SOGUK[(i + (U.tk = (U.tk || 0) + 1)) % SOGUK.length]() : !tekKisi(g.c[k].ruler[0]) ? _t("Tahtımız boş, hünkârım. Yeni efendimi ben de bekliyorum.") : (LAF[k] || (() => _t("Efendim size selam söyler, hünkârım.")))(g)); }
  if (y < 60 && x > 150 && x < 204) { const B = bay(g); if (B) return de(200, 60, B[2] ? _t`${BAYRAM[B[0].id]}: ${B[2]} ay kaldı.` : _t("Bayramımız mübarek olsun!")); }
  if (x > 270 && x < 314 && y < 90) return sound("can"); if (y > 236) sound("step");
}

// ============================================================ sağ taraf
const YUZ = {};
const yuz = (k, e) => { const n = k + e; if (YUZ[n]) return YUZ[n]; const c = document.createElement("canvas"); c.width = c.height = 112; const x = c.getContext("2d"), q = x.createRadialGradient(56, 42, 4, 56, 56, 72); q.addColorStop(0, "#c8a45a"); q.addColorStop(1, "#4a2418"); x.fillStyle = q; x.fillRect(0, 0, 112, 112); drawTalker(x, 56, 63 + 196 * 0.605, 196, "sen", { t: 0.4, expr: e, look: LOOK(k) }); return (YUZ[n] = c.toDataURL("image/jpeg", 0.92)); };
const SIM = { gazi: "kilic", fatih: "harita", sahibkiran: "tac", kanuni: "kitap", adil: "terazi", bani: "cami", comert: "kese", dost: "konus", imar: "cekic", bahr: "gemi", zalim: "kalkan", kalpazan: "kazan" };
const ilerle = (g, U0) => { const E = ensureElc(g); if (E.unv[U0.id] != null) return 1; if (!U0.n) return 0; const [v, h] = U0.n(g, E); return clamp(v / h, 0, 0.99); };
export const unvanSoz = (g, id) => { const V = UNVAN.find(q => q.id === id); if (!V) return ""; const E = ensureElc(g), n = V.n && E.unv[id] == null ? V.n(g, E) : null; return `${V.t}: ${E.unv[id] != null ? _t("kazanıldı!") : V.x}${n ? ` ${Math.min(...n)}/${n[1]}` : ""}`; };
export function elciSayfa(g) {
  const E = ensureElc(g), bk = bekler(g), B = bay(g), n = cocuk(g), sr = E.sur && monthIdx(g) - E.sur < 60, SV = hepsi(g).filter(c => atWar(g, "osm", c)), DS = g.c.osm.allies.filter(c => COUNTRIES[c]);
  const d = (k, ic, ad, o = {}) => `<button type="button" class="al-d${o.ana ? " ana" : ""}" data-elc="${k}" title="${esc(o.k || o.x || "")}"${o.k ? " disabled" : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${o.c ? `<u>${sayi(o.c)}</u>` : ""}</button>`;
  const L = UNVAN.filter(q => q.good || E.unv[q.id] != null), sir = L.filter(q => q.good && E.unv[q.id] == null && q.n).sort((a, b) => ilerle(g, b) - ilerle(g, a))[0], son = E.log[0];
  const pul = (a, r) => a.map(c => `<i class="ey-p" style="--r:${COUNTRIES[c].col}">${esc(COUNTRIES[c].short)}</i>`).join("");
  return `<div class="im al ey"><div class="im-l"><canvas id="ey-cv" aria-label="${esc(_t("Elçiler Yokuşu"))}"></canvas></div><div class="im-r">
    <div class="al-k"><div class="am-k"><img src="${yuz(bk ? "ven" : "osm", "sakin")}" alt=""><div><b class="al-b">${esc(bk ? _t("Kapıda elçi var") : _t("Kapı sakin"))}</b><p class="cz-r">${esc(bk ? _t("Bir mektup getirdi. Onu kapıya sürükle.") : son ? son.t + "." : _t("Yeni elçiler yolda."))}</p></div></div><div class="al-ds">${d("cagir", "kapi", _t("Divana al"), { ana: bk, k: bk ? "" : _t`Elçiler yeni dinlendi. ${6 - (monthIdx(g) - E.cagir)} ay sonra yeniden çağırabilirsin.` })}<button type="button" class="al-d ey-df" data-rw="elci-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
    <div class="al-k"><div class="ey-s">${simgeSvg("at")}<span>${esc(kalan(g) ? _t`Heyetin ${kalan(g)} ay sonra hazır` : _t("Atlıyı bir konağa sürükle"))}</span><u>${sayi(scaledCost(g, 5))}</u></div>${DS.length ? `<div class="ey-s">${simgeSvg("kalkan")}<span>${pul(DS)}</span></div>` : ""}${SV.length ? `<div class="ey-s sav">${simgeSvg("kilic")}<span>${pul(SV)}</span></div>` : ""}</div>
    <div class="al-k"><div class="ey-s">${simgeSvg("yildiz")}<span>${B ? esc(B[2] ? `${BAYRAM[B[0].id]}, ${MONTHS_TR[B[0].m]}` : _t("Bugün bayram!")) : ""}</span></div><div class="al-ds">${d("sur", "lale", _t("Sünnet şenliği"), { ana: n && !sr, k: !n ? _t("Sur-i hümayun, şehzadeler yedi yaşını geçince yapılabilir.") : sr ? _t("Yakın zamanda bir sur-i hümayun yapıldı.") : "", x: _t("Halkın gönlünü kazanır, yabancı elçileri etkiler. Ne kadar harcayacağını sonra seçersin.") })}</div></div>
    <div class="al-k"><b class="al-b">${esc(_t("Unvanlar"))}</b><div class="ey-m">${L.map(q => `<button type="button" data-rw="el-un" data-arg="${q.id}" class="${E.unv[q.id] != null ? q.good ? "on" : "kot" : ""}" style="--k:${Math.round(ilerle(g, q) * 100)}%" aria-label="${esc(q.t)}">${simgeSvg(SIM[q.id])}</button>`).join("")}</div>${sir ? `<p class="cz-r">${esc(unvanSoz(g, sir.id))}</p>` : ""}</div>
  </div></div>`;
}
export const elciTut = () => !!(U.el && U.el.mov);
export const elciBirak = () => { U.el = null; U.soz = null; };
// düğme ya da sürükleme sonucu sahnede görünsün
export function elciOldu(g, k, f) { if (k.startsWith("gonder:")) { const c = k.slice(7), i = hepsi(g).indexOf(c); if (i >= 0) U.sayfa = Math.floor(i / 6); U.yol = { g, c, f, ok: f >= 0, t: performance.now() }; } }
window.__ey = { U, YER, ATLI, ELCI, KAPI, goster };
