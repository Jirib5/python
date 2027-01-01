// Sır sandığı (1.85): odanda, yatağın altında bir sandık belirir. Dört gün, dört kilit; hepsi parmakla kurcalanır.
// 1 halkalar: gözü tamamla · 2 aynalar: mum ışığını aya taşı · 3 kalp: atış hızlanınca dur, iğneden kaç · 4 kırık ayna: parçaları yerine koy.
// Kayıt: S.w.sandik = { n: açılan kilit, son: gün, bitti }
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, addFatigue, cagriDinle } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen, sahneBos } from "./callout.js";
import { sound, sfx } from "./audio.js";
import { drawTalker } from "./talker.js";
import { clamp } from "./util.js";
import { k01, azHareket, has } from "./canli.js";
import { sandikArt, sandikSon } from "./geceart.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, DIS = TAU / 12;
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const yol = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const cizgi = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const isik = (c, x, y, r, a, k = "255,190,96") => { if (!(r > 0) || a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const sar = a => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };

const K = () => S && S.w.sandik;
export function sandikVar() { if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 3 || S.w.chapter >= 3) return false; const k = K(); return !k || k.bitti == null && k.son !== dayIndex(); }
let cur = null;
export const sandikOn = () => !!cur;
export function sandikKapat() { if (!cur) return; const m = cur; cur = null; cancelAnimationFrame(m.raf); removeEventListener("keydown", m.kd, true); m.kok.remove(); }

// ---- ortak çizimler (birim: levhanın yarısı = 1)
const HALKA = [0.3, 0.52, 0.72, 0.9];
function gozResmi(c) {   // halkalara bölünen kabartma: gözyaşı döken bir göz, ışınlar, laleler
  oval(c, "#2a1712", 0, 0, 0.92); for (let i = 0; i < 24; i++) { const a = i * TAU / 24, r = i % 2 ? 0.86 : 0.9, u = Math.sin(a) < 0; cizgi(c, u ? "#c8963e" : "#5a7a8a", 0.016, [[Math.cos(a) * 0.6, Math.sin(a) * 0.6], [Math.cos(a) * r, Math.sin(a) * r]]); }
  c.fillStyle = "#e8d8b4"; c.beginPath(); c.moveTo(-0.86, 0.02); c.bezierCurveTo(-0.45, -0.56, 0.45, -0.56, 0.86, 0.02); c.bezierCurveTo(0.45, 0.44, -0.45, 0.44, -0.86, 0.02); c.fill(); c.strokeStyle = "#d8a848"; c.lineWidth = 0.045; c.stroke();
  oval(c, "#1f5a62", 0, 0, 0.47); oval(c, "#2f8a8e", 0, 0, 0.41); for (let i = 0; i < 30; i++) { const a = i * TAU / 30; cizgi(c, i % 2 ? "#8fd8cc" : "#175058", 0.011, [[Math.cos(a) * 0.29, Math.sin(a) * 0.29], [Math.cos(a) * 0.44, Math.sin(a) * 0.44]]); }
  for (let i = -4; i < 5; i++) { const x = i * 0.17, y = -0.44 + x * x * 0.72; cizgi(c, "#f0c868", 0.026, [[x, y], [x * 1.22, y - 0.2 + x * x * 0.12]]); }
  c.fillStyle = "#6ec0e0"; c.beginPath(); c.moveTo(0.3, 0.4); c.quadraticCurveTo(0.17, 0.66, 0.3, 0.74); c.quadraticCurveTo(0.43, 0.66, 0.3, 0.4); c.fill(); oval(c, "#d8f2fa", 0.27, 0.63, 0.025, 0.05);
  for (const [x, y] of [[-0.42, 0.62], [-0.62, 0.42]]) { yol(c, "#b03a34", [[x, y + 0.1], [x - 0.08, y - 0.02], [x - 0.07, y - 0.12], [x, y - 0.04], [x + 0.07, y - 0.12], [x + 0.08, y - 0.02]]); cizgi(c, "#4a7a4a", 0.02, [[x, y + 0.1], [x * 1.12, y + 0.2]]); }
}
function levha(B) {   // sandığın yüzü: ceviz, pirinç köşebent, oyma şerit
  const q = 2, cv = document.createElement("canvas"); cv.width = cv.height = Math.ceil(B * 2.2 * q); const c = cv.getContext("2d"); c.scale(B * q, B * q); c.translate(1.1, 1.1);
  c.shadowColor = "rgba(0,0,0,.8)"; c.shadowBlur = 24; c.fillStyle = "#3e2216"; c.beginPath(); c.roundRect(-1.04, -1.04, 2.08, 2.08, 0.07); c.fill(); c.shadowBlur = 0;
  c.save(); c.clip(); for (let i = 0; i < 70; i++) { const y = -1.04 + i * 0.03; c.strokeStyle = i % 3 ? "rgba(20,8,4,.3)" : "rgba(170,104,56,.24)"; c.lineWidth = 0.008 + has(i) * 0.012; c.beginPath(); c.moveTo(-1.05, y); c.bezierCurveTo(-0.4, y + Math.sin(i * 1.7) * 0.05, 0.3, y - Math.sin(i * 0.9) * 0.06, 1.05, y + 0.01); c.stroke(); } c.restore();
  c.strokeStyle = "#1c0c08"; c.lineWidth = 0.03; c.strokeRect(-0.95, -0.95, 1.9, 1.9); c.strokeStyle = "#b8842e"; c.lineWidth = 0.014; c.strokeRect(-0.985, -0.985, 1.97, 1.97);
  for (const x of [-1, 1]) for (const y of [-1, 1]) { yol(c, "#8a5c20", [[x * 1.04, y * 1.04], [x * 0.56, y * 1.04], [x * 0.64, y * 0.9], [x * 0.84, y * 0.84], [x * 0.9, y * 0.64], [x * 1.04, y * 0.56]]); yol(c, "#d8a848", [[x * 1.02, y * 1.02], [x * 0.62, y * 1.02], [x * 0.68, y * 0.93], [x * 0.88, y * 0.88], [x * 0.93, y * 0.68], [x * 1.02, y * 0.62]]); for (const [a, b] of [[0.96, 0.72], [0.72, 0.96], [0.95, 0.95]]) { oval(c, "#5a3810", x * a, y * b, 0.03); oval(c, "#ffe6a0", x * a - 0.008, y * b - 0.008, 0.015); } }
  return cv;
}
const AYNA = { yol: [[2, 3, 0], [2, 1, 0], [5, 1, 1], [5, 4, 0], [3, 4, 1], [3, 0, 0]], bos: [[4, 3, 0], [6, 2, 1], [0, 1, 0], [1, 4, 1], [6, 4, 0]], tas: [[2, 2], [4, 1], [4, 4]], ay: [6, 0] };
export const isikYolu = M => { let x = -1, y = 3, dx = 1, dy = 0; const L = [[x, y]]; for (let i = 0; i < 60; i++) { x += dx; y += dy; L.push([x, y]); if (x < 0 || y < 0 || x > 6 || y > 4) break; if (x === AYNA.ay[0] && y === AYNA.ay[1]) return { L, ay: true }; const m = M.find(m => m.x === x && m.y === y); if (m) [dx, dy] = m.k ? [dy, dx] : [-dy, -dx]; } return { L, ay: false }; };
const YASLI = { full: 1, skin: "#e6bc98", robe: "#8a1a24", trim: "#ffd76a", inner: "#f0e0c0", hat: "kavuk", top: "#8a1a24", plume: true, beard: "#d8d4cc", hair: "#d8d4cc", brow: "#bcb6ac", beardLen: 0.75, fur: "#6a4a2e", eye: "#4a7a8a", age: 60 };
const KIRIK = (() => { const A = [0.2, 1.15, 1.9, 2.85, 3.7, 4.6, 5.5], m = [0.06, -0.08], nk = a => [Math.cos(a) * 0.52, Math.sin(a) * 0.7]; return A.map((a, i) => { const b = i < 6 ? A[i + 1] : A[0] + TAU, L = [m]; for (let k = 0; k <= 8; k++) L.push(nk(lerp(a, b, k / 8))); return { L, o: L.reduce((s, p) => [s[0] + p[0] / L.length, s[1] + p[1] / L.length], [0, 0]) }; }); })();

const CSS = `#sn{position:fixed;inset:0;z-index:2147480440;background:#0a0508;color:#F4E7CC;font-family:var(--serif);-webkit-user-select:none;user-select:none;touch-action:none;overflow:hidden;outline:none}
#sn canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#sn .sn-y{position:absolute;left:12px;right:12px;bottom:max(7%,env(safe-area-inset-bottom));margin:0;text-align:center;font-size:clamp(20px,5.4vw,25px);font-weight:700;line-height:1.2;color:#ffe2a6;text-shadow:0 2px 6px #000,0 0 14px #000;pointer-events:none;transition:opacity .5s}@media (orientation:portrait){#sn .sn-y{right:27vmin}}
#sn .sn-k{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));min-width:48px;min-height:48px;border-radius:50%;padding:0;background:rgba(20,10,12,.7);color:#f0d8a0;border:1px solid rgba(230,190,110,.5);font-size:20px}
#sn button{font:700 20px var(--serif);cursor:pointer}#sn button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#sn .sn-a{position:absolute;left:0;right:0;bottom:0;padding:50px 14px max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;align-items:center;background:linear-gradient(rgba(10,4,8,0),rgba(10,4,8,.94) 42%);animation:sng .5s}#sn .sn-a b{font-size:clamp(23px,6vmin,32px);color:#fff0c4;text-align:center}#sn .sn-a button{color:#2a0d08;background:linear-gradient(#e0b050,#a8701e);border:1px solid #ffe08a;border-radius:25px;min-height:50px;min-width:140px}@keyframes sng{from{opacity:0;transform:translateY(16px)}}
@media (orientation:landscape) and (max-height:560px){#sn .sn-y{left:max(14px,env(safe-area-inset-left));right:auto;bottom:auto;top:50%;transform:translateY(-50%);width:20vw;text-align:left;font-size:22px}}`;
const SOZ = [() => _t("Halkaları çevir: üç sarı nokta da kırmızı oka gelsin"), () => _t("Aynalara dokun: ışık aya varsın"), () => _t("Yavaş çevir. Kalp hızlanınca dur!"), () => _t("Kırıkları yerine sürükle")];
const ESYA = [() => _t("Bir saç örgüsü"), () => _t("Üstünde adın yazan anahtar"), () => _t("Senin odanın resmi"), () => _t("Ayna sana gülümsedi")];

export function sandikAc(n) {
  sandikKapat(); const az = azHareket(), kok = document.createElement("div"), me = cur = { kok }; let ver; kok.id = "sn"; kok.tabIndex = -1; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Sır sandığı")); kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="sn-y" role="status">${SOZ[n]()}</p><button type="button" class="sn-k" aria-label="${_t("Sonra")}">✕</button>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), yz = kok.querySelector(".sn-y"), O = me.O = { n, t: 0, evre: "oyna", a: [0, 0, 0], par: [], sars: 0, igne: null, hata: 0, son: 0 };
  const soz = t => { yz.textContent = t; };
  // --- kurulum
  if (n === 0) { O.a = [0, 0, 0].map(() => (2 + Math.floor(Math.random() * 4)) * DIS * (Math.random() < 0.5 ? 1 : -1)); O.kil = [0, 0, 0]; }   // her halka yalnız kendi döner; yerini bulan halka kilitlenir
  if (n === 1) { O.M = [...AYNA.yol.map(m => ({ x: m[0], y: m[1], d: m[2] })), ...AYNA.bos.map(m => ({ x: m[0], y: m[1], d: m[2], bos: 1 }))]; do for (const m of O.M) m.k = Math.random() < 0.5 ? 1 : 0; while (O.M.filter(m => !m.bos && m.k !== m.d).length < 3); for (const m of O.M) m.g = m.k; O.Y = isikYolu(O.M); }
  if (n === 2) { O.dl = 0; O.hed = [1.9, -1.2, 2.6].map((a, i) => a + (Math.random() - 0.5) * 0.8 * (i % 2 ? 1 : -1)); O.pim = 0; O.dur = 0; O.hiz = 0; O.kv = 0; }
  if (n === 3) { O.P = KIRIK.map((p, i) => { const a = i * TAU / 7 + 0.5; return { i, x: 0, y: 0, a, ok: 0, z: i }; }); O.yay = 0; }
  const boy = () => { const w = kok.clientWidth, h = kok.clientHeight, dik = h > w; return { w, h, dik, B: Math.min(w * 0.9, h * (dik ? 0.62 : 0.9)) / 2.1, x: w / 2, y: h * (dik ? 0.44 : 0.5) }; };
  if (n === 3) { const b = boy(); O.P.forEach((p, i) => { const s = i % 2 ? 1 : -1, k = Math.floor(i / 2); if (b.dik) { p.x = s * (0.24 + 0.4 * (k % 2)) - KIRIK[i].o[0]; p.y = (k < 2 ? -1.0 : 1.02) - KIRIK[i].o[1] + (k % 2) * 0.12; } else { p.x = s * (1.18 + 0.12 * (k % 2)) - KIRIK[i].o[0]; p.y = -0.6 + k * 0.42 - KIRIK[i].o[1]; } }); }
  // --- çözüldü
  function coz() { if (O.evre !== "oyna") return; O.evre = "ac"; O.ta = O.t; O.tut = null; soz(""); kok.querySelector(".sn-k").remove(); sound("kilitdon"); setTimeout(() => cur === me && sound(n === 3 ? "nefes" : "wood"), 500); titre(60); sfx("altin");
    setTimeout(() => { if (cur !== me) return; O.evre = "esya"; O.te = O.t; sound("chime"); const a = document.createElement("div"); a.className = "sn-a"; a.innerHTML = `<b>${ESYA[n]()}</b><button type="button">${n === 3 ? _t("Yaklaş") : _t("Al")}</button>`; kok.appendChild(a); const b = a.querySelector("button"); b.onclick = () => { sandikKapat(); ver({ ok: true, hata: O.hata }); }; b.focus({ preventScroll: true }); }, az ? 700 : n === 3 ? 3600 : 2300); }
  const kapa = () => { sandikKapat(); ver(null); }; kok.querySelector(".sn-k").onclick = kapa;
  const kirp = (p, hiz) => { for (let i = 0; i < 10; i++) O.par.push({ x: p[0], y: p[1], a: Math.random() * TAU, v: hiz * (0.4 + Math.random()), t: O.t, o: 0.5 + Math.random() * 0.4 }); };
  // --- zaman
  function adim(dt) {
    O.t += dt; O.sars = Math.max(0, O.sars - dt * 3); O.par = O.par.filter(p => O.t - p.t < p.o); if (O.evre !== "oyna") return;
    if (n === 0 && !O.tut) for (let k = 0; k < 3; k++) { const h = Math.abs(sar(O.a[k])) < DIS * 0.9 && !(O.vurT && O.t - O.vurT < 0.05) ? Math.round(O.a[k] / TAU) * TAU : O.hd && O.hd[k] != null ? O.hd[k] : Math.round(O.a[k] / DIS) * DIS; O.a[k] = Math.abs(h - O.a[k]) < 0.004 ? h : lerp(O.a[k], h, Math.min(1, dt * 14)); if (!O.kil[k] && Math.abs(sar(O.a[k])) < 0.03) { O.kil[k] = 1; const r = (HALKA[k] + HALKA[k + 1]) / 2, kal = O.kil.filter(x => !x).length; sound("kilitdon"); titre(25); O.son = O.t; for (const a of [0, 2.1, 4.2]) kirp([Math.cos(a) * r, Math.sin(a) * r], 0.4); if (kal) soz(kal === 2 ? _t("Bir halka oturdu, iki kaldı") : _t("Son halka kaldı")); } if (k === 2 && O.kil.every(x => x)) coz(); }
    if (n === 1) { for (const m of O.M) m.g = lerp(m.g, m.k, Math.min(1, dt * 12)); if (O.Y.ay) { O.ayT = (O.ayT || 0) + dt; if (O.ayT > 0.9) coz(); } else O.ayT = 0; }
    if (n === 2) {
      if (O.igne) { const u = (O.t - O.igne.t) / O.igne.s; if (u >= 1) { O.igne = null; O.hata++; O.sars = 1; O.zehir = O.t; O.pim = Math.max(0, O.pim - 1); sound("hit"); titre(120); soz(_t("İğne! Bir diş geri düştü")); setTimeout(() => cur === me && O.evre === "oyna" && soz(SOZ[2]()), 1700); } return; }
      const f = Math.abs(sar(O.dl - O.hed[O.pim])), y = Math.pow(1 - k01(f / 1.5), 1.6); O.yak = y; O.kalp = (O.kalp || 0) + dt * lerp(0.9, 3.1, y); if (Math.floor(O.kalp) !== O.kv) { O.kv = Math.floor(O.kalp); O.vur = O.t; sound("kalp"); if (y > 0.6 && navigator.vibrate) navigator.vibrate(18); }
      if (f < 0.13 && O.hiz < 0.25) { O.dur += dt; if (O.dur > 0.75) { O.dur = 0; O.pim++; sound("kilit"); kirp([0, -0.62], 0.5); if (O.pim > 2) return coz(); O.igneT = O.t + 0.55; } } else O.dur = Math.max(0, O.dur - dt * 2); O.hiz *= Math.pow(0.02, dt);
      if (O.igneT && O.t > O.igneT) { O.igneT = 0; O.igne = { t: O.t, s: az ? 1.7 : 1.25 }; sound("stone"); sound("tik"); soz(_t("İğne! Hemen dokun!")); }
    }
  }
  // --- çizim
  let LV = null, YZ = document.createElement("canvas");
  function halkalar(c, t) {
    const cz = O.evre !== "oyna" ? k01((O.t - O.ta) / 0.5) : 0;
    for (let k = 2; k >= 0; k--) { c.save(); c.beginPath(); c.arc(0, 0, HALKA[k + 1], 0, TAU); c.arc(0, 0, HALKA[k], 0, TAU, true); c.clip(); c.rotate(O.a[k]); gozResmi(c); c.restore(); const tt = O.tut && O.tut.k === k; c.strokeStyle = tt ? "#ffe6a0" : "#8a5c20"; c.lineWidth = tt ? 0.024 : 0.018; for (const r of [HALKA[k], HALKA[k + 1]]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } const ok = Math.abs(sar(O.a[k])) < 0.05, a = O.a[k] - Math.PI / 2, r = HALKA[k + 1] - 0.045; if (!O.kil[k] && O.evre === "oyna") { c.fillStyle = `rgba(20,6,10,${tt ? 0.05 : 0.3})`; c.beginPath(); c.arc(0, 0, HALKA[k + 1], 0, TAU); c.arc(0, 0, HALKA[k], 0, TAU, true); c.fill(); } else if (O.evre === "oyna") { c.strokeStyle = "rgba(140,255,205,.75)"; c.lineWidth = 0.02; c.beginPath(); c.arc(0, 0, HALKA[k + 1] - 0.012, 0, TAU); c.stroke(); }
      if (ok) isik(c, Math.cos(a) * r, Math.sin(a) * r, 0.14, 0.8, "120,255,200"); oval(c, "#3a1c10", Math.cos(a) * r, Math.sin(a) * r, 0.048); oval(c, ok ? "#a8ffd8" : "#ffcf5a", Math.cos(a) * r, Math.sin(a) * r, 0.034); }
    const iy = O.evre === "oyna" && !O.tut && O.t - O.son > 5 ? [2, 1, 0].find(k => !O.kil[k]) : null;   // beş saniye el değmezse sıradaki halkayı ve yönünü gösterir
    if (iy != null) { const yn = sar(O.a[iy]) > 0 ? -1 : 1, r = (HALKA[iy] + HALKA[iy + 1]) / 2, b = -Math.PI / 2 + sar(O.a[iy]), n = az ? 0.5 : (t * 0.6) % 1; c.strokeStyle = `rgba(255,244,190,${0.55 + 0.4 * Math.sin(t * 4)})`; c.lineWidth = 0.035; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, r, b, b + yn * 0.95, yn < 0); c.stroke(); const u = b + yn * (0.95 + 0.04 * n), X = Math.cos(u) * r, Y = Math.sin(u) * r; c.save(); c.translate(X, Y); c.rotate(u + (yn > 0 ? Math.PI / 2 : -Math.PI / 2)); yol(c, "#fff4be", [[0.1, 0], [-0.04, -0.075], [-0.04, 0.075]]); c.restore(); }
    yol(c, "#e03a3a", [[-0.055, -1.0], [0.055, -1.0], [0, -0.89]]); isik(c, 0, -0.96, 0.14, 0.5 + 0.2 * Math.sin(t * 3), "255,80,60");
    // ortadaki göz bebeği: çözülünce açılır ve sana bakar
    const kap = O.evre === "oyna" ? (Math.sin(t * 0.7) > 0.985 ? 1 : 0.62) : Math.max(0, 0.62 - cz * 0.62), bx = cz ? 0 : Math.cos(t * 0.6) * 0.05, by = cz ? 0.02 : Math.sin(t * 0.8) * 0.03; c.save(); c.beginPath(); c.arc(0, 0, 0.3, 0, TAU); c.clip(); oval(c, "#2f8a8e", 0, 0, 0.3); for (let i = 0; i < 22; i++) { const a = i * TAU / 22; cizgi(c, "#8fd8cc", 0.008, [[Math.cos(a) * 0.14, Math.sin(a) * 0.14], [Math.cos(a) * 0.29, Math.sin(a) * 0.29]]); } oval(c, "#050305", bx, by, 0.15 + 0.03 * cz); if (cz) isik(c, 0, 0, 0.4, 0.5 * cz, "255,60,40"); oval(c, "rgba(255,255,255,.85)", bx - 0.05, by - 0.06, 0.03); c.fillStyle = "#6a3a20"; c.fillRect(-0.3, -0.3, 0.6, 0.3 * kap * 1.0); c.fillRect(-0.3, 0.3 - 0.3 * kap * 0.75, 0.6, 0.3); cizgi(c, "#d8a848", 0.018, [[-0.3, -0.3 + 0.3 * kap], [0.3, -0.3 + 0.3 * kap]]); cizgi(c, "#d8a848", 0.018, [[-0.3, 0.3 - 0.3 * kap * 0.75], [0.3, 0.3 - 0.3 * kap * 0.75]]); c.restore(); c.strokeStyle = "#d8a848"; c.lineWidth = 0.03; c.beginPath(); c.arc(0, 0, 0.3, 0, TAU); c.stroke();
  }
  const HC = (x, y) => [-0.78 + x * 0.26, -0.56 + y * 0.28];
  function aynalar(c, t) {
    c.fillStyle = "#170b10"; c.beginPath(); c.roundRect(-0.93, -0.74, 1.86, 1.48, 0.05); c.fill(); c.strokeStyle = "#a8762c"; c.lineWidth = 0.02; c.stroke(); for (let x = 0; x < 7; x++) for (let y = 0; y < 5; y++) { const [X, Y] = HC(x, y); oval(c, "rgba(216,168,72,.16)", X, Y, 0.012); }
    const L = O.Y.L.map(p => HC(...p)); L[0][0] = -0.98; { const s = O.Y.L.at(-1); if (s[0] > 6) L.at(-1)[0] = 0.92; if (s[1] < 0) L.at(-1)[1] = -0.73; if (s[1] > 4) L.at(-1)[1] = 0.73; if (s[0] < 0) L.at(-1)[0] = -0.92; }
    const [ax, ay] = HC(...AYNA.ay), v = O.Y.ay ? 1 : 0; isik(c, ax, ay, 0.22 + v * 0.3, 0.18 + v * 0.7, "170,210,255"); oval(c, v ? "#f4faff" : "#4a5a74", ax, ay, 0.085); oval(c, v ? "#170b10" : "#170b10", ax + 0.04, ay - 0.02, 0.068);
    for (const [x, y] of AYNA.tas) { const [X, Y] = HC(x, y), on = O.Y.L.some(p => p[0] === x && p[1] === y); if (on) isik(c, X, Y, 0.16, 0.8, "255,70,60"); yol(c, on ? "#ff6a5a" : "#5a1a20", [[X, Y - 0.05], [X + 0.045, Y], [X, Y + 0.05], [X - 0.045, Y]]); }
    c.globalCompositeOperation = "lighter"; for (const [w, r] of [[0.075, "rgba(255,170,70,.16)"], [0.036, "rgba(255,200,110,.4)"], [0.012, "#fff2c8"]]) { c.strokeStyle = r; c.lineWidth = w * (1 + 0.12 * Math.sin(t * 13)); c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); } c.globalCompositeOperation = "source-over";
    for (let i = 0; i < 9; i++) { const u = (t * 0.22 + i / 9) % 1, q = u * (L.length - 1), j = Math.floor(q), a = L[j], b = L[Math.min(j + 1, L.length - 1)]; oval(c, "rgba(255,244,210,.8)", lerp(a[0], b[0], q - j), lerp(a[1], b[1], q - j) + Math.sin(t * 5 + i) * 0.014, 0.007); }
    const ip = O.t - O.son > 14 && O.M.find(m => !m.bos && m.k !== m.d); for (const m of O.M) { const [X, Y] = HC(m.x, m.y); c.save(); c.translate(X, Y); oval(c, "rgba(0,0,0,.5)", 0.01, 0.015, 0.115); oval(c, "#8a5c20", 0, 0, 0.11); oval(c, "#2e1810", 0, 0, 0.09); if (m === ip) { c.strokeStyle = `rgba(255,236,160,${0.5 + 0.5 * Math.sin(t * 5)})`; c.lineWidth = 0.02; c.beginPath(); c.arc(0, 0, 0.13, 0, TAU); c.stroke(); } c.rotate(-Math.PI / 4 + m.g * Math.PI / 2); c.fillStyle = "#d8a848"; c.fillRect(-0.105, -0.026, 0.21, 0.052); c.fillStyle = "#dff2fa"; c.fillRect(-0.09, -0.015, 0.18, 0.03); c.fillStyle = "#fff"; c.fillRect(-0.05, -0.011, 0.05, 0.022); c.restore(); }
  }
  function kalpKilit(c, t) {
    const v = O.vur ? Math.max(0, 1 - (O.t - O.vur) / 0.28) : 0, y = O.yak || 0; isik(c, 0, 0, 1.1, 0.12 + 0.34 * y * (0.4 + 0.6 * v), "255,40,40");
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.24, ok = O.pim > i; c.fillStyle = "#1a0c0a"; c.beginPath(); c.roundRect(x - 0.075, -0.92, 0.15, 0.2, 0.03); c.fill(); if (ok) isik(c, x, -0.82, 0.16, 0.7, "120,255,190"); yol(c, ok ? "#a8ffd8" : "#6a4a20", [[x - 0.035, -0.9], [x + 0.035, -0.9], [x + 0.035, ok ? -0.76 : -0.84], [x, ok ? -0.73 : -0.81], [x - 0.035, ok ? -0.76 : -0.84]]); }
    c.save(); c.translate(0, 0.12); oval(c, "rgba(0,0,0,.5)", 0.02, 0.03, 0.78); oval(c, "#7a5018", 0, 0, 0.76); oval(c, "#c8963e", 0, 0, 0.73); oval(c, "#2a1610", 0, 0, 0.64); c.save(); c.rotate(O.dl); for (let i = 0; i < 48; i++) { const a = i * TAU / 48, u = i % 4 ? 0.67 : 0.65; cizgi(c, "#3a2008", i % 4 ? 0.008 : 0.016, [[Math.cos(a) * u, Math.sin(a) * u], [Math.cos(a) * 0.71, Math.sin(a) * 0.71]]); } for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); yol(c, "#4a2a18", [[0, -0.6], [0.09, -0.48], [0, -0.4], [-0.09, -0.48]]); cizgi(c, "#a8762c", 0.012, [[0, -0.6], [0.09, -0.48], [0, -0.4], [-0.09, -0.48], [0, -0.6]]); c.restore(); } for (const q of [0, 1]) { c.rotate(Math.PI); yol(c, "#d8a848", [[-0.05, -0.38], [0.05, -0.38], [0.03, -0.63], [-0.03, -0.63]]); } oval(c, "#ffe6a0", 0, -0.57, 0.035); c.restore();
    const s = 0.3 * (1 + v * 0.13 * (0.5 + y)), kl = (r, k) => { c.fillStyle = r; c.beginPath(); c.moveTo(0, k * 0.9); c.bezierCurveTo(-k * 1.5, -k * 0.1, -k * 0.8, -k * 1.15, 0, -k * 0.45); c.bezierCurveTo(k * 0.8, -k * 1.15, k * 1.5, -k * 0.1, 0, k * 0.9); c.fill(); }; isik(c, 0, 0, 0.55, 0.25 + 0.6 * y * v, "255,50,40"); kl("#5a0e14", s * 1.08); kl(`rgb(${150 + 100 * y * (0.4 + v * 0.6) | 0},${26 + 30 * v | 0},34)`, s); oval(c, "rgba(255,200,190,.5)", -s * 0.42, -s * 0.36, s * 0.16, s * 0.1, -0.6); for (const [a, b] of [[-0.2, 0.3], [0.25, 0.1], [-0.35, -0.05]]) cizgi(c, "rgba(60,0,10,.5)", 0.012, [[0, -s * 0.4], [a * s, b * s - 0.02], [a * s * 1.6, b * s + 0.08]]);
    if (O.dur > 0) { c.strokeStyle = "#a8ffd8"; c.lineWidth = 0.035; c.beginPath(); c.arc(0, 0, 0.8, -Math.PI / 2, -Math.PI / 2 + TAU * k01(O.dur / 0.75)); c.stroke(); } c.restore();
    if (O.igne) { const u = (O.t - O.igne.t) / O.igne.s, r = lerp(0.85, 0.2, u); c.fillStyle = `rgba(60,0,6,${0.35 + 0.2 * Math.sin(t * 20)})`; c.fillRect(-1.04, -1.04, 2.08, 2.08); for (let i = 0; i < 8; i++) { c.save(); c.translate(0, 0.12); c.rotate(i * TAU / 8 + 0.2); const k = -r - 0.12; yol(c, "#e8f0f4", [[-0.018, k], [0.018, k], [0, k + 0.22]]); oval(c, "#8aff70", 0, k + 0.2, 0.014); oval(c, "#8a5c20", 0, k - 0.02, 0.035); c.restore(); } c.strokeStyle = "#ffe070"; c.lineWidth = 0.03; c.beginPath(); c.arc(0, 0.12, r, 0, TAU); c.stroke(); }
    if (O.zehir && O.t - O.zehir < 0.7) { c.fillStyle = `rgba(110,200,80,${0.4 * (1 - (O.t - O.zehir) / 0.7)})`; c.fillRect(-1.04, -1.04, 2.08, 2.08); }
  }
  function aynaKirik(c, t, B) {
    // yansıma: yaşlanmış sen; bir an senden önce gülümser
    const q = 1.6, W = Math.ceil(B * 1.06 * q), H = Math.ceil(B * 1.42 * q), z = YZ.getContext("2d"), cz = O.evre === "oyna" ? 0 : O.t - O.ta; if (YZ.width !== W || YZ.height !== H) { YZ.width = W; YZ.height = H; } const g = z.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a3a52"); g.addColorStop(0.6, "#4a3a56"); g.addColorStop(1, "#1a0e18"); z.fillStyle = g; z.fillRect(0, 0, W, H); isik(z, W * 0.5, H * 0.4, H * 0.7, 0.35, "255,210,130"); for (let i = 0; i < 5; i++) { z.fillStyle = `rgba(200,210,240,${0.05 + 0.03 * Math.sin(t + i)})`; z.fillRect(0, H * (0.1 + i * 0.2) + Math.sin(t * 0.7 + i) * 8, W, H * 0.03); }
    drawTalker(z, W * 0.5, H * 1.1, H * 1.16 * (1 + k01(cz / 3) * 0.1), "sen", { t, seed: 9, talk: 0, dir: 1, expr: cz > 1.1 ? "mutlu" : "sogukkanli", exprT: 9, look: YASLI });
    if (cz > 0.4) { z.fillStyle = `rgba(150,190,255,${0.12 * k01((cz - 0.4) / 1)})`; z.fillRect(0, 0, W, H); }
    oval(c, "#6a4416", 0, 0, 0.64, 0.82); oval(c, "#d8a848", 0, 0, 0.61, 0.79); for (let i = 0; i < 28; i++) { const a = i * TAU / 28; oval(c, i % 2 ? "#8a5c20" : "#fff0b8", Math.cos(a) * 0.575, Math.sin(a) * 0.755, 0.022); } oval(c, "#0c070c", 0, 0, 0.54, 0.72);
    const S0 = [...O.P].sort((a, b) => (b.ok - a.ok) || (a.z - b.z)); for (const p of S0) { const K0 = KIRIK[p.i].L; c.save(); c.translate(p.x, p.y + (p.ok || O.tut && O.tut.p === p ? 0 : Math.sin(t * 1.3 + p.i) * 0.008)); if (!p.ok) { c.save(); c.translate(0.02, 0.03); yol(c, "rgba(0,0,0,.5)", K0); c.restore(); } c.beginPath(); K0.forEach((k, i) => i ? c.lineTo(...k) : c.moveTo(...k)); c.closePath(); c.save(); c.clip(); c.drawImage(YZ, -0.53, -0.71, 1.06, 1.42); c.fillStyle = "rgba(255,255,255,.07)"; c.fillRect(-0.6, -0.8, 0.5, 1.6); c.restore(); const cat = p.ok ? 1 - k01(cz / 0.9) : 1; if (cat > 0) { c.strokeStyle = O.tut && O.tut.p === p ? "#ffe6a0" : p.ok ? `rgba(200,230,255,${0.6 * cat})` : "rgba(230,244,255,.9)"; c.lineWidth = p.ok ? 0.009 : 0.016; c.lineJoin = "round"; c.stroke(); } c.restore(); }
    if (cz > 2.2) { const u = k01((cz - 2.2) / 0.5); c.globalAlpha = u * 0.75; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.32 - (i === 4 ? -0.3 : 0), r = i === 4 ? 0.13 : 0.2; c.strokeStyle = "rgba(225,240,255,.9)"; c.lineWidth = 0.05; c.lineCap = "round"; c.beginPath(); c.moveTo(0.2 + Math.cos(a) * 0.06, 0.4 + Math.sin(a) * 0.06); c.lineTo(0.2 + Math.cos(a) * r, 0.4 + Math.sin(a) * r); c.stroke(); } oval(c, "rgba(225,240,255,.9)", 0.2, 0.43, 0.085, 0.09); c.globalAlpha = 1; }
  }
  function esya(c, t, u) {   // sandıktan yükselen şey
    c.save(); c.translate(0, -0.2 + (1 - u) * 0.7 + Math.sin(t * 1.6) * 0.012); const k = 0.7 + 0.3 * u; c.scale(k, k); c.globalAlpha = u;
    if (n === 0) { c.save(); c.translate(-0.16, 0); c.rotate(-0.12); for (let i = 0; i < 9; i++) for (const f of [1, -1]) { const y = -0.4 + i * 0.09 + (f < 0 ? 0.045 : 0), k = 1 - Math.abs(i - 3) * 0.05; c.fillStyle = f > 0 ? "#a34a22" : "#8c3a18"; c.beginPath(); c.moveTo(f * 0.085 * k, y - 0.07); c.quadraticCurveTo(f * 0.13 * k, y + 0.02, -f * 0.045 * k, y + 0.13); c.quadraticCurveTo(-f * 0.075 * k, y + 0.05, f * 0.085 * k, y - 0.07); c.fill(); for (const q of [0.3, 0.6]) { c.strokeStyle = "rgba(255,176,110,.45)"; c.lineWidth = 0.006; c.beginPath(); c.moveTo(f * 0.085 * k * (1 - q * 0.4), y - 0.05); c.quadraticCurveTo(f * (0.12 - q * 0.08) * k, y + 0.03, -f * 0.045 * k, y + 0.115); c.stroke(); } } for (let i = -4; i < 5; i++) cizgi(c, i % 2 ? "#a34a22" : "#c0642e", 0.013, [[i * 0.006, 0.46], [i * 0.017, 0.56], [i * 0.022 + 0.01, 0.64]]); c.fillStyle = "#c2242e"; for (const y of [-0.5, 0.43]) { c.beginPath(); c.roundRect(-0.075, y, 0.15, 0.055, 0.02); c.fill(); } for (const k of [-1, 1]) yol(c, "#e0404a", [[0, 0.455], [k * 0.12, 0.4], [k * 0.12, 0.51]]); c.restore(); c.save(); c.translate(0.26, 0.02); c.rotate(0.12); c.fillStyle = "#e8d8b0"; c.fillRect(-0.17, -0.26, 0.34, 0.5); for (let i = 0; i < 3; i++) cizgi(c, "#4a2a18", 0.012, [[-0.12, -0.14 + i * 0.12], [0, -0.17 + i * 0.12], [0.11, -0.14 + i * 0.12]]); c.restore(); }
    else if (n === 1) { c.rotate(-0.5); c.strokeStyle = "#8a98a8"; c.lineWidth = 0.075; c.beginPath(); c.arc(0, -0.34, 0.15, 0, TAU); c.stroke(); c.strokeStyle = "#eef4fa"; c.lineWidth = 0.03; c.stroke(); c.fillStyle = "#c0ccd8"; c.fillRect(-0.035, -0.19, 0.07, 0.66); c.fillStyle = "#fff"; c.fillRect(-0.02, -0.19, 0.018, 0.66); c.fillStyle = "#c0ccd8"; for (const [y, w] of [[0.3, 0.17], [0.39, 0.12], [0.45, 0.17]]) c.fillRect(0.03, y, w, 0.05); oval(c, "#c2242e", 0, -0.34, 0.06); oval(c, "#ff9a90", -0.02, -0.36, 0.02); }
    else { c.rotate(-0.06); c.fillStyle = "#e6d6ac"; c.fillRect(-0.52, -0.42, 1.04, 0.84); const cz = L => cizgi(c, "#3a2a24", 0.016, L); cz([[-0.42, 0.26], [-0.42, -0.1], [0.3, -0.1], [0.3, 0.26]]); cz([[-0.42, 0.06], [0.3, 0.06]]); c.strokeStyle = "#3a2a24"; c.beginPath(); c.arc(-0.29, -0.04, 0.07, 0, TAU); c.stroke(); cz([[0.12, -0.34], [0.4, -0.34], [0.4, -0.16], [0.12, -0.16], [0.12, -0.34]]); cz([[0.26, -0.34], [0.26, -0.16]]); c.fillStyle = "#1a1216"; c.fillRect(-0.4, 0.08, 0.68, 0.17); const gk = Math.sin(t * 1.1) > 0.96 ? 0.1 : 1; for (const x of [-0.13, 0.01]) { isik(c, x, 0.17, 0.09, 0.8, "255,60,40"); oval(c, "#ff4a34", x, 0.17, 0.026, 0.03 * gk); } }
    c.restore();
  }
  function ciz() {
    const { w, h, dik, B, x, y } = boy(), c = cv.getContext("2d"), q = cv.width / w, t = O.t, mn = Math.min(w, h); c.setTransform(q, 0, 0, q, 0, 0); if (!LV || LV.B !== B) LV = { B, cv: levha(B) };
    const tit = az ? 1 : 1 + 0.06 * Math.sin(t * 9) + 0.05 * Math.sin(t * 23), mx = dik ? w * 0.86 : w * 0.88, my = dik ? h * 0.93 : h * 0.9, bg = c.createRadialGradient(mx, my, 0, mx, my, Math.max(w, h) * 1.1); bg.addColorStop(0, "#5a3018"); bg.addColorStop(0.4, "#2a1414"); bg.addColorStop(1, "#0a0508"); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    // örtü deseni ve gölgede duran gözler
    for (let i = 0; i < 40; i++) { const X = (i % 8 + 0.5) * w / 8, Y = (Math.floor(i / 8) + 0.5) * h / 5; c.strokeStyle = "rgba(216,150,72,.07)"; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, mn * 0.05, mn * 0.08, 0, 0, TAU); c.stroke(); }
    if (n > 1 && Math.sin(t * 0.37 + 1) > 0.55) { const X = w * (dik ? 0.16 : 0.09), Y = h * 0.12, k = Math.sin(t * 2.7) > 0.95 ? 0.1 : 1; for (const s of [-1, 1]) { isik(c, X + s * 11, Y, 14, 0.4, "255,70,40"); oval(c, "rgba(255,110,70,.75)", X + s * 11, Y, 3.4, 3 * k); } }
    c.save(); if (O.sars && !az) c.translate(Math.sin(t * 90) * O.sars * 6, Math.cos(t * 77) * O.sars * 4); c.translate(x, y); c.scale(B, B);
    const ac = O.evre === "oyna" || n === 3 ? 0 : k01((O.t - O.ta - 0.7) / 1.3), a2 = 1 - Math.pow(1 - ac, 3);
    if (ac > 0) { c.fillStyle = "#0a0408"; c.fillRect(-1, -1, 2, 2); isik(c, 0, -0.15, 1.3 * a2, 0.85 * a2, "255,190,90"); const RY = c.createLinearGradient(0, 0, 0, -1.5); RY.addColorStop(0, `rgba(255,226,150,${0.26 * a2})`); RY.addColorStop(1, "rgba(255,200,110,0)"); for (let i = 0; i < 12; i++) { c.save(); c.translate(0, -0.15); c.rotate(i * TAU / 12 + t * 0.12); yol(c, RY, [[0, 0], [-0.16, -1.6], [0.16, -1.6]]); c.restore(); } esya(c, t, k01((O.t - O.ta - 1.1) / 0.9)); }
    const icerik = () => { c.drawImage(LV.cv, -1.1, -1.1, 2.2, 2.2); [halkalar, aynalar, kalpKilit, aynaKirik][n](c, t, B); };
    if (ac > 0) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.save(); c.translate(sx * a2 * 0.74, sy * a2 * 0.74); c.beginPath(); c.rect(sx < 0 ? -1.1 : 0, sy < 0 ? -1.1 : 0, 1.1, 1.1); c.clip(); icerik(); c.restore(); } else icerik();
    for (const p of O.par) { const u = (O.t - p.t) / p.o; oval(c, `rgba(255,226,140,${1 - u})`, p.x + Math.cos(p.a) * p.v * u * 0.5, p.y + Math.sin(p.a) * p.v * u * 0.5 + u * u * 0.2, 0.016 * (1 - u * 0.5)); } c.restore();
    // mum ışığı: uzak köşe karanlıkta kalır
    const gl = c.createRadialGradient(mx, my, mn * 0.2, mx, my, Math.max(w, h) * (dik ? 1.02 : 0.98) * tit); gl.addColorStop(0, "rgba(255,170,70,.12)"); gl.addColorStop(0.45, "rgba(10,4,8,0)"); gl.addColorStop(1, `rgba(8,3,8,${ac > 0 ? 0.35 : 0.62})`); c.fillStyle = gl; c.fillRect(0, 0, w, h);
    const s = mn * 0.17, son = n === 3 && O.evre !== "oyna" && O.t - O.ta > 2.2 && O.t - O.ta < 3.3; oval(c, "#8a5c20", mx, my + s * 0.62, s * 0.42, s * 0.12); oval(c, "#d8a848", mx, my + s * 0.58, s * 0.38, s * 0.1); c.fillStyle = "#efe0c0"; c.beginPath(); c.roundRect(mx - s * 0.13, my - s * 0.1, s * 0.26, s * 0.68, 4); c.fill(); c.fillStyle = "#fff6dc"; c.fillRect(mx - s * 0.08, my - s * 0.06, s * 0.06, s * 0.6); if (!son) { isik(c, mx, my - s * 0.32, s * 1.9 * tit, 0.6); const e = az ? 0 : Math.sin(t * 7) * s * 0.03; for (const [r, k] of [["#ff9a30", 1], ["#ffe28a", 0.62], ["#fff", 0.3]]) { c.fillStyle = r; c.beginPath(); c.moveTo(mx + e * 2, my - s * (0.12 + 0.5 * k)); c.quadraticCurveTo(mx + s * 0.14 * k, my - s * 0.26, mx, my - s * 0.1); c.quadraticCurveTo(mx - s * 0.14 * k, my - s * 0.26, mx + e * 2, my - s * (0.12 + 0.5 * k)); c.fill(); } } else { c.fillStyle = "rgba(2,1,6,.72)"; c.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) isik(c, mx + Math.sin(t * 3 + i) * 5, my - s * (0.3 + i * 0.3), s * 0.25, 0.3, "170,170,190"); if (!O.sondu) { O.sondu = 1; sound("nefes"); sound("kalp"); } }
  }
  let on = performance.now(); const dong = z => { if (cur !== me) return; me.raf = requestAnimationFrame(dong); let dt = Math.min(0.1, Math.max(0, (z - on) / 1000)); on = z; while (dt > 0 && cur === me) { const k = Math.min(dt, 1 / 60); adim(k); dt -= k; } if (cur !== me) return; const q = Math.min(1.75, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } ciz(); };
  // --- el
  const yer = e => { const b = boy(); return [(e.clientX - b.x) / b.B, (e.clientY - b.y) / b.B]; };
  const cevir = m => { m.k ^= 1; O.Y = isikYolu(O.M); O.son = O.t; sound("tik"); if (O.Y.ay) sound("chime"); };
  const oturt = p => { p.ok = 1; p.x = p.y = 0; sound("kilit"); kirp(KIRIK[p.i].o, 0.6); titre(15); if (O.P.every(p => p.ok)) coz(); };
  kok.addEventListener("pointerdown", e => {
    if (e.target.closest("button") || O.evre !== "oyna") return; e.preventDefault(); const [X, Y] = yer(e), r = Math.hypot(X, Y); if (n < 1 || n > 1) try { kok.setPointerCapture(e.pointerId); } catch (_) { /* sentetik dokunuş */ }
    if (n === 0) { let k = r < HALKA[1] ? 0 : r < HALKA[2] ? 1 : r < 1.15 ? 2 : -1; if (k >= 0 && O.kil[k]) { const L = [0, 1, 2].filter(i => !O.kil[i]).sort((a, b) => Math.abs(a - k) - Math.abs(b - k)); k = L[0]; }   // oturmuş halkaya dokunan parmak en yakın dönen halkayı tutar
      if (k >= 0) { O.tut = { k, a: Math.atan2(Y, X), ta: 0, top: 0, x: e.clientX, y: e.clientY }; O.hd = null; sound("wood2"); } }
    else if (n === 1) { let en = null, m = 0.17; for (const q of O.M) { const [a, b] = HC(q.x, q.y), d = Math.hypot(a - X, b - Y); if (d < m) { m = d; en = q; } } if (en) cevir(en); }
    else if (n === 2) { if (O.igne) kac(); O.tut = { a: Math.atan2(Y - 0.12, X) }; }
    else { let en = null, m = 0.34; for (const p of O.P) if (!p.ok) { const o = KIRIK[p.i].o, d = Math.hypot(p.x + o[0] - X, p.y + o[1] - Y); if (d < m) { m = d; en = p; } } if (en) { en.z = ++O.yay + 10; O.tut = { p: en, dx: en.x - X, dy: en.y - Y }; sound("tik"); } }
  });
  const kac = () => { O.igne = null; O.kacti = (O.kacti || 0) + 1; kirp([0, 0.12], 1); sound("clang"); O.sars = 0.4; soz(_t("Kurtuldun!")); setTimeout(() => cur === me && O.evre === "oyna" && soz(SOZ[2]()), 1200); };
  const don = d => { const T = O.tut; if (n === 0) { const k = T.k; if (O.kil[k]) return; O.a[k] += d; T.top = (T.top || 0) + Math.abs(d); O.son = O.t; T.ta += Math.abs(d); if (T.ta > DIS) { T.ta = 0; sound("tik"); } } else { O.dl += d; O.hiz = Math.min(3, O.hiz + Math.abs(d) * 6); T.ta = (T.ta || 0) + Math.abs(d); if (T.ta > TAU / 48) { T.ta = 0; sound("tik"); } } };
  kok.addEventListener("pointermove", e => { const T = O.tut; if (!T || O.evre !== "oyna") return; const [X, Y] = yer(e); if (T.p) { T.p.x = X + T.dx; T.p.y = Y + T.dy; if (Math.hypot(T.p.x, T.p.y) < 0.07) { O.tut = null; oturt(T.p); } return; } const a = Math.atan2(n === 2 ? Y - 0.12 : Y, X), d = sar(a - T.a); T.a = a; if (!O.igne) don(d); });
  const birak = () => { const T = O.tut; O.tut = null; if (T && T.p && Math.hypot(T.p.x, T.p.y) < 0.2) oturt(T.p); else if (T && T.k != null) { if (T.top < 0.05 && !O.kil[T.k]) { const h = Math.round(O.a[T.k] / DIS) * DIS; O.hd = [null, null, null]; O.hd[T.k] = h + DIS; O.vurT = O.t; O.a[T.k] = h + DIS * 0.12; O.son = O.t; sound("tik"); } else sound("kilit"); } }; kok.addEventListener("pointerup", birak); kok.addEventListener("pointercancel", () => { if (O.tut) O.tut.top = 9; birak(); }); kok.addEventListener("contextmenu", e => e.preventDefault());
  // klavye: oklar seçer ve çevirir, boşluk uygular
  O.sec = 0; me.kd = e => { const y = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[e.key], bos = e.key === " " || e.key === "Enter"; if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); const b = kok.querySelector(".sn-a button"); return b ? b.click() : kok.querySelector(".sn-k") && kapa(); } if (O.evre !== "oyna" || !y && !bos || bos && e.target.closest && e.target.closest("button")) return; e.preventDefault(); e.stopImmediatePropagation();
    if (n === 0) { if (Math.abs(y) === 2) O.sec = clamp(O.sec + (y < 0 ? 1 : -1), 0, 2); else if (y) { if (O.kil[O.sec]) O.sec = [2, 1, 0].find(k => !O.kil[k]); for (let k = 0; k < 3; k++) O.a[k] = Math.round(O.a[k] / DIS) * DIS; O.hd = null; O.tut = { k: O.sec, ta: 0 }; don(y * DIS); O.tut = null; } } else if (n === 1) { if (bos) cevir(O.M[O.sec]); else { O.sec = (O.sec + (y > 0 ? 1 : -1) + O.M.length) % O.M.length; } } else if (n === 2) { if (O.igne) return bos ? kac() : undefined; if (y) { O.tut = { a: 0 }; don(y > 0 ? 0.035 : -0.035); O.tut = null; } } else if (bos) { const p = O.P.find(p => !p.ok); if (p) oturt(p); } }; addEventListener("keydown", me.kd, true);
  kok.focus(); window.__sn = { O, KIRIK, HC, boy, DIS }; me.raf = requestAnimationFrame(dong); sound("wood"); return new Promise(r => { ver = r; });
}

// ---- hikâye
async function kat() {
  const k = S.w.sandik ||= { n: 0, son: -1 }, n = k.n; const r = await sandikAc(n); if (!r) return null;
  k.n = n + 1; k.son = dayIndex(); addCounter("sandik"); growTrait("gozlem", 1.4); growTrait("sabir", 0.8); let s;
  if (n === 0) { earn(12, _t("Sır sandığı")); journal(_t("Yatağımın altındaki sandığın ilk kilidini açtım. İçinden kızıl bir saç örgüsü çıktı."), "olay", ["sir"]); s = _t("Kızıl bir saç örgüsü ve tek satırlık bir not: \"Üç kilit daha. Acele etme, ben beklerim.\"\n\nSandık yarına kadar kendini kilitledi."); }
  else if (n === 1) { earn(16, _t("Sır sandığı")); journal(_t("Sandıktaki gümüş anahtarda benim adım yazıyor. Tarih, doğumumdan önce."), "gozlem", ["sir"]); s = _t("Gümüş anahtarda senin adın kazılı. Altındaki tarih ise doğumundan on yıl önce.\n\nBu nasıl olur?"); }
  else if (n === 2) { earn(20, _t("Sır sandığı")); if (r.hata) addFatigue(0, r.hata * 3); journal(_t("Sandıktan odamın resmi çıktı. Yatağın altında iki göz çizilmiş."), "gozlem", ["sir"]); s = _t("Eski bir çocuk resmi: senin odan, senin yatağın. Yatağın altında iki göz.\n\nO gece yatağın altına bakmadan uyuyamayacaksın."); }
  else s = await sonu(k);
  save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("sandik_bitti"); earn(30, _t("Sır sandığı")); growTrait("cesaret", 1.5); journal(_t("Sandığı büyükannem Hürrem yaptırmış. Aynada kendimi yaşlı ve kavuklu gördüm."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "sandik_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Aynadaki yüz"), text: _t("Yüz seninki, ama saçı ağarmış. Sen gülümsemeden o gülümsedi. Arkada bir yazı: \"Tahta oturacak torunuma. Büyükannen Hürrem.\""), art: sonArt, buttons: [
    { text: _t("Ona elini uzat"), main: true, fn: () => { growTrait("cesaret", 2.5); ver(_t("Cam buz gibiydi. Karşıdaki el, seninkinden bir an önce uzandı.\n\nMum sönerken kulağında bir ses: \"Geç kalma.\"")); } },
    { text: _t("\"Ne biliyorsun?\" diye sor"), fn: () => { growTrait("siyasi", 2.5); ver(_t("Dudakları kıpırdadı, ses çıkmadı. Buğulanan cama tek kelime yazdı: \"Mühür.\"\n\nOnu bir yerlerde arıyorlar.")); } },
    { text: _t("Aynanın üstünü ört"), fn: () => { growTrait("sabir", 2.5); ver(_t("Örtü indi. Ama gece boyunca kumaşın altında bir ışık yandı.\n\nBazı cevaplar vaktini bekler.")); } },
  ] }));
}
const cagriArt = (c, w, h, t) => sandikArt(c, w, h, t, K() && K().bitti == null ? Math.min(3, K().n) : 0), sonArt = (c, w, h, t) => sandikSon(c, w, h, t, YASLI);
async function oyna(sc) { const s = await kat(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Sır sandığı"), minutes: 25, kind: "zihinsel", mental: 2, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "oda" && R.sandik) { R.sandik = 0; if (sandikVar()) sahneBos(sc, () => !sandikOn() && oyna(sc)); } return null; });
sceneExtras.push((sc, yer) => yer !== "oda" || !sandikVar() ? null : { text: "★ " + (K() && K().n ? _t("Sandığın sıradaki kilidini aç") : _t("Yatağın altındaki sandığı aç")), fn: () => oyna(sc) });
let soylendi = -1;
cagriDinle(m => {   // günde bir kez haber verir
  if (m < 560 || m > 1190 || !sandikVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "sandik", kind: "call", kicker: _t("Odan"), title: [_t("Yatağının altında bir sandık var. Dün yoktu."), _t("Sandığın içinden tıkırtı geliyor"), _t("Sandık ılık. İçinde bir şey atıyor"), _t("Sandıktan biri adını fısıldadı")][n], art: cagriArt, buttons: [{ text: _t("Sandığa git"), main: true, fn: () => { R.sandik = 1; hooks.goPlace && hooks.goPlace("oda"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
export const SANDIK_TEST = { AYNA, kat, cagriArt, sonArt };
