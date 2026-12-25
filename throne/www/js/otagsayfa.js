// Otağ-ı Hümayun (2.3): sefer sayfası. Barışta boş harita masası; savaşta tuğu düşman kalesine sürükleyince sefer başlar.
// Sefer sürerken ordunun yürüyüşü ve kuşatma canlı görünür; çuvalı orduya sürükle (zahire), ateşe dokun (moral). Kurallar padisah.js'te.
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx, landPath } from "./realm.js";
import { PROV, COUNTRIES, LAND, HOLES } from "./world.js";
import { scaledCost } from "./court.js";
import { ensurePad, seferCost, seferTargets, seferArmies, seferOrdu, kafileVar, atesVar } from "./padisah.js";
import { seasonOf } from "./mevsim.js";
import { person, bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01, has } from "./canli.js";
import { kut, oval, ciz, cokgen, kutu, dusey, isik, yildiz } from "./mektepsayfa.js";
import { atli } from "./valisayfa.js";
import { kfmt } from "./worldmap.js";
import { tatCiz, tatHtml, tatBas, tatOyna, tatKoy, tatIptal, tatOyunda, tatTut, tatBirak } from "./tatbikat.js";

const W = 400, H = 300;
const U = { m: null, el: null, soz: null, at: {}, hd: null, sec: {}, sul: 0, ogr: 0, H: null };
const TUG = [36, 262], ATIM = [366, 262], CUVAL = [34, 268], ATES = [150, 240];
const orduX = i => 88 + i * 40;

// ---------- masa: hedefler ve ordular (ayda bir hesaplanır)
function masa(g) {
  const A0 = seferArmies(g), k = [monthIdx(g), A0.length, g.c[g.player].wars.join(), Object.values(g.owner).filter(o => o === g.player).length].join("|"); if (U.H && U.H.g === g && U.H.k === k) return U.H;
  const T = seferTargets(g).slice(0, 7), P = T.map(q => PROV[q.p]), I = PROV.istanbul, X = [I.x, ...P.map(q => q.x)], Y = [I.y, ...P.map(q => q.y)], x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), s = Math.min(280 / Math.max(T.length ? 120 : 620, x1 - x0), 120 / Math.max(60, y1 - y0)), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w2 = (x, y) => [200 + (x - cx) * s, 116 + (y - cy) * s];
  const N = [{ p: "istanbul", x: 0, y: 0 }, ...T.map(q => ({ ...q, x: 0, y: 0 }))]; for (const n of N) [n.x, n.y] = w2(PROV[n.p].x, PROV[n.p].y);
  for (let i = 0; i < 160; i++) for (let a = 0; a < N.length; a++) for (let b = a + 1; b < N.length; b++) { const dx = (N[b].x - N[a].x) / 70 || 0.01 * (b - a), dy = (N[b].y - N[a].y) / 48 || 0.01, r = Math.hypot(dx, dy); if (r < 1) { const f = (1 - r) / r * 0.3; for (const [q, y] of [[N[a], -1], [N[b], 1]]) { q.x = clamp(q.x + dx * f * 70 * y, 42, 358); q.y = clamp(q.y + dy * f * 48 * y, 52, 176); } } }
  const O = A0.map(a => { const y = landPath(g, a.p, T[0] ? T[0].p : "istanbul", g.player); return { id: a.id, d: y ? y.length : 99 }; }).filter(q => q.d < 99).sort((a, b) => a.d - b.d).slice(0, 6);
  U.H = { g, k, T: N.slice(1), I: N[0], O, w2, cv: null }; if (!N.some(n => n.p === U.hd)) U.hd = T[0] ? T[0].p : null; return U.H;
}
const secili = g => masa(g).O.filter(q => U.sec[q.id] ?? q.d <= 10).map(q => q.id);
const toplam = (g, L) => L.reduce((t, id) => { const a = g.armies.find(q => q.id === id); return t + (a ? a.n : 0); }, 0);
function masaArka(M) {
  if (M.cv) return M.cv; const cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3);
  kut(c, dusey(c, ["#7a1c24", "#4a0e16"], 0, 300), 0, 0, W, H); for (let i = 0; i < 13; i++) cokgen(c, i % 2 ? "rgba(232,194,122,.16)" : "rgba(30,4,8,.22)", [[i * 32 - 8, 0], [i * 32 + 24, 0], [i * 40 - 40, 300], [i * 40 - 80, 300]]);
  c.save(); c.shadowColor = "rgba(0,0,0,.7)"; c.shadowBlur = 18; c.shadowOffsetY = 6; kutu(c, "#7fa6a8", 10, 10, 380, 196, 5); c.restore(); c.save(); c.beginPath(); c.roundRect(10, 10, 380, 196, 5); c.clip(); const L = (A, r) => { for (const q of A) { c.beginPath(); q.forEach((p, i) => { const [x, y] = M.w2(p[0], p[1]); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fillStyle = r; c.fill(); c.strokeStyle = "#8a5a2c"; c.lineWidth = 1.5; c.lineJoin = "round"; c.stroke(); } }; L(LAND, "#e8cf98"); L(HOLES, "#7fa6a8"); for (let i = 0; i < 30; i++) { const x = has(i) * 380 + 10, y = has(i * 3 + 1) * 190 + 14; oval(c, "rgba(120,70,20,.07)", x, y, 14 + has(i + 4) * 22, 8 + has(i) * 12); } isik(c, 14, 200, 90, "110,50,20", 0.35); isik(c, 388, 14, 90, "110,50,20", 0.35);
  c.setLineDash([5, 4]); for (const n of M.T) { c.strokeStyle = "rgba(150,40,30,.6)"; c.lineWidth = 1.7; c.beginPath(); c.moveTo(M.I.x, M.I.y); c.quadraticCurveTo((n.x + M.I.x) / 2, (n.y + M.I.y) / 2 - 12, n.x, n.y); c.stroke(); } c.setLineDash([]); c.restore(); c.strokeStyle = "#7a4a20"; c.lineWidth = 3; c.beginPath(); c.roundRect(10, 10, 380, 196, 5); c.stroke();
  kut(c, dusey(c, ["#8a5228", "#5a3018"], 214, 300), 0, 216, W, 84); kut(c, "#b87a42", 0, 214, W, 5); for (let i = 0; i < 4; i++) kut(c, "rgba(40,16,6,.25)", 0, 236 + i * 17, W, 1.4); return (M.cv = cv);
}
// ---------- parçalar
function kale(c, x, y, f, renk, t, z, yik = 0) { const n = clamp(f || 1, 1, 6), h = 8 + n * 2.6; c.save(); c.translate(x, y); c.scale(z, z); oval(c, "rgba(60,30,10,.3)", 0, 3, 26, 5); kutu(c, "#b09a80", -20, -h, 40, h + 3, 1); for (let i = 0; i < 5; i++) if (!(yik > 0.3 + i * 0.12)) kut(c, "#b09a80", -19 + i * 8.4, -h - 4, 5, 5); for (const q of n > 3 ? [-20, 0, 20] : [-20, 20]) { const H2 = (h + 9) * (q === 20 && yik > 0.6 ? 0.55 : 1); kutu(c, "#cbb596", q - 5.4, -H2, 10.8, H2 + 3, 1); if (H2 > h) cokgen(c, "#8a4a3a", [[q - 7, -H2], [q, -H2 - 9], [q + 7, -H2]]); kut(c, "#4a3424", q - 1.2, -H2 + 5, 2.4, 5); } kutu(c, "#3a2416", -4.4, -7, 8.8, 10, 3); if (yik > 0.15) { cokgen(c, "#241208", [[8, 3], [10, -h * yik], [13, -h * yik * 0.6], [16, 3]]); } ciz(c, "#5a3418", 1.4, [[0, -h - 2], [0, -h - 22]]); c.fillStyle = renk; c.beginPath(); c.moveTo(0, -h - 22); for (let i = 0; i <= 4; i++) c.lineTo(i * 3.6, -h - 22 + Math.sin(t * 4 - i + x) * 1.2); for (let i = 4; i >= 0; i--) c.lineTo(i * 3.6, -h - 13 + Math.sin(t * 4 - i + x) * 1.2); c.fill(); c.restore(); }
function tug(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); ciz(c, "#8a1e24", 4, [[0, 22], [0, -34]]); for (let i = 0; i < 3; i++) kut(c, "#e8c05a", -3, 12 - i * 14, 6, 3); oval(c, "#ffd860", 0, -39, 5.4, 6); oval(c, "#fff4c0", -1.6, -41, 1.6, 2); const w = Math.sin(t * 2.4) * 3; for (const [q, r] of [[-6, "#2a1a14"], [0, "#5a2a18"], [6, "#2a1a14"]]) { c.fillStyle = r; c.beginPath(); c.moveTo(q - 3, -32); c.quadraticCurveTo(q - 7 + w, -16, q + w, 2 - Math.abs(q)); c.quadraticCurveTo(q + 6 + w * 0.6, -16, q + 3, -32); c.fill(); } kutu(c, "#e8c05a", -10, -35, 20, 5, 2); c.restore(); }
function ad(c, yz, x, y, o = {}) { let f = o.f || 11; const yaz = () => { c.font = `700 ${f}px Mulish, system-ui, sans-serif`; }; yaz(); const w = c.measureText(yz).width + 13; x = clamp(x, w / 2 + U.m.sol + 3, U.m.sag - w / 2 - 3); if (o.on) kutu(c, "#ffe08a", x - w / 2 - 1.5, y - 9, w + 3, 18, 9); kutu(c, o.bg || "rgba(44,8,18,.9)", x - w / 2, y - 7.4, w, 14.8, 7.4); c.fillStyle = o.r || "#fff0d0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, x, y + 0.8); }
function cuval(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); oval(c, "rgba(30,12,4,.3)", 0, 10, 13, 3); cokgen(c, "#d8b684", [[-11, 10], [-12, -4], [-6, -10], [6, -10], [12, -4], [11, 10]]); oval(c, "#d8b684", 0, 2, 12.6, 9); cokgen(c, "#c09a64", [[-5, -9], [-8, -16], [0, -13], [8, -16], [5, -9]]); ciz(c, "#8a3a2a", 2, [[-6, -9.6], [6, -9.6]]); ciz(c, "#a87a3c", 1.6, [[0, 7], [0, -3]]); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) ciz(c, "#a87a3c", 1.5, [[0, 4 - i * 3], [q * 4, 1 - i * 3]]); c.restore(); }
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const hedefAt = (g, x, y) => y > 212 ? null : masa(g).T.map(n => [n, Math.hypot(x - n.x, (y - n.y + 8) * 1.1)]).filter(q => q[1] < 36).sort((a, b) => a[1] - b[1]).map(q => q[0])[0] || null;
const ilerle = (g, S) => { const sg = g.siege[S.p]; if (sg && sg.by === g.player) return 1; const r = Math.max(0, ...seferOrdu(g).map(a => (a.path || []).length)); return r ? clamp(1 - r / Math.max(S.yol || r + monthIdx(g) - S.start, r), 0, 0.9) : 0.9; };

const masaBos = g => !ensurePad(g).sefer && (tatOyunda() || !g.c[g.player].wars.length);   // barış: harita yerine kum masası
export function otagCiz(cv, c, w, h, t, g, ac) {
  const az = azHareket(), o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o; if (az) t = 1.3; U.m = { s: o, ox, oy, g, ac, sol: Math.max(0, -ox / o), sag: Math.min(W, (w - ox) / o) };
  const S = ensurePad(g).sefer, TB = masaBos(g); if (TB) tatCiz(cv, c, w, h, t, g, ac); c.save(); c.translate(ox, oy); c.scale(o, o); if (!TB) (S ? yolCiz : masaCiz)(c, t, g, S, az, performance.now());
  const Z = U.soz, now = performance.now(); if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, clamp(Z.x, 96, 304), Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.ot) { cv.dataset.ot = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e), G = U.m.g, SF = ensurePad(G).sefer; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } if (masaBos(G)) return tatBas(x, y); U.el = { x, y, x0: x, y0: y, k: SF ? (Math.hypot(x - CUVAL[0], y - CUVAL[1]) < 34 ? "cuval" : null) : masa(G).T.length && Math.abs(x - TUG[0]) < 28 && y > 216 ? "tug" : null }; });
    cv.addEventListener("pointermove", e => { if (masaBos(U.m.g)) return tatOyna(...q(e)); const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { E.mov = 1; U.ogr = 1; sound(E.k === "tug" ? "davul" : "wood"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; tatIptal(); });
    cv.addEventListener("pointerup", e => { if (masaBos(U.m.g)) return tatKoy(...q(e)); const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { g: G, ac: B } = U.m; if (!E.mov) return dokun(x, y); if (E.k === "tug") { const n = hedefAt(G, x, y); if (n) return B("ot-ver", "yol:" + n.p); return sound("wood"); } if (x > 70 && y > 120) return B("ot-ver", "kafile"); sound("wood"); }); }
}
function masaCiz(c, t, g, _, az, now) {
  const M = masa(g), E = U.el, sur = E && E.mov, hd = sur ? hedefAt(g, E.x, E.y) : null, L = secili(g); c.drawImage(masaArka(M), 0, 0, W, H);
  { const { x, y } = M.I; isik(c, x, y - 6, 28, "255,226,140", 0.55); kutu(c, "#ead8b4", x - 13, y - 8, 26, 10, 1); c.fillStyle = "#5e7e94"; c.beginPath(); c.arc(x, y - 8, 9, Math.PI, 0); c.fill(); for (const d of [-15, 15]) { ciz(c, "#f0e2c4", 2.2, [[x + d, y + 2], [x + d, y - 20]]); cokgen(c, "#54687a", [[x + d - 1.7, y - 20], [x + d, y - 26], [x + d + 1.7, y - 20]]); } }
  for (const n of M.T.slice().sort((a, b) => a.y - b.y)) { const on = (sur ? hd && hd.p : U.hd) === n.p; if (sur) isik(c, n.x, n.y - 8, 40, "255,120,90", on ? 0.9 : 0.4 + 0.12 * Math.sin(t * 5)); else if (on) { c.strokeStyle = "#b8323a"; c.lineWidth = 2; c.setLineDash([4, 3]); c.lineDashOffset = -t * 8; c.beginPath(); c.ellipse(n.x, n.y + 1, 32, 11, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); } kale(c, n.x, n.y, g.fort[n.p], (COUNTRIES[n.foe] || {}).col || "#444", t, 0.86); ad(c, PROV[n.p].name, n.x, n.y + 12, { f: 10, on }); }
  if (!M.T.length) { ad(c, g.c[g.player].wars.length ? _t("Karadan varılacak düşman şehri yok") : _t("Barış var. Harita sessiz."), 200, 150, { f: 13 }); }
  // tuğ, ordular ve padişahın atı
  if (!sur) tug(c, TUG[0], TUG[1], 0.95, t); if (M.T.length) ad(c, _t("Tuğ"), TUG[0], 291, { f: 10 });
  M.O.forEach((q, i) => { const a = g.armies.find(z => z.id === q.id); if (!a) return; const x = orduX(i), on = L.includes(q.id); c.globalAlpha = on ? 1 : 0.42; if (on) isik(c, x, 262, 24, "255,226,140", 0.35); for (const [d, y] of [[-8, 0], [8, 0], [0, 4]]) person(c, x + d, 274 + y, 34, { act: "talk", say: true, sword: d === 0, t: t + i + d, seed: i * 3 + d + 9, dir: 1, robe: d ? "#8a2a2a" : "#2f5a86", hat: "bork", hatColor: "#f4ecd8", kal: 1 }); c.globalAlpha = 1; ad(c, kfmt(a.n), x, 290, { f: 10, on }); if (on) { oval(c, "#3f8a4a", x + 14, 234, 6.4, 6.4); ciz(c, "#fff", 2, [[x + 11, 234], [x + 13.4, 236.6], [x + 17.4, 231.4]]); } });
  { const [x, y] = ATIM; if (U.sul) isik(c, x, y, 34, "255,226,140", 0.6); c.globalAlpha = U.sul ? 1 : 0.5; atli(c, x, y + 12, 1.02, U.sul ? t * 0.5 : 0, -1, null, "#f0e8dc", "#a01e2c"); if (U.sul) { yildiz(c, x - 1, y - 28, 6, -Math.PI / 2 + Math.sin(t * 2) * 0.1, "#ffd860"); } c.globalAlpha = 1; ad(c, U.sul ? _t("Sen de") : _t("Sen?"), x, 291, { f: 10, on: U.sul }); }
  if (!U.ogr && !E && M.T.length && L.length) { const n = M.T.find(q => q.p === U.hd) || M.T[0], u = (t * 0.32) % 1, q = k01(u * 1.3), x = TUG[0] + (n.x - TUG[0]) * q, y = TUG[1] + (n.y - TUG[1]) * q; c.globalAlpha = Math.sin(u * Math.PI); oval(c, "#fff6e0", x + 5, y + 8, 6, 7, -0.4); ciz(c, "#fff6e0", 5, [[x + 1, y + 5], [x - 3, y - 6]]); oval(c, "rgba(255,230,150,.6)", x - 3, y - 7, 8); c.globalAlpha = 1; }
  if (sur) { tug(c, E.x, E.y - 10, 1.15, t * 1.6); if (hd) ad(c, PROV[hd.p].name, E.x, E.y - 66, { f: 12, on: 1 }); } void now; void az;
}
let YOL = null;
function yolArka(s) {
  if (YOL && YOL.s === s) return YOL.cv; const kis = s === "kis", cv = document.createElement("canvas"); cv.width = W * 3; cv.height = H * 3; const c = cv.getContext("2d"); c.scale(3, 3); kut(c, dusey(c, kis ? ["#7e92ac", "#dfe5ea"] : s === "guz" ? ["#7a86a8", "#f4c890"] : ["#6aaeda", "#fce6bc"], 0, 150), 0, 0, W, 170); for (const [x, y, r] of [[70, 34, 24], [190, 22, 18], [320, 40, 26]]) for (const [a, b, q] of [[0, 0, 1], [-0.8, 3, 0.7], [0.8, 3, 0.65]]) oval(c, "rgba(255,252,244,.78)", x + a * r, y + b, r * q, r * q * 0.34);
  for (const [y, r, k] of [[118, kis ? "#c0ccd8" : "#9ab0b8", 34], [138, kis ? "#d4dce4" : "#8aa47c", 22]]) { c.fillStyle = r; c.beginPath(); c.moveTo(0, 190); for (let i = 0; i <= 16; i++) c.lineTo(i * 25, y - has(i + k) * k); c.lineTo(400, 190); c.fill(); } kut(c, dusey(c, kis ? ["#eef2f6", "#ccd4de"] : s === "guz" ? ["#c8a45c", "#8a6a34"] : ["#a4b468", "#6e8a44"], 150, 300), 0, 154, W, 146);
  c.fillStyle = kis ? "#d8d2c8" : "#d8b880"; c.beginPath(); c.moveTo(0, 214); c.bezierCurveTo(120, 196, 220, 226, 330, 190); c.lineTo(352, 198); c.bezierCurveTo(240, 250, 120, 224, 0, 244); c.fill(); for (let i = 0; i < 70; i++) { const x = has(i) * 400, y = 162 + has(i * 3) * 134; if (y > 194 && y < 246) continue; ciz(c, kis ? "#b8c4d0" : "rgba(50,70,24,.45)", 1.4, [[x, y], [x + 1, y - 5], [x + 3, y]]); } for (const [x, y, k] of [[22, 176, 1], [118, 168, 0.8], [196, 172, 0.7], [238, 284, 1.2], [386, 288, 1.3]]) { ciz(c, "#5a3820", 3 * k, [[x, y], [x, y - 14 * k]]); for (const q of [0, 1, 2]) cokgen(c, kis ? (q ? "#f0f4f8" : "#8aa09a") : ["#3e5e3a", "#4c7044", "#5a824e"][q], [[x - (13 - q * 3) * k, y - (8 + q * 9) * k], [x, y - (27 + q * 8) * k], [x + (13 - q * 3) * k, y - (8 + q * 9) * k]]); } YOL = { s, cv }; return cv;
}
function yolCiz(c, t, g, S, az, now) {
  const E = U.el, sur = E && E.mov, u = ilerle(g, S), sg = g.siege[S.p], kus = sg && sg.by === g.player, pr = kus ? sg.prog : 0, s = seasonOf(g.m).id, ik = S.ikm ?? 100, L = seferOrdu(g), n = L.reduce((q, a) => q + a.n, 0), gec = k => (now - (U.at[k] || -9e9)) / 1000, dur = kus || S.kis === "kal"; c.drawImage(yolArka(s), 0, 0, W, H);
  // hedef kale
  kale(c, 336, 190, (g.fort[S.p] || 1) + 1, (COUNTRIES[S.foe] || {}).col || "#444", t, 1.7, pr); ad(c, PROV[S.p].name, 336, 208, { f: 12 }); if (kus) { kutu(c, "rgba(30,6,10,.8)", 296, 219, 80, 8, 4); kutu(c, "#e0483a", 297.5, 220.5, 77 * pr, 5, 2.5); for (let k = 0; k < 3; k++) { const v = (t * 0.4 + k / 3) % 1; oval(c, `rgba(60,50,46,${0.5 * (1 - v)})`, 352 + Math.sin(v * 5 + k) * 6, 160 - v * 60, 5 + v * 12); } }
  // ordu kolu
  const bx = 122 + u * 108, m = clamp(Math.round(n / 9000) + 3, 4, 10); if (sur) isik(c, bx, 214, 70, "255,232,140", 0.6); for (let i = m - 1; i >= 0; i--) { const x = bx - i * 13 + (i % 2) * 4, y = 222 + (i % 3) * 7 - (dur ? 0 : Math.abs(Math.sin(t * 5 + i)) * 1.6); person(c, x, y, 38, { act: dur ? "talk" : "walk", say: true, sword: i % 2 === 0, t: t + i * 0.6, seed: i * 5 + 1, dir: 1, robe: ["#8a2a2a", "#2f5a86", "#3f6a4a"][i % 3], hat: "bork", hatColor: "#f4ecd8", kal: 1 }); } tug(c, bx + 14, 212, 0.62, t * (dur ? 1 : 2)); if (S.sultan) { atli(c, bx + 36, 226, 1.05, dur ? 0 : t * 0.6, 1, null, "#f0e8dc", "#a01e2c"); yildiz(c, bx + 38, 184, 5.4, -Math.PI / 2, "#ffd860"); }
  if (kus) for (const k of [0, 1]) { const T0 = (t * 0.4 + k * 0.5) % 1, x = 252 + k * 10, y = 236 + k * 14; kutu(c, "#6a4020", x - 12, y - 4, 20, 5, 2); c.save(); c.translate(x, y - 7); c.rotate(-0.35); kutu(c, "#c8923a", -10, -4, 28, 8, 3); c.restore(); oval(c, "#3a1c0c", x - 2, y, 6, 6); oval(c, "#8a5228", x - 2, y, 3.6, 3.6); if (T0 < 0.35 && !az) { const v = T0 / 0.35; oval(c, "#1a1416", x + 18 + (330 - x) * v, y - 14 - (y - 184) * v - Math.sin(v * Math.PI) * 22, 3); oval(c, `rgba(240,234,226,${0.7 * (1 - v)})`, x + 22 + v * 8, y - 16 - v * 10, 5 + v * 10); } }
  // çadırlar ve ateş
  for (const [x, y, r] of [[64, 176, "#a02a34"], [104, 172, "#2f5a86"]]) { cokgen(c, r, [[x - 20, y + 6], [x, y - 24], [x + 20, y + 6]]); cokgen(c, "rgba(255,240,210,.35)", [[x - 6, y - 15], [x, y - 24], [x + 6, y - 15]]); cokgen(c, "#2a0e10", [[x - 5, y + 6], [x, y - 8], [x + 5, y + 6]]); oval(c, "#ffd860", x, y - 26, 2, 2.6); }
  { const [x, y] = [ATES[0], ATES[1] + 26], v = atesVar(g), a = gec("ates"); isik(c, x, y - 6, v ? 44 : 26, "255,160,60", (v ? 0.6 : 0.35) + 0.12 * Math.sin(t * 7)); ciz(c, "#4a2a14", 3.4, [[x - 12, y + 3], [x + 12, y - 1]]); ciz(c, "#5a3418", 3.4, [[x - 12, y - 1], [x + 12, y + 3]]); const k = (v ? 1.3 : 0.9) + (a < 2 ? 1 - a / 2 : 0); for (const [d, r, q] of [[-6, "#e8501e", 15], [6, "#ff8a2a", 17], [0, "#ffd45a", 22]]) cokgen(c, r, [[x + d - 6, y + 1], [x + d + Math.sin(t * 8 + d) * 3, y - q * k], [x + d + 6, y + 1]]); if (a < 2.4) for (let i = 0; i < 12; i++) { const b = i / 12 * 6.283, R = 10 + a * 30; yildiz(c, x + Math.cos(b) * R, y - 10 + Math.sin(b) * R * 0.7, 4.4 * (1 - a / 2.4), b, "#ffe27a"); } ad(c, v ? _t("Askerle otur") : _t("Ateş"), x, y + 15, { f: 10, on: v }); }
  // zahire
  { const [x, y] = CUVAL, v = kafileVar(g); if (v && !sur) isik(c, x, y - 4, 34, "255,232,140", 0.45 + 0.2 * Math.sin(t * 4)); if (!sur) cuval(c, x, y - 2, 1.5); ad(c, `${_t("Kafile")} · ${sayi(scaledCost(g, 2))}`, x, y + 23, { f: 10, on: v }); const N = Math.round(ik / 14), a = gec("kafile"); for (let i = 0; i < N; i++) cuval(c, Math.max(112, bx - m * 13 + 40) - (i % 4) * 11, 262 - Math.floor(i / 4) * 11 + (i % 2), 0.62); if (ik < 30) ad(c, _t("Aç!"), bx - m * 7, 176, { f: 12, bg: "rgba(160,30,30,.95)" }); if (a < 2.2) for (const i of [0, 1, 2]) { const q = k01(a / 2); cuval(c, 20 + (bx - 60) * q - i * 18, 250 - Math.abs(Math.sin(t * 8 + i)) * 4, 0.9); } }
  if (s === "kis" && !az) for (let i = 0; i < 40; i++) { const v = (t * (0.07 + has(i) * 0.05) + has(i * 3)) % 1; oval(c, "rgba(255,255,255,.92)", (has(i * 5) * 430 + Math.sin(t + i) * 9 - v * 24 + 400) % 400, v * 300, 1 + has(i + 2) * 1.5); }
  if (sur) cuval(c, E.x, E.y - 6, 1.8);
}
function dokun(x, y) {
  const { g, ac } = U.m, S = ensurePad(g).sefer; if (S) {
    if (Math.hypot(x - ATES[0], y - ATES[1] - 20) < 28) return ac("ot-ver", "ates"); if (Math.hypot(x - CUVAL[0], y - CUVAL[1]) < 34) { sound("wood"); return de(110, 214, _t("Çuvalı orduya götür, asker doysun.")); }
    if (x > 286 && y > 120 && y < 230) { sound("davul"); const f = g.fort[S.p] || 0, q = g.siege[S.p]; const ku = q && q.by === g.player; return de(300, 118, ku ? _t("Surlar çatlıyor, hünkârım!") : f > 3 ? _t("Bu kalenin suru kalın.") : _t("Az kaldı, kale göründü.")); }
    if (y > 160) { sound("alkis"); titre(14); const m = seferOrdu(g).reduce((a, b) => a + b.mor, 0) / Math.max(1, seferOrdu(g).length); const ac0 = (S.ikm ?? 100) < 30; return de(150, 172, ac0 ? _t("Ekmek yok, padişahım!") : m < 0.5 ? _t("Yorulduk, padişahım.") : _t("Padişahım çok yaşa!")); } return; }
  const M = masa(g), n = hedefAt(g, x, y); if (n) { sound("tap"); return ac("ot-ver", "hedef:" + n.p); } if (y > 214) { if (Math.abs(x - TUG[0]) < 26) { sound("davul"); return de(110, 200, M.T.length ? _t("Tuğu bir kaleye götür: sefer başlar.") : _t("Tuğlar savaş bekler.")); } if (x > 336) return ac("ot-ver", "sultan"); const i = M.O.findIndex((_, j) => Math.abs(x - orduX(j)) < 20); if (i >= 0) return ac("ot-ver", "ordu:" + M.O[i].id); } else { sound("page"); if (!M.T.length) de(200, 90, _t("Savaş yoksa sefer de yok, hünkârım.")); }
}

export function otagSayfa(g) {
  const P = ensurePad(g), S = P.sefer, me = g.c[g.player], cub = (s, ad, v, kt) => `<div class="al-o${kt ? " az" : ""}">${simgeSvg(s)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i></div>`, d = (arg, s, ad, u, kap, ana) => `<button type="button" class="al-d${ana ? " ana" : ""}" data-rw="ot-ver" data-arg="${arg}"${kap ? " disabled" : ""}>${simgeSvg(s)}<b>${esc(ad)}</b>${u != null ? `<u>${sayi(u)}</u>` : ""}</button>`; let ic;
  if (S) { const L = seferOrdu(g), n = L.reduce((q, a) => q + a.n, 0), mor = L.reduce((q, a) => q + a.mor, 0) / Math.max(1, L.length) * 100, sg = g.siege[S.p], ku = sg && sg.by === g.player, kf = 3 - (monthIdx(g) - (S.kafAt ?? -99)), at = 3 - (monthIdx(g) - (S.atesAt ?? -99)), ik = S.ikm ?? 100;
    ic = `<div class="al-k"><b class="al-b">${esc(PROV[S.p].name)} <small>${esc(COUNTRIES[S.foe].short)}</small></b><p class="cz-r">${esc(monthIdx(g) > S.start ? _t`${monthIdx(g) - S.start} aydır yolda · ${kfmt(n)} asker` : _t`Yola yeni çıktı · ${kfmt(n)} asker`)}</p>${cub("basak", _t("Zahire"), ik, ik < 35)}${cub("kalkan", _t("Moral"), mor, mor < 45)}${cub(ku ? "cekic" : "ayak", ku ? _t("Kuşatma") : _t("Yol"), (ku ? sg.prog : ilerle(g, S)) * 100)}
      <div class="al-ds">${d("kafile", "basak", kf > 0 ? _t`${kf} ay sonra` : _t("Zahire yolla"), scaledCost(g, 2), !kafileVar(g) || me.gold < scaledCost(g, 2), ik < 50)}${d("ates", "mum", at > 0 ? _t`${at} ay sonra` : _t("Ateş başına otur"), null, !atesVar(g), mor < 50)}</div></div>`;
  } else { const M = masa(g), n = M.T.find(q => q.p === U.hd), L = secili(g), b = seferCost(g);
    ic = n ? `<div class="al-k"><b class="al-b">${esc(PROV[n.p].name)} <small>${esc(COUNTRIES[n.foe].short)}</small></b><div class="ey-s">${simgeSvg("kalkan")}<span>${esc(_t("Sur"))}</span><u>${g.fort[n.p] || 0}</u></div><div class="ey-s">${simgeSvg("at")}<span>${esc(_t("Uzaklık"))}</span><u>${n.d}</u></div><div class="ey-s">${simgeSvg("kilic")}<span>${esc(_t("Askerin"))}</span><u>${kfmt(toplam(g, L))}</u></div>
      <div class="al-ds">${d("yol:" + n.p, "kilic", !L.length ? _t("Ordu seç") : _t("Tuğları dik"), b, !L.length || me.gold < b, 1)}</div><div class="al-ds">${d("sultan", U.sul ? "tac" : "at", U.sul ? _t("Sen de gidiyorsun") : _t("Sen de git"))}</div><p class="cz-r">${esc(U.sul ? _t("Asker coşar; ama saray başsız kalır.") : _t("Sen İstanbul'da kalırsın."))}</p></div>`
      : masaBos(g) ? tatHtml(g) : `<div class="al-k"><b class="al-b">${esc(me.wars.length ? _t("Yol kapalı") : _t("Barış zamanı"))}</b><p class="cz-r">${esc(me.wars.length ? _t("Düşmana karadan yol yok. Donanmayı dene.") : _t("Sefer için önce savaş gerekir."))}</p><div class="al-ds"><button type="button" class="al-d ana" data-rw="${me.wars.length ? "fleet" : "rels"}">${simgeSvg(me.wars.length ? "gemi" : "mektup")}<b>${esc(me.wars.length ? _t("Tersane") : _t("Dış ilişkiler"))}</b></button></div></div>`;
    if (P.last) ic += `<div class="al-k"><div class="ey-s">${simgeSvg(P.last.ok ? "yildiz" : "ayak")}<span>${esc(_t("Son sefer"))}: ${esc(PROV[P.last.p].name)}</span><u class="ot-y">${esc(P.last.ok ? _t("zafer") : _t("sonuçsuz"))}</u></div></div>`; }
  return `<div class="im al ot"><div class="im-l"><canvas id="ot-cv" aria-label="${esc(_t("Otağ-ı Hümayun"))}"></canvas></div><div class="im-r">${ic}${S || tatOyunda() ? "" : `<div class="al-k"><div class="al-ds"><button type="button" class="al-d ey-df" data-rw="sefer-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>`}</div></div>`;
}
export const otagTut = () => !!(U.el && U.el.mov) || tatTut();
export const otagBirak = () => { U.el = null; U.soz = null; tatBirak(); };
export const otagHedef = (g, p) => { const M = masa(g); if (M.T.some(q => q.p === p)) { U.hd = p; return true; } return false; };
export const otagSecim = g => ({ ids: secili(g), sul: !!U.sul });
export const otagSultan = () => { U.sul = U.sul ? 0 : 1; };
export const otagOrdu = (g, id) => { U.sec[id] = !secili(g).includes(id); };
export const otagOldu = k => { U.at[k] = performance.now(); };
export const otagDe = s => de(180, 172, s);
window.__ot = { U, TUG, ATIM, CUVAL, ATES, masa, orduX };
