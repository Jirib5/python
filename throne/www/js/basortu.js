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
  // Örtü bir şal gibi dökülür: başı sarar, omuzları tamamen örter, kolların üstünden aşağı iner.
  // Yanlardaki uçlar ağır kumaş gibi yumuşakça sarkar, içe kıvrılır; ön kenar göğüste hafif bir kavisle iner.
  // Sağ ve sol uç birbirinin aynısı değildir (biri biraz daha uzun), böylece kumaş canlı durur.
  const D = drop * 1.75;
  const half = k => {   // k = 1 sağ yarı, -1 sol yarı; baştan ön ortaya doğru
    const X = v => fx + k * v, a = k === 1 ? 1 : 0.92;
    return [
      [X(hr * 0.9), hc - ry * 1.2, X(hr * 1.3), hc - ry * 0.6, X(hr * 1.25), hc + ry * 0.1],
      [X(hr * 1.22), hc + ry * 0.6, X(hr * 1.12), shY - ry * 0.5, X(hr * 1.25), shY - ry * 0.18],
      [X(sh * 0.55), shY - ry * 0.15, X(sh * 0.88), shY - drop * 0.02, X(sh * 0.96), shY + drop * 0.32],   // omzun üstünden yuvarlanır
      [X(sh * 1.01), shY + D * 0.42, X(sh * 0.8), shY + D * 0.72, X(sh * 0.66), shY + D * a],              // dış kenar göğsün önüne doğru iner
      [X(sh * 0.61), shY + D * a * 1.07, X(sh * 0.43), shY + D * a * 1.06, X(sh * 0.38), shY + D * a * 0.94],   // ucun yumuşak, yuvarlak ucu
      [X(sh * 0.33), shY + D * 0.7, X(hr * 0.62), shY + D * 0.42, fx, shY + D * 0.36]];                     // iki uç arasında göğüste U
  };
  const top = [fx, hc - ry * 1.2];
  const path = () => { ctx.beginPath(); ctx.moveTo(top[0], top[1]);
    for (const c of half(1)) ctx.bezierCurveTo(...c);
    const L = half(-1), pts = [top, ...L.map(c => [c[4], c[5]])];
    for (let i = L.length - 1; i >= 0; i--) { const c = L[i]; ctx.bezierCurveTo(c[2], c[3], c[0], c[1], pts[i][0], pts[i][1]); }
    ctx.closePath(); };
  ctx.save(); if (o.sheer) ctx.globalAlpha = 0.72;
  path(); ctx.fillStyle = col; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.fillStyle = "rgba(0,0,0,.08)"; ctx.fillRect(fx + hr * 0.2, hc - ry * 2, sh * 2, D * 4);   // ışık soldan: sağ yan gölgede
  // kıvrımlar: boyundan uçlara inen, dışa doğru bükülen yumuşak çizgiler; ortada çeneden inen bir kat
  ctx.strokeStyle = dk(col, 0.8); ctx.lineWidth = lw; ctx.lineCap = "round";
  for (const k of [-1, 1]) {
    const a = k === 1 ? 1 : 0.92;
    ctx.beginPath(); ctx.moveTo(fx + k * hr * 1.3, shY - ry * 0.05);
    ctx.bezierCurveTo(fx + k * sh * 0.8, shY + D * 0.15, fx + k * sh * 0.78, shY + D * 0.6, fx + k * sh * 0.54, shY + D * a * 0.98); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx + k * sh * 0.72, shY + drop * 0.12);
    ctx.quadraticCurveTo(fx + k * sh * 0.82, shY + D * 0.45, fx + k * sh * 0.62, shY + D * a * 0.85); ctx.stroke();
    // ucun içe dönen kıvrımı gölgede
    ctx.fillStyle = "rgba(0,0,0,.1)"; ctx.beginPath(); ctx.ellipse(fx + k * sh * 0.47, shY + D * a * 0.98, sh * 0.08, D * 0.06, k * 0.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "rgba(0,0,0,.09)"; ctx.beginPath(); ctx.ellipse(fx, shY - ry * 0.05, hr * 1.05, ry * 0.32, 0, 0, Math.PI * 2); ctx.fill();   // çene altının gölgesi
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
