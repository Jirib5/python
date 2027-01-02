// Pehlivan meydanı (2.80, 62): on rakiplik merdiven. Üç hamle birbirini yener: paça > el ense > boyunduruk > paça.
import { _t } from "./i18n.js";
import { ordugah } from "./ordugah.js";
import { monthIdx } from "./realm.js";
export const HAM = { ense: { ad: () => _t("El ense"), yen: "boyun" }, paca: { ad: () => _t("Paça"), yen: "ense" }, boyun: { ad: () => _t("Boyunduruk"), yen: "paca" } }, HK = Object.keys(HAM), HAK = 2;
// [ad, güç, aldatma, ten, kispet, sakal]
const R = [["Çoban Veli", 9, 0, "#d3a078", "#4a3020", "#3a2416"], ["Değirmenci Hamza", 12, 0.06, "#c98f66", "#3c2c22", "#241710"], ["Karaca Mustafa", 16, 0.12, "#a8734c", "#2c2420", "#15100c"], ["Edirneli Sinan", 20, 0.16, "#d8a983", "#5a3a22", "#6b4a2c"], ["Tatar Kerim", 25, 0.2, "#cf9c70", "#33291f", "#1c1410"], ["Balkan Yusuf", 31, 0.24, "#dcb08c", "#4a2a1a", "#8a6234"], ["Demirci İlyas", 38, 0.28, "#b8805a", "#26201c", "#2a1a12"], ["Arap Selim", 45, 0.31, "#6e4630", "#4c3524", "#120c08"], ["Hünkâr Pehlivanı Rüstem", 53, 0.34, "#cb946a", "#5c2a1c", "#3c3028"], ["Başpehlivan Koca Halil", 62, 0.38, "#c48c64", "#1f1a18", "#c9c2b8"]];
export const RAKIP = R.map((r, i) => ({ ad: r[0], guc: r[1], al: r[2], ten: r[3], kis: r[4], sak: r[5], sb: i === 9 ? 0.8 : i === 5 || i === 8 ? 0.3 : 0, altin: 12 + i * 6 }));
export function peh(g) { const O = ordugah(g), ay = monthIdx(g), p = O.peh || (O.peh = { sv: 1, xp: 0, r: 0, ay, hak: HAK, kaz: 0, yil: -99 }); if (p.ay !== ay) { p.ay = ay; p.hak = HAK; } return p; }
export const pehGuc = p => 9 + p.sv * 1.6, pehXp = p => 30 + p.sv * 30;
export const engel = (g, i) => { const p = peh(g); return p.hak < 1 ? _t("Pehlivanın yoruldu, gelecek ay güreşir.") : i > p.r ? _t("Önce alttaki rakibi yen.") : null; };
const niyet = (r, z) => { const k = HK[Math.floor(z() * 3)]; return { k, goster: z() < r.al ? HK[(HK.indexOf(k) + 1 + Math.floor(z() * 2)) % 3] : k }; };
export function baslat(g, i) { const p = peh(g), r = RAKIP[i]; p.hak--; return { i, a: 100, b: 100, ga: pehGuc(p), gb: r.guc, el: 0, n: niyet(r, Math.random), bit: null }; }
// sonuç: 1 yendin, -1 yenildin, 0 berabere
export function hamle(M, k) {
  const r = RAKIP[M.i], d = M.n.k, s = k === d ? 0 : HAM[k].yen === d ? 1 : -1, z = () => 0.85 + Math.random() * 0.3, o = Math.pow(M.ga / M.gb, 0.8), a0 = M.a, b0 = M.b;
  if (s > 0) M.b -= 27 * o * z(); else if (s < 0) M.a -= 27 / o * z(); else { M.b -= 9 * o * z(); M.a -= 9 / o * z(); }
  M.el++; M.a = Math.max(0, M.a); M.b = Math.max(0, M.b); if (M.a <= 0 || M.b <= 0) M.bit = { kaz: M.b <= 0 && M.a >= M.b }; else M.n = niyet(r, Math.random); return { s, k, d, va: a0 - M.a, vb: b0 - M.b };
}
export function bitir(g, M) {
  const p = peh(g), r = RAKIP[M.i], c = g.c[g.player], ilk = M.i === p.r, S = { kaz: M.bit.kaz, altin: 0, pres: 0, sv: 0, bas: false }; p.xp += M.bit.kaz ? 18 + M.i * 7 : 8 + M.i * 2;
  if (M.bit.kaz) { p.kaz++; S.altin = ilk ? r.altin : Math.round(r.altin / 4); if (ilk) { p.r++; S.pres = M.i > 4 ? 2 : 1; if (p.r >= RAKIP.length) S.bas = true; } c.gold += S.altin; c.pres += S.pres; } while (p.sv < 20 && p.xp >= pehXp(p)) { p.xp -= pehXp(p); p.sv++; S.sv++; } if (p.sv >= 20) p.xp = 0; return S;
}
