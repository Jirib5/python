// El ("kürek"): avuç ve parmaklar tek parça, yanda küçük bir başparmak çıkıntısı. Ayrı parmak yok;
// her duruş tek bir yumuşak çizgi. Bilek (wx, wy) yenin ucundadır; ang elin uzandığı yön (radyan).
// pose: "rest" (dinlenen, parmaklar hafif kıvrık) · "open" (konuşurken açık) · "fist" (bir şey tutan)
// side: 1 ya da -1, başparmağın hangi yanda kalacağı · len: bilekten parmak ucuna boy
const hx = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const dk = (h, k) => h[0] === "#" ? "rgb(" + hx(h).map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(",") + ")" : h;

const SHAPE = {
  open: c => { c.moveTo(-0.19, 0); c.bezierCurveTo(-0.2, -0.3, -0.25, -0.6, -0.23, -0.8); c.bezierCurveTo(-0.21, -1.0, 0.19, -1.0, 0.21, -0.8);
    c.bezierCurveTo(0.22, -0.65, 0.2, -0.55, 0.2, -0.48); c.bezierCurveTo(0.3, -0.56, 0.42, -0.54, 0.38, -0.44); c.bezierCurveTo(0.34, -0.34, 0.24, -0.2, 0.19, 0); c.closePath(); },
  rest: c => { c.moveTo(-0.19, 0); c.bezierCurveTo(-0.21, -0.25, -0.25, -0.5, -0.2, -0.64); c.bezierCurveTo(-0.14, -0.78, 0.16, -0.78, 0.2, -0.6);
    c.bezierCurveTo(0.28, -0.56, 0.32, -0.46, 0.28, -0.38); c.bezierCurveTo(0.25, -0.28, 0.21, -0.15, 0.19, 0); c.closePath(); },
  fist: c => { c.moveTo(-0.2, 0); c.bezierCurveTo(-0.24, -0.2, -0.27, -0.45, -0.18, -0.55); c.bezierCurveTo(-0.08, -0.62, 0.16, -0.62, 0.24, -0.5);
    c.bezierCurveTo(0.3, -0.36, 0.26, -0.2, 0.2, 0); c.closePath(); },
};

export function drawHand(ctx, wx, wy, ang, len, pose = "rest", o = {}) {
  const skin = o.skin || "#dcaa84", side = o.side || 1;
  ctx.save(); ctx.translate(wx, wy); ctx.rotate(ang + Math.PI / 2); ctx.scale(len * side, len);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath(); (SHAPE[pose] || SHAPE.rest)(ctx);
  ctx.fillStyle = skin; ctx.fill();
  ctx.strokeStyle = o.line || dk(skin, 0.72); ctx.lineWidth = Math.max(1, len * 0.05) / len; ctx.stroke();
  // büyükçe çizilen elde tek ince iç çizgi: kapalı elde parmak kıvrımı, dinlenen elde başparmağın yeri
  if (len >= 14) {
    ctx.strokeStyle = dk(skin, 0.8); ctx.lineWidth = Math.max(0.8, len * 0.035) / len; ctx.beginPath();
    if (pose === "fist") { ctx.moveTo(-0.17, -0.42); ctx.quadraticCurveTo(0.02, -0.36, 0.18, -0.44); ctx.stroke(); }
    else if (pose === "rest") { ctx.moveTo(0.16, -0.5); ctx.quadraticCurveTo(0.08, -0.4, 0.14, -0.28); ctx.stroke(); }
  }
  ctx.restore();
}

// Kol (yen): omuzdan dirseğe, dirsekten bileğe tek parça, kıvrımlı bir kumaş. Dirsekte keskin kırılma yok;
// omuz ucu açık bırakılır (kontur çizilmez) ki kol gövdeye kaynasın, yapıştırılmış gibi durmasın.
// Bilekte yen biraz genişler ve kenarında ince şerit olur; el oradan çıkar.
// p: [sx, sy, ex, ey, hx, hy] · w0: omuzdaki en · w1: bilekteki en · döndürür: { a: bileğin yönü, x, y }
export function sleeve(ctx, p, w0, w1, o = {}) {
  const [sx, sy, ex, ey, wx, wy] = p, robe = o.robe || "#5a3a2a", line = o.line || dk(robe, 0.55);
  const cx = ex * 0.75 + (sx + wx) / 8, cy = ey * 0.75 + (sy + wy) / 8;   // dirseğe doğru yumuşak bir yay (keskin kırılma ve katlanma olmaz)
  const N = 14, L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t;
    const x = u * u * sx + 2 * u * t * cx + t * t * wx, y = u * u * sy + 2 * u * t * cy + t * t * wy;
    let dx = 2 * u * (cx - sx) + 2 * t * (wx - cx), dy = 2 * u * (cy - sy) + 2 * t * (wy - cy); const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = (w0 + (w1 - w0) * t * t) / 2 * (1 + 0.08 * Math.sin(t * Math.PI));   // yen bileğe doğru açılır, dirsekte hafif dolgun
    L.push([x - dy * w, y + dx * w]); R.push([x + dy * w, y - dx * w]);
  }
  const path = () => { ctx.beginPath(); ctx.moveTo(...L[0]); for (const q of L) ctx.lineTo(...q); for (let i = N; i >= 0; i--) ctx.lineTo(...R[i]); ctx.closePath(); };
  path(); ctx.fillStyle = robe; ctx.fill();
  ctx.save(); path(); ctx.clip();   // kumaşın iç yanı hafif gölgeli, dirsekte bir kıvrım
  ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = (w0 + w1) * 0.18; ctx.beginPath(); ctx.moveTo(...R[0]); for (const q of R) ctx.lineTo(...q); ctx.stroke();
  const m = N >> 1; ctx.strokeStyle = "rgba(0,0,0,.14)"; ctx.lineWidth = Math.max(1, w0 * 0.06); ctx.beginPath();   // dirsek içinde tek kısa kıvrım
  ctx.moveTo(R[m - 1][0] * 0.75 + L[m - 1][0] * 0.25, R[m - 1][1] * 0.75 + L[m - 1][1] * 0.25); ctx.lineTo(R[m + 1][0] * 0.55 + L[m + 1][0] * 0.45, R[m + 1][1] * 0.55 + L[m + 1][1] * 0.45); ctx.stroke();
  ctx.restore();
  // dış hatlar: yalnız iki yan, omuz ucu açık
  ctx.strokeStyle = line; ctx.lineWidth = o.lw || Math.max(1, w0 * 0.08); ctx.lineJoin = "round"; ctx.lineCap = "round";
  for (const side of [L, R]) { ctx.beginPath(); ctx.moveTo(...side[2]); for (let i = 3; i <= N; i++) ctx.lineTo(...side[i]); ctx.stroke(); }
  // bilekte yen ağzı: koyu iç ve ince şerit
  ctx.beginPath(); ctx.moveTo(...L[N]); ctx.lineTo(...R[N]); ctx.stroke();
  if (o.trim) {   // yen ağzında ince şerit, yenin içinde kalır
    const k = 0.82, q = (A, B) => [A[0] * k + B[0] * (1 - k), A[1] * k + B[1] * (1 - k)];
    const a1 = q(L[N], R[N]), b1 = q(R[N], L[N]), a0 = q(L[N - 1], R[N - 1]), b0 = q(R[N - 1], L[N - 1]);
    ctx.fillStyle = o.trim; ctx.beginPath(); ctx.moveTo(...L[N]); ctx.lineTo(...R[N]);
    ctx.lineTo(R[N][0] * 0.45 + R[N - 1][0] * 0.55, R[N][1] * 0.45 + R[N - 1][1] * 0.55); ctx.lineTo(L[N][0] * 0.45 + L[N - 1][0] * 0.55, L[N][1] * 0.45 + L[N - 1][1] * 0.55); ctx.closePath(); ctx.fill(); }
  const dx = wx - cx, dy = wy - cy; return { a: Math.atan2(dy, dx), x: wx, y: wy };
}
