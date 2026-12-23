// Gece casusu (1.51): sefer sürerken düşman ordugâhına bir casus salınır. Parmağın casusun kısık feneridir.
// Karanlıkta dört şey saklı: top, barut, plan, zahire. Üstünde durursan bulursun; nöbetçinin ışığına girersen yakalanırsın.
import { _t } from "./i18n.js";
import { PROV } from "./world.js";
import { logEv } from "./realm.js";
import { scaledCost, courtFx as fx, grow } from "./court.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { person, bubble } from "./life.js";
import { has as rnd, k01, azHareket } from "./canli.js";

const TAU = Math.PI * 2;
const S_ = g => g.court && g.court.pad && g.court.pad.sefer;
export const casusVar = g => { const S = S_(g); return !!(S && g.court.sehzade && S.cas == null && g.owner[S.p] && g.owner[S.p] !== g.player); };
export const casusBedel = g => scaledCost(g, 2);
export const NE = [{ k: "top", i: "💣", ad: () => _t("Toplar") }, { k: "barut", i: "🛢️", ad: () => _t("Barut") }, { k: "plan", i: "📜", ad: () => _t("Plan") }, { k: "zahire", i: "🌾", ad: () => _t("Zahire") }];
// r = { bul: [k...], yakalandi }
export function casusYaz(g, r) {
  const S = S_(g), n = r.bul.length; g.c.osm.gold -= casusBedel(g); S.cas = n; const foe = g.owner[S.p];
  const s = g.siege[S.p]; if (s && s.by === g.player) { s.prog = Math.min(0.98, s.prog + n * 0.06); S.casOk = 1; }   // kuşatma başlamadıysa ikmal.js ilk ayda ekler
  if (r.bul.includes("barut")) for (const a of g.armies) if (a.o === foe) a.mor = clamp(a.mor - 0.08, 0.1, 1);
  if (r.bul.includes("zahire") && S.ikm != null) S.ikm = clamp(S.ikm + 12, 0, 100);
  if (n) fx.mor(g, n * 0.015); if (n === NE.length && !r.yakalandi) fx.pres(g, 2); if (r.yakalandi) fx.mor(g, -0.02); grow(g, "gozlem", 0.3);
  if (n) logEv(g, _t("Gece casusu"), _t`Casus ${PROV[S.p].name} ordugâhına sızdı, sırlarını padişaha getirdi.`, "savas", ["osm", foe]);
  return r.yakalandi ? (n ? _t("Casus yakalandı ama haberi ulaştırdı.") : _t("Casus eli boş yakalandı.")) : n === NE.length ? _t("Düşmanın bütün sırları elinde!") : n ? _t("Casus döndü. Kuşatma kısalacak.") : _t("Casus eli boş döndü.");
}

const CSS = `
#cs{position:fixed;inset:0;z-index:2147480440;background:#05070e;color:#F4E7CC;font-family:"Cormorant Garamond",Georgia,serif;-webkit-user-select:none;user-select:none;touch-action:none;cursor:none}
#cs canvas{position:absolute;inset:0;width:100%;height:100%}
#cs .cs-u{position:absolute;left:max(12px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));display:flex;gap:8px;pointer-events:none}#cs .cs-u i{font-style:normal;font-size:24px;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;background:rgba(20,14,26,.85);border:1px solid #5a4a3a;filter:grayscale(1) brightness(.55)}#cs .cs-u i.on{filter:none;border-color:#E8C27A;box-shadow:0 0 14px rgba(255,200,100,.5)}
#cs button{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));font:700 18px "Cormorant Garamond",Georgia,serif;color:#F4E7CC;background:rgba(58,12,20,.92);border:1px solid #b8923a;border-radius:12px;min-height:48px;padding:0 18px;cursor:pointer}
#cs h2{position:absolute;left:0;right:0;bottom:max(16px,env(safe-area-inset-bottom));margin:0;text-align:center;font-size:clamp(20px,5.4vw,26px);color:#ffe6ae;text-shadow:0 2px 8px #000,0 0 3px #000;pointer-events:none}
#cs .cs-s{position:absolute;inset:0;display:flex;flex-direction:column;gap:18px;align-items:center;justify-content:center;background:rgba(4,4,10,.62);cursor:default;animation:csg .4s}@keyframes csg{from{opacity:0}}#cs .cs-s b{font-size:clamp(24px,6.4vw,34px);color:#ffe6ae;text-align:center;padding:0 20px}#cs .cs-s button{position:static;background:#8c2430;border-color:#E8C27A;min-width:160px}
#cs button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
`;
let cur = null;
export const casusOn = () => !!cur;
export function casusKapat() { if (cur) { const c = cur; cur = null; c.kok.remove(); } }
const yeri = (N, t) => { const u = Math.sin(t * N.hiz + N.faz); return [N.x + N.dx * u, N.y + N.dy * Math.sin(t * N.hiz * (N.dy && N.dx ? 2 : 1) + N.faz), Math.cos(t * N.hiz + N.faz) >= 0 ? 1 : -1]; };
export function casusAc(g) {
  casusKapat(); if (!document.getElementById("cs-css")) { const s = document.createElement("style"); s.id = "cs-css"; s.textContent = CSS; document.head.appendChild(s); }
  const S = S_(g), kok = document.createElement("div"), me = cur = { kok }; kok.id = "cs"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Gece casusu"));
  kok.innerHTML = `<canvas></canvas><div class="cs-u">${NE.map(n => `<i data-k="${n.k}" title="${n.ad()}">${n.i}</i>`).join("")}</div><button type="button">${_t("Geri dön")}</button><h2>${_t("Karanlıkta ara. Nöbetçiden kaç!")}</h2>`; document.body.appendChild(kok); sound("yel");
  // Dünya 0..1 × 0..1; dört köşe bölgesine karışık dağılır
  const kar = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, B = kar([[0.36, 0.4], [0.9, 0.42], [0.84, 0.8], [0.44, 0.82], [0.64, 0.58]]);
  const O = { nes: NE.map((n, i) => ({ ...n, x: B[i][0] + (Math.random() - 0.5) * 0.08, y: B[i][1] + (Math.random() - 0.5) * 0.06, v: 0, on: 0 })), nob: [{ x: 0.5, y: 0.5, dx: 0.17, dy: 0, hiz: 0.75, faz: 1 }, { x: 0.74, y: 0.68, dx: 0, dy: 0.2, hiz: 0.65, faz: 2.5 }, { x: 0.64, y: 0.84, dx: 0.2, dy: 0, hiz: 0.55, faz: 4 }], ca: [0.08, 0.8], he: [0.08, 0.8], tehlike: 0, t0: performance.now(), bit: 0, foe: g.owner[S.p] }; me.O = O;
  // Dikey ekranda ordugâh yan çevrilir: casus alttan girer, yukarı ilerler
  if (innerHeight > innerWidth) { const D = (x, y) => [(y - 0.3) * 1.27 + 0.12, 0.9 - (x - 0.08) * 0.76]; for (const n of [...O.nes, ...O.nob]) { [n.x, n.y] = D(n.x, n.y); if (n.hiz) [n.dx, n.dy] = [n.dy * 1.27, n.dx * 0.76]; } O.ca = D(0.08, 0.62); O.he = [...O.ca]; }
  return new Promise(ver => {
    const bitir = () => { if (cur !== me || !O.r) return; casusKapat(); ver(O.r); };
    const son = yak => { if (O.bit) return; O.bit = performance.now(); O.r = { bul: O.nes.filter(n => n.on).map(n => n.k), yakalandi: !!yak }; O.r.m = casusYaz(g, O.r); sound(yak ? "clang" : O.r.bul.length ? "chime" : "page"); kok.querySelector("button").remove(); kok.querySelector("h2").remove();
      setTimeout(() => { if (cur !== me) return; const d = document.createElement("div"); d.className = "cs-s"; kok.style.cursor = "default"; d.innerHTML = `<b>${O.r.m}</b><button type="button">${_t("Devam")}</button>`; kok.appendChild(d); const b = d.querySelector("button"); b.onclick = bitir; b.focus({ preventScroll: true }); }, azHareket() ? 200 : 1000); };
    kok.querySelector("button").onclick = () => son(false);
    const git = e => { if (e.target.closest && e.target.closest("button")) return; O.he = [clamp(e.clientX / kok.clientWidth, 0.02, 0.98), clamp((e.clientY - (e.pointerType === "touch" ? 46 : 0)) / kok.clientHeight, 0.2, 0.95)]; };
    kok.addEventListener("pointerdown", git); kok.addEventListener("pointermove", e => { if (e.buttons || e.pointerType === "mouse") git(e); });
    const tus = e => { if (cur !== me) return removeEventListener("keydown", tus); const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d && !O.bit) { O.he = [clamp(O.he[0] + d[0] * 0.05, 0.02, 0.98), clamp(O.he[1] + d[1] * 0.07, 0.2, 0.95)]; e.preventDefault(); } }; addEventListener("keydown", tus);
    let on = performance.now(); const don = now => {
      if (cur !== me) return; requestAnimationFrame(don); const dt = Math.min(0.05, (now - on) / 1000); on = now; const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight, Z = Math.min(w, h); if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
      const t = (now - O.t0) / 1000; if (!O.bit) {
        const hx = (O.he[0] - O.ca[0]) * w, hy = (O.he[1] - O.ca[1]) * h, u = Math.hypot(hx, hy), ad = Math.min(u, Z * 0.62 * dt); if (u > 1) { O.ca[0] += hx / u * ad / w; O.ca[1] += hy / u * ad / h; O.yon = hx > 2 ? 1 : hx < -2 ? -1 : O.yon; } O.yur = u > 4;
        const X = O.ca[0] * w, Y = O.ca[1] * h; let gor = 0; O.nob.forEach((n, i) => { const [a, b, d] = yeri(n, t); if (Math.hypot(a * w + d * Z * 0.09 - X, b * h - Y) < Z * 0.115) { gor = 1; if (!O.gor || O.kimo == null) O.kimo = i; O.kimT = now; } });
        O.tehlike = clamp(O.tehlike + (gor ? dt / 0.7 : -dt / 0.6), 0, 1); O.gor = gor; if (O.tehlike >= 1) son(true);
        for (const n of O.nes) if (!n.on) { const yak = Math.hypot(n.x * w - X, n.y * h - Y) < Z * 0.12; n.v = clamp(n.v + (yak ? dt / 0.7 : -dt), 0, 1); if (n.v >= 1) { n.on = now; sound("tamam"); kok.querySelector(`[data-k=${n.k}]`).classList.add("on"); if (O.nes.every(q => q.on)) setTimeout(() => cur === me && son(false), 500); } }
      }
      const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); ciz(c, w, h, t, now, O);
    }; const cv = kok.querySelector("canvas"); requestAnimationFrame(don); if (typeof window !== "undefined") window.__cs = me;
  });
}
let perde = null;
function ciz(c, w, h, t, now, O) {
  const Z = Math.min(w, h), ov = (r, x, y, a, b) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b == null ? a : b, 0, 0, TAU); c.fill(); };
  // ordugâhın gündüz gibi aydınlık hali; üstüne delikli karanlık perde iner
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#5a6a4a"); g.addColorStop(1, "#8a7a4a"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const x = rnd(i) * w, y = rnd(i + 300) * h; c.strokeStyle = i % 2 ? "#4a5a34" : "#b0a060"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y - 7); c.moveTo(x, y); c.lineTo(x + 4, y - 6); c.stroke(); }
  const cad = (x, y, s, r) => { ov("rgba(0,0,0,.3)", x, y + s * 0.04, s * 0.66, s * 0.12); c.fillStyle = r; c.beginPath(); c.moveTo(x - s * 0.6, y); c.lineTo(x - s * 0.5, y - s * 0.4); c.lineTo(x, y - s * 0.9); c.lineTo(x + s * 0.5, y - s * 0.4); c.lineTo(x + s * 0.6, y); c.fill(); c.fillStyle = "rgba(255,255,255,.28)"; for (const q of [-0.3, 0.12]) { c.beginPath(); c.moveTo(x + q * s, y); c.lineTo(x + q * s * 0.9, y - s * 0.42); c.lineTo(x, y - s * 0.9); c.lineTo(x + (q + 0.18) * s * 0.9, y - s * 0.42); c.lineTo(x + (q + 0.18) * s, y); c.fill(); } c.fillStyle = "#2a1c18"; c.beginPath(); c.moveTo(x - s * 0.1, y); c.lineTo(x, y - s * 0.34); c.lineTo(x + s * 0.1, y); c.fill(); };
  const P = []; for (let i = 0; i < 13; i++) P.push([0.2 + (i % 5) * 0.185 + rnd(i) * 0.05, 0.27 + Math.floor(i / 5) * 0.26 + rnd(i + 40) * 0.05, i]);
  for (const [x, y, i] of P) cad(x * w, y * h, Z * 0.15, ["#d8ccb0", "#5a7a9a", "#c8a058", "#9a4a42"][i % 4]);
  for (const [x, y] of [[0.3, 0.6], [0.72, 0.36]]) { const X = x * w, Y = y * h; for (let i = 0; i < 4; i++) ov(["#e8481c", "#f08a2a", "#ffd25a"][i % 3], X + (i - 1.5) * Z * 0.012, Y - Z * (0.02 + 0.008 * Math.sin(t * 9 + i)), Z * 0.012, Z * 0.028); c.strokeStyle = "#4a2c18"; c.lineWidth = 4; c.beginPath(); c.moveTo(X - Z * 0.04, Y); c.lineTo(X + Z * 0.04, Y - 3); c.moveTo(X - Z * 0.04, Y - 3); c.lineTo(X + Z * 0.04, Y); c.stroke(); }
  for (const n of O.nes) { const x = n.x * w, y = n.y * h, s = Z * 0.075; ov("rgba(0,0,0,.3)", x, y + s * 0.5, s * 1.1, s * 0.22);
    if (n.k === "top") { c.save(); c.translate(x, y); c.rotate(-0.22); c.fillStyle = "#6a6a72"; c.fillRect(-s, -s * 0.3, s * 2.1, s * 0.5); c.fillStyle = "#8a8a94"; c.fillRect(-s, -s * 0.3, s * 2.1, s * 0.14); c.fillStyle = "#4a4a52"; c.fillRect(s * 0.9, -s * 0.38, s * 0.22, s * 0.66); c.restore(); for (const q of [-0.35, 0.4]) { ov("#5a3418", x + q * s, y + s * 0.3, s * 0.36); ov("#8a5a2c", x + q * s, y + s * 0.3, s * 0.22); } }
    if (n.k === "barut") for (const [a, b] of [[-0.45, 0.2], [0.45, 0.2], [0, -0.35]]) { c.fillStyle = "#7a4a24"; c.fillRect(x + a * s - s * 0.36, y + b * s - s * 0.42, s * 0.72, s * 0.76); ov("#a8703a", x + a * s, y + b * s - s * 0.42, s * 0.36, s * 0.13); c.fillStyle = "#3a2a20"; c.fillRect(x + a * s - s * 0.37, y + b * s - s * 0.2, s * 0.74, s * 0.08); }
    if (n.k === "plan") { c.fillStyle = "#6a4020"; c.fillRect(x - s, y, s * 2, s * 0.16); c.fillRect(x - s * 0.8, y, s * 0.12, s * 0.55); c.fillRect(x + s * 0.7, y, s * 0.12, s * 0.55); c.fillStyle = "#fbf0d0"; c.beginPath(); c.moveTo(x - s * 0.75, y - s * 0.02); c.lineTo(x - s * 0.55, y - s * 0.5); c.lineTo(x + s * 0.75, y - s * 0.5); c.lineTo(x + s * 0.6, y - s * 0.02); c.fill(); c.strokeStyle = "#a8323c"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s * 0.4, y - s * 0.15); c.lineTo(x, y - s * 0.38); c.lineTo(x + s * 0.4, y - s * 0.18); c.stroke(); }
    if (n.k === "zahire") for (const [a, b] of [[-0.5, 0.2], [0.5, 0.22], [0, 0.25], [-0.25, -0.2], [0.25, -0.2]]) { ov("#c9a868", x + a * s, y + b * s, s * 0.34, s * 0.4); ov("#8a6a38", x + a * s, y + b * s - s * 0.36, s * 0.12, s * 0.09); }
  }
  const NB = O.nob.map(n => yeri(n, t)); O.nob.forEach((n, i) => { const [x, y, d] = NB[i]; person(c, x * w, y * h + Z * 0.06, Z * 0.2, { t: t + i, seed: i, robe: "#6a3a4a", trim: "#c8ccd4", hat: "none", dir: d, act: O.bit && O.r.yakalandi ? "talk" : "walk" }); });
  const cx = O.ca[0] * w, cy = O.ca[1] * h; person(c, cx, cy + Z * 0.06, Z * 0.17, { t: t * 1.6, seed: 5, robe: "#22222c", trim: "#3a3a48", hat: "takke", dir: O.yon || 1, act: O.bit && O.r.yakalandi ? "bend" : O.yur ? "walk" : "stand" });
  // karanlık: ayrı tuvalde delik açılır
  perde = perde || document.createElement("canvas"); const pw = Math.ceil(w / 2), ph = Math.ceil(h / 2); if (perde.width !== pw || perde.height !== ph) { perde.width = pw; perde.height = ph; } const p = perde.getContext("2d"); p.setTransform(0.5, 0, 0, 0.5, 0, 0); p.globalCompositeOperation = "source-over"; p.clearRect(0, 0, w, h); const son = O.bit ? k01((now - O.bit) / 900) : 0; p.fillStyle = `rgba(5,7,18,${0.95 - 0.35 * son})`; p.fillRect(0, 0, w, h); p.globalCompositeOperation = "destination-out";
  const del = (x, y, r, a) => { const k = p.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(0,0,0,${a})`); k.addColorStop(0.6, `rgba(0,0,0,${a * 0.75})`); k.addColorStop(1, "rgba(0,0,0,0)"); p.fillStyle = k; p.fillRect(x - r, y - r, r * 2, r * 2); };
  const f = azHareket() ? 1 : 1 + 0.03 * Math.sin(t * 11); del(cx, cy, Z * 0.24 * f, 1); for (const [x, y, d] of NB) del(x * w + d * Z * 0.09, y * h, Z * 0.165 * f, 0.95); for (const [x, y] of [[0.3, 0.6], [0.72, 0.36]]) del(x * w, y * h - 6, Z * 0.09 * f, 0.7); for (const n of O.nes) if (n.on) del(n.x * w, n.y * h, Z * 0.14, 0.85); c.drawImage(perde, 0, 0, w, h);
  for (const [x, y, d] of NB) { const X = x * w + d * Z * 0.09, Y = y * h, k = c.createRadialGradient(X, Y, 0, X, Y, Z * 0.17); k.addColorStop(0, "rgba(255,170,70,.34)"); k.addColorStop(1, "rgba(255,120,40,0)"); c.fillStyle = k; c.fillRect(X - Z * 0.2, Y - Z * 0.2, Z * 0.4, Z * 0.4); ov("#ffd27a", x * w + d * Z * 0.045, Y - Z * 0.035, Z * 0.008, Z * 0.012); }
  for (const n of O.nes) { const x = n.x * w, y = n.y * h; if (n.v > 0 && !n.on) { c.strokeStyle = "#ffe08a"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, Z * 0.1, -Math.PI / 2, -Math.PI / 2 + TAU * n.v); c.stroke(); } if (n.on) { const u = k01((now - n.on) / 500); c.strokeStyle = `rgba(255,224,138,${1 - u * 0.6})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, Z * (0.1 + 0.03 * (1 - u)), 0, TAU); c.stroke(); c.font = `${Math.round(Z * 0.06)}px serif`; c.textAlign = "center"; c.fillText("✅", x + Z * 0.08, y - Z * 0.06); } }
  if (O.tehlike > 0 || (O.bit && O.r.yakalandi)) { const u = O.bit ? 1 : O.tehlike, k = c.createRadialGradient(w / 2, h / 2, Z * 0.35, w / 2, h / 2, Math.max(w, h) * 0.7); k.addColorStop(0, "rgba(200,20,10,0)"); k.addColorStop(1, `rgba(200,20,10,${0.6 * u})`); c.fillStyle = k; c.fillRect(0, 0, w, h); c.font = `700 ${Math.round(Z * (0.07 + 0.03 * u))}px Spectral, Georgia, serif`; c.textAlign = "center"; c.fillStyle = "#ffd25a"; c.fillText("!", cx, cy - Z * 0.13); }
  // ışığında biri görünen nöbetçi seslenir
  if (O.kimT && !O.bit && now - O.kimT < 900) bubble(c, NB[O.kimo][0] * w, NB[O.kimo][1] * h - Z * 0.15, _t("Kim var orada?"), k01((900 - now + O.kimT) / 250), Math.max(13, Z * 0.042));
}
