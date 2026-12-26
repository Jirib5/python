// THRONE — adlara gelen Türkçe ekler ve İngilizce cümlede devlet adları.
// ek("Karayel", "i") → Karayel'i · ek("Kefe", "den") → Kefe'den · ek("Fransa Krallığı", "e") → Fransa Krallığı'na
// ek(1576, "e") → 1576'ya · ek("09:00", "de") → 09:00'da. İngilizcede ad aynen döner; cümleyi _t`…${ek(ad, "i")}…` şablonunun çevirisi kurar.
import { isEN, _t } from "./i18n.js";

const BIR = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const ON = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
// sayının okunuşundaki son söz: 1576 → altı, 1580 → seksen, 1600 → yüz
const sayi = n => n % 10 || !n ? BIR[n % 10] : n % 100 ? ON[n % 100 / 10] : n % 1000 ? "yüz" : "bin";
const okunus = s => { const t = /^(\d{1,2}):(\d\d)$/.exec(s), y = /\d+$/.exec(s); return t ? sayi(+t[2] || +t[1]) : y ? sayi(+y[0]) : s; };
// iyelikli adlarda araya n girer: Osmanlı Devleti'ne, Kırım Hanlığı'nda
const IYE = /(?:Devlet(?:i|leri)|Krallığı|Cumhuriyeti|Monarşisi|Çarlığı|Hanlığı|Sultanlığı|Prenslikleri|Eyaletleri|Beyliği|Bozkırı)$/;

export function ek(ad, hal) {
  ad = String(ad); if (isEN) return ad;
  const a = ad.replace(/\s*\([^)]*\)$/, ""), o = okunus(a), son = (o.match(/[aıoueiöüâîû]/gi) || ["e"]).pop().toLocaleLowerCase("tr");
  const A = /[aıouâû]/.test(son) ? "a" : "e", I = /[aıâ]/.test(son) ? "ı" : /[ouû]/.test(son) ? "u" : /[öü]/.test(son) ? "ü" : "i";
  const acik = /[aıoueiöüâîû]$/i.test(o), n = IYE.test(o), D = (n ? "n" : "") + (/[fstkçşhp]$/i.test(o) ? "t" : "d") + A, y = acik ? (n ? "n" : "y") : "";
  return a + "'" + { i: y + I, e: y + A, in: (acik ? "n" : "") + I + "n", de: D, den: D + "n", le: (acik ? "y" : "") + "l" + A }[hal];
}

// 6.1 → Türkçede 6,1
export const ondalik = v => isEN ? String(v) : String(v).replace(".", ",");
// Cümle başı: ilk harf büyür (Türkçede i → İ)
export const bas = s => { s = String(s); return s.charAt(0).toLocaleUpperCase(isEN ? "en" : "tr") + s.slice(1); };

// ---------- İngilizcede devlet adı (Türkçede olduğu gibi kalır)
const HALK = { Ottoman: "the Ottomans", Safavid: "the Safavids", Habsburg: "the Habsburgs", Uzbek: "the Uzbeks", German: "the German princes", Papacy: "the Papacy", Rebels: "the rebels", Netherlands: "the Netherlands" };
const SIFAT = { Spain: "Spanish", Venice: "Venetian", France: "French", Poland: "Polish", Moscow: "Muscovite", Portugal: "Portuguese", England: "English", Crimea: "Crimean", Morocco: "Moroccan", Papacy: "papal",
  Sweden: "Swedish", Denmark: "Danish", Italy: "Italian", Scotland: "Scottish", Rebels: "rebel", Netherlands: "Dutch" };
// cümle içinde: "Safavid" → "the Safavids", "Kingdom of Spain" → "the Kingdom of Spain", "Venice" → "Venice"
export const devlet = ad => !isEN ? ad : HALK[ad] || (/^(Kingdom|Republic|Tsardom|Khanate|Sultanate|\S+ (Empire|Monarchy|Principalities|States|Republic|Khanate)$)/.test(ad) ? "the " + ad : ad);
// ordu, donanma, elçi önünde: "Spain" → "Spanish army"
export const sifat = ad => !isEN ? ad : SIFAT[ad] || ad;

// unvan adın içinde zaten varsa bir daha yazılmaz: "Sultan" + "Sultan Mehmed" → Sultan Mehmed
const bosTaht = ad => /^(Fetret|Interregnum)/.test(String(ad));   // taht boşken unvan da yaş da yazılmaz
export const tekKisi = ad => !bosTaht(ad) && !/^(Prensler|Princes|İsyancılar|Rebels)/.test(String(ad));   // yaşı olan tek bir hükümdar mı
export const onu = (t, ad) => String(ad).startsWith(t) || bosTaht(ad) ? "" : (t === _t("Kraliçe") && !/Elizabeth|Mary/.test(String(ad)) ? _t("Kral") : t) + " ";   // Mary'den sonra VI. James: "Kraliçe" değil "Kral"   // "Prens" + "Prensler" de böyle
// kayıtta Türkçe duran paşa adı: "Bıyıklı Mustafa Paşa" → İngilizcede "Bıyıklı Mustafa Pasha"
const SOY = { Gürcü: "Georgian", Boşnak: "Bosnian", Arnavud: "Albanian", Çerkes: "Circassian", Hırvat: "Croat" };
export const unvan = ad => isEN ? String(ad).replace(/ Paşa(?![a-zçğıöşü])/g, " Pasha").replace(/^(Gürcü|Boşnak|Arnavud|Çerkes|Hırvat)(?= )/, m => SOY[m]) : ad;

// ---------- günlükteki eski kayıtlar: şablonla yazılmış Türkçe kayıt dil değişince İngilizce görünür ({#} = sayı)
const KALIP = ["{} tımar ettin.", "{} tımar ettin; ayna gibi parladı.", "{} bindin.", "{} ile barıştın.", "{} ile tanıştın ({}).", "{} mektup yazdın ({}). ", "{} mektup geldi.", "{} {#} akçe bahşiş verdin.", "Hacı Ömer'in kervanından {} aldın ({#} akçe).", "{}: {} aldın ({#} akçe)."]
  .map(k => ({ p: k.split(/\{#?\}/), re: new RegExp("^" + k.split(/(\{#?\})/).map(x => x === "{}" ? "(.+?)" : x === "{#}" ? "(\\d+)" : x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("") + (k.endsWith(" ") ? "(.*)$" : "$")) }));   // sonu boşluklu şablonun ardından başka cümle gelir
// ekini soyup adı çevir: "Karayel'i" → Karayel, "Ağabeyin Murad'a" → your brother Murad, "saygılı, ağırbaşlı" → respectful, grave
const kucuk = s => s.charAt(0).toLowerCase() + s.slice(1);
const yalin = (s, cev) => {
  const t = cev(s); if (t) return /^(To|From) /.test(t) ? t.replace(/^(To|From) /, "").replace(/:$/, "") : t;
  const b = cev(s.charAt(0).toLocaleUpperCase("tr") + s.slice(1)); if (b) return kucuk(b);
  const k = s.replace(/['’][a-zçğıöşü]+$/, ""); return cev(k) || k;
};
export function kalipCevir(t, cev) {
  t = t.replace(" bir mektup yazdın (", " mektup yazdın (");
  for (const { p, re } of KALIP) {
    const m = re.exec(t); if (!m) continue;
    const v = m.slice(1, p.length).map(x => yalin(x, cev)), son = m[p.length] || "", o = _t(Object.assign(p.slice(), { raw: p }), ...v);
    if (o !== p.reduce((s, x, i) => s + x + (i < v.length ? v[i] : ""), "")) return o + (cev(son) || son);
  }
  return null;
}
