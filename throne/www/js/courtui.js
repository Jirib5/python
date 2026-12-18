// Divan sahnesi: Kubbealtı'nda paşalar konuşur, sen karar verirsin.
// Bir sahne: { bg: divan|gece|sefer, t, x, who: [kişi], adv: [[kişi, söz]], ch: [seçim] }
import { _t } from "./i18n.js";
import { drawTalker, nameTag } from "./talker.js";
import { PASHA_LOOK, whoName, resolveChoice, choiceLock, chancePct, chanceOf, scaledCost } from "./court.js";
import { $, esc } from "./util.js";
import { sound } from "./audio.js";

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
function renderPanel() {
  const s = CU.scene, g = CU.g; if (!s) return;
  $("rwc-t").textContent = s.t;
  if (CU.result) {
    $("rwc-x").innerHTML = paras(CU.result.text || "…");
    $("rwc-adv").innerHTML = "";
    $("rwc-ch").innerHTML = `<button type="button" class="b main" data-next="1">${CU.result.next ? _t("Devam") : _t("Tamam")}</button>`;
    return;
  }
  $("rwc-x").innerHTML = paras(s.x);
  $("rwc-adv").innerHTML = (s.adv || []).map(([id, txt]) => `<button type="button" class="rwc-say${CU.speaker === id ? " on" : ""}" data-adv="${esc(id)}"><b>${esc(whoName(g, id))}</b><span>${esc(txt)}</span></button>`).join("");
  $("rwc-ch").innerHTML = (s.ch || []).map((c, i) => {
    const lock = choiceLock(g, c);
    const cost = c.cost ? scaledCost(g, c.cost) : 0, poor = cost && g.c.osm.gold < cost;
    const meta = [cost ? cost + _t(" bin altın") : "", c.chance != null && !lock ? _t("şans ") + chancePct(chanceOf(g, c)) : ""].filter(Boolean).join(" · ");
    return `<button type="button" class="b${(c.main || i === 0) && !lock && !poor ? " main" : ""}" data-ch="${i}"${lock || poor ? " disabled" : ""}>${esc(c.t)}${meta ? `<small>${esc(meta)}</small>` : ""}${c.minus ? `<em class="rwc-minus">⚖ ${esc(c.minus)}</em>` : ""}</button>`
      + (lock ? `<p class="rwc-lock">🔒 ${esc(lock)}</p>` : poor ? _t`<p class="rwc-lock">Hazine yetmiyor.</p>` : "");
  }).join("");
}
function choose(i) {
  const s = CU.scene, c = s.ch[i];
  if (!c.fx && !c.cost && c.chance == null) { finish(); return; }
  const r = resolveChoice(CU.g, s, c);
  sound(r.ok === false || r.kill || r.gameover || r.revolt ? "hit" : "chime");
  CU.result = r;
  if (r.dead) speak(null);
  if (!r.text && !r.next && !r.crowned && !r.gameover) { finish(); return; }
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
  const bg = CU.scene.bg || "divan";
  if (bg === "divan") drawDivanBg(ctx, W, H, t); else if (bg === "sefer") drawCampBg(ctx, W, H, t); else if (bg === "sehir") drawStreetBg(ctx, W, H, t); else drawNightBg(ctx, W, H, t);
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
function drawCampBg(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3a2a4a"); g.addColorStop(0.5, "#c0683a"); g.addColorStop(0.62, "#6a3a22"); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // uzakta çadırlar ve tuğlar
  for (let i = 0; i < 9; i++) { const x = w * (i / 8), s = h * (0.08 + (i % 3) * 0.02), y = h * 0.6; ctx.fillStyle = i % 2 ? "#e8dcc4" : "#c9b89a"; ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y - s * 1.1); ctx.lineTo(x + s, y); ctx.closePath(); ctx.fill(); }
  for (const tx of [0.3, 0.72]) { const x = w * tx; ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, h * 0.6); ctx.lineTo(x, h * 0.3); ctx.stroke(); ctx.fillStyle = "#e3c06a"; ctx.beginPath(); ctx.arc(x, h * 0.3, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = "#2a1a10"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.moveTo(x, h * 0.31); ctx.quadraticCurveTo(x + Math.sin(t * 2 + k) * 6, h * 0.36, x + (k - 2) * 3, h * 0.4); ctx.lineTo(x + (k - 2) * 3 + 2, h * 0.4); ctx.closePath(); ctx.fill(); } }
  ctx.fillStyle = "#3a2214"; ctx.fillRect(0, h * 0.62, w, h);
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
function drawPeople(ctx, w, h, t, bg, now) {
  const s = CU.scene, list = (s.who || []).filter(Boolean).slice(0, 4);
  const sp = CU.speaker && list.includes(CU.speaker) ? CU.speaker : null;
  const back = list.filter(id => id !== sp);
  const floor = bg === "divan" ? h * 0.8 : h * 0.86, tags = [];
  // arkadakiler: sedirde oturan sıra
  back.forEach((id, i) => {
    const n = back.length, x = w * (sp ? 0.6 : 0.25) + (n > 1 ? i / (n - 1) : 0.5) * w * (sp ? 0.26 : 0.5), sz = h * (sp ? 0.42 : 0.55);
    drawTalker(ctx, x, floor - h * 0.02, sz, "sen", { t: t + i * 1.7, look: PASHA_LOOK(id), expr: EXPR[id] || "dusunceli", dir: x > w / 2 ? -1 : 1 });
    tags.push([x, floor + h * 0.075, whoName(CU.g, id), Math.max(11, h * 0.028)]);
  });
  if (bg === "divan") { ctx.fillStyle = "#8a2a24"; ctx.fillRect(0, floor - h * 0.01, w, h * 0.06); ctx.fillStyle = "rgba(232,194,122,.4)"; ctx.fillRect(0, floor - h * 0.01, w, 2); }
  if (sp) {
    const talk = Math.max(0, 1 - (now - CU.talkT) / 3200);
    const x = w * 0.28, sz = h * 0.78;
    drawTalker(ctx, x, h * 1.02, sz, "sen", { t, look: PASHA_LOOK(sp), talk, expr: CU.result && CU.result.ok === false ? "endiseli" : EXPR[sp] || "dusunceli" });
    nameTag(ctx, x, Math.max(h * 0.08, h * 1.02 - sz * 1.06), whoName(CU.g, sp), Math.max(12, h * 0.034));   // başının üstünde
  }
  // arkadakilerin adları en son: sedirin ve öndeki konuşanın üstünde kalır, yüzleri örtmez
  tags.forEach(a => nameTag(ctx, ...a));
}
