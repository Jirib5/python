// Savaş sahneleri: meydan muharebesi, deniz savaşı ve kale fethi — düz, sıcak renkli, kısa animasyonlar.
import { _t } from "./i18n.js";
import { COUNTRIES, PROV } from "./world.js";
import { soldier, banner, galley, dark } from "./worldmap.js";
import { fmtN } from "./realm.js";

const TAU = Math.PI * 2;
const ez = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

export const BATTLE_LEN = { land: 6.4, naval: 6.6, siege: 4.8 };

function sky(ctx, w, h, top, bot) { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
function hillBand(ctx, w, y, amp, col, seed) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, y + amp);
  for (let x = 0; x <= w; x += w / 24) ctx.lineTo(x, y - Math.abs(Math.sin(x / w * 7 + seed)) * amp - Math.sin(x / w * 17 + seed * 2) * amp * 0.3);
  ctx.lineTo(w, y + amp * 4); ctx.lineTo(0, y + amp * 4); ctx.closePath(); ctx.fill();
}
function puff(ctx, x, y, r, a) { ctx.fillStyle = "rgba(240,236,226," + a + ")"; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.7, y - r * 0.3, r * 0.75, 0, TAU); ctx.arc(x - r * 0.6, y - r * 0.2, r * 0.7, 0, TAU); ctx.fill(); }
function cannon(ctx, x, y, s, dir, recoil) {
  ctx.save(); ctx.translate(x - dir * recoil * s * 0.2, y); ctx.scale(dir, 1);
  ctx.fillStyle = "#4a3420"; ctx.beginPath(); ctx.arc(-s * 0.15, -s * 0.12, s * 0.16, 0, TAU); ctx.fill();
  ctx.fillStyle = "#3a3a3a"; ctx.save(); ctx.rotate(-0.12); ctx.fillRect(-s * 0.3, -s * 0.34, s * 0.8, s * 0.16); ctx.restore();
  ctx.restore();
}
function horse(ctx, x, y, s, col, cult, t, run, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const g = Math.sin(t * 12) * run;
  ctx.strokeStyle = "#4a2e1a"; ctx.lineWidth = s * 0.07; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.35); ctx.lineTo(-s * 0.36 + g * s * 0.12, 0); ctx.moveTo(s * 0.3, -s * 0.35); ctx.lineTo(s * 0.36 - g * s * 0.12, 0); ctx.stroke();
  ctx.fillStyle = "#7a4e2c"; ctx.beginPath(); ctx.ellipse(0, -s * 0.45, s * 0.42, s * 0.16, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(s * 0.32, -s * 0.5); ctx.lineTo(s * 0.55, -s * 0.78); ctx.lineTo(s * 0.66, -s * 0.72); ctx.lineTo(s * 0.44, -s * 0.42); ctx.closePath(); ctx.fill();
  ctx.restore();
  soldier(ctx, x - dir * s * 0.05, y - s * 0.2, s * 0.8, col, cult, t, 0, { ata: true });
}

// Kara muharebesi. b = { A:{o,n0,n1}, B:{o,n0,n1}, win:'A'|'B', p }
function land(ctx, w, h, b, t) {
  sky(ctx, w, h, "#e9c991", "#f3dfb4");
  ctx.fillStyle = "rgba(255,240,200,.8)"; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.2, h * 0.07, 0, TAU); ctx.fill();
  hillBand(ctx, w, h * 0.44, h * 0.05, "#b8a77a", 1); hillBand(ctx, w, h * 0.5, h * 0.04, "#9aa06a", 3);
  ctx.fillStyle = "#a9a96a"; ctx.fillRect(0, h * 0.55, w, h * 0.45);
  ctx.fillStyle = "rgba(120,110,60,.25)"; for (let i = 0; i < 40; i++) ctx.fillRect((i * 97) % w, h * 0.58 + (i * 53) % (h * 0.4), 18, 2);
  const sides = [{ s: b.A, dir: 1, x0: 0.12, win: b.win === "A" }, { s: b.B, dir: -1, x0: 0.88, win: b.win === "B" }];
  const fs = Math.max(14, h * 0.032);
  const advance = ez((t - 0.6) / 2.2), clash = t > 2.8 && t < 4.8, rout = ez((t - 4.6) / 1.4);
  for (const S of sides) {
    const k = COUNTRIES[S.s.o], col = k.col, cult = k.cult, rnd = seeded(S.dir > 0 ? 11 : 23);
    const cnt = Math.max(10, Math.min(42, Math.round(Math.log10(S.s.n0) * 9)));
    const lostFrac = 1 - S.s.n1 / Math.max(1, S.s.n0);
    const size = h * 0.085;
    // toplar önde
    if (cult === "osm" || cult === "eu" || cult === "rus") for (let i = 0; i < 3; i++) {
      const cx = w * (S.x0 + S.dir * 0.08), cy = h * (0.62 + i * 0.1);
      const fire = Math.max(0, Math.sin((t - 0.8 - i * 0.4) * 2.6)) * (t > 0.8 && t < 3.2 ? 1 : 0);
      cannon(ctx, cx, cy, size * 0.9, S.dir, fire);
      if (fire > 0.8) puff(ctx, cx + S.dir * size * 0.6, cy - size * 0.25, size * 0.3 * fire, 0.85);
      const ph = ((t - 0.8 - i * 0.4) * 2.6 / TAU) % 1;
      if (t > 0.8 && t < 3.6) puff(ctx, cx + S.dir * size * (0.8 + ph * 1.2), cy - size * (0.35 + ph * 0.5), size * (0.25 + ph * 0.5), 0.55 * (1 - ph));
    }
    for (let i = 0; i < cnt; i++) {
      const row = i % 4, colI = Math.floor(i / 4);
      let x = w * (S.x0 + S.dir * 0.03) - S.dir * colI * size * 0.42 + S.dir * advance * w * 0.24 + (rnd() - 0.5) * size * 0.2;
      const y = h * 0.6 + row * h * 0.085 + (rnd() - 0.5) * size * 0.15 + (colI % 2) * size * 0.1;
      const dies = rnd() < lostFrac * 0.9 && t > 3.0 + rnd() * 1.6;
      let dir = S.dir, walk = t < 2.8 ? 1 : clash ? 0.5 : 0;
      if (clash) x += Math.sin(t * 13 + i) * size * 0.08;
      if (!S.win && t > 4.6) { dir = -S.dir; x -= S.dir * rout * w * 0.35; walk = 1; }
      if (dies) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(dir * 1.35); ctx.globalAlpha = 0.85; soldier(ctx, 0, 0, size, col, cult, 0, 0); ctx.restore();
        continue;
      }
      ctx.save(); if (dir < 0) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
      const cav = (cult === "tatar" || (cult === "osm" && row === 3) || (cult === "saf" && row >= 2));
      if (cav) horse(ctx, x, y, size * 1.05, col, cult, t + i, walk, 1);
      else soldier(ctx, x, y, size, col, cult, t + i * 0.2, walk);
      ctx.restore();
    }
    // sancak
    const bx = w * (S.x0 + S.dir * 0.02) + S.dir * advance * w * 0.22 - (!S.win && t > 4.6 ? S.dir * rout * w * 0.3 : 0);
    const raise = S.win && t > 4.8 ? Math.sin((t - 4.8) * 6) * h * 0.01 - h * 0.02 : 0;
    banner(ctx, bx, h * 0.6 + raise, h * 0.12, col, t, cult);
  }
  // çarpışma tozu
  if (t > 2.6 && t < 5.4) {
    const a = Math.min(1, (t - 2.6) * 2) * Math.min(1, (5.4 - t) * 2);
    for (let i = 0; i < 14; i++) { const ph = (t * 0.7 + i / 14) % 1; puff(ctx, w * 0.5 + Math.sin(i * 2.1) * w * 0.12, h * 0.72 + Math.cos(i * 1.7) * h * 0.1 - ph * h * 0.12, h * (0.03 + ph * 0.05), 0.45 * a * (1 - ph)); }
    // kılıç parıltıları
    for (let i = 0; i < 6; i++) { const ph = (t * 3 + i * 0.37) % 1; if (ph < 0.25) { ctx.strokeStyle = "rgba(255,255,240,.9)"; ctx.lineWidth = 2; const x = w * 0.5 + Math.sin(i * 3.3 + t) * w * 0.1, y = h * 0.66 + Math.cos(i * 2.2) * h * 0.08; ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.stroke(); } }
  }
  title(ctx, w, h, (PROV[b.p] ? PROV[b.p].name : "") + _t(" Meydan Muharebesi"), fs, t);
}
function naval(ctx, w, h, b, t) {
  sky(ctx, w, h, "#e7cfa0", "#f0dcb4");
  ctx.fillStyle = "rgba(255,240,200,.8)"; ctx.beginPath(); ctx.arc(w * 0.2, h * 0.18, h * 0.06, 0, TAU); ctx.fill();
  hillBand(ctx, w, h * 0.42, h * 0.02, "#b9a985", 5);
  const g = ctx.createLinearGradient(0, h * 0.44, 0, h); g.addColorStop(0, "#7fa8a4"); g.addColorStop(1, "#4f7f82"); ctx.fillStyle = g; ctx.fillRect(0, h * 0.44, w, h * 0.56);
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) { const x = ((i * 137 + t * 30) % (w + 60)) - 30, y = h * 0.5 + (i * 71) % (h * 0.48); ctx.beginPath(); ctx.arc(x, y, 12, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  const sides = [{ s: b.A, dir: 1, x0: 0.1, win: b.win === "A" }, { s: b.B, dir: -1, x0: 0.9, win: b.win === "B" }];
  const approach = ez((t - 0.4) / 2.4);
  for (const S of sides) {
    const k = COUNTRIES[S.s.o], col = k.col, rnd = seeded(S.dir > 0 ? 5 : 9);
    const cnt = Math.max(4, Math.min(14, Math.round(Math.log10(Math.max(2, S.s.n0)) * 5)));
    const lostFrac = 1 - S.s.n1 / Math.max(1, S.s.n0);
    for (let i = 0; i < cnt; i++) {
      const row = i % 3, colI = Math.floor(i / 3);
      const sz = h * (0.1 + row * 0.025);
      let x = w * S.x0 - S.dir * colI * sz * 1.3 + S.dir * approach * w * 0.28 + (rnd() - 0.5) * sz * 0.3;
      const y = h * (0.56 + row * 0.12) + (rnd() - 0.5) * sz * 0.1;
      const doomed = rnd() < lostFrac * 0.95, when = 3.2 + rnd() * 1.6;
      const sink = doomed && t > when ? ez((t - when) / 1.4) : 0;
      if (!S.win && t > 5) x -= S.dir * ez((t - 5) / 1.5) * w * 0.15;
      const fire = doomed && t > when - 0.6;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, y + sz * 0.1); ctx.clip();
      galley(ctx, x, y + sink * sz * 0.9, sz, col, t + i, S.dir, { sink: sink * S.dir, fire, alpha: 1 - sink * 0.5 });
      ctx.restore();
      // top ateşi
      if (t > 2.0 && t < 4.6 && !sink) { const ph = ((t - 2 + i * 0.23) * 1.7) % 1; if (ph < 0.3) puff(ctx, x + S.dir * sz * 0.9, y - sz * 0.1, sz * 0.2 * (1 + ph * 3), 0.8 * (1 - ph / 0.3)); }
    }
  }
  if (t > 2.4 && t < 5.4) for (let i = 0; i < 10; i++) { const ph = (t * 0.5 + i / 10) % 1; puff(ctx, w * 0.5 + Math.sin(i * 2.3) * w * 0.14, h * 0.6 - ph * h * 0.15 + Math.cos(i) * h * 0.06, h * (0.03 + ph * 0.05), 0.4 * (1 - ph)); }
  const where = PROV[b.p] ? PROV[b.p].name : "";
  title(ctx, w, h, (b.league ? _t("İnebahtı: ") : b.armada ? _t("Armada: ") : "") + where + _t(" Deniz Savaşı"), Math.max(14, h * 0.032), t);
}
function siege(ctx, w, h, b, t) {
  sky(ctx, w, h, "#e3c08a", "#f1dcb0");
  hillBand(ctx, w, h * 0.5, h * 0.05, "#a99c6e", 2);
  ctx.fillStyle = "#a3a067"; ctx.fillRect(0, h * 0.6, w, h * 0.4);
  // kale
  const cx = w * 0.62, cy = h * 0.62, s = h * 0.32;
  ctx.fillStyle = "#d8ccb0"; ctx.strokeStyle = "#5a4530"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.rect(cx - s * 0.7, cy - s * 0.45, s * 1.4, s * 0.45); ctx.fill(); ctx.stroke();
  for (const dx of [-0.8, -0.1, 0.6]) { ctx.beginPath(); ctx.rect(cx + dx * s, cy - s * 0.75, s * 0.24, s * 0.75); ctx.fill(); ctx.stroke(); for (let i = 0; i < 3; i++) ctx.fillRect(cx + dx * s + i * s * 0.09, cy - s * 0.82, s * 0.05, s * 0.07); }
  ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(cx, cy, s * 0.12, Math.PI, 0); ctx.lineTo(cx + s * 0.12, cy); ctx.lineTo(cx - s * 0.12, cy); ctx.fill();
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
    if (fire > 0.8) puff(ctx, x + h * 0.06, y - h * 0.02, h * 0.03, 0.8);
    if (t < 3) { const ph = ((t - i * 0.5) * 3 / TAU) % 1; if (ph > 0 && ph < 0.4) puff(ctx, cx - s * 0.6 + i * s * 0.4, cy - s * 0.4 + ph * s * 0.2, h * 0.02 * (1 + ph * 3), 0.7 * (1 - ph / 0.4)); }
  }
  for (let i = 0; i < 12; i++) { const x = w * (0.08 + (i % 6) * 0.05) + (t > 2.8 ? ez((t - 2.8) / 1.6) * w * 0.2 : 0), y = h * (0.78 + Math.floor(i / 6) * 0.08); soldier(ctx, x, y, h * 0.075, k.col, k.cult, t + i, t > 2.8 ? 1 : 0); }
  banner(ctx, w * 0.06 + (t > 2.8 ? ez((t - 2.8) / 1.6) * w * 0.2 : 0), h * 0.78, h * 0.1, k.col, t, k.cult);
  title(ctx, w, h, (PROV[b.p] ? PROV[b.p].name : "") + (b.lost ? _t(" düştü") : " fethedildi"), Math.max(14, h * 0.032), t);
}
function title(ctx, w, h, text, fs, t) {
  const a = Math.min(1, t * 2);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center";
  ctx.fillStyle = "rgba(30,10,8,.55)"; ctx.fillRect(0, h * 0.06, w, fs * 2.2);
  ctx.font = "600 " + fs * 1.2 + _t("px Georgia, serif"); ctx.fillStyle = "#f4e2b0"; ctx.fillText(text, w / 2, h * 0.06 + fs * 1.5);
  ctx.restore();
}
export function drawBattle(ctx, w, h, b, t) {
  if (b.kind === "naval") naval(ctx, w, h, b, t);
  else if (b.kind === "siege") siege(ctx, w, h, b, t);
  else land(ctx, w, h, b, t);
  // sonuç
  const L = BATTLE_LEN[b.kind] || 6;
  if (t > L - 1 && b.kind !== "siege") {
    const a = Math.min(1, (t - (L - 1)) * 1.5);
    const fs = Math.max(14, h * 0.03), cw = Math.min(w * 0.9, fs * 26), ch = fs * 7.4, x = (w - cw) / 2, y = h * 0.2;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = "rgba(26,6,10,.86)"; ctx.strokeStyle = "#d9b26a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, cw, ch, 14) : ctx.rect(x, y, cw, ch); ctx.fill(); ctx.stroke();
    const W = b.win === "A" ? b.A : b.B;
    ctx.textAlign = "center"; ctx.fillStyle = "#e8c27a"; ctx.font = "600 " + fs * 1.5 + _t("px Georgia, serif");
    ctx.fillText(COUNTRIES[W.o].short + _t(" kazandı"), w / 2, y + fs * 1.9);
    ctx.font = fs + _t("px Georgia, serif"); ctx.fillStyle = "#f4e7cc";
    const unit = b.kind === "naval" ? " gemi" : " asker";
    const line = s => COUNTRIES[s.o].short + ": " + fmtN(s.n0) + unit + _t(" → kayıp ") + fmtN(s.n0 - s.n1);
    ctx.fillText(line(b.A), w / 2, y + fs * 3.6); ctx.fillText(line(b.B), w / 2, y + fs * 5.0);
    ctx.fillStyle = "#b09c7c"; ctx.font = "italic " + fs * 0.85 + _t("px Georgia, serif"); ctx.fillText(_t("Devam etmek için dokun"), w / 2, y + fs * 6.6);
    ctx.restore();
  }
}
export { dark };
