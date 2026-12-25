// Şifre çarkı (2.30): adamın olan yabancı saraydan yılda bir resimli şifreyle mektup gelir. Pirinç çarkın dış halkasında işaretler, içinde resimler var.
//  Mektubun ilk işareti açık gelir: halkayı çevirip o işareti kendi resminin üstüne getirirsin, sonra ötekileri çarktan okuyup resmine dokunursun.
//  Üç mektuptan sonra yol zorlaşır: işaretlerin arasındaki okun gösterdiği kadar diş çevirmek gerekir (KAY).
// Kayıt: g.court.ist.sif = { c: ülke, k: konu, at: ay, tohum }, sifN: çözülen, sifNe: sıradaki ay.
import { _t } from "./i18n.js";
import { sira } from "./varyant.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { simgeCiz } from "./simge.js";
import { monthIdx } from "./realm.js";
import { COUNTRIES } from "./world.js";
import { courtFx as fx, T, grow, alivePashas, PASHAS } from "./court.js";
import { devlet, sifat } from "./ek.js";
import { SPY, ensureIst } from "./istihbarat.js";
import { azHareket, k01, cik } from "./canli.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";

const TAU = Math.PI * 2, N = 10, DIS = TAU / N;
const RES = ["goz", "gemi", "kilic", "tac", "kese", "basak", "yatak", "cekic", "at", "mektup"];
const adi = c => devlet(COUNTRIES[c].name), kisa = c => sifat(COUNTRIES[c].short);
const pl = (g, v) => { g.court.plot = clamp((g.court.plot || 0) + v, 0, 100); };
const ambar = (g, v) => { const M = g.court.mev; if (M && M.ambar != null) M.ambar = Math.max(0, M.ambar + v); };
const ag = (g, c, v) => { const I = ensureIst(g); I.net[c] = clamp((I.net[c] || 0) + v, 0, 3); };
const san = (g, k, b, a = 0.25, u = 0.85) => clamp(b + T(g, k) / 250, a, u);
const kuskun = g => alivePashas(g).slice().sort((a, b) => g.court.p[a].sad - g.court.p[b].sad)[0];

// r: ilk işaretten sonra gelen üç resim. s(g, c): çözülünce açılan sahne
const KONU = [
  { r: ["gemi", "kilic", "yatak"], nes: "gemi", bg: "liman", who: ["casus", "reis"], t: _t("Gece gelecek gemiler"),
    x: c => _t`Gemi, kılıç, gece: ${adi(c)} karanlıkta limanlarından birini basacak. Gününü bilen iki kişi var: onlar ve sen.`,
    adv: ["casus", _t("Kaptanı içkiyi seviyor hünkârım, denizi değil. Tuzağı görmez.")],
    ch: (g, c) => [
      { t: _t("Limanı boş göster, içeride bekle"), main: true, chance: san(g, "cesaret", 0.45), fx: (g, ok) => { if (ok) { fx.pres(g, 5); fx.gold(g, 6); fx.rel(g, c, -6); const f = (g.fleets || []).filter(q => q.o === "osm").sort((a, b) => b.n - a.n)[0]; if (f) f.n += 3; return _t("Gemiler sessizce girdi, zincir arkalarından kapandı. Sabah tersanede üç yeni kadırga vardı."); } fx.mor(g, -0.03); return _t("Bir köpek havladı. Gemiler kapıdan döndü, tuzak boş kaldı."); } },
      { t: _t("Kaleye haber sal"), vezir: true, fx: g => { fx.pres(g, 1); return _t("Burçlarda bin meşale yandı. Gemiler uzaktan bakıp geri döndü."); } },
      { t: _t("Mektubu elçinin önüne koy"), fx: g => { fx.rel(g, c, -4); fx.pres(g, 3); return _t("Elçi kendi şifresini senin elinde görünce rengi attı. Baskın hiç yapılmadı."); } } ] },
  { r: ["kilic", "tac", "yatak"], nes: "fener", bg: "gece", who: ["casus", "bostanci"], t: _t("Yastığın altındaki hançer"),
    x: c => _t`Kılıç, taç, yatak: saraya bir katil girdi; parasını ${adi(c)} ödemiş. Adı yok, ama hangi gece geleceği yazıyor.`,
    adv: ["bostanci", _t("Ben burada nöbetteyim hünkârım. Ama siz yine de kılıçla yatın.")],
    ch: g => [
      { t: _t("Yatağa minder koy, perdenin ardında bekle"), main: true, chance: san(g, "cesaret", 0.5), fx: (g, ok) => { if (ok) { pl(g, -12); fx.pres(g, 4); return _t("Hançer mindere saplandı. Kapıyı kapatan sendin."); } pl(g, 4); return _t("Perde kıpırdadı, katil pencereden atladı. Hançeri yastıkta kaldı."); } },
      { t: _t("Kapılara bostancı dik"), vezir: true, cost: 4, fx: g => { pl(g, -6); return _t("O gece kimse gelmedi. Sabah bahçede bırakılmış bir ip merdiven bulundu."); } },
      { t: _t("O gece başka odada yat"), fx: g => { pl(g, -2); return _t("Rahat uyudun. Katil boş odayı görünce sarayda sızıntı olduğunu anladı."); } } ] },
  { r: ["kese", "mektup", "tac"], nes: "kese", bg: "gece", who: ["casus"], t: _t("Divandan biri para alıyor"),
    x: (c, g) => _t`Kese, mektup, taç: ${kisa(c)} altını divandan birinin konağına gidiyor. Tarif ettikleri adam ${PASHAS[kuskun(g)] ? PASHAS[kuskun(g)].name : _t("bir vezir")}.`,
    adv: ["casus", _t("Kese bende değil hünkârım. Baştan söyleyeyim.")],
    ch: (g, c) => [
      { t: _t("Onu çağır, mektubu önüne koy"), main: true, chance: san(g, "ikna", 0.5), fx: (g, ok) => { const p = kuskun(g); if (ok) { if (p) fx.sad(g, p, 22); pl(g, -8); return _t("Dizlerinin üstüne çöktü. Artık o altınla senin için çalışıyor."); } if (p) fx.sad(g, p, -12); return _t("\"Bu yazı düşmanın tuzağı!\" dedi. Haklı da olabilirdi; ikiniz de unutmayacaksınız."); } },
      { t: _t("Altını yolda durdur"), fx: g => { fx.gold(g, 8); pl(g, -3); return _t("Katırın heybesi hazineye boşaldı. Kimse şikâyete gelmedi."); } },
      { t: _t("Sus, konağı izlet"), vezir: true, fx: g => { pl(g, -6); return _t("Üç gece içinde kapıyı çalan herkesin adı yazıldı."); } } ] },
  { r: ["tac", "gemi", "kese"], nes: "gerdanlik", bg: "divan", who: ["casus"], t: _t("Haber verilmeyen düğün"), kral: 1,
    x: c => _t`Taç, gemi, kese: ${adi(c)} bir prensesi çeyiziyle gemiye bindiriyor. Bu düğün olursa sana karşı iki ordu tek sofrada oturacak.`,
    adv: ["casus", _t("Çeyiz listesini de ele geçirdim. Kırk yastık! Kim kırk yastıkta yatar?")],
    ch: (g, c) => [
      { t: _t("Damada gelinin sahte mektubunu yolla"), main: true, chance: san(g, "ikna", 0.45), fx: (g, ok) => { if (ok) { fx.pres(g, 4); g.c[c].unrest = clamp(g.c[c].unrest + 0.05, 0, 0.6); return _t("Damat mektubu okudu, yüzüğü denize attı. İki saray birbirine küstü."); } fx.rel(g, c, -8); return _t("Gelin yazıyı görünce güldü: \"Ben adımı böyle yazmam.\" Düğün yapıldı."); } },
      { t: _t("Düğüne en ağır hediyeyi sen yolla"), cost: 7, fx: g => { fx.rel(g, c, 14); return _t("Hediyeni görünce müzik durdu. Gelin kolyeni takıp dans etti."); } },
      { t: _t("Karışma"), vezir: true, fx: g => { fx.rel(g, c, 2); return _t("Düğün oldu. Haberin olduğunu bir sen biliyorsun."); } } ] },
  { r: ["basak", "yatak", "at"], nes: "ekmek", bg: "sehir", who: ["casus", "nambar"], t: _t("Boş ambarlar"),
    x: c => _t`Başak, uyku, at: ${adi(c)} ambarlarının boşaldığını herkesten saklıyor. Atları bile saman yemiyor.`,
    adv: ["nambar", _t("Ambarımız dolu hünkârım. Verirsek kışın biz kemer sıkarız.")],
    ch: (g, c) => [
      { t: _t("Buğdayı pahalıya sat"), main: true, fx: g => { ambar(g, -0.8); fx.gold(g, 12); return _t("Gemiler dolu gitti, sandıklar dolu döndü. Pazarlık bile etmediler."); } },
      { t: _t("Buğdayı hediye yolla"), fx: g => { ambar(g, -0.6); fx.rel(g, c, 18); fx.pres(g, 3); return _t("Çuvalların üstünde tuğran vardı. O kış oradaki çocuklar adını öğrendi."); } },
      { t: _t("Bekle, açlık işini yapsın"), vezir: true, fx: g => { const q = g.c[c]; q.unrest = clamp(q.unrest + 0.1, 0, 0.6); q.gold = Math.max(0, q.gold * 0.9); return _t("Kış bitmeden fırınların önünde kavga çıktı."); } } ] },
  { r: ["cekic", "kilic", "mektup"], nes: "harita", bg: "divan", who: ["casus", "mimar"], t: _t("Yeni topun resmi"),
    x: c => _t`Çekiç, kılıç, mektup: ${adi(c)} iki kat uzağa atan bir top döküyor. Adamın resmini bir gecede kopya etmiş; aslı hâlâ masalarında.`,
    adv: ["mimar", _t("Bu çizim yanlış değilse, bizimkiler artık sadece gürültü yapıyor.")],
    ch: (g, c) => [
      { t: _t("Resmi Tophane'ye ver"), main: true, cost: 5, fx: g => { fx.mor(g, 0.05); fx.pres(g, 2); return _t("Ustalar bir hafta uyumadı. İlk atışta karşı kıyının camları titredi."); } },
      { t: _t("Resmi boz, geri yerine koydur"), chance: san(g, "zeka", 0.5), fx: (g, ok) => { if (ok) { for (const a of g.armies) if (a.o === c) a.mor = clamp(a.mor - 0.1, 0.1, 1); fx.pres(g, 2); return _t("Bir çizgiyi parmak kadar kaydırdın. İlk denemede top kendi arabasını parçaladı."); } ag(g, c, -1); return _t("Çizimi yerine koyarken yakalandı. Adamından bir daha haber gelmedi."); } },
      { t: _t("Resmi düşmanlarına sat"), vezir: true, fx: g => { fx.gold(g, 7); fx.rel(g, c, -5); return _t("Aynı resim aynı gün üç ayrı saraya satıldı."); } } ] },
  { r: ["tac", "yatak", "mektup"], nes: "fener", bg: "gece", who: ["casus", "hekim"], t: _t("Kimsenin bilmediği hastalık"), kral: 1,
    x: c => _t`Taç, yatak, mektup: ${adi(c)} tahtında oturan aylardır yataktan kalkmıyor. Pencereden halka el sallayan, ona benzeyen bir oyuncuymuş.`,
    adv: ["hekim", _t("Hastaya düşmanlık olmaz hünkârım. İzin verin, gideyim.")],
    ch: (g, c) => [
      { t: _t("Hekimini gizlice yolla"), main: true, cost: 3, fx: g => { fx.rel(g, c, 16); fx.pres(g, 2); return _t("Hekim üç hafta sonra döndü. Cebinde tek satır vardı: \"Borcum var.\""); } },
      { t: _t("Oyuncuyu satın al"), cost: 8, chance: san(g, "ikna", 0.4), fx: (g, ok) => { if (ok) { ag(g, c, 1); fx.pres(g, 3); return _t("Artık pencereden el sallayan adam ne derse sen de duyuyorsun."); } fx.rel(g, c, -8); return _t("Oyuncu parayı aldı, sonra her şeyi anlattı."); } },
      { t: _t("Sınıra asker yığ"), vezir: true, fx: g => { fx.rel(g, c, -8); fx.mor(g, 0.03); fx.gold(g, 4); return _t("Yatağın başındakiler telaşla altın yolladı. Nedenini söylemediler, sen de sormadın."); } } ] },
  { r: ["goz", "mektup", "kese"], nes: "mektup", bg: "gece", who: ["casus"], t: _t("İki yüzlü adam"),
    x: c => _t`Göz, mektup, kese: bu mektup sana yazılmamış. Adamın ${adi(c)} için de seni dinliyormuş; yanlışlıkla iki zarfı karıştırmış.`,
    adv: ["casus", _t("Hünkârım… o zarf size gelmeyecekti.")],
    ch: (g, c) => [
      { t: _t("Ona yalan haber taşıt"), main: true, chance: san(g, "zeka", 0.5), fx: (g, ok) => { if (ok) { for (const a of g.armies) if (a.o === c) a.mor = clamp(a.mor - 0.08, 0.1, 1); pl(g, -5); fx.pres(g, 3); return _t("Olmayan bir ordunun yolunu beklediler. Üç ay boyunca, yağmurda."); } ag(g, c, -1); return _t("Yalanı fark ettiler. Adamın iki maaşını da kaybetti."); } },
      { t: _t("Parasını iki katına çıkar"), cost: 6, fx: g => { ag(g, c, 1); return _t("\"Artık tek gözüm var hünkârım, o da sizin.\" İnanmak sana kalmış."); } },
      { t: _t("Kov"), vezir: true, fx: g => { ag(g, c, -1); pl(g, -7); return _t("Adam kapıdan çıkarken iki kez eğildi. Alışkanlık."); } } ] },
];

// ---------- ay: adamın olan bir saraydan yeni mektup
export function sifreMonth(g) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed) return; const I = ensureIst(g), now = monthIdx(g);
  if (I.sif) { if (now - I.sif.at > 5 || !g.c[I.sif.c] || !g.c[I.sif.c].alive) { I.sif = null; I.sifNe = now + 4; } return; }
  const A = SPY.filter(c => (I.net[c] || 0) > 0 && g.c[c] && g.c[c].alive); if (!A.length) return; if (I.sifNe == null) I.sifNe = now + 1; if (now < I.sifNe) return;
  const c = A[Math.floor(Math.random() * A.length)]; let k = sira(g, "sifre", KONU.length); while (c === "ven" && KONU[k].kral) k = sira(g, "sifre", KONU.length);   // Venedik'te taht da prenses de yok
  I.sif = { c, k, at: now, tohum: 1 + Math.floor(Math.random() * 9999) }; I.sifNe = now + 10;
}
export const sifreVar = g => { const I = g.court && g.court.ist; return I && I.sif && g.c[I.sif.c] ? I.sif : null; };
export const sifreAd = g => COUNTRIES[sifreVar(g).c].short;
// r: true çözüldü · false yandı · null sonra. Dönen: { scene } ya da { text }
export function sifreYaz(g, r) {
  const I = ensureIst(g), s = I.sif; if (!s || r == null) return {}; I.sif = null; I.sifNe = monthIdx(g) + 9 + Math.floor(Math.random() * 4);
  if (!r) return { text: _t("Mektup mumda yandı. Adamın şifreyi değiştirecek; yenisi gelecek yıl.") };
  I.sifN = (I.sifN || 0) + 1; grow(g, "zeka", 0.4); const K = KONU[s.k]; return { scene: { bg: K.bg, t: K.t, who: K.who, nes: K.nes, x: K.x(s.c, g), adv: [K.adv], ch: K.ch(g, s.c) } };
}

// ---------- çizim: on işaret, yazısız
function isaret(c, n, x, y, s, r, k = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = r; c.lineWidth = 0.2 * k; c.lineCap = c.lineJoin = "round"; const L = Q => { c.beginPath(); Q.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); }, H = (a, b, q, d) => { c.beginPath(); c.arc(a, b, q, 0, TAU); d ? c.fill() : c.stroke(); };
  if (n === 0) { c.beginPath(); c.arc(0, 0, 0.85, 0.7, TAU - 0.7); c.arc(0.42, 0, 0.62, TAU - 1.05, 1.05, true); c.closePath(); c.fill(); }
  else if (n === 1) { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; L([[-Math.sin(a) * 0.85, -Math.cos(a) * 0.85], [Math.sin(a) * 0.85, Math.cos(a) * 0.85]]); } }
  else if (n === 2) { L([[0, -0.8], [0.8, 0.65], [-0.8, 0.65], [0, -0.8]]); }
  else if (n === 3) { H(0, 0, 0.75); H(0, 0, 0.24, 1); }
  else if (n === 4) { L([[-0.85, -0.35], [-0.3, 0.45], [0.25, -0.35], [0.85, 0.45]]); }
  else if (n === 5) { L([[0, -0.85], [0.7, 0], [0, 0.85], [-0.7, 0], [0, -0.85]]); L([[-0.7, 0], [0.7, 0]]); }
  else if (n === 6) { H(-0.55, 0.45, 0.24, 1); H(0.55, 0.45, 0.24, 1); H(0, -0.5, 0.24, 1); }
  else if (n === 7) { L([[0, 0.85], [0, -0.8]]); L([[-0.6, -0.15], [0, -0.8], [0.6, -0.15]]); L([[-0.45, 0.85], [0.45, 0.85]]); }
  else if (n === 8) { H(0, -0.4, 0.4); L([[0, 0], [0, 0.85]]); L([[-0.5, 0.42], [0.5, 0.42]]); }
  else { L([[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]]); }
  c.restore();
}
const olcu = O => O.b[1] > O.b[0] ? { X: 180, Y: 424, R: 162, k: [16, 82, 328, 132] } : { X: 178, Y: 196, R: 152, k: [352, 92, 272, 148] };
const KAG = {}; // kâğıdın lekeleri bir kez
const hucre = (O, i) => { const [x, y, w, h] = olcu(O).k; return [x + w * (i + 0.5) / 4, y + h * 0.36, y + h * 0.75]; };
// halkanın kaç diş döndüğü (en yakın tam diş)
const dis = O => ((Math.round(O.a / DIS) % N) + N) % N;
const Y = {
  kur(O) {
    const s = O.esya; if (!O.sira) { let z = s.tohum; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd(); O.sira = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [O.sira[i], O.sira[j]] = [O.sira[j], O.sira[i]]; }
      const kay = 2 + Math.floor(rnd() * 7); O.adim = s.zor ? [0, 1, 1 + Math.floor(rnd() * 2), 1] : [0, 0, 0, 0]; O.met = ["goz", ...KONU[s.k].r].map(q => RES.indexOf(q)); let t = kay; O.isa = O.met.map((m, i) => { t += O.adim[i]; return O.sira[(((m - t) % N) + N) % N]; }); O.kay = kay; O.acik = 1; O.can = 3; O.a = 0; O.hed = 0; O.yan = -9; O.tak = -9; }
  },
  // i. dişte duran işaret: halka saat yönünde döndükçe işaretler de döner
  yer(O, x, y) { const q = olcu(O), dx = x - q.X, dy = y - q.Y; return { r: Math.hypot(dx, dy) / q.R, a: Math.atan2(dy, dx) }; },
  bas(O, x, y) { const p = Y.yer(O, x, y); if (p.r > 1.12) { O.el = null; return; } O.el = { p, a0: O.a, x, y, mov: false }; },
  oyna(O, x, y) { const E = O.el; if (!E) return; if (!E.mov && Math.hypot(x - E.x, y - E.y) < 8) return; E.mov = true; const p = Y.yer(O, x, y); let d = p.a - E.p.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; E.p = p; const once = Math.round(O.a / DIS); O.a += d; O.hed = null; if (Math.round(O.a / DIS) !== once) sound("tik"); },
  birak(O, x, y) {
    const E = O.el; O.el = null; if (!E) return; if (E.mov) { O.hed = Math.round(O.a / DIS) * DIS; if (!O.bul && dis(O) === O.kay) { O.bul = 1; O.soz = [_t("Buluştu! Parlayan işaretin altındaki resme dokun."), O.t + 1.6]; sound("chime"); } return; } const p = E.p; if (p.r < 0.32 || p.r > 0.72 || O.t - O.tak < 0.5) return;
    const m = ((Math.round((p.a + Math.PI / 2) / DIS) % N) + N) % N; if (m === O.met[O.acik]) { O.acik++; O.tak = O.t; O.son1 = m; sound("tamam"); if (O.acik === 4) { sound("chime"); O.bit(true); } } else { O.can--; O.yan = O.t; O.yanM = m; sound("hit"); if (O.can <= 0) O.bit(false); else O.soz = [_t("Tutmadı. Halkaya bir daha bak."), O.t]; }
  },
  ipucu(O) { const q = olcu(O), r = q.R * 0.88, a = -2.3; return [[q.X + Math.cos(a) * r, q.Y + Math.sin(a) * r], [q.X + Math.cos(a + 1.3) * r, q.Y + Math.sin(a + 1.3) * r]]; },
  ciz(c, O, t) {
    const q = olcu(O), { X, Y: YY, R } = q, dur = azHareket(); if (O.hed != null) { O.a += (O.hed - O.a) * 0.25; if (Math.abs(O.hed - O.a) < 0.002) O.a = O.hed; }
    const V = c.createRadialGradient(O.b[0] / 2, O.b[1] / 2, 80, O.b[0] / 2, O.b[1] / 2, 460); V.addColorStop(0, "rgba(10,4,8,0)"); V.addColorStop(1, "rgba(8,2,8,.85)"); c.fillStyle = V; c.fillRect(-900, -900, 2600, 2600);
    // mektup
    const [kx, ky, kw, kh] = q.k; isik(c, kx + kw / 2, ky + kh / 2, kw * 0.8, "255,180,80", 0.28 + (dur ? 0 : 0.03 * Math.sin(t * 9))); const yan = O.son && !O.ok ? k01((t - O.son) / 1.2) : 0; c.save(); c.globalAlpha = 1 - yan; kutu(c, "rgba(0,0,0,.45)", kx + 5, ky + 7, kw, kh, 5); kutu(c, dusey(c, ["#f2e2b8", "#d8bf86"], ky, ky + kh), kx, ky, kw, kh, 5); for (let i = 0; i < 9; i++) { const L = KAG[i] || (KAG[i] = [Math.random(), Math.random(), 4 + Math.random() * 12]); oval(c, "rgba(140,90,40,.1)", kx + 12 + L[0] * (kw - 24), ky + 12 + L[1] * (kh - 24), L[2]); }
    oval(c, "#7a1018", kx + kw - 18, ky + 2, 12); oval(c, "#c8283a", kx + kw - 18, ky, 10.5); simgeCiz(c, "goz", kx + kw - 18, ky, 14, "#ffd0b0");
    for (let i = 0; i < 4; i++) { const [x, y1, y2] = hucre(O, i), son = !O.son && O.bul && i === O.acik; if (son) { isik(c, x, y1, 44, "255,150,40", 0.5 + (dur ? 0 : 0.2 * Math.sin(t * 5))); } isaret(c, O.isa[i], x, y1, 19, i < O.acik ? "#8a6a44" : "#4a1c08"); c.strokeStyle = "rgba(90,40,10,.55)"; c.lineWidth = 1.6; c.setLineDash(i < O.acik ? [] : [5, 4]); c.beginPath(); c.roundRect(x - 23, y2 - 23, 46, 46, 8); c.stroke(); c.setLineDash([]);
      if (i < O.acik) { const z = i === O.acik - 1 && O.acik > 1 ? 1 + 0.6 * (1 - cik(k01((t - O.tak) / 0.4))) : 1; kutu(c, "rgba(122,24,32,.9)", x - 23, y2 - 23, 46, 46, 8); simgeCiz(c, RES[O.met[i]], x, y2, 34 * z, "#ffe9b0"); }
      if (O.adim[i]) { const xx = x - kw / 8, yy = y1 + 2; c.strokeStyle = "#a81c2c"; c.lineWidth = 2.4; c.beginPath(); c.arc(xx, yy, 8, -2.6, 0.5); c.stroke(); cokgen(c, "#a81c2c", [[xx + 12, yy + 1], [xx + 3, yy + 3], [xx + 8, yy + 11]]); for (let j = 0; j < O.adim[i]; j++) oval(c, "#a81c2c", xx + (j - (O.adim[i] - 1) / 2) * 7, yy + 19, 2.6); } }
    c.restore(); if (yan) for (let i = 0; i < 8; i++) oval(c, i % 2 ? `rgba(255,150,40,${1 - yan})` : `rgba(255,220,120,${1 - yan})`, kx + kw * (i + 0.5) / 8, ky + kh * (1 - yan) + Math.sin(t * 9 + i) * 5, 11, 20);
    if (O.soz && t - O.soz[1] < 1.8) { c.save(); c.globalAlpha = k01((O.soz[1] + 1.8 - t) * 3); c.font = `700 ${O.b[1] > O.b[0] ? 16 : 15.5}px "Cormorant Garamond", Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#ffe9b0"; c.strokeStyle = "rgba(0,0,0,.8)"; c.lineWidth = 4; c.strokeText(O.soz[0], kx + kw / 2, ky - 15); c.fillText(O.soz[0], kx + kw / 2, ky - 15); c.restore(); }
    // canlar: üç mum
    for (let i = 0; i < 3; i++) { const x = kx + kw / 2 + (i - 1) * 30, y = ky + kh + (O.b[1] > O.b[0] ? 24 : 40), v = i < O.can; kutu(c, "#efe0c0", x - 5, y, 10, 20, 3); if (v) { isik(c, x, y - 7, 24, "255,180,70", 0.6); oval(c, "#ff9a28", x + (dur ? 0 : Math.sin(t * 11 + i)), y - 8, 4, 8); oval(c, "#fff4b8", x, y - 6, 2, 4.5); } else if (t - O.yan < 1.5 && i === O.can) oval(c, "rgba(200,190,190,.5)", x, y - 8 - (t - O.yan) * 16, 4 + (t - O.yan) * 5); }
    // çark: dış halka döner, içi durur
    oval(c, "rgba(0,0,0,.5)", X + 5, YY + 9, R * 1.04); const g1 = c.createRadialGradient(X - R * 0.4, YY - R * 0.5, 10, X, YY, R * 1.1); g1.addColorStop(0, "#ffe9a0"); g1.addColorStop(0.45, "#d8a83c"); g1.addColorStop(1, "#8a5a14"); oval(c, g1, X, YY, R); for (let i = 0; i < N * 2; i++) { const a = O.a + i * DIS / 2 - Math.PI / 2 + DIS / 4; oval(c, "#b07a20", X + Math.cos(a) * R * 1.0, YY + Math.sin(a) * R * 1.0, 6.5); oval(c, "#f0c860", X + Math.cos(a) * R * 1.0 - 1, YY + Math.sin(a) * R * 1.0 - 1.5, 4); }
    oval(c, "#3a1a10", X, YY, R * 0.955); const g2 = c.createRadialGradient(X, YY, R * 0.6, X, YY, R * 0.95); g2.addColorStop(0, "#c89434"); g2.addColorStop(0.5, "#f4d27a"); g2.addColorStop(1, "#b8822a"); oval(c, g2, X, YY, R * 0.935);
    for (let i = 0; i < N; i++) { const a = O.a + i * DIS - Math.PI / 2, b = a + DIS / 2; ciz(c, "rgba(90,50,10,.55)", 1.4, [[X + Math.cos(b) * R * 0.74, YY + Math.sin(b) * R * 0.74], [X + Math.cos(b) * R * 0.93, YY + Math.sin(b) * R * 0.93]]); const n = O.sira[i], x = X + Math.cos(a) * R * 0.84, y = YY + Math.sin(a) * R * 0.84, ak = !O.son && O.bul && O.isa[O.acik] === n, ilk = O.acik === 1 && O.isa[0] === n && !O.son; if (ak) { oval(c, "rgba(255,120,30,.85)", x, y, 16.5); oval(c, "#fff0c0", x, y, 14); } else if (ilk) { oval(c, "rgba(60,120,70,.9)", x, y, 16.5); oval(c, "#e4f4d0", x, y, 14); } isaret(c, n, x, y, 10.5, "#4a1c08", 1.15); }
    oval(c, "#2a0e10", X, YY, R * 0.735); const g3 = c.createRadialGradient(X, YY - 20, 10, X, YY, R * 0.72); g3.addColorStop(0, "#8a2a34"); g3.addColorStop(1, "#4a1018"); oval(c, g3, X, YY, R * 0.715);
    for (let i = 0; i < N; i++) { const a = i * DIS - Math.PI / 2, b = a + DIS / 2, x = X + Math.cos(a) * R * 0.54, y = YY + Math.sin(a) * R * 0.54; ciz(c, "rgba(232,194,122,.35)", 1.2, [[X + Math.cos(b) * R * 0.36, YY + Math.sin(b) * R * 0.36], [X + Math.cos(b) * R * 0.71, YY + Math.sin(b) * R * 0.71]]); const yv = t - O.yan < 0.5 && O.yanM === i, dv = t - O.tak < 0.6 && O.son1 === i, crib = O.acik === 1 && i === O.met[0]; if (yv || dv || crib) oval(c, yv ? "rgba(255,60,40,.7)" : crib ? "rgba(90,170,100,.6)" : "rgba(255,220,120,.7)", x, y, 21); simgeCiz(c, RES[i], x + (yv ? Math.sin(t * 60) * 3 : 0), y, 31, "#ffe9b0"); }
    oval(c, "#5a2a10", X, YY, R * 0.33); oval(c, g1, X, YY, R * 0.3); oval(c, "#7a4a10", X, YY, R * 0.23); isaret(c, 0, X - 2, YY, R * 0.14, "#ffe9a0");
  },
};
// mektubu aç; dönen: true / false / null
export function sifreAc(g) {
  const s = sifreVar(g); if (!s) return Promise.resolve(null); const n = ensureIst(g).sifN || 0;
  return masaOyunu(g, { tur: "sifre", esya: { ...s, zor: n >= 3 }, Y, zemin: true, sure: n >= 3 ? 100 : 80, bas: n >= 3 ? _t("Oka göre çevir, sonra oku") : _t("Halkayı çevir, yeşilleri buluştur"), iyi: _t("Çözüldü!"), kotu: _t("Mektup yandı"), cik: _t("Sonra") });
}
if (typeof window !== "undefined") window.__sf = { KONU, sifreMonth, sifreYaz, dis, RES };
