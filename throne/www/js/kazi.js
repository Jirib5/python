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
import { bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { callout } from "./callout.js";
import { azHareket, k01 } from "./canli.js";
import { oval, rs } from "./mimari.js";
import { katman } from "./katman.js";
import { seasonOf } from "./mevsim.js";
import { kanalDur, kanalOn, kanalCanli, kumYeri, kumCiz, ipYeri } from "./kaziart.js";
import { kopruDur, kopruOn, kopruCanli } from "./kopruart.js";

const TAU = Math.PI * 2, ETAP = 5;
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

// ============================================================ resim: kaziart.js (kanallar) ve kopruart.js (Haliç köprüsü), 1200 × 900
// Duran resimler bir kez çizilir; kazıcılar, vinç, tekneler, su aralarında akar.
const U = { sec: null, m: null, el: null, soz: null, at: {}, vur: [0, 0, 0], kir: [], ufak: {}, bek: null };
const EN = 400, BOYU = 300, UFUK = 112, KAT = { arka: {}, on: {}, on2: {}, arka2: {}, on3: {} };
const mevsim = (g, id) => id === "suveys" ? "yaz" : seasonOf(g.m).id;
const durum = (k, bit = !!(k && k.done)) => ({ q: !k ? 0 : bit ? 1 : (k.et + (k.pr || 0) / 100) / ETAP, k: k || null, is: !!(k && k.is && !bit), son: !!(k && !bit && k.et >= ETAP), bit });
const anahtar = (id, D, s) => `${id}|${s}|${D.bit ? "bit" : !D.k ? "yok" : D.k.et + "." + Math.round((D.k.pr || 0) / 2) + (D.is ? "i" : "d")}`;
// c: birimleri 1200 × 900 olan tuval; dur(kat, ad, çiz): duran katmanı basar
function sahne(c, id, D, s, t, a, d, dur) {
  if (id === "kopru") { dur("arka", anahtar(id, D, s), f => kopruDur(f, D, s)); kopruCanli(c, t, D, s, D.bit ? a : null, n => dur(n ? "on2" : "on", anahtar(id, D, s) + n, f => kopruOn(f, D, s, n)), d); }
  else {
    const ac = a != null && a < 5, D0 = ac ? durum({ ...D.k, et: ETAP, pr: 0, is: 0 }, false) : D, g = ac ? k01((a - 3.4) / 1.3) : 0;
    dur("arka", anahtar(id, D0, s), f => kanalDur(f, id, D0, s)); kanalCanli(c, t, id, D0, s, a, () => dur("on", anahtar(id, D0, s), f => kanalOn(f, id, D0, s)), d);
    if (g > 0) { c.save(); c.globalAlpha = g; dur("arka2", anahtar(id, D, s), f => kanalDur(f, id, D, s)); if (g > 0.98) kanalCanli(c, t, id, D, s, a, () => {}); dur("on3", anahtar(id, D, s), f => kanalOn(f, id, D, s)); c.restore(); }
  }
}
// sağdaki küçük resimler: ağır çizim, sayfa açılınca arkadan sırayla hazırlanır
const ufakNo = (g, id) => { const k = depo(g)[id]; return `${mevsim(g, id)}|${id}|${k ? `${k.et}.${Math.round((k.pr || 0) / 25)}.${k.done || 0}` : ""}`; };
const ufak = (g, id) => (U.ufak[id] || ["", BOS])[1];
const BOS = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="208" height="132"><rect width="208" height="132" fill="#2a1a14"/></svg>');
function ufakCiz(g) {
  if (U.bek) return; const id = SIRA.find(q => !U.ufak[q] || U.ufak[q][0] !== ufakNo(g, q)); if (!id) return;
  U.bek = setTimeout(() => { U.bek = null; const no = ufakNo(g, id), D = durum(depo(g)[id]), s = mevsim(g, id), cv = document.createElement("canvas"); cv.width = 312; cv.height = 198; const c = cv.getContext("2d"); c.scale(0.3, 0.3); c.translate(id === "kopru" ? -30 : -80, id === "kopru" ? -190 : -236); c.scale(0.96, 0.96);
    sahne(c, id, D, s, 1.2, null, 0, (_, __, ciz) => ciz(c)); U.ufak[id] = [no, cv.toDataURL("image/jpeg", 0.88)]; const im = document.querySelector(`.kz .im-k[data-arg="sec:${id}"] img`); if (im) im.src = U.ufak[id][1]; if (document.querySelector(".kz")) ufakCiz(g); }, 60);
}
const secili = g => { const D = kaziDuzelt(g); if (!U.sec) U.sec = suren(D) || SIRA.find(id => !(D[id] && D[id].done)) || "suveys"; return U.sec; };
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
export function kaziCiz(cv, c, w, h, t, g, ac) {
  const id = secili(g), k = depo(g)[id], now = performance.now(), az = azHareket(), o = Math.max(w / EN, h / BOYU), ox = (w - EN * o) / 2, oy = h - BOYU * o, a = U.at.ac && U.at.ac[0] === id && k && k.done && !az ? (now - U.at.ac[1]) / 1000 : null; if (az) t = 1.3; U.m = { s: o, ox, oy, g, ac, id, k };
  const D = durum(k), s = mevsim(g, id), kur = f => { f.save(); f.translate(ox, oy); f.scale(o / 3, o / 3); }, cek = U.el && U.el.ip ? clamp(U.el.y - U.el.y0, 0, 60) : az || !D.son ? 0 : Math.max(0, Math.sin(t * 2)) * 6;
  const T0 = c.getTransform(); kur(c); sahne(c, id, D, s, t, a, cek, (kat, no, ciz) => { c.save(); c.setTransform(T0); katman(KAT[kat], c, w, h, no, f => { kur(f); ciz(f); f.restore(); }); c.restore(); });
  if (k && !D.bit) kumCiz(c, id, k, t, U.vur); c.scale(3, 3);
  U.kir = U.kir.filter(p => now - p.t < 700); for (const p of U.kir) { const q = (now - p.t) / 700; for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + p.t; oval(c, p.r, p.x + Math.cos(b) * q * 40, p.y + Math.sin(b) * q * 20 - q * 26 + q * q * 40, 3.4 * (1 - q)); } }
  if (a != null && a > 1.2 && a < 7) for (let i = 0; i < 42; i++) { const q = (a - 1.2 + rs(i) * 1.6) % 2.6 / 2.6, b = rs(i * 3) * TAU, X = 70 + (i % 4) * 86, Y = 52 + (i % 3) * 18, r = (1 - (1 - q) ** 2) * 44; c.globalAlpha = (1 - q) * Math.min(1, (7 - a) * 1.4); oval(c, ["#ffe9a8", "#ffcf5a", "#fff6dc", "#f0a83c"][i % 4], X + Math.cos(b) * r, Y + Math.sin(b) * r * 0.8 + q * q * 34, 1.7 * (1 - q) + 0.5); } c.globalAlpha = 1;
  const Z = U.soz; if (Z) { const v = now - Z.t; if (v > Z.n) U.soz = null; else bubble(c, clamp(Z.x, 96, 304), Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, v / 160, (Z.n - v) / 300), 13); } c.restore(); if (s === "kis") yagis(c, w, h, t, "kar"); ufakCiz(g);
  if (!cv.dataset.kz) { cv.dataset.kz = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e), { k, id } = U.m, I = ipYeri(id); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, y0: y, ip: k && !k.done && k.et >= ETAP && Math.abs(x - I[0]) < 44 && y > I[1] - 100 && y < I[1] + 44 }; if (U.el.ip) sound("gicirti"); });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.ip && E.y - E.y0 > 48) { U.el = null; titre(40); U.m.ac("kz-ver", "ac:" + U.m.id); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; if (E.ip) return de(290, 150, _t("Aşağı doğru çek!")); const [x, y] = q(e); dokun(x, y); }); }
}
const TOZ = { suveys: "#e6bd74", donvol: "#8a6a40", sakarya: "#96703e", kopru: "#e8f4f8" };
function dokun(x, y) {
  const { g, k, id, ac } = U.m, toz = TOZ[id];
  if (k && !k.done) for (let i = (k.kum || 0) - 1; i >= 0; i--) { const [X, Y, s] = kumYeri(id, k, i); if (Math.hypot(x - X, (y - Y) * 1.2) < 44 * Math.max(0.8, s)) { U.kir.push({ x: X, y: Y, t: performance.now(), r: toz }); titre(12); sound(id === "kopru" ? "wood" : "pick"); if (++U.vur[i] >= 3) { U.vur.splice(i, 1); U.vur.push(0); kaziTemizle(g, id); sound("stone"); de(200, 130, k.kum ? _t("Biri gitti!") : _t("Yol açıldı!")); ac("kz-ver", "yaz:" + id); } return; } }
  U.kir.push({ x, y, t: performance.now(), r: y < UFUK + 6 ? "rgba(255,255,255,.7)" : toz }); if (y < UFUK) return sound("nefes"); sound(k && k.done ? "tap" : id === "kopru" ? "tap" : "pick");
  if (k && k.done) return de(200, 120, id === "kopru" ? _t("İki yaka artık komşu, hünkârım!") : _t("Su akıyor, hünkârım!")); if (k && k.is) return de(x, y - 20, [_t("Kolay gelsin de, padişahım!"), _t("Kazmalar durmuyor!"), _t("Ufku gördük, hünkârım!")][Math.floor(x) % 3]); if (k && k.et >= ETAP) return de(280, 140, _t("İpi çek, hünkârım!")); de(200, 150, _t("Emrini bekliyoruz, hünkârım."));
}
export function kaziSayfa(g) {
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
window.__kz = { U, kumAt: kumYeri, KAZI };
