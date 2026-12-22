// Cihan haritası: padişahken sarayın "Harita" düğmesiyle açılan, sürüklenip yakınlaştırılan tam ekran harita.
// Çizim worldmap.js'te; burada yalnız pencere, dokunma ve seçilen şehrin bilgi kartı var. Harita açıkken zaman durur.
// 1.20: harita açılınca geçen ayın yürüyüşleri, seferleri ve savaşları haritada canlanır; "Geçen ay" düğmesi tekrar oynatır.
import { _t } from "./i18n.js";
import { sound } from "./audio.js";
import { azHareket } from "./canli.js";
import { COUNTRIES, PROV } from "./world.js";
import { drawWorld, cam, clampCam, focusOn, screenToWorld, hitTest, kfmt } from "./worldmap.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const H = { g: null, open: false, sel: null, t0: 0, ay: null, A: null };
let kok = null, cv = null;
export const haritaAcik = () => H.open;

function kur() {
  if (kok) return;
  kok = document.createElement("div"); kok.id = "rw-cihan"; kok.hidden = true;
  kok.innerHTML = `<canvas id="rwm-cv" aria-label="${esc(_t("Cihan haritası"))}"></canvas>
    <div class="rwi-bar"><div><b>${esc(_t("Cihan haritası"))}</b><small id="rwm-s"></small></div>
      <div class="rwi-z"><button type="button" class="b s" data-rwm="+" aria-label="${esc(_t("Yakınlaştır"))}">+</button><button type="button" class="b s" data-rwm="-" aria-label="${esc(_t("Uzaklaştır"))}">−</button></div>
      <button type="button" class="b s" data-rwm="ay" id="rwm-ay" hidden>▶ ${esc(_t("Geçen ay"))}</button>
      <button type="button" class="b s" data-rwm="x">${esc(_t("Saraya dön"))}</button></div>
    <div class="rwi-info" id="rwm-info" hidden></div><p class="rwi-hint">${esc(_t("Sürükle, yakınlaştır; bilgi için bir şehre dokun."))}</p>`;
  document.getElementById("realm").appendChild(kok); cv = kok.querySelector("canvas");
  kok.addEventListener("click", e => {
    const b = e.target.closest("[data-rwm]"); if (!b) return; const k = b.dataset.rwm; sound("click");
    if (k === "x") return haritaKapat();
    if (k === "ay") return oynat();
    if (k === "i") { H.sel = null; return bilgi(); }
    yakin(k === "+" ? 1.35 : 1 / 1.35, cv.clientWidth / 2, cv.clientHeight / 2);
  });
  const ptr = new Map(); let bas = null, cim = null;
  const yer = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e => {
    cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, yer(e)); cam.tx = null; const p = yer(e);
    if (ptr.size === 1) bas = { p, x: cam.x, y: cam.y, git: false };
    if (ptr.size === 2) { const [a, b] = [...ptr.values()]; cim = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: cam.z }; bas = null; }
  });
  cv.addEventListener("pointermove", e => {
    if (!ptr.has(e.pointerId)) return; const p = yer(e); ptr.set(e.pointerId, p);
    if (cim && ptr.size === 2) { const [a, b] = [...ptr.values()]; cam.z = cim.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / cim.d; return; }
    if (bas) { const dx = p[0] - bas.p[0], dy = p[1] - bas.p[1]; if (Math.abs(dx) + Math.abs(dy) > 6) bas.git = true; if (bas.git) { cam.x = bas.x - dx / cam.z; cam.y = bas.y - dy / cam.z; } }
  });
  const kalk = e => {
    ptr.delete(e.pointerId); if (ptr.size < 2) cim = null;
    if (bas && !bas.git && e.type === "pointerup") { const h = hitTest(cv.clientWidth, cv.clientHeight, H.g, ...bas.p), a = h && h.a ? H.g.armies.find(q => q.id === h.a) : null; const p = h && (h.p || (a && a.p)); H.sel = p ? { p } : null; sound("click"); bilgi(); }
    if (!ptr.size) bas = null;
  };
  cv.addEventListener("pointerup", kalk); cv.addEventListener("pointercancel", kalk);
  cv.addEventListener("wheel", e => { e.preventDefault(); yakin(Math.exp(-e.deltaY * 0.0015), ...yer(e)); }, { passive: false });
  document.addEventListener("keydown", e => { if (H.open && e.key === "Escape") { e.stopImmediatePropagation(); haritaKapat(); } }, true);
}
function yakin(k, x, y) {   // imlecin altındaki yer yerinde kalır
  const w = cv.clientWidth, h = cv.clientHeight, a = screenToWorld(w, h, x, y);
  cam.tx = null; cam.z *= k; clampCam(w, h); const b = screenToWorld(w, h, x, y); cam.x += a[0] - b[0]; cam.y += a[1] - b[1]; clampCam(w, h);
}
function bilgi() {
  const k = document.getElementById("rwm-info"), g = H.g; if (!H.sel) { k.hidden = true; return; }
  const p = H.sel.p, o = g.owner[p], c = COUNTRIES[o] || COUNTRIES.reb, benim = o === g.player, me = g.c[g.player];
  const ordu = g.armies.filter(a => a.p === p && !a.ship), n = ordu.reduce((s, a) => s + a.n, 0), sg = g.siege[p];
  const hal = benim ? _t("Senin toprağın") : me.wars.includes(o) ? _t("Savaştasın") : (me.allies || []).includes(o) ? _t("Müttefikin") : _t("Barıştasın");
  k.innerHTML = `<b>${esc(PROV[p].name)}</b><p><i class="rwm-r" style="background:${c.col}"></i>${esc(c.name)} · ${esc(hal)}</p>`
    + `<small>${esc(_t("Sur"))}: ${"◆".repeat(Math.max(0, g.fort[p] || 0)) || "–"}${n ? ` · ${esc(_t("Asker"))}: ${kfmt(n)}` : ""}</small>${sg ? `<small>🔥 ${esc(_t("Kuşatma altında"))}</small>` : ""}`
    + `<button type="button" class="b s" data-rwm="i">${esc(_t("Kapat"))}</button>`;
  k.hidden = false;
}
function dongu() {
  if (!H.open) return;
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
  if (w && h) {
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const ctx = cv.getContext("2d"); ctx.setTransform(d, 0, 0, d, 0, 0);
    if (H.A) { const gecti = performance.now() - H.A.t0; H.A.k = Math.min(1, gecti / SURE); if (gecti > SURE + 900) { H.A = null; ozet(); } }
    drawWorld(ctx, w, h, H.g, { t: (performance.now() - H.t0) / 1000, sel: H.sel, anim: H.A });
  }
  requestAnimationFrame(dongu);
}
const SURE = 3200;
function ozet() {
  const g = H.g, sehir = Object.keys(g.owner).filter(p => g.owner[p] === g.player).length, sv = g.c[g.player].wars.length;
  document.getElementById("rwm-s").textContent = _t`${sehir} şehir senin` + " · " + (sv ? _t`${sv} savaş sürüyor` : _t("Barış içindesin"));
}
// Geçen ayı oynatır. Kendi birliklerin yürüdüyse harita onlara döner.
function oynat() {
  const a = H.ay; if (!a) return;
  H.sel = null; bilgi();
  const n = t => a.moves.filter(m => m.kind === t).length, say = [];
  if (n("army")) say.push(_t`${n("army")} ordu yürüdü`);
  if (n("fleet")) say.push(_t`${n("fleet")} donanma yol aldı`);
  if (a.battles.length) say.push(_t`${a.battles.length} savaş`);
  if (a.conquests.length) say.push(_t`${a.conquests.length} şehir el değiştirdi`);
  document.getElementById("rwm-s").textContent = a.ad + " · " + say.join(", ");
  const pts = a.moves.filter(m => m.o === H.g.player).flatMap(m => m.pts), w = cv.clientWidth, h = cv.clientHeight;
  if (pts.length) {
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    cam.tx = null; focusOn((x0 + x1) / 2, (y0 + y1) / 2, Math.max(0.7, Math.min(1.5, w / (x1 - x0 + 260), h / (y1 - y0 + 260)))); clampCam(w, h);
  }
  H.A = { t0: performance.now(), k: 0, moves: a.moves, battles: a.battles, conquests: a.conquests };
}
// ay: { ad, moves, battles, conquests, izlendi } · geçen ayın sonucu (yoksa null)
export function haritaAc(g, ay = null) {
  kur(); if (H.open) return;
  H.g = g; H.sel = null; H.A = null; H.open = true; H.t0 = performance.now(); kok.hidden = false; bilgi(); ozet();
  H.ay = ay && ay.moves.length + ay.battles.length + ay.conquests.length ? ay : null;
  document.getElementById("rwm-ay").hidden = !H.ay;
  const b = PROV[COUNTRIES[g.player].cap]; cam.tx = null; focusOn(b.x, b.y, Math.max(0.85, Math.min(1.3, cv.clientWidth / 1100)));
  if (H.ay && !H.ay.izlendi && !azHareket()) { H.ay.izlendi = true; oynat(); }
  sound("story"); requestAnimationFrame(dongu);
}
export function haritaKapat() { H.open = false; H.A = null; if (kok) kok.hidden = true; }
