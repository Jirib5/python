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
    const loop = now => { if (cur !== me) return; ctx.clearRect(0, 0, cv.width, cv.height); try { me.art(ctx, cv.width, cv.height, (now - t0) / 1000); } catch (e) { /* çizim hatası duyuruyu bozmasın */ } requestAnimationFrame(loop); };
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

// ---------- Duyuru çizimleri (640×300 tuval, t saniye)
const E = (c, col, x, y, rx, ry) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
const bgRoom = (c, w, h, top = "#5a2f22", bot = "#3a1e16") => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, w, h);
};
export const ART = {
  // Sofra kuruluyor: sini yere iner, tabaklar birer birer gelir, buhar tüter
  sofra(c, w, h, t) {
    bgRoom(c, w, h, "#6a3a26", "#2e1a12");
    c.fillStyle = "#8a2a22"; c.fillRect(0, h * 0.62, w, h * 0.38);                       // kilim
    c.strokeStyle = "#d9a54a"; c.lineWidth = 3; c.strokeRect(20, h * 0.66, w - 40, h * 0.3);
    for (let i = 0; i < 3; i++) { c.fillStyle = "#2c4a5e"; c.fillRect(70 + i * 210, 40, 80, 110); c.fillStyle = "#e8c27a"; c.fillRect(74 + i * 210, 44, 72, 4); }   // pencereler
    const drop = Math.min(1, t / 0.8), sy = h * 0.72 - (1 - drop) * 60;
    E(c, "#5a3a1e", w / 2, sy + 22, 150, 26); E(c, "#c9a24a", w / 2, sy, 170, 40); E(c, "#e3c06a", w / 2, sy - 3, 150, 32);
    const dishes = [[-90, 0, "#e8d8b0"], [0, -12, "#a8452f"], [90, 0, "#6a8a3a"], [-45, 16, "#f0e0b0"], [45, 16, "#d98a3a"], [0, 22, "#7a4a2a"]];
    dishes.forEach(([dx, dy, col], i) => {
      const k = Math.max(0, Math.min(1, (t - 0.9 - i * 0.45) / 0.35)); if (!k) return;
      const y = sy + dy - (1 - k) * 40;
      E(c, "rgba(0,0,0,.2)", w / 2 + dx, sy + dy + 4, 26 * k, 7 * k); E(c, "#f4efe4", w / 2 + dx, y, 28, 10); E(c, col, w / 2 + dx, y - 2, 21, 7);
      for (let s = 0; s < 2; s++) { const q = (t * 0.6 + s / 2 + i * 0.3) % 1; E(c, `rgba(255,255,255,${0.3 * (1 - q) * k})`, w / 2 + dx + Math.sin(t * 2 + i + s) * 4, y - 10 - q * 46, 5 + q * 8, 4 + q * 6); }
    });
    const n = Math.floor((t - 0.9) / 0.45);                                                   // tabağı getiren el
    if (n >= 0 && n < dishes.length) { const [dx] = dishes[n], k = ((t - 0.9) / 0.45) % 1; c.fillStyle = "#6a2a5a"; c.fillRect(w / 2 + dx - 8, 0, 16, 40 + (1 - Math.abs(k * 2 - 1)) * 120); }
    E(c, "#a8452f", 110, h * 0.8, 60, 16); E(c, "#2f5a4a", w - 110, h * 0.8, 60, 16);
  },
  // At yarışı: çayırda dört at dörtnala, arka plan kayar
  race(c, w, h, t) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#9cc4e0"); g.addColorStop(0.55, "#e8dcb4"); g.addColorStop(0.56, "#6f9a4a"); g.addColorStop(1, "#4d7a34"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = "#8aa070"; c.beginPath(); c.moveTo(0, h * 0.56); for (let x = 0; x <= w; x += 20) c.lineTo(x, h * 0.5 - Math.sin((x + t * 20) / 70) * 14); c.lineTo(w, h * 0.56); c.fill();
    for (let i = 0; i < 6; i++) { const x = ((i * 130 - t * 120) % (w + 100) + w + 100) % (w + 100) - 50; c.fillStyle = "#2f4a22"; c.beginPath(); c.moveTo(x, h * 0.55); c.lineTo(x - 9, h * 0.55); c.lineTo(x - 4, h * 0.3); c.fill(); }
    c.strokeStyle = "#f4efe4"; c.lineWidth = 3; for (let i = 0; i < 12; i++) { const x = ((i * 70 - t * 260) % w + w) % w; c.beginPath(); c.moveTo(x, h * 0.62); c.lineTo(x, h * 0.7); c.stroke(); }
    const cols = [["#3a2416", "#c0392b"], ["#8a5a2e", "#2c5aa0"], ["#e8e0d0", "#2f7a3a"], ["#5a3a24", "#d9a54a"]];
    cols.forEach(([hc, rc], i) => {
      const x = 90 + i * 120 + Math.sin(t * 1.3 + i) * 20, y = h * 0.74 + (i % 2) * 22, b = Math.sin(t * 14 + i) * 4;
      c.fillStyle = hc; c.beginPath(); c.ellipse(x, y - 18 + b, 34, 13, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(x + 24, y - 24 + b); c.lineTo(x + 46, y - 44 + b); c.lineTo(x + 54, y - 38 + b); c.lineTo(x + 32, y - 14 + b); c.fill();
      c.strokeStyle = hc; c.lineWidth = 5; const L = Math.sin(t * 14 + i) * 12;
      [[-22, L], [-14, -L], [18, -L], [26, L]].forEach(([dx, a]) => { c.beginPath(); c.moveTo(x + dx, y - 10 + b); c.lineTo(x + dx + a, y + 12); c.stroke(); });
      c.fillStyle = rc; c.fillRect(x - 6, y - 52 + b, 14, 24); E(c, "#e9c9a5", x + 1, y - 58 + b, 6, 6); E(c, "#f4efe4", x + 1, y - 64 + b, 9, 6);
    });
  },
  // Ders vakti: rahle, açık kitap, kandil
  ders(c, w, h, t) {
    bgRoom(c, w, h, "#4a3a2a", "#241a12");
    c.fillStyle = "#2c4a5e"; c.beginPath(); c.moveTo(w / 2 - 60, 150); c.lineTo(w / 2 - 60, 60); c.quadraticCurveTo(w / 2, 10, w / 2 + 60, 60); c.lineTo(w / 2 + 60, 150); c.fill();
    c.fillStyle = "#7a4a2a"; c.beginPath(); c.moveTo(w / 2 - 110, 250); c.lineTo(w / 2, 180); c.lineTo(w / 2 + 110, 250); c.lineTo(w / 2 + 90, 262); c.lineTo(w / 2, 200); c.lineTo(w / 2 - 90, 262); c.fill();
    c.fillStyle = "#f4ead0"; c.beginPath(); c.moveTo(w / 2 - 80, 214); c.lineTo(w / 2, 186 + Math.sin(t * 2) * 2); c.lineTo(w / 2 + 80, 214); c.lineTo(w / 2, 232); c.fill();
    c.strokeStyle = "#5a4a3a"; c.lineWidth = 1; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w / 2 - 66 + i * 4, 210 - i * 4); c.lineTo(w / 2 - 12, 196 - i * 3); c.stroke(); c.beginPath(); c.moveTo(w / 2 + 12, 196 - i * 3); c.lineTo(w / 2 + 66 - i * 4, 210 - i * 4); c.stroke(); }
    const f = 1 + Math.sin(t * 9) * 0.12; E(c, "rgba(255,200,90,.18)", 520, 150, 70 * f, 70 * f); E(c, "#c9a24a", 520, 190, 22, 7); E(c, "#ffcf6a", 520, 172, 6 * f, 13 * f);
  },
  // Taht: altın ışık içinde boş taht
  taht(c, w, h, t) {
    bgRoom(c, w, h, "#3a1a2a", "#140810");
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + t * 0.15; c.strokeStyle = "rgba(232,194,122,.12)"; c.lineWidth = 14; c.beginPath(); c.moveTo(w / 2, 150); c.lineTo(w / 2 + Math.cos(a) * 400, 150 + Math.sin(a) * 400); c.stroke(); }
    c.fillStyle = "#8a1f2b"; c.fillRect(w / 2 - 60, 120, 120, 110); c.fillStyle = "#c9a24a"; c.fillRect(w / 2 - 72, 110, 144, 14); c.fillRect(w / 2 - 72, 226, 144, 14);
    c.fillRect(w / 2 - 80, 120, 12, 120); c.fillRect(w / 2 + 68, 120, 12, 120);
    c.beginPath(); c.moveTo(w / 2 - 70, 110); c.quadraticCurveTo(w / 2, 40, w / 2 + 70, 110); c.fill();
    E(c, "#2f5a4a", w / 2, 210, 54, 12);
  },
};
