// Ordular (2.77): gerçek şehir yerleriyle üç boyutlu sefer haritası. Ordunun gücünü, yolunu, varış ayını ve antlaşma yollarını gösterir.
// Yeni kural yoktur: yürüyüş realm.js'teki orderMove, antlaşma diplo ile verilir; buradaki hesaplar yalnız gösterimdir ve kayda yazılmaz.
// Aynı şehirdeki ordular tek taş görünür ama ayrı kayıt kalır. Zaman yalnız bu ekranda durdurulup hızlandırılabilir; saat sarayın saatidir.
import { _t } from "./i18n.js";
import { sound } from "./audio.js";
import { simgeSvg } from "./simge.js";
import { azHareket } from "./canli.js";

import { ucAl, ucHata, ucYavasSoz } from "./ucyukle.js";
import { COUNTRIES, PROV, PIDS, P } from "./world.js";
import { GEO, pxy, nodeXY, landPath, seaPath, atWar, allied, tradeWith, recallFleet, monthIdx, dateStr, fmtN, armyTotal } from "./realm.js";
import { provAt, bolgeKur, portOffset, kfmt } from "./worldmap.js";
import { surHal } from "./atlas.js";
import { ayYaz } from "./imar.js";
import { num1 } from "./util.js";
import { d88, bilinir, kesifGonder, kesifAy, KESIF, bulusma, bekleyen, bulusmaSil, eskiyalar } from "./harita88.js";
import { yataklar, kollar, kolYer, kolGonder, kolCagir, yatakHtml } from "./yatak.js";
import { KR } from "./payitahtsayfa.js";
import { ekKur, ekTazele, ekKare, ekKapat, ihtimalHtml, ehvenHtml, eskiyaHtml } from "./ordek.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const sik = (v, a, b) => Math.min(b, Math.max(a, v)), ulke = c => COUNTRIES[c] || COUNTRIES.reb;
// İlk örnek: bir ittifak, bir süreli ticaret. Öteki devletlere ancak bu ikisi denendikten sonra yayılır.
export const ORNEK = { ittifak: "kir", ticaret: "ven" };
const SAV = "#ff7a48", DOST = "#a9da7d", BEN = "#ffd772", YAN = "#f1e7cf";

// ============================================================ gösterim hesabı (saf)
// Ordunun ay ay nerede konaklayacağı: endMonth'taki yürüyüş kuralının aynısı. d: her ayın sonunda vardığı durak (yol dizisindeki yeri); son: düşmana girip durursa oranın yeri
export function ayYolu(g, a, yol) {
  const d = [], hiz = 210 * (a.o === "kir" || a.o === "ozb" ? 1.5 : 1); let i = 0;
  const durur = p => atWar(g, a.o, g.owner[p]) || g.armies.some(b => b.p === p && atWar(g, a.o, b.o));
  while (i < yol.length - 1) {
    let pay = hiz + (g.court && a.o === g.player && (g.court.bld[yol[i]] || {}).kopru ? 80 : 0), adim = 0, dur = false;
    while (i < yol.length - 1) { const [x, y] = pxy(yol[i]), [u, v] = pxy(yol[i + 1]), m = Math.hypot(u - x, v - y); if (adim && m > pay) break; pay -= m; adim++; i++; if (durur(yol[i])) { dur = true; break; } }
    d.push(i); if (dur) return { d, son: i };
  }
  return { d, son: null };
}
// Yolun geçtiği toprak: ben, dost, yan (tarafsız), düşman
export const toprak = (g, p, c = g.player) => { const o = g.owner[p]; return o === c ? "ben" : atWar(g, c, o) ? "dusman" : allied(g, c, o) ? "dost" : "yan"; };
export const gecis = (g, yol) => { const s = { ben: 0, dost: 0, yan: 0, dusman: 0 }; for (const p of yol.slice(1)) s[toprak(g, p)]++; return s; };
// Haritadaki taşlar: aynı şehirde, aynı sahibin duran orduları tek yığın; aynı yola çıkanlar da birlikte yürür
export function yiginlar(g) {
  const M = new Map(); for (const a of g.armies) { if (a.ship || !PROV[a.p]) continue; const k = a.p + "|" + a.o + "|" + a.path.join(); let y = M.get(k); if (!y) M.set(k, y = { k, p: a.p, o: a.o, yol: a.path.length ? [a.p, ...a.path] : null, l: [], n: 0 }); y.l.push(a); y.n += a.n; }
  return [...M.values()].sort((a, b) => b.n - a.n);
}

// ============================================================ eğri yollar
const X = x => (x - 800) / 10, Z = y => (y - 695.5) / 10, sx = p => { const [x, y] = pxy(p); return [X(x), Z(y)]; };
function egri(N, kac = 9) {   // düğümlerden geçen yumuşak çizgi; u: her noktanın uzunluğu, n: düğümlerin yeri
  const q = [], n = [0], u = [0]; if (N.length < 2) return { q: [N[0]], n, u };
  for (let i = 0; i < N.length - 1; i++) { const a = N[Math.max(0, i - 1)], b = N[i], c = N[i + 1], d = N[Math.min(N.length - 1, i + 2)]; for (let j = i ? 1 : 0; j <= kac; j++) { const t = j / kac, t2 = t * t, t3 = t2 * t, f = e => b[e] + 0.5 * (c[e] - a[e]) * 0.7 * t + (-3 * b[e] + 3 * c[e] - (c[e] - a[e]) * 0.7 - (d[e] - b[e]) * 0.35 + 0) * t2 + (2 * b[e] - 2 * c[e] + (c[e] - a[e]) * 0.35 + (d[e] - b[e]) * 0.35) * t3; q.push([f(0), f(1)]); } n.push(q.length - 1); }
  for (let i = 1; i < q.length; i++) u.push(u[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, n, u };
}
function yerde(E, i0, i1, k) {   // i0. düğümden i1. düğüme yolun k kadarı → [x, z, yön]
  const A = E.u[E.n[i0]], h = A + (E.u[E.n[i1]] - A) * sik(k, 0, 1); let i = E.n[i0] + 1; while (i < E.q.length - 1 && E.u[i] < h) i++; const a = E.q[i - 1] || E.q[0], b = E.q[i] || a, l = (E.u[i] || 0) - (E.u[i - 1] || 0), t = l ? sik((h - E.u[i - 1]) / l, 0, 1) : 0;
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1])];
}

// ============================================================ durum
const O = { acik: false, hiz: 0 };
export const ordularAcik = () => O.acik;
// Zaman yalnız oyuncu isterse akar: hedef seçerken, geçen ay oynarken ve ekran hazır değilken durur
export const ordularHiz = () => !O.acik || !O.hazir || O.T || O.oyna ? 0 : [0, 1, 6][O.hiz];
const q = s => O.kok.querySelector(s), benim = o => o === O.g.player;
const dug = (k, arg, ic, ad, o = {}) => `<button type="button" class="atl-d ${o.c || ""}" data-ord="${k}" data-arg="${arg}"${o.kapali ? " disabled" : ""}>${ic ? simgeSvg(ic) : ""}<span>${esc(ad)}</span>${o.bd ? `<em>${simgeSvg("kese")}${fmtN(o.bd)}</em>` : ""}</button>`;
const halAd = h => ({ ben: _t("Senin toprağın"), dost: _t("Müttefikin"), yan: _t("Barıştasın"), dusman: _t("Savaştasın") }[h]);
const halRenk = { ben: BEN, dost: DOST, yan: YAN, dusman: SAV };
const seferde = a => { const S = O.g.court && O.g.court.pad && O.g.court.pad.sefer; return S && S.ids.includes(a.id) ? S : null; };
const sure = n => n < 12 ? ayYaz(n) : n % 12 ? _t`${Math.floor(n / 12)} yıl ${n % 12} ay` : _t`${n / 12} yıl`;
// Süresi dolan antlaşma kayıtta kalır ama kazandırmaz (tradeIncome): burada bitmiş sayılır
const ticaret = (g, c) => { const t = tradeWith(g, g.player, c); return t ? { ...t, kalan: t.until - monthIdx(g) } : null; };
const yol2 = y => ({ y, E: egri(y.map(sx)) });

// ---- yan panel
function ordSatir(a, secili) {
  const bk = bekleyen(O.g, a), S = seferde(a), b = O.em.bilesim ? O.em.bilesim(a) : [], sr = O.em.serdar ? O.em.serdar(a) : "", h = a.path[a.path.length - 1], ay = h ? ayYolu(O.g, a, [a.p, ...a.path]) : null;
  return `<button type="button" class="ord-b${secili ? " on" : ""}" data-ord="tik" data-arg="${a.id}" aria-pressed="${secili}"><span class="ord-n">${simgeSvg("kilic")}<b>${fmtN(a.n)}</b>${sr ? `<small>${esc(sr)}</small>` : ""}${h ? `<em>→ ${esc(PROV[h].name)} · ${esc(ayYaz(ay.d.length))}</em>` : bk ? `<em>→ ${esc(PROV[bk.p].name)} · ${esc(_t`${bk.kalan} ay sonra çıkar`)}</em>` : ""}</span>
    ${b.length ? `<span class="ord-bar">${b.map(([, v, r]) => `<i style="width:${(v * 100).toFixed(1)}%;background:${r}"></i>`).join("")}</span><span class="ord-bl">${b.filter(x => x[1] >= 0.01).map(([ad, v, r]) => `<small><i style="background:${r}"></i>${esc(ad)} ${kfmt(Math.round(a.n * v / 100) * 100)}</small>`).join("")}</span>` : ""}
    <span class="ord-ol"><small>${esc(_t("Moral"))}</small><u style="--d:${Math.round(a.mor * 100)}%"></u>${S && S.ikm != null ? `<small>${esc(_t("Zahire"))}</small><u class="${S.ikm < 30 ? "az" : ""}" style="--d:${Math.round(S.ikm)}%"></u>` : ""}</span></button>`;
}
function antlasma() {
  const g = O.g, L = [], sat = (c, ic, renk, soz, b) => `<div class="ord-ant" style="--c:${renk}"><button type="button" class="ord-ab" data-ord="git" data-arg="${c}">${simgeSvg(ic)}<span><b>${esc(ulke(c).short)}</b><small>${esc(soz)}</small></span></button>${b || ""}</div>`;
  const kus = (k, c, ad, o = {}) => `<button type="button" class="ord-k" data-ord="dis" data-arg="${k}:${c}"${o.kapali ? " disabled" : ""}>${esc(ad)}${o.bd ? ` <em>${simgeSvg("kese")}${o.bd}</em>` : ""}</button>`;
  for (const t of ["ittifak", "ticaret"]) {
    const c = ORNEK[t], C = g.c[c]; if (!C || !C.alive) { L.push(sat(c, "kalkan", YAN, _t("Bu devlet artık yok."))); continue; } if (atWar(g, g.player, c)) { L.push(sat(c, "kilic", SAV, _t("Savaştasın"))); continue; }
    const rel = Math.round(C.rel[g.player] || 0), hed = kus("gift", c, _t("Hediye"), { bd: 25, kapali: g.c[g.player].gold < 25 });
    if (t === "ittifak") L.push(allied(g, g.player, c) ? sat(c, "kalkan", DOST, _t("Müttefik. Ordun toprağında konaklayabilir.")) : sat(c, "kalkan", YAN, _t`İttifak yok. İlişki ${rel}`, rel > 15 ? kus("ally", c, _t("İttifak")) : hed));
    else { const tr = ticaret(g, c); L.push(tr ? tr.kalan > 0 ? sat(c, "gemi", "#fff", _t`Ticaret: ayda +${num1(tr.amt)} bin altın, ${sure(tr.kalan)} kaldı`) : sat(c, "gemi", YAN, _t("Ticaret antlaşmasının süresi doldu.")) : sat(c, "gemi", YAN, rel < 20 ? _t`Ticaret yok. İlişki ${rel}, 20 olmalı` : _t("Ticaret yok. Antlaşma on yıl sürer."), rel < 20 ? hed : kus("trade", c, _t("Ticaret")))); }
  }
  return L.join("");
}
function hedefHtml() {
  const g = O.g, T = O.T, s = T.p && PROV[T.p];
  if (!s) return `<h2>${esc(T.kind === "move" ? _t("Nereye?") : _t("Hangi limana?"))}</h2><p>${esc(T.kind === "move" ? _t("Haritada bir şehre dokun. Yol kendiliğinden çizilir.") : _t("Haritada bir kıyı şehrine dokun."))}</p>${dug("vaz", "", "geri", _t("Vazgeç"), { c: "t son1" })}`;
  if (!bilinir(g, T.p)) T.sis = 1; else T.sis = 0;
  const h = toprak(g, T.p), gc = T.gc, yl = T.yak && T.yak.length, D = [["ben", _t("kendi şehrin")], ["dost", _t("müttefik şehri")], ["yan", _t("tarafsız şehir")], ["dusman", _t("düşman şehri")]];
  const not = T.err ? T.err : T.kind === "sail" ? "" : h === "dusman" ? _t("Düşman şehri: ordu varınca kuşatma başlar.") : T.son != null ? _t("Yolda düşman var; ordu orada durur ve savaşır.") : h === "yan" ? _t("Savaşta değilsin: ordu yalnız konaklar, barışta kendi evine döner.") : h === "dost" ? _t("Müttefikin ordunu ağırlar.") : "";
  return `<h2>${esc(s.name)}</h2><div class="ord-sah"><i style="background:${ulke(g.owner[T.p]).col}"></i>${esc(ulke(g.owner[T.p]).name)}<b style="color:${halRenk[h]}">${esc(halAd(h))}</b></div>
    ${T.err ? "" : `<div class="atl-uc"><div>${simgeSvg("kumsaati")}<b>${esc(ayYaz(T.ay))}</b><small>${esc(_t("Yol"))}</small></div>${T.n ? `<div>${simgeSvg("kilic")}<b>${kfmt(T.n)}</b><small>${esc(_t("Asker"))}</small></div>` : ""}</div>
    ${gc ? `<div class="ord-gec" aria-label="${esc(_t("Yolun geçtiği toprak"))}">${D.filter(x => gc[x[0]]).map(([k, ad]) => `<span style="--c:${halRenk[k]};flex:${gc[k]}"><i></i><b>${gc[k]}</b> ${esc(ad)}</span>`).join("")}</div>` : ""}`}
    ${T.err || T.kind !== "move" || T.sis ? "" : ihtimalHtml(g, T.ids.concat(T.bul ? T.yak.map(x => x.id) : []).map(i => g.armies.find(a => a.id === i)).filter(Boolean), T.p)}${eskiyaHtml(g, T.p)}
    ${!T.err && yl ? `<button type="button" class="ok-top${T.bul ? " on" : ""}" data-ord="bulus" aria-pressed="${!!T.bul}"><i></i><span>${esc(_t`Yakındaki ${yl} ordu da gelsin`)}<small>${esc(_t("Hepsi aynı ay varır"))}</small></span></button>` : ""}
    ${not ? `<p class="ord-not${T.err || h === "dusman" || T.son != null ? " k" : ""}">${esc(not)}</p>` : ""}
    <div class="son1 atl-isler">${T.err ? "" : dug("ver", "", "ayak", _t("Emri ver"))}${dug("vaz", "", "geri", _t("Vazgeç"), { c: "t" })}</div>`;
}
function panel() {
  const g = O.g, p = q(".atl-pan"), S = O.sec; let h;
  if (O.T) h = hedefHtml();
  else if (S && S.don) {
    const f = g.fleets.find(x => x.id === S.don); if (!f) { O.sec = null; return panel(); }
    h = `<h2>${esc(benim(f.o) ? _t("Donanman") : ulke(f.o).name)}</h2><div class="ord-sah"><i style="background:${ulke(f.o).col}"></i>${esc(f.path ? "→ " + PROV[f.path.to].name : PROV[f.p].name)}</div><div class="atl-uc"><div>${simgeSvg("gemi")}<b>${f.n}</b><small>${esc(_t("Gemi"))}</small></div><div>${simgeSvg("yildiz")}<b>${Math.round(f.mor * 100)}</b><small>${esc(_t("Moral"))}</small></div></div>${f.carry && f.carry.length ? `<p>${esc(_t("gemide asker var"))}</p>` : ""}
      ${benim(f.o) ? f.path ? dug("geri", f.id, "geri", _t("Geri çağır"), { c: "son1" }) : dug("sail", f.id, "gemi", _t("Yelken aç"), { c: "son1" }) : ""}`;
  } else if (S && !bilinir(g, S.p)) {
    const ks = d88(g).kes.find(x => x.p === S.p), al = g.c[g.player].gold < KESIF, dolu = d88(g).kes.length >= 2;
    h = `<h2>${esc(_t("Bilinmeyen diyar"))}</h2><p>${esc(_t("Bulutların ardında ne var, bilinmiyor. Keşif kolu gönderirsen şehirler ve ordular haritada görünür."))}</p>${ks ? `<div class="atl-uc"><div>${simgeSvg("kumsaati")}<b>${esc(ayYaz(Math.max(1, ks.ay - monthIdx(g))))}</b><small>${esc(_t("Keşif kolu yolda"))}</small></div></div>` : `<div class="atl-uc"><div>${simgeSvg("kumsaati")}<b>${esc(ayYaz(kesifAy(g, S.p)))}</b><small>${esc(_t("Yol"))}</small></div></div>${dolu ? `<p class="ord-not">${esc(_t("Aynı anda en çok iki keşif kolu çıkar."))}</p>` : ""}${dug("kesif", S.p, "goz", _t("Keşif kolu gönder"), { c: "son1", bd: KESIF, kapali: al || dolu })}`}`;
  } else if (S) {
    const c = g.owner[S.p], hl = toprak(g, S.p), hep = g.armies.filter(a => a.p === S.p && !a.ship), L = hep.filter(a => benim(a.o)).sort((a, b) => b.n - a.n), ya = hep.filter(a => !benim(a.o)), sh = surHal(g, S.p), lim = g.fleets.some(f => benim(f.o) && f.p === S.p && !f.path), ids = L.filter(a => O.tik.has(a.id)), yr = ids.some(a => a.path.length || bekleyen(g, a)), yan = {};
    for (const a of ya) yan[a.o] = (yan[a.o] || 0) + a.n;
    h = `<h2>${esc(PROV[S.p].name)}</h2><div class="ord-sah"><i style="background:${ulke(c).col}"></i>${esc(ulke(c).short)}<b style="color:${halRenk[hl]}">${esc(halAd(hl))}</b><span title="${esc(_t("Sur"))}">${"◆".repeat(Math.max(0, g.fort[S.p] || 0))}</span></div>
      ${sh ? `<div class="atl-is atl-sh${sh.onarim ? " on" : ""}"><span>${simgeSvg(sh.onarim ? "cekic" : "kilic")}${esc(sh.ad)}</span><b>${esc(ulke(sh.by).short)}</b><i style="--d:${Math.round((1 - sh.h) * 100)}%"></i></div>` : ""}
      ${Object.keys(yan).map(o => `<div class="ord-sah"><i style="background:${ulke(o).col}"></i>${esc(ulke(o).short)}<b style="color:${atWar(g, g.player, o) ? SAV : YAN}">${simgeSvg("kilic")}${kfmt(yan[o])}</b></div>`).join("")}
      ${eskiyaHtml(g, S.p)}${yatakHtml(g, S.p)}
      ${L.length ? `<div class="ord-l">${L.map(a => ordSatir(a, O.tik.has(a.id))).join("")}</div>` : hl === "ben" ? `<p>${esc(_t("Burada ordun yok."))}</p>` : ""}
      <div class="son1 atl-isler">${L.length ? dug("move", "", "ayak", _t("Yürüt"), { kapali: !ids.length }) + (yr ? dug("dur", "", "kalkan", _t("Dur"), { c: "t" }) : "") + (lim ? dug("ship", "", "gemi", _t("Gemiyle taşı"), { c: "t", kapali: ids.length !== 1 }) : "") : ""}${O.em.seferVar && O.em.seferVar(S.p) ? dug("sefer", S.p, "kilic", _t("Sefer aç"), { c: "k" }) : ""}</div>`;
  } else {
    const L = yiginlar(g).filter(y => benim(y.o));
    const sk = (k, ad) => `<button type="button" role="tab" data-ord="sek" data-arg="${k}" aria-selected="${O.sek === k}">${esc(ad)}</button>`;
    h = `<div class="ord-sk" role="tablist">${sk("ordu", _t("Orduların"))}${sk("ant", _t("Antlaşmalar"))}</div>` + (O.sek === "ant" ? antlasma() : ehvenHtml(g) + `<div class="ord-l">${L.slice(0, 12).map(y => `<button type="button" class="atl-sat" data-ord="sec" data-arg="${y.p}">${simgeSvg(y.yol ? "ayak" : "kilic")}<b>${esc(PROV[y.p].name)}${y.yol ? ` <small>→ ${esc(PROV[y.yol[y.yol.length - 1]].name)} · ${esc(ayYaz(ayYolu(g, y.l[0], y.yol).d.length))}</small>` : ""}</b><span>${y.l.length > 1 ? `<small>${y.l.length}×</small> ` : ""}${kfmt(y.n)}</span></button>`).join("")}</div>`);
  }
  if (p.dataset.h !== h) { p.dataset.h = h; p.innerHTML = h; } ekTazele();
}
function ust() {
  const g = O.g, z = O.em.zaman(), b = (k, ad, yol) => `<button type="button" data-ord="hiz" data-arg="${k}" aria-label="${esc(ad)}" aria-pressed="${O.hiz === k}"${O.hiz === k ? ' class="on"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${yol}" fill="currentColor"/></svg></button>`;
  const h = `<b class="atl-ad">${esc(_t("Ordular"))}</b><span title="${esc(_t("Asker"))}">${simgeSvg("kilic")}<b>${kfmt(armyTotal(g, g.player))}</b></span><span title="${esc(_t("Hazine"))}">${simgeSvg("kese")}<b>${fmtN(g.c[g.player].gold)}</b></span><span class="atl-tar">${esc(dateStr(g))} <b class="ord-s">${esc(z.saat)}</b></span><span class="ord-z" role="group" aria-label="${esc(_t("Zaman"))}">${b(0, _t("Dur"), "M6 4h4v16H6zM14 4h4v16h-4z")}${b(1, _t("Yürüsün"), "M7 4l12 8-12 8z")}${b(2, _t("Hızlı"), "M3 5l9 7-9 7zM12 5l9 7-9 7z")}</span>`;
  const u = q(".atl-ust"); if (u.dataset.h !== h) { u.dataset.h = h; u.innerHTML = h; }
}
const ipucu = s => { const e = q(".ord-ip"); e.textContent = s || ""; e.hidden = !s; };

// ---- seçim ve emir
function sec(S, kamera) {
  O.sec = S; O.T = null; if (S && S.p) { const L = O.g.armies.filter(a => a.p === S.p && !a.ship && benim(a.o)); O.tik = new Set(L.map(a => a.id)); } yollar(); panel();
  ipucu(!S ? "" : O.tik.size && S.p ? _t("Hedef için haritada başka bir şehre dokun.") : "");
  if (kamera && S && S.p) { const [x, z] = sx(S.p); O.s.git(x, z, Math.min(O.s.s.g.uzak, 40)); }
}
function hedefSec(p) {
  const g = O.g, T = O.T; if (!T || !p) return; const L = T.ids.map(i => g.armies.find(a => a.id === i)).filter(Boolean), f = T.kind === "move" ? null : T.kind === "sail" ? g.fleets.find(x => x.id === T.fid) : g.fleets.find(x => benim(x.o) && !x.path && L[0] && x.p === L[0].p), bas = T.kind === "move" ? L[0] && L[0].p : f && f.p; if (!bas) return vazgec();
  T.p = p; T.yak = null; T.bul = false; T.err = ""; T.gc = null; T.son = null; T.n = L.reduce((s, a) => s + a.n, 0); T.yol = null;
  if (p === bas) T.err = _t("Zaten buradasın.");
  else if (T.kind === "move") { const y = landPath(g, bas, p, g.player); if (!y) T.err = _t("Oraya karadan yol yok. Gemiyle taşımayı dene."); else { const r = ayYolu(g, L[0], y); T.yol = yol2(y); T.r = r; T.ay = r.d.length; T.gc = gecis(g, y); T.son = r.son != null && r.son < y.length - 1 ? r.son : null; T.yak = g.armies.filter(a => benim(a.o) && !a.ship && !a.path.length && !T.ids.includes(a.id) && a.p !== p && !seferde(a) && !(g.siege[a.p] && g.siege[a.p].by === g.player)).map(a => { const v = landPath(g, a.p, p, g.player); return v && { id: a.id, ay: ayYolu(g, a, v).d.length }; }).filter(x => x && x.ay <= T.ay + 2).sort((a, b) => a.ay - b.ay).slice(0, 4); } }
  else { const y = GEO.isPort[p] ? seaPath(bas, p) : null; if (!y) T.err = _t("Gemiler buraya gidemez; bir liman seç."); else { const N = y.nodes.map(nodeXY); let ay = 1, pay = 520, ad = 0; for (let i = 1; i < N.length; i++) { const d = Math.hypot(N[i][0] - N[i - 1][0], N[i][1] - N[i - 1][1]); if (ad && d > pay) { ay++; pay = 520; ad = 0; } pay -= d; ad++; } T.ay = ay; T.deniz = egri(N.map(([x, z]) => [X(x), Z(z)]), 5); } }
  sound(T.err ? "hit" : "click"); yollar(); panel(); ipucu(""); const E = T.yol ? T.yol.E : T.deniz; if (E) sigdir(E.q);
}
// Yolun tamamı, panelin dışında kalan açık alana sığar
function sigdir(Q) {
  const s = O.s, p = s.pencere, xs = Q.map(a => a[0]), zs = Q.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), b = 0.688 / s.s.h;
  s.git((x0 + x1) / 2, (z0 + z1) / 2, sik(Math.max((x1 - x0) / (b * Math.max(80, s.s.w - p.sol - p.sag)), (z1 - z0) * 0.83 / (b * Math.max(80, s.s.h - p.ust - p.alt))) * 1.12 + 7, 26, 88));
}
const vazgec = () => { O.T = null; yollar(); panel(); ipucu(""); };
function emirVer() {
  const T = O.T; if (!T || !T.p || T.err) return; let e = null;
  if (T.kind === "sail") e = O.em.hedef({ kind: "sail", id: T.fid }, T.p); else if (T.bul && T.yak) e = bulusma(O.g, [...T.ids.map(id => { const a = O.g.armies.find(x => x.id === id); return { id, ay: ayYolu(O.g, a, landPath(O.g, a.p, T.p, O.g.player)).d.length }; }), ...T.yak], T.p); else for (const id of T.ids) { bulusmaSil(O.g, id); e = O.em.hedef({ kind: T.kind, id }, T.p) || e; }
  if (e) { T.err = e; T.yol = T.deniz = null; sound("hit"); yollar(); return panel(); }
  sound("bow"); const ad = PROV[T.p].name; O.T = null; O.em.kaydet(); O.sec = null; ordularTazele(); ipucu(O.hiz ? _t`Emir verildi: ${ad}` : _t`Emir verildi: ${ad}. Yürümesi için zamanı başlat.`);
}
function tikla(e) {
  const b = e.target.closest("[data-ord]"); if (!b || b.disabled) return; const k = b.dataset.ord, arg = b.dataset.arg, g = O.g; e.stopPropagation(); sound("click");
  if (k === "cik" || k === "sehir" || k === "atlas") return O.em[k](); if (!O.hazir) return;
  if (k === "hiz") { O.hiz = +arg; if (O.hiz && O.T) vazgec(); return ust(); }
  if (k === "sek") { O.sek = arg; return panel(); }
  if (k === "sec") return sec({ p: arg }, true); if (k === "kapat") return sec(null); if (k === "vaz") return vazgec(); if (k === "bulus") { O.T.bul = !O.T.bul; return panel(); } if (k === "kesif") { const e = kesifGonder(g, arg); if (!e) { sound("bow"); O.em.kaydet(); } ordularTazele(); return ipucu(e || _t("Keşif kolu yola çıktı.")); } if (k === "ver") return emirVer(); if (k === "sefer") return O.em.sefer(arg);
  if (k === "kol" || k === "kolgeri") { const e = k === "kol" ? kolGonder(g, +arg) : kolCagir(g, +arg); if (!e) { sound("nal"); O.em.kaydet(); } ordularTazele(); return ipucu(e || (k === "kol" ? _t("Toplama kolu yola çıktı.") : "")); }
  if (k === "tik") { const id = +arg; if (O.tik.has(id)) O.tik.delete(id); else O.tik.add(id); return panel(); }
  if (k === "move" || k === "ship") { O.T = { kind: k, ids: [...O.tik], p: null }; panel(); return ipucu(_t("Bir şehre dokun.")); }
  if (k === "sail") { O.T = { kind: k, fid: +arg, ids: [], p: null }; panel(); return ipucu(_t("Bir kıyı şehrine dokun.")); }
  if (k === "dur") { for (const a of g.armies) if (O.tik.has(a.id)) { a.path = []; bulusmaSil(g, a.id); } O.em.kaydet(); return ordularTazele(); }
  if (k === "geri") { recallFleet(g, +arg); O.em.kaydet(); return ordularTazele(); }
  if (k === "dis") { const [i, c] = arg.split(":"); return O.em.dis(i, c); }
  if (k === "git") { const a = sx(ulke(g.player).cap), c = sx(ulke(arg).cap); return O.s.git((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, sik(Math.hypot(a[0] - c[0], a[1] - c[1]) * 1.9, 30, 80)); }
}
function dokun(px, py) {
  const s = O.s, yak = (L, f, r) => { let y = null, u = r; for (const x of L) { const [a, b] = f(x), d = Math.hypot(a - px, b - py); if (d < u) { u = d; y = x; } } return y; }, ol = s.olcek(), ek = (x, z, h) => s.ekran(x, Math.max(0, s.yuk(x, z)) + h, z);
  const yt = O.T ? null : yak(O.yatY || [], y => ek(y.x, y.z, 0.5 * ol), 26);
  const t = yak(O.tas || [], y => ek(y.x, y.z, 1.1 * ol), 30), f = yak(O.gemi || [], y => ek(y.x, y.z, 0.5), 28), c = yak(PIDS, p => { const [x, z] = sx(p); return ek(x, z, 0.2); }, 34); sound("click");
  if (O.T) return hedefSec(c || (t && t.p));
  if (yt && (!t || !benim(t.o))) { sec({ p: yt.p }); O.tik.clear(); return panel(); }
  if (t && benim(t.o)) return sec({ p: t.p }); if (f && (!c || benim(f.o))) return sec({ don: f.id }); const p = (t && t.p) || c;
  if (p && O.sec && O.sec.p && p !== O.sec.p && O.tik.size) { O.T = { kind: "move", ids: [...O.tik], p: null }; return hedefSec(p); }   // ordu seçiliyken şehre dokununca yol çizilir
  sec(p ? { p } : null);
}

// yatağın yeri: şehrin yanında, karada ve başka şehre değmeyen ilk yön
const YY = new Map();
function yatYer(p, ol) { const [x, z] = sx(p); let a = YY.get(p); if (a == null) { a = 0; for (let i = 0; i < 12; i++) { const b = 2.4 + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 0.52, X1 = x + Math.cos(b) * 2.9, Z1 = z + Math.sin(b) * 2.9; if (O.s.yuk(X1, Z1) > 0.12 && O.s.yuk(X1 + Math.cos(b), Z1 + Math.sin(b)) > 0.08 && !PIDS.some(q => { if (q === p) return false; const s = sx(q); return Math.hypot(s[0] - X1, s[1] - Z1) < 2; })) { a = b; break; } } YY.set(p, a); } const r = 1.3 + 1.55 * ol; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }

// ---- yol şeritleri ve taşların yeri
const bolum = (g, Y) => { const r = []; for (let i = 0; i < Y.y.length - 1; i++) { const c = halRenk[toprak(g, Y.y[i + 1])]; for (let j = Y.E.n[i]; j < Y.E.n[i + 1]; j++) r.push(c); } r.push(r[r.length - 1]); return r; };
function yollar() {
  const s = O.s, g = O.g; if (!s) return; const yeni = new Set(), ciz = (k, p, o) => { yeni.add(k); const im = JSON.stringify([p.length, p[0], p[p.length - 1], o]); if (O.im.get(k) !== im) { O.im.set(k, im); s.yol(k, p, o); } }; O.durak = [];
  for (const y of yiginlar(g)) if (benim(y.o) && y.yol) { const Y = yol2(y.yol), r = ayYolu(g, y.l[0], y.yol); ciz("o" + y.k, Y.E.q, { renk: bolum(g, Y), en: 0.3 }); if (!O.T) r.d.forEach((i, n) => O.durak.push({ yer: sx(y.yol[i]), n: n + 1, son: i === y.yol.length - 1 || i === r.son })); }
  for (const f of g.fleets) if (benim(f.o) && f.path) { const N = f.path.nodes.slice(f.path.done).map(nodeXY).map(([x, z]) => [X(x), Z(z)]); if (N.length > 1) ciz("f" + f.id, egri(N, 5).q, { renk: BEN, en: 0.24 }); }
  const T = O.T; if (T && T.yol) { ciz("T", T.yol.E.q, { renk: bolum(g, T.yol), en: 0.42 }); T.r.d.forEach((i, n) => O.durak.push({ yer: sx(T.yol.y[i]), n: n + 1, son: i === T.yol.y.length - 1 || i === T.r.son })); } if (T && T.deniz) ciz("T", T.deniz.q, { renk: BEN, en: 0.36 });
  // antlaşma yolları: kayıtta varsa çizilir, bozulunca kalkar
  const me = ulke(g.player).cap, tc = ORNEK.ticaret, ic = ORNEK.ittifak; O.tic = null; O.itt = null;
  if (g.c[tc] && g.c[tc].alive && (ticaret(g, tc) || { kalan: 0 }).kalan > 0) { const d = GEO.isPort[me] && GEO.isPort[ulke(tc).cap] ? seaPath(me, ulke(tc).cap) : null, k = d ? null : landPath(g, me, ulke(tc).cap, g.player), N = d ? d.nodes.map(nodeXY) : k ? k.map(pxy) : null; if (N && N.length > 1) { O.tic = egri(N.map(([x, z]) => [X(x), Z(z)]), 5); O.tic.deniz = !!d; ciz("tic", O.tic.q, { renk: "#fff6dc", en: 0.26, tur: 1 }); } }
  if (g.c[ic] && g.c[ic].alive && allied(g, g.player, ic)) { const a = sx(me), b = sx(ulke(ic).cap), l = Math.hypot(a[0] - b[0], a[1] - b[1]), p = Array.from({ length: 30 }, (_, i) => [a[0] + (b[0] - a[0]) * i / 29, a[1] + (b[1] - a[1]) * i / 29]); O.itt = { yer: p[15], h: 0.5 + l * 0.22 }; ciz("itt", p, { renk: DOST, en: 0.34, tur: 2, yay: l * 0.22 }); }
  for (const k of [...O.im.keys()]) if (!yeni.has(k)) { O.im.delete(k); s.yol(k, null); }
  if (T && T.p) s.hedef(...sx(T.p)); else s.hedef(null);
}
const YANI = [[0, 1.25], [1.7, 0.5], [-1.7, 0.5], [0, -1.35], [1.5, -1]];
function yerlestir(dt) {
  const g = O.g, s = O.s, ol = s.olcek(), oran = O.em.zaman().oran, kacinci = {}, N = O.oyna, k = N ? sik((performance.now() - N.t0) / N.sure, 0, 1) : 1, ke = k * k * (3 - 2 * k); O.tas = [];
  for (const y of yiginlar(g)) {
    if (!benim(y.o) && !bilinir(g, y.p)) continue;
    const id = y.l[0].id, no = kacinci[y.p] = (kacinci[y.p] ?? -1) + 1, [ax, az] = YANI[no % YANI.length], [cx, cz] = sx(y.p); let hx = cx + ax * ol, hz = cz + az * ol, yon = 0.25, yurur = false, hemen = false;
    const kus = y.yol && atWar(g, y.o, g.owner[y.p]) && g.siege[y.p] && g.siege[y.p].by === y.o;   // önce kuşatma biter, sonra yürür
    if (y.yol && benim(y.o) && !kus && !N) { const Y = O.yc.get(y.k) || (O.yc.set(y.k, yol2(y.yol)), O.yc.get(y.k)), r = ayYolu(g, y.l[0], y.yol), w = yerde(Y.E, 0, r.d[0], oran), b = 1 - sik(oran * 5, 0, 1); hx = w[0] + ax * ol * b; hz = w[1] + az * ol * b; yon = w[2]; yurur = ordularHiz() > 0 && oran > 0; }
    const m = N && N.ord.get(id); if (m && !benim(y.o) && k < 1) { const w = yerde(m, 0, m.n.length - 1, ke); hx = w[0]; hz = w[1]; yon = w[2]; yurur = hemen = true; }
    let p = O.poz.get(id); if (!p || O.az) p = [hx, hz, yon]; const a = hemen ? 1 : 1 - Math.exp(-dt * (N ? 2.6 : 7)), dx = hx - p[0], dz = hz - p[1]; if (Math.hypot(dx, dz) > 0.25 && !yurur) { yon = Math.atan2(dx, dz); yurur = true; } let dy = yon - p[2]; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); p = [p[0] + dx * a, p[1] + dz * a, p[2] + dy * (1 - Math.exp(-dt * 6))]; for (const q of y.l) O.poz.set(q.id, p);
    O.tas.push({ x: p[0], z: p[1], yon: p[2], n: y.n, renk: ulke(y.o).col, cult: ulke(y.o).cult, buyuk: benim(y.o) || atWar(g, g.player, y.o), yurur, p: y.p, o: y.o, kac: y.l.length, y });
  }
  for (const e of eskiyalar(g)) { const [x, z] = sx(e.p); O.tas.push({ x: x - 1.2 * ol, z: z + 1.5 * ol, yon: 0.5, n: e.n, renk: "#2a201c", cult: "asi", yurur: false, p: e.p, o: "reb", kac: 1, esk: 1, y: { k: "esk" + e.id } }); }
  O.yatY = yataklar(g).filter(y => bilinir(g, y.p)).map(y => { const [x, z] = yatYer(y.p, ol); return { ...y, x, z }; }); s.yat = O.yatY;
  s.kol = kollar(g).map(k => { const [u, don, is] = kolYer(g, k, oran), E = O.yc.get("kol" + k.y) || (O.yc.set("kol" + k.y, egri(k.Y.map(sx))), O.yc.get("kol" + k.y)), w = yerde(E, 0, E.n.length - 1, u), [yx, yz] = yatYer(k.p, ol), b = Math.max(0, u * 6 - 5); return { t: k.n ? k.t : "", x: w[0] + (yx + 1.3 * ol - w[0]) * b, z: w[1] + (yz + 0.9 * ol - w[1]) * b, yon: w[2] + (don ? Math.PI : 0), yurur: !is && ordularHiz() > 0, y: k }; });
  s.ord = O.tas; const lim = {}; O.gemi = g.fleets.map(f => { const [x, y] = f.path ? nodeXY(f.at != null ? f.at : f.path.nodes[f.path.done]) : portOffset(f.p), j = f.path ? 0 : lim[f.p] = (lim[f.p] ?? -1) + 1; let hx = X(x) + j * 1.4 * ol, hz = Z(y) + j * 0.5, yon = f.path ? (b => b ? Math.atan2(b[0] - x, b[1] - y) : 0)(f.path.nodes[f.path.done + 1] != null && nodeXY(f.path.nodes[f.path.done + 1])) : 0.9 + (x % 7) * 0.2; const m = N && N.don.get(f.id); if (m && k < 1) { const w = yerde(m, 0, m.n.length - 1, ke); hx = w[0]; hz = w[1]; yon = w[2]; } return { x: hx, z: hz, yon, renk: ulke(f.o).col, buyuk: benim(f.o) || atWar(g, g.player, f.o), o: f.o, id: f.id, n: f.n }; }); s.don = O.gemi;
  const S = O.sec, t = S && (S.p ? O.tas.find(y => y.p === S.p && benim(y.o)) : O.gemi.find(f => f.id === S.don)); if (t) s.sec(t.x, t.z); else if (S && S.p) s.sec(...sx(S.p)); else s.sec(null);
  // ticaret gemisi: tek gemi, ara sıra; harita kalabalıklaşmaz
  if (O.tic && !O.az) { const c = (performance.now() / 1000 + 4) % 34, gid = c < 17 ? c / 17 : 1 - (c - 17) / 17, g0 = sik(Math.min(gid, 1 - gid) * 14, 0, 1), w = yerde(O.tic, 0, O.tic.n.length - 1, gid); s.ticaretYeri(w[0], w[1], w[2] + (c < 17 ? 0 : Math.PI), g0); } else s.ticaretYeri(0, 0, 0, 0);
  if (N && k >= 1) { O.oyna = null; O.yc.clear(); }
}

// ---- yazılar: önce kendi orduların, sonra düşman, başkent ve yakındaysa öteki şehirler; üst üste binen yazı çıkmaz
const DENIZ = [[() => _t("Akdeniz"), 17.5, 34.6], [() => _t("Karadeniz"), 34, 43.2], [() => _t("Atlas Okyanusu"), -12, 42], [() => _t("Hazar Denizi"), 51, 41.6], [() => _t("Kızıldeniz"), 37.6, 21.5], [() => _t("Baltık"), 19, 57], [() => _t("Kuzey Denizi"), 3.5, 55.6]].map(([t, a, b]) => [t, ...P(a, b)]);
function yazilar() {
  const s = O.s, g = O.g, uz = s.s.hd.uzak, ol = s.olcek(), L = O.tas.map(y => { const [a, b] = s.ekran(y.x, s.yuk(y.x, y.z) + 1.1 * ol, y.z), e = 2100 / uz * ol * 0.42; return { tas: 1, x: a, y: b, en: e, boy: e * 1.2 }; }), W = s.s.w, H = s.s.h, p = s.pencere, x0 = p.sol + 4, x1 = W - p.sag - 4, y0 = p.ust + 4, y1 = H - p.alt - 4;
  const ekle = (k, sinif, html, x, z, h, kay, en, boy = 20) => { const [a, b, c] = s.ekran(x, Math.max(0.05, s.yuk(x, z)) + h, z); if (c > 1) return; const yx = a, yy = b + kay; if (yx < x0 + en / 2 || yx > x1 - en / 2 || yy < y0 + boy / 2 || yy > y1 - boy / 2) return; for (const r of L) if (!(r.tas && !k.startsWith("s")) && Math.abs(r.x - yx) < (r.en + en) / 2 && Math.abs(r.y - yy) < (r.boy + boy) / 2) return; L.push({ k, sinif, html, x: yx, y: yy, en, boy }); };
  for (const d of O.durak) ekle("d" + d.n + d.yer, "ord-dr" + (d.son ? " son" : ""), d.son ? esc(ayYaz(d.n)) : d.n, d.yer[0], d.yer[1], 0.3, -2, d.son ? 52 : 22, 22);
  const tas = y => { const b = benim(y.o), n = kfmt(y.n), sv = atWar(g, g.player, y.o) || y.esk; ekle("t" + y.y.k, "ord-t" + (b ? " ben" : sv ? " sav" : ""), `<i style="background:${y.renk}"></i>${y.kac > 1 ? `<small>${y.kac}×</small>` : ""}${n}`, y.x, y.z + 0.75 * ol, 0, 13, 30 + n.length * 9 + (y.kac > 1 ? 16 : 0), 21); };
  O.tas.filter(y => benim(y.o)).forEach(tas); O.tas.filter(y => y.esk || atWar(g, g.player, y.o)).forEach(tas);
  if (uz < 70) for (const y of O.yatY || []) { const sy = String(y.sv); ekle("y" + y.id, "yt-e", `${KR[y.t]}<b>${sy}</b>`, y.x, y.z + 1.15 * ol, 0, 15, 42, 24); }
  for (const k of s.kol || []) ekle("k" + k.y.y, "yt-e kol", simgeSvg(k.y.n ? "kese" : "ayak"), k.x, k.z, 0.9 * ol, -8, 26, 24);
  if (O.itt) ekle("itt", "ord-an dost", simgeSvg("kalkan"), O.itt.yer[0], O.itt.yer[1], O.itt.h, 0, 26, 26); if (O.tic) { const w = yerde(O.tic, 0, O.tic.n.length - 1, 0.5); ekle("tic", "ord-an", simgeSvg("gemi"), w[0], w[1], 0.2, 0, 26, 26); }
  const sehir = (q, c) => { if (!bilinir(g, q)) return; const [x, z] = sx(q), ad = PROV[q].name; ekle("s" + q, "ord-c " + c + (benim(g.owner[q]) ? " ben" : ""), esc(ad) + (uz < 50 && g.fort[q] ? `<small>${"◆".repeat(g.fort[q])}</small>` : ""), x, z - 0.95 * (PROV[q].cap ? 1.5 : 1), 0.5, -7, ad.length * (c ? 8.6 : 7.4) + 8 + (uz < 50 ? g.fort[q] * 9 : 0), c ? 18 : 15); };
  if (O.sec && O.sec.p) sehir(O.sec.p, "bas"); if (O.T && O.T.p) sehir(O.T.p, "bas"); for (const q of O.bas) sehir(q, "bas"); if (uz < 62) for (const q of O.kent) if (benim(g.owner[q])) sehir(q, ""); if (uz < 44) { for (const q of O.kent) if (!benim(g.owner[q])) sehir(q, ""); } if (uz < 56) O.tas.filter(y => !benim(y.o) && !y.esk && !atWar(g, g.player, y.o)).forEach(tas);
  if (uz > 34) for (const [t, x, y] of DENIZ) { const ad = t(); ekle("z" + x, "ord-dz", esc(ad), X(x), Z(y), 0, 0, ad.length * 11 + 10, 22); }
  const kok = q(".atl-et"), kal = new Set(); for (const r of L) { if (r.tas) continue; kal.add(r.k); let e = O.ya.get(r.k); if (!e) { e = { el: document.createElement("span") }; O.ya.set(r.k, e); kok.append(e.el); } const c = "ord-e " + r.sinif; if (e.c !== c) e.el.className = e.c = c; if (e.h !== r.html) { e.h = r.html; e.el.innerHTML = r.html; } e.el.style.transform = `translate(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px) translate(-50%,-50%)`; }
  for (const [k, e] of O.ya) if (!kal.has(k)) { e.el.remove(); O.ya.delete(k); }
}
const pencere = () => { if (!O.s) return; const k = O.kok.getBoundingClientRect(), r = s => q(s).getBoundingClientRect(), dik = k.width < k.height, p = r(".atl-pan"); O.s.pencere = dik ? { sol: 0, sag: 0, ust: r(".atl-ust").height, alt: k.bottom - p.top } : { sol: r(".atl-sol").right - k.left, sag: k.right - p.left, ust: r(".atl-ust").height, alt: 0 }; };

// ============================================================ ay döndü (realmui haber verir)
const sahip = (x, y) => { const p = provAt(x, y); if (!p) return null; const o = O.g.owner[p]; let r = O.rk.get(o); if (!r) { const c = ulke(o).col; O.rk.set(o, r = { k: o, b: o === O.g.player, c: [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) }); } return r; };
export function ordularAy(ay) {
  if (!O.acik || !O.hazir) return; const g = O.g, me = g.player, yol = m => { const N = m.pts.map(([x, y]) => [X(x), Z(y)]); return egri(N, m.kind === "fleet" ? 5 : 9); }, ord = new Map(), don = new Map(), soz = [];
  for (const m of ay.moves) if (m.pts.length > 1) (m.kind === "army" ? ord : don).set(m.id, yol(m)); O.oyna = { t0: performance.now(), sure: O.az ? 1 : 2400, ord, don }; O.yc.clear();
  for (const a of g.armies) if (benim(a.o) && !a.ship && O.yurudu.has(a.id)) {   // eski savunma kuralı (guardTurn) tehdit altındaki şehre ordu çekebilir: oyuncuya söylenir
    const h = O.yurudu.get(a.id), s = a.path.length ? a.path[a.path.length - 1] : a.p; if (s !== h && (a.path.length || g.owner[s] === me)) soz.push(_t`${PROV[h].name} yolundaki ordun ${PROV[s].name} tarafına savunmaya döndü.`); else if (!a.path.length) soz.push(_t`Ordun ${PROV[a.p].name} şehrine vardı.`); }
  for (const c of ay.conquests) if (c.to === me || c.from === me) soz.push(PROV[c.p].name + ": " + (c.to === me ? _t("fethedildi") : _t("kaybedildi")));
  const savas = ay.battles.some(b => b.A && b.A.o === me || b.B && b.B.o === me); if (soz.length || savas) O.hiz = 0;   // haber varsa zaman durur, sıra oyuncuda
  if (ay.conquests.length) { O.s.sehir.forEach(c => { c.sur = g.fort[c.id] || 0; }); O.s.surYaz(); O.s.sahipTazele(sahip); } ordularTazele(); ipucu(soz[0] || "");
}
export function ordularTazele() {
  if (!O.acik || !O.hazir) return; const g = O.g; if (O.sec && O.sec.don && !g.fleets.some(f => f.id === O.sec.don)) O.sec = null; O.tik = new Set([...O.tik].filter(i => g.armies.some(a => a.id === i && !a.ship && O.sec && a.p === O.sec.p)));
  { const sa = new Set(PIDS.filter(p => bilinir(g, p))); if (O.sisN !== sa.size) { O.sisN = sa.size; O.s.sisAc(sa); } } O.yurudu = new Map(g.armies.filter(a => benim(a.o) && a.path.length).map(a => [a.id, a.path[a.path.length - 1]])); O.yc.clear(); yollar(); panel(); ust();
}
export function ordularGeri() { if (!O.acik || !O.hazir) return false; if (O.T) { vazgec(); return true; } if (O.sec) { sec(null); return true; } return false; }

// ============================================================ kur, aç, kapat
function kur(ana) {
  const k = O.kok = document.createElement("div"); k.className = "atl ord"; const sb = (kk, ic, ad, on) => `<button type="button" data-ord="${kk}" data-arg=""${on ? ' class="on" aria-current="page"' : ""}>${simgeSvg(ic)}<span>${esc(ad)}</span></button>`;
  k.innerHTML = `<div class="ord-sh" role="img" aria-label="${esc(_t("Üç boyutlu sefer haritası"))}"></div><div class="atl-et" aria-hidden="true"></div><div class="atl-ust"></div><nav class="atl-sol" aria-label="${esc(_t("Ordular"))}">${sb("atlas", "harita", _t("Atlas"))}${sb("", "kilic", _t("Ordular"), 1)}${sb("sehir", "gemi", _t("Şehirler"))}${sb("cik", "tac", _t("Saraya dön"))}</nav>
    <aside class="atl-pan"></aside><p class="ord-ip" role="status" hidden></p><div class="atl-yuk" role="status"><b>${esc(_t("Sefer haritası açılıyor"))}</b><i><u></u></i><button type="button" class="atl-d t" data-ord="sehir" data-arg="">${simgeSvg("harita")}<span>${esc(_t("Düz harita"))}</span></button></div>`;
  ana.appendChild(k); O.ac = new AbortController(); const sg = { signal: O.ac.signal }, sh = q(".ord-sh"); k.addEventListener("click", tikla, sg);
  let bas = null; sh.addEventListener("pointerdown", e => { bas = bas ? { iki: 1 } : { x: e.clientX, y: e.clientY }; }, sg); addEventListener("pointerup", e => { const b = bas; bas = null; if (!O.hazir || !b || b.iki || Math.hypot(e.clientX - b.x, e.clientY - b.y) > 9) return; const r = sh.getBoundingClientRect(); dokun(e.clientX - r.left, e.clientY - r.top); }, sg); addEventListener("pointercancel", () => { bas = null; }, sg);
  const ro = new ResizeObserver(() => O.acik && pencere()); ro.observe(k); ro.observe(q(".atl-pan")); O.ac.signal.addEventListener("abort", () => ro.disconnect());
}
// em: cihanharita'nın emirleri + { zaman() → {saat, oran, ortu}, bilesim(a), serdar(a), atlas(), sehir(), cik() } · dustu: 3B açılamazsa
export async function ordularAc(ana, g, em, dustu) {
  if (O.acik) return; Object.assign(O, { acik: true, hazir: false, g, em, s: null, sec: null, T: null, tik: new Set(), hiz: 0, sek: "ordu", oyna: null, poz: new Map(), yc: new Map(), im: new Map(), ya: new Map(), rk: new Map(), durak: [], tas: [], gemi: [], yurudu: new Map(), tic: null, itt: null, az: azHareket() }); kur(ana); ust(); panel();
  const sira = O.sira = (O.sira || 0) + 1, bu = () => O.acik && O.sira === sira, dus = e => { if (!bu()) return; ucHata("sefer", e); ordularKapat(); dustu(); }, cubuk = v => { q(".atl-yuk u").style.width = v + "%"; }, nefes = () => new Promise(r => setTimeout(r, 30));
  O.bas = PIDS.filter(p => PROV[p].cap); O.kent = PIDS.filter(p => !PROV[p].cap).sort((a, b) => PROV[b].inc - PROV[a].inc);
  try {
    cubuk(12); const M = await ucAl("sefer"); if (!bu()) return; cubuk(45); await nefes(); if (!bu()) return; bolgeKur(); const yol = []; for (const a of PIDS) for (const b of GEO.adj[a]) if (a < b) yol.push([pxy(a), pxy(b)]); cubuk(60); await nefes(); if (!bu()) return;
    const tur = { osm: "islam", saf: "islam", tatar: "islam", fas: "islam", rus: "rus" }, [bx, bz] = sx(ulke(g.player).cap);
    const s = O.s = new M.Sefer3(q(".ord-sh"), { sehir: PIDS.map(p => ({ id: p, x: PROV[p].x, y: PROV[p].y, bas: !!PROV[p].cap, tur: tur[ulke(PROV[p].owner).cult] || "eu", sur: g.fort[p] || 0 })), yollar: yol, sahip, bak: { x: bx, z: bz - 1, uzak: 44 } }, { az: O.az, kayip: dus, yavas: ucYavasSoz, tut: e => e.target.closest(".ord-sh") != null && O.hazir });
    s.sisKur(PIDS.filter(p => !bilinir(g, p)).map(p => [p, ...sx(p)])); s.sisIlk = true; O.sisN = -1;
    ekKur({ O, sx, sec, panel, git: (x, z) => s.git(x, z), kuzey: () => { s.s.g.yon = 0; }, hedefAc: (ids, p) => { O.tik = new Set(ids); O.T = { kind: "move", ids, p: null }; hedefSec(p); } });
    cubuk(100); pencere(); O.hazir = true; ordularTazele(); let son = performance.now(), us = 0;
    const don = an => { if (!bu()) return; requestAnimationFrame(don); const z = em.zaman(); if (z.ortu) { son = an; return; } const dt = Math.min(0.1, (an - son) / 1000); son = an; try { yerlestir(dt); s.kare(an); yazilar(); } catch (h) { return dus(h); } if (an - us > 220) { us = an; ust(); ekKare(); } }; requestAnimationFrame(don);
    q(".atl-yuk").classList.add("git"); setTimeout(() => bu() && (q(".atl-yuk").hidden = true), 700); if (!O.g.armies.some(a => benim(a.o))) ipucu(_t("Hiç ordun yok.")); else ipucu(_t("Bir orduna dokun, sonra gideceği şehre dokun."));
  } catch (h) { dus(h); }
}
export function ordularKapat() { if (!O.acik) return; O.acik = O.hazir = false; O.hiz = 0; O.ac.abort(); ekKapat(); if (O.s) try { O.s.kapat(); } catch (e) { console.warn("sefer haritası temizlenemedi:", e && e.message || e); } O.s = null; O.kok.remove(); O.kok = null; for (const m of ["poz", "yc", "im", "ya", "rk"]) O[m].clear(); O.tas = O.gemi = []; }
export const ORDULAR_TEST = { O, sec, hedefSec, emirVer, dokun };
