// Şehre çıkış (Parti I): Kütahya çarşısı, Ulu Cami avlusu, kervansaray.
// flat.js'in sade çizim diliyle, aynı 1200×800'lük sanal sahnede çizilir.
import { _t } from "./i18n.js";
import { addFlat, H, flatHorse } from "./flat.js";
import { speaker } from "./face.js";

const { R, E, poly, archPath, person, seated, dk, sky, hills, wrap, ping, pdir, TAU, smoke, castle, castleHill, cypress, birdsV, ROOF, WOOD } = H;

export const CARSI_TALK = [
  [_t("Bu kâse kaça?"), _t("Sana on beş akçe, ağam.")],
  [_t("Taze kimyon geldi!"), _t("Halep'ten mi?")],
  [_t("Muhtesip geliyor!"), _t("Terazini düzelt, çabuk.")],
  [_t("Kumaşın eni dar."), _t("Bursa'dan geldi, eni bu.")],
];
export const CAMI_TALK = [
  [_t("Vaaz ne zaman?"), _t("İkindiden sonra.")],
  [_t("Abdest suyu buz gibi."), _t("Dağdan gelir, kardeşim.")],
  [_t("Şeyh Hamdi bugün kürsüde mi?"), _t("Cumaları hep o.")],
];
export const HAN_TALK = [
  [_t("Bursa yolu açık mı?"), _t("Açık, eşkıya yok.")],
  [_t("Develer yoruldu."), _t("Sabah yola çıkarız.")],
  [_t("Hancı, arpa var mı?"), _t("Var, parası peşin.")],
];

// ---------- çarşı: altı dükkân. Her evin üst katı başka: kafesli cumba, revzenli kemerler, kepenkli pencereler…
// Dükkânlara dokununca içine girilir (sehir.js). Konumları burada: CARSI_SHOPS (sanal sahne, 1200×800).
export const CARSI_SHOPS = [
  { id: "attar", x: 12, w: 184 }, { id: "kuru", x: 210, w: 184 }, { id: "bezzaz", x: 408, w: 184 },
  { id: "cini", x: 606, w: 184 }, { id: "yayci", x: 804, w: 184 }, { id: "firin", x: 1002, w: 186 },
];
export const SHOP_SIGN = { attar: _t("ATTAR"), kuru: _t("KURUYEMİŞ"), bezzaz: _t("BEZZAZ"), cini: _t("ÇİNİCİ"), yayci: _t("YAYCI"), firin: _t("FIRIN") };
function awning(ctx, x, w, y, a, b) {
  const n = Math.max(4, Math.round(w / 30)), sw = w / n;
  for (let i = 0; i < n; i++) poly(ctx, i % 2 ? a : b, [[x + i * sw, y], [x + (i + 1) * sw, y], [x + (i + 1) * sw + 5, y + 36], [x + i * sw + 5, y + 36]]);
  ctx.strokeStyle = dk(a, 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 5, y + 36); ctx.lineTo(x + w + 5, y + 36); ctx.stroke();
  for (let i = 0; i <= n; i++) E(ctx, i % 2 ? a : b, x + 5 + i * sw, y + 38, 4, 5);
}
// üst kat: her ev başka (renk, pencere düzeni)
const UPPER = [
  { wall: "#c9a87a", win: "kafes" }, { wall: "#e3d2b0", win: "revzen" }, { wall: "#b98a5a", win: "kepenk" },
  { wall: "#d8c4a0", win: "cifte" }, { wall: "#c2a070", win: "kafes2" }, { wall: "#e6d6b8", win: "revzen" },
];
function upper(c, x, w, i) {
  const { ctx } = c, u = UPPER[i % UPPER.length], night = c.day < 0.4;
  // eli böğründe dirsekler üstünde taşan cumba
  for (const bx of [x + 8, x + w / 2, x + w - 8]) { ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, 330); ctx.lineTo(bx + (bx < x + w / 2 ? -10 : bx > x + w / 2 ? 10 : 0), 300); ctx.stroke(); }
  R(ctx, u.wall, x - 10, 196, w + 20, 106, dk(u.wall, 0.65));
  // ahşap hatıllar
  R(ctx, dk(u.wall, 0.6), x - 10, 236, w + 20, 3); R(ctx, dk(u.wall, 0.6), x - 10, 298, w + 20, 4);
  const lit = night ? "#ffcf6a" : "#3a2c20";
  if (u.win === "kafes" || u.win === "kafes2") {
    // ahşap kafesli pencereler: çapraz çıtalar
    const n = u.win === "kafes" ? 3 : 2, ww = (w - 30 - (n - 1) * 12) / n;
    for (let k = 0; k < n; k++) { const wx = x + 15 + k * (ww + 12); R(ctx, lit, wx, 214, ww, 70, "#5a3a20");
      ctx.strokeStyle = "#7a5634"; ctx.lineWidth = 1.6; ctx.save(); ctx.beginPath(); ctx.rect(wx, 214, ww, 70); ctx.clip();
      for (let d = -70; d < ww + 70; d += 9) { ctx.beginPath(); ctx.moveTo(wx + d, 214); ctx.lineTo(wx + d + 70, 284); ctx.moveTo(wx + d + 70, 214); ctx.lineTo(wx + d, 284); ctx.stroke(); }
      ctx.restore(); }
  } else if (u.win === "revzen") {
    // sivri kemerli pencereler, üstte renkli camlı revzen
    for (let k = 0; k < 2; k++) { const wx = x + 22 + k * (w - 44) / 2 + 6, ww = (w - 44) / 2 - 12;
      ctx.fillStyle = lit; ctx.beginPath(); archPath(ctx, wx, wx + ww, 206, 232, 288); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = 2; ctx.stroke();
      for (let j = 0; j < 3; j++) E(ctx, ["#c0392b", "#2a8f9a", "#e3c06a"][j], wx + ww * (0.25 + j * 0.25), 224, 4, 4);
      R(ctx, "#6a4a2a", wx + ww / 2 - 1, 232, 2, 56); R(ctx, "#6a4a2a", wx, 258, ww, 2); }
  } else if (u.win === "kepenk") {
    // dikdörtgen pencereler, yanlarda ahşap kepenkler
    for (let k = 0; k < 2; k++) { const wx = x + 30 + k * (w - 60) / 2 + 10, ww = (w - 60) / 2 - 20;
      R(ctx, lit, wx, 216, ww, 64, "#5a3a20"); R(ctx, "#6a8a5a", wx - 16, 216, 14, 64, "#3a5a2a"); R(ctx, "#6a8a5a", wx + ww + 2, 216, 14, 64, "#3a5a2a");
      for (let j = 0; j < 4; j++) { R(ctx, "#4a6a3a", wx - 14, 222 + j * 14, 10, 2); R(ctx, "#4a6a3a", wx + ww + 4, 222 + j * 14, 10, 2); } }
  } else {
    // çifte pencere ve ortada küçük yuvarlak tepe penceresi
    for (let k = 0; k < 2; k++) { const wx = x + 16 + k * (w / 2), ww = w / 2 - 32; R(ctx, lit, wx, 226, ww, 58, "#5a3a20"); R(ctx, "#5a3a20", wx + ww / 2 - 1, 226, 2, 58); }
    E(ctx, lit, x + w / 2, 214, 10, 10); ctx.strokeStyle = "#5a3a20"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + w / 2, 214, 10, 0, TAU); ctx.stroke();
  }
  // geniş saçak: kiremit sırası
  poly(ctx, ROOF, [[x - 26, 198], [x + w + 26, 198], [x + w + 4, 168], [x - 4, 168]]);
  ctx.strokeStyle = dk(ROOF, 0.6); ctx.lineWidth = 1.5; for (let k = 0; k < (w + 40) / 14; k++) { ctx.beginPath(); ctx.moveTo(x - 20 + k * 14, 198); ctx.lineTo(x - 2 + k * 14 * 0.92, 170); ctx.stroke(); }
}
function sign(c, x, w, id) {
  const { ctx, t } = c, sx = x + w / 2, sy = 350, sw2 = Math.min(w - 30, 150);
  // demir kol ve iki zincirle asılı tahta levha; hafifçe sallanır
  const sway = Math.sin(t * 1.3 + x) * 0.03;
  ctx.save(); ctx.translate(sx, 332); ctx.rotate(sway);
  ctx.strokeStyle = "#3a2a1e"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-sw2 / 2 + 8, 0); ctx.lineTo(-sw2 / 2 + 8, 10); ctx.moveTo(sw2 / 2 - 8, 0); ctx.lineTo(sw2 / 2 - 8, 10); ctx.stroke();
  R(ctx, "#6a4426", -sw2 / 2, 10, sw2, 26, "#3a2414"); R(ctx, "#7a5432", -sw2 / 2 + 3, 13, sw2 - 6, 20);
  ctx.fillStyle = "#f0d79a"; ctx.font = "600 15px 'Cormorant Garamond', Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(SHOP_SIGN[id], 0, 24);
  ctx.restore(); void sy;
}
function label(ctx, x, y, txt, fs = 9) { ctx.fillStyle = "#f4ead2"; ctx.fillRect(x - txt.length * fs * 0.3 - 3, y - fs * 0.7, txt.length * fs * 0.6 + 6, fs * 1.4); ctx.fillStyle = "#3a2414"; ctx.font = `600 ${fs}px Spectral, Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, x, y + 0.5); }
// açık çuval: ağzı kıvrılmış, üstünde tepeleme mal, önüne birkaç tane dökülmüş
function sack(ctx, x, y, col, name, grain = "round") {
  poly(ctx, "#b89a6a", [[x - 20, y], [x + 20, y], [x + 24, y + 34], [x - 24, y + 34]], "#7a6040");
  E(ctx, "#a88a5a", x, y, 22, 6); E(ctx, col, x, y - 2, 19, 7); E(ctx, col, x, y - 6, 12, 6);
  for (let k = 0; k < 7; k++) { const gx = x - 30 + (k * 37 % 60), gy = y + 36 + (k % 3) * 2; if (grain === "stick") { ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 6, gy - 1); ctx.stroke(); } else E(ctx, col, gx, gy, grain === "big" ? 3.4 : 1.8, grain === "big" ? 2.6 : 1.6); }
  if (name) label(ctx, x, y + 20, name);
}
function goods(c, x, w, id) {
  const { ctx, t } = c;
  // raflar
  R(ctx, "#5a3e28", x + 18, 420, w - 36, 5); R(ctx, "#5a3e28", x + 18, 470, w - 36, 5);
  if (id === "attar") {
    // rafta etiketli kavanozlar
    const J = [["#c9a24a", _t("Safran")], ["#8a3a2a", _t("Sumak")], ["#6a8a3a", _t("Nane")], ["#b8892e", _t("Zerdeçal")], ["#5a3a2a", _t("Karanfil")]];
    J.forEach(([col, n], k) => { const px = x + 32 + k * (w - 64) / 4; R(ctx, "#e8e2d0", px - 10, 392, 20, 28, "#8a8070"); R(ctx, col, px - 8, 400, 16, 18); R(ctx, "#6a4a2a", px - 11, 388, 22, 5); label(ctx, px, 410, n.slice(0, 6), 7); });
    for (let k = 0; k < 4; k++) { const px = x + 30 + k * (w - 60) / 3; R(ctx, "#a07a4a", px - 9, 444, 18, 26, "#5a4430"); }
  } else if (id === "kuru") {
    // asılı kuru incir dizileri, rafta bal kavanozları
    for (let k = 0; k < 4; k++) { const px = x + 30 + k * (w - 60) / 3; ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, 392); ctx.lineTo(px, 416); ctx.stroke(); for (let j = 0; j < 4; j++) E(ctx, "#8a6a3a", px, 396 + j * 6, 4, 3.4); }
    for (let k = 0; k < 4; k++) { const px = x + 32 + k * (w - 64) / 3; E(ctx, "#d89a2a", px, 456, 11, 13); E(ctx, "rgba(255,230,150,.6)", px - 3, 452, 3, 6); R(ctx, "#e8dcc4", px - 9, 441, 18, 4); }
  } else if (id === "bezzaz") {
    // rafta katlanmış kumaş topları: üst üste yığılı, kenarları çizgili
    const F = ["#7a1f2b", "#24406e", "#c9a24a", "#2f6b55", "#5a2a5e", "#b8402e", "#ece6d4", "#1f5a8a"];
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const px = x + 26 + k * (w - 52) / 4, by = r ? 468 : 418;
      for (let j = 0; j < 3; j++) { const col = F[(k * 3 + j + r * 2) % F.length], yy = by - 8 - j * 9; R(ctx, col, px, yy, (w - 52) / 4 - 6, 8, dk(col, 0.6)); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(px + 2, yy + 2, (w - 52) / 4 - 10, 1.5); } }
  } else if (id === "cini") {
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) {
      const px = x + 34 + k * (w - 68) / 3, py = 404 + r * 50;
      if ((k + r) % 3 === 2) { E(ctx, "#f2efe6", px, py + 6, 9, 11); R(ctx, "#f2efe6", px - 4, py - 10, 8, 8); E(ctx, "#2a8f9a", px, py + 6, 5, 6); continue; }
      E(ctx, "#1f5f9a", px, py, 14, 14); E(ctx, "#f2efe6", px, py, 11.5, 11.5);
      ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.moveTo(px - 4, py - 1); ctx.quadraticCurveTo(px, py - 10, px + 4, py - 1); ctx.quadraticCurveTo(px, py + 2, px - 4, py - 1); ctx.fill();
      ctx.strokeStyle = "#2a8f9a"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, py + 7); ctx.lineTo(px, py); ctx.stroke();
    }
  } else if (id === "yayci") {
    // duvarda asılı yaylar (çift kavisli Türk yayı), tirkeşler, ok demeti
    for (let k = 0; k < 3; k++) { const px = x + 40 + k * (w - 80) / 2; ctx.strokeStyle = "#6a3a1a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px - 4, 392); ctx.quadraticCurveTo(px + 14, 404, px + 2, 420); ctx.quadraticCurveTo(px - 10, 436, px + 6, 452); ctx.stroke(); ctx.strokeStyle = "#e8dcc4"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px - 4, 392); ctx.lineTo(px + 6, 452); ctx.stroke(); }
    for (let k = 0; k < 2; k++) { const px = x + 64 + k * (w - 128); R(ctx, "#8a3a2a", px - 8, 446, 16, 22, "#4a1a10"); for (let j = 0; j < 4; j++) { ctx.strokeStyle = "#d8c8a0"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(px - 5 + j * 3, 446); ctx.lineTo(px - 6 + j * 3, 432); ctx.stroke(); } }
  } else if (id === "firin") {
    // dipte taş fırının ağzı, içinde ateş; rafta somunlar ve simitler
    ctx.fillStyle = "#3a2a20"; ctx.beginPath(); archPath(ctx, x + w / 2 - 34, x + w / 2 + 34, 382, 404, 440); ctx.closePath(); ctx.fill();
    const fl = 0.7 + 0.3 * Math.sin(t * 9) * Math.sin(t * 4.1);
    E(ctx, `rgba(255,150,40,${0.6 * fl})`, x + w / 2, 430, 26, 10); E(ctx, `rgba(255,220,120,${0.7 * fl})`, x + w / 2, 432, 14, 6);
    for (let k = 0; k < 5; k++) { const px = x + 28 + k * (w - 56) / 4; E(ctx, "#c88a3a", px, 464, 12, 6); E(ctx, "#e0a850", px, 462, 9, 3.4); }
  }
}
function counter(c, x, w, id) {
  const { ctx } = c;
  R(ctx, WOOD, x + 6, 530, w - 12, 58, "#4a2a16");
  if (id === "attar") { sack(ctx, x + 40, 506, "#c8962a", _t("Kimyon")); sack(ctx, x + 92, 506, "#a8202a", _t("Biber")); sack(ctx, x + 144, 506, "#8a4a22", _t("Tarçın"), "stick"); }
  else if (id === "kuru") { sack(ctx, x + 40, 506, "#9ab860", _t("Fıstık"), "big"); sack(ctx, x + 92, 506, "#3a2030", _t("Üzüm")); sack(ctx, x + 144, 506, "#e08a2a", _t("Kayısı"), "big");
    E(ctx, "#d89a2a", x + 160, 528, 10, 4); }
  else if (id === "bezzaz") { poly(ctx, "#24406e", [[x + 20, 520], [x + w - 30, 516], [x + w - 20, 534], [x + 30, 538]], "#14284e"); for (let k = 0; k < 6; k++) R(ctx, "#e3c06a", x + 40 + k * 22, 520, 2, 14); R(ctx, "#c9a24a", x + 24, 510, w - 60, 3); }
  else if (id === "cini") { E(ctx, "#f2efe6", x + 50, 526, 22, 7); ctx.strokeStyle = "#1f5f9a"; ctx.lineWidth = 2; ctx.stroke(); R(ctx, "#f2efe6", x + w - 70, 494, 20, 34, "#1f5f9a"); E(ctx, "#2a8f9a", x + w - 60, 510, 6, 9); }
  else if (id === "yayci") { for (let k = 0; k < 9; k++) { ctx.strokeStyle = "#c8a870"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + 30 + k * 4, 528); ctx.lineTo(x + 90 + k * 4, 516); ctx.stroke(); ctx.fillStyle = "#e8e0d0"; ctx.beginPath(); ctx.moveTo(x + 90 + k * 4, 516); ctx.lineTo(x + 98 + k * 4, 512); ctx.lineTo(x + 96 + k * 4, 518); ctx.fill(); } E(ctx, "#e8dcc4", x + w - 50, 524, 9, 5); }
  else if (id === "firin") { for (let k = 0; k < 4; k++) { ctx.strokeStyle = "#b87a3a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x + 36 + k * 36, 518, 10, 0, TAU); ctx.stroke(); for (let j = 0; j < 8; j++) E(ctx, "#f4ead2", x + 36 + k * 36 + Math.cos(j) * 10, 518 + Math.sin(j) * 10, 1, 0.8); } R(ctx, "#8a6a42", x + w - 40, 480, 4, 50); E(ctx, "#8a6a42", x + w - 38, 478, 12, 5); }
}
const AWN = { attar: "#a8452f", kuru: "#7a6a2a", bezzaz: "#2f6b55", cini: "#1f5f9a", yayci: "#6a3a1a", firin: "#b8602a" };
function shop(c, x, w, id, open, keeper, i) {
  const { ctx, t } = c;
  upper(c, x, w, i);
  // alt kat: kesme taş, sivri kemerli dükkân ağzı
  R(ctx, "#e6d4b0", x, 330, w, 270, "#a89268");
  ctx.strokeStyle = "rgba(140,120,80,.4)"; ctx.lineWidth = 1; for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.moveTo(x, 360 + k * 26); ctx.lineTo(x + w, 360 + k * 26); ctx.stroke(); }
  ctx.fillStyle = open ? "#3a2a1e" : "#6a4a2e"; ctx.beginPath(); archPath(ctx, x + 12, x + w - 12, 368, 392, 590); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#a89268"; ctx.lineWidth = 3; ctx.stroke();
  if (!open) { for (let k = 0; k < 6; k++) R(ctx, k % 2 ? "#7a5634" : "#6a4a2e", x + 14 + k * (w - 28) / 6, 400, (w - 28) / 6, 188, "#4a321e"); R(ctx, "#2a1c12", x + w / 2 - 6, 480, 12, 18); sign(c, x, w, id); return; }
  goods(c, x, w, id);
  if (keeper) person(ctx, x + w / 2, 590, 112, { act: "talk", t: t + x * 0.01, dir: x < 600 ? 1 : -1, robe: keeper.robe, hat: keeper.hat || "sarik", beard: keeper.beard, seed: x * 0.1 });
  counter(c, x, w, id);
  awning(ctx, x - 2, w + 4, 360, AWN[id], "#efe3c8");
  sign(c, x, w, id);
}
addFlat("sehir_carsi", c => {
  const { ctx, t, m } = c, open = m >= 480 && m < 1080;
  sky(ctx, m, 0, 0, 1200, 260, t);
  hills(ctx, "#93a6b0", 0, 150, 1200, 28, 3);
  // arkada şehrin damları ve Ulu Cami'nin minaresi (kale yok: çarşının içindeyiz)
  for (let k = 0; k < 14; k++) { const hx = k * 92 - 20, hh = 20 + (k * 37 % 24); poly(ctx, k % 3 ? "#b0503a" : "#9a4430", [[hx, 176], [hx + 96, 176], [hx + 82, 176 - hh], [hx + 14, 176 - hh]]); }
  R(ctx, "#e8e0cc", 838, 70, 14, 110, "#b8ac90"); poly(ctx, "#6a7a8a", [[834, 72], [856, 72], [845, 40]]); R(ctx, "#d8d0bc", 832, 110, 26, 6);
  E(ctx, "#8a9aaa", 760, 168, 46, 26); R(ctx, "#e8e0cc", 715, 166, 90, 12);
  if (c.day > 0.3) birdsV(ctx, wrap(t * 40, -100, 1300), 70, 4, 8, t);
  R(ctx, "#c9b48a", 0, 196, 1200, 404);
  const K = [{ robe: "#6a4a2a", hat: "sarik", beard: "#3a2414" }, { robe: "#5a6a3a", hat: "takke", beard: "#6a5a4a" }, { robe: "#5a2a4a", hat: "sarik" },
    { robe: "#3c5a6e", hat: "takke", beard: "#8a7a6a" }, { robe: "#4a3a2a", hat: "sarik", beard: "#2a1a10" }, { robe: "#e8dcc4", hat: "takke", beard: "#4a3020" }];
  CARSI_SHOPS.forEach((sh, i) => shop(c, sh.x, sh.w, sh.id, open, c.awake && K[i], i));
  // arnavut kaldırımı
  R(ctx, "#cdb88c", 0, 600, 1200, 200);
  ctx.fillStyle = "#bba274"; for (let j = 0; j < 6; j++) for (let i = 0; i < 26; i++) { const x = i * 48 + (j % 2) * 24, y = 616 + j * 32; ctx.beginPath(); ctx.ellipse(x, y, 20, 10, 0, 0, TAU); ctx.fill(); }
  R(ctx, "#a89268", 0, 598, 1200, 6);
  if (c.awake) {
    person(ctx, wrap(140 + t * 36, -80, 1280), 712, 132, { act: "walk", t, dir: 1, robe: "#8a6a3a", hat: "takke" });
    person(ctx, wrap(1100 - t * 30, -80, 1280), 744, 140, { act: "walk", t: t + 0.4, dir: -1, robe: "#5a2a4a", hat: "yasmak" });
    person(ctx, wrap(500 + t * 24, -80, 1280), 760, 146, { act: "carry", t: t + 0.7, dir: 1, robe: "#6a5a3a", hat: "sarik", item: "#c9a24a" });
    const cx = wrap(1300 - t * 90, -200, 1500);
    person(ctx, cx, 690, 92, { act: "carry", t: t * 1.6, dir: -1, robe: "#9a6a3a", hat: "takke", hatColor: "#7a2a2a", item: "#d8a050" });
    const sp = speaker(t, 0);
    person(ctx, 420, 700, 150, { act: "talk", t, dir: 1, robe: "#2f4a3a", hat: "sarik", beard: "#4a3020", seed: 2, say: sp === 0 });
    person(ctx, 492, 700, 150, { act: "talk", t: t + 1.3, dir: -1, robe: "#7a5a2a", hat: "sarik", seed: 3, say: sp === 1 });
    c.talk.push([CARSI_TALK, [420, 700 - 168], [492, 700 - 168], 0]);
  } else for (const lx of [205, 600, 997]) { R(ctx, "#3a2a1e", lx - 1, 330, 2, 22); R(ctx, "#5a4430", lx - 9, 350, 18, 4); E(ctx, "#ffcf6a", lx, 364, 8, 11); R(ctx, "#5a4430", lx - 8, 374, 16, 4); c.lamps.push([lx, 364, 120]); }
}, 0.7);

// ---------- Ulu Cami: son cemaat yeri, kubbe, minare, şadırvan, güvercinler
addFlat("sehir_cami", c => {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, 1200, 600, t);
  hills(ctx, "#93a6b0", 0, 470, 1200, 30, 5);
  for (const x of [70, 150, 1110]) cypress(ctx, x, 610, 200, t);
  // ana kütle ve kubbe
  R(ctx, "#e8dcc0", 230, 330, 700, 270, "#a89268");
  ctx.fillStyle = "#8f98a2"; ctx.beginPath(); ctx.ellipse(580, 330, 210, 170, 0, Math.PI, TAU); ctx.fill(); ctx.strokeStyle = "#6f7882"; ctx.lineWidth = 3; ctx.stroke();
  R(ctx, "#e8dcc0", 370, 300, 420, 30, "#a89268");
  ctx.fillStyle = "#8f98a2"; ctx.beginPath(); ctx.ellipse(580, 300, 160, 130, 0, Math.PI, TAU); ctx.fill(); ctx.stroke();
  R(ctx, "#c9a24a", 577, 140, 6, 34); E(ctx, "#c9a24a", 580, 136, 8, 8);
  // kubbe kasnağındaki pencereler
  for (let i = 0; i < 7; i++) { const x = 440 + i * 46; ctx.fillStyle = "#4a5a6a"; ctx.beginPath(); archPath(ctx, x, x + 22, 300, 312, 330); ctx.fill(); }
  // son cemaat yeri: beş sivri kemer, üstünde küçük kubbeler
  R(ctx, "#efe3c8", 250, 440, 660, 160, "#a89268");
  for (let i = 0; i < 5; i++) {
    const x0 = 268 + i * 128, x1 = x0 + 108;
    ctx.fillStyle = "#3a3026"; ctx.beginPath(); archPath(ctx, x0, x1, 470, 510, 600); ctx.fill();
    ctx.strokeStyle = "#a8453a"; ctx.lineWidth = 6; ctx.setLineDash([14, 14]); ctx.beginPath(); archPath(ctx, x0, x1, 470, 510, 600); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#8f98a2"; ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, 440, 46, 30, 0, Math.PI, TAU); ctx.fill();
  }
  // orta kapı: çini pano ve kitabe
  R(ctx, "#1f5f9a", 520, 520, 120, 80, "#c9a24a"); R(ctx, "#2a2018", 552, 540, 56, 60);
  R(ctx, "#2f6b55", 500, 448, 160, 18, "#c9a24a");
  // minare: şerefe, külah
  R(ctx, "#ece2cc", 970, 120, 44, 480, "#a89268");
  R(ctx, "#d8cbb0", 958, 250, 68, 16, "#a89268"); R(ctx, "#d8cbb0", 962, 266, 60, 8);
  poly(ctx, "#8f98a2", [[966, 120], [1018, 120], [992, 40]]); R(ctx, "#c9a24a", 990, 22, 4, 20);
  for (let i = 0; i < 4; i++) R(ctx, "#cfc2a6", 976, 300 + i * 70, 32, 3);
  // müezzin: ezan vakitlerinde şerefede
  const ezan = [[300, 330], [740, 770], [930, 960], [1110, 1140], [1200, 1230]].some(([a, b]) => m >= a && m < b);
  if (ezan) person(ctx, 1000, 250, 42, { act: "talk", t, dir: -1, robe: "#e8e0cc", hat: "sarik" });
  // avlu döşemesi
  R(ctx, "#ddd0b0", 0, 600, 1200, 200);
  ctx.strokeStyle = "#c4b48c"; ctx.lineWidth = 2; for (let i = 0; i < 13; i++) { ctx.beginPath(); ctx.moveTo(i * 100, 600); ctx.lineTo(i * 100 - 60, 800); ctx.stroke(); }
  for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(0, 650 + j * 50); ctx.lineTo(1200, 650 + j * 50); ctx.stroke(); }
  // şadırvan: sekizgen havuz, direkler, sivri çatı
  const sx = 600, sy = 720;
  E(ctx, "#bfb08c", sx, sy, 170, 34); E(ctx, "#5a8aa0", sx, sy - 6, 150, 26);
  for (let i = 0; i < 6; i++) { const a = Math.PI + i * Math.PI / 5, px = sx + Math.cos(a) * 140, py = sy - 6 + Math.sin(a) * 24 - 20; if (py < sy - 30) R(ctx, "#efe3c8", px - 5, py - 150, 10, 150, "#a89268"); }
  poly(ctx, "#a8452f", [[sx - 170, sy - 170], [sx + 170, sy - 170], [sx, sy - 250]]); ctx.strokeStyle = "#7a2f20"; ctx.lineWidth = 2; ctx.stroke();
  R(ctx, "#a89268", sx - 172, sy - 172, 344, 6);
  for (let i = 0; i < 8; i++) { const x = sx - 120 + i * 34; ctx.strokeStyle = "rgba(220,240,250,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, sy - 40); ctx.quadraticCurveTo(x + 6, sy - 32, x + 4, sy - 14 + Math.sin(t * 6 + i) * 2); ctx.stroke(); }
  R(ctx, "#cfc2a6", sx - 150, sy - 44, 300, 14, "#a89268");
  // güvercinler: yem toplar, ara sıra kalkar
  for (let i = 0; i < 9; i++) {
    const fly = Math.sin(t * 0.5 + i) > 0.92, gx = 180 + ((i * 113) % 860) + Math.sin(t * 0.7 + i) * 18, gy = 770 - (i % 3) * 14 - (fly ? 40 + Math.sin(t * 9 + i) * 6 : 0);
    E(ctx, "#8a8e96", gx, gy, 9, 6); E(ctx, "#6a6e76", gx + 7, gy - 5, 4, 4);
    if (fly) { ctx.strokeStyle = "#6a6e76"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx - 10, gy - 6 - Math.sin(t * 14 + i) * 5); ctx.lineTo(gx, gy); ctx.lineTo(gx + 10, gy - 6 - Math.sin(t * 14 + i) * 5); ctx.stroke(); }
  }
  if (c.awake) {
    person(ctx, 340, 760, 130, { act: "bend", t, dir: 1, robe: "#3c5a6e", hat: "sarik", beard: "#4a3020" });
    person(ctx, wrap(980 - t * 22, 200, 1100), 690, 120, { act: "walk", t, dir: -1, robe: "#e8e0cc", hat: "sarik", beard: "#8a7a6a" });
    const sp = speaker(t, 1);
    person(ctx, 860, 740, 136, { act: "talk", t, dir: -1, robe: "#2f4a3a", hat: "sarik", seed: 5, say: sp === 1 });
    person(ctx, 790, 740, 136, { act: "talk", t: t + 1.1, dir: 1, robe: "#6a4a2a", hat: "takke", seed: 6, say: sp === 0 });
    c.talk.push([CAMI_TALK, [790, 740 - 152], [860, 740 - 152], 1]);
  }
  if (c.day < 0.5) c.lamps.push([580, 560, 120], [992, 258, 60]);
}, 0.75);

// ---------- kervansaray: iki katlı revaklı avlu, ortada köşk mescit, çöken develer, ocak
function kneelCamel(ctx, x, y, s, t, load, dir = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  const body = "#c49a64", chew = Math.sin(t * 3) * s * 0.01;
  E(ctx, "rgba(0,0,0,.2)", 0, 0, s * 0.5, s * 0.06);
  E(ctx, body, 0, -s * 0.16, s * 0.46, s * 0.16); E(ctx, body, -s * 0.06, -s * 0.3, s * 0.2, s * 0.14);
  E(ctx, "#a07a4a", -s * 0.3, -s * 0.03, s * 0.12, s * 0.04); E(ctx, "#a07a4a", s * 0.28, -s * 0.03, s * 0.12, s * 0.04);
  ctx.strokeStyle = body; ctx.lineWidth = s * 0.1; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(s * 0.36, -s * 0.2); ctx.quadraticCurveTo(s * 0.58, -s * 0.28, s * 0.56, -s * 0.5); ctx.stroke();
  // baş: uzun burun, sarkık dudak, küçük kulak, kapalıca göz
  E(ctx, body, s * 0.6, -s * 0.53, s * 0.08, s * 0.065); E(ctx, body, s * 0.7, -s * 0.5 + chew, s * 0.07, s * 0.045);
  E(ctx, "#a07a4a", s * 0.75, -s * 0.47 + chew, s * 0.035, s * 0.022); E(ctx, body, s * 0.55, -s * 0.6, s * 0.02, s * 0.03);
  ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = Math.max(1.5, s * 0.01); ctx.beginPath(); ctx.arc(s * 0.62, -s * 0.555, s * 0.014, 0.1, Math.PI - 0.1); ctx.stroke();
  ctx.strokeStyle = "#7a1f2b"; ctx.lineWidth = Math.max(1.5, s * 0.012); ctx.beginPath(); ctx.moveTo(s * 0.66, -s * 0.56); ctx.lineTo(s * 0.68, -s * 0.47); ctx.lineTo(s * 0.5, -s * 0.36); ctx.stroke();
  if (load) { R(ctx, load, -s * 0.34, -s * 0.48, s * 0.24, s * 0.24); R(ctx, dk(load, 0.8), s * 0.0, -s * 0.46, s * 0.22, s * 0.22); ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 2; ctx.strokeRect(-s * 0.34, -s * 0.48, s * 0.24, s * 0.24); }
  ctx.restore();
}
addFlat("sehir_han", c => {
  const { ctx, t, m } = c;
  sky(ctx, m, 0, 0, 1200, 200, t);
  // arka kanat: iki kat revak
  R(ctx, "#dccaa4", 0, 130, 1200, 470, "#9c8660");
  poly(ctx, ROOF, [[-20, 130], [1220, 130], [1200, 100], [0, 100]]);
  for (let fl = 0; fl < 2; fl++) {
    const top = fl ? 400 : 190, bot = fl ? 600 : 360;
    for (let i = 0; i < 8; i++) {
      const x0 = 24 + i * 148, x1 = x0 + 120;
      ctx.fillStyle = fl ? "#3a2e24" : "#4a3a2c"; ctx.beginPath(); archPath(ctx, x0, x1, top, top + 50, bot); ctx.fill();
      ctx.strokeStyle = "#a8453a"; ctx.lineWidth = 5; ctx.beginPath(); archPath(ctx, x0, x1, top, top + 50, bot); ctx.stroke();
      if (!fl && c.day < 0.45 && i % 3 === 1) { E(ctx, "#ffcf6a", (x0 + x1) / 2, 300, 18, 24); c.lamps.push([(x0 + x1) / 2, 300, 90]); }
      if (fl) hanShop(ctx, x0, x1, bot, i, t);
    }
    R(ctx, "#b8a47c", 0, bot - 2, 1200, 8);
  }
  R(ctx, "#cbb084", 0, 360, 1200, 40, "#9c8660");
  // avlu: kesme taş döşeme, ortada geniş araba yolu
  R(ctx, "#cdb88e", 0, 600, 1200, 200);
  for (let r = 0; r < 7; r++) { const y = 600 + r * 30, hgt = 26 + r * 1.2; for (let i = -1; i < 30; i++) { const w = 54 + ((i * 7 + r * 3) % 4) * 8, x = i * 50 + (r % 2) * 25 + ((i * 13 + r) % 3) * 3; ctx.fillStyle = ["#d6c39c", "#cbb68c", "#dcc9a4", "#c8b288"][(i + r * 2) % 4]; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y + 2, w - 6, hgt - 4, 5) : ctx.rect(x, y + 2, w - 6, hgt - 4); ctx.fill(); } }
  ctx.strokeStyle = "rgba(120,100,70,.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 602); ctx.lineTo(1200, 602); ctx.stroke();
  for (const x of [500, 520]) { ctx.strokeStyle = "rgba(110,90,60,.25)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, 600); ctx.lineTo(x + 120, 800); ctx.stroke(); }   // tekerlek izleri
  // köşk mescit: dört ayak üstünde küçük mescit, merdiven
  const mx = 980;
  for (const k of [-60, 60]) R(ctx, "#e8dcc0", mx + k - 12, 560, 24, 140, "#a89268");
  ctx.fillStyle = "#3a2e24"; ctx.beginPath(); archPath(ctx, mx - 48, mx + 48, 580, 610, 700); ctx.fill();
  R(ctx, "#e8dcc0", mx - 80, 470, 160, 92, "#a89268"); ctx.fillStyle = "#3a3026"; ctx.beginPath(); archPath(ctx, mx - 18, mx + 18, 490, 504, 552); ctx.fill();
  // kubbe kasnağı: dört yanında küçük kemerli pencereler; üstünde kurşun kubbe ve alem
  R(ctx, "#e4d6b8", mx - 64, 436, 128, 36, "#a89268");
  for (let i = 0; i < 4; i++) { const wx = mx - 48 + i * 32; ctx.fillStyle = c.day < 0.45 ? "#ffcf6a" : "#3a3026"; ctx.beginPath(); archPath(ctx, wx - 7, wx + 7, 442, 448, 466); ctx.fill(); }
  ctx.fillStyle = "#8f98a2"; ctx.beginPath(); ctx.ellipse(mx, 438, 68, 50, 0, Math.PI, TAU); ctx.fill(); ctx.strokeStyle = "rgba(60,70,80,.4)"; ctx.lineWidth = 1.5; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(mx + k * 26, 438); ctx.quadraticCurveTo(mx + k * 14, 398, mx, 388); ctx.stroke(); }
  R(ctx, "#c9a24a", mx - 2, 368, 4, 22); E(ctx, "#c9a24a", mx, 366, 5, 5);
  for (let i = 0; i < 6; i++) R(ctx, "#cfc2a6", mx - 150 + i * 14, 700 - i * 22, 40, 22, "#a89268");
  // taş ocak: odunlar yanar, üstünde sacayak ve bakır tepsi (sac), üstünde pişen yufka; yanında demlik
  E(ctx, "#6a5a4a", 185, 728, 56, 12);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; E(ctx, "#8a7a6a", 185 + Math.cos(a) * 50, 726 + Math.sin(a) * 10, 12, 8); }
  ctx.strokeStyle = "#4a2a14"; ctx.lineWidth = 7; ctx.lineCap = "round"; for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(185 + k * 30, 730); ctx.lineTo(185 - k * 10, 716); ctx.stroke(); }
  for (let i = 0; i < 5; i++) { const f = Math.sin(t * 9 + i * 2) * 5, fx = 160 + i * 12; ctx.fillStyle = i % 2 ? "rgba(255,190,70,.95)" : "rgba(220,90,40,.95)"; ctx.beginPath(); ctx.moveTo(fx - 7, 724); ctx.quadraticCurveTo(fx - 2, 708 + f, fx + 1, 694 + f); ctx.quadraticCurveTo(fx + 5, 708, fx + 8, 724); ctx.fill(); }
  ctx.strokeStyle = "#2a2a2a"; ctx.lineWidth = 3; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(185 + k * 34, 728); ctx.lineTo(185 + k * 26, 690); ctx.stroke(); }
  E(ctx, "#8a5a2a", 185, 690, 50, 9); E(ctx, "#b8743a", 185, 688, 46, 7); E(ctx, "#f0dca8", 185, 686, 34, 5); E(ctx, "rgba(170,110,50,.5)", 176, 686, 6, 2); E(ctx, "rgba(170,110,50,.5)", 196, 687, 5, 2);
  ctx.fillStyle = "#3a3a3a"; ctx.beginPath(); ctx.ellipse(250, 720, 14, 16, 0, 0, TAU); ctx.fill(); R(ctx, "#3a3a3a", 245, 698, 10, 8); ctx.strokeStyle = "#3a3a3a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(262, 716); ctx.lineTo(274, 704); ctx.stroke();
  c.lamps.push([185, 700, 120]);
  smoke(ctx, 185, 660, 1, t, 0.3);
  // yük denkleri
  for (let i = 0; i < 5; i++) R(ctx, ["#8a6a3a", "#7a5a2a", "#a08050"][i % 3], 420 + (i % 3) * 52, 742 - Math.floor(i / 3) * 40, 50, 40, "#4a321e");
  // çöken develer
  // at arabası: iki büyük tekerlekli yük arabası, önünde koşulu at
  hanCart(ctx, 720, 775, t);
  kneelCamel(ctx, 380, 680, 170, t + 1, "#2f6b55", 1);
  if (c.awake) {
    // kervancılar ateşin başında, bir derviş köşede
    const sp = speaker(t, 2);
    seated(ctx, 270, 770, 150, { robe: "#6a4a2a", t, talk: true, hat: "sarik", beard: "#3a2414", seed: 1, say: sp === 1 });
    seated(ctx, 90, 770, 150, { robe: "#3c5a6e", t: t + 0.8, talk: true, hat: "sarik", seed: 2, say: sp === 0 });
    c.talk.push([HAN_TALK, [90, 770 - 112], [270, 770 - 112], 2]);
    seated(ctx, 1110, 780, 140, { robe: "#8a7a5a", t, hat: "kavuk", cap: "#e8dcc4", beard: "#cfc6b4", cushion: "#5a4a3a", seed: 3 });
    person(ctx, wrap(200 + t * 30, -80, 1280), 660, 118, { act: "carry", t, dir: 1, robe: "#7a5a3a", hat: "takke", item: "#8a6a3a" });
    const px = ping(t * 0.12, 560, 860);
    person(ctx, px, 640, 112, { act: "walk", t, dir: pdir(t * 0.12), robe: "#4a3a2a", hat: "sarik" });
  }
}, 0.75);

// Han revakının alt katındaki dükkânlar: halı denkleri, bakır kaplar, çuvallar, oturan tüccar
function hanShop(ctx, x0, x1, bot, i, t) {
  const cx = (x0 + x1) / 2, k = i % 4;
  R(ctx, "#5a4632", x0 + 8, bot - 18, x1 - x0 - 16, 18, "#3a2a1e");   // tezgâh seki
  if (k === 0) { for (let j = 0; j < 3; j++) { const col = ["#8a1f2a", "#2f4a6e", "#a8642a"][j]; R(ctx, col, x0 + 18 + j * 30, bot - 150 + j * 6, 26, 120, "#2a1a10"); for (let y = bot - 140 + j * 6; y < bot - 40; y += 16) R(ctx, "#E8C27A", x0 + 22 + j * 30, y, 18, 3); for (let f = 0; f < 5; f++) R(ctx, "#e8dcc0", x0 + 19 + j * 30 + f * 5, bot - 30 + j * 6, 2, 8); } }
  else if (k === 1) { for (let j = 0; j < 3; j++) { ctx.fillStyle = "#b8683a"; ctx.beginPath(); ctx.ellipse(x0 + 30 + j * 30, bot - 34, 14, 14, 0, 0, TAU); ctx.fill(); E(ctx, "#d88a54", x0 + 30 + j * 30, bot - 46, 12, 3); } ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 14, bot - 130); ctx.lineTo(x1 - 14, bot - 130); ctx.stroke(); for (let j = 0; j < 4; j++) { E(ctx, "#c87a44", x0 + 26 + j * 24, bot - 112, 10, 12); } }
  else if (k === 2) { [["#c8582a", "#e8c070"], ["#7a8a3a", "#f4efe4"], ["#a8202a", "#c9a24a"]].forEach(([a, b], j) => { const sx = x0 + 28 + j * 32; ctx.fillStyle = "#e0d2b0"; ctx.beginPath(); ctx.moveTo(sx - 14, bot - 18); ctx.quadraticCurveTo(sx - 16, bot - 52, sx - 10, bot - 58); ctx.lineTo(sx + 10, bot - 58); ctx.quadraticCurveTo(sx + 16, bot - 52, sx + 14, bot - 18); ctx.fill(); E(ctx, a, sx, bot - 58, 10, 4); }); }
  else { for (let j = 0; j < 4; j++) R(ctx, ["#efe6cf", "#d8c8a0", "#e8dcc0", "#cfc0a0"][j], x0 + 16 + (j % 2) * 44, bot - 40 - Math.floor(j / 2) * 34, 42, 32, "#8a7a5a"); ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 16, bot - 56); ctx.lineTo(x0 + 100, bot - 26); ctx.stroke(); }
  seated(ctx, x1 - 26, bot - 2, 72, { robe: ["#5a3a2a", "#2f4a5a", "#6a4a2a", "#3a4a3a"][k], hat: k % 2 ? "kavuk" : "sarik", beard: "#3a2a1a", t: t + i, seed: i, cushion: "#7a1f2b", dir: -1 });
}
// İki tekerlekli yük arabası ve koşulu at; at başını sallar, kuyruğu oynar
function hanCart(ctx, x, y, t) {
  flatHorse(ctx, x + 70, y, 150, t, { coat: "#8a5a34", mane: "#2a1a10", dir: 1 });
  ctx.strokeStyle = "#4a2a14"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 40, y - 92); ctx.lineTo(x + 40, y - 96); ctx.moveTo(x - 40, y - 80); ctx.lineTo(x + 40, y - 84); ctx.stroke();   // oklar
  R(ctx, "#6a4026", x - 190, y - 130, 170, 40, "#3a2010");
  for (let i = 0; i < 5; i++) R(ctx, "#5a3420", x - 186 + i * 36, y - 156, 6, 28);
  R(ctx, "#5a3420", x - 190, y - 160, 170, 6);
  for (let i = 0; i < 3; i++) R(ctx, ["#a08050", "#8a6a3a", "#b89060"][i], x - 180 + i * 50, y - 186, 46, 40, "#4a321e");
  ctx.strokeStyle = "#7a5a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 184, y - 186); ctx.lineTo(x - 30, y - 150); ctx.moveTo(x - 30, y - 186); ctx.lineTo(x - 184, y - 150); ctx.stroke();
  const wx = x - 105, wy = y - 52, r = 52;
  ctx.strokeStyle = "#3a2010"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(wx, wy, r, 0, TAU); ctx.stroke(); ctx.strokeStyle = "#6a4026"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(wx, wy, r - 3, 0, TAU); ctx.stroke();
  ctx.lineWidth = 5; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + Math.cos(a) * r, wy + Math.sin(a) * r); ctx.stroke(); }
  E(ctx, "#3a2010", wx, wy, 9, 9);
}
