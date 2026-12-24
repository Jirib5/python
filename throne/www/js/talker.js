// Konuşan kişiler: sahnede yağlı boya portre yerine, haritadaki gibi sade ama canlı bir yarım boy.
// Nefes alır, göz kırpar, konuşurken ağzı oynar ve eli hareket eder; yüz ifadesi ruh hâline göre değişir.
// Görkemli yağlı boya portreler yalnızca karakterler sayfasında kalır.
import { goz, bakis, agiz } from "./canli.js";
import { _t, isEN } from "./i18n.js";
import { drawSarik } from "./sarik.js";
import { ortuArka, ortuGerdan, basortuFront } from "./basortu.js";
import { kol, kumas } from "./insan.js";
import { eyeColor } from "./face.js";
import { gozluk } from "./gozluk.js";
import { SEN } from "./sehzadeler.js";
import { kafa, yuzEn, zulf, kas, burun, izler, caprast } from "./sehzadeciz.js";
import { kumasDeseni, kolSerit, motif } from "./kumasdesen.js";
const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); ctx.fill(); };
const dk = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
function poly(ctx, c, pts, line, lw = 2) { ctx.fillStyle = c; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fill(); if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); } }

// Kişilerin görünüşü: 1566 Kütahya sarayına uygun kıyafet ve başlıklar
export const LOOKS = {
  anne:     { woman: true, skin: "#ecc9ad", robe: "#9a2f45", trim: "#f0d79a", inner: "#f4e6cc", hat: "yasmak", cap: "#7a1f3a", jewel: true, scarf: "#f7f0e2", pearls: true, age: 41 },
  ismihan:  { woman: true, skin: "#efcfb4", robe: "#2f6a72", trim: "#f0d79a", inner: "#f6ddd6", hat: "yasmak", cap: "#c9862e", jewel: true, eye: "#5a7a3a", scarf: "#f0cfcb", pearls: true, age: 21 },
  kethuda:  { woman: true, skin: "#d9ac8a", robe: "#2c3f6a", trim: "#c9a24a", inner: "#efe4cc", hat: "yasmak", age: 50 },
  baba:     { skin: "#e6b896", robe: "#7a1f2b", trim: "#e3c06a", inner: "#f0e0c0", hat: "kavuk", top: "#8a1f2a", beard: "#b9793c", beardLen: 0.85, fur: "#6a4a2e", eye: "#4a7aa0", age: 42 },
  murad:    { skin: "#ebc2a0", robe: "#2c4f7c", trim: "#e3c06a", inner: "#efe4cc", hat: "kavuk", top: "#7a1f2b", plume: true, beard: "#6a3218", beardLen: 0.25, eye: "#6a4a22", fur: "#5a3a22", age: 20 },
  sokollu:  { skin: "#e0b08e", robe: "#3d5a44", trim: "#e3c06a", inner: "#efe4cc", hat: "kallavi", beard: "#e8e4dc", beardLen: 1.25, fur: "#7a5a3a", age: 61 },
  hoca:     { skin: "#d9a882", robe: "#3b3a4a", trim: "#d8cfa8", inner: "#e8e0cc", hat: "orfi", beard: "#eeeae2", beardLen: 1.1, age: 58, gozluk: true },
  ferhad:   { skin: "#c9926c", robe: "#7a1f2b", trim: "#c9a24a", inner: "#d8c8a8", hat: "kizilbork", beard: "#2a1a10", beardLen: 0.45, mustache: true, age: 39 },
  bali:     { skin: "#c98e68", robe: "#6a3a22", trim: "#b8b8c0", inner: "#9aa0a8", hat: "migfer", mustache: true, beard: "#2a1a10", beardLen: 0.15, mail: true, age: 28 },
  bostanci: { skin: "#c48a62", robe: "#5a4630", trim: "#8a6a3a", inner: "#e0d4b8", hat: "sarik", beard: "#8a8478", beardLen: 0.45, age: 52 },
  abdi:     { skin: "#d6a684", robe: "#5a3a22", trim: "#c9a24a", inner: "#e8e0cc", hat: "sarik", beard: "#f0ece4", beardLen: 1.0, age: 66, gozluk: true },
  yahya:    { skin: "#e0b090", robe: "#5a4a6a", trim: "#a8885a", inner: "#e8e0cc", hat: "takke", cap: "#efe8dc", beard: "#2a1a10", beardLen: 0.05, age: 17 },
  katip:    { skin: "#d6a280", robe: "#24325a", trim: "#c9a24a", inner: "#e8e0cc", hat: "sarik", beard: "#14100c", brow: "#14100c", eye: "#1a1210", beardLen: 0.55, age: 45 },
  omer:     { skin: "#cf9a74", robe: "#b8862a", trim: "#7a1f2b", inner: "#efe4cc", hat: "sarik", beard: "#9a948a", beardLen: 0.7, fur: "#6a4a2e", age: 60 },
  ali:      { skin: "#d39c74", robe: "#2f5a3a", trim: "#9a3a2a", inner: "#eee4cc", hat: "kulah", cap: "#7a5a34", age: 14 },
  dervis:   { skin: "#c9946e", robe: "#6a5a44", trim: "#8a7a5a", inner: "#d8ccb0", hat: "kulah", cap: "#9a8a6a", beard: "#e2ddd4", beardLen: 1.25, age: 72 },
  kadi:     { skin: "#dcae8c", robe: "#3a3a44", trim: "#d8cfa8", inner: "#efe8d8", hat: "orfi", beard: "#d8d2c8", beardLen: 1, age: 62 },
  alaybey:  { skin: "#c8946a", robe: "#7a2a1a", trim: "#c9a24a", inner: "#d8c8a8", hat: "kavuk", top: "#7a2a1a", beard: "#2a1a10", beardLen: 0.5, mustache: true, fur: "#5a3a22", age: 46 },
  subasi:   { skin: "#c48a62", robe: "#2a3a2a", trim: "#a8885a", inner: "#d8c8a8", hat: "sarik", beard: "#3a2a1a", beardLen: 0.35, mustache: true, age: 40 },
  bayram:   { skin: "#d6a07c", robe: "#4a2a5a", trim: "#c9a24a", inner: "#efe4cc", hat: "kavuk", top: "#4a2a5a", beard: "#6a5a4a", beardLen: 0.8, fur: "#6a4a2e", age: 55 },
  tuccar:   { skin: "#d8a888", robe: "#2a6a6a", trim: "#e3c06a", inner: "#efe4cc", hat: "sarik", beard: "#a8421a", beardLen: 0.95, age: 50 },
  yoruk:    { skin: "#b9805a", robe: "#6a3a22", trim: "#c9a24a", inner: "#d8c8a8", hat: "kulah", cap: "#ece4d2", beard: "#e8e4dc", beardLen: 0.9, mustache: true, fur: "#5a3a22", age: 62 },
  muderris: { skin: "#e0b090", robe: "#1e2a3a", trim: "#d8cfa8", inner: "#e8e0cc", hat: "orfi", beard: "#1a1410", beardLen: 0.9, age: 45 },
  agop:     { skin: "#d2a07a", robe: "#2e3e66", trim: "#a8282a", inner: "#e8dcc4", hat: "takke", cap: "#3a3a5a", beard: "#3a2a1e", beardLen: 0.6, mustache: true, age: 50 },
  hizir:    { skin: "#c8946a", robe: "#5a2418", trim: "#b08a3a", inner: "#d8c8a8", hat: "kavuk", top: "#5a2418", beard: "#1e140c", beardLen: 0.45, mustache: true, fur: "#3a2a1a", age: 44 },
  ulak:     { skin: "#c48a62", robe: "#7a4a22", trim: "#8a6a3a", inner: "#d8c8a8", hat: "kulah", cap: "#8a6a40", mustache: true, beard: "#2a1a10", beardLen: 0.12, age: 30 },
  kerem:    { skin: "#c08458", robe: "#6a5a44", trim: "#8a7a5a", inner: "#d8ccb0", hat: "takke", cap: "#8a3a2a", age: 13 },
  huseyin:  { skin: "#e0b090", robe: "#2c4f7c", trim: "#e3c06a", inner: "#efe4cc", hat: "kavuk", top: "#2c4f7c", beard: "#3a2a1e", beardLen: 0.6, fur: "#5a3a22", age: 40 },
  hekim:    { skin: "#d8a884", robe: "#2f4a3a", trim: "#c9a24a", inner: "#eee4cc", hat: "sarik", beard: "#9a948a", beardLen: 0.8, age: 55 },
  // adları CHAR ya da INFORMANTS'ta olmayanlar kendi adını burada taşır
  muhafiz:  { name: _t("Muhafızbaşı"), skin: "#c08458", robe: "#24406e", trim: "#c9a24a", inner: "#e8dcc4", hat: "bork", beard: "#2a1a10", beardLen: 0.3, mustache: true, age: 42 },
  davud:    { name: _t("Muhafız Davud"), skin: "#d8a47c", robe: "#2f5a7a", trim: "#c9a24a", inner: "#efe4cc", hat: "bork", mustache: true, beard: "#6a4422", beardLen: 0.08, age: 21 },
  asci:     { name: _t("Hüseyin Usta"), skin: "#dca27c", robe: "#e6dcc6", trim: "#8a3a2a", inner: "#f6f0e2", hat: "sarik", beard: "#7a5236", beardLen: 0.5, mustache: true, age: 48 },
  seyis:    { name: _t("Seyis Hasan"), skin: "#b87c52", robe: "#5a4a34", trim: "#8a6a3a", inner: "#d8c8a8", hat: "sarik", beard: "#4a3422", beardLen: 0.45, age: 44 },
  mahmud:   { name: _t("Kara Mahmud"), skin: "#a86c46", robe: "#3a2a2a", trim: "#8a2a30", inner: "#b8a488", hat: "takke", cap: "#2a2226", beard: "#120c08", beardLen: 0.4, mustache: true, age: 36 },
  hamdi:    { name: _t("Şeyh Hamdi"), skin: "#d8a888", robe: "#2f5a44", trim: "#d8cfa8", inner: "#efe8d8", hat: "orfi", beard: "#f0ece4", beardLen: 1.2, age: 70 },
  talebe:   { name: _t("Talebe"), skin: "#e0b090", robe: "#6a5a3a", trim: "#b8a47a", inner: "#efe8d8", hat: "sarik", beard: "#3a2414", beardLen: 0.08, age: 19 },
  musa:     { name: _t("Attar Musa"), skin: "#d6a07c", robe: "#7a5a1e", trim: "#2f5a3a", inner: "#efe4cc", hat: "sarik", beard: "#b8b0a4", beardLen: 0.8, age: 58 },
  kervanci: { name: _t("Kervancı"), skin: "#a8704a", robe: "#8a5a2a", trim: "#c9a24a", inner: "#e0d0b0", hat: "sarik", beard: "#3a2414", beardLen: 0.7, mustache: true, age: 47 },
  muhtesip: { name: _t("Muhtesip"), skin: "#d2a07a", robe: "#3a2f4a", trim: "#c9a24a", inner: "#efe4cc", hat: "kavuk", top: "#3a2f4a", beard: "#5a4a3a", beardLen: 0.7, age: 50 },
  hasta:    { name: isEN ? "Patient" : "Hasta", skin: "#e2c4a8", robe: "#a89a80", trim: "#8a7a5a", inner: "#f0e8d8", hat: "takke", cap: "#d8ccb0", mustache: true, beard: "#6a4a2e", beardLen: 0.1, age: 26 },
  arzuhalci:{ name: _t("Köylü"), skin: "#b87e56", robe: "#6a5236", trim: "#8a6a3a", inner: "#d8c8a8", hat: "kulah", cap: "#b8a47c", beard: "#6a5a4a", beardLen: 0.6, age: 52 },
  sen: SEN,   // oyuncu: seçilen şehzadenin yüzü ve üstündeki kaftan (sehzadeler.js)
};
export const hasTalker = id => !!LOOKS[id];
// Ruh hâli → yüz ifadesi
export const MOOD_EXPR = { neseli: "mutlu", memnun: "gururlu", endiseli: "endiseli", dalgin: "dusunceli", sert: "sogukkanli", ofkeli: "ofkeli", uzgun: "uzgun", saskin: "saskin", supheli: "supheli" };

// Kendi görünümü olmayan (kadın, çocuk, paşa) için taban: şehzadenin sakalı kimseye geçmesin
const TABAN = { skin: "#ecc4a2", robe: "#2f6b55", trim: "#E8C27A", inner: "#f0e4c8", hat: "kavuk", top: "#2f6b55", plume: true, fur: "#6a4a2e", age: 16, beard: null, beardLen: 0, genc: false };

// Yarım boy kişi. (x, y): gövdenin alt ortası; s: alt kenardan başlığın tepesine boy.
// o: { t, talk (0–1 konuşma), expr, dir (1 sağa bakar), look (renk değişikliği), gesture }
export function drawTalker(ctx, x, y, s, id, o = {}) {
  const L = { ...(id === "sen" && o.look && o.look.full ? TABAN : LOOKS[id] || TABAN), ...(o.look && o.look.robe ? { robe: o.look.robe, trim: o.look.trim || (LOOKS[id] || {}).trim } : {}), ...(o.look && o.look.full ? o.look : {}) };
  if (L.yaka && L.yaka !== "kurk" && L.yaka !== "kakum") L.fur = null;   // kürk yaka yalnız kürklü kaftanda
  // Osmanlı hanımları: saç ve kulak görünmez; hepsi başörtülü, hotozlular mücevherli hotozla
  if (L.woman && L.hat !== "yasmak") { if (L.hat === "hotoz") { L.jewel = true; L.scarf = L.scarf || "#f6efe2"; } else L.cap = false; L.hat = "yasmak"; }
  if (!L.eye) L.eye = eyeColor(id);
  const line = dk(L.robe, 0.5), lw = Math.max(1.2, s * 0.005);
  const t = o.t || 0, talk = o.talk || 0, expr = o.expr || "sakin", dir = o.dir || 1;
  const breathe = Math.sin(t * 1.7 + (o.seed || 0)) * s * 0.0055;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.rotate(Math.sin(t * 0.53 + (o.seed || 0)) * 0.006 + talk * (0.012 + Math.sin(t * 1.9) * 0.008));   // gövde yavaşça salınır, konuşan öne eğilir
    // gövde: geniş omuzlar, kaftan, önü açık yaka
  const sh = s * (L.woman ? 0.19 : 0.22) * (L.gen || 1), top = -s * 0.46 + breathe, HR = s * (L.age < 16 ? 0.118 : 0.125);
  const hyA = top + s * 0.02 - s * 0.165, kadin = L.hat === "yasmak", G = govdeOlcu(s, sh, top, L.woman), fill = kumas(ctx, L.robe, -sh * 1.3, sh * 1.5);
  ctx.save(); ctx.beginPath(); ctx.rect(-s, -s * 2, s * 2, s * 2); ctx.clip();   // yarım boy: gövde çerçevenin altında biter
  // örtü hotozdan omuzların arkasına, sırta iner
  if (kadin) ortuArka(ctx, 0, hyA, HR, HR * 1.14, { color: L.scarf || "#efe4cc", sh: sh * 1.16, shY: top + s * 0.03, drop: s * 0.6, sway: Math.sin(t * 0.9) * s * 0.003, lw });
  bustBody(ctx, s, sh, top, L, G, fill, line, lw);
  if (L.fur) for (const k of [-1, 1]) {   // kürk yaka: enseden göğse iner, omuz başını açık bırakır
    ctx.fillStyle = L.fur; ctx.strokeStyle = dk(L.fur, 0.6); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(k * s * 0.05, top - s * 0.012); ctx.bezierCurveTo(k * sh * 0.42, top - s * 0.012, k * sh * 0.56, top + s * 0.02, k * sh * 0.56, top + s * 0.09);
    ctx.bezierCurveTo(k * sh * 0.56, top + s * 0.2, k * sh * 0.5, top + s * 0.3, k * sh * 0.44, 0); ctx.lineTo(k * sh * 0.3, 0); ctx.lineTo(k * sh * 0.24, top); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (L.yaka === "kakum") { for (let i = 0; i < 7; i++) { const yy = top + s * (0.04 + i * 0.062), xx = k * sh * (i % 2 ? 0.36 : 0.47); ctx.fillStyle = "#2a2228"; ctx.beginPath(); ctx.moveTo(xx - s * 0.005, yy); ctx.quadraticCurveTo(xx, yy - s * 0.008, xx + s * 0.005, yy); ctx.quadraticCurveTo(xx + s * 0.004, yy + s * 0.014, xx, yy + s * 0.024); ctx.quadraticCurveTo(xx - s * 0.004, yy + s * 0.014, xx - s * 0.005, yy); ctx.fill(); }   // kakum: ak kürkte kara uçlar
      ctx.strokeStyle = "rgba(150,140,120,.5)"; ctx.lineWidth = lw * 0.6; for (let i = 0; i < 10; i++) { const yy = top + s * (0.03 + i * 0.042), xx = k * sh * (i % 2 ? 0.48 : 0.4); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + k * s * 0.008, yy + s * 0.014); ctx.stroke(); } continue; }
    ctx.strokeStyle = dk(L.fur, 1.3); ctx.lineWidth = lw * 0.8; for (let i = 0; i < 9; i++) { const yy = top + s * (0.035 + i * 0.045), xx = k * sh * (0.46 - i * 0.008); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + k * s * 0.012, yy + s * 0.018); ctx.moveTo(xx - k * s * 0.02, yy + s * 0.015); ctx.lineTo(xx - k * s * 0.01, yy + s * 0.034); ctx.stroke(); }
  }
  if (kadin) ortuGerdan(ctx, 0, hyA, HR, HR * 1.14, { shY: top - s * 0.004, w: s * 0.078, d: s * 0.1, lw });
  if (L.pearls) { for (let i = 0; i < 11; i++) { const a = Math.PI * (0.15 + i * 0.07); E(ctx, "#f6efe2", Math.cos(a) * sh * 0.36, top + Math.sin(a) * s * 0.1, s * 0.009, s * 0.009); } E(ctx, "#b0222e", 0, top + s * 0.11, s * 0.016, s * 0.02); }
  // boyun ve baş: konuşurken hafif başını sallar
  const nod = Math.sin(t * 0.7 + (o.seed || 0)) * 0.02 + bakis(t, o.seed || 0, 2.7) * 0.018 + talk * (Math.sin(t * 2.9) * 0.022 + agiz(t, o.seed || 0) * 0.012) + (o.gaze || 0) * 0.03;
  // "başını sallıyor": iki kez aşağı yukarı (onaylar gibi), çene öne eğilir
  const nk = o.nodT != null && o.nodT >= 0 && o.nodT < 1.6 ? Math.max(0, Math.sin(o.nodT * Math.PI * 2.5)) * (1 - o.nodT / 1.6 * 0.4) : 0;
  ctx.save(); ctx.translate(0, top + s * 0.02 + nk * s * 0.028); ctx.rotate(nod); if (nk) ctx.scale(1, 1 - nk * 0.06);
  const Y = L.yuz, bk = L.gen > 1.05 ? 1.2 : 1;   // boyun: iri yapılıda kalın
  if (!kadin) { ctx.fillStyle = dk(L.skin, 0.9); ctx.beginPath(); ctx.moveTo(-s * 0.045 * bk, -s * 0.09); ctx.lineTo(s * 0.045 * bk, -s * 0.09); ctx.lineTo(s * 0.056 * bk, -s * 0.012); ctx.quadraticCurveTo(0, s * 0.012, -s * 0.056 * bk, -s * 0.012); ctx.closePath(); ctx.fill(); if (Y) { ctx.fillStyle = "rgba(90,40,20,.16)"; ctx.beginPath(); ctx.ellipse(0, -s * 0.052, s * 0.046 * bk, s * 0.03, 0, 0, Math.PI); ctx.fill(); } }
  const hy = -s * 0.165, hr = HR, kw = hr * (Y ? Y.g : 1), kh = hr * 1.14 * (Y ? Y.y : 1);
  // kulak ve yüz
  if (L.hat !== "yasmak") { E(ctx, dk(L.skin, 0.9), -kw * 0.98, hy + hr * 0.05, hr * 0.16, hr * 0.26); E(ctx, dk(L.skin, 0.9), kw * 0.98, hy + hr * 0.05, hr * 0.16, hr * 0.26); }   // örtülü hanımlarda kulak görünmez
  if (Y) { kafa(ctx, 0, hy, hr, kh, Y); ctx.fillStyle = L.skin; ctx.fill(); } else E(ctx, L.skin, 0, hy, hr, hr * 1.14);
  ctx.strokeStyle = dk(L.skin, 0.7); ctx.lineWidth = lw; if (!Y) { ctx.beginPath(); ctx.ellipse(0, hy, hr, hr * 1.14, 0, 0, TAU); } ctx.stroke();
  face(ctx, 0, hy, hr, L, expr, t, talk, o.seed || 0, o);
  if (L.hat === "yasmak") basortuFront(ctx, 0, hy, hr, hr * 1.14, { color: L.scarf || "#efe4cc", cap: L.cap || false, jewel: L.jewel, lw });
  else hat(ctx, 0, hy, hr, L, t);
  ctx.restore();
  // kollar: omuzdan dirseğe hep görünür. Konuşurken ön kol dirsekten kalkar, el göğsün önünde sözü vurgular; susunca iner.
  const g = Math.min(1, Math.max(talk, o.gesture || 0)), gg = g * g * (3 - 2 * g), a = Math.sin(t * 2.6 + (o.seed || 0)) * 0.5 + 0.5;
  const el = (k, wx, wy, pose) => kol(ctx, [k * G.jx, G.jy, k * (G.jx + s * 0.026), -s * 0.012, wx, wy], [G.r, s * 0.056, s * 0.056], { fill, line, lw: lw * 0.8, trim: L.trim, fuse: G.yol, fuseR: 1.12, alt: false, yen: L.yaka === "kol" ? L.yen : null, kolcak: L.yaka === "kol" ? "#5a3420" : null, hand: { skin: L.skin, len: s * 0.175, pose, side: -k } });
  el(-1, -G.jx * 0.9, s * 0.26, "rest");
  el(1, G.jx * 0.95 + (sh * (0.62 + 0.16 * a) - G.jx * 0.95) * gg, s * 0.26 - s * (0.26 + 0.15 + 0.08 * a) * gg, gg > 0.3 ? "open" : "rest");
  if (L.des === "cizgi" || L.des === "serit") for (const k of [-1, 1]) kolSerit(ctx, L.des, [k * G.jx, G.jy, k * (G.jx + s * 0.026), L.yaka === "kol" ? -s * 0.1 : 0], G.r, s * 0.095, L.trim);
  else if (L.robe && !L.mail) for (const k of [-1, 1]) for (let i = 0; i < (L.yaka === "kol" ? 2 : 4); i++) { const x = k * (G.jx + s * 0.022 + (i % 2 ? s * 0.016 : -s * 0.012)), y = G.jy + s * (0.03 + i * 0.085); if (!L.des) cintemani(ctx, x, y, s); else if (L.des !== "yok") motif(ctx, L.des, x, y, s * DES_B, L.trim, i + (k > 0 ? 1 : 0)); }
  ctx.restore();   // çerçeve
  ctx.restore();
}
const DES_B = 0.042;   // desenli kaftanda motifin boyu
const cintemani = (ctx, x, y, s) => { for (const [dx, dy] of [[0, 0], [0.009, 0.008], [-0.009, 0.008]]) E(ctx, "rgba(232,194,122,.35)", x + dx * s, y + dy * s, s * 0.005, s * 0.005); };
// Omuz ekleminin yeri ve gövdenin yolu: omuz çizgisi boyundan eğimle iner, omuz başında kolun yuvarlağına teğet geçer
function govdeOlcu(s, sh, top, kadin) {
  const jx = sh * 0.92, r = s * (kadin ? 0.054 : 0.062), jy = top + s * 0.074, n = s * 0.05, yt = jy - r;
  return { jx, jy, r, n, yt };
}

export { face as yuzCiz };
function face(ctx, x, y, r, L, expr, t, talk, seed, F = {}) {
  const ink = "#2a160c", lw = Math.max(1.2, r * 0.07);
  // göz kırpma: birkaç saniyede bir
  // ifade değişirken göz kapanıp açılır: yüz birden değil, bir kırpışın ardından değişmiş görünür (F.exprT: değişimden beri geçen süre)
  const blink = Math.min(goz(t, seed), F.exprT != null && F.exprT < 0.2 ? Math.max(0.1, F.exprT / 0.2) : 1);
  const Y = L.yuz, GZ = L.gz || { w: 1, h: 1, eg: 0, kr: 0 }, ex = r * 0.38 * (Y ? 0.4 + Y.g * 0.6 : 1), ey = y - r * 0.08;
  zulf(ctx, x, y, r, L, lw); if (L.cil || L.al) izler(ctx, x, y, r, { ...L, yara: false }, ey, ex);
  // Göz biçimi ifadeye göre (1.15): o = açıklık, tilt = göz eğimi (öfkede iç uç iner, hüzünde dış uç), low = gülen gözün alt kapağı,
  // side = bakış yönü, up = yukarı bakış, asym = şüphede inik kaşın gözü kısık
  const EY = { ofkeli: { o: 0.62, tilt: 0.22 }, saskin: { o: 1.35, iris: 0.8 }, uzgun: { o: 0.78, tilt: -0.24, up: -0.03 }, supheli: { o: 0.98, asym: 0.6, side: 0.06 },
    mutlu: { o: 0.78, low: 0.55 }, endiseli: { o: 1.12, tilt: -0.1 }, duygulu: { o: 0.92, low: 0.4, tilt: -0.12 }, sogukkanli: { o: 0.7 }, gururlu: { o: 0.78, up: -0.015 }, dusunceli: { o: 0.92, side: 0.05, up: -0.035 } }[expr] || { o: 1 };
  const kor = F.goz === "kor", look = kor ? 0 : (F.gaze ? F.gaze * 0.07 : bakis(t, seed) * 0.05) * r + (EY.side || 0) * r;   // görmeyen göz kimseyi izlemez, irisi bulutludur
  if (F.goz === "kapali") for (const sgn of [-1, 1]) {   // kapalı göz: kapak iner, kirpik çizgisi aşağı kavis yapar
    const cx = x + sgn * ex, rw = r * 0.17 * GZ.w;
    E(ctx, dk(L.skin, 0.94), cx, ey, rw, r * 0.1);
    ctx.lineCap = "round"; ctx.strokeStyle = dk(L.skin, 0.4); ctx.lineWidth = lw * 1.05; ctx.beginPath(); ctx.ellipse(cx, ey + r * 0.005, rw, r * 0.085, 0, Math.PI * 0.06, Math.PI * 0.94); ctx.stroke();
    ctx.strokeStyle = dk(L.skin, 0.74); ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.ellipse(cx, ey - r * 0.01, rw * 0.96, r * 0.1, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  }
  else for (const sgn of [-1, 1]) {
    const o = EY.o * (EY.asym && sgn < 0 ? EY.asym : 1), rw = r * 0.17 * GZ.w, rh = r * 0.11 * o * blink * GZ.h, rot = -sgn * ((EY.tilt || 0) * 0.6 + GZ.eg), cx = x + sgn * ex;
    const eye = () => { ctx.beginPath(); ctx.ellipse(cx, ey, rw, Math.max(0.6, rh), rot, 0, TAU); };
    eye(); ctx.fillStyle = "#fbf6ee"; ctx.fill();
    if (blink > 0.3) {   // renkli iris, koyu kenar, ortada göz bebeği ve ışık; göz kısıldıkça kapak irisi keser
      ctx.save(); eye(); ctx.clip();
      const ix = cx + look, iy = ey + r * 0.01 + (EY.up || 0) * r, ic = kor ? "#bfc9c8" : L.eye || "#4a3020", ir = r * 0.095 * (EY.iris || 1) * (GZ.h > 1.15 ? 1.1 : 1);
      E(ctx, ic, ix, iy, ir, ir * 1.05); ctx.strokeStyle = dk(ic, 0.55); ctx.lineWidth = Math.max(1, r * 0.02); ctx.beginPath(); ctx.ellipse(ix, iy, ir, ir * 1.05, 0, 0, TAU); ctx.stroke();
      E(ctx, kor ? "rgba(236,240,238,.85)" : "#140c08", ix, iy + r * 0.005, ir * (kor ? 0.62 : 0.47), ir * (kor ? 0.66 : 0.52)); if (!kor) E(ctx, "#fff", ix + r * 0.03, iy - r * 0.04, r * 0.025, r * 0.025);
      if (EY.low) E(ctx, L.skin, cx, ey + rh * 1.25, rw * 1.15, rh * EY.low * 1.4);   // gülen göz: alt kapak yukarı kalkar
      ctx.restore();
    }
    // üst kapak çizgisi; kısık gözde kalın ve koyu
    ctx.strokeStyle = dk(L.skin, o < 0.8 ? 0.45 : 0.55); ctx.lineWidth = lw * (o < 0.8 ? 1.1 : 0.8);
    ctx.beginPath(); ctx.ellipse(cx, ey, rw, Math.max(0.6, rh), rot, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    if (GZ.kr) { ctx.strokeStyle = "#1c1214"; ctx.lineWidth = lw * GZ.kr * 1.7; ctx.beginPath(); ctx.ellipse(cx, ey, rw, Math.max(0.6, rh), rot, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke(); }   // koyu kirpikli, dikkatli göz
    if (EY.low) { ctx.lineWidth = lw * 0.5; ctx.strokeStyle = dk(L.skin, 0.7); ctx.beginPath(); ctx.arc(cx, ey + rh * 2.1, rw * 0.8, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
    if (o > 1.1) { ctx.strokeStyle = dk(L.skin, 0.75); ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.ellipse(cx, ey - rh * 0.3, rw * 1.05, rh * 1.15, rot, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
  }
  // kaşlar ifadeye göre: [0]>0 iç uçlar iner (öfke), <0 kalkar (endişe); [1] yükseklik; [2] kavis
  const brow = { ofkeli: [0.3, 0.05, -0.02], endiseli: [-0.26, -0.04, 0.02], duygulu: [-0.2, -0.05, 0.04], uzgun: [-0.32, 0, 0.03], saskin: [0, -0.16, 0.08], supheli: [0.15, 0.02, 0], mutlu: [-0.04, -0.06, 0.05], gururlu: [-0.02, -0.04, 0.03], sogukkanli: [0.06, 0.01, 0], dusunceli: [-0.1, -0.03, 0.02] }[expr] || [-0.04, -0.04, 0.02];
  ctx.strokeStyle = L.beard && L.age > 55 ? "#bdb6aa" : L.hair || L.beard || ink; ctx.lineWidth = r * 0.07; ctx.lineCap = "round";
  for (const sgn of [-1, 1]) {
    const [be, bh, bk] = expr === "supheli" && sgn > 0 ? [-0.02, -0.13, 0.07] : brow;   // şüphede bir kaş inik, öteki kavislenip havaya kalkar
    const by = ey - r * 0.22 + bh * r, ix0 = x + sgn * ex - sgn * r * 0.16, ix1 = x + sgn * ex + sgn * r * 0.17;
    const iy0 = by + be * r * 0.5, iy1 = by - be * r * 0.5;
    if (L.ks) { const K = L.ks, u = (K.u - 1) * r * 0.17, q = (K.al || 0) * r - (GZ.h > 1.15 ? r * 0.035 : 0); kas(ctx, L.age > 36 && L.beard ? L.beard : L.brow || ink, ix0 - sgn * u * 0.5, iy0 + q + K.eg * r * 0.34, ix1 + sgn * u, iy1 + q - K.eg * r * 0.34, r * K.w * 1.35, ((bk || 0) + K.y) * r); continue; }
    ctx.beginPath(); ctx.moveTo(ix0, iy0); ctx.quadraticCurveTo((ix0 + ix1) / 2, (iy0 + iy1) / 2 - (bk || 0) * r, ix1, iy1); ctx.stroke();
  }
  // alın ve yüz çizgileri: duygu yazıyla değil yüzle anlaşılsın
  ctx.strokeStyle = dk(L.skin, 0.72); ctx.lineWidth = lw * 0.55;
  if (expr === "ofkeli") { for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.07, ey - r * 0.36); ctx.lineTo(x + k * r * 0.05, ey - r * 0.2); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x - r * 0.13, y + r * 0.3, r * 0.05, 0.5, 2.6); ctx.arc(x + r * 0.13, y + r * 0.3, r * 0.05, 0.5, 2.6); ctx.stroke(); }
  if (expr === "endiseli" || expr === "saskin" || expr === "uzgun") for (let i = 0; i < (expr === "uzgun" ? 1 : 2); i++) { const fy = ey - r * (0.5 + i * 0.1); ctx.beginPath(); ctx.moveTo(x - r * 0.3, fy + r * 0.02); ctx.quadraticCurveTo(x, fy - r * (expr === "saskin" ? 0.05 : -0.04), x + r * 0.3, fy + r * 0.02); ctx.stroke(); }
  if (expr === "mutlu") for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.22, y + r * 0.3); ctx.quadraticCurveTo(x + k * r * 0.34, y + r * 0.48, x + k * r * 0.3, y + r * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + k * r * 0.6, ey - r * 0.02); ctx.lineTo(x + k * r * 0.68, ey - r * 0.06); ctx.moveTo(x + k * r * 0.6, ey + r * 0.04); ctx.lineTo(x + k * r * 0.69, ey + r * 0.06); ctx.stroke(); }
  if (expr === "duygulu") for (const k of [-1, 1]) { const px = x + k * ex + r * 0.03, a = 0.55 + 0.35 * Math.sin(t * 2.2 + k + seed); ctx.fillStyle = `rgba(214,236,255,${a.toFixed(2)})`; ctx.beginPath(); ctx.ellipse(px, ey + r * 0.115, r * 0.1, r * 0.03, 0, 0, TAU); ctx.fill(); E(ctx, "#fff", px + r * 0.04, ey + r * 0.105, r * 0.016, r * 0.014); }   // göz pınarında biriken yaş, akmaz
  if (expr === "uzgun" && Math.sin(t * 0.8 + seed) > 0.2) { ctx.fillStyle = "rgba(190,220,255,.75)"; ctx.beginPath(); ctx.ellipse(x - ex - r * 0.04, ey + r * 0.16 + ((t * 0.3) % 1) * r * 0.25, r * 0.025, r * 0.04, 0, 0, TAU); ctx.fill(); }
  if (L.yara) izler(ctx, x, y, r, { skin: L.skin, yara: true }, ey, ex);
  // burun
  if (L.brn) burun(ctx, L.brn, x, y, ey, r, L.skin, lw);
  else { ctx.strokeStyle = dk(L.skin, 0.65); ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(x - r * 0.02, ey + r * 0.05); ctx.quadraticCurveTo(x + r * 0.12, y + r * 0.28, x - r * 0.06, y + r * 0.32); ctx.stroke(); }
  if (L.age > 45) { ctx.strokeStyle = dk(L.skin, 0.78); ctx.lineWidth = lw * 0.7; ctx.beginPath(); ctx.moveTo(x - r * 0.75, y - r * 0.55); ctx.lineTo(x - r * 0.4, y - r * 0.58); ctx.moveTo(x + r * 0.4, y - r * 0.58); ctx.lineTo(x + r * 0.75, y - r * 0.55); ctx.stroke(); }
  // yanaklar
  if (expr === "mutlu" || expr === "duygulu" || expr === "ofkeli" || L.woman) { E(ctx, expr === "ofkeli" ? "rgba(200,60,50,.25)" : "rgba(220,110,100,.22)", x - r * 0.55, y + r * 0.3, r * 0.16, r * 0.1); E(ctx, expr === "ofkeli" ? "rgba(200,60,50,.25)" : "rgba(220,110,100,.22)", x + r * 0.55, y + r * 0.3, r * 0.16, r * 0.1); }
  // ağız: konuşurken açılıp kapanır
  const open = talk > 0 ? agiz(t, seed) * Math.min(1, talk * 1.6) : 0;
  const DD = L.dd, smile = ({ mutlu: 0.16, duygulu: 0.1, gururlu: 0.07, ofkeli: -0.1, uzgun: -0.13, endiseli: -0.06, saskin: 0, supheli: -0.015, sogukkanli: 0, dusunceli: -0.01 }[expr] ?? 0.03) + (DD && DD.gul || 0);
  const my = y + r * (0.55 + (Y ? (Y.y - 1) * 0.6 : 0)), mw = r * (expr === "saskin" ? 0.16 : 0.3) * (DD ? DD.w : 1);
  // sakal: şakaktan inen favoriler, çene boyunca dolgun ve ucu yuvarlak; yanaklar ve dudak çevresi açık kalır.
  // Ağız açıldıkça çene ve sakalın ucu biraz aşağı iner (takma gibi durmasın)
  if (L.genc) ctx.save(), ctx.globalAlpha *= 0.6;   // yirmisinde: seyrek sakal
  if (L.beard && L.beardLen > 0.2) beard(ctx, x, y, r, L.beard, L.beardLen, open * r * 0.09 + (expr === "saskin" ? r * 0.06 : 0), my, Y);
  if (L.genc) ctx.restore();
  // Sakal rengi var, uzunluğu 0: on altısında, bıyığı yeni terlemiş
  if (L.beard && L.beardLen === 0 && !L.woman) {
    ctx.save(); ctx.globalAlpha *= 0.42; ctx.fillStyle = L.beard; ctx.beginPath(); ctx.moveTo(x, my - r * 0.15);
    for (const k of [1, -1]) { if (k < 0) ctx.moveTo(x, my - r * 0.15); ctx.quadraticCurveTo(x + k * r * 0.18, my - r * 0.2, x + k * r * 0.31, my - r * 0.05); ctx.quadraticCurveTo(x + k * r * 0.17, my - r * 0.12, x, my - r * 0.1); }
    ctx.fill(); ctx.restore();
  }
  const hasM = L.mustache || (L.beard && L.beardLen > 0.2);
  if (hasM) {
    // bıyıklıda üst dudak bıyığın altında kalır: yalnız dar bir ağız yarığı ve alt dudak görünür
    const mw2 = Math.min(mw, r * 0.2), sm = Math.max(-0.04, Math.min(smile, 0.05));
    if (open > 0.08 || expr === "saskin") {
      const oh = r * (expr === "saskin" ? 0.1 : 0.03 + open * 0.11);
      E(ctx, "#4a1614", x, my + oh * 0.4, mw2 * 0.85, oh); E(ctx, "#b0505a", x, my + oh * 0.95, mw2 * 0.5, oh * 0.3);
    } else {
      ctx.strokeStyle = "#5a2418"; ctx.lineWidth = lw * 0.9; ctx.beginPath(); ctx.moveTo(x - mw2, my + r * 0.02 - sm * r * 0.5); ctx.quadraticCurveTo(x, my + r * 0.02 + sm * r * 1.4, x + mw2, my + r * 0.02 - sm * r * 0.5); ctx.stroke();
    }
    // alt dudak: tenden biraz koyu, yumuşak
    E(ctx, "rgba(150,70,60,.35)", x, my + r * 0.09 + open * r * 0.1, mw2 * 0.62, r * 0.045);
    // bıyık: burnun altından dolgun başlar, ortası kalın, uçları ağzın köşesinden sakala iner
    const col = L.beard || "#2a1a10", bearded = L.beard && L.beardLen > 0.2, wide = bearded ? 0.4 : 0.56, tipY = bearded ? my + r * 0.12 : my + r * 0.1;
    const must = () => { ctx.beginPath(); ctx.moveTo(x, my - r * 0.18);
      ctx.bezierCurveTo(x - r * 0.12, my - r * 0.23, x - r * 0.32, my - r * 0.2, x - r * wide, tipY);
      ctx.bezierCurveTo(x - r * 0.34, my - r * 0.02, x - r * 0.16, my - r * 0.04, x, my - r * 0.02);
      ctx.bezierCurveTo(x + r * 0.16, my - r * 0.04, x + r * 0.34, my - r * 0.02, x + r * wide, tipY);
      ctx.bezierCurveTo(x + r * 0.32, my - r * 0.2, x + r * 0.12, my - r * 0.23, x, my - r * 0.18); ctx.closePath(); };
    must(); ctx.fillStyle = col; ctx.fill();
    ctx.save(); must(); ctx.clip();
    ctx.strokeStyle = dk(col, 0.78); ctx.lineWidth = r * 0.03; ctx.beginPath(); ctx.moveTo(x - r * wide, tipY); ctx.bezierCurveTo(x - r * 0.3, my - r * 0.03, x - r * 0.14, my - r * 0.02, x, my - r * 0.02); ctx.bezierCurveTo(x + r * 0.14, my - r * 0.02, x + r * 0.3, my - r * 0.03, x + r * wide, tipY); ctx.stroke();
    ctx.strokeStyle = dk(col, 1.18); ctx.lineWidth = r * 0.018;
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.05, my - r * 0.15); ctx.quadraticCurveTo(x + k * r * 0.2, my - r * 0.16, x + k * r * 0.3, my - r * 0.08); ctx.stroke(); }
    ctx.restore();
  } else if (open > 0.08 || expr === "saskin") {
    const oh = r * (expr === "saskin" ? 0.13 : 0.04 + open * 0.14);
    E(ctx, "#5a1a18", x, my, mw * 0.85, oh); E(ctx, "#c0505a", x, my + oh * 0.5, mw * 0.5, oh * 0.35);
  } else {
    if (DD) { ctx.fillStyle = `rgba(178,78,66,${(0.3 + DD.alt * 0.25).toFixed(2)})`; ctx.beginPath(); ctx.moveTo(x - mw * 0.72, my - smile * r * 0.35); ctx.quadraticCurveTo(x, my + smile * r * 2.2 + r * (0.06 + DD.alt * 0.13), x + mw * 0.72, my - smile * r * 0.35); ctx.quadraticCurveTo(x, my + smile * r * 2.0, x - mw * 0.72, my - smile * r * 0.35); ctx.fill(); }   // alt dudak
    ctx.strokeStyle = L.woman ? "#a8424a" : "#6a2a20"; ctx.lineWidth = lw * 1.2; const yk = DD && DD.yan ? DD.yan * r : 0; ctx.beginPath(); ctx.moveTo(x - mw, my - smile * r + yk * 0.3); ctx.quadraticCurveTo(x, my + smile * r * 2.2, x + mw, my - smile * r - yk); ctx.stroke();
    if (DD && DD.gul) for (const k of [-1, 1]) { ctx.strokeStyle = dk(L.skin, 0.74); ctx.lineWidth = lw * 0.55; ctx.beginPath(); ctx.arc(x + k * (mw + r * 0.04), my - smile * r, r * 0.05, k > 0 ? -0.9 : Math.PI - 0.9, k > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke(); }   // gamze
  }
  if (L.gozluk) gozluk(ctx, x, y + r * 0.14, r * 0.2, { ara: r * 0.31, kulak: [x, r * 0.97, y - r * 0.02], lw: r * 0.045 });
}

function beard(ctx, x, y, r, col, bl, jaw, my, Y) {
  // Sakal yüzün kendi kenarından çıkar: dış kenarı yüz elipsini izler (taşmaz), şakakta ince favoriyle
  // başlar; tenle arasında yumuşak bir geçiş (ayva tüyü) vardır; altında boyna düşen gölgesi olur.
  const ry = r * 1.14 * (Y ? Y.y : 1), tip = y + ry + r * (0.1 + bl * 0.5) + jaw, top = y - r * 0.16;
  const ex = v => yuzEn(Y, r, (v - y) / ry);   // yüzün o yükseklikteki yarı genişliği
  const jy = y + ry * 0.8 + jaw * 0.5, jx = ex(y + ry * 0.8) * 0.98, uc = Y ? 0.55 + Y.u * 1.1 : 1;   // uc: sakalın ucu çeneye göre sivri ya da küt
  const outer = Y ? () => {   // kendi çene biçimi olan yüzde sakal o çizgiyi izler
    ctx.moveTo(x - ex(top) * 0.99, top); for (let i = 1; i <= 8; i++) { const v = top + (jy - top) * i / 8; ctx.lineTo(x - ex(v) * 0.995, v); }
    ctx.bezierCurveTo(x - jx * 0.86, tip - r * (0.25 + bl * 0.1), x - r * 0.32 * uc, tip, x, tip + r * 0.02); ctx.bezierCurveTo(x + r * 0.32 * uc, tip, x + jx * 0.86, tip - r * (0.25 + bl * 0.1), x + jx, jy);
    for (let i = 7; i >= 0; i--) { const v = top + (jy - top) * i / 8; ctx.lineTo(x + ex(v) * 0.995, v); }
  } : () => {
    ctx.moveTo(x - ex(top) * 0.99, top);
    ctx.bezierCurveTo(x - r * 1.0, y + r * 0.2, x - r * 0.98, y + ry * 0.55, x - jx, jy);
    ctx.bezierCurveTo(x - r * (0.66 + bl * 0.04), tip - r * (0.25 + bl * 0.1), x - r * 0.3, tip, x, tip + r * 0.02);
    ctx.bezierCurveTo(x + r * 0.3, tip, x + r * (0.66 + bl * 0.04), tip - r * (0.25 + bl * 0.1), x + jx, jy);
    ctx.bezierCurveTo(x + r * 0.98, y + ry * 0.55, x + r * 1.0, y + r * 0.2, x + ex(top) * 0.99, top);
  };
  const inner = () => {   // yanak çizgisi ve ağız çevresi (sağdan sola)
    ctx.lineTo(x + r * 0.86, top + r * 0.02);
    ctx.bezierCurveTo(x + r * 0.84, y + r * 0.22, x + r * 0.7, y + r * 0.42, x + r * 0.5, y + r * 0.5);
    ctx.quadraticCurveTo(x + r * 0.38, my + r * 0.0, x + r * 0.34, my + r * 0.1 + jaw);
    ctx.quadraticCurveTo(x, my + r * 0.26 + jaw, x - r * 0.34, my + r * 0.1 + jaw);
    ctx.quadraticCurveTo(x - r * 0.38, my + r * 0.0, x - r * 0.5, y + r * 0.5);
    ctx.bezierCurveTo(x - r * 0.7, y + r * 0.42, x - r * 0.84, y + r * 0.22, x - r * 0.86, top + r * 0.02);
  };
  const shape = () => { ctx.beginPath(); outer(); inner(); ctx.closePath(); };
  // boyna ve yakaya düşen gölge
  ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.beginPath(); ctx.ellipse(x + r * 0.08, tip - r * 0.05, r * 0.55, r * 0.22, 0, 0, TAU); ctx.fill();
  // ayva tüyü: yanakta sakaldan tene yumuşak geçiş
  ctx.save(); if (Y) kafa(ctx, x, y, r, ry, Y); else { ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, TAU); } ctx.clip();
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  for (const [w, a] of [[0.22, 0.12], [0.13, 0.2]]) {
    ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.lineWidth = r * w; ctx.beginPath(); ctx.moveTo(x + r * 0.86, top + r * 0.02); inner(); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.restore();
  shape(); ctx.fillStyle = col; ctx.fill();
  // hacim: çene altında koyu, sol üstte ışık; dokular sakalın içinde kalır
  ctx.save(); shape(); ctx.clip();
  { const g = ctx.createRadialGradient(x + r * 0.35, tip, 0, x + r * 0.35, tip, r * (0.9 + bl * 0.3));   // çene altında yumuşak hacim gölgesi
    g.addColorStop(0, "rgba(0,0,0,.2)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(x - r * 1.2, y, r * 2.4, tip - y + r * 0.2); }
  ctx.lineCap = "round";
  for (const [k, c, w] of [[-0.62, dk(col, 0.82), 0.03], [-0.3, dk(col, 0.82), 0.03], [0, dk(col, 0.82), 0.03], [0.3, dk(col, 0.82), 0.03], [0.62, dk(col, 0.82), 0.03], [-0.45, dk(col, 1.14), 0.02], [0.15, dk(col, 1.14), 0.02], [0.47, dk(col, 1.14), 0.02]]) {
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, r * w); ctx.beginPath();
    ctx.moveTo(x + k * r * 0.95, y + r * 0.45); ctx.quadraticCurveTo(x + k * r * 0.85, y + ry + jaw, x + k * r * 0.3, tip - r * 0.06 - Math.abs(k) * r * 0.1); ctx.stroke();
  }
  ctx.restore();
  // çene hattı: sakalın dış kenarında ince koyu çizgi, yüzle aynı
  ctx.strokeStyle = dk(col, 0.7); ctx.lineWidth = Math.max(1, r * 0.03); ctx.beginPath(); outer(); ctx.stroke();
}
// Yarım boy gövde: kaftan, yaka, iç entari, düğmeler. Kollar ayrı çizilir ama aynı kumaşla omza kaynar.
function bustBody(ctx, s, sh, top, L, G, fill, line, lw) {
  const { jx, n, yt } = G;
  G.yol = () => { ctx.beginPath(); ctx.moveTo(-n, top - s * 0.012);
    ctx.bezierCurveTo(-jx * 0.45, top - s * 0.002, -jx * 0.8, yt - s * 0.002, -jx, yt); ctx.bezierCurveTo(-jx * 1.2, yt + s * 0.02, -jx * 1.12, top + s * 0.16, -jx * 1.02, top + s * 0.3);
    ctx.lineTo(-jx * 1.06, s * 0.03); ctx.lineTo(jx * 1.06, s * 0.03); ctx.lineTo(jx * 1.02, top + s * 0.3);
    ctx.bezierCurveTo(jx * 1.12, top + s * 0.16, jx * 1.2, yt + s * 0.02, jx, yt); ctx.bezierCurveTo(jx * 0.8, yt - s * 0.002, jx * 0.45, top - s * 0.002, n, top - s * 0.012); ctx.closePath(); };
  G.yol(); ctx.strokeStyle = line; ctx.lineWidth = lw * 1.6; ctx.stroke(); ctx.fillStyle = fill; ctx.fill();
  ctx.save(); G.yol(); ctx.clip();
  const st = s * 0.095;
  if (L.des) kumasDeseni(ctx, L.des, [-jx, top + s * 0.02, jx, s * 0.02], st, s * DES_B, L.trim, px => Math.abs(px) < sh * (L.yaka === "dik" ? 0.52 : 0.42) || (L.des !== "cizgi" && L.des !== "serit" && Math.abs(px) > jx - G.r * 0.9));
  else if (!L.mail) for (let yy = top + s * 0.11, row = 0; yy < 0; yy += st, row++) for (let xx = -jx; xx < jx; xx += st) { const px = xx + (row % 2 ? st / 2 : 0); if (Math.abs(px) > sh * 0.42 && Math.abs(px) < jx - G.r * 0.9) cintemani(ctx, px, yy, s); }
  // iç entari: boyundan aşağı hafifçe genişleyen şerit; zırhlıda zincir örgü
  if (L.yaka === "dik") { ctx.restore(); caprast(ctx, s, sh, top, L, lw); return; }
  const iw = sh * (L.mail ? 0.45 : 0.22), ib = sh * (L.mail ? 0.55 : 0.3), inner = L.inner || "#efe3c8";
  ctx.beginPath(); ctx.moveTo(-iw, top - s * 0.012); ctx.lineTo(-ib, s * 0.02); ctx.lineTo(ib, s * 0.02); ctx.lineTo(iw, top - s * 0.012); ctx.closePath();
  ctx.fillStyle = inner; ctx.fill(); ctx.strokeStyle = dk(inner, 0.8); ctx.lineWidth = lw * 0.7; ctx.stroke();
  if (L.mail) { ctx.strokeStyle = dk("#9aa0a8", 0.7); ctx.lineWidth = 1; for (let yy = top + s * 0.02; yy < 0; yy += s * 0.025) { ctx.beginPath(); for (let xx = -ib; xx < ib; xx += s * 0.025) { ctx.moveTo(xx + s * 0.008, yy); ctx.arc(xx, yy, s * 0.008, 0, Math.PI); } ctx.stroke(); } }
  ctx.restore();
  for (const k of [-1, 1]) { ctx.strokeStyle = dk(L.trim, 0.62); ctx.lineWidth = s * 0.02; ctx.beginPath(); ctx.moveTo(k * iw * 1.15, top - s * 0.008); ctx.lineTo(k * ib * 1.17, s * 0.02); ctx.stroke(); ctx.strokeStyle = L.trim; ctx.lineWidth = s * 0.014; ctx.stroke(); }
  if (!L.mail) for (let i = 0; i < 6; i++) { const yy = top + s * (0.07 + i * 0.065); if (yy > -s * 0.01) break;
    ctx.strokeStyle = dk(L.trim, 0.75); ctx.lineWidth = s * 0.005; ctx.beginPath(); ctx.moveTo(-s * 0.026, yy); ctx.lineTo(s * 0.026, yy); ctx.stroke();
    E(ctx, dk(L.trim, 0.62), 0, yy + s * 0.001, s * 0.012, s * 0.012); E(ctx, L.trim, -s * 0.001, yy - s * 0.001, s * 0.009, s * 0.009); }
}

function hat(ctx, x, y, r, L, t) {
  const line = "rgba(90,70,40,.55)", lw = Math.max(1, r * 0.06);
  const stroke = () => { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke(); };
  if (L.hat === "kavuk" || L.hat === "orfi" || L.hat === "sarik") {
    // ortak sarık: kavukta renkli külah, örfide iri ve yüksek ak sarık, sade sarıkta külah yok
    const o = L.hat === "kavuk" ? { cap: L.top || "#a8452f" } : L.hat === "orfi" ? { cap: "#e6ddc8", w: 1.12, h: 1.3 } : { cap: false, h: 0.85, w: 0.98 };
    drawSarik(ctx, x, y, r, { ...o, ...(L.sr || null), plume: L.plume, t, ry: r * 1.14 });
  } else if (L.hat === "kallavi") { // vezir kallavisi: uzun koni, altın şerit çapraz
    poly(ctx, "#f6f1e6", [[x - r * 0.95, y - r * 0.75], [x + r * 0.95, y - r * 0.75], [x + r * 0.62, y - r * 2.7], [x - r * 0.62, y - r * 2.7]], line, lw);
    ctx.fillStyle = "#f6f1e6"; ctx.beginPath(); ctx.ellipse(x, y - r * 2.7, r * 0.62, r * 0.18, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = r * 0.16; ctx.beginPath(); ctx.moveTo(x - r * 0.85, y - r * 1.2); ctx.lineTo(x + r * 0.7, y - r * 2.4); ctx.stroke();
    ctx.fillStyle = "#e6ddc8"; ctx.beginPath(); ctx.ellipse(x, y - r * 0.82, r * 1.02, r * 0.3, 0, 0, TAU); ctx.fill();
  } else if (L.hat === "hotoz") { // mücevherli hotoz
    poly(ctx, L.cap, [[x - r * 0.8, y - r * 0.8], [x + r * 0.8, y - r * 0.8], [x + r * 0.62, y - r * 1.85], [x - r * 0.62, y - r * 1.85]], line, lw);
    ctx.fillStyle = "#c9a24a"; ctx.fillRect(x - r * 0.82, y - r * 0.95, r * 1.64, r * 0.18);
    for (let i = 0; i < 5; i++) E(ctx, i % 2 ? "#f6efe2" : "#b0222e", x - r * 0.6 + i * r * 0.3, y - r * 0.86, r * 0.06, r * 0.06);
    E(ctx, "#2a8f9a", x, y - r * 1.4, r * 0.14, r * 0.17); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(x, y - r * 1.4, r * 0.18, r * 0.21, 0, 0, TAU); ctx.stroke();
    E(ctx, "#f4efe4", x + r * 0.62, y - r * 0.5, r * 0.05, r * 0.05); E(ctx, "#f4efe4", x - r * 0.62, y - r * 0.5, r * 0.05, r * 0.05);
  } else if (L.hat === "kizilbork") { // sipahi ağası: dilimli kırmızı külah, dolama sarık (püskül ve düz tepe yok, fese benzemez)
    ctx.fillStyle = "#9a2424"; ctx.beginPath(); ctx.moveTo(x - r * 0.72, y - r * 0.9); ctx.bezierCurveTo(x - r * 0.74, y - r * 1.7, x - r * 0.35, y - r * 2.08, x, y - r * 2.12); ctx.bezierCurveTo(x + r * 0.35, y - r * 2.08, x + r * 0.74, y - r * 1.7, x + r * 0.72, y - r * 0.9); ctx.closePath(); ctx.fill(); stroke();
    ctx.strokeStyle = "rgba(60,8,8,.55)"; ctx.lineWidth = r * 0.04; for (const k of [-0.5, -0.17, 0.17, 0.5]) { ctx.beginPath(); ctx.moveTo(x + k * r * 1.1, y - r); ctx.quadraticCurveTo(x + k * r * 1.15, y - r * 1.7, x, y - r * 2.1); ctx.stroke(); }
    drawSarik(ctx, x, y, r, { cap: false, h: 0.62, w: 1.02, t, ry: r * 1.14 });
  } else if (L.hat === "bork") { // yeniçeri börkü: ak keçe, alında sırma şerit, tepesi arkaya kıvrılıp omza iner
    ctx.fillStyle = "#d8ccb2"; ctx.beginPath(); ctx.moveTo(x - r * 0.4, y - r * 1.9); ctx.quadraticCurveTo(x - r * 1.5, y - r * 1.7, x - r * 1.42, y - r * 0.2); ctx.lineTo(x - r * 1.1, y + r * 0.75); ctx.quadraticCurveTo(x - r * 0.8, y + r * 0.6, x - r * 0.85, y - r * 0.4); ctx.closePath(); ctx.fill(); stroke();
    ctx.fillStyle = "#f4eddd"; ctx.beginPath(); ctx.moveTo(x - r * 0.98, y - r * 0.5); ctx.lineTo(x - r * 0.86, y - r * 1.75); ctx.quadraticCurveTo(x - r * 0.2, y - r * 2.25, x + r * 0.72, y - r * 1.95); ctx.lineTo(x + r * 0.98, y - r * 0.5); ctx.quadraticCurveTo(x, y - r * 0.85, x - r * 0.98, y - r * 0.5); ctx.fill(); stroke();
    ctx.fillStyle = "rgba(120,96,60,.18)"; ctx.beginPath(); ctx.moveTo(x + r * 0.35, y - r * 2.05); ctx.lineTo(x + r * 0.72, y - r * 1.95); ctx.lineTo(x + r * 0.98, y - r * 0.5); ctx.lineTo(x + r * 0.5, y - r * 0.68); ctx.fill();
    ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = r * 0.2; ctx.beginPath(); ctx.moveTo(x - r * 0.96, y - r * 0.58); ctx.quadraticCurveTo(x, y - r * 0.95, x + r * 0.96, y - r * 0.58); ctx.stroke(); ctx.strokeStyle = "#8a6a2a"; ctx.lineWidth = r * 0.03; ctx.stroke();
    ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.moveTo(x - r * 0.1, y - r * 0.8); ctx.lineTo(x + r * 0.1, y - r * 0.8); ctx.lineTo(x + r * 0.07, y - r * 1.5); ctx.lineTo(x - r * 0.07, y - r * 1.5); ctx.fill(); ctx.strokeStyle = "#8a6a2a"; ctx.stroke();
  } else if (L.hat === "migfer") { // sivri miğfer, burun siperi, zincir peçe
    ctx.fillStyle = "#b8bcc4"; ctx.beginPath(); ctx.moveTo(x - r * 1.05, y - r * 0.45); ctx.quadraticCurveTo(x - r * 1.0, y - r * 1.5, x, y - r * 2.25); ctx.quadraticCurveTo(x + r * 1.0, y - r * 1.5, x + r * 1.05, y - r * 0.45); ctx.closePath(); ctx.fill(); stroke();
    ctx.fillStyle = "#9aa0a8"; ctx.fillRect(x - r * 0.06, y - r * 0.6, r * 0.12, r * 0.75);
    ctx.fillStyle = "#c9a24a"; ctx.fillRect(x - r * 1.05, y - r * 0.6, r * 2.1, r * 0.12);
    ctx.strokeStyle = "#8a9098"; ctx.lineWidth = 1; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(x - r * 1.05, y - r * 0.4 + i * r * 0.15); ctx.lineTo(x - r * 1.15, y - r * 0.3 + i * r * 0.15); ctx.moveTo(x + r * 1.05, y - r * 0.4 + i * r * 0.15); ctx.lineTo(x + r * 1.15, y - r * 0.3 + i * r * 0.15); ctx.stroke(); }
  } else if (L.hat === "kulah") { // keçe külah: yumuşak tepe, dikişli dilim, alında dolama tülbent
    ctx.fillStyle = L.cap; ctx.beginPath(); ctx.moveTo(x - r * 0.92, y - r * 0.55); ctx.bezierCurveTo(x - r * 0.95, y - r * 1.3, x - r * 0.55, y - r * 1.95, x - r * 0.08, y - r * 2.02); ctx.bezierCurveTo(x + r * 0.5, y - r * 2.0, x + r * 0.95, y - r * 1.3, x + r * 0.92, y - r * 0.55); ctx.closePath(); ctx.fill(); stroke();
    ctx.fillStyle = "rgba(0,0,0,.13)"; ctx.beginPath(); ctx.moveTo(x + r * 0.35, y - r * 1.9); ctx.quadraticCurveTo(x + r * 0.95, y - r * 1.3, x + r * 0.92, y - r * 0.55); ctx.lineTo(x + r * 0.4, y - r * 0.6); ctx.quadraticCurveTo(x + r * 0.55, y - r * 1.3, x + r * 0.35, y - r * 1.9); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = r * 0.035; for (const k of [-0.42, 0, 0.42]) { ctx.beginPath(); ctx.moveTo(x + k * r, y - r * 0.8); ctx.quadraticCurveTo(x + k * r * 1.1, y - r * 1.5, x, y - r * 2); ctx.stroke(); }
    if (L.wrap !== false) { ctx.save(); ctx.lineCap = "round"; for (const [dy, c] of [[-0.62, "#e2d6bc"], [-0.78, "#f3ecdc"], [-0.92, "#e9dfca"]]) { ctx.strokeStyle = c; ctx.lineWidth = r * 0.19; ctx.beginPath(); ctx.moveTo(x - r * 0.95, y + r * (dy + 0.03)); ctx.quadraticCurveTo(x, y + r * (dy - 0.2), x + r * 0.95, y + r * (dy + 0.03)); ctx.stroke(); } ctx.restore(); }
  } else if (L.hat === "takke") { // işlemeli takke: başı saran kubbe, kenarında dikişli şerit
    const col = L.cap || "#7a5a3a"; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - r * 0.98, y - r * 0.45); ctx.bezierCurveTo(x - r * 1.0, y - r * 1.1, x - r * 0.6, y - r * 1.42, x, y - r * 1.44); ctx.bezierCurveTo(x + r * 0.6, y - r * 1.42, x + r * 1.0, y - r * 1.1, x + r * 0.98, y - r * 0.45); ctx.quadraticCurveTo(x, y - r * 0.82, x - r * 0.98, y - r * 0.45); ctx.fill(); stroke();
    ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = r * 0.035; for (const k of [-0.6, -0.2, 0.2, 0.6]) { ctx.beginPath(); ctx.moveTo(x + k * r, y - r * 0.68); ctx.quadraticCurveTo(x + k * r * 0.9, y - r * 1.2, x, y - r * 1.42); ctx.stroke(); }
    ctx.strokeStyle = dk(col[0] === "#" ? col : "#7a5a3a", 0.72); ctx.lineWidth = r * 0.15; ctx.beginPath(); ctx.moveTo(x - r * 0.95, y - r * 0.55); ctx.quadraticCurveTo(x, y - r * 0.92, x + r * 0.95, y - r * 0.55); ctx.stroke();
    for (let i = 0; i < 9; i++) { const k = -1 + i * 0.25; E(ctx, "#e3c27a", x + k * r * 0.88, y - r * (0.735 - k * k * 0.16), r * 0.035, r * 0.035); }
  }
}

// alt: adın altında küçük yazıyla kim olduğu ("baban", "kütüphaneci"); kutu yukarı doğru büyür
export function nameTag(ctx, x, y, name, fs, alt) {
  const yazi = `600 ${fs}px "Cormorant Garamond", Georgia, serif`, ince = `italic 500 ${Math.max(11, fs * 0.82)}px "Cormorant Garamond", Georgia, serif`;
  ctx.font = yazi; let tw = ctx.measureText(name).width; if (alt) { ctx.font = ince; tw = Math.max(tw, ctx.measureText(alt).width); }
  const b = fs * (alt ? 2.5 : 1.6); tw += fs * 1.4; if (alt) y -= fs * 0.9; const tx = x - tw / 2;
  ctx.fillStyle = "rgba(18,4,7,.86)"; ctx.fillRect(tx, y, tw, b);
  ctx.strokeStyle = "rgba(232,194,122,.7)"; ctx.lineWidth = 1; ctx.strokeRect(tx + 0.5, y + 0.5, tw - 1, b - 1);
  ctx.fillStyle = "#F4E7CC"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = yazi; ctx.fillText(name, x, y + fs * 0.8);
  if (alt) { ctx.font = ince; ctx.fillStyle = "#d9bd8c"; ctx.fillText(alt, x, y + fs * 1.78); }
}
// Sahnede, ön planda duran konuşan kişi + adı
export function drawSpeakerFlat(ctx, w, h, id, name, o = {}) {
  const s = Math.min(h * 0.95, w * 0.7), x = o.x ?? Math.max(s * 0.33, w * 0.2), y = h + s * 0.03;
  drawTalker(ctx, x, y, s, id, o);
  if (!name) return;
  const fs = Math.max(12, Math.min(16, s * 0.05));
  nameTag(ctx, x, h - fs * 2.1, name, fs, o.kim);
}

// Küçük tuvale yüz (sofra başlığı gibi yerler için): kadife zemin üstünde yarım boy
export function talkerCanvas(cv, id, o = {}) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth || 64, h = cv.clientHeight || 80;
  cv.width = w * dpr; cv.height = h * dpr; const ctx = cv.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#4a1420"); g.addColorStop(1, "#1d0609");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  drawTalker(ctx, w / 2, h * 1.02, h * 1.05, id, o);
}
