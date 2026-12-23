// Eyalet Haritası (2.2): altı eyalet parşömen haritada yaşar. Tepsideki mührü (müfettiş, hil'at, ferman) eyalete bırakınca atlı yola çıkar.
// Duman eşkıyayı, kalabalık şikâyeti, altın geliri, sancak valinin sadakatini gösterir. Kapıdaki köylüye dokununca gerçeği söyler. Kurallar eyalet.js'te.
import { _t } from "./i18n.js";
import { unvan } from "./ek.js";
import { konus, sus } from "./konus.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx } from "./realm.js";
import { LAND, HOLES } from "./world.js";
import { scaledCost } from "./court.js";
import { ensureEy, reported, eyName, eyInc, FERMAN, dertVar } from "./eyalet.js";
import { seasonOf } from "./mevsim.js";
import { person, bubble } from "./life.js";
import { drawTalker } from "./talker.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, has } from "./canli.js";
import { kut, oval, ciz, cokgen, kutu, isik, yildiz } from "./mektepsayfa.js";

const TAU = Math.PI * 2, W = 400, H = 300;
const U = { m: null, el: null, soz: null, at: {}, sec: null, ogr: 0 };
const YER = { budin: [56, 58], rumeli: [70, 126], anadolu: [214, 112], sam: [262, 178], bagdat: [348, 158], misir: [168, 218] }, IST = [140, 92], KOYLU = [374, 232];
const TEPSI = ["muf", "hil", "af", "eskiya", "asker"], TX = { muf: 40, hil: 106, af: 172, eskiya: 238, asker: 304 }, TY = 268;
const T = { muf: ["goz", 3, () => _t("Müfettiş")], hil: ["kaftan", 3, () => _t("Kaftan")], af: ["mektup", 3, () => _t("Vergi affı")], eskiya: ["kilic", 2, () => _t("Eşkıya")], asker: ["kalkan", 1, () => _t("Asker")] };
const RENK = { muf: "#2f5a86", hil: "#8a1e3a", af: "#3f6a4a", eskiya: "#7a3a1e", asker: "#5a3a7a" };
const IMG = {}; const img = (ad, r) => { const k = ad + r; if (!IMG[k]) { const i = new Image(); let v = simgeSvg(ad).replace(/currentColor/g, r).replace(/<svg([^>]*)>/, (m, a) => `<svg${a.replace(/ (class|width|height|style|xmlns)="[^"]*"/g, "")} xmlns="http://www.w3.org/2000/svg" width="96" height="96" color="${r}" fill="none" stroke="${r}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">`); v = v.replace(/<svg([^>]*?)>/, m => { const g = {}; return m.replace(/ ([a-z-]+)="[^"]*"/g, (q, n) => g[n] ? "" : (g[n] = 1, q)); }); i.src = "data:image/svg+xml," + encodeURIComponent(v); IMG[k] = i; } return IMG[k]; };
export const simge = (c, ad, x, y, s, r = "#fff0d0") => { const i = img(ad, r); if (i.complete && i.naturalWidth) c.drawImage(i, x - s / 2, y - s / 2, s, s); };
export const eyaletler = g => { const E = ensureEy(g); return E ? Object.keys(E.e).filter(id => YER[id]) : []; };
const yer = (x, y) => [(x - 640) * 0.6 + 14, (y - 330) * 0.4 + 14];

let ARKA = null;
function arka() {
  if (ARKA) return ARKA; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3); kut(c, "#2a130c", 0, 0, W, H); for (let i = 0; i < 9; i++) kut(c, i % 2 ? "#35190f" : "#2f160d", 0, i * 34, W, 33);
  c.save(); c.shadowColor = "rgba(0,0,0,.7)"; c.shadowBlur = 20; c.shadowOffsetY = 7; kutu(c, "#79a9ac", 8, 8, 384, 236, 5); c.restore(); c.save(); c.beginPath(); c.roundRect(8, 8, 384, 236, 5); c.clip(); for (let i = 0; i < 90; i++) { const x = has(i * 3) * W, y = has(i * 3 + 1) * 250; ciz(c, "rgba(240,240,220,.3)", 0.9, [[x, y], [x + 3, y - 1.5], [x + 6, y], [x + 9, y - 1.5]]); }
  const L = (A, r) => { for (const q of A) { c.beginPath(); q.forEach((p, i) => { const [x, y] = yer(p[0], p[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = r; c.fill(); c.strokeStyle = "#8a5a2c"; c.lineWidth = 1.5; c.lineJoin = "round"; c.stroke(); } }; L(LAND, "#e8cf98"); L(HOLES, "#79a9ac"); L(LAND.slice(1), "#e8cf98");
  for (const [k, [x, y]] of Object.entries(YER)) isik(c, x, y, 46, { budin: "110,140,80", rumeli: "90,140,80", anadolu: "190,150,70", sam: "210,140,70", bagdat: "120,150,90", misir: "220,170,80" }[k], 0.5);
  c.setLineDash([5, 4]); for (const [x, y] of Object.values(YER)) { c.strokeStyle = "rgba(140,50,30,.55)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...IST); c.quadraticCurveTo((x + IST[0]) / 2, (y + IST[1]) / 2 - 14, x, y); c.stroke(); } c.setLineDash([]);
  isik(c, 20, 236, 90, "120,60,20", 0.3); isik(c, 390, 20, 80, "120,60,20", 0.35); c.restore(); c.strokeStyle = "#7a4a20"; c.lineWidth = 3; c.beginPath(); c.roundRect(8, 8, 384, 236, 5); c.stroke(); kutu(c, "rgba(0,0,0,.35)", 6, 250, 336, 48, 10); kutu(c, "#6a3a1e", 8, 247, 332, 48, 9); kutu(c, "#4a2412", 11, 250, 326, 42, 7);
  return (ARKA = cv);
}
// ---------- eyalet minyatürleri
export const kubbe = (c, x, y, r, k = "#5e7e94") => { c.fillStyle = k; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill(); ciz(c, "#e8c05a", 1, [[x, y - r], [x, y - r - 3.5]]); }, minare = (c, x, y, h) => { ciz(c, "#f0e2c4", 2.4, [[x, y], [x, y - h]]); cokgen(c, "#54687a", [[x - 1.8, y - h], [x, y - h - 6], [x + 1.8, y - h]]); }, hurma = (c, x, y, h) => { ciz(c, "#7a5228", 2, [[x, y], [x + 2, y - h]]); for (const a of [-2.7, -2, -1.2, -0.5, 0.1]) ciz(c, "#4f7a3a", 1.9, [[x + 2, y - h], [x + 2 + Math.cos(a) * 7, y - h + Math.sin(a) * 4], [x + 2 + Math.cos(a) * 10, y - h + Math.sin(a) * 4 + 4]]); };
const MIN = {
  budin(c) { kutu(c, "#b09a80", -20, -14, 40, 16, 1); for (const x of [-20, 0, 20]) { kutu(c, "#c8b294", x - 5, -24, 10, 26, 1); cokgen(c, "#a8402c", [[x - 7, -24], [x, -34], [x + 7, -24]]); } kutu(c, "#3a2416", -12.5, -8, 5, 10, 2); },
  rumeli(c) { cokgen(c, "#6f8a62", [[-30, 2], [-14, -28], [0, 2]]); cokgen(c, "#89a274", [[-10, 2], [8, -34], [28, 2]]); cokgen(c, "#f4f4ec", [[2, -23], [8, -34], [14, -23], [8, -26]]); kutu(c, "#ead8b4", -14, -9, 20, 11, 1); kubbe(c, -4, -9, 7); minare(c, 9, 2, 24); },
  anadolu(c) { kutu(c, "#d8b684", -22, -13, 44, 15, 1); kutu(c, "#e8cc9c", -8, -20, 16, 22, 1); c.fillStyle = "#4a2a18"; c.beginPath(); c.arc(0, -7, 5, Math.PI, 0); c.lineTo(5, 2); c.lineTo(-5, 2); c.fill(); for (const x of [-16, 16]) kubbe(c, x, -13, 5, "#8a6a4a"); for (let i = 0; i < 6; i++) ciz(c, "#d8a83c", 1.4, [[-30 + i * 12, 6], [-30 + i * 12, 1]]); },
  sam(c) { kutu(c, "#ead8b4", -21, -13, 42, 15, 1); for (let i = 0; i < 6; i++) { c.fillStyle = "#a88a62"; c.beginPath(); c.arc(-17.5 + i * 7, -5, 2.4, Math.PI, 0); c.lineTo(-15 + i * 7, 2); c.lineTo(-20 + i * 7, 2); c.fill(); } kubbe(c, 0, -13, 10, "#3f8a7a"); minare(c, -19, -10, 24); minare(c, 19, -10, 24); },
  bagdat(c) { hurma(c, -22, 2, 22); hurma(c, 21, 2, 18); kutu(c, "#d8b684", -14, -13, 28, 15, 1); kubbe(c, 0, -13, 9, "#d8a83c"); minare(c, -12, -10, 20); minare(c, 12, -10, 20); ciz(c, "#4f93a8", 3, [[-30, 6], [-10, 4], [10, 7], [30, 4]]); },
  misir(c) { cokgen(c, "#d8a85a", [[-30, 2], [-10, -28], [10, 2]]); cokgen(c, "#b88640", [[-10, -28], [10, 2], [-2, 2]]); cokgen(c, "#e0b468", [[2, 2], [15, -19], [28, 2]]); cokgen(c, "#bc8c46", [[15, -19], [28, 2], [20, 2]]); hurma(c, -28, 3, 16); },
};
function ad(c, yz, x, y, o = {}) { let f = o.f || 11; const yaz = () => { c.font = `700 ${f}px Mulish, system-ui, sans-serif`; }; yaz(); if (o.en) while (f > 6.5 && c.measureText(yz).width + 13 > o.en) { f -= 0.5; yaz(); } if (o.en) { const u = yz.split(" "); while (u.length > 3 && c.measureText(u.join(" ")).width + 13 > o.en) u.splice(-3, 1); yz = u.join(" "); } const w = c.measureText(yz).width + 13; x = clamp(x, w / 2 + U.m.sol + 3, U.m.sag - w / 2 - 3); if (o.on) kutu(c, "#ffe08a", x - w / 2 - 1.5, y - 9, w + 3, 18, 9); kutu(c, o.bg || "rgba(44,8,18,.9)", x - w / 2, y - 7.4, w, 14.8, 7.4); c.fillStyle = o.r || "#fff0d0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, x, y + 0.8); }
function muhur(c, k, x, y, r, sol) { c.globalAlpha = sol ? 0.4 : 1; oval(c, "rgba(0,0,0,.4)", x, y + 2.5, r, r); oval(c, "#e0ae48", x, y, r, r); oval(c, RENK[k], x, y, r - 2.2, r - 2.2); oval(c, "rgba(255,255,255,.16)", x - r * 0.25, y - r * 0.35, r * 0.5, r * 0.3); simge(c, T[k][0], x, y, r * 1.25); c.globalAlpha = 1; }
export function atli(c, x, y, s, t, d, k, at = "#7a4626", kf = "#2f5a86") { c.save(); c.translate(x, y - Math.abs(Math.sin(t * 9)) * 2); c.scale(s * d, s); const a = Math.sin(t * 9) * 5; oval(c, "rgba(50,24,8,.3)", 0, 3, 13, 2.6); for (const [q, z] of [[-7, a], [-5, -a], [6, -a], [8, a]]) ciz(c, "#4a2814", 1.8, [[q, -5], [q + z * 0.7, 2]]); oval(c, at, 0, -8, 11, 4.6); ciz(c, at, 4.6, [[8, -9], [13, -17]]); oval(c, at, 15.5, -18, 4.4, 2.3, 0.4); ciz(c, "#2e170a", 2, [[-10, -9], [-16, -5 + a * 0.4]]); ciz(c, "#2e170a", 2, [[8, -14], [12, -20]]); kutu(c, "#b8323a", -4, -13, 8, 5, 1); ciz(c, kf, 6, [[0, -13], [1, -20]]); oval(c, "#e2b48e", 1.5, -25, 3, 3.3); oval(c, "#f4ecd8", 1, -28, 4.2, 2.8); c.restore(); if (k) muhur(c, k, x, y - 46 * s, 8.5); }
const egri = (id, u) => { const [x, y] = YER[id], mx = (x + IST[0]) / 2, my = (y + IST[1]) / 2 - 14, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), d = u * u; return [IST[0] * a + mx * b + x * d, IST[1] * a + my * b + y * d]; };
const KOY = { id: "koylu_dert", bak: { age: 63 } };   // kapıdaki köylü kendi sesiyle konuşur; açıklama yazıları sessizdir
const de = (x, y, s, kim, d = "sakin") => { if (!kim && U.soz && U.soz.kim) sus(); const sn = kim ? konus(s, kim, { duygu: d, yan: (x - 200) / 260 }) : 0; U.soz = { x, y, s, kim, t: performance.now(), n: sozSure(s, sn) }; };
const eyAt = (g, x, y) => eyaletler(g).map(id => [id, Math.hypot(x - YER[id][0], (y - YER[id][1] + 8) * 1.15)]).filter(q => q[1] < 42).sort((a, b) => a[1] - b[1]).map(q => q[0])[0] || null;
const yasak = (g, k, id) => { const E = ensureEy(g), x = E.e[id], now = monthIdx(g); if (!x) return true; return k === "muf" ? !!(E.mufGo && E.mufGo[id]) || now - x.mufAt < 12 : k === "hil" ? now - x.hilAt < 12 : !!x.fer; };
const paha = (g, k) => scaledCost(g, T[k][1]);

export function valiCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), E = ensureEy(g), L = eyaletler(g), ai = monthIdx(g), az = azHareket(), o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o, altin = g.c.osm.gold, gec = k => (now - (U.at[k] || -9e9)) / 1000; if (az) t = 1.3; U.m = { s: o, ox, oy, g, ac, sol: Math.max(0, -ox / o), sag: Math.min(W, (w - ox) / o) }; const D = U.el, sur = D && D.mov ? D.k : null, hd = sur ? eyAt(g, D.x, D.y) : null;
  if (!L.includes(U.sec)) U.sec = L[0]; c.save(); c.translate(ox, oy); c.scale(o, o); c.drawImage(arka(), 0, 0, W, H);
  // İstanbul
  { const [x, y] = IST; isik(c, x, y - 8, 30, "255,226,140", 0.5); c.save(); c.translate(x, y); c.scale(0.8, 0.8); kutu(c, "#ead8b4", -16, -10, 32, 12, 1); kubbe(c, 0, -10, 10); kubbe(c, -11, -9, 5); kubbe(c, 11, -9, 5); for (const d of [-18, 18]) minare(c, d, 2, 28); c.restore(); if (E.sey) { const e = E.sey.to === "edirne" ? [104, 84] : [160, 116]; atli(c, e[0] + Math.sin(t * 0.5) * 5, e[1], 0.95, t, 1); atli(c, e[0] - 22 + Math.sin(t * 0.5) * 5, e[1] + 4, 0.7, t + 1, 1); oval(c, "#ffd860", e[0] + Math.sin(t * 0.5) * 5, e[1] - 34, 3.4); } }
  for (const id of Object.keys(YER).sort((a, b) => YER[a][1] - YER[b][1])) { const [x, y] = YER[id], X = E.e[id]; if (!X || !L.includes(id)) continue; const r = reported(g, id), on = U.sec === id; if (sur) { const yk = yasak(g, sur, id); isik(c, x, y - 8, 44, yk ? "120,60,50" : "255,232,140", hd === id ? 0.9 : 0.4 + 0.12 * Math.sin(t * 5)); } if (on && !sur) { c.strokeStyle = "#b8323a"; c.lineWidth = 2; c.setLineDash([4, 3]); c.lineDashOffset = -t * 8; c.beginPath(); c.ellipse(x, y + 1, 35, 12, 0, 0, TAU); c.stroke(); c.setLineDash([]); }
    oval(c, "rgba(70,36,10,.25)", x, y + 4, 31, 6); c.save(); c.translate(x, y); MIN[id](c); c.restore();
    // sancak: sadakat
    { const b = r.bag, sx = x + 25, d = b < 35 ? 1 : 0; ciz(c, "#5a3418", 1.7, [[sx, y + 3], [sx, y - 29]]); c.fillStyle = d ? "#3a2a2a" : b < 60 ? "#c87a3a" : "#c0212e"; c.beginPath(); c.moveTo(sx, y - 29); if (d) { c.lineTo(sx + 4, y - 26); c.lineTo(sx + 3, y - 13); c.lineTo(sx, y - 16); } else { for (let i = 0; i <= 5; i++) c.lineTo(sx + i * 3, y - 29 + Math.sin(t * 4 - i + x) * 1.2); for (let i = 5; i >= 0; i--) c.lineTo(sx + i * 3, y - 20 + Math.sin(t * 4 - i + x) * 1.2); } c.fill(); }
    // altın: gelir
    for (let i = 0; i < Math.round(r.gel / 20); i++) { oval(c, "#a8701c", x - 29 + (i % 2) * 6, y + 4 - Math.floor(i / 2) * 3.4, 4, 2); oval(c, "#ffd860", x - 29 + (i % 2) * 6, y + 3 - Math.floor(i / 2) * 3.4, 4, 2); }
    // duman ve eşkıya: düzen
    if (r.duz < 45) { for (let k = 0; k < 4; k++) { const u = (t * 0.32 + k / 4 + has(x)) % 1; oval(c, `rgba(50,40,40,${0.45 * (1 - u)})`, x - 12 + Math.sin(u * 5 + k) * 4, y - 12 - u * 30, 3 + u * 7); } cokgen(c, "#f08a2a", [[x - 16, y - 8], [x - 12 + Math.sin(t * 9) * 1.5, y - 18], [x - 8, y - 8]]); person(c, x + 14, y + 9, 22, { act: "talk", sword: true, say: true, t: t + x, seed: 4, dir: -1, robe: "#2c2024", hat: "takke", hatColor: "#1a1216", kal: 1 }); }
    // arzuhalci kalabalığı: şikâyet
    const kl = Math.min(4, Math.round(Math.max(X.sk / 2.4, (r.sik - 40) / 14))); for (let i = 0; i < kl; i++) { const px = x - 16 + i * 9, py = y + 13 + (i % 2) * 3; person(c, px, py, 20, { act: "talk", t: t + i * 1.7, seed: i * 7 + 3, dir: i % 2 ? -1 : 1, robe: ["#8a6a3a", "#5a6a4a", "#7a4a3a", "#6a5a6a"][i], hat: "takke", hatColor: "#d8c8a8", kal: 1 }); if (i === 0) { kutu(c, "#fff6e0", px - 3, py - 31 + Math.sin(t * 4) * 1.5, 8, 9, 1); ciz(c, "#b8323a", 1.4, [[px + 1, py - 29 + Math.sin(t * 4) * 1.5], [px + 1, py - 26 + Math.sin(t * 4) * 1.5]]); } }
    if (X.sal) { kutu(c, "#6a3a1a", x - 36, y - 13, 11, 9, 2); kutu(c, "#e0b050", x - 32, y - 11, 3, 5, 1); } if (r.src === "muf") { oval(c, "#e8f4f8", x - 22, y - 27, 6.4, 6.4); c.strokeStyle = "#8a5a1c"; c.lineWidth = 2; c.beginPath(); c.arc(x - 22, y - 27, 6, 0, TAU); c.stroke(); ciz(c, "#8a5a1c", 2.6, [[x - 26, y - 22], [x - 31, y - 17]]); }
    const pa = gec("v" + id); if (pa < 1.8) for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, R = 10 + pa * 26; yildiz(c, x + Math.cos(a) * R, y - 10 + Math.sin(a) * R * 0.8, 4.4 * (1 - pa / 1.8), a, "#ffe27a"); }
    ad(c, eyName(id), x, y + (kl ? 25 : 16), { f: 11, on }); }
  // yoldaki atlılar
  const yolda = []; for (const id of L) { const f = E.e[id].fer; if (f) yolda.push([id, f.t, (ai - f.at + 0.4) / (f.due - f.at + 0.6)]); if (E.mufGo && E.mufGo[id]) yolda.push([id, "muf", (ai - E.mufGo[id] + 2.4) / 2.6]); } for (const [id, k, u0] of yolda) { const g0 = gec("y" + id + k), u = clamp(u0 * Math.min(1, g0 / 2.4) + Math.sin(t * 0.6 + id.length) * 0.03, 0.05, 0.92), [x, y] = egri(id, u); atli(c, x, y, 0.8, t + id.length, YER[id][0] > IST[0] ? 1 : -1, k); }
  for (const id of L) { const v = gec("h" + id); if (v < 2.2) { const [x, y] = egri(id, k01(v / 2)); atli(c, x, y, 0.8, t, YER[id][0] > IST[0] ? 1 : -1, "hil"); } }
  // tepsi
  const TY_ = TEPSI.map(k => `${T[k][2]()} · ${sayi(paha(g, k))}`); let tf = 9; const olc = () => { c.font = `700 ${tf}px Mulish, system-ui, sans-serif`; return Math.max(...TY_.map(q => c.measureText(q).width)) + 13; }; while (tf > 6.5 && olc() > 65) tf -= 0.5;   // beş yazı da aynı boyda
  for (const [i, k] of TEPSI.entries()) { const yok = altin < paha(g, k); if (sur !== k) muhur(c, k, TX[k], TY - 3, 14.5, yok); ad(c, TY_[i], TX[k], TY + 19, { f: tf, en: 65, bg: "rgba(20,6,8,.75)", r: yok ? "#ff9a8a" : "#ffe6a8" }); }
  // kapıdaki köylü
  const dv = dertVar(g), kd = dv || (U.soz && U.soz.kim === KOY); { const [x, y] = KOYLU, z = 50; kutu(c, "#5a3018", 350, 284, 50, 16, 3); if (dv) isik(c, x, 258, 34, "255,232,140", 0.5 + 0.2 * Math.sin(t * 5)); if (kd) { person(c, x, 290, z, { act: "talk", t, seed: 21, dir: -1, robe: "#7a5a34", trim: "#c8a878", sash: "#8a3a2a", hat: "takke", hatColor: "#e8dcc0", beard: "#9a8a78", beardLen: 1, kal: 1 }); const n = Math.sin(t * 3) * 2; if (dv) { yildiz(c, x, 228 + n, 9.6, t * 0.8, "#8a4a10"); yildiz(c, x, 228 + n, 8, t * 0.8, "#ffdf5a"); } } else { oval(c, "#4a2412", x, 283, 15, 4); oval(c, "#a8683a", x, 280, 15, 5); } }
  if (!U.ogr && !D && L.length) { const k = "muf", id = L.find(q => !yasak(g, k, q)); if (id && altin >= paha(g, k)) { const [bx, by] = YER[id], u = (t * 0.32) % 1, q = k01(u * 1.3), x = TX[k] + (bx - TX[k]) * q, y = TY + (by - TY) * q; c.globalAlpha = Math.sin(u * Math.PI); oval(c, "#fff6e0", x + 5, y + 8, 6, 7, -0.4); ciz(c, "#fff6e0", 5, [[x + 1, y + 5], [x - 3, y - 6]]); oval(c, "rgba(255,230,150,.6)", x - 3, y - 7, 8); c.globalAlpha = 1; } }
  if (sur) { muhur(c, sur, D.x, D.y - 14, 18); if (hd) ad(c, eyName(hd), D.x, D.y - 42, { f: 12, on: 1 }); }
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, clamp(Z.x, U.m.sol + 16, U.m.sag - 16), Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.vl) { cv.dataset.vl = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, k: y > 246 ? TEPSI.find(k => Math.abs(x - TX[k]) < 32) : null }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { E.mov = 1; U.ogr = 1; sound("tap"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { g: G, ac: B } = U.m; if (!E.mov) return dokun(x, y, E.k); const id = eyAt(G, x, y); if (id) return B("vl-ver", E.k + ":" + id); sound("wood"); }); }
}
function dokun(x, y, k) {
  const { g, ac } = U.m; if (k) { sound("tap"); return de(TX[k], 226, { muf: _t("Gerçek hâli gösterir. İki ay sürer."), hil: _t("Valinin sadakatini artırır."), af: _t("Halkın şikâyetini azaltır."), eskiya: _t("Yolları temizler, düzen artar."), asker: _t("Orduya yiğit yazar, halk söylenir.") }[k]); }
  const dv = dertVar(g); if (x > 348 && y > 224) { if (dv) return ac("vl-ver", "dinle:" + dv); sound("step"); return de(KOYLU[0] - 2, 262, _t("Bugün kapıda kimse yok.")); }
  const id = eyAt(g, x, y); if (id) { sound("tap"); return ac("vl-ver", "sec:" + id); } if (Math.hypot(x - IST[0], y - IST[1] + 8) < 24) { sound("nal"); return de(IST[0], 58, _t("Emirler buradan yola çıkar.")); } if (y < 244) sound("pour");
}

// ============================================================ sağ taraf
const oz = nm => { let n = 7; for (const q of nm) n = (n * 31 + q.charCodeAt(0)) % 9973; return n; }, YUZ = {};
const yuz = x => { const v = x.v, n = oz(v.nm), e = x.k.bag < 35 ? "supheli" : x.k.duz < 40 ? "endiseli" : "gururlu", k = v.nm + e; if (YUZ[k]) return YUZ[k]; const c = document.createElement("canvas"); c.width = c.height = 112; const d = c.getContext("2d"), q = d.createRadialGradient(56, 42, 4, 56, 56, 72); q.addColorStop(0, "#c8a45a"); q.addColorStop(1, "#4a2418"); d.fillStyle = q; d.fillRect(0, 0, 112, 112); drawTalker(d, 56, 60 + 176 * 0.605, 176, "vali" + n, { t: 0.4, expr: e, look: { full: true, age: 38 + n % 24, skin: ["#e2b48e", "#d6a078", "#c98e68", "#e8c09c"][n % 4], robe: ["#3f6a4a", "#8a3a2a", "#2f5a86", "#7a4a80", "#8a6a2a"][n % 5], trim: "#e0b050", inner: "#f0e6d0", hat: "kavuk", beard: ["#2a1a10", "#5a3a20", "#8a8078", "#3a2a20"][(n >> 3) % 4], plume: null } }); return (YUZ[k] = c.toDataURL()); };
export function valiSayfa(g) {
  const E = ensureEy(g), L = eyaletler(g), ai = monthIdx(g); if (!L.includes(U.sec)) U.sec = L[0]; const id = U.sec, x = E.e[id], r = reported(g, id), y = Math.floor((ai - x.v.since) / 12), gor = r.src === "muf", ky = 24 - (ai - E.seyAt), sy = E.sey || ky > 0 || (g.court.pad && g.court.pad.sefer) || g.c.osm.gold < scaledCost(g, 6), az = ai - x.azlAt < 6;
  const cub = (s, ad, v, kt) => `<div class="al-o${kt ? " az" : ""}">${simgeSvg(s)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i></div>`;
  return `<div class="im al vl"><div class="im-l"><canvas id="vl-cv" aria-label="${esc(_t("Eyalet haritası"))}"></canvas></div><div class="im-r">
    <div class="al-k"><div class="am-k"><img src="${yuz(x)}" alt=""><div><b class="al-b">${esc(eyName(id))}</b><p class="cz-r">${esc(unvan(x.v.nm))} · ${esc(y ? _t`${y} yıldır` : _t("yeni geldi"))}</p></div></div>
      <p class="vl-s${gor ? " ok" : ""}">${simgeSvg(gor ? "goz" : "konus")}<span>${esc(gor ? _t("Gerçek hâli bu") : _t("Valinin sözü. Doğru mu?"))}</span></p>
      ${cub("terazi", _t("Düzen"), r.duz, r.duz < 45)}${cub("kese", _t("Gelir"), r.gel, r.gel < 40)}${cub("konus", _t("Şikâyet"), r.sik, r.sik > 55)}${cub("yildiz", _t("Sadakat"), r.bag, r.bag < 35)}
      <div class="al-ds"><button type="button" class="al-d" data-rw="vl-ver" data-arg="sal:${id}" title="${esc(_t("Salyaneli eyaletin gelirinin bir kısmı eyalette kalır: düzen ve bağlılık artar, hazineye az gelir."))}">${simgeSvg(x.sal ? "kese" : "sandik")}<b>${esc(x.sal ? _t("Geliri al") : _t("Gelir orada kalsın"))}</b></button><button type="button" class="al-d" data-rw="vl-ver" data-arg="azl:${id}"${az ? " disabled" : ""}>${simgeSvg("cik")}<b>${esc(az ? _t("Yeni atandı") : _t("Valiyi değiştir"))}</b></button></div></div>
    <div class="al-k"><b class="al-b">${esc(E.sey ? _t`Yoldasın · ${Math.max(0, E.sey.back - ai)} ay` : _t("Kendin git, gör"))}</b>${E.sey ? "" : `<p class="cz-r">${esc(ky > 0 ? _t`${ky} ay sonra yine çıkabilirsin.` : _t("Üç ay sürer. Saray o sırada boş kalır."))}</p><div class="al-ds">${[["edirne", _t("Edirne")], ["bursa", _t("Bursa")]].map(([k, a]) => `<button type="button" class="al-d" data-rw="vl-ver" data-arg="sey:${k}"${sy ? " disabled" : ""}>${simgeSvg("at")}<b>${esc(a)}</b><u>${sayi(scaledCost(g, 6))}</u></button>`).join("")}</div>`}</div>
    <div class="al-k"><div class="al-ds"><button type="button" class="al-d ey-df" data-rw="eyalet-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
  </div></div>`;
}
export const valiTut = () => !!(U.el && U.el.mov);
export const valiBirak = () => { U.el = null; if (U.soz && U.soz.kim) sus(); U.soz = null; };
export const valiSec = id => { U.sec = id; };
export function valiOldu(k, id, soz) { const n = performance.now(); if (YER[id]) U.sec = id; if (k === "dinle") { U.at["v" + id] = n; return de(KOYLU[0] - 2, 238, soz, KOY, "endiseli"); } if (k === "hil") { U.at["h" + id] = n; U.at["v" + id] = n + 2000; } else if (T[k]) U.at["y" + id + k] = n; else if (k === "sal") U.at["v" + id] = n; }
window.__vl = { U, YER, TX, TY, IST, KOYLU };
