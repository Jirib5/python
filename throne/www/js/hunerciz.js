// Hüner halkası (2.40): Özellikler sayfasında şehzadenin durduğu yıldızlı kubbe zemini. Düğmeleri ui.js koyar.
import { person, ME } from "./life.js";

export function hunerCiz(c, w, h) {
  const cx = w / 2, cy = h / 2, rx = w * 0.41, ry = h * 0.39;
  const g = c.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry) * 1.15);
  g.addColorStop(0, "rgba(232,168,72,.42)"); g.addColorStop(0.45, "rgba(122,42,32,.3)"); g.addColorStop(1, "rgba(14,4,8,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  // iç içe iki sekizgen yıldız ve hünerlere giden ince ışıklar
  c.lineWidth = 1;
  for (const [k, al] of [[0.62, 0.34], [0.86, 0.16]]) for (const don of [0, Math.PI / 4]) {
    c.strokeStyle = `rgba(232,194,122,${al})`; c.beginPath();
    for (let i = 0; i < 4; i++) { const a = don + Math.PI / 4 + i * Math.PI / 2; c[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); }
    c.closePath(); c.stroke();
  }
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i + 0.5) / 10 * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, L = c.createLinearGradient(cx, cy, x, y); L.addColorStop(0.35, "rgba(232,194,122,0)"); L.addColorStop(1, "rgba(232,194,122,.3)"); c.strokeStyle = L; c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke(); }
  const b = Math.min(h * 0.46, w * 0.42);
  c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(cx, cy + b * 0.52, b * 0.26, b * 0.05, 0, 0, 7); c.fill();
  person(c, cx, cy + b * 0.52, b, { ...ME, act: "stand", dir: 1, t: 1.3 });
}
