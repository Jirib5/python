// Osmanlı kitaplığı: yazmalar raflarda dik değil üst üste yatık durur. Kimi cildinin kenarını, kimi üstüne adı yazılmış kâğıt kenarını gösterir;
// arada tomarlar ve kubur (yuvarlak tomar kutusu) olur. Duvar bir kez çizilip saklanır, her karede yüzlerce kitap yeniden boyanmaz.
const TAU = Math.PI * 2, rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const CILT = ["#7a1f2b", "#2f5a4a", "#34466e", "#7a5228", "#5a2a4a", "#9a4428", "#43302a"], RAF = [150, 262, 374, 486], GOZ = [[16, 390], [410, 790], [810, 1184]];
const R = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); }, E = (c, r, x, y, a, b = a) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const kemer = (c, x0, x1, top, omuz, alt) => { const m = (x0 + x1) / 2, k = top + (omuz - top) * 0.25; c.moveTo(x0, alt); c.lineTo(x0, omuz); c.quadraticCurveTo(x0, k, m, top); c.quadraticCurveTo(x1, k, x1, omuz); c.lineTo(x1, alt); };

function yigin(c, x, w, taban, boy, s) {
  let y = taban;
  for (let i = 0; i < 9; i++) {
    const h = 9 + Math.floor(rnd(s + i * 3) * 8); if (taban - y + h > boy) return;
    const en = w - rnd(s + i * 7 + 2) * 16, a = x + (w - en) * rnd(s + i * 5 + 1), r = CILT[Math.floor(rnd(s * 3 + i * 11) * CILT.length)]; y -= h;
    R(c, r, a, y, en, h - 1); R(c, "rgba(0,0,0,.28)", a, y + h - 3, en, 2);
    if (rnd(s + i * 13 + 4) < 0.42) {   // kâğıt kenarı dışarıda, üstünde kitabın adı
      R(c, "#ead9b4", a + 3, y + 2, en - 5, h - 5); c.strokeStyle = "rgba(70,40,24,.75)"; c.lineWidth = 1.4; c.beginPath(); const m = a + en * 0.5, q = y + h * 0.45;
      c.moveTo(m - 11, q); c.quadraticCurveTo(m - 6, q - 4, m - 2, q); c.quadraticCurveTo(m + 3, q + 3, m + 7, q - 1); c.lineTo(m + 11, q - 3); c.stroke();
    } else { R(c, "#c9a24a", a + en * 0.14, y, 2, h - 1); R(c, "#c9a24a", a + en * 0.86 - 2, y, 2, h - 1); if (h > 11) E(c, "#c9a24a", a + en / 2, y + h / 2 - 1, 6, 2); }
  }
}
function tomar(c, x, taban, s) {   // üst üste üç tomar
  for (const [dx, dy] of [[11, 10], [33, 10], [22, 28]]) { E(c, "#d9c290", x + dx, taban - dy, 10); E(c, "#a8864c", x + dx, taban - dy, 6); E(c, "#5a3a20", x + dx, taban - dy, 2.4); }
  E(c, CILT[Math.floor(rnd(s) * 5)], x + 58, taban - 7, 10, 7); R(c, "#8a6a2a", x + 48, taban - 44, 20, 38); E(c, "#c9a24a", x + 58, taban - 45, 10, 4); R(c, "#c9a24a", x + 48, taban - 30, 20, 3);   // kubur
}
function ciz(c) {
  R(c, "#ecdcc0", 0, 0, 1200, 540);
  R(c, "#7a2a30", 0, 10, 1200, 22); R(c, "#c9a24a", 0, 10, 1200, 2); R(c, "#c9a24a", 0, 30, 1200, 2);   // kalem işi kuşak
  for (let x = 20; x < 1200; x += 40) { E(c, "#e8c27a", x, 21, 5); E(c, "#2f5a4a", x, 21, 2.4); E(c, "#c9a24a", x + 20, 21, 2); }
  R(c, "#6a4026", 0, 40, 1200, 480); R(c, "#7d5030", 0, 40, 1200, 4);
  GOZ.forEach(([x0, x1], g) => {
    const m = (x0 + x1) / 2, tepe = x => { const k = Math.abs(x - m) / ((x1 - x0) / 2); return 58 + 84 * k * k; };   // kemerin o noktadaki yüksekliği
    c.save(); c.beginPath(); kemer(c, x0, x1, 50, 142, 496); c.closePath(); c.fillStyle = "#33200f"; c.fill(); c.clip();
    RAF.forEach((y, j) => {
      let x = x0 + 8, i = 0;
      while (x < x1 - 46) {
        const s = g * 97 + j * 31 + i * 7.3, w = Math.min(x1 - 8 - x, 56 + rnd(s) * 26), boy = Math.min(92, y - (j ? RAF[j - 1] + 18 : Math.max(tepe(x), tepe(x + w)) + 8));
        if (j && rnd(s + 5) < 0.12 && w > 66) tomar(c, x, y, s); else if (boy > 12) yigin(c, x, w, y, Math.min(boy, 52 + rnd(s + 9) * 44), s);
        x += w + 7 + rnd(s + 3) * 9; i++;
      }
      R(c, "#4a2c18", x0, y, x1 - x0, 10); R(c, "#8a5a34", x0, y, x1 - x0, 2); if (j < 3) R(c, "rgba(0,0,0,.3)", x0, y + 10, x1 - x0, 7);
    });
    c.restore(); c.beginPath(); kemer(c, x0, x1, 50, 142, 496); c.strokeStyle = "#3a2414"; c.lineWidth = 7; c.stroke(); c.strokeStyle = "#c9a24a"; c.lineWidth = 2; c.stroke();
    for (const [x, d] of [[x0 + 30, 1], [x1 - 30, -1]]) { E(c, "#c9a24a", x, 66, 7); E(c, "#7a2a30", x, 66, 4); E(c, "#c9a24a", x + 17 * d, 60, 2.4); E(c, "#c9a24a", x - 8 * d, 84, 2.4); }   // köşe gülçeleri
  });
  for (let x = 0; x < 1200; x += 24) { c.fillStyle = "#553219"; c.beginPath(); c.moveTo(x, 518); c.lineTo(x + 12, 500); c.lineTo(x + 24, 518); c.fill(); }
}
const SAKLA = new Map();
export function kitaplik(ctx) {
  const T = ctx.getTransform(), q = Math.min(3, Math.max(0.5, Math.ceil(Math.hypot(T.a, T.b) * 4) / 4));
  let cv = SAKLA.get(q);
  if (!cv) { SAKLA.clear(); cv = document.createElement("canvas"); cv.width = 1200 * q; cv.height = 540 * q; const c = cv.getContext("2d"); c.scale(q, q); c.lineJoin = c.lineCap = "round"; ciz(c); SAKLA.set(q, cv); }
  ctx.drawImage(cv, 0, 0, 1200, 540);
}
