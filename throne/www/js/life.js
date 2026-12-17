// Akan hayat: mekânlarda arka planda hep bir şeyler olur. İnsanlar yürür, konuşur, çalışır;
// kuşlar uçar, su halkalanır. Burada figürler ve konuşma balonları var; mekânlar flat.js'te.
import { _t } from "./i18n.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pingpong = (t, a, b) => { const k = (t % 2 < 1 ? t % 2 : 2 - t % 2); return a + (b - a) * k; };

// İnce, ayakta bir insan. o.act: walk | talk | bend | carry | stand · o.dir: 1 sağa, -1 sola
export function person(ctx, x, y, s, o = {}) {
  const t = o.t || 0, robe = o.robe || "#5a3a2a", dark = o.dark || "rgba(20,10,6,.7)", skin = o.skin || "#d9a882";
  ctx.save(); ctx.translate(x, y); ctx.scale(o.dir || 1, 1);
  E(ctx, "rgba(0,0,0,.25)", 0, 0, s * 0.22, s * 0.04);
  if (o.act === "bend") ctx.rotate(0.32 + Math.sin(t * 2.2) * 0.08);
  const amp = o.amp ?? 1, moving = o.act === "walk" || o.act === "carry";
  const walk = moving ? Math.sin(t * 6.5) * amp : 0;
  const bob = moving ? (1 - Math.cos(t * 13)) * 0.5 * s * 0.018 * amp : Math.sin(t * 1.3 + (o.seed || 0)) * s * 0.004;
  ctx.translate(0, -bob);
  if (moving) ctx.rotate(0.035 * amp);   // yürürken hafif öne eğilir
  // bacaklar: kalça → diz → ayak; diz adımla bükülür
  ctx.strokeStyle = dark; ctx.lineWidth = s * 0.07; ctx.lineCap = "round"; ctx.lineJoin = "round";
  const leg = (side, ph) => {
    const sw = Math.sin(ph) * amp, lift = Math.max(0, Math.cos(ph)) * amp;
    const kx = side * s * 0.03 + sw * s * 0.06 + lift * s * 0.02, ky = -s * 0.16 - lift * s * 0.03;
    ctx.beginPath(); ctx.moveTo(side * s * 0.03, -s * 0.32); ctx.lineTo(kx, ky); ctx.lineTo(side * s * 0.04 + sw * s * 0.1, -lift * s * 0.025); ctx.stroke();
  };
  if (moving) { leg(-1, t * 6.5); leg(1, t * 6.5 + Math.PI); }
  else { ctx.beginPath(); ctx.moveTo(-s * 0.03, -s * 0.32); ctx.lineTo(-s * 0.04, 0); ctx.moveTo(s * 0.03, -s * 0.32); ctx.lineTo(s * 0.04, 0); ctx.stroke(); }
  // kaftan: düz renk, ince koyu kontur (haritadaki gibi sade)
  ctx.fillStyle = robe; ctx.beginPath();
  ctx.moveTo(-s * 0.09, -s * 0.86); ctx.quadraticCurveTo(-s * 0.13, -s * 0.84, -s * 0.12, -s * 0.7); ctx.lineTo(-s * 0.16, -s * 0.18);
  ctx.quadraticCurveTo(walk * s * 0.03, -s * 0.15 - Math.abs(walk) * s * 0.01, s * 0.16, -s * 0.18); ctx.lineTo(s * 0.12, -s * 0.7); ctx.quadraticCurveTo(s * 0.13, -s * 0.84, s * 0.09, -s * 0.86); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shadeHex(robe, 0.55); ctx.lineWidth = Math.max(0.8, s * 0.014); ctx.stroke();
  if (o.trim) { ctx.strokeStyle = o.trim; ctx.lineWidth = Math.max(1, s * 0.012); ctx.beginPath(); ctx.moveTo(s * 0.02, -s * 0.84); ctx.lineTo(s * 0.03, -s * 0.18); ctx.stroke(); }
  if (o.sash) { ctx.fillStyle = o.sash; ctx.fillRect(-s * 0.12, -s * 0.56, s * 0.24, s * 0.035); }
  // kollar
  const arm = o.act === "talk" ? Math.sin(t * 3 + (o.seed || 0)) * 0.6 : o.act === "bend" ? 0.9 + Math.sin(t * 4) * 0.4 : walk * 0.5;
  ctx.strokeStyle = robe; ctx.lineWidth = s * 0.06;
  const hx = o.armTo ? o.armTo[0] * s : s * 0.07 + Math.sin(arm) * s * 0.22, hy = o.armTo ? o.armTo[1] * s : -s * 0.8 + Math.cos(arm) * s * 0.26;
  ctx.beginPath(); ctx.moveTo(-s * 0.07, -s * 0.8); ctx.lineTo(-s * 0.07 - Math.sin(arm) * s * 0.12, -s * 0.8 + s * 0.27); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.07, -s * 0.8); ctx.lineTo(hx, hy); ctx.stroke();
  E(ctx, skin, hx, hy, s * 0.03, s * 0.03);
  if (o.sword) { const a = -1.2 + (o.act === "talk" ? Math.sin(t * 3 + (o.seed || 0)) * 0.7 : 0); ctx.strokeStyle = "#dfe4ea"; ctx.lineWidth = Math.max(1, s * 0.025); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * s * 0.45, hy + Math.sin(a) * s * 0.45); ctx.stroke(); }
  if (o.act === "carry") { // testi ya da sepet
    ctx.fillStyle = o.item || "#9a6a3a"; ctx.beginPath(); ctx.ellipse(s * 0.2, -s * 0.48, s * 0.07, s * 0.09, 0, 0, TAU); ctx.fill();
  }
  // baş ve başlık
  E(ctx, skin, 0, -s * 0.95, s * 0.07, s * 0.08);
  const hat = o.hat || "sarik";
  if (hat === "sarik") { E(ctx, "#f2ece0", 0, -s * 1.03, s * 0.1, s * 0.065); }
  else if (hat === "bork") { ctx.fillStyle = "#ece4d4"; ctx.beginPath(); ctx.moveTo(-s * 0.07, -s * 1.0); ctx.lineTo(s * 0.07, -s * 1.0); ctx.lineTo(s * 0.05, -s * 1.12); ctx.quadraticCurveTo(-s * 0.02, -s * 1.16, -s * 0.12, -s * 1.1); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#c9a24a"; ctx.fillRect(-s * 0.07, -s * 1.02, s * 0.14, s * 0.02); }
  else if (hat === "yasmak") { // başörtüsü yüzü çevreler, omuzlara iner
    ctx.fillStyle = o.veil || "#efe6d6"; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.94); ctx.quadraticCurveTo(-s * 0.11, -s * 1.1, 0, -s * 1.1); ctx.quadraticCurveTo(s * 0.11, -s * 1.1, s * 0.1, -s * 0.94);
    ctx.lineTo(s * 0.13, -s * 0.74); ctx.lineTo(-s * 0.13, -s * 0.74); ctx.closePath(); ctx.fill();
    E(ctx, skin, 0, -s * 0.95, s * 0.055, s * 0.065); }
  else if (hat === "takke") { E(ctx, o.hatColor || "#6a4a2a", 0, -s * 1.02, s * 0.075, s * 0.04); }
  if (o.plume) E(ctx, o.plume, s * 0.02, -s * 1.12, s * 0.018, s * 0.06);
  ctx.restore();
}

export function bubble(ctx, x, y, text, a, fs) {
  if (a <= 0 || !text) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = _t`italic 500 ${fs}px Spectral, Georgia, serif`;
  const tw = ctx.measureText(text).width, pw = tw + fs * 1.1, ph = fs * 1.7;
  const M = ctx.getTransform(), x0 = (0 - M.e) / M.a, x1 = (ctx.canvas.width - M.e) / M.a, pad = fs * 0.4;
  const bx = Math.max(x0 + pad, Math.min(x1 - pw - pad, x - pw / 2)), by = y - ph - fs * 0.5;
  ctx.fillStyle = "rgba(251,246,234,.95)"; ctx.strokeStyle = "rgba(90,60,30,.5)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, pw, ph, fs * 0.5) : ctx.rect(bx, by, pw, ph); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - fs * 0.3, by + ph); ctx.lineTo(x, by + ph + fs * 0.5); ctx.lineTo(x + fs * 0.3, by + ph); ctx.fill();
  ctx.fillStyle = "#3a2414"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(text, bx + fs * 0.55, by + ph / 2);
  ctx.restore();
}
// İki kişi sırayla konuşur: her cümle ~3,5 sn
export function chat(ctx, t, pairs, a, b, fs, seed = 0) {
  const n = Math.floor((t + seed) / 3.6), k = ((t + seed) % 3.6) / 3.6, al = k < 0.1 ? k / 0.1 : k > 0.88 ? (1 - k) / 0.12 : 1;
  const pair = pairs[Math.floor(n / 2) % pairs.length], who = n % 2 ? b : a;
  bubble(ctx, who[0], who[1], pair[n % 2], al, fs);
}
export function birds(ctx, x0, y0, n, s, t, dir = 1) {
  ctx.strokeStyle = "rgba(30,24,20,.6)"; ctx.lineWidth = Math.max(1, s * 0.12); ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const x = x0 - i * s * 2.4 * dir, y = y0 + Math.sin(i * 1.7) * s * 1.6, f = Math.sin(t * 9 + i) * s * 0.5;
    ctx.beginPath(); ctx.moveTo(x - s, y - f); ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.2, x, y); ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.2, x + s, y - f); ctx.stroke();
  }
}
export function motes(ctx, w, h, t, n = 16, a = 0.45) {
  for (let i = 0; i < n; i++) {
    const k = (t * 0.04 + rnd(i)) % 1, x = w * rnd(i + 11) + Math.sin(t * 0.7 + i) * 10;
    E(ctx, `rgba(255,228,170,${a * Math.sin(k * Math.PI)})`, x, h * (1 - k), 1.4, 1.4);
  }
}
export function shadeHex(hex, k) {
  const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
export const flicker = (t, i = 0) => 0.8 + 0.2 * Math.sin(t * 7 + i) * Math.sin(t * 3.3 + i * 2);

export const GARDEN_TALK = [
  [_t("Güller bu yıl geç açtı."), _t("Yusuf Usta'nın eli değdi mi açar.")],
  [_t("Valide hanım bahçeye inecek mi?"), _t("İkindiden sonra, dediler.")],
  [_t("Ulak geldi diyorlar…"), _t("Sus, duyan olur!")],
  [_t("Havuzun suyu ne serin."), _t("Dağdan gelir, kardeşim.")],
  [_t("Şehzademiz büyümüş maşallah."), _t("Babasına çekmiş.")],
];
export const YARD_TALK = [
  [_t("Nöbet kaçta değişiyor?"), _t("Akşam ezanından sonra.")],
  [_t("Kılıcını bilemişsin."), _t("Ferhad Ağa görse beğenir mi?")],
  [_t("Bali yine yayını kırmış!"), _t("Hep fazla geriyor o.")],
];
export const GATE_TALK = [
  [_t("Hacı Ömer'in sandıkları geldi."), _t("Bursa ipeği var mı?")],
  [_t("Arzuhalim kabul olur mu?"), _t("Kâtip efendiye götür.")],
  [_t("Kervan Bursa'dan geliyor."), _t("Yollar kurumuş, iyi.")],
];

