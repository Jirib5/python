// Konuşan kişiler: sahnede yağlı boya portre yerine, haritadaki gibi sade ama canlı bir yarım boy.
// Nefes alır, göz kırpar, konuşurken ağzı oynar ve eli hareket eder; yüz ifadesi ruh hâline göre değişir.
// Görkemli yağlı boya portreler yalnızca karakterler sayfasında kalır.
import { bakis } from "./canli.js";
import { _t, isEN } from "./i18n.js";
import { drawSarik } from "./sarik.js";
import { baslikCiz, baslikArkasi, firfir } from "./basliklar.js";
import { ortuArka, ortuGerdan, basortuFront } from "./basortu.js";
import { kol, kumas } from "./insan.js";
import { eyeColor } from "./face.js";
import { SEN } from "./sehzadeler.js";
import { caprast, dikYaka } from "./sehzadeciz.js";
import { duzen, ceneli, suratCiz, boyunCiz } from "./surat.js";
import { kisiYuz, sacRengi } from "./kisiyuz.js";
import { kumasDeseni, kolSerit, motif } from "./kumasdesen.js";
import { jest, bezCiz, onlukCiz } from "./jest.js";
import { giydir, caprazOn, cubbeOn, KADRO } from "./giysi.js";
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
for (const id in LOOKS) if (id !== "sen") KADRO[id] ? Object.assign(LOOKS[id], KADRO[id]) : giydir(id, LOOKS[id]);   // herkesin kumaşı, yakası kendinin (giysi.js)
export const hasTalker = id => !!LOOKS[id];
// Ruh hâli → yüz ifadesi
export const MOOD_EXPR = { neseli: "mutlu", memnun: "gururlu", endiseli: "endiseli", dalgin: "dusunceli", sert: "sogukkanli", ofkeli: "ofkeli", uzgun: "uzgun", saskin: "saskin", supheli: "supheli" };

// Kendi görünümü olmayan (kadın, çocuk, paşa) için taban: şehzadenin sakalı kimseye geçmesin
const TABAN = { skin: "#ecc4a2", robe: "#2f6b55", trim: "#E8C27A", inner: "#f0e4c8", hat: "kavuk", top: "#2f6b55", plume: true, fur: "#6a4a2e", age: 16, beard: null, beardLen: 0, genc: false };

// Yarım boy kişi. (x, y): gövdenin alt ortası; s: alt kenardan başlığın tepesine boy.
// o: { t, talk (0–1 konuşma), expr, dir (1 sağa bakar), look (renk değişikliği), gesture }
export function drawTalker(ctx, x, y, s, id, o = {}) {
  const L = { ...(id === "sen" && o.look && o.look.full ? TABAN : LOOKS[id] || TABAN), ...(o.look && o.look.robe ? { robe: o.look.robe, trim: o.look.trim || (LOOKS[id] || {}).trim } : {}), ...(o.look && o.look.full ? o.look : {}) };
  if (id !== "sen" && o.look && o.look.full) giydir(typeof id === "string" ? id : (id && id.ad) || "", L, o.look);   // kumaşı, yakası seçilmemiş kişi işine göre giyinir (giysi.js)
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
  if (!kadin) baslikArkasi(ctx, L.hat, 0, hyA, HR, { cap: L.cap, don: o.don ?? DON });   // börkün yatırması, baratanın ucu omzun ardına iner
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
  const nod = Math.sin(t * 0.7 + (o.seed || 0)) * 0.02 + bakis(t, o.seed || 0, 2.7) * 0.018 + talk * (Math.sin(t * 2.9) * 0.022) + ((Array.isArray(o.gaze) ? o.gaze[0] : o.gaze) || 0) * 0.03;
  // Evet: baş iki kez ağır ağır öne iner (yüz aşağı kayar, çene göğse yaklaşır). Hayır: baş boynun üstünde iki yana döner (yüz yana kayar, kulak saklanır).
  const evet = Math.max(basEvet(o.nodT), J.egil || 0), hayir = basHayir(o.hayirT);
  ctx.save(); ctx.translate(hayir * s * 0.008, top + omz * 1.12 + s * 0.02 + evet * s * 0.012); ctx.rotate(nod * (1 - Math.min(1, Math.abs(hayir) + evet) * 0.7) + hayir * 0.03);
  const yetiskin = L.age >= 18, kal = (L.gen > 1.05 ? 1.14 : 1) * (L.woman || L.age < 15 ? 0.88 : yetiskin ? (L.age > 60 ? 1 : 1.08) : 0.94);
  if (L.hat === "frenk") firfir(ctx, 0, -s * 0.022, HR, {});   // Frenk elçisinin kolalı yakası: çenenin altında
  basTam(ctx, 0, -s * 0.165, HR, L, { ...o, t, talk, expr, psi: (o.don ?? (kadin ? 0.27 : DON)) + hayir * 0.3, th: evet * 0.17, boyun: kadin || L.hat === "frenk" ? 0 : s * 0.158 / HR, kal, yaka: L.yaka === "dik" ? c => { c.save(); c.translate(0, -top - s * 0.02); dikYaka(c, s, top, L, lw); c.restore(); } : null, ...(o.jest ? { yas: J.yas, ter: J.ter, kis: J.kis, silen: J.silen } : null) });
  ctx.restore();
  // kollar: omuzdan dirseğe hep görünür. Konuşurken ön kol dirsekten kalkar, el göğsün önünde sözü vurgular; susunca iner.
  const g = Math.min(1, Math.max(talk, o.gesture || 0)) * (J.eller && J.eller[0] && !J.eller[1] ? 1 - J.eller[0].e : 1), gg = g * g * (3 - 2 * g), a = Math.sin(t * 2.6 + (o.seed || 0)) * 0.5 + 0.5;
  // o.eller: [sol, sağ] ekrandaki yan; her biri [bilek x, y, dirsek x, y, duruş, bilekten bükülme] (boya göre) ya da null: film sahnelerinde kol istenen yere uzanır
  const EL = o.eller || [], ozel = k => EL[k < 0 ? 0 : 1];
  const el = (k, wx, wy, pose) => { const q = ozel(k), jq = !q && J.eller && J.eller[k < 0 ? 0 : 1]; let dx = q ? q[2] * s : k * (G.jx + s * 0.026), dy = q ? q[3] * s : -s * 0.012, don = q ? q[5] : 0; if (q) { wx = q[0] * s; wy = q[1] * s; pose = q[4] || "open"; }
    if (jq) { const e = jq.e; wx += (jq.w[0] * s - wx) * e; wy += (jq.w[1] * s - wy) * e; dx += (jq.d[0] * s - dx) * e; dy += (jq.d[1] * s - dy) * e; don = (jq.don || 0) * e; if (e > 0.35) pose = jq.poz; if (J.bez && e > 0.12) { const n = Math.hypot(wx - dx, wy - dy) || 1; bezCiz(ctx, J.bez, wx + (wx - dx) / n * jq.boy * s, wy + (wy - dy) / n * jq.boy * s, s, e, t); } }   // jest: el o anki yerinden duruşa geçer
    kol(ctx, [k * G.jx, G.jy, dx, dy, wx, wy], [G.r, s * 0.056, s * 0.056], { fill, line, lw: lw * 0.8, trim: L.trim, fuse: G.yol, fuseR: 1.12, alt: false, yen: L.yaka === "kol" ? L.yen : null, kolcak: L.yaka === "kol" && L.kolcak !== false ? "#5a3420" : null, hand: { skin: L.skin, len: s * 0.175, pose, side: -k, don } }); };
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

export const DON = 0.34;   // baş dörtte üç döner (radyan): minyatürlerdeki gibi, karşısındakine bakar
// Bütün baş, başlığıyla (surat.js). (x, y): başın ortası, r: yarıçapı. o: { psi dönüş, th öne eğiliş, t, talk, seed, expr, exprT, gaze, goz, kis, yas, ter, silen, boyun: boynun alt ucu (r'ye göre), kal, sapka: false başlıksız }
export function basTam(ctx, x, y, r, L, o = {}) {
  const psi = o.psi ?? (L.hat === "yasmak" ? 0.27 : DON), th = o.th || 0, D = duzen(L.yuz, psi, th, ceneli(L)), m = ctx.getTransform(), R = r * Math.hypot(m.a, m.b), kadin = L.hat === "yasmak";
  ctx.save(); ctx.translate(x, y); ctx.scale(r, r);
  if (o.boyun) boyunCiz(ctx, D, L, R, o.boyun, o.kal); if (o.yaka) { ctx.restore(); o.yaka(ctx); ctx.save(); ctx.translate(x, y); ctx.scale(r, r); }
  suratCiz(ctx, D, L, { ...o, R, sac: sacRengi(L), ortu: kadin, acik: !L.hat || o.sapka === false });
  ctx.restore(); if (o.sapka === false) return;
  y += th * r * 0.6;
  if (kadin) basortuFront(ctx, x, y, r, r * 1.14, { color: L.scarf || "#efe4cc", cap: L.cap || false, jewel: L.jewel, D, R });
  else hat(ctx, x, y, r, L, o.t || 0, psi);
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
  if (L.des) kumasDeseni(ctx, L.des, [-jx, top + s * 0.02, jx, s * 0.02], st, s * DES_B, L.trim, px => Math.abs(px) < sh * (L.yaka === "dik" ? 0.52 : L.yaka === "capraz" ? 0 : L.yaka === "cubbe" ? 0.66 : 0.42) || (L.des !== "cizgi" && L.des !== "serit" && Math.abs(px) > jx - G.r * 0.9));
  else if (!L.mail) for (let yy = top + s * 0.11, row = 0; yy < 0; yy += st, row++) for (let xx = -jx; xx < jx; xx += st) { const px = xx + (row % 2 ? st / 2 : 0); if (Math.abs(px) > sh * 0.42 && Math.abs(px) < jx - G.r * 0.9) cintemani(ctx, px, yy, s); }
  // iç entari: boyundan aşağı hafifçe genişleyen şerit; zırhlıda zincir örgü
  if (L.yaka === "dik") { ctx.restore(); caprast(ctx, s, sh, top, L, lw); return; }
  if (L.yaka === "capraz") { caprazOn(ctx, s, sh, top, L, line, lw); ctx.restore(); return; }
  const iw = sh * (L.mail ? 0.45 : 0.22), ib = sh * (L.mail ? 0.55 : 0.3), inner = L.inner || "#efe3c8";
  ctx.beginPath(); ctx.moveTo(-iw, top - s * 0.012); ctx.lineTo(-ib, s * 0.02); ctx.lineTo(ib, s * 0.02); ctx.lineTo(iw, top - s * 0.012); ctx.closePath();
  ctx.fillStyle = inner; ctx.fill(); ctx.strokeStyle = dk(inner, 0.8); ctx.lineWidth = lw * 0.7; ctx.stroke();
  if (L.mail) { ctx.strokeStyle = dk("#9aa0a8", 0.7); ctx.lineWidth = 1; for (let yy = top + s * 0.02; yy < 0; yy += s * 0.025) { ctx.beginPath(); for (let xx = -ib; xx < ib; xx += s * 0.025) { ctx.moveTo(xx + s * 0.008, yy); ctx.arc(xx, yy, s * 0.008, 0, Math.PI); } ctx.stroke(); } }
  if (L.yaka === "cubbe") cubbeOn(ctx, s, sh, top, L, line, lw);
  ctx.restore();
  for (const k of [-1, 1]) { ctx.strokeStyle = dk(L.trim, 0.62); ctx.lineWidth = s * 0.02; ctx.beginPath(); ctx.moveTo(k * iw * 1.15, top - s * 0.008); ctx.lineTo(k * ib * 1.17, s * 0.02); ctx.stroke(); ctx.strokeStyle = L.trim; ctx.lineWidth = s * 0.014; ctx.stroke(); }
  if (L.dugme === "bag") {   // iki çift kaytan bağ
    ctx.lineCap = "round"; for (const u of [0.09, 0.24]) { const yy = top + s * u; ctx.strokeStyle = dk(L.trim, 0.72); ctx.lineWidth = s * 0.0075; ctx.beginPath(); ctx.moveTo(-ib * 0.9, yy - s * 0.01); ctx.quadraticCurveTo(0, yy + s * 0.014, ib * 0.9, yy - s * 0.01); ctx.moveTo(0, yy); ctx.quadraticCurveTo(-s * 0.014, yy + s * 0.02, -s * 0.012, yy + s * 0.044); ctx.moveTo(0, yy); ctx.quadraticCurveTo(s * 0.012, yy + s * 0.018, s * 0.016, yy + s * 0.038); ctx.stroke(); E(ctx, L.trim, 0, yy, s * 0.008, s * 0.007); } }
  else if (L.dugme === "top") for (let i = 0; i < 8; i++) { const yy = top + s * (0.05 + i * 0.048); if (yy > -s * 0.01) break; E(ctx, dk(L.trim, 0.6), 0, yy + s * 0.001, s * 0.009, s * 0.009); E(ctx, dk(L.trim, 1.06), -s * 0.001, yy - s * 0.001, s * 0.0068, s * 0.0068); }
  else if (!L.mail) for (let i = 0; i < 6; i++) { const yy = top + s * (0.07 + i * 0.065); if (yy > -s * 0.01) break;
    ctx.strokeStyle = dk(L.trim, 0.75); ctx.lineWidth = s * 0.005; ctx.beginPath(); ctx.moveTo(-s * 0.026, yy); ctx.lineTo(s * 0.026, yy); ctx.stroke();
    E(ctx, dk(L.trim, 0.62), 0, yy + s * 0.001, s * 0.012, s * 0.012); E(ctx, L.trim, -s * 0.001, yy - s * 0.001, s * 0.009, s * 0.009); }
}

export { hat as baslikKoy };
function hat(ctx, x, y, r, L, t, don) {
  const en = (L.yuz || DUZ).g, ry = r * 1.14 * (L.yuz || DUZ).y;
  if (L.hat === "kavuk" || L.hat === "orfi" || L.hat === "sarik" || L.hat === "kizilbork") {
    // ortak sarık: kavukta renkli külah, örfide iri ve yüksek ak sarık, sade sarıkta külah yok; sipahi ağasında uzun kırmızı külah
    const o = L.hat === "kavuk" ? { cap: L.top || "#a8452f" } : L.hat === "orfi" ? { cap: "#e6ddc8", w: 1.12, h: 1.3 } : L.hat === "kizilbork" ? { cap: "#9a2424", kap: 2.1, h: 0.8, w: 1.02, sar: 3 } : { cap: false, h: 0.85, w: 0.98 };
    drawSarik(ctx, x, y, r, { ...o, ...(L.sr || null), ...(L.sr && L.hat === "orfi" && !L.sr.buyuk ? { h: Math.max(1.18, L.sr.h || 1.3), w: Math.max(1.06, L.sr.w || 1.12) } : L.sr && L.sr.h == null ? { h: o.h } : null), en, plume: L.plume, t, ry, don });
  } else baslikCiz(ctx, L.hat, x, y, r, { cap: L.cap, en, ry, t, dol: L.wrap, egik: L.egik, h: L.hh, plume: L.plume, don, sr: L.sr && L.sr.sar != null ? { sar: L.sr.sar } : null });
}

// alt: adın altında küçük yazıyla kim olduğu ("baban", "kütüphaneci"); kutu yukarı doğru büyür
export function nameTag(ctx, x, y, name, fs, alt) {
  const yazi = `600 ${fs}px "Cormorant Garamond", Georgia, serif`, ince = `italic 500 ${Math.max(11, fs * 0.82)}px "Cormorant Garamond", Georgia, serif`;
  ctx.font = yazi; let tw = ctx.measureText(name).width; if (alt) { ctx.font = ince; tw = Math.max(tw, ctx.measureText(alt).width); }
  const b = fs * (alt ? 2.5 : 1.6); tw += fs * 1.4; if (alt) y -= fs * 0.9; const m = ctx.getTransform(), sag = (ctx.canvas.width - m.e) / m.a - 3, sol = -m.e / m.a + 3; if (m.a > 0 && tw < sag - sol) x = Math.max(sol + tw / 2, Math.min(sag - tw / 2, x)); const tx = x - tw / 2;   // ad resmin kenarında kesilmez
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
