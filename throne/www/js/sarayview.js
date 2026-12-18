// Padişahlık dönemi: dünya haritasının yerine büyük saray görünümü.
// Topkapı'nın üç avlusu yukarıdan görülür; her yapı bir dairedir ve dokununca ilgili divan açılır.
// Mevsim, savaş, hazine, nizam ve ay geçişi sahnede görünür.
import { _t } from "./i18n.js";
import { COUNTRIES } from "./world.js";
import { soldier, banner, galley } from "./worldmap.js";

const TAU = Math.PI * 2;
export const SW = 1000, SH = 640;

// Daireler: x, y, w, h (tasarım koordinatı), act: realmui eylemi
export const HALLS = [
  { id: "tersane", x: 40, y: 34, w: 190, h: 92, act: "fleet", n: () => _t("Tersâne-i Âmire"), s: () => _t("Donanma") },
  { id: "arz", x: 455, y: 150, w: 120, h: 70, act: "rels", n: () => _t("Arz Odası"), s: () => _t("Dış ilişkiler") },
  { id: "enderun", x: 640, y: 140, w: 120, h: 78, act: "chron", n: () => _t("Enderun Kütüphanesi"), s: () => _t("Vakayiname") },
  { id: "harem", x: 110, y: 170, w: 210, h: 160, act: "harem", n: () => _t("Harem"), s: () => _t("Harem ve hanedan") },
  { id: "saadet", x: 470, y: 236, w: 92, h: 62, act: "elci", n: () => _t("Bâbüssaâde"), s: () => _t("Elçiler ve bayramlar") },
  { id: "adalet", x: 338, y: 182, w: 56, h: 146, act: "halk", n: () => _t("Adalet Kulesi"), s: () => _t("Halk ve adalet") },
  { id: "divan", x: 330, y: 330, w: 140, h: 76, act: "court", n: () => _t("Kubbealtı"), s: () => _t("Divân-ı Hümâyun") },
  { id: "hazine", x: 478, y: 340, w: 92, h: 64, act: "finance", n: () => _t("Dış Hazine"), s: () => _t("Hazine ve vergiler") },
  { id: "matbah", x: 640, y: 250, w: 220, h: 120, act: "mevsim", n: () => _t("Matbah-ı Âmire"), s: () => _t("Mevsim ve ambar") },
  { id: "selam", x: 455, y: 420, w: 110, h: 64, act: "myarmies", n: () => _t("Bâbüsselâm"), s: () => _t("Ordularım") },
  { id: "cebehane", x: 190, y: 452, w: 170, h: 100, act: "tech", n: () => _t("Cebehâne"), s: () => _t("Ordu ve donanma") },
  { id: "ocak", x: 680, y: 452, w: 170, h: 100, act: "ocak", n: () => _t("Yeniçeri Ocağı"), s: () => _t("Ocak ve ulema") },
  { id: "humayun", x: 450, y: 566, w: 120, h: 70, act: "ist", n: () => _t("Bâb-ı Hümâyun"), s: () => _t("İstihbarat ve ticaret") },
];

// Ekran ile tasarım koordinatı arası dönüşüm; üst çubuğun altına sığdırılır
let V = { s: 1, ox: 0, oy: 0 };
export function layout(w, h, top) {
  const avail = Math.max(120, h - top - 6);
  // telefonda boy kısadır: üstteki açık denizin bir kısmı kırpılır, saray büyür
  const crop = avail < 420 ? 30 : 0, s = Math.min(w / SW, avail / (SH - crop));
  V = { s, ox: (w - SW * s) / 2, oy: top + (avail - (SH - crop) * s) / 2 - crop * s };
  return V;
}
export function hallAt(sx, sy) {
  const x = (sx - V.ox) / V.s, y = (sy - V.oy) / V.s;
  for (let i = HALLS.length - 1; i >= 0; i--) { const H = HALLS[i]; if (x >= H.x && x <= H.x + H.w && y >= H.y && y <= H.y + H.h) return H; }
  return null;
}
export function hallCenter(id) { const H = HALLS.find(h => h.id === id); return H ? [V.ox + (H.x + H.w / 2) * V.s, V.oy + (H.y + H.h / 2) * V.s] : null; }

// ------------------------------------------------------------ yardımcı çizimler
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function dome(c, x, y, r, lead) {
  c.fillStyle = lead; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.arc(x - r * 0.25, y - r * 0.15, r * 0.55, Math.PI * 1.05, Math.PI * 1.6); c.lineTo(x - r * 0.25, y); c.closePath(); c.fill();
  c.strokeStyle = "#b89a4a"; c.lineWidth = Math.max(1, r * 0.08); c.beginPath(); c.moveTo(x, y - r); c.lineTo(x, y - r * 1.35); c.stroke();
  c.fillStyle = "#d8b45a"; c.beginPath(); c.arc(x, y - r * 1.38, r * 0.09, 0, TAU); c.fill();
}
function block(c, x, y, w, h, wall, roof) {
  c.fillStyle = wall; c.fillRect(x, y, w, h);
  c.fillStyle = roof; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + w / 2, y - h * 0.32); c.lineTo(x + w + 4, y); c.closePath(); c.fill();
  c.fillStyle = "rgba(60,40,30,.55)";
  const n = Math.max(2, Math.floor(w / 18));
  for (let i = 0; i < n; i++) { const wx = x + (i + 0.5) * w / n - 3; c.beginPath(); c.moveTo(wx, y + h * 0.75); c.lineTo(wx, y + h * 0.4); c.arc(wx + 3, y + h * 0.4, 3, Math.PI, 0); c.lineTo(wx + 6, y + h * 0.75); c.closePath(); c.fill(); }
}
function tower(c, x, y, w, h, wall, roof) {
  c.fillStyle = wall; c.fillRect(x - w / 2, y - h, w, h);
  c.fillStyle = roof; c.beginPath(); c.moveTo(x - w / 2 - 3, y - h); c.lineTo(x, y - h - w * 1.6); c.lineTo(x + w / 2 + 3, y - h); c.closePath(); c.fill();
  c.fillStyle = "#d8b45a"; c.beginPath(); c.arc(x, y - h - w * 1.65, 2.4, 0, TAU); c.fill();
}
function cypress(c, x, y, s, col) {
  c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s * 2.6); c.quadraticCurveTo(x + s * 0.55, y - s, x, y); c.quadraticCurveTo(x - s * 0.55, y - s, x, y - s * 2.6); c.fill();
}
function tree(c, x, y, s, col, bloom) {
  c.fillStyle = "#5a3e26"; c.fillRect(x - s * 0.1, y - s * 0.6, s * 0.2, s * 0.6);
  c.fillStyle = col; c.beginPath(); c.arc(x, y - s * 0.95, s * 0.55, 0, TAU); c.arc(x - s * 0.35, y - s * 0.7, s * 0.4, 0, TAU); c.arc(x + s * 0.35, y - s * 0.7, s * 0.4, 0, TAU); c.fill();
  if (bloom) { c.fillStyle = bloom; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(x + (rnd(x + i) - 0.5) * s, y - s * 0.6 - rnd(y + i) * s * 0.7, s * 0.09, 0, TAU); c.fill(); } }
}
function smoke(c, x, y, s, t, col) {
  for (let i = 0; i < 6; i++) { const u = ((t * 0.25 + i / 6) % 1); c.fillStyle = col.replace("A", (0.5 * (1 - u)).toFixed(2)); c.beginPath(); c.arc(x + Math.sin(t + i) * s * 0.4 + u * s * 0.8, y - u * s * 4, s * (0.4 + u * 0.9), 0, TAU); c.fill(); }
}

// ------------------------------------------------------------ sahne
// o: { t, k (ay geçişi 0..1 veya null), hover, badges:{id:{t,c}}, season:"kis|bahar|yaz|guz", war, men, ships, gold, net, nizam, col, cult, cap }
export function drawPalace(ctx, w, h, top, o) {
  layout(w, h, top);
  const { t } = o, S = o.season || "yaz";
  const winter = S === "kis", autumn = S === "guz", spring = S === "bahar";
  // gök ve deniz bütün tuvali kaplar
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, winter ? "#9fb0bd" : autumn ? "#c7b89a" : "#9cc3d6"); sky.addColorStop(0.35, winter ? "#7d97a8" : "#5f93a8"); sky.addColorStop(1, winter ? "#c9ccc6" : autumn ? "#a89a6c" : "#8aa36a");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  ctx.save(); ctx.translate(V.ox, V.oy); ctx.scale(V.s, V.s);
  const c = ctx;
  // Boğaz ve Haliç
  const sea = c.createLinearGradient(0, 0, 0, 160); sea.addColorStop(0, winter ? "#5d7486" : "#3f7894"); sea.addColorStop(1, winter ? "#6f8796" : "#4f8fa6");
  c.fillStyle = sea; c.fillRect(-1600, -900, SW + 3200, 1030);
  c.fillStyle = winter ? "#a8aea6" : "#7d8f5a"; c.beginPath(); c.moveTo(-1600, -10); for (let x = -1600; x <= SW + 1600; x += 40) c.lineTo(x, -14 + Math.sin(x * 0.02) * 6); c.lineTo(SW + 1600, -900); c.lineTo(-1600, -900); c.fill();   // Üsküdar kıyısı
  c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) { const yy = 10 + i * 8, xx = ((i * 97 + t * 14) % (SW + 200)) - 100; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 30, yy); c.stroke(); }
  // donanma: gemi sayısına göre kadırgalar
  const nShips = Math.min(9, Math.ceil((o.ships || 0) / 15));
  for (let i = 0; i < nShips; i++) galley(c, 280 + i * 70 + Math.sin(t * 0.3 + i) * 10, 70 + (i % 2) * 26, 30, o.col, t, i % 2 ? -1 : 1);
  // Sarayburnu toprak ve surlar
  const land = winter ? "#e4e6e0" : autumn ? "#b8a676" : spring ? "#9fbb72" : "#a7b56e";
  c.fillStyle = land; c.beginPath(); c.moveTo(-1600, SH + 900); c.lineTo(-1600, 150); c.lineTo(-400, 140); c.quadraticCurveTo(200, 120, 500, 118); c.quadraticCurveTo(800, 116, SW + 400, 150); c.lineTo(SW + 1600, 160); c.lineTo(SW + 1600, SH + 900); c.closePath(); c.fill();
  const wallC = winter ? "#d9d3c6" : "#cdb994", wallD = "#a89470";
  c.strokeStyle = wallD; c.lineWidth = 10; c.lineJoin = "round"; c.beginPath(); c.moveTo(60, 600); c.lineTo(40, 150); c.quadraticCurveTo(500, 118, 960, 150); c.lineTo(940, 600); c.stroke();
  c.strokeStyle = wallC; c.lineWidth = 6; c.stroke();
  for (const [x, y] of [[40, 150], [60, 600], [940, 600], [960, 150], [250, 132], [750, 132]]) { c.fillStyle = wallD; c.fillRect(x - 10, y - 18, 20, 22); c.fillStyle = "#6b7b86"; c.beginPath(); c.moveTo(x - 12, y - 18); c.lineTo(x, y - 34); c.lineTo(x + 12, y - 18); c.fill(); }
  // avlular
  const court = winter ? "#eef0ec" : "#d8cfae", grass = winter ? "#e6e9e4" : autumn ? "#b6a35c" : spring ? "#8fb35a" : "#94ab58";
  c.fillStyle = grass; c.fillRect(90, 440, 820, 150);               // I. avlu: Alay meydanı
  c.fillStyle = court; c.fillRect(440, 440, 140, 150);
  c.fillStyle = grass; c.fillRect(310, 300, 580, 130);               // II. avlu: Divan meydanı
  c.fillStyle = court; c.beginPath(); c.moveTo(510, 430); c.lineTo(518, 300); c.lineTo(530, 300); c.lineTo(540, 430); c.fill();
  c.fillStyle = grass; c.fillRect(420, 140, 420, 100);               // III. avlu: Enderun
  // iç duvarlar
  c.strokeStyle = wallD; c.lineWidth = 6;
  c.beginPath(); c.moveTo(90, 436); c.lineTo(910, 436); c.moveTo(310, 296); c.lineTo(890, 296); c.moveTo(310, 296); c.lineTo(310, 436); c.stroke();

  const roof = winter ? "#f4f6f8" : "#7c8a96", lead = winter ? "#eef2f4" : "#8796a2", stone = "#e6dcc4", stone2 = "#d8c8a4";
  const tr = spring ? "#7cae54" : autumn ? "#c9822e" : winter ? "#7a8a80" : "#5f8d3e", bloom = spring ? "#f4c2d0" : null;
  // ağaçlar
  for (let i = 0; i < 9; i++) cypress(c, 110 + i * 34, 590, 9, winter ? "#4f6555" : "#2f5236");
  for (let i = 0; i < 6; i++) cypress(c, 700 + i * 34, 590, 9, winter ? "#4f6555" : "#2f5236");
  for (let i = 0; i < 6; i++) tree(c, 600 + i * 46, 410 + (i % 2) * 10, 14, tr, bloom);
  for (let i = 0; i < 4; i++) cypress(c, 380 + i * 34, 288, 8, winter ? "#4f6555" : "#2f5236");
  for (let i = 0; i < 5; i++) tree(c, 760 + i * 30, 236, 12, tr, bloom);

  // Tersane (Haliç tarafı)
  c.fillStyle = "#6a4a2c"; c.fillRect(40, 70, 190, 46);
  for (let i = 0; i < 6; i++) { c.fillStyle = "#8a6a44"; c.beginPath(); c.moveTo(44 + i * 31, 70); c.lineTo(59 + i * 31, 52); c.lineTo(74 + i * 31, 70); c.fill(); c.fillStyle = "#2e3a44"; c.fillRect(50 + i * 31, 82, 18, 34); }
  // Harem: kubbeler kümesi
  block(c, 120, 230, 190, 90, stone, roof);
  dome(c, 160, 230, 20, lead); dome(c, 215, 222, 26, lead); dome(c, 270, 232, 18, lead);
  tower(c, 300, 230, 10, 50, stone2, roof);
  // Arz odası ve Enderun kütüphanesi
  block(c, 465, 178, 100, 40, stone, roof);
  c.fillStyle = "#c8a24a"; c.fillRect(465, 214, 100, 4);
  block(c, 652, 178, 92, 40, stone, roof); dome(c, 698, 178, 16, lead);
  // Bâbüssaâde
  block(c, 482, 262, 68, 34, stone, roof); dome(c, 516, 262, 12, lead);
  c.fillStyle = "#3a2a20"; c.beginPath(); c.moveTo(506, 296); c.lineTo(506, 280); c.arc(516, 280, 10, Math.PI, 0); c.lineTo(526, 296); c.fill();
  // Adalet kulesi ve Kubbealtı
  tower(c, 366, 330, 26, 110, stone, roof);
  for (let i = 0; i < 3; i++) { c.fillStyle = "rgba(60,40,30,.55)"; c.fillRect(361, 240 + i * 24, 10, 14); }
  block(c, 340, 356, 124, 46, stone, roof); dome(c, 372, 356, 16, lead); dome(c, 406, 356, 16, lead); dome(c, 440, 356, 16, lead);
  // Dış Hazine
  block(c, 484, 362, 80, 40, stone2, roof); for (let i = 0; i < 4; i++) dome(c, 494 + i * 20, 362, 9, lead);
  if ((o.gold || 0) > 400) { c.fillStyle = `rgba(255,210,90,${0.18 + 0.1 * Math.sin(t * 2)})`; c.beginPath(); c.arc(524, 380, 44, 0, TAU); c.fill(); }
  // Matbah: bacalar
  block(c, 650, 300, 200, 64, stone, roof);
  for (let i = 0; i < 10; i++) { const x = 662 + i * 19; c.fillStyle = stone2; c.fillRect(x, 270, 10, 30); dome(c, x + 5, 270, 7, lead); }
  smoke(c, 700, 258, 6, t, winter ? "rgba(240,240,240,A)" : "rgba(220,220,220,A)");
  smoke(c, 795, 258, 6, t + 2, "rgba(220,220,220,A)");
  // Bâbüsselâm: ikiz kuleler
  block(c, 470, 448, 80, 34, stone, roof);
  tower(c, 466, 482, 18, 64, stone, roof); tower(c, 554, 482, 18, 64, stone, roof);
  c.fillStyle = "#3a2a20"; c.beginPath(); c.moveTo(500, 482); c.lineTo(500, 466); c.arc(510, 466, 10, Math.PI, 0); c.lineTo(520, 482); c.fill();
  // Cebehâne (Aya İrini): tuğla bazilika
  c.fillStyle = "#b46a4a"; c.fillRect(200, 486, 150, 58);
  c.fillStyle = "#9c5638"; for (let i = 0; i < 8; i++) c.fillRect(204 + i * 18, 500, 10, 3);
  dome(c, 300, 486, 26, winter ? "#eef2f4" : "#7f8c94"); dome(c, 236, 488, 16, winter ? "#eef2f4" : "#7f8c94");
  // Yeniçeri Ocağı: kışla ve kazan
  block(c, 690, 492, 150, 52, stone2, roof);
  c.fillStyle = "#3a2a1e"; c.beginPath(); c.ellipse(860, 556, 14, 7, 0, 0, TAU); c.fill(); c.fillStyle = "#c8a24a"; c.beginPath(); c.ellipse(860, 553, 12, 4, 0, 0, TAU); c.fill();
  // Bâb-ı Hümâyun
  c.fillStyle = wallD; c.fillRect(450, 590, 120, 46);
  c.fillStyle = stone; c.fillRect(456, 586, 108, 46);
  c.fillStyle = "#3a2a20"; c.beginPath(); c.moveTo(495, 632); c.lineTo(495, 606); c.arc(510, 606, 15, Math.PI, 0); c.lineTo(525, 632); c.fill();
  c.fillStyle = "#c8a24a"; c.fillRect(484, 590, 52, 6);

  // Alay meydanında asker: ordunun büyüklüğüyle
  const nMen = Math.max(0, Math.min(16, Math.round((o.men || 0) / 8000)));
  for (let i = 0; i < nMen; i++) { const row = i % 2, col = Math.floor(i / 2); const x = 380 + col * 18 + (row ? 300 : 0) - (row ? 0 : 20), y = 572 + row * 4; soldier(c, x, y, 18, o.col, o.cult, t, o.war ? 0.6 : 0.15); }
  if (o.war) {
    banner(c, 420, 560, 22, o.col, t, o.cult); banner(c, 610, 560, 22, o.col, t, o.cult);
    for (let i = 0; i < 4; i++) { const x = 120 + i * 30, y = 600; c.fillStyle = "#e9dfc6"; c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x, y - 18); c.lineTo(x + 12, y); c.fill(); c.strokeStyle = o.col; c.lineWidth = 2; c.stroke(); }
  }
  // nizam bozuksa şehirden duman yükselir
  if (o.nizam != null && o.nizam < 35) { smoke(c, 30, 560, 14, t, "rgba(70,60,55,A)"); smoke(c, 980, 520, 12, t + 1.3, "rgba(70,60,55,A)"); }
  // kış: kar
  if (winter) { c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 110; i++) { const x = (rnd(i) * (SW + 200) + Math.sin(t + i) * 12) - 100, y = ((rnd(i + 50) * 800 + t * (24 + rnd(i) * 20)) % 820) - 160; c.beginPath(); c.arc(x, y, 1.4 + rnd(i + 9) * 1.4, 0, TAU); c.fill(); } }
  if (autumn) { for (let i = 0; i < 18; i++) { const x = (rnd(i) * SW + t * 30 * (0.5 + rnd(i + 2))) % SW, y = ((rnd(i + 7) * SH + t * 22) % SH); c.fillStyle = i % 2 ? "#c9822e" : "#a8501e"; c.beginPath(); c.ellipse(x, y, 3, 1.6, t + i, 0, TAU); c.fill(); } }

  // daire tabelaları
  const fs = Math.max(12.5, 9.5 / V.s);
  for (const H of HALLS) {
    const hov = o.hover === H.id, B = o.badges && o.badges[H.id];
    if (hov) { c.fillStyle = "rgba(255,230,160,.22)"; c.strokeStyle = "rgba(255,220,140,.95)"; c.lineWidth = 2.5 / V.s; roundRect(c, H.x, H.y, H.w, H.h, 10); c.fill(); c.stroke(); }
    c.font = `600 ${fs}px Georgia, serif`;
    const label = H.n(), tw = c.measureText(label).width + 14, lx = H.x + H.w / 2 - tw / 2, ly = H.y + H.h - fs - 4;
    c.fillStyle = hov ? "rgba(120,30,20,.92)" : "rgba(26,6,10,.74)"; roundRect(c, lx, ly, tw, fs + 6, 6); c.fill();
    c.strokeStyle = "rgba(232,194,122,.6)"; c.lineWidth = 1 / V.s; c.stroke();
    c.fillStyle = "#f3e3c0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, H.x + H.w / 2, ly + (fs + 6) / 2 + 0.5);
    if (B) {
      const bx = lx + tw - 2, by = ly - 2, r = fs * 0.62 * (1 + 0.08 * Math.sin(t * 4));
      c.fillStyle = B.c || "#c0392b"; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); c.strokeStyle = "#f3e3c0"; c.lineWidth = 1.5 / V.s; c.stroke();
      c.fillStyle = "#fff"; c.font = `700 ${fs * 0.8}px system-ui, sans-serif`; c.fillText(B.t, bx, by + 0.5);
    }
  }
  c.restore();

  // ay geçişi: gece iner, pencerelerde kandil yanar, sonra şafak
  if (o.k != null) {
    const a = Math.sin(Math.PI * Math.min(1, o.k));
    ctx.fillStyle = `rgba(14,18,44,${0.62 * a})`; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.translate(V.ox, V.oy); ctx.scale(V.s, V.s);
    ctx.fillStyle = `rgba(255,200,90,${0.85 * a})`;
    for (let i = 0; i < 40; i++) { const x = 120 + rnd(i) * 760, y = 180 + rnd(i + 30) * 380; ctx.fillRect(x, y, 3, 4); }
    ctx.restore();
    if (a > 0.3) { ctx.fillStyle = `rgba(243,227,192,${(a - 0.3) / 0.7})`; ctx.font = `600 ${Math.max(18, 28 * V.s)}px Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(o.nightText || "", w / 2, V.oy + SH * V.s * 0.5); }
  }
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export const playerLook = G => { const k = COUNTRIES[G.player] || {}; return { col: k.col || "#b3312c", cult: k.cult || "osm" }; };
