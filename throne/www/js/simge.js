// Küçük simgeler (1.57): her düğmenin yanında ne iş olduğunu gösteren altın çizgili bir simge; kişiyse o kişinin yüzü.
import { hasTalker, drawTalker } from "./talker.js";

const Y = {
  kilit: '<path d="M5 11h14v10H5z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 15v3"/>',
  konus: '<path d="M4 5h16v10h-9l-4 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',
  kitap: '<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1z"/><path d="M12 6v13"/><path d="M6 9h3M6 12h3M15 9h3M15 12h3"/>',
  raf: '<path d="M3 20h18M3 4v16M21 4v16"/><path d="M6 8v12M9 6v14M12 8v12M15 7l3 12"/>',
  mektup: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 7 9-7"/><circle cx="12" cy="15" r="2"/>',
  harita: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  yatak: '<path d="M3 19v-9M3 15h18v4M21 15v-2c0-2-2-3-4-3h-7v5"/><circle cx="6.5" cy="12" r="1.7"/>',
  sedir: '<path d="M4 18v-5M20 18v-5M4 15h16"/><path d="M6 12V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4"/><path d="M12 5v7"/>',
  kaftan: '<path d="M9 3l3 3 3-3 5 4-2 5-2-1v10H8V11l-2 1-2-5z"/><path d="M12 6v15"/>',
  ok: '<path d="M6 3c8 3 12 9 12 18"/><path d="M6 3l12 18"/><path d="M4 18L19 5M19 5h-4M19 5v4"/>',
  kilic: '<path d="M5 3c9 1 13 7 12 14"/><path d="M5 3c5 4 8 8 10 15"/><path d="M12 19l7-3M17 18l2 3"/>',
  kos: '<circle cx="14" cy="4.5" r="2"/><path d="M12 8l-3 5 4 3-1 5M12 8l4 3h3M10 11l-4-1M9 14l-2 4H4"/>',
  at: '<path d="M7 21c0-6 1-8-1-9l-3 1-1-3 6-6 1-2 2 2c5 0 9 4 9 10v7"/><path d="M8 8h.5M12 5c2 2 3 5 2 8"/>',
  firca: '<path d="M4 9h16v5H4z"/><path d="M6 14v4M9 14v4M12 14v4M15 14v4M18 14v4M8 9c0-5 8-5 8 0"/>',
  yem: '<path d="M7 9h10l2 11H5z"/><path d="M9 9c0-4 6-4 6 0"/><path d="M12 12v5M10 14l2-1 2 1"/>',
  av: '<path d="M8 21l4-10 4 10"/><path d="M12 11C9 11 8 9 8 6M12 11c3 0 4-2 4-5M8 8L5 7M8 6L6 3M16 8l3-1M16 6l2-3"/>',
  agac: '<path d="M12 21v-8"/><path d="M12 14c-5 1-8-2-7-5 0-3 3-3 3-3 1-4 7-4 8 0 0 0 3 0 3 3 1 3-2 6-7 5z"/>',
  lale: '<path d="M12 21v-9"/><path d="M7 4l2.5 2L12 3l2.5 3L17 4c1 5-1 8-5 8S6 9 7 4z"/><path d="M12 19c-4 0-5-3-5-5 3 0 5 2 5 5zM12 19c4 0 5-3 5-5-3 0-5 2-5 5z"/>',
  ayak: '<path d="M7 4c2 0 3 2 3 5s-1 4-3 4-3-1-3-4 1-5 3-5zM5 16h4c0 3-4 3-4 0z"/><path d="M17 8c2 0 3 2 3 5s-1 3-3 3-3 0-3-3 1-5 3-5zM15 19h4c0 3-4 3-4 0z"/>',
  zar: '<path d="M3 9l6-3 5 4-6 3zM3 9v7l5 4v-7M14 10v6l-6 4"/><path d="M15 4l5 2v5l-4-1"/><circle cx="8.5" cy="9.5" r=".6"/><circle cx="5.5" cy="14.5" r=".6"/><circle cx="11" cy="15" r=".6"/>',
  satranc: '<path d="M8 20h8M9 17h6l-1-7h-4z"/><circle cx="12" cy="7" r="3"/><path d="M4 20h16"/>',
  kazan: '<path d="M4 10h16c0 7-3 9-8 9s-8-2-8-9z"/><path d="M3 10h18M9 6c0-2 1-2 1-4M14 6c0-2 1-2 1-4M7 21l1-2M17 21l-1-2"/>',
  tabak: '<path d="M3 16h18M5 16c0-5 3-8 7-8s7 3 7 8"/><circle cx="12" cy="6.5" r="1.4"/><path d="M6 19h12"/>',
  sir: '<circle cx="8" cy="8" r="4.5"/><path d="M11.5 11.5L20 20M17 17l2-2M14.5 14.5l2-2"/>',
  kulak: '<path d="M7 9c0-4 3-6 6-6s5 3 5 6c0 4-4 5-4 8 0 2-1 4-3 4s-3-1-3-3"/><path d="M10 9c0-2 1-3 3-3s2 2 2 3c0 2-2 2-3 4"/>',
  hediye: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13"/><path d="M12 7C9 7 7 6 7 4.500 7 2 11 3 12 7c1-4 5-5 5-2.500C17 6 15 7 12 7z"/>',
  kese: '<path d="M9 7h6l3 7c1 4-2 7-6 7s-7-3-6-7z"/><path d="M8 3h8l-1 4H9zM12 11v6M10 13h4"/>',
  sifa: '<path d="M8 3h8M9 3v5l-4 8c-1 3 1 5 3 5h8c2 0 4-2 3-5l-4-8V3"/><path d="M7 14h10"/>',
  hamam: '<path d="M4 14h16l-2 6H6z"/><path d="M8 11c-2-2 2-3 0-6M12 11c-2-2 2-3 0-6M16 11c-2-2 2-3 0-6"/>',
  sofra: '<path d="M3 11h18l-3 3H6zM8 14l-2 6M16 14l2 6"/><path d="M7 11c0-3 4-3 4 0M13 11V7h4v4"/>',
  cami: '<path d="M4 20h16v-6H4zM7 14a5 5 0 0 1 10 0M12 9V6M3 20V7l1-3 1 3v13M19 20V7l1-3 1 3v13"/><path d="M10 20v-3a2 2 0 0 1 4 0v3"/>',
  kapi: '<path d="M5 21V10a7 7 0 0 1 14 0v11M3 21h18M12 3v18"/><circle cx="10" cy="13" r=".7"/><circle cx="14" cy="13" r=".7"/>',
  divan: '<path d="M4 20h16M6 20v-9h12v9M4 11l8-7 8 7z"/><path d="M12 11v9"/><circle cx="12" cy="8" r="1"/>',
  fener: '<path d="M9 6h6l2 4v7H7v-7zM10 3h4v3h-4zM7 20h10"/><path d="M12 15c-2-1-1-3 0-4 1 1 2 3 0 4z"/>',
  goz: '<path d="M2 12c4-7 16-7 20 0-4 7-16 7-20 0z"/><circle cx="12" cy="12" r="3"/>',
  tac: '<path d="M4 15c0-4 4-6 8-6s8 2 8 6-4 5-8 5-8-1-8-5z"/><path d="M8 9.500c0-4 8-4 8 0"/><path d="M9.500 19.800c-1-4 0-7.800 2.500-10.800 2.500 3 3.500 6.800 2.500 10.800"/><path d="M12 6.500c0-2.300 1-4 3-4.500"/>',
  ney: '<path d="M4 20L18 4l2 2L6 21z"/><circle cx="9" cy="15.500" r=".6"/><circle cx="12" cy="12" r=".6"/><circle cx="15" cy="8.700" r=".6"/>',
  sandik: '<path d="M3 10c0-4 2-5 4-5h10c2 0 4 1 4 5v9H3zM3 11h18M10 11v3h4v-3"/>',
  gemi: '<path d="M3 16h18l-3 4H6zM12 3v13M12 4l7 9h-7M12 7l-6 6h6"/>',
  mum: '<path d="M9 11h6v9H9zM6 20h12"/><path d="M12 11V9c-3-1-1-4 0-6 1 2 3 5 0 6"/>',
  kalem: '<path d="M4 20l3-1L20 6l-2-2L5 17zM15 7l2 2"/><path d="M12 20h8"/>',
  geri: '<path d="M10 5l-7 7 7 7M3 12h13a5 5 0 0 1 0 8"/>',
  cik: '<path d="M13 4H5v16h8M10 12h11M17 8l4 4-4 4"/>',
  yildiz: '<path d="M12 2l3 7 7 .5-5.500 4.500 2 7-6.500-4-6.500 4 2-7L2 9.500 9 9z"/>',
  cekic: '<path d="M4 8l5-5 5 5-3 3zM10 9l10 10-2 2L8 11z"/>',
  terazi: '<path d="M12 3v17M7 20h10M4 7h16M4 7l-2.500 6h5zM20 7l-2.500 6h5z"/>',
  kalkan: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/><path d="M12 7v10M8 11h8"/>',
  basak: '<path d="M12 21V8"/><path d="M12 8c-2-1-2-4 0-6 2 2 2 5 0 6zM12 13c-3 0-4-2-4-4 3 0 4 2 4 4zM12 13c3 0 4-2 4-4-3 0-4 2-4 4zM12 18c-3 0-4-2-4-4 3 0 4 2 4 4zM12 18c3 0 4-2 4-4-3 0-4 2-4 4z"/>',
  kumsaati: '<path d="M6 3h12M6 21h12M7 3c0 6 5 6 5 9s-5 3-5 9M17 3c0 6-5 6-5 9s5 3 5 9"/><path d="M9 19h6"/>',
  baklava: '<path d="M12 3l8 9-8 9-8-9z"/><path d="M12 8l4 4-4 4-4-4z"/>',
};
export const simgeSvg = (ad, cls = "") => `<svg class="sm${cls ? " " + cls : ""}" viewBox="0 0 24 24" aria-hidden="true">${Y[ad] || Y.baklava}</svg>`;
// yazıdan simge: ilk uyan kazanır (Türkçe ve İngilizce)
const KURAL = [
  [/huzuruna çık|before your father/i, "tac"], [/^baklava$/i, "baklava"], [/böreği|börek|tandır|zerde|pilav|keşkek|sarma|çorbası|soup|pilaf|vine leaves/i, "tabak"], [/^\s*★/, "yildiz"], [/Vazgeç|^Geri|Never ?mind|^Back/i, "geri"], [/^Ayrıl|çık$|^Leave/i, "cik"],
  [/\bzar\b|mangala|dice/i, "zar"], [/düello|kılıç|cirit|duel|sword|javelin/i, "kilic"], [/\bok\b|okmeydan|okçu|archery|arrow|\bbow\b/i, "ok"], [/🏹|\bava\b|\bavı?\b|avlan|hunt/i, "av"],
  [/tımar|kaşağı|groom/i, "firca"], [/yulaf|arpa|yemle|oats|barley/i, "yem"], [/koşu|\bat\b|atlar|kırat|\bbin\b|horse|\bride\b|race/i, "at"], [/koş|\brun\b/i, "kos"],
  [/defter|kitap|\boku\b|okuma|siyâset|book|read|ledger/i, "kitap"], [/mektup|yolla|letter|send/i, "mektup"], [/harita|\bmap\b/i, "harita"], [/yatağ|uyu|\bbed\b|sleep/i, "yatak"], [/sedir|uzan|dinlen|\brest\b|lie down/i, "sedir"], [/gardırop|gardırob|kaftan|giyin|wardrobe/i, "kaftan"],
  [/ağlı|crying|weep/i, "goz"], [/tarif|recipe/i, "kitap"], [/pişir|yemeğin sırrı|cook|secret of a dish/i, "kazan"], [/öğün|pide|\bye\b|yemek|baklava|çorba|kebap|şerbet|\bmeal|\beat\b|bread/i, "tabak"], [/sofra|dinner|table/i, "sofra"],
  [/satranç|akıl oyunu|chess|mind game|riddle/i, "satranc"], [/hediye|gift/i, "hediye"], [/akçe|rüşvet|satın|bribe|\bbuy\b/i, "kese"],
  [/hekim|şurup|muayene|\bot(lar|u)|hasta|physician|syrup|herb|patient/i, "sifa"], [/hamam|terle|yıka|göbek taş|\bbath|sweat|wash/i, "hamam"], [/namaz|cami|dua|pray|mosque/i, "cami"], [/divan|arzuhal|council|petition/i, "divan"],
  [/dinle|gizlice|kulak|eavesdrop|listen/i, "kulak"], [/keşfet|\bara\b|sessizce|gözle|izle|explore|search|watch/i, "goz"], [/bahçe|çiçek|lale|garden|flower|tulip/i, "lale"], [/yürü|dolaş|gez|walk|stroll/i, "ayak"],
  [/gece|fener|night|lantern/i, "fener"], [/ney|saz|şiir|beyit|gazel|\bflute|poem|couplet/i, "ney"], [/sandık|heybe|chest/i, "sandik"], [/gemi|\bship/i, "gemi"], [/taht|padişah|throne|sultan/i, "tac"], [/yaz\b|write/i, "kalem"], [/kapı|gir\b|\bdoor\b|enter/i, "kapi"], [/sır|ipucu|secret|clue|hint/i, "sir"],
  [/konuş|sohbet|\bsor\b|söyle|anlat|\btalk|\bask\b|chat|tell|say/i, "konus"],
];
export function simgeAd(m) { const s = String(m); for (const [re, ad] of KURAL) if (re.test(s)) return ad; return /^["“]/.test(s.trim()) ? "konus" : "baklava"; }
// kişinin yüzü: bir kez çizilir, saklanır
const YUZ = {};
export function yuzUrl(id) {
  if (YUZ[id] !== undefined) return YUZ[id]; YUZ[id] = ""; if (!hasTalker(id)) return "";
  try { const c = document.createElement("canvas"); c.width = c.height = 96; const x = c.getContext("2d"), g = x.createRadialGradient(48, 40, 4, 48, 48, 60); g.addColorStop(0, "#7a2a34"); g.addColorStop(1, "#22060c"); x.fillStyle = g; x.fillRect(0, 0, 96, 96); const s = 172; drawTalker(x, 48, 52 + s * 0.605, s, id, { t: 0.4, expr: "sakin", talk: 0 }); YUZ[id] = c.toDataURL("image/png"); } catch (e) { YUZ[id] = ""; }
  return YUZ[id];
}
export function simge(metin, kisi) { const u = kisi && yuzUrl(kisi); return u ? `<i class="sm-k yz"><img alt="" src="${u}"></i>` : `<i class="sm-k">${simgeSvg(simgeAd(metin))}</i>`; }

// saltanat kararları: önce sözün kendisi, o da yetmezse en ağır etkisi simgeyi belirler
const KARAR = [
  [/kısas|kadı|adalet|hüküm|mahkeme|kanun|judge|law|justice/i, "terazi"], [/soruştur|sorgu|takip|araştır|teftiş|müfettiş|gözle|investigate|question|inspect|follow|watch/i, "goz"], [/azlet|sürgün|kov|görevden|yerine|dismiss|exile|banish|replace/i, "cik"],
  [/tahkim|onar|yaptır|inşa|kur\b|\byap\b|repair|build|fortify/i, "cekic"], [/beklet|bekle\b|ertele|erteley|sonra|şimdilik|zamana|şimdi değil|not now|wait|delay|postpone|for now/i, "kumsaati"], [/ambar|zahire|buğday|ekmek|öşür|öşrün|tohum|grain|bread|seed|wheat/i, "basak"],
  [/affet|bağışla|aman ver|merhamet|serbest|barış|sulh|uzlaş|forgive|pardon|free|peace|mercy/i, "lale"], [/hücum|saldır|savaş|sefer|asker|ordu|ocağ|yeniçeri|cezalandır|idam|attack|war|campaign|army|janissar|punish|execute/i, "kilic"], [/kale\b|kaley|\bsurlar|savun|koru|himaye|wall|defen|protect/i, "kalkan"],
  [/gemi|donanma|kadırga|reis|levent|ship|fleet|galley/i, "gemi"], [/vakıf|medrese|ulema|şeyh|mevl|efendi|endowment|sheikh|scholar/i, "cami"], [/elçi|kabul|ahid|envoy|treaty|audience/i, "mektup"], [/öde|ver\b|hil'at|bahşiş|ihsan|altın|vergi|haraç|ulufe|pay\b|gold|tax|tribute|grant/i, "kese"], [/reddet|geri çevir|hayır|refuse|reject|\bno\b/i, "geri"], [/şenlik|düğün|tören|sikke|festival|ceremony|wedding|coin/i, "yildiz"],
];
const ETKI = { gold: "kese", nizam: "terazi", halk: "lale", pres: "yildiz", ocak: "kilic", ordu: "kilic", asker: "kilic", reaya: "basak", esnaf: "kese", ulema: "cami", saray: "kapi", savas: "kilic", baris: "lale" };
export function kararSimge(m, etki) { for (const [re, ad] of KARAR) if (re.test(m)) return ad; const g = simgeAd(m); if (g !== "baklava") return g; return etki ? ETKI[etki] || (etki[0] === "u" ? "mektup" : "tac") : "divan"; }
