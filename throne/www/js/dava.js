// Dava (2.63): iki kişi, iki söz, bir hüküm. Uzun metin ve puan hesabı yok: yalan söyleyen daha çok ele verir (ter, kaçan göz, saklanan kese, titreme).
//  Oyuncu kişiye dokunup yüzüne bakar, sonra kim haklıysa onu seçer. Gerçek hemen söylenir. Davalar adalet.js'dedir; bu dosya yalnız sahnedir.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { choiceLock, resolveChoice, scaledCost } from "./court.js";
import { izOlc, izYaz } from "./rapor.js";
import { davaSecim } from "./adalet.js";
import { delilAc } from "./courtui.js";
import { person } from "./life.js";
import { oval, dusey, isik } from "./mektepsayfa.js";
import { azHareket, k01 } from "./canli.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { toast } from "./ui.js";

const TEL = ["ter", "goz", "kese", "titre"];
let DV = null;
const kar = a => a.sort(() => Math.random() - 0.5);
const giysi = l => ({ robe: l.robe, sash: l.trim, inner: l.inner, skin: l.skin, hat: l.hat === "orfi" ? "sarik" : l.hat, hatColor: l.cap, beard: l.beard || "", beardLen: l.beardLen || 0 });
const ilkCumle = s => { const m = String(s).match(/^.*?[.!?…](?=\s|$)/); return m && m[0].length > 18 ? m[0] : s; };

export function davaAc(s, g, done) {
  const cs = s.dava, k = document.createElement("div"), T = kar([...TEL]), yalan = cs.truth === "a" ? "b" : "a";
  DV = { cs, k, t0: performance.now(), tel: { [yalan]: T.slice(0, 3), [cs.truth]: [T[3]] }, bak: { a: -99, b: -99 }, son: null, kim: "a", es: [cs.A, cs.B].every(x => x[1].hat === "takke") };
  k.id = "davam"; k.setAttribute("role", "dialog"); k.setAttribute("aria-label", cs.t);
  k.innerHTML = `<canvas aria-hidden="true"></canvas><div class="dv-u"><h2>${esc(_t("Kim doğru söylüyor?"))}</h2><button type="button" data-dv="delil">${simgeSvg("goz")}<span>${esc(_t("Delil ara"))}</span></button><button type="button" data-dv="kadi">${simgeSvg("terazi")}<span>${esc(_t("Kadı baksın"))}</span></button></div>
    ${["a", "b"].map(x => `<button type="button" class="dv-k p${x}" data-dv="bak-${x}" aria-label="${esc(cs[x === "a" ? "A" : "B"][0])}"></button><p class="dv-s p${x}"><b>${esc(cs[x === "a" ? "A" : "B"][0])}</b>${esc(x === "a" ? cs.la : cs.lb)}</p>`).join("")}
    <p class="dv-i">${esc(_t("Dokun, yüzüne bak. Yalan söyleyen kendini daha çok ele verir."))}</p>
    <div class="dv-a"><button type="button" class="b main" data-dv="a">${esc(_t("Bu haklı"))}</button><button type="button" class="b" data-dv="m">${esc(_t("Uzlaştır"))}</button><button type="button" class="b main" data-dv="b">${esc(_t("Bu haklı"))}</button></div>`;
  document.body.append(k); sound("page"); const O = DV, L = davaSecim(g, cs);
  const kapat = r => { O.bit = 1; k.remove(); DV = null; done && done(r || {}); };
  const bitir = c => {
    const kl = choiceLock(g, c); if (kl) { sound("kilit"); return toast(kl); }
    if (c.cost && g.c.osm.gold < scaledCost(g, c.cost)) { sound("olmaz"); return toast(_t("Hazine yetmiyor.")); }
    const iz = izOlc(g), r = resolveChoice(g, s, c); izYaz(g, s, c, iz); O.son = c; O.sonAt = performance.now();
    if (c.dava === "kadi") return kapat(r);
    const iyi = c.dava === cs.truth, orta = c.dava === "m"; sound(iyi ? "tamam" : orta ? "wood" : "bozgun"); O.bak[cs.truth] = -99;
    k.classList.add("bitti"); k.querySelectorAll(".dv-k").forEach(b => { b.disabled = true; }); k.querySelector("h2").textContent = orta ? _t("İki taraf da razı oldu") : iyi ? _t("Doğru gördün!") : _t("Yanıldın…");
    k.querySelector(".dv-i").textContent = ilkCumle(cs.truth === "a" ? cs.pa : cs.pb);
    k.querySelector(".dv-a").innerHTML = `<button type="button" class="b main" data-dv="tamam">${esc(_t("Tamam"))}</button>`; k.querySelector(".dv-a button").focus(); O.r = r;
  };
  k.addEventListener("click", e => {
    const b = e.target.closest("[data-dv]"); if (!b || O.bit) return; const n = b.dataset.dv;
    if (n === "tamam") return kapat(O.r); if (O.son) return;
    if (n.startsWith("bak-")) { O.kim = n.slice(4); O.bak[O.kim] = performance.now(); k.dataset.kim = O.kim; return sound("tik"); }
    if (n === "delil") { b.hidden = true; return delilAc(cs.id, r => { if (O.bit) return; if (r) { O.isik = 1; k.querySelector(".dv-i").textContent = ilkCumle(cs.truth === "a" ? cs.pa : cs.pb); } else toast(_t("Deliller bir şey söylemedi. Yüzlerine bak.")); }); }
    const c = L.find(x => x.dava === n); if (c) bitir(c);
  });
  k.dataset.kim = "a"; O.bak.a = performance.now(); window.__dava = O; ciz(O);
}
function ciz(O) {
  if (O.bit || !O.k.isConnected) return; requestAnimationFrame(() => ciz(O));
  const cv = O.k.querySelector("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1), w = O.k.clientWidth, h = O.k.clientHeight; if (!w) return;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  const c = cv.getContext("2d"), now = performance.now(), t = (now - O.t0) / 1000, dik = h > w, zy = h * (dik ? 0.56 : 0.66); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = dusey(c, ["#1e1430", "#4a2438", "#7a3a34"], 0, zy); c.fillRect(0, 0, w, zy); c.fillStyle = dusey(c, ["#6e1f2c", "#2c0b14"], zy, h); c.fillRect(0, zy, w, h - zy);
  for (let i = 0; i < 4; i++) { const x = w * (i + 0.5) / 4, r = w / 11; c.fillStyle = "#141e38"; c.beginPath(); c.moveTo(x - r, zy); c.lineTo(x - r, zy - h * 0.28); c.quadraticCurveTo(x, zy - h * 0.52, x + r, zy - h * 0.28); c.lineTo(x + r, zy); c.fill(); c.strokeStyle = "#b8923e"; c.lineWidth = 2; c.stroke(); }
  isik(c, w / 2, h * 0.1, Math.max(w, h) * 0.5, "255,196,120", 0.28);
  // terazi: seçilene doğru eğilir
  const eg = O.son ? (O.son.dava === "a" ? -1 : O.son.dava === "b" ? 1 : 0) * k01((now - O.sonAt) / 500) * 0.25 : Math.sin(t * 1.2) * 0.04, tx = w / 2, ty = zy - h * (dik ? 0.13 : 0.2), R = Math.min(w * 0.09, h * 0.13), tb = h * (dik ? 0.62 : 0.71);
  c.strokeStyle = "#d8b45a"; c.lineCap = "round"; c.lineWidth = 5; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx, tb); c.moveTo(tx - R * 0.5, tb); c.lineTo(tx + R * 0.5, tb); c.moveTo(tx - Math.cos(eg) * R, ty - Math.sin(eg) * R); c.lineTo(tx + Math.cos(eg) * R, ty + Math.sin(eg) * R); c.stroke();
  for (const q of [-1, 1]) { const X = tx + q * Math.cos(eg) * R, Y = ty + q * Math.sin(eg) * R; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X - R * 0.35, Y + R * 0.7); c.moveTo(X, Y); c.lineTo(X + R * 0.35, Y + R * 0.7); c.stroke(); c.fillStyle = "#e8c66e"; c.beginPath(); c.ellipse(X, Y + R * 0.7, R * 0.42, R * 0.16, 0, 0, Math.PI); c.fill(); }
  const H = dik ? Math.min(h * 0.36, w * 0.72) : h * 0.62, by = h * (dik ? 0.72 : 0.84);
  for (const q of ["a", "b"]) {
    const x = w * (q === "a" ? (dik ? 0.25 : 0.2) : dik ? 0.75 : 0.8), yon = q === "a" ? 1 : -1, once = O.tel[q], dt = (now - O.bak[q]) / 1000, sira = Math.floor(dt / 1.3), tel = !O.son && dt >= 0 && sira < once.length ? once[sira] : null, dg = O.son && O.cs.truth === q;
    if (dg || (O.isik && O.cs.truth === q)) isik(c, x, by - H * 0.5, H * 0.8, "255,224,130", 0.55); else if (O.kim === q && !O.son) isik(c, x, by - H * 0.5, H * 0.7, "255,200,130", 0.3);
    const tit = tel === "titre" && !azHareket() ? Math.sin(t * 46) * H * 0.012 : 0;
    person(c, x + tit, by, H, { t: t + (q === "a" ? 0 : 2), act: "stand", say: O.kim === q && dt < 2.6, dir: tel === "goz" ? -yon : yon, seed: q === "a" ? 4 : 9, item: "", ...giysi(O.cs[q === "a" ? "A" : "B"][1]), ...(q === "b" && O.es ? { robe: "#4a5f74", sash: "#c9a24a" } : {}) });
    const f = dt % 1.3;
    if (tel === "ter") for (let i = 0; i < 3; i++) { const y = by - H * 0.92 + ((f + i * 0.4) % 1.2) * H * 0.14, X = x + yon * H * (0.02 + i * 0.045); c.fillStyle = "#bfe6ff"; c.beginPath(); c.moveTo(X, y - H * 0.028); c.quadraticCurveTo(X + H * 0.018, y, X, y + H * 0.012); c.quadraticCurveTo(X - H * 0.018, y, X, y - H * 0.028); c.fill(); }
    if (tel === "kese") { // kese kuşağa bağlı sarkar: ip, büzgü, dolgun gövde, ağzından görünen altın
      const X = x - yon * H * 0.075, y0 = by - H * 0.475, y = by - H * 0.375, r = H * 0.042, s = azHareket() ? 0 : Math.sin(t * 5) * H * 0.004;
      isik(c, X, y, H * 0.13, "255,210,90", 0.55); c.strokeStyle = "#e0b860"; c.lineWidth = Math.max(1.4, H * 0.008); c.beginPath(); c.moveTo(X, y0); c.lineTo(X + s, y - r * 1.2); c.stroke();
      for (const d of [-0.4, 0.3]) oval(c, "#f2c94c", X + s + d * r, y - r * 1.25, r * 0.42, r * 0.3);
      c.fillStyle = "#8a4a1e"; c.beginPath(); c.moveTo(X + s - r * 0.55, y - r * 1.15); c.quadraticCurveTo(X + s - r * 0.3, y - r * 0.8, X + s - r * 0.95, y - r * 0.1); c.quadraticCurveTo(X + s - r * 1.1, y + r * 1.1, X + s, y + r * 1.1); c.quadraticCurveTo(X + s + r * 1.1, y + r * 1.1, X + s + r * 0.95, y - r * 0.1); c.quadraticCurveTo(X + s + r * 0.3, y - r * 0.8, X + s + r * 0.55, y - r * 1.15); c.closePath(); c.fill();
      c.strokeStyle = "#e0b860"; c.beginPath(); c.moveTo(X + s - r * 0.42, y - r * 0.82); c.lineTo(X + s + r * 0.42, y - r * 0.82); c.stroke(); oval(c, "rgba(255,226,170,.25)", X + s - r * 0.35, y, r * 0.22, r * 0.4);
    }
    if (tel) { c.fillStyle = "#fff0c8"; c.font = `700 ${Math.max(15, H * 0.06)}px Georgia, serif`; c.textAlign = "center"; c.strokeStyle = "rgba(20,4,8,.85)"; c.lineWidth = 4; const y = by - H * 1.1, ad = { ter: _t("Terliyor"), goz: _t("Gözünü kaçırıyor"), kese: _t("Kese saklıyor"), titre: _t("Titriyor") }[tel]; c.strokeText(ad, x, y); c.fillText(ad, x, y); }
  }
}
