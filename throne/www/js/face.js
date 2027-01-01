// Göz renkleri ve arka plandaki konuşmaların sırası (yüzün kendisi surat.js'te)
// Göz renkleri: herkes birbirinden ayrılsın (kahve, ela, yeşil, gri-mavi, mavi, kehribar, koyu kahve, zeytin, kestane)
const EYES = ["#6a4020", "#8c6a2e", "#4a7a40", "#5a7a96", "#3a6aa8", "#9a6420", "#4a2c18", "#6e7a38", "#7a4a2a", "#1a1210"];   // sonuncusu siyah (yalnızca adı verilenler: kâtip)
// tanınan kişilerin gözleri sabit ve yan yana gelenler birbirinden farklı
const EYE_OF = { sen: 1, anne: 2, ismihan: 4, kethuda: 0, baba: 6, murad: 3, sokollu: 5, hoca: 7, ferhad: 8, bali: 5, bostanci: 0, abdi: 1, katip: 9, omer: 2,
  ali: 5, dervis: 7, kadi: 6, alaybey: 2, subasi: 4, bayram: 8, tuccar: 3, yoruk: 1, muderris: 5, agop: 4, hizir: 7, ulak: 0, kerem: 2, huseyin: 6, hekim: 3, valide: 2, haseki: 4 };
export function eyeColor(key) {
  if (typeof key === "number") return EYES[Math.abs(Math.floor(key * 7.31)) % 9];
  if (EYE_OF[key] != null) return EYES[EYE_OF[key]];
  let h = 7; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) % 1000003;
  return EYES[[0, 1, 5, 6, 8, 7, 0, 6, 8, 1, 3, 2, 6, 0, 4, 8][h % 16]];
}
// Konuşma balonlarının sırası (life.js chat ile aynı saat): şu an kim konuşuyor? 0 = ilk kişi, 1 = ikinci, -1 = kimse
const TALK_STEP = 3.6;
export function speaker(t, seed = 0) {
  const n = Math.floor((t + seed) / TALK_STEP), k = ((t + seed) % TALK_STEP) / TALK_STEP;
  return k > 0.06 && k < 0.84 ? n % 2 : -1;
}
