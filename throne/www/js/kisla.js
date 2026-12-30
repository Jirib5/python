// Yeniçeri Ocağı sayfası (1.88, resmi 2.71): kışla avlusu, ortada kazan. Kurallar ocak.js'te, avlu kislaart.js'te, adamlar kislanefer.js'te; burada çorba, davul, tüfek ve düğmeler var.
import { disari, pencereden } from "./sahnehava.js";
import { _t } from "./i18n.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx, fmtN } from "./realm.js";
import { ensureOcak, ULUFE } from "./ocak.js";
import { scaledCost, drillCost } from "./court.js";
import { ocakLock } from "./ikna.js";
import { bubble } from "./life.js";
import { drawHand } from "./el.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, has, yumusak } from "./canli.js";
import { klaCiz, klaSoz, klaTut, klaBassiz, klaVar } from "./kislaan.js";
import { kut, oval, cizgi, dusey, yatay, isik, kirp, kazan, alev, kivilcimlar, buhar } from "./mimari.js";
import { W, H, kislaArka, kislaUzak, ortaSancak } from "./kislaart.js";
import { nefer } from "./kislanefer.js";

const TAU = Math.PI * 2, KX = 200, KY = 208, KS = 54, TUR = 5;   // kazanın ağzı (KX, KY), boyu KS
const U = { m: null, a: -0.5, don: 0, tut: 0, son: null, sic: [], ates: -9e9, davul: -9e9, afiyet: -9e9 };
const ATES = { 1: 0, 2: 1, 5: 2, 6: 3 };   // tüfekçilerin ateşleme sırası
const kepceYer = () => { const k = Math.cos(U.a), n = Math.sin(U.a); return [[KX + k * 36, KY + 1 + n * 5.5], [KX + k * 54, KY - 62 + n * 7]]; };
// ocak ateşi, üç ayak, bakır kazan; kepçe parmakla döner (kimse karıştırmıyorsa aşçı döndürür)
function kazanCiz(c, t, kot, pis) {
  const g = kot ? 0.62 : 1; for (const [x, q, u] of [[-30, 0.16, 34], [28, -0.2, 32], [-4, 0.06, 40]]) { c.save(); c.translate(KX + x, 284); c.rotate(q); kut(c, dusey(c, -4, 4, "#7a4e2c", "#331a0e"), -u / 2, -3.6, u, 7.2); oval(c, "#c89058", u / 2, 0, 2.2, 3.6); kut(c, "rgba(255,120,40,.5)", -u / 3, 1.6, u * 0.6, 1.6); c.restore(); }
  isik(c, KX, 276, 118 * g, "255,150,60", 0.34 + 0.04 * Math.sin(t * 8)); for (const [x, b] of [[-27, 25], [26, 24], [0, 28]]) alev(c, KX + x, 285, b * g, t + x, { isik: 0, odun: false });
  for (const d of [-1, 1]) cizgi(c, "#2c2422", 3.4, [KX + d * 30, KY + KS - 3], [KX + d * 43, 287]); cizgi(c, "#2c2422", 3, [KX - 34, KY + KS - 1], [KX + 34, KY + KS - 1]);
  const ic = pis ? "#e2b964" : "#cfa562"; kazan(c, KX, KY + KS, KS, { en: 1, ic }); kirp(c, () => { c.beginPath(); c.ellipse(KX, KY + KS * 0.03, KS * 0.79, KS * 0.112, 0, 0, TAU); }, () => {
    for (let i = 0; i < 13; i++) { const q = U.a * 0.7 + i * 0.9, r = 0.3 + has(i) * 0.62; oval(c, ["#8a4e2a", "#6a8a3e", "#f3e4b8", "#b8803c"][i % 4], KX + Math.cos(q) * 42 * r, KY + 1.6 + Math.sin(q) * 6 * r, i % 4 === 1 ? 1.5 : 2.6, i % 4 === 1 ? 0.7 : 1.1); }
    c.strokeStyle = "rgba(255,240,200,.5)"; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 22; i++) { const q = U.a - i * 0.3, r = 1 - i / 26; c.lineTo(KX + Math.cos(q) * 39 * r, KY + 1.6 + Math.sin(q) * 5.6 * r); } c.stroke();
    for (let i = 0; i < 5; i++) { const u = (t * 0.7 + has(i)) % 1; c.strokeStyle = `rgba(255,246,214,${1 - u})`; c.lineWidth = 0.8; c.beginPath(); c.ellipse(KX + (has(i * 3) - 0.5) * 66, KY + 1.4 + (has(i * 5) - 0.5) * 7, u * 4.4, u * 1.4, 0, 0, TAU); c.stroke(); } });
  const [a, b] = kepceYer(); oval(c, "rgba(90,50,20,.35)", a[0], a[1] + 0.6, 9, 2.2); c.lineCap = "round"; cizgi(c, "#3f220e", 5.4, a, b); cizgi(c, "#a8703a", 3.6, a, b); cizgi(c, "rgba(255,226,176,.4)", 1, [a[0] - 1, a[1]], [b[0] - 1, b[1]]); c.lineCap = "butt"; if (U.tut) isik(c, ...b, 26, "255,230,150", 0.6);
  // ağzın ön kenarı kepçenin önünde
  c.fillStyle = yatay(c, KX - KS, KX + KS, "#7a4024", [0.28, "#e6a878"], [0.6, "#a85a34"], [1, "#54260f"]); c.beginPath(); c.ellipse(KX, KY, KS * 0.97, KS * 0.2, 0, 0.06, Math.PI - 0.06); c.ellipse(KX, KY - KS * 0.01, KS * 0.92, KS * 0.165, 0, Math.PI - 0.06, 0.06, true); c.fill();
  for (const [x, b2] of [[-14, 15], [16, 14]]) alev(c, KX + x, 288, b2 * g, t * 1.1 + x, { isik: 0, odun: false }); kivilcimlar(c, KX, 262, 46, t, kot ? 2 : 6); buhar(c, KX, KY - 6, 86, t * 0.8, "ak", kot ? 0.5 : 0.95, 7);
}
export function kislaCiz(cv, c, w, h, t, g, ac) {
  const O = ensureOcak(g), now = performance.now(), kot = O.moral < 30; if (azHareket()) t = 1.3;
  const s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = h - H * s, mv = disari(g); U.m = { s, ox, oy }; c.save(); c.translate(ox, oy); c.scale(s, s); kislaArka(c, kot, mv);
  if (!U.tut) { const he = -0.42 + 0.42 * Math.sin(t * 0.9), f = Math.atan2(Math.sin(he - U.a), Math.cos(he - U.a)); U.a += f * 0.06; }
  kislaUzak(c, t, kot, mv); ortaSancak(c, 62, 206, 150, 1, t); ortaSancak(c, 333, 206, 150, 1, t + 0.7);
  const dav = now - U.davul < 1800, afi = now - U.afiyet < 3600, a = (now - U.ates) / 1000; const kisi = i => { const n = ATES[i], q = n == null ? 9 : a - n * 0.16, kalk = q > -0.4 && q < 1.5 ? yumusak((q + 0.4) / 0.32) * (1 - yumusak((q - 1) / 0.5)) : 0, o = { t, kot, now, dav, afi, kalk, a: q, bas: klaBassiz(i), kedi: klaVar("kedi"), kepce: null }; if (i === 4) { const [A, B] = kepceYer(); o.kepce = [A[0] + (B[0] - A[0]) * 0.8, A[1] + (B[1] - A[1]) * 0.8]; } nefer(c, i, o); return o; };
  for (const i of [3, 5, 2, 6, 1, 7]) kisi(i); klaCiz(c, t, g, !U.tut && !afi, 0); const as = kisi(4); kisi(0);
  const pis = O.corAt === monthIdx(g), al = k01(U.don / TUR); kazanCiz(c, t, kot, pis || al >= 1); if (as.tut) drawHand(c, as.tut[0], as.tut[1], -0.3, as.tut[3] * 0.1, "fist", { skin: as.tut[2], side: -1 });
  if (!pis && (U.tut || U.don > 0) && al < 1) { c.lineWidth = 6; c.strokeStyle = "rgba(30,8,4,.55)"; c.beginPath(); c.arc(KX, KY - 96, 15, 0, TAU); c.stroke(); c.strokeStyle = "#ffd860"; c.beginPath(); c.arc(KX, KY - 96, 15, -Math.PI / 2, -Math.PI / 2 + al * TAU); c.stroke(); }
  else if (!pis && !U.don && now - U.afiyet > 4000) { const u = (t * 0.35) % 1, q = u * TAU; c.globalAlpha = 0.9 * Math.sin(u * Math.PI); c.strokeStyle = "#fff4cc"; c.lineWidth = 2.4; c.beginPath(); c.ellipse(KX, KY - 30, 30, 9, 0, 0, q); c.stroke(); oval(c, "#fff4cc", KX + Math.cos(q) * 30, KY - 30 + Math.sin(q) * 9, 5); c.globalAlpha = 1; }
  U.sic = U.sic.filter(p => now - p.t < 700); for (const p of U.sic) { const u = (now - p.t) / 700; oval(c, "#e2b964", p.x + p.vx * u, p.y - p.vy * u + 120 * u * u, 2.6 * (1 - u) + 0.8); }
  pencereden(c, t, mv, c => c.rect(0, 0, W, H), 0, 0, W, H, 60); klaCiz(c, t, g, !U.tut && !afi, 1);
  if (afi) { const u = (now - U.afiyet) / 3600; bubble(c, 330, 118, _t("Padişahım çok yaşa!"), k01(Math.sin(k01(u) * Math.PI) * 3), Math.max(12, 14 / s)); }
  klaSoz(c, t, s); c.restore();
  if (!cv.dataset.kl) { cv.dataset.kl = 1; const yer = e => { const r = cv.getBoundingClientRect(), M = U.m; return [(e.clientX - r.left - M.ox) / M.s, (e.clientY - r.top - M.oy) / M.s]; }, aci = (x, y) => Math.atan2((y - (KY - 20)) * 2.2, x - KX);
    cv.addEventListener("pointerdown", e => { const [x, y] = yer(e), an = klaTut(g, x, y); if (an) return ac("kl-an", an); if (Math.abs(x - KX) < 72 && y > 120 && y < 286) { U.tut = 1; U.son = aci(x, y); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } sound("wood"); } else if (Math.hypot(x - 52, y - 212) < 50) { U.davul = performance.now(); sound("davul"); } else if (y > 126 && y < 250) { if (performance.now() - U.ates > 2400) atesle(); } });
    cv.addEventListener("pointermove", e => { if (!U.tut) return; const [x, y] = yer(e), q = aci(x, y); let d = q - U.son; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; U.son = q; U.a += d; const n0 = Math.floor(U.don * 2); U.don += Math.abs(d) / TAU; if (Math.floor(U.don * 2) !== n0) sound("pour"); if (Math.abs(d) > 0.5) for (let i = 0; i < 2; i++) U.sic.push({ x: KX + Math.cos(U.a) * 42, y: KY, vx: Math.cos(U.a) * 34 + (Math.random() - 0.5) * 20, vy: 34 + Math.random() * 26, t: performance.now() });
      if (U.don >= TUR) { U.tut = 0; U.don = 0; ac("kl-corba"); } });
    for (const q of ["pointerup", "pointercancel"]) cv.addEventListener(q, () => { U.tut = 0; }); }
}
function atesle() { U.ates = performance.now() + 420; for (let i = 0; i < 4; i++) setTimeout(() => sound("dron"), 420 + i * 160); }   // önce tüfekler kalkar, sonra sırayla ateş
export const kislaTut = () => !!U.tut;
export const kislaBirak = () => { U.tut = 0; U.don = 0; };
export function kislaTepki(k) { if (k === "tufek") atesle(); else if (k === "ulufe") U.davul = performance.now(); }
// çorba içmek: ayda bir moral verir
export function kislaIs(g, name, arg) {
  if (name === "kl-an") return arg.hep ? _t`Kışlanın ${arg.n} anı tamam! Moral +6, altın +${arg.altin}` : arg.ilk ? _t`Kışlada yeni an: ${arg.n}/8` : "";
  if (name !== "kl-corba") return null; const O = ensureOcak(g), now = monthIdx(g); U.afiyet = performance.now(); if (O.corAt === now) return ""; O.corAt = now; O.moral = clamp(O.moral + 4, 0, 100); return _t("Askerle aynı kazandan çorba içtin. Ocağın morali yükseldi.");
}
export function kislaSayfa(g) {
  const C = g.court, O = ensureOcak(g), now = monthIdx(g), az = n => g.c.osm.gold < n, ay = Math.max(0, O.next - now), tc = scaledCost(g, 14 + O.tufek * 8);
  const o = (ic, ad, v, kir) => `<div class="al-o${kir ? " kirik" : ""}">${simgeSvg(ic)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i></div>`;
  const d = (q, ic, ad, z = {}) => `<button type="button" class="al-d${z.on ? " on" : ""}${z.ana ? " ana" : ""}" data-ock="${q}"${z.k ? ` disabled title="${esc(z.k)}"` : z.t ? ` title="${esc(z.t)}"` : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${z.c ? `<u>${sayi(z.c)}</u>` : ""}</button>`;
  const uk = { tam: ["kese", _t("Tam öde")], bozuk: ["terazi", _t("Bozuk akçe")], gecik: ["kumsaati", _t("Geciktir")] };
  return `<div class="im al kisl"><div class="im-l"><canvas id="kl-cv" aria-label="${esc(_t("Kışla avlusu"))}"></canvas></div><div class="im-r">
    <div class="al-k" data-bl="${esc(_t("Neferler"))}" data-bi="kazan"><div class="al-b"><div><b>${esc(_t("Yeniçeri Ocağı"))}</b><small>${esc(_t`${fmtN(O.mevcud)} nefer`)}</small></div></div><div class="al-os">${o("yildiz", _t("Moral"), O.moral, O.moral < 30)}${o("kalkan", _t("Disiplin"), C.disiplin, C.disiplin < 30)}</div></div>
    <div class="al-k" data-bl="${esc(_t("Neferler"))}" data-bi="kese"><div class="al-h"><em>${esc(_t("Asker maaşı"))} · ${esc(ay ? _t`${ay} ay sonra` : _t("bu ay"))} <u class="kl-p">${scaledCost(g, O.mevcud / 2000)}</u></em>${Object.keys(ULUFE).map(k => d("ulufe:" + k, uk[k][0], uk[k][1], { on: O.pol === k, t: ULUFE[k][1] })).join("")}<small>${esc(ULUFE[O.pol][1])}</small></div></div>
    <div class="al-m" data-bl="${esc(_t("Talim"))}" data-bi="ok"><div class="al-ds">${d("konus:x", "konus", _t("Askere konuş"), { ana: !ocakLock(g) && O.moral < 55, k: ocakLock(g) })}<button type="button" class="al-d" data-rwp="talim:"${az(drillCost(g)) || C.done.drill != null && now - C.done.drill < 2 ? ` disabled title="${esc(az(drillCost(g)) ? _t("Hazine yetmiyor.") : _t("Ocak bu ay zaten talimde. İki ayda bir yapılabilir."))}"` : ""}>${simgeSvg("kilic")}<b>${esc(_t("Meydan talimi"))}</b><u>${sayi(drillCost(g))}</u></button>${d("tufek:x", "ok", _t("Tüfek talimi") + " " + O.tufek + "/3", { c: O.tufek < 3 ? tc : 0, k: O.tufek >= 3 ? _t("Ocak tüfekte ustalaştı.") : az(tc) && _t("Hazine yetmiyor.") })}${d("evlilik:x", "hediye", _t("Evlenme izni"), { on: O.evlilik, t: _t("Moral yükselir; ama kışlalar boşalır, disiplin yavaşça aşınır.") })}${d("ecnebi:x", "kalem", _t("Dışarıdan asker"), { on: O.ecnebi, t: _t("Her ay asker artar; ama disiplin aşınır, kayıtlarda rüşvet döner.") })}<button type="button" class="al-d" data-rw="ocak-tam">${simgeSvg("kitap")}<b>${esc(_t("Ulema ve kanunlar"))}</b></button></div></div></div></div>`;
}
window.__kl = { U };
