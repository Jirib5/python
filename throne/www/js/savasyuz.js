// Otomatik savaş ekranının saati, 3B yüzü ve çubukları (2.72). Kuralı yoktur: kaydı oynatır, bitişi realmui.js bilir.
import { _t, yuzde } from "./i18n.js";
import { esc } from "./util.js";
import { COUNTRIES, PROV } from "./world.js";
import { fmtN } from "./realm.js";
import { sound } from "./audio.js";
import { azHareket, k01 } from "./canli.js";
import { drawBattle, savasUst, BATTLE_LEN } from "./battle.js";
import { ucAcik, ucAl, ucHata, ucYavasSoz } from "./ucyukle.js";
const HIZ3 = { land: 0.52, naval: 0.52, siege: 0.42 };   // 3B'de olay daha ağır akar: 12 saniye
const TEMIZ = { o: "reb", n0: 0, n1: 0 };
const temiz = b => { const s = x => ({ ...TEMIZ, ...(x || {}), o: x && COUNTRIES[x.o] ? x.o : "reb" }), u = x => COUNTRIES[x] ? x : "reb"; return b.kind === "siege" ? { ...b, from: u(b.from), to: u(b.to) } : { ...b, win: b.win === "B" ? "B" : "A", A: s(b.A), B: s(b.B) }; };   // eksik kayıt sahneyi düşürmesin
const ic = x => `<svg viewBox="0 0 24 24" aria-hidden="true">${x}</svg>`, IK = { kus: '<path d="M12 5C6 5 2.5 12 2.5 12S6 19 12 19s9.5-7 9.5-7S18 5 12 5z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>', yer: '<path d="M12 3v13M6 11l6 6 6-6M5 21h14" stroke="currentColor" stroke-width="2.2" fill="none"/>', hiz: '<path d="M3 5l8 7-8 7zM12 5l8 7-8 7z" fill="currentColor"/>', dur: '<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>', sur: '<path d="M6 4l14 8-14 8z" fill="currentColor"/>', gec: '<path d="M4 5l8 7-8 7zM12 5l7 7-7 7zM19 5h2v14h-2z" fill="currentColor"/>' };
let Y = null;   // açık yüz
export function savasKapat() { if (!Y) return; const y = Y; Y = null; if (y.u3) try { y.u3.birak(); } catch (e) { /* zaten gitti */ } y.kok.remove(); y.cv.classList.remove("uc"); }
// sıradaki savaş: saat sıfırlanır, 3B sahne arkadan gelir
export function savasAc(cv, b, ay, gec) {
  savasKapat(); const kok = document.createElement("div"), B = { b: temiz(b), bt: 0, z: 0, son: performance.now(), hiz: 1, dur: false, u3: null, kok, cv, goz: "" }; Y = B; kok.id = "sv"; kok.innerHTML = '<div class="sv-3"></div><div class="sv-u"></div><div class="sv-g"></div><div class="sv-z"></div>'; cv.after(kok); ciz(B);
  kok.addEventListener("click", e => { const d = e.target.closest("[data-sv]"); if (!d || Y !== B) return; const k = d.dataset.sv; sound("click"); if (k === "hiz") B.hiz = B.hiz === 1 ? 2 : B.hiz === 2 ? 3 : 1; if (k === "dur") B.dur = !B.dur; if (k === "gec") { B.dur = false; return gec(); } if (B.u3 && (k === "kus" || k === "yer")) { B.goz = B.goz === k ? "" : k; if (!B.goz) B.u3.merkez(); else if (k === "kus") B.u3.kusbakisi(); else B.u3.yereIn(); } ciz(B); });
  if (ucAcik()) ucAl("savas").then(m => { if (Y !== B) return; const t0 = performance.now(); B.u3 = m.savas3(kok.querySelector(".sv-3"), B.b, { C: o => COUNTRIES[o] || COUNTRIES.reb, ay, dinle: cv, yavas: ucYavasSoz, kayip: e => dus(B, e) }); B.u3.ciz(B.bt, B.z, azHareket()); cv.classList.add("uc"); B.acilis = performance.now() - t0; ciz(B); }).catch(e => { if (B.u3) dus(B, e); else ucHata("savaş", e); });
  return B;
}
function dus(B, e) { if (!B.u3) return; const u = B.u3; B.u3 = null; ucHata("savaş", e); try { u.birak(); } catch (q) { /* zaten gitti */ } B.cv.classList.remove("uc"); if (Y === B) ciz(B); }
function ciz(B) {
  const q = s => B.kok.querySelector(s), d = (k, i, y, a) => `<button type="button" data-sv="${k}"${a || ""}>${ic(IK[i])}<span>${y}</span></button>`;
  q(".sv-g").innerHTML = B.u3 ? d("kus", "kus", B.goz === "kus" ? _t("Merkez") : _t("Kuşbakışı")) + d("yer", "yer", B.goz === "yer" ? _t("Yukarı") : _t("Yere in")) : "";
  q(".sv-z").innerHTML = d("hiz", "hiz", B.hiz + "×", ` aria-label="${_t("Hız")} ${B.hiz}"`) + d("dur", B.dur ? "sur" : "dur", B.dur ? _t("Sürdür") : _t("Duraklat"), ` aria-pressed="${B.dur}"`) + d("gec", "gec", _t("Geç")); B.kok.classList.toggle("dur", B.dur); B.yaz = -1;
}
function ust(B) {   // üst bar: iki taraf, o anki sayı ve moral; kayıttaki ilk ve son sayı arasında yürür
  const k = Math.round(B.bt * 5); if (B.yaz === k) return; B.yaz = k; const b = B.b, el = B.kok.querySelector(".sv-u"), ad = PROV[b.p] ? PROV[b.p].name : "";
  if (b.kind === "siege") { const p = Math.round(100 * k01((B.bt - 0.7) / 2.3)), yn = (o, d, m) => `<span class="yn${d ? " d" : ""}"><i class="ms" style="--r:${COUNTRIES[o].col}"></i><span><b>${esc(COUNTRIES[o].short)}</b><u><s style="width:${m}%"></s></u></span></span>`; el.innerHTML = yn(b.to, 0, 100) + `<span class="or"><b>${esc(ad)}</b><em>${_t("Sur")} ${yuzde(100 - p)}</em></span>` + yn(b.from, 1, Math.max(0, 100 - p)); return; }
  const g = k01((B.bt - 2.8) / 2), yn = (s, i) => { const n = Math.round(s.n0 - (s.n0 - s.n1) * g), kz = b.win === (i ? "B" : "A"), m = Math.round(100 - (kz ? 22 : 100) * g); return `<span class="yn${i ? " d" : ""}"><i class="ms" style="--r:${COUNTRIES[s.o].col}"></i><span><b>${esc(COUNTRIES[s.o].short)}</b><em>${fmtN(n)}</em><u aria-label="${_t("Moral")} ${m}"><s style="width:${m}%"></s></u></span></span>`; };
  el.innerHTML = yn(b.A, 0) + `<span class="or"><b>${esc(ad)}</b><em>${b.kind === "naval" ? _t("Deniz savaşı") : _t("Meydan savaşı")}</em></span>` + yn(b.B, 1);
}
// her kare: saati yürütür, çizer, savaşın saniyesini döner. dondur: karar beklenirken an durur
export function savasKare(B, now, ctx, w, h, dondur) {
  const g = Math.min(0.25, Math.max(0, (now - B.son) / 1000)) * (B.dur ? 0 : B.hiz), L = (BATTLE_LEN[B.b.kind] || 6) + 3; B.son = now; B.z += g; if (!dondur) B.bt = Math.min(L, B.bt + g * (B.u3 ? HIZ3[B.b.kind] || 0.52 : 1)); ust(B);
  if (B.u3) { ctx.clearRect(0, 0, w, h); try { B.u3.ciz(B.bt, B.z, azHareket()); savasUst(ctx, w, h, B.b, B.bt, true); return B.bt; } catch (e) { dus(B, e); } }
  drawBattle(ctx, w, h, B.b, B.bt); return B.bt;
}
export const savasSurdu = () => !!(Y && Y.u3 && Y.u3.surdu());
if (window.THRONE) window.__sv = () => Y;
