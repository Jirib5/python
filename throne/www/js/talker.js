// Konuşan kişiler: sahnede yağlı boya portre yerine, haritadaki gibi sade ama canlı bir yarım boy.
// Nefes alır, göz kırpar, konuşurken ağzı oynar ve eli hareket eder; yüz ifadesi ruh hâline göre değişir.
// Görkemli yağlı boya portreler yalnızca karakterler sayfasında kalır.
import { goz, bakis, agiz } from "./canli.js";
import { _t, isEN } from "./i18n.js";
import { drawSarik } from "./sarik.js";
import { baslikCiz, baslikArkasi, firfir } from "./basliklar.js";
import { ortuArka, ortuGerdan, basortuFront } from "./basortu.js";
import { kol, kumas } from "./insan.js";
import { eyeColor } from "./face.js";
import { gozluk } from "./gozluk.js";
import { SEN } from "./sehzadeler.js";
import { dudak } from "./dudak.js";
import { kafa, yuzEn, izler, caprast } from "./sehzadeciz.js";
import { ten, kulak, sacArka, sakak, goz as gozCiz, burun, kas, yasCizgi, golge } from "./yuzboya.js";
import { kisiYuz, sacRengi } from "./kisiyuz.js";
import { kumasDeseni, kolSerit, motif } from "./kumasdesen.js";
import { jest, yasCiz, terCiz, bezCiz, onlukCiz } from "./jest.js";
const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); ctx.fill(); };
const dk = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };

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
  ali:      { skin: "#d39c74", robe: "#2f5a3a", trim: "#9a3a2a", inner: "#eee4cc", hat: "kulah", cap: "#7a5a34", egik: 0.3, hh: 0.86, age: 14 },
  dervis:   { skin: "#c9946e", robe: "#6a5a44", trim: "#8a7a5a", inner: "#d8ccb0", hat: "kulah", cap: "#a08c64", wrap: false, hh: 1.22, beard: "#e2ddd4", beardLen: 1.25, age: 72 },
  kadi:     { skin: "#dcae8c", robe: "#3a3a44", trim: "#d8cfa8", inner: "#efe8d8", hat: "orfi", beard: "#d8d2c8", beardLen: 1, age: 62 },
  alaybey:  { skin: "#c8946a", robe: "#7a2a1a", trim: "#c9a24a", inner: "#d8c8a8", hat: "kavuk", top: "#7a2a1a", beard: "#2a1a10", beardLen: 0.5, mustache: true, fur: "#5a3a22", age: 46 },
  subasi:   { skin: "#c48a62", robe: "#2a3a2a", trim: "#a8885a", inner: "#d8c8a8", hat: "sarik", beard: "#3a2a1a", beardLen: 0.35, mustache: true, age: 40 },
  bayram:   { skin: "#d6a07c", robe: "#4a2a5a", trim: "#c9a24a", inner: "#efe4cc", hat: "kavuk", top: "#4a2a5a", beard: "#6a5a4a", beardLen: 0.8, fur: "#6a4a2e", age: 55 },
  tuccar:   { skin: "#d8a888", robe: "#2a6a6a", trim: "#e3c06a", inner: "#efe4cc", hat: "sarik", beard: "#a8421a", beardLen: 0.95, age: 50 },
  yoruk:    { skin: "#b9805a", robe: "#6a3a22", trim: "#c9a24a", inner: "#d8c8a8", hat: "kulah", cap: "#ece4d2", beard: "#e8e4dc", beardLen: 0.9, mustache: true, fur: "#5a3a22", age: 62 },
  muderris: { skin: "#e0b090", robe: "#1e2a3a", trim: "#d8cfa8", inner: "#e8e0cc", hat: "orfi", beard: "#1a1410", beardLen: 0.9, age: 45 },
  agop:     { skin: "#d2a07a", robe: "#2e3e66", trim: "#a8282a", inner: "#e8dcc4", hat: "takke", cap: "#3a3a5a", beard: "#3a2a1e", beardLen: 0.6, mustache: true, age: 50 },
  hizir:    { skin: "#c8946a", robe: "#5a2418", trim: "#b08a3a", inner: "#d8c8a8", hat: "kavuk", top: "#5a2418", beard: "#1e140c", beardLen: 0.45, mustache: true, fur: "#3a2a1a", age: 44 },
  ulak:     { skin: "#c48a62", robe: "#7a4a22", trim: "#8a6a3a", inner: "#d8c8a8", hat: "kulah", cap: "#8a6a40", egik: -0.24, mustache: true, beard: "#2a1a10", beardLen: 0.12, age: 30 },
  kerem:    { skin: "#c08458", robe: "#6a5a44", trim: "#8a7a5a", inner: "#d8ccb0", hat: "takke", cap: "#8a3a2a", age: 13 },
  huseyin:  { skin: "#e0b090", robe: "#2c4f7c", trim: "#e3c06a", inner: "#efe4cc", hat: "kavuk", top: "#2c4f7c", beard: "#3a2a1e", beardLen: 0.6, fur: "#5a3a22", age: 40 },
  hekim:    { skin: "#d8a884", robe: "#2f4a3a", trim: "#c9a24a", inner: "#eee4cc", hat: "sarik", beard: "#9a948a", beardLen: 0.8, age: 55 },
  // adları CHAR ya da INFORMANTS'ta olmayanlar kendi adını burada taşır
  muhafiz:  { name: _t("Muhafızbaşı"), skin: "#c08458", robe: "#24406e", trim: "#c9a24a", inner: "#e8dcc4", hat: "bork", beard: "#2a1a10", beardLen: 0.3, mustache: true, age: 42 },
  davud:    { name: _t("Muhafız Davud"), skin: "#d8a47c", robe: "#2f5a7a", trim: "#c9a24a", inner: "#efe4cc", hat: "bork", mustache: true, beard: "#6a4422", beardLen: 0.08, age: 21 },
  asci:     { name: _t("Hüseyin Usta"), skin: "#dca27c", robe: "#e6dcc6", trim: "#8a3a2a", inner: "#f6f0e2", hat: "sarik", beard: "#7a5236", beardLen: 0.5, mustache: true, age: 48, onluk: 1 },
  seyis:    { name: _t("Seyis Hasan"), skin: "#b87c52", robe: "#5a4a34", trim: "#8a6a3a", inner: "#d8c8a8", hat: "sarik", beard: "#4a3422", beardLen: 0.45, age: 44 },
  mahmud:   { name: _t("Kara Mahmud"), skin: "#a86c46", robe: "#3a2a2a", trim: "#8a2a30", inner: "#b8a488", hat: "takke", cap: "#2a2226", beard: "#120c08", beardLen: 0.4, mustache: true, age: 36 },
  simitci:  { name: _t("Ali"), skin: "#c98e64", robe: "#9a6a3a", trim: "#7a2a2a", inner: "#e6d8b8", hat: "takke", cap: "#7a2a2a", age: 10 },   // çarşıdaki Ali; bahçıvanın çırağı Ali ayrı biridir
  hamdi:    { name: _t("Şeyh Hamdi"), skin: "#d8a888", robe: "#2f5a44", trim: "#d8cfa8", inner: "#efe8d8", hat: "orfi", beard: "#f0ece4", beardLen: 1.2, age: 70 },
  talebe:   { name: _t("Talebe"), skin: "#e0b090", robe: "#6a5a3a", trim: "#b8a47a", inner: "#efe8d8", hat: "sarik", beard: "#3a2414", beardLen: 0.08, age: 19 },
  musa:     { name: _t("Attar Musa"), skin: "#d6a07c", robe: "#7a5a1e", trim: "#2f5a3a", inner: "#efe4cc", hat: "sarik", beard: "#b8b0a4", beardLen: 0.8, age: 58 },
  kervanci: { name: _t("Kervancı"), skin: "#a8704a", robe: "#8a5a2a", trim: "#c9a24a", inner: "#e0d0b0", hat: "sarik", beard: "#3a2414", beardLen: 0.7, mustache: true, age: 47 },
  muhtesip: { name: _t("Muhtesip"), skin: "#d2a07a", robe: "#3a2f4a", trim: "#c9a24a", inner: "#efe4cc", hat: "kavuk", top: "#3a2f4a", beard: "#5a4a3a", beardLen: 0.7, age: 50 },
  hasta:    { name: isEN ? "Patient" : "Hasta", skin: "#e2c4a8", robe: "#a89a80", trim: "#8a7a5a", inner: "#f0e8d8", hat: "takke", cap: "#d8ccb0", mustache: true, beard: "#6a4a2e", beardLen: 0.1, age: 26 },
  arzuhalci:{ name: _t("Köylü"), skin: "#b87e56", robe: "#6a5236", trim: "#8a6a3a", inner: "#d8c8a8", hat: "kulah", cap: "#b8a47c", egik: 0.2, hh: 0.84, beard: "#6a5a4a", beardLen: 0.6, age: 52 },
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
  if (!L.yuz && !L.ks) { const Z = kisiYuz(id, L); for (const k in Z) if (k === "sr") L.sr = { ...Z.sr, ...(L.sr || null) }; else if (L[k] === undefined) L[k] = Z[k]; }   // herkesin kendi yüzü ve sarığı
  const line = dk(L.robe, 0.5), lw = Math.max(1.2, s * 0.005);
  const t = o.t || 0, talk = o.talk || 0, J = o.jest ? jest(o.jest, o.jest.q, t) : {}, expr = J.ex || o.expr || "sakin", dir = o.dir || 1;
  const omz = (J.omuz || 0) * s * 0.026, hick = J.hick ? Math.pow(Math.max(0, Math.sin(t * 2.6)), 12) * s * 0.009 : 0, sars = J.gul ? Math.abs(Math.sin(t * 13)) * s * 0.007 * J.gul : 0;   // jest: omuz silkme, hıçkırık, gülerken sarsılma
  const breathe = Math.sin(t * 1.7 + (o.seed || 0)) * s * 0.0055 - hick - sars;
  ctx.save(); ctx.translate(x, y + (J.egil || 0) * s * 0.02); ctx.scale(dir, 1);
  ctx.rotate((J.yan || 0) + Math.sin(t * 0.53 + (o.seed || 0)) * 0.006 + talk * (0.012 + Math.sin(t * 1.9) * 0.008));   // gövde yavaşça salınır, konuşan öne eğilir
    // gövde: geniş omuzlar, kaftan, önü açık yaka
  const sh = s * (L.woman ? 0.19 : 0.22) * (L.gen || 1), top = -s * 0.46 + breathe - omz, HR = s * (L.age < 16 ? 0.118 : 0.125);
  const hyA = top + s * 0.02 - s * 0.165, kadin = L.hat === "yasmak", G = govdeOlcu(s, sh, top, L.woman), fill = kumas(ctx, L.robe, -sh * 1.3, sh * 1.5);
  ctx.save(); ctx.beginPath(); ctx.rect(-s, -s * 2, s * 2, s * 2); ctx.clip();   // yarım boy: gövde çerçevenin altında biter
  // örtü hotozdan omuzların arkasına, sırta iner
  if (kadin) ortuArka(ctx, 0, hyA, HR, HR * 1.14, { color: L.scarf || "#efe4cc", sh: sh * 1.16, shY: top + s * 0.03, drop: s * 0.6, sway: Math.sin(t * 0.9) * s * 0.003, lw });
  if (!kadin) baslikArkasi(ctx, L.hat, 0, hyA, HR, { cap: L.cap, dir: -1 });   // börkün yatırması, baratanın ucu omzun ardına iner
  bustBody(ctx, s, sh, top, L, G, fill, line, lw);
  if (L.onluk) onlukCiz(ctx, s, G.jx);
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
  const nod = Math.sin(t * 0.7 + (o.seed || 0)) * 0.02 + bakis(t, o.seed || 0, 2.7) * 0.018 + talk * (Math.sin(t * 2.9) * 0.022) + (o.gaze || 0) * 0.03;
  // Evet: baş iki kez ağır ağır öne iner (yüz aşağı kayar, çene göğse yaklaşır). Hayır: baş boynun üstünde iki yana döner (yüz yana kayar, kulak saklanır).
  const evet = Math.max(basEvet(o.nodT), J.egil || 0), hayir = basHayir(o.hayirT);
  ctx.save(); ctx.translate(hayir * s * 0.008, top + omz * 1.12 + s * 0.02 + evet * s * 0.012); ctx.rotate(nod * (1 - Math.min(1, Math.abs(hayir) + evet) * 0.7) + hayir * 0.03);
  const Y = L.yuz || DUZ, bk = (L.gen > 1.05 ? 1.14 : 1) * (L.age < 18 ? 1.02 : L.age > 60 ? 1.02 : 1.12), sac = sacRengi(L);
  const hy = -s * 0.165, hr = HR, kw = hr * Y.g, kh = hr * 1.14 * Y.y;
  if (!kadin) {
    sacArka(ctx, 0, hy, hr, kw, sac, hayir);   // ensedeki kısa saç, kulağın gerisinde
    // boyun: iri yapılıda ve yetişkinde kalın; çenenin gölgesi düşer
    const by = () => { ctx.beginPath(); ctx.moveTo(-s * 0.052 * bk, -s * 0.09); ctx.lineTo(s * 0.052 * bk, -s * 0.09); ctx.quadraticCurveTo(s * 0.051 * bk, -s * 0.045, s * 0.062 * bk, -s * 0.012); ctx.quadraticCurveTo(0, s * 0.016, -s * 0.062 * bk, -s * 0.012); ctx.quadraticCurveTo(-s * 0.051 * bk, -s * 0.045, -s * 0.052 * bk, -s * 0.09); ctx.closePath(); };
    by(); const bg = ctx.createLinearGradient(-s * 0.06, 0, s * 0.06, 0); bg.addColorStop(0, golge(L.skin, 0.88)); bg.addColorStop(0.4, golge(L.skin, 0.98)); bg.addColorStop(1, golge(L.skin, 0.74)); ctx.fillStyle = bg; ctx.fill();
    ctx.save(); by(); ctx.clip(); const cg = ctx.createLinearGradient(0, -s * 0.09, 0, s * 0.004); cg.addColorStop(0, "rgba(74,28,14,.5)"); cg.addColorStop(0.55, "rgba(74,28,14,.24)"); cg.addColorStop(1, "rgba(74,28,14,0)"); ctx.fillStyle = cg; ctx.fillRect(-s * 0.09, -s * 0.09, s * 0.18, s * 0.11);
    if (hr > 20) { ctx.strokeStyle = golge(L.skin, 0.72); ctx.lineWidth = Math.max(0.7, s * 0.0028); ctx.beginPath(); ctx.moveTo(-s * 0.038 * bk, -s * 0.05); ctx.quadraticCurveTo(-s * 0.026, -s * 0.02, -s * 0.01, -s * 0.004); ctx.moveTo(s * 0.036 * bk, -s * 0.05); ctx.quadraticCurveTo(s * 0.024, -s * 0.02, s * 0.01, -s * 0.004); ctx.stroke(); } ctx.restore();
    if (L.hat === "frenk") firfir(ctx, 0, -s * 0.022, hr, {});   // Frenk elçisinin kolalı yakası: çenenin altında
  }
  // kulak ve yüz
  if (!kadin) for (const k of [-1, 1]) kulak(ctx, 0, hy - evet * hr * 0.05, hr, k, L.skin, kw, hayir);   // örtülü hanımlarda kulak görünmez
  const basi = () => kafa(ctx, 0, hy, hr, kh, Y);
  ten(ctx, basi, 0, hy, hr, kh, L.skin, { yas: L.age, al: L.al, ex: hr * 0.395 * (0.4 + Y.g * 0.6), ey: hy - hr * 0.07, my: hy + hr * (0.6 + (Y.y - 1) * 0.6) });
  basi(); ctx.strokeStyle = golge(L.skin, 0.6); ctx.lineWidth = lw * 0.75; ctx.stroke();
  if (!kadin) sakak(ctx, 0, hy, hr, kh, Y, L.genc || (L.beard && L.beardLen > 0.2) ? L.beard : sac, { alt: L.beard && L.beardLen > 0.2 ? 0.0 : L.age < 16 ? 0.08 : 0.17, kalin: L.age > 60 ? 0.8 : 1 });
  face(ctx, hayir * hr * 0.2, hy + evet * hr * 0.17, hr, L, expr, t, talk, o.seed || 0, o.jest ? { ...o, yas: J.yas, ter: J.ter, kis: J.kis, silen: J.silen } : o);
  ctx.save(); ctx.translate(hayir * hr * 0.05, evet * hr * 0.12);
  if (L.hat === "yasmak") basortuFront(ctx, 0, hy, hr, hr * 1.14, { color: L.scarf || "#efe4cc", cap: L.cap || false, jewel: L.jewel, lw });
  else hat(ctx, 0, hy, hr, L, t);
  ctx.restore();
  ctx.restore();
  // kollar: omuzdan dirseğe hep görünür. Konuşurken ön kol dirsekten kalkar, el göğsün önünde sözü vurgular; susunca iner.
  const g = Math.min(1, Math.max(talk, o.gesture || 0)) * (J.eller && J.eller[0] && !J.eller[1] ? 1 - J.eller[0].e : 1), gg = g * g * (3 - 2 * g), a = Math.sin(t * 2.6 + (o.seed || 0)) * 0.5 + 0.5;
  // o.eller: [sol, sağ] ekrandaki yan; her biri [bilek x, y, dirsek x, y, duruş, bilekten bükülme] (boya göre) ya da null: film sahnelerinde kol istenen yere uzanır
  const EL = o.eller || [], ozel = k => EL[k < 0 ? 0 : 1];
  const el = (k, wx, wy, pose) => { const q = ozel(k), jq = !q && J.eller && J.eller[k < 0 ? 0 : 1]; let dx = q ? q[2] * s : k * (G.jx + s * 0.026), dy = q ? q[3] * s : -s * 0.012, don = q ? q[5] : 0; if (q) { wx = q[0] * s; wy = q[1] * s; pose = q[4] || "open"; }
    if (jq) { const e = jq.e; wx += (jq.w[0] * s - wx) * e; wy += (jq.w[1] * s - wy) * e; dx += (jq.d[0] * s - dx) * e; dy += (jq.d[1] * s - dy) * e; don = (jq.don || 0) * e; if (e > 0.35) pose = jq.poz; if (J.bez && e > 0.12) { const n = Math.hypot(wx - dx, wy - dy) || 1; bezCiz(ctx, J.bez, wx + (wx - dx) / n * jq.boy * s, wy + (wy - dy) / n * jq.boy * s, s, e, t); } }   // jest: el o anki yerinden duruşa geçer
    kol(ctx, [k * G.jx, G.jy, dx, dy, wx, wy], [G.r, s * 0.056, s * 0.056], { fill, line, lw: lw * 0.8, trim: L.trim, fuse: G.yol, fuseR: 1.12, alt: false, yen: L.yaka === "kol" ? L.yen : null, kolcak: L.yaka === "kol" ? "#5a3420" : null, hand: { skin: L.skin, len: s * 0.175, pose, side: -k, don } }); };
  el(-1, -G.jx * 0.9, s * 0.26, "rest");
  el(1, G.jx * 0.95 + (sh * (0.62 + 0.16 * a) - G.jx * 0.95) * gg, s * 0.26 - s * (0.26 + 0.15 + 0.08 * a) * gg, gg > 0.3 ? "open" : "rest");
  const jk = k => J.eller && J.eller[k < 0 ? 0 : 1] && J.eller[k < 0 ? 0 : 1].e > 0.02;   // jestteki kolun kumaşı düz kalır
  if (L.des === "cizgi" || L.des === "serit") for (const k of [-1, 1]) ozel(k) || jk(k) || kolSerit(ctx, L.des, [k * G.jx, G.jy, k * (G.jx + s * 0.026), L.yaka === "kol" ? -s * 0.1 : 0], G.r, s * 0.095, L.trim);
  else if (L.robe && !L.mail) for (const k of [-1, 1]) if (!ozel(k) && !jk(k)) for (let i = 0; i < (L.yaka === "kol" ? 2 : 4); i++) { const x = k * (G.jx + s * 0.022 + (i % 2 ? s * 0.016 : -s * 0.012)), y = G.jy + s * (0.03 + i * 0.085); if (!L.des) cintemani(ctx, x, y, s); else if (L.des !== "yok") motif(ctx, L.des, x, y, s * DES_B, L.trim, i + (k > 0 ? 1 : 0)); }
  ctx.restore();   // çerçeve
  ctx.restore();
}
// evet 0…1: iki yumuşak iniş, ikincisi daha hafif · hayır −1…1: üç ağır dönüş, başta ve sonda yavaşlar (saniye)
const basEvet = q => (q == null || q < 0 || q > 1.9 ? 0 : (1 - Math.cos(q / 0.95 * TAU)) / 2 * (q < 0.95 ? 1 : 0.7));
const basHayir = q => (q == null || q < 0 || q > 2.6 ? 0 : Math.sin(q / 2.6 * Math.PI * 5) * Math.pow(Math.sin(q / 2.6 * Math.PI), 0.6));
export const DUZ = { g: 1, y: 1, c: 0, e: 0, u: 0.36 };   // kendi yüzü verilmeyenin başı (tülbentli hanımlar): düz oval
const DES_B = 0.042;   // desenli kaftanda motifin boyu
const cintemani = (ctx, x, y, s) => { for (const [dx, dy] of [[0, 0], [0.009, 0.008], [-0.009, 0.008]]) E(ctx, "rgba(232,194,122,.35)", x + dx * s, y + dy * s, s * 0.005, s * 0.005); };
// Omuz ekleminin yeri ve gövdenin yolu: omuz çizgisi boyundan eğimle iner, omuz başında kolun yuvarlağına teğet geçer
function govdeOlcu(s, sh, top, kadin) {
  const jx = sh * 0.92, r = s * (kadin ? 0.054 : 0.062), jy = top + s * 0.074, n = s * 0.05, yt = jy - r;
  return { jx, jy, r, n, yt };
}

export { face as yuzCiz, hat as baslikKoy };
function face(ctx, x, y, r, L, expr, t, talk, seed, F = {}) {
  const ink = "#2a160c", lw = Math.max(1, r * 0.055);
  // göz kırpma: birkaç saniyede bir
  // ifade değişirken göz kapanıp açılır: yüz birden değil, bir kırpışın ardından değişmiş görünür (F.exprT: değişimden beri geçen süre)
  const blink = Math.min(goz(t, seed), F.exprT != null && F.exprT < 0.2 ? Math.max(0.1, F.exprT / 0.2) : 1) * (F.kis || 1);
  const Y = L.yuz, GZ = L.gz || { w: 1, h: 1, eg: 0, kr: 0 }, ex = r * 0.395 * (Y ? 0.4 + Y.g * 0.6 : 1), ey = y - r * 0.07, my = y + r * (0.6 + (Y ? (Y.y - 1) * 0.6 : 0)), genc = L.age < 24;
  if (L.cil) izler(ctx, x, y, r, { ...L, al: 0, yara: false }, ey, ex);
  // Göz biçimi ifadeye göre (1.15): o = açıklık, tilt = göz eğimi (öfkede iç uç iner, hüzünde dış uç), low = gülen gözün alt kapağı,
  // side = bakış yönü, up = yukarı bakış, asym = şüphede inik kaşın gözü kısık
  const EY = { ofkeli: { o: 0.68, tilt: 0.22 }, saskin: { o: 1.3, iris: 0.86 }, uzgun: { o: 0.8, tilt: -0.24, up: -0.03 }, supheli: { o: 0.96, asym: 0.62, side: 0.06 },
    mutlu: { o: 0.84, low: 0.4 }, endiseli: { o: 1.1, tilt: -0.1 }, duygulu: { o: 0.94, low: 0.3, tilt: -0.12 }, sogukkanli: { o: 0.76 }, gururlu: { o: 0.84, up: -0.015 }, dusunceli: { o: 0.92, side: 0.05, up: -0.035 } }[expr] || { o: 1 };
  const kor = F.goz === "kor", look = kor ? 0 : (F.gaze ? F.gaze * 0.07 : bakis(t, seed) * 0.05) * r + (EY.side || 0) * r;   // görmeyen göz kimseyi izlemez, irisi bulutludur
  if (F.goz === "kapali") for (const sgn of [-1, 1]) {   // kapalı göz: kapak iner, kirpik çizgisi aşağı kavis yapar
    const cx = x + sgn * ex, rw = r * 0.19 * GZ.w;
    E(ctx, golge(L.skin, 0.95), cx, ey, rw, r * 0.1);
    ctx.lineCap = "round"; ctx.strokeStyle = golge(L.skin, 0.3); ctx.lineWidth = lw * 1.1; ctx.beginPath(); ctx.ellipse(cx, ey + r * 0.005, rw, r * 0.085, 0, Math.PI * 0.06, Math.PI * 0.94); ctx.stroke();
    ctx.strokeStyle = golge(L.skin, 0.72); ctx.lineWidth = lw * 0.5; ctx.beginPath(); ctx.ellipse(cx, ey - r * 0.01, rw * 0.96, r * 0.1, 0, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  }
  else for (const sgn of [-1, 1]) {
    const o = EY.o * (EY.asym && sgn < 0 ? EY.asym : 1);
    gozCiz(ctx, x + sgn * ex, ey, r, r * 0.192 * GZ.w, r * 0.102 * o * blink * GZ.h, (EY.tilt || 0) * -0.6 + GZ.eg, { ten: L.skin, renk: L.eye || "#4a3020", sgn, bak: look, up: EY.up || 0, iris: (EY.iris || 1) * (GZ.h > 1.15 ? 1.08 : 1), kirpik: L.woman ? Math.max(0.55, GZ.kr || 0) : GZ.kr || 0, kadin: L.woman, kor, alt: blink > 0.6 ? EY.low : 0, yas: L.age || 30, kisik: o < 0.8 });
  }
  // kaşlar ifadeye göre: [0]>0 iç uçlar iner (öfke), <0 kalkar (endişe); [1] yükseklik; [2] kavis
  const brow = { ofkeli: [0.3, 0.05, -0.02], endiseli: [-0.26, -0.04, 0.02], duygulu: [-0.2, -0.05, 0.04], uzgun: [-0.32, 0, 0.03], saskin: [0, -0.13, 0.08], supheli: [0.15, 0.02, 0], mutlu: [-0.04, -0.05, 0.05], gururlu: [-0.02, -0.04, 0.03], sogukkanli: [0.06, 0.01, 0], dusunceli: [-0.1, -0.03, 0.02] }[expr] || [-0.02, -0.02, 0.02];
  const kr = L.brow || (L.beard ? (L.age > 55 ? "#a8a197" : L.beard) : L.hair && L.hair[0] === "#" ? L.hair : L.sac || ink), KS = L.ks || { w: 0.08, u: 1, y: 0.02, eg: 0, al: 0 };
  for (const sgn of [-1, 1]) {
    const [be, bh, bk] = expr === "supheli" && sgn > 0 ? [-0.02, -0.12, 0.07] : brow;   // şüphede bir kaş inik, öteki kavislenip havaya kalkar
    const by = ey - r * 0.25 + bh * r, u = (KS.u - 1) * r * 0.17, q = (KS.al || 0) * r - (GZ.h > 1.15 ? r * 0.02 : 0), ix0 = x + sgn * (ex - r * 0.2 - u * 0.5), ix1 = x + sgn * (ex + r * 0.235 + u);
    kas(ctx, kr, ix0, by + be * r * 0.5 + q + KS.eg * r * 0.3, ix1, by - be * r * 0.4 + r * 0.045 + q - KS.eg * r * 0.3, r * KS.w * 1.3, ((bk || 0) + KS.y * 0.9) * r, r);
  }
  // alın ve yüz çizgileri: duygu yazıyla değil yüzle anlaşılsın
  ctx.strokeStyle = golge(L.skin, 0.68); ctx.lineWidth = lw * 0.55; ctx.lineCap = "round";
  if (expr === "ofkeli") { for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.07, ey - r * 0.36); ctx.lineTo(x + k * r * 0.05, ey - r * 0.2); ctx.stroke(); } }
  if (!genc && (expr === "endiseli" || expr === "saskin" || expr === "uzgun")) for (let i = 0; i < (expr === "uzgun" ? 1 : 2); i++) { const fy = ey - r * (0.42 + i * 0.07); ctx.beginPath(); ctx.moveTo(x - r * 0.28, fy + r * 0.02); ctx.quadraticCurveTo(x, fy - r * (expr === "saskin" ? 0.05 : -0.03), x + r * 0.28, fy + r * 0.02); ctx.stroke(); }
  if (expr === "mutlu" && L.age > 34 && !L.woman) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + k * r * 0.24, y + r * 0.36); ctx.quadraticCurveTo(x + k * r * 0.4, y + r * 0.46, x + k * r * 0.4, my - r * 0.02); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + k * r * 0.64, ey - r * 0.02); ctx.lineTo(x + k * r * 0.71, ey - r * 0.06); ctx.moveTo(x + k * r * 0.64, ey + r * 0.04); ctx.lineTo(x + k * r * 0.72, ey + r * 0.06); ctx.stroke(); }
  const yas = Math.max(F.yas || 0, expr === "duygulu" ? 0.42 : expr === "uzgun" ? 0.24 : 0); if (yas) yasCiz(ctx, x, r, { ex, ey, my, t, mik: yas, seed, silen: F.silen });   // dolan göz, süzülen yaş (jest.js)
  if (F.ter) terCiz(ctx, x, r, ey, F.ter, t);
  if (L.yara) izler(ctx, x, y, r, { skin: L.skin, yara: true }, ey, ex);
  // yanaklar: duyguyla kızarır (kendi rengi ten() ile verilir)
  if (expr === "mutlu" || expr === "duygulu" || expr === "ofkeli" || L.woman) for (const k of [-1, 1]) { const q = ctx.createRadialGradient(x + k * r * 0.54, y + r * 0.3, 0, x + k * r * 0.54, y + r * 0.3, r * 0.27), c = expr === "ofkeli" ? "200,56,46" : "222,96,88"; q.addColorStop(0, `rgba(${c},.26)`); q.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = q; ctx.beginPath(); ctx.ellipse(x + k * r * 0.54, y + r * 0.3, r * 0.27, r * 0.2, 0, 0, TAU); ctx.fill(); }
  const hasM = L.mustache || (L.beard && L.beardLen > 0.2);
  yasCizgi(ctx, x, y, r, L.skin, L.age || 30, my);
  // burun
  burun(ctx, L.brn || "duz", x, y, ey, r, L.skin, hasM ? 0 : my);
  // ağız: konuşurken açılıp kapanır
  const open = talk > 0 ? agiz(t, seed) * Math.min(1, talk * 1.6) : 0;
  const DD = L.dd, smile = ({ mutlu: 0.16, duygulu: 0.1, gururlu: 0.07, ofkeli: -0.1, uzgun: -0.13, endiseli: -0.06, saskin: 0, supheli: -0.015, sogukkanli: 0, dusunceli: -0.01 }[expr] ?? 0.03) + (DD && DD.gul || 0);
  const mw = r * (expr === "saskin" ? 0.17 : 0.315) * (DD ? DD.w : 1);
  // sakal: şakaktan inen favoriler, çene boyunca dolgun ve ucu yuvarlak; yanaklar ve dudak çevresi açık kalır.
  // Ağız açıldıkça çene ve sakalın ucu biraz aşağı iner (takma gibi durmasın)
  if (L.genc) ctx.save(), ctx.globalAlpha *= 0.6;   // yirmisinde: seyrek sakal
  if (L.beard && L.beardLen > 0.2) beard(ctx, x, y, r, L.beard, L.beardLen, open * r * 0.09 + (expr === "saskin" ? r * 0.06 : 0), my, Y, F.bas ?? x);
  if (L.genc) ctx.restore();
  if (hasM) {
    // bıyıklıda üst dudak bıyığın altında kalır: dudak çizgisi ve alt dudak görünür
    dudak(ctx, x, my + r * 0.02, r, { w: Math.min(mw / r, 0.23), gul: Math.max(-0.05, Math.min(smile, 0.07)), ac: expr === "saskin" ? 0.6 : open * 0.75, alt: 0.42, ten: L.skin, biyik: true });
    // bıyık: burnun altından dolgun başlar, ortası kalın, uçları ağzın köşesinden sakala iner
    const col = L.beard || "#2a1a10", bearded = L.beard && L.beardLen > 0.2, ince = !bearded && L.beardLen < 0.12 && L.age < 21, wide = bearded ? 0.4 : ince ? 0.34 : 0.52, tipY = bearded ? my + r * 0.12 : ince ? my + r * 0.02 : my + r * 0.09, ub = ince ? 0.1 : 0.155;
    const must = ince ? () => { ctx.beginPath(); for (const k of [-1, 1]) { ctx.moveTo(x + k * r * 0.03, my - r * 0.105); ctx.bezierCurveTo(x + k * r * 0.12, my - r * 0.135, x + k * r * 0.24, my - r * 0.1, x + k * r * 0.34, my + r * 0.0); ctx.bezierCurveTo(x + k * r * 0.22, my - r * 0.045, x + k * r * 0.12, my - r * 0.06, x + k * r * 0.03, my - r * 0.066); ctx.closePath(); } }
      : () => { ctx.beginPath(); ctx.moveTo(x, my - r * (ub - 0.02));
      ctx.bezierCurveTo(x - r * 0.1, my - r * (ub + 0.045), x - r * 0.3, my - r * (ub + 0.02), x - r * wide, tipY);
      ctx.bezierCurveTo(x - r * 0.32, my - r * 0.015, x - r * 0.15, my - r * 0.035, x, my - r * 0.02);
      ctx.bezierCurveTo(x + r * 0.15, my - r * 0.035, x + r * 0.32, my - r * 0.015, x + r * wide, tipY);
      ctx.bezierCurveTo(x + r * 0.3, my - r * (ub + 0.02), x + r * 0.1, my - r * (ub + 0.045), x, my - r * (ub - 0.02)); ctx.closePath(); };
    if (ince) ctx.save(), ctx.globalAlpha *= 0.72; must(); ctx.fillStyle = col; ctx.fill();
    if (r > 13 && !ince) { ctx.save(); must(); ctx.clip(); ctx.lineCap = "round";   // teller: ortadan iki yana
      for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { const q = i / 8; ctx.strokeStyle = dk(col, i % 2 ? 0.7 : 1.32); ctx.lineWidth = Math.max(0.6, r * 0.017); ctx.beginPath(); ctx.moveTo(x + k * r * (0.02 + q * 0.2), my - r * (ub + 0.01 - q * 0.03)); ctx.quadraticCurveTo(x + k * r * (0.12 + q * 0.2), my - r * (0.09 - q * 0.02), x + k * r * (0.2 + q * (wide - 0.16)), my + r * (0.0 + q * 0.11)); ctx.stroke(); }
      ctx.restore(); }
    if (ince) ctx.restore();
  } else {
    dudak(ctx, x, my, r, { w: mw / r * (L.woman ? 0.86 : 0.96), gul: smile, ac: expr === "saskin" ? 0.95 : open, yan: DD && DD.yan, alt: DD ? DD.alt : 0.42, ten: L.skin, kadin: L.woman });
  }
  if (L.gozluk) gozluk(ctx, x, y + r * 0.17, r * 0.2, { ara: r * 0.31, kulak: [x, r * 0.97, y - r * 0.02], lw: r * 0.045 });
}

function beard(ctx, x, y, r, col, bl, jaw, my, Y, hx = x) {   // hx: başın ortası (yana bakan başta ağız x'te, şakaklar hx'te)
  // Sakal yüzün kendi kenarından çıkar: dış kenarı yüz elipsini izler (taşmaz), şakakta ince favoriyle
  // başlar; tenle arasında yumuşak bir geçiş (ayva tüyü) vardır; altında boyna düşen gölgesi olur.
  const ry = r * 1.14 * (Y ? Y.y : 1), tip = y + ry + r * (0.1 + bl * 0.5) + jaw, top = y - r * 0.16;
  const ex = v => yuzEn(Y, r, (v - y) / ry);   // yüzün o yükseklikteki yarı genişliği
  const jy = y + ry * 0.8 + jaw * 0.5, jx = ex(y + ry * 0.8) * 0.98, uc = Y ? 0.55 + Y.u * 1.1 : 1;   // uc: sakalın ucu çeneye göre sivri ya da küt
  const mx = (x + hx) / 2;   // sakalın ucu
  const outer = () => {   // sakal çenenin kendi çizgisini izler
    ctx.moveTo(hx - ex(top) * 0.99, top); for (let i = 1; i <= 8; i++) { const v = top + (jy - top) * i / 8; ctx.lineTo(hx - ex(v) * 0.995, v); }
    ctx.bezierCurveTo(hx - jx * 0.86, tip - r * (0.25 + bl * 0.1), mx - r * 0.32 * uc, tip, mx, tip + r * 0.02); ctx.bezierCurveTo(mx + r * 0.32 * uc, tip, hx + jx * 0.86, tip - r * (0.25 + bl * 0.1), hx + jx, jy);
    for (let i = 7; i >= 0; i--) { const v = top + (jy - top) * i / 8; ctx.lineTo(hx + ex(v) * 0.995, v); }
  };
  const inner = () => {   // yanak çizgisi ve ağız çevresi (sağdan sola)
    ctx.lineTo(hx + r * 0.86, top + r * 0.02);
    ctx.bezierCurveTo(hx + r * 0.84, y + r * 0.22, mx + r * 0.7, y + r * 0.42, x + r * 0.5, y + r * 0.5);
    ctx.quadraticCurveTo(x + r * 0.38, my + r * 0.0, x + r * 0.34, my + r * 0.1 + jaw);
    ctx.quadraticCurveTo(x, my + r * 0.26 + jaw, x - r * 0.34, my + r * 0.1 + jaw);
    ctx.quadraticCurveTo(x - r * 0.38, my + r * 0.0, x - r * 0.5, y + r * 0.5);
    ctx.bezierCurveTo(mx - r * 0.7, y + r * 0.42, hx - r * 0.84, y + r * 0.22, hx - r * 0.86, top + r * 0.02);
  };
  const ga = ctx.globalAlpha, cI = q => hx + (x - hx) * Math.min(1, q * 1.4), cO = q => q < 0.5 ? hx : hx + (mx - hx) * (q - 0.5) * 2;   // tellerin tuttuğu orta çizgi
  const shape = () => { ctx.beginPath(); outer(); inner(); ctx.closePath(); };
  // boyna ve yakaya düşen gölge
  ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.beginPath(); ctx.ellipse(mx + r * 0.08, tip - r * 0.05, r * 0.55, r * 0.22, 0, 0, TAU); ctx.fill();
  // ayva tüyü: yanakta sakaldan tene yumuşak geçiş
  ctx.save(); kafa(ctx, hx, y, r, ry, Y || DUZ); ctx.clip();
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  for (const [w, a] of [[0.22, 0.12], [0.13, 0.2]]) {
    ctx.strokeStyle = col; ctx.globalAlpha = a * ga; ctx.lineWidth = r * w; ctx.beginPath(); ctx.moveTo(hx + r * 0.86, top + r * 0.02); inner(); ctx.stroke();
  }
  ctx.restore();
  // tellerin yolu: I yanak çizgisinde, O dış kenarda (0 şakak … 1 çene ucu)
  const bz = (p, q) => { const u = 1 - q, w = [u * u * u, 3 * u * u * q, 3 * u * q * q, q * q * q]; return [p[0][0] * w[0] + p[1][0] * w[1] + p[2][0] * w[2] + p[3][0] * w[3], p[0][1] * w[0] + p[1][1] * w[1] + p[2][1] * w[2] + p[3][1] * w[3]]; };
  const I = q => q < 0.6 ? bz([[0.86, top + r * 0.02], [0.84, y + r * 0.22], [0.7, y + r * 0.42], [0.5, y + r * 0.5]], q / 0.6) : bz([[0.5, y + r * 0.5], [0.4, my + r * 0.06 + jaw], [0.24, my + r * 0.2 + jaw], [0, my + r * 0.2 + jaw]], (q - 0.6) / 0.4);
  const O = q => q < 0.5 ? (v => [ex(v) / r * 0.985, v])(top + (jy - top) * q * 2) : bz([[jx / r, jy], [(jx / r) * 0.86, tip - r * (0.25 + bl * 0.1)], [0.31 * uc, tip], [0, tip + r * 0.02]], (q - 0.5) * 2);
  const ince = r > 13; ctx.lineCap = "round";
  if (ince) {   // kenarda dağınık teller: sakal kesilmiş kâğıt gibi durmaz
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.7, r * 0.028);
    for (const k of [-1, 1]) for (let i = 0; i < 13; i++) { const q = 0.36 + i * 0.05, [ax, ay] = O(q), [bx, by] = O(Math.min(1, q + 0.1)), n = (0.035 + (i * 7 % 5) * 0.009) * (0.7 + bl * 0.4); ctx.beginPath(); ctx.moveTo(cO(q) + k * ax * r * 0.97, ay - r * 0.02); ctx.quadraticCurveTo(cO(q) + k * (ax * 0.6 + bx * 0.4 + n * 0.8) * r, (ay + by) / 2 + r * n * 0.4, cO(q) + k * (bx + n * 0.55) * r, by + r * n * 1.1); ctx.stroke(); }
    ctx.lineWidth = Math.max(0.6, r * 0.018); ctx.globalAlpha *= 0.6; for (const k of [-1, 1]) for (let i = 0; i < 9; i++) { const [ax, ay] = I(0.08 + i * 0.075), X = cI(0.08 + i * 0.075); ctx.beginPath(); ctx.moveTo(X + k * (ax + 0.03) * r, ay + r * 0.05); ctx.lineTo(X + k * (ax - 0.02) * r, ay - r * (0.03 + (i % 3) * 0.014)); ctx.stroke(); } ctx.globalAlpha /= 0.6;
  }
  shape(); { const g = ctx.createLinearGradient(hx - r, 0, hx + r, 0); g.addColorStop(0, dk(col, 0.94)); g.addColorStop(0.3, dk(col, 1.1)); g.addColorStop(0.6, col); g.addColorStop(1, dk(col, 0.74)); ctx.fillStyle = g; } ctx.fill();
  // hacim: çene altında koyu; teller sakalın içinde kalır
  ctx.save(); shape(); ctx.clip();
  { const g = ctx.createRadialGradient(mx + r * 0.25, tip, 0, mx + r * 0.25, tip, r * (0.9 + bl * 0.3)); g.addColorStop(0, "rgba(0,0,0,.26)"); g.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = g; ctx.fillRect(hx - r * 1.2, y, r * 2.4, tip - y + r * 0.2);
    const h = ctx.createLinearGradient(0, my + r * 0.14, 0, my + r * 0.42); h.addColorStop(0, "rgba(0,0,0,.2)"); h.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = h; ctx.fillRect(x - r * 0.4, my + r * 0.1, r * 0.8, r * 0.34); }   // alt dudağın altı
  const say = ince ? 17 : 5; ctx.lineWidth = Math.max(0.7, r * (ince ? 0.017 : 0.03));
  for (const k of [-1, 1]) for (let i = 0; i < say; i++) { const q = 0.03 + i / say * 0.97, [ax, ay] = I(q), [bx, by] = O(Math.min(1, q + 0.16 + (i % 3) * 0.05)); ctx.strokeStyle = dk(col, i % 2 ? 1.34 : 0.62); ctx.globalAlpha *= i % 2 ? 0.55 : 0.7; const X0 = cI(q), X1 = cO(Math.min(1, q + 0.2)); ctx.beginPath(); ctx.moveTo(X0 + k * ax * r, ay); ctx.quadraticCurveTo((X0 + X1) / 2 + k * (Math.max(ax, bx) + 0.03) * r, ay * 0.4 + by * 0.6, X1 + k * bx * r * 0.97, by - r * 0.02); ctx.stroke(); ctx.globalAlpha /= i % 2 ? 0.55 : 0.7; }
  ctx.restore();
  // çene hattı: sakalın dış kenarında ince koyu çizgi, yüzle aynı
  ctx.strokeStyle = dk(col, 0.64); ctx.lineWidth = Math.max(0.8, r * 0.022); ctx.globalAlpha *= ince ? 0.55 : 1; ctx.beginPath(); outer(); ctx.stroke(); if (ince) ctx.globalAlpha /= 0.55;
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
  const en = (L.yuz || DUZ).g, ry = r * 1.14 * (L.yuz || DUZ).y;
  if (L.hat === "kavuk" || L.hat === "orfi" || L.hat === "sarik" || L.hat === "kizilbork") {
    // ortak sarık: kavukta renkli külah, örfide iri ve yüksek ak sarık, sade sarıkta külah yok; sipahi ağasında uzun kırmızı külah
    const o = L.hat === "kavuk" ? { cap: L.top || "#a8452f" } : L.hat === "orfi" ? { cap: "#e6ddc8", w: 1.12, h: 1.3 } : L.hat === "kizilbork" ? { cap: "#9a2424", kap: 2.1, h: 0.8, w: 1.02, sar: 3 } : { cap: false, h: 0.85, w: 0.98 };
    drawSarik(ctx, x, y, r, { ...o, ...(L.sr || null), ...(L.sr && L.hat === "orfi" && !L.sr.buyuk ? { h: Math.max(1.18, L.sr.h || 1.3), w: Math.max(1.06, L.sr.w || 1.12) } : L.sr && L.sr.h == null ? { h: o.h } : null), en, plume: L.plume, t, ry });
  } else baslikCiz(ctx, L.hat, x, y, r, { cap: L.cap, en, ry, t, dol: L.wrap, egik: L.egik, h: L.hh, plume: L.plume, sr: L.sr && L.sr.sar != null ? { sar: L.sr.sar } : null });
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
