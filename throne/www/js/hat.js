// Hat levhaları: duvardaki yazılar uydurma çizgi değil, o devirde gerçekten asılan sözlerdir. Kutuya sığdırıp ortalar.
//   edeb  Edeb yâ Hû (selamlık kapısı)   ·   rabbi  Rabbi yessir velâ tuassir (mektepte derse bu duayla başlanır)
//   adl   El-adlü esâsü'l-mülk (adalet mülkün temelidir)   ·   besmele  hediyelik levha
//   huve, emir1–3  padişahın el yazısı: Hüve · Bu hatt-ı hümâyunum sana vâsıl oldukta · kimseye bildirmeyesin · mûcebince amel oluna
//   mrd0–4  Murad'ın mektubu (filmkavga.js): Birâderim · Babam nereye gitti · Öğrendiğini yalnız bana yaz · Başkasına söylersen bilirim · Murad
//   muzaffer  el-muzaffer dâimâ (tuğranın istifi)   ·   nisan1–5  ferman satırları: Nişân-ı şerîf-i âlîşân-ı sâmî-mekân-ı sultânî · ve tuğrâ-yı garrâ-yı cihân-sitân-ı hâkânî · nefeze bi'l-avni'r-rabbânî hükmü oldur ki · dîvân-ı hümâyûnum vezirleri müttefik olup · mühr-i hümâyûn ile memhûr kılınmıştır
//   bab   Yâ müfettiha'l-ebvâb, iftah lenâ hayra'l-bâb (ey kapıları açan, bize hayırlı kapıyı aç: saray kapıları)   ·   mulk  El-mülkü lillâh (çini kuşaklarda yinelenir)   ·   su  Ve cealnâ mine'l-mâi külle şey'in hayy (her canlıyı sudan yarattık: çeşme kitabeleri)
export const HAT = { edeb: "ادب يا هو", rabbi: "ربّ يسّر ولا تعسّر", adl: "العدل أساس الملك", besmele: "بسم الله", bab: "يا مفتّح الأبواب افتح لنا خير الباب", mulk: "الملك لله", su: "وجعلنا من الماء كلّ شيء حيّ",
  huve: "هو", emir1: "بو خطّ همايونم سكا واصل اولدقده", emir2: "كمسه‌يه بيلدرميه‌سين", emir3: "موجبنجه عمل اولنه",
  mrd0: "برادرم", mrd1: "بابام نره‌يه كيتدى", mrd2: "اوكرندككى يالكز بكا ياز", mrd3: "باشقه‌سنه سويلرسه‌ك بيلورم", mrd4: "مراد",
  muzaffer: "المظفّر دائما", nisan1: "نشان شريف عاليشان سامى مكان سلطانى", nisan2: "و طغراى غرّاى جهان ستان خاقانى", nisan3: "نفذ بالعون الربّانى حكمى اولدر كه", nisan4: "ديوان همايونم وزيرلرى متّفق اولوب", nisan5: "مهر همايون ايله ممهور قلنمشدر" };
const YAZI = '700 60px Amiri, "Noto Naskh Arabic", "Geeza Pro", "Scheherazade New", "Times New Roman", serif';
const olcu = {}, sonra = []; let istendi = false;
export const hatSonra = f => { sonra.push(f); };   // yazı tipi inince: saklanmış resimler yeniden boyansın
// x, y: kutunun ortası · en, boy: yazının sığacağı alan (sahne birimi)
export function hat(c, ad, x, y, en, boy, renk = "#E8C27A") {
  const m = HAT[ad]; if (!m) return;
  if (!istendi) { istendi = true; try { document.fonts.load(YAZI, m).then(() => { for (const k in olcu) delete olcu[k]; for (const f of sonra) f(); }, () => {}); } catch (e) { /* yazı tipi sonradan gelirse telefonunki kullanılır */ } }
  c.save(); c.font = YAZI; c.direction = "rtl"; c.textAlign = "center"; c.textBaseline = "alphabetic";
  const o = olcu[ad] ||= (r => { const s = r.actualBoundingBoxLeft || r.width / 2, g = r.actualBoundingBoxRight || r.width / 2, u = r.actualBoundingBoxAscent || 40, a = r.actualBoundingBoxDescent || 14; return { w: s + g, h: u + a, dx: (s - g) / 2, dy: (u - a) / 2 }; })(c.measureText(m));
  const q = Math.min(en / o.w, boy / o.h); c.translate(x, y); c.scale(q, q); c.fillStyle = renk; c.fillText(m, o.dx, o.dy); c.restore();
}
