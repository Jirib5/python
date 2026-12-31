// Faaliyet animasyonları: bir şey yaptığında gerçekten görürsün.
// drawAction(ctx, w, h, m, id, t, look): t = animasyonun başından beri geçen saniye.
import { _t } from "./i18n.js";
import { daylight, shade, lampGlow } from "./art.js";
import { MEWALK, SEAS, smoothPath } from "./flat.js";
import { atBasi, atYulari, yele, kosanBacak } from "./atciz.js";
import { person, ME } from "./life.js";
import { biniciCiz, eyerCiz, SADE_TAKIM } from "./binici.js";
import { cinsOf, boyunla, donCiz } from "./atcins.js";
import { bather } from "./hamamart.js";
import { drawDream } from "./dreamart.js";
import { hooks, S } from "./state.js";
import { SEN } from "./sehzadeler.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };

// ---------- koşan at (bacaklar dörtnal döngüsünde). o: { coat, mane, cins (atcins.js), tack, rider, speed, k: ışık }
const KOS_GV = [[0.52, -0.34], [0.47, -0.2], [0.34, -0.13], [0.12, -0.1], [-0.08, -0.115], [-0.26, -0.165], [-0.42, -0.16], [-0.54, -0.27], [-0.54, -0.4], [-0.42, -0.49], [-0.26, -0.495], [-0.08, -0.455], [0.08, -0.46], [0.2, -0.505]];
const KOS_BY = [[0.32, -0.59], [0.45, -0.7], [0.57, -0.8], [0.655, -0.855], [0.7, -0.85], [0.745, -0.79], [0.74, -0.72], [0.69, -0.66], [0.625, -0.6], [0.575, -0.51], [0.545, -0.42]], KOS_YL = [[0.655, -0.862], [0.56, -0.803], [0.45, -0.712], [0.34, -0.612], [0.23, -0.528]], KOK = [0.33, -0.42], ENSE = [0.67, -0.85];
export function gallopHorse(ctx, x, y, s, t, o = {}) {
  const k = o.k ?? 1, dir = o.dir || 1, coat = o.coat || "#7a4a2a", mane = o.mane || "#2a1a10", dark = shade(mane, k), C = cinsOf(o.cins);
  const ph = t * (o.speed || 9);
  const bob = Math.sin(ph * 2) * s * 0.03;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(dir * C.en, C.yk);
  const body = shade(coat, k), leg = shade(coat, k * 0.8), edge = shade(coat, k * 0.62);
  const shp = (col, pts, st) => { ctx.fillStyle = col; smoothPath(ctx, pts, s); ctx.fill(); if (st && s > 40) { ctx.strokeStyle = st; ctx.lineWidth = Math.max(1, s * 0.006); ctx.stroke(); } };
  // bacaklar (atciz.js): önler ve arkalar ters fazda; diz ve ökçe bükülür, ayak yeri süpürür
  const tir = shade("#2e2218", k), legE = shade(coat, k * 0.5), ak = shade("#f3ece0", k), SK = C.seki || [0, 0, 0, 0], N = (i, q) => ({ ky: C.ky, uc: C.uc && shade(C.uc, k * q), sek: SK[i], ak: q < 1 ? shade("#f3ece0", k * 0.82) : ak });
  kosanBacak(ctx, s, -0.4, -0.25, ph, true, leg, legE, tir, N(3, 0.8)); kosanBacak(ctx, s, 0.33, -0.2, ph + Math.PI, false, leg, legE, tir, N(1, 0.8));
  // kuyruk: kökü kalkık, gür, rüzgârda geriye akar; bağlı kuyruk kısa bir düğümdür
  const tw = Math.sin(ph * 1.3) * 0.05, yk = C.kq === "dik" ? 0.13 : 0;
  if (C.kq === "bagli") shp(dark, [[-0.5, -0.45], [-0.58, -0.5], [-0.66, -0.485 + tw * 0.3], [-0.71, -0.43 + tw * 0.5], [-0.75, -0.36 + tw * 0.6, 1], [-0.68, -0.37 + tw * 0.5], [-0.6, -0.38], [-0.54, -0.35]], shade(mane, k * 0.7));
  else { const kis = C.kq === "kisa" ? 0.72 : 1, q = v => -0.5 + (v + 0.5) * kis; shp(dark, [[-0.5, -0.45], [q(-0.6), -0.51 - yk + tw * 0.4], [q(-0.74), -0.47 - yk * 1.4 + tw], [q(-0.88), -0.36 - yk * 1.3 + tw * 1.3], [q(-1.0), -0.22 - yk * 0.9 + tw * 1.3, 1], [q(-0.84), -0.25 - yk * 0.7 + tw], [q(-0.68), -0.27 - yk * 0.4 + tw * 0.7], [-0.56, -0.33]], shade(mane, k * 0.7));
    if (s > 60) { ctx.strokeStyle = shade(mane, k * 1.3); ctx.lineWidth = Math.max(0.8, s * 0.005); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-0.53 * s, (-0.45 + i * 0.03) * s); ctx.bezierCurveTo(q(-0.66) * s, (-0.47 - yk + i * 0.045 + tw) * s, q(-0.78) * s, (-0.4 - yk * 1.2 + i * 0.035 + tw) * s, q(-0.94 + i * 0.03) * s, (-0.25 - yk + i * 0.004 + tw * 1.2) * s); ctx.stroke(); } } }
  // gövde ve boyun tek silüet: göğüs, karın, böğür, sağrı, bel, cidago, ense, boğaz
  const GV = [...KOS_GV.map((p, i) => i > 1 && i < 6 ? [p[0], p[1] + C.kr * (i === 3 || i === 4 ? 1 : 0.6)] : i === 11 || i === 12 ? [p[0], p[1] + C.sb] : p), ...boyunla(KOS_BY, KOK, ENSE, C)];
  shp(body, GV, edge);
  if (s > 50) { ctx.save(); smoothPath(ctx, GV, s); ctx.clip(); donCiz(ctx, s, C, coat, dark, { x0: -0.55, x1: 0.56, ust: -0.5, alt: -0.1 }, s > 110); const L = ctx.createLinearGradient(0, -s * 0.5, 0, -s * 0.1); L.addColorStop(0, "rgba(255,255,255,0)"); L.addColorStop(0.14, "rgba(255,255,255,.1)"); L.addColorStop(0.42, "rgba(255,255,255,0)"); L.addColorStop(0.6, "rgba(40,24,30,0)"); L.addColorStop(1, "rgba(40,24,30,.36)"); ctx.fillStyle = L; ctx.fillRect(-s * 0.6, -s * 0.5, s * 1.15, s * 0.42);
    const kas = (X, Y, A, B, q, r) => { ctx.save(); ctx.translate(X * s, Y * s); ctx.scale(A / B, 1); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, B * s); g.addColorStop(0, `rgba(${r},${q})`); g.addColorStop(1, `rgba(${r},0)`); ctx.fillStyle = g; ctx.fillRect(-B * s, -B * s, B * s * 2, B * s * 2); ctx.restore(); };
    kas(-0.4, -0.37, 0.14, 0.12, 0.16, "255,255,255"); kas(0.36, -0.36, 0.1, 0.13, 0.14, "255,255,255"); kas(0.5, -0.66, 0.13, 0.05, 0.1, "255,255,255"); kas(-0.22, -0.3, 0.06, 0.13, 0.2, "40,24,30"); kas(0.22, -0.3, 0.05, 0.14, 0.18, "40,24,30"); kas(0.7, -0.68, 0.08, 0.06, 0.26, "40,24,30");
    ctx.globalAlpha = 0.45; ctx.strokeStyle = edge; ctx.lineWidth = Math.max(1, s * 0.005); ctx.lineCap = "round"; for (const P of [[[0.24, -0.47], [0.21, -0.36], [0.27, -0.26], [0.34, -0.2]], [[-0.24, -0.42], [-0.2, -0.32], [-0.23, -0.23]]]) { smoothPath(ctx, P, s, false); ctx.stroke(); } ctx.restore(); }
  kosanBacak(ctx, s, -0.38, -0.26, ph + 0.6, true, body, edge, tir, N(2, 1)); kosanBacak(ctx, s, 0.38, -0.2, ph + Math.PI + 0.6, false, body, edge, tir, N(0, 1));
  // yakın bacakların üst ucu gövdeye kaynar (kasık ve omuz)
  { const kay = (X, Y, A, B) => { ctx.save(); ctx.translate(X * s, Y * s); ctx.scale(A / B, 1); const g = ctx.createRadialGradient(0, 0, B * s * 0.55, 0, 0, B * s), c0 = (body.match(/[\d.]+/g) || []).slice(0, 3).join(","); if (c0.split(",").length === 3 && body[0] !== "#") { g.addColorStop(0, body); g.addColorStop(1, `rgba(${c0},0)`); ctx.fillStyle = g; ctx.fillRect(-B * s, -B * s, B * s * 2, B * s * 2); } ctx.restore(); }; if (C.don !== "alaca") { kay(-0.38, -0.3, 0.085, 0.1); kay(0.375, -0.25, 0.07, 0.08); } }
  // yele geriye uçar; baş (atciz.js) ileri uzanır
  const [[bx, by]] = boyunla([[0.665, -0.848]], KOK, ENSE, C), HB = [s * bx, s * by, s * 0.365 * C.bs, 0.64 + C.kv * 0.1 + Math.sin(ph) * 0.03], tk = o.tack && (o.tack.eyer || o.tack.yular || !o.rider) ? o.tack : o.rider ? { ...SADE_TAKIM, ...(o.tack || null) } : o.tack;
  yele(ctx, s, boyunla(KOS_YL, KOK, ENSE, C), dark, t, 1, 0.17, C.yl);
  atBasi(ctx, ...HB, { coat: body, mane: dark, line: edge, t, lw: Math.max(1, s * 0.005), geri: 0.55, ruz: 1, akitma: o.akitma, cins: C });
  if (tk) gallopTack(ctx, s, ph, k, tk, !!o.rider, HB);
  if (o.rider) { ctx.save(); ctx.scale(1 / C.en, 1 / C.yk); ctx.translate(-s * 0.03 * C.en, -s * 0.478 * C.yk + Math.sin(ph * 2 + 0.6) * s * 0.008); ctx.rotate(0.05); biniciCiz(ctx, s * (C.yk < 1 ? 0.97 : 1), o.rider, { t, k, kos: 1, ph }); ctx.restore(); }
  ctx.restore();
}

// koşan atın takımı: çul, eyer, göğüslük, yular ve dizgin, alınlık
export function gallopTack(ctx, s, ph, k, tk, rider, HB = [s * 0.665, -s * 0.848, s * 0.365, 0.64 + Math.sin(ph) * 0.03]) {
  const L = c => shade(c, k);
  if (tk.cul) {
    const c = tk.cul, fl = Math.sin(ph) * s * 0.015;
    ctx.fillStyle = L(c.col); ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.45); ctx.quadraticCurveTo(-s * 0.05, -s * 0.52, s * 0.2, -s * 0.46);
    ctx.lineTo(s * 0.22, -s * 0.24 + fl); ctx.lineTo(-s * 0.32, -s * 0.24 + fl); ctx.closePath(); ctx.fill();
    ctx.fillStyle = L(c.trim); ctx.fillRect(-s * 0.32, -s * 0.27 + fl, s * 0.54, s * 0.03);
    if (c.gold) for (let i = 0; i < 4; i++) E(ctx, L(c.trim), -s * 0.22 + i * s * 0.12, -s * 0.36, s * 0.025, s * 0.03);
    ctx.strokeStyle = L(c.trim); ctx.lineWidth = Math.max(1, s * 0.008);
    for (let i = 0; i < 10; i++) { const x = -s * 0.31 + i * s * 0.058; ctx.beginPath(); ctx.moveTo(x, -s * 0.24 + fl); ctx.lineTo(x - s * 0.02 - Math.abs(Math.sin(ph + i)) * s * 0.02, -s * 0.2 + fl); ctx.stroke(); }
  }
  if (tk.eyer) { ctx.save(); ctx.translate(-s * 0.03, -s * 0.478); eyerCiz(ctx, s, tk.eyer, { binili: rider, renk: c => c[0] === "#" ? L(c) : k === 1 ? c : c.replace(/\d+(\.\d+)?/g, v => Math.round(v * k)), sal: Math.sin(ph) * 0.03 }); ctx.restore(); }
  if (tk.gogus) {
    ctx.strokeStyle = L(tk.gogus.metal); ctx.lineWidth = Math.max(1, s * 0.02);
    ctx.beginPath(); ctx.moveTo(s * 0.16, -s * 0.44); ctx.quadraticCurveTo(s * 0.52, -s * 0.46, s * 0.56, -s * 0.24); ctx.stroke();
    E(ctx, L(tk.gogus.metal), s * 0.5, -s * 0.36, s * 0.04, s * 0.04); E(ctx, L(tk.gogus.bead), s * 0.5, -s * 0.36, s * 0.026, s * 0.026);
  }
  if (tk.yular || tk.alin) {
    const [gx, gy] = atYulari(ctx, ...HB, tk, ph / 9, L, 1), y = tk.yular;
    if (y) { ctx.strokeStyle = L(y.col); ctx.lineWidth = Math.max(1, s * (y.rope ? 0.01 : 0.013)); ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(s * 0.55, -s * 0.5 + Math.sin(ph) * s * 0.03, rider ? s * 0.18 : s * 0.2, rider ? -s * 0.6 : -s * 0.5); ctx.stroke(); }
  }
}

function bubble(ctx, x, y, text, a, fs) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  ctx.font = _t`500 ${fs}px Spectral, Georgia, serif`;
  const tw = ctx.measureText(text).width, pw = tw + fs * 1.1, ph = fs * 1.7;
  const M = ctx.getTransform(), x0 = (0 - M.e) / M.a, x1 = (ctx.canvas.width - M.e) / M.a, pad = fs * 0.4;
  const bx = Math.max(x0 + pad, Math.min(x1 - pw - pad, x - pw / 2)), by = Math.max((0 - M.f) / M.d + pad, y - ph - fs * 0.6);   // yanlardan ve üstten taşmaz
  ctx.fillStyle = "rgba(251,246,234,.96)"; ctx.strokeStyle = "rgba(90,60,30,.55)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, pw, ph, fs * 0.5) : ctx.rect(bx, by, pw, ph); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - fs * 0.3, by + ph); ctx.lineTo(x, by + ph + fs * 0.6); ctx.lineTo(x + fs * 0.3, by + ph); ctx.fill();
  ctx.fillStyle = "#3a2414"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(text, bx + fs * 0.55, by + ph / 2);
  ctx.restore();
}

// ============================================================ okuma: rahle, açık kitap, sayfa çevirme, kandil
function reading(ctx, w, h, m, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#3a2418"); g.addColorStop(1, "#1e120b");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const s = Math.min(w, h), cx = w / 2, cy = h * 0.6;
  lampGlow(ctx, cx + s * 0.45, cy - s * 0.25, s * 0.6, 0.55 + Math.sin(t * 7) * 0.05);
  // rahle
  ctx.fillStyle = "#6b3f22";
  ctx.beginPath(); ctx.moveTo(cx - s * 0.5, cy + s * 0.32); ctx.lineTo(cx, cy - s * 0.02); ctx.lineTo(cx + s * 0.5, cy + s * 0.32); ctx.lineTo(cx + s * 0.44, cy + s * 0.36); ctx.lineTo(cx, cy + s * 0.08); ctx.lineTo(cx - s * 0.44, cy + s * 0.36); ctx.fill();
  // kitap: iki sayfa
  const pw = s * 0.36, ph = s * 0.42;
  const page = (x0, flip) => {
    ctx.fillStyle = "#f3e6c4"; ctx.beginPath();
    ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + (x0 - cx) * 0.5, cy - s * 0.04, x0, cy - s * 0.01);
    ctx.lineTo(x0, cy - ph); ctx.quadraticCurveTo(cx + (x0 - cx) * 0.5, cy - ph - s * 0.04, cx, cy - ph); ctx.fill();
    // satırlar
    ctx.strokeStyle = "rgba(60,36,20,.55)"; ctx.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) { const yy = cy - ph + s * 0.05 + i * s * 0.035; ctx.beginPath(); ctx.moveTo(cx + (x0 - cx) * 0.12, yy); ctx.lineTo(cx + (x0 - cx) * (0.85 - (i % 3) * 0.08), yy); ctx.stroke(); }
    ctx.strokeStyle = "rgba(160,30,40,.6)"; ctx.beginPath(); ctx.moveTo(cx + (x0 - cx) * 0.12, cy - ph + s * 0.03); ctx.lineTo(cx + (x0 - cx) * 0.5, cy - ph + s * 0.03); ctx.stroke();
  };
  page(cx - pw, 0); page(cx + pw, 0);
  // çevrilen sayfa: her 3 saniyede bir
  const p = (t % 3) / 3;
  if (p < 0.4) {
    const a = p / 0.4, x = cx + pw * Math.cos(a * Math.PI);
    ctx.fillStyle = `rgba(250,240,214,.95)`;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo((cx + x) / 2, cy - s * 0.08 * Math.sin(a * Math.PI), x, cy - s * 0.01);
    ctx.lineTo(x, cy - ph); ctx.quadraticCurveTo((cx + x) / 2, cy - ph - s * 0.1 * Math.sin(a * Math.PI), cx, cy - ph); ctx.fill();
    ctx.strokeStyle = "rgba(90,60,30,.4)"; ctx.stroke();
  }
  // kandil
  const lx = cx + s * 0.55, ly = cy - s * 0.05;
  ctx.fillStyle = "#b8892e"; ctx.beginPath(); ctx.ellipse(lx, ly, s * 0.06, s * 0.025, 0, 0, TAU); ctx.fill();
  E(ctx, "rgba(255,210,120,.95)", lx + s * 0.05, ly - s * 0.04 + Math.sin(t * 9) * 1.5, s * 0.012, s * 0.03);
  E(ctx, "rgba(255,250,220,.95)", lx + s * 0.05, ly - s * 0.035, s * 0.005, s * 0.012);
}

function heart(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + s * 0.3);
  ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.4);
  ctx.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.3); ctx.fill();
}
// ---------- canlı sahne: animasyonu olmayan her iş için tablo yavaşça yaklaşır, işe göre ayrıntı eklenir
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const TALK_WORDS = ["…", _t("Öyle mi?"), _t("Anlat bakalım."), _t("Hmm…"), _t("Doğru söylersin."), _t("Bilmem ki…"), _t("Evet, evet."), _t("Sonra?")];
function life(ctx, w, h, m, t, look, ex = {}) {
  const mode = ex.mode || "toz", s = Math.min(w, h), dur = ex.dur || 6, p = Math.min(1, t / dur);
  ctx.save();
  if (mode === "yuru") { const z = 1.14; ctx.translate(-w * (z - 1) * p, -h * (z - 1) * 0.5); ctx.scale(z, z); }
  else { const z = 1 + 0.07 * p; ctx.translate(w * 0.5, h * 0.55); ctx.scale(z, z); ctx.translate(-w * 0.5, -h * 0.55); }
  const walkMe = mode === "yuru" && look;
  if (walkMe) { MEWALK.on = true; MEWALK.q = clamp01(t / dur); MEWALK.sure = dur; MEWALK.look = look; MEWALK.drawn = false; }
  if (!ex.bg || ex.bg(ctx, w, h, m) === false) { ctx.fillStyle = "#3E0A17"; ctx.fillRect(0, 0, w, h); }
  MEWALK.on = false;
  ctx.restore();
  const day = daylight(m);
  if ((mode === "havuz" || mode === "yuru") && ex.place === "bahce" && !SEAS.snowy && !SEAS.bare) { // süzülen gül yaprakları ve yapraklar
    for (let i = 0; i < 10; i++) {
      const y = ((t * 0.07 + rnd(i)) % 1) * h * 1.1 - h * 0.05, x = w * rnd(i + 3) + Math.sin(t * 1.4 + i) * s * 0.04;
      ctx.save(); ctx.translate(x, y); ctx.rotate(t * (0.8 + rnd(i))); E(ctx, i % 3 ? "rgba(200,70,80,.75)" : "rgba(170,150,60,.75)", 0, 0, s * 0.012, s * 0.006); ctx.restore();
    }
    if (day > 0.4) for (let i = 0; i < 2; i++) { // kelebek
      const x = w * (0.45 + 0.3 * Math.sin(t * 0.4 + i * 2)), y = h * (0.45 + 0.12 * Math.sin(t * 0.9 + i)), f = Math.abs(Math.sin(t * 12 + i)) * s * 0.012;
      E(ctx, "rgba(250,236,190,.9)", x - f * 0.6, y, f, s * 0.008); E(ctx, "rgba(250,236,190,.9)", x + f * 0.6, y, f, s * 0.008);
    }
  }
  if (mode === "tasi") {
    // sen: sırtında denk, bir uçtan öbür uca taşırsın; boş dönüşte yığından yenisini alırsın; yanında bir hamal
    const ps = Math.min(h * 0.6, w * 0.3), fy = h * 1.0, per = 4, k = (t % per) / per, loaded = k < 0.5, q = loaded ? k * 2 : (1 - k) * 2;
    const x0 = w * 0.18, x1 = w * 0.78, x = x0 + (x1 - x0) * q;
    for (let i = 0; i < 4; i++) { ctx.fillStyle = ["#8a6a3a", "#7a5a2a", "#a08050"][i % 3]; ctx.fillRect(w * 0.04 + (i % 2) * ps * 0.2, fy - ps * 0.14 * (1 + Math.floor(i / 2)), ps * 0.19, ps * 0.13); }
    const done = Math.floor(t / per); for (let i = 0; i < Math.min(5, done); i++) { ctx.fillStyle = ["#8a6a3a", "#a08050"][i % 2]; ctx.fillRect(w * 0.84 + (i % 2) * ps * 0.2, fy - ps * 0.14 * (1 + Math.floor(i / 2)), ps * 0.19, ps * 0.13); }
    person(ctx, x, fy, ps, { ...ME, act: loaded ? "carry" : "walk", yuk: "cuval", item: "#c8b080", t: t * 1.4, dir: loaded ? 1 : -1 });   // denk sırtta, ipi iki eliyle göğsünde tutar (halk.js)
    const hx = w * 0.5 + Math.sin(t * 0.8) * w * 0.25;
    person(ctx, hx, fy + ps * 0.02, ps * 0.92, { act: "carry", t: t * 1.3 + 2, dir: Math.cos(t * 0.8) > 0 ? 1 : -1, robe: "#6a5a3a", hat: "takke", beard: "#3a2a1a", yuk: "sandik", seed: 6 });
  }
  if (mode === "konus" && !ex.kisi) {
    const i = Math.floor(t / 1.7), k = (t % 1.7) / 1.7, a = k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1;
    const left = i % 2 === 0, word = TALK_WORDS[Math.floor(rnd(i + (ex.seed || 0)) * TALK_WORDS.length)];
    // konuşanlar ön planda görünür: hamamda peştemallı iki kişi, başka yerde kaftanlı iki kişi; balon konuşanın başında
    const ps = Math.min(h * 0.66, w * 0.34), fy = h * 1.02, xs = [w * 0.3, w * 0.7], sd = ex.seed || 0;
    const ROBES = ["#5a2a2a", "#2a4a3a", "#3a4a6a", "#6a4a2a", "#4a2a4a"], BEARDS = ["#3a2414", "#6a5a4a", "#2a1a10", "#8a7a6a"];
    xs.forEach((x, j) => {
      const dir = j ? -1 : 1, talking = (j === 0) === left, sw = talking ? Math.sin(t * 6) * 0.03 : 0;
      if (ex.place === "hamam") bather(ctx, x, fy, ps, { t, dir, pest: j ? "#2f6a8a" : "#b8353a", beard: BEARDS[(sd + j) % 4], seed: sd + j * 3, towel: true, front: [0.2, -0.62 + sw - (talking ? 0.06 : 0)], frontPose: talking ? "open" : "rest" });
      else person(ctx, x, fy, ps, { act: talking ? "talk" : "stand", t: t + j, dir, robe: ROBES[(sd + j) % 5], hat: j ? "sarik" : "kavuk", beard: BEARDS[(sd + j * 2) % 4], seed: sd + j * 3 });
    });
    bubble(ctx, xs[left ? 0 : 1], fy - ps * 1.08, word, a, Math.max(13, s * 0.042));
  }
  if (mode === "buhar") {
    for (let i = 0; i < 14; i++) {
      const k = (t * 0.12 + rnd(i)) % 1, x = w * rnd(i + 5) + Math.sin(t + i) * s * 0.05;
      const g = ctx.createRadialGradient(x, h * (1 - k), 0, x, h * (1 - k), s * (0.08 + k * 0.15));
      g.addColorStop(0, `rgba(255,255,255,${0.22 * Math.sin(k * Math.PI)})`); g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
  }
  if (mode === "toz" || mode === "kalem") { // ışıkta uçuşan toz
    for (let i = 0; i < 18; i++) {
      const k = (t * 0.05 + rnd(i)) % 1, x = w * rnd(i + 11) + Math.sin(t * 0.7 + i) * s * 0.03;
      E(ctx, `rgba(255,228,170,${0.5 * Math.sin(k * Math.PI)})`, x, h * (1 - k), s * 0.003, s * 0.003);
    }
  }
  if (day < 0.5) lampGlow(ctx, w * 0.5, h * 0.45, s * 0.6, (0.5 - day) * (0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 3.1)));
}

const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const ease = v => { v = clamp01(v); return v * v * (3 - 2 * v); };
// ============================================================ uyku: yatağa uzanma (hareket.js, uyuyan.js), ay ışığında uyuyuş, kararma, sonra rüya (dreamart.js)
export const RUYA_T = 7;   // rüya, yatıştan bu kadar saniye sonra başlar
export function drawSleep(ctx, w, h, m, e, look, dream, ex) {
  if (e < RUYA_T - 0.4) {
    if (hooks.uyku) hooks.uyku(ctx, w, h, m, e, (look && look.robe) || ME.robe, (look && look.trim) || ME.trim, S && S.w.taht && hooks.tahtLook ? hooks.tahtLook() : SEN);
    ctx.fillStyle = `rgba(4,2,6,${clamp01((e - RUYA_T + 1.6) / 1.1)})`; ctx.fillRect(0, 0, w, h);
    return;
  }
  ctx.fillStyle = "#050206"; ctx.fillRect(0, 0, w, h);
  if (hooks.uykuBitti) hooks.uykuBitti();
  if (e < RUYA_T) return;
  // rüya (ya da rüyasız, deliksiz bir uyku)
  const a = ease((e - RUYA_T) / 1.6);
  ctx.save(); ctx.globalAlpha = a;
  drawDream(ctx, w, h, dream, e - RUYA_T, look, ex);
  ctx.restore();
}

export const ACTION_ANIMS = { okuma: reading, sahne: life };   // disari, kosu, binis, hediye, timar, uyku: hareket.js · mektup: mektupfilm.js
export const PARCA = { bubble, heart, lampGlow, clamp01, ease, lerp };
export function drawAction(ctx, w, h, m, id, t, look, extra) {
  const f = ACTION_ANIMS[id]; if (!f) return false;
  f(ctx, w, h, m, t, look, extra); return true;
}
