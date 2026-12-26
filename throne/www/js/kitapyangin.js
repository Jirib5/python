// Kütüphane yanıyor (2.58): Enderun kütüphanesinde gece yangını. Kabuk elmasa.js masaOyunu.
//  Rafa dokun: yanıyorsa kova savrulur, yanmıyorsa ve kitap parlıyorsa kitap kurtulur. Alev komşu rafa sıçrar, yanan raf kül olur. Kovalar elden ele gelir: en çok dört tane birikir.
//  O.R[i] = { f: alev 0–1, h: yanma payı 0–1, k: kitap rengi ya da 0 }
import { _t } from "./i18n.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { person } from "./life.js";
import { padisahFigur } from "./sehzadeler.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { k01, has } from "./canli.js";
import { logEv } from "./realm.js";
import { courtFx as fx } from "./court.js";

export const HEDEF = 10, KAYIP = 3, SURE = 70; const KOVA = 0.8, TOP = 4, KR = ["#ffd45a", "#6fd0e8", "#f08ab8", "#9be07a"], SIRT = ["#7a2a34", "#2f5a4a", "#34507a", "#8a6a2c", "#5a3468", "#8a4a2a"];
const Y = {
  kur(O) {
    const [W, H] = O.b, dik = H > W; O.dik = dik; O.sut = dik ? 3 : 4; O.sat = dik ? 4 : 3; O.gx = dik ? 28 : 96; O.gy = dik ? 100 : 62; O.gw = (W - O.gx * 2) / O.sut; O.gh = dik ? 82 : 62;
    if (!O.R) { O.R = Array.from({ length: 12 }, () => ({ f: 0, h: 0, k: 0 })); O.R[5].f = 0.5; O.R[8].f = 0.3; O.R[2].k = KR[0]; O.R[7].k = KR[1]; O.kurt = 0; O.kayip = 0; O.kova = 3; O.kt = 0; O.sn = 0; O.kitT = 3; O.korT = 4; O.P = []; O.U = []; }
  },
  yer: (O, i) => [O.gx + (i % O.sut) * O.gw, O.gy + Math.floor(i / O.sut) * O.gh], hedef: (O, i) => { const [x, y] = Y.yer(O, i); return [x + O.gw / 2, y + O.gh / 2]; },
  ipucu(O) { const i = O.R.findIndex(r => r.f > 0.15), j = O.R.findIndex(r => r.k && r.f < 0.15); return [Y.hedef(O, i < 0 ? 0 : i), Y.hedef(O, j < 0 ? 0 : j)]; },
  bas(O, x, y) { const s = Math.floor((x - O.gx) / O.gw), t = Math.floor((y - O.gy) / O.gh); if (s < 0 || t < 0 || s >= O.sut || t >= O.sat) return; Y.dokun(O, t * O.sut + s); },
  dokun(O, i) {
    const r = O.R[i], [x, y] = Y.hedef(O, i); if (r.h >= 1) return; if (r.f >= 0.15) { if (O.kova < 1) { sound("olmaz"); return; } O.kova--; r.f = Math.max(0, r.f - 0.7); O.P.push({ t: O.t, x, y, s: 1 }); O.at = O.t; O.yn = x; sound("pour"); titre(12); if (r.f < 0.15) r.f = 0; return; }
    if (r.k) { O.U.push({ t: O.t, x, y, k: r.k }); r.k = 0; O.kurt++; sound("page"); titre(10); if (O.kurt >= HEDEF) O.bit(true); return; }
    if (O.kova < 1) return; O.kova--; O.P.push({ t: O.t, x, y, s: 1 }); O.at = O.t; O.yn = x; sound("pour");   // boş rafa atılan kova ziyandır
  },
  adim(O, dt) {
    O.sn += dt; O.kt += dt; if (O.kt > KOVA) { O.kt = 0; if (O.kova < TOP) O.kova++; } const zor = 0.85 + Math.min(1, O.sn / 35) * 0.75;
    O.R.forEach((r, i) => { if (r.h >= 1) { r.f = 0; return; } if (r.f <= 0) return; r.f = Math.min(1, r.f + dt * 0.19 * zor); r.h += dt * r.f / 8; if (r.f > 0.6 && Math.random() < dt * 0.3 * zor) { const s = i % O.sut, n = [s ? i - 1 : -1, s < O.sut - 1 ? i + 1 : -1, i - O.sut, i + O.sut].filter(j => O.R[j] && O.R[j].h < 1 && O.R[j].f <= 0); if (n.length) O.R[n[Math.floor(Math.random() * n.length)]].f = 0.16; }
      if (r.h >= 1) { r.f = 0; sound("wood2"); if (r.k) { r.k = 0; O.kayip++; O.mesaj = [_t("Bir kitap yandı"), O.t]; titre([40, 30, 40]); if (O.kayip >= KAYIP) O.bit(false); } } });
    if (O.sn > O.korT) { O.korT = O.sn + 4 / zor; const b = O.R.map((r, i) => i).filter(i => O.R[i].h < 1 && O.R[i].f <= 0); if (b.length) { O.R[b[Math.floor(Math.random() * b.length)]].f = 0.18; sound("ates"); } }
    if (O.sn > O.kitT) { O.kitT = O.sn + 3.9; const b = O.R.map((r, i) => i).filter(i => O.R[i].h < 0.75 && !O.R[i].k); if (b.length && O.R.filter(r => r.k).length < 4) { O.R[b[Math.floor(Math.random() * b.length)]].k = KR[Math.floor(Math.random() * 4)]; sound("chime"); } }
    if (O.R.filter(r => r.h < 1).length < 3) O.bit(false);
  },
  ciz(c, O, t0) {
    const t = Math.max(0, t0), dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; if (O.dok && !O.son) Y.adim(O, dt); const [W, H] = O.b, yer = O.gy + O.sat * O.gh + 10, sic = O.R.reduce((a, r) => a + r.f, 0) / 5;
    c.fillStyle = dusey(c, ["#2a1420", "#4a2028", "#6a3226"], 0, yer); c.fillRect(-900, -900, W + 1800, yer + 900); for (let i = -3; i < 12; i++) kutu(c, "rgba(255,200,130,.05)", i * 90 + 10, 0, 6, yer, 0); c.fillStyle = dusey(c, ["#5a3420", "#2c170e"], yer, H); c.fillRect(-900, yer, W + 1800, H + 900); for (let i = 0; i < 9; i++) ciz(c, "rgba(0,0,0,.25)", 2, [[W / 2 + (i - 4) * 80, yer], [W / 2 + (i - 4) * 150, H + 60]]);
    kutu(c, "#3a1e10", O.gx - 12, O.gy - 14, W - 2 * O.gx + 24, O.sat * O.gh + 24, 8); kutu(c, "#7a4a24", O.gx - 12, O.gy - 14, W - 2 * O.gx + 24, 8, 4); for (const q of [0, 1]) cokgen(c, "#a8703a", [[W / 2 + (q ? 1 : -1) * 40, O.gy - 14], [W / 2, O.gy - 34], [W / 2, O.gy - 14]]);
    O.R.forEach((r, i) => raf(c, O, r, i, t)); O.R.forEach((r, i) => { if (r.f > 0) alev(c, O, r.f, i, t); });
    for (const p of O.P) { const u = (t - p.t) / 0.6; if (u > 1 || u < 0) continue; for (let i = 0; i < 16; i++) { const a = has(i) * 6.28, d = (10 + has(i + 9) * 40) * Math.sqrt(u); oval(c, `rgba(170,215,245,${0.9 * (1 - u)})`, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d * 0.7 + u * u * 34, 4 * (1 - u) + 1); } for (let i = 0; i < 4; i++) oval(c, `rgba(230,230,235,${0.35 * (1 - u)})`, p.x + (i - 1.5) * 16, p.y - u * 50, 12 + u * 16); } O.P = O.P.filter(p => t - p.t < 0.6);
    isik(c, W / 2, yer - 40, W * 0.6, "255,120,40", 0.1 + 0.25 * Math.min(1, sic)); for (let i = 0; i < 18; i++) { const u = (t * 0.3 + has(i)) % 1; oval(c, `rgba(255,${150 + has(i + 4) * 80 | 0},70,${(1 - u) * Math.min(1, sic + 0.15)})`, has(i + 2) * W + Math.sin(t * 2 + i) * 12, yer - u * yer, 1.8); }
    // kova zinciri ve padişah
    const by = O.dik ? H - 44 : H - 8, h = O.dik ? 118 : 88, n = O.dik ? 3 : 5, px = W / 2 + ((O.yn ?? W / 2) - W / 2) * 0.35, savur = k01(1 - (t - (O.at ?? -9)) / 0.35); for (let i = 0; i < n; i++) { const x = O.dik ? 26 + i * 40 : 30 + i * 46; person(c, x, by, h * 0.86, { act: "carry", t: t * 0.6 + i * 0.4, dir: 1, seed: i * 7 + 3, robe: ["#4a6a8a", "#7a5a34", "#5a7a4a", "#8a3a3a", "#6a4a7a"][i], hat: ["takke", "kulah", "sarik"][i % 3], beard: i % 2 ? "#3a2618" : 0, kal: true, yav: "ky" + i }); const u = (O.kt / KOVA + i * 0.2) % 1; kova(c, x + 14 + u * (O.dik ? 34 : 40), by - h * 0.42 - Math.sin(u * 3.14) * 8, 0.8); }
    person(c, px + (O.dik ? 60 : 90), by, h, { ...padisahFigur(), act: "stand", t, dir: (O.yn ?? 0) < px ? -1 : 1, arka: true }); if (savur > 0) { const x = px + (O.dik ? 60 : 90); kova(c, x + ((O.yn ?? x) - x) * 0.14, by - h * 0.95, 1.1, 1.2 * savur); }
    for (let i = 0; i < TOP; i++) { c.globalAlpha = i < O.kova ? 1 : 0.22; kova(c, W - (O.dik ? 34 : 38) - i * (O.dik ? 28 : 30), O.dik ? H - 16 : by - 14, 1.05); } c.globalAlpha = 1;
    // sayaç: kurtulan kitaplar, yananlar
    const sy = 34; for (let i = 0; i < HEDEF; i++) { const x = O.dik ? 22 + i * 22 : 16, y = O.dik ? sy : 58 + i * 23; kitap(c, x, y, i < O.kurt ? KR[i % 4] : "rgba(255,240,210,.14)", 0.85); } for (let i = 0; i < KAYIP; i++) { const x = O.dik ? W - 92 + i * 24 : W - 52, y = O.dik ? sy : 68 + i * 30; kitap(c, x, y, i < O.kayip ? "#2a2024" : "rgba(255,240,210,.14)", 0.95); if (i < O.kayip) alevcik(c, x + 9, y + 6, 13, t + i, 1); }
    for (const p of O.U) { const u = k01((t - p.t) / 0.7); if (u >= 1) continue; const hx = O.dik ? 120 : 24, hy = O.dik ? sy : 150, x = p.x + (hx - p.x) * u * u, y = p.y + (hy - p.y) * u - Math.sin(u * 3.14) * 40; isik(c, x, y, 30, "255,230,150", 0.8 * (1 - u)); kitap(c, x - 9, y - 11, p.k, 1.3); } O.U = O.U.filter(p => t - p.t < 0.7);
  },
};
function kitap(c, x, y, k, s) { kutu(c, k, x, y, 17 * s, 22 * s, 3); kutu(c, "rgba(0,0,0,.22)", x, y, 4 * s, 22 * s, 2); ciz(c, "rgba(255,250,225,.6)", 1.3, [[x + 7 * s, y + 7 * s], [x + 13 * s, y + 7 * s]]); }
function kova(c, x, y, s, a = 0) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); ciz(c, "#c8b89a", 1.6, [[-8, -7], [-5, -15], [5, -15], [8, -7]]); cokgen(c, "#8a5a30", [[-9, -8], [9, -8], [7, 9], [-7, 9]]); ciz(c, "#4a4a52", 2, [[-8.5, -3], [8.5, -3]]); ciz(c, "#4a4a52", 2, [[-7.6, 5], [7.6, 5]]); oval(c, "#8ac8ec", 0, -8, 9, 2.6); c.restore(); }
function alevcik(c, x, y, h, t, s) { for (const [k, q] of [["#e8431c", 1], ["#ff9a2a", 0.7], ["#ffe68a", 0.38]]) { const w = h * 0.42 * q * s, e = Math.sin(t * 9 + x) * h * 0.12; c.fillStyle = k; c.beginPath(); c.moveTo(x - w, y); c.bezierCurveTo(x - w * 1.3, y - h * 0.45 * q, x - w * 0.2 + e, y - h * 0.5 * q, x + e, y - h * q); c.bezierCurveTo(x + w * 0.4 + e, y - h * 0.5 * q, x + w * 1.3, y - h * 0.4 * q, x + w, y); c.closePath(); c.fill(); } }
function alev(c, O, f, i, t) { const [x, y] = Y.yer(O, i), n = 4, h = O.gh * (0.3 + f * 0.95); isik(c, x + O.gw / 2, y + O.gh * 0.6, O.gw * 0.75, "255,130,40", 0.25 + f * 0.45); for (let j = 0; j < n; j++) alevcik(c, x + O.gw * (0.14 + j * 0.24), y + O.gh - 7, h * (0.7 + 0.3 * Math.abs(Math.sin(t * 4 + j * 1.9 + i))), t + j * 0.7 + i, 0.9); }
function raf(c, O, r, i, t) {
  const [x, y] = Y.yer(O, i), w = O.gw - 6, h = O.gh - 6, kul = r.h >= 1; kutu(c, kul ? "#120b0a" : "#1e0f0a", x + 3, y + 1, w, h, 3); const n = Math.floor(w / 9.5), bw = w / n;
  for (let j = 0; j < n; j++) { const s = has(i * 31 + j * 7), bh = h * (0.58 + s * 0.32), k = kul ? "#1c1614" : SIRT[Math.floor(has(i * 13 + j * 5) * 6)]; if (kul && s > 0.45) continue; kutu(c, k, x + 4 + j * bw, y + h - (kul ? bh * 0.3 : bh) + 1, bw - 1.6, kul ? bh * 0.3 : bh, 1.5); if (!kul) kutu(c, "rgba(255,220,140,.4)", x + 4 + j * bw, y + h - bh * 0.78, bw - 1.6, 1.6, 0); }
  if (!kul && r.h > 0.05) { c.fillStyle = `rgba(8,4,4,${r.h * 0.75})`; c.fillRect(x + 3, y + 1, w, h); } kutu(c, kul ? "#2a1c16" : "#8a5630", x, y + h + 1, w + 6, 5, 2);
  if (r.k) { const px = x + w / 2 - 12, py = y + h - 40 + Math.sin(t * 3 + i) * 2; isik(c, px + 13, py + 17, 42 + Math.sin(t * 5) * 5, "255,236,160", 0.85); kitap(c, px, py, r.k, 1.55); for (let j = 0; j < 4; j++) { const a = t * 1.8 + j * 1.57; oval(c, "#fff6d0", px + 13 + Math.cos(a) * 25, py + 17 + Math.sin(a) * 21, 1.7); } if (r.h > 0.5) ciz(c, "#ff4a2a", 2.4, [[px - 3, py + 39], [px - 3 + 32 * (1 - r.h) * 2, py + 39]]); }
}
export const kitapAc = g => masaOyunu(g, { tur: "kitapyangin", Y, bas: _t("Aleve kova at, parlayan kitabı al"), iyi: _t("Kitaplar kurtuldu!"), kotu: _t("Alev büyüdü, dışarı çıktın"), cik: _t("Dışarı çık"), sure: SURE });
export function kitapYaz(g, r) {
  const C = g.court; if (r == null) return _t("İç oğlanları kitapları battaniyeye doldurup çıkardı. Yarısı kurtuldu.");
  if (!r) return _t("Çatı çökmeden çıktın. Kurtulan kitaplar is kokuyor, ama okunuyor.");
  fx.pres(g, 5); C.kitapyangin = (C.kitapyangin || 0) + 1; if (C.adl && C.adl.mod) C.adl.mod.ulema = Math.min(30, (C.adl.mod.ulema || 0) + 8); logEv(g, _t("Kütüphane yangını"), _t("Padişah elinde kovayla Enderun kütüphanesine girdi, on nadir kitabı kendi eliyle çıkardı."), "saray", ["osm"]); return _t("Hattat, isli kitapları göğsüne bastırdı. Birinin arasından bir pusula düştü: \"Beni kurtarana dua ederim.\"");
}
