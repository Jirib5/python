// imza.js (2.73): şehzadenin adı, kendi el yazısıyla. Kara mektubun son oyununda üstünden geçilir, mektubun altında durur.
// Harf ölçüsü: küçük harfin boyu 1, satır çizgisi 0, yukarı artı. Her harf bir öncekinin kuyruğundan başlar; sonuç üç çizgidir: baş harf, adın gerisi, alttaki kuyruk.
const HARF = {
  a: [1.3, [0.9, 0.92], [0.5, 1.02], [0.14, 0.62], [0.16, 0.12], [0.46, -0.02], [0.8, 0.36], [0.94, 0.98], [0.9, 0.34], [1.02, 0.02], [1.3, 0.2]],
  b: [1.22, [0.34, 0.9], [0.56, 1.72], [0.42, 2.14], [0.24, 1.7], [0.16, 0.7], [0.26, 0.08], [0.58, 0], [0.84, 0.36], [0.7, 0.92], [0.92, 0.84], [1.22, 0.84]],
  d: [1.34, [0.88, 0.9], [0.5, 1.02], [0.14, 0.62], [0.16, 0.12], [0.46, -0.02], [0.82, 0.4], [1.04, 2.12], [0.94, 0.5], [1.04, 0.02], [1.34, 0.2]],
  e: [1.12, [0.34, 0.42], [0.72, 0.7], [0.6, 1.02], [0.26, 0.82], [0.16, 0.3], [0.44, -0.02], [0.8, 0.08], [1.12, 0.34]],
  h: [1.36, [0.34, 0.9], [0.56, 1.72], [0.42, 2.14], [0.24, 1.7], [0.18, 0.04], [0.3, 0.66], [0.62, 1.02], [0.86, 0.78], [0.86, 0.26], [1.02, 0], [1.36, 0.2]],
  k: [1.34, [0.34, 0.9], [0.56, 1.72], [0.42, 2.14], [0.24, 1.7], [0.18, 0.04], [0.28, 0.62], [0.6, 1.04], [0.82, 0.84], [0.62, 0.54], [0.36, 0.5], [0.66, 0.34], [0.9, 0.02], [1.34, 0.18]],
  m: [1.86, [0.18, 0.96], [0.2, 0.04], [0.3, 0.66], [0.56, 1.02], [0.74, 0.76], [0.74, 0.04], [0.84, 0.66], [1.1, 1.02], [1.3, 0.76], [1.32, 0.22], [1.48, 0], [1.86, 0.2]],
  n: [1.34, [0.18, 0.96], [0.2, 0.04], [0.3, 0.66], [0.58, 1.02], [0.8, 0.76], [0.82, 0.22], [0.98, 0], [1.34, 0.2]],
  o: [1.14, [0.58, 0.98], [0.2, 0.7], [0.16, 0.18], [0.46, -0.02], [0.78, 0.3], [0.74, 0.84], [0.52, 1.0], [0.78, 0.84], [1.14, 0.94]],
  r: [1.1, [0.26, 0.96], [0.32, 1.16], [0.48, 0.96], [0.74, 0.92], [0.7, 0.3], [0.84, 0], [1.1, 0.16]],
  u: [1.44, [0.22, 0.98], [0.2, 0.34], [0.42, 0], [0.74, 0.24], [0.94, 0.98], [0.9, 0.32], [1.08, 0], [1.44, 0.2]],
};
// baş harf: [birinci çizgi, sonraki harfe bağlanan ikinci çizginin başı, küçük harflerin başladığı yer]
const BUYUK = {
  K: [[[0.1, 1.9], [0.44, 2.3], [0.66, 2.1], [0.5, 1.1], [0.34, 0.1], [0.08, -0.14], [-0.2, 0.1]], [[1.56, 2.28], [1.1, 1.66], [0.62, 1.16], [0.5, 1.04], [0.78, 1.06], [1.08, 0.6], [1.4, 0.04], [1.74, 0.14]], 1.72],
  A: [[[-0.3, 0.3], [0, 0], [0.4, 0.66], [0.9, 1.9], [1.14, 2.4], [1.18, 1.6], [1.2, 0.5], [1.34, -0.02]], [[0.22, 0.8], [0.7, 0.72], [1.36, 0.86], [1.66, 0.94]], 1.6],
  O: [[[1.06, 2.26], [0.44, 1.98], [0.1, 1.1], [0.34, 0.24], [0.94, 0], [1.56, 0.56], [1.66, 1.5], [1.24, 2.22], [0.86, 2.16], [0.94, 1.86], [1.5, 1.86], [1.94, 2.16]], [[1.7, 0.7], [1.84, 0.86]], 1.74],
  Y: [[[-0.06, 2.0], [0.24, 2.28], [0.36, 1.8], [0.5, 1.32], [0.86, 1.3], [1.24, 1.9], [1.36, 2.3], [1.22, 1.1], [0.92, -0.3], [0.5, -0.74], [0.24, -0.5], [0.6, -0.06], [1.2, 0.4]], [[1.3, 0.5], [1.5, 0.72]], 1.42],
};
const YATIK = 0.22;
// noktaların içinden geçen yumuşak çizgi, eşit aralıklı
function duz(Q, adim) {
  const L = []; for (let i = 0; i < Q.length - 1; i++) { const a = Q[Math.max(0, i - 1)], b = Q[i], d = Q[i + 1], e = Q[Math.min(Q.length - 1, i + 2)]; for (let k = 0; k < 14; k++) { const u = k / 14, f = j => 0.5 * (2 * b[j] + (d[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * u * u + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * u ** 3); L.push([f(0), f(1)]); } } L.push(Q[Q.length - 1]);
  const R = [L[0]]; let kal = adim; for (let i = 1; i < L.length; i++) { let [x, y] = L[i - 1]; const [X, Y] = L[i]; let d = Math.hypot(X - x, Y - y); while (d >= kal) { x += (X - x) * kal / d; y += (Y - y) * kal / d; R.push([x, y]); d -= kal; kal = adim; } kal -= d; } if (Math.hypot(R[R.length - 1][0] - L[L.length - 1][0], R[R.length - 1][1] - L[L.length - 1][1]) > adim * 0.4) R.push(L[L.length - 1]); return R;
}
const BEL = {};
// adın üç çizgisi, verilen kutuya (x, y, en, boy) sığar
export function imza(ad = "Korkud", X = 22, Y = 18, en = 270, boy = 140, adim = 4) {
  const no = [ad, X, Y, en, boy, adim].join(); if (BEL[no]) return BEL[no];
  const bas = BUYUK[ad[0]] || BUYUK.K, ic = [...bas[1]]; let x = bas[2];
  for (const h of ad.slice(1).toLowerCase()) { const H = HARF[h] || HARF.u; for (let i = 1; i < H.length; i++) ic.push([x + H[i][0], H[i][1]]); x += H[0] - 0.14; }
  const son = [[x + 0.3, -0.34], [x * 0.72, -0.66], [x * 0.3, -0.8], [-0.1, -0.96], [-0.5, -1.2], [-0.2, -1.44], [x * 0.36, -1.24], [x * 0.8, -1.02], [x + 1, -1.16]];
  const C = [bas[0], ic, son].map(Q => Q.map(([a, b]) => [a + b * YATIK, -b])), T = C.flat(), x0 = Math.min(...T.map(p => p[0])), x1 = Math.max(...T.map(p => p[0])), y0 = Math.min(...T.map(p => p[1])), y1 = Math.max(...T.map(p => p[1])), s = Math.min(en / (x1 - x0), boy / (y1 - y0));
  const ox = X + (en - s * (x1 - x0)) / 2 - x0 * s, oy = Y + (boy - s * (y1 - y0)) / 2 - y0 * s; return BEL[no] = C.map(Q => duz(Q.map(([a, b]) => [ox + a * s, oy + b * s]), adim));
}
// kamış ucu: yana giderken ince, inerken kalın
export function murekkep(c, L, w, renk) {
  if (L.length < 2) return; c.save(); c.strokeStyle = renk; c.lineCap = "round"; c.lineJoin = "round"; const K = L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], q = Math.atan2(b[1] - a[1], b[0] - a[0]); return 0.42 + 0.58 * Math.abs(Math.sin(q + 0.62)); });
  for (let i = 1; i < L.length; i++) { const k = (K[Math.max(0, i - 2)] + K[i - 1] + K[i] + K[Math.min(L.length - 1, i + 1)]) / 4, uc = Math.min(1, (i + 1) / 5, (L.length - i + 1) / 5); c.lineWidth = w * k * (0.5 + 0.5 * uc); c.beginPath(); c.moveTo(L[i - 1][0], L[i - 1][1]); c.lineTo(L[i][0], L[i][1]); c.stroke(); } c.restore();
}
// kac: kaç çizgi yazıldı (0–3, kesirli olabilir)
export function imzaCiz(c, ad, x, y, en, boy, renk, kac = 9, w = 6) { let n = 0; for (const Q of imza(ad, x, y, en, boy)) { murekkep(c, Q.slice(0, Math.max(0, Math.ceil((kac - n) * Q.length))), w, renk); n++; } }
