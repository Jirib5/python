// Fasıl kapanışı (2.23): üç yılda bir kitabın bir faslı biter. O yılların üç resmi, onlardan çıkan bir ad, sıradaki tehlikenin sezgisi
//  ve içi rahat ayrılma: "Burada bırak" kaydeder, çıkar. Kayıt: g.court.fas = { n, y }.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik } from "./canli.js";
import { minyatur, agirlik, tur } from "./vakasayfa.js";
import { enAgir, BASKI } from "./rapor.js";
import { oval, ciz, kutu, isik, yildiz } from "./mektepsayfa.js";

const YIL = 3, TAU = Math.PI * 2, ROMA = n => { let s = ""; for (const [v, h] of [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (n >= v) { s += h; n -= v; } return s; };
const AD = {
  fetih: [_t("Sancağın yürüdüğü yıllar"), _t("Yeni kalelerin gölgesi")], savas: [_t("Kılıç yılları"), _t("Davulların susmadığı yıllar")], baris: [_t("Kılıcın kında kaldığı yıllar"), _t("Zeytin dalı")], hukumdar: [_t("Tahtın ağırlığı"), _t("Padişahın sözü")],
  saray: [_t("Kubbelerin altında"), _t("Perdenin ardında")], ekonomi: [_t("Altın ve akçe"), _t("Dolan ve boşalan sandıklar")], buyuk: [_t("Göğün işaretleri"), _t("Kitaplara geçen yıllar")], olay: [_t("Mektuplar ve fısıltılar"), _t("Uzun geceler")],
};
export function fasilHazir(g) {
  const C = g.court; if (!C || !C.sehzade || g.over || C.collapsed) return null; const F = C.fas || (C.fas = { n: 0, y: g.y - 1 }); if (g.y - F.y < YIL) return null;
  const y0 = F.y, y1 = g.y - 1, gor = new Set(), L = g.log.filter(e => e.y >= y0 && e.y <= y1).map((e, i) => [e, (e.yl ? 20 : 0) + agirlik(e) + (e.who && e.who.includes("osm") ? 1.5 : 0) + i * 1e-4]).sort((a, b) => b[1] - a[1]); F.y = g.y; if (L.length < 3) return null;
  const S = [], tk = {}; for (const kati of [1, 0]) for (const [e] of L) { if (S.length > 2) break; const k = tur(e); if (S.includes(e) || (kati && (tk[k] || gor.has(e.t)))) continue; tk[k] = 1; gor.add(e.t); S.push(e); }
  const say = {}; for (const [e, a] of L) { const k = tur(e); say[k] = (say[k] || 0) + (k === "olay" ? 0.35 : a); } const ust = Object.keys(say).sort((a, b) => say[b] - say[a]), bas = ust.find(k => k !== F.k) || ust[0]; F.k = bas; F.n++;
  const teh = enAgir(g); return { n: F.n, y0, y1, S: S.sort((a, b) => a.y - b.y || a.m - b.m), ad: AD[bas][F.n % 2], son: teh ? BASKI[teh][1]() : g.c.osm.wars.length ? _t("Sınırda toplar henüz susmadı.") : _t("Ufuk sakin. Biraz fazla sakin.") };
}
const CSS = `#fsl{position:fixed;inset:0;z-index:99990;background:#1a0709;font-family:"Cormorant Garamond",Georgia,serif;color:#4a1c14;animation:fslg .6s both}#fsl canvas{position:absolute;inset:0;width:100%;height:100%}
#fsl .fsl-u,#fsl .fsl-a{position:absolute;left:50%;transform:translateX(-50%);text-align:center;width:min(84%,640px)}#fsl .fsl-u{top:calc(10.6vmin + env(safe-area-inset-top)*.3)}#fsl .fsl-u small{display:block;line-height:1.1;font-size:17px;font-weight:700;color:#8a4a22}#fsl h2{margin:0;font-size:clamp(25px,8.4vh,40px);line-height:1.05;color:#7a1624}
#fsl .fsl-a{bottom:calc(11.2vmin + env(safe-area-inset-bottom)*.3)}#fsl p{margin:0 0 8px;font-size:19px;font-style:italic;font-weight:600;line-height:1.15}#fsl .fsl-b{display:flex;gap:10px;justify-content:center}
#fsl button{font:700 18px "Cormorant Garamond",Georgia,serif;min-height:46px;padding:4px 22px;border-radius:12px;border:1px solid #a8743a;background:#f6e6bf;color:#5a1c14;cursor:pointer}#fsl button.ana{background:#8c2430;color:#fff0d0;border-color:#e8c27a}#fsl button:focus-visible{outline:3px solid #c8202c;outline-offset:2px}
@keyframes fslg{from{opacity:0}}@media (prefers-reduced-motion:reduce){#fsl{animation:none}}@media (orientation:portrait){#fsl h2{font-size:32px}#fsl button{padding:4px 14px}}`;
let cur = null;
export const fasilOn = () => !!cur;
export function fasilKapat(r) { if (!cur) return; const c = cur; cur = null; c.kok.remove(); removeEventListener("keydown", c.key, true); c.ver(r || null); }
export function fasilAc(F) {
  fasilKapat(); if (!document.getElementById("fsl-css")) { const s = document.createElement("style"); s.id = "fsl-css"; s.textContent = CSS; document.head.appendChild(s); }
  const kok = document.createElement("div"), ust = _t`${ROMA(F.n)}. fasıl`; kok.id = "fsl"; for (const [a, b] of [["role", "dialog"], ["aria-modal", "true"], ["aria-label", ust + ": " + F.ad]]) kok.setAttribute(a, b);
  kok.innerHTML = `<canvas role="img" aria-label="${esc(F.S.map(e => e.y + " " + e.t).join(", "))}"></canvas><div class="fsl-u"><small>${esc(ust)} · ${F.y0}–${F.y1}</small><h2>${esc(F.ad)}</h2></div><div class="fsl-a"><p>${esc(F.son)}</p><div class="fsl-b"><button type="button" data-f="cik">${esc(_t("Burada bırak"))}</button><button type="button" class="ana" data-f="">${esc(_t("Yeni fasıl"))}</button></div></div>`;
  document.body.appendChild(kok); sound("page"); setTimeout(() => cur && cur.kok === kok && sound("gorev"), 900);
  const cv = kok.querySelector("canvas"), t0 = performance.now(), me = cur = { kok, ver: null, key: e => { if (e.key === "Escape" || (e.key === "Enter" && document.activeElement.tagName !== "BUTTON")) { e.preventDefault(); e.stopPropagation(); fasilKapat(); } } };
  addEventListener("keydown", me.key, true); kok.querySelectorAll("button").forEach(b => { b.onclick = () => { sound("click"); fasilKapat(b.dataset.f); }; }); kok.querySelector(".ana").focus({ preventScroll: true });
  const don = now => { if (cur !== me) return; const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); sayfa(c, w, h, azHareket() ? 9 : (now - t0) / 1000, F, kok); requestAnimationFrame(don); };
  requestAnimationFrame(don); return new Promise(r => { me.ver = r; });
}
function sayfa(c, w, h, t, F, kok) {
  const m = Math.min(w, h) * 0.024, g = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) * 0.62); g.addColorStop(0, "#fbf0d2"); g.addColorStop(1, "#dcc088"); c.fillStyle = "#1a0709"; c.fillRect(0, 0, w, h); c.fillStyle = g; c.fillRect(m, m, w - 2 * m, h - 2 * m);
  // tezhip çerçeve: lacivert kuşak, altın çizgi, sıra sıra rumi
  const b = Math.min(w, h) * 0.055; c.strokeStyle = "#1c3468"; c.lineWidth = b; c.strokeRect(m + b * 0.8, m + b * 0.8, w - 2 * m - b * 1.6, h - 2 * m - b * 1.6); c.strokeStyle = "#d8a83a"; c.lineWidth = 2; for (const k of [0.24, 1.36]) c.strokeRect(m + b * k, m + b * k, w - 2 * (m + b * k), h - 2 * (m + b * k));
  const X = w - 2 * m - b * 1.6, Y = h - 2 * m - b * 1.6, nx = Math.max(6, Math.round(X / (b * 1.7))), ny = Math.max(4, Math.round(Y / (b * 1.7))), cic = (x, y, i) => { const p = k01(t * 1.6 - i * 0.025), r = b * 0.31 * cik(p); if (r < 0.5) return; for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + (i % 2) * 0.785; oval(c, i % 2 ? "#e8c25a" : "#c8323c", x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, r * 0.3, a); } oval(c, "#fff0c0", x, y, r * 0.24, r * 0.24); };
  for (let i = 0; i <= nx; i++) for (const s of [0, 1]) cic(m + b * 0.8 + X * i / nx, m + b * 0.8 + Y * s, i + s); for (let i = 1; i < ny; i++) for (const s of [0, 1]) cic(m + b * 0.8 + X * s, m + b * 0.8 + Y * i / ny, i + s + nx);
  // üç resim: yıllar bir altın ipe dizilir
  const U = kok.querySelector(".fsl-u").getBoundingClientRect().bottom + 12, A = kok.querySelector(".fsl-a").getBoundingClientRect().top - 12, dik = h > w * 1.05, n = F.S.length, K = 170, Kh = dik ? 122 : 128, al = A - U, en = w - 2 * m - b * 3.4, s = dik ? Math.min(en / 200, al / (n * Kh)) : Math.min(en / (n * (K + 14)), al / Kh);
  if (s < 0.2) return; if (!dik) ciz(c, "#c8922c", 2.5, [[w / 2 - n * (K + 14) * s / 2 * k01(t), U + al / 2 - Kh * s / 2 + 7 * s], [w / 2 + n * (K + 14) * s / 2 * k01(t), U + al / 2 - Kh * s / 2 + 7 * s]]); else ciz(c, "#c8922c", 2.5, [[w / 2, U], [w / 2, U + al * k01(t)]]);
  F.S.forEach((e, i) => {
    const p = cik(k01((t - 0.35 - i * 0.35) / 0.7)); if (p <= 0) return; const cx = dik ? w / 2 : w / 2 + (i - (n - 1) / 2) * (K + 14) * s, cy = dik ? U + al / 2 + (i - (n - 1) / 2) * Kh * s : U + al / 2;
    c.save(); c.globalAlpha = p; c.translate(cx, cy + (1 - p) * 30); c.rotate((i - 1) * 0.012 * (dik ? 0 : 1)); c.scale(s, s); kutu(c, "rgba(60,20,10,.3)", -80, -40, 168, 106, 4); minyatur(c, e, -83, -43, t + i * 3, false, false); kutu(c, "#7a1624", -26, -62, 52, 21, 10); c.font = '700 16px "Cormorant Garamond", Georgia, serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffe6a8"; c.fillText(String(e.y), 0, -51); c.restore();
  });
  if (!azHareket()) for (let i = 0; i < 12; i++) { const v = (t * 0.16 + i * 0.083) % 1, x = ((i * 0.618) % 1) * w; yildiz(c, x + Math.sin(t + i) * 12, h * (1 - v), 3.4 * Math.sin(v * Math.PI), t + i, "rgba(232,184,60,.7)"); }
}
