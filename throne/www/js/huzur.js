// Sade saltanat (1.29): tek ekran, tek akış. Biri huzura gelir, bir cümle söyler, iki resimden birine dokunursun.
// Zaman şehzadedeki gibi kendi akar: biri konuşurken durur, sonra sürer; hız düğmesi aynıdır.
// İlk ömür bitince zaman geri sarılır, bir dönüm noktasında ötekini seçmiş olursun (hayatkart.js).
// Dört gösterge (hazine, halk, ordu, şan). Arada sefer (dokunarak oynanan savaş) ve İstanbul'a eser gelir. Aralık 1622'de biter.
import { _t } from "./i18n.js";
import { G, saveRealm, GEO, ownedBy } from "./realm.js";
import { COUNTRIES, PROV } from "./world.js";
import { PASHA_LOOK } from "./court.js";
import { drawTalker } from "./talker.js";
import { drawWorld, cam, soldier, banner } from "./worldmap.js";
import { sound, sfx } from "./audio.js";
import { KISI, KARTLAR, KRIZ, DUSUS, YAPILAR } from "./huzurkart.js";
import { HAYATLAR, HAYAT_ID } from "./hayatkart.js";
import { donusCiz, DONUS, yurtSahne, nisan, sema, gunGecer } from "./hayatart.js";
import { ISLER, IS_ID, isKur, isIle, isBas, isSur, isCiz, isOran } from "./huzuris.js";
import { yolCiz, yolSoz, yolPerde, yolda } from "./huzuryol.js";
import { princeLook } from "./yillar.js";
import { speedMult, nextSpeed } from "./premium.js";
import { MONTHS } from "./config.js";
import { odaSahne, simge, sehirSahne, kusatma, denizSavasi, meydan, dusmanX, kapiYeri, k01, rs, salonHal, guvercin } from "./huzurart.js";

const OLC = ["p", "h", "o", "s"], TAU = Math.PI * 2, BAS = 1575, SON = 1622;
const AD = { p: _t("Hazine"), h: _t("Halk"), o: _t("Ordu"), s: _t("Şan") };
const IK = {
  p: `<path d="M3 11h18v9H3zM3 10a9 6 0 0 1 18 0z"/><path class="d" d="M10 9.5h4v5h-4z"/>`,
  h: `<path d="M12 21C5 15.5 2.5 12 2.5 8.5A4.8 4.8 0 0 1 12 6.500 4.800 4.800 0 0 1 21.500 8.500C21.500 12 19 15.500 12 21z"/>`,
  o: `<path d="M12 2l3 3v9h3v3h-4.500v5h-3v-5H6v-3h3V5z"/>`,
  s: `<path d="M12 2l2.900 6.300 6.900.8-5.100 4.700 1.400 6.800L12 17.200 5.900 20.600l1.400-6.800L2.200 9.100l6.900-.8z"/>`,
};
const RENK = { p: "#f0b93a", h: "#ee5a68", o: "#6fb4ea", s: "#ffe08a" };
const svg = (k, c = "") => `<svg viewBox="0 0 24 24" class="hz-i ${c}" style="--r:${RENK[k]}" aria-hidden="true">${IK[k]}</svg>`;
const esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
const azh = () => window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches;
const V = { on: false, kok: null, faz: "", t0: 0, par: [], is: [], saat: 0, kart: null, sec: -1, surukle: 0, kapat: null };
const $q = s => V.kok.querySelector(s);
const simdi = () => (performance.now() - V.t0) / 1000;
const H = () => G.hz;
const HY = () => H().hayat && HAYATLAR[H().hayat.id];
const yil = (n = H().n) => HY() ? HY().bas + H().hayat.i * HY().adim : Math.min(SON, BAS + (n >> 1)), kisMi = (n = H().n) => HY() ? 0 : n > 95 ? 1 : n & 1;
// takvim: her adım 10 Mayıs ya da 10 Kasım'dır; aradaki günler akarak geçer
const gunu = n => n > 95 ? Date.UTC(SON, 11, 31) : Date.UTC(BAS + (n >> 1), n & 1 ? 10 : 4, 10);
// menü açıkken ya da ekran görünmezken zaman ve sahne bekler
const durdu = () => !V.on || document.hidden || !!V.kok.querySelector(".hz-mn") || !document.getElementById("modal").hidden;
const sonra = (sn, f) => { V.is.push({ at: V.saat + sn, f }); }, isSil = () => { V.is = []; };

export const huzurOn = () => V.on;
export function huzurKur(g, esir) {
  const t = g.court || {}, y = t.yol || "sadakat", d = { p: 52, h: 52, o: 52, s: 48 };
  if (y === "sadakat") d.h += 6; else if (y === "yeniceri") { d.o += 8; d.h -= 4; } else if (y === "sokollu") d.s += 6; else { d.s += 8; d.h -= 6; }
  g.hz = { v: 1, n: 0, ...d, esir: esir ?? !!(t.murad && t.murad.st === "esir"), b: {}, by: {}, bit: {}, kriz: {}, yapi: [], fetih: [], zafer: 0, sefer: 0, eser: 0 };
}
// eski, ayrıntılı saltanattan geçiş: yıl ve genel durum korunur
export function huzurCevir(g) {
  const o = g.c.osm, sik = v => Math.max(35, Math.min(80, Math.round(v))), c = g.court || {};
  huzurKur(g); Object.assign(g.hz, { n: Math.max(0, Math.min(95, (g.y - BAS) * 2 + (g.m >= 9 ? 1 : 0))), p: sik(40 + o.gold / 60), h: sik(c.nizam || 55), o: sik(c.disiplin || 55), s: sik(45 + o.pres / 2) });
  if (g.y > BAS) KARTLAR.forEach(k => { if (k.y && k.y < g.y) g.hz.bit[k.id] = 1; }); g.hz.b.tahta = 1;
}

// ============================================================ iskelet
export function huzurAc(kapat) {
  V.kapat = kapat; if (V.kok) V.kok.remove();
  const k = V.kok = document.createElement("div"); k.id = "hz"; k.innerHTML = `<canvas></canvas><div class="hz-ust"><div class="hz-yil"><b></b><i></i></div><div class="hz-ol">${OLC.map(o => `<div class="hz-o" data-o="${o}" role="meter" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(AD[o])}"><span>${svg(o, "bos")}<em>${svg(o)}</em></span><small>${esc(AD[o])}</small></div>`).join("")}<b class="hz-had"></b></div><div class="hz-sag"><button type="button" class="hz-hiz" aria-label="${esc(_t("Hız: dokunarak değiştir"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l8 7-8 7zM13 5l8 7-8 7z"/></svg><span></span></button><button type="button" class="hz-menu" aria-label="${esc(_t("Menü"))}">☰</button></div></div>
    <div class="hz-omur" aria-hidden="true"><i></i></div><div class="hz-soz" aria-live="polite" hidden></div><div class="hz-sec"></div><div class="hz-orta"></div>`;
  document.getElementById("realm").appendChild(k);
  V.on = true; V.t0 = performance.now(); V.par = []; V.is = []; V.saat = 0; V.ak = null; V.son = null; V.don = null; V.kriz = null; V.hal = null; V.gor = {}; OLC.forEach(o => { V.gor[o] = H()[o]; });
  const hz = $q(".hz-hiz"), hy = () => { hz.querySelector("span").textContent = speedMult() + "×"; hz.classList.toggle("on", speedMult() > 1); }; hy(); hz.onclick = e => { e.stopPropagation(); nextSpeed(); hy(); sound("click"); };
  $q(".hz-menu").onclick = e => { e.stopPropagation(); menuAc(); };
  k.addEventListener("click", dokun); k.addEventListener("pointerdown", e => { if (V.faz === "is" && !durdu() && !e.target.closest("button")) { V.isb = 1; isBas(V.D, ...isNokta(e)); } if (V.faz === "soz" && !e.target.closest(".hz-menu,.hz-orta")) V.bas = e.clientX; });
  k.addEventListener("pointermove", e => { if (V.faz === "is" && V.isb && !durdu()) for (const z of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) isSur(V.D, ...isNokta(z)); if (V.bas == null) return; V.surukle = e.clientX - V.bas; $q(".hz-sec").dataset.y = V.surukle < -46 ? "0" : V.surukle > 46 ? "1" : ""; const y = $q(".hz-sec").dataset.y; if (V.isY !== y) { V.isY = y; isaret(V.kart && V.kart.a && y ? (y === "0" ? V.kart.a : V.kart.b) : null); } });
  const birak = () => { V.isb = 0; if (V.bas == null) return; isaret(null); V.isY = ""; const s = V.surukle; V.bas = null; V.surukle = 0; $q(".hz-sec").dataset.y = ""; if (Math.abs(s) > 80) { V.yut = performance.now(); sec(s < 0 ? 0 : 1); } };
  k.addEventListener("pointerup", birak); k.addEventListener("pointercancel", () => { V.bas = null; V.surukle = 0; $q(".hz-sec").dataset.y = ""; });
  addEventListener("keydown", tus); requestAnimationFrame(cevrim); ustYaz(); sirada();
}
export function huzurKapat() { if (!V.on) return; V.on = false; removeEventListener("keydown", tus); V.kok.remove(); V.kok = null; clearTimeout(V.zam); }
function tus(e) {
  if (!V.on || !document.getElementById("modal").hidden) return;
  if (V.faz === "soz" || V.faz === "eser") { if (e.key === "ArrowLeft") V.kok.querySelectorAll(".hz-k")[0]?.click(); if (e.key === "ArrowRight") V.kok.querySelectorAll(".hz-k")[1]?.click(); }
  else if ((e.key === " " || e.key === "Enter") && !(document.activeElement && document.activeElement.closest("#hz button"))) { e.preventDefault(); dokun({ target: V.kok }); }
}
function dokun(e) {
  if (e.target.closest && e.target.closest("button")) return;
  if (V.yut && performance.now() - V.yut < 350) return;
  if (V.faz === "cevap" && simdi() > V.hazir) return ileri();
  if (V.faz === "akis") { if (!kusTut(e)) V.ak.ivme = 4; return; }
  if (V.faz === "onyil") return simdi() - V.ft > 0.6 ? sirada() : null;
  if (V.faz === "son" && V.gec && simdi() - V.ft > 1) return donus();
  if (V.faz === "donus") { V.don.u += 0.35; sound("tik"); return; }
  if (V.faz === "savas") return vur();
  if (V.faz === "yap") return cekic();
}
const orta = h => { $q(".hz-orta").innerHTML = h; }, soz = (ad, m) => { const s = $q(".hz-soz"); s.hidden = !m; if (m) { s.innerHTML = `${ad ? `<b>${esc(ad)}</b>` : ""}<p>${esc(m)}</p>`; s.style.animation = "none"; void s.offsetWidth; s.style.animation = ""; } };
function ustYaz() {
  tarihYaz(HY() ? Date.UTC(yil(), 4, 10) : gunu(H().n)); V.kok.classList.toggle("kis", !!kisMi()); V.kok.classList.toggle("oteki", !!HY()); $q(".hz-had").textContent = HY() ? hAd(H().hayat.id) : "";
  for (const o of OLC) { const b = $q(`[data-o="${o}"]`), v = H()[o]; b.style.setProperty("--v", v + "%"); b.setAttribute("aria-valuenow", v); b.classList.toggle("az", v < 22); }
}
function tarihYaz(ms) { const om = $q(".hz-omur"); om.style.setProperty("--o", k01((ms - Date.UTC(BAS, 4, 10)) / (Date.UTC(SON, 11, 31) - Date.UTC(BAS, 4, 10))) * 100 + "%"); const d = new Date(ms), y = $q(".hz-yil"), a = String(d.getUTCFullYear()), b = d.getUTCDate() + " " + MONTHS[d.getUTCMonth()], B = y.querySelector("b"), I = y.querySelector("i"); if (B.textContent !== a) { B.textContent = a; if (V.ak) { y.classList.remove("don"); void y.offsetWidth; y.classList.add("don"); sound("tik"); } } if (I.textContent !== b) I.textContent = b; }
function etkile(et, sessiz) {
  for (const o of OLC) { const d = et[o]; if (!d) continue; if (HY()) { H()[o] = Math.max(12, Math.min(100, H()[o] + d)); continue; } H()[o] = Math.max(0, Math.min(100, H()[o] + d)); const b = $q(`[data-o="${o}"]`), s = document.createElement("u"); s.className = d > 0 ? "hz-ar" : "hz-ek"; s.textContent = (d > 0 ? "+" : "−") + Math.abs(d); b.appendChild(s); setTimeout(() => s.remove(), 1900); b.classList.remove("zip"); void b.offsetWidth; b.classList.add("zip"); if (!sessiz) ucur(o, d); }
  ustYaz();
}

// ============================================================ akış
function uygun(k) { const h = H(), y = yil(); return !h.bit[k.id] && (k.y == null || k.y === y) && (k.y0 == null || y >= k.y0) && (k.y1 == null || y <= k.y1) && (k.m == null || k.m === kisMi()) && (!k.k || k.k({ ...h, y })); }
function sirada() {
  const h = H(); V.sec = -1; V.par = []; orta(""); isSil(); V.ak = null;
  if (h.hayat) return hayatSira();
  if (h.son) return sonEkran(h.son.ad, h.son.m, h.son.iyi);
  for (const o of OLC) if (h[o] <= 0) { if (h.kriz[o]) return dusus(o); return kartAc(KRIZ[o], o); }
  if (h.n >= (SON - BAS + 1) * 2) return bitis();
  if (h.n && h.n % 20 === 0 && h.on !== h.n) return onYil();
  const U = KARTLAR.filter(uygun), y = yil(), tarih = U.filter(k => k.y != null);
  if (tarih.length) return kartAc(tarih[0]);
  if (h.n % 12 === 5 && h.isn !== h.n) return isAc();
  if (!kisMi() && y >= 1576 && y - (h.sefer || 1573) >= 3 && hedefler().length) return seferAc();
  if (kisMi() && y - (h.eser || 1572) >= 4 && Object.keys(YAPILAR).some(i => !h.yapi.includes(i))) return eserAc();
  let P = U.filter(k => k.k); if (!P.length || Math.random() < 0.5) P = U.filter(k => !k.k).length ? U.filter(k => !k.k) : P;
  if (!P.length) { const E = KARTLAR.filter(k => k.y == null && !k.k && h.bit[k.id]).sort((a, b) => h.bit[a.id] - h.bit[b.id]).slice(0, 8); E.forEach(k => { delete h.bit[k.id]; }); P = E.filter(uygun); if (!P.length) P = E; }
  kartAc(P[Math.floor(Math.random() * P.length)]);
}
// her on yılda bir: padişah yaşlanır, halk ona bir ad takar
function onYil() {
  const h = H(), o = OLC.slice().sort((a, b) => h[b] - h[a])[0]; h.on = h.n; yazDf("muhur", LAKAP[o], 2); V.faz = "onyil"; V.sahne = "oda"; V.kart = null; V.efekt = null; V.look = senin(yil()); V.yuz = "gururlu"; V.ft = simdi(); $q(".hz-sec").innerHTML = ""; soz("", ""); sfx("yuksel"); saveRealm();
  orta(`<div class="hz-un on"><small>${esc(String(yil()))}</small><h2>${esc(_t`${h.n / 2} yıldır tahttasın`)}</h2><p>${esc(_t`Halk sana “${LAKAP[o]}” diyor.`)}</p></div>`); sonra(4.2, () => { V.look = null; sirada(); });
}
function bak(k) {
  const y = yil(), p = KISI[k.w]; let L = { ...(p.look || PASHA_LOOK(k.w)) };
  if (k.w === "sehzade") { const a = y - 1568; L = { ...L, age: a, beard: a > 45 ? "#8a8078" : "#4a2a16", beardLen: a < 18 ? 0 : Math.min(0.8, (a - 17) * 0.05), mustache: a > 17 }; }
  if (k.w === "haseki") L.age = Math.min(62, 28 + y - BAS); if (k.w === "murad") { L.age = 28 + y - BAS; if (y > 1590) L.beard = "#9a8a7a"; }
  return { ...L, ...(k.look || {}), full: true };
}
const GOR = { p: "altin", h: "gul", o: "kilic", s: "yildiz" };
const enIyi = c => c.yp || (c.f && !["kar"].includes(c.f) ? c.f : null) || GOR[OLC.slice().sort((a, b) => c.e[b] - c.e[a])[0]];
const ok = c => OLC.filter(o => c.e[o]).map(o => `<span class="${c.e[o] > 0 ? "hz-ar" : "hz-ek"}">${svg(o)}${Math.abs(c.e[o]) >= 9 ? (c.e[o] > 0 ? "▲▲" : "▼▼") : c.e[o] > 0 ? "▲" : "▼"}</span>`).join("");
const okuAd = c => OLC.filter(o => c.e[o]).map(o => AD[o] + (c.e[o] > 0 ? " +" : " −") + Math.abs(c.e[o])).join(", ");
function secenekler(L, fn) {
  const d = $q(".hz-sec"); d.innerHTML = ""; d.dataset.y = "";
  L.forEach((c, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "hz-k"; b.setAttribute("aria-label", HY() ? c.t : c.t + ". " + okuAd(c)); b.innerHTML = `<canvas width="180" height="180" data-g="${c.g}"></canvas><b>${esc(c.t)}</b><span class="hz-e">${ok(c)}</span>`; b.onpointerenter = () => isaret(c); b.onpointerleave = () => isaret(null); b.onfocus = () => isaret(c); b.onblur = () => isaret(null); b.onclick = e => { e.stopPropagation(); isaret(null); if (V.yut && performance.now() - V.yut < 350) return; fn(i); }; d.appendChild(b); });
}
// karta uzanınca hangi göstergenin oynayacağı üstte parlar
function isaret(c) { for (const o of OLC) { const b = $q(`[data-o="${o}"]`), d = c && !HY() ? c.e[o] : 0; b.classList.toggle("art", d > 0); b.classList.toggle("eks", d < 0); } }
function kartAc(k, kriz) {
  V.kart = k; V.kriz = kriz || null; V.look = bak(k); V.faz = "soz"; V.ft = simdi(); V.yuz = k.x || "sakin"; V.sahne = HY() ? "yurt" : "oda"; V.efekt = null;
  soz(KISI[k.w].ad, k.t); const g = [enIyi(k.a), enIyi(k.b)]; if (g[0] === g[1]) { const c = k.b, s = OLC.slice().sort((a, b) => c.e[b] - c.e[a]).map(o => GOR[o]); g[1] = s.find(x => x !== g[0]); }
  secenekler([{ ...k.a, g: g[0] }, { ...k.b, g: g[1] }], sec);
  if (kriz) sound("davul"); else sound("step", "tas");
  if (H().n < 2 && !kriz && !H().ogr2 && !HY()) { orta(`<div class="hz-ogr">${esc(H().n ? _t("Bu dört simge boşalmasın.") : _t("Bir resme dokun."))}</div>`); if (H().n) { H().ogr2 = 1; $q(".hz-ol").classList.add("goster"); } } if (H().n !== 1) $q(".hz-ol").classList.remove("goster");
  if (!H().b.tahta && H().n === 0 && !HY()) { $q(".hz-sec").classList.add("ilk"); } else $q(".hz-sec").classList.remove("ilk");
}
function sec(i) {
  if (V.faz !== "soz") return; const k = V.kart, c = i ? k.b : k.a, h = H();
  V.faz = "cevap"; V.sec = i; V.ft = simdi(); V.hazir = V.ft + 0.55; V.yuz = c.x || "memnun"; V.efekt = { f: c.f || enIyi(c), t: V.ft };
  const B = [...V.kok.querySelectorAll(".hz-k")]; B.forEach((b, j) => { b.disabled = true; b.classList.add(j === i ? "secildi" : "gitti"); });
  SES[V.efekt.f] ? SES[V.efekt.f]() : sound("chime");
  if (HY()) { h.hayat.s = i; etkile(c.e); soz(KISI[k.w].ad, c.r); kaydet(1); return devamDugme(c.r); }
  if (V.kriz) h.kriz[V.kriz] = 1; else { h.bit[k.id] = h.n + 1; (h.sec || (h.sec = {}))[k.id] = i; }
  yazDf(c.g || (V.kriz ? "ates" : enIyi(c)), c.t, V.kriz ? 1 : 0, k.w);
  h.b.tahta = 1; if (c.b) { h.b[c.b] = 1; h.by[c.b] = yil(); } if (c.yp && !h.yapi.includes(c.yp)) h.yapi.push(c.yp);
  etkile(c.e); soz(KISI[k.w].ad, c.r); kaydet(V.kriz ? 0 : 1);
  devamDugme(c.r);
}
const SES = { altin: () => sound("hazine"), gul: () => sound("chime"), kilic: () => sound("clang"), muhur: () => sound("stone"), yildiz: () => sound("chime"), ates: () => sound("ates"), kar: () => sound("yel") };
// cevap okununca zaman kendiliğinden sürer; beklemek istemeyen ekrana dokunur
const devamDugme = (m = "") => { orta(""); isSil(); sonra(1.5 + m.length * 0.034, () => { if (V.faz === "cevap") ileri(); }); };
const kaydet = d => { const h = H(); if (d) h.hayat ? h.hayat.i++ : h.n++; G.y = Math.min(SON, yil()); G.m = kisMi() ? 11 : 5; saveRealm(); if (d) h.hayat ? h.hayat.i-- : h.n--; };
const AKIS = 2.8;   // iki konuşma arası, 1× hızda saniye
function ileri() {
  if (V.faz === "son" || V.faz === "akis") return; const h = H(), kr = V.kriz; isSil(); if (V.bitince) { V.bitince(); V.bitince = null; V.yeni = null; } V.kriz = null; $q(".hz-sec").innerHTML = ""; soz("", ""); orta("");
  if (kr) { ustYaz(); return sirada(); }
  const a = HY() ? Date.UTC(yil(), 4, 10) : gunu(h.n), y0 = yil(); if (HY()) h.hayat.i++; else { h.n++; if (yil() !== y0 && h.n < 96) yilDon(); }
  V.ak = { u: 0, a, b: HY() ? Date.UTC(yil(), 4, 10) : gunu(h.n) }; if (h.n === 3 || (h.n > 3 && Math.random() < 0.4)) kusSal(); if (!V.ak.kus && !HY() && h.n > 1) yolSec(); V.faz = "akis"; V.sahne = HY() ? "yurt" : "oda"; V.kart = null; V.look = null; V.efekt = null; V.ft = simdi(); kaydet(0); sound("yel");
}
// yıl akarken görülen yer (huzuryol.js): önce düşük gösterge, yoksa en uzun süredir görülmeyen
function yolSec() {
  const h = H(), G0 = h.yol || (h.yol = {}), S = OLC.slice().sort((a, b) => (G0[a] || 0) - (G0[b] || 0)), o = S.find(q => h[q] < 32 && h.n - (G0[q] || -9) > 3) || S[0];
  G0[o] = h.n; V.ak.yer = o; V.ak.v = h[o]; orta(`<div class="hz-ogr yol">${svg(o)} ${esc(yolSoz(o, h[o]))}</div>`);
}
// yıllar akarken geçen güvercin: yakalarsan en zayıf göstergene küçük bir hediye bırakır
function kusSal() { if (HY() || azh() || V.ak.kus) return; const o = OLC.slice().sort((a, b) => H()[a] - H()[b])[Math.random() < 0.7 ? 0 : 1]; V.ak.kus = { o, u: 0, sure: Math.max(1.9, 3.3 / speedMult()), y: 0.3 + Math.random() * 0.14 }; sound("chime"); if (!H().ogr3) orta(`<div class="hz-ogr">${esc(_t("Güvercine dokun!"))}</div>`); }
function kusYeri(K, w, h) { return [(-0.1 + K.u * 1.2) * w, (K.y + Math.sin(K.u * 9) * 0.045) * h, Math.min(w, h) * (w < h ? 0.24 : 0.23)]; }
function kusTut(e) {
  const K = V.ak && V.ak.kus; if (!K || K.al || e.clientX == null) return false; const r = V.kok.getBoundingClientRect(), [x, y, s] = kusYeri(K, r.width, r.height); if (Math.hypot(e.clientX - r.left - x, e.clientY - r.top - y - s * 0.15) > Math.max(64, s * 0.8)) return !0;
  K.al = simdi(); K.nx = x / r.width; K.ny = y / r.height; H().ogr3 = 1; H().kus = (H().kus || 0) + 1; orta(""); sfx("altin"); etkile({ [K.o]: 4 }, true); ucur(K.o, 9, [K.nx, K.ny]); return true;
}
function akisIle(dt) {
  const A = V.ak, K = A.kus; let hiz = speedMult() * (A.ivme || 1) / AKIS; if (K && !K.al) { hiz = Math.min(hiz, 1 / K.sure); K.u += dt / K.sure; } if (A.yer && !A.ivme) hiz = Math.min(hiz * 0.8, 1 / 2.2);
  A.u = Math.min(1, A.u + dt * hiz); tarihYaz(A.a + (A.b - A.a) * A.u); const m = new Date(A.a + (A.b - A.a) * A.u).getUTCMonth(); A.kis = m >= 10 || m <= 1;
  if (A.u >= 1) { V.ak = null; orta(""); ustYaz(); sirada(); }
}
// yıl dönümü: eserler gelir getirir, aşırı dolu gösterge biraz iner
function yilDon() {
  const h = H(), e = { p: 0, h: 0, o: 0, s: 0 }; h.yapi.forEach(i => { if (YAPILAR[i]) e[YAPILAR[i].yil] += 1; });
  for (const o of OLC) { e[o] = Math.min(2, e[o]); e[o] -= o === "p" ? (h.p > 80 ? 4 : h.p > 65 ? 2 : h.p < 40 ? -3 : 0) : h[o] > 80 ? 9 : h[o] > 62 ? 6 : h[o] > 45 ? 3 : 0; h[o] = Math.max(1, Math.min(100, h[o] + e[o])); }
  for (const o of OLC) if (e[o] > 0) ucur(o, 2);
}

// ============================================================ İstanbul'a eser
function eserAc() {
  const h = H(), L = Object.keys(YAPILAR).filter(i => !h.yapi.includes(i)).sort(() => Math.random() - 0.5).slice(0, 2);
  V.faz = "eser"; V.sahne = "sehir"; V.ft = simdi(); V.yeni = null; V.efekt = null; orta(""); soz(_t("Mimarbaşı"), L.length > 1 ? _t("İstanbul'a hangi eseri dikelim?") : _t("Son bir eser daha dikelim mi?"));
  secenekler(L.map(i => ({ t: YAPILAR[i].ad, e: YAPILAR[i].e, g: i })), n => { V.yeni = { id: L[n], k: 0, hed: 0 }; V.faz = "yap"; $q(".hz-sec").innerHTML = ""; soz("", ""); orta(`<div class="hz-ip"><b>🔨</b> ${esc(_t("Dokun, yükselt!"))}</div>`); sound("wood"); });
}
function cekic() {
  const N = V.yeni; if (N.hed >= 1) return; N.hed = Math.min(1, N.hed + 0.2); sound(N.hed < 1 ? "stone" : "zafer"); sfx(N.hed < 1 ? "tamam" : "zafer");
  for (let i = 0; i < 16; i++) V.par.push({ k: "toz", x: 0.5 + (Math.random() - 0.5) * 0.3, y: 0.62, vx: (Math.random() - 0.5) * 0.3, vy: -Math.random() * 0.3, t: simdi(), o: 1.1 });
  if (N.hed >= 1) { const h = H(); V.faz = "cevap"; V.hazir = simdi() + 0.7; h.eser = yil(); yazDf(N.id, YAPILAR[N.id].ad, 2); etkile(YAPILAR[N.id].e, true); havai(); soz("", YAPILAR[N.id].ad + _t(" bitti. İstanbul güzelleşti!")); h.yapi.push(N.id); kaydet(1); h.yapi.pop(); V.bitince = () => h.yapi.push(N.id); devamDugme("................"); }
}

// ============================================================ eliyle yaptığı işler (huzuris.js)
function isAc(tip) {
  const h = H(), S = h.isl || (h.isl = []); tip = tip || IS_ID.slice().sort((a, b) => S.filter(x => x === a).length - S.filter(x => x === b).length || h[ISLER[a].o] - h[ISLER[b].o])[0];
  h.isn = h.n; V.faz = "is"; V.sahne = "is"; V.kart = null; V.look = null; V.efekt = null; V.ft = simdi(); $q(".hz-sec").innerHTML = ""; soz("", ""); V.D = isKur(tip, S.includes(tip) ? 1 : 0); sound(tip === "yangin" ? "ates" : tip === "talim" ? "davul" : "chime");
  orta(`<div class="hz-ip"><b>${ISLER[tip].im}</b> ${esc(ISLER[tip].ip)}</div><div class="hz-hat is"><i style="width:100%"></i></div>`);
}
function isBit() {
  const D = V.D, I = ISLER[D.tip], q = isOran(D), iyi = q >= 0.7, h = H(); if (V.faz !== "is") return; h.isl.push(D.tip); V.faz = "cevap"; V.sahne = "oda"; V.ft = simdi(); V.hazir = simdi() + 0.5; orta(""); etkile({ [I.o]: Math.round(3 + q * 9) }); if (iyi) { sfx("zafer"); havai(); } else sfx("tamam"); const m = iyi ? I.iyi : I.az; soz("", m); kaydet(1); devamDugme(m);
}
const isNokta = e => { const r = V.kok.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r.width, r.height]; };
// ============================================================ sefer
const KOLAY = { tebriz: 1, tiflis: 1, sirvan: 1, revan: 1, egri: 1, kanije: 1, yanikkale: 1, viyana: 1, girit: 1, korfu: 1, malta: 1, kamanice: 1, fes: 1, venedik: 1, zara: 1, kiev: 1, astrahan: 1, hurmuz: 1, sicilya: 1, puglia: 1, roma: 1, krakov: 1 };
function hedefler() {
  const S = new Set(); for (const p of ownedBy(G, "osm")) for (const q of GEO.adj[p] || []) if (G.owner[q] !== "osm" && G.owner[q] !== "kir") S.add(q);
  for (const q of ["girit", "korfu", "malta", "sicilya", "puglia"]) if (G.owner[q] !== "osm") S.add(q);
  const A = [...S].filter(q => COUNTRIES[G.owner[q]]).map(q => ({ q, s: (KOLAY[q] ? 5 : 0) + PROV[q].inc * 0.12 + Math.random() * 4 })).sort((a, b) => b.s - a.s), R = [], C = new Set();
  for (const a of A) { const c = G.owner[a.q]; if (C.has(c) || R.some(r => Math.hypot(PROV[r].x - PROV[a.q].x, PROV[r].y - PROV[a.q].y) < 90)) continue; C.add(c); R.push(a.q); if (R.length === 3) break; }
  return R;
}
const guc = q => Math.max(1, Math.min(3, G.fort[q] || 1)), denizMi = q => ["girit", "korfu", "malta", "sicilya", "kibris", "rodos", "puglia"].includes(q);
const tur = q => denizMi(q) ? "deniz" : guc(q) >= 2 ? "kusat" : "meydan";
function seferAc() {
  V.faz = "sefer"; V.sahne = "harita"; V.ft = simdi(); V.hed = hedefler(); V.git = null; V.G = { ...G, armies: [], fleets: [], court: null, siege: {} };
  soz(_t("Sefer zamanı"), _t("Hangi şehre yürüyelim?")); $q(".hz-sec").innerHTML = ""; cerceve(); cam.x = V.cx[0]; cam.y = V.cx[1]; cam.z = V.cx[2] * 0.85;
  orta(V.hed.map(q => `<button type="button" class="hz-hd" data-q="${q}"><b>${esc(PROV[q].name)}</b><i>${"★".repeat(guc(q))}</i></button>`).join("") + `<button type="button" class="hz-dv hz-bar">${esc(_t("Bu yıl barış"))} ${svg("h")}▲</button>`);
  V.kok.querySelectorAll(".hz-hd").forEach(b => { b.onclick = e => { e.stopPropagation(); yuru(b.dataset.q); }; });
  $q(".hz-bar").onclick = e => { e.stopPropagation(); if (V.faz !== "sefer") return; H().sefer = yil(); V.faz = "cevap"; V.hazir = simdi() + 0.5; etkile({ p: 3, h: 6, o: -3, s: 0 }); soz("", _t("Kılıçlar kında kaldı. Köylü tarlasında.")); sound("chime"); kaydet(1); devamDugme("................"); };
  sound("davul");
}
function cerceve() { const r = V.kok.getBoundingClientRect(), I = [PROV.istanbul, ...V.hed.map(q => PROV[q])], a = Math.min(...I.map(p => p.x)), b = Math.max(...I.map(p => p.x)), c = Math.min(...I.map(p => p.y)), d = Math.max(...I.map(p => p.y)); const z = Math.min(1.7, (r.width - 190) / (b - a + 40), (r.height - 240) / (d - c + 30)); V.cx = [(a + b) / 2, (c + d) / 2 - (r.height > r.width ? 40 : 52) / z, z]; }
function yuru(q) {
  if (V.faz !== "sefer") return; let en = "istanbul", m = 1e9; for (const p of ownedBy(G, "osm")) { const d = Math.hypot(PROV[p].x - PROV[q].x, PROV[p].y - PROV[q].y); if (d < m && d > 40) { m = d; en = p; } }
  V.faz = "yuru"; V.git = { q, en, t: simdi() }; V.cx = [(PROV[q].x + PROV[en].x) / 2, (PROV[q].y + PROV[en].y) / 2, Math.min(2.6, 420 / Math.max(80, m))]; orta(""); soz("", PROV[q].name + _t(" üzerine yürüyoruz!")); sfx("zafer"); sound("nal"); clearTimeout(V.zam); V.zam = setTimeout(() => V.on && savasAc(q), azh() ? 700 : 2300);
}
function savasAc(q) {
  const oz = typeof q === "object" ? q : null, c = oz || COUNTRIES[G.owner[q]], g = oz ? oz.g : guc(q), T = oz ? oz.sv : tur(q), o = H().o, el = T === "meydan" || T === "sema"; V.kart = null; V.efekt = null; isSil(); V.faz = "savas"; V.sahne = T; V.ft = simdi(); soz("", "");
  V.D = { q, oz, biz: oz && oz.biz, el, g, can: g === 3 ? 3 : 2, max: g === 3 ? 3 : 2, hak: g === 3 ? 5 : 4, col: c.col, cult: c.cult, hiz: 0.9 + g * 0.25, hat: 0.42, gen: 0.17 + o * 0.0011 - g * 0.02, bit: 0, bas: simdi() };
  orta(el ? `<div class="hz-ip"><b>${T === "sema" ? "✦" : "⚔"}</b> ${esc(T === "sema" ? _t("Hızlı hızlı dokun, dön!") : _t("Hızlı hızlı dokun, düşmanı sür!"))}</div><div class="hz-hat"><i></i></div>` : `<div class="hz-ip"><b>🎯</b> ${esc(T === "deniz" ? _t("Gemi nişana girince dokun!") : _t("İbre yeşile gelince dokun!"))}</div>${T === "kusat" ? `<div class="hz-gst"><u style="left:${(0.5 - V.D.gen / 2) * 100}%;width:${V.D.gen * 100}%"></u><i></i></div>` : ""}<div class="hz-can"></div>`);
  canYaz(); sound("davul");
}
const canYaz = () => { const e = $q(".hz-can"), D = V.D; if (e) e.innerHTML = `<span>${"●".repeat(D.hak)}</span><em>${"▮".repeat(D.can)}${"▯".repeat(D.max - D.can)}</em>`; };
const ibre = t => 0.5 + Math.sin((t - V.D.bas) * (1.9 + V.D.g * 0.45)) * 0.48;
function vur() {
  const D = V.D, t = simdi(); if (D.bit || t - D.bas < 0.35) return;
  if (D.el) { D.hat = Math.min(1, D.hat + 0.034 + H().o * 0.00014); if (t - (D.sn || 0) > 0.12) { D.sn = t; sound(V.sahne === "sema" ? "def" : "clang"); } return; }
  if (D.atis && t - D.atis.t0 < 1.1) return;
  const okk = V.sahne === "deniz" ? Math.abs(dusmanX(t, D.hiz) - 0.72) < 0.045 + D.gen * 0.12 : Math.abs(ibre(t) - 0.5) < D.gen / 2 + 0.01;
  D.atis = { t0: t, ok: okk }; D.donuk = okk && V.sahne === "deniz" ? t : null; D.hak--; if (okk) D.can--; sound("gok"); setTimeout(() => { if (!V.on || V.D !== D) return; if (okk) { sound("stone"); V.sars = simdi(); } else sound("pour"); canYaz(); }, 550);
  if (D.donuk != null) setTimeout(() => { if (D.can > 0) { D.donuk = null; } }, 900);
  if (D.can <= 0) setTimeout(() => savasBit(D, 1), 1000); else if (D.hak <= 0) setTimeout(() => savasBit(D, 2), 1000);
}
function savasBit(D, r) {
  if (!V.on || V.D !== D || D.bit) return; D.bit = r; D.bitT = simdi(); const h = H(), g = D.g; V.faz = "cevap"; V.hazir = simdi() + 0.9;
  if (D.oz) { const m = r === 1 ? D.oz.soz : D.oz.yen; if (r === 1) { sfx("zafer"); havai(); etkile({ p: 6, h: 6, o: 4, s: 12 }, true); } else { sfx("dus"); etkile({ p: -3, h: 2, o: -6, s: -3 }, true); } soz(D.oz.ad, m); kaydet(1); return devamDugme(m); }
  const ad = PROV[D.q].name; h.sefer = yil();
  if (r === 1) { G.owner[D.q] = "osm"; h.fetih.push(D.q); h.zafer++; yazDf("kilic", ad + _t(" artık senin!"), 2); sfx("zafer"); havai(); etkile({ p: 3 + g * 2, h: 2, o: -4, s: 6 + g * 2 }, true); soz("", ad + _t(" artık senin!")); }
  else { sfx("bozgun"); etkile({ p: -4, h: -3, o: -8, s: -5 }, true); soz("", _t("Bu kez olmadı. Ordu geri dönüyor.")); }
  kaydet(1); devamDugme("....................");
}

// ============================================================ sonlar
const ANAH = "throne_hayatlar", gorulen = () => { try { return JSON.parse(localStorage.getItem(ANAH) || "[]") || []; } catch (e) { return []; } };
const senin = y => { const a = y - BAS + 24, L = princeLook(Math.max(16, a)); return { ...L, hat: y < BAS ? "kavuk" : "kallavi", robe: y < BAS ? L.robe : "#8a1f2a", fur: "#e8dcc4", beard: a > 62 ? "#e4ded2" : a > 48 ? "#8f857a" : L.beard, beardLen: a > 30 ? Math.min(1, 0.55 + (a - 30) * 0.02) : L.beardLen }; };
const yurtlu = (id, y) => { const L = HAYATLAR[id]; return { ...senin(Math.max(BAS, y)), robe: L.robe, hat: L.hat, cap: id === "dervis" ? "#a87a4a" : id === "korsan" ? "#a8202c" : undefined, plume: id !== "dervis" && id !== "korsan", fur: id === "dervis" || id === "korsan" ? undefined : "#efe4cc" }; };
// sıradaki öteki hayat: seçimlerine uyanlardan, önce hiç görmediğin
function sonrakiHayat() { const h = H(), Y = h.yas || [], L = HAYAT_ID.filter(i => !Y.includes(i) && HAYATLAR[i].cat.uy(h)), g = gorulen(); return L.find(i => !g.includes(i)) || L[0] || null; }
function sonEkran(bas, metin, iyi) {
  const h = H(), hy = HY(), sira = sonrakiHayat(), ilk = !hy && !!sira; isSil(); V.ak = null;
  V.faz = "son"; V.sahne = hy ? "yurt" : iyi ? "sehir" : "oda"; V.kart = null; V.yeni = null; V.look = iyi || hy ? null : V.look; V.efekt = null; V.ft = simdi(); $q(".hz-sec").innerHTML = ""; soz("", ""); ustYaz(); V.gec = ilk;
  if (ilk) h.son = { ad: bas, m: metin, iyi: !!iyi }; else G.over = sira ? 0 : 1; saveRealm();   // yaşanacak hayat kaldıysa "Devam et" bu ekrana döner
  const g = gorulen(), y = hy ? hy.adim * hy.L.length : Math.min(48, Math.max(1, Math.ceil(h.n / 2)));
  orta(`<div class="hz-son${hy ? " hy" : ""}"><h2>${esc(bas)}</h2><p>${esc(metin)}</p>${hy ? `<div class="hz-ny">${HAYAT_ID.map(i => `<figure><canvas width="150" height="150" data-n="${i}" data-a="${g.includes(i) ? 1 : ""}"></canvas><figcaption>${g.includes(i) ? esc(hAd(i)) : "…"}</figcaption></figure>`).join("")}</div>` : `<div class="hz-oz"><span><b>${y}</b>${esc(_t("yıl"))}</span><span><b>${h.fetih.length}</b>${esc(_t("şehir"))}</span><span><b>${h.yapi.length}</b>${esc(_t("büyük eser"))}</span></div>${defterSatir().length ? `<button type="button" class="hz-dl">📖 ${esc(_t("Saltanat defteri"))}</button>` : ""}`}
    ${ilk ? `<div class="hz-say"><i></i></div><p class="hz-pk">${esc(_t("Ya öteki yolu seçseydin?"))}</p>` : `<div class="hz-dg">${sira ? `<button type="button" class="hz-dv" data-s="hayat">${esc(_t("Bir hayat daha"))}</button>` : ""}<button type="button" class="hz-dv${sira ? " ik" : ""}" data-s="yeni">${esc(_t("Yeni şehzadeyle başla"))}</button><button type="button" class="hz-dv ik" data-s="cik">${esc(_t("Ana menü"))}</button></div>`}</div>`);
  V.kok.querySelectorAll("[data-s]").forEach(b => { b.onclick = e => { e.stopPropagation(); if (b.dataset.s === "hayat") { G.over = 0; return donus(); } V.kapat(b.dataset.s); }; });
  const dl = $q(".hz-dl"); if (dl) dl.onclick = e => { e.stopPropagation(); defterAc(1); };
  if (ilk) sonra(7, donus);
}
// ---------- geri dönüş: ömür başa sarılır, dönüm noktasında öteki seçenek kendiliğinden seçilir
function donus() {
  const id = sonrakiHayat(), h = H(); if (!id || V.faz === "donus") return; isSil(); orta(""); soz("", ""); $q(".hz-sec").innerHTML = ""; V.kart = null; V.look = null;
  const S = Object.keys(h.sec || {}).sort((a, b) => (h.bit[b] || 0) - (h.bit[a] || 0)), adim = Math.max(1, S.length / 12), Y = []; for (let i = 0; i < S.length; i += adim) { const k = KARTLAR.find(x => x.id === S[Math.floor(i)]); if (k) Y.push({ w: k.w, look: bak(k), g: enIyi(h.sec[k.id] ? k.b : k.a) }); }
  if (!Y.length) for (const w of ["sokollu", "valide", "ferhad"]) Y.push({ w, look: PASHA_LOOK(w), g: "muhur" });
  V.don = { id, u: 0, o: { y0: HY() ? yil() : Math.min(SON, BAS + (h.n >> 1)), y1: HAYATLAR[id].cat.y, yuzler: Y, yuz: senin, azalt: azh() } }; V.faz = "donus"; V.kok.classList.add("sine"); sound("dron", 8); sound("toll"); for (const q of [1, 2.2, 3.3, 4.2, 5, 5.7, 6.3, 6.8, 7.2, 7.6]) V.is.push({ don: q, f: () => sound(q < 2 ? "kilitdon" : "kalp") });
}
function catal(id) {
  const C = HAYATLAR[id].cat, e = C.eski, y = 1 - e; V.faz = "catal"; V.sahne = C.S === "kutahya" ? "yurt" : "oda"; V.catal = { id, n: 0.1 }; V.kart = { w: C.w, id: "catal" }; V.look = { ...(KISI[C.w].look || PASHA_LOOK(C.w)), full: true }; V.yuz = "sakin"; V.ft = simdi(); V.efekt = null; tarihYaz(Date.UTC(C.y, 4, 10)); soz(KISI[C.w].ad, C.soz); sound("davul"); isSil();
  $q(".hz-sec").innerHTML = [C.a, C.b].map((t, i) => `<div class="hz-k ct${i === e ? " eski" : " oteki"}"><canvas width="180" height="180" data-g="${i === e ? "muhur" : "yildiz"}"></canvas><b>${esc(t)}</b><span class="hz-e">${i === e ? esc(_t("Bunu seçmiştin")) : "?"}</span></div>`).join("");
  const K = V.kok.querySelectorAll(".hz-k"); sonra(1.7, () => { K[e].classList.add("yan"); sound("ates"); V.yan = { t: simdi(), e }; V.yuz = "saskin"; });
  sonra(3.3, () => { K[y].classList.add("dog"); sound("kilitdon"); }); sonra(4.4, () => { sfx("yuksel"); V.sars = simdi(); sound("gok"); soz(KISI[C.w].ad, C.cevap); V.efekt = { f: "yildiz", t: simdi() }; });
  sonra(7.2, () => { V.isik = { t: simdi() }; sfx("zafer"); }); sonra(8, () => unvan(id));
}
// öteki hayatın adı: şehzadenin kendi adıyla
function hAd(id) { const n = String(G.c.osm.ruler[0]).split(" ").slice(1).join(" ") || "Korkud"; return id === "korsan" ? _t`${n} Reis` : id === "dervis" ? _t`Derviş ${n}` : HAYATLAR[id].ad; }
function unvan(id) {
  const h = H(), L = HAYATLAR[id]; h.eski = h.eski || { p: h.p, h: h.h, o: h.o, s: h.s }; Object.assign(h, { p: 50, h: 50, o: 50, s: 50 }); h.hayat = { id, i: 0, s: 0 }; h.yas = [...(h.yas || []), id]; V.kok.classList.remove("sine"); V.kart = null; V.efekt = null; V.yan = null; $q(".hz-sec").innerHTML = ""; soz("", ""); V.faz = "unvan"; V.sahne = "yurt"; V.ft = simdi(); ustYaz(); kaydet(0);
  V.look = yurtlu(id, L.bas); V.yuz = "gururlu"; orta(`<div class="hz-un"><small>${esc(_t("Öteki hayat"))}</small><h2>${esc(hAd(id))}</h2><p>${esc(L.alt)}</p></div>`); sonra(4.2, () => { V.look = null; sirada(); });
}
function hayatSira() {
  const h = H(), L = HY(), k = L.L[h.hayat.i]; if (!k) { const g = gorulen(); if (!g.includes(h.hayat.id)) try { localStorage.setItem(ANAH, JSON.stringify([...g, h.hayat.id])); } catch (e) {} sfx("zafer"); sonEkran(hAd(h.hayat.id), L.son[h.hayat.s || 0], true); havai(); return havai(0.9); }
  if (k.sv) { V.sahne = "yurt"; return savasAc(k); } kartAc(k);
}
const LAKAP = { p: _t("Hazinedar"), h: _t("Adil"), o: _t("Gazi"), s: _t("Muhteşem") };
function bitis() { const h = H(), o = OLC.slice().sort((a, b) => h[b] - h[a])[0], ad = G.c.osm.ruler[0]; h.lakap = o; sfx("zafer"); sonEkran(ad + ", " + LAKAP[o], h.b.ogut_kilic ? _t("Aralık 1622. Tacı oğluna sen giydirdin. Kılıcı parlak, yolu açık.") : _t("Aralık 1622. Tacı oğluna sen giydirdin. Önce halkını dinleyecek."), true); havai(); havai(0.8); havai(1.6); }
function dusus(o) { sfx("bozgun"); V.look = bak(KRIZ[o]); sonEkran(_t("Saltanatın sona erdi"), DUSUS[o] + " " + yil() + ".", false); }
// ---------- saltanat defteri (1.34): yaşananlar yıl yıl, resimli şerit. tür: 0 karar, 1 kriz, 2 büyük olay
function yazDf(g, m, k, w) { if (HY()) return; const h = H(); (h.df || (h.df = [])).push([yil(), g, m, k || 0, w || ""]); }
function defterSatir() {
  const h = H(); if (h.df && h.df.length) return h.df;   // eski kayıtta defter yoksa kararlardan kurulur
  return KARTLAR.filter(k => h.bit[k.id] && h.sec && h.sec[k.id] != null).map(k => { const c = h.sec[k.id] ? k.b : k.a; return [yil2(h.bit[k.id] - 1), enIyi(c), c.t, 0, k.w]; }).sort((a, b) => a[0] - b[0]);
}
const yil2 = n => Math.min(SON, BAS + (n >> 1));
function defterAc(don) {
  const L = defterSatir(), m = document.createElement("div"); let y0 = 0; m.className = "hz-mn hz-dfk";
  m.innerHTML = `<h2>${esc(_t("Saltanat defteri"))}</h2><div class="hz-df" tabindex="0">${L.map(([y, g, t, k, w]) => { const b = y !== y0; y0 = y; return `<figure class="k${k}"><small>${b ? y : ""}</small><canvas width="120" height="120" data-g="${g}"></canvas><figcaption>${w && KISI[w] ? `<i>${esc(KISI[w].ad)}</i>` : ""}${esc(t)}</figcaption></figure>`; }).join("") || `<p>${esc(_t("Defter daha boş."))}</p>`}</div><button type="button" class="hz-dv">${esc(_t("Kapat"))}</button>`;
  V.kok.appendChild(m); const d = m.querySelector(".hz-df"); d.querySelectorAll("canvas").forEach(k => simge(k.getContext("2d"), k.dataset.g, 60, 62, 96, 1)); if (!don) { d.scrollLeft = d.scrollWidth; d.scrollTop = d.scrollHeight; }
  d.addEventListener("wheel", e => { if (d.scrollWidth > d.clientWidth) { d.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  m.onclick = e => { e.stopPropagation(); if (e.target.closest(".hz-dv") || e.target === m) m.remove(); }; sound("page");
}
function menuAc() {
  if ((V.faz === "son" && G.over) || $q(".hz-mn")) return; const m = document.createElement("div"); m.className = "hz-mn"; const eski = (() => { try { return !!localStorage.getItem("throne_realm_detay"); } catch (e) { return false; } })();
  m.innerHTML = `<div><button type="button" class="hz-dv" data-m="don">${esc(_t("Oyuna dön"))}</button>${HY() ? "" : `<button type="button" class="hz-dv ik" data-m="defter">${esc(_t("Saltanat defteri"))}</button>`}<button type="button" class="hz-dv ik" data-m="ses">${esc(_t("Ses"))}</button>${eski ? `<button type="button" class="hz-dv ik" data-m="eski">${esc(_t("Eski ayrıntılı saltanatım"))}</button>` : ""}<button type="button" class="hz-dv ik" data-m="cik">${esc(_t("Kaydet, ana menüye çık"))}</button></div>`;
  V.kok.appendChild(m); m.onclick = e => { e.stopPropagation(); const k = e.target.closest("[data-m]"); if (k && k.dataset.m === "ses") return V.kapat("ses"); m.remove(); if (k && k.dataset.m === "defter") return defterAc(); if (k && k.dataset.m !== "don") V.kapat(k.dataset.m); };
}

// ============================================================ çizim döngüsü
function ucur(o, d, yer) { const r = V.kok.getBoundingClientRect(), g = $q(`[data-o="${o}"]`).getBoundingClientRect(), a = yer || [0.5, 0.6], b = [(g.left + g.width / 2 - r.left) / r.width, (g.top + g.height / 2 - r.top) / r.height]; const n = Math.min(9, 3 + Math.abs(d) >> 1) + 2; for (let i = 0; i < n; i++) V.par.push({ k: "uc", o, a: d > 0 ? a : b, b: d > 0 ? b : [b[0] + (Math.random() - 0.5) * 0.1, b[1] + 0.35], t: simdi() + i * 0.06, o2: 0.85, e: Math.random() - 0.5, r: d > 0 ? RENK[o] : "#a59a90" }); }
function havai(g = 0) { for (let q = 0; q < 5; q++) { const x = 0.15 + Math.random() * 0.7, y = 0.14 + Math.random() * 0.26, r = ["#ffd766", "#ff6a5a", "#7ad0ff", "#9af0a0", "#ff9ae0"][q]; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, v = 0.1 + Math.random() * 0.07; V.par.push({ k: "hav", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: simdi() + g + q * 0.32, o: 1.3, r }); } } }
function parcaCiz(c, w, h, t) {
  V.par = V.par.filter(p => t - p.t < (p.o2 || p.o)); const m = Math.min(w, h);
  for (const p of V.par) { const u = t - p.t; if (u < 0) continue;
    if (p.k === "uc") { const v = k01(u / 0.85), e = v * v * (3 - 2 * v), x = (p.a[0] + (p.b[0] - p.a[0]) * e + Math.sin(v * Math.PI) * p.e * 0.25) * w, y = (p.a[1] + (p.b[1] - p.a[1]) * e) * h; c.fillStyle = p.r; c.globalAlpha = 1 - v * v * 0.5; c.beginPath(); c.arc(x, y, m * 0.012, 0, TAU); c.fill(); c.globalAlpha = 1; }
    else { const v = u / p.o; c.globalAlpha = 1 - v; c.fillStyle = p.r || "#d8c49a"; c.beginPath(); c.arc(p.x * w + p.vx * u * m * 1.4, p.y * h + p.vy * u * m * 1.4 + u * u * m * 0.07, p.k === "toz" ? m * 0.014 * (1 + v) : m * 0.007, 0, TAU); c.fill(); c.globalAlpha = 1; } }
}
// seçimin sahneye yağan karşılığı
function efektCiz(c, w, h, u, f, t) {
  const m = Math.min(w, h), son = k01((3 - u) / 0.8); if (son <= 0) return; c.save(); c.globalAlpha = son;
  if (f === "altin") for (let i = 0; i < 46; i++) { const v = u - rs(i) * 0.7; if (v < 0) continue; const x = w / 2 + (rs(i + 3) - 0.5) * w * 1.1 * Math.min(1, v), y = h * 0.62 - v * h * (0.95 + rs(i + 6) * 0.5) + v * v * h * 0.95; c.save(); c.translate(x, y); c.scale(Math.cos(t * 9 + i), 1); c.fillStyle = "#b87d14"; c.beginPath(); c.arc(0, 0, m * 0.024, 0, TAU); c.fill(); c.fillStyle = "#ffd766"; c.beginPath(); c.arc(0, 0, m * 0.018, 0, TAU); c.fill(); c.restore(); }
  else if (f === "gul") for (let i = 0; i < 44; i++) { const v = u * (0.3 + rs(i) * 0.25) - rs(i + 2) * 0.25; if (v < 0) continue; c.save(); c.translate(rs(i + 4) * w + Math.sin(t * 2 + i) * m * 0.05, v * h * 1.15 - m * 0.05); c.rotate(t * 2 + i); c.fillStyle = ["#e8455c", "#f27a8a", "#c42a44", "#ffb3bd"][i % 4]; c.beginPath(); c.ellipse(0, 0, m * 0.024, m * 0.013, 0, 0, TAU); c.fill(); c.restore(); }
  else if (f === "yildiz") for (let i = 0; i < 34; i++) { const a = rs(i) * TAU, v = k01(u * 0.9 - rs(i + 2) * 0.4), r = v * m * (0.35 + rs(i + 5) * 0.75); c.fillStyle = `rgba(255,232,150,${(1 - v) * 1.2})`; const x = w / 2 + Math.cos(a) * r * 1.3, y = h * 0.5 + Math.sin(a) * r, s = m * 0.03 * (0.5 + rs(i + 7)); c.beginPath(); for (let q = 0; q < 8; q++) { const k = q % 2 ? 0.28 : 1, b = q * TAU / 8 + t; c.lineTo(x + Math.cos(b) * s * k, y + Math.sin(b) * s * k); } c.closePath(); c.fill(); }
  else if (f === "kilic") { for (const d of [-1, 1]) { const v = k01(u / 0.22), k = 1 - (1 - v) ** 3; c.save(); c.translate(w / 2 + d * (1 - k) * w * 0.5, h * 0.5); c.rotate(d * (0.75 + (1 - k))); c.fillStyle = "#e8eef4"; c.strokeStyle = "#76869a"; c.lineWidth = 2; const L = m * 0.42; c.globalAlpha = son * k01((1.5 - u) * 2); c.beginPath(); c.moveTo(-L * 0.04, L * 0.7); c.quadraticCurveTo(-L * 0.1, -L * 0.3, L * 0.09, -L); c.quadraticCurveTo(L * 0.1, -L * 0.2, L * 0.05, L * 0.7); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#d9a53a"; c.fillRect(-L * 0.16, L * 0.68, L * 0.33, L * 0.07); c.fillStyle = "#4a2414"; c.fillRect(-L * 0.045, L * 0.74, L * 0.1, L * 0.2); c.restore(); } if (u > 0.2 && u < 0.75) for (let i = 0; i < 26; i++) { const a = rs(i) * TAU, r = (u - 0.2) * m * (0.5 + rs(i + 3)); c.fillStyle = "#fff0a8"; c.beginPath(); c.arc(w / 2 + Math.cos(a) * r, h * 0.42 + Math.sin(a) * r, m * 0.007, 0, TAU); c.fill(); } }
  else if (f === "muhur") { const v = k01(u / 0.28), s = m * (0.3 + (1 - v) * 0.8); c.globalAlpha = son * k01((1.7 - u) * 2) * v; c.translate(w / 2, h * 0.5); c.rotate(-0.14); c.fillStyle = "#a01a28"; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, r = s * (0.5 + 0.03 * Math.sin(i * 2.7)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.strokeStyle = "#f0c35a"; c.lineWidth = s * 0.03; c.beginPath(); c.arc(0, 0, s * 0.4, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-s * 0.22, s * 0.12); c.bezierCurveTo(-s * 0.3, -s * 0.2, s * 0.02, -s * 0.2, 0, s * 0.1); for (const q of [0, 0.09, 0.18]) { c.moveTo(q * s - s * 0.05, s * 0.12); c.lineTo(q * s - s * 0.02, -s * 0.26); } c.moveTo(-s * 0.25, s * 0.14); c.lineTo(s * 0.28, s * 0.1); c.stroke(); }
  else if (f === "ates") { c.globalCompositeOperation = "screen"; for (let i = 0; i < 60; i++) { const v = (u * (0.5 + rs(i) * 0.5) + rs(i + 2)) % 1, x = rs(i + 4) * w + Math.sin(t * 3 + i) * m * 0.03; const r = m * 0.1 * (1 - v), g = c.createRadialGradient(x, h - v * h * 0.7, 0, x, h - v * h * 0.7, r + 1); g.addColorStop(0, `rgba(255,${140 + i * 1.5},50,${0.55 * (1 - v)})`); g.addColorStop(1, "rgba(255,60,20,0)"); c.fillStyle = g; c.fillRect(x - r, h - v * h * 0.7 - r, r * 2, r * 2); } }
  else if (f === "kar") for (let i = 0; i < 80; i++) { c.fillStyle = "rgba(255,255,255,.9)"; c.beginPath(); c.arc((rs(i) * w + Math.sin(t + i) * 18), ((rs(i + 3) + u * (0.2 + rs(i + 1) * 0.3)) % 1) * h, m * 0.008 * (0.6 + rs(i + 6)), 0, TAU); c.fill(); }
  c.restore();
}
function cevrim() {
  if (!V.on) return; requestAnimationFrame(cevrim);
  const cv = $q("canvas"), r = cv.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height), dpr = Math.min(2, devicePixelRatio || 1); if (!w || !h) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); if (V.faz === "sefer") cerceve(); }
  const an = performance.now(), dt0 = Math.min(0.1, (an - (V.an || an)) / 1000); V.an = an; const dur = durdu();
  if (!dur) { V.saat += dt0; if (V.faz === "akis") akisIle(dt0); if (V.faz === "is") { const D = V.D; if (isIle(D, dt0)) isBit(); else if (D.ses) { sound(D.ses); D.ses = null; } const i = $q(".hz-hat.is i"); if (i) i.style.width = k01(1 - D.u / D.sure) * 100 + "%"; } if (V.faz === "donus") { V.don.u += dt0; if (V.don.u >= DONUS) catal(V.don.id); } const I = V.is.filter(i => i.don ? V.don && V.don.u >= i.don : V.saat >= i.at); if (I.length) { V.is = V.is.filter(i => !I.includes(i)); I.forEach(i => i.f()); } if (!V.on) return; }
  const c = cv.getContext("2d"), t = simdi(), u = t - V.ft, dik = w < h; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.save();
  if (V.sars && t - V.sars < 0.35 && !azh()) c.translate(Math.sin(t * 90) * 5 * (1 - (t - V.sars) / 0.35), Math.cos(t * 80) * 4 * (1 - (t - V.sars) / 0.35));
  if (V.faz === "donus") { donusCiz(c, w, h, V.don.u, t, V.don.o); c.restore(); return; }
  const sb = $q(".hz-say i"); if (sb) sb.style.width = k01(V.is.length ? 1 - (V.is[0].at - V.saat) / 7 : 1) * 100 + "%";
  if (V.sahne === "sehir") { if (V.yeni) { const N = V.yeni; N.k += (N.hed - N.k) * 0.12; if (N.k > 0.985) N.k = 1; } sehirSahne(c, w, h, t, H().yapi, { kis: kisMi(), yeni: V.yeni }); }
  else if (V.sahne === "is") { if (V.D.tip === "altin" || V.D.tip === "tugra") { odaSahne(c, w, h, t, kisMi(), dpr); salonHal(c, w, h, t, V.hal || H()); } isCiz(c, w, h, t, V.D, H().yapi); }
  else if (V.sahne === "harita") haritaCiz(c, w, h, t);
  else if (V.sahne === "kusat") { serit(c, w, h, "#33466e", "#4a3420", H => kusatma(c, w, H, t, V.D)); const i = $q(".hz-gst i"); if (i && !V.D.bit && !(V.D.atis && t - V.D.atis.t0 < 0.9)) i.style.left = ibre(t) * 100 + "%"; }
  else if (V.sahne === "deniz") serit(c, w, h, "#4a86b8", "#0f3a56", H => denizSavasi(c, w, H, t, V.D));
  else if (V.sahne === "sema") { const D = V.D, dt = Math.min(0.05, t - (D.so || t)); D.so = t; if (!D.bit && t - D.bas > 0.9) { D.hat -= dt * 0.07; if (D.hat >= 0.97) savasBit(D, 1); else if (D.hat <= 0.04) savasBit(D, 2); } sema(c, w, h, t, D); const i = $q(".hz-hat i"); if (i) i.style.width = k01(D.hat) * 100 + "%"; }
  else if (V.sahne === "meydan") { const D = V.D, dt = Math.min(0.05, t - (D.so || t)); D.so = t; if (!D.bit && V.faz === "savas" && t - D.bas > 0.9) { D.hat -= dt * (0.075 + D.g * 0.02); if (D.hat >= 0.97) savasBit(D, 1); else if (D.hat <= 0.04) savasBit(D, 2); } serit(c, w, h, "#6aa4c8", "#5a6a34", H => meydan(c, w, H, t, D)); const i = $q(".hz-hat i"); if (i) i.style.width = k01(D.hat) * 100 + "%"; }
  else {
    const yo = V.ak && V.ak.yer && yolda(V.ak.u), yu = V.sahne === "yurt", hid = V.faz === "catal" ? V.catal.id : H().hayat && H().hayat.id; if (yu) yurtSahne(c, w, h, t, hid, V.faz === "catal" ? 0.1 : k01((H().hayat.i - (V.ak ? 1 - V.ak.u : 0)) / HY().L.length)); else if (yo) yolCiz(c, w, h, t, V.ak, yil(), H().yapi); else { odaSahne(c, w, h, t, V.ak ? (V.ak.kis ? 1 : 0) : kisMi(), dpr); if (V.faz !== "catal") { const a = V.hal || (V.hal = { ...H() }); for (const o of OLC) a[o] += (H()[o] - a[o]) * 0.05; salonHal(c, w, h, t, a); } }
    if (V.ak && !azh()) { gunGecer(c, w, dik && yu ? h * 0.68 : h, yo ? 0.72 + V.ak.u * 0.56 : V.ak.u, yu || yo ? null : kapiYeri(w, h)); if (!yo || !V.ak.kis) yaprak(c, w, h, V.ak); }
    if (V.ak && V.ak.yer) { const q = yolPerde(V.ak.u); if (q) { c.fillStyle = `rgba(20,4,8,${q})`; c.fillRect(0, 0, w, h); } }
    if (V.ak && V.ak.kus) { const K = V.ak.kus; if (!K.al) { const [x, y, s] = kusYeri(K, w, h); guvercin(c, x, y, s, t, GOR[K.o]); } else { const q = t - K.al; if (q < 1.2) { c.save(); c.globalAlpha = k01(1.2 - q); guvercin(c, (K.nx + q * 0.25) * w, (K.ny - q * 0.45) * h, Math.min(w, h) * 0.2 * (1 - q * 0.3), t, "bos"); c.restore(); } } }
    if (V.look && (V.kart || V.faz === "son" || (V.faz === "unvan" || V.faz === "onyil"))) {
      const g = azh() ? 1 : k01(u / 0.55), e = V.faz === "soz" ? 1 - (1 - g) ** 3 : 1, s = (dik ? Math.min(h * 0.44, w * 0.86) : h * 0.66) * ((V.faz === "unvan" || V.faz === "onyil") && !dik ? 0.84 : 1), by = dik ? h * 0.66 : h + s * 0.02, K = V.sahne === "yurt" ? { fy: h * 0.72 } : kapiYeri(w, h), kk = 0.35 + 0.65 * e, x = w / 2 + V.surukle * 0.35, y = K.fy + (by - K.fy) * e + (e < 1 ? -Math.abs(Math.sin(u * 13)) * s * 0.025 : 0);
      const sg = c.createRadialGradient(x, by, 0, x, by, s * 0.6); sg.addColorStop(0, "rgba(10,2,4,.5)"); sg.addColorStop(1, "rgba(10,2,4,0)"); c.fillStyle = sg; c.fillRect(0, by - s * 0.6, w, s * 1.2);
      if (V.faz === "son") c.globalAlpha = 0.25;
      if (V.look) { c.save(); if (dik) { c.beginPath(); c.rect(0, 0, w, by); c.clip(); } c.translate(x, y); c.rotate(V.surukle * 0.0009); c.globalAlpha *= k01(0.2 + g * 1.6); drawTalker(c, 0, 0, s * kk, V.kart ? V.kart.w : (V.faz === "unvan" || V.faz === "onyil") ? "sen" : "sokollu", { t, look: V.look, expr: V.yuz, talk: (V.faz === "soz" && u < 2.6) || (V.faz === "cevap" && u < 1.8) ? 1 : 0, nodT: V.faz === "cevap" ? u : null, dir: 1 }); c.restore(); }
      c.globalAlpha = 1; if (dik) { const q = c.createLinearGradient(0, by - 40, 0, by + 10); q.addColorStop(0, "rgba(30,6,10,0)"); q.addColorStop(1, "rgba(30,6,10,1)"); c.fillStyle = q; c.fillRect(0, by - 40, w, 50); c.fillStyle = "rgb(30,6,10)"; c.fillRect(0, by + 9, w, h - by); }
    }
    if (V.yan) koz(c, w, h, t - V.yan.t, V.yan.e);
    if (V.efekt && (V.faz === "cevap" || V.faz === "catal") && !azh()) efektCiz(c, w, h, t - V.efekt.t, V.efekt.f, t);
    if (V.kriz) { c.fillStyle = `rgba(190,20,20,${0.16 + 0.1 * Math.sin(t * 5)})`; c.fillRect(0, 0, w, h); }
  }
  parcaCiz(c, w, h, t); c.restore();
  if (V.isik && t - V.isik.t < 2.4) { const q = t - V.isik.t, a = q < 0.8 ? k01(q / 0.7) : k01(1 - (q - 0.8) / 1.5); if (q < 0.8) { const g = c.createLinearGradient(w / 2 - w * q * 0.7, 0, w / 2 + w * q * 0.7 + 1, 0); g.addColorStop(0, "rgba(255,236,180,0)"); g.addColorStop(0.5, "rgba(255,250,232,1)"); g.addColorStop(1, "rgba(255,236,180,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); } c.fillStyle = `rgba(255,247,222,${q < 0.8 ? a * a * a : a})`; c.fillRect(0, 0, w, h); }
  const g = c.createLinearGradient(0, 0, 0, 76); g.addColorStop(0, "rgba(16,3,6,.82)"); g.addColorStop(1, "rgba(16,3,6,0)"); c.fillStyle = g; c.fillRect(0, 0, w, 76);
  V.kok.querySelectorAll(".hz-k canvas").forEach(k => { const x = k.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 180, 180); simge(x, k.dataset.g, 90, 92, 150, t); });
  V.kok.querySelectorAll(".hz-ny canvas").forEach(k => { const x = k.getContext("2d"); x.clearRect(0, 0, 150, 150); nisan(x, k.dataset.n, 150, t, !!k.dataset.a); });
}
// mevsim döner: baharda gül yaprağı, güzde kuru yaprak
function yaprak(c, w, h, A) { const guz = new Date(A.b).getUTCMonth() > 6, m = Math.min(w, h), s = Math.sin(A.u * Math.PI); for (let i = 0; i < 34; i++) { const v = (A.u * (0.8 + rs(i) * 0.7) + rs(i + 3)) % 1; c.save(); c.globalAlpha = s * 0.9; c.translate((v * 1.3 - 0.15) * w, (rs(i + 6) + Math.sin(v * 9 + i) * 0.05 + v * 0.2) * h); c.rotate(v * 14 + i); c.fillStyle = (guz ? ["#d8842a", "#b8502a", "#e8b84a"] : ["#f7a8b4", "#ffd6dc", "#e8637a"])[i % 3]; c.beginPath(); c.ellipse(0, 0, m * 0.017, m * 0.008, 0, 0, TAU); c.fill(); c.restore(); } }
// eski kararın külü
function koz(c, w, h, u, e) { if (u > 3 || azh()) return; const dik = w < h, x = w * (e ? (dik ? 0.75 : 0.86) : dik ? 0.25 : 0.14), y = h * (dik ? 0.84 : 0.72), m = Math.min(w, h); for (let i = 0; i < 90; i++) { const v = u * (0.35 + rs(i) * 0.5) - rs(i + 2) * 0.5; if (v < 0 || v > 1) continue; c.fillStyle = `rgba(${255 - v * 130},${190 - v * 130},${90 - v * 30},${1 - v})`; c.beginPath(); c.arc(x + (rs(i + 4) - 0.5) * m * 0.42 + Math.sin(v * 7 + i) * m * 0.04, y + (rs(i + 7) - 0.5) * m * 0.34 - v * h * 0.55, m * 0.008 * (0.6 + rs(i + 9)), 0, TAU); c.fill(); } }
// dik ekran: savaş sahnesi ortada, gökyüzü ve toprak yukarı aşağı uzar
function serit(c, w, h, ust, alt, fn) { const H = Math.min(h, w * 1.15); if (H === h) return fn(h); const y = (h - H) * 0.5; c.fillStyle = ust; c.fillRect(0, 0, w, h / 2); c.fillStyle = alt; c.fillRect(0, h / 2, w, h / 2); c.save(); c.translate(0, y); c.beginPath(); c.rect(0, 0, w, H); c.clip(); fn(H); c.restore(); }
function haritaCiz(c, w, h, t) {
  const k = V.cx, e = 0.07; cam.x += (k[0] - cam.x) * e; cam.y += (k[1] - cam.y) * e; cam.z += (k[2] - cam.z) * e; cam.tx = null;
  drawWorld(c, w, h, V.G, { t, noLabels: true, sel: null }); const E = (x, y) => [(x - cam.x) * cam.z + w / 2, (y - cam.y) * cam.z + h / 2];
  if (V.git) { const a = PROV[V.git.en], b = PROV[V.git.q], u = k01((t - V.git.t) / 2.1), [x0, y0] = E(a.x, a.y), [x1, y1] = E(b.x, b.y); c.strokeStyle = "rgba(150,20,20,.85)"; c.lineWidth = 4; c.setLineDash([10, 8]); c.lineDashOffset = -t * 30; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); const s = Math.min(w, h) * 0.13; for (let i = 5; i >= 0; i--) { const v = k01(u - i * 0.04), x = x0 + (x1 - x0) * v * 0.92, y = y0 + (y1 - y0) * v * 0.92; soldier(c, x + (i % 2) * 8, y + (i % 3) * 5, s, i % 2 ? "#a8282e" : "#234a86", "osm", t + i, 1); if (!i) banner(c, x, y - s * 0.4, s * 0.8, "#b3312c", t, "osm"); } return; }
  if (V.faz === "cevap") return;
  const K = [];   // etiketler üst üste binmesin
  V.kok.querySelectorAll(".hz-hd").forEach(b => { const p = PROV[b.dataset.q], [x, y] = E(p.x, p.y), X = Math.max(64, Math.min(w - 64, x)); let Y = Math.max(196, Math.min(h - 40, y)); for (let q = 0; q < 3; q++) for (const [a, e] of K) if (Math.abs(a - X) < 124 && Math.abs(e - Y) < 58) Y = e + 60; K.push([X, Y]); for (const q of [0, 0.5]) { const v = (t * 0.7 + q) % 1; c.strokeStyle = `rgba(255,225,130,${1 - v})`; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + v * 24, 0, TAU); c.stroke(); } b.style.transform = `translate(${X}px,${Y}px) translate(-50%,-100%)`; });
}
export const HUZUR_TEST = { V, akis: akisIle, donus, catal, unvan, sonrakiHayat, HAYATLAR, sirada, H, KARTLAR, kusSal, onYil, isAc, isBit, yolSec, kartAc: id => kartAc(KARTLAR.find(k => k.id === id) || KRIZ[id]), sec, ileri, seferAc, eserAc, savasAc, vur, bit: savasBit, cekic, bitis, dusus, ibre };
