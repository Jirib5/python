// mektupfilm.js (2.71): mektup yazma filmi (scenes.js, anim: "mektup"). Masa yukarıdan görünür: kamış kalem seçtiğin konunun kendi yazısını yazar, altına mührün basılır,
// kâğıt boyuna üçe katlanıp ipekle bağlanır; sonra avluda mektubu ulağa verirsin. Ulak onu alnına götürür, koynuna koyar.
// ex: { fast: menzil atlısı (hemen atlayıp çıkar), kime: HITAP'taki kişi, yazi: mektubun metni }
import { _t, LANG } from "./i18n.js";
import { ACTION_ANIMS, PARCA, gallopHorse } from "./anim.js";
import { drawFlat, kamera, flatHorse } from "./flat.js";
import * as M from "./mimari.js";
import { B as AV, ates } from "./sehzadeavlu.js";
import { kalemliEl } from "./elbuyuk.js";
import { daylight } from "./art.js";
import { lang, letterScript } from "./lang.js";
import { yolBoyu } from "./gecefilm.js";
import { TAKIM } from "./filmkit.js";
import { siradan } from "./atcins.js";
import { person, ME, flicker } from "./life.js";
import { S, hooks } from "./state.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, kat, rs } = M, { bubble, clamp01, ease, lerp } = PARCA, TAU = Math.PI * 2;
const YAZ = 3.05, MUHUR = 3.32, KATLA = 3.68, AVLUYA = 4.45;   // yazı biter · mühür basılır · kâğıt katlanır · avluya geçilir (saniye; film atlı ulakla 9.1, ulaksız 7.9 saniyedir)

// ============================================================ masa (1200 × 800; yirmi beş birim bir santim)
const K0 = [264, 96, 648, 624];   // kâğıt
function sedefSira(c, x0, y0, x1, y1, e) {   // sedef ve bağa kakma şerit: baklava sırası
  const dik = Math.abs(x1 - x0) < 1, boy = dik ? y1 - y0 : x1 - x0, n = Math.round(boy / (e * 1.02)), a = boy / n; c.save(); c.translate(x0, y0); if (dik) c.rotate(Math.PI / 2);
  kut(c, "#1c100a", 0, -e / 2 - 5, boy, e + 10); kut(c, "#d9cba6", 0, -e / 2 - 3, boy, 1.6); kut(c, "#d9cba6", 0, e / 2 + 1.4, boy, 1.6); kut(c, "#4a1e10", 0, -e / 2, boy, e);
  for (let i = 0; i < n; i++) { const x = i * a, t = rs(i * 7 + boy); cokgen(c, kat("#ece7dc", t > 0.6 ? "#c9dcd6" : "#ecd4cf", 0.5 * rs(i * 3 + 1)), [[x + a / 2, -e / 2 + 1], [x + a - 1, 0], [x + a / 2, e / 2 - 1], [x + 1, 0]]); cokgen(c, "rgba(255,255,255,.5)", [[x + a / 2, -e / 2 + 1], [x + a / 2 + 3, 0], [x + 1, 0]]); oval(c, "#6a2a16", x + a / 2, 0, a * 0.12, a * 0.12); }
  c.restore();
}
function masaDur(c) {
  // ceviz tabla: üç tahta, boydan boya damarlı
  kut(c, dusey(c, 0, 800, "#7d4d2b", [0.45, "#6b3e21"], [1, "#532d16"]), 0, 0, 1200, 800);
  for (const [i, [y0, y1]] of [[0, 268], [268, 541], [541, 800]].entries()) {
    c.save(); c.beginPath(); c.rect(0, y0, 1200, y1 - y0); c.clip(); kut(c, ["rgba(255,206,150,.05)", "rgba(30,10,2,.07)", "rgba(255,206,150,.03)"][i], 0, y0, 1200, y1 - y0);
    const g = [330 + i * 260, (y0 + y1) / 2 + 20 - i * 24]; c.lineCap = "round";   // damarlar bir budağın çevresinden kıvrılarak geçer
    for (let k = 0; k < 46; k++) { const y = y0 - 14 + k * (y1 - y0 + 28) / 45, d = y - g[1], s = Math.sign(d || 1) * 30 * Math.exp(-Math.abs(d) / 60); c.strokeStyle = k % 3 ? `rgba(44,20,8,${0.1 + rs(k + i * 50) * 0.18})` : `rgba(226,166,108,${0.06 + rs(k * 3 + i) * 0.1})`; c.lineWidth = 0.8 + rs(k * 5 + i * 9) * 2; c.beginPath(); c.moveTo(0, y + rs(k) * 5); c.bezierCurveTo(g[0] - 300, y - 4 + rs(k * 7) * 8, g[0] - 130, y + s, g[0], y + s); c.bezierCurveTo(g[0] + 130, y + s, g[0] + 320, y - 5 + rs(k * 9) * 9, 1200, y + rs(k * 11) * 6); c.stroke(); }
    oval(c, "rgba(38,16,6,.5)", g[0], g[1], 17, 8); oval(c, "rgba(96,52,24,.8)", g[0], g[1], 9, 4); c.restore(); if (i) { kut(c, "rgba(24,8,2,.7)", 0, y0 - 1, 1200, 2.4); kut(c, "rgba(255,210,160,.18)", 0, y0 + 1.6, 1200, 1.4); }
  }
  for (const [a, b, d, e] of [[0, 34, 1200, 34], [0, 766, 1200, 766], [34, 0, 34, 800], [1166, 0, 1166, 800]]) sedefSira(c, a, b, d, e, 26);
  // yazı altlığı: lacivert meşin, altın yaldız çerçeve
  const [x, y, w, h] = K0, P = 30; for (let i = 5; i > 0; i--) kut(c, "rgba(20,8,2,.09)", x - P - i * 2 + 5, y - P + 5 - i, w + P * 2 + i * 4, h + P * 2 + i * 3); c.fillStyle = dusey(c, y - P, y + h + P, "#24416a", "#16294a"); c.beginPath(); c.roundRect(x - P, y - P, w + P * 2, h + P * 2, 10); c.fill();
  c.strokeStyle = "#d2a648"; c.lineWidth = 2.6; c.strokeRect(x - P + 9, y - P + 9, w + P * 2 - 18, h + P * 2 - 18); c.lineWidth = 1; c.strokeRect(x - P + 14, y - P + 14, w + P * 2 - 28, h + P * 2 - 28);
  for (const [a, b] of [[x - P + 11, y - P + 11], [x + w + P - 11, y - P + 11], [x - P + 11, y + h + P - 11], [x + w + P - 11, y + h + P - 11]]) { oval(c, "#d2a648", a, b, 9, 9); oval(c, "#8a2430", a, b, 5, 5); }
  // sağda: divit (kalemlik ve hokkası), iki kamış kalem, fildişi makta ile kalemtıraş, meşin ciltli kitap
  { const X = 1000, g = yatay(c, X - 22, X + 22, "#8a6222", [0.32, "#f0cf7c"], [0.6, "#c4953c"], [1, "#6a4614"]); for (let i = 4; i > 0; i--) { c.fillStyle = "rgba(16,6,2,.1)"; c.beginPath(); c.roundRect(X - 20 - i + 7, 120 - i + 9, 40 + i * 2, 262 + i * 2, 20); c.fill(); } c.fillStyle = g; c.beginPath(); c.roundRect(X - 20, 118, 40, 262, 18); c.fill(); c.strokeStyle = "rgba(74,46,10,.8)"; c.lineWidth = 1.4; c.stroke();
    c.strokeStyle = "rgba(92,58,14,.75)"; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { const v = 186 + i * 20; c.beginPath(); c.moveTo(X - 13, v); c.quadraticCurveTo(X, v - 10, X + 13, v); c.quadraticCurveTo(X, v + 10, X - 13, v); c.stroke(); } kut(c, "#6a4614", X - 20, 172, 40, 3); kut(c, "#6a4614", X - 20, 366, 40, 3);
    oval(c, "rgba(16,6,2,.35)", X + 8, 142, 44, 44); oval(c, "#7a5418", X, 132, 42, 42); oval(c, "#f2d488", X - 1, 130, 39, 39); oval(c, "#b98a34", X, 131, 33, 33); oval(c, "#1a0e0a", X, 131, 26, 26); oval(c, "#3a2620", X - 2, 128, 21, 20); for (let i = 0; i < 16; i++) cizgi(c, "rgba(12,6,6,.8)", 2.4, [X - 14 + rs(i) * 28, 118 + rs(i * 3) * 26], [X - 14 + rs(i * 5) * 28, 118 + rs(i * 7) * 26]); oval(c, "rgba(255,255,255,.4)", X - 9, 121, 5, 3); }   // hokka: içinde mürekkebi emmiş ham ipek
  for (const [a, b, d, e, r] of [[1052, 112, 1090, 340, "#a8743a"], [1098, 100, 1112, 330, "#8a5a28"]]) { cizgi(c, "rgba(16,6,2,.28)", 9, [a + 6, b + 8], [d + 6, e + 8]); cizgi(c, koyu(r, 0.42), 10, [a, b], [d, e]); cizgi(c, r, 7.4, [a, b], [d, e]); cizgi(c, "rgba(255,226,170,.55)", 1.6, [a - 1.6, b], [d - 1.6, e]); for (const k of [0.3, 0.66]) cizgi(c, koyu(r, 0.4), 8.4, [a + (d - a) * k, b + (e - b) * k], [a + (d - a) * (k + 0.012), b + (e - b) * (k + 0.012)]); const L = Math.hypot(d - a, e - b), ux = (d - a) / L, uy = (e - b) / L; cokgen(c, "#e6cc94", [[a - uy * 3.6, b + ux * 3.6], [a + uy * 3.6, b - ux * 3.6], [a - ux * 24, b - uy * 24]]); cizgi(c, "#140a06", 3, [a - ux * 24, b - uy * 24], [a - ux * 15, b - uy * 15]); }
  { c.save(); c.translate(1044, 432); c.rotate(-0.16); kut(c, "rgba(16,6,2,.25)", -56, -11, 124, 34); c.fillStyle = dusey(c, -18, 16, "#fbf4e2", "#dccba6"); c.beginPath(); c.roundRect(-62, -17, 124, 33, 7); c.fill(); c.strokeStyle = "#a8905e"; c.lineWidth = 1.2; c.stroke(); kut(c, "#c9b68a", -40, -4, 34, 8); for (let i = 0; i < 5; i++) oval(c, "#b8a274", 14 + i * 9, 0, 3, 5.6); c.restore();
    c.save(); c.translate(1056, 474); c.rotate(-0.1); kut(c, "rgba(16,6,2,.25)", -50, 3, 116, 12); c.fillStyle = "#c9d2d8"; c.beginPath(); c.moveTo(-56, 0); c.quadraticCurveTo(-30, -8, 4, -6); c.lineTo(4, 5); c.closePath(); c.fill(); cizgi(c, "#8f9aa4", 1, [-50, 0], [4, -1]); kut(c, "#a8341e", 4, -7, 58, 13); kut(c, "#e0b65a", 4, -7, 5, 13); kut(c, "#e0b65a", 58, -7, 5, 13); c.restore(); }
  { c.save(); c.translate(1062, 622); c.rotate(0.1); for (let i = 5; i > 0; i--) kut(c, "rgba(16,6,2,.09)", -78 - i + 8, -100 - i + 10, 156 + i * 2, 208 + i * 2); kut(c, "#efe2c2", -76, -98, 156, 206); kut(c, dusey(c, -104, 104, "#8a2a24", "#5e1614"), -80, -104, 156, 208); c.strokeStyle = "#d9ac4e"; c.lineWidth = 2.6; c.strokeRect(-70, -94, 136, 188); c.lineWidth = 1; c.strokeRect(-64, -88, 124, 176);
    const sem = (r, a, b) => { c.fillStyle = r; c.beginPath(); for (let i = 0; i <= 48; i++) { const z = i / 48 * TAU, q = 1 + 0.07 * Math.cos(z * 12); c[i ? "lineTo" : "moveTo"](-2 + Math.cos(z) * a * q, Math.sin(z) * b * q); } c.fill(); }; sem("#d9ac4e", 31, 50); sem("#5e1614", 26, 44); for (let i = 0; i < 6; i++) { const z = i / 6 * TAU; oval(c, "#d9ac4e", -2 + Math.cos(z) * 13, Math.sin(z) * 22, 5, 7, z); } oval(c, "#d9ac4e", -2, 0, 5, 7); for (const s of [-1, 1]) oval(c, "#d9ac4e", -2, s * 62, 6, 9); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.fillStyle = "#d9ac4e"; c.beginPath(); c.moveTo(-2 + a * 62, b * 88); c.lineTo(-2 + a * 32, b * 88); c.quadraticCurveTo(-2 + a * 46, b * 74, -2 + a * 62, b * 52); c.fill(); } c.restore(); }
  // solda: ipek mektup kesesi, mühür ile mürekkebi, kum kabı
  { c.save(); c.translate(150, 178); c.rotate(-0.12); for (let i = 5; i > 0; i--) { c.fillStyle = "rgba(16,6,2,.09)"; c.beginPath(); c.roundRect(-50 - i + 7, -92 - i + 10, 100 + i * 2, 186 + i * 2, 12); c.fill(); } c.fillStyle = yatay(c, -52, 52, "#7a1626", [0.35, "#b83246"], [0.7, "#8f1f32"], [1, "#5e0e1c"]); c.beginPath(); c.moveTo(-40, -92); c.quadraticCurveTo(0, -84, 40, -92); c.quadraticCurveTo(54, -40, 50, 80); c.quadraticCurveTo(46, 94, 30, 94); c.lineTo(-30, 94); c.quadraticCurveTo(-46, 94, -50, 80); c.quadraticCurveTo(-54, -40, -40, -92); c.fill();
    for (const [a, b] of [[0, -26], [-24, 22], [24, 22], [0, 66]]) { for (let i = 0; i < 5; i++) { const z = i / 5 * TAU - 1.57; oval(c, "#e3bb5e", a + Math.cos(z) * 9, b + Math.sin(z) * 9, 5, 3.6, z); } oval(c, "#fbe9b0", a, b, 3.4, 3.4); } cizgi(c, "#e3bb5e", 5, [-46, -62], [0, -56], [46, -62]); cizgi(c, "#e3bb5e", 3, [40, -60], [66, -34], [58, 4]); oval(c, "#e3bb5e", 58, 10, 6, 9); for (let i = -2; i < 3; i++) cizgi(c, "#c9962e", 1.8, [58 + i * 1.6, 16], [58 + i * 3, 38]); for (let i = 0; i < 6; i++) cizgi(c, "rgba(60,6,16,.4)", 2, [-34 + i * 13, -88], [-30 + i * 12, -68]); c.restore(); }
  { oval(c, "rgba(16,6,2,.3)", 158, 372, 42, 40); oval(c, "#8a6222", 150, 362, 40, 40); oval(c, "#e2b75a", 149, 360, 37, 37); oval(c, "#241612", 150, 361, 29, 29); oval(c, "#3a2620", 146, 356, 19, 15); }
  { const X = 152, Y = 486; oval(c, "rgba(16,6,2,.3)", X + 8, Y + 10, 46, 44); oval(c, "#4e2a12", X, Y, 45, 45); oval(c, "#94602e", X - 1, Y - 2, 41, 41); oval(c, "#6e401c", X, Y - 1, 32, 32); oval(c, "#a8743a", X - 1, Y - 3, 28, 28); for (let i = 0; i < 12; i++) { const z = i / 12 * TAU; oval(c, "#2a1408", X - 1 + Math.cos(z) * 18, Y - 3 + Math.sin(z) * 18, 3, 3); } for (let i = 0; i < 6; i++) { const z = i / 6 * TAU; oval(c, "#2a1408", X - 1 + Math.cos(z) * 8, Y - 3 + Math.sin(z) * 8, 2.6, 2.6); } for (let i = 0; i < 26; i++) oval(c, "rgba(226,200,140,.8)", X - 34 + rs(i) * 92, Y + 42 + rs(i * 3) * 24, 1.2, 1.2); }   // rıhdan: yazıyı kurutan ince kum
  { const X = 150, Y = 642; oval(c, "rgba(16,6,2,.32)", X + 9, Y + 11, 62, 60); oval(c, "#7a5418", X, Y, 60, 60); c.fillStyle = yatay(c, X - 58, X + 58, "#a87a2a", [0.35, "#f6da92"], [0.7, "#c89a3e"], [1, "#7a5418"]); c.beginPath(); c.arc(X, Y - 1, 57, 0, TAU); c.fill(); oval(c, "#a87a2a", X, Y, 43, 43); oval(c, "#e6c06a", X, Y - 1, 40, 40); oval(c, "#8a6222", X, Y, 25, 25); oval(c, "#d9ac4e", X, Y - 1, 22, 22); oval(c, "#f6ecd2", X, Y - 1, 17, 17); oval(c, "#fffaf0", X - 3, Y - 4, 10, 10); oval(c, "#2a1810", X, Y - 1, 2.4, 2.4); }   // şamdan, tepeden
}
// aharlı kâğıt: kenarında altın serpme ve cetvel; tepede küçük bir altın çiçek
function kagitCiz(c) {
  const [x, y, w, h] = K0; kut(c, dusey(c, y, y + h, "#f8efd6", [0.5, "#f3e7c8"], [1, "#e9d9b2"]), x, y, w, h); for (let i = 0; i < 70; i++) kut(c, i % 2 ? "rgba(150,116,60,.07)" : "rgba(255,255,255,.14)", x + rs(i) * (w - 60), y + rs(i * 3) * h, 24 + rs(i * 5) * 40, 1);
  for (let i = 0; i < 230; i++) { const u = rs(i * 3 + 1), v = rs(i * 7 + 2), k = i % 4, d = Math.pow(rs(i * 11), 1.6) * 40, a = k < 2 ? x + u * w : k === 2 ? x + d : x + w - d, b = k > 1 ? y + v * h : k ? y + d : y + h - d, e = 1.2 + rs(i * 5) * 2.4; cokgen(c, i % 3 ? "#d9ac4e" : "#f0d48a", [[a - e, b], [a, b - e * 0.7], [a + e, b + e * 0.2], [a, b + e]]); }
  c.strokeStyle = "#c9962e"; c.lineWidth = 3; c.strokeRect(x + 26, y + 26, w - 52, h - 52); c.strokeStyle = "#24508f"; c.lineWidth = 1.2; c.strokeRect(x + 31, y + 31, w - 62, h - 62);
  { const X = x + w / 2, Y = y + 26; oval(c, "#f3e7c8", X, Y, 34, 13); for (const s of [-1, 1]) { oval(c, "#c9962e", X + s * 20, Y, 9, 4.4); oval(c, "#24508f", X + s * 33, Y, 3, 3); } for (let i = 0; i < 6; i++) { const z = i / 6 * TAU; oval(c, "#c9962e", X + Math.cos(z) * 8, Y + Math.sin(z) * 8, 5, 3.4, z); } oval(c, "#a8242e", X, Y, 3.8, 3.8); }
  c.strokeStyle = "rgba(120,90,46,.4)"; c.lineWidth = 1; c.strokeRect(x, y, w, h);
}

// ============================================================ yazı: hitap, konunun kendi metni, imza
const HITAP = {
  sokollu: [_t("Devletlü Sadrazam Paşa hazretlerine"), () => S.p.name],
  murad: [_t("Ağabeyim Şehzade Murad'a"), () => _t`Kardeşin ${S.p.given}`],
  ismihan: [_t("Ablam İsmihan Sultan'a"), () => _t`Kardeşin ${S.p.given}`],
  baba: [_t("Padişahım, babam Sultan Selim'e"), () => _t`Oğlunuz ${S.p.given}`],
  ana: [_t("Hüsrev'in anacığına"), () => _t("Ferhad")],
};
const YAZI = '"Cormorant Garamond", Spectral, Georgia, serif', EN = 536, SOL = 320, BAS = 268;
let dizgi = null;
function diz(c, ex) {   // satırlara böler; sığmazsa harfi küçültür
  const dil = lang(), an = [dil, ex.kime, ex.yazi].join("|"); if (dizgi && dizgi.an === an) return dizgi; const H = HITAP[ex.kime] || HITAP.murad, K = letterScript(dil), ozel = dil !== LANG || !ex.yazi, font = ozel ? K.font : YAZI, it = ozel ? K.italic : true, bas = ozel ? K.head : H[0], imza = ozel ? S.p.given : H[1]();
  const L = ozel ? (ex.kime === "murad" || !ex.kime ? K.lines : [K.lines[1], K.lines[2], K.lines[5]]) : null, f = (F, k = 0) => `${it && !k ? "italic " : ""}${k ? 700 : 500} ${F}px ${font}`; let son;
  for (const F of [46, 43, 40, 37, 34, 31, 28]) {
    c.font = f(F); let R; if (L) R = L; else { R = []; let s = ""; for (const k of ex.yazi.split(" ")) { const y = s ? s + " " + k : k; if (s && c.measureText(y).width > EN) { R.push(s); s = k; } else s = y; } R.push(s); }
    const en = R.map(q => c.measureText(q).width), ust = Math.max(...en), sat = F * 1.36; son = { an, F, sat, R, en, k: Math.min(1, EN / ust), rtl: ozel && K.rtl, f, bas, imza }; if (ust <= EN + 1 && BAS + sat * (R.length - 1) + F * 1.75 < 682) break;
  }
  c.font = f(41, 1); son.basEn = Math.min(EN, c.measureText(bas).width); c.font = f(son.F * 0.98); son.imzaEn = c.measureText(imza).width; return dizgi = son;
}
// yazının p (0…1) kadarı görünür; kalemin ucunu döndürür
function yaziCiz(c, D, p) {
  const orta = K0[0] + K0[2] / 2, T = [{ s: D.bas, x: orta - D.basEn / 2, y: 206, w: D.basEn, f: D.f(41, 1), r: "#8a1f2e" }, ...D.R.map((s, i) => ({ s, x: D.rtl ? SOL + EN - D.en[i] * D.k : SOL, y: BAS + i * D.sat, w: D.en[i] * D.k, f: D.f(D.F), r: "#2a1710" }))], sy = BAS + (D.R.length - 1) * D.sat + D.F * 1.62; T.push({ s: D.imza, x: D.rtl ? SOL : SOL + EN - D.imzaEn, y: sy, w: D.imzaEn, f: D.f(D.F * 0.98), r: "#2a1710" });
  const top = T.reduce((n, q) => n + q.w + 40, 0); let kal = p * top, uc = null; c.textAlign = "left"; c.textBaseline = "alphabetic";
  for (const q of T) {
    if (kal <= 0) break; const u = Math.min(1, kal / q.w), g = q.w * u; kal -= q.w + 40; c.save(); c.beginPath(); c.rect(D.rtl ? q.x + q.w - g - 3 : q.x - 3, q.y - 60, u < 1 ? g + 3 : g + 12, 90); c.clip(); c.direction = D.rtl ? "rtl" : "ltr"; c.font = q.f; c.fillStyle = q.r; const m = c.measureText(q.s).width; c.translate(D.rtl ? q.x + q.w : q.x, q.y); c.scale(q.w / m, 1); c.textAlign = D.rtl ? "right" : "left"; c.fillText(q.s, 0, 0); c.restore(); uc = [D.rtl ? q.x + q.w - g : q.x + g, q.y - 4];
  }
  return { uc: uc || [T[0].x, T[0].y], imza: [D.rtl ? SOL + EN - 90 : SOL + 78, Math.min(sy - 2, 640)] };
}
function muhurIzi(c, x, y, a) {   // is mürekkebiyle basılmış küçük mühür: adın ve iki lale
  c.save(); c.translate(x, y); c.rotate(-0.08); c.globalAlpha = a; c.strokeStyle = "#241410"; c.lineWidth = 4.4; c.beginPath(); c.ellipse(0, 0, 46, 33, 0, 0, TAU); c.stroke(); c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 0, 39, 26.5, 0, 0, TAU); c.stroke();
  c.fillStyle = "#241410"; c.font = `700 19px ${YAZI}`; c.textAlign = "center"; c.textBaseline = "middle"; const s = S.p.given, m = c.measureText(s).width; c.save(); if (m > 62) c.scale(62 / m, 1); c.fillText(s, 0, 1); c.restore();
  for (const k of [-1, 1]) { oval(c, "#241410", 0, k * 17, 3.2, 4.6); for (const q of [-1, 1]) { oval(c, "#241410", q * 6, k * 16, 2, 4, q * k * 0.5); oval(c, "#241410", q * 14, k * 14, 1.6, 1.6); } } c.globalAlpha = 1; for (let i = 0; i < 26; i++) oval(c, "rgba(243,231,200,.55)", -44 + rs(i * 3) * 88, -31 + rs(i * 7) * 62, 0.6 + rs(i) * 1.5, 0.6 + rs(i * 5)); c.restore();
}

// ---------- katlama: sağ kanat ortaya, sol kanat onun üstüne; sonra kırmızı ipek bağ
function golgeli(c, x, y, w, h, k = 1) { for (let i = 5; i > 0; i--) kut(c, `rgba(18,6,2,${0.07 * k})`, x + 7 - i * 1.6, y + 10 - i * 1.6, w + i * 3.2, h + i * 3.2); }
const KY = K0[2] / 3;
function kagitKatli(c, q, bag, icerik) {   // q: 0 açık … 1 sağ kanat kapandı … 2 sol kanat kapandı
  const [x, y, w, h] = K0, a = Math.cos(Math.PI * clamp01(q)), b = Math.cos(Math.PI * clamp01(q - 1)), sagda = Math.max(0, a), solda = Math.max(0, b);
  golgeli(c, x + KY - KY * solda, y, KY * (1 + solda + sagda), h, 1);
  const parca = (x0, mentese, k) => { c.save(); c.translate(mentese, 0); c.scale(k, 1); c.translate(-mentese, 0); c.beginPath(); c.rect(x0, y - 1, KY, h + 2); c.clip(); icerik(); kut(c, `rgba(60,34,12,${0.34 * (1 - Math.abs(k))})`, x0, y, KY, h); c.restore(); };
  const arka = (x0, en, koy) => { if (en < 1) return; kut(c, yatay(c, x0, x0 + en, "#efe2c0", [0.5, "#f7eed6"], [1, "#e6d6b0"]), x0, y, en, h); kut(c, `rgba(60,34,12,${koy})`, x0, y, en, h); c.strokeStyle = "rgba(120,90,46,.55)"; c.lineWidth = 1.2; c.strokeRect(x0, y, en, h); };
  parca(x + KY, x + KY, 1); if (a > 0) parca(x + KY * 2, x + KY * 2, a); else arka(x + KY * 2 + KY * a, -KY * a, 0.24 * (1 + a)); if (b > 0) parca(x, x + KY, b); else { golgeli(c, x + KY, y, -KY * b, h, 0.5); arka(x + KY, -KY * b, 0.24 * (1 + b)); }
  if (bag > 0) {   // ipek bağ ve düğümü
    const X = x + KY, Y = y + h * 0.5, g = KY * bag; kut(c, "rgba(40,10,10,.25)", X + (KY - g) / 2, Y - 5, g, 20); kut(c, dusey(c, Y - 9, Y + 9, "#d8485a", [0.5, "#b0222e"], [1, "#7a1220"]), X + (KY - g) / 2, Y - 9, g, 18); if (bag > 0.7) { const z = (bag - 0.7) / 0.3, m = X + KY / 2; for (const s of [-1, 1]) { c.fillStyle = s < 0 ? "#c23446" : "#a81e30"; c.beginPath(); c.moveTo(m, Y); c.bezierCurveTo(m + s * 16 * z, Y - 30 * z, m + s * 46 * z, Y - 24 * z, m + s * 40 * z, Y - 4); c.bezierCurveTo(m + s * 34 * z, Y + 10 * z, m + s * 14, Y + 6, m, Y); c.fill(); cizgi(c, "#a81e30", 9 * z, [m, Y + 2], [m + s * 14 * z, Y + 30 * z], [m + s * 22 * z, Y + 58 * z]); } oval(c, "#8f1626", m, Y, 10, 9); oval(c, "#e06a78", m - 3, Y - 3, 3.4, 2.4); }
  }
}
function masaSahnesi(ctx, w, h, m, t, ex) {
  const D = diz(ctx, ex), gun = daylight(m), p = clamp01(t / YAZ), orta = ease((t - YAZ) / 0.5); ctx.fillStyle = "#3a1e10"; ctx.fillRect(0, 0, w, h);
  // kamera: yazılan satırı izler, sonra bütün kâğıda çekilir
  const s = Math.max(w / 1000, h / 800) * (1 + 0.012 * Math.min(1, t / YAZ)), vh = h / s, satir = 206 + p * (BAS + D.R.length * D.sat - 206), ust = lerp(Math.max(20, Math.min(792 - vh, satir - vh * 0.5)), Math.max(8, Math.min(792 - vh, 408 - vh / 2)), orta);
  ctx.save(); ctx.translate(w / 2 - 588 * s, -ust * s); ctx.scale(s, s); ctx.save(); M.sabit(ctx, "mektupmasa", 1200, 800, masaDur); ctx.restore();
  // gündüz: soldaki kafesli pencereden masaya düşen ışık
  const isikAk = k => { if (gun > 0.45) M.sabit(ctx, "mektupisik" + k, 1200, 800, c => { c.globalAlpha = k; const g = c.createLinearGradient(-40, 260, 900, 20); g.addColorStop(0, "rgba(255,236,196,0)"); g.addColorStop(0.2, "rgba(255,236,196,.17)"); g.addColorStop(0.6, "rgba(255,236,196,.13)"); g.addColorStop(1, "rgba(255,236,196,0)"); c.fillStyle = g; c.fillRect(0, 0, 1200, 800); c.globalCompositeOperation = "destination-out"; c.globalAlpha = 1; c.strokeStyle = "rgba(0,0,0,.62)"; c.lineWidth = 12; c.beginPath(); for (let i = -14; i < 30; i++) { c.moveTo(i * 74, 0); c.lineTo(i * 74 + 520, 800); c.moveTo(i * 74 + 300, 0); c.lineTo(i * 74 - 30, 800); } c.stroke(); }); };
  isikAk(1);
  let uc = [588, 206], iz = [400, 640]; const muh = clamp01((t - MUHUR) / 0.05), icerik = () => { kagitCiz(ctx); const r = yaziCiz(ctx, D, p); uc = r.uc; iz = r.imza; if (t >= MUHUR) muhurIzi(ctx, ...iz, 0.9 * muh); };
  const q = 2 * clamp01((t - KATLA) / 0.5), k = q < 1 ? ease(q) : 1 + ease(q - 1); if (t < KATLA) { golgeli(ctx, ...K0); icerik(); } else kagitKatli(ctx, k, ease((t - KATLA - 0.5) / 0.22), icerik);
  if (t < KATLA) isikAk(0.5);
  // el: önce kalemle, sonra mühürle
  const el = { skin: ME.skin, yen: ME.yaka === "kol" ? ME.yen : ME.robe, trim: ME.trim };
  if (t < YAZ + 0.14) { const c = ease((t - YAZ) / 0.14), a = Math.sin(t * 33) * 3.4 * (1 - c), b = Math.sin(t * 21) * 2.6; kalemliEl(ctx, uc[0] + b + c * 150, uc[1] + a + c * 190, 205, el); }
  else if (t < KATLA + 0.12) { const g = ease((t - YAZ - 0.12) / (MUHUR - YAZ - 0.12)), d = ease((t - MUHUR - 0.12) / 0.34), a = t < MUHUR ? (1 - g) : d; kalemliEl(ctx, iz[0] + a * 420, iz[1] + 6 + a * 330 - (t < MUHUR ? 26 * (1 - Math.pow(g, 4)) : 20 * Math.min(1, d * 4)), 205, { ...el, alet: "muhur" }); }
  // gece: masayı mum aydınlatır
  if (gun < 0.75) { const a = (0.75 - gun) / 0.75, X = 150, Y = 641; ctx.save(); ctx.globalCompositeOperation = "multiply"; const g = ctx.createRadialGradient(X + 260, Y - 180, 120, X + 260, Y - 180, 980); g.addColorStop(0, `rgba(255,226,176,${a})`); g.addColorStop(0.4, `rgba(214,156,110,${a})`); g.addColorStop(1, `rgba(84,58,70,${a})`); ctx.fillStyle = g; ctx.fillRect(-100, -100, 1500, 1100); ctx.restore(); isik(ctx, X, Y, 300, "255,190,96", 0.3 * a); isik(ctx, X, Y, 60, "255,236,180", 0.8 * a); const f = flicker(t); oval(ctx, "#ffb648", X + 2, Y - 3, 8, 11 * f); oval(ctx, "#fff6d2", X + 1, Y - 2, 4, 6 * f); }
  ctx.restore();
}

// ============================================================ avlu: mektup elden ele geçer
const BOY = y => (y - 476) * 0.771, UY = 752, UX = 640, SX = 756, CIKIS = yolBoyu([[-1.42, 8.1], [-1.3, 10.4], [-1, 13.6], [-0.6, 16.4], [0.6, 18.8], [3.4, 20.4], [8, 21]]), ATX = AV.P(-1.42, 0, 8.1)[0];
const GEL = 0.55, OP = [0.95, 1.75], KOY = [1.75, 2.1], GIT = [2.06, 2.7], BIN = [2.66, 2.94], KALK = 3.02;   // avluya geçildikten sonra, saniye
function mektupElde(c, x, y, s, a, k = 1) {   // üçe katlanmış uzun kâğıt, ortasında kırmızı ipek
  const u = s * 0.15 * k, v = s * 0.052 * k; c.save(); c.translate(x, y); c.rotate(a); kut(c, "#d3bf90", -u / 2, -v / 2 + v * 0.22, u, v); kut(c, "#f8efd6", -u / 2, -v / 2, u, v); c.strokeStyle = "rgba(110,82,40,.8)"; c.lineWidth = Math.max(0.7, s * 0.004); c.strokeRect(-u / 2, -v / 2, u, v); c.beginPath(); c.moveTo(-u / 2, -v * 0.14); c.lineTo(u / 2, -v * 0.14); c.stroke(); kut(c, "#b0222e", -s * 0.007, -v / 2, s * 0.014, v * 1.16); oval(c, "#8f1626", 0, 0, s * 0.011, s * 0.011); c.restore();
}
function avluSahnesi(ctx, w, h, m, t, u, ex) {
  const hizli = !!ex.fast, at = siradan(6), U = { ...(hooks.kucuk ? hooks.kucuk("ulak") : { robe: "#7a4a22", hat: "kulah" }), kim: undefined, beard: null, biyik: "#2a1a10", sade: true, seed: 4 }, ben = { ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined, kal: true };
  // kamera: önce üçü yan yana, ulak atlayınca kapıyı da görecek kadar açılır
  const ac = hizli ? ease((u - KALK + 0.75) / 1) : 0, X0 = lerp(304, 290, ac), X1 = lerp(876, 900, ac), Y0 = lerp(478, 372, ac), s0 = Math.min(w / (X1 - X0), h / (796 - Y0)), kam = kamera(s0, w / 2 - s0 * (X0 + X1) / 2, h - s0 * 798);
  const d = !hizli || u < KALK ? 0 : u < KALK + 0.9 ? 5 * (u - KALK) * (u - KALK) : 4.05 + 9 * (u - KALK - 0.9), atli = () => { const [X, Z] = CIKIS(d), [x, y] = AV.P(X, 0, Z); return { x, y, Z, s: 1.9 * AV.m(Z) }; };
  let bas = null; const atCiz = c => { const A = atli(), R = U; if (d > 0.25) { gallopHorse(c, A.x, A.y - 0.21 * A.s, A.s, d / 8, { dir: 1, ...at, speed: 9, tack: TAKIM.aga, rider: R }); if (u - KALK > 0.2) for (let i = 0; i < 7; i++) { const q = (t * 1.7 + i / 7) % 1; oval(c, `rgba(216,196,156,${0.36 * (1 - q)})`, A.x - A.s * (0.4 + q * 0.8), A.y - A.s * (0.02 + q * 0.12), A.s * (0.07 + q * 0.14), A.s * (0.04 + q * 0.08)); } } else flatHorse(c, A.x, A.y, A.s, t, { dir: 1, ...at, tack: TAKIM.aga, rider: hizli && u >= BIN[1] ? R : null }); if (hizli && u >= BIN[1]) bas = [A.x + A.s * 0.08, A.y - A.s * 1.36]; };
  const film = c => {
    if (c.day < 0.45) { const [x, y, k] = ates(ctx, t, 3.5, 12.5); c.kor = [x, y, k]; c.lamps.push([x, y - 16, 200], [660, 650, 170]); }
    const s = BOY(UY), A = atli(), gitti = hizli && u > GIT[0], y0 = 726, mounted = hizli && u >= BIN[1];
    // ulak atının öbür yanından (solundan) biner: önce atın ardına geçer, sonra eyere yükselir
    if (gitti && !mounted) { const a = clamp01((u - GIT[0]) / (GIT[1] - GIT[0])), b = ease((u - BIN[0]) / (BIN[1] - BIN[0])), x = lerp(UX, ATX + 6, ease((a - 0.1) / 0.9)), y = lerp(UY, y0, ease(a / 0.3)), q = BOY(y), yur = a < 1; person(ctx, x, y - b * q * 0.42, q, { ...U, act: yur ? "walk" : "bend", run: yur, t: yur ? (UX - x + (UY - y) * 0.8) / (0.476 * q * 1.35) : 0.4, dir: yur ? -1 : 1, kal: true }); atCiz(ctx); bas = [x, y - b * q * 0.42 - q * 1.1]; }
    else if (A.Z < 16) atCiz(ctx);
    if (!gitti) {   // ulak ayakta: eğilir, mektubu iki eliyle alıp alnına götürür, koynuna koyar
      const op = Math.min(ease((u - OP[0]) / 0.28), 1 - ease((u - OP[1] + 0.12) / 0.3)), koy = ease((u - KOY[0]) / 0.22), al = ease((u - 0.5) / 0.22), son = u > KOY[1], el = son ? [0.02, -0.665] : koy > 0 ? [lerp(0.17, 0.045, koy), lerp(-0.92, -0.655, koy)] : [lerp(lerp(0.05, 0.27, al), 0.19, op), lerp(lerp(-0.5, -0.6, al), -0.93, op)], L = UX + el[0] * s, T = UY + el[1] * s;
      person(ctx, UX, UY, s, { ...U, act: "stand", t, dir: 1, kal: true, look: 1, expr: op > 0.4 ? "uyku" : "sakin", armTo: el, frontPose: son ? "open" : "fist", backTo: son || koy > 0.4 ? [-0.03, -0.495] : [lerp(-0.02, el[0] - 0.075, al), lerp(-0.5, el[1] + 0.012, al)] });
      if (u > 0.78 && koy < 0.95) mektupElde(ctx, L + (op > 0.02 ? -s * 0.03 : s * 0.015), T - s * 0.012, s, -0.06, 1 - koy * 0.55); bas = [UX, UY - s * 1.1];
    }
    // sen: son adımlar, sonra mektubu uzatırsın; giden atlının ardından bakarsın
    { const g = clamp01(u / GEL), x = SX + 116 * (GEL - Math.min(GEL, u)), y = 757, q = BOY(y), yur = u < GEL, ver = ease((u - 0.36) / 0.2), cek = ease((u - 0.92) / 0.25), el = yur ? [0.16, -0.56] : [lerp(lerp(0.16, 0.27, ver), 0.035, cek), lerp(lerp(-0.56, -0.6, ver), -0.5, cek)];
      person(ctx, x, y, q, { ...ben, act: yur ? "walk" : "stand", t: yur ? (SX + 80 - x) / (0.476 * q) : t, dir: -1, look: 1, expr: g < 1 ? "sakin" : u > 3.3 ? "dusunceli" : "gururlu", armTo: el, frontPose: cek > 0.9 ? "rest" : "fist", backTo: cek > 0.5 ? [-0.03, -0.495] : [-0.05, -0.5] }); if (u <= 0.78) mektupElde(ctx, x - (el[0] + 0.015) * q, y + (el[1] - 0.012) * q, q, 0.06); }
  };
  const M2 = drawFlat(ctx, w, h, m, "avlu", { t, kam, kapi: 1, noTalk: 1, film, disi: c => { if (atli().Z >= 16) atCiz(c.ctx); }, ust: c => { if (c.kor) { const [x, y, k] = c.kor; M.alevGur(ctx, x, y + 3, k * 0.74, k * 0.95, t, { n: 6 }); } } });
  if (bas && u > 1.15) { const p = M2.P(...bas); bubble(ctx, p[0], p[1], hizli ? _t("Hemen yola çıkıyorum, şehzadem!") : _t("Emredersiniz, şehzadem."), clamp01((u - 1.15) * 4) * (1 - clamp01((u - 3.7) * 3)), Math.max(13, Math.min(w, h) * 0.042)); }
}

export function mektupFilm(ctx, w, h, m, t, look, ex = {}) {
  if (t < AVLUYA) masaSahnesi(ctx, w, h, m, t, ex); else avluSahnesi(ctx, w, h, m, t, t - AVLUYA, ex);
  const k = Math.max(0, 1 - Math.abs(t - AVLUYA) / 0.22); if (k > 0) { ctx.fillStyle = `rgba(16,6,8,${k})`; ctx.fillRect(0, 0, w, h); }
}
ACTION_ANIMS.mektup = mektupFilm;
