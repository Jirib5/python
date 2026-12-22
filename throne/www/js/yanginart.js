// Kütahya çarşısında yangın (4. gün olayı): ahşap saçaklı dükkânlar, yanan çinici fırını,
// kova zinciri, Agop Usta ve sen. phase: "yan" (alevler), "son" (söndü, is ve duman).
import { drawTalker } from "./talker.js";
import { person } from "./life.js";
import { house, mosque, castle } from "./zengin.js";

const TAU = Math.PI * 2;
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function shop(ctx, x, y, w, h, o = {}) {
  // taş alt kat, ahşap üst kat, geniş saçak, kepenk
  ctx.fillStyle = o.burnt ? "#3a302a" : "#b8a888"; ctx.fillRect(x, y - h * 0.5, w, h * 0.5);
  ctx.fillStyle = o.burnt ? "#241c18" : "#7a5434"; ctx.fillRect(x - w * 0.04, y - h, w * 1.08, h * 0.5);
  ctx.strokeStyle = o.burnt ? "#141010" : "#5a3a22"; ctx.lineWidth = Math.max(1, w * 0.02);
  for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - w * 0.04 + k * w * 0.27, y - h); ctx.lineTo(x - w * 0.04 + k * w * 0.27, y - h * 0.5); ctx.stroke(); }
  // pencereler (kafesli)
  ctx.fillStyle = o.burnt ? "#0c0a08" : o.lit ? "#ffb347" : "#3a2a1a";
  for (const px of [0.14, 0.42, 0.7]) { const wx = x + w * px, wy = y - h * 0.9, ww = w * 0.17, wh = h * 0.27; ctx.fillRect(wx, wy, ww, wh); const f0 = ctx.fillStyle; ctx.strokeStyle = o.burnt ? "#141010" : "#d8b888"; ctx.lineWidth = Math.max(1, w * 0.012); ctx.strokeRect(wx, wy, ww, wh); ctx.lineWidth = Math.max(0.6, w * 0.005); ctx.beginPath(); for (let q = 1; q < 4; q++) { ctx.moveTo(wx + ww * q / 4, wy); ctx.lineTo(wx + ww * q / 4, wy + wh); } for (let q = 1; q < 5; q++) { ctx.moveTo(wx, wy + wh * q / 5); ctx.lineTo(wx + ww, wy + wh * q / 5); } ctx.stroke(); ctx.fillStyle = f0; }
  // saçak ve kiremit
  ctx.fillStyle = o.burnt ? "#1a1412" : "#a0482e";
  ctx.beginPath(); ctx.moveTo(x - w * 0.14, y - h); ctx.lineTo(x + w * 0.5, y - h * 1.22); ctx.lineTo(x + w * 1.14, y - h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = o.burnt ? "#0c0a08" : "#7c3420"; ctx.lineWidth = 1; for (let q = 1; q < 5; q++) { ctx.beginPath(); ctx.moveTo(x - w * 0.14 + q * w * 0.128, y - h - q * h * 0.044); ctx.lineTo(x + w * 1.14 - q * w * 0.128, y - h - q * h * 0.044); ctx.stroke(); }
  ctx.fillStyle = o.burnt ? "#201814" : "#6a4428"; ctx.fillRect(x - w * 0.12, y - h * 0.52, w * 1.24, h * 0.05);   // alt saçak
  // dükkân ağzı
  ctx.fillStyle = o.burnt ? "#0a0808" : o.lit ? "#e0702a" : "#2a2018"; ctx.fillRect(x + w * 0.18, y - h * 0.44, w * 0.64, h * 0.44);
  if (o.goods && !o.burnt) { const c = ["#2a5aa0", "#c8382a", "#2a8a7a"];   // raflarda çini tabaklar, altta küpler
    for (let r = 0; r < 2; r++) { ctx.fillStyle = "#7a4e2a"; ctx.fillRect(x + w * 0.19, y - h * (0.29 - r * 0.14), w * 0.62, h * 0.012); for (let k = 0; k < 5; k++) { const px = x + w * (0.25 + k * 0.125), py = y - h * (0.335 - r * 0.14), q = w * 0.045; ctx.fillStyle = "#f2ece0"; ctx.beginPath(); ctx.arc(px, py, q, 0, TAU); ctx.fill(); ctx.strokeStyle = c[(k + r) % 3]; ctx.lineWidth = q * 0.28; ctx.beginPath(); ctx.arc(px, py, q * 0.78, 0, TAU); ctx.stroke(); ctx.fillStyle = c[(k + r + 1) % 3]; ctx.beginPath(); ctx.arc(px, py, q * 0.32, 0, TAU); ctx.fill(); } }
    for (let k = 0; k < 4; k++) { const px = x + w * (0.27 + k * 0.155); ctx.fillStyle = k % 2 ? "#e8dfc8" : "#2f6a9a"; ctx.beginPath(); ctx.ellipse(px, y - h * 0.05, w * 0.05, h * 0.055, 0, 0, TAU); ctx.fill(); ctx.fillRect(px - w * 0.02, y - h * 0.12, w * 0.04, h * 0.04); ctx.fillStyle = "#c8382a"; ctx.fillRect(px - w * 0.047, y - h * 0.055, w * 0.094, h * 0.008); } }
}
function flames(ctx, x, y, w, h, t, a = 1) {
  for (let k = 0; k < 9; k++) {
    const fx = x + (k / 8) * w, ph = t * 7 + k * 1.9, fh = h * (0.55 + 0.45 * Math.abs(Math.sin(ph)) * (0.6 + rnd(k) * 0.6));
    const g = ctx.createLinearGradient(fx, y, fx, y - fh);
    g.addColorStop(0, `rgba(255,220,120,${a})`); g.addColorStop(0.45, `rgba(250,130,30,${0.9 * a})`); g.addColorStop(1, "rgba(180,40,10,0)");
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(fx - w * 0.09, y); ctx.quadraticCurveTo(fx - w * 0.07 + Math.sin(ph) * w * 0.03, y - fh * 0.6, fx + Math.sin(ph * 1.3) * w * 0.04, y - fh);
    ctx.quadraticCurveTo(fx + w * 0.07, y - fh * 0.5, fx + w * 0.09, y); ctx.closePath(); ctx.fill();
  }
}
function smokeCol(ctx, x, y, s, t, a) {
  for (let k = 0; k < 14; k++) {
    const p = ((t * 0.12 + k / 14) % 1), r = s * (0.25 + p * 0.9);
    ctx.fillStyle = `rgba(40,34,32,${a * (1 - p) * 0.7})`;
    ctx.beginPath(); ctx.arc(x + Math.sin(k * 2.1 + t * 0.6) * s * 0.25 + p * s * 0.9, y - p * s * 4.2, r, 0, TAU); ctx.fill();
  }
}
export function drawYangin(ctx, w, h, t, phase = "yan") {
  const burning = phase === "yan";
  // gök: dumanlı turuncu öğleden sonra
  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (burning) { g.addColorStop(0, "#5a4a46"); g.addColorStop(0.55, "#b8784a"); g.addColorStop(1, "#d8a070"); }
  else { g.addColorStop(0, "#6a6870"); g.addColorStop(1, "#b0a49a"); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const gy = h * 0.72;
  // uzakta kale, tepe, mahalle ve cami; dumanın ardında soluk
  ctx.fillStyle = "#7f7a5a"; ctx.beginPath(); ctx.moveTo(0, h * 0.44); ctx.quadraticCurveTo(w * 0.16, h * 0.24, w * 0.4, h * 0.46); ctx.lineTo(w, h * 0.5); ctx.lineTo(w, gy); ctx.lineTo(0, gy); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.scale(w / 1200, h / 800); castle(ctx, 170, 268, 190, t);
  for (let k = 0; k < 9; k++) house(ctx, 20 + k * 150 - (k % 2) * 14, 545 - (k % 3) * 16, 150, 108, ["#a8452f", "#9a3e2a", "#b5523a"][k % 3], burning && k % 4 === 1);
  mosque(ctx, 1010, 470, 190, t); ctx.restore();
  ctx.fillStyle = burning ? "rgba(140,90,60,.34)" : "rgba(140,135,130,.35)"; ctx.fillRect(0, 0, w, gy);
  // sokak: kaldırım
  ctx.fillStyle = "#8a7a68"; ctx.fillRect(0, gy - h * 0.06, w, h);
  ctx.fillStyle = "rgba(60,50,40,.25)"; for (let k = 0; k < 24; k++) ctx.fillRect(((k * 97) % 100) / 100 * w, gy + ((k * 53) % 100) / 100 * (h - gy), w * 0.03, h * 0.008);
  // ön sıra: yanan fırın ortada, iki yanı
  const fw = w * 0.24, fh = h * 0.42, fx = w * 0.4;
  shop(ctx, fx - fw * 1.08, gy, fw, fh, { goods: true, burnt: false });
  shop(ctx, fx, gy, fw, fh, { burnt: !burning, lit: burning });
  shop(ctx, fx + fw * 1.08, gy, fw, fh, { goods: true, burnt: false, lit: false });
  // fırının kubbeli bacası
  ctx.fillStyle = burning ? "#5a4a3a" : "#2a2420"; ctx.beginPath(); ctx.arc(fx + fw * 0.82, gy - fh * 1.08, fw * 0.12, Math.PI, 0); ctx.fill(); ctx.fillRect(fx + fw * 0.7, gy - fh * 1.08, fw * 0.24, fh * 0.1);
  if (burning) {
    smokeCol(ctx, fx + fw * 0.5, gy - fh * 1.2, h * 0.12, t, 1);
    flames(ctx, fx - fw * 0.1, gy - fh * 0.98, fw * 1.2, fh * 0.55, t);
    flames(ctx, fx + fw * 0.16, gy - fh * 0.02, fw * 0.66, fh * 0.42, t + 3, 0.95);
    flames(ctx, fx + fw * 0.95, gy - fh * 1.02, fw * 0.35, fh * 0.3, t + 5, 0.8);   // bitişik saçağa sıçrayan
    // kıvılcımlar
    for (let k = 0; k < 30; k++) { const p = (t * 0.4 + rnd(k)) % 1; ctx.fillStyle = `rgba(255,${180 + (k % 3) * 25},80,${1 - p})`; ctx.fillRect(fx + fw * (0.2 + rnd(k + 9) * 0.8) + Math.sin(t * 3 + k) * w * 0.02, gy - fh * (0.8 + p * 1.4), 2, 2); }
    // sıcak ışık
    const lg = ctx.createRadialGradient(fx + fw * 0.5, gy - fh * 0.4, 1, fx + fw * 0.5, gy - fh * 0.4, w * 0.5);
    lg.addColorStop(0, "rgba(255,150,60,.35)"); lg.addColorStop(1, "rgba(255,150,60,0)"); ctx.fillStyle = lg; ctx.fillRect(0, 0, w, h);
  } else {
    smokeCol(ctx, fx + fw * 0.5, gy - fh * 0.9, h * 0.09, t, 0.6);
    ctx.fillStyle = "rgba(30,26,24,.5)"; ctx.fillRect(fx, gy - fh * 0.06, fw, fh * 0.06);
  }
  // kova zinciri: solda bileziği taştan kuyu, kovalar elden ele fırına gider
  const wx = w * 0.055, wy = gy + h * 0.13;
  ctx.fillStyle = "#8d8272"; ctx.fillRect(wx - w * 0.04, wy - h * 0.07, w * 0.08, h * 0.08); ctx.strokeStyle = "#5e5548"; ctx.lineWidth = 1.5; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) ctx.strokeRect(wx - w * 0.04 + k * w * 0.02, wy - h * 0.07 + r * h * 0.0267, w * 0.02, h * 0.0267);
  ctx.fillStyle = "#b9ad98"; ctx.beginPath(); ctx.ellipse(wx, wy - h * 0.07, w * 0.044, h * 0.017, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#1c2630"; ctx.beginPath(); ctx.ellipse(wx, wy - h * 0.07, w * 0.033, h * 0.011, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#5a3a20"; ctx.fillRect(wx - w * 0.036, wy - h * 0.2, w * 0.007, h * 0.13); ctx.fillRect(wx + w * 0.029, wy - h * 0.2, w * 0.007, h * 0.13); ctx.fillRect(wx - w * 0.044, wy - h * 0.205, w * 0.088, h * 0.012); ctx.strokeStyle = "#c8b080"; ctx.beginPath(); ctx.moveTo(wx, wy - h * 0.195); ctx.lineTo(wx, wy - h * 0.09); ctx.stroke();
  const cols = ["#5a3a2a", "#3a4a6a", "#6a5a3a", "#4a3a5a", "#2a4a3a"], hats = ["sarik", "takke", "sarik", "sarik", "takke"], bd = ["#2a1a10", "#7a6a5a", "#4a2e1a", "#c9c2b6", "#3a2414"], N = burning ? 5 : 3, ps = h * 0.235;
  const X = k => w * (0.135 + k * 0.064), Y = k => gy + h * (0.15 - k * 0.014), pas = (t * 0.9) % 1;
  for (let k = 0; k < N; k++) person(ctx, X(k), Y(k), ps, { act: "stand", t: t + k, dir: 1, robe: cols[k], hat: hats[k], beard: bd[k], seed: k * 3 + 2, armTo: burning ? [0.17 + 0.05 * Math.sin(t * 5.6 + k * 3), -0.5] : undefined, backTo: burning ? [-0.12 + 0.05 * Math.sin(t * 5.6 + k * 3), -0.5] : undefined });
  if (burning) for (let k = -1; k < N; k++) {   // kovalar aralarda akar
    const u = k + pas, bx = X(u) + w * 0.032, by = Y(u) - ps * 0.44; if (k < 0 && pas < 0.4) continue;
    ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(bx, by - ps * 0.02, ps * 0.055, Math.PI, 0); ctx.stroke(); ctx.fillStyle = "#8a5a30"; ctx.beginPath(); ctx.moveTo(bx - ps * 0.06, by - ps * 0.02); ctx.lineTo(bx + ps * 0.06, by - ps * 0.02); ctx.lineTo(bx + ps * 0.046, by + ps * 0.09); ctx.lineTo(bx - ps * 0.046, by + ps * 0.09); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#4a2c14"; ctx.stroke(); ctx.fillStyle = "#9cc8e0"; ctx.beginPath(); ctx.ellipse(bx, by - ps * 0.02, ps * 0.055, ps * 0.014, 0, 0, TAU); ctx.fill();
  }
  if (burning) { const u = (t * 0.9 + 0.2) % 1; for (let i = 0; i < 14; i++) { const q = Math.min(1, u * 1.4 + i * 0.012), x0 = X(N - 1) + w * 0.03; ctx.fillStyle = `rgba(170,215,240,${0.8 * (1 - u)})`; ctx.beginPath(); ctx.arc(x0 + q * w * 0.09, Y(N - 1) - ps * 0.5 - Math.sin(q * Math.PI) * h * (0.09 + rnd(i) * 0.05), 3, 0, TAU); ctx.fill(); } }   // son adam suyu savurur
  // Agop Usta: ortada, yangına dönük; sen sağ önde
  drawTalker(ctx, w * 0.56, h * 1.02, h * 0.5, "agop", { t, talk: burning ? 1 : 0, dir: -1, expr: burning ? "endiseli" : "uzgun" });
  drawTalker(ctx, w * 0.84, h * 1.04, h * 0.62, "sen", { t: t + 1.1, dir: -1, expr: burning ? "endiseli" : "dusunceli" });
  // duman perdesi
  if (burning) { ctx.fillStyle = "rgba(60,40,30,.12)"; ctx.fillRect(0, 0, w, h); }
}
