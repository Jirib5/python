// Barış terazisi (1.46): isteklerini kefeye koyarsın, elçinin yüzü ne kadar zorladığını sezdirir, üç mum sabrıdır.
// Elçinin sınırı hiçbir yerde sayı olarak yazmaz; savaştaki üstünlük, güç, geçen zaman ve ikna belirler.
import { _t } from "./i18n.js";
import { COUNTRIES, PROV } from "./world.js";
import { monthIdx, atWar, power, warScore, incomeBase, sulhYaz, sulhSehir, fmtN } from "./realm.js";
import { scaledCost, T as huy, PASHA_LOOK } from "./court.js";
import { clamp, esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { konus as soyle, konusuyor, sus } from "./konus.js";
import { drawTalker } from "./talker.js";
import { divanBg } from "./sahne3.js";
import { k01, yumusak, cik, azHareket } from "./canli.js";

const TAU = Math.PI * 2, DOGU = ["saf", "kir", "fas", "ozb"];
const AGIR = { altin: 2, sehir: 5, harac: 4, esir: 1, hediye: -2 }, EN = { altin: 3, sehir: 1, harac: 1, esir: 1, hediye: 3 };
export const sulhTop = S => Object.keys(AGIR).reduce((t, k) => t + AGIR[k] * (S[k] || 0), 0);
// Elçinin gizli sınırı. teklif: barışı onlar istedi
export function sulhSinir(g, c, teklif) {
  const pl = g.player, s = -warScore(g, c, pl), pr = power(g, pl) / Math.max(1, power(g, c)), ay = monthIdx(g) - ((g.c[pl].warStart || {})[c] || 0);
  // ilk altı ay elçi dik durur: savaş açıp hemen barışla altın toplanmasın
  return clamp(Math.round(s + clamp((pr - 1) * 0.8, -2, 2) + Math.min(2, ay / 18) + huy(g, "ikna") / 40 + (teklif ? 2 : 0) - 2 - (ay < 6 && s < 4 ? 4 : 0) + (Math.random() * 2 - 1)), -6, 12);
}
export function sulhKur(g, c, teklif) {
  const C = g.court, m = monthIdx(g), e = C && C.sulh && C.sulh[c];
  const D = e && m - e.ay < 4 ? e : { ay: m, lim: sulhSinir(g, c, teklif), giz: Math.random() * 2 - 1, mum: 3 };   // dört ay içinde aynı elçi aynı sınırla durur
  if (C) (C.sulh || (C.sulh = {}))[c] = D;
  return { c, D, S: {}, kese: scaledCost(g, 8), ver: scaledCost(g, 10), harac: Math.max(10, Math.round(incomeBase(g, c) * 2)), sehir: sulhSehir(g, c) };
}
// yüz: sınıra uzaklık biraz bulanık okunur
export const sulhYuz = K => { const d = sulhTop(K.S) - K.D.lim + K.D.giz; return d <= -3 ? "mutlu" : d <= -0.5 ? "sakin" : d <= 2 ? "supheli" : "ofkeli"; };
const SOZ = { mutlu: _t("Efendim buna sevinir."), sakin: _t("Konuşulabilir."), supheli: _t("Bu ağır olur…"), ofkeli: _t("Bizi soymak mı istiyorsun?") };

const CSS = `
#sl{position:fixed;inset:0;z-index:2147480500;background:#1a0a06;color:#F4E7CC;font-family:"Cormorant Garamond",Georgia,serif;-webkit-user-select:none;user-select:none;touch-action:manipulation;animation:slg .3s}
@keyframes slg{from{opacity:0}}
#sl canvas{position:absolute;inset:0;width:100%;height:100%}
#sl .sl-s{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));max-width:min(46vw,300px);padding:7px 15px;border-radius:14px 14px 4px 14px;background:#f6ecd6;color:#2a1610;font-size:19px;font-weight:600;line-height:1.15}
#sl .sl-b{position:absolute;left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:8px;align-items:stretch;justify-content:center;flex-wrap:wrap}
#sl button{font:inherit;color:#F4E7CC;background:rgba(58,12,20,.95);border:1px solid #b8923a;border-radius:12px;min-height:54px;padding:4px 12px;cursor:pointer;display:flex;align-items:center;gap:7px;font-size:16px;font-weight:600;line-height:1.05;text-align:left}
#sl button i{font-style:normal;font-size:24px}#sl button small{display:block;font-size:14px;font-weight:500;color:#e0c894}
#sl .sl-x{position:absolute;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));min-height:46px;width:46px;justify-content:center;font-size:20px;padding:0}
#sl button.on{background:#6e4a14;border-color:#ffe2a0}
#sl button.m{background:#8c2430;border-color:#E8C27A;font-size:19px;font-weight:700;padding:4px 20px}
#sl button:disabled{opacity:.45;cursor:default}
#sl button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
#sl [hidden]{display:none!important}
@media (orientation:portrait){#sl .sl-b{display:grid;grid-template-columns:1fr 1fr}#sl .sl-b button{min-height:58px}#sl .sl-b .m{justify-content:center}#sl .sl-b .m:nth-child(odd){grid-column:1/-1}}
`;
let cur = null;
export const sulhOn = () => !!cur;
export function sulhKapat() { if (!cur) return; const c = cur; cur = null; sus(); c.kok.remove(); }
// Sonuç: { ok, text } ya da null (masadan kalkıldı)
export function sulhAc(g, c, teklif) {
  sulhKapat(); if (!atWar(g, g.player, c)) return Promise.resolve(null);
  if (!document.getElementById("sl-css")) { const s = document.createElement("style"); s.id = "sl-css"; s.textContent = CSS; document.head.appendChild(s); }
  const K = sulhKur(g, c, teklif), ad = COUNTRIES[c].short, kok = document.createElement("div"); kok.id = "sl"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Barış terazisi"));
  if (K.D.mum <= 0) return Promise.resolve({ ok: false, text: _t`${ad} elçisi kapıyı çarpıp gitti. Birkaç ay bekle.` });
  const D = [["altin", "🪙", _t("Altın iste"), () => fmtN(K.kese * Math.max(1, K.S.altin || 0))], K.sehir && ["sehir", "🏰", PROV[K.sehir].name, () => _t("sınır şehri")], ["harac", "📜", _t("Haraç"), () => _t`yılda ${fmtN(K.harac)}`], ["esir", "⛓", _t("Esirler dönsün"), () => ""], ["hediye", "🎁", _t("Sen altın ver"), () => "−" + fmtN(K.ver * Math.max(1, K.S.hediye || 0))]].filter(Boolean);
  kok.innerHTML = `<canvas></canvas><div class="sl-s" aria-live="polite"></div><div class="sl-b">${D.map(d => `<button type="button" data-k="${d[0]}" aria-pressed="false"><i>${d[1]}</i><span>${esc(d[2])}<small></small></span></button>`).join("")}<button type="button" class="m" data-k="muhur">${_t("Mühürle")}</button></div><button type="button" class="sl-x" data-k="kalk" aria-label="${_t("Masadan kalk")}">✕</button>`;
  document.body.appendChild(kok); sound("page");
  const cv = kok.querySelector("canvas"), soz = kok.querySelector(".sl-s");
  return new Promise(ver => {
    const me = cur = { kok, K }; let kilit = false, mt = 0, st = 0, aci = 0, yuz = "sakin", sozT = performance.now(); const koy = {};
    // elçi sözünü kendi sesiyle söyler; aynı söz üst üste tekrarlanmaz
    const kimdir = DOGU.includes(K.c) ? "elcidogu" : "elci", de = m => { if (soz.textContent === m) return; soz.textContent = m; sozT = performance.now(); soyle(m, kimdir, { duygu: yuz }); };
    const kapan = r => { if (cur !== me) return; sulhKapat(); ver(r); };
    const yaz = s => {
      if (!st) yuz = sulhYuz(K); de(s || (sulhTop(K.S) === 0 && !Object.values(K.S).some(Boolean) ? _t("Efendim sulh diliyor. Şartın nedir?") : SOZ[yuz]));
      for (const d of D) { const b = kok.querySelector(`[data-k="${d[0]}"]`), n = K.S[d[0]] || 0; b.classList.toggle("on", n > 0); b.setAttribute("aria-pressed", n > 0); b.querySelector("small").textContent = d[3]() + (EN[d[0]] > 1 && n ? " ·" + "●".repeat(n) : ""); }
      const h = kok.querySelector('[data-k="hediye"]'), a = kok.querySelector('[data-k="altin"]'); h.disabled = !!K.S.altin || g.c[g.player].gold < K.ver; a.disabled = !!K.S.hediye;
    };
    kok.addEventListener("click", e => {
      const b = e.target.closest("[data-k]"); if (!b || kilit) return; const k = b.dataset.k;
      if (k === "kalk") return kapan(null);
      if (k === "muhur") {
        kilit = true; kok.querySelector(".sl-b").style.visibility = kok.querySelector(".sl-x").style.visibility = "hidden";
        if (sulhTop(K.S) <= K.D.lim) {
          mt = performance.now(); yuz = "mutlu"; st = 1; de(_t("Sulh olsun.")); sound("stone"); setTimeout(() => sfx("zafer"), 350);
          setTimeout(() => { if (cur !== me) return; delete g.court.sulh[c]; kapan({ ok: true, text: sulhYaz(g, c, { altin: (K.S.altin || 0) * K.kese, hediye: (K.S.hediye || 0) * K.ver, harac: K.S.harac ? K.harac : 0, sehir: K.S.sehir ? K.sehir : null, esir: !!K.S.esir }) }); }, azHareket() ? 1200 : 2300);
        } else {
          K.D.mum--; sound("hit"); yuz = "ofkeli"; st = 1; de(K.D.mum > 0 ? _t("Hayır! Bunu imzalayamam.") : _t("Görüşme bitti!"));
          setTimeout(() => { if (cur !== me) return; if (K.D.mum <= 0) return kapan({ ok: false, text: _t`${ad} elçisi masadan kalktı. Savaş sürüyor.` }); st = 0; kilit = false; kok.querySelector(".sl-b").style.visibility = kok.querySelector(".sl-x").style.visibility = ""; yuz = sulhYuz(K); yaz(); }, 1900);
        }
        return;
      }
      K.S[k] = ((K.S[k] || 0) + 1) % (EN[k] + 1); if (k === "hediye" && K.ver * K.S[k] > g.c[g.player].gold) K.S[k] = 0; koy[k] = performance.now(); sound(k === "altin" || k === "hediye" ? "coin" : k === "sehir" ? "stone" : "page"); yaz();
    });
    const dongu = now => {
      if (cur !== me) return; requestAnimationFrame(dongu); const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); }
      const x = cv.getContext("2d"); x.setTransform(q, 0, 0, q, 0, 0); aci += (clamp(sulhTop(K.S) * 0.032, -0.26, 0.3) - aci) * 0.09; ciz(x, w, h, now / 1000, { K, aci, yuz, konus: konusuyor() ? 1 : now - sozT < 1100 ? 0.5 + 0.5 * Math.sin(now / 60) : 0, koy, now, mt });
    };
    requestAnimationFrame(dongu); yaz(); kok.querySelector("button").focus({ preventScroll: true });
  });
}
function ciz(c, w, h, t, o) {
  const dik = h > w, K = o.K; divanBg(c, w, dik ? h * 0.74 : h, t); if (dik) { c.fillStyle = "#1a0a06"; c.fillRect(0, h * 0.74, w, h); } c.fillStyle = "rgba(24,8,4,.34)"; c.fillRect(0, 0, w, h);
  const taban = dik ? h * 0.72 : h - 78, z = dik ? h * 0.72 : h * 0.86; const kim = DOGU.includes(K.c) ? "elcidogu" : "elci"; drawTalker(c, dik ? w * 0.6 : w * 0.78, taban + 30, z, kim, { t, dir: -1, look: PASHA_LOOK(kim), expr: o.yuz, talk: o.konus });
  // masa
  const mx = dik ? w / 2 : w * 0.36, g = c.createLinearGradient(0, taban - 26, 0, h); g.addColorStop(0, "#7a2430"); g.addColorStop(0.12, "#5a1822"); g.addColorStop(1, "#2a0a10"); c.fillStyle = g; c.fillRect(0, taban - 14, w, h); c.fillStyle = "#e3b54a"; c.fillRect(0, taban - 15, w, 3);
  // üç mum: elçinin sabrı
  for (let i = 0; i < 3; i++) { const X = (dik ? w * 0.07 : w * 0.035) + i * Math.min(26, w * 0.05), yan = i < K.D.mum, H = Math.min(46, h * 0.1) * (yan ? 1 : 0.55); c.fillStyle = "#c9973c"; c.fillRect(X - 8, taban - 18, 16, 4); c.fillStyle = "#efe4cc"; c.fillRect(X - 4, taban - 18 - H, 8, H); if (yan) { c.save(); c.globalCompositeOperation = "screen"; const r = c.createRadialGradient(X, taban - H - 26, 0, X, taban - H - 26, 34); r.addColorStop(0, "rgba(255,200,100,.7)"); r.addColorStop(1, "rgba(255,150,40,0)"); c.fillStyle = r; c.fillRect(X - 34, taban - H - 60, 68, 68); c.restore(); c.fillStyle = "#ffd98a"; c.beginPath(); c.ellipse(X + Math.sin(t * 9 + i) * 0.8, taban - H - 26, 3.4, 8 + Math.sin(t * 12 + i * 2), 0, 0, TAU); c.fill(); } else { c.strokeStyle = "rgba(200,200,200,.4)"; c.lineWidth = 1.5; c.beginPath(); for (let q = 0; q < 8; q++) c.lineTo(X + Math.sin(q * 0.9 + t * 2) * 3, taban - H - 20 - q * 4); c.stroke(); } }
  // terazi
  const s = dik ? Math.min(w * 0.42, h * 0.24) : Math.min(h * 0.62, w * 0.3), by = taban - 14, ty = by - s * 0.98, kol = s * 0.72; c.fillStyle = "#c9973c"; c.beginPath(); c.moveTo(mx - s * 0.24, by); c.quadraticCurveTo(mx - s * 0.05, by - s * 0.1, mx - s * 0.03, by - s * 0.2); c.lineTo(mx - s * 0.02, ty); c.lineTo(mx + s * 0.02, ty); c.lineTo(mx + s * 0.03, by - s * 0.2); c.quadraticCurveTo(mx + s * 0.05, by - s * 0.1, mx + s * 0.24, by); c.fill(); c.fillStyle = "#ffe6a8"; c.beginPath(); c.arc(mx, ty, s * 0.045, 0, TAU); c.fill();
  c.save(); c.translate(mx, ty); c.rotate(-o.aci); c.strokeStyle = "#e3b54a"; c.lineWidth = s * 0.035; c.lineCap = "round"; c.beginPath(); c.moveTo(-kol, 0); c.quadraticCurveTo(0, -s * 0.07, kol, 0); c.stroke(); c.restore();
  const uc = q => [mx + q * kol * Math.cos(o.aci), ty - q * kol * Math.sin(o.aci)], R = s * 0.4, ip = s * 0.52;
  const kefe = q => { const [ux, uy] = uc(q), y = uy + ip; c.strokeStyle = "rgba(232,200,120,.85)"; c.lineWidth = 1.5; for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(ux, uy); c.lineTo(ux + k * R * 0.92, y); c.stroke(); } return [ux, y]; };
  const on = (x, y) => { const g = c.createLinearGradient(x - R, 0, x + R, 0); g.addColorStop(0, "#8a5c1c"); g.addColorStop(0.4, "#f0cd74"); g.addColorStop(1, "#8a5c1c"); c.fillStyle = g; c.beginPath(); c.moveTo(x - R, y); c.quadraticCurveTo(x, y + s * 0.24, x + R, y); c.closePath(); c.fill(); c.fillStyle = "#ffe9b4"; c.fillRect(x - R, y - 2, R * 2, 3); };
  // sol kefe: istediklerin
  const [lx, ly] = kefe(-1), L = []; for (let i = 0; i < (K.S.altin || 0); i++) L.push("altin"); for (const k of ["sehir", "harac", "esir"]) if (K.S[k]) L.push(k); L.forEach((k, i) => { const d = k01((o.now - (o.koy[k] || 0)) / 260), n = L.length, X = lx + (i - (n - 1) / 2) * R * 1.5 / Math.max(3, n); esya(c, k, X, ly - (1 - cik(d)) * s * 0.5, s * 0.26, t); }); on(lx, ly);
  // sağ kefe: sulh fermanı ve verdiğin keseler
  const [rx, ry] = kefe(1); esya(c, "ferman", rx, ry, s * 0.3, t); for (let i = 0; i < (K.S.hediye || 0); i++) { const d = k01((o.now - (o.koy.hediye || 0)) / 260); esya(c, "altin", rx + (i - 1) * R * 0.5, ry - (1 - cik(d)) * s * 0.5, s * 0.22, t); } on(rx, ry);
  // mühür
  if (o.mt) { const u = (o.now - o.mt) / 1000, k = yumusak(k01(u / 0.3)), F = Math.min(h * 0.72, w * 0.7), X = w / 2, Y = dik ? h * 0.42 : h * 0.46; c.fillStyle = `rgba(16,4,4,${0.6 * k})`; c.fillRect(0, 0, w, h); c.save(); c.translate(X, Y + (1 - k) * h * 0.4); c.rotate(-0.03); c.globalAlpha = k; c.fillStyle = "#f3e6c6"; c.fillRect(-F * 0.36, -F * 0.46, F * 0.72, F * 0.92); c.strokeStyle = "#c9973c"; c.lineWidth = F * 0.014; c.strokeRect(-F * 0.33, -F * 0.43, F * 0.66, F * 0.86); c.strokeStyle = "#5a3a22"; c.lineWidth = F * 0.008; for (let i = 0; i < 6; i++) { c.beginPath(); for (let q = 0; q <= 24; q++) c.lineTo(-F * 0.25 + q / 24 * F * 0.5, -F * 0.26 + i * F * 0.075 + Math.sin(q * 1.7 + i) * F * 0.012); c.stroke(); }
    const m = k01((u - 0.35) / 0.16); if (m > 0) { const r = F * 0.13 * (2.2 - 1.2 * m); c.globalAlpha = m; c.fillStyle = "#a51d2c"; c.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, v = r * (1 + 0.05 * Math.sin(i * 5)); c.lineTo(Math.cos(a) * v, F * 0.28 + Math.sin(a) * v); } c.fill(); c.strokeStyle = "#ffd9a0"; c.lineWidth = r * 0.08; c.beginPath(); c.arc(0, F * 0.28, r * 0.68, 0, TAU); c.stroke(); c.beginPath(); c.arc(-r * 0.08, F * 0.28, r * 0.34, 0.7, TAU - 0.7); c.stroke(); } c.restore(); }
}
function esya(c, k, x, y, s, t) {
  c.save(); c.translate(x, y);
  if (k === "altin") { c.fillStyle = "#7a4a22"; c.beginPath(); c.moveTo(-s * 0.2, -s * 0.62); c.quadraticCurveTo(-s * 0.62, -s * 0.1, -s * 0.36, 0); c.lineTo(s * 0.36, 0); c.quadraticCurveTo(s * 0.62, -s * 0.1, s * 0.2, -s * 0.62); c.fill(); c.strokeStyle = "#e3b54a"; c.lineWidth = s * 0.08; c.beginPath(); c.moveTo(-s * 0.22, -s * 0.6); c.lineTo(s * 0.22, -s * 0.6); c.stroke(); c.fillStyle = "#ffd76a"; for (const [a, b] of [[-0.12, -0.72], [0.1, -0.74], [0, -0.82]]) { c.beginPath(); c.arc(a * s, b * s, s * 0.11, 0, TAU); c.fill(); } }
  if (k === "sehir") { c.fillStyle = "#cdb98c"; c.fillRect(-s * 0.5, -s * 0.5, s, s * 0.5); for (const q of [-0.5, 0.28]) { c.fillRect(q * s, -s * 0.85, s * 0.22, s * 0.85); c.fillStyle = "#a4452f"; c.beginPath(); c.moveTo(q * s - s * 0.05, -s * 0.85); c.lineTo(q * s + s * 0.11, -s * 1.12); c.lineTo(q * s + s * 0.27, -s * 0.85); c.fill(); c.fillStyle = "#cdb98c"; } c.fillStyle = "#4a2a1a"; c.beginPath(); c.arc(0, -s * 0.18, s * 0.14, Math.PI, 0); c.lineTo(s * 0.14, 0); c.lineTo(-s * 0.14, 0); c.fill(); }
  if (k === "harac" || k === "ferman") { c.rotate(k === "harac" ? -0.12 : 0.08); c.fillStyle = k === "harac" ? "#efe0b8" : "#f8f0dc"; c.fillRect(-s * 0.32, -s * 0.82, s * 0.64, s * 0.8); c.fillStyle = "#c9a878"; c.fillRect(-s * 0.38, -s * 0.9, s * 0.76, s * 0.12); c.fillRect(-s * 0.38, -s * 0.1, s * 0.76, s * 0.12); c.fillStyle = "#6a4a2a"; for (let i = 0; i < 4; i++) c.fillRect(-s * 0.22, -s * (0.68 - i * 0.12), s * 0.44, s * 0.035); c.fillStyle = k === "harac" ? "#e3b54a" : "#2f6a5a"; c.beginPath(); c.arc(s * 0.14, -s * 0.22, s * 0.09, 0, TAU); c.fill(); }
  if (k === "esir") { c.strokeStyle = "#8a9098"; c.lineWidth = s * 0.09; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse((i - 1) * s * 0.26, -s * 0.24 - (i % 2) * s * 0.06, s * 0.18, s * 0.12, i % 2 ? 0.5 : -0.4, 0, TAU); c.stroke(); } }
  c.restore();
}
