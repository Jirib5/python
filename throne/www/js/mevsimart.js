// Şehzade tarafında mevsim ve hava: ağaçlar sararır, kışın dökülür, baharda çiçek açar;
// yağmur, kar, rüzgâr, uçuşan yaprak ve çiçek yaprakları dış mekânların üstüne çizilir.
import { hooks, dayIndex } from "./state.js";
import { weatherOf } from "./calendar.js";
import { dateFor } from "./util.js";
import { SEAS } from "./flat.js";
import { SUN_T } from "./art.js";

const VW = 1200, VH = 800, TAU = Math.PI * 2;
const rnd = i => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);

// ayın gününe göre yumuşak geçiş: eylül başı yeşil, kasım sonu tam sarı; aralık–şubat yapraksız
export function seasonFor(di) {
  const d = dateFor(di), mo = d.mo, k = Math.min(1, (d.d || 15) / 30), w = weatherOf(di);
  const fall = mo === 9 ? 0.15 + 0.3 * k : mo === 10 ? 0.5 + 0.35 * k : mo === 11 ? 0.9 : 0;
  const bloom = mo === 3 ? 0.5 + 0.5 * k : mo === 4 ? 1 - 0.6 * k : 0;
  const bare = mo === 12 || mo <= 2;
  let snowy = w.id === "kar";   // kar yağdıysa iki gün yerde kalır
  if (!snowy && bare) for (let i = 1; i <= 2; i++) if (weatherOf(di - i).id === "kar") snowy = true;
  const over = w.id === "yagmur" ? 0.75 : w.id === "kar" ? 0.65 : w.id === "ruzgar" ? 0.15 : 0;
  return { fall, bloom, bare, snowy, over, wx: w.id };
}
let last = -1;
// oyun yüklenmeden (başlık ekranı) S yoktur: o zaman mevsim değişmez
hooks.flatSeason = () => { let di; try { di = dayIndex(); } catch { return; } if (!Number.isFinite(di) || di === last) return; last = di; Object.assign(SEAS, seasonFor(di)); };

// Kütahya'da güneş: haziranda ~05:40 doğar, 20:30 batar; aralıkta ~08:00 doğar, 17:30 batar.
export function sunFor(di) {
  const d = dateFor(di), doy = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][d.mo - 1] + (d.d || 1);
  const c = Math.cos(2 * Math.PI * (doy - 172) / 365);
  return { rise: Math.round(412 - 70 * c), set: Math.round(1140 + 90 * c) };
}
let lastSun = -1;
const sunTick = () => { let di; try { di = dayIndex(); } catch { return; } if (!Number.isFinite(di) || di === lastSun) return; lastSun = di; Object.assign(SUN_T, sunFor(di)); };
setInterval(sunTick, 1000);
const _fs = hooks.flatSeason; hooks.flatSeason = () => { sunTick(); _fs(); };

function leaf(ctx, x, y, s, a, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(0, 0, s, s * 0.5, 0, 0, TAU); ctx.fill(); ctx.restore();
}
hooks.flatWeather = (ctx, c, id) => {
  const { t } = c, wx = SEAS.wx;
  if (wx === "yagmur") {
    ctx.fillStyle = "rgba(40,52,66,.14)"; ctx.fillRect(0, 0, VW, VH);
    ctx.strokeStyle = "rgba(205,220,235,.55)"; ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath();
    for (let i = 0; i < 140; i++) {
      const sp = 700 + rnd(i) * 300, y = wrap(rnd(i + 7) * VH + t * sp, -40, VH + 20), x = wrap(rnd(i + 3) * VW - t * sp * 0.12, -20, VW + 20);
      ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 26);
    }
    ctx.stroke();
    for (let i = 0; i < 10; i++) { // yere düşen damlaların halkaları
      const p = (t * 1.6 + rnd(i + 30)) % 1, x = rnd(i + 40) * VW, y = 640 + rnd(i + 50) * 150;
      ctx.strokeStyle = `rgba(220,232,240,${0.5 * (1 - p)})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 4 + p * 14, 1.5 + p * 4, 0, 0, TAU); ctx.stroke();
    }
    return;
  }
  if (wx === "kar") {
    ctx.fillStyle = "rgba(220,228,236,.12)"; ctx.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 150; i++) {
      const s = 2 + rnd(i) * 3.5, sp = 30 + s * 14, y = wrap(rnd(i + 5) * VH + t * sp, -10, VH + 10), x = wrap(rnd(i + 9) * VW + Math.sin(t * 0.8 + i) * 18 + t * 6, -10, VW + 10);
      ctx.fillStyle = `rgba(255,255,255,${0.65 + 0.3 * rnd(i + 2)})`; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
    }
    return;
  }
  const windy = wx === "ruzgar";
  if (SEAS.fall > 0.35 || (windy && !SEAS.bare && !SEAS.bloom)) { // uçuşan sarı, kızıl yapraklar
    const n = Math.round(6 + 14 * Math.max(SEAS.fall, windy ? 0.5 : 0));
    for (let i = 0; i < n; i++) {
      const sp = windy ? 160 : 40, y = wrap(rnd(i + 11) * VH + t * (35 + rnd(i) * 30), -20, VH + 20), x = wrap(rnd(i + 13) * VW + t * sp + Math.sin(t * 1.3 + i) * 30, -20, VW + 20);
      leaf(ctx, x, y, 7 + rnd(i + 4) * 4, t * (1.5 + rnd(i)) + i, ["#d4892e", "#b8501e", "#e0b040", "#9a5a28"][i % 4]);
    }
  } else if (SEAS.bloom > 0.3) { // baharda uçuşan çiçek yaprakları
    for (let i = 0; i < 12; i++) {
      const y = wrap(rnd(i + 21) * VH + t * 22, -20, VH + 20), x = wrap(rnd(i + 23) * VW + t * (windy ? 120 : 26) + Math.sin(t + i) * 24, -20, VW + 20);
      leaf(ctx, x, y, 4.5, t * 2 + i, i % 2 ? "#f6d4dc" : "#fff4f6");
    }
  } else if (windy) { // toz ve rüzgâr çizgileri
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) { const x = wrap(rnd(i + 60) * VW + t * 260, -120, VW + 120), y = 120 + rnd(i + 61) * 560; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 8, x + 90, y); ctx.stroke(); }
  }
};
