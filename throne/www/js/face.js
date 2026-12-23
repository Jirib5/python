// Yüz: göz (kırpar), kaş, burun, yanak, sakal ve bıyık, konuşurken açılıp kapanan ağız.
// Hem ayaktaki (life.js person) hem oturan (flat.js seated) insanlar bunu kullanır.
import { gozluk } from "./gozluk.js";
import { yuzEn } from "./sehzadeciz.js";
const TAU = Math.PI * 2;
const hx = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const shade = (h, k) => h[0] === "#" ? "rgb(" + hx(h).map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join(",") + ")" : h;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); ctx.fill(); };

// Göz renkleri: herkes birbirinden ayrılsın (kahve, ela, yeşil, gri-mavi, mavi, kehribar, koyu kahve, zeytin, kestane)
export const EYES = ["#6a4020", "#8c6a2e", "#4a7a40", "#5a7a96", "#3a6aa8", "#9a6420", "#4a2c18", "#6e7a38", "#7a4a2a", "#1a1210"];   // sonuncusu siyah (yalnızca adı verilenler: kâtip)
// tanınan kişilerin gözleri sabit ve yan yana gelenler birbirinden farklı
const EYE_OF = { sen: 1, anne: 2, ismihan: 4, kethuda: 0, baba: 6, murad: 3, sokollu: 5, hoca: 7, ferhad: 8, bali: 4, bostanci: 0, abdi: 1, katip: 9, omer: 2,
  ali: 5, dervis: 7, kadi: 6, alaybey: 2, subasi: 4, bayram: 8, tuccar: 3, yoruk: 1, muderris: 5, agop: 4, hizir: 7, ulak: 0, kerem: 2, huseyin: 6, hekim: 3, valide: 2, haseki: 4 };
export function eyeColor(key) {
  if (typeof key === "number") return EYES[Math.abs(Math.floor(key * 7.31)) % 9];
  if (EYE_OF[key] != null) return EYES[EYE_OF[key]];
  let h = 7; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
  return EYES[h % 9];
}
// Konuşma balonlarının sırası (life.js chat ile aynı saat): şu an kim konuşuyor? 0 = ilk kişi, 1 = ikinci, -1 = kimse
export const TALK_STEP = 3.6;
export function speaker(t, seed = 0) {
  const n = Math.floor((t + seed) / TALK_STEP), k = ((t + seed) % TALK_STEP) / TALK_STEP;
  return k > 0.06 && k < 0.84 ? n % 2 : -1;
}
// hece hece açılıp kapanan ağız (0 kapalı … 1 açık); arada kısa duraklar
export function mouthOpen(t, sd = 0) {
  const syl = Math.max(0, Math.sin(t * 12.5 + sd)), word = 0.45 + 0.55 * Math.max(0, Math.min(1, Math.sin(t * 4.1 + sd * 1.7) + 0.3));
  return Math.sin(t * 1.9 + sd) < -0.75 ? syl * word * 0.15 : syl * word;
}

// o: { fx, hc, s, ex (yüzün baktığı yana kayma), ry (yüz yarı yüksekliği), skin, beard, beardLen, brow, t, sd, talking, female, detail }
// Şehzadelerin kendi yüzleri (sehzadeler.js): ks kaş, gz göz, yuz yüz biçimi, dd ağız, cil çil, al yanak, yara kaştaki iz
export function drawFace(ctx, o) {
  const { fx, hc, s, ex = 0, skin = "#d9a882", t = 0, sd = 0 } = o, hr = o.hr ?? s * 0.072, ry = o.ry ?? hr * 1.13;
  const m = o.talking ? mouthOpen(t, sd) : 0, mx = fx + ex * 0.9, my = hc + s * 0.045;
  if (o.detail === false) { E(ctx, "#2a1a12", fx + s * 0.03, hc - s * 0.005, Math.max(0.8, s * 0.008), Math.max(0.8, s * 0.008)); if (o.beard && o.beardLen !== 0) beardShape(ctx, o.beard, fx, hc, s, hr, ry, mx, 0, o.beardLen); return; }
  // gözler: arada bir kırpar; kaşlar konuşurken vurguda kalkar
  const blink = ((t * 0.9 + sd * 2.3) % 3.7 + 3.7) % 3.7 < 0.1;
  const lift = o.talking && Math.sin(t * 1.3 + sd) > 0.55 ? s * 0.005 : 0, K = o.ks, G = o.gz || { w: 1, h: 1, eg: 0 };
  if (o.al) for (const k of [-1, 1]) E(ctx, `rgba(226,104,88,${o.al})`, fx + ex + k * s * 0.04, hc + s * 0.021, s * 0.014, s * 0.009);
  if (o.cil && s >= 90) for (const [a, b] of [[-0.031, 0.011], [-0.022, 0.016], [-0.038, 0.017], [0.031, 0.011], [0.022, 0.016], [0.038, 0.017], [-0.012, 0.008], [0.014, 0.008]]) E(ctx, "rgba(176,104,52,.55)", fx + ex + a * s, hc + b * s, s * 0.0017, s * 0.0017);
  for (const k of [-1, 1]) {
    const exx = fx + ex + k * s * 0.026, ey = hc - s * 0.006;
    if (blink) { ctx.strokeStyle = "#2a1a12"; ctx.lineWidth = Math.max(1, s * 0.005); ctx.beginPath(); ctx.moveTo(exx - s * 0.008, ey); ctx.lineTo(exx + s * 0.008, ey); ctx.stroke(); }
    else if (s >= 90) {   // yakın görünen figürde renkli iris ve göz bebeği
      if (o.gz) { E(ctx, "#fbf6ee", exx, ey, s * 0.0125 * G.w, s * 0.0092 * G.h); }
      E(ctx, o.eye || eyeColor(sd), exx, ey, s * 0.0078, s * (o.gz ? 0.0086 * Math.min(1.1, G.h) : 0.0098)); E(ctx, "#140c08", exx, ey + s * 0.0005, s * 0.0038, s * 0.0048); E(ctx, "rgba(255,255,255,.7)", exx + s * 0.002, ey - s * 0.003, s * 0.0022, s * 0.0022); }
    else { E(ctx, "#2a1a12", exx, ey, s * 0.0075, s * 0.0095); E(ctx, "rgba(255,255,255,.55)", exx + s * 0.002, ey - s * 0.003, s * 0.0022, s * 0.0022); }
    ctx.strokeStyle = o.brow || (o.beard && !o.female ? shade(o.beard, 0.9) : "#4a2e1e"); ctx.lineWidth = Math.max(1, s * 0.0075 * (K ? K.w * 13 : 1));
    const eg = K ? K.eg * s * 0.022 : 0, yy = K ? (K.y - 0.03) * s * 0.07 : 0, dy = K && K.al ? K.al * s * 0.08 : 0;
    ctx.beginPath(); ctx.moveTo(fx + ex + k * s * 0.013, hc - s * 0.026 - lift + eg + dy); ctx.quadraticCurveTo(fx + ex + k * s * 0.027, hc - s * 0.031 - lift - yy + dy, fx + ex + k * s * 0.041 * (K ? 0.6 + K.u * 0.4 : 1), hc - s * 0.022 - lift * 0.6 - eg + dy); ctx.stroke();
    if (o.yara && k < 0 && s >= 90) { ctx.strokeStyle = shade(skin, 1.14); ctx.lineWidth = Math.max(1, s * 0.0045); ctx.beginPath(); ctx.moveTo(exx + s * 0.002, hc - s * 0.037); ctx.lineTo(exx - s * 0.005, hc - s * 0.015); ctx.stroke(); }
  }
  // burun ve yanaklar
  ctx.strokeStyle = shade(skin, 0.72); ctx.lineWidth = Math.max(1, s * 0.007); ctx.beginPath(); ctx.moveTo(fx + ex * 1.6, hc); ctx.quadraticCurveTo(fx + ex * 1.6 + s * 0.011, hc + s * 0.018, fx + ex * 1.6 + s * 0.002, hc + s * 0.023); ctx.stroke();
  E(ctx, "rgba(200,110,90,.2)", fx + ex - s * 0.038, hc + s * 0.02, s * 0.013, s * 0.008); E(ctx, "rgba(200,110,90,.2)", fx + ex + s * 0.038, hc + s * 0.02, s * 0.013, s * 0.008);
  if (o.beard && o.beardLen === 0) {   // on altısında: yalnız yeni terlemiş bıyık
    mouth(ctx, mx, my, s, m, "#8a3a30", true);
    ctx.save(); ctx.globalAlpha *= 0.42; ctx.strokeStyle = o.beard; ctx.lineCap = "round"; ctx.lineWidth = Math.max(0.8, s * 0.006);
    ctx.beginPath(); ctx.moveTo(mx - s * 0.02, hc + s * 0.039); ctx.quadraticCurveTo(mx - s * 0.01, hc + s * 0.032, mx, hc + s * 0.034); ctx.quadraticCurveTo(mx + s * 0.01, hc + s * 0.032, mx + s * 0.02, hc + s * 0.039); ctx.stroke(); ctx.restore();
  } else if (o.beard) {
    beardShape(ctx, o.beard, fx, hc, s, hr, ry, mx, m * s * 0.007, o.beardLen);
    mouth(ctx, mx, my + s * 0.002, s, m, "#5a2018", false, 0.75);
    // bıyık: burnun altından iki yana kıvrılır, ağzın üst kenarını tamamen örter, uçları sakala karışır
    const must = () => { ctx.beginPath();
      ctx.moveTo(mx, hc + s * 0.029);
      ctx.quadraticCurveTo(mx - s * 0.022, hc + s * 0.025, mx - s * 0.034, hc + s * 0.05);
      ctx.quadraticCurveTo(mx - s * 0.017, hc + s * 0.043, mx, hc + s * 0.044);
      ctx.quadraticCurveTo(mx + s * 0.017, hc + s * 0.043, mx + s * 0.034, hc + s * 0.05);
      ctx.quadraticCurveTo(mx + s * 0.022, hc + s * 0.025, mx, hc + s * 0.029); ctx.closePath(); };
    must(); ctx.fillStyle = o.beard; ctx.fill();
    if (s >= 60) { ctx.strokeStyle = shade(o.beard, 0.7); ctx.lineWidth = Math.max(1, s * 0.0025); ctx.beginPath();
      ctx.moveTo(mx - s * 0.032, hc + s * 0.049); ctx.quadraticCurveTo(mx - s * 0.017, hc + s * 0.043, mx, hc + s * 0.044);
      ctx.quadraticCurveTo(mx + s * 0.017, hc + s * 0.043, mx + s * 0.032, hc + s * 0.049); ctx.stroke(); }
  } else mouth(ctx, mx, my, s, m, o.female ? "#a8484e" : "#8a3a30", true);
  if (o.gozluk) gozluk(ctx, fx + ex, hc + s * 0.009, s * 0.0165, { ara: s * 0.0265, kulak: [fx, hr * 0.97, hc - s * 0.004], lw: Math.max(0.9, s * 0.0045) });
}
function mouth(ctx, mx, my, s, m, col, lips, k = 1) {
  // k < 1: bıyıklı ağız, dar ve bıyığın altında kalır (dudak bıyıktan taşmaz)
  if (m > 0.08) {
    E(ctx, "#3a1410", mx, my + s * 0.002 * m, s * (0.013 + 0.002 * m) * k, s * (0.003 + 0.011 * m) * k);
    if (m > 0.4) E(ctx, "#f2ece0", mx, my - s * 0.0015, s * 0.008 * k, s * 0.0018);   // üst dişler
    if (lips) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, s * 0.004); ctx.beginPath(); ctx.ellipse(mx, my + s * 0.002 * m, s * (0.014 + 0.002 * m), s * (0.004 + 0.011 * m), 0, 0, TAU); ctx.stroke(); }
  } else {
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, s * (lips ? 0.0065 : 0.005)); ctx.beginPath();
    ctx.moveTo(mx - s * 0.014 * k, my - s * 0.001); ctx.quadraticCurveTo(mx, my + s * 0.004, mx + s * 0.014 * k, my - s * 0.001); ctx.stroke();
  }
}
// sakal: şakaklardan inen favoriler, çene boyunca dolgun, ucu hafif yuvarlak; yanaklar açıkta kalır.
// jaw: ağız açıldıkça çene (ve sakalın ucu) aşağı iner
function beardShape(ctx, col, fx, hc, s, hr, ry, mx, jaw = 0, len = 1) {
  // Sakal yüzün kendi kenarından çıkar: dış kenar yüz elipsinin içinde kalır (yapıştırma gibi taşmaz),
  // yanakta tene yumuşak geçer, çenenin altında boyna/yakaya gölge düşürür.
  const L = s * 0.05 * len, top = hc - s * 0.014, cheek = hc + s * 0.024, chin = hc + ry + L + jaw, jy = hc + ry * 0.93 + L * 0.6 + jaw;
  const outer = () => {
    ctx.moveTo(fx - hr * 0.99, top);
    ctx.quadraticCurveTo(fx - hr * 1.0, hc + ry * 0.72, fx - hr * 0.6, jy);
    ctx.quadraticCurveTo(mx - hr * 0.22, chin, mx, chin);
    ctx.quadraticCurveTo(mx + hr * 0.22, chin, fx + hr * 0.6, jy);
    ctx.quadraticCurveTo(fx + hr * 1.0, hc + ry * 0.72, fx + hr * 0.99, top);
  };
  const inner = () => {
    ctx.lineTo(fx + hr * 0.84, top + s * 0.004);
    ctx.quadraticCurveTo(fx + hr * 0.82, cheek, fx + hr * 0.55, cheek + s * 0.01);   // sağ yanak sınırı
    ctx.quadraticCurveTo(mx + s * 0.03, hc + s * 0.045, mx + s * 0.02, hc + s * 0.054 + jaw);
    ctx.quadraticCurveTo(mx, hc + s * 0.062 + jaw, mx - s * 0.02, hc + s * 0.054 + jaw);   // dudak altı
    ctx.quadraticCurveTo(mx - s * 0.03, hc + s * 0.045, fx - hr * 0.55, cheek + s * 0.01);
    ctx.quadraticCurveTo(fx - hr * 0.82, cheek, fx - hr * 0.84, top + s * 0.004);   // sol yanak sınırı
  };
  const shape = () => { ctx.beginPath(); outer(); inner(); ctx.closePath(); };
  if (s >= 40) {
    E(ctx, "rgba(0,0,0,.15)", mx + s * 0.003, chin - s * 0.002, hr * 0.5, s * 0.012);   // boyna düşen gölge
    // ayva tüyü: yanakta sakaldan tene yumuşak geçiş (yüzün içinde kalır)
    ctx.save(); ctx.beginPath(); ctx.ellipse(fx, hc, hr, ry, 0, 0, TAU); ctx.clip();
    ctx.strokeStyle = col; ctx.globalAlpha = 0.2; ctx.lineWidth = s * 0.009; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(fx + hr * 0.99, top); inner(); ctx.stroke(); ctx.globalAlpha = 1; ctx.restore();
  }
  shape(); ctx.fillStyle = col; ctx.fill();
  if (s >= 60) {
    ctx.save(); shape(); ctx.clip();
    { const g = ctx.createRadialGradient(mx + hr * 0.3, chin, 0, mx + hr * 0.3, chin, hr * 0.9);   // çene altında yumuşak hacim gölgesi
      g.addColorStop(0, "rgba(0,0,0,.16)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(fx - hr * 1.2, hc, hr * 2.4, chin - hc + s * 0.02); }
    // tel tel doku: birkaç koyu, kısa çizgi
    ctx.strokeStyle = shade(col, 0.84); ctx.lineWidth = Math.max(1, s * 0.0035); ctx.lineCap = "round";
    for (const i of [-1.5, 0, 1.5]) { const x0 = mx + i * hr * 0.28; ctx.beginPath(); ctx.moveTo(x0, hc + ry * 0.85 + jaw); ctx.quadraticCurveTo(x0 + i * s * 0.002, hc + ry + L * 0.4 + jaw, x0 - i * s * 0.004, chin - L * 0.25 - Math.abs(i) * s * 0.01); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = shade(col, 0.72); ctx.lineWidth = Math.max(1, s * 0.003); ctx.beginPath(); outer(); ctx.stroke();   // çene hattı
  }
}
