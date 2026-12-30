// Adına külliye (2.18): padişahın kendi eseri, kendi çizimiyle. Şehri seçersin, temel atılır, bina ay ay yükselir.
// Vinçteki taşı çizgiye gelince bırakmak ustaları hızlandırır (ayda üç taş). Cami bitince süsler açılır: 2, 4, 6 minare, çini rengi, beş ek yapı.
// Kayıt G.court.kul = { p, parts, prog, start, done, min: 2|4|6, cini: 0..3, ek: { id: ay }, tasAy, tas, car }; bitip yenisine geçilenler G.court.kulEs dizisindedir.
import { yagis } from "./sahnehava.js";
import { _t } from "./i18n.js";
import { esc, clamp, sayi } from "./util.js";
import { sozSure } from "./sozsure.js";
import { monthIdx, logEv } from "./realm.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { PROV } from "./world.js";
import { KULLIYE, KUL_CITY, ocakAct } from "./ocak.js";
import { bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, yumusak } from "./canli.js";
import { katman } from "./katman.js";
import { seasonOf } from "./mevsim.js";
import { kulDur, kulOn, kulCanli, vincCanli, yukselen, yukselenToz, YERI, INIS, SURE } from "./kulart.js";

const W = 400, H = 300;
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const EK = {
  sebil: { n: () => _t("Sebil"), s: "sifa", c: 20, e: () => _t("Halk sevinir"), son: g => adl(g, "reaya", 6) },
  lale: { n: () => _t("Lale bahçesi"), s: "lale", c: 25, e: () => _t("Şehir sakinleşir"), son: g => fx.unrest(g, -0.04) },
  kutup: { n: () => _t("Kütüphane"), s: "kitap", c: 35, e: () => _t("Ulema sevinir"), son: g => { adl(g, "ulema", 7); fx.pres(g, 3); } },
  turbe: { n: () => _t("Türbe"), s: "yildiz", c: 45, e: () => _t("Şan artar"), son: g => fx.pres(g, 9) },
  arasta: { n: () => _t("Arasta"), s: "kese", c: 60, e: () => _t("Her ay gelir"), son: g => adl(g, "esnaf", 6), mo: g => fx.gold(g, 0.5) },
};
const MIN = { 2: 0, 4: 50, 6: 120 }, CINI = [["#2f6fb0", () => _t("Mavi")], ["#2aa39a", () => _t("Turkuaz")], ["#b8383a", () => _t("Mercan")], ["#4a8a4a", () => _t("Yeşil")]];
const kul = g => g.court && g.court.kul, eski = g => (g.court && g.court.kulEs) || [], bos = g => KUL_CITY.filter(p => g.owner[p] === "osm" && PROV[p] && !eski(g).some(k => k.p === p) && !(kul(g) && kul(g).p === p));
export const kulCarpan = n => 1 + 0.6 * n;
const bakK = g => (U.bak && eski(g).find(k => k.p === U.bak)) || kul(g);   // sayfada görünen külliye: süren ya da eskilerden biri
const bedel = (g, v) => scaledCost(g, v * ((bakK(g) || {}).car || 1)), toplam = (g, n) => KULLIYE.reduce((s, x) => s + scaledCost(g, x.cost * kulCarpan(n)), 0);
const siradaki = K => KULLIYE.find(x => !K.parts[x.id]);
export function kulFirsat(g) {
  const K = kul(g), k = g.c.osm; if (!K) return k.gold > toplam(g, 0) * 0.9 ? _t("Adına bir külliye yaptır") : null;
  if (!K.done) return null; const b = Object.keys(EK).find(e => !(K.ek || {})[e] && bedel(g, EK[e].c) < k.gold * 0.3); if (b) return _t`Külliyene ek yapı: ${EK[b].n()}`; return bos(g).length && k.gold > toplam(g, eski(g).length + 1) ? _t("Yeni bir külliyenin temelini at") : null;
}
export function kulMonth(g) {
  if (!g.court || g.player !== "osm" || g.court.collapsed) return;
  for (const K of [kul(g), ...eski(g)]) if (K) for (const e in K.ek || {}) if (EK[e] && EK[e].mo) EK[e].mo(g);
  for (const K of eski(g)) if (K.done) { adl(g, "reaya", 0.08); adl(g, "ulema", 0.08); }
}

// ============================================================ resim: çizimi kulart.js'te (1200 × 900); burada 400 × 300 birimle konuşulur
const U = { sec: null, m: null, soz: null, taslar: [], at: {}, tab: "ins", D: null };
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const ARKA = [{}, {}], ON = [{}, {}], YENI = 1100;   // duran resimler; ikincisi, yeni parça yükselirken eski hâli elde tutmak için
const yuva = (L, no) => { const q = L.find(x => x.no === no) || ((L[0].son || 0) <= (L[1].son || 0) ? L[0] : L[1]); q.no = no; q.son = performance.now(); return q; };
function durum(K) {
  if (!K) return { K, bos: true, u: {}, ek: {}, min: 2, cini: CINI[0][0] }; const sir = K.done ? null : siradaki(K), u = {}, ek = {};
  for (const x of KULLIYE) u[x.id] = K.parts[x.id] != null ? 1 : sir === x ? clamp((K.prog || 0) / x.mo, 0.05, 0.97) : 0; for (const e in K.ek || {}) ek[e] = 1; return { K, u, ek, min: K.min || 2, cini: CINI[K.cini || 0][0], bit: !!K.done };
}
const adi = (D, p, s) => [p, s, D.bos ? "bos" : D.bit ? "bit" : "is", KULLIYE.map(x => Math.round((D.u[x.id] || 0) * 40)).join("-"), Object.keys(EK).filter(e => D.ek[e]).join("-"), D.min, D.cini].join("|");
const vinc = t => { const s = Math.sin(t * 1.9); return { a: s * 0.62, x: 200 + Math.sin(s * 0.62) * 86, y: 12 + Math.cos(s * 0.62) * 86 }; };   // makaradan sallanan ip
const tasVar = (g, K) => !!(K && !K.done && (K.tasAy !== monthIdx(g) || (K.tas || 0) < 3));
export function kulCiz(cv, c, w, h, t, g, ac) {
  const K = U.yeni ? null : bakK(g), now = performance.now(), az = azHareket(), p = K ? K.p : U.sec || bos(g)[0] || "istanbul", s = seasonOf(g.m).id, o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o; if (az) t = 1.3; U.m = { s: o, ox, oy, g, ac, K, ust: -oy / o };
  U.taslar = U.taslar.filter(q => now - q.t < SURE); if (!U.taslar.length || !U.D || U.D.K !== K) U.D = durum(K);   // taş inerken resim yeniden boyanmaz
  const y = !az && U.at.yeni && now - U.at.yeni[1] < YENI ? U.at.yeni : null, D = U.D, D0 = y ? { ...D, min: y[0] === "min" ? D.min - 2 : D.min, ek: { ...D.ek, [y[0]]: 0 } } : D, q = y ? yumusak((now - y[1]) / YENI) : 1, L = y ? YERI[y[0] === "min" ? "min" + D.min : y[0]] : null;
  const kur = f => { f.save(); f.translate(ox, oy); f.scale(o / 3, o / 3); }, bas = (Y, X, ciz) => { const no = adi(X, p, s); katman(yuva(Y, no), c, w, h, no, f => { kur(f); ciz(f, X); f.restore(); }); };
  const kat = (Y, ciz) => { bas(Y, D0, ciz); if (y) { c.save(); c.translate(ox, oy); c.scale(o / 3, o / 3); yukselen(c, L, q, () => { c.scale(3 / o, 3 / o); c.translate(-ox, -oy); bas(Y, D, ciz); }); c.restore(); } };
  kat(ARKA, (f, X) => kulDur(f, X, p, s)); kur(c); kulCanli(c, t, D, p, s, () => { c.restore(); kat(ON, (f, X) => kulOn(f, X, s)); kur(c); }); if (y) yukselenToz(c, L, q);
  if (K && !D.bit) { const v = vinc(az ? 0.2 : now / 1000); U.vinc = v; vincCanli(c, now, { a: v.a, x: v.x * 3, y: v.y * 3 }, U.taslar, tasVar(g, K)); } c.restore();
  c.save(); c.translate(ox, oy); c.scale(o, o); if (s === "kis") yagis(c, W, H, t, "kar"); const Z = U.soz; if (Z) { const v = now - Z.t; if (v > Z.n) U.soz = null; else bubble(c, clamp(Z.x, 90, 310), Math.max(U.m.ust + 42, Z.y), Z.s, Math.min(1, v / 160, (Z.n - v) / 300), 13); } c.restore();
  if (!cv.dataset.kul) { cv.dataset.kul = 1; cv.addEventListener("pointerdown", e => { const r = cv.getBoundingClientRect(), m = U.m; dokun((e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s); }); }
}
export function kulTas() {   // taşı bırak → çizgideyse iş hızlanır
  const { g, K, ac } = U.m || {}, an = performance.now(); if (!K || !tasVar(g, K) || U.taslar.some(q => an - q.t < INIS + 400)) return false; const v = U.vinc || vinc(an / 1000), f = Math.abs(v.x - 200), iyi = f < 10, now = monthIdx(g), sir = siradaki(K);
  if (K.tasAy !== now) { K.tasAy = now; K.tas = 0; } K.tas++; U.taslar.push({ x: v.x * 3, y: v.y * 3, t: an, iyi }); titre(iyi ? 30 : 10); sound("tap"); setTimeout(() => { sound(iyi ? "gorev" : "stone"); de(200, 232, f < 4 ? _t("Tam yerine oturdu!") : iyi ? _t("Güzel, oturdu.") : _t("Kaydı! Yeniden yontacağız.")); }, INIS);
  if (iyi && sir) K.prog = Math.min(sir.mo - 0.05, (K.prog || 0) + (f < 4 ? 0.5 : 0.3)); setTimeout(() => ac("kul-ver", "yaz"), SURE + 60); return true;
}
function dokun(x, y) {   // dokunulan yer (400 × 300)
  const { g, K } = U.m; if (K && tasVar(g, K) && (y < U.m.ust + 118 || (y > 264 && Math.abs(x - 200) < 92))) return kulTas(); sound(y < 190 ? "nefes" : "tap");
  if (!K) return de(207, 246, _t("Temel nereye, hünkârım?")); if (!K.done && !K.parts.cami) return de(294, 262, [_t("Mermer Marmara'dan geliyor."), _t("Kubbe için kurşun döküyoruz."), _t("Her taş besmeleyle konur.")][Math.floor(x) % 3]);
  const E = K.ek || {}; if (E.arasta != null && y > 200 && y < 266 && (x < 62 || x > 340)) return de(x, 204, _t("Buyurun, taze hurma!")); if (E.sebil != null && Math.abs(x - 122) < 26 && y > 172 && y < 236) { sound("pour"); return de(122, 172, _t("Su gibi aziz ol!")); }
  if (Math.abs(x - 200) < 74 && y < 160) return de(200, 60, K.min === 6 ? _t("Altı minare! Bütün dünya bunu konuşuyor.") : _t("Kubbesi gökle yarışıyor.")); if (K.parts.medrese != null && x < 112 && y > 150 && y < 236) return de(70, 168, _t("Medresede ders var, sessiz olun.")); if (K.parts.imaret != null && x > 288 && y > 150 && y < 236) return de(330, 168, _t("İmarette bugün pilav günü!")); de(x, y - 24, _t("Allah yaptırandan razı olsun."));
}

// ============================================================ sayfa
const dg = (d, s, b, u, off, ana) => `<button type="button" class="al-d${ana ? " ana" : ""}" data-rw="kul-ver" data-arg="${d}"${off ? " disabled" : ""}>${simgeSvg(s)}<b>${esc(b)}</b>${u ? `<u>${u}</u>` : ""}</button>`;
export function kulSayfa(g) {
  const K = bakK(g), al = g.c.osm.gold, hep = [kul(g), ...eski(g)].filter(Boolean); let h = "";
  if (!K || U.yeni) {
    const B = bos(g), n = hep.length, s = B.includes(U.sec) ? U.sec : (U.sec = B[0] || null);
    h = `<p class="cz-r">${esc(B.length ? _t("Şehri seç, temeli at. Cami, medrese, imaret, darüşşifa ve hamam sırayla yükselir.") : _t("Boş şehir kalmadı."))}</p><div class="kul-se">${B.map(p => `<button type="button" class="${p === s ? "on" : ""}" data-rw="kul-ver" data-arg="sec:${p}">${esc(PROV[p].name)}</button>`).join("")}</div>`
      + (s ? `<small class="kz-e">${esc(_t`Toplam ${sayi(toplam(g, n))} altın. Her bölümün parası bitince ödenir.`)}</small><div class="al-ds">${dg("temel:" + s, "cekic", _t("Temeli at"), "", 0, 1)}${K ? dg("vaz", "geri", _t("Vazgeç")) : ""}</div>` : K ? `<div class="al-ds">${dg("vaz", "geri", _t("Vazgeç"))}</div>` : "");
  } else {
    const sir = K.done ? null : siradaki(K), sus = K.parts.cami != null, tab = sus && (U.tab === "sus" || K.done) ? "sus" : "ins", kal = K.tasAy === monthIdx(g) ? 3 - (K.tas || 0) : 3;
    h = hep.length > 1 ? `<div class="kul-tb">${hep.map(k => `<button type="button" class="${k === K ? "on" : ""}" data-rw="kul-ver" data-arg="bak:${k.p}">${esc(PROV[k.p] ? PROV[k.p].name : k.p)}</button>`).join("")}</div>` : `<h3 class="kul-b${sus && !K.done ? " ks" : ""}">${esc(PROV[K.p] ? PROV[K.p].name : K.p)}${K.done ? `<em>${esc(_t("Tamamlandı"))}</em>` : ""}</h3>`;
    if (sus && !K.done) h += `<div class="kul-tb"><button type="button" data-rw="kul-ver" data-arg="tab:ins" class="${tab === "ins" ? "on" : ""}">${esc(_t("İnşaat"))}</button><button type="button" data-rw="kul-ver" data-arg="tab:sus" class="${tab === "sus" ? "on" : ""}">${esc(_t("Süsler"))}</button></div>`;
    if (tab === "ins") h += `<div class="kul-ps">${KULLIYE.map(x => `<span class="${K.parts[x.id] != null ? "ok" : x === sir ? "is" : ""}" style="--k:${x === sir ? Math.round((K.prog || 0) / x.mo * 100) : 0}%">${esc(x.t)}</span>`).join("")}</div>`
      + (K.wait && sir && K.prog >= sir.mo ? `<p class="kz-kum">${esc(_t`${sir.t} bitti sayılır. Hazinede ${sayi(bedel(g, sir.cost))} altın bekleniyor.`)}</p>` : `<small class="kz-e">${esc(_t("Taş iki çizginin arasındayken bırak: ustalar hızlanır."))}</small>`) + `<div class="al-ds">${dg("tas", "cekic", _t("Taşı bırak") + " · " + kal, "", kal <= 0, 1)}</div>`;
    else {
      const m = K.min || 2, y = m < 6 ? m + 2 : 0, mb = y ? bedel(g, MIN[y]) : 0;
      h += `<div class="kul-ci" role="group" aria-label="${esc(_t("Çini rengi"))}"><b>${esc(_t("Çini"))}</b>${CINI.map(([r, a], i) => `<button type="button" class="${(K.cini || 0) === i ? "on" : ""}" style="--r:${r}" data-rw="kul-ver" data-arg="cini:${i}" aria-label="${esc(a())}"></button>`).join("")}</div><div class="kul-ek">`
        + `<button type="button" data-rw="kul-ver" data-arg="min" class="${y ? "" : "ok"}"${y && al >= mb ? "" : " disabled"}>${simgeSvg("cami")}<b>${esc(_t`${m} minare`)}</b><small>${y ? esc(_t`${y} olsun · ${sayi(mb)}`) : "✓"}</small></button>`
        + Object.entries(EK).map(([id, e]) => { const v = (K.ek || {})[id] != null, b = bedel(g, e.c); return `<button type="button" data-rw="kul-ver" data-arg="ek:${id}" class="${v ? "ok" : ""}"${v || al < b ? " disabled" : ""}>${simgeSvg(e.s)}<b>${esc(e.n())}</b><small>${v ? "✓" : esc(e.e()) + "<br>" + sayi(b)}</small></button>`; }).join("") + `</div>`;
      if (K === kul(g) && K.done && bos(g).length) h += `<div class="al-ds">${dg("yeni", "geri", _t("Başka şehirde yeni külliye"))}</div>`;
    }
  }
  return `<div class="im al kz kul"><div class="im-l"><canvas id="kul-cv" aria-label="${esc(_t("Külliye"))}"></canvas></div><div class="im-r"><div class="al-k">${h}</div></div></div>`;
}
// → { yaz: 1 kaydet ve yenile, ses, soz }
export function kulVer(g, arg) {
  const [k, v] = String(arg || "").split(":"), K = bakK(g), al = g.c.osm;
  if (k === "sec") { U.sec = v; return { ses: "page" }; } if (k === "bak") { U.bak = eski(g).some(x => x.p === v) ? v : null; U.soz = null; return { ses: "page" }; } if (k === "tab") { U.tab = v; return { ses: "page" }; } if (k === "yeni") { U.yeni = 1; U.sec = null; return { ses: "page" }; } if (k === "vaz") { U.yeni = 0; return { ses: "page" }; } if (k === "tas") { kulTas(); return { bekle: 1 }; } if (k === "yaz") return { yaz: 1 };
  if (k === "temel") { if (!bos(g).includes(v)) return { soz: _t("Burası senin toprağın değil."), ses: "olmaz" }; { const Z = kul(g); if (Z && Z.done) { (g.court.kulEs = g.court.kulEs || []).push(Z); g.court.kul = null; } } const r = ocakAct(g, "kulliye", v); if (r.err) return { soz: r.err, ses: "olmaz" }; g.court.kul.car = kulCarpan(eski(g).length); U.yeni = 0; U.tab = "ins"; U.bak = null; de(200, 190, _t("Temel atıldı!")); return { yaz: 1, ses: "stone" }; }
  if (!K || K.parts.cami == null) return {}; if (k === "cini") { K.cini = clamp(+v || 0, 0, 3); return { yaz: 1, ses: "tik" }; }
  if (k === "min") { const y = (K.min || 2) + 2; if (y > 6) return {}; const b = bedel(g, MIN[y]); if (al.gold < b) return { soz: _t("Hazine yetmiyor."), ses: "olmaz" }; al.gold -= b; K.min = y; U.at.yeni = ["min", performance.now()]; fx.pres(g, y === 6 ? 14 : 6); logEv(g, _t`${y} minare`, y === 6 ? _t("Mekke'den itiraz geldi: altı minare yalnız Harem-i Şerif'te vardı. Oraya yedinci minareyi sen yaptırdın.") : _t`${PROV[K.p].name} camisine iki minare daha eklendi.`, "buyuk", ["osm"]); return { yaz: 1, ses: "gorev", soz: y === 6 ? _t("Mekke itiraz etti; oraya yedinci minareyi sen yaptırdın.") : "" }; }
  if (k === "ek" && EK[v] && (K.ek || {})[v] == null) { const b = bedel(g, EK[v].c); if (al.gold < b) return { soz: _t("Hazine yetmiyor."), ses: "olmaz" }; al.gold -= b; (K.ek = K.ek || {})[v] = monthIdx(g); EK[v].son(g); U.at.yeni = [v, performance.now()]; logEv(g, _t`Külliye: ${EK[v].n()}`, _t`${PROV[K.p].name} külliyene ek yapı: ${EK[v].n()}.`, "olay", ["osm"]); return { yaz: 1, ses: "gorev" }; }
  return {};
}
export const kulBirak = () => { U.soz = null; U.yeni = 0; U.bak = null; U.taslar = []; };
window.__kul = { U, vinc, EK };
