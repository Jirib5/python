// Bulanık ekran duyurusu (1.11.0): yeni görev, görev tamamlandı, sofra, at yarışı, ders vakti, tahta hazır.
// Ekranın geri kalanı bulanıklaşır; ortada başlık, kısa açıklama, varsa kazanımlar (yüzdeyle) ve düğmeler.
// Düğme yoksa dokununca geçer. Açıkken saat durur (R.callout). Birden çok duyuru sırayla gösterilir.
import { _t, isEN } from "./i18n.js";
import { R } from "./state.js";
import { esc } from "./util.js";
import { sfx } from "./audio.js";
import { konus, sus } from "./konus.js";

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

// o: { kind: "new"|"done"|"call"|"gold", kicker, title, text, gains: [[ad, "+%12"]], art: (ctx,w,h,t)=>{}, buttons: [{text, main, fn}], sound }
export function callout(o) {
  if (!o) return;
  if (Q.some(x => x.key && x.key === o.key) || (cur && cur.key && cur.key === o.key)) return;
  Q.push(o);
  if (!cur) next();
}
// Aynı anda tek pencere: ekran rehberi, açık bir pencere ya da ana ekran varken duyuru sırada bekler.
// Yeni görev ayrıca süren sahnenin bitmesini bekler.
const vis = id => { const d = document.getElementById(id); return !!d && !d.hidden; };
let wait = 0;
// Tamamlanan görevin duyurusu konuşmayı ya da sorulan soruyu bölmez: yerin menüsüne (Ayrıl düğmesine) dönülünce çıkar.
const sozde = () => { const s = R.scene; return !!s && (s.busy || !!document.querySelector("#story.dlg-play") || !(s.choices || []).some(c => c.fn === s.leave)); };
const blocked = o => document.body.classList.contains("og-on") || vis("modal") || vis("title") || vis("ng") || !!document.getElementById("shelf") || !!document.getElementById("tk") || !!document.getElementById("dz") || !!document.getElementById("gk") || !!document.getElementById("sh") || !!document.getElementById("ku") || !!document.getElementById("sn") || !!document.getElementById("ay") || !!document.getElementById("ky") || !!document.getElementById("zr") || !!document.getElementById("dg") || !!document.getElementById("sd") || !!document.getElementById("dl") || !!document.getElementById("ys") || !!document.getElementById("hz") || !!document.getElementById("oc") || !!document.getElementById("gl") || (o.kind === "new" && !!R.scene) || ((o.kind === "done" || o.kind === "gold") && sozde());
export const calloutOpen = () => !!cur || Q.length > 0;

function next() {
  clearTimeout(wait);
  if (cur) return;
  const i = Q.findIndex(o => !blocked(o));
  if (Q.length && i < 0) { wait = setTimeout(next, 400); R.callout = false; el().hidden = true; return; }
  cur = i < 0 ? undefined : Q.splice(i, 1)[0];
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
  // tırnak içindeki sözü sahibi kendi sesiyle söyler (ses: kişi kimliği ya da hazır ses)
  if (cur.ses) { const m = [...String(cur.text || cur.title).matchAll(/["“]([^"”]+)["”]/g)].map(x => x[1]).join(" "), me = cur; if (m) setTimeout(() => cur === me && konus(m, me.ses), 700); }
  d.innerHTML = `<div class="co-card">`
    + (kicker ? `<p class="co-kick">${esc(kicker)}</p>` : "")
    + `<h2>${esc(cur.title || "")}</h2>`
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
  if (cur && cur.ses) sus();
  const d = el(); d.hidden = true; cur = null;
  setTimeout(next, 120);
}
document.addEventListener("keydown", e => {
  if (!cur) return;
  if ((e.key === "Escape" || e.key === "Enter" || e.key === " ") && !(cur.buttons && cur.buttons.length)) { e.preventDefault(); e.stopPropagation(); close(); }
}, true);

// Bir yeteneğin artışını "modern" yüzdeyle yaz: 10 → 11,5 için "+%15"
// Yüzde yazımı: Türkçede %12, İngilizcede 12%
export const pct = n => isEN ? n + "%" : "%" + n;
export const pctSigned = n => (n > 0 ? "+" : "−") + pct(Math.abs(n));
export function pctGain(before, after) {
  if (!(before > 0)) return after > 0 ? "+" + Math.round(after) : "";
  const p = Math.round((after - before) / before * 100);
  return p === 0 ? "" : pctSigned(p);
}

// Duyuru resimleri (okul, sofra, at koşusu) cagriresim.js'te dolar: ART.ders, ART.sofra, ART.race
export const ART = {};
