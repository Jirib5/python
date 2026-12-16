// Kütahya sarayının kuşbakışı haritası.
import { _t } from "./i18n.js";
import { PLACES } from "./config.js";
import { daylight, shade, lampGlow } from "./art.js";

const VW = 1000, VH = 620;
let view = { s: 1, ox: 0, oy: 0 };

// Ekran noktası → harita birimi
export function toMap(px, py) { return [(px - view.ox) / view.s, (py - view.oy) / view.s]; }
export function hitPlace(px, py) {
  const [x, y] = toMap(px, py);
  for (const id in PLACES) { const p = PLACES[id]; if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return id; }
  return null;
}

const ROOF = { oda: "#9a3b2e", anne: "#9a3b2e", hamam: "#8c9096", ders: "#9a3b2e", kutuphane: "#9a3b2e", baba: "#7d2a24", ahir: "#7a5634", sifahane: "#4f6a48", avlu: null, bahce: null, talim: null };

function stoneRect(ctx, x, y, w, h, k) {
  ctx.fillStyle = shade("#d9c7a2", k); ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = shade("#9c8660", k); ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
}
function building(ctx, id, p, k) {
  // gölge
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(p.x + 6, p.y + 8, p.w, p.h);
  stoneRect(ctx, p.x, p.y, p.w, p.h, k);
  const roof = ROOF[id];
  if (!roof) return;
  if (id === "hamam") {
    // kubbeler
    const cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    for (const [dx, r] of [[-p.w * 0.25, p.h * 0.2], [p.w * 0.12, p.h * 0.3], [p.w * 0.36, p.h * 0.16]]) {
      const g = ctx.createRadialGradient(cx + dx - r * 0.3, cy - r * 0.3, r * 0.1, cx + dx, cy, r);
      g.addColorStop(0, shade("#c8ccd2", k)); g.addColorStop(1, shade("#6f747c", k));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx + dx, cy, r, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.fillStyle = shade("#f2eedc", k); ctx.beginPath(); ctx.arc(cx + dx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55, 2, 0, Math.PI * 2); ctx.fill(); }
    }
    return;
  }
  // kırma çatı: kenardan merkeze dört üçgen
  const inset = 10, x0 = p.x + inset, y0 = p.y + inset, x1 = p.x + p.w - inset, y1 = p.y + p.h - inset;
  const rx = (x1 - x0) * 0.22, ridgeA = [x0 + rx, (y0 + y1) / 2], ridgeB = [x1 - rx, (y0 + y1) / 2];
  const faces = [
    [[x0, y0], [x1, y0], ridgeB, ridgeA, 1.0],
    [[x1, y0], [x1, y1], ridgeB, null, 0.82],
    [[x0, y1], [x1, y1], ridgeB, ridgeA, 0.7],
    [[x0, y0], [x0, y1], ridgeA, null, 0.9],
  ];
  for (const [a, b, c, d, l] of faces) {
    ctx.fillStyle = shade(roof, k * l); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c); if (d) ctx.lineTo(...d); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = shade("#5a1a14", k); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...ridgeA); ctx.lineTo(...ridgeB); ctx.stroke();
  // kiremit çizgileri
  ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 1;
  for (let y = y0 + 8; y < (y0 + y1) / 2; y += 8) { ctx.beginPath(); ctx.moveTo(x0 + (y - y0) * 0.6, y); ctx.lineTo(x1 - (y - y0) * 0.6, y); ctx.stroke(); }
  if (id === "baba") {
    // selamlığın kubbeli köşkü
    const g = ctx.createRadialGradient(p.x + p.w * 0.78, p.y + p.h * 0.3, 2, p.x + p.w * 0.8, p.y + p.h * 0.32, 26);
    g.addColorStop(0, shade("#c8ccd2", k)); g.addColorStop(1, shade("#6f747c", k));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x + p.w * 0.8, p.y + p.h * 0.32, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade("#c9a24a", k); ctx.beginPath(); ctx.arc(p.x + p.w * 0.8, p.y + p.h * 0.32, 4, 0, Math.PI * 2); ctx.fill();
  }
}

function garden(ctx, p, k) {
  ctx.fillStyle = shade("#567a3a", k); ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = shade("#8a6a3a", k); ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y, p.w, p.h);
  // çapraz yollar
  ctx.fillStyle = shade("#d8c49a", k);
  ctx.fillRect(p.x, p.y + p.h / 2 - 9, p.w, 18); ctx.fillRect(p.x + p.w / 2 - 9, p.y, 18, p.h);
  // havuz
  ctx.fillStyle = shade("#e4ddd0", k); ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, 46, 32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade("#3f6f8f", k); ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h / 2, 38, 25, 0, 0, Math.PI * 2); ctx.fill();
  // tarhlar ve ağaçlar
  const quads = [[p.x, p.y], [p.x + p.w / 2 + 9, p.y], [p.x, p.y + p.h / 2 + 9], [p.x + p.w / 2 + 9, p.y + p.h / 2 + 9]];
  quads.forEach(([qx, qy], qi) => {
    const qw = p.w / 2 - 9, qh = p.h / 2 - 9;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) {
      const tx = qx + qw * (0.12 + i * 0.19), ty = qy + qh * (0.2 + j * 0.3);
      const nar = (i + j + qi) % 3 === 0;
      ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.arc(tx + 3, ty + 4, nar ? 9 : 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = shade(nar ? "#3e5f2c" : "#1d3b24", k); ctx.beginPath(); ctx.arc(tx, ty, nar ? 9 : 6, 0, Math.PI * 2); ctx.fill();
      if (nar) { ctx.fillStyle = shade("#b8322c", k); ctx.beginPath(); ctx.arc(tx + 3, ty - 2, 2, 0, Math.PI * 2); ctx.fill(); }
    }
  });
}
function field(ctx, p, k) {
  ctx.fillStyle = shade("#c2a46c", k); ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = shade("#6a4a2a", k); ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.strokeRect(p.x + 4, p.y + 4, p.w - 8, p.h - 8); ctx.setLineDash([]);
  for (const [fx, fy] of [[0.82, 0.3], [0.82, 0.7]]) {
    const x = p.x + p.w * fx, y = p.y + p.h * fy;
    for (const [r, c] of [[13, "#f2ead6"], [9, "#c62f2f"], [5, "#f2ead6"], [2.5, "#e3b23c"]]) { ctx.fillStyle = shade(c, k); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.strokeStyle = shade("#8a6e44", k); ctx.lineWidth = 1;
  ctx.beginPath(); ctx.ellipse(p.x + p.w * 0.35, p.y + p.h / 2, p.w * 0.22, p.h * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
}
function courtyard(ctx, p, k) {
  ctx.fillStyle = shade("#b0a48c", k); ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 1;
  for (let y = p.y; y < p.y + p.h; y += 12) for (let x = p.x + ((y / 12) % 2) * 8; x < p.x + p.w; x += 16) ctx.strokeRect(x, y, 16, 12);
  // kapı kulesi (alt duvarda)
  ctx.fillStyle = shade("#a8946f", k); ctx.fillRect(p.x + p.w / 2 - 34, p.y + p.h - 4, 68, 26);
  ctx.fillStyle = shade("#5a3a22", k); ctx.fillRect(p.x + p.w / 2 - 14, p.y + p.h + 2, 28, 20);
}

export function drawMap(ctx, w, h, m, o = {}) {
  const dl = daylight(m), k = 0.42 + 0.58 * dl;
  // dış zemin: Kütahya'nın yamaçları
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, shade("#6f7a4a", k)); bg.addColorStop(1, shade("#4d5a32", k));
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  view.s = Math.min(w / VW, h / VH); view.ox = (w - VW * view.s) / 2; view.oy = (h - VH * view.s) / 2;
  ctx.save(); ctx.translate(view.ox, view.oy); ctx.scale(view.s, view.s);
  // sur içi zemin
  ctx.fillStyle = shade("#cdb98e", k); ctx.fillRect(40, 40, VW - 80, VH - 50);
  // yollar: her kapıdan avluya ve bahçe kenarına
  ctx.strokeStyle = shade("#e6d6ae", k); ctx.lineWidth = 14; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(290, 200); ctx.lineTo(290, 450); ctx.lineTo(700, 450); ctx.lineTo(700, 200); ctx.lineTo(290, 200); ctx.stroke();
  for (const id in PLACES) {
    const d = PLACES[id].door; const tx = d[0] < 290 ? 290 : d[0] > 700 ? 700 : d[0]; const ty = d[1] < 200 ? 200 : d[1] > 450 ? 450 : d[1];
    ctx.beginPath(); ctx.moveTo(d[0], d[1]); ctx.lineTo(tx, ty); ctx.stroke();
  }
  ctx.lineCap = "butt";
  // mekânlar
  for (const id in PLACES) {
    const p = PLACES[id];
    if (id === "bahce") garden(ctx, p, k);
    else if (id === "talim") field(ctx, p, k);
    else if (id === "avlu") courtyard(ctx, p, k);
    else building(ctx, id, p, k);
  }
  // sur duvarı ve burçlar
  ctx.strokeStyle = shade("#a8946f", k); ctx.lineWidth = 14; ctx.strokeRect(40, 40, VW - 80, VH - 50);
  ctx.fillStyle = shade("#bba985", k);
  for (const [x, y] of [[40, 40], [VW - 40, 40], [40, VH - 10], [VW - 40, VH - 10], [VW / 2, 40]]) { ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = shade("#8c7a58", k);
  for (let x = 60; x < VW - 50; x += 22) ctx.fillRect(x, 34, 10, 6);
  // gece: pencere ışıkları
  if (dl < 0.5) {
    ctx.fillStyle = `rgba(10,6,24,${(0.5 - dl) * 0.9})`; ctx.fillRect(-view.ox / view.s, -view.oy / view.s, w / view.s, h / view.s);
    for (const id of ["oda", "anne", "baba", "kutuphane", "avlu"]) {
      if (id === "baba" && o.babaDark) continue;
      const p = PLACES[id]; lampGlow(ctx, p.door[0], p.door[1], 60, (0.5 - dl) * 2);
    }
  }
  // seçim
  if (o.sel && PLACES[o.sel]) {
    const p = PLACES[o.sel];
    ctx.strokeStyle = "#ecd08c"; ctx.lineWidth = 4; ctx.setLineDash([10, 6]); ctx.strokeRect(p.x - 6, p.y - 6, p.w + 12, p.h + 12); ctx.setLineDash([]);
  }
  // etiketler
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = _t`600 ${Math.round(22)}px Marcellus, Georgia, serif`;
  for (const id in PLACES) {
    const p = PLACES[id], cx = p.x + p.w / 2, cy = id === "bahce" ? p.y + 22 : p.y + p.h - 18;
    const tw = ctx.measureText(p.short).width + 18;
    ctx.fillStyle = o.sel === id ? "rgba(236,208,140,.95)" : "rgba(28,6,10,.78)";
    roundRect(ctx, cx - tw / 2, cy - 15, tw, 30, 8); ctx.fill();
    ctx.fillStyle = o.sel === id ? "#2a0810" : "#f4e8cc"; ctx.fillText(p.short, cx, cy + 1);
  }
  // kişiler
  const counts = {};
  for (const pe of o.people || []) {
    const p = PLACES[pe.loc]; if (!p) continue;
    const n = counts[pe.loc] = (counts[pe.loc] || 0) + 1;
    const x = p.x + 26 + (n - 1) * 34, y = p.y + 26;
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.arc(x + 2, y + 3, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pe.color; ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f4e8cc"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#f4e8cc"; ctx.font = "700 16px Spectral, Georgia, serif"; ctx.fillText(pe.letter, x, y + 1);
  }
  // oyuncu
  let pp = null;
  if (o.travel) {
    const a = PLACES[o.travel.from].door, b = PLACES[o.travel.to].door, t = o.travel.t;
    pp = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  } else if (PLACES[o.player]) { const p = PLACES[o.player]; pp = [p.x + p.w / 2, p.y + p.h / 2 - (o.player === "bahce" ? 0 : 6)]; }
  if (pp) {
    const [x, y] = pp, pulse = o.pulse || 0;
    ctx.fillStyle = `rgba(236,208,140,${0.25 + 0.15 * Math.sin(pulse)})`; ctx.beginPath(); ctx.arc(x, y, 26 + 4 * Math.sin(pulse), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a0810"; ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.arc(x, y - 16, 14, Math.PI * 0.8, Math.PI * 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ecd08c"; ctx.beginPath(); ctx.arc(x, y - 18, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a0810"; ctx.font = "700 13px Spectral, Georgia, serif"; ctx.fillText(_t("Sen"), x, y - 17);
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
