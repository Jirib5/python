// Faaliyet animasyonları: bir şey yaptığında gerçekten görürsün.
// drawAction(ctx, w, h, m, id, t, look): t = animasyonun başından beri geçen saniye.
import { _t } from "./i18n.js";
import { drawSky, drawHills, daylight, shade, nightVeil, lampGlow } from "./art.js";
import { drawTalker, nameTag } from "./talker.js";
import { kapsul } from "./insan.js";
import { drawFlat, MEWALK, frame, sky, hills, castle, castleHill, cypress, flatHorse, smoothPath, VW, VH } from "./flat.js";
import { atBasi, atYulari, yele, kosanBacak } from "./atciz.js";
import { letterScript } from "./lang.js";
import { person, ME, RANK } from "./life.js";
import { kafa } from "./sehzadeciz.js";
import { kumasDeseni } from "./kumasdesen.js";
import { drawFace } from "./face.js";
import { drawSarik, drawBork } from "./sarik.js";
import { bather } from "./hamamart.js";
import { drawDream } from "./dreamart.js";
import { hooks, S } from "./state.js";
import { SEN } from "./sehzadeler.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);

// ---------- koşan at (bacaklar dörtnal döngüsünde)
export function gallopHorse(ctx, x, y, s, t, o = {}) {
  const k = o.k ?? 1, dir = o.dir || 1, coat = o.coat || "#7a4a2a", dark = shade(o.mane || "#2a1a10", k);
  const ph = t * (o.speed || 9);
  const bob = Math.sin(ph * 2) * s * 0.03;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(dir, 1);
  const body = shade(coat, k), leg = shade(coat, k * 0.8), edge = shade(coat, k * 0.62);
  const shp = (col, pts, st) => { ctx.fillStyle = col; smoothPath(ctx, pts, s); ctx.fill(); if (st && s > 40) { ctx.strokeStyle = st; ctx.lineWidth = Math.max(1, s * 0.006); ctx.stroke(); } };
  // bacaklar (atciz.js): önler ve arkalar ters fazda; diz ve ökçe bükülür, ayak yeri süpürür
  const tir = shade("#2e2218", k), legE = shade(coat, k * 0.5);
  kosanBacak(ctx, s, -0.4, -0.25, ph, true, leg, legE, tir); kosanBacak(ctx, s, 0.33, -0.2, ph + Math.PI, false, leg, legE, tir);
  // kuyruk: kökü kalkık, gür, rüzgârda geriye akar
  const tw = Math.sin(ph * 1.3) * 0.05;
  shp(dark, [[-0.5, -0.45], [-0.6, -0.51 + tw * 0.4], [-0.74, -0.47 + tw], [-0.88, -0.36 + tw * 1.3], [-1.0, -0.22 + tw * 1.3, 1], [-0.84, -0.25 + tw], [-0.68, -0.27 + tw * 0.7], [-0.56, -0.33]], shade(o.mane || "#2a1a10", k * 0.7));
  if (s > 60) { ctx.strokeStyle = shade(o.mane || "#2a1a10", k * 1.3); ctx.lineWidth = Math.max(0.8, s * 0.005); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-0.53 * s, (-0.45 + i * 0.03) * s); ctx.bezierCurveTo(-0.66 * s, (-0.47 + i * 0.045 + tw) * s, -0.78 * s, (-0.4 + i * 0.035 + tw) * s, (-0.94 + i * 0.03) * s, (-0.25 + i * 0.004 + tw * 1.2) * s); ctx.stroke(); } }
  // gövde ve boyun tek silüet: göğüs, karın, böğür, sağrı, bel, cidago, ense, boğaz
  const GV = [[0.52, -0.34], [0.47, -0.2], [0.34, -0.13], [0.12, -0.1], [-0.08, -0.115], [-0.26, -0.165], [-0.42, -0.16], [-0.54, -0.27], [-0.54, -0.4], [-0.42, -0.49], [-0.26, -0.495], [-0.08, -0.455], [0.08, -0.46], [0.2, -0.505], [0.32, -0.59], [0.45, -0.7], [0.57, -0.8], [0.655, -0.855], [0.7, -0.85], [0.745, -0.79], [0.74, -0.72], [0.69, -0.66], [0.625, -0.6], [0.575, -0.51], [0.545, -0.42]];
  shp(body, GV, edge);
  if (s > 50) { ctx.save(); smoothPath(ctx, GV, s); ctx.clip(); const L = ctx.createLinearGradient(0, -s * 0.5, 0, -s * 0.1); L.addColorStop(0, "rgba(255,255,255,0)"); L.addColorStop(0.14, "rgba(255,255,255,.1)"); L.addColorStop(0.42, "rgba(255,255,255,0)"); L.addColorStop(0.6, "rgba(40,24,30,0)"); L.addColorStop(1, "rgba(40,24,30,.36)"); ctx.fillStyle = L; ctx.fillRect(-s * 0.6, -s * 0.5, s * 1.15, s * 0.42);
    const kas = (X, Y, A, B, q, r) => { ctx.save(); ctx.translate(X * s, Y * s); ctx.scale(A / B, 1); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, B * s); g.addColorStop(0, `rgba(${r},${q})`); g.addColorStop(1, `rgba(${r},0)`); ctx.fillStyle = g; ctx.fillRect(-B * s, -B * s, B * s * 2, B * s * 2); ctx.restore(); };
    kas(-0.4, -0.37, 0.14, 0.12, 0.16, "255,255,255"); kas(0.36, -0.36, 0.1, 0.13, 0.14, "255,255,255"); kas(0.5, -0.66, 0.13, 0.05, 0.1, "255,255,255"); kas(-0.22, -0.3, 0.06, 0.13, 0.2, "40,24,30"); kas(0.22, -0.3, 0.05, 0.14, 0.18, "40,24,30"); kas(0.7, -0.68, 0.08, 0.06, 0.26, "40,24,30");
    ctx.globalAlpha = 0.45; ctx.strokeStyle = edge; ctx.lineWidth = Math.max(1, s * 0.005); ctx.lineCap = "round"; for (const P of [[[0.24, -0.47], [0.21, -0.36], [0.27, -0.26], [0.34, -0.2]], [[-0.24, -0.42], [-0.2, -0.32], [-0.23, -0.23]]]) { smoothPath(ctx, P, s, false); ctx.stroke(); } ctx.restore(); }
  kosanBacak(ctx, s, -0.38, -0.26, ph + 0.6, true, body, edge, tir); kosanBacak(ctx, s, 0.38, -0.2, ph + Math.PI + 0.6, false, body, edge, tir);
  // yakın bacakların üst ucu gövdeye kaynar (kasık ve omuz)
  { const kay = (X, Y, A, B) => { ctx.save(); ctx.translate(X * s, Y * s); ctx.scale(A / B, 1); const g = ctx.createRadialGradient(0, 0, B * s * 0.55, 0, 0, B * s), c0 = (body.match(/[\d.]+/g) || []).slice(0, 3).join(","); if (c0.split(",").length === 3 && body[0] !== "#") { g.addColorStop(0, body); g.addColorStop(1, `rgba(${c0},0)`); ctx.fillStyle = g; ctx.fillRect(-B * s, -B * s, B * s * 2, B * s * 2); } ctx.restore(); }; kay(-0.38, -0.29, 0.13, 0.13); kay(0.38, -0.235, 0.1, 0.1); }
  // yele geriye uçar; baş (atciz.js) ileri uzanır
  const HB = [s * 0.665, -s * 0.848, s * 0.365, 0.64 + Math.sin(ph) * 0.03];
  yele(ctx, s, [[0.655, -0.862], [0.56, -0.803], [0.45, -0.712], [0.34, -0.612], [0.23, -0.528]], dark, t, 1, 0.17);
  atBasi(ctx, ...HB, { coat: body, mane: dark, line: edge, t, lw: Math.max(1, s * 0.005), geri: 0.55, ruz: 1, akitma: o.akitma });
  if (o.tack) gallopTack(ctx, s, ph, k, o.tack, !!o.rider);
  // binici
  if (o.rider) {
    const r = o.rider;
    const robe = shade(r.robe, k), ten = r.skin || "#d9a882", skin = shade(ten, k), dkr = shade(r.robe, k * 0.7);
    // meşale: uzak kol öne yukarı kalkar, sapı avucun içinde tutar (binici ile birlikte sallanır)
    if (r.mesale) { ctx.strokeStyle = shade(r.robe, k * 0.75); ctx.lineWidth = s * 0.06; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(s * 0.05, -s * 0.78); ctx.lineTo(s * 0.18, -s * 0.76); ctx.lineTo(s * 0.265, -s * 0.89); ctx.stroke(); elMesalesi(ctx, s * 0.28, -s * 0.93, s, t, skin); }
    // bacak: eyerden atın böğrüne iner, çizme üzengide
    ctx.fillStyle = dkr; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.5); ctx.quadraticCurveTo(s * 0.1, -s * 0.46, s * 0.08, -s * 0.3); ctx.lineTo(s * 0.0, -s * 0.28); ctx.quadraticCurveTo(-s * 0.02, -s * 0.4, -s * 0.14, -s * 0.42); ctx.fill();
    ctx.fillStyle = shade("#7a2a1a", k); ctx.beginPath(); ctx.ellipse(s * 0.06, -s * 0.27, s * 0.06, s * 0.03, 0.2, 0, Math.PI * 2); ctx.fill();
    // gövde: öne eğik, omuzlu kaftan
    ctx.fillStyle = robe; ctx.beginPath(); ctx.moveTo(-s * 0.17, -s * 0.44); ctx.quadraticCurveTo(-s * 0.16, -s * 0.72, -s * 0.06, -s * 0.84);
    ctx.quadraticCurveTo(s * 0.04, -s * 0.88, s * 0.1, -s * 0.82); ctx.quadraticCurveTo(s * 0.13, -s * 0.62, s * 0.1, -s * 0.44); ctx.closePath(); ctx.fill();
    if (r.des && s >= 90) { ctx.save(); ctx.clip(); kumasDeseni(ctx, r.des, [-s * 0.18, -s * 0.84, s * 0.13, -s * 0.44], s * 0.088, s * 0.04, r.trim); ctx.restore(); }
    ctx.strokeStyle = shade(r.trim || "#e3c06a", k); ctx.lineWidth = s * 0.028;
    ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.56); ctx.lineTo(s * 0.11, -s * 0.56); ctx.stroke();
    ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(s * 0.06, -s * 0.84); ctx.lineTo(s * 0.1, -s * 0.46); ctx.stroke();
    // kol: dizgini tutar
    ctx.strokeStyle = robe; ctx.lineWidth = s * 0.06; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(s * 0.02, -s * 0.78); ctx.quadraticCurveTo(s * 0.12, -s * 0.66, s * 0.24, -s * 0.62); ctx.stroke();
    if (r.yaka === "kol" && r.yen) { ctx.strokeStyle = shade(r.yen, k); ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(s * 0.105, -s * 0.682); ctx.quadraticCurveTo(s * 0.16, -s * 0.64, s * 0.24, -s * 0.62); ctx.stroke(); }
    // mühürlü mektup dizgini tutan elin avucunda: kâğıt, kat izleri, kırmızı mühür; parmaklar üstünde
    if (r.mektup) { ctx.save(); ctx.translate(s * 0.3, -s * 0.665); ctx.rotate(-0.35 + Math.sin(ph) * 0.05); ctx.fillStyle = shade("#f4e8cc", Math.max(k, 0.95)); ctx.strokeStyle = "#8a7244"; ctx.lineWidth = Math.max(0.8, s * 0.005); ctx.fillRect(-s * 0.065, -s * 0.048, s * 0.13, s * 0.096); ctx.strokeRect(-s * 0.065, -s * 0.048, s * 0.13, s * 0.096); ctx.beginPath(); ctx.moveTo(-s * 0.065, -s * 0.048); ctx.lineTo(0, s * 0.008); ctx.lineTo(s * 0.065, -s * 0.048); ctx.stroke(); E(ctx, "#b0222e", 0, s * 0.006, s * 0.017, s * 0.017); ctx.restore(); }
    E(ctx, skin, s * 0.26, -s * 0.62, s * 0.03, s * 0.028);
    if (r.mektup) { ctx.strokeStyle = skin; ctx.lineWidth = s * 0.017; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(s * (0.255 + i * 0.012), -s * (0.625 - i * 0.012)); ctx.lineTo(s * (0.29 + i * 0.01), -s * (0.642 - i * 0.014)); ctx.stroke(); } }
    // boyun, baş ve yüz: ayaktaki insanlarla aynı yüz ve sarık
    E(ctx, shade(ten, k * 0.88), s * 0.02, -s * 0.87, s * 0.035, s * 0.03);
    const hx = s * 0.03, hy = -s * 0.95, hr = s * 0.08;
    if (r.yuz) { E(ctx, shade(ten, k * 0.9), hx - hr * r.yuz.g * 0.9, hy + hr * 0.08, hr * 0.15, hr * 0.24); kafa(ctx, hx, hy, hr, hr * 1.13 * r.yuz.y, r.yuz); ctx.fillStyle = skin; ctx.fill(); }
    else E(ctx, skin, hx, hy, hr, hr * 1.13);
    drawFace(ctx, { eye: r.eye, ks: r.ks, gz: r.gz, yuz: r.yuz, dd: r.dd, cil: r.cil, al: r.al, yara: r.yara, fx: hx, hc: hy, s: s * 1.11, hr, ry: hr * 1.13, ex: s * 0.032, skin, beard: r.beard ? shade(r.beard, k) : shade("#3a2414", k), beardLen: r.beardLen ?? 0.8, brow: r.brow, t, sd: r.seed || 0, detail: s > 60 });
    // başlık: sipahi tolgası (kulaklık ve tepelik) ya da sarık
    if (r.head === "sipahi") {
      const m = shade("#b8bcc4", k);
      ctx.fillStyle = m; ctx.beginPath(); ctx.ellipse(hx - hr * 0.05, hy - hr * 0.35, hr * 1.12, hr * 0.95, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(hx - hr * 0.2, hy - hr * 1.2); ctx.lineTo(hx + hr * 0.05, hy - hr * 2.2); ctx.lineTo(hx + hr * 0.25, hy - hr * 1.2); ctx.fill();
      ctx.fillRect(hx - hr * 1.15, hy - hr * 0.4, hr * 0.55, hr * 1.1);      // ense lamı
      ctx.fillStyle = shade("#8a9098", k); ctx.fillRect(hx - hr * 1.17, hy - hr * 0.45, hr * 2.3, hr * 0.18);
      ctx.fillRect(hx + hr * 0.72, hy - hr * 0.4, hr * 0.12, hr * 0.85);     // burunluk
    } else if (r.head === "bork") drawBork(ctx, hx, hy, hr, { plume: r.plume });
    else { const K = RANK[r.rank] || { w: 1, h: 0.95 }; drawSarik(ctx, hx, hy, hr, { cap: K.cap || "#a8452f", w: K.w, h: K.h, ...(r.sr || null), plume: r.plume ? "#fbf7ee" : K.plume, t, ry: hr * 1.13 }); }
    // pelerin uçuşur
    ctx.fillStyle = shade(r.cape || r.robe, k * 0.8);
    ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.85); ctx.quadraticCurveTo(-s * 0.4, -s * 0.8 + Math.sin(ph) * s * 0.05, -s * 0.55, -s * 0.6 + Math.sin(ph * 1.2) * s * 0.06); ctx.lineTo(-s * 0.15, -s * 0.5); ctx.fill();
    if (r.lance) { ctx.strokeStyle = shade("#6b4a2a", k); ctx.lineWidth = s * 0.025; ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.5); ctx.lineTo(s * 0.5, -s * 1.4); ctx.stroke();
      ctx.fillStyle = shade("#a8122a", k); ctx.beginPath(); ctx.moveTo(s * 0.46, -s * 1.34); ctx.lineTo(s * 0.3, -s * 1.3); ctx.lineTo(s * 0.4, -s * 1.22); ctx.fill(); }
  }
  ctx.restore();
}

// Elde tutulan meşale: sap avuçtan geçer, ucunda sarılı bez ve alev (x, y: elin yeri)
function elMesalesi(ctx, x, y, s, t, ten) {
  const ex = x + s * 0.045, ey = y - s * 0.27, f = 1 + 0.18 * Math.sin(t * 17) + 0.08 * Math.sin(t * 29);
  ctx.lineCap = "round"; ctx.strokeStyle = "#4a2c14"; ctx.lineWidth = s * 0.03; ctx.beginPath(); ctx.moveTo(x - s * 0.025, y + s * 0.13); ctx.lineTo(ex, ey); ctx.stroke();
  ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = s * 0.045; ctx.beginPath(); ctx.moveTo(ex - s * 0.008, ey + s * 0.045); ctx.lineTo(ex, ey); ctx.stroke();
  const g = ctx.createRadialGradient(ex, ey - s * 0.06, 1, ex, ey - s * 0.06, s * 0.8 * f); g.addColorStop(0, "rgba(255,176,84,.42)"); g.addColorStop(1, "rgba(255,176,84,0)"); ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.fillRect(ex - s, ey - s, s * 2, s * 2); ctx.restore();
  for (const [c, r] of [["#e8622a", 1], ["#ffb040", 0.68], ["#fff0b0", 0.36]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(ex - s * 0.05 * r, ey); ctx.quadraticCurveTo(ex - s * 0.11 * r, ey - s * 0.08 * r, ex - s * 0.1 * r, ey - s * 0.21 * r * f); ctx.quadraticCurveTo(ex + s * 0.055 * r, ey - s * 0.13 * r, ex + s * 0.05 * r, ey); ctx.closePath(); ctx.fill(); }
  E(ctx, ten, x, y, s * 0.032, s * 0.03);
  ctx.strokeStyle = ten; ctx.lineWidth = s * 0.016; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - s * 0.024, y - s * (0.014 - i * 0.014)); ctx.lineTo(x + s * 0.024, y - s * (0.018 - i * 0.014)); ctx.stroke(); }
}

// koşan atın takımı: çul, eyer, göğüslük, yular ve dizgin, alınlık
export function gallopTack(ctx, s, ph, k, tk, rider) {
  const L = c => shade(c, k);
  if (tk.cul) {
    const c = tk.cul, fl = Math.sin(ph) * s * 0.015;
    ctx.fillStyle = L(c.col); ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.45); ctx.quadraticCurveTo(-s * 0.05, -s * 0.52, s * 0.2, -s * 0.46);
    ctx.lineTo(s * 0.22, -s * 0.24 + fl); ctx.lineTo(-s * 0.32, -s * 0.24 + fl); ctx.closePath(); ctx.fill();
    ctx.fillStyle = L(c.trim); ctx.fillRect(-s * 0.32, -s * 0.27 + fl, s * 0.54, s * 0.03);
    if (c.gold) for (let i = 0; i < 4; i++) E(ctx, L(c.trim), -s * 0.22 + i * s * 0.12, -s * 0.36, s * 0.025, s * 0.03);
    ctx.strokeStyle = L(c.trim); ctx.lineWidth = Math.max(1, s * 0.008);
    for (let i = 0; i < 10; i++) { const x = -s * 0.31 + i * s * 0.058; ctx.beginPath(); ctx.moveTo(x, -s * 0.24 + fl); ctx.lineTo(x - s * 0.02 - Math.abs(Math.sin(ph + i)) * s * 0.02, -s * 0.2 + fl); ctx.stroke(); }
  }
  if (tk.eyer) {
    const e = tk.eyer;
    ctx.fillStyle = L(e.col); ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.5); ctx.lineTo(-s * 0.22, -s * 0.57); ctx.quadraticCurveTo(-s * 0.04, -s * 0.47, s * 0.12, -s * 0.54);
    ctx.lineTo(s * 0.16, -s * 0.6); ctx.lineTo(s * 0.17, -s * 0.48); ctx.quadraticCurveTo(-s * 0.02, -s * 0.42, -s * 0.2, -s * 0.5); ctx.fill();
    ctx.strokeStyle = L(e.trim); ctx.lineWidth = Math.max(1, s * 0.015); ctx.stroke();
    if (!rider) { ctx.strokeStyle = L("#3a2a1a"); ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.moveTo(-s * 0.02, -s * 0.45); ctx.lineTo(-s * 0.02 + Math.sin(ph) * s * 0.02, -s * 0.28); ctx.stroke();
      ctx.fillStyle = L(e.gold ? "#f0cf6a" : "#9aa0a8"); ctx.fillRect(-s * 0.05 + Math.sin(ph) * s * 0.02, -s * 0.29, s * 0.06, s * 0.018); }
  }
  if (tk.gogus) {
    ctx.strokeStyle = L(tk.gogus.metal); ctx.lineWidth = Math.max(1, s * 0.02);
    ctx.beginPath(); ctx.moveTo(s * 0.16, -s * 0.44); ctx.quadraticCurveTo(s * 0.52, -s * 0.46, s * 0.56, -s * 0.24); ctx.stroke();
    E(ctx, L(tk.gogus.metal), s * 0.5, -s * 0.36, s * 0.04, s * 0.04); E(ctx, L(tk.gogus.bead), s * 0.5, -s * 0.36, s * 0.026, s * 0.026);
  }
  if (tk.yular || tk.alin) {
    const [gx, gy] = atYulari(ctx, s * 0.665, -s * 0.848, s * 0.365, 0.64 + Math.sin(ph) * 0.03, tk, ph / 9, L, 1), y = tk.yular;
    if (y) { ctx.strokeStyle = L(y.col); ctx.lineWidth = Math.max(1, s * (y.rope ? 0.01 : 0.013)); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(s * 0.55, -s * 0.5 + Math.sin(ph) * s * 0.03, rider ? s * 0.25 : s * 0.2, rider ? -s * 0.62 : -s * 0.5); ctx.stroke(); }
  }
}

// ---------- deve
function camel(ctx, x, y, s, t, k, load) {
  const ph = t * 3.2;
  const body = shade("#b98d5a", k), leg = shade("#9a7148", k);
  ctx.strokeStyle = leg; ctx.lineWidth = s * 0.06; ctx.lineCap = "round";
  for (const [bx, p] of [[-0.32, 0], [-0.22, Math.PI], [0.22, Math.PI * .5], [0.32, Math.PI * 1.5]]) {
    ctx.beginPath(); ctx.moveTo(x + s * bx, y - s * 0.4); ctx.lineTo(x + s * bx + Math.sin(ph + p) * s * 0.08, y); ctx.stroke();
  }
  E(ctx, body, x, y - s * 0.48, s * 0.42, s * 0.16);
  E(ctx, body, x - s * 0.05, y - s * 0.62, s * 0.2, s * 0.14);
  ctx.strokeStyle = body; ctx.lineWidth = s * 0.1;
  ctx.beginPath(); ctx.moveTo(x + s * 0.35, y - s * 0.5); ctx.quadraticCurveTo(x + s * 0.55, y - s * 0.6, x + s * 0.52, y - s * 0.85); ctx.stroke();
  E(ctx, body, x + s * 0.58, y - s * 0.86, s * 0.1, s * 0.06);
  if (load) { ctx.fillStyle = shade(load, k); ctx.fillRect(x - s * 0.28, y - s * 0.74, s * 0.2, s * 0.22); ctx.fillRect(x + s * 0.02, y - s * 0.72, s * 0.18, s * 0.2);
    ctx.strokeStyle = shade("#3a2a1a", k); ctx.lineWidth = 1; ctx.strokeRect(x - s * 0.28, y - s * 0.74, s * 0.2, s * 0.22); }
}

// ---------- kuş sürüsü
function birds(ctx, x0, y0, n, s, t, k, dir = 1) {
  ctx.strokeStyle = `rgba(30,24,20,${0.55 * k + 0.2})`; ctx.lineWidth = Math.max(1, s * 0.12); ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const bx = x0 + dir * (-Math.abs(i - n / 2) * s * 2.2) , by = y0 + Math.abs(i - (n - 1) / 2) * s * 1.1 + Math.sin(t * 2 + i) * s * 0.4;
    const f = Math.sin(t * 9 + i * 1.3) * s * 0.6;
    ctx.beginPath(); ctx.moveTo(bx - s, by - f); ctx.quadraticCurveTo(bx - s * 0.4, by - s * 0.2, bx, by); ctx.quadraticCurveTo(bx + s * 0.4, by - s * 0.2, bx + s, by - f); ctx.stroke();
  }
}

function bubble(ctx, x, y, text, a, fs) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = _t`500 ${fs}px Spectral, Georgia, serif`;
  const tw = ctx.measureText(text).width, pw = tw + fs * 1.1, ph = fs * 1.7;
  const M = ctx.getTransform(), x0 = (0 - M.e) / M.a, x1 = (ctx.canvas.width - M.e) / M.a, pad = fs * 0.4;
  const bx = Math.max(x0 + pad, Math.min(x1 - pw - pad, x - pw / 2)), by = Math.max((0 - M.f) / M.d + pad, y - ph - fs * 0.6);   // yanlardan ve üstten taşmaz
  ctx.fillStyle = "rgba(251,246,234,.96)"; ctx.strokeStyle = "rgba(90,60,30,.55)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, pw, ph, fs * 0.5) : ctx.rect(bx, by, pw, ph); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - fs * 0.3, by + ph); ctx.lineTo(x, by + ph + fs * 0.6); ctx.lineTo(x + fs * 0.3, by + ph); ctx.fill();
  ctx.fillStyle = "#3a2414"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(text, bx + fs * 0.55, by + ph / 2);
  ctx.restore();
}

const TALK = [
  [_t("Zigetvar'dan haber var mı?"), _t("Ulaklar susuyor, kardeş.")],
  [_t("Narh yine arttı, bir okka et kaç oldu!"), _t("Kadı efendi duysun bunu.")],
  [_t("Kervan Bursa'dan ipek getirmiş!"), _t("Hacı Ömer hepsini alır.")],
  [_t("Şehzademizi gördün mü?"), _t("Kapıda, bize bakıyor!")],
  [_t("Çömlekçiler fırınları yaktı."), _t("Bu yıl çini bol olacak.")],
];
const PEOPLE = [
  { robe: "#6b3a2a", trim: "#d9b48f", head: "sarik" },
  { robe: "#3c5a6e", trim: "#e3c06a", head: "sarik" },
  { robe: "#8a6a3a", trim: "#f0e0b0", head: "sarik" },
  { robe: "#5a2a4a", trim: "#e3c06a", head: "sarik" },
];

// ============================================================ kapıdan dışarısı: sade avlu kapısı, ardında akan hayat
// ============================================================ pencereden kale: kamera yavaşça gezinir, pencere kemeri önde
function windowView(ctx, w, h, m, t) {
  drawFlat(ctx, w, h, m, "kale", { t, zoom: 1.12, fx: 0.5 + 0.45 * Math.sin(t * 0.07), fy: 0.45 });
  const fw = Math.max(14, w * 0.045);
  ctx.fillStyle = "#4a2c18";
  ctx.fillRect(0, 0, fw, h); ctx.fillRect(w - fw, 0, fw, h); ctx.fillRect(0, h - fw * 0.7, w, fw * 0.7);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.32); ctx.quadraticCurveTo(w - fw, h * 0.04, w / 2, 0); ctx.quadraticCurveTo(fw, h * 0.04, 0, h * 0.32); ctx.fill();
  ctx.fillStyle = "#c9a24a"; ctx.fillRect(0, h - fw * 0.7, w, 3);
}

// ============================================================ okuma: rahle, açık kitap, sayfa çevirme, kandil
function reading(ctx, w, h, m, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#3a2418"); g.addColorStop(1, "#1e120b");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const s = Math.min(w, h), cx = w / 2, cy = h * 0.6;
  lampGlow(ctx, cx + s * 0.45, cy - s * 0.25, s * 0.6, 0.55 + Math.sin(t * 7) * 0.05);
  // rahle
  ctx.fillStyle = "#6b3f22";
  ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy + s * 0.32); ctx.lineTo(cx, cy - s * 0.02); ctx.lineTo(cx + s * 0.5, cy + s * 0.32); ctx.lineTo(cx + s * 0.44, cy + s * 0.36); ctx.lineTo(cx, cy + s * 0.08); ctx.lineTo(cx - s * 0.44, cy + s * 0.36); ctx.fill();
  // kitap: iki sayfa
  const pw = s * 0.36, ph = s * 0.42;
  const page = (x0, flip) => {
    ctx.fillStyle = "#f3e6c4"; ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + (x0 - cx) * 0.5, cy - s * 0.04, x0, cy - s * 0.01);
    ctx.lineTo(x0, cy - ph); ctx.quadraticCurveTo(cx + (x0 - cx) * 0.5, cy - ph - s * 0.04, cx, cy - ph); ctx.fill();
    // satırlar
    ctx.strokeStyle = "rgba(60,36,20,.55)"; ctx.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) { const yy = cy - ph + s * 0.05 + i * s * 0.035; ctx.beginPath(); ctx.moveTo(cx + (x0 - cx) * 0.12, yy); ctx.lineTo(cx + (x0 - cx) * (0.85 - (i % 3) * 0.08), yy); ctx.stroke(); }
    ctx.strokeStyle = "rgba(160,30,40,.6)"; ctx.beginPath(); ctx.moveTo(cx + (x0 - cx) * 0.12, cy - ph + s * 0.03); ctx.lineTo(cx + (x0 - cx) * 0.5, cy - ph + s * 0.03); ctx.stroke();
  };
  page(cx - pw, 0); page(cx + pw, 0);
  // çevrilen sayfa: her 3 saniyede bir
  const p = (t % 3) / 3;
  if (p < 0.4) {
    const a = p / 0.4, x = cx + pw * Math.cos(a * Math.PI);
    ctx.fillStyle = `rgba(250,240,214,.95)`;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo((cx + x) / 2, cy - s * 0.08 * Math.sin(a * Math.PI), x, cy - s * 0.01);
    ctx.lineTo(x, cy - ph); ctx.quadraticCurveTo((cx + x) / 2, cy - ph - s * 0.1 * Math.sin(a * Math.PI), cx, cy - ph); ctx.fill();
    ctx.strokeStyle = "rgba(90,60,30,.4)"; ctx.stroke();
  }
  // kandil
  const lx = cx + s * 0.55, ly = cy - s * 0.05;
  ctx.fillStyle = "#b8892e"; ctx.beginPath(); ctx.ellipse(lx, ly, s * 0.06, s * 0.025, 0, 0, TAU); ctx.fill();
  E(ctx, "rgba(255,210,120,.95)", lx + s * 0.05, ly - s * 0.04 + Math.sin(t * 9) * 1.5, s * 0.012, s * 0.03);
  E(ctx, "rgba(255,250,220,.95)", lx + s * 0.05, ly - s * 0.035, s * 0.005, s * 0.012);
}

// ---------- hediye verme: kutu senden ona süzülür, açılır; sevdiği şeyse kalpler ve ışıltı
function giftBox(ctx, x, y, s, open, ribbon) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(0, s * 0.62, s * 0.55, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(0, -s * 0.4, 0, s * 0.55);
  g.addColorStop(0, "#9a2a34"); g.addColorStop(1, "#5a1020");
  ctx.fillStyle = g; ctx.fillRect(-s * 0.45, -s * 0.15, s * 0.9, s * 0.7);
  ctx.fillStyle = ribbon; ctx.fillRect(-s * 0.07, -s * 0.15, s * 0.14, s * 0.7);
  ctx.save(); ctx.translate(0, -s * 0.15 - open * s * 0.5); ctx.rotate(-open * 0.6);
  ctx.fillStyle = "#b0323e"; ctx.fillRect(-s * 0.5, -s * 0.16, s * 1, s * 0.18);
  ctx.fillStyle = ribbon; ctx.fillRect(-s * 0.07, -s * 0.16, s * 0.14, s * 0.18);
  ctx.beginPath(); ctx.ellipse(-s * 0.13, -s * 0.22, s * 0.14, s * 0.08, -0.5, 0, Math.PI * 2); ctx.ellipse(s * 0.13, -s * 0.22, s * 0.14, s * 0.08, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore(); ctx.restore();
}
function heart(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.4);
  ctx.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.3); ctx.fill();
}
// ---------- canlı sahne: animasyonu olmayan her iş için tablo yavaşça yaklaşır, işe göre ayrıntı eklenir
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TALK_WORDS = ["…", _t("Öyle mi?"), _t("Anlat bakalım."), _t("Hmm…"), _t("Doğru söylersin."), _t("Bilmem ki…"), _t("Evet, evet."), _t("Sonra?")];
const INK = ["ا", "ب", "ت", "ج", "د", "ر", "س", "ع", "ق", "ل", "م", "ن", "و", "ه", "ی"];
function life(ctx, w, h, m, t, look, ex = {}) {
  const mode = ex.mode || "toz", s = Math.min(w, h), dur = ex.dur || 6, p = Math.min(1, t / dur);
  ctx.save();
  if (mode === "yuru") { const z = 1.14; ctx.translate(-w * (z - 1) * p, -h * (z - 1) * 0.5); ctx.scale(z, z); }
  else { const z = 1 + 0.07 * p; ctx.translate(w * 0.5, h * 0.55); ctx.scale(z, z); ctx.translate(-w * 0.5, -h * 0.55); }
  const walkMe = mode === "yuru" && look;
  if (walkMe) { MEWALK.on = true; MEWALK.q = clamp01(t / dur); MEWALK.look = look; MEWALK.drawn = false; }
  if (!ex.bg || ex.bg(ctx, w, h, m) === false) { ctx.fillStyle = "#3E0A17"; ctx.fillRect(0, 0, w, h); }
  MEWALK.on = false;
  ctx.restore();
  const day = daylight(m);
  if (mode === "havuz") {
    const cx = w * 0.2, cy = h * 0.74;
    ctx.lineWidth = Math.max(1, s * 0.004);
    for (let i = 0; i < 4; i++) {
      const k = ((t * 0.45 + i / 4) % 1);
      ctx.strokeStyle = `rgba(235,245,255,${0.8 * (1 - k)})`;
      ctx.beginPath(); ctx.ellipse(cx, cy, s * (0.03 + k * 0.16), s * (0.01 + k * 0.045), 0, 0, TAU); ctx.stroke();
    }
    for (let i = 0; i < 9; i++) { // fıskiye damlaları
      const k = (t * 1.3 + rnd(i)) % 1, a = rnd(i + 9) * TAU;
      E(ctx, `rgba(230,240,255,${0.8 * (1 - k)})`, cx + Math.cos(a) * s * 0.05 * k, cy - s * 0.2 + s * 0.24 * k * k - s * 0.08 * Math.sin(k * Math.PI), s * 0.004, s * 0.006);
    }
  }
  if (mode === "havuz" || mode === "yuru") { // süzülen gül yaprakları ve yapraklar
    for (let i = 0; i < 10; i++) {
      const y = ((t * 0.07 + rnd(i)) % 1) * h * 1.1 - h * 0.05, x = w * rnd(i + 3) + Math.sin(t * 1.4 + i) * s * 0.04;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * (0.8 + rnd(i))); E(ctx, i % 3 ? "rgba(200,70,80,.75)" : "rgba(170,150,60,.75)", 0, 0, s * 0.012, s * 0.006); ctx.restore();
    }
    if (day > 0.4) for (let i = 0; i < 2; i++) { // kelebek
      const x = w * (0.45 + 0.3 * Math.sin(t * 0.4 + i * 2)), y = h * (0.45 + 0.12 * Math.sin(t * 0.9 + i)), f = Math.abs(Math.sin(t * 12 + i)) * s * 0.012;
      E(ctx, "rgba(250,236,190,.9)", x - f * 0.6, y, f, s * 0.008); E(ctx, "rgba(250,236,190,.9)", x + f * 0.6, y, f, s * 0.008);
    }
  }
  if (mode === "tasi") {
    // sen: sırtında denk, bir uçtan öbür uca taşırsın; boş dönüşte yığından yenisini alırsın; yanında bir hamal
    const ps = Math.min(h * 0.6, w * 0.3), fy = h * 1.0, per = 4, k = (t % per) / per, loaded = k < 0.5, q = loaded ? k * 2 : (1 - k) * 2;
    const x0 = w * 0.18, x1 = w * 0.78, x = x0 + (x1 - x0) * q;
    for (let i = 0; i < 4; i++) { ctx.fillStyle = ["#8a6a3a", "#7a5a2a", "#a08050"][i % 3]; ctx.fillRect(w * 0.04 + (i % 2) * ps * 0.2, fy - ps * 0.14 * (1 + Math.floor(i / 2)), ps * 0.19, ps * 0.13); }
    const done = Math.floor(t / per); for (let i = 0; i < Math.min(5, done); i++) { ctx.fillStyle = ["#8a6a3a", "#a08050"][i % 2]; ctx.fillRect(w * 0.84 + (i % 2) * ps * 0.2, fy - ps * 0.14 * (1 + Math.floor(i / 2)), ps * 0.19, ps * 0.13); }
    // yüklüyken denk sırtta, omzun arkasında (gövdenin arkasında çizilir), kollar öne eğik tutar
    if (loaded) { ctx.fillStyle = "#c8b080"; ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x - ps * 0.13, fy - ps * 0.72, ps * 0.13, ps * 0.16, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - ps * 0.2, fy - ps * 0.86); ctx.lineTo(x - ps * 0.06, fy - ps * 0.6); ctx.stroke(); }
    person(ctx, x, fy, ps, { ...ME, act: "walk", t: t * 1.4, dir: loaded ? 1 : -1, armTo: loaded ? [0.02, -0.86] : undefined });
    const hx = w * 0.5 + Math.sin(t * 0.8) * w * 0.25;
    person(ctx, hx, fy + ps * 0.02, ps * 0.92, { act: "carry", t: t * 1.3 + 2, dir: Math.cos(t * 0.8) > 0 ? 1 : -1, robe: "#6a5a3a", hat: "takke", beard: "#3a2a1a", item: "#a08050", seed: 6 });
  }
  if (mode === "konus" && !ex.kisi) {
    const i = Math.floor(t / 1.7), k = (t % 1.7) / 1.7, a = k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1;
    const left = i % 2 === 0, word = TALK_WORDS[Math.floor(rnd(i + (ex.seed || 0)) * TALK_WORDS.length)];
    // konuşanlar ön planda görünür: hamamda peştemallı iki kişi, başka yerde kaftanlı iki kişi; balon konuşanın başında
    const ps = Math.min(h * 0.66, w * 0.34), fy = h * 1.02, xs = [w * 0.3, w * 0.7], sd = ex.seed || 0;
    const ROBES = ["#5a2a2a", "#2a4a3a", "#3a4a6a", "#6a4a2a", "#4a2a4a"], BEARDS = ["#3a2414", "#6a5a4a", "#2a1a10", "#8a7a6a"];
    xs.forEach((x, j) => {
      const dir = j ? -1 : 1, talking = (j === 0) === left, sw = talking ? Math.sin(t * 6) * 0.03 : 0;
      if (ex.place === "hamam") bather(ctx, x, fy, ps, { t, dir, pest: j ? "#2f6a8a" : "#b8353a", beard: BEARDS[(sd + j) % 4], seed: sd + j * 3, towel: true, front: [0.2, -0.62 + sw - (talking ? 0.06 : 0)], frontPose: talking ? "open" : "rest" });
      else person(ctx, x, fy, ps, { act: talking ? "talk" : "stand", t: t + j, dir, robe: ROBES[(sd + j) % 5], hat: j ? "sarik" : "kavuk", beard: BEARDS[(sd + j * 2) % 4], seed: sd + j * 3 });
    });
    bubble(ctx, xs[left ? 0 : 1], fy - ps * 1.08, word, a, Math.max(13, s * 0.042));
  }
  if (mode === "buhar") {
    for (let i = 0; i < 14; i++) {
      const k = (t * 0.12 + rnd(i)) % 1, x = w * rnd(i + 5) + Math.sin(t + i) * s * 0.05;
      const g = ctx.createRadialGradient(x, h * (1 - k), 0, x, h * (1 - k), s * (0.08 + k * 0.15));
      g.addColorStop(0, `rgba(255,255,255,${0.22 * Math.sin(k * Math.PI)})`); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
  }
  if (mode === "kalem") {
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let i = 0; i < 8; i++) {
      const k = (t * 0.18 + rnd(i)) % 1, x = w * (0.15 + 0.7 * rnd(i + 2)), y = h * (0.75 - k * 0.45);
      ctx.fillStyle = `rgba(244,215,150,${0.55 * Math.sin(k * Math.PI)})`;
      ctx.font = _t`${Math.round(s * (0.05 + rnd(i + 7) * 0.04))}px serif`; ctx.fillText(INK[(i + Math.floor(t / 3)) % INK.length], x, y);
    }
  }
  if (mode === "toz" || mode === "kalem") { // ışıkta uçuşan toz
    for (let i = 0; i < 18; i++) {
      const k = (t * 0.05 + rnd(i)) % 1, x = w * rnd(i + 11) + Math.sin(t * 0.7 + i) * s * 0.03;
      E(ctx, `rgba(255,228,170,${0.5 * Math.sin(k * Math.PI)})`, x, h * (1 - k), s * 0.003, s * 0.003);
    }
  }
  if (day < 0.5) lampGlow(ctx, w * 0.5, h * 0.45, s * 0.6, (0.5 - day) * (0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 3.1)));
}

// ============================================================ mektup: birinci ağızdan yazma, mühürleme, ulağa verme
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
// Sağdan sola akan divanî benzeri satır: kelimeler, ilmekler, noktalar
function inkLine(ctx, xr, xl, y, amp, seed, p) {
  const len = xr - xl, end = xr - len * p;
  ctx.beginPath(); let pen = false, x = xr;
  for (let i = 0; x > end; i++) {
    const wordLen = len * (0.08 + rnd(seed + i) * 0.12), gap = len * 0.025;
    const x0 = x, x1 = Math.max(end, x - wordLen);
    for (let xx = x0; xx >= x1; xx -= 1.5) {
      const ph = (x0 - xx) / amp;
      const yy = y - Math.abs(Math.sin(ph * 1.3 + seed)) * amp * (0.4 + 0.6 * rnd(seed + i * 3 + Math.floor(ph))) + Math.sin(ph * 2.6) * amp * 0.15;
      if (!pen) { ctx.moveTo(xx, yy); pen = true; } else ctx.lineTo(xx, yy);
    }
    pen = false;
    if (x1 > end && rnd(seed + i * 7) > 0.5) { ctx.moveTo(x1 + wordLen * 0.4 + 1.5, y - amp * 1.5); ctx.arc(x1 + wordLen * 0.4, y - amp * 1.5, 1.2, 0, TAU); }
    x = x1 - gap;
  }
  ctx.stroke();
  return [end, y];
}
function foldedLetter(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = s * 0.3;
  ctx.fillStyle = "#efe2c0"; ctx.fillRect(-s, -s * 0.6, s * 2, s * 1.2); ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(120,90,50,.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-s, -s * 0.6); ctx.lineTo(0, s * 0.1); ctx.lineTo(s, -s * 0.6); ctx.stroke();
  E(ctx, "#8a1420", 0, s * 0.1, s * 0.28, s * 0.28); E(ctx, "#b0323e", -s * 0.06, s * 0.04, s * 0.12, s * 0.1);
  ctx.restore();
}
// mektubun satırları oyuncunun seçtiği dilde (lang.js)
// Kalemi tutan el: sağ alttan gelen yen, altın kenar, parmaklar ve kamış kalem
function writingHand(ctx, x, y, s, robe) {
  const L = s * 0.32;
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = Math.max(2, s * 0.008); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.55, -L * 0.62); ctx.stroke();               // kamış kalem
  ctx.strokeStyle = "#1a0a04"; ctx.lineWidth = Math.max(1.5, s * 0.005); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.05, -L * 0.06); ctx.stroke();
  const g = ctx.createLinearGradient(L * 0.2, 0, L * 0.6, 0); g.addColorStop(0, shadeC(ME.skin, 1.04)); g.addColorStop(1, shadeC(ME.skin, 0.78));
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(L * 0.2, -L * 0.2, L * 0.09, L * 0.045, -0.85, 0, TAU); ctx.fill();          // işaret parmağı
  ctx.beginPath(); ctx.ellipse(L * 0.13, -L * 0.1, L * 0.08, L * 0.04, -0.4, 0, TAU); ctx.fill();          // başparmak
  ctx.beginPath(); ctx.ellipse(L * 0.36, -L * 0.18, L * 0.17, L * 0.12, -0.5, 0, TAU); ctx.fill();         // el
  ctx.beginPath(); ctx.ellipse(L * 0.3, -L * 0.06, L * 0.09, L * 0.045, -0.2, 0, TAU); ctx.fill();         // kıvrık parmaklar
  // kol: bilekten dirseğe, dirsekten resmin dışına kadar kesintisiz iner
  const line = shadeC(robe, 0.45), yol = () => { ctx.beginPath(); kapsul(ctx, L * 5.2, L * 3.4, L * 0.42, L * 1.55, L * 0.42, L * 0.27); kapsul(ctx, L * 1.55, L * 0.42, L * 0.27, L * 0.5, -L * 0.17, L * 0.165, true); };
  const sg = ctx.createLinearGradient(L * 0.5, -L * 0.2, L * 2.6, L * 1.4); sg.addColorStop(0, shadeC(robe, 1.12)); sg.addColorStop(1, shadeC(robe, 0.7));
  yol(); ctx.strokeStyle = line; ctx.lineWidth = L * 0.03; ctx.lineJoin = "round"; ctx.stroke(); ctx.fillStyle = sg; ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = L * 0.02; for (const k of [0, 0.14]) { ctx.beginPath(); ctx.moveTo(L * (1.42 + k), L * (0.16 + k * 0.5)); ctx.quadraticCurveTo(L * (1.4 + k), L * (0.34 + k * 0.5), L * (1.5 + k), L * (0.46 + k * 0.5)); ctx.stroke(); }
  const an = Math.atan2(-0.59, -1.05), nx = -Math.sin(an) * L * 0.165, ny = Math.cos(an) * L * 0.165;
  ctx.strokeStyle = ME.trim; ctx.lineWidth = L * 0.05; ctx.lineCap = "butt"; ctx.beginPath(); ctx.moveTo(L * 0.5 + nx, -L * 0.17 + ny); ctx.lineTo(L * 0.5 - nx, -L * 0.17 - ny); ctx.stroke();
  ctx.restore();
}
function writing(ctx, w, h, m, t, look, ex = {}) {
  const robe = ME.yaka === "kol" ? ME.yen : ME.robe, sMin = Math.min(w, h);   // yazan elin yeni: kısa kollu kaftanda iç kol
  const WRITE = 5.2, FOLD = 6.2, SWITCH = 6.8;
  if (t < SWITCH) {
    const M = drawFlat(ctx, w, h, m, "masa", { t, zoom: 1.04 + t * 0.006 });
    const [pl, pt] = M(0.22, 0.12), [pr, pb] = M(0.76, 0.9);
    const fold = ease((t - WRITE) / (FOLD - WRITE - 0.3));
    const cx = (pl + pr) / 2, cy = (pt + pb) / 2;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1 - fold * 0.75, 1 - fold * 0.82); ctx.translate(-cx, -cy);
    if (fold > 0) { ctx.fillStyle = `rgba(236,224,196,${fold})`; ctx.fillRect(pl, pt, pr - pl, pb - pt); }
    // satırlar seçilen dilde; sağdan sola ya da soldan sağa, kalemin ucu ilerledikçe görünür
    const L = letterScript(), LINES = L.lines;
    const pw = pr - pl, ph = pb - pt, lines = LINES.length, lh = ph * 0.74 / (lines + 1);
    const fsz = Math.max(9, Math.min(lh * 0.62, pw * 0.055));
    const prog = clamp01(t / WRITE) * (lines + 0.4);
    ctx.direction = L.rtl ? "rtl" : "ltr"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    let tip = [L.rtl ? pr - pw * 0.1 : pl + pw * 0.1, pt + lh * 1.5];
    for (let i = 0; i <= lines; i++) {
      const p = clamp01(prog - i), y = pt + ph * 0.1 + lh * (i + 0.9);
      if (p <= 0) break;
      const head = i === 0, txt = head ? L.head : LINES[i - 1];
      ctx.font = `${L.italic && !head ? "italic " : ""}${head ? 700 : 400} ${Math.round(fsz * (head ? 0.95 : 1))}px ${L.font}`;
      const full = ctx.measureText(txt).width, tw = Math.min(full, pw * 0.82), sc = tw / full;
      // satırın sol kenarı: başlık ortada, diğerleri dile göre sağa ya da sola yaslı
      const left = head ? cx - tw / 2 : L.rtl ? pr - pw * 0.09 - tw : pl + pw * 0.09;
      const a = L.rtl ? left + tw * (1 - p) : left, b = L.rtl ? left + tw : left + tw * p;
      ctx.save(); ctx.beginPath(); ctx.rect(a - 1, y - fsz * 1.4, b - a + 2, fsz * 2); ctx.clip();
      ctx.translate(left, y); ctx.scale(sc, 1); ctx.direction = L.rtl ? "rtl" : "ltr"; ctx.textAlign = "left";
      ctx.fillStyle = head ? "#8a1f2e" : "#24130a"; ctx.fillText(txt, 0, 0); ctx.restore();
      tip = [L.rtl ? a : b, y - fsz * 0.3];
    }
    ctx.direction = "ltr"; ctx.textAlign = "left";
    ctx.restore();
    if (fold > 0.95) { // mühür basılır
      const k = ease((t - FOLD + 0.3) / 0.4);
      foldedLetter(ctx, cx, cy, sMin * 0.12 * (1 + (1 - k) * 0.4), 0);
      if (k < 1) { ctx.fillStyle = `rgba(255,230,180,${0.5 * (1 - k)})`; ctx.beginPath(); ctx.arc(cx, cy + sMin * 0.012, sMin * 0.08 * (1 + k), 0, TAU); ctx.fill(); }
    }
    if (t < WRITE) writingHand(ctx, tip[0], tip[1] + Math.sin(t * 14) * 1.2, sMin, robe);
    if (t > SWITCH - 0.6) { ctx.fillStyle = `rgba(18,4,7,${(t - SWITCH + 0.6) / 0.6})`; ctx.fillRect(0, 0, w, h); }
    return;
  }
  // ulağa verme: avluya çıkar, ulağa yürür, mektubu eline verirsin; ulak heybeye koyup yola çıkar
  const u = t - SWITCH;
  const walkK = ease((u - 0.2) / 1.5), give = clamp01((u - 1.75) / 0.45), bag = clamp01((u - 2.3) / 0.6);
  const st = { robe, trim: (look && look.trim) || "#E8C27A", mx: lerp(-80, 660, walkK), mact: u > 0.2 && u < 1.7 ? "walk" : "stand", cx: 860, hx: 1010 };
  st.marm = u < 2.25 ? [0.2, -0.57] : null;          // mektubu tutan el öne uzanır
  st.carm = u < 1.6 ? null : u < 2.3 ? [0.17, -0.57] : u < 3 ? [-0.1, -0.62] : null;
  if (u > 2.3 && u < 3) st.cdir = 1;                  // heybeye döner
  const fast = !!ex.fast;
  if (u > 3.3) {
    // at sağa döner; hızlı ulak atlanıp dörtnala, ötekisi atını yedeğine alıp yürüyerek çıkar
    st.hdir = 1;
    if (fast) { st.cx = null; st.rider = true; if (u > 3.6) { st.gallop = true; st.hx = 1010 + Math.pow(u - 3.6, 1.6) * 520; } }
    else { st.cact = u > 3.8 ? "walk" : "bend"; st.cdir = u > 3.8 ? 1 : -1; if (u > 3.8) { const d = (u - 3.8) * 260; st.cx = 860 + d; st.hx = 1010 + d; } }
  }
  const M = drawFlat(ctx, w, h, m, "ulak", { t, fx: 0.8, ulak: st });
  // mektup: önce senin elinde, sonra ulağın elinde, sonra heybeye
  const meHand = M.P(st.mx + 0.2 * 500, 820 - 0.57 * 500), cHand = M.P(860 - 0.17 * 520, 812 - 0.57 * 520), bagP = M.P(1010 + 62, 740 - 210);
  if (bag < 1) {
    let [lx, ly] = give < 1 ? [lerp(meHand[0], cHand[0], ease(give)), lerp(meHand[1], cHand[1], ease(give))] : [lerp(cHand[0], bagP[0], ease(bag)), lerp(cHand[1], bagP[1], ease(bag)) - Math.sin(bag * Math.PI) * sMin * 0.05];
    foldedLetter(ctx, lx, ly, sMin * 0.045 * (1 - bag * 0.5), -0.15 + give * 0.15);
  }
  if (u < 0.5) { ctx.fillStyle = `rgba(18,4,7,${1 - u / 0.5})`; ctx.fillRect(0, 0, w, h); }
  if (u > 3.1) {
    const [bx, by] = fast ? M.P(Math.min(st.hx + 10, 1300), 740 - 215 - 1.15 * 340) : M.P(Math.min(st.cx, 1300), 812 - 1.15 * 520);
    bubble(ctx, bx, by, fast ? _t("Hemen yola çıkıyorum, şehzadem!") : _t("Emredersiniz, şehzadem."), clamp01((u - 3.1) * 3) * (1 - clamp01((u - 5.6) * 2)), Math.max(13, sMin * 0.042));
  }
}

// ============================================================ uyku: yatağa uzanma (hareket.js, uyuyan.js), ay ışığında uyuyuş, kararma, sonra rüya (dreamart.js)
export const RUYA_T = 7;   // rüya, yatıştan bu kadar saniye sonra başlar
export function drawSleep(ctx, w, h, m, e, look, dream, ex) {
  if (e < RUYA_T - 0.4) {
    if (hooks.uyku) hooks.uyku(ctx, w, h, m, e, (look && look.robe) || ME.robe, (look && look.trim) || ME.trim, S && S.w.taht && hooks.tahtLook ? hooks.tahtLook() : SEN);
    ctx.fillStyle = `rgba(4,2,6,${clamp01((e - RUYA_T + 1.6) / 1.1)})`; ctx.fillRect(0, 0, w, h);
    return;
  }
  ctx.fillStyle = "#050206"; ctx.fillRect(0, 0, w, h);
  if (hooks.uykuBitti) hooks.uykuBitti();
  if (e < RUYA_T) return;
  // rüya (ya da rüyasız, deliksiz bir uyku)
  const a = ease((e - RUYA_T) / 1.6);
  ctx.save(); ctx.globalAlpha = a;
  drawDream(ctx, w, h, dream, e - RUYA_T, look, ex);
  ctx.restore();
}

// ============================================================ at tımarı: ahırda Kırat durur, kaşağı böğründe ve boynunda gidip gelir
function shadeC(hex, k) { const n = parseInt(hex.slice(1), 16), c = v => Math.round(Math.min(255, v * k)); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; }

export const ACTION_ANIMS = { pencere: windowView, okuma: reading, sahne: life, mektup: writing };   // disari, kosu, binis, hediye, timar, uyku: hareket.js
export const PARCA = { bubble, heart, lampGlow, clamp01, ease, lerp };
export function drawAction(ctx, w, h, m, id, t, look, extra) {
  const f = ACTION_ANIMS[id]; if (!f) return false;
  f(ctx, w, h, m, t, look, extra); return true;
}
