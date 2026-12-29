// Yüzün boyası (2.71): yarım boy yüzlerde tenin ışığı ve gölgesi, göz kapağı ve kirpik, burun kanatları, kulağın kıvrımı, şakaktaki kısa saç.
// talker.js çağırır; hepsi saf çizimdir. x, y yüzün ortası; r yüzün yarıçapı (başın kendi eni Y.g ile çarpılır); ten #rrggbb.
import { yuzEn } from "./sehzadeciz.js";
const TAU = Math.PI * 2;
const n3 = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, sk = v => Math.max(0, Math.min(255, Math.round(v)));
export const koy = (h, k) => { if (!h || h[0] !== "#") return h; const [a, b, c] = n3(h); return `rgb(${sk(a * k)},${sk(b * k)},${sk(c * k)})`; };
// gölgesi sıcak: ten koyulurken kırmızısı en az, mavisi en çok azalır
export const golge = (h, k) => { if (!h || h[0] !== "#") return h; const [a, b, c] = n3(h); return `rgb(${sk(a * (k + (1 - k) * 0.22))},${sk(b * k)},${sk(c * (k - (1 - k) * 0.06))})`; };
export const kar = (h, g, k) => { const a = n3(h), b = n3(g); return "#" + a.map((v, i) => sk(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
// yumuşak leke: ortası renkli, kenarı yok
const leke = (c, x, y, r, renk, a, qx = 1, qy = 1) => { c.save(); c.translate(x, y); c.scale(qx, qy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(0.55, `rgba(${renk},${(a * 0.42).toFixed(3)})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };
const oval = (c, f, x, y, a, b, q = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), q, 0, TAU); c.fill(); };
const K1 = "104,46,24", ISIK = "255,243,224";

// Ten: yol() başın çizgisini kurar. o: { yas, al (yanak kızarıklığı), ex, ey, my }
export function ten(c, yol, x, y, r, ry, renk, o = {}) {
  const g = c.createLinearGradient(x - r, 0, x + r, 0); g.addColorStop(0, golge(renk, 0.9)); g.addColorStop(0.24, koy(renk, 1.035)); g.addColorStop(0.55, renk); g.addColorStop(0.84, golge(renk, 0.93)); g.addColorStop(1, golge(renk, 0.8));
  yol(); c.fillStyle = g; c.fill(); if (r < 13) return;
  const yas = o.yas || 30, ex = o.ex ?? r * 0.39, ey = o.ey ?? y - r * 0.08, my = o.my ?? y + r * 0.6;
  c.save(); yol(); c.clip();
  leke(c, x - r * 0.14, y - r * 0.36, r * 0.5, ISIK, 0.24, 1.3, 0.7);                                       // alın
  for (const k of [-1, 1]) {
    leke(c, x + k * ex * 0.9, ey - r * 0.05, r * 0.3, K1, 0.13, 1.1, 0.72);                                 // göz çukuru
    leke(c, x + k * r * 0.52, y + r * 0.3, r * 0.36, "216,88,70", o.al ?? (yas < 24 ? 0.17 : yas < 50 ? 0.12 : 0.08), 1, 0.78);   // yanağın kendi rengi
    leke(c, x + k * r * 0.5, y + r * 0.12, r * 0.24, ISIK, k < 0 ? 0.2 : 0.1, 1.15, 0.6);                    // elmacık
  }
  leke(c, x + r * 0.92, y + r * 0.34, r * 0.56, K1, 0.24, 0.72, 1.3); leke(c, x - r * 0.96, y + r * 0.44, r * 0.4, K1, 0.12, 0.7, 1.3);   // yanların gölgesi
  leke(c, x + r * 0.02, my + r * 0.19, r * 0.2, K1, 0.2, 1.1, 0.42); leke(c, x - r * 0.04, y + ry * 0.83, r * 0.22, ISIK, 0.2, 1.1, 0.7);     // alt dudağın dibi, çene
  leke(c, x, y + ry * 1.02, r * 0.8, K1, 0.24, 1, 0.26);
  c.restore();
}
// Kulak: kıvrımı ve memesi; k yönü, kw başın yarı eni, don baş hayır derken dönüş (−1…1)
export function kulak(c, x, y, r, k, renk, kw, don = 0) {
  const g = Math.max(0, 1 - k * don * 0.9), cx = x + k * kw * (0.985 - Math.max(0, k * don) * 0.1), cy = y + r * 0.07, a = r * 0.155 * Math.min(1.15, g), b = r * 0.265; if (a < 0.4) return;
  c.save(); c.translate(cx, cy); c.scale(k, 1); c.rotate(0.1); c.lineJoin = c.lineCap = "round";
  const yol = () => { c.beginPath(); c.moveTo(-a * 0.5, -b * 0.9); c.bezierCurveTo(a * 0.5, -b * 1.2, a * 1.28, -b * 0.62, a * 1.0, -b * 0.02); c.bezierCurveTo(a * 0.86, b * 0.34, a * 0.66, b * 0.5, a * 0.5, b * 0.82); c.bezierCurveTo(a * 0.32, b * 1.1, -a * 0.2, b * 1.06, -a * 0.5, b * 0.7); c.closePath(); };
  yol(); c.fillStyle = golge(renk, k > 0 ? 0.86 : 0.94); c.fill(); c.strokeStyle = golge(renk, 0.6); c.lineWidth = Math.max(0.7, r * 0.035); c.stroke();
  if (r > 13) {
    c.strokeStyle = golge(renk, 0.64); c.lineWidth = Math.max(0.6, r * 0.026); c.beginPath(); c.moveTo(a * 0.02, -b * 0.66); c.bezierCurveTo(a * 0.86, -b * 0.8, a * 0.86, -b * 0.06, a * 0.42, b * 0.28); c.stroke();
    c.beginPath(); c.moveTo(a * 0.08, -b * 0.3); c.quadraticCurveTo(a * 0.52, -b * 0.22, a * 0.26, b * 0.18); c.stroke(); oval(c, `rgba(${K1},.3)`, a * 0.02, b * 0.1, a * 0.22, b * 0.2);
    oval(c, "rgba(226,92,74,.2)", a * 0.12, b * 0.74, a * 0.34, b * 0.2);
  }
  c.restore();
}
// Kısa saç: arka (kulağın gerisinde ense, baştan önce) ve ön (şakak ile favori, tenden sonra). Yandan sarkmaz: başın çizgisini izler, kulak memesinde biter.
export function sacArka(c, x, y, r, kw, renk, don = 0) {
  c.fillStyle = koy(renk, 0.72); for (const k of [-1, 1]) { const s = 1 - k * don * 0.5; c.beginPath(); c.moveTo(x + k * kw * 0.7, y - r * 0.4); c.bezierCurveTo(x + k * (kw + r * 0.12 * s), y - r * 0.36, x + k * (kw + r * 0.13 * s), y + r * 0.12, x + k * (kw + r * 0.03), y + r * 0.42); c.quadraticCurveTo(x + k * kw * 0.92, y + r * 0.6, x + k * kw * 0.6, y + r * 0.7); c.closePath(); c.fill(); }
}
export function sakak(c, x, y, r, ry, Y, renk, o = {}) {   // o: { alt: favorinin bittiği yer (r cinsinden), kalin, don }
  const alt = o.alt ?? 0.16, kal = o.kalin ?? 1, ex = v => yuzEn(Y, r, Math.max(-0.999, Math.min(0.999, (v * r) / ry))), N = 12, v0 = -0.62;
  const en = v => { const q = Math.max(0, Math.min(1, (v - v0) / (alt - v0))); return r * kal * (0.1 + 0.17 * Math.sqrt(1 - q) + 0.025 * Math.sin(q * 3.1)) * Math.sqrt(1 - Math.pow(q, 7)); };
  for (const k of [-1, 1]) {
    c.fillStyle = renk; c.beginPath();
    for (let i = 0; i <= N; i++) { const v = v0 + (alt - v0) * i / N; i ? c.lineTo(x + k * ex(v) * 1.003, y + v * r) : c.moveTo(x + k * ex(v) * 1.003, y + v * r); }
    for (let i = N; i >= 0; i--) { const v = v0 + (alt - v0) * i / N; c.lineTo(x + k * (ex(v) - en(v)), y + v * r - (i === N ? r * 0.03 : 0)); } c.closePath(); c.fill();
    if (r > 13) {   // tenle arasında yumuşak geçiş
      c.strokeStyle = renk; c.lineCap = c.lineJoin = "round"; for (const [w, a] of [[0.1, 0.12], [0.05, 0.2]]) { c.globalAlpha *= a; c.lineWidth = r * w; c.beginPath(); for (let i = 3; i <= N; i++) { const v = v0 + (alt - v0) * i / N; c[i === 3 ? "moveTo" : "lineTo"](x + k * (ex(v) - en(v)), y + v * r); } c.stroke(); c.globalAlpha /= a; }
    }
    if (r > 20) {   // teller: şakaktan kulağa doğru, başın çizgisini izler
      for (let i = 0; i < 10; i++) { const f = 0.12 + (i % 5) * 0.19, q0 = 0.34 + (i % 3) * 0.12 + (i > 4 ? 0.2 : 0), q1 = Math.min(0.97, q0 + 0.34), P = q => { const v = v0 + (alt - v0) * q; return [x + k * (ex(v) - en(v) * f), y + v * r]; }, A = P(q0), M = P((q0 + q1) / 2), B = P(q1); c.strokeStyle = i % 2 ? koy(renk, 1.24) : koy(renk, 0.74); c.lineWidth = Math.max(0.5, r * 0.013); c.beginPath(); c.moveTo(...A); c.quadraticCurveTo(M[0] - k * r * 0.012, M[1], ...B); c.stroke(); }
    }
  }
}
// Göz: badem biçimi, üst kapağın çizgisi ve kıvrımı, kirpik, renkli iris. rw, rh yarı en ve o anki yarı açıklık; eg dış ucun kalkıklığı (radyan); bak irisin kayması
// o: { ten, renk, sgn, bak, up, iris, kirpik 0…1, kadin, kor, alt (gülen gözde alt kapak), yas, kisik }
export function goz(c, cx, cy, r, rw, rh, eg, o) {
  const s = o.sgn, ca = Math.cos(eg), sa = Math.sin(eg), P = (u, v) => [cx + s * (u * ca + v * sa), cy - u * sa + v * ca], M = (u, v) => c.moveTo(...P(u, v)), L = (u, v) => c.lineTo(...P(u, v)), C = (a, b, d, e, f, g) => c.bezierCurveTo(...P(a, b), ...P(d, e), ...P(f, g));
  const h = Math.max(rh, r * 0.012), ic = [-rw * 1.03, h * 0.26 + r * 0.006], dis = [rw, -h * 0.06], ust = q => C(-rw * 0.6, -h * 1.22 - q, rw * 0.44, -h * 1.42 - q, ...dis), alt = () => C(rw * 0.52, h * 1.0, -rw * 0.5, h * 1.16, ...ic);
  const badem = () => { c.beginPath(); M(...ic); ust(0); alt(); c.closePath(); };
  c.save(); c.lineCap = "round"; c.lineJoin = "round";
  if (rh > r * 0.034) {
    badem(); c.fillStyle = "#faf4ec"; c.fill(); c.save(); badem(); c.clip();
    const ir = r * 0.104 * (o.iris || 1), ix = cx + (o.bak || 0), iy = cy + r * 0.004 + (o.up || 0) * r, renk = o.kor ? "#bfc9c8" : o.renk;
    oval(c, "rgba(206,120,104,.55)", ...P(-rw * 0.98, h * 0.2), r * 0.034, r * 0.026);                     // göz pınarı
    if (r > 20 && !o.kor) { const g = c.createRadialGradient(ix, iy + ir * 0.3, ir * 0.2, ix, iy, ir * 1.04); g.addColorStop(0, koy(renk, 1.5)); g.addColorStop(0.58, renk); g.addColorStop(0.84, koy(renk, 0.72)); g.addColorStop(1, koy(renk, 0.36)); oval(c, g, ix, iy, ir, ir * 1.04); }
    else { oval(c, renk, ix, iy, ir, ir * 1.04); c.strokeStyle = koy(renk, 0.5); c.lineWidth = Math.max(0.7, r * 0.018); c.beginPath(); c.ellipse(ix, iy, ir, ir * 1.04, 0, 0, TAU); c.stroke(); }
    oval(c, o.kor ? "rgba(236,240,238,.85)" : "#120a07", ix, iy, ir * (o.kor ? 0.62 : 0.46), ir * (o.kor ? 0.66 : 0.49));
    const g2 = c.createLinearGradient(0, cy - h * 1.3, 0, cy + h * 0.5); g2.addColorStop(0, "rgba(60,26,16,.5)"); g2.addColorStop(1, "rgba(60,26,16,0)"); c.fillStyle = g2; c.fillRect(cx - rw * 1.4, cy - h * 2, rw * 2.8, h * 2.6);   // üst kapağın gölgesi
    if (!o.kor) { oval(c, "rgba(255,255,255,.95)", ix - ir * 0.3, iy - ir * 0.38, ir * 0.24, ir * 0.24); if (r > 20) oval(c, "rgba(255,255,255,.32)", ix + ir * 0.34, iy + ir * 0.4, ir * 0.16, ir * 0.12); }
    if (o.alt) { c.fillStyle = o.ten; c.beginPath(); c.ellipse(cx, cy + h * 1.42, rw * 1.2, h * o.alt * 1.5, -s * eg, 0, TAU); c.fill(); }   // gülen göz: alt kapak yukarı kalkar
    c.restore();
    c.strokeStyle = golge(o.ten, 0.62); c.lineWidth = Math.max(0.6, r * 0.018); c.beginPath(); M(...dis); if (o.alt) C(rw * 0.5, h * (1 - o.alt), -rw * 0.5, h * (1.1 - o.alt), ...ic); else alt(); c.stroke();
  }
  // üst kapak ve kirpik: içte ince, dışa doğru kalın; dış ucu gözün dışına hafifçe taşar
  const kl = r * (0.026 + 0.018 * (o.kirpik || 0) + (o.kisik ? 0.01 : 0)), D = [dis[0] + rw * 0.16, dis[1] - r * (0.012 + 0.03 * (o.kirpik || 0))];
  c.fillStyle = o.kirpik ? "#170d0b" : golge(o.ten, 0.2); c.beginPath(); M(...ic); ust(0); L(...D); C(rw * 0.5, -h * 1.42 - kl * 1.7, -rw * 0.58, -h * 1.22 - kl * 0.8, ...ic); c.closePath(); c.fill();
  if (r > 20 && o.kadin) { c.strokeStyle = "#170d0b"; c.lineWidth = Math.max(0.6, r * 0.017); for (const [u, a] of [[0.45, 0.5], [0.68, 0.8], [0.88, 1.1]]) { const v = -h * (1.24 - u * u * 0.95) - kl; c.beginPath(); M(rw * u, v); L(rw * u + r * 0.045 * a, v - r * 0.05); c.stroke(); } }
  if (r > 13) {   // kapak kıvrımı; yaşlıda göz altı torbası ve kaz ayağı
    const ky = r * 0.05 + h * 0.18; c.strokeStyle = golge(o.ten, 0.66); c.lineWidth = Math.max(0.6, r * 0.02); c.beginPath(); M(-rw * 0.86, -h * 0.62 - ky * 0.72); C(-rw * 0.5, -h * 1.26 - ky, rw * 0.44, -h * 1.44 - ky, rw * 1.02, -h * 0.4 - ky * 0.9); c.stroke();
    if (o.yas > 44) { c.strokeStyle = golge(o.ten, 0.74); c.lineWidth = Math.max(0.6, r * 0.017); c.beginPath(); M(-rw * 0.7, h * 0.9 + r * 0.055); C(-rw * 0.2, h * 1.3 + r * 0.075, rw * 0.4, h * 1.2 + r * 0.06, rw * 0.86, h * 0.5 + r * 0.05); c.stroke();
      if (o.yas > 54) { c.beginPath(); for (const [a, b] of [[-0.05, -0.08], [0.02, 0], [0.08, 0.075]]) { M(rw * 1.2, a * r); L(rw * 1.2 + r * 0.085, b * r); } c.stroke(); } }
  }
  c.restore();
}
// Burun önden: sırtında ışık, yanında gölge; kanatlar ve delikler. Biçimler: ince | kalkik | genis | kemer | duz
const BRN = { ince: [0.122, 0.355, 0], kalkik: [0.13, 0.31, -0.012], genis: [0.182, 0.365, 0], kemer: [0.138, 0.385, 0.034], duz: [0.15, 0.36, 0.008] };
export function burun(c, tur, x, y, ey, r, renk, my) {
  const [w, b, k] = BRN[tur] || BRN.duz, nw = w * r, ny = y + b * r; c.save(); c.lineCap = c.lineJoin = "round";
  leke(c, x + r * 0.1, (ey + ny) / 2 + r * 0.03, r * 0.26, K1, 0.2, 0.42, 1); leke(c, x - r * 0.12, ny - r * 0.05, r * 0.16, K1, 0.1, 0.6, 1);
  c.strokeStyle = `rgba(${ISIK},.26)`; c.lineWidth = r * 0.06; c.beginPath(); c.moveTo(x - r * 0.012, ey - r * 0.02); c.lineTo(x - r * 0.014 + k * r * 0.3, ny - r * 0.12); c.stroke(); c.strokeStyle = `rgba(${ISIK},.2)`; c.lineWidth = r * 0.03; c.stroke();
  oval(c, `rgba(${ISIK},.4)`, x - r * 0.018, ny - r * 0.052, r * 0.042, r * 0.034);
  c.globalAlpha *= tur === "kemer" ? 0.75 : 0.5; c.strokeStyle = golge(renk, 0.62); c.lineWidth = Math.max(0.7, r * 0.02); c.beginPath(); c.moveTo(x + r * 0.062, ey + r * 0.0); c.quadraticCurveTo(x + r * (0.052 + k * 2.2), ey + r * 0.12, x + r * (0.06 + k), ny - r * 0.15); c.stroke(); c.globalAlpha /= tur === "kemer" ? 0.75 : 0.5;   // sırtın gölgeli kenarı (kemerli burunda dışa çıkar)
  c.strokeStyle = golge(renk, 0.54); c.lineWidth = Math.max(0.7, r * 0.03);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * nw * 0.7, ny - r * 0.085); c.bezierCurveTo(x + s * nw * 1.2, ny - r * 0.075, x + s * nw * 1.22, ny + r * 0.03, x + s * nw * 0.82, ny + r * 0.036); c.stroke(); }
  c.beginPath(); c.moveTo(x - nw * 0.78, ny + r * 0.034); c.quadraticCurveTo(x - nw * 0.5, ny + r * 0.004, x - nw * 0.3, ny + r * 0.044); c.quadraticCurveTo(x, ny + r * (tur === "kalkik" ? 0.07 : 0.088), x + nw * 0.3, ny + r * 0.044); c.quadraticCurveTo(x + nw * 0.5, ny + r * 0.004, x + nw * 0.78, ny + r * 0.034); c.stroke();
  for (const s of [-1, 1]) oval(c, "rgba(64,22,12,.62)", x + s * nw * 0.52, ny + r * 0.03, nw * 0.23, r * 0.019, s * -0.25);
  leke(c, x + r * 0.03, ny + r * 0.1, r * 0.17, K1, 0.2, 1.2, 0.42);
  if (my) { c.strokeStyle = `rgba(${K1},.09)`; c.lineWidth = r * 0.024; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * r * 0.026, ny + r * 0.105); c.lineTo(x + s * r * 0.04, my - r * 0.075); c.stroke(); } }
  c.restore();
}
// Kaş: iç ucu kalın, dışa incelir; yakında tel tel
export function kas(c, renk, x0, y0, x1, y1, w, yay, r) {
  const s = Math.sign(x1 - x0), mx = x0 + (x1 - x0) * 0.6, my = (y0 + y1) / 2 - yay - Math.abs(x1 - x0) * 0.05; c.fillStyle = renk; c.beginPath();
  c.moveTo(x0, y0 - w * 0.36); c.quadraticCurveTo(x0 + (mx - x0) * 0.5, my - w * 0.72, mx, my - w * 0.5); c.quadraticCurveTo(x1 - (x1 - mx) * 0.4, my - w * 0.3, x1, y1); c.quadraticCurveTo(x1 - (x1 - mx) * 0.5, my + w * 0.42, mx, my + w * 0.34); c.quadraticCurveTo(x0 + (mx - x0) * 0.5, my + w * 0.46, x0, y0 + w * 0.5); c.quadraticCurveTo(x0 - s * w * 0.3, y0, x0, y0 - w * 0.36); c.closePath(); c.fill();
  if (r > 20) { c.lineCap = "round"; c.lineWidth = Math.max(0.5, r * 0.012); for (let i = 0; i < 9; i++) { const q = i / 12, X = x0 + (x1 - x0) * (q * 0.94 + 0.02), Y0 = (1 - q) ** 2 * y0 + 2 * q * (1 - q) * (my - w * 0.2) + q * q * y1; c.strokeStyle = i % 2 ? koy(renk, 1.22) : renk; c.beginPath(); c.moveTo(X, Y0 + w * 0.3 * (1 - q)); c.quadraticCurveTo(X + s * w * 0.3, Y0 - w * 0.16, X + s * w * (0.56 + q * 0.3), Y0 - w * (0.46 - q * 0.36)); c.stroke(); } }
}
// Yaş çizgileri: alın, burun yanı. yas 45'ten sonra görünür, yıllarla derinleşir
export function yasCizgi(c, x, y, r, renk, yas, my) {
  if (yas < 45 || r < 13) return; const d = Math.min(1, (yas - 45) / 25); c.save(); c.lineCap = "round"; c.strokeStyle = golge(renk, 0.8 - d * 0.14); c.lineWidth = Math.max(0.7, r * (0.02 + d * 0.008));
  for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * r * 0.21, y + r * 0.34); c.quadraticCurveTo(x + k * r * 0.36, y + r * 0.44, x + k * r * 0.39, my + r * 0.02); c.stroke(); }
  c.beginPath(); c.moveTo(x - r * 0.38, y - r * 0.44); c.quadraticCurveTo(x, y - r * 0.4 - r * 0.07, x + r * 0.38, y - r * 0.44); c.stroke(); c.restore();
}
