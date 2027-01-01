// Tophane (2.3, resim 2.74: tophaneart.js): dökümhane. Ocaktaki kızgın potayı topa, tüfeğe, gemi modeline ya da haritaya bırakınca o sanat ilerler.
// Körüğe basınca ocak kızar, sıradaki iş ucuzlar. Topa dokununca karşı sırta ateş eder. Kurallar court.js'te (upgradeTech, korukBas).
import { ipucuEl } from "./el.js";
import { katman } from "./katman.js";
import { disari, pencereden } from "./sahnehava.js";
import { seasonOf } from "./mevsim.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { TECH } from "./devlet.js";
import { techCost, techLock, korukVar, atolyeBedel, silahBedel, silahLock } from "./court.js";
import { ATOLYE, AT_MAX, HANGI, SILAH, kademe, atolyeEksik, ensureAt } from "./atolye.js";
import { SILAH_CIZ, silahResim } from "./silahciz.js";
import { bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01 } from "./canli.js";
import { kutu, yildiz } from "./mektepsayfa.js";
import { oval, cokgen, isik } from "./mimari.js";
import { gemiCiz } from "./tersaneart.js";
import * as R from "./tophaneart.js";

const TAU = Math.PI * 2, W = 400, H = 300, ARKA = {};
const U = { m: null, el: null, soz: null, at: {}, sec: "top", ogr: 0, bas: 0, gul: null, delik: [] };
// sayfa ölçüsü (400 × 300): işlerin yeri, dokunma alanı, levhası ve orada konuşan kişinin başı
const IS = ["top", "tufek", "tersane", "bahriye"], YER = { top: [196, 212], tufek: [166, 104], tersane: [330, 236], bahriye: [372, 112] }, ALAN = { top: [148, 160, 236, 270], tufek: [116, 68, 216, 136], tersane: [288, 198, 398, 286], bahriye: [346, 66, 400, 198] }, LEVHA = { top: [240, 265], tufek: [166, 138], tersane: [318, 263], bahriye: [370, 138] };
const POTA = R.POTA.map(v => v / 3), KORUK = [66, 234], USTA = [139, 160], TOPCU = [256, 168], REIS = [374, 156], KIM = { top: TOPCU, tufek: USTA, tersane: REIS, bahriye: REIS }, DOLAP = [118, 16, 216, 66];
const AD = { top: () => _t("Topçuluk"), tufek: () => _t("Tüfek"), tersane: () => _t("Gemi"), bahriye: () => _t("Harita") }, SIM = { top: "kalkan", tufek: "ok", tersane: "gemi", bahriye: "harita" };
function ad(c, yz, x, y, o = {}) { const f = o.f || 11; c.font = `700 ${f}px Mulish, system-ui, sans-serif`; const w = c.measureText(yz).width + 13; x = clamp(x, w / 2 + U.m.sol + 3, U.m.sag - w / 2 - 3); if (o.on) kutu(c, "#ffe08a", x - w / 2 - 1.5, y - 9, w + 3, 18, 9); kutu(c, "rgba(44,8,18,.9)", x - w / 2, y - 7.4, w, 14.8, 7.4); c.fillStyle = "#fff0d0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, x, y + 0.8); return x; }
const de = ([x, y], s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const isAt = (x, y, pay = 0) => { let b = null, m = pay + 0.01; for (const k of IS) { const [x0, y0, x1, y1] = ALAN[k], r = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1)); if (r < m) { m = r; b = k; } } return b; };
const potada = (x, y) => Math.abs(x - POTA[0]) < 21 && y > 160 && y < 218, korukte = (x, y) => x < 92 && y > 196;
const parla = (c, [x, y], p, r0, r1, n = 14) => { isik(c, x, y, 60 * 3, "255,190,90", 0.8 * (1 - p)); for (let i = 0; i < n; i++) { const a = i / n * TAU, r = r0 + p * r1; yildiz(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75, 14 * (1 - p), a, i % 2 ? "#ffe27a" : "#ff9a3a"); } };

export function tophaneCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), az = azHareket(), T = g.court.tech, o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o, gec = k => (now - (U.at[k] || -9e9)) / 1000, altin = g.c.osm.gold, FL = kademe(g, "firin"), S = ensureAt(g).sil, v = korukVar(g); if (az) t = 1.3;
  U.m = { s: o, ox, oy, g, ac, sol: Math.max(0, -ox / o), sag: Math.min(W, (w - ox) / o) }; const kur = (f, k) => { f.save(); f.translate(ox, oy); f.scale(o / k, o / k); }, E = U.el, sur = E && E.mov ? E : null, hd = sur ? isAt(E.x, E.y, 10) : null, mev = seasonOf(g.m).id, mv = disari(g);
  katman(ARKA, c, w, h, [mev, FL, T.tufek || 0, T.top || 0, T.bahriye || 0, SILAH.map(q => S[q.id] != null ? 1 : 0).join("")].join("|"), f => { kur(f, 3); R.salonDur(f, mev, { ocak: FL, tufek: T.tufek || 0, top: T.top || 0, bahriye: T.bahriye || 0, sil(f, i, x, y) { const q = SILAH[i]; if (!q || S[q.id] == null) return; f.save(); f.translate(x, y); f.scale(0.94, 0.94); SILAH_CIZ[q.id](f); f.restore(); } }); f.restore(); });

  kur(c, 3);   // resmin ölçüsünde: dışarısı, ateş, ustalar, top, pota
  pencereden(c, t, mv, R.kapiYol, 690, 90, 310, 470, 26); for (const [x, y, r] of U.delik) { oval(c, "#8f806a", x, y, r * 1.5, r * 1.3); oval(c, "#2a1a10", x, y, r, r * 0.86); }
  const G = U.gul, sn = G ? (now - G.t) / 1000 : 9, uc = 0.42; if (G) { if (sn < uc && G.top) { const [x, y, r] = R.ucusYeri(T.top, G.hx, G.hy, sn / uc); oval(c, "#1a1416", x, y, r, r); } if (sn >= uc) { if (!G.ok) { G.ok = 1; U.delik.push([G.hx, G.hy, G.top ? 6 : 2.4]); if (U.delik.length > 9) U.delik.shift(); sound("stone"); } const q = k01((sn - uc) / 1.1), e = G.top ? 1 : 0.45; if (q < 1) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; oval(c, `rgba(214,196,166,${0.6 * (1 - q)})`, G.hx + Math.cos(a) * q * 30 * e, G.hy + Math.sin(a) * q * 20 * e - q * 12 * e, (5 + q * 12) * e, (4 + q * 9) * e); } } if (sn > 2.7) U.gul = null; }
  const kb = gec("koruk"), bs = kb < 0.45 ? Math.sin(kb / 0.45 * Math.PI) : 0, kz = clamp((g.court.koruk ? 0.9 : U.bas / 7) + bs * 0.25, 0, 1.1), nefes = az ? 0.4 : 0.42 + 0.16 * Math.sin(t * 1.1); R.atesCiz(c, FL, t, kz); { const p = gec("buyu"); if (p < 2.6) parla(c, [174, 440], p / 2.6, 60, 150, 20); }
  R.tufekciCiz(c, t, G && !G.top && sn < 0.9 ? 1 : 0, T.tufek || 0); if (G && !G.top) R.atesle(c, R.TUFEKAGZI[0], R.TUFEKAGZI[1], -1.9, 54, sn, 3);
  const Z = U.soz, der = k => !!Z && Z.x === k[0] && Z.y === k[1]; R.reisCiz(c, t, der(REIS)); R.haritaTezgah(c, T.bahriye || 0); if (T.bahriye > 1) R.ibre(c, t);
  if (v) isik(c, KORUK[0] * 3, KORUK[1] * 3, 150, "255,226,130", 0.3 + 0.16 * Math.sin(t * 4)); if (FL > 1) R.korukCiz(c, 1, 1 - nefes); const ek = clamp(nefes + 0.3 - bs * 0.72, 0, 1), el = R.korukCiz(c, 0, ek); R.cirakCiz(c, t, el, bs);
  // pota: evinde asılı, taşınırken elde, dökerken kalıbın başında, dönünce oluktan dolar
  let dk = null; for (const k of IS) { const p = gec("k" + k); if (p < 3 && (!dk || p < dk.p)) dk = { k, p }; } const evde = !sur && !(dk && dk.p < 1.5), ev = [R.POTA[0] + (az ? 0 : Math.sin(t * 0.9) * 1.6), R.POTA[1]];
  R.ustaCiz(c, t, evde && !(dk && dk.p < 2.6), der(USTA)); if (evde) { const dol = dk ? k01((dk.p - 1.5) / 1.2) : 1; if (dol < 1) R.akis(c, R.OLUK, [ev[0] - 3, ev[1] - 24], t, 0.9); R.potaCiz(c, ev[0], ev[1], t, 0, dol); }
  R.topDur(c, T.top || 0, G && G.top ? 0.3 * Math.exp(-sn * 3.4) * k01(sn / 0.05) : 0); if (G && G.top) { const [x, y] = R.agiz(T.top); R.atesle(c, x, y, R.ACI(T.top), T.top === 2 ? 190 : 150, sn); } R.topcuCiz(c, t, G && G.top && sn < 0.7 ? 1 : 0, der(TOPCU));
  R.gemiTezgah(c, T.tersane || 0, (f, x, y, s) => gemiCiz(f, x, y, T.tersane > 2 ? s * 0.92 : s, 1.3, ["", "kad", "mav", "kal"][T.tersane], 1, { kara: true, model: true }));
  { const p = gec("silah"); if (p < 2.4 && U.sonSilah) { const [x, y] = R.sergiYeri(SILAH.findIndex(q => q.id === U.sonSilah)); isik(c, x, y, 90, "255,226,130", 0.9 * (1 - p / 2.4)); } }
  for (const k of IS) { const p = gec("k" + k), [x, y] = YER[k]; if (sur) isik(c, x * 3, y * 3, 150, techLock(g, k) ? "110,50,40" : "255,232,140", hd === k ? 0.7 : 0.26 + 0.1 * Math.sin(t * 5)); if (p > 0.5 && p < 2.6) parla(c, [x * 3, y * 3], (p - 0.5) / 2.1, 30, 110); }
  if (dk && dk.p < 1.5 && !sur) { const D = R.DOKUM[dk.k], a = 0.95 * k01(dk.p / 0.35) * (1 - k01((dk.p - 0.95) / 0.2)), d = R.DUDAK(a), y0 = [D[0] - R.DUDAK(0.95)[0], D[1] - 44 - R.DUDAK(0.95)[1]], q = k01((dk.p - 1.1) / 0.4), x = y0[0] + (ev[0] - y0[0]) * q, y = y0[1] + (ev[1] - y0[1]) * q; if (a > 0.7) R.akis(c, [x + d[0], y + d[1]], D, t, 1); R.potaCiz(c, x, y, t, a, 1 - k01(dk.p / 1.1)); }
  if (sur) R.potaCiz(c, clamp(E.x * 3, 30, 1170), clamp(E.y * 3, 150, 840), t, 0, 1); c.restore();

  kur(c, 1);   // sayfa ölçüsünde: levhalar, yıldızlar, ipucu, söz
  if (v || U.bas) for (let i = 0; i < 6; i++) oval(c, i < U.bas ? "#ffb03a" : "rgba(30,10,4,.75)", KORUK[0] - 28 + i * 11, 268, 4, 4); ad(c, g.court.koruk ? _t("Ocak kızgın: %15 ucuz") : v ? _t("Körüğe bas") : _t("Körük"), KORUK[0], 281, { f: 10, on: v });
  for (const k of IS) { const [x, y] = LEVHA[k], lv = T[k] || 0, mx = lv >= TECH[k].max, ucuz = !techLock(g, k) && altin >= techCost(g, k), X = ad(c, AD[k](), x, y, { f: 11, on: U.sec === k || hd === k }); for (let i = 0; i < TECH[k].max; i++) yildiz(c, X - 12 + i * 12, y + 13, 4.8, -Math.PI / 2, i < lv ? "#ffd860" : "rgba(20,6,4,.7)"); if (!mx && ucuz && !sur) { const n = Math.sin(t * 3 + x) * 2; cokgen(c, "#ffdf5a", [[X - 5, y - 20 + n], [X + 5, y - 20 + n], [X, y - 13 + n]]); } }
  if (!U.ogr && !E) { const k = IS.find(q => !techLock(g, q) && altin >= techCost(g, q)); if (k) { const [bx, by] = YER[k], u = (t * 0.32) % 1, q = k01(u * 1.3), x = POTA[0] + (bx - POTA[0]) * q, y = POTA[1] + (by - 10 - POTA[1]) * q; c.globalAlpha = Math.sin(u * Math.PI); ipucuEl(c, x, y); oval(c, "rgba(255,230,150,.6)", x - 3, y - 7, 8, 8); c.globalAlpha = 1; } }
  if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, clamp(Z.x, U.m.sol + 16, U.m.sag - 16), Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.tf) { cv.dataset.tf = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, pota: potada(x, y) }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.pota && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { E.mov = 1; U.ogr = 1; sound("ates"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { ac: B } = U.m; if (!E.mov) return dokun(x, y); const k = isAt(x, y, 10); if (k) return B("tf-ver", k); sound("wood"); }); }
}
function dokun(x, y) {
  const { g, ac } = U.m, now = performance.now(), T = g.court.tech; if (korukte(x, y)) { U.at.koruk = now; sound("yel"); titre(12); if (!korukVar(g)) return g.court.koruk ? de(USTA, _t("Ocak zaten kızgın. Potayı kullan!")) : undefined; if (++U.bas >= 6) { U.bas = 0; return ac("tf-ver", "koruk"); } return; }
  if (potada(x, y)) { sound("ates"); return de(USTA, _t("Kızgın tunç. Bir işin üstüne götür.")); }
  const k = isAt(x, y); if (!k) { if (x < 116 && y > 66) { sound("ates"); return de(USTA, _t("Ocak hiç sönmez, hünkârım.")); } const [x0, y0, x1, y1] = DOLAP; if (x > x0 && x < x1 && y > y0 && y < y1) ac("tf-ver", "sec:silah"); return; }
  if (k !== U.sec) ac("tf-ver", "sec:" + k); const ek = atolyeEksik(g, k); if (ek) { de(KIM[k], _t`${ATOLYE[HANGI[k]].n()} küçük kalıyor, hünkârım. Önce onu büyütelim.`); if (!T[k] || k === "tersane" || k === "bahriye") return sound("wood"); } if (!T[k]) { sound("wood"); return de(KIM[k], techLock(g, k) || _t("Potayı getirin, başlayalım!")); }
  if (k === "top" || k === "tufek") { if (U.gul) return; const top = k === "top"; U.gul = { t: now, top, hx: R.HEDEF[0] - 20 + Math.random() * 40, hy: R.HEDEF[1] - 14 + Math.random() * 28 }; sound(top ? "hit" : "bow"); return titre(top ? [30, 40, 20] : 14); }
  sound(k === "tersane" ? "pour" : "page"); if (k === "bahriye") de(REIS, T.bahriye > 2 ? _t("Piri Reis'in çizdiği kıyılar, hünkârım.") : _t("Yıldızlar yolu gösterir."));
}

// atölye şeridi: kademe, adı ve büyütme düğmesi
function serit(g, k, vurgu) {
  const A = ATOLYE[k], lv = kademe(g, k), son = lv >= AT_MAX, f = atolyeBedel(g, k), yok = g.c.osm.gold < f;
  return `<div class="at-s${vurgu ? " iste" : ""}"><span class="at-a">${simgeSvg(A.sim)}<b>${esc(A.kat[lv - 1]())}</b><i role="img" aria-label="${esc(_t`Kademe ${lv} / ${AT_MAX}`)}">${Array.from({ length: AT_MAX }, (_, i) => `<s class="${i < lv ? "on" : ""}"></s>`).join("")}</i></span>${son ? `<em>${esc(_t("En büyük"))}</em>` : `<button type="button" class="al-d${vurgu ? " ana" : ""}" data-rw="tf-ver" data-arg="buyut:${k}"${yok ? " disabled" : ""}><b>${esc(A.buyut())}</b><u>${sayi(f)}</u></button>`}</div>`;
}
function silahListe(g) {
  const S = ensureAt(g).sil, lv = kademe(g, "firin");
  return `<div class="al-k sl">${serit(g, "firin", 0)}<ul>${SILAH.map(q => { const ok = S[q.id] != null, lk = ok ? null : silahLock(g, q.id), f = silahBedel(g, q.id), yok = g.c.osm.gold < f; return `<li class="${ok ? "ok" : lk ? "kilitli" : ""}"><img src="${silahResim(q.id)}" alt=""><span><b>${esc(q.n())}</b><small>${esc(q.d())}</small></span>${ok ? `<em>${simgeSvg("yildiz")}${esc(_t("Yapıldı"))}</em>` : lk ? `<em>${simgeSvg("kilit")}${esc(lv < q.f ? _t`Fırın ${q.f}` : lk)}</em>` : `<button type="button" class="al-d ana" data-rw="tf-ver" data-arg="silah:${q.id}"${yok ? " disabled" : ""}><b>${esc(_t("Yapılsın"))}</b><u>${sayi(f)}</u></button>`}</li>`; }).join("")}</ul></div>`;
}
export function tophaneSayfa(g) {
  const sl = U.sec === "silah", k = sl ? "top" : U.sec, X = TECH[k], T = g.court.tech, lv = T[k] || 0, ek = atolyeEksik(g, k), lk = techLock(g, k), mx = lv >= X.max, f = techCost(g, k), yok = g.c.osm.gold < f;
  return `<div class="im al tf"><div class="im-l"><canvas id="tf-cv" aria-label="${esc(_t("Tophane"))}"></canvas></div><div class="im-r">
    <div class="tf-l" role="group" aria-label="${esc(_t("Sanatlar"))}">${[...IS, "silah"].map(q => `<button type="button" class="${q === U.sec ? "on" : ""}" aria-pressed="${q === U.sec}" data-rw="tf-ver" data-arg="sec:${q}">${simgeSvg(q === "silah" ? "kilic" : SIM[q])}<b>${esc(q === "silah" ? _t("Silah") : AD[q]())}</b></button>`).join("")}</div>
    ${sl ? silahListe(g) : `<div class="al-k"><b class="al-b">${esc(X.name)}</b><ol class="tf-b">${X.levels.map((a, i) => `<li class="${i < lv ? "ok" : i === lv ? "su" : ""}">${simgeSvg(i < lv ? "yildiz" : i === lv && !lk ? "cekic" : "kilit")}<span>${esc(a)}</span></li>`).join("")}</ol>
      <p class="cz-r">${esc(ek && !mx ? _t`${X.levels[lv]} için önce atölye büyümeli (${ek.lv}. kademe).` : X.info)}</p>${mx || ek ? "" : `<div class="al-ds"><button type="button" class="al-d ana" data-rw="tf-ver" data-arg="${k}"${lk || yok ? " disabled" : ""}>${simgeSvg(lk ? "kilit" : "cekic")}<b>${esc(lk || _t("Döküme başla"))}</b>${lk ? "" : `<u>${sayi(f)}</u>`}</button></div>`}${serit(g, HANGI[k], ek && !mx)}</div>`}
    <div class="al-k"><div class="al-ds"><button type="button" class="al-d ey-df" data-rw="tech-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
  </div></div>`;
}
export const tophaneTut = () => !!(U.el && U.el.mov);
export const tophaneBirak = () => { U.el = null; U.soz = null; };
export const tophaneSec = k => { U.sec = k; };
export function atolyeOldu(k) { U.at.buyu = performance.now(); de(USTA, _t`${ATOLYE[k].n()} büyüdü, hünkârım. Artık yeni işler yapabiliriz!`); }
export function silahOldu(id) { U.sonSilah = id; U.at.silah = performance.now(); de(USTA, _t("İlki sizin için, hünkârım. Duvara astık.")); }
export function tophaneOldu(k) { if (k === "koruk") return de(USTA, _t("Ocak kızdı! Sıradaki iş ucuz.")); U.sec = k; U.at["k" + k] = performance.now(); }
window.__tf = { U, YER, POTA, KORUK, OCAK: [58, 130], DOLAP };
