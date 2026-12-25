// Padişahlık dönemi: dünya haritasının yerine büyük saray görünümü.
// Topkapı'nın üç avlusu yukarıdan görülür; her yapı bir dairedir ve dokununca ilgili divan açılır.
// Mevsim, savaş, hazine, nizam ve ay geçişi sahnede görünür.
import { _t } from "./i18n.js";
import { COUNTRIES } from "./world.js";
import { person } from "./life.js";
import { kadirga2 } from "./sarayart.js";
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
// ------------------------------------------------------------ yardımcı çizimler
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function osmFlag(c, x, y, s, t, pole = true) {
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
export function smoke(c, x, y, s, t, col) {
  for (let i = 0; i < 6; i++) { const u = ((t * 0.25 + i / 6) % 1); c.fillStyle = col.replace("A", (0.5 * (1 - u)).toFixed(2)); c.beginPath(); c.arc(x + Math.sin(t + i) * s * 0.4 + u * s * 0.8, y - u * s * 4, s * (0.4 + u * 0.9), 0, TAU); c.fill(); }
}

// ------------------------------------------------------------ sahne
// ay geçişi ve mevsim savruğu: avlu resminin (avlu.js) üstüne biner. o: { k (0..1 ya da null), nightText, mevsimYeni, savrul, yuru }
export function ayGecisi(ctx, w, h, o) {
  const { t } = o, V = { s: Math.max(w / SW, h / SH), ox: 0, oy: 0 }; V.ox = (w - SW * V.s) / 2;
  mevsimSav(ctx, w, h, t, o.season || "yaz", o.savrul || 0);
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
export function crane(c, x, y, h, t, stall) {
  const a = stall ? 0 : Math.sin(t * 0.7) * 0.25;
  c.strokeStyle = "#6a4a2c"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
  c.save(); c.translate(x, y - h); c.rotate(a); c.beginPath(); c.moveTo(-14, 0); c.lineTo(32, 0); c.stroke();
  c.lineWidth = 1; c.beginPath(); c.moveTo(28, 0); const hy = 14 + Math.sin(t * 1.3) * 6; c.lineTo(28, hy); c.stroke(); c.fillStyle = "#d8ccb0"; c.fillRect(24, hy, 8, 6); c.restore();
}
export function rider(c, x, y, s, col, t) {
  const b = Math.sin(t * 6 + x) * s * 0.03;
  c.fillStyle = "#6a4a30"; c.beginPath(); c.ellipse(x, y - s * 0.55 + b, s * 0.5, s * 0.2, 0, 0, TAU); c.fill();
  c.fillRect(x + s * 0.34, y - s * 0.85 + b, s * 0.14, s * 0.32); c.beginPath(); c.ellipse(x + s * 0.5, y - s * 0.86 + b, s * 0.16, s * 0.08, -0.4, 0, TAU); c.fill();
  c.strokeStyle = "#4a3220"; c.lineWidth = s * 0.07; c.beginPath(); for (const dx of [-0.32, -0.2, 0.2, 0.32]) { c.moveTo(x + dx * s, y - s * 0.45 + b); c.lineTo(x + dx * s + Math.sin(t * 8 + dx * 9) * s * 0.06, y); } c.stroke();
  soldier(c, x, y - s * 0.32 + b, s * 0.85, col, "osm", t, 0, { ata: true });
}
export function cannon(c, x, y, s) {
  c.fillStyle = "#3a3a3e"; c.save(); c.translate(x, y - s * 0.45); c.rotate(-0.18); c.fillRect(-s * 0.2, -s * 0.12, s * 0.95, s * 0.24); c.restore();
  c.strokeStyle = "#5a4028"; c.lineWidth = s * 0.1; c.beginPath(); c.arc(x, y - s * 0.25, s * 0.25, 0, TAU); c.stroke();
}
// tuğ: direk, altın alem ve sallanan at kılı
export function tug(c, x, y, h, t) {
  c.strokeStyle = "#5a3a22"; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke();
  c.fillStyle = "#e0b64a"; c.beginPath(); c.arc(x, y - h - 3, 3.2, 0, TAU); c.fill();
  const sw = Math.sin(t * 2) * 3;
  for (let j = 0; j < 3; j++) { c.fillStyle = j === 1 ? "#7a1c14" : "#2a1a12"; c.beginPath(); c.moveTo(x - 4, y - h + 2 + j * 7); c.quadraticCurveTo(x + sw, y - h + 14 + j * 7, x - 5 + sw, y - h + 20 + j * 7); c.quadraticCurveTo(x + 5 + sw, y - h + 14 + j * 7, x + 4, y - h + 2 + j * 7); c.fill(); }
}
// kalyon: yüksek kıçlı küreksiz gövde, top lombarları, rüzgârla şişmiş kare yelkenler, kırmızı sancak
export function galleon(c, x, y, s, col, t, dir) {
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
export function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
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
