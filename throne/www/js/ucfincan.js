// Üç fincan (2.68): sadrazam padişahın mührünü üç fincandan birinin altına koyar, fincanları kaydırır; padişah mührün hangisinde olduğunu bulur.
//  Dört adım, her birinin tek cümlesi vardır: BAK (mühür konur) · İZLE (fincanlar yer değiştirir) · SEÇ (dokun) · AÇ (fincan kalkar). Üç doğru kazandırır, üç yanlış kaybettirir.
//  Gözlem özelliği yüksekse fincanlar daha yavaş ve daha az kayar. Eski karanlık oda oyununun (2.62) yerine geçti: orada ne yapılacağı anlaşılmıyordu.
import { _t } from "./i18n.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { drawTalker } from "./talker.js";
import { PASHA_LOOK, PASHAS, T as huy } from "./court.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { k01 } from "./canli.js";

export const DOGRU = 3, YANLIS = 3;
const YAT = { x: [170, 320, 470], y: 276, h: 74, pasa: [320, 246, 240], masa: 214, on: 300, sk: 1 };
const DIK = { x: [66, 180, 294], y: 448, h: 80, pasa: [180, 372, 330], masa: 356, on: 486, sk: 1.05 };
const yum = k => { k = k01(k); return k * k * (3 - 2 * k); };
const kim = O => { const C = O.g && O.g.court, id = C && C.sadr; return id && PASHAS[id] ? id : "sokollu"; };
const SOZ = () => ({
  bak: [_t("“Mührünüz işte burada, hünkârım.”"), _t("“Bir daha bakın. Gözünüz iyi alışsın.”"), _t("“Bu sefer elim daha hızlı.”")],
  dogru: [_t("“Gözünüz keskinmiş.”"), _t("“Yine mi buldunuz?”"), _t("“Mühür sizindir, hünkârım.”")],
  yanlis: [_t("“Boş, hünkârım.”"), _t("“Dedeniz olsa bulurdu.”"), _t("“Mühür bende kalıyor.”")],
});
function tur(O) {   // yeni el
  O.ev = "bak"; O.e0 = O.t; O.muh = Math.floor(Math.random() * 3); O.sec = -1; O.sira = [0, 1, 2]; O.yer = [0, 1, 2]; O.kay = null;
  const goz = O.goz || 0; O.kac = Math.max(3, 3 + O.d + (O.y ? 0 : 1) - Math.round(goz / 45)); O.hiz = Math.max(0.36, 0.72 - O.d * 0.11 + goz / 400); O.soz = [SOZ().bak[Math.min(2, O.d)], O.t]; O.yuz = "sakin";
}
const Y = {
  kur(O) { O.M = O.b[1] > O.b[0] ? DIK : YAT; if (O.d == null) { O.d = 0; O.y = 0; O.goz = O.g && O.g.c && O.g.c.osm ? huy(O.g, "gozlem") : 0; tur(O); } },
  bas(O, x, y) {
    if (O.ev !== "sec") return; const M = O.M; let en = -1, u = 78; for (let i = 0; i < 3; i++) { const d = Math.hypot(M.x[O.yer[i]] - x, (M.y - M.h * 0.45 - y) * 0.8); if (d < u) { u = d; en = i; } } if (en >= 0) ac(O, en);
  }, oyna() { /* sürükleme yok */ }, birak() { /* tek dokunuş yeter */ },
  ipucu: O => O.ev === "sec" ? [[O.M.x[1], O.M.y + 46], [O.M.x[1], O.M.y - 20]] : null,
  adim(O) {
    const u = O.t - O.e0; O.kalan = O.ev === "sec" ? O.kalan : 12;
    if (O.ev === "bak" && u > 2.6) { O.ev = "izle"; O.e0 = O.t; O.n = 0; O.kay = null; O.soz = null; }
    if (O.ev === "izle") {
      if (!O.kay) { if (O.n >= O.kac) { O.ev = "sec"; O.e0 = O.t; O.kalan = 12; O.dok = 1; O.yuz = "supheli"; sound("tik"); return; } let a = Math.floor(Math.random() * 3), b = (a + 1 + Math.floor(Math.random() * 2)) % 3; if (O.son2 === a * b + a + b) b = 3 - a - b; O.son2 = a * b + a + b; O.kay = { a, b, t: O.t }; O.n++; sound("wood"); }
      else if (O.t - O.kay.t > O.hiz) { const { a, b } = O.kay; [O.yer[a], O.yer[b]] = [O.yer[b], O.yer[a]]; O.kay = null; }
    }
    if (O.ev === "sec" && O.kalan < 0.15) ac(O, [0, 1, 2].find(i => i !== O.muh));
    if (O.ev === "ac" && u > 2.3) { if (O.d >= DOGRU) O.bit(true); else if (O.y >= YANLIS) O.bit(false); else tur(O); }
  },
  ciz(c, O, t) {
    if (!O.son) Y.adim(O); const M = O.M, [W, H] = O.b, u = O.t - O.e0; oda(c, W, H, M, t); const [px, py, ps] = M.pasa;
    drawTalker(c, px, py + ps * 0.2, ps, "sen", { t, expr: O.yuz, look: PASHA_LOOK(kim(O)) }); masaCiz(c, W, H, M);
    const X = [0, 1, 2].map(i => M.x[O.yer[i]]), Z = [0, 0, 0]; if (O.kay) { const k = yum((O.t - O.kay.t) / O.hiz), { a, b } = O.kay, xa = X[a], xb = X[b]; X[a] = xa + (xb - xa) * k; X[b] = xb + (xa - xb) * k; Z[a] = Math.sin(k * Math.PI); Z[b] = -Z[a]; kol(c, M, px, ps, X[a], M.y + Z[a] * 13 - M.h, X[a] < X[b] ? -1 : 1, O); kol(c, M, px, ps, X[b], M.y + Z[b] * 13 - M.h, X[a] < X[b] ? 1 : -1, O); }
    // mühür: konurken ve açılırken görünür
    const kalk = i => O.ev === "bak" ? (i === O.muh ? k01(1 - (u - 1.5) / 0.7) : 0) : O.ev === "ac" || O.son ? (i === O.sec || i === O.muh && u > 0.8 ? yum((u - (i === O.sec ? 0 : 0.8)) / 0.4) : 0) : 0;
    [0, 1, 2].sort((a, b) => Z[a] - Z[b]).forEach(i => { const q = kalk(i), y = M.y + Z[i] * 13; oval(c, "rgba(30,4,6,.35)", X[i], y + 3, 38 * M.sk, 9); if (O.ev === "sec") isik(c, X[i], y - M.h * 0.45, 66, "255,226,140", 0.36 + 0.16 * Math.sin(t * 5 + i)); if (i === O.muh && q > 0.02) muhur(c, X[i], y - 6, M.sk, t); fincan(c, X[i], y - q * 62, M.h, i); });
    if (O.ev === "ac" && O.sec >= 0) { const d = O.sec === O.muh; c.font = '700 30px "Cormorant Garamond", Georgia, serif'; c.textAlign = "center"; c.lineWidth = 6; c.strokeStyle = "rgba(20,4,4,.9)"; c.fillStyle = d ? "#ffe27a" : "#ffb0a0"; const m = d ? _t("Buldun!") : _t("Boş!"), y = M.on + 34; c.strokeText(m, W / 2, y); c.fillText(m, W / 2, y); }
    // sayılar: üç mühür (doğru), üç mum (hak)
    const s0 = M === DIK ? 96 : 84; for (let i = 0; i < 3; i++) { const v = i < O.d, x = (M === DIK ? 34 : 30) + i * 30, y = s0; oval(c, "rgba(24,6,8,.6)", x, y, 13); if (v) muhur(c, x, y, 0.42, 0); else { c.strokeStyle = "rgba(255,230,170,.4)"; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.stroke(); } const mx = W - x, yan = i < YANLIS - O.y; kutu(c, yan ? "#f4ead0" : "#6a5a50", mx - 4, y - 5, 8, 17, 2); if (yan) cokgen(c, "#ffb03a", [[mx - 3.4, y - 6], [mx + Math.sin(t * 8 + i), y - 17], [mx + 3.4, y - 6]]); }
    c.font = '600 14px "Cormorant Garamond", Georgia, serif'; c.fillStyle = "#ffeec4"; c.textAlign = "left"; c.fillText(_t("Bulduğun"), 18, s0 + 30); c.textAlign = "right"; c.fillText(_t("Hakkın"), W - 18, s0 + 30);
    yonerge(c, W, M, O.ev === "bak" ? _t("1. Mühre bak") : O.ev === "izle" ? _t("2. O fincanı gözünle izle") : O.ev === "sec" ? _t("3. Mühür hangisinde? Dokun") : ""); if (O.soz && O.t - O.soz[1] < 2.3) soz(c, W, M, O.soz[0], k01((O.t - O.soz[1]) * 5) * k01((2.3 - (O.t - O.soz[1])) * 4));
  },
};
function ac(O, i) { O.ev = "ac"; O.e0 = O.t; O.sec = i; const d = i === O.muh, s = SOZ()[d ? "dogru" : "yanlis"]; if (d) O.d++; else O.y++; O.soz = [s[Math.min(2, (d ? O.d : O.y) - 1)], O.t + 0.35]; O.yuz = d ? (O.d >= DOGRU ? "uzgun" : "saskin") : "gururlu"; sound(d ? "chime" : "wood"); titre(d ? [20, 30, 40] : 60); }
function oda(c, W, H, M, t) {
  const y = M.masa; c.fillStyle = dusey(c, ["#6a2434", "#8f3a40", "#a85a48"], 0, y + 60); c.fillRect(-900, -900, W + 1800, y + 1000);
  for (let x = -260; x < W + 260; x += 40) for (let j = -2; j < 9; j++) { const yy = 14 + j * 36, X = x + (j % 2 ? 20 : 0); cokgen(c, "rgba(255,216,140,.12)", [[X, yy - 11], [X + 8, yy], [X, yy + 11], [X - 8, yy]]); }
  // tahtın arkası: sadrazam tahtın önündeki minderde oturur
  const [px, , ps] = M.pasa, a = ps * 0.5, b = y + 10; c.fillStyle = "#c9a24a"; c.beginPath(); c.moveTo(px - a, b); c.lineTo(px - a * 0.92, b - ps * 0.6); c.quadraticCurveTo(px, b - ps * 1.02, px + a * 0.92, b - ps * 0.6); c.lineTo(px + a, b); c.fill(); c.fillStyle = "#2f6a5a"; c.beginPath(); c.moveTo(px - a * 0.88, b); c.lineTo(px - a * 0.81, b - ps * 0.56); c.quadraticCurveTo(px, b - ps * 0.92, px + a * 0.81, b - ps * 0.56); c.lineTo(px + a * 0.88, b); c.fill(); for (let i = 0; i < 7; i++) { const q = (i - 3) / 3, X = px + q * a * 0.84, Y0 = b - ps * (0.6 + 0.19 * (1 - q * q)); oval(c, i % 2 ? "#a8242e" : "#2a5aa0", X, Y0, 5); oval(c, "rgba(255,255,255,.7)", X - 1.4, Y0 - 1.6, 1.4); }
  for (const s of [-1, 1]) { const X = W / 2 + s * (M === DIK ? 150 : 176), Y0 = M === DIK ? 262 : 92; ciz(c, "#c9a24a", 2, [[X, -400], [X, Y0 - 22]]); isik(c, X, Y0, 90, "255,206,120", 0.42 + 0.05 * Math.sin(t * 7 + s)); cokgen(c, "#c9a24a", [[X - 15, Y0 - 16], [X, Y0 - 26], [X + 15, Y0 - 16]]); c.fillStyle = "rgba(255,226,150,.92)"; c.beginPath(); c.moveTo(X - 13, Y0 - 16); c.quadraticCurveTo(X - 17, Y0 + 14, X, Y0 + 18); c.quadraticCurveTo(X + 17, Y0 + 14, X + 13, Y0 - 16); c.fill(); }
}
function masaCiz(c, W, H, M) {
  const y = M.masa; c.fillStyle = "rgba(20,2,4,.35)"; c.fillRect(-900, y - 6, W + 1800, 10); c.fillStyle = dusey(c, ["#a8303a", "#8a1f2c"], y, M.on); c.fillRect(-900, y, W + 1800, M.on - y); c.fillStyle = dusey(c, ["#6e1522", "#3a0a12"], M.on, H); c.fillRect(-900, M.on, W + 1800, H - M.on + 900); kutu(c, "#d8b45a", -900, M.on - 5, W + 1800, 6, 0); kutu(c, "#d8b45a", -900, y + 5, W + 1800, 2.4, 0);
  for (let x = -300; x < W + 300; x += 15) ciz(c, "#d8b45a", 2, [[x, M.on], [x, M.on + 9]]); for (let x = -270; x < W + 300; x += 90) { oval(c, "rgba(255,214,130,.16)", x, M.y + 2, 26, 8); }
}
function kol(c, M, px, ps, x, y, s, O) {   // iki eli de masadadır: kol omuzdan fincana uzanır
  const L = PASHA_LOOK(kim(O)), ox = px + s * ps * 0.19, oy = M.masa - ps * 0.02; c.lineCap = "round"; c.strokeStyle = "rgba(20,4,6,.5)"; c.lineWidth = 35; c.beginPath(); c.moveTo(ox, oy); c.quadraticCurveTo(ox + s * 26, oy + 16, x, y + 2); c.stroke(); c.strokeStyle = L.robe || "#2f5a44"; c.lineWidth = 31; c.stroke(); c.strokeStyle = L.trim || "#c9a24a"; c.lineWidth = 27; c.beginPath(); c.moveTo(x + (ox - x) * 0.14, y + (oy - y) * 0.14); c.lineTo(x, y + 2); c.stroke(); oval(c, L.skin || "#d6a684", x, y + 6, 15, 12); for (let i = -1.5; i < 2; i++) ciz(c, L.skin || "#d6a684", 6.4, [[x + i * 7, y + 9], [x + i * 8, y + 20]]); for (let i = -1; i < 2; i++) ciz(c, "rgba(90,40,24,.35)", 1, [[x + i * 7, y + 10], [x + i * 7.6, y + 20]]);
}
function muhur(c, x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); if (t) isik(c, 0, 0, 34, "255,214,110", 0.6 + 0.15 * Math.sin(t * 5)); oval(c, "#8a6212", 0, 3, 19, 19); oval(c, "#e6b83e", 0, 0, 19, 19); oval(c, "#f8dc84", -3, -4, 13, 11); oval(c, "#e6b83e", 0, 0, 14.5, 14.5); c.strokeStyle = "#7a4e0c"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 14.5, 0, Math.PI * 2); c.moveTo(-8, 5); c.quadraticCurveTo(-10, -7, -2, -4); c.quadraticCurveTo(3, -1, -3, 4); c.moveTo(-1, -10); c.lineTo(0, 5); c.moveTo(3.5, -9.5); c.lineTo(4.5, 5); c.moveTo(-8, 5); c.lineTo(10, 5); c.stroke(); c.restore(); }
function fincan(c, x, y, h, i) {   // ters duran İznik fincanı
  const w = h * 0.46, g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, "#cfd8e0"); g.addColorStop(0.35, "#fdfdfa"); g.addColorStop(1, "#aebccb"); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 0.94, y - h * 0.55, x - w * 0.66, y - h * 0.82, x - w * 0.42, y - h * 0.86); c.lineTo(x + w * 0.42, y - h * 0.86); c.bezierCurveTo(x + w * 0.66, y - h * 0.82, x + w * 0.94, y - h * 0.55, x + w, y); c.quadraticCurveTo(x, y + 13, x - w, y); c.fill(); c.strokeStyle = "rgba(40,60,96,.55)"; c.lineWidth = 1.4; c.stroke();
  kutu(c, "#e8eef2", x - w * 0.42, y - h * 0.96, w * 0.84, h * 0.12, 3); c.strokeStyle = "#2a5aa0"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w * 0.985, y - 6); c.quadraticCurveTo(x, y + 7, x + w * 0.985, y - 6); c.stroke(); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - w * 0.6, y - h * 0.72); c.quadraticCurveTo(x, y - h * 0.64, x + w * 0.6, y - h * 0.72); c.stroke();
  for (const [dx, s] of [[-0.5, 0.78], [0, 1], [0.5, 0.78]]) { const X = x + dx * w, Y0 = y - h * 0.36 + Math.abs(dx) * -4; c.strokeStyle = "#2f7a6a"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(X, Y0 + 14 * s); c.lineTo(X, Y0); c.stroke(); for (const q of [-1, 1]) { c.beginPath(); c.fillStyle = "#2f8a78"; c.ellipse(X + q * 5 * s, Y0 + 8 * s, 5 * s, 2.2 * s, q * -0.7, 0, Math.PI * 2); c.fill(); } cokgen(c, "#2a5aa0", [[X - 6 * s, Y0 - 1], [X - 6.6 * s, Y0 - 11 * s], [X - 2.5 * s, Y0 - 6 * s], [X, Y0 - 13 * s], [X + 2.5 * s, Y0 - 6 * s], [X + 6.6 * s, Y0 - 11 * s], [X + 6 * s, Y0 - 1]]); oval(c, "#c8342e", X, Y0 - 3 * s, 2.3 * s); }   // üçü de aynıdır: yalnız gözle izlenir
}
function yonerge(c, W, M, s) { if (!s) return; c.font = '700 21px "Cormorant Garamond", Georgia, serif'; const w = c.measureText(s).width + 34, y = M.on + 15; kutu(c, "rgba(24,4,8,.88)", W / 2 - w / 2, y, w, 33, 16); c.strokeStyle = "rgba(232,194,122,.8)"; c.lineWidth = 1.4; c.beginPath(); c.roundRect(W / 2 - w / 2, y, w, 33, 16); c.stroke(); c.fillStyle = "#ffeec0"; c.textAlign = "center"; c.fillText(s, W / 2, y + 23); }
function soz(c, W, M, s, a) { c.save(); c.globalAlpha = k01(a); c.font = '600 18px "Cormorant Garamond", Georgia, serif'; const w = Math.min(M === DIK ? 320 : 300, c.measureText(s).width + 28), x = M === DIK ? W / 2 - w / 2 : Math.min(W - w - 8, 392), y = M === DIK ? 138 : 122; kutu(c, "#fff6e0", x, y, w, 34, 12); if (M !== DIK) cokgen(c, "#fff6e0", [[x + 4, y + 12], [x - 14, y + 26], [x + 8, y + 24]]); else cokgen(c, "#fff6e0", [[W / 2 - 8, y + 32], [W / 2, y + 44], [W / 2 + 8, y + 32]]); c.fillStyle = "#3a1a10"; c.textAlign = "center"; c.fillText(s, x + w / 2, y + 23, w - 16); c.restore(); }
export const ucFincanAc = g => masaOyunu(g, { tur: "golgev", Y, bas: _t("Üç fincan, bir mühür"), iyi: _t("Mühür yine senin"), kotu: _t("Mühür sadrazamda kaldı"), cik: _t("Masadan kalk"), sure: 12 });
