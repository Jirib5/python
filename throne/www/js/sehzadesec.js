// Şehzade seçimi: dört kemerli niş, dört şehzade. Her nişin ardında onun dünyası durur:
// Korkud kitaplığın, Ahmed gül bahçesinin, Orhan silah duvarının, Yakub gece penceresinin önünde.
// Kart kurulunca kendi kendine çizilir; ekrandan kalkınca durur.
import { drawTalker } from "./talker.js";
import { benGorunus, gunluk, sehzade, tahtGorunus } from "./sehzadeler.js";
import { huy } from "./huy.js";
import { azHareket } from "./canli.js";

const TAU = Math.PI * 2, rs = i => { const x = Math.sin(i * 91.7 + 11.3) * 43758.5453; return x - Math.floor(x); };
const R = (c, f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const O = (c, f, x, y, r, q = r) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, q, 0, 0, TAU); c.fill(); };
const dik = (c, h, ...D) => { const g = c.createLinearGradient(0, 0, 0, h); D.forEach(([k, r]) => g.addColorStop(k, r)); return g; };
const isik = (c, x, y, r, renk, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${renk},${a})`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };

// ---------- nişlerin ardı (b: birim = nişin boyu)
const ARKA = {
  // raflar, deri ciltler, mum ışığı
  Korkud(c, w, h) {
    R(c, dik(c, h, [0, "#1d3a30"], [1, "#0f211b"]), 0, 0, w, h);
    const raf = h * 0.25, kal = h * 0.022, RENK = ["#7a2a26", "#2c4a68", "#8a6428", "#3f5e3c", "#5c3a56", "#b89a62", "#6a3a22"];
    for (let s = 0; s < 4; s++) { const y = h * 0.2 + s * raf; let x = w * 0.01, i = s * 40;
      while (x < w) { const g = h * (0.03 + rs(i) * 0.028), b = raf * (0.56 + rs(i + 9) * 0.3); if (rs(i + 3) > 0.12) { R(c, RENK[Math.floor(rs(i + 5) * 7)], x, y - b, g, b); R(c, "rgba(240,206,130,.5)", x, y - b * 0.8, g, h * 0.007); R(c, "rgba(240,206,130,.5)", x, y - b * 0.24, g, h * 0.007); R(c, "rgba(0,0,0,.28)", x + g * 0.78, y - b, g * 0.22, b); } x += g + h * 0.003; i++; }
      R(c, "#6a4526", 0, y, w, kal); R(c, "rgba(0,0,0,.4)", 0, y + kal, w, kal * 0.7); }
    isik(c, w * 0.12, h * 0.5, h * 0.85, "255,196,96", 0.34);
  },
  // sabah bahçesi: şeftali rengi gök, selvi, gül çalıları
  Ahmed(c, w, h) {
    R(c, dik(c, h, [0, "#f2b98c"], [0.5, "#f8dcae"], [0.72, "#f4e6c4"]), 0, 0, w, h); isik(c, w * 0.8, h * 0.34, h * 0.6, "255,246,210", 0.9); O(c, "#fff6da", w * 0.8, h * 0.34, h * 0.07);
    c.fillStyle = "#a9b78a"; c.beginPath(); c.moveTo(0, h * 0.66); c.quadraticCurveTo(w * 0.25, h * 0.5, w * 0.55, h * 0.64); c.quadraticCurveTo(w * 0.8, h * 0.54, w, h * 0.62); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    for (const [x, b] of [[0.1, 0.5], [0.93, 0.42]]) { c.fillStyle = "#4e6b42"; c.beginPath(); c.moveTo(w * x, h * (0.74 - b)); c.bezierCurveTo(w * x + h * 0.075, h * 0.45, w * x + h * 0.06, h * 0.78, w * x, h * 0.8); c.bezierCurveTo(w * x - h * 0.06, h * 0.78, w * x - h * 0.075, h * 0.45, w * x, h * (0.74 - b)); c.fill(); }
    for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 - rs(i) * 0.34 : rs(i) * 0.34) * w, y = h * (0.72 + rs(i + 4) * 0.3); O(c, ["#4f7a3e", "#5d8a48", "#3f6634"][i % 3], x, y, h * (0.05 + rs(i + 8) * 0.045)); }
    for (let i = 0; i < 30; i++) { const x = (i % 2 ? 1 - rs(i + 60) * 0.33 : rs(i + 60) * 0.33) * w, y = h * (0.7 + rs(i + 64) * 0.28), r = h * (0.016 + rs(i + 70) * 0.014); O(c, ["#d8354a", "#e8707e", "#f6c2c0", "#c0283c"][i % 4], x, y, r); O(c, "rgba(90,10,24,.35)", x + r * 0.2, y + r * 0.2, r * 0.45); }
  },
  // silah duvarı: kalkan, çapraz kılıçlar, tuğ
  Orhan(c, w, h) {
    R(c, dik(c, h, [0, "#54201a"], [1, "#2a0e0c"]), 0, 0, w, h); for (let i = 0; i < 9; i++) R(c, "rgba(0,0,0,.13)", w * i / 9, 0, w / 18, h);
    R(c, "#c9973c", 0, h * 0.2, w, h * 0.012); for (let x = 0; x < w; x += h * 0.09) { c.fillStyle = "#8a2a22"; c.beginPath(); c.moveTo(x, h * 0.21); c.lineTo(x + h * 0.09, h * 0.21); c.lineTo(x + h * 0.045, h * 0.28); c.fill(); }
    const kx = Math.max(h * 0.2, w * 0.13), ky = h * 0.56, r = h * 0.17; O(c, "rgba(0,0,0,.35)", kx + h * 0.012, ky + h * 0.02, r * 1.04); for (const [q, f] of [[1, "#8a5a26"], [0.86, "#7a1f1c"], [0.6, "#c9973c"], [0.5, "#2f5a50"], [0.24, "#e8c27a"]]) O(c, f, kx, ky, r * q); for (let i = 0; i < 10; i++) O(c, "#f0d79a", kx + Math.cos(i * TAU / 10) * r * 0.73, ky + Math.sin(i * TAU / 10) * r * 0.73, h * 0.011);
    const X = w - Math.max(h * 0.21, w * 0.14), Y = h * 0.56; c.lineCap = "round"; for (const d of [-1, 1]) { c.save(); c.translate(X, Y); c.scale(d, 1); c.rotate(0.62); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = h * 0.034; c.beginPath(); c.moveTo(h * 0.01, h * 0.22); c.quadraticCurveTo(-h * 0.02, 0, h * 0.07, -h * 0.24); c.stroke(); c.strokeStyle = "#dfe5ea"; c.lineWidth = h * 0.024; c.beginPath(); c.moveTo(0, h * 0.13); c.quadraticCurveTo(-h * 0.02, -h * 0.02, h * 0.06, -h * 0.24); c.stroke(); c.strokeStyle = "#3a2212"; c.lineWidth = h * 0.032; c.beginPath(); c.moveTo(0, h * 0.15); c.lineTo(h * 0.008, h * 0.22); c.stroke(); R(c, "#e3b54a", -h * 0.045, h * 0.126, h * 0.09, h * 0.02); c.restore(); }
    isik(c, w * 0.5, h * 0.95, h * 0.9, "255,140,60", 0.26);
  },
  // gece: hilal, yıldızlar, yarı açık kafes, uzakta kubbe ve minare
  Yakub(c, w, h) {
    R(c, dik(c, h, [0, "#0e1330"], [0.6, "#232a58"], [1, "#3a3560"]), 0, 0, w, h); for (let i = 0; i < 44; i++) R(c, `rgba(255,250,228,${0.3 + rs(i + 2) * 0.6})`, rs(i) * w, rs(i + 50) * h * 0.72, h * 0.008, h * 0.008);
    const ax = Math.max(h * 0.2, w * 0.14), ay = h * 0.33; isik(c, ax, ay, h * 0.36, "220,226,255", 0.38); c.save(); c.fillStyle = "#f6efd4"; c.beginPath(); c.arc(ax, ay, h * 0.1, 0.798, TAU - 0.798); c.arc(ax + h * 0.062, ay, h * 0.072, -1.463, 1.463, true); c.fill(); c.restore();
    c.fillStyle = "#12142c"; c.beginPath(); c.moveTo(0, h * 0.84); c.lineTo(w * 0.05, h * 0.84); c.arc(w * 0.05 + h * 0.13, h * 0.84, h * 0.13, Math.PI, 0); c.lineTo(w, h * 0.84); c.lineTo(w, h); c.lineTo(0, h); c.fill(); R(c, "#12142c", w * 0.02, h * 0.5, h * 0.028, h * 0.4); c.beginPath(); c.moveTo(w * 0.02 - h * 0.008, h * 0.5); c.lineTo(w * 0.02 + h * 0.014, h * 0.4); c.lineTo(w * 0.02 + h * 0.036, h * 0.5); c.fill();
    const x0 = w - Math.max(h * 0.36, w * 0.24); c.save(); c.beginPath(); c.rect(x0, 0, w - x0, h); c.clip(); const a = h * 0.105; for (const [f, l] of [["#1a0d08", 0.03], ["#6a4322", 0.018]]) { c.strokeStyle = f; c.lineWidth = h * l; c.beginPath(); for (let x = x0 - h * 1.1; x < w + h; x += a) { c.moveTo(x, 0); c.lineTo(x + h, h); c.moveTo(x + h, 0); c.lineTo(x, h); } c.stroke(); } c.restore(); R(c, "#4a2a14", x0 - h * 0.024, 0, h * 0.04, h); R(c, "#7a4e26", x0 - h * 0.024, 0, h * 0.01, h);
  },
};
// kemer: iki yandan yükselip ortada sivrilen basık Osmanlı kemeri
const KENAR = 0.02, TEPE = 0.1;
function kemer(c, w, h, i = 0) {
  const x0 = w * KENAR + i, x1 = w - x0, y0 = h * TEPE + i * 1.15, om = h * 0.4, cx = w / 2;
  c.beginPath(); c.moveTo(x0, h); c.lineTo(x0, om); c.bezierCurveTo(x0, y0 + h * 0.12, x0 + w * 0.16, y0 + h * 0.05, cx, y0); c.bezierCurveTo(x1 - w * 0.16, y0 + h * 0.05, x1, y0 + h * 0.12, x1, om); c.lineTo(x1, h); c.closePath();
}
function nis(ad, W, H) {
  const p = document.createElement("canvas"); p.width = W; p.height = H; const c = p.getContext("2d");
  c.save(); kemer(c, W, H); c.clip(); ARKA[ad](c, W, H); const g = c.createLinearGradient(0, H * 0.6, 0, H); g.addColorStop(0, "rgba(20,4,8,0)"); g.addColorStop(1, "rgba(20,4,8,.55)"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.lineWidth = H * 0.07; c.strokeStyle = "rgba(0,0,0,.28)"; kemer(c, W, H); c.stroke(); c.restore();
  return p;
}

// Bir kart tuvali: ad, seçili mi (k 0..1 yumuşakça)
function ciz(K, t) {
  const cv = K.cv, w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
  const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(w * d), H = Math.round(h * d);
  if (cv.width !== W || cv.height !== H || !K.nis) { cv.width = W; cv.height = H; K.nis = nis(K.ad, W, H); }
  const c = K.c, k = K.k, s = Math.min(H * 1.04, W * 1.5) * (0.95 + k * 0.05), soz = K.soz > 0 ? 0.35 + 0.4 * Math.abs(Math.sin(t * 9)) : 0;
  c.clearRect(0, 0, W, H); c.drawImage(K.nis, 0, 0);
  if (k > 0) { c.save(); kemer(c, W, H); c.clip(); isik(c, W / 2, H * 0.45, H * 0.75, "255,224,150", 0.3 * k); c.restore(); }
  // gövde kemerin içinde kalır; sorguç kemeri aşabilir
  c.save(); c.beginPath(); c.rect(0, 0, W, H * 0.42); c.rect(W * KENAR, H * 0.4, W * (1 - KENAR * 2), H * 0.6); c.clip();
  drawTalker(c, W / 2, H + s * 0.12, s, "sen", { t: t + K.i * 1.7, seed: K.i * 2.3, look: K.look, expr: k > 0.5 ? K.ifade : "sakin", talk: soz }); c.restore();
  c.lineWidth = Math.max(1.5, H * 0.016); c.strokeStyle = k > 0.5 ? "#f0cf7a" : "#8a6a3a"; kemer(c, W, H, c.lineWidth / 2); c.stroke(); c.lineWidth = Math.max(0.7, H * 0.005); c.strokeStyle = k > 0.5 ? "rgba(255,240,200,.8)" : "rgba(232,194,122,.35)"; kemer(c, W, H, H * 0.03); c.stroke();
  if (k < 1) { c.save(); kemer(c, W, H); c.clip(); c.fillStyle = `rgba(18,4,8,${0.22 * (1 - k)})`; c.fillRect(0, 0, W, H); c.restore(); }
}
// kap: içinde canvas[data-sz] kartları olan kutu; sec(): o an seçili ad
export function nisler(kap, sec) {
  const L = [...kap.querySelectorAll("canvas[data-sz]")].map((cv, i) => { const ad = cv.dataset.sz; return { cv, c: cv.getContext("2d"), ad, i, k: ad === sec() ? 1 : 0, soz: 0, ifade: huy(ad).ifade, look: benGorunus(16, ad, gunluk(sehzade(ad))) }; });
  let son = 0, sira = 0;
  const don = z => {
    if (!L[0] || !L[0].cv.isConnected) return; requestAnimationFrame(don);
    const t = z / 1000, dt = Math.min(0.1, t - son); if (dt < 0.03) return; son = t;   // saniyede en çok 30 kare
    sira = (sira + 1) % L.length;
    L.forEach((K, i) => { const h = K.ad === sec() ? 1 : 0, e = K.k; K.k = azHareket() ? h : Math.max(0, Math.min(1, K.k + (h ? 1 : -1) * dt * 5)); K.soz = Math.max(0, K.soz - dt); if (h || e !== K.k || i === sira || !K.nis) ciz(K, azHareket() ? 1 : t); });
  };
  requestAnimationFrame(don);
  return { konus: ad => { const K = L.find(x => x.ad === ad); if (K && !azHareket()) K.soz = 1.5; } };
}

// kayıt listesindeki yuvarlak yüz (bir kez çizilir): o kayıttaki şehzade ya da padişah
export function kayitYuzu(cv, ad, yas, taht, giy) {
  const r = Math.min(3, devicePixelRatio || 1), w = cv.clientWidth || 58, h = cv.clientHeight || 58; cv.width = w * r; cv.height = h * r;
  const c = cv.getContext("2d"), s = h * 1.98, g = c.createRadialGradient(w / 2, h * 0.42, 2, w / 2, h / 2, h * 0.72); c.scale(r, r);
  g.addColorStop(0, "#8a4a2e"); g.addColorStop(1, "#2a0f14"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  drawTalker(c, w / 2, h + s * 0.375, s, "sen", { t: 1.2, seed: 0, expr: "sakin", look: taht ? tahtGorunus(yas, ad, giy) : benGorunus(yas, ad, giy || gunluk(sehzade(ad))) });
}
