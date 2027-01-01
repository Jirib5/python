// Atlı asker (2.71): muharebe, meydan, saray kapısından çıkan ordu ve baskın aynı atlıyı çizer; meydanda onlarcası birden koştuğu için boya sadedir.
// Her atlının atı başka dondadır (atcins.js siradan); binicinin uyluğu eyerde öne, baldırı karnın yanından aşağı iner, çizmesi üzengidedir.
import { smoothPath } from "./flat.js";
import { shadeHex as dk } from "./life.js";
import { siradan, cinsOf, donCiz } from "./atcins.js";
import { atBasi, yele, kosanBacak, yuruyenBacak } from "./atciz.js";
import { asker } from "./asker.js";

const GOVDE = [[0.52, -0.34], [0.47, -0.2], [0.34, -0.13], [0.12, -0.1], [-0.08, -0.115], [-0.26, -0.165], [-0.42, -0.16], [-0.54, -0.27], [-0.54, -0.4], [-0.42, -0.49], [-0.26, -0.495], [-0.08, -0.455], [0.08, -0.46], [0.2, -0.505], [0.32, -0.59], [0.45, -0.7], [0.57, -0.8], [0.655, -0.855], [0.7, -0.85], [0.745, -0.79], [0.74, -0.72], [0.69, -0.66], [0.625, -0.6], [0.575, -0.51], [0.545, -0.42]];
// duran atın dik bacakları (yer 0; h: bacağın yatay yeri): önde bilekten düz iner, arkada aşık hafifçe geride
const ON = [[-0.055, -0.5], [-0.042, -0.4], [-0.033, -0.31], [-0.027, -0.22], [-0.03, -0.105], [-0.012, -0.06], [-0.02, -0.01, 1], [0.042, -0.01, 1], [0.03, -0.05, 1], [0.013, -0.085], [0.018, -0.115], [0.022, -0.22], [0.03, -0.31], [0.042, -0.41], [0.05, -0.5]], ARD = [[0.08, -0.52], [0.06, -0.42], [0.034, -0.31], [0.022, -0.22], [0.02, -0.115], [0.026, -0.08], [0.04, -0.035, 1], [-0.022, -0.035, 1], [-0.03, -0.1], [-0.03, -0.22], [-0.042, -0.29], [-0.052, -0.34], [-0.07, -0.43], [-0.09, -0.52]];
function duranBacak(c, s, h, arka, r, kenar, tir, N) {
  const P = (arka ? ARD : ON).map(([a, y, e]) => [h + a * (N.ky || 1), y, e]); smoothPath(c, P, s); c.fillStyle = r; c.fill(); if (s > 34) { c.strokeStyle = kenar; c.lineWidth = Math.max(0.6, s * 0.006); c.stroke(); }
  if ((N.uc || N.sek) && s > 24) { c.save(); smoothPath(c, P, s); c.clip(); if (N.uc) { const g = c.createLinearGradient(0, -0.3 * s, 0, -0.16 * s); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, N.uc); c.fillStyle = g; c.fillRect((h - 0.1) * s, -0.3 * s, 0.2 * s, 0.3 * s); } if (N.sek) { c.fillStyle = N.ak; c.fillRect((h - 0.1) * s, -(0.06 + 0.1 * N.sek) * s, 0.2 * s, 0.2 * s); } c.restore(); }
  c.fillStyle = tir; c.beginPath(); c.moveTo((h - 0.022) * s, -0.035 * s); c.lineTo((h + 0.036) * s, -0.035 * s); c.lineTo((h + 0.05) * s, 0); c.lineTo((h - 0.024) * s, 0); c.closePath(); c.fill();
}
// binicisiz ya da binicili savaş atı: (x, y) yer · s atın boyu · o: { t, run 0 durur · 0.5 yürür · 1 koşar, dir, no (don), eyer }
export function savasAti(c, x, y, s, o = {}) {
  const D = siradan(o.no || 0), C = cinsOf(D.cins), t = o.t || 0, run = o.run || 0, kos = run > 0.7, ph = kos ? t * 11 : t * 6.4, zip = kos ? Math.abs(Math.sin(ph + 0.7)) * s * 0.08 : 0, k = o.k ?? 1;
  const tuy = dk(D.coat, k), uzak = dk(D.coat, k * 0.76), kenar = dk(D.coat, k * 0.5), mane = dk(D.mane, k), tir = dk("#1e140c", k), SK = C.seki || [0, 0, 0, 0], N = i => ({ ky: C.ky, uc: C.uc && dk(C.uc, k), sek: SK[i], ak: dk("#f3ece0", k) });
  c.save(); c.translate(x, y - s * (kos ? 0.21 : 0.262) - zip * 0.5); c.scale(o.dir || 1, 1); c.lineCap = c.lineJoin = "round";
  const bacak = (bx, by, f, arka, r, i) => { if (kos) return kosanBacak(c, s, bx, by, ph + f, arka, r, kenar, tir, N(i)); c.save(); c.translate(0, s * 0.262); if (run > 0.1) yuruyenBacak(c, s, bx, by - 0.262, ph + f, arka, r, kenar, tir, N(i)); else duranBacak(c, s, [0.39, 0.3, -0.34, -0.43][i], arka, r, kenar, tir, N(i)); c.restore(); };
  const g0 = kos ? [0, Math.PI, 0.6, Math.PI + 0.6] : [0, 1.5, Math.PI, Math.PI + 1.5];
  bacak(-0.4, -0.25, g0[0], true, uzak, 3); bacak(0.33, -0.2, g0[1], false, uzak, 1);
  const d = Math.sin(t * (kos ? 9 : 1.6)) * 0.03, K = kos ? [[-0.5, -0.45], [-0.62, -0.5 + d], [-0.8, -0.42 + d], [-0.96, -0.24 + d, 1], [-0.72, -0.26 + d], [-0.54, -0.33]] : [[-0.5, -0.45], [-0.6, -0.42], [-0.66 + d * 0.5, -0.2], [-0.64 + d, 0.06, 1], [-0.57 + d * 0.5, -0.1], [-0.52, -0.32]];
  c.fillStyle = mane; smoothPath(c, K, s); c.fill();
  c.fillStyle = tuy; smoothPath(c, GOVDE, s); c.fill(); if (s > 34) { c.strokeStyle = kenar; c.lineWidth = Math.max(0.7, s * 0.007); c.stroke(); }
  if (s > 30) { c.save(); smoothPath(c, GOVDE, s); c.clip(); if (C.don) donCiz(c, s, C, D.coat, mane, { x0: -0.55, x1: 0.56, ust: -0.5, alt: -0.1 }, false); const g = c.createLinearGradient(0, -s * 0.5, 0, -s * 0.08); g.addColorStop(0, "rgba(255,244,220,.12)"); g.addColorStop(0.5, "rgba(255,244,220,0)"); g.addColorStop(1, "rgba(20,8,10,.3)"); c.fillStyle = g; c.fillRect(-s * 0.6, -s * 0.9, s * 1.4, s); c.restore(); }
  bacak(-0.38, -0.26, g0[2], true, tuy, 2); bacak(0.38, -0.2, g0[3], false, tuy, 0);
  yele(c, s, [[0.655, -0.862], [0.56, -0.803], [0.45, -0.712], [0.34, -0.612], [0.23, -0.528]], mane, t, kos ? 1 : 0, 0.15, C.yl === "orgu" ? "kisa" : C.yl);
  atBasi(c, s * 0.665, -s * 0.848, s * 0.365, 0.66, { coat: tuy, mane, line: kenar, geri: kos ? 0.5 : 0, ruz: kos ? 1 : 0, t, lw: Math.max(0.7, s * 0.007), cins: C });
  if (o.eyer !== false) {   // şabrak, eyer kaşları, dizgin
    const e = o.eyer || "#8a2430"; c.fillStyle = dk(e, k); c.beginPath(); c.moveTo(-0.24 * s, -0.485 * s); c.quadraticCurveTo(-0.04 * s, -0.45 * s, 0.13 * s, -0.48 * s); c.quadraticCurveTo(0.15 * s, -0.36 * s, 0.12 * s, -0.29 * s); c.quadraticCurveTo(-0.05 * s, -0.26 * s, -0.25 * s, -0.3 * s); c.closePath(); c.fill(); if (s > 34) { c.strokeStyle = dk("#d8b050", k); c.lineWidth = Math.max(0.7, s * 0.012); c.stroke(); }
    c.fillStyle = dk(e, k * 0.7); c.beginPath(); c.moveTo(-0.2 * s, -0.56 * s); c.quadraticCurveTo(-0.17 * s, -0.49 * s, -0.04 * s, -0.48 * s); c.quadraticCurveTo(0.08 * s, -0.49 * s, 0.1 * s, -0.58 * s); c.lineTo(0.135 * s, -0.57 * s); c.lineTo(0.12 * s, -0.455 * s); c.lineTo(-0.2 * s, -0.45 * s); c.closePath(); c.fill();
    c.strokeStyle = dk("#3a2012", k); c.lineWidth = Math.max(0.6, s * 0.013); c.beginPath(); c.moveTo(0.93 * s, -0.66 * s); c.quadraticCurveTo(0.56 * s, -0.5 * s, 0.17 * s, -0.66 * s); c.stroke();
  }
  c.restore(); return zip;
}
export function atliAsker(c, x, y, s, col, cult, t, run, dir, no, o = {}) {
  const q = s * 0.93, zip = savasAti(c, x, y, q, { t, run, dir, no, k: o.k, eyer: { osm: "#8a2430", saf: "#2a6a4a", tatar: "#6a4a2a", rus: "#3a4a6a" }[cult] || "#5a3a2a" });
  asker(c, x - dir * s * 0.03, y - s * (run > 0.7 ? 0.27 : 0.318) - zip * 0.5, s * 0.8, col, { cult, t, walk: 0, ata: true, silah: o.silah, vur: o.vur, no });
}
