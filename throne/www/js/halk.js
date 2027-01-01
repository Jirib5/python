// Arka plandaki insanlar (2.68): her biri ayrı biri gibi görünsün. Yalnız ten rengi değil; boy, en, yüz, sakal, başlık,
// üstündeki giysi (kısa cepken ve şalvar, cübbe, yelek, önlük, yollu kutnu, aba) ve taşıdığı yük değişir.
// Taşınan her şeyin bir tutuş yeri vardır: el kulpta, ip omuzda, tabla başta durur; hiçbir şey havada asılı kalmaz.
import { ton } from "./insan.js";
import { egikTak } from "./sarik.js";
import { baslikCiz } from "./basliklar.js";
const TAU = Math.PI * 2;
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.abs(a), Math.abs(b), q, 0, TAU); c.fill(); };
const cizgi = (c, r, w, ...n) => { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); n.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
const alan = (c, r, l, w, ...n) => { c.beginPath(); n.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = r; c.fill(); if (l) { c.strokeStyle = l; c.lineWidth = w; c.stroke(); } };
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const sec = (h, k, L) => L[(Math.imul(h ^ (k * 2654435761), 1597334677) >>> 9) % L.length];

// 0…1 arası, kişiye bağlı ve değişmeyen sayı; ar: iki değer arasında
const u01 = (h, k) => ((Math.imul(h ^ (k * 2654435761), 1597334677) >>> 9) % 1000) / 999, ar = (h, k, a, b) => +(a + (b - a) * u01(h, k)).toFixed(3);
// Herkesin kendi yüzü: başın eni ve boyu, çene, göz, kaş, burun, ağız ayrı ayrı değişir (surat.js okur)
const yuzKur = (h, kadin) => ({
  yuz: { g: kadin ? ar(h, 31, 0.97, 1.03) : ar(h, 31, 0.92, 1.1), y: ar(h, 32, 0.95, 1.08), c: ar(h, 33, -0.06, 0.12), e: ar(h, 34, 0, 0.07), u: ar(h, 35, 0.34, 0.6) },
  gz: { w: ar(h, 36, 0.9, 1.1), h: ar(h, 37, 0.74, 1.18), eg: ar(h, 38, -0.08, 0.12), kr: 0 },
  ks: { w: kadin ? ar(h, 39, 0.048, 0.07) : ar(h, 39, 0.07, 0.135), u: ar(h, 40, 0.94, 1.16), y: ar(h, 41, 0, 0.055), eg: ar(h, 42, -0.05, 0.1), al: ar(h, 43, 0, 0.03) },
  brn: sec(h, 44, kadin ? ["ince", "duz", "kalkik", "kemer"] : ["duz", "genis", "kemer", "ince", "duz", "kalkik", "genis"]), dd: { w: ar(h, 45, 0.88, 1.12), alt: ar(h, 46, 0.34, 0.6), gul: ar(h, 47, -0.02, 0.025), yan: 0 }, al: ar(h, 48, 0.08, 0.2),
});
const TEN = ["#e6bd98", "#dcae88", "#d3a078", "#c98f66", "#b97c54", "#a56a46", "#dba886", "#cf9870", "#e2b592", "#c08a60"], GOZ = ["#4a3020", "#3a2416", "#5a4426", "#4a5a34", "#5a6a78", "#6a4a24"];
const KARA = ["#1a120c", "#241610", "#2e1c12", "#3a2414", "#4a2e18", "#5e3a1e", "#7a4622"], KIR = ["#5e5750", "#767068", "#8f887e"], AK = ["#bdb6ab", "#d6d0c4", "#e8e3da"];
const FERACE = ["#5a3a4a", "#2f5a5a", "#7a3038", "#3a4a72", "#6a5a34", "#4a5a3a", "#7a5a72", "#8a4a2a", "#3a3a44", "#8a6a4a", "#456a72", "#6a2f4a", "#5a6a52", "#9a7a3a"], ORTU = ["#f4eee0", "#efe6d6", "#e6ddcc", "#f2e0dc", "#dfe8de", "#d9e3ea", "#eadfb8", "#e2d4e2", "#cdbfa4", "#f6f2ea"], HOTOZ = [null, null, false, "#7a2a3a", "#2f5a5a", "#8a6a2a", "#3a3a5a", "#5a3a2a"];
const SARIK = [
  { w: 1, h: 0.85, cap: "#a8452f", sar: 0 }, { w: 0.92, h: 0.7, cap: "#6a4a2a", color: "#e6dcc6", line: "#b8a888", sar: 1 }, { w: 1.12, h: 0.92, cap: "#2f5a4a", sar: 2 }, { w: 0.96, h: 0.8, cap: "#7a2a2a", uc: true, sar: 3 },
  { w: 1.04, h: 0.74, cap: "#5a4a72", color: "#efe4cc", line: "#c4b490", sar: 0 }, { w: 0.9, h: 0.95, cap: "#8a6a40", kap: 1.6, sar: 1 }, { w: 1.08, h: 0.78, cap: "#3a4a6a", color: "#e4e2d2", line: "#aeaa92", uc: true, sar: 2 }, { w: 0.98, h: 1.02, cap: "#b8862e", sar: 3 },
  { w: 1.16, h: 0.84, cap: "#4a3a2a", color: "#f0e8d4", line: "#bfb291", sar: 1 }, { w: 0.88, h: 0.76, cap: "#8a3a2a", color: "#ddd0b4", line: "#a8987a", sar: 3 }, { w: 1.02, h: 0.92, cap: "#3a5a3a", kap: 1.5, sar: 0 }, { w: 1.06, h: 1, cap: "#6a2a3a", color: "#f6f0e2", uc: true, sar: 1 },
  { w: 0.94, h: 0.66, cap: "#a8802e", color: "#d8cdb6", line: "#a09274", sar: 2 }, { w: 1.1, h: 0.72, cap: "#5a5a62", color: "#ece2ca", line: "#b5a988", kap: 1.4, sar: 3 },
];
const KECE = ["#8a6a40", "#b89a68", "#6a4a34", "#d8c8a4", "#8a3a2a", "#4e5a46", "#42506a", "#a8602e", "#5e4450", "#e6dcc4"];
export const YUK_ERKEK = ["cuval", "odun", "kufe", "tabla", "kova", "testi", "sandik", "bohca", "sirik", "kirba", "hali", "sepet"], YUK_KADIN = ["sepet", "testi", "bohca", "sepet", "kova"];

// Kişinin görünüşü; adı olan (kim), kendi yüzü çizilmiş (yuz) ya da rütbeli kişiye dokunulmaz. Aynı kişi hep aynı görünür.
const BEL = new Map();
// Ayakta boş duranın kolları: yanında, önünde kavuşmuş, bağlı, bir ya da iki eli kuşağında, eli göğsünde
const POZ = [null, { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] }, { armTo: [0.075, -0.6], backTo: [-0.04, -0.585] }, { armTo: [0.1, -0.49] }, { backTo: [-0.1, -0.49] }, { armTo: [0.1, -0.49], backTo: [-0.1, -0.49] }, { armTo: [0.02, -0.665] }, null];
const durus = (o, h) => (o.act || "stand") !== "stand" || o.scan || o.eller || o.say != null || o.armTo || o.backTo || o.teber || o.sword || o.asa || o.agla || o.arka ? o : { ...o, ...POZ[h % 6] };
// Başlık: düz halktan erkek kimi zaman sarık yerine dolama, külah ya da keçe giyer
function baslikSec(h, hat, kis) {
  const H = hat === "sarik" ? ["sarik", "sarik", "sarik", "sarik", "sarik", "dolama", "kulah", "keceli"] : hat === "takke" ? ["takke", "keceli", "dolama", "kulah", "takke", kis ? "kalpak" : "kulah", "keceli"] : [hat], q = sec(h, 11, H);
  const b = { hat: q }; if (q === "takke") b.hatColor = sec(h, 12, ["#efe6d0", "#7a3a2a", "#3a4a5a", "#c9b48a", "#4e5a46", "#8a6a40", "#5e4450"]); else if (q === "kalpak") b.hatColor = sec(h, 12, ["#3a2a20", "#5a4632", "#241c18"]); else if (q !== "sarik") b.hatColor = sec(h, 12, KECE);
  if (q === "kulah") { b.hatH = sec(h, 21, [0.72, 0.82, 0.9, 1, 1.12]); b.egik = sec(h, 22, [0, 0, 0.18, -0.18, 0.3, -0.26]); b.dolRenk = sec(h, 23, ["#efe7d6", "#e2d6ba", "#d6c9a8", "#f4efe4"]); if (h % 5 === 0) b.dol = false; }
  return b;
}
// Yaş: sakalın boyu ve rengi, kırışık, boy ona uyar
const YAS = [19, 23, 27, 31, 35, 39, 43, 47, 51, 56, 62, 69];
function sakalSec(h, yas) { const q = u01(h, 24); return yas < 26 ? [null, 0] : yas < 34 ? q < 0.5 ? [null, 0] : [sec(h, 25, KARA), ar(h, 26, 0.3, 0.6)] : yas < 49 ? q < 0.14 ? [null, 0] : [sec(h, 25, KARA), ar(h, 26, 0.35, 1.1)] : yas < 60 ? [sec(h, 25, KIR), ar(h, 26, 0.5, 1.25)] : [sec(h, 25, AK), ar(h, 26, 0.9, 1.5)]; }
export function cesit(o) {
  const say = o.act === "carry" && !o.yuk && !o.kitap; if (o.sade) return o; if (o.kim || o.yuz || o.rank) { const h = hash(`${o.seed || 0}${o.robe}`); return say ? { ...o, yuk: yukSec(o, h) } : durus(o, h); }
  const hat = o.hat || "sarik", key = `${typeof o.seed === "number" ? Math.round(o.seed * 10) : 0}|${o.robe}|${hat}|${o.beard}|${o.trim ? 1 : 0}|${o.item || ""}|${o.skin || ""}|${o.cocuk ? 1 : ""}${o.hatColor || ""}`; let b = BEL.get(key);
  if (!b) {
    const h = hash(key), kadin = hat === "yasmak", asker = hat === "bork" || hat === "migfer", serbest = !o.trim && !asker && !o.des && !o.yaka, buyuk = !o.cocuk; b = buyuk ? yuzKur(h, kadin) : {};
    if (!o.skin) b.skin = sec(h, 1, kadin ? TEN.slice(0, 5) : TEN); if (!o.eye) b.eye = sec(h, 27, GOZ);
    if (!asker) { b.boy = ar(h, 2, 0.93, 1.06); if (!o.gen) b.gen = ar(h, 3, 0.91, 1.14); } else if (!o.gen) b.gen = ar(h, 3, 0.96, 1.05);
    if (kadin) { b.age = o.age || sec(h, 28, [18, 22, 26, 31, 36, 42, 49, 57, 66]); if (!o.veil) b.veil = sec(h, 4, ORTU); if (o.hotoz === undefined) { const q = sec(h, 29, HOTOZ); if (q !== null) b.hotoz = q; } if (serbest) { b.inner = sec(h, 5, ["#efe3c8", "#e0c4b8", "#c8d4d0", "#e8d49a", "#d8cfe0"]); b.sash = sec(h, 6, ["#a8743a", "#7a3a4a", "#3a5a5a", "#5a4a72", null]) || undefined; b.kilik = sec(h, 7, ["ferace", "ferace", "", "yollu", "ferace", "cubbe"]); if (b.kilik === "ferace" || b.kilik === "cubbe") b.ustRenk = sec(h, 8, FERACE); } }
    else if (!asker && buyuk) {
      const yas = o.age || (o.beard === null || o.genc ? sec(h, 28, [18, 21, 25]) : typeof o.beard === "string" ? 0 : sec(h, 28, YAS)); if (yas && !o.age && !o.genc) b.age = yas;
      if (o.beard === undefined) [b.beard, b.beardLen] = sakalSec(h, yas); else if (o.beard && o.beardLen == null) b.beardLen = ar(h, 9, 0.35, 1.25);
      if (yas > 61) b.boy = +(b.boy * 0.975).toFixed(3);
      if ((hat === "sarik" || hat === "takke") && serbest && !o.hatColor && !o.sr && !o.plume) Object.assign(b, baslikSec(h, hat, h % 3 === 0)); else if (hat === "kulah" && !o.hatColor) Object.assign(b, baslikSec(h, hat));
      if ((b.hat || hat) === "sarik" && !o.sr && !o.hatColor && !o.plume) b.sr = sec(h, 10, SARIK);
      if (serbest) {
        b.kilik = sec(h, 13, ["", "cepken", "cubbe", "yelek", "yollu", "onluk", "aba", "cepken", "cubbe", ""]); b.inner = o.inner || sec(h, 14, ["#efe3c8", "#dcc9a0", "#c8d0c4", "#e4cdb8", "#d6d9e0", "#e8dcb0", "#cfc0a8"]); b.sash = o.sash || sec(h, 15, ["#8a2a2a", "#c9a24a", "#2f5a4a", "#3a4a72", "#6a3a5a", "#a8602a", "#4a3a2a", "#d8cbb0"]);
        b.salvar = o.salvar || sec(h, 16, ["#4a4a5a", "#6a4a34", "#8a7a5a", "#3a4a3a", "#5a3040", "#b8a888", "#2e3a4a", "#7a5a3a"]); b.shoe = o.shoe || sec(h, 17, ["#7a2a1e", "#3a2618", "#a8742a", "#5a3a22", "#1e1a18"]);
        b.ustRenk = sec(h, 18, ["#3a3a4a", "#5a2a2a", "#2f4a3a", "#6a5030", "#4a3a5a", "#24405a", "#7a6a50", "#8a5a3a", "#4a5a4a", "#6a3a3a"]);
        if (b.kilik === "" && b.age > 36 && u01(h, 30) < 0.4) { b.trim = sec(h, 32, ["#d8b25a", "#c9a24a", "#b8c0c8"]); b.des = sec(h, 33, ["yaprak", "bulut", "nar", "lale"]); if (h % 2) { b.yaka = "kurk"; b.fur = sec(h, 34, ["#6a4a2e", "#4a3220", "#8a6a44"]); } }   // hâli vakti yerinde olan: desenli kaftan, kürk yaka
      }
    }
    b.biyik = !kadin && buyuk && o.beard !== null && !o.genc && (!(o.beard ?? b.beard) || b.beardLen === 0) ? (b.age < 21 && h % 3 === 0 ? "" : sec(h, 19, KARA)) : o.biyik || "";
    b.asa = !kadin && !asker && buyuk && (b.age > 58 || b.beardLen > 1.15) && h % 3 !== 0; b.h = h; for (const k in b) if (b[k] === undefined) delete b[k];
    if (BEL.size > 700) BEL.clear(); BEL.set(key, b);
  }
  const q = { ...o, ...b }; if (say) q.yuk = yukSec(o, b.h); const yasli = q.asa;
  if (q.act !== "walk" || o.armTo || o.backTo || o.run || o.teber || o.sword) q.asa = false;
  // iş gören, eli bir yere uzanan kişi kendi ölçüsünde kalır (eli işinden ayrılmasın)
  if (o.armTo || o.backTo || o.act === "bend" || o.teber || o.sword || o.agla) { q.boy = 1; q.gen = o.gen; if (q.kilik === "cepken" && o.act === "bend") q.kilik = "yelek"; }
  else if ((o.act || "stand") === "stand" && !o.scan && !o.eller && o.say == null && !o.arka) { if (yasli) { q.asa = true; q.armTo = [0.135, -0.5]; q.frontPose = "fist"; } else Object.assign(q, POZ[b.h % 8]); }   // boş duran: yaşlı bastonuna dayanır, ötekinin elleri türlü türlü durur
  return q;
}
// Oturan, adı ve rütbesi olmayan kişi (oturan.js): kendi yüzü, sarığının sarılışı, örtüsünün rengi
const OTUR = new Map();
export function cesitOtur(o) {
  if (o.sade || o.kim || o.yuz || o.rank || o.yuzId || o.cocuk) return o;
  const hat = o.hat || "sarik", key = `${typeof o.seed === "number" ? Math.round(o.seed * 10) : 0}|${o.robe}|${hat}|${o.beard}|${o.skin || ""}`; let b = OTUR.get(key);
  if (!b) {
    const h = hash(key), kadin = hat === "yasmak"; b = yuzKur(h, kadin); if (!o.skin) b.skin = sec(h, 1, kadin ? TEN.slice(0, 5) : TEN); if (!o.eye) b.eye = sec(h, 27, GOZ);
    if (kadin) { if (!o.veil) b.veil = sec(h, 4, ORTU); } else if (hat === "sarik" && !o.sr && !o.cap && !o.hatColor && !o.plume && !o.big) b.sr = sec(h, 10, SARIK);
    if (OTUR.size > 300) OTUR.clear(); OTUR.set(key, b);
  }
  return { ...o, ...b };
}
function yukSec(o, h) {
  if (o.hat === "yasmak") return sec(h, 20, YUK_KADIN); return sec(h, 20, YUK_ERKEK);
}

// ---- yük: nerede durur, eller nereye gider (s birimi; kişi sağa bakar)
// on: yakın el · ar: uzak el · egim: belin öne eğilmesi · arka: gövdenin arkasında, baş: başın üstünde, el: elden sarkan, kucak: iki kolun arasında
export const YUK = {
  cuval: { yer: "arka", on: [0.035, -0.68], ar: [0.1, -0.7], egim: 0.13 }, odun: { yer: "arka", on: [0.035, -0.66], ar: [0.1, -0.68], egim: 0.12 }, kufe: { yer: "arka", on: [0.02, -0.67], ar: [0.095, -0.69], egim: 0.09 }, kirba: { yer: "arka", on: [0.03, -0.66], egim: 0.08 },
  tabla: { yer: "bas", on: [-0.165, -0.968] }, kova: { yer: "el" }, testi: { yer: "el" }, sepet: { yer: "el", dirsek: 1, on: [0.075, -0.565] },
  sandik: { yer: "kucak", on: [0.115, -0.5], ar: [0.2, -0.5] }, bohca: { yer: "kucak", on: [0.12, -0.5], ar: [0.19, -0.5] }, tepsi: { yer: "kucak", on: [0.135, -0.575], ar: [0.21, -0.585] }, kumas: { yer: "kucak", on: [0.12, -0.51], ar: [0.2, -0.51] },
  fener: { yer: "el", on: [0.18, -0.57] }, gugum: { yer: "arka", on: [0.03, -0.66], egim: 0.05 }, davul: { yer: "kucak", on: [0.1, -0.545], ar: [0.24, -0.555] },
  sirik: { yer: "sirik", on: [0.15, -0.815] }, hali: { yer: "omuz", on: [0.08, -0.805], egim: 0.05 },
};
const dolgu = (c, s, r, yol, lw) => { yol(); c.fillStyle = r; c.fill(); c.strokeStyle = ton(r, 0.55); c.lineWidth = lw; c.stroke(); };
function kovaCiz(c, s, x, y, r, lw, su = true) {   // x,y kulpun tutulduğu yer
  const w = s * 0.052, h = s * 0.105, y0 = y + s * 0.06; c.strokeStyle = "#4a3a2a"; c.lineWidth = Math.max(0.8, s * 0.009); c.beginPath(); c.moveTo(x - w, y0); c.quadraticCurveTo(x - w * 0.7, y, x, y); c.quadraticCurveTo(x + w * 0.7, y, x + w, y0); c.stroke();
  alan(c, r, ton(r, 0.55), lw, [x - w, y0], [x + w, y0], [x + w * 0.76, y0 + h], [x - w * 0.76, y0 + h]); for (const k of [0.25, 0.75]) cizgi(c, "#3a342e", Math.max(0.8, s * 0.009), [x - w * (1 - k * 0.24), y0 + h * k], [x + w * (1 - k * 0.24), y0 + h * k]);
  oval(c, su ? "#7ab0c4" : ton(r, 0.6), x, y0, w, s * 0.012); c.strokeStyle = ton(r, 0.55); c.lineWidth = lw; c.beginPath(); c.ellipse(x, y0, w, s * 0.012, 0, 0, TAU); c.stroke();
}
function orgu(c, r, s, x0, y0, x1, y1, n = 3) { c.strokeStyle = ton(r, 0.7); c.lineWidth = Math.max(0.6, s * 0.006); c.beginPath(); for (let i = 1; i < n; i++) { const y = y0 + (y1 - y0) * i / n; c.moveTo(x0, y); c.lineTo(x1, y); } for (let i = 1; i < 6; i++) { const x = x0 + (x1 - x0) * i / 6; c.moveTo(x, y0); c.lineTo(x, y1); } c.stroke(); }
const MEYVE = [["#b8402a", "#d8702a", "#c8922a"], ["#5a8a3a", "#7aa04a", "#4a7a3a"], ["#5a2a5a", "#7a3a6a", "#4a2a4a"], ["#e0b84a", "#d8a03a", "#c88a2a"]];
// gövdeden önce çizilen yük (sırttaki) — an: "arka"
export function yukCiz(c, s, o, an, P) {
  const y = YUK[o.yuk]; if (!y) return; const h = o.h || 0, lw = Math.max(0.7, s * 0.007), r = o.item || sec(h, 21, ["#b8925a", "#a8743a", "#c9a86a", "#8a6a4a"]), k = Math.sin((o.t || 0) * 13) * s * 0.004;
  if (an === "arka" && y.yer === "arka") {
    if (o.yuk === "cuval") { const x = -s * 0.165, Y = -s * 0.7 + k, q = o.item || sec(h, 22, ["#c9b48a", "#b8a070", "#d6c8a4"]); dolgu(c, s, q, () => { c.beginPath(); c.moveTo(x + s * 0.09, Y - s * 0.17); c.bezierCurveTo(x - s * 0.06, Y - s * 0.2, x - s * 0.15, Y - s * 0.06, x - s * 0.125, Y + s * 0.09); c.bezierCurveTo(x - s * 0.1, Y + s * 0.19, x + s * 0.06, Y + s * 0.2, x + s * 0.12, Y + s * 0.13); c.closePath(); }, lw);
      c.strokeStyle = ton(q, 0.72); c.lineWidth = lw; c.beginPath(); c.moveTo(x - s * 0.06, Y - s * 0.1); c.quadraticCurveTo(x - s * 0.09, Y + s * 0.02, x - s * 0.05, Y + s * 0.12); c.moveTo(x + s * 0.01, Y - s * 0.13); c.quadraticCurveTo(x - s * 0.02, Y, x + s * 0.01, Y + s * 0.13); c.stroke(); }
    else if (o.yuk === "odun") { const x = -s * 0.17, Y = -s * 0.72 + k; for (let i = 0; i < 7; i++) { const a = x + (i % 3 - 1) * s * 0.052 + (i > 2 ? s * 0.02 : 0), b = Y + (Math.floor(i / 3) - 1) * s * 0.03; c.lineCap = "round"; cizgi(c, ton("#7a5230", 0.6), s * 0.046, [a, b - s * 0.17], [a + s * 0.03, b + s * 0.17]); cizgi(c, ["#8a6038", "#7a5230", "#9a7044"][i % 3], s * 0.034, [a, b - s * 0.17], [a + s * 0.03, b + s * 0.17]); oval(c, "#d8b888", a, b - s * 0.175, s * 0.014, s * 0.011); }
      for (const d of [-0.06, 0.08]) cizgi(c, "#d8c8a0", Math.max(1, s * 0.012), [x - s * 0.085, Y + s * d], [x + s * 0.11, Y + s * (d + 0.02)]); }
    else if (o.yuk === "kufe") { const x = -s * 0.165, Y = -s * 0.71 + k, q = "#a87c44", L = sec(h, 23, MEYVE); for (let i = 0; i < 9; i++) oval(c, L[i % 3], x + (i % 5 - 2) * s * 0.044, Y - s * (0.145 + (i > 4 ? 0.03 : 0)), s * 0.03, s * 0.028); alan(c, q, ton(q, 0.55), lw, [x - s * 0.125, Y - s * 0.14], [x + s * 0.12, Y - s * 0.14], [x + s * 0.085, Y + s * 0.17], [x - s * 0.08, Y + s * 0.17]); orgu(c, q, s, x - s * 0.095, Y - s * 0.12, x + s * 0.09, Y + s * 0.15, 5); cizgi(c, ton(q, 0.7), s * 0.02, [x - s * 0.128, Y - s * 0.14], [x + s * 0.123, Y - s * 0.14]); }
    else if (o.yuk === "gugum") { const x = -s * 0.16, Y = -s * 0.64 + k, q = "#d0a040"; cizgi(c, "#a8323c", s * 0.03, [x, Y - s * 0.3], [x, Y - s * 0.2]); oval(c, "#f0d080", x, Y - s * 0.31, s * 0.022, s * 0.022); dolgu(c, s, q, () => { c.beginPath(); c.moveTo(x - s * 0.03, Y - s * 0.22); c.lineTo(x + s * 0.03, Y - s * 0.22); c.lineTo(x + s * 0.035, Y - s * 0.15); c.bezierCurveTo(x + s * 0.13, Y - s * 0.1, x + s * 0.12, Y + s * 0.13, x + s * 0.055, Y + s * 0.16); c.lineTo(x - s * 0.055, Y + s * 0.16); c.bezierCurveTo(x - s * 0.12, Y + s * 0.13, x - s * 0.13, Y - s * 0.1, x - s * 0.035, Y - s * 0.15); c.closePath(); }, lw); cizgi(c, "#fbe6a8", Math.max(0.8, s * 0.012), [x - s * 0.07, Y - s * 0.05], [x - s * 0.072, Y + s * 0.06]); cizgi(c, ton(q, 0.6), s * 0.018, [x - s * 0.09, Y + s * 0.08], [x - s * 0.17, Y + s * 0.02]); }
    else { const x = -s * 0.13, Y = -s * 0.66 + k, q = "#6a4a30"; dolgu(c, s, q, () => { c.beginPath(); c.moveTo(x + s * 0.06, Y - s * 0.17); c.bezierCurveTo(x - s * 0.1, Y - s * 0.14, x - s * 0.13, Y + s * 0.08, x - s * 0.05, Y + s * 0.17); c.bezierCurveTo(x + s * 0.02, Y + s * 0.2, x + s * 0.09, Y + s * 0.1, x + s * 0.08, Y); c.closePath(); }, lw); cizgi(c, "#c9a24a", s * 0.02, [x - s * 0.04, Y + s * 0.17], [x - s * 0.02, Y + s * 0.21]); }   // saka kırbası, ucunda musluk
  } else if (an === "ip" && y.yer === "arka") {   // omuzdan göğse inen ip; eller bunu tutar
    c.lineCap = "round"; cizgi(c, "#4a3420", Math.max(1.2, s * 0.02), [-s * 0.075, -s * 0.79], [-s * 0.02, -s * 0.73], [s * 0.035, -s * 0.66]); cizgi(c, "#b89a68", Math.max(0.8, s * 0.011), [-s * 0.075, -s * 0.79], [-s * 0.02, -s * 0.73], [s * 0.035, -s * 0.66]); if (o.yuk === "kirba") cizgi(c, "#4a3420", Math.max(1, s * 0.014), [s * 0.035, -s * 0.66], [-s * 0.1, -s * 0.52]);
  } else if (an === "kucak" && y.yer === "kucak") {
    const x = s * 0.165, Y = -s * 0.5;
    if (o.yuk === "sandik") { const q = o.item || sec(h, 24, ["#7a4a24", "#8a5a2c", "#5a3a22"]); alan(c, q, ton(q, 0.5), lw, [x - s * 0.1, Y - s * 0.13], [x + s * 0.11, Y - s * 0.13], [x + s * 0.11, Y + s * 0.02], [x - s * 0.1, Y + s * 0.02]); cizgi(c, ton(q, 0.6), lw, [x - s * 0.1, Y - s * 0.085], [x + s * 0.11, Y - s * 0.085]); for (const d of [-0.055, 0.065]) cizgi(c, "#c9a24a", Math.max(1, s * 0.014), [x + s * d, Y - s * 0.13], [x + s * d, Y + s * 0.02]); }
    else if (o.yuk === "bohca") { const q = o.item || sec(h, 24, ["#a83a44", "#3a5a8a", "#6a8a4a", "#c98a3a"]); dolgu(c, s, q, () => { c.beginPath(); c.moveTo(x - s * 0.1, Y - s * 0.02); c.quadraticCurveTo(x - s * 0.11, Y - s * 0.12, x, Y - s * 0.125); c.quadraticCurveTo(x + s * 0.12, Y - s * 0.12, x + s * 0.11, Y - s * 0.02); c.quadraticCurveTo(x, Y + s * 0.05, x - s * 0.1, Y - s * 0.02); }, lw); for (const d of [-1, 1]) dolgu(c, s, ton(q, 1.15), () => { c.beginPath(); c.moveTo(x, Y - s * 0.12); c.quadraticCurveTo(x + d * s * 0.03, Y - s * 0.2, x + d * s * 0.055, Y - s * 0.165); c.quadraticCurveTo(x + d * s * 0.04, Y - s * 0.13, x, Y - s * 0.12); }, lw); for (let i = 0; i < 5; i++) oval(c, "rgba(255,240,200,.55)", x + (i - 2) * s * 0.036, Y - s * (0.05 + (i % 2) * 0.03), s * 0.008, s * 0.008); }
    else if (o.yuk === "davul") { const Z = -s * 0.44; oval(c, "#7a1f2b", x + s * 0.02, Z, s * 0.115, s * 0.125); oval(c, "#f0e4c6", x + s * 0.045, Z, s * 0.09, s * 0.112); c.strokeStyle = "#c9a24a"; c.lineWidth = Math.max(0.9, s * 0.012); c.beginPath(); c.ellipse(x + s * 0.045, Z, s * 0.09, s * 0.112, 0, 0, TAU); c.stroke(); cizgi(c, "#4a2e16", Math.max(1, s * 0.014), [s * 0.09, -s * 0.57], [x + s * 0.03, Z - s * 0.02]); cizgi(c, "#4a2e16", Math.max(1, s * 0.012), [s * 0.25, -s * 0.57], [x + s * 0.075, Z + s * 0.01]); cizgi(c, "#4a3420", Math.max(1, s * 0.014), [-s * 0.05, -s * 0.78], [x - s * 0.05, Z - s * 0.08]); }
    else if (o.yuk === "tepsi") { const Z = -s * 0.6; oval(c, "#8a5a24", x, Z + s * 0.01, s * 0.13, s * 0.02); oval(c, "#d8a850", x, Z, s * 0.13, s * 0.018); for (const [d, a] of [[-0.06, 0.03], [0.055, 0.036], [0, 0.042]]) { oval(c, "#b87a3a", x + s * d, Z - s * 0.008, s * a, s * 0.012); c.fillStyle = "#e0b060"; c.strokeStyle = "#8a5a24"; c.lineWidth = lw; c.beginPath(); c.arc(x + s * d, Z - s * 0.01, s * a * 0.92, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); oval(c, "#8a5a24", x + s * d, Z - s * (0.012 + a * 0.95), s * 0.008, s * 0.009); } }
    else for (let i = 0; i < 3; i++) { const q = sec(h, 25 + i, ["#a83a44", "#2f5a7a", "#c9a24a", "#5a7a4a", "#e6dcc4", "#6a3a6a"]), Z = Y - s * (0.005 + i * 0.052); c.fillStyle = q; c.strokeStyle = ton(q, 0.55); c.lineWidth = lw; c.beginPath(); c.rect(x - s * 0.11, Z - s * 0.026, s * 0.22, s * 0.05); c.fill(); c.stroke(); oval(c, ton(q, 1.2), x + s * 0.11, Z, s * 0.012, s * 0.025); }
  } else if (an === "el" && y.yer === "el") {   // elden sarkar: P = [el x, el y]; ağırlık adımla hafifçe sallanır
    const [x, Y] = P; c.save(); c.translate(x, Y); c.rotate(Math.sin((o.t || 0) * 6.5 - 0.6) * 0.07); c.translate(-x, -Y);
    if (o.yuk === "fener") { c.strokeStyle = "#3a2a1a"; c.lineWidth = Math.max(0.8, s * 0.01); c.beginPath(); c.moveTo(x, Y); c.lineTo(x, Y + s * 0.04); c.stroke(); oval(c, "#ffdf8a", x, Y + s * 0.09, s * 0.036, s * 0.048); oval(c, "#fff6d8", x, Y + s * 0.095, s * 0.016, s * 0.026); for (const d of [0.04, 0.135]) cizgi(c, "#4a3218", Math.max(1.2, s * 0.02), [x - s * 0.034, Y + s * d], [x + s * 0.034, Y + s * d]); }
    else if (o.yuk === "kova") kovaCiz(c, s, x, Y, o.item || "#9a6a3a", lw);
    else if (o.yuk === "testi") { const q = o.item || sec(h, 26, ["#b8653a", "#a8542e", "#c07a4a"]), X = x + s * 0.012; c.strokeStyle = ton(q, 0.55); c.lineWidth = Math.max(1.5, s * 0.024); c.beginPath(); c.moveTo(X + s * 0.022, Y + s * 0.012); c.quadraticCurveTo(X - s * 0.03, Y - s * 0.012, X - s * 0.034, Y + s * 0.07); c.stroke(); c.strokeStyle = q; c.lineWidth = Math.max(0.8, s * 0.013); c.stroke();
      dolgu(c, s, q, () => { c.beginPath(); c.moveTo(X + s * 0.008, Y + s * 0.004); c.lineTo(X + s * 0.05, Y + s * 0.004); c.lineTo(X + s * 0.044, Y + s * 0.045); c.bezierCurveTo(X + s * 0.105, Y + s * 0.075, X + s * 0.09, Y + s * 0.165, X + s * 0.052, Y + s * 0.175); c.lineTo(X + s * 0.002, Y + s * 0.175); c.bezierCurveTo(X - s * 0.05, Y + s * 0.165, X - s * 0.055, Y + s * 0.075, X + s * 0.013, Y + s * 0.045); c.closePath(); }, lw); cizgi(c, ton(q, 1.3), Math.max(0.7, s * 0.009), [X - s * 0.028, Y + s * 0.1], [X + s * 0.078, Y + s * 0.1]); }
    c.restore();
  } else if (an === "kol" && o.yuk === "sepet") {   // P = [dirsek, bilek]: kulp bükülmüş kolun üstünden geçer
    const x = P[0] * 0.4 + P[2] * 0.6, Y = P[1] * 0.4 + P[3] * 0.6, q = o.item || "#b08648", w = s * 0.085, y0 = Y + s * 0.075, L = sec(h, 23, MEYVE); c.strokeStyle = ton(q, 0.6); c.lineWidth = Math.max(1.2, s * 0.02); c.beginPath(); c.moveTo(x - w * 0.85, y0); c.bezierCurveTo(x - w * 0.8, Y - s * 0.075, x + w * 0.8, Y - s * 0.075, x + w * 0.85, y0); c.stroke(); c.strokeStyle = q; c.lineWidth = Math.max(0.7, s * 0.01); c.stroke();
    for (let i = 0; i < 5; i++) oval(c, L[i % 3], x + (i - 2) * s * 0.034, y0 - s * 0.008, s * 0.024, s * 0.022); alan(c, q, ton(q, 0.55), lw, [x - w, y0], [x + w, y0], [x + w * 0.72, y0 + s * 0.095], [x - w * 0.72, y0 + s * 0.095]); orgu(c, q, s, x - w * 0.8, y0 + s * 0.01, x + w * 0.8, y0 + s * 0.088);
  } else if (an === "bas" && y.yer === "bas") {   // başındaki simit halkası üstünde tabla: ekmek, yemiş; P = [baş x, başın tepesi]
    const [x, Y] = P; oval(c, "#a8442e", x, Y + s * 0.004, s * 0.05, s * 0.018); const Z = Y - s * 0.018; for (let i = 0; i < 7; i++) { const a = x + (i % 4 - 1.5) * s * 0.075 + (i > 3 ? s * 0.037 : 0), b = Z - s * (i > 3 ? 0.052 : 0.018); oval(c, "#8a5424", a, b, s * 0.045, s * 0.026); oval(c, i % 2 ? "#d89a4a" : "#cc8a3a", a, b - s * 0.004, s * 0.041, s * 0.021); }
    oval(c, "#5a3a1e", x, Z + s * 0.008, s * 0.185, s * 0.021); alan(c, "#8a5e34", "#4a2e16", lw, [x - s * 0.185, Z - s * 0.008], [x + s * 0.185, Z - s * 0.008], [x + s * 0.175, Z + s * 0.014], [x - s * 0.175, Z + s * 0.014]);
  } else if (an === "omuz" && y.yer === "omuz") { const q = o.item || sec(h, 27, ["#a8303a", "#2f4a72", "#8a5a2c"]), Y = -s * 0.795; c.save(); c.translate(-s * 0.02, Y); c.rotate(-0.1); c.fillStyle = q; c.strokeStyle = ton(q, 0.5); c.lineWidth = lw; c.beginPath(); c.rect(-s * 0.36, -s * 0.045, s * 0.62, s * 0.09); c.fill(); c.stroke(); for (let i = 0; i < 5; i++) { cizgi(c, i % 2 ? "#e6d2a0" : ton(q, 0.7), Math.max(1, s * 0.014), [s * (-0.3 + i * 0.12), -s * 0.043], [s * (-0.3 + i * 0.12), s * 0.043]); } oval(c, ton(q, 1.25), s * 0.26, 0, s * 0.02, s * 0.045); c.strokeStyle = ton(q, 0.6); c.beginPath(); c.arc(s * 0.26, 0, s * 0.016, 0, TAU * 0.8); c.stroke(); c.restore(); }
  else if (an === "omuz" && y.yer === "sirik") { const Y = -s * 0.825, a = Math.sin((o.t || 0) * 13) * s * 0.006; c.lineCap = "round"; c.strokeStyle = "#4a3018"; c.lineWidth = Math.max(1.6, s * 0.026); c.beginPath(); c.moveTo(-s * 0.4, Y + s * 0.045 + a); c.quadraticCurveTo(0, Y - s * 0.03, s * 0.4, Y + s * 0.045 - a); c.stroke(); c.strokeStyle = "#9a7040"; c.lineWidth = Math.max(0.9, s * 0.014); c.stroke(); for (const d of [-1, 1]) { const x = d * s * 0.38, y1 = Y + s * 0.045 - d * a; cizgi(c, "#6a4a28", Math.max(1, s * 0.011), [x, y1], [x, y1 + s * 0.24]); kovaCiz(c, s, x, y1 + s * 0.24, o.item || (h % 2 ? "#a8582c" : "#9a6a3a"), lw, h % 3 > 0); } }
}

// ---- giysi: hepsi gövdenin kendi yolları içine çizilir (etek, gogus)
export function giysiCiz(c, s, o, an, G) {
  const { etek, gogus, wy, sh, hem, ox, W } = G, k = o.kilik, r = o.ustRenk || "#3a3a4a", ln = ton(r, 0.55), lw = Math.max(0.7, s * 0.007); if (!k || k === "cepken" || o.arka && k !== "yollu") return;
  const yol = an === "etek" ? etek : gogus; c.save(); yol(); c.clip(); const y0 = an === "etek" ? wy - s * 0.03 : sh - s * 0.06, y1 = an === "etek" ? hem + s * 0.05 : wy + s * 0.04;
  if (k === "yollu") { c.strokeStyle = ton(o.robe || "#5a3a2a", 1.45); c.lineWidth = Math.max(0.8, s * 0.011); c.beginPath(); for (let i = -5; i <= 5; i++) if (i) { c.moveTo(ox * 0.6 + i * s * 0.03, y0); c.lineTo(ox * 0.8 + i * s * (an === "etek" ? 0.044 : 0.03), y1); } c.stroke(); }
  else if (k === "cubbe" || k === "ferace") {   // önü açık üstlük: iki yandan iner, ortada entari görünür
    const a = s * (an === "etek" ? 0.058 : 0.074), b = s * (an === "etek" ? 0.098 : 0.055); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(ox + d * a, y0); c.lineTo(ox + d * b, y1); c.lineTo(ox + d * s * 0.4, y1); c.lineTo(ox + d * s * 0.4, y0); c.closePath(); c.fillStyle = r; c.fill(); c.strokeStyle = ton(r, 1.5); c.lineWidth = Math.max(0.8, s * 0.012); c.beginPath(); c.moveTo(ox + d * a, y0); c.lineTo(ox + d * b, y1); c.stroke(); } }
  else if (k === "yelek" && an === "gogus") { for (const d of [-1, 1]) { c.beginPath(); c.moveTo(ox + d * s * 0.05, y0); c.lineTo(ox + d * s * 0.035, y1); c.lineTo(ox + d * s * 0.3, y1); c.lineTo(ox + d * s * 0.3, y0); c.closePath(); c.fillStyle = r; c.fill(); cizgi(c, ton(r, 1.7), Math.max(0.8, s * 0.011), [ox + d * s * 0.05, y0], [ox + d * s * 0.035, y1]); } }
  else if (k === "onluk" && an === "etek") { alan(c, o.onlukRenk || "#e6dcc4", o.onlukRenk ? ton(o.onlukRenk, 0.6) : "#a89a78", lw, [ox - s * 0.085 * W, wy], [ox + s * 0.085 * W, wy], [ox + s * 0.115 * W, hem - s * 0.07], [ox - s * 0.115 * W, hem - s * 0.07]); cizgi(c, "rgba(120,100,60,.45)", lw, [ox - s * 0.04, wy + s * 0.05], [ox - s * 0.055, hem - s * 0.09]); cizgi(c, "rgba(120,100,60,.45)", lw, [ox + s * 0.045, wy + s * 0.05], [ox + s * 0.06, hem - s * 0.09]); oval(c, "rgba(150,110,60,.35)", ox + s * 0.03, wy + s * 0.2, s * 0.025, s * 0.015); }
  else if (k === "aba" && an === "gogus") { c.beginPath(); c.moveTo(-s * 0.3, y0); c.lineTo(s * 0.3, y0); c.lineTo(s * 0.3, sh + s * 0.16); c.quadraticCurveTo(ox, sh + s * 0.23, -s * 0.3, sh + s * 0.16); c.closePath(); c.fillStyle = r; c.fill(); c.strokeStyle = ln; c.lineWidth = lw * 1.4; c.stroke(); cizgi(c, ln, lw * 1.4, [ox, y0], [ox, sh + s * 0.2]); oval(c, "#c9a24a", ox, sh + s * 0.02, s * 0.012, s * 0.012); }
  c.restore();
}
// kısa cepkenin altındaki bol şalvar (ayakta, önden)
export function salvarCiz(c, s, r, wy) {
  const lw = Math.max(0.7, s * 0.0075); c.beginPath(); c.moveTo(-s * 0.115, wy); c.bezierCurveTo(-s * 0.19, -s * 0.33, -s * 0.16, -s * 0.12, -s * 0.085, -s * 0.05); c.lineTo(-s * 0.03, -s * 0.05); c.quadraticCurveTo(-s * 0.012, -s * 0.12, 0, -s * 0.15); c.quadraticCurveTo(s * 0.012, -s * 0.12, s * 0.03, -s * 0.05); c.lineTo(s * 0.085, -s * 0.05); c.bezierCurveTo(s * 0.16, -s * 0.12, s * 0.19, -s * 0.33, s * 0.115, wy); c.closePath();
  c.fillStyle = r; c.fill(); c.strokeStyle = ton(r, 0.55); c.lineWidth = lw * 1.6; c.stroke(); c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = lw; c.beginPath(); for (const k of [-1, 1]) { c.moveTo(k * s * 0.07, wy + s * 0.08); c.quadraticCurveTo(k * s * 0.11, -s * 0.22, k * s * 0.07, -s * 0.08); } c.moveTo(0, wy + s * 0.05); c.lineTo(0, -s * 0.15); c.stroke();
}
// halkın öteki başlıkları: düz keçe külah, gevşek dolama, kürklü kalpak
export function halkBaslik(c, hat, fx, hc, hr, o) {   // o.don: başın dönüşü (sarik.js egikTak)
  if (o.don) { c.save(); c.translate(fx, hc); egikTak(c, o.don); const q = halkBaslik(c, hat, 0, 0, hr * 0.97, { ...o, don: 0 }); c.restore(); return q; }
  const lw = Math.max(0.7, hr * 0.1), r = o.hatColor || "#8a6a40", l = ton(r, 0.58); c.lineJoin = "round"; c.lineCap = "round";
  if (hat === "keceli" || hat === "dolama" || hat === "kalpak" || hat === "sikke") return baslikCiz(c, hat, fx, hc, hr, { cap: o.hatColor, en: o.yuz ? o.yuz.g : 1, dolRenk: o.dolRenk, destar: o.destar, egik: o.egik, arka: o.arka });
  if (hat === "sivri") {   // ağaların ve baltacıların uzun, sivri külahı
    c.fillStyle = o.hatColor || "#f2ecdc"; c.strokeStyle = ton(o.hatColor || "#f2ecdc", 0.62); c.lineWidth = lw; c.beginPath(); c.moveTo(fx - hr * 1.0, hc - hr * 0.45); c.bezierCurveTo(fx - hr * 0.95, hc - hr * 1.5, fx - hr * 0.35, hc - hr * 2.5, fx, hc - hr * 2.9); c.bezierCurveTo(fx + hr * 0.35, hc - hr * 2.5, fx + hr * 0.95, hc - hr * 1.5, fx + hr * 1.0, hc - hr * 0.45); c.quadraticCurveTo(fx, hc - hr * 0.78, fx - hr * 1.0, hc - hr * 0.45); c.fill(); c.stroke(); c.strokeStyle = "#c9a24a"; c.lineWidth = hr * 0.17; c.beginPath(); c.moveTo(fx - hr * 0.96, hc - hr * 0.56); c.quadraticCurveTo(fx, hc - hr * 0.88, fx + hr * 0.96, hc - hr * 0.56); c.stroke(); return true; }
  if (hat === "altinbas") {   // peykin yaldızlı başlığı, kara tüyü
    c.strokeStyle = "#1a1a22"; c.lineWidth = hr * 0.3; c.beginPath(); c.moveTo(fx, hc - hr * 1.6); c.quadraticCurveTo(fx - hr * 0.2, hc - hr * 2.5, fx - hr * 0.8, hc - hr * 2.8); c.stroke(); c.fillStyle = "#d8a83a"; c.strokeStyle = "#7a5414"; c.lineWidth = lw; c.beginPath(); c.moveTo(fx - hr * 1.02, hc - hr * 0.42); c.lineTo(fx - hr * 0.86, hc - hr * 1.72); c.quadraticCurveTo(fx, hc - hr * 1.95, fx + hr * 0.86, hc - hr * 1.72); c.lineTo(fx + hr * 1.02, hc - hr * 0.42); c.quadraticCurveTo(fx, hc - hr * 0.74, fx - hr * 1.02, hc - hr * 0.42); c.fill(); c.stroke(); c.strokeStyle = "#fbe9b0"; c.lineWidth = lw; c.beginPath(); for (const y of [0.9, 1.3]) { c.moveTo(fx - hr * 0.94, hc - hr * y); c.quadraticCurveTo(fx, hc - hr * (y + 0.26), fx + hr * 0.94, hc - hr * y); } c.stroke(); return true; }
  return false;
}
export function asaCiz(c, s, x, y, t, r) { if (r) { const e = x + s * (0.03 + Math.sin(t * 6.5) * 0.02); c.lineCap = "round"; cizgi(c, "#3a3a40", Math.max(1.5, s * 0.023), [x - s * 0.01, -s * 0.98], [e, -s * 0.01]); cizgi(c, r, Math.max(0.9, s * 0.014), [x - s * 0.01, -s * 0.98], [e, -s * 0.01]); oval(c, r, x - s * 0.011, -s * 1.0, s * 0.026, s * 0.03); return; } c.lineCap = "round"; c.strokeStyle = "#3a2412"; c.lineWidth = Math.max(1.4, s * 0.021); c.beginPath(); c.moveTo(x - s * 0.02, y - s * 0.05); c.quadraticCurveTo(x + s * 0.03, y - s * 0.075, x + s * 0.02, y); c.lineTo(x + s * (0.035 + Math.sin(t * 6.5) * 0.03), -s * (0.01 + Math.max(0, Math.cos(t * 6.5)) * 0.02)); c.stroke(); c.strokeStyle = "#7a5230"; c.lineWidth = Math.max(0.8, s * 0.011); c.stroke(); }
export function biyikCiz(c, s, r, x, y) {   // sakalsız adamın bıyığı: burnun altından iki yana kıvrılır
  c.fillStyle = r; c.beginPath(); c.moveTo(x, y + s * 0.029); c.quadraticCurveTo(x - s * 0.02, y + s * 0.027, x - s * 0.034, y + s * 0.041); c.quadraticCurveTo(x - s * 0.018, y + s * 0.042, x, y + s * 0.037); c.quadraticCurveTo(x + s * 0.018, y + s * 0.042, x + s * 0.034, y + s * 0.041); c.quadraticCurveTo(x + s * 0.02, y + s * 0.027, x, y + s * 0.029); c.fill();
}
