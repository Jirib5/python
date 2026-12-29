// Sahnedeki iri kişilerin başı (2.71): ayakta (life.js) ve oturan (flat.js) insanlar yakından görünürken baş, kulak, kısa saç ve yüz,
// konuşma ekranındaki yarım boy kişilerle aynı boyayla çizilir. Uzaktaki küçük kişi eskisi gibi sade kalır (face.js).
import { yuzCiz, DUZ } from "./talker.js";
import { kafa } from "./sehzadeciz.js";
import { ten, kulak, sacArka, sakak, golge } from "./yuzboya.js";
import { kisiYuz, sacRengi } from "./kisiyuz.js";
import { eyeColor } from "./face.js";
const hex6 = h => typeof h === "string" && h[0] === "#" && h.length === 7;
// ekrandaki gerçek boyu: başın yarıçapı kaç piksel
export const basPx = (c, r) => { const m = c.getTransform(); return r * Math.hypot(m.a, m.b); };
export const YAKIN = 15;   // bu yarıçaptan (piksel) sonra ayrıntılı baş
const yasi = o => o.age || (o.cocuk ? 9 : 0) || (o.beard && /^#([b-f])/i.test(o.beard) && parseInt(o.beard.slice(3, 5), 16) > 160 ? 64 : o.genc ? 18 : o.beard ? 38 : 24);
// x, y başın ortası, r yarıçapı; o: figürün kendi seçenekleri (skin, beard, beardLen, yuz, ks, gz…); d: yüzün döndüğü yan (r'nin katı, + sağ); s: { t, talk, sd, expr ("uyku": gözü kapalı) }
export function basCiz(c, x, y, r, o, d, s) {
  if (!hex6(o.skin) || (o.beard && !hex6(o.beard))) return false;
  const kadin = o.hat === "yasmak"; let L = o.basL;
  if (!L) {
    L = { skin: o.skin, beard: o.beard || null, beardLen: o.beard ? Math.min(1.35, o.beardLen ?? 1) * 0.86 : 0, brow: hex6(o.brow) ? o.brow : undefined, eye: o.eye || eyeColor(s.sd), age: yasi(o), woman: kadin, mustache: !!(o.biyik || (o.beard && o.beardLen !== 0)), gozluk: o.gozluk, sac: o.sac, genc: o.genc };
    if (o.biyik && !L.beard) { L.beard = o.biyik; L.beardLen = 0.15; }
    const Z = o.yuz && o.ks ? { yuz: o.yuz, gz: o.gz, ks: o.ks, brn: o.brn, dd: o.dd, cil: o.cil, al: o.al, yara: o.yara } : kisiYuz(o.yuzId || (typeof o.kim === "string" ? o.kim : "f" + (o.seed || 0)), L);
    for (const k in Z) if (k !== "sr" && L[k] === undefined) L[k] = Z[k]; if (o.yuz) L.yuz = o.yuz;
  }
  const R = 42, k = r / R, Y = L.yuz || DUZ, kw = R * Y.g, kh = R * 1.14 * Y.y, sac = sacRengi(L), q = Math.max(-0.3, Math.min(0.3, d || 0)), don = q * 2.4;
  c.save(); c.translate(x, y); c.scale(k, k);
  if (!kadin) { sacArka(c, 0, 0, R, kw, sac, don); for (const n of [-1, 1]) kulak(c, 0, 0, R, n, L.skin, kw, don); }
  const basi = () => kafa(c, 0, 0, R, kh, Y);
  ten(c, basi, 0, 0, R, kh, L.skin, { yas: L.age, al: L.al, ex: R * 0.395 * (0.4 + Y.g * 0.6), ey: -R * 0.07, my: R * (0.6 + (Y.y - 1) * 0.6) });
  basi(); c.strokeStyle = golge(L.skin, 0.6); c.lineWidth = R * 0.04; c.stroke();
  if (!kadin) sakak(c, 0, 0, R, kh, Y, L.beard && L.beardLen > 0.2 ? L.beard : sac, { alt: L.beard && L.beardLen > 0.2 ? 0 : L.age < 16 ? 0.08 : 0.17, kalin: L.age > 60 ? 0.8 : 1 });
  const uyku = s.expr === "uyku"; yuzCiz(c, q * R * 0.9, 0, R, L, uyku ? "sakin" : s.expr || "sakin", s.t || 0, s.talk || 0, s.sd || 0, { bas: 0, gaze: s.gaze, goz: uyku ? "kapali" : undefined });
  c.restore(); return true;
}
