// Sahnedeki insanların başı (2.72): ayakta (life.js), oturan (oturan.js), at üstünde (binici.js) ve hamamdaki (hamamart.js) kişilerin başı
// konuşma ekranındaki yarım boy kişilerle aynı kalemden çıkar (surat.js); uzaktaki küçük kişide ince ayrıntı atlanır.
import { duzen, ceneli, suratCiz } from "./surat.js";
import { kisiYuz, sacRengi } from "./kisiyuz.js";
import { eyeColor } from "./face.js";
// renk #rrggbb olmalı: rgb(…) ve #rgb çevrilir
const IKI = v => Math.max(0, Math.min(255, Math.round(+v))).toString(16).padStart(2, "0");
export const hex6 = h => { if (typeof h !== "string") return null; if (h[0] === "#") return h.length === 7 ? h : h.length === 4 ? "#" + [...h.slice(1)].map(q => q + q).join("") : null; const m = h.match(/[\d.]+/g); return m && m.length > 2 ? "#" + IKI(m[0]) + IKI(m[1]) + IKI(m[2]) : null; };
const yasi = o => o.age || (o.cocuk ? 9 : 0) || (o.beard && /^#([b-f])/i.test(o.beard) && parseInt(o.beard.slice(3, 5), 16) > 160 ? 64 : o.genc ? 18 : o.beard ? 38 : 24);
const ASAGI = [0, 0.6], YUZ = new Map();   // kişinin yüz bilgisi: her karede yeniden kurulmasın
function yuzu(o, sd) {
  const ak = (o.yuzId || (typeof o.kim === "string" ? o.kim : "") || (o.yuz && o.yuz.g + "," + o.yuz.y + (o.ks ? o.ks.w : "")) || "f" + sd) + "|" + o.skin + o.beard + o.beardLen + o.biyik + o.brow + o.eye + o.hat + o.age + o.genc + o.cocuk + o.sac + o.gozluk; let L = YUZ.get(ak); if (L) return L;
  const beard = hex6(o.beard), biyik = hex6(o.biyik), kadin = o.hat === "yasmak";
  L = { skin: hex6(o.skin) || "#d9a882", beard, beardLen: beard ? Math.min(1.35, o.beardLen ?? 1) * 0.86 : 0, brow: hex6(o.brow) || undefined, eye: hex6(o.eye) || eyeColor(sd), age: yasi(o), woman: kadin, mustache: !kadin && !!(biyik || (beard && o.beardLen !== 0)), gozluk: o.gozluk, sac: hex6(o.sac) || undefined, genc: o.genc };
  if (biyik && !beard) { L.beard = biyik; L.beardLen = 0.15; }
  const Z = o.yuz && o.ks ? { yuz: o.yuz, gz: o.gz, ks: o.ks, brn: o.brn, dd: o.dd, cil: o.cil, al: o.al, yara: o.yara } : kisiYuz(o.yuzId || (typeof o.kim === "string" ? o.kim : "f" + sd), L);
  for (const k in Z) if (k !== "sr" && L[k] === undefined) L[k] = Z[k]; if (o.yuz) L.yuz = o.yuz;
  if (YUZ.size > 600) YUZ.clear(); YUZ.set(ak, L); return L;
}
// x, y başın ortası, r yarıçapı; o: figürün kendi seçenekleri (skin, beard, beardLen, yuz, ks, gz…); psi: başın dönüşü (radyan, + sağ); s: { t, talk, sd, expr ("uyku": gözü kapalı), gaze, acik: başı açık }
// Dönen: başın düzeni (başlık ve örtü aynı düzenle çizilsin diye)
export function basCiz(c, x, y, r, o, psi, s) {
  const L = yuzu(o, s.sd || 0), m = c.getTransform(), R = r * Math.hypot(m.a, m.b), D = duzen(L.yuz, psi, s.th || 0, ceneli(L)), uyku = s.expr === "uyku";
  c.save(); c.translate(x, y); c.scale(r, r);
  suratCiz(c, D, L, { R, t: s.t || 0, talk: s.talk || 0, seed: s.sd || 0, expr: uyku ? "sakin" : s.expr || "sakin", gaze: s.gaze === "asagi" ? ASAGI : typeof s.gaze === "string" ? undefined : s.gaze, goz: uyku ? "kapali" : undefined, sac: sacRengi(L), ortu: L.woman, acik: s.acik });
  c.restore(); return D;
}
// Bakış −1…1 → başın dönüşü: kimse tam önden bakmaz, yürüyen gittiği yöne döner
export const donus = look => { const l = Math.max(-1, Math.min(1, look || 0)); return 0.32 + l * (l < 0 ? 0.72 : 0.42); };
