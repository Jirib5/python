// İç bahçe çizimleri: gül, lale, karanfil, sümbül; cami, süslü saray kanadı, kuş köşkleri, kuşlar, fener, küp, seki.
// Hepsi sade düz renk; flat.js'in 1200×800'lük bahçe sahnesi bunları çağırır.
const TAU = Math.PI * 2;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const E = (ctx, c, x, y, rx, ry, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); ctx.fill(); };
const R = (ctx, c, x, y, w, h, line) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h); } };
const P = (ctx, c, pts, line, lw = 2) => { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } };
const arch = (ctx, x0, x1, top, spring, bot) => { const m = (x0 + x1) / 2; ctx.moveTo(x0, bot); ctx.lineTo(x0, spring); ctx.quadraticCurveTo(x0, top + (spring - top) * 0.25, m, top); ctx.quadraticCurveTo(x1, top + (spring - top) * 0.25, x1, spring); ctx.lineTo(x1, bot); };
export function shade(hex, k) { const n = parseInt(hex.slice(1), 16); const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

// ---------- yaprak: sivri uçlu, orta damarlı
function leaf(ctx, x, y, L, a, col = "#3f6b2e") {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * 0.5, -L * 0.32, L, 0); ctx.quadraticCurveTo(L * 0.5, L * 0.32, 0, 0); ctx.fill();
  ctx.strokeStyle = "rgba(20,40,10,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L * 0.1, 0); ctx.lineTo(L * 0.85, 0); ctx.stroke(); ctx.restore();
}
// ---------- gül: dış taç yaprakları, içe kıvrılan sarmal, her biri farklı renk, boy ve açıklıkta
export function rose(ctx, x, y, r, col, seed = 0, sway = 0) {
  const open = rnd(seed + 1), rot = rnd(seed + 2) * TAU, dark = shade(col, 0.72), light = shade(col, 1.18);
  ctx.save(); ctx.translate(x + sway, y);
  if (open < 0.25) {   // gonca: damla biçimli, yeşil çanak yaprakları
    ctx.rotate((rnd(seed + 3) - 0.5) * 0.5);
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -r * 1.1); ctx.quadraticCurveTo(r * 0.75, -r * 0.2, 0, r * 0.5); ctx.quadraticCurveTo(-r * 0.75, -r * 0.2, 0, -r * 1.1); ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -r * 1.05); ctx.quadraticCurveTo(r * 0.25, -r * 0.3, -r * 0.1, r * 0.4); ctx.stroke();
    for (const k of [-1, 1]) { ctx.fillStyle = "#3f6b2e"; ctx.beginPath(); ctx.moveTo(0, r * 0.5); ctx.quadraticCurveTo(k * r * 0.6, r * 0.2, k * r * 0.45, -r * 0.35); ctx.quadraticCurveTo(k * r * 0.2, r * 0.1, 0, r * 0.5); ctx.fill(); }
    ctx.restore(); return;
  }
  ctx.rotate(rot);
  const n = 5 + (seed % 2);
  for (let i = 0; i < n; i++) { const a = i / n * TAU; E(ctx, dark, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.58, r * 0.5, a); }
  for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.5; E(ctx, col, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.5, r * 0.42, a); }
  E(ctx, light, 0, 0, r * 0.55, r * 0.5);
  // içe kıvrılan yapraklar: iç içe yaylar
  ctx.strokeStyle = dark; ctx.lineWidth = Math.max(1, r * 0.09); ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) { const rr = r * (0.48 - i * 0.14), a0 = i * 2.1; ctx.beginPath(); ctx.arc(i * r * 0.04, -i * r * 0.03, rr, a0, a0 + Math.PI * (1.1 + open * 0.4)); ctx.stroke(); }
  E(ctx, dark, r * 0.06, -r * 0.04, r * 0.12, r * 0.1);
  ctx.restore();
}
// gül fidanı: koyu yeşil öbek, yapraklar, 3–5 gül
const FIDAN = new Map();   // hazır fidan resmi: her karede on beş fidanı yaprak yaprak boyamak yerine bir kez boyanır, rüzgârda bütünü eğilir
export function roseBush(ctx, x, y, s, seed, t = 0, cols) {
  const m = ctx.getTransform ? ctx.getTransform() : { a: 2 }, q = Math.min(4, Math.max(1, Math.ceil(Math.hypot(m.a, m.b || 0) * 2) / 2)), a = [s, seed, q, cols.length].join();
  let k = FIDAN.get(a); const W = s * 1.7, H = s * 1.25;
  if (!k) { if (FIDAN.size > 80) FIDAN.clear(); k = document.createElement("canvas"); k.width = Math.ceil(W * q); k.height = Math.ceil(H * q); const c = k.getContext("2d"); c.scale(q, q); fidan(c, W / 2, H - s * 0.2, s, seed, cols); FIDAN.set(a, k); }
  E(ctx, "rgba(0,0,0,.18)", x, y + s * 0.05, s * 0.55, s * 0.12);
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -Math.sin(t * 1.2 + seed) * 0.045, 1, 0, 0); ctx.drawImage(k, -W / 2, s * 0.2 - H, W, H); ctx.restore();
}
function fidan(ctx, x, y, s, seed, cols) {
  const sw = 0;
  E(ctx, "#2f5a26", x + sw * 0.3, y - s * 0.32, s * 0.5, s * 0.36); E(ctx, "#3a6a2e", x - s * 0.18 + sw * 0.5, y - s * 0.42, s * 0.3, s * 0.24);
  for (let i = 0; i < 6; i++) leaf(ctx, x + (rnd(seed + i) - 0.5) * s * 0.8 + sw * 0.6, y - s * (0.2 + rnd(seed + i + 7) * 0.4), s * 0.2, rnd(seed + i + 3) * TAU, i % 2 ? "#4a7a36" : "#3a6a2c");
  const n = 3 + Math.floor(rnd(seed + 11) * 3);
  for (let i = 0; i < n; i++) {
    const c = cols[Math.floor(rnd(seed + i * 5 + 1) * cols.length)];
    rose(ctx, x + (i - (n - 1) / 2) * s * 0.26 + (rnd(seed + i + 20) - 0.5) * s * 0.1, y - s * (0.42 + rnd(seed + i + 30) * 0.3), s * (0.1 + rnd(seed + i + 40) * 0.05), c, seed * 7 + i, sw);
  }
}
// ---------- lale: Osmanlı lalesi, sivri ve ince uzun taç yaprakları
export function tulip(ctx, x, y, h, col, seed = 0, t = 0) {
  const sw = Math.sin(t * 1.4 + seed) * h * 0.05, lean = (rnd(seed) - 0.5) * 0.25, tx = x + sw + lean * h, ty = y - h;
  ctx.strokeStyle = "#3f6b2e"; ctx.lineWidth = Math.max(1.5, h * 0.05); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - h * 0.5, tx, ty); ctx.stroke();
  leaf(ctx, x, y - h * 0.05, h * 0.6, -Math.PI / 2 - 0.35 - rnd(seed + 1) * 0.3, "#4a7a36");
  const w = h * 0.17, L = h * 0.42, edge = shade(col, 0.7), flame = rnd(seed + 2) < 0.35;
  ctx.save(); ctx.translate(tx, ty); ctx.rotate(lean * 0.6);
  for (const [dx, a, c] of [[-w * 0.55, -0.22, edge], [w * 0.55, 0.22, edge], [0, 0, col]]) {
    ctx.save(); ctx.translate(dx, 0); ctx.rotate(a);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, w * 0.4); ctx.quadraticCurveTo(w * 0.85, -L * 0.3, 0, -L); ctx.quadraticCurveTo(-w * 0.85, -L * 0.3, 0, w * 0.4); ctx.fill();
    if (flame && c === col) { ctx.strokeStyle = "#f2d24a"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -L * 0.8); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}
// ---------- karanfil: dişli kenarlı küçük çiçek
export function carnation(ctx, x, y, r, col, seed = 0, t = 0) {
  const sw = Math.sin(t * 1.6 + seed) * r * 0.3;
  ctx.strokeStyle = "#5a8a4a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + r * 2.6); ctx.lineTo(x + sw, y); ctx.stroke();
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i <= 16; i++) { const a = Math.PI + i / 16 * Math.PI, rr = i % 2 ? r : r * 0.72; ctx.lineTo(x + sw + Math.cos(a) * rr * 1.1, y + Math.sin(a) * rr * 0.8); }
  ctx.closePath(); ctx.fill();
  E(ctx, "#4a7a36", x + sw, y + r * 0.25, r * 0.35, r * 0.4);
}
// ---------- sümbül: dik başak, küçük çan çiçekleri
export function hyacinth(ctx, x, y, h, col, seed = 0, t = 0) {
  const sw = Math.sin(t * 1.3 + seed) * h * 0.04;
  leaf(ctx, x, y, h * 0.5, -Math.PI / 2 - 0.5, "#4a7a36"); leaf(ctx, x, y, h * 0.45, -Math.PI / 2 + 0.45, "#3f6b2e");
  for (let i = 0; i < 9; i++) { const k = i / 8, yy = y - h * 0.3 - k * h * 0.6, w = h * 0.12 * (1 - k * 0.6); E(ctx, i % 2 ? col : shade(col, 1.15), x + sw * k + (i % 2 ? w : -w) * 0.7, yy, h * 0.07, h * 0.06); }
}

// ---------- kuş: gövde, baş, gaga, kuyruk, çırpan kanat; renk tür gibi
export function bird(ctx, x, y, s, dir, flap, col = "#8a6a4a", breast = "#d8c8a8") {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  P(ctx, shade(col, 0.8), [[-s * 0.5, -s * 0.05], [-s * 1.05, -s * 0.22], [-s * 1.0, s * 0.12]]);   // kuyruk
  E(ctx, col, 0, 0, s * 0.62, s * 0.36, -0.1); E(ctx, breast, s * 0.18, s * 0.12, s * 0.36, s * 0.2, -0.2);
  E(ctx, col, s * 0.55, -s * 0.22, s * 0.26, s * 0.24);
  P(ctx, "#e0a63a", [[s * 0.78, -s * 0.26], [s * 1.0, -s * 0.2], [s * 0.78, -s * 0.15]]);
  E(ctx, "#1a120c", s * 0.62, -s * 0.27, s * 0.05, s * 0.05);
  // kanat: aşağı yukarı çırpar
  ctx.fillStyle = shade(col, 0.68); ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.1); ctx.quadraticCurveTo(s * 0.05, -s * (0.1 + flap * 0.9), s * 0.35, -s * (0.05 + flap * 0.5)); ctx.quadraticCurveTo(s * 0.1, s * 0.05, -s * 0.2, -s * 0.1); ctx.fill();
  ctx.restore();
}
// ---------- kuş köşkü: duvara oyulmuş minik saray; kemerli delik, tünek, kubbecik ya da çatı
export function birdhouse(ctx, x, y, s, dome = true) {
  const st = "#e8dcc0", ln = "#9a8a68";
  R(ctx, st, x - s * 0.5, y - s * 0.4, s, s * 0.7, ln);
  R(ctx, "#d8c8a0", x - s * 0.62, y + s * 0.3, s * 1.24, s * 0.12, ln);   // alt silme
  R(ctx, "#d8c8a0", x - s * 0.6, y - s * 0.48, s * 1.2, s * 0.1, ln);
  if (dome) { ctx.fillStyle = "#8f98a2"; ctx.beginPath(); ctx.arc(x, y - s * 0.48, s * 0.38, Math.PI, 0); ctx.fill(); ctx.strokeStyle = "#5a6068"; ctx.lineWidth = 1.5; ctx.stroke(); R(ctx, "#c9a24a", x - 1, y - s * 1.0, 2, s * 0.15); }
  else P(ctx, "#a8452f", [[x - s * 0.7, y - s * 0.48], [x + s * 0.7, y - s * 0.48], [x, y - s * 0.95]], "#6a2418", 1.5);
  // kemerli giriş ve yan pencerecikler
  ctx.fillStyle = "#2a1a10"; ctx.beginPath(); arch(ctx, x - s * 0.17, x + s * 0.17, y - s * 0.28, y - s * 0.12, y + s * 0.1); ctx.closePath(); ctx.fill();
  for (const k of [-1, 1]) { ctx.fillStyle = "#6a5a40"; ctx.beginPath(); arch(ctx, x + k * s * 0.36 - s * 0.06, x + k * s * 0.36 + s * 0.06, y - s * 0.25, y - s * 0.17, y - s * 0.02); ctx.closePath(); ctx.fill(); }
  ctx.strokeStyle = "#6a4426"; ctx.lineWidth = Math.max(1.5, s * 0.05); ctx.beginPath(); ctx.moveTo(x - s * 0.12, y + s * 0.2); ctx.lineTo(x + s * 0.24, y + s * 0.2); ctx.stroke();
}
// kuşlar uçup gelir, deliğe girer; biri tünekte durup gagalar. holes: [[x, y, s], ...]
const BIRD_COL = [["#8a6a4a", "#d8c8a8"], ["#5a6a7a", "#e8a070"], ["#a07a3a", "#f0d890"], ["#6a5040", "#c8b090"]];
export function birdsToHouses(ctx, t, holes, W = 1200) {
  holes.forEach(([hx, hy, hs], i) => {
    const per = 9 + i * 1.7, k = ((t + i * 3.1) / per) % 1, [col, br] = BIRD_COL[i % BIRD_COL.length], bs = hs * 0.16;
    const fromR = i % 2 === 0, sx = fromR ? W + 40 : -40, sy = hy - 160 - (i % 3) * 30;
    if (k < 0.6) {   // uçarak gelir, kavis çizerek deliğe iner
      const q = k / 0.6, e = q * q * (3 - 2 * q), x = sx + (hx - sx) * e, y = sy + (hy - sy) * e - Math.sin(q * Math.PI) * 50;
      bird(ctx, x, y, bs, fromR ? -1 : 1, Math.sin(t * 22 + i) * 0.8, col, br);
    } else if (k < 0.72) {   // tünekte durur, başını sallar
      bird(ctx, hx + hs * 0.08, hy + hs * 0.2 - bs * 0.4 + Math.abs(Math.sin(t * 8)) * bs * 0.1, bs, fromR ? -1 : 1, 0, col, br);
    }   // sonra içeri girmiş, görünmez
  });
}

// ---------- cami: avlu duvarının arkasında; kasnaklı ana kubbe, yarım kubbeler, köşe kubbecikleri, şerefeli minare
export function mosque(ctx, cx, base, s, o = {}) {
  const st = "#e2d6bc", stL = "#a8987a", lead = o.snowy ? "#e8eef2" : "#8f98a2", leadD = o.snowy ? "#c8d0d6" : "#6a7078";
  // minare: ince gövde, şerefe, külah, alem
  const mx = cx - s * 0.62, mtop = base - s * (o.mh || 1.45);
  R(ctx, st, mx - s * 0.035, mtop + s * 0.18, s * 0.07, base - mtop - s * 0.18, stL);
  for (let i = 1; i < 6; i++) { ctx.strokeStyle = "rgba(120,100,70,.35)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx - s * 0.035, mtop + s * 0.18 + i * s * 0.17); ctx.lineTo(mx + s * 0.035, mtop + s * 0.18 + i * s * 0.17); ctx.stroke(); }
  R(ctx, "#d4c8ac", mx - s * 0.06, mtop + s * 0.36, s * 0.12, s * 0.035, stL);   // şerefe
  ctx.strokeStyle = stL; ctx.lineWidth = 1; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(mx - s * 0.055 + i * s * 0.022, mtop + s * 0.36); ctx.lineTo(mx - s * 0.055 + i * s * 0.022, mtop + s * 0.32); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(mx - s * 0.06, mtop + s * 0.32); ctx.lineTo(mx + s * 0.06, mtop + s * 0.32); ctx.stroke();
  P(ctx, lead, [[mx - s * 0.045, mtop + s * 0.19], [mx + s * 0.045, mtop + s * 0.19], [mx, mtop - s * 0.06]], leadD, 1.5);
  R(ctx, "#c9a24a", mx - 1, mtop - s * 0.14, 2, s * 0.08); crescent(ctx, mx, mtop - s * 0.16, s * 0.025);
  // harim: taş gövde, iki sıra kemerli pencere
  const hw = s * 0.5, top = base - s * 0.55;
  R(ctx, st, cx - hw, top, hw * 2, base - top, stL);
  R(ctx, "#cfc2a4", cx - hw, top, hw * 2, s * 0.03);
  for (let i = 0; i < 5; i++) { const wx = cx - hw + s * 0.1 + i * s * 0.2; ctx.fillStyle = "#3a2e22"; ctx.beginPath(); arch(ctx, wx - s * 0.035, wx + s * 0.035, top + s * 0.08, top + s * 0.12, top + s * 0.22); ctx.closePath(); ctx.fill(); ctx.strokeStyle = stL; ctx.lineWidth = 1.5; ctx.stroke(); }
  // cephenin ortasında yuvarlak alınlık penceresi (üç gözlü), revak çatısının hemen üstünde
  if (o.oculus !== false) {
    const ox = cx, oy = top + s * 0.17;
    E(ctx, "#cfc2a4", ox, oy, s * 0.075, s * 0.075); E(ctx, "#3a2e22", ox, oy, s * 0.06, s * 0.06);
    ctx.strokeStyle = "#cfc2a4"; ctx.lineWidth = Math.max(1, s * 0.008);
    ctx.beginPath(); ctx.moveTo(ox - s * 0.06, oy); ctx.lineTo(ox + s * 0.06, oy); ctx.moveTo(ox, oy - s * 0.06); ctx.lineTo(ox, oy + s * 0.06); ctx.stroke();
  }
  // son cemaat yeri: revak, sütunlar, üstünde kubbecikler
  const pt = base - s * 0.25;
  R(ctx, "#d8ccb0", cx - hw - s * 0.05, pt, hw * 2 + s * 0.1, s * 0.25, stL);
  for (let i = 0; i < 5; i++) { const ax = cx - hw + s * 0.02 + i * s * 0.2; ctx.fillStyle = "#4a3a2a"; ctx.beginPath(); arch(ctx, ax, ax + s * 0.16, pt + s * 0.04, pt + s * 0.09, base); ctx.closePath(); ctx.fill(); R(ctx, "#efe6d0", ax - s * 0.02, pt + s * 0.06, s * 0.02, base - pt - s * 0.06); }
  for (let i = 0; i < 5; i++) { const dx = cx - hw + s * 0.1 + i * s * 0.2; ctx.fillStyle = lead; ctx.beginPath(); ctx.arc(dx, pt, s * 0.07, Math.PI, 0); ctx.fill(); ctx.strokeStyle = leadD; ctx.lineWidth = 1; ctx.stroke(); }
  // köşe kubbecikleri ve yarım kubbeler
  for (const k of [-1, 1]) { ctx.fillStyle = lead; ctx.beginPath(); ctx.arc(cx + k * hw * 0.62, top, s * 0.15, Math.PI, 0); ctx.fill(); ctx.strokeStyle = leadD; ctx.lineWidth = 1.5; ctx.stroke(); R(ctx, st, cx + k * hw * 0.92 - s * 0.03, top - s * 0.12, s * 0.06, s * 0.12, stL); ctx.fillStyle = lead; ctx.beginPath(); ctx.arc(cx + k * hw * 0.92, top - s * 0.12, s * 0.04, Math.PI, 0); ctx.fill(); }
  // kasnak: pencereli halka
  const dr = s * 0.3, dt = top - s * 0.12;
  R(ctx, st, cx - dr, dt, dr * 2, s * 0.12, stL);
  for (let i = 0; i < 7; i++) { const wx = cx - dr + s * 0.05 + i * (dr * 2 - s * 0.1) / 6; ctx.fillStyle = "#3a2e22"; ctx.beginPath(); arch(ctx, wx - s * 0.015, wx + s * 0.015, dt + s * 0.02, dt + s * 0.04, dt + s * 0.1); ctx.closePath(); ctx.fill(); }
  // ana kubbe: kurşun kaplı, dilimli, tepede alem
  ctx.fillStyle = lead; ctx.beginPath(); ctx.arc(cx, dt, dr * 1.02, Math.PI, 0); ctx.fill(); ctx.strokeStyle = leadD; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "rgba(60,66,74,.35)"; ctx.lineWidth = 1.2; for (let i = 1; i < 8; i++) { const a = Math.PI + i / 8 * Math.PI; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * dr, dt + Math.sin(a) * dr); ctx.quadraticCurveTo(cx + Math.cos(a) * dr * 0.4, dt - dr * 0.9, cx, dt - dr * 1.02); ctx.stroke(); }
  E(ctx, "rgba(255,255,255,.18)", cx - dr * 0.4, dt - dr * 0.6, dr * 0.25, dr * 0.12, -0.5);
  R(ctx, "#c9a24a", cx - 1.5, dt - dr - s * 0.12, 3, s * 0.12); crescent(ctx, cx, dt - dr - s * 0.14, s * 0.035);
}
function crescent(ctx, x, y, r) {
  ctx.fillStyle = "#e0b84a"; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.45, y - r * 0.15, r * 0.82, 0, TAU, true); ctx.fill("evenodd");
}

// ---------- saray kanadı: çini kuşak, kafesli kemerli pencereler, ahşap saçak ve payandalar, taçlı kapı
export function palaceWing(ctx, x0, x1, top, bot, o = {}) {
  const st = "#e4d6b4", stL = "#a8946a", roof = "#a8452f";
  R(ctx, st, x0, top, x1 - x0, bot - top, stL);
  // çatı ve geniş saçak
  P(ctx, roof, [[x0 - 24, top + 2], [x1 + 24, top + 2], [x1 - 40, top - 48], [x0 + 40, top - 48]], "#6a2418");
  ctx.strokeStyle = "rgba(80,20,10,.35)"; ctx.lineWidth = 1; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x0 - 24 + i * 15, top + 2 - i * 12); ctx.lineTo(x1 + 24 - i * 15, top + 2 - i * 12); ctx.stroke(); }
  if (o.snowy) P(ctx, "#f4f6f8", [[x0 - 10, top - 18], [x1 + 10, top - 18], [x1 - 40, top - 48], [x0 + 40, top - 48]]);
  R(ctx, "#6a4426", x0 - 24, top + 2, x1 - x0 + 48, 7);
  for (let x = x0 + 4; x < x1; x += 28) P(ctx, "#5a3a20", [[x, top + 9], [x + 12, top + 9], [x + 3, top + 22]]);   // payandalar
  // çini kuşak: mavi zemin, beyaz rumi benekleri
  R(ctx, "#2f5f8a", x0, top + 26, x1 - x0, 14);
  for (let x = x0 + 8; x < x1; x += 18) { E(ctx, "#f4efe4", x, top + 33, 4, 4); E(ctx, "#c0392b", x, top + 33, 1.6, 1.6); E(ctx, "#3a8a7a", x + 9, top + 33, 2, 2); }
  // pencereler: taş söveli sivri kemer, kafes, alınlıkta küçük yeşil levha
  const n = o.n || 6, step = (x1 - x0) / n, door = Math.floor(n / 2);
  for (let i = 0; i < n; i++) {
    const cx = x0 + step * (i + 0.5);
    if ((i === door && o.door) || i === o.skip) continue;   // skip: o göz sağır duvar, kuş köşkü oraya gelir
    const w = step * 0.42, wt = top + 52, wb = bot - 18;
    ctx.fillStyle = "#cdbd98"; ctx.beginPath(); arch(ctx, cx - w / 2 - 5, cx + w / 2 + 5, wt - 6, wt + 12, wb + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#3a2a1c"; ctx.beginPath(); arch(ctx, cx - w / 2, cx + w / 2, wt, wt + 16, wb); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.beginPath(); arch(ctx, cx - w / 2, cx + w / 2, wt, wt + 16, wb); ctx.closePath(); ctx.clip();
    ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 1.2; for (let k = -6; k < 8; k++) { ctx.beginPath(); ctx.moveTo(cx - w / 2 + k * 7, wt); ctx.lineTo(cx - w / 2 + k * 7 + 50, wb); ctx.moveTo(cx - w / 2 + k * 7 + 50, wt); ctx.lineTo(cx - w / 2 + k * 7, wb); ctx.stroke(); }
    ctx.restore();
  }
  if (o.door) {   // taçkapı: mukarnas dişleri, kitabe, iki kanat
    const cx = x0 + step * (door + 0.5), w = step * 0.62, dt = top + 46;
    R(ctx, "#d4c4a0", cx - w / 2 - 8, dt - 6, w + 16, bot - dt + 6, stL);
    for (let k = 0; k < 6; k++) P(ctx, "#b8a47a", [[cx - w / 2 + k * w / 6, dt], [cx - w / 2 + (k + 1) * w / 6, dt], [cx - w / 2 + (k + 0.5) * w / 6, dt + 9]]);
    R(ctx, "#2f5a4a", cx - w * 0.35, dt + 12, w * 0.7, 10); for (let k = 0; k < 5; k++) E(ctx, "#e0b84a", cx - w * 0.28 + k * w * 0.14, dt + 17, 1.6, 1.6);
    ctx.fillStyle = "#6a3a1e"; ctx.beginPath(); arch(ctx, cx - w * 0.34, cx + w * 0.34, dt + 26, dt + 40, bot); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#3a1e0e"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, dt + 30); ctx.lineTo(cx, bot); ctx.stroke();
    E(ctx, "#e0b84a", cx - 5, (dt + bot) / 2 + 10, 2.5, 2.5); E(ctx, "#e0b84a", cx + 5, (dt + bot) / 2 + 10, 2.5, 2.5);
  }
}

// ---------- bahçe eşyaları
export function lantern(ctx, x, y, h, lit) {   // direkli bahçe feneri
  R(ctx, "#3a2a1a", x - 3, y - h, 6, h); R(ctx, "#2a1a10", x - 9, y - 6, 18, 6);
  const ly = y - h - 26;
  P(ctx, "#3a2a1a", [[x - 12, ly], [x + 12, ly], [x, ly - 12]]); R(ctx, "#c9a24a", x - 1, ly - 18, 2, 7);
  ctx.fillStyle = lit ? "#ffd27a" : "#e8dcc0"; ctx.beginPath(); ctx.moveTo(x - 10, ly); ctx.lineTo(x + 10, ly); ctx.lineTo(x + 7, ly + 24); ctx.lineTo(x - 7, ly + 24); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, ly); ctx.lineTo(x, ly + 24); ctx.stroke();
  return [x, ly + 12];
}
export function kup(ctx, x, y, s, plant = "#4a7a36", flower = "#c0392b") {   // içinde çiçek olan toprak küp
  E(ctx, "rgba(0,0,0,.18)", x, y, s * 0.5, s * 0.1);
  ctx.fillStyle = "#b8643a"; ctx.beginPath(); ctx.moveTo(x - s * 0.28, y - s * 0.75); ctx.quadraticCurveTo(x - s * 0.6, y - s * 0.4, x - s * 0.22, y); ctx.lineTo(x + s * 0.22, y); ctx.quadraticCurveTo(x + s * 0.6, y - s * 0.4, x + s * 0.28, y - s * 0.75); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#7a3a1e"; ctx.lineWidth = 2; ctx.stroke();
  R(ctx, "#a8542e", x - s * 0.32, y - s * 0.82, s * 0.64, s * 0.08);
  ctx.strokeStyle = "#e8c48a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - s * 0.4, y - s * 0.45); ctx.quadraticCurveTo(x, y - s * 0.38, x + s * 0.4, y - s * 0.45); ctx.stroke();
  E(ctx, plant, x, y - s * 0.95, s * 0.42, s * 0.22); E(ctx, shade(plant, 1.15), x - s * 0.15, y - s * 1.05, s * 0.22, s * 0.14);
  for (let i = 0; i < 4; i++) E(ctx, flower, x - s * 0.27 + i * s * 0.18, y - s * (1.0 + (i % 2) * 0.1), s * 0.06, s * 0.06);
}
export function seki(ctx, x, y, w) {   // mermer oturma sekisi, üstünde minder
  R(ctx, "#e8e2d4", x, y - 28, w, 28, "#a8a090"); R(ctx, "#d8d0c0", x - 6, y - 34, w + 12, 8, "#a8a090");
  for (let i = 0; i < 3; i++) R(ctx, "#cfc6b4", x + 10 + i * (w - 20) / 3, y - 22, (w - 20) / 3 - 8, 16);
  R(ctx, "#7a1f2b", x + 4, y - 44, w - 8, 12, "#4a1018");
}
// arka sıra: yan yana ağaçlar (servi ve yuvarlak tepeli), duvarın arkasında
export function treeRow(ctx, x0, x1, y, t, o = {}) {
  let i = 0;
  for (let x = x0; x < x1; x += 46, i++) {
    const cyp = i % 3 === 1, h = cyp ? 150 + rnd(i + 5) * 30 : 90 + rnd(i + 2) * 30, sw = Math.sin(t * 0.7 + i) * 2;
    if (cyp) { ctx.fillStyle = o.cyp || "#2c5a32"; ctx.beginPath(); ctx.moveTo(x + sw, y - h); ctx.quadraticCurveTo(x + 22, y - h * 0.5, x + 12, y); ctx.lineTo(x - 12, y); ctx.quadraticCurveTo(x - 22, y - h * 0.5, x + sw, y - h); ctx.fill(); }
    else { R(ctx, "#5a3a22", x - 4, y - h * 0.4, 8, h * 0.4); E(ctx, o.leaf || "#3f6e34", x + sw, y - h * 0.62, 34, h * 0.36); E(ctx, o.leaf2 || "#4f8040", x - 10 + sw, y - h * 0.72, 18, h * 0.2); }
  }
}
// nar ağacı: çatallı gövde, öbek öbek yaprak, taçlı birkaç nar
export function pomegranate(ctx, x, y, s, t, o = {}) {
  const sw = Math.sin(t * 0.8 + x) * s * 0.03;
  ctx.strokeStyle = "#5a3a22"; ctx.lineCap = "round"; ctx.lineWidth = s * 0.09;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - s * 0.45); ctx.lineTo(x - s * 0.22 + sw, y - s * 0.8); ctx.moveTo(x, y - s * 0.45); ctx.lineTo(x + s * 0.25 + sw, y - s * 0.78); ctx.stroke();
  if (o.bare) return;
  const leafs = o.fall ? ["#a8762a", "#c08a32", "#8a6a2a"] : ["#355f2a", "#41702f", "#4f8038"];
  for (const [dx, dy, rx, ry, c] of [[-0.3, -0.85, 0.32, 0.24, 0], [0.28, -0.85, 0.32, 0.24, 1], [0, -1.05, 0.38, 0.26, 2], [-0.12, -0.72, 0.26, 0.16, 1], [0.15, -0.68, 0.24, 0.15, 0]]) E(ctx, leafs[c], x + dx * s + sw, y + dy * s, rx * s, ry * s);
  if (o.bloom) { for (let i = 0; i < 6; i++) E(ctx, "#e0402a", x + (rnd(i + x) - 0.5) * s * 0.8 + sw, y - s * (0.75 + rnd(i + 4) * 0.35), s * 0.035, s * 0.03); return; }
  if (!o.fruit) return;
  for (let i = 0; i < 4; i++) { const fx = x + (rnd(i + x) - 0.5) * s * 0.85 + sw, fy = y - s * (0.7 + rnd(i + 9) * 0.35), r = s * 0.07;
    E(ctx, "#b8322e", fx, fy, r, r * 0.95); E(ctx, "rgba(255,255,255,.25)", fx - r * 0.35, fy - r * 0.35, r * 0.25, r * 0.2);
    P(ctx, "#8a2420", [[fx - r * 0.3, fy - r * 0.85], [fx, fy - r * 1.35], [fx + r * 0.3, fy - r * 0.85]]); }
}
