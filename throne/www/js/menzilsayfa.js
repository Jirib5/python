// Saltanat yolu ekranı (2.83): hikâye bölümleri, günlük işler ve sandıklar, mevsim şenliği, zafer alayı. Kurallar menzil.js'te, sahneler uc/menzil3.js ve uc/alay3.js'te.
import { _t } from "./i18n.js";
import { esc, sayi } from "./util.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { toast } from "./ui.js";
import { ucAl, ucYavasSoz } from "./ucyukle.js";
import { azHareket } from "./canli.js";
import { monthIdx } from "./realm.js";
import { KR } from "./payitahtsayfa.js";
import { ROMA } from "./ordugah.js";
import { padGor } from "./kusam.js";
import { MONTHS_TR } from "./world.js";
import { men, BOLUM, hedefler, bolumHazir, bolumAl, gunluk, gunBak, gunIs, SANDIK, sandikHazir, sandikIc, sandikAc, senlik, PAY, payOdul, payHazir, payAl, ikram, ikramB, TUR, zaferAd, zaferOdul, zaferAl, zaferSoz, sayilar } from "./menzil.js";

const P = { acik: false }, q = s => P.kok.querySelector(s), im = ad => simgeSvg(ad), nefes = () => new Promise(r => setTimeout(r, 16));
const EK = { itibar: ["tac", () => _t("itibar")], halk: ["kalp", () => _t("halkın huzuru")], duzen: ["terazi", () => _t("düzen")] };
const od = o => `<span class="py-bd mnz-od">${Object.keys(o).filter(k => o[k]).map(k => KR[k] ? `<i>${KR[k]}<b>${sayi(o[k])}</b></i>` : `<i title="${esc(EK[k][1]())}" aria-label="${esc(EK[k][1]())}">${im(EK[k][0])}<b>+${o[k]}</b></i>`).join("")}</span>`;
const dug = (k, arg, ic, ad, o = {}) => `<button type="button" class="atl-d ${o.c || ""}" data-mn="${k}" data-arg="${arg}"${o.kapali ? " disabled" : ""}>${im(ic)}<span>${esc(ad)}</span>${o.b ? `<b>${o.b}</b>` : ""}</button>`;
const cubuk = (v, r) => `<u class="og-cb"><i style="width:${Math.max(0, Math.min(100, v)).toFixed(0)}%${r ? `;background:${r}` : ""}"></i></u>`;
const tarih = ay => `${MONTHS_TR[ay % 12]} ${Math.floor(ay / 12)}`;
export const menzilAcik = () => P.acik;
const is_ = (x, i) => x.ok ? `<li class="ok">${im("onay")}<span>${esc(x.ad)}</span></li>` : `<li><button type="button" data-mn="git" data-arg="${esc(x.git)}">${im(x.ic)}<span>${esc(x.ad)}${x.n > 1 ? `<u class="og-cb"><i style="width:${Math.round(x.v / x.n * 100)}%"></i></u>` : ""}</span>${x.n > 1 ? `<b>${sayi(x.v)}/${sayi(x.n)}</b>` : ""}<em>›</em></button></li>`;
const secBol = () => BOLUM[P.b], zaf = () => men(P.g).zaf.find(z => z.id === P.z) || men(P.g).zaf[0];

function ust() {
  const g = P.g, z = P.em.zaman(), c = g.c[g.player], h = `<b class="atl-ad">${esc(_t("Saltanat"))}</b><span class="py-k" title="${esc(_t("Hazine"))}">${KR.altin}<b>${sayi(Math.round(c.gold))}</b></span><span class="py-k" title="${esc(_t("İtibar"))}">${im("tac")}<b>${sayi(Math.round(c.pres))}</b></span><span class="atl-tar">${esc(z.saat)}</span>`;
  if (h !== P.ustH) { P.ustH = h; q(".atl-ust").innerHTML = h; }
}
function sahne() {
  const S = P.S; if (!S || P.gecis || P.sahne !== "oda") return; const g = P.g, sh = q(".py-sh"), sag = (q(".atl-pan").offsetWidth || 300) / Math.max(1, sh.clientHeight) * 0.268;
  if (P.sek === "bolum") S.goster({ tur: "bolum", id: secBol().id, gor: secBol().id === "kilic" ? padGor(g) : 0, sag }); else if (P.sek === "gun") { const G = gunluk(g); S.goster({ tur: "sandik", hal: [0, 1, 2].map(i => G.al[i] ? 2 : sandikHazir(g, i) ? 1 : 0), sag: sag * 0.9 }); } else if (P.sek === "zafer") { const z = zaf(); S.goster({ tur: "zafer", t: z ? z.t : "meydan", sag }); }
}
function serit() {
  const g = P.g, m = men(g), A = q(".og-alt"); let h = "";
  if (P.sek === "bolum") h = BOLUM.map((b, i) => { const al = i < m.bol, kil = i > m.bol; return `<button type="button" class="mnz-b${P.b === i ? " on" : ""}${al ? " al" : kil ? " kil" : ""}" data-mn="bol" data-arg="${i}" aria-label="${esc(b.ad())}"><i>${al ? im("onay") : kil ? im("kilit") : ROMA[i] || i + 1}</i><small>${esc(b.ad())}</small></button>`; }).join("");
  else if (P.sek === "gun") { const G = gunluk(g); h = SANDIK.map((s, i) => `<button type="button" class="mnz-s${sandikHazir(g, i) ? " haz" : G.al[i] ? " al" : ""}" style="--r:${s.r}" data-mn="sandik" data-arg="${i}">${im(G.al[i] ? "onay" : "sandik")}<span><b>${esc(s.ad())}</b><small>${G.al[i] ? esc(_t("Açıldı")) : sandikHazir(g, i) ? esc(_t("Dokun ve aç")) : `${Math.min(G.top, s.n)}/${s.n}`}</small></span></button>`).join(""); }
  else if (P.sek === "zafer") h = m.zaf.map(z => `<button type="button" class="mnz-s${zaf() === z ? " on" : ""}${z.al ? " al" : " haz"}" style="--r:${z.t === "deniz" ? "#2f8f9f" : z.t === "fetih" ? "#e8b848" : "#a2263f"}" data-mn="zaf" data-arg="${z.id}">${im(z.al ? "onay" : TUR[z.t][1])}<span><b>${esc(zaferAd(z))}</b><small>${esc(TUR[z.t][0]())}</small></span></button>`).join("");
  A.hidden = !h; P.kok.classList.toggle("alt", !!h); const x = A.scrollLeft; if (A.dataset.h !== h) { A.dataset.h = h; A.innerHTML = h; A.scrollLeft = x; } if (P.kaydir) { P.kaydir = false; const on = A.querySelector(".on"); if (on) on.scrollIntoView({ inline: "center", block: "nearest" }); }
}
function levha() {
  const g = P.g, m = men(g), A = q(".atl-pan"); let h = "";
  if (P.sek === "bolum") {
    const b = secBol(), i = P.b, al = i < m.bol, kil = i > m.bol; h = `<p class="mnz-us">${esc(_t`Bölüm ${i + 1}`)}<small>/${BOLUM.length}</small></p><h2>${esc(b.ad())}</h2><p class="py-ne">${esc(b.soz())}</p>`;
    h += kil ? `<p class="og-en">${esc(_t("Önce önceki bölümü bitir."))}</p>` : `<ul class="mnz-l">${(al ? b.h.map(x => ({ ad: x[1](), ok: 1 })) : hedefler(g, b)).map(is_).join("")}</ul>`; if (!al) h += `<div class="mnz-o">${od(b.o)}</div>`; if (al && m.al[b.id] != null) h += `<p class="og-yer">${im("yildiz")}${esc(_t`${tarih(m.al[b.id])} ayında tamamlandı`)}</p>`; else if (!kil && bolumHazir(g)) h += dug("bolal", "", "hediye", _t("Ödülü al"), { c: "mnz-par" });
  } else if (P.sek === "gun") { const G = gunluk(g), L = gunIs(g); h = `<h2>${esc(_t("Günün işleri"))}</h2><div class="mnz-yol">${cubuk(G.top / L.length * 100)}${SANDIK.map((s, i) => `<i style="left:${s.n / L.length * 100}%;--r:${s.r}" class="${G.top >= s.n ? "on" : ""}">${im("sandik")}</i>`).join("")}</div><ul class="mnz-l">${L.map(is_).join("")}</ul><p class="py-ne">${esc(_t("Her ay yeni işler gelir. Açmadığın sandık hazineye kalır."))}</p>`; }
  else if (P.sek === "senlik") {
    const s = senlik(g), B = ikramB(g), ik = s.ik === monthIdx(g), c = g.c[g.player]; h = `<h2>${esc(s.S.ad())}</h2><p class="py-ne">${esc(s.S.soz())}</p><p class="mnz-kal">${im("kumsaati")}${esc(_t`${s.kalan} ay kaldı`)}<b>${im("yildiz")}${s.p}</b></p>${cubuk(s.p / PAY[2] * 100, s.S.r)}<ul class="mnz-p">${PAY.map((n, i) => `<li class="${s.al[i] ? "al" : payHazir(g, i) ? "haz" : ""}"><em>${n}</em>${od(payOdul(g, i))}${i === 2 && !m.hat[s.k] ? `<i class="mnz-h" title="${esc(s.S.hat())}">${im(s.S.ic)}</i>` : ""}${s.al[i] ? im("onay") : payHazir(g, i) ? `<button type="button" data-mn="pay" data-arg="${i}">${esc(_t("Al"))}</button>` : ""}</li>`).join("")}</ul>${dug("ikram", "", "sofra", ik ? _t("Bu ay ikram dağıtıldı") : _t("Halka ikram dağıt"), { kapali: ik || c.gold < B.altin, b: ik ? "" : `${KR.altin}${B.altin}` })}<p class="py-ne">${esc(m.hat[s.k] ? `${s.S.hat()}: ${s.S.ne()}` : _t`Sonunda hatıra: ${s.S.hat()}. ${s.S.ne()}`)}</p>`;
  } else { const z = zaf(); h = z ? `<p class="mnz-us">${esc(TUR[z.t][0]())}</p><h2>${esc(zaferAd(z))}</h2><p class="py-ne">${esc(tarih(z.ay))}${zaferSoz(z) ? ` · ${esc(_t`${zaferSoz(z)} ordusuna karşı`)}` : ""}</p>${z.n ? `<p class="og-yer">${im("kilic")}${esc(_t`Karşında ${sayi(z.n)} asker vardı`)}</p>` : ""}${z.al ? `<p class="og-yer">${im("onay")}${esc(_t("Alay yapıldı."))}</p>` : od(zaferOdul(g, z))}${dug("alay", z.id, "bayrak", z.al ? _t("Alayı yeniden seyret") : _t("Zafer alayı düzenle"), { c: z.al ? "ksm-iki" : "mnz-par" })}` : `<h2>${esc(_t("Zafer köşesi"))}</h2><p class="py-ne">${esc(_t("Kazandığın savaşlar ve aldığın şehirler burada bekler. Her zafer için bir alay düzenlersin."))}</p>${dug("git", "harita", "harita", _t("Haritaya git"))}`; }
  if (P.levH !== h) { P.levH = h; A.innerHTML = h; } A.hidden = P.sahne === "alay";
}
function hepsi() { if (!P.acik || !P.hazir) return; for (const b of P.kok.querySelectorAll(".atl-sol [data-mn=sek]")) { const on = b.dataset.arg === P.sek; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "page" : "false"); } const N = sayilar(P.g); for (const k in N) { const e = q(".mnz-n-" + k); e.hidden = !N[k]; e.textContent = N[k]; } ust(); serit(); levha(); sahne(); }
function kutla(a, b, o) { const k = q(".py-kut"); k.innerHTML = `<small>${esc(a)}</small><b>${esc(b)}</b>${o ? od(o) : ""}`; k.hidden = false; k.classList.remove("oy"); void k.offsetWidth; k.classList.add("oy"); clearTimeout(P.kutT); P.kutT = setTimeout(() => { if (P.acik) q(".py-kut").hidden = true; }, 2600); }
const KUR = { oda: M => new M.Menzil3(q(".py-sh"), { az: P.az, mv: P.em.mevsim, tut: () => false, kayip: P.dus, yavas: ucYavasSoz }), senlik: M => new M.Meydan88(q(".py-sh"), { tur: "senlik", az: P.az, mv: senlik(P.g).k, sag: (q(".atl-pan").offsetWidth || 300) / Math.max(1, q(".py-sh").clientHeight) * 0.3, kayip: P.dus, yavas: ucYavasSoz }), alay: M => new M.Meydan88(q(".py-sh"), { tur: "alay", az: P.az, mv: P.em.mevsim, gor: padGor(P.g), z: zaf().t, kayip: P.dus, yavas: ucYavasSoz, olay: () => alayBit() }) };
// biri kapanmadan öbürü açılmaz
async function gecis(ad, sahneAd) {
  if (P.sahne === sahneAd) return true; const no = P.no, y = q(".atl-yuk"); P.gecis = true; y.hidden = false; y.classList.remove("git"); q(".atl-yuk b").textContent = ad; q(".atl-yuk u").style.width = "30%"; await nefes(); await nefes(); if (!P.acik || P.no !== no) return false; if (P.S) { P.S.kapat(); P.S = null; }
  P.sahne = sahneAd; P.kok.classList.toggle("alay", sahneAd === "alay"); try { P.S = KUR[sahneAd](P.M3); } catch (e) { P.gecis = false; P.dus(e); return false; } q(".atl-yuk u").style.width = "90%"; await nefes(); if (!P.acik || P.no !== no) return false; P.gecis = false; y.classList.add("git"); setTimeout(() => P.acik && P.no === no && !P.gecis && (y.hidden = true), 700); hepsi(); return true;
}
async function alayAc(id) { P.z = +id; P.odul = null; q(".mnz-gec").hidden = false; P.kok.classList.add("alay"); levha(); sound("davul"); P.mar = 0; if (!await gecis(_t("Alay kuruluyor"), "alay")) return; sound("horn"); }
function alayBit() { if (P.sahne !== "alay") return; const z = zaf(), o = zaferAl(P.g, z.id); P.em.kaydet(); sound("zafer"); q(".mnz-gec").hidden = true; const e = q(".mnz-son"); e.innerHTML = `<h2>${esc(_t("Yaşa padişahım!"))}</h2><p class="py-ne">${esc(zaferAd(z))} · ${esc(TUR[z.t][0]())}</p>${o ? od(o) : ""}${dug("alayk", "", "onay", _t("Tamam"))}`; e.hidden = false; ust(); }
function git(y) { menzilKapat(); P.em.cik(); return P.em.git(y); }
function is(k, arg) {
  const g = P.g; if (k === "cik") { sound("click"); menzilKapat(); return P.em.cik(); } if (k === "git") { sound("click"); return git(arg); } if (P.gecis) return;
  if (k === "sek") { if (P.sahne === "alay") return; sound("click"); P.sek = arg; P.kaydir = true; if (arg === "bolum") P.b = Math.min(men(g).bol, BOLUM.length - 1); if (arg === "zafer") P.z = (men(g).zaf.find(z => !z.al) || {}).id; return arg === "senlik" ? gecis(senlik(g).S.ad(), "senlik") : P.sahne === "oda" ? hepsi() : gecis(_t("Saltanat yolu"), "oda"); }
  if (k === "bol") { sound("page"); P.b = +arg; return hepsi(); } if (k === "zaf") { sound("tap"); P.z = +arg; return hepsi(); }
  if (k === "bolal") { const b = bolumAl(g); if (!b) return hepsi(); sound("story"); setTimeout(() => P.acik && sound("zafer"), 300); P.em.kaydet(); kutla(_t("Bölüm tamam"), b.ad(), b.o); clearTimeout(P.bolT); P.bolT = setTimeout(() => { if (P.acik && P.sek === "bolum") { P.b = Math.min(men(g).bol, BOLUM.length - 1); P.kaydir = true; sound("page"); hepsi(); } }, 2200); return hepsi(); }
  if (k === "sandik") { const i = +arg, o = sandikAc(g, i); if (!o) { sound("tap"); if (!gunluk(g).al[i]) toast(_t`${SANDIK[i].n - gunluk(g).top} iş daha bitir.`); return; } sound("kilit"); setTimeout(() => P.acik && sound("altin"), 420); P.em.kaydet(); if (P.S && P.S.ac) P.S.ac(i); kutla(_t("Sandık açıldı"), SANDIK[i].ad(), o); return hepsi(); }
  if (k === "pay") { const r = payAl(g, +arg); if (!r) return hepsi(); sound(r.hat ? "zafer" : "altin"); P.em.kaydet(); kutla(senlik(g).S.ad(), r.hat ? senlik(g).S.hat() : _t("Şenlik ödülü"), r.o); return hepsi(); }
  if (k === "ikram") { const e = ikram(g); if (e) { sound("hit"); toast(e); } else { sound("alkis"); P.em.kaydet(); } return hepsi(); }
  if (k === "alay") return alayAc(arg); if (k === "gec") { sound("click"); return alayBit(); } if (k === "alayk") { sound("click"); q(".mnz-son").hidden = true; P.ustH = ""; return gecis(_t("Saltanat yolu"), "oda"); }
}
function kokKur(ana) {
  const k = P.kok = document.createElement("div"); k.className = "atl py og mnz"; const sb = (kk, arg, ic, ad) => `<button type="button" data-mn="${kk}" data-arg="${arg}">${im(ic)}<span>${esc(ad)}</span>${kk === "sek" ? `<i class="mnz-n mnz-n-${arg}" hidden></i>` : ""}</button>`;
  k.innerHTML = `<div class="ord-sh py-sh" role="img" aria-label="${esc(_t("Üç boyutlu saltanat yolu"))}"></div><div class="atl-ust"></div><nav class="atl-sol" aria-label="${esc(_t("Saltanat yolu"))}">${sb("sek", "bolum", "kitap", _t("Hikâye"))}${sb("sek", "gun", "sandik", _t("Sandıklar"))}${sb("sek", "senlik", "lale", _t("Şenlik"))}${sb("sek", "zafer", "bayrak", _t("Zafer"))}${sb("cik", "", "geri", _t("Geri"))}</nav><div class="og-alt" hidden></div><aside class="atl-pan" hidden></aside><button type="button" class="mnz-gec" data-mn="gec" data-arg="" hidden>${esc(_t("Geç"))} ›</button><div class="ksm-son mnz-son" hidden></div><div class="py-kut" role="status" hidden></div><div class="atl-yuk" role="status"><b>${esc(_t("Saltanat yolu"))}</b><i><u></u></i></div>`;
  ana.appendChild(k); P.ac = new AbortController(); const sg = { signal: P.ac.signal }, sh = q(".py-sh"); k.addEventListener("click", e => { const d = e.target.closest("[data-mn]"); if (d && !d.disabled) { e.stopPropagation(); if (d.dataset.mn === "cik" || P.hazir) is(d.dataset.mn, d.dataset.arg); } }, sg);
  let x = null, x0 = 0, y0 = 0, id = null; sh.addEventListener("pointerdown", e => { if (id != null) return; id = e.pointerId; x = x0 = e.clientX; y0 = e.clientY; }, sg); addEventListener("pointermove", e => { if (e.pointerId !== id || !P.hazir || !P.S) return; P.S.cevir(e.clientX - x); x = e.clientX; }, sg);
  addEventListener("pointerup", e => { if (e.pointerId !== id) return; id = null; if (P.hazir && P.S && P.sek === "gun" && P.S.hangi && Math.hypot(e.clientX - x0, e.clientY - y0) < 9) { const i = P.S.hangi(e.clientX, e.clientY); if (i >= 0) is("sandik", i); } }, sg); addEventListener("pointercancel", e => { if (e.pointerId === id) id = null; }, sg);
  addEventListener("keydown", e => { if (e.key !== "Escape" || !document.getElementById("modal").hidden) return; e.stopImmediatePropagation(); if (P.sahne === "alay") { if (!P.gecis) q(".mnz-son").hidden ? alayBit() : is("alayk"); } else is("cik"); }, { capture: true, signal: P.ac.signal });
}
// em: { zaman(), kaydet(), cik(), git(yer), mevsim } · sek: bolum, gun, senlik, zafer · dustu: 3B açılamazsa
export async function menzilAc(ana, g, em, sek, dustu) {
  if (P.acik) return; gunBak(g); const N = sayilar(g); sek = ["bolum", "gun", "senlik", "zafer"].includes(sek) ? sek : N.bolum ? "bolum" : N.zafer ? "zafer" : N.gun ? "gun" : "bolum"; const sen = sek === "senlik";
  Object.assign(P, { acik: true, hazir: false, gecis: false, g, em, S: null, sek, b: Math.min(men(g).bol, BOLUM.length - 1), z: (men(g).zaf.find(z => !z.al) || {}).id, az: azHareket(), ustH: "", levH: null, ay: monthIdx(g), kaydir: true, sahne: sen ? "senlik" : "oda" });
  kokKur(ana); ust(); const no = P.no = (P.no || 0) + 1, bu = () => P.acik && P.no === no, cb = v => { q(".atl-yuk u").style.width = v + "%"; }; P.dus = e => { if (!bu()) return; console.warn("saltanat yolu 3B düştü:", e && e.message || e); menzilKapat(); em.cik(); dustu(); };
  try {
    cb(20); const M = P.M3 = await ucAl("menzil"); if (!bu()) return; cb(50); await nefes(); if (!bu()) return; levha(); P.S = KUR[P.sahne](M); cb(80); await nefes(); if (!bu()) return; P.hazir = true; hepsi(); cb(100); let s0 = performance.now(), us = 0;
    const don = an => { if (!bu()) return; requestAnimationFrame(don); if (em.zaman().ortu || !P.S) { s0 = an; return; } const dt = Math.min(0.1, (an - s0) / 1000); s0 = an; try { P.S.ciz(dt, an); if (P.sahne === "alay" && !P.gecis && q(".mnz-son").hidden && an > P.mar) { P.mar = an + 690; sound("davul"); } if (an - us > 400) { us = an; ust(); if (monthIdx(g) !== P.ay) { P.ay = monthIdx(g); if (P.sahne === "senlik" && P.S.mv !== senlik(g).k) { P.sahne = ""; gecis(senlik(g).S.ad(), "senlik"); } else if (P.sahne === "oda" && P.sek === "gun") { P.S.no = ""; P.S.tur = ""; } hepsi(); } } } catch (h) { P.dus(h); } }; requestAnimationFrame(don);
    q(".atl-yuk").classList.add("git"); setTimeout(() => bu() && !P.gecis && (q(".atl-yuk").hidden = true), 700);
  } catch (e) { P.dus(e); }
}
export function menzilKapat() { if (!P.acik) return; P.acik = false; clearTimeout(P.kutT); clearTimeout(P.bolT); if (P.ac) P.ac.abort(); if (P.S) try { P.S.kapat(); } catch (e) { console.warn("saltanat yolu temizlenemedi:", e && e.message || e); } P.S = P.M3 = null; P.hazir = false; if (P.kok) P.kok.remove(); P.kok = null; }
export const MENZIL_TEST = { P };
