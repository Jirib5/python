// Yerebatan'ın altı (1.52): padişah gece gizlice sarnıca iner. Kayık karanlıkta ilerler; parmakla sağa sola çekilir.
// Sütunlara üç kez çarpan geri döner. Sonda Medusa'nın ters başı ve Bizans hazinesi: alırsan lanet, bırakırsan saygı.
import { _t } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { scaledCost, courtFx as fx, reignMonths, grow } from "./court.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { has as rnd, k01, azHareket } from "./canli.js";
import { simgeCiz } from "./simge.js";

const TAU = Math.PI * 2, SIRA = 22, ARA = 6.5, YOL = [-1.25, 0, 1.25];
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
export const sarnicVar = g => { const C = g.court; return !!(C && C.sehzade && g.owner.istanbul === "osm" && reignMonths(g) >= 9 && !(C.pad && C.pad.sefer && C.pad.sefer.sultan) && !(C.yb && (C.yb.lanet || monthIdx(g) - C.yb.at < 60))); };
export const lanetVar = g => !!(g.court && g.court.yb && g.court.yb.lanet);
// r = { son: "al" | "birak" | "batti" | "don", para }
export function sarnicYaz(g, r) {
  const C = g.court, E = []; C.yb = { at: monthIdx(g) }; let alt = Math.round(scaledCost(g, 0.35) * r.para);
  if (r.son === "al") { const h = scaledCost(g, 14); alt += h; C.yb.lanet = { bed: h, at: monthIdx(g) }; }
  if (r.son === "birak") { fx.pres(g, 4); adl(g, "ulema", 6); E.push(["⭐", _t("Şan"), 4], ["🌙", _t("Ulema"), 6]); }
  if (alt) { g.c.osm.gold += alt; E.unshift(["🪙", _t("Hazine"), alt]); } grow(g, "cesaret", 0.5);
  if (r.son === "al") E.push(["🐍", _t("Lanet"), 0]);
  if (r.son !== "don") logEv(g, _t("Yerebatan'ın altı"), r.son === "al" ? _t("Padişah sarnıcın dibinden bir Bizans hazinesi çıkardı. Kayıkçı o geceden beri konuşmuyor.") : r.son === "birak" ? _t("Padişah sarnıçta bulduğu hazineye dokunmadı.") : _t("Padişahın kayığı sarnıçta su aldı; ıslak ama sağ döndü."), "hukumdar", ["osm"]);
  return E;
}
// Lanet: altın iade edilene ya da bir yıl dolana dek her ay küçük bir uğursuzluk
const UGUR = [[g => fx.unrest(g, 0.012), () => _t("Çarşıda sular bir gece kızıl aktı.")], [g => { g.court.nizam = clamp(g.court.nizam - 3, 0, 100); }, () => _t("Divanda bütün mumlar aynı anda söndü.")], [g => { g.court.plot = clamp((g.court.plot || 0) + 3, 0, 100); }, () => _t("Sarayın kuyusundan fısıltı geliyor.")], [g => { const H = g.court.harem; if (H && H.huzur != null) H.huzur = clamp(H.huzur - 5, 0, 100); }, () => _t("Haremde herkes aynı rüyayı gördü: yılan saçlı bir kadın.")]];
export function sarnicMonth(g) {
  if (!lanetVar(g)) return; const L = g.court.yb.lanet, n = monthIdx(g) - L.at; if (n <= 0) return;
  if (n > 12) { g.court.yb.lanet = null; logEv(g, _t("Lanet söndü"), _t("Kuyular sustu. Kimse nedenini sormadı."), "hukumdar", ["osm"]); return; }
  const U = UGUR[n % UGUR.length]; U[0](g); logEv(g, _t("Medusa'nın laneti"), U[1](), "hukumdar", ["osm"]);
}
export function lanetIade(g) { const L = lanetVar(g) && g.court.yb.lanet; if (!L || g.c.osm.gold < L.bed) return null; g.c.osm.gold -= L.bed; g.court.yb.lanet = null; adl(g, "ulema", 3); logEv(g, _t("Altın suya döndü"), _t("Hazine geceleyin sarnıca geri bırakıldı."), "hukumdar", ["osm"]); return _t("Altın suya döndü. Fısıltılar sustu."); }

const CSS = `
#yb{position:fixed;inset:0;z-index:2147480440;background:#040a0c;color:#F4E7CC;font-family:var(--serif);-webkit-user-select:none;user-select:none;touch-action:none}
#yb canvas{position:absolute;inset:0;width:100%;height:100%}
#yb .yb-u{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));display:flex;gap:10px;font-size:20px;font-weight:700;pointer-events:none}#yb .yb-u span{background:rgba(6,18,20,.82);border-radius:99px;padding:5px 14px}
#yb button{font:700 19px var(--serif);color:#F4E7CC;background:rgba(10,40,42,.92);border:1px solid #b8923a;border-radius:14px;min-height:50px;padding:6px 20px;cursor:pointer}
#yb .yb-b{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top))}
#yb .yb-a{position:absolute;left:0;right:0;bottom:max(16px,env(safe-area-inset-bottom));display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;padding:0 12px;animation:ybg .6s}@keyframes ybg{from{opacity:0;transform:translateY(24px)}}#yb .yb-a b{flex-basis:100%;text-align:center;font-size:clamp(22px,6vw,30px);color:#ffe6ae;text-shadow:0 2px 8px #000}#yb .yb-a .al{background:#7a5a14;border-color:#ffe08a}#yb .yb-a span{background:rgba(6,18,20,.88);border-radius:99px;padding:8px 14px;font-size:19px;font-weight:700}#yb .yb-a em{font-style:normal;color:#b8e08a}
#yb button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
`;
let cur = null;
export const sarnicOn = () => !!cur;
export function sarnicKapat() { if (cur) { const c = cur; cur = null; c.kok.remove(); } }
export function sarnicAc(g) {
  sarnicKapat(); if (!document.getElementById("yb-css")) { const s = document.createElement("style"); s.id = "yb-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"), me = cur = { kok }; kok.id = "yb"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Yerebatan'ın altı"));
  kok.innerHTML = `<canvas></canvas><div class="yb-u"><span></span><span></span></div><button type="button" class="yb-b">${_t("Geri dön")}</button>`; document.body.appendChild(kok); sound("pour");
  // sıralar: her sırada en az bir yol açık; açık yol öncekinden en çok bir adım uzakta
  const S = []; let a = 1; for (let i = 0; i < SIRA; i++) { a = clamp(a + Math.floor(Math.random() * 3) - 1, 0, 2); const dolu = i < 2 ? [] : [0, 1, 2].filter(k => k !== a && Math.random() < 0.72); S.push({ z: 12 + i * ARA, dolu, s: i > 0 && Math.random() < 0.75 ? a : null }); }
  const O = { S, x: 0, he: 0, z: 0, can: 3, para: 0, t0: performance.now(), son: 12 + SIRA * ARA + 6, evre: "yol", carp: 0, goz: 0 }; me.O = O;
  const [cs, ps] = kok.querySelectorAll(".yb-u span"), yaz = () => { cs.textContent = "🛶 " + "●".repeat(O.can) + "○".repeat(3 - O.can); ps.textContent = "🪙 " + O.para; }; yaz();
  return new Promise(ver => {
    const bitir = () => { if (cur !== me) return; sarnicKapat(); ver(true); };
    const kapa = (son, yazi) => { if (O.bitti) return; O.bitti = son; const E = sarnicYaz(g, { son, para: O.para }); const d = kok.querySelector(".yb-a") || kok.appendChild(document.createElement("div")); d.className = "yb-a"; d.innerHTML = `<b>${yazi}</b>${E.map(e => `<span>${e[0]} ${e[1]}${e[2] ? ` <em>+${e[2]}</em>` : ""}</span>`).join("")}<button type="button">${_t("Devam")}</button>`; const b = d.querySelector("button"); b.onclick = bitir; b.focus({ preventScroll: true }); const q = kok.querySelector(".yb-b"); if (q) q.remove(); };
    kok.querySelector(".yb-b").onclick = () => { if (O.evre === "yol") { O.evre = "son"; kapa("don", _t("Kayık geri döndü.")); } };
    const medusa = () => { O.evre = "medusa"; O.mt = performance.now(); sound("toll"); kok.querySelector(".yb-b").remove(); setTimeout(() => { if (cur !== me) return; const d = document.createElement("div"); d.className = "yb-a"; d.innerHTML = `<b>${_t("Medusa sana bakıyor.")}</b><button type="button" class="al">🪙 ${_t("Hazineyi al")}</button><button type="button">🌙 ${_t("Dokunma")}</button>`; kok.appendChild(d); const [x, y] = d.querySelectorAll("button"); x.onclick = () => { O.goz = performance.now(); O.al = 1; sound("coin"); sound("yel"); kapa("al", _t("Gözleri açıldı. Lanet seninle geliyor.")); }; y.onclick = () => { sound("chime"); kapa("birak", _t("Su duruldu. Taş yüz gülümsedi sanki.")); }; }, azHareket() ? 300 : 1500); };
    const git = e => { if (O.bas) O.he = clamp(O.bas.h + (e.clientX - O.bas.x) / (Math.min(kok.clientWidth, 620) * 0.24), -1.6, 1.6); };
    kok.addEventListener("pointerdown", e => { if (!e.target.closest("button")) O.bas = { x: e.clientX, h: O.he }; }); kok.addEventListener("pointermove", git); const bir = () => { O.bas = null; }; kok.addEventListener("pointerup", bir); kok.addEventListener("pointercancel", bir);
    const tus = e => { if (cur !== me) return removeEventListener("keydown", tus); const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && O.evre === "yol") { O.he = clamp(O.he + d * 0.62, -1.6, 1.6); e.preventDefault(); } }; addEventListener("keydown", tus);
    let on = performance.now(); const cv = kok.querySelector("canvas"); const don = now => {
      if (cur !== me) return; requestAnimationFrame(don); const dt = Math.min(0.05, (now - on) / 1000); on = now;
      if (O.evre === "yol") {
        const u = O.z / O.son, hiz = (4.2 + u * 3.2) * k01((now - O.t0) / 1800) * (now - O.carp < 500 ? 0.35 : 1), oz = O.z; O.z += hiz * dt; O.x += (O.he - O.x) * Math.min(1, dt * 7);
        for (const s of O.S) if (s.z - 1.4 > oz && s.z - 1.4 <= O.z) { if (s.dolu.some(k => Math.abs(YOL[k] - O.x) < 0.56)) { O.can--; O.carp = now; sound("hit"); sound("wood"); yaz(); if (!O.can) { O.evre = "son"; kapa("batti", _t("Kayık su aldı. Dönmek zorundasın.")); } } else if (s.s != null && Math.abs(YOL[s.s] - O.x) < 0.6) { s.s = null; O.para++; O.al1 = now; sound("coin"); yaz(); } }
        if (O.z >= O.son - 7 && O.evre === "yol") medusa();
      } else if (O.evre === "medusa" && O.z < O.son - 4.2) { O.z += 1.6 * dt; O.x += (0 - O.x) * dt * 2; }
      const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); ciz(c, w, h, now, O);
    };
    requestAnimationFrame(don); if (typeof window !== "undefined") window.__yb = me;
  });
}
const kar = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), rgb = a => `rgb(${a})`, SIS = [5, 16, 18];
function ciz(c, w, h, now, O) {
  const t = now / 1000, F = Math.min(w * 0.62, h * 0.95), cx = w / 2, uf = h * 0.43, sal = azHareket() ? 0 : Math.sin(t * 1.3) * 0.02, ov = (r, x, y, a, b) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b == null ? a : b), 0, 0, TAU); c.fill(); };
  const P = (x, y, z) => [cx + (x - O.x) * F / z, uf - y * F / z], TAV = 1.9, SU = -0.62;   // göz hizası 0
  c.save(); if (now - O.carp < 350 && !azHareket()) c.translate(Math.sin(now / 18) * 8 * (1 - (now - O.carp) / 350), 0); c.translate(cx, uf); c.rotate(sal - (O.he - O.x) * 0.05); c.translate(-cx, -uf);
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1c1a14"); g.addColorStop(0.43, rgb(SIS)); g.addColorStop(0.44, "#06181a"); g.addColorStop(1, "#0c3a3a"); c.fillStyle = g; c.fillRect(-60, -60, w + 120, h + 120);
  // suda fenerin altın yolu ve dalgalar
  const f = 1 + 0.06 * Math.sin(t * 9), is = c.createRadialGradient(cx, h * 0.98, 0, cx, h * 0.98, h * 0.75 * f); is.addColorStop(0, "rgba(255,180,80,.5)"); is.addColorStop(1, "rgba(255,150,50,0)"); c.fillStyle = is; c.fillRect(-60, uf, w + 120, h); for (let i = 0; i < 26; i++) { const z = 1.2 + ((i * 0.83 - O.z * 1.0) % 14 + 14) % 14, [x, y] = P(Math.sin(i * 9.1) * 3, SU, z), L = F * 0.3 / z; c.strokeStyle = `rgba(190,240,225,${0.4 * k01(1 - z / 14)})`; c.lineWidth = Math.max(1, 3 / z); c.beginPath(); c.moveTo(x - L, y); c.quadraticCurveTo(x, y - L * 0.12 * Math.sin(t * 2 + i), x + L, y); c.stroke(); }
  // sütun: gövde, başlık, kemer, sudaki aksi
  const sut = (x, z, tur) => { if (z < 0.35) return; const k = k01((z - 1) / 17), a = rgb(kar([224, 178, 112], SIS, k)), b = rgb(kar([112, 78, 48], SIS, k)), r = 0.2, [X, Y] = P(x, SU, z), [, T] = P(x, TAV - 0.55, z), W = r * F / z; const G = c.createLinearGradient(X - W, 0, X + W, 0), sol = x < O.x; G.addColorStop(0, sol ? b : a); G.addColorStop(0.5, rgb(kar([196, 146, 90], SIS, k))); G.addColorStop(1, sol ? a : b);
    c.globalAlpha = 0.28 * (1 - k); c.fillStyle = G; c.fillRect(X - W, Y, W * 2, (Y - T) * 0.6); c.globalAlpha = 1; c.fillStyle = G; c.fillRect(X - W, T, W * 2, Y - T); c.beginPath(); c.moveTo(X - W, T + W * 0.5); c.lineTo(X - W * 1.9, T - W * 0.6); c.lineTo(X + W * 1.9, T - W * 0.6); c.lineTo(X + W, T + W * 0.5); c.fill(); c.fillStyle = b; c.fillRect(X - W * 2.05, T - W * 1.05, W * 4.1, W * 0.5); c.fillRect(X - W * 1.1, T + W * 0.45, W * 2.2, W * 0.2); if (tur) { c.strokeStyle = `rgba(60,36,20,${0.6 * (1 - k)})`; c.lineWidth = Math.max(1, W * 0.08); for (let j = 1; j < 7; j++) { const y = T + (Y - T) * j / 7; c.beginPath(); c.ellipse(X, y, W * 0.5, W * 0.3, 0, 0.3, 2.8); c.stroke(); } } ov(`rgba(190,240,225,${0.35 * (1 - k)})`, X, Y, W * 1.5, W * 0.24); };
  const kemer = z => { const k = k01((z - 1) / 17), L = [-3.75, -2.5, -1.25, 0, 1.25, 2.5, 3.75]; c.fillStyle = rgb(kar([112, 74, 48], SIS, k)); const [, U] = P(0, 5, z), [, A] = P(0, TAV - 0.4, z), [, B] = P(0, TAV + 0.18, z); c.beginPath(); c.moveTo(-80, U); c.lineTo(w + 80, U); c.lineTo(w + 80, A); for (let i = L.length - 1; i > 0; i--) { const [x1] = P(L[i], 0, z), [x0] = P(L[i - 1], 0, z); c.lineTo(x1 - 0.1 * F / z, A); c.quadraticCurveTo((x0 + x1) / 2, B * 2 - A, x0 + 0.1 * F / z, A); } c.lineTo(-80, A); c.closePath(); c.fill(); };
  // Medusa: sonda
  const mz = O.son - O.z, med = () => { if (mz > 24 || mz < 0.5) return; const k = k01((mz - 4) / 18), [X, Y] = P(0, SU, mz), R = 0.92 * F / mz, cy = Y - R * 0.9, u = O.goz ? k01((now - O.goz) / 900) : 0; const ka = (a) => rgb(kar(a, SIS, k)); const ha = c.createRadialGradient(X, cy, 0, X, cy, R * 2.6); ha.addColorStop(0, u ? `rgba(60,255,150,${0.5 * u})` : `rgba(255,190,90,${0.35 * (1 - k)})`); ha.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = ha; c.fillRect(X - R * 3, cy - R * 3, R * 6, R * 6);
    c.save(); c.translate(X, cy); c.rotate(Math.PI); for (let i = 0; i < 13; i++) { const a = -Math.PI * 1.12 + i / 12 * Math.PI * 1.24, dal = Math.sin(t * (u ? 5 : 1) + i * 1.3) * (u ? 0.2 : 0.03); c.strokeStyle = ka(u > 0.5 ? [70, 150, 100] : [150, 138, 112]); c.lineWidth = R * 0.15; c.lineCap = "round"; const x1 = Math.cos(a) * R * 0.72, y1 = Math.sin(a) * R * 0.82, x2 = Math.cos(a + dal) * R * 1.3, y2 = Math.sin(a + dal) * R * 1.3; c.beginPath(); c.moveTo(x1, y1); c.bezierCurveTo(x1 * 1.4 + R * 0.12, y1 * 1.2, x2 * 0.8 - R * 0.16, y2 * 0.9, x2, y2); c.stroke(); ov(ka([196, 184, 152]), x2, y2, R * 0.1, R * 0.085); ov(u > 0.5 ? "#9dffb8" : ka([60, 52, 44]), x2, y2 - R * 0.02, R * 0.022); }
    ov(ka([198, 186, 156]), 0, 0, R * 0.74, R * 0.9); ov(ka([176, 162, 132]), 0, R * 0.62, R * 0.42, R * 0.24); for (const q of [-1, 1]) { c.strokeStyle = ka([108, 96, 76]); c.lineWidth = R * 0.07; c.beginPath(); c.moveTo(q * R * 0.12, -R * 0.24); c.quadraticCurveTo(q * R * 0.3, -R * 0.4, q * R * 0.52, -R * 0.2); c.stroke(); ov(ka([232, 224, 200]), q * R * 0.3, -R * 0.08, R * 0.16, R * (0.035 + 0.075 * Math.max(u, 0.25))); if (u) { const y = c.createRadialGradient(q * R * 0.3, -R * 0.08, 0, q * R * 0.3, -R * 0.08, R * 0.34); y.addColorStop(0, `rgba(150,255,170,${u})`); y.addColorStop(1, "rgba(40,255,120,0)"); c.fillStyle = y; c.fillRect(q * R * 0.3 - R * 0.4, -R * 0.5, R * 0.8, R * 0.8); } ov("#1a1a14", q * R * 0.3, -R * 0.08, R * 0.045, R * 0.075 * Math.max(u, 0.35)); } c.strokeStyle = ka([128, 114, 90]); c.lineWidth = R * 0.07; c.beginPath(); c.moveTo(0, -R * 0.12); c.lineTo(-R * 0.08, R * 0.24); c.lineTo(R * 0.08, R * 0.26); c.stroke(); c.strokeStyle = ka([112, 70, 58]); c.beginPath(); c.moveTo(-R * 0.22, R * 0.48); c.quadraticCurveTo(0, R * (0.4 + 0.1 * u), R * 0.22, R * 0.48); c.stroke(); c.restore();
    if (!O.al) for (const q of [-1, 1]) { const x = X + q * R * 1.65, y = Y + R * 0.1; c.fillStyle = ka([112, 66, 30]); c.fillRect(x - R * 0.5, y - R * 0.44, R, R * 0.48); c.fillStyle = ka([222, 176, 84]); c.fillRect(x - R * 0.5, y - R * 0.3, R, R * 0.06); c.fillRect(x - R * 0.06, y - R * 0.36, R * 0.12, R * 0.18); for (let i = 0; i < 11; i++) ov(ka([248, 206, 90]), x - R * 0.42 + (i % 6) * R * 0.165, y - R * (0.46 + Math.floor(i / 6) * 0.09), R * 0.1, R * 0.065); const p = (Math.sin(t * 3 + q) + 1) / 2; ov(`rgba(255,250,200,${p * (1 - k)})`, x + q * R * 0.2, y - R * 0.52, R * 0.04, R * 0.13); ov(`rgba(255,250,200,${p * (1 - k)})`, x + q * R * 0.2, y - R * 0.52, R * 0.13, R * 0.03); } };
  // arkadan öne
  const L = O.S.map(s => ({ z: s.z - O.z, s })).filter(q => q.z > 0.35 && q.z < 34).sort((a, b) => b.z - a.z); if (mz >= 0.5) for (let i = 3; i >= 0; i--) { const z = mz + 2 + i * 5; if (z < 26) { kemer(z); for (const x of [-3.75, -2.5, 2.5, 3.75]) sut(x, z); } } med();
  for (const { z, s } of L) { kemer(z); for (const x of [-3.75, -2.5, 2.5, 3.75]) sut(x, z, x === 2.5); for (const k of s.dolu) sut(YOL[k], z, k === 1); if (s.s != null) { const [X, Y] = P(YOL[s.s], SU + 0.24 + Math.sin(t * 2 + z) * 0.03, z), r = 0.13 * F / z, a = k01(1.25 - z / 18); const p = c.createRadialGradient(X, Y, 0, X, Y, r * 3); p.addColorStop(0, `rgba(255,210,100,${0.6 * a})`); p.addColorStop(1, "rgba(255,190,80,0)"); c.fillStyle = p; c.fillRect(X - r * 3, Y - r * 3, r * 6, r * 6); c.globalAlpha = a; ov("#f6cc4a", X, Y, r * Math.max(0.18, Math.abs(Math.cos(t * 3 + z))), r); c.globalAlpha = 1; } }
  // damlalar ve yarasalar
  for (let i = 0; i < 8; i++) { const u = (t * 0.6 + rnd(i)) % 1; c.fillStyle = `rgba(200,240,230,${0.6 * (1 - u)})`; c.fillRect(rnd(i + 9) * w, u * u * h * 0.7, 1.6, 9); } for (let i = 0; i < 4; i++) { const x = ((t * 60 + i * w / 3) % (w * 1.3)) - w * 0.15, y = h * (0.1 + i * 0.05) + Math.sin(t * 5 + i) * 12, q = Math.sin(t * 16 + i) * 7; c.fillStyle = "#0a0806"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 9, y - 9 - q, x - 20, y - q); c.quadraticCurveTo(x - 9, y, x, y + 5); c.quadraticCurveTo(x + 9, y, x + 20, y - q); c.quadraticCurveTo(x + 9, y - 9 - q, x, y); c.fill(); }
  c.restore();
  // kayığın burnu ve fener
  const B = Math.min(w * 0.2, h * 0.3), by = h + 4, bx = cx + (O.he - O.x) * 26, dl = azHareket() ? 0 : Math.sin(t * 1.7) * 3; c.fillStyle = "#3a200e"; c.beginPath(); c.moveTo(bx - B, by); c.quadraticCurveTo(bx - B * 0.6, by - B * 0.6 + dl, bx, by - B * 1.02 + dl); c.quadraticCurveTo(bx + B * 0.6, by - B * 0.6 + dl, bx + B, by); c.fill(); c.fillStyle = "#8a5226"; c.beginPath(); c.moveTo(bx - B * 0.76, by); c.quadraticCurveTo(bx - B * 0.42, by - B * 0.5 + dl, bx, by - B * 0.84 + dl); c.quadraticCurveTo(bx + B * 0.42, by - B * 0.5 + dl, bx + B * 0.76, by); c.fill(); c.strokeStyle = "#5a3216"; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, by - B * 0.86 + dl); c.lineTo(bx, by); c.stroke();
  const fx0 = bx, fy = by - B * 1.24 + dl, hl = c.createRadialGradient(fx0, fy, 0, fx0, fy, B * 0.95 * f); hl.addColorStop(0, "rgba(255,226,150,.85)"); hl.addColorStop(0.25, "rgba(255,180,80,.35)"); hl.addColorStop(1, "rgba(255,150,50,0)"); c.fillStyle = hl; c.fillRect(fx0 - B, fy - B, B * 2, B * 2); c.strokeStyle = "#c9973c"; c.lineWidth = 3; c.strokeRect(fx0 - B * 0.08, fy - B * 0.12, B * 0.16, B * 0.24); ov("#fff4c4", fx0, fy, B * 0.045, B * 0.08 * f);
  if (O.goz) { const u = k01((now - O.goz) / 900) * (0.75 + 0.25 * Math.sin(t * 4)); c.fillStyle = `rgba(20,160,80,${0.2 * u})`; c.fillRect(0, 0, w, h); }
  if (now - O.carp < 400) { c.fillStyle = `rgba(200,40,20,${0.35 * (1 - (now - O.carp) / 400)})`; c.fillRect(0, 0, w, h); }
  if (O.evre === "yol" && now - O.t0 < 3800) { const a = k01((3800 - (now - O.t0)) / 500), x = cx + Math.sin(t * 2.4) * w * 0.12; c.globalAlpha = a; c.textAlign = "center"; simgeCiz(c, "parmak", x, h * 0.62 - Math.min(w, h) * 0.035, Math.min(w, h) * 0.12); c.font = `700 ${Math.round(clamp(Math.min(w, h) * 0.066, 20, 32))}px "Cormorant Garamond", Georgia, serif`; c.lineWidth = 5; c.strokeStyle = "rgba(4,12,14,.85)"; const s = _t("Sağa sola çek, sütunlardan kaç"), q = Math.min(1, w * 0.9 / c.measureText(s).width); c.save(); c.translate(cx, h * 0.26); c.scale(q, q); c.strokeText(s, 0, 0); c.fillStyle = "#ffe9a8"; c.fillText(s, 0, 0); c.restore(); c.globalAlpha = 1; }
}
