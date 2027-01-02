// Harp planı (1.60): savaştan önce birlikler tek tek dizilir, düşmanın planı oklarla görünür; paralı asker, müttefik, ihtiyat ve üç emir.
// Kareli meydan (1.42): karada 10x5, denizde 8x5 kare, sıra tabanlı kısa çarpışma. Oyuncunun kara savaşı bu ekranda oynanabilir;
// istenmezse sonuç eskisi gibi paşanın hesabıyla kalır. Kayıplar gerçek orduya yazılır (realm.js savasYaz).
import { _t, isEN, yuzde } from "./i18n.js";
import { COUNTRIES, PROV } from "./world.js";
import { fmtN, tech, monthIdx } from "./realm.js";
import { scaledCost } from "./court.js";
import { simgeSvg } from "./simge.js";
import { esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { KART, KART_SAY, KART_ILK, BEC, kartOyna, beceriOyna } from "./harpkart.js";
import { ordugah, komSv } from "./ordugah.js";
import { drawTalker } from "./talker.js";
import { PASHAS, PASHA_LOOK } from "./court.js";
import { banner, galley } from "./worldmap.js";
import { askerR } from "./istanbul.js";
import { horse, cannon } from "./battle.js";
import { padGor } from "./kusam.js";
import { azHareket, k01, yumusak, cik } from "./canli.js";
import { ucAcik, ucAl, ucHata, ucIstek, ucKoy, ucVar, ucYavasSoz } from "./ucyukle.js";

// savaşın kendi saati: duraklatılınca durur, hızlanınca hızlı akar
const SAAT = { t: 0, son: 0, hiz: 1, dur: false };
const saat = () => { const g = performance.now(); if (!SAAT.dur) SAAT.t += (g - SAAT.son) * SAAT.hiz; SAAT.son = g; return SAAT.t; };

let W = 10; const H = 5, TUR = 9, TAU = Math.PI * 2;
const TIP = {
  yen: { ad: _t("Yeniçeri"), sinif: "tufek", guc: 32, men: 2, hiz: 2, hp: 100 },
  sip: { ad: _t("Sipahi"), sinif: "at", guc: 37, men: 1, hiz: 3, hp: 90 },
  aki: { ad: _t("Akıncı"), sinif: "at", guc: 27, men: 1, hiz: 4, hp: 72 },
  top: { ad: _t("Topçu"), sinif: "top", guc: 38, men: 4, hiz: 1, hp: 60 },
  aza: { ad: _t("Azap"), sinif: "mizrak", guc: 25, men: 1, hiz: 2, hp: 100 },
  miz: { ad: _t("Mızraklı"), sinif: "mizrak", guc: 28, men: 1, hiz: 2, hp: 112 },
  tuf: { ad: _t("Tüfekçi"), sinif: "tufek", guc: 27, men: 2, hiz: 2, hp: 88 },
  suv: { ad: _t("Süvari"), sinif: "at", guc: 32, men: 1, hiz: 3, hp: 88 },
  okc: { ad: _t("Okçu"), sinif: "ok", guc: 23, men: 3, hiz: 2, hp: 80 },
};
// deniz (1.45): kadırga hızlıyı mahmuzlar, kalyata ağır yelkenliye sokulur, yelkenli toplarıyla kadırgayı uzaktan döver
Object.assign(TIP, {
  bas: { ad: _t("Baştarda"), sinif: "kurek", guc: 35, men: 1, hiz: 3, hp: 116 },
  kad: { ad: _t("Kadırga"), sinif: "kurek", guc: 31, men: 1, hiz: 3, hp: 95 },
  kal: { ad: _t("Kalyata"), sinif: "hafif", guc: 30, men: 1, hiz: 4, hp: 82 },
  mav: { ad: _t("Mavna"), sinif: "yelken", guc: 30, men: 3, hiz: 2, hp: 98 },
  kly: { ad: _t("Kalyon"), sinif: "yelken", guc: 26, men: 3, hiz: 2, hp: 94 },
});
const FILO = { osm: ["mav", "kad", "bas", "kal", "kad"], fas: ["kly", "kad", "bas", "kal", "kal"], eu: ["kly", "kad", "bas", "kad", "kad"] };
const YON = [[1, 0], [0, 1], [-1, 0], [0, -1]], OK = ["→", "↓", "←", "↑"];
// saf uzadıkça sıradaki birlikler eklenir
const EK = { osm: ["aza", "sip", "yen"], saf: ["suv", "tuf", "miz"], eu: ["tuf", "suv", "miz"], rus: ["okc", "suv", "miz"], tatar: ["suv", "okc", "suv"], reb: ["miz", "okc", "suv"], fas: ["suv", "tuf", "okc"] };
const SINIF = { at: () => _t("atlı"), mizrak: () => _t("mızrak"), tufek: () => _t("tüfek"), top: () => _t("top"), ok: () => _t("okçu"), kurek: () => _t("kadırga"), hafif: () => _t("kalyata"), yelken: () => _t("yelkenli") };
// parayla tutulan bölükler: yalnız bu savaşta senin safında
const PARA = { sek: { tip: "tuf", ad: _t("Sekban"), cult: "osm", c: 5, renk: "#c9952e" }, efl: { tip: "suv", ad: _t("Eflak atlısı"), cult: "eu", c: 7, renk: "#7a5aa0" }, fre: { tip: "top", ad: _t("Frenk topçusu"), cult: "eu", c: 9, renk: "#3f8f7a" } };
// düşmanın planı: birliklerin ilk üç turda tutacağı yol; ekranda ok olarak görünür
const PLAN = { ust: () => _t("Üstten dolanacak"), alt: () => _t("Alttan dolanacak"), cift: () => _t("İki yandan saracak"), orta: () => _t("Merkeze yüklenecek"), bekle: () => _t("Yerinde bekleyecek") };
const PLANI = { tatar: ["cift", "ust", "alt"], saf: ["cift", "ust", "alt", "orta"], eu: ["orta", "bekle", "ust", "alt"], rus: ["orta", "bekle"], reb: ["orta"], fas: ["cift", "ust", "alt"], osm: ["cift", "orta"] };
const DIZI = { osm: ["top", "yen", "yen", "sip", "aki"], saf: ["suv", "okc", "miz", "suv", "okc"], eu: ["miz", "tuf", "miz", "suv", "top"], rus: ["miz", "okc", "miz", "suv", "top"], tatar: ["suv", "okc", "suv", "okc", "suv"], reb: ["miz", "suv", "okc", "miz", "suv"], fas: ["suv", "okc", "tuf", "suv", "miz"] };
// kim kimi ezer: at topçuyu ve tüfeği, mızrak atı, tüfek mızrağı
const USTUN = { at: { top: 1.45, tufek: 1.25, ok: 1.3 }, mizrak: { at: 1.45 }, tufek: { mizrak: 1.25, at: 1 }, top: { mizrak: 1.2, tufek: 1.15 }, ok: { mizrak: 1.1 }, kurek: { hafif: 1.3 }, hafif: { yelken: 1.45 }, yelken: { kurek: 1.2 } };
const mes = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const rs = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// Osmanlı safı ordunun gerçek karışımından kurulur: yeniçeri, sipahi, azap ve topçu payı kadar
function osmDizi(mix, N) {
  if (!mix || !(mix.yen || mix.sip || mix.aza)) return uzat("osm", N);
  const L = [], top = (mix.top || 0) >= 0.03, n = top ? N - 1 : N, P = ["yen", "sip", "aza"].map(k => [k, mix[k] || 0]); let kal = Object.fromEntries(P);
  for (let i = 0; i < n; i++) { const k = Object.keys(kal).sort((a, b) => kal[b] - kal[a])[0]; L.push(k); kal[k] -= P.reduce((t, x) => t + x[1], 0) / n; }
  const at = L.filter(x => x === "sip").map((x, i) => i % 2 ? "aki" : x);
  return [...(top ? ["top"] : []), ...L.filter(x => x === "yen"), ...L.filter(x => x === "aza"), ...at];
}
const uzat = (cult, N) => [...(DIZI[cult] || DIZI.eu), ...(EK[cult] || EK.eu)].slice(0, N);
export const kolSay = n => 6 + (n > 22000 ? 1 : 0) + (n > 45000 ? 1 : 0);
// tek birlik: ülkesi, seviyesi (1-3 yıldız) ve gücü
let sayac = 0;
function birimYap(M, s, tip, k, x) {
  const T = TIP[tip], o = M, r = Math.max(0.72, Math.min(1.38, Math.sqrt(o.oran || 1))), sv = k.sev || 1;
  const hp = Math.round(T.hp * (1 + 0.06 * (sv - 1)));
  return { id: ++sayac, s, tip, ...T, hp, ad: k.ad || T.ad, cult: k.cult, renk: k.renk, ek: k.ek || "", sev: sv, max: hp, guc: T.guc * (1 + 0.08 * (sv - 1)) * (s ? Math.pow(r, -0.5) : r) * (!s && tip === "top" ? 1 + 0.06 * (o.top || 0) : 1) * (o.deniz && !s ? 1.06 + 0.03 * (o.top || 0) : 1), x: x || 0, y: 0, kom: false, oldu: false, yaptı: false, ph: sayac * 1.7 };
}
const uzakci = u => u.sinif === "top" || u.sinif === "ok" || u.sinif === "yelken";
// hazır düzenler: her birlik için karelerin puanı
const DUZEN = {
  hilal: (u, x, y) => u.sinif === "at" || u.sinif === "hafif" ? Math.abs(y - 2) * 4 + x * 1.5 : uzakci(u) ? -Math.abs(y - 2) * 1.5 - x * 2 : -Math.abs(y - 2) * 3 + (u.men > 1 ? -Math.abs(x - 1) * 2 : x * 1.6),
  kama: (u, x, y) => u.sinif === "at" || u.sinif === "kurek" ? -Math.abs(y - 2) * 3 + x * 3 : uzakci(u) ? -x * 3 - Math.abs(y - 2) : -Math.abs(y - 2) + (u.men > 1 ? -Math.abs(x - 1) * 2 : x),
  siper: (u, x, y) => u.sinif === "mizrak" || u.sinif === "kurek" ? x * 4 - Math.abs(y - 2) * 0.4 : uzakci(u) ? -x * 4 - Math.abs(y - 2) * 0.5 : u.sinif === "at" ? -x * 1.5 + Math.abs(y - 2) : -Math.abs(x - 1) * 4 - Math.abs(y - 2) * 0.4,
};
export function diz(M, L, tur, s = 0) {
  const f = DUZEN[tur], S = L.slice().sort((a, b) => uzakci(b) - uzakci(a) || (b.sinif === "at") - (a.sinif === "at"));
  for (const u of S) {
    let en = null, ep = -1e9; for (let x = 0; x < 3; x++) for (let y = 0; y < H; y++) { const X = s ? W - 1 - x : x, t = M.ter[y][X]; if (t === "su" || t === "ada" || burada(M, X, y)) continue; const p = f(u, x, y) + (t === "tepe" && u.men > 1 ? 3 : t === "orman" && u.men === 1 ? 0.5 : 0) + Math.random() * 0.2; if (p > ep) { ep = p; en = [X, y]; } }
    if (en) { [u.x, u.y] = en; u.oldu = false; M.B.push(u); }
  }
}
function tugSec(M, s) { const L = M.B.filter(b => b.s === s && !b.ek); for (const b of M.B) if (b.s === s) b.kom = false; const u = L.find(b => b.tip === "yen" || b.tip === "bas") || L.find(b => !uzakci(b)) || L[0] || M.B.find(b => b.s === s); if (u) u.kom = true; }
export function meydanKur(o) {   // o: { p, ben:{o,n}, dus:{o,n}, oran, top, yagmur, kis }
  W = o.deniz ? 8 : 10; const cb = (COUNTRIES[o.ben.o] || {}).cult || "osm", cd = (COUNTRIES[o.dus.o] || {}).cult || "eu";
  const M = { ...o, tur: 1, sira: 0, bitti: null, ter: [], B: [], fx: [], sec: null, son: 0, el: [], iz: [], emir: Object.fromEntries((o.kart || KART_ILK).map(k => [k, 1])), ofke: 0, para: 0 };
  for (let y = 0; y < H; y++) M.ter.push(Array(W).fill(""));
  const koy = (t, n) => { for (let i = 0, g = 0; i < n && g < 60; g++) { const x = 3 + Math.floor(Math.random() * (W - 6)), y = Math.floor(Math.random() * H); if (!M.ter[y][x]) { M.ter[y][x] = t; i++; } } };
  if (o.deniz) { koy("ada", 3); koy("sig", 3); M.ruz = Math.floor(Math.random() * 4); }
  else { koy("tepe", 2); koy("orman", 3); for (const x of [Math.floor(Math.random() * 2) + 1, W - 2 - Math.floor(Math.random() * 2)]) { M.ter[Math.floor(Math.random() * H)][x] = "tepe"; M.ter[Math.floor(Math.random() * H)][x === 1 || x === W - 2 ? x + (x > 4 ? 1 : -1) : x] = "orman"; } }
  if (!o.deniz && Math.random() < 0.55) { const x = 4 + Math.floor(Math.random() * 2), g = Math.floor(Math.random() * H), g2 = (g + 2 + Math.floor(Math.random() * 2)) % H; for (let y = 0; y < H; y++) M.ter[y][x] = y === g || y === g2 ? "gecit" : "su"; }
  // saflar: ülkenin kendi kolları, müttefik bayraklar, yardıma gelen Kırım atlıları
  const saf = s => {
    const S = s ? o.dus : o.ben, cult = s ? cd : cb, N = o.deniz ? 5 : kolSay(Math.max(o.ben.n, o.dus.n)), mut = (S.mut || []).slice(0, 2), sv = tip => (S.sev || {})[tip] || S.sevG || 1, L = [];
    for (const m of mut) { const mc = (COUNTRIES[m.o] || {}).cult || "eu", kac = Math.max(1, Math.min(2, Math.round(N * m.n / S.n))); for (let i = 0; i < kac; i++) { const tip = o.deniz ? (FILO[mc] || FILO.eu)[1 + i] : (DIZI[mc] || DIZI.eu)[i ? 0 : 3]; L.push(birimYap(M, s, tip, { cult: mc, renk: COUNTRIES[m.o].col, ek: "mut", sev: 1, ad: TIP[tip].ad + " · " + COUNTRIES[m.o].short })); } }
    const kendi = Math.max(3, N - L.length), D = o.deniz ? (FILO[cult] || FILO.eu).slice(0, kendi) : cult === "osm" && !s ? osmDizi(o.mix, kendi) : uzat(cult, kendi);
    for (const tip of D) L.push(birimYap(M, s, tip, { cult, sev: sv(tip) }));
    if (!s && o.tatar) L.push(birimYap(M, 0, "aki", { cult: "tatar", renk: "#4f8fc0", ek: "mut", sev: 2, ad: _t("Kırım atlısı") }));
    return L;
  };
  M.plan = o.plan || (P => P[Math.floor(Math.random() * P.length)])(o.deniz ? ["orta", "ust", "alt", "cift"] : PLANI[cd] || PLANI.eu);
  diz(M, saf(1), M.plan === "bekle" ? "siper" : M.plan === "orta" ? "kama" : "hilal", 1); tugSec(M, 1);
  // hareketli kollar planın kanadına kayar, yolları bellidir
  { let k = 0; for (const u of M.B) { if (uzakci(u) || M.plan === "bekle") continue; const at = u.hiz >= 3 && !u.kom, yan = M.plan === "ust" ? 0 : M.plan === "alt" ? H - 1 : M.plan === "cift" ? (u.y < 2 || (u.y === 2 && k++ % 2) ? 0 : H - 1) : 2; u.wp = M.plan === "orta" ? [3, Math.max(1, Math.min(3, u.y))] : at ? [2, yan] : [W - 5, u.y]; } }
  for (const u of M.B) if (u.wp) { if (["su", "ada"].includes(M.ter[u.wp[1]][u.wp[0]])) { const y = [0, 1, 2, 3, 4].filter(y => !["su", "ada"].includes(M.ter[y][u.wp[0]])).sort((a, b) => Math.abs(a - u.wp[1]) - Math.abs(b - u.wp[1]))[0]; if (y == null) { u.wp = null; continue; } u.wp[1] = y; }
    const D = uzaklik(M, ...u.wp); let p = [u.x, u.y]; u.yol = [p]; for (let i = 0; i < 24 && D[p[1] * W + p[0]] > 0; i++) { const son = u.yol[u.yol.length - 2], yon = son ? [p[0] - son[0], p[1] - son[1]] : [0, Math.sign(u.wp[1] - u.y)]; const n = YON.map(([a, b]) => [p[0] + a, p[1] + b, a === yon[0] && b === yon[1] ? 0 : 0.5]).filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H && D[y * W + x] < D[p[1] * W + p[0]]).sort((a, b) => D[a[1] * W + a[0]] + a[2] - D[b[1] * W + b[0]] - b[2])[0]; if (!n) break; p = [n[0], n[1]]; u.yol.push(p); } }
  M.el = saf(0);
  return M;
}
// rüzgâr: pupadan kolay, pruvadan zor; vuruşta rüzgârüstü olan kazançlı
const ruzgar = (M, dx, dy) => { if (M.ruz == null) return 0; const [a, b] = YON[M.ruz]; return Math.sign(dx * a + dy * b); };
const canli = (M, s) => M.B.filter(b => !b.oldu && (s == null || b.s === s));
const burada = (M, x, y) => M.B.find(b => !b.oldu && b.x === x && b.y === y);
export function erisim(M, u) {
  const E = new Map([[u.y * W + u.x, 0]]), q = [[u.x, u.y, 0]];
  while (q.length) {
    q.sort((a, b) => a[2] - b[2]); const [x, y, c] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H || M.ter[Y][X] === "su" || M.ter[Y][X] === "ada") continue;
      const b = burada(M, X, Y); if (b && b.s !== u.s) continue;
      const n = c + (M.ter[Y][X] === "orman" || M.ter[Y][X] === "gecit" || M.ter[Y][X] === "sig" ? 2 : 1) - 0.34 * ruzgar(M, dx, dy), k = Y * W + X; if (n > Math.max(u.hiz, 1) + (!u.s && M.kanT === M.tur && (u.y === 0 || u.y === H - 1) ? 2 : 0) && !(u.hiz === 1 && c === 0) || (E.has(k) && E.get(k) <= n)) continue;
      E.set(k, n); q.push([X, Y, n]);
    }
  }
  for (const k of [...E.keys()]) { const b = burada(M, k % W, Math.floor(k / W)); if (b && b !== u) E.delete(k); }
  return E;
}
const menzil = (M, u, x, y) => u.men + (u.men > 1 && M.ter[y][x] === "tepe" ? 1 : 0);
export function hasar(M, a, x, y, d) {
  let v = a.guc * (0.35 + 0.65 * a.hp / a.max) * ((USTUN[a.sinif] || {})[d.sinif] || 1);
  const t = M.ter[d.y][d.x]; if (t === "orman" || t === "tepe") v *= 0.76;
  v *= 1 + 0.2 * ruzgar(M, d.x - x, d.y - y);
  if (M.yagmur && (a.sinif === "tufek" || a.sinif === "top")) v *= 0.72;
  if (M.B.some(b => !b.oldu && b.s === a.s && b !== a && mes(b, d) === 1)) v *= 1.25;   // kuşatılan birlik
  if (a.hucum && a.sinif === "at") v *= 1.2;   // koşarak gelen atlı
  if (!a.s && M.kosT === M.tur) v *= 1.25;   // kös çalıyor
  if (M.B.some(b => b !== a && b.s === a.s && b.kom && !b.oldu && Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y)) === 1)) v *= 1.1;   // tuğun yanı
  if (!M.B.some(b => b.s === a.s && b.kom && !b.oldu)) v *= 0.8;   // tuğ düştüyse moral bozuk
  if (a.s && M.metT === M.tur) v *= 0.65; if (a.s && M.dkosT === M.tur) v *= 1.15; if (!a.s && M.pad) v *= 1.06;   // metris, düşman kösü, padişah safta
  return Math.max(4, v);
}
// hedefe vurulabilecek en iyi kare
function vurKare(M, u, d, E = erisim(M, u)) {
  let en = null, ep = -1e9;
  for (const [k, c] of E) { const x = k % W, y = Math.floor(k / W), m = Math.abs(x - d.x) + Math.abs(y - d.y); if (m < 1 || m > menzil(M, u, x, y)) continue; const p = (u.men > 1 ? m * 3 : 0) - c * 0.5 + (M.ter[y][x] === "tepe" ? 3 : M.ter[y][x] === "orman" ? 2 : 0); if (p > ep) { ep = p; en = [x, y]; } }
  return en;
}
// hedefe gerçek yol uzaklığı: nehir köprüden, ada kıyısından dolanılır
function uzaklik(M, tx, ty) {
  const D = Array(W * H).fill(99), q = [[tx, ty]]; D[ty * W + tx] = 0;
  while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of YON) { const X = x + dx, Y = y + dy, k = Y * W + X; if (X < 0 || Y < 0 || X >= W || Y >= H || M.ter[Y][X] === "su" || M.ter[Y][X] === "ada" || D[k] <= D[y * W + x] + 1) continue; D[k] = D[y * W + x] + 1; q.push([X, Y]); } }
  return D;
}
export function yzHamle(M, u) {
  const E = erisim(M, u); let en = null, ep = -1e9;
  for (const d of canli(M, 1 - u.s)) { const k = vurKare(M, u, d, E); if (!k) continue; const v = hasar(M, u, k[0], k[1], d), p = Math.min(v, d.hp) + (v >= d.hp ? 25 : 0) + (d.kom ? 6 : 0); if (p > ep) { ep = p; en = { d, k }; } }
  if (en) return en;
  if (u.s && M.plan === "bekle" && M.tur < 4 && u.hp === u.max) return { k: null };
  if (u.s && u.men > 2 && M.tur < 3) return { k: null };
  if (u.wp && M.tur <= 3 && (u.x !== u.wp[0] || u.y !== u.wp[1])) { const D = uzaklik(M, ...u.wp), yer = u.yol ? u.yol.findIndex(p => p[0] === u.x && p[1] === u.y) : -1; let by = null, bm = 1e9;
    if (yer >= 0) for (let i = u.yol.length - 1; i > yer; i--) if (E.has(u.yol[i][1] * W + u.yol[i][0])) return { k: u.yol[i] };   // ekranda görünen okun yolundan gider
    for (const [k, c] of E) { const m = D[k] + c * 0.01; if (m < bm) { bm = m; by = [k % W, Math.floor(k / W)]; } } return { k: by }; }
  const HD = canli(M, 1 - u.s).map(d => uzaklik(M, d.x, d.y)); let by = null, bm = 1e9; for (const [k, c] of E) { const m = Math.min(...HD.map(D => D[k])) + c * 0.01; if (m < bm) { bm = m; by = [k % W, Math.floor(k / W)]; } }
  return { k: by };
}
const don = M => { if (M.ruz != null && M.tur % 3 === 1) { M.ruz = (M.ruz + (Math.random() < 0.5 ? 1 : 3)) % 4; return true; } return false; };   // üç turda bir rüzgâr döner
const kalan = (M, s) => M.B.filter(b => b.s === s).reduce((t, b) => t + (b.oldu ? (b.kacti ? b.hp * 0.7 : 0) : b.hp), 0) / M.B.filter(b => b.s === s).reduce((t, b) => t + b.max, 0);
const gucPay = M => { const t = s => canli(M, s).reduce((a, b) => a + b.hp * b.guc, 0), a = t(0), b = t(1); return Math.round(100 * a / Math.max(1, a + b)); };   // güç çubuğu: bizim payımız
function bitisBak(M, zaman) {
  const a = canli(M, 0).length, b = canli(M, 1).length; if (a && b && !zaman) return null;
  const ka = kalan(M, 0), kb = kalan(M, 1), kaz = !b || (a > 0 && ka >= kb);
  return M.bitti = { kaz, benK: kaz ? 0.04 + (1 - ka) * 0.24 : 0.18 + (1 - ka) * 0.32, dusK: kaz ? 0.22 + (1 - kb) * 0.38 : 0.04 + (1 - kb) * 0.24 };
}
// vuruşun sayısal sonucu; çizimden bağımsız, deneme de bunu kullanır
export function vur(M, a, d) {
  const uz = mes(a, d) > 1, v = Math.round(hasar(M, a, a.x, a.y, d) * (0.92 + Math.random() * 0.16)), R = { v, geri: 0 };
  const dus = (b, n) => { b.hp = Math.max(0, b.hp - n); if (b.hp <= 0) b.oldu = true; else if (b.hp < b.max * 0.2) { b.oldu = true; b.kacti = true; } };
  dus(d, v); if (!uz && !d.oldu) { R.geri = Math.round(hasar(M, d, d.x, d.y, a) * 0.5); dus(a, R.geri); }
  M.ofke = Math.min(100, (M.ofke || 0) + (a.s ? 5 : 8) + (d.oldu && d.s ? 10 : 0)); a.yaptı = true; return R;
}
// ihtiyat: dizilmeyen birlikler üçüncü turda arkadan yetişir
export function ihtiyat(M) { const G = []; for (const u of M.el.splice(0)) { let en = null; for (let x = 0; x < 3 && !en; x++) for (const y of [2, 1, 3, 0, 4]) if (!en && !burada(M, x, y) && M.ter[y][x] !== "su" && M.ter[y][x] !== "ada") en = [x, y]; if (en) { [u.x, u.y] = en; M.B.push(u); G.push(u); } } return G; }
export function parali(M, k) { const p = PARA[k], u = birimYap(M, 0, p.tip, { cult: p.cult, renk: p.renk, ek: "para", sev: 1, ad: p.ad }); u.pk = k; u.guc *= 0.8; u.hp = u.max = Math.round(u.hp * 0.75); M.el.push(u); return u; }
export function denemeOyna(o, tur = "hilal", pk = []) { const M = meydanKur(o); for (const k of pk) parali(M, k); diz(M, M.el.splice(0), tur); tugSec(M, 0); while (!M.bitti) { for (const s of [0, 1]) { for (const u of canli(M, s)) { if (u.oldu) continue; const h = yzHamle(M, u); u.hucum = h.k && Math.abs(h.k[0] - u.x) + Math.abs(h.k[1] - u.y) > 1; if (h.k) [u.x, u.y] = h.k; if (h.d) vur(M, u, h.d); if (bitisBak(M)) return M; } } if (++M.tur > TUR) bitisBak(M, true); don(M); } return M; }

// ============================================================ ekran
const CSS = `
#my{position:fixed;inset:0;z-index:2147481000;background:#1a0a06;color:#F4E7CC;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:manipulation;font-family:var(--serif)}
#my canvas{position:absolute;inset:0;width:100%;height:100%}
#my .my-u{position:absolute;top:max(6px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:0 12px;align-items:center;width:max-content;max-width:calc(100% - 20px);box-sizing:border-box;padding:4px 16px;border-radius:12px;background:rgba(24,6,8,.82);font-size:18px;font-weight:600;white-space:nowrap}
#my .my-u b{color:#E8C27A}
#my .my-a{position:absolute;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:8px}
#my button{font:inherit;font-size:17px;font-weight:600;color:#F4E7CC;background:rgba(58,12,20,.94);border:1px solid #b8923a;border-radius:12px;min-height:46px;padding:6px 16px;cursor:pointer}
#my button.m{background:#8c2430;border-color:#E8C27A}
#my button:focus-visible{outline:2px solid #ffe2a0;outline-offset:2px}
#my .my-b{position:absolute;left:max(10px,env(safe-area-inset-left));bottom:max(10px,env(safe-area-inset-bottom));font-size:16px;line-height:1.2;padding:6px 12px;border-radius:10px;background:rgba(24,6,8,.78);max-width:46%}
#my .my-b:empty{display:none}
#my .my-k{position:absolute;inset:0;display:grid;place-items:center;background:rgba(16,4,4,.5)}
#my .my-k>div{text-align:center;padding:18px 26px;border-radius:18px;background:rgba(30,8,10,.94);box-shadow:0 0 0 1px #b8923a,0 18px 50px rgba(0,0,0,.6);max-width:min(88vw,460px)}
#my .my-k h2{margin:0 0 6px;font-size:28px;color:#E8C27A}
#my .my-k p{margin:0 0 14px;font-size:19px;line-height:1.3}
#my .my-k .s{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
@media (orientation:portrait){#my .my-b{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 58px);max-width:92%}}
#my .my-h{position:absolute;left:max(10px,env(safe-area-inset-left));top:max(6px,env(safe-area-inset-top));display:flex;gap:6px;width:max-content}
#my .my-h.r{left:auto;right:max(10px,env(safe-area-inset-right))}
#my .my-h button,#my .my-e button{min-height:38px;padding:3px 10px;font-size:15px;display:inline-flex;align-items:center;gap:5px;flex:none;white-space:nowrap}
#my .my-h button[disabled],#my .my-e button[disabled]{opacity:.38;cursor:default}
#my .my-h button.on{background:#8c2430;border-color:#ffe2a0}
#my svg{width:18px;height:18px;flex:none}
#my .my-t{position:absolute;left:max(10px,env(safe-area-inset-left));right:calc(max(10px,env(safe-area-inset-right)) + 132px);bottom:max(6px,env(safe-area-inset-bottom));display:flex;gap:5px;overflow-x:auto;touch-action:none}
#my .my-t button{position:relative;flex:0 1 50px;min-width:36px;height:50px;overflow:hidden;min-height:0;padding:0;border-radius:12px;background:rgba(58,12,20,.8)}
#my .my-t button canvas{position:static;width:48px;height:48px}
#my .my-t button.on{border-color:#ffe2a0;box-shadow:0 0 0 2px #ffe2a0}
#my .my-t button.pr{border-style:dashed}
#my .my-t button.pr i{letter-spacing:0;bottom:0;font-size:13px;font-weight:700;background:rgba(24,6,8,.82);color:#ffe9bc}
#my .my-t button[disabled]{opacity:.4}
#my .my-t button canvas{margin-left:50%;transform:translateX(-50%)}
#my .my-t button i{position:absolute;left:0;right:0;text-align:center;bottom:-1px;text-shadow:0 0 3px #1a0606,0 0 3px #1a0606;font-size:12px;font-style:normal;color:#ffd36a;letter-spacing:-1px}
#my .my-t p{margin:0;align-self:center;font-size:17px;padding:6px 12px;border-radius:10px;background:rgba(24,6,8,.78)}
#my .my-e{position:absolute;left:50%;transform:translateX(-50%);bottom:max(10px,env(safe-area-inset-bottom));display:flex;gap:6px}
@media (max-width:900px) and (orientation:landscape){#my .my-u{font-size:16px;padding:4px 10px}#my .my-u:has(~ .my-h:not([hidden])){left:max(10px,env(safe-area-inset-left));transform:none;justify-content:flex-start;max-width:calc(100% - 310px);font-size:15px;gap:0 8px}#my .my-b{max-width:27%}}
@media (orientation:portrait){#my .my-h{top:calc(max(6px,env(safe-area-inset-top)) + 46px);left:50%;transform:translateX(-50%)}#my .my-h.r{top:calc(max(6px,env(safe-area-inset-top)) + 92px);left:50%;right:auto}#my .my-t{right:10px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 60px);flex-wrap:wrap}#my .my-e{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 112px)}}
@media (max-width:340px) and (orientation:portrait){#my .my-t button{flex-basis:38px;height:46px}}
/* 3B yüz ve savaş çubukları (2.72) */
#my .my-3b{position:absolute;inset:0}#my .my-3b canvas{touch-action:none}#my:not(.uc) .my-3b{visibility:hidden}#my.uc>canvas{background:none;touch-action:none}
#my .my-3{display:block;margin:12px auto 0;min-height:44px;font-size:15px;background:none;border-color:rgba(184,146,58,.6)}
#my .my-u:has(.yn){gap:0;padding:3px 8px;border:2px solid #b8923a;border-radius:10px;background:linear-gradient(#4b1119,#2a080d);box-shadow:0 0 0 2px #2a0a08,0 0 0 3px rgba(184,146,58,.55),0 8px 22px rgba(0,0,0,.45);flex-wrap:nowrap;max-width:min(520px,calc(100% - 300px));left:50%!important;transform:translateX(-50%)!important}
#my .yn{display:flex;align-items:center;gap:7px;min-width:0}#my .yn.d{flex-direction:row-reverse;text-align:right}
#my .yn>span{display:grid;line-height:1.05;min-width:74px}#my .yn b{font-size:15px;overflow:hidden;text-overflow:ellipsis}#my .yn em,#my .or em{font-style:normal;font-size:14px;color:#f4e7cc}
#my .yn u{display:block;height:5px;margin-top:3px;border-radius:3px;background:rgba(0,0,0,.55);overflow:hidden;text-decoration:none}#my .yn u s{display:block;height:100%;background:linear-gradient(90deg,#c9952e,#ffe08a);transition:width .4s}#my .yn.d u s{background:linear-gradient(90deg,#e0553f,#a3201c);margin-left:auto}
#my .ms{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;flex:none;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.28),transparent 55%),var(--r);border:2px solid #d9ab45;box-shadow:0 0 0 1px #2a0a08,inset 0 -4px 8px rgba(0,0,0,.4)}#my .ms svg{width:20px;height:20px}
#my .or{display:grid;text-align:center;line-height:1.1;padding:0 12px;margin:0 8px;border:solid rgba(184,146,58,.5);border-width:0 1px}#my .or b{font-size:16px}
#my .my-g,#my .my-z{position:absolute;top:max(6px,env(safe-area-inset-top));display:flex;gap:6px}#my .my-g{left:max(10px,env(safe-area-inset-left))}#my .my-z{right:max(10px,env(safe-area-inset-right))}
#my .my-g button,#my .my-z button,#my .my-e button{display:grid;justify-items:center;align-content:center;gap:1px;width:58px;height:52px;min-height:44px;padding:0;border-radius:14px;font-size:12px;line-height:1;background:radial-gradient(circle at 50% 30%,#5b1822,#2a080d);border:1.5px solid #b8923a;box-shadow:inset 0 0 0 1px rgba(255,226,160,.15)}
#my .my-g svg,#my .my-z svg{width:20px;height:20px;color:#ffe2a0}
#my .my-e{left:max(10px,env(safe-area-inset-left));transform:none;gap:7px}
#my .my-e button{width:54px;height:54px;border-radius:50%;font-size:12px;background:radial-gradient(circle at 50% 30%,#2c4a78,#101c38);border:2px solid #d9ab45;box-shadow:0 0 0 1px #1a0a06,0 4px 10px rgba(0,0,0,.45),inset 0 0 0 1.5px rgba(255,226,160,.25)}#my .my-e svg{width:20px;height:20px;color:#ffe2a0}
#my .my-e button[disabled]{filter:grayscale(.8)}
#my .my-s{position:absolute;left:calc(max(10px,env(safe-area-inset-left)) + 196px);right:calc(max(10px,env(safe-area-inset-right)) + 226px);bottom:max(8px,env(safe-area-inset-bottom));display:flex;gap:5px;justify-content:center}
#my .my-s button{position:relative;flex:0 1 50px;min-width:0;height:58px;min-height:0;padding:0;overflow:hidden;border-radius:9px 9px 12px 12px;background:linear-gradient(#3d0f17,#22070b);border:1.5px solid #9a7a32}
#my .my-s canvas{position:absolute;inset:auto;left:50%;top:0;transform:translateX(-50%);width:44px;height:44px}#my .my-s i{position:absolute;left:0;right:0;bottom:6px;font:700 12px/1 Georgia,serif;color:#ffe9bc;text-shadow:0 0 3px #000,0 0 3px #000;text-align:center}
#my .my-s u{position:absolute;left:3px;right:3px;bottom:2px;height:3px;border-radius:2px;background:linear-gradient(90deg,#9fd06a var(--k),rgba(0,0,0,.5) var(--k))}
#my .my-s .on{border-color:#fff0c0;box-shadow:0 0 0 2px #ffe2a0,0 0 14px rgba(255,210,110,.5);transform:translateY(-5px)}#my .my-s .yp{opacity:.6}#my .my-s .ol{opacity:.28;filter:grayscale(1)}
#my .my-a [data-m=bitir],#my .my-a [data-m=hucum]{min-height:54px;font-size:18px;border:2px solid #e3b84c;background:linear-gradient(#a42a35,#5f111b);box-shadow:0 0 0 1px #1a0a06,0 4px 12px rgba(0,0,0,.45)}#my .my-a [data-m=cekil]{font-size:15px;padding:6px 10px;min-height:54px}
#my:has(.my-e:not([hidden])) .my-b{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 64px);font-size:15px;padding:4px 10px;max-width:60%}
#my.uc .my-u:not(:has(.yn)){left:50%!important;transform:translateX(-50%)!important;max-width:calc(100% - 470px)!important;justify-content:center!important}
@media (max-width:900px) and (orientation:landscape){#my.uc .my-u:not(:has(.yn)){left:calc(max(10px,env(safe-area-inset-left)) + 128px)!important;transform:none!important;max-width:calc(100% - 462px)!important;justify-content:flex-start!important}}
@media (orientation:portrait){#my.uc .my-u:not(:has(.yn)){max-width:calc(100% - 20px)!important}}
#my.dur::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 4px rgba(255,210,110,.45),inset 0 0 90px rgba(20,6,4,.6);pointer-events:none}
@media (max-width:900px) and (orientation:landscape){#my .my-u:has(.yn){max-width:calc(100% - 272px)}#my .yn>span{min-width:62px}#my .yn b{font-size:14px;max-width:96px}#my .or{padding:0 8px;margin:0 6px}#my .or b{font-size:14px;white-space:nowrap}#my .or em,#my .yn em{font-size:12.5px;white-space:nowrap}#my .ms{width:30px;height:30px}#my .my-a button{padding:6px 10px}}
@media (max-width:700px) and (orientation:landscape){#my .ms{display:none}#my .my-g button,#my .my-z button{width:48px;height:46px;font-size:11px}#my .my-u:has(.yn){max-width:calc(100% - 232px)}#my .my-e button{width:46px;height:46px}#my .my-s{left:166px;right:210px}}
@media (orientation:portrait){#my .my-u:has(.yn){max-width:calc(100% - 16px)}#my .my-g,#my .my-z{top:calc(max(6px,env(safe-area-inset-top)) + 58px)}#my .my-h.r{top:calc(max(6px,env(safe-area-inset-top)) + 116px)}#my .my-h:not(.r){top:calc(max(6px,env(safe-area-inset-top)) + 116px)}
#my .my-s{left:8px;right:8px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 66px)}#my .my-e{bottom:max(10px,env(safe-area-inset-bottom))}#my:has(.my-e:not([hidden])) .my-b{bottom:calc(max(10px,env(safe-area-inset-bottom)) + 134px);max-width:92%}}
@media (max-width:420px) and (orientation:portrait){#my .my-e{gap:4px}#my .my-e button{width:48px;height:48px;font-size:11px}#my .my-a{gap:5px}#my .my-a button{padding:4px 8px;font-size:15px!important}#my .ms{display:none}#my .yn>span{min-width:84px}}
/* kartlar, beceri, güç çubuğu, sonuç (2.80) */
#my .my-tk{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin:0 0 4px}#my .my-tk button{display:grid;justify-items:center;align-content:center;gap:3px;min-width:0;min-height:62px;padding:4px 2px;border-radius:9px;font-size:12px;line-height:1.05;background:linear-gradient(#2b0b11,#1a0508);border-color:#7a5a28;color:#d8c49a}#my .my-tk svg{width:24px;height:24px}#my .my-tk .on{background:linear-gradient(#1f6c67,#123f42);border-color:#ffe2a0;color:#fff6da;box-shadow:0 0 0 1px #ffe2a0}#my .my-tn{display:block;font-style:normal;font-size:15px;min-height:1.3em;margin-bottom:10px;color:#ead7ac}#my .my-k:has(.my-tk)>div{max-width:min(94vw,640px)}
#my .my-e button span{max-width:48px;font-size:10.5px;text-align:center;line-height:1}#my .my-e .bc{position:relative;overflow:hidden;width:60px;height:60px;margin-top:-6px;border:0;background:conic-gradient(#ffcf5a var(--k),#3a1a10 0);box-shadow:0 0 0 1.5px #1a0a06,0 4px 12px #0008}#my .my-e .bc[disabled]{opacity:1;filter:none}#my .bc canvas{position:absolute;inset:4px;width:52px;height:52px;border-radius:50%;background:#5b1822}#my .bc i{position:absolute;right:0;bottom:0;width:22px;height:22px;border-radius:50%;background:#1f6c67;display:grid;place-items:center}#my .my-e .bc svg{width:15px;height:15px}#my .bc:not(.hz) canvas{filter:saturate(.45) brightness(.75)}#my .bc.hz{animation:bcp 1.1s infinite alternate}@keyframes bcp{to{box-shadow:0 0 0 2px #fff0c0,0 0 20px #ffc94a}}
#my .or .gc{display:block;width:100%;min-width:96px;height:8px;margin:2px 0;border-radius:4px;overflow:hidden;background:#a3201c;border:1px solid #1a0a06}#my .gc s{display:block;height:100%;background:linear-gradient(#ffe08a,#c9952e);border-right:2px solid #fff;transition:width .4s}
#my .my-k.son{place-items:center end;background:linear-gradient(90deg,transparent 30%,#14030acc)}#my .sn{margin-right:max(18px,env(safe-area-inset-right));width:300px;padding:14px 20px!important;border-radius:4px!important;background:#2c0913f2!important;box-shadow:inset 0 0 0 3px #1a0509,inset 0 0 0 4px #b8923a,0 0 0 2px #b8923a,0 18px 50px #000a!important}#my .sn-y{position:static!important;width:84px;height:84px;margin:-4px auto 0;display:block;border-radius:50%;background:#5b1822;border:2px solid #d9ab45}#my .sn h2{font-size:32px;margin:2px 0}#my .son:not(.kz) h2{color:#d9a08a}#my .sn-w svg{width:38px;height:38px;fill:#1a0509;stroke:#8d6a33;stroke-width:1.4}#my .sn-w .on{fill:#ffcf5a;stroke:#fff0c0;animation:sny .5s calc(.25s + var(--i)*.22s) cubic-bezier(.2,1.6,.5,1) both}@keyframes sny{from{transform:scale(0) rotate(-60deg)}}#my .sn-t{display:flex;gap:9px;align-items:center;margin:5px 0;text-align:left}#my .sn-t>div{flex:1}#my .sn-t b{font-size:15px}#my .sn-t u{display:block;height:7px;background:#0007;margin:2px 0}#my .sn-t s{display:block;height:100%;background:linear-gradient(90deg,#c9952e,#ffe08a)}#my .sn-t.d s{background:linear-gradient(90deg,#a3201c,#e0553f)}#my .sn-t em{display:flex;justify-content:space-between;font-style:normal;font-size:15px}#my .sn-t small{color:#ff9d86;font-size:14px}#my .sn-g{display:flex;align-items:center;gap:8px;margin:8px 0!important;color:#ffe2a0}#my .sn-g span{flex:1;text-align:left}#my .sn-g svg{width:22px;height:22px}
@media (max-height:430px){#my .sn{padding:8px 18px!important}#my .sn-y{position:static!important;width:64px;height:64px}#my .sn h2{font-size:25px;margin:0}#my .sn-w svg{width:30px;height:30px}#my .sn-t{margin:2px 0}#my .my-k h2{font-size:24px;margin:0}#my .my-k p{margin-bottom:8px;font-size:17px}#my .my-tk button{min-height:54px}}
@media (prefers-reduced-motion:reduce){#my .bc.hz,#my .sn-w .on{animation:none}}
@media (min-width:0){#my .my-s{left:calc(max(10px,env(safe-area-inset-left)) + 322px)}}
#my [hidden]{display:none!important}
`;
// ülkelerin yuvarlak armaları
const ARMA = { osm: '<path d="M15.5 4.5a8 8 0 1 0 0 15 6.3 6.3 0 1 1 0-15z" fill="#f6e9c8"/>', eu: '<path d="M10 3h4v6h6v4h-6v8h-4v-8H4V9h6z" fill="#f6e9c8"/>', saf: '<path d="M12 2l2 6 6-2-3 5 5 3-6 1 1 6-5-4-5 4 1-6-6-1 5-3-3-5 6 2z" fill="#ffd978"/>', rus: '<path d="M11 2h2v4h4v2h-4v3h6v2h-6v4l3 2-1 2-2-1v2h-2v-9H5v-2h6V8H7V6h4z" fill="#f6e9c8"/>' }; ARMA.tatar = ARMA.fas = ARMA.kir = ARMA.osm; ARMA.reb = '<path d="M5 4l14 14-2 2L3 6zM19 4L5 18l2 2L21 6z" fill="#f6e9c8"/>';
let cur = null;
export const meydanOn = () => !!cur;
export function meydanKapat() { if (!cur) return; const c = cur; cur = null; if (c.birak) c.birak(); c.kok.remove(); }
// Sonuç: null (paşa yönetsin) ya da { kaz, benK, dusK }
export function meydanAc(o) {
  meydanKapat(); Object.assign(SAAT, { t: performance.now(), son: performance.now(), hiz: 1, dur: false });
  if (!document.getElementById("my-css")) { const s = document.createElement("style"); s.id = "my-css"; s.textContent = CSS; document.head.appendChild(s); }
  const M = meydanKur(o), kok = document.createElement("div"); kok.id = "my"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Savaş meydanı"));
  const dA = COUNTRIES[o.dus.o].short;
  kok.innerHTML = `<canvas aria-label="${_t("Savaş meydanı")}"></canvas><div class="my-u" hidden></div><div class="my-g" hidden></div><div class="my-z" hidden></div><div class="my-s" hidden></div><div class="my-b" aria-live="polite"></div><div class="my-h r" hidden></div><div class="my-t" hidden></div><div class="my-e" hidden></div><div class="my-a" hidden><button type="button" data-m="cekil">🚩 ${_t("Geri çekil")}</button><button type="button" class="m" data-m="bitir">${_t("Turu bitir")}</button></div>
  <div class="my-k"><div><h2>${esc(PROV[o.p].name)}</h2><p>${o.deniz ? _t("Donanman") : _t("Ordun")} <b>${fmtN(o.ben.n)}</b> ⚔ ${esc(dA)} <b>${fmtN(o.dus.n)}</b>${o.deniz ? "<br>💨 " + _t("Rüzgârı arkana al") : ""}${M.yagmur ? "<br>🌧 " + _t("Barut ıslak") : ""}</p><div class="my-tk" role="group" aria-label="${_t("Taktik kartları")}"></div><em class="my-tn"></em><div class="s"><button type="button" class="m" data-m="basla">⚔ ${o.deniz ? _t("Denize açıl") : _t("Meydana in")}</button><button type="button" data-m="pasa">${_t("Paşaya bırak")}</button></div>${ucVar() ? `<button type="button" class="my-3" data-m="uc"></button>` : ""}</div></div>`;
  document.body.appendChild(kok); sfx("kos");
  const cv = kok.querySelector("canvas"), ust = kok.querySelector(".my-u"), bil = kok.querySelector(".my-b"), alt = kok.querySelector(".my-a"), kart = kok.querySelector(".my-k"), sagu = kok.querySelector(".my-h"), tepsi = kok.querySelector(".my-t"), emir = kok.querySelector(".my-e"), goz = kok.querySelector(".my-g"), zmn = kok.querySelector(".my-z"), kartlar = kok.querySelector(".my-s");
  return new Promise(ver => {
    const me = cur = { kok, M, mesgul: true }; let L = { x: 0, y: 0, cw: 1, ch: 1 };
    const kapan = r => { meydanKapat(); ver(r && M.para ? { ...r, para: M.para } : r); };
    // bekleme savaşın saatine bağlıdır: duraklatınca o da durur
    const bek = ms => new Promise(r => { const son = saat() + (azHareket() ? ms * 0.4 : ms), bak = () => { const k = son - saat(); if (k <= 0 || cur !== me) r(); else setTimeout(bak, Math.max(8, Math.min(120, k / SAAT.hiz))); }; bak(); });
    // ---- 3B yüz: iner inmez sahneyi devralır; her hatada 2B kaldığı yerden sürer
    let U3 = null; const ucKap = document.createElement("div"); ucKap.className = "my-3b"; kok.prepend(ucKap);
    const ucDus = e => { if (!U3) return; const x = U3; U3 = null; ucHata("meydan", e); try { x.birak(); } catch (q) { /* zaten gitti */ } kok.classList.remove("uc"); M.zemin = null; gozYaz(); };
    const renkOf = s => COUNTRIES[s ? o.dus.o : o.ben.o].col;
    const ucAc = () => { if (U3 || !ucAcik()) return; ucAl("meydan").then(m => { if (cur !== me || U3 || !ucIstek()) return; const t0 = performance.now(); U3 = m.meydan3(ucKap, M, o, { renkOf, dinle: cv, kayip: ucDus, yavas: ucYavasSoz, tut: e => { if (!U3) return false; if (!M.diz) return true; const [x, y] = U3.kare(e), b = burada(M, x, y); return !(b && !b.s && (!M.tut || M.tut.s || M.tut === b || !M.el.includes(M.tut))); } }); U3.ciz(saat(), saat() / 1000, azHareket()); kok.classList.add("uc"); U3.acilis = performance.now() - t0; gozYaz(); }).catch(e => { if (U3) ucDus(e); else ucHata("meydan", e); }); };
    me.birak = () => { if (U3) { const x = U3; U3 = null; try { x.birak(); } catch (q) { /* zaten gitti */ } } };
    // ---- taktik kartları: sekizden dördü seçilir, seçim hatırlanır
    const KS = o.kartlar || [...KART_ILK], tkYaz = (k, ek) => { const q = kart.querySelector(".my-tk"); if (!q) return; q.innerHTML = Object.entries(KART).map(([i, K]) => `<button type="button" data-k="${i}" class="${KS.includes(i) ? "on" : ""}" aria-pressed="${KS.includes(i)}">${icon(K.ic)}<span>${K.ad()}</span></button>`).join(""); kart.querySelector(".my-tn").textContent = ek || (k ? KART[k].ne() : _t`Savaşa ${KART_SAY} kart götür.`); };
    const tkSec = k => { const i = KS.indexOf(k); if (i >= 0) KS.splice(i, 1); else { if (KS.length >= KART_SAY) KS.shift(); KS.push(k); } sound("card"); tkYaz(k); M.emir = Object.fromEntries(KS.map(x => [x, 1])); if (o.kartYaz) o.kartYaz(KS); };
    const ucDugme = () => { const b = kok.querySelector(".my-3"); if (b) b.textContent = ucIstek() ? _t("Görünüm: 3B") : _t("Görünüm: 2B"); };
    const gozYaz = () => {
      goz.innerHTML = U3 ? `<button type="button" data-z="kus">${icon('<path d="M12 5C6 5 2.5 12 2.5 12S6 19 12 19s9.5-7 9.5-7S18 5 12 5z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>')}<span>${M.goz === "kus" ? _t("Merkez") : _t("Kuşbakışı")}</span></button><button type="button" data-z="yer">${icon('<path d="M12 3v13M6 11l6 6 6-6M5 21h14" stroke="currentColor" stroke-width="2.2" fill="none"/>')}<span>${M.goz === "yer" ? _t("Yukarı") : _t("Yere in")}</span></button>` : "";
      zmn.innerHTML = `<button type="button" data-z="hiz" aria-label="${_t("Hız")} ${SAAT.hiz}">${icon('<path d="M3 5l8 7-8 7zM12 5l8 7-8 7z" fill="currentColor"/>')}<span>${SAAT.hiz}×</span></button><button type="button" data-z="dur" aria-pressed="${SAAT.dur}">${icon(SAAT.dur ? '<path d="M6 4l14 8-14 8z" fill="currentColor"/>' : '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>')}<span>${SAAT.dur ? _t("Sürdür") : _t("Duraklat")}</span></button>`; goz.hidden = !U3 || !kart.hidden; zmn.hidden = !kart.hidden || !!M.diz; kok.classList.toggle("dur", SAAT.dur);
    };
    const orta = u => U3 ? U3.orta(u) : [L.x + (u.x + 0.5) * L.cw, L.y + (u.y + 0.86) * L.ch];
    // ---- harp planı: birlikler tek tek dizilir
    const icon = x => `<svg viewBox="0 0 24 24" aria-hidden="true">${x}</svg>`;
    const DZ = { hilal: [_t("Hilal"), '<path d="M4 4c9 0 9 16 0 16 14 2 18-18 0-16z" fill="currentColor"/>'], kama: [_t("Kama"), '<path d="M4 4l16 8-16 8 5-8z" fill="currentColor"/>'], siper: [_t("Siper"), '<path d="M7 4h3v16H7zM14 4h3v16h-3z" fill="currentColor"/>'] };
    const kap = () => canli(M, 0).length + M.el.length;
    const sinifAd = L => L.map(k => SINIF[k] ? SINIF[k]() : k).join(", ");
    const bilgi = u => { const iyi = Object.entries(USTUN[u.sinif] || {}).filter(([, v]) => v > 1).map(x => x[0]), kotu = Object.keys(USTUN).filter(k => (USTUN[k][u.sinif] || 1) > 1.15); return `<b>${esc(u.ad)}</b><span>${"★".repeat(u.sev)}</span>${iyi.length ? `<span style="color:#a8dc86">▲ ${esc(sinifAd(iyi))}</span>` : ""}${kotu.length ? `<span style="color:#ff9d86">▼ ${esc(sinifAd(kotu))}</span>` : ""}`; };
    const planYaz = () => {
      ust.innerHTML = M.tut ? bilgi(M.tut) : `<span>${esc(dA)}</span><b>${esc(PLAN[M.plan]())}</b>`;
      sagu.innerHTML = Object.entries(DZ).map(([k, [ad, x]]) => `<button type="button" data-d="${k}"${M.dz === k ? ' class="on"' : ""}>${icon(x)}${ad}</button>`).join("");
      tepsi.innerHTML = M.el.length ? "" : M.tut ? "" : `<p>${_t("Saf hazır. Yerini değiştirmek için birliğe dokun.")}</p>`;
      const al = o.para, dugme = (u, ad) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", ad); const q = 2, z = document.createElement("canvas"); z.width = z.height = 48 * q; const c = z.getContext("2d"); c.scale(q, q); c.beginPath(); c.rect(0, 0, 48, 48); c.clip(); birlik(c, { ...u, kom: false, hp: u.sinif === "at" || M.deniz ? 1 : u.max * 0.5, vt: 0, st: 0, t0: 0 }, u.sinif === "top" ? 20 : 24, M.deniz ? 46 : 38, { cw: 44, ch: 48 }, 0.4, u.renk || COUNTRIES[o.ben.o].col, 0); b.appendChild(z); const i = document.createElement("i"); b.appendChild(i); tepsi.appendChild(b); return [b, i]; };
      for (const u of M.el) { const [b, i] = dugme(u, u.ad); b.dataset.u = u.id; if (M.tut === u) b.className = "on"; i.textContent = "★".repeat(u.sev); }
      if (!M.deniz && al && !M.para) for (const [k, p] of Object.entries(PARA)) { const tut = Math.round(p.c * al.k), [b, i] = dugme({ ...TIP[p.tip], cult: p.cult, renk: p.renk, max: TIP[p.tip].hp, ph: 1 }, p.ad + " " + tut); b.dataset.p = k; b.title = p.ad; b.classList.add("pr"); b.disabled = al.altin < tut; i.textContent = "🪙" + tut; }
      alt.innerHTML = `<button type="button" class="m" data-m="hucum"${canli(M, 0).length < 3 ? " disabled" : ""}>⚔ ${M.el.length && canli(M, 0).length >= 3 ? _t("Temkinli başla") : _t("Hücum!")}</button>`;
    };
    const plana = () => { M.diz = true; M.goz = ""; kart.hidden = true; ust.hidden = sagu.hidden = tepsi.hidden = alt.hidden = false; bil.innerHTML = ""; me.mesgul = false; M.tut = M.el[0] || null; planYaz(); gozYaz(); sfx("davul"); };
    const yerOlur = (x, y) => x >= 0 && x < 3 && y >= 0 && y < H && M.ter[y][x] !== "su" && M.ter[y][x] !== "ada";
    const koyBir = (u, x, y) => {
      if (!yerOlur(x, y)) return false; const e = burada(M, x, y); if (e === u) return true;
      if (e) { if (M.el.includes(u)) { M.B.splice(M.B.indexOf(e), 1); M.el.push(e); } else { e.x = u.x; e.y = u.y; } }
      if (M.el.includes(u)) { M.el.splice(M.el.indexOf(u), 1); M.B.push(u); } u.x = x; u.y = y; u.kt = saat(); M.dz = ""; tugSec(M, 0); M.kat = kap(); sound(u.sinif === "at" ? "nal" : u.sinif === "top" ? "wood" : "step"); return true;
    };
    const hazir = k => { const L = M.B.filter(b => !b.s).concat(M.el); M.B = M.B.filter(b => b.s); M.el = []; diz(M, L, k); tugSec(M, 0); const t = saat(); M.B.filter(b => !b.s).forEach((b, i) => b.kt = t + i * 45); M.dz = k; M.tut = null; sound("davul"); planYaz(); };
    // ---- savaş içi emirler: her biri bir kez
    const bec = o.kom && BEC[o.kom.dal], yuz = (cv, id, b) => { cv.width = cv.height = b * 2; const c = cv.getContext("2d"); c.scale(2, 2); drawTalker(c, b / 2, b * 2.05, b * 2.6, "sen", { t: 1.2, look: PASHA_LOOK(id), expr: "kararli" }); };
    const emirYaz = () => { emir.innerHTML = (bec ? `<button type="button" class="bc${M.ofke >= 100 ? " hz" : ""}" data-e="bec" style="--k:${M.ofke}%" aria-label="${esc(bec.ad())} ${yuzde(Math.round(M.ofke))}" title="${esc(bec.ne())}"${M.ofke >= 100 ? "" : " disabled"}><canvas></canvas><i>${icon(bec.ic)}</i></button>` : "") + Object.keys(M.emir).map(k => `<button type="button" data-e="${k}" title="${esc(KART[k].ne())}"${M.emir[k] ? "" : " disabled"}>${icon(KART[k].ic)}<span>${KART[k].ad()}</span></button>`).join(""); const q = emir.querySelector(".bc canvas"); if (q) yuz(q, o.kom.id, 54); };
    const ofkeYaz = () => { const b = emir.querySelector(".bc"); if (!b) return; b.style.setProperty("--k", M.ofke + "%"); const hz = M.ofke >= 100; if (hz && b.disabled) { sfx("yuksel"); duyur(bec.ad() + "!", 900); } b.disabled = !hz; b.classList.toggle("hz", hz); };
    // kartın ya da becerinin sonucu ekranda: sayılar, patlama, oklar
    async function goster(R, k) {
      if (R.ok && U3) { U3.okYagmuru(R.ok); sound("bow"); await bek(900); } else if (R.ok) { const q = orta(R.yer); for (let i = 0; i < 9; i++) M.fx.push({ t: "mermi", tip: "ok", a: [q[0] - 160 - i * 9, q[1] - 220], b: [q[0] + (i % 3 - 1) * 26, q[1] + (i % 4) * 5], t0: saat() + i * 30, len: 420 }); sound("bow"); await bek(520); }
      if (R.pat) { sound("gok"); for (const [d] of R.vur) { if (U3) U3.patlama(d); else M.fx.push({ t: "toz", p: orta(d), t0: saat(), len: 700 }); } M.sar = saat(); await bek(260); }
      if (R.tuz) { sound("chime"); if (U3) U3.patlama(R.yer, 1); }
      if (k === "gul" || k === "bec") { sound("chime"); if (U3) U3.kos(); }
      for (const [b, n] of R.vur) if (n) { b.st = n > 0 ? saat() : b.st; if (b.oldu) b.ot = saat(); M.fx.push({ t: "yazi", s: n > 0 ? "−" + n : "+" + -n, p: orta(b), u: b, t0: saat(), len: 950 }); } yaz(); await bek(520);
    }
    const duyur = (s, len = 1300) => M.fx.push({ t: "duyuru", s, t0: saat(), len });
    async function emirVer(k) {
      if (me.mesgul || M.sira || M.bitti || (k === "bec" ? M.ofke < 100 || !bec : !M.emir[k])) return; const u0 = M.sec;
      if (k === "bec" || !["kos", "kan", "yay"].includes(k)) {
        me.mesgul = true; const R = k === "bec" ? beceriOyna(M, o.kom.dal) : kartOyna(M, k); if (!R) { me.mesgul = false; return; } if (k === "bec") M.ofke = 0; else M.emir[k] = 0; emirYaz(); duyur((k === "bec" ? bec : KART[k]).ad() + "!", 1000); if (k === "bec") sfx("kos"); sec(null);
        await goster(R, k); if (cur !== me || son()) return; me.mesgul = false; if (u0 && !u0.oldu && !u0.yaptı) sec(u0); else sonraki(); return;
      }
      M.emir[k] = 0; emirYaz();
      if (k === "kos") { M.kosT = M.tur; duyur(_t("Kösler vurdu: +%25 güç")); sfx("kos"); sound("davul"); if (U3) U3.kos(); }
      if (k === "kan") { M.kanT = M.tur; duyur(_t("Kanatlar açıldı: kenarda +2 adım")); sound("nal"); }
      if (k === "yay") {
        me.mesgul = true; const L = canli(M, 0).filter(u => u.men > 1).map(u => [u, canli(M, 1).filter(d => mes(u, d) <= menzil(M, u, u.x, u.y)).sort((a, b) => hasar(M, u, u.x, u.y, b) - hasar(M, u, u.x, u.y, a))[0]]).filter(x => x[1]);
        if (!L.length) { M.emir.yay = 1; emirYaz(); duyur(_t("Menzilde düşman yok"), 900); me.mesgul = false; return; }
        duyur(_t("Yaylım ateşi!"), 900); sec(null);
        for (const [u, d] of L) { const h = d.oldu ? canli(M, 1).find(x => mes(u, x) <= menzil(M, u, u.x, u.y)) : d; if (!h) continue; const y = u.yaptı; await vurus(u, h); u.yaptı = y; if (cur !== me) return; if (son()) return; }
        me.mesgul = false;
      }
      if (u0 && !u0.oldu && !u0.yaptı) sec(u0); else sonraki();
    }
    function basla() {
      if (canli(M, 0).length < 3) return; M.diz = false; M.tut = null; M.kat = canli(M, 0).length; sagu.hidden = tepsi.hidden = true; tugSec(M, 0);
      alt.innerHTML = `<button type="button" data-m="cekil">🚩 ${_t("Geri çekil")}</button><button type="button" class="m" data-m="bitir">${_t("Turu bitir")}</button>`;
      emir.hidden = false; emirYaz(); duyur(_t("Hücum!")); sfx("kos"); sound("davul"); me.mesgul = false; sonraki();
    }
    const yaz = () => { ofkeYaz();
      if (!M.bitti) { const yan = s => { const C = COUNTRIES[s ? o.dus.o : o.ben.o], k = kalan(M, s), tug = M.B.some(b => b.s === s && b.kom && !b.oldu), mo = Math.round(100 * Math.max(0, k * (tug ? 1 : 0.8))); return `<span class="yn${s ? " d" : ""}"><i class="ms" style="--r:${C.col}">${icon(ARMA[C.cult] || ARMA.eu)}</i><span><b>${esc(C.short)}</b><em>${fmtN((s ? o.dus.n : o.ben.n) * k)}</em><u title="${_t("Moral")}" aria-label="${_t("Moral")} ${mo}"><s style="width:${mo}%"></s></u></span></span>`; };
        ust.innerHTML = `${yan(0)}<span class="or"><b>${_t("Tur")} ${Math.min(M.tur, TUR)}/${TUR}</b><u class="gc" role="img" aria-label="${_t("Güç")} ${yuzde(gucPay(M))}"><s style="width:${gucPay(M)}%"></s></u><em>${M.ruz != null ? "💨 " + OK[M.ruz] + " " : ""}${M.sira ? esc(dA) : _t("Sıra sende")}</em></span>${yan(1)}`; }
      kartYaz(); gozYaz();
      const u = M.sec; bil.innerHTML = M.sira ? "" : u ? `<b>${esc(u.ad)}</b> ${"★".repeat(u.sev)} · ${fmtN(o.ben.n * u.hp / M.B.filter(b => !b.s).reduce((t, b) => t + b.max, 0))} ${M.deniz ? _t("gemi") : _t("asker")}` : _t("Bir birliğine dokun");
    };
    // alttaki birlik kartları: resim, kalan asker, seçili olan parlak
    const kartYaz = () => {
      const LB = M.B.filter(b => !b.s && b.id), no = LB.map(b => b.id).join(); if (kartlar.dataset.no !== no) { kartlar.dataset.no = no; kartlar.innerHTML = ""; for (const u of LB) { const b = document.createElement("button"), q = 2, z = document.createElement("canvas"); b.type = "button"; b.dataset.b = u.id; z.width = z.height = 44 * q; const c = z.getContext("2d"); c.scale(q, q); c.beginPath(); c.rect(0, 0, 44, 44); c.clip(); birlik(c, { ...u, kom: false, hp: u.sinif === "at" || M.deniz ? 1 : u.max * 0.5, vt: 0, st: 0, t0: 0 }, u.sinif === "top" ? 18 : 22, M.deniz ? 42 : 35, { cw: 40, ch: 44 }, 0.4, u.renk || COUNTRIES[o.ben.o].col, 0); b.append(z, document.createElement("i"), document.createElement("u")); kartlar.append(b); } }
      for (const b of kartlar.children) { const u = M.B.find(q => q.id === +b.dataset.b), y = u.oldu ? 0 : Math.max(1, Math.round(u.hp / u.max * 100)); b.className = (M.sec === u ? "on " : "") + (u.oldu ? "ol" : u.yaptı ? "yp" : ""); b.style.setProperty("--k", y + "%"); b.children[1].textContent = yuzde(y); b.setAttribute("aria-label", u.ad + " " + yuzde(y)); b.disabled = !!u.oldu; } kartlar.hidden = !!M.diz || !kart.hidden;
    };
    const sec = u => { M.sec = u; M.E = u ? erisim(M, u) : null; M.hed = u ? canli(M, 1).filter(d => vurKare(M, u, d, M.E)) : []; yaz(); };
    const sonraki = () => sec(canli(M, 0).find(b => !b.yaptı) || null);
    async function yuru(u, k) { u.hucum = false; if (!k || (k[0] === u.x && k[1] === u.y)) return; u.gx = u.x; u.gy = u.y; u.x = k[0]; u.y = k[1]; u.t0 = saat(); u.sure = U3 ? 520 + 190 * (Math.abs(u.x - u.gx) + Math.abs(u.y - u.gy)) : 380; if (U3) U3.yuru(u, u.sure, U3.yolDunya([[u.gx, u.gy], k])); u.hucum = Math.abs(u.x - u.gx) + Math.abs(u.y - u.gy) > 1; if (u.sinif === "at") for (let i = 0; i < 3; i++) M.fx.unshift({ t: "toz", p: [L.x + (u.gx + (u.x - u.gx) * i / 3 + 0.5) * L.cw, L.y + (u.gy + (u.y - u.gy) * i / 3 + 0.9) * L.ch], t0: saat() + i * 110, len: 700 }); sound(M.deniz ? "water" : u.sinif === "at" ? "nal" : "step"); await bek(u.sure + 10); u.t0 = 0; }
    async function vurus(a, d) {
      const uz = mes(a, d) > 1; a.vt = saat(); a.vh = d; if (U3) U3.vurus(a, d, uz, 480); else if (!azHareket()) { const q = orta(d); M.kam = { x: q[0], y: q[1] - L.ch * 0.4, t0: a.vt, len: uz ? 950 : 800, g: hasar(M, a, a.x, a.y, d) >= d.hp ? 0.24 : 0.09 }; } sound(a.sinif === "top" || a.sinif === "yelken" ? "gok" : a.sinif === "tufek" ? "hit" : a.sinif === "ok" ? "bow" : "clang");
      if (uz) { M.fx.push({ t: "mermi", tip: a.sinif === "yelken" ? "top" : a.sinif, a: orta(a), b: orta(d), t0: saat(), len: 300 }); await bek(U3 ? 480 : 300); } else await bek(U3 ? 380 : 160);
      const R = vur(M, a, d); d.st = saat(); if (U3) U3.isabet(a, d, R); yaz(); if (d.oldu) d.ot = saat(); if (a.oldu) a.ot = saat();
      if (a.sinif === "top" || a.sinif === "yelken") M.sar = saat();
      if (a.sinif === "tufek" || a.sinif === "top" || a.sinif === "yelken") M.fx.unshift({ t: "duman", p: orta(a), yon: a.s ? -1 : 1, t0: saat(), len: 2600 });
      if (!M.deniz) for (const [b, n] of [[d, R.v], [a, R.geri]]) for (let i = 0; i < Math.min(5, Math.ceil(n / 9)); i++) M.iz.push({ x: b.x + 0.12 + Math.random() * 0.76, y: b.y + 0.35 + Math.random() * 0.55, a: Math.random() * 3, r: b.renk || COUNTRIES[b.s ? o.dus.o : o.ben.o].col, k: Math.floor(Math.random() * 3) });
      const p = orta(d); M.fx.push({ t: "yazi", s: "−" + R.v, p, u: d, t0: saat(), len: 900 }, { t: "toz", p, t0: saat(), len: 600 });
      if (R.geri) M.fx.push({ t: "yazi", s: "−" + R.geri, p: orta(a), u: a, t0: saat(), len: 900 });
      if (d.kom && d.oldu) { M.fx.push({ t: "duyuru", s: M.deniz ? (d.s ? _t("Düşman sancak gemisi battı!") : _t("Baştarda battı!")) : d.s ? _t("Düşman sancağı düştü!") : _t("Tuğ düştü!"), t0: saat(), len: 1300 }); sfx(d.s ? "yuksel" : "dus"); }
      await bek(U3 ? 620 : 360);
    }
    async function hamle(u, k, d) { me.mesgul = true; sec(null); await yuru(u, k); if (cur !== me) return; if (d) await vurus(u, d); if (cur !== me) return; u.yaptı = true; if (son()) return; me.mesgul = false; sonraki(); if (!M.sec) await dusmanTuru(); }
    async function dusmanTuru() {
      if (me.mesgul) return; me.mesgul = true; sec(null); M.sira = 1; alt.hidden = emir.hidden = true; yaz(); await bek(350); if (M.tur === 4) { M.dkosT = 4; duyur(_t`${dA} saflarında davullar: güçleri +${yuzde(15)}`); sound("davul"); await bek(700); if (cur !== me) return; }
      for (const u of canli(M, 1)) { if (cur !== me) return; if (u.oldu) continue; if (u.tuz === M.tur) { M.fx.push({ t: "yazi", s: _t("Pusuda"), p: orta(u), u, t0: saat(), len: 800 }); continue; } const h = yzHamle(M, u); await yuru(u, h.k); if (h.d) await vurus(u, h.d); if (cur !== me) return; if (son()) return; }
      M.tur++; if (M.tur > TUR && son(true)) return; if (don(M)) M.fx.push({ t: "duyuru", s: _t("Rüzgâr döndü") + " " + OK[M.ruz], t0: saat(), len: 1300 });
      M.sira = 0; for (const b of M.B) b.yaptı = false; alt.hidden = false; emir.hidden = false;
      if (M.tur >= 3 && M.el.length) { const G = ihtiyat(M); if (G.length) { const t = saat(); G.forEach((u, i) => { u.gx = -1.2; u.gy = u.y; u.t0 = t; u.sure = 700 + i * 120; }); duyur(_t("Yedekler yetişti!")); sfx("yuksel"); sound("nal"); await bek(760 + G.length * 120); G.forEach(u => u.t0 = 0); if (cur !== me) return; } } me.mesgul = false; sonraki();
    }
    function son(zaman) {
      const r = M.bitti || bitisBak(M, zaman); if (!r) return false;
      me.mesgul = true; alt.hidden = emir.hidden = true; bil.innerHTML = ""; ust.hidden = kartlar.hidden = goz.hidden = zmn.hidden = true; SAAT.dur = false; kok.classList.remove("dur"); if (U3) { U3.son(r.kaz); const t = r.kaz && (canli(M, 0).find(b => b.kom) || canli(M, 0)[0]); if (t && !azHareket()) setTimeout(() => { if (cur === me && U3) U3.yereIn(t, 1); }, 500); }
      setTimeout(() => { if (cur !== me) return; sfx(r.kaz ? "zafer" : "bozgun"); r.yil = !r.kaz ? 0 : r.benK < 0.12 ? 3 : r.benK < 0.2 ? 2 : 1; r.gan = r.kaz && !o.deniz ? Math.round(o.dus.n * r.dusK / 1000 * (1.2 + r.yil * 0.4)) : 0; const cb = (s, K) => { const S = s ? o.dus : o.ben, C = COUNTRIES[S.o]; return `<div class="sn-t${s ? " d" : ""}"><i class="ms" style="--r:${C.col}">${icon(ARMA[C.cult] || ARMA.eu)}</i><div><b>${esc(C.short)}</b><u><s style="width:${Math.round(100 - K * 100)}%"></s></u><em>${fmtN(S.n * (1 - K))}<small>−${fmtN(S.n * K)}</small></em></div></div>`; };
        kart.className = "my-k son" + (r.kaz ? " kz" : ""); kart.innerHTML = `<div class="sn">${o.kom ? '<canvas class="sn-y"></canvas>' : ""}<h2>${r.kaz ? _t("Zafer!") : _t("Bozgun")}</h2><div class="sn-w" aria-label="${r.yil}/3">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < r.yil ? "on" : ""}" style="--i:${i}"><path d="M12 1.5l3.1 6.9 7.4.8-5.5 5 1.5 7.3L12 17.8 5.5 21.5 7 14.2l-5.5-5 7.4-.8z"/></svg>`).join("")}</div>${cb(0, r.benK)}${cb(1, r.dusK)}${r.gan ? `<p class="sn-g">${simgeSvg("kese")}<span>${_t("Ganimet")}</span><b>+${fmtN(r.gan)}</b></p>` : ""}<div class="s"><button type="button" class="m" data-m="son">${_t("Devam")}</button></div></div>`; { const q = kart.querySelector(".sn-y"); if (q) yuz(q, o.kom.id, 84); } kart.hidden = false; kart.querySelector("button").focus(); }, U3 ? 1500 : 700);
      return true;
    }
    const kare = e => { if (U3) return U3.kare(e); const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left - L.x) / L.cw), Math.floor((e.clientY - r.top - L.y) / L.ch)]; };
    // planda sürükle bırak ya da dokun dokun
    kok.addEventListener("pointerdown", e => {
      if (!M.diz) return; const b = e.target.closest("[data-u]"), [x, y] = kare(e), v = b ? null : e.target === cv ? burada(M, x, y) : null, u = b ? M.el.find(q => q.id === +b.dataset.u) : v;
      if (u && u.s) { M.tut = u; M.sur = null; planYaz(); return; }
      if (u && (b || !M.tut || M.tut.s || !M.el.includes(M.tut))) { const once = M.tut === u; if (!b && M.tut && !M.tut.s && M.tut !== u) { M.sur = { u: M.tut, x0: e.clientX, y0: e.clientY, dokun: true }; return; } M.tut = u; M.sur = { u, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, once }; sound("click"); planYaz(); return; }
      if (e.target === cv && M.tut && !M.tut.s) M.sur = { u: M.tut, x0: e.clientX, y0: e.clientY, dokun: true };
    });
    kok.addEventListener("pointermove", e => { const s = M.sur; if (!M.diz || !s || s.dokun) return; s.x = e.clientX; s.y = e.clientY; if (Math.hypot(s.x - s.x0, s.y - s.y0) > 9) s.oynadi = true; if (U3) { M.surYer = U3.nokta(e); M.surKare = U3.kare(e, true); } });
    kok.addEventListener("pointerup", e => { const s = M.sur; M.sur = M.surYer = M.surKare = null; if (!M.diz || !s || (s.dokun && U3 && U3.surdu())) return; if (!s.dokun && !s.oynadi) { if (s.once && !M.el.includes(s.u)) { M.tut = null; planYaz(); } return; } const [x, y] = kare(e); if (koyBir(s.u, x, y)) M.tut = M.el[0] || null; else if (s.dokun) M.tut = null; planYaz(); });
    kok.addEventListener("pointercancel", () => { M.sur = null; });
    kok.addEventListener("click", e => {
      const tk = e.target.closest("[data-k]"); if (tk && !M.bitti) return tkSec(tk.dataset.k);
      const dz = e.target.closest("[data-d]"), pr = e.target.closest("[data-p]"), em = e.target.closest("[data-e]");
      if (dz && M.diz) return hazir(dz.dataset.d);
      if (em && SAAT.dur) return; if (em) return void emirVer(em.dataset.e);
      if (pr && M.diz) { const p = PARA[pr.dataset.p]; M.para += Math.round(p.c * o.para.k); M.tut = parali(M, pr.dataset.p); sound("coin"); planYaz(); return; }
      const gz = e.target.closest("[data-z]"), kb = e.target.closest("[data-b]");
      if (gz) { const k = gz.dataset.z; sound("click");
        if (k === "hiz") SAAT.hiz = SAAT.hiz === 1 ? 2 : SAAT.hiz === 2 ? 3 : 1; if (k === "dur") { saat(); SAAT.dur = !SAAT.dur; }
        if (k === "kus" && U3) { M.goz = M.goz === "kus" ? "" : "kus"; if (M.goz) U3.kusbakisi(); else U3.merkez(); } if (k === "yer" && U3) { M.goz = M.goz === "yer" ? "" : "yer"; if (M.goz) U3.yereIn(M.sec || M.tut || canli(M, 0)[0]); else U3.merkez(); } gozYaz(); return; }
      if (kb) { const u = M.B.find(q => q.id === +kb.dataset.b); if (u && !u.oldu && !u.yaptı && !me.mesgul && !M.sira && !M.bitti && !SAAT.dur) { sec(u); sound("click"); if (U3 && M.goz === "yer") U3.yereIn(u); } return; }
      const m = e.target.closest("[data-m]");
      if (m) {
        const k = m.dataset.m; if (k === "uc") { ucKoy(!ucIstek()); ucDugme(); if (ucIstek()) ucAc(); else if (U3) { const x = U3; U3 = null; x.birak(); kok.classList.remove("uc"); M.zemin = null; } return; } if (SAAT.dur && k !== "cekil") return;
        if (k === "pasa") return kapan(null);
        if (k === "basla") { plana(); return; }
        if (k === "hucum") return basla();
        if (k === "son") return kapan(M.bitti);
        if (me.mesgul) return;
        if (k === "cekil") { M.bitti = { kaz: false, benK: 0.12 + (1 - kalan(M, 0)) * 0.2, dusK: (1 - kalan(M, 1)) * 0.2 }; son(); return; }
        if (k === "bitir") dusmanTuru();
        return;
      }
      if (me.mesgul || M.bitti || M.diz || !kart.hidden || SAAT.dur || e.target !== cv || (U3 && U3.surdu())) return;
      const [x, y] = kare(e); if (x < 0 || y < 0 || x >= W || y >= H) return;
      const b = burada(M, x, y), u = M.sec;
      if (b && !b.s) { if (!b.yaptı) { sec(b); sound("click"); } return; }
      if (!u) return;
      if (b) { const k = vurKare(M, u, b, M.E); if (k) hamle(u, k, b); else M.fx.push({ t: "yazi", s: isEN ? "Too far" : "Uzak", p: orta(b), t0: saat(), len: 700 }); return; }
      if (M.E.has(y * W + x)) hamle(u, [x, y], null);
    });
    const dongu = () => { if (cur !== me) return; requestAnimationFrame(dongu); const now = saat(); const q = Math.min(2, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (cv.width !== Math.round(w * q) || cv.height !== Math.round(h * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); M.zemin = null; } const c = cv.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0); if (U3) { c.clearRect(0, 0, w, h); try { U3.ciz(now, now / 1000, azHareket()); cizUst(c, M, w, h, now, U3); return; } catch (e) { ucDus(e); } } L = duzen(w, h); if (!M.zemin) M.zemin = zemin(M, w, h, q, L); c.save();
      if (M.sar && now - M.sar < 340) { const g = 5 * (1 - (now - M.sar) / 340); c.translate(Math.sin(now / 17) * g, Math.cos(now / 13) * g * 0.7); }
      if (M.kam) { const k = (now - M.kam.t0) / M.kam.len; if (k >= 1) M.kam = null; else { const z = 1 + M.kam.g * Math.sin(Math.PI * Math.min(1, k * 1.1 > 1 ? 1 : k * 1.1)); c.translate(M.kam.x, M.kam.y); c.scale(z, z); c.translate(-M.kam.x, -M.kam.y); } }
      c.drawImage(M.zemin, 0, 0, w, h); ciz(c, M, w, h, now, L, o); c.restore();
      if (M.diz && M.sur && M.sur.oynadi) { const r = cv.getBoundingClientRect(), u = M.sur.u; c.globalAlpha = 0.85; birlik(c, u, M.sur.x - r.left, M.sur.y - r.top + L.ch * 0.2, L, now / 1000, u.renk || COUNTRIES[o.ben.o].col, now); c.globalAlpha = 1; } };
    // deneme kancası: bilgisayarın önerdiği hamlenin ekrandaki yeri (yalnız test sayfasında kullanılır)
    if (window.THRONE) window.__myM = () => ({ M, L, U3, SAAT });
    if (window.THRONE) window.__my = () => { if (cur !== me || me.mesgul || M.bitti || !M.sec) return null; if (U3) { const h = yzHamle(M, M.sec), k = h.d ? [h.d.x, h.d.y] : h.k; return k && !(k[0] === M.sec.x && k[1] === M.sec.y) ? (h.d ? U3.govde(h.d) : U3.kareOrta(...k)).slice(0, 2) : "dur"; } const h = yzHamle(M, M.sec), k = h.d ? [h.d.x, h.d.y] : h.k; return k && !(k[0] === M.sec.x && k[1] === M.sec.y) ? [L.x + (k[0] + 0.5) * L.cw, L.y + (k[1] + 0.5) * L.ch] : "dur"; };
    tkYaz(); if (o.kartlar) M.emir = Object.fromEntries(KS.map(x => [x, 1])); requestAnimationFrame(dongu); ucDugme(); ucAc(); kart.querySelector("button").focus();
  });
}
function duzen(w, h) { const dik = h > w, ch0 = dik ? w / W * 1.45 : (h - 104) / H, cw = Math.min((w - (dik ? 8 : 40)) / W, ch0 * 1.75), ch = Math.min(ch0, cw * 1.45); return { cw, ch, x: (w - cw * W) / 2, y: dik ? (h - ch * H) / 2 : 46 }; }
function zemin(M, w, h, q, L) {
  if (M.deniz) return deniz(M, w, h, q, L);
  const z = document.createElement("canvas"); z.width = Math.round(w * q); z.height = Math.round(h * q); const c = z.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, h), A = M.kis ? ["#b9c4cc", "#dfe5e6", "#aab4b4"] : M.yagmur ? ["#5f6e6a", "#7f8f5e", "#56663f"] : ["#d9a566", "#a9b063", "#6f8444"]; g.addColorStop(0, A[0]); g.addColorStop(Math.max(0.02, (L.y - 20) / h), M.kis ? "#e4e6e2" : M.yagmur ? "#8a968e" : "#f0d59a"); g.addColorStop(Math.min(0.9, L.y / h), A[1]); g.addColorStop(1, A[2]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = M.kis ? "#9aa8b2" : "#7d6a52"; c.beginPath(); c.moveTo(0, L.y - 4); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * w, L.y - 14 - Math.abs(Math.sin(i * 0.7) + Math.sin(i * 1.7)) * 13); c.lineTo(w, L.y - 4); c.fill();
  for (let i = 0; i < w * h / 900; i++) { c.fillStyle = i % 3 ? "rgba(40,60,20,.13)" : "rgba(255,240,180,.12)"; const x = rs(i) * w, y = L.y + rs(i + 999) * (h - L.y); c.fillRect(x, y, 2 + rs(i + 5) * 5, 1.6); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = L.x + x * L.cw, Y = L.y + y * L.ch, t = M.ter[y][x], cx = X + L.cw / 2, cy = Y + L.ch / 2;
    if ((x + y) % 2) { c.fillStyle = "rgba(50,40,10,.075)"; c.fillRect(X, Y, L.cw, L.ch); }
    if (t === "su" || t === "gecit") { const s = c.createLinearGradient(X, 0, X + L.cw, 0); s.addColorStop(0, "#4f8c9c"); s.addColorStop(0.5, "#2f6a80"); s.addColorStop(1, "#4f8c9c"); c.fillStyle = s; c.fillRect(X + L.cw * 0.08, Y - 0.5, L.cw * 0.84, L.ch + 1); }
    if (t === "gecit") { c.fillStyle = "#8a6238"; for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "#94693c" : "#7d5630"; c.fillRect(X - L.cw * 0.02 + i * L.cw * 0.116, Y + L.ch * 0.2, L.cw * 0.108, L.ch * 0.6); } c.fillStyle = "#5a3a1c"; c.fillRect(X - 2, Y + L.ch * 0.17, L.cw + 4, 4); c.fillRect(X - 2, Y + L.ch * 0.79, L.cw + 4, 4); }
    if (t === "tepe") { for (const [r, k] of [[0.5, "#8b8a4a"], [0.37, "#a19d58"], [0.22, "#b8b16c"]]) { c.fillStyle = M.kis ? ["#b2bcc0", "#ccd5d7", "#e8eded"][r === 0.5 ? 0 : r === 0.37 ? 1 : 2] : k; c.beginPath(); c.ellipse(cx, cy + L.ch * (0.2 - (0.5 - r) * 0.5), L.cw * r, L.ch * r * 0.72, 0, 0, TAU); c.fill(); } }
    if (t === "orman") for (let i = 0; i < 6; i++) { const ax = X + L.cw * (0.14 + 0.145 * i), ay = Y + L.ch * (i % 2 ? 0.52 : 0.3), s = Math.min(L.cw, L.ch) * 0.36; c.fillStyle = "#5a3c22"; c.fillRect(ax - 1.5, ay, 3, s * 0.35); c.fillStyle = M.kis ? "#dfe8e6" : i % 2 ? "#3c5a30" : "#4c6d3a"; c.beginPath(); c.moveTo(ax, ay - s * 0.7); c.lineTo(ax + s * 0.36, ay + s * 0.12); c.lineTo(ax - s * 0.36, ay + s * 0.12); c.fill(); }
  }
  c.strokeStyle = "rgba(60,40,16,.26)"; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= W; x++) { c.moveTo(L.x + x * L.cw, L.y); c.lineTo(L.x + x * L.cw, L.y + H * L.ch); } for (let y = 0; y <= H; y++) { c.moveTo(L.x, L.y + y * L.ch); c.lineTo(L.x + W * L.cw, L.y + y * L.ch); } c.stroke();
  return z;
}
function silahCiz(c, s, tur, vk) {
  c.lineCap = "round";
  if (tur === "ok") { const g = vk < 1 ? 0.02 : 0.1; c.strokeStyle = "#6a3f1c"; c.lineWidth = Math.max(1.4, s * 0.035); c.beginPath(); c.arc(s * 0.12, -s * 0.5, s * 0.26, -1.15, 1.15); c.stroke(); c.strokeStyle = "rgba(245,235,210,.9)"; c.lineWidth = 1; c.beginPath(); c.moveTo(s * 0.226, -s * 0.737); c.lineTo(s * (0.226 - g), -s * 0.5); c.lineTo(s * 0.226, -s * 0.263); c.stroke(); return; }
  const kalk = vk < 1 ? 0.12 : 0; c.strokeStyle = "#5e3a1c"; c.lineWidth = Math.max(2, s * 0.06); c.beginPath(); c.moveTo(s * 0.02, -s * 0.4); c.lineTo(s * 0.3, -s * (0.5 + kalk * 0.3)); c.stroke(); c.strokeStyle = "#3a3d42"; c.lineWidth = Math.max(1.4, s * 0.035); c.beginPath(); c.moveTo(s * 0.26, -s * (0.49 + kalk * 0.3)); c.lineTo(s * 0.72, -s * (0.65 - kalk * 0.6)); c.stroke();
}
// açık deniz zemini: kareler hafif, adalar ve sığlıklar belirgin
function deniz(M, w, h, q, L) {
  const z = document.createElement("canvas"); z.width = Math.round(w * q); z.height = Math.round(h * q); const c = z.getContext("2d"); c.setTransform(q, 0, 0, q, 0, 0);
  const A = M.yagmur || M.kis ? ["#7d8d98", "#a9b7ba", "#4b7482", "#1d4152"] : ["#e9a868", "#f8dba4", "#3f93a4", "#16506c"], g = c.createLinearGradient(0, 0, 0, h), u = Math.max(0.05, (L.y - 6) / h); g.addColorStop(0, A[0]); g.addColorStop(u - 0.01, A[1]); g.addColorStop(u, A[2]); g.addColorStop(1, A[3]); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = "rgba(60,70,90,.45)"; c.beginPath(); c.moveTo(0, L.y - 6); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * w, L.y - 8 - Math.max(0, Math.sin(i * 0.55) + Math.sin(i * 1.3)) * 9); c.lineTo(w, L.y - 6); c.fill();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = L.x + x * L.cw, Y = L.y + y * L.ch, t = M.ter[y][x], cx = X + L.cw / 2, cy = Y + L.ch / 2; if ((x + y) % 2) { c.fillStyle = "rgba(255,255,255,.045)"; c.fillRect(X, Y, L.cw, L.ch); }
    if (t === "sig") for (const [r, k] of [[0.48, "rgba(150,214,200,.3)"], [0.36, "rgba(196,232,200,.34)"], [0.2, "rgba(236,226,176,.42)"]]) { c.fillStyle = k; c.beginPath(); c.ellipse(cx, cy, L.cw * r, L.ch * r * 0.8, 0.1, 0, TAU); c.fill(); }
    if (t === "ada") { for (const [r, k, o] of [[0.5, "rgba(210,240,230,.45)", 0.06], [0.44, "#e2cd94", 0.03], [0.35, "#8f9a58", 0], [0.24, "#a8ad6a", -0.07]]) { c.fillStyle = k; c.beginPath(); c.ellipse(cx, cy + L.ch * (o + 0.06), L.cw * r, L.ch * r * 0.74, 0, 0, TAU); c.fill(); } for (let i = 0; i < 5; i++) { const ax = cx + (i - 2) * L.cw * 0.13, ay = cy + L.ch * ((i % 2) * 0.1), s = Math.min(L.cw, L.ch) * 0.34; c.fillStyle = "#33502c"; c.beginPath(); c.moveTo(ax, ay - s); c.quadraticCurveTo(ax + s * 0.26, ay - s * 0.3, ax + s * 0.1, ay); c.lineTo(ax - s * 0.1, ay); c.quadraticCurveTo(ax - s * 0.26, ay - s * 0.3, ax, ay - s); c.fill(); } }
  }
  c.strokeStyle = "rgba(230,250,250,.17)"; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= W; x++) { c.moveTo(L.x + x * L.cw, L.y); c.lineTo(L.x + x * L.cw, L.y + H * L.ch); } for (let y = 0; y <= H; y++) { c.moveTo(L.x, L.y + y * L.ch); c.lineTo(L.x + W * L.cw, L.y + y * L.ch); } c.stroke();
  return z;
}
function gemi(c, u, x, y, L, t, renk, now) {
  const yon = u.s ? -1 : 1, vk = u.vt ? k01((now - u.vt) / 330) : 1, s = Math.min(L.cw * 0.56, L.ch * 0.66) * (u.tip === "bas" ? 1.12 : u.tip === "kal" ? 0.8 : 1), atil = u.men === 1 && vk < 1 ? Math.sin(vk * Math.PI) * L.cw * 0.34 : 0, tit = u.st && now - u.st < 260 ? Math.sin(now / 16) * 3 : 0, bat = u.oldu && !u.kacti && u.ot ? k01((now - u.ot) / 700) : 0;
  c.save(); c.translate(x + atil * yon + tit, y - L.ch * 0.16 + bat * L.ch * 0.25);
  if (u.sinif === "yelken") kalyon(c, s, renk, t + u.ph, yon, u.cult, bat); else galley(c, 0, 0, s, renk, t + u.ph, yon, { tempo: u.t0 ? 2.2 : 0.7, sink: bat, alpha: c.globalAlpha, fire: u.hp / u.max < 0.45 });
  if (u.kom) banner(c, -yon * s * 0.5, -s * 0.3, s * 0.62, renk, t, u.cult);
  if (u.hp / u.max < 0.45 && !bat) for (let i = 0; i < 4; i++) { const v = (t * 0.5 + i / 4) % 1; c.fillStyle = `rgba(40,34,34,${0.45 * (1 - v)})`; c.beginPath(); c.arc(-yon * s * 0.1 + Math.sin(i * 3 + t) * 3, -s * (0.3 + v * 0.9), s * (0.08 + v * 0.16), 0, TAU); c.fill(); }
  if (vk < 1 && u.sinif === "yelken") for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(245,240,225,${0.85 * (1 - vk)})`; c.beginPath(); c.arc(yon * s * (-0.3 + i * 0.22), s * (0.02 - vk * 0.12), s * (0.08 + vk * 0.16), 0, TAU); c.fill(); }
  c.restore();
}
// yüksek bordalı yelkenli: iki kat top lumbarı, üç direk, kare yelkenler
function kalyon(c, s, renk, t, yon, cult, bat) {
  c.save(); c.scale(yon, 1); c.rotate(Math.sin(t * 1.2) * 0.03 + bat * 0.5); c.strokeStyle = `rgba(255,255,255,.5)`; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(-s * 0.7, s * 0.14); c.quadraticCurveTo(0, s * 0.22, s * 0.72, s * 0.12); c.stroke();
  c.strokeStyle = "#3a2614"; c.lineWidth = s * 0.035; for (const [m, k] of [[-0.36, 0.72], [0.02, 1], [0.38, 0.78]]) { c.beginPath(); c.moveTo(m * s, 0); c.lineTo(m * s, -s * k); c.stroke(); }
  const d = 0.06 + 0.02 * Math.sin(t * 1.7); for (const [m, a, b, g] of [[-0.36, 0.64, 0.34, 0.15], [0.02, 0.9, 0.6, 0.17], [0.02, 0.56, 0.24, 0.2], [0.38, 0.7, 0.36, 0.16]]) { c.fillStyle = "#f1e6cc"; c.strokeStyle = "rgba(90,64,30,.6)"; c.lineWidth = s * 0.014; c.beginPath(); c.moveTo((m - g) * s, -a * s); c.lineTo((m + g) * s, -a * s); c.quadraticCurveTo((m + g + d) * s, -(a + b) / 2 * s, (m + g) * s, -b * s); c.lineTo((m - g) * s, -b * s); c.quadraticCurveTo((m - g + d) * s, -(a + b) / 2 * s, (m - g) * s, -a * s); c.fill(); c.stroke(); }
  c.fillStyle = renk; c.beginPath(); c.moveTo(s * 0.02, -s); for (let i = 1; i <= 4; i++) c.lineTo(s * (0.02 - i * 0.07), -s + Math.sin(t * 6 - i) * s * 0.02 + i * s * 0.01); c.lineTo(s * 0.02, -s * 0.9); c.fill();
  c.fillStyle = "#6a4426"; c.strokeStyle = "#2e180a"; c.lineWidth = s * 0.016; c.beginPath(); c.moveTo(-s * 0.66, -s * 0.32); c.lineTo(-s * 0.36, -s * 0.26); c.lineTo(-s * 0.32, -s * 0.13); c.lineTo(s * 0.36, -s * 0.13); c.lineTo(s * 0.42, -s * 0.22); c.lineTo(s * 0.78, -s * 0.28); c.quadraticCurveTo(s * 0.62, s * 0.14, s * 0.42, s * 0.15); c.lineTo(-s * 0.5, s * 0.15); c.quadraticCurveTo(-s * 0.64, 0, -s * 0.66, -s * 0.32); c.fill(); c.stroke();
  c.strokeStyle = renk; c.lineWidth = s * 0.045; c.beginPath(); c.moveTo(-s * 0.62, -s * 0.1); c.lineTo(s * 0.58, -s * 0.08); c.stroke(); c.fillStyle = "#1a0e08"; for (let i = 0; i < 6; i++) c.fillRect(-s * 0.44 + i * s * 0.16, 0, s * 0.055, s * 0.055); c.fillStyle = "#e3b84c"; c.beginPath(); c.arc(-s * 0.66, -s * 0.38, s * 0.04, 0, TAU); c.fill(); c.restore();
}
function birlik(c, u, x, y, L, t, renk, now) {
  if (u.sinif === "kurek" || u.sinif === "hafif" || u.sinif === "yelken") return gemi(c, u, x, y, L, t, renk, now);
  const s = Math.min(L.ch * 0.78, L.cw * 0.8), kos = u.t0 ? 1 : 0, yon = u.s ? -1 : 1, n = Math.max(1, Math.ceil(u.hp / u.max * (u.sinif === "at" ? 3 : u.sinif === "top" ? 2 : 5)));
  const vk = u.vt ? k01((now - u.vt) / 330) : 1, atil = u.men === 1 && vk < 1 ? Math.sin(vk * Math.PI) * L.cw * 0.28 : 0, tit = u.st && now - u.st < 260 ? Math.sin(now / 16) * 3 : 0;
  c.save(); c.translate(x + atil * yon + tit, y);
  c.fillStyle = u.s ? "rgba(40,20,20,.42)" : "rgba(250,220,130,.42)"; c.beginPath(); c.ellipse(0, 0, L.cw * 0.42, L.ch * 0.14, 0, 0, TAU); c.fill();
  c.scale(yon, 1);
  if (u.kom) banner(c, -L.cw * 0.3, 0, s * 0.72, renk, t, u.cult);
  if (u.sinif === "top") { askerR(c, s * 0.8, renk, { cult: u.cult, t, walk: kos, silah: "yok" }); cannon(c, L.cw * 0.12, 0, s * 0.95, 1, vk < 1 ? 1 - vk : 0); }
  else if (u.sinif === "at") for (let i = 0; i < n; i++) horse(c, (i - (n - 1) / 2) * L.cw * 0.25, -(i % 2) * L.ch * 0.15, s * 0.78, renk, u.cult, t + u.ph + i, kos || atil ? 1 : 0, 1, i * 5 + Math.round((u.ph || 0) * 7));
  else for (let i = 0; i < n; i++) { c.save(); c.translate((i % 3 - 1) * L.cw * 0.22 + (i > 2 ? L.cw * 0.11 : 0), i > 2 ? 0 : -L.ch * 0.15); askerR(c, s * 0.82, renk, { cult: u.cult, t: t + u.ph + i, walk: kos || atil ? 1 : 0, silah: u.sinif === "mizrak" ? "mizrak" : "yok" }); if (u.sinif !== "mizrak") silahCiz(c, s * 0.82, u.sinif, vk); c.restore(); }
  if (vk < 1 && u.sinif === "tufek") { c.fillStyle = `rgba(245,240,225,${0.8 * (1 - vk)})`; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(L.cw * (0.3 + vk * 0.2), -s * (0.4 + i * 0.14), s * (0.08 + vk * 0.14), 0, TAU); c.fill(); } }
  c.restore();
}
// plan ekranı: kendi yarın ışıklı, düşmanın yolları kırmızı oklarla
function planCiz(c, M, L, t, nab) {
  for (let y = 0; y < H; y++) for (let x = 0; x < 3; x++) { if (M.ter[y][x] === "su" || M.ter[y][x] === "ada") continue; const bos = !burada(M, x, y); c.fillStyle = `rgba(255,226,150,${bos ? 0.13 + (M.tut && !M.tut.s ? nab * 0.13 : 0) : 0.06})`; c.fillRect(L.x + x * L.cw + 2, L.y + y * L.ch + 2, L.cw - 4, L.ch - 4); }
  c.strokeStyle = "rgba(255,226,150,.75)"; c.lineWidth = 2; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(L.x + 3 * L.cw, L.y); c.lineTo(L.x + 3 * L.cw, L.y + H * L.ch); c.stroke(); c.setLineDash([]);
  for (const u of canli(M, 1)) {
    if (!u.wp) { if (u.men > 1) { c.strokeStyle = "rgba(200,50,40,.3)"; c.lineWidth = 1.5; c.setLineDash([3, 5]); c.beginPath(); c.ellipse(L.x + (u.x + 0.5) * L.cw, L.y + (u.y + 0.5) * L.ch, L.cw * (u.men + 0.5), L.ch * (u.men + 0.5), 0, 0, TAU); c.save(); c.clip(new Path2D(`M${L.x} ${L.y}h${L.cw * W}v${L.ch * H}h${-L.cw * W}z`)); c.stroke(); c.restore(); c.setLineDash([]); } continue; }
    if (!u.yol || u.yol.length < 2) continue; const kal = u.sinif === "at" ? 5 : 3.5, P = u.yol.map(([x, y]) => [L.x + (x + 0.5) * L.cw, L.y + (y + 0.6) * L.ch]), b = P[P.length - 1], m = P[P.length - 2]; P[0][0] -= L.cw * 0.25;
    c.strokeStyle = "rgba(188,34,26,.62)"; c.lineWidth = kal; c.lineCap = "round"; c.setLineDash([12, 9]); c.lineDashOffset = -t * 26; c.beginPath(); c.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) c.arcTo(...P[i], ...P[i + 1], L.ch * 0.4); c.lineTo(...b); c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
    const yo = Math.atan2(b[1] - m[1], b[0] - m[0]), g = kal * 3; c.fillStyle = "rgba(188,34,26,.85)"; c.beginPath(); c.moveTo(b[0] + Math.cos(yo) * g, b[1] + Math.sin(yo) * g); c.lineTo(b[0] + Math.cos(yo + 2.3) * g, b[1] + Math.sin(yo + 2.3) * g); c.lineTo(b[0] + Math.cos(yo - 2.3) * g, b[1] + Math.sin(yo - 2.3) * g); c.fill();
  }
}
function ciz(c, M, w, h, now, L, o) {
  const t = now / 1000, u0 = M.sec, nab = 0.5 + 0.5 * Math.sin(t * 4);
  if (M.deniz) {   // dalgalar ve rüzgâr çizgileri: esiş yönü ekrandan okunur
    const [rx, ry] = YON[M.ruz]; c.strokeStyle = "rgba(235,250,250,.22)"; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < 46; i++) { const x = rs(i) * w + Math.sin(t * 0.8 + i) * 6, y = L.y + rs(i + 50) * (h - L.y), g = 7 + rs(i + 9) * 9; c.moveTo(x - g, y); c.quadraticCurveTo(x, y - 4 - Math.sin(t * 1.6 + i) * 2, x + g, y); } c.stroke();
    c.lineCap = "round"; for (let i = 0; i < 16; i++) { const u = (t * 0.32 + rs(i + 3)) % 1, U = rx ? w : h - L.y, p = (u * 1.3 - 0.15) * U, yan = rs(i + 21) * (rx ? h - L.y : w), z = U * 0.09, dal = Math.sin(u * 9 + i) * 5, X = v => rx ? (rx > 0 ? p + v : U - p - v) : yan + dal, Y = v => ry ? L.y + (ry > 0 ? p + v : U - p - v) : L.y + yan + dal; c.strokeStyle = `rgba(255,255,255,${0.5 * Math.sin(Math.PI * u)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(X(0), Y(0)); c.lineTo(X(z), Y(z)); c.stroke(); }
  }
  for (const z of M.iz) { c.save(); c.translate(L.x + z.x * L.cw, L.y + z.y * L.ch); c.rotate(z.a); const g = Math.min(L.cw, L.ch) * 0.09; if (z.k === 0) { c.fillStyle = "rgba(70,30,16,.35)"; c.beginPath(); c.ellipse(0, 0, g * 1.5, g * 0.8, 0, 0, TAU); c.fill(); } else if (z.k === 1) { c.strokeStyle = "#5b4630"; c.lineWidth = 2; c.beginPath(); c.moveTo(-g * 1.6, 0); c.lineTo(g * 1.6, 0); c.stroke(); } else { c.fillStyle = z.r; c.strokeStyle = "rgba(30,16,8,.7)"; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, g, 0, TAU); c.fill(); c.stroke(); } c.restore(); }
  if (M.diz) planCiz(c, M, L, t, nab);
  if (u0 && M.E) for (const k of M.E.keys()) { const x = L.x + (k % W) * L.cw, y = L.y + Math.floor(k / W) * L.ch; c.fillStyle = `rgba(255,232,150,${0.24 + nab * 0.1})`; c.fillRect(x + 2, y + 2, L.cw - 4, L.ch - 4); }
  if (u0) { c.strokeStyle = "#ffe9a8"; c.lineWidth = 3; c.strokeRect(L.x + u0.x * L.cw + 2, L.y + u0.y * L.ch + 2, L.cw - 4, L.ch - 4); }
  for (const d of (u0 && M.hed) || []) { c.fillStyle = `rgba(190,30,30,${0.2 + nab * 0.16})`; c.strokeStyle = "#e0453a"; c.lineWidth = 2.5; c.fillRect(L.x + d.x * L.cw + 2, L.y + d.y * L.ch + 2, L.cw - 4, L.ch - 4); c.strokeRect(L.x + d.x * L.cw + 3, L.y + d.y * L.ch + 3, L.cw - 6, L.ch - 6); }
  for (const u of M.B.slice().sort((a, b) => a.y - b.y)) {
    const ok = u.ot ? (now - u.ot) / 700 : 0; if (u.oldu && (!u.ot || ok > 1)) continue;
    const k = u.t0 ? yumusak(k01((now - u.t0) / u.sure)) : 1, X = u.t0 ? u.gx + (u.x - u.gx) * k : u.x, Y = u.t0 ? u.gy + (u.y - u.gy) * k : u.y, x = L.x + (X + 0.5) * L.cw + (u.kacti ? ok * L.cw * (u.s ? 1.4 : -1.4) : 0), y = L.y + (Y + 0.86) * L.ch;
    c.globalAlpha = u.oldu ? 1 - ok : !u.s && u.yaptı && !M.sira ? 0.62 : 1; birlik(c, u, x, y, L, t, u.renk || COUNTRIES[u.s ? o.dus.o : o.ben.o].col, now);
    if (M.diz && M.tut === u) { c.strokeStyle = "#ffe9a8"; c.lineWidth = 3; c.strokeRect(L.x + u.x * L.cw + 2, L.y + u.y * L.ch + 2, L.cw - 4, L.ch - 4); }
    if (!u.oldu && (u.sev > 1 || u.ek)) { c.font = `700 ${Math.max(11, L.ch * 0.15)}px Georgia, serif`; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "rgba(20,8,4,.8)"; c.fillStyle = u.ek === "para" ? "#ffd36a" : u.ek ? "#9fd4f5" : "#ffe2a0"; const s = (u.ek === "para" ? "¤" : u.ek ? "⚑" : "") + (u.sev > 1 ? "★".repeat(u.sev) : ""), yy = y - L.ch * 0.66, xx = x + L.cw * 0.3; c.strokeText(s, xx, yy); c.fillText(s, xx, yy); }
    if (!u.oldu) { const bw = L.cw * 0.62, bx = x - bw / 2, by = y + L.ch * 0.045, f = u.hp / u.max; c.fillStyle = "rgba(20,8,4,.75)"; c.fillRect(bx - 1, by - 1, bw + 2, 6); c.fillStyle = f > 0.55 ? "#7fc05a" : f > 0.3 ? "#e8b840" : "#d8443a"; c.fillRect(bx, by, bw * f, 4);
      if (u0 && M.hed && M.hed.includes(u)) { const v = Math.min(u.hp, hasar(M, u0, 0, 0, u)) / u.max; c.fillStyle = `rgba(255,255,255,${0.35 + nab * 0.5})`; c.fillRect(bx + bw * (f - v), by, bw * v, 4); } }
    c.globalAlpha = 1;
  }
  M.fx = M.fx.filter(f => now - f.t0 < f.len);
  for (const f of M.fx) {
    if (now < f.t0) continue; const k = k01((now - f.t0) / f.len);
    if (f.t === "duman") for (let i = 0; i < 6; i++) { const r = L.ch * (0.12 + 0.3 * cik(k) + rs(i) * 0.08); c.fillStyle = `rgba(236,230,214,${0.42 * (1 - k)})`; c.beginPath(); c.arc(f.p[0] + f.yon * L.cw * (0.3 + k * 0.5 + rs(i + 7) * 0.4), f.p[1] - L.ch * (0.42 + k * 0.45 + rs(i + 3) * 0.2), r, 0, TAU); c.fill(); }
    if (f.t === "mermi") { const x = f.a[0] + (f.b[0] - f.a[0]) * k, y = f.a[1] - L.ch * 0.4 + (f.b[1] - f.a[1]) * k - Math.sin(k * Math.PI) * L.ch * (f.tip === "tufek" ? 0.05 : 0.8); c.fillStyle = "#2a1a10"; if (f.tip === "top") { c.beginPath(); c.arc(x, y, L.ch * 0.08, 0, TAU); c.fill(); } else for (let i = 0; i < 4; i++) c.fillRect(x + i * 7 - 10, y + (i % 2) * 7 - 4, f.tip === "ok" ? 13 : 5, 2.5); }
    if (f.t === "toz") for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = L.ch * 0.42 * cik(k); c.fillStyle = `rgba(226,204,160,${0.75 * (1 - k)})`; c.beginPath(); c.arc(f.p[0] + Math.cos(a) * r, f.p[1] - L.ch * 0.2 + Math.sin(a) * r * 0.5, L.ch * (0.07 + 0.07 * k), 0, TAU); c.fill(); }
    if (f.t === "yazi" || f.t === "duyuru") { const D = f.t === "duyuru", fs = D ? Math.min(40, w * 0.07) : Math.max(18, L.ch * 0.34); c.font = `700 ${fs}px "Cormorant Garamond", Georgia, serif`; c.textAlign = "center"; c.globalAlpha = Math.min(1, (1 - k) * 2); c.lineWidth = fs * 0.2; c.strokeStyle = "rgba(30,6,4,.85)"; c.fillStyle = D ? "#ffe2a0" : "#ffd9c4"; const x = D ? w / 2 : f.p[0], y = D ? h * 0.45 : f.p[1] - L.ch * (0.6 + k * 0.4); c.strokeText(f.s, x, y); c.fillText(f.s, x, y); c.globalAlpha = 1; }
  }
  if (M.yagmur) yagmurCiz(c, M, w, h, t);
}

// 3B sahnenin üstüne 2B yazılan her şey: can çubuğu, yıldız, hasar, duyuru, yağmur
function cizUst(c, M, w, h, now, U) {
  const t = now / 1000, u0 = M.sec, nab = 0.5 + 0.5 * Math.sin(t * 4); c.textAlign = "center";
  for (const u of M.B) { if (u.oldu) continue; const [x, y, z] = U.orta(u); if (z > 1 || x < -40 || x > w + 40 || y < 30) continue; const bw = Math.max(26, Math.min(54, w * 0.045)), bx = x - bw / 2, by = y - 14, f = u.hp / u.max; c.fillStyle = "rgba(20,8,4,.8)"; c.fillRect(bx - 1.5, by - 1.5, bw + 3, 7); c.fillStyle = u.s ? "#d8443a" : f > 0.55 ? "#7fc05a" : f > 0.3 ? "#e8b840" : "#e8803a"; c.fillRect(bx, by, bw * f, 4);
    if (u0 && M.hed && M.hed.includes(u)) { const v = Math.min(u.hp, hasar(M, u0, 0, 0, u)) / u.max; c.fillStyle = `rgba(255,255,255,${0.35 + nab * 0.5})`; c.fillRect(bx + bw * (f - v), by, bw * v, 4); }
    if (u.sev > 1 || u.ek) { c.font = "700 9px Georgia, serif"; c.lineWidth = 2.5; c.strokeStyle = "rgba(20,8,4,.85)"; c.fillStyle = u.ek === "para" ? "#ffd36a" : u.ek ? "#9fd4f5" : "#ffe2a0"; const s = (u.ek === "para" ? "¤" : u.ek ? "⚑" : "") + (u.sev > 1 ? "★".repeat(u.sev) : ""); c.strokeText(s, x, by - 4); c.fillText(s, x, by - 4); } }
  M.fx = M.fx.filter(f => now - f.t0 < f.len);
  for (const f of M.fx) { if (now < f.t0 || (f.t !== "yazi" && f.t !== "duyuru")) continue; const k = k01((now - f.t0) / f.len), D = f.t === "duyuru", fs = D ? Math.min(40, w * 0.07) : 24, p = f.u ? U.orta(f.u) : f.p; c.font = `700 ${fs}px "Cormorant Garamond", Georgia, serif`; c.globalAlpha = Math.min(1, (1 - k) * 2); c.lineWidth = fs * 0.2; c.strokeStyle = "rgba(30,6,4,.85)"; c.fillStyle = D ? "#ffe2a0" : "#ffd9c4"; const x = D ? w / 2 : p[0], y = D ? h * 0.34 : p[1] - 18 - k * 26; c.strokeText(f.s, x, y); c.fillText(f.s, x, y); c.globalAlpha = 1; }
  if (M.yagmur) yagmurCiz(c, M, w, h, t);
}
function yagmurCiz(c, M, w, h, t) { c.strokeStyle = M.kis ? "rgba(255,255,255,.7)" : "rgba(210,225,240,.35)"; c.lineWidth = M.kis ? 2.2 : 1.2; c.beginPath(); for (let i = 0; i < 90; i++) { const v = M.kis ? 0.12 : 1.3, y = ((rs(i) + t * v * (0.8 + rs(i + 4) * 0.4)) % 1) * h, x = ((rs(i + 90) + (M.kis ? Math.sin(t + i) * 0.01 : 0)) % 1) * w; c.moveTo(x, y); c.lineTo(x - (M.kis ? 1 : 4), y + (M.kis ? 2 : 14)); } c.stroke(); }

// ============================================================ saltanata bağ
const ARA = 4;   // iki meydan arası en az ay
export function meydanUygun(g, res, ay) {
  const pl = g.player, C = g.court; if (!C || !C.sehzade || g.over || ay - (C.meydan || -99) < ARA) return null;
  const D = res.battles.find(b => b.kind === "naval" && b.geri && (b.A.o === pl || b.B.o === pl) && b.A.n0 >= 10 && b.B.n0 >= 10 && b.geri.oran > 0.3 && b.geri.oran < 3.3 && res.battles.filter(x => x.kind === "naval" && x.geri && [x.geri.A, x.geri.B].some(f => f === b.geri.A || f === b.geri.B)).length === 1);
  return D || res.battles.find(b => b.kind === "land" && b.geri && (b.A.o === pl || b.B.o === pl) && b.A.n0 >= 5000 && b.B.n0 >= 5000 && b.geri.oran > 0.3 && b.geri.oran < 3.3 && !res.conquests.some(c => c.p === b.p) && res.battles.filter(x => x.p === b.p).length === 1) || null;
}
const mutler = L => { const m = {}; for (const a of L.slice(1)) if (a.o !== L[0].o) m[a.o] = (m[a.o] || 0) + a.n; return Object.entries(m).map(([o, n]) => ({ o, n })); };
export function meydanBilgi(g, b) {
  const s = b.A.o === g.player ? "A" : "B", d = s === "A" ? "B" : "A", kis = g.m === 11 || g.m <= 1, C = g.court || {}, T = k => tech(g, g.player, k), sik = v => Math.max(1, Math.min(3, Math.round(v)));
  const bizim = [].concat(b.geri[s] || []), eski = (b.geri.eski || []).filter(e => bizim.includes(e.a || e.f))   /* karada ordu listesi, denizde tek donanma */, mor = eski.length ? eski.reduce((t, e) => t + e.mor, 0) / eski.length : 0.7, tal = (C.disiplin == null ? 55 : C.disiplin) / 100;
  const sev = { yen: sik(0.6 + tal + T("tufek") * 0.5), aza: sik(0.4 + tal + T("tufek") * 0.3), top: sik(1 + T("top") * 0.67), sip: sik(0.5 + mor * 1.6), aki: sik(0.6 + mor * 1.4), bas: sik(1 + T("tersane") * 0.67), kad: sik(1 + T("tersane") * 0.5), mav: sik(1 + T("top") * 0.5) };
  const ortak = { s, p: b.p, kis, oran: s === "A" ? b.geri.oran : 1 / b.geri.oran, dus: { o: b[d].o, n: b[d].n0, sevG: b[d].n0 > 45000 ? 2 : 1 }, ben: { o: b[s].o, n: b[s].n0, sev } };
  if (C.g88) { const O = ordugah(g); ortak.kartlar = [...(O.kart || KART_ILK)].filter(k => KART[k]); ortak.kartYaz = L => { O.kart = [...L]; }; const bas = bizim.filter(a => a.o === g.player && a.gen).sort((x, y) => y.n - x.n)[0], id = bas && bas.gen; ortak.pad = bizim.some(a => a.gen === "sultan") && (padGor(g) || true);
    if (id && PASHAS[id]) { const h = (O.kom[id] || {}).h || {}, p = d => ({ mey: ["hucum", "kanat"], kus: ["metris", "topbas"], ted: ["yara", "nutuk"] })[d].reduce((t, k) => t + (h[k] || 0), 0), en = ["mey", "kus", "ted"].map(d => [d, p(d)]).sort((x, y) => y[1] - x[1])[0]; ortak.kom = { id, sv: komSv(g, id), dal: en[1] ? en[0] : ["mey", "kus", "ted"][[...id].reduce((t, c) => t + c.charCodeAt(0), 0) % 3] }; } }
  if (b.kind === "naval") return { ...ortak, deniz: true, top: T("tersane"), yagmur: Math.random() < 0.18 };
  ortak.ben.mut = mutler([{ o: b[s].o }, ...b.geri[s]]); ortak.dus.mut = mutler([{ o: b[d].o }, ...b.geri[d]]);
  return { ...ortak, top: T("top"), tatar: !!(C.hr && C.hr.tatar >= monthIdx(g)), para: { altin: Math.max(0, Math.floor(g.c[g.player].gold)), k: scaledCost(g, 100) / 100 }, mix: (b.geri[s].slice().sort((x, y) => y.n - x.n).find(a => a.o === g.player) || {}).mix, yagmur: Math.random() < (kis ? 0.6 : 0.22) };
}
