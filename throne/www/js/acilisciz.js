// Açılış ekranının resmi (2.67): eskiden bir tablo dosyasıydı, artık oyunun geri kalanı gibi düz renkle çiziliyor.
// 1566 sonbaharı, akşam: uzakta Kütahya kalesi, yamaçta cumbalı evler, ortada saray surları ve divanhane, önde selviler.
import { sarayPanoramasi } from "./sarayminy.js";

const TAU = Math.PI * 2, rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
export function acilisCiz(c, w, h) {
  // gök: üst üste düz renk kuşaklar (geçiş yok), minyatür bulutları, hilal
  const G = ["#1b0f24", "#2b1530", "#431c36", "#642838", "#8a3a36", "#b05a38", "#cf8142", "#e2a95a"], uf = h * (w > h ? 0.81 : 0.72);
  G.forEach((a, i) => { const y = uf * Math.pow(i / G.length, 0.92); c.fillStyle = a; c.beginPath(); c.moveTo(0, h); c.lineTo(0, y); for (let x = 0; x <= w + 40; x += 40) c.lineTo(x, y + (i ? Math.sin(x / (w * 0.11) + i * 1.7) * h * 0.012 : 0)); c.lineTo(w, h); c.closePath(); c.fill(); });
  for (let i = 0; i < 46; i++) { c.fillStyle = "#ecd9a8"; c.globalAlpha = 0.35 + 0.5 * rnd(i + 4); const r = 0.7 + rnd(i + 9) * 1.1; c.beginPath(); c.arc(rnd(i) * w, rnd(i + 60) * h * 0.4, r, 0, TAU); c.fill(); } c.globalAlpha = 1;
  { const x = w * 0.87, y = h * 0.24, r = Math.min(w, h) * 0.05; c.fillStyle = "#f0dca6"; c.beginPath(); c.arc(x, y, r, Math.PI * 0.35, Math.PI * 1.65); c.quadraticCurveTo(x - r * 0.75, y, x + Math.cos(Math.PI * 0.35) * r, y + Math.sin(Math.PI * 0.35) * r); c.fill(); }
  const bulut = (x, y, s, a) => { c.strokeStyle = a; c.lineWidth = Math.max(1.4, s * 0.09); c.lineCap = "round"; c.beginPath(); c.moveTo(x - s * 2.4, y); c.quadraticCurveTo(x - s * 1.5, y - s * 0.3, x - s * 0.8, y); c.arc(x - s * 0.45, y - s * 0.2, s * 0.42, Math.PI * 0.8, Math.PI * 2.2); c.arc(x + s * 0.4, y - s * 0.1, s * 0.5, Math.PI, Math.PI * 2.3); c.quadraticCurveTo(x + s * 1.6, y + s * 0.25, x + s * 2.8, y - s * 0.1); c.stroke(); c.lineCap = "butt"; };
  const bs = Math.min(w, h) * 0.05; bulut(w * 0.16, h * 0.3, bs, "#7c3440"); bulut(w * 0.72, h * 0.13, bs * 0.8, "#5a2638"); bulut(w * 0.9, h * 0.46, bs, "#c27042"); bulut(w * 0.07, h * 0.5, bs * 0.8, "#c27042");
  sarayPanoramasi(c, w, h, uf);
}
