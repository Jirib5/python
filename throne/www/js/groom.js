// At tımarı mini oyunu (ahır): dört adım, hepsi sürükleyerek ya da dokunarak oynanır.
//  1. Kaşağı: gövdedeki çamur lekelerini ovalayarak sök.
//  2. Fırça: kılın yönünde, yani kuyruğa doğru (sola) fırçala. Tersine fırçalarsan at huysuzlanır.
//  3. Yele: düğümleri yukarıdan aşağı tara. Yukarı çekersen canı yanar.
//  4. Toynak: parlayan toynağa basılı tut, içindeki taşı çıkar.
// Gönül çubuğu atın keyfini gösterir. Klavyeyle oynayan Enter ile adımı geçer, Esc ile bitirir.
// Sonuç: { quality 0–1, annoy, done: adımlar, skipped }.
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { ek } from "./ek.js";
import { birakilir } from "./birak.js";
import { R } from "./state.js";
import { paint } from "./art.js";
import { drawFlat } from "./flat.js";
import { sound, sfx } from "./audio.js";
import { azHareket, k01, yumusak } from "./canli.js";

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const E = (ctx, c, x, y, rx, ry, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, TAU); ctx.fill(); };

// Geniş ekranda ahırın iki yanı boş kalmasın: sahnenin kenarı aynalanır, köşeye doğru kararır
function yanlar(ctx, w, h, M) {
  const d = ctx.getTransform().a || 1, sag = M.ox + 1200 * M.s, yan = (x0, g, dx) => {
    if (g < 1) return; ctx.save(); ctx.translate(dx, 0); ctx.scale(-1, 1); ctx.drawImage(ctx.canvas, x0 * d, 0, g * d, h * d, -g, 0, g, h); ctx.restore();
    const G = ctx.createLinearGradient(dx, 0, dx + g, 0); G.addColorStop(dx ? 0 : 1, "rgba(20,8,6,0)"); G.addColorStop(dx ? 1 : 0, "rgba(20,8,6,.6)"); ctx.fillStyle = G; ctx.fillRect(dx, 0, g, h);
  };
  const sol = Math.max(0, Math.ceil(M.ox)); yan(sol, Math.min(sol, 500 * M.s), 0); const g = Math.max(0, w - Math.floor(sag)); yan(Math.floor(sag) - g, g, Math.floor(sag));
}
// Atın sahnedeki yeri: flat.js SC.ahir → flatHorse(ctx, 560, 690, 420)
const HX = 560, HY = 690, HS = 420;
const BODY = { x: HX, y: HY - HS * 0.62, rx: HS * 0.52, ry: HS * 0.19 };
const inBody = (x, y, k = 1) => ((x - BODY.x) / (BODY.rx * k)) ** 2 + ((y - BODY.y) / (BODY.ry * k)) ** 2 <= 1;
const PIVOT = [HX + HS * 0.36, HY - HS * 0.7];
// başın sallanışı flatHorse ile aynı formül: yele düğümleri başla birlikte oynasın
const nodAt = (t, extra) => Math.sin(t * 0.7) * 0.05 + (Math.sin(t * 0.23) > 0.85 ? 0.18 : 0) + extra;
const rot = ([x, y], a) => [PIVOT[0] + x * Math.cos(a) - y * Math.sin(a), PIVOT[1] + x * Math.sin(a) + y * Math.cos(a)];

const STEPS = [
  { id: "kasagi", name: _t("Kaşağı"), tip: _t("Çamurlu yerleri ovala: lekenin üstünde ileri geri sürükle.") },
  { id: "firca", name: _t("Fırça"), tip: _t("Kılın yönünde, kuyruğa doğru (sola) fırçala. Tersine fırçalama!") },
  { id: "yele", name: _t("Yele"), tip: _t("Düğümleri yukarıdan aşağı tara.") },
  { id: "toynak", name: _t("Toynak"), tip: _t("Parlayan toynağa basılı tut, taşı çıkar.") },
];

const shade2 = (hex, k) => { const n = parseInt(hex.slice(1), 16), c = v => Math.round(v * k); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
// Çamur sıçraması: girintili leke, aşağı süzülen damlalar, çevresinde serpinti; ovaladıkça küçülür
function mud(ctx, x, y, r, sd, a) {
  const q = 0.45 + 0.55 * a, n = 13, R0 = i => r * q * (0.72 + 0.36 * Math.abs(Math.sin(sd * 3.1 + i * 2.4)));
  ctx.save(); ctx.translate(x, y); ctx.scale(1.15, 0.8); ctx.globalAlpha = 0.35 + 0.6 * a;
  const blob = (k, col) => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i <= n; i++) { const a0 = i / n * TAU, a1 = (i + 0.5) / n * TAU, p = R0(i % n) * k, c = R0(i % n) * k * 1.12; i ? ctx.quadraticCurveTo(Math.cos(a1 - TAU / n) * c, Math.sin(a1 - TAU / n) * c, Math.cos(a0) * p, Math.sin(a0) * p) : ctx.moveTo(p, 0); } ctx.fill(); };
  for (const [dx, l] of [[-0.45, 0.9], [0.1, 1.35], [0.5, 0.7]]) { ctx.strokeStyle = "#5c4022"; ctx.lineCap = "round"; ctx.lineWidth = r * 0.2 * q; ctx.beginPath(); ctx.moveTo(dx * r, 0); ctx.lineTo(dx * r * 1.05, l * r * q * 1.3); ctx.stroke(); }
  blob(1, "#5c4022"); blob(0.74, "#735230"); ctx.fillStyle = "rgba(170,136,88,.55)"; ctx.beginPath(); ctx.ellipse(-r * 0.22 * q, -r * 0.24 * q, r * 0.26 * q, r * 0.13 * q, -0.4, 0, TAU); ctx.fill();
  ctx.fillStyle = "#5c4022"; for (let i = 0; i < 8; i++) { const b = sd + i * 2.1, d = r * (1.25 + (i % 3) * 0.28); ctx.beginPath(); ctx.arc(Math.cos(b) * d, Math.sin(b) * d, r * (0.06 + (i % 3) * 0.04), 0, TAU); ctx.fill(); }
  ctx.restore();
}
export function groomHorse(cv, o = {}) {
  const { m = 600, horse = {}, name = _t("At"), bond = 30, onEvent = () => {} } = o;
  // çamur: gövdede 6, bacaklarda 2 leke
  const spots = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + Math.random() * 0.5, k = 0.35 + Math.random() * 0.45;
    spots.push({ x: BODY.x + Math.cos(a) * BODY.rx * k, y: BODY.y + Math.sin(a) * BODY.ry * k * 0.9, r: 17 + Math.random() * 9, hp: 1, seed: Math.random() * 9 });
  }
  spots.push({ x: HX - HS * 0.36, y: HY - HS * 0.3, r: 13, hp: 1, seed: 3, leg: 1 }, { x: HX + HS * 0.39, y: HY - HS * 0.22, r: 13, hp: 1, seed: 7, leg: 1 });
  // yele düğümleri (baş koordinatlarında)
  const knots = [[0.115, -0.3], [-0.01, -0.215], [-0.13, -0.12]].map(([x, y]) => ({ lx: HS * x, ly: HS * y, hp: 1 }));
  const hooves = [-0.36, 0.3, -0.27, 0.39].map(lx => ({ x: HX + HS * lx, y: HY - HS * 0.03, done: false, hold: 0 }));
  const order = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
  const st = {
    step: 0, t: 0, shine: 0, gonul: clamp(45 + bond / 4, 40, 70), annoy: 0, annoyAcc: 0, toss: 0,
    msgs: [], dust: [], sparks: [], done: [false, false, false, false], skipped: 0, idle: 0,
    ptr: null, down: false, hoofIdx: 0, kam: { x: 615, y: 450, k: 1 }, vurus: 0, vurusAt: 0, krit: 0, kalp: [], okAt: -9, sinek: null, sinekT: 6 + Math.random() * 4, finished: false, endAt: 0, result: null,
  };
  let raf = 0, last = performance.now(), M = null, W = 0, H = 0;
  const say = (text, col = "#F4E7CC") => { st.msgs.push({ text, col, at: st.t }); if (st.msgs.length > 3) st.msgs.shift(); };
  const cur = () => STEPS[st.step] ? STEPS[st.step].id : null;
  const knotPos = k => rot([k.lx, k.ly], nodAt(st.t + st.t0, -st.toss));
  const gonul = d => { st.gonul = clamp(st.gonul + d, 0, 100); };
  function annoyed(text) {
    st.annoy++; st.toss = 0.28; gonul(-9); say(text, "#E39A8A"); onEvent("annoy");
  }
  function progress() {
    const s = cur();
    if (s === "kasagi") return 1 - spots.reduce((a, p) => a + Math.max(0, p.hp), 0) / spots.length;
    if (s === "firca") return st.shine;
    if (s === "yele") return 1 - knots.reduce((a, k) => a + Math.max(0, k.hp), 0) / knots.length;
    if (s === "toynak") return hooves.filter(h => h.done).length / 4;
    return 1;
  }
  function finish() {
    if (st.finished) return;
    st.finished = true; st.endAt = performance.now();
    const doneN = st.done.filter(Boolean).length;
    const quality = clamp(0.62 * (doneN / 4) + 0.38 * (st.gonul / 100) - st.annoy * 0.03, 0, 1);
    st.result = { quality, annoy: st.annoy, done: [...st.done], skipped: st.skipped, krit: st.krit, gonul: Math.round(st.gonul) };
    onEvent("done");
  }
  function nextStep(skipped) {
    if (skipped) { st.skipped++; gonul(-3); }
    st.done[st.step] = !skipped;
    if (!skipped) { onEvent("step"); gonul(4); say(_t`${STEPS[st.step].name} tamam!`, "#BFE3A0"); }
    st.step++; st.idle = 0;
    if (st.step >= STEPS.length) finish();
    else say(STEPS[st.step].tip, "#E8C27A");
  }

  // ---------- sürükleme: sanal sahne koordinatlarında
  const toV = (px, py) => M ? [(px - M.ox) / M.s, (py - M.oy) / M.s] : [0, 0];
  function drag(x0, y0, x1, y1) {
    const s = cur(), dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy);
    if (!d) return;
    if (s === "kasagi") {
      for (const p of spots) {
        if (p.hp <= 0 || Math.hypot(x1 - p.x, y1 - p.y) > p.r + 16) continue;
        p.hp -= d / 150; st.idle = 0;
        if (Math.random() < 0.4) st.dust.push({ x: x1, y: y1, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 40, life: 0.7, col: "#7a5a32" });
        if (p.hp <= 0) { gonul(2.5); onEvent("clean"); for (let i = 0; i < 7; i++) st.dust.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 140, vy: -40 - Math.random() * 80, life: 0.9, col: "#8a6a3a" }); }
      }
      if (spots.every(p => p.hp <= 0)) nextStep(false);
    } else if (s === "firca") {
      if (!inBody(x1, y1, 1.08)) return;
      if (dx < -1) {
        st.shine = Math.min(1, st.shine + -dx / 2400); st.idle = 0; st.annoyAcc = Math.max(0, st.annoyAcc - d * 0.5);
        gonul(-dx / 600);
        // tek nefeste baştan kuyruğa: kritik fırça
        if (!st.vurus) st.vurusAt = st.t;
        if (st.vurus >= 0 && (st.vurus -= dx) > 300) { st.vurus = -1; if (st.t - st.vurusAt < 1.6) kritik(x1, y1, _t("Tek nefeste!"), () => { st.shine = Math.min(1, st.shine + 0.12); }); }
        if (Math.random() < 0.35) st.sparks.push({ x: x1, y: y1 + (Math.random() - 0.5) * 20, life: 0.8 });
        if (st.shine >= 1) nextStep(false);
      } else if (dx > 2 && Math.abs(dx) > Math.abs(dy)) {
        st.annoyAcc += dx; st.vurus = 0;
        if (st.annoyAcc > 300) { st.annoyAcc = 0; annoyed(_t("Kılın tersine fırçaladın! ") + name + _t(" huysuzca kişniyor.")); }
      }
    } else if (s === "yele") {
      for (const k of knots) {
        if (k.hp <= 0) continue;
        const [kx, ky] = knotPos(k);
        if (Math.hypot(x1 - kx, y1 - ky) > 34) continue;
        if (dy > 1) { k.hp -= dy / 110; st.idle = 0; if (k.hp >= 0.99 - dy / 110) k.t = st.t; if (k.hp <= 0) { if (st.t - (k.t || 0) < 0.55) kritik(kx, ky, _t("Bir çekişte!")); gonul(4); onEvent("clean"); say(_t("Bir düğüm çözüldü."), "#BFE3A0"); } }
        else if (dy < -2) { st.annoyAcc += -dy; if (st.annoyAcc > 110) { st.annoyAcc = 0; annoyed(_t("Yeleyi yukarı çektin; canı yandı!")); } }
      }
      if (knots.every(k => k.hp <= 0)) nextStep(false);
    }
  }
  function kritik(x, y, yazi, f) {
    st.krit++; st.kritAt = st.t; st.kritP = [x, y]; st.kritY = yazi; gonul(4); f && f(); sfx("altin"); titre(25);
    for (let i = 0; i < 16; i++) st.sparks.push({ x: x + (Math.random() - 0.5) * 190, y: y + (Math.random() - 0.5) * 70, life: 0.6 + Math.random() * 0.5 });
  }
  const basYeri = () => rot([HS * 0.31, -HS * 0.25], nodAt(st.t + st.t0, -st.toss));
  function press(x, y) {
    st.vurus = 0;
    // sinek: dokun, kaçsın
    if (st.sinek && !st.sinek.kac && Math.hypot(x - st.sinek.x, y - st.sinek.y) < 48) { st.sinek.kac = st.t; gonul(4); sound("tap"); say(_t("Sinek kaçtı."), "#BFE3A0"); return; }
    // alnını okşa
    const [bx, by] = basYeri();
    if (cur() !== "yele" && Math.hypot(x - bx, y - by) < 62 && st.t - st.okAt > 3) { st.okAt = st.t; gonul(5); sound("nefes"); say(_t`${name} başını sana yasladı.`, "#F4C6B4"); for (let i = 0; i < 5; i++) st.kalp.push({ x: bx + (Math.random() - 0.5) * 60, y: by - 30, g: i, t: st.t + i * 0.12 }); return; }
    if (cur() !== "toynak") return;
    const h = hooves[order[st.hoofIdx]];
    const near = hooves.find(q => Math.hypot(x - q.x, y - (q.y - 20)) < 46);
    if (near && near !== h && !near.done) say(_t("Önce parlayan toynak."), "#CDB894");
  }

  return new Promise(coz => {
    const resolve = birakilir(coz, () => { cleanup(); });
    R.hold = true; document.body.classList.add("mg-yazisiz");
    st.t0 = performance.now() / 1000;
    say(STEPS[0].tip, "#E8C27A");
    const prevTouch = cv.style.touchAction; cv.style.touchAction = "none";

    function update(dt) {
      st.t += dt; st.idle += dt;
      st.toss = Math.max(0, st.toss - dt * 0.6);
      for (const p of st.dust) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt; }
      st.dust = st.dust.filter(p => p.life > 0);
      for (const p of st.sparks) p.life -= dt;
      st.sparks = st.sparks.filter(p => p.life > 0);
      st.kalp = st.kalp.filter(q => st.t - q.t < 1.5);
      if (st.finished) return;
      // sinek konar; kovulmazsa at silkinir
      if (st.sinek) { const q = st.sinek; if (q.kac ? st.t - q.kac > 0.7 : false) { st.sinek = null; st.sinekT = 9 + Math.random() * 6; } else if (!q.kac && st.t - q.at > 5.5) { q.kac = st.t; st.toss = 0.24; gonul(-5); sound("nefes"); say(_t("Sinek ısırdı!"), "#E39A8A"); } }
      else if ((st.sinekT -= dt) < 0 && st.step < 3) { const a = Math.random() * 2 - 1; st.sinek = { x: BODY.x + a * BODY.rx * 0.62, y: BODY.y - BODY.ry * 0.35, at: st.t, kac: 0 }; sound("tik"); }
      // toynak: basılı tutunca dolar
      if (cur() === "toynak") {
        const h = hooves[order[st.hoofIdx]];
        const on = st.down && st.ptr && Math.hypot(st.ptr[0] - h.x, st.ptr[1] - (h.y - 20)) < 52;
        h.hold = on ? h.hold + dt : Math.max(0, h.hold - dt * 0.8);
        if (on) st.idle = 0;
        if (h.hold >= 0.8) {
          h.done = true; gonul(3); onEvent("hoof");
          for (let i = 0; i < 5; i++) st.dust.push({ x: h.x, y: h.y - 10, vx: (Math.random() - 0.5) * 120, vy: -90 - Math.random() * 60, life: 0.8, col: i ? "#6a5a48" : "#9a9a92" });
          say([_t("Toynaktan bir çakıl fırladı."), _t("Toynak tertemiz."), _t("Nalın arası temizlendi."), _t("Son toynak da tamam.")][st.hoofIdx], "#BFE3A0");
          st.hoofIdx++;
          if (st.hoofIdx >= 4) nextStep(false);
        }
      }
      // takılan oyuncuya ipucu
      if (st.idle > 9) { st.idle = 0; say(_t("İpucu: ") + STEPS[st.step].tip, "#CDB894"); }
    }

    // tüyün üstünde kurumuş toz ve çamur (gövdenin siluetiyle kırpılır)
    const coatDirt = (c, hs) => {
      const dull = cur() === "kasagi" ? 1 : cur() === "firca" ? 1 - st.shine : 0;
      if (dull > 0) for (let i = 0; i < 420; i++) { const u = ((i * 0.6180339) % 1), v = ((i * 0.7548776) % 1), x = (-0.5 + u * 1.36) * hs, y = (-1.12 + v * 0.7) * hs; if (i % 9 === 0) { const g = c.createRadialGradient(x, y, 2, x, y, 46); g.addColorStop(0, `rgba(140,112,74,${0.3 * dull})`); g.addColorStop(1, "rgba(140,112,74,0)"); c.fillStyle = g; c.fillRect(x - 46, y - 46, 92, 92); } else { c.strokeStyle = `rgba(112,88,56,${0.4 * dull})`; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 7, y + 3); c.stroke(); } }
      if (st.step === 0) for (const p of spots) if (!p.leg && p.hp > 0) mud(c, p.x - HX, p.y - HY, p.r * 1.25, p.seed, clamp(p.hp, 0, 1));
    };
    function draw(ctx, w, h) {
      W = w; H = h;
      // atı üst şeridin altındaki alana sığdır: at kutusu x 285–945, y 200–700
      const top = Math.max(12, Math.min(17, w * 0.032)) * 3.4;
      const base = Math.max(w / 1200, h / 800), want = Math.min(w * 0.94 / 660, (h - top) * 0.92 / 500);
      // kamera adımın yapıldığı yere yaklaşır
      const az = azHareket(), hf0 = cur() === "toynak" ? hooves[order[st.hoofIdx]] : null, he = az || st.finished ? [615, 450, 1] : { kasagi: [590, 460, 1.06], firca: [570, 455, 1.12], yele: [PIVOT[0] + 10, PIVOT[1] - 10, 1.45], toynak: [hf0 ? 600 + (hf0.x - 600) * 0.6 : 600, 590, 1.35] }[cur()] || [615, 450, 1];
      const kd = az ? 1 : 0.06; st.kam.x += (he[0] - st.kam.x) * kd; st.kam.y += (he[1] - st.kam.y) * kd; st.kam.k += (he[2] - st.kam.k) * kd;
      const zoom = Math.max(0.7, want / base) * st.kam.k, s = base * zoom;
      const ox = w / 2 - st.kam.x * s, oy = top + (h - top) / 2 - st.kam.y * s;
      const fx = Math.abs(w - 1200 * s) < 0.5 ? 0.5 : ox / (w - 1200 * s), fy = Math.abs(h - 800 * s) < 0.5 ? 0.5 : oy / (h - 800 * s);
      // sahnenin dışında kalan yer: duvar ve saman
      ctx.fillStyle = "#8a5a34"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#c9a65a"; ctx.fillRect(0, oy + 560 * s, w, h);
      const t = st.t0 + st.t;
      M = drawFlat(ctx, w, h, m, "ahir", { zoom, fx, fy, t, quiet: true, noTalk: true, eat: -st.toss, horse: { ...horse, overlay: coatDirt } });
      if (!M) return;
      yanlar(ctx, w, h, M);
      ctx.save(); ctx.translate(M.ox, M.oy); ctx.scale(M.s, M.s);
      // parlaklık: fırçanın bıraktığı ışıltı
      const gloss = cur() === "firca" ? st.shine : st.step > 1 ? 1 : 0;
      if (gloss > 0) {
        ctx.save(); ctx.translate(BODY.x - 6, BODY.y - BODY.ry * 0.42); ctx.scale(1, 0.24);
        for (const [dx, r, k] of [[-BODY.rx * 0.42, BODY.rx * 0.42, 0.34], [BODY.rx * 0.3, BODY.rx * 0.5, 0.26]]) { const g = ctx.createRadialGradient(dx, 0, 4, dx, 0, r); g.addColorStop(0, `rgba(255,244,214,${k * gloss})`); g.addColorStop(1, "rgba(255,244,214,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, 0, r, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
      if (st.step === 0) for (const p of spots) if (p.leg && p.hp > 0) mud(ctx, p.x, p.y, p.r, p.seed, clamp(p.hp, 0, 1));
      // yele düğümleri
      for (const k of knots) {
        if (k.hp <= 0) continue;
        const [kx, ky] = knotPos(k), a = clamp(k.hp, 0, 1);
        // birbirine dolanmış yele tutamı: kıl burguları, arasında saman
        const mc = horse.mane || "#8a8274"; ctx.save(); ctx.translate(kx, ky); ctx.rotate(0.9); ctx.globalAlpha = 0.35 + 0.65 * a; ctx.lineCap = "round";
        for (let i = 0; i < 9; i++) { ctx.strokeStyle = i % 2 ? shade2(mc, 0.62) : shade2(mc, 0.85); ctx.lineWidth = 3.2; const q = i - 4; ctx.beginPath(); ctx.moveTo(q * 1.6, -17); ctx.bezierCurveTo(q * -3.2, -6, q * 3.6, 4, q * 2.2 * (1 + (1 - a)), 20 + (i % 3) * 5); ctx.stroke(); }
        ctx.strokeStyle = "#d9b860"; ctx.lineWidth = 2; for (const [u, v, r] of [[-8, -3, 0.6], [5, 6, -0.7], [-2, 12, 0.2]]) { ctx.beginPath(); ctx.moveTo(u, v); ctx.lineTo(u + Math.cos(r) * 13, v + Math.sin(r) * 13); ctx.stroke(); } ctx.restore();
        if (cur() === "yele") { ctx.strokeStyle = `rgba(232,194,122,${0.5 + 0.4 * Math.sin(st.t * 5)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(kx, ky, 24, 0, TAU); ctx.stroke(); }
      }
      // toynaklar: çamurlu olanlar, parlayan sıradaki
      hooves.forEach((hf, i) => {
        if (!hf.done && st.step <= 3) E(ctx, "rgba(90,64,34,.75)", hf.x, hf.y - 6, 22, 12);
        if (cur() === "toynak" && order[st.hoofIdx] === i) {
          const pulse = 0.5 + 0.5 * Math.sin(st.t * 6);
          ctx.strokeStyle = `rgba(232,194,122,${0.55 + 0.4 * pulse})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hf.x, hf.y - 20, 40 + pulse * 6, 0, TAU); ctx.stroke();
          if (hf.hold > 0) { ctx.strokeStyle = "#BFE3A0"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(hf.x, hf.y - 20, 30, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(hf.hold / 0.8, 0, 1)); ctx.stroke(); }
        }
      });
      // fırça yönü oku
      if (false && cur() === "firca" && st.shine < 0.25) {   // ok işaretleri kaldırıldı; adım adı ve ipucu yeterli
        const k = (st.t * 0.6) % 1, ax = BODY.x + BODY.rx * 0.5 - k * BODY.rx, ay = BODY.y - 6;
        ctx.globalAlpha = Math.sin(k * Math.PI) * 0.8; ctx.strokeStyle = "#fff3d0"; ctx.lineWidth = 7; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(ax + 60, ay); ctx.lineTo(ax, ay); ctx.moveTo(ax + 18, ay - 16); ctx.lineTo(ax, ay); ctx.lineTo(ax + 18, ay + 16); ctx.stroke(); ctx.globalAlpha = 1;
      }
      for (const p of st.dust) E(ctx, p.col, p.x, p.y, 4, 3);
      for (const p of st.sparks) { ctx.globalAlpha = p.life; E(ctx, "#fff6dc", p.x, p.y, 3, 3); ctx.globalAlpha = 1; }
      // bitince at pırıldar: ışık gövdeden geçer
      if (st.finished && st.result.quality > 0.45) { const u = k01((performance.now() - st.endAt) / 1100); ctx.save(); ctx.beginPath(); ctx.ellipse(BODY.x, BODY.y, BODY.rx * 0.9, BODY.ry * 0.86, 0, 0, TAU); ctx.clip(); const lx = BODY.x - BODY.rx + BODY.rx * 2 * yumusak(u), g = ctx.createLinearGradient(lx - 70, 0, lx + 70, 0); g.addColorStop(0, "rgba(255,250,225,0)"); g.addColorStop(0.5, `rgba(255,250,225,${0.6 * (1 - u)})`); g.addColorStop(1, "rgba(255,250,225,0)"); ctx.fillStyle = g; ctx.fillRect(BODY.x - BODY.rx, BODY.y - BODY.ry, BODY.rx * 2, BODY.ry * 2); ctx.restore(); }
      // okşanacak alın: kısa bir göz kırpma
      if (st.step === 0 && st.okAt < 0 && st.t > 3 && st.t < 9) { const [bx, by] = basYeri(), k = (st.t * 0.8) % 1; ctx.strokeStyle = `rgba(255,214,190,${0.8 * (1 - k)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bx, by, 20 + k * 34, 0, TAU); ctx.stroke(); }
      if (st.sinek) { const q = st.sinek, u = q.kac ? (st.t - q.kac) / 0.7 : 0, gel = q.kac ? 0 : 1 - k01((st.t - q.at) / 0.8), X = q.x + u * 260 + gel * 220 + Math.sin(st.t * 23) * (gel + u) * 16, Y = q.y - u * 240 - gel * 160 + Math.cos(st.t * 19) * (gel + u) * 16, kn = Math.sin(st.t * 90) * 3; if (!q.kac && !gel) { ctx.strokeStyle = `rgba(255,120,90,${0.4 + 0.4 * Math.sin(st.t * 8)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y, 26, 0, TAU); ctx.stroke(); } ctx.globalAlpha = 1 - u; E(ctx, "rgba(235,240,250,.8)", X - 5, Y - 7 + kn, 9, 4, -0.7); E(ctx, "rgba(235,240,250,.8)", X + 5, Y - 7 - kn, 9, 4, 0.7); E(ctx, "#1c1812", X, Y, 9, 6); E(ctx, "#8a2418", X + 8, Y - 1, 3.4, 3.4); ctx.globalAlpha = 1; }
      for (const q of st.kalp) { const u = (st.t - q.t) / 1.5; if (u < 0) continue; ctx.save(); ctx.translate(q.x + Math.sin(u * 6 + q.g) * 12, q.y - u * 90); ctx.scale(0.7 + 0.5 * k01(u * 5), 0.7 + 0.5 * k01(u * 5)); ctx.globalAlpha = 1 - u; ctx.fillStyle = "#e0485a"; ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-20, -2, -11, -17, 0, -6); ctx.bezierCurveTo(11, -17, 20, -2, 0, 12); ctx.fill(); ctx.restore(); }
      // elindeki alet
      if (st.ptr && !st.finished) tool(ctx, cur(), st.ptr[0], st.ptr[1], st.down);
      ctx.restore();
      hud(ctx, w, h);
    }

    function tool(ctx, s, x, y, down) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(down ? -0.15 : -0.35);
      if (s === "kasagi") { ctx.fillStyle = "#6a4a2a"; ctx.fillRect(-6, 8, 12, 34); ctx.strokeStyle = "#b8b8b0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 22, 12, 0, 0, TAU); ctx.stroke(); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 7, -6); ctx.lineTo(i * 7, 6); ctx.stroke(); } }
      else if (s === "firca") { ctx.fillStyle = "#7a4a26"; ctx.fillRect(-26, -10, 52, 16); ctx.fillStyle = "#3a2a1a"; for (let i = 0; i < 9; i++) ctx.fillRect(-24 + i * 6, 6, 3, 10); }
      else if (s === "yele") { ctx.fillStyle = "#e8dcc0"; ctx.fillRect(-24, -6, 48, 9); for (let i = 0; i < 11; i++) ctx.fillRect(-23 + i * 4.4, 3, 2, 12); }
      else if (s === "toynak") { ctx.strokeStyle = "#9aa0a8"; ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(0, -6); ctx.quadraticCurveTo(0, -16, -10, -14); ctx.stroke(); ctx.fillStyle = "#6a4a2a"; ctx.fillRect(-5, 20, 10, 24); }
      ctx.restore();
    }

    // ---------- ekran üstü: adım, gönül, mesajlar, "Adımı geç" düğmesi
    const skipBox = () => { const fs = Math.max(12, Math.min(16, W * 0.03)); const bw = fs * 7.4, bh = fs * 2.2; return { x: W - bw - 10, y: H - bh - 10, w: bw, h: bh, fs }; };
    function hud(ctx, w, h) {
      const fs = Math.max(12, Math.min(17, w * 0.032));
      ctx.save();
      ctx.fillStyle = "rgba(20,12,8,.62)"; ctx.fillRect(0, 0, w, fs * 3.4);
      ctx.font = _t`600 ${Math.round(fs)}px Spectral, Georgia, serif`; ctx.fillStyle = "#E8C27A"; ctx.textBaseline = "middle"; ctx.textAlign = "left";
      const s = STEPS[Math.min(st.step, 3)];
      ctx.fillText(st.finished ? _t("Tımar bitti") : (st.step + 1) + "/4 · " + s.name, 12, fs * 1.05);
      // adım ilerlemesi
      const pw = Math.min(w * 0.34, 220), px = 12, py = fs * 2.1;
      ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(px, py, pw, fs * 0.5);
      ctx.fillStyle = "#BFE3A0"; ctx.fillRect(px, py, pw * (st.finished ? 1 : clamp(progress(), 0, 1)), fs * 0.5);
      // gönül
      ctx.textAlign = "right"; ctx.fillStyle = "#F4E7CC"; ctx.font = _t`500 ${Math.round(fs * 0.85)}px Spectral, Georgia, serif`;
      ctx.fillText(_t`${ek(name, "in")} gönlü`, w - 12, fs * 1.05);
      const gw = Math.min(w * 0.3, 180);
      ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(w - 12 - gw, py, gw, fs * 0.5);
      ctx.fillStyle = st.gonul >= 60 ? "#E8C27A" : st.gonul >= 35 ? "#CDB894" : "#D9695A"; ctx.fillRect(w - 12 - gw, py, gw * st.gonul / 100, fs * 0.5);
      const ku = st.t - (st.kritAt ?? -9); if (ku < 1.1) { const b = Math.min(h * 0.13, w * 0.1) * (1 + 0.5 * (1 - k01(ku * 6))); ctx.save(); ctx.textAlign = "center"; ctx.globalAlpha = Math.min(1, (1.1 - ku) * 3); ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(20,8,4,.85)"; ctx.fillStyle = "#ffe06a"; for (const [q, y, f] of [[_t("KRİTİK!"), 0.44, b], [st.kritY, 0.44, b * 0.45]]) { ctx.font = `700 ${f}px "Cormorant Garamond",Georgia,serif`; ctx.lineWidth = f * 0.16; const yy = h * y + (f < b ? b * 0.75 : 0); ctx.strokeText(q, w / 2, yy); ctx.fillText(q, w / 2, yy); } ctx.restore(); }
      // mesajlar
      ctx.textAlign = "center"; ctx.font = _t`italic ${Math.round(fs)}px Spectral, Georgia, serif`;
      st.msgs.filter(q => st.t - q.at < 4).slice(-1).forEach((q, i, arr) => {
        const a = clamp(4 - (st.t - q.at), 0, 1), y = fs * 4.6 + (arr.length - 1 - i) * fs * 1.5;
        ctx.globalAlpha = a; ctx.fillStyle = "rgba(20,12,8,.55)"; const tw = ctx.measureText(q.text).width;
        ctx.fillRect(w / 2 - tw / 2 - 10, y - fs * 0.75, tw + 20, fs * 1.5); ctx.fillStyle = q.col; ctx.fillText(q.text, w / 2, y);
      });
      ctx.globalAlpha = 1;
      if (!st.finished) {
        const b = skipBox();
        ctx.fillStyle = "rgba(20,12,8,.7)"; ctx.strokeStyle = "rgba(232,194,122,.6)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(b.x, b.y, b.w, b.h, 8) : ctx.rect(b.x, b.y, b.w, b.h); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#E8C27A"; ctx.font = _t`500 ${Math.round(b.fs)}px Spectral, Georgia, serif`; ctx.fillText(_t("Adımı geç ›"), b.x + b.w / 2, b.y + b.h / 2);
      } else {
        const q = st.result.quality, stars = q >= 0.9 ? 4 : q >= 0.7 ? 3 : q >= 0.45 ? 2 : 1;
        ctx.fillStyle = "rgba(20,12,8,.6)"; ctx.fillRect(0, h / 2 - fs * 2.4, w, fs * 4.4);
        ctx.font = _t`600 ${Math.round(fs * 1.7)}px Spectral, Georgia, serif`; ctx.fillStyle = "#E8C27A";
        ctx.fillText("★".repeat(stars) + "☆".repeat(4 - stars), w / 2, h / 2 - fs * 0.7);
        ctx.font = _t`italic ${Math.round(fs)}px Spectral, Georgia, serif`; ctx.fillStyle = "#F4E7CC";
        ctx.fillText(q >= 0.9 ? name + _t(" ayna gibi parlıyor!") : q >= 0.7 ? name + _t(" tertemiz.") : q >= 0.45 ? _t("Fena değil; biraz aceleye geldi.") : _t("Yarım kalan bir tımar."), w / 2, h / 2 + fs * 0.9);
      }
      ctx.restore();
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      update(dt);
      paint(cv, draw);
      if (!st.finished || performance.now() - st.endAt < 1700) raf = requestAnimationFrame(frame);
      else { cleanup(); resolve(st.result); }
    }
    // ---------- girdi
    const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let pid = null, lastV = null;
    const onDown = e => {
      e.preventDefault();
      if (st.finished) return;
      const [px, py] = local(e), b = skipBox();
      if (px >= b.x - 14 && px <= b.x + b.w + 10 && py >= b.y - 14 && py <= b.y + b.h + 10) { nextStep(true); return; }   // parmak için geniş dokunma alanı
      pid = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      st.down = true; lastV = toV(px, py); st.ptr = lastV; press(...lastV);
    };
    const onMove = e => {
      const [px, py] = local(e), v = toV(px, py);
      st.ptr = v;
      if (st.down && e.pointerId === pid && lastV && !st.finished) drag(lastV[0], lastV[1], v[0], v[1]);
      lastV = v;
    };
    const onUp = e => { if (e.pointerId === pid) { st.down = false; pid = null; } };
    const onLeave = () => { if (!st.down) st.ptr = null; };
    const onKey = e => {
      if (e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); if (!st.finished) nextStep(true); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); while (!st.finished) nextStep(true); }
    };
    function cleanup() {
      cancelAnimationFrame(raf);
      cv.removeEventListener("pointerdown", onDown); cv.removeEventListener("pointermove", onMove); cv.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointercancel", onUp); cv.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("keydown", onKey, true);
      cv.style.touchAction = prevTouch; R.hold = false; document.body.classList.remove("mg-yazisiz");
      if (typeof window !== "undefined" && window.__groom && window.__groom.st === st) window.__groom = null;
    }
    cv.addEventListener("pointerdown", onDown); cv.addEventListener("pointermove", onMove); cv.addEventListener("pointerup", onUp);
    cv.addEventListener("pointercancel", onUp); cv.addEventListener("pointerleave", onLeave);
    window.addEventListener("keydown", onKey, true);
    // test kancası: sahne koordinatını ekrana çevir, adımları sırayla oyna
    if (typeof window !== "undefined") window.__groom = {
      st, spots, knots, hooves, order, BODY,
      toScreen: (x, y) => M ? M.P(x, y) : [0, 0],
      knotScreen: i => M ? M.P(...knotPos(knots[i])) : [0, 0],
      drag: (x0, y0, x1, y1) => drag(x0, y0, x1, y1),
      holdHoof: () => { const h = hooves[order[st.hoofIdx]]; st.down = true; st.ptr = [h.x, h.y - 20]; },
      release: () => { st.down = false; },
    };
    raf = requestAnimationFrame(frame);
  });
}
