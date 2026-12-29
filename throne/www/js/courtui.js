// Divan sahnesi: Kubbealtı'nda paşalar konuşur, sen karar verirsin.
// Bir sahne: { bg: divan|gece|sefer, t, x, who: [kişi], adv: [[kişi, söz]], ch: [seçim] }
import { _t, isEN } from "./i18n.js";
import { drawTalker, nameTag } from "./talker.js";
import { VEZIR } from "./basliklar.js";
import { PASHA_LOOK, exprOf, whoName, resolveChoice, choiceLock, chanceOf, scaledCost, TRAIT_TR, T as huyDeger } from "./court.js";
import { $, esc, firstSentence } from "./util.js";
import { sound, sfx } from "./audio.js";
import { toast } from "./ui.js";
import { drawYilBg } from "./yillar.js";
import { H as FH } from "./flat.js";
import { person } from "./life.js";
import { olc, etkiGoster } from "./karar.js";
import { rehberGor } from "./sarayrehber.js";
import { gelenekYaz, usulYaz, gecenYil } from "./gelenek.js";
import { izOlc, izYaz } from "./rapor.js";
import { tahmin, oyunMu } from "./tahmin.js";
import { nesneCiz, sehpa } from "./nesne.js";
import { esyaSec } from "./nesne3.js";
import { vezirSec } from "./sade.js";
import { gordu } from "./tazelik.js";
import { sorular, cevap } from "./sorusor.js";
import { kararSimge, simgeSvg } from "./simge.js";
import { azHareket, cik, yay, yumusak, k01 } from "./canli.js";
import { agizSure } from "./sozsure.js";
import { kendiYuz, kendiStil } from "./kendi.js";
import { divanBg, haremBg, limanBg, seferBg, sokakBg, sokakGeceBg, geceBg, kuyrukBg, karKoy } from "./sahne3.js";
import { havaBul, isik, yagis } from "./sahnehava.js";

const CU = { scene: null, speaker: null, talkT: 0, t0: 0, g: null, done: null, result: null, traits: null, fade: 0 };
export const courtActive = () => !!CU.scene;
export const courtSahne = () => CU.scene;

function ensureDom() {
  if ($("rw-court")) return;
  const d = document.createElement("div");
  d.id = "rw-court"; d.hidden = true;
  d.innerHTML = `<canvas id="rwc-cv"></canvas><div class="rwc-panel"><h2 id="rwc-t"></h2><div id="rwc-x" class="rwc-x"></div><div id="rwc-adv" class="rwc-adv"></div><div id="rwc-sor" class="rwc-sor"></div><div id="rwc-ch" class="rwc-ch"></div></div>`;
  $("realm").appendChild(d);
  d.addEventListener("click", e => {
    if (CU.tepki) { tepkiBit(); return; }
    const a = e.target.closest("[data-adv]"); if (a) { CU.cevap = null; speak(a.dataset.adv); document.querySelector("#rw-court .rwc-panel").classList.remove("yeni"); renderPanel(); return; }
    const q = e.target.closest("[data-sor]"); if (q) { sorDokun(q.dataset.sor); return; }
    const c = e.target.closest("[data-ch]"); if (c && !c.disabled) { if (CU.scene) choose(+c.dataset.ch); return; }
    const l = e.target.closest("[data-lk]"); if (l) { if (CU.scene) lockHelp(CU.scene.ch[+l.dataset.lk]); return; }
    const n = e.target.closest("[data-next]"); if (n) { advance(); return; }
  });
}
// secim: ilk sahnede oyuncunun seçtiği cevap uygulanmadan hemen önce çağrılır
let sulhKanca = null;
export const sulhBagla = f => { sulhKanca = f; };
let topKanca = null;
export const topBagla = f => { topKanca = f; };   // kuşatma topu: seçim { top: şehir }
let oyunKanca = null;
export const oyunBagla = f => { oyunKanca = f; };   // karardan açılan tam ekran oyun: seçim { oyun: ad }
let delilKanca = null;
let davaKanca = null;
export const davaBagla = f => { davaKanca = f; };   // dava sahnesi (dava.js): { dava: dava kaydı } taşıyan sahne uzun metin yerine iki kişilik oyun olur
export const delilAc = (id, f) => delilKanca ? delilKanca(id, f) : f(null);
export const delilBagla = f => { delilKanca = f; };   // dava delili: seçim { delil: dava türü }; dönen true/false zarın yerine geçer, null zara bırakır
let kacisKanca = null;
export const kacisBagla = f => { kacisKanca = f; };   // damlardan kaçış: seçim { kacis: 1 }
let zehirKanca = null;
export const zehirBagla = f => { zehirKanca = f; };   // zehirli sofra: seçim { zehir: tertibin başı }; ölüm dönerse saltanat biter
export function showCourt(scene, g, done, secim = null) {
  if (scene.dava && davaKanca) { gordu(g, scene); return davaKanca(scene, g, done); }
  ensureDom();
  clearTimeout(CU.tepkiSaat); CU.tepki = null; CU.scene = scene; CU.sord = {}; CU.cevap = null; CU.g = g; CU.done = done; CU.secim = secim; CU.result = null; CU.t0 = performance.now(); CU.fade = 0;
  if (CU.perde == null || CU.t0 - CU.perde > 60000) CU.perde = CU.t0;   // perde dakikada en çok bir kez açılır; art arda gelen işler beklemesin
  CU.speaker = null; CU.yuz = {}; CU.yer = {}; yeniPanel();
  $("rw-court").hidden = false; gordu(g, scene);
  if (scene.adv && scene.adv.length) speak(scene.adv[0][0]); else speak((scene.who || [])[0]);
  renderPanel();
  sound("story");
}
// söz sahibi: danışman kendi öğüdünü, yalnız kalmış kişi sahnedeki tırnak içi sözünü söyler; ağzı söz kadar oynar
function speak(id) {
  CU.speaker = id || null; CU.talkT = performance.now(); const s = CU.scene, a = s && id && (s.adv || []).find(x => x[0] === id), t = a ? a[1] : id && s && !(s.adv || []).length ? tirnak(s.x) : "";
  CU.sure = t ? agizSure(t) / 1000 : 3.2;
}
const tirnak = s => { const L = [...String(s || "").split(/\n\n+/)[0].matchAll(/["“]([^"”]{4,})["”]/g)].map(m => m[1]); return L.join(" ").slice(0, 220); };
// yazı ve düğmeler sırayla belirir: yalnız yeni sahnede ve sonuçta, danışmana her dokunuşta değil
function yeniPanel() { const p = document.querySelector("#rw-court .rwc-panel"); if (!p) return; p.classList.remove("yeni"); void p.offsetWidth; p.classList.add("yeni"); p.scrollTop = 0; }
const paras = s => String(s || "").split(/\n\n+/).map(p => "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>").join("");
// İlk paragraf görünür, gerisi "Ayrıntı" altında (1.15)
// İlk bakışta tek cümle: uzun ilk paragrafın ilk cümlesi görünür, gerisi "Ayrıntı"nın altında.
const layered = s => {
  const ps = firstSentence(String(s || "").split(/\n\n+/));
  return ps.length < 2 ? paras(s) : paras(ps[0]) + `<details class="rwc-more"><summary>${esc(_t("Ayrıntı"))}</summary>${paras(ps.slice(1).join("\n\n"))}</details>`;
};
// ":" sonrası: adayın farkı ya da ince ayrıntı
const kalan = t => { const i = t.indexOf(": "); return i > 6 && i < t.length - 4 ? t.slice(i + 2) : ""; };
// seçeneğin altındaki etkiler: yeşil yukarı, kırmızı aşağı ok
// 2.64: düğmede yalnız kimin sevineceği ve kimin darılacağı yazar, ne kadar olduğu değil; karar puan toplama işi olmasın
const etki = L => { const e = [...(L || [])].sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0]; return e ? `<span class="${e.v > 0 ? "ok" : "bad"}">${e.yalin ? "" : `<i>${e.v > 0 ? "▲" : "▼"}</i> `}${esc(e.ad)}</span>` : ""; };
const tahminAl = (c, g) => { if (c.__ong === undefined) Object.defineProperty(c, "__ong", { value: tahmin(g, c), configurable: true }); return c.__ong; };
function onGoru(c, g) {
  if (CU.scene && CU.scene.ikna && c.huy) return "";
  if (oyunMu(c)) return `<div class="rwc-et"><span class="oy">${esc(_t("Kendin oynarsın"))}</span></div>`;
  tahminAl(c, g);
  const T = c.__ong && { ...c.__ong }; if (T && c.cost) for (const k of ["iyi", "kotu"]) if (T[k]) T[k] = T[k].filter(e => e.k !== "gold"); if (T) T.bos = !T.iyi.length && !(T.kotu && T.kotu.length); const ek = kalan(c.t); if (!T || (T.bos && ek)) return ek ? `<div class="rwc-et"><span class="oy">${esc(ek)}</span></div>` : "";
  if (T.kotu && T.kotu.length) return `<div class="rwc-et"><b>✓</b>${etki(T.iyi) || "–"}</div><div class="rwc-et"><b class="k">✗</b>${etki(T.kotu)}</div>`;
  return T.bos ? "" : `<div class="rwc-et">${etki(T.iyi.filter(e => e.v > 0))}${etki(T.iyi.filter(e => e.v < 0))}</div>`;
}
const emojiAyir = s => { const m = String(s).match(/^(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}]*)\s*/u); return m ? [m[1], s.slice(m[0].length)] : ["", s]; };
function renderPanel() {
  const s = CU.scene, g = CU.g; if (!s) return;
  $("rwc-t").textContent = s.t;
  if (CU.result) {
    $("rwc-x").innerHTML = (s.ikna ? paras : layered)(CU.result.text || "…");
    $("rwc-adv").innerHTML = ""; $("rwc-sor").innerHTML = "";
    $("rwc-ch").classList.remove("cok", "kart");
    $("rwc-ch").innerHTML = `<button type="button" class="b main" data-next="1">${CU.result.next ? _t("Devam") : _t("Tamam")}</button>`;
    return;
  }
  $("rwc-x").innerHTML = s.tam ? paras(s.x) : layered(s.x);
  // Tek söz görünür; öteki danışmanlar adına dokununca konuşur
  const adv = s.adv || [], cv = CU.cevap, on = cv ? [cv.kim, cv.x] : adv.find(a => a[0] === CU.speaker) || adv[0];
  $("rwc-adv").innerHTML = (adv.length > 1 ? `<div class="rwc-kis">${adv.map(([id]) => `<button type="button" class="chip${on && on[0] === id ? " on" : ""}" data-adv="${esc(id)}">${esc(whoName(g, id))}</button>`).join("")}</div>` : "")
    + (on ? `<div class="rwc-say on">${adv.length > 1 && adv.some(a => a[0] === on[0]) ? "" : `<b>${esc(whoName(g, on[0]))}</b>`}<span>${esc(on[1]).replace(/\n/g, "<br>")}</span>${cv && cv.not ? `<em>${esc(cv.not)}</em>` : ""}</div>` : "");
  cikisYolu(s, g);
  $("rwc-ch").classList.toggle("cok", (s.ch || []).length > 2); $("rwc-ch").classList.add("kart");
  const kot = c => { const T = c && tahminAl(c, g); return T && !T.bos && [...T.iyi, ...(T.kotu || [])].every(e => e.v < 0); };
  let vz = (s.ch || []).filter(c => !choiceLock(g, c)).length > 1 && g && g.court ? vezirSec(g, s) : null; if (kot(vz) || s.golge === 2 || s.ikna || s.oz) vz = null; s.ogut = vz;   // yalnız zarar getiren yolu sadrazam da önermez
  $("rwc-ch").innerHTML = (s.ch || []).map((c, i) => {
    const lock = choiceLock(g, c);
    const cost = c.cost ? scaledCost(g, c.cost) : 0, poor = cost && g.c.osm.gold < cost;
    // Kısa etiket (1.15): ":" öncesi düğmede, gerisi dokunmadan önce ipucu olarak (title); bedel ve şans simgeyle
    const meta = [cost ? "🪙 −" + cost : "", c.chance != null && !lock && !c.delil ? zarWord(chanceOf(g, c)) : "", !lock && (c.huy || c.need) ? "<br>💬 " + TRAIT_TR[c.huy || c.need[0]] + " " + huyDeger(g, c.huy || c.need[0]) : ""].filter(Boolean).join("  ");
    const full = c.t, cut = full.indexOf(": "), [em, short] = emojiAyir(cut > 6 && cut < full.length - 4 ? full.slice(0, cut) : full);
    const ic = em ? `<i class="sm-k em">${em}</i>` : "";
    if (lock) return `<button type="button" class="b locked" data-lk="${i}" aria-disabled="true"><i class="sm-k">${simgeSvg("kilit")}</i><span class="rwc-g"><span class="rwc-tt">${esc(short)}</span><small class="rwc-lk">${esc(TRAIT_TR[c.need[0]] || "")} ${c.need[1]}</small></span></button>`;
    const on = poor ? "" : onGoru(c, g), en = c.__ong && !c.__ong.bos ? (c.__ong.iyi[0] || (c.__ong.kotu || [])[0] || {}).k : null;
    return `<button type="button" class="b${c === vz && !poor ? " main" : ""}${c.kendi ? " kendi" : ""}"${c.kendi ? kendiStil() : ""} data-ch="${i}"${poor ? " disabled" : ""}${short !== full ? ` title="${esc(full)}"` : ""}>${c.kendi ? `<i class="sm-k yz ken"><img alt="" src="${kendiYuz()}"></i>` : ic || `<i class="sm-k">${simgeSvg(kararSimge(short, en))}</i>`}<span class="rwc-g"><span class="rwc-tt">${esc(short)}</span>${c === vz && !poor ? `<em class="rwc-vz">${simgeSvg("tac")}<span>${esc(_t("Sadrazamın fikri"))}</span></em>` : ""}${gecenYil(g, s, c) ? `<em class="rwc-vz gy" title="${esc(_t("Geçen yılki kararın"))}">⏳ <span>${esc(_t("Geçen yılki kararın"))}</span></em>` : ""}${meta ? `<small>${esc(meta).replace("&lt;br&gt;", "<br>")}</small>` : ""}${c.minus ? `<em class="rwc-minus">⚖ ${esc(c.minus)}</em>` : ""}${poor ? `<small class="rwc-lk">${esc(_t("Hazine yetmiyor."))}</small>` : on}</span></button>`;
  }).join("") + (s.gelSor ? `<label class="rwc-gel"><input type="checkbox" id="rwc-gel"${CU.gel ? " checked" : ""}> <span>${esc(_t("Her yıl böyle olsun (dört yıl sorma)"))}</span></label>` : "");
  const Q = sorular(g, s, CU.speaker || (s.who || [])[0], CU.sord); $("rwc-sor").innerHTML = Q.length ? `<i>${simgeSvg("kulak")}</i>` + Q.map(q => `<button type="button" class="chip" data-sor="${q.k}">${esc(q.q)}</button>`).join("") : "";
}
// Karar vermeden önce sorulan soru (sorusor.js): cevap söz kutusunda, soru bir daha çıkmaz
function sorDokun(k) {
  const s = CU.scene, id = CU.speaker || (s && (s.who || [])[0]); if (!s || CU.result) return;
  const c = cevap(CU.g, s, id, k); if (!c || !c.kim) return;
  CU.sord[k === "sen" ? "sen:" + c.kim : k] = 1; CU.cevap = c; sound("page");
  if ((s.who || []).includes(c.kim)) { CU.speaker = c.kim; CU.talkT = performance.now(); CU.sure = agizSure(c.x) / 1000; }
  document.querySelector("#rw-court .rwc-panel").classList.remove("yeni"); renderPanel();
}
// Hazine boşken ya da yetenek yetmezken bütün seçenekler kapanabilir: oyuncu kilitlenmesin diye bedeli olan bir çıkış
function cikisYolu(s, g) {
  if (!s.ch || !s.ch.length || s.ch.some(c => !choiceLock(g, c) && !(c.cost && g.c.osm.gold < scaledCost(g, c.cost)))) return;
  s.ch.push({ t: _t("Elimiz boş: işi ertele"), cikis: 1, fx: g => { if (g && g.c && g.c.osm) g.c.osm.pres -= 3; return _t("İş sürüncemede kaldı. Bunu gören gözler unutmaz: şan −3."); } });
}
// Kilitli seçeneğe basınca: hangi yetenek, ne kadar, nasıl gelişir
const HOW = {
  zeka: () => _t("Zekâ, \"Padişahın bir günü\"nde İlim meclisini seçince gelişir: hocalarla sohbet, kütüphanede kitap."),
  gozlem: () => _t("Gözlem, İlim meclisiyle ve tebdil-i kıyafetle çarşıyı dinleyince gelişir."),
  ikna: () => _t("İkna, İlim meclisinde tartışarak ve elçi gönderip kabul ederek gelişir."),
  siyasi: () => _t("Siyasi bilgi, \"Padişahın bir günü\"nde Divan'ı seçince ve divan kararlarıyla gelişir."),
  sabir: () => _t("Sabır, Divan'da uzun davaları dinledikçe ve kuşatmalarda gelişir."),
  sosyal: () => _t("Sohbet becerisi, \"Padişahın bir günü\"nde Harem'i seçince, elçilerle ve tebdil-i kıyafetle gelişir."),
  kuvvet: () => _t("Kuvvet, \"Padişahın bir günü\"nde Av ya da Ocak teftişiyle gelişir."),
  dayaniklilik: () => _t("Dayanıklılık, \"Padişahın bir günü\"nde Av'la gelişir."),
  binicilik: () => _t("Binicilik, \"Padişahın bir günü\"nde Av'la gelişir."),
  cesaret: () => _t("Cesaret, Av, Ocak teftişi ve seferde ordunun başında olmakla gelişir."),
};
// Şans: "🎲 10'da 3"
const zarWord = p => { const n = Math.max(1, Math.min(9, Math.round(p * 10))); return isEN ? `🎲 ${n} in 10` : `🎲 10'da ${n}`; };
function lockHelp(c) {
  const lock = c && choiceLock(CU.g, c); if (!lock) return;
  const k = c.need[0];
  sound("kilit");
  const box = $("rwc-ch").querySelector(".rwc-help") || Object.assign(document.createElement("p"), { className: "rwc-help" });
  box.textContent = "🔒 " + lock + " " + (HOW[k] ? HOW[k]() : "");
  $("rwc-ch").appendChild(box);
}
// Karar verilince salondakilerin yüzü bir an değişir (sevinen, kaygılanan), sonra sıradaki işe geçilir; dokunuş beklemeyi atlar
function tepki(s, c) {
  const kim = (s.who || []).filter(Boolean); if (!kim.length || azHareket()) { finish(); return; }
  const T = c.__ong || {}, iyi = (T.iyi || []).length, kotu = (T.kotu || []).length;
  CU.tepki = iyi > kotu ? "mutlu" : kotu > iyi ? "endiseli" : "dusunceli"; CU.talkT = 0; CU.yuz = CU.yuz || {};
  const p = document.querySelector("#rw-court .rwc-panel"); if (p) p.classList.add("oldu");
  const b = document.querySelector(`#rwc-ch [data-ch="${s.ch.indexOf(c)}"]`); if (b) b.classList.add("secili");
  CU.tepkiSaat = setTimeout(tepkiBit, 900);
}
function tepkiBit() { clearTimeout(CU.tepkiSaat); if (!CU.tepki) return; CU.tepki = null; const p = document.querySelector("#rw-court .rwc-panel"); if (p) p.classList.remove("oldu"); finish(); }
function choose(i) {
  const s = CU.scene, c = s && s.ch[i]; if (!c || CU.tepki) return;
  if (c.delil && delilKanca && !c.__dl) { const s0 = s; return delilKanca(c.delil, r => { if (CU.scene !== s0) return; c.__dl = 1; if (r != null) { c.chance = r ? 1 : 0; c.__el = 1; } choose(i); }); }
  CU.son = c;
  if (CU.secim) { const f = CU.secim; CU.secim = null; f(s, c); }
  if (!c.fx && !c.cost && c.chance == null) { finish(); return; }
  const hep = s.gelSor && $("rwc-gel") && $("rwc-gel").checked;
  const once = olc(CU.g), iz = izOlc(CU.g), r = resolveChoice(CU.g, s, c);
  rehberGor(CU.g, "karar"); izYaz(CU.g, s, c, iz); usulYaz(CU.g, s, c);
  if (!r.died && !r.gameover && (r.text || !r.next)) etkiGoster(once, olc(CU.g));
  if (hep && gelenekYaz(CU.g, s, i, r)) toast(_t("Usul deftere yazıldı: dört yıl sorulmadan yürüyecek."), 3600);
  if (r.ok === false || r.kill || r.gameover || r.revolt) { sound("hit"); sfx("dus"); } else sfx(r.ok ? "tamam" : "yuksel");
  CU.result = r; if ((c.__el || !r.text) && r.next) return advance();   // delili kendi elinle buldun: ara metin yok, doğru hükme
  yeniPanel();
  if (r.dead) speak(null);
  if (!r.text && !r.next && !r.crowned && !r.gameover) { finish(); return; }
  // Kısa sonuç (≤26 kelime) ayrı "Tamam" penceresi açmaz: bildirim olur, sıradaki iş gelir
  if (!s.ikna && r.text && !r.next && !r.crowned && !r.gameover && !r.dead && !r.kill && !r.revolt && r.ok !== false
    && String(r.text).trim().split(/\s+/).length <= 26) { toast(r.text, 4200); tepki(s, c); return; }
  renderPanel();
}
// Söz kutusu resmin üstüne biniyorsa üst kenarı nerede? (yatay ekran) Yalnız kutu ya da ekran değişince ölçülür.
function sozUstu(W, H) {
  const el = $("rwc-adv").lastElementChild, ad = W + "x" + H + (el ? el.textContent : ""); if (CU.suAd === ad) return CU.su;
  CU.suAd = ad; const k = $("rwc-cv").getBoundingClientRect(), q = el && el.getBoundingClientRect();
  return CU.su = q && q.height && k.height && q.top < k.bottom - 4 && q.left < k.left + k.width * 0.7 ? (q.top - k.top) / k.height : 1;
}
function advance() {
  const r = CU.result;
  if (r && r.next) { const n = r.next; CU.result = null; CU.scene = n; CU.sord = {}; CU.cevap = null; CU.t0 = performance.now(); CU.yer = {}; yeniPanel(); speak(n.adv && n.adv.length ? n.adv[0][0] : (n.who || [])[0]); renderPanel(); sound("page"); return; }
  finish();
}
function finish() {
  const r = CU.result, done = CU.done;
  CU.scene = null; CU.result = null; $("rw-court").hidden = true;
  const son = CU.son, bit = () => done && done(r || {}); CU.son = null;
  if (son && son.sulh && sulhKanca && !(r && r.died)) return sulhKanca(son.sulh, bit);   // art arda sahnelerde son karar pazarlıksa önce terazi
  if (son && son.oyun && oyunKanca && !(r && r.died)) return oyunKanca(son.oyun, bit);
  if (son && son.kacis && kacisKanca && !(r && r.died)) return kacisKanca(bit);
  if (son && "zehir" in son && zehirKanca && !(r && r.died)) return zehirKanca(son.zehir, z => done && done(z && z.died ? z : r || {}));
  if (son && son.top && topKanca && !(r && r.died)) return topKanca(son.top, bit);
  bit();
}

// ============================================================ çizim
const TAU = Math.PI * 2;
const EXPR = { sultanMurad: "gururlu", kementci: "sogukkanli", hasoda: "sogukkanli", valide: "endiseli", murad: "gururlu", sinan: "sogukkanli", hekim: "endiseli", yeniceri: "ofkeli", dervis: "supheli" };
function fit(c) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect();
  const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return [ctx, r.width, r.height];
}
export function drawCourtFrame(now) {
  if (!CU.scene) return;
  const c = $("rwc-cv"); if (!c) return;
  const [ctx, w, h] = fit(c);
  const t = (now - CU.t0) / 1000;
  // sahne alanı: geniş ekranda sol %58, dar ekranda üst
  const wide = w > h * 1.05 && (w > 760 || h < 520);
  const W = wide ? w * 0.58 : w, H = wide ? h : Math.min(h * 0.42, w * 0.8);
  ctx.save();
  ctx.fillStyle = "#1a0a08"; ctx.fillRect(0, 0, w, h);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const bg = sceneBg(CU.scene), az = azHareket();
  // kamera: sahne açılırken bir adım geriden gelir, sonra çok yavaş yaklaşır; arka plan insanlardan az kayar (derinlik)
  const pk = az ? 1 : cik(t / 1.5), zm = az ? 1 : 1.075 - 0.065 * pk + 0.03 * yumusak(t / 26), px = az ? 0 : Math.sin(t * 0.13) * W * 0.004;
  const kam = f => { const z = 1 + (zm - 1) * f; ctx.translate(W / 2 + px * f, H * 0.62); ctx.scale(z, z); ctx.translate(-W / 2, -H * 0.62); };
  const hava = havaBul(CU.scene, CU.g); karKoy(hava === "kar");
  ctx.save(); kam(1);
  if (bg === "divan") divanBg(ctx, W, H, t); else if (bg === "sefer") seferBg(ctx, W, H, t); else if (bg === "sehir") sokakBg(ctx, W, H, t); else if (bg === "sokakgece") sokakGeceBg(ctx, W, H, t);
  else if (bg === "kuyruk") kuyrukBg(ctx, W, H, t);
  else if (bg === "yil") drawYilBg(ctx, W, H, t, CU.scene.yil);
  else if (bg === "tabut") drawTabutBg(ctx, W, H, t);
  else if (bg === "kardes") drawKardesBg(ctx, W, H, t);
  else if (bg === "liman") limanBg(ctx, W, H, t); else if (bg === "harem") haremBg(ctx, W, H, t); else geceBg(ctx, W, H, t);
  karKoy(false); ctx.restore(); isik(ctx, W, H, hava, bg === "sokakgece"); ctx.save(); kam(1.7);
  drawPeople(ctx, W, H, t, bg, now); { const e = esyaSec(CU.scene); if (e) nesneCiz(ctx, e, W, H, t, sozUstu(W, H), (bg === "divan" || bg === "harem") && (CU.scene.who || []).length > 1 ? (W < H * 1.4 ? 0.72 : 0.9) : 1); }
  ctx.restore();
  if (hava) yagis(ctx, W, H, az ? 1 : t, hava); else if (!az) havada(ctx, W, H, t, bg);
  // kenar karartma
  const v = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.3, W / 2, H * 0.55, Math.max(W, H) * 0.8);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(10,3,2,.55)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  if (!az) perde(ctx, W, H, (now - CU.perde) / 1000);
  ctx.restore();
}
// Havada asılı ışıklı toz (iç mekân) ya da savrulan yaprak ve kül (dışarı)
function havada(ctx, w, h, t, bg) {
  if (bg === "tabut" || bg === "kardes") return;   // kendi karı ve tozu var
  const ic = bg === "divan" || bg === "harem";
  for (let i = 0; i < 22; i++) {
    const a = i * 2.399, v = 0.4 + (i % 5) * 0.16, x = (((i * 0.7549) % 1) * w + t * v * (ic ? 5 : 26) + Math.sin(t * 0.5 + a) * w * 0.02) % w, y = ((((i * 0.5698) % 1) * h - t * v * (ic ? 4 : -9)) % h + h) % h;
    const p = 0.5 + 0.5 * Math.sin(t * 1.3 + a);
    ctx.fillStyle = ic || bg === "gece" ? `rgba(255,226,160,${0.08 + 0.24 * p})` : `rgba(240,226,190,${0.1 + 0.2 * p})`;
    ctx.beginPath(); ctx.arc(x, y, h * (0.0016 + (i % 4) * 0.0009), 0, TAU); ctx.fill();
  }
}
// Açılış perdesi: kırmızı kadife iki yana toplanır, etekleri geriden gelir
function perde(ctx, w, h, t) {
  if (t > 1.15) return;
  const k = yumusak((t - 0.05) / 1.0);
  for (const d of [-1, 1]) {
    ctx.save(); ctx.translate(w / 2, 0); ctx.scale(d, 1);
    const x0 = k * w * 0.56, lag = Math.sin(k01(t / 1.1) * Math.PI) * w * 0.05;
    const kenar = () => { ctx.moveTo(x0, 0); ctx.quadraticCurveTo(x0 + lag * 0.3, h * 0.55, x0 - lag, h); };
    ctx.beginPath(); kenar(); ctx.lineTo(w * 0.62, h); ctx.lineTo(w * 0.62, 0); ctx.closePath();
    const g = ctx.createLinearGradient(x0, 0, w * 0.56, 0), n = 6; for (let i = 0; i <= n * 2; i++) g.addColorStop(i / (n * 2), i % 2 ? "#8a1a22" : "#4a0a12"); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "#d9b26a"; ctx.lineWidth = Math.max(2, h * 0.012); ctx.beginPath(); kenar(); ctx.stroke(); ctx.restore();
  }
}
// Aralık 1574, Orta Kapı önü: babanın tabutunun ardından beş küçük tabut. Kar yağıyor.
function drawTabutBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.7); g.addColorStop(0, "#39435a"); g.addColorStop(1, "#a3a6b0"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const gy = h * 0.72, gx = w * 0.7, R = (c, x, y, a, b) => { ctx.fillStyle = c; ctx.fillRect(x, y, a, b); };
  // sur: taş sıraları, mazgallar, kar
  R("#6d6c74", 0, h * 0.34, w, gy - h * 0.34); ctx.strokeStyle = "rgba(40,40,52,.35)"; ctx.lineWidth = 1; for (let j = 0; j < 12; j++) { const y = h * (0.36 + j * 0.032); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); for (let i = 0; i < 22; i++) { const x = (i + (j % 2) * 0.5) * w / 21; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h * 0.032); ctx.stroke(); } }
  for (let x = 0; x < w; x += h * 0.055) { R("#6d6c74", x, h * 0.305, h * 0.034, h * 0.04); R("#e9ecf1", x, h * 0.3, h * 0.034, h * 0.008); }
  // Orta Kapı: iki sekizgen kule, karlı kurşun külah
  for (const k of [-1, 1]) { const tx = gx + k * h * 0.17, tw = h * 0.13; R("#7a7982", tx - tw / 2, h * 0.24, tw, gy - h * 0.24); R("rgba(20,20,30,.18)", tx + tw * 0.15, h * 0.24, tw * 0.35, gy - h * 0.24); R("#8c8b94", tx - tw * 0.56, h * 0.24, tw * 1.12, h * 0.018); ctx.fillStyle = "#4c5668"; ctx.beginPath(); ctx.moveTo(tx - tw * 0.6, h * 0.24); ctx.lineTo(tx, h * 0.02); ctx.lineTo(tx + tw * 0.6, h * 0.24); ctx.fill(); ctx.fillStyle = "#e6e9ee"; ctx.beginPath(); ctx.moveTo(tx - tw * 0.6, h * 0.24); ctx.lineTo(tx, h * 0.02); ctx.lineTo(tx + tw * 0.04, h * 0.1); ctx.lineTo(tx - tw * 0.12, h * 0.17); ctx.lineTo(tx - tw * 0.08, h * 0.24); ctx.fill(); R("#d8b45a", tx - 1, -h * 0.01, 2, h * 0.035); for (const wy of [0.33, 0.48]) { ctx.fillStyle = "#22242e"; ctx.beginPath(); ctx.ellipse(tx, h * wy, tw * 0.07, h * 0.024, 0, 0, TAU); ctx.fill(); } }
  ctx.fillStyle = "#85848c"; ctx.beginPath(); ctx.moveTo(gx - h * 0.1, gy); ctx.lineTo(gx - h * 0.1, h * 0.46); ctx.quadraticCurveTo(gx - h * 0.06, h * 0.37, gx, h * 0.35); ctx.quadraticCurveTo(gx + h * 0.06, h * 0.37, gx + h * 0.1, h * 0.46); ctx.lineTo(gx + h * 0.1, gy); ctx.fill();
  ctx.fillStyle = "#14151c"; ctx.beginPath(); ctx.moveTo(gx - h * 0.075, gy); ctx.lineTo(gx - h * 0.075, h * 0.48); ctx.quadraticCurveTo(gx - h * 0.04, h * 0.41, gx, h * 0.395); ctx.quadraticCurveTo(gx + h * 0.04, h * 0.41, gx + h * 0.075, h * 0.48); ctx.lineTo(gx + h * 0.075, gy); ctx.fill();
  for (const [x, s] of [[0.07, 0.42], [0.17, 0.5], [0.4, 0.44], [0.95, 0.46]]) { ctx.save(); ctx.translate(w * x, 0); FH.cypress(ctx, 0, gy + h * 0.01, h * s, 0); ctx.restore(); ctx.fillStyle = "rgba(236,240,246,.6)"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(w * x - h * 0.012, gy - h * s * (0.25 + k * 0.14), h * 0.02 * (1 - k * 0.13), h * 0.007, -0.3, 0, TAU); ctx.fill(); } }
  R("#dfe3e9", 0, gy, w, h - gy); R("rgba(120,126,142,.28)", 0, gy + h * 0.1, w, h * 0.1); ctx.fillStyle = "rgba(110,116,134,.4)"; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.ellipse((i * 137 % 100) / 100 * w, gy + h * (0.11 + (i * 53 % 9) / 100), 5, 2, 0, 0, TAU); ctx.fill(); }
  const yas = (x, y, s, i, o) => person(ctx, x, y, s, { t: t * 0.5 + i, seed: i, robe: ["#22242e", "#2a2430", "#1e2a34"][i % 3], sash: "#3a3a44", hat: "sarik", beard: ["#2a1a10", "#8a8078", "#e4e0d8", "#4a3018"][i % 4], beardLen: 0.5 + (i % 3) * 0.4, look: 0.3, ...o });
  // duvar dibinde boynu bükük bekleyenler
  if (w > h * 1.15) for (let i = 0; i < 6; i++) { const x = w * (0.05 + i * 0.065); yas(x, gy + h * 0.035 + (i % 2) * h * 0.01, h * 0.2, i, { act: "stand", dir: 1, armTo: [0.05, -0.5], backTo: [0.02, -0.5] }); }
  // tabutlar omuzda: önde Sultan Selim, ardında beş küçük
  const dr = Math.min(t * h * 0.004, w * 0.04), tabut = (x, y, L, big, i) => {
    const s = Math.min(h * 0.23, w * 0.17), top = y - s * 0.8, k = big ? 1 : 0.8; yas(x - L * 0.36, y - h * 0.012, s, i + 1, { act: "walk", dir: -1, amp: 0.35, armTo: [0.06, -0.86] }); yas(x + L * 0.36, y - h * 0.012, s, i + 2, { act: "walk", dir: -1, amp: 0.35, armTo: [0.06, -0.86] });
    ctx.fillStyle = "#5a3a22"; ctx.fillRect(x - L * 0.62, top - s * 0.02, L * 1.24, s * 0.045); ctx.fillStyle = big ? "#1d5a38" : "#2d6a46"; ctx.beginPath(); ctx.moveTo(x - L / 2, top); ctx.lineTo(x - L / 2, top - s * 0.18 * k); ctx.lineTo(x - L * 0.42, top - s * 0.3 * k); ctx.lineTo(x + L * 0.44, top - s * 0.24 * k); ctx.lineTo(x + L / 2, top - s * 0.14 * k); ctx.lineTo(x + L / 2, top); ctx.fill(); ctx.strokeStyle = "#d8b45a"; ctx.lineWidth = Math.max(1, s * 0.014); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - L / 2, top - s * 0.1 * k); ctx.lineTo(x + L / 2, top - s * 0.08 * k); ctx.stroke(); for (let q = 0; q < (big ? 6 : 3); q++) { ctx.fillStyle = "#d8b45a"; ctx.beginPath(); ctx.arc(x - L * 0.36 + q * L * (big ? 0.14 : 0.3), top - s * 0.045, s * 0.014, 0, TAU); ctx.fill(); }
    const kx = x - L * 0.46, ky = top - s * 0.32 * k; ctx.fillStyle = big ? "#f6f2ea" : "#ece6d8"; ctx.beginPath(); ctx.ellipse(kx, ky, s * 0.1 * k, s * 0.075 * k, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = "rgba(120,110,90,.6)"; ctx.stroke(); ctx.fillStyle = "#a02430"; ctx.beginPath(); ctx.ellipse(kx, ky - s * 0.07 * k, s * 0.045 * k, s * 0.04 * k, 0, 0, TAU); ctx.fill(); if (big) { ctx.strokeStyle = "#f4ead2"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(kx, ky - s * 0.08); ctx.quadraticCurveTo(kx + s * 0.03, ky - s * 0.2, kx - s * 0.02, ky - s * 0.27); ctx.stroke(); }
    yas(x, y + h * 0.012, s, i, { act: "walk", dir: -1, amp: 0.35, armTo: [0.06, -0.86] }); };
  tabut(w * 0.17 - dr, gy + h * 0.13, Math.min(h * 0.3, w * 0.24), true, 0);
  for (let i = 0; i < 5; i++) tabut(w * (0.4 + i * 0.135) - dr, gy + h * (0.12 + (i % 2) * 0.075), Math.min(h * 0.125, w * 0.1), false, i + 3);
  // öndeki izler ve kar
  ctx.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 90; i++) { const x = ((i * 97 + t * (12 + i % 7 * 3)) % 100) / 100 * w * 1.0 + Math.sin(t + i) * 6, y = ((i * 41 + t * (5 + i % 5)) % 100) / 100 * h; ctx.beginPath(); ctx.arc((i * 0.618 % 1) * w + Math.sin(t * 0.7 + i) * 10, y, 1.2 + (i % 3) * 0.7, 0, TAU); ctx.fill(); }
}
function drawKardesBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1c0e10"); g.addColorStop(1, "#0c0608"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const fy = h * 0.8, cx = w * 0.5, fl = 1 + Math.sin(t * 9) * 0.04 + Math.sin(t * 14) * 0.03;
  // perdeler
  for (const k of [0, 1]) {
    const x0 = k ? w * 0.86 : 0, pw = w * 0.14;
    ctx.fillStyle = "#4a1018"; ctx.fillRect(x0, 0, pw, fy);
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2;
    for (let i = 1; i < 5; i++) { const xx = x0 + pw * i / 5 + Math.sin(t * 0.8 + i + k) * 1.5; ctx.beginPath(); ctx.moveTo(xx, 0); ctx.lineTo(xx, fy); ctx.stroke(); }
    ctx.fillStyle = "#c8a050"; ctx.fillRect(x0, fy * 0.42, pw, h * 0.012);
  }
  // tahttan yayılan ışık
  const pulse = 0.5 + 0.15 * Math.sin(t * 1.6);
  const gl = ctx.createRadialGradient(cx, fy * 0.62, 2, cx, fy * 0.62, h * 0.55); gl.addColorStop(0, `rgba(240,190,90,${0.35 * pulse})`); gl.addColorStop(1, "rgba(240,190,90,0)");
  ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
  // duvara düşen iki gölge: iki yandan süzülür, mum ışığıyla titrer
  const ease = v => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3), e = ease(t / 1.8);
  const shadow = (side) => {
    const x = cx + side * (w * 0.5 - e * w * 0.27), s = h * 0.55 * fl, y = fy;
    ctx.save(); ctx.globalAlpha = 0.5 * e; ctx.fillStyle = "#000";
    ctx.translate(x, y); ctx.transform(1, 0, side * -0.12, 1, 0, 0);
    ctx.beginPath(); ctx.moveTo(-s * 0.16, 0); ctx.lineTo(-s * 0.11, -s * 0.6); ctx.lineTo(s * 0.11, -s * 0.6); ctx.lineTo(s * 0.16, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -s * 0.68, s * 0.08, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -s * 0.8, s * 0.11, s * 0.09, 0, 0, TAU); ctx.fill();   // kavuk
    ctx.fillRect(-s * 0.012, -s * 0.97, s * 0.024, s * 0.1);                               // sorguç
    ctx.restore();
  };
  shadow(-1); shadow(1);
  // basamaklar ve taht
  ctx.fillStyle = "#3a1e14"; ctx.fillRect(cx - h * 0.3, fy - h * 0.04, h * 0.6, h * 0.04);
  ctx.fillStyle = "#4a2a1a"; ctx.fillRect(cx - h * 0.22, fy - h * 0.08, h * 0.44, h * 0.04);
  const tw = h * 0.22, th = h * 0.3, ty = fy - h * 0.08;
  ctx.fillStyle = "#b8862e"; ctx.fillRect(cx - tw / 2, ty - th, tw, th);
  ctx.fillStyle = "#7a1c22"; ctx.fillRect(cx - tw * 0.36, ty - th * 0.82, tw * 0.72, th * 0.5);   // kırmızı minder
  ctx.fillStyle = "#e0b850"; ctx.beginPath(); ctx.moveTo(cx - tw * 0.6, ty - th); ctx.lineTo(cx, ty - th * 1.35); ctx.lineTo(cx + tw * 0.6, ty - th); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f6dc8a"; for (const k of [-0.42, 0, 0.42]) { ctx.beginPath(); ctx.arc(cx + tw * k, ty - th * 0.06, h * 0.012, 0, TAU); ctx.fill(); }
  // kıl ucunda kılıç
  const top = 0, len = ty - th * 1.4 - h * 0.08, a = Math.sin(t * 1.3) * 0.1;
  ctx.save(); ctx.translate(cx, top); ctx.rotate(a);
  ctx.strokeStyle = "rgba(230,220,200,.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
  const bl = h * 0.16;
  ctx.fillStyle = "#6a4a2a"; ctx.fillRect(-h * 0.008, len, h * 0.016, h * 0.035);   // kabza
  ctx.fillStyle = "#c8a050"; ctx.fillRect(-h * 0.03, len + h * 0.035, h * 0.06, h * 0.008);
  ctx.fillStyle = "#d8dce4"; ctx.beginPath(); ctx.moveTo(-h * 0.009, len + h * 0.043); ctx.quadraticCurveTo(h * 0.02, len + h * 0.043 + bl * 0.6, -h * 0.002, len + h * 0.043 + bl); ctx.lineTo(-h * 0.012, len + h * 0.043 + bl * 0.4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t * 3)})`; ctx.fillRect(-h * 0.004, len + h * 0.06, 1.5, bl * 0.4);   // parıltı
  ctx.restore();
  // iki mum
  for (const k of [-1, 1]) candle(ctx, cx + k * h * 0.42, fy - h * 0.04, h * 0.8, t + k);
  // ışıkta toz
  for (let i = 0; i < 14; i++) { const px = cx + ((i * 47) % 100 - 50) / 100 * h * 0.5, py = ((i * 31 + t * 12 * (1 + i % 3)) % (fy)); ctx.fillStyle = `rgba(255,230,170,${0.25 + 0.2 * Math.sin(t + i)})`; ctx.fillRect(px, py, 1.5, 1.5); }
  ctx.fillStyle = "#180a08"; ctx.fillRect(0, fy, w, h - fy);
  // açılışta karanlıktan beliriş
  if (t < 1.2) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 1.2})`; ctx.fillRect(0, 0, w, h); }
}

// Rapor 2 / S10: olay türüne göre arka plan
const BG_RE = { liman: /donanma|kadırga|kalyon|korsan|tersane|kaptan|deniz|liman|malta|filo|navy|fleet|galley|corsair|harbou?r/i,
  harem: /harem|valide|haseki|izdivaç|düğün|sünnet|beşik|doğdu|şehzade doğ|kız sultan|marriage|wedding|birth/i };
function sceneBg(s) {
  if (s.bg) return s.bg;
  const txt = String(s.t || "");
  for (const k of ["liman", "harem"]) if (BG_RE[k].test(txt)) return k;
  return "divan";
}
function candle(ctx, x, y, h, t) {
  const s = h * 0.1, fl = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 17) * 0.05;
  const gl = ctx.createRadialGradient(x, y - s * 0.9, 1, x, y - s * 0.9, h * 0.5 * fl); gl.addColorStop(0, "rgba(255,200,110,.45)"); gl.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = gl; ctx.fillRect(x - h, y - h, h * 2, h * 2);
  ctx.fillStyle = "#efe4cc"; ctx.fillRect(x - s * 0.12, y - s * 0.7, s * 0.24, s * 0.7);
  ctx.fillStyle = "#ffcc66"; ctx.beginPath(); ctx.ellipse(x, y - s * 0.85, s * 0.07, s * 0.16 * fl, 0, 0, TAU); ctx.fill();
}
const faceOf = id => (CU.tepki && !(CU.scene && CU.scene.ex && CU.scene.ex[id]) ? CU.tepki : 0) || (CU.scene && CU.scene.ex && CU.scene.ex[id]) || EXPR[id] || exprOf(CU.g, id) || "dusunceli";
// Kişinin sahnedeki yeri ve yüzü kaldığı yerden sürer: sıraya girerken kayar, ifadesi değişince göz kırpar
function yuzT(id, ex, now) { const Y = CU.yuz || (CU.yuz = {}); if (!Y[id] || Y[id].ex !== ex) Y[id] = { ex, t: Y[id] ? now : now - 9999 }; return (now - Y[id].t) / 1000; }
function yerT(id, yer, now) { const Y = CU.yer || (CU.yer = {}); if (!Y[id] || Y[id].yer !== yer) Y[id] = { yer, t: now }; return azHareket() ? 9 : (now - Y[id].t) / 1000; }
// ad etiketi başlığın hemen üstünde dursun: kavuğun boyu kişiye göre değişir
const basBoy = id => { const L = PASHA_LOOK(id) || {}; return L.plume || VEZIR[L.hat] ? 1.06 : L.hat === "orfi" ? 1.02 : 0.92; };
function drawPeople(ctx, w, h, t, bg, now) {
  const s = CU.scene, list = (s.who || []).filter(Boolean).slice(0, 4);
  const sp = CU.speaker && list.includes(CU.speaker) ? CU.speaker : null;
  const back = list.filter(id => id !== sp);
  const floor = bg === "divan" || bg === "harem" ? h * 0.8 : h * 1.03, tags = [], m = esyaSec(s) && sp && floor > h ? sehpa(w, h, sozUstu(w, h)) : null, yer = m ? m.y + m.s * 0.25 : floor;   // sedir yoksa arkadakiler de resmin alt kenarından çıkar, belden kesik durmaz
  // arkadakiler: sedirde oturan sıra
  back.forEach((id, i) => {
    const n = back.length, x = w * (sp ? 0.6 : 0.25) + (n > 1 ? i / (n - 1) : 0.5) * w * (sp ? 0.26 : 0.5), sz = m ? Math.min(h * 0.68, (yer - h * 0.13) / basBoy(id)) : h * (sp ? 0.42 : 0.55);   // önünde sehpa varsa boyu eşyanın üstünden görünür
const ex = CU.result ? (CU.result.ok === false ? "saskin" : faceOf(id)) : faceOf(id), dir = x > w / 2 ? -1 : 1;
    // sırayla gelirler; konuşana dönük bakar, arada bir baş sallarlar
    const g = cik((yerT(id, "arka", now) - 0.12 * i) / 0.55), dinle = sp && now - CU.talkT < CU.sure * 1000 + 400, nt = (t + i * 2.3) % 5.2;
    ctx.save(); ctx.globalAlpha *= g; ctx.translate((1 - g) * w * 0.05 * -dir, (1 - g) * h * 0.02);
    drawTalker(ctx, x, yer - h * 0.02, sz, "sen", { t: t + i * 1.7, seed: i * 2.1 + 1, look: PASHA_LOOK(id), expr: ex, exprT: yuzT(id, ex, now), dir, gaze: dinle ? (x > w * 0.28 ? -dir : dir) : 0, nodT: dinle && nt < 1.9 ? nt : null });
    ctx.restore();
    const fs = Math.max(11, h * 0.026);
    tags.push([x, yer - h * 0.02 - sz * (basBoy(id) - 0.06) - fs * 1.7, whoName(CU.g, id), fs]);   // başının üstünde
  });
  if (bg === "harem") { ctx.fillStyle = "#6a1e3a"; ctx.fillRect(0, floor - h * 0.01, w, h * 0.06); ctx.fillStyle = "rgba(232,194,122,.45)"; ctx.fillRect(0, floor - h * 0.01, w, 2); }
  if (bg === "divan") { ctx.fillStyle = "#8a2a24"; ctx.fillRect(0, floor - h * 0.01, w, h * 0.06); ctx.fillStyle = "rgba(232,194,122,.4)"; ctx.fillRect(0, floor - h * 0.01, w, 2); }
  if (sp) {
    const talk = Math.max(0, Math.min(1, (CU.sure * 1000 - now + CU.talkT) / 300));
    const x = w * 0.28, sz = h * 0.78;
    const ex = CU.result ? (CU.result.ok === false ? "endiseli" : CU.result.ok ? "mutlu" : faceOf(sp)) : faceOf(sp), gt = yerT(sp, "on", now), g = yay(gt / 0.6);
    ctx.save(); ctx.globalAlpha *= k01(gt / 0.22); ctx.translate((g - 1) * w * 0.1, (1 - g) * h * 0.07);   // öne çıkan yandan gelir, yerine oturur
    drawTalker(ctx, x, h * 1.02, sz, "sen", { t, look: PASHA_LOOK(sp), talk, expr: ex, exprT: yuzT(sp, ex, now) });
    ctx.restore();
    nameTag(ctx, x, Math.max(h * 0.08, h * 1.02 - sz * basBoy(sp)), whoName(CU.g, sp), Math.max(12, h * 0.034));   // başının üstünde
  }
  // arkadakilerin adları en son: sedirin ve öndeki konuşanın üstünde kalır, yüzleri örtmez
  // çakışan etiketleri sırayla yukarı kaydır
  const box = a => { ctx.font = `600 ${a[3]}px "Cormorant Garamond", Georgia, serif`; const tw = ctx.measureText(a[2]).width + a[3] * 1.4; return [a[0] - tw / 2, a[0] + tw / 2]; };
  tags.forEach((a, i) => {
    for (let k = 0; k < 4; k++) {
      const [l, r] = box(a), hit = tags.slice(0, i).some(b => { const [bl, br] = box(b); return l < br + 4 && r > bl - 4 && Math.abs(a[1] - b[1]) < a[3] * 1.8; });
      if (!hit) break; a[1] -= a[3] * 1.9;
    }
  });
  tags.forEach(a => nameTag(ctx, ...a));
}
