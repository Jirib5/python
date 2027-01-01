// Yazılar (2.72): kapıların, çini kuşaklarının, mühürlerin ve mektupların yazısı okunur Türkçedir; İngilizce oyunda İngilizce yazar.
// Yazı kutusuna sığdırılır ve ortalanır. Kutu genişse iki ucuna ince yaldız dal konur, dar ve yüksekse söz iki üç satıra bölünür.
// Duvar resmi aynada boyanıyorsa (sol duvar: mimari.js yanYuz, c.ters) söz kendi ortasında geri çevrilir, hep düz okunur.
import { _t } from "./i18n.js";
// Listede olmayan söz olduğu gibi yazılır: hat(c, _t("Orta Kapı"), …)
export const HAT = {
  adl: _t("Adalet mülkün temelidir"), insan: _t("İnsanı yaşat ki devlet yaşasın"), halk: _t("Halka hizmet Hakk'a hizmettir"), kapi: _t("Hayırlı kapılar açılsın"), su: _t("Su gibi aziz ol"), ilim: _t("İlim ilim bilmektir"),
  saadet: _t("Saadet Kapısı"), orta: _t("Orta Kapı"), ocak: _t("Yeniçeri Ocağı"), sifa: _t("Dertlere derman"), tophane: _t("Tophane"), adalet: _t("Adalet"), merhamet: _t("Merhamet"), usta: _t("Ali Usta döktü"),
  // padişahın gizli emri (filmsaray.js) · Murad'ın mektubu (filmkavga.js) · divanın kararı (filmkavga3.js): el yazısı
  emir1: _t("Bu yazım eline geçince"), emir2: _t("kimseye bildirme,"), emir3: _t("dediğimi aynen yap."),
  mrd0: _t("Kardeşim,"), mrd1: _t("Babam nereye gitti?"), mrd2: _t("Öğrendiğini yalnız bana yaz."), mrd3: _t("Başkasına söylersen bilirim."), mrd4: "Murad",
  karar1: _t("Divanın kararıdır"), karar2: _t("Vezirler toplandı, konuştu"), karar3: _t("ve söz birliğine vardı."), karar4: _t("Bu kâğıt mühürle onaylandı.") };
const EL = /^(emir|mrd|karar[2-4])/, AILE = '"Cormorant Garamond", Georgia, "Times New Roman", serif', DUZ = "600 60px " + AILE, ELY = "italic 500 60px " + AILE;
const olcu = {}, sonra = []; let istendi = false;
export const hatSonra = f => { sonra.push(f); };   // yazı tipi inince: saklanmış resimler yeniden boyansın
// sözü n satıra böler: en uzun satır olabildiğince kısa
function bol(m, n) { const K = m.split(" "); if (n === 1) return [m]; if (K.length < n) return null; let iyi = null; const dene = (i, L) => { if (L.length === n - 1) { const Q = [...L, K.slice(i).join(" ")], e = Math.max(...Q.map(s => s.length)); if (!iyi || e < iyi[0]) iyi = [e, Q]; return; } for (let j = i + 1; j <= K.length - (n - 1 - L.length); j++) dene(j, [...L, K.slice(i, j).join(" ")]); }; dene(0, []); return iyi[1]; }
const ADIM = 47, TEK = 50;   // 60 piksellik yazıda satır aralığı ve tek satırın boyu
// uçtaki yaldız dal: kıvrım, iki yaprak, beş yapraklı çiçek. x: yazıya yakın uç · d: yön · u: boy
function dal(c, x, y, u, d, r) {
  c.save(); c.translate(x, y); c.scale(d * u, u); c.strokeStyle = c.fillStyle = r; c.lineCap = "round"; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0.22, -0.2, 0.44, 0.2, 0.68, 0); c.stroke();
  for (const [a, k] of [[0.14, -1], [0.42, 1]]) { c.beginPath(); c.moveTo(a, k * 0.07); c.quadraticCurveTo(a + 0.06, k * 0.27, a + 0.25, k * 0.27); c.quadraticCurveTo(a + 0.18, k * 0.09, a, k * 0.07); c.fill(); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; c.beginPath(); c.arc(0.84 + Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.075, 0, 7); c.fill(); } c.restore();
}
// x, y: kutunun ortası · en, boy: yazının sığacağı alan (sahne birimi)
export function hat(c, ad, x, y, en, boy, renk = "#E8C27A") {
  const m = HAT[ad] || ad.trim(); if (!m) return; const el = EL.test(ad), f = el ? ELY : DUZ;
  if (!istendi) { istendi = true; try { Promise.all([DUZ, ELY].map(q => document.fonts.load(q, "ğİş"))).then(() => { for (const k in olcu) delete olcu[k]; for (const g of sonra) g(); }, () => {}); } catch (e) { /* yazı tipi sonradan gelirse telefonunki kullanılır */ } }
  c.save(); c.font = f; c.direction = "ltr"; c.textAlign = "center"; c.textBaseline = "alphabetic"; const O = olcu[f + m] ||= {}; let S = null;
  for (let n = 1; n < 4; n++) { O[n] ??= (L => L && [L, Math.max(...L.map(s => c.measureText(s).width))])(bol(m, n)); if (!O[n]) break; const q = Math.min(en / O[n][1], boy / ((n - 1) * ADIM + TEK)); if (!S || q > S[0] * 1.3) S = [q, ...O[n], n]; }
  const [q, L, W, n] = S, T = c.getTransform(), ters = T.a * T.d - T.b * T.c < 0 !== !!c.ters; c.translate(x, y); c.scale(ters ? -q : q, q); c.fillStyle = renk; L.forEach((s, i) => c.fillText(s, 0, (i - (n - 1) / 2) * ADIM + 17));
  const bos = (en / q - W) / 2; if (!el && n === 1 && bos > 34) { const u = Math.min(bos - 12, 74); for (const d of [-1, 1]) dal(c, d * (W / 2 + 12), 0, u, d, renk); }
  c.restore();
}
