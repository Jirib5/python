// Padişahlık dönemi: dünya haritasının yerine büyük saray görünümü.
// Topkapı'nın üç avlusu yukarıdan görülür; her yapı bir dairedir ve dokununca ilgili divan açılır.
// Mevsim, savaş, hazine, nizam ve ay geçişi sahnede görünür.
import { _t } from "./i18n.js";
import { COUNTRIES } from "./world.js";
import { person } from "./life.js";
import { sarayZemin, kadirga2 } from "./sarayart.js";
import { house, mosque, tree, cypress } from "./zengin.js";
import { soldier, banner, galley } from "./worldmap.js";

const TAU = Math.PI * 2;
export const SW = 1000, SH = 640;

// Daireler: x, y, w, h (tasarım koordinatı), act: realmui eylemi
export const HALLS = [
  { id: "tersane", x: 40, y: 34, w: 190, h: 106, act: "fleet", n: () => _t("Tersâne-i Amire"), s: () => _t("Donanma") },
  { id: "arz", x: 455, y: 150, w: 120, h: 70, act: "rels", n: () => _t("Arz Odası"), s: () => _t("Dış ilişkiler") },
  { id: "enderun", x: 640, y: 140, w: 120, h: 78, act: "enderun", n: () => _t("Enderun Mektebi"), s: () => _t("İç oğlanları ve vakayiname") },
  { id: "harem", x: 110, y: 170, w: 210, h: 160, act: "harem", n: () => _t("Harem"), s: () => _t("Harem ve hanedan") },
  { id: "saadet", x: 470, y: 236, w: 92, h: 62, act: "elci", n: () => _t("Babüssaâde"), s: () => _t("Elçiler ve bayramlar") },
  { id: "adalet", x: 338, y: 150, w: 56, h: 176, act: "halk", n: () => _t("Adalet Kulesi"), s: () => _t("Halk ve adalet") },
  { id: "divan", x: 330, y: 330, w: 140, h: 76, act: "court", n: () => _t("Kubbealtı"), s: () => _t("Divan-ı Hümayun") },
  { id: "hazine", x: 478, y: 340, w: 92, h: 64, act: "finance", n: () => _t("Dış Hazine"), s: () => _t("Hazine ve vergiler") },
  { id: "matbah", x: 640, y: 250, w: 220, h: 120, act: "mevsim", n: () => _t("Matbah-ı Amire"), s: () => _t("Mevsim ve ambar") },
  { id: "selam", x: 455, y: 420, w: 110, h: 64, act: "myarmies", n: () => _t("Babüsselam"), s: () => _t("Ordularım") },
  { id: "cebehane", x: 190, y: 452, w: 170, h: 100, act: "tech", n: () => _t("Cebehane"), s: () => _t("Ordu ve donanma") },
  { id: "ocak", x: 680, y: 452, w: 170, h: 100, act: "ocak", n: () => _t("Yeniçeri Ocağı"), s: () => _t("Ocak ve ulema") },
  { id: "hassa", x: 92, y: 452, w: 96, h: 104, act: "hassa", n: () => _t("Hassa Mimarları"), s: () => _t("Büyük yapılar") },
  { id: "humayun", x: 450, y: 566, w: 120, h: 70, act: "ist", n: () => _t("Bâb-ı Hümayun"), s: () => _t("İstihbarat ve ticaret") },
  // 0.81: padişahın selamlığı ve şehremaneti; kilitli daireler ileride kurulacak
  { id: "hasoda", x: 768, y: 144, w: 112, h: 98, act: "hasoda", n: () => _t("Has Oda"), s: () => _t("Selamlık ve taht") },
  { id: "imar", x: 862, y: 300, w: 96, h: 122, act: "imar", n: () => _t("İmar Dairesi"), s: () => _t("Şehirler, arsalar, tarlalar") },
  { id: "darphane", x: 586, y: 452, w: 96, h: 100, lock: 1, n: () => _t("Darphane"), s: () => _t("Kilitli: sikke ve ayar"), s2: () => _t("Sikke, ayar, tağşiş"), i: () => _t("Darphane-i Amire: akçe ve sultani burada basılır. Sikkenin ayarı, tağşiş ve kalpazanlar bu dairenin işi olacak.") },
  { id: "defter", x: 584, y: 304, w: 58, h: 122, lock: 1, n: () => _t("Defterhane"), s: () => _t("Kilitli: tahrir defterleri"), s2: () => _t("Tahrir ve iltizam"), i: () => _t("Defterhane: tahrir defterleri, tımar beratları ve mülk kayıtları. Defterdar burada oturacak.") },
  { id: "yali", x: 858, y: 90, w: 100, h: 58, lock: 1, n: () => _t("Yalı Köşkü"), s: () => _t("Kilitli: Bostancı Ocağı"), s2: () => _t("Bostancılar ve Boğaz"), i: () => _t("Yalı Köşkü ve Bostancı Ocağı: padişahın kayığı, Boğaz'ın güvenliği ve saray bahçeleri.") },
  // 0.90: nakkaşhane, Harem'in güneyinde
  { id: "nakkas", x: 150, y: 345, w: 120, h: 84, lock: 1, n: () => _t("Nakkaşhane"), s: () => _t("Kilitli: minyatür"), s2: () => _t("Şehname ve portre"), i: () => _t("Nakkaşhane: saray ressamları ve şehnameciler. Seferler, düğünler ve padişahın portreleri minyatürlü kitaplara geçer.") },
  // 0.89: Takiyüddin'in rasathanesi, sur içinde batı köşesinde
  { id: "rasat", x: 46, y: 136, w: 60, h: 80, lock: 1, n: () => _t("Rasathane"), s: () => _t("Kilitli: yıldızlar"), s2: () => _t("Zayiçe ve ziç"), i: () => _t("Rasathane: müneccimbaşının yıldız gözlemleri, takvim ve ziç tabloları. Cebehane ve tersane hesapları buradan düzelir.") },
];

// Daire açıklamaları: haritada yazı yerine "?" simgesi; dokununca bu metin açılır
export const HALL_INFO = {
  tersane: () => _t("Tersâne-i Amire: Haliç kıyısındaki kızaklarda kadırgalar yapılır, onarılır, kışlatılır. Donanmanın sayısı, kaptanları ve seferleri buradan yönetilir."),
  arz: () => _t("Arz Odası: Babüssaâde'nin hemen ardındaki köşk. Vezirler ve elçiler padişaha burada arz olunur; dış ilişkiler buradan yürür."),
  enderun: () => _t("Enderun Mektebi: devşirme iç oğlanlarının okulu. Paşalar, kâtipler ve has odalılar burada yetişir; vakayiname de burada tutulur."),
  harem: () => _t("Harem: padişahın ailesinin yaşadığı, Darüssaade ağasının koruduğu kapalı daire. Valide sultan, haseki ve şehzadeler buradadır."),
  saadet: () => _t("Babüssaâde (Mutluluk Kapısı): İkinci avludan Enderun'a geçilen kapı. Bayramlarda taht bu kapının önüne kurulur, elçiler buradan geçer."),
  adalet: () => _t("Adalet Kulesi: Kubbealtı'nın üstünde yükselen kule; sarayın en yüksek yeri. Padişahın divanı kafesli pencereden dinlediği, adaletin her yerden görüldüğü simgedir."),
  divan: () => _t("Kubbealtı (Divan-ı Hümayun): vezirler haftada dört gün burada toplanır; davalar görülür, fermanlar yazılır."),
  hazine: () => _t("Dış Hazine: Kubbealtı'nın yanındaki sekiz kubbeli taş yapı. Vergiler, ulufe akçesi ve devletin geliri burada saklanır."),
  matbah: () => _t("Matbah-ı Amire: on kubbeli, bacalı saray mutfakları. Binlerce kişiye yemek pişer; ambarlar ve mevsim hazırlığı buradan yönetilir."),
  selam: () => _t("Babüsselam (Orta Kapı): iki sivri kuleli kapı. Padişahtan başka kimse buradan atla geçemez; ordunun durumu buradan izlenir."),
  cebehane: () => _t("Cebehane: eski Aya İrini kilisesi; silah ve cephane deposu. Ordu ve donanmanın teçhizatı burada geliştirilir."),
  ocak: () => _t("Yeniçeri Ocağı: kapıkulu askerlerinin kışlası ve kazanı. Ocağın gönlü, ulufesi ve ulemanın sözü buradan izlenir."),
  hassa: () => _t("Hassa Mimarları: Mimar Sinan'ın ocağı. Cami, köprü, su yolu gibi büyük yapılar burada çizilir ve yürütülür."),
  humayun: () => _t("Bâb-ı Hümayun (Saltanat Kapısı): saraya giriş kapısı. Haberciler, tüccarlar ve casusların haberi önce buraya gelir."),
  hasoda: () => _t("Has Oda: padişahın kendi dairesi; Hırka-i Saadet de buradadır. Selamlık işleri ve taht buradan yönetilir."),
  imar: () => _t("İmar Dairesi: şehirlerin, arsaların ve tarlaların düzeni. Yeni mahalleler ve kervansaraylar buradan planlanır."),
};
export const hallInfo = H => (HALL_INFO[H.id] || H.i || (() => ""))();
// "?" simgesinin yeri (tasarım koordinatı)
const qPos = H => [H.x + H.w - 9, H.y + 9];
export function helpAt(sx, sy) {
  const x = (sx - V.ox) / V.s, y = (sy - V.oy) / V.s, r = Math.max(11, 16 / V.s);
  for (const H of HALLS) { if (V.kilit && V.kilit.has(H.id)) continue; const [qx, qy] = qPos(H); if (Math.hypot(x - qx, y - qy) <= r) return H; }
  return null;
}
// Ekran ile tasarım koordinatı arası dönüşüm; üst çubuğun altına sığdırılır
let V = { s: 1, ox: 0, oy: 0 };
export const PAN = { k: 0.5 };
export function kaydir(dx) { if (!V || !V.genis) return false; PAN.k = Math.max(0, Math.min(1, PAN.k - dx / V.genis)); return true; }
// Yakınlaştırma: görünüm z kat büyür, x ve y ekran kayması. Sahne her zaman çerçeveyi doldurur.
const YAK = { z: 1, x: 0, y: 0, w: 1, h: 1, git: null, hiz: null, el: 0, son: 0 }, YAK_EN = 4;
const yakSinir = () => { YAK.z = Math.max(1, Math.min(YAK_EN, YAK.z)); YAK.x = Math.min(0, Math.max(YAK.w * (1 - YAK.z), YAK.x)); YAK.y = Math.min(0, Math.max(YAK.h * (1 - YAK.z), YAK.y)); };
export const yakOran = () => YAK.git ? YAK.git.z : YAK.z;
// (px, py) noktası parmağın altında kalır; yumusak: süzülerek gider
export function yakinlas(kat, px = YAK.w / 2, py = YAK.h / 2, yumusak = false) {
  const g = yumusak && YAK.git ? YAK.git : YAK, z = Math.max(1, Math.min(YAK_EN, g.z * kat)), k = z / g.z, H = { z, x: px - (px - g.x) * k, y: py - (py - g.y) * k };
  YAK.hiz = null; YAK.el = performance.now();
  if (yumusak) YAK.git = H; else { YAK.git = null; Object.assign(YAK, H); yakSinir(); }
}
export function yakKaydir(dx, dy) {
  YAK.git = null; YAK.hiz = null; YAK.el = performance.now();
  const x0 = YAK.x; YAK.x += dx; YAK.y += dy; yakSinir();
  const kalan = dx - (YAK.x - x0); if (kalan) kaydir(kalan / YAK.z);   // dik telefonda sahnenin kenarına gelince alttaki kaydırma sürer
}
export function yakSavur(vx, vy) { if (YAK.z > 1.01 && Math.hypot(vx, vy) > 80) YAK.hiz = [vx, vy]; }
export function yakDur() { YAK.git = null; YAK.hiz = null; }
// yakınken seçilen daire ortaya gelir
export function yakOdak(id) {
  if (YAK.z < 1.05) return; const M = hallCenter(id); if (!M) return;
  YAK.hiz = null; YAK.git = { z: YAK.z, x: YAK.x + YAK.w / 2 - M[0], y: YAK.y + YAK.h / 2 - M[1] };
}
function yakAdim() {
  const now = performance.now(), dt = Math.min(0.05, (now - YAK.son) / 1000); YAK.son = now;
  if (YAK.git) {
    const G = YAK.git, k = 1 - Math.exp(-dt * 11); YAK.z += (G.z - YAK.z) * k; YAK.x += (G.x - YAK.x) * k; YAK.y += (G.y - YAK.y) * k; YAK.el = now;
    if (Math.abs(G.z - YAK.z) < 0.004 && Math.abs(G.x - YAK.x) + Math.abs(G.y - YAK.y) < 1) { YAK.z = G.z; YAK.x = G.x; YAK.y = G.y; YAK.git = null; }
  } else if (YAK.hiz) {
    const v = YAK.hiz, f = Math.exp(-dt * 4.5); YAK.x += v[0] * dt; YAK.y += v[1] * dt; v[0] *= f; v[1] *= f; YAK.el = now; if (Math.hypot(v[0], v[1]) < 12) YAK.hiz = null;
  }
  yakSinir();
}
export function layout(w, h, top, left = 0) {
  YAK.w = w; YAK.h = h; yakAdim(); yerles(w, h, top, left);
  V.s0 = V.s; V.alt = (h - V.oy) / V.s; V.s *= YAK.z; V.ox = V.ox * YAK.z + YAK.x; V.oy = V.oy * YAK.z + YAK.y;
  return V;
}
function yerles(w, h, top, left) {
  const avail = Math.max(120, h - top - 6), aw = Math.max(200, w - left);
  // telefonda boy kısadır: üstteki açık denizin bir kısmı kırpılır, saray büyür
  const crop = avail < 420 ? 30 : 0, s = Math.min(aw / SW, avail / (SH - crop));
  // dik telefon: saray boya göre büyür, sağa sola parmakla kaydırılır
  if (h > w * 1.2) { const S2 = Math.min(aw * 2.3 / SW, avail * 0.66 / SH); if (S2 > s) { V = { s: S2, ox: left + (aw - SW * S2) * PAN.k, oy: top + 40, genis: SW * S2 - aw }; return V; } }
  V = { s, ox: left + (aw - SW * s) / 2, oy: top + Math.min(h > w * 1.2 ? 70 : 1e4, (avail - (SH - crop) * s) / 2) - crop * s };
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
function osmFlag(c, x, y, s, t, pole = true) {
  if (pole) { c.strokeStyle = "#5a3a22"; c.lineWidth = Math.max(1, s * 0.08); c.beginPath(); c.moveTo(x, y + s * 1.4); c.lineTo(x, y); c.stroke(); c.fillStyle = "#d8b45a"; c.beginPath(); c.arc(x, y - s * 0.05, s * 0.09, 0, TAU); c.fill(); }
  const W = s * 1.5, H = s, n = 10, wv = i => Math.sin(t * 4 - i * 0.6) * s * 0.07 * (i / n);
  c.fillStyle = "#c0262e"; c.beginPath(); c.moveTo(x, y);
  for (let i = 0; i <= n; i++) c.lineTo(x + W * i / n, y + wv(i));
  for (let i = n; i >= 0; i--) c.lineTo(x + W * i / n, y + H + wv(i));
  c.closePath(); c.fill();
  const cx = x + W * 0.42, cy = y + H * 0.5 + wv(4), r = H * 0.28;
  c.fillStyle = "#fff"; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
  c.fillStyle = "#c0262e"; c.beginPath(); c.arc(cx + r * 0.3, cy, r * 0.82, 0, TAU); c.fill();
  c.fillStyle = "#fff"; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.16 : r * 0.38; c.lineTo(cx + r * 0.95 + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  c.closePath(); c.fill();
}
// Osmanlı kadırgası: alçak uzun gövde, iki kıvrık uç, kürekler gövdenin içinden (kürek deliklerinden) suya iner,
// iki direkte latin yelken, kıçta köşk ve sancak
function smoke(c, x, y, s, t, col) {
  for (let i = 0; i < 6; i++) { const u = ((t * 0.25 + i / 6) % 1); c.fillStyle = col.replace("A", (0.5 * (1 - u)).toFixed(2)); c.beginPath(); c.arc(x + Math.sin(t + i) * s * 0.4 + u * s * 0.8, y - u * s * 4, s * (0.4 + u * 0.9), 0, TAU); c.fill(); }
}

// ------------------------------------------------------------ sahne
// o: { t, k (ay geçişi 0..1 veya null), hover, badges:{id:{t,c}}, season:"kis|bahar|yaz|guz", war, men, ships, gold, net, nizam, col, cult, cap }
// Dik tutulan telefonda sarayın altı boş kalmasın: sur dışındaki İstanbul mahallesi, sokaklar, mescit ve bostanlar
let MH = { key: "", cv: null, y1: 0 };
function mahalle(c, alt, S) {
  const y0 = 660, y1 = Math.min(3000, Math.ceil(alt / 200) * 200 + 60), X0 = -40, W = 1100, key = S + y1;
  if (MH.key !== key) {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = y1 - y0; const g = cv.getContext("2d"), kar = S === "kis"; g.translate(-X0, -y0);
    g.fillStyle = kar ? "#e6ece8" : S === "guz" ? "#a89a5c" : "#8fa85e"; g.fillRect(X0, y0, W, y1 - y0);
    for (let y = 806, r = 0; y < y1 + 150; y += 158, r++) {
      g.fillStyle = kar ? "#d6d2c4" : "#d8c8a0"; g.fillRect(X0, y + 4, W, 24); g.strokeStyle = "rgba(120,100,60,.25)"; g.lineWidth = 1; for (let x = X0; x < X0 + W; x += 34) { g.beginPath(); g.moveTo(x + (r % 2) * 17, y + 4); g.lineTo(x + (r % 2) * 17, y + 28); g.stroke(); }
      for (let i = 0; i < 9; i++) { const q = Math.abs(Math.sin(i * 12.9 + r * 78.2) * 43758.5) % 1, x = X0 + 14 + i * 122 + q * 14; if (r % 3 === 1 && i === 4) { mosque(g, x + 50, y, 92, 0); continue; } if (q < 0.16) { tree(g, x + 40, y, 26, 0); cypress(g, x + 78, y, 84, 0); continue; } house(g, x, y, 92 + q * 18, 78 + q * 22, ["#a8452f", "#b5523a", "#8e3a28"][(i + r) % 3], q > 0.7); }
    }
    if (kar) { g.fillStyle = "rgba(255,255,255,.28)"; g.fillRect(X0, y0, W, y1 - y0); }
    MH = { key, cv, y1 };
  }
  c.drawImage(MH.cv, X0, y0);
}
export function drawPalace(ctx, w, h, top, o) {
  layout(w, h, top, o.left || 0);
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
    const x = 330 + i * 72 + Math.sin(t * 0.3 + i) * 10, y = 66 + (i % 2) * 30, d = i % 2 ? -1 : 1, k = kinds[i] || "kad";
    if (k === "kal") galleon(c, x, y, 34, o.col, t, d);
    else kadirga2(c, x, y, k === "bas" ? 62 : k === "mav" ? 56 : 50, t + i, d, { n: k === "bas" ? 18 : 14, hull: k === "mav" ? "#5a3a22" : undefined });
  }
  // yaz seferindeki donanma ufukta: küçük yelkenler açığa doğru
  if (o.pad && o.pad.cruise) for (let i = 0; i < 6; i++) { const x = SW - 150 + ((t * 6 + i * 37) % 260), y = 8 + (i % 3) * 9; kadirga2(c, x, y + 6, 24 + (i % 2) * 5, t + i, 1, { n: 9 }); }
  // martılar
  c.strokeStyle = "rgba(250,250,250,.85)"; c.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) { const x = ((t * (18 + i * 4) + i * 230) % (SW + 300)) - 150, y = 24 + i * 9 + Math.sin(t * 1.3 + i) * 6, f = Math.sin(t * 7 + i) * 3; c.beginPath(); c.moveTo(x - 7, y - f); c.quadraticCurveTo(x - 3, y - 4, x, y); c.quadraticCurveTo(x + 3, y - 4, x + 7, y - f); c.stroke(); }
  // Sarayburnu, surlar, avlular ve bütün yapılar: sarayart.js (durağan katman)
  const PD = (o.pad && o.pad.done) || {}, PW = (o.pad && o.pad.work) || [], DR = o.dr || {};
  const kilit = new Set(HALLS.filter(H => (H.lock && DR[H.id] !== 1) || (o.kilit && o.kilit.has(H.id))).map(H => H.id));
  const alt = V.alt; if (alt > 690) mahalle(c, alt, S);
  V.kilit = kilit;
  sarayZemin(c, V.s0, { S, PD, PW, dr: DR, kilit, yakin: YAK.z > 1.15, bekle: performance.now() - YAK.el < 160 });
  osmFlag(c, 750, 82, 8, t + 0.5); osmFlag(c, 958, 96, 8, t + 1.2); osmFlag(c, 24, 46, 10, t); osmFlag(c, 456, 548, 11, t); osmFlag(c, 556, 548, 11, t + 1); osmFlag(c, 764, 452, 9, t + 0.4);
  // rıhtımda kızaktaki gemiler: kaburgalar yükselir
  const bays = PD.kasimpasa ? 9 : 6;
  ((o.pad && o.pad.yard) || []).slice(0, bays).forEach((y, i) => { const x = 50 + i * 33, k = Math.max(0.2, y.k); c.strokeStyle = "#e0b878"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, 90); c.lineTo(x, 90 - 34 * k); for (let r = 0; r < 6; r++) { const yy = 88 - r * 5.6 * k; c.moveTo(x - 8, yy - 3); c.quadraticCurveTo(x, yy + 4, x + 8, yy - 3); } c.stroke(); });
  smoke(c, 721, 268, 6, t, winter ? "rgba(240,240,240,A)" : "rgba(220,220,220,A)"); smoke(c, 801, 268, 6, t + 2, "rgba(220,220,220,A)");
  if (DR.darphane === 1) smoke(c, 658, 462, 6, t, "rgba(90,80,70,A)"); if (PD.tophane) smoke(c, 425, 482, 5, t + 0.7, "rgba(70,60,55,A)");
  if ((o.gold || 0) > 400) { const g = c.createRadialGradient(525, 384, 4, 525, 384, 46); g.addColorStop(0, `rgba(255,214,90,${0.34 + 0.12 * Math.sin(t * 2)})`); g.addColorStop(1, "rgba(255,214,90,0)"); c.fillStyle = g; c.fillRect(478, 338, 94, 92); }
  if (DR.rasat === 1) { const ax = 78, ay = 138, r = 9, a = t * 0.5; c.strokeStyle = "#d8ab3c"; c.lineWidth = 1.5; c.beginPath(); c.arc(ax, ay, r, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(ax, ay, r, r * Math.abs(Math.cos(a)), 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(ax, ay, r * Math.abs(Math.sin(a)) + 0.5, r, 0, 0, TAU); c.stroke(); }
  if (DR.yali === 1) { const bx = 846 + Math.sin(t * 0.6) * 6, by = 128; c.fillStyle = "#f4ead2"; c.beginPath(); c.moveTo(bx - 26, by - 3); c.quadraticCurveTo(bx, by + 8, bx + 28, by - 4); c.lineTo(bx + 22, by + 4); c.lineTo(bx - 20, by + 4); c.closePath(); c.fill(); c.fillStyle = "#b0222e"; c.fillRect(bx - 18, by - 14, 14, 3); c.strokeStyle = "#d8ab3c"; c.strokeRect(bx - 17, by - 11, 12, 11); }
  if (PW.length) crane(c, 90, 540, 62, t, PW.some(w => w.stall));
  // avlularda gündelik hayat: baltacılar, iç oğlanları, vezirler, kapıcılar
  { const wk2 = (i, x0, x1, y, sp, k) => { const q = (t * sp + i * 0.37) % 2, f = q < 1 ? q : 2 - q; person(c, x0 + (x1 - x0) * f, y, 24, { t: t + i, act: "walk", dir: q < 1 ? 1 : -1, seed: i, ...k }); };
    wk2(1, 340, 500, 424, 0.03, { robe: "#7a1f2b", hat: "kavuk", rank: "vezir", beard: "#8a8078", beardLen: 1 }); wk2(2, 540, 700, 424, 0.04, { robe: "#efe6d2", hat: "sarik", rank: "alim", beard: "#e8e4dc", beardLen: 1.2 }); wk2(3, 580, 740, 276, 0.05, { robe: "#2f5a8a", hat: "takke", hatColor: "#b0222e", beard: null }); wk2(4, 660, 850, 390, 0.05, { robe: "#8a6a3a", hat: "takke", act: "carry", beard: "#3a2414", item: "#d9c290" }); wk2(5, 120, 300, 574, 0.03, { robe: "#5a4a2a", hat: "sarik", beard: "#4a3018" }); wk2(6, 340, 440, 268, 0.04, { robe: "#2a2a32", hat: "sarik", skin: "#5a3a28", beard: null });
    for (const [x, y, d] of [[486, 300, 1], [546, 300, -1], [488, 488, 1], [532, 488, -1], [482, 640, 1], [538, 640, -1]]) person(c, x, y, 25, { t, act: "stand", dir: d, robe: "#8a1f2b", hat: "bork", sash: "#d8ab3c", teber: true, seed: x, beard: "#2a1a10" }); }

  // Alay meydanında asker: ordunun büyüklüğüyle
  const nMen = Math.max(0, Math.min(16, Math.round((o.men || 0) / 8000))), AM = (o.pad && o.pad.mix) || null;
  const walk = o.war ? 0.6 : 0.15;
  // askerler alay yolunun iki yanında düzgün saflarla durur (Cebehane'nin önünü kapatmaz)
  if (!AM) for (let i = 0; i < nMen; i++) { const sideR = i % 2, k = Math.floor(i / 2); const x = (sideR ? 566 : 384) + (k % 5) * 13, y = 566 + Math.floor(k / 5) * 9; soldier(c, x, y, 15, o.col, o.cult, t, walk); }
  else {
    const cnt = k => Math.round((AM[k] || 0) * nMen + ((AM[k] || 0) > 0.02 ? 0.4 : 0));
    const ny = cnt("yen"), ns = Math.round(cnt("sip") * (o.pad.winter ? 0.4 : 1)), na = cnt("aza"), nt = Math.min(4, cnt("top") + ((AM.top || 0) > 0.03 ? 1 : 0));
    for (let i = 0; i < ny; i++) person(c, 556 + (i % 6) * 13, 580 + Math.floor(i / 6) * 9, 24, { t: t + i, act: "stand", dir: -1, robe: "#2f4f8a", hat: "bork", sash: "#d8ab3c", seed: i, beard: ["#2a1a10", "#5a3a20", "#1a100a"][i % 3], beardLen: 0.2 + (i % 4) * 0.15 });            // yeniçeri: alay yolunun sağında saf
    for (let i = 0; i < na; i++) soldier(c, 384 + (i % 4) * 13, 564 + Math.floor(i / 4) * 9, 14, "#8a6a3a", "reb", t, walk);             // azap: solda
    for (let i = 0; i < ns; i++) rider(c, 700 + (i % 4) * 28 + Math.sin(t * 0.8 + i) * 3, 576 + Math.floor(i / 4) * 10, 15, o.col, t);   // tımarlı sipahi: Ocak'ın önünde
    for (let i = 0; i < nt; i++) cannon(c, 392 + i * 20, 596, 12);                                                                         // topçu
  }
  if (o.war) {
    banner(c, 420, 560, 22, o.col, t, o.cult); banner(c, 610, 560, 22, o.col, t, o.cult);
    for (let i = 0; i < 4; i++) { const x = 120 + i * 30, y = 600; c.fillStyle = "#e9dfc6"; c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x, y - 18); c.lineTo(x + 12, y); c.fill(); c.strokeStyle = o.col; c.lineWidth = 2; c.stroke(); }
  }
  // Sefer-i Hümayun: Babüsselam önüne tuğlar dikilir
  if (o.pad && o.pad.sefer) for (let i = 0; i < 3; i++) tug(c, 462 + i * 48, 556, 50, t + i);
  // halk öfkeliyse Bâb-ı Hümayun önünde dilekçeli kalabalık
  if (o.pad && o.pad.crowd) for (let i = 0; i < 14; i++) { const x = (i < 7 ? 372 + i * 11 : 586 + (i - 7) * 11) + Math.sin(t * 2 + i) * 1.5, y = 624 + (i % 2) * 5; soldier(c, x, y, 15, ["#7a6a4a", "#5a4a3a", "#8a5a3a", "#4a5a6a"][i % 4], "reb", t, 0.05); if (i % 3 === 0) { c.fillStyle = "#efe6d0"; c.fillRect(x + 3, y - 20 - Math.abs(Math.sin(t * 3 + i)) * 4, 5, 6); } }
  // veba: kapının üstünde kara bayrak
  if (o.pad && o.pad.veba) { const x = 510, y = 548, w = Math.sin(t * 2.4) * 3; c.strokeStyle = "#3a2a1a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 20); c.lineTo(x, y - 22); c.stroke(); c.fillStyle = "#121212"; c.beginPath(); c.moveTo(x, y - 22); c.quadraticCurveTo(x + 12, y - 20 + w, x + 24, y - 16 + w); c.lineTo(x, y - 8); c.fill(); }
  // nizam bozuksa şehirden duman yükselir
  if (o.nizam != null && o.nizam < 35) { smoke(c, 30, 560, 14, t, "rgba(70,60,55,A)"); smoke(c, 980, 520, 12, t + 1.3, "rgba(70,60,55,A)"); }
  // kış: kar
  if (winter) { c.fillStyle = "rgba(255,255,255,.85)"; for (let i = 0; i < 110; i++) { const x = (rnd(i) * (SW + 200) + Math.sin(t + i) * 12) - 100, y = ((rnd(i + 50) * 800 + t * (24 + rnd(i) * 20)) % 820) - 160; c.beginPath(); c.arc(x, y, 1.4 + rnd(i + 9) * 1.4, 0, TAU); c.fill(); } }
  if (autumn) { for (let i = 0; i < 18; i++) { const x = (rnd(i) * SW + t * 30 * (0.5 + rnd(i + 2))) % SW, y = ((rnd(i + 7) * SH + t * 22) % SH); c.fillStyle = i % 2 ? "#c9822e" : "#a8501e"; c.beginPath(); c.ellipse(x, y, 3, 1.6, t + i, 0, TAU); c.fill(); } }

  // daire tabelaları
  const fs = Math.max(12.5, 9.5 / V.s), adY = {}, dolu = [];
  // etiketler birbirine binmesin: önce adlar, sonra uyarılar yer tutar; dolu yere gelen yukarı ya da aşağı kayar
  const yerBul = (x, y, w, h, K = [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3]) => { for (const k of K) { const y1 = y + k * h; if (!dolu.some(d => x < d[0] + d[2] && d[0] < x + w && y1 < d[1] + d[3] && d[1] < y1 + h)) { dolu.push([x, y1, w, h]); return k * h; } } return null; };
  const f3 = Math.max(10, 8.5 / V.s);
  if (o.adlar) { c.font = `600 ${f3}px Spectral, Georgia, serif`; for (const H of HALLS) if (!kilit.has(H.id) || o.sec === H.id) { const w = c.measureText(H.n()).width + 10; adY[H.id] = yerBul(H.x + H.w / 2 - w / 2, H.y + H.h - f3 * 1.05, w, f3 * 1.5); } }
  // "+ Kur" ve kilit hapları da yer tutar; uyarı levhası kendi dairesinin adının hemen üstüne oturur (1.62)
  const f2 = Math.max(10.5, 9 / V.s), kilitYz = H => o.kilit && o.kilit.has(H.id) && o.ay ? _t`${o.ay(H.id)} ay` : o.adlar ? "" : _t("Kur");
  c.font = `700 ${f2}px Spectral, Georgia, serif`; for (const H of HALLS) if (kilit.has(H.id)) { const w = f2 * 2.24 + c.measureText(kilitYz(H)).width; dolu.push([H.x + H.w / 2 - w / 2, H.y + H.h * 0.62 - f2 * 0.78, w, f2 * 1.56]); }
  const uf = Math.max(11, 9.5 / V.s), uh = uf * 1.55, uyari = [];
  if (o.badges) { c.font = `700 ${uf}px Spectral, Georgia, serif`; for (const H of HALLS) { const B = o.badges[H.id]; if (!B) continue;
    const w = uf * 1.75 + (B.l ? c.measureText(B.l).width + uf * 0.35 : 0), x = H.x + H.w / 2, adVar = o.adlar && (!kilit.has(H.id) || o.sec === H.id), y = kilit.has(H.id) && !adVar ? H.y + H.h * 0.62 - f2 * 0.78 - uh : adVar ? H.y + H.h - f3 * 1.05 + (adY[H.id] || 0) - uh : qPos(H)[1] - Math.max(7, 10 / V.s) - uh, k = yerBul(x - w / 2, y - 1, w, uh, [0, -0.5, -1, -1.5]);
    uyari.push([B, x, y - 1 + (k || 0) + uh / 2, k == null ? uf * 1.55 : w, k == null ? "" : B.l]); } }
  for (const H of HALLS) {
    const hov = o.hover === H.id, LK = kilit.has(H.id);
    if (hov) { c.fillStyle = "rgba(255,230,160,.22)"; c.strokeStyle = "rgba(255,220,140,.95)"; c.lineWidth = 2.5 / V.s; roundRect(c, H.x, H.y, H.w, H.h, 10); c.fill(); c.stroke(); }
    // yazı tabelası yerine "?" simgesi; adı yalnızca üstüne gelince (ya da dokununca) görünür
    const [qx, qy] = qPos(H), qr = Math.max(7, 10 / V.s), pulse = 1 + 0.06 * Math.sin(t * 2.4 + H.x);
    if (o.sec === H.id) { c.strokeStyle = "#ffe39a"; c.lineWidth = 3 / V.s; c.setLineDash([9, 6]); roundRect(c, H.x, H.y, H.w, H.h, 10); c.stroke(); c.setLineDash([]); }
    if (!LK && !o.adlar) {
    c.fillStyle = LK ? "rgba(40,30,26,.75)" : "rgba(26,6,10,.82)"; c.beginPath(); c.arc(qx, qy, qr * pulse, 0, TAU); c.fill();
    c.strokeStyle = LK ? "#9a8a74" : "#e8c27a"; c.lineWidth = 1.4 / V.s; c.stroke();
    c.fillStyle = LK ? "#b8ab94" : "#f3e3c0"; c.font = `700 ${qr * 1.25}px Spectral, Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", qx, qy + 0.5);
    }
    if (LK) {   // kilit etiketi: ne kadar beklediği ya da kurulabileceği yazar
      const vakit = o.kilit && o.kilit.has(H.id) && o.ay, yz = kilitYz(H);
      c.font = `700 ${f2}px Spectral, Georgia, serif`; c.textBaseline = "middle";
      const r = f2 * 0.78, w0 = r * 2.1 + c.measureText(yz).width + f2 * 0.6, kx = H.x + H.w / 2 - w0 / 2, ky = H.y + H.h * 0.62, col = vakit ? "#cdbb98" : "#f0cc74";
      c.fillStyle = "rgba(34,16,10,.88)"; roundRect(c, kx, ky - r, w0, r * 2, r); c.fill(); c.strokeStyle = col; c.lineWidth = 1.2 / V.s; c.stroke();
      const lx0 = kx + r * 1.15; c.lineWidth = 1.3;
      if (vakit) { c.beginPath(); c.arc(lx0, ky - r * 0.2, r * 0.3, Math.PI, 0); c.stroke(); c.fillStyle = col; c.fillRect(lx0 - r * 0.42, ky - r * 0.18, r * 0.84, r * 0.62); }
      else { c.fillStyle = col; c.fillRect(lx0 - r * 0.1, ky - r * 0.5, r * 0.2, r); c.fillRect(lx0 - r * 0.5, ky - r * 0.1, r, r * 0.2); }
      c.textAlign = "left"; c.fillText(yz, kx + r * 2, ky + 0.5); c.textAlign = "center";
    }
    if (o.adlar && !hov && (!LK || o.sec === H.id)) {   // "Adlar" açıkken her dairenin adı altında yazar
      const ad = H.n(); c.font = `600 ${f3}px Spectral, Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle";
      const w3 = c.measureText(ad).width + 10, y3 = H.y + H.h - f3 * 0.3 + (adY[H.id] || 0);
      c.fillStyle = "rgba(26,6,10,.8)"; roundRect(c, H.x + H.w / 2 - w3 / 2, y3 - f3 * 0.75, w3, f3 * 1.5, 5); c.fill(); c.fillStyle = LK ? "#cdbb98" : "#f3e3c0"; c.fillText(ad, H.x + H.w / 2, y3 + 0.5);
    }
    if (hov) {
      c.font = `600 ${fs}px Spectral, Georgia, serif`;
      const label = H.n(), lw = c.measureText(label).width + 14, bx0 = H.x + H.w / 2 - lw / 2, by0 = H.y + H.h - fs - 4;
      c.fillStyle = "rgba(120,30,20,.92)"; roundRect(c, bx0, by0, lw, fs + 6, 6); c.fill(); c.strokeStyle = "rgba(232,194,122,.6)"; c.lineWidth = 1 / V.s; c.stroke();
      c.fillStyle = "#f3e3c0"; c.fillText(label, H.x + H.w / 2, by0 + (fs + 6) / 2 + 0.5);
      if (H.s) { const sub = LK || !H.s2 ? H.s() : H.s2(); c.font = `italic ${fs * 0.9}px Spectral, Georgia, serif`; const sw2 = c.measureText(sub).width + 12; c.fillStyle = "rgba(26,6,10,.88)"; roundRect(c, H.x + H.w / 2 - sw2 / 2, by0 + fs + 8, sw2, fs + 4, 6); c.fill(); c.fillStyle = "#e8c27a"; c.fillText(sub, H.x + H.w / 2, by0 + fs + 8 + (fs + 4) / 2); }
    }
  }
  // uyarılar en son çizilir: hiçbir adın, hapın ya da binanın arkasında kalmaz
  for (const [B, x, y, w, l] of uyari) {
    const x0 = x - w / 2, r = uh / 2; c.fillStyle = "rgba(26,6,10,.93)"; roundRect(c, x0, y - r, w, uh, r); c.fill(); c.strokeStyle = B.c || "#e0a040"; c.lineWidth = 1.4 / V.s; c.stroke();
    c.fillStyle = B.c || "#c0392b"; c.beginPath(); c.arc(x0 + r, y, r * 0.72 * (1 + 0.06 * Math.sin(t * 4)), 0, TAU); c.fill(); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.font = `700 ${uf * 0.95}px Spectral, Georgia, serif`; c.fillText(B.t, x0 + r, y + 0.5);
    if (l) { c.font = `700 ${uf}px Spectral, Georgia, serif`; c.fillStyle = "#ffe9bc"; c.textAlign = "left"; c.fillText(l, x0 + uf * 1.65, y + 0.5); c.textAlign = "center"; }
  }
  c.restore();

  mevsimSav(ctx, w, h, t, S, o.savrul || 0);
  // ay geçişi: ay göğü boydan boya geçer, pencerelerde kandil yanar, hareket eden birlikler kapıdan çıkar, sonra şafak
  if (o.k != null) {
    const k = Math.min(1, o.k), a = Math.sin(Math.PI * k), saf = Math.max(0, (k - 0.62) / 0.38);
    ctx.fillStyle = `rgba(14,18,44,${0.62 * a})`; ctx.fillRect(0, 0, w, h);
    if (saf > 0) { const g = ctx.createLinearGradient(0, 0, 0, h * 0.6); g.addColorStop(0, `rgba(255,170,90,${0.3 * Math.sin(Math.PI * saf)})`); g.addColorStop(1, "rgba(255,170,90,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h * 0.6); }
    // yıldızlar ve hilal
    for (let i = 0; i < 26; i++) { ctx.fillStyle = `rgba(255,250,225,${a * (0.35 + 0.5 * Math.abs(Math.sin(t * 3 + i)))})`; ctx.fillRect(rnd(i + 7) * w, rnd(i + 90) * Math.max(24, V.oy + 40 * V.s), 1.6, 1.6); }
    const mx = w * (0.08 + 0.84 * k), my = Math.max(20, V.oy + 10 * V.s) + 30 - Math.sin(Math.PI * k) * 26, mr = Math.max(9, 15 * V.s);
    ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.4); ctx.shadowColor = "#ffe9a8"; ctx.shadowBlur = mr; ctx.fillStyle = "#fff2c4"; ctx.beginPath(); ctx.arc(mx, my, mr, 0.6, TAU - 0.6); ctx.arc(mx + mr * 0.42, my, mr * 0.78, TAU - 0.78, 0.78, true); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(V.ox, V.oy); ctx.scale(V.s, V.s);
    for (let i = 0; i < 46; i++) { const yan = Math.max(0, Math.min(1, a * 2.4 - rnd(i + 60) * 1.2)); ctx.fillStyle = `rgba(255,200,90,${0.85 * yan})`; ctx.fillRect(120 + rnd(i) * 760, 180 + rnd(i + 30) * 380, 3, 4); }
    const y = o.yuru || {};
    if (y.ordu) for (let i = 0; i < 9; i++) { const u = k * 1.5 - 0.1 - i * 0.055; if (u <= 0 || u >= 1) continue; const yy = 480 + u * 190; ctx.globalAlpha = Math.min(1, u * 8, (1 - u) * 6); if (i === 0) osmFlag(ctx, 510, yy - 52, 14, t); rider(ctx, 503 + (i % 2) * 15, yy, 26, i % 3 ? "#b0222e" : "#2f5a8a", t + i); ctx.fillStyle = `rgba(225,205,165,${0.35 * (1 - u)})`; ctx.beginPath(); ctx.arc(510 + Math.sin(i * 3 + t * 4) * 12, yy + 3, 7 + u * 6, 0, TAU); ctx.fill(); }
    if (y.donanma) for (let i = 0; i < 5; i++) { const x = -80 + k * 1250 - i * 78; ctx.globalAlpha = 1; kadirga2(ctx, x, 112 + (i % 2) * 14, 58, t + i, 1); }
    ctx.globalAlpha = 1;
    if (y.fetih) for (let i = 0; i < 5; i++) { const u = (k * 1.7 - i * 0.16) % 1; if (u <= 0 || k * 1.7 < i * 0.16) continue; const X = 220 + rnd(i + 3) * 560, Y = 150 + rnd(i + 9) * 90, R = 12 + u * 52; for (let j = 0; j < 14; j++) { const A = j / 14 * TAU; ctx.fillStyle = `rgba(${i % 2 ? "255,205,90" : "255,120,90"},${1 - u})`; ctx.beginPath(); ctx.arc(X + Math.cos(A) * R, Y + Math.sin(A) * R + u * u * 18, 2.6 * (1 - u) + 0.6, 0, TAU); ctx.fill(); } }
    ctx.restore();
    if (a > 0.3) {
      const q = (a - 0.3) / 0.7, fs = Math.max(20, Math.min(34, w * 0.035)), my2 = Math.min(h * 0.5, V.oy + SH * V.s * 0.5); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.globalAlpha = q;
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(14,10,24,.7)"; ctx.fillStyle = "#f3e3c0"; ctx.font = `600 ${fs}px Spectral, Georgia, serif`; ctx.strokeText(o.nightText || "", w / 2, my2); ctx.fillText(o.nightText || "", w / 2, my2);
      if (o.mevsimYeni) { ctx.font = `italic ${fs * 0.72}px Spectral, Georgia, serif`; ctx.fillStyle = "#e8c27a"; ctx.strokeText(o.mevsimYeni, w / 2, my2 + fs * 1.15); ctx.fillText(o.mevsimYeni, w / 2, my2 + fs * 1.15); }
      ctx.globalAlpha = 1;
    }
  }
}
// mevsim dönünce savrulan kar, yaprak ya da çiçek: birkaç saniyede diner
function mevsimSav(ctx, w, h, t, S, g) {
  if (g <= 0.01) return; const n = Math.round(Math.min(90, w * h / 7000)), rk = S === "kis" ? ["#ffffff"] : S === "guz" ? ["#c8742a", "#a8481e", "#d8a83a"] : S === "bahar" ? ["#f6c8d4", "#ffe6ee"] : ["#f8e6a0"];
  ctx.save(); ctx.globalAlpha = Math.min(1, g);
  for (let i = 0; i < n; i++) { const v = 0.05 + rnd(i) * 0.09, y = ((rnd(i + 200) + t * v * (S === "yaz" ? -0.4 : 1)) % 1 + 1) % 1 * h, x = ((rnd(i + 400) + t * 0.05 + Math.sin(t * 0.8 + i) * 0.02) % 1) * w, r = 1.6 + rnd(i + 600) * 2.6;
    ctx.fillStyle = rk[i % rk.length]; ctx.beginPath(); if (S === "guz" || S === "bahar") ctx.ellipse(x, y, r * 1.7, r * (0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i))), t * 1.4 + i, 0, TAU); else ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  ctx.restore();
}
// iskele: ahşap çatkı, yapı ilerledikçe yükselir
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
  soldier(c, x, y - s * 0.32 + b, s * 0.85, col, "osm", t, 0, { ata: true });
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
// kalyon: yüksek kıçlı küreksiz gövde, top lombarları, rüzgârla şişmiş kare yelkenler, kırmızı sancak
function galleon(c, x, y, s, col, t, dir) {
  c.save(); c.translate(x, y + Math.sin(t * 1.6 + x) * s * 0.03); c.scale(dir * s, s); c.lineJoin = "round"; const px = 1 / s;
  c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(0, 0.15, 0.82, 0.05, 0, 0, TAU); c.fill();
  // direkler ve yelkenler gövdenin arkasında
  for (const [mx, mh, k] of [[-0.36, 0.95, 0.8], [0.04, 1.22, 1], [0.42, 1, 0.84]]) {
    c.fillStyle = "#4a2c14"; c.fillRect(mx - 0.015, -mh, 0.03, mh - 0.1);
    for (const [yy, ww, hh] of [[-mh + 0.08, 0.13 * k, 0.26 * k], [-mh + 0.4 * k + 0.02, 0.18 * k, 0.36 * k]]) { c.strokeStyle = "#5a3418"; c.lineWidth = 0.022; c.beginPath(); c.moveTo(mx - ww - 0.03, yy); c.lineTo(mx + ww + 0.03, yy); c.stroke(); c.fillStyle = "#f4ead2"; c.strokeStyle = "#b8a47c"; c.lineWidth = Math.max(px * 0.7, 0.008); c.beginPath(); c.moveTo(mx - ww, yy); c.lineTo(mx + ww, yy); const rz = Math.sin(t * 1.5 + mx * 6 + yy * 3) * 0.035; c.quadraticCurveTo(mx + ww + 0.1 + rz, yy + hh * 0.55, mx + ww + 0.02, yy + hh); c.quadraticCurveTo(mx + 0.06 + rz, yy + hh * 0.86 - rz, mx - ww + 0.02, yy + hh); c.quadraticCurveTo(mx - ww + 0.08, yy + hh * 0.5, mx - ww, yy); c.fill(); c.stroke(); }
    c.fillStyle = "#c0212e"; c.beginPath(); c.moveTo(mx, -mh); c.lineTo(mx - 0.17, -mh + 0.035 + Math.sin(t * 5 + mx * 9) * 0.02); c.lineTo(mx, -mh + 0.08); c.fill();
  }
  c.fillStyle = "#6a3e20"; c.strokeStyle = "#2e180a"; c.lineWidth = Math.max(px * 0.8, 0.012); c.beginPath(); c.moveTo(-0.8, -0.46); c.lineTo(-0.5, -0.42); c.lineTo(-0.46, -0.26); c.quadraticCurveTo(0, -0.14, 0.46, -0.26); c.lineTo(0.5, -0.32); c.lineTo(0.72, -0.34); c.quadraticCurveTo(0.68, 0.06, 0.46, 0.14); c.lineTo(-0.56, 0.14); c.quadraticCurveTo(-0.72, 0.04, -0.8, -0.46); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = "#d8ab3c"; c.lineWidth = 0.022; c.beginPath(); c.moveTo(-0.77, -0.3); c.lineTo(-0.48, -0.17); c.quadraticCurveTo(0, -0.06, 0.48, -0.17); c.lineTo(0.7, -0.24); c.stroke();
  c.fillStyle = "#b0222e"; c.fillRect(-0.76, -0.44, 0.24, 0.05); for (let i = 0; i < 3; i++) { c.fillStyle = "#ffd98a"; c.fillRect(-0.735 + i * 0.075, -0.37, 0.045, 0.06); }
  for (let i = 0; i < 7; i++) { c.fillStyle = "#1c0e06"; c.fillRect(-0.44 + i * 0.14, -0.065 + Math.abs(i - 3) * -0.008, 0.055, 0.055); }
  c.strokeStyle = "#5a3418"; c.lineWidth = 0.028; c.beginPath(); c.moveTo(0.68, -0.32); c.lineTo(0.98, -0.52); c.stroke();
  c.fillStyle = "#c0212e"; c.beginPath(); c.moveTo(-0.78, -0.46); c.lineTo(-0.8, -0.72); c.lineTo(-1.02, -0.66 + Math.sin(t * 4) * 0.02); c.lineTo(-0.8, -0.58); c.fill();
  c.restore();
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export const playerLook = G => { const k = COUNTRIES[G.player] || {}; return { col: k.col || "#b3312c", cult: k.cult || "osm" }; };

// Tersane düğmelerinde emoji yerine geminin kendisi
const GI = {};
export function gemiIkon(id, col = "#b0222e") {
  if (!GI[id]) {
    const cv = document.createElement("canvas"); cv.width = 168; cv.height = 112; const c = cv.getContext("2d");
    c.fillStyle = "#3f7894"; c.beginPath(); c.ellipse(84, 96, 78, 11, 0, 0, TAU); c.fill();
    if (id === "kal") galleon(c, 84, 88, 66, col, 1, 1); else kadirga2(c, 82, 82, id === "bas" ? 88 : id === "mav" ? 84 : 78, 1, 1, { n: id === "bas" ? 18 : id === "mav" ? 12 : 14, hull: id === "mav" ? "#5a3a22" : id === "bas" ? "#8a5a2a" : undefined });
    GI[id] = cv.toDataURL();
  }
  return `<img src="${GI[id]}" alt="" width="66" height="44">`;
}
