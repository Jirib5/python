// Akan hayat: mekânlarda arka planda hep bir şeyler olur. İnsanlar yürür, konuşur, çalışır;
// kuşlar uçar, su halkalanır. Burada figürler ve konuşma balonları var; mekânlar flat.js'te.
import { _t } from "./i18n.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const wrap = (v, a, b) => a + (((v - a) % (b - a)) + (b - a)) % (b - a);
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pingpong = (t, a, b) => { const k = (t % 2 < 1 ? t % 2 : 2 - t % 2); return a + (b - a) * k; };

// Ayakta bir insan: omuzlu kaftan, iç entari, kuşak, dirsekli iki kol, eller, pabuçlar, yüz ve başlık.
// o.act: stand | walk | talk | carry | bend · o.dir: 1 sağa, -1 sola · o.hat: sarik | bork | yasmak | takke | kavuk | none
// o.beard: sakal rengi · o.trim: kaftan şeridi · o.sash: kuşak · o.inner: iç entari · o.armTo: [x, y] sağ elin gideceği yer (s birimi)
export function person(ctx, x, y, s, o = {}) {
  const t = o.t || 0, robe = o.robe || "#5a3a2a", skin = o.skin || "#d9a882", sd = o.seed || 0, line = shadeHex(robe, 0.55);
  const inner = o.inner || "#efe3c8", detail = s >= 46;
  ctx.save(); ctx.translate(x, y); ctx.scale(o.dir || 1, 1); ctx.lineCap = "round"; ctx.lineJoin = "round";
  E(ctx, "rgba(0,0,0,.22)", 0, 0, s * 0.2, s * 0.035);
  const amp = o.amp ?? 1, moving = o.act === "walk" || o.act === "carry";
  const ph = t * 6.5, walk = moving ? Math.sin(ph) * amp : 0;
  const bob = moving ? (1 - Math.cos(ph * 2)) * 0.5 * s * 0.016 * amp : Math.sin(t * 1.3 + sd) * s * 0.003;
  // bacaklar ve pabuçlar (eteğin altından görünür)
  const pabuc = o.shoe || "#7a2a1e", leg = shadeHex(inner, 0.8);
  const foot = (side, p) => {
    const sw = moving ? Math.sin(p) * amp : 0, lift = moving ? Math.max(0, Math.cos(p)) * amp : 0;
    const fx = side * s * 0.045 + sw * s * 0.09, fy = -lift * s * 0.03;
    ctx.strokeStyle = leg; ctx.lineWidth = s * 0.045; ctx.beginPath(); ctx.moveTo(side * s * 0.04, -s * 0.12 - bob); ctx.lineTo(fx, fy - s * 0.02); ctx.stroke();
    ctx.fillStyle = pabuc; ctx.beginPath(); ctx.ellipse(fx + s * 0.022, fy - s * 0.012, s * 0.042, s * 0.017, 0, 0, TAU); ctx.fill();
  };
  foot(-1, ph); foot(1, ph + Math.PI);
  ctx.translate(0, -bob); if (moving) ctx.rotate(0.03 * amp);
  if (o.act === "bend") { ctx.translate(0, -s * 0.42); ctx.rotate(0.24 + Math.sin(t * 2.2) * 0.05); ctx.translate(0, s * 0.42); }   // belden eğilir
  const sh = -s * 0.8, hem = -s * 0.1;   // omuz ve etek hizası
  // kol: omuzdan dirseğe, dirsekten ele; geniş yen, el
  const arm = (sx, sy, ex, ey, hx, hy, back) => {
    const c = back ? shadeHex(robe, 0.82) : robe;
    for (const [w, col] of [[s * 0.075, line], [s * 0.06, c]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(hx, hy); ctx.stroke(); }
    E(ctx, back ? shadeHex(skin, 0.9) : skin, hx, hy, s * 0.026, s * 0.024);
  };
  // arka kol (gövdenin arkasında)
  const swing = moving ? -walk * 0.5 : Math.sin(t * 0.8 + sd) * 0.03;
  arm(-s * 0.12, sh + s * 0.04, -s * 0.15 + swing * s * 0.12, sh + s * 0.2, -s * 0.13 + swing * s * 0.22, sh + s * 0.36, true);
  // kaftan: omuzlar yuvarlak, etek genişler
  ctx.fillStyle = robe; ctx.strokeStyle = line; ctx.lineWidth = Math.max(1, s * 0.012);
  ctx.beginPath(); ctx.moveTo(-s * 0.05, sh - s * 0.02); ctx.quadraticCurveTo(-s * 0.13, sh - s * 0.01, -s * 0.14, sh + s * 0.08);
  ctx.lineTo(-s * 0.18 - walk * s * 0.02, hem); ctx.quadraticCurveTo(0, hem + s * 0.025, s * 0.18 - walk * s * 0.02, hem);
  ctx.lineTo(s * 0.14, sh + s * 0.08); ctx.quadraticCurveTo(s * 0.13, sh - s * 0.01, s * 0.05, sh - s * 0.02); ctx.closePath(); ctx.fill(); ctx.stroke();
  // gölge: bir yanı koyu
  ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.beginPath(); ctx.moveTo(s * 0.07, sh); ctx.quadraticCurveTo(s * 0.13, sh, s * 0.14, sh + s * 0.08); ctx.lineTo(s * 0.18 - walk * s * 0.02, hem); ctx.lineTo(s * 0.1, hem + s * 0.01); ctx.closePath(); ctx.fill();
  // iç entari (V yaka ve önden görünen şerit), ön şeritler, kuşak
  ctx.fillStyle = inner; ctx.beginPath(); ctx.moveTo(-s * 0.045, sh - s * 0.015); ctx.lineTo(s * 0.045, sh - s * 0.015); ctx.lineTo(s * 0.03, hem + s * 0.01); ctx.lineTo(-s * 0.03, hem + s * 0.01); ctx.closePath(); ctx.fill();
  const tr = o.trim || shadeHex(robe, 1.35);
  ctx.strokeStyle = tr; ctx.lineWidth = Math.max(1, s * 0.012);
  ctx.beginPath(); ctx.moveTo(-s * 0.045, sh - s * 0.015); ctx.lineTo(-s * 0.03, hem + s * 0.01); ctx.moveTo(s * 0.045, sh - s * 0.015); ctx.lineTo(s * 0.03, hem + s * 0.01); ctx.stroke();
  if (detail) for (let i = 0; i < 4; i++) E(ctx, tr, 0, sh + s * (0.07 + i * 0.07), s * 0.01, s * 0.01);
  const sash = o.sash || shadeHex(robe, 0.7);
  ctx.fillStyle = sash; ctx.fillRect(-s * 0.145, -s * 0.5, s * 0.29, s * 0.04);
  if (detail) { ctx.fillStyle = shadeHex(sash, 0.7); ctx.fillRect(-s * 0.145, -s * 0.465, s * 0.29, s * 0.006); }
  // ön kol: duruma göre
  let hx, hy, ex, ey;
  if (o.armTo) { hx = o.armTo[0] * s; hy = o.armTo[1] * s; ex = (s * 0.14 + hx) / 2 + s * 0.05; ey = (sh + hy) / 2 + s * 0.06; }
  else if (o.act === "talk") {   // el göğüs hizasına ağır ağır kalkar, iner
    const g = Math.max(0, Math.sin(t * 0.9 + sd)), gg = g * g * (3 - 2 * g);
    ex = s * (0.17 + gg * 0.02); ey = sh + s * (0.22 - gg * 0.04); hx = s * (0.14 + gg * 0.08); hy = sh + s * (0.38 - gg * 0.2);
  } else if (o.act === "carry") { ex = s * 0.18; ey = sh + s * 0.2; hx = s * 0.2; hy = sh + s * 0.32; }
  else if (o.act === "bend") { const k = Math.sin(t * 4) * 0.5; ex = s * 0.16; ey = sh + s * 0.22; hx = s * (0.12 + k * 0.06); hy = sh + s * 0.42; }
  else { ex = s * 0.155 + walk * s * 0.03; ey = sh + s * 0.2; hx = s * 0.14 + walk * s * 0.1; hy = sh + s * 0.36; }
  if (o.act === "carry") { // testi ya da sepet, elin altında
    ctx.fillStyle = o.item || "#9a6a3a"; ctx.beginPath(); ctx.ellipse(hx + s * 0.03, hy + s * 0.07, s * 0.07, s * 0.085, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = shadeHex(o.item || "#9a6a3a", 0.6); ctx.lineWidth = Math.max(1, s * 0.01); ctx.stroke();
  }
  arm(s * 0.12, sh + s * 0.04, ex, ey, hx, hy, false);
  if (o.sword) { const a = -1.2 + (o.act === "talk" ? Math.sin(t * 3 + sd) * 0.7 : 0); ctx.strokeStyle = "#dfe4ea"; ctx.lineWidth = Math.max(1, s * 0.022); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(a) * s * 0.45, hy + Math.sin(a) * s * 0.45); ctx.stroke(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = Math.max(1, s * 0.02); ctx.beginPath(); ctx.moveTo(hx - s * 0.03, hy + s * 0.02); ctx.lineTo(hx + s * 0.03, hy - s * 0.02); ctx.stroke(); }
  // boyun ve baş
  const hc = -s * 0.905, hr = s * 0.072, fx = s * 0.01;
  ctx.fillStyle = shadeHex(skin, 0.88); ctx.fillRect(-s * 0.025, sh - s * 0.05, s * 0.05, s * 0.05);
  const hat = o.hat || "sarik";
  if (hat === "yasmak") {   // başörtüsü yüzü çevreler, omuzlara iner
    ctx.fillStyle = o.veil || "#efe6d6"; ctx.beginPath(); ctx.moveTo(-s * 0.09, hc - s * 0.02); ctx.quadraticCurveTo(-s * 0.1, sh + s * 0.0, -s * 0.13, sh + s * 0.06);
    ctx.quadraticCurveTo(0, sh + s * 0.1, s * 0.13, sh + s * 0.06); ctx.quadraticCurveTo(s * 0.1, sh + s * 0.0, s * 0.09, hc - s * 0.02); ctx.quadraticCurveTo(0, hc - s * 0.15, -s * 0.09, hc - s * 0.02); ctx.fill();
  }
  E(ctx, skin, fx, hc, hr, hr * 1.13);
  if (detail) {   // göz, kaş, burun, yanak, ağız
    const ex2 = s * 0.016;
    for (const k of [-1, 1]) { E(ctx, "#2a1a12", fx + ex2 + k * s * 0.026, hc - s * 0.006, s * 0.0075, s * 0.0095); ctx.strokeStyle = o.brow || "#4a2e1e"; ctx.lineWidth = Math.max(1, s * 0.007); ctx.beginPath(); ctx.moveTo(fx + ex2 + k * s * 0.013, hc - s * 0.026); ctx.lineTo(fx + ex2 + k * s * 0.04, hc - s * 0.022); ctx.stroke(); }
    ctx.strokeStyle = shadeHex(skin, 0.72); ctx.lineWidth = Math.max(1, s * 0.007); ctx.beginPath(); ctx.moveTo(fx + ex2 * 1.6, hc); ctx.lineTo(fx + ex2 * 1.6 + s * 0.008, hc + s * 0.02); ctx.stroke();
    E(ctx, "rgba(200,110,90,.2)", fx + ex2 - s * 0.038, hc + s * 0.02, s * 0.013, s * 0.008); E(ctx, "rgba(200,110,90,.2)", fx + ex2 + s * 0.038, hc + s * 0.02, s * 0.013, s * 0.008);
  } else { E(ctx, "#2a1a12", fx + s * 0.03, hc - s * 0.005, Math.max(0.8, s * 0.008), Math.max(0.8, s * 0.008)); }
  if (o.beard) {
    ctx.fillStyle = o.beard; ctx.beginPath(); ctx.moveTo(fx - hr * 0.95, hc + s * 0.005);
    ctx.quadraticCurveTo(fx - hr * 0.85, hc + s * 0.1, fx + s * 0.015, hc + s * 0.115); ctx.quadraticCurveTo(fx + hr * 0.85, hc + s * 0.1, fx + hr * 0.95, hc + s * 0.005);
    ctx.quadraticCurveTo(fx + s * 0.04, hc + s * 0.05, fx + s * 0.015, hc + s * 0.045); ctx.quadraticCurveTo(fx - s * 0.02, hc + s * 0.05, fx - hr * 0.95, hc + s * 0.005); ctx.fill();
  }
  if (detail) {
    const talkM = o.act === "talk" ? Math.abs(Math.sin(t * 7 + sd)) * (Math.sin(t * 0.9 + sd) > 0 ? 1 : 0.25) : 0;
    E(ctx, "#8a3a30", fx + s * 0.018, hc + s * 0.043, s * 0.014, s * (0.003 + 0.007 * talkM));
  }
  // başlık
  if (hat === "sarik" || hat === "kavuk") {
    const big = hat === "kavuk", W = s * (big ? 0.11 : 0.095), H = s * (big ? 0.1 : 0.06), cy = hc - s * (big ? 0.11 : 0.085);
    if (o.hatColor !== "none") E(ctx, o.hatColor || "#a8452f", fx, cy - H * 0.6, W * 0.45, H * 0.6);
    E(ctx, "#f4efe4", fx, cy, W, H);
    if (detail) { ctx.strokeStyle = "#c8baa0"; ctx.lineWidth = Math.max(1, s * 0.007); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(fx, cy + i * H * 0.3, W * 0.96, H * 0.45, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); } }
  } else if (hat === "bork") {   // yeniçeri börkü: uzun, arkaya kıvrılan yatırma, altın alınlık
    ctx.fillStyle = "#f0e8d8"; ctx.strokeStyle = "#c8baa0"; ctx.lineWidth = Math.max(1, s * 0.007);
    ctx.beginPath(); ctx.moveTo(fx - s * 0.075, hc - s * 0.06); ctx.lineTo(fx + s * 0.075, hc - s * 0.06); ctx.lineTo(fx + s * 0.05, hc - s * 0.2);
    ctx.quadraticCurveTo(fx - s * 0.02, hc - s * 0.24, fx - s * 0.09, hc - s * 0.14); ctx.quadraticCurveTo(fx - s * 0.13, hc - s * 0.04, fx - s * 0.12, hc + s * 0.03); ctx.lineTo(fx - s * 0.085, hc - s * 0.04); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#c9a24a"; ctx.fillRect(fx - s * 0.078, hc - s * 0.08, s * 0.156, s * 0.026);
    if (o.plume) E(ctx, o.plume, fx + s * 0.03, hc - s * 0.11, s * 0.014, s * 0.04);
  } else if (hat === "yasmak") {
    ctx.fillStyle = o.veil || "#efe6d6"; ctx.beginPath(); ctx.moveTo(fx - hr * 1.08, hc + s * 0.01); ctx.quadraticCurveTo(fx - hr * 1.15, hc - s * 0.1, fx, hc - s * 0.105);
    ctx.quadraticCurveTo(fx + hr * 1.15, hc - s * 0.1, fx + hr * 1.08, hc + s * 0.01); ctx.lineTo(fx + hr * 0.95, hc - s * 0.045); ctx.quadraticCurveTo(fx, hc - s * 0.085, fx - hr * 0.95, hc - s * 0.045); ctx.closePath(); ctx.fill();
    if (detail && o.hotoz !== false) { ctx.fillStyle = o.hotoz || "#a8452f"; ctx.fillRect(fx - s * 0.045, hc - s * 0.15, s * 0.09, s * 0.05); ctx.fillStyle = "#E8C27A"; ctx.fillRect(fx - s * 0.05, hc - s * 0.105, s * 0.1, s * 0.01); }
  } else if (hat === "takke") {
    ctx.fillStyle = o.hatColor || "#6a4a2a"; ctx.beginPath(); ctx.ellipse(fx, hc - s * 0.055, hr * 1.02, s * 0.05, 0, Math.PI, TAU); ctx.fill();
  }
  if (o.plume && hat !== "bork") { E(ctx, o.plume, fx + s * 0.035, hc - s * 0.2, s * 0.016, s * 0.055); E(ctx, "#E8C27A", fx + s * 0.035, hc - s * 0.15, s * 0.011, s * 0.011); }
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

