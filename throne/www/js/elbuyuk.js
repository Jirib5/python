// elbuyuk.js (2.71): masa başında yakından görünen el. Yazı yazan ya da mühür basan sağ el; bilek sağ alttan, kaftanın yeninden gelir.
// kalemliEl(c, x, y, L, o): (x, y) kalemin ucu ya da mührün tabanı · L elin boyu (resim birimi) · o { skin, yen, trim, kurk, alet: "kalem" | "muhur" }
import { kapsul } from "./insan.js";
import { oval, cizgi, cokgen, yatay, koyu, acik } from "./mimari.js";
const TAU = Math.PI * 2;
export function kalemliEl(c, x, y, L, o = {}) {
  const sk = o.skin || "#dcaa84", R = o.yen || "#9a1f30", kenar = koyu(sk, 0.42), P = L => { c.beginPath(); for (const a of L) kapsul(c, ...a); };
  // birkaç parçalı parmak tek parça görünür: önce dış çizgi, sonra dolgu
  const parmak = (renk, ...L) => { c.lineJoin = "round"; for (const a of L) { kapsul(c, ...a); c.strokeStyle = kenar; c.lineWidth = 0.022; c.stroke(); } for (const a of L) { kapsul(c, ...a); c.fillStyle = renk; c.fill(); } };
  c.save(); c.translate(x, y); c.scale(L, L); c.lineCap = "round";
  // elin kâğıda düşen gölgesi
  oval(c, "rgba(40,18,8,.2)", 0.66, 0.24, 0.62, 0.2, 0.32); oval(c, "rgba(40,18,8,.2)", 0.5, 0.18, 0.4, 0.13, 0.3);
  // yen: geniş kaftan yeni, kenarı sırmalı; içinden ince entari yeni çıkar
  const yen = (r, L2) => { c.beginPath(); c.moveTo(...L2[0]); for (let i = 1; i < L2.length; i += 3) c.bezierCurveTo(...L2[i], ...L2[i + 1], ...L2[i + 2]); c.closePath(); c.fillStyle = r; c.fill(); c.strokeStyle = koyu(R, 0.5); c.lineWidth = 0.024; c.stroke(); };
  // avuç ve kıvrık parmaklar
  parmak(koyu(sk, 0.2), [0.78, 0.13, 0.085, 0.53, 0.2, 0.07], [0.53, 0.2, 0.07, 0.42, 0.13, 0.056]); parmak(koyu(sk, 0.13), [0.76, 0.05, 0.09, 0.46, 0.13, 0.075], [0.46, 0.13, 0.075, 0.33, 0.05, 0.06]); parmak(koyu(sk, 0.07), [0.74, -0.04, 0.095, 0.4, 0.04, 0.078], [0.4, 0.04, 0.078, 0.22, -0.08, 0.058]);
  const el = () => { c.beginPath(); c.moveTo(0.52, -0.36); c.bezierCurveTo(0.66, -0.47, 0.86, -0.4, 1.0, -0.26); c.bezierCurveTo(1.14, -0.14, 1.26, -0.04, 1.42, 0.06); c.lineTo(1.24, 0.46); c.bezierCurveTo(1.1, 0.4, 0.98, 0.3, 0.86, 0.24); c.bezierCurveTo(0.68, 0.2, 0.52, 0.1, 0.46, -0.04); c.bezierCurveTo(0.42, -0.16, 0.42, -0.28, 0.52, -0.36); c.closePath(); };
  el(); c.strokeStyle = kenar; c.lineWidth = 0.022; c.stroke(); { const g = c.createLinearGradient(0.6, -0.42, 0.98, 0.36); g.addColorStop(0, acik(sk, 0.2)); g.addColorStop(0.5, sk); g.addColorStop(1, koyu(sk, 0.26)); c.fillStyle = g; c.fill(); }
  // alet: kamış kalem ya da mühür
  if (o.alet === "muhur") {
    oval(c, "#5a3a10", 0.03, -0.012, 0.13, 0.062); c.fillStyle = yatay(c, -0.1, 0.16, "#8a6018", [0.3, "#ffe9a8"], [1, "#8a5a16"]); c.beginPath(); c.moveTo(-0.1, -0.015); c.lineTo(-0.1, -0.055); c.quadraticCurveTo(0.02, -0.11, 0.07, -0.2); c.lineTo(0.17, -0.3); c.lineTo(0.24, -0.25); c.lineTo(0.15, -0.14); c.quadraticCurveTo(0.12, -0.08, 0.16, -0.05); c.lineTo(0.16, -0.015); c.quadraticCurveTo(0.03, 0.05, -0.1, -0.015); c.fill(); c.strokeStyle = "#6a4210"; c.lineWidth = 0.014; c.stroke(); oval(c, "#e6b84e", 0.22, -0.31, 0.055, 0.055); oval(c, "#fff2c4", 0.2, -0.33, 0.018, 0.018);
  } else {
    const a = [0.045, -0.062], b = [0.72, -0.98]; cizgi(c, "#3a1e0c", 0.075, a, b); cizgi(c, "#a8692c", 0.055, a, b); cizgi(c, "rgba(255,222,160,.6)", 0.014, [a[0] - 0.012, a[1] - 0.01], [b[0] - 0.014, b[1] - 0.01]); for (const k of [0.34, 0.74]) cizgi(c, "#6a3c16", 0.062, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], [a[0] + (b[0] - a[0]) * (k + 0.012), a[1] + (b[1] - a[1]) * (k + 0.012)]); cokgen(c, "#24120a", [[0, 0], [0.026, -0.082], [0.082, -0.05]]); cokgen(c, "#0e0604", [[0, 0], [0.014, -0.04], [0.036, -0.026]]);
  }
  // işaret parmağı kalemin üstünde, başparmak yanında
  { const g = c.createLinearGradient(0.2, -0.42, 0.62, -0.18); g.addColorStop(0, acik(sk, 0.24)); g.addColorStop(1, sk); parmak(g, [0.64, -0.29, 0.096, 0.41, -0.4, 0.078], [0.41, -0.4, 0.078, 0.19, -0.215, 0.052]); } c.strokeStyle = "rgba(110,56,34,.4)"; c.lineWidth = 0.012; c.beginPath(); c.moveTo(0.36, -0.455); c.quadraticCurveTo(0.4, -0.42, 0.43, -0.36); c.moveTo(0.33, -0.43); c.quadraticCurveTo(0.37, -0.395, 0.395, -0.34); c.stroke(); c.save(); c.translate(0.205, -0.25); c.rotate(2.42); oval(c, acik(sk, 0.5), 0, 0, 0.044, 0.026); c.restore();
  { const g = c.createLinearGradient(0.2, -0.24, 0.6, 0.12); g.addColorStop(0, acik(sk, 0.16)); g.addColorStop(1, koyu(sk, 0.08)); parmak(g, [0.7, 0.02, 0.11, 0.42, -0.09, 0.086], [0.42, -0.09, 0.086, 0.2, -0.16, 0.058]); } c.strokeStyle = "rgba(110,56,34,.4)"; c.beginPath(); c.moveTo(0.4, -0.155); c.quadraticCurveTo(0.42, -0.1, 0.4, -0.03); c.stroke(); c.save(); c.translate(0.205, -0.172); c.rotate(0.3); oval(c, acik(sk, 0.5), 0, 0, 0.046, 0.028); c.restore();
  // başparmağın dibi elin sırtına karışır (dış çizgi içeride görünmesin)
  oval(c, sk, 0.72, -0.02, 0.1, 0.09); c.strokeStyle = "rgba(110,56,34,.26)"; c.lineWidth = 0.014; c.beginPath(); c.moveTo(0.62, -0.12); c.quadraticCurveTo(0.74, -0.13, 0.84, -0.06); c.moveTo(0.78, -0.33); c.quadraticCurveTo(0.9, -0.22, 0.98, -0.14); c.stroke();
  yen("#efe4c8", [[1.16, -0.2], [1.3, -0.12], [1.4, -0.02], [1.52, 0.04], [1.46, 0.24], [1.38, 0.42], [1.26, 0.56], [1.16, 0.46], [1.08, 0.4], [1.0, 0.32], [1.08, 0.14], [1.12, -0.04], [1.16, -0.2]]);
  const g = c.createLinearGradient(1.5, -0.3, 2.2, 1.4); g.addColorStop(0, acik(R, 0.14)); g.addColorStop(0.5, R); g.addColorStop(1, koyu(R, 0.4)); yen(g, [[1.34, -0.3], [1.9, -0.02], [2.8, 0.5], [4.2, 1.1], [4.2, 1.9], [4.0, 2.6], [3.6, 3.4], [2.6, 2.4], [1.7, 1.3], [1.1, 0.68], [1.14, 0.36], [1.26, -0.02], [1.34, -0.3]]);
  c.strokeStyle = o.trim || "#e8c27a"; c.lineWidth = 0.055; c.beginPath(); c.moveTo(1.375, -0.245); c.bezierCurveTo(1.29, -0.01, 1.18, 0.35, 1.15, 0.64); c.stroke(); c.strokeStyle = koyu(R, 0.36); c.lineWidth = 0.026; c.beginPath(); c.moveTo(1.6, 0.2); c.quadraticCurveTo(1.9, 0.62, 2.5, 1.1); c.moveTo(1.46, 0.5); c.quadraticCurveTo(1.76, 0.96, 2.2, 1.5); c.moveTo(1.8, 0.06); c.quadraticCurveTo(2.2, 0.34, 2.9, 0.72); c.stroke();
  if (o.kurk) { c.strokeStyle = o.kurk; c.lineWidth = 0.13; c.beginPath(); c.moveTo(1.36, -0.27); c.bezierCurveTo(1.27, -0.02, 1.16, 0.36, 1.13, 0.66); c.stroke(); c.strokeStyle = koyu(o.kurk, 0.3); c.lineWidth = 0.014; c.beginPath(); for (let i = 0; i < 16; i++) { const u = i / 15, X = 1.36 - 0.23 * u, Y = -0.27 + 0.93 * u; c.moveTo(X - 0.05, Y - 0.02); c.lineTo(X + 0.03, Y + 0.03); } c.stroke(); }
  c.restore();
}
