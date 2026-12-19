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
  { id: "enderun", x: 640, y: 140, w: 120, h: 78, act: "enderun", n: () => _t("Enderun Mektebi"), s: () => _t("İç oğlanları ve vakayiname") },
  { id: "harem", x: 110, y: 170, w: 210, h: 160, act: "harem", n: () => _t("Harem"), s: () => _t("Harem ve hanedan") },
  { id: "saadet", x: 470, y: 236, w: 92, h: 62, act: "elci", n: () => _t("Bâbüssaâde"), s: () => _t("Elçiler ve bayramlar") },
  { id: "adalet", x: 338, y: 182, w: 56, h: 146, act: "halk", n: () => _t("Adalet Kulesi"), s: () => _t("Halk ve adalet") },
  { id: "divan", x: 330, y: 330, w: 140, h: 76, act: "court", n: () => _t("Kubbealtı"), s: () => _t("Divân-ı Hümâyun") },
  { id: "hazine", x: 478, y: 340, w: 92, h: 64, act: "finance", n: () => _t("Dış Hazine"), s: () => _t("Hazine ve vergiler") },
  { id: "matbah", x: 640, y: 250, w: 220, h: 120, act: "mevsim", n: () => _t("Matbah-ı Âmire"), s: () => _t("Mevsim ve ambar") },
  { id: "selam", x: 455, y: 420, w: 110, h: 64, act: "myarmies", n: () => _t("Bâbüsselâm"), s: () => _t("Ordularım") },
  { id: "cebehane", x: 190, y: 452, w: 170, h: 100, act: "tech", n: () => _t("Cebehâne"), s: () => _t("Ordu ve donanma") },
  { id: "ocak", x: 680, y: 452, w: 170, h: 100, act: "ocak", n: () => _t("Yeniçeri Ocağı"), s: () => _t("Ocak ve ulema") },
  { id: "hassa", x: 92, y: 452, w: 96, h: 104, act: "hassa", n: () => _t("Hassa Mimarları"), s: () => _t("Büyük yapılar") },
  { id: "humayun", x: 450, y: 566, w: 120, h: 70, act: "ist", n: () => _t("Bâb-ı Hümâyun"), s: () => _t("İstihbarat ve ticaret") },
  // 0.81: padişahın selamlığı ve şehremaneti; kilitli daireler ileride kurulacak
  { id: "hasoda", x: 768, y: 144, w: 112, h: 98, act: "hasoda", n: () => _t("Has Oda"), s: () => _t("Selamlık ve taht") },
  { id: "imar", x: 862, y: 300, w: 96, h: 122, act: "imar", n: () => _t("İmar Dairesi"), s: () => _t("Şehirler, arsalar, tarlalar") },
  { id: "darphane", x: 586, y: 452, w: 96, h: 100, lock: 1, n: () => _t("Darphâne"), s: () => _t("Kilitli: sikke ve ayar"), s2: () => _t("Sikke, ayar, tağşiş"), i: () => _t("Darphâne-i Âmire: akçe ve sultani burada basılır. Sikkenin ayarı, tağşiş ve kalpazanlar bu dairenin işi olacak.") },
  { id: "defter", x: 584, y: 304, w: 58, h: 122, lock: 1, n: () => _t("Defterhâne"), s: () => _t("Kilitli: tahrir defterleri"), s2: () => _t("Tahrir ve iltizam"), i: () => _t("Defterhâne: tahrir defterleri, tımar beratları ve mülk kayıtları. Defterdar burada oturacak.") },
  { id: "yali", x: 858, y: 90, w: 100, h: 58, lock: 1, n: () => _t("Yalı Köşkü"), s: () => _t("Kilitli: Bostancı Ocağı"), s2: () => _t("Bostancılar ve Boğaz"), i: () => _t("Yalı Köşkü ve Bostancı Ocağı: padişahın kayığı, Boğaz'ın güvenliği ve saray bahçeleri.") },
  // 0.90: nakkaşhâne, Harem'in güneyinde
  { id: "nakkas", x: 150, y: 345, w: 120, h: 84, lock: 1, n: () => _t("Nakkaşhâne"), s: () => _t("Kilitli: minyatür"), s2: () => _t("Şehnâme ve portre"), i: () => _t("Nakkaşhâne: saray ressamları ve şehnâmeciler. Seferler, düğünler ve padişahın portreleri minyatürlü kitaplara geçer.") },
  // 0.89: Takiyüddin'in rasathânesi, sur içinde batı köşesinde
  { id: "rasat", x: 46, y: 136, w: 60, h: 80, lock: 1, n: () => _t("Rasathâne"), s: () => _t("Kilitli: yıldızlar"), s2: () => _t("Zayiçe ve ziç"), i: () => _t("Rasathâne: müneccimbaşının yıldız gözlemleri, takvim ve ziç tabloları. Cebehâne ve tersane hesapları buradan düzelir.") },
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
  const nShips = Math.min(9, Math.ceil((o.ships || 0) / 15)), FM = (o.pad && o.pad.fmix) || { kad: 1 };
  const kinds = []; for (const k of ["kal", "bas", "mav"]) for (let j = 0; j < Math.round((FM[k] || 0) * nShips + ((FM[k] || 0) > 0.01 ? 0.5 : 0)); j++) kinds.push(k);
  for (let i = 0; i < nShips; i++) {
    const x = 340 + i * 66 + Math.sin(t * 0.3 + i) * 10, y = 70 + (i % 2) * 26, d = i % 2 ? -1 : 1, k = kinds[i] || "kad";
    if (k === "kal") galleon(c, x, y, 34, o.col, t, d);
    else if (k === "bas") { galley(c, x, y, 40, o.col, t, d); c.fillStyle = `rgba(255,200,90,${0.7 + 0.3 * Math.sin(t * 3 + i)})`; c.beginPath(); c.arc(x - d * 28, y - 22, 2.6, 0, TAU); c.fill(); }
    else galley(c, x, y, k === "mav" ? 36 : 30, k === "mav" ? "#5a3a22" : o.col, t, d);
  }
  // yaz seferindeki donanma ufukta: küçük yelkenler açığa doğru
  if (o.pad && o.pad.cruise) for (let i = 0; i < 6; i++) { const x = SW - 150 + ((t * 6 + i * 37) % 260), y = 8 + (i % 3) * 9; galley(c, x, y, 12 + (i % 2) * 3, o.col, t, 1); }
  // martılar
  c.strokeStyle = "rgba(250,250,250,.85)"; c.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) { const x = ((t * (18 + i * 4) + i * 230) % (SW + 300)) - 150, y = 24 + i * 9 + Math.sin(t * 1.3 + i) * 6, f = Math.sin(t * 7 + i) * 3; c.beginPath(); c.moveTo(x - 7, y - f); c.quadraticCurveTo(x - 3, y - 4, x, y); c.quadraticCurveTo(x + 3, y - 4, x + 7, y - f); c.stroke(); }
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
  for (let i = 0; i < 4; i++) tree(c, 772 + i * 30, 286, 11, tr, bloom);

  // Tersane (Haliç tarafı)
  const PD = (o.pad && o.pad.done) || {}, PW = (o.pad && o.pad.work) || [], wk = id => PW.find(w => w.id === id);
  const bays = PD.kasimpasa ? 9 : 6;
  c.fillStyle = "#6a4a2c"; c.fillRect(40, 70, bays * 31 + 4, 46);
  for (let i = 0; i < bays; i++) { c.fillStyle = "#8a6a44"; c.beginPath(); c.moveTo(44 + i * 31, 70); c.lineTo(59 + i * 31, 52); c.lineTo(74 + i * 31, 70); c.fill(); c.fillStyle = "#2e3a44"; c.fillRect(50 + i * 31, 82, 18, 34); }
  // kızaktaki gemiler: kaburgalar yükselir
  ((o.pad && o.pad.yard) || []).slice(0, bays).forEach((y, i) => { const x = 59 + i * 31, k = Math.max(0.15, y.k); c.strokeStyle = "#d8b47a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, 114); c.lineTo(x, 114 - 26 * k); for (let r = 0; r < 5; r++) { const yy = 112 - r * 5 * k; c.moveTo(x - 7, yy); c.quadraticCurveTo(x, yy + 3, x + 7, yy); } c.stroke(); });
  if (wk("kasimpasa")) scaffold(c, 230, 56, 90, 60, wk("kasimpasa").prog, t);
  // Harem: kubbeler kümesi
  block(c, 120, 230, 190, 90, stone, roof);
  dome(c, 160, 230, 20, lead); dome(c, 215, 222, 26, lead); dome(c, 270, 232, 18, lead);
  tower(c, 300, 230, 10, 50, stone2, roof);
  if (PD.harem) { dome(c, 245, 214, 30, lead); c.fillStyle = "#c8a24a"; c.fillRect(214, 226, 62, 4); }
  else if (wk("harem")) scaffold(c, 212, 176, 70, 56, wk("harem").prog, t);
  // Darüşşifa: ikinci avlunun solunda
  if (PD.darussifa) { block(c, 130, 380, 150, 40, stone, roof); for (let i = 0; i < 5; i++) dome(c, 145 + i * 30, 380, 10, lead); c.fillStyle = "#3a6a4a"; c.fillRect(196, 404, 18, 16); }
  else if (wk("darussifa")) scaffold(c, 130, 350, 150, 72, wk("darussifa").prog, t);
  // Rasathane: sağ sırtta
  if (PD.rasathane) { c.fillStyle = stone; c.fillRect(890, 196, 46, 40); dome(c, 913, 196, 20, "#b9c3c9"); c.strokeStyle = "#5a4028"; c.lineWidth = 3; c.beginPath(); c.moveTo(913, 186); c.lineTo(938, 160); c.stroke(); c.fillStyle = "#c8a24a"; c.beginPath(); c.arc(939, 159, 3, 0, TAU); c.fill(); }
  else if (wk("rasathane")) scaffold(c, 884, 164, 60, 74, wk("rasathane").prog, t);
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
  if (PD.yeniodalar) { block(c, 868, 486, 66, 46, stone2, roof); c.fillStyle = "#8a1c14"; c.fillRect(898, 450, 2, 26); c.fillStyle = "#c0392b"; c.fillRect(900, 450, 14, 9); }
  else if (wk("yeniodalar")) scaffold(c, 866, 466, 68, 70, wk("yeniodalar").prog, t);
  if (PD.tophane) { c.fillStyle = "#8a5a44"; c.fillRect(372, 512, 62, 34); c.fillStyle = "#5a3a2c"; c.fillRect(420, 480, 10, 34); smoke(c, 425, 478, 5, t + 0.7, "rgba(70,60,55,A)"); c.fillStyle = `rgba(255,140,40,${0.5 + 0.3 * Math.sin(t * 5)})`; c.fillRect(388, 530, 14, 10); }
  else if (wk("tophane")) scaffold(c, 370, 486, 66, 60, wk("tophane").prog, t);
  if (PD.kirkcesme) { c.fillStyle = "#cdb994"; c.fillRect(600, 612, 340, 8); for (let i = 0; i < 14; i++) { c.fillRect(604 + i * 24, 620, 6, 22); c.beginPath(); c.arc(619 + i * 24, 622, 9, Math.PI, 0); c.lineTo(628 + i * 24, 620); c.fill(); } c.fillStyle = `rgba(110,170,210,${0.6 + 0.2 * Math.sin(t * 2)})`; c.fillRect(600, 610, 340, 3); }
  else if (wk("kirkcesme")) scaffold(c, 600, 606, 160, 36, wk("kirkcesme").prog, t);
  // Hassa Mimarları: atölye, taş yığını, Selimiye maketi
  c.fillStyle = "#b89a6a"; c.fillRect(102, 504, 76, 40); c.fillStyle = roof; c.beginPath(); c.moveTo(98, 504); c.lineTo(140, 488); c.lineTo(182, 504); c.fill();
  c.fillStyle = "#d8ccb0"; for (let i = 0; i < 6; i++) c.fillRect(104 + (i % 3) * 11, 548 - Math.floor(i / 3) * 7, 10, 6);
  if (PD.selimiye) { dome(c, 160, 492, 12, lead); for (const dx of [-16, -9, 9, 16]) { c.fillStyle = stone; c.fillRect(160 + dx - 1.5, 466, 3, 26); c.fillStyle = roof; c.beginPath(); c.moveTo(160 + dx - 2.5, 466); c.lineTo(160 + dx, 456); c.lineTo(160 + dx + 2.5, 466); c.fill(); } }
  // uzakta selâtin camileri: Yeni Cami ve altı minareli Atmeydanı camii
  const mosque = (x, y, r, mins) => { c.fillStyle = stone; c.fillRect(x - r * 1.6, y, r * 3.2, r * 0.9); dome(c, x, y, r, lead); for (const dx of [-r * 0.9, r * 0.9]) dome(c, x + dx, y + r * 0.15, r * 0.45, lead);
    for (const dx of mins) { c.fillStyle = stone; c.fillRect(x + dx - 1.5, y - r * 2.1, 3, r * 2.1 + r * 0.9); c.fillStyle = roof; c.beginPath(); c.moveTo(x + dx - 2.5, y - r * 2.1); c.lineTo(x + dx, y - r * 2.1 - 9); c.lineTo(x + dx + 2.5, y - r * 2.1); c.fill(); } };
  if (PD.selatin) mosque(1032, 560, 16, [-34, -27, -21, 21, 27, 34]); else if (wk("selatin")) scaffold(c, 1000, 536, 64, 46, wk("selatin").prog, t);
  if (PD.yenicami) mosque(1032, 440, 11, [-20, 20]); else if (wk("yenicami")) scaffold(c, 1010, 420, 44, 36, wk("yenicami").prog, t);
  if (PW.length) crane(c, 130, 548, 70, t, PW.some(w => w.stall));
  // Has Oda: Revan Köşkü gibi geniş saçaklı köşk
  c.fillStyle = stone; c.fillRect(784, 188, 82, 40); c.fillStyle = "#2a8a7a"; for (let i = 0; i < 5; i++) c.fillRect(790 + i * 16, 200, 8, 12);
  c.fillStyle = roof; c.beginPath(); c.moveTo(774, 192); c.lineTo(876, 192); c.lineTo(864, 180); c.lineTo(786, 180); c.closePath(); c.fill();
  dome(c, 825, 180, 18, lead); c.fillStyle = "#c8a24a"; c.fillRect(784, 226, 82, 3);
  // İmar Dairesi: iki katlı konak, önünde taş ve kereste
  block(c, 872, 336, 76, 50, stone2, roof); c.fillStyle = "#8a5a3a"; c.fillRect(868, 352, 84, 4);
  for (let i = 0; i < 4; i++) { c.fillStyle = "#5a4030"; c.fillRect(878 + i * 17, 342, 8, 9); c.fillRect(878 + i * 17, 362, 8, 12); }
  c.fillStyle = "#d8ccb0"; for (let i = 0; i < 4; i++) c.fillRect(874 + (i % 2) * 12, 392 + Math.floor(i / 2) * 6, 10, 5); c.fillStyle = "#9a7a4a"; c.fillRect(904, 394, 34, 4); c.fillRect(904, 400, 34, 4);
  // kilitli daireler: soluk silüet ve mühür
  const locked = (x, y, w2, h2, kind) => {
    c.save(); c.globalAlpha = 0.5;
    if (kind === "yali") { c.fillStyle = "#cdb994"; c.fillRect(x, y + h2 - 6, w2, 6); for (let i = 0; i < 4; i++) c.fillRect(x + 6 + i * (w2 - 12) / 3, y + h2, 3, 10); }
    if (kind === "rasat") { c.fillStyle = "#d8d0c0"; c.fillRect(x + w2 / 2 - 12, y - 14, 24, h2 + 8); } else
    block(c, x, y, w2, h2 - 6, "#d8d0c0", "#9aa2a8"); if (kind === "darphane") { c.fillStyle = "#7a6a5a"; c.fillRect(x + w2 - 14, y - 22, 8, 22); }
    c.restore();
    c.fillStyle = "rgba(40,20,10,.85)"; c.beginPath(); c.arc(x + w2 / 2, y + h2 / 2 - 2, 9, 0, TAU); c.fill();
    c.strokeStyle = "#e3c06a"; c.lineWidth = 1.6; c.beginPath(); c.arc(x + w2 / 2, y + h2 / 2 - 5, 3.2, Math.PI, 0); c.stroke(); c.fillStyle = "#e3c06a"; c.fillRect(x + w2 / 2 - 4, y + h2 / 2 - 5, 8, 6);
  };
  const DR = o.dr || {};
  const daire = (x, y, w2, h2, kind) => {
    const st = DR[kind];
    if (st == null) return locked(x, y, w2, h2, kind);
    if (st < 1) return scaffold(c, x, y - 6, w2, h2, st, t);
    if (kind === "darphane") {   // darphâne: ocak bacası, duman, avluda sikke kasaları
      block(c, x, y, w2, h2 - 6, stone2, roof); dome(c, x + 22, y, 10, lead); dome(c, x + 46, y, 10, lead);
      c.fillStyle = "#6a5040"; c.fillRect(x + w2 - 14, y - 24, 9, 24); smoke(c, x + w2 - 10, y - 26, 6, t, "rgba(90,80,70,A)");
      c.fillStyle = "#c8a24a"; for (let i = 0; i < 3; i++) c.fillRect(x + 8 + i * 12, y + h2 - 2, 9, 6);
    } else if (kind === "defter") {   // defterhâne: kâgir, demir kepenkli pencereler
      block(c, x, y, w2, h2 - 6, stone, roof); c.fillStyle = "#3a3a3a"; for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) c.fillRect(x + 9 + i * 18, y + 10 + j * 16, 8, 9);
      dome(c, x + w2 / 2, y, 11, lead);
    } else if (kind === "nakkas") {   // nakkaşhâne: uzun atölye, açık pencerelerde renkli sayfalar
      block(c, x, y, w2, h2 - 6, stone2, roof); dome(c, x + w2 / 2, y, 10, lead);
      const pg = ["#c0392b", "#2a6aa8", "#c8a24a", "#3a8a4a", "#8a3a8a"];
      for (let i = 0; i < 5; i++) { const px = x + 7 + i * (w2 - 14) / 5; c.fillStyle = "#f2e6c8"; c.fillRect(px, y + 10, 11, 14); c.fillStyle = pg[i]; c.fillRect(px + 2, y + 13, 7, 6 + Math.round(2 * Math.sin(t * 0.7 + i))); }
      c.fillStyle = "#8a5a3a"; c.fillRect(x + 6, y + h2 - 4, w2 - 12, 4);
    } else if (kind === "rasat") {   // rasathâne: kule, tepede halkalı küre, avluda duvar kadranı
      block(c, x, y + 14, w2, h2 - 20, stone2, roof);
      c.fillStyle = stone; c.fillRect(x + w2 / 2 - 11, y - 16, 22, h2 - 2); c.fillStyle = "#3a3040"; for (let j = 0; j < 3; j++) c.fillRect(x + w2 / 2 - 3, y - 8 + j * 14, 6, 8);
      dome(c, x + w2 / 2, y - 16, 11, lead);
      const ax = x + w2 / 2, ay = y - 38, r = 8, a = t * 0.5; c.strokeStyle = "#c8a24a"; c.lineWidth = 1.4;
      c.beginPath(); c.arc(ax, ay, r, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(ax, ay, r, r * Math.abs(Math.cos(a)), 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(ax, ay, r * Math.abs(Math.sin(a)) + 0.5, r, 0, 0, TAU); c.stroke();
      c.strokeStyle = "#8a6a3a"; c.lineWidth = 2; c.beginPath(); c.arc(x + 12, y + h2 - 4, 10, Math.PI, Math.PI * 1.5); c.stroke(); c.beginPath(); c.moveTo(x + 2, y + h2 - 4); c.lineTo(x + 12, y + h2 - 4); c.lineTo(x + 12, y + h2 - 14); c.stroke();
    } else {   // yalı köşkü: denize uzanan iskele, saltanat kayığı
      c.fillStyle = "#b8935a"; c.fillRect(x - 6, y + h2 - 6, w2 + 12, 6); for (let i = 0; i < 5; i++) c.fillRect(x - 2 + i * (w2 + 4) / 4, y + h2, 3, 10);
      block(c, x + 6, y, w2 - 12, h2 - 8, "#e8dcc0", roof); c.fillStyle = "#2a8a7a"; for (let i = 0; i < 4; i++) c.fillRect(x + 14 + i * 14, y + 10, 8, 10);
      const bx = x + w2 + 18 + Math.sin(t * 0.6) * 6; c.fillStyle = "#7a3a1a"; c.beginPath(); c.moveTo(bx - 22, y + h2 + 4); c.lineTo(bx + 22, y + h2 + 4); c.lineTo(bx + 16, y + h2 + 10); c.lineTo(bx - 16, y + h2 + 10); c.closePath(); c.fill();
      c.fillStyle = "#c8a24a"; c.fillRect(bx - 6, y + h2 - 4, 12, 8); c.fillStyle = "#c0392b"; c.fillRect(bx - 6, y + h2 - 6, 12, 3);
    }
  };
  daire(598, 492, 72, 46, "darphane"); daire(590, 330, 46, 64, "defter"); daire(870, 100, 76, 40, "yali"); daire(54, 170, 46, 40, "rasat"); daire(160, 372, 100, 46, "nakkas");
  // Bâb-ı Hümâyun
  c.fillStyle = wallD; c.fillRect(450, 590, 120, 46);
  c.fillStyle = stone; c.fillRect(456, 586, 108, 46);
  c.fillStyle = "#3a2a20"; c.beginPath(); c.moveTo(495, 632); c.lineTo(495, 606); c.arc(510, 606, 15, Math.PI, 0); c.lineTo(525, 632); c.fill();
  c.fillStyle = "#c8a24a"; c.fillRect(484, 590, 52, 6);

  // Alay meydanında asker: ordunun büyüklüğüyle
  const nMen = Math.max(0, Math.min(16, Math.round((o.men || 0) / 8000))), AM = (o.pad && o.pad.mix) || null;
  const walk = o.war ? 0.6 : 0.15;
  if (!AM) for (let i = 0; i < nMen; i++) { const row = i % 2, col = Math.floor(i / 2); const x = 380 + col * 18 + (row ? 300 : 0) - (row ? 0 : 20), y = 572 + row * 4; soldier(c, x, y, 18, o.col, o.cult, t, walk); }
  else {
    const cnt = k => Math.round((AM[k] || 0) * nMen + ((AM[k] || 0) > 0.02 ? 0.4 : 0));
    const ny = cnt("yen"), ns = Math.round(cnt("sip") * (o.pad.winter ? 0.4 : 1)), na = cnt("aza"), nt = Math.min(4, cnt("top") + ((AM.top || 0) > 0.03 ? 1 : 0));
    for (let i = 0; i < ny; i++) soldier(c, 360 + (i % 6) * 15, 576 + Math.floor(i / 6) * 4, 18, "#2f4f8a", "osm", t, walk);            // yeniçeri: mavi dolama, beyaz börk
    for (let i = 0; i < na; i++) soldier(c, 260 + (i % 5) * 15, 580 + Math.floor(i / 5) * 4, 16, "#8a6a3a", "reb", t, walk);             // azap
    for (let i = 0; i < ns; i++) rider(c, 690 + (i % 5) * 26 + Math.sin(t * 0.8 + i) * 3, 580 + Math.floor(i / 5) * 6, 16, o.col, t);   // tımarlı sipahi
    for (let i = 0; i < nt; i++) cannon(c, 580 + i * 26, 584, 14);                                                                         // topçu
  }
  if (o.war) {
    banner(c, 420, 560, 22, o.col, t, o.cult); banner(c, 610, 560, 22, o.col, t, o.cult);
    for (let i = 0; i < 4; i++) { const x = 120 + i * 30, y = 600; c.fillStyle = "#e9dfc6"; c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x, y - 18); c.lineTo(x + 12, y); c.fill(); c.strokeStyle = o.col; c.lineWidth = 2; c.stroke(); }
  }
  // Sefer-i Hümâyun: Bâbüsselâm önüne tuğlar dikilir
  if (o.pad && o.pad.sefer) for (let i = 0; i < 3; i++) tug(c, 462 + i * 48, 556, 50, t + i);
  // halk öfkeliyse Bâb-ı Hümâyun önünde dilekçeli kalabalık
  if (o.pad && o.pad.crowd) for (let i = 0; i < 14; i++) { const x = (i < 7 ? 372 + i * 11 : 586 + (i - 7) * 11) + Math.sin(t * 2 + i) * 1.5, y = 624 + (i % 2) * 5; soldier(c, x, y, 15, ["#7a6a4a", "#5a4a3a", "#8a5a3a", "#4a5a6a"][i % 4], "reb", t, 0.05); if (i % 3 === 0) { c.fillStyle = "#efe6d0"; c.fillRect(x + 3, y - 20 - Math.abs(Math.sin(t * 3 + i)) * 4, 5, 6); } }
  // veba: kapının üstünde kara bayrak
  if (o.pad && o.pad.veba) { const x = 510, y = 548, w = Math.sin(t * 2.4) * 3; c.strokeStyle = "#3a2a1a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 20); c.lineTo(x, y - 22); c.stroke(); c.fillStyle = "#121212"; c.beginPath(); c.moveTo(x, y - 22); c.quadraticCurveTo(x + 12, y - 20 + w, x + 24, y - 16 + w); c.lineTo(x, y - 8); c.fill(); }
  // nizam bozuksa şehirden duman yükselir
  if (o.nizam != null && o.nizam < 35) { smoke(c, 30, 560, 14, t, "rgba(70,60,55,A)"); smoke(c, 980, 520, 12, t + 1.3, "rgba(70,60,55,A)"); }
  // kış: kar
  if (winter) { c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 110; i++) { const x = (rnd(i) * (SW + 200) + Math.sin(t + i) * 12) - 100, y = ((rnd(i + 50) * 800 + t * (24 + rnd(i) * 20)) % 820) - 160; c.beginPath(); c.arc(x, y, 1.4 + rnd(i + 9) * 1.4, 0, TAU); c.fill(); } }
  if (autumn) { for (let i = 0; i < 18; i++) { const x = (rnd(i) * SW + t * 30 * (0.5 + rnd(i + 2))) % SW, y = ((rnd(i + 7) * SH + t * 22) % SH); c.fillStyle = i % 2 ? "#c9822e" : "#a8501e"; c.beginPath(); c.ellipse(x, y, 3, 1.6, t + i, 0, TAU); c.fill(); } }

  // daire tabelaları
  const fs = Math.max(12.5, 9.5 / V.s);
  for (const H of HALLS) {
    const hov = o.hover === H.id, B = o.badges && o.badges[H.id], LK = H.lock && !(o.dr && o.dr[H.id] === 1);
    if (hov) { c.fillStyle = "rgba(255,230,160,.22)"; c.strokeStyle = "rgba(255,220,140,.95)"; c.lineWidth = 2.5 / V.s; roundRect(c, H.x, H.y, H.w, H.h, 10); c.fill(); c.stroke(); }
    c.font = `600 ${fs}px Georgia, serif`;
    const label = H.n(), tw = c.measureText(label).width + 14, lx = H.x + H.w / 2 - tw / 2, ly = H.y + H.h - fs - 4;
    c.fillStyle = hov ? "rgba(120,30,20,.92)" : LK ? "rgba(40,30,26,.62)" : "rgba(26,6,10,.74)"; roundRect(c, lx, ly, tw, fs + 6, 6); c.fill();
    c.strokeStyle = "rgba(232,194,122,.6)"; c.lineWidth = 1 / V.s; c.stroke();
    c.fillStyle = LK ? "#b8ab94" : "#f3e3c0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(label, H.x + H.w / 2, ly + (fs + 6) / 2 + 0.5);
    if (hov && H.s) { const sub = LK || !H.s2 ? H.s() : H.s2(); c.font = `italic ${fs * 0.9}px Georgia, serif`; const sw2 = c.measureText(sub).width + 12; c.fillStyle = "rgba(26,6,10,.88)"; roundRect(c, H.x + H.w / 2 - sw2 / 2, ly + fs + 8, sw2, fs + 4, 6); c.fill(); c.fillStyle = "#e8c27a"; c.fillText(sub, H.x + H.w / 2, ly + fs + 8 + (fs + 4) / 2); }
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
// iskele: ahşap çatkı, yapı ilerledikçe yükselir
function scaffold(c, x, y, w, h, k, t) {
  const hh = h * (0.25 + 0.75 * k);
  c.fillStyle = "rgba(216,204,176,.9)"; c.fillRect(x + 4, y + h - hh, w - 8, hh);
  c.strokeStyle = "#8a6438"; c.lineWidth = 1.6; c.beginPath();
  for (let i = 0; i <= 4; i++) { const xx = x + i * w / 4; c.moveTo(xx, y + h); c.lineTo(xx, y + h - hh - 6); }
  for (let j = 0; j <= 3; j++) { const yy = y + h - j * hh / 3; c.moveTo(x - 2, yy); c.lineTo(x + w + 2, yy); }
  c.moveTo(x, y + h); c.lineTo(x + w / 2, y + h - hh); c.moveTo(x + w, y + h); c.lineTo(x + w / 2, y + h - hh);
  c.stroke();
  crane(c, x + w - 6, y + h, Math.max(40, hh + 22), t, false);
}
function crane(c, x, y, h, t, stall) {
  const a = stall ? 0 : Math.sin(t * 0.7) * 0.25;
  c.strokeStyle = "#6a4a2c"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
  c.save(); c.translate(x, y - h); c.rotate(a); c.beginPath(); c.moveTo(-14, 0); c.lineTo(32, 0); c.stroke();
  c.lineWidth = 1; c.beginPath(); c.moveTo(28, 0); const hy = 14 + Math.sin(t * 1.3) * 6; c.lineTo(28, hy); c.stroke(); c.fillStyle = "#d8ccb0"; c.fillRect(24, hy, 8, 6); c.restore();
}
function rider(c, x, y, s, col, t) {
  const b = Math.sin(t * 6 + x) * s * 0.03;
  c.fillStyle = "#6a4a30"; c.beginPath(); c.ellipse(x, y - s * 0.55 + b, s * 0.5, s * 0.2, 0, 0, TAU); c.fill();
  c.fillRect(x + s * 0.34, y - s * 0.85 + b, s * 0.14, s * 0.32); c.beginPath(); c.ellipse(x + s * 0.5, y - s * 0.86 + b, s * 0.16, s * 0.08, -0.4, 0, TAU); c.fill();
  c.strokeStyle = "#4a3220"; c.lineWidth = s * 0.07; c.beginPath(); for (const dx of [-0.32, -0.2, 0.2, 0.32]) { c.moveTo(x + dx * s, y - s * 0.45 + b); c.lineTo(x + dx * s + Math.sin(t * 8 + dx * 9) * s * 0.06, y); } c.stroke();
  c.fillStyle = col; c.fillRect(x - s * 0.1, y - s * 1.05 + b, s * 0.22, s * 0.36);
  c.fillStyle = "#e0b48a"; c.beginPath(); c.arc(x, y - s * 1.12 + b, s * 0.08, 0, TAU); c.fill();
  c.fillStyle = "#f2ece0"; c.beginPath(); c.ellipse(x, y - s * 1.2 + b, s * 0.1, s * 0.06, 0, 0, TAU); c.fill();
  c.strokeStyle = "#5a4028"; c.lineWidth = s * 0.04; c.beginPath(); c.moveTo(x + s * 0.12, y - s * 0.8 + b); c.lineTo(x + s * 0.5, y - s * 1.6 + b); c.stroke();
}
function cannon(c, x, y, s) {
  c.fillStyle = "#3a3a3e"; c.save(); c.translate(x, y - s * 0.45); c.rotate(-0.18); c.fillRect(-s * 0.2, -s * 0.12, s * 0.95, s * 0.24); c.restore();
  c.strokeStyle = "#5a4028"; c.lineWidth = s * 0.1; c.beginPath(); c.arc(x, y - s * 0.25, s * 0.25, 0, TAU); c.stroke();
}
// tuğ: direk, altın alem ve sallanan at kılı
function tug(c, x, y, h, t) {
  c.strokeStyle = "#5a3a22"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
  c.fillStyle = "#e0b64a"; c.beginPath(); c.arc(x, y - h - 3, 3.2, 0, TAU); c.fill();
  const sw = Math.sin(t * 2) * 3;
  for (let j = 0; j < 3; j++) { c.fillStyle = j === 1 ? "#7a1c14" : "#2a1a12"; c.beginPath(); c.moveTo(x - 4, y - h + 2 + j * 7); c.quadraticCurveTo(x + sw, y - h + 14 + j * 7, x - 5 + sw, y - h + 20 + j * 7); c.quadraticCurveTo(x + 5 + sw, y - h + 14 + j * 7, x + 4, y - h + 2 + j * 7); c.fill(); }
}
function galleon(c, x, y, s, col, t, dir) {
  c.save(); c.translate(x, y + Math.sin(t * 1.6 + x) * s * 0.03); c.scale(dir, 1);
  c.fillStyle = "#4a3020"; c.beginPath(); c.moveTo(-s * 0.7, -s * 0.12); c.lineTo(s * 0.7, -s * 0.12); c.lineTo(s * 0.55, s * 0.12); c.lineTo(-s * 0.6, s * 0.12); c.closePath(); c.fill();
  c.fillRect(-s * 0.7, -s * 0.32, s * 0.28, s * 0.2);
  c.strokeStyle = "#3a2614"; c.lineWidth = s * 0.04; c.beginPath(); for (const mx of [-0.3, 0.05, 0.4]) { c.moveTo(s * mx, -s * 0.12); c.lineTo(s * mx, -s * 1.05); } c.stroke();
  c.fillStyle = "#f1e6cc"; for (const mx of [-0.3, 0.05, 0.4]) { c.fillRect(s * mx - s * 0.16, -s * 0.95, s * 0.32, s * 0.28); c.fillRect(s * mx - s * 0.13, -s * 0.6, s * 0.26, s * 0.28); }
  c.fillStyle = col; c.beginPath(); c.moveTo(s * 0.05, -s * 1.05); c.lineTo(s * 0.25, -s * 1.0 + Math.sin(t * 5) * s * 0.03); c.lineTo(s * 0.05, -s * 0.95); c.fill();
  c.restore();
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export const playerLook = G => { const k = COUNTRIES[G.player] || {}; return { col: k.col || "#b3312c", cult: k.cult || "osm" }; };
