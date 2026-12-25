// Zehirli sofra (1.53): çeşnigir yığıldı. Karanlıkta mumu dört kişiye tut, üç izi birden taşıyanı bul.
// Masumların her birinde bir iz eksiktir. İki yanlış ya da biten zaman: padişah ölür (sonra veliahtla sürer).
import { _t } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, T } from "./court.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { drawTalker } from "./talker.js";
import { k01, azHareket } from "./canli.js";

const TAU = Math.PI * 2, IZ = [["💧", () => _t("Terliyor"), "#9fd8f2"], ["🩸", () => _t("Yanağı çizik"), "#ff7a6a"], ["🟢", () => _t("Kolu lekeli"), "#8fd07a"]];
const KIM = [
  [() => _t("Aşçıbaşı"), { age: 50, skin: "#d9a57c", robe: "#e6dcc4", trim: "#9c7a3a", inner: "#c9b48c", hat: "takke", beard: "#4a3a2c", beardLen: 0.35, mustache: true }],
  [() => _t("Şerbetçi"), { age: 26, skin: "#c98f62", robe: "#7a2a4a", trim: "#d8b45a", inner: "#efe4cc", hat: "kulah", beard: null, beardLen: 0, mustache: true }],
  [() => _t("Hekim yamağı"), { age: 34, skin: "#e0b48c", robe: "#2a5560", trim: "#c9b070", inner: "#efe4cc", hat: "orfi", beard: "#2c1c10", beardLen: 0.25, mustache: true }],
  [() => _t("Sofracıbaşı"), { age: 60, skin: "#cf9a70", robe: "#5a4a22", trim: "#b8923a", inner: "#e6d8b8", hat: "bork", beard: "#cfc8bc", beardLen: 0.5, mustache: true }],
];
export const zehirSahne = sus => ({ acil: 1, geri: g => { if (!sus) g.court.done.zehir = null; }, bg: "gece", t: _t("Sofrada ölüm"), who: ["hekim"], x: _t("Çeşnigir şerbeti tattı ve yere yığıldı. Sen de bir yudum almıştın! Zehirleyen hâlâ bu odada."), ch: [{ t: _t("Mumu al, yüzlerine bak"), main: true, zehir: sus }] });
// r = { ok, yanlis }
export function zehirYaz(g, r) {
  const C = g.court;
  // ilk hata öldürmez: hekimbaşının tek panzehiri yetişir, ama bir ikincisi yoktur
  if (!r.ok && !C.panzehir) { C.panzehir = 1; C.hurt = monthIdx(g); C.plot *= 0.6; C.done.plotT = monthIdx(g); C.nizam = clamp(C.nizam - 5, 0, 100); fx.pres(g, -3); logEv(g, _t("Panzehir yetişti"), _t("Padişah üç gün kendine gelemedi. Hekimbaşının dolabında bir şişe daha yok."), "hukumdar", ["osm"]); return { ok: true, kurtuldu: true }; }
  if (!r.ok) { C.zehir = 1; C.dead = 1; C.olAt = monthIdx(g); logEv(g, _t("Padişah zehirlendi"), _t("Zehirleyen kalabalığa karıştı. Hekimler sabahı göremeden sustu."), "hukumdar", ["osm"]); return { died: true, gameover: true }; }
  C.plot = 0; C.done.plotT = monthIdx(g); fx.pres(g, r.yanlis ? 2 : 5); if (r.yanlis) C.nizam = clamp(C.nizam - 3, 0, 100); logEv(g, _t("Zehirleyen yakalandı"), r.yanlis ? _t("Önce bir masum suçlandı; sonra asıl el bulundu.") : _t("Padişah zehirleyeni mum ışığında, yüzünden tanıdı."), "hukumdar", ["osm"]); return { ok: true };
}
const CSS = `
#zh{position:fixed;inset:0;z-index:2147480440;background:#070404;color:#F4E7CC;font-family:var(--serif);-webkit-user-select:none;user-select:none;touch-action:none}
#zh canvas{position:absolute;inset:0;width:100%;height:100%}
#zh .zh-u{position:absolute;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));top:max(8px,env(safe-area-inset-top));display:flex;gap:8px;justify-content:center;flex-wrap:wrap;pointer-events:none;font-size:18px;font-weight:700}#zh .zh-u span{background:rgba(30,14,10,.9);border:1px solid #6a4a20;border-radius:99px;padding:4px 12px}
#zh .zh-c{flex-basis:100%;max-width:420px;height:9px;border-radius:9px;background:#2a1712;overflow:hidden}#zh .zh-c i{display:block;height:100%;background:linear-gradient(90deg,#4fae4a,#c8d45a);transform-origin:left}
#zh button{position:absolute;transform:translateX(-50%);font:700 19px var(--serif);color:#F4E7CC;background:rgba(74,22,18,.95);border:1px solid #b8923a;border-radius:14px;min-height:48px;min-width:118px;white-space:nowrap;padding:4px 12px;cursor:pointer}#zh button[disabled]{opacity:.35}
#zh .zh-a{position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;animation:zhg .6s}@keyframes zhg{from{opacity:0;transform:translateY(20px)}}#zh .zh-a b{display:block;font-size:clamp(23px,6vw,32px);color:#ffe6ae;text-shadow:0 2px 8px #000,0 0 14px #000;margin-bottom:10px;padding:0 14px}#zh .zh-a button{position:static;transform:none;background:#7a5a14}
#zh button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
`;
let cur = null;
export const zehirOn = () => !!cur;
export function zehirKapat() { if (cur) { const c = cur; cur = null; c.kok.remove(); } }
export function zehirAc(g) {
  zehirKapat(); if (!document.getElementById("zh-css")) { const s = document.createElement("style"); s.id = "zh-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"), me = cur = { kok }; kok.id = "zh"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Sofrada ölüm"));
  kok.innerHTML = `<canvas></canvas><div class="zh-u">${IZ.map(z => `<span><i style="font-style:normal;color:${z[2]}">${z[0]}</i> ${z[1]()}</span>`).join("")}<div class="zh-c"><i></i></div></div>`; document.body.appendChild(kok); sound("toll");
  const kar = [0, 1, 2, 3].sort(() => Math.random() - 0.5), eksik = [null, 0, 1, 2], K = kar.map(i => ({ ad: KIM[i][0](), look: { full: true, ...KIM[i][1] } })); [0, 1, 2, 3].sort(() => Math.random() - 0.5).forEach((k, j) => { K[k].iz = [0, 1, 2].filter(z => z !== eksik[j]); if (!j) K[k].suc = 1; });
  const SURE = 45 + T(g, "gozlem") * 0.2, O = { K, sure: SURE, kalan: SURE, yanlis: 0, x: -1, y: 0, t0: performance.now(), mesaj: null }; me.O = O;
  const dug = K.map((k, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = "☝ " + k.ad; kok.appendChild(b); b.onclick = () => sec(i); return b; }), bar = kok.querySelector(".zh-c i"); let ver;
  const bitir = ok => { if (O.bitti) return; O.bitti = ok ? "ok" : "ol"; O.bt = performance.now(); dug.forEach(b => b.remove()); sound(ok ? "clang" : "toll"); const d = document.createElement("div"); d.className = "zh-a"; d.innerHTML = `<b>${ok ? _t("Yakalandı!") : g.court && !g.court.panzehir ? _t("Hekimbaşı son şişeyi içirdi. Bu kez yaşadın.") : _t("Zehir kalbine ulaştı.")}</b><button type="button">${_t("Devam")}</button>`; kok.appendChild(d); const b = d.querySelector("button"); b.onclick = () => { if (cur !== me) return; zehirKapat(); ver({ ok, yanlis: O.yanlis }); }; b.focus({ preventScroll: true }); };
  const sec = i => { const k = K[i]; if (O.bitti || k.git) return; if (k.suc) { O.sec = i; return bitir(true); } k.git = performance.now(); O.yanlis++; dug[i].disabled = true; sound("hit"); O.mesaj = [_t("Masumdu!"), performance.now()]; O.kalan -= 12; if (O.yanlis > 1) bitir(false); };
  const yer = () => { const w = kok.clientWidth, h = kok.clientHeight, dik = w < h * 0.9, n = dik ? 2 : 4, ust = dik ? 104 : 66, sat = (h - ust - 8) / (dik ? 2 : 1), s = Math.min(w / n / 0.62, (sat - 56) / 0.86); O.s = s; K.forEach((k, i) => { k.x = w / n * (i % n + 0.5); k.y = ust + sat * (Math.floor(i / n) + 1) - 54; if (dug[i].isConnected) { dug[i].style.left = k.x + "px"; dug[i].style.top = k.y + "px"; } }); if (O.x < 0) { O.x = w / 2; O.y = h * 0.45; } return [w, h]; };
  const git = e => { if (e.target.closest("button")) return; O.dok = 1; O.x = e.clientX; O.y = e.clientY - (e.pointerType === "touch" ? 46 : 0); }; kok.addEventListener("pointerdown", git); kok.addEventListener("pointermove", git);
  dug.forEach((b, i) => b.addEventListener("focus", () => { if (b.matches(":focus-visible")) { O.dok = 1; O.x = K[i].x; O.y = K[i].y - O.s * 0.45; } }));
  const cv = kok.querySelector("canvas"), gol = document.createElement("canvas"); let on = performance.now();
  const don = now => {
    if (cur !== me) return; requestAnimationFrame(don); const dt = Math.min(0.05, (now - on) / 1000); on = now; const [w, h] = yer(); if (O.dok && !O.bitti) { O.kalan -= dt; if (O.kalan <= 0) bitir(false); } bar.style.transform = `scaleX(${k01(O.kalan / O.sure)})`;
    const q = Math.min(2, devicePixelRatio || 1); for (const x of [cv, gol]) if (x.width !== Math.round(w * q) || x.height !== Math.round(h * q)) { x.width = Math.round(w * q); x.height = Math.round(h * q); } ciz(cv.getContext("2d"), gol, q, w, h, now, O);
  };
  requestAnimationFrame(don); if (typeof window !== "undefined") window.__zh = me; return new Promise(v => { ver = v; });
}
function ciz(c, gol, q, w, h, now, O) {
  const t = now / 1000, s = O.s, u = k01(1 - O.kalan / O.sure), az = azHareket(), ov = (r, x, y, a, b, d) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b == null ? a : b, d || 0, 0, TAU); c.fill(); };
  c.setTransform(q, 0, 0, q, 0, 0); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#5a2a20"); g.addColorStop(1, "#2c1410"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  // çini duvar
  const B = 54; for (let y = 0; y < h; y += B) for (let x = (y / B) % 2 ? -B / 2 : 0; x < w + B; x += B) { c.strokeStyle = "rgba(220,170,90,.24)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + B / 2); c.lineTo(x + B / 2, y); c.lineTo(x + B, y + B / 2); c.lineTo(x + B / 2, y + B); c.closePath(); c.stroke(); ov("rgba(70,150,150,.3)", x + B / 2, y + B / 2, 6); }
  O.K.forEach((k, i) => {
    const yak = Math.hypot(O.x - k.x, O.y - (k.y - s * 0.55)) < s * 0.32, a = k.git ? 1 - k01((now - k.git) / 700) * 0.85 : O.bitti === "ok" && O.sec !== i ? 1 - k01((now - O.bt) / 700) * 0.72 : 1; if (O.bitti === "ok" && O.sec === i) { const z = k01((now - O.bt) / 600), H = c.createRadialGradient(k.x, k.y - s * 0.5, 0, k.x, k.y - s * 0.5, s * 0.55); H.addColorStop(0, `rgba(255,90,50,${0.85 * z})`); H.addColorStop(1, "rgba(255,60,30,0)"); c.fillStyle = H; c.fillRect(k.x - s * 0.55, k.y - s * 1.05, s * 1.1, s * 1.05); }
    c.save(); c.globalAlpha = a; c.beginPath(); c.rect(0, 0, w, k.y + 1); c.clip();
    drawTalker(c, k.x, k.y, s, "sen", { t, seed: i * 2.3, look: k.look, expr: O.bitti === "ok" && O.sec === i ? "saskin" : yak ? "endiseli" : "sakin" });
    const X = k.x, Y = k.y - s * 0.605;
    if (k.iz.includes(0)) for (let j = 0; j < 4; j++) { const v = (t * 0.22 + j * 0.27) % 1, x = X + [-0.092, 0.09, -0.066, 0.068][j] * s, y = Y + (-0.035 + v * 0.085) * s, r = s * 0.0135; c.fillStyle = "#c4ecff"; c.strokeStyle = "#3a7ea8"; c.lineWidth = Math.max(0.8, s * 0.003); c.beginPath(); c.moveTo(x, y - r * 1.9); c.quadraticCurveTo(x + r * 1.3, y, x, y + r); c.quadraticCurveTo(x - r * 1.3, y, x, y - r * 1.9); c.fill(); c.stroke(); }
    if (k.iz.includes(1)) { c.strokeStyle = "#c01818"; c.lineWidth = Math.max(1.6, s * 0.0085); c.lineCap = "round"; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(X + s * (0.05 + j * 0.02), Y + s * 0.008); c.lineTo(X + s * (0.036 + j * 0.02), Y + s * 0.056); c.stroke(); } }
    if (k.iz.includes(2)) { const x = X - s * 0.2, y = k.y - s * 0.2; ov("#4fbf3c", x, y, s * 0.038, s * 0.028, 0.4); ov("#4fbf3c", x + s * 0.03, y + s * 0.035, s * 0.02); ov("#4fbf3c", x - s * 0.03, y + s * 0.045, s * 0.013); ov("#4fbf3c", x + s * 0.005, y + s * 0.075, s * 0.011, s * 0.026); ov("rgba(210,255,170,.8)", x - s * 0.01, y - s * 0.008, s * 0.011, s * 0.006); }
    c.restore();
  });
  // karanlık: yalnız mumun çevresi görünür, zehir yayıldıkça daralır
  const f = 1 + (az ? 0 : 0.03 * Math.sin(t * 11) + 0.02 * Math.sin(t * 23)), R = s * (0.5 - 0.17 * u) * f, k = gol.getContext("2d"); k.setTransform(q, 0, 0, q, 0, 0); k.globalCompositeOperation = "source-over"; k.clearRect(0, 0, w, h); const aydin = O.bitti === "ok" ? k01((now - O.bt) / 900) : 0; k.fillStyle = `rgba(6,3,6,${0.93 - 0.78 * aydin})`; k.fillRect(0, 0, w, h); k.globalCompositeOperation = "destination-out";
  const r = k.createRadialGradient(O.x, O.y, 0, O.x, O.y, R); r.addColorStop(0, "rgba(0,0,0,1)"); r.addColorStop(0.6, "rgba(0,0,0,.92)"); r.addColorStop(1, "rgba(0,0,0,0)"); k.fillStyle = r; k.fillRect(O.x - R, O.y - R, R * 2, R * 2); c.drawImage(gol, 0, 0, w, h);
  const l = c.createRadialGradient(O.x, O.y, 0, O.x, O.y, R); l.addColorStop(0, "rgba(255,190,90,.16)"); l.addColorStop(1, "rgba(255,150,50,0)"); c.fillStyle = l; c.fillRect(O.x - R, O.y - R, R * 2, R * 2);
  if (!O.bitti) { const x = O.x + R * 0.62 * (O.x + R * 0.62 > w - 14 ? -1 : 1), y = O.y + R * 0.5, m = Math.max(10, s * 0.05); c.fillStyle = "#efe0b8"; c.fillRect(x - m * 0.4, y, m * 0.8, m * (3 - 1.8 * u)); ov("#ffb040", x, y - m * 0.8, m * 0.42 * f, m * 0.95 * f); ov("#fff4c4", x, y - m * 0.6, m * 0.2, m * 0.5); }
  // zehir: kenarlardan yeşil
  const v = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.62); v.addColorStop(0, "rgba(40,120,30,0)"); v.addColorStop(1, `rgba(50,140,40,${(0.1 + 0.5 * u) * (O.bitti === "ok" ? 0 : 1) * (az ? 1 : 0.85 + 0.15 * Math.sin(t * (3 + u * 5)))})`); c.fillStyle = v; c.fillRect(0, 0, w, h);
  if (O.bitti === "ol") { const z = k01((now - O.bt) / 1600); c.fillStyle = `rgba(4,0,2,${z * 0.9})`; c.fillRect(0, 0, w, h); }
  const yaz = (m, a, y) => { c.globalAlpha = a; c.textAlign = "center"; c.font = `700 ${Math.round(clamp(Math.min(w, h) * 0.07, 22, 34))}px "Cormorant Garamond", Georgia, serif`; c.lineWidth = 6; c.strokeStyle = "rgba(0,0,0,.9)"; c.strokeText(m, w / 2, y); c.fillStyle = "#ffe9a8"; c.fillText(m, w / 2, y); c.globalAlpha = 1; };
  if (O.mesaj && !O.bitti && now - O.mesaj[1] < 1800) yaz(O.mesaj[0], k01((1800 - now + O.mesaj[1]) / 400), h * (w > h ? 0.74 : 0.5)); else if (!O.dok && !O.bitti) yaz(_t("Üç izi de taşıyanı bul"), 1, h * (w > h ? 0.74 : 0.46));
}
