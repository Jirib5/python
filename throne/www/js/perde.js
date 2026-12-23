// Hayal perdesi (1.79): Karagöz ile Hacivat tam ekranda oynar. Sözleri (perdesoz.js) kendi sesleriyle söylerler; ağız ve hareket
// sese uyar, eşyalar perdeye girer, seyirci güler, bir yerde Karagöz sana da laf atar. Dokununca sıradaki söze geçilir.
import { _t, isEN } from "./i18n.js";
import { esc } from "./util.js";
import { sound } from "./audio.js";
import { cal, caldir, dilimle } from "./seslendir.js";
import { nota } from "./calgi.js";
import { konus, sus } from "./konus.js";
import { SR, rnd, gulus, duzey } from "./tini.js";
import { hacivat, karagoz } from "./tasvir.js";
import { esyaCiz, gostermelikCiz, yanCiz } from "./perdeesya.js";
import { GIRIS, BITIS, OYUNLAR } from "./perdesoz.js";
import { simgeSvg } from "./simge.js";
import { k01, azHareket, yumusak as yum, agiz, has } from "./canli.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, sin = Math.sin;
const CSS = `
#kg{position:fixed;inset:0;z-index:2147480440;background:#0a0508;color:#F7EBCD;font-family:"Cormorant Garamond",Georgia,serif;-webkit-user-select:none;user-select:none;touch-action:manipulation;overflow:hidden;cursor:pointer}
#kg canvas{position:absolute;inset:0;width:100%;height:100%}
#kg .kg-x{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;border:1px solid #8a6a30;background:rgba(20,6,8,.7);color:#f0dcaa;display:grid;place-items:center;cursor:pointer;z-index:4}#kg .sm{width:22px;height:22px}
#kg .kg-y{position:absolute;left:50%;transform:translateX(-50%);width:min(860px,calc(100vw - 24px));text-align:center;font-size:clamp(20px,2.7vw,30px);line-height:1.16;font-weight:600;color:#fff3d2;text-shadow:0 0 10px #000,0 0 4px #000,0 2px 3px #000;pointer-events:none;box-sizing:border-box;text-wrap:balance}
#kg .kg-y b{display:block;font-size:.74em;font-weight:700;line-height:1.1;margin-bottom:1px}#kg .kg-y.h b{color:#7fd6cc}#kg .kg-y.k b{color:#ffb04a}#kg .kg-y.ad b{color:#e8c27a}
#kg .kg-s{position:absolute;left:0;right:0;display:flex;justify-content:center;flex-wrap:wrap;gap:10px;padding:0 12px;z-index:3}
#kg .kg-s button{min-height:46px;min-width:128px;padding:4px 22px;border-radius:26px;border:1px solid #c9a24a;background:rgba(52,12,20,.95);color:#fbeecb;font:700 20px/1.1 "Cormorant Garamond",Georgia,serif;cursor:pointer;box-shadow:0 5px 16px rgba(0,0,0,.55);transition:transform .15s}#kg .kg-s button:active{transform:scale(.96)}
#kg .kg-i{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(20px,env(safe-area-inset-top));font-size:16px;font-weight:600;color:#e8d3a0;text-shadow:0 1px 3px #000;pointer-events:none;transition:opacity .8s;line-height:1.15;text-wrap:balance}#kg .kg-i.gz{opacity:0!important}
#kg button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
@media (max-height:460px){#kg .kg-y{font-size:clamp(18px,2.45vw,23px)}#kg .kg-s button{min-height:42px}#kg .kg-i{font-size:14.5px}}
`;

// ---------- yerleşim: perde ortada, altında söz, en altta seyirciler
function olcu(w, h) {
  const dik = w < h * .95, kisa = h < 480; let ph, pw;
  if (dik) { pw = Math.min(w * .9, h * .62); ph = Math.min(pw * .92, h * .4); } else { ph = h * (kisa ? .6 : .57); pw = Math.min(w * .7, ph * 2.05); }
  const fr = kisa && !dik ? pw * .034 : Math.max(9, Math.min(pw * .045, 30)), py = dik ? h * .13 : kisa ? Math.max(30, h * .112) : h * .125, px = (w - pw) / 2, s = Math.min(ph * .715, pw * .5);
  return { w, h, dik, kisa, px, py, pw, ph, fr, tac: kisa && !dik ? .55 : 1, s, k: s / 400, yer: ph * .93, alt: py + ph + fr * 1.15, genis: pw / ph > 1.5 };
}

// ---------- durgun zemin: gece avlusu, revaklar, al kadifeden perde evi. Bir kez çizilir, saklanır.
const lale = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * .95, y + r * .5, x - r * .7, y - r * .4, x - r * .5, y - r); c.quadraticCurveTo(x - r * .25, y - r * .5, x, y - r * 1.15); c.quadraticCurveTo(x + r * .25, y - r * .5, x + r * .5, y - r); c.bezierCurveTo(x + r * .7, y - r * .4, x + r * .95, y + r * .5, x, y + r); c.fill(); };
const fener = (c, x, y, r) => { const g = c.createRadialGradient(x, y, 0, x, y, r * 7); g.addColorStop(0, "rgba(255,190,96,.5)"); g.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = g; c.fillRect(x - r * 7, y - r * 7, r * 14, r * 14); c.strokeStyle = "#7a5a26"; c.lineWidth = Math.max(1, r * .14); c.beginPath(); c.moveTo(x, y - r * 4); c.lineTo(x, y - r * 1.2); c.stroke(); c.fillStyle = "#ffe0a0"; c.beginPath(); c.ellipse(x, y, r * .72, r, 0, 0, TAU); c.fill(); c.fillStyle = "#c9a24a"; c.fillRect(x - r * .5, y - r * 1.25, r, r * .34); c.fillRect(x - r * .34, y + r * .86, r * .68, r * .28); };
function zemin(c, G, yagis) {
  const { w, h, px, py, pw, ph, fr, alt, tac } = G, ft = fr * tac; let g = c.createLinearGradient(0, 0, 0, h * .7); g.addColorStop(0, "#080c1e"); g.addColorStop(.6, "#1b1230"); g.addColorStop(1, "#2c1420"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (!yagis) for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,240,214,${.2 + has(i) * .6})`; const r = .5 + has(i + 40) * .9; c.fillRect(has(i + 7) * w, has(i + 90) * h * .34, r, r); }
  // revaklar: iki yanda kemer dizisi, içinden kandil ışığı
  const ry = alt - h * .02, rh = Math.min(h * .5, ph * .92), kg = Math.max(54, Math.min(w * .12, rh * .5)); c.fillStyle = "#1a0d12"; c.fillRect(0, ry - rh, w, rh);
  c.fillStyle = "#2a161a"; c.fillRect(0, ry - rh - h * .018, w, h * .02);
  for (let x = w / 2 % kg - kg; x < w + kg; x += kg) { const a = kg * .39, m = x + kg / 2, u = ry - rh * .86; g = c.createLinearGradient(0, u, 0, ry); g.addColorStop(0, "#3a1c14"); g.addColorStop(1, "#160a0c"); c.fillStyle = g; c.beginPath(); c.moveTo(m - a, ry); c.lineTo(m - a, u + a * 1.1); c.quadraticCurveTo(m - a, u + a * .35, m, u); c.quadraticCurveTo(m + a, u + a * .35, m + a, u + a * 1.1); c.lineTo(m + a, ry); c.fill(); c.strokeStyle = "rgba(201,162,74,.22)"; c.lineWidth = 1.4; c.stroke(); if (Math.abs(m - w / 2) > pw / 2 + fr * 2.4) fener(c, m, u + a * 1.25, Math.max(3.5, kg * .055)); }
  // avlu taşı: perdenin ışığı yere vurur
  g = c.createLinearGradient(0, ry, 0, h); g.addColorStop(0, "#3c2019"); g.addColorStop(1, "#0c0608"); c.fillStyle = g; c.fillRect(0, ry, w, h - ry);
  g = c.createRadialGradient(w / 2, alt, 0, w / 2, alt, pw * .75); g.addColorStop(0, "rgba(255,190,104,.38)"); g.addColorStop(1, "rgba(255,150,70,0)"); c.fillStyle = g; c.fillRect(0, ry, w, h - ry);
  // perde evi: al kadife, sırma lale deseni
  const X = px - fr * 1.7, W = pw + fr * 3.4, Y = py - fr * 1.6; g = c.createLinearGradient(X, 0, X + W, 0); g.addColorStop(0, "#3c0a13"); g.addColorStop(.12, "#741826"); g.addColorStop(.5, "#8a1f2e"); g.addColorStop(.88, "#741826"); g.addColorStop(1, "#3c0a13"); c.fillStyle = g; c.fillRect(X, Y, W, alt - Y);
  const n = Math.max(3, Math.round(ph / (fr * 2.1))); for (const x of [px - fr * .86, px + pw + fr * .86]) for (let i = 0; i < n; i++) lale(c, x, py + (i + .5) * ph / n, fr * .36, "#d9b154"); const m = Math.max(5, Math.round(pw / (fr * 2.4))); for (let i = 0; i < m; i++) lale(c, px + (i + .5) * pw / m, py - fr * .78, fr * .36, "#d9b154");
  c.strokeStyle = "#e0b757"; c.lineWidth = Math.max(1.4, fr * .1); c.strokeRect(px - fr * .26, py - fr * .26, pw + fr * .52, ph + fr * .52); c.lineWidth = Math.max(1, fr * .06); c.strokeRect(X + fr * .22, Y + fr * .22, W - fr * .44, alt - Y);
  // tepelik: oymalı ağaç taç
  g = c.createLinearGradient(0, Y - ft * 1.3, 0, Y); g.addColorStop(0, "#c98f3c"); g.addColorStop(1, "#5e3514"); c.fillStyle = g; c.beginPath(); c.moveTo(X - fr * .4, Y + ft * .1); c.lineTo(X - fr * .4, Y - ft * .3); c.quadraticCurveTo(w / 2 - pw * .22, Y - ft * .4, w / 2 - pw * .12, Y - ft * .75); c.quadraticCurveTo(w / 2, Y - ft * 1.9, w / 2 + pw * .12, Y - ft * .75); c.quadraticCurveTo(w / 2 + pw * .22, Y - ft * .4, X + W + fr * .4, Y - ft * .3); c.lineTo(X + W + fr * .4, Y + ft * .1); c.fill(); c.strokeStyle = "#e8c27a"; c.lineWidth = Math.max(1, fr * .07); c.stroke(); lale(c, w / 2, Y - ft * .62, ft * .34, "#7a1a26");
  // peş tahtası
  g = c.createLinearGradient(0, py + ph + fr * .3, 0, alt); g.addColorStop(0, "#c08a45"); g.addColorStop(.25, "#80501f"); g.addColorStop(1, "#3a210d"); c.fillStyle = g; c.fillRect(X - fr * .5, py + ph + fr * .36, W + fr, fr * .8); c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(X - fr * .5, alt, W + fr, fr * .26);
}

// ---------- seyirciler: arkadan görünürler, perdenin ışığı başlıkların ve omuzların kenarına vurur
const TIP = ["sarik", "sarik", "bork", "takke", "sarik", "kulah", "sarik", "kavuk"], KAF = ["#4a1c20", "#1c3040", "#203a2c", "#40301a", "#32203c", "#263238"];
function kafaCiz(c, r, tip, ren) {
  const K = "rgba(255,212,140,.72)", dol = (col, f) => { c.beginPath(); f(); c.fillStyle = col; c.fill(); }, isik = (f, lw = .09, a = 1) => { c.save(); c.globalAlpha = a; c.strokeStyle = K; c.lineWidth = Math.max(1, r * lw); c.lineCap = "round"; c.beginPath(); f(); c.stroke(); c.restore(); };
  const g = c.createLinearGradient(0, r * .6, 0, r * 3); g.addColorStop(0, ren); g.addColorStop(1, "#0a0507"); const om = tip === "takke" ? .82 : 1;
  dol(g, () => { c.moveTo(-r * 2 * om, r * 3.4); c.quadraticCurveTo(-r * 2.05 * om, r * 1.25, -r * .62, r * .86); c.lineTo(r * .62, r * .86); c.quadraticCurveTo(r * 2.05 * om, r * 1.25, r * 2 * om, r * 3.4); }); isik(() => { c.moveTo(-r * 1.9 * om, r * 2.1); c.quadraticCurveTo(-r * 1.75 * om, r * 1.2, -r * .62, r * .88); c.moveTo(r * 1.9 * om, r * 2.1); c.quadraticCurveTo(r * 1.75 * om, r * 1.2, r * .62, r * .88); });
  c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = Math.max(1, r * .06); c.beginPath(); c.moveTo(0, r); c.lineTo(0, r * 3.2); c.stroke();
  if (tip === "yasmak") {   // beyaz yaşmak omuza iner, altında renkli ferace; tepede hotozun kenarı
    dol("#8a2f3a", () => c.ellipse(0, -r * 1.02, r * .62, r * .3, 0, Math.PI, 0)); dol("#9a9184", () => { c.moveTo(-r * 1.3, r * 1.5); c.bezierCurveTo(-r * .92, r * .7, -r * 1.12, -r * 1.12, 0, -r * 1.14); c.bezierCurveTo(r * 1.12, -r * 1.12, r * .92, r * .7, r * 1.3, r * 1.5); c.quadraticCurveTo(r * .5, r * 1.36, 0, r * 1.72); c.quadraticCurveTo(-r * .5, r * 1.36, -r * 1.3, r * 1.5); });
    isik(() => { c.moveTo(-r * 1.22, r * 1.36); c.bezierCurveTo(-r * .9, r * .62, -r * 1.08, -r * 1.08, 0, -r * 1.1); c.bezierCurveTo(r * 1.08, -r * 1.08, r * .9, r * .62, r * 1.22, r * 1.36); }); c.strokeStyle = "rgba(40,28,22,.32)"; c.lineWidth = Math.max(1, r * .07); for (const q of [-.55, -.12, .4]) { c.beginPath(); c.moveTo(q * r * .6, -r * .7); c.quadraticCurveTo(q * r * 1.2, r * .5, q * r * 1.5, r * 1.36); c.stroke(); } return; }
  dol("#3c2116", () => c.rect(-r * .42, r * .3, r * .84, r * .7)); dol("#4a2a1c", () => c.ellipse(0, 0, r * .84, r * .98, 0, 0, TAU)); dol("#4a2a1c", () => { c.ellipse(-r * .86, r * .05, r * .14, r * .24, 0, 0, TAU); c.ellipse(r * .86, r * .05, r * .14, r * .24, 0, 0, TAU); }); isik(() => { c.arc(0, 0, r * .86, -.5, .7); c.moveTo(-r * .66, r * .55); c.arc(0, 0, r * .86, Math.PI - .7, Math.PI + .5); }, .08, .8);
  if (tip === "takke") { dol("#7a1f28", () => c.ellipse(0, -r * .3, r * .9, r * .74, 0, Math.PI, 0)); dol("#a37a34", () => c.ellipse(0, -r * .3, r * .92, r * .17, 0, 0, TAU)); isik(() => c.ellipse(0, -r * .3, r * .88, r * .74, 0, Math.PI + .2, -.2)); }
  else if (tip === "bork") { dol("#a37a34", () => c.rect(-r * .84, -r * .62, r * 1.68, r * .3)); dol("#958a79", () => { c.moveTo(-r * .74, -r * .3); c.lineTo(-r * .72, -r * 1.55); c.quadraticCurveTo(0, -r * 1.98, r * .72, -r * 1.55); c.lineTo(r * .74, -r * .3); c.quadraticCurveTo(r * .56, r * 1.15, 0, r * 1.22); c.quadraticCurveTo(-r * .56, r * 1.15, -r * .74, -r * .3); }); isik(() => { c.moveTo(-r * .72, -r * .4); c.lineTo(-r * .71, -r * 1.55); c.quadraticCurveTo(0, -r * 1.98, r * .71, -r * 1.55); c.lineTo(r * .72, -r * .4); }); c.strokeStyle = "rgba(30,20,14,.45)"; c.lineWidth = Math.max(1, r * .06); for (const q of [-.35, .3]) { c.beginPath(); c.moveTo(q * r, -r * 1.6); c.quadraticCurveTo(q * r * 1.2, -r * .2, q * r * .8, r * 1); c.stroke(); } }
  else if (tip === "kulah") { dol("#6a4a30", () => { c.moveTo(-r * .84, -r * .2); c.quadraticCurveTo(-r * .72, -r * 1.7, 0, -r * 1.95); c.quadraticCurveTo(r * .72, -r * 1.7, r * .84, -r * .2); }); isik(() => { c.moveTo(-r * .84, -r * .2); c.quadraticCurveTo(-r * .72, -r * 1.7, 0, -r * 1.95); c.quadraticCurveTo(r * .72, -r * 1.7, r * .84, -r * .2); }); }
  else if (tip === "kavuk") { dol("#8f8473", () => { c.moveTo(-r * .92, -r * .1); c.quadraticCurveTo(-r * 1.2, -r * 1.7, 0, -r * 1.86); c.quadraticCurveTo(r * 1.2, -r * 1.7, r * .92, -r * .1); }); c.strokeStyle = "rgba(34,24,16,.4)"; c.lineWidth = Math.max(1, r * .06); for (const q of [-.6, -.2, .2, .6]) { c.beginPath(); c.moveTo(q * r, -r * .16); c.quadraticCurveTo(q * r * 1.3, -r * 1.2, q * r * .4, -r * 1.8); c.stroke(); } dol("#9a7a34", () => c.ellipse(0, -r * .24, r * .98, r * .2, 0, 0, TAU)); isik(() => { c.moveTo(-r * .92, -r * .2); c.quadraticCurveTo(-r * 1.2, -r * 1.7, 0, -r * 1.86); c.quadraticCurveTo(r * 1.2, -r * 1.7, r * .92, -r * .2); }); }
  else { dol("#7a2029", () => c.ellipse(0, -r * 1.2, r * .55, r * .5, 0, Math.PI, 0)); dol("#8c8171", () => c.ellipse(0, -r * .72, r * 1.24, r * .72, 0, 0, TAU)); c.strokeStyle = "rgba(34,24,16,.55)"; c.lineWidth = Math.max(1, r * .08); for (const q of [-.35, -.02, .3]) { c.beginPath(); c.moveTo(-r * 1.12, r * (q - .62)); c.quadraticCurveTo(r * .1, r * (q - .98), r * 1.12, r * (q - .5)); c.stroke(); } isik(() => c.ellipse(0, -r * .72, r * 1.22, r * .7, 0, Math.PI + .1, -.1)); isik(() => c.ellipse(0, -r * 1.2, r * .53, r * .48, 0, Math.PI + .3, -.3), .07); }
}
// her tip bir kez küçük bir tuvale çizilir
function kafaResim(tip, ren, r, q) { const t = document.createElement("canvas"), b = Math.ceil(r * 5.2 * q); t.width = b; t.height = Math.ceil(r * 6 * q); const c = t.getContext("2d"); c.scale(q, q); c.translate(r * 2.6, r * 2.4); kafaCiz(c, r, tip, ren); return t; }
function seyirci(G, q) {
  const { w, h, dik, kisa, alt } = G, L = [], bas = dik ? alt + (h - alt) * .44 : h * (kisa ? .965 : .932), sira = dik ? 4 : 2; let no = 0;
  for (let s = 0; s < sira; s++) { const r = (dik ? w * .043 : h * (kisa ? .043 : .036)) * (1 + s * .16), y = lerp(bas, h * (dik ? .985 : kisa ? 1.09 : 1.05), sira < 2 ? 0 : s / (sira - 1)), ar = r * 4.3; for (let x = w / 2 % ar - ar + (s % 2 ? ar / 2 : 0); x < w + ar; x += ar) { no++; const kad = x > w * .74, tip = kad ? (no % 4 ? "yasmak" : "takke") : TIP[Math.floor(has(no * 3) * TIP.length)], ren = KAF[Math.floor(has(no * 7) * KAF.length)]; L.push({ x: x + (has(no) - .5) * r * .9, y: y + (has(no + 5) - .5) * r * .5, r, no, im: kafaResim(tip, ren, r, q), ren }); } }
  return L;
}

// ---------- ses: seyirci kahkahası. Öndeki bir iki kişi başlar, arkadakiler art arda katılır
let GUL = null;
function* kahkaha() {
  if (GUL) return; const Y = [];
  for (const [say, sn, yay] of [[3, 1.9, .35], [3, 1.9, .45], [5, 2.5, .5], [6, 2.7, .7]]) {
    const d = new Float32Array(Math.ceil(sn * SR));
    for (let i = 0; i < say; i++) { const r = gulus(i % 4 === 2), b = Math.floor((i / say * yay + rnd() * .08) * SR), g = i < 2 ? 1 : .35 + rnd() * .35; for (let j = 0; b + j < d.length && j < r.length; j++) d[b + j] += r[j] * g * Math.min(1, (d.length - b - j) / 9000); yield; }
    Y.push(duzey(d, .9)); yield;
  }
  GUL = Y;
}
// def usulü: düm teke düm tek
const usul = (n, v = .5, sn = .27) => { for (let i = 0; i < n; i++) { const b = i * sn * 4; cal("dum", { v: v * .9, when: b }); cal("tek", { v: v * .7, when: b + sn }); cal("tek", { v: v * .5, when: b + sn * 1.5 }); cal("dum", { v: v * .7, when: b + sn * 2 }); cal("def", { v: v * .55, when: b + sn * 3 }); } };
// perde gazeli: hicaz ezgisi hece sayısına göre uzar, kısalır
const EZGI = [[7, .5], [8, .95], [7, .26], [5, .26], [4, .3], [5, .24], [7, .4], [5, .24], [4, .26], [1, .3], [4, .26], [1, .34], [0, 1.15]];
function ezgi(n) { if (n <= 4) return EZGI.slice(-n); const orta = EZGI.slice(2, -2), L = [EZGI[0], EZGI[1]]; for (let i = 0; i < n - 4; i++) L.push(orta[Math.round(i / Math.max(1, n - 5) * (orta.length - 1))]); return L.concat(EZGI.slice(-2)); }
const HECE = /[aıoueiöüâîû]/gi, hece = m => isEN ? (m.toLowerCase().match(/[aeiouy]+/g) || []).length : (m.match(HECE) || []).length;

let cur = null;
export const perdeOn = () => !!cur;
export function perdeKapat() { if (!cur) return; const c = cur; cur = null; c.zil.forEach(clearTimeout); sus(); c.kok.remove(); window.removeEventListener("keydown", c.tus, true); }
export const oyunAdi = i => OYUNLAR[i % OYUNLAR.length].ad, OYUN_SAYI = OYUNLAR.length;

const DUY = { gul: "mutlu", kiz: "ofkeli", kork: "endiseli", dus: "uzgun", yerde: "uzgun", zipla: "saskin", atla: "mutlu", uc: "mutlu", bagir: "saskin", seslen: "mutlu", titre: "endiseli" };
// o: { no: kaçıncı oyun, yagis } → { bitti, soz: Karagöz'ün akılda kalan sözü }
export function perdeAc(o = {}) {
  perdeKapat(); if (!document.getElementById("kg-css")) { const s = document.createElement("style"); s.id = "kg-css"; s.textContent = CSS; document.head.appendChild(s); }
  const oyun = OYUNLAR[(o.no || 0) % OYUNLAR.length], kok = document.createElement("div"), me = cur = { kok, zil: [] }; kok.id = "kg"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Karagöz oyunu: ") + oyun.ad);
  kok.innerHTML = `<canvas></canvas><div class="kg-y ad" role="status" aria-live="polite"></div><button type="button" class="kg-x" aria-label="${esc(_t("Ayrıl"))}">${simgeSvg("cik")}</button><div class="kg-i">${esc(_t("Dokun: sıradaki söz"))}</div>`; document.body.appendChild(kok);
  const L = [...GIRIS[(o.no || 0) % GIRIS.length], ...oyun.soz, ...BITIS], ilk = GIRIS[0].length, son = ilk + oyun.soz.length, S = { bitti: false, soz: oyun.soz[oyun.soz.length - 1][1] };
  if (oyun.sor) L.splice(ilk + oyun.sor[0], 0, ["k", oyun.sor[1], "seslen", undefined, 0, oyun.sor[2]]);
  const O = me.O = { faz: "acilis", t0: performance.now(), i: -1, l: null, sure: 0, sus: 0, bit: 0, gul: 0, alkis: 0, isik: 1, esya: { ad: oyun.esya, hal: null, t0: 0 }, H: null, K: null, goster: 0 };
  let ver, sec = null, kilit = 0, G = null, arka = null, kat = null, SEY = []; const $ = s => kok.querySelector(s), yazi = $(".kg-y"), canli = () => cur === me;
  const sonra = (sn, f) => { const z = setTimeout(() => { if (canli()) f(); }, sn * 1000); me.zil.push(z); return z; }; let satirZ = [];
  const olay = (sn, f) => satirZ.push(sonra(sn, f)), temiz = () => { satirZ.forEach(clearTimeout); satirZ = []; };
  const bit = b => { if (!canli()) return; S.bitti = !!b; perdeKapat(); ver(S); }; $(".kg-x").onclick = e => { e.stopPropagation(); bit(O.i >= L.length - 1 && O.sus); };
  const gul = (buyuk, v = 1) => { O.gul = buyuk ? 1 : .6; if (GUL) caldir(GUL[(buyuk ? 2 : 0) + Math.floor(Math.random() * 2)], SR, { v: .34 * v, hiz: .95 + Math.random() * .1, kanal: "efekt" }); };
  const yer = () => { if (!G) return; let y = G.alt + (G.dik ? 12 : G.kisa ? 5 : 12); if (sec) y -= Math.max(0, y + yazi.offsetHeight + (G.kisa ? 5 : 12) + sec.offsetHeight + 8 - kok.clientHeight);   // cevap düğmeleri ekranın alt kenarına yapışmasın
    yazi.style.top = Math.round(y) + "px"; if (sec) sec.style.top = Math.round(y + yazi.offsetHeight + (G.kisa ? 5 : 12)) + "px";
    const ip = $(".kg-i"); ip.classList.toggle("gz", !!sec); ip.style.maxWidth = G.dik ? "" : Math.max(48, Math.round(G.px - G.fr * 2.3 - ip.offsetLeft - 4)) + "px"; };   // ipucu perdenin çerçevesine binmez; soru sorulurken görünmez
  const de = (kim, m) => { yazi.className = "kg-y " + kim; yazi.innerHTML = (kim === "h" ? `<b>${esc(_t("Hacivat"))}</b>` : kim === "k" ? `<b>${esc(_t("Karagöz"))}</b>` : `<b>${esc(_t("Karagöz oyunu"))}</b>`) + esc(m); yer(); };
  const hal = x => { if (O.esya.hal !== x) O.esya = { ad: O.esya.ad, hal: x, once: O.esya.hal, t0: performance.now() }; };

  // bir söz: yazı, ses, hareket ve eşya aynı anda başlar
  function satir(i, yeniL) {
    temiz(); if (yeniL) L[i] = yeniL; const l = L[i], [kim, soz, act, es, sarki, sor] = l; O.i = i; O.l = l; O.t0 = performance.now(); O.sus = O.bit = 0; O.faz = "oyun"; if (i >= son + (oyun.sor ? 1 : 0)) hal("git"); else if (es !== undefined && es !== 0) hal(es);
    if (sec) { sec.remove(); sec = null; } de(kim, soz);
    const tahmin = .9 + soz.length * .062, sn = konus(soz, kim === "h" ? "hacivat" : "karagoz", { duygu: sarki ? "sakin" : DUY[act] || (soz.endsWith("!") ? "mutlu" : "sakin"), yan: kim === "h" ? -.28 : .28, ezgi: sarki ? ezgi(hece(soz)) : null, bitince: () => canli() && O.i === i && sozBitti(i) });
    O.sure = sarki && sn ? ezgi(hece(soz)).reduce((q, e) => q + e[1] + .07, 0) : sn || tahmin; if (!sn) olay(O.sure, () => sozBitti(i)); olay(O.sure * 1.7 + 3, () => sozBitti(i)); sesler(act, O.sure); if (sor) secenek(sor);
  }
  function sozBitti(i) {
    if (O.i !== i || O.sus) return; O.sus = performance.now(); const l = L[i], k = l[0] === "k"; if (l[5]) return; if (k) gul(["dus", "yerde", "uc", "gul", "dov"].includes(l[2]), .8 + Math.random() * .3); else if (["kork", "zipla"].includes(l[2])) gul(false, .7);
    const bekle = i === L.length - 1 ? .5 : k ? 1.45 : ["kop", "bat"].includes(l[3]) ? 1.1 : .42; sonra(bekle, () => { if (O.i === i) ileri(); });
  }
  function ileri() { if (document.hidden) return sonra(.6, ileri); if (O.l && O.l[5]) return; if (O.i >= L.length - 1) return kapanis(); satir(O.i + 1); }
  // Karagöz seyirciye laf atar: cevabı sen verirsin
  function secenek(A) { sec = document.createElement("div"); sec.className = "kg-s"; A.forEach(([m, cevap, act, es]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = m; b.onclick = e => { e.stopPropagation(); if (!canli() || !O.l[5]) return; sound("click"); S.soz = cevap; satir(O.i, ["k", cevap, act, es]); }; sec.appendChild(b); }); kok.appendChild(sec); yer(); }
  // hareketin sesi: iniş, düşüş, tokmak, kürek, kalem
  function sesler(act, d) {
    const vur = (sn, v = 1) => olay(sn, () => { cal("wood2", { v: .8 * v }); cal("dum", { v: .55 * v }); }), dongu = (bas, ara_, f) => { for (let t = bas; t < d; t += ara_) olay(t, f); };
    if (act === "gir") usul(Math.max(2, Math.ceil(d / 1.08)), .3); else if (act === "atla") { vur(.6, 1.2); olay(.62, () => { O.sars = performance.now(); sound("hit"); }); for (const t of [.86, 1.04, 1.26, 1.44]) olay(t, () => cal("hit", { v: .5 })); }
    else if (act === "zipla") for (const t of [.3, .9]) vur(t, .4); else if (act === "dus") { vur(d * .74 + .3, 1.2); olay(d * .74 + .32, () => { O.sars = performance.now(); }); } else if (act === "dov") dongu(.3, .52, () => { vur(0, .8); O.toz = performance.now(); });
    else if (act === "kurek") dongu(.2, 1.25, () => cal("kurek", { v: .8 })); else if (act === "vur") { vur(d * .8, 1); olay(d * .8 + .1, () => cal("pour", { v: .7 })); } else if (act === "yaz") dongu(.1, .62, () => cal("kalem", { v: .7 })); else if (act === "bin") { vur(.62, .7); olay(.7, () => cal("gicirti", { v: .5, hiz: 1.3 })); }
    else if (act === "ort") olay(.95, () => { cal("page", { v: .7, hiz: .62 }); cal("esinti", { v: .35, hiz: 1.7 }); }); else if (act === "bagir") olay(.05, () => cal("dum", { v: .7 }));
    const e = O.esya; if (e.t0 >= O.t0 - 5) { if (e.hal === "kop") { olay(.05, () => { cal("tek", { v: 1, hiz: 1.6 }); cal("gicirti", { v: .5, hiz: 2.2 }); }); vur(.66, 1.3); olay(.68, () => { O.sars = performance.now(); gul(true, .8); }); } if (e.hal === "gel") olay(.1, () => cal(e.ad === "kayik" ? "kurek" : e.ad === "saz" ? "coin" : "wood", { v: .6 })); if (e.hal === "bat") olay(.4, () => cal("pour", { v: .8 })); if (e.hal === "fincan") olay(.3, () => cal("tabak", { v: .4 })); if (e.hal === "ort") usul(2, .28, .2); if (e.hal === "kus") olay(.2, () => cal("bulbul", { v: .5 })); if (e.hal === "kedi") { olay(.35, () => cal("kedi", { v: .7 })); vur(.75, .5); } if (e.hal === "kacti") for (let t = 0; t < 1.3; t += .13) olay(t, () => cal("adimtahta", { v: .5 * (1 - t * .6), hiz: 1.5 })); if (e.hal === "kaz") for (const t of [.2, .55, 1.5]) olay(t, () => cal("nareke", { v: .5, hiz: .62 })); }
    if (e.ad === "saz" && O.l[4] && act !== "gir") [0, 4, 7, 5].forEach((n, i) => olay(.05 + i * .42, () => nota("ut", 146.83 * Math.pow(2, n / 12), 1.1, .3)));
    if (e.ad === "salincak" && e.hal === "hizli") dongu(.4, .95, () => cal("gicirti", { v: .32, hiz: 1.6 + Math.random() * .2 }));
  }
  function kapanis() { if (O.faz === "son") return; O.faz = "son"; O.sonT = performance.now(); temiz(); O.alkis = 1; O.gul = .7; sound("alkis"); sonra(.7, () => cal("alkis", { v: .7 })); de("ad", _t("Perde kapandı.")); sonra(3, () => bit(true)); }
  const dokun = () => { const n = performance.now(); if (n - kilit < 260) return; kilit = n; if (O.faz === "acilis") { if (O.goster < 1 && n - O.t0 > 500) basla(); return; } if (O.faz === "son") { if (n - O.sonT > 900) bit(true); return; } if (O.l[5]) return; if (!O.sus) { O.sus = n; sus(); } ileri(); };
  kok.addEventListener("click", e => { if (!e.target.closest("button")) dokun(); });
  me.tus = e => { if (e.key === "Escape") { e.stopImmediatePropagation(); e.preventDefault(); bit(false); } else if ((e.key === "Enter" || e.key === " " || e.key === "ArrowRight") && !(document.activeElement && document.activeElement.closest("#kg button"))) { e.preventDefault(); dokun(); } }; window.addEventListener("keydown", me.tus, true);
  // açılış: göstermelik, nareke, def; sonra Hacivat
  const basla = () => { if (O.goster) return; O.goster = 1; O.gosterT = performance.now(); sound("nareke"); sonra(.35, () => sound("nareke")); sonra(1.1, () => { if (O.faz === "acilis") satir(0); }); };
  de("ad", oyun.ad); dilimle(kahkaha()); usul(2, .55); sonra(2.5, basla); sonra(9, () => { const i = $(".kg-i"); if (i) i.style.opacity = 0; });

  const cv = $("canvas"); let on = performance.now();
  const boyut = (w, h, q) => { cv.width = Math.round(w * q); cv.height = Math.round(h * q); G = olcu(w, h); arka = document.createElement("canvas"); arka.width = cv.width; arka.height = cv.height; const c = arka.getContext("2d"); c.scale(q, q); zemin(c, G, o.yagis); kat = document.createElement("canvas"); kat.width = Math.ceil(G.pw * q); kat.height = Math.ceil(G.ph * q); SEY = seyirci(G, q); yer(); };
  const don = now => {
    if (!canli()) return; requestAnimationFrame(don); const dt = Math.min(.05, (now - on) / 1000), w = kok.clientWidth, h = kok.clientHeight, q = Math.min(2, devicePixelRatio || 1); on = now; if (!w || !h) return;
    if (!G || G.w !== w || G.h !== h || cv.width !== Math.round(w * q)) boyut(w, h, q);
    O.gul = Math.max(0, O.gul - dt * .62); O.isik += ((O.faz === "son" && now - O.sonT > 1500 ? .16 : 1) - O.isik) * Math.min(1, dt * 2.4);
    const c = cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(arka, 0, 0); c.setTransform(q, 0, 0, q, 0, 0); perdeIci(c, kat, G, O, now, dt, q); onDoku(c, G, O, now, SEY);
  };
  requestAnimationFrame(don); if (typeof window !== "undefined") window.__kg = me; return new Promise(v => { ver = v; });
}

// ---------- kuklaların duruşu
const EV = G => ({ h: G.genis ? .3 : .24, k: G.genis ? .7 : .76 }), YAT = G => Math.min(EV(G).k, 1 - G.s * 1.06 / G.pw);   // YAT: yere serilince ayaklarının yeri, başı perdede kalsın
function durus(O, kim, now, G) {
  const l = O.l, T = now / 1000, ev = EV(G)[kim], q = { x: ev, y: 0, step: 0, bow: sin(T * 1.6 + (kim === "h" ? 0 : 2)) * .018, laugh: 0, hop: 0, fall: 0, arm: .1 + sin(T * 1.3 + (kim === "h" ? 1 : 0)) * .04, rot: 0, otur: 0, talk: 0, duvak: 0, saz: 0 };
  if (O.faz === "acilis" || !l) { q.x = kim === "h" ? -.35 : 1.4; return q; }
  const me = l[0] === kim, u = (now - O.t0) / 1000, d = O.sure || 2, act = l[2], es = O.esya, H = es.hal, th = (now - es.t0) / 1000, az = azHareket();
  if (kim === "k" && O.i === 0) { q.x = 1.4; return q; }
  if (me) {
    q.talk = O.sus ? 0 : agiz(T, kim === "h" ? 1 : 2); q.arm = O.sus ? .2 : .34 + q.talk * .3 + sin(u * 3.4) * .16; if (!O.sus) q.laugh += q.talk * .05;
    if (act === "gir") { const p = yum(u / 2.3); q.x = lerp(-.3, ev, p); q.step = p < 1 ? sin(u * 8) : 0; q.bow = .1 + sin(u * 2.4) * .1; q.arm = .5 + sin(u * 2.4) * .3; }
    else if (act === "atla") { const p = k01(u / .62); q.x = u < .62 ? lerp(1.25, EV(G).h + .2, p) : u < 1.7 ? EV(G).h + .19 + sin(u * 31) * .012 : lerp(EV(G).h + .19, ev, yum((u - 1.7) / .7)); q.y = -(1 - p) * .75 - sin(p * Math.PI) * .16; q.rot = (1 - p) * -.8; q.arm = u < 1.7 ? .7 + sin(u * 26) * .45 : .5; q.step = u < .62 ? .9 : u > 1.7 && u < 2.4 ? sin(u * 10) : 0; }
    else if (act === "goster") { q.arm = .78 + sin(u * 4) * .1; q.bow += .07; q.x += (kim === "h" ? 1 : -1) * .03 * yum(u * 2); }
    else if (act === "gul") { q.laugh += sin(T * 17) * .075; q.bow -= .1; q.arm = .45 + sin(T * 9) * .25; q.hop = Math.abs(sin(T * 8.5)) * .012; }
    else if (act === "egil") q.bow += Math.sin(Math.min(1, u / 1.7) * Math.PI) * .42;
    else if (act === "kiz") { q.hop = u < 1.6 ? Math.abs(sin(u * 9)) * .028 : 0; q.arm = .72 + sin(u * 13) * .24; q.bow += .1; }
    else if (act === "zipla") { q.hop = Math.abs(sin(u * 5.2)) * .085 * Math.exp(-u * .8); q.arm = .45 + sin(u * 9) * .35; }
    else if (act === "dus") { const p = k01((u - d * .74) / .34); q.fall = p * p; q.y = p > 0 ? -.03 * p : 0; q.x = lerp(ev, YAT(G), yum(p)); q.step = p >= 1 ? sin(T * 9) * .8 : 0; }
    else if (act === "yerde") { q.fall = 1; q.x = YAT(G); q.y = -.03; q.step = sin(T * 5) * .5; q.arm = .5 + sin(T * 4) * .3; }
    else if (act === "kork") { q.x += (kim === "h" ? -.03 : .03) + sin(T * 46) * .004; q.arm = .95 + sin(T * 20) * .06; q.bow -= .12; }
    else if (act === "titre") { q.x += sin(T * 58) * .006; q.rot = sin(T * 41) * .02; q.arm = .5 + sin(T * 33) * .07; q.hop = has(Math.floor(T * 9)) > .8 ? .02 : 0; }
    else if (act === "ort") { const p = u < 1.1 ? yum(u / .8) : 1 - yum((u - 1.5) / .8); q.x = lerp(ev, EV(G).k - (G.genis ? .2 : .3), p); q.step = (u < .8 || (u > 1.5 && u < 2.3)) ? sin(u * 10) : 0; q.arm = lerp(q.arm, 1.1, p); }
    else if (act === "sendele") { q.x += sin(u * 2.1) * .06; q.rot = sin(u * 3.2) * .09; q.arm = .95 + sin(u * 4) * .1; q.step = sin(u * 8); }
    else if (act === "dov") { const f = (u - .3) / .52, p = f < 0 ? 0 : Math.pow(Math.abs(Math.cos(f * Math.PI)), .7); q.arm = 1.02 - p * .72; q.bow = .04 + p * .1; }
    else if (act === "kurek") { q.arm = .5 + sin(u * 2.6) * .42; q.bow = .06 + sin(u * 2.6 + 1) * .16; }
    else if (act === "vur") { const p = k01((u - d * .68) / .16) * (1 - k01((u - d * .84) / .3)); q.arm = .45 + p * .7 - k01((u - d * .8) / .07) * p * 1.1; q.bow += k01((u - d * .78) / .08) * .25; }
    else if (act === "yaz") { q.arm = .16 + sin(u * 21) * .035 + (sin(u * 2.4) + 1) * .06; q.bow = .17; }
    else if (act === "bagir" || act === "seslen") { q.x += (act === "seslen" ? (["dibek", "rahle"].includes(es.ad) ? .03 : -.1) : -.05) * yum(u * 2); q.arm = .92 + sin(u * 6) * .12; q.bow -= .06; q.hop = u < 1 ? Math.abs(sin(u * 6)) * .04 : 0; }
    else if (act === "selam") { q.bow = sin(Math.min(1, u / 2.4) * Math.PI) * .55; q.arm = .7; q.x = lerp(ev, .58, yum(u)); }
    else if (act === "cik") { const p = yum((u - d * .35) / 2.2); q.x = lerp(ev, -.4, p); q.step = p > 0 && p < 1 ? sin(u * 9) : 0; q.bow = u < d * .35 ? .25 * sin(k01(u / (d * .35)) * Math.PI) : .04; q.arm = .7 + sin(u * 5) * .3; }
    else if (act === "uc") { q.arm = 1; q.laugh += sin(T * 15) * .06; }
  } else {   // dinleyen: bakar, irkilir, başını sallar
    if (act === "atla" && u > .55) { const e = Math.max(0, 1 - (u - .55) / 1.5); q.rot = -.22 * e + (u < 1.7 ? sin(u * 29) * .03 : 0); q.x -= .05 * e; q.arm = .4 + e * .6; } else if (act === "kiz") { q.bow -= .09; q.x += (kim === "h" ? -.015 : .015); } else if (act === "gul" && kim === "h") q.laugh = sin(u * 8) * .05; else if (act === "dus" && u > d * .74) { q.arm = .7; q.bow += .16; } else if (act === "yerde") { q.bow += .22; q.arm = .5; } else if (act === "cik") { q.arm = .75 + sin(u * 7) * .3; }
    if (kim === "h" && O.i >= 1 && l[2] === "selam") q.x = -.4;
  }
  // eşyaya bağlı yerler
  if (es.ad === "duvak" && kim === "k" && (H === "ort" || H === "kacti" || (H === "git" && th < .5))) { q.duvak = H === "git" ? 1 - th / .5 : H === "kacti" ? 1 : k01((th - .7) / .35); q.step = q.step || (me && !O.sus && act !== "dus" ? sin(u * 7) * .4 : 0); }
  if (es.ad === "saz" && kim === "h" && H && H !== "git") { q.saz = l[4] && me && !O.sus ? 2 : 1; if (l[4] && me) q.arm = .2 + Math.abs(sin(u * 7.5)) * .16; }
  if (es.ad === "salincak" && kim === "k") { if (H === "bin" || H === "hizli") q.salin = H === "bin" ? k01(th / .6) : 1; if (H === "kop") { const p = k01(th / .62); q.fall = p; q.x = lerp(.6, YAT(G), p); q.y = p < 1 ? -.36 * (1 - p * p) : -.03; if (act !== "yerde") q.step = sin(T * 11) * (p < 1 ? 1 : .5); } }
  if (es.ad === "kayik" && kim === "k" && H === "gel") q.y -= .085 * yum(th / .5);
  if (es.ad === "kayik" && H && H !== "git") q.kayik = kim === "h" ? (H === "gel" ? k01((th - .8) / .5) : 1) : H === "gel" ? 0 : H === "bin" ? k01((th - .1) / .55) : 1;
  if (az) { q.laugh *= .3; q.hop *= .5; q.rot *= .5; }
  return q;
}
// duruşlar arasında yumuşak geçiş; hızlı titremeler kaybolmaz
const HIZ = { x: 13, y: 22, bow: 11, laugh: 26, hop: 30, fall: 16, arm: 17, rot: 18, step: 20, otur: 9, talk: 34 };
function yumusat(P, q, dt) { if (!P) return { ...q }; for (const k of Object.keys(q)) P[k] = HIZ[k] && Math.abs(q[k] - P[k]) < .7 ? P[k] + (q[k] - P[k]) * Math.min(1, dt * HIZ[k]) : q[k]; for (const k of ["salin", "kayik"]) P[k] = q[k]; return P; }

// ---------- aydınlık perde ve üstündeki tasvirler (ayrı katmanda çizilir, perdenin kumaşına ışık geçirerek biner)
function perdeIci(c, kat, G, O, now, dt, q) {
  const { px, py, pw, ph, s, k } = G, t = now / 1000, az = azHareket(), tt = az ? 0 : sin(t * 7.3) * .02 + sin(t * 12.7) * .014 + sin(t * 3.1) * .016, I = O.isik;
  const sr = O.sars && now - O.sars < 320 && !az ? sin(now / 14) * 2.6 * (1 - (now - O.sars) / 320) : 0;
  c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip(); c.fillStyle = "#2a1408"; c.fillRect(px, py, pw, ph);
  const g = c.createRadialGradient(px + pw * .5, py + ph * .72, ph * .05, px + pw * .5, py + ph * .55, Math.max(pw * .64, ph * .9)); g.addColorStop(0, `rgba(255,250,226,${(.99 + tt) * I})`); g.addColorStop(.4, `rgba(255,232,178,${(.96 + tt) * I})`); g.addColorStop(1, `rgba(206,146,76,${(.9 + tt) * I})`); c.fillStyle = g; c.fillRect(px, py, pw, ph);
  c.strokeStyle = "rgba(150,100,50,.05)"; c.lineWidth = 1; c.beginPath(); for (let x = px; x < px + pw; x += 4) { c.moveTo(x, py); c.lineTo(x, py + ph); } for (let y = py; y < py + ph; y += 4) { c.moveTo(px, y); c.lineTo(px + pw, y); } c.stroke();
  // tasvir katmanı
  const d = kat.getContext("2d"); d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, kat.width, kat.height); d.setTransform(q, 0, 0, q, sr * q, 0);
  yanCiz(d, G, t);
  if (O.faz === "acilis" || (O.i === 0 && now - O.gosterT < 2600)) { const e = O.goster ? (now - O.gosterT) / 1000 : 0; gostermelikCiz(d, G, t, e); }
  const Y = G.yer, dh = durus(O, "h", now, G), dk = durus(O, "k", now, G), H = O.H = yumusat(O.H, dh, dt), K = O.K = yumusat(O.K, dk, dt), E = O.esya, th = (now - E.t0) / 1000, B = {};
  if (O.faz !== "acilis") {
    const kc = { G, O, E, th, t, now, B, H, K, Y, s, k }; esyaCiz(d, kc, "arka");
    const koy = (P, kim) => { let x = P.x * pw, y = Y + P.y * ph, rot = P.rot, ot = P.otur; if (P.salin && B.otur) { const m = yum(P.salin); x = lerp(x, B.otur[0], m); y = lerp(y, B.otur[1], m) - sin(m * Math.PI) * ph * .12; rot = lerp(rot, B.otur[2], m); ot = m; } if (P.kayik && B.kayik) { const m = yum(P.kayik), z = B.kayik[kim]; x = lerp(x, z[0], m); y = lerp(y, z[1], m) - (m < 1 ? sin(m * Math.PI) * ph * .16 : 0); rot += z[2] * m; } return { x, y, Q: { ...P, t, rot, otur: ot, hop: P.hop * ph } }; };
    const kh = koy(H, "h"), kk = koy(K, "k"); B.eh = hacivat(d, kh.x, kh.y, s, kh.Q); if (E.ad !== "salincak" || !kk.Q.otur) esyaCiz(d, kc, "ara"); B.ek = karagoz(d, kk.x, kk.y, s * .94, kk.Q); if (E.ad === "salincak" && kk.Q.otur) esyaCiz(d, kc, "ara"); B.k = kk; B.h = kh; esyaCiz(d, kc, "on");
  }
  c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = .97; c.drawImage(kat, px, py, pw, ph); c.restore();
  // deriye vuran ışık: ortadaki tasvirler parlar
  c.globalCompositeOperation = "soft-light"; const g2 = c.createRadialGradient(px + pw * .5, py + ph * .7, 0, px + pw * .5, py + ph * .6, pw * .55); g2.addColorStop(0, `rgba(255,236,186,${.3 * I})`); g2.addColorStop(1, "rgba(120,50,10,.18)"); c.fillStyle = g2; c.fillRect(px, py, pw, ph); c.globalCompositeOperation = "source-over";
  const g3 = c.createLinearGradient(0, py, 0, py + ph * .1); g3.addColorStop(0, "rgba(40,14,6,.55)"); g3.addColorStop(1, "rgba(40,14,6,0)"); c.fillStyle = g3; c.fillRect(px, py, pw, ph * .1); c.restore();
  // üstten sarkan sırma saçak ve köşe kemerleri
  const f = G.fr; for (const [x, yo] of [[px, 1], [px + pw, -1]]) { c.fillStyle = "#7a1a28"; c.beginPath(); c.moveTo(x, py); c.lineTo(x + yo * pw * .17, py); c.quadraticCurveTo(x + yo * pw * .075, py + ph * .025, x + yo * pw * .055, py + ph * .1); c.quadraticCurveTo(x + yo * pw * .012, py + ph * .12, x, py + ph * .24); c.fill(); c.strokeStyle = "#e0b757"; c.lineWidth = Math.max(1, f * .08); c.stroke(); lale(c, x + yo * pw * .026, py + ph * .07, f * .26, "#e0b757"); }
}

// ---------- önde: şamdanlar, seyirciler, alkış
function onDoku(c, G, O, now, SEY) {
  const { w, h, px, pw, fr, alt, dik } = G, t = now / 1000, az = azHareket(), I = O.isik; let g = c.createRadialGradient(w / 2, alt - G.ph * .4, pw * .2, w / 2, alt - G.ph * .3, pw * .95); g.addColorStop(0, `rgba(255,190,100,${.16 * I})`); g.addColorStop(1, "rgba(255,140,60,0)"); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over";
  for (const yo of [-1, 1]) { const x = w / 2 + yo * (pw / 2 + fr * (dik ? 1.1 : 3.4)), y = alt + (dik ? fr * .1 : h * .05), b = Math.max(13, fr * 1.25); if (x < 8 || x > w - 8) continue; c.fillStyle = "#b8862a"; c.beginPath(); c.moveTo(x - b * .5, y); c.quadraticCurveTo(x - b * .1, y - b * .3, x - b * .1, y - b * 1.4); c.lineTo(x + b * .1, y - b * 1.4); c.quadraticCurveTo(x + b * .1, y - b * .3, x + b * .5, y); c.fill(); c.beginPath(); c.ellipse(x, y - b * 1.4, b * .34, b * .1, 0, 0, TAU); c.fill(); c.fillStyle = "#f3e6c4"; c.fillRect(x - b * .13, y - b * 2.4, b * .26, b); const f = az ? 0 : sin(t * 9 + yo) * .08, a = y - b * 2.45, q = c.createRadialGradient(x, a - b * .3, 0, x, a - b * .3, b * 3.4); q.addColorStop(0, "rgba(255,206,120,.5)"); q.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = q; c.fillRect(x - b * 3.4, a - b * 3.7, b * 6.8, b * 6.8); c.fillStyle = "#ffc24e"; c.beginPath(); c.moveTo(x, a); c.quadraticCurveTo(x - b * .24, a - b * .3, x + b * f, a - b * .85); c.quadraticCurveTo(x + b * .26, a - b * .3, x, a); c.fill(); c.fillStyle = "#fff4cc"; c.beginPath(); c.ellipse(x, a - b * .2, b * .07, b * .17, 0, 0, TAU); c.fill(); }
  // söz okunsun diye yazının arkası biraz kararır
  g = c.createLinearGradient(0, alt, 0, h); g.addColorStop(0, "rgba(8,3,5,0)"); g.addColorStop(.18, "rgba(8,3,5,.62)"); g.addColorStop(dik ? .42 : .6, "rgba(8,3,5,.5)"); g.addColorStop(1, "rgba(8,3,5,.1)"); c.fillStyle = g; c.fillRect(0, alt, w, h - alt);
  for (const z of SEY) {
    const m = az ? 0 : O.gul, dy = -Math.abs(sin(t * (8.5 + has(z.no) * 2) + z.no)) * z.r * .34 * m + sin(t * .9 + z.no * 1.7) * z.r * .04, dn = az ? 0 : sin(t * 7 + z.no * 2.3) * .06 * m + sin(t * .5 + z.no) * .015;
    c.save(); c.translate(z.x, z.y + dy); c.rotate(dn);
    if (O.faz === "son") { const e = yum((now - O.sonT) / 420), v = Math.abs(sin(t * (10 + has(z.no + 2) * 3) + z.no)), ust = has(z.no + 11) > .52; c.lineCap = "round"; c.lineJoin = "round"; for (const yo of [-1, 1]) { c.strokeStyle = z.ren; if (ust) { const ax = yo * z.r * (.2 + v * .5), ay = lerp(z.r * .8, -z.r * 2.75, e); c.lineWidth = z.r * .62; c.beginPath(); c.moveTo(yo * z.r * 1.5, z.r * 1.5); c.lineTo(yo * z.r * 1.72, lerp(z.r * 1.4, -z.r * .7, e)); c.lineTo(ax * 1.5 + yo * z.r * .3, ay + z.r * .75); c.stroke(); c.strokeStyle = "#7a4c32"; c.lineWidth = z.r * .36; c.beginPath(); c.moveTo(ax * 1.45 + yo * z.r * .2, ay + z.r * .6); c.lineTo(ax, ay - z.r * .1); c.stroke(); } else { c.lineWidth = z.r * .6; c.beginPath(); c.moveTo(yo * z.r * 1.5, z.r * 1.35); c.lineTo(yo * z.r * (1.95 + v * .3 * e), z.r * 2.3); c.stroke(); } } }
    c.drawImage(z.im, -z.r * 2.6, -z.r * 2.4, z.r * 5.2, z.r * 6); c.restore();
  }
}
// avlu sahnesinin arkasında duran perde (oyun başlamadan ve bittikten sonra)
export function perdeUzak(c, w, h) {
  const q = Math.min(2, devicePixelRatio || 1), an = w + "x" + h; if (!perdeUzak.im || perdeUzak.an !== an) { const G = olcu(w, h), im = document.createElement("canvas"); im.width = Math.round(w * q); im.height = Math.round(h * q); const x = im.getContext("2d"); x.scale(q, q); zemin(x, G, false); perdeUzak.im = im; perdeUzak.an = an; perdeUzak.G = G; perdeUzak.kat = document.createElement("canvas"); perdeUzak.kat.width = Math.ceil(G.pw * q); perdeUzak.kat.height = Math.ceil(G.ph * q); perdeUzak.sey = seyirci(G, q); }
  const O = { faz: "acilis", isik: .62, gul: 0, goster: 0, t0: 0, esya: {} }, now = performance.now(); c.drawImage(perdeUzak.im, 0, 0, w, h); perdeIci(c, perdeUzak.kat, perdeUzak.G, O, now, .016, q); onDoku(c, perdeUzak.G, O, now, perdeUzak.sey);
}
