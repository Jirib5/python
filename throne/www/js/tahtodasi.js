// Has Oda (0.81): padişahın selamlığı. Cülus törenindeki taht odası burada her gün yaşar.
// İznik çinileri, sorguç, sırma yastıklar; tahtın iki yanında solaklar. Odadaki her şey bir daireye açılır:
// taht (padişahın hâli), Divan kapısı, Harem kapısı, arzuhal rahlesi, hazine sandığı, pencere (İmar Dairesi), vakayiname.
import { _t } from "./i18n.js";
import { drawTalker } from "./talker.js";
import { person } from "./life.js";
import { PASHA_LOOK, sultanAge, reignStr } from "./court.js";
import { $, esc } from "./util.js";
import { sound } from "./audio.js";

const TAU = Math.PI * 2, RW = 1000, RH = 640;
// sıcak noktalar: tasarım koordinatı ve açılacak daire
const SPOTS = [
  { id: "taht", x: 400, y: 250, w: 200, h: 290, n: () => _t("Taht"), s: () => _t("Padişahın hâli") },
  { id: "court", x: 40, y: 250, w: 110, h: 250, n: () => _t("Divan kapısı"), s: () => _t("Kubbealtı'na geç") },
  { id: "harem", x: 850, y: 250, w: 110, h: 250, n: () => _t("Harem kapısı"), s: () => _t("Valide, Haseki, şehzadeler") },
  { id: "halk", x: 170, y: 470, w: 130, h: 90, n: () => _t("Arzuhal rahlesi"), s: () => _t("Halkın dilekçeleri") },
  { id: "finance", x: 700, y: 470, w: 130, h: 90, n: () => _t("Hazine sandığı"), s: () => _t("Gelir ve gider") },
  { id: "imar", x: 190, y: 70, w: 160, h: 150, n: () => _t("Pencere"), s: () => _t("Şehirlere bak: İmar Dairesi") },
  { id: "chron", x: 650, y: 70, w: 160, h: 150, n: () => _t("Vakayiname"), s: () => _t("Saltanatın kaydı") },
];
const T = { open: false, g: null, go: null, onClose: null, hover: null, t0: 0, info: false, loop: false };
function ensureDom() {
  if ($("rw-taht")) return;
  const d = document.createElement("div"); d.id = "rw-taht"; d.hidden = true;
  d.innerHTML = `<canvas id="rwt-cv"></canvas>
  <div class="rwi-bar"><div><b>${esc(_t("Has Oda"))}</b><small id="rwt-s"></small></div><button type="button" class="b s" data-rwt="back">${esc(_t("Saraya dön"))}</button></div>
  <div class="rwi-info rwt-info" id="rwt-info" hidden></div>
  <div class="rwt-acts" id="rwt-acts"></div>`;
  $("realm").appendChild(d);
  d.addEventListener("click", e => {
    const b = e.target.closest("[data-rwt]"); if (!b) return;
    const a = b.dataset.rwt;
    if (a === "back") return closeTaht();
    if (a === "x") { T.info = false; $("rwt-info").hidden = true; return; }
    use(a);
  });
  const cv = $("rwt-cv");
  cv.addEventListener("pointermove", e => { const s = spotAt(e.offsetX, e.offsetY); T.hover = s ? s.id : null; cv.style.cursor = s ? "pointer" : "default"; });
  cv.addEventListener("pointerleave", () => { T.hover = null; });
  cv.addEventListener("click", e => { const s = spotAt(e.offsetX, e.offsetY); if (s) use(s.id); });
}
let VW = { s: 1, ox: 0, oy: 0 };
function spotAt(sx, sy) {
  const x = (sx - VW.ox) / VW.s, y = (sy - VW.oy) / VW.s;
  for (let i = SPOTS.length - 1; i >= 0; i--) { const S = SPOTS[i]; if (x >= S.x && x <= S.x + S.w && y >= S.y && y <= S.y + S.h) return S; }
  return null;
}
function use(id) {
  sound("click");
  if (id === "taht") { showInfo(); return; }
  if (T.go) T.go(id);
}
function showInfo() {
  const g = T.g, k = g.c.osm, C = g.court, tr = C.traits || {}, age = sultanAge(g);
  const top = Object.entries(tr).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, v]) => `${esc(TRN[n] ? TRN[n]() : n)} ${Math.round(v)}`).join(" · ");
  const box = $("rwt-info"); box.hidden = false; T.info = true;
  box.innerHTML = `<b>${esc(_t("Sultan"))} ${esc(k.ruler[0])}</b><small>${esc(_t`${age} yaşında`)} · ${esc(reignStr(g))}</small>
  <p>${esc(_t("Öne çıkan yönleri"))}: ${top || "—"}</p><p>${esc(_t("Şan"))} ${Math.round(k.pres || 0)} · ${esc(_t("Nizam"))} ${Math.round(C.nizam || 0)} · ${esc(_t("Huzursuzluk"))} ${Math.round((k.unrest || 0) * 100)}</p>
  <button type="button" class="b s" data-rwt="x">${esc(_t("Kapat"))}</button>`;
}
const TRN = { zeka: () => _t("Zekâ"), gozlem: () => _t("Gözlem"), sabir: () => _t("Sabır"), kuvvet: () => _t("Kuvvet"), dayaniklilik: () => _t("Dayanıklılık"), binicilik: () => _t("Binicilik"), cesaret: () => _t("Cesaret"), sosyal: () => _t("Sosyallik"), ikna: () => _t("İkna"), siyasi: () => _t("Siyaset") };
export function openTaht(g, o = {}) {
  ensureDom(); T.g = g; T.go = o.go || null; T.onClose = o.onClose || null; T.open = true; T.t0 = performance.now(); T.info = false;
  $("rw-taht").hidden = false; $("rwt-info").hidden = true;
  $("rwt-s").textContent = _t`Sultan ${g.c.osm.ruler[0]} · ${reignStr(g)}`;
  $("rwt-acts").innerHTML = SPOTS.map(S => `<button type="button" class="b s" data-rwt="${S.id}">${esc(S.n())}</button>`).join("");
  if (!T.loop) { T.loop = true; requestAnimationFrame(loop); }
  sound("story");
}
export const tahtOpen = () => T.open;
export function closeTaht() { T.open = false; $("rw-taht").hidden = true; const cb = T.onClose; T.onClose = null; if (cb) cb(); }
function fit(c) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect();
  const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return [ctx, r.width, r.height];
}
function loop(now) {
  if (!T.open) { T.loop = false; return; }
  requestAnimationFrame(loop);
  const [ctx, w, h] = fit($("rwt-cv"));
  drawRoom(ctx, w, h, (now - T.t0) / 1000);
}
// sultanın görünüşü: yaş ilerledikçe sakal ağarır
function sultanLook(g) {
  const L = { ...PASHA_LOOK("sultan") }, age = sultanAge(g);
  L.age = age; if (age >= 55) L.beard = "#cfcac0"; else if (age >= 42) L.beard = "#6a5a4a"; else if (age < 20) { L.beardLen = 0.1; }
  return L;
}
function tileBand(c, x, y, w, h, t) {
  c.fillStyle = "#f2ece0"; c.fillRect(x, y, w, h);
  for (let i = 0; i * h < w; i++) {
    const cx = x + i * h + h / 2, cy = y + h / 2;
    c.fillStyle = i % 2 ? "#2a5a9a" : "#2a8a7a"; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + t * 0, r = k % 2 ? h * 0.18 : h * 0.4; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.fill();
    c.fillStyle = "#c0392b"; c.beginPath(); c.arc(cx, cy, h * 0.1, 0, TAU); c.fill();
  }
}
function drawRoom(ctx, w, h, t) {
  const s = Math.min(w / RW, h / RH); VW = { s, ox: (w - RW * s) / 2, oy: (h - RH * s) / 2 };
  { const gw = ctx.createLinearGradient(0, 0, 0, h); gw.addColorStop(0, "#4a2218"); gw.addColorStop(0.8, "#3a160f"); gw.addColorStop(0.81, "#6a1818"); gw.addColorStop(1, "#5a1414"); ctx.fillStyle = gw; ctx.fillRect(0, 0, w, h); }
  ctx.save(); ctx.translate(VW.ox, VW.oy); ctx.scale(s, s);
  const c = ctx, g = T.g;
  // duvar: koyu kırmızı ve çini
  const wall = c.createLinearGradient(0, 0, 0, RH); wall.addColorStop(0, "#5a2a1e"); wall.addColorStop(1, "#3a160f"); c.fillStyle = wall; c.fillRect(0, 0, RW, RH);
  // çini panolar
  for (let i = 0; i < 2; i++) { const x = i ? 640 : 180; c.fillStyle = "#e9e2d2"; c.fillRect(x, 60, 180, 190); for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) { const cx = x + 22 + k * 45, cy = 82 + r * 38; c.fillStyle = (r + k) % 2 ? "#2a5a9a" : "#2a8a7a"; c.beginPath(); c.ellipse(cx, cy, 14, 9, 0, 0, TAU); c.fill(); c.fillStyle = "#c0392b"; c.beginPath(); c.arc(cx, cy, 3.5, 0, TAU); c.fill(); } }
  // pencereler: altın kafes, içeri ışık
  for (const [x, img] of [[200, 0], [670, 1]]) {
    c.fillStyle = "#2a1208"; c.fillRect(x + 20, 86, 100, 120);
    if (!img) { const sky = c.createLinearGradient(0, 86, 0, 206); sky.addColorStop(0, "#9cc3d6"); sky.addColorStop(1, "#e8d2a0"); c.fillStyle = sky; c.fillRect(x + 22, 88, 96, 116); c.fillStyle = "#6e7f8a"; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + 32 + k * 16, 190, 9, Math.PI, 0); c.fill(); c.fillRect(x + 30 + k * 16, 168, 3, 22); } }
    else { c.fillStyle = "#3a2a1a"; c.fillRect(x + 22, 88, 96, 116); for (let k = 0; k < 4; k++) { c.fillStyle = ["#8a2a24", "#2a4a6a", "#5a3a1a", "#3a5a3a"][k]; c.fillRect(x + 30 + k * 21, 100, 14, 90); } }
    c.strokeStyle = "#e3b54a"; c.lineWidth = 2; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(x + 20 + k * 20, 86); c.lineTo(x + 20 + k * 20, 206); c.stroke(); } for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(x + 20, 86 + k * 20); c.lineTo(x + 120, 86 + k * 20); c.stroke(); }
    c.lineWidth = 4; c.strokeRect(x + 20, 86, 100, 120);
  }
  // ışık hüzmesi
  c.fillStyle = `rgba(255,220,150,${0.08 + 0.03 * Math.sin(t * 0.7)})`; c.beginPath(); c.moveTo(220, 206); c.lineTo(320, 206); c.lineTo(520, 620); c.lineTo(330, 620); c.closePath(); c.fill();
  // kapılar
  for (const [x, dir] of [[50, 1], [860, -1]]) {
    c.fillStyle = "#6e3426"; c.beginPath(); c.moveTo(x, 520); c.lineTo(x, 320); c.quadraticCurveTo(x + 45, 250, x + 90, 320); c.lineTo(x + 90, 520); c.closePath(); c.fill();
    c.fillStyle = "#3a1a10"; c.beginPath(); c.moveTo(x + 10, 520); c.lineTo(x + 10, 326); c.quadraticCurveTo(x + 45, 268, x + 80, 326); c.lineTo(x + 80, 520); c.closePath(); c.fill();
    c.strokeStyle = "#c9a24a"; c.lineWidth = 2; c.strokeRect(x + 18, 360, 26, 140); c.strokeRect(x + 46, 360, 26, 140);
    c.fillStyle = "#e3b54a"; c.beginPath(); c.arc(x + 45 + dir * 8, 440, 3.5, 0, TAU); c.fill();
  }
  tileBand(c, 0, 250, RW, 26, t);
  // baldaken: dört sütunlu sayeban
  c.fillStyle = "#8a6a2a"; for (const x of [395, 595]) c.fillRect(x, 150, 10, 360);
  c.fillStyle = "#c9a24a"; c.beginPath(); c.moveTo(370, 160); c.lineTo(630, 160); c.lineTo(600, 120); c.quadraticCurveTo(500, 50, 400, 120); c.closePath(); c.fill();
  c.fillStyle = "#e3c06a"; c.beginPath(); c.arc(500, 74, 10, 0, TAU); c.fill(); c.fillRect(498, 46, 4, 26); c.beginPath(); c.moveTo(492, 50); c.quadraticCurveTo(500, 36, 508, 50); c.fill();
  for (let k = 0; k < 12; k++) { c.fillStyle = k % 2 ? "#8a1f22" : "#e3c06a"; c.beginPath(); c.moveTo(372 + k * 21.5, 160); c.lineTo(383 + k * 21.5, 176); c.lineTo(394 + k * 21.5, 160); c.fill(); }
  // halı
  c.fillStyle = "#7a1c1c"; c.fillRect(0, 520, RW, 120);
  c.fillStyle = "#8a1f22"; c.beginPath(); c.moveTo(420, 520); c.lineTo(580, 520); c.lineTo(700, RH); c.lineTo(300, RH); c.closePath(); c.fill();
  c.strokeStyle = "rgba(232,194,122,.45)"; c.lineWidth = 3; c.beginPath(); c.moveTo(430, 530); c.lineTo(570, 530); c.lineTo(680, RH); c.lineTo(320, RH); c.closePath(); c.stroke();
  for (let k = 0; k < 3; k++) { c.fillStyle = "rgba(232,194,122,.25)"; c.beginPath(); c.ellipse(500, 560 + k * 28, 40 - k * 4, 9, 0, 0, TAU); c.fill(); }
  // taht: altın kaplama, sedef işleme
  c.fillStyle = "#b8923a"; c.fillRect(410, 300, 180, 210);
  c.fillStyle = "#d9b26a"; c.fillRect(420, 310, 160, 190);
  for (let k = 0; k < 14; k++) { c.fillStyle = k % 2 ? "#f4ede0" : "#2a8a7a"; c.beginPath(); c.arc(430 + (k % 7) * 23, 320 + Math.floor(k / 7) * 170, 4, 0, TAU); c.fill(); }
  c.fillStyle = "#8a1f22"; c.fillRect(436, 340, 128, 120);
  for (const x of [432, 568]) { c.fillStyle = "#e3c06a"; c.beginPath(); c.arc(x, 455, 14, 0, TAU); c.fill(); c.fillStyle = "#8a1f22"; c.beginPath(); c.arc(x, 455, 9, 0, TAU); c.fill(); }
  // padişah
  const look = sultanLook(g);
  drawTalker(c, 500, 498, 260, "sen", { t, look, expr: (g.c.osm.unrest || 0) > 0.25 ? "endiseli" : (g.court.nizam || 50) >= 60 ? "gururlu" : "dusunceli" });
  // solaklar
  for (const [x, dir] of [[330, 1], [670, -1]]) person(c, x, 600, 160, { t: t * 0.2, act: "stand", dir, robe: "#7a1f2b", hat: "sarik", seed: x });
  // buhurdan dumanı
  for (const x of [260, 740]) {
    c.fillStyle = "#c9a24a"; c.beginPath(); c.moveTo(x - 12, 580); c.lineTo(x + 12, 580); c.lineTo(x + 7, 560); c.lineTo(x - 7, 560); c.fill(); c.beginPath(); c.arc(x, 556, 9, Math.PI, 0); c.fill();
    for (let k = 0; k < 4; k++) { const u = (t * 0.35 + k * 0.25) % 1; c.fillStyle = `rgba(230,225,215,${0.35 * (1 - u)})`; c.beginPath(); c.arc(x + Math.sin(t + k * 2) * 8 * u, 545 - u * 120, 5 + u * 10, 0, TAU); c.fill(); }
  }
  // arzuhal rahlesi ve hazine sandığı
  c.fillStyle = "#6a3a1a"; c.beginPath(); c.moveTo(190, 520); c.lineTo(280, 520); c.lineTo(260, 490); c.lineTo(210, 490); c.closePath(); c.fill(); c.fillStyle = "#f2e6cc"; for (let k = 0; k < 4; k++) c.fillRect(214 + k * 12, 478 - k * 2, 18, 12);
  c.fillStyle = "#5a2a14"; c.fillRect(715, 500, 100, 46); c.fillStyle = "#c9a24a"; c.fillRect(715, 500, 100, 6); c.fillRect(760, 512, 10, 14); c.fillStyle = `rgba(255,210,90,${0.2 + 0.15 * Math.sin(t * 2)})`; c.beginPath(); c.ellipse(765, 498, 46, 10, 0, 0, TAU); c.fill();
  // avize
  c.strokeStyle = "#c9a24a"; c.lineWidth = 2; c.beginPath(); c.moveTo(500, 0); c.lineTo(500, 30); c.stroke();
  for (let k = 0; k < 7; k++) { const x = 440 + k * 20; c.fillStyle = `rgba(255,200,90,${0.7 + 0.3 * Math.sin(t * 8 + k)})`; c.beginPath(); c.arc(x, 34, 3.2, 0, TAU); c.fill(); }
  // sıcak noktaların etiketleri
  const fs = Math.max(13, 11 / s);
  for (const S of SPOTS) {
    const hov = T.hover === S.id;
    if (hov) { c.fillStyle = "rgba(255,230,160,.14)"; c.strokeStyle = "rgba(255,220,140,.9)"; c.lineWidth = 2 / s; c.fillRect(S.x, S.y, S.w, S.h); c.strokeRect(S.x, S.y, S.w, S.h); }
    c.font = `600 ${fs}px Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle";
    const lb = S.n(), tw = c.measureText(lb).width + 14, lx = S.x + S.w / 2, ly = S.id === "taht" ? S.y - 18 : S.y + S.h - 6;
    c.fillStyle = hov ? "rgba(120,30,20,.92)" : "rgba(26,6,10,.7)"; c.fillRect(lx - tw / 2, ly - fs / 2 - 3, tw, fs + 6);
    c.fillStyle = "#f3e3c0"; c.fillText(lb, lx, ly);
    if (hov) { const sub = S.s(); c.font = `italic ${fs * 0.9}px Georgia, serif`; const sw = c.measureText(sub).width + 12; c.fillStyle = "rgba(26,6,10,.88)"; c.fillRect(lx - sw / 2, ly + fs / 2 + 4, sw, fs + 4); c.fillStyle = "#e8d2a0"; c.fillText(sub, lx, ly + fs + 6); }
  }
  c.restore();
  // kenar karartma
  const v = ctx.createRadialGradient(w / 2, h * 0.55, h * 0.3, w / 2, h * 0.55, Math.max(w, h) * 0.8); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(10,3,2,.5)"); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
}
export const TAHT_TEST = { T, SPOTS, use };
