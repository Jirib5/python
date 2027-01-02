// Cihan haritası: padişahken sarayın "Harita" düğmesiyle açılan, sürüklenip yakınlaştırılan tam ekran harita.
// Çizim worldmap.js'te; burada yalnız pencere, dokunma ve seçilen şehrin bilgi kartı var. Harita açıkken zaman durur.
// 1.20: harita açılınca geçen ayın yürüyüşleri, seferleri ve savaşları haritada canlanır; "Geçen ay" düğmesi tekrar oynatır.
// 1.21: kendi ordusuna ya da donanmasına dokunan padişah haritadan emir verir: Yürüt, sonra hedef şehir, sonra onay.
import { _t, yuzde } from "./i18n.js";
import { sound } from "./audio.js";
import { azHareket } from "./canli.js";
import { COUNTRIES, PROV } from "./world.js";
import { GEO, pxy, nodeXY, landPath, seaPath, atWar, allied, recallFleet } from "./realm.js";
import { surHal, atlasAc, atlasAcik, atlasKapat, atlasGeri, atlasTazele } from "./atlas.js";
import { ordularAc, ordularAcik, ordularKapat, ordularGeri, ordularTazele, ordularHiz, ordularAy } from "./ordular.js";
import { ucAcik, ucIstek, ucVar } from "./ucyukle.js";
import { toast } from "./ui.js";
import { drawWorld, cam, clampCam, focusOn, screenToWorld, hitTest, kfmt } from "./worldmap.js";

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const H = { g: null, open: false, sel: null, t0: 0, ay: null, A: null, em: null, T: null, yol: null, hiz: null, yak: null, git: null };
let kok = null, cv = null;
export const haritaAcik = () => H.open;

function kur() {
  if (kok) return;
  kok = document.createElement("div"); kok.id = "rw-cihan"; kok.hidden = true;
  kok.innerHTML = `<canvas id="rwm-cv" aria-label="${esc(_t("Cihan haritası"))}"></canvas>
    <div class="rwi-bar"><div><b>${esc(_t("Cihan haritası"))}</b><small id="rwm-s"></small></div>
      <div class="rwi-z"><button type="button" class="b s" data-rwm="+" aria-label="${esc(_t("Yakınlaştır"))}">+</button><button type="button" class="b s" data-rwm="-" aria-label="${esc(_t("Uzaklaştır"))}">−</button></div>
      <button type="button" class="b s" data-rwm="ay" id="rwm-ay" hidden>▶ ${esc(_t("Geçen ay"))}</button>
      <button type="button" class="b s" data-rwm="3b" id="rwm-3b" hidden>${esc(_t("Atlas"))}</button>
      <button type="button" class="b s" data-rwm="x">${esc(_t("Saraya dön"))}</button></div>
    <div class="rwi-info" id="rwm-info" hidden></div><p class="rwi-hint" id="rwm-h"></p>`;
  document.getElementById("realm").appendChild(kok); cv = kok.querySelector("canvas");
  kok.addEventListener("click", e => {
    const b = e.target.closest("[data-rwm]"); if (!b) return; const k = b.dataset.rwm; sound("click");
    if (k === "x") return haritaKapat();
    if (k === "3b") return atlasGoster();
    if (k === "ay") return oynat();
    if (k === "i") { if (H.T) return vazgec(); H.sel = null; return bilgi(); }
    if (k === "ver") return emirVer();
    if (k === "sefer") return H.em.sefer(b.dataset.id);
    if (k === "dur") { const a = H.g.armies.find(q => q.id === +b.dataset.id); if (a) a.path = []; H.em.kaydet(); return bilgi(); }
    if (k === "geri") { recallFleet(H.g, +b.dataset.id); H.em.kaydet(); return bilgi(); }
    if (k === "move" || k === "ship" || k === "sail") { H.A = null; H.T = { kind: k, id: +b.dataset.id, p: null }; H.yol = null; return bilgi(); }
    yakin(k === "+" ? 1.35 : 1 / 1.35, cv.clientWidth / 2, cv.clientHeight / 2);
  });
  const ptr = new Map(); let bas = null, cim = null, iz = [], sonDok = null;
  const yer = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", e => {
    cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, yer(e)); cam.tx = null; dur(); const p = yer(e); iz = [[e.timeStamp, ...p]];
    if (ptr.size === 1) bas = { p, x: cam.x, y: cam.y, git: false };
    if (ptr.size === 2) { const [a, b] = [...ptr.values()]; cim = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, z: cam.z }; bas = null; }
  });
  cv.addEventListener("pointermove", e => {
    if (!ptr.has(e.pointerId)) return; const p = yer(e); ptr.set(e.pointerId, p);
    if (cim && ptr.size === 2) { const [a, b] = [...ptr.values()]; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; olcek(cim.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / cim.d, mx, my); if (cim.m) { cam.x -= (mx - cim.m[0]) / cam.z; cam.y -= (my - cim.m[1]) / cam.z; } cim.m = [mx, my]; return; }
    if (bas) { const dx = p[0] - bas.p[0], dy = p[1] - bas.p[1]; if (Math.abs(dx) + Math.abs(dy) > 6) bas.git = true; if (bas.git) { cam.x = bas.x - dx / cam.z; cam.y = bas.y - dy / cam.z; iz.push([e.timeStamp, ...p]); if (iz.length > 6) iz.shift(); } }
  });
  const kalk = e => {
    ptr.delete(e.pointerId); if (ptr.size < 2) cim = null;
    if (bas && bas.git && e.type === "pointerup") savur(iz, e.timeStamp);
    if (bas && !bas.git && e.type === "pointerup" && !H.T) {   // iki kez dokununca oraya yaklaşır
      const s = e.timeStamp, cift = sonDok && s - sonDok.s < 320 && Math.hypot(bas.p[0] - sonDok.p[0], bas.p[1] - sonDok.p[1]) < 26; sonDok = cift ? null : { s, p: bas.p };
      if (cift) { yakin(1.7, ...bas.p); if (!ptr.size) bas = null; return; }
    }
    if (bas && !bas.git && e.type === "pointerup") { const h = hitTest(cv.clientWidth, cv.clientHeight, H.g, ...bas.p), a = h && h.a ? H.g.armies.find(q => q.id === h.a) : null; const p = h && (h.p || (a && a.p)); sound("click"); if (H.T) return hedef(p || (h && h.f && H.g.fleets.find(q => q.id === h.f).p)); H.sel = p ? { p } : h && h.f ? denizde(h.f) : null; bilgi(); }
    if (!ptr.size) bas = null;
  };
  cv.addEventListener("pointerup", kalk); cv.addEventListener("pointercancel", kalk);
  cv.addEventListener("wheel", e => { e.preventDefault(); yakin(Math.exp(-e.deltaY * 0.0015), ...yer(e)); }, { passive: false });
  document.addEventListener("keydown", e => { if (H.open && e.key === "Escape" && document.getElementById("modal").hidden) { e.stopImmediatePropagation(); if (ordularAcik()) { if (!ordularGeri()) { ordularKapat(); atlasGoster(); } } else if (atlasAcik()) { if (!atlasGeri()) haritaKapat(); } else if (H.T) vazgec(); else haritaKapat(); } }, true);
}
function yakin(k, x, y) {   // imlecin altındaki yer yerinde kalır
  cam.tx = null; H.hiz = null; H.git = null;
  if (azHareket()) return olcek(cam.z * k, x, y);
  H.yak = { z: Math.max(0.3, Math.min(3.2, (H.yak ? H.yak.z : cam.z) * k)), x, y };
}
function olcek(z, x, y) {
  const w = cv.clientWidth, h = cv.clientHeight, a = screenToWorld(w, h, x, y);
  cam.z = z; clampCam(w, h); const b = screenToWorld(w, h, x, y); cam.x += a[0] - b[0]; cam.y += a[1] - b[1]; clampCam(w, h);
}
const dur = () => { H.hiz = null; H.yak = null; H.git = null; };
// Parmak kalkınca harita bıraktığın hızla biraz daha kayar
function savur(iz, son) {
  if (azHareket() || iz.length < 2) return; const a = iz[0], b = iz[iz.length - 1], dt = b[0] - a[0];
  if (dt < 8 || son - b[0] > 90) return; const s = v => Math.max(-2.4, Math.min(2.4, v / dt));
  H.hiz = [s(b[1] - a[1]), s(b[2] - a[2])];
}
// Kamera istenen yere süzülür
function suzul(x, y, z) { cam.tx = null; dur(); if (azHareket()) { focusOn(x, y, z); clampCam(cv.clientWidth, cv.clientHeight); } else H.git = [x, y, z || cam.z]; }
function kamera(dt, w, h) {
  if (H.hiz) { cam.x -= H.hiz[0] * dt / cam.z; cam.y -= H.hiz[1] * dt / cam.z; const s = Math.exp(-dt / 260); H.hiz = [H.hiz[0] * s, H.hiz[1] * s]; clampCam(w, h); if (Math.hypot(...H.hiz) < 0.012) H.hiz = null; }
  if (H.yak) { const o = cam.z; olcek(o + (H.yak.z - o) * (1 - Math.exp(-dt / 90)), H.yak.x, H.yak.y); if (Math.abs(H.yak.z - cam.z) < 0.004 || Math.abs(cam.z - o) < 1e-5) H.yak = null; }
  if (H.git) { const k = 1 - Math.exp(-dt / 220), [x, y, z] = H.git, ox = cam.x, oy = cam.y, oz = cam.z; cam.x += (x - ox) * k; cam.y += (y - oy) * k; cam.z += (z - oz) * k; clampCam(w, h); if (Math.abs(cam.x - ox) + Math.abs(cam.y - oy) < 0.05 && Math.abs(cam.z - oz) < 0.0005) H.git = null; }
}
function bilgi() {
  const k = document.getElementById("rwm-info"), g = H.g;
  document.getElementById("rwm-h").textContent = H.T ? (H.T.kind === "move" ? _t("Ordu nereye yürüsün? Bir şehre dokun.") : _t("Gemiler hangi limana gitsin? Bir kıyı şehrine dokun.")) : _t("Sürükle, yakınlaştır. Emir için kendi orduna ya da donanmana dokun.");
  if (H.T) { k.hidden = !H.T.p; if (H.T.p) k.innerHTML = onayHtml(); return; }
  if (!H.sel) { k.hidden = true; return; }
  if (H.sel.f) { const f = g.fleets.find(q => q.id === H.sel.f); if (!f) { H.sel = null; k.hidden = true; return; } k.innerHTML = `<b>${esc(COUNTRIES[f.o].name)}</b>` + birlikler([], [f]) + dugme("i", _t("Kapat")); k.hidden = false; return; }
  const p = H.sel.p, o = g.owner[p], c = COUNTRIES[o] || COUNTRIES.reb, benim = o === g.player, me = g.c[g.player];
  const ordu = g.armies.filter(a => a.p === p && !a.ship), n = ordu.reduce((s, a) => s + a.n, 0), sh = surHal(g, p);
  const hal = benim ? _t("Senin toprağın") : me.wars.includes(o) ? _t("Savaştasın") : (me.allies || []).includes(o) ? _t("Müttefikin") : _t("Barıştasın");
  k.innerHTML = `<b>${esc(PROV[p].name)}</b><p><i class="rwm-r" style="background:${c.col}"></i>${esc(c.name)} · ${esc(hal)}</p>`
    + `<small>${esc(_t("Sur"))}: ${"◆".repeat(Math.max(0, g.fort[p] || 0)) || "–"}${n ? ` · ${esc(_t("Asker"))}: ${kfmt(n)}` : ""}</small>${sh ? `<small>${sh.onarim ? "🔨" : "🔥"} ${esc(sh.ad)} · ${esc(_t`Sur ${yuzde(Math.round((1 - sh.h) * 100))} sağlam`)}</small>` : ""}`
    + birlikler(g.armies.filter(a => a.p === p && !a.ship && a.o === g.player), g.fleets.filter(f => f.p === p && !f.path && f.o === g.player))
    + (H.em && H.em.seferVar && H.em.seferVar(p) ? dugme("sefer", _t("Sefer aç"), p, true) : "") + dugme("i", _t("Kapat"));
  k.hidden = false;
}
const dugme = (k, t, id = "", ana = false) => `<button type="button" class="b s${ana ? " main" : ""}" data-rwm="${k}" data-id="${id}">${esc(t)}</button>`;
// Limandaki donanma şehrin kartında, denizdeki donanma kendi kartında görünür
const denizde = id => { const f = H.g.fleets.find(q => q.id === id); return !f ? null : f.path ? { f: id } : { p: f.p }; };
// Kendi birliklerinin satırları ve emir düğmeleri
function birlikler(ordu, don) {
  const g = H.g, bos = don.some(f => !f.path && f.o === g.player);
  return ordu.map(a => `<div class="rwm-u"><span>⚔ <b>${kfmt(a.n)}</b>${a.path.length ? " → " + esc(PROV[a.path[a.path.length - 1]].name) : ""}</span>${H.em ? dugme("move", _t("Yürüt"), a.id, true) + (bos ? dugme("ship", _t("Gemiyle taşı"), a.id) : "") + (a.path.length ? dugme("dur", _t("Dur"), a.id) : "") : ""}</div>`).join("")
    + don.map(f => `<div class="rwm-u"><span>⛵ <b>${f.n}</b>${f.path ? " → " + esc(PROV[f.path.to].name) : ""}${f.carry && f.carry.length ? " · " + esc(_t("gemide asker var")) : ""}</span>${H.em && f.o === g.player ? (f.path ? dugme("geri", _t("Geri çağır"), f.id) : dugme("sail", _t("Yelken aç"), f.id, true)) : ""}</div>`).join("");
}
const vazgec = () => { H.T = null; H.yol = null; bilgi(); };
// Hedefe dokunuldu: yolu göster, onay iste
function hedef(p) {
  const g = H.g, T = H.T; if (!p) return;
  const a = T.kind !== "sail" ? g.armies.find(q => q.id === T.id) : null, f = T.kind === "sail" ? g.fleets.find(q => q.id === T.id) : T.kind === "ship" && a ? g.fleets.find(q => q.o === g.player && q.p === a.p && !q.path) : null;
  const bas = (a || f || {}).p; if (!bas) return vazgec();
  const y = p === bas ? null : T.kind === "move" ? landPath(g, bas, p, g.player) : GEO.isPort[p] ? seaPath(bas, p) : null;
  T.p = p; T.err = p === bas ? _t("Zaten buradasın.") : y ? "" : T.kind === "move" ? _t("Oraya karadan yol yok. Gemiyle taşımayı dene.") : _t("Gemiler buraya gidemez; bir liman seç.");
  H.yol = y ? (T.kind === "move" ? y.map(pxy) : y.nodes.map(nodeXY)) : null; T.ay = H.yol ? kacAy(H.yol, T.kind === "move" ? 210 : 520) : 0;
  bilgi();
}
// Aylık yürüyüş payıyla (endMonth'taki kural) kaç ay süreceği
export function kacAy(q, pay) {
  let ay = 1, kalan = pay, adim = 0;
  for (let i = 1; i < q.length; i++) { const d = Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (d > kalan && adim > 0) { ay++; kalan = pay; adim = 0; } kalan -= d; adim++; }
  return ay;
}
function onayHtml() {
  const g = H.g, T = H.T, o = g.owner[T.p], c = COUNTRIES[o] || COUNTRIES.reb, me = g.player, dus = atWar(g, me, o);
  const hal = o === me ? _t("Senin toprağın") : dus ? _t("Savaştasın") : allied(g, me, o) ? _t("Müttefikin") : _t("Barıştasın");
  const not = T.err || (dus && T.kind !== "sail" ? _t("Düşman şehri: ordu varınca kuşatma başlar.") : o !== me && !dus && T.kind !== "sail" ? _t("Bu devletle savaşta değilsin; ordu yalnız konaklar.") : "");
  return `<b>🎯 ${esc(PROV[T.p].name)}</b><p><i class="rwm-r" style="background:${c.col}"></i>${esc(c.name)} · ${esc(hal)}</p>${T.err ? "" : `<small>⏳ ${esc(_t`Yaklaşık ${T.ay} ay`)}</small>`}${not ? `<small>${esc(not)}</small>` : ""}<div class="rwm-u">${T.err ? "" : dugme("ver", _t("Emri ver"), "", true)}${dugme("i", _t("Vazgeç"))}</div>`;
}
function emirVer() {
  const T = H.T; if (!T || !T.p || T.err) return;
  const e = H.em.hedef({ kind: T.kind, id: T.id }, T.p);
  if (e) { T.err = e; H.yol = null; sound("hit"); return bilgi(); }
  sound("bow"); H.T = null; H.yol = null; H.sel = null; H.em.kaydet(); bilgi();
  document.getElementById("rwm-h").textContent = _t("Emir verildi: ") + PROV[T.p].name;
}
function dongu() {
  if (!H.open || atlasAcik() || ordularAcik()) { H.don = false; return; }
  const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
  if (w && h) {
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const ctx = cv.getContext("2d"); ctx.setTransform(d, 0, 0, d, 0, 0);
    const su = performance.now(); kamera(Math.min(60, su - (H.son || su)), w, h); H.son = su;
    if (H.A) { const gecti = performance.now() - H.A.t0; H.A.k = Math.min(1, gecti / SURE); if (gecti > SURE + 900) { H.A = null; ozet(); } }
    drawWorld(ctx, w, h, H.g, { t: (performance.now() - H.t0) / 1000, sel: H.T ? (H.T.p ? { p: H.T.p } : null) : H.sel, anim: H.A, preview: H.yol });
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
  H.sel = null; H.T = null; H.yol = null; bilgi();
  const n = t => a.moves.filter(m => m.kind === t).length, say = [];
  if (n("army")) say.push(_t`${n("army")} ordu yürüdü`);
  if (n("fleet")) say.push(_t`${n("fleet")} donanma yol aldı`);
  if (a.battles.length) say.push(_t`${a.battles.length} savaş`);
  if (a.conquests.length) say.push(_t`${a.conquests.length} şehir el değiştirdi`);
  document.getElementById("rwm-s").textContent = a.ad + " · " + say.join(", ");
  const pts = a.moves.filter(m => m.o === H.g.player).flatMap(m => m.pts), w = cv.clientWidth, h = cv.clientHeight;
  if (pts.length) {
    const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    suzul((x0 + x1) / 2, (y0 + y1) / 2, Math.max(0.7, Math.min(1.5, w / (x1 - x0 + 260), h / (y1 - y0 + 260))));
  }
  H.A = { t0: performance.now(), k: 0, moves: a.moves, battles: a.battles, conquests: a.conquests };
}
// ay: { ad, moves, battles, conquests, izlendi } · geçen ayın sonucu (yoksa null)
// em: { hedef(T, sehir) → hata metni ya da null, kaydet() } · yoksa harita yalnız bakmak içindir
export function haritaAc(g, ay = null, em = null) {
  kur(); if (H.open) return;
  H.g = g; H.em = em; H.open = true; kok.hidden = false; H.ay = ay && ay.moves.length + ay.battles.length + ay.conquests.length ? ay : null;
  const uc = atlasOlur(); document.getElementById("rwm-3b").hidden = !uc; sound("story");
  if (uc) atlasGoster(); else { duzHarita(); if (!uyardi && em && em.yap && ucIstek() && !ucVar()) { uyardi = true; toast(_t("Bu cihaz 3B atlası açamıyor, düz harita açıldı.")); } }
}
// 2.75: padişah haritayı önce 3B atlas olarak görür; şehirler ve ordular düz haritada. 3B açılamazsa düz harita kendiliğinden gelir.
let uyardi = false;
const atlasOlur = () => !!(H.em && H.em.yap && H.g.player === "osm" && H.g.court && ucAcik() && typeof DecompressionStream !== "undefined");
function atlasGoster() {
  const em = H.em; H.T = null; H.yol = null; H.A = null;
  atlasAc(kok, H.g, { yap: em.yap, dis: em.dis, dk: em.dk, cik: haritaKapat, sehir: c => { atlasKapat(); duzHarita(c); }, ordu: ordularGoster }, () => { document.getElementById("rwm-3b").hidden = !atlasOlur(); duzHarita(); toast(_t("3B atlas açılamadı, düz harita açıldı.")); });
}
// 2.77: gerçek şehir yerleriyle sefer haritası. Atlas kapanır, motor tek kalır; açılamazsa düz harita gelir.
function ordularGoster() {
  const em = H.em; atlasKapat();
  ordularAc(kok, H.g, { ...em, cik: haritaKapat, atlas: () => { ordularKapat(); atlasGoster(); }, sehir: () => { ordularKapat(); duzHarita(); } }, () => { document.getElementById("rwm-3b").hidden = !atlasOlur(); duzHarita(); toast(_t("Sefer haritası açılamadı, düz harita açıldı.")); });
}
// Zaman: harita açıkken saat durur; yalnız sefer haritasında oyuncu akıtırsa yürür (0 durur, 1 saray hızı, 6 hızlı)
export const haritaHiz = () => H.open ? ordularHiz() : 0;
export const haritaAy = ay => { if (H.open) ordularAy(ay); };   // ay döndü: yürüyüş haritada görünsün
function duzHarita(c) {
  const g = H.g; H.sel = null; H.A = null; H.T = null; H.yol = null; H.t0 = performance.now(); bilgi(); ozet();
  document.getElementById("rwm-ay").hidden = !H.ay;
  const b = PROV[COUNTRIES[c || g.player].cap]; cam.tx = null; dur(); H.son = 0; { const z = Math.max(0.85, Math.min(1.3, cv.clientWidth / 1100)); focusOn(b.x, b.y, azHareket() ? z : z * 0.86); if (!azHareket()) H.git = [b.x, b.y, z]; }
  if (c) { H.sel = { p: COUNTRIES[c].cap }; bilgi(); }
  else if (H.ay && !H.ay.izlendi && !azHareket()) { H.ay.izlendi = true; oynat(); }
  if (!H.don) { H.don = true; requestAnimationFrame(dongu); }
}
export function haritaTazele() { if (H.open) { if (ordularAcik()) ordularTazele(); else if (atlasAcik()) atlasTazele(); else bilgi(); } }   // dışarıda bir emir verildi: açık kart yenilensin
export function haritaKapat() { H.open = false; H.A = null; atlasKapat(); ordularKapat(); if (kok) kok.hidden = true; }
