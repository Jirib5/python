// Yürüyen Zırhlar (1.99): gece silah salonunda fenerin ışığını parmağınla gezdirirsin. Karanlıkta kalan zırh yürür, ışık değen zırh donar ve yerine döner.
// Duvardaki meşaleleri ışığı üstünde tutarak yakarsın. Üç gece; sonuncusunda nefes alan zırhı bulup miğferini çıkarırsın.
// Kayıt: S.w.zirh = { n: biten gece, son: gün, bitti }
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, addFatigue, cagriDinle } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen, sahneBos } from "./callout.js";
import { sound, sfx } from "./audio.js";
import { cal } from "./seslendir.js";
import { drawTalker } from "./talker.js";
import { alevGur } from "./mimari.js";
import { sirikFener } from "./demirbaykus.js";
import { zirhCiz, migferCiz, yakalik, salonDur, mesaleKol, salonArt, salonSon } from "./zirhart.js";
import { clamp } from "./util.js";
import { k01, azHareket } from "./canli.js";
import { kuyuVar } from "./kuyu.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k;
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const isik = (c, x, y, r, a, k = "255,190,96") => { if (!(r > 0) || a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

const K = () => S && S.w.zirh, ZN = [4, 5, 5], MN = [3, 4, 4], HIZ = [0.12, 0.13, 0.15];
export function zirhVar() { if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 7 || S.w.chapter >= 3) return false; const m = mod(); if (m < 1200 || m > 1395) return false; if (kuyuVar() && dayIndex() % 2 === 0) return false; const k = K(); return !k || k.bitti == null && k.son !== dayIndex(); }
let cur = null;
export const zirhOn = () => !!cur;
export function zirhKapat() { if (!cur) return; const m = cur; cur = null; cancelAnimationFrame(m.raf); removeEventListener("keydown", m.kd, true); m.kok.remove(); }

const SON = [() => _t("Bütün meşaleler yandı. Ama kaidelerden biri boş."), () => _t("Boş kaidede kesik bir ip var."), () => _t("Miğferin altından bir çocuk çıktı!")];
const CSS = `#zr{position:fixed;inset:0;z-index:2147480440;background:#06040a;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden;outline:none}#zr canvas{position:absolute;inset:0;width:100%;height:100%;cursor:none}#zr .zr-y{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom));margin:0;text-align:center;font:600 19px/1.35 var(--serif);color:#fff0cc;text-shadow:0 1px 8px #000,0 0 3px #000;pointer-events:none;padding:0 20px}#zr .zr-k{position:absolute;top:calc(10px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));width:44px;height:44px;border-radius:50%;border:1px solid rgba(232,194,122,.45);background:rgba(16,8,12,.65);color:#f0dcb0;font-size:17px;cursor:pointer}#zr .zr-a{position:absolute;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(88vw,440px);text-align:center;padding:16px 18px;border-radius:16px;background:rgba(26,8,14,.93);border:1px solid rgba(232,194,122,.5);color:#fff0cc;font:600 20px/1.35 var(--serif)}#zr .zr-a b{display:block;margin-bottom:12px}#zr .zr-a button{min-height:46px;min-width:150px;border-radius:12px;border:1px solid #e8c27a;background:linear-gradient(#a8303a,#7a1822);color:#fff4d8;font:700 18px var(--serif);cursor:pointer}#zr button:focus-visible{outline:2px solid #ffe08a;outline-offset:2px}`;

export function zirhAc(n) {
  zirhKapat(); const az = azHareket(), kok = document.createElement("div"), me = cur = { kok }; let ver; kok.id = "zr"; kok.tabIndex = -1; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Yürüyen zırhlar")); kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="zr-y" role="status"></p><button type="button" class="zr-k" aria-label="${_t("Sonra")}">✕</button>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), yz = kok.querySelector(".zr-y"), N = ZN[n], M = MN[n], can = Math.floor(Math.random() * N);
  const O = me.O = { n, can, t: 0, evre: "oyna", hata: 0, sars: 0, atl: -9, atk: 0, gt: 3.2, sn: -9, el: null, f: [0.5, 0.5], hf: [0.5, 0.45], Z: Array.from({ length: N }, (_, i) => ({ i, l: N > 1 ? i / (N - 1) * 2 - 1 : 0, z: 1, ad: 0, is: 0, yur: 0, don: -9 })), M: Array.from({ length: M }, (_, i) => ({ x: 0.5 + ((i + 0.5) / (N - 1) * 2 - 1) * 0.37, y: i % 2 ? 0.18 : 0.23, k: 0, yan: 0 })) };
  const soz = s => { if (yz.textContent !== s) yz.textContent = s; }; soz(_t("Işığı meşalenin üstünde tut"));
  const kon = z => { const w = kok.clientWidth, h = kok.clientHeight, m = Math.min(w, h), u = 1 - z.z, q = u * u, s = lerp(m * 0.46, Math.min(h * 1.5, w * 2.1), q), x = w / 2 + z.l * w * 0.37 * lerp(1, 0.25, u); return { x, y: lerp(h * 0.73, h * 1.42, q), s }; };
  const isR = () => Math.min(kok.clientWidth, kok.clientHeight) * 0.2;
  const isikta = z => { const p = kon(z), w = kok.clientWidth, h = kok.clientHeight, fx = O.f[0] * w, fy = O.f[1] * h, r = isR(); return O.sn < O.t && Math.abs(fx - p.x) < r * 0.75 + p.s * 0.15 && fy > p.y - p.s * 1.05 - r * 0.45 && fy < p.y + r * 0.3; };
  const uyan = () => { const q = O.Z.filter(z => !z.yur && O.t - z.don > 2); if (q.length) { const z = q[Math.floor(Math.random() * q.length)]; z.yur = 1; sound("gicirti"); if (!O.ilk) { O.ilk = 1; soz(_t("Biri yürüyor! Işığı ona çevir")); } } };
  function geri(z) { z.yur = 0; z.is = 0; z.don = O.t; z.dz = z.z; sound("clang"); titre(20); if (O.evre === "oyna" && O.ilk < 2) { O.ilk = 2; soz(_t("Dondu! Meşalelere dön")); } }
  function vur(z) { O.atl = O.t; O.atk = z.i; O.hata++; O.sars = 1; sound("hit"); sound("clang"); titre(140); for (const q of O.Z) { q.z = 1; q.yur = 0; q.is = 0; q.don = O.t; q.dz = 1; } O.gt = O.t + 3; const f = O.evre === "oyna" && O.M.filter(m => m.yan).pop(); if (f) { f.yan = 0; f.k = 0; } soz(f ? _t("Kılıcın rüzgârı bir meşaleyi söndürdü!") : O.evre === "ara" ? _t("Yanlış zırh! Nefes alanı ara") : _t("Yakaladı! Işığı karanlıkta kalana tut")); }
  function yak(m) { m.yan = O.t || 0.01; sound("ates"); titre(16); if (!O.M.every(q => q.yan)) return; if (n === 2) { O.evre = "ara"; O.ta = O.t; O.gt = O.t + 5; for (const q of O.Z) { if (q.z < 1) q.dz = q.z; q.yur = 0; q.z = 1; q.don = O.t; } setTimeout(() => { if (cur !== me) return; for (const q of O.M) { q.yan = 0; q.k = 0; } sound("yel"); soz(_t("Biri nefes alıyor. Bul ve miğferine dokun")); O.fis = O.t + 0.8; }, 1500); } else bitir(); }
  function bitir() { O.evre = "bitti"; O.tb = O.t; for (const q of O.Z) { if (q.z < 1) q.dz = q.z; q.yur = 0; q.z = 1; q.don = O.t; } soz(""); kok.querySelector(".zr-k").remove(); sfx("altin"); setTimeout(() => { if (cur !== me) return; const a = document.createElement("div"); a.className = "zr-a"; a.innerHTML = `<b>${SON[n]()}</b><button type="button">${_t("Devam")}</button>`; kok.appendChild(a); const d = a.querySelector("button"); d.onclick = () => { zirhKapat(); ver({ ok: true, hata: O.hata }); }; d.focus({ preventScroll: true }); }, az ? 900 : 2400); }
  function sec(x, y) { if (O.evre !== "ara" || O.t < O.ta + 1.6 || O.t - O.atl < 0.9) return; const z = O.Z.find(z => { const p = kon(z); return Math.abs(x - p.x) < p.s * 0.2 && y > p.y - p.s * 1.12 && y < p.y; }); if (!z) return; if (z.i === can) { O.f = [kon(z).x / kok.clientWidth, (kon(z).y - kon(z).s * 0.8) / kok.clientHeight]; O.hf = [...O.f]; for (const q of O.M) q.yan = O.t; sound("clang"); bitir(); } else vur(z); }
  const kapa = () => { zirhKapat(); ver(null); }; kok.querySelector(".zr-k").onclick = kapa;
  function adim(dt) {
    O.t += dt; O.sars = Math.max(0, O.sars - dt * 2.2); const w = kok.clientWidth, h = kok.clientHeight, k = 1 - Math.exp(-dt * 13); O.f[0] = lerp(O.f[0], O.hf[0], k); O.f[1] = lerp(O.f[1], O.hf[1], k); if (O.evre === "bitti") return; if (O.t - O.atl < 0.9) return;
    if (n && O.evre === "oyna" && O.t > (O.sg || (O.sg = 9))) { O.sg = O.t + 8 + Math.random() * 5; O.sn = O.t + (az ? 0.4 : 0.9); sound("yel"); }
    if (O.evre === "oyna") for (const m of O.M) { if (m.yan) continue; const on = O.sn < O.t && Math.hypot(O.f[0] * w - m.x * w, O.f[1] * h - m.y * h) < isR() * 0.62; m.k = clamp(m.k + (on ? dt / 1.5 : -dt * 0.18), 0, 1); if (on && O.t - (m.s || 0) > 0.42) { m.s = O.t; sound("tik"); } if (m.k >= 1) yak(m); }
    if (O.evre === "ara" && O.fis && O.t > O.fis) { O.fis = O.t + 2.4; cal("nefes", { yan: O.Z[can].l * 0.95, v: 0.8 }); }
    if (O.evre === "ara" && O.t < O.ta + 1.6) return; if (O.t > O.gt && O.Z.filter(z => z.yur).length < (n ? 2 : 1)) { O.gt = O.t + (n ? 3.6 : 4.2) + Math.random() * 2; uyan(); }
    for (const z of O.Z) { if (!z.yur) continue; if (isikta(z)) { z.is += dt; z.dn = 1; if (z.is > 0.7) geri(z); } else { z.dn = 0; z.is = Math.max(0, z.is - dt * 0.5); z.z -= dt * HIZ[n] * (az ? 0.75 : 1); const a = z.ad; z.ad += dt * 0.85; if (Math.floor(a * 2) !== Math.floor(z.ad * 2)) sound(z.z < 0.55 ? "clang" : "step"); if (z.z <= 0.04) return vur(z); } }
    const yk = O.Z.reduce((s, z) => z.yur ? Math.min(s, z.z) : s, 1); if (yk < 0.7) { O.kv = (O.kv || 0) + dt * lerp(3, 1.1, yk / 0.7); if (O.kv >= 1) { O.kv = 0; O.vr = O.t; O.vy = 1 - yk; sound("kalp"); } }
  }
  // --- çizim
  let AR = null, KR = null;
  function arka(w, h) {
    if (AR && AR.w === w && AR.h === h) return AR.cv; const q = Math.min(1.75, devicePixelRatio || 1), b = document.createElement("canvas"); b.width = w * q; b.height = h * q; const c = b.getContext("2d"), m = Math.min(w, h), r = Math.min(m * 0.17, w * 0.3 / N * 1.05), ust = h * 0.73 - m * 0.56; c.scale(q, q);
    salonDur(c, w, h, { X: Array.from({ length: N }, (_, i) => w / 2 + (i / (N - 1) * 2 - 1) * w * 0.37), r, ust, y0: h * 0.62, yk: h * 0.735, rk: Math.min(m * 0.12, w * 0.32 / N), m, kat2: Math.max(0, Math.floor((ust - m * 0.12) / (m * 0.3))) }); AR = { w, h, cv: b }; return b;
  }
  function ciz() {
    const w = kok.clientWidth, h = kok.clientHeight, m = Math.min(w, h), c = cv.getContext("2d"), q = cv.width / w, t = O.t, fx = O.f[0] * w, fy = O.f[1] * h, r = isR(), sn = O.sn > t; c.setTransform(q, 0, 0, q, 0, 0); c.fillStyle = "#06040a"; c.fillRect(0, 0, w, h); c.save();
    if (n === 2 && O.evre === "bitti") { const u = az ? 1 : k01((t - O.tb) / 1.1), v = u * u * (3 - 2 * u), p = kon(O.Z[can]), z = 1 + v * 1.5, X = clamp(p.x, w / 2 / z, w - w / 2 / z), Y = clamp(p.y - p.s * 0.78, h / 2 / z, h - h / 2 / z); c.translate(w / 2, h / 2); c.scale(z, z); c.translate(-lerp(w / 2, X, v), -lerp(h / 2, Y, v)); }
    c.save(); if (O.sars && !az) c.translate(Math.sin(t * 88) * O.sars * 9, Math.cos(t * 71) * O.sars * 7); c.drawImage(arka(w, h), 0, 0, w, h);
    const bos = n < 2 && O.evre === "bitti" ? k01((t - O.tb - 0.4) / 0.6) : 0;
    for (const a of O.M) { const x = a.x * w, y = a.y * h, z = m * 0.05; mesaleKol(c, x, y, z); }
    const sr = [...O.Z].sort((a, b) => b.z - a.z), dz = z => { const u = k01((t - z.don) / 0.5); return z.yur ? z.z : z.dz != null && u < 1 ? lerp(z.dz, 1, u) : z.z; }; const poz = z => kon({ l: z.l, z: dz(z) });
    for (const z of sr) { const p = poz(z), icte = z.i === can && O.evre === "ara", kes = O.evre === "bitti" && n === 2 && z.i === can ? k01((t - O.tb) / 0.7) : 0; if (bos && z.i === can) c.globalAlpha = 1 - bos; zirhCiz(c, p.x + (z.yur && z.dn && !az ? Math.sin(t * 60) * 1.6 : 0), p.y, p.s, t, { i: z.i, adim: z.yur ? z.ad : 0, nefes: icte, kalk: z.yur ? k01((0.5 - z.z) / 0.35) : 0, bas: kes ? 0 : 1, goz: icte ? 0.25 : 0, goz2: icte ? "255,240,210" : 0 }); c.globalAlpha = 1;
      if (kes) { c.save(); c.beginPath(); c.rect(p.x - p.s * 0.2, p.y - p.s * 1.2, p.s * 0.4, p.s * 0.43); c.clip(); drawTalker(c, p.x, p.y - p.s * 0.58, p.s * 0.46, "sen", { look: ILYAS, expr: "saskin", exprT: 9, t, seed: 4, talk: 0, dir: 1 }); c.restore(); yakalik(c, p.x, p.y, p.s); migferCiz(c, p.x + kes * p.s * 0.22, p.y - p.s * lerp(0.86, 1.1, kes), p.s, z.i, t, kes * 0.7); }
      if (icte && !az) for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; isik(c, p.x + u * p.s * 0.16, p.y - p.s * (0.82 + u * 0.06), p.s * (0.03 + u * 0.07), 0.55 * (1 - u), "225,238,250"); } }
    c.restore();
    // karanlık: fener ve meşaleler deler
    const kw = Math.ceil(w / 2), kh = Math.ceil(h / 2); if (!KR || KR.width !== kw || KR.height !== kh) { KR = document.createElement("canvas"); KR.width = kw; KR.height = kh; } const d = KR.getContext("2d"), son = O.evre === "bitti" ? k01((t - O.tb) / 1.2) : 0; d.globalCompositeOperation = "source-over"; d.clearRect(0, 0, kw, kh); d.fillStyle = `rgba(6,4,14,${0.95 - son * 0.5})`; d.fillRect(0, 0, kw, kh); d.globalCompositeOperation = "destination-out"; const del = (x, y, R0, a) => { const g = d.createRadialGradient(x / 2, y / 2, 0, x / 2, y / 2, R0 / 2); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.62, `rgba(0,0,0,${a * 0.88})`); g.addColorStop(1, "rgba(0,0,0,0)"); d.fillStyle = g; d.fillRect(0, 0, kw, kh); }; const tit = az ? 1 : 1 + Math.sin(t * 13) * 0.02 + Math.sin(t * 7.3) * 0.02; if (!sn) del(fx, fy, r * 1.5 * tit, 1); for (const a of O.M) if (a.yan) del(a.x * w, a.y * h, m * 0.42 * tit * k01((t - a.yan) / 0.5), 0.62); c.drawImage(KR, 0, 0, w, h);
    if (!sn) { isik(c, fx, fy, r * 1.5, 0.2); }
    for (const a of O.M) { const x = a.x * w, y = a.y * h, z = m * 0.05; if (a.yan) { const on = O.Z.some(q => { const p = poz(q); return q.z < 0.9 && Math.abs(x - p.x) < p.s * 0.13 && y > p.y - p.s * 1.1; }); isik(c, x, y - z, m * 0.24, 0.4); if (!on) alevGur(c, x, y + z * 0.2, z * 0.95, z * 4.1, t + a.x * 9, { n: 5, kalin: 1.25 }); } else if (O.evre === "oyna") { oval(c, "rgba(255,190,110,.35)", x, y + z * 0.2, z * 0.4); c.lineWidth = z * 0.2; c.strokeStyle = "rgba(255,220,160,.28)"; c.beginPath(); c.arc(x, y + z * 0.3, z * 1.5, 0, TAU); c.stroke(); if (a.k > 0) { c.strokeStyle = "#ffcf5a"; c.lineWidth = z * 0.32; c.beginPath(); c.arc(x, y + z * 0.3, z * 1.5, -Math.PI / 2, -Math.PI / 2 + a.k * TAU); c.stroke(); if (!az) alevGur(c, x, y + z * 0.2, z * 0.8, z * (0.6 + 2.2 * a.k), t * 1.4, { n: 4, kalin: 1.2 }); } } }
    // nefes alanın buğusu karanlıkta da hafifçe seçilir
    if (O.evre === "ara" && O.fis) { const p = kon(O.Z[can]), u = 1 - k01((O.fis - t) / 2.4); if (u < 0.6) for (let i = 0; i < 3; i++) isik(c, p.x + p.s * (0.05 + u * 0.2 + i * 0.03), p.y - p.s * (0.83 + u * 0.1 + i * 0.012), p.s * (0.05 + u * 0.12), 0.4 * Math.sin(u / 0.6 * Math.PI), "215,230,245"); }
    // yürüyenin gözleri karanlıkta da görünür
    for (const z of O.Z) if (z.yur) { const p = poz(z), Y = p.y - p.s * 0.856, a = 0.55 + 0.45 * k01((1 - z.z) * 2.2); for (const e of [-1, 1]) { isik(c, p.x + e * p.s * 0.026, Y, p.s * 0.075, a, z.dn ? "255,230,120" : "255,44,28"); oval(c, z.dn ? "#fff2b0" : "#ff8a70", p.x + e * p.s * 0.026, Y, p.s * 0.011, p.s * 0.009); } if (z.is > 0) { c.strokeStyle = "#ffe9a0"; c.lineWidth = 4; c.beginPath(); c.arc(p.x, Y, p.s * 0.13, -Math.PI / 2, -Math.PI / 2 + k01(z.is / 0.7) * TAU); c.stroke(); } }
    if (t - (O.vr || -9) < 0.35) { const a = (1 - (t - O.vr) / 0.35) * 0.5 * (O.vy || 0), v = c.createRadialGradient(w / 2, h / 2, m * 0.3, w / 2, h / 2, Math.max(w, h) * 0.65); v.addColorStop(0, "rgba(160,0,10,0)"); v.addColorStop(1, `rgba(190,0,14,${a})`); c.fillStyle = v; c.fillRect(0, 0, w, h); }
    c.restore();
    // fenerin kendisi
    if (O.evre !== "bitti") { const S = m / 390 * 1.05; sirikFener(c, fx, Math.min(h - 40 * S, fy + r * 0.72), S, t, h, sn ? 0 : 1, Math.min(w - 24, w / 2 + 175)); }
    const at = t - O.atl; if (at < 0.9 && O.evre !== "bitti") { c.fillStyle = `rgba(4,2,6,${0.88 * (1 - k01((at - 0.55) / 0.35))})`; c.fillRect(0, 0, w, h); c.globalAlpha = 1 - k01((at - 0.6) / 0.3); const s = Math.min(h * 2.3, w * 2.6) * lerp(0.7, 1.15, k01(at / 0.2)); isik(c, w / 2, h / 2, m * 0.9, 0.5, "255,40,20"); zirhCiz(c, w / 2, h * 0.52 + s * 0.84, s, t, { i: O.atk, goz: 1, kalk: 1, egik: Math.sin(t * 30) * 0.03 }); c.globalAlpha = 1; }
    if (O.evre === "oyna" && t < 7 && !O.el && !O.M.some(a => a.yan)) { const a = O.M[0], u = (t * 0.45) % 1, k = k01(u * 1.6), X = lerp(w * 0.5, a.x * w, k), Y = lerp(h * 0.6, a.y * h, k); c.globalAlpha = Math.sin(u * Math.PI); oval(c, "rgba(255,240,200,.35)", X, Y, 22); oval(c, "#fff0c4", X, Y, 9); c.globalAlpha = 1; }
  }
  let on = performance.now(); const dong = z => { if (cur !== me) return; me.raf = requestAnimationFrame(dong); const dt = Math.min(0.1, Math.max(0, (z - on) / 1000)); on = z; adim(dt); if (cur !== me) return; const q = Math.min(1.75, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } ciz(); };
  // parmak ışığın altında kalmasın: dokunuşta ışık biraz yukarıda durur
  const git = e => { const w = kok.clientWidth, h = kok.clientHeight; O.hf = [clamp(e.clientX / w, 0, 1), clamp((e.clientY - (e.pointerType === "touch" ? isR() * 0.35 : 0)) / h, 0, 1)]; };
  kok.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; e.preventDefault(); try { kok.setPointerCapture(e.pointerId); } catch (_) { /* sentetik dokunuş */ } O.el = [e.clientX, e.clientY, O.t]; git(e); });
  kok.addEventListener("pointermove", e => { if (O.evre === "bitti" || e.pointerType !== "mouse" && !O.el) return; if (!O.el) O.el = O.el0 = 0; git(e); });
  kok.addEventListener("pointerup", e => { const b = O.el; O.el = null; if (b && O.t - b[2] < 0.45 && Math.hypot(e.clientX - b[0], e.clientY - b[1]) < 14) sec(e.clientX, e.clientY); }); kok.addEventListener("pointercancel", () => { O.el = null; }); kok.addEventListener("contextmenu", e => e.preventDefault());
  me.kd = e => { const y = { ArrowLeft: [-0.06, 0], ArrowRight: [0.06, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key], bos = e.key === " " || e.key === "Enter"; if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); const b = kok.querySelector(".zr-a button"); return b ? b.click() : kok.querySelector(".zr-k") && kapa(); } if (O.evre === "bitti" || !y && !bos || bos && e.target.closest && e.target.closest("button")) return; e.preventDefault(); e.stopImmediatePropagation(); if (y) O.hf = [clamp(O.hf[0] + y[0], 0, 1), clamp(O.hf[1] + y[1], 0, 1)]; else sec(O.hf[0] * kok.clientWidth, O.hf[1] * kok.clientHeight); }; addEventListener("keydown", me.kd, true);
  kok.focus(); window.__zr = { O, kon, sec }; me.raf = requestAnimationFrame(dong); sound("kapi"); return new Promise(r => { ver = r; });
}

// ---- hikâye
const ILYAS = { full: true, skin: "#d9a47c", robe: "#6a4a34", trim: "#a87838", inner: "#d8c8a4", hat: "takke", cap: "#c8b48a", age: 13, hair: "#3a2416", plume: null };
async function kat() {
  const k0 = K() || { n: 0, son: -1 }, n = k0.n, r = await zirhAc(n); if (!r) return null; const k = S.w.zirh ||= k0; let s;
  k.n = n + 1; k.son = dayIndex(); addCounter("zirh"); growTrait("cesaret", 1.2); growTrait("gozlem", 0.9); if (r.hata) addFatigue(0, Math.min(8, r.hata * 2));
  if (n === 0) { earn(12, _t("Yürüyen zırhlar")); journal(_t("Silah salonunda zırhlar yürüdü. Meşaleleri yakınca durdular, ama biri yerinde yoktu."), "olay", ["sir"]); s = _t("Işıkta hepsi sıradan demir. Ama kaidelerden birinin tozu yeni silinmiş.\n\nÜstünde küçük bir ayak izi var."); }
  else if (n === 1) { earn(16, _t("Yürüyen zırhlar")); journal(_t("Zırhların ayağına ip bağlanmış. Onları biri yürütüyor. Raftaki kılıçlardan üçü de eksik."), "gozlem", ["sir"]); s = _t("Zırhların ayağında ince ipler, tavanda makaralar. Biri onları kukla gibi oynatıyor.\n\nDuvardaki kılıçlardan üçü eksik. Kim kimi korkutuyor?"); }
  else s = await sonu(k);
  save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("zirh_bitti"); earn(30, _t("Yürüyen zırhlar")); growTrait("cesaret", 1.5); journal(_t("Zırhları cebeci çırağı İlyas yürütüyormuş. Geceleri kılıç kaçıranları korkutup salonu tek başına koruyormuş."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "zirh_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Zırhın içindeki çocuk"), text: _t("Cebeci çırağı İlyas. Geceleri biri kılıç kaçırıyormuş. Kimse ona inanmayınca zırhları iplerle yürütüp hırsızı korkutmuş."), art: sonArt, buttons: [
    { text: _t("Salonun bekçisi yap"), main: true, fn: () => { growTrait("sosyal", 2.5); ver(_t("İlyas sevinçten miğferi ters giydi. Artık salonun anahtarı onda, zırhlar da emrinde.")); } },
    { text: _t("Hırsızı sor"), fn: () => { growTrait("siyasi", 2.5); ver(_t("\"Yüzünü görmedim\" dedi. \"Ama eldivenini çıkarınca parmağında siyah taş parladı.\"")); } },
    { text: _t("İpleri sen de dene"), fn: () => { growTrait("zeka", 2.5); ver(_t("İpi çektin, koca zırh sana selam verdi. İkiniz de gülmekten yere oturdunuz.\n\nKapıdaki nöbetçi koşarak kaçtı.")); } },
  ] }));
}
const sonArt = (c, w, h, t) => salonSon(c, w, h, t, ILYAS), cagriArt = (c, w, h, t, n = K() ? Math.min(2, K().n) : 0) => salonArt(c, w, h, t, n);
async function oyna(sc) { const s = await kat(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Yürüyen zırhlar"), minutes: 25, kind: "zihinsel", mental: 2, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "avlu" && R.zirh) { R.zirh = 0; if (zirhVar()) sahneBos(sc, () => !zirhOn() && oyna(sc)); } return null; });
sceneExtras.push((sc, yer) => yer !== "avlu" || !zirhVar() ? null : { sir: ["zirh", K() && K().n], text: "★ " + (K() && K().n ? _t("Silah salonuna yine gir") : _t("Silah salonundaki sese bak")), fn: () => oyna(sc) });
let soylendi = -1;
cagriDinle(m => {   // gece bir kez haber verir
  if (m > 1370 || !zirhVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "zirh", kind: "call", kicker: _t("Silah salonu"), title: [_t("Silah salonundan demir sesi geliyor. İçeride kimse yok."), _t("Zırhlar yine yürüyor"), _t("Zırhlardan biri nefes alıyor")][n], art: cagriArt, buttons: [{ text: _t("Feneri al, git"), main: true, fn: () => { R.zirh = 1; hooks.goPlace && hooks.goPlace("avlu"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
