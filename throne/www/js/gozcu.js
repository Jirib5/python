// Demir Gözcü (2.4): gece terk edilmiş saat kulesinde dev bir demir baykuş oturur. Başı arkadayken basılı tut ve yürü; çark gıcırdayınca bırak ve don.
// Bakarken kıpırdarsan çığlık atar, son yanan kandile düşersin. İkinci geceden sonra yolda sarkaçlar da sallanır. Üç gece; sonuncusunda kalbini durdurursun.
// Kayıt: S.w.gozcu = { n: biten gece, son: gün, bitti }
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, addFatigue, cagriDinle } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen, sahneBos } from "./callout.js";
import { sound } from "./audio.js";
import { cal } from "./seslendir.js";
import { baykus, cark, ayak, kandilAyak, ayPenceresi, elFener, kuleDis, kuleSon } from "./demirbaykus.js";
import { k01, azHareket, has } from "./canli.js";
import { kuyuVar } from "./kuyu.js";
import { zirhVar } from "./zirh.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k;
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const isik = (c, x, y, r, a, k = "255,190,96") => { if (!(r > 0) || a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const yol = (c, r, Q) => { c.fillStyle = r; c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const ciz1 = (c, r, w, Q) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
export { baykus };

const kiris = (c, a, b, y, k, kr) => { const q = 0.2 + kr * 0.8, g = c.createLinearGradient(0, y, 0, y + k); g.addColorStop(0, `rgb(${62 * q | 0},${40 * q | 0},${32 * q | 0})`); g.addColorStop(0.7, `rgb(${104 * q | 0},${68 * q | 0},${46 * q | 0})`); g.addColorStop(1, `rgb(${40 * q | 0},${24 * q | 0},${22 * q | 0})`); c.fillStyle = g; c.fillRect(a, y, b - a, k); c.fillStyle = `rgba(255,214,160,${0.16 * kr})`; c.fillRect(a, y + k * 0.66, b - a, Math.max(0.6, k * 0.05)); };   // ayaktan ayağa ahşap kiriş
const K = () => S && S.w.gozcu, BOY = [22, 26, 30], KAND = 4;
export function gozcuVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 8 || S.w.chapter >= 3) return false; const m = mod(), g = dayIndex(); if (m < 1200 || m > 1395) return false; const k = K(); if (k && (k.bitti != null || k.son === g)) return false;
  if ([S.w.kuyu, S.w.zirh, S.w.kukla, S.w.buz].some(q => q && q.son === g)) return false; return !(kuyuVar() || zirhVar()) || g % 3 === 1;   // bir gecede tek sır
}
let cur = null;
export const gozcuOn = () => !!cur;
export function gozcuKapat() { if (!cur) return; const m = cur; cur = null; cancelAnimationFrame(m.raf); removeEventListener("keydown", m.kd, true); removeEventListener("keyup", m.ku, true); m.kok.remove(); }

const SON = [() => _t("Baykuşun ayağında tunç bir tüy var. Üstünde kazınmış harfler."), () => _t("Kaidenin altında gizli bir kapak var. İçinde ışık yanıyor."), () => _t("Kalp durdu. Göğsündeki kapı açılıyor…")];
const CSS = `#dg{position:fixed;inset:0;z-index:2147480440;background:#05050a;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow:hidden;outline:none}#dg canvas{position:absolute;inset:0;width:100%;height:100%;cursor:pointer}#dg .dg-y{position:absolute;left:0;right:0;top:calc(14px + env(safe-area-inset-top));margin:0;text-align:center;font:700 22px/1.3 var(--serif);color:#fff0cc;text-shadow:0 1px 8px #000,0 0 3px #000;pointer-events:none;padding:0 66px}#dg .dg-y.alt{top:auto;bottom:calc(12px + env(safe-area-inset-bottom))}@media (orientation:portrait){#dg .dg-y.alt{bottom:22%;padding:0 20px}}#dg .dg-k{position:absolute;top:calc(10px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));width:44px;height:44px;border-radius:50%;border:1px solid rgba(232,194,122,.45);background:rgba(10,8,14,.65);color:#f0dcb0;font-size:17px;cursor:pointer}#dg .dg-a{position:absolute;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(88vw,440px);text-align:center;padding:16px 18px;border-radius:16px;background:rgba(18,12,18,.93);border:1px solid rgba(232,194,122,.5);color:#fff0cc;font:600 20px/1.35 var(--serif)}#dg .dg-a b{display:block;margin-bottom:12px}#dg .dg-a button{min-height:46px;min-width:150px;border-radius:12px;border:1px solid #e8c27a;background:linear-gradient(#a8303a,#7a1822);color:#fff4d8;font:700 18px var(--serif);cursor:pointer}#dg button:focus-visible{outline:2px solid #ffe08a;outline-offset:2px}`;

export function gozcuAc(n) {
  gozcuKapat(); const az = azHareket(), kok = document.createElement("div"), me = cur = { kok }; let ver; kok.id = "dg"; kok.tabIndex = -1; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Demir Gözcü")); kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="dg-y" role="status"></p><button type="button" class="dg-k" aria-label="${_t("Sonra")}">✕</button>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), yz = kok.querySelector(".dg-y"), L = BOY[n], SK = n === 0 ? [] : (n === 1 ? [0.4, 0.68] : [0.3, 0.52, 0.8]).map((q, i) => ({ d: q * L, f: i * 1.7, h: 1.5 + n * 0.12 }));
  const O = me.O = { n, L, SK, t: 0, evre: "yuru", d: 0, v: 0, bas: false, hal: "arka", ht: 0, hs: 2.8, b: -1, kan: 0, hata: 0, yak: -9, sar: -9, adim: 0, ttk: 0, kalp: 0, kh: 0, kr: 0, tur: 0 };
  const soz = s => { if (yz.textContent !== s) yz.textContent = s; }; soz(_t("Basılı tut: yürü"));
  const son = d => { O.d = d; O.v = 0; O.bas = false; };
  function geri(baykusla) { O.hata++; const k = Math.floor(O.d / L * KAND + 1e-6) / KAND * L; if (baykusla) { O.yak = O.t; O.hal = "ciglik"; O.ht = O.t; O.don = k; sound("gicirti"); sound("gok"); sound("toll"); titre([90, 40, 160]); soz(_t("Seni gördü!")); O.v = 0; O.bas = false; } else { O.sar = O.t; son(Math.max(k, O.d - 3.2)); sound("clang"); sound("hit"); titre(80); soz(_t("Sarkaç çarptı! Geçmesini bekle")); } }
  const aci = s => Math.sin(O.t * s.h + s.f) * 1.05;
  function bitir() { if (O.evre === "bitti") return; O.evre = "bitti"; O.bt = O.t; soz(""); setTimeout(() => { if (cur !== me) return; const a = document.createElement("div"); a.className = "dg-a"; a.innerHTML = `<b>${SON[n]()}</b><button type="button">${_t("Devam")}</button>`; kok.querySelector(".dg-k").remove(); kok.appendChild(a); const b = a.querySelector("button"); b.onclick = () => { gozcuKapat(); ver({ hata: O.hata }); }; b.focus({ preventScroll: true }); }, 1500); }
  function vurus() { const p = Math.abs(O.kr - 0.3); if (O.t - O.kt < 0.35) return; O.kt = O.t; if (p < 0.13) { O.kh++; O.kv = O.t; sound("clang"); titre(40); soz(O.kh === 1 ? _t("Bir çark durdu!") : O.kh === 2 ? _t("Bir tane daha!") : ""); if (O.kh >= 3) { sound("toll"); bitir(); } } else { O.hata++; O.sar = O.t; sound("hit"); titre(60); soz(_t("Halka kalbe değince dokun")); } }
  function adim(dt) {
    O.t += dt; const t = O.t, u = t - O.ht;
    if (O.evre === "kalp") { const q = 1.5 - O.kh * 0.18; O.tur += dt / q; O.kr = 1.1 - (O.tur % 1) * 1.0; O.kalp = Math.min(1, O.kalp + dt * 1.4); O.b = 1; return; } if (O.evre === "bitti") { O.kalp = n === 2 ? 1 : 0; return; }
    if (O.hal === "ciglik") { O.b = 1; if (u > 1.5) { son(O.don); O.hal = "geri"; O.ht = t; soz(_t("Kandile döndün. Arkasını dönünce yürü")); } return; }
    if (O.hal === "arka") { O.b = -1; const kal = O.hs - u; O.ttk -= dt; if (O.ttk <= 0) { sound("tik"); O.ttk = kal < 0.9 ? 0.16 : 0.5; } if (u > O.hs) { O.hal = "don"; O.ht = t; sound("gicirti"); titre(25); if (!O.og || O.v > 1) soz(_t("Bırak! Dönüyor")); } }
    else if (O.hal === "don") { O.b = lerp(-1, 1, k01(u / 0.62)); if (u > 0.62) { O.hal = "bak"; O.ht = t; O.hs = 1.2 + Math.random() * (0.9 + n * 0.35); O.og = 1; } }
    else if (O.hal === "bak") { O.b = 1; if (O.v > 0.35 && u > 0.12) return geri(true); if (u > 0.3 && O.hs - u > 0.4) soz(_t("Kıpırdama")); if (u > O.hs) { O.hal = "geri"; O.ht = t; sound("wood"); } }
    else if (O.hal === "geri") { O.b = lerp(1, -1, k01(u / 0.4)); if (u > 0.4) { O.hal = "arka"; O.ht = t; O.hs = 1.5 + Math.random() * (2.2 - n * 0.35); O.ttk = 0; soz(O.d < 2 ? _t("Basılı tut: yürü") : ""); } }
    const he = O.bas ? (az ? 2.6 : 3) : 0; O.v += (he - O.v) * Math.min(1, dt * (O.bas ? 5 : 13)); O.d += O.v * dt; O.adim += O.v * dt; if (Math.floor(O.adim / 1.15) !== Math.floor((O.adim - O.v * dt) / 1.15)) sound("step");
    for (const s of SK) { const y = s.d - O.d, a = aci(s); if (t - O.sar > 1 && O.v > 0.8 && y > -0.3 && y < 0.5 && Math.abs(a) < 0.3) { geri(false); break; } if (y > -0.35 && y < 3 && Math.sign(a) !== s.g) { s.g = Math.sign(a); cal("nefes", { yan: s.g * 0.8, v: 0.5 }); } }
    const k = Math.min(KAND - 1, Math.floor(O.d / L * KAND)); if (k > O.kan) { O.kan = k; O.kp = t; sound("chime"); sound("ates"); titre(16); }
    if (O.d >= L) { O.d = L; O.v = 0; O.bas = false; sound("davul"); if (n === 2) { O.evre = "kalp"; O.kt = -9; yz.classList.add("alt"); soz(_t("Halka kalbe değince dokun")); } else bitir(); }
  }
  function ciz() {
    const c = cv.getContext("2d"), q = cv.width / kok.clientWidth, w = kok.clientWidth, h = kok.clientHeight, m = Math.min(w, h), t = O.t, uz = Math.min(w * 0.9, h * 1.25), yur = Math.min(1, O.v / 3); c.setTransform(q, 0, 0, q, 0, 0); const ss = Math.max(0, 1 - (t - O.sar) / 0.5) + (O.hal === "ciglik" ? 0.6 : 0), bx = Math.sin(O.adim * 2.73) * 4 * yur + (az ? 0 : Math.sin(t * 50) * 7 * ss), by = Math.abs(Math.cos(O.adim * 2.73)) * 6 * yur; c.fillStyle = "#07070d"; c.fillRect(0, 0, w, h); c.save(); c.translate(bx, by);
    const X0 = w / 2, Y0 = h * 0.44, pr = (x, y, z) => { const k = uz / Math.max(0.35, z + 1.6); return [X0 + x * k, Y0 + y * k, k]; }, ZG = 2.05, PV = -3.3, TV = h > w ? -9 : PV, D = O.d;
    // tavan, zemin ve duvarlar
    { const YN = ZG + 1.9, [xl, yb] = pr(-YN, 0.95, 40), [xr] = pr(YN, 0.95, 40), [xa, ya] = pr(-YN, 0.95, -1.15), [xb] = pr(YN, 0.95, -1.15), g = c.createLinearGradient(0, Y0, 0, h); g.addColorStop(0, "#1a1620"); g.addColorStop(1, "#4a3a34"); c.fillStyle = g; c.beginPath(); c.moveTo(xl, yb); c.lineTo(xr, yb); c.lineTo(xb, ya); c.lineTo(xa, ya); c.fill(); }
    for (const d of [-1, 1]) { const A = pr(d * (ZG + 1.9), TV, -1), B = pr(d * (ZG + 1.9), 0.95, -1), E2 = pr(d * (ZG + 1.9), 0.95, 34), F = pr(d * (ZG + 1.9), TV, 34), g = c.createLinearGradient(B[0], 0, E2[0], 0); g.addColorStop(0, "#3a3038"); g.addColorStop(0.7, "#191520"); g.addColorStop(1, "#0a0910"); yol(c, g, [[A[0], A[1]], [B[0], B[1]], [E2[0], E2[1]], [F[0], F[1]]]); c.strokeStyle = "rgba(255,226,186,.06)"; c.lineWidth = 1.4; for (let i = 0; i < 11; i++) { const q = lerp(PV, 0.95, i / 11), a = pr(d * (ZG + 1.9), q, -1), b = pr(d * (ZG + 1.9), q, 34); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
    for (let i = 24; i >= 0; i--) { const s0 = Math.floor(D / 1.2) + i - 1, z = s0 * 1.2 - D, z1 = z + 1.2, a = Math.max(-1.15, z); if (z1 < -1.1) continue; const [, y0, k0] = pr(0, 0.95, a), [, y1, k1] = pr(0, 0.95, z1), al = k01(1 - z / 24), kay = (s0 & 1) * 0.5; for (let j = -6; j < 6; j++) { const u = has(s0 * 7 + j * 13 + 78), x0 = Math.max(-3.95, (j + kay) * 0.82), x1 = Math.min(3.95, (j + 1 + kay) * 0.82); if (x1 <= x0) continue; yol(c, `rgba(${u > 0.5 ? "255,226,180" : "8,4,10"},${(0.04 + Math.abs(u - 0.5) * 0.3) * al})`, [[X0 + x0 * k0, y0], [X0 + x1 * k0, y0], [X0 + x1 * k1, y1], [X0 + x0 * k1, y1]]); c.strokeStyle = `rgba(14,8,12,${0.55 * al})`; c.lineWidth = Math.max(0.5, k0 * 0.01); c.beginPath(); c.moveTo(X0 + x0 * k0, y0); c.lineTo(X0 + x0 * k1, y1); c.stroke(); } c.beginPath(); c.moveTo(X0 - 3.95 * k0, y0); c.lineTo(X0 + 3.95 * k0, y0); c.stroke(); }
    { const g = c.createRadialGradient(w * 0.56, h * 0.98, 10, w * 0.56, h * 0.98, m * 0.9); g.addColorStop(0, "rgba(255,190,110,.3)"); g.addColorStop(1, "rgba(255,190,110,0)"); c.fillStyle = g; c.fillRect(0, Y0, w, h); }
    // baykuş en dipte
    const zB = L + 3.2 - D, [ox, oy, ok] = pr(0, 0.95, zB), bs = ok * 3.1, kz = O.hal === "ciglik" ? 1 : 0, gz = O.evre === "bitti" ? (n === 2 ? Math.max(0, 1 - (t - O.bt) / 0.9) : 0.25) : k01(O.b * 1.4); isik(c, ox, oy - bs * 0.55, bs * 1.1, 0.22, "150,170,230");
    { const [pa, pb, pk] = pr(0, -1.6, zB + 2.4); ayPenceresi(c, pa, pb, pk * 1.34, t); }
    if (gz > 0.05 && O.b > 0 && O.evre !== "bitti") { const Y = oy - bs * 0.795, r = kz ? "255,40,20" : "255,214,120"; for (const d of [-1, 1]) { const x = ox + d * bs * 0.115, G = c.createLinearGradient(x, Y, x + d * w * 0.1, h); G.addColorStop(0, `rgba(${r},${0.5 * gz})`); G.addColorStop(1, `rgba(${r},${0.05 * gz})`); yol(c, G, [[x - bs * 0.03, Y], [x + bs * 0.03, Y], [X0 + d * w * 0.1 + w * 0.36, h * 1.1], [X0 + d * w * 0.1 - w * 0.36, h * 1.1]]); } }
    baykus(c, ox, oy, bs, t, O.b, { goz: gz, kizgin: kz, kanat: kz ? 0.6 + 0.4 * Math.sin(t * 16) : 0, kalp: O.kalp, bx: Math.sin(t * 1.7) });
    // yan sütunlar, çarklar, kandiller ve sarkaçlar uzaktan yakına
    const P = []; for (let i = Math.floor(D / 3) - 0; i < Math.floor(D / 3) + 9; i++) P.push({ z: i * 3 + 1 - D, k: "sutun", i }); for (let i = 0; i < KAND; i++) P.push({ z: i / KAND * L + 1.4 - D, k: "kandil", i }); SK.forEach((s, i) => P.push({ z: s.d - D, k: "sarkac", s, i })); P.sort((a, b) => b.z - a.z);
    for (const e of P) { if (e.z < -0.95 || e.z > zB + 2 && e.k === "sutun") continue; const kr = k01(1 - e.z / 24), g = k01((e.z + 0.95) / 0.5); c.globalAlpha = g; if (e.k === "sutun") { const [, u, k] = pr(0, TV, e.z), y = pr(0, 0.95, e.z)[1]; if (TV === PV || e.i % 2) { const a = pr(-ZG, 0, e.z)[0], b = pr(ZG, 0, e.z)[0], yb = pr(0, PV + 0.1, e.z)[1]; kiris(c, a, b, yb, k * 0.34, kr); }
        for (const d of [-1, 1]) { const x = pr(d * ZG, 0, e.z)[0]; ayak(c, x, u, y, k, d < 0, kr); const [gx, gy] = pr(d * (ZG + 0.75), -0.75 + has(e.i * 3 + d) * 0.7, e.z + 1.1), gr = k * (0.55 + has(e.i + d) * 0.35); cark(c, gx, gy, gr, t * (0.5 + has(e.i)) * (e.i % 2 ? 1 : -1), { n: has(e.i * 5 + d) > 0.5 ? 24 : 18, tunc: (e.i + (d > 0 ? 1 : 0)) % 2, isk: 0.12 + kr * 0.86 }); } }
      else if (e.k === "kandil") for (const d of [-1, 1]) { const [x, y, k] = pr(d * 1.5, -0.1, e.z), [, yb] = pr(0, 0.95, e.z); kandilAyak(c, x, yb, y, k, e.i <= O.kan, t + d); }
      else { const a = aci(e.s), [x, y, k] = pr(0, PV, e.z), R2 = 3.75 * k, bx2 = x + Math.sin(a) * R2, by2 = y + Math.cos(a) * R2, teh = Math.abs(a) < 0.3, [, yz2] = pr(0, 0.95, e.z), [ax] = pr(-1.2, 0, e.z), [cx] = pr(1.2, 0, e.z); c.fillStyle = teh ? "rgba(255,70,40,.4)" : "rgba(120,220,140,.24)"; c.fillRect(ax, yz2 - k * 0.03, cx - ax, k * 0.08); ciz1(c, "#4a3626", Math.max(3, k * 0.16), [[x - ZG * k, y], [x + ZG * k, y]]); oval(c, "#c8943c", x, y, k * 0.13); ciz1(c, "#6a5a4a", Math.max(2, k * 0.06), [[x, y], [bx2, by2]]); c.save(); c.translate(bx2, by2); c.rotate(-a); const G = c.createLinearGradient(0, -k * 0.3, 0, k * 0.34); G.addColorStop(0, "#7a828e"); G.addColorStop(1, "#f0f4f8"); c.fillStyle = G; c.beginPath(); c.moveTo(-k * 0.62, -k * 0.16); c.quadraticCurveTo(0, k * 0.62, k * 0.62, -k * 0.16); c.quadraticCurveTo(0, k * 0.1, -k * 0.62, -k * 0.16); c.fill(); oval(c, "#c8943c", 0, -k * 0.05, k * 0.16); oval(c, "#5a3a18", 0, -k * 0.05, k * 0.07); c.restore(); } c.globalAlpha = 1; }
    // toz
    if (!az) for (let i = 0; i < 26; i++) { const u = (t * 0.03 + has(i)) % 1; oval(c, `rgba(255,230,180,${0.25 * Math.sin(u * Math.PI)})`, (has(i * 3) * w + Math.sin(t * 0.4 + i) * 16), h * (1 - u), 1 + has(i) * 1.2); }
    c.restore();
    // eldeki fener
    { const s = m / 390 * 1.5, x = w * 0.5 + Math.min(w * 0.3, 210) + Math.sin(O.adim * 2.73) * 5 * yur, y = h - 78 * s + Math.abs(Math.cos(O.adim * 2.73)) * 5 * yur; isik(c, x, y + 42 * s, m * 0.55, 0.3 + 0.03 * Math.sin(t * 9)); elFener(c, x, y, s, t); }
    // donmuşken nefes
    if (O.hal === "bak" && O.evre === "yuru") { const v = c.createRadialGradient(w / 2, h / 2, m * 0.36, w / 2, h / 2, Math.max(w, h) * 0.62); v.addColorStop(0, "rgba(120,60,0,0)"); v.addColorStop(1, `rgba(${O.v > 0.2 ? "200,20,10" : "30,60,120"},${0.42 + 0.1 * Math.sin(t * 7)})`); c.fillStyle = v; c.fillRect(0, 0, w, h); }
    if (O.hal === "ciglik") { const a = (t - O.ht); c.fillStyle = `rgba(255,30,10,${0.35 * Math.abs(Math.sin(a * 14)) * (az ? 0.3 : 1)})`; c.fillRect(0, 0, w, h); if (a < 1.5) { const s = lerp(m * 0.9, m * 2.1, k01(a / 0.35)); baykus(c, w / 2, h * 0.52 + s * 0.78, s, t, 1, { goz: 1, kizgin: 1, kanat: 0.7 + 0.3 * Math.sin(t * 20) }); } if (a > 1.15) { c.fillStyle = `rgba(4,4,8,${k01((a - 1.15) / 0.3)})`; c.fillRect(0, 0, w, h); } }
    if (O.hal === "geri" && O.ht > 0 && O.hata && t - O.ht < 0.4 && t - O.yak < 2.1) { c.fillStyle = `rgba(4,4,8,${1 - (t - O.ht) / 0.4})`; c.fillRect(0, 0, w, h); }
    // yol göstergesi
    if (O.evre === "yuru") { const gw = Math.min(w * 0.44, 260), x = w / 2 - gw / 2, y = h - 24; c.fillStyle = "rgba(10,8,14,.7)"; c.beginPath(); c.roundRect(x - 5, y - 5, gw + 10, 14, 7); c.fill(); c.fillStyle = "#e8b04a"; c.beginPath(); c.roundRect(x, y, Math.max(4, gw * O.d / L), 4, 2); c.fill(); for (let i = 1; i < KAND; i++) oval(c, i <= O.kan ? "#ffe08a" : "#5a4a44", x + gw * i / KAND, y + 2, 5); oval(c, "#ff6a3a", x + gw, y + 2, 6); for (const s of SK) ciz1(c, "#d8e0ea", 2, [[x + gw * s.d / L - 3, y - 2], [x + gw * s.d / L + 3, y + 6]]); }
    if (O.evre === "yuru" && O.d < 1.5 && !O.bas && O.hal === "arka") { const u = 0.5 + 0.5 * Math.sin(t * 4), X = w / 2, Y = h * 0.8; oval(c, `rgba(255,240,200,${0.18 + 0.2 * u})`, X, Y, 30 + 10 * u); oval(c, "#fff0c4", X, Y, 13 - 2 * u); }
    if (O.evre === "kalp") { const Y = oy - bs * 0.4, R1 = bs * 0.3; c.strokeStyle = "rgba(255,240,200,.9)"; c.lineWidth = 3; c.beginPath(); c.arc(ox, Y, R1 * 0.3 / 0.6, 0, TAU); c.stroke(); const iy = Math.abs(O.kr - 0.3) < 0.13; c.strokeStyle = iy ? "#8af0a0" : "#ff9a4a"; c.lineWidth = iy ? 8 : 5; c.beginPath(); c.arc(ox, Y, R1 * Math.max(0.05, O.kr) / 0.6, 0, TAU); c.stroke(); for (let i = 0; i < 3; i++) oval(c, i < O.kh ? "#ffe08a" : "rgba(20,10,10,.8)", ox - 26 + i * 26, Y + R1 + 26, 9); const v = t - (O.kv || -9); if (v < 0.7) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; oval(c, "#ffd45a", ox + Math.cos(a) * v * m * 0.5, Y + Math.sin(a) * v * m * 0.5 + v * v * 60, 4 * (1 - v / 0.7)); } }
    if (O.evre === "bitti") { const v = k01((t - O.bt) / 1.6); isik(c, w / 2, h * 0.5, m * (0.4 + v * 0.7), 0.5 * v, "255,226,150"); }
  }
  let on = performance.now(); const dong = z => { if (cur !== me) return; me.raf = requestAnimationFrame(dong); const dt = Math.min(0.1, Math.max(0, (z - on) / 1000)); on = z; for (let i = 0, k = Math.max(1, Math.ceil(dt / 0.034)); i < k; i++) adim(dt / k); if (cur !== me) return; const q = Math.min(1.75, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } ciz(); };
  const kapa = () => { gozcuKapat(); ver(null); }, bas = () => { if (O.evre === "kalp") return vurus(); if (O.evre === "yuru" && O.hal !== "ciglik") O.bas = true; }, birak = () => { O.bas = false; }; kok.querySelector(".dg-k").onclick = kapa;
  kok.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; e.preventDefault(); try { kok.setPointerCapture(e.pointerId); } catch (_) { /* sentetik dokunuş */ } bas(); }); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) kok.addEventListener(k, birak); kok.addEventListener("contextmenu", e => e.preventDefault());
  me.kd = e => { const y = e.key === " " || e.key === "Enter" || e.key === "ArrowUp"; if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); const b = kok.querySelector(".dg-a button"); return b ? b.click() : kapa(); } if (!y || O.evre === "bitti" || e.target.closest && e.target.closest("button")) return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) bas(); }; me.ku = () => birak(); addEventListener("keydown", me.kd, true); addEventListener("keyup", me.ku, true);
  kok.focus(); window.__dg = { O, bas, birak, aci }; me.raf = requestAnimationFrame(dong); sound("kapi"); return new Promise(r => { ver = r; });
}

// ---- hikâye
const YAKUB = { full: true, skin: "#d8a47c", robe: "#4a4438", trim: "#b8893c", inner: "#d8c8a4", hat: "takke", cap: "#6a4a3a", age: 72, beard: "#e8e4dc", plume: null, gozluk: true };
async function kat() {
  const k0 = K() || { n: 0, son: -1 }, n = k0.n, r = await gozcuAc(n); if (!r) return null; const k = S.w.gozcu ||= k0; let s; k.n = n + 1; k.son = dayIndex(); addCounter("gozcu"); growTrait("sabir", 1.2); growTrait("cesaret", 0.8); if (r.hata) addFatigue(0, Math.min(8, r.hata * 1.5));
  if (n === 0) { earn(12, _t("Demir Gözcü")); journal(_t("Saat kulesinde demirden dev bir baykuş var. Ayağındaki tüyde \"Beni o uyutmaz\" yazıyordu."), "olay", ["sir"]); s = _t("Tüyde şu yazıyor: \"Beni o uyutmaz.\"\n\nO kim? Baykuşun gözleri bir an söndü, sonra yine yandı."); }
  else if (n === 1) { earn(16, _t("Demir Gözcü")); journal(_t("Baykuşun altında biri yaşıyor: sıcak ekmek, gözlük, yarım bir çark. Duvarda siyah yüzük resmi, üstü çizilmiş."), "gozlem", ["sir"]); s = _t("Kapağın altında sıcak bir ekmek, bir gözlük ve yarım bir çark duruyor.\n\nDuvara siyah bir yüzük çizilmiş. Üstü defalarca karalanmış."); }
  else s = await sonu(k); save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("gozcu_bitti"); earn(30, _t("Demir Gözcü")); growTrait("sabir", 1.5); journal(_t("Baykuşu saatçi Yakub Usta yapmış. On yıldır siyah yüzüklülerden kulede saklanıyormuş."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "gozcu_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Baykuşun içindeki usta"), text: _t("Saatçi Yakub Usta. Siyah yüzüklüler ondan gizli bir saat istemiş. Kaçmış, on yıldır kulede saklanıyor. Baykuş onun nöbetçisi."), art: sonArt, buttons: [
    { text: _t("Artık korkma, saraya gel"), main: true, fn: () => { growTrait("sosyal", 2.5); ver(_t("Usta ellerini öptü. Ertesi gün saraydaki bütün saatler aynı anda çaldı; yıllardır ilk kez.")); } },
    { text: _t("O saat ne içindi?"), fn: () => { growTrait("siyasi", 2.5); ver(_t("\"Çalmayan bir saat\" dedi. \"Yalnız bir geceyi gösterecekti. Tahtın boş kalacağı geceyi.\"")); } },
    { text: _t("Baykuşu yeniden kuralım"), fn: () => { growTrait("zeka", 2.5); ver(_t("Çarkları birlikte taktınız. Baykuş gözünü açtı, sana baktı ve başını eğdi.\n\nArtık senin nöbetçin.")); } },
  ] }));
}
const sonArt = (c, w, h, t) => kuleSon(c, w, h, t, YAKUB), cagriArt = (c, w, h, t, n = K() ? Math.min(2, K().n) : 0) => kuleDis(c, w, h, t, n);
async function oyna(sc) { const s = await kat(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Demir Gözcü"), minutes: 25, kind: "zihinsel", mental: 2, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "avlu" && R.gozcu) { R.gozcu = 0; if (gozcuVar()) sahneBos(sc, () => !gozcuOn() && oyna(sc)); } return null; });
sceneExtras.push((sc, yer) => yer !== "avlu" || !gozcuVar() ? null : { sir: ["gozcu", K() && K().n], text: "★ " + (K() && K().n ? _t("Saat kulesine yine çık") : _t("Saat kulesindeki ışığa bak")), fn: () => oyna(sc) });
let soylendi = -1;
cagriDinle(m => {   // gece bir kez haber verir
  if (m > 1370 || !gozcuVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "gozcu", kind: "call", kicker: _t("Saat kulesi"), title: [_t("Terk edilmiş kulede iki göz yandı"), _t("Kuledeki gözler yine açık"), _t("Baykuş bu gece kanat çırpıyor")][n], art: cagriArt, buttons: [{ text: _t("Kuleye çık"), main: true, fn: () => { R.gozcu = 1; hooks.goPlace && hooks.goPlace("avlu"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
