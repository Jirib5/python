// At çizimi (2.9.3): gerçek ata benzeyen baş (yandan), yele ve koşan bacaklar. Duran at (flat.js) ve koşan at (anim.js) aynı başı kullanır.
// Baş kendi ekseninde çizilir: (0,0) kulak dibi, (1,0) burun ucu; birim başın boyudur (L), a başın yere eğimi (radyan).
import { smoothPath } from "./flat.js";
import { shadeHex as dk } from "./life.js";

const TAU = Math.PI * 2;
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const isikli = c => { const m = c[0] === "#" ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : (c.match(/[\d.]+/g) || [120, 80, 50]).slice(0, 3).map(Number); return (m[0] + m[1] + m[2]) / 765; };
// alın, burun kemiği, burun deliği kabarıklığı, dudaklar, çene çukuru, yuvarlak yanak
const BAS = [[-0.02, -0.03], [0.07, -0.075], [0.19, -0.112], [0.31, -0.112], [0.45, -0.082], [0.6, -0.052], [0.74, -0.036], [0.85, -0.04], [0.93, -0.026], [0.985, 0.022], [1.0, 0.078], [0.975, 0.125], [0.945, 0.142], [0.93, 0.18], [0.875, 0.203], [0.825, 0.182], [0.76, 0.163], [0.64, 0.182], [0.53, 0.226], [0.43, 0.292], [0.32, 0.346], [0.2, 0.36], [0.09, 0.318], [0.02, 0.23], [-0.02, 0.1]];
// başın üstündeki bir noktanın resimdeki yeri
export const basNokta = (x, y, L, a) => (u, v) => [x + L * (u * Math.cos(a) - v * Math.sin(a)), y + L * (u * Math.sin(a) + v * Math.cos(a))];

// o: { coat, mane, line, t, lw, geri: kulaklar geriye yatık (0…1), ruz: rüzgâr (0…1), kir(c): tüyün üstündeki kir }
export function atBasi(c, x, y, L, a, o = {}) {
  const coat = o.coat, mane = o.mane, line = o.line || dk(coat, 0.6), t = o.t || 0, lw = o.lw || Math.max(1, L * 0.012), pr = isikli(coat), ince = L > 26;
  c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = c.lineCap = "round";
  // kulak: kökten sivrilen yaprak; ara sıra oynar
  const kulak = (bx, by, uz, iç) => {
    const oy = Math.sin(t * 0.9 + bx * 40) > 0.93 ? Math.sin(t * 18) * 0.12 : 0, q = -a - Math.PI / 2 + 0.16 - (o.geri || 0) * 0.75 + oy, ux = Math.cos(q), uy = Math.sin(q), P = (u, v) => [bx + ux * u * uz - uy * v, by + uy * u * uz + ux * v];
    smoothPath(c, [P(-0.12, -0.046), P(0.36, -0.062), P(0.74, -0.034), [...P(1, 0.012), 1], P(0.7, 0.045), P(0.34, 0.058), P(-0.12, 0.05)], L); c.fillStyle = iç ? dk(coat, 0.84) : coat; c.fill(); c.strokeStyle = line; c.lineWidth = lw; c.stroke();
    if (ince) { smoothPath(c, [P(0.1, 0.004), P(0.45, -0.012), [...P(0.86, 0.012), 1], P(0.5, 0.032), P(0.1, 0.034)], L); c.fillStyle = dk(coat, 0.55); c.fill(); }
  };
  kulak(0.105, -0.06, 0.19, true);
  smoothPath(c, BAS, L); c.fillStyle = coat; c.fill();
  if (ince) {
    c.save(); smoothPath(c, BAS, L); c.clip();
    const leke = (u, v, rx, ry, r, k) => { c.save(); c.translate(u * L, v * L); c.scale(rx / ry, 1); const g = c.createRadialGradient(0, 0, 0, 0, 0, ry * L); g.addColorStop(0, `rgba(${r},${k})`); g.addColorStop(1, `rgba(${r},0)`); c.fillStyle = g; c.fillRect(-ry * L, -ry * L, ry * L * 2, ry * L * 2); c.restore(); };
    leke(0.24, 0.14, 0.17, 0.15, "255,255,255", 0.05 + 0.2 * pr); leke(0.5, -0.05, 0.3, 0.05, "255,255,255", 0.06 + 0.22 * pr);   // yanak ve burun kemiği ışığı
    leke(0.6, 0.12, 0.2, 0.07, "40,22,26", 0.26); leke(0.34, 0.33, 0.22, 0.07, "40,22,26", 0.3); leke(0.17, -0.045, 0.06, 0.035, "40,22,26", 0.24);   // yanağın önündeki çukur, çene altı, göz üstü
    const g = c.createLinearGradient(L * 0.74, 0, L, 0); g.addColorStop(0, "rgba(46,34,40,0)"); g.addColorStop(1, `rgba(46,34,40,${pr > 0.6 ? 0.5 : 0.62})`); c.fillStyle = g; c.fillRect(L * 0.7, -L * 0.2, L * 0.4, L * 0.5);   // koyu, kadife burun
    if (o.akitma) { smoothPath(c, [[0.17, -0.13], [0.24, -0.075], [0.4, -0.075], [0.7, -0.02], [0.86, -0.012], [0.86, -0.08], [0.5, -0.12], [0.3, -0.16]], L); c.fillStyle = "rgba(250,246,236,.92)"; c.fill(); }
    if (o.kir) o.kir(c, L);
    c.restore();
  }
  // dış çizgi: enseden buruna, çeneden yuvarlak yanağa; boyunla birleştiği yer çizgisiz
  c.strokeStyle = line; c.lineWidth = lw; smoothPath(c, BAS.slice(0, 23), L, false); c.stroke();
  // göz: iri, koyu, badem; üst kapak kalın
  c.save(); c.translate(L * 0.292, -L * 0.012); c.rotate(0.12);
  if (ince) { c.fillStyle = dk(coat, 0.72); c.beginPath(); c.ellipse(0, 0, L * 0.05, L * 0.034, 0, 0, TAU); c.fill(); }
  c.fillStyle = "#1a0f0a"; c.beginPath(); c.moveTo(-L * 0.043, L * 0.008); c.quadraticCurveTo(-L * 0.01, -L * 0.044, L * 0.043, -L * 0.002); c.quadraticCurveTo(L * 0.008, L * 0.036, -L * 0.043, L * 0.008); c.fill();
  if (ince) { c.fillStyle = "rgba(150,90,50,.55)"; c.beginPath(); c.ellipse(0, L * 0.008, L * 0.022, L * 0.012, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(L * 0.008, -L * 0.012, L * 0.009, L * 0.006, 0, 0, TAU); c.fill();
    c.strokeStyle = dk(coat, 0.4); c.lineWidth = lw * 1.2; c.beginPath(); c.moveTo(-L * 0.052, L * 0.004); c.quadraticCurveTo(-L * 0.012, -L * 0.054, L * 0.05, -L * 0.006); c.stroke();
    c.lineWidth = lw * 0.7; c.strokeStyle = dk(coat, 0.7); c.beginPath(); c.moveTo(-L * 0.045, -L * 0.03); c.quadraticCurveTo(0, -L * 0.076, L * 0.052, -L * 0.034); c.stroke(); }
  c.restore();
  // burun deliği: soluk aldıkça açılan virgül; dudak çizgisi
  const n = 1 + Math.sin(t * (o.ruz ? 9 : 1.8)) * 0.1;
  c.fillStyle = pr > 0.35 ? "#3a2226" : "#0c0606"; c.beginPath(); c.moveTo(L * 0.905, L * 0.03); c.bezierCurveTo(L * 0.9, -L * 0.006, L * 0.945, -L * 0.008 * n, L * 0.957, L * 0.024); c.bezierCurveTo(L * 0.963, L * 0.05 * n, L * 0.935, L * 0.058 * n, L * 0.93, L * 0.04); c.quadraticCurveTo(L * 0.922, L * 0.026, L * 0.905, L * 0.03); c.fill();
  c.strokeStyle = dk(coat, 0.42); c.lineWidth = lw; c.beginPath(); c.moveTo(L * 0.972, L * 0.127); c.quadraticCurveTo(L * 0.9, L * 0.136, L * 0.835, L * 0.108); c.stroke();
  if (ince) { c.globalAlpha *= 0.45; c.lineWidth = lw * 0.8; c.beginPath(); c.moveTo(L * 0.44, L * 0.07); c.quadraticCurveTo(L * 0.56, L * 0.055, L * 0.7, L * 0.05); c.stroke(); c.globalAlpha /= 0.45; }   // elmacık çizgisi
  kulak(0.03, -0.045, 0.205, false);
  // perçem: iki kulağın arasından alına dökülür
  const w = (o.ruz || 0) * (0.05 + Math.sin(t * 9) * 0.02), r = i => Math.sin(t * 1.6 + i) * 0.008;
  smoothPath(c, [[-0.02, -0.07], [0.09, -0.125 - w], [0.2, -0.118 - w], [0.31, -0.058 - w + r(1), 1], [0.215, -0.066 - w], [0.225, -0.012 - w * 0.6 + r(2), 1], [0.13, -0.046], [0.1, 0.008 + r(3), 1], [0.03, -0.02]], L); c.fillStyle = mane; c.fill();
  c.restore();
}

// Baştaki takım. tk: { yular, alin }; f: renge ışık uygular. Gem halkasının yerini döndürür (dizgin oradan başlar)
export function atYulari(c, x, y, L, a, tk, t = 0, f = z => z, ruz = 0) {
  const P = basNokta(x, y, L, a), y0 = tk.yular;
  if (y0) {
    const w = Math.max(1, L * (y0.rope ? 0.03 : 0.04)), cz = (...q) => { c.beginPath(); q.forEach(([u, v], i) => c[i ? "lineTo" : "moveTo"](...P(u, v))); c.stroke(); };
    c.save(); c.lineCap = c.lineJoin = "round"; c.strokeStyle = f(y0.col); c.lineWidth = w;
    cz([0.05, -0.03], [0.44, 0.1], [0.66, 0.1], [0.84, 0.115]); cz([0.665, -0.046], [0.672, 0.05], [0.65, 0.18]); cz([0.05, -0.03], [0.1, 0.12], [0.16, 0.355]);
    if (!y0.rope) { cz([0.06, 0], [0.12, -0.04], [0.165, -0.108]); const [gx, gy] = P(0.845, 0.116); c.lineWidth = Math.max(1, L * 0.018); c.strokeStyle = f(y0.metal); c.beginPath(); c.arc(gx, gy, L * 0.034, 0, TAU); c.stroke(); for (const q of [[0.66, 0.1], [0.115, -0.02]]) { const [u, v] = P(...q); c.fillStyle = f(y0.metal); c.beginPath(); c.arc(u, v, L * 0.024, 0, TAU); c.fill(); } }
    c.restore();
  }
  if (tk.alin) {
    const [ax, ay] = P(0.17, -0.105), s = L / 0.36, d = Math.sin(t * 2) * s * 0.01 - ruz * s * 0.1;
    c.fillStyle = f(tk.alin.col); c.beginPath(); c.moveTo(ax - s * 0.012, ay); c.quadraticCurveTo(ax - s * 0.036 + d * 0.6, ay - s * 0.07, ax - s * 0.012 + d, ay - s * 0.14); c.quadraticCurveTo(ax + s * 0.028 + d * 0.3, ay - s * 0.07, ax + s * 0.014, ay); c.fill();
    c.fillStyle = f(tk.alin.metal || "#d8ab3c"); c.beginPath(); c.arc(ax, ay, s * 0.022, 0, TAU); c.fill(); c.fillStyle = f(tk.alin.gem); c.beginPath(); c.arc(ax, ay, s * 0.014, 0, TAU); c.fill();
  }
  return P(0.845, 0.13);
}

// Yele: boynun sırtından tutam tutam dökülür. tepe: ense → cidago noktaları; ruz 0: yana düşer, 1: geriye uçar
export function yele(c, s, tepe, mane, t, ruz = 0, boy = 0.12) {
  const n = 15, N = tepe.length - 1, at = u => { const k = Math.min(N - 0.001, u * N), i = k | 0, q = k - i; return [tepe[i][0] + (tepe[i + 1][0] - tepe[i][0]) * q, tepe[i][1] + (tepe[i + 1][1] - tepe[i][1]) * q]; };
  const tutam = (i, kalin) => {
    const u = i / (n - 1), [x, y] = at(u), l = boy * (0.72 + rnd(i) * 0.4) * (u < 0.1 ? 0.8 : 1), d = Math.sin(t * (ruz ? 9 : 1.6) + i * 0.8), dx = ruz ? -l * (1.05 + d * 0.1) : -l * (0.16 + d * 0.05), dy = ruz ? l * (0.12 + d * 0.2) : l, w = kalin;
    c.beginPath(); c.moveTo((x + w) * s, (y - w * 0.7) * s); c.quadraticCurveTo((x + w * 0.9 + dx * 0.3) * s, (y + dy * 0.55 - (ruz ? l * 0.12 : 0)) * s, (x + dx) * s, (y + dy) * s); c.quadraticCurveTo((x - w + dx * 0.35) * s, (y + dy * 0.45) * s, (x - w) * s, (y + w * 0.7) * s); c.closePath();
  };
  c.fillStyle = mane; c.strokeStyle = dk(mane, 0.72); c.lineJoin = "round";
  for (let i = n - 1; i >= 0; i--) { tutam(i, 0.032); c.fill(); if (s > 90) { c.lineWidth = Math.max(0.8, s * 0.0028); c.stroke(); } }
  // sırttaki dolgun kök
  c.lineCap = "round"; c.lineWidth = s * 0.03; c.strokeStyle = mane; smoothPath(c, tepe, s, false); c.stroke();
}

// Koşan atın bacağı: iki kemik, diz (önde ileri) ya da ökçe (arkada geri) bükülür; ayak yeri süpürür, sonra kalkıp öne atılır
export function kosanBacak(c, s, bx, by, p, arka, renk, kenar, tirnak) {
  const U = arka ? 0.225 : 0.215, V = arka ? 0.24 : 0.225, yer = 0.195, sn = Math.sin(p), kalk = Math.max(0, Math.cos(p));
  let fx = bx + sn * 0.27 + (arka ? -0.02 : 0.03), fy = yer - kalk * 0.15 - Math.max(0, sn) * 0.03;
  let dx = fx - bx, dy = fy - by, d = Math.hypot(dx, dy); const en = U + V - 0.008; if (d > en) { fx = bx + dx / d * en; fy = by + dy / d * en; dx = fx - bx; dy = fy - by; d = en; }
  const A = Math.acos(Math.max(-1, Math.min(1, (U * U + d * d - V * V) / (2 * U * d)))), q = Math.atan2(dy, dx) + (arka ? A : -A), kx = bx + Math.cos(q) * U, ky = by + Math.sin(q) * U;
  const b = Math.atan2(fy - ky, fx - kx), hx = fx + Math.cos(b - 0.5 - kalk * -1.2) * 0.045, hy = fy + Math.sin(b - 0.5 - kalk * -1.2) * 0.045;
  const parca = (x0, y0, w0, x1, y1, w1, e) => { const n = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, cx = Math.cos(n), cy = Math.sin(n); c.beginPath(); c.moveTo((x0 + cx * w0) * s + cx * e, (y0 + cy * w0) * s + cy * e); c.lineTo((x1 + cx * w1) * s + cx * e, (y1 + cy * w1) * s + cy * e); c.lineTo((x1 - cx * w1) * s - cx * e, (y1 - cy * w1) * s - cy * e); c.lineTo((x0 - cx * w0) * s - cx * e, (y0 - cy * w0) * s - cy * e); c.closePath(); c.fill(); };
  const yuv = (x, y, r, e) => { c.beginPath(); c.arc(x * s, y * s, r * s + e, 0, TAU); c.fill(); };
  const lw = s > 40 ? Math.max(1, s * 0.006) : 0;
  for (const [r, e] of lw ? [[kenar, lw], [renk, 0]] : [[renk, 0]]) { c.fillStyle = r; parca(bx, by, arka ? 0.075 : 0.056, kx, ky, arka ? 0.03 : 0.029, e); yuv(bx, by, arka ? 0.075 : 0.056, e); yuv(kx, ky, 0.03, e); parca(kx, ky, 0.024, fx, fy, 0.016, e); yuv(fx, fy, 0.0215, e); parca(fx, fy, 0.018, hx, hy, 0.02, e); }
  const h = Math.atan2(hy - fy, hx - fx); c.save(); c.translate(hx * s, hy * s); c.rotate(h); c.fillStyle = tirnak; c.beginPath(); c.moveTo(-s * 0.004, -s * 0.022); c.lineTo(s * 0.036, -s * 0.032); c.lineTo(s * 0.036, s * 0.03); c.lineTo(-s * 0.004, s * 0.021); c.closePath(); c.fill(); c.restore();
}
