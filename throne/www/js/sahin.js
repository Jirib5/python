// Şahinin gözü (1.79): şahinin ardından uçulur. Parmağın nereye giderse şahin oraya süzülür; basılı tutunca kanat kapayıp dalar,
// halka yeşerince bırakınca pençe vurur. Kartal gölgesi düşerse yana kaç. Üç uçuş: alıştırma, av, sisin içindeki kuzgun.
// Sonrası serbest uçuş (günde bir). Kayıt: S.w.sahin = { n: uçuş, son: gün, bitti }
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { changeRel, growTrait, minuteListeners } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen } from "./callout.js";
import { sound, sfx } from "./audio.js";
import { drawTalker } from "./talker.js";
import { hayvan } from "./yaban.js";
import { castle, mosque } from "./zengin.js";
import { weatherOf } from "./calendar.js";
import { k01, azHareket, has, yumusak as yum } from "./canli.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const yol = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const egri = (c, r, L) => { c.fillStyle = r; c.beginPath(); const n = L.length, o = i => [(L[i % n][0] + L[(i + 1) % n][0]) / 2, (L[i % n][1] + L[(i + 1) % n][1]) / 2]; c.moveTo(...o(0)); for (let i = 1; i <= n; i++) c.quadraticCurveTo(...L[i % n], ...o(i)); c.fill(); };
const isik = (c, x, y, r, a, k = "255,236,190") => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

const UCUS = [
  { ad: () => _t("İlk uçuş"), av: ["keklik", "keklik"], sure: 75, kartal: 0, zig: 5, gok: ["#4a8ec4", "#a9d3e4", "#f4e2b4"], tarla: ["#c9b25c", "#8fa84e", "#7c9a48", "#d8c47a", "#a08a52", "#6f8f46"], sis: "244,226,180" },
  { ad: () => _t("Kartalın gölgesi"), av: ["ordek", "turna"], sure: 85, kartal: 11, zig: 8, gok: ["#7a4a7c", "#e88a5c", "#ffd88a"], tarla: ["#b8863c", "#8a7a3a", "#6e7238", "#c99a4c", "#8a5c38", "#5e6a34"], sis: "255,206,140" },
  { ad: () => _t("Kuzgunun mektubu"), av: ["kuzgun", "kuzgun", "kuzgun"], sure: 95, kartal: 9, zig: 11, gok: ["#0e1230", "#3a3058", "#8a6a86"], tarla: ["#3c4238", "#2e3a34", "#46463a", "#343a40", "#2a322c", "#4a443c"], sis: "138,110,142", gotik: 1 },
];
const K = () => S && S.w.sahin, acik = () => { const w = weatherOf(); return w.id !== "yagmur" && w.id !== "kar"; };
export const sahinVar = () => !!S && dayIndex() >= 3 && mod() >= 480 && mod() < 1110 && acik() && !(K() && K().son === dayIndex());
let cur = null;
export const sahinOn = () => !!cur;
export function sahinKapat() { if (!cur) return; const m = cur; cur = null; cancelAnimationFrame(m.raf); m.kok.remove(); removeEventListener("keydown", m.kd, true); removeEventListener("keyup", m.ku, true); }
const CSS = `#sh{position:fixed;inset:0;z-index:9600;background:#1a2438;font-family:"Cormorant Garamond",Georgia,serif;color:#ffe9b8;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
#sh canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#sh .sh-o{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#sh .sh-x{position:absolute;top:calc(10px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));width:44px;height:44px;border-radius:50%;border:1px solid #d6b878;background:rgba(20,14,10,.6);color:#ffe9b8;font:20px/1 sans-serif;cursor:pointer}
#sh .sh-s{position:absolute;left:0;right:0;bottom:max(6%,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:0 16px}#sh .sh-s p{flex:1 0 100%;margin:0;text-align:center;font-size:clamp(21px,5.4vmin,32px);font-weight:600;line-height:1.25;text-shadow:0 2px 8px #000,0 0 18px #000}
#sh .sh-s button{min-height:50px;padding:0 28px;border-radius:25px;border:1px solid #d6a848;background:linear-gradient(#e0b050,#a8701e);color:#2a0d08;font:600 20px "Cormorant Garamond",Georgia,serif;cursor:pointer}#sh .sh-s button+button{background:#2a1a14;color:#ffe9b8}#sh button:focus-visible{outline:3px solid #ffe9a8;outline-offset:2px}`;

// şahin, arkadan: f çırpış (-1..1), d dalış (0 açık, 1 kapalı), p pençe
export function sahinCiz(c, x, y, s, f, d, yat, p = 0, golge = 0) {
  c.save(); c.translate(x, y); c.rotate(yat); const A = golge ? "#0c0a10" : "#5a3e2a", B = golge ? "#0c0a10" : "#7d5a3c", C = golge ? "#0c0a10" : "#3a2618"; 
  for (const k of [-1, 1]) { c.save(); c.scale(k, 1); const a = lerp(-f * 0.42, 1.12, d); c.rotate(a * 0.55); const w1 = lerp(0.62, 0.36, d) * s, q = lerp(-f * 0.5, 1.0, d);
    // el tüyleri: uçta parmak parmak açılır
    c.save(); c.translate(w1, -s * 0.05); c.rotate(q * 0.7); for (let i = 5; i >= 0; i--) { c.save(); c.rotate(lerp(0.02 + i * 0.2, 0.75 + i * 0.05, d)); egri(c, i % 2 ? C : A, [[-s * 0.06, -s * 0.05], [s * (0.42 - i * 0.025), -s * 0.05], [s * (0.72 - i * 0.05), 0], [s * (0.42 - i * 0.02), s * 0.055], [-s * 0.06, s * 0.07]]); if (!golge) { c.strokeStyle = "rgba(230,196,150,.35)"; c.lineWidth = s * 0.012; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * (0.62 - i * 0.05), 0); c.stroke(); } c.restore(); } c.restore();
    egri(c, A, [[0, -s * 0.12], [w1 * 0.55, -s * 0.2], [w1 * 1.1, -s * 0.1], [w1 * 1.05, s * 0.12], [w1 * 0.7, s * 0.28], [w1 * 0.3, s * 0.27], [0, s * 0.18]]);
    if (!golge) { egri(c, B, [[0, -s * 0.1], [w1 * 0.55, -s * 0.17], [w1 * 1.02, -s * 0.08], [w1 * 0.7, s * 0.06], [w1 * 0.3, s * 0.08], [0, s * 0.06]]); for (let i = 0; i < 6; i++) { c.strokeStyle = "rgba(40,24,14,.55)"; c.lineWidth = s * 0.012; c.beginPath(); c.moveTo(w1 * (0.12 + i * 0.16), s * 0.04); c.lineTo(w1 * (0.14 + i * 0.155), s * 0.22); c.stroke(); } }
    c.restore(); }
  // kuyruk yelpazesi
  const kn = lerp(0.26, 0.07, d); for (let i = -3; i <= 3; i++) { c.save(); c.translate(0, s * 0.28); c.rotate(-i * kn * 0.6); egri(c, Math.abs(i) % 2 ? A : B, [[-s * 0.05, -s * 0.05], [s * 0.05, -s * 0.05], [s * 0.075, s * 0.42], [0, s * 0.47], [-s * 0.075, s * 0.42]]); if (!golge) for (const q of [0.2, 0.32]) { c.fillStyle = C; c.fillRect(-s * 0.06, s * q, s * 0.12, s * 0.04); } c.restore(); }
  egri(c, A, [[0, -s * 0.44], [s * 0.17, -s * 0.24], [s * 0.18, s * 0.08], [s * 0.08, s * 0.4], [-s * 0.08, s * 0.4], [-s * 0.18, s * 0.08], [-s * 0.17, -s * 0.24]]);
  if (!golge) { for (let r = 0; r < 5; r++) for (let i = -2; i <= 2; i++) oval(c, (r + i) % 2 ? "rgba(200,160,112,.35)" : "rgba(40,24,14,.35)", i * s * 0.055 + (r % 2) * s * 0.02, -s * 0.2 + r * s * 0.095, s * 0.025, s * 0.04); }
  oval(c, C, 0, -s * 0.42, s * 0.125, s * 0.13); if (!golge) { oval(c, B, 0, -s * 0.36, s * 0.1, s * 0.07); for (const k of [-1, 1]) { oval(c, "#ffc93c", k * s * 0.1, -s * 0.44, s * 0.022); } } else for (const k of [-1, 1]) { isik(c, k * s * 0.06, -s * 0.46, s * 0.09, 0.8, "255,70,40"); oval(c, "#ffb060", k * s * 0.06, -s * 0.46, s * 0.02); }
  if (p > 0) for (const k of [-1, 1]) { c.strokeStyle = "#e8b030"; c.lineCap = "round"; c.lineWidth = s * 0.05; const X = k * s * 0.13, Y = s * (0.1 - 0.62 * p); c.beginPath(); c.moveTo(k * s * 0.07, s * 0.1); c.lineTo(X, Y); c.stroke(); c.lineWidth = s * 0.03; for (const a of [-0.6, 0, 0.6]) { c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.sin(a) * s * 0.13, Y - Math.cos(a) * s * 0.13); c.stroke(); c.strokeStyle = "#1a0f08"; c.beginPath(); c.moveTo(X + Math.sin(a) * s * 0.12, Y - Math.cos(a) * s * 0.12); c.lineTo(X + Math.sin(a) * s * 0.17, Y - Math.cos(a) * s * 0.15); c.stroke(); c.strokeStyle = "#e8b030"; } }
  c.restore();
}
function kuzgun(c, x, y, s, now, dir, mektup) { const f = Math.sin(now / 90); c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(-0.12); const K1 = "#17141f", K2 = "#2b2740", K3 = "#46406a"; const kn = (r, u, q) => { egri(c, r, [[s * 0.2, 0], [-s * 0.05, -f * s * 0.5 * u], [-s * 0.36, -f * s * 1.05 * u], [-s * 0.62, -f * s * 0.95 * u], [-s * 0.4, -f * s * 0.3 * u + s * 0.05], [-s * 0.26, s * 0.08]]); for (let i = 0; i < 4; i++) { c.strokeStyle = q; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(-s * (0.02 + i * 0.07), -f * s * 0.2 * u); c.lineTo(-s * (0.3 + i * 0.1), -f * s * (0.8 + i * 0.05) * u); c.stroke(); } };
  kn(K1, 1.05, K2); egri(c, K1, [[-s * 0.4, -s * 0.06], [-s * 0.95, s * 0.02], [-s * 0.98, s * 0.18], [-s * 0.4, s * 0.14]]); egri(c, K1, [[-s * 0.55, 0], [-s * 0.2, -s * 0.2], [s * 0.25, -s * 0.22], [s * 0.5, -s * 0.05], [s * 0.3, s * 0.2], [-s * 0.2, s * 0.24]]); oval(c, K1, s * 0.52, -s * 0.2, s * 0.21, s * 0.18); yol(c, "#0c0a12", [[s * 0.66, -s * 0.28], [s * 1.02, -s * 0.12], [s * 0.66, -s * 0.08]]); oval(c, "#e8323a", s * 0.58, -s * 0.24, s * 0.042); isik(c, s * 0.58, -s * 0.24, s * 0.2, 0.6, "255,50,50"); egri(c, K3, [[-s * 0.1, -s * 0.16], [s * 0.2, -s * 0.18], [s * 0.36, -s * 0.08], [0, -s * 0.05]]);
  if (mektup) { c.save(); c.translate(-s * 0.05, s * 0.32); c.rotate(0.15 + f * 0.1); c.fillStyle = "#f0dfb4"; c.fillRect(-s * 0.2, -s * 0.09, s * 0.4, s * 0.18); c.strokeStyle = "#8a6a3a"; c.lineWidth = s * 0.02; c.strokeRect(-s * 0.2, -s * 0.09, s * 0.4, s * 0.18); oval(c, "#b01c24", 0, 0, s * 0.055); c.restore(); } kn(K2, 1.2, K3); c.restore(); }

export function sahinAc(n = 0, serbest = false) {
  sahinKapat(); const D = UCUS[n], az = azHareket(), kok = document.createElement("div"), me = cur = { kok }; kok.id = "sh"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Şahinin gözü"));
  kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="sh-o" role="status"></p><button type="button" class="sh-x" aria-label="${_t("Vazgeç")}">✕</button>`; document.body.appendChild(kok); const cv = kok.querySelector("canvas"), duy = s => { kok.querySelector(".sh-o").textContent = s; }; let ver;
  const O = { t: 0, evre: "gir", et: 0, x: 0, h: 34, z: 0, v: 17, hx: 0, yat: 0, dal: 0, bas: 0, d: 0, i: 0, krit: 0, vur: 0, kal: D.sure, av: null, tuy: [], pence: 0, kartal: null, kt: D.kartal || 1e9, soz: null, sars: 0, donus: 0, cam: 0, pit: 0, bat: [] };
  const soyle = (t, s = 2) => { O.soz = { t, a: O.t, s }; duy(t); };
  const yeniAv = () => { O.av = { id: D.av[O.i], x: O.x + (has(O.t * 7 + O.i) - 0.5) * 26, h: 9 + has(O.i + 3) * 8, d: 88, ph: Math.random() * 9, t: O.t, dir: 1 }; };
  // bıraktığın an: uzaklığa ve hizaya göre
  function birak() {
    if (!O.bas) return; O.bas = 0; const A = O.av; if (O.evre !== "oyun" || !A || O.d < 0.25) return; const yan = Math.abs(A.x - O.x), yer = Math.abs(A.h - O.h); O.pence = 1;
    if (A.d > 26) { return; } if (A.d < 9 && A.d > -1.5 && yan < 3 && yer < 7) return yakala(A.d < 4.6); kacir(A.d >= 9 ? _t("Erken!") : _t("Yandan geçti!"));
  }
  function yakala(kr) { const A = O.av; O.vur++; if (kr) { O.krit++; O.kr = O.t; } O.sars = 1; sound("hit"); sfx(kr ? "altin" : "tamam"); titre(kr ? [30, 40, 60] : 30); for (let i = 0; i < 26; i++) O.tuy.push({ x: (Math.random() - 0.5) * 60, y: (Math.random() - 0.5) * 40, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 180, g: Math.random() * TAU, r: 4 + Math.random() * 6, t: O.t, k: A.id === "kuzgun" ? "#17141f" : ["#cdb9a2", "#fff4e0", "#8a7060"][i % 3] });
    O.i++; O.kal = Math.min(D.sure, O.kal + 8); A.yak = O.t; if (O.i >= D.av.length) { O.evre = "tut"; O.et = 0; } else { soyle(A.id === "kuzgun" ? [_t("Tüyü koptu! Bir daha!"), _t("Yoruldu! Son bir dalış!")][O.i - 1] || "" : _t("Sıradaki av!"), 2); O.sonraki = O.t + 1.1; } O.av = A.id === "kuzgun" ? null : A; if (!O.av) O.sonraki = O.t + 1.1; }
  function kacir(s) { const A = O.av; soyle(s, 1.4); sound("yel"); O.seri = 0; if (A) { A.d = Math.max(A.d, 0) + 46; A.x += (Math.random() < 0.5 ? -1 : 1) * 9; } O.bas = 0; O.kacT = O.t; }
  function bitir(ok) {
    if (O.evre === "son") return; O.evre = "son"; O.et = 0; O.ok = ok; O.bas = 0; if (ok) sfx("zafer"); setTimeout(() => { if (cur !== me) return; const d = document.createElement("div"); d.className = "sh-s"; const t = ok ? (n === 2 && !serbest ? _t("Mektup pençesinde. Kuzgun sise karıştı.") : O.krit >= D.av.length ? _t("Her dalış kusursuzdu!") : _t("Şahin koluna döndü.")) : _t("Gün battı, şahin yoruldu."); d.innerHTML = `<p>${t}</p><button type="button">${ok ? _t("Devam") : _t("Bir daha")}</button>${ok ? "" : `<button type="button">${_t("Şimdilik yeter")}</button>`}`; kok.append(d); duy(t); const B = d.querySelectorAll("button"); B[0].focus(); B[0].onclick = () => { if (ok) { sahinKapat(); ver({ ok: true, krit: O.krit, n: D.av.length }); } else { d.remove(); Object.assign(O, { evre: "gir", et: 0, i: 0, vur: 0, krit: 0, kal: D.sure, av: null, h: 34, kartal: null, kt: D.kartal || 1e9, soz: null }); } }; if (B[1]) B[1].onclick = () => { sahinKapat(); ver({ ok: false }); }; }, 900);
  }
  function adim(dt0) {
    const A = O.av, yakin = O.evre === "oyun" && A && O.bas && A.d < 15 && A.d > 0, dt = dt0 * (az ? 1 : yakin ? 0.5 : O.kr && O.t - O.kr < 0.35 ? 0.35 : 1); O.t += dt; O.et += dt0;
    if (O.evre === "gir" && O.et > 1.6) { O.evre = "oyun"; O.et = 0; yeniAv(); soyle(n ? _t("Avı önüne al, dal!") : _t("Kaydır: yönel. Basılı tut: dal."), 4); sound("yel"); }
    if (O.evre === "oyun") { O.kal -= dt0; if (O.kal <= 0) return bitir(false); }
    // dalış
    O.d += ((O.bas ? 1 : 0) - O.d) * Math.min(1, dt * (O.bas ? 5 : 3)); O.pence = Math.max(0, O.pence - dt * 1.6); const hv = O.d * 30; O.v += ((17 + hv) - O.v) * Math.min(1, dt * 3); O.z += O.v * dt;
    const hh = O.bas && A ? A.h + 0.6 : O.evre === "gir" ? 34 : 36, hiz = O.bas ? 26 : 13; O.h += clamp(hh - O.h, -hiz * dt, hiz * dt);
    // yönelme
    const px = O.x; O.x += clamp((O.hx - O.x) * 3.4, -26, 26) * dt; const vx = (O.x - px) / Math.max(dt, 1e-4); O.yat += (clamp(vx * 0.035, -0.75, 0.75) - O.yat) * Math.min(1, dt * 7); O.cam += (O.x - O.cam) * Math.min(1, dt * 5); O.pit += (O.d - O.pit) * Math.min(1, dt * 4); O.donus = Math.max(0, O.donus - dt * 1.7); O.sars = Math.max(0, O.sars - dt * 3);
    if (A && !A.yak) { const s = O.t - A.t; A.x += Math.sin(s * 0.9 + A.ph) * D.zig * dt * (A.d < 30 ? 1.25 : 0.8); A.h = clamp(A.h + Math.cos(s * 0.7 + A.ph) * 2 * dt, 6, 20); A.dir = Math.cos(s * 0.9 + A.ph - 0.6) >= 0 ? 1 : -1; A.d -= (O.v - 15.5) * dt; if (O.h > 30 && !O.bas) A.d += ((62 - A.d) * 0.25) * dt;
      if (A.d < 24 && !O.uy && O.bas) { O.uy = 1; sound("tik"); } if (!O.bas) O.uy = 0; if (A.d < -2) { kacir(_t("Kaçırdın!")); } }
    if (O.sonraki && O.t > O.sonraki && O.evre === "oyun") { O.sonraki = 0; yeniAv(); }
    // kartal: gölgesi düşer, yana kaçmazsan çarpar
    if (O.evre === "oyun" && !O.kartal && !O.bas && (O.kt -= dt) < 0 && A && !A.yak) { O.kartal = { t: 0, y: Math.random() < 0.5 ? -1 : 1, x: O.x }; O.kt = D.kartal + Math.random() * 4; sound("gok"); soyle(_t("Kartal! Yana kaç!"), 1.5); titre(60); }
    if (O.kartal) { const Q = O.kartal; Q.t += dt; if (!Q.bit && Q.t > 1.35) { Q.bit = 1; if (Math.abs(O.x - Q.x) > 5) { O.donus = 1; O.kr = O.t; O.kt2 = _t("Sıyrıldın!"); O.kal = Math.min(D.sure, O.kal + 4); sfx("altin"); } else { O.kal -= 9; O.sars = 1.6; sound("hit"); soyle(_t("Çarptı!"), 1.2); for (let i = 0; i < 12; i++) O.tuy.push({ x: 0, y: 0, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 160, g: Math.random() * TAU, r: 5 + Math.random() * 5, t: O.t, k: "#7d5a3c" }); } } if (Q.t > 2.4) O.kartal = null; }
    O.tuy = O.tuy.filter(q => O.t - q.t < 1.5); if (O.evre === "tut" && O.et > 1.6) bitir(true);
  }
  function ciz(w, h) {
    const c = cv.getContext("2d"), q = cv.width / w, t = O.t, mn = Math.min(w, h), F = mn * 1.05, ZF = 3.4; c.setTransform(q, 0, 0, q, 0, 0); c.save(); if (O.sars && !az) c.translate(Math.sin(t * 90) * O.sars * 7, Math.cos(t * 77) * O.sars * 5);
    const pit = az ? O.pit * 0.4 : O.pit, hor = h * (0.44 - pit * 0.2), ch = O.h + 1.1, R0 = az ? 0 : -O.yat * 0.32; c.translate(w / 2, hor); c.rotate(R0); c.translate(-w / 2, -hor); const G = w * 0.22;
    const P = (X, Y, Z) => { const f = F / Z; return [w / 2 + (X - O.cam) * f, hor + (ch - Y) * f, f]; };
    // gök
    let g = c.createLinearGradient(0, hor - h * 0.75, 0, hor); D.gok.forEach((r, i) => g.addColorStop(i / 2, r)); c.fillStyle = g; c.fillRect(-G, -h, w + G * 2, hor + h + 2);
    const kx = -O.cam * 2.2; if (D.gotik) { oval(c, "#e8dcea", w * 0.7 + kx * 0.3, hor - h * 0.27, mn * 0.075); isik(c, w * 0.7 + kx * 0.3, hor - h * 0.27, mn * 0.45, 0.4, "220,190,230"); } else isik(c, w * 0.72 + kx * 0.3, hor - h * 0.1, mn * 0.8, 0.85, "255,240,190");
    for (let i = 0; i < 7; i++) { const x = ((has(i) * w * 1.6 + kx * (0.3 + 0.1 * (i % 3)) + t * 3) % (w * 1.6) + w * 1.6) % (w * 1.6) - w * 0.3, y = hor - h * (0.1 + 0.4 * has(i + 20)), r = mn * (0.05 + 0.06 * has(i + 9)); for (let k = 0; k < 4; k++) oval(c, D.gotik ? "rgba(70,58,96,.4)" : "rgba(255,250,240,.42)", x + (k - 1.5) * r * 1.1, y + (k % 2) * r * 0.25, r * 1.2, r * 0.42); }
    // dağlar ve uzakta Kütahya kalesi
    for (const [k, r, y0] of [[0.5, D.gotik ? "#2a2444" : n ? "#a86a62" : "#8fb0b8", 0.12], [0.8, D.gotik ? "#1e1a34" : n ? "#8a5450" : "#7c9f96", 0.07]]) { c.fillStyle = r; c.beginPath(); c.moveTo(-G, hor + 3); for (let i = 0; i <= 40; i++) { const x = -G + (w + G * 2) * i / 40, u = (x - kx * k) / w * 6; c.lineTo(x, hor - h * y0 * (0.55 + 0.35 * Math.sin(u) + 0.25 * Math.sin(u * 2.3 + 1))); } c.lineTo(w + G, hor + 3); c.fill(); }
    c.save(); c.globalAlpha = 0.9; castle(c, w * 0.34 + kx, hor + 2, mn * 0.3, t); mosque(c, w * 0.56 + kx, hor + 2, mn * 0.1, t); c.restore(); if (D.gotik) { g = c.createLinearGradient(0, hor - mn * 0.34, 0, hor); g.addColorStop(0, "rgba(24,16,40,0)"); g.addColorStop(0.5, "rgba(24,16,40,.55)"); g.addColorStop(1, "rgba(24,16,40,.55)"); c.fillStyle = g; c.fillRect(-G, hor - mn * 0.34, w + G * 2, mn * 0.345); }
    // yer: tarla tarla
    c.fillStyle = D.tarla[2]; c.fillRect(-G, hor, w + G * 2, h * 2); const CX = 34, CZ = 26, z0 = Math.floor(O.z / CZ), x0 = Math.round(O.cam / CX);
    for (let j = 13; j >= 0; j--) { const za = Math.max(1.2, (z0 + j) * CZ - O.z), zb = (z0 + j + 1) * CZ - O.z; if (zb < 1.3) continue; const gen = Math.min(9, 2 + Math.ceil(zb * w / F / CX / 1.6)); for (let i = -gen; i <= gen; i++) { const X = (x0 + i) * CX, id = (x0 + i) * 7.3 + (z0 + j) * 13.7, a = P(X - CX / 2, 0, zb), b = P(X + CX / 2, 0, zb), e = P(X + CX / 2, 0, za), f = P(X - CX / 2, 0, za); if (f[0] > w + G && a[0] > w + G || e[0] < -G && b[0] < -G) continue; yol(c, D.tarla[Math.floor(has(id) * 6) % 6], [a, b, e, f]); if (j < 7 && has(id + 2) > 0.45) { c.strokeStyle = "rgba(60,44,20,.2)"; c.lineWidth = 1; c.beginPath(); for (let k = 1; k < 6; k++) { const u = k / 6; c.moveTo(lerp(a[0], b[0], u), a[1]); c.lineTo(lerp(f[0], e[0], u), f[1]); } c.stroke(); } } }
    // ırmak
    const ir = z => Math.sin(z * 0.011) * 38 + Math.sin(z * 0.027 + 1) * 12 - 8; const Lx = [], Rx = []; for (let k = 0; k <= 22; k++) { const Z = 1.6 + k * k * 0.72, a = P(ir(O.z + Z) - 5, 0, Z), b = P(ir(O.z + Z) + 5, 0, Z); Lx.push([a[0], a[1]]); Rx.unshift([b[0], b[1]]); } yol(c, D.gotik ? "#5a5a86" : n ? "#e8a878" : "#6fb4cc", [...Lx, ...Rx]);
    // av, ağaçlar ve gölgeler: uzaktan yakına
    const S1 = []; for (let j = 0; j < 34; j++) { const b0 = Math.floor(O.z / 7) + j, Z = b0 * 7 - O.z; if (Z < 2) continue; for (let k = 0; k < 3; k++) { const id = b0 * 3.7 + k * 17.1; if (has(id) < 0.42) continue; const X = O.cam + ((((has(id + 1) * 150 - O.cam) % 150) + 150) % 150 - 75); if (Math.abs(X - ir(b0 * 7)) < 7) continue; S1.push([Z, X, id]); } } S1.sort((a, b) => b[0] - a[0]);
    const A = O.av; let avC = 0; const avCiz = () => { avC = 1; if (!A || A.yak) return; const p = P(A.x, A.h, Math.max(1.4, A.d + ZF)), s = Math.max(9, 1.15 * p[2] * (A.id === "turna" ? 1.1 : 0.8)), yr = P(A.x, 0, A.d + ZF); oval(c, "rgba(20,14,8,.3)", yr[0], yr[1], s * 0.5, s * 0.1); if (A.id === "kuzgun") kuzgun(c, p[0], p[1], s, t * 1000, A.dir, true); else hayvan(c, { id: A.id, dir: A.dir }, { x: p[0], y: p[1], s, k: 1 }, t * 1000); A.p = [p[0], p[1], s]; };
    for (const [Z, X, id] of S1) { if (!avC && A && Z < A.d + ZF) avCiz(); const p = P(X, 0, Z), s = p[2] * (3 + 3 * has(id + 3)); if (p[0] < -G - s || p[0] > w + G + s) continue; c.globalAlpha = Math.min(1, (238 - Z) / 60, Z < 5 ? (Z - 2) / 3 : 1); oval(c, "rgba(20,20,10,.25)", p[0] + s * 0.14, p[1], s * 0.34, s * 0.07);
      if (D.gotik && has(id + 5) > 0.4) { c.strokeStyle = "#120f18"; c.lineCap = "round"; const dal = (x, y, a, u, v) => { const X2 = x + Math.sin(a) * u, Y2 = y - Math.cos(a) * u; c.lineWidth = Math.max(0.8, u * 0.13); c.beginPath(); c.moveTo(x, y); c.lineTo(X2, Y2); c.stroke(); if (v && s > 14) { dal(X2, Y2, a - 0.55, u * 0.62, v - 1); dal(X2, Y2, a + 0.5, u * 0.58, v - 1); } }; dal(p[0], p[1], (has(id + 7) - 0.5) * 0.3, s * 0.42, s > 50 ? 3 : 2); }
      else if (has(id + 5) > 0.55) { c.fillStyle = "#5a3c22"; c.fillRect(p[0] - s * 0.03, p[1] - s * 0.2, s * 0.06, s * 0.2); egri(c, D.gotik ? "#1c2622" : "#3f6a3a", [[p[0], p[1] - s * 1.05], [p[0] + s * 0.16, p[1] - s * 0.5], [p[0] + s * 0.12, p[1] - s * 0.1], [p[0] - s * 0.12, p[1] - s * 0.1], [p[0] - s * 0.16, p[1] - s * 0.5]]); }
      else { c.fillStyle = "#5a3c22"; c.fillRect(p[0] - s * 0.035, p[1] - s * 0.35, s * 0.07, s * 0.35); const r = D.gotik ? ["#232e28", "#2c3a30"] : n ? ["#8a5a24", "#b87a30"] : ["#4c7a36", "#6a9a44"]; oval(c, r[0], p[0], p[1] - s * 0.55, s * 0.32, s * 0.3); oval(c, r[1], p[0] - s * 0.07, p[1] - s * 0.63, s * 0.2, s * 0.17); } c.globalAlpha = 1; }
    if (!avC) avCiz();
    // sis
    g = c.createLinearGradient(0, hor - h * 0.05, 0, hor + h * (D.gotik ? 0.42 : 0.2)); g.addColorStop(0, `rgba(${D.sis},0)`); g.addColorStop(0.12, `rgba(${D.sis},${D.gotik ? 0.85 : 0.7})`); g.addColorStop(1, `rgba(${D.sis},0)`); c.fillStyle = g; c.fillRect(-G, hor - h * 0.05, w + G * 2, h * 0.5); if (D.gotik) for (let i = 0; i < 6; i++) { const x = ((has(i) * w * 1.5 + t * (14 + i * 5) - O.cam * 8) % (w * 1.5) + w * 1.5) % (w * 1.5) - w * 0.25; c.save(); c.translate(x, hor + h * (0.08 + 0.12 * i)); c.scale(1, 0.28); isik(c, 0, 0, w * 0.3, 0.3, D.sis); c.restore(); }
    if (A && !A.yak && D.gotik && A.p) { isik(c, A.p[0], A.p[1], A.p[2] * 1.7, 0.5, "214,190,240"); if (A.d < 60) { c.globalAlpha = k01((60 - A.d) / 25); kuzgun(c, A.p[0], A.p[1], A.p[2], t * 1000, A.dir, true); c.globalAlpha = 1; } }
    const sp = P(O.x, 0, ZF + O.h * 0.5); oval(c, "rgba(20,14,8,.22)", sp[0], sp[1], sp[2] * 0.9, sp[2] * 0.16); c.restore(); c.save(); if (O.sars && !az) c.translate(Math.sin(t * 90) * O.sars * 7, Math.cos(t * 77) * O.sars * 5);
    // hız çizgileri
    if (!az && O.d > 0.15) { c.lineCap = "round"; for (let i = 0; i < 26; i++) { const a = has(i) * TAU, u = (has(i + 40) + t * 2.6) % 1, r = mn * (0.36 + u * 0.8); c.strokeStyle = `rgba(255,255,255,${0.42 * O.d * u})`; c.lineWidth = 1 + u * 2.4; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * r, h * 0.42 + Math.sin(a) * r); c.lineTo(w / 2 + Math.cos(a) * r * 1.2, h * 0.42 + Math.sin(a) * r * 1.2); c.stroke(); } }
    // halka: küçülen halka avın halkasına oturunca bırak
    if (A && !A.yak && A.p && O.evre === "oyun") { const [ax, ay, s] = A.p, X = clamp(ax, 40, w - 40), Y = clamp(ay, 40, h - 60), hiza = Math.abs(A.x - O.x) < 3; if (Math.abs(ax - X) > 2) { const k = Math.sign(ax - X); yol(c, "#ffd25a", [[X + k * 22, Y], [X, Y - 14], [X, Y + 14]]); } const r = Math.max(22, s * 0.8), yes = A.d < 9 && A.d > -1.5 && hiza; c.strokeStyle = yes ? "#7affa0" : hiza ? "#ffe08a" : "rgba(255,255,255,.6)"; c.lineWidth = yes ? 6 : 3; c.beginPath(); c.arc(X, Y, r, 0, TAU); c.stroke(); if (O.bas && A.d > 0 && A.d < 34) { c.strokeStyle = yes ? (A.d < 4.6 ? "#ffd25a" : "#7affa0") : "#ff6a4a"; c.lineWidth = 5; c.beginPath(); c.arc(X, Y, r + Math.max(0, A.d - 3) * mn * 0.012, 0, TAU); c.stroke(); } if (yes && O.bas) yaz(c, X, Y - r - mn * 0.07, _t("Bırak!"), "#b8ffc8", mn * 0.075, 1); }
    // şahin
    const fx = w / 2 + (O.x - O.cam) * F / ZF * 0.55, fy = h * (0.7 - 0.05 * O.d) + (az ? 0 : Math.sin(t * 2.1) * 5 * (1 - O.d)), kn = O.d > 0.5 ? 0 : Math.sin(t * (O.h < 33 || O.evre === "gir" ? 10 : 2.6)) * (O.h < 33 ? 1 : 0.35); const tak = O.donus ? yum(1 - O.donus) * TAU * (O.yat >= 0 ? 1 : -1) : 0; sahinCiz(c, fx, fy, mn * 0.25, kn, O.d, O.yat + tak, O.pence);
    if (O.evre === "tut" && D.gotik) { c.fillStyle = "#f0dfb4"; c.fillRect(fx - mn * 0.06, fy - mn * 0.2, mn * 0.12, mn * 0.07); oval(c, "#b01c24", fx, fy - mn * 0.165, mn * 0.014); }
    if (O.kartal) { const Q = O.kartal, u = k01(Q.t / 1.35), v = k01((Q.t - 1.35) / 0.8), hx = clamp(w / 2 + (Q.x - O.cam) * F / ZF * 0.55, -w * 0.3, w * 1.3), X = lerp(hx - Q.y * w * 0.5, hx, yum(u)) + Q.y * w * 0.5 * v, Y = lerp(-h * 0.3, fy - mn * 0.1, yum(u)) + h * 0.2 * v; if (Q.t < 1.35) { c.fillStyle = `rgba(120,0,10,${0.25 * Math.abs(Math.sin(t * 9))})`; c.fillRect(-20, -20, w + 40, h + 40); } sahinCiz(c, X, Y, mn * (0.2 + 0.5 * u), Math.sin(t * 8) * 0.5, u * 0.35, Math.PI - Q.y * 0.6, u, 1); if (Q.t < 1.35) for (const k of [0, 1, 2]) { const x = w / 2 + Q.y * (w * 0.2 + k * 26 + (t * 60) % 26), y = h * 0.5; c.strokeStyle = "#ffe08a"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(x - Q.y * 9, y - 16); c.lineTo(x + Q.y * 9, y); c.lineTo(x - Q.y * 9, y + 16); c.stroke(); } }
    for (const z of O.tuy) { const u = O.t - z.t; c.save(); c.translate(fx + z.x + z.vx * u, fy - mn * 0.16 + z.y + z.vy * u + 160 * u * u); c.rotate(z.g + u * 5); c.globalAlpha = 1 - u / 1.5; oval(c, z.k, 0, 0, z.r * 1.7, z.r * 0.5); c.restore(); }
    // üst şerit
    if (O.evre !== "son") { const bw = Math.min(w * 0.36, 240), bx = w / 2 - bw / 2, k = k01(O.kal / D.sure); c.fillStyle = "rgba(20,12,8,.6)"; c.beginPath(); c.roundRect(bx - 5, 15, bw + 10, 16, 8); c.fill(); c.fillStyle = k < 0.25 ? "#ff7a50" : "#ffd25a"; c.beginPath(); c.roundRect(bx, 20, Math.max(6, bw * k), 6, 3); c.fill(); for (let i = 0; i < D.av.length; i++) { const X = w / 2 + (i - (D.av.length - 1) / 2) * 24; oval(c, "rgba(20,12,8,.6)", X, 46, 9); oval(c, i < O.i ? "#ffd25a" : "rgba(255,240,210,.35)", X, 46, 6); } }
    if (O.evre === "gir") { c.fillStyle = `rgba(16,10,14,${1 - k01(O.et / 1.3)})`; c.fillRect(-20, -20, w + 40, h + 40); yaz(c, w / 2, h * 0.32, serbest ? _t("Serbest uçuş") : D.ad(), "#ffe9b0", Math.min(h * 0.16, w * 0.11), Math.min(1, O.et * 3, (1.6 - O.et) * 4)); }
    const kr = O.kr ? O.t - O.kr : 9; if (kr < 1) yaz(c, w / 2, h * 0.3, O.kt2 || _t("KRİTİK!"), "#ffe06a", mn * (0.16 + 0.08 * (1 - k01(kr * 6))), Math.min(1, (1 - kr) * 3)); else { O.kt2 = 0; if (O.soz && t - O.soz.a < O.soz.s) { const u = t - O.soz.a; yaz(c, w / 2, h * (w > h ? 0.26 : 0.2), O.soz.t, "#ffe9b0", Math.min(h * 0.085, w * 0.065), Math.min(1, u * 5, (O.soz.s - u) * 3)); } }
    if (O.evre === "son") { c.fillStyle = `rgba(14,8,10,${0.5 * k01(O.et)})`; c.fillRect(-20, -20, w + 40, h + 40); } c.restore();
  }
  function yaz(c, x, y, s, r, b, o) { c.save(); c.globalAlpha = Math.max(0, o); c.font = `700 ${b}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle"; const w = c.measureText(s).width, m = cv.clientWidth * 0.9; c.translate(clamp(x, Math.min(w, m) / 2 + 8, cv.clientWidth - Math.min(w, m) / 2 - 8), y); if (w > m) c.scale(m / w, m / w); c.lineWidth = b * 0.16; c.lineJoin = "round"; c.strokeStyle = "rgba(20,8,8,.85)"; c.strokeText(s, 0, 0); c.fillStyle = r; c.fillText(s, 0, 0); c.restore(); }
  let on = performance.now(); const dong = z => { if (cur !== me) return; me.raf = requestAnimationFrame(dong); let dt = Math.min(0.1, Math.max(0, (z - on) / 1000)); on = z; if (tus) O.hx = clamp(O.x + tus * 9, O.x - 9, O.x + 9); while (dt > 0 && cur === me) { const k = Math.min(dt, 1 / 60); adim(k); dt -= k; } if (cur !== me) return; const q = Math.min(1.75, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } ciz(w, h); };
  let tus = 0, bs = null; const olcek = () => 30 / Math.max(280, kok.clientWidth);
  const bas = e => { if (e.target.closest && e.target.closest("button")) return; e.preventDefault(); try { kok.setPointerCapture(e.pointerId); } catch (_) {} bs = { x: e.clientX, h: O.x }; O.hx = O.x; if (O.evre === "oyun" && O.av && !O.av.yak) { O.bas = 1; sound("yel"); } };
  const oyna1 = e => { if (bs) O.hx = bs.h + (e.clientX - bs.x) * olcek() * 1.5; else if (e.pointerType === "mouse") O.hx = O.x + (e.clientX - kok.clientWidth / 2) * olcek() * 0.6; };
  const kalk = () => { if (!bs) return; bs = null; birak(); };
  kok.addEventListener("pointerdown", bas); kok.addEventListener("pointermove", oyna1); kok.addEventListener("pointerup", kalk); kok.addEventListener("pointercancel", () => { bs = null; O.bas = 0; }); kok.addEventListener("contextmenu", e => e.preventDefault());
  me.kd = e => { const k = e.key; if (k === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); return kok.querySelector(".sh-x").click(); } if (O.evre === "son") return; if (["ArrowLeft", "a", "A"].includes(k)) tus = -1; else if (["ArrowRight", "d", "D"].includes(k)) tus = 1; else if ([" ", "Enter", "ArrowDown"].includes(k)) { if (!e.repeat && O.evre === "oyun" && O.av && !O.av.yak) { O.bas = 1; sound("yel"); } } else return; e.preventDefault(); e.stopImmediatePropagation(); };
  me.ku = e => { if (["ArrowLeft", "a", "A", "ArrowRight", "d", "D"].includes(e.key)) { tus = 0; O.hx = O.x; } else if ([" ", "Enter", "ArrowDown"].includes(e.key)) birak(); }; addEventListener("keydown", me.kd, true); addEventListener("keyup", me.ku, true);
  window.__sh = { O, D, bitir, birak }; me.raf = requestAnimationFrame(dong); sound("yel");
  return new Promise(r => { ver = r; kok.querySelector(".sh-x").onclick = () => { sahinKapat(); r(null); }; });
}

// ---- hikâye
async function in1() {
  const k = S.w.sahin || (S.w.sahin = { n: 0, son: -1 }), srb = !!k.bitti, n = srb ? dayIndex() % 2 : Math.min(2, k.n), r = await sahinAc(n, srb); if (!r) return null; if (!r.ok) return _t("Şahin yorgun döndü. Bir daha denemek için sabırsız.");
  k.son = dayIndex(); growTrait("gozlem", 1 + r.krit * 0.3); growTrait("cesaret", 0.8); addCounter("sahin"); if (r.krit) addCounter("sahin_kritik", r.krit); let s;
  if (srb) { earn(8 + r.krit * 4, _t("Şahinin avı")); s = _t("Şahin avını ayağının dibine bıraktı.\n\nBaşını koluna sürttü."); }
  else { k.n = n + 1; if (n === 0) { journal(_t("Bahçeye konan yaralı şahin artık benim kolumda."), "olay", ["sir"]); earn(20, _t("Şahinin avı")); s = _t("Şahinin ayağında eski bir halka var. Üstünde tek harf: Mustafa Amcanın harfi.\n\nBu kuş kimi arıyordu?"); }
    else if (n === 1) { journal(_t("Her akşam aynı kuzgun, kalenin üstünden İstanbul'a uçuyor."), "gozlem", ["sir"]); earn(30, _t("Şahinin avı")); s = _t("Dönerken kara bir kuzgun geçti. Ayağında bir mektup vardı.\n\nYarın onu bekleyeceksin."); } else s = await sonu(k); }
  save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("sahin_bitti"); growTrait("gozlem", 2); journal(_t("Kuzgunun mektubunu şahinim yakaladı: sarayda biri her günümü yazıyor."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "sahin_son", ses: { f0: 84, boy: .93, nefes: .7, cizi: .45, hiz: .8 }, kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Kuzgunun mektubu"), text: _t("\"Şehzade bugün de okudu, ok attı, güldü. Korkulacak kadar iyi yetişiyor.\""), art: sonArt, buttons: [
    { text: _t("Mektubu değiştir"), main: true, fn: () => { growTrait("siyasi", 3); ver(_t("Yeni mektupta tek satır var: \"Şehzade bugün uyudu.\"\n\nKuzgun, yalanını İstanbul'a taşıdı.")); } },
    { text: _t("Babama götür"), fn: () => { changeRel("baba", "guven", 9); growTrait("sosyal", 1); ver(_t("Baban mührü tanıdı ve mumu söndürdü.\n\n\"Bunu gördüğünü kimse bilmesin.\"")); } },
    { text: _t("Yak gitsin"), fn: () => { growTrait("cesaret", 3); growTrait("gozlem", 1); ver(_t("Kâğıt yandı. Külünü rüzgâr aldı.\n\nO gece kalenin üstünden kuzgun geçmedi.")); } },
  ] }));
}
function sonArt(c, w, h, t) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#141028"); g.addColorStop(1, "#4a3a5e"); c.fillStyle = g; c.fillRect(0, 0, w, h); oval(c, "#e8dcea", w * 0.7, h * 0.36, h * 0.24); isik(c, w * 0.7, h * 0.36, h * 0.8, 0.4, "220,190,230"); kuzgun(c, w * 0.7, h * (0.44 + 0.02 * Math.sin(t * 2)), h * 0.4, t * 1000, -1, true); drawTalker(c, w * 0.24, h * 1.08, h * 1.0, "sen", { expr: "supheli", exprT: 9, t, seed: 2, talk: 0, dir: 1 }); }
function cagriArt(c, w, h, t) { const n = K() && !K().bitti ? Math.min(2, K().n) : K() ? 0 : 0, D = UCUS[n], g = c.createLinearGradient(0, 0, 0, h); D.gok.forEach((r, i) => g.addColorStop(i / 2, r)); c.fillStyle = g; c.fillRect(0, 0, w, h); isik(c, w * 0.7, h * 0.4, h * 0.9, 0.7, D.gotik ? "220,190,230" : "255,240,190"); castle(c, w * 0.22, h * 0.98, h * 0.5, t); if (n === 2) kuzgun(c, w * 0.62, h * 0.45, h * 0.42, t * 1000, 1, true); else sahinCiz(c, w * 0.62, h * (0.5 + 0.03 * Math.sin(t * 1.7)), h * 0.5, Math.sin(t * 3) * 0.6, 0, Math.sin(t * 0.9) * 0.2, 0); }
async function oyna(sc) { const s = await in1(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Şahinin gözü"), minutes: 45, kind: "sakin", mental: -4, physical: 2, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "bahce" && R.sahin) { R.sahin = 0; if (sahinVar()) setTimeout(() => R.scene && !sahinOn() && oyna(sc), 350); } return null; });
sceneExtras.push((sc, yer) => yer !== "bahce" || !sahinVar() ? null : { text: (K() && K().bitti ? "" : "★ ") + (K() && K().bitti ? _t("Şahinini uçur") : K() && K().n === 2 ? _t("Şahinle kuzgunu bekle") : K() && K().n ? _t("Şahini ava uçur") : _t("Ağaçtaki yaralı şahine yaklaş")), fn: () => oyna(sc) });
let soylendi = -1;
minuteListeners.push(m => {   // öğleden sonra bir kez haber ver; bittikten sonra susar
  if (m < 780 || m > 930 || !sahinVar() || K() && K().bitti || soylendi === dayIndex() || R.scene || S.p.state !== "uyanik" || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "sahin", kind: "call", kicker: _t("İç bahçe"), title: [_t("Bahçeye yaralı bir şahin kondu"), _t("Şahin göğe bakıp duruyor"), _t("Kuzgun yine geçecek")][n], art: cagriArt, buttons: [{ text: _t("Koluna al"), main: true, fn: () => { R.sahin = 1; hooks.goPlace && hooks.goPlace("bahce"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
export const SAHIN_TEST = { UCUS, in1, cagriArt, sonArt };
