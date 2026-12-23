// Göz göze düello (1.66): rakip soldan, tepeden ya da sağdan vurur. Halka daralınca o yöne çek: savuşturursun.
// Tam zamanında olursa ya da iki kez üst üste tutturursan rakip açılır: parlayan çizgiyi parmağınla kes, kritik olur.
import { _t } from "./i18n.js";
import { R } from "./state.js";
import { drawFlat } from "./flat.js";
import { drawTalker } from "./talker.js";
import { sound, sfx } from "./audio.js";
import { bubble, shadeHex, ME } from "./life.js";
import { azHareket, k01, cik, yumusak } from "./canli.js";

const TAU = Math.PI * 2, F = "Cormorant Garamond, Georgia, serif", ara = (a, b, k) => a + (b - a) * k;
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const hat = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
// eğri Osmanlı kılıcı: kabza (bx, by), uç (tx, ty), en w, eğim e
export function kilic(c, bx, by, tx, ty, w, e = 0.1, parla = 0) {
  const L = Math.hypot(tx - bx, ty - by) || 1, a = Math.atan2(ty - by, tx - bx); c.save(); c.translate(bx, by); c.rotate(a);
  const k = L * e, g = c.createLinearGradient(0, -w - k, 0, w); g.addColorStop(0, "#8b97a4"); g.addColorStop(0.45, "#f6fafe"); g.addColorStop(0.62, "#c4ced8"); g.addColorStop(1, "#6b7683");
  if (parla > 0) { c.shadowColor = `rgba(255,236,170,${parla})`; c.shadowBlur = 24; }
  c.fillStyle = g; c.beginPath(); c.moveTo(w * 1.2, -w * 0.5); c.quadraticCurveTo(L * 0.55, -k - w * 0.6, L, 0); c.quadraticCurveTo(L * 0.6, -k + w * 1.1, w * 1.2, w * 0.5); c.closePath(); c.fill(); c.shadowBlur = 0;
  c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = Math.max(1, w * 0.09); c.beginPath(); c.moveTo(w * 1.5, -w * 0.1); c.quadraticCurveTo(L * 0.55, -k + w * 0.1, L * 0.93, -k * 0.16); c.stroke();
  hat(c, "#2a160c", w * 0.72, [[-w * 1.9, 0], [w * 0.9, 0]]); hat(c, "#c9a24a", w * 0.16, [[-w * 1.5, -w * 0.3], [-w * 1.1, w * 0.3]]); hat(c, "#c9a24a", w * 0.16, [[-w * 0.8, -w * 0.3], [-w * 0.4, w * 0.3]]);
  hat(c, "#a87e30", w * 0.52, [[w, -w * 1.25], [w, w * 1.25]]); hat(c, "#f0cf7c", w * 0.2, [[w * 0.92, -w * 1.2], [w * 0.92, w * 1.1]]); oval(c, "#c9a24a", -w * 2.05, 0, w * 0.5, w * 0.5); c.restore();
}
const kalp = (c, x, y, s, dolu) => { c.fillStyle = dolu ? "#e0384c" : "rgba(255,255,255,.18)"; c.beginPath(); c.moveTo(x, y + s * 0.8); c.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.8, y - s * 1.2, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.8, y - s * 1.2, x + s * 1.5, y - s * 0.2, x, y + s * 0.8); c.fill(); };
// gece odası: ay ışığı vuran pencere, taş duvar, devrilen mumun közü (sır duvarı baskını)
function geceOda(c, w, h) {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1c1626"); g.addColorStop(1, "#2e1a1c"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const T = h * 0.11; for (let j = 0; j < 8; j++) for (let i = -1; i < w / T / 2 + 1; i++) { c.fillStyle = `rgba(160,140,180,${0.04 + ((i * 7 + j * 5) % 5 + 5) % 5 * 0.012})`; c.fillRect((i + (j % 2) * 0.5) * T * 2 + 1, j * T + 1, T * 2 - 2, T - 2); }
  for (const x of [0.17, 0.83]) { const X = w * x, r = Math.min(w * 0.1, h * 0.17), Y = h * 0.34, k = c.createRadialGradient(X, Y, 0, X, Y, r * 4); k.addColorStop(0, "rgba(120,150,230,.5)"); k.addColorStop(1, "rgba(120,150,230,0)"); c.fillStyle = k; c.fillRect(0, 0, w, h); c.fillStyle = "#4a3a34"; c.beginPath(); c.moveTo(X - r * 1.2, Y + r * 1.7); c.lineTo(X - r * 1.2, Y - r * 0.4); c.quadraticCurveTo(X - r, Y - r * 1.5, X, Y - r * 1.9); c.quadraticCurveTo(X + r, Y - r * 1.5, X + r * 1.2, Y - r * 0.4); c.lineTo(X + r * 1.2, Y + r * 1.7); c.fill(); c.fillStyle = "#6f8fd0"; c.beginPath(); c.moveTo(X - r, Y + r * 1.5); c.lineTo(X - r, Y - r * 0.4); c.quadraticCurveTo(X - r * 0.8, Y - r * 1.3, X, Y - r * 1.65); c.quadraticCurveTo(X + r * 0.8, Y - r * 1.3, X + r, Y - r * 0.4); c.lineTo(X + r, Y + r * 1.5); c.fill(); oval(c, "#f2f4ff", X + r * 0.2, Y - r * 0.6, r * 0.3, r * 0.3); c.strokeStyle = "#241a1e"; c.lineWidth = Math.max(1, r * 0.09); for (const d of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(X + r * d, Y - r * 1.6); c.lineTo(X + r * d, Y + r * 1.5); c.stroke(); } for (const d of [-0.4, 0.5]) { c.beginPath(); c.moveTo(X - r, Y + r * d); c.lineTo(X + r, Y + r * d); c.stroke(); } }
  for (const [a, b] of [[0.3, 0.16], [0.7, 0.2], [0.42, 0.1], [0.62, 0.3]]) hat(c, "#b02a30", Math.max(1, h * 0.005), [[w * a, h * b], [w * 0.5, h * 0.36]]);
  c.fillStyle = "#3a1418"; c.fillRect(0, h * 0.8, w, h * 0.2); for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? "#7a2a2a" : "#9a6a2a"; c.fillRect(i * w / 14, h * 0.8, w / 28, h * 0.03); }
  const k = c.createRadialGradient(w * 0.32, h * 0.95, 0, w * 0.32, h * 0.95, h * 0.6); k.addColorStop(0, "rgba(255,130,50,.6)"); k.addColorStop(1, "rgba(255,130,50,0)"); c.fillStyle = k; c.fillRect(0, 0, w, h);
}
let kok = null;
export const duelloOn = () => !!kok;

const CSS = `#dl{position:fixed;inset:0;z-index:400;background:#0a0508;touch-action:none;user-select:none;-webkit-user-select:none}#dl canvas{position:absolute;inset:0;width:100%;height:100%}
#dl button{position:absolute;top:max(8px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(10,4,8,.6);color:#fff;font-size:18px}#dl button:focus-visible{outline:2px solid #ffe2a0}
#dl p{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;

export function swordDuel(_cv, { skill = 10, courage = 10, endurance = 10, m = 720, look, foeHp = 8, lives = 3, rakip = "bali", ad, oda = false, laf = {}, rakipLook } = {}) {
  return new Promise(resolve => {
    R.hold = true; const az = azHareket(), el = kok = document.createElement("div"); el.id = "dl"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", _t("Kılıç düellosu"));
    el.innerHTML = `<style>${CSS}</style><canvas></canvas><p role="status"></p><button type="button" aria-label="${_t("Düellodan çekil")}">✕</button>`; document.body.appendChild(el);
    const cv = el.querySelector("canvas"), c = cv.getContext("2d"), okur = el.querySelector("p");
    const st = { foe: foeHp, me: lives, round: 0, crits: 0, parries: 0, hits: 0 };
    // özellikler hissedilir: kuvvet hamleyi yavaşlatır, dayanıklılık payı genişletir, cesaret açığı uzun tutar
    const TAM = 95 + Math.min(70, courage * 0.8), PAY = 230 + Math.min(130, endurance * 1.5), HIZ = Math.min(320, skill * 4.5), ACIK = 1500 + Math.min(900, courage * 11);
    let W = 1, H = 1, arka = null, raf = 0, bitti = false, faz = "gir", t0 = performance.now(), son = t0, now = t0, yon = 1, hile = -1, sure = 1400, seri = 0, blok = null, sars = 0, kan = 0, ak = 0, kiv = [], yazi = null, iz = [], nok = null, gec = 0, cift = false, yuz = "ofkeli", yuzT = 0, geri = 0, bas = null, kapT = 0, atis = null;   // atis: rakibin attığı laf, başının yanında yazar
    const olcu = () => { const d = Math.min(2, window.devicePixelRatio || 1); W = el.clientWidth || innerWidth; H = el.clientHeight || innerHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
      arka = document.createElement("canvas"); arka.width = Math.max(2, W / 2.6); arka.height = Math.max(2, H / 2.6); const a = arka.getContext("2d"); if (oda) return geceOda(a, arka.width, arka.height); a.save(); try { drawFlat(a, arka.width, arka.height, m, "talim", { quiet: true, noTalk: true, zoom: 1.5, fx: 0.35, fy: 0.62 }); } finally { a.restore(); } };
    olcu(); window.addEventListener("resize", olcu);
    const say = (t, r = "#ffe9b0", b = 1) => { yazi = { t, r, b, at: now }; okur.textContent = t; };
    const gecis = f => { faz = f; t0 = now; };
    const S_ = () => Math.min(H * 1.26, W * 1.25), CX = () => W * 0.5, BY = () => W > H ? H * 1.17 : H * 0.5 + S_() * 0.56;
    const HEDEF = i => W > H ? [[0.25, 0.52], [0.5, 0.24], [0.75, 0.52]][i] : [[0.17, 0.52], [0.5, 0.25], [0.83, 0.52]][i];
    const kivilcim = (x, y, n, L, g = 900) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 140 + Math.random() * 520; kiv.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g, o: 1, r: 1.5 + Math.random() * 3, k: L[i % L.length] }); } };
    function hamle(kisa) {
      st.round++; const n = st.round; yon = (yon + 1 + Math.floor(Math.random() * 2)) % 3; hile = n > 3 && !kisa && Math.random() < 0.32 ? (yon + 1 + Math.floor(Math.random() * 2)) % 3 : -1;
      sure = (kisa ? 640 : Math.max(760, 1420 - n * 55)) + HIZ * (kisa ? 0.4 : 1); cift = n > 4 && !kisa && Math.random() < 0.3; blok = null; if (laf[n]) { atis = { t: laf[n], at: now }; okur.textContent = laf[n]; } yuz = hile >= 0 ? "supheli" : "ofkeli"; yuzT = now; gecis("kalk"); sound("yel");
    }
    function acil(bit) {   // rakip açıldı: kesilecek çizgi
      const s = S_(), X = CX(), Y = BY() - s * 0.32, q = Math.random() < 0.5 ? 1 : -1, g = Math.min(s * 0.3, W * 0.36);
      nok = bit ? [[X - g * q, Y - s * 0.16], [X + g * q, Y - s * 0.02], [X - g * 0.8 * q, Y + s * 0.13]] : [[X - g * q, Y - s * (0.02 + Math.random() * 0.14)], [X + g * q, Y + s * (0.02 + Math.random() * 0.1)]];
      nok = nok.map(([x, y]) => [x, Math.min(H - 46, y)]); nok.bit = bit; nok.i = 0; iz = []; bas = null; yuz = "saskin"; yuzT = now; gecis("acik"); say(bit ? _t("Bitirici hamle!") : _t("Açık verdi! Çizgiyi kes!"), "#ffd76a"); sound("chime");
    }
    function savun(y) {
      if (faz !== "kalk" || blok) return; blok = { y, at: now }; const kal = sure - (now - t0), d = Math.abs(kal);
      if (y !== yon || kal > PAY) { blok.kotu = true; if (kal > PAY && y === yon) say(_t("Erken!"), "#ffb08a", 0.7); return; }   // vuruş yine de iner
      const tam = d <= TAM; st.parries++; seri++; const [hx, hy] = HEDEF(yon); kivilcim(hx * W, hy * H, tam ? 46 : 24, tam ? ["#fff6c8", "#ffd25a", "#ffffff"] : ["#ffffff", "#cfd8e4", "#ffd98a"]); sars = az ? 0 : tam ? 9 : 5; ak = az ? 0.15 : tam ? 0.55 : 0.2; sound("clang"); geri = tam ? 1 : 0.55;
      if (tam) { st.crits++; say(_t("Kusursuz!"), "#ffe27a", 1.15); sfx("altin"); } else say(_t("Savuşturdun"), "#e4ecf6", 0.8);
      blok.tam = tam; gecis("carp");
    }
    function vuruldu() {
      st.me--; st.hits++; seri = 0; kan = 1; sars = az ? 0 : 16; geri = 0; sound("hit"); say(st.me > 0 ? _t("Darbe aldın") : _t("Yenildin"), "#ff8a78", 1.1); yuz = "gururlu"; yuzT = now;
      if (st.me === 1) sound("kalp"); gecis(st.me > 0 ? "yara" : "son"); if (st.me <= 0) { yuz = "sogukkanli"; sfx("bozgun"); }
    }
    function kes(tam) {
      const bit = nok.bit; if (tam) st.crits++; st.foe = Math.max(0, st.foe - (tam ? 2 : 1)); const o = nok[nok.length >> 1]; kivilcim(o[0], o[1], tam ? 60 : 26, ["#fff2b8", "#ffcf5a", "#ff9a3a"]); geri = 1.5; ak = tam && !az ? 0.8 : 0.25; sars = az ? 0 : tam ? 14 : 7; sound("clang"); sound("hit"); yuz = "endiseli"; yuzT = now; gec = now;
      if (st.foe <= 0) { say(bit ? _t("Rakibin yere serildi!") : _t("Kazandın!"), "#ffe27a", 1.2); yuz = "uzgun"; gecis("son"); sfx("zafer"); }
      else { say(tam ? _t("Kritik vuruş!") : _t("Vurdun!"), "#ffe27a", tam ? 1.25 : 0.95); gecis("kesik"); }
    }
    function adim() {
      const d = now - t0;
      if (faz === "gir" && d > 1500) hamle();
      else if (faz === "kalk") { if (hile >= 0 && d > sure * 0.46) { yon = hile; hile = -1; t0 += Math.min(260, sure * 0.2); yuz = "ofkeli"; yuzT = now; sound("yel"); if (blok && blok.kotu) blok = null; } if (d > sure + PAY * 0.45) vuruldu(); }
      else if (faz === "carp" && d > (blok && blok.tam ? 520 : 420)) { if ((blok && blok.tam) || seri % 2 === 0) acil(st.foe <= 2); else if (cift) hamle(true); else gecis("dur"); }
      else if (faz === "acik" && d > ACIK) { say(_t("Fırsat kaçtı"), "#d8c8c0", 0.8); yuz = "sogukkanli"; yuzT = now; nok = null; gecis("dur"); }
      else if (faz === "kesik" && d > 760) { nok = null; gecis("dur"); }
      else if (faz === "yara" && d > 820) gecis("dur");
      else if (faz === "dur" && d > 360) hamle();
      else if (faz === "son" && d > 2300) son_();
    }
    // ---- çizim
    function rakipCiz() {
      const s = S_(), d = now - t0, t = now / 1000, kay = Math.sin(t * 1.3) * s * 0.012, sonu = faz === "son" && st.foe <= 0 ? yumusak(k01(d / 900)) : 0, X = CX() + kay, g = geri * Math.max(0, 1 - (now - Math.max(gec, t0)) / 500), Y = BY() + sonu * s * 0.3 + g * s * 0.02, b = 1 - g * 0.05 + (faz === "kalk" ? 0.06 * k01(d / sure) : 0) + (faz === "yara" ? 0.12 * (1 - k01(d / 400)) : 0);
      c.save(); c.translate(X, Y); c.scale(b, b); if (g) c.rotate(g * 0.05 * (yon - 1 || 1)); if (sonu) c.rotate(sonu * 0.1);
      // etek ve kuşak: dik ekranda gövde havada kalmasın
      const alt = (H - Y) / b + s * 0.2; if (alt > 0) { const et = c.createLinearGradient(-s * 0.3, 0, s * 0.3, 0); const [k0, k1] = rakipLook ? ["#0c0a12", rakipLook.robe] : ["#4a2614", "#74422a"]; et.addColorStop(0, k0); et.addColorStop(0.5, k1); et.addColorStop(1, k0); c.fillStyle = et; c.beginPath(); c.moveTo(-s * 0.255, -s * 0.05); c.lineTo(s * 0.255, -s * 0.05); c.lineTo(s * 0.255 + alt * 0.22, alt); c.lineTo(-s * 0.255 - alt * 0.22, alt); c.closePath(); c.fill(); for (const q of [-0.6, -0.25, 0.25, 0.6]) hat(c, "rgba(30,12,6,.4)", s * 0.007, [[q * s * 0.25, s * 0.03], [q * (s * 0.25 + alt * 0.2), alt]]); }
      drawTalker(c, 0, 0, s, rakip, { look: rakipLook, expr: yuz, exprT: (now - yuzT) / 1000, t, seed: 2, talk: atis && now - atis.at < 1500 ? 1 : 0, dir: 1 });
      if (alt > 0) { c.fillStyle = "#7a1f2b"; c.fillRect(-s * 0.262, -s * 0.045, s * 0.524, s * 0.06); c.fillStyle = "#c9a24a"; c.fillRect(-s * 0.262, -s * 0.045, s * 0.524, s * 0.007); c.fillRect(-s * 0.262, s * 0.008, s * 0.524, s * 0.007); c.fillRect(-s * 0.04, -s * 0.05, s * 0.08, s * 0.07); }
      // kılıç kolu: dinlenme, kalkış, iniş
      const L = [[-0.33, -0.5, -0.56, -0.98], [0.1, -0.86, -0.02, -1.36], [0.33, -0.5, 0.56, -0.98]], IN = [[-0.2, -0.3, -0.42, 0.02], [0.02, -0.42, -0.06, 0.06], [0.2, -0.3, 0.42, 0.02]], D = [0.27, -0.16, 0.02, -0.66];
      let P = D; const y = faz === "kalk" && hile >= 0 ? yon : yon, kk = yumusak(k01(d / (sure * 0.42)));
      if (faz === "kalk") { const v = k01((d - sure * 0.8) / (sure * 0.2)), q = v * v; P = D.map((a, i) => ara(ara(a, L[y][i], kk), IN[y][i], q)); }
      else if (faz === "carp") { const v = yumusak(k01(d / 420)); P = IN[y].map((a, i) => ara(a, L[y][i] * 1.05, v)); }
      else if (faz === "acik" || faz === "kesik") P = [0.42, -0.26, 0.74, -0.04].map((a, i) => a + Math.sin(t * 7 + i) * 0.006);
      else if (faz === "yara") { const v = yumusak(k01(d / 700)); P = IN[y].map((a, i) => ara(a, D[i], v)); }
      if (!sonu) {
        const [hx, hy, ux, uy] = P.map(a => a * s), om = hx < 0 && faz !== "dur" ? -1 : 1, ox = om * s * 0.2, oy = -s * 0.36, ex = (ox + hx) / 2 + om * s * 0.075, ey = (oy + hy) / 2 + s * 0.07;
        hat(c, rakipLook ? "#0c0a12" : "#3a1c10", s * 0.098, [[ox, oy], [ex, ey], [hx, hy]]); hat(c, rakipLook ? rakipLook.robe : "#6a3a22", s * 0.086, [[ox, oy], [ex, ey], [hx, hy]]); hat(c, "#9aa0a8", s * 0.074, [[ara(ex, hx, 0.35), ara(ey, hy, 0.35)], [ara(ex, hx, 0.85), ara(ey, hy, 0.85)]]); hat(c, "#c9a24a", s * 0.01, [[ara(ex, hx, 0.35) - s * 0.03, ara(ey, hy, 0.35)], [ara(ex, hx, 0.35) + s * 0.03, ara(ey, hy, 0.35)]]);
        kilic(c, hx, hy, ux, uy, s * 0.026, 0.11 * (ux < hx ? 1 : -1), faz === "kalk" ? 0.7 * kk : 0); oval(c, "#c98e68", hx, hy, s * 0.036, s * 0.032); hat(c, "#8a5a3c", s * 0.005, [[hx - s * 0.02, hy - s * 0.01], [hx + s * 0.02, hy - s * 0.012]]);
      } else { c.save(); c.globalAlpha = k01(1.6 - sonu); kilic(c, s * 0.34, -s * 0.3 + sonu * s * 0.25, s * 0.62, -s * 0.34 + sonu * s * 0.35, s * 0.026, 0.1); c.restore(); }
      c.restore();
    }
    const BL = [[0.8, 1.1, 0.64, 0.5], [0.38, 1.08, 0.2, 0.2], [0.88, 0.56, 0.2, 0.22], [0.64, 1.08, 0.81, 0.2]]; let pk = BL[0].slice();
    function benCiz(dt) {
      let h = BL[0]; if (blok && (faz === "kalk" || faz === "carp") && now - blok.at < 520) h = BL[blok.y + 1]; else if (faz === "acik" && bas) h = [0.7, 1.12, bas.x / W, bas.y / H]; else if (faz === "son" && st.foe <= 0) h = [0.74, 1.08, 0.55, 0.6]; else if (faz === "yara" || (faz === "son" && st.me <= 0)) h = [0.92, 1.2, 0.9, 0.78];
      const k = 1 - Math.pow(0.000001, dt * (faz === "acik" ? 2.4 : 1.5)); pk = pk.map((a, i) => ara(a, h[i], k)); const sal = Math.sin(now / 520) * 0.008, u = Math.min(W, H), [bx, by, tx, ty] = [pk[0] * W, (pk[1] + sal) * H, pk[2] * W, (pk[3] + sal) * H], L = Math.hypot(tx - bx, ty - by) || 1;
      const r = ME.yaka === "kol" ? ME.yen : ME.robe, kx = bx - (tx - bx) / L * u * 0.07, ky = by - (ty - by) / L * u * 0.07; hat(c, "rgba(10,6,4,.55)", u * 0.2, [[W * 0.98, H * 1.25], [kx, ky]]); hat(c, r, u * 0.175, [[W * 0.98, H * 1.25], [kx, ky]]); hat(c, ME.trim, u * 0.035, [[kx - u * 0.05, ky + u * 0.045], [kx + u * 0.07, ky - u * 0.02]]);
      kilic(c, bx, by, tx, ty, u * 0.038, 0.09 * (tx < bx ? 1 : -1), blok && blok.tam ? 0.9 : 0.15); oval(c, ME.skin, bx, by, u * 0.06, u * 0.05, 0.3); for (let i = 0; i < 4; i++) hat(c, shadeHex(ME.skin, 0.74), u * 0.006, [[bx - u * 0.035 + i * u * 0.02, by - u * 0.035], [bx - u * 0.04 + i * u * 0.02, by + u * 0.02]]);
    }
    function isaret() {
      const d = now - t0, u = Math.min(W, H);
      if (faz === "kalk") {
        const [hx, hy] = HEDEF(yon), x = hx * W, y = hy * H, kal = sure - d, k = k01(kal / sure), r = u * 0.09, yak = Math.abs(kal) < PAY, tam = Math.abs(kal) < TAM;
        const g = c.createRadialGradient(x, y, 4, x, y, u * 0.42); g.addColorStop(0, `rgba(255,60,40,${0.34 * (1 - k)})`); g.addColorStop(1, "rgba(255,40,30,0)"); c.fillStyle = g; c.fillRect(x - u, y - u, u * 2, u * 2);
        if (!blok) { c.lineWidth = 5; c.strokeStyle = tam ? "#fff6c0" : yak ? "#ffcf5a" : "rgba(255,120,90,.95)"; c.beginPath(); c.arc(x, y, r + k * u * 0.26, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
          const a = [Math.PI, -Math.PI / 2, 0][yon], z = Math.sin(now / 110) * u * 0.012; c.save(); c.translate(x, y); c.rotate(a); c.translate(z, 0); c.fillStyle = yak ? "#fff2b8" : "#fff"; c.beginPath(); c.moveTo(r * 0.62, 0); c.lineTo(-r * 0.05, -r * 0.5); c.lineTo(-r * 0.05, -r * 0.2); c.lineTo(-r * 0.6, -r * 0.2); c.lineTo(-r * 0.6, r * 0.2); c.lineTo(-r * 0.05, r * 0.2); c.lineTo(-r * 0.05, r * 0.5); c.closePath(); c.fill(); c.restore(); }
      }
      if (faz === "acik" && nok) {
        const k = k01(d / 260), q = (now / 620) % 1, L = nok; c.save(); c.globalAlpha = k; c.shadowColor = "#ffb83a"; c.shadowBlur = 26; hat(c, "rgba(255,214,110,.5)", 16, L); hat(c, "#fff4c4", 5, L); c.shadowBlur = 0;
        const n = L.length - 1, f = q * n, i = Math.min(n - 1, f | 0), px = ara(L[i][0], L[i + 1][0], f - i), py = ara(L[i][1], L[i + 1][1], f - i); oval(c, "#fff", px, py, 11, 11); oval(c, "rgba(255,230,150,.4)", px, py, 24, 24);
        L.forEach(([x, y], j) => { oval(c, j < L.i ? "#8ae08a" : "#ffcf5a", x, y, 13, 13); c.lineWidth = 3; c.strokeStyle = "#fff"; c.beginPath(); c.arc(x, y, 13 + (j === L.i ? 8 + Math.sin(now / 90) * 4 : 0), 0, TAU); c.stroke(); }); c.restore();
        const w = Math.min(W * 0.4, 280), v = 1 - k01(d / ACIK); c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(W / 2 - w / 2, H - 16, w, 6); c.fillStyle = v < 0.3 ? "#ff7a5a" : "#ffd76a"; c.fillRect(W / 2 - w / 2, H - 16, w * v, 6);
      }
      if (iz.length > 1) { c.save(); c.lineCap = "round"; for (let i = 1; i < iz.length; i++) { const o = k01(1 - (now - iz[i][2]) / 320); if (!o) continue; c.strokeStyle = `rgba(255,250,226,${o})`; c.lineWidth = 3 + 12 * o * i / iz.length; c.beginPath(); c.moveTo(iz[i - 1][0], iz[i - 1][1]); c.lineTo(iz[i][0], iz[i][1]); c.stroke(); } c.restore(); }
    }
    function ust() {
      if (atis && now - atis.at < 2800 && faz !== "son") { const p = Math.max(14, Math.min(19, Math.min(W, H) * 0.045)), yan = W > H; c.font = `italic 500 ${p}px Spectral, Georgia, serif`; const e = c.measureText(atis.t).width / 2 + p * 0.55; bubble(c, yan ? CX() + S_() * 0.19 + e : W / 2, yan ? BY() - S_() * 0.72 : Math.max(17, Math.min(24, W * 0.052)) * 2.1 + p * 2.8, atis.t, k01((2800 - now + atis.at) / 300), p); }
      const f = Math.max(17, Math.min(24, Math.min(W, H) * 0.052)); c.fillStyle = "rgba(6,2,4,.55)"; c.fillRect(0, 0, W, f * 2.1); c.textBaseline = "middle"; const sol = Math.max(14, W * 0.02);
      for (let i = 0; i < lives; i++) kalp(c, sol + f * 0.6 + i * f * 1.35, f * 1.05, f * 0.44 * (st.me === 1 && i === 0 ? 1 + Math.sin(now / 130) * 0.16 : 1), i < st.me);
      const sag = W - 66, bw = Math.min(W * 0.24, 190); c.font = `600 ${f}px ${F}`; c.textAlign = "right"; c.fillStyle = "#f4e8cc"; const isim = ad || _t("Zırhlı sipahi"), en = c.measureText(isim).width, bos = sag - bw - 18 - sol - lives * f * 1.35; if (en > bos) c.font = `600 ${f * bos / en}px ${F}`; c.fillText(isim, sag - bw - 10, f * 1.05); for (let i = 0; i < foeHp; i++) { c.fillStyle = i < st.foe ? "#d8483c" : "rgba(255,255,255,.16)"; c.fillRect(sag - bw + i * bw / foeHp, f * 0.72, bw / foeHp - 3, f * 0.66); }
      const g = faz === "gir" ? { t: now - t0 < 800 ? _t("Hazır ol!") : _t("Okun gösterdiği yöne çek!"), r: "#ffe9b0", b: 1, at: t0 } : yazi; if (g) { const d = (now - g.at) / 1000, o = faz === "son" || faz === "gir" ? 1 : k01((faz === "acik" ? 9 : 1.05) - d) ; if (o > 0) { const q = az ? 1 : ara(1.5, 1, cik(k01(d / 0.18))), z = Math.min(W * 0.092, H * 0.125) * g.b; c.save(); c.globalAlpha = Math.min(1, o * 3); c.translate(W / 2, faz === "acik" || (faz === "son" && st.foe <= 0) ? f * 3.9 : H * (W > H ? 0.85 : 0.8)); c.scale(q, q); c.font = `700 ${z}px ${F}`; c.textAlign = "center"; const w = c.measureText(g.t).width; if (w > W * 0.94) c.scale(W * 0.94 / w, W * 0.94 / w); c.lineWidth = z * 0.16; c.lineJoin = "round"; c.strokeStyle = "rgba(20,4,8,.85)"; c.strokeText(g.t, 0, 0); c.fillStyle = g.r; c.fillText(g.t, 0, 0); c.restore(); } }
    }
    function kare(z) {
      if (bitti) return; const dt = Math.min(0.05, (z - son) / 1000); now += Math.min(120, Math.max(0, z - son)); son = z; adim(); if (bitti) return;
      c.save(); if (sars > 0.3) { c.translate((Math.random() - 0.5) * sars, (Math.random() - 0.5) * sars); sars *= Math.pow(0.002, dt); }
      const zum = faz === "acik" && !az ? 1 + 0.06 * yumusak(k01((now - t0) / 260)) : 1; c.translate(W / 2, H / 2); c.scale(zum, zum); c.translate(-W / 2, -H / 2);
      c.imageSmoothingEnabled = true; c.drawImage(arka, -12, -12, W + 24, H + 24); const kr = faz === "acik" ? 0.62 : faz === "kalk" ? 0.3 : 0.24; c.fillStyle = `rgba(16,6,14,${kr})`; c.fillRect(-20, -20, W + 40, H + 40);
      { const g = c.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.25, W / 2, H * 0.5, Math.max(W, H) * 0.68); g.addColorStop(0, "rgba(255,190,110,.10)"); g.addColorStop(1, "rgba(20,4,14,.62)"); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40); }
      rakipCiz(); c.restore();
      if (faz === "acik" || (faz === "carp" && blok && blok.tam)) { const g = c.createRadialGradient(W / 2, H * 0.5, H * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.7); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(10,2,10,.75)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }
      benCiz(dt); isaret();
      for (const k of kiv) { k.vy += k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.o -= dt * 1.7; if (k.o <= 0) continue; c.globalAlpha = k.o; hat(c, k.k, k.r, [[k.x, k.y], [k.x - k.vx * 0.022, k.y - k.vy * 0.022]]); } c.globalAlpha = 1; kiv = kiv.filter(k => k.o > 0);
      if (ak > 0.02) { c.fillStyle = `rgba(255,246,214,${ak})`; c.fillRect(0, 0, W, H); ak *= Math.pow(0.0004, dt); }
      const r = Math.max(kan, st.me === 1 && faz !== "son" ? 0.3 + 0.1 * Math.sin(now / 200) : 0); if (r > 0.02) { const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.62); g.addColorStop(0, "rgba(160,10,20,0)"); g.addColorStop(1, `rgba(170,10,20,${0.85 * r})`); c.fillStyle = g; c.fillRect(0, 0, W, H); kan *= Math.pow(0.12, dt); }
      if (faz === "son" && st.me <= 0) { c.fillStyle = `rgba(6,0,4,${0.7 * k01((now - t0) / 1500)})`; c.fillRect(0, 0, W, H); }
      ust(); raf = requestAnimationFrame(kare);
    }
    // ---- dokunuş
    const yer = e => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const cizBak = () => { if (faz !== "acik" || !nok || !bas) return; const n = nok[nok.i], ye = Math.max(38, Math.min(W, H) * 0.12); for (let j = Math.max(1, bas.n); j <= iz.length; j++) { const a = iz[j - 1], o = iz[Math.max(0, j - 2)], p = nok[nok.i]; if (!p) break; const L = Math.hypot(a[0] - o[0], a[1] - o[1]) || 1, q = k01(((p[0] - o[0]) * (a[0] - o[0]) + (p[1] - o[1]) * (a[1] - o[1])) / (L * L)); if (Math.hypot(o[0] + (a[0] - o[0]) * q - p[0], o[1] + (a[1] - o[1]) * q - p[1]) < ye) { nok.i++; sound("tik"); } } bas.n = iz.length; if (n && nok.i >= nok.length) kes(true); };
    const down = e => { if (e.target.closest("button")) return; e.preventDefault(); const [x, y] = yer(e); bas = { x0: x, y0: y, x, y, id: e.pointerId, n: 0 }; iz = [[x, y, now]]; try { el.setPointerCapture(e.pointerId); } catch (_) { /* eski tarayıcı */ } };
    const move = e => { if (!bas || e.pointerId !== bas.id) return; const [x, y] = yer(e); bas.x = x; bas.y = y; iz.push([x, y, now]); if (iz.length > 40) { iz.shift(); bas.n = Math.max(0, bas.n - 1); }
      const dx = x - bas.x0, dy = y - bas.y0; if (faz === "kalk") { if (!bas.v && Math.hypot(dx, dy) > 24) { bas.v = true; savun(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 0 : 2) : dy < 0 ? 1 : x < W * 0.4 ? 0 : x > W * 0.6 ? 2 : 1); } } else cizBak(); };
    const up = e => { if (!bas || e.pointerId !== bas.id) return; const b = bas, uz = Math.hypot(b.x - b.x0, b.y - b.y0); bas = null; if (faz === "kalk" && !b.v && uz < 24) savun(b.x0 < W * 0.36 ? 0 : b.x0 > W * 0.64 ? 2 : 1); else if (faz === "acik" && nok && uz > 70) { if (nok.i > 0) kes(false); } if (faz === "acik" && nok) nok.i = 0; };
    const key = e => { const y = { ArrowLeft: 0, a: 0, ArrowUp: 1, w: 1, ArrowRight: 2, d: 2 }[e.key]; if (y == null && ![" ", "Enter", "Escape"].includes(e.key)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.key === "Escape") return cekil(); if (faz === "acik") return kes(true); if (y != null) savun(y); };
    const cekil = () => { if (faz === "son") return; st.me = 0; son_(); };
    function son_() { if (bitti) return; bitti = true; clearTimeout(kapT); cancelAnimationFrame(raf); window.removeEventListener("keydown", key, true); window.removeEventListener("resize", olcu); el.remove(); kok = null; R.hold = false; resolve({ won: st.foe <= 0, ...st }); }
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up); el.querySelector("button").addEventListener("click", cekil); window.addEventListener("keydown", key, true);
    window.__dl = { get d() { return { faz, yon, hile, kal: sure - (now - t0), nok, st, W, H }; }, savun, kes }; sound("davul"); raf = requestAnimationFrame(z => { son = z; kare(z); });
  });
}
