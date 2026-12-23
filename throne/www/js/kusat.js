// Kuşatma topu (1.49): şahi topun başına padişah geçer. Parmağını geri çekip nişan alırsın, bırakınca top gürler.
// Sur taş taş yıkılır; gülle neresine değerse orası göçer. Sonuç kuşatmayı ilerletir (ikmal.js).
import { _t } from "./i18n.js";
import { PROV } from "./world.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { person } from "./life.js";
import { H as H0 } from "./flat.js";
import { has as rnd, k01, cik, azHareket } from "./canli.js";

const TAU = Math.PI * 2, KOL = 6, SIR = 5, YER = 1.55;   // yerçekimi: birim = topla sur arası uzaklık
// Oyunun kendisi (çizimsiz): denge denemesi de bunu kullanır
export function topKur(fort, atis = 6) {
  const T = [], can = fort >= 3 ? 3 : 2; for (let i = 0; i < KOL; i++) for (let j = 0; j < SIR; j++) T.push({ i, j, can: j === 0 ? can + 1 : can, k: 0 });
  return { T, atis, kal: atis, ruz: ruzgar(), gedik: false, d: { x: 1, w: 0.42, h: 0.4 } };
}
const ruzgar = () => Math.round((Math.random() * 2 - 1) * 3) / 10;
// gülle yolu: a açı, g güç 0..1 → t anında yer (birim)
export const yolu = (a, g, r, t) => { const v = 0.55 + g * 1.15; return [Math.cos(a) * v * t + r * 0.35 * t * t, 0.09 + Math.sin(a) * v * t - YER / 2 * t * t]; };
export function carp(M, a, g) {   // ilk değdiği yer: { t, x, y, tas } ; tas yoksa yere düştü
  for (let t = 0.02; t < 4; t += 0.008) {
    const [x, y] = yolu(a, g, M.ruz, t); if (y < 0) return { t, x, y: 0, tas: null };
    const q = M.T.find(b => b.can > 0 && x >= tasX(M, b) && x <= tasX(M, b) + M.d.w / KOL && y >= b.j * M.d.h / SIR && y <= (b.j + 1) * M.d.h / SIR); if (q) return { t, x, y, tas: q };
    if (x > 2.6) return { t, x, y, tas: null };
  }
  return { t: 4, x: 9, y: 0, tas: null };
}
export const tasX = (M, b) => M.d.x + b.i * M.d.w / KOL;
export function vurdu(M, c) {
  M.kal--; let n = 0; if (c.tas) {
    for (const b of M.T) { if (b.can <= 0) continue; const u = Math.hypot(b.i - c.tas.i, b.j - c.tas.j); if (u < 1.1) { b.can -= u < 0.5 ? 2 : 1; if (b.can <= 0) { b.can = 0; n++; } } }
    // altı boşalan taş göçer
    for (let i = 0; i < KOL; i++) { let bos = 0; for (let j = 0; j < SIR; j++) { const b = M.T.find(q => q.i === i && q.j === j); if (b.can <= 0) bos++; else if (bos >= 3) { b.can = 0; n++; } } }
  }
  for (let i = 0; i < KOL; i++) if (M.T.filter(b => b.i === i && b.can > 0).length === 0) M.gedik = true;
  M.ruz = ruzgar(); return n;
}
export const yikik = M => M.T.filter(b => b.can <= 0).length / M.T.length;

const CSS = `
#kt{position:fixed;inset:0;z-index:2147480450;background:#2a1a10;color:#F4E7CC;font-family:"Cormorant Garamond",Georgia,serif;-webkit-user-select:none;user-select:none;touch-action:none;cursor:grab}
#kt canvas{position:absolute;inset:0;width:100%;height:100%}
#kt .kt-u{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));display:flex;gap:10px;align-items:center;font-size:20px;font-weight:700;pointer-events:none}
#kt .kt-u span{padding:5px 14px;border-radius:99px;background:rgba(36,12,8,.8)}
@media (max-width:430px){#kt .kt-u{left:10px;font-size:15px}#kt .kt-u span{padding:5px 10px}#kt button.kt-b{right:10px;padding:6px 11px;font-size:14px}}
#kt button{font:700 17px "Cormorant Garamond",Georgia,serif;color:#F4E7CC;background:rgba(58,12,20,.92);border:1px solid #b8923a;border-radius:12px;min-height:46px;padding:0 18px;cursor:pointer}
#kt .kt-b{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top))}
#kt .kt-s{position:absolute;inset:0;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:rgba(24,8,4,.55);animation:ktg .4s}
@keyframes ktg{from{opacity:0}}
#kt h2{margin:0;font-size:36px;color:#ffe6ae;text-align:center;text-shadow:0 2px 10px #000}
#kt .kt-s u{display:block;width:min(320px,70vw);height:14px;border-radius:99px;background:#1a0806;text-decoration:none;overflow:hidden;box-shadow:0 0 0 1px #b8923a}#kt .kt-s u i{display:block;height:100%;background:linear-gradient(90deg,#e0913a,#e8402a)}
#kt .kt-s button{background:#8c2430;border-color:#E8C27A;min-width:170px;font-size:19px}
#kt button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
`;
let cur = null;
export const topOn = () => !!cur;
export function topKapat() { if (cur) { const c = cur; cur = null; c.kok.remove(); } }
// { p: yıkılan pay 0..1, gedik }
export function topAc(p, fort, atis = 6) {
  topKapat(); if (!document.getElementById("kt-css")) { const s = document.createElement("style"); s.id = "kt-css"; s.textContent = CSS; document.head.appendChild(s); }
  const M = topKur(fort, atis), kok = document.createElement("div"), me = cur = { kok, M }; kok.id = "kt"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Kuşatma topu"));
  kok.innerHTML = `<canvas></canvas><div class="kt-u"><span></span></div><button type="button" class="kt-b">${_t("Topçubaşına bırak")}</button>`; document.body.appendChild(kok); sound("davul");
  const cv = kok.querySelector("canvas"), sayi = kok.querySelector(".kt-u span"), O = { M, nis: null, ucus: null, moz: [], duman: [], sars: 0, ipucu: 1, ad: (PROV[p] || {}).name || "" }; const yaz = () => { sayi.textContent = "💣 " + "●".repeat(M.kal) + "○".repeat(M.atis - M.kal); }; yaz();
  return new Promise(ver => {
    const bitir = r => { if (cur !== me) return; topKapat(); ver(r); };
    kok.querySelector(".kt-b").onclick = e => { e.stopPropagation(); bitir({ p: 0.3, gedik: false, oto: 1 }); };
    const son = () => {
      const y = yikik(M), s = document.createElement("div"); s.className = "kt-s"; s.innerHTML = `<h2>${M.gedik ? _t("Surda gedik açıldı!") : y > 0.1 ? _t("Sur yaralandı") : _t("Sur dimdik duruyor")}</h2><u><i style="width:${M.gedik ? 100 : Math.round(y * 100)}%"></i></u><button type="button">${_t("Devam")}</button>`;
      kok.querySelector(".kt-b").remove(); kok.appendChild(s); sound(M.gedik ? "alkis" : "toll"); const b = s.querySelector("button"); b.onclick = () => bitir({ p: y, gedik: M.gedik }); b.focus({ preventScroll: true });
    };
    const cek = e => { const n = O.nis, b = Math.min(innerWidth, innerHeight) * 0.42, dx = n.x - e.clientX, dy = e.clientY - n.y, u = Math.hypot(dx, dy); n.g = k01(u / b); n.a = clamp(Math.atan2(dy, Math.max(1, dx)), 0.05, 1.35); };
    kok.addEventListener("pointerdown", e => { if (e.target.closest("button") || O.ucus || !M.kal || M.gedik || O.bitti) return; O.nis = { x: e.clientX, y: e.clientY, a: 0.6, g: 0, id: e.pointerId }; try { kok.setPointerCapture(e.pointerId); } catch { } });
    kok.addEventListener("pointermove", e => { if (O.nis && O.nis.id === e.pointerId) cek(e); });
    kok.addEventListener("pointercancel", () => { O.nis = null; });
    kok.addEventListener("pointerup", e => { if (!O.nis || O.nis.id !== e.pointerId) return; cek(e); const n = O.nis; O.nis = null; if (n.g > 0.12) ates(n.a, n.g); });
    const ates = (a, g) => { O.ipucu = 0; O.aci = a; O.ucus = { a, g, at: performance.now(), c: carp(M, a, g), r: M.ruz }; O.sars = performance.now(); O.duman.push({ at: performance.now(), top: 1 }); sound("davul"); sound("hit"); };
    // klavye: oklar nişan, boşluk ateş
    const tus = e => { if (cur !== me) return removeEventListener("keydown", tus); if (e.target.closest && e.target.closest("button") && e.key === " ") return; const K = O.kl || (O.kl = { a: 0.6, g: 0.6 }); if (e.key === "ArrowUp") K.a += 0.04; else if (e.key === "ArrowDown") K.a -= 0.04; else if (e.key === "ArrowRight") K.g += 0.04; else if (e.key === "ArrowLeft") K.g -= 0.04; else if (e.key === " " && !O.ucus && M.kal && !M.gedik && !O.bitti) { ates(K.a, K.g); return e.preventDefault(); } else return; K.a = clamp(K.a, 0.05, 1.35); K.g = clamp(K.g, 0.13, 1); O.nis = { a: K.a, g: K.g, id: -1 }; e.preventDefault(); }; addEventListener("keydown", tus);
    me.ates = ates; me.O = O;
    const don = now => {
      if (cur !== me) return; requestAnimationFrame(don); const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
      const u = O.ucus; if (u && (now - u.at) / 1000 * 1.25 >= u.c.t) {
        const once = M.T.map(b => b.can); O.ucus = null; O.sars = now; vurdu(M, u.c); yaz(); O.duman.push({ at: now, x: u.c.x, y: u.c.y, b: u.c.tas ? 1 : 0.5 });
        M.T.forEach((b, i) => { if (once[i] > 0 && b.can <= 0) for (let k = 0; k < 3; k++) O.moz.push({ at: now, x: tasX(M, b) + 0.03, y: (b.j + 0.5) * M.d.h / SIR, vx: -0.35 + Math.random() * 0.5, vy: 0.25 + Math.random() * 0.5, s: 0.4 + Math.random() * 0.5 }); }); sound(u.c.tas ? "stone" : "step");
        if ((M.gedik || !M.kal) && !O.bitti) { O.bitti = 1; if (M.gedik) { O.hucum = now; sound("davul"); } setTimeout(() => cur === me && son(), azHareket() ? 500 : M.gedik ? 2600 : 1300); }
      }
      const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); ciz(c, w, h, now, O);
    };
    requestAnimationFrame(don); if (typeof window !== "undefined") window.__kt = me;
  });
}
function ciz(c, w, h, now, O) {
  const t = now / 1000, M = O.M, dik = h > w, yer = h * (dik ? 0.62 : 0.8), D = dik ? w * 0.57 : Math.min(w * 0.56, h * 1.12), x0 = dik ? w * 0.155 : w * 0.5 - D * 0.62, P = (x, y) => [x0 + x * D, yer - y * D], ov = (r, x, y, a, b) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
  const g = c.createLinearGradient(0, 0, 0, yer); g.addColorStop(0, "#5a7a9a"); g.addColorStop(0.6, "#e0b48a"); g.addColorStop(1, "#f4d8a4"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const x = ((i * 0.31 + t * 0.006) % 1.3 - 0.15) * w, y = h * (0.12 + i * 0.07); ov("rgba(255,240,220,.6)", x, y, D * 0.13, D * 0.03); ov("rgba(255,240,220,.6)", x + D * 0.07, y - D * 0.02, D * 0.08, D * 0.03); }
  const s0 = O.sars && !azHareket() ? 1 - k01((now - O.sars) / 260) : 0; c.save(); c.translate(Math.sin(t * 90) * 5 * s0, Math.cos(t * 80) * 4 * s0);
  H0.hills(c, "#b0906a", -20, yer - D * 0.17, w + 40, D * 0.06, 1.6); H0.hills(c, "#98804e", -20, yer - D * 0.07, w + 40, D * 0.03, 3.4);
  // surun ardındaki şehir
  for (let i = 0; i < 9; i++) { const [x, y] = P(1.02 + i * 0.075, 0.33 + rnd(i) * 0.1); H0.house(c, x, y + D * 0.02, D * 0.1, D * 0.08, ["#a8452f", "#8a4a3a", "#b86a3a"][i % 3]); } { const [x, y] = P(1.27, 0.4); c.fillStyle = "#c9b48c"; c.fillRect(x - D * 0.04, y - D * 0.22, D * 0.08, D * 0.3); c.fillStyle = "#6a7488"; c.beginPath(); c.moveTo(x - D * 0.05, y - D * 0.22); c.lineTo(x, y - D * 0.36); c.lineTo(x + D * 0.05, y - D * 0.22); c.fill(); }
  const z = c.createLinearGradient(0, yer - D * 0.05, 0, h); z.addColorStop(0, "#a98f58"); z.addColorStop(1, "#5a4628"); c.fillStyle = z; c.fillRect(-20, yer - 2, w + 40, h);
  for (let i = 0; i < 40; i++) { const x = rnd(i + 5) * w, y = yer + 8 + rnd(i + 60) * (h - yer); c.strokeStyle = i % 2 ? "#7a6a34" : "#c0a868"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 8); c.moveTo(x, y); c.lineTo(x + 4, y - 7); c.stroke(); }
  // sur: uçlarda kule, ortada yıkılan taşlar
  const bw = M.d.w / KOL * D, bh = M.d.h / SIR * D; { const [x, y] = P(M.d.x, 0), en = M.d.w * D; c.fillStyle = "#4a3a2a"; c.fillRect(x, y - bh * 3.4, en, bh * 3.4); }
  for (const b of M.T) { const [x, y] = P(tasX(M, b), b.j * M.d.h / SIR); if (b.can > 0) { c.fillStyle = ["#d6c49c", "#ccb88e", "#dccba6"][(b.i * 2 + b.j) % 3]; c.fillRect(x, y - bh, bw + 0.6, bh + 0.6); c.strokeStyle = "rgba(90,66,40,.55)"; c.lineWidth = 1.2; c.strokeRect(x, y - bh, bw, bh); c.beginPath(); c.moveTo(x, y - bh / 2); c.lineTo(x + bw, y - bh / 2); c.moveTo(x + bw * (b.j % 2 ? 0.35 : 0.65), y - bh); c.lineTo(x + bw * (b.j % 2 ? 0.35 : 0.65), y - bh / 2); c.stroke();
      if (b.j === SIR - 1) { c.fillStyle = "#ccb88e"; c.fillRect(x + bw * 0.12, y - bh * 1.42, bw * 0.34, bh * 0.44); c.fillRect(x + bw * 0.62, y - bh * 1.42, bw * 0.34, bh * 0.44); person(c, x + bw * 0.5, y - bh * 0.95, D * 0.11, { t: t + b.i, seed: b.i, robe: ["#5a3a6a", "#3a4a6a", "#6a3a2a"][b.i % 3], hat: "none", dir: -1, act: "talk" }); } if (b.can === 1 && b.j) { c.strokeStyle = "rgba(60,40,24,.45)"; c.beginPath(); c.moveTo(x + bw * 0.3, y - bh); c.lineTo(x + bw * 0.45, y - bh * 0.6); c.lineTo(x + bw * 0.35, y - bh * 0.2); c.stroke(); } }
    else if (b.j === 0) for (let k = 0; k < 9; k++) ov(["#c8b488", "#a08c64", "#8a7650"][k % 3], x + bw * (-0.25 + (k % 5) * 0.34), y - bh * (0.05 + Math.floor(k / 5) * 0.28), bw * 0.24, bh * 0.22); }
  for (const q of [M.d.x - 0.075, M.d.x + M.d.w]) { const [x, y] = P(q, 0), en = D * 0.085, yk = D * 0.53; const k = c.createLinearGradient(x, 0, x + en, 0); k.addColorStop(0, "#b8a478"); k.addColorStop(0.4, "#e4d4ae"); k.addColorStop(1, "#a08c64"); if (q < 1) c.globalAlpha = 1; c.fillStyle = k; if (q > 1) { c.fillRect(x, y - yk, en, yk); for (let i = 0; i < 3; i++) c.fillRect(x + i * en * 0.37, y - yk - en * 0.22, en * 0.24, en * 0.24); const f = Math.sin(t * 3) * D * 0.01; c.strokeStyle = "#5a3a22"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + en / 2, y - yk); c.lineTo(x + en / 2, y - yk - D * 0.16); c.stroke(); const r = M.ruz >= 0 ? 1 : -1, L = D * (0.05 + Math.abs(M.ruz) * 0.28); c.fillStyle = "#2a4a8a"; c.beginPath(); c.moveTo(x + en / 2, y - yk - D * 0.16); c.quadraticCurveTo(x + en / 2 + r * L * 0.5, y - yk - D * 0.17 + f, x + en / 2 + r * L, y - yk - D * 0.14 + f); c.lineTo(x + en / 2, y - yk - D * 0.09); c.fill(); } }
  // ordugâh: çadırlar, tuğ, topçular
  for (let i = 0; i < 3; i++) { const x = x0 - D * (0.42 - i * 0.13), y = yer - D * 0.02 * i; c.fillStyle = ["#a8323c", "#2f6a4a", "#c9973c"][i]; c.beginPath(); c.moveTo(x - D * 0.09, y); c.lineTo(x, y - D * 0.17); c.lineTo(x + D * 0.09, y); c.fill(); c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.moveTo(x - D * 0.02, y); c.lineTo(x, y - D * 0.09); c.lineTo(x + D * 0.02, y); c.fill(); }
  const a = O.nis ? O.nis.a : O.ucus ? O.ucus.a : O.aci || 0.6, gt = O.sars && !O.bitti && O.ucus ? 1 - k01((now - O.ucus.at) / 400) : 0, [tx, ty] = P(0, 0.09);
  person(c, tx - D * 0.17, yer + D * 0.03, D * 0.24, { t, robe: "#7a1f2b", hat: "kavuk", beard: "#4a2a16", trim: "#e8c27a", kal: 1 });
  c.save(); c.translate(tx - gt * D * 0.05, ty); c.save(); c.rotate(-a); const nm = c.createLinearGradient(0, -D * 0.04, 0, D * 0.04); nm.addColorStop(0, "#f0cd74"); nm.addColorStop(0.5, "#b07a2c"); nm.addColorStop(1, "#6a4418"); c.fillStyle = nm; c.beginPath(); c.moveTo(-D * 0.09, -D * 0.042); c.lineTo(D * 0.15, -D * 0.03); c.lineTo(D * 0.15, D * 0.03); c.lineTo(-D * 0.09, D * 0.042); c.closePath(); c.fill(); c.fillStyle = "#ffe09a"; for (const q of [-0.09, 0.01, 0.135]) c.fillRect(q * D, -D * 0.042, D * 0.016, D * 0.084); ov("#2a1610", D * 0.152, 0, D * 0.008, D * 0.022); c.restore(); for (const q of [-0.045, 0.045]) { ov("#5a3418", q * D, D * 0.055, D * 0.048, D * 0.048); ov("#8a5a2c", q * D, D * 0.055, D * 0.034, D * 0.034); c.strokeStyle = "#5a3418"; c.lineWidth = D * 0.008; for (let i = 0; i < 4; i++) { const r = i * Math.PI / 4; c.beginPath(); c.moveTo(q * D - Math.cos(r) * D * 0.04, D * 0.055 - Math.sin(r) * D * 0.04); c.lineTo(q * D + Math.cos(r) * D * 0.04, D * 0.055 + Math.sin(r) * D * 0.04); c.stroke(); } } c.restore();
  person(c, tx + D * 0.21, yer + D * 0.075, D * 0.21, { t: t + 2, robe: "#2a4a8a", hat: "bork", dir: -1, act: O.ucus && now - O.ucus.at < 500 ? "bend" : "stand" });
  if (O.hucum) { const u = (now - O.hucum) / 1000; for (let i = 0; i < 9; i++) { const x = Math.min(0.93 - (i % 5) * 0.045, -0.25 - i * 0.05 + u * 0.62), [X, Y] = P(x, -0.02 - (i % 3) * 0.035), git = x < 0.93 - (i % 5) * 0.045; person(c, X, Y, D * 0.19, { t: t * 1.7 + i, seed: i, robe: i % 3 ? "#2a4a8a" : "#a8323c", hat: "bork", act: git ? "walk" : "talk" }); if (i % 3 === 0) { c.strokeStyle = "#5a3a22"; c.lineWidth = 2; c.beginPath(); c.moveTo(X + D * 0.03, Y - D * 0.08); c.lineTo(X + D * 0.03, Y - D * 0.27); c.stroke(); c.fillStyle = "#c8282e"; c.beginPath(); c.moveTo(X + D * 0.03, Y - D * 0.27); c.lineTo(X + D * 0.1, Y - D * 0.245 + Math.sin(t * 6 + i) * 2); c.lineTo(X + D * 0.03, Y - D * 0.21); c.fill(); } } }
  // nişan noktaları
  if (O.nis && O.nis.g > 0.05) { const n = O.nis; for (let i = 1; i < 15; i++) { const [x, y] = yolu(n.a, n.g, M.ruz, i * 0.055); if (y < 0) break; const [X, Y] = P(x, y); ov(`rgba(255,240,190,${1 - i / 17})`, X, Y, D * 0.011, D * 0.011); } const [X, Y] = P(-0.02, -0.09); c.fillStyle = "rgba(20,8,4,.7)"; c.fillRect(X - D * 0.12, Y, D * 0.28, D * 0.024); c.fillStyle = n.g > 0.85 ? "#e8402a" : "#f0b43a"; c.fillRect(X - D * 0.12, Y, D * 0.28 * n.g, D * 0.024); }
  if (O.ucus) { const u = (now - O.ucus.at) / 1000 * 1.25, [x, y] = yolu(O.ucus.a, O.ucus.g, O.ucus.r, u), [X, Y] = P(x, y); for (let i = 1; i < 7; i++) { const [ax, ay] = yolu(O.ucus.a, O.ucus.g, O.ucus.r, Math.max(0, u - i * 0.03)), [AX, AY] = P(ax, ay); ov(`rgba(70,60,50,${0.3 - i * 0.04})`, AX, AY, D * 0.018, D * 0.018); } ov("#2a2420", X, Y, D * 0.022, D * 0.022); ov("#6a625a", X - D * 0.006, Y - D * 0.007, D * 0.007, D * 0.007); }
  O.moz = O.moz.filter(m => now - m.at < 1500); for (const m of O.moz) { const u = (now - m.at) / 1000, y = Math.max(0, m.y + m.vy * u - YER * u * u), [X, Y] = P(m.x + m.vx * u, y); c.save(); c.translate(X, Y); c.rotate(u * 5 * m.vx); c.fillStyle = "#c2ae84"; c.fillRect(-bw * m.s / 2, -bh * m.s / 2, bw * m.s, bh * m.s); c.restore(); }
  O.duman = O.duman.filter(d => now - d.at < 1700); for (const d of O.duman) { const u = (now - d.at) / 1700, [X, Y] = d.top ? [tx + Math.cos(a) * D * 0.17, ty - Math.sin(a) * D * 0.17] : P(d.x, d.y); if (u < 0.07) ov("rgba(255,220,130,.95)", X, Y, D * 0.07, D * 0.06); for (let i = 0; i < 8; i++) { const r = cik(u), b = d.b || 1; ov(`rgba(${d.top ? "225,215,200" : "190,170,135"},${0.6 * (1 - u)})`, X + Math.cos(i * 0.8) * r * D * 0.12 * b, Y + Math.sin(i * 0.8) * r * D * 0.07 * b - u * D * 0.09, D * (0.03 + 0.06 * r) * b, D * (0.025 + 0.05 * r) * b); } }
  c.restore();
  if (O.ipucu && !O.nis) { const u = (t * 0.55) % 1, X = w * (dik ? 0.5 : 0.36) - cik(u) * D * 0.26, Y = h * (dik ? 0.86 : 0.55) + cik(u) * D * 0.16; c.globalAlpha = 1 - Math.max(0, u - 0.75) * 4; c.strokeStyle = "rgba(255,240,190,.8)"; c.lineWidth = 3; c.setLineDash([6, 7]); c.beginPath(); c.moveTo(w * (dik ? 0.5 : 0.36), h * (dik ? 0.86 : 0.55)); c.lineTo(X, Y); c.stroke(); c.setLineDash([]); c.font = `${Math.round(D * 0.1)}px serif`; c.textAlign = "center"; c.fillText("👆", X, Y + D * 0.1); c.globalAlpha = 1; c.font = `700 ${Math.max(18, Math.round(D * 0.055))}px "Cormorant Garamond", Georgia, serif`; c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = "rgba(30,10,4,.8)"; const s = _t("Geri çek, bırak, ateş!"); c.strokeText(s, w / 2, h * (dik ? 0.2 : 0.24)); c.fillStyle = "#ffe9a8"; c.fillText(s, w / 2, h * (dik ? 0.2 : 0.24)); }
}
