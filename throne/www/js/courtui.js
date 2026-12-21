// Divan sahnesi: Kubbealtı'nda paşalar konuşur, sen karar verirsin.
// Bir sahne: { bg: divan|gece|sefer, t, x, who: [kişi], adv: [[kişi, söz]], ch: [seçim] }
import { _t } from "./i18n.js";
import { drawTalker, nameTag } from "./talker.js";
import { PASHA_LOOK, exprOf, whoName, resolveChoice, choiceLock, chancePct, chanceOf, scaledCost } from "./court.js";
import { $, esc } from "./util.js";
import { sound, sfx } from "./audio.js";
import { toast } from "./ui.js";
import { drawYilBg } from "./yillar.js";
import { H as FH } from "./flat.js";
import { person } from "./life.js";

const CU = { scene: null, speaker: null, talkT: 0, t0: 0, g: null, done: null, result: null, traits: null, fade: 0 };
export const courtActive = () => !!CU.scene;

function ensureDom() {
  if ($("rw-court")) return;
  const d = document.createElement("div");
  d.id = "rw-court"; d.hidden = true;
  d.innerHTML = `<canvas id="rwc-cv"></canvas><div class="rwc-panel"><h2 id="rwc-t"></h2><div id="rwc-x" class="rwc-x"></div><div id="rwc-adv" class="rwc-adv"></div><div id="rwc-ch" class="rwc-ch"></div></div>`;
  $("realm").appendChild(d);
  d.addEventListener("click", e => {
    const a = e.target.closest("[data-adv]"); if (a) { speak(a.dataset.adv); renderPanel(); return; }
    const c = e.target.closest("[data-ch]"); if (c && !c.disabled) { choose(+c.dataset.ch); return; }
    const l = e.target.closest("[data-lk]"); if (l) { lockHelp(CU.scene.ch[+l.dataset.lk]); return; }
    const n = e.target.closest("[data-next]"); if (n) { advance(); return; }
  });
}
export function showCourt(scene, g, done) {
  ensureDom();
  CU.scene = scene; CU.g = g; CU.done = done; CU.result = null; CU.t0 = performance.now(); CU.fade = 0;
  CU.speaker = null;
  $("rw-court").hidden = false;
  if (scene.adv && scene.adv.length) speak(scene.adv[0][0]); else speak((scene.who || [])[0]);
  renderPanel();
  sound("story");
}
function speak(id) { CU.speaker = id || null; CU.talkT = performance.now(); }
const paras = s => String(s || "").split(/\n\n+/).map(p => "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>").join("");
// İlk paragraf görünür, gerisi "Ayrıntı" altında (1.15)
// İlk bakışta tek cümle: uzun ilk paragrafın ilk cümlesi görünür, gerisi "Ayrıntı"nın altında.
const SENT = /^([\s\S]{20,}?[a-zçğıöşüâîû0-9)"'”»][.!?…]["”»]?)\s+(?=[A-ZÇĞİÖŞÜÂ"“«(])/;
const layered = s => {
  const ps = String(s || "").split(/\n\n+/);
  if (ps[0].split(/\s+/).length > 22) { const m = ps[0].match(SENT); if (m) ps.splice(0, 1, m[1], ps[0].slice(m[0].length)); }
  return ps.length < 2 ? paras(s) : paras(ps[0]) + `<details class="rwc-more"><summary>${esc(_t("Ayrıntı"))}</summary>${paras(ps.slice(1).join("\n\n"))}</details>`;
};
function renderPanel() {
  const s = CU.scene, g = CU.g; if (!s) return;
  $("rwc-t").textContent = s.t;
  if (CU.result) {
    $("rwc-x").innerHTML = layered(CU.result.text || "…");
    $("rwc-adv").innerHTML = "";
    $("rwc-ch").innerHTML = `<button type="button" class="b main" data-next="1">${CU.result.next ? _t("Devam") : _t("Tamam")}</button>`;
    return;
  }
  $("rwc-x").innerHTML = s.tam ? paras(s.x) : layered(s.x);
  $("rwc-adv").innerHTML = (s.adv || []).map(([id, txt]) => `<button type="button" class="rwc-say${CU.speaker === id ? " on" : ""}" data-adv="${esc(id)}"><b>${esc(whoName(g, id))}</b><span>${esc(txt)}</span></button>`).join("");
  $("rwc-ch").innerHTML = (s.ch || []).map((c, i) => {
    const lock = choiceLock(g, c);
    const cost = c.cost ? scaledCost(g, c.cost) : 0, poor = cost && g.c.osm.gold < cost;
    // Kısa etiket (1.15): ":" öncesi düğmede, gerisi dokunmadan önce ipucu olarak (title); bedel ve şans simgeyle
    const meta = [cost ? "🪙 −" + cost : "", c.chance != null && !lock ? "🎲 " + chancePct(chanceOf(g, c)) : ""].filter(Boolean).join("  ");
    const full = c.t, cut = full.indexOf(": "), short = cut > 6 && cut < full.length - 4 ? full.slice(0, cut) : full;
    if (lock) return `<button type="button" class="b locked" data-lk="${i}" aria-disabled="true">🔒 ${esc(c.t)}<small class="rwc-lk">${esc(lock)}</small></button>`;
    return `<button type="button" class="b${(c.main || i === 0) && !poor ? " main" : ""}" data-ch="${i}"${poor ? " disabled" : ""}${short !== full ? ` title="${esc(full)}"` : ""}>${esc(short)}${meta ? `<small>${esc(meta)}</small>` : ""}${c.minus ? `<em class="rwc-minus">⚖ ${esc(c.minus)}</em>` : ""}${poor ? `<small class="rwc-lk">${esc(_t("Hazine yetmiyor."))}</small>` : ""}</button>`;
  }).join("");
}
// Kilitli seçeneğe basınca: hangi yetenek, ne kadar, nasıl gelişir
const HOW = {
  zeka: () => _t("Zekâ, \"Padişahın bir günü\"nde İlim meclisini seçince gelişir: hocalarla sohbet, kütüphanede kitap."),
  gozlem: () => _t("Gözlem, İlim meclisiyle ve tebdil-i kıyafetle çarşıyı dinleyince gelişir."),
  ikna: () => _t("İkna, İlim meclisinde tartışarak ve elçi gönderip kabul ederek gelişir."),
  siyasi: () => _t("Siyasi bilgi, \"Padişahın bir günü\"nde Divan'ı seçince ve divan kararlarıyla gelişir."),
  sabir: () => _t("Sabır, Divan'da uzun davaları dinledikçe ve kuşatmalarda gelişir."),
  sosyal: () => _t("Sosyal beceri, \"Padişahın bir günü\"nde Harem'i seçince, elçilerle ve tebdil-i kıyafetle gelişir."),
  kuvvet: () => _t("Kuvvet, \"Padişahın bir günü\"nde Av ya da Ocak teftişiyle gelişir."),
  dayaniklilik: () => _t("Dayanıklılık, \"Padişahın bir günü\"nde Av'la gelişir."),
  binicilik: () => _t("Binicilik, \"Padişahın bir günü\"nde Av'la gelişir."),
  cesaret: () => _t("Cesaret, Av, Ocak teftişi ve seferde ordunun başında olmakla gelişir."),
};
function lockHelp(c) {
  const lock = c && choiceLock(CU.g, c); if (!lock) return;
  const k = c.need[0];
  sound("kilit");
  const box = $("rwc-ch").querySelector(".rwc-help") || Object.assign(document.createElement("p"), { className: "rwc-help" });
  box.textContent = "🔒 " + lock + " " + (HOW[k] ? HOW[k]() : "");
  $("rwc-ch").appendChild(box);
}
function choose(i) {
  const s = CU.scene, c = s && s.ch[i]; if (!c) return;
  if (!c.fx && !c.cost && c.chance == null) { finish(); return; }
  const r = resolveChoice(CU.g, s, c);
  if (r.ok === false || r.kill || r.gameover || r.revolt) { sound("hit"); sfx("dus"); } else sfx(r.ok ? "tamam" : "yuksel");
  CU.result = r;
  if (r.dead) speak(null);
  if (!r.text && !r.next && !r.crowned && !r.gameover) { finish(); return; }
  // Kısa sonuç (≤15 kelime) ayrı "Tamam" penceresi açmaz: bildirim olur, sıradaki iş gelir
  if (r.text && !r.next && !r.crowned && !r.gameover && !r.dead && !r.kill && !r.revolt && r.ok !== false
    && String(r.text).trim().split(/\s+/).length <= 15) { toast(r.text, 4200); finish(); return; }
  renderPanel();
}
function advance() {
  const r = CU.result;
  if (r && r.next) { const n = r.next; CU.result = null; CU.scene = n; CU.t0 = performance.now(); speak(n.adv && n.adv.length ? n.adv[0][0] : (n.who || [])[0]); renderPanel(); sound("page"); return; }
  finish();
}
function finish() {
  const r = CU.result, done = CU.done;
  CU.scene = null; CU.result = null; $("rw-court").hidden = true;
  if (done) done(r || {});
}

// ============================================================ çizim
const TAU = Math.PI * 2;
const EXPR = { sultanMurad: "gururlu", kementci: "sogukkanli", hasoda: "sogukkanli", valide: "endiseli", murad: "gururlu", sinan: "sogukkanli", hekim: "endiseli", yeniceri: "ofkeli", dervis: "supheli" };
function fit(c) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), r = c.getBoundingClientRect();
  const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const ctx = c.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return [ctx, r.width, r.height];
}
export function drawCourtFrame(now) {
  if (!CU.scene) return;
  const c = $("rwc-cv"); if (!c) return;
  const [ctx, w, h] = fit(c);
  const t = (now - CU.t0) / 1000;
  // sahne alanı: geniş ekranda sol %58, dar ekranda üst
  const wide = w > h * 1.05 && w > 760;
  const W = wide ? w * 0.58 : w, H = wide ? h : Math.min(h * 0.42, w * 0.8);
  ctx.save();
  ctx.fillStyle = "#1a0a08"; ctx.fillRect(0, 0, w, h);
  ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  const bg = sceneBg(CU.scene);
  if (bg === "divan") drawDivanBg(ctx, W, H, t); else if (bg === "sefer") drawCampBg(ctx, W, H, t); else if (bg === "sehir") drawStreetBg(ctx, W, H, t);
  else if (bg === "yil") drawYilBg(ctx, W, H, t, CU.scene.yil);
  else if (bg === "tabut") drawTabutBg(ctx, W, H, t);
  else if (bg === "kardes") drawKardesBg(ctx, W, H, t);
  else if (bg === "liman") drawHarborBg(ctx, W, H, t); else if (bg === "harem") drawHaremBg(ctx, W, H, t); else drawNightBg(ctx, W, H, t);
  if (bg === "gece") candle(ctx, W * 0.5, H * 0.7, H, t);
  drawPeople(ctx, W, H, t, bg, now);
  // kenar karartma
  const v = ctx.createRadialGradient(W / 2, H * 0.55, H * 0.3, W / 2, H * 0.55, Math.max(W, H) * 0.8);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(10,3,2,.55)"); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
function drawDivanBg(ctx, w, h, t) {
  // Kubbealtı: üç kemer, çini kuşağı, Adalet Kasrı'nın altın kafesli penceresi
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#5a2a1e"); g.addColorStop(1, "#3a160f"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 3; i++) {
    const cx = w * (0.18 + i * 0.32), aw = w * 0.15, top = h * 0.12;
    ctx.fillStyle = "#6e3426"; ctx.beginPath(); ctx.moveTo(cx - aw, h * 0.62); ctx.lineTo(cx - aw, top + aw * 0.6); ctx.quadraticCurveTo(cx - aw, top, cx, top - aw * 0.25); ctx.quadraticCurveTo(cx + aw, top, cx + aw, top + aw * 0.6); ctx.lineTo(cx + aw, h * 0.62); ctx.closePath(); ctx.fill();
    // kemerin taş dizisi: kırmızı-beyaz
    ctx.lineWidth = Math.max(3, w * 0.012);
    for (let k = 0; k < 10; k++) { const a0 = Math.PI + k * Math.PI / 10; ctx.strokeStyle = k % 2 ? "#e8dcc4" : "#9a3324"; ctx.beginPath(); ctx.ellipse(cx, top + aw * 0.6, aw, aw * 0.85, 0, a0, a0 + Math.PI / 10); ctx.stroke(); }
  }
  // çini kuşağı
  const by = h * 0.58, bh = h * 0.05;
  ctx.fillStyle = "#f2ece0"; ctx.fillRect(0, by, w, bh);
  for (let x = 0; x < w; x += bh * 1.2) { ctx.fillStyle = "#2a5a9a"; ctx.beginPath(); ctx.arc(x + bh * 0.6, by + bh / 2, bh * 0.32, 0, TAU); ctx.fill(); ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.arc(x + bh * 0.6, by + bh / 2, bh * 0.12, 0, TAU); ctx.fill(); ctx.fillStyle = "#2a8a7a"; ctx.fillRect(x, by + bh * 0.42, bh * 0.15, bh * 0.16); }
  // Adalet Kasrı penceresi: padişah divanı buradan dinler
  const wx = w * 0.5, wy = h * 0.16, ww = w * 0.07, wh = h * 0.13;
  const glow = 0.5 + 0.2 * Math.sin(t * 1.3);
  ctx.fillStyle = `rgba(255,214,120,${0.18 * glow})`; ctx.beginPath(); ctx.ellipse(wx, wy + wh / 2, ww * 2.2, wh * 1.3, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#2a1208"; ctx.fillRect(wx - ww / 2, wy, ww, wh);
  ctx.strokeStyle = "#e3b54a"; ctx.lineWidth = Math.max(1, w * 0.003);
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(wx + k * ww / 7, wy); ctx.lineTo(wx + k * ww / 7, wy + wh); ctx.stroke(); }
  for (let k = 0; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy + k * wh / 6); ctx.lineTo(wx + ww / 2, wy + k * wh / 6); ctx.stroke(); }
  ctx.lineWidth = Math.max(2, w * 0.006); ctx.strokeRect(wx - ww / 2, wy, ww, wh);
  // halı ve sedir
  ctx.fillStyle = "#7a1c1c"; ctx.fillRect(0, h * 0.63, w, h);
  ctx.strokeStyle = "rgba(232,194,122,.35)"; ctx.lineWidth = 2; ctx.strokeRect(w * 0.04, h * 0.66, w * 0.92, h * 0.4);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(232,194,122,.18)"; ctx.beginPath(); ctx.ellipse(w * (0.12 + i * 0.152), h * 0.9, w * 0.035, h * 0.03, 0, 0, TAU); ctx.fill(); }
}
// Aralık 1574, Orta Kapı önü: babanın tabutunun ardından beş küçük tabut. Kar yağıyor.
function drawTabutBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.7); g.addColorStop(0, "#39435a"); g.addColorStop(1, "#a3a6b0"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const gy = h * 0.72, gx = w * 0.7, R = (c, x, y, a, b) => { ctx.fillStyle = c; ctx.fillRect(x, y, a, b); };
  // sur: taş sıraları, mazgallar, kar
  R("#6d6c74", 0, h * 0.34, w, gy - h * 0.34); ctx.strokeStyle = "rgba(40,40,52,.35)"; ctx.lineWidth = 1; for (let j = 0; j < 12; j++) { const y = h * (0.36 + j * 0.032); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); for (let i = 0; i < 22; i++) { const x = (i + (j % 2) * 0.5) * w / 21; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h * 0.032); ctx.stroke(); } }
  for (let x = 0; x < w; x += h * 0.055) { R("#6d6c74", x, h * 0.305, h * 0.034, h * 0.04); R("#e9ecf1", x, h * 0.3, h * 0.034, h * 0.008); }
  // Orta Kapı: iki sekizgen kule, karlı kurşun külah
  for (const k of [-1, 1]) { const tx = gx + k * h * 0.17, tw = h * 0.13; R("#7a7982", tx - tw / 2, h * 0.24, tw, gy - h * 0.24); R("rgba(20,20,30,.18)", tx + tw * 0.15, h * 0.24, tw * 0.35, gy - h * 0.24); R("#8c8b94", tx - tw * 0.56, h * 0.24, tw * 1.12, h * 0.018); ctx.fillStyle = "#4c5668"; ctx.beginPath(); ctx.moveTo(tx - tw * 0.6, h * 0.24); ctx.lineTo(tx, h * 0.02); ctx.lineTo(tx + tw * 0.6, h * 0.24); ctx.fill(); ctx.fillStyle = "#e6e9ee"; ctx.beginPath(); ctx.moveTo(tx - tw * 0.6, h * 0.24); ctx.lineTo(tx, h * 0.02); ctx.lineTo(tx + tw * 0.04, h * 0.1); ctx.lineTo(tx - tw * 0.12, h * 0.17); ctx.lineTo(tx - tw * 0.08, h * 0.24); ctx.fill(); R("#d8b45a", tx - 1, -h * 0.01, 2, h * 0.035); for (const wy of [0.33, 0.48]) { ctx.fillStyle = "#22242e"; ctx.beginPath(); ctx.ellipse(tx, h * wy, tw * 0.07, h * 0.024, 0, 0, TAU); ctx.fill(); } }
  ctx.fillStyle = "#85848c"; ctx.beginPath(); ctx.moveTo(gx - h * 0.1, gy); ctx.lineTo(gx - h * 0.1, h * 0.46); ctx.quadraticCurveTo(gx - h * 0.06, h * 0.37, gx, h * 0.35); ctx.quadraticCurveTo(gx + h * 0.06, h * 0.37, gx + h * 0.1, h * 0.46); ctx.lineTo(gx + h * 0.1, gy); ctx.fill();
  ctx.fillStyle = "#14151c"; ctx.beginPath(); ctx.moveTo(gx - h * 0.075, gy); ctx.lineTo(gx - h * 0.075, h * 0.48); ctx.quadraticCurveTo(gx - h * 0.04, h * 0.41, gx, h * 0.395); ctx.quadraticCurveTo(gx + h * 0.04, h * 0.41, gx + h * 0.075, h * 0.48); ctx.lineTo(gx + h * 0.075, gy); ctx.fill();
  for (const [x, s] of [[0.07, 0.42], [0.17, 0.5], [0.4, 0.44], [0.95, 0.46]]) { ctx.save(); ctx.translate(w * x, 0); FH.cypress(ctx, 0, gy + h * 0.01, h * s, 0); ctx.restore(); ctx.fillStyle = "rgba(236,240,246,.6)"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(w * x - h * 0.012, gy - h * s * (0.25 + k * 0.14), h * 0.02 * (1 - k * 0.13), h * 0.007, -0.3, 0, TAU); ctx.fill(); } }
  R("#dfe3e9", 0, gy, w, h - gy); R("rgba(120,126,142,.28)", 0, gy + h * 0.1, w, h * 0.1); ctx.fillStyle = "rgba(110,116,134,.4)"; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.ellipse((i * 137 % 100) / 100 * w, gy + h * (0.11 + (i * 53 % 9) / 100), 5, 2, 0, 0, TAU); ctx.fill(); }
  const yas = (x, y, s, i, o) => person(ctx, x, y, s, { t: t * 0.5 + i, seed: i, robe: ["#22242e", "#2a2430", "#1e2a34"][i % 3], sash: "#3a3a44", hat: "sarik", beard: ["#2a1a10", "#8a8078", "#e4e0d8", "#4a3018"][i % 4], beardLen: 0.5 + (i % 3) * 0.4, look: 0.3, ...o });
  // duvar dibinde boynu bükük bekleyenler
  if (w > h * 1.15) for (let i = 0; i < 6; i++) { const x = w * (0.05 + i * 0.065); yas(x, gy + h * 0.035 + (i % 2) * h * 0.01, h * 0.2, i, { act: "stand", dir: 1, armTo: [0.05, -0.5], backTo: [0.02, -0.5] }); }
  // tabutlar omuzda: önde Sultan Selim, ardında beş küçük
  const dr = Math.min(t * h * 0.004, w * 0.04), tabut = (x, y, L, big, i) => {
    const s = Math.min(h * 0.23, w * 0.17), top = y - s * 0.8, k = big ? 1 : 0.8; yas(x - L * 0.36, y - h * 0.012, s, i + 1, { act: "walk", dir: -1, amp: 0.35, armTo: [0.06, -0.86] }); yas(x + L * 0.36, y - h * 0.012, s, i + 2, { act: "walk", dir: -1, amp: 0.35, armTo: [0.06, -0.86] });
    ctx.fillStyle = "#5a3a22"; ctx.fillRect(x - L * 0.62, top - s * 0.02, L * 1.24, s * 0.045); ctx.fillStyle = big ? "#1d5a38" : "#2d6a46"; ctx.beginPath(); ctx.moveTo(x - L / 2, top); ctx.lineTo(x - L / 2, top - s * 0.18 * k); ctx.lineTo(x - L * 0.42, top - s * 0.3 * k); ctx.lineTo(x + L * 0.44, top - s * 0.24 * k); ctx.lineTo(x + L / 2, top - s * 0.14 * k); ctx.lineTo(x + L / 2, top); ctx.fill(); ctx.strokeStyle = "#d8b45a"; ctx.lineWidth = Math.max(1, s * 0.014); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - L / 2, top - s * 0.1 * k); ctx.lineTo(x + L / 2, top - s * 0.08 * k); ctx.stroke(); for (let q = 0; q < (big ? 6 : 3); q++) { ctx.fillStyle = "#d8b45a"; ctx.beginPath(); ctx.arc(x - L * 0.36 + q * L * (big ? 0.14 : 0.3), top - s * 0.045, s * 0.014, 0, TAU); ctx.fill(); }
    const kx = x - L * 0.46, ky = top - s * 0.32 * k; ctx.fillStyle = big ? "#f6f2ea" : "#ece6d8"; ctx.beginPath(); ctx.ellipse(kx, ky, s * 0.1 * k, s * 0.075 * k, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = "rgba(120,110,90,.6)"; ctx.stroke(); ctx.fillStyle = "#a02430"; ctx.beginPath(); ctx.ellipse(kx, ky - s * 0.07 * k, s * 0.045 * k, s * 0.04 * k, 0, 0, TAU); ctx.fill(); if (big) { ctx.strokeStyle = "#f4ead2"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(kx, ky - s * 0.08); ctx.quadraticCurveTo(kx + s * 0.03, ky - s * 0.2, kx - s * 0.02, ky - s * 0.27); ctx.stroke(); }
    yas(x, y + h * 0.012, s, i, { act: "walk", dir: -1, amp: 0.35, armTo: [0.06, -0.86] }); };
  tabut(w * 0.17 - dr, gy + h * 0.13, Math.min(h * 0.3, w * 0.24), true, 0);
  for (let i = 0; i < 5; i++) tabut(w * (0.4 + i * 0.135) - dr, gy + h * (0.12 + (i % 2) * 0.075), Math.min(h * 0.125, w * 0.1), false, i + 3);
  // öndeki izler ve kar
  ctx.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 90; i++) { const x = ((i * 97 + t * (12 + i % 7 * 3)) % 100) / 100 * w * 1.0 + Math.sin(t + i) * 6, y = ((i * 41 + t * (5 + i % 5)) % 100) / 100 * h; ctx.beginPath(); ctx.arc((i * 0.618 % 1) * w + Math.sin(t * 0.7 + i) * 10, y, 1.2 + (i % 3) * 0.7, 0, TAU); ctx.fill(); }
}
function drawKardesBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1c0e10"); g.addColorStop(1, "#0c0608"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const fy = h * 0.8, cx = w * 0.5, fl = 1 + Math.sin(t * 9) * 0.04 + Math.sin(t * 14) * 0.03;
  // perdeler
  for (const k of [0, 1]) {
    const x0 = k ? w * 0.86 : 0, pw = w * 0.14;
    ctx.fillStyle = "#4a1018"; ctx.fillRect(x0, 0, pw, fy);
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2;
    for (let i = 1; i < 5; i++) { const xx = x0 + pw * i / 5 + Math.sin(t * 0.8 + i + k) * 1.5; ctx.beginPath(); ctx.moveTo(xx, 0); ctx.lineTo(xx, fy); ctx.stroke(); }
    ctx.fillStyle = "#c8a050"; ctx.fillRect(x0, fy * 0.42, pw, h * 0.012);
  }
  // tahttan yayılan ışık
  const pulse = 0.5 + 0.15 * Math.sin(t * 1.6);
  const gl = ctx.createRadialGradient(cx, fy * 0.62, 2, cx, fy * 0.62, h * 0.55); gl.addColorStop(0, `rgba(240,190,90,${0.35 * pulse})`); gl.addColorStop(1, "rgba(240,190,90,0)");
  ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
  // duvara düşen iki gölge: iki yandan süzülür, mum ışığıyla titrer
  const ease = v => 1 - Math.pow(1 - Math.min(1, Math.max(0, v)), 3), e = ease(t / 1.8);
  const shadow = (side) => {
    const x = cx + side * (w * 0.5 - e * w * 0.27), s = h * 0.55 * fl, y = fy;
    ctx.save(); ctx.globalAlpha = 0.5 * e; ctx.fillStyle = "#000";
    ctx.translate(x, y); ctx.transform(1, 0, side * -0.12, 1, 0, 0);
    ctx.beginPath(); ctx.moveTo(-s * 0.16, 0); ctx.lineTo(-s * 0.11, -s * 0.6); ctx.lineTo(s * 0.11, -s * 0.6); ctx.lineTo(s * 0.16, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -s * 0.68, s * 0.08, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -s * 0.8, s * 0.11, s * 0.09, 0, 0, TAU); ctx.fill();   // kavuk
    ctx.fillRect(-s * 0.012, -s * 0.97, s * 0.024, s * 0.1);                               // sorguç
    ctx.restore();
  };
  shadow(-1); shadow(1);
  // basamaklar ve taht
  ctx.fillStyle = "#3a1e14"; ctx.fillRect(cx - h * 0.3, fy - h * 0.04, h * 0.6, h * 0.04);
  ctx.fillStyle = "#4a2a1a"; ctx.fillRect(cx - h * 0.22, fy - h * 0.08, h * 0.44, h * 0.04);
  const tw = h * 0.22, th = h * 0.3, ty = fy - h * 0.08;
  ctx.fillStyle = "#b8862e"; ctx.fillRect(cx - tw / 2, ty - th, tw, th);
  ctx.fillStyle = "#7a1c22"; ctx.fillRect(cx - tw * 0.36, ty - th * 0.82, tw * 0.72, th * 0.5);   // kırmızı minder
  ctx.fillStyle = "#e0b850"; ctx.beginPath(); ctx.moveTo(cx - tw * 0.6, ty - th); ctx.lineTo(cx, ty - th * 1.35); ctx.lineTo(cx + tw * 0.6, ty - th); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f6dc8a"; for (const k of [-0.42, 0, 0.42]) { ctx.beginPath(); ctx.arc(cx + tw * k, ty - th * 0.06, h * 0.012, 0, TAU); ctx.fill(); }
  // kıl ucunda kılıç
  const top = 0, len = ty - th * 1.4 - h * 0.08, a = Math.sin(t * 1.3) * 0.1;
  ctx.save(); ctx.translate(cx, top); ctx.rotate(a);
  ctx.strokeStyle = "rgba(230,220,200,.5)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len); ctx.stroke();
  const bl = h * 0.16;
  ctx.fillStyle = "#6a4a2a"; ctx.fillRect(-h * 0.008, len, h * 0.016, h * 0.035);   // kabza
  ctx.fillStyle = "#c8a050"; ctx.fillRect(-h * 0.03, len + h * 0.035, h * 0.06, h * 0.008);
  ctx.fillStyle = "#d8dce4"; ctx.beginPath(); ctx.moveTo(-h * 0.009, len + h * 0.043); ctx.quadraticCurveTo(h * 0.02, len + h * 0.043 + bl * 0.6, -h * 0.002, len + h * 0.043 + bl); ctx.lineTo(-h * 0.012, len + h * 0.043 + bl * 0.4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.3 * Math.sin(t * 3)})`; ctx.fillRect(-h * 0.004, len + h * 0.06, 1.5, bl * 0.4);   // parıltı
  ctx.restore();
  // iki mum
  for (const k of [-1, 1]) candle(ctx, cx + k * h * 0.42, fy - h * 0.04, h * 0.8, t + k);
  // ışıkta toz
  for (let i = 0; i < 14; i++) { const px = cx + ((i * 47) % 100 - 50) / 100 * h * 0.5, py = ((i * 31 + t * 12 * (1 + i % 3)) % (fy)); ctx.fillStyle = `rgba(255,230,170,${0.25 + 0.2 * Math.sin(t + i)})`; ctx.fillRect(px, py, 1.5, 1.5); }
  ctx.fillStyle = "#180a08"; ctx.fillRect(0, fy, w, h - fy);
  // açılışta karanlıktan beliriş
  if (t < 1.2) { ctx.fillStyle = `rgba(0,0,0,${1 - t / 1.2})`; ctx.fillRect(0, 0, w, h); }
}

function drawNightBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#12182a"); g.addColorStop(1, "#0a0c14"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // pencere ve ay
  const x = w * 0.14, y = h * 0.14, ww = w * 0.16, wh = h * 0.34;
  ctx.fillStyle = "#1e2a48"; ctx.beginPath(); ctx.moveTo(x, y + wh); ctx.lineTo(x, y + ww * 0.5); ctx.quadraticCurveTo(x + ww / 2, y - ww * 0.2, x + ww, y + ww * 0.5); ctx.lineTo(x + ww, y + wh); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#e8e4d0"; ctx.beginPath(); ctx.arc(x + ww * 0.62, y + wh * 0.35, ww * 0.12, 0, TAU); ctx.fill();
  ctx.fillStyle = "#1e2a48"; ctx.beginPath(); ctx.arc(x + ww * 0.68, y + wh * 0.32, ww * 0.11, 0, TAU); ctx.fill();
  for (let i = 0; i < 8; i++) { ctx.fillStyle = `rgba(255,255,240,${0.4 + 0.4 * Math.sin(t * 2 + i)})`; ctx.fillRect(x + ((i * 37) % 100) / 100 * ww, y + ww * 0.3 + ((i * 53) % 100) / 100 * wh * 0.5, 1.5, 1.5); }
  ctx.strokeStyle = "#3a3020"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + ww / 2, y); ctx.lineTo(x + ww / 2, y + wh); ctx.moveTo(x, y + wh * 0.55); ctx.lineTo(x + ww, y + wh * 0.55); ctx.stroke();
  ctx.fillStyle = "#1a140e"; ctx.fillRect(0, h * 0.7, w, h);
}

// Rapor 2 / S10: olay türüne göre arka plan
const BG_RE = { liman: /donanma|kadırga|kalyon|korsan|tersane|kaptan|deniz|liman|malta|filo|navy|fleet|galley|corsair|harbou?r/i,
  harem: /harem|valide|haseki|izdivaç|düğün|sünnet|beşik|doğdu|şehzade doğ|kız sultan|marriage|wedding|birth/i };
function sceneBg(s) {
  if (s.bg) return s.bg;
  const txt = String(s.t || "");
  for (const k of ["liman", "harem"]) if (BG_RE[k].test(txt)) return k;
  return "divan";
}
function drawHarborBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.55); g.addColorStop(0, "#7fa8c8"); g.addColorStop(1, "#e8d6b0"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // karşı kıyı: Galata kulesi ve tepeler
  ctx.fillStyle = "#8a8ea0"; ctx.beginPath(); ctx.moveTo(0, h * 0.5); for (let i = 0; i <= 10; i++) ctx.lineTo(w * i / 10, h * (0.46 - Math.sin(i * 1.3) * 0.025)); ctx.lineTo(w, h * 0.52); ctx.lineTo(0, h * 0.52); ctx.fill();
  { const x = w * 0.7, y = h * 0.46; ctx.fillStyle = "#7a7e90"; ctx.fillRect(x - w * 0.012, y - h * 0.16, w * 0.024, h * 0.16); ctx.beginPath(); ctx.moveTo(x - w * 0.016, y - h * 0.16); ctx.lineTo(x, y - h * 0.23); ctx.lineTo(x + w * 0.016, y - h * 0.16); ctx.fill(); }
  // deniz ve dalgalar
  const sg = ctx.createLinearGradient(0, h * 0.5, 0, h); sg.addColorStop(0, "#3a6a8a"); sg.addColorStop(1, "#1e3a52"); ctx.fillStyle = sg; ctx.fillRect(0, h * 0.5, w, h * 0.5);
  ctx.strokeStyle = "rgba(220,235,245,.35)"; ctx.lineWidth = 1.5;
  for (let r = 0; r < 7; r++) { const y = h * (0.56 + r * 0.06); ctx.beginPath(); for (let x = 0; x <= w; x += 12) ctx.lineTo(x, y + Math.sin(x / 26 + t * 1.6 + r) * 2.5); ctx.stroke(); }
  // kadırgalar: gövde, kürek sırası, Latin yelkeni, sancak
  for (const [gx, gy, gs] of [[0.22, 0.6, 0.85], [0.55, 0.57, 0.6], [0.86, 0.63, 0.95]]) {
    const x = w * gx, y = h * gy + Math.sin(t * 1.4 + gx * 7) * 2, L = w * 0.16 * gs, H = h * 0.045 * gs;
    for (let k = 0; k < 9; k++) { const ox = x - L * 0.4 + k * L * 0.1, sw = Math.sin(t * 2.4 + k * 0.2) * 3; ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox, y); ctx.lineTo(ox + sw, y + H * 1.4); ctx.stroke(); }
    ctx.fillStyle = "#5a3418"; ctx.beginPath(); ctx.moveTo(x - L * 0.55, y - H * 0.6); ctx.quadraticCurveTo(x, y + H * 0.9, x + L * 0.55, y - H * 0.8); ctx.lineTo(x + L * 0.45, y - H * 0.2); ctx.lineTo(x - L * 0.45, y - H * 0.1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c8322a"; ctx.fillRect(x - L * 0.45, y - H * 0.28, L * 0.9, H * 0.16);
    ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - H * 0.4); ctx.lineTo(x, y - H * 5.5); ctx.stroke();
    ctx.fillStyle = "#f0e6d0"; ctx.beginPath(); ctx.moveTo(x - L * 0.32, y - H * 1.4); ctx.lineTo(x + L * 0.18, y - H * 5.6); ctx.quadraticCurveTo(x + L * 0.12, y - H * 2.6, x + L * 0.02, y - H * 1.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#b8282a"; ctx.beginPath(); ctx.moveTo(x, y - H * 5.5); ctx.lineTo(x + L * 0.12 + Math.sin(t * 3 + gx) * 3, y - H * 5.2); ctx.lineTo(x, y - H * 4.9); ctx.fill();
  }
  // önde iskele
  ctx.fillStyle = "#6a4a2a"; ctx.fillRect(0, h * 0.86, w, h * 0.14); ctx.fillStyle = "#4a321c"; for (let i = 0; i < 14; i++) ctx.fillRect(w * i / 14, h * 0.86, 2, h * 0.14);
  ctx.fillStyle = "#3a2414"; for (const bx of [0.08, 0.94]) ctx.fillRect(w * bx, h * 0.8, w * 0.018, h * 0.2);
  ctx.fillStyle = "#8a6a3a"; for (const [bx, bw] of [[0.62, 0.07], [0.7, 0.05]]) ctx.fillRect(w * bx, h * 0.84, w * bw, h * 0.05);
}
function drawHaremBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#f2e6cc"); g.addColorStop(1, "#d8c49c"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // çini kuşağı
  const by = h * 0.5; ctx.fillStyle = "#e8f0f0"; ctx.fillRect(0, by, w, h * 0.3);
  for (let i = 0; i < w / 26 + 1; i++) for (let j = 0; j < 3; j++) { const x = i * 26 + 13, y = by + j * h * 0.1 + h * 0.05; ctx.fillStyle = (i + j) % 2 ? "#2a7a8a" : "#2a4a9a"; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#c8322a"; ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
  // kafesli pencereler
  for (const cx of [0.2, 0.8]) { const x = w * cx, ww = w * 0.12, top = h * 0.1, bot = h * 0.45;
    ctx.fillStyle = "#7a4a2a"; ctx.beginPath(); ctx.moveTo(x - ww / 2 - 6, bot); ctx.lineTo(x - ww / 2 - 6, top + ww * 0.4); ctx.quadraticCurveTo(x, top - 10, x + ww / 2 + 6, top + ww * 0.4); ctx.lineTo(x + ww / 2 + 6, bot); ctx.fill();
    ctx.fillStyle = "#c8dce8"; ctx.beginPath(); ctx.moveTo(x - ww / 2, bot); ctx.lineTo(x - ww / 2, top + ww * 0.4); ctx.quadraticCurveTo(x, top, x + ww / 2, top + ww * 0.4); ctx.lineTo(x + ww / 2, bot); ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = "#6a3a1e"; ctx.lineWidth = 1.5; for (let d = -h; d < h; d += 9) { ctx.beginPath(); ctx.moveTo(x - ww / 2 + d, top); ctx.lineTo(x - ww / 2 + d + h, top + h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + ww / 2 - d, top); ctx.lineTo(x + ww / 2 - d - h, top + h); ctx.stroke(); } ctx.restore(); }
  // ocak ve ortada asılı kandil
  { const x = w * 0.5, ww = w * 0.13; ctx.fillStyle = "#e8dcc4"; ctx.beginPath(); ctx.moveTo(x - ww * 0.35, h * 0.02); ctx.lineTo(x + ww * 0.35, h * 0.02); ctx.lineTo(x + ww * 0.6, h * 0.42); ctx.lineTo(x - ww * 0.6, h * 0.42); ctx.fill();
    ctx.fillStyle = "#3a1a10"; ctx.beginPath(); ctx.moveTo(x - ww * 0.4, h * 0.8); ctx.lineTo(x - ww * 0.4, h * 0.55); ctx.quadraticCurveTo(x, h * 0.44, x + ww * 0.4, h * 0.55); ctx.lineTo(x + ww * 0.4, h * 0.8); ctx.fill();
    for (let i = 0; i < 5; i++) { const k = Math.sin(t * 8 + i * 1.9); ctx.fillStyle = i % 2 ? "rgba(255,180,70,.85)" : "rgba(255,100,40,.75)"; ctx.beginPath(); ctx.moveTo(x - ww * 0.25 + i * ww * 0.12, h * 0.79); ctx.quadraticCurveTo(x - ww * 0.22 + i * ww * 0.12 + k * 3, h * 0.7, x - ww * 0.19 + i * ww * 0.12, h * (0.64 + 0.02 * k)); ctx.lineTo(x - ww * 0.15 + i * ww * 0.12, h * 0.79); ctx.fill(); } }
  // sedir yastıkları
  for (let i = 0; i < 8; i++) { const x = w * (0.04 + i * 0.125), col = ["#8a2a3a", "#2a5a4a", "#c89a3a", "#2a3a6a"][i % 4]; if (Math.abs(x - w * 0.5) < w * 0.09) continue; ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, h * 0.62, w * 0.09, h * 0.16, 6) : ctx.rect(x, h * 0.62, w * 0.09, h * 0.16); ctx.fill(); ctx.strokeStyle = "rgba(232,194,122,.7)"; ctx.lineWidth = 1; ctx.stroke(); }
  const gl = ctx.createRadialGradient(w * 0.5, h * 0.7, 4, w * 0.5, h * 0.7, h * 0.6); gl.addColorStop(0, "rgba(255,170,80,.22)"); gl.addColorStop(1, "rgba(255,170,80,0)"); ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
}
function drawCampBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3a2a4a"); g.addColorStop(0.5, "#c0683a"); g.addColorStop(0.62, "#6a3a22"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // uzakta çadırlar ve tuğlar
  for (let i = 0; i < 9; i++) { const x = w * (i / 8), s = h * (0.08 + (i % 3) * 0.02), y = h * 0.6; ctx.fillStyle = i % 2 ? "#e8dcc4" : "#c9b89a"; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 1.1); ctx.lineTo(x + s, y); ctx.closePath(); ctx.fill(); }
  for (const tx of [0.3, 0.72]) { const x = w * tx; ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, h * 0.6); ctx.lineTo(x, h * 0.3); ctx.stroke(); ctx.fillStyle = "#e3c06a"; ctx.beginPath(); ctx.arc(x, h * 0.3, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = "#2a1a10"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x, h * 0.31); ctx.quadraticCurveTo(x + Math.sin(t * 2 + k) * 6, h * 0.36, x + (k - 2) * 3, h * 0.4); ctx.lineTo(x + (k - 2) * 3 + 2, h * 0.4); ctx.closePath(); ctx.fill(); } }
  ctx.fillStyle = "#3a2214"; ctx.fillRect(0, h * 0.62, w, h);
  // Rapor 2 / S10: alt yarı boş kalmasın: yakın çadırlar, top, gülle yığını, mızrak sırası, toz izleri
  ctx.fillStyle = "rgba(90,58,34,.55)"; for (let i = 0; i < 40; i++) { const x = ((i * 97) % 100) / 100 * w, y = h * (0.66 + ((i * 53) % 30) / 100); ctx.fillRect(x, y, w * 0.02, 1.5); }
  for (const [tx, ts, col] of [[0.05, 0.16, "#d8c8a6"], [0.58, 0.13, "#c9b48e"]]) {
    const x = w * tx, y = h * 0.8, sz = h * ts;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - sz * 1.2, y); ctx.lineTo(x, y - sz * 1.25); ctx.lineTo(x + sz * 1.2, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a8322a"; ctx.fillRect(x - sz * 1.2, y - sz * 0.12, sz * 2.4, sz * 0.1);
    ctx.fillStyle = "#2a1a10"; ctx.beginPath(); ctx.moveTo(x - sz * 0.22, y); ctx.lineTo(x, y - sz * 0.6); ctx.lineTo(x + sz * 0.22, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y - sz * 1.25); ctx.lineTo(x, y - sz * 1.55); ctx.stroke();
    ctx.fillStyle = "#c83a2a"; ctx.beginPath(); ctx.moveTo(x, y - sz * 1.55); ctx.lineTo(x + sz * 0.35 + Math.sin(t * 3 + tx * 9) * 3, y - sz * 1.47); ctx.lineTo(x, y - sz * 1.39); ctx.fill();
  }
  // top: namlu, kundak, iki tekerlek
  { const x = w * 0.5, y = h * 0.95, r = h * 0.05;
    ctx.fillStyle = "#4a3020"; ctx.fillRect(x - r * 2.2, y - r * 0.9, r * 3.6, r * 0.5);
    ctx.save(); ctx.translate(x, y - r * 1.2); ctx.rotate(-0.18); const gb = ctx.createLinearGradient(0, -r * 0.4, 0, r * 0.4); gb.addColorStop(0, "#c89a4a"); gb.addColorStop(1, "#6a4a1e"); ctx.fillStyle = gb; ctx.fillRect(-r * 2.4, -r * 0.35, r * 4.2, r * 0.7); ctx.fillStyle = "#2a1a10"; ctx.beginPath(); ctx.arc(r * 1.8, 0, r * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    for (const dx of [-r * 1.3, r * 0.9]) { ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + dx, y - r * 0.2, r * 0.7, 0, Math.PI * 2); ctx.stroke(); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + dx - Math.cos(a) * r * 0.7, y - r * 0.2 - Math.sin(a) * r * 0.7); ctx.lineTo(x + dx + Math.cos(a) * r * 0.7, y - r * 0.2 + Math.sin(a) * r * 0.7); ctx.lineWidth = 1.5; ctx.stroke(); } }
    ctx.fillStyle = "#2a2622"; for (const [bx, by] of [[0, 0], [1, 0], [2, 0], [0.5, -0.85], [1.5, -0.85], [1, -1.7]]) { ctx.beginPath(); ctx.arc(x + r * 3 + bx * r * 0.5, y - r * 0.25 + by * r * 0.42, r * 0.26, 0, Math.PI * 2); ctx.fill(); }
  }
  // mızrak sırası
  ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 1.5; for (let i = 0; i < 7; i++) { const x = w * (0.7 + i * 0.022); ctx.beginPath(); ctx.moveTo(x, h * 0.84); ctx.lineTo(x + 4, h * 0.64); ctx.stroke(); ctx.fillStyle = "#c8c8c0"; ctx.beginPath(); ctx.moveTo(x + 4, h * 0.64); ctx.lineTo(x + 2, h * 0.67); ctx.lineTo(x + 6, h * 0.67); ctx.fill(); }
  // kamp ateşi
  const fx = w * 0.85, fy = h * 0.88;
  for (let i = 0; i < 6; i++) { const k = Math.sin(t * 9 + i * 1.7); ctx.fillStyle = i % 2 ? "rgba(255,170,60,.8)" : "rgba(255,90,30,.7)"; ctx.beginPath(); ctx.moveTo(fx - 14 + i * 5, fy); ctx.quadraticCurveTo(fx - 10 + i * 4 + k * 4, fy - 30 - k * 8, fx - 6 + i * 4, fy); ctx.fill(); }
  const gl = ctx.createRadialGradient(fx, fy, 2, fx, fy, h * 0.4); gl.addColorStop(0, "rgba(255,150,60,.35)"); gl.addColorStop(1, "rgba(255,150,60,0)"); ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
}
// İstanbul sokağı (tebdil-i kıyafet, 0.67.0): ufukta kubbe ve minareler, önde cumbalı ahşap evler, kaldırım
function drawStreetBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#8fb4d0"); g.addColorStop(0.55, "#e9d3aa"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // ufuk: kubbeler ve minareler
  ctx.fillStyle = "#9a9aa8";
  for (const [cx, r] of [[0.22, 0.09], [0.5, 0.13], [0.78, 0.08]]) { const x = w * cx, y = h * 0.42; ctx.beginPath(); ctx.ellipse(x, y, h * r, h * r * 0.8, 0, Math.PI, TAU); ctx.fill(); ctx.fillRect(x - h * r, y, h * r * 2, h * 0.05);
    for (const k of [-1.5, 1.5]) { const mx = x + k * h * r; ctx.fillRect(mx - h * 0.008, y - h * 0.2, h * 0.016, h * 0.25); ctx.beginPath(); ctx.moveTo(mx - h * 0.01, y - h * 0.2); ctx.lineTo(mx, y - h * 0.26); ctx.lineTo(mx + h * 0.01, y - h * 0.2); ctx.fill(); } }
  // evler: alt kat taş, üst kat çıkmalı (cumba) ahşap
  const cols = ["#b0623a", "#d8c09a", "#7a4a32", "#c9a06a", "#9a5a44", "#e0cba4"];
  for (let i = 0; i < 6; i++) {
    const x = w * (i / 6), ww = w / 6 + 2, base = h * 0.86, top = h * (0.4 + (i % 3) * 0.04);
    ctx.fillStyle = "#cdbb9c"; ctx.fillRect(x, top + (base - top) * 0.45, ww, (base - top) * 0.55);
    ctx.fillStyle = cols[i]; ctx.fillRect(x - ww * 0.04, top, ww * 1.08, (base - top) * 0.47);
    ctx.fillStyle = "#5a3a2a"; ctx.beginPath(); ctx.moveTo(x - ww * 0.1, top); ctx.lineTo(x + ww * 0.5, top - h * 0.06); ctx.lineTo(x + ww * 1.1, top); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(40,24,16,.75)"; for (const k of [0.22, 0.62]) ctx.fillRect(x + ww * k, top + (base - top) * 0.12, ww * 0.18, (base - top) * 0.2);
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(x, top + (base - top) * 0.47, ww, h * 0.012);
    ctx.fillStyle = "#4a2e20"; ctx.fillRect(x + ww * 0.4, base - (base - top) * 0.32, ww * 0.2, (base - top) * 0.32);
  }
  // kaldırım
  ctx.fillStyle = "#8a7a66"; ctx.fillRect(0, h * 0.86, w, h);
  ctx.strokeStyle = "rgba(40,30,20,.25)"; ctx.lineWidth = 1;
  for (let r = 0; r < 4; r++) { const y = h * (0.88 + r * 0.035); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); for (let c = 0; c < 14; c++) { const x = (c + (r % 2) * 0.5) * w / 14; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h * 0.035); ctx.stroke(); } }
  // güvercinler
  for (let i = 0; i < 3; i++) { const x = (w * (0.2 + i * 0.27) + t * 18 * (i + 1)) % w, y = h * (0.18 + i * 0.05) + Math.sin(t * 3 + i) * 4; ctx.strokeStyle = "#3a3a44"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x - 3, y - 4 - Math.sin(t * 9 + i) * 2, x, y); ctx.quadraticCurveTo(x + 3, y - 4 - Math.sin(t * 9 + i) * 2, x + 6, y); ctx.stroke(); }
}
function candle(ctx, x, y, h, t) {
  const s = h * 0.1, fl = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 17) * 0.05;
  const gl = ctx.createRadialGradient(x, y - s * 0.9, 1, x, y - s * 0.9, h * 0.5 * fl); gl.addColorStop(0, "rgba(255,200,110,.45)"); gl.addColorStop(1, "rgba(255,200,110,0)"); ctx.fillStyle = gl; ctx.fillRect(x - h, y - h, h * 2, h * 2);
  ctx.fillStyle = "#efe4cc"; ctx.fillRect(x - s * 0.12, y - s * 0.7, s * 0.24, s * 0.7);
  ctx.fillStyle = "#ffcc66"; ctx.beginPath(); ctx.ellipse(x, y - s * 0.85, s * 0.07, s * 0.16 * fl, 0, 0, TAU); ctx.fill();
}
const faceOf = id => (CU.scene && CU.scene.ex && CU.scene.ex[id]) || EXPR[id] || exprOf(CU.g, id) || "dusunceli";
function drawPeople(ctx, w, h, t, bg, now) {
  const s = CU.scene, list = (s.who || []).filter(Boolean).slice(0, 4);
  const sp = CU.speaker && list.includes(CU.speaker) ? CU.speaker : null;
  const back = list.filter(id => id !== sp);
  const floor = bg === "divan" || bg === "harem" || bg === "kardes" ? h * 0.8 : h * 0.86, tags = [];
  // arkadakiler: sedirde oturan sıra
  back.forEach((id, i) => {
    const n = back.length, x = w * (sp ? 0.6 : 0.25) + (n > 1 ? i / (n - 1) : 0.5) * w * (sp ? 0.26 : 0.5), sz = h * (sp ? 0.42 : 0.55);
    drawTalker(ctx, x, floor - h * 0.02, sz, "sen", { t: t + i * 1.7, look: PASHA_LOOK(id), expr: CU.result ? (CU.result.ok === false ? "saskin" : faceOf(id)) : faceOf(id), dir: x > w / 2 ? -1 : 1 });
    const fs = Math.max(11, h * 0.026);
    tags.push([x, floor - h * 0.02 - sz * 1.0 - fs * 1.7, whoName(CU.g, id), fs]);   // başının üstünde
  });
  if (bg === "harem") { ctx.fillStyle = "#6a1e3a"; ctx.fillRect(0, floor - h * 0.01, w, h * 0.06); ctx.fillStyle = "rgba(232,194,122,.45)"; ctx.fillRect(0, floor - h * 0.01, w, 2); }
  if (bg === "divan") { ctx.fillStyle = "#8a2a24"; ctx.fillRect(0, floor - h * 0.01, w, h * 0.06); ctx.fillStyle = "rgba(232,194,122,.4)"; ctx.fillRect(0, floor - h * 0.01, w, 2); }
  if (sp) {
    const talk = Math.max(0, 1 - (now - CU.talkT) / 3200);
    const x = w * 0.28, sz = h * 0.78;
    drawTalker(ctx, x, h * 1.02, sz, "sen", { t, look: PASHA_LOOK(sp), talk, expr: CU.result ? (CU.result.ok === false ? "endiseli" : CU.result.ok ? "mutlu" : faceOf(sp)) : faceOf(sp) });
    nameTag(ctx, x, Math.max(h * 0.08, h * 1.02 - sz * 1.06), whoName(CU.g, sp), Math.max(12, h * 0.034));   // başının üstünde
  }
  // arkadakilerin adları en son: sedirin ve öndeki konuşanın üstünde kalır, yüzleri örtmez
  // çakışan etiketleri sırayla yukarı kaydır
  const box = a => { ctx.font = `600 ${a[3]}px "Cormorant Garamond", Georgia, serif`; const tw = ctx.measureText(a[2]).width + a[3] * 1.4; return [a[0] - tw / 2, a[0] + tw / 2]; };
  tags.forEach((a, i) => {
    for (let k = 0; k < 4; k++) {
      const [l, r] = box(a), hit = tags.slice(0, i).some(b => { const [bl, br] = box(b); return l < br + 4 && r > bl - 4 && Math.abs(a[1] - b[1]) < a[3] * 1.8; });
      if (!hit) break; a[1] -= a[3] * 1.9;
    }
  });
  tags.forEach(a => nameTag(ctx, ...a));
}
