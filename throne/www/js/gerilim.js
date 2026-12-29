// Gerilim sahneleri (1.28): taht kavgası ve zaman atlaması. Tam ekran, sinema bantlı, sesli çizimler.
//   kavga(n): ipuçları toplanırken Murad'la üç karşılaşma (atlı, avlu, şerbet). Üçüncüsünde taht yolu seçilir.
//   atlama({ad, yol}): ipuçları birleşince kâğıt yanar, sekiz yıl akar, 1574 kışı gelir, kement kapıya dayanır.
// Oyuncuya "geçmek ister misin" diye sorulmaz. Dokununca sıradaki kareye geçilir; seçenek varsa seçim beklenir.
import { siradan } from "./atcins.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal } from "./state.js";
import { changeRel } from "./sim.js";
import { esc } from "./util.js";
import { sound } from "./audio.js";
import { drawTalker } from "./talker.js";
import { gallopHorse } from "./anim.js";
import { drawYilBg, princeLook } from "./yillar.js";
import { kavgaSoz, yilSoz } from "./huytaht.js";
import { kendiYuz, kendiStil } from "./kendi.js";
import { seated } from "./flat.js";
import { altinTaht } from "./tahtciz.js";
import { tahtFigur } from "./sehzadeler.js";

const TAU = Math.PI * 2, kis = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), yum = k => { k = kis(k); return k * k * (3 - 2 * k); };
const rs = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const az = () => window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;

// ============================================================ sahne düzeni
const CSS = `
#gr{position:fixed;inset:0;z-index:2147482000;background:#000;color:#F4E7CC;overflow:hidden;cursor:pointer;-webkit-user-select:none;user-select:none}
#gr canvas{position:absolute;inset:0;width:100%;height:100%}
#gr .gr-b{position:absolute;left:0;right:0;height:9%;background:#000;animation:grb .7s ease-out}
#gr .gr-b.a{top:0}#gr .gr-b.z{bottom:0}
@keyframes grb{from{height:50%}}
#gr .gr-alt{position:absolute;left:0;right:0;bottom:0;padding:46px max(18px,env(safe-area-inset-left)) calc(11% + 4px) max(18px,env(safe-area-inset-right));background:linear-gradient(transparent,rgba(0,0,0,.5) 40%,rgba(0,0,0,.8));display:grid;justify-items:center;gap:10px;pointer-events:none}
#gr .gr-y{margin:0;max-width:34em;text-align:center;font-family:var(--serif);font-size:clamp(20px,3.2vw + 8px,34px);line-height:1.2;font-weight:600;text-shadow:0 2px 10px #000,0 0 30px #000;opacity:0;transform:translateY(8px);transition:opacity .5s,transform .5s;text-wrap:balance}
#gr .gr-y.on{opacity:1;transform:none}
#gr .gr-y b{display:block;font:600 13px/1.4 inherit;font-size:13px;letter-spacing:.08em;color:#E8C27A}
#gr.sc .gr-alt{padding-bottom:max(12px,env(safe-area-inset-bottom))}
#gr .gr-s{display:grid;grid-template-columns:repeat(var(--n,1),1fr);gap:8px;width:min(860px,100%);pointer-events:auto}
#gr .gr-s:empty{display:none}#gr .gr-s button:only-child{width:min(280px,100%);justify-self:center;background:#8c2430;font-weight:700;font-size:19px}
#gr .gr-s button{font:inherit;font-size:16px;line-height:1.25;color:#F4E7CC;background:rgba(58,12,20,.92);border:1px solid #b8923a;border-radius:12px;padding:9px 12px;min-height:48px;cursor:pointer;text-align:center;text-wrap:balance}
#gr .gr-s button small{display:block;font-size:13px;color:#CDB894}
#gr .gr-s button.kn{display:flex;align-items:center;justify-content:center;gap:10px;background:linear-gradient(90deg,var(--kn),var(--kd));border-color:#E8C27A;grid-column:1/-1}
#gr .gr-s button.kn img{flex:none;width:36px;height:36px;margin:-3px 0;border-radius:50%;border:1.5px solid #E8C27A}
#gr .gr-s button:hover,#gr .gr-s button:focus-visible{background:#7a1f2b;border-color:#E8C27A;outline:none}
#gr .gr-i{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:2.2%;font-size:12.5px;color:#8f8068}
@media (max-width:640px){#gr .gr-s{grid-template-columns:repeat(2,1fr)}#gr .gr-s button:only-child,#gr .gr-s.tek button:last-child{grid-column:1/-1}}
@media (max-height:420px){#gr:not(.sc) .gr-alt{padding-bottom:calc(9% + 2px)}#gr .gr-y{font-size:22px}#gr .gr-s button{min-height:44px;padding:6px 10px;font-size:15px}}
`;
let cur = null;
export const gerilimOn = () => !!cur;
export function gerilimKapat() { if (!cur) return; const c = cur; cur = null; c.kok.remove(); removeEventListener("keydown", c.key, true); }
// kareler: [{ len, ciz(ctx,w,h,t), yazi: [[sn, söz, kim]], ses: [[sn, tür, arg]], sec: () => [{t, alt, fn}] , kes }]
export function oynat(kareler) {
  gerilimKapat();
  if (!document.getElementById("gr-css")) { const s = document.createElement("style"); s.id = "gr-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"); kok.id = "gr"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Taht kavgası"));
  kok.innerHTML = `<canvas aria-hidden="true"></canvas><div class="gr-b a"></div><div class="gr-b z"></div><div class="gr-alt"><p class="gr-y" aria-live="polite"></p><div class="gr-s"></div></div><span class="gr-i">${_t("Geçmek için dokun")}</span>`;
  document.body.appendChild(kok);
  return new Promise(bitti => {
    const cv = kok.querySelector("canvas"), y = kok.querySelector(".gr-y"), sb = kok.querySelector(".gr-s"), ip = kok.querySelector(".gr-i");
    const K = kareler.slice(); let i = 0, t = 0, son = performance.now(), yi = -1, si = 0, secildi = false;
    const yeni = () => { t = 0; yi = -1; si = 0; secildi = false; sb.innerHTML = ""; y.classList.remove("on"); ip.hidden = !!(K[i] && K[i].sec); kok.classList.toggle("sc", ip.hidden); };   // seçim beklerken "dokun" yazmaz, söz ve düğmeler alt şeride iner: yüzler açıkta kalır
    const ileri = () => { i++; if (i >= K.length) { gerilimKapat(); bitti(); return; } yeni(); };
    const secenek = () => {
      const L = K[i].sec(), n = L.filter(o => !o.kendi).length; sb.style.setProperty("--n", n); sb.classList.toggle("tek", n % 2 === 1);
      sb.innerHTML = L.map((o, k) => `<button type="button"${o.kendi ? ` class="kn"${kendiStil()}` : ""} data-k="${k}">${o.kendi ? `<img alt="" src="${kendiYuz()}">` : ""}${esc(o.t)}${o.alt ? `<small>${esc(o.alt)}</small>` : ""}</button>`).join("");
      sb.onclick = e => { const b = e.target.closest("[data-k]"); if (!b || secildi) return; e.stopPropagation(); secildi = true; sound("click"); const ek = L[+b.dataset.k].fn(); if (ek) K.splice(i + 1, 0, ...[].concat(ek)); ileri(); };
    };
    // uzun söz okunmadan geçmesin: karenin saati biraz yavaşlar, resim ve sesler yazıdan kopmaz
    const hiz = (k, n) => { const Y = k.yazi || []; if (!Y[n]) return 1; const pay = (n + 1 < Y.length ? Y[n + 1][0] : k.sec ? 0 : k.len) - Y[n][0] - 0.2; return pay > 0 ? Math.min(1, pay / (0.7 + Y[n][1].length * 0.055)) : 1; };
    const atla = () => {
      const k = K[i]; if (t < 0.5) return;
      if (k.sec) { if (!sb.innerHTML) t = Math.max(t, k.len); return; }   // seçim beklenir: dokunuş yalnız düğmeleri çabuk getirir
      const sonraki = (k.yazi || []).find(z => z[0] > t); if (sonraki) t = sonraki[0]; else ileri();
    };
    const key = e => { if (e.key !== "Enter" && e.key !== " " && e.key !== "Escape") return; if (e.key !== "Escape" && e.target.closest && e.target.closest(".gr-s")) return; e.preventDefault(); e.stopPropagation(); atla(); };
    kok.addEventListener("click", atla); addEventListener("keydown", key, true);
    const me = cur = { kok, key, get i() { return i; }, get kare() { return K[i]; } };
    yeni();
    const dongu = now => {
      if (cur !== me) return;
      requestAnimationFrame(dongu);
      const dt = Math.min(0.1, (now - son) / 1000), k = K[i]; son = now; t += dt * hiz(k, yi);
      const q = Math.min(2, window.devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight;
      if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
      const ctx = cv.getContext("2d"); ctx.setTransform(q, 0, 0, q, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
      // dik ekranda sahne üstte, söz ve seçenekler altındaki siyah alanda
      const dik = h > w * 1.2, sh = dik ? Math.min(h * 0.6, w * 1.25) : h, sy = dik ? Math.max(h * 0.09, (h * 0.72 - sh) / 2) : 0;
      ctx.save(); if (dik) { ctx.beginPath(); ctx.rect(0, sy, w, sh); ctx.clip(); ctx.translate(0, sy); } try { k.ciz(ctx, w, sh, t); } catch (e) { if (!k.hata) { k.hata = 1; console.error(e); } } ctx.restore();
      const kar = k.kes ? 0 : 1 - kis(t / 0.5), sonKar = k.sec ? 0 : kis((t - k.len + 0.4) / 0.4);
      if (kar + sonKar > 0) { ctx.fillStyle = `rgba(0,0,0,${kis(kar + sonKar)})`; ctx.fillRect(0, 0, w, h); }
      const Y = k.yazi || []; let n = -1; for (let z = 0; z < Y.length; z++) if (t >= Y[z][0]) n = z;
      if (n !== yi) { yi = n; y.classList.remove("on"); if (n >= 0) { const [, soz, kim] = Y[n]; setTimeout(() => { if (cur !== me || yi !== n) return; y.innerHTML = (kim ? `<b>${esc(kim)}</b>` : "") + esc(soz); y.classList.add("on"); }, n ? 220 : 0); } }
      while (k.ses && si < k.ses.length && t >= k.ses[si][0]) { sound(k.ses[si][1], k.ses[si][2]); si++; }
      if (k.sec) { if (t >= k.len && !sb.innerHTML) secenek(); } else if (t >= k.len) ileri();
    };
    requestAnimationFrame(dongu);
  });
}

// ============================================================ çizim parçaları
const isik = (ctx, x, y, r, renk, a = 1) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(0.4, `rgba(${renk},${a * 0.35})`); g.addColorStop(1, `rgba(${renk},0)`); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };
const golge = (ctx, w, h, a = 0.85, x = 0.5, y = 0.45) => { const g = ctx.createRadialGradient(w * x, h * y, Math.min(w, h) * 0.15, w * x, h * y, Math.max(w, h) * 0.72); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.45, `rgba(0,0,0,${a * 0.16})`); g.addColorStop(1, `rgba(0,0,0,${a * 0.85})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); };
const kat = (ctx, w, h, ust, alt, op = "multiply") => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, ust); g.addColorStop(1, alt); ctx.save(); ctx.globalCompositeOperation = op; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore(); };
const titre = t => 0.86 + 0.09 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.7);
function yagmur(ctx, w, h, t) { ctx.strokeStyle = "rgba(170,190,220,.32)"; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 130; i++) { const x = (rs(i) * w * 1.3 - t * 260 * (0.8 + rs(i + 9) * 0.5)) % (w * 1.3), X = x < 0 ? x + w * 1.3 : x, y = (rs(i + 50) * h + t * h * (1.9 + rs(i + 3))) % h; ctx.moveTo(X, y); ctx.lineTo(X - 7, y + 24); } ctx.stroke(); }
function kar(ctx, w, h, t, n = 90) { for (let i = 0; i < n; i++) { const d = 0.4 + rs(i) * 1.1, x = (rs(i + 20) * w + Math.sin(t * 0.7 + i) * 18 - t * 16 * d + w * 9) % w, y = (rs(i + 70) * h + t * 46 * d) % h; ctx.fillStyle = `rgba(235,240,250,${0.25 + d * 0.35})`; ctx.beginPath(); ctx.arc(x, y, d * 1.7, 0, TAU); ctx.fill(); } }
// şimşek: seyrek, yumuşak sönen tek parıltı
const simsek = (t, an) => { const d = t - an; return d < 0 || d > 0.9 || az() ? 0 : Math.exp(-d * 5); };
function alev(ctx, x, y, s, t) {
  isik(ctx, x, y - s * 0.4, s * 7 * titre(t), "255,160,70", 0.5);
  for (const [k, c] of [[1, "#ff8a2a"], [0.66, "#ffc860"], [0.32, "#fff6d8"]]) { const e = Math.sin(t * 9 + k * 3) * s * 0.09; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - s * 0.24 * k, y); ctx.bezierCurveTo(x - s * 0.34 * k, y - s * 0.5 * k, x + e - s * 0.05, y - s * 0.7 * k, x + e, y - s * 1.25 * k); ctx.bezierCurveTo(x + e + s * 0.05, y - s * 0.7 * k, x + s * 0.34 * k, y - s * 0.5 * k, x + s * 0.24 * k, y); ctx.closePath(); ctx.fill(); }
}
function mum(ctx, x, y, s, t) { ctx.fillStyle = "#8a6a2a"; ctx.beginPath(); ctx.ellipse(x, y, s * 0.5, s * 0.13, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#e9dcbc"; ctx.fillRect(x - s * 0.15, y - s * 1.3, s * 0.3, s * 1.3); ctx.fillStyle = "#c8b68e"; ctx.fillRect(x + s * 0.04, y - s * 1.3, s * 0.11, s * 1.3); alev(ctx, x, y - s * 1.32, s * 0.55, t); }
// ayakta gölge adam: kavuk ya da börk
function adam(ctx, x, y, s, o = {}) {
  const sal = Math.sin((o.t || 0) * 4 + (o.sd || 0)) * s * (o.yuru ? 0.03 : 0.004), r = o.renk || "#07060a"; ctx.save(); ctx.translate(x, y + Math.abs(sal) * -0.6); ctx.fillStyle = r;
  ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.78); ctx.bezierCurveTo(-s * 0.2, -s * 0.72, -s * 0.16, -s * 0.4, -s * 0.21 - sal, 0); ctx.lineTo(s * 0.21 + sal, 0); ctx.bezierCurveTo(s * 0.16, -s * 0.4, s * 0.2, -s * 0.72, s * 0.1, -s * 0.78); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -s * 0.86, s * 0.078, 0, TAU); ctx.fill();
  if (o.bork) { ctx.beginPath(); ctx.moveTo(-s * 0.085, -s * 0.9); ctx.lineTo(-s * 0.075, -s * 1.14); ctx.quadraticCurveTo(s * 0.02, -s * 1.2, s * 0.16, -s * 1.06); ctx.lineTo(s * 0.085, -s * 0.9); ctx.closePath(); ctx.fill(); }
  else { ctx.beginPath(); ctx.ellipse(0, -s * 0.97, s * 0.13, s * 0.09, 0, 0, TAU); ctx.fill(); }
  if (o.kol) { ctx.strokeStyle = r; ctx.lineWidth = s * 0.07; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(s * 0.1 * o.kol, -s * 0.68); ctx.lineTo(s * 0.3 * o.kol, -s * 0.52); ctx.stroke(); }
  ctx.restore();
}
function yuz(ctx, id, x, y, s, t, o = {}) { drawTalker(ctx, x, y, s, id, { t, ...o }); }
const sen = yas => ({ look: princeLook(yas) });
const KISA = (w, h) => w < h * 0.9;   // dik ekran
const YUZLU = (w, h) => w < h * 1.1;   // yüz yakından: kareye yakın sahnede de (360×640) dik düzen, yoksa yüzler küçücük kalıyor

// ============================================================ kavga kareleri
function cizAtli(ctx, w, h, t) {
  const f = simsek(t, 1.5); const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0b1022"); g.addColorStop(0.65, "#27304a"); g.addColorStop(1, "#0c0a10"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  if (f) { ctx.fillStyle = `rgba(200,215,255,${f * 0.5})`; ctx.fillRect(0, 0, w, h); }
  const sirt = (c, y, a, v) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, h); for (let i = 0; i <= 50; i++) { const X = i / 50 * w; ctx.lineTo(X, y - a * (Math.sin(i * 0.23 + t * v) * 0.6 + Math.sin(i * 0.61 + t * v * 2) * 0.4)); } ctx.lineTo(w, h); ctx.fill(); };
  sirt("#141a2e", h * 0.6, h * 0.08, 0.25); sirt("#0c101e", h * 0.7, h * 0.05, 0.7);
  for (let i = 0; i < 9; i++) { const X = ((i * w * 0.16 - t * w * 0.55) % (w * 1.4) + w * 1.4) % (w * 1.4) - w * 0.2, H = h * (0.3 + rs(i) * 0.16); ctx.fillStyle = "#06070c"; ctx.beginPath(); ctx.moveTo(X, h * 0.8 - H); ctx.quadraticCurveTo(X + H * 0.17, h * 0.7, X + H * 0.1, h * 0.8); ctx.lineTo(X - H * 0.1, h * 0.8); ctx.quadraticCurveTo(X - H * 0.17, h * 0.7, X, h * 0.8 - H); ctx.fill(); }
  ctx.fillStyle = "#08070a"; ctx.fillRect(0, h * 0.78, w, h * 0.3);
  const X = w * (0.2 + 0.36 * yum(t / 4)), s = Math.min(h * 0.62, w * 0.6);
  gallopHorse(ctx, X, h * 0.84, s, t * 1.1, { ...siradan(6), rider: { robe: "#6a1c26", trim: "#8a6a2a", rank: "aga", hat: "sarik", skin: "#c8946c", beard: "#1a100a", beardLen: 0.3 } });
  isik(ctx, X + s * 0.32, h * 0.84 - s * 0.95, s * 1.2 * titre(t), "255,150,60", 0.55);
  kat(ctx, w, h, "rgba(165,175,225,.75)", "rgba(170,150,170,.75)"); yagmur(ctx, w, h, t); golge(ctx, w, h, 0.8, 0.5, 0.6);
}
// iki kardeş karşı karşıya; kilic: 0 yok, 1 yarı çekilmiş, sicak: barış ışığı
function cizKardes(o = {}) {
  return (ctx, w, h, t) => {
    const dar = YUZLU(w, h), s = dar ? w * 0.92 : Math.min(h * 1.12, w * 0.55), yak = 1 + 0.05 * yum(t / 7), f = simsek(t, 2.2), sars = o.kilic && !az() ? Math.sin(t * 40) * Math.exp(-t * 5) * 8 : 0;
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, o.sicak ? "#2a1a14" : "#0d1226"); g.addColorStop(1, o.sicak ? "#5a3018" : "#231a26"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    // avlu kemerleri ve meşaleler
    ctx.fillStyle = "rgba(0,0,0,.42)"; for (let i = 0; i < 7; i++) { const X = w * (i / 6), W = w * 0.055; ctx.fillRect(X - W * 0.16, h * 0.16, W * 0.32, h * 0.7); ctx.beginPath(); ctx.arc(X + w / 12, h * 0.3, w / 12 - W * 0.16, Math.PI, 0); ctx.lineTo(X + w / 6 - W * 0.16, h * 0.16); ctx.lineTo(X + W * 0.16, h * 0.16); ctx.fill(); }
    for (let i = 0; i < 10; i++) adam(ctx, w * (0.06 + i * 0.098), h * 0.8, h * 0.3, { t, sd: i, renk: "#0a0810" });
    for (const X of [0.12, 0.5, 0.88]) alev(ctx, w * X, h * 0.4, h * 0.06, t + X * 9);
    ctx.save(); ctx.translate(w / 2 + sars, h / 2); ctx.scale(yak, yak); ctx.translate(-w / 2, -h / 2);
    if (o.tek !== "sen") yuz(ctx, "murad", o.tek ? w * 0.5 : w * (dar ? 0.2 : 0.27), h * 1.08, s, t, { expr: o.mx || "sogukkanli", dir: 1, gaze: 1 });
    if (o.tek !== "murad") yuz(ctx, "sen", o.tek ? w * 0.5 : w * (dar ? 0.8 : 0.73), h * 1.08, s, t + 2, { expr: o.sx || "ofkeli", dir: -1, gaze: 1, ...sen(o.yas || 16) });
    ctx.restore();
    kat(ctx, w, h, o.sicak ? "rgba(255,214,170,.9)" : "rgba(165,172,226,.72)", o.sicak ? "rgba(210,140,90,.85)" : "rgba(205,150,130,.75)");
    isik(ctx, w * 0.5, h * 0.4, Math.max(w, h) * 0.5 * titre(t), "255,140,50", o.sicak ? 0.4 : 0.28);
    if (o.kilic) for (const d of [1, -1]) { const k = yum(t / 0.35); ctx.save(); ctx.translate(w / 2, h * 0.52); ctx.rotate(d * (0.62 + 0.02 * Math.sin(t * 3))); ctx.translate(d * h * 0.02, h * 0.62 * (1 - k)); const L = h * 0.62; ctx.fillStyle = "#dfe6ee"; ctx.beginPath(); ctx.moveTo(-h * 0.014, h * 0.4); ctx.quadraticCurveTo(-h * 0.03, -L * 0.2, h * 0.015, -L * 0.55); ctx.quadraticCurveTo(h * 0.012, -L * 0.1, h * 0.016, h * 0.4); ctx.fill(); ctx.fillStyle = "rgba(90,110,140,.7)"; ctx.fillRect(-h * 0.004, -L * 0.3, h * 0.006, h * 0.6); ctx.restore(); }
    if (o.kilic) { const p = kis(1 - t / 0.9); isik(ctx, w / 2, h * 0.42, h * (0.15 + p * 0.5), "255,235,190", 0.35 + p * 0.6); for (let i = 0; i < 22; i++) { const a = rs(i) * TAU, v = (0.2 + rs(i + 5)) * h * 0.5 * kis(t * 1.4); ctx.fillStyle = `rgba(255,220,140,${p})`; ctx.fillRect(w / 2 + Math.cos(a) * v, h * 0.42 + Math.sin(a) * v + t * t * 60, 3, 3); } }
    if (f) { ctx.fillStyle = `rgba(200,215,255,${f * 0.4})`; ctx.fillRect(0, 0, w, h); }
    if (!o.sicak) yagmur(ctx, w, h, t); golge(ctx, w, h, 0.75);
  };
}
function cizMektup(yanar) {
  return (ctx, w, h, t) => {
    ctx.fillStyle = "#120b0c"; ctx.fillRect(0, 0, w, h); const dar = YUZLU(w, h), s = dar ? w * 0.95 : Math.min(h * 1.1, w * 0.55);
    yuz(ctx, "murad", w * (dar ? 0.65 : 0.7), h * 1.06, s, t, { expr: yanar ? "ofkeli" : "supheli", talk: yanar ? 0 : 1 }); kat(ctx, w, h, "rgba(160,155,205,.8)", "rgba(230,165,120,.8)");
    const px = w * (dar ? 0.235 : 0.27), py = h * (dar ? 0.25 : 0.42), pw = Math.min(h * 0.5, w * (dar ? 0.38 : 0.42)), ph = pw * 1.05;
    kagit(ctx, px, py, pw, ph, t, yanar ? kis((t - 0.4) / 2.8) : 0, () => { ctx.strokeStyle = "rgba(60,30,14,.7)"; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { ctx.beginPath(); for (let k = 0; k <= 22; k++) { const X = -pw * 0.38 + pw * 0.76 * k / 22 * (i === 7 ? 0.5 : 1), Y = -ph * 0.34 + i * ph * 0.085 + Math.sin(k * 1.9 + i * 2) * ph * 0.012; k ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke(); } ctx.fillStyle = "#8a1f22"; ctx.beginPath(); ctx.arc(pw * 0.24, ph * 0.36, pw * 0.07, 0, TAU); ctx.fill(); });
    isik(ctx, w * 0.5, h * 0.95, w * 0.5 * titre(t), "255,150,60", 0.35); golge(ctx, w, h, 0.8);
  };
}
// yanan kâğıt: k 0–1, aşağıdan yukarı; kenarda kor, üstünde kıvılcım
function kagit(ctx, x, y, w, h, t, k, ic) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05 + Math.sin(t * 0.8) * 0.008);
  const kenar = X => h * 0.56 - k * h * 1.22 + Math.sin(X * 0.05 + 1) * h * 0.035 + Math.sin(X * 0.13 + t * 1.5) * h * 0.016 + Math.sin(X * 0.31) * h * 0.012, yol = () => { for (let i = 30; i >= 0; i--) { const X = -w / 2 + w * i / 30; ctx.lineTo(X, k ? Math.min(h / 2, kenar(X)) : h / 2); } };
  ctx.save(); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); yol(); ctx.closePath(); ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 24; const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, "#f2e4c0"); g.addColorStop(1, "#cfb27c"); ctx.fillStyle = g; ctx.fill(); ctx.shadowBlur = 0; ctx.clip(); ic();
  if (k > 0 && k < 1) for (const [lw, c] of [[h * 0.16, "rgba(30,12,4,.35)"], [h * 0.08, "rgba(20,8,2,.7)"], [h * 0.03, "#ff7a1e"], [h * 0.012, "#ffe6a0"]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const X = -w / 2 + w * i / 30; i ? ctx.lineTo(X, kenar(X)) : ctx.moveTo(X, kenar(X)); } ctx.stroke(); }
  ctx.restore();
  if (k > 0 && k < 1.02) { for (let i = 0; i < 5; i++) { const X = -w * 0.4 + w * 0.2 * i; if (kenar(X) < h * 0.55 && kenar(X) > -h * 0.6) alev(ctx, X, kenar(X) + h * 0.02, h * (0.1 + rs(i) * 0.07), t + i * 1.7); } }
  if (k > 0) for (let i = 0; i < 34; i++) { const p = (t * (0.25 + rs(i) * 0.3) + rs(i + 8)) % 1, X = (rs(i + 30) - 0.5) * w * 1.1 + Math.sin(t * 2 + i) * 14; ctx.fillStyle = `rgba(255,${140 + rs(i) * 90},60,${(1 - p) * kis(k * 4) * 0.9})`; ctx.beginPath(); ctx.arc(X, kis(kenar(X), -h * 0.6, h * 0.5) - p * h * 0.9, 1.2 + rs(i + 2) * 1.6, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function cizSerbet(ctx, w, h, t) {
  const dar = YUZLU(w, h), s = dar ? w * 0.95 : Math.min(h * 1.05, w * 0.5); ctx.fillStyle = "#1a0f0c"; ctx.fillRect(0, 0, w, h);
  yuz(ctx, "ferhad", w * (dar ? 0.6 : 0.74), h * 1.04, s, t, { expr: "endiseli", talk: t > 3.2 ? 1 : 0 }); kat(ctx, w, h, "rgba(165,145,185,.8)", "rgba(240,180,125,.85)");
  const x = w * (dar ? 0.36 : 0.3), y = h * 0.74, q = Math.min(h * 0.3, w * 0.34);
  ctx.fillStyle = "#3a2010"; ctx.fillRect(0, y + q * 0.1, w, h); ctx.fillStyle = "#b8923a"; ctx.beginPath(); ctx.ellipse(x, y + q * 0.12, q * 1.15, q * 0.24, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#8a6a24"; ctx.beginPath(); ctx.ellipse(x, y + q * 0.1, q, q * 0.18, 0, 0, TAU); ctx.fill();
  // bardak ve şerbet
  ctx.fillStyle = "rgba(200,215,225,.28)"; ctx.beginPath(); ctx.moveTo(x - q * 0.36, y - q * 0.95); ctx.quadraticCurveTo(x - q * 0.3, y, x - q * 0.2, y + q * 0.08); ctx.lineTo(x + q * 0.2, y + q * 0.08); ctx.quadraticCurveTo(x + q * 0.3, y, x + q * 0.36, y - q * 0.95); ctx.closePath(); ctx.fill();
  const zh = yum((t - 1.2) / 2.4); ctx.fillStyle = `rgb(${Math.round(150 - 90 * zh)},${Math.round(20 + 20 * zh)},${Math.round(44 + 6 * zh)})`; ctx.beginPath(); ctx.moveTo(x - q * 0.33, y - q * 0.7); ctx.quadraticCurveTo(x - q * 0.28, y - q * 0.02, x - q * 0.18, y + q * 0.05); ctx.lineTo(x + q * 0.18, y + q * 0.05); ctx.quadraticCurveTo(x + q * 0.28, y - q * 0.02, x + q * 0.33, y - q * 0.7); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 9; i++) { const p = (t * 0.35 + rs(i)) % 1; ctx.fillStyle = `rgba(190,230,150,${0.5 * zh * (1 - p)})`; ctx.beginPath(); ctx.arc(x + (rs(i + 4) - 0.5) * q * 0.4, y - p * q * 0.66, q * 0.022, 0, TAU); ctx.fill(); }
  // gümüş kaşık: şerbete değen ucu kararır
  ctx.save(); ctx.translate(x + q * 0.06, y - q * 0.3); ctx.rotate(0.42); const kg = ctx.createLinearGradient(0, -q * 1.1, 0, q * 0.3), sy = Math.round(225 - 200 * zh); kg.addColorStop(0, "#e8edf2"); kg.addColorStop(kis(0.95 - zh * 0.55, 0.05, 0.95), "#cfd6de"); kg.addColorStop(1, `rgb(${sy},${sy},${sy + 6 > 255 ? 255 : sy + 6})`); ctx.fillStyle = kg; ctx.fillRect(-q * 0.03, -q * 1.1, q * 0.06, q * 1.2); ctx.beginPath(); ctx.ellipse(0, q * 0.16, q * 0.1, q * 0.16, 0, 0, TAU); ctx.fill(); ctx.restore();
  mum(ctx, x - q * 1.5, y + q * 0.14, q * 0.5, t); golge(ctx, w, h, 0.8);
}
function cizYemin(ctx, w, h, t) {
  const dar = YUZLU(w, h), s = dar ? w * 1.1 : Math.min(h * 1.25, w * 0.62); ctx.fillStyle = "#140b0c"; ctx.fillRect(0, 0, w, h);
  // arkadaki taht gölgesi
  ctx.save(); ctx.globalAlpha = 0.5 + 0.2 * Math.sin(t * 0.9); isik(ctx, w / 2, h * 0.3, h * 0.75, "200,130,40", 0.4); ctx.fillStyle = "#2a1408"; ctx.beginPath(); ctx.moveTo(w / 2 - h * 0.42, h); ctx.lineTo(w / 2 - h * 0.42, h * 0.3); ctx.quadraticCurveTo(w / 2, -h * 0.18, w / 2 + h * 0.42, h * 0.3); ctx.lineTo(w / 2 + h * 0.42, h); ctx.fill(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  yuz(ctx, "sen", w / 2, h * 1.02, s, t, { expr: "dusunceli", ...sen(16) }); kat(ctx, w, h, "rgba(180,160,200,.8)", "rgba(240,180,125,.85)"); isik(ctx, w * 0.5, h * 1.05, h * 0.9 * titre(t), "255,150,60", 0.4); golge(ctx, w, h, 0.8);
}

// ============================================================ zaman atlaması kareleri
const SOZ = () => [[-0.31, -0.34, _t("Sokollu'nun mektubu")], [0.28, -0.36, _t("Fatiha")], [-0.3, 0.3, _t("Sancaksız yol")], [0.29, 0.31, _t("Üsküdar'a atlar")]];
function cizIpucu(ctx, w, h, t) {
  ctx.fillStyle = "#1c100a"; ctx.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? "rgba(70,38,18,.5)" : "rgba(50,26,12,.5)"; ctx.fillRect(0, h * i / 6, w, h / 6 - 2); }
  const dar = KISA(w, h), pw = Math.min(w * 0.86, h * (dar ? 0.6 : 0.98)), ph = Math.min(h * 0.7, pw * 0.72), z = 1 + 0.09 * yum(t / 9), fs = Math.max(13, pw * 0.043);
  ctx.save(); ctx.translate(w / 2, h * 0.42); ctx.scale(z, z);
  kagit(ctx, 0, 0, pw, ph, t, kis((t - 6) / 2.7), () => {
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    SOZ().forEach(([x, y, s], i) => { const k = yum((t - 0.3 - i * 0.6) / 0.6), k2 = yum((t - 2.7 - i * 0.18) / 0.6); ctx.globalAlpha = k; ctx.fillStyle = "#4a1c10"; ctx.font = `italic 600 ${fs}px "Cormorant Garamond",Georgia,serif`; ctx.fillText(s, x * pw, y * ph); ctx.globalAlpha = 1; if (k2 > 0) { ctx.strokeStyle = "#a3222a"; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x * pw * 0.86, y * ph * 0.78); ctx.lineTo(x * pw * (0.86 - 0.42 * k2), y * ph * (0.78 - 0.44 * k2)); ctx.stroke(); } });
    const k = yum((t - 3.5) / 0.7); if (k > 0) { ctx.globalAlpha = k; ctx.fillStyle = "#8a1420"; ctx.font = `700 ${fs * (2.5 - 0.5 * k)}px "Cormorant Garamond",Georgia,serif`; const T = _t("Taht").toLocaleUpperCase(); ctx.fillText(T, 0, 0); const cw = Math.max(pw * 0.17, ctx.measureText(T).width / (2.5 - 0.5 * k) * 2 * 0.66); ctx.strokeStyle = "#8a1420"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, cw, ph * 0.14, -0.05, 0, TAU * k); ctx.stroke(); ctx.globalAlpha = 1; }
  });
  ctx.restore(); mum(ctx, w * (dar ? 0.88 : 0.9), h * 0.8, Math.min(h, w) * 0.13, t); golge(ctx, w, h, 0.85, 0.5, 0.42);
}
function cizGoz(ctx, w, h, t) {
  const s = Math.max(h * 3.2, w * 1.9) * (1 + t * 0.025); yuz(ctx, "sen", w / 2, h * 0.47 + s * 0.612, s, 0.4, { expr: "supheli", exprT: Math.abs(t - 2.5), gaze: Math.sin(t * 0.9) * 1.6 || 0.01, ...sen(16) });
  kat(ctx, w, h, "rgba(130,115,170,.8)", "rgba(235,150,95,.85)"); isik(ctx, w * 0.5, h * 1.1, h * 1.1 * titre(t), "255,130,40", 0.5);
  const y = h * (0.2 + 0.09 * yum(t / 3)); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, y); ctx.fillRect(0, h - y, w, y); golge(ctx, w, h, 0.7);
}
const YIL_SN = 11.5, yilK = t => Math.pow(kis(t / (YIL_SN - 0.8)), 1.55) * 8;
function cizYillar(ctx, w, h, t) {
  const y = yilK(t), se = [2, 3, 0, 1][Math.floor(y * 4) % 4], dar = YUZLU(w, h), fr = y - Math.floor(y);
  drawYilBg(ctx, w, h, t * (1 + y * 0.4), { se, yil: 0 });
  // gece gündüz: yıllar hızlandıkça gök sıklaşır (parlama değil, yumuşak dalga)
  const gun = t * (0.5 + y * 0.09) * TAU, ge = az() ? 0.45 : 0.42 + 0.3 * Math.sin(gun); ctx.fillStyle = `rgba(10,8,34,${ge})`; ctx.fillRect(0, 0, w, h);
  const ax = w * (0.5 - 0.55 * Math.cos(gun / 2 % Math.PI)), ay = h * (0.5 - 0.4 * Math.sin(gun / 2 % Math.PI)); isik(ctx, ax, ay, h * 0.22, ge > 0.45 ? "190,205,255" : "255,220,150", 0.8); ctx.fillStyle = ge > 0.45 ? "#e8ecfa" : "#ffe9b0"; ctx.beginPath(); ctx.arc(ax, ay, h * 0.03, 0, TAU); ctx.fill();
  const s = dar ? Math.min(w * 0.9, h * 0.78) : Math.min(h * 1.0, w * 0.5); yuz(ctx, "sen", w * (dar ? 0.5 : 0.74), h * 1.03, s, t, { expr: y > 5 ? "sogukkanli" : "dusunceli", ...sen(16 + y) });
  kat(ctx, w, h, "rgba(150,140,190,.85)", "rgba(190,130,110,.9)"); golge(ctx, w, h, 0.72);
  const fs = Math.min(h * (dar ? 0.2 : 0.34), w * 0.27), Y = 1566 + Math.floor(y), X = w * (dar ? 0.5 : 0.3), top = h * (dar ? 0.155 : 0.42), kay = y >= 8 ? 0 : yum((fr - 0.72) / 0.28);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `700 ${fs}px "Cormorant Garamond",Georgia,serif`; ctx.shadowColor = "#000"; ctx.shadowBlur = 24;
  ctx.fillStyle = `rgba(244,226,176,${1 - kay})`; ctx.fillText(Y, X, top - kay * fs * 0.5); if (kay > 0) { ctx.fillStyle = `rgba(244,226,176,${kay})`; ctx.fillText(Y + 1, X, top + (1 - kay) * fs * 0.5); } ctx.shadowBlur = 0;
}
function cizTopkapi(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.7); g.addColorStop(0, "#0a1024"); g.addColorStop(1, "#3a4a7a"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  isik(ctx, w * 0.8, h * 0.22, h * 0.4, "170,185,230", 0.35); ctx.fillStyle = "#cfd6ea"; ctx.beginPath(); ctx.arc(w * 0.8, h * 0.22, h * 0.035, 0, TAU); ctx.fill();
  const y0 = h * 0.62, u = Math.max(w * 0.5, h * 0.8), z = 1 + 0.05 * yum(t / 7); ctx.save(); ctx.translate(w / 2, y0); ctx.scale(z, z);
  ctx.fillStyle = "#080a14"; ctx.beginPath(); ctx.moveTo(-w, 0); ctx.lineTo(-w, -u * 0.05); ctx.quadraticCurveTo(-u * 0.6, -u * 0.17, -u * 0.1, -u * 0.17); ctx.quadraticCurveTo(u * 0.6, -u * 0.16, w, -u * 0.03); ctx.lineTo(w, 0); ctx.fill();
  const B = (x, y, W, H) => ctx.fillRect(u * x, -u * y, u * W, u * H), kub = (x, y, r) => { ctx.beginPath(); ctx.arc(u * x, -u * y, u * r, Math.PI, 0); ctx.fill(); ctx.fillRect(u * x - 1, -u * (y + r) - 6, 2, 7); };
  B(-0.5, 0.21, 0.98, 0.1); for (let i = 0; i < 9; i++) kub(-0.44 + i * 0.105, 0.21, i % 3 === 1 ? 0.042 : 0.03);
  B(-0.055, 0.36, 0.07, 0.2); ctx.beginPath(); ctx.moveTo(-u * 0.068, -u * 0.36); ctx.lineTo(-u * 0.02, -u * 0.47); ctx.lineTo(u * 0.028, -u * 0.36); ctx.fill();   // Adalet Kulesi
  for (const x of [0.5, 0.62, -0.62]) { B(x, 0.4, 0.012, 0.3); ctx.beginPath(); ctx.moveTo(u * (x - 0.004), -u * 0.4); ctx.lineTo(u * (x + 0.006), -u * 0.46); ctx.lineTo(u * (x + 0.016), -u * 0.4); ctx.fill(); } kub(0.565, 0.24, 0.07);
  // pencereler tek tek söner; sonuncusu padişahın odası
  for (let i = 0; i < 13; i++) { const son = i === 6, bit = son ? 3.6 : 0.5 + rs(i + 3) * 2.2, a = kis((bit - t) / 0.35); if (a <= 0) continue; const x = u * (-0.45 + i * 0.075), y = -u * (son ? 0.32 : 0.16), X = son ? -u * 0.02 : x; isik(ctx, X, y, u * (son ? 0.09 : 0.05), "255,180,90", 0.6 * a); ctx.fillStyle = `rgba(255,205,120,${a})`; ctx.fillRect(X - u * 0.006, y - u * 0.012, u * 0.012, u * 0.024); }
  ctx.restore();
  const d = ctx.createLinearGradient(0, y0, 0, h); d.addColorStop(0, "#26345e"); d.addColorStop(1, "#04050c"); ctx.fillStyle = d; ctx.fillRect(0, y0, w, h - y0); for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(160,180,230,${0.05 + rs(i) * 0.1})`; const yy = y0 + rs(i + 60) * (h - y0); ctx.fillRect((rs(i + 7) * w + Math.sin(t * 0.8 + i) * 16), yy, 20 + rs(i) * 60, 1.4); }
  kar(ctx, w, h, t); golge(ctx, w, h, 0.75);
}
function cizTabut(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#141c38"); g.addColorStop(0.55, "#3d4b74"); g.addColorStop(0.56, "#b4bfda"); g.addColorStop(1, "#5a678e"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#4a5678"; ctx.fillRect(0, h * 0.27, w, h * 0.29); ctx.fillStyle = "#3f4a6a"; for (let r = 0; r < 6; r++) for (let i = 0; i < 24; i++) ctx.fillRect(w * (i + (r % 2) * 0.5) / 24 + 1, h * (0.29 + r * 0.045) + 1, w / 24 - 3, h * 0.045 - 3); for (let i = 0; i < 14; i++) { const X = w * i / 13; ctx.fillStyle = "#e4eaf6"; ctx.beginPath(); ctx.ellipse(X, h * 0.275, w * 0.045, h * 0.014, 0, Math.PI, 0); ctx.fill(); }
  const dar = KISA(w, h), s = Math.min(h * 0.3, w * 0.26), ara = Math.max(w * 0.2, s * 1.05), Y = h * 0.7;
  for (let i = 0; i < 5; i++) {
    const X = w * 0.86 + ara * 0.2 - i * ara - ara * 0.4 + (t - 4) * w * 0.022, k = yum((t - 0.5 - i * 0.95) / 0.7); if (k <= 0) continue; ctx.save(); ctx.globalAlpha = k;
    ctx.fillStyle = "rgba(10,12,28,.35)"; ctx.beginPath(); ctx.ellipse(X, Y + 3, s * 0.55, s * 0.06, 0, 0, TAU); ctx.fill();
    adam(ctx, X - s * 0.34, Y, s, { t, sd: i, yuru: 1, renk: "#0b0d18" }); adam(ctx, X + s * 0.34, Y, s, { t, sd: i + 2, yuru: 1, renk: "#0b0d18" });
    const b = -Math.abs(Math.sin(t * 4 + i)) * 2, L = s * (0.72 - i * 0.055); ctx.fillStyle = "#3a2418"; ctx.beginPath(); ctx.moveTo(X - L / 2, Y - s * 0.72 + b); ctx.lineTo(X, Y - s * 0.86 + b); ctx.lineTo(X + L / 2, Y - s * 0.72 + b); ctx.lineTo(X + L / 2, Y - s * 0.58 + b); ctx.lineTo(X - L / 2, Y - s * 0.58 + b); ctx.fill();
    ctx.fillStyle = "#6a1a24"; ctx.fillRect(X - L * 0.3, Y - s * 0.785 + b, L * 0.6, s * 0.2); ctx.fillStyle = "#e9e4d6"; ctx.beginPath(); ctx.ellipse(X + L * 0.36, Y - s * 0.83 + b, s * 0.075, s * 0.055, 0, 0, TAU); ctx.fill();
    const fx = X + s * 0.55, fy = Y - s * 0.4 + Math.sin(t * 3 + i) * 2; isik(ctx, fx, fy, s * 0.9 * titre(t + i), "255,170,80", 0.55); ctx.fillStyle = "#ffd88a"; ctx.fillRect(fx - 3, fy - 5, 6, 10); ctx.restore();
  }
  if (!dar) { const k = yum((t - 5.6) / 1.2); if (k > 0) { ctx.save(); ctx.globalAlpha = k; yuz(ctx, "murad", w * 0.84, h * 1.08, h * 1.0, t, { expr: "uzgun" }); ctx.restore(); } }
  kat(ctx, w, h, "rgba(175,185,232,.85)", "rgba(190,185,220,.85)"); kar(ctx, w, h, t, 130); golge(ctx, w, h, 0.72);
}
// kapı: önce eşikte üç gölge, sonra mandal, sonra açılan kapıda cellatlar
const KAPI = 7.2;
function cizKapi(ctx, w, h, t) {
  const at = az() ? 0 : Math.exp(-((t * (1.1 + t * 0.12)) % 1) * 7), z = 1 + 0.16 * yum(t / 9) + at * 0.012, ac = yum((t - KAPI) / 0.9), dw = Math.min(w * 0.6, h * 0.62), dh = h * 0.7, cy = h * 0.45;
  ctx.save(); ctx.translate(w / 2 + (ac && !az() ? Math.sin(t * 50) * 3 * (1 - ac) : 0), cy); ctx.scale(z, z);
  ctx.fillStyle = "#1a1218"; ctx.fillRect(-w, -h, w * 2, h * 2); ctx.strokeStyle = "rgba(90,60,50,.25)"; ctx.lineWidth = 1.5; for (let i = -9; i < 10; i++) { ctx.beginPath(); ctx.moveTo(i * dw * 0.34, dh / 2); ctx.lineTo(i * dw * 0.9, h); ctx.stroke(); }
  for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.fillStyle = "rgba(110,70,90,.3)"; ctx.fillRect(d * (dw * (0.85 + i * 0.6)) - dw * 0.2, -dh * 0.42, dw * 0.4, dh * 0.62); }
  // ardındaki ışık
  ctx.fillStyle = "#e08a34"; ctx.fillRect(-dw / 2, -dh / 2, dw, dh); const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, dh * 0.6); gg.addColorStop(0, "#ffd890"); gg.addColorStop(1, "#a84a18"); ctx.fillStyle = gg; ctx.fillRect(-dw / 2, -dh / 2, dw, dh);
  const yak = yum((t - 1) / 5); ctx.save(); ctx.beginPath(); ctx.rect(-dw / 2, -dh / 2, dw, dh); ctx.clip();
  for (const [x, o] of [[-0.3, 0], [0.3, 1], [0, 2]]) adam(ctx, dw * x, dh * 0.5 + dh * 0.05, dh * (0.42 + 0.26 * yak) * (o === 2 ? 1.12 : 0.98), { t, bork: 1, sd: o, yuru: t < 6 ? 1 : 0, kol: o === 2 ? 1 : 0 });
  if (ac > 0) { const X = dw * 0.24, Y0 = -dh * 0.0, sal = Math.sin(t * 2.6) * dw * 0.06; ctx.strokeStyle = "#d9203a"; ctx.lineWidth = Math.max(3, dw * 0.022); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(X, Y0); ctx.bezierCurveTo(X + sal, dh * 0.12, X - dw * 0.1 + sal, dh * 0.26, X + sal * 1.5, dh * 0.3); ctx.bezierCurveTo(X + dw * 0.12 + sal, dh * 0.26, X + dw * 0.05 + sal, dh * 0.12, X + dw * 0.03, Y0); ctx.stroke(); }
  ctx.restore();
  // iki kanat: menteşeden içeri döner
  for (const d of [-1, 1]) { const W = dw / 2 * (1 - 0.86 * ac); ctx.fillStyle = "#4a2a18"; const x0 = d < 0 ? -dw / 2 : dw / 2 - W; ctx.fillRect(x0, -dh / 2, W, dh - dh * 0.035); ctx.strokeStyle = "#120904"; ctx.lineWidth = 3; ctx.strokeRect(x0 + 2, -dh / 2 + 2, W - 4, dh * 0.96 - 4); ctx.strokeStyle = "rgba(200,140,70,.5)"; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) ctx.strokeRect(x0 + W * 0.18, -dh * 0.44 + k * dh * 0.31, W * 0.64, dh * 0.25); }
  if (!ac) { const m = t > 5.4 ? Math.sin((t - 5.4) * 9) * 0.25 : 0; ctx.save(); ctx.translate(dw * 0.06, dh * 0.03); ctx.rotate(m); ctx.strokeStyle = "#d8b060"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, dh * 0.03, dh * 0.03, 0, TAU); ctx.stroke(); ctx.restore();
    // eşikten sızan ışıkta ayak gölgeleri
    isik(ctx, 0, dh * 0.49, dw * 0.9 * (0.5 + yak * 0.5), "255,150,60", 0.55 * yak); ctx.fillStyle = "#000"; for (let i = 0; i < 6; i++) { const x = dw * (-0.38 + i * 0.15) + Math.sin(t * 2 + i) * 2; ctx.globalAlpha = yak; ctx.fillRect(x, dh * 0.462, dw * 0.065, dh * 0.04); } ctx.globalAlpha = 1; }
  ctx.restore();
  if (ac) isik(ctx, w / 2, cy, Math.max(w, h) * 0.7 * ac, "255,150,60", 0.4 * ac);
  golge(ctx, w, h, 0.92, 0.5, 0.46); if (at > 0.01) { ctx.fillStyle = `rgba(120,0,10,${at * 0.13})`; ctx.fillRect(0, 0, w, h); }
}
const KARA = (ctx, w, h) => { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h); };
function cizKazan(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#14060a"); g.addColorStop(1, "#7a2a12"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); const z = 1 + 0.08 * yum(t / 6);
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(z, z); ctx.translate(-w / 2, -h / 2); isik(ctx, w / 2, h * 0.62, h * 0.95 * titre(t), "255,120,40", 0.6);
  const N = Math.max(4, Math.min(12, Math.round(w / h * 6)));   // dar sahnede daha az kişi: börkler birbirine yapışmasın
  for (let r = 0; r < 3; r++) for (let i = 0; i <= N; i++) { const X = w * (i / N) + (r % 2 ? w * 0.48 / N : 0), s = h * (0.36 + r * 0.1), Y = h * (0.7 + r * 0.13) + Math.sin(t * 5 + i * 1.7 + r) * 4; adam(ctx, X, Y, s, { t, sd: i + r * 5, bork: 1, renk: ["#2a0e10", "#180809", "#080305"][r] }); if ((i + r) % 3 === 0) { ctx.strokeStyle = "#1a0a06"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X + s * 0.18, Y - s * 0.5); ctx.lineTo(X + s * 0.22, Y - s * 1.18); ctx.stroke(); alev(ctx, X + s * 0.22, Y - s * 1.16, s * 0.12, t + i); } }
  { const z2 = ctx.createLinearGradient(0, h * 0.86, 0, h); z2.addColorStop(0, "rgba(8,3,5,0)"); z2.addColorStop(0.5, "#080305"); ctx.fillStyle = z2; ctx.fillRect(-w * 0.1, h * 0.86, w * 1.2, h * 0.3); }
  // devrilen kazan
  const d = yum((t - 0.7) / 0.7) * 1.35, q = Math.min(h, w) * 0.2; ctx.save(); ctx.translate(w / 2, h * 0.76); ctx.rotate(d); ctx.fillStyle = "#b86a30"; ctx.beginPath(); ctx.moveTo(-q, -q * 0.9); ctx.quadraticCurveTo(-q * 1.15, q * 0.35, 0, q * 0.35); ctx.quadraticCurveTo(q * 1.15, q * 0.35, q, -q * 0.9); ctx.fill(); ctx.fillStyle = "#3a1a0c"; ctx.beginPath(); ctx.ellipse(0, -q * 0.9, q, q * 0.24, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = "#e0a060"; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  ctx.restore(); golge(ctx, w, h, 0.7);
}
function cizPasa(ctx, w, h, t) {
  const dar = YUZLU(w, h), s = dar ? w * 1.0 : Math.min(h * 1.15, w * 0.6); ctx.fillStyle = "#120c10"; ctx.fillRect(0, 0, w, h); isik(ctx, w * 0.5, h * 0.35, h * 0.9, "230,140,60", 0.45);
  for (const [x, b, renk] of dar ? [[0.03, 0.57, "#1c141b"], [0.97, 0.57, "#1c141b"], [0.2, 0.68], [0.82, 0.68]] : [[0.12, 0.66], [0.24, 0.66], [0.8, 0.66], [0.92, 0.66]]) adam(ctx, w * x, h * 0.95, h * b, { t, sd: x * 9, renk }); yuz(ctx, "sokollu", w * 0.5, h * 1.05, s, t, { expr: "sogukkanli" }); kat(ctx, w, h, "rgba(140,130,180,.85)", "rgba(235,160,100,.9)");
  const k = yum((t - 0.6) / 0.6), q = Math.min(h, w) * 0.1, X = w * (dar ? 0.78 : 0.7), Y = h * (1.1 - 0.5 * k); isik(ctx, X, Y, q * 3, "255,210,120", 0.5 * k); ctx.fillStyle = "#e0b04a"; ctx.beginPath(); ctx.arc(X, Y, q, 0, TAU); ctx.fill(); ctx.strokeStyle = "#7a5410"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, q * 0.82, 0, TAU); ctx.moveTo(X - q * 0.4, Y + q * 0.25); ctx.quadraticCurveTo(X, Y - q * 0.8, X + q * 0.4, Y + q * 0.25); ctx.moveTo(X - q * 0.5, Y + q * 0.1); ctx.lineTo(X + q * 0.55, Y + q * 0.1); ctx.stroke(); golge(ctx, w, h, 0.75);
}
function cizKadeh(ctx, w, h, t) {
  const g = ctx.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, Math.max(w, h) * 0.7); g.addColorStop(0, "#4a1a26"); g.addColorStop(1, "#0a0407"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const q = Math.min(h, w) * 0.17, k = kis(t / 1.9), Y = h * (0.14 + 0.56 * k * k), vur = t > 1.9, a = t < 1.9 ? t * 1.5 : 2.85 + Math.sin((t - 1.9) * 6) * Math.exp(-(t - 1.9) * 2.5) * 0.3; ctx.fillStyle = "#1a0a10"; ctx.fillRect(0, h * 0.74, w, h);
  if (vur) { const y = yum((t - 1.9) / 2.4); ctx.fillStyle = "#6a0a1a"; ctx.beginPath(); ctx.ellipse(w / 2 + q * 0.5, h * 0.79, q * (0.6 + 3 * y), q * (0.1 + 0.34 * y), 0, 0, TAU); ctx.fill(); }
  for (let i = 0; i < 24; i++) { const T = vur ? t - 1.9 : 0; if (!T || T > 1.2) break; const v = (rs(i) - 0.5) * q * 7; ctx.fillStyle = "#a01228"; ctx.beginPath(); ctx.arc(w / 2 + v * T, h * 0.74 - (2.4 + rs(i + 3) * 3) * q * T + 5 * q * T * T, 2 + rs(i + 6) * 4, 0, TAU); ctx.fill(); }
  ctx.save(); ctx.translate(w / 2, Y); ctx.rotate(a); ctx.fillStyle = "#d8a83c"; ctx.beginPath(); ctx.moveTo(-q * 0.6, -q); ctx.quadraticCurveTo(-q * 0.6, q * 0.1, 0, q * 0.2); ctx.quadraticCurveTo(q * 0.6, q * 0.1, q * 0.6, -q); ctx.fill(); ctx.fillRect(-q * 0.08, q * 0.15, q * 0.16, q * 0.5); ctx.beginPath(); ctx.ellipse(0, q * 0.68, q * 0.42, q * 0.1, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#6a4410"; ctx.beginPath(); ctx.ellipse(0, -q, q * 0.6, q * 0.14, 0, 0, TAU); ctx.fill(); for (let i = -1; i < 2; i++) { ctx.fillStyle = "#b01c30"; ctx.beginPath(); ctx.arc(i * q * 0.28, -q * 0.45, q * 0.08, 0, TAU); ctx.fill(); } ctx.restore(); golge(ctx, w, h, 0.75);
}
// kapkaranlıkta beliren taht
// son kare: karanlıkta altın taht belirir, iki yanında mumlar yanar, sonra oyuncunun kendi şehzadesi üstünde oturur (tahtciz.js)
function cizTaht(ctx, w, h, t) {
  KARA(ctx, w, h); const k = yum(t / 2), otur = yum((t - 1.3) / 1.1), yat = !YUZLU(w, h), s = Math.min(h * (yat ? 0.64 : 0.86) / 400, w * 0.94 / 330) * (1 + 0.08 * yum(t / 4.6)), Y = h * (yat ? 0.7 : 0.93), X = w / 2;   // yatayda söz tahtın altında kalır
  const g = ctx.createRadialGradient(X, h * 0.45, 0, X, h * 0.45, Math.max(w, h) * 0.7); g.addColorStop(0, `rgba(122,31,43,${0.75 * k})`); g.addColorStop(1, "rgba(30,6,10,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // arkadan yayılan ışık huzmeleri: ağır ağır döner
  ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.translate(X, Y - 250 * s); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + (az() ? 0 : t * 0.05), R = Math.max(w, h) * 0.8, l = ctx.createRadialGradient(0, 0, 60 * s, 0, 0, R); l.addColorStop(0, `rgba(255,200,110,${0.13 * k})`); l.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = l; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a, a + 0.26); ctx.closePath(); ctx.fill(); } ctx.restore();
  ctx.save(); ctx.translate(X, Y); ctx.scale(s, s); ctx.translate(-500, -560); ctx.globalAlpha = k;
  ctx.fillStyle = "#6a1220"; ctx.beginPath(); ctx.moveTo(400, 540); ctx.lineTo(600, 540); ctx.lineTo(yat ? 780 : 690, yat ? 780 : 660); ctx.lineTo(yat ? 220 : 310, yat ? 780 : 660); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "rgba(232,194,122,.7)"; ctx.lineWidth = 3; for (const d of [8, 16]) { ctx.beginPath(); ctx.moveTo(400 + d, 540); ctx.lineTo((yat ? 220 : 310) + d * 1.5, yat ? 780 : 660); ctx.moveTo(600 - d, 540); ctx.lineTo((yat ? 780 : 690) - d * 1.5, yat ? 780 : 660); ctx.stroke(); }
  altinTaht(ctx);
  for (const x of [352, 648]) mum(ctx, x, 562, 46, t + x);
  if (otur > 0) { ctx.globalAlpha = k * otur; seated(ctx, 500, 496, 176, { ...tahtFigur(24), dir: 0, t, pose: "lap", cushion: "#4a1420", kal: true }); }
  ctx.restore();
  for (let i = 0; i < 40; i++) { const p = (t * 0.12 + rs(i)) % 1; ctx.fillStyle = `rgba(255,215,130,${0.6 * k * Math.sin(p * Math.PI)})`; ctx.beginPath(); ctx.arc(w * rs(i + 9), h * (0.95 - p * 0.8), 1 + rs(i + 2) * 1.6, 0, TAU); ctx.fill(); } golge(ctx, w, h, 0.45);
}

// ============================================================ taht kavgası: üç karşılaşma
const say = k => { S.w.counters[k] = (S.w.counters[k] || 0) + 1; };
const buyu = (id, v) => { S.p.traits[id] = Math.min(100, (S.p.traits[id] || 0) + v); };
const cevap = (ciz, soz, ses) => ({ len: 3.4, kes: true, ciz, yazi: [[0.2, soz]], ses: ses || [[0, "davul"]] });
// şehzadenin kendi sözü (huytaht.js) öteki cevapların önünde, kendi yüzüyle
const kiv = s => s.replace(/"([^"]*)"/g, "“$1”");
const kendiSoz = (n, ciz, liste) => {
  const o = kavgaSoz(n); if (!o) return liste;
  return [{ t: kiv(o.t), kendi: 1, fn: () => { say("kv_" + o.h); buyu(...o.tr); if (o.rel) changeRel("murad", ...o.rel); return cevap(ciz(o), kiv(o.r)); } }, ...liste];
};
export const YOLLAR = {
  yeniceri: { ad: () => _t("Kılıçla"), alt: () => _t("Yeniçeri arkamda olacak"), h: "kilic" },
  sokollu: { ad: () => _t("Sözle"), alt: () => _t("Sokollu'yu yanıma çekerim"), h: "soz" },
  sadakat: { ad: () => _t("Kan dökmeden"), alt: () => _t("Ağabeyime sadık kalırım"), h: "sadik" },
  zehir: { ad: () => _t("Onun silahıyla"), alt: () => _t("Zehre zehir"), h: "golge" },
};
const KAVGA = [
  () => [
    { len: 4, ciz: cizAtli, yazi: [[0.5, _t("Manisa'dan bir atlı geldi.")], [2.3, _t("Ağabeyin Murad'ın adamı.")]], ses: [[0, "yel"], [0.3, "nal"], [0.9, "nal"], [1.5, "gok"], [1.6, "nal"], [2.3, "nal"], [3, "nal"]] },
    { len: 3.6, ciz: cizMektup(0), yazi: [[0.4, _t("“Babam nereye gitti? Öğrendiğini yalnız bana yaz. Başkasına söylersen bilirim.”"), _t("Murad'ın mektubu")]], ses: [[0, "page"], [0.4, "dron", 6]],
      sec: () => kendiSoz(0, o => o.mektup ? cizMektup(0) : cizKardes({ tek: "murad", mx: o.yz[0] }), [
        { t: _t("Bildiğini ona yaz"), fn: () => { say("kv_sadik"); changeRel("murad", "guven", 8); return cevap(cizKardes({ tek: "murad", mx: "gururlu" }), _t("Murad artık senin bildiğini biliyor.")); } },
        { t: _t("“Ben de bilmiyorum” de"), fn: () => { say("kv_golge"); buyu("siyasi", 0.6); return cevap(cizKardes({ tek: "murad", mx: "supheli" }), _t("Yalanını yuttu mu? Belli değil.")); } },
        { t: _t("Mektubu atlının önünde yak"), fn: () => { say("kv_kilic"); buyu("cesaret", 0.6); changeRel("murad", "guven", -8); return cevap(cizMektup(1), _t("Atlı külleri gördü. Manisa bunu duyacak."), [[0, "ates"], [1.4, "davul"]]); } }]) },
  ],
  () => [
    { len: 4.2, ciz: cizKardes({ tek: "murad", mx: "sogukkanli" }), yazi: [[0.5, _t("Murad on atlıyla avluya girdi.")], [2.4, _t("“Taht bir tanedir. Biz iki kardeşiz.”"), _t("Ağabeyin Murad")]], ses: [[0, "yel"], [0.2, "nal"], [0.8, "kapi"], [2.2, "gok"], [2.4, "davul"]] },
    { len: 2.6, kes: true, ciz: cizKardes({ sx: "ofkeli" }), yazi: [[0.3, _t("“Babam ölürse kimin yanındasın?”"), _t("Ağabeyin Murad")]], ses: [[0, "davul"], [0.5, "kalp"], [1.4, "kalp"], [2.2, "kalp"], [3, "kalp"]],
      sec: () => kendiSoz(1, o => cizKardes({ mx: o.yz[0], sx: o.yz[1], sicak: o.sicak }), [
        { t: _t("Elini kılıcına götür"), fn: () => { say("kv_kilic"); buyu("cesaret", 0.8); changeRel("murad", "saygi", 4); return cevap(cizKardes({ kilic: 1 }), _t("İki kılıç da yarı çekildi. Önce Murad geri adım attı."), [[0, "clang"], [0.05, "davul"]]); } },
        { t: _t("“Babam yaşarken taht konuşulmaz”"), fn: () => { say("kv_soz"); buyu("ikna", 0.8); return cevap(cizKardes({ sx: "gururlu", mx: "saskin" }), _t("Atlılar başını eğdi. Murad sustu.")); } },
        { t: _t("“Senin yanındayım, ağabey”"), fn: () => { say("kv_sadik"); say("kardes_sozu"); changeRel("murad", "sevgi", 8); return cevap(cizKardes({ sicak: 1, mx: "gururlu", sx: "sakin" }), _t("Murad elini omzuna koydu. Ama gözleri gülmüyordu.")); } }]) },
  ],
  () => [
    { len: 6.4, ciz: cizSerbet, yazi: [[0.4, _t("Başucunda bir bardak şerbet. Sen istememiştin.")], [2.4, _t("Gümüş kaşık karardı.")], [4, _t("“İçseydiniz sabaha çıkmazdınız, şehzadem.”"), _t("Ferhad Ağa")]], ses: [[0, "dron", 7], [1.2, "kalp"], [2.4, "davul"], [2.5, "kalp"], [3.4, "kalp"], [4.2, "kalp"], [5, "kalp"]] },
    { len: 2.4, ciz: cizYemin, yazi: [[0.4, _t("Bir gün o gece gelecek. Tahta nasıl çıkacaksın?")]], ses: [[0, "dron", 8], [0.6, "kalp"], [1.6, "kalp"], [2.6, "kalp"]],
      sec: () => Object.entries(YOLLAR).map(([id, Y]) => ({ t: Y.ad(), alt: Y.alt(), fn: () => { S.w.counters.taht_yol = id; return { len: 3, kes: true, ciz: cizGoz, yazi: [[0.2, _t("Kararını verdin. Bunu yalnız sen biliyorsun.")]], ses: [[0, "davul"], [0.8, "kalp"], [1.7, "kalp"]] }; } })) },
  ],
];
const GUNLUK = [() => _t("Murad Manisa'dan bir atlı yolladı: babanın nereye gittiğini soruyor."), () => _t("Murad on atlıyla avluya girdi. İki kardeş taht için karşı karşıya geldiniz."), () => _t("Biri şerbetine zehir koydu. O gece tahta nasıl çıkacağına karar verdin.")];
export const KAVGA_SAYI = KAVGA.length;
export async function kavga(n) {
  if (!KAVGA[n] || cur) return;
  const once = R.hold; R.hold = true;
  await oynat(KAVGA[n]());
  S.w.counters.kavga = Math.max(S.w.counters.kavga || 0, n + 1);
  journal(GUNLUK[n](), "olay", ["murad", "taht"]);
  R.hold = once; if (hooks.devam) hooks.devam();
}
// Seçtiği yol önceki sözleriyle aynıysa oyuncu tutarlıdır: 0–2
export const kavgaUyum = () => { const Y = YOLLAR[S.w.counters.taht_yol]; return Y ? Math.min(2, S.w.counters["kv_" + Y.h] || 0) : 0; };

// ============================================================ zaman atlaması
const SON = {
  yeniceri: () => ({ len: 6.4, kes: true, ciz: cizKazan, yazi: [[0.3, _t("Cellat bir adım attı. Arkasında kazanlar devrildi.")], [3.4, _t("Yeniçeri Murad'ı indirdi. Senin adını bağırıyor.")]], ses: [[0, "clang"], [0.7, "gok"], [1.2, "kalabalik"], [2, "davul"], [2.6, "davul"], [3.2, "davul"], [3.4, "kalabalik"], [4.6, "kalabalik"]] }),
  sokollu: () => ({ len: 6.4, kes: true, ciz: cizPasa, yazi: [[0.3, _t("“Durun.” Kapıda Sokollu vardı, elinde mühür.")], [3.4, _t("Divan bir gecede karar değiştirdi. Taht senin.")]], ses: [[0, "davul"], [0.7, "chime"], [3.4, "davul"]] }),
  sadakat: () => ({ len: 6.8, kes: true, ciz: cizKardes({ sicak: 1, yas: 24, mx: "uzgun", sx: "uzgun" }), yazi: [[0.3, _t("Murad celladı durdurdu: “Beş tabut yeter.”")], [3.4, _t("O kış hastalandı. Son nefesinde tahtı sana bıraktı.")]], ses: [[0, "davul"], [0.8, "nefes"], [3.4, "toll"]] }),
  zehir: () => ({ len: 6.2, kes: true, ciz: cizKadeh, yazi: [[0.3, _t("Aynı anda, İstanbul'da bir kadeh yere düştü.")], [3.2, _t("Murad son yudumunu içmişti. Cellat önünde diz çöktü.")]], ses: [[0, "dron", 5], [1.9, "clang"], [2, "davul"], [3.2, "toll"]] }),
};
export function atlama({ yol } = {}) {
  const kalpler = (bas, bit, a, b) => { const L = []; let s = bas; while (s < bit) { L.push([s, "kalp"]); s += a + (b - a) * (s - bas) / (bit - bas); } return L; };
  const sirala = L => L.sort((x, y) => x[0] - y[0]);
  return oynat([
    { len: 9.2, ciz: cizIpucu, yazi: [[0.5, _t("Parçalar birleşiyor.")], [3.6, _t("Deden öldü. Baban tahta yürüyor.")], [6.1, _t("Bunu kimse görmemeli.")]], ses: sirala([[0, "dron", 9], [0.3, "wood"], [0.9, "wood"], [1.5, "wood"], [2.1, "wood"], [3.5, "davul"], [6, "ates"], [7.4, "ates"], ...kalpler(4.2, 9, 1.1, 0.9)]) },
    { len: 3.8, kes: true, ciz: cizGoz, yazi: [[0.4, _t("Şimdi sıra sizde: iki kardeş, bir taht.")]], ses: [[0, "davul"], [0.9, "kalp"], [1.8, "kalp"], [2.7, "kalp"]] },
    { len: YIL_SN, ciz: cizYillar, yazi: [[0.6, _t("Yıllar geçti.")], [3.6, _t("Murad her adımını izletti.")], [6.6, _t("Mektupların açıldı, dostların sustu.")], [9.2, yilSoz()]], ses: sirala([[0, "yel"], [0, "dron", 12], [10.7, "gok"], ...Array.from({ length: 34 }, (_, i) => [(YIL_SN - 0.8) * Math.pow((i + 1) / 34, 1 / 1.55), "tik"])]) },
    { len: 6.6, kes: true, ciz: cizTopkapi, yazi: [[0.5, _t("Aralık 1574, İstanbul.")], [3.6, _t("Baban Sultan Selim öldü.")]], ses: [[0, "yel"], [3.6, "toll"]] },
    { len: 9.4, ciz: cizTabut, yazi: [[0.5, _t("Murad tahta oturdu.")], [3, _t("Aynı gece beş kardeşin toprağa verildi.")], [6.4, _t("Geriye bir tek sen kaldın.")]], ses: [[0.5, "davul"], [1.45, "davul"], [2.4, "davul"], [3.35, "davul"], [4.3, "davul"], [6.4, "yel"], [7, "kalp"], [8, "kalp"], [8.9, "kalp"]] },
    { len: 9.3, ciz: cizKapi, yazi: [[0.6, _t("Kütahya. Gece yarısı.")], [2.8, _t("Ayak sesleri kapında durdu.")], [KAPI + 0.1, _t("Kement.")]], ses: sirala([[0, "dron", 9], [0.8, "step"], [1.5, "step"], [2.2, "step"], [2.8, "step"], [5.4, "kilitdon"], [6.2, "kilitdon"], [KAPI, "kapi"], [KAPI + 0.05, "gok"], ...kalpler(1, 9.2, 0.95, 0.42)]) },
    { len: 1.5, kes: true, ciz: KARA, yazi: [], ses: [] },
    (SON[yol] || SON.sadakat)(),
    { len: 4.6, ciz: cizTaht, yazi: [[1, _t("Taht artık senin.")]], ses: [[0, "dron", 5], [0.8, "story"], [1, "davul"]] },
  ]);
}
export const GR_TEST = ad => ({ atli: cizAtli, kardes: cizKardes({}), kardesS: cizKardes({ sicak: 1, mx: "duygulu", sx: "mutlu" }), tek: cizKardes({ tek: "murad", mx: "ofkeli" }), mektup: cizMektup(0), yanar: cizMektup(1), serbet: cizSerbet, yemin: cizYemin, ipucu: cizIpucu, goz: cizGoz, yillar: cizYillar, topkapi: cizTopkapi, tabut: cizTabut, kapi: cizKapi, kazan: cizKazan, pasa: cizPasa, kadeh: cizKadeh, taht: cizTaht })[ad];
