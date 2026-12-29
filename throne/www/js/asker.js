// Küçük asker figürü: harita orduları, muharebe sahnesi, saray talimgâhı ve savaş rüyası aynı insanı çizer.
// Kol ve bacaklar insan.js parçalarıyla kurulur: omuz gövdeye kaynaşır, şalvar dizden bükülür, ayak yere düz basar.
import { kol, kapsul, dirsek, ton, kumas } from "./insan.js";
import { drawSarik } from "./sarik.js";
import { drawBork } from "./basliklar.js";

const TAU = Math.PI * 2;
const BAS = {   // kültüre göre başlık; (0,0) başın ortası, r yarıçapı
  osm: (c, r) => drawBork(c, 0, 0, r, {}),
  saf: (c, r) => { drawSarik(c, 0, 0, r, { cap: "#c0302a" }); c.fillStyle = "#c0302a"; c.fillRect(-r * 0.22, -r * 2.6, r * 0.44, r * 1.2); },
  fas: (c, r) => drawSarik(c, 0, 0, r, { cap: "#8a7a5a" }),
  tatar: (c, r) => { c.fillStyle = "#6a4a2a"; c.beginPath(); c.moveTo(-r * 1.05, -r * 0.5); c.quadraticCurveTo(-r * 0.6, -r * 2, r * 0.1, -r * 2.1); c.quadraticCurveTo(r * 0.8, -r * 1.7, r * 1.05, -r * 0.5); c.closePath(); c.fill(); c.fillStyle = "#a88a5a"; c.beginPath(); c.ellipse(0, -r * 0.55, r * 1.12, r * 0.3, 0, 0, TAU); c.fill(); },
  rus: (c, r) => { c.fillStyle = "#9aa2aa"; c.beginPath(); c.moveTo(-r * 1.05, -r * 0.35); c.quadraticCurveTo(-r * 0.7, -r * 1.5, 0, -r * 2.5); c.quadraticCurveTo(r * 0.7, -r * 1.5, r * 1.05, -r * 0.35); c.closePath(); c.fill(); },
  reb: (c, r) => { c.fillStyle = "#5a4a3a"; c.beginPath(); c.moveTo(-r * 1.02, -r * 0.35); c.bezierCurveTo(-r, -r * 1.35, r, -r * 1.35, r * 1.02, -r * 0.35); c.closePath(); c.fill(); },
  eu: (c, r) => { c.fillStyle = "#b9c0c6"; c.beginPath(); c.arc(0, -r * 0.4, r * 0.98, Math.PI, 0); c.fill(); c.beginPath(); c.moveTo(-r * 1.6, -r * 0.62); c.quadraticCurveTo(0, r * 0.05, r * 1.7, -r * 0.72); c.quadraticCurveTo(0, -r * 0.62, -r * 1.6, -r * 0.62); c.fill(); }
};
BAS.kir = BAS.tatar;

// s: boy (başlık hariç) · o: { cult, t, walk 0..1, silah: "mizrak"|"kilic"|"zulfikar"|"yok", vur: 0..1 kılıcın inişi, trim, bas(ctx, r), ata: at üstünde }
export function asker(ctx, x, y, s, robe, o = {}) {
  const t = o.t || 0, W = o.walk || 0, ph = Math.sin(t * 9), cult = BAS[o.cult] ? o.cult : "eu", sil = o.silah || "mizrak";
  const line = ton(robe, 0.42), skin = o.ten || "#d6a47e", dk = ton(robe, 0.72), lw = Math.max(0.5, s * 0.016), salvar = o.salvar || (cult === "eu" ? ton(robe, 0.6) : "#d8ccb0");
  ctx.save(); ctx.translate(x, y - Math.abs(ph) * W * s * 0.015); ctx.lineJoin = ctx.lineCap = "round";
  const parca = (fn, fill, ln = line) => { ctx.beginPath(); fn(); ctx.strokeStyle = ln; ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); };
  // bacaklar: uzak olan koyu; ayak yere düz
  const bacak = (k, fill) => {
    const hx = k * s * 0.035, v = ph * k * W, ax = hx + v * s * 0.15, ay = -s * 0.055 - Math.max(0, v) * W * s * 0.03, kx = (hx + ax) / 2 + s * 0.02 * (0.4 + W), ky = -s * 0.24;
    parca(() => { kapsul(ctx, hx, -s * 0.42, s * 0.075, kx, ky, s * 0.062); kapsul(ctx, kx, ky, s * 0.062, ax, ay, s * 0.036); }, fill, ton(salvar[0] === "#" ? salvar : "#888888", 0.5));
    parca(() => { ctx.moveTo(ax - s * 0.045, ay - s * 0.03); ctx.lineTo(ax + s * 0.035, ay - s * 0.035); ctx.quadraticCurveTo(ax + s * 0.12, ay + s * 0.01, ax + s * 0.125, ay + s * 0.05); ctx.lineTo(ax - s * 0.05, ay + s * 0.05); ctx.closePath(); }, "#7a2a20", "#38120e");
  };
  if (!o.ata) { bacak(-1, ton(salvar, 0.78)); bacak(1, salvar); }
  else {   // at üstünde: baldır dizden aşağı, çizme üzengide
    parca(() => { ctx.moveTo(s * 0.225, -s * 0.31); ctx.quadraticCurveTo(s * 0.23, -s * 0.2, s * 0.18, -s * 0.1); ctx.quadraticCurveTo(s * 0.25, -s * 0.085, s * 0.262, -s * 0.052); ctx.lineTo(s * 0.105, -s * 0.05); ctx.quadraticCurveTo(s * 0.1, -s * 0.2, s * 0.13, -s * 0.31); ctx.closePath(); }, "#7a2a20", "#38120e");
    ctx.strokeStyle = "#c8ccd2"; ctx.lineWidth = Math.max(0.7, s * 0.016); ctx.beginPath(); ctx.moveTo(s * 0.15, -s * 0.035); ctx.lineTo(s * 0.24, -s * 0.035); ctx.stroke();
  }
  const SY = -s * 0.75, LU = s * 0.17, LF = s * 0.16, R = [s * 0.062, s * 0.05, s * 0.044], el = { skin, len: s * 0.085, simple: true };
  // uzak kol
  const uz = sil === "mizrak" ? [s * 0.2, -s * 0.5] : [s * (0.1 - ph * W * 0.12), -s * 0.44];
  kol(ctx, [s * 0.05, SY, ...dirsek(s * 0.05, SY, uz[0], uz[1], LU, LF, 0)], R, { fill: dk, line, lw, hand: el, shade: false });
  // gövde: omuzdan dize kaftan, tek parça
  const et = ph * W * s * 0.02, fab = kumas(ctx, robe, -s * 0.18, s * 0.18);
  const gov = o.ata ? () => { ctx.moveTo(-s * 0.05, -s * 0.82); ctx.bezierCurveTo(-s * 0.13, -s * 0.81, -s * 0.14, -s * 0.74, -s * 0.135, -s * 0.66); ctx.quadraticCurveTo(-s * 0.115, -s * 0.54, -s * 0.12, -s * 0.48); ctx.quadraticCurveTo(-s * 0.15, -s * 0.36, -s * 0.24, -s * 0.24); ctx.quadraticCurveTo(-s * 0.1, -s * 0.19, s * 0.04, -s * 0.22); ctx.quadraticCurveTo(s * 0.15, -s * 0.21, s * 0.235, -s * 0.23); ctx.quadraticCurveTo(s * 0.275, -s * 0.32, s * 0.225, -s * 0.38); ctx.quadraticCurveTo(s * 0.17, -s * 0.44, s * 0.115, -s * 0.48); ctx.quadraticCurveTo(s * 0.13, -s * 0.58, s * 0.13, -s * 0.68); ctx.bezierCurveTo(s * 0.13, -s * 0.78, s * 0.1, -s * 0.81, s * 0.05, -s * 0.82); ctx.closePath(); } : () => { ctx.moveTo(-s * 0.05, -s * 0.82); ctx.bezierCurveTo(-s * 0.13, -s * 0.81, -s * 0.14, -s * 0.74, -s * 0.135, -s * 0.66); ctx.quadraticCurveTo(-s * 0.115, -s * 0.54, -s * 0.12, -s * 0.48); ctx.lineTo(-s * 0.18 - et, -s * (o.ata ? 0.36 : 0.25)); ctx.quadraticCurveTo(0, -s * (o.ata ? 0.32 : 0.21), s * 0.18 + et, -s * (o.ata ? 0.36 : 0.25)); ctx.lineTo(s * 0.115, -s * 0.48); ctx.quadraticCurveTo(s * 0.13, -s * 0.58, s * 0.13, -s * 0.68); ctx.bezierCurveTo(s * 0.13, -s * 0.78, s * 0.1, -s * 0.81, s * 0.05, -s * 0.82); ctx.closePath(); };
  parca(gov, fab);
  ctx.strokeStyle = o.trim || ton(robe, 1.35); ctx.lineWidth = s * 0.022; ctx.beginPath(); ctx.moveTo(s * 0.05, -s * 0.8); if (o.ata) { ctx.quadraticCurveTo(s * 0.075, -s * 0.6, s * 0.07, -s * 0.5); ctx.moveTo(s * 0.23, -s * 0.24); ctx.quadraticCurveTo(s * 0.12, -s * 0.215, s * 0.04, -s * 0.23); } else ctx.quadraticCurveTo(s * 0.075, -s * 0.5, s * 0.07, -s * 0.24); ctx.stroke();
  if (o.ata && s > 24) { ctx.strokeStyle = line; ctx.globalAlpha *= 0.5; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(s * 0.03, -s * 0.44); ctx.quadraticCurveTo(s * 0.13, -s * 0.38, s * 0.2, -s * 0.27); ctx.moveTo(-s * 0.06, -s * 0.44); ctx.quadraticCurveTo(-s * 0.03, -s * 0.34, -s * 0.08, -s * 0.23); ctx.stroke(); ctx.globalAlpha /= 0.5; }
  ctx.strokeStyle = o.kusak || "#c9a24a"; ctx.lineWidth = s * 0.045; ctx.lineCap = "butt"; ctx.beginPath(); ctx.moveTo(-s * 0.118, -s * 0.5); ctx.quadraticCurveTo(0, -s * 0.475, s * 0.116, -s * 0.5); ctx.stroke(); ctx.lineCap = "round";
  // baş: yandan dönük; sakal, burun, göz
  const r = s * 0.082, hy = -s * 0.905;
  parca(() => { ctx.rect(-s * 0.03, -s * 0.85, s * 0.065, s * 0.05); }, skin, "rgba(0,0,0,0)");
  parca(() => { ctx.ellipse(s * 0.012, hy, r * 0.95, r * 1.12, 0, 0, TAU); }, skin, "#6a4028");
  ctx.fillStyle = skin; ctx.beginPath(); ctx.moveTo(s * 0.012 + r * 0.85, hy - r * 0.15); ctx.lineTo(s * 0.012 + r * 1.25, hy + r * 0.25); ctx.lineTo(s * 0.012 + r * 0.8, hy + r * 0.35); ctx.fill();
  if (o.sakal !== false) { ctx.fillStyle = o.sakal || (cult === "eu" ? "#8a5a2e" : "#2a1a10"); ctx.beginPath(); ctx.moveTo(-r * 0.2, hy - r * 0.05); ctx.quadraticCurveTo(-r * 0.2, hy + r * 1.35, r * 0.75, hy + r * 1.4); ctx.quadraticCurveTo(r * 1.2, hy + r, r * 1.1, hy + r * 0.45); ctx.quadraticCurveTo(r * 0.5, hy + r * 0.6, -r * 0.2, hy - r * 0.05); ctx.fill(); }
  ctx.fillStyle = "#22140c"; ctx.beginPath(); ctx.ellipse(s * 0.012 + r * 0.5, hy - r * 0.08, r * 0.12, r * 0.16, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(s * 0.012, hy); (o.bas || BAS[cult])(ctx, r); ctx.restore();
  // yakın kol ve silah
  const v = o.vur || 0, hed = sil === "mizrak" ? [s * 0.2, -s * 0.6] : sil === "yok" ? [-s * 0.02 + ph * W * s * 0.14, -s * 0.43] : [s * (0.16 + 0.12 * Math.sin(v * Math.PI)), -s * (1.02 - v * 0.42)];
  const K = dirsek(-s * 0.02, SY, hed[0], hed[1], LU, LF, 0), hx = K[2], hyy = K[3];
  if (sil === "mizrak") {
    ctx.strokeStyle = "#5a4028"; ctx.lineWidth = s * 0.035; ctx.beginPath(); ctx.moveTo(hx + s * 0.015, -s * 0.12); ctx.lineTo(hx + s * 0.07, -s * 1.36); ctx.stroke();
    ctx.fillStyle = "#d8dde2"; ctx.beginPath(); ctx.moveTo(hx + s * 0.08, -s * 1.54); ctx.quadraticCurveTo(hx + s * 0.13, -s * 1.42, hx + s * 0.07, -s * 1.34); ctx.quadraticCurveTo(hx + s * 0.02, -s * 1.42, hx + s * 0.08, -s * 1.54); ctx.fill();
  } else if (sil !== "yok") {   // kılıç: hafif kavisli kilij; Zülfikâr'ın ucu çatal
    ctx.save(); ctx.translate(hx, hyy); ctx.rotate(-1.25 + v * 1.7);
    const L = s * (sil === "zulfikar" ? 0.68 : 0.56), g = s * 0.024; ctx.fillStyle = "#e4e9ee"; ctx.strokeStyle = "#5a626c"; ctx.lineWidth = Math.max(0.5, s * 0.01); ctx.beginPath(); ctx.moveTo(0, -g);
    if (sil === "zulfikar") { ctx.lineTo(L * 0.62, -g * 1.5); ctx.quadraticCurveTo(L * 0.85, -g * 3.2, L, -g * 4.4); ctx.quadraticCurveTo(L * 0.86, -g * 0.8, L * 0.72, 0); ctx.quadraticCurveTo(L * 0.86, g * 0.8, L, g * 4.4); ctx.quadraticCurveTo(L * 0.85, g * 3.2, L * 0.62, g * 1.5); ctx.lineTo(0, g); }
    else { ctx.quadraticCurveTo(L * 0.6, -g * 0.2, L, -g * 3.4); ctx.quadraticCurveTo(L * 0.66, g * 2.4, 0, g); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#c9a24a"; ctx.fillRect(-s * 0.012, -s * 0.06, s * 0.03, s * 0.12); ctx.fillStyle = "#3a2414"; ctx.fillRect(-s * 0.09, -s * 0.018, s * 0.09, s * 0.036); ctx.restore();
  }
  kol(ctx, [-s * 0.02, SY, ...K], R, { fill: fab, line, lw, fuse: () => { ctx.beginPath(); gov(); }, hand: el, shade: s > 60 });
  ctx.restore();
  return { x: x + hx, y: y + hyy };
}
