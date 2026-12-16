// THRONE — arayüz dili. Ekrana yazılan her metin _t(...) ya da _t`...` ile geçer.
// Türkçede metin olduğu gibi döner; İngilizcede i18n/en.js katalogundan karşılığı gelir.
// Anahtar: Türkçe metnin (şablonlarda ${} yerine {} konmuş hâlinin) iki FNV-1a özeti.
import EN from "./i18n/en.js";

export const LANG = (() => { try { return JSON.parse(localStorage.getItem("throne_settings") || "{}").lang || "tr"; } catch (e) { return "tr"; } })();
export const UI_LANGS = ["tr", "en"];
export const isEN = LANG === "en";

function fnv(s, h) {
  const b = new TextEncoder().encode(s);
  for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
export const keyId = s => fnv(s, 0x811C9DC5).toString(16).padStart(8, "0") + (fnv(s, 0x01234567) & 0xFFFF).toString(16).padStart(4, "0");
const cache = new Map();
const look = key => { if (cache.has(key)) return cache.get(key); const v = EN[keyId(key)]; cache.set(key, v); return v; };

export function _t(s, ...vals) {
  if (Array.isArray(s) && s.raw) {
    if (!isEN) { let o = s[0]; for (let i = 0; i < vals.length; i++) o += vals[i] + s[i + 1]; return o; }
    const e = look(s.join("{}"));
    if (e === undefined) { let o = s[0]; for (let i = 0; i < vals.length; i++) o += vals[i] + s[i + 1]; return o; }
    let n = 0;
    return e.replace(/\{(\d*)\}/g, (m, d) => { const v = vals[d === "" ? n++ : +d]; return v === undefined ? "" : v; });
  }
  if (!isEN || typeof s !== "string") return s;
  const e = look(s);
  return e === undefined ? s : e;
}
