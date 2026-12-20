// Kütahya çarşısında yangın (4. gün olayı): ahşap saçaklı dükkânlar, yanan çinici fırını,
// kova zinciri, Agop Usta ve sen. phase: "yan" (alevler), "son" (söndü, is ve duman).
import { drawTalker } from "./talker.js";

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
  ctx.fillRect(x + w * 0.12, y - h * 0.88, w * 0.22, h * 0.24); ctx.fillRect(x + w * 0.62, y - h * 0.88, w * 0.22, h * 0.24);
  // saçak ve kiremit
  ctx.fillStyle = o.burnt ? "#1a1412" : "#a0482e";
  ctx.beginPath(); ctx.moveTo(x - w * 0.14, y - h); ctx.lineTo(x + w * 0.5, y - h * 1.22); ctx.lineTo(x + w * 1.14, y - h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = o.burnt ? "#201814" : "#6a4428"; ctx.fillRect(x - w * 0.12, y - h * 0.52, w * 1.24, h * 0.05);   // alt saçak
  // dükkân ağzı
  ctx.fillStyle = o.burnt ? "#0a0808" : o.lit ? "#e0702a" : "#2a2018"; ctx.fillRect(x + w * 0.18, y - h * 0.44, w * 0.64, h * 0.44);
  if (o.goods && !o.burnt) { const c = ["#2a5aa0", "#c8382a", "#e8e0c8", "#2a8a7a"]; for (let k = 0; k < 6; k++) { ctx.fillStyle = c[k % 4]; ctx.beginPath(); ctx.arc(x + w * (0.27 + (k % 3) * 0.23), y - h * (0.1 + Math.floor(k / 3) * 0.16), w * 0.06, 0, TAU); ctx.fill(); } }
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
// kova zincirindeki adam: basit siluet, kova elden ele
function bucketMan(ctx, x, y, s, t, i, col) {
  const sw = Math.sin(t * 4 + i * 1.3);
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s * 0.12, y - s * 0.62); ctx.lineTo(x + s * 0.12, y - s * 0.62); ctx.lineTo(x + s * 0.16, y); ctx.lineTo(x - s * 0.16, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c89a72"; ctx.beginPath(); ctx.arc(x, y - s * 0.72, s * 0.1, 0, TAU); ctx.fill();
  ctx.fillStyle = "#ece4d4"; ctx.beginPath(); ctx.ellipse(x, y - s * 0.81, s * 0.11, s * 0.06, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = s * 0.07; ctx.lineCap = "round";
  const hx = x + sw * s * 0.2, hy = y - s * 0.42;
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.55); ctx.lineTo(hx, hy); ctx.stroke(); ctx.lineCap = "butt";
  ctx.fillStyle = "#6a6a72"; ctx.fillRect(hx - s * 0.06, hy, s * 0.12, s * 0.13);
  if (sw > 0.3) { ctx.fillStyle = "rgba(120,170,220,.7)"; ctx.fillRect(hx - s * 0.05, hy + s * 0.02, s * 0.1, s * 0.03); }
}

export function drawYangin(ctx, w, h, t, phase = "yan") {
  const burning = phase === "yan";
  // gök: dumanlı turuncu öğleden sonra
  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (burning) { g.addColorStop(0, "#5a4a46"); g.addColorStop(0.55, "#b8784a"); g.addColorStop(1, "#d8a070"); }
  else { g.addColorStop(0, "#6a6870"); g.addColorStop(1, "#b0a49a"); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const gy = h * 0.72;
  // uzakta kale ve tepe
  ctx.fillStyle = "#7a6a5e"; ctx.beginPath(); ctx.moveTo(0, h * 0.42); ctx.quadraticCurveTo(w * 0.25, h * 0.22, w * 0.5, h * 0.38); ctx.lineTo(w * 0.5, gy); ctx.lineTo(0, gy); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6a5c52"; for (let k = 0; k < 5; k++) ctx.fillRect(w * (0.08 + k * 0.07), h * 0.27 + Math.abs(k - 2) * h * 0.018, w * 0.04, h * 0.06);
  // arka sıra dükkânlar
  const bw = w * 0.15, bh = h * 0.26;
  for (let k = 0; k < 7; k++) shop(ctx, k * bw * 1.02 - bw * 0.3, gy - h * 0.06, bw, bh * 0.85, { burnt: false });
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
  // kova zinciri: kuyudan (soldan) fırına
  ctx.fillStyle = "#6a6058"; ctx.beginPath(); ctx.ellipse(w * 0.05, gy + h * 0.1, w * 0.04, h * 0.025, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#3a3a44"; ctx.fillRect(w * 0.012, gy + h * 0.02, w * 0.076, h * 0.08);
  const cols = ["#5a3a2a", "#3a4a6a", "#6a5a3a", "#4a3a4a", "#2a4a3a", "#6a3a2a"];
  if (burning) for (let k = 0; k < 6; k++) bucketMan(ctx, w * (0.1 + k * 0.055), gy + h * (0.13 - k * 0.012), h * 0.2, t, k, cols[k]);
  else for (let k = 0; k < 4; k++) bucketMan(ctx, w * (0.08 + k * 0.08), gy + h * 0.12, h * 0.18, 0, k, cols[k]);
  // Agop Usta: ortada, yangına dönük; sen sağ önde
  drawTalker(ctx, w * 0.56, h * 1.02, h * 0.5, "agop", { t, talk: burning ? 1 : 0, dir: -1, expr: burning ? "endiseli" : "uzgun" });
  drawTalker(ctx, w * 0.84, h * 1.04, h * 0.62, "sen", { t: t + 1.1, dir: -1, expr: burning ? "ofkeli" : "dusunceli" });
  // duman perdesi
  if (burning) { ctx.fillStyle = "rgba(60,40,30,.12)"; ctx.fillRect(0, 0, w, h); }
}
