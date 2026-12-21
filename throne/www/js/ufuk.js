// At koşusu ve cirit için uzak manzara: Kütahya, kalesi, camileri, bağları. Bir kez geniş bir şeride çizilir,
// sonra kamerayla kayar; ağaçlar ve evler böylece titremeden, hepsi birlikte akar.
import { H } from "./flat.js";
const cache = {};
export function ufuk(ctx, w, h, off, kind = "kosu") {
  const s0 = Math.min(w, h), W = Math.round(Math.max(w * 1.9, s0 * 3.4)), top = h * 0.12, Hh = h * 0.47, key = kind + "|" + w + "|" + h;
  let c = cache[key];
  if (!c) {
    for (const k of Object.keys(cache)) if (k.startsWith(kind)) delete cache[k];
    c = cache[key] = document.createElement("canvas"); const q = Math.min(2, window.devicePixelRatio || 1); c.width = Math.ceil(W * q); c.height = Math.ceil(Hh * q);
    const x = c.getContext("2d"); x.scale(q, q); x.translate(0, -top);
    const { castle, castleHill, house, mosque, cypress, tree, rnd } = H, y = h * 0.555, at = (X, f) => { for (const o of [0, -W, W]) { x.save(); x.translate(X + o, 0); f(); x.restore(); } };
    // şeridin iki ucu aynı yükseklikte biter: dönerken ek yeri belli olmaz
    const band = (col, y0, a, n) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= 90; i++) { const u = i / 90 * Math.PI * 2; x.lineTo(i / 90 * W, y0 - a * (0.6 * Math.sin(u * n) + 0.4 * Math.sin(u * (n + 3) + 1))); } x.lineTo(W, h); x.fill(); };
    band("#93a88a", h * 0.47, h * 0.03, 2);
    at(W * 0.42, () => { castleHill(x, 0, h * 0.4, s0 * 0.3, h * 0.6, "#86a070"); castle(x, 0, h * 0.4, s0 * 0.3, 0); });
    band("#8fa868", h * 0.52, h * 0.014, 3);
    let X = s0 * 0.05, i = 0; while (X < W - s0 * 0.12) { const r = rnd(i + 3), yy = y - h * (0.004 + rnd(i + 20) * 0.022); if (i % 11 === 5) { const XX = X + s0 * 0.12; at(XX, () => mosque(x, 0, y - h * 0.006, s0 * 0.2, 0)); X += s0 * 0.3; } else if (r > 0.62) { const XX = X + s0 * 0.03; at(XX, () => rnd(i) > 0.5 ? cypress(x, 0, yy + h * 0.006, s0 * 0.17, 0) : tree(x, 0, yy + h * 0.004, s0 * 0.055, 0)); X += s0 * 0.075; } else { const ii = i; at(X, () => house(x, ii * 0.01, yy, s0 * 0.1, s0 * 0.072, ["#a8452f", "#b0553a", "#9a3b2e"][ii % 3], false)); X += s0 * 0.108; } i++; }
    // bağ kütükleri ve taş çit
    x.fillStyle = "#a3b468"; x.fillRect(0, y - h * 0.003, W, h * 0.05); for (let k = 0; k < W / (s0 * 0.035); k++) { const vx = k * s0 * 0.035; x.fillStyle = k % 2 ? "#5f8038" : "#6f9142"; x.beginPath(); x.ellipse(vx, y + h * 0.012, s0 * 0.012, s0 * 0.009, 0, 0, 7); x.fill(); }
  }
  const o = ((off % W) + W) % W; for (let X = -o; X < w; X += W) ctx.drawImage(c, X, top, W, Hh);
}
