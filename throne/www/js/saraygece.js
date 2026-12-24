// Sarayın gecesi (2.7): akşam olunca açık dairelerin pencereleri yanar, deniz ay ışığıyla parlar, fenerli bekçi avluları dolaşır.
// Bekçiye dokununca geceyi anlatır; ayda bir uyanık hünkâr devlet nizamını biraz düzeltir. Harita çizimi sarayview.js'te.
import { _t } from "./i18n.js";
import { HALLS, hallCenter } from "./sarayview.js";
import { monthIdx } from "./realm.js";
import { person, bubble } from "./life.js";
import { sozSure } from "./sozsure.js";
import { azHareket, has } from "./canli.js";

const YOL = [["divan", -10, 74], ["selam", -90, -20], ["selam", 0, -48], ["hazine", 30, 62], ["saadet", 66, 40], ["saadet", -70, 70], ["divan", 90, 60]];
const U = { yer: null, soz: null, g: 0, n: 0 };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };

// g: gece ne kadar indi (0–1). s: haritanın o anki ölçeği iki dairenin arasından bulunur, yakınlaşınca ışıklar da büyür
export function geceCiz(c, w, h, t, g, kapali) {
  U.g = g; if (g < 0.05) { U.yer = null; return; } if (azHareket()) t = 2; const a = hallCenter("harem"), b = hallCenter("ocak"); if (!a || !b) return; const s = Math.hypot(b[0] - a[0], b[1] - a[1]) / 617;
  c.save(); c.globalCompositeOperation = "lighter";
  HALLS.forEach((H, i) => { if (kapali && kapali.has(H.id)) return; const [x, y] = hallCenter(H.id), gw = H.w * s, gh = H.h * s; if (x + gw < 0 || x - gw > w || y + gh < 0 || y - gh > h) return; const f = 0.82 + 0.18 * Math.sin(t * (2.2 + has(i)) + i * 2) * Math.sin(t * 5.3 + i);
    isik(c, x, y + gh * 0.12, Math.max(gw, gh) * 0.62, "255,150,50", 0.34 * g * f); for (let j = 0; j < 4; j++) { const yan = has(i * 7 + j) > 0.22 || (t * 0.05 + has(i + j * 3)) % 1 > 0.4; if (!yan) continue; const X = x + (j - 1.5) * gw * 0.2, Y = y + gh * (0.1 + (j % 2) * 0.1); isik(c, X, Y, 9 * s, "255,200,110", 0.75 * g * f); c.fillStyle = `rgba(255,226,150,${0.85 * g})`; c.fillRect(X - 1.5 * s, Y - 2.6 * s, 3 * s, 5.2 * s); } });
  { const [x, y] = hallCenter("tersane"), X = x + 330 * s; for (let i = 0; i < 9; i++) { const k = 0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.9), gx = (16 + i * 5) * s * (0.6 + 0.4 * k); c.fillStyle = `rgba(220,232,255,${0.34 * g * k})`; c.fillRect(X - gx / 2 + Math.sin(t + i) * 4 * s, y - 60 * s + i * 11 * s, gx, 2 * s); } } c.restore();
  // bekçi: duraktan durağa yürür, feneri yeri aydınlatır
  const P = YOL.map(([id, dx, dy]) => { const q = hallCenter(id); return [q[0] + dx * s, q[1] + dy * s]; }), v = (t * 0.11) % P.length, i = Math.floor(v), p = P[i], q = P[(i + 1) % P.length], u = v - i, X = p[0] + (q[0] - p[0]) * u, Y = p[1] + (q[1] - p[1]) * u, d = q[0] < p[0] ? -1 : 1, by = Math.max(24, 34 * s), S = U.soz && performance.now() - U.soz.t < U.soz.n;
  c.save(); c.globalAlpha = Math.min(1, g * 1.6); c.globalCompositeOperation = "lighter"; isik(c, X + d * by * 0.34, Y - by * 0.2, by * 1.5, "255,196,96", 0.6 + 0.08 * Math.sin(t * 7)); c.globalCompositeOperation = "source-over"; person(c, X, Y, by, { act: S ? "talk" : "walk", say: true, t, seed: 4, dir: d, robe: "#3a4a72", hat: "bork", hatColor: "#c8463a", sash: "#e8c27a", kal: 1 });
  { const x = X + d * by * 0.36, y = Y - by * 0.34 + Math.sin(t * 4) * 0.8, r = by * 0.09; c.strokeStyle = "#3a2410"; c.lineWidth = Math.max(1, r * 0.5); c.beginPath(); c.moveTo(X + d * by * 0.14, y - r * 2.4); c.lineTo(x, y - r * 2); c.lineTo(x, y); c.stroke(); c.fillStyle = "#ffe9a0"; c.beginPath(); c.ellipse(x, y + r, r, r * 1.4, 0, 0, 7); c.fill(); c.fillStyle = "#7a4a1a"; c.fillRect(x - r, y - r * 0.7, 2 * r, r * 0.6); c.fillRect(x - r, y + r * 2.2, 2 * r, r * 0.6); }
  U.yer = [X, Y - by * 0.45, Math.max(26, by * 0.7)]; if (S) { const e = performance.now() - U.soz.t; bubble(c, Math.max(120, Math.min(w - 120, X)), Math.max(60, Y - by * 1.25), U.soz.s, Math.min(1, e / 160, (U.soz.n - e) / 300), 13); } c.restore();
}
const LAF = [() => _t("Her taraf sessiz, hünkârım. Kapılar kilitli."), () => _t("Harem bahçesinde bir gölge gördüm. Kediymiş."), () => _t("Siz uyumuyorsunuz, ben nasıl uyuyayım?"), () => _t("Mutfakta ışık yanıyor. Aşçı yine börek yiyor.")];
// dokunulduysa true; ayın ilk sorusu nizamı 1 artırır (kazanc: true)
export function bekciDokun(x, y, G) {
  if (U.g < 0.35 || !U.yer || Math.hypot(x - U.yer[0], y - U.yer[1]) > U.yer[2]) return null; const s = LAF[U.n++ % LAF.length](); U.soz = { s, t: performance.now(), n: sozSure(s) }; const C = G.court, m = monthIdx(G); if (!C || C.bekciAt === m) return { kazanc: false }; C.bekciAt = m; C.nizam = Math.min(100, C.nizam + 1); return { kazanc: true };
}
window.__sg = U;
