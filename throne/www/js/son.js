// Saltanatın sonu ve gelişen saray (madde 30, 31, 33, 41):
//  daireler yıllar içinde açılır, büyük harcamada Defterdar uyarır, her saltanat ayrı bir sonla ve paylaşılabilir kartla biter.
import { _t } from "./i18n.js";
import { monthIdx } from "./realm.js";
import { reignMonths, devirToprak, devirSavas } from "./court.js";
import { HALLS } from "./sarayview.js";
import { drawTalker } from "./talker.js";
import { sonTablo } from "./sontablo.js";
import { azHareket } from "./canli.js";
import { kendiPadisah, tahtGorunus } from "./sehzadeler.js";
import { callout, calloutOpen } from "./callout.js";
import { esc } from "./util.js";
import { sound } from "./audio.js";
import { toast } from "./ui.js";

// ---------- 30: daireler yıllara yayılır. Bir iş çıkarsa (dava, savaş, gemi) daire vaktinden önce açılır.
const AY = { selam: 2, adalet: 4, arz: 6, matbah: 8, saadet: 10, enderun: 13, ocak: 16, cebehane: 20, tersane: 24, hassa: 28, imar: 32, humayun: 38 };
export function kapaliDaire(g, B = {}) {
  const C = g.court, K = new Set(); if (!C || !C.sehzade) return K;
  const m = reignMonths(g);
  if (!C.acik) { C.acik = {}; if (m > 3) for (const id in AY) C.acik[id] = 1; }   // eski kayıtta hepsi açık kalır
  const sav = g.c.osm.wars.length > 0;
  for (const id in AY) { if (C.acik[id]) continue; if (m >= AY[id] || B[id] || (sav && /selam|cebehane|tersane/.test(id))) { C.acik[id] = 1; (C.acSira ||= []).push(id); } else K.add(id); }
  return K;
}
export function daireAy(g, id) { return Math.max(1, (AY[id] || 0) - reignMonths(g)); }
export function daireDuyur(g) {   // açılan daire tek tek duyurulur
  const C = g.court; if (!C || !C.acSira || !C.acSira.length || calloutOpen() || !document.getElementById("modal").hidden) return;
  const H = HALLS.find(h => h.id === C.acSira[0]); C.acSira.shift(); if (!H) return;
  toast("🔓 " + H.n() + " " + _t("açıldı"), 3200);
}

// ---------- 31: hazinenin yarısından çoğunu isteyen düğme önce sorar
export function masrafBekcisi(getG) {
  const RX = [/(?:💰|🪙)\s*[−-]?\s*([\d.,]+)/, /(?:^|[\s(])([\d.,]+)\s*(?:bin altın|thousand gold|k gold)/i];
  document.addEventListener("click", e => {
    const g = getG(); if (!g || !g.court || document.getElementById("realm").hidden) return;
    const b = e.target.closest("button"); if (!b || b.disabled || b.dataset.onay || b.closest(".msr") || !b.closest("#modal,#realm,#court,.court")) { return; }
    const tx = b.textContent; if (/\+\s*\d/.test(tx) || b.matches("[data-fin=borrow],[data-rwpv],[data-ey],[data-hub]")) return;
    let v = 0; for (const r of RX) { const m = tx.match(r); if (m) { v = parseFloat(m[1].replace(/\.(?=\d{3})/g, "").replace(",", ".")); break; } }
    const gold = g.c.osm.gold; if (!(v >= 15) || v > gold || v < gold * 0.5) return;
    e.preventDefault(); e.stopImmediatePropagation(); sound("hit");
    const k = document.createElement("div"); k.className = "msr"; k.setAttribute("role", "alertdialog");
    k.innerHTML = `<div><canvas width="180" height="180" aria-hidden="true"></canvas><div><b>${esc(_t("Defterdar"))}</b><p>${esc(v >= gold * 0.85 ? _t("\"Padişahım, bu hazinenin neredeyse tamamı.\"") : _t("\"Padişahım, bu, hazinenin yarısı.\""))}</p><small>${esc(_t`${Math.round(v)} gider, ${Math.round(gold - v)} kalır (bin altın).`)}</small><div class="msr-b"><button type="button" class="b main" data-e>${esc(_t("Yine de harca"))}</button><button type="button" class="b" data-h>${esc(_t("Vazgeç"))}</button></div></div></div>`;
    document.body.appendChild(k); try { drawTalker(k.querySelector("canvas").getContext("2d"), 90, 172, 170, "katip", { t: 1, expr: "endiseli", look: { full: 1, robe: "#2c4a63", trim: "#b98a3a", hat: "kavuk", beard: "#d8d2c6" } }); } catch (_) {}
    k.querySelector("[data-h]").onclick = () => { k.remove(); sound("click"); }; k.querySelector("[data-e]").onclick = () => { k.remove(); b.dataset.onay = "1"; b.click(); delete b.dataset.onay; }; k.querySelector("[data-h]").focus();
  }, true);
}

// ---------- 33: ayrı sonlar
export const SONLAR = {
  kurtulus: ["🌅", _t("Devleti kurtaran"), _t("Hazine, ocak, tımar, sınır: hepsi ayakta kaldı. Tarihin yazdığı çöküş senin devrinde hiç başlamadı."), "#1f5a4a"],
  cihan: ["🌍", _t("Cihan padişahı"), _t("Sancakların üç kıtada dalgalandı. Elçiler senin adını duyunca ayağa kalkardı."), "#7a1f2b"],
  adil: ["⚖", _t("Âdil sultan"), _t("Sınırlar az değişti, ama fakirin de bir kapısı vardı. Halk o kapıya senin adını verdi."), "#23594a"],
  mimar: ["🕌", _t("Taşa yazılan ad"), _t("Kubbelerin gölgesinde çocuklar büyüdü. Adın kitabelerde kaldı."), "#2a4a72"],
  gazi: ["⚔", _t("Gazi sultan"), _t("Ömrün at üstünde geçti. Askerler seni ordugâh ateşinin başında andı."), "#6a2a18"],
  alim: ["📜", _t("Kitaplı sultan"), _t("Kılıçtan çok kalemi sevdin. Kütüphanende bıraktığın notlar yüzyıllar sonra bile okundu."), "#4a3a6a"],
  sessiz: ["🌙", _t("Sessiz bir devir"), _t("Ne büyük bir zafer ne büyük bir yıkım. Bazen bir devletin en çok buna ihtiyacı vardır."), "#3a4456"],
  yikim: ["🔥", _t("Çöken nizam"), _t("Hazine boşaldı, ferman dinlenmez oldu. Son gününde saray çok sessizdi."), "#3a1a14"],
  toprak: ["🏚", _t("Daralan sınırlar"), _t("Kaleler birer birer elden çıktı. Haberciler gece gelmeye başladı."), "#4a3018"],
  zehir: ["🍷", _t("Yarım kalan saltanat"), _t("Bir akşam sofradan kalktın ve sabaha çıkmadın. Kimin eliydi, hiç bilinmedi."), "#2a1a3a"],
  surgun: ["🧭", _t("Sürgün padişah"), _t("Tahtı değil denizi seçtin. Yabancı bir sarayda kendi dilini konuşan kimse yoktu."), "#3a4a3a"],
  kafes: ["🗝", _t("Kapalı köşk"), _t("Canını kurtardın, kapın hiç açılmadı. Pencereden gelip geçen mevsimleri saydın."), "#44404a"],
  kanun: ["🥀", _t("Kanun işledi"), _t("Taht için yarışan iki kardeşten biri sendin. Tarih kazananı yazdı."), "#1e1a22"],
};
const TAHTSIZ = ["surgun", "kafes", "kanun"];
export function sonBul(g) {
  if (g.court.sonu && SONLAR[g.court.sonu]) return g.court.sonu;   // tahttan inen üç son: kayık (kacis.js), damda yakalanmak, ağabeyin Murad (court.js)
  const C = g.court, land = devirToprak(g), wars = devirSavas(g), tr = C.traits || {}, eser = Object.keys((C.pad || {}).done || {}).length + (C.kul && C.kul.done ? 3 : 0) + (C.kulEs || []).length * 3;
  if (C.zehir && reignMonths(g) < 240) return "zehir"; if (C.nizam < 28) return "yikim"; const yil = reignMonths(g) / 12;   // uzun saltanatta birkaç kale kaybı olağandır: sınır yılla genişler (2.61)
  if (land <= (C.nizam >= 70 ? -10 - yil / 5 : -5 - yil / 10)) return "toprak";
  if (land >= 5 && C.nizam >= 45) return "cihan"; if (C.kurtar && C.nizam >= 50) return "kurtulus"; if (C.adl && C.adl.title === "adil") return "adil"; if (eser >= 6) return "mimar"; if (wars >= 5 || land >= 4) return "gazi"; if ((tr.zeka || 0) >= 70) return "alim"; if (C.nizam >= 65) return "adil";
  return "sessiz";
}
const KEY = "empeira_sonlar";
const gorulen = () => { try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter(k => SONLAR[k]); } catch (e) { return []; } };
function kaydet(id) { const L = gorulen(); if (!L.includes(id)) { L.push(id); try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} } return L.length; }

// ---------- 41: saltanat kartı
const padisahGor = g => { try { const k = kendiPadisah(); return k ? tahtGorunus(k.yas, k.ad, null) : null; } catch (e) { return null; } };
function sar(c, tx, x, y, w, lh) { let l = "", n = 0; for (const k of tx.split(" ")) { const q = l ? l + " " + k : k; if (c.measureText(q).width > w && l) { c.fillText(l, x, y + n++ * lh); l = k; } else l = q; } c.fillText(l, x, y + n * lh); return n + 1; }
export function kartCiz(g, id) {
  const S = SONLAR[id], cv = document.createElement("canvas"), W = cv.width = 1080, H = cv.height = 1350, c = cv.getContext("2d"), taht = !TAHTSIZ.includes(id);
  const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, S[3]); bg.addColorStop(1, "#120508"); c.fillStyle = bg; c.fillRect(0, 0, W, H);
  c.save(); c.beginPath(); c.rect(54, 54, W - 108, 640); c.clip();
  c.translate(54, 54); sonTablo(c, 972, 640, id, 4, padisahGor(g));
  c.restore(); c.strokeStyle = "#e8c27a"; c.lineWidth = 5; c.strokeRect(54, 54, W - 108, 640); c.lineWidth = 2; c.strokeRect(30, 30, W - 60, H - 60);
  c.textAlign = "center"; c.fillStyle = "#f6e6bc"; c.font = "700 74px Cormorant Garamond, Georgia, serif"; c.fillText(g.c.osm.ruler[0].replace(taht ? "" : /^Sultan /, ""), W / 2, 798);
  c.fillStyle = "#e8c27a"; c.font = "600 52px Cormorant Garamond, Georgia, serif"; c.fillText(S[1], W / 2, 872); c.fillStyle = "#efe0c4"; c.font = "italic 34px Cormorant Garamond, Georgia, serif"; const n = sar(c, S[2], W / 2, 930, 860, 46);
  if (taht) { const C = g.court, s = g.stats || {}, y = Math.floor(reignMonths(g) / 12), eser = Object.keys((C.pad || {}).done || {}).length, L = [[y || "<1", _t("yıl")], [(s.won || 0) + (s.navWon || 0), _t("zafer")], [s.taken || 0, _t("fetih")], [eser, _t("eser")], [Math.round(C.nizam), _t("nizam")]];
    L.forEach(([v, k], i) => { const x = 156 + i * 192, yy = 950 + n * 46; c.fillStyle = "rgba(0,0,0,.32)"; c.fillRect(x - 84, yy, 168, 130); c.fillStyle = "#ffe2a0"; c.font = "700 58px Cormorant Garamond, Georgia, serif"; c.fillText(v, x, yy + 66); c.fillStyle = "#e6d6b8"; c.font = "28px Cormorant Garamond, Georgia, serif"; c.fillText(k, x, yy + 108); }); }
  c.fillStyle = "#d8b878"; c.font = "30px Cormorant Garamond, Georgia, serif"; c.fillText(`${Math.floor((g.court.culus ?? 1574 * 12) / 12)} – ${g.y}`, W / 2, H - 112); c.fillStyle = "#e8c27a"; c.font = "700 36px Cormorant Garamond, Georgia, serif"; c.fillText("E M P E I R A", W / 2, H - 62);
  return cv;
}
// kartı gösterir; paylaş (cihaz destekliyorsa) ya da indir
export function sonKarti(g, acts = []) {
  const id = sonBul(g), n = kaydet(id), cv = kartCiz(g, id), url = cv.toDataURL("image/png"), ov = document.createElement("div"); ov.className = "sonk"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", _t("Saltanat kartı"));
  const L = gorulen();
  ov.innerHTML = `<canvas class="sonk-cv" aria-hidden="true"></canvas><div class="sonk-in"><img alt="${esc(SONLAR[id][1])}" src="${url}"><div class="sonk-r"><h2>${SONLAR[id][0]} ${esc(SONLAR[id][1])}</h2><p>${esc(SONLAR[id][2])}</p><p class="sonk-n">${esc(_t`Gördüğün sonlar: ${n}/${Object.keys(SONLAR).length}`)}</p><div class="sonk-l">${Object.entries(SONLAR).map(([k, s]) => `<span class="${L.includes(k) ? "on" : ""}" title="${esc(L.includes(k) ? s[1] : _t("Henüz görmedin"))}">${L.includes(k) ? s[0] : "?"}</span>`).join("")}</div><div class="sonk-b"></div></div></div>`;
  const B = ov.querySelector(".sonk-b"), ad = (t, f, m) => { const b = document.createElement("button"); b.type = "button"; b.className = "b" + (m ? " main" : ""); b.textContent = t; b.onclick = () => { sound("click"); f(); }; B.appendChild(b); };
  ad(_t("Kartı paylaş"), () => cv.toBlob(async bl => { const f = new File([bl], "empeira-saltanat.png", { type: "image/png" }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: "Empeira" }); return; } } catch (e) { if (e && e.name === "AbortError") return; } const a = document.createElement("a"); a.href = url; a.download = f.name; a.click(); }), true);
  for (const [t, f] of acts) ad(t, () => { ov.remove(); f(); }); ad(_t("Kapat"), () => ov.remove()); document.body.appendChild(ov);
  const fv = ov.querySelector(".sonk-cv"), look = padisahGor(g), t0 = performance.now(), dur = azHareket();   // aynı tablo arkada yaşar
  const ciz = () => { if (!fv.isConnected) return; const q = Math.min(1.5, devicePixelRatio || 1), W = fv.clientWidth, H = fv.clientHeight, s = Math.max(W / 972, H / 640), c = fv.getContext("2d"); if (fv.width !== Math.round(W * q)) { fv.width = Math.round(W * q); fv.height = Math.round(H * q); } else if (fv.height !== Math.round(H * q)) fv.height = Math.round(H * q); c.setTransform(q * s, 0, 0, q * s, q * (W - 972 * s) / 2, q * (H - 640 * s) / 2); sonTablo(c, 972, 640, id, dur ? 6 : (performance.now() - t0) / 1000, look); if (!dur) requestAnimationFrame(ciz); };
  requestAnimationFrame(ciz);
}
