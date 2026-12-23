// Gece takibi (1.68): dış avludan çıkan kukuletalı adamın peşine düşülür. Basılı tut: yürü, bırak: dur.
// Adam durup arkasına bakar; o an kapı aralığında ya da ağaç dibinde olmalısın. Işıkta durmak tehlikeli, su birikintisi ses çıkarır.
// Üç gece, üç iz. Üçüncü gece senin de arkanda biri vardır. Kayıt: S.w.takip = { n: biten gece, son: oynanan gün, bitti }
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { changeRel, growTrait, addFatigue, minuteListeners, fatherAway } from "./sim.js";
import { earn, playerLook } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen } from "./callout.js";
import { sound, sfx } from "./audio.js";
import { person, ME } from "./life.js";
import { drawTalker } from "./talker.js";
import { k01, azHareket, yumusak as yum, cik, has as rnd } from "./canli.js";

const TAU = Math.PI * 2, YER = 168, lerp = (a, b, k) => a + (b - a) * k;
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const yol = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const cizgi = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const grd = (c, y0, y1, ...L) => { const g = c.createLinearGradient(0, y0, 0, y1); L.forEach((r, i) => g.addColorStop(i / (L.length - 1), r)); return g; };
const kemer = (c, r, x, y, w, h) => { c.fillStyle = r; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h * 0.6); c.quadraticCurveTo(x - w, y - h * 0.9, x, y - h); c.quadraticCurveTo(x + w, y - h * 0.9, x + w, y - h * 0.6); c.lineTo(x + w, y); c.closePath(); c.fill(); };
const isik = (c, x, y, r, a, R = "255,190,96") => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${R},${a})`); g.addColorStop(1, `rgba(${R},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

const GECE = [
  { ad: () => _t("Ay ışığı"), boy: 640, hiz: 25, gok: ["#0b1030", "#27356a", "#5a5f8e"], sis: 0.12, son: () => _t("Boş hana girdi. Çuvalında ne var?") },
  { ad: () => _t("Yağmur"), boy: 720, hiz: 26, gok: ["#080c1c", "#1a2740", "#3a4a60"], yagmur: 1, sis: 0.16, son: () => _t("Çuvaldan ekmek döküldü. Kapıyı bir çocuk açtı.") },
  { ad: () => _t("Sis"), boy: 780, hiz: 26, gok: ["#10101e", "#2c2c44", "#5c5a70"], sis: 0.34, arka: 1, son: () => _t("Arkandaki gölge kukuletasını indirdi: Ferhad Ağa!") },
];
const T = () => S && S.w.takip, bugun = () => mod() < 300 ? dayIndex() - 1 : dayIndex();
export function takipVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 2) return false; const m = mod(); if (m >= 180 && m < 1230) return false;
  const k = T(); return !k || k.bitti == null && k.son !== bugun();
}
let cur = null;
export const takipOn = () => !!cur;
export function takipKapat() { if (!cur) return; const c = cur; cur = null; cancelAnimationFrame(c.raf); c.kok.remove(); removeEventListener("keydown", c.kd, true); removeEventListener("keyup", c.ku, true); }

// sokak: sığınak (kapı, ağaç, araba), kandil, su, köpek
export function sokak(n, r = Math.random) {
  const L = [], B = GECE[n].boy; let x = 34; L.push({ t: "kapi", x: 14, r: 15 });
  while (x < B + 60) { const u = r(), a = 52 + r() * 26; x += a; const s = ["kapi", "agac", "araba"][Math.floor(r() * 3)]; L.push({ t: s, x, r: s === "agac" ? 13 : 15 }); if (u < 0.72) L.push({ t: "fener", x: x - a * 0.5, r: 24 }); else if (n > 0) L.push({ t: "su", x: x - a * 0.5, r: 12 }); if (n > 0 && L.length % 5 === 0) L.push({ t: "su", x: x + a * 0.36, r: 10 }); }
  const k = L.filter(q => q.t === "fener"); if (k.length > 3) L.push({ t: "kopek", x: k[Math.floor(k.length / 2)].x + 16, r: 0 }); return L;
}
// kukuletalı adam: d 1 ileri, -1 arkasına bakar
function adam(c, x, y, s, t, yuru, d, bak, cuval = 1, renk = ["#4a3526", "#241810"]) {
  c.save(); c.translate(x, y); const a = yuru ? Math.sin(t * 7) : 0, b = yuru ? Math.abs(Math.cos(t * 7)) * s * 0.02 : 0; oval(c, "rgba(0,0,0,.45)", 0, 0, s * 0.24, s * 0.04);
  for (const k of [-1, 1]) { c.save(); c.translate(k * s * 0.05, -s * 0.2); c.rotate(a * k * 0.5); kut(c, "#1a120e", -s * 0.035, 0, s * 0.07, s * 0.17); oval(c, "#120c0a", s * 0.02, s * 0.18, s * 0.06, s * 0.025); c.restore(); }
  c.translate(0, -b); const sal = Math.sin(t * 3) * s * 0.012; c.fillStyle = grd(c, -s, 0, renk[0], renk[1]); c.beginPath(); c.moveTo(-s * 0.09, -s * 0.86); c.bezierCurveTo(-s * 0.24, -s * 0.7, -s * 0.22, -s * 0.35, -s * 0.25 - a * s * 0.03 + sal, -s * 0.1); c.quadraticCurveTo(0, -s * 0.05, s * 0.22 + sal, -s * 0.1); c.bezierCurveTo(s * 0.2, -s * 0.4, s * 0.22, -s * 0.7, s * 0.09, -s * 0.86); c.closePath(); c.fill(); cizgi(c, "rgba(0,0,0,.3)", s * 0.012, [[-s * 0.05, -s * 0.7], [-s * 0.1, -s * 0.15]]); cizgi(c, "rgba(0,0,0,.3)", s * 0.012, [[s * 0.07, -s * 0.7], [s * 0.09, -s * 0.15]]);
  if (cuval) { c.save(); c.translate(-s * 0.17, -s * 0.66); c.rotate(-0.25 + a * 0.04); oval(c, "#a08458", 0, 0, s * 0.15, s * 0.2); oval(c, "rgba(60,40,20,.35)", s * 0.05, s * 0.05, s * 0.08, s * 0.13); cizgi(c, "#6a5030", s * 0.02, [[-s * 0.03, -s * 0.18], [s * 0.1, -s * 0.17]]); c.restore(); cizgi(c, renk[0], s * 0.07, [[s * 0.08, -s * 0.7], [s * 0.15, -s * 0.58], [-s * 0.02, -s * 0.74]]); }
  // baş: yandan kukuleta; bakarken yüz bize döner
  c.save(); c.translate(0, -s * 0.92); const f = lerp(1, -1, bak) * d; c.fillStyle = renk[0]; c.beginPath(); c.moveTo(-f * s * 0.17, -s * 0.03); c.quadraticCurveTo(-f * s * 0.12, -s * 0.17, f * s * 0.04, -s * 0.14); c.quadraticCurveTo(f * s * 0.14, -s * 0.1, f * s * 0.1, s * 0.03); c.quadraticCurveTo(0, s * 0.12, -f * s * 0.1, s * 0.09); c.closePath(); c.fill(); oval(c, "#080506", f * s * 0.055, -s * 0.02, s * 0.052, s * 0.078);
  if (bak > 0.6) for (const k of [0.03, 0.075]) { oval(c, "#ffdf90", f * s * k, -s * 0.03, s * 0.011, s * 0.013); isik(c, f * s * k, -s * 0.03, s * 0.05, 0.6); }
  c.restore(); c.restore();
}
function ev(c, x, i, t, n) {   // cumbalı ev
  const g = 66 + rnd(i) * 26, h = 78 + rnd(i + 9) * 40, y = YER - 14, R = ["#4a4666", "#524a5e", "#3e4a62", "#5a4a58"][((i % 4) + 4) % 4]; kut(c, grd(c, y - h, y, R, "#262338"), x, y - h, g, h); kut(c, "#1c1a2a", x - 7, y - h * 0.62, g + 14, 4); kut(c, grd(c, y - h, y - h * 0.6, "#5c5674", R), x - 5, y - h, g + 10, h * 0.4); yol(c, "#2c1f2c", [[x - 13, y - h], [x + g + 13, y - h], [x + g - 4, y - h - 20], [x + 4, y - h - 20]]); for (let q = 0; q < 7; q++) cizgi(c, "rgba(0,0,0,.25)", 1, [[x - 8 + q * (g + 16) / 6, y - h], [x + 6 + q * (g - 12) / 6, y - h - 20]]);
  for (let q = 0; q < 2; q++) { const px = x + g * (0.27 + q * 0.46), yan = rnd(i * 7 + q) > 0.62; if (yan) isik(c, px, y - h * 0.8, 26, 0.3); kut(c, "#191524", px - 8, y - h * 0.94, 16, 22); kut(c, yan ? "#ffc866" : "#2c3354", px - 6, y - h * 0.94 + 2, 12, 18); for (let k = 0; k < 3; k++) kut(c, "#191524", px - 6, y - h * 0.94 + 6 + k * 5, 12, 1.2); kut(c, "#191524", px - 0.7, y - h * 0.94, 1.4, 20); }
  if (n === 1 || rnd(i + 3) > 0.5) kut(c, "#2c1f2c", x + g * 0.7, y - h - 32, 8, 16);
}
function siginak(c, q, t, u) {   // u: oyuncu içinde
  const x = q.x, y = YER - 12; if (q.t === "kapi") { kut(c, "#3c364e", x - 20, y - 66, 40, 67); kemer(c, "#0b0812", x, y + 1, 15, 60); cizgi(c, "#6a6284", 1.6, [[x - 20, y], [x - 20, y - 66], [x + 20, y - 66], [x + 20, y]]); }
  else if (q.t === "agac") { yol(c, "#1a1418", [[x - 6, YER + 4], [x - 3.5, y - 50], [x + 3.5, y - 50], [x + 7, YER + 4]]); for (const [a, b, r] of [[-15, -64, 17], [14, -66, 18], [0, -84, 21], [-4, -56, 15]]) oval(c, "#131c22", x + a + Math.sin(t + a) * 1.2, y + b, r, r * 0.8); for (const [a, b, r] of [[-12, -72, 9], [8, -90, 11]]) oval(c, "#20303a", x + a + Math.sin(t + a) * 1.2, y + b, r, r * 0.6); }
  else { kut(c, "#3a2a20", x - 22, y - 27, 46, 15); for (let k = 0; k < 5; k++) kut(c, "#1e1410", x - 22 + k * 11, y - 27, 1.3, 15); oval(c, "#a08a4a", x, y - 29, 21, 9); oval(c, "#c0a85c", x - 5, y - 32, 11, 5); for (const k of [-13, 14]) { c.strokeStyle = "#241812"; c.lineWidth = 3; c.beginPath(); c.arc(x + k, y - 3, 11, 0, TAU); c.stroke(); for (let a = 0; a < 6; a++) cizgi(c, "#241812", 1.3, [[x + k, y - 3], [x + k + Math.cos(a) * 11, y - 3 + Math.sin(a) * 11]]); } }
}
const CSS = `#tk{position:fixed;inset:0;z-index:2147480450;background:#07060f;color:#f0e6d0;font-family:"Cormorant Garamond",Georgia,serif;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#tk canvas{position:absolute;inset:0;width:100%;height:100%}
#tk .tk-x{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;border:1px solid #6a628a;background:rgba(14,10,26,.8);color:#e0d8f0;font-size:18px}
#tk .tk-s{position:absolute;left:0;right:0;bottom:max(16px,env(safe-area-inset-bottom));text-align:center;animation:tka .5s}#tk .tk-s p{margin:0 20px 10px;font-size:clamp(22px,2.4vw + 12px,32px);font-weight:600;line-height:1.15;text-shadow:0 2px 8px #000,0 0 22px #000;text-wrap:balance}#tk .tk-s button{font:700 19px inherit;font-family:inherit;min-height:48px;padding:6px 26px;margin:0 5px;border-radius:24px;border:1px solid #d9b25a;background:#7a1a28;color:#ffeecb}#tk .tk-s button+button{background:rgba(20,12,30,.85)}@keyframes tka{from{opacity:0;transform:translateY(16px)}}
#tk button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}#tk .tk-o{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;

export function takipAc(n) {
  takipKapat(); const N = GECE[n], az = azHareket(), kok = document.createElement("div"), me = cur = { kok }; kok.id = "tk"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Gece takibi")); kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="tk-o" role="status"></p><button type="button" class="tk-x" aria-label="${_t("Vazgeç")}">✕</button>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), c = cv.getContext("2d"), okur = kok.querySelector(".tk-o"), look = { ...ME, ...(playerLook ? playerLook() : {}) }; let ver;
  const O = me.O = {}; const kurul = () => Object.assign(O, { L: sokak(n), x: 14, ax: 104, hal: "yuru", ht: 0, sure: 2.6, bak: 0, sup: 0, tut: 0, uz: 0, ark: -110, evre: "gir", et: 0, t: 0, adim: 0, akt: 0, soz: null, kop: 0, gor: 0, kac: 0, yur: 0, kn: 0 }); kurul();
  const soz = (t, s = 2.2) => { O.soz = { t, s, a: O.t }; okur.textContent = t; };
  const bitir = (ok, neden) => { if (O.evre === "son") return; O.evre = "son"; O.et = 0; O.ok = ok; O.tut = 0; O.neden = neden; if (ok) { sound("kapi"); setTimeout(() => cur === me && sfx("tamam"), 500); } else { sound("toll"); sound("kalp"); }
    setTimeout(() => { if (cur !== me) return; const d = document.createElement("div"); d.className = "tk-s"; const p = document.createElement("p"); p.textContent = ok ? N.son() : neden; d.appendChild(p); const b = (t, f) => { const e = document.createElement("button"); e.type = "button"; e.textContent = t; e.onclick = f; d.appendChild(e); return e; };
      if (ok) b(_t("Devam"), () => { takipKapat(); ver({ ok: 1, temiz: O.gor === 0 }); }); else { b(_t("Tekrar dene"), () => { d.remove(); kurul(); }); b(_t("Saraya dön"), () => { takipKapat(); ver({ ok: 0 }); }); } kok.appendChild(d); d.querySelector("button").focus({ preventScroll: true }); }, ok ? 2400 : 1500); };
  const sigin = x => O.L.find(q => (q.t === "kapi" || q.t === "agac" || q.t === "araba") && Math.abs(q.x - x) < q.r), isikta = x => O.L.some(q => q.t === "fener" && Math.abs(q.x - x) < q.r);
  function adim(dt) {
    O.t += dt; O.et += dt; if (O.evre === "gir") { O.adimT = 1; if (O.et > 1.5) { O.evre = "oyun"; O.et = 0; soz(_t("Basılı tut: yürü. \"!\" çıkınca saklan!"), 4.5); } return; }
    if (O.evre !== "oyun") return;
    const yur = !!O.tut, si = sigin(O.x), is = isikta(O.x); O.sak = lerp(O.sak || 0, si && !yur ? 1 : 0, Math.min(1, dt * 9)); O.yur = lerp(O.yur, yur ? 1 : 0, Math.min(1, dt * 12));
    if (yur) { O.x = Math.min(O.ax - 14, O.x + 43 * dt); O.adim += dt; if (O.adim > 0.36) { O.adim = 0; sound("step"); const su = O.L.find(q => q.t === "su" && Math.abs(q.x - O.x) < q.r); if (su) { sound("pour"); O.sup += 13; su.sic = O.t; if (O.hal === "yuru") O.sure = Math.min(O.sure, O.ht + 0.35); } } }
    // adam: yürür → durur (işaret) → bakar → yürür
    O.ht += dt; if (O.hal === "yuru") { O.ax += N.hiz * dt; O.akt += dt; if (O.akt > 0.42) { O.akt = 0; } const kp = O.L.find(q => q.t === "kopek" && !q.hav && O.ax > q.x + 12); if (kp) { kp.hav = O.t; sound("nefes"); sound("hit"); O.sure = O.ht + 0.3; } if (O.ax >= N.boy) { O.ax = N.boy; bitir(true); } else if (O.ht > O.sure && O.ax < N.boy - 40) { O.hal = "dur"; O.ht = 0; sound("tik"); } }
    else if (O.hal === "dur") { if (O.ht > (O.kn < 2 ? 1.05 : 0.8)) { O.hal = "bak"; O.ht = 0; O.sure = 1.3 + Math.random() * 0.9; O.kn++; sound("yel"); } }
    else if (O.hal === "bak") { if (O.ht > O.sure) { O.hal = "yuru"; O.ht = 0; O.sure = 2.4 + Math.random() * 2.2; } }
    O.bak = lerp(O.bak, O.hal === "bak" ? 1 : 0, Math.min(1, dt * 10));
    // şüphe
    const ara = O.ax - O.x; let a = -9; if (O.hal === "bak") a = yur ? 150 : si ? -14 : is ? 50 : 24; else if (ara < 30) a = 46; if (a > 0 && O.hal === "bak") O.gor = Math.max(O.gor, O.sup > 45 ? 1 : 0); O.sup = Math.max(0, O.sup + a * dt); if (O.sup > 55 && O.t - (O.kal || 0) > 0.75) { O.kal = O.t; sound("kalp"); }
    if (O.sup >= 100) return bitir(false, _t("Seni gördü ve karanlığa karıştı."));
    if (ara > 172) { O.uz += dt; if (O.uz > 0.4 && (!O.soz || O.t - O.soz.a > 2)) soz(_t("İzini kaybediyorsun!"), 1.2); if (O.uz > 4) return bitir(false, _t("İzini kaybettin. Sokak bomboş.")); } else O.uz = Math.max(0, O.uz - dt);
    // üçüncü gece: arkandaki
    if (N.arka) { if (O.ax > 250) { if (O.ark < O.x - 150) O.ark = O.x - 150; if (!O.arkSoz) { O.arkSoz = 1; soz(_t("Arkanda da biri var. Bekleme!"), 2.6); sound("gok"); } O.ark += (si && !yur ? 3 : 17) * dt; if (O.x - O.ark < 14) return bitir(false, _t("Omzuna bir el dokundu. Kaçtın.")); } }
  }
  function ciz(w, h, dt) {
    const z = Math.min(h / 200, w / (w < h ? 222 : 270)), V = w / z, vh = h / z, alt = vh - YER - (vh > 260 ? vh * 0.24 : 32); let hedef = O.x - V * 0.3; if (O.evre === "gir") hedef = lerp(O.ax - V * 0.5, hedef, yum(k01((O.et - 0.6) / 0.9))); if (O.evre === "son") hedef = O.ok ? O.ax - V * 0.45 : hedef; O.cam = O.cam == null || O.evre === "gir" ? hedef : lerp(O.cam, hedef, Math.min(1, dt * 4)); const cam = O.cam, t = O.t + (O.evre === "son" ? O.et : 0), a = cam - 10, b = cam + V + 10;
    c.setTransform(cv.width / w * z, 0, 0, cv.width / w * z, 0, 0); kut(c, grd(c, 0, alt + YER, ...N.gok), 0, 0, V, vh); c.translate(0, alt); for (let i = 0; i < 50 && n !== 2; i++) if (!N.yagmur || i % 5 === 0) oval(c, `rgba(230,236,255,${0.3 + 0.5 * rnd(i) * (0.7 + 0.3 * Math.sin(t * 2 + i))})`, rnd(i + 5) * V, -alt + rnd(i + 60) * (alt + 90), 0.8, 0.8);
    const mx = V * 0.74, my = Math.max(-alt + 34, 26); isik(c, mx, my, 90, n ? 0.25 : 0.5, "190,206,255"); oval(c, n === 2 ? "#a8a6b8" : "#e8ecf8", mx, my, 15, 15); oval(c, "rgba(140,154,190,.45)", mx - 4, my - 3, 3.4, 2.6); oval(c, "rgba(140,154,190,.4)", mx + 5, my + 4, 4.4, 3.4);
    for (let i = 0; i < 5; i++) oval(c, "rgba(30,34,64,.5)", ((i * 90 + t * 3) % (V + 160)) - 80, -10 + i * 14 - (i % 2) * 40, 60, 8);
    c.save(); c.translate(-cam * 0.25, 0); for (let i = Math.floor((cam * 0.25 - 80) / 74); i < (cam * 0.25 + V + 80) / 74; i++) { const x = i * 74, r = "#1a1d3a"; oval(c, r, x + 30, 146, 40, 26 + rnd(i) * 14); kut(c, r, x - 12, 128, 100, 40); if (((i % 4) + 4) % 4 === 1) { kut(c, r, x + 74, 52, 6, 100); yol(c, r, [[x + 72, 54], [x + 77, 34], [x + 82, 54]]); kut(c, r, x + 71, 76, 12, 3); } } c.restore();
    c.translate(-cam, 0); for (let i = Math.floor(a / 100) - 1; i * 100 < b + 40; i++) ev(c, i * 100 + rnd(i + 4) * 8, i, t, n);
    kut(c, grd(c, YER - 14, YER + 60, "#4a4662", "#171426"), a, YER - 14, V + 20, vh); for (let i = Math.floor(a / 15); i * 15 < b; i++) for (let r = 0; r < 4; r++) oval(c, `rgba(${n === 1 ? "130,150,190" : "110,104,140"},${0.17 - r * 0.02})`, i * 15 + (r % 2) * 7.5, YER - 8 + r * 11, 6, 3);
    for (const q of O.L) { if (q.x < a - 40 || q.x > b + 40) continue; if (q.t === "su") { oval(c, "#25304e", q.x, YER + 3, q.r, 4.4); oval(c, "rgba(170,190,240,.45)", q.x - 2, YER + 2, q.r * 0.6, 1.6); if (q.sic && t - q.sic < 0.6) for (let k = 0; k < 6; k++) { const u = (t - q.sic) / 0.6; oval(c, `rgba(200,220,255,${1 - u})`, q.x + (k - 2.5) * 5 * (0.5 + u), YER - Math.sin(u * Math.PI) * 14, 1.2, 1.8); } } }
    for (const q of O.L) { if (q.x < a - 50 || q.x > b + 50) continue; if (q.t === "kapi") siginak(c, q, t); if (q.t === "fener") { const f = 1 + 0.05 * Math.sin(t * 9 + q.x); cizgi(c, "#14101c", 2.6, [[q.x, YER - 6], [q.x, YER - 74], [q.x + 9, YER - 78]]); kut(c, "#ffd070", q.x + 5, YER - 76, 8, 10); cizgi(c, "#14101c", 1.2, [[q.x + 4, YER - 77], [q.x + 14, YER - 77]]); isik(c, q.x + 9, YER - 71, 44 * f, 0.55); yol(c, "rgba(255,206,120,.13)", [[q.x + 5, YER - 66], [q.x + 13, YER - 66], [q.x + q.r + 4, YER + 6], [q.x - q.r, YER + 6]]); oval(c, "rgba(255,206,120,.2)", q.x + 2, YER + 4, q.r, 6); } }
    // varılan han
    { const x = N.boy + 26; if (x < b + 80) { kut(c, "#2e2a3e", x - 60, YER - 128, 150, 116); for (let k = 0; k < 7; k++) kut(c, "#2e2a3e", x - 60 + k * 22, YER - 137, 13, 10); kemer(c, "#080610", x, YER - 10, 24, 84); const ac = O.evre === "son" && O.ok ? yum(k01((O.et - 0.5) / 0.7)) : 0; if (ac) { c.save(); c.globalAlpha = ac; kemer(c, "#ffb850", x, YER - 10, 21 , 78); isik(c, x, YER - 40, 90, 0.6); if (n === 1) for (let k = 0; k < 2; k++) person(c, x + 3 + k * 13, YER - 8, 34 - k * 5, { act: "stand", robe: k ? "#7a5a3a" : "#4a6a7a", hat: "takke", dir: -1, t, seed: k }); c.restore(); } } }
    const S1 = 62, kac = O.evre === "son" && !O.ok ? O.et * 120 : 0; const adC = () => { const gir = O.evre === "son" && O.ok ? k01((O.et - 0.9) / 1.2) : 0; c.save(); c.globalAlpha = 1 - (n === 2 ? 0 : gir * 0.85) - k01(kac / 130); adam(c, O.ax + gir * 24 + kac, YER, S1 + 4, t, O.hal === "yuru" && O.evre !== "son" || kac > 0 || O.evre === "gir" || (gir > 0 && gir < 1), 1, O.bak); c.restore(); };
    // sen: sığınakta arkaya çekilir ve kararırsın
    const sk = O.sak || 0; c.save(); c.globalAlpha = 1 - sk * 0.5; person(c, O.x, YER - sk * 7, S1 - 6 - sk * 3, { ...look, act: O.tut && O.evre === "oyun" || kac ? "walk" : "stand", dir: kac ? -1 : 1, t: t * 1.25, robe: look.robe || "#2f6b55" }); c.restore(); if (sk > 0.4 && O.evre === "oyun") { c.save(); c.globalAlpha = sk; oval(c, "rgba(130,200,255,.16)", O.x, YER - 30, 24, 38); c.restore(); }
    for (const q of O.L) { if (q.x < a - 50 || q.x > b + 50) continue; if (q.t === "agac" || q.t === "araba") { c.save(); if (Math.abs(q.x - O.x) < q.r) c.globalAlpha = 0.72; siginak(c, q, t); c.restore(); } if (q.t === "kopek") { const hv = q.hav && t - q.hav < 1.6, k = hv ? Math.abs(Math.sin(t * 14)) * 2.4 : 0; oval(c, "#3a2c24", q.x, YER - 9, 10, 5); for (const u of [-7, 6]) kut(c, "#3a2c24", q.x + u, YER - 8, 2.4, 9); oval(c, "#4a3a2e", q.x + 9, YER - 15 - k, 5, 4.4); yol(c, "#2a1e18", [[q.x + 6, YER - 18 - k], [q.x + 5, YER - 24 - k], [q.x + 10, YER - 19 - k]]); cizgi(c, "#3a2c24", 2, [[q.x - 9, YER - 11], [q.x - 14, YER - 17 + Math.sin(t * 9) * 2]]); if (hv) for (let r = 1; r < 4; r++) { c.strokeStyle = "rgba(255,230,170,.7)"; c.lineWidth = 1.3; c.beginPath(); c.arc(q.x + 15, YER - 16, r * 5, -0.6, 0.6); c.stroke(); } } }
    adC();
    if (N.arka && O.arkSoz) { const ac = O.evre === "son" && O.ok ? 1 : 0, x = ac ? lerp(O.ark, O.x - 34, yum(k01(O.et / 1.4))) : O.ark; if (ac && O.et > 1.5) person(c, x, YER, S1 + 2, { act: "stand", robe: "#7a2a2a", hat: "bork", beard: "#5a4a3a", dir: 1, t }); else adam(c, x, YER, S1 + 2, t, true, 1, 0, 0, ["#26222e", "#0c0a12"]); }
    // yağmur, sis
    if (N.yagmur) for (let i = 0; i < (az ? 24 : 70); i++) { const x = a + ((rnd(i) * (V + 60) - t * 60) % (V + 60) + V + 60) % (V + 60), y = -alt + ((rnd(i + 30) + t * (1.5 + rnd(i + 8))) % 1) * (vh + 10); cizgi(c, "rgba(180,200,240,.32)", 0.8, [[x, y], [x - 3, y + 10]]); }
    for (let i = 0; i < 6; i++) { const x = a + ((i * 83 + t * (4 + i)) % (V + 200)) - 100; const g = c.createRadialGradient(x, YER - 6, 0, x, YER - 6, 85); g.addColorStop(0, `rgba(170,176,214,${N.sis})`); g.addColorStop(1, "rgba(170,176,214,0)"); c.save(); c.translate(0, (YER - 6) * 0.68); c.scale(1, 0.32); c.fillStyle = g; c.fillRect(x - 85, YER - 91, 170, 170); c.restore(); }
    // adamın üstündeki işaret ve bakışı
    if (O.evre === "oyun") { if (O.hal === "dur") { const q = 1 + 0.25 * Math.sin(O.ht * 22); c.save(); c.translate(O.ax, YER - 78); c.scale(q, q); c.font = '700 42px "Cormorant Garamond",serif'; c.textAlign = "center"; c.lineWidth = 7; c.strokeStyle = "#5a0c10"; c.strokeText("!", 0, 0); c.fillStyle = "#ffd25a"; c.fillText("!", 0, 0); c.restore(); }
      if (O.bak > 0.3) { const g = c.createLinearGradient(O.ax, 0, O.ax - 180, 0); g.addColorStop(0, `rgba(255,120,70,${0.42 * O.bak})`); g.addColorStop(1, "rgba(255,90,50,0)"); yol(c, g, [[O.ax - 5, YER - 60], [O.ax - 180, YER - 96], [O.ax - 180, YER + 14]]); } }
    // ---- ekran üstü
    c.setTransform(cv.width / w, 0, 0, cv.width / w, 0, 0); { const g = c.createRadialGradient(w / 2, h * 0.6, Math.min(w, h) * 0.35, w / 2, h * 0.55, Math.max(w, h) * 0.66); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, O.sup > 40 ? `rgba(${lerp(6, 120, k01((O.sup - 40) / 60)) | 0},4,14,.82)` : "rgba(4,3,12,.72)"); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    if (O.evre === "oyun") {
      // göz: şüphe arttıkça açılır · altta yol
      const x = 38 + (w > h ? 6 : 0), y = 32, k = k01(O.sup / 100), ac = 3 + k * 11; c.fillStyle = "rgba(8,5,16,.6)"; c.beginPath(); c.roundRect(x - 28, y - 20, Math.min(230, w * 0.5), 40, 20); c.fill(); c.fillStyle = k > 0.6 ? "#ffd9c8" : "#e8e0d0"; c.beginPath(); c.moveTo(x - 19, y); c.quadraticCurveTo(x, y - ac * 1.7, x + 19, y); c.quadraticCurveTo(x, y + ac * 1.7, x - 19, y); c.fill(); c.save(); c.clip(); oval(c, k > 0.6 ? "#c8281c" : "#6a4a9a", x, y, 8, 8); oval(c, "#0a0408", x, y, 3.6, 3.6); c.restore();
      const bx = x + 32, bw = Math.min(230, w * 0.5) - 74; c.fillStyle = "rgba(255,255,255,.16)"; c.beginPath(); c.roundRect(bx, y - 4, bw, 8, 4); c.fill(); if (k > 0.01) { c.fillStyle = k > 0.6 ? "#ff4a34" : k > 0.3 ? "#ffb04a" : "#b8a0e0"; c.beginPath(); c.roundRect(bx, y - 4, Math.max(8, bw * k), 8, 4); c.fill(); }
      const px = w * 0.3, pw = w * 0.4, py = h - 15; c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.roundRect(px, py - 2, pw, 4, 2); c.fill(); oval(c, "#ffb850", px + pw, py, 6, 6); oval(c, "#c8a078", px + pw * k01(O.ax / N.boy), py, 5, 5); oval(c, "#5ad0a0", px + pw * k01(O.x / N.boy), py, 5, 5); if (N.arka && O.arkSoz) oval(c, "#e84a3a", px + pw * k01(O.ark / N.boy), py, 5, 5);
      if (O.sak > 0.5 && O.hal === "bak") yaz(c, w / 2, h * 0.24, _t("Saklandın"), "#a8dcff", Math.min(h * 0.09, w * 0.075), 1);
      else if (O.soz) { const u = O.t - O.soz.a; if (u < O.soz.s) yaz(c, w / 2, h * (w > h ? 0.24 : 0.2), O.soz.t, "#ffe9b0", Math.min(h * 0.085, w * 0.07), Math.min(1, u * 5, (O.soz.s - u) * 3)); }
    } else if (O.evre === "gir") yaz(c, w / 2, h * 0.3, N.ad(), "#ffe9b0", Math.min(h * 0.16, w * 0.13), Math.min(1, O.et * 3, (1.5 - O.et) * 4));
    if (O.evre === "son" && !O.ok) { c.fillStyle = `rgba(4,2,8,${0.55 * k01(O.et)})`; c.fillRect(0, 0, w, h); }
  }
  function yaz(c, x, y, s, r, b, o) { c.save(); c.globalAlpha = Math.max(0, o); c.font = `700 ${b}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle"; const w = c.measureText(s).width, m = cv.clientWidth * 0.92; c.translate(x, y); if (w > m) c.scale(m / w, m / w); c.lineWidth = b * 0.18; c.lineJoin = "round"; c.strokeStyle = "rgba(10,4,12,.9)"; c.strokeText(s, 0, 0); c.fillStyle = r; c.fillText(s, 0, 0); c.restore(); }
  let on = performance.now(); const don = z => { if (cur !== me) return; me.raf = requestAnimationFrame(don); let dt = Math.min(0.1, Math.max(0, (z - on) / 1000)); on = z; const D = dt; if (O.evre !== "son") while (dt > 0) { const k = Math.min(dt, 1 / 60); adim(k); dt -= k; } else O.et += dt; const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } ciz(w, h, D); }; me.raf = requestAnimationFrame(don);
  const bas = e => { if (e.target.closest && e.target.closest("button")) return; e.preventDefault(); O.tut = 1; }, birak = () => { O.tut = 0; }; kok.addEventListener("pointerdown", bas); kok.addEventListener("pointerup", birak); kok.addEventListener("pointercancel", birak); kok.addEventListener("pointerleave", birak); kok.addEventListener("contextmenu", e => e.preventDefault());
  me.kd = e => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); kok.querySelector(".tk-x").click(); } else if ([" ", "ArrowRight", "d"].includes(e.key) && O.evre !== "son") { e.preventDefault(); e.stopImmediatePropagation(); O.tut = 1; } }; me.ku = e => { if ([" ", "ArrowRight", "d"].includes(e.key)) O.tut = 0; }; addEventListener("keydown", me.kd, true); addEventListener("keyup", me.ku, true);
  window.__tk = { O, adim, bitir, sigin, isikta }; sound("yel"); sound("davul");
  return new Promise(r => { ver = r; kok.querySelector(".tk-x").onclick = () => { takipKapat(); r(null); }; });
}

// ---- hikâye
async function takipGece() {
  const k = S.w.takip || (S.w.takip = { n: 0, son: -1 }), n = Math.min(2, k.n), r = await takipAc(n); if (!r) return null;
  k.son = bugun(); addFatigue(1, 3); if (!r.ok) { save(); return _t("Saraya eli boş döndün. Yarın gece yine çıkacak."); }
  k.n = n + 1; growTrait("gozlem", r.temiz ? 1.6 : 1); growTrait("cesaret", 0.8); if (r.temiz) addCounter("takip_temiz"); let s;
  if (n === 0) { journal(_t("Kukuletalı adam her gece boş hana koca bir çuval taşıyor."), "gozlem", ["sir", "gece"]); s = _t("Kapı kapandı. İçeriden fısıltılar geliyordu.\n\nYarın gece yine çıkacak."); }
  else if (n === 1) { journal(_t("Çuvalın içinde ekmek var. Handa çocuklar yaşıyor."), "gozlem", ["sir", "gece"]); s = _t("Yerde bir pide kalmış, hâlâ sıcak. Bu, saray mutfağının pidesi.\n\nBir gece daha gerek."); }
  else s = await sonu(k);
  save(); return s;
}
function sonu(k) {
  k.bitti = bugun(); addCounter("takip_bitti"); growTrait("gozlem", 2); changeRel("ferhad", "guven", 3); journal(_t("Kukuletalı adam Aşçıbaşı Hüseyin Usta'ymış. Her gece yetimlere ekmek taşıyor."), "dogrulanmis", ["sir", "gece"]);
  return new Promise(ver => callout({ key: "takip_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Hüseyin Usta!"), text: _t("Aşçıbaşı her gece yetimlere saraydan ekmek taşıyormuş. Ferhad Ağa seni korumak için peşindeymiş."), art: sonArt, buttons: [
    { text: _t("Ona yardım et"), main: true, fn: () => { changeRel("huseyin", "sevgi", 10); changeRel("huseyin", "guven", 8); growTrait("sosyal", 3); addCounter("yetim"); ver(_t("Ertesi gece çuvalın bir ucundan sen tuttun.\n\nÇocuklar artık adını biliyor.")); } },
    { text: _t("Sırrını sakla"), fn: () => { changeRel("huseyin", "guven", 12); changeRel("ferhad", "saygi", 4); growTrait("siyasi", 3); ver(_t("Başını eğip karanlığa çekildin. Usta seni gördü, gözleri doldu.\n\nBu mutfakta artık sana hayır diyen çıkmaz.")); } },
    { text: fatherAway() ? _t("Annene anlat") : _t("Babana anlat"), fn: () => { const b = fatherAway() ? "anne" : "baba"; changeRel(b, "saygi", 8); changeRel("huseyin", "guven", -4); earn(60, _t("Yetimlere bakan şehzade")); ver(_t("Sabah hanın kapısına iki araba erzak yanaştı.\n\nHüseyin Usta artık gizlenmiyor.")); } },
  ] }));
}
function sonArt(c, w, h, t) {
  kut(c, grd(c, 0, h, "#2c1c1c", "#120a10"), 0, 0, w, h); isik(c, w / 2, h * 0.6, Math.max(w, h) * 0.6, 0.6 + 0.05 * Math.sin(t * 7)); for (let i = 0; i < 6; i++) kemer(c, "rgba(20,10,12,.5)", w * (i + 0.5) / 6, h * 0.86, w * 0.06, h * 0.7); kut(c, "#1c1014", 0, h * 0.86, w, h * 0.14);
  drawTalker(c, w * 0.5, h * 1.06, h * 1.02, "huseyin", { expr: "mutlu", exprT: 9, t, seed: 1, talk: 0, dir: 1 }); [[0.13, "#4a6a7a"], [0.25, "#8a4a3a"], [0.76, "#5a7a4a"], [0.88, "#7a6a3a"]].forEach(([x, r], i) => person(c, w * x, h * 0.97, h * (0.46 + (i % 2) * 0.07), { act: i % 2 ? "stand" : "talk", robe: r, hat: i === 2 ? "none" : "takke", dir: x < 0.5 ? 1 : -1, t, seed: i }));
}
function cagriArt(c, w, h, t) { kut(c, grd(c, 0, h, "#0b1030", "#3a3f6e"), 0, 0, w, h); isik(c, w * 0.76, h * 0.26, h * 0.6, 0.5, "190,206,255"); oval(c, "#e8ecf8", w * 0.76, h * 0.26, h * 0.1, h * 0.1); kut(c, "#1a1830", 0, h * 0.3, w * 0.42, h * 0.6); kemer(c, "#07060e", w * 0.24, h * 0.9, w * 0.07, h * 0.48); kut(c, "#26233c", 0, h * 0.86, w, h * 0.14); const x = w * (0.3 + 0.32 * ((t * 0.12) % 1)); adam(c, x, h * 0.94, h * 0.62, t, true, 1, 0); isik(c, w * 0.1, h * 0.55, h * 0.3, 0.5); }
async function oyna(sc) { const s = await takipGece(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Gece"), minutes: 40, kind: "sakin", mental: 0, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "avlu" && R.takip) { R.takip = 0; if (takipVar()) setTimeout(() => R.scene && !takipOn() && oyna(sc), 350); } return null; });
sceneExtras.push((sc, yer) => yer !== "avlu" || !takipVar() ? null : { text: "★ " + (T() && T().n ? _t("Kukuletalı adam yine çıktı: izle") : _t("Kukuletalı adamın peşine düş")), fn: () => oyna(sc) });
let soylendi = -1;
minuteListeners.push(m => {   // akşam bir kez haber ver
  if (m < 1230 || m > 1380 || !takipVar() || soylendi === dayIndex() || R.scene || S.p.state !== "uyanik" || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex();
  callout({ key: "takip", kind: "call", kicker: _t("Gece"), title: T() && T().n ? _t("Kukuletalı adam yine çıktı") : _t("Avludan biri süzüldü"), art: cagriArt, buttons: [{ text: _t("Peşine düş"), main: true, fn: () => { R.takip = 1; hooks.goPlace && hooks.goPlace("avlu"); } }, { text: _t("Bırak gitsin"), fn: () => {} }] });
});
export const TAKIP_TEST = { GECE, takipGece, cagriArt, sonArt };
