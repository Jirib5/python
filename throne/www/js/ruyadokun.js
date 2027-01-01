// Rüyaya dokun (1.81): uyurken görülen rüyanın içine elini uzatırsın. Her rüya dokunuşa başka cevap verir ve bir yerinde
// bir mühür parçası pırıldar. Beş ayrı rüyadan beş parça toplanınca mührün üstündeki ad okunur.
// Kâbusta parmağın mum olur: ışığı cellatların üstünde tutarsan geri çekilir, tutmazsan yatağına varırlar.
// Kayıt: S.w.dreams.muh = { rüyaAdı: 1 }, .muhBitti = gün
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, journal, addCounter, save, dayIndex } from "./state.js";
import { growTrait, changeRel, addFatigue } from "./sim.js";
const yor = v => addFatigue(v, 0);   // zihin yorgunluğu: eksi dinlendirir
import { sound, sfx, tone } from "./audio.js";
import { callout } from "./callout.js";
import { drawTalker } from "./talker.js";
import { k01, has, azHareket } from "./canli.js";
import { yaprak } from "./ruyaart2.js";

const TAU = Math.PI * 2, TAM = 5, lerp = (a, b, k) => a + (b - a) * k;
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const isik = (c, x, y, r, a, k) => { const g = c.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
// her rüyanın parçası nerede, dokununca ne uçuşur
const RUYA = {
  savas: { yer: [0.66, 0.92], tur: "kivilcim", ses: () => sound("clang") }, deniz: { yer: [0.78, 0.84], tur: "su", ses: () => sound("pour") }, harfler: { yer: [0.72, 0.42], tur: "harf", ses: () => tone(330 * Math.pow(2, [0, 2, 4, 7, 9, 12][Math.floor(Math.random() * 6)] / 12), 0.5, "triangle", 0.05) },
  cinar: { yer: [0.55, 0.69], tur: "yaprak", ses: () => sound("yel") }, dede: { yer: [0.79, 0.86], tur: "nur", ses: () => sound("tik") }, kabus: { yer: [0.5, 0.52], tur: "nur" }, manisa: { yer: [0.83, 0.76], tur: "cicek", ses: () => sound("chime") },
  ulak: { yer: [0.16, 0.86], tur: "yildiz", ses: () => sound("nal") }, at: { yer: [0.3, 0.9], tur: "basak", ses: () => sound("yel") },
};
const muh = () => { const b = S.w.dreams || (S.w.dreams = { last: [], seen: {}, none: 0 }); return b.muh || (b.muh = {}); };
export const muhurSay = () => S && S.w.dreams && S.w.dreams.muh ? Object.keys(S.w.dreams.muh).length : 0;
let D = null;
const basla = id => { D = { id, t: 0, son: 0, near: 0, kov: 0, p: [], hal: [], el: null, al: 0, bit: 0 }; };
// main.js her karede, rüya çiziminden önce çağırır: kâbusun yakınlığını verir
export function ruyaAdim(id, d) {
  if (!id || !RUYA[id]) { D = null; return {}; } if (!D || D.id !== id || d < D.t - 0.5) basla(id); const dt = Math.min(0.1, Math.max(0, d - D.t)); D.t = d;
  if (id !== "kabus") return {}; if (!D.bit) { const tut = D.el && D.w && Math.abs(D.el[0] / D.w - 0.5) < 0.2 && D.el[1] / D.h > 0.24; D.near = Math.max(0, Math.min(1, D.near + (tut ? -0.34 : d < 1.5 ? 0.06 : 0.17) * dt)); if (tut) D.kov += dt;
    if (D.kov > 2.3) { D.bit = 1; D.bt = d; sfx("tamam"); } else if (D.near >= 1) { D.bit = 2; D.bt = d; sound("kalp"); sound("hit"); titre([80, 60, 120]); } }
  return { near: D.bit === 1 ? Math.max(0, D.near - (d - D.bt)) : D.near };
}
const parcaVar = () => D && !D.al && !(S.w.dreams && S.w.dreams.muhBitti) && !muh()[D.id] && D.t > 1.4 && (D.id !== "kabus" || D.bit === 1);
function sac(x, y, n = 9) { for (let i = 0; i < n; i++) D.p.push({ x, y, vx: (Math.random() - 0.5) * 190, vy: -30 - Math.random() * 150, t: D.t, g: Math.random() * TAU, r: 0.6 + Math.random() * 0.8, k: Math.floor(Math.random() * 6) }); if (D.p.length > 160) D.p.splice(0, D.p.length - 160); }
function dokun(x, y, bas) {
  if (!D || !D.w) return; const Q = RUYA[D.id], u = Math.min(D.w, D.h); D.el = [x, y];
  if (!D.yavas && R.spend) { D.yavas = 1; R.spend.rate *= 0.55; }   // rüyana dokununca gece ağırlaşır, oynamaya vakit kalır
  if (parcaVar() && Math.hypot(x - Q.yer[0] * D.w, y - Q.yer[1] * D.h) < Math.max(40, u * 0.13)) { D.al = D.t; muh()[D.id] = 1; D.yeni = 1; addCounter("ruya_muhur"); sfx("altin"); sound("chime"); titre(40); sac(Q.yer[0] * D.w, Q.yer[1] * D.h, 22); save(); return; }
  if (bas) { D.hal.push([x, y, D.t]); if (D.hal.length > 8) D.hal.shift(); sac(x, y, 10); if (Q.ses && D.t - D.son > 0.12) { D.son = D.t; Q.ses(); } } else if (D.t - (D.iz || 0) > 0.05) { D.iz = D.t; sac(x, y, 2); }
}
const HARF = ["A", "Ş", "Ğ", "Ü", "Ö", "Ç"];
function parcacik(c, z, u) {
  const q = D.t - z.t, om = 1.5, a = Math.max(0, 1 - q / om), s = u * 0.022 * z.r, tur = RUYA[D.id].tur, agir = { kivilcim: 260, su: 330, yaprak: 40, basak: 120, cicek: 60, harf: -40, nur: -50, yildiz: -20 }[tur]; if (a <= 0) return;
  c.save(); c.translate(z.x + z.vx * q * (tur === "yaprak" ? 0.6 : 1) + (tur === "yaprak" || tur === "cicek" ? Math.sin(q * 5 + z.g) * 12 : 0), z.y + z.vy * q * 0.7 + agir * q * q); c.rotate(z.g + q * (tur === "harf" || tur === "su" ? 0 : 3)); c.globalAlpha = a;
  if (tur === "kivilcim") { c.fillStyle = z.k % 2 ? "#ffe08a" : "#ff9a3a"; c.fillRect(-s * 1.2, -s * 0.18, s * 2.4, s * 0.36); }
  else if (tur === "su") { oval(c, "rgba(225,240,255,.9)", 0, 0, s * 0.45, s * 0.6); }
  else if (tur === "yaprak") yaprak(c, 0, 0, s * 0.12, 0, ["#e0a030", "#c87820", "#f0c050"][z.k % 3], "rgba(90,40,16,.5)", 0.4 + 0.6 * Math.abs(Math.cos(q * 3 + z.g)));
  else if (tur === "cicek") { for (let i = 0; i < 5; i++) oval(c, ["#e8485a", "#fff2e0", "#f0a0b8"][z.k % 3], Math.cos(i * TAU / 5) * s * 0.5, Math.sin(i * TAU / 5) * s * 0.5, s * 0.38); oval(c, "#f0c040", 0, 0, s * 0.3); }
  else if (tur === "basak") { c.strokeStyle = "#f0d070"; c.lineWidth = s * 0.3; c.beginPath(); c.moveTo(0, -s * 1.2); c.lineTo(0, s * 1.2); c.stroke(); for (let i = -1; i < 2; i++) for (const k of [-1, 1]) oval(c, "#e0b040", k * s * 0.35, i * s * 0.6, s * 0.22, s * 0.42, k * 0.5); }
  else if (tur === "harf") { c.fillStyle = "#ffe08a"; c.font = `700 ${Math.round(s * 3)}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.fillText(HARF[z.k], 0, 0); }
  else { isik(c, 0, 0, s * 1.8, 0.8, tur === "yildiz" ? "210,225,255" : "255,214,130"); oval(c, "#fff8e0", 0, 0, s * 0.28); }
  c.restore();
}
function parca(c, x, y, r, a, id) {   // kırık altın mühür parçası
  const i = Object.keys(RUYA).indexOf(id); c.save(); c.translate(x, y); c.rotate(i * 0.7); c.globalAlpha = a; c.fillStyle = "#e8b83c"; c.strokeStyle = "#7a5410"; c.lineWidth = Math.max(1, r * 0.08); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, -0.75, 0.62); c.lineTo(r * 0.42, r * 0.16); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "#fff0b8"; c.beginPath(); c.arc(0, 0, r * 0.8, -0.6, 0.45); c.stroke(); c.restore();
}
const yazi = (c, w, x, y, s, b, r, a) => { c.save(); c.globalAlpha = Math.max(0, a); c.font = `700 ${b}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle"; const k = Math.min(1, w * 0.92 / c.measureText(s).width); c.translate(x, y); c.scale(k, k); c.lineWidth = b * 0.18; c.lineJoin = "round"; c.strokeStyle = "rgba(14,6,10,.85)"; c.strokeText(s, 0, 0); c.fillStyle = r; c.fillText(s, 0, 0); c.restore(); };
export function ruyaCiz(c, w, h) {
  if (!D) return; D.w = w; D.h = h; const u = Math.min(w, h), t = D.t, Q = RUYA[D.id], X = Q.yer[0] * w, Y = Q.yer[1] * h; c.save();
  if (D.id === "kabus") { if (D.el && !D.bit) { const f = 1 + 0.06 * Math.sin(t * 13); c.globalCompositeOperation = "lighter"; isik(c, D.el[0], D.el[1], u * 0.55 * f, 0.55, "255,170,80"); c.globalCompositeOperation = "source-over"; oval(c, "#ffb040", D.el[0], D.el[1] - u * 0.03, u * 0.018, u * 0.045 * f); oval(c, "#fff4c8", D.el[0], D.el[1] - u * 0.02, u * 0.009, u * 0.024); c.strokeStyle = "rgba(255,230,160,.9)"; c.lineWidth = 4; c.beginPath(); c.arc(D.el[0], D.el[1], u * 0.1, -Math.PI / 2, -Math.PI / 2 + TAU * k01(D.kov / 2.3)); c.stroke(); }
    if (D.bit === 1) { isik(c, w / 2, h * 0.45, Math.max(w, h) * 0.7, 0.42 * k01((t - D.bt) / 1.2), "255,214,150"); } if (D.bit === 2) { c.fillStyle = `rgba(150,8,18,${0.8 * (1 - k01((t - D.bt - 0.2) / 1.6) * 0.8)})`; c.fillRect(0, 0, w, h); } }
  for (const [x, y, a] of D.hal) { const q = (t - a) / 1.1; if (q > 1) continue; for (const k of [0, 0.25]) if (q > k) { c.strokeStyle = `rgba(255,236,190,${(1 - q) * 0.6})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, u * 0.24 * (q - k), 0, TAU); c.stroke(); } }
  for (const z of D.p) parcacik(c, z, u); D.p = D.p.filter(z => t - z.t < 1.5);
  if (parcaVar()) { const n = azHareket() ? 0.8 : Math.pow(Math.max(0, Math.sin(t * 2.4)), 3); parca(c, X, Y, u * 0.05, 0.4 + 0.6 * n, D.id); c.globalCompositeOperation = "lighter"; isik(c, X, Y, u * (0.09 + 0.07 * n), 0.35 + 0.5 * n, "255,220,130"); c.globalCompositeOperation = "source-over"; c.strokeStyle = `rgba(255,250,220,${n})`; c.lineWidth = 2; const L = u * 0.07 * n; c.beginPath(); c.moveTo(X - L, Y); c.lineTo(X + L, Y); c.moveTo(X, Y - L); c.lineTo(X, Y + L); c.stroke(); }
  if (D.al && t - D.al < 4.4) { const q = t - D.al, sol = k01((4.4 - q) / 0.9), k = 1 - Math.pow(1 - k01(q / 0.8), 3), x = lerp(X, w / 2, k), y = lerp(Y, h * 0.6, k); isik(c, x, y, u * 0.4, 0.6 * (1 - k01((q - 2) / 1)), "255,220,130"); c.globalAlpha = sol; muhur(c, x, y, u * lerp(0.05, 0.15, k), t); c.globalAlpha = 1; yazi(c, w, w / 2, h * 0.6 + u * 0.22, _t`Mühür parçası ${Math.min(TAM, muhurSay())}/${TAM}`, u * 0.075, "#ffe39a", k01((q - 0.4) * 3) * sol); }   // mühür görünür, sonra rüyayı kapatmasın diye silinir
  else if (D.bit && !D.al) yazi(c, w, w / 2, h * 0.6, D.bit === 1 ? _t("Kâbusu kovdun!") : _t("Kan ter içinde sıçradın!"), u * 0.09, D.bit === 1 ? "#ffe39a" : "#ffb0a0", k01((t - D.bt) * 3) * k01(2.6 - (t - D.bt)));
  else if (t > 1 && t < 4.6 && !D.p.length && !D.al && (D.id === "kabus" || muhurSay() < 2)) yazi(c, w, w / 2, h * 0.9, D.id === "kabus" ? _t("Işığı üstlerine tut!") : _t("Rüyana dokun"), u * 0.06, "#f8ecd2", Math.min(1, (t - 1) * 2, (4.6 - t) * 2)); c.restore();
}
// toplanan parçalarla mühür; ad: tam olunca okunan ad
// tamamlanan mühürde okunur yazı: Sultan ve şehzadenin adı, altında küçük bir dal
function muhurYazi(c, r) {
  const ad = S.p.given || "Korkud", F = '"Cormorant Garamond", Georgia, serif'; c.textAlign = "center"; c.textBaseline = "middle"; let b = r * 0.56; c.font = `700 ${b}px ${F}`; b *= Math.min(1, r * 1.34 / c.measureText(ad).width);
  for (const [d, renk] of [[r * 0.022, "rgba(255,248,206,.8)"], [0, "#5a3606"]]) { c.fillStyle = c.strokeStyle = renk; c.font = `700 ${r * 0.27}px ${F}`; c.fillText(_t("Sultan"), d, -r * 0.36 + d); c.font = `700 ${b}px ${F}`; c.fillText(ad, d, r * 0.06 + d); c.lineWidth = r * 0.035; c.beginPath(); c.moveTo(-r * 0.36 + d, r * 0.48 + d); c.quadraticCurveTo(d, r * 0.62 + d, r * 0.36 + d, r * 0.48 + d); c.stroke(); for (const k of [-0.22, 0, 0.22]) oval(c, renk, k * r + d, r * (0.5 + 0.04 * (1 - Math.abs(k) * 4)) + d, r * 0.045); }
}
function muhur(c, x, y, r, t, tam = 0) {
  const n = tam ? TAM : Math.min(TAM, muhurSay()); c.save(); c.translate(x, y); oval(c, "rgba(20,10,8,.55)", 0, 0, r * 1.05); for (let i = 0; i < TAM; i++) { const a = -Math.PI / 2 + i * TAU / TAM, b = a + TAU / TAM; if (i >= n) { c.strokeStyle = "rgba(255,230,160,.35)"; c.lineWidth = r * 0.03; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a, b); c.closePath(); c.stroke(); continue; } const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, "#fff0b0"); g.addColorStop(0.5, "#e0a830"); g.addColorStop(1, "#9a6a14"); c.fillStyle = g; c.strokeStyle = "#6a4408"; c.lineWidth = r * 0.03; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, a, b); c.closePath(); c.fill(); if (!tam) c.stroke(); }
  if (n === TAM) { c.strokeStyle = "#6a4408"; c.lineWidth = r * 0.05; c.beginPath(); c.arc(0, 0, r * 0.84, 0, TAU); c.stroke(); muhurYazi(c, r); } if (tam) isik(c, 0, 0, r * 1.7, 0.25 + 0.1 * Math.sin(t * 2), "255,224,140"); c.restore();
}
// dream.js uyanınca çağırır
export function ruyaUyan() {
  const o = D; D = null; if (!o) return ""; let s = "";
  if (o.id === "kabus" && o.bit === 1) { growTrait("cesaret", 1); yor(-6); addCounter("kabus_kov"); s = _t("Ama bu kez gölgeleri kendi ışığınla kovdun."); } else if (o.id === "kabus" && o.bit === 2) { yor(4); s = _t("Boynunda ipin soğukluğu kaldı."); }
  if (o.yeni) { const n = muhurSay(); s += (s ? "\n\n" : "") + _t`Avucunda soğuk bir ağırlık: mührün ${n}. parçası.`; if (n >= TAM && !S.w.dreams.muhBitti) { S.w.dreams.muhBitti = dayIndex() || 1; setTimeout(sonKart, 1200); } }
  return s;
}
function sonKart() {
  journal(_t`Rüyalarımda topladığım beş parça birleşti. Mühürde yazan: Sultan ${S.p.given || "Korkud"}.`, "ruya", ["ruya", "sir"]);
  callout({ key: "ruya_muhur", kind: "gold", kicker: _t("Beş rüya, tek mühür"), title: _t("Mühürde senin adın var"), text: _t`Parçalar birleşti. Üstünde henüz kimsenin söylemediği bir söz: Sultan ${S.p.given || "Korkud"}.`, art: sonArt, buttons: [
    { text: _t("Annene anlat"), main: true, fn: () => { changeRel("anne", "guven", 8); growTrait("sosyal", 1); sozde(_t("Annen elini ağzına kapattı.\n\n\"Bu rüyayı kimse duymasın. Duyan önce seni arar.\"")); } },
    { text: _t("İçinde sakla"), fn: () => { growTrait("siyasi", 3); growTrait("sabir", 1); sozde(_t("Sustun. Bazı sırlar söylenince değil, saklanınca büyür.")); } },
    { text: _t("Mührü denize at"), fn: () => { growTrait("cesaret", 2); yor(-15); sozde(_t("Rüyanda denize attın. Sabah pencerende ıslak bir altın iz vardı.")); } },
  ] });
}
const sozde = t => { save(); setTimeout(() => callout({ key: "ruya_son", kind: "done", kicker: _t("Rüya"), title: _t("Sır artık senin"), text: t, sound: false }), 350); };
function sonArt(c, w, h, t) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#120c2a"); g.addColorStop(1, "#3a1e44"); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) oval(c, `rgba(255,240,210,${0.3 + 0.6 * Math.abs(Math.sin(t + i))})`, has(i) * w, has(i + 50) * h, 1); muhur(c, w * 0.68, h * 0.5, h * 0.33, t, 1); drawTalker(c, w * 0.24, h * 1.08, h, "sen", { expr: "saskin", exprT: 9, t, seed: 3, talk: 0, dir: 1 }); }
// dokunuşlar: uyku perdesinin tamamı (Erken kalk düğmesi hariç)
{
  const ov = typeof document !== "undefined" && document.getElementById("busyov"); let bas = 0; const ruyada = () => D && R.dream && ov.classList.contains("p-ruya");
  if (ov) { const yer = e => { const b = document.getElementById("bo-art").getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    ov.addEventListener("pointerdown", e => { if (!ruyada() || e.target.closest("button")) return; e.preventDefault(); bas = 1; dokun(...yer(e), 1); }); ov.addEventListener("pointermove", e => { if (bas && ruyada()) dokun(...yer(e), 0); });
    const bir = () => { bas = 0; if (D) D.el = null; }; addEventListener("pointerup", bir); addEventListener("pointercancel", bir);
    addEventListener("keydown", e => { if (e.key !== " " || !ruyada() || e.target.closest && e.target.closest("button,input")) return; e.preventDefault(); const y = RUYA[D.id].yer; if (!e.repeat) dokun(y[0] * D.w, y[1] * D.h, 1); }); addEventListener("keyup", e => { if (e.key === " ") bir(); }); }
}
export const RUYA_TEST = { RUYA, d: () => D, dokun, sonArt, sonKart };
