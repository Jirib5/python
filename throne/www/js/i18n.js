// THRONE — arayüz dili. Ekrana yazılan her metin _t(...) ya da _t`...` ile geçer.
// Türkçede metin olduğu gibi döner; İngilizcede i18n/en.js katalogundan karşılığı gelir.
// Anahtar: Türkçe metnin (şablonlarda ${} yerine {} konmuş hâlinin) iki FNV-1a özeti.

// Dil seçilmemişse: kaydı olan Türkçe sürer; oyunu ilk kez açan, tarayıcısı Türkçe (ya da Azerbaycanca) istiyorsa Türkçe, istemiyorsa İngilizce görür. Aynısı js/yukle.js'de de var.
export const LANG = (() => {
  try {
    const l = JSON.parse(localStorage.getItem("throne_settings") || "{}").lang; if (l) return l;
    if (Object.keys(localStorage).some(k => k.startsWith("throne_save"))) return "tr";
  } catch (e) { /* özel gezinme */ }
  const n = (typeof navigator !== "undefined" && (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language])) || ["tr"];
  return n.some(x => /^(tr|az)\b/i.test(x || "")) ? "tr" : "en";
})();
export const isEN = LANG === "en";
const EN = isEN ? (await import("./i18n/en.js")).default : {};   // sözlük yalnız İngilizcede iner
// Büyük-küçük harf ve tarih biçimi dile göre (Türkçede i/İ, ı/I ayrımı).
export const LOC = isEN ? "en" : "tr";
export const DATE_LOC = isEN ? "en-GB" : "tr-TR";
// Yüzde işareti Türkçede sayının önünde, İngilizcede arkasında durur: %18 · 18%, +%12 · +12%
export const yuzde = n => { const s = String(n), i = /^[+\-−]/.test(s) ? 1 : 0; return isEN ? s + "%" : s.slice(0, i) + "%" + s.slice(i); };

function fnv(s, h) {
  const b = new TextEncoder().encode(s);
  for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
export const keyId = s => fnv(s, 0x811C9DC5).toString(16).padStart(8, "0") + (fnv(s, 0x01234567) & 0xFFFF).toString(16).padStart(4, "0");
const cache = new Map();
const look = key => { if (cache.has(key)) return cache.get(key); const v = EN[keyId(key)]; cache.set(key, v); return v; };

// İngilizcede 1'den sonra ad tekil yazılır: "{} years" + 1 → 1 year
const TEKIL = { years: "year", months: "month", days: "day", hours: "hour", minutes: "minute", seconds: "second", cities: "city", provinces: "province", ships: "ship", galleys: "galley", warships: "warship", soldiers: "soldier", points: "point",
  stones: "stone", honours: "honour", wins: "win", victories: "victory", campaigns: "campaign", rings: "ring", carats: "carat", laws: "law", books: "book", pages: "page", bridges: "bridge", cases: "case", duties: "duty", prisoners: "prisoner",
  officers: "officer", names: "name", clues: "clue", quests: "quest", goals: "goal", portraits: "portrait", signatures: "signature", times: "time", projects: "project", wars: "war", states: "state", hands: "hand", gifts: "gift" };
const YER = new RegExp("\\{(\\d*)\\}(?:( (?:more |new |whole |good )?)(" + Object.keys(TEKIL).join("|") + ")\\b)?", "g");

export function _t(s, ...vals) {
  if (Array.isArray(s) && s.raw) {
    if (!isEN) { let o = s[0]; for (let i = 0; i < vals.length; i++) o += vals[i] + s[i + 1]; return o; }
    const e = look(s.join("{}"));
    if (e === undefined) { let o = s[0]; for (let i = 0; i < vals.length; i++) o += vals[i] + s[i + 1]; return o; }
    let n = 0;
    return e.replace(YER, (m, d, ara, ad) => { const v = vals[d === "" ? n++ : +d], s = v === undefined ? "" : String(v); return ad ? s + ara + (s === "1" ? TEKIL[ad] : ad) : s; });
  }
  if (!isEN || typeof s !== "string") return s;
  const e = look(s);
  return e === undefined ? s : e;
}

// index.html'deki sabit yazılar (düğmeler, etiketler, title/aria-label) açılışta çevrilir.
export function applyStatic(root = document.body) {
  if (!isEN || !root) return;
  document.documentElement.lang = "en";
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const fix = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const t = n.nodeValue.trim();
    if (!t || n.parentNode.closest('script,style,[lang="tr"]')) continue;   // dil düğmesindeki "Türkçe" çevrilmez
    const e = look(t.replace(/\s+/g, " "));
    if (e !== undefined) fix.push([n, n.nodeValue.replace(t, e)]);
  }
  fix.forEach(([n, v]) => { n.nodeValue = v; });
  root.querySelectorAll("[title],[aria-label],[placeholder],[alt]").forEach(el => {
    for (const a of ["title", "aria-label", "placeholder", "alt"]) {
      const v = el.getAttribute(a); if (!v) continue;
      const e = look(v.trim()); if (e !== undefined) el.setAttribute(a, e);
    }
  });
}

// Sıra sayısı: Türkçede "3.", İngilizcede "3rd".
export const ord = n => isEN ? n + (["th", "st", "nd", "rd"][(n % 100 > 10 && n % 100 < 14) || n % 10 > 3 ? 0 : n % 10]) : n + ".";
