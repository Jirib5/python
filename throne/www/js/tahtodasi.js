// Has Oda (0.81): padişahın selamlığı. Cülus törenindeki taht odası burada her gün yaşar.
// Duran resmi tahtart.js boyar; burada pencerenin akşamı, kandiller, padişah, silahdar ile çuhadar ve duman kıpırdar. Odadaki her şey bir daireye açılır:
// taht (padişahın hâli), Divan kapısı, Harem kapısı, arzuhal rahlesi, hazine sandığı, pencere (İmar Dairesi), vakayiname.
import { _t } from "./i18n.js";
import { person } from "./life.js";
import { kendiPadisah, padisahFigur, tahtGorunus } from "./sehzadeler.js";
import { seated } from "./oturan.js";
import { drawHand } from "./el.js";
import { k01 } from "./canli.js";
import { aksamKat, aksamYaz } from "./aksam.js";
import { katman, seyrek } from "./katman.js";
import { sabit, kut, oval, cokgen, yatay, isik, huzme, kemerYol, buhar, mum } from "./mimari.js";
import { tahtOdasi, penIci, kapiAksam, demir, askiKandil, boyu, PEN, UST, KAIDE, ASKI, SAMDAN, BUHUR, TAHTYER, SONUK } from "./tahtart.js";
import { PASHA_LOOK, sultanAge, reignStr } from "./court.js";
import { $, esc } from "./util.js";
import { sound } from "./audio.js";

const TAU = Math.PI * 2, RW = 1000, RH = 640;
// sıcak noktalar: tasarım koordinatı ve açılacak daire. Üst üste gelenlerde sonraki önce tutulur (yerBul)
export const SPOTS = [
  { id: "taht", x: 404, y: 290, w: 192, h: 250, n: () => _t("Taht"), s: () => _t("Padişahın hâli") },
  { id: "court", x: 84, y: 286, w: 98, h: 266, n: () => _t("Divan kapısı"), s: () => _t("Kubbealtı'na geç") },
  { id: "harem", x: 818, y: 286, w: 98, h: 266, n: () => _t("Harem kapısı"), s: () => _t("Valide, Haseki, şehzadeler") },
  { id: "imar", x: 208, y: 100, w: 122, h: 376, n: () => _t("Pencere"), s: () => _t("Şehirlere bak: İmar Dairesi") },
  { id: "chron", x: 670, y: 100, w: 118, h: 376, n: () => _t("Tarih defteri"), s: () => _t("Saltanatın kaydı") },
  { id: "halk", x: 204, y: 490, w: 116, h: 86, n: () => _t("Dilekçe rahlesi"), s: () => _t("Halkın dilekçeleri") },
  { id: "finance", x: 680, y: 464, w: 112, h: 110, n: () => _t("Hazine sandığı"), s: () => _t("Gelir ve gider") },
  { id: "dolap", x: 774, y: 428, w: 64, h: 124, n: () => _t("Kütahya dolabı"), s: () => _t("Çözdüğün eski sırlar"), ok: g => !!(g.court && g.court.sirlar) },
  { id: "tunc", x: 160, y: 392, w: 62, h: 162, n: () => _t("Tunç baş"), s: () => _t("Haliç'in dibinden çıktı"), ok: g => !!(g.court && g.court.batik && g.court.batik.bas) },
];
export const yerBul = (x, y, g) => { for (let i = SPOTS.length - 1; i >= 0; i--) { const S = SPOTS[i]; if (S.ok && !S.ok(g)) continue; if (x >= S.x && x <= S.x + S.w && y >= S.y && y <= S.y + S.h) return S; } return null; };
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
const spotAt = (sx, sy) => yerBul((sx - VW.ox) / VW.s, (sy - VW.oy) / VW.s, T.g);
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
  <p>${esc(_t("Öne çıkan yönleri"))}: ${top || "—"}</p><p>${esc(_t("Şan"))} ${Math.round(k.pres || 0)} · ${esc(_t("Düzen"))} ${Math.round(C.nizam || 0)} · ${esc(_t("Huzursuzluk"))} ${Math.round((k.unrest || 0) * 100)}</p>
  <button type="button" class="b s" data-rwt="x">${esc(_t("Kapat"))}</button>`;
}
const TRN = { zeka: () => _t("Zekâ"), gozlem: () => _t("Gözlem"), sabir: () => _t("Sabır"), kuvvet: () => _t("Kuvvet"), dayaniklilik: () => _t("Dayanıklılık"), binicilik: () => _t("Binicilik"), cesaret: () => _t("Cesaret"), sosyal: () => _t("Sohbet becerisi"), ikna: () => _t("İkna"), siyasi: () => _t("Siyaset") };
export function openTaht(g, o = {}) {
  ensureDom(); T.g = g; T.go = o.go || null; T.onClose = o.onClose || null; T.open = true; T.t0 = performance.now(); T.info = false; T.dk = o.dk ?? 720; aksamYaz($("rw-taht"), T.dk);
  $("rw-taht").hidden = false; $("rwt-info").hidden = true;
  $("rwt-s").textContent = g.c.osm.ruler[0] + " · " + reignStr(g);
  $("rwt-acts").innerHTML = SPOTS.filter(S => !S.ok || S.ok(g)).map(S => `<button type="button" class="b s" data-rwt="${S.id}">${esc(S.n())}</button>`).join("");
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
  DK = T.dk; drawRoom(ctx, w, h, (now - T.t0) / 1000); DK = 720;
}
// sultanın görünüşü: yaş ilerledikçe sakal ağarır
function sultanLook(g) {
  const k = kendiPadisah(); if (k) return tahtGorunus(k.yas, k.ad);   // kendi şehzaden tahttaysa onun yüzü
  const L = { ...PASHA_LOOK("sultan") }, age = sultanAge(g);
  L.age = age; if (age >= 55) L.beard = "#cfcac0"; else if (age >= 42) L.beard = "#6a5a4a"; else if (age < 20) { L.beardLen = 0.1; }
  return L;
}
const ODA = {};
// Haliç'ten çıkan tunç baş (batik.js): köşedeki mermer kaidede durur; akşam sekize doğru gözleri açılır
function tuncBas(c, t, gece) {
  const ac = k01((gece - 0.2) / 0.15) * (Math.sin(t * 0.9) > -0.985 ? 1 : 0); c.save(); c.translate(KAIDE.x, KAIDE.y - 91 - 88); c.scale(0.8, 0.8);
  if (ac) isik(c, 0, 66, 64, "110,255,190", 0.42 * ac);
  c.fillStyle = "#8a7a5e"; c.fillRect(-13, 102, 26, 8); c.fillStyle = yatay(c, -12, 12, "#4a9a7c", "#256650", "#123c2e"); c.fillRect(-9, 86, 18, 18);
  c.lineCap = "round"; for (let i = 0; i < 11; i++) { const a = Math.PI * (0.92 + i * 1.16 / 10), e = Math.sin(t * 1.3 + i * 1.7) * 3 * ac; c.strokeStyle = i % 2 ? "#3f9a78" : "#256650"; c.lineWidth = 6; c.beginPath(); c.moveTo(Math.cos(a) * 14, 66 + Math.sin(a) * 17); c.quadraticCurveTo(Math.cos(a) * 27 + e, 66 + Math.sin(a) * 26, Math.cos(a + 0.24) * 29, 66 + Math.sin(a + 0.1) * 32 + e); c.stroke(); }
  c.fillStyle = yatay(c, -19, 19, "#3f8c70", [0.4, "#2f7a62"], [1, "#174c3a"]); c.beginPath(); c.ellipse(0, 70, 19, 24, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(130,220,180,.28)"; c.beginPath(); c.ellipse(-7, 66, 7, 17, 0.15, 0, TAU); c.fill(); c.strokeStyle = "#123c2e"; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-14, 59); c.quadraticCurveTo(-8, 55, -3, 60); c.moveTo(14, 59); c.quadraticCurveTo(8, 55, 3, 60); c.moveTo(0, 63); c.lineTo(-2.6, 75); c.lineTo(3, 76); c.moveTo(-7, 84); c.quadraticCurveTo(0, 81.5, 7, 84); c.stroke();
  for (const q of [-8, 8]) { if (ac) { c.globalAlpha = ac; c.fillStyle = "#dcffe9"; c.beginPath(); c.ellipse(q, 65, 5, 3.6, 0, 0, TAU); c.fill(); c.fillStyle = "#06281c"; c.beginPath(); c.ellipse(q + Math.sin(t * 0.5) * 2, 65, 1.5, 3.4, 0, 0, TAU); c.fill(); c.globalAlpha = 1; } else { c.beginPath(); c.moveTo(q - 5, 65); c.quadraticCurveTo(q, 68.4, q + 5, 65); c.stroke(); } }
  c.restore();
}
// savaşta sekinin iki yanına dikilen at kuyruğu tuğ
function tug(c, x, y, t) {
  oval(c, "rgba(16,4,6,.3)", x + 2, y, 15, 4); cokgen(c, yatay(c, x - 13, x + 13, "#9a8a6e", "#efe4cc", "#8a7a5e"), [[x - 13, y], [x + 13, y], [x + 8, y - 12], [x - 8, y - 12]]); kut(c, yatay(c, x - 3, x + 3, "#7a2430", [0.35, "#c8505a"], [1, "#4a0f18"]), x - 3, y - 292, 6, 282);
  for (const [k, r] of [[0, "#1a100c"], [1, "#2c1a12"], [2, "#1a100c"]]) for (let q = -4; q <= 4; q++) { const e = Math.sin(t * 1.4 + q * 0.8 + x) * 4, L = 92 - Math.abs(q) * 8 - k * 6; c.strokeStyle = r; c.lineWidth = 3.4 - k * 0.7; c.beginPath(); c.moveTo(x + q * 1.6, y - 280); c.bezierCurveTo(x + q * 4.4 + k, y - 262, x + q * 3.8 + e * 0.6, y - 280 + L * 0.7, x + q * 3 + e, y - 280 + L); c.stroke(); }
  oval(c, "#8a6222", x, y - 283, 9, 5); oval(c, "#e6c06a", x, y - 286, 8.4, 4.6); oval(c, yatay(c, x - 9, x + 9, "#8a6222", [0.32, "#ffe9b0"], [1, "#8a6222"]), x, y - 302, 9, 10); oval(c, "#e6c06a", x, y - 315, 3, 4);
}
// Has Oda'nın iki ağası: silahdar padişahın kılıcını, çuhadar altın matarasını taşır
const AGA = {
  sol: { robe: "#8a2634", inner: "#efe2c4", trim: "#e3b54a", sash: "#e8d9a8", hat: "barata", hatColor: "#c8962e", beard: null, biyik: "#2a1a10", skin: "#dcae86", des: "lale", kemer: true, sade: true, armTo: [0.085, -0.5], backTo: [-0.02, -0.47] },
  sag: { robe: "#1f5a5e", inner: "#f0e6cc", trim: "#e3b54a", sash: "#b8432e", hat: "barata", hatColor: "#b8322c", beard: null, biyik: "", skin: "#e6be9a", des: "nar", kemer: true, sade: true, armTo: [0.075, -0.49], backTo: [-0.03, -0.49] },
};
function kilic(c, s) {   // kınında eğri kılıç: kabza elde, kını omza yaslı
  c.lineCap = "round"; const yol = () => { c.beginPath(); c.moveTo(0, -s * 0.02); c.bezierCurveTo(s * 0.02, -s * 0.24, s * 0.07, -s * 0.42, s * 0.155, -s * 0.56); }; yol(); c.strokeStyle = "#1a0e0a"; c.lineWidth = s * 0.036; c.stroke(); yol(); c.strokeStyle = "#7a1f2b"; c.lineWidth = s * 0.026; c.stroke(); yol(); c.strokeStyle = "rgba(255,190,170,.35)"; c.lineWidth = s * 0.007; c.stroke();
  for (const [x, y] of [[0.012, -0.13], [0.04, -0.28], [0.092, -0.43]]) oval(c, "#e6c06a", x * s, y * s, s * 0.021, s * 0.014, -0.2); oval(c, "#e6c06a", s * 0.152, -s * 0.555, s * 0.02, s * 0.024, 0.6); cokgen(c, "#e6c06a", [[-s * 0.05, -s * 0.03], [s * 0.05, -s * 0.026], [s * 0.05, -s * 0.008], [-s * 0.05, -s * 0.012]]); kut(c, "#efe2c4", -s * 0.013, -s * 0.012, s * 0.026, s * 0.085); oval(c, "#e6c06a", s * 0.004, s * 0.078, s * 0.02, s * 0.017);
}
function matara(c, s) {   // altın matara: yuvarlak gövde, ince boyun, askı zinciri
  c.strokeStyle = "#b98a34"; c.lineWidth = s * 0.009; c.beginPath(); c.arc(0, s * 0.016, s * 0.034, Math.PI, 0); c.stroke(); kut(c, yatay(c, -s * 0.02, s * 0.02, "#8a6222", [0.35, "#ffe9b0"], [1, "#8a6222"]), -s * 0.016, s * 0.012, s * 0.032, s * 0.045); oval(c, "#e6c06a", 0, s * 0.01, s * 0.022, s * 0.011);
  oval(c, "#6a4814", 0, s * 0.112, s * 0.064, s * 0.068); oval(c, yatay(c, -s * 0.06, s * 0.06, "#9a6e26", [0.32, "#ffeab4"], [0.6, "#d6a441"], [1, "#7a5418"]), 0, s * 0.11, s * 0.059, s * 0.063); oval(c, "#a51d2c", 0, s * 0.11, s * 0.02, s * 0.022); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; oval(c, i % 2 ? "#2f7a5a" : "#fffaf0", Math.cos(a) * s * 0.039, s * 0.11 + Math.sin(a) * s * 0.042, s * 0.007); }
}
function aga(c, o, x, y, s, dir, t, esya, poz) { person(c, x, y, s, { ...o, t, dir, seed: x, act: "stand" }); c.save(); c.translate(x, y); c.scale(dir, 1); const [a, b] = o.armTo; c.save(); c.translate((a - 0.012) * s, (b + 0.012) * s); esya(c, s); c.restore(); drawHand(c, a * s, b * s, 2.3, s * 0.1, poz, { skin: o.skin, side: 1 }); c.restore(); }
// Oda devletin hâlini gösterir: sandık hazine kadar dolu, kandiller nizam kadar yanar, halk dertliyse dilekçe yığılır, savaşta tuğlar dikilir
function drawRoom(ctx, w, h, t, vv) {
  const s = vv ? vv.s : h > w ? Math.max(Math.min(w / RW, h / RH), Math.min(w / 650, h * 0.62 / RH)) : Math.min(w / RW, h / RH);   // dik telefonda oda yaklaşır: taht, rahle ve sandık görünür, kapılar alttaki düğmelerde
  VW = vv || { s, ox: (w - RW * s) / 2, oy: (h - RH * s) / 2 };
  const c = ctx, g = T.g, K = g.c.osm, C = g.court || {}, mev = [11, 0, 1].includes(g.m) ? 0 : g.m < 5 ? 1 : g.m < 8 ? 2 : 3, mv = ["kis", "", "", "guz"][mev], bas = !!(C.batik && C.batik.bas), ust = -VW.oy / s;
  const AK0 = aksamKat(DK), AK = { a: Math.round(AK0.a * 20) / 20, g: Math.round(AK0.g * 20) / 20 }, dert = Math.min(9, Math.round(Math.max(0, K.unrest - 0.12) * 26)), dolu = Math.round(k01(K.gold / 4000) * 20) / 20, sir = C.sirlar ? C.sirlar.length : -1;
  katman(ODA, ctx, w, h, [s, VW.ox, VW.oy, mv, dert, dolu, sir, bas].join(), k => { k.save(); k.translate(VW.ox, VW.oy); k.scale(s, s); tahtOdasi(k, -VW.ox / s, (w - VW.ox) / s, ust, (h - VW.oy) / s, { mv, dert, dolu, sir, bas }); k.restore(); });
  ctx.save(); ctx.translate(VW.ox, VW.oy); ctx.scale(s, s);
  // akşam: pencerenin ardı kızarır, kararır; renkli camlar söner
  if (AK.a || AK.g) { c.save(); c.translate(80, 280); sabit(c, "tahtkapi" + [AK.a, AK.g], 104, 300, k => { k.translate(-80, -280); kapiAksam(k, AK.a, AK.g); }); c.restore(); c.save(); c.translate(PEN.x, PEN.y); sabit(c, "tahtpen" + [mv, AK.a, AK.g], PEN.w, PEN.h, k => penIci(k, mv, AK.a, AK.g)); c.restore(); if (AK.g) for (const [x, y, e, b] of UST) { c.fillStyle = `rgba(12,14,44,${0.66 * AK.g})`; kemerYol(c, x, x + e, y, y + e * 0.62, y + b); c.fill(); } }
  if (mev === 0 || mev === 3) { c.globalAlpha = 1 - 0.7 * AK.g; for (let k = 0; k < 18; k++) { const u = (t * (mev ? 0.1 : 0.16) + k * 0.137) % 1; oval(c, mev ? (k % 2 ? "#b8602a" : "#d8963c") : "#ffffff", PEN.x + 9 + (k * 37 % 82) + Math.sin(t + k) * 3, PEN.y + 9 + u * (PEN.h - 14), mev ? 2.6 : 1.7, mev ? 1.4 : 1.7, t + k); } c.globalAlpha = 1; demir(c, PEN); }
  if (AK.g < 0.95) huzme(c, [PEN.x + 8, PEN.x + PEN.w - 4, PEN.y + 30], [360, 520, 694], (mev === 0 ? 0.1 : 0.17) * (1 - AK.g), AK.a > 0.4 ? "255,176,104" : "255,234,186");
  // asma kandiller: nizam ne kadar iyiyse o kadar kandil yanar
  const dolan = Math.round(k01((C.nizam ?? 50) / 100) * 7), halka = (p, k, sn) => { const L = askiKandil(p, k), yanan = sn ? 0 : dolan; if (yanan) isik(c, p[0], p[1] + 8 * k, 100 * k, "255,206,122", (0.13 + 0.2 * AK.g) * (0.4 + yanan / 11)); L.forEach(([x, y], i) => { const on = [3, 2, 4, 1, 5, 0, 6].indexOf(i) < yanan; c.fillStyle = on ? "rgba(255,240,200,.86)" : "rgba(196,206,206,.6)"; c.strokeStyle = "#b98a34"; c.lineWidth = k; c.beginPath(); c.moveTo(x - 5 * k, y - 7 * k); c.quadraticCurveTo(x - 6 * k, y + 4 * k, x, y + 6 * k); c.quadraticCurveTo(x + 6 * k, y + 4 * k, x + 5 * k, y - 7 * k); c.closePath(); c.fill(); c.stroke(); if (on) { oval(c, "#ffb43c", x, y - 9 * k + Math.sin(t * 9 + i * 2) * 0.6 * k, 2.6 * k, (5.4 + Math.sin(t * 12 + i) * 0.7) * k); oval(c, "#fff4cc", x, y - 7.6 * k, 1.3 * k, 2.8 * k); } }); }; ASKI.forEach((p, i) => halka(p, 1, SONUK.v && !SONUK.v[2 + i])); if (ust < 30) halka([500, 18], 2.4);
  if (bas) tuncBas(c, t, AK.g);
  if (K.wars.length) for (const x of [348, 652]) tug(c, x, 536, t);
  // taht: iki yanında ağalar, üstünde bağdaş kurmuş padişah
  const look = sultanLook(g);
  if (!TAHT_BOS.v) {
    seyrek(c, "silahdar", 374, 513, [60, 215, 60, 12], "a" + bas, k => aga(k, AGA.sol, 0, 0, boyu(560), 1, t * 0.5, kilic, "fist"), 90); seyrek(c, "cuhadar", 626, 513, [60, 215, 60, 12], "b" + bas, k => aga(k, AGA.sag, 0, 0, boyu(560), -1, t * 0.5 + 2, matara, "fist"), 90);
    const { x, y, k } = TAHTYER; seated(c, x, y - 70 * k, 178 * k, { ...padisahFigur(), ...(look.sr ? null : { beardLen: look.beardLen || 0.5, beard: look.beard || "#6a3a1e" }), dir: 0, t, pose: "lap", cushion: false, kal: true });
  }
  for (const [x, y] of BUHUR) buhar(c, x, y - 4, 78, t + x, "ak", 0.6, 5);
  if (AK.a > 0.1 || AK.g || DK < 400 || mev === 0) SAMDAN.forEach(([x, y], i) => { if (!SONUK.v || SONUK.v[i]) mum(c, x, y - 2, 9, t); });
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
