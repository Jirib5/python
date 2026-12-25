// Damlardan kaçış (1.54): nizam bitince yeniçeri sarayı basar. Padişah gece kubbelerin üstünden sahildeki kayığa koşar.
// Dokun: atla; basılı tut: kaftan açılır, süzülürsün. Düşmek ve bacaya çarpmak peşindekileri yaklaştırır.
import { _t } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx } from "./court.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { person } from "./life.js";
import { has as rnd, k01, azHareket } from "./canli.js";
import { simgeCiz } from "./simge.js";

const TAU = Math.PI * 2, YER = 27, ATLA = 10.8, SUZ = 2.4, DAM = 12;
export const kacisSahne = () => ({ acil: 1, bg: "gece", t: _t("Saray basıldı!"), who: ["bostanci"], x: _t("Yeniçeriler kapıyı kırdı, meşaleler avluda. Sahilde bir kayık bekliyor."), ch: [{ t: _t("Damlara çık, kaç!"), main: true, kacis: 1 }, { t: _t("Kayığa bin, bir daha dönme"), fx: g => { g.court.sonu = "surgun"; logEv(g, _t("Padişah kayboldu"), _t("Sahildeki kayık şafakta boş bulundu. Padişahı bir daha gören olmadı."), "hukumdar", ["osm"]); return { text: _t("Kürekler suya girdi. Sarayın ışıkları birer birer küçüldü; arkana bir kez baktın."), died: true, gameover: true }; } }, { t: _t("Tahtımda beklerim"), fx: g => { g.court.collapsed = 1; return { text: _t("Kapı açıldı. Seni tahtından onlar kaldırdı."), revolt: true }; } }] });
export function kacisYaz(g, ok) {
  const C = g.court; if (!ok) { C.collapsed = 1; C.sonu = "kafes"; logEv(g, _t("Padişah yakalandı"), _t("Damların üstünde yakalanan padişah tahttan indirildi."), "hukumdar", ["osm"]); return ""; }
  C.nizam = Math.max(C.nizam, 28); C.disiplin = Math.max(C.disiplin || 0, 35); if (C.ocak) { C.ocak.moral = Math.max(C.ocak.moral, 35); C.ocak.kazan = monthIdx(g); } if (g.c.osm.gold > 0) g.c.osm.gold = Math.round(g.c.osm.gold * 0.5); g.c.osm.unrest = Math.min(g.c.osm.unrest || 0, 0.15); fx.pres(g, -4);
  logEv(g, _t("Şafakta dönüş"), _t("Padişah geceyi Üsküdar'da geçirdi, sabah sadık sipahilerle saraya döndü. Hazinenin yarısı yağmalanmıştı."), "hukumdar", ["osm"]); return _t("Şafakta sadık sipahilerle döndün. Taht senin, hazinenin yarısı gitti.");
}
const CSS = `
#kc{position:fixed;inset:0;z-index:2147480440;background:#0a0a1c;color:#F4E7CC;font-family:var(--serif);-webkit-user-select:none;user-select:none;touch-action:none;outline:none}
#kc canvas{position:absolute;inset:0;width:100%;height:100%}
#kc .kc-u{position:absolute;left:50%;transform:translateX(-50%);top:max(12px,env(safe-area-inset-top));width:min(70vw,420px);height:26px;pointer-events:none}#kc .kc-u i{position:absolute;left:0;right:0;top:11px;height:5px;border-radius:9px;background:rgba(244,231,204,.28)}#kc .kc-u span{position:absolute;top:0;font-size:20px;line-height:26px;transform:translateX(-50%)}
#kc .kc-a{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;animation:kcg .6s}@keyframes kcg{from{opacity:0;transform:translateY(20px)}}#kc .kc-a b{display:block;font-size:clamp(23px,6vw,32px);color:#ffe6ae;text-shadow:0 2px 8px #000,0 0 14px #000;margin-bottom:10px;padding:0 14px}#kc .kc-a button{font:700 20px var(--serif);color:#F4E7CC;background:#7a5a14;border:1px solid #ffe08a;border-radius:14px;min-height:50px;min-width:130px;cursor:pointer}
#kc button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
`;
let cur = null;
export const kacisOn = () => !!cur;
export function kacisKapat() { if (cur) { const c = cur; cur = null; c.kok.remove(); } }
// damlar: { x, w, y, k: kubbeli mi, b: baca yerleri }; y yukarı artar
export function damlar(R = Math.random) {
  const L = [{ x: -8, w: 20, y: 0, k: 0, b: [] }]; for (let i = 1; i <= DAM; i++) { const o = L[i - 1], ara = 1.7 + R() * 1.1 + i * 0.05, w = 8.5 + R() * 4, y = clamp(o.y + (R() * 2.1 - 1.15), -1.8, 1.8), k = i % 3 === 2 ? 1 : 0; L.push({ x: o.x + o.w + ara, w, y, k, b: !k && i > 1 && R() < 0.8 ? [w * (0.45 + R() * 0.12)] : [] }); }
  return L;
}
export const yuzey = (d, x) => { const u = x - d.x; if (!d.k || u < 1.2 || u > d.w - 1.2) return d.y; const n = Math.max(1, Math.round((d.w - 2.4) / 3.2)); return d.y + 0.62 * Math.pow(Math.sin((u - 1.2) / (d.w - 2.4) * n * Math.PI), 2); };
export function kacisAc() {
  kacisKapat(); if (!document.getElementById("kc-css")) { const s = document.createElement("style"); s.id = "kc-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"), me = cur = { kok }; kok.id = "kc"; kok.tabIndex = -1; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Saray basıldı!")); kok.innerHTML = `<canvas></canvas><div class="kc-u"><i></i><span class="a">🔥</span><span class="p">👑</span><span style="left:100%">⛵</span></div>`; document.body.appendChild(kok); kok.focus({ preventScroll: true }); sound("davul");
  const L = damlar(), sn = L[L.length - 1], O = { L, son: sn.x + sn.w, x: 0, y: 0, vy: 0, yer: 1, ara: 100, t0: performance.now(), kam: 0, carp: 0, dus: 0, tut: 0, bek: -1, hava: 0, evre: "bekle" }; me.O = O; let ver;
  const bas = e => { if (e && e.target.closest && e.target.closest("button")) return; O.tut = 1; O.bek = performance.now(); if (O.evre === "bekle") { O.evre = "kos"; O.t0 = performance.now(); } }, birak = () => { O.tut = 0; if (O.vy > 6 && O.evre === "kos") O.vy = 6; }; O.basT = bas; O.birakT = birak;
  kok.addEventListener("pointerdown", bas); kok.addEventListener("pointerup", birak); kok.addEventListener("pointercancel", birak);
  const kd = e => { if (cur !== me) return removeEventListener("keydown", kd); if ((e.key === " " || e.key === "ArrowUp") && !O.bit) { e.preventDefault(); if (!e.repeat) bas(); } }, ku = e => { if (cur !== me) return removeEventListener("keyup", ku); if (e.key === " " || e.key === "ArrowUp") birak(); }; addEventListener("keydown", kd); addEventListener("keyup", ku);
  const bitir = ok => { if (O.bit) return; O.bit = ok ? "ok" : "yok"; O.bt = performance.now(); O.evre = "son"; sound(ok ? "chime" : "toll"); setTimeout(() => { if (cur !== me) return; const d = document.createElement("div"); d.className = "kc-a"; d.innerHTML = `<b>${ok ? _t("Kurtuldun!") : _t("Yakalandın.")}</b><button type="button">${_t("Devam")}</button>`; kok.appendChild(d); const b = d.querySelector("button"); b.onclick = () => { if (cur !== me) return; kacisKapat(); ver(ok); }; b.focus({ preventScroll: true }); }, ok ? 1500 : 700); };
  const adim = (dt, now) => {
    if (O.evre !== "kos") return; const hiz = (5.3 + 1.2 * k01(O.x / O.son)) * (now - O.carp < 450 ? 0.35 : 1), ox = O.x; O.x += hiz * dt; O.ara = Math.min(100, O.ara + 2.2 * dt);
    const d = O.L.find(d => O.x >= d.x && O.x <= d.x + d.w), ys = d ? yuzey(d, O.x) : null;
    if (O.yer) { if (d) { O.y = ys; O.kd = now; } else { O.yer = 0; O.vy = 0; } }
    if (now - O.bek < 130 && (O.yer || now - (O.kd || 0) < 110)) { O.vy = ATLA; O.yer = 0; O.bek = -1; O.kd = 0; O.hava = now; sound("step"); }
    if (!O.yer) { O.vy -= YER * dt; if (O.tut && O.vy < -SUZ) O.vy = -SUZ; O.suz = O.tut && O.vy <= -SUZ + 0.1; const oy = O.y; O.y += O.vy * dt; if (d && O.vy <= 0 && O.y <= ys && oy >= ys - 0.75) { O.y = ys; O.yer = 1; O.vy = 0; O.suz = 0; O.kon = now; sound("stone"); } }
    // baca
    for (const q of O.L) for (const b of q.b) { const bx = q.x + b; if (ox < bx - 0.3 && O.x >= bx - 0.3 && O.y < q.y + 0.95) { O.carp = now; O.ara -= 26; q.b = []; O.toz = [bx, q.y + 0.4, now]; sound("hit"); } }
    if (O.x >= O.son - 0.3 && O.yer) { O.evre = "ucus"; O.ut = now; O.ux = O.x; O.uy = O.y; sound("yel"); }
    else if (O.y < -5.2) { O.ara -= 38; O.dus = now; sound("hit"); const n = O.L.find(q => q.x + q.w > O.x + 1) || sn; O.x = Math.max(O.x, n.x + 0.6); O.y = yuzey(n, O.x) + 2; O.vy = 0; O.yer = 0; }
    if (O.ara <= 0) bitir(false);
  };
  const cv = kok.querySelector("canvas"), pa = kok.querySelector(".a"), pp = kok.querySelector(".p"); let on = performance.now(); O.adim = adim;
  const don = now => {
    if (cur !== me) return; requestAnimationFrame(don); let dt = Math.min(0.06, (now - on) / 1000); on = now; while (dt > 0) { const k = Math.min(dt, 1 / 90); adim(k, now); dt -= k; }
    if (O.evre === "ucus" && now - O.ut > 1500) { sound("pour"); bitir(true); }
    const u = k01(O.x / O.son); pp.style.left = u * 100 + "%"; pa.style.left = Math.max(0, u * 100 - 3 - O.ara * 0.13) + "%";
    const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); ciz(c, w, h, now, O);
  };
  requestAnimationFrame(don); if (typeof window !== "undefined") window.__kc = me; return new Promise(v => { ver = v; });
}
function ciz(c, w, h, now, O) {
  const t = now / 1000, az = azHareket(), U = Math.min(h / 9.5, w / 9.5), ov = (r, x, y, a, b) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b == null ? a : b, 0, 0, TAU); c.fill(); };
  let px = O.x, py = O.y; const uc = O.evre === "ucus" || O.bit === "ok", ku = uc ? k01((now - O.ut) / 1500) : 0, KX = O.son + 6.2, DEN = -4.1; if (uc) { px = O.ux + (KX - O.ux) * ku; py = O.uy + 3.2 * Math.sin(ku * Math.PI * 0.62) - (O.uy - DEN - 0.25 + 3.2 * Math.sin(Math.PI * 0.62)) * ku * ku; }
  const hd = Math.max(w * 0.24, U * 2.1); O.kam += (px - hd / U - O.kam) * (O.kam ? 0.2 : 1); if (!O.kam) O.kam = px - hd / U; O.ky = (O.ky == null ? py : O.ky + (clamp(py, uc ? -6.5 : -2, 3) - O.ky) * 0.06); const X = x => (x - O.kam) * U, Y = y => h * 0.6 - (y - O.ky * 0.6) * U;
  c.save(); if (now - O.carp < 300 && !az) c.translate(Math.sin(now / 16) * 6, 0);
  // gece göğü, ay, yıldızlar
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0b1030"); g.addColorStop(0.5, "#2a2450"); g.addColorStop(0.8, "#7a3a40"); g.addColorStop(1, "#c8602c"); c.fillStyle = g; c.fillRect(-10, -10, w + 20, h + 20);
  for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,248,220,${0.35 + 0.5 * Math.abs(Math.sin(t * (0.6 + rnd(i)) + i))})`; const r = 0.7 + rnd(i + 5) * 1.4; c.fillRect(rnd(i * 3) * w, rnd(i * 7) * h * 0.5, r, r); }
  const ax = w * 0.76, ay = h * 0.2, ar = Math.min(w, h) * 0.095, ah = c.createRadialGradient(ax, ay, ar * 0.5, ax, ay, ar * 4); ah.addColorStop(0, "rgba(255,240,200,.4)"); ah.addColorStop(1, "rgba(255,240,200,0)"); c.fillStyle = ah; c.fillRect(ax - ar * 4, ay - ar * 4, ar * 8, ar * 8); ov("#fbeecb", ax, ay, ar); ov("rgba(214,190,140,.5)", ax - ar * 0.3, ay + ar * 0.2, ar * 0.22); ov("rgba(214,190,140,.4)", ax + ar * 0.35, ay - ar * 0.25, ar * 0.15);
  // uzakta camiler: iki kat
  for (const [hiz, renk, z, S] of [[0.06, "#1d1a40", 0.56, 0.9], [0.16, "#2a1c3a", 0.66, 1.25]]) { const p = U * 8 * S, k0 = O.kam * U * hiz; c.fillStyle = renk; for (let i = Math.floor(k0 / p) - 1; i < (k0 + w) / p + 1; i++) { const x = i * p - k0, y = h * z, r = U * S * (0.95 + 0.4 * rnd(i + S * 9)); c.fillRect(x - r * 1.6, y - r * 0.4, r * 3.2, h); c.beginPath(); c.arc(x, y - r * 0.4, r, Math.PI, 0); c.fill(); for (const q of [-1, 1]) { c.beginPath(); c.arc(x + q * r * 1.1, y - r * 0.2, r * 0.45, Math.PI, 0); c.fill(); const m = x + q * r * 1.85; c.fillRect(m - r * 0.08, y - r * 2.3, r * 0.16, r * 4); c.fillRect(m - r * 0.14, y - r * 1.6, r * 0.28, r * 0.1); c.beginPath(); c.moveTo(m - r * 0.1, y - r * 2.3); c.lineTo(m, y - r * 2.9); c.lineTo(m + r * 0.1, y - r * 2.3); c.fill(); } } c.fillRect(0, h * z + U * 0.3, w, h); }
  // alttan yangın ışığı ve kıvılcım
  const a = c.createLinearGradient(0, h * 0.55, 0, h); a.addColorStop(0, "rgba(255,120,40,0)"); a.addColorStop(1, `rgba(255,130,50,${0.6 + (az ? 0 : 0.1 * Math.sin(t * 9))})`); c.fillStyle = a; c.fillRect(-10, h * 0.55, w + 20, h * 0.45);
  // deniz ve kayık
  const sx = X(O.son + 1.4); if (sx < w) { const D = c.createLinearGradient(0, Y(DEN), 0, h); D.addColorStop(0, "#2c4a72"); D.addColorStop(1, "#0c1c38"); c.fillStyle = D; c.fillRect(sx, Y(DEN), w - sx + 20, h); for (let i = 0; i < 14; i++) { const x = sx + rnd(i) * (w - sx), y = Y(DEN) + 6 + rnd(i + 4) * h * 0.3; c.fillStyle = `rgba(255,236,190,${0.2 + 0.3 * Math.abs(Math.sin(t * 2 + i))})`; c.fillRect(x, y, U * 0.7, 2); }
    const kx = X(KX), y = Y(DEN) + Math.sin(t * 2) * 3 + (ku >= 1 ? 4 : 0); person(c, kx + U * 1, y + U * 0.1, U * 1.5, { t, seed: 3, robe: "#8a2a22", hat: "takke", dir: -1, act: "stand" }); if (uc && ku >= 1) person(c, kx - U * 0.35, y + U * 0.12, U * 1.7, { t, seed: 0, robe: "#c22a2a", trim: "#ffd76a", inner: "#f4ead0", hat: "sarik", dir: 1, act: "stand" });
    c.fillStyle = "#6a3a18"; c.beginPath(); c.moveTo(kx - U * 1.9, y - U * 0.35); c.quadraticCurveTo(kx, y + U * 0.1, kx + U * 1.9, y - U * 0.5); c.quadraticCurveTo(kx + U * 1.2, y + U * 0.6, kx, y + U * 0.55); c.quadraticCurveTo(kx - U * 1.3, y + U * 0.55, kx - U * 1.9, y - U * 0.35); c.fill(); c.strokeStyle = "#e0b04a"; c.lineWidth = 3; c.beginPath(); c.moveTo(kx - U * 1.8, y - U * 0.28); c.quadraticCurveTo(kx, y + U * 0.18, kx + U * 1.8, y - U * 0.42); c.stroke(); }
  // damlar
  for (const d of O.L) { const x0 = X(d.x), x1 = X(d.x + d.w); if (x1 < -40 || x0 > w + 40) continue; const y = Y(d.y), W = x1 - x0;
    const D = c.createLinearGradient(0, y, 0, h); D.addColorStop(0, "#e2c79a"); D.addColorStop(0.5, "#a8744a"); D.addColorStop(1, "#7a3a20"); c.fillStyle = D; c.fillRect(x0 + U * 0.22, y, W - U * 0.44, h); c.fillStyle = "#1f6a7a"; c.fillRect(x0 + U * 0.22, y + U * 0.62, W - U * 0.44, U * 0.3); c.fillStyle = "#e8e0c8"; for (let i = 0.4; i < d.w - 0.4; i += 0.5) { c.beginPath(); c.moveTo(X(d.x + i), y + U * 0.77); c.lineTo(X(d.x + i) + U * 0.12, y + U * 0.66); c.lineTo(X(d.x + i) + U * 0.24, y + U * 0.77); c.lineTo(X(d.x + i) + U * 0.12, y + U * 0.88); c.fill(); }
    for (let i = 1; i < d.w - 1; i += 1.7) { const px = X(d.x + i), py = y + U * 1.25, l = rnd(Math.round(d.x * 3 + i * 7)) > 0.35; c.fillStyle = l ? "#ffc860" : "#3a2230"; c.beginPath(); c.moveTo(px, py + U * 1.1); c.lineTo(px, py + U * 0.3); c.quadraticCurveTo(px + U * 0.35, py - U * 0.15, px + U * 0.7, py + U * 0.3); c.lineTo(px + U * 0.7, py + U * 1.1); c.fill(); c.strokeStyle = "#6a3a22"; c.lineWidth = 1.5; c.stroke(); c.beginPath(); c.moveTo(px + U * 0.35, py + U * 0.08); c.lineTo(px + U * 0.35, py + U * 1.1); c.moveTo(px, py + U * 0.65); c.lineTo(px + U * 0.7, py + U * 0.65); c.stroke(); }
    // kurşun dam: yüzey çizgisi boyunca
    const nok = []; for (let i = 0; i <= d.w + 0.001; i += Math.min(0.25, d.w / 20)) nok.push([X(d.x + i), Y(yuzey(d, d.x + i))]); nok.push([x1, y]); const K = c.createLinearGradient(0, y - U * 0.6, 0, y + U * 0.4); K.addColorStop(0, "#a9b8d0"); K.addColorStop(1, "#4a5878"); c.fillStyle = K; c.beginPath(); c.moveTo(x0, y + U * 0.34); nok.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(x1, y + U * 0.34); c.closePath(); c.fill(); c.strokeStyle = "rgba(30,38,64,.5)"; c.lineWidth = 1.5; for (let i = 0.5; i < d.w; i += 0.6) { c.beginPath(); c.moveTo(X(d.x + i), Y(yuzey(d, d.x + i))); c.lineTo(X(d.x + i), y + U * 0.34); c.stroke(); } c.strokeStyle = "#eef4ff"; c.lineWidth = 2.5; c.beginPath(); nok.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); if (d.k) for (let n = Math.max(1, Math.round((d.w - 2.4) / 3.2)), i = 0; i < n; i++) { const x = X(d.x + 1.2 + (d.w - 2.4) * (i + 0.5) / n), yy = Y(d.y + 0.62); c.strokeStyle = "#e8c050"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, yy); c.lineTo(x, yy - U * 0.3); c.stroke(); ov("#ffdf80", x, yy - U * 0.34, U * 0.07); }
    for (const b of d.b) { const x = X(d.x + b), H = U * 0.95; c.fillStyle = "#b0563a"; c.fillRect(x - U * 0.27, y - H, U * 0.54, H); c.strokeStyle = "#e8b090"; c.lineWidth = 1.2; for (let j = 1; j < 5; j++) { c.beginPath(); c.moveTo(x - U * 0.27, y - H * j / 5); c.lineTo(x + U * 0.27, y - H * j / 5); c.stroke(); } c.fillStyle = "#f0d8b0"; c.fillRect(x - U * 0.36, y - H - U * 0.08, U * 0.72, U * 0.16); for (let j = 0; j < 4; j++) { const v = (t * 0.5 + j / 4 + b) % 1; ov(`rgba(200,200,220,${0.35 * (1 - v)})`, x + v * U * 0.6, y - H - U * 0.2 - v * U * 1.5, U * (0.12 + v * 0.25)); } } }
  if (O.toz && now - O.toz[2] < 700) for (let i = 0; i < 9; i++) { const v = (now - O.toz[2]) / 700; c.fillStyle = "#b0563a"; c.fillRect(X(O.toz[0]) + (rnd(i) - 0.3) * U * 3 * v, Y(O.toz[1]) - (rnd(i + 3) * 2.2 * v - 3 * v * v) * U, U * 0.16, U * 0.12); }
  // peşindekiler: meşaleli yeniçeriler
  if (!uc) for (let i = 3; i >= 0; i--) { const wx = O.x - 1.5 - O.ara * 0.036 - i * 0.85, d = O.L.find(d => wx >= d.x && wx <= d.x + d.w), hop = d ? 0 : 0.8, y = d ? yuzey(d, wx) : O.L.reduce((m, q) => q.x + q.w < wx ? q.y : m, 0), x = X(wx), yy = Y(y + hop); if (x < -U) continue; const isk = c.createRadialGradient(x + U * 0.45, yy - U * 1.7, 0, x + U * 0.45, yy - U * 1.7, U * 1.5); isk.addColorStop(0, "rgba(255,180,70,.55)"); isk.addColorStop(1, "rgba(255,120,30,0)"); c.fillStyle = isk; c.fillRect(x - U * 1.2, yy - U * 3.3, U * 3.2, U * 3.2); person(c, x, yy, U * 1.65, { t: O.evre === "bekle" ? t : t * 1.9 + i, seed: i + 2, robe: ["#a02a24", "#23506a", "#a02a24", "#3a5a2a"][i], trim: "#e8c050", hat: "bork", dir: 1, act: O.evre === "bekle" ? "stand" : "walk", run: 1 }); c.strokeStyle = "#5a3418"; c.lineWidth = U * 0.08; c.beginPath(); c.moveTo(x + U * 0.3, yy - U * 0.85); c.lineTo(x + U * 0.45, yy - U * 1.6); c.stroke(); const f = 1 + 0.2 * Math.sin(t * 17 + i * 3); ov("#ff8a2a", x + U * 0.45, yy - U * 1.76, U * 0.13, U * 0.25 * f); ov("#ffe08a", x + U * 0.45, yy - U * 1.7, U * 0.065, U * 0.13 * f); }
  // padişah: açılan kaftan
  if (!(uc && ku >= 1)) { const x = X(px), y = Y(py), kos = O.evre === "kos" && O.yer, ac = O.suz || uc ? 1 : O.yer ? 0 : 0.45; O.ka = (O.ka || 0) + (ac - (O.ka || 0)) * 0.2; const z = O.ka, dl = Math.sin(t * 14) * U * 0.07, kos2 = O.evre === "bekle" ? 0.15 : 0.6;
    c.fillStyle = "#c22a2a"; c.strokeStyle = "#ffd76a"; c.lineWidth = Math.max(1.5, U * 0.05); c.beginPath(); c.moveTo(x + U * 0.1, y - U * 1.18); c.quadraticCurveTo(x - U * (0.5 + z * 0.7), y - U * (1.25 + z * 0.9), x - U * (kos2 + z * 1.1), y - U * (0.5 + z * 0.95) + dl); c.quadraticCurveTo(x - U * (0.4 + z * 0.45), y - U * (0.32 + z * 0.62) - dl, x - U * 0.12, y - U * 0.3); c.closePath(); c.fill(); c.stroke();
    c.save(); c.translate(x, y); if (!O.yer && !uc) c.rotate(clamp(-O.vy * 0.016, -0.16, 0.2)); if (now - O.carp < 450) c.rotate(0.35 * Math.sin((now - O.carp) / 450 * Math.PI)); person(c, 0, 0, U * 1.75, { t: kos ? t * 2 : O.yer ? t : 0.35, seed: 0, robe: "#c22a2a", trim: "#ffd76a", inner: "#f4ead0", hat: "sarik", dir: 1, act: O.evre === "bekle" || O.bit ? "stand" : "walk", run: 1 }); c.restore(); }
  for (let i = 0; i < 22; i++) { const v = (t * (0.12 + rnd(i) * 0.16) + rnd(i + 2)) % 1, x = ((rnd(i + 8) * w * 1.4 - O.kam * U * 0.5 + Math.sin(t + i) * 14) % (w * 1.1) + w * 1.1) % (w * 1.1); ov(`rgba(255,${150 + rnd(i) * 80 | 0},70,${0.8 * (1 - v)})`, x, h - v * h * 0.85, 1.7); }
  c.restore();
  if (O.ara < 45 && !O.bit) { const v = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.62); v.addColorStop(0, "rgba(255,90,20,0)"); v.addColorStop(1, `rgba(255,90,20,${(0.55 * (1 - O.ara / 45)) * (az ? 1 : 0.8 + 0.2 * Math.sin(t * 8))})`); c.fillStyle = v; c.fillRect(0, 0, w, h); }
  if (O.bit === "yok") { c.fillStyle = `rgba(10,2,2,${0.72 * k01((now - O.bt) / 900)})`; c.fillRect(0, 0, w, h); }
  const yaz = (m, y) => { c.textAlign = "center"; let p = Math.round(clamp(Math.min(w, h) * 0.075, 22, 34)); c.font = `700 ${p}px "Cormorant Garamond", Georgia, serif`; while (c.measureText(m).width > w * 0.92 && p > 14) c.font = `700 ${--p}px "Cormorant Garamond", Georgia, serif`; c.lineWidth = 6; c.strokeStyle = "rgba(8,6,20,.9)"; c.strokeText(m, w / 2, y); c.fillStyle = "#ffe9a8"; c.fillText(m, w / 2, y); };
  if (O.evre === "bekle") { yaz(_t("Dokun: atla · Basılı tut: süzül"), h * 0.3); simgeCiz(c, "parmak", w / 2, h * 0.3 + U * (0.9 + 0.12 * Math.sin(t * 5)), U * 1.05); }
}
