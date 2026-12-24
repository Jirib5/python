// Savaş sahneleri: meydan muharebesi, deniz savaşı ve kale fethi — düz, sıcak renkli, kısa animasyonlar.
import { atBasi, kosanBacak, yele } from "./atciz.js";
import { smoothPath } from "./flat.js";
import { _t } from "./i18n.js";
import { bas, devlet } from "./ek.js";
import { COUNTRIES, PROV } from "./world.js";
import { soldier, banner, galley, dark } from "./worldmap.js";
import { fmtN } from "./realm.js";
import { azHareket, has, k01, cik, yay } from "./canli.js";

const TAU = Math.PI * 2;
const ez = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

export const BATTLE_LEN = { land: 6.4, naval: 6.6, siege: 4.8 };

function sky(ctx, w, h, top, bot) { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
function hillBand(ctx, w, y, amp, col, seed) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, y + amp);
  for (let i = 0, x = 0; i <= 24; x = ++i * w / 24) ctx.lineTo(x, y - Math.abs(Math.sin(x / w * 7 + seed)) * amp - Math.sin(x / w * 17 + seed * 2) * amp * 0.3);
  ctx.lineTo(w, y + amp * 4); ctx.lineTo(0, y + amp * 4); ctx.closePath(); ctx.fill();
}
function puff(ctx, x, y, r, a) { ctx.fillStyle = "rgba(240,236,226," + a + ")"; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.7, y - r * 0.3, r * 0.75, 0, TAU); ctx.arc(x - r * 0.6, y - r * 0.2, r * 0.7, 0, TAU); ctx.fill(); }
export function cannon(ctx, x, y, s, dir, recoil) {
  ctx.save(); ctx.translate(x - dir * recoil * s * 0.2, y); ctx.scale(dir, 1);
  ctx.strokeStyle = "#4a3420"; ctx.lineWidth = s * 0.09; ctx.beginPath(); ctx.moveTo(-s * 0.02, -s * 0.24); ctx.lineTo(-s * 0.62, -s * 0.02); ctx.stroke();   // kundak
  ctx.fillStyle = "#3a3a3a"; ctx.save(); ctx.rotate(-0.12); ctx.fillRect(-s * 0.3, -s * 0.36, s * 0.86, s * 0.17); ctx.fillStyle = "#55555a"; ctx.fillRect(s * 0.48, -s * 0.38, s * 0.08, s * 0.21); ctx.fillRect(-s * 0.32, -s * 0.38, s * 0.08, s * 0.21); ctx.restore();
  ctx.strokeStyle = "#5e4226"; ctx.lineWidth = s * 0.055; ctx.beginPath(); ctx.arc(-s * 0.02, -s * 0.2, s * 0.2, 0, TAU); ctx.stroke(); ctx.lineWidth = s * 0.03; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + recoil * 0.8; ctx.moveTo(-s * 0.02 - Math.cos(a) * s * 0.19, -s * 0.2 - Math.sin(a) * s * 0.19); ctx.lineTo(-s * 0.02 + Math.cos(a) * s * 0.19, -s * 0.2 + Math.sin(a) * s * 0.19); } ctx.stroke();
  ctx.restore();
}
// Muharebe atı: koşan atın (anim.js) gövde silüeti ve bacakları, sade boyayla (meydanda onlarcası birden koşar)
const AT_GOVDE = [[0.52, -0.34], [0.47, -0.2], [0.34, -0.13], [0.12, -0.1], [-0.08, -0.115], [-0.26, -0.165], [-0.42, -0.16], [-0.54, -0.27], [-0.54, -0.4], [-0.42, -0.49], [-0.26, -0.495], [-0.08, -0.455], [0.08, -0.46], [0.2, -0.505], [0.32, -0.59], [0.45, -0.7], [0.57, -0.8], [0.655, -0.855], [0.7, -0.85], [0.745, -0.79], [0.74, -0.72], [0.69, -0.66], [0.625, -0.6], [0.575, -0.51], [0.545, -0.42]];
export function horse(ctx, x, y, s, col, cult, t, run, dir) {
  const q = s * 0.86, ph = t * 11, zip = Math.abs(Math.sin(ph + 0.7)) * run * s * 0.07, coat = "#7a4e2c", koyu = "#5f3b20", mane = "#2a180d", kenar = "#46290f", tir = "#1e140c";   // dörtnalda gövde ve binici birlikte yükselir
  const bacak = (bx, by, f, arka, r) => kosanBacak(ctx, q, bx, by, run > 0.3 ? ph + f : Math.PI + (arka ? -0.12 : 0.1), arka, r, kenar, tir);
  ctx.save(); ctx.translate(x, y - q * 0.21 - zip * 0.5); ctx.scale(dir, 1); ctx.lineCap = ctx.lineJoin = "round";
  bacak(-0.4, -0.25, 0, true, koyu); bacak(0.33, -0.2, Math.PI, false, koyu);
  const d = Math.sin(t * (run ? 9 : 1.6)) * 0.03, K = run ? [[-0.5, -0.45], [-0.62, -0.5 + d], [-0.8, -0.42 + d], [-0.96, -0.24 + d, 1], [-0.72, -0.26 + d], [-0.54, -0.33]] : [[-0.5, -0.45], [-0.6, -0.42], [-0.66 + d * 0.5, -0.2], [-0.64 + d, 0.06, 1], [-0.57 + d * 0.5, -0.1], [-0.52, -0.32]];
  ctx.fillStyle = mane; smoothPath(ctx, K, q); ctx.fill();   // kuyruk
  ctx.fillStyle = coat; smoothPath(ctx, AT_GOVDE, q); ctx.fill(); if (q > 40) { ctx.strokeStyle = kenar; ctx.lineWidth = Math.max(0.8, q * 0.006); ctx.stroke(); }
  bacak(-0.38, -0.26, 0.6, true, coat); bacak(0.38, -0.2, Math.PI + 0.6, false, coat);
  yele(ctx, q, [[0.655, -0.862], [0.56, -0.803], [0.45, -0.712], [0.34, -0.612], [0.23, -0.528]], mane, t, run ? 1 : 0, 0.15);
  atBasi(ctx, q * 0.665, -q * 0.848, q * 0.365, 0.66, { coat, mane, line: kenar, geri: run * 0.5, ruz: run ? 1 : 0, t, lw: Math.max(0.7, q * 0.007) });
  ctx.restore();
  soldier(ctx, x - dir * s * 0.05, y - s * 0.2 - zip * 0.5, s * 0.8, col, cult, t, 0, { ata: true });
}

// ---------- canlandırma parçaları (1.17)
// Top patladıkça ve saflar çarpıştıkça kamera sarsılır (hareketi azalt açıksa sarsılmaz)
function sars(ctx, h, t, guc) { if (guc > 0 && !azHareket()) ctx.translate(Math.sin(t * 47) * h * 0.004 * guc, Math.sin(t * 61 + 1) * h * 0.005 * guc); }
// Ok yağmuru: yay çizerek uçar, yere saplanan bir süre titrer
function oklar(ctx, w, h, x0, x1, t, t0, n, seed) {
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const d = 0.85 + has(i + seed) * 0.3, u = (t - t0 - has(i * 3 + seed) * 1.1) / d; if (u < 0 || u > 2.2) continue;
    const ax = w * (x0 + (has(i * 5 + seed) - 0.5) * 0.12), bx = w * (x1 + (has(i * 7 + seed) - 0.5) * 0.2), ay = h * (0.56 + has(i * 11 + seed) * 0.2), by = h * (0.64 + has(i * 13 + seed) * 0.28), k = Math.min(1, u);
    const P = q => [ax + (bx - ax) * q, ay + (by - ay) * q - Math.sin(q * Math.PI) * h * (0.3 + has(i + seed * 2) * 0.12)], [x, y] = P(k), [px, py] = P(k - 0.03), tit = u > 1 ? Math.sin(u * 60) * 0.12 * Math.max(0, 1.4 - u) : 0;
    const a = Math.atan2(y - py, x - px) + tit, L = h * 0.034;
    ctx.globalAlpha = u > 1.6 ? Math.max(0, (2.2 - u) / 0.6) : 1; ctx.strokeStyle = "#3a2614"; ctx.lineWidth = Math.max(1, h * 0.003);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); ctx.stroke();
    ctx.strokeStyle = "#f0e6d0"; ctx.lineWidth = Math.max(1.4, h * 0.005); ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * L * 0.8, y - Math.sin(a) * L * 0.8); ctx.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
// Top ağzında parlayan alev
function alev(ctx, x, y, r, dir, k) { if (k <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2); g.addColorStop(0, `rgba(255,240,180,${0.9 * k})`); g.addColorStop(0.4, `rgba(255,150,50,${0.55 * k})`); g.addColorStop(1, "rgba(255,120,30,0)"); ctx.fillStyle = g; ctx.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4); ctx.fillStyle = `rgba(255,230,150,${k})`; ctx.beginPath(); ctx.moveTo(x, y - r * 0.25); ctx.lineTo(x + dir * r * 1.7, y); ctx.lineTo(x, y + r * 0.25); ctx.fill(); }
// Bir şey çarptığında fışkıran parçalar (toprak, taş, su)
function sacil(ctx, x, y, s, k, col, n, seed) { if (k <= 0 || k >= 1) return; ctx.fillStyle = col; for (let i = 0; i < n; i++) { const a = -Math.PI * (0.15 + 0.7 * has(i + seed)), v = 0.6 + has(i * 3 + seed) * 0.8, px = x + Math.cos(a) * s * v * k * 1.6, py = y + Math.sin(a) * s * v * k * 2.2 + s * 2.6 * k * k; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(px, py, s * (0.05 + has(i * 5 + seed) * 0.09), 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; }

// Kara muharebesi. b = { A:{o,n0,n1}, B:{o,n0,n1}, win:'A'|'B', p }
function land(ctx, w, h, b, t) {
  sky(ctx, w, h, "#e9c991", "#f3dfb4");
  ctx.fillStyle = "rgba(255,240,200,.8)"; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.2, h * 0.07, 0, TAU); ctx.fill();
  hillBand(ctx, w, h * 0.44, h * 0.05, "#b8a77a", 1); hillBand(ctx, w, h * 0.5, h * 0.04, "#9aa06a", 3);
  ctx.fillStyle = "#a9a96a"; ctx.fillRect(0, h * 0.55, w, h * 0.45);
  ctx.fillStyle = "rgba(120,110,60,.25)"; for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % w, h * 0.58 + (i * 53) % (h * 0.4), 18, 2);
  const sides = [{ s: b.A, dir: 1, x0: 0.12, win: b.win === "A" }, { s: b.B, dir: -1, x0: 0.88, win: b.win === "B" }];
  const fs = Math.max(14, h * 0.032);
  sars(ctx, h, t, t > 0.8 && t < 3.4 ? 0.5 + 0.5 * Math.sin(t * 2.6) : t > 3.4 && t < 4.8 ? 0.8 : 0);
  const advance = ez((t - 0.6) / 2.2), clash = t > 2.8 && t < 4.8, rout = ez((t - 4.6) / 1.4);
  for (const S of sides) {
    const k = COUNTRIES[S.s.o], col = k.col, cult = k.cult, rnd = seeded(S.dir > 0 ? 11 : 23);
    const cnt = Math.max(10, Math.min(42, Math.round(Math.log10(S.s.n0) * 9)));
    const lostFrac = 1 - S.s.n1 / Math.max(1, S.s.n0);
    const size = h * 0.105;
    // toplar önde
    if (cult === "osm" || cult === "eu" || cult === "rus") for (let i = 0; i < 3; i++) {
      const cx = w * (S.x0 + S.dir * 0.08), cy = h * (0.62 + i * 0.1);
      const fire = Math.max(0, Math.sin((t - 0.8 - i * 0.4) * 2.6)) * (t > 0.8 && t < 3.2 ? 1 : 0);
      cannon(ctx, cx, cy, size * 0.9, S.dir, fire); alev(ctx, cx + S.dir * size * 0.5, cy - size * 0.3, size * 0.32, S.dir, k01((fire - 0.86) * 7));
      if (fire > 0.8) puff(ctx, cx + S.dir * size * 0.6, cy - size * 0.25, size * 0.3 * fire, 0.85);
      const ph = ((t - 0.8 - i * 0.4) * 2.6 / TAU) % 1;
      if (t > 0.8 && t < 3.6) puff(ctx, cx + S.dir * size * (0.8 + ph * 1.2), cy - size * (0.35 + ph * 0.5), size * (0.25 + ph * 0.5), 0.55 * (1 - ph));
    }
    for (let i = 0; i < cnt; i++) {
      const row = i % 4, colI = Math.floor(i / 4);
      let x = w * (S.x0 + S.dir * 0.03) - S.dir * colI * size * 0.46 + S.dir * advance * w * 0.345 + (rnd() - 0.5) * size * 0.2;
      const y = h * 0.6 + row * h * 0.085 + (rnd() - 0.5) * size * 0.15 + (colI % 2) * size * 0.1;
      const pay = rnd() < lostFrac * 0.9, dt = pay ? 3.0 + rnd() * 1.6 : 99, dies = t > dt;
      let dir = S.dir, walk = t < 2.8 ? 1 : clash ? 0.5 : 0;
      // çarpışma: herkes kendi zamanında hamle eder, geri çekilir
      let egim = walk === 1 ? 0.09 : 0; if (clash) { const hm = (t * 1.5 + has(i + S.dir * 9)) % 1, u = hm < 0.2 ? ez(hm / 0.2) : 1 - ez((hm - 0.2) / 0.5); x += S.dir * u * size * 0.3; egim = u * 0.32; }
      const sevinc = S.win && t > 4.9 ? Math.abs(Math.sin(t * 6 + i * 1.3)) * size * 0.16 : 0;
      if (!S.win && t > 4.6) { dir = -S.dir; x -= S.dir * rout * w * 0.35; walk = 1; }
      if (dies) {
        ctx.save(); ctx.translate(x, y); { const dk = k01((t - dt) / 0.45); ctx.rotate(S.dir * -1.42 * dk * dk); ctx.translate(0, -Math.sin(dk * Math.PI) * size * 0.12); ctx.globalAlpha = 1 - 0.2 * dk; } soldier(ctx, 0, 0, size, col, cult, 0, 0); ctx.restore();
        continue;
      }
      ctx.save(); if (dir < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      if (egim || sevinc) { ctx.translate(x, y - sevinc); ctx.rotate(egim); ctx.translate(-x, -y); }
      const cav = (cult === "tatar" || (cult === "osm" && row === 3) || (cult === "saf" && row >= 2));
      if (cav) horse(ctx, x, y, size * 1.05, col, cult, t + i, walk, 1);
      else soldier(ctx, x, y, size, col, cult, t + i * 0.2, walk);
      ctx.restore();
    }
    // sancak
    const bx = w * (S.x0 + S.dir * 0.02) + S.dir * advance * w * 0.29 - (!S.win && t > 4.6 ? S.dir * rout * w * 0.3 : 0);
    const raise = S.win && t > 4.8 ? Math.sin((t - 4.8) * 6) * h * 0.01 - h * 0.02 : 0;
    banner(ctx, bx, h * 0.6 + raise, h * 0.12, col, t, cult);
  }
  // ilerleyen safların ayağından kalkan toz
  if (t > 0.6 && t < 3.2) for (const S of sides) for (let i = 0; i < 9; i++) { const q = (t * 1.4 + i / 9) % 1; puff(ctx, w * (S.x0 + S.dir * (0.02 + advance * 0.32)) - S.dir * (has(i) * w * 0.12 + q * w * 0.03), h * (0.63 + has(i * 3) * 0.28) - q * h * 0.03, h * (0.008 + q * 0.018), 0.3 * (1 - q)); }
  oklar(ctx, w, h, 0.2, 0.72, t, 0.9, 26, 3); oklar(ctx, w, h, 0.8, 0.28, t, 1.1, 26, 8);
  // gülleler toprağı fışkırtır
  for (let i = 0; i < 5; i++) sacil(ctx, w * (0.32 + has(i + 4) * 0.36), h * (0.68 + has(i + 9) * 0.22), h * 0.06, (t - 1.2 - i * 0.42) / 0.7, "#7a6638", 14, i * 17);
  // çarpışma tozu
  if (t > 2.6 && t < 5.4) {
    const a = Math.min(1, (t - 2.6) * 2) * Math.min(1, (5.4 - t) * 2);
    for (let i = 0; i < 14; i++) { const ph = (t * 0.7 + i / 14) % 1; puff(ctx, w * 0.5 + Math.sin(i * 2.1) * w * 0.12, h * 0.72 + Math.cos(i * 1.7) * h * 0.1 - ph * h * 0.12, h * (0.03 + ph * 0.05), 0.45 * a * (1 - ph)); }
    // kılıç parıltıları
    for (let i = 0; i < 6; i++) { const ph = (t * 3 + i * 0.37) % 1; if (ph < 0.25) { ctx.strokeStyle = "rgba(255,255,240,.9)"; ctx.lineWidth = 2; const x = w * 0.5 + Math.sin(i * 3.3 + t) * w * 0.1, y = h * 0.66 + Math.cos(i * 2.2) * h * 0.08; ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.stroke(); } }
  }
  title(ctx, w, h, _t`${PROV[b.p] ? PROV[b.p].name : ""} Meydan Muharebesi`, fs, t);
}
function naval(ctx, w, h, b, t) {
  sky(ctx, w, h, "#e7cfa0", "#f0dcb4");
  sars(ctx, h, t, t > 2.2 && t < 4.6 ? 0.7 : 0);
  ctx.fillStyle = "rgba(255,240,200,.8)"; ctx.beginPath(); ctx.arc(w * 0.2, h * 0.18, h * 0.06, 0, TAU); ctx.fill();
  hillBand(ctx, w, h * 0.42, h * 0.02, "#b9a985", 5);
  const g = ctx.createLinearGradient(0, h * 0.44, 0, h); g.addColorStop(0, "#7fa8a4"); g.addColorStop(1, "#4f7f82"); ctx.fillStyle = g; ctx.fillRect(0, h * 0.44, w, h * 0.56);
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const x = ((i * 137 + t * 30) % (w + 60)) - 30, y = h * 0.5 + (i * 71) % (h * 0.48); ctx.beginPath(); ctx.arc(x, y + Math.sin(t * 1.6 + i) * 3, 12, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  const sides = [{ s: b.A, dir: 1, x0: 0.1, win: b.win === "A" }, { s: b.B, dir: -1, x0: 0.9, win: b.win === "B" }];
  const approach = ez((t - 0.4) / 2.4);
  for (const S of sides) {
    const k = COUNTRIES[S.s.o], col = k.col, rnd = seeded(S.dir > 0 ? 5 : 9);
    const cnt = Math.max(4, Math.min(14, Math.round(Math.log10(Math.max(2, S.s.n0)) * 5)));
    const lostFrac = 1 - S.s.n1 / Math.max(1, S.s.n0);
    for (let i = 0; i < cnt; i++) {
      const row = i % 3, colI = Math.floor(i / 3);
      const sz = h * (0.1 + row * 0.025);
      let x = w * S.x0 - S.dir * colI * sz * 1.3 + S.dir * approach * w * 0.33 + (rnd() - 0.5) * sz * 0.3;
      const y = h * (0.56 + row * 0.12) + (rnd() - 0.5) * sz * 0.1;
      const doomed = rnd() < lostFrac * 0.95, when = 3.2 + rnd() * 1.6;
      const sink = doomed && t > when ? ez((t - when) / 1.4) : 0;
      if (!S.win && t > 5) x -= S.dir * ez((t - 5) / 1.5) * w * 0.15;
      const fire = doomed && t > when - 0.6;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, y + sz * 0.1); ctx.clip();
      galley(ctx, x, y + sink * sz * 0.9, sz, col, t + i, S.dir, { sink: sink * S.dir, fire, alpha: 1 - sink * 0.5, tempo: t < 2.8 ? 1.5 : 0.9 });
      ctx.restore();
      // top ateşi
      if (t > 2.0 && t < 4.6 && !sink) { const ph = ((t - 2 + i * 0.23) * 1.7) % 1; if (ph < 0.3) puff(ctx, x + S.dir * sz * 0.9, y - sz * 0.1, sz * 0.2 * (1 + ph * 3), 0.8 * (1 - ph / 0.3)); }
    }
  }
  // denize düşen gülleler: su sütunu ve halka
  for (let i = 0; i < 9; i++) { const k = (t - 2.1 - i * 0.3) / 0.9; if (k <= 0 || k >= 1) continue; const x = w * (0.26 + has(i + 2) * 0.48), y = h * (0.58 + has(i + 6) * 0.3), H = h * 0.12 * Math.sin(k * Math.PI); ctx.fillStyle = `rgba(240,250,250,${0.75 * (1 - k)})`; ctx.beginPath(); ctx.moveTo(x - h * 0.014, y); ctx.quadraticCurveTo(x - h * 0.006, y - H, x, y - H); ctx.quadraticCurveTo(x + h * 0.006, y - H, x + h * 0.014, y); ctx.fill(); sacil(ctx, x, y - H * 0.6, h * 0.03, k, "rgba(240,250,250,.9)", 8, i * 7); ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, h * 0.06 * k, h * 0.018 * k, 0, 0, TAU); ctx.stroke(); }
  if (t > 2.4 && t < 5.4) for (let i = 0; i < 10; i++) { const ph = (t * 0.5 + i / 10) % 1; puff(ctx, w * 0.5 + Math.sin(i * 2.3) * w * 0.14, h * 0.6 - ph * h * 0.15 + Math.cos(i) * h * 0.06, h * (0.03 + ph * 0.05), 0.4 * (1 - ph)); }
  const where = PROV[b.p] ? PROV[b.p].name : "";
  title(ctx, w, h, (b.league ? _t("İnebahtı: ") : b.armada ? _t("Armada: ") : "") + _t`${where} Deniz Savaşı`, Math.max(14, h * 0.032), t);
}
function siege(ctx, w, h, b, t) {
  sky(ctx, w, h, "#e3c08a", "#f1dcb0");
  sars(ctx, h, t, t > 0.3 && t < 2.8 ? Math.max(0, Math.sin(t * 3)) : 0);
  hillBand(ctx, w, h * 0.5, h * 0.05, "#a99c6e", 2);
  ctx.fillStyle = "#a3a067"; ctx.fillRect(0, h * 0.6, w, h * 0.4);
  // kale
  const cx = w * 0.62, cy = h * 0.62, s = h * 0.32;
  ctx.fillStyle = "#d8ccb0"; ctx.strokeStyle = "#5a4530"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.rect(cx - s * 0.7, cy - s * 0.45, s * 1.4, s * 0.45); ctx.fill(); ctx.stroke();
  for (const dx of [-0.8, -0.1, 0.6]) { ctx.beginPath(); ctx.rect(cx + dx * s, cy - s * 0.75, s * 0.24, s * 0.75); ctx.fill(); ctx.stroke(); for (let i = 0; i < 3; i++) ctx.fillRect(cx + dx * s + i * s * 0.09, cy - s * 0.82, s * 0.05, s * 0.07); }
  ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(cx, cy, s * 0.12, Math.PI, 0); ctx.lineTo(cx + s * 0.12, cy); ctx.lineTo(cx - s * 0.12, cy); ctx.fill();
  // surda açılan gedik: toplar dövdükçe büyür, taşlar yuvarlanır
  { const q = ez((t - 0.7) / 2.1), gx = cx - s * 0.4; ctx.fillStyle = "#6a5a44"; ctx.beginPath(); ctx.moveTo(gx - s * 0.14 * q, cy - s * 0.45); ctx.lineTo(gx - s * 0.1 * q, cy - s * (0.45 - 0.24 * q)); ctx.lineTo(gx - s * 0.07 * q, cy - s * (0.45 - 0.41 * q)); ctx.lineTo(gx + s * 0.08 * q, cy - s * (0.45 - 0.42 * q)); ctx.lineTo(gx + s * 0.1 * q, cy - s * (0.45 - 0.2 * q)); ctx.lineTo(gx + s * 0.15 * q, cy - s * 0.45); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c8bb9c"; for (let i = 0; i < 16; i++) { const k = k01((t - 0.7 - i * 0.13) / 0.6); if (k <= 0) continue; const px = gx + (has(i) - 0.6) * s * 0.5 * k, py = cy - s * 0.42 * (1 - k * k) + has(i + 5) * s * 0.05; ctx.save(); ctx.translate(px, py); ctx.rotate(k * 5 * (has(i + 2) - 0.5)); const r = s * (0.025 + has(i + 9) * 0.035); ctx.fillRect(-r, -r, r * 2, r * 1.5); ctx.strokeRect(-r, -r, r * 2, r * 1.5); ctx.restore(); }
    for (let i = 0; i < 4; i++) sacil(ctx, gx + (has(i) - 0.5) * s * 0.3, cy - s * 0.3, s * 0.14, (t - 0.7 - i * 0.55) / 0.6, "#d8ccb0", 12, i * 13); }
  oklar(ctx, w, h, 0.62, 0.22, t, 0.5, 16, 5);
  // bayrak değişir
  const swap = t > 3.0;
  const fc = COUNTRIES[swap ? b.to : b.from] || COUNTRIES.reb;
  const drop = swap ? Math.max(0, 1 - (t - 3.0) * 2) : t > 2.4 ? Math.min(1, (t - 2.4) * 2) : 0;
  banner(ctx, cx + 0.02 * s, cy - s * 0.75 - (1 - (swap ? drop : drop)) * 0 + (swap ? drop : drop) * s * 0.4, s * 0.3, fc.col, t, fc.cult);
  // kuşatanlar ve toplar
  const k = COUNTRIES[b.to];
  for (let i = 0; i < 3; i++) {
    const x = w * (0.12 + i * 0.06), y = h * (0.7 + i * 0.06), fire = Math.max(0, Math.sin((t - i * 0.5) * 3)) * (t < 2.8 ? 1 : 0);
    cannon(ctx, x, y, h * 0.08, 1, fire);
    alev(ctx, x + h * 0.05, y - h * 0.026, h * 0.026, 1, k01((fire - 0.86) * 7)); if (fire > 0.8) puff(ctx, x + h * 0.06, y - h * 0.02, h * 0.03, 0.8);
    if (t < 3) { const ph = ((t - i * 0.5) * 3 / TAU) % 1; if (ph > 0 && ph < 0.4) puff(ctx, cx - s * 0.6 + i * s * 0.4, cy - s * 0.4 + ph * s * 0.2, h * 0.02 * (1 + ph * 3), 0.7 * (1 - ph / 0.4)); }
  }
  const kos = t > 2.6 ? ez((t - 2.6 - 0) / 1.9) : 0;   // gedik açılınca hücum: öndekiler sura tırmanır, arkadakiler yetişir
  for (let i = 0; i < 24; i++) { const c = i % 8, sr = Math.floor(i / 8), kk = t > 2.6 ? ez((t - 2.6 - (7 - c) * 0.07) / 1.7) : 0, x = w * (0.05 + c * 0.042 + sr * 0.012) + kk * (cx - s * 0.45 - w * 0.3), y = h * (0.75 + sr * 0.07) - kk * h * (0.09 + sr * 0.05); soldier(ctx, x, y, h * 0.095, k.col, k.cult, t + i, t > 2.8 ? 1 : 0); }
  banner(ctx, w * 0.06 + kos * w * 0.34, h * (0.8 - kos * 0.1), h * 0.12, k.col, t, k.cult);
  title(ctx, w, h, (PROV[b.p] ? PROV[b.p].name : "") + (t < 3.1 ? _t(" kuşatması") : b.lost ? _t(" düştü") : _t(" fethedildi")), Math.max(14, h * 0.032), t);
}
function title(ctx, w, h, text, fs, t) {
  const a = cik(t * 1.6);
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, -(1 - a) * h * 0.05); ctx.textAlign = "center";
  ctx.fillStyle = "rgba(30,10,8,.55)"; ctx.fillRect(0, h * 0.06, w, fs * 2.2);
  ctx.font = "600 " + fs * 1.2 + _t("px Cormorant Garamond, Georgia, serif"); ctx.fillStyle = "#f4e2b0"; ctx.fillText(text, w / 2, h * 0.06 + fs * 1.5);
  ctx.restore();
}
export function drawBattle(ctx, w, h, b, t) {
  // dik ekran: sahne ortada geniş bir şerittir, üstü ve altı karanlıkta kalır
  if (h > w * 1.25) {
    const H = w * 1.1, y = Math.round((h - H) * 0.42); ctx.fillStyle = "#14060a"; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(0, y, w, H); ctx.clip(); ctx.translate(0, y); drawBattle(ctx, w, H, b, t); ctx.restore();
    ctx.fillStyle = "#c9a24a"; ctx.fillRect(0, y - 2, w, 2); ctx.fillRect(0, y + H, w, 2); return;
  }
  ctx.save();   // sarsıntı yalnız sahneye işler, sonuç kartına değil
  if (b.kind === "naval") naval(ctx, w, h, b, t);
  else if (b.kind === "siege") siege(ctx, w, h, b, t);
  else land(ctx, w, h, b, t);
  ctx.restore();
  // sonuç
  const L = BATTLE_LEN[b.kind] || 6;
  if (t > L - 1 && b.kind !== "siege") {
    const a = Math.min(1, (t - (L - 1)) * 1.5);
    const fs = Math.max(14, h * 0.03), cw = Math.min(w * 0.9, fs * 26), ch = fs * 7.4, x = (w - cw) / 2, y = h * 0.2;
    const ks = azHareket() ? 1 : 0.92 + 0.08 * yay((t - (L - 1)) * 1.8);
    ctx.save(); ctx.globalAlpha = a; ctx.translate(w / 2, y + ch / 2); ctx.scale(ks, ks); ctx.translate(-w / 2, -y - ch / 2);
    ctx.fillStyle = "rgba(26,6,10,.86)"; ctx.strokeStyle = "#d9b26a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, cw, ch, 14) : ctx.rect(x, y, cw, ch); ctx.fill(); ctx.stroke();
    const W = b.win === "A" ? b.A : b.B;
    ctx.textAlign = "center"; ctx.fillStyle = "#e8c27a"; ctx.font = "600 " + fs * 1.5 + _t("px Cormorant Garamond, Georgia, serif");
    ctx.fillText(_t`${bas(devlet(COUNTRIES[W.o].short))} kazandı`, w / 2, y + fs * 1.9);
    ctx.font = fs + _t("px Cormorant Garamond, Georgia, serif"); ctx.fillStyle = "#f4e7cc";
    const unit = b.kind === "naval" ? _t(" gemi") : _t(" asker");
    const line = s => COUNTRIES[s.o].short + ": " + fmtN(s.n0) + unit + _t(" → kayıp ") + fmtN(s.n0 - s.n1);
    ctx.fillText(line(b.A), w / 2, y + fs * 3.6); ctx.fillText(line(b.B), w / 2, y + fs * 5.0);
    ctx.fillStyle = "#b09c7c"; ctx.font = "italic " + fs * 0.85 + _t("px Cormorant Garamond, Georgia, serif"); ctx.fillText(_t("Devam etmek için dokun"), w / 2, y + fs * 6.6);
    ctx.restore();
  }
}
export { dark };
