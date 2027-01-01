// Küçük asker figürü (2.72): harita orduları, muharebe sahnesi, saray talimgâhı ve savaş rüyası aynı insanı çizer.
// Yüz ve başlık sahnedeki öteki insanlarla aynı kalemden çıkar (basciz.js, basliklar.js); omuz gövdeye kaynaşır, diz öne bükülür, ayak yere düz basar.
// Küçük boyda her poz bir kez boyanır, sonra kalıptan basılır: muharebede seksen kişi birden yürür.
import { kol, kapsul, dirsek, ton, kumas } from "./insan.js";
import { drawSarik, egikTak } from "./sarik.js";
import { baslikCiz, baslikArkasi } from "./basliklar.js";
import { basCiz } from "./basciz.js";

const TAU = Math.PI * 2, PSI = 0.62, KARE = 12;
const celik = (c, a, b) => { const g = c.createLinearGradient(a, 0, b, 0); g.addColorStop(0, "#7e878f"); g.addColorStop(0.3, "#dfe5ea"); g.addColorStop(0.62, "#a9b2ba"); g.addColorStop(1, "#656e76"); return g; };
// kültüre göre başlık; (0, 0) başın ortası, r yarıçapı
const BAS = {
  osm: (c, r) => baslikCiz(c, "bork", 0, 0, r, { don: PSI }),
  saf: (c, r) => drawSarik(c, 0, 0, r, { cap: "#b02a26", kap: 2.1, w: 1.02, h: 0.82, sar: 3, don: PSI }),
  fas: (c, r) => drawSarik(c, 0, 0, r, { cap: "#8a7a5a", w: 1.04, h: 0.9, sar: 1, don: PSI }),
  tatar: (c, r) => baslikCiz(c, "kalpak", 0, 0, r, { cap: "#6a4a2a", don: PSI }),
  reb: (c, r) => baslikCiz(c, "dolama", 0, 0, r, { cap: "#5a4a3a", dolRenk: "#cdbd9c", don: PSI }),
  rus: (c, r) => { egikTak(c, PSI); c.beginPath(); c.moveTo(-r * 1.06, -r * 0.2); c.bezierCurveTo(-r * 1.12, -r * 1.0, -r * 0.5, -r * 1.5, -r * 0.06, -r * 2.35); c.lineTo(r * 0.06, -r * 2.35); c.bezierCurveTo(r * 0.5, -r * 1.5, r * 1.12, -r * 1.0, r * 1.06, -r * 0.2); c.quadraticCurveTo(0, -r * 0.72, -r * 1.06, -r * 0.2); c.closePath(); c.fillStyle = celik(c, -r, r); c.fill(); c.strokeStyle = "#4e565e"; c.lineWidth = Math.max(0.6, r * 0.05); c.stroke(); c.strokeStyle = "#c9a24a"; c.lineWidth = r * 0.16; c.beginPath(); c.moveTo(-r * 1.04, -r * 0.3); c.quadraticCurveTo(0, -r * 0.8, r * 1.04, -r * 0.3); c.stroke(); },
  eu: (c, r) => { egikTak(c, PSI); c.beginPath(); c.moveTo(-r * 0.98, -r * 0.42); c.bezierCurveTo(-r * 1.04, -r * 1.2, -r * 0.5, -r * 1.62, 0, -r * 1.62); c.bezierCurveTo(r * 0.5, -r * 1.62, r * 1.04, -r * 1.2, r * 0.98, -r * 0.42); c.closePath(); c.fillStyle = celik(c, -r, r); c.fill(); c.strokeStyle = "#4e565e"; c.lineWidth = Math.max(0.6, r * 0.05); c.stroke(); c.fillStyle = "#b4bdc4"; c.beginPath(); c.moveTo(-r * 0.66, -r * 1.36); c.quadraticCurveTo(0, -r * 2.2, r * 0.66, -r * 1.36); c.quadraticCurveTo(0, -r * 1.74, -r * 0.66, -r * 1.36); c.closePath(); c.fill(); c.stroke(); c.fillStyle = celik(c, -r * 1.6, r * 1.6); c.beginPath(); c.moveTo(-r * 1.62, -r * 0.78); c.quadraticCurveTo(-r * 0.9, -r * 0.2, 0, -r * 0.5); c.quadraticCurveTo(r * 0.9, -r * 0.2, r * 1.66, -r * 0.86); c.quadraticCurveTo(0, -r * 0.84, -r * 1.62, -r * 0.78); c.closePath(); c.fill(); c.stroke(); },
};
BAS.kir = BAS.tatar;
// sakal [renk, boy, bıyık] ve ten: her asker başka biri (o.no)
const K1 = "#2a1a10", K2 = "#4a3018", K3 = "#1a120c", SAKAL = {
  osm: [[null, 0, K1], [null, 0, K2], [K1, 0.35], [null, 0, K3], ["#6a625a", 0.6], [null, 0, "#5e3a1e"]],
  eu: [["#8a5a2e", 0.35], [null, 0, "#6a4a2a"], [K2, 0.3], ["#a8804a", 0.45], [null, 0, "#3a2414"], ["#8a8078", 0.5]], rus: [["#6a4a2a", 1], ["#a8804a", 0.9], ["#3a2414", 0.8], ["#8a8078", 1.1], [K2, 0.6], ["#7a5a34", 1]],
  ote: [[K1, 0.6], [K3, 0.9], [K2, 0.4], [null, 0, K3], ["#6a625a", 0.9], [K1, 0.3]],
}, TEN = { eu: ["#e8c4a4", "#e0b492", "#dcae8a"], rus: ["#e8c4a4", "#e0b492", "#dcae8a"], ote: ["#d6a47e", "#c98f66", "#dcae88", "#b97c54"] };

const VUR = [[-0.2, -0.93], [-0.03, -1.07], [0.21, -0.965], [0.27, -0.54]];   // kılıç tutan elin yolu
const geriDirsek = (sx, sy, hx, hy, a, b) => { const dx = hx - sx, dy = hy - sy, d = Math.min((a + b) * 0.99, Math.hypot(dx, dy)), m = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - m * m)), ux = dx / d, uy = dy / d; return [sx + ux * m + uy * h, sy + uy * m - ux * h, sx + ux * d, sy + uy * d]; };   // dirsek arkada, aşağıda
function bas(c, x, y, r, o, cult) {
  const no = Math.abs(Math.round(o.no || 0)), S = SAKAL[cult === "tatar" || cult === "kir" ? "ote" : cult] || SAKAL.ote, [sk, boy, by] = o.sakal === false ? [null, 0, ""] : typeof o.sakal === "string" ? [o.sakal, 0.6] : S[no % S.length], T = TEN[cult] || TEN.ote, ten = o.ten || T[(no * 7 + 1) % T.length], m = c.getTransform(), R = r * Math.hypot(m.a, m.b);
  c.save(); if (cult === "osm") baslikArkasi(c, "bork", x, y, r, { don: PSI });
  if (R > 2.4) basCiz(c, x, y, r, { skin: ten, beard: sk, beardLen: boy, biyik: by, hat: "sarik" }, PSI, { t: 0.6, sd: no % 12 });
  else { c.fillStyle = ten; c.beginPath(); c.ellipse(x, y, r * 0.96, r * 1.12, 0, 0, TAU); c.fill(); if (sk || by) { c.fillStyle = sk || by; c.beginPath(); c.ellipse(x + r * 0.2, y + r * (sk ? 0.72 : 0.5), r * (sk ? 0.74 : 0.5), r * (sk ? 0.56 : 0.16), 0, 0, TAU); c.fill(); } }
  c.translate(x, y); BAS[cult](c, r); c.restore();
}

// s: boy (başlık hariç) · o: { cult, t, walk 0..1, silah: "mizrak"|"kilic"|"zulfikar"|"yok", vur: 0..1 kılıcın inişi (verilmezse kılıç omuzda), trim, ata: at üstünde, no: kimliği (yüzü) }
function ciz(ctx, s, robe, o, faz, W) {
  const cult = BAS[o.cult] ? o.cult : "eu", sil = o.silah || "mizrak", A = faz * TAU, ph = Math.sin(A), frenk = cult === "eu" || cult === "rus";
  const line = ton(robe, 0.5), skin = o.ten || "#d6a47e", dk = ton(robe, 0.74), lw = Math.max(0.45, s * 0.0085), salvar = o.salvar || (frenk ? ton(robe, 0.6) : "#d8ccb0"), cizme = o.cizme || (frenk ? "#3e2c20" : "#8a3424"), cizmeL = ton(cizme, 0.55);
  ctx.lineJoin = ctx.lineCap = "round"; ctx.translate(0, -Math.abs(Math.cos(A)) * W * s * 0.012);
  const parca = (fn, fill, ln = line) => { ctx.beginPath(); fn(); ctx.strokeStyle = ln; ctx.lineWidth = lw * 2; ctx.stroke(); ctx.fillStyle = fill; ctx.fill(); };
  // bacaklar: uzak olan koyu; diz öne bükülür, ayak yere düz
  const bacak = (k, fill, ciz) => {
    const a = A + (k > 0 ? 0 : Math.PI), u = Math.sin(a) * W, kalk = Math.max(0, Math.cos(a)) * W, hx = k * s * 0.036, hy = -s * 0.47, ax = hx + s * (0.012 + u * 0.135), ay = -s * (0.045 + kalk * 0.055), L = s * 0.222, dx = ax - hx, dy = ay - hy, d = Math.min(L * 1.995, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, L * L - d * d / 4)), mx = (hx + ax) / 2 + dy / d * h * 1, my = (hy + ay) / 2 - dx / d * h, sg = ton(fill, 0.6);
    const kx = mx, ky = my;
    parca(() => { kapsul(ctx, hx, hy, s * 0.07, kx, ky, s * 0.054); kapsul(ctx, kx, ky, s * 0.052, kx + (ax - kx) * 0.62, ky + (ay - ky) * 0.62, s * 0.041); }, fill, sg);
    parca(() => { kapsul(ctx, kx + (ax - kx) * 0.42, ky + (ay - ky) * 0.42, s * 0.039, ax, ay - s * 0.006, s * 0.028); }, ciz, cizmeL);
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(u < 0 && kalk > 0.05 ? 0.5 * kalk : -0.16 * kalk); parca(() => { ctx.moveTo(-s * 0.033, -s * 0.03); ctx.lineTo(s * 0.03, -s * 0.032); ctx.quadraticCurveTo(s * 0.05, s * 0.008, s * 0.1, s * 0.016); ctx.quadraticCurveTo(s * 0.118, s * 0.022, s * 0.112, s * 0.045); ctx.lineTo(-s * 0.036, s * 0.045); ctx.quadraticCurveTo(-s * 0.046, s * 0.006, -s * 0.033, -s * 0.03); ctx.closePath(); }, ciz, cizmeL); ctx.restore();
  };
  if (!o.ata) { bacak(-1, ton(salvar, 0.8), ton(cizme, 0.78)); bacak(1, salvar, cizme); }
  else {   // at üstünde: baldır dizden aşağı, çizme üzengide
    parca(() => { ctx.moveTo(s * 0.215, -s * 0.3); ctx.quadraticCurveTo(s * 0.216, -s * 0.2, s * 0.176, -s * 0.105); ctx.quadraticCurveTo(s * 0.2, -s * 0.076, s * 0.262, -s * 0.07); ctx.quadraticCurveTo(s * 0.276, -s * 0.058, s * 0.266, -s * 0.046); ctx.lineTo(s * 0.108, -s * 0.046); ctx.quadraticCurveTo(s * 0.104, -s * 0.2, s * 0.13, -s * 0.3); ctx.closePath(); }, cizme, cizmeL);
    ctx.strokeStyle = "#c8ccd2"; ctx.lineWidth = Math.max(0.7, s * 0.014); ctx.beginPath(); ctx.moveTo(s * 0.13, -s * 0.034); ctx.lineTo(s * 0.23, -s * 0.034); ctx.stroke();
  }
  const SY = -s * 0.745, LU = s * 0.17, LF = s * 0.16, R = [s * 0.05, s * 0.039, s * 0.033], el = { skin, len: s * 0.082, simple: true, pose: "fist" };
  // uzak kol
  const uz = sil === "mizrak" ? [s * 0.19, -s * 0.47] : [s * (0.1 - ph * W * 0.12), -s * 0.45];
  kol(ctx, [s * 0.062, SY, ...dirsek(s * 0.062, SY, uz[0], uz[1], LU, LF, 0)], R, { fill: dk, line, lw, hand: el, shade: false });
  // gövde: omuzdan dizin üstüne dolama; belde kuşak
  const et = ph * W * s * 0.012, fab = kumas(ctx, robe, -s * 0.15, s * 0.15), K = k => s * k;
  const gov = o.ata ? () => { ctx.moveTo(-s * 0.035, -s * 0.806); ctx.bezierCurveTo(-s * 0.1, -s * 0.8, -s * 0.122, -s * 0.745, -s * 0.117, -s * 0.66); ctx.quadraticCurveTo(-s * 0.1, -s * 0.54, -s * 0.104, -s * 0.48); ctx.quadraticCurveTo(-s * 0.14, -s * 0.36, -s * 0.22, -s * 0.24); ctx.quadraticCurveTo(-s * 0.1, -s * 0.19, s * 0.04, -s * 0.22); ctx.quadraticCurveTo(s * 0.15, -s * 0.21, s * 0.226, -s * 0.235); ctx.quadraticCurveTo(s * 0.262, -s * 0.32, s * 0.21, -s * 0.38); ctx.quadraticCurveTo(s * 0.16, -s * 0.44, s * 0.106, -s * 0.48); ctx.quadraticCurveTo(s * 0.122, -s * 0.58, s * 0.122, -s * 0.67); ctx.bezierCurveTo(s * 0.122, -s * 0.76, s * 0.1, -s * 0.8, s * 0.055, -s * 0.806); ctx.closePath(); }
    : () => { ctx.moveTo(K(-0.035), K(-0.806)); ctx.bezierCurveTo(K(-0.1), K(-0.8), K(-0.118), K(-0.745), K(-0.114), K(-0.67)); ctx.quadraticCurveTo(K(-0.096), K(-0.56), K(-0.094), K(-0.49)); ctx.quadraticCurveTo(K(-0.12), K(-0.38), K(-0.148) + et, K(-0.268)); ctx.quadraticCurveTo(0, K(-0.236), K(0.15) + et, K(-0.27)); ctx.quadraticCurveTo(K(0.122), K(-0.39), K(0.104), K(-0.49)); ctx.quadraticCurveTo(K(0.118), K(-0.58), K(0.12), K(-0.67)); ctx.bezierCurveTo(K(0.12), K(-0.76), K(0.1), K(-0.8), K(0.055), K(-0.806)); ctx.closePath(); };
  const boyun = ton(skin, 0.86); ctx.fillStyle = boyun; ctx.beginPath(); ctx.moveTo(-s * 0.024, -s * 0.87); ctx.lineTo(s * 0.046, -s * 0.87); ctx.lineTo(s * 0.06, -s * 0.79); ctx.lineTo(-s * 0.042, -s * 0.79); ctx.closePath(); ctx.fill();
  parca(gov, fab);
  ctx.strokeStyle = o.trim || ton(robe, 1.32); ctx.lineWidth = s * 0.018; ctx.beginPath(); ctx.moveTo(s * 0.036, -s * 0.8); if (o.ata) { ctx.quadraticCurveTo(s * 0.072, -s * 0.6, s * 0.066, -s * 0.5); ctx.moveTo(s * 0.222, -s * 0.246); ctx.quadraticCurveTo(s * 0.12, -s * 0.222, s * 0.04, -s * 0.232); } else ctx.bezierCurveTo(s * 0.066, -s * 0.66, s * 0.058, -s * 0.5, s * 0.074 + et, -s * 0.262); ctx.stroke();
  if (s > 24) { ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.beginPath(); if (o.ata) { ctx.moveTo(s * 0.03, -s * 0.44); ctx.quadraticCurveTo(s * 0.13, -s * 0.38, s * 0.2, -s * 0.27); ctx.moveTo(-s * 0.06, -s * 0.44); ctx.quadraticCurveTo(-s * 0.03, -s * 0.34, -s * 0.08, -s * 0.23); } else { ctx.moveTo(-s * 0.05, -s * 0.46); ctx.quadraticCurveTo(-s * 0.064, -s * 0.36, -s * 0.088 + et, -s * 0.262); ctx.moveTo(s * 0.004, -s * 0.46); ctx.lineTo(s * 0.002 + et, -s * 0.25); } ctx.stroke(); ctx.restore(); }
  ctx.strokeStyle = o.kusak || "#c9a24a"; ctx.lineWidth = s * 0.042; ctx.lineCap = "butt"; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.5); ctx.quadraticCurveTo(0, -s * 0.478, s * 0.108, -s * 0.5); ctx.stroke(); ctx.lineCap = "round";
  bas(ctx, s * 0.014, -s * 0.91, s * 0.073, o, cult);
  // yakın kol ve silah
  const v = o.vur, q = v == null ? 0 : Math.max(0, Math.min(1, v)), iz = VUR[Math.min(2, Math.floor(q * 3))], son = VUR[Math.min(3, Math.floor(q * 3) + 1)], u = Math.min(1, q * 3 - Math.min(2, Math.floor(q * 3)));
  const hed = sil === "mizrak" ? [s * 0.2, -s * 0.6] : sil === "yok" ? [-s * 0.02 + ph * W * s * 0.14, -s * 0.44] : v == null ? [s * 0.19, -s * 0.52] : [s * (iz[0] + (son[0] - iz[0]) * u), s * (iz[1] + (son[1] - iz[1]) * u)];   // savrulan kılıç başın arkasından tepeye, oradan öne iner; kol yüzün önünde durmaz
  const KK = v != null && sil !== "mizrak" && sil !== "yok" && q < 0.55 ? geriDirsek(-s * 0.03, SY, hed[0], hed[1], LU, LF) : dirsek(-s * 0.03, SY, hed[0], hed[1], LU, LF, 0), hx = KK[2], hyy = KK[3];
  if (sil === "mizrak") {
    ctx.strokeStyle = "#4a3320"; ctx.lineWidth = Math.max(1, s * 0.021); ctx.beginPath(); ctx.moveTo(hx + s * 0.012, -s * 0.06); ctx.lineTo(hx + s * 0.052, -s * 1.4); ctx.stroke(); ctx.strokeStyle = "rgba(214,170,110,.5)"; ctx.lineWidth = Math.max(0.5, s * 0.007); ctx.stroke();
    ctx.fillStyle = "#d8dde2"; ctx.strokeStyle = "#5a626c"; ctx.lineWidth = Math.max(0.4, s * 0.006); ctx.beginPath(); ctx.moveTo(hx + s * 0.058, -s * 1.56); ctx.quadraticCurveTo(hx + s * 0.092, -s * 1.46, hx + s * 0.064, -s * 1.39); ctx.lineTo(hx + s * 0.042, -s * 1.39); ctx.quadraticCurveTo(hx + s * 0.018, -s * 1.46, hx + s * 0.058, -s * 1.56); ctx.fill(); ctx.stroke();
  } else if (sil !== "yok") {   // kılıç: hafif kavisli kilij; Zülfikâr'ın ucu çatal
    ctx.save(); ctx.translate(hx, hyy); ctx.rotate(v == null ? -1.36 : -2.2 + q * 2.5);
    const L = s * (sil === "zulfikar" ? 0.64 : 0.54), g = s * 0.018; ctx.fillStyle = "#e4e9ee"; ctx.strokeStyle = "#5a626c"; ctx.lineWidth = Math.max(0.4, s * 0.007); ctx.beginPath(); ctx.moveTo(0, -g);
    if (sil === "zulfikar") { ctx.lineTo(L * 0.62, -g * 1.5); ctx.quadraticCurveTo(L * 0.85, -g * 3.2, L, -g * 4.4); ctx.quadraticCurveTo(L * 0.86, -g * 0.8, L * 0.72, 0); ctx.quadraticCurveTo(L * 0.86, g * 0.8, L, g * 4.4); ctx.quadraticCurveTo(L * 0.85, g * 3.2, L * 0.62, g * 1.5); ctx.lineTo(0, g); }
    else { ctx.quadraticCurveTo(L * 0.6, -g * 0.2, L, -g * 3.4); ctx.quadraticCurveTo(L * 0.66, g * 2.4, 0, g); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#c9a24a"; ctx.fillRect(-s * 0.009, -s * 0.045, s * 0.02, s * 0.09); ctx.fillStyle = "#3a2414"; ctx.fillRect(-s * 0.075, -s * 0.014, s * 0.075, s * 0.028); ctx.restore();
  }
  kol(ctx, [-s * 0.03, SY, ...KK], R, { fill: fab, line, lw, fuse: () => { ctx.beginPath(); gov(); }, hand: el, shade: s > 60 });
  return [hx, hyy];
}

// ---------- kalıp: küçük boyda her poz bir kez boyanır
const KALIP = new Map(), SOL = 0.62, UST = 1.68, SAG = 0.9, ALT = 0.1;
export function asker(ctx, x, y, s, robe, o = {}) {
  const t = o.t || 0, W = Math.round((o.walk || 0) * 2) / 2, m = ctx.getTransform(), k = Math.hypot(m.a, m.b), f = W ? ((Math.round(t * 9 / TAU * KARE) % KARE) + KARE) % KARE : 0, v = o.vur == null ? null : Math.round(Math.max(0, Math.min(1, o.vur)) * 8) / 8;
  if (s * k > 150 || !(s * k > 1)) { ctx.save(); ctx.translate(x, y); const e = ciz(ctx, s, robe, o, W ? t * 9 / TAU : 0, o.walk || 0); ctx.restore(); return { x: x + e[0], y: y + e[1] }; }
  const S = Math.max(6, Math.round(s * k)), ak = [S, robe, o.cult, o.silah, (o.no || 0) % 12, o.ata ? 1 : 0, W, f, v, o.trim, o.kusak, o.salvar, o.sakal, o.ten].join("|"); let q = KALIP.get(ak);
  if (!q) {
    const cv = document.createElement("canvas"); cv.width = Math.ceil(S * (SOL + SAG)); cv.height = Math.ceil(S * (UST + ALT)); const g = cv.getContext("2d"); g.translate(S * SOL, S * UST); const e = ciz(g, S, robe, { ...o, vur: v }, f / KARE, W);
    if (KALIP.size > 420) { let n = 90; for (const a of KALIP.keys()) { KALIP.delete(a); if (!--n) break; } } KALIP.set(ak, q = { cv, e: [e[0] / S, e[1] / S] });
  }
  ctx.drawImage(q.cv, x - s * SOL, y - s * UST, q.cv.width / S * s, q.cv.height / S * s);
  return { x: x + q.e[0] * s, y: y + q.e[1] * s };
}
