// izosahne.js (2.71): imar şehrini ekrana koyar. Durağan resim (kasaba.js) bir kez, parça parça çizilir; tek arsa değişince yalnız orası yenilenir;
// yaklaşınca görünen yer keskin bir ikinci resme çizilir. Üstüne her karede yaşayanlar (izocanli.js) gelir.
import { KW, KH, KQ, sehirKur, sehirCiz, bacalar, arsaKutu, sehirCanli, isaret, yapiDamga, iz } from "./kasaba.js";
import { k01, yay } from "./canli.js";
const PAY = 260, H = { S: null, ana: "", ars: [], kat: null, i: -1, hazir: false, yk: null, yb: null };   // yk: yakın resim, yb: süren yakın çizim
export const sahneSil = () => { H.ana = ""; H.S = null; H.hazir = false; H.yk = H.yb = null; };
const tuval = (w, h) => { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); return c; };
const kutula = b => [Math.floor(b[0] - 2), Math.floor(b[1] - 2), Math.ceil(b[2] + 2), Math.ceil(b[3] + 2)];
function yenile(k, S, b) { k.save(); k.beginPath(); k.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]); k.clip(); sehirCiz(k, S, 0, 1e9, b); k.restore(); }
// durağan resmi güncel tutar; dönen değer: hazır mı
function duragan(T, P, o) {
  const ana = [T.p, o.ay, o.ev, o.yol, o.anit].join("|"), ars = T.plots.map((q, i) => { const s = P[i] || {}; return [s.b, s.bit, s.got, s.b && !s.bit ? Math.round(s.k * 20) : 0, o.hay && o.hay[0] === i ? o.hay[1] : ""].join(); });
  if (ana !== H.ana) { H.kat = H.kat || tuval((KW + PAY * 2) * KQ, (KH + PAY * 2) * KQ); H.S = sehirKur(T, P, o); bacalar(H.S); H.ana = ana; H.ars = ars; H.i = 0; H.hazir = false; H.yk = H.yb = null; }
  if (!H.hazir) { const k = H.kat.getContext("2d"); k.setTransform(KQ, 0, 0, KQ, PAY * KQ, PAY * KQ); H.i = sehirCiz(k, H.S, H.i, 24); H.hazir = H.i < 0; if (!H.hazir) return false; }
  const d = ars.map((a, i) => a === H.ars[i] ? -1 : i).filter(i => i >= 0); if (d.length) { const E = H.S, k = H.kat.getContext("2d"); H.S = sehirKur(T, P, o); bacalar(H.S); H.S.oyuncu = E.oyuncu; H.S.mey = E.mey; H.ars = ars; k.setTransform(KQ, 0, 0, KQ, PAY * KQ, PAY * KQ); for (const i of d) { const a = arsaKutu(E, i), b = arsaKutu(H.S, i), q = kutula([Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]); yenile(k, H.S, q); } H.yk = H.yb = null; }
  return true;
}
// yakın resim: kamera durunca görünen yer (biraz payla) ekran sıklığında çizilir
function yakin(w, h, dpr, cx, cy, z, now) {
  const q = Math.min(z * dpr, 7); if (z * dpr < KQ * 1.2) { H.yk = H.yb = null; return; } const g = [cx - w / 2 / z, cy - h / 2 / z, cx + w / 2 / z, cy + h / 2 / z], ic = r => r && r.q > q * 0.8 && r.q < q * 1.5 && r.r[0] <= g[0] + 1 && r.r[1] <= g[1] + 1 && r.r[2] >= g[2] - 1 && r.r[3] >= g[3] - 1, kam = [cx.toFixed(1), cy.toFixed(1), z.toFixed(3)].join(); if (kam !== H.kam) { H.kam = kam; H.kamT = now; }
  if (ic(H.yk) && !(H.yk.q < q * 0.96 && now - H.kamT > 400)) return; if (!H.yb || !ic(H.yb)) { if (now - H.kamT < 180) return; const px = w / z * 0.12, py = h / z * 0.12, r = [Math.max(-PAY, Math.floor(g[0] - px)), Math.max(-PAY, Math.floor(g[1] - py)), Math.min(KW + PAY, Math.ceil(g[2] + px)), Math.min(KH + PAY, Math.ceil(g[3] + py))]; if (r[2] <= r[0] || r[3] <= r[1]) return; const s = Math.min(q, Math.sqrt(6.5e6 / ((r[2] - r[0]) * (r[3] - r[1])))); H.yb = { r, q: s, i: 0, cv: tuval((r[2] - r[0]) * s, (r[3] - r[1]) * s) }; }
  const b = H.yb, k = b.cv.getContext("2d"); k.setTransform(b.q, 0, 0, b.q, -b.r[0] * b.q, -b.r[1] * b.q); if (!b.i) { k.save(); } b.i = sehirCiz(k, H.S, b.i, 6, b.r); if (b.i < 0) { H.yk = b; H.yb = null; }
}
// T, P, o: kasaba.js'teki gibi (o.hay: denenen yapı [arsa, yapı]). kam: { x, y, z }. o.hayT: denemenin başladığı an, sec: seçili arsa, hp: üstünde gezilen arsa
export function sahneCiz(ctx, w, h, dpr, kam, T, P, o, t, now, sec, hp) {
  const sicra = o.hay && now - o.hayT < 380, so = sicra ? { ...o, hay: null } : o, z = kam.z; if (!duragan(T, P, so)) return false; const S = H.S; S.P = P; S.yakin = z * dpr;
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(z, z); ctx.translate(-kam.x, -kam.y); ctx.imageSmoothingQuality = "medium"; ctx.drawImage(H.kat, -PAY, -PAY, KW + PAY * 2, KH + PAY * 2);
  yakin(w, h, dpr, kam.x, kam.y, z, now); if (H.yk) { const r = H.yk.r; ctx.drawImage(H.yk.cv, r[0], r[1], r[2] - r[0], r[3] - r[1]); }
  sehirCanli(ctx, S, t);
  T.plots.forEach((q, i) => { const s = P[i], se = sec === i; if ((s && s.b) || (se && o.hay)) { if (se) isaret(ctx, q, "yok", t, 1); } else isaret(ctx, q, q.kind === "miri" || (s && s.got) ? "bos" : q.kind, t, se || hp === i); });
  if (sicra) { const q = T.plots[o.hay[0]], k = yay(k01((now - o.hayT) / 380)), [X, Y] = iz(q.x + q.w / 2, q.y + q.h / 2); ctx.save(); ctx.globalAlpha = 0.86; ctx.translate(X, Y); ctx.scale(k, k); ctx.translate(-X, -Y); yapiDamga(ctx, o.hay[1], q, o, S.B); ctx.restore(); }
  ctx.restore(); return true;
}
