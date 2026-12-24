// Ağız (2.9.3): üst dudak iki kavisli, alt dudak dolgun, aralarında dudak çizgisi. Gülüş köşelerden kalkar; konuşurken dişler görünür.
// Yarım boy yüz (talker.js) ve uyuyan yüz (uyuyan.js) kullanır. x, y dudak çizgisinin ortası; r başın yarıçapı.
const TAU = Math.PI * 2;
const parla = (hex, k, kir = 0) => { const n = parseInt(hex.slice(1), 16), s = v => Math.max(0, Math.min(255, Math.round(v))); return `rgb(${s((n >> 16) * k + kir)},${s(((n >> 8) & 255) * k * (kir ? 0.78 : 1))},${s((n & 255) * k * (kir ? 0.76 : 1))})`; };
// o: { w yarı genişlik, gul −0.2…0.2, ac 0…1 açıklık, yan bir köşesi kalkık, alt dolgunluk 0.3…0.6, ten, kadin, sasir, biyik: üst dudak bıyığın altında }
export function dudak(c, x, y, r, o) {
  const g = Math.max(-0.085, Math.min(0.17, o.gul || 0)), ac = Math.max(0, o.ac || 0), w = r * o.w * (1 + Math.max(0, g) * 0.55 - ac * 0.16), kose = -g * r * 0.62, yk = (o.yan || 0) * r;
  const L = [x - w, y + kose + yk * 0.3], R = [x + w, y + kose - yk], ten = /^#/.test(o.ten || "") ? o.ten : "#e0b08c";
  const ust = o.kadin ? "#a83f47" : parla(ten, 0.76, 6), alt = o.kadin ? "#c2555b" : parla(ten, 0.86, 10), koyu = o.kadin ? "#6e1f28" : parla(ten, 0.38, 6);
  const uh = r * (o.kadin ? 0.07 : 0.042), ah = r * (o.kadin ? 0.086 : 0.045 + (o.alt ?? 0.42) * 0.06), orta = y + g * r * 0.22, dus = ac * r * 0.2;
  c.save(); c.lineJoin = c.lineCap = "round";
  if (ac > 0.04) {   // ağız içi: koyu, üstte dişler, altta dil
    const ic = () => { c.beginPath(); c.moveTo(L[0] + w * 0.08, L[1]); c.quadraticCurveTo(x, orta - r * 0.03, R[0] - w * 0.08, R[1]); c.bezierCurveTo(x + w * 0.62, orta + dus * 1.25, x - w * 0.62, orta + dus * 1.25, L[0] + w * 0.08, L[1]); c.closePath(); };
    ic(); c.fillStyle = "#4a1513"; c.fill(); c.save(); ic(); c.clip();
    c.fillStyle = "#f3ebdf"; c.beginPath(); c.ellipse(x, orta - r * 0.03, w * 0.66, r * 0.03 + dus * 0.24, 0, 0, TAU); c.fill();
    c.fillStyle = "#b4545a"; c.beginPath(); c.ellipse(x, orta + dus * 1.02, w * 0.46, dus * 0.34, 0, 0, TAU); c.fill(); c.restore();
  }
  // alt dudak
  c.fillStyle = alt; c.beginPath(); c.moveTo(L[0] + w * 0.1, L[1] + r * 0.004); c.bezierCurveTo(x - w * 0.5, orta + dus + ah * 1.5, x + w * 0.5, orta + dus + ah * 1.5, R[0] - w * 0.1, R[1] + r * 0.004);
  if (ac > 0.04) c.bezierCurveTo(x + w * 0.56, orta + dus * 1.16, x - w * 0.56, orta + dus * 1.16, L[0] + w * 0.1, L[1]); else c.quadraticCurveTo(x, orta + g * r * 0.2, L[0] + w * 0.1, L[1]);
  c.closePath(); c.fill();
  if (r > 16) { c.fillStyle = "rgba(255,236,224,.3)"; c.beginPath(); c.ellipse(x + w * 0.06, orta + dus + ah * 0.62, w * 0.26, ah * 0.17, 0, 0, TAU); c.fill(); }
  // üst dudak: ortası çukur, iki yanı kavisli
  if (!o.biyik) { c.fillStyle = ust; c.beginPath(); c.moveTo(L[0], L[1]); c.bezierCurveTo(x - w * 0.6, orta - uh * 0.9, x - w * 0.34, orta - uh * 1.75, x - w * 0.15, orta - uh * 1.55); c.quadraticCurveTo(x, orta - uh * 1.0, x + w * 0.15, orta - uh * 1.55); c.bezierCurveTo(x + w * 0.34, orta - uh * 1.75, x + w * 0.6, orta - uh * 0.9, R[0], R[1]);
    c.quadraticCurveTo(x + w * 0.4, orta + r * 0.012, x, orta - r * 0.006); c.quadraticCurveTo(x - w * 0.4, orta + r * 0.012, L[0], L[1]); c.closePath(); c.fill(); }
  // dudak çizgisi: ortada ince dalga, köşelerde hafif koyulaşır
  c.strokeStyle = koyu; c.lineWidth = Math.max(0.7, r * 0.026); c.beginPath(); c.moveTo(L[0], L[1]); c.bezierCurveTo(x - w * 0.55, orta + r * 0.02, x - w * 0.2, orta + r * 0.012 - (ac > 0.04 ? r * 0.02 : 0), x, orta - r * 0.004); c.bezierCurveTo(x + w * 0.2, orta + r * 0.012 - (ac > 0.04 ? r * 0.02 : 0), x + w * 0.55, orta + r * 0.02, R[0], R[1]); c.stroke();
  c.fillStyle = koyu; for (const p of [L, R]) { c.beginPath(); c.ellipse(p[0], p[1], r * 0.018, r * 0.014, 0, 0, TAU); c.fill(); }
  // alt dudağın altındaki hafif gölge
  c.strokeStyle = "rgba(96,44,26,.24)"; c.lineWidth = Math.max(0.7, r * 0.03); c.beginPath(); c.moveTo(x - w * 0.34, orta + dus + ah * 1.42); c.quadraticCurveTo(x, orta + dus + ah * 1.72, x + w * 0.34, orta + dus + ah * 1.42); c.stroke();
  c.restore();
}
