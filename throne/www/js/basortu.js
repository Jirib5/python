// Başörtüsü (yaşmak): her yerde aynı biçim. İki katman:
//  basortuBack: başın arkasındaki örtü ve omuzlara yumuşakça dökülen kısım (yüzden önce çizilir)
//  basortuFront: yüzü saran bant; alından yanaklara iner, çenenin altından dolanır (yüzden sonra çizilir)
// fx, hc: yüz merkezi · hr, ry: yüzün yarı eni ve yarı boyu
const TAU = Math.PI * 2;
const hx = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const dk = (h, k) => h[0] === "#" ? "rgb(" + hx(h).map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(",") + ")" : h;

// o: { color, sh: omuz yarı genişliği, shY: omuz çizgisinin y'si, drop: omuzdan sonra sarkma, sheer: tül (yarı saydam), lw }
export function basortuBack(ctx, fx, hc, hr, ry, o = {}) {
  const col = o.color || "#efe6d6", sh = o.sh ?? hr * 2.2, shY = o.shY ?? hc + ry * 1.9, drop = o.drop ?? ry * 0.9, lw = o.lw ?? Math.max(1, hr * 0.05);
  // baş: örtü başı yakından sarar; boyundan omuzların eğimini izleyerek iner, kenarları yuvarlak,
  // göğüste yumuşak bir U yapar (köşeli pelerin gibi durmaz)
  const half = k => {   // k = 1 sağ yarı, -1 sol yarı (yukarıdan aşağı)
    const X = v => fx + k * v;
    return [
      [X(hr * 0.85), hc - ry * 1.18, X(hr * 1.24), hc - ry * 0.6, X(hr * 1.2), hc + ry * 0.2],
      [X(hr * 1.16), hc + ry * 0.75, X(hr * 1.06), shY - ry * 0.45, X(hr * 1.12), shY - ry * 0.22],
      [X(sh * 0.5), shY - ry * 0.12, X(sh * 0.88), shY + drop * 0.02, X(sh * 0.97), shY + drop * 0.35],
      [X(sh * 1.02), shY + drop * 0.6, X(sh * 0.85), shY + drop * 0.86, X(sh * 0.6), shY + drop * 0.95],
      [X(sh * 0.35), shY + drop * 1.02, X(sh * 0.12), shY + drop * 1.14, fx, shY + drop * 1.18]];
  };
  const path = () => { ctx.beginPath(); ctx.moveTo(fx, hc - ry * 1.18);
    for (const c of half(1)) ctx.bezierCurveTo(...c);
    const L = half(-1); ctx.lineTo(fx, shY + drop * 1.18);
    // sol yarıyı tersten yürü
    const pts = [[fx, hc - ry * 1.18], ...L.map(c => [c[4], c[5]])];
    for (let i = L.length - 1; i >= 0; i--) { const c = L[i]; ctx.bezierCurveTo(c[2], c[3], c[0], c[1], pts[i][0], pts[i][1]); }
    ctx.closePath(); };
  ctx.save(); if (o.sheer) ctx.globalAlpha = 0.72;
  path(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(fx + hr * 0.2, hc - ry * 2, sh * 2, ry * 6);   // ışık soldan
  // kumaş kıvrımları: boyundan eteğe inen yumuşak çizgiler
  ctx.strokeStyle = dk(col, 0.82); ctx.lineWidth = lw; ctx.lineCap = "round";
  for (const k of [-1, 1]) {   // boyundan göğse inen tek yumuşak kıvrım
    ctx.beginPath(); ctx.moveTo(fx + k * hr * 0.95, shY - ry * 0.05);
    ctx.quadraticCurveTo(fx + k * sh * 0.5, shY + drop * 0.35, fx + k * sh * 0.45, shY + drop * 0.85); ctx.stroke();
  }
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.beginPath(); ctx.ellipse(fx, shY - ry * 0.05, hr * 1.0, ry * 0.35, 0, 0, Math.PI * 2); ctx.fill();   // çene altının gölgesi
  ctx.restore();
  path(); ctx.strokeStyle = dk(col, 0.7); ctx.lineWidth = lw; ctx.stroke();
  ctx.restore();
}

// o: { color, cap: hotoz rengi (yoksa false), lw }
export function basortuFront(ctx, fx, hc, hr, ry, o = {}) {
  const col = o.color || "#efe6d6", lw = o.lw ?? Math.max(1, hr * 0.05);
  const oy = hc + ry * 0.05, orx = hr * 0.9, ory = ry * 0.95;          // yüzün açıkta kalan oval kısmı
  const outer = () => { ctx.ellipse(fx, hc - ry * 0.05, hr * 1.2, ry * 1.17, 0, 0, TAU); };
  // yüzün kenarına düşen gölge (örtünün altında kalan yer hafif koyu)
  ctx.save(); ctx.beginPath(); ctx.ellipse(fx, oy, orx, ory, 0, 0, TAU); ctx.clip();
  ctx.strokeStyle = "rgba(90,40,20,.16)"; ctx.lineWidth = hr * 0.16; ctx.beginPath(); ctx.ellipse(fx, oy, orx, ory, 0, 0, TAU); ctx.stroke();
  ctx.restore();
  // bant: dış kenar başı ve çeneyi sarar, içi yüzün ovali kadar açık
  ctx.beginPath(); outer(); ctx.ellipse(fx, oy, orx, ory, 0, 0, TAU);
  ctx.fillStyle = col; ctx.fill("evenodd");
  ctx.save(); ctx.beginPath(); outer(); ctx.ellipse(fx, oy, orx, ory, 0, 0, TAU); ctx.clip("evenodd");
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(fx + hr * 0.25, hc - ry * 2, hr * 2, ry * 4);
  // alında ince kat (örtünün kıvrılan kenarı) ve çene altındaki düğüm izi
  ctx.strokeStyle = dk(col, 0.84); ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(fx - hr * 0.35, hc + ry * 1.04); ctx.quadraticCurveTo(fx, hc + ry * 1.12, fx + hr * 0.35, hc + ry * 1.04); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = dk(col, 0.68); ctx.lineWidth = lw;
  ctx.beginPath(); ctx.ellipse(fx, oy, orx, ory, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(fx, hc - ry * 0.05, hr * 1.2, ry * 1.17, 0, Math.PI * 0.62, Math.PI * 2.38); ctx.stroke();   // dış kenar (alt kısım omuz örtüsüne karışır)
  if (o.cap) {   // hotoz: başın üstünde küçük, hafif öne eğik, altın şeritli
    const cy = hc - ry * 1.05, w = hr * 0.62;
    ctx.fillStyle = o.cap; ctx.beginPath(); ctx.moveTo(fx - w, cy + ry * 0.04); ctx.lineTo(fx - w * 0.78, cy - ry * 0.5); ctx.quadraticCurveTo(fx, cy - ry * 0.58, fx + w * 0.78, cy - ry * 0.5); ctx.lineTo(fx + w, cy + ry * 0.04); ctx.quadraticCurveTo(fx, cy + ry * 0.12, fx - w, cy + ry * 0.04); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = dk(o.cap, 0.6); ctx.stroke();
    ctx.fillStyle = "#E8C27A"; ctx.beginPath(); ctx.moveTo(fx - w * 1.02, cy - ry * 0.02); ctx.quadraticCurveTo(fx, cy + ry * 0.08, fx + w * 1.02, cy - ry * 0.02); ctx.lineTo(fx + w * 0.98, cy - ry * 0.12); ctx.quadraticCurveTo(fx, cy - ry * 0.02, fx - w * 0.98, cy - ry * 0.12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#E8C27A"; ctx.beginPath(); ctx.ellipse(fx, cy - ry * 0.56, hr * 0.08, hr * 0.08, 0, 0, TAU); ctx.fill();
    if (o.jewel) {   // saray hanımı: hotozun şeridinde inci ve yakut, önde küçük bir sorguç
      for (let i = -2; i <= 2; i++) { ctx.fillStyle = i % 2 ? "#b0222e" : "#f6efe2"; ctx.beginPath(); ctx.ellipse(fx + i * w * 0.36, cy - ry * 0.06 + Math.abs(i) * ry * 0.005, hr * 0.055, hr * 0.055, 0, 0, TAU); ctx.fill(); }
      ctx.fillStyle = "#2a8f9a"; ctx.beginPath(); ctx.ellipse(fx, cy - ry * 0.3, hr * 0.1, hr * 0.12, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = lw; ctx.stroke();
    }
  }
}
