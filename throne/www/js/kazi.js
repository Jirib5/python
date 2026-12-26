// Büyük kazılar (2.12): Osmanlı'nın düşleyip bitiremediği dört iş. Süveyş, Don-Volga, Sakarya kanalları ve Haliç'e taş köprü.
// Her iş beş etaptır; etabın parasını verirsin, ustalar aylarca çalışır, hendek ufka doğru uzar. Arada kum çöker (köprüde kütük takılır):
// üstüne dokunup temizlersin, yoksa iş ağırlaşır. Beş etap bitince ipi çekip suyu kanala kendin salarsın.
// Kayıt G.court.uz.kanal[id] = { at, et: biten etap, pr: süren etap yüzdesi, is: para verildi mi, kum: 0..3, done }. Sonuç zara bağlı değildir; eski kayıttaki yarım işler ikinci etaptan sürer.
import { _t } from "./i18n.js";
import { esc, clamp, sayi } from "./util.js";
import { yagis } from "./sahnehava.js";
import { sozSure } from "./sozsure.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost, KANCA } from "./court.js";
import { archOf } from "./padisah.js";
import { PROV } from "./world.js";
import { person, bubble } from "./life.js";
import { mosque, cypress, house } from "./zengin.js";
import { kadirga2 } from "./sarayart.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { callout } from "./callout.js";
import { azHareket, k01, has } from "./canli.js";
import { kut, oval, ciz, cokgen, kutu, dusey, isik, yildiz } from "./mektepsayfa.js";
import { atli } from "./valisayfa.js";

const W = 400, H = 300, TAU = Math.PI * 2, UFUK = 112, ETAP = 5;
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
export const KAZI = {
  sakarya: { n: () => _t("Sakarya kanalı"), d: () => _t("Anadolu'nun buğdayı ve odunu suyla İstanbul'a iner."), c: 34, ay: 4, need: null, ic: [["basak", () => _t("Ambar dolar")], ["kese", () => _t("Gelir artar")]],
    son: g => { fx.pres(g, 10); adl(g, "reaya", 5); }, mo: g => { fx.gold(g, 0.6); const M = g.court.mev; if (M) M.ambar += 0.25; } },
  kopru: { n: () => _t("Haliç köprüsü"), d: () => _t("İki yakayı taş kemerlerle bağlar. Kimse yapılabileceğine inanmıyor."), c: 72, ay: 5, need: "istanbul", ic: [["terazi", () => _t("Çarşı canlanır")], ["lale", () => _t("Şehir sakinleşir")]],
    son: g => { fx.pres(g, 14); fx.unrest(g, -0.05); adl(g, "esnaf", 10); }, mo: g => { fx.gold(g, 0.5); fx.unrest(g, -0.001, 0); } },
  donvol: { n: () => _t("Don-Volga kanalı"), d: () => _t("Karadeniz'i Hazar'a bağlar. Donanma Safevi'nin arkasına çıkar."), c: 125, ay: 6, need: "kefe", ic: [["kilic", () => _t("Ordu güçlenir")], ["yildiz", () => _t("Şan artar")]],
    son: g => { fx.pres(g, 18); fx.mor(g, 0.15); g.c.osm.mp += 20000; fx.rel(g, "saf", 10); }, mo: g => { fx.gold(g, 0.5); g.c.osm.mp += 150; } },
  suveys: { n: () => _t("Süveyş kanalı"), d: () => _t("Akdeniz'i Kızıldeniz'e bağlar. Baharat yolu sana döner."), c: 190, ay: 7, need: "kahire", ic: [["kese", () => _t("Baharat geliri")], ["yildiz", () => _t("Şan artar")]],
    son: g => { fx.pres(g, 25); g.court.nizam = clamp(g.court.nizam + 5, 0, 100); }, mo: g => fx.gold(g, 1.2) },
};
const SIRA = ["sakarya", "kopru", "donvol", "suveys"];
const depo = g => { const C = g.court; if (!C) return {}; if (!C.uz) C.uz = { kanal: {}, kanalAt: -99, eliz: 0, elizAt: monthIdx(g) + 10, liga: -99, iskanAt: -99, zor: (C.rels && C.rels.zor) || "olagan" }; return C.uz.kanal || (C.uz.kanal = {}); };
export function kaziDuzelt(g) {   // eski kayıtlar: { at, end, done }
  const D = depo(g), now = monthIdx(g);
  for (const id in D) { const k = D[id]; if (k.et != null) continue; if (k.done === 1) { k.et = ETAP; k.pr = 0; } else if (k.done === -1) { k.done = 0; k.et = 2; k.pr = 0; k.is = 0; } else { const o = clamp((now - k.at) / Math.max(1, (k.end || now + 1) - k.at), 0, 0.99) * ETAP; k.et = Math.floor(o); k.pr = (o % 1) * 100; k.is = 1; } k.kum = 0; delete k.end; }
  return D;
}
export const kaziBedel = (g, id) => scaledCost(g, KAZI[id].c);
const suren = D => SIRA.find(id => D[id] && !D[id].done);
export const kaziHazir = (g, id) => { const k = kaziDuzelt(g)[id]; return !!(k && !k.done && k.et >= ETAP); };
export function kaziEngel(g, id) {
  const D = kaziDuzelt(g), k = D[id], K = KAZI[id], s = suren(D); if (k && k.done) return _t("Bu iş bitti."); if (k && k.is) return _t("Ustalar çalışıyor."); if (s && s !== id) return _t`Önce ${KAZI[s].n()} bitsin.`;
  if (K.need && g.owner[K.need] !== "osm") return _t`Önce ${PROV[K.need].name} senin olmalı.`; if (g.c.osm.gold < kaziBedel(g, id)) return _t("Hazine yetmiyor."); return null;
}
export function kaziBasla(g, id) {
  const e = kaziEngel(g, id); if (e) return e; const D = depo(g), yeni = !D[id], k = D[id] || (D[id] = { at: monthIdx(g), et: 0, pr: 0, kum: 0, done: 0 }); if (k.et >= ETAP) return _t("Kazı bitti. Sıra sende.");
  g.c.osm.gold -= kaziBedel(g, id); k.is = 1; if (yeni) logEv(g, _t`${KAZI[id].n()} başladı`, KAZI[id].d(), "buyuk", ["osm"]); return null;
}
// sıradaki yapılabilir iş: süren varsa o, yoksa en ucuzu
export const kaziSirada = g => { const D = kaziDuzelt(g), s = suren(D); return s ? (kaziEngel(g, s) || D[s].et >= ETAP ? null : s) : SIRA.find(id => !kaziEngel(g, id)) || null; };
KANCA.kazi = g => { const id = kaziSirada(g); if (!id) return null; const y = !depo(g)[id]; if (kaziBasla(g, id)) return null; return y ? _t`${KAZI[id].n()} için ilk kazma vuruldu. Büyük kazılar sayfasından izleyebilirsin.` : _t`${KAZI[id].n()} için yeni etabın parası verildi. Kazmalar yine iniyor.`; };
export function kaziMonth(g) {
  if (!g.court || g.player !== "osm" || g.court.collapsed) return; const D = kaziDuzelt(g), usta = archOf(g).mul || 1;
  for (const id in D) {
    const k = D[id], K = KAZI[id]; if (!K) continue; if (k.done === 1) { K.mo(g); continue; } if (!k.is) continue;
    k.pr += 100 / (K.ay * usta) * (1 - 0.28 * (k.kum || 0));
    if (k.pr >= 100) { k.pr = 0; k.et++; k.is = 0; k.kum = 0; callout({ kind: "done", key: "kazi-" + id + k.et, kicker: _t("Büyük kazı"), title: K.n(), text: k.et >= ETAP ? (id === "kopru" ? _t("Son kemer kapandı. Köprüyü sen açacaksın.") : _t("Hendek denize vardı. Suyu sen salacaksın.")) : _t`${k.et}. etap bitti.` }); }
    else if ((k.kum || 0) < 3 && Math.random() < 0.3) k.kum = (k.kum || 0) + 1;
  }
}
export function kaziTemizle(g, id) { const k = depo(g)[id]; if (!k || !k.kum) return false; k.kum--; k.pr = Math.min(99, k.pr + 3); return true; }
export function kaziAc(g, id) {
  if (!kaziHazir(g, id)) return false; const k = depo(g)[id]; k.done = 1; k.bit = monthIdx(g); KAZI[id].son(g); g.court.nizam = clamp(g.court.nizam + 3, 0, 100);
  logEv(g, _t`${KAZI[id].n()} açıldı`, KAZI[id].d(), "buyuk", ["osm"]); return true;
}
// bekleyen iş var mı: Bugün sayfasındaki fırsat satırı
export function kaziFirsat(g) { const D = kaziDuzelt(g), s = suren(D), n = s && KAZI[s].n(); if (s && D[s].et >= ETAP) return s === "kopru" ? _t("Haliç köprüsünü aç") : _t`${n}: suyu sal`; if (s && D[s].is) return D[s].kum >= 2 ? _t`${n}: yolu temizle` : null; const id = kaziSirada(g); return id && g.c.osm.gold > kaziBedel(g, id) * (s ? 1.3 : 2.5) ? (s ? _t`${n}: yeni etabı başlat` : _t("Büyük bir kazı başlat")) : null; }

// ============================================================ resim
const U = { sec: null, m: null, el: null, soz: null, at: {}, vur: [0, 0, 0], ip: 0, kir: [], ufak: {} };
const yol = u => { const v = 1 - Math.pow(1 - u, 1.75); return { y: H + 6 - (H + 6 - UFUK) * v, x: 196 + v * 14, w: 96 * (1 - v) + 5 * v, s: 1 - v * 0.93 }; };
const serit = (c, r, u0, u1, k0, k1 = k0, dy = 0) => { const S = [], T = []; for (let i = 0; i <= 14; i++) { const p = yol(u0 + (u1 - u0) * i / 14); S.push([p.x - p.w * k0, p.y + dy * p.s]); T.unshift([p.x + p.w * k1, p.y + dy * p.s]); } cokgen(c, r, S.concat(T)); };
const YER = {
  suveys: { gok: ["#5ab0d8", "#cfe4dc", "#fbe2ac"], yer: ["#ecca86", "#d6a256"], ic: "#a8703a", koyu: "#74461f", yig: "#e6bd74" },
  donvol: { gok: ["#7ea8c8", "#c8d8dc", "#f0e4cc"], yer: ["#b8b878", "#8a9a50"], ic: "#6a5030", koyu: "#42301c", yig: "#8a6a40" },
  sakarya: { gok: ["#6ab4d8", "#c4e4e0", "#f4f0cc"], yer: ["#8cb866", "#5a8a3e"], ic: "#7a5632", koyu: "#4c321a", yig: "#96703e" },
};
// kışın Sakarya, Don ve Haliç ak olur; Süveyş hep sıcaktır
const KISIN = { sakarya: { gok: ["#8ea2ba", "#c3cfdc", "#e8edf2"], yer: ["#eaf0f6", "#c2cfde"], ic: "#7a5a40", koyu: "#4c3626", yig: "#d8dfe8" }, donvol: { gok: ["#8496ae", "#b8c4d2", "#e2e8ee"], yer: ["#e4eaf2", "#b8c6d6"], ic: "#6a5240", koyu: "#42322a", yig: "#cfd8e2" } };
let KIS = false; const yerR = id => (KIS && KISIN[id]) || YER[id], karli = id => KIS && id !== "suveys";
const deve = (c, x, y, s, t, d) => { c.save(); c.translate(x, y); c.scale(s * d, s); const r = "#b8854a"; for (const [q, f] of [[-9, 0], [-6, 2], [7, 1], [10, 3]]) ciz(c, "#96682f", 2.4, [[q, -14], [q + Math.sin(t * 3 + f * 1.6) * 3, 0]]); oval(c, r, 0, -18, 14, 7); oval(c, r, -1, -25, 6, 7); ciz(c, r, 5, [[11, -19], [18, -22], [20, -33]]); oval(c, r, 23, -34, 5, 3); kutu(c, "#a02a34", -9, -25, 6, 11, 2); kutu(c, "#e8c05a", 3, -24, 6, 10, 2); c.restore(); };
const hurma = (c, x, y, s, t) => { ciz(c, "#7a5428", 3.4 * s, [[x, y], [x + 2 * s, y - 20 * s], [x + 6 * s, y - 40 * s]]); for (let i = 0; i < 7; i++) { const a = -0.4 + i * 0.62 + Math.sin(t + i) * 0.05, X = x + 6 * s, Y = y - 40 * s; c.strokeStyle = i % 2 ? "#4a8a3a" : "#3a7230"; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + Math.cos(a) * 12 * s, Y - 8 * s, X + Math.cos(a) * 20 * s, Y + 5 * s + Math.abs(Math.cos(a)) * 5 * s); c.stroke(); } };
const cam = (c, x, y, s, r) => { ciz(c, "#5a3a20", 2.6 * s, [[x, y], [x, y - 9 * s]]); for (let i = 0; i < 3; i++) cokgen(c, i % 2 ? r[1] : r[0], [[x - (13 - i * 3) * s, y - (7 + i * 9) * s], [x, y - (24 + i * 9) * s], [x + (13 - i * 3) * s, y - (7 + i * 9) * s]]); };
const hus = (c, x, y, s) => { ciz(c, "#eeeae0", 3 * s, [[x, y], [x + s, y - 34 * s]]); for (let i = 0; i < 4; i++) ciz(c, "#4a4640", s, [[x - s, y - (6 + i * 7) * s], [x + 1.4 * s, y - (6 + i * 7) * s]]); for (const [a, b, q] of [[-7, -34, 9], [7, -36, 9], [0, -46, 10]]) oval(c, KIS ? "#dfe7ee" : "#a8b84a", x + a * s, y + b * s, q * s, q * 0.8 * s); };
function manzara(c, id, t) {
  const Y = yerR(id), kr = karli(id); kut(c, dusey(c, Y.gok, 0, UFUK + 4), 0, 0, W, UFUK + 6); isik(c, 316, 38, 70, "255,244,200", kr ? 0.3 : 0.8); if (!kr) oval(c, "#fff6d4", 316, 38, 13);
  for (let i = 0; i < 4; i++) { const x = (i * 128 + t * (3 + i)) % 500 - 50, y = 24 + (i * 19) % 44; for (const [a, b, r] of [[-13, 2, 8], [0, -3, 12], [14, 2, 8]]) oval(c, "rgba(255,255,255,.66)", x + a, y + b, r * 1.4, r * 0.66); }
  if (id === "suveys") { for (const [x, s] of [[58, 34], [104, 24], [22, 20]]) { cokgen(c, "#d8ac64", [[x - s, UFUK], [x, UFUK - s * 1.05], [x + s, UFUK]]); cokgen(c, "#b88848", [[x + s * 0.12, UFUK], [x, UFUK - s * 1.05], [x + s, UFUK]]); } }
  else if (id === "donvol") for (let i = 0; i < 9; i++) oval(c, kr ? (i % 2 ? "#cdd7e2" : "#dbe3ec") : i % 2 ? "#98aa88" : "#a8b89a", i * 52, UFUK + 4, 44, 9 + has(i) * 9); else for (let i = 0; i < 8; i++) oval(c, kr ? (i % 2 ? "#c8d3e0" : "#d8e1eb") : i % 2 ? "#6e9a78" : "#86ae88", i * 60, UFUK + 8, 52, 22 + has(i + 2) * 22);
  kut(c, dusey(c, ["#3f9cc0", "#6ac0d4"], UFUK - 1, UFUK + 9), 120, UFUK - 1, W, 10); for (let i = 0; i < 12; i++) kut(c, "rgba(255,255,255,.5)", 130 + i * 22 + Math.sin(t + i) * 4, UFUK + 2 + (i % 3) * 2, 8, 0.8);
  kut(c, dusey(c, Y.yer, UFUK + 6, H), 0, UFUK + 7, W, H); for (let i = 0; i < 60; i++) { const v = has(i * 3) ** 1.5, y = UFUK + 12 + v * 180; oval(c, i % 2 ? "rgba(255,240,190,.2)" : "rgba(60,30,8,.12)", has(i) * W, y, 5 + v * 26, 1 + v * 3); }
  if (id === "suveys") { hurma(c, 40, 166, 0.75, t); hurma(c, 62, 172, 0.95, t + 1); hurma(c, 352, 158, 0.7, t + 2); const q = (t * 7) % 520; for (let i = 0; i < 3; i++) deve(c, q - 60 - i * 34, 141, 0.62, t + i, 1); }
  else if (id === "donvol") { for (const [x, y, s] of [[24, 152, 0.6], [48, 160, 0.72], [66, 150, 0.55], [340, 150, 0.6], [372, 166, 0.86]]) hus(c, x, y, s); }
  else for (const [x, y, s] of [[14, 160, 0.9], [36, 150, 0.7], [58, 158, 0.85], [82, 146, 0.6], [318, 146, 0.6], [344, 156, 0.8], [372, 166, 1], [394, 154, 0.8]]) cam(c, x, y, s, kr ? ["#dfe8ee", "#3f6a56"] : ["#2f6a3e", "#3f8250"]);
}
function kazma(c, x, y, s, t, i, d, r) {
  const q = Math.max(0, Math.sin(t * 3.4 + i * 1.9)), a = -1.9 + q * 2.1; person(c, x, y, s, { act: "bend", robe: r, hat: i % 3 ? "takke" : "sarik", hatColor: i % 2 ? "#e8d4a8" : "#a83a2e", dir: d, t: t + i, seed: i * 3 + 1, kal: 1 });
  c.save(); c.translate(x + d * s * 0.2, y - s * 0.42); c.scale(d, 1); c.rotate(a); ciz(c, "#7a4e26", s * 0.035, [[0, 0], [s * 0.46, 0]]); c.strokeStyle = "#c4ccd2"; c.lineWidth = s * 0.05; c.beginPath(); c.arc(s * 0.3, 0, s * 0.19, -0.75, 0.75); c.stroke(); c.restore();
  if (q > 0.94) for (let k = 0; k < 4; k++) oval(c, "rgba(230,196,130,.8)", x + d * s * (0.42 + has(k + i) * 0.18), y - s * (0.02 + has(k * 3 + i) * 0.2), s * 0.022);
}
const ROB = ["#8a5a34", "#5a6a7a", "#a8703a", "#6a7a4a", "#9a4a3a", "#4a5a4a"];
const kumYer = [[0.13, 0.16], [0.25, -0.24], [0.4, 0.14]];
const sepet = (c, x, y, s) => { cokgen(c, "#a87a3e", [[x - 7 * s, y - 9 * s], [x + 7 * s, y - 9 * s], [x + 5 * s, y], [x - 5 * s, y]]); oval(c, "#d8ac64", x, y - 9 * s, 7 * s, 3 * s); };
// iş başlamadan: mimar planı açar, iki usta ipi gerer, öküz arabası taş getirir (kulsayfa.js de kullanır)
export function kesifCiz(c, t, kanal) {
  const y0 = kanal ? 252 : 268, L = kanal ? [[118, 226], [276, 226]] : [[122, 264], [276, 264]];
  c.globalAlpha = 0.25; oval(c, "#000", 330, y0 - 28, 34, 6); c.globalAlpha = 1; cokgen(c, "#e8dcc0", [[300, y0 - 28], [328, y0 - 70], [362, y0 - 28]]); cokgen(c, "#c8b48e", [[328, y0 - 70], [362, y0 - 28], [340, y0 - 28]]); cokgen(c, "#5a3a24", [[318, y0 - 28], [328, y0 - 54], [335, y0 - 28]]); ciz(c, "#7a5428", 2, [[328, y0 - 70], [328, y0 - 82]]); cokgen(c, "#c0212e", [[328, y0 - 82], [342 + Math.sin(t * 3) * 2, y0 - 78], [328, y0 - 73]]);
  const X = 44 + Math.sin(t * 0.25) * 10; araba(c, X, y0 - 14, t);
  for (const [i, [x, y]] of L.entries()) person(c, x, y, 50, { act: "stand", robe: i ? "#5a6a7a" : "#8a5a34", hat: "takke", hatColor: "#a83a2e", dir: i ? -1 : 1, t: t + i, seed: 5 + i, kal: 1 });
  const sag = 7 + Math.sin(t * 1.6) * 3; c.strokeStyle = "#fff6d8"; c.lineWidth = 2; c.beginPath(); c.moveTo(L[0][0] + 9, L[0][1] - 24); c.quadraticCurveTo(200, L[0][1] - 24 + sag * 2, L[1][0] - 9, L[1][1] - 24); c.stroke();
  person(c, 196, y0 + 26, 72, { act: "stand", robe: "#2f5a4a", hat: "sarik", beard: "#e8e4dc", dir: 1, t, seed: 9, kal: 1 }); c.save(); c.translate(214, y0 - 14); c.rotate(-0.08 + Math.sin(t * 1.1) * 0.03); kutu(c, "#f2e6c4", -2, -14, 40, 28, 2); for (const [a, b, w, h] of [[4, -9, 28, 18], [12, -4, 12, 8]]) { c.strokeStyle = "#8a4a2c"; c.lineWidth = 1.2; c.strokeRect(a, b, w, h); } kutu(c, "#b98a50", -5, -16, 4, 32, 2); kutu(c, "#b98a50", 37, -16, 4, 32, 2); c.restore();
}
const araba = (c, x, y, t) => { const a = Math.sin(t * 2) * 1.4; c.globalAlpha = 0.25; oval(c, "#000", x + 6, y + 12, 44, 5); c.globalAlpha = 1; for (const q of [-12, -2, 9, 18]) ciz(c, "#4a3022", 4, [[x + 26 + q * 0.7, y - 2], [x + 26 + q * 0.7, y + 11]]); oval(c, "#7a5238", x + 28, y - 7, 17, 9); oval(c, "#7a5238", x + 47, y - 12 + a * 0.5, 7, 6); ciz(c, "#efe4c8", 2.2, [[x + 45, y - 17 + a * 0.5], [x + 49, y - 24 + a * 0.5]]); ciz(c, "#7a5428", 3, [[x + 12, y - 4], [x + 38, y - 9]]); kutu(c, "#8a5a2c", x - 34, y - 9, 46, 6, 2); for (const [q, w, h] of [[-30, 15, 10], [-14, 13, 9], [-1, 12, 11]]) { kutu(c, "#d8ccb0", x + q, y - 9 - h, w, h, 2); kutu(c, "rgba(90,70,40,.25)", x + q, y - 12, w, 3, 1); } for (const q of [-24, 0]) { oval(c, "#5a3a1c", x + q, y + 3, 9); oval(c, "#a87440", x + q, y + 3, 6); oval(c, "#5a3a1c", x + q, y + 3, 2); } };
function kanalCiz(c, id, k, t, ac) {
  const Y = yerR(id), q = k ? clamp((k.et + (k.pr || 0) / 100) / ETAP, 0, 1) : 0, su = k && k.done ? (ac == null ? 1 : k01((ac - 0.35) / 2.9)) : 0; manzara(c, id, t);
  // kazılacak yol: kazıklar ve ip
  if (q < 1) { for (const s of [-1, 1]) { const L = []; for (let i = 0; i <= 9; i++) { const p = yol(Math.max(0.02, q) + (0.97 - q) * i / 9); L.push([p.x + s * p.w, p.y - 7 * p.s]); ciz(c, "#8a5a2c", Math.max(0.6, 2.4 * p.s), [[p.x + s * p.w, p.y], [p.x + s * p.w, p.y - 10 * p.s]]); } c.setLineDash([5, 4]); ciz(c, "rgba(255,250,230,.85)", 1.2, L); c.setLineDash([]); } }
  if (!k) kesifCiz(c, t, 1);
  if (q > 0.005) {
    serit(c, Y.yig, 0, q, 1.32); serit(c, Y.koyu, 0, q, 1); serit(c, Y.ic, 0, q, 0.72, 0.72, 0);
    for (let i = 0; i < 16; i++) { const u = (i + 0.5) / 16 * 0.9; if (u > q) break; const p = yol(u); for (const s of [-1, 1]) ciz(c, "rgba(0,0,0,.18)", 1.6 * p.s, [[p.x + s * p.w * 0.98, p.y], [p.x + s * p.w * 0.72, p.y + 5 * p.s]]); }
    if (!su && q < 1) { const p = yol(q); cokgen(c, Y.koyu, [[p.x - p.w, p.y], [p.x + p.w, p.y], [p.x + p.w * 0.72, p.y + 14 * p.s], [p.x - p.w * 0.72, p.y + 14 * p.s]]); }
    if (su) { serit(c, "#2f86ac", 1 - su, 1, 0.9); serit(c, "#58b4cc", 1 - su, 1, 0.55); for (let i = 0; i < 22; i++) { const u = (i / 22 + t * 0.015) % 1; if (u < 1 - su) continue; const p = yol(u), w = p.w * (0.2 + has(i) * 0.3); ciz(c, "rgba(255,255,255,.6)", 1.5 * p.s, [[p.x + (has(i * 7) - 0.5) * p.w - w / 2, p.y], [p.x + (has(i * 7) - 0.5) * p.w + w / 2, p.y]]); }
      if (su < 1) { const p = yol(1 - su); for (let i = 0; i < 16; i++) oval(c, i % 3 ? "#fff" : "#bfe8f2", p.x + (has(i) - 0.5) * 2 * p.w, p.y - Math.abs(Math.sin(t * 11 + i * 2)) * 15 * p.s, 9 * p.s, 7 * p.s); } }
  }
  // çalışanlar
  if (k && !k.done && k.is) { const L = []; for (let i = 0; i < 6; i++) { const u = clamp(q - 0.02 - Math.floor(i / 2) * 0.055, 0.03, 0.93), p = yol(u), s = i % 2 ? 1 : -1; L.push([p, s, i, u]); } L.sort((a, b) => a[0].y - b[0].y); for (const [p, s, i] of L) { const b = Math.max(17, 78 * p.s); kazma(c, p.x + s * p.w * 0.5, p.y + 3 * p.s, b, t, i, -s, ROB[i]); }
    for (let i = 0; i < 2; i++) { const u = clamp(q * 0.2 + (t * 0.03 + i * 0.5) % 1 * q * 0.7, 0.02, 0.9), p = yol(u); if (q > 0.12) { person(c, p.x + (i ? 1.22 : -1.22) * p.w, p.y, Math.max(16, 74 * p.s), { act: "walk", robe: ROB[i + 3], hat: "takke", dir: i ? 1 : -1, t: t + i, seed: 20 + i, kal: 1 }); sepet(c, p.x + (i ? 1.22 : -1.22) * p.w, p.y - 74 * p.s, 1.2 * p.s); } } }
  if (su >= 1) { const u = 1 - (t * 0.035) % 1.12, p = yol(clamp(u, 0, 1)); if (u > 0) kadirga2(c, p.x, p.y - 4 * p.s, 20 + 96 * p.s, t, -1); }
}
// Haliç köprüsü: beş kemer soldan sağa kapanır
const KM = i => 40 + i * 66;
function kopruCiz(c, k, t, ac) {
  const et = k ? k.et : 0, pr = k && k.is ? k.pr / 100 : 0, bit = k && k.done; kut(c, dusey(c, KIS ? KISIN.sakarya.gok : ["#f0a868", "#f8d49c", "#fcecc8"], 0, 150), 0, 0, W, 152); isik(c, 300, 92, 90, "255,236,170", KIS ? 0.35 : 0.8); if (!KIS) oval(c, "#fff0c0", 300, 92, 16);
  for (let i = 0; i < 22; i++) house(c, i * 19 - 6, 148 - has(i) * 12 - Math.sin(i / 21 * Math.PI) * 16, 20, 16 + has(i + 4) * 6, KIS ? ["#e6ecf2", "#d6dfe8", "#f0f4f8"][i % 3] : ["#a8452f", "#9a3b2e", "#b0553a"][i % 3]); mosque(c, 120, 128, 46, t); mosque(c, 252, 134, 34, t); for (const x of [84, 168, 210, 330]) cypress(c, x, 146, 26, t);
  kut(c, dusey(c, KIS ? ["#8aa6b8", "#4a6e88", "#2c4a64"] : ["#4a9ab4", "#2a6a8c", "#1c4a6a"], 146, H), 0, 146, W, 160); for (let i = 0; i < 34; i++) { const v = has(i * 5), y = 152 + v * v * 140; ciz(c, "rgba(255,240,200,.35)", 1 + v, [[(has(i) * W + t * (4 + v * 8)) % W, y], [(has(i) * W + t * (4 + v * 8)) % W + 10 + v * 22, y]]); }
  if (!k) { const X = 190 + Math.sin(t * 0.4) * 26, Y = 236 + Math.sin(t * 1.4) * 1.5; for (let i = 0; i < 6; i++) { const x = KM(i); ciz(c, "#8a5a2c", 3, [[x, 250], [x, 214]]); cokgen(c, "#c0212e", [[x, 214], [x + 12, 218 + Math.sin(t * 4 + i) * 1.5], [x, 223]]); } c.setLineDash([5, 4]); ciz(c, "rgba(255,250,230,.85)", 1.4, [[KM(0), 222], [KM(5), 222]]); c.setLineDash([]); person(c, X - 16, Y + 6, 50, { act: "stand", robe: "#2f5a4a", hat: "sarik", beard: "#e8e4dc", dir: 1, t, seed: 9, kal: 1 }); person(c, X + 26, Y + 6, 48, { act: "stand", robe: "#8a5a34", hat: "takke", dir: 1, t: t + 1, seed: 6, kal: 1 }); ciz(c, "#a87440", 2.6, [[X + 38, Y - 40], [X + 50, Y + 34]]); cokgen(c, "#7a4a28", [[X - 48, Y - 4], [X + 58, Y - 4], [X + 44, Y + 14], [X - 36, Y + 14]]); kut(c, "#e8c05a", X - 46, Y - 4, 102, 2.4); oval(c, "rgba(255,255,255,.5)", X + 4, Y + 15, 52, 3); }
  const T0 = 178, AY = 244, ayak = (x, h = 1) => { kutu(c, "#8a7a60", x - 11, AY - 66 * h, 22, 70 * h, 2); cokgen(c, "#a89878", [[x - 11, AY + 4], [x - 18, AY + 8], [x - 11, AY - 26 * h]]); kut(c, "rgba(255,246,214,.25)", x - 9, AY - 64 * h, 5, 64 * h); for (let i = 1; i < 5; i++) kut(c, "rgba(60,44,24,.35)", x - 11, AY - 66 * h + i * 13 * h, 22, 1); oval(c, "rgba(255,255,255,.5)", x, AY + 5, 20, 3); };
  const kemer = (i, a) => { const x0 = KM(i), x1 = KM(i + 1), xm = (x0 + x1) / 2, r = 22; c.save(); c.beginPath(); c.rect(x0 - 11, T0 - 20, (x1 - x0 + 22) * a, 90); c.clip(); c.fillStyle = "#d2c09a"; c.beginPath(); c.moveTo(x0 - 11, T0); c.lineTo(x1 + 11, T0); c.lineTo(x1 + 11, AY - 18); c.lineTo(xm + r, AY - 18); c.arc(xm, AY - 18, r, 0, Math.PI, true); c.lineTo(x0 - 11, AY - 18); c.closePath(); c.fill(); for (let q = 0; q <= 8; q++) { const z = Math.PI + q / 8 * Math.PI; ciz(c, "#9a8660", 1.2, [[xm + Math.cos(z) * r, AY - 18 + Math.sin(z) * r], [xm + Math.cos(z) * (r + 9), AY - 18 + Math.sin(z) * (r + 9)]]); } for (let q = 0; q < 3; q++) kut(c, "rgba(110,84,44,.35)", x0 - 11, T0 + 8 + q * 11, x1 - x0 + 22, 0.9); kut(c, "#b8a47a", x0 - 11, T0 - 6, x1 - x0 + 22, 7); for (let q = 0; q < 7; q++) kut(c, "#d8c8a0", x0 - 8 + q * 12, T0 - 13, 7, 8); c.restore(); };
  for (let i = 0; i < 5; i++) if (i <= et) { if (i < et || pr > 0 || (k && !k.done)) ayak(KM(i), i < et ? 1 : 0.35 + 0.65 * k01(pr * 3 + (i ? 1 : 0))); } if (et >= 5) ayak(KM(5));
  for (let i = 0; i < 5; i++) if (i < et) kemer(i, 1); else if (i === et && pr > 0.02) { const x0 = KM(i), x1 = KM(i + 1); ayak(x1, k01(pr * 2)); for (const x of [x0 + 14, (x0 + x1) / 2, x1 - 14]) ciz(c, "#8a5c30", 2.4, [[x, AY + 4], [x, T0 - 22]]); for (const y of [T0 - 18, T0 + 12, T0 + 40]) ciz(c, "#a87440", 2.2, [[x0 + 6, y], [x1 - 6, y]]); kemer(i, k01((pr - 0.3) / 0.7)); ciz(c, "#6a4420", 3, [[x1 + 2, T0 - 4], [x1 + 2, T0 - 54], [x1 - 30, T0 - 48]]); const iy = T0 - 44 + (0.5 + 0.5 * Math.sin(t)) * 24; ciz(c, "#3a2a18", 1, [[x1 - 28, T0 - 48], [x1 - 28, iy]]); kutu(c, "#d8c8a0", x1 - 36, iy, 16, 10, 1); }
  if (k && !k.done && k.is) { const x = KM(Math.min(4, et)) + 20; for (let i = 0; i < 4; i++) kazma(c, x - 4 - i * 21 + (et ? 0 : 60), et ? T0 - 4 : AY + 6, 32, t, i, i % 2 ? -1 : 1, ROB[i]); }
  if (bit) { const a = ac == null ? 1 : k01((ac - 0.4) / 2.4), n = 9; for (let i = 0; i < n; i++) { const x = ((t * 14 + i * 52) % 470) - 40; if (ac != null && x > W * a) continue; if (i % 4 === 1) atli(c, x, T0 - 4, 0.62, t * 0.5 + i, 1, null); else person(c, x, T0 - 3, 34, { act: i % 3 ? "walk" : "carry", robe: ["#a02a34", "#2f5a86", "#4a7a4a", "#8a5a9a"][i % 4], hat: ["sarik", "yasmak", "takke", "kavuk"][i % 4], dir: 1, t: t + i, seed: i + 1, kal: 1 }); } for (let i = 0; i < 6; i++) { const x = KM(i); ciz(c, "#4a2e18", 1.6, [[x, T0 - 12], [x, T0 - 42]]); c.fillStyle = i % 2 ? "#e8c05a" : "#c0212e"; c.beginPath(); for (let q = 0; q <= 5; q++) c.lineTo(x + q * 4, T0 - 42 + Math.sin(t * 5 - q) * 1.6); for (let q = 5; q >= 0; q--) c.lineTo(x + q * 4, T0 - 30 + Math.sin(t * 5 - q) * 1.6); c.fill(); } kadirga2(c, (t * 9) % 520 - 60, 280, 92, t, 1); }
}
const kumAt = (id, k, i) => { if (id === "kopru") return [KM(Math.min(4, k.et)) - 6 + i * 34, 264 + (i % 2) * 14, 1]; const q = (k.et + k.pr / 100) / ETAP, p = yol(Math.min(kumYer[i][0], Math.max(0.05, q * (0.3 + i * 0.24)))); return [p.x + kumYer[i][1] * p.w, p.y - 6 * p.s, Math.max(0.55, p.s)]; };
function kumCiz(c, id, k, t) {
  for (let i = 0; i < (k.kum || 0); i++) { const [x, y, s] = kumAt(id, k, i), a = 1 - U.vur[i] * 0.24, z = Math.sin(t * 4 + i) * 0.04 + 1; isik(c, x, y, 46 * s, "255,226,120", 0.55 + 0.25 * Math.sin(t * 4)); c.save(); c.translate(x, y + (id === "kopru" ? Math.sin(t * 1.6 + i) * 2 : 0)); c.scale(s * a * z, s * a * z);
    if (id === "kopru") for (const [q, w, r] of [[-4, 40, "#6a4424"], [5, 34, "#84582e"], [13, 26, "#5a381c"]]) { c.save(); c.translate(0, q * 0.7); c.rotate(q * 0.02); kutu(c, r, -w / 1.4, -5, w * 1.4, 9, 4); oval(c, "#d2a468", w / 1.4, -0.5, 3, 4.5); c.restore(); }
    else { const Y = yerR(id); c.fillStyle = Y.koyu; c.beginPath(); c.moveTo(-38, 10); c.quadraticCurveTo(-18, -34, 2, -30); c.quadraticCurveTo(24, -26, 40, 10); c.fill(); c.fillStyle = Y.yig; c.beginPath(); c.moveTo(-34, 8); c.quadraticCurveTo(-18, -30, 0, -27); c.quadraticCurveTo(14, -20, 22, 8); c.fill(); for (let q = 0; q < 6; q++) oval(c, q % 2 ? "#8a8478" : "#a49c8c", -26 + q * 10, 6 - has(q) * 14, 5, 4); } c.restore(); }
}
function sahne(c, id, k, t, ac) { if (id === "kopru") kopruCiz(c, k, t, ac); else kanalCiz(c, id, k, t, ac); if (k && !k.done) kumCiz(c, id, k, t); }
const IP = [352, 150];
const ipCiz = (c, t, d) => { const [x, y] = IP; isik(c, x, y + 34 + d, 54, "255,220,110", 0.6 + 0.25 * Math.sin(t * 4)); for (const s of [-1, 1]) { ciz(c, "#4a2c14", 7, [[x + s * 32, 254], [x + s * 27, 98]]); ciz(c, "#7a4e26", 2, [[x + s * 32 - 2, 252], [x + s * 27 - 2, 100]]); } kutu(c, "#6a4220", x - 38, 88, 76, 9, 3); c.save(); c.translate(x, 104); c.rotate(d * 0.06); oval(c, "#8a5a2c", 0, 0, 14); oval(c, "#4a2c14", 0, 0, 10); for (let i = 0; i < 4; i++) ciz(c, "#a87440", 2.4, [[-13 * Math.cos(i * 0.785), -13 * Math.sin(i * 0.785)], [13 * Math.cos(i * 0.785), 13 * Math.sin(i * 0.785)]]); oval(c, "#e8c05a", 0, 0, 3); c.restore(); ciz(c, "#e2c88a", 3.6, [[x, 116], [x, y + 28 + d]]); for (let i = 0; i < 9; i++) ciz(c, "#a88848", 1, [[x - 2, 108 + i * 8 + d * 0.2], [x + 2, 111 + i * 8 + d * 0.2]]); cokgen(c, "#c0212e", [[x - 9, y + 26 + d], [x + 9, y + 26 + d], [x + 6, y + 50 + d], [x - 6, y + 50 + d]]); oval(c, "#ffd860", x, y + 27 + d, 9, 5); };

const ufak = (g, id) => { const k = depo(g)[id], a = (KIS ? "k" : "") + id + (k ? `${k.et}.${Math.round((k.pr || 0) / 25)}.${k.done || 0}` : ""); if (U.ufak[id] && U.ufak[id][0] === a) return U.ufak[id][1]; const cv = document.createElement("canvas"); cv.width = 208; cv.height = 132; const c = cv.getContext("2d"); c.scale(0.54, 0.54); c.translate(-8, -36); c.beginPath(); c.rect(0, 0, W, H); c.clip(); if (id === "kopru") kopruCiz(c, k, 1.2); else kanalCiz(c, id, k, 1.2); const u = cv.toDataURL("image/jpeg", 0.86); U.ufak[id] = [a, u]; return u; };
const secili = g => { const D = kaziDuzelt(g); if (!U.sec) U.sec = suren(D) || SIRA.find(id => !(D[id] && D[id].done)) || "suveys"; return U.sec; };
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
export function kaziCiz(cv, c, w, h, t, g, ac) {
  const id = secili(g), k = depo(g)[id], now = performance.now(), az = azHareket(), o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o, a = U.at.ac && U.at.ac[0] === id ? (now - U.at.ac[1]) / 1000 : null; if (az) t = 1.3; KIS = g.m === 11 || g.m <= 1; U.m = { s: o, ox, oy, g, ac, id, k };
  c.save(); c.translate(ox, oy); c.scale(o, o); c.beginPath(); c.rect(0, 0, W, H + 2); c.clip(); sahne(c, id, k, t, a != null && a < 6 && !az ? a : null); if (karli(id)) yagis(c, W, H, t, "kar");
  if (k && !k.done && k.et >= ETAP) ipCiz(c, t, U.el && U.el.ip ? clamp(U.el.y - U.el.y0, 0, 60) : az ? 0 : Math.max(0, Math.sin(t * 2)) * 5);
  U.kir = U.kir.filter(p => now - p.t < 700); for (const p of U.kir) { const q = (now - p.t) / 700; for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + p.t; oval(c, p.r, p.x + Math.cos(b) * q * 46, p.y + Math.sin(b) * q * 26 - q * 30 + q * q * 44, 4.5 * (1 - q)); } }
  if (a != null && a > 1.4 && a < 6) for (let i = 0; i < 40; i++) { const q = (a - 1.4 + has(i) * 1.2) % 2.3 / 2.3, b = has(i * 3) * TAU, X = 80 + (i % 4) * 82, Y = 58 + (i % 3) * 16; c.globalAlpha = 1 - q; yildiz(c, X + Math.cos(b) * q * 50, Y + Math.sin(b) * q * 36 + q * q * 26, 5 * (1 - q) + 1, b + a * 3, ["#ffe27a", "#ff8a6a", "#fff6cc", "#9adcff"][i % 4]); } c.globalAlpha = 1;
  const Z = U.soz; if (Z) { const v = now - Z.t; if (v > Z.n) U.soz = null; else bubble(c, clamp(Z.x, 96, 304), Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, v / 160, (Z.n - v) / 300), 13); } c.restore();
  if (!cv.dataset.kz) { cv.dataset.kz = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e), { k, id } = U.m; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, y0: y, ip: k && !k.done && k.et >= ETAP && Math.abs(x - IP[0]) < 40 && y > 90 && y < 226 }; if (U.el.ip) sound("gicirti"); });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.ip && E.y - E.y0 > 48) { U.el = null; titre(40); U.m.ac("kz-ver", "ac:" + U.m.id); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; if (E.ip) return de(300, 140, _t("Aşağı doğru çek!")); const [x, y] = q(e); dokun(x, y); }); }
}
function dokun(x, y) {
  const { g, k, id, ac } = U.m, toz = id === "kopru" ? "#e8f4f8" : YER[id].yig;
  if (k && !k.done) for (let i = (k.kum || 0) - 1; i >= 0; i--) { const [X, Y, s] = kumAt(id, k, i); if (Math.hypot(x - X, (y - Y) * 1.2) < 44 * Math.max(0.8, s)) { U.kir.push({ x: X, y: Y, t: performance.now(), r: toz }); titre(12); sound(id === "kopru" ? "wood" : "pick"); if (++U.vur[i] >= 3) { U.vur.splice(i, 1); U.vur.push(0); kaziTemizle(g, id); sound("stone"); de(200, 130, k.kum ? _t("Biri gitti!") : _t("Yol açıldı!")); ac("kz-ver", "yaz:" + id); } return; } }
  U.kir.push({ x, y, t: performance.now(), r: y < UFUK + 6 ? "rgba(255,255,255,.7)" : toz }); if (y < UFUK) return sound("nefes"); sound(k && k.done ? "tap" : id === "kopru" ? "tap" : "pick");
  if (k && k.done) return de(200, 120, id === "kopru" ? _t("İki yaka artık komşu, hünkârım!") : _t("Su akıyor, hünkârım!")); if (k && k.is) return de(x, y - 20, [_t("Kolay gelsin de, padişahım!"), _t("Kazmalar durmuyor!"), _t("Ufku gördük, hünkârım!")][Math.floor(x) % 3]); if (k && k.et >= ETAP) return de(280, 140, _t("İpi çek, hünkârım!")); de(200, 150, _t("Emrini bekliyoruz, hünkârım."));
}
export function kaziSayfa(g) {
  KIS = g.m === 11 || g.m <= 1;
  const D = kaziDuzelt(g), id = secili(g), k = D[id], K = KAZI[id], e = kaziEngel(g, id), hz = k && !k.done && k.et >= ETAP, c = kaziBedel(g, id);
  const pul = q => { const m = D[q]; return `<em class="im-pul">${Array.from({ length: ETAP }, (_, i) => `<u class="${m && i < m.et ? "on" : m && m.is && i === m.et ? "is" : ""}"></u>`).join("")}</em>`; };
  const kart = SIRA.map(q => `<button type="button" class="im-k${q === id ? " on" : ""}${D[q] && D[q].done ? " bit" : ""}" data-rw="kz-ver" data-arg="sec:${q}"><img src="${ufak(g, q)}" alt=""><b>${esc(KAZI[q].n())}</b>${pul(q)}</button>`).join("");
  const dug = hz ? `<button type="button" class="al-d ana" data-rw="kz-ver" data-arg="ac:${id}">${simgeSvg("yildiz")}<b>${esc(id === "kopru" ? _t("Köprüyü aç") : _t("Suyu sal"))}</b></button>` : k && k.done ? "" : k && k.is ? `<div class="kz-is"><i style="--k:${Math.round(k.pr)}%"></i><small>${esc(_t`${k.et + 1}. etap sürüyor`)}</small></div>`
    : `<button type="button" class="al-d ana" data-rw="kz-ver" data-arg="kaz:${id}"${e ? " disabled" : ""}>${simgeSvg("cekic")}<b>${esc(!k ? _t("Kazıya başla") : _t`${k.et + 1}. etaba başla`)}</b><u>${sayi(c)}</u></button>`;
  return `<div class="im al kz"><div class="im-l"><canvas id="kz-cv" aria-label="${esc(K.n())}"></canvas></div><div class="im-r"><div class="im-ks">${kart}</div>
    <div class="al-k">${k && !k.done && k.kum ? "" : `<p class="cz-r">${esc(k && k.done ? _t("Bitti. Haritalar yeniden çiziliyor.") : hz ? (id === "kopru" ? _t("Son kemer kapandı. Köprüyü sen açacaksın.") : _t("Hendek denize vardı. Suyu sen salacaksın.")) : K.d())}</p>`}${k && !k.done && k.kum ? "" : `<p class="kz-od">${K.ic.map(([s, f]) => `<i>${simgeSvg(s)}${esc(f())}</i>`).join("")}</p>`}
    ${k && !k.done && k.kum ? `<p class="kz-kum">${esc(id === "kopru" ? _t("Ayaklara kütük takıldı. Dokun, kır.") : _t("Hendek göçtü. Dokun, temizle."))}</p>` : ""}<div class="al-ds">${dug}</div>${e && !hz && !(k && (k.is || k.done)) ? `<small class="kz-e">${esc(e)}</small>` : ""}</div></div></div>`;
}
export const kaziTut = () => !!(U.el && U.el.ip);
export const kaziBirak = () => { U.el = null; U.soz = null; U.sec = null; U.vur = [0, 0, 0]; };
export const kaziSec = id => { if (!KAZI[id] || U.sec === id) return; U.sec = id; U.soz = null; U.vur = [0, 0, 0]; };
export function kaziOldu(id) { U.at.ac = [id, performance.now()]; U.soz = null; }
window.__kz = { U, kumAt, KAZI };
