// Has Oda (0.81): padişahın selamlığı. Cülus törenindeki taht odası burada her gün yaşar.
// İznik çinileri, sorguç, sırma yastıklar; tahtın iki yanında solaklar. Odadaki her şey bir daireye açılır:
// taht (padişahın hâli), Divan kapısı, Harem kapısı, arzuhal rahlesi, hazine sandığı, pencere (İmar Dairesi), vakayiname.
import { _t } from "./i18n.js";
import { person } from "./life.js";
import { kendiPadisah, padisahFigur, tahtGorunus } from "./sehzadeler.js";
import { seated } from "./flat.js";
import { k01 } from "./canli.js";
import { aksamKat } from "./aksam.js";
import { PASHA_LOOK, sultanAge, reignStr } from "./court.js";
import { $, esc } from "./util.js";
import { sound } from "./audio.js";

const TAU = Math.PI * 2, RW = 1000, RH = 640;
// sıcak noktalar: tasarım koordinatı ve açılacak daire
export const SPOTS = [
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
  box.innerHTML = `<b>${esc(k.ruler[0])}</b><small>${esc(_t`${age} yaşında`)} · ${esc(reignStr(g))}</small>
  <p>${esc(_t("Öne çıkan yönleri"))}: ${top || "—"}</p><p>${esc(_t("Şan"))} ${Math.round(k.pres || 0)} · ${esc(_t("Nizam"))} ${Math.round(C.nizam || 0)} · ${esc(_t("Huzursuzluk"))} ${Math.round((k.unrest || 0) * 100)}</p>
  <button type="button" class="b s" data-rwt="x">${esc(_t("Kapat"))}</button>`;
}
const TRN = { zeka: () => _t("Zekâ"), gozlem: () => _t("Gözlem"), sabir: () => _t("Sabır"), kuvvet: () => _t("Kuvvet"), dayaniklilik: () => _t("Dayanıklılık"), binicilik: () => _t("Binicilik"), cesaret: () => _t("Cesaret"), sosyal: () => _t("Sohbet becerisi"), ikna: () => _t("İkna"), siyasi: () => _t("Siyaset") };
export function openTaht(g, o = {}) {
  ensureDom(); T.g = g; T.go = o.go || null; T.onClose = o.onClose || null; T.open = true; T.t0 = performance.now(); T.info = false;
  $("rw-taht").hidden = false; $("rwt-info").hidden = true;
  $("rwt-s").textContent = g.c.osm.ruler[0] + " · " + reignStr(g);
  $("rwt-acts").innerHTML = SPOTS.map(S => `<button type="button" class="b s" data-rwt="${S.id}">${esc(S.n())}</button>`).join("");
  if (!T.loop) { T.loop = true; requestAnimationFrame(loop); }
  sound("story");
}
// v: { s, ox, oy } verilirse oda o yakınlıkla çizilir
export const TAHT_BOS = { v: false };   // çöküş sahnesinde taht boş çizilir
let DK = 720;   // saat: akşam olunca pencere kararır, ışık hüzmesi söner
export function tahtCiz(ctx, w, h, t, g, v, dk = 720) { const G0 = T.g, V0 = VW; T.g = g; DK = dk; drawRoom(ctx, w, h, t, v); DK = 720; T.g = G0; VW = V0; }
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
  const k = kendiPadisah(); if (k) return tahtGorunus(k.yas, k.ad);   // kendi şehzaden tahttaysa onun yüzü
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
// İznik karosu: lale ya da karanfil, etrafında hançer yaprak
function lale(c, x, y, k) {
  c.strokeStyle = "rgba(60,90,140,.22)"; c.lineWidth = 1; c.strokeRect(x - 26, y - 24.5, 52, 49);
  c.strokeStyle = "#2a7a5a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 20); c.lineTo(x, y - 2); c.stroke();
  c.fillStyle = "#2a7a6a"; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x, y + 18); c.quadraticCurveTo(x + d * 20, y + 10, x + d * 17, y - 12); c.quadraticCurveTo(x + d * 8, y + 6, x, y + 18); c.fill(); }
  if (k) { c.fillStyle = "#b8302c"; c.beginPath(); c.moveTo(x, y + 2); c.bezierCurveTo(x - 11, y, x - 9, y - 12, x - 7, y - 19); c.lineTo(x - 2.5, y - 11); c.lineTo(x, y - 21); c.lineTo(x + 2.5, y - 11); c.lineTo(x + 7, y - 19); c.bezierCurveTo(x + 9, y - 12, x + 11, y, x, y + 2); c.fill(); }
  else { c.fillStyle = "#245a9e"; c.beginPath(); c.moveTo(x, y + 2); for (let q = 0; q <= 8; q++) { const a = Math.PI + q * Math.PI / 8, r = q % 2 ? 11 : 17; c.lineTo(x + Math.cos(a) * r, y - 4 + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = "#b8302c"; c.beginPath(); c.arc(x, y - 5, 4, 0, TAU); c.fill(); }
}
// kündekâri kapı: yıldız geçmeli ceviz kanatlar, mermer söve
function kapi(c, x) {
  c.fillStyle = "#e6ddca"; c.beginPath(); c.moveTo(x - 6, 522); c.lineTo(x - 6, 318); c.quadraticCurveTo(x + 45, 236, x + 96, 318); c.lineTo(x + 96, 522); c.closePath(); c.fill(); c.strokeStyle = "#a8946a"; c.lineWidth = 2; c.stroke();
  c.fillStyle = "#1f5a6a"; c.beginPath(); c.moveTo(x + 8, 352); c.lineTo(x + 8, 324); c.quadraticCurveTo(x + 45, 262, x + 82, 324); c.lineTo(x + 82, 352); c.closePath(); c.fill(); c.strokeStyle = "#e3b54a"; c.lineWidth = 1.6; c.stroke();
  c.beginPath(); for (let q = 0; q < 3; q++) { c.moveTo(x + 22 + q * 15, 344); c.quadraticCurveTo(x + 26 + q * 15, 318, x + 34 + q * 15, 342); } c.stroke();
  for (const px of [x + 8, x + 46]) { c.fillStyle = "#5a3218"; c.fillRect(px, 354, 36, 168); c.strokeStyle = "#32190a"; c.lineWidth = 1.5; c.strokeRect(px, 354, 36, 168);
    for (let q = 0; q < 3; q++) { const cx = px + 18, cy = 382 + q * 54; c.fillStyle = "#7a4a24"; c.fillRect(px + 4, cy - 22, 28, 46); c.fillStyle = "#c99a52"; c.beginPath(); for (let v = 0; v < 16; v++) { const a = v * TAU / 16, r = v % 2 ? 6 : 12; c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = "#f0e4cc"; c.beginPath(); c.arc(cx, cy, 3, 0, TAU); c.fill(); } }
  for (const d of [-5, 5]) { c.strokeStyle = "#e3b54a"; c.lineWidth = 2; c.beginPath(); c.arc(x + 45 + d, 440, 4, 0, TAU); c.stroke(); }
}
// Oda devletin hâlini gösterir: sandık hazine kadar dolu, mumlar nizam kadar yanar, halk dertliyse dilekçe yığılır, savaşta tuğlar dikilir
function drawRoom(ctx, w, h, t, vv) {
  const s = vv ? vv.s : Math.min(w / RW, h / RH); VW = vv || { s, ox: (w - RW * s) / 2, oy: (h - RH * s) / 2 };
  { const gw = ctx.createLinearGradient(0, 0, 0, h); gw.addColorStop(0, "#4a2218"); gw.addColorStop(0.8, "#3a160f"); gw.addColorStop(0.81, "#6a1818"); gw.addColorStop(1, "#5a1414"); ctx.fillStyle = gw; ctx.fillRect(0, 0, w, h); }
  ctx.save(); ctx.translate(VW.ox, VW.oy); ctx.scale(s, s);
  const c = ctx, g = T.g;
  // duvar: üstte sırma dallı kırmızı kadife, altta boydan boya İznik çinisi (Arz Odası düzeni)
  const wall = c.createLinearGradient(0, 0, 0, 250); wall.addColorStop(0, "#5a1a1e"); wall.addColorStop(1, "#7a262a"); c.fillStyle = wall; c.fillRect(-VW.ox / s, Math.min(0, -VW.oy / s), w / s, 250 + Math.max(0, VW.oy / s));
  const dip = Math.max(RH, (h - VW.oy) / s), kk = (dip - 520) / 120, K = g.c.osm, mev = [11, 0, 1].includes(g.m) ? 0 : g.m < 5 ? 1 : g.m < 8 ? 2 : 3;
  c.strokeStyle = "rgba(226,184,96,.28)"; c.lineWidth = 1.6; for (let k = Math.floor(-VW.ox / s / 50) * 50, n = 0; k < RW + VW.ox / s; k += 50, n++) for (let r = 0; r < 4; r++) { const x = k + (r % 2 ? 25 : 0), y = 56 + r * 56; c.beginPath(); c.moveTo(x, y + 26); c.bezierCurveTo(x - 22, y + 10, x - 14, y - 16, x, y - 24); c.bezierCurveTo(x + 14, y - 16, x + 22, y + 10, x, y + 26); c.stroke(); c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x, y - 6); c.moveTo(x - 6, y - 4); c.quadraticCurveTo(x - 4, y + 6, x, y + 6); c.quadraticCurveTo(x + 4, y + 6, x + 6, y - 4); c.stroke(); }
  c.fillStyle = "#eef0ea"; c.fillRect(-VW.ox / s, 276, w / s, 246);
  for (let k = Math.floor(-VW.ox / s / 52) * 52; k < RW + VW.ox / s; k += 52) for (let r = 0; r < 5; r++) lale(c, k + 26, 300 + r * 49, (Math.round(k / 52) + r) & 1);
  c.fillStyle = "#1f4a8a"; c.fillRect(-VW.ox / s, 512, w / s, 9); c.fillStyle = "#c9a24a"; c.fillRect(-VW.ox / s, 520, w / s, 3);
  for (const x of [205, 675]) { c.fillStyle = "#1f4a8a"; c.fillRect(x - 6, 66, 132, 158); c.fillStyle = "#eef0ea"; c.fillRect(x, 72, 120, 146); c.strokeStyle = "#c9a24a"; c.lineWidth = 2; c.strokeRect(x - 6, 66, 132, 158); }
  // pencereler: altın kafes, içeri ışık
  const AK = aksamKat(DK);
  for (const [x, img] of [[200, 0], [670, 1]]) {
    c.fillStyle = "#2a1208"; c.fillRect(x + 20, 86, 100, 120);
    if (!img) { const sky = c.createLinearGradient(0, 86, 0, 206); sky.addColorStop(0, ["#8d9db0", "#8fc6dc", "#6fb6e0", "#c08a6a"][mev]); sky.addColorStop(1, ["#dfe5ea", "#f2e2c0", "#f6e2a8", "#f0c48a"][mev]); c.fillStyle = sky; c.fillRect(x + 22, 88, 96, 116); c.fillStyle = "#6e7f8a"; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x + 32 + k * 16, 190, 9, Math.PI, 0); c.fill(); c.fillRect(x + 30 + k * 16, 168, 3, 22); }
      if (mev === 0 || mev === 3) for (let k = 0; k < 16; k++) { const u = (t * (mev ? 0.12 : 0.18) + k * 0.137) % 1; c.fillStyle = mev ? "#a8501e" : "#fff"; c.beginPath(); c.arc(x + 24 + (k * 37 % 92) + Math.sin(t + k) * 3, 90 + u * 112, mev ? 2.4 : 1.8, 0, TAU); c.fill(); }
      if (AK.a) { c.fillStyle = `rgba(255,120,50,${0.5 * AK.a})`; c.fillRect(x + 22, 88, 96, 116); }
      if (AK.g) { c.fillStyle = `rgba(10,16,48,${0.84 * AK.g})`; c.fillRect(x + 22, 88, 96, 116); c.fillStyle = `rgba(255,246,214,${AK.g})`; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(x + 28 + (k * 41 % 84), 94 + (k * 23 % 58), 0.9 + (k % 3) * 0.4, 0, TAU); c.fill(); } c.beginPath(); c.arc(x + 88, 112, 9, 0, TAU); c.fill(); } }
    else { c.fillStyle = "#3a2a1a"; c.fillRect(x + 22, 88, 96, 116); for (let k = 0; k < 4; k++) { c.fillStyle = ["#8a2a24", "#2a4a6a", "#5a3a1a", "#3a5a3a"][k]; c.fillRect(x + 30 + k * 21, 100, 14, 90); } }
    c.strokeStyle = "#e3b54a"; c.lineWidth = 2; for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(x + 20 + k * 20, 86); c.lineTo(x + 20 + k * 20, 206); c.stroke(); } for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(x + 20, 86 + k * 20); c.lineTo(x + 120, 86 + k * 20); c.stroke(); }
    c.lineWidth = 4; c.strokeRect(x + 20, 86, 100, 120);
  }
  // ışık hüzmesi
  c.fillStyle = `rgba(255,220,150,${(0.08 + 0.03 * Math.sin(t * 0.7)) * (1 - AK.g)})`; c.beginPath(); c.moveTo(220, 206); c.lineTo(320, 206); c.lineTo(520, 620); c.lineTo(330, 620); c.closePath(); c.fill();
  // kapılar
  kapi(c, 50); kapi(c, 860);
  tileBand(c, -Math.ceil(VW.ox / s / 26) * 26, 250, w / s + 60, 26, t);
  // baldaken: dört sütunlu sayeban
  c.fillStyle = "#8a6a2a"; for (const x of [395, 595]) c.fillRect(x, 150, 10, 360);
  c.fillStyle = "#c9a24a"; c.beginPath(); c.moveTo(370, 160); c.lineTo(630, 160); c.lineTo(600, 120); c.quadraticCurveTo(500, 50, 400, 120); c.closePath(); c.fill();
  c.fillStyle = "#e3c06a"; c.beginPath(); c.arc(500, 74, 10, 0, TAU); c.fill(); c.fillRect(498, 46, 4, 26); c.beginPath(); c.moveTo(492, 50); c.quadraticCurveTo(500, 36, 508, 50); c.fill();
  for (let k = 0; k < 12; k++) { c.fillStyle = k % 2 ? "#8a1f22" : "#e3c06a"; c.beginPath(); c.moveTo(372 + k * 21.5, 160); c.lineTo(383 + k * 21.5, 176); c.lineTo(394 + k * 21.5, 160); c.fill(); }
  // halı
  c.fillStyle = "#7a1c1c"; c.fillRect(-VW.ox / s, 523, w / s, dip - 523);
  c.fillStyle = "rgba(232,194,122,.22)"; for (let r = 0; r < 3; r++) for (let k = -4; k < 26; k++) { const x = 20 + k * 50 + (r % 2 ? 25 : 0), y = 544 + r * 36; c.beginPath(); c.moveTo(x - 11, y); c.lineTo(x, y - 6); c.lineTo(x + 11, y); c.lineTo(x, y + 6); c.closePath(); c.fill(); }
  c.fillStyle = "#8a1f22"; c.beginPath(); c.moveTo(420, 520); c.lineTo(580, 520); c.lineTo(580 + 120 * kk, dip); c.lineTo(420 - 120 * kk, dip); c.closePath(); c.fill();
  c.strokeStyle = "rgba(232,194,122,.45)"; c.lineWidth = 3; c.beginPath(); c.moveTo(430, 530); c.lineTo(570, 530); c.lineTo(570 + 110 * kk, dip); c.lineTo(430 - 110 * kk, dip); c.closePath(); c.stroke();
  for (let k = 0; k < 3; k++) { c.fillStyle = "rgba(232,194,122,.25)"; c.beginPath(); c.ellipse(500, 560 + k * 28, 40 - k * 4, 9, 0, 0, TAU); c.fill(); }
  // taht: geniş, bağdaş kurulan sedir gibi altın Bayram tahtı; arkalığı sivri kemerli, taşları kakmalı
  const gold = c.createLinearGradient(0, 290, 0, 545); gold.addColorStop(0, "#e6c26a"); gold.addColorStop(0.5, "#c0953a"); gold.addColorStop(1, "#8a6420");
  c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(500, 548, 130, 12, 0, 0, TAU); c.fill();
  c.fillStyle = gold; c.beginPath(); c.moveTo(405, 500); c.lineTo(405, 370); c.quadraticCurveTo(430, 340, 462, 338); c.quadraticCurveTo(480, 296, 500, 286); c.quadraticCurveTo(520, 296, 538, 338); c.quadraticCurveTo(570, 340, 595, 370); c.lineTo(595, 500); c.closePath(); c.fill(); c.strokeStyle = "#6e4e14"; c.lineWidth = 2; c.stroke();
  c.fillStyle = "#7a1a22"; c.beginPath(); c.moveTo(418, 498); c.lineTo(418, 378); c.quadraticCurveTo(440, 354, 470, 352); c.quadraticCurveTo(484, 314, 500, 304); c.quadraticCurveTo(516, 314, 530, 352); c.quadraticCurveTo(560, 354, 582, 378); c.lineTo(582, 498); c.closePath(); c.fill(); c.strokeStyle = "#f0d58a"; c.lineWidth = 1.5; c.stroke();
  c.fillStyle = "rgba(240,205,120,.5)"; for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) { const x = 434 + k * 22 + (r % 2 ? 11 : 0), y = 384 + r * 24; if (x < 574) { c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 4, y); c.lineTo(x, y + 5); c.lineTo(x - 4, y); c.fill(); } }
  c.fillStyle = gold; c.fillRect(392, 498, 216, 46); c.fillStyle = "#f0d58a"; c.fillRect(388, 494, 224, 7); c.fillStyle = "#6e4e14"; c.fillRect(392, 540, 216, 4);
  for (let k = 0; k < 9; k++) { c.fillStyle = "#6e4e14"; c.beginPath(); c.arc(408 + k * 23, 520, 7, 0, TAU); c.fill(); c.fillStyle = ["#c2303a", "#2a8a5a", "#f4ede0"][k % 3]; c.beginPath(); c.arc(408 + k * 23, 520, 5, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.6)"; c.beginPath(); c.arc(406.5 + k * 23, 518.5, 1.6, 0, TAU); c.fill(); }
  for (const x of [398, 602]) { c.fillStyle = gold; c.fillRect(x - 6, 440, 12, 60); c.fillStyle = "#f0d58a"; c.beginPath(); c.arc(x, 436, 9, 0, TAU); c.fill(); c.fillStyle = "#c2303a"; c.beginPath(); c.arc(x, 436, 4, 0, TAU); c.fill(); }
  // padişah: tahtta bağdaş kurmuş, bütün gövdesiyle
  const look = sultanLook(g);
  if (!TAHT_BOS.v) seated(c, 500, 496, 176, { ...padisahFigur(), ...(look.sr ? null : { beardLen: look.beardLen || 0.5, beard: look.beard || "#6a3a1e" }), dir: 0, t, pose: "lap", cushion: "#4a1420", kal: true });
  // savaşta tahtın iki yanına at kuyruğu tuğ dikilir
  if (K.wars.length) for (const x of [284, 716]) { c.fillStyle = "#5a3218"; c.fillRect(x - 3, 262, 6, 290); c.fillStyle = "#e3b54a"; c.beginPath(); c.arc(x, 256, 11, 0, TAU); c.fill(); c.fillRect(x - 9, 272, 18, 7); c.fillStyle = "#8a1c1c"; for (let q = -3; q <= 3; q++) { const e = Math.sin(t * 1.4 + q + x) * 5; c.beginPath(); c.moveTo(x + q * 2.4 - 2, 279); c.quadraticCurveTo(x + q * 6 + e, 320, x + q * 5 + e * 1.6, 372 - Math.abs(q) * 8); c.quadraticCurveTo(x + q * 3, 320, x + q * 2.4 + 2, 279); c.fill(); } }
  // ayak taburesi
  c.fillStyle = gold; c.fillRect(462, 552, 76, 14); c.fillStyle = "#7a1a22"; c.fillRect(466, 548, 68, 7);
  // solaklar: börklü, kargılı
  if (!TAHT_BOS.v) for (const [x, dir] of [[338, 1], [662, -1]]) { person(c, x, 606, 172, { t: t * 0.2, act: "stand", dir, robe: "#7a1f2b", hat: "bork", sash: "#c9a24a", seed: x, armTo: [0.24, -0.6] }); const px = x + dir * 41; c.fillStyle = "#5a3a20"; c.fillRect(px - 2.5, 424, 5, 184); c.fillStyle = "#dfe4ea"; c.beginPath(); c.moveTo(px, 394); c.lineTo(px - 7, 426); c.lineTo(px + 7, 426); c.closePath(); c.fill(); c.fillStyle = "#a8202e"; c.beginPath(); c.ellipse(px, 430, 6, 8, 0, 0, TAU); c.fill(); }
  // buhurdan dumanı
  for (const x of [170, 836]) {
    c.fillStyle = "#c9a24a"; c.beginPath(); c.moveTo(x - 12, 580); c.lineTo(x + 12, 580); c.lineTo(x + 7, 560); c.lineTo(x - 7, 560); c.fill(); c.beginPath(); c.arc(x, 556, 9, Math.PI, 0); c.fill();
    for (let k = 0; k < 4; k++) { const u = (t * 0.35 + k * 0.25) % 1; c.fillStyle = `rgba(230,225,215,${0.35 * (1 - u)})`; c.beginPath(); c.arc(x + Math.sin(t + k * 2) * 8 * u, 545 - u * 120, 5 + u * 10, 0, TAU); c.fill(); }
  }
  // arzuhal rahlesi ve hazine sandığı
  c.strokeStyle = "#5a3014"; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(200, 556); c.lineTo(270, 500); c.moveTo(270, 556); c.lineTo(200, 500); c.stroke(); c.lineCap = "butt"; c.fillStyle = "#8a5426"; c.beginPath(); c.moveTo(186, 502); c.lineTo(284, 502); c.lineTo(276, 490); c.lineTo(194, 490); c.closePath(); c.fill(); c.strokeStyle = "#e3c06a"; c.lineWidth = 1.2; c.stroke();
  for (const [px, py, a] of [[206, 488, -0.05], [228, 484, 0.06], [246, 489, -0.1]]) { c.save(); c.translate(px, py); c.rotate(a); c.fillStyle = "#f4ead0"; c.fillRect(0, -7, 26, 9); c.fillStyle = "#d8c79a"; c.beginPath(); c.arc(0, -2.5, 4.5, 0, TAU); c.arc(26, -2.5, 4.5, 0, TAU); c.fill(); c.fillStyle = "#b8302c"; c.fillRect(11, -7, 4, 9); c.beginPath(); c.arc(13, 4, 3, 0, TAU); c.fill(); c.restore(); }
  const dert = Math.min(9, Math.round(Math.max(0, K.unrest - 0.12) * 26)); for (let k = 0; k < dert; k++) { c.save(); c.translate(196 + (k % 4) * 19 + (k > 3 ? 8 : 0), 474 - Math.floor(k / 4) * 10); c.rotate((k % 3 - 1) * 0.14); c.fillStyle = "#efe2c2"; c.fillRect(0, -6, 24, 8); c.fillStyle = "#b8302c"; c.fillRect(10, -6, 4, 8); c.restore(); }
  const dolu = k01(K.gold / 4000);
  c.fillStyle = "#4a220e"; c.fillRect(712, 506, 106, 48); c.fillStyle = "#6a3418"; for (let k = 0; k < 3; k++) c.fillRect(716, 510 + k * 15, 98, 11); c.fillStyle = "#3a180a"; c.beginPath(); c.moveTo(714, 506); c.lineTo(716, 470); c.quadraticCurveTo(765, 440, 814, 470); c.lineTo(816, 506); c.closePath(); c.fill(); c.strokeStyle = "#c9a24a"; c.lineWidth = 3; c.stroke(); c.fillStyle = "#7a1a22"; c.beginPath(); c.moveTo(722, 506); c.lineTo(723, 476); c.quadraticCurveTo(765, 451, 807, 476); c.lineTo(808, 506); c.closePath(); c.fill();
  for (let k = 0, n = Math.round(3 + 45 * dolu); k < n; k++) { const x = 720 + (k * 37 % 90), y = 505 - (k * 13 % 14) * (0.5 + dolu * 1.9) * (1 - Math.abs(x - 765) / 60); c.fillStyle = k % 3 ? "#e8bc4a" : "#ffe08a"; c.beginPath(); c.ellipse(x, y, 5, 3, 0, 0, TAU); c.fill(); c.strokeStyle = "#a87a1e"; c.lineWidth = 0.7; c.stroke(); }
  c.fillStyle = "#c9a24a"; for (const x of [712, 762, 812]) c.fillRect(x, 506, 6, 48); c.fillRect(712, 506, 106, 4); c.fillStyle = "#e3c06a"; c.fillRect(757, 516, 16, 18); c.fillStyle = "#3a180a"; c.beginPath(); c.arc(765, 523, 2.4, 0, TAU); c.fill();
  // avize
  c.strokeStyle = "#c9a24a"; c.lineWidth = 2; c.beginPath(); c.moveTo(500, Math.min(0, -VW.oy / s)); c.lineTo(500, 30); c.stroke();
  for (let k = 0; k < 7; k++) { const x = 440 + k * 20; const yan = Math.abs(k - 3) * 14 <= (g.court ? g.court.nizam : 50); c.fillStyle = "#efe4cc"; c.fillRect(x - 2, 36, 4, 9); if (!yan) continue; c.fillStyle = `rgba(255,200,90,${0.7 + 0.3 * Math.sin(t * 8 + k)})`; c.beginPath(); c.arc(x, 34, 3.6, 0, TAU); c.fill(); }
  // sıcak noktaların etiketleri
  const fs = Math.max(13, 11 / s);
  for (const S of SPOTS) {
    const hov = T.hover === S.id;
    if (hov) { c.fillStyle = "rgba(255,230,160,.14)"; c.strokeStyle = "rgba(255,220,140,.9)"; c.lineWidth = 2 / s; c.fillRect(S.x, S.y, S.w, S.h); c.strokeRect(S.x, S.y, S.w, S.h); }
    if (!hov) continue;   // yazılar yalnız üstüne gelince; hepsi altta düğme olarak zaten var
    c.font = `600 ${fs}px Spectral, Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle";
    const lb = S.n(), tw = c.measureText(lb).width + 14, lx = S.x + S.w / 2, ly = S.id === "taht" ? S.y - 60 : S.y + S.h - 6;
    c.fillStyle = hov ? "rgba(120,30,20,.92)" : "rgba(26,6,10,.7)"; c.fillRect(lx - tw / 2, ly - fs / 2 - 3, tw, fs + 6);
    c.fillStyle = "#f3e3c0"; c.fillText(lb, lx, ly);
    if (hov) { const sub = S.s(); c.font = `italic ${fs * 0.9}px Spectral, Georgia, serif`; const sw = c.measureText(sub).width + 12; c.fillStyle = "rgba(26,6,10,.88)"; c.fillRect(lx - sw / 2, ly + fs / 2 + 4, sw, fs + 4); c.fillStyle = "#e8d2a0"; c.fillText(sub, lx, ly + fs + 6); }
  }
  c.restore();
  // kenar karartma
  const v = ctx.createRadialGradient(w / 2, h * 0.55, h * 0.3, w / 2, h * 0.55, Math.max(w, h) * 0.8); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(10,3,2,.5)"); ctx.fillStyle = v; ctx.fillRect(0, 0, w, h);
}
export const TAHT_TEST = { T, SPOTS, use };
