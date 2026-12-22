// Kararın ağırlığı (1.39): her karardan sonra ferman mühürlenir, neyin artıp azaldığı bir bakışta görünür.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { armyTotal } from "./realm.js";
import { azHareket, k01, cik } from "./canli.js";
import { sound } from "./audio.js";

const TAU = Math.PI * 2;
export const olc = g => ({ gold: g.c.osm.gold, nizam: g.court.nizam, halk: (1 - g.c.osm.unrest) * 100, pres: g.c.osm.pres, ocak: g.court.disiplin || 0, ordu: armyTotal(g, "osm") });
const AD = { gold: ["🪙", _t("Hazine"), "altin"], nizam: ["⚖", _t("Nizam"), "yildiz"], halk: ["🌷", _t("Halk"), "gul"], pres: ["👑", _t("Şan"), "yildiz"], ocak: ["🛡", _t("Yeniçeri"), "kilic"], ordu: ["⚔", _t("Ordu"), "kilic"] };
const agir = { gold: 0.12, nizam: 3, halk: 2.5, pres: 2, ocak: 1.6, ordu: 0.0012 };
export function fark(a, b) {
  return Object.keys(AD).map(k => [k, Math.round(b[k] - a[k])]).filter(x => Math.abs(x[1]) >= (x[0] === "ordu" ? 100 : 1)).sort((x, y) => Math.abs(y[1]) * agir[y[0]] - Math.abs(x[1]) * agir[x[0]]).slice(0, 4);
}
// halkın gözünden karar iyi mi kötü mü (hazine sayılmaz)
export const kararPuan = (a, b) => ["nizam", "halk", "pres", "ocak"].reduce((t, k) => t + (b[k] - a[k]) * agir[k], 0);
const rs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// mumdan mühür: yukarıdan iner, basılır, çevresine mum sıçrar
function muhur(c, x, y, r, t, iyi) {
  const v = k01(t / 0.26), s = 1 + (1 - v) * 1.6;
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.12); c.globalAlpha *= v;
  c.fillStyle = iyi ? "#a51d2c" : "#4a2430"; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (1 + 0.07 * Math.sin(a * 7) + 0.05 * Math.sin(a * 11 + 1)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill();
  c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = r * 0.06; c.beginPath(); c.arc(0, 0, r * 0.94, Math.PI * 1.05, Math.PI * 1.6); c.stroke();
  c.strokeStyle = "#f0cc74"; c.lineWidth = r * 0.055; c.beginPath(); c.arc(0, 0, r * 0.72, 0, TAU); c.stroke();
  // tuğra: üç tuğ, iki beyze
  c.lineWidth = r * 0.07; c.lineCap = "round"; for (const q of [-0.16, 0.02, 0.2]) { c.beginPath(); c.moveTo(r * q, r * 0.24); c.lineTo(r * q, -r * 0.46); c.quadraticCurveTo(r * (q + 0.1), -r * 0.4, r * (q + 0.13), -r * 0.24); c.stroke(); }
  c.beginPath(); c.ellipse(-r * 0.18, r * 0.12, r * 0.36, r * 0.2, -0.15, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(r * 0.1, r * 0.24); c.quadraticCurveTo(r * 0.42, r * 0.3, r * 0.56, 0); c.stroke();
  c.restore();
  if (t > 0.24) { const u = k01((t - 0.24) / 0.5); c.save(); c.globalAlpha *= 1 - u; c.fillStyle = "#c22a3a"; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + rs(i), q = r * (1 + cik(u) * (0.5 + rs(i + 3) * 0.7)); c.beginPath(); c.arc(x + Math.cos(a) * q, y + Math.sin(a) * q, r * 0.07 * (1 - u * 0.6), 0, TAU); c.fill(); } c.restore(); }
}
function parca(c, w, h, tur, t, iyi) {
  const x0 = w / 2, y0 = h * 0.3, m = Math.min(w, h);
  for (let i = 0; i < 26; i++) {
    const u = t - 0.24 - rs(i) * 0.22; if (u < 0) continue; const a = rs(i + 5) * TAU, v = m * (0.35 + rs(i + 9) * 0.65), x = x0 + Math.cos(a) * v * cik(k01(u / 1.3)), y = y0 + Math.sin(a) * v * 0.55 * cik(k01(u / 1.3)) + (iyi ? 0.18 : 0.42) * m * u * u, s = m * (0.012 + rs(i + 2) * 0.012);
    c.save(); c.translate(x, y); c.globalAlpha *= k01((1.7 - u) * 1.4); c.rotate(u * (rs(i + 7) - 0.5) * 7 + a);
    if (tur === "altin") { c.scale(Math.cos(u * 8 + i), 1); c.fillStyle = iyi ? "#f2c14e" : "#a88a4a"; c.beginPath(); c.arc(0, 0, s * 1.3, 0, TAU); c.fill(); c.strokeStyle = "#8a5a16"; c.lineWidth = s * 0.25; c.stroke(); }
    else if (tur === "gul") { c.fillStyle = iyi ? ["#d8354a", "#f07a8a", "#b8202e"][i % 3] : "#6a4a44"; c.beginPath(); c.ellipse(0, 0, s * 1.5, s * 0.8, 0, 0, TAU); c.fill(); }
    else if (tur === "kilic") { c.fillStyle = iyi ? "#e6edf4" : "#8a8f98"; c.beginPath(); c.moveTo(-s * 0.28, s * 2.4); c.lineTo(-s * 0.2, -s * 2.2); c.lineTo(0, -s * 3); c.lineTo(s * 0.28, -s * 2.2); c.lineTo(s * 0.28, s * 2.4); c.fill(); c.fillStyle = "#c9973c"; c.fillRect(-s, s * 1.5, s * 2, s * 0.4); }
    else { c.fillStyle = iyi ? "#ffe49a" : "#77809a"; c.beginPath(); for (let q = 0; q < 10; q++) { const g = q * Math.PI / 5, z = q % 2 ? s * 0.7 : s * 1.8; c.lineTo(Math.cos(g) * z, Math.sin(g) * z); } c.fill(); }
    c.restore();
  }
}
let kok = null;
export function etkiGoster(a, b) {
  const L = fark(a, b), uz = L.length ? 3 : 1.7;   // sayı hemen değişmese de ferman mühürlenir
  if (kok) kok.remove();
  const el = kok = document.createElement("div"); el.className = "krr"; el.setAttribute("role", "status");
  el.innerHTML = `<canvas aria-hidden="true"></canvas><div>${L.map(([k, v], i) => `<span class="${v > 0 ? "ok" : "bad"}" style="--g:${0.34 + i * 0.12}s"><i>${AD[k][0]}</i>${esc(AD[k][1])}<b>${v > 0 ? "+" : "−"}${Math.abs(v).toLocaleString("tr-TR")}</b></span>`).join("")}</div>`;
  document.body.appendChild(el);
  const cv = el.querySelector("canvas"), t0 = performance.now(), iyi = !L.length || L[0][1] > 0, tur = L.length ? AD[L[0][0]][2] : "", az = azHareket(); sound("stone");
  const kare = now => {
    if (kok !== el) return; const t = (now - t0) / 1000; if (t > uz) { el.remove(); kok = null; return; }
    if (!az && t < 2.1) { const q = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); } const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = k01((2.1 - t) * 2.5); if (tur) parca(c, w, h, tur, t, iyi); muhur(c, w / 2, h * 0.3, Math.min(w, h) * 0.1, t, iyi); }
    else if (cv.width > 1) cv.width = cv.height = 1;
    el.classList.toggle("git", t > uz - 0.4); requestAnimationFrame(kare);
  };
  requestAnimationFrame(kare);
}
