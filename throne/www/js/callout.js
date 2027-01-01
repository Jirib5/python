// Bulanık ekran duyurusu (1.11.0): yeni görev, görev tamamlandı, sofra, at yarışı, ders vakti, tahta hazır.
// Ekranın geri kalanı bulanıklaşır; ortada başlık, kısa açıklama, varsa kazanımlar ve düğmeler.
// Düğme yoksa dokununca geçer. Açıkken saat durur (R.callout). Birden çok duyuru sırayla gösterilir.
import { _t, isEN } from "./i18n.js";
import { R } from "./state.js";
import { esc } from "./util.js";
import { sfx } from "./audio.js";

const Q = [];
let cur = null;
const el = () => {
  let d = document.getElementById("callout");
  if (!d) {
    d = document.createElement("div"); d.id = "callout"; d.hidden = true; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.addEventListener("click", e => {
      const b = e.target.closest("[data-co]");
      if (b) { const f = cur && cur.buttons && cur.buttons[+b.dataset.co]; close(); f && f.fn && f.fn(); return; }
      if (cur && !(cur.buttons && cur.buttons.length) && !e.target.closest("canvas")) close();
    });
    document.body.appendChild(d);
  }
  return d;
};

// Nereden nereye: "12 → 27". Kese ve özellikler yüzdeyle değil sayıyla yazılır; yalnız taht hazırlığı yüzde puanıdır.
export const nereye = (a, b) => `${Math.round(a)} → ${Math.round(b)}`;
// o: { kind: "new"|"done"|"call"|"gold", kicker, title, text, gains: [[ad, "+%12"]], art: (ctx,w,h,t)=>{}, buttons: [{text, main, fn}], sound }
export const cagrilar = [];   // son haber veren sırların anahtarı (scenes.js sirAz)
export function callout(o) {
  if (!o) return; if (o.kind === "call" && o.key && cagrilar[0] !== o.key) { cagrilar.unshift(o.key); cagrilar.length = Math.min(4, cagrilar.length); }
  if (Q.some(x => x.key && x.key === o.key) || (cur && cur.key && cur.key === o.key)) return;
  if (serit(o)) { if (!SQ.some(x => x.title === o.title)) { SQ.push(o); seritGel(); } return; }
  Q.push(o);
  if (!cur) { if (yalin(o)) { clearTimeout(wait); wait = setTimeout(next, 320); } else next(); }   // yeni görev az bekler ki arkasından gelenle aynı karta girsin
}
// Aynı anda tek pencere: ekran rehberi, açık bir pencere ya da ana ekran varken duyuru sırada bekler.
// Yeni görev ayrıca süren sahnenin bitmesini bekler.
const vis = id => { const d = document.getElementById(id); return !!d && !d.hidden; };
let wait = 0;
// Tamamlanan görevin duyurusu konuşmayı ya da sorulan soruyu bölmez: yerin menüsüne (Ayrıl düğmesine) dönülünce çıkar.
const sozde = () => { const s = R.scene; return !!s && (s.busy || !!document.querySelector("#story.dlg-play") || !(s.choices || []).some(c => c.fn === s.leave)); };
const blocked = o => document.body.classList.contains("og-on") || vis("modal") || vis("title") || vis("ng") || !!document.getElementById("shelf") || !!document.getElementById("tk") || !!document.getElementById("dz") || !!document.getElementById("gk") || !!document.getElementById("sh") || !!document.getElementById("ku") || !!document.getElementById("sn") || !!document.getElementById("ay") || !!document.getElementById("ky") || !!document.getElementById("zr") || !!document.getElementById("dg") || !!document.getElementById("kk") || !!document.getElementById("bz") || !!document.getElementById("sd") || !!document.getElementById("dl") || !!document.getElementById("ys") || !!document.getElementById("hz") || !!document.getElementById("oc") || !!document.getElementById("gl") || ustte() || (o.kind === "new" && !!R.scene) || ((o.kind === "done" || o.kind === "gold") && sozde());
const ustte = () => vis("modal") || vis("hm") || !!document.querySelector('body > [role="dialog"]:not([hidden]):not(#callout)');
// Kendiliğinden açılacak oyun ("Sandığa git"): oyuncu o arada başka yere geçtiyse vazgeçilir, bir iş ya da pencere açtıysa bitmesi beklenir.
export function sahneBos(sc, f) { let n = 0; const bak = () => { if (R.scene !== sc) return; if (!sc.busy && !ustte()) return f(); if (++n < 16) setTimeout(bak, 250); }; setTimeout(bak, 350); }
export const calloutOpen = () => !!cur || Q.length > 0;

const yalin = o => (o.kind || "new") === "new" && !(o.buttons || []).length && !o.art && !o.liste && !o.kicker;
function next() {
  clearTimeout(wait);
  if (cur) return;
  const i = Q.findIndex(o => !blocked(o));
  if (Q.length && i < 0) { wait = setTimeout(next, 400); R.callout = false; el().hidden = true; return; }
  cur = i < 0 ? undefined : Q.splice(i, 1)[0];
  // Art arda gelen yeni görevler tek kartta toplanır (2.25): her biri için ayrı dokunulmaz
  if (cur && yalin(cur)) { const oteki = Q.filter(o => yalin(o) && !blocked(o)); if (oteki.length) { for (const o of oteki) Q.splice(Q.indexOf(o), 1); const L = [cur, ...oteki]; cur = { kind: "new", kicker: _t`${L.length} yeni görev`, title: "", liste: L.map(o => [o.title, (o.gains || []).filter(g => g && g[1] && g[1] !== "✦").map(g => g[1] + " " + String(g[0]).toLocaleLowerCase(isEN ? "en" : "tr")).join(" · ")]) }; } }
  const d = el();
  if (!cur) { d.hidden = true; R.callout = false; return; }
  R.callout = true;
  const k = cur.kind || "new";
  const kicker = cur.kicker || { new: _t("Yeni görev"), done: _t("Görev tamamlandı"), call: _t("Şimdi"), gold: _t("Zamanı geldi") }[k] || "";
  const gains = (cur.gains || []).filter(g => g && g[1]);
  const btns = cur.buttons || [];
  d.className = "co-" + k;
  // her duyuru türünün kendi sesi var: kulak zamanla tanır (1.15)
  if (cur.sound !== false) sfx({ new: "gorev", done: "tamam", gold: "altin" }[k] || "", 1);
  d.innerHTML = `<div class="co-card">`
    + (kicker ? `<p class="co-kick">${esc(kicker)}</p>` : "")
    + (cur.liste ? `<ul class="co-liste">${cur.liste.map(([t, g]) => `<li><b>${esc(t)}</b>${g ? `<span>${esc(g)}</span>` : ""}</li>`).join("")}</ul>` : `<h2>${esc(cur.title || "")}</h2>`)
    + (cur.art ? `<canvas class="co-art" width="640" height="300"></canvas>` : "")
    + (cur.text ? `<p class="co-text">${esc(cur.text)}</p>` : "")
    + (gains.length ? `<ul class="co-gains">${gains.map(g => `<li class="${String(g[1]).trim().startsWith("−") || String(g[1]).trim().startsWith("-") ? "neg" : ""}"><b>${esc(g[1])}</b><span>${esc(g[0])}</span></li>`).join("")}</ul>` : "")
    + (btns.length ? `<div class="co-btns">${btns.map((b, i) => `<button type="button" class="b${b.main ? " main" : ""}" data-co="${i}">${esc(b.text)}</button>`).join("")}</div>`
      : `<p class="co-tap">${esc(_t("Devam etmek için dokun"))}</p>`)
    + `</div>`;
  d.hidden = false;
  d.classList.remove("in"); void d.offsetWidth; d.classList.add("in");
  if (cur.art) {
    const cv = d.querySelector(".co-art"), ctx = cv.getContext("2d"), me = cur, t0 = performance.now();
    // resim 640×300 ölçüsünde çizilir; tuval ekrandaki gerçek boyu kadar keskindir
    let son = 0; const loop = now => { if (cur !== me) return; requestAnimationFrame(loop); if (now - son < 30) return; son = now;
      const k = Math.max(0.6, Math.min(2.4, (cv.clientWidth || 640) * (devicePixelRatio || 1) / 640)), W = Math.round(640 * k), H = Math.round(300 * k); if (cv.width !== W) { cv.width = W; cv.height = H; }
      ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, 640, 300); ctx.save(); try { me.art(ctx, 640, 300, (now - t0) / 1000); } catch (e) { /* çizim hatası duyuruyu bozmasın */ } ctx.restore(); };
    requestAnimationFrame(loop);
  }
  const f = d.querySelector(".co-btns .main") || d.querySelector(".co-btns button");
  if (f) setTimeout(() => f.focus(), 60);
}
function close() {
  const d = el(); d.hidden = true; cur = null;
  setTimeout(next, 120);
}
document.addEventListener("keydown", e => {
  if (!cur) return;
  if ((e.key === "Escape" || e.key === "Enter" || e.key === " ") && !(cur.buttons && cur.buttons.length)) { e.preventDefault(); e.stopPropagation(); close(); }
}, true);

// Yeni görev haberi oyunu durdurmaz: üstten bir şerit iner, dört beş saniye durur. Dokununca Görevler açılır.
// Aynı anda birkaç görev gelirse hepsi tek şeritte yazar; art arda pencere çıkmaz.
const SQ = []; let seritEl = null, seritZ = 0;
const serit = o => (o.kind || "new") === "new" && !o.art && !(o.buttons && o.buttons.length) && !o.tam;
function seritGel() {
  clearTimeout(seritZ);
  if (!SQ.length || seritEl) return;
  if (cur || Q.length || SQ.some(blocked) || document.querySelector("#story.dlg-play, .bov, #rw-court:not([hidden]), #busyov.sleep:not([hidden]), #toasts .toast.notice")) { seritZ = setTimeout(seritGel, 500); return; }
  const L = SQ.splice(0), a = L[0], cok = L.length > 1, d = seritEl = document.createElement("button");
  d.type = "button"; d.id = "co-serit"; d.setAttribute("aria-live", "polite");
  const ust = a.kicker || _t("Yeni görev"), od = (a.gains || []).filter(g => g && g[1]).map(g => g[0] + " " + g[1]).join(" · ");
  d.innerHTML = `<i aria-hidden="true">✦</i><span><small>${esc(cok ? _t`${L.length} yeni görev` : ust)}</small><b>${esc(cok ? L.map(o => o.title).join(" · ") : a.title || "")}</b>${!cok && (a.text || od) ? `<em>${esc(a.text || od)}</em>` : ""}</span>`;
  const git = () => { if (!seritEl) return; clearTimeout(seritZ); seritEl = null; d.classList.add("git"); setTimeout(() => d.remove(), 320); if (SQ.length) seritZ = setTimeout(seritGel, 700); };
  d.addEventListener("click", () => { git(); if (!R.scene && !document.documentElement.classList.contains("saltanat")) { const b = document.querySelector('#nav [data-tab="gorev"]'); if (b) b.click(); } });
  document.body.appendChild(d); sfx("gorev", 1); seritZ = setTimeout(git, Math.min(9000, 3600 + d.textContent.length * 35));
}

// Yüzde yazımı: Türkçede %12, İngilizcede 12%
export const pct = n => isEN ? n + "%" : "%" + n;
export const pctSigned = n => (n > 0 ? "+" : "−") + pct(Math.abs(n));

// Duyuru resimleri (okul, sofra, at koşusu) cagriresim.js'te dolar: ART.ders, ART.sofra, ART.race
export const ART = {};
