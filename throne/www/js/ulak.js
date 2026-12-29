// İlk gece gelen gizli ulak: nal sesiyle uyanırsın, avluya meşaleli atlılar girer.
// Pencereden izle, babanın kapısına sokul (nöbetçi başını çevirince ilerle) ya da yatağa dön.
// Sabah 06:00: "Baban yok" sahnesi; ikinci bölüm bundan sonra açılır.
import { siradan } from "./atcins.js";
import { _t } from "./i18n.js";
import { S, R, hooks, isteMi, journal } from "./state.js";
import { minuteListeners, wakeEarly, growTrait, sleep, sleepOptions, sleepBlock, setLoc } from "./sim.js";
import { calloutOpen } from "./callout.js";
import { esc } from "./util.js";
import { sound } from "./audio.js";
import { person, flicker, ME } from "./life.js";
import { SADE } from "./sehzadeler.js";
import { gallopHorse } from "./anim.js";
import { cypress, tileBand, rug } from "./zengin.js";
import { kutahya } from "./kutahya.js";
import { seated, flatHorse } from "./flat.js";

const TAU = Math.PI * 2, W = 1200, H = 800;
const B = (c, f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const O = (c, f, x, y, a, b) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const isik = (c, x, y, r, a, k = "255,176,84") => { const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };
const kemerYol = (c, x, y, w, h) => { c.moveTo(x, y); c.lineTo(x, y - h * 0.6); c.quadraticCurveTo(x + w * 0.06, y - h * 0.88, x + w / 2, y - h); c.quadraticCurveTo(x + w * 0.94, y - h * 0.88, x + w, y - h * 0.6); c.lineTo(x + w, y); c.closePath(); };
const kemer = (c, ...a) => { c.beginPath(); kemerYol(c, ...a); };
function mesale(c, x, y, s, t) {
  c.strokeStyle = "#4a2c14"; c.lineWidth = s * 0.09; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.06, y - s); c.stroke();
  for (let i = 0; i < 4; i++) { const f = 1 - i * 0.2; O(c, ["#d8501c", "#ff8a2a", "#ffc04a", "#fff0b0"][i], x + s * 0.06 + Math.sin(t * 9 + i) * s * 0.03, y - s * (1.12 + i * 0.03) - Math.sin(t * 12 + i) * s * 0.03, s * 0.14 * f, s * 0.26 * f); }
  isik(c, x, y - s * 1.1, s * 3.2, 0.3 * flicker(t, x));
}
// gece çökmesi: çizimin üstüne lacivert perde, sonra ışıklar yeniden yakılır
const gece = (c, a, k = "12,18,48") => { c.fillStyle = `rgba(${k},${a})`; c.fillRect(-900, -1500, W + 1800, H + 3600); };

// saray avlusu: duvarın ardında kasaba sıra sıra, Ulu Cami ve dağlar (kutahya.js); gx: büyük kapının ortası
function avluArka(c, t, safak, gx = 600) {
  const g = c.createLinearGradient(0, 0, 0, 470);
  if (safak) { g.addColorStop(0, "#5a7a9c"); g.addColorStop(0.6, "#d8a890"); g.addColorStop(1, "#f6d8a4"); } else { g.addColorStop(0, "#0a1230"); g.addColorStop(1, "#2a3a66"); }
  B(c, g, -900, -600, W + 1800, 1100);
  if (!safak) { for (let i = 0; i < 90; i++) O(c, `rgba(255,250,225,${0.35 + 0.5 * Math.abs(Math.sin(t * 0.7 + i))})`, (i * 173.3) % W, (i * 71.7) % 300, 1 + (i % 3) * 0.5, 1 + (i % 3) * 0.5); O(c, "#f4ecd0", 1010, 96, 34, 34); O(c, "#0f1838", 1024, 88, 31, 31); isik(c, 1000, 98, 130, 0.18, "240,235,200"); }
  kutahya(c, { x0: -480, x1: 1680, y: 444, tepe: 236, ev: 74, sira: 3, cami: gx > 650 ? 330 : 900, isik: !safak });
  // avlu duvarı ve büyük kapı
  B(c, "#c9b68e", -900, 440, W + 1800, 130); for (let y = 0; y < 5; y++) for (let i = -8; i < 26; i++) { c.strokeStyle = "rgba(110,90,54,.4)"; c.lineWidth = 1.2; c.strokeRect(i * 62 + (y % 2) * 31, 440 + y * 26, 62, 26); }
  for (let i = -8; i < 26; i++) B(c, "#d8c8a0", i * 62, 424, 36, 18);
  c.save(); c.translate(gx - 600, 0);
  B(c, "#d8c8a0", 470, 330, 260, 240); B(c, "#8f98a2", 456, 318, 288, 14); B(c, "#2f6b55", 520, 344, 160, 26); B(c, "#d8ab3c", 536, 356, 128, 3);
  c.fillStyle = safak ? "#e9cfa0" : "#141c3a"; kemer(c, 520, 570, 160, 186); c.fill(); c.strokeStyle = "#a8453a"; c.lineWidth = 11; c.setLineDash([16, 16]); c.stroke(); c.setLineDash([]);
  if (safak) { c.save(); kemer(c, 520, 570, 160, 186); c.clip(); B(c, "#94a45c", 500, 500, 200, 80); B(c, "#d8c49a", 560, 500, 80, 80); cypress(c, 545, 506, 40, t); cypress(c, 660, 506, 46, t); c.restore(); }
  B(c, "#5a3a20", 500, 398, 22, 172); B(c, "#5a3a20", 678, 398, 22, 172);
  c.restore();
  // avlu taşları ve ortada fıskiyeli havuz
  const y0 = c.createLinearGradient(0, 570, 0, 800); y0.addColorStop(0, "#c8b890"); y0.addColorStop(1, "#b0a074"); B(c, y0, -900, 570, W + 1800, 2400);
  c.strokeStyle = "rgba(90,74,44,.3)"; c.lineWidth = 1.5; for (let k = 0; k < 8; k++) { const y = 576 + k * k * 4.4; c.beginPath(); c.moveTo(-900, y); c.lineTo(W + 900, y); c.stroke(); } for (let k = -20; k < 21; k++) { c.beginPath(); c.moveTo(600 + k * 60, 570); c.lineTo(600 + k * 124, 800); c.stroke(); }
  for (const x of [-60, 60, 1130, 1260]) cypress(c, x, 592, 170, t);
}
const ATLI = [[8, "#7a1424"], [2, "#2f4f7a"], [3, "#4a5a34"]];
// Atlıların yolu: kapıdan çıkıp avluya kıvrılan tek bir iz. Sıra numarası n: 0 en öndeki, 3 kapının ağzı.
// Hepsi aynı izde, birbirinden bir at boyu ayrı yürür; böylece tek sıra hâlinde girer ve sırayla durur.
const KAPI = 745, IZ = [[250, 672, 140], [452, 638, 114], [618, 610, 94], [742, 580, 74], [842, 568, 64], [930, 562, 60]];
const izde = n => { const i = Math.max(0, Math.min(IZ.length - 2, Math.floor(n))), k = n - i, a = IZ[i], b = IZ[i + 1]; return a.map((v, j) => v + (b[j] - v) * k); };
function avluGece(c, t) {
  avluArka(c, t, false, KAPI); gece(c, 0.36);
  isik(c, KAPI, 480, 190, 0.3); for (const x of [KAPI - 120, KAPI + 120]) mesale(c, x, 520, 40, t);
  const u = Math.min(1, t / 6), geri = 4.6 * (1 - u) * (1 - u), durdu = u >= 1;
  for (let i = 2; i >= 0; i--) {
    const n = i + geri; if (n > 4.8) continue;
    const [x, y, s] = izde(n), kos = geri > 0.12; c.save();
    if (n > 2.6) { c.beginPath(); c.rect(-900, -600, 900 + KAPI - 80, 2600); kemerYol(c, KAPI - 80, 640, 160, 256); c.clip(); }   // kapının içindeyken kemerin ardında kalır
    if (kos) for (let k = 0; k < 6; k++) O(c, `rgba(220,200,160,${0.2 * (1 - k / 6)})`, x + s * (0.2 + k * 0.12), y + s * 0.18, s * (0.08 + k * 0.03), s * (0.05 + k * 0.014));
    if (kos) gallopHorse(c, x, y - s * 0.02, s, t * 1.1 + i * 0.4, { dir: -1, ...siradan(ATLI[i][0]), tack: { eyer: { col: "#7a1f2b", trim: "#c9a24a" } }, rider: { robe: ATLI[i][1], beard: ["#2a1a10", "#5a3a20", "#3a2a1a"][i], rank: "aga", mesale: true } });
    else {
      const H = s * 1.02, yy = y + s * 0.2; flatHorse(c, x, yy, s * 0.94, t + i, { dir: -1, saddle: true, ...siradan(ATLI[i][0]) });
      if (i) { const px = x - s * 0.74, py = yy + s * 0.05; mesale(c, px + H * 0.24, py - H * 0.6, H * 0.42, t + i); person(c, px, py, H, { act: "stand", t: t + i, dir: 1, robe: ATLI[i][1], hat: "sarik", beard: ["#2a1a10", "#5a3a20", "#3a2a1a"][i], seed: i, armTo: [0.24, -0.66] }); }   // atının başında, meşale elinde
    }
    c.restore();
  }
  person(c, 10, 752, 186, { act: "stand", t, dir: 1, robe: "#24406e", hat: "bork", sash: "#c9a24a", teber: true, seed: 3 }); isik(c, 90, 660, 200, 0.16);
  if (durdu) { const a = Math.min(1, (t - 6) / 2.2), x = 226 - a * 104, ver = a >= 1; person(c, x, 752, 182, { act: ver ? "stand" : "walk", t, dir: -1, robe: "#7a1424", hat: "sarik", beard: "#2a1a10", ...(ver ? { armTo: [0.27, -0.62] } : {}) });
    if (ver) { c.save(); c.translate(x - 53, 752 - 182 * 0.645); c.rotate(-0.12); B(c, "#f4e8cc", -14, -10, 28, 20); c.strokeStyle = "#8a7244"; c.lineWidth = 1.2; c.strokeRect(-14, -10, 28, 20); O(c, "#b0222e", 0, 1, 3.6, 3.6); c.restore(); } }   // mühürlü kâğıdı muhafıza uzatır
}
function odaKaranlik(c, t) {
  B(c, "#241a2c", -900, -600, W + 1800, 2000); for (let i = -6; i < 18; i++) tileBand(c, 470, 74, i * 100, i * 100 + 98);
  // kafesli pencere: dışarıda meşale parıltısı oynar
  const f = flicker(t); B(c, "#6a4a2e", 420, 120, 360, 330); const g = c.createLinearGradient(0, 130, 0, 440); g.addColorStop(0, "#1a2450"); g.addColorStop(1, `rgb(${170 + f * 50 | 0},${88 + f * 40 | 0},44)`); B(c, g, 436, 136, 328, 298);
  c.strokeStyle = "#3a2614"; c.lineWidth = 7; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(436 + i * 41, 136); c.lineTo(436 + i * 41, 434); c.moveTo(436, 136 + i * 37.2); c.lineTo(764, 136 + i * 37.2); c.stroke(); }
  B(c, "#8a2430", 380, 96, 44, 370); B(c, "#8a2430", 776, 96, 44, 370); B(c, "#d8ab3c", 366, 88, 468, 12);
  B(c, "#3a2430", -900, 544, W + 1800, 2400); rug(c, 200, 600, 800, 170); gece(c, 0.42);
  // tavanda ve yerde oynayan ışık parmakları
  for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(255,150,60,${0.05 + 0.05 * flicker(t, i)})`; c.beginPath(); c.moveTo(450 + i * 80, 450); c.lineTo(500 + i * 80, 450); c.lineTo(420 + i * 130 + Math.sin(t * 2 + i) * 20, 800); c.lineTo(300 + i * 130 + Math.sin(t * 2 + i) * 20, 800); c.fill(); }
  isik(c, 600, 380, 320, 0.22 * f);
  person(c, 600, 770, 300, { ...ME, ...SADE, act: "stand", t, dir: 1, robe: "#e9e0cc", hat: "takke", hatColor: "#f4ecd8" }); gece(c, 0.12);
}
// babanın kapısının önü. st: { adim 0..3, bak: nöbetçi sana mı bakıyor, bitti }
function koridor(c, t, st) {
  B(c, "#cdb88c", -900, -600, W + 1800, 2000); for (let i = -9; i < 21; i++) tileBand(c, 420, 140, i * 100, i * 100 + 98);
  B(c, "#4a2e1a", -900, -1500, W + 1800, 1500);
  // tavan (dik ekranda bol, yatayda bir şerit görünür): kalem işi göbekli ahşap kasetler, yukarı doğru karanlığa karışır
  { for (let r = 0; r < (st.dik ? 9 : 2); r++) for (let i = st.dik ? 0 : -3; i < (st.dik ? 10 : 18); i++) { const x = i * 120, y = -126 - r * 120; B(c, "#6e4526", x + 7, y + 7, 106, 106); B(c, "#3a2212", x + 14, y + 14, 92, 92); c.strokeStyle = "#a8783c"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 60, y + 22); c.lineTo(x + 98, y + 60); c.lineTo(x + 60, y + 98); c.lineTo(x + 22, y + 60); c.closePath(); c.stroke(); O(c, (i + r) % 2 ? "#7a2430" : "#2f5a4a", x + 60, y + 60, 15, 15); O(c, "#c9a24a", x + 60, y + 60, 6, 6); }
    const g = c.createLinearGradient(0, -80, 0, -760); g.addColorStop(0, "rgba(14,8,16,0)"); g.addColorStop(1, "rgba(14,8,16,.9)"); B(c, g, -900, -1500, W + 1800, 1500); }
  B(c, "#8a5a34", -900, 0, W + 1800, 46); for (let i = -9; i < 21; i++) B(c, "#6a4224", i * 100, 0, 12, 46);
  B(c, "#7a2430", -900, 640, W + 1800, 2400); for (let i = -9; i < 21; i++) { c.fillStyle = "#c9a24a"; c.beginPath(); c.moveTo(i * 100 + 50, 672); c.lineTo(i * 100 + 74, 696); c.lineTo(i * 100 + 50, 720); c.lineTo(i * 100 + 26, 696); c.fill(); }
  // kapı: kündekâri kanatlar, aralık; içeriden ışık sızar
  B(c, "#d8c8a0", 846, 150, 248, 492); c.fillStyle = "#ffcf7a"; kemer(c, 876, 640, 188, 440); c.fill();
  c.save(); kemer(c, 876, 640, 188, 440); c.clip();
  if (st.adim >= 3) { B(c, "#8a4a34", 876, 200, 188, 440); tileBand(c, 420, 100, 876, 1064); rug(c, 850, 580, 240, 60); seated(c, 968, 610, 176, { t, robe: "#7a1424", trim: "#e3b84c", hat: "kavuk", rank: "sultan", beard: "#8a5a2a", beardLen: 1 }); B(c, "#f4ead2", 918, 500, 46, 58); O(c, "#c0212e", 941, 548, 8, 8); }
  const ac = st.adim >= 3 ? 70 : 12; for (const [x, w] of [[876, 94 - ac / 2], [970 + ac / 2, 94 - ac / 2]]) { B(c, "#6a3e20", x, 190, w, 460); c.strokeStyle = "#a8783c"; c.lineWidth = 3; for (let k = 0; k < 6; k++) { c.strokeRect(x + 8, 206 + k * 72, w - 16, 60); c.beginPath(); c.moveTo(x + w / 2, 210 + k * 72); c.lineTo(x + w - 14, 236 + k * 72); c.lineTo(x + w / 2, 262 + k * 72); c.lineTo(x + 14, 236 + k * 72); c.closePath(); c.stroke(); } }
  c.restore(); gece(c, 0.44, "18,14,40"); isik(c, 970, 460, 330, 0.34 * flicker(t)); mesale(c, 800, 330, 60, t); mesale(c, 1140, 330, 60, t + 2);
  // sütunlar: arkalarına saklanırsın
  const yer = [120, 330, 540, 742];
  for (const x of [120, 330, 540]) { B(c, "#8a7c62", x + 34, 40, 62, 620); B(c, "#b0a284", x + 40, 40, 16, 620); B(c, "#6a5c44", x + 22, 640, 86, 26); B(c, "#6a5c44", x + 22, 40, 86, 22); }
  const nx = st.adim >= 3 ? 1130 : 830; person(c, nx, 716, 262, { act: st.adim >= 3 ? "walk" : "stand", amp: st.adim >= 3 ? 0.3 : 1, t, dir: st.bak ? -1 : 1, robe: "#24406e", hat: "bork", sash: "#c9a24a", teber: true, beard: "#2a1a10", seed: 7, arka: st.adim < 3 && !st.bak });
  if (st.don && (st.gordu || !st.bak)) { c.fillStyle = "#ffd060"; c.font = "700 60px Cormorant Garamond, Georgia"; c.textAlign = "center"; c.fillText(st.gordu ? "!" : "…", nx, 400); }   // "…" sana dönmek üzere, "!" seni gördü
  const x = st.px = (st.px ?? yer[0]) + (yer[st.adim] - (st.px ?? yer[0])) * 0.08, yur = Math.abs(yer[st.adim] - x) > 6;
  person(c, x, 752, 250, { ...ME, ...SADE, act: yur ? "walk" : "stand", t, dir: 1, ...(st.giyik ? {} : { robe: "#e9e0cc", hat: "takke", hatColor: "#f4ecd8" }) });
}
function sabah(c, t) {
  avluArka(c, t, true);
  for (let i = 0; i < 26; i++) { const k = i / 26, x = 600 + Math.sin(i * 2.1) * (20 + k * 70), y = 580 + k * k * 200; c.strokeStyle = "rgba(90,66,34,.55)"; c.lineWidth = 1.5 + k * 3; c.beginPath(); c.arc(x, y, 3 + k * 9, 0.3, Math.PI - 0.3, true); c.stroke(); }   // nal izleri kapıya gider
  person(c, 440, 640, 130, { act: "stand", t, dir: 1, robe: "#24406e", hat: "bork", sash: "#c9a24a", teber: true, beard: "#2a1a10", seed: 3 }); person(c, 770, 640, 130, { act: "stand", t, dir: -1, robe: "#24406e", hat: "bork", sash: "#c9a24a", teber: true, beard: "#5a3a20", seed: 9 });
  person(c, 600, 778, 250, { ...ME, act: "stand", t, dir: 1 });
  c.fillStyle = "rgba(255,214,150,.1)"; c.fillRect(-900, -600, W + 1800, H + 2600);
}

// ---- tam ekran perde
function perde(ciz) {
  const ov = document.createElement("div"); ov.className = "ulak"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", _t("Gece gelen ulak"));
  ov.innerHTML = `<canvas aria-hidden="true"></canvas><div class="ulk"><small></small><h2></h2><p></p><div class="ulb"></div></div>`; document.body.appendChild(ov);
  const cv = ov.querySelector("canvas"); let alive = true, t0 = performance.now(), draw = ciz, last = 0; R.hold = true;
  const loop = now => { if (!alive) return; requestAnimationFrame(loop); if (now - last < 30) return; last = now; const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d)) { cv.width = w * d; } if (cv.height !== Math.round(h * d)) cv.height = h * d; const c = cv.getContext("2d"), pn = ov.querySelector(".ulk").offsetHeight, dik = w < h, yan = !dik && h < 480, sc = yan ? P.yen ? Math.min(h / 720, w * 0.56 / P.yen) : Math.max(w * 0.6 / 1000, h / 720) : dik ? w / (P.en || 760) : Math.max(w / W, (h - pn * 0.7) / 700); c.setTransform(d, 0, 0, d, 0, 0); c.translate((yan ? w * 0.28 : w / 2) - (yan ? P.fy || 600 : P.fx || 600) * sc, yan ? h - 6 - H * sc : dik ? Math.min(h - pn - 40 - H * sc, h * 0.3) : h - pn - 14 - H * sc); c.scale(sc, sc); draw(c, (now - t0) / 1000); };
  const P = { ov, fx: 600,
    // fx: bakılan yer; en: dik ekranda, yen: yatay telefonda yazının soluna sığması gereken genişlik
    sahne(f, fx, en, yen) { draw = f; P.en = en; P.yen = yen; P.fy = fx; t0 = performance.now(); P.fx = innerWidth < innerHeight ? fx || 600 : 600; },
    yaz(k, h, p, btn) { ov.querySelector("small").textContent = k; ov.querySelector("h2").textContent = h; ov.querySelector("p").textContent = p; const b = ov.querySelector(".ulb"); b.innerHTML = ""; btn.forEach(([tx, fn], i) => { const e = document.createElement("button"); e.type = "button"; e.className = "b" + (i ? "" : " main"); e.textContent = tx; e.onclick = () => { sound("click"); fn(); }; b.appendChild(e); }); const f = b.querySelector("button"); if (f) f.focus({ preventScroll: true }); },
    kapat() { ov.classList.add("out"); setTimeout(() => { alive = false; ov.remove(); R.hold = false; hooks.render(); }, 450); } };
  requestAnimationFrame(loop); return P;
}
const nallar = n => { for (let i = 0; i < n; i++) setTimeout(() => sound("nal"), i * 330); };

export function ulakGecesi(uyuyordu) {
  const c = S.w.counters; c.ulak = 2; R.ulakAcik = true;
  const disari = !uyuyordu && S.p.loc !== "oda", dik = innerWidth < innerHeight;   // dışarıdaysan yorgan da pencere de yok: avluda karşılaşırsın
  const P = perde(odaKaranlik), kic = _t("Saat 22:45");
  nallar(9);
  const bitir = yatak => { P.kapat(); R.ulakAcik = false; if (yatak) setTimeout(() => { if (sleepBlock()) return; const o = sleepOptions()[0]; if (o) sleep(o.minutes); }, 520); };
  const yat = disari ? _t("Odana dön, yat") : _t("Yatağına dön");
  const son = () => [[yat, () => bitir(true)], ...(uyuyordu ? [] : [[_t("Ayakta kal"), () => bitir(false)]])];
  const avluya = () => P.sahne(avluGece, dik ? 385 : 410, 900, 790);
  const izle = () => {
    if (!disari) { avluya(); nallar(14); } c.ulak_izledi = 1; const g = growTrait("gozlem", 0.6);
    P.yaz(kic, _t("Avluya üç atlı girdi"), _t("Üstleri toz içinde; atların ağzı köpürmüş. En öndeki, göğsünden katlanmış bir kâğıt çıkarıp muhafıza gösterdi. Muhafız tek söz etmeden yol verdi."), [[_t("Babanın kapısına sokul"), kapi], [yat, () => { journal(_t("Gece avluya üç tozlu atlı girdi. Birinin elinde mühürlü bir kâğıt vardı; muhafız sormadan yol verdi."), "gozlem", ["ulak"]); bitir(true); }]]); return g;
  };
  const kapi = () => {
    const st = { adim: 0, bak: false, don: false, dik, giyik: disari }; let hak = S.p.traits.cesaret >= 12 ? 2 : 1, dur = false, tm = 0;
    P.sahne((x, t) => koridor(x, t, st), innerWidth < innerHeight ? 610 : 575, 1200, 1010);
    const goz = Math.min(1, S.p.traits.gozlem / 40);
    const dongu = () => { if (dur) return; st.bak = !st.bak; st.don = false; const ms = st.bak ? 1300 : 1500 + goz * 1100 + Math.random() * 700; tm = setTimeout(() => { if (dur) return; st.don = true; tm = setTimeout(dongu, 420); }, ms); };
    st.bak = true; dongu();
    const yakala = () => { dur = true; clearTimeout(tm); st.bak = true; st.don = st.gordu = true; growTrait("cesaret", 0.3); if (disari) setLoc("oda"); P.yaz(kic, _t("Muhafız seni gördü"), _t("\"Şehzadem, bu saatte ayakta kalmayın.\" Sesi yumuşaktı ama yolunu kesti. Seni odana kadar götürdü; arkanda kapı kapandı."), son()); journal(_t("Gece ulak gelince babanın kapısına sokuldun; muhafız seni görüp odana götürdü. Kapının ardında kimse yüksek sesle konuşmuyordu."), "gozlem", ["ulak"]); };
    const adim = () => {
      if (dur) return;
      if (st.bak) { if (--hak <= 0) return yakala(); P.ov.querySelector("p").textContent = _t("Muhafız başını kaldırdı! Sütunun arkasında nefesini tuttun; bir daha olursa görülürsün."); return; }
      st.adim++; sound("step", "tas"); if (st.adim < 3) return;
      dur = true; clearTimeout(tm); st.bak = false; st.don = false; c.ulak_gordu = 1; growTrait("gozlem", 1.2); growTrait("cesaret", 1.2);
      P.yaz(kic, _t("Kapı aralık"), _t("Baban minderinde, elinde mühürlü bir mektup. Mühür kırmızı mumdan ve Kütahya'da hiç görmediğin türden. Baban başını kaldırmadan konuştu: \"Atları hazırlayın. Kimse bilmeyecek.\""), son());
      journal(_t("Gece babanın kapısına kadar sokuldun. Elinde kırmızı mumla mühürlenmiş, yabancı bir mektup vardı. \"Atları hazırlayın, kimse bilmeyecek\" dedi."), "gozlem", ["ulak"]);
    };
    P.yaz(kic, _t("Babanın kapısı"), _t("Muhafız arkasını döndüğünde bir sütun ilerle. Sana bakarken kıpırdama."), [[_t("İlerle"), adim], [_t("Vazgeç, dön"), () => { dur = true; clearTimeout(tm); bitir(true); }]]);
  };
  if (disari) {
    avluya(); nallar(14);
    return P.yaz(kic, _t("Avluda nal sesleri"), S.p.loc === "avlu" ? _t("Büyük kapı bu saatte açılmaz. Şimdi açıldı; meşaleli üç atlı tek sıra içeri giriyor. Seni henüz görmediler.") : _t("Nal seslerine kulak verip avluya çıktın. Bu saatte açılmayan büyük kapı açık; meşaleli üç atlı tek sıra içeri giriyor."),
      [[_t("Kenara çekil, izle"), izle], [_t("Babanın kapısına sokul"), kapi], [_t("Görmezden gel, yürü"), () => { journal(_t("Gece avluya meşaleli üç atlı girdi. Başını çevirip yoluna gittin; arkandan kapı kapandı."), "gozlem", ["ulak"]); bitir(false); }]]);
  }
  P.yaz(kic, uyuyordu ? _t("Nal sesleriyle uyandın") : _t("Avluda nal sesleri"), _t("Gecenin bu vaktinde saraya kimse gelmez. Kafesin ardında meşale ışığı oynuyor."), [[_t("Pencereden bak"), izle], [_t("Babanın kapısına sokul"), kapi],
    [uyuyordu ? _t("Yorganı başına çek") : _t("Kandili söndür, yat"), () => { journal(_t("Gece avludan nal sesleri geldi, pencerende meşale ışığı oynadı. Kalkıp bakmadın."), "gozlem", ["ulak"]); bitir(true); }]]);
}
export function babaYok() {
  const c = S.w.counters; c.sabah = 2; R.ulakAcik = true; const P = perde(sabah);
  P.yaz(_t("Saat 06:00"), _t("Baban yok"), c.ulak_gordu ? _t("Gece birkaç adamıyla çıkıp gitmiş. O mühürlü mektubu bir sen gördün; bunu kimseye söylemedin.") : _t("Gece birkaç adamıyla çıkıp gitmiş. Taşların üstünde nal izleri kalmış. Nereye gittiğini sorduğunda herkes susuyor."), [[_t("Devam"), () => { P.kapat(); R.ulakAcik = false; }]]);
}
// sahneler oyuncu boşa çıkınca açılır: oyun ya da ders yarıda kesilmez
export const ulakBekler = () => !!S && !R.ulakAcik && S.p.state === "uyanik" && (S.w.counters.ulak === 1 || S.w.counters.sabah === 1);
export function ulakAc() { if (!ulakBekler()) return false; const c = S.w.counters; if (c.sabah === 1) { if (c.ulak === 1) c.ulak = 2; babaYok(); } else ulakGecesi(!!R.ulakUyku); R.ulakUyku = false; return true; }
hooks.ulakGel = () => { S.w.counters.ulak = 1; if (S.p.state === "uyuyor") { R.ulakUyku = true; wakeEarly(); } };
hooks.ulakAc = ulakAc;
minuteListeners.push(() => { if (ulakBekler() && !R.scene && !R.travelling && !isteMi() && !R.hold && !calloutOpen()) ulakAc(); });
export const ULAK_TEST = { avluGece, odaKaranlik, koridor, sabah };
