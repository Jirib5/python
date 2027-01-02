// Padişahlık atlası (2.75): "Harita" düğmesinin açtığı 3B ekran. Beş devletin adası, İstanbul kasabası, üç gelişim ve sağ panel.
// Kural yazmaz: sur, ambar ve saray kademesi, bedel, süre, ilişki oyunun kaydından okunur; iş ve elçi düğmeleri em ile oyunun kendi emirlerini çağırır.
// Sahne uc/atlas3.js'te, resimler atlas/ klasöründe; ikisi de yalnız bu ekran ilk açılınca iner. Açılamazsa cihanharita.js düz haritayı gösterir.
import { _t, yuzde } from "./i18n.js";
import { sound } from "./audio.js";
import { simgeSvg } from "./simge.js";
import { azHareket } from "./canli.js";
import { ucAl, ucHata, ucYavasSoz } from "./ucyukle.js";
import { COUNTRIES, PROV } from "./world.js";
import { atWar, allied, tradeWith, ownedBy, armyTotal, fleetTotal, income, upkeep, power, monthIdx, dateStr, fmtN } from "./realm.js";
import { ensureMev, ambarCap, seasonOf } from "./mevsim.js";
import { ensureIm, DUZ, duzCost, duzMo, ayYaz } from "./imar.js";
import { scaledCost } from "./court.js";
import { num1 } from "./util.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sik = (v, a, b) => Math.min(b, Math.max(a, v)), VERI = "1", yol = a => `./atlas/${a}.webp?v=${VERI}`;
const TUGLA = '<svg class="sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4h9v4H2zM13 4h9v4h-9zM2 10h4v4H2zM8 10h8v4H8zM18 10h4v4h-4zM2 16h9v4H2zM13 16h9v4h-9z" fill="currentColor"/></svg>';
const im = a => a === "tugla" ? TUGLA : simgeSvg(a);
// ---- yerler: atlas ve kasaba resimlerinin pikselinden sahne birimine
const O = 1.72, AX = 990, AY = 455, KAY = { hab: [14, -92], kir: [112, -112], ven: [6, 92], saf: [34, 92] }, RES = { hab: "viy", kir: "kir", ven: "ven", saf: "saf" };
const A = (d, x, y) => [(x + KAY[d][0] - AX) * O / 100, (y + KAY[d][1] - AY) * O / 100], K = (x, y) => [(x - 960) / 100, (y - 540) / 100];
const DEV = {
  osm: { yer: [0, .2], r: 8.4, et: K(960, -30) },
  hab: { kim: "habsburg", yer: A("hab", 400, 205), r: 6, et: A("hab", 560, 20), en: 13, boy: 7.4, yol: [A("hab", 560, 300), K(600, 250), [.6, -1]] },
  kir: { kim: "kirim", yer: A("kir", 1540, 240), r: 6, et: A("kir", 1545, 30), en: 13, boy: 7.4, yol: [A("kir", 1420, 300), K(1390, 300), [-.5, -1]] },
  ven: { kim: "venedik", yer: A("ven", 392, 765), r: 6.6, et: A("ven", 480, 610), en: 14, boy: 7.6, yol: [A("ven", 600, 660), K(740, 790), [.5, .5]] },
  saf: { kim: "safevi", yer: A("saf", 1565, 820), r: 6.6, et: A("saf", 1480, 628), en: 14, boy: 8.2, yol: [A("saf", 1480, 690), K(1240, 740), [.4, .2]] },
};
const HAL = { savas: ["kilic", "#ff8a58", () => _t("Savaşta")], dost: ["kalkan", "#a9da7d", () => _t("Müttefik")], ticaret: ["gemi", "#ffffff", () => _t("Ticaret")], tarafsiz: ["terazi", "#f6dd96", () => _t("Tarafsız")] };
const ALAN = {
  sur: { ad: () => _t("Surlar"), s: "tugla", yer: K(480, 452), et: K(480, 322), r: 2.1, en: 7.4, boy: 4.3 },
  hasat: { ad: () => _t("Hasat ve ambar"), s: "basak", yer: K(1480, 385), et: K(1480, 232), r: 2.3, en: 7.8, boy: 4.5 },
  saray: { ad: () => _t("Saray"), s: "tac", yer: K(960, 672), et: K(960, 512), r: 2.6, en: 8.6, boy: 5 },
};
// ---- kaydı okuyan ince katman
const BAS = COUNTRIES.osm.cap;
// Kuşatma altındaki bir şehrin suru: realm.js'teki kuşatma sayısı (0–1) hasarın ta kendisidir. Kuşatan çekilince ya da yardım gelince her ay dörtte bir iner: bu da onarımdır.
export function surHal(g, p) {
  const s = g.siege[p]; if (!s) return null; const own = g.owner[p], L = g.armies.filter(a => a.p === p && !a.ship), onarim = !L.some(a => atWar(g, a.o, own)) || L.some(a => a.o === own || allied(g, a.o, own));
  const h = sik(s.prog, 0, 1); return { h, onarim, by: s.by, ay: Math.max(1, Math.ceil(s.prog / .25)), ad: onarim ? _t("Onarılıyor") : h >= .5 ? _t("Gedik açıldı") : h >= .2 ? _t("Duvar çatladı") : _t("Kuşatma altında") };
}
const surAy = f => Math.round(1 / ((0.55 - Math.min(5.9, f + 1) * 0.08) * 0.8));   // realm.js kuşatma kuralının büyük orduya karşı ortalaması (yalnız gösterim)
export function gelisim(g, a) {
  if (a === "sur") {
    const f = g.fort[BAS] || 0, b = 30 * (f + 1), son = f >= 4, yok = g.owner[BAS] !== "osm";
    return { kd: f, max: 4, gor: f >= 4 ? 3 : f >= 2 ? 2 : 1, sgor: f + 1 >= 4 ? 3 : f + 1 >= 2 ? 2 : 1, son, hal: yok ? null : surHal(g, BAS), bedel: b, ay: 0, engel: yok ? _t("İstanbul elinde değil") : "", soz: [_t("Basit bir duvar."), _t("Alçak taş duvar."), _t("Taş duvar ve kuleler."), _t("Kalın taş duvar ve dört kule."), _t("Topa dayanıklı burçlar, hendek ve top yerleri.")],
      deg: [["kalkan", _t("Kuşatmaya dayanma"), ayYaz(surAy(f)), ayYaz(surAy(f + 1))]] };
  }
  if (a === "hasat") {
    const M = ensureMev(g), l = M.lvl, c = ambarCap(M) * 10;
    return { kd: l, max: 2, gor: l + 1, sgor: l + 2, son: l >= 2, bedel: scaledCost(g, 25 + l * 15), ay: 0, engel: "", soz: [_t("Küçük tarla ve tek kulübe."), _t("Geniş tarlalar ve büyük ambar."), _t("Su yolları, değirmen ve taş ambarlar.")],
      deg: [["sandik", _t("Ambar sınırı"), fmtN(c), fmtN(c + 60)], ["basak", _t("Hasat bereketi"), "+" + yuzde(l * 5), "+" + yuzde((l + 1) * 5)]] };
  }
  const D = ensureIm(g).duz, l = D.saray, is = D.is.saray, n = monthIdx(g);
  return { kd: l, max: 3, gor: [1, 2, 2, 3][l], sgor: [1, 2, 2, 3][Math.min(3, l + 1)], res: [l, Math.min(3, l + 1)].map(x => ["saray1_k", "saray2_k", "saray2y_k", "saray3_k"][x]), son: l >= 3, bedel: duzCost(g, "saray"), ay: duzMo(g, "saray"), engel: "", ad: DUZ.saray.l[l](), sad: l < 3 ? DUZ.saray.l[l + 1]() : "", is: is ? { o: sik((n - is.s) / Math.max(1, is.e - is.s), 0, 1), kalan: Math.max(1, is.e - n) } : null,
    soz: [_t("Duvar içinde tek köşk."), _t("Avlulu saray, kule ve mutfak."), _t("Kubbeler altın yaldızla kaplı."), _t("Büyük kubbeli köşk, uzun mutfaklar ve bahçe.")], deg: [["yildiz", _t("Şan"), "", "+" + 6 * (l + 1)], ["terazi", _t("Düzen"), "", "+2"]] };
}
export const halOf = (g, c) => !g.c[c] || !g.c[c].alive ? null : atWar(g, "osm", c) ? "savas" : allied(g, "osm", c) ? "dost" : tradeWith(g, "osm", c) ? "ticaret" : "tarafsiz";

// ---- durum
const V = { acik: false }; let sonGor = null;   // sonGor: bu oturumda en son görülen kademeler; yükselen yapı gözünün önünde kurulsun (kayda yazılmaz)
export const atlasAcik = () => V.acik;
const q = s => V.kok.querySelector(s);
const bak = (k, m, y) => `<span class="atl-bak" role="img" aria-label="${k}/${m}">${Array.from({ length: m }, (_, i) => `<i class="${i < k ? "d" : i === k && y ? "y" : ""}"></i>`).join("")}</span>`;
const kemer = (r, c = "", alt = "") => `<div class="atl-kem ${c}"><img src="${yol(r)}" alt="${esc(alt)}"></div>`;
const dug = (k, arg, ic, ad, o = {}) => `<button type="button" class="atl-d ${o.c || ""}" data-atl="${k}" data-arg="${arg}"${o.kapali ? " disabled" : ""}>${im(ic)}<span>${esc(ad)}</span>${o.bd ? `<em>${simgeSvg("kese")}${fmtN(o.bd)}</em>` : ""}</button>`;
const surHtml = h => `<div class="atl-is atl-sh${h.onarim ? " on" : ""}"><span>${simgeSvg(h.onarim ? "cekic" : "kilic")}${esc(h.ad)}</span><b>${h.onarim ? esc(_t`${h.ay} ay kaldı`) : esc(COUNTRIES[h.by].short)}</b><i style="--d:${Math.round((1 - h.h) * 100)}%"></i><small>${esc(_t`Sur ${yuzde(Math.round((1 - h.h) * 100))} sağlam`)}</small></div>`;
const isHtml = s => `<div class="atl-is"><span>${esc(_t("Saray yapılıyor"))}</span><b>${esc(_t`${s.is.kalan} ay kaldı`)}</b><i style="--d:${Math.max(4, s.is.o * 100)}%"></i></div>`;

function panel() {
  const g = V.g, { t, sec } = V.gor, p = q(".atl-pan"); let h;
  if (t === "alan") {
    const s = gelisim(g, sec), v = ALAN[sec]; s.res = s.res || [sec + s.gor + "_k", sec + s.sgor + "_k"]; const az = !s.son && g.c.osm.gold < s.bedel;
    h = `<h2>${esc(v.ad())}</h2><div class="atl-sub">${s.ad ? esc(s.ad) : ""}${bak(s.kd, s.max, s.is)}</div>`;
    if (s.hal) h += surHtml(s.hal);
    h += s.son ? `${kemer(sec + "3_k", "man")}<p>${esc(s.soz[s.soz.length - 1])}</p>`
      : `${s.res[0] === s.res[1] ? kemer(s.res[1], "man") : `<div class="atl-iki"><div>${kemer(s.res[0])}<small>${esc(_t("Şimdi"))}</small></div><div>${kemer(s.res[1])}<b>${esc(s.sad || _t("Sonra"))}</b></div></div>`}<p>${esc(s.soz[s.kd + 1])}</p>
      <div class="atl-uc"><div>${simgeSvg("kese")}<b>${fmtN(s.bedel)}</b><small>${esc(_t("bin altın"))}</small></div><div>${simgeSvg("kumsaati")}<b>${esc(s.ay ? ayYaz(s.ay) : _t("Hemen"))}</b><small>${esc(_t("Süre"))}</small></div></div>
      ${s.deg.map(([ic, n, e, y]) => `<div class="atl-deg">${im(ic)}<span>${esc(n)}</span>${e ? `<u>${esc(e)}</u>→` : ""}<b>${esc(y)}</b></div>`).join("")}`;
    if (s.is) h += isHtml(s);
    h += dug("yap", sec, "cekic", s.son ? _t("En üst kademe") : s.is ? _t("Yapılıyor") : s.engel ? s.engel : az ? _t("Altın yetmiyor") : _t("Yaptır"), { c: "son1", kapali: s.son || s.is || s.engel || az || V.mesgul });
  } else if (sec === "osm") {
    const net = Math.round(income(g, "osm") - upkeep(g, "osm")), sr = gelisim(g, "saray"), surH = gelisim(g, "sur").hal, ky = [["kapi", ownedBy(g, "osm").length, _t("Şehir")], ["kilic", fmtN(armyTotal(g, "osm")), _t("Asker")], ["gemi", fleetTotal(g, "osm"), _t("Gemi")], ["kese", (net < 0 ? "−" : "+") + fmtN(Math.abs(net)), _t("Aylık")]];
    h = `${kemer("istanbul", "man", PROV[BAS].name)}<h2>${esc(COUNTRIES.osm.name)}</h2><div class="atl-dort">${ky.map(x => `<div>${simgeSvg(x[0])}<b>${esc(x[1])}</b><small>${esc(x[2])}</small></div>`).join("")}</div>
    <div>${Object.entries(ALAN).map(([a, v]) => { const s = gelisim(g, a); return `<button type="button" class="atl-sat" data-atl="alan" data-arg="${a}">${im(v.s)}<b>${esc(v.ad())}</b>${bak(s.kd, s.max, s.is)}<svg class="sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4"/></svg></button>`; }).join("")}</div>${surH ? surHtml(surH) : ""}${sr.is ? isHtml(sr) : ""}
    ${t === "kasaba" ? "" : dug("git", "kasaba", "kapi", _t("Kasabaya gir"), { c: "t son1" })}`;
  } else {
    const c = COUNTRIES[sec], C = g.c[sec], hal = halOf(g, sec);
    if (!hal) h = `<h2>${esc(c.name)}</h2><p>${esc(_t("Bu devlet artık yok."))} ${esc(PROV[c.cap].name)}: ${esc((COUNTRIES[g.owner[c.cap]] || COUNTRIES.reb).name)}</p>${dug("sehir", sec, "harita", _t("Şehirlerini gör"), { c: "t son1" })}`;
    else {
      const rel = Math.round(C.rel.osm || 0), r = power(g, sec) / Math.max(1, power(g, "osm")), tr = tradeWith(g, "osm", sec), at = (C.truce.osm || 0) > monthIdx(g), H = HAL[hal];
      const ky = [[_t("Gücü"), r > 1.3 ? _t("üstün") : r < .75 ? _t("zayıf") : _t("denk")], [_t("Şehir"), ownedBy(g, sec).length], tr ? [_t("Ticaret"), _t`ayda +${num1(tr.amt)}`] : null, at ? [_t("Ateşkes"), ayYaz(C.truce.osm - monthIdx(g))] : null].filter(Boolean);
      h = `<div class="atl-kisi">${kemer(DEV[sec].kim, "", c.short)}<div><h2>${esc(c.name)}</h2><small>${esc(c.title)} ${esc(C.ruler[0])}</small><span class="atl-hal" style="color:${H[1]}">${simgeSvg(H[0])}${esc(H[2]())}</span></div></div>
      <div class="atl-ilis" style="--d:${sik((rel + 100) / 2, 0, 100)}%"><b>${rel > 0 ? "+" : ""}${rel}</b><small>${esc(_t("Düşman"))}</small><small>${esc(_t("Dost"))}</small></div>
      <div class="atl-bil">${ky.map(x => `<div>${esc(x[0])}<b>${esc(x[1])}</b></div>`).join("")}</div>
      <div class="son1 atl-isler">${hal === "savas" ? dug("dis", "peace", "parmak", _t("Barış")) + dug("dis", "tribute", "kese", _t("Haraç iste"))
        : dug("dis", "gift", "hediye", _t("Hediye"), { bd: 25, kapali: g.c.osm.gold < 25 }) + (tr ? "" : dug("dis", "trade", "gemi", _t("Ticaret"), { kapali: rel < 20 })) + (hal === "dost" ? "" : dug("dis", "ally", "kalkan", _t("İttifak"))) + dug("dis", "war", "kilic", _t("Savaş"), { c: "k" })}${dug("sehir", sec, "harita", _t("Şehirleri"), { c: "t" })}</div>
      ${hal !== "savas" && !tr && rel < 20 ? `<small class="atl-not">${esc(_t`Ticaret için ilişki 20 olmalı, şimdi ${rel}.`)}</small>` : ""}`;
    }
  }
  if (p.dataset.h !== h) { p.dataset.h = h; p.innerHTML = h; if (V.pk !== t + sec) p.scrollTop = 0; } V.pk = t + sec;
}
function ust() {
  const g = V.g, M = ensureMev(g);
  q(".atl-ust").innerHTML = `<b class="atl-ad">${esc(_t("Atlas"))}</b><span title="${esc(_t("Hazine"))}">${simgeSvg("kese")}<b>${fmtN(g.c.osm.gold)}</b></span><span title="${esc(_t("Ambar"))}">${simgeSvg("basak")}<b>${fmtN(Math.round(M.ambar * 10))}</b><i>/${fmtN(ambarCap(M) * 10)}</i></span><span title="${esc(_t("Düzen"))}">${simgeSvg("terazi")}<b>${Math.round(g.court.nizam)}</b></span><span class="atl-tar">${esc(dateStr(g))}</span>`;
}
function etYaz() {
  const g = V.g;
  for (const a in V.et) { const e = V.et[a], d = e.g === "atlas"; const sh = a === "osm" || a === "sur" ? gelisim(g, "sur").hal : null, h = (d ? esc(COUNTRIES[a].short) : esc(ALAN[a].ad()) + (s => bak(s.kd, s.max, s.is))(gelisim(g, a))) + (sh ? simgeSvg(sh.onarim ? "cekic" : "kilic") : ""); e.b.classList.toggle("sav", !!sh && !sh.onarim); if (e.h !== h) { e.h = h; e.b.innerHTML = h; } e.b.classList.toggle("on", V.gor.sec === a); if (d && a !== "osm") e.b.classList.toggle("yok", !halOf(g, a)); }
}
// ---- devletler arası çizgiler: renk, çizgi biçimi ve simge birlikte söyler
const NS = "http://www.w3.org/2000/svg";
function cizgiKur() {
  V.yol = {}; for (const c in DEV) { if (c === "osm") continue; const g = document.createElementNS(NS, "g"); g.innerHTML = '<path fill="none" stroke="#1d060c" stroke-opacity=".8"/><path fill="none"/><path fill="none" stroke="#1d3c38"/><circle fill="#33101a" stroke-width="3"/><g class="atl-ci"></g>'; q(".atl-yol").append(g); V.yol[c] = g; }
}
function cizgiler() {
  const s = V.s, sv = q(".atl-yol"), gr = sik((s.bak.en - 24) / 8, 0, 1); sv.style.opacity = gr; if (!gr) return;
  const kl = sik(s.gen / 1500, .55, 1.15);
  for (const d in V.yol) {
    const g = V.yol[d], h = halOf(V.g, d); g.style.display = h ? "" : "none"; if (!h) continue; const H = HAL[h], c = g.children, [a, b, e] = DEV[d].yol;
    if (g.dataset.h !== h) { g.dataset.h = h; c[1].setAttribute("stroke", H[1]); c[3].setAttribute("stroke", H[1]); c[4].innerHTML = simgeSvg(H[0]); c[4].style.color = H[1]; const v = c[4].firstChild; v.setAttribute("width", 22); v.setAttribute("height", 22); v.setAttribute("x", -11); v.setAttribute("y", -11); for (const j of [0, 1]) { c[j].removeAttribute("stroke-dasharray"); c[j].removeAttribute("stroke-dashoffset"); } }
    const p0 = s.ekran(s.nokta(...a)), p2 = s.ekran(s.nokta(...b)), pm = s.ekran(s.nokta((a[0] + b[0]) / 2 + e[0], (a[1] + b[1]) / 2 + e[1])), B = t => { const k = 1 - t; return [k * k * p0[0] + 2 * k * t * pm[0] + t * t * p2[0], k * k * p0[1] + 2 * k * t * pm[1] + t * t * p2[1]]; };
    let y = `M${p0}Q${pm} ${p2}`;
    if (h === "savas") { y = ""; const u = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]) || 1, n = Math.max(6, Math.round(u / (15 * kl))); for (let j = 0; j <= n; j++) { const [x, z] = B(j / n), m = !j || j === n ? 0 : (j % 2 ? 1 : -1) * 8 * kl; y += `${j ? "L" : "M"}${(x - (p2[1] - p0[1]) / u * m).toFixed(1)} ${(z + (p2[0] - p0[0]) / u * m).toFixed(1)}`; } }
    const w = { savas: 6, dost: 11, ticaret: 5, tarafsiz: 8 }[h] * kl, da = { ticaret: `${22 * kl} ${14 * kl}`, tarafsiz: `.1 ${18 * kl}` }[h];
    for (let j = 0; j < 3; j++) c[j].setAttribute("d", y); c[0].setAttribute("stroke-width", w + 5 * kl); c[1].setAttribute("stroke-width", w); c[2].setAttribute("stroke-width", h === "dost" ? 4 * kl : 0);
    for (const j of [0, 1]) { if (da) c[j].setAttribute("stroke-dasharray", da); if (h === "ticaret" && !V.az) c[j].setAttribute("stroke-dashoffset", -s.ortak.zaman.value * 9); c[j].setAttribute("stroke-linecap", h === "tarafsiz" ? "round" : "butt"); }
    const [x, z] = B(.5); c[3].setAttribute("cx", x); c[3].setAttribute("cy", z); c[3].setAttribute("r", 17 * Math.max(.8, kl)); c[4].setAttribute("transform", `translate(${x.toFixed(1)} ${z.toFixed(1)})`);
  }
}
const ANAHTAR = () => [[_t("Müttefik"), '<path d="M0 3h50M0 9h50" stroke="#a9da7d" stroke-width="3"/>'], [_t("Savaşta"), '<path d="M1 11l7-10 7 10 7-10 7 10 7-10 7 10 6-9" stroke="#ff8a58" stroke-width="3.5"/>'], [_t("Tarafsız"), '<path d="M4 6h46" stroke="#f6dd96" stroke-width="6" stroke-linecap="round" stroke-dasharray=".1 13"/>'], [_t("Ticaret"), '<path d="M0 6h50" stroke="#fff" stroke-width="3.5" stroke-dasharray="13 7"/>']].map(x => `<span><svg viewBox="0 0 50 12" aria-hidden="true">${x[1]}</svg>${esc(x[0])}</span>`).join("");

// ---- gezinme
const kasabada = () => V.gor.t === "kasaba" || V.gor.t === "alan";
const sinir = () => (kasabada() ? 16 : 6) * Math.PI / 180;
function git(t, sec = "osm", kamera = true) {
  if (t === "devlet" && sec === "osm") t = "kasaba";
  const o = V.gor; V.gor = { t, sec }; V.kok.dataset.t = t; panel(); etYaz();
  if (o && (o.t !== t || o.sec !== sec) && !V.az) q(".atl-pan").animate([{ transform: "translateX(26px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: "ease-out" });
  for (const b of V.kok.querySelectorAll(".atl-sol [data-atl=git]")) { const on = (b.dataset.arg === "kasaba") === kasabada(); b.classList.toggle("on", on); if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); }
  const g = q(".atl-geri"); g.hidden = t === "atlas"; g.querySelector("span").textContent = t === "alan" ? _t("Kasabaya dön") : _t("Atlasa dön");
  q(".atl-ana").classList.toggle("yok", t !== "atlas"); q(".atl-don").classList.toggle("yok", !kasabada());
  if (kasabada()) yetis();
  if (!kamera) return;
  const h = t === "atlas" ? { x: -.35, z: 1.5, en: 34.5, boy: 21.6 } : t === "kasaba" ? { x: 0, z: .1, en: 18.4, boy: 10.3 } : (d => ({ x: d.yer[0], z: d.yer[1], en: d.en, boy: d.boy }))(t === "alan" ? ALAN[sec] : DEV[sec]);
  return V.s.git({ ...h, yon: 0, egim: 0 }, 1500);
}
export function atlasGeri() { if (!V.acik || !V.hazir || V.gor.t === "atlas") return false; git(V.gor.t === "alan" ? "kasaba" : "atlas"); return true; }
const pencere = () => { const k = V.kok.getBoundingClientRect(), r = s => q(s).getBoundingClientRect(), dik = k.width < k.height, p = r(".atl-pan"); if (V.s) V.s.pencere = dik ? { sol: 0, sag: 0, ust: r(".atl-ust").height, alt: k.bottom - p.top } : { sol: r(".atl-sol").right - k.left, sag: k.right - p.left + 4, ust: r(".atl-ust").height, alt: 6 }; };

// ---- kademeler: resim kaydın arkasından gelir; yükselen yapı gözünün önünde kurulur
const P = (ad, ek) => V.s.parca({ ad, ...ek });
const katman = (a, k, gor) => V.s.parcalar.has(a + k) ? V.s.parcalar.get(a + k) : P(a + k, { x: -9.6, y: -5.4, sira: { sur: 1, hasat: 2, saray: 3 }[a], gor }).then(() => V.s.parcalar.get(a + k));
const yaldiz = g => ensureIm(g).duz.saray >= 2 ? 1 : 0;   // altın kubbe ve sonrası: kurşun kubbeler yaldızlanır
// ---- surun hasarı ve yapımı
function hasarYaz(h, hal) {
  V.h = h; const g = V.ged(h); for (const i of [1, 2, 3]) { const p = V.s.parcalar.get("sur" + i); if (!p) continue; const u = p.m.uniforms; u.hasar.value = h; u.taze.value = hal === "onarim" || hal === "yapi" ? 1 : 0; g.forEach((x, k) => u.ged.value[k].set(...x)); }
  V.san.kur(hal || null, h);
}
const surDurum = () => { const h = gelisim(V.g, "sur").hal; return h ? { h: h.h, hal: h.onarim ? "onarim" : "kusatma" } : { h: 0, hal: null }; };
const ASAMA = () => [_t("İskele"), _t("Temel"), _t("Duvar"), _t("Bitti")];
function asama(n) { const e = q(".atl-asa"); e.hidden = n < 0; if (n >= 0) e.innerHTML = ASAMA().map((x, i) => `<span class="${i < n ? "d" : i === n ? "on" : ""}">${i < n ? simgeSvg("onay") : ""}${esc(x)}</span>`).join("") + `<button type="button" data-atl="gec">${esc(_t("Geç"))}</button>`; }
// Sur yükseldi: kural bedeli alıp kademeyi hemen verdi; burada yalnız yapılışı gösterilir
async function surYap(a, y) {
  const s = V.s, tamam = () => V.s === s, sure = t => V.gec ? 0 : t, hep = s.parcalar.get("sur" + a); V.gec = false; V.can.insaat("sur", true); V.san.kat = .001; hasarYaz(V.h, "yapi");
  try {
    const Y = a === y ? hep : await katman("sur", y, false); if (!tamam()) return; asama(0); sound("wood"); await s.yavasca(sure(1100), k => V.san.iskele(k)); if (!tamam()) return;
    asama(1); const e = a === y ? .5 : .3; await s.kur("sur" + a, sure(1500), 1, e); if (!tamam()) return;
    asama(2); hasarYaz(0, "yapi"); sound("wood"); if (a !== y) { hep.ag.renderOrder = 1; Y.ag.renderOrder = 1.5; } await s.kur("sur" + y, sure(4200), a === y ? e : 0, 1); if (!tamam()) return;
    if (a !== y) { hep.ag.visible = false; hep.m.uniforms.kur.value = 1; } V.kd.sur = sonGor.kd.sur = y; asama(3); sound("chime"); await s.yavasca(sure(1000), k => V.san.iskele(1 - k)); if (!tamam()) return;
  } finally { if (tamam()) { V.san.kat = 0; V.can.insaat("sur", false); const d = surDurum(); hasarYaz(d.h, d.hal); setTimeout(() => tamam() && !V.kur && asama(-1), 900); } }
}
// Saray aylarca yapılır: yeni yapı, geçen ay kadar yükselmiş görünür
async function sarayIs() {
  const s = V.s, x = gelisim(V.g, "saray"); if (!x.is || x.sgor === x.gor) return; const o = .14 + .72 * x.is.o, Y = await katman("saray", x.sgor, false); if (V.s !== s || V.kd.saray !== x.gor) return;
  const u = Y.m.uniforms.kur, a = Y.ag.visible ? u.value : sonGor.sk || .05; Y.ag.renderOrder = 3.5; if (Math.abs(a - o) > .005 || !Y.ag.visible) await s.kur("saray" + x.sgor, 1800, a, o); sonGor.sk = o;
}
async function yetis() {
  if (!V.hazir || V.kur) return; const s = V.s;
  { const g = gelisim(V.g, "sur"), f = g.kd; V.kur = true;
    try { if (f > sonGor.f) { sonGor.f = f; await surYap(V.kd.sur, g.gor); } sonGor.f = f;
      const d = surDurum(); if (V.s === s && (Math.abs(d.h - V.h) > .004 || d.hal !== V.san.hal)) { const a = V.h; if (d.hal === "kusatma" && d.h > a) sound("hit"); await s.yavasca(400 + Math.abs(d.h - a) * 3600, k => hasarYaz(a + (d.h - a) * k, d.hal || (k < 1 ? "onarim" : null))); sonGor.h = d.h; }
      if (V.s === s) await sarayIs();
    } catch (h) { if (V.s === s) console.warn("sur çizilemedi:", h && h.message || h); } finally { if (V.s === s) V.kur = false; } if (V.s !== s) return; }
  for (const a in ALAN) {
    const y = gelisim(V.g, a).gor, e = V.kd[a]; if (y === e) continue;
    V.kur = true; V.can.insaat(a, true);
    try {
      const Y = await katman(a, y, false), E = s.parcalar.get(a + e); if (V.s !== s) return;
      E.ag.renderOrder = ALAN3(a); Y.ag.renderOrder = ALAN3(a) + .5; sound("wood"); await s.kur(a + y, 3000, Y.ag.visible ? Y.m.uniforms.kur.value : 0, 1); if (a === "saray") sonGor.sk = 0; if (V.s !== s) return; E.ag.visible = false; V.kd[a] = y; sonGor.kd[a] = y; V.can.kademe(V.kd);
    } catch (h) { if (V.s === s) console.warn("atlas kademesi çizilemedi:", h && h.message || h); return; } finally { if (V.s === s) { V.kur = false; V.can.insaat(a, a === "saray" && !!gelisim(V.g, a).is); } }
  }
}
const ALAN3 = a => ({ sur: 1, hasat: 2, saray: 3 }[a]);
export function atlasTazele() { if (!V.acik || !V.hazir) return; ust(); panel(); etYaz(); V.can.insaat("saray", !!gelisim(V.g, "saray").is); if (kasabada()) yetis(); }

// ---- dokunma: tek parmak kaydırır, iki parmak yakınlaştırır ve döndürür
function gerile() {
  const b = V.s.bak, t = V.gor.t; b.en = sik(b.en, 5.5, 46); b.boy = b.en * .55; b.yon = sik(b.yon, -sinir(), sinir());
  const m = sik(18 - b.en * .3, 2, 16); b.x = sik(b.x, -m, m); b.z = sik(b.z, -m * .5, m * .62);
  if (t !== "atlas" && b.en > 27) git("atlas", "osm", false);
  else if (t === "atlas" && b.en < 22) { let y = null, u = 9; for (const a in DEV) { const d = DEV[a].yer, k = Math.hypot(d[0] - b.x, (d[1] - b.z) * 1.6); if (k < u) { u = k; y = a; } } if (y) git(y === "osm" ? "kasaba" : "devlet", y, false); }
}
function dokunmalar(sg) {
  const c = q("canvas"), par = new Map(); let etten = false, oyn = 0; const yer = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  V.kok.addEventListener("pointerdown", e => { if (!V.hazir || e.target !== c && !e.target.closest(".atl-e")) return; if (!par.size) { etten = e.target !== c; oyn = 0; } par.set(e.pointerId, yer(e)); if (V.s.hedef) { V.s.hedef.bitti(false); V.s.hedef = null; } c.classList.add("tut"); }, { signal: sg });
  addEventListener("pointermove", e => {
    const o = par.get(e.pointerId); if (!o) return; const y = yer(e), dx = y[0] - o[0], dy = y[1] - o[1], b = V.s.bak, bp = V.s.bp, SN = .5299; oyn += Math.abs(dx) + Math.abs(dy);
    if (par.size === 1) { if (e.buttons & 2 || e.shiftKey) b.yon -= dx * .004; else if (oyn > 6) { const k = Math.cos(b.yon), w = Math.sin(b.yon); b.x -= (dx * k + dy * w / SN) * bp; b.z -= (dy * k - dx * w * SN) * bp; } }
    else if (par.size === 2) { const z = [...par].find(([i]) => i !== e.pointerId)[1], u0 = Math.hypot(o[0] - z[0], o[1] - z[1]), u1 = Math.hypot(y[0] - z[0], y[1] - z[1]); b.en *= u0 / Math.max(20, u1); let a = Math.atan2(y[1] - z[1], y[0] - z[0]) - Math.atan2(o[1] - z[1], o[0] - z[0]); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; b.yon -= a; b.x -= dx * bp / 2; b.z -= dy * bp / 2; }
    par.set(e.pointerId, y); gerile();
  }, { signal: sg });
  const birak = e => { if (!par.delete(e.pointerId)) return; if (!par.size) c.classList.remove("tut"); if (e.type === "pointerup" && !par.size && oyn < 8 && !etten) dokun(...yer(e)); };
  addEventListener("pointerup", birak, { signal: sg }); addEventListener("pointercancel", birak, { signal: sg });
  q(".atl-et").addEventListener("click", e => { if (oyn >= 8 && e.detail) e.stopPropagation(); }, { capture: true, signal: sg });   // etiketten sürüklenince seçim sayılmaz
  c.addEventListener("contextmenu", e => e.preventDefault(), { signal: sg });
  c.addEventListener("wheel", e => { e.preventDefault(); if (!V.hazir || V.s.hedef) return; const b = V.s.bak, y = V.s.yer(...yer(e)), o = b.en; b.en = sik(o * Math.exp(e.deltaY * .0012), 5.5, 46); const r = b.en / o; b.x = y[0] + (b.x - y[0]) * r; b.z = y[1] + (b.z - y[1]) * r; gerile(); }, { passive: false, signal: sg });
  const ro = new ResizeObserver(() => V.acik && V.hazir && pencere()); ro.observe(V.kok); sg.addEventListener("abort", () => ro.disconnect());
}
function dokun(px, py) {
  const [x, z] = V.s.yer(px, py), yak = o => { let y = null, u = 1; for (const a in o) { const d = o[a], k = Math.hypot(d.yer[0] - x, (d.yer[1] - z) * 1.55) / d.r; if (k < u) { u = k; y = a; } } return y; };
  const a = V.gor.t === "atlas" ? yak(DEV) : kasabada() ? yak(ALAN) : null; if (!a) return; sound("click"); git(V.gor.t === "atlas" ? "devlet" : "alan", a);
}

// ---- kur, aç, kapat
function kur(ana) {
  const k = V.kok = document.createElement("div"); k.className = "atl"; k.dataset.t = "atlas"; const sb = (kk, arg, ic, ad) => `<button type="button" data-atl="${kk}" data-arg="${arg}">${im(ic)}<span>${esc(ad)}</span></button>`;
  k.innerHTML = `<canvas aria-label="${esc(_t("Üç boyutlu atlas"))}"></canvas><svg class="atl-yol" aria-hidden="true"></svg><div class="atl-et"></div><div class="atl-ust"></div>
    <nav class="atl-sol" aria-label="${esc(_t("Atlas"))}">${sb("git", "atlas", "harita", _t("Atlas"))}${sb("git", "kasaba", "kapi", PROV[BAS].name)}${sb("ordu", "", "kilic", _t("Ordular"))}${sb("sehir", "", "gemi", _t("Şehirler"))}${sb("cik", "", "tac", _t("Saraya dön"))}</nav>
    <aside class="atl-pan" aria-live="polite"></aside><button type="button" class="atl-geri" data-atl="geri" hidden>${simgeSvg("geri")}<span></span></button><div class="atl-ana">${ANAHTAR()}</div><div class="atl-asa" role="status" hidden></div>
    <div class="atl-don">${["don1", "don2", "gece"].map((x, i) => `<button type="button" data-atl="${x}" aria-label="${esc([_t("Sola döndür"), _t("Sağa döndür"), _t("Gece ve gündüz")][i])}">${i < 2 ? `<svg class="sm" viewBox="0 0 24 24" aria-hidden="true"${i ? ' style="transform:scaleX(-1)"' : ""}><path d="M12 4a8 8 0 1 1-7.700 10l2.400-.7A5.500 5.500 0 1 0 12 6.500V10L6 5.200 12 1z" fill="currentColor"/></svg>` : '<svg class="sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2a10 10 0 1 0 8 14A9 9 0 0 1 14 2z" fill="currentColor"/></svg>'}</button>`).join("")}</div>
    <div class="atl-yuk" role="status"><b>${esc(_t("Atlas açılıyor"))}</b><i><u></u></i><button type="button" class="atl-d t" data-atl="sehir" data-arg="">${simgeSvg("harita")}<span>${esc(_t("Düz harita"))}</span></button></div>`;
  ana.appendChild(k); V.ac = new AbortController(); const sg = V.ac.signal; V.et = {};
  const ek = (a, d, g) => { const b = document.createElement("button"); b.type = "button"; b.className = "atl-e"; b.dataset.atl = g === "atlas" ? "devlet" : "alan"; b.dataset.arg = a; b.hidden = true; q(".atl-et").append(b); V.et[a] = { b, d: d.et, g }; };
  for (const a in DEV) ek(a, DEV[a], "atlas"); for (const a in ALAN) ek(a, ALAN[a], "kasaba");
  k.addEventListener("click", e => {
    const b = e.target.closest("[data-atl]"); if (!b || b.disabled) return; const n = b.dataset.atl, arg = b.dataset.arg, em = V.em; e.stopPropagation(); sound("click");
    if (n === "cik") return em.cik(); if (n === "sehir") return em.sehir(arg); if (n === "ordu") return em.ordu(); if (!V.hazir) return;
    if (n === "git") return git(arg); if (n === "devlet" || n === "alan") return git(n, arg); if (n === "geri") return atlasGeri();
    if (n === "don1" || n === "don2") return V.s.git({ ...V.s.bak, yon: sik(V.s.bak.yon + (n === "don1" ? -1 : 1) * sinir() / 2, -sinir(), sinir()) }, 700);
    if (n === "gece") { V.gece = !V.gece; return b.setAttribute("aria-pressed", V.gece); }
    if (n === "yap") { const s = gelisim(V.g, arg); if (s.son || s.is || s.engel) return; em.yap(arg); return atlasTazele(); }
    if (n === "gec") { V.gec = true; for (const i of V.s.isler || []) i.t = 1; return; }
    if (n === "dis") return em.dis(arg, V.gor.sec);
  }, { signal: sg });
  dokunmalar(sg); cizgiKur();
}
// g: oyun · em: { yap(alan), dis(iş, devlet), sehir(devlet), ordu(), cik(), dk() } · dustu: 3B açılamazsa
export async function atlasAc(ana, g, em, dustu) {
  if (V.acik) return; Object.assign(V, { acik: true, hazir: false, g, em, s: null, can: null, kur: false, gor: null, pk: "", gece: em.dk() >= 1170, az: azHareket() }); kur(ana);
  const sira = V.sira = (V.sira || 0) + 1, bu = () => V.acik && V.sira === sira, dus = e => { if (!bu()) return; ucHata("atlas", e); atlasKapat(); dustu(); };
  if (!sonGor || sonGor.g !== g) sonGor = { g, kd: Object.fromEntries(Object.keys(ALAN).map(a => [a, gelisim(g, a).gor])), yal: yaldiz(g), f: gelisim(g, "sur").kd, h: 0, sk: 0 };
  V.kd = { ...sonGor.kd }; V.yal = sonGor.yal; V.gor = { t: "atlas", sec: "osm" }; ust(); panel(); q(".atl-don [data-atl=gece]").setAttribute("aria-pressed", V.gece);
  try {
    const M = await ucAl("atlas"); if (!bu()) return; const s = V.s = new M.Atlas3(q("canvas"), { azHareket: V.az, kaynak: "./atlas/", ek: "?v=" + VERI });
    s.koptu = () => dus(new Error("WebGL bağlamı koptu")); s.yavas = ucYavasSoz; const is = []; let n = 0;
    const e = p => is.push(Promise.resolve(p).then(x => { n++; if (bu()) q(".atl-yuk u").style.width = n / is.length * 100 + "%"; return x; }));
    await Promise.all([s.aglar("ag"), s.aglar("kademe")]); if (!bu()) return;
    e(s.deniz()); e(P("zemin", { x: -9.6, y: -5.4, sira: 0 })); e(P("nesne", { x: -9.6, y: -5.4, sira: 6 })); for (const a in ALAN) e(katman(a, V.kd[a], true));
    for (const c in RES) { const [x, y] = A(c, 0, 0), d = RES[c]; e(P(d + "_z", { x, y, olcek: O, sira: 7 }).then(m => { m.position.y = .03; m.position.z = .03 * M.COS / M.SIN; })); e(P(d + "_n", { x, y, olcek: O, sira: 8 })); }
    for (const i of [1, 2, 3]) e(P("gemi" + i, { x: -9.6, y: -5.4, sira: 9 }));
    V.can = new M.Canlilar(s, { O, azHareket: V.az }); e(V.can.yukle(P)); V.can.kademe(V.kd); await Promise.all(is); if (!bu()) return; V.ged = M.gedikDeger; { const x = gelisim(g, "sur").hal; V.san = new M.Santiye(s, { azHareket: V.az, renk: x ? parseInt(COUNTRIES[x.by].col.slice(1), 16) : undefined }); } V.h = sonGor.h; hasarYaz(V.h, surDurum().hal || (V.h > 0 ? "onarim" : null)); { const x = gelisim(g, "saray"); if (x.is && x.sgor !== x.gor && sonGor.sk) { const Y = await katman("saray", x.sgor, true); Y.ag.renderOrder = 3.5; Y.m.uniforms.kur.value = sonGor.sk; } } if (!bu()) return;
    for (const a in V.et) V.et[a].yer = s.nokta(...V.et[a].d);
    const asil = s.kamera.bind(s); s.kamera = () => { const b = s.bak, y = b.yon, g0 = b.egim; if (!V.az) { const z = s.ortak.zaman.value; b.yon += Math.sin(z * .23) * .045; b.egim += Math.sin(z * .17) * .012; } asil(); b.yon = y; b.egim = g0; };   // hafif salınım: derinlik dokunmadan da görünür
    s.once = once; s.sonra = sonra; { const m = s.ortak.mevsim.value, h = MV[seasonOf(g.m).id] || [0, 0, 0]; m.set(...h, 0); s.ortak.gece.value = V.gece ? 1 : 0; }
    s.bak = { x: -.35, z: 1.5, en: V.az ? 34.5 : 48, boy: V.az ? 21.6 : 30, yon: 0, egim: 0 }; pencere(); V.hazir = true; atlasTazele(); git("atlas");
    const don = an => { if (!bu()) return; requestAnimationFrame(don); try { s.kare(an); } catch (h) { dus(h); } }; s.boyut(); s.saat = performance.now(); requestAnimationFrame(don);
    q(".atl-yuk").classList.add("git"); setTimeout(() => bu() && (q(".atl-yuk").hidden = true), 700);
  } catch (h) { dus(h); }
}
const MV = { bahar: [1, 0, 0], yaz: [0, 0, 0], guz: [0, 1, 0], kis: [0, 0, 1] };
function once(dt) {
  const s = V.s, k = V.az ? 1 : 1 - Math.exp(-dt / 500); s.ortak.gece.value += ((V.gece ? 1 : 0) - s.ortak.gece.value) * k;
  for (const a in ALAN) { const p = s.parcalar.get(a + V.kd[a]); if (p) p.m.uniforms.vurgu.value += ((V.gor.t === "alan" && V.gor.sec === a && !V.az ? .07 * (1 + Math.sin(s.ortak.zaman.value * 3)) : 0) - p.m.uniforms.vurgu.value) * k; }
  if (kasabada() && !V.kur) { const h = yaldiz(V.g); V.yal += (h - V.yal) * (V.az ? 1 : 1 - Math.exp(-dt / 1100)); sonGor.yal = h; }
  for (const i of [2, 3]) { const p = s.parcalar.get("saray" + i); if (p) p.m.uniforms.yaldiz.value = V.yal; }
  V.can.kare(dt); V.san.kare();
}
function sonra() {
  const s = V.s, atl = s.bak.en > 24;
  for (const a in V.et) { const e = V.et[a], v = e.g === "atlas" ? atl : !atl && kasabada() && s.bak.en < 23 && (V.gor.t === "kasaba" || V.gor.sec === a); if (e.v !== v) { e.v = v; e.b.hidden = !v; } if (v) { let [x, y] = s.ekran(e.yer); y = Math.max(y, s.pencere.ust + 24); e.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; } }
  cizgiler();
}
export function atlasKapat() { if (!V.acik) return; V.acik = V.hazir = false; V.ac.abort(); if (V.s) V.s.kapat(); V.s = V.can = V.san = null; V.kok.remove(); V.kok = null; }
export const ATLAS_TEST = { V, git: (...a) => git(...a) };
