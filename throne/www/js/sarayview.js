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
  for (const H of HALLS) { const [qx, qy] = qPos(H); if (Math.hypot(x - qx, y - qy) <= r) return H; }
  return null;
}
// Ekran ile tasarım koordinatı arası dönüşüm; üst çubuğun altına sığdırılır
let V = { s: 1, ox: 0, oy: 0 };
export function layout(w, h, top, left = 0) {
  const avail = Math.max(120, h - top - 6), aw = Math.max(200, w - left);
  // telefonda boy kısadır: üstteki açık denizin bir kısmı kırpılır, saray büyür
  const crop = avail < 420 ? 30 : 0, s = Math.min(aw / SW, avail / (SH - crop));
  V = { s, ox: left + (aw - SW * s) / 2, oy: top + (avail - (SH - crop) * s) / 2 - crop * s };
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
// Osmanlı sancağı: kırmızı zemin, beyaz hilal ve yıldız; rüzgârda dalgalanır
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
function kadirga(c, x, y, s, col, t, d = 1, big = false) {
  c.save(); c.translate(x, y + Math.sin(t * 1.6 + x) * s * 0.02); c.scale(d, 1);
  const L = s * (big ? 1.25 : 1), hy = 0;
  c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = s * 0.03;
  c.beginPath(); c.moveTo(-L * 1.1, hy + s * 0.2); c.quadraticCurveTo(-L * 0.4, hy + s * 0.26, L * 0.5, hy + s * 0.2); c.stroke();
  // kürekler: önce suyun altındaki kısım, sonra gövde onları örter
  const nO = big ? 13 : 10, sweep = t * 3.2;
  c.strokeStyle = "#5a3a1e"; c.lineWidth = Math.max(0.8, s * 0.025);
  for (let i = 0; i < nO; i++) {
    const ox = -L * 0.55 + i * (L * 1.05) / (nO - 1), a = Math.sin(sweep - i * 0.25) * 0.4;
    c.beginPath(); c.moveTo(ox, hy + s * 0.02); c.lineTo(ox - Math.sin(a) * s * 0.22, hy + s * 0.3); c.stroke();
    c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.ellipse(ox - Math.sin(a) * s * 0.22, hy + s * 0.31, s * 0.03, s * 0.012, 0, 0, TAU); c.fill();
  }
  // gövde: uzun, alçak; burunda mahmuz, kıçta yükselen köşk
  c.fillStyle = "#5e3a1e"; c.beginPath();
  c.moveTo(-L * 0.72, hy - s * 0.16); c.quadraticCurveTo(-L * 0.78, hy - s * 0.02, -L * 0.6, hy + s * 0.1);
  c.lineTo(L * 0.6, hy + s * 0.1); c.quadraticCurveTo(L * 0.72, hy + s * 0.02, L * 0.78, hy - s * 0.06); c.lineTo(L * 1.02, hy - s * 0.08); c.lineTo(L * 0.76, hy - s * 0.02);
  c.lineTo(-L * 0.6, hy - s * 0.02); c.closePath(); c.fill();
  // kürek yatağı (apostis) ve kürek delikleri
  c.fillStyle = "#7a5030"; c.fillRect(-L * 0.6, hy - s * 0.04, L * 1.22, s * 0.05);
  c.fillStyle = "#2a1a0e"; for (let i = 0; i < nO; i++) { const ox = -L * 0.55 + i * (L * 1.05) / (nO - 1); c.fillRect(ox - s * 0.012, hy - s * 0.005, s * 0.024, s * 0.024); }
  c.fillStyle = col || "#a8302a"; c.fillRect(-L * 0.62, hy + s * 0.05, L * 1.24, s * 0.03);
  // kıç köşkü ve fener
  c.fillStyle = "#8a5a2e"; c.fillRect(-L * 0.76, hy - s * 0.24, L * 0.2, s * 0.1);
  c.fillStyle = "#c8a24a"; c.fillRect(-L * 0.76, hy - s * 0.26, L * 0.2, s * 0.03);
  c.fillStyle = `rgba(255,205,100,${0.7 + 0.3 * Math.sin(t * 3 + x)})`; c.beginPath(); c.arc(-L * 0.78, hy - s * 0.3, s * 0.03, 0, TAU); c.fill();
  // direkler ve latin yelkenler
  const mast = (mx, mh, sw) => {
    c.strokeStyle = "#4a2e18"; c.lineWidth = Math.max(1, s * 0.03); c.beginPath(); c.moveTo(mx, hy - s * 0.02); c.lineTo(mx, hy - mh); c.stroke();
    c.lineWidth = Math.max(0.8, s * 0.02); c.beginPath(); c.moveTo(mx - sw * 0.55, hy - mh * 0.28); c.lineTo(mx + sw * 0.5, hy - mh * 1.05); c.stroke();
    const bil = Math.sin(t * 1.3 + x) * s * 0.02;
    c.fillStyle = "#efe4c8"; c.beginPath(); c.moveTo(mx - sw * 0.55, hy - mh * 0.28); c.lineTo(mx + sw * 0.5, hy - mh * 1.05); c.quadraticCurveTo(mx + sw * 0.35 + bil, hy - mh * 0.5, mx + sw * 0.08, hy - mh * 0.12); c.closePath(); c.fill();
    c.strokeStyle = "rgba(120,90,60,.5)"; c.lineWidth = Math.max(0.5, s * 0.01); c.stroke();
  };
  mast(L * 0.15, s * 0.8, s * 0.9); mast(-L * 0.25, s * 0.6, s * 0.65);
  osmFlag(c, -L * 0.7, hy - s * 0.62, s * 0.2, t);
  c.restore();
}
// Revaklı köşk: geniş saçak, önde sütunlar (Arz Odası, Kubbealtı, Babüssaâde gibi)
function revak(c, x, y, w, h, wall, roof, cols, eaveK = 0.14) {
  const e = w * eaveK;
  c.fillStyle = wall; c.fillRect(x, y, w, h);
  c.fillStyle = "rgba(40,24,16,.35)"; c.fillRect(x, y + h * 0.18, w, h * 0.82);
  c.fillStyle = "#efe6d0"; for (let i = 0; i <= cols; i++) { const cx = x + 2 + i * (w - 4) / cols; c.fillRect(cx - 1.6, y + h * 0.14, 3.2, h * 0.86); }
  c.fillStyle = "#2a8a7a"; for (let i = 0; i < cols; i++) { const cx = x + 2 + (i + 0.5) * (w - 4) / cols; c.fillRect(cx - 2.5, y + h * 0.42, 5, h * 0.3); }
  c.fillStyle = roof; c.beginPath(); c.moveTo(x - e, y + h * 0.16); c.lineTo(x + e * 0.4, y - h * 0.22); c.lineTo(x + w - e * 0.4, y - h * 0.22); c.lineTo(x + w + e, y + h * 0.16); c.closePath(); c.fill();
  c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(x - e, y + h * 0.14, w + 2 * e, 2.5);
}
// Sekizgen sivri kule (Babüsselam'ın kuleleri gibi)
function sivriKule(c, x, y, w, h, wall, roof) {
  c.fillStyle = wall; c.fillRect(x - w / 2, y - h, w, h);
  c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(x, y - h, w / 2, h);
  c.fillStyle = "#c8b48c"; c.fillRect(x - w / 2 - 1.5, y - h - 3, w + 3, 4);
  c.fillStyle = roof; c.beginPath(); c.moveTo(x - w / 2 - 1.5, y - h - 3); c.lineTo(x, y - h - w * 2.6); c.lineTo(x + w / 2 + 1.5, y - h - 3); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(x - w / 2, y - h - 3); c.lineTo(x, y - h - w * 2.6); c.lineTo(x - w * 0.1, y - h - 3); c.fill();
  c.fillStyle = "#d8b45a"; c.beginPath(); c.arc(x, y - h - w * 2.65, 1.8, 0, TAU); c.fill();
  c.fillStyle = "rgba(50,30,20,.6)"; c.fillRect(x - 1.5, y - h * 0.7, 3, 6);
}
const land0 = S => S === "kis" ? "#e4e6e0" : S === "guz" ? "#b8a676" : S === "bahar" ? "#9fbb72" : "#a7b56e";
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
    else kadirga(c, x, y, k === "bas" ? 44 : k === "mav" ? 40 : 36, k === "mav" ? "#5a3a22" : "#a8302a", t, d, k === "bas");
  }
  // yaz seferindeki donanma ufukta: küçük yelkenler açığa doğru
  if (o.pad && o.pad.cruise) for (let i = 0; i < 6; i++) { const x = SW - 150 + ((t * 6 + i * 37) % 260), y = 8 + (i % 3) * 9; kadirga(c, x, y, 14 + (i % 2) * 3, "#a8302a", t, 1); }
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
  osmFlag(c, 750, 104, 8, t + 0.5); osmFlag(c, 960, 122, 8, t + 1.2);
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
  // yollar: taş döşeli alay yolu kapıdan kapıya; yan yollar dairelere
  const road = (pts, wd) => {
    c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = winter ? "#cfcfc8" : "#a89a78"; c.lineWidth = wd + 3; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
    c.strokeStyle = winter ? "#f2f2ee" : "#e3d8b8"; c.lineWidth = wd; c.stroke();
    c.save(); c.setLineDash([2, 5]); c.strokeStyle = "rgba(140,120,90,.45)"; c.lineWidth = wd * 0.5; c.stroke(); c.restore(); c.lineCap = "butt";
  };
  road([[510, 640], [510, 486]], 16);                       // Bâb-ı Hümayun → Babüsselam
  road([[514, 430], [516, 300]], 14);                       // Babüsselam → Babüssaâde
  road([[516, 296], [515, 222]], 12);                       // Babüssaâde → Arz Odası
  road([[510, 520], [300, 548]], 8); road([[510, 520], [760, 548]], 8); road([[510, 560], [634, 540]], 7); road([[510, 560], [150, 548]], 7);
  road([[514, 380], [420, 404]], 9); road([[514, 380], [524, 402]], 7); road([[516, 340], [700, 368]], 9); road([[516, 340], [366, 336]], 7);
  road([[515, 236], [700, 222]], 7); road([[700, 222], [826, 230]], 7); road([[515, 236], [330, 240]], 6);

  const roof = winter ? "#f4f6f8" : "#7c8a96", lead = winter ? "#eef2f4" : "#8796a2", stone = "#e6dcc4", stone2 = "#d8c8a4";
  const tr = spring ? "#7cae54" : autumn ? "#c9822e" : winter ? "#7a8a80" : "#5f8d3e", bloom = spring ? "#f4c2d0" : null;
  // ağaçlar
  for (let i = 0; i < 9; i++) cypress(c, 110 + i * 34, 590, 9, winter ? "#4f6555" : "#2f5236");
  for (let i = 0; i < 6; i++) cypress(c, 700 + i * 34, 590, 9, winter ? "#4f6555" : "#2f5236");
  for (let i = 0; i < 6; i++) tree(c, 600 + i * 46, 410 + (i % 2) * 10, 14, tr, bloom);
  for (let i = 0; i < 4; i++) cypress(c, 380 + i * 34, 288, 8, winter ? "#4f6555" : "#2f5236");
  for (let i = 0; i < 4; i++) tree(c, 772 + i * 30, 286, 11, tr, bloom);

  // Tersane (Haliç tarafı): kıyıya taş rıhtım; kızak hangarları karada, ağızları denize açılır
  const PD = (o.pad && o.pad.done) || {}, PW = (o.pad && o.pad.work) || [], wk = id => PW.find(w => w.id === id);
  const bays = PD.kasimpasa ? 9 : 6, TX = 40, TW = bays * 31 + 4;
  c.fillStyle = land0(S); c.beginPath(); c.moveTo(TX - 30, 160); c.lineTo(TX - 30, 64); c.lineTo(TX + TW + 26, 64); c.quadraticCurveTo(TX + TW + 60, 110, TX + TW + 90, 150); c.closePath(); c.fill();
  c.fillStyle = "#b8a682"; c.fillRect(TX - 30, 60, TW + 56, 6);                                   // rıhtım taşı
  c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(TX - 30, 66, TW + 56, 3);
  for (let i = 0; i < bays; i++) {
    const bx = TX + 4 + i * 31;
    c.fillStyle = "#9a8a6a"; c.fillRect(bx + 4, 40, 18, 26);                                       // denize inen kızak rampası
    c.strokeStyle = "rgba(60,40,20,.5)"; c.lineWidth = 1; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(bx + 4, 44 + k * 6); c.lineTo(bx + 22, 44 + k * 6); c.stroke(); }
    c.fillStyle = "#c9b48a"; c.fillRect(bx, 72, 26, 44);                                          // hangar duvarı (taş)
    c.fillStyle = "#7c8a96"; c.beginPath(); c.moveTo(bx - 2, 74); c.lineTo(bx + 13, 64); c.lineTo(bx + 28, 74); c.fill();   // kurşun çatı
    c.fillStyle = "#2e3a44"; c.beginPath(); c.moveTo(bx + 5, 76); c.lineTo(bx + 5, 70); c.arc(bx + 13, 70, 8, Math.PI, 0); c.lineTo(bx + 21, 76); c.fill();  // denize bakan ağız
  }
  c.fillStyle = "#c9b48a"; c.fillRect(TX, 118, TW, 22); c.fillStyle = "#7c8a96"; c.fillRect(TX - 3, 116, TW + 6, 4);   // ambar ve kalafat atölyesi
  c.fillStyle = "#6a4a2c"; for (let i = 0; i < 4; i++) c.fillRect(TX + 12 + i * (TW - 24) / 3, 124, 12, 10);
  c.fillStyle = "#8a6a44"; for (let i = 0; i < 5; i++) c.fillRect(TX + TW + 10, 92 + i * 5, 34, 3);                 // kereste yığını
  osmFlag(c, TX - 18, 26, 9, t);
  // kızaktaki gemiler: kaburgalar yükselir
  ((o.pad && o.pad.yard) || []).slice(0, bays).forEach((y, i) => { const x = TX + 17 + i * 31, k = Math.max(0.15, y.k); c.strokeStyle = "#d8b47a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, 64); c.lineTo(x, 64 - 22 * k); for (let r = 0; r < 4; r++) { const yy = 62 - r * 5 * k; c.moveTo(x - 6, yy); c.quadraticCurveTo(x, yy + 3, x + 6, yy); } c.stroke(); });
  if (wk("kasimpasa")) scaffold(c, 230, 56, 90, 60, wk("kasimpasa").prog, t);
  // Harem: kubbeler kümesi
  block(c, 120, 230, 190, 90, stone, roof);
  dome(c, 160, 230, 20, lead); dome(c, 215, 222, 26, lead); dome(c, 270, 232, 18, lead);
  tower(c, 300, 230, 10, 50, stone2, roof);
  if (PD.harem) { dome(c, 245, 214, 30, lead); c.fillStyle = "#c8a24a"; c.fillRect(214, 226, 62, 4); }
  else if (wk("harem")) scaffold(c, 212, 176, 70, 56, wk("harem").prog, t);
  // Darüşşifa: Harem'in altında, batı surunun dibinde
  if (PD.darussifa) { block(c, 40, 392, 84, 38, stone, roof); for (let i = 0; i < 3; i++) dome(c, 56 + i * 26, 392, 9, lead); c.fillStyle = "#3a6a4a"; c.fillRect(74, 414, 16, 16); }
  else if (wk("darussifa")) scaffold(c, 40, 362, 84, 70, wk("darussifa").prog, t);
  // Arz Odası: geniş saçaklı, dört yanı revaklı köşk
  revak(c, 470, 182, 90, 36, stone, roof, 6, 0.18); c.fillStyle = "#c8a24a"; c.fillRect(470, 215, 90, 3);
  // Enderun Mektebi: uzun koğuş ve kubbeli dershaneler
  block(c, 648, 186, 100, 32, stone2, roof); dome(c, 674, 186, 11, lead); dome(c, 700, 184, 14, lead); dome(c, 726, 186, 11, lead);
  for (let i = 0; i < 5; i++) { c.fillStyle = "#3a5a6a"; c.fillRect(654 + i * 19, 198, 7, 9); }
  // Babüssaâde: sütunlu, geniş saçaklı kapı; ortada kubbe
  revak(c, 484, 266, 64, 30, stone, roof, 4, 0.3); dome(c, 516, 262, 10, lead);
  c.fillStyle = "#3a2a20"; c.beginPath(); c.moveTo(508, 296); c.lineTo(508, 283); c.arc(516, 283, 8, Math.PI, 0); c.lineTo(524, 296); c.fill();
  c.fillStyle = "#c8a24a"; c.fillRect(507, 276, 18, 3);
  // Adalet Kulesi: Kubbealtı'nın arkasında yükselen kare taş gövde; üst katta kafesli pencere sırası, sivri kurşun külah
  { const kx = 366, base = 352, kh = 150, kw = 24;
    c.fillStyle = stone; c.fillRect(kx - kw / 2, base - kh, kw, kh); c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(kx, base - kh, kw / 2, kh);
    c.fillStyle = "#c8b48c"; for (let j = 0; j < 5; j++) c.fillRect(kx - kw / 2, base - 26 - j * 22, kw, 2);
    c.fillStyle = "rgba(50,30,20,.6)"; for (let j = 0; j < 3; j++) c.fillRect(kx - 2, base - 50 - j * 22, 4, 8);
    const top = base - kh; c.fillStyle = "#efe6d0"; c.fillRect(kx - kw / 2 - 3, top - 4, kw + 6, 26);
    c.fillStyle = "#3a2a20"; for (let i = 0; i < 4; i++) { const wx = kx - kw / 2 - 1 + i * 7.6; c.beginPath(); c.moveTo(wx, top + 18); c.lineTo(wx, top + 6); c.arc(wx + 2.8, top + 6, 2.8, Math.PI, 0); c.lineTo(wx + 5.6, top + 18); c.fill(); }
    c.fillStyle = roof; c.beginPath(); c.moveTo(kx - kw / 2 - 6, top - 3); c.lineTo(kx, top - 46); c.lineTo(kx + kw / 2 + 6, top - 3); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.2)"; c.beginPath(); c.moveTo(kx - kw / 2 - 6, top - 3); c.lineTo(kx, top - 46); c.lineTo(kx - 3, top - 3); c.fill();
    c.strokeStyle = "#b89a4a"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(kx, top - 46); c.lineTo(kx, top - 56); c.stroke(); c.fillStyle = "#d8b45a"; c.beginPath(); c.arc(kx, top - 57, 2, 0, TAU); c.fill(); }
  // Kubbealtı: üç kubbeli divanhane, önünde geniş saçaklı revak
  block(c, 344, 352, 116, 26, stone, roof); dome(c, 372, 352, 14, lead); dome(c, 402, 350, 16, lead); dome(c, 432, 352, 14, lead);
  revak(c, 340, 374, 124, 28, stone2, roof, 8, 0.06);
  // Dış Hazine: kalın duvarlı, penceresiz, sekiz küçük kubbe sırası
  c.fillStyle = stone2; c.fillRect(482, 366, 84, 36); c.fillStyle = "rgba(0,0,0,.1)"; c.fillRect(482, 384, 84, 18);
  for (let i = 0; i < 8; i++) dome(c, 487 + i * 10.6, 366, 5.4, lead);
  c.fillStyle = "#3a2a20"; c.fillRect(519, 386, 10, 16); c.fillStyle = "#c8a24a"; c.fillRect(518, 384, 12, 2);
  if ((o.gold || 0) > 400) { c.fillStyle = `rgba(255,210,90,${0.18 + 0.1 * Math.sin(t * 2)})`; c.beginPath(); c.arc(524, 380, 44, 0, TAU); c.fill(); }
  // Matbah: bacalar
  block(c, 650, 300, 200, 64, stone, roof);
  for (let i = 0; i < 10; i++) { const x = 662 + i * 19; c.fillStyle = stone2; c.fillRect(x, 270, 10, 30); dome(c, x + 5, 270, 7, lead); }
  smoke(c, 700, 258, 6, t, winter ? "rgba(240,240,240,A)" : "rgba(220,220,220,A)");
  smoke(c, 795, 258, 6, t + 2, "rgba(220,220,220,A)");
  // Babüsselam: iki sekizgen kule ve sivri kurşun külahlar, aralarında mazgallı kapı
  c.fillStyle = stone; c.fillRect(474, 448, 72, 36);
  c.fillStyle = "#c8b48c"; for (let i = 0; i < 9; i++) c.fillRect(475 + i * 8, 444, 5, 5);
  sivriKule(c, 470, 484, 16, 46, stone, roof); sivriKule(c, 550, 484, 16, 46, stone, roof);
  c.fillStyle = "#3a2a20"; c.beginPath(); c.moveTo(500, 484); c.lineTo(500, 466); c.arc(510, 466, 10, Math.PI, 0); c.lineTo(520, 484); c.fill();
  c.fillStyle = "#c8a24a"; c.fillRect(497, 452, 26, 4);
  // Cebehane (Aya İrini): tuğla bazilika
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
    if (kind === "darphane") {   // darphane: ocak bacası, duman, avluda sikke kasaları
      block(c, x, y, w2, h2 - 6, stone2, roof); dome(c, x + 22, y, 10, lead); dome(c, x + 46, y, 10, lead);
      c.fillStyle = "#6a5040"; c.fillRect(x + w2 - 14, y - 24, 9, 24); smoke(c, x + w2 - 10, y - 26, 6, t, "rgba(90,80,70,A)");
      c.fillStyle = "#c8a24a"; for (let i = 0; i < 3; i++) c.fillRect(x + 8 + i * 12, y + h2 - 2, 9, 6);
    } else if (kind === "defter") {   // defterhane: kâgir, demir kepenkli pencereler
      block(c, x, y, w2, h2 - 6, stone, roof); c.fillStyle = "#3a3a3a"; for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) c.fillRect(x + 9 + i * 18, y + 10 + j * 16, 8, 9);
      dome(c, x + w2 / 2, y, 11, lead);
    } else if (kind === "nakkas") {   // nakkaşhane: uzun atölye, açık pencerelerde renkli sayfalar
      block(c, x, y, w2, h2 - 6, stone2, roof); dome(c, x + w2 / 2, y, 10, lead);
      const pg = ["#c0392b", "#2a6aa8", "#c8a24a", "#3a8a4a", "#8a3a8a"];
      for (let i = 0; i < 5; i++) { const px = x + 7 + i * (w2 - 14) / 5; c.fillStyle = "#f2e6c8"; c.fillRect(px, y + 10, 11, 14); c.fillStyle = pg[i]; c.fillRect(px + 2, y + 13, 7, 6 + Math.round(2 * Math.sin(t * 0.7 + i))); }
      c.fillStyle = "#8a5a3a"; c.fillRect(x + 6, y + h2 - 4, w2 - 12, 4);
    } else if (kind === "rasat") {   // rasathane: kule, tepede halkalı küre, avluda duvar kadranı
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
  // Bâb-ı Hümayun: mermer cepheli anıtsal kapı, mazgallı üst, yazıtlı alınlık, iki yanda nöbetçi odaları
  c.fillStyle = wallD; c.fillRect(446, 588, 128, 50);
  c.fillStyle = "#efe8d8"; c.fillRect(454, 584, 112, 52);
  c.fillStyle = "#d8ccb0"; for (let i = 0; i < 14; i++) c.fillRect(455 + i * 8, 578, 5, 7);
  c.fillStyle = "#c8b48c"; c.fillRect(478, 596, 64, 40); c.fillStyle = "#e9dfc6"; c.fillRect(481, 599, 58, 37);
  c.fillStyle = "#3a2a20"; c.beginPath(); c.moveTo(495, 636); c.lineTo(495, 612); c.arc(510, 612, 15, Math.PI, 0); c.lineTo(525, 636); c.fill();
  c.fillStyle = "#1e3a2a"; c.fillRect(488, 588, 44, 7); c.fillStyle = "#d8b45a"; for (let i = 0; i < 6; i++) c.fillRect(491 + i * 7, 590.5, 4, 2);
  c.fillStyle = "rgba(50,30,20,.55)"; for (const wx of [462, 552]) { c.fillRect(wx, 604, 6, 10); c.fillRect(wx, 620, 6, 10); }
  osmFlag(c, 456, 556, 11, t); osmFlag(c, 548, 556, 11, t + 1);

  // Alay meydanında asker: ordunun büyüklüğüyle
  const nMen = Math.max(0, Math.min(16, Math.round((o.men || 0) / 8000))), AM = (o.pad && o.pad.mix) || null;
  const walk = o.war ? 0.6 : 0.15;
  // askerler alay yolunun iki yanında düzgün saflarla durur (Cebehane'nin önünü kapatmaz)
  if (!AM) for (let i = 0; i < nMen; i++) { const sideR = i % 2, k = Math.floor(i / 2); const x = (sideR ? 566 : 384) + (k % 5) * 13, y = 566 + Math.floor(k / 5) * 9; soldier(c, x, y, 15, o.col, o.cult, t, walk); }
  else {
    const cnt = k => Math.round((AM[k] || 0) * nMen + ((AM[k] || 0) > 0.02 ? 0.4 : 0));
    const ny = cnt("yen"), ns = Math.round(cnt("sip") * (o.pad.winter ? 0.4 : 1)), na = cnt("aza"), nt = Math.min(4, cnt("top") + ((AM.top || 0) > 0.03 ? 1 : 0));
    for (let i = 0; i < ny; i++) soldier(c, 562 + (i % 6) * 13, 564 + Math.floor(i / 6) * 9, 15, "#2f4f8a", "osm", t, walk);            // yeniçeri: alay yolunun sağında saf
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
  const fs = Math.max(12.5, 9.5 / V.s);
  for (const H of HALLS) {
    const hov = o.hover === H.id, B = o.badges && o.badges[H.id], LK = H.lock && !(o.dr && o.dr[H.id] === 1);
    if (hov) { c.fillStyle = "rgba(255,230,160,.22)"; c.strokeStyle = "rgba(255,220,140,.95)"; c.lineWidth = 2.5 / V.s; roundRect(c, H.x, H.y, H.w, H.h, 10); c.fill(); c.stroke(); }
    // yazı tabelası yerine "?" simgesi; adı yalnızca üstüne gelince (ya da dokununca) görünür
    const [qx, qy] = qPos(H), qr = Math.max(7, 10 / V.s), pulse = 1 + 0.06 * Math.sin(t * 2.4 + H.x);
    c.fillStyle = LK ? "rgba(40,30,26,.75)" : "rgba(26,6,10,.82)"; c.beginPath(); c.arc(qx, qy, qr * pulse, 0, TAU); c.fill();
    c.strokeStyle = LK ? "#9a8a74" : "#e8c27a"; c.lineWidth = 1.4 / V.s; c.stroke();
    c.fillStyle = LK ? "#b8ab94" : "#f3e3c0"; c.font = `700 ${qr * 1.25}px Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", qx, qy + 0.5);
    const lx = qx - qr, ly = qy - qr, tw = qr * 2;
    if (hov) {
      c.font = `600 ${fs}px Georgia, serif`;
      const label = H.n(), lw = c.measureText(label).width + 14, bx0 = H.x + H.w / 2 - lw / 2, by0 = H.y + H.h - fs - 4;
      c.fillStyle = "rgba(120,30,20,.92)"; roundRect(c, bx0, by0, lw, fs + 6, 6); c.fill(); c.strokeStyle = "rgba(232,194,122,.6)"; c.lineWidth = 1 / V.s; c.stroke();
      c.fillStyle = "#f3e3c0"; c.fillText(label, H.x + H.w / 2, by0 + (fs + 6) / 2 + 0.5);
      if (H.s) { const sub = LK || !H.s2 ? H.s() : H.s2(); c.font = `italic ${fs * 0.9}px Georgia, serif`; const sw2 = c.measureText(sub).width + 12; c.fillStyle = "rgba(26,6,10,.88)"; roundRect(c, H.x + H.w / 2 - sw2 / 2, by0 + fs + 8, sw2, fs + 4, 6); c.fill(); c.fillStyle = "#e8c27a"; c.fillText(sub, H.x + H.w / 2, by0 + fs + 8 + (fs + 4) / 2); }
    }
    if (B) {
      const bx = lx + tw - 2, by = ly - 2, r = fs * 0.62 * (1 + 0.08 * Math.sin(t * 4));
      c.fillStyle = B.c || "#c0392b"; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.fill(); c.strokeStyle = "#f3e3c0"; c.lineWidth = 1.5 / V.s; c.stroke();
      c.fillStyle = "#fff"; c.font = `700 ${fs * 0.8}px system-ui, sans-serif`; c.fillText(B.t, bx, by + 0.5);
      if (B.l) {   // tek kelimelik etiket: ne beklediğini söyler (1.15)
        c.font = `700 ${fs * 0.72}px Georgia, serif`; const lw2 = c.measureText(B.l).width + 12, lx2 = bx + r + 3, ly2 = by - fs * 0.48;
        c.fillStyle = B.c || "#c0392b"; roundRect(c, lx2, ly2, lw2, fs * 0.96, fs * 0.48); c.fill();
        c.fillStyle = "#fff6e6"; c.textAlign = "left"; c.fillText(B.l, lx2 + 6, by + 0.5); c.textAlign = "center";
      }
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
