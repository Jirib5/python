// Yüz ifadesini söylenen cümleden bulur: sevinç, öfke, üzüntü, korku, şüphe, şaşkınlık (Türkçe ve İngilizce).
// Hiçbiri uymazsa kişinin o günkü ruh hâli kalır.
const B = "(^|[^\\p{L}])", re = s => new RegExp(B + "(" + s + ")", "iu");
const KURAL = [
  ["ofkeli", re("yeter[!.]|sus[!.]|küstah|hain|utanma|cüret|defol|haddini|öfke|hiddet|nasıl olur da|gözüm görmesin|insolent|traitor|how dare|enough!|silence!|shame on|furious|get out")],
  ["uzgun", re("rahmet|vefat|öldü|cenaze|kaybet|ağla|gözyaş|özle|keşke|acı haber|yas |hüzün|üzgün|üzüldü|yazık|kırıldı|kırdın|maalesef|passed away|died|funeral|tears|miss (him|her|you)|if only|grief|sorry|alas|sad ")],
  ["endiseli", re("kork|tehlike|dikkat et|kendine dikkat|aman |sakın |endişe|merak ed|zehir|suikast|kaçır|geç kal|düşman|hasta|ateşi var|yangın|afraid|danger|be careful|beware|worr|poison|enemy|fever|fire!")],
  ["saskin", re("aa[,!]|vay|ne dedin|ciddi mi|inanam|nasıl yani|sahi mi|olamaz|oh!|what\\?|really\\?|cannot be|unbelievable|truly\\?")],
  ["supheli", re("kim söyledi|nereden bil|emin mi|bir şey saklı|gizli|kulağıma|duydum ki|acaba|tuhaf|garip|şüphe|who told|how do you know|are you sure|hiding|secret|strange|odd |suspici|i heard that")],
  ["mutlu", re("aferin|maşallah|çok güzel|sevindi|güldür|gülüm|hah|teşekkür|sağ ol|eline sağlık|elinize sağlık|bereket|tebrik|müjde|hoş geldin|ne güzel|şükür|well done|wonderful|thank|delight|glad|good news|welcome|congratulat|laugh|ha!|bravo")],
  ["gururlu", re("şan|şeref|zafer|yiğit|gurur|layık|aslan|babana benz|padişahlık|glory|honou?r|victory|proud|worthy|brave|lion")],
];
export function yuzOf(text, base = "sakin") {
  const s = String(text || "").replace(/<[^>]+>/g, " ");
  for (const [e, r] of KURAL) if (r.test(s)) return e;
  if (/!\s*["”»]?$/.test(s) && (base === "sakin" || base === "dusunceli")) return "gururlu";
  return base;
}
