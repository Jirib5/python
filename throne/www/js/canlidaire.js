// Canlı daireler (1.48): saray haritasında seçilen dairenin içi küçük, hareketli bir sahnedir.
// İhsan ve gazap: altı ayda bir o dairedekilere ihsan verir ya da gazap edersin; sahnedekiler o an tepki verir.
import { disari as disMevsim } from "./sahnehava.js";
import { _t } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { scaledCost, courtFx as fx } from "./court.js";
import { clamp } from "./util.js";
import { person } from "./life.js";
import { seyrek } from "./katman.js";
import { yavasKademe } from "./akici.js";
import { has as rnd, k01, azHareket } from "./canli.js";
import { dokBas, dokKisi, dokCiz, DAIRE } from "./dokun.js";
import { HALLS } from "./sarayview.js";
import { ODA } from "./odalar.js";
import { sabit } from "./mimari.js";
import { seated } from "./oturan.js";

const TAU = Math.PI * 2;
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const C100 = (g, k, v) => { g.court[k] = clamp((g.court[k] || 0) + v, 0, 100); };
const filo = (g, v) => { for (const f of g.fleets) if (f.o === g.player && f.mor != null) f.mor = clamp(f.mor + v, 0.1, 1); };
const huzur = (g, v) => { const H = g.court.harem; if (H && H.huzur != null) H.huzur = clamp(H.huzur + v, 0, 100); };
const ambar = (g, v) => { const M = g.court.mev; if (M && M.ambar != null) M.ambar = Math.max(0, M.ambar + v); };
const yapi = g => { const W = g.court.pad && g.court.pad.work; if (W && W.length) W[0].prog += 1; };
// [ihsan işi, ihsan sözü, gazap işi, gazap sözü]
const ISI = {
  divan: [g => fx.allSad(g, 4), () => _t("Paşalar etek öptü."), g => { C100(g, "rusvet", -4); fx.allSad(g, -4); }, () => _t("Paşaların rengi attı. Rüşvet azaldı.")],
  hazine: [g => { C100(g, "rusvet", -2); C100(g, "nizam", 1); }, () => _t("Kâtipler defteri iki kez saydı."), g => { g.c.osm.gold += Math.round(scaledCost(g, 4)); C100(g, "nizam", -2); }, () => _t("Çalınan para geri geldi. Kâtipler korktu.")],
  harem: [g => huzur(g, 8), () => _t("Harem o gece saz dinledi."), g => { C100(g, "plot", -8); huzur(g, -8); }, () => _t("Fısıltı kesildi. Harem sustu.")],
  ocak: [g => { C100(g, "disiplin", 3); adl(g, "asker", 4); }, () => _t("Ocak hep bir ağızdan çok yaşa diye gürledi."), g => { C100(g, "disiplin", 6); adl(g, "asker", -6); }, () => _t("Saflar düzeldi. Bakışlar sertleşti.")],
  tersane: [g => filo(g, 0.1), () => _t("Leventler türkü tutturdu."), g => { C100(g, "rusvet", -3); filo(g, -0.05); }, () => _t("Çalınan keresteler geri geldi.")],
  matbah: [g => { adl(g, "reaya", 3); adl(g, "saray", 3); }, () => _t("Kazanlar halka da kaynadı."), g => { ambar(g, 1); adl(g, "saray", -5); }, () => _t("Kilerden saklı un çıktı.")],
  enderun: [g => { fx.pres(g, 2); adl(g, "saray", 3); }, () => _t("İç oğlanları elini öptü."), g => { C100(g, "nizam", 2); adl(g, "saray", -4); }, () => _t("Dersler gece de sürdü.")],
  cebehane: [g => fx.mor(g, 0.05), () => _t("Ustalar yeni topa adını yazdı."), g => { C100(g, "rusvet", -3); fx.mor(g, -0.03); }, () => _t("Eksik barut bulundu.")],
  hassa: [g => { yapi(g); adl(g, "esnaf", 2); }, () => _t("Taşlar daha hızlı yükseldi."), g => { yapi(g); adl(g, "esnaf", -5); }, () => _t("Ustalar gece de çalıştı.")],
  adalet: [g => { adl(g, "reaya", 4); fx.unrest(g, -0.01); }, () => _t("Yoksullar dua etti."), g => { C100(g, "nizam", 3); adl(g, "reaya", -5); }, () => _t("Sokaklar sessizleşti.")],
  saadet: [g => fx.pres(g, 3), () => _t("Elçiler bunu yazdı."), g => { C100(g, "plot", -4); fx.pres(g, -2); }, () => _t("Ak ağalar kapıyı sıkı tuttu.")],
  selam: [g => fx.mor(g, 0.04), () => _t("Kapıcılar kılıç çekip selam durdu."), g => { C100(g, "disiplin", 3); fx.mor(g, -0.03); }, () => _t("Nöbetler iki katına çıktı.")],
};
ISI.arz = ISI.saadet; ISI.humayun = ISI.selam;
export const ihsanVar = id => !!ISI[id];
export const ihsanBedel = g => scaledCost(g, 4);
export function ihsanKalan(g, id) { const e = g.court.ihs && g.court.ihs[id]; return e == null ? 0 : Math.max(0, 6 - (monthIdx(g) - e)); }
export function ihsanEt(g, id, tur) {
  const I = ISI[id], C = g.court, m = monthIdx(g); if (!I || ihsanKalan(g, id)) return null;
  if (tur === "ihsan") { const b = ihsanBedel(g); if (g.c.osm.gold < b) return null; g.c.osm.gold -= b; }
  (C.ihs || (C.ihs = {}))[id] = m; const N = C.ihsN || (C.ihsN = { ihsan: 0, gazap: 0, son: [] }); N[tur]++;
  I[tur === "ihsan" ? 0 : 2](g); let s = I[tur === "ihsan" ? 1 : 3]();
  if (tur === "ihsan" && N.ihsan % 4 === 0 && C.elc && C.elc.st) C.elc.st.comert++;
  if (tur === "gazap") {
    N.son = N.son.filter(x => m - x < 12).concat(m);
    if (N.son.length >= 3) { C100(g, "plot", 7); s += " " + _t("Ama saray artık senden korkuyor."); if (N.son.length === 3) logEv(g, _t("Padişahın gazabı"), _t("Bir yılda üç daire gazaba uğradı. Sarayda herkes alçak sesle konuşuyor."), "hukumdar", ["osm"]); }
  }
  return s;
}

// ============================================================ sahneler (400 × 200)
const W = 400, H = 200;
const kut = (c, r, x, y, w, h) => { c.fillStyle = r; c.fillRect(x, y, w, h); };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, a, b, q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
let MV = "";   // mevsim (2.35): "kis" | "guz" | "" — daireCiz her karede yazar
function dusen(c, t, n) {   // kar taneleri ya da güz yaprakları, insanların önünde
  for (let i = 0; i < (MV === "kis" ? n : Math.ceil(n / 5)); i++) { const s = 0.6 + (i * 0.37 % 1) * 0.8, x = ((i * 0.7549 + Math.sin(t * 0.6 * s + i) * 0.03 + 1) % 1) * W, y = ((i * 0.618 + t * 0.06 * s) % 1) * H;
    if (MV === "kis") oval(c, "rgba(255,255,255,.9)", x, y, 1 + s * 0.8, 1 + s * 0.8); else oval(c, ["#c8542a", "#e0a03a", "#a8702c"][i % 3], x, y, 3.6, 1.6 * Math.abs(Math.cos(t * 1.8 + i)) + 0.6, t * 0.9 + i); }
}
const DIS = new Set(["harem", "ocak", "tersane", "hassa", "adalet", "saadet", "selam", "humayun", "yali"]);
export const daireSahne = id => !!ODA[id];
DAIRE.ciz = daireCiz; DAIRE.salon = HALLS;   // dokun.js (oda gezme, oda sırları) buradan alır
// tepki: { tur, at } — ihsanda altın yağar ve herkes sıçrar; gazapta oda kararır, herkes eğilir
export function daireCiz(c, w, h, t, id, tepki, now, g = null) {
  const D = ODA[id]; if (!D) return; const s = Math.max(w / W, h / H), u = tepki ? (now - tepki.at) / 1000 : 9, ih = tepki && tepki.tur === "ihsan" && u < 2.4, gz = tepki && tepki.tur === "gazap" && u < 2.4; let n = 0;
  c.save(); c.translate((w - W * s) / 2, h - H * s); if (gz && u < 0.5 && !azHareket()) c.translate(Math.sin(u * 70) * 4 * (1 - u * 2), 0); c.scale(s, s);
  dokBas(id); MV = disMevsim(g); const dis = MV && DIS.has(id);
  const ele = (o, x, y, b) => o.el && typeof o.el !== "string" ? { ...o, armTo: [(o.el[0] - x) * (o.dir || 1) / b, (o.el[1] - y) / b], el: null } : o;   // el: tuttuğu aletin resimdeki yeri
  const P = (x, y, b, o = {}, dx = 0) => { const i = n++, dk = dokKisi(x + dx, y, b); o = ele(o, x, y, b);
    if (yavasKademe() && !ih && !gz && !dk && !dx && !o.armTo && o.act !== "walk") return seyrek(c, "da-" + i, x, y, [b * 0.7, b * 1.3, b * 0.7, b * 0.14], id + i, c => person(c, 0, 0, b, { t: t + i * 1.3, seed: i * 2.1, ...o }), 110);   // yavaş telefonda duranlar seyrek çizilir
    person(c, x + dx, y + (dk ? dk.dy || 0 : 0) - (ih ? Math.abs(Math.sin(u * 7 + i)) * 9 * k01(2.4 - u) : 0), b, { t: t + i * 1.3, seed: i * 2.1, ...o, ...((gz && u > 0.15) || (dk && dk.eg) ? { act: "bend" } : {}) }); };
  // oturan: ihsanda hafifçe doğrulur, gazapta ve selamda öne eğilir. Boyu ayaktakilere göre: başları aynı büyüklükte dursun
  const O = (x, y, b, o = {}) => { b *= o.eller ? 0.95 : 0.9; const i = n++, dk = dokKisi(x, y, b * 0.86), eg = (gz && u > 0.15) || (dk && dk.eg), dy = (dk ? (dk.dy || 0) * 0.4 : 0) - (ih ? Math.abs(Math.sin(u * 7 + i)) * 4 * k01(2.4 - u) : 0), mk = o.cushion === false ? y : y - b * 0.026, oo = { t: t + i * 1.3, seed: i * 2.1 + x, ...o, ...(o.eller ? { tut: [[(o.eller[0][0] - x) / b, (o.eller[0][1] - mk) / b], [(o.eller[1][0] - x) / b, (o.eller[1][1] - mk) / b], o.eller[2] || "rest", o.eller[3] || "fist"], eller: null } : {}) };
    if (!dy && !eg && (!o.eller || yavasKademe())) return seyrek(c, "do-" + i, x, y, [b * 0.6, b * 1.15, b * 0.6, b * 0.14], id + i, c => seated(c, 0, 0, b, oo), yavasKademe() ? 110 : 66);
    c.save(); c.translate(x, y + dy); if (eg) { c.transform(1, 0, 0, 0.9, 0, 0); } seated(c, 0, 0, b, oo); c.restore(); };
  sabit(c, "oda-" + id + MV, W, H, k => D.dur(k, MV)); c.lineJoin = c.lineCap = "round"; D.canli(c, t, P, O, MV); if (D.on) sabit(c, "oda-" + id + "-on" + MV, W, H, k => D.on(k, MV));
  if (dis) dusen(c, t, 46);
  dokCiz(c, s, id, g);
  if (ih) for (let i = 0; i < 40; i++) { const v = u * 1.1 - rnd(i) * 0.9; if (v > 0 && v < 1) oval(c, i % 3 ? "#f6cc4a" : "#fff2b8", rnd(i + 50) * W, v * v * 190, 5 * Math.abs(Math.cos(now / 90 + i)) + 1, 5); }
  if (gz) { c.fillStyle = `rgba(60,0,4,${0.5 * k01(2.4 - u)})`; c.fillRect(0, 0, W, H); if (u < 0.22 && !azHareket()) { c.fillStyle = "rgba(255,240,210,.55)"; c.fillRect(0, 0, W, H); ciz(c, "#fff8e0", 4, [[230, -4], [206, 44], [232, 56], [196, 120]]); } }
  c.restore();
}
