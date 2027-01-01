// Yıldızname (1.76): gece avluda hocanın yanında gök okunur. Göğü parmakla kaydır, köşedeki resmi gökte bul, yıldızdan yıldıza çizgi çek.
// Takımyıldızı tamamlanınca canlanır. Her gece iki şekil, dört gece. Her gecenin kehaneti ertesi gün çıkar. Kayıt: S.w.gok = { n: gece, son: gün, keh, bitti }
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { changeRel, growTrait, cagriDinle } from "./sim.js";
import { earn, playerLook } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen, sahneBos } from "./callout.js";
import { sound, sfx, tone } from "./audio.js";
import { drawTalker } from "./talker.js";
import { person } from "./life.js";
import { castle, mosque } from "./zengin.js";
import { weatherOf } from "./calendar.js";
import { takipVar } from "./takip.js";
import { k01, azHareket, has, yumusak as yum } from "./canli.js";
import { gokArt, gokSon, hocaArt, kusArt, suArt } from "./geceart.js";

const TAU = Math.PI * 2;
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const isik = (c, x, y, r, a, k = "255,240,200") => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

// p: yıldızlar (0..1), e: çizgiler, g: her yıldızda gövdenin kalınlığı, ek: süs çizgileri [i. yıldızdan, dx, dy, kalınlık]
export const SEKIL = [
  { ad: () => _t("Kuğu"), p: [[0.06, 0.5], [0.4, 0.5], [0.7, 0.47], [0.97, 0.5], [0.36, 0.26], [0.2, 0.05], [0.36, 0.74], [0.2, 0.96]], e: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [1, 6], [6, 7]], g: [0.1, 0.17, 0.06, 0.05, 0.14, 0.03, 0.14, 0.03], ek: [[4, -0.2, -0.05, 0.05], [4, -0.24, 0.06, 0.05], [6, -0.2, 0.05, 0.05], [6, -0.24, -0.06, 0.05], [3, 0.08, 0.01, 0.02]] },
  { ad: () => _t("Aslan"), p: [[0.96, 0.34], [0.8, 0.2], [0.68, 0.34], [0.64, 0.5], [0.22, 0.46], [0.02, 0.16], [0.16, 0.94], [0.7, 0.94]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [3, 7]], g: [0.1, 0.24, 0.22, 0.24, 0.19, 0.035, 0.07, 0.08], ek: [[1, -0.017, 0.199, 0.09], [1, -0.115, 0.164, 0.09], [1, -0.181, 0.085, 0.09], [1, -0.199, -0.017, 0.09], [1, -0.164, -0.115, 0.09], [1, -0.085, -0.181, 0.09], [1, 0.017, -0.199, 0.09], [1, 0.115, -0.164, 0.09], [3, -0.1, 0.42, 0.09], [4, 0.14, 0.44, 0.1], [5, -0.03, -0.1, 0.09], [5, 0.05, -0.08, 0.07], [6, 0.08, 0.01, 0.06], [7, 0.08, 0.01, 0.06]] },
  { ad: () => _t("Akrep"), p: [[0.97, 0.08], [0.98, 0.5], [0.78, 0.3], [0.6, 0.42], [0.48, 0.62], [0.36, 0.84], [0.16, 0.86], [0.03, 0.66], [0.14, 0.48]], e: [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]], g: [0.09, 0.09, 0.14, 0.17, 0.14, 0.1, 0.08, 0.07, 0.03], ek: [[0, -0.09, -0.06, 0.04], [1, -0.09, 0.08, 0.04], [3, 0.06, 0.22, 0.03], [3, -0.12, -0.2, 0.03], [4, 0.14, 0.18, 0.03], [4, -0.2, -0.1, 0.03]] },
  { ad: () => _t("Boğa"), p: [[0.98, 0.04], [0.68, 0.02], [0.84, 0.32], [0.62, 0.4], [0.34, 0.3], [0.06, 0.42], [0.6, 0.94], [0.1, 0.94]], e: [[0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [3, 6], [5, 7]], g: [0.02, 0.02, 0.17, 0.24, 0.24, 0.18, 0.07, 0.07], ek: [[2, 0.1, 0.12, 0.1], [5, -0.1, 0.24, 0.03], [6, 0.12, -0.02, 0.05], [7, 0.12, -0.02, 0.05]] },
  { ad: () => _t("Kartal"), p: [[0.0, 0.2], [0.26, 0.28], [0.5, 0.46], [0.74, 0.28], [1.0, 0.2], [0.5, 0.12], [0.5, 0.92]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [2, 6]], g: [0.03, 0.13, 0.17, 0.13, 0.03, 0.09, 0.05], ek: [[1, -0.2, 0.16, 0.05], [1, -0.08, 0.22, 0.05], [1, 0.05, 0.24, 0.05], [3, 0.2, 0.16, 0.05], [3, 0.08, 0.22, 0.05], [3, -0.05, 0.24, 0.05], [6, -0.12, 0.05, 0.05], [6, 0.12, 0.05, 0.05], [5, 0.09, 0.03, 0.025]] },
  { ad: () => _t("Avcı"), p: [[0.28, 0.24], [0.66, 0.2], [0.4, 0.5], [0.5, 0.48], [0.6, 0.46], [0.26, 0.96], [0.72, 0.94], [0.99, 0.36], [0.47, 0.02]], e: [[8, 0], [8, 1], [0, 2], [2, 3], [3, 4], [4, 1], [2, 5], [4, 6], [1, 7]], g: [0.12, 0.12, 0.15, 0.17, 0.15, 0.06, 0.06, 0.05, 0.1], ek: [[7, -0.1, -0.24, 0.025], [7, -0.1, 0.24, 0.025], [0, -0.2, 0.14, 0.06], [5, -0.08, 0.01, 0.05], [6, 0.08, 0.01, 0.05]] },
  { ad: () => _t("Ejder"), p: [[0.98, 0.14], [0.84, 0.32], [0.68, 0.2], [0.58, 0.42], [0.68, 0.68], [0.48, 0.86], [0.28, 0.68], [0.34, 0.4], [0.14, 0.26], [0.0, 0.5]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9]], g: [0.1, 0.1, 0.12, 0.14, 0.15, 0.14, 0.12, 0.1, 0.07, 0.02], ek: [[0, 0.1, 0.04, 0.05], [0, -0.03, -0.13, 0.025], [0, -0.1, -0.1, 0.025], [3, -0.2, -0.14, 0.05], [3, -0.24, 0.02, 0.04], [4, 0.22, -0.12, 0.05], [4, 0.24, 0.05, 0.04]] },
  { ad: () => _t("Taç"), p: [[0.04, 0.2], [0.14, 0.82], [0.36, 0.92], [0.64, 0.92], [0.86, 0.82], [0.96, 0.2], [0.68, 0.5], [0.5, 0.04], [0.32, 0.5]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0]], g: [0.06, 0.09, 0.09, 0.09, 0.09, 0.06, 0.05, 0.08, 0.05], ek: [] },
];
const GECE = [
  { s: [0, 1], don: 0, sure: 100, keh: () => _t("\"Suyun dibinde bir altın parlıyor. Yarın bak.\"") },
  { s: [2, 3], don: 0.22, sure: 95, keh: () => _t("\"Yarın kapına kanadı kırık bir misafir gelecek.\"") },
  { s: [4, 5], don: 0.4, sure: 90, keh: () => _t("\"Yanındaki biri bir şey saklıyor. Yarın yüzüne bak.\"") },
  { s: [6, 7], don: 0.5, sure: 90, keh: () => _t("Hoca sustu. Ufukta kuyruklu bir yıldız yanıyordu.") },
];
const G = () => S && S.w.gok, bugun = () => mod() < 300 ? dayIndex() - 1 : dayIndex(), gece = () => mod() >= 1230 || mod() < 180, acik = () => { const w = weatherOf(); return w.id !== "yagmur" && w.id !== "kar"; };
export const gokVar = () => !!S && dayIndex() >= 2 && gece() && acik() && !(G() && (G().bitti || G().son === bugun()));
let cur = null;
export const gokOn = () => !!cur;
export function gokKapat() { if (!cur) return; const m = cur; cur = null; cancelAnimationFrame(m.raf); m.kok.remove(); removeEventListener("keydown", m.kd, true); }

const CSS = `#gk{position:fixed;inset:0;z-index:9600;background:#050714;font-family:var(--serif);color:#ffe9b8;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}
#gk canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#gk .gk-o{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#gk .gk-x{position:absolute;top:calc(10px + env(safe-area-inset-top));right:calc(12px + env(safe-area-inset-right));width:44px;height:44px;border-radius:50%;border:1px solid #8a8fd0;background:rgba(8,10,30,.7);color:#e6e4ff;font:20px/1 sans-serif;cursor:pointer}
#gk .gk-s{position:absolute;left:0;right:0;bottom:max(6%,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:12px;justify-content:center;padding:0 16px}#gk .gk-s p{flex:1 0 100%;margin:0;text-align:center;font-size:clamp(21px,5.4vmin,32px);font-weight:600;line-height:1.25;text-shadow:0 2px 8px #000,0 0 18px #000}
#gk .gk-s button{min-height:50px;padding:0 28px;border-radius:25px;border:1px solid #d6a848;background:linear-gradient(#e0b050,#a8701e);color:#2a0d08;font:600 20px var(--serif);cursor:pointer}#gk .gk-s button+button{background:#141838;color:#e6e4ff;border-color:#8a8fd0}#gk button:focus-visible{outline:3px solid #ffe9a8;outline-offset:2px}`;

// takımyıldızının gövdesi: çizgiler boyunca incelip kalınlaşan ışıktan beden
function govde(c, K, P, u, a, t, renk = "150,180,255") {
  const kapsul = (x0, y0, r0, x1, y1, r1) => { const an = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, cx = Math.cos(an), sy = Math.sin(an); c.moveTo(x0 + cx * r0, y0 + sy * r0); c.lineTo(x1 + cx * r1, y1 + sy * r1); c.arc(x1, y1, r1, an, an - Math.PI, true); c.lineTo(x0 - cx * r0, y0 - sy * r0); c.arc(x0, y0, r0, an - Math.PI, an - TAU, true); };
  const ciz = b => { c.beginPath(); for (const [i, j] of K.e) kapsul(P[i][0], P[i][1], K.g[i] * u * 0.5 + b, P[j][0], P[j][1], K.g[j] * u * 0.5 + b); for (const [i, dx, dy, g] of K.ek) { const q = P.don, X = dx * Math.cos(q) - dy * Math.sin(q), Y = dx * Math.sin(q) + dy * Math.cos(q); kapsul(P[i][0], P[i][1], g * u * 0.75 + b, P[i][0] + X * u * (1 + 0.08 * Math.sin(t * 2 + i)), P[i][1] + Y * u * (1 + 0.08 * Math.cos(t * 2 + i)), g * u * 0.12 + b); } c.fill("nonzero"); };
  c.fillStyle = `rgba(${renk},${0.1 * a})`; for (const b of [0.09, 0.055, 0.025]) ciz(b * u); c.fillStyle = `rgba(${renk},${0.3 * a})`; ciz(0);
}

export function gokAc(n = 0) {
  gokKapat(); const D = GECE[n], az = azHareket(), kok = document.createElement("div"), me = cur = { kok }; kok.id = "gk"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Yıldızname"));
  kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="gk-o" role="status"></p><button type="button" class="gk-x" aria-label="${_t("Vazgeç")}">✕</button>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), duy = s => { kok.querySelector(".gk-o").textContent = s; }; let ver;
  const O = { t: 0, evre: "gir", et: 0, k: 0, sure: D.sure, kal: D.sure, cam: 0, vc: 0, yan: 0, kop: 0, iz: null, soz: null, bul: [], kayan: null, kayT: 5, dilek: 0, toz: [], bulut: [], sec: null, tohum: Math.random() * 1000, bekle: 0 };
  let W = 1, H = 1, U = 1, GEN = 1, still = null, L = null;
  // yerleşim: iki şekil göğün iki ayrı yanında; aralarında yanıltıcı yıldızlar
  function kurul() {
    W = kok.clientWidth; H = kok.clientHeight; U = Math.min(H * 0.5, W * 0.62); GEN = Math.max(W * 1.9, U * 4); const ters = has(O.tohum) > 0.5, yer = ters ? [0.76, 0.24] : [0.24, 0.76];
    L = D.s.map((s, i) => { const K = SEKIL[s], q = D.don * (has(O.tohum + i + 3) > 0.5 ? 1 : -1), cx = GEN * yer[i], cy = H * 0.4, P = K.p.map(([x, y]) => { const a = (x - 0.5) * U, b = (y - 0.5) * U * 0.84; return [cx + a * Math.cos(q) - b * Math.sin(q), cy + a * Math.sin(q) + b * Math.cos(q)]; }); P.don = q; return { K, P, cx, cy, yak: new Set(L && L[i] ? L[i].yak : []), bit: L && L[i] ? L[i].bit : 0 }; });
    O.sah = []; for (let i = 0; O.sah.length < 26 && i < 400; i++) { const x = has(O.tohum + i * 3.1) * GEN, y = H * (0.07 + 0.62 * has(O.tohum + i * 7.7)); if (L.some(q => q.P.some(p => Math.hypot(p[0] - x, p[1] - y) < U * 0.17)) || O.sah.some(p => Math.hypot(p[0] - x, p[1] - y) < U * 0.16)) continue; O.sah.push([x, y]); }
    if (!O.bulut.length) for (let i = 0; i < 1 + n; i++) O.bulut.push({ x: GEN * (0.2 + 0.6 * has(O.tohum + i * 11)), y: H * (0.24 + 0.24 * has(i + 5 + O.tohum)), v: (i % 2 ? -1 : 1) * W * 0.012, r: U * 0.36, uf: 0 });
    O.cam = Math.max(0, Math.min(GEN - W, O.basladi ? O.cam : GEN / 2 - W / 2)); O.basladi = 1; gok();
  }
  // göğün durağan kısmı bir kez boyanır: gece, Samanyolu, ince yıldızlar
  function gok() {
    still = document.createElement("canvas"); const q = Math.min(1.5, devicePixelRatio || 1) * Math.min(1, 2600 / (GEN * 1.5)); still.width = Math.round(GEN * q); still.height = Math.round(H * q); const c = still.getContext("2d"); c.scale(q, q);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#040618"); g.addColorStop(0.45, "#0d1440"); g.addColorStop(0.78, "#2a2560"); g.addColorStop(1, "#4a3468"); c.fillStyle = g; c.fillRect(0, 0, GEN, H);
    for (let i = 0; i < 90; i++) { const k = i / 90, x = GEN * k, y = H * (0.62 - 0.5 * k) + Math.sin(k * 9) * H * 0.07 + (has(i) - 0.5) * H * 0.2; isik(c, x, y, H * (0.1 + 0.2 * has(i + 9)), 0.055 + 0.05 * has(i + 4), ["150,170,255", "210,170,255", "255,210,190"][i % 3]); }
    for (let i = 0; i < 900; i++) { const k = has(i * 1.3), x = GEN * k, sam = i % 2, y = sam ? H * (0.62 - 0.5 * k) + Math.sin(k * 9) * H * 0.07 + (has(i * 2.7) - 0.5) * (has(i * 5.1)) * H * 0.42 : has(i * 2.9) * H * 0.86; c.fillStyle = `rgba(${["255,255,255", "190,210,255", "255,225,190"][i % 3]},${0.16 + 0.5 * has(i * 4.3)})`; const r = 0.35 + has(i * 6.1) * 0.8; c.fillRect(x, y, r, r); }
  }
  const sx = x => x - O.cam, aktif = () => L[O.k], bagli = (i, j) => aktif().K.e.findIndex(e => e[0] === i && e[1] === j || e[0] === j && e[1] === i);
  const kapali = (x, y) => O.bulut.some(b => b.uf < 0.3 && Math.hypot((x - b.x) / 1.7, y - b.y) < b.r * 0.62);
  function yakin(x, y, tol) { const A = aktif(); let en = null, ed = tol; A.P.forEach((p, i) => { const d = Math.hypot(sx(p[0]) - x, p[1] - y); if (d < ed && !kapali(...p)) { ed = d; en = { i, p }; } }); O.sah.forEach((p, i) => { const d = Math.hypot(sx(p[0]) - x, p[1] - y); if (d < ed * 0.8 && !kapali(...p)) { ed = d; en = { i: -1 - i, p }; } }); return en; }
  function kopar(p) { O.kop = 1; O.kopY = p; O.iz = null; O.kal -= 4; O.seri = 0; sound("tik"); titre(30); }
  function bagla(i) {   // izdeki yıldızdan i'ye çizgi
    const A = aktif(), b = O.iz.i; if (i === b) return; if (i < 0) return kopar(O.sah[-1 - i]); const e = bagli(b, i); if (e < 0) return kopar(A.P[i]);
    if (!A.yak.has(e)) { A.yak.add(e); O.seri = (O.seri || 0) + 1; tone(330 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(9, A.yak.size)] / 12), 0.9, "sine", 0.07, 0, 1); for (let j = 0; j < 10; j++) O.toz.push({ x: A.P[i][0], y: A.P[i][1], g: Math.random() * TAU, v: U * (0.1 + Math.random() * 0.3), t: O.t }); }
    O.iz = { i, x: O.iz.x, y: O.iz.y }; O.bekle = O.t; if (A.yak.size === A.K.e.length) tamam();
  }
  function tamam() { const A = aktif(); A.bit = O.t; O.iz = null; O.evre = "canlan"; O.et = 0; O.kal = Math.min(D.sure, O.kal + 12); sfx("zafer"); sound("hazine"); duy(A.K.ad()); }
  function uflet(x, y) { const b = O.bulut.find(b => b.uf === 0 && Math.hypot((sx(b.x) - x) / 1.7, b.y - y) < b.r * 0.75); if (!b) return false; b.uf = 0.01; sound("yel"); return true; }
  function bitir(ok) {
    if (O.evre === "son") return; O.evre = "son"; O.et = 0; O.ok = ok; O.iz = null; if (!ok) sound("toll");
    setTimeout(() => { if (cur !== me) return; const d = document.createElement("div"); d.className = "gk-s"; d.innerHTML = ok ? `<p>${D.keh()}</p><button type="button">${_t("Devam")}</button>` : `<p>${_t("Gün ağardı, yıldızlar söndü.")}</p><button type="button">${_t("Bir daha")}</button><button type="button">${_t("Yatağına dön")}</button>`; kok.append(d); duy(d.querySelector("p").textContent); const B = d.querySelectorAll("button"); B[0].focus(); B[0].onclick = () => { if (ok) { gokKapat(); ver({ ok: true, dilek: O.dilek }); } else { d.remove(); Object.assign(O, { evre: "oyun", et: 0, k: 0, kal: D.sure, tohum: Math.random() * 1000, bulut: [], bekle: O.t, bul: [] }); L = null; kurul(); } }; if (B[1]) B[1].onclick = () => { gokKapat(); ver({ ok: false }); }; }, ok ? 900 : 700);
  }
  function adim(dt) {
    O.t += dt; O.et += dt; O.kop = Math.max(0, O.kop - dt * 2); for (const b of O.bulut) { if (b.uf) b.uf = Math.min(1, b.uf + dt * 1.1); else { b.x += b.v * dt; if (b.x < GEN * 0.06 || b.x > GEN * 0.94) b.v *= -1; } } O.bulut = O.bulut.filter(b => b.uf < 1);
    if (!O.iz && !O.tut) { O.cam += O.vc * dt; O.vc *= Math.pow(0.04, dt); } if (O.hedef != null) { O.cam += (O.hedef - O.cam) * Math.min(1, dt * 4); if (Math.abs(O.hedef - O.cam) < 2) O.hedef = null; } O.cam = Math.max(0, Math.min(GEN - W, O.cam));
    // çizerken kenara gelinirse gök kayar
    if (O.iz && O.evre === "oyun") { const k = O.iz.x < W * 0.08 ? -1 : O.iz.x > W * 0.92 ? 1 : 0; O.cam = Math.max(0, Math.min(GEN - W, O.cam + k * W * 0.4 * dt)); }
    if (O.evre === "gir" && O.et > 1.5) { O.evre = "oyun"; O.et = 0; O.bekle = O.t; O.soz = { t: n ? _t("Resimdeki şekli gökte bul") : _t("Yıldızdan yıldıza çizgi çek"), a: O.t, s: 4 }; duy(O.soz.t); }
    if (O.evre === "oyun") { O.kal -= dt; if (O.kal <= 0) return bitir(false); if (!O.kayan && (O.kayT -= dt) < 0) { O.kayan = { x: O.cam + W * (0.2 + 0.7 * Math.random()), y: H * (0.06 + 0.12 * Math.random()), t: 0, d: Math.random() < 0.5 ? 1 : -1 }; O.kayT = 9 + Math.random() * 7; } }
    if (O.kayan) { O.kayan.t += dt / 1.6; O.kayan.x += O.kayan.d * W * 0.24 * dt; O.kayan.y += H * 0.13 * dt; if (O.kayan.t > 1) O.kayan = null; }
    if (O.evre === "canlan" && O.et > 3.4) { if (O.k + 1 < L.length) { O.k++; O.evre = "oyun"; O.et = 0; O.bekle = O.t; O.soz = { t: _t("Şimdi sıradaki"), a: O.t, s: 2.2 }; } else bitir(true); }
    O.toz = O.toz.filter(z => O.t - z.t < 0.9);
  }
  function yildizCiz(c, x, y, r, a, t, i) { const p = az ? 1 : 0.82 + 0.18 * Math.sin(t * (1.6 + has(i) * 2) + i * 5); isik(c, x, y, r * 5, 0.42 * a * p, i % 3 ? "200,215,255" : "255,225,180"); c.strokeStyle = `rgba(235,240,255,${0.6 * a * p})`; c.lineWidth = Math.max(0.7, r * 0.22); c.beginPath(); c.moveTo(x - r * 2.6 * p, y); c.lineTo(x + r * 2.6 * p, y); c.moveTo(x, y - r * 2.6 * p); c.lineTo(x, y + r * 2.6 * p); c.stroke(); oval(c, `rgba(255,255,255,${a})`, x, y, r * p); }
  function sekilKart(c, x, y, s) {   // köşedeki parşömen: aranan şekil
    const A = aktif(), K = A.K; c.save(); c.translate(x, y); c.rotate(-0.03); c.fillStyle = "rgba(0,0,0,.4)"; c.fillRect(-s * 0.04, s * 0.04, s * 1.16, s * 1.08); const g = c.createLinearGradient(0, 0, s, s); g.addColorStop(0, "#ecd9ab"); g.addColorStop(1, "#c9aa6e"); c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.06, 0); for (let i = 0; i <= 12; i++) c.lineTo(-s * 0.06 + i / 12 * s * 1.14, (i % 2) * s * 0.012); for (let i = 12; i >= 0; i--) c.lineTo(-s * 0.06 + i / 12 * s * 1.14, s * 1.06 + (i % 2) * s * 0.014); c.fill();
    const P = K.p.map(([a, b]) => [s * (0.13 + a * 0.76), s * (0.12 + b * 0.62)]); P.don = 0; govde(c, K, P, s * 0.7, 0.9, 0, "96,60,30"); K.e.forEach(([i, j], e) => { c.strokeStyle = A.yak.has(e) ? "#c8401e" : "#5a3a1c"; c.lineWidth = Math.max(1.4, s * (A.yak.has(e) ? 0.026 : 0.016)); c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[j]); c.stroke(); }); P.forEach(p => oval(c, "#3a1c0c", ...p, s * 0.032)); c.fillStyle = "#3a1c0c"; c.font = `700 ${s * 0.15}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(K.ad(), s * 0.51, s * 0.95); c.restore();
  }
  function ciz(w, h) {
    const c = cv.getContext("2d"), q = cv.width / w, t = O.t, mn = Math.min(w, h); if (!L || W !== w || H !== h) kurul(); c.setTransform(q, 0, 0, q, 0, 0); c.drawImage(still, O.cam * still.width / GEN, 0, w * still.width / GEN, still.height, 0, 0, w, h);
    const saf = O.evre === "son" ? (O.ok ? 0 : 1) : Math.pow(1 - k01(O.kal / D.sure), 2.4), sol = 1 - saf * 0.75;
    if (saf > 0.02) { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, `rgba(255,170,96,${0.9 * saf})`); g.addColorStop(0.5, `rgba(226,120,130,${0.6 * saf})`); g.addColorStop(1, `rgba(110,130,210,${0.5 * saf})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    // kuyruklu yıldız: son gece
    if (n === 3) { const a = Math.min(1, t / 3) * sol, X = w * 0.8 - O.cam * 0.08, Y = h * 0.2; for (let i = 0; i < 7; i++) { c.strokeStyle = `rgba(190,215,255,${(0.05 + 0.02 * i) * a})`; c.lineWidth = h * 0.05 * (1 - i / 8); c.lineCap = "round"; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X - w * 0.1, Y - h * 0.09, X - w * (0.2 + 0.012 * Math.sin(t * 3 + i)), Y - h * (0.13 + i * 0.012)); c.stroke(); } isik(c, X, Y, h * 0.13, 0.9 * a, "210,230,255"); oval(c, `rgba(255,255,255,${a})`, X, Y, h * 0.014); }
    const A = aktif();
    // tamamlanan şekiller: ışıktan bedenler
    L.forEach((Q, i) => { if (!Q.bit) return; const k = yum(k01((t - Q.bit) / 1.1)), yr = i === O.k && O.evre === "canlan", so = az ? 0 : Math.sin(t * 1.4) * U * 0.012 + (yr ? Math.sin(k01(O.et / 3.4) * Math.PI) * -U * 0.05 : 0), P = Q.P.map(p => [sx(p[0]), p[1] + so]); P.don = Q.P.don; if (yr) { const g = Math.sin(k01(O.et / 2.6) * Math.PI); isik(c, sx(Q.cx), Q.cy, U * 1.1, 0.5 * g, "120,150,255"); } govde(c, Q.K, P, U, k * (yr ? 1.5 : 0.8) * sol, t, yr ? "255,214,140" : "150,180,255"); });
    // çizgiler
    L.forEach(Q => Q.K.e.forEach(([i, j], e) => { if (!Q.yak.has(e)) return; for (const [r, k] of [["rgba(255,210,120,.28)", 0.045], ["rgba(255,240,200,.95)", 0.011]]) { c.strokeStyle = r; c.lineWidth = U * k; c.lineCap = "round"; c.beginPath(); c.moveTo(sx(Q.P[i][0]), Q.P[i][1]); c.lineTo(sx(Q.P[j][0]), Q.P[j][1]); c.stroke(); } }));
    const r0 = Math.max(2.6, U * 0.014); O.sah.forEach((p, i) => { const x = sx(p[0]); if (x > -30 && x < w + 30) yildizCiz(c, x, p[1], r0 * (0.8 + 0.4 * has(i)), 0.95 * sol, t, i + 50); });
    const ip = O.evre === "oyun" ? t - O.bekle : 0; L.forEach((Q, qi) => Q.P.forEach((p, i) => { const x = sx(p[0]); if (x < -30 || x > w + 30) return; yildizCiz(c, x, p[1], r0 * (1.05 + 0.3 * has(i + 9)) * (O.iz && O.iz.i === i && qi === O.k ? 1.5 : 1), sol, t, i + qi * 20); // ipucu: beklersen önce bir, sonra bütün yıldızlar göz kırpar
      if (qi === O.k && !Q.bit && (O.iz ? !Q.yak.has(bagli(O.iz.i, i)) && bagli(O.iz.i, i) >= 0 && (n === 0 || ip > 5) : ip > 16 || (ip > (n ? 9 : 2.5) && i === Q.K.e[0][0]))) { const k = (t * 0.9 + i * 0.13) % 1; c.strokeStyle = `rgba(255,224,130,${0.95 * (1 - k)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(x, p[1], r0 * (2.5 + k * 7), 0, TAU); c.stroke(); } }));
    if (O.iz) { const p = A.P[O.iz.i], x = sx(p[0]); c.strokeStyle = "rgba(255,230,170,.9)"; c.lineWidth = U * 0.012; c.setLineDash([U * 0.03, U * 0.025]); c.lineDashOffset = -t * U * 0.12; c.beginPath(); c.moveTo(x, p[1]); c.lineTo(O.iz.x, O.iz.y); c.stroke(); c.setLineDash([]); isik(c, O.iz.x, O.iz.y, U * 0.12, 0.6); }
    if (O.kop && O.kopY) { c.strokeStyle = `rgba(255,96,80,${O.kop})`; c.lineWidth = 4; const x = sx(O.kopY[0]), y = O.kopY[1], r = U * 0.05; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); }
    for (const z of O.toz) { const k = (O.t - z.t) / 0.9; oval(c, `rgba(255,226,150,${1 - k})`, sx(z.x) + Math.cos(z.g) * z.v * k, z.y + Math.sin(z.g) * z.v * k, U * 0.011 * (1.2 - k)); }
    if (O.kayan) { const K = O.kayan, a = Math.sin(K.t * Math.PI), x = sx(K.x); const g = c.createLinearGradient(x, K.y, x - K.d * W * 0.16, K.y - H * 0.09); g.addColorStop(0, `rgba(255,250,220,${a})`); g.addColorStop(1, "rgba(255,250,220,0)"); c.strokeStyle = g; c.lineWidth = mn * 0.012; c.lineCap = "round"; c.beginPath(); c.moveTo(x, K.y); c.lineTo(x - K.d * W * 0.16, K.y - H * 0.09); c.stroke(); isik(c, x, K.y, mn * 0.09, a); oval(c, `rgba(255,255,255,${a})`, x, K.y, mn * 0.012); }
    // bulutlar: dokununca üflenir
    for (const b of O.bulut) { const x = sx(b.x), a = 0.92 * (1 - b.uf); for (let i = 0; i < 9; i++) { const g = has(i + 3) * TAU, d = b.r * (0.25 + has(i) * 0.75) * (1 + b.uf * 2); oval(c, `rgba(${46 + i * 5},${46 + i * 5},${86 + i * 7},${a * 0.62})`, x + Math.cos(g) * d * 1.5, b.y + Math.sin(g) * d * 0.45, b.r * (0.5 + 0.3 * has(i + 20)), b.r * 0.3); } }
    // ufuk: kale, cami, serviler, avludaki hoca ile sen
    const y0 = h * 0.86, kx = -O.cam * 0.35; c.fillStyle = "#12102a"; c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 30; i++) { const x = w * i / 30; c.lineTo(x, y0 - h * 0.05 - Math.sin((x - kx) / w * 5) * h * 0.035); } c.lineTo(w, h); c.fill(); c.save(); c.translate(kx, 0); c.globalAlpha = 1; const s1 = h * 0.2; castle(c, w * 0.9, y0 - h * 0.045, s1, t); mosque(c, w * 1.5, y0 - h * 0.015, s1 * 0.75, t); c.restore(); { const g = c.createLinearGradient(0, y0 - h * 0.3, 0, y0); g.addColorStop(0, "rgba(10,10,34,0)"); g.addColorStop(1, `rgba(10,10,34,${0.7 * (1 - saf * 0.7)})`); c.fillStyle = g; c.fillRect(0, y0 - h * 0.3, w, h * 0.3); }
    c.fillStyle = "#1a1530"; c.fillRect(0, y0, w, h - y0); c.fillStyle = "#2c2448"; c.fillRect(0, y0, w, h * 0.018); for (let i = 0; i < 14; i++) { const x = ((i * w / 12 - O.cam * 0.6) % (w * 14 / 12) + w * 14 / 12) % (w * 14 / 12) - w / 12; c.fillStyle = "#2c2448"; c.fillRect(x, y0 - h * 0.05, w / 22, h * 0.055); }
    const px = w > h ? Math.max(w * 0.27, 230) : w * 0.56, ps = h * (w > h ? 0.25 : 0.15), look = lookCek(); person(c, px - ps * 0.32, h * 1.0, ps, { act: O.evre === "canlan" ? "stand" : "talk", robe: "#3a5a44", hat: "sarik", beard: "#d8d4cc", beardLen: 0.9, dir: 1, t, seed: 3, armTo: [0.35, -0.95] }); person(c, px + ps * 0.34, h * 1.0, ps * 0.9, { act: "stand", robe: look.robe, trim: look.trim, hat: "sarik", dir: -1, t, seed: 8 });
    // köşe kartı, kalan gece, yazılar
    if (O.evre !== "son") { const s = Math.min(mn * 0.36, 150), yat = w > h; sekilKart(c, yat ? 20 : 14, yat ? h - s * 1.12 - 12 : h - s * 1.12 - 14, s); const bw = Math.min(w * 0.4, 260), bx = w / 2 - bw / 2, by = 20, k = k01(O.kal / D.sure); c.fillStyle = "rgba(8,8,26,.7)"; c.beginPath(); c.roundRect(bx - 5, by - 5, bw + 10, 16, 8); c.fill(); const g = c.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, "#ff9a5a"); g.addColorStop(1, "#8fa4ff"); c.fillStyle = g; c.beginPath(); c.roundRect(bx, by, Math.max(6, bw * k), 6, 3); c.fill(); oval(c, "#ffe9b0", bx + bw * k, by + 3, 8); oval(c, "#141838", bx + bw * k + 3.5, by + 1, 6.5); if (O.dilek) yaz(c, w / 2, by + 26, "✦ " + O.dilek, "#ffe9b0", 18, 1); }
    // yan oklar: göğün devamı var
    if (O.evre === "oyun" && !O.iz) for (const s of [-1, 1]) { if (s < 0 ? O.cam < 4 : O.cam > GEN - W - 4) continue; const a = 0.4 + 0.25 * Math.sin(t * 3), x = s < 0 ? 22 : w - 22; c.strokeStyle = `rgba(220,225,255,${a})`; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(x - s * 6, h * 0.4 - 13); c.lineTo(x + s * 6, h * 0.4); c.lineTo(x - s * 6, h * 0.4 + 13); c.stroke(); }
    if (O.sec && O.evre === "oyun") { const p = O.sec.i < 0 ? O.sah[-1 - O.sec.i] : A.P[O.sec.i]; if (p) { c.strokeStyle = "#ffe9a8"; c.lineWidth = 3; c.beginPath(); c.arc(sx(p[0]), p[1], r0 * 6, 0, TAU); c.stroke(); } }
    if (O.evre === "gir") { c.fillStyle = `rgba(3,3,14,${1 - k01(O.et / 1.3)})`; c.fillRect(0, 0, w, h); yaz(c, w / 2, h * 0.36, _t("Yıldızname"), "#ffe9b0", Math.min(h * 0.17, w * 0.13), Math.min(1, O.et * 3, (1.6 - O.et) * 4)); }
    else if (O.evre === "canlan") yaz(c, w / 2, h * 0.76, A.K.ad(), "#ffe9b0", mn * 0.15, Math.min(1, O.et * 2, (3.4 - O.et) * 2)); else if (O.soz && t - O.soz.a < O.soz.s) { const u = t - O.soz.a; yaz(c, w / 2, h * (w > h ? 0.17 : 0.13), O.soz.t, "#ffe9b0", Math.min(h * 0.08, w * 0.065), Math.min(1, u * 4, (O.soz.s - u) * 3)); }
    if (O.evre === "son") { c.fillStyle = O.ok ? `rgba(4,5,20,${0.5 * k01(O.et)})` : `rgba(40,16,24,${0.45 * k01(O.et)})`; c.fillRect(0, 0, w, h); }
  }
  let lk = null; const lookCek = () => lk || (lk = playerLook());
  function yaz(c, x, y, s, r, b, o) { c.save(); c.globalAlpha = Math.max(0, o); c.font = `700 ${b}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle"; const w = c.measureText(s).width, m = cv.clientWidth * 0.9; c.translate(x, y); if (w > m) c.scale(m / w, m / w); c.lineWidth = b * 0.16; c.lineJoin = "round"; c.strokeStyle = "rgba(6,6,24,.9)"; c.strokeText(s, 0, 0); c.fillStyle = r; c.fillText(s, 0, 0); c.restore(); }
  let on = performance.now(); const dong = z => { if (cur !== me) return; me.raf = requestAnimationFrame(dong); const dt = Math.min(0.1, Math.max(0, (z - on) / 1000)); on = z; const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } if (!L) kurul(); adim(dt); if (cur === me) ciz(w, h); }; me.raf = requestAnimationFrame(dong);
  const tol = () => Math.max(28, U * 0.085);
  const bas = e => { if (e.target.closest && e.target.closest("button")) return; e.preventDefault(); O.sec = null; if (O.evre !== "oyun" || !L) return; const x = e.clientX, y = e.clientY; O.hedef = null;
    if (O.kayan && Math.hypot(sx(O.kayan.x) - x, O.kayan.y - y) < Math.max(46, H * 0.12)) { O.dilek++; O.kal = Math.min(D.sure, O.kal + 6); sfx("altin"); O.soz = { t: _t("Dilek tuttun: gece uzadı"), a: O.t, s: 1.8 }; O.kayan = null; return; }
    if (uflet(x, y)) return; const p = yakin(x, y, tol()); if (p && p.i >= 0) { O.iz = { i: p.i, x, y }; O.bekle = O.t; sound("tap"); } else { O.tut = { x, c: O.cam, z: performance.now(), sx: x }; O.vc = 0; } };
  const oyna1 = e => { const x = e.clientX, y = e.clientY; if (O.iz) { O.iz.x = x; O.iz.y = y; const p = yakin(x, y, tol() * 0.62); if (p && p.i !== O.iz.i) { const e2 = p.i < 0 ? -1 : bagli(O.iz.i, p.i); if (e2 >= 0) bagla(p.i); else { O.uz = O.uz && O.uz.i === p.i ? O.uz : { i: p.i, t: O.t }; if (O.t - O.uz.t > 0.35) { bagla(p.i); O.uz = null; } } } else O.uz = null; } else if (O.tut) { const dx = x - O.tut.sx, z = performance.now(); O.vc = -dx / Math.max(8, z - O.tut.z) * 1000; O.tut.sx = x; O.tut.z = z; O.cam = Math.max(0, Math.min(GEN - W, O.cam - dx)); } };
  const birak = e => { if (O.iz && e && e.clientX != null) { const p = yakin(e.clientX, e.clientY, tol()); if (p && p.i !== O.iz.i) bagla(p.i); } O.iz = null; if (O.tut && performance.now() - O.tut.z > 90) O.vc = 0; O.tut = null; };
  kok.addEventListener("pointerdown", bas); kok.addEventListener("pointermove", oyna1); kok.addEventListener("pointerup", birak); kok.addEventListener("pointercancel", () => { O.iz = null; O.tut = null; }); kok.addEventListener("contextmenu", e => e.preventDefault());
  // klavye: oklar yıldızdan yıldıza gezer, boşluk çizgiyi başlatır ve bağlar
  me.kd = e => { const k = e.key; if (k === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); return kok.querySelector(".gk-x").click(); } if (O.evre !== "oyun" || !L || e.target.closest && e.target.closest(".gk-s")) return; const y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k], A = aktif(); if (!y && k !== " " && k !== "Enter") return; e.preventDefault(); e.stopImmediatePropagation(); const hep = [...A.P.map((p, i) => ({ i, p })), ...O.sah.map((p, i) => ({ i: -1 - i, p }))]; if (!O.sec) { O.sec = { i: A.K.e[0][0] }; } else if (y) { const b = O.sec.i < 0 ? O.sah[-1 - O.sec.i] : A.P[O.sec.i]; let en = null, ed = 1e9; for (const q of hep) { const dx = q.p[0] - b[0], dy = q.p[1] - b[1], il = dx * y[0] + dy * y[1], yn = Math.abs(dx * y[1]) + Math.abs(dy * y[0]); if (il > 4 && il + yn * 2 < ed) { ed = il + yn * 2; en = q; } } if (en) O.sec = { i: en.i }; } else if (O.bag == null) { if (O.sec.i >= 0) { O.bag = O.sec.i; sound("tap"); } } else { O.iz = { i: O.bag, x: 0, y: 0 }; bagla(O.sec.i); O.bag = O.iz ? O.iz.i : null; O.iz = null; if (O.evre !== "oyun") { O.bag = null; O.sec = null; return; } } const p = O.sec.i < 0 ? O.sah[-1 - O.sec.i] : A.P[O.sec.i]; O.hedef = Math.max(0, Math.min(GEN - W, p[0] - W / 2)); O.bulut.forEach(b => { if (!b.uf && Math.hypot((b.x - p[0]) / 1.7, b.y - p[1]) < b.r) b.uf = 0.01; }); };
  addEventListener("keydown", me.kd, true);
  window.__gk = { O, get L() { return L; }, get W() { return W; }, bagla, bitir, bagli, kurul }; sound("yel");
  return new Promise(r => { ver = r; kok.querySelector(".gk-x").onclick = () => { gokKapat(); r(null); }; });
}

// ---- hikâye
async function in1() {
  const k = S.w.gok || (S.w.gok = { n: 0, son: -1 }), n = Math.min(3, k.n), r = await gokAc(n); if (!r) return null; if (!r.ok) { return _t("Gökyüzü sabaha kaldı. Yıldızlar yarın gece yine orada."); }
  k.son = bugun(); k.n = n + 1; growTrait("gozlem", 1.2); growTrait("zeka", 1); changeRel("hoca", "sevgi", 3); if (r.dilek) growTrait("sosyal", Math.min(1, r.dilek * 0.3)); addCounter("yildizname"); let s;
  if (n < 3) { k.keh = { n, gun: bugun() + 1 }; journal([_t("Hoca Sinan yıldızlardan okudu: suyun dibinde bir altın."), _t("Hoca Sinan yıldızlardan okudu: kanadı kırık bir misafir."), _t("Hoca Sinan yıldızlardan okudu: yakınımdaki biri bir şey saklıyor.")][n], "soylenti", ["sir"]); s = GECE[n].keh() + "\n\n" + _t("Hoca defterini kapattı. \"Yıldız yalan söylemez. Ama her şeyi de söylemez.\""); }
  else s = await sonu(k); save(); return s;
}
function sonu(k) {
  k.bitti = bugun() + 1; addCounter("yildizname_bitti"); growTrait("gozlem", 2); journal(_t("Kuyruklu yıldızı ilk ben gördüm. Hoca Sinan, bir tahtın boşalacağını okudu."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "gok_son", kind: "gold", kicker: _t("Yıldızname tamam"), title: _t("Kuyruklu yıldız"), text: _t("\"Kırk yıldır bunu beklerdim. Bir taht boşalacak, şehzadem. Kimin tahtı, onu yazmıyor.\""), art: gokSon, buttons: [
    { text: _t("Babama söylerim"), main: true, fn: () => { changeRel("baba", "guven", 8); growTrait("siyasi", 2); ver(_t("Baban uzun uzun göğe baktı.\n\n\"Bunu ikimiz bilelim,\" dedi.")); } },
    { text: _t("Halka müjde de"), fn: () => { growTrait("sosyal", 4); changeRel("hoca", "guven", -3); ver(_t("Sabah bütün şehir göğe bakıyordu. Kimse korkmadı.\n\nHoca başını salladı: \"Akıllıca. Tehlikeli de.\"")); } },
    { text: _t("Sus, defteri sakla"), fn: () => { growTrait("gozlem", 3); growTrait("cesaret", 2); changeRel("hoca", "guven", 8); ver(_t("Defter artık senin yastığının altında.\n\nO gece kapının önünden iki ayak sesi geçti.")); } },
  ] }));
}
function sekilArt(c, t) {   // o gecenin takımyıldızı, duyuru resminin göğünde
  const n = Math.min(3, G() ? G().n : 0), K = SEKIL[GECE[n].s[0]], u = 178, P = K.p.map(([a, b]) => [420 + (a - 0.5) * u * 1.15, 106 + (b - 0.5) * u]); P.don = 0; const a = 0.6 + 0.4 * Math.sin(t * 1.3); govde(c, K, P, u, a, t); K.e.forEach(([i, j]) => { c.strokeStyle = `rgba(255,236,190,${0.5 + 0.4 * a})`; c.lineWidth = 2.4; c.beginPath(); c.moveTo(...P[i]); c.lineTo(...P[j]); c.stroke(); }); P.forEach(p => { isik(c, ...p, 17, 0.8); oval(c, "#fff", ...p, 3.2); });
}
const cagriArt = (c, w, h, t) => gokArt(c, w, h, t, g => sekilArt(g, t));
async function oyna(sc) { const s = await in1(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Yıldızname"), minutes: 40, kind: "sakin", mental: -3, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "avlu" && R.gok) { R.gok = 0; if (gokVar()) sahneBos(sc, () => !gokOn() && oyna(sc)); } return null; });
sceneExtras.push((sc, yer) => yer !== "avlu" || !gokVar() ? null : { sir: ["yildizname", G() && G().n], text: "★ " + (G() && G().n ? _t("Hocayla göğü okumaya devam et") : _t("Hoca göğe ne bakıyor? Yanına git")), fn: () => oyna(sc) });

// ---- ertesi gün: kehanet çıkar
const KEH = [
  () => ({ title: _t("Suyun dibinde bir altın"), text: _t("Havuzun dibinde bir yüzük parlıyor. Hoca dün gece söylemişti."), art: suArt, b: [
    [_t("Sahibini bul"), () => { growTrait("sosyal", 3); changeRel("anne", "sevgi", 5); return _t("Yüzük, yaşlı çamaşırcı kadınınmış. Elini öpecekti, bırakmadın."); }], [_t("Sende kalsın"), () => { earn(60, _t("Havuzdaki yüzük")); growTrait("gozlem", 1); return _t("Yüzüğü kesene attın. Suda senin yüzün kaldı."); }]] }),
  () => ({ title: _t("Kanadı kırık misafir"), text: _t("Pencerenin önünde bir güvercin. Kanadı kırık, ayağında bir kâğıt."), art: kusArt, b: [
    [_t("Kanadını sar"), () => { growTrait("sosyal", 2); growTrait("gozlem", 1); return _t("Kuş üç gün sonra uçtu. Kâğıtta tek söz vardı: \"Teşekkürler.\""); }], [_t("Önce kâğıdı oku"), () => { growTrait("siyasi", 2); growTrait("zeka", 1); return _t("Kâğıtta yarım bir cümle: \"Şehzadeye güvenilir, ama…\""); }]] }),
  () => ({ title: _t("Saklanan şey"), text: _t("Hocanın cübbesinde bir mühür var: İstanbul'daki sarayın mührü."), art: hocaArt, b: [
    [_t("Açıkça sor"), () => { growTrait("cesaret", 2); changeRel("hoca", "guven", 6); return _t("\"Beni sana göz kulak olayım diye yolladılar,\" dedi. \"Artık onlar için değil, senin için buradayım.\""); }], [_t("Görmezden gel"), () => { growTrait("gozlem", 3); return _t("Sustun. Hoca, sustuğunu fark etti."); }]] }),
];
cagriDinle(m => {   // kehanet ertesi gün öğleye doğru çıkar
  const k = G(); if (!k || !k.keh || dayIndex() < k.keh.gun || m < 600 || m > 1140 || R.scene || S.p.state !== "uyanik" || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; const O = KEH[k.keh.n](); k.keh = null; save();
  callout({ key: "kehanet", kind: "call", kicker: _t("Yıldız doğru söyledi"), title: O.title, text: O.text, art: O.art, buttons: O.b.map(([text, f], i) => ({ text, main: !i, fn: () => hooks.toast(f(), 6500, "note") })) });
});
let soylendi = -1;
cagriDinle(m => {   // geceleyin bir kez haber ver; kukuletalı adamın gecesiyle çakışmasın
  if (m < 1260 || m > 1400 || !gokVar() || takipVar() || (S.w.takip && S.w.takip.son === dayIndex()) || soylendi === dayIndex() || R.scene || S.p.state !== "uyanik" || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex();
  callout({ key: "yildizname", kind: "call", kicker: _t("Gece, avlu"), title: G() && G().n ? _t("Gök bu gece açık") : _t("Hoca karanlıkta göğe bakıyor"), art: cagriArt, buttons: [{ text: _t("Yanına git"), main: true, fn: () => { R.gok = 1; hooks.goPlace && hooks.goPlace("avlu"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
export const GOK_TEST = { GECE, KEH, in1, cagriArt };
