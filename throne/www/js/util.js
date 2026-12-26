import { LOC, DATE_LOC, _t } from "./i18n.js";
// Bir yetenek eşiği: sayı yerine söz. Eşiğe bir puan kala geçilir (59,02 ile 60 aynı sayılır).
export const NEED_SLACK = 1;
export const meets = (have, need) => have + NEED_SLACK >= need;
// İlk bakışta tek cümle: paragraf dizisinin ilki uzunsa ilk cümlesi ayrı bir parça olur.
const SENT1 = /^([\s\S]{20,}?[a-zçğıöşüâîû0-9)"'”»][.!?…]["”»]?)\s+(?=[A-ZÇĞİÖŞÜÂ"“«(])/;
export function firstSentence(ps) {   // söz ortadan bölünürse iki parçanın da tırnağı kapanır
  ps = ps.slice();
  if (ps.length && ps[0].split(/\s+/).length > 22) { const m = ps[0].match(SENT1); if (m) { const acik = m[1].split('"').length % 2 === 0; ps.splice(0, 1, m[1] + (acik ? '"' : ""), (acik ? '"' : "") + ps[0].slice(m[0].length)); } }
  return ps;
}
// İlk tam cümlenin bittiği yer (yoksa 0); tırnak içindeki nokta sayılmaz: "Hırsız! Tutun!" ortadan bölünmez
export function tamCumle(t) {
  const re = /[.!?…]["”»)]*(?=\s+["“«(]?\p{Lu}|\s*$)/gu; let m;
  while ((m = re.exec(t))) { const k = m.index + m[0].length, b = t.slice(0, k); if (b.split('"').length % 2 === 1 && b.split("“").length === b.split("”").length) return k; }
  return 0;
}
export function needWord(name, need, have) {
  const gap = need - NEED_SLACK - have;
  const w = gap <= 3 ? _t`${name} biraz daha gelişmeli.` : gap <= 10 ? _t`${name} daha gelişmeli.` : _t`${name} henüz bunun için çok zayıf.`;
  return have == null || isNaN(have) ? w : w + " " + _t`(${Math.ceil(need - NEED_SLACK)} gerekir, sende ${Math.floor(have)})`;
}
import { C, MONTHS, WEEKDAYS, WEEKDAYS_SHORT } from "./config.js";

export const $ = id => document.getElementById(id);
export const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
export const posmod = (a, n) => ((a % n) + n) % n;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lower = s => s.toLocaleLowerCase(LOC);
export const num1 = v => Math.abs(v) >= 1000 ? Math.round(v).toLocaleString(DATE_LOC) : LOC === "en" ? v.toFixed(1) : v.toFixed(1).replace(".", ",");
// Düğmedeki bedel: sayıysa binlik ayracıyla (1104 → 1.104 / 1,104); yazıysa olduğu gibi
const SAYI = new Intl.NumberFormat(DATE_LOC);   // toLocaleString her çağrıda biçimleyiciyi baştan kurabiliyor
export const sayi = v => typeof v === "number" && isFinite(v) ? SAYI.format(Math.round(v)) : v;
export const pick = list => list[Math.floor(Math.random() * list.length)];

export const fmtTime = m => {
  m = posmod(Math.floor(m), 1440);
  return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
};
export const MIN = () => LOC === "en" ? " min" : " dk";
export const fmtDur = mins => {
  const h = Math.floor(mins / 60), m = Math.round(mins % 60);
  if (LOC === "en") return h && m ? h + " h " + m + " min" : h ? h + (h === 1 ? " hour" : " hours") : m + " min";
  if (h && m) return h + " sa " + m + " dk";
  if (h) return h + " saat";
  return m + " dk";
};

// Jülyen takvimi: her dört yılda bir artık yıl.
const daysInMonth = (y, mo) => mo === 2 ? (y % 4 === 0 ? 29 : 28) : ([4, 6, 9, 11].includes(mo) ? 30 : 31);
export function dateFor(dayIndex) {
  let y = C.START_YEAR, mo = C.START_MONTH, d = C.START_DAY, r = Math.max(dayIndex, 0);
  while (r > 0) {
    const left = daysInMonth(y, mo) - d;
    if (r <= left) { d += r; r = 0; }
    else { r -= left + 1; d = 1; mo++; if (mo > 12) { mo = 1; y++; } }
  }
  return { y, mo, d };
}
export const fmtDate = di => { const x = dateFor(di); return x.d + " " + MONTHS[x.mo - 1] + " " + x.y; };
// gün numarası: 0 Pazartesi … 4 Cuma … 6 Pazar. Gün adı çevrildiği için karşılaştırmada bunu kullan.
export const weekdayNo = di => posmod(C.START_WEEKDAY + di, 7);
export const weekday = di => WEEKDAYS[posmod(C.START_WEEKDAY + di, 7)];
export const weekdayShort = di => WEEKDAYS_SHORT[posmod(C.START_WEEKDAY + di, 7)];
