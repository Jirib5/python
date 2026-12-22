// Yıllar akarken görülen yerler (1.33). Her manzara bir göstergenin durumunu canlandırır:
// halk → çarşı, ordu → kışla meydanı, şan → saray bahçesi, hazine → liman (kendi eserlerinle İstanbul).
import { _t } from "./i18n.js";
import { person as kisi } from "./life.js";
import { galley, banner } from "./worldmap.js";
import { sehirSahne, rs, k01, YAPI, askerR } from "./huzurart.js";

const TAU = Math.PI * 2;
const lin = (c, y0, y1, ...st) => { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach(([o, r]) => g.addColorStop(o, r)); return g; };
const P = (c, renk, ...n) => { c.fillStyle = renk; c.beginPath(); n.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
const O = (c, renk, x, y, a, b = a) => { c.fillStyle = renk; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const R = (c, renk, x, y, a, b) => { c.fillStyle = renk; c.fillRect(x, y, a, b); };
const KAFTAN = ["#a8402e", "#2f6a8a", "#5a7a3a", "#8a5a2a", "#6a3a6a", "#c08a2e", "#2f6a5a"];

// kalabalık: her insan sekiz karelik hazır resimden yürür; yön ve yer çizimde verilir
const IR = new Map();
function person(c, x, y, s, o) {
  if (o.armTo || o.act === "bend") return kisi(c, x, y, s, o);
  const d = Math.min(2, Math.abs(c.getTransform().d) || 1), yur = o.act === "walk" || o.act === "carry", f = yur ? Math.floor((o.t * 6.5 / TAU % 1) * 8) : Math.floor(o.t * 5) % 10, S = Math.round(s / 4) * 4, k = [S, d, o.act, f, o.seed, o.robe, o.hat, o.beard].join(); let r = IR.get(k);
  if (!r) { if (IR.size > 130) IR.clear(); r = document.createElement("canvas"); r.width = Math.ceil(S * d); r.height = Math.ceil(S * 1.3 * d); const g = r.getContext("2d"); g.scale(d, d); kisi(g, S * 0.5, S * 1.2, S, { ...o, dir: 1, t: yur ? f / 8 * TAU / 6.5 : f / 5 }); IR.set(k, r); }
  c.save(); c.translate(x, y); c.scale((o.dir || 1) * s / S, s / S); c.drawImage(r, -S * 0.5, -S * 1.2, r.width / d, r.height / d); c.restore();
}

// v: 0…100 → 0 kötü, 1 orta, 2 iyi
export const hal = v => v < 32 ? 0 : v < 66 ? 1 : 2;
const SOZ = {
  h: [_t("Çarşı suskun, kepenkler kapalı."), _t("Çarşıda işler yolunda."), _t("Çarşıda şenlik var!")],
  o: [_t("Kazan devrildi, asker homurdanıyor."), _t("Kışlada düzen var."), _t("Yeniçeriler coşkuyla talimde!")],
  s: [_t("Elçiler artık uğramıyor."), _t("Sarayda sakin bir gün."), _t("Dört yandan elçi geliyor!")],
  p: [_t("Liman boş, gümrük suskun."), _t("Limana birkaç gemi yanaştı."), _t("Liman gemi dolu!")],
};
export const yolSoz = (o, v) => SOZ[o][hal(v)];

function gok(c, w, h, kis, y) { c.fillStyle = lin(c, 0, y, [0, kis ? "#8aa4c0" : "#6fb0d8"], [1, kis ? "#e8eef2" : "#fbe9c4"]); c.fillRect(0, 0, w, y); }
function kar(c, w, h, t) { c.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 70; i++) { const v = (t * (0.07 + rs(i) * 0.07) + rs(i + 3)) % 1; c.beginPath(); c.arc((rs(i + 9) + Math.sin(t * 0.7 + i) * 0.02) * w, v * h, h * (0.003 + rs(i + 5) * 0.004), 0, TAU); c.fill(); } }
// yürüyenler: her biri kendi hızında bir yandan öbür yana geçer
function yuruyen(c, w, h, t, i, o = {}) {
  const d = i % 2 ? 1 : -1, v = (t * (0.05 + rs(i) * 0.03) + rs(i + 11)) % 1, x = (d > 0 ? v : 1 - v) * 1.24 - 0.12, y = o.y ?? 0.84 + rs(i + 4) * 0.12, kad = i % 3 === 2;
  return { y: y * h, f: () => person(c, x * w, y * h, (o.s || 0.3) * Math.min(h, w * 1.2) * (0.75 + (y - 0.8) * 1.4), { t: t + i, act: i % 4 === 1 ? "carry" : "walk", dir: d, seed: i, robe: KAFTAN[i % 7], hat: kad ? "yasmak" : i % 4 ? "sarik" : "takke", kal: true }) };
}
const sirala = L => L.sort((a, b) => a.y - b.y).forEach(k => k.f());

function carsi(c, w, h, t, v, kis) {
  const H = hal(v), y = h * 0.74, m = Math.min(h, w * 1.1); gok(c, w, h, kis, h * 0.6);
  c.save(); c.translate(w * 0.7, h * 0.5); c.globalAlpha = 0.55; YAPI.cami(c, m * 0.6, t); c.restore();
  const n = w < h ? 3 : 5, e = w / n; for (let i = 0; i < n; i++) {
    const x = i * e, ys = h * (0.2 + rs(i + 2) * 0.09), r = ["#e8d2a4", "#d9b086", "#e2c4a8", "#cfd2b4", "#e6d9bc"][i]; R(c, r, x, ys + h * 0.09, e + 1, y); P(c, kis ? "#eef3f6" : "#a5452e", [x - e * 0.05, ys + h * 0.1], [x + e * 1.05, ys + h * 0.1], [x + e * 0.9, ys], [x + e * 0.1, ys]);
    for (const q of [0.18, 0.58]) { R(c, "#7a4a2a", x + e * q, ys + h * 0.14, e * 0.24, h * 0.13); R(c, v > 32 ? "#ffe2a0" : "#4a4a55", x + e * (q + 0.025), ys + h * 0.152, e * 0.19, h * 0.105); R(c, "#7a4a2a", x + e * (q + 0.11), ys + h * 0.15, e * 0.02, h * 0.11); }
    // dükkân: açıkken tente ve mal, kapalıyken kepenk
    const ac = H === 2 || (H === 1 ? i !== 3 : i === 1), ty = h * 0.52, sx = x + e * 0.08, se = e * 0.84; R(c, "#3a2418", sx, ty, se, y - ty);
    if (ac) { for (let q = 0; q < 8; q++) { const a = sx - e * 0.03 + q * (se + e * 0.06) / 8, b = (se + e * 0.06) / 8; P(c, q % 2 ? "#f6ead0" : ["#c23a34", "#2a7a9a", "#d8942e", "#3a8a5a", "#8a3a7a"][i], [a, ty - h * 0.02], [a + b, ty - h * 0.02], [a + b, ty + h * (0.055 + Math.sin(t * 1.6 + q * 0.7 + i) * 0.004)], [a + b / 2, ty + h * 0.075], [a, ty + h * (0.055 + Math.sin(t * 1.6 + q * 0.7 + i) * 0.004)]); }
      person(c, x + e * 0.5, y - (h - m) * 0.03, Math.min(h * 0.25, e * 1.5), { t: t + i, act: "talk", seed: i * 3, robe: KAFTAN[(i + 3) % 7], dir: i % 2 ? 1 : -1, kal: true });
      R(c, "#8a5a30", sx, y - h * 0.085, se, h * 0.095); for (let q = 0; q < 9; q++) for (let z = 0; z < 2; z++) O(c, ["#e0532e", "#f0b22e", "#7aa83a", "#a83a5a", "#e8d8a8"][(i + (q / 3 | 0)) % 5], sx + se * (0.06 + q * 0.11), y - h * (0.092 + z * 0.018), h * 0.014); }
    else for (let q = 0; q < 6; q++) { R(c, q % 2 ? "#6a4a30" : "#5c3f28", sx, ty + (y - ty) * q / 6, se, (y - ty) / 6 - 1.5); }
  }
  c.fillStyle = lin(c, y, h, [0, kis ? "#dfe6ea" : "#c9ad82"], [1, kis ? "#b4c0c8" : "#94724a"]); c.fillRect(0, y, w, h - y); c.strokeStyle = "rgba(60,36,16,.13)"; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const X = rs(i) * w, Y = y + (h - y) * rs(i + 7); c.beginPath(); c.ellipse(X, Y, h * 0.03, h * 0.007, 0, 0, TAU); c.stroke(); }
  if (H === 2) for (let k = 0; k < 2; k++) { const Y = h * (0.36 + k * 0.05); c.strokeStyle = "#7a5a3a"; c.lineWidth = 1.5; c.beginPath(); const N = 22, iy = i => Y + Math.sin(i / N * Math.PI * (2 + k)) ** 2 * h * 0.07; for (let i = 0; i <= N; i++) c.lineTo(i / N * w, iy(i)); c.stroke(); for (let i = 0; i < N; i++) P(c, KAFTAN[(i + k) % 7], [i / N * w, iy(i)], [(i + 0.6) / N * w, iy(i + 0.6)], [(i + 0.3) / N * w + Math.sin(t * 4 + i) * 2, iy(i) + h * 0.04]); }
  const L = []; for (let i = 0; i < [2, 6, 9][H]; i++) L.push(yuruyen(c, w, h, t, i));
  if (H === 2) { const X = w * 0.76, Y = h * 0.92, s = m * 0.32; L.push({ y: Y, f: () => { person(c, X, Y, s, { t, seed: 8, robe: "#c23a7a", hat: "takke", armTo: [0.2, -0.75 + Math.sin(t * 6) * 0.05], kal: true }); for (let i = 0; i < 4; i++) { const q = (t * 0.9 + i / 4) % 1; O(c, ["#f0c23a", "#e0532e", "#3a9ac2", "#7ac23a"][i], X + (q - 0.5) * s * 0.75, Y - s * (0.75 + Math.sin(q * Math.PI) * 0.75), s * 0.055); } } }); }
  if (H === 0) L.push({ y: h * 0.86, f: () => { person(c, w * 0.32, h * 0.86, m * 0.24, { t, act: "bend", seed: 5, robe: "#6a5a4a", hat: "takke", kal: true }); } });
  sirala(L); if (H === 0) R(c, "rgba(40,44,60,.3)", 0, 0, w, h);
}

function kisla(c, w, h, t, v, kis) {
  const H = hal(v), y = h * 0.6, m = Math.min(h, w * 1.1); gok(c, w, h, kis, y); c.fillStyle = kis ? "#c4ced6" : "#9aa878"; c.beginPath(); c.moveTo(0, y); for (let i = 0; i <= 24; i++) c.lineTo(i / 24 * w, y - h * (0.09 + 0.04 * Math.sin(i * 0.5))); c.lineTo(w, y); c.fill();
  c.save(); c.translate(w * 0.5, y + 1); YAPI.kisla(c, m * 0.85, t); c.restore();
  c.fillStyle = lin(c, y, h, [0, kis ? "#e4eaee" : "#b8a868"], [1, kis ? "#aebac2" : "#7d6c3a"]); c.fillRect(0, y, w, h - y);
  for (const [x, r] of [[0.1, "#b8342e"], [0.9, "#2f6a8a"], [0.24, "#e2d3a8"], [0.77, "#c8903a"]]) { const X = x * w, s = m * 0.24, Y = h * 0.66; P(c, r, [X - s * 0.5, Y], [X + s * 0.5, Y], [X + s * 0.36, Y - s * 0.42], [X, Y - s * 0.8], [X - s * 0.36, Y - s * 0.42]); P(c, "#3a2418", [X - s * 0.1, Y], [X + s * 0.1, Y], [X, Y - s * 0.36]); O(c, "#f0c23a", X, Y - s * 0.82, s * 0.035); }
  if (H === 0) { // devrilmiş kazan, dağınık asker
    const X = w * 0.5, Y = h * 0.86, s = m * 0.13; for (let i = 0; i < 9; i++) O(c, "#e8d8a0", X + s * (0.9 + rs(i) * 1.5), Y + (rs(i + 4) - 0.4) * s * 0.4, s * 0.11, s * 0.05); c.save(); c.translate(X, Y - s * 0.4); c.rotate(1.2 + Math.sin(t * 1.2) * 0.04); O(c, "#4a4038", 0, 0, s * 0.75, s * 0.6); O(c, "#1e1814", 0, -s * 0.42, s * 0.6, s * 0.2); c.strokeStyle = "#8a7a60"; c.lineWidth = s * 0.07; c.beginPath(); c.arc(0, -s * 0.4, s * 0.62, Math.PI, TAU); c.stroke(); c.restore();
    [[0.2, 0.9, 1], [0.31, 0.8, 1], [0.69, 0.82, -1], [0.82, 0.93, -1]].forEach(([x, Y, d], i) => { c.save(); c.translate(x * w, Y * h); c.scale(d, 1); askerR(c, m * 0.27, i % 2 ? "#a8282e" : "#234a86", { cult: "osm", t: t + i, walk: 0, silah: "kilic" }); c.restore(); }); R(c, "rgba(40,30,50,.26)", 0, 0, w, h); return; }
  const sat = w < h ? 4 : 7; for (let r = 0; r < (H === 2 ? 3 : 2); r++) for (let i = 0; i < sat; i++) { const s = m * (0.2 + r * 0.045), Y = h * (0.74 + r * 0.105), kay = H === 2 ? ((t * 0.045) % (1 / sat)) : 0, x = ((i + 0.5 * (r % 2) + 0.25) / sat + kay) * w; c.save(); c.translate(x, Y - (H === 2 ? Math.abs(Math.sin(t * 5)) * s * 0.02 : 0)); askerR(c, s, r % 2 ? "#234a86" : "#a8282e", { cult: "osm", t: H === 2 ? t : t * 0.3 + i, walk: H === 2 ? 1 : 0, silah: r === 1 ? "tufek" : "mizrak" }); c.restore(); if (H === 2 && i % 3 === 1) banner(c, x, Y - s * 0.85, s * 0.6, "#b3312c", t + i, "osm"); }
}

function lale(c, x, y, s, r, t) { c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.3 + x) * 0.06); c.strokeStyle = "#3f7a3a"; c.lineWidth = Math.max(1, s * 0.09); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -s * 0.7); c.stroke(); P(c, "#4f8f45", [0, 0], [s * 0.26, -s * 0.5], [s * 0.05, -s * 0.12]); c.fillStyle = r; c.beginPath(); c.moveTo(0, -s * 0.6); c.quadraticCurveTo(-s * 0.3, -s * 0.72, -s * 0.2, -s * 1.12); c.lineTo(-s * 0.07, -s * 0.94); c.lineTo(0, -s * 1.2); c.lineTo(s * 0.07, -s * 0.94); c.lineTo(s * 0.2, -s * 1.12); c.quadraticCurveTo(s * 0.3, -s * 0.72, 0, -s * 0.6); c.fill(); c.restore(); }
function bahce(c, w, h, t, v, kis, y) {
  const H = hal(v), Y = h * 0.6, m = Math.min(h, w * 1.1); gok(c, w, h, kis, Y); R(c, kis ? "#7f9db2" : "#6fa8c0", 0, h * 0.5, w, h * 0.12); for (let i = 0; i < 3; i++) galley(c, ((t * 0.01 + i * 0.37) % 1.2 - 0.1) * w, h * 0.555, h * 0.07, "#b3312c", t + i, 1);
  c.fillStyle = lin(c, Y, h, [0, kis ? "#e8eef0" : "#86ac5c"], [1, kis ? "#b9c6cc" : "#4c7a38"]); c.fillRect(0, Y, w, h - Y);
  for (const x of [0.03, 0.13, 0.36, 0.64, 0.87, 0.97]) { const X = x * w, b = m * (0.3 + rs(x * 99) * 0.12); c.fillStyle = kis ? "#5a7a70" : "#2f5a3c"; c.beginPath(); c.moveTo(X, h * 0.64 - b); c.quadraticCurveTo(X + b * 0.17, h * 0.6, X + b * 0.07, h * 0.65); c.lineTo(X - b * 0.07, h * 0.65); c.quadraticCurveTo(X - b * 0.17, h * 0.6, X, h * 0.64 - b); c.fill(); }
  c.save(); c.translate(w * (w < h ? 0.74 : 0.78), h * 0.68); YAPI.kosk(c, m * 0.52, t); c.restore();
  P(c, kis ? "#d6dde0" : "#e6d6ae", [w * 0.4, h * 0.62], [w * 0.52, h * 0.62], [w * 0.82, h], [w * 0.12, h]);
  // fıskiyeli havuz
  const hx = w * (w < h ? 0.24 : 0.2), hy = h * 0.74, hs = m * 0.2; O(c, "#cfc2a2", hx, hy, hs, hs * 0.32); O(c, "#4f9ab8", hx, hy - hs * 0.03, hs * 0.86, hs * 0.24); R(c, "#d8ccb0", hx - hs * 0.05, hy - hs * 0.4, hs * 0.1, hs * 0.38); if (H) { c.fillStyle = "rgba(235,248,255,.9)"; for (let i = 0; i < 34; i++) { const q = (t * 0.9 + i / 34) % 1, d = (i % 2 ? 1 : -1) * (0.25 + rs(i) * 0.4); c.beginPath(); c.arc(hx + d * q * hs, hy - hs * (0.42 + q * 1.5 - q * q * 1.9), hs * 0.028, 0, TAU); c.fill(); } }
  if (!kis) for (let i = 0; i < 46; i++) { const b = 0.7 + rs(i + 20) * 0.29, X = i % 2 ? rs(i) * 0.3 * (1.35 - b) : 1 - rs(i) * 0.36 * (1.25 - b) * 1.6; lale(c, X * w, b * h, h * (0.03 + (b - 0.66) * 0.14), H ? ["#d8344a", "#f0b22e", "#f2f0e8", "#b83a8a"][i % 4] : "#a8946a", t); }
  // padişah ve yıllar geçtikçe büyüyen şehzade
  const L = [], yas = Math.max(6, y - 1568), b = m * 0.34; L.push({ y: h * 0.9, f: () => { person(c, w * 0.45, h * 0.9, b, { t, act: "walk", amp: 0.7, seed: 1, robe: "#a8202c", hat: "kavuk", beard: y > 1600 ? "#d8d2c8" : y > 1588 ? "#8a7a6a" : "#4a2a16", trim: "#e8c45a", kal: true }); if (yas < 40) person(c, w * 0.45 + b * 0.5, h * 0.92, b * Math.min(0.96, 0.42 + yas * 0.03), { t: t + 0.3, act: "walk", amp: 0.8, seed: 6, robe: "#2f7a8a", hat: "kavuk", beard: yas > 20 ? "#4a2a16" : undefined, kal: true }); } });
  for (let i = 0; i < [0, 1, 4][H]; i++) L.push({ y: h * (0.8 + (i % 2) * 0.04), f: () => { const X = w * (0.61 + i * 0.105), Z = h * (0.8 + (i % 2) * 0.04); person(c, X, Z, m * 0.26, { t: t + i, seed: 20 + i, dir: -1, robe: ["#3a3a6a", "#7a5a2a", "#3a6a4a", "#7a2a4a"][i], hat: i % 2 ? "sarik" : "takke", armTo: [0.2, -0.5], kal: true }); R(c, "#d8a43a", X - m * 0.085, Z - m * 0.165, m * 0.055, m * 0.045); R(c, "#a8202c", X - m * 0.063, Z - m * 0.165, m * 0.011, m * 0.045); } });
  sirala(L); if (!H) R(c, "rgba(50,50,70,.22)", 0, 0, w, h);
}

function liman(c, w, h, t, v, kis, y, yapi) {
  const H = hal(v); sehirSahne(c, w, h, t, yapi, { kis });
  const N = [0, 2, 6][H]; for (let i = 0; i < N; i++) galley(c, ((0.12 + i * 0.17 + t * (0.008 + rs(i) * 0.006)) % 1.2 - 0.1) * w, h * (0.8 + (i % 3) * 0.065), h * (0.12 + (i % 3) * 0.03), ["#b3312c", "#d8a43a", "#2f7a5a", "#e8dcc0"][i % 4], t + i, i % 2 ? 1 : -1);
  if (!H) R(c, "rgba(40,44,60,.26)", 0, 0, w, h);
}

const CIZ = { h: carsi, o: kisla, s: bahce, p: liman };
// A: { yer: gösterge, v: değeri, u: 0…1, kis }
export function yolCiz(c, w, h, t, A, y, yapi) {
  c.save(); if (A.kis) { CIZ[A.yer](c, w, h, t, A.v, 1, y, yapi); kar(c, w, h, t); } else CIZ[A.yer](c, w, h, t, A.v, 0, y, yapi); c.restore();
}
// salon ile manzara arasında kısa bir perde
export const yolPerde = u => Math.max(k01(1 - Math.abs(u - 0.08) / 0.08), k01(1 - Math.abs(u - 0.92) / 0.08));
export const yolda = u => u > 0.08 && u < 0.92;
