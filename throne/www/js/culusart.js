// Cülûs-ı Hümâyun: tarihte biat töreni Topkapı'nın ikinci avlusunda, Bâbüssaâde'nin geniş saçağının
// altına konan altın Bayram tahtının önünde yapılırdı. Vezirler, şeyhülislam, kazaskerler sırayla gelip
// padişahın eteğini öperdi; yeniçeriler avluda sessizce saf tutardı. u: törenin saniyesi.
import { drawTalker, nameTag } from "./talker.js";
import { PASHA_LOOK } from "./court.js";
import { _t } from "./i18n.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const R = (ctx, c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

function cypress(ctx, x, y, h) {
  ctx.fillStyle = "#1f3a2a"; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.quadraticCurveTo(x + h * 0.14, y - h * 0.5, x + h * 0.08, y); ctx.lineTo(x - h * 0.08, y); ctx.quadraticCurveTo(x - h * 0.14, y - h * 0.5, x, y - h); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.beginPath(); ctx.moveTo(x, y - h); ctx.quadraticCurveTo(x - h * 0.1, y - h * 0.5, x - h * 0.06, y); ctx.lineTo(x - h * 0.02, y); ctx.closePath(); ctx.fill();
}
// küçük yeniçeri: ak börk ve arkaya sarkan yatırtma, mavi dolama
function janissary(ctx, x, y, s, col = "#2a4a7a") {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - s * 0.13, y - s * 0.62); ctx.lineTo(x + s * 0.13, y - s * 0.62); ctx.lineTo(x + s * 0.17, y); ctx.lineTo(x - s * 0.17, y); ctx.closePath(); ctx.fill();
  R(ctx, "#c9a24a", x - s * 0.14, y - s * 0.4, s * 0.28, s * 0.04);
  E(ctx, "#c89a72", x, y - s * 0.71, s * 0.09, s * 0.1);
  ctx.fillStyle = "#f2ede2"; ctx.beginPath(); ctx.moveTo(x - s * 0.09, y - s * 0.78); ctx.lineTo(x - s * 0.06, y - s * 1.0); ctx.lineTo(x + s * 0.06, y - s * 1.0); ctx.lineTo(x + s * 0.09, y - s * 0.78); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - s * 0.05, y - s * 0.98); ctx.quadraticCurveTo(x - s * 0.22, y - s * 0.9, x - s * 0.2, y - s * 0.62); ctx.lineTo(x - s * 0.14, y - s * 0.64); ctx.quadraticCurveTo(x - s * 0.14, y - s * 0.86, x, y - s * 0.94); ctx.fill();   // yatırtma
  R(ctx, "#c9a24a", x - s * 0.035, y - s * 0.84, s * 0.07, s * 0.06);   // kaşıklık
}
// Bâbüssaâde: mermer cephe, ince sütunlar, geniş ahşap saçak (altı boyalı, yaldızlı), kubbeli giriş
function babussaade(ctx, w, h) {
  const top = h * 0.12, base = h * 0.62, cx = w / 2;
  // yan revaklar
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? 0 : cx + w * 0.2, x1 = sd < 0 ? cx - w * 0.2 : w;
    R(ctx, "#e9e2d2", x0, h * 0.3, x1 - x0, base - h * 0.3);
    R(ctx, "#5a6a5a", x0, h * 0.26, x1 - x0, h * 0.05);
    const n = 3, step = (x1 - x0) / n;
    for (let k = 0; k < n; k++) {
      const ax = x0 + k * step;
      ctx.fillStyle = "#b9ae98"; ctx.beginPath(); ctx.moveTo(ax + step * 0.12, base); ctx.lineTo(ax + step * 0.12, h * 0.42); ctx.quadraticCurveTo(ax + step * 0.5, h * 0.33, ax + step * 0.88, h * 0.42); ctx.lineTo(ax + step * 0.88, base); ctx.closePath(); ctx.fill();
      R(ctx, "#2a6a7a", ax + step * 0.28, h * 0.45, step * 0.44, h * 0.08);   // çini pano
      R(ctx, "#f4efe4", ax + step * 0.07, h * 0.34, step * 0.05, base - h * 0.34);
    }
  }
  // orta kütle
  R(ctx, "#f0ebde", cx - w * 0.2, top + h * 0.1, w * 0.4, base - top - h * 0.1);
  // kubbe ve alem
  E(ctx, "#7a8a96", cx, top + h * 0.1, w * 0.07, h * 0.08); R(ctx, "#f0ebde", cx - w * 0.075, top + h * 0.1, w * 0.15, h * 0.03);
  R(ctx, "#c9a24a", cx - 1.5, top - h * 0.02, 3, h * 0.05); E(ctx, "#c9a24a", cx, top - h * 0.025, w * 0.008, w * 0.008);
  // kapı kemeri, kitabe, tuğra
  ctx.fillStyle = "#4a2a1a"; ctx.beginPath(); ctx.moveTo(cx - w * 0.05, base); ctx.lineTo(cx - w * 0.05, h * 0.38); ctx.quadraticCurveTo(cx, h * 0.3, cx + w * 0.05, h * 0.38); ctx.lineTo(cx + w * 0.05, base); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2; ctx.stroke();
  R(ctx, "#1e3a5a", cx - w * 0.07, h * 0.24, w * 0.14, h * 0.045);
  ctx.fillStyle = "#e8c27a"; for (let k = 0; k < 6; k++) R(ctx, "#e8c27a", cx - w * 0.06 + k * w * 0.021, h * 0.258, w * 0.012, h * 0.012);
  // geniş saçak: altı yeşil zeminli, altın rozetli; ucu yukarı kıvrık
  ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.moveTo(cx - w * 0.3, h * 0.2); ctx.lineTo(cx + w * 0.3, h * 0.2); ctx.lineTo(cx + w * 0.34, h * 0.175); ctx.lineTo(cx + w * 0.3, h * 0.235); ctx.lineTo(cx - w * 0.3, h * 0.235); ctx.lineTo(cx - w * 0.34, h * 0.175); ctx.closePath(); ctx.fill();
  R(ctx, "#2a5a4a", cx - w * 0.29, h * 0.235, w * 0.58, h * 0.03);
  for (let k = 0; k < 14; k++) E(ctx, "#e8c27a", cx - w * 0.27 + k * w * 0.0415, h * 0.25, w * 0.008, h * 0.009);
  R(ctx, "#8a9aa6", cx - w * 0.3, h * 0.185, w * 0.6, h * 0.016);   // kurşun çatı
  // sütunlar
  for (const k of [-0.27, -0.13, 0.13, 0.27]) { R(ctx, "#faf6ee", cx + w * k - w * 0.008, h * 0.265, w * 0.016, base - h * 0.265); R(ctx, "#c9a24a", cx + w * k - w * 0.012, h * 0.265, w * 0.024, h * 0.012); R(ctx, "#d8d0c0", cx + w * k - w * 0.012, base - h * 0.015, w * 0.024, h * 0.015); }
}
// Bayram tahtı: altın kaplama, mücevherli, alçak; arkada yastık
function bayramTahti(ctx, x, y, s) {
  ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.moveTo(x - s * 0.62, y); ctx.lineTo(x - s * 0.62, y - s * 0.26); ctx.lineTo(x + s * 0.62, y - s * 0.26); ctx.lineTo(x + s * 0.62, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e3c06a"; ctx.fillRect(x - s * 0.66, y - s * 0.3, s * 1.32, s * 0.05);
  for (let k = 0; k < 7; k++) { E(ctx, k % 2 ? "#2a8a5a" : "#b8282a", x - s * 0.5 + k * s * 0.166, y - s * 0.13, s * 0.03, s * 0.03); }
  // arkalık ve yanlar
  ctx.fillStyle = "#b8923a"; ctx.beginPath(); ctx.moveTo(x - s * 0.58, y - s * 0.3); ctx.lineTo(x - s * 0.58, y - s * 0.86); ctx.quadraticCurveTo(x, y - s * 1.12, x + s * 0.58, y - s * 0.86); ctx.lineTo(x + s * 0.58, y - s * 0.3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#7a1f2b"; ctx.beginPath(); ctx.moveTo(x - s * 0.48, y - s * 0.32); ctx.lineTo(x - s * 0.48, y - s * 0.8); ctx.quadraticCurveTo(x, y - s * 1.0, x + s * 0.48, y - s * 0.8); ctx.lineTo(x + s * 0.48, y - s * 0.32); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e8c27a"; ctx.lineWidth = Math.max(1, s * 0.012); ctx.stroke();
  for (let k = 0; k < 5; k++) E(ctx, "#e8c27a", x - s * 0.3 + k * s * 0.15, y - s * 0.62, s * 0.018, s * 0.018);
  // ayaklar
  R(ctx, "#a8822a", x - s * 0.62, y, s * 0.1, s * 0.05); R(ctx, "#a8822a", x + s * 0.52, y, s * 0.1, s * 0.05);
}

const LEFT = ["sokollu", "lala", "piyale", "sinan"];
const RIGHT_LOOK = {
  seyhulislam: { full: true, age: 70, skin: "#e0b896", robe: "#efe8da", trim: "#c9a24a", inner: "#f4efe4", hat: "orfi", beard: "#eae6de", beardLen: 1.0 },
  kazasker: { full: true, age: 60, skin: "#d8a884", robe: "#4a2a5a", trim: "#c9a24a", inner: "#efe4cc", hat: "orfi", beard: "#9a948a", beardLen: 0.85 },
  agasi: { full: true, age: 45, skin: "#c98e68", robe: "#7a1f2b", trim: "#e3c06a", inner: "#efe4cc", hat: "kulah", cap: "#f2ede2", mustache: true, beard: "#2a1a10", beardLen: 0.15 },
};
const RIGHT_NAME = { seyhulislam: () => _t("Şeyhülislam"), kazasker: () => _t("Rumeli kazaskeri"), agasi: () => _t("Yeniçeri ağası") };

export function drawCulus(ctx, w, h, u, ruler, nameOf) {
  // kış göğü
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#9ab6cc"); g.addColorStop(1, "#dce6ea"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (const x of [0.03, 0.1, 0.9, 0.97]) cypress(ctx, w * x, h * 0.64, h * 0.5);
  babussaade(ctx, w, h);
  // avlu taşları
  R(ctx, "#cfc4ae", 0, h * 0.62, w, h * 0.38);
  ctx.strokeStyle = "rgba(120,104,80,.25)"; ctx.lineWidth = 1;
  for (let k = 0; k < 8; k++) { const y = h * (0.64 + k * 0.05); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  // yeniçeri safları: arka planda iki sıra, kımıldamadan
  for (let row = 0; row < 2; row++) {
    const y = h * (0.66 + row * 0.035), s = h * (0.12 + row * 0.015);
    for (let k = 0; k < 9; k++) { janissary(ctx, w * (0.02 + k * 0.032), y, s); janissary(ctx, w * (0.98 - k * 0.032), y, s); }
  }
  // tahtın önünde halı
  ctx.fillStyle = "#8a1f22"; ctx.beginPath(); ctx.moveTo(w * 0.42, h * 0.62); ctx.lineTo(w * 0.58, h * 0.62); ctx.lineTo(w * 0.66, h); ctx.lineTo(w * 0.34, h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = 2; ctx.stroke();
  // taht ve padişah
  const tx = w / 2, ty = h * 0.7, ts = h * 0.3;
  bayramTahti(ctx, tx, ty, ts);
  const look = { full: true, age: 20, beard: "#4a2a16", beardLen: 0.35, mustache: true, hat: "kavuk", top: "#f4ede0", robe: "#7a1f2b", trim: "#e8c27a", fur: "#e8e0d0", plume: true, skin: "#ecc4a2", inner: "#f0e4c8" };
  drawTalker(ctx, tx, ty - ts * 0.24, ts * 0.95, "sen", { t: u, look, expr: u > 3 ? "gururlu" : "sogukkanli" });
  // sırayla etek öpme: sırası gelen öne çıkar, eğilir, geri çekilir
  const turn = Math.floor(u / 2.4) % LEFT.length, ph = (u % 2.4) / 2.4;
  const tags = [];
  LEFT.forEach((id, i) => {
    const front = i === turn, base = w * (0.3 - i * 0.075), s = h * (front ? 0.36 : 0.32 - i * 0.012);
    let x = base, y = h * (0.92 + i * 0.02), bow = 0;
    if (front) { const k = Math.sin(Math.min(1, ph * 1.2) * Math.PI); x = base + (tx - ts * 0.75 - base) * k; bow = k * 0.2; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(bow); drawTalker(ctx, 0, 0, s, "sen", { t: u + i, look: PASHA_LOOK(id), dir: 1, expr: front ? "gururlu" : "dusunceli" }); ctx.restore();
    tags.push([x, y - s * 1.05 - h * 0.035, nameOf(id)]);
  });
  Object.keys(RIGHT_LOOK).forEach((id, i) => {
    const s = h * (0.33 - i * 0.015), x = w * (0.72 + i * 0.085), y = h * (0.93 + i * 0.02);
    drawTalker(ctx, x, y, s, "sen", { t: u + 5 + i, look: RIGHT_LOOK[id], dir: -1, expr: "dusunceli" });
    tags.push([x, y - s * 1.05 - h * 0.035, RIGHT_NAME[id]()]);
  });
  // adlar en son ve çakışmasız
  const fs = Math.max(11, h * 0.022);
  ctx.font = `600 ${fs}px "Cormorant Garamond", Georgia, serif`;
  tags.forEach((a, i) => {
    for (let k = 0; k < 4; k++) {
      const tw = ctx.measureText(a[2]).width + fs * 1.4, hit = tags.slice(0, i).some(b => Math.abs(a[0] - b[0]) < (tw + ctx.measureText(b[2]).width + fs * 1.4) / 2 + 4 && Math.abs(a[1] - b[1]) < fs * 1.8);
      if (!hit) break; a[1] -= fs * 1.9;
    }
    nameTag(ctx, a[0], a[1], a[2], fs);
  });
  void ruler;
}
