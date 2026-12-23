// Buğulu Ayna (1.89): akşamüstü hamamda buharı parmağınla silersin. Buğunun altında harfler var; arkanda da maskeli biri.
// Camda el izi belirince orayı sil: gölge kaçar. Geç kalırsan üstüne atılır, bir harf buharda kaybolur. Üç akşam; sonuncusunda arkana dönersin.
// Kayıt: S.w.ayna = { n: biten akşam, son: gün, bitti }
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, addFatigue, minuteListeners } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen } from "./callout.js";
import { sound, sfx } from "./audio.js";
import { drawTalker } from "./talker.js";
import { clamp } from "./util.js";
import { k01, azHareket, has } from "./canli.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k;
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const isik = (c, x, y, r, a, k = "255,190,96") => { if (!(r > 0) || a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const kemer = (c, x, y0, y1, w) => { c.beginPath(); c.moveTo(x - w, y1); c.lineTo(x - w, y0 + w); c.quadraticCurveTo(x - w * 0.9, y0 + w * 0.2, x, y0); c.quadraticCurveTo(x + w * 0.9, y0 + w * 0.2, x + w, y0 + w); c.lineTo(x + w, y1); c.closePath(); };

const K = () => S && S.w.ayna, SOZCUK = [() => _t("ARKANDA"), () => _t("KÜLHAN"), () => _t("ZEHİR")], SURE = [8, 7, 6];
export function aynaVar() { if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 4 || S.w.chapter >= 3) return false; const m = mod(); if (m < 930 || m > 1165) return false; const k = K(); return !k || k.bitti == null && k.son !== dayIndex(); }
let cur = null;
export const aynaOn = () => !!cur;
export function aynaKapat() { if (!cur) return; const m = cur; cur = null; cancelAnimationFrame(m.raf); removeEventListener("keydown", m.kd, true); m.kok.remove(); }

// maskeli gölge: x,y omuz altı ortası, s boy
export function maskeli(c, x, y, s, t, k = 1) {
  c.save(); c.translate(x, y); const e = Math.sin(t * 1.3) * 0.02; c.rotate(e);
  c.fillStyle = "#07060a"; c.beginPath(); c.moveTo(-s * 0.46, s * 0.1); c.quadraticCurveTo(-s * 0.46, -s * 0.42, -s * 0.2, -s * 0.5); c.quadraticCurveTo(-s * 0.26, -s * 0.98, 0, -s * 1.04); c.quadraticCurveTo(s * 0.26, -s * 0.98, s * 0.2, -s * 0.5); c.quadraticCurveTo(s * 0.46, -s * 0.42, s * 0.46, s * 0.1); c.fill();
  c.strokeStyle = "rgba(130,150,170,.3)"; c.lineWidth = s * 0.012; c.beginPath(); c.moveTo(-s * 0.2, -s * 0.5); c.quadraticCurveTo(-s * 0.26, -s * 0.98, 0, -s * 1.04); c.quadraticCurveTo(s * 0.26, -s * 0.98, s * 0.2, -s * 0.5); c.stroke(); for (const q of [-0.24, -0.08, 0.12, 0.27]) { c.beginPath(); c.moveTo(s * q * 0.5, -s * 0.42); c.quadraticCurveTo(s * q, -s * 0.2, s * q * 1.2, s * 0.08); c.stroke(); }
  const g = c.createLinearGradient(-s * 0.14, 0, s * 0.14, 0); g.addColorStop(0, "#f4efe2"); g.addColorStop(0.6, "#cfc8b8"); g.addColorStop(1, "#7c7a78"); c.fillStyle = g; c.beginPath(); c.moveTo(0, -s * 0.94); c.bezierCurveTo(s * 0.2, -s * 0.93, s * 0.18, -s * 0.66, 0, -s * 0.52); c.bezierCurveTo(-s * 0.18, -s * 0.66, -s * 0.2, -s * 0.93, 0, -s * 0.94); c.fill();
  for (const d of [-1, 1]) { oval(c, "#050406", d * s * 0.062, -s * 0.765, s * 0.043, s * 0.03, d * 0.25); if (k > 0) { isik(c, d * s * 0.062, -s * 0.765, s * 0.06, 0.8 * k, "255,80,50"); oval(c, "#ffb090", d * s * 0.062, -s * 0.765, s * 0.01); } } c.strokeStyle = "#3a2c2c"; c.lineWidth = s * 0.01; c.beginPath(); c.moveTo(-s * 0.05, -s * 0.625); c.lineTo(s * 0.05, -s * 0.625); c.stroke(); c.strokeStyle = "#8a1a1e"; c.lineWidth = s * 0.012; c.beginPath(); c.moveTo(s * 0.062, -s * 0.73); c.lineTo(s * 0.055, -s * 0.6); c.stroke(); c.beginPath(); c.moveTo(0, -s * 0.76); c.lineTo(0, -s * 0.68); c.strokeStyle = "rgba(70,60,60,.4)"; c.stroke();
  c.restore();
}
function elIzi(c, x, y, s, a) { c.save(); c.translate(x, y); c.rotate(-0.12); c.globalAlpha = a; for (const [r, b, k] of [["#1a2630", 1, 0.75], ["#54707c", 0.72, 0.5]]) { c.globalAlpha = a * k; oval(c, r, 0, s * 0.18, s * 0.32 * b, s * 0.34 * b); for (let i = 0; i < 4; i++) oval(c, r, (i - 1.5) * s * 0.18, -s * (0.36 - Math.abs(i - 1.4) * 0.06), s * 0.075 * b, s * 0.25 * b, (i - 1.5) * 0.12); oval(c, r, s * 0.38, s * 0.02, s * 0.08 * b, s * 0.22 * b, 0.75); } for (const [q, u] of [[-0.18, 0.4], [0.12, 0.62]]) { c.globalAlpha = a * 0.5; c.fillStyle = "#1a2630"; c.fillRect(q * s, s * 0.4, s * 0.03, s * u); } c.restore(); }

const CSS = `#ay{position:fixed;inset:0;z-index:2147480440;background:#081014;color:#F4E7CC;font-family:"Cormorant Garamond",Georgia,serif;-webkit-user-select:none;user-select:none;touch-action:none;overflow:hidden;outline:none}
#ay canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#ay .ay-y{position:absolute;left:12px;right:12px;bottom:max(6%,env(safe-area-inset-bottom));margin:0;text-align:center;font-size:clamp(20px,5.4vw,25px);font-weight:700;line-height:1.2;color:#ffe2a6;text-shadow:0 2px 6px #000,0 0 14px #000;pointer-events:none}
#ay .ay-k{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));min-width:48px;min-height:48px;border-radius:50%;padding:0;background:rgba(8,18,22,.75);color:#f0d8a0;border:1px solid rgba(230,190,110,.5);font-size:20px}
#ay button{font:700 20px "Cormorant Garamond",Georgia,serif;cursor:pointer}#ay button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#ay .ay-a{position:absolute;left:0;right:0;bottom:0;padding:50px 14px max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;align-items:center;background:linear-gradient(rgba(6,12,16,0),rgba(6,12,16,.94) 42%);animation:ayg .5s}#ay .ay-a b{font-size:clamp(23px,6vmin,32px);color:#fff0c4;text-align:center}#ay .ay-a button{color:#2a0d08;background:linear-gradient(#e0b050,#a8701e);border:1px solid #ffe08a;border-radius:25px;min-height:50px;min-width:140px}@keyframes ayg{from{opacity:0;transform:translateY(16px)}}
@media (orientation:landscape) and (max-height:560px){#ay .ay-y{left:max(14px,env(safe-area-inset-left));right:auto;bottom:auto;top:50%;transform:translateY(-50%);width:15vw;text-align:left;font-size:21px}}`;
const SON = [() => _t("Arkanda kimse yok. Ama yer ıslak."), () => _t("Gölge külhana doğru kaçtı"), () => _t("Maske elinde kaldı")];

export function aynaAc(n) {
  aynaKapat(); const az = azHareket(), kok = document.createElement("div"), me = cur = { kok }; let ver; kok.id = "ay"; kok.tabIndex = -1; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Buğulu ayna")); kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="ay-y" role="status"></p><button type="button" class="ay-k" aria-label="${_t("Sonra")}">✕</button>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), yz = kok.querySelector(".ay-y"), harf = [...SOZCUK[n]()], O = me.O = { n, t: 0, evre: "oyna", hata: 0, sars: 0, L: [], G: null, gt: 3.5, el: null, kx: 0, ky: 0, atl: -9, par: [], sil: 0 };
  const soz = s => { if (yz.textContent !== s) yz.textContent = s; }; soz(_t("Buharı parmağınla sil"));
  const boy = () => { const w = kok.clientWidth, h = kok.clientHeight, dik = h > w, mw = dik ? w * 0.84 : Math.min(w * 0.6, h * 1.25), mh = dik ? h * 0.66 : h * 0.86; return { w, h, dik, mw, mh, x: (dik ? w / 2 : w * 0.52) - mw / 2, y: (dik ? h * 0.43 : h * 0.5) - mh / 2 }; };
  { const b = boy(), ks = b.dik ? 3 : 4, ss = b.dik ? 4 : 2, Y = []; for (let i = 0; i < ks * ss; i++) Y.push(i); Y.sort(() => Math.random() - 0.5); harf.forEach((h, i) => { const q = Y[i % Y.length]; O.L.push({ h, i, x: (q % ks + 0.5 + (Math.random() - 0.5) * 0.35) / ks, y: 0.05 + (Math.floor(q / ks) + 0.5 + (Math.random() - 0.5) * 0.3) / ss * 0.76, q: (Math.random() - 0.5) * 0.5, a: 0, ok: 0 }); }); }
  // --- buğu
  let BU = null, DK = null; const bugu = () => { const b = boy(), w = Math.ceil(b.mw / 2), h = Math.ceil(b.mh / 2); if (BU && BU.width === w && BU.height === h) return BU; DK = document.createElement("canvas"); DK.width = w; DK.height = h; const d = DK.getContext("2d"), g = d.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#b4c6ca"); g.addColorStop(1, "#8da4ac"); d.fillStyle = g; d.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) isik(d, has(i) * w, has(i + 70) * h, 14 + has(i + 9) * h * 0.24, 0.16, i % 2 ? "226,238,240" : "104,130,142"); for (let i = 0; i < 320; i++) oval(d, i % 3 ? "rgba(236,246,248,.5)" : "rgba(80,104,116,.3)", has(i * 3) * w, has(i * 5 + 1) * h, 0.4 + has(i) * 0.9); BU = document.createElement("canvas"); BU.width = w; BU.height = h; BU.getContext("2d").drawImage(DK, 0, 0); return BU; };
  const kapla = a => { const c = bugu().getContext("2d"); c.globalAlpha = a; c.drawImage(DK, 0, 0); c.globalAlpha = 1; };
  function sil(x, y, x0 = x, y0 = y) {   // x,y: aynanın 0-1 koordinatı
    const b = boy(), c = bugu().getContext("2d"), w = BU.width, h = BU.height, r = Math.min(b.mw, b.mh) * 0.052; c.save(); c.globalCompositeOperation = "destination-out"; c.lineCap = "round"; for (const [k, a] of [[2.3, 0.3], [1.7, 0.6], [1.15, 0.95]]) { c.strokeStyle = `rgba(0,0,0,${a})`; c.lineWidth = r * k; c.beginPath(); c.moveTo(x0 * w, y0 * h); c.lineTo(x * w + 0.01, y * h); c.stroke(); } c.restore();
    const yakin = (a, d, rr) => { const X0 = x0 * b.mw, Y0 = y0 * b.mh, dx = x * b.mw - X0, dy = y * b.mh - Y0, u = clamp(((a * b.mw - X0) * dx + (d * b.mh - Y0) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(a * b.mw - X0 - dx * u, d * b.mh - Y0 - dy * u) < rr; }, m = Math.min(b.mw, b.mh);
    for (const l of O.L) if (!l.ok && yakin(l.x, l.y, m * 0.1)) { l.a += 0.34; if (l.a >= 1) bul(l); }
    const G = O.G; if (G && !G.kac && yakin(G.x, G.y, m * 0.17)) { G.s = (G.s || 0) + 0.3; if (G.s >= 1) kov(); }
    if (O.t - O.sil > 0.24) { O.sil = O.t; sound("yel"); }
  }
  function bul(l) { l.ok = O.t || 0.01; sound("chime"); if (navigator.vibrate) navigator.vibrate(14); if (O.L.every(q => q.ok)) { O.G = null; if (n === 2) { O.evre = "don"; O.td = O.t; O.halka = O.t + 1.6; setTimeout(() => { if (cur !== me) return; soz(_t("Arkanda! Halka kapanınca dokun")); sound("nefes"); }, 900); } else bitir(); } else if (!O.G) soz(""); }
  function kov() { const G = O.G; G.kac = O.t; O.gt = O.t + 3.4 - n * 0.5 + Math.random() * 1.6; sound("gok"); soz(_t("Kaçtı!")); setTimeout(() => cur === me && O.evre === "oyna" && !O.G && soz(""), 1300); }
  function bitir() { O.evre = "bitti"; O.tb = O.t; soz(""); kok.querySelector(".ay-k").remove(); sfx("altin"); setTimeout(() => { if (cur !== me) return; const a = document.createElement("div"); a.className = "ay-a"; a.innerHTML = `<b>${SON[n]()}</b><button type="button">${_t("Devam")}</button>`; kok.appendChild(a); const d = a.querySelector("button"); d.onclick = () => { aynaKapat(); ver({ ok: true, hata: O.hata }); }; d.focus({ preventScroll: true }); }, az ? 900 : 2300); }
  function don() { if (O.evre !== "don" || O.t < O.halka) return; const u = (O.t - O.halka) / 1.5; if (u > 0.62 && u < 1.04) { sound("clang"); O.sars = 0.7; O.atl = O.t; if (navigator.vibrate) navigator.vibrate(60); bitir(); } else { O.halka = O.t + 0.8; sound("hit"); soz(_t("Erken! Bir daha")); } }
  const kapa = () => { aynaKapat(); ver(null); }; kok.querySelector(".ay-k").onclick = kapa;
  // --- zaman
  function adim(dt) {
    O.t += dt; O.sars = Math.max(0, O.sars - dt * 2.4); O.bz = (O.bz || 0) + dt;
    if (O.bz > 0.2) { O.bz = 0; if (O.evre === "oyna") kapla(0.022 + n * 0.006); } if (O.evre !== "oyna") { const c = bugu().getContext("2d"); c.save(); c.globalCompositeOperation = "destination-out"; c.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 3.2)})`; c.fillRect(0, 0, BU.width, BU.height); c.restore(); if (O.evre === "don" && O.t > O.halka + 1.6) { O.halka = O.t + 0.7; O.hata++; O.sars = 0.8; sound("hit"); soz(_t("Kaçırdın! Bir daha")); } return; }
    for (const l of O.L) if (!l.ok) l.a = Math.max(0, l.a - dt * 0.25);
    const G = O.G; if (!G) { if (O.t > O.gt) { let x, y, i = 0; do { x = 0.16 + Math.random() * 0.68; y = 0.24 + Math.random() * 0.36; } while (++i < 20 && Math.abs(x - 0.5) < 0.17); O.G = { x, y, t: O.t, kv: 0 }; sound("nefes"); soz(_t("Camda el izi var. Orayı sil!")); } }
    else if (G.kac) { if (O.t - G.kac > 1) O.G = null; }
    else { const u = (O.t - G.t) / SURE[n] / (az ? 0.75 : 1); G.u = u; G.kv += dt * lerp(1, 3, u); if (G.kv >= 1) { G.kv -= 1; O.vur = O.t; sound("kalp"); } G.s = Math.max(0, (G.s || 0) - dt * 0.3);
      if (u >= 1) { O.G = null; O.gt = O.t + 5; O.atl = O.t; O.sars = 1; O.hata++; kapla(1); const f = O.L.filter(l => l.ok).pop(); if (f) { f.ok = 0; f.a = 0; } sound("hit"); sound("clang"); if (navigator.vibrate) navigator.vibrate(140); soz(f ? _t("Atıldı! Bir harf buharda kayboldu") : _t("Atıldı! Cam yine buğulandı")); } }
  }
  // --- çizim
  let AR = null;
  function arka(b) {   // yansımadaki hamam
    if (AR && AR.w === b.mw && AR.h === b.mh) return AR.cv; const q = 1.5, cvs = document.createElement("canvas"); cvs.width = b.mw * q; cvs.height = b.mh * q; const c = cvs.getContext("2d"), w = b.mw, h = b.mh, m = Math.min(w, h); c.scale(q, q); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#10222c"); g.addColorStop(0.7, "#2a4a54"); g.addColorStop(1, "#14262e"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 12; y++) for (let x = -1; x < 14; x++) { const e = m * 0.13; c.fillStyle = `rgba(170,210,214,${0.02 + has(x * 5 + y * 17) * 0.05})`; c.fillRect(x * e + (y % 2) * e / 2 + 1, y * e * 0.62 + 1, e - 2, e * 0.62 - 2); }
    for (const x of [0.17, 0.5, 0.83]) { kemer(c, x * w, h * 0.12, h * 0.86, m * 0.17); c.fillStyle = "#7c959a"; c.fill(); kemer(c, x * w, h * 0.155, h * 0.86, m * 0.142); const a = c.createLinearGradient(0, h * 0.15, 0, h * 0.86); a.addColorStop(0, "#04080c"); a.addColorStop(1, "#1c3038"); c.fillStyle = a; c.fill(); }
    for (const x of [0.335, 0.665]) { c.fillStyle = "#93aaae"; c.fillRect(x * w - m * 0.026, h * 0.2, m * 0.052, h * 0.66); c.fillStyle = "#c8a85c"; c.fillRect(x * w - m * 0.042, h * 0.18, m * 0.084, h * 0.025); c.fillStyle = "#e8e0cc"; c.fillRect(x * w - m * 0.012, h * 0.36, m * 0.024, h * 0.05); isik(c, x * w, h * 0.34, m * 0.4, 0.55); oval(c, "#ffe6a0", x * w, h * 0.34, m * 0.011, m * 0.026); }
    for (let i = 0; i < 9; i++) { const X = (0.1 + 0.1 * i) * w, Y = h * (0.045 + 0.025 * (i % 2)); isik(c, X, Y, m * 0.09, 0.4, "170,220,255"); oval(c, "#d8f0ff", X, Y, m * 0.014); }
    c.fillStyle = "#20383f"; c.fillRect(0, h * 0.84, w, h * 0.16); isik(c, w * 0.5, h * 0.9, m * 0.5, 0.2, "160,210,220"); AR = { w, h, cv: cvs }; AR.w = b.mw; AR.h = b.mh; return cvs;
  }
  function ciz() {
    const b = boy(), { w, h, mw, mh } = b, m = Math.min(mw, mh), c = cv.getContext("2d"), q = cv.width / w, t = O.t; c.setTransform(q, 0, 0, q, 0, 0); const bg = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7); bg.addColorStop(0, "#2a4a50"); bg.addColorStop(1, "#060d11"); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    const e = Math.max(34, Math.min(w, h) * 0.13); for (let y = -1; y < h / e + 1; y++) for (let x = -1; x < w / e + 1; x++) { c.strokeStyle = "rgba(190,226,226,.09)"; c.lineWidth = 1.2; c.beginPath(); const X = x * e + (y % 2 ? e / 2 : 0), Y = y * e; c.moveTo(X, Y - e * 0.48); c.lineTo(X + e * 0.48, Y); c.lineTo(X, Y + e * 0.48); c.lineTo(X - e * 0.48, Y); c.closePath(); c.stroke(); }
    c.save(); if (O.sars && !az) c.translate(Math.sin(t * 90) * O.sars * 8, Math.cos(t * 77) * O.sars * 6); c.translate(b.x, b.y);
    const f = m * 0.045; c.shadowColor = "rgba(0,0,0,.8)"; c.shadowBlur = 26; c.fillStyle = "#6a4416"; c.beginPath(); c.roundRect(-f * 1.4, -f * 1.4, mw + f * 2.8, mh + f * 2.8, m * 0.09); c.fill(); c.shadowBlur = 0; c.fillStyle = "#d8a848"; c.beginPath(); c.roundRect(-f * 1.15, -f * 1.15, mw + f * 2.3, mh + f * 2.3, m * 0.08); c.fill(); c.fillStyle = "#7a5018"; c.beginPath(); c.roundRect(-f * 0.4, -f * 0.4, mw + f * 0.8, mh + f * 0.8, m * 0.065); c.fill(); for (let i = 0; i <= 14; i++) for (const y of [-f * 0.78, mh + f * 0.78]) oval(c, i % 2 ? "#fff0b8" : "#8a1a24", m * 0.05 + (mw - m * 0.1) * i / 14, y, f * 0.2); for (let i = 0; i <= 10; i++) for (const x of [-f * 0.78, mw + f * 0.78]) oval(c, i % 2 ? "#8a1a24" : "#fff0b8", x, m * 0.05 + (mh - m * 0.1) * i / 10, f * 0.2);
    c.beginPath(); c.roundRect(0, 0, mw, mh, m * 0.055); c.clip(); c.drawImage(arka(b), 0, 0, mw, mh);
    const G = O.G; if (G) { const u = G.kac ? 1 : k01(G.u || 0), ka = G.kac ? 1 - k01((t - G.kac - 0.35) / 0.6) : 1, s = m * lerp(0.34, 0.72, u * u); c.globalAlpha = ka; maskeli(c, G.x * mw + (G.kac ? (G.x < 0.5 ? -1 : 1) * (1 - ka) * mw * 0.3 : 0), G.y * mh + s * 0.75, s, t, 0.5 + u * 0.5); c.globalAlpha = 1; }
    const dn = O.evre === "don" || n === 2 && O.evre === "bitti"; if (dn) { const u = k01((t - O.td - 0.5) / 0.9), kc = O.evre === "bitti" ? k01((t - O.tb) / 0.6) : 0; c.globalAlpha = u * (1 - kc); if (kc < 1) maskeli(c, mw * (0.66 + kc * 0.2), mh * 0.98, m * 0.98, t, 1 - kc); c.globalAlpha = 1; if (kc > 0) { const z = m * 0.98; c.save(); c.translate(mw * lerp(0.66, 0.6, kc), lerp(mh * 0.98 - z * 0.73, mh * 0.52, kc)); c.rotate(kc * 0.35); c.beginPath(); c.ellipse(0, 0, z * 0.142, z * 0.205, 0, 0, TAU); c.clip(); maskeli(c, 0, z * 0.73, z, 0, 0); c.restore(); } }
    const ss = m * 0.78; drawTalker(c, mw * (dn ? 0.36 : 0.5), mh * 1.06, ss, "sen", { t, seed: 9, talk: 0, dir: dn ? 1 : -1, expr: O.G && !O.G.kac || dn || t - O.atl < 2 ? "saskin" : "supheli", exprT: 9 });
    // harfler: buğunun altında kan kırmızı
    const HB = m * 0.17; c.textAlign = "center"; c.textBaseline = "middle"; for (const l of O.L) { if (l.ok) continue; c.save(); c.translate(l.x * mw, l.y * mh); c.rotate(l.q); c.font = `700 ${HB}px "Cormorant Garamond",Georgia,serif`; isik(c, 0, 0, HB * 0.9, 0.35, "255,40,40"); c.fillStyle = "#e0202c"; c.fillText(l.h, 0, 0); c.fillRect(-HB * 0.1, HB * 0.3, HB * 0.035, HB * (0.2 + 0.1 * Math.sin(l.i))); c.fillRect(HB * 0.13, HB * 0.3, HB * 0.03, HB * 0.14); c.restore(); }
    bugu(); c.drawImage(BU, 0, 0, mw, mh); if (G && !G.kac) elIzi(c, G.x * mw, G.y * mh, m * 0.24, k01((t - G.t) / 0.5) * (1 - k01(G.s || 0) * 0.8));
    for (let i = 0; i < 9; i++) { const u = (t * (0.05 + has(i) * 0.05) + has(i + 3)) % 1.2, X = has(i * 7) * mw, Y = u * mh; c.strokeStyle = "rgba(220,240,244,.35)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(X, Math.max(0, Y - mh * 0.12)); c.lineTo(X, Y); c.stroke(); oval(c, "rgba(240,250,252,.75)", X, Y, 2.2, 3.4); }
    if (O.G && !G.kac && t - (O.vur || -9) < 0.3) { const a = (1 - (t - O.vur) / 0.3) * 0.4 * k01(O.G.u); const v = c.createRadialGradient(mw / 2, mh / 2, m * 0.3, mw / 2, mh / 2, Math.max(mw, mh) * 0.7); v.addColorStop(0, "rgba(160,0,10,0)"); v.addColorStop(1, `rgba(180,0,14,${a})`); c.fillStyle = v; c.fillRect(0, 0, mw, mh); }
    const at = t - O.atl; if (at < 0.75 && O.evre === "oyna") { c.fillStyle = `rgba(4,2,6,${0.85 * (1 - k01((at - 0.4) / 0.35))})`; c.fillRect(0, 0, mw, mh); c.globalAlpha = 1 - k01((at - 0.45) / 0.3); const s = m * lerp(1.0, 1.7, k01(at / 0.22)); maskeli(c, mw / 2, mh * 0.46 + s * 0.74, s, t, 1); c.globalAlpha = 1; }
    if (O.evre === "don" && t > O.halka) { const u = (t - O.halka) / 1.5, X = mw * 0.66, Y = mh * 0.98 - m * 0.73, ii = u > 0.62 && u < 1.04; c.lineWidth = m * 0.02; c.strokeStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.arc(X, Y, m * 0.17, 0, TAU); c.stroke(); c.strokeStyle = ii ? "#8affa0" : "#ff5a40"; c.lineWidth = m * 0.03; c.beginPath(); c.arc(X, Y, m * lerp(0.6, 0.16, Math.min(1, u)), 0, TAU); c.stroke(); }
    c.restore();
    // sözcük yuvaları: aynanın alt kenarında
    const ks = Math.min(m * 0.125, mw * 0.8 / harf.length), y0 = b.y + mh - ks * 0.95; for (const l of O.L) { const X = b.x + mw / 2 + (l.i - (harf.length - 1) / 2) * ks * 1.12, u = l.ok ? k01((t - l.ok) / 0.6) : 0, z = 1 - Math.pow(1 - u, 3); c.fillStyle = "rgba(10,18,24,.78)"; c.beginPath(); c.roundRect(X - ks / 2, y0 - ks / 2, ks, ks, ks * 0.16); c.fill(); c.strokeStyle = l.ok ? "#ffd76a" : "rgba(216,168,72,.55)"; c.lineWidth = 1.6; c.stroke(); if (l.ok) { const x = lerp(b.x + l.x * mw, X, z), y = lerp(b.y + l.y * mh, y0, z) - Math.sin(u * Math.PI) * 20, s = lerp(HB, ks * 0.86, z); isik(c, x, y, s, 0.5, "255,60,50"); c.font = `700 ${s}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ff6a5a"; c.fillText(l.h, x, y + s * 0.04); } }
    for (let i = 0; i < 7; i++) { const u = (t * 0.06 + i / 7) % 1; isik(c, (has(i) * 1.2 - 0.1) * w + Math.sin(t * 0.4 + i) * 20, h * (1.1 - u * 1.2), Math.min(w, h) * 0.34, 0.1 * Math.sin(u * Math.PI), "214,234,238"); }
    if (O.evre === "oyna" && t < 6 && !O.L.some(l => l.ok) && !O.el) { const u = (t * 0.6) % 1, X = b.x + mw * (0.3 + 0.4 * u), Y = b.y + mh * (0.42 + Math.sin(u * TAU * 2) * 0.06); c.globalAlpha = Math.sin(u * Math.PI); oval(c, "rgba(255,240,200,.35)", X, Y, 22); oval(c, "#fff0c4", X, Y, 9); c.globalAlpha = 1; }
  }
  let on = performance.now(); const dong = z => { if (cur !== me) return; me.raf = requestAnimationFrame(dong); let dt = Math.min(0.1, Math.max(0, (z - on) / 1000)); on = z; adim(dt); if (cur !== me) return; const q = Math.min(1.75, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } ciz(); };
  // --- el
  const yer = e => { const b = boy(); return [(e.clientX - b.x) / b.mw, (e.clientY - b.y) / b.mh]; };
  kok.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; e.preventDefault(); if (O.evre === "don") return don(); if (O.evre !== "oyna") return; try { kok.setPointerCapture(e.pointerId); } catch (_) { /* sentetik dokunuş */ } const [x, y] = yer(e); O.el = [x, y]; sil(x, y); });
  kok.addEventListener("pointermove", e => { if (!O.el || O.evre !== "oyna") return; const [x, y] = yer(e), [a, b] = O.el; if (Math.hypot(x - a, y - b) < 0.012) return; sil(x, y, a, b); O.el = [x, y]; });
  for (const q of ["pointerup", "pointercancel"]) kok.addEventListener(q, () => { O.el = null; }); kok.addEventListener("contextmenu", e => e.preventDefault());
  O.kl = [0.5, 0.4]; me.kd = e => { const y = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.07], ArrowDown: [0, 0.07] }[e.key], bos = e.key === " " || e.key === "Enter"; if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); const b = kok.querySelector(".ay-a button"); return b ? b.click() : kok.querySelector(".ay-k") && kapa(); } if (O.evre === "bitti" || !y && !bos || bos && e.target.closest && e.target.closest("button")) return; e.preventDefault(); e.stopImmediatePropagation(); if (O.evre === "don") return bos ? don() : undefined; if (y) { const [a, b] = O.kl; O.kl = [clamp(a + y[0], 0, 1), clamp(b + y[1], 0, 0.9)]; sil(O.kl[0], O.kl[1], a, b); } }; addEventListener("keydown", me.kd, true);
  kok.focus(); window.__ay = { O, boy }; me.raf = requestAnimationFrame(dong); sound("pour"); return new Promise(r => { ver = r; });
}

// ---- hikâye
async function kat() {
  const k0 = K() || { n: 0, son: -1 }, n = k0.n, r = await aynaAc(n); if (!r) return null; const k = S.w.ayna ||= k0;
  k.n = n + 1; k.son = dayIndex(); addCounter("ayna"); growTrait("gozlem", 1.2); growTrait("cesaret", 0.9); if (r.hata) addFatigue(0, Math.min(8, r.hata * 2)); let s;
  if (n === 0) { earn(12, _t("Buğulu ayna")); journal(_t("Hamamda aynanın buharında bir söz okudum: ARKANDA. Döndüğümde kimse yoktu."), "olay", ["sir"]); s = _t("Döndün: kimse yok. Ama mermerde sana doğru gelen ıslak ayak izleri var.\n\nİzler tam arkanda bitiyor."); }
  else if (n === 1) { earn(16, _t("Buğulu ayna")); journal(_t("Ayna bu kez KÜLHAN yazdı. Maskeli gölge ocağın kapısından kayboldu."), "gozlem", ["sir"]); s = _t("Külhanın kapısı aralık, içerisi kor gibi. Eşikte beyaz bir maske izi: is ve su.\n\nBiri seni bir şeye götürmek istiyor. Ya da bir tuzağa."); }
  else s = await sonu(k);
  save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("ayna_bitti"); earn(30, _t("Buğulu ayna")); growTrait("gozlem", 1.5); journal(_t("Maskeli, külhanın dilsiz çocuğu Yunus'muş. Beni kovalamıyor, uyarıyormuş: kurnanın suyuna zehir katılmış."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "ayna_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Maskenin altındaki çocuk"), text: _t("Külhanın dilsiz çocuğu Yunus. Yüzü yanık diye maske takıyor. Üç gündür seni kovalamıyor, uyarıyormuş: kurnanın suyunda zehir var."), art: sonArt, buttons: [
    { text: _t("Onu yanına al"), main: true, fn: () => { growTrait("sosyal", 2.5); ver(_t("Yunus elini tuttu, bırakmadı. O geceden sonra sarayın bütün gizli kapılarını bilen bir dostun var.")); } },
    { text: _t("Zehri koyanı sor"), fn: () => { growTrait("siyasi", 2.5); ver(_t("Yunus isle duvara bir yüzük çizdi: taşı siyah.\n\nBu yüzüğü sofrada gördüğünü hatırlıyorsun. Ama kimin elinde?")); } },
    { text: _t("Zehirli suyu kendin dök"), fn: () => { growTrait("cesaret", 2.5); ver(_t("Kurnayı devirdin. Su mermerde köpürdü, taş karardı.\n\nKapının ardında biri hızla uzaklaştı.")); } },
  ] }));
}
const YUNUS = { full: true, skin: "#c98e68", robe: "#5a4634", trim: "#8a6a3a", inner: "#b8a888", hat: "takke", cap: "#4a3a30", age: 12, hair: "#1e1410" };
function hamamArt(c, w, h) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0c1c24"); g.addColorStop(1, "#2c4a52"); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const x of [0.12, 0.5, 0.88]) { kemer(c, x * w, h * 0.06, h * 1.1, h * 0.3); c.fillStyle = "#5f7a80"; c.fill(); kemer(c, x * w, h * 0.13, h * 1.1, h * 0.24); c.fillStyle = "#081218"; c.fill(); } }
function sonArt(c, w, h, t) { hamamArt(c, w, h); isik(c, w * 0.7, h * 0.5, h * 0.9, 0.5, "255,150,70"); drawTalker(c, w * 0.7, h * 1.08, h, "sen", { look: YUNUS, expr: "endiseli", exprT: 9, t, seed: 5, talk: 0, dir: -1 }); drawTalker(c, w * 0.26, h * 1.08, h, "sen", { expr: "saskin", exprT: 9, t, seed: 2, talk: 0, dir: 1 }); c.save(); c.beginPath(); c.rect(w * 0.4, h * 0.5, w * 0.2, h * 0.5); c.clip(); c.translate(w * 0.485, h * 1.32); c.rotate(0.2); maskeli(c, 0, 0, h * 0.7, 0, 0); c.restore(); }
function cagriArt(c, w, h, t) { hamamArt(c, w, h); const u = 0.5 + 0.5 * Math.sin(t * 0.8); c.globalAlpha = 0.4 + 0.6 * u; maskeli(c, w * 0.5, h * 0.98, h * 0.8, t, u); c.globalAlpha = 1; c.fillStyle = `rgba(170,192,200,${0.42 - 0.2 * u})`; c.fillRect(0, 0, w, h); elIzi(c, w * 0.76, h * 0.46, h * 0.42, 0.9); for (let i = 0; i < 5; i++) isik(c, w * (0.1 + 0.2 * i) + Math.sin(t * 0.5 + i) * 14, h * 0.86, h * 0.5, 0.3, "214,234,238"); }
async function oyna(sc) { const s = await kat(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Buğulu ayna"), minutes: 25, kind: "zihinsel", mental: 2, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "hamam" && R.ayna) { R.ayna = 0; if (aynaVar()) setTimeout(() => R.scene && !aynaOn() && oyna(sc), 350); } return null; });
sceneExtras.push((sc, yer) => yer !== "hamam" || !aynaVar() ? null : { text: "★ " + (K() && K().n ? _t("Buğulu aynaya yine bak") : _t("Buğulanan aynayı sil")), fn: () => oyna(sc) });
let soylendi = -1;
minuteListeners.push(m => {   // akşamüstü bir kez haber verir
  if (m > 1130 || !aynaVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "ayna", kind: "call", kicker: _t("Hamam"), title: [_t("Hamamdaki aynada bir el izi belirdi. İçeriden."), _t("Ayna yine buğulandı. Biri yazı yazıyor"), _t("Hamamda ışıklar söndü. Ayna parlıyor")][n], art: cagriArt, buttons: [{ text: _t("Hamama git"), main: true, fn: () => { R.ayna = 1; hooks.goPlace && hooks.goPlace("hamam"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
