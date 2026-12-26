// Dört kapı (2.38): "Taht yolu"nun resmi. Tahta çıkan her yol bir kapıdır; hazırlığın kadar aralanır, ardından ışık ve taht görünür.
// Kapıya dokununca şehzade önüne yürür. taht.js açar.
import { _t, yuzde } from "./i18n.js";
import { person, ME } from "./life.js";
import { simgeCiz } from "./simge.js";
import { azHareket, k01, yumusak } from "./canli.js";
import { TAHT_HAZIR } from "./court.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";

const SIRA = ["yeniceri", "sokollu", "sadakat", "zehir"], SIM = { yeniceri: "kilic", sokollu: "konus", sadakat: "el", zehir: "sir" }, RENK = { yeniceri: "#c8483a", sokollu: "#5f9ab8", sadakat: "#8fbf78", zehir: "#a884c8" };
const H = 268, YER = 214, KB = 134;   // yükseklik, zemin çizgisi, kapı boyu
const taht = (c, x, y, s, k) => { c.save(); c.globalAlpha *= k; c.fillStyle = "#5a1420"; c.fillRect(x - 15 * s, y - 40 * s, 30 * s, 40 * s); c.fillStyle = "#f0cf7a"; c.beginPath(); c.moveTo(x - 17 * s, y - 38 * s); c.quadraticCurveTo(x, y - 70 * s, x + 17 * s, y - 38 * s); c.lineTo(x + 12 * s, y - 38 * s); c.quadraticCurveTo(x, y - 58 * s, x - 12 * s, y - 38 * s); c.fill(); c.fillRect(x - 18 * s, y - 40 * s, 4 * s, 40 * s); c.fillRect(x + 14 * s, y - 40 * s, 4 * s, 40 * s); c.fillRect(x - 20 * s, y - 17 * s, 40 * s, 5 * s); c.fillStyle = "#b5313a"; c.fillRect(x - 14 * s, y - 24 * s, 28 * s, 8 * s); c.beginPath(); c.arc(x, y - 58 * s, 3 * s, 0, 7); c.fill(); c.restore(); };
const kemer = (c, x, y, w, h) => { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h * 0.66); c.quadraticCurveTo(x - w / 2, y - h * 0.86, x, y - h); c.quadraticCurveTo(x + w / 2, y - h * 0.86, x + w / 2, y - h * 0.66); c.lineTo(x + w / 2, y); c.closePath(); };
// yolun kişileri: kapı açıldıkça ışıkta belirirler
const KISI = {
  yeniceri: (c, x, y, t) => { for (const d of [-1, 1]) person(c, x + d * 17, y, 62, { act: "stand", dir: -d, robe: d < 0 ? "#a8282e" : "#28527e", hat: "bork", beard: "#3a2a1e", item: "sword", seed: d + 3, t }); },
  sokollu: (c, x, y, t) => person(c, x - 13, y, 66, { act: "stand", dir: 1, robe: "#2e4a6a", hat: "kavuk", beard: "#cfc8ba", beardLen: 0.7, seed: 6, t }),
  sadakat: (c, x, y, t) => person(c, x - 13, y, 66, { act: "stand", dir: 1, robe: "#2f6b4a", hat: "kavuk", beard: "#7a3a1c", beardLen: 0.35, seed: 8, t }),
  zehir: (c, x, y, t) => person(c, x - 13, y, 64, { act: "stand", dir: 1, robe: "#2a2233", hat: "migfer", hatColor: "#1c1624", seed: 11, t }),
};
export function kapiKur(cv, o) {
  const T0 = performance.now(); let W = 520, k = 1, sx = null, onceki = T0;
  const cx = i => W * (i + 0.5) / 4, gen = () => W / 4 * 0.66, ac = id => Math.min(1, o.H[id] / TAHT_HAZIR);
  const sec = id => { if (id === o.sec) return; o.sec = id; sound(ac(id) >= 1 ? "kapi" : "gicirti"); titre(12); o.secildi(id); };
  const ciz = now => {
    if (!cv.isConnected) return; requestAnimationFrame(ciz);
    const bw = cv.clientWidth, bh = cv.clientHeight; if (!bw) return;
    const dpr = Math.min(devicePixelRatio || 1, 2); W = Math.max(330, H * bw / bh); k = bh / H;
    if (cv.width !== Math.round(bw * dpr) || cv.height !== Math.round(bh * dpr)) { cv.width = Math.round(bw * dpr); cv.height = Math.round(bh * dpr); }
    const c = cv.getContext("2d"), t = (now - T0) / 1000, dt = Math.min(0.05, (now - onceki) / 1000); onceki = now; c.setTransform(dpr * bw / W, 0, 0, dpr * k, 0, 0);
    let g = c.createLinearGradient(0, 0, 0, YER); g.addColorStop(0, "#0b0508"); g.addColorStop(1, "#2c141b"); c.fillStyle = g; c.fillRect(0, 0, W, YER);
    c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 1; for (let y = 14, r = 0; y < YER; y += 20, r++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); for (let x = r % 2 ? 20 : 0; x < W; x += 40) { c.moveTo(x, y); c.lineTo(x, y + 20); } c.stroke(); }
    g = c.createLinearGradient(0, YER, 0, H); g.addColorStop(0, "#1c0c12"); g.addColorStop(1, "#0a0407"); c.fillStyle = g; c.fillRect(0, YER, W, H - YER);
    SIRA.forEach((id, i) => {
      const x = cx(i), w = gen(), a = ac(id) * (azHareket() ? 1 : yumusak(k01((t - 0.25 - i * 0.16) / 1.1))), on = o.sec === id, isikli = 0.25 + a * 0.75;
      // yere düşen ışık
      if (a > 0.03) { const u = w * a / 2; g = c.createLinearGradient(0, YER, 0, H); g.addColorStop(0, `rgba(255,205,110,${0.5 * a})`); g.addColorStop(1, "rgba(255,190,90,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x - u, YER); c.lineTo(x + u, YER); c.lineTo(x + u * 1.9, H); c.lineTo(x - u * 1.9, H); c.fill(); }
      // taş söve
      c.fillStyle = on ? "#6a4a3a" : "#3e2a28"; kemer(c, x, YER, w + 17, KB + 13); c.fill(); if (on) { c.strokeStyle = "#f0d591"; c.lineWidth = 2; c.stroke(); }
      c.save(); kemer(c, x, YER, w, KB); c.clip();
      c.fillStyle = "#120609"; c.fillRect(x - w, 0, w * 2, H); g = c.createRadialGradient(x, YER - 66, 4, x, YER - 60, 84); g.addColorStop(0, `rgba(255,232,160,${isikli})`); g.addColorStop(0.5, `rgba(240,160,70,${isikli * 0.7})`); g.addColorStop(1, "rgba(90,20,24,.5)"); c.fillStyle = g; c.fillRect(x - w, 0, w * 2, H);
      taht(c, x + 9, YER - 16, 0.86, 1); KISI[id](c, x, YER - 2, t);
      // kanatlar: hazırlık arttıkça iki yana çekilir
      const kw = w / 2 * (1 - a * 0.86); for (const d of [-1, 1]) { const x0 = d < 0 ? x - w / 2 : x + w / 2 - kw; g = c.createLinearGradient(x0, 0, x0 + kw, 0); g.addColorStop(d < 0 ? 0 : 1, "#3a1c10"); g.addColorStop(d < 0 ? 1 : 0, "#6e3c1e"); c.fillStyle = g; c.fillRect(x0, YER - KB, kw, KB); c.fillStyle = "rgba(20,6,4,.45)"; for (let y = YER - KB + 34; y < YER - 6; y += 32) c.fillRect(x0 + kw * 0.16, y, kw * 0.68, 24); c.fillStyle = "#d8a94e"; for (let y = YER - KB + 30; y < YER; y += 32) for (const u of [0.12, 0.88]) { c.beginPath(); c.arc(x0 + kw * u, y, 1.5, 0, 7); c.fill(); } c.beginPath(); c.arc(x0 + kw * (d < 0 ? 0.86 : 0.14), YER - 52, 2.8, 0, 7); c.fill(); }
      c.restore();
      // simge madalyonu
      const my = YER - KB - 16; c.fillStyle = "#1a080d"; c.beginPath(); c.arc(x, my, 15, 0, 7); c.fill(); c.lineWidth = on ? 2.4 : 1.4; c.strokeStyle = on ? "#f0d591" : RENK[id]; c.stroke(); simgeCiz(c, SIM[id], x, my, 19, on ? "#fff0c0" : RENK[id]);
      if (o.yol === id) simgeCiz(c, "onay", x + 17, my - 11, 15, "#9fe08a");
      // mum
      if (i < 3) { const mx = (cx(i) + cx(i + 1)) / 2, my2 = YER - 58, f = azHareket() ? 0 : Math.sin(t * 9 + i * 2) * 1.2; g = c.createRadialGradient(mx, my2 - 8, 1, mx, my2 - 8, 34); g.addColorStop(0, "rgba(255,190,90,.42)"); g.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = g; c.fillRect(mx - 34, my2 - 44, 68, 70); c.fillStyle = "#e8dcc0"; c.fillRect(mx - 2, my2, 4, 13); c.fillStyle = "#a8803a"; c.fillRect(mx - 6, my2 + 12, 12, 3); c.fillStyle = "#ffd873"; c.beginPath(); c.ellipse(mx + f * 0.4, my2 - 5, 2.2, 5 + f * 0.6, 0, 0, 7); c.fill(); }
    });
    // şehzade seçtiği kapının önünde
    const hx = cx(SIRA.indexOf(o.sec)) + gen() * 0.52, d = sx == null ? 0 : hx - sx; if (sx == null || azHareket()) sx = hx; else sx += Math.sign(d) * Math.min(Math.abs(d), dt * W * 0.42); const yur = Math.abs(d) > 1.5;
    c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(sx, H - 13, 17, 4, 0, 0, 7); c.fill(); person(c, sx, H - 12, 74, { ...ME, act: yur ? "walk" : "stand", dir: yur ? Math.sign(d) : -1, t });
    // yüzde
    c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 14px 'Cormorant Garamond', Georgia, serif"; SIRA.forEach((id, i) => { const s = yuzde(Math.round(o.H[id] * 100)), x = cx(i) - gen() * 0.16, w2 = c.measureText(s).width + 14; c.fillStyle = "rgba(16,4,8,.86)"; c.beginPath(); c.roundRect(x - w2 / 2, YER + 8, w2, 19, 9); c.fill(); c.fillStyle = ac(id) >= 1 ? "#a8e08a" : "#f0d591"; c.fillText(s, x, YER + 18); });
  };
  cv.addEventListener("pointerup", e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 4; sec(SIRA[Math.max(0, Math.min(3, Math.floor(x)))]); });
  cv.setAttribute("aria-label", _t("Tahta giden dört kapı")); requestAnimationFrame(ciz); return { sec };
}
export { SIRA as KAPILAR, SIM as KAPI_SIM };
