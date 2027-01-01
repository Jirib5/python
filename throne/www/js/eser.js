// Yapılar (2.64): mimarbaşının büyük eserleri, tek tek. Solda yapının kendisi iskelede yükselir, sağda ad, bir cümle ve tek düğme.
//  Eser bir ay taş isterse (dört ayda bir) parlayan taşa bir kez vurulur: iş bir ay kısalır. Kurallar padisah.js'dedir (PROJ, startProj); eski liste penceresi "Defter"de durur.
import { _t, yuzde } from "./i18n.js";
import { esc, sayi } from "./util.js";
import { monthIdx } from "./realm.js";
import { PROJ, PROJ_BY, projLock, projCost, archOf, ensurePad } from "./padisah.js";
import { seasonOf } from "./mevsim.js";
import { katman } from "./katman.js";
import { santiyeDur, santiyeOn, santiyeCanli, toz } from "./santiye.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket } from "./canli.js";
import { yagis } from "./sahnehava.js";
import { ucAcik, ucAl, ucHata, ucYavasSoz } from "./ucyukle.js";

const W = 400, H = 300, YER = 236, U = { sec: null, vur: 0, m: null, toz: [] };
const is = (g, id) => ensurePad(g).work.find(w => w.id === id);
const tasVar = (g, w) => { const P = ensurePad(g), n = monthIdx(g); return !!w && !w.stall && w.prog < 0.8 && !(P.tas != null && n - P.tas < 4 && n >= P.tas); };
const secili = g => { const P = ensurePad(g); if (!U.sec || !PROJ_BY[U.sec]) U.sec = (P.work[0] || PROJ.find(x => !projLock(g, x.id)) || PROJ.find(x => !P.done[x.id]) || PROJ[0]).id; return U.sec; };
export const eserSec = id => { if (PROJ_BY[id]) { U.sec = id; U.vur = 0; } };

// 3B şantiye (uc/yapi3.js): ilk bakışta iner, inene kadar ve inmezse aşağıdaki resim çizilir. Aynı kaydı (w.prog, P.done) gösterir, hiçbir şey yazmaz.
const UC = { s: null, no: "", bek: false, son: 0, mod: null };
export function eserKapat() { if (UC.s) { const s = UC.s; UC.s = null; UC.no = ""; s.birak(); } clearInterval(UC.nobet); UC.nobet = 0; }
const ucDus = e => { ucHata("yapı", e); const k = document.querySelector(".im.esr.uc"); eserKapat(); if (k) k.classList.remove("uc"); };
function ucCiz(cv, c, w, h, g, id, s, hal, p, parlak) {
  if (!ucAcik()) { if (UC.s) { eserKapat(); cv.closest(".esr").classList.remove("uc"); } return false; } if (!UC.mod) { if (!UC.bek) { UC.bek = true; ucAl("yapi").then(m => { UC.mod = m; }, e => ucHata("yapı", e)).finally(() => { UC.bek = false; }); } return false; }
  const no = id + "|" + s + "|" + (hal === "bit"), kap = cv.parentNode; UC.son = performance.now();
  try {
    if (UC.no !== no) { eserKapat(); UC.s = UC.mod.yapi3(kap, { id, mevsim: s, bitti: hal === "bit", dinle: cv, kayip: ucDus, yavas: ucYavasSoz }); UC.no = no; UC.nobet = setInterval(() => { if (performance.now() - UC.son > 1500) eserKapat(); }, 500); }   // sayfadan çıkılınca ekran kartı boşalır
    UC.s.kap(kap); UC.s.dinleyici(cv); cv.closest(".esr").classList.add("uc"); UC.s.durum(hal, p); UC.s.parla(parlak); UC.s.ciz(performance.now(), azHareket()); c.clearRect(0, 0, w, h); return true;
  } catch (e) { ucDus(e); return false; }
}
window.__esr3 = () => UC.s;
// Resim: santiye.js (1200 × 900). Arka ve ön duran katmanlar bir kez çizilir; insanlar, kağnı, su aralarında akar.
const ARKA = {}, ON = {};
export function eserCiz(cv, c, w, h, t, g, ac) {
  const id = secili(g), k = is(g, id), bit = !!ensurePad(g).done[id], s = seasonOf(g.m).id, o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o; if (azHareket()) t = 1.3; U.m = { o, ox, oy, g, ac, id, k };
  const hv = g.m === 10 || g.m === 2 ? "yagmur" : s;   // kasımda ve martta yağmur
  const hal = bit ? "bit" : !k ? "yok" : k.stall ? "dur" : "is", p = k ? Math.max(0.06, k.prog) : 0, no = `${id}|${s}|${hal}|${Math.round(p * 60)}`, kur = f => { f.save(); f.translate(ox, oy); f.scale(o / 3, o / 3); };
  if (!ucCiz(cv, c, w, h, g, id, hv, hal, p, tasVar(g, k))) {
  katman(ARKA, c, w, h, no, f => { kur(f); santiyeDur(f, id, s, hal, p); f.restore(); });
  kur(c); santiyeCanli(c, t, id, s, hal, p, tasVar(g, k), () => { c.restore(); katman(ON, c, w, h, no, f => { kur(f); santiyeOn(f, id, s, hal); f.restore(); }); kur(c); });
  const now = performance.now(); U.toz = U.toz.filter(q => now - q < 600); for (const T of U.toz) toz(c, (now - T) / 600); c.restore();
  }
  if (s === "kis") yagis(c, w, h, t, "kar"); else if (hv === "yagmur") yagis(c, w, h, t, "yagmur");
  if (!cv.dataset.esr) { cv.dataset.esr = 1; cv.addEventListener("pointerup", e => { const r = cv.getBoundingClientRect(), m = U.m, x = (e.clientX - r.left - m.ox) / m.o, y = (e.clientY - r.top - m.oy) / m.o;
    const u3 = UC.s; if (u3 && u3.surdu) return; const ty = u3 && u3.tasYeri(); if (!u3 && e.target !== cv) return;
    if (tasVar(m.g, m.k) && (u3 ? ty && Math.hypot(e.clientX - r.left - ty[0], e.clientY - r.top - ty[1]) < 44 : Math.hypot(x - 200, y - YER - 30) < 56)) { if (u3) u3.vur(); U.toz.push(performance.now()); titre(12); sound("pick"); U.vur = 0; m.ac("esr-tas", m.id); return; } sound(m.k ? "wood" : "tap"); }); }
}
// Taş yontuldu: iş bir ay ilerler; kalan bedel değişmez
export function eserTas(g, id) { const w = is(g, id); if (!tasVar(g, w)) return false; ensurePad(g).tas = monthIdx(g); w.prog = Math.min(0.98, w.prog + 1 / w.mo); return true; }

// Ekran: sahne bütün sayfayı kaplar; üstte ad ve ilerleme, solda sayılar, sağda emirler, altta dört aşama. Sahnenin içinde yazı yoktur.
const ASAMA = [0, 0.28, 0.6, 0.92, 1.001], UST_KAT = { kirkcesme: () => _t("Üst kemer"), kasimpasa: () => _t("Çatı"), yeniodalar: () => _t("Çatı") };
export function eserSayfa(g) {
  const P = ensurePad(g), id = secili(g), X = PROJ_BY[id], k = is(g, id), bit = P.done[id] != null, i = PROJ.indexOf(X), n = PROJ.length, lk = !k && !bit ? projLock(g, id) : null, c = projCost(g, id), pesin = Math.round(c * 0.3), A = archOf(g), az = g.c[g.player].gold < pesin, tas = tasVar(g, k);
  const ok = q => `<button type="button" class="ins-b ins-ok" data-rw="esr-sec" data-arg="${PROJ[(i + q + n) % n].id}" aria-label="${esc(q < 0 ? _t("Önceki yapı") : _t("Sonraki yapı"))}">${q < 0 ? "‹" : "›"}</button>`, sz = X.info().replace(/\. /g, ".\n").split("\n"), soz = sz.length > 1 ? sz.slice(1).join(" ") : sz[0];
  const kalan = k ? Math.max(1, k.mo - Math.round(k.prog * k.mo)) : 0, p = bit ? 1 : k ? k.prog : 0, dur = k && k.stall, not = bit ? X.done().replace(/\. /g, ".\n").split("\n")[0] : dur ? (k.why === "foe" ? _t("İş durdu: şehir düşman elinde.") : _t("İş durdu: hazine gündeliği ödeyemiyor.")) : tas ? _t("Parlayan taşa vur: iş bir ay kısalır.") : k ? "" : lk || (az ? _t("Hazine yetmiyor.") : soz);
  const sayac = (ic, v, ad) => `<div>${simgeSvg(ic)}<b>${v}</b><small>${esc(ad)}</small></div>`, sol = bit ? "" : k ? sayac("fener", kalan, _t("ay kaldı")) + sayac("kese", sayi(Math.round(k.rest / kalan)), _t("her ay")) : sayac("fener", Math.round(X.mo * A.mul), _t("ay")) + sayac("kese", sayi(c), _t("toplam"));
  const asama = [_t("Temel"), _t("Duvar"), (UST_KAT[id] || (() => _t("Kubbe")))(), _t("Açılış")].map((ad, q) => { const u = bit ? 1 : Math.max(0, Math.min(1, (p - ASAMA[q]) / (ASAMA[q + 1] - ASAMA[q]))), on = !bit && k && p >= ASAMA[q] && p < ASAMA[q + 1]; return `<li class="${u >= 1 ? "bit" : on ? "on" : ""}"${on ? ` aria-current="step"` : ""}><b>${esc(ad)}</b><i style="--k:${Math.round(u * 100)}%"></i></li>`; }).join("");
  return `<div class="im al esr${bit ? " bitti" : ""}"><div class="im-l"><canvas id="esr-cv" aria-label="${esc(X.n())}"></canvas></div>
    <div class="ins-ust">${ok(-1)}<div class="ins-lev"><b>${esc(X.n())}</b>${k ? `<i style="--k:${Math.round(p * 100)}%"><span>${esc(yuzde(Math.round(p * 100)))}</span></i>` : `<small>${esc(A.n())}</small>`}<p class="esr-n" aria-hidden="true">${PROJ.map(q => `<i class="${P.done[q.id] != null ? "bit" : is(g, q.id) ? "is" : ""}${q.id === id ? " on" : ""}"></i>`).join("")}</p></div>${ok(1)}</div>
    ${not ? `<p class="ins-not${dur || lk || az && !k && !bit ? " kot" : ""}">${esc(not)}</p>` : ""}${sol ? `<div class="ins-sol">${sol}</div>` : ""}
    <div class="ins-sag">${k ? `<button type="button" class="ins-b ins-ana${tas ? " parla" : ""}" data-rw="esr-tas" data-arg="${id}"${tas ? "" : " disabled"}>${simgeSvg("cekic")}<b>${esc(_t("Hızlandır"))}</b></button>` : bit ? "" : `<button type="button" class="ins-b ins-ana" data-rw="proj" data-arg="${id}"${lk || az ? " disabled" : ""}>${simgeSvg("cekic")}<b>${esc(_t("Temel at"))}</b><u>${sayi(pesin)}</u></button>`}<button type="button" class="ins-b" data-rw="hassa-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div>
    <ol class="ins-alt">${asama}</ol></div>`;
}
window.__esr = { U, YER };
