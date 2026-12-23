// Venedik işi burun gözlüğü: iki yuvarlak çerçeve, burnun üstünde kavisli köprü, kulağa giden ince ip.
// Yazılar Hoca Sinan Efendi ile Abdi Efendi'nin gözlüğünden söz ediyor ("gözlüğünün üstünden bakıyor");
// yüzlerinde de görünür: burnun ucuna yakın durur, gözler üstünden bakar.
const TAU = Math.PI * 2;
export function gozluk(ctx, x, y, r, { ara = r * 1.5, kulak = null, lw = 1 } = {}) {
  ctx.save(); ctx.lineCap = "round";
  if (kulak) { ctx.strokeStyle = "rgba(58,36,20,.75)"; ctx.lineWidth = Math.max(0.6, lw * 0.5); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * (ara + r), y - r * 0.2); ctx.lineTo(kulak[0] + k * kulak[1], kulak[2]); ctx.stroke(); } }
  for (const k of [-1, 1]) {
    const cx = x + k * ara;
    ctx.fillStyle = "rgba(226,240,244,.2)"; ctx.beginPath(); ctx.arc(cx, y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, y, r, 0, TAU); ctx.stroke();
    if (r > 5) {   // yakında: çerçevenin üst kenarında ışık, camda iki ince parıltı
      ctx.strokeStyle = "rgba(214,170,96,.8)"; ctx.lineWidth = lw * 0.34; ctx.beginPath(); ctx.arc(cx, y, r + lw * 0.12, Math.PI * 1.1, Math.PI * 1.75); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = lw * 0.4; ctx.beginPath(); ctx.moveTo(cx - r * 0.42, y + r * 0.2); ctx.lineTo(cx - r * 0.02, y - r * 0.38); ctx.moveTo(cx - r * 0.12, y + r * 0.3); ctx.lineTo(cx + r * 0.16, y - r * 0.1); ctx.stroke();
    }
  }
  ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - ara + r * 0.94, y - r * 0.3); ctx.quadraticCurveTo(x, y - r * 0.95, x + ara - r * 0.94, y - r * 0.3); ctx.stroke();
  ctx.restore();
}
