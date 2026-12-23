// Mahya (1.50): Ramazan gecesi Süleymaniye'nin iki minaresi arasına ip gerilir, kandilleri padişah parmağıyla yakar.
// Yılda bir. Üç şekil var: lale halkın, kayık denizcilerin, hilal ulemanın gönlünü alır. Rüzgâr arada kandil söndürür.
import { _t, isEN } from "./i18n.js";
import { logEv } from "./realm.js";
import { scaledCost, courtFx as fx } from "./court.js";
import { ramazanAyi } from "./elci.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { person } from "./life.js";
import { H as H0 } from "./flat.js";
import { has as rnd, k01, cik, azHareket } from "./canli.js";

const TAU = Math.PI * 2, SURE = 26;
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
export const mahyaVar = g => !!(g.court && g.court.sehzade && g.court.mahyaY !== g.y && g.owner.istanbul === "osm" && !(g.court.pad && g.court.pad.sefer && g.court.pad.sefer.sultan) && ramazanAyi(g.y) === g.m);
export const mahyaBedel = g => scaledCost(g, 3);
export const SEKIL = {
  lale: { i: "🌷", ad: () => _t("Lale"), kim: () => _t("Halk"), k: "reaya", m: [
    "...#..#..#...",
    "...##.#.##...",
    "...#######...",
    "...#######...",
    "....#####....",
    "......#......",
    "...#..#..#...",
    "....#####...."] },
  kayik: { i: "⛵", ad: () => isEN ? "Boat" : "Kayık", kim: () => _t("Denizciler"), k: "asker", m: [
    "......#......",
    "......##.....",
    "......###....",
    "......####...",
    "......#......",
    "#...........#",
    ".#.........#.",
    "..#########.."] },
  hilal: { i: "🌙", ad: () => _t("Hilal"), kim: () => _t("Ulema"), k: "ulema", m: [
    "....####.....",
    "..###........",
    ".###.....#...",
    ".##.....###..",
    ".##......#...",
    ".###.........",
    "..###........",
    "....####....."] },
};
export function mahyaYaz(g, s, p) {
  const C = g.court, S = SEKIL[s], E = []; C.mahyaY = g.y; g.c.osm.gold -= mahyaBedel(g);
  const v = p >= 0.95 ? 9 : p >= 0.6 ? 6 : 3; adl(g, S.k, v); E.push([S.i, S.kim(), v]);
  if (s === "kayik") for (const f of g.fleets) if (f.o === "osm" && f.mor != null) f.mor = clamp(f.mor + v / 100, 0.1, 1);
  const san = p >= 0.95 ? 4 : p >= 0.6 ? 2 : 0; if (san) { fx.pres(g, san); fx.unrest(g, -0.01); E.push(["⭐", _t("Şan"), san]); }
  logEv(g, _t("Süleymaniye'de mahya"), p >= 0.6 ? _t("İki minare arasında kandiller yandı. Şehir sahura kadar uyumadı.") : _t("Mahyanın yarısı karanlık kaldı ama halk yine de sevindi."), "hukumdar", ["osm"]);
  return E;
}

const CSS = `
#mh{position:fixed;inset:0;z-index:2147480440;background:#070b1e;color:#F4E7CC;font-family:"Cormorant Garamond",Georgia,serif;-webkit-user-select:none;user-select:none;touch-action:none}
#mh canvas{position:absolute;inset:0;width:100%;height:100%}
#mh button{font:700 18px "Cormorant Garamond",Georgia,serif;color:#F4E7CC;background:rgba(30,14,44,.9);border:1px solid #b8923a;border-radius:14px;min-height:48px;padding:6px 18px;cursor:pointer}
#mh .mh-c{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));min-width:48px;padding:0}
#mh .mh-s{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;gap:10px;justify-content:center;padding:0 10px}
#mh .mh-s button{display:flex;flex-direction:column;align-items:center;gap:1px;flex:0 1 150px;line-height:1.1}#mh .mh-s i{font-style:normal;font-size:28px}#mh .mh-s small{font-size:14px;opacity:.85}
#mh h2{position:absolute;left:60px;right:60px;top:max(12px,env(safe-area-inset-top));margin:0;text-align:center;font-size:clamp(20px,5.6vw,26px);color:#ffe6ae;text-shadow:0 2px 8px #000;pointer-events:none}
#mh .mh-r{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;animation:mhg .5s}#mh .mh-r span{background:rgba(20,10,32,.88);border-radius:99px;padding:8px 16px;font-size:19px;font-weight:700}#mh .mh-r em{font-style:normal;color:#b8e08a}#mh .mh-r button{background:#8c2430;border-color:#E8C27A;min-width:140px}
@keyframes mhg{from{opacity:0;transform:translateY(20px)}}
#mh button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
`;
let cur = null;
export const mahyaOn = () => !!cur;
export function mahyaKapat() { if (cur) { const c = cur; cur = null; c.kok.remove(); } }
// Söz: null (vazgeçti, hiçbir şey olmadı) ya da { s, p }
export function mahyaAc(g) {
  mahyaKapat(); if (!document.getElementById("mh-css")) { const s = document.createElement("style"); s.id = "mh-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"), me = cur = { kok }; kok.id = "mh"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Mahya"));
  kok.innerHTML = `<canvas></canvas><h2>${_t("Bu gece ne yazalım?")}</h2><button type="button" class="mh-c" aria-label="${_t("Kapat")}">✕</button><div class="mh-s">${Object.entries(SEKIL).map(([k, S]) => `<button type="button" data-s="${k}"><i>${S.i}</i><span>${S.ad()}</span><small>${S.kim()}</small></button>`).join("")}</div>`;
  document.body.appendChild(kok); sound("chime"); const cv = kok.querySelector("canvas"), h2 = kok.querySelector("h2"), O = { L: [], t0: 0, el: null, bit: 0, s: null, ruz: 0, kiv: [] }; me.O = O;
  return new Promise(ver => {
    const bitir = r => { if (cur !== me) return; mahyaKapat(); ver(r); };
    kok.querySelector(".mh-c").onclick = () => bitir(null);
    kok.querySelectorAll("[data-s]").forEach(b => b.onclick = () => { O.s = b.dataset.s; const M = SEKIL[O.s].m; O.L = []; M.forEach((r, j) => [...r].forEach((c, i) => c === "#" && O.L.push({ i, j, on: 0 }))); O.t0 = performance.now(); O.gost = 1; kok.querySelector(".mh-s").remove(); kok.querySelector(".mh-c").remove(); h2.textContent = _t("Parmağınla kandilleri yak"); sound("chime"); });
    const son = () => {
      const p = O.L.filter(l => l.on).length / O.L.length; O.bit = performance.now(); O.p = p; h2.textContent = p >= 0.95 ? _t("Maşallah! Gökyüzü konuştu.") : p >= 0.6 ? _t("Şehir başını göğe kaldırdı.") : _t("Rüzgâr bu gece kazandı."); sound(p >= 0.6 ? "alkis" : "toll"); const E = mahyaYaz(g, O.s, p); O.sonuc = 1;
      setTimeout(() => { if (cur !== me) return; const d = document.createElement("div"); d.className = "mh-r"; d.innerHTML = E.map(e => `<span>${e[0]} ${e[1]} <em>+${e[2]}</em></span>`).join("") + `<button type="button">${_t("Devam")}</button>`; kok.appendChild(d); const b = d.querySelector("button"); b.onclick = () => bitir({ s: O.s, p }); b.focus({ preventScroll: true }); }, azHareket() ? 300 : 1500);
    };
    const yak = (x, y) => { if (!O.s || O.bit) return; const r = O.ar * 0.62; for (const l of O.L) if (!l.on && Math.hypot(l.x - x, l.y - y) < r) { l.on = performance.now(); O.gost = 0; for (let k = 0; k < 4; k++) O.kiv.push({ x: l.x, y: l.y, at: l.on, a: rnd(k + l.i) * TAU }); if (!O.ses || l.on - O.ses > 90) { O.ses = l.on; sound("click"); } } if (O.L.every(l => l.on)) son(); };
    const git = e => { const [ox, oy] = O.el || [e.clientX, e.clientY], n = Math.max(1, Math.ceil(Math.hypot(e.clientX - ox, e.clientY - oy) / 8)); for (let i = 1; i <= n; i++) yak(ox + (e.clientX - ox) * i / n, oy + (e.clientY - oy) * i / n); O.el = [e.clientX, e.clientY]; };
    kok.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; O.el = null; O.bas = 1; git(e); }); kok.addEventListener("pointermove", e => { if (O.bas) git(e); }); const birak = () => { O.bas = 0; O.el = null; }; kok.addEventListener("pointerup", birak); kok.addEventListener("pointercancel", birak);
    // klavye: boşluk sıradaki kandili yakar
    const tus = e => { if (cur !== me) return removeEventListener("keydown", tus); if (e.key === " " && O.s && !O.bit) { e.preventDefault(); const l = O.L.find(q => !q.on); if (l) yak(l.x, l.y); } else if (e.key === "Escape" && !O.s) bitir(null); }; addEventListener("keydown", tus);
    const don = now => {
      if (cur !== me) return; requestAnimationFrame(don); const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
      if (O.s && !O.bit) { const u = (now - O.t0) / 1000; if (u > 7 + O.ruz * 7 && O.ruz < 2) { O.ruz++; O.ruzAt = now; sound("yel"); const Y = O.L.filter(l => l.on); for (let k = 0; k < Math.min(3, Y.length); k++) Y[Math.floor(Math.random() * Y.length)].on = 0; } if (u > SURE) son(); }
      const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); ciz(c, w, h, now, O);
    };
    requestAnimationFrame(don); if (typeof window !== "undefined") window.__mh = me;
  });
}
function ciz(c, w, h, now, O) {
  const t = now / 1000, dik = h > w, yer = h * (dik ? 0.76 : 0.84), en = dik ? w * 0.76 : Math.min(w * 0.6, h * 0.92), mx = w / 2, ust = dik ? h * 0.2 : h * 0.14, ov = (r, x, y, a, b) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b || a, 0, 0, TAU); c.fill(); };
  const g = c.createLinearGradient(0, 0, 0, yer); g.addColorStop(0, "#070b24"); g.addColorStop(0.65, "#1c2350"); g.addColorStop(1, "#5a3a5a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 110; i++) ov(`rgba(255,250,225,${0.35 + 0.45 * Math.sin(t * 1.6 + i * 2.7)})`, rnd(i) * w, rnd(i + 200) * yer * 0.8, rnd(i + 400) * 1.3 + 0.4);
  { const x = w * (dik ? 0.84 : 0.1), y = h * (dik ? 0.13 : 0.24), r = Math.min(w, h) * 0.05; const m = c.createRadialGradient(x, y, 0, x, y, r * 4); m.addColorStop(0, "rgba(255,240,200,.35)"); m.addColorStop(1, "rgba(255,240,200,0)"); c.fillStyle = m; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); c.fillStyle = "#fff2cc"; c.beginPath(); c.ellipse(x, y, r, r, 0.4, Math.PI / 2, -Math.PI / 2); c.ellipse(x, y, r * 0.5, r, 0.4, -Math.PI / 2, Math.PI / 2, true); c.fill(); }
  H0.hills(c, "#232048", -10, yer - h * 0.05, w + 20, h * 0.06, 2.2);
  for (let i = 0; i < 34; i++) { const x = (i + 0.4) / 34 * w, b = h * (0.05 + rnd(i + 3) * 0.05); c.fillStyle = "#1a1636"; c.fillRect(x - w * 0.018, yer - b, w * 0.036, b + 4); c.beginPath(); c.moveTo(x - w * 0.022, yer - b); c.lineTo(x, yer - b - h * 0.03); c.lineTo(x + w * 0.022, yer - b); c.fill(); if (rnd(i + 70) > 0.3) { c.fillStyle = `rgba(255,190,90,${0.6 + 0.3 * Math.sin(t * 3 + i)})`; c.fillRect(x - 2, yer - b * 0.6, 4, 6); } }
  // cami: gövde, kubbeler, iki uzun minare
  const S = en / 2, s = dik ? S : S * 0.5, dol = O.L.length ? O.L.filter(l => l.on).length / O.L.length : 0, tas = "#8a83a4", koy = "#5d5880", ku = "#4a5684"; const kubbe = (x, y, r) => { const k = c.createLinearGradient(x - r, 0, x + r, 0); k.addColorStop(0, "#7484b4"); k.addColorStop(0.5, ku); k.addColorStop(1, "#2e3660"); c.fillStyle = k; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.fill(); c.fillStyle = "#e3b54a"; c.fillRect(x - 1, y - r - r * 0.24, 2, r * 0.26); ov("#e3b54a", x, y - r - r * 0.24, Math.max(1.6, r * 0.05)); };
  c.fillStyle = koy; c.fillRect(mx - S, yer - S * 0.13, S * 2, S * 0.13); for (let i = 0; i < 12; i++) ov("rgba(255,200,110,.7)", mx - S * 0.92 + i * S * 0.167, yer - S * 0.06, S * 0.016, S * 0.03);
  c.fillStyle = tas; c.fillRect(mx - s * 0.78, yer - s * 0.3, s * 1.56, s * 0.3); c.fillStyle = koy; c.fillRect(mx - s * 0.78, yer - s * 0.3, s * 1.56, s * 0.022); for (const q of [-0.62, 0.62]) kubbe(mx + q * s, yer - s * 0.3, s * 0.13); for (const q of [-0.36, 0.36]) { c.fillStyle = tas; c.fillRect(mx + q * s - s * 0.19, yer - s * 0.36, s * 0.38, s * 0.1); kubbe(mx + q * s, yer - s * 0.36, s * 0.18); } c.fillStyle = tas; c.fillRect(mx - s * 0.34, yer - s * 0.46, s * 0.68, s * 0.2); for (let i = 0; i < 9; i++) ov("rgba(255,200,100,.9)", mx - s * 0.28 + i * s * 0.07, yer - s * 0.42, s * 0.012, s * 0.02); kubbe(mx, yer - s * 0.46, s * 0.33);
  for (let i = 0; i < 9; i++) { const x = mx - s * 0.66 + i * s * 0.165; c.fillStyle = i === 4 ? "#2a1c30" : `rgba(255,190,90,${0.75 + 0.15 * Math.sin(t * 2 + i)})`; c.beginPath(); c.moveTo(x - s * 0.04, yer - s * 0.06); c.lineTo(x - s * 0.04, yer - s * 0.16); c.quadraticCurveTo(x, yer - s * 0.23, x + s * 0.04, yer - s * 0.16); c.lineTo(x + s * 0.04, yer - s * 0.06); c.fill(); }
  const nx = [mx - S, mx + S], mw = S * 0.045; for (const x of nx) { const k = c.createLinearGradient(x - mw, 0, x + mw, 0); k.addColorStop(0, "#b0a8c4"); k.addColorStop(1, "#5a5478"); c.fillStyle = k; c.fillRect(x - mw, ust, mw * 2, yer - ust); c.fillStyle = ku; c.beginPath(); c.moveTo(x - mw * 1.25, ust); c.lineTo(x, ust - S * 0.24); c.lineTo(x + mw * 1.25, ust); c.fill(); for (const q of [0.12, 0.42]) { const y = ust + (yer - ust) * q; c.fillStyle = "#a098b8"; c.fillRect(x - mw * 1.8, y, mw * 3.6, mw * 0.9); for (let i = 0; i < 6; i++) ov(`rgba(255,206,110,${0.75 + 0.25 * Math.sin(t * 5 + i + x)})`, x - mw * 1.5 + i * mw * 0.6, y - 2, 2, 2.6); } }
  // ipler ve kandiller
  const N = 13, R = 8, bas = ust + (yer - ust) * 0.13, ara = O.ar = Math.min((en - mw * 6) / N, (yer - s * 0.92 - bas) / R), al = ara * 0.9, x0 = mx - ara * (N - 1) / 2, es = O.ruzAt ? Math.max(0, 1 - (now - O.ruzAt) / 1600) : 0, sal = azHareket() ? 0 : Math.sin(t * 1.3) * 1.5 + Math.sin(t * 9) * 7 * es;
  for (const y of [bas - al * 0.7]) { c.strokeStyle = "rgba(230,220,250,.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(nx[0], y - al * 0.2); c.quadraticCurveTo(mx, y + al * 0.7, nx[1], y - al * 0.2); c.stroke(); }
  if (!O.s) { const S = Object.values(SEKIL)[Math.floor(t / 1.8) % 3], u = k01((t / 1.8 % 1) * 4) * k01((1 - t / 1.8 % 1) * 5); S.m.forEach((r, j) => [...r].forEach((q, i) => q === "#" && ov(`rgba(255,214,120,${0.4 * u})`, x0 + i * ara, bas + j * al, ara * 0.17))); }
  for (const l of O.L) { l.x = x0 + l.i * ara + sal * (0.4 + l.j * 0.12); l.y = bas + l.j * al + Math.sin(l.i / (N - 1) * Math.PI) * al * 0.25; c.strokeStyle = "rgba(220,210,240,.16)"; c.beginPath(); c.moveTo(x0 + l.i * ara, bas - al * 0.55); c.lineTo(l.x, l.y); c.stroke(); if (l.on) { const u = k01((now - l.on) / 260), f = 0.85 + 0.15 * Math.sin(t * 9 + l.i * 3 + l.j), r = ara * (O.bit ? 0.85 : 0.68) * f * u; const k = c.createRadialGradient(l.x, l.y, 0, l.x, l.y, r); k.addColorStop(0, "rgba(255,226,140,.85)"); k.addColorStop(0.35, "rgba(255,170,60,.35)"); k.addColorStop(1, "rgba(255,140,40,0)"); c.fillStyle = k; c.fillRect(l.x - r, l.y - r, r * 2, r * 2); ov("#fff4c4", l.x, l.y, ara * 0.13 * u, ara * 0.19 * u * f); } else { const b = 0.45 + 0.25 * Math.sin(t * 4 + l.i); ov("rgba(180,170,215,.32)", l.x, l.y, ara * 0.2, ara * 0.24); c.strokeStyle = `rgba(255,224,150,${b})`; c.lineWidth = 1.4; c.stroke(); } }
  O.kiv = O.kiv.filter(k => now - k.at < 500); for (const k of O.kiv) { const u = (now - k.at) / 500; ov(`rgba(255,230,150,${1 - u})`, k.x + Math.cos(k.a) * u * ara * 0.8, k.y + Math.sin(k.a) * u * ara * 0.8 + u * u * 8, 1.8); }
  if (es > 0) for (let i = 0; i < 9; i++) { const x = ((now - O.ruzAt) * 0.9 + i * w / 9) % (w * 1.2) - w * 0.1, y = bas + i * al; c.strokeStyle = `rgba(210,220,255,${0.4 * es})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 24, y - 8, x + 44, y + 8, x + 74, y); c.stroke(); }
  // meydan: halk, fenerler
  const z = c.createLinearGradient(0, yer, 0, h); z.addColorStop(0, "#3a2c4a"); z.addColorStop(1, "#150e22"); c.fillStyle = z; c.fillRect(0, yer - 1, w, h); if (dol > 0) { const k = c.createRadialGradient(mx, yer, 0, mx, yer, en); k.addColorStop(0, `rgba(255,180,80,${0.26 * dol})`); k.addColorStop(1, "rgba(255,160,60,0)"); c.fillStyle = k; c.fillRect(0, 0, w, h); }
  const b = Math.min(h * 0.15, w * 0.2), n = Math.max(7, Math.round(w / 74)); for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * w + (rnd(i) - 0.5) * 14, y = yer + b * (0.62 + rnd(i + 8) * 0.28), hop = O.bit && O.p >= 0.6 ? Math.abs(Math.sin(t * 6 + i)) * 6 : 0; person(c, x, y - hop, b * (0.85 + rnd(i + 3) * 0.2), { t: t + i, seed: i * 1.7, robe: ["#5a3a6a", "#7a3a2a", "#2f5a5a", "#6a5a2a", "#3a4a7a"][i % 5], hat: ["sarik", "yasmak", "takke", "sarik"][i % 4], dir: x < mx ? 1 : -1, act: O.bit ? "talk" : "stand" }); if (i % 3 === 1) { const X = x + b * 0.2, Y = y - b * 0.32 - hop, k = c.createRadialGradient(X, Y, 0, X, Y, b * 0.4); k.addColorStop(0, "rgba(255,200,100,.6)"); k.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = k; c.fillRect(X - b * 0.4, Y - b * 0.4, b * 0.8, b * 0.8); ov("#ffd980", X, Y, b * 0.05, b * 0.07); } }
  if (O.s && !O.bit) { const u = 1 - k01((now - O.t0) / 1000 / SURE), L = Math.min(w * 0.5, 300), y = h - 20; c.fillStyle = "rgba(10,6,20,.8)"; c.fillRect(mx - L / 2 - 2, y - 2, L + 4, 10); c.fillStyle = u < 0.25 ? "#e8602a" : "#ffd27a"; c.fillRect(mx - L / 2, y, L * u, 6); }
  if (O.gost && O.L.length && !O.bit) { const sr = [...O.L].sort((a, q) => a.j - q.j || a.i - q.i), k = (t * 2.2) % Math.min(8, sr.length), a = sr[Math.floor(k)]; c.font = `${Math.round(ara * 1.5)}px serif`; c.textAlign = "center"; c.fillText("👆", a.x, a.y + ara * 1.5); }
}
