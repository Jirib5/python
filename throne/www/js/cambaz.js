// Maskeli cambaz (2.56): şenlik gecesi iki kule arasına gerilmiş ipte padişah maskeyle yürür. Kabuk elmasa.js masaOyunu.
//  Parmağını sola sağa çek: sırık o yana iner, gövde o yana gider. Devrildiğin yanın tersine çek. Rüzgâr esmeden önce fenerler yana yatar; güvercin sırığın ucuna konar ve o yanı ağırlaştırır.
//  İki kez ipe tutunursun, üçüncüde saman arabasına düşersin. Gövde açısı O.q (radyan), hızı O.w; denge kararsız sarkaçtır: q'' = DEV·q + CEK·u + rüzgâr + kuş − sürtünme.
import { _t } from "./i18n.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { person } from "./life.js";
import { padisahFigur } from "./sehzadeler.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { k01, has } from "./canli.js";
import { logEv } from "./realm.js";
import { courtFx as fx } from "./court.js";
import { clamp } from "./util.js";

const TAU = Math.PI * 2, DEV = 2.05, CEK = 4.2, SUR = 0.9, DUS = 0.66, HAK = 3; export const SURE = 75, YOL = 36;
const Y = {
  kur(O) { O.dik = O.b[1] > O.b[0]; O.x0 = O.b[0] / 2; O.ay = O.dik ? 452 : 292; O.uf = O.dik ? 236 : 128; O.q = O.q || 0; O.w = O.w || 0; O.u = O.u || 0; O.hd = 0; O.yol = O.yol || 0; O.hata = O.hata || 0; O.sn = O.sn || 0; O.ruz = O.ruz || { t: 5, y: 1 }; O.kus = O.kus || null; O.kt = O.kt ?? 12; O.adimT = O.adimT || 0; },
  bas(O, x) { O.hd = clamp((x - O.x0) / (O.b[0] * 0.3), -1, 1); }, oyna(O, x) { O.hd = clamp((x - O.x0) / (O.b[0] * 0.3), -1, 1); }, birak(O) { O.hd = 0; },
  ipucu: O => [[O.x0 + 70, O.ay + 26], [O.x0 - 70, O.ay + 26]],
  adim(O, dt) {
    O.sn += dt; O.u += clamp(O.hd - O.u, -dt * 6, dt * 6); if (O.tut) { O.tut -= dt; O.q *= 1 - dt * 5; O.w = 0; if (O.tut <= 0) { O.tut = 0; O.q = 0; } return; }
    const R = O.ruz, zor = 0.7 + 0.5 * O.yol; if (O.sn > R.t + 2.3) O.ruz = { t: O.sn + 2.6 + Math.random() * 2.6 - O.yol, y: Math.random() < 0.5 ? -1 : 1 }; const es = O.sn > R.t && O.sn < R.t + 1.5; if (es && !R.s) { R.s = 1; sound("esinti"); }
    if (!O.kus && O.sn > O.kt && O.yol < 0.92) { O.kus = { t: O.sn, y: Math.random() < 0.5 ? -1 : 1 }; sound("pick"); } if (O.kus && O.sn - O.kus.t > 5.2) { O.kus = null; O.kt = O.sn + 6 + Math.random() * 4; }
    const kus = O.kus && O.sn - O.kus.t > 1.1 && O.sn - O.kus.t < 4.4 ? O.kus.y * 0.85 : 0, F = DEV * O.q + CEK * O.u + (es ? R.y * 1.25 * zor : 0) + kus * zor + Math.sin(O.sn * 1.7) * Math.sin(O.sn * 0.61) * 0.5 * zor - SUR * O.w; O.w += F * dt; O.q += O.w * dt;
    const hz = clamp(1.1 - Math.abs(O.q) * 1.25, 0.2, 1); O.yol = Math.min(1, O.yol + dt * hz / YOL); O.adimT += dt * hz; const a = Math.floor(O.adimT * 1.7); if (a !== O.ad) { O.ad = a; sound("adimtahta"); }
    if (Math.abs(O.q) > DUS) { O.hata++; titre([60, 30, 90]); sound("kad"); if (O.hata >= HAK) { O.dusT = O.sn; O.bit(false); } else { O.tut = 1.5; O.tutY = Math.sign(O.q); O.w = 0; O.kus = null; O.kt = O.sn + 7; O.ruz = { t: O.sn + 4.5, y: -O.tutY }; O.mesaj = [_t("İpe tutundun!"), O.t]; } }
    else if (O.yol >= 1) O.bit(true);
  },
  ciz(c, O, t0) {
    const t = Math.max(0, t0), dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; if (O.dok && !O.son) Y.adim(O, dt); const [W, H] = O.b, R = O.ruz, yon = O.sn > R.t - 1 && O.sn < R.t + 1.7 ? R.y * k01((O.sn - R.t + 1) * 1.4) : 0; O.yat = (O.yat || 0) + (yon - (O.yat || 0)) * Math.min(1, dt * 5);
    gece(c, O, W, H, t); ip(c, O, W, H, t); cambaz(c, O, t);
    if (Math.abs(O.yat) > 0.1) for (let i = 0; i < 16; i++) { const u = (t * 1.5 + has(i)) % 1, x = O.yat > 0 ? u * (W + 240) - 120 : W + 120 - u * (W + 240), y = 60 + has(i * 3) * (H - 130); ciz(c, `rgba(230,238,255,${0.35 * Math.abs(O.yat) * Math.sin(u * Math.PI)})`, 2, [[x, y], [x - O.yat * (34 + has(i + 5) * 40), y + 3]]); }
    for (let i = 0; i < HAK; i++) { const x = O.dik ? 30 + i * 26 : 30, y = O.dik ? 78 : 66 + i * 30, v = i < HAK - O.hata; kutu(c, "rgba(8,6,16,.6)", x - 12, y - 12, 24, 24, 9); maske(c, x, y, 8.5, v ? "#f0c04a" : "#3c3644"); }
    // yol göstergesi: iki kule arasında ilerleyen nokta
    const bx = O.dik ? 60 : W - 34, by = O.dik ? 596 : 92, L = O.dik ? 240 : 200; if (O.dik) { ciz(c, "rgba(255,236,190,.35)", 3, [[bx, by], [bx + L, by]]); oval(c, "#ffd45a", bx + L * O.yol, by, 7); for (const q of [0, 1]) kutu(c, "#c8923a", bx + L * q - 5, by - 12, 10, 24, 3); } else { ciz(c, "rgba(255,236,190,.35)", 3, [[bx, by], [bx, by + L]]); oval(c, "#ffd45a", bx, by + L * (1 - O.yol), 7); for (const q of [0, 1]) kutu(c, "#c8923a", bx - 12, by + L * q - 5, 24, 10, 3); }
  },
};
function maske(c, x, y, r, k) { c.fillStyle = k; c.beginPath(); c.moveTo(x - r, y - r * 0.5); c.quadraticCurveTo(x, y - r * 0.95, x + r, y - r * 0.5); c.quadraticCurveTo(x + r * 0.95, y + r * 0.75, x + r * 0.35, y + r * 0.45); c.quadraticCurveTo(x, y, x - r * 0.35, y + r * 0.45); c.quadraticCurveTo(x - r * 0.95, y + r * 0.75, x - r, y - r * 0.5); c.fill(); for (const q of [-1, 1]) oval(c, "#160c1c", x + q * r * 0.45, y - r * 0.08, r * 0.24, r * 0.17); }
function gece(c, O, W, H, t) {
  const uf = O.uf + O.yol * 14; c.fillStyle = dusey(c, ["#0b0e2a", "#26224e", "#6a3a5c", "#c86a4a"], -80, uf + 30); c.fillRect(-900, -900, W + 1800, H + 1800); for (let i = 0; i < 46; i++) oval(c, `rgba(255,246,220,${0.35 + 0.45 * Math.abs(Math.sin(t * 0.9 + i))})`, has(i) * (W + 500) - 250, has(i * 7) * uf - 30, 1 + has(i + 3)); const ax = W * 0.2; isik(c, ax, uf - 78, 80, "255,240,200", 0.5); oval(c, "#fff2cc", ax, uf - 78, 17); oval(c, "#1c1a42", ax + 7, uf - 82, 14);
  // havai fişek
  for (let i = 0; i < 3; i++) { const u = (t * 0.32 + i / 3) % 1, x = W * (0.16 + 0.34 * i) + has(Math.floor(t * 0.32 + i / 3) + i * 5) * 60 - 30, y = uf - 72 - has(i + 9) * 34, a = k01((1 - u) * 1.6) * k01(u * 5); if (u < 0.05) continue; const k = ["255,120,110", "255,214,110", "130,210,255"][i]; for (let j = 0; j < 14; j++) { const q = j * TAU / 14, r = 40 * Math.sqrt(u); oval(c, `rgba(${k},${a * 0.9})`, x + Math.cos(q) * r, y + Math.sin(q) * r + u * u * 26, 2); } isik(c, x, y, 46, k, a * 0.3); }
  // ufuk: camiler
  c.fillStyle = "#1a1230"; for (const [x, s] of [[W * 0.1, 1], [W * 0.88, 0.8]]) { c.beginPath(); c.arc(x, uf - 4, 32 * s, Math.PI, 0); c.fill(); for (const q of [-1, 1]) { c.fillRect(x + q * 44 * s - 3, uf - 78 * s, 6, 84 * s); cokgen(c, "#1a1230", [[x + q * 44 * s - 4, uf - 77 * s], [x + q * 44 * s, uf - 94 * s], [x + q * 44 * s + 4, uf - 77 * s]]); } }
  c.fillStyle = dusey(c, ["#3a2338", "#1c1226"], uf, H); c.fillRect(-900, uf, W + 1800, H + 900);
  // aşağıda çatılar ve elinde meşale tutan kalabalık: uzaktan yakına, yürüdükçe geriye kayar
  for (let j = 0; j < 7; j++) { const z = ((j + O.yol * 9) % 7) / 7, k = z * z, y = uf + 6 + k * (H - uf + 60), s = 0.3 + k * 1.5; if (z < 0.02) continue; c.globalAlpha = k01(z * 6) * k01((1 - z) * 6); for (const q of [-1, 1]) { const ev = W / 2 + q * (120 + j * 9 % 40 + 60 * s) * (0.55 + s); kutu(c, "#4a2c3c", ev - 42 * s, y - 34 * s, 84 * s, 48 * s, 2); cokgen(c, "#7a3a3c", [[ev - 50 * s, y - 32 * s], [ev, y - 60 * s], [ev + 50 * s, y - 32 * s]]); for (const p of [-20, 14]) kutu(c, "#ffc868", ev + p * s, y - 20 * s, 11 * s, 14 * s, 2); }
    for (let i = 0; i < 9; i++) { const x = W / 2 + (i - 4) * 25 * s * 1.5 + has(i + j * 11) * 10, zp = Math.abs(Math.sin(t * 3 + i * 1.7 + j)) * 2.4 * s; oval(c, "#241628", x, y + 6 - zp, 6.5 * s, 9 * s); oval(c, "#c8966e", x, y - 6 * s - zp, 4 * s); if ((i + j) % 2) isik(c, x + 6 * s, y - 14 * s - zp, 16 * s, "255,176,80", 0.75); } c.globalAlpha = 1; }
}
function ip(c, O, W, H, t) {
  const x0 = O.x0, uf = O.uf + 6, k = 0.42 + O.yol * O.yol * 1.5, kx = x0, ky = uf - 8; // karşı kule: yaklaştıkça büyür
  kutu(c, "#6a5468", kx - 24 * k, ky - 56 * k, 48 * k, 130 * k + 30, 3); kutu(c, "#8a7088", kx - 24 * k, ky - 56 * k, 15 * k, 130 * k + 30, 3); kutu(c, "#a8889a", kx - 32 * k, ky - 8 * k, 64 * k, 10 * k, 3); kutu(c, "#ffc868", kx - 8 * k, ky - 42 * k, 16 * k, 28 * k, 8 * k); cokgen(c, "#7a2a3a", [[kx - 32 * k, ky - 54 * k], [kx, ky - 104 * k], [kx + 32 * k, ky - 54 * k]]); isik(c, kx, ky - 28 * k, 60 * k, "255,206,120", 0.55); ciz(c, "#c8923a", 2, [[kx, ky - 104 * k], [kx, ky - 122 * k]]); cokgen(c, "#e04a4a", [[kx, ky - 122 * k], [kx + (18 + O.yat * 6) * k, ky - 116 * k], [kx, ky - 110 * k]]);
  const sal = Math.sin(t * 2.2) * 2 * (0.4 + O.yol) + O.yat * 5, alt = H + 40; const sag = [[x0 - 1.4, ky], [x0 + 1.4, ky], [x0 + 6 + sal * 0.4, alt], [x0 - 6 + sal * 0.4, alt]]; cokgen(c, "#2a1a14", sag.map(([x, y]) => [x + 2, y + 2])); cokgen(c, "#d8b27a", sag); for (let i = 0; i < 16; i++) { const z = ((i + O.yol * 60) % 16) / 16, y = ky + z * z * (alt - ky), r = 1.4 + z * z * 5; ciz(c, "rgba(90,54,28,.7)", 1 + z, [[x0 - r, y], [x0 + r, y + 2 + z * 3]]); }
  // yan ipler ve fenerler: rüzgârı haber verir
  for (const q of [-1, 1]) { ciz(c, "rgba(216,178,122,.5)", 1.6, [[kx + q * 22 * k, ky], [x0 + q * W * 0.62, alt - 90]]); for (let i = 1; i < 6; i++) { const z = i / 6, x = kx + q * 22 * k + (x0 + q * W * 0.62 - kx - q * 22 * k) * z, y = ky + (alt - 90 - ky) * z, r = 3 + z * 8, a = O.yat * 0.9 + Math.sin(t * 2 + i) * 0.08; c.save(); c.translate(x, y); c.rotate(-a); ciz(c, "#5a3a20", 1.2, [[0, 0], [0, r]]); isik(c, 0, r * 2, r * 3.4, "255,190,90", 0.6); oval(c, ["#ff8a5a", "#ffd45a", "#7ad0c0"][i % 3], 0, r * 2, r * 0.85, r * 1.1); c.restore(); } }
}
function cambaz(c, O, t) {
  const x = O.x0, y = O.ay, boy = O.dik ? 176 : 158; if (O.dusT) { const u = (O.t - O.son), dy = Math.min(320, 380 * u * u); if (u > 1.2) return; c.save(); c.translate(x + Math.sign(O.q) * u * 90, y - 60 + dy); c.rotate(O.q + u * 4 * Math.sign(O.q)); govde(c, O, 0, 60, boy, t, 0); c.restore(); return; }
  c.save(); c.translate(x, y); const tut = O.tut ? k01(O.tut * 2.4) : 0; if (tut > 0) { c.rotate(O.tutY * (0.9 + 0.12 * Math.sin(t * 9)) * tut); c.translate(0, 26 * tut); } else c.rotate(O.q); govde(c, O, 0, 0, boy, t, 1); c.restore();
}
function govde(c, O, x, y, boy, t, sirik) {
  const yur = O.dok && !O.son && !O.tut; oval(c, "rgba(0,0,0,.25)", x, y + 3, 16, 4); person(c, x, y + 4, boy, { ...padisahFigur(), act: yur ? "walk" : "stand", t: O.adimT * 1.9, dir: 1, arka: true, kal: true, robe: "#7a1f3a" }); const by = y - boy * 0.905, r = boy * 0.074; ciz(c, "#1a0f1e", 3.4, [[x - r, by], [x + r, by - 1]]); for (const q of [-1, 1]) ciz(c, "#f0c04a", 3, [[x + r * 0.3, by], [x + r * 0.3 + q * 5 + Math.sin(t * 3 + q) * 2, by + 18 + q * 2]]);
  if (!sirik) return; c.save(); c.translate(x, y - boy * 0.56); c.rotate(O.u * 0.34 - O.q * 0.35); const L = O.dik ? 150 : 176; ciz(c, "rgba(0,0,0,.35)", 6, [[-L, 7], [0, 3], [L, 7]]); c.strokeStyle = "#e0b87a"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(-L, 9); c.quadraticCurveTo(0, -7, L, 9); c.stroke(); for (const q of [-1, 1]) { oval(c, "#d8434a", q * L, 9, 6.5); ciz(c, "#ffd45a", 2.6, [[q * L, 14], [q * L + O.yat * 12 + Math.sin(t * 4 + q) * 3, 32]]); oval(c, "#d8a87c", q * 26, 1, 6.5); }
  if (O.kus) { const u = O.sn - O.kus.t, g = k01(u / 1.1), d = k01((u - 4.4) / 0.8), px = O.kus.y * (L - 18), qx = px + O.kus.y * (1 - g) * 160 + O.kus.y * d * 170, qy = 2 - (1 - g) * 120 - d * 150, uc = g < 1 || d > 0; c.save(); c.translate(qx, qy); c.scale(-O.kus.y, 1); oval(c, "#e8ecf4", 0, -8, 12, 8, -0.2); oval(c, "#e8ecf4", 10, -16, 5.6); cokgen(c, "#f0a03a", [[15, -17], [20, -15], [15, -13]]); oval(c, "#1a1420", 11.5, -17, 1.2); cokgen(c, "#c0c8d8", [[-9, -9], [-22, -5], [-10, -3]]); const kn = uc ? Math.sin(t * 22) * 14 : 0; cokgen(c, "#c8d0e0", uc ? [[-6, -10], [6, -10], [-4, -14 - 10 - kn]] : [[-7, -11], [5, -10], [-9, -2]]); if (!uc) for (const q of [-2, 3]) ciz(c, "#f0a03a", 1.8, [[q, -1], [q, 5]]); c.restore(); }
  c.restore();
}
export const cambazAc = g => masaOyunu(g, { tur: "cambaz", Y, bas: _t("Devrildiğin yanın tersine çek"), iyi: _t("Karşı kuledesin!"), kotu: _t("Saman arabasına düştün"), cik: _t("İpten in"), sure: SURE });
export function cambazYaz(g, r) {
  const C = g.court, halk = v => { if (C.adl && C.adl.mod) C.adl.mod.reaya = clamp((C.adl.mod.reaya || 0) + v, -30, 30); }; if (r == null) return _t("Maskeyi çırağa verdin. O da geçti, ama dizleri titreye titreye.");
  if (!r) { halk(3); return _t("Samanların içinden çıkıp selam verdin. Halk maskeli cambazı daha çok sevdi."); }
  halk(8); fx.pres(g, 6); C.cambaz = (C.cambaz || 0) + 1; logEv(g, _t("Maskeli cambaz"), _t("Şenlik gecesi iki kule arasını maskeli biri yürüdü. Kim olduğunu saray hiç söylemedi."), "saray", ["osm"]); return _t("Karşı kulede maskeyi çıkardın. Yalnız yaşlı cambaz gördü, o da yemin etti.");
}
