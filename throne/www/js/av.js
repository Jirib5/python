// Av: Kütahya korusunda, Murat Dağı'nın eteğinde. Çalılardan, sazlıktan, gökten kısa süre av çıkar;
// dokunduğun yere ok gider. Tavşan, keklik, ördek, tilki, ceylan, turna, yaban domuzu (iki ok ister).
// Çobanın keçisine ya da yoldan geçen köylüye ok atma: puan ve itibar götürür.
// Sonuç bir Promise ile döner: { score, bag, bad, shots, hits, best }.
import { _t, isEN } from "./i18n.js";
import { R, hooks } from "./state.js";
import { paint } from "./art.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); ctx.fill(); };
const rnd = (a, b) => a + Math.random() * (b - a);

// Avlar: puan, boy (Z'ye oranla), ömür (sn), nereden çıktığı
export const GAME = {
  tavsan: { name: _t("Tavşan"), pts: 10, size: 0.07, life: 1.25, from: "bush", w: 5 },
  keklik: { name: _t("Keklik"), pts: 15, size: 0.05, life: 1.5, from: "grass", w: 4 },
  ordek:  { name: _t("Yaban ördeği"), pts: 15, size: 0.055, life: 1.7, from: "reeds", w: 3 },
  tilki:  { name: _t("Tilki"), pts: 20, size: 0.08, life: 1.3, from: "dash", w: 2.5 },
  ceylan: { name: _t("Ceylan"), pts: 30, size: 0.075, life: 2.2, from: "run", w: 1.6 },
  turna:  { name: _t("Turna"), pts: 25, size: 0.06, life: 3.4, from: "sky", w: 1.4 },
  domuz:  { name: _t("Yaban domuzu"), pts: 40, size: 0.11, life: 2.0, from: "charge", w: 1, hp: 2 },
  keci:   { name: _t("Çobanın keçisi"), pts: -15, size: 0.075, life: 1.4, from: "bush", w: 1.2, bad: true },
  koylu:  { name: _t("Köylü kadın"), pts: -30, size: 0.16, life: 3.6, from: "path", w: 0.8, bad: true },
};

export function hunt(cv, { skill = 10, arrows = 14, secs = 40 } = {}) {
  return new Promise(resolve => {
    R.hold = true;
    const lifeMul = 1 + Math.min(0.6, skill / 90);          // gözü keskin olana av biraz daha uzun görünür
    const t0 = performance.now();
    const live = [], fx = [], bag = {};
    let left = arrows, score = 0, combo = 0, bad = 0, shots = 0, hits = 0, done = false, raf = 0, nextAt = t0 + 900, endAt = 0;
    let W = 1, H = 1, Z = 1;
    const BUSH = [[0.13, 0.84], [0.42, 0.9], [0.64, 0.82], [0.9, 0.9]];

    function spawn(now) {
      const pool = Object.entries(GAME).filter(([id]) => !(id === "koylu" && live.some(a => a.id === "koylu")));
      let sum = pool.reduce((s, [, g]) => s + g.w, 0), r = Math.random() * sum, id = pool[0][0];
      for (const [k, g] of pool) { r -= g.w; if (r <= 0) { id = k; break; } }
      const g = GAME[id], a = { id, g, at: now, life: g.life * lifeMul * 1000, hp: g.hp || 1, dir: Math.random() < 0.5 ? 1 : -1, dead: 0 };
      if (g.from === "bush" || g.from === "dash") { const b = BUSH[Math.floor(Math.random() * BUSH.length)]; a.bx = b[0]; a.by = b[1]; a.b2 = BUSH[(BUSH.indexOf(b) + 1 + Math.floor(Math.random() * 2)) % BUSH.length]; }
      if (g.from === "grass") { a.x0 = rnd(0.2, 0.8); a.y0 = rnd(0.72, 0.88); }
      if (g.from === "sky") a.y0 = rnd(0.1, 0.24);
      if (g.from === "run") a.y0 = rnd(0.55, 0.6);
      if (g.from === "charge") a.x0 = rnd(0.3, 0.7);
      live.push(a);
    }
    // her avın o anki yeri ve boyu (piksel); k: 0..1 ömür
    function pos(a, now) {
      const k = Math.min(1, (now - a.at) / a.life), s = a.g.size * Z * (Z < 420 ? 1.45 : 1.15), g = a.g;
      let x, y, sc = 1, hide = 0;
      if (g.from === "bush") { const up = Math.sin(Math.min(1, k * 1.1) * Math.PI); x = a.bx * W + a.dir * s * 0.4; y = a.by * H - up * s * 0.9; hide = 1; }
      else if (g.from === "dash") { const q = k; x = (a.bx + (a.b2[0] - a.bx) * q) * W; y = (a.by + (a.b2[1] - a.by) * q) * H - Math.abs(Math.sin(q * Math.PI * 5)) * s * 0.25 - s * 0.2; a.face = a.b2[0] > a.bx ? 1 : -1; }
      else if (g.from === "grass") { x = (a.x0 + a.dir * k * 0.45) * W; y = (a.y0 - k * 0.7) * H; a.face = a.dir; }
      else if (g.from === "reeds") { x = (0.86 - k * 0.55) * W; y = (0.66 - k * 0.6) * H; a.face = -1; }
      else if (g.from === "sky") { x = (a.dir > 0 ? -0.08 + k * 1.16 : 1.08 - k * 1.16) * W; y = a.y0 * H + Math.sin(k * 6) * s * 0.2; a.face = a.dir; }
      else if (g.from === "run") { x = (a.dir > 0 ? -0.08 + k * 1.16 : 1.08 - k * 1.16) * W; y = a.y0 * H - Math.abs(Math.sin(k * Math.PI * 7)) * s * 0.5; a.face = a.dir; }
      else if (g.from === "charge") { sc = 0.5 + k * 1.1; x = (a.x0 + Math.sin(k * 7) * 0.03) * W; y = (0.52 + k * 0.4) * H; a.face = a.x0 > 0.5 ? -1 : 1; }
      else if (g.from === "path") { x = (a.dir > 0 ? -0.06 + k * 1.12 : 1.06 - k * 1.12) * W; y = 0.6 * H; a.face = a.dir; sc = 0.75; }
      return { x, y, s: s * sc, k, hide };
    }

    function shoot(px, py, now) {
      if (done || left <= 0) return;
      left--; shots++;
      hooks.sound("bow");
      fx.push({ kind: "arrow", x: px, y: py, at: now });
      // önde olan (sonra çizilen) önce vurulur
      for (let i = live.length - 1; i >= 0; i--) {
        const a = live[i]; if (a.dead) continue;
        const p = pos(a, now), r = p.s * (a.g.from === "path" ? 0.5 : 0.75) + Z * 0.012;
        const cy = a.g.from === "path" ? p.y - p.s * 0.5 : p.y;
        if (Math.hypot(px - p.x, py - cy) > r) continue;
        if (a.g.bad) {
          a.dead = now; bad++; combo = 0; score = Math.max(0, score + a.g.pts);
          hooks.sound("clang");
          fx.push({ kind: "txt", x: p.x, y: cy - p.s, at: now, t: a.id === "koylu" ? _t("Köylüye değil!") : _t("Çobanın keçisi!"), bad: 1 });
          if (a.id === "koylu") a.flee = 1;
          return;
        }
        if (--a.hp > 0) { fx.push({ kind: "txt", x: p.x, y: cy - p.s, at: now, t: _t("Bir ok daha!") }); hooks.sound("hit"); a.life += 500; return; }
        a.dead = now; hits++; combo++;
        const mul = Math.min(1.5, 1 + (combo - 1) * 0.1), pts = Math.round(a.g.pts * mul);
        score += pts; bag[a.id] = (bag[a.id] || 0) + 1;
        hooks.sound("hit");
        fx.push({ kind: "txt", x: p.x, y: cy - p.s, at: now, t: "+" + pts + (combo > 1 ? " ×" + mul.toFixed(1) : "") });
        return;
      }
      combo = 0;
      fx.push({ kind: "dust", x: px, y: py, at: now });
    }

    // ---------- çizim
    function scenery(ctx, now) {
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.5); sky.addColorStop(0, "#9cc4e0"); sky.addColorStop(1, "#e8e2c8");
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
      // Murat Dağı ve uzak tepeler
      ctx.fillStyle = "#9aa8b8"; ctx.beginPath(); ctx.moveTo(0, H * 0.4); ctx.lineTo(W * 0.18, H * 0.24); ctx.lineTo(W * 0.3, H * 0.3); ctx.lineTo(W * 0.52, H * 0.16); ctx.lineTo(W * 0.7, H * 0.28); ctx.lineTo(W * 0.86, H * 0.22); ctx.lineTo(W, H * 0.32); ctx.lineTo(W, H * 0.45); ctx.lineTo(0, H * 0.45); ctx.fill();
      ctx.fillStyle = "#f4f2ea"; ctx.beginPath(); ctx.moveTo(W * 0.46, H * 0.2); ctx.lineTo(W * 0.52, H * 0.16); ctx.lineTo(W * 0.58, H * 0.2); ctx.lineTo(W * 0.54, H * 0.21); ctx.lineTo(W * 0.5, H * 0.2); ctx.fill();
      // uzakta kale ve minare: Kütahya
      ctx.fillStyle = "#7e8a96"; ctx.fillRect(W * 0.06, H * 0.33, W * 0.08, H * 0.06); for (let i = 0; i < 4; i++) ctx.fillRect(W * (0.06 + i * 0.022), H * 0.315, W * 0.012, H * 0.02);
      ctx.fillRect(W * 0.17, H * 0.27, W * 0.007, H * 0.12); ctx.beginPath(); ctx.moveTo(W * 0.167, H * 0.27); ctx.lineTo(W * 0.1735, H * 0.245); ctx.lineTo(W * 0.18, H * 0.27); ctx.fill();
      // bulutlar
      for (let i = 0; i < 3; i++) { const cx = ((i * 0.37 + (now - t0) / 90000) % 1.2 - 0.1) * W; E(ctx, "rgba(255,255,255,.8)", cx, H * (0.08 + i * 0.05), Z * 0.07, Z * 0.022); E(ctx, "rgba(255,255,255,.8)", cx + Z * 0.05, H * (0.07 + i * 0.05), Z * 0.05, Z * 0.025); }
      // orman şeridi
      ctx.fillStyle = "#4e6a3a"; ctx.fillRect(0, H * 0.44, W, H * 0.08);
      for (let i = 0; i < 26; i++) { const x = (i / 25) * W, h = Z * (0.07 + ((i * 37) % 5) * 0.012); ctx.fillStyle = i % 3 ? "#3e5a2e" : "#2f4a26"; ctx.beginPath(); ctx.moveTo(x - Z * 0.035, H * 0.5); ctx.lineTo(x, H * 0.5 - h); ctx.lineTo(x + Z * 0.035, H * 0.5); ctx.fill(); }
      // çayır
      const g = ctx.createLinearGradient(0, H * 0.5, 0, H); g.addColorStop(0, "#9aa85a"); g.addColorStop(1, "#6a7e38");
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.5, W, H * 0.5);
      // patika: köylü buradan geçer
      ctx.strokeStyle = "rgba(200,170,110,.7)"; ctx.lineWidth = Z * 0.03; ctx.beginPath(); ctx.moveTo(0, H * 0.6); ctx.quadraticCurveTo(W * 0.5, H * 0.585, W, H * 0.605); ctx.stroke();
      // gölcük ve sazlık
      E(ctx, "#6a9ab0", W * 0.86, H * 0.7, W * 0.12, H * 0.045); E(ctx, "rgba(255,255,255,.25)", W * 0.83, H * 0.69, W * 0.05, H * 0.01);
      ctx.strokeStyle = "#5a6a2a"; ctx.lineWidth = Math.max(1.5, Z * 0.005);
      for (let i = 0; i < 18; i++) { const x = W * (0.75 + i * 0.013), sw = Math.sin(now / 700 + i) * Z * 0.006; ctx.beginPath(); ctx.moveTo(x, H * 0.72); ctx.quadraticCurveTo(x + sw, H * 0.66, x + sw * 2, H * (0.6 + (i % 3) * 0.02)); ctx.stroke(); if (i % 3 === 0) E(ctx, "#6a4a2a", x + sw * 2, H * (0.6 + (i % 3) * 0.02), Z * 0.005, Z * 0.014); }
      // çimen tutamları
      ctx.strokeStyle = "#5a6e2a"; ctx.lineWidth = 1.5;
      for (let i = 0; i < 40; i++) { const x = ((i * 0.137) % 1) * W, y = H * (0.66 + ((i * 0.071) % 0.32)); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - Z * 0.02); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - Z * 0.018); ctx.stroke(); }
    }
    function bush(ctx, x, y) {
      const s = Z * 0.09;
      for (const [dx, dy, r, c] of [[-0.7, 0.05, 0.6, "#3e5a26"], [0.7, 0.05, 0.6, "#3e5a26"], [-0.3, -0.25, 0.7, "#4a6a2e"], [0.35, -0.2, 0.65, "#4e7030"], [0, 0.1, 0.75, "#44622a"]]) E(ctx, c, x + dx * s, y + dy * s, r * s, r * s * 0.8);
      E(ctx, "#a83228", x - s * 0.3, y - s * 0.3, s * 0.06, s * 0.06); E(ctx, "#a83228", x + s * 0.4, y - s * 0.1, s * 0.06, s * 0.06);
    }
    function animal(ctx, a, p, now) {
      const id = a.id, s = p.s, f = a.face || a.dir || 1, dead = a.dead ? Math.min(1, (now - a.dead) / 500) : 0;
      ctx.save(); ctx.translate(p.x, p.y + dead * s * 0.6); ctx.scale(f, 1); if (dead && !a.g.bad) { ctx.rotate(dead * 0.9); ctx.globalAlpha = 1 - dead * 0.5; }
      const flap = Math.sin(now / 60);
      if (id === "tavsan") { E(ctx, "#9a7a5a", 0, 0, s * 0.55, s * 0.4); E(ctx, "#9a7a5a", s * 0.45, -s * 0.3, s * 0.28, s * 0.24); E(ctx, "#8a6a4a", s * 0.38, -s * 0.78, s * 0.08, s * 0.32, -0.15); E(ctx, "#8a6a4a", s * 0.55, -s * 0.75, s * 0.08, s * 0.3, 0.2); E(ctx, "#f4efe4", -s * 0.55, -s * 0.05, s * 0.12, s * 0.12); E(ctx, "#2a1a10", s * 0.55, -s * 0.35, s * 0.04, s * 0.04); }
      else if (id === "keci") { E(ctx, "#f0ebe0", 0, 0, s * 0.55, s * 0.36); E(ctx, "#f0ebe0", s * 0.5, -s * 0.35, s * 0.22, s * 0.2); E(ctx, "#2a2a2a", s * 0.4, -s * 0.2, s * 0.3, s * 0.14); ctx.strokeStyle = "#6a5a4a"; ctx.lineWidth = s * 0.06; ctx.beginPath(); ctx.moveTo(s * 0.45, -s * 0.5); ctx.quadraticCurveTo(s * 0.3, -s * 0.85, s * 0.05, -s * 0.75); ctx.stroke(); E(ctx, "#c9a24a", s * 0.42, -s * 0.05, s * 0.07, s * 0.07); }
      else if (id === "keklik" || id === "ordek") {
        const body = id === "keklik" ? "#a8988a" : "#8a7a62";
        E(ctx, body, 0, 0, s * 0.6, s * 0.38);
        E(ctx, id === "keklik" ? "#b8a898" : "#2a6a4a", s * 0.5, -s * 0.25, s * 0.25, s * 0.22);
        E(ctx, id === "keklik" ? "#c8302a" : "#e0b030", s * 0.76, -s * 0.2, s * 0.14, s * 0.06);
        if (id === "keklik") for (let i = 0; i < 4; i++) { ctx.fillStyle = "#3a2a20"; ctx.fillRect(-s * 0.3 + i * s * 0.15, -s * 0.05, s * 0.04, s * 0.22); }
        ctx.fillStyle = shadeOf(body); ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.1); ctx.lineTo(-s * 0.6, -s * 0.2 - flap * s * 0.6); ctx.lineTo(s * 0.25, -s * 0.15); ctx.fill();
      }
      else if (id === "turna") {
        E(ctx, "#b8bcc4", 0, 0, s * 0.55, s * 0.2);
        ctx.strokeStyle = "#b8bcc4"; ctx.lineWidth = s * 0.08; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(s * 0.4, -s * 0.05); ctx.lineTo(s * 1.1, -s * 0.12); ctx.stroke();
        E(ctx, "#2a2a2a", s * 1.15, -s * 0.13, s * 0.1, s * 0.07); E(ctx, "#c8302a", s * 1.15, -s * 0.2, s * 0.05, s * 0.03);
        ctx.strokeStyle = "#2a2a2a"; ctx.lineWidth = s * 0.04; ctx.beginPath(); ctx.moveTo(-s * 0.5, 0); ctx.lineTo(-s * 1.1, s * 0.05); ctx.stroke();
        ctx.fillStyle = "#9aa0aa"; ctx.beginPath(); ctx.moveTo(-s * 0.2, 0); ctx.lineTo(-s * 0.1, -s * 0.9 * Math.sin(now / 260)); ctx.lineTo(s * 0.35, 0); ctx.fill();
        ctx.fillStyle = "#2a2a2a"; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.9 * Math.sin(now / 260)); ctx.lineTo(-s * 0.25, -s * 0.75 * Math.sin(now / 260)); ctx.lineTo(-s * 0.05, -s * 0.7 * Math.sin(now / 260)); ctx.fill();
      }
      else if (id === "ceylan" || id === "tilki") {
        const fur = id === "ceylan" ? "#c89a5a" : "#c8602a", leg = Math.sin(now / 55);
        ctx.strokeStyle = shadeOf(fur); ctx.lineWidth = s * 0.07; ctx.lineCap = "round";
        for (const [lx, ph] of [[-0.35, 0], [-0.25, Math.PI], [0.3, Math.PI], [0.4, 0]]) { ctx.beginPath(); ctx.moveTo(lx * s, 0); ctx.lineTo(lx * s + Math.sin(ph + now / 55) * s * 0.2, s * (id === "ceylan" ? 0.55 : 0.35)); ctx.stroke(); }
        E(ctx, fur, 0, 0, s * 0.6, s * (id === "ceylan" ? 0.24 : 0.22));
        if (id === "ceylan") { E(ctx, "#f4ece0", 0, s * 0.1, s * 0.45, s * 0.1); ctx.strokeStyle = fur; ctx.lineWidth = s * 0.12; ctx.beginPath(); ctx.moveTo(s * 0.45, -s * 0.05); ctx.lineTo(s * 0.7, -s * 0.5); ctx.stroke(); E(ctx, fur, s * 0.78, -s * 0.55, s * 0.17, s * 0.11, 0.3); ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = s * 0.04; ctx.beginPath(); ctx.moveTo(s * 0.7, -s * 0.65); ctx.quadraticCurveTo(s * 0.6, -s * 0.95, s * 0.45, -s * 0.9); ctx.stroke(); }
        else { E(ctx, fur, s * 0.6, -s * 0.15, s * 0.22, s * 0.16); ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(s * 0.5, -s * 0.25); ctx.lineTo(s * 0.56, -s * 0.48); ctx.lineTo(s * 0.66, -s * 0.28); ctx.fill(); E(ctx, fur, -s * 0.75, -s * 0.05, s * 0.32, s * 0.12, -0.2 + leg * 0.1); E(ctx, "#f4efe4", -s * 1.0, -s * 0.1, s * 0.1, s * 0.08); E(ctx, "#2a1a10", s * 0.8, -s * 0.14, s * 0.05, s * 0.04); }
      }
      else if (id === "domuz") {
        const leg = Math.sin(now / 45);
        ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = s * 0.09; for (const lx of [-0.35, 0.35]) { ctx.beginPath(); ctx.moveTo(lx * s, s * 0.1); ctx.lineTo(lx * s + leg * s * 0.1, s * 0.45); ctx.stroke(); }
        E(ctx, "#4a3426", 0, 0, s * 0.62, s * 0.38); E(ctx, "#3a2418", -s * 0.1, -s * 0.28, s * 0.45, s * 0.12);
        E(ctx, "#4a3426", s * 0.55, s * 0.02, s * 0.3, s * 0.26); E(ctx, "#6a4a3a", s * 0.82, s * 0.06, s * 0.1, s * 0.12);
        ctx.strokeStyle = "#f4efe4"; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(s * 0.72, s * 0.14); ctx.quadraticCurveTo(s * 0.82, s * 0.02, s * 0.78, -s * 0.06); ctx.stroke();
        E(ctx, "#c8302a", s * 0.62, -s * 0.06, s * 0.04, s * 0.04);
        if (a.hp < (a.g.hp || 1)) { ctx.strokeStyle = "#6a4a2a"; ctx.lineWidth = s * 0.04; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.2); ctx.lineTo(-s * 0.4, -s * 0.6); ctx.stroke(); }
      }
      else if (id === "koylu") {
        // yemenili köylü kadın, başında sepet; vurulursa kaçar
        const sp = a.flee ? 2 : 1, step = Math.sin(now / (150 / sp));
        ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(-s * 0.05, -s * 0.3); ctx.lineTo(-s * 0.05 + step * s * 0.06, 0); ctx.moveTo(s * 0.05, -s * 0.3); ctx.lineTo(s * 0.05 - step * s * 0.06, 0); ctx.stroke();
        ctx.fillStyle = "#8a3a3a"; ctx.beginPath(); ctx.moveTo(-s * 0.14, -s * 0.25); ctx.lineTo(-s * 0.1, -s * 0.78); ctx.lineTo(s * 0.1, -s * 0.78); ctx.lineTo(s * 0.14, -s * 0.25); ctx.fill();
        ctx.fillStyle = "#e8dcc0"; ctx.fillRect(-s * 0.12, -s * 0.5, s * 0.24, s * 0.08);
        E(ctx, "#d9a882", 0, -s * 0.86, s * 0.07, s * 0.08); ctx.fillStyle = "#f0e6d0"; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.84); ctx.quadraticCurveTo(0, -s * 1.02, s * 0.1, -s * 0.84); ctx.lineTo(s * 0.12, -s * 0.7); ctx.lineTo(-s * 0.12, -s * 0.7); ctx.fill();
        ctx.fillStyle = "#a8743a"; ctx.beginPath(); ctx.ellipse(0, -s * 1.0, s * 0.16, s * 0.06, 0, 0, TAU); ctx.fill(); ctx.fillRect(-s * 0.14, -s * 1.08, s * 0.28, s * 0.08);
        if (a.flee) { ctx.fillStyle = "#fff"; ctx.font = `700 ${s * 0.3}px serif`; ctx.fillText("!", s * 0.15, -s * 1.1); }
      }
      ctx.restore();
    }
    const shadeOf = hex => { const n = parseInt(hex.slice(1), 16), c = v => Math.round(v * 0.7); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };

    function frame() {
      const now = performance.now();
      paint(cv, (ctx, w, h) => {
        W = w; H = h; Z = Math.min(w, h);
        const tl = Math.max(0, secs - (now - t0) / 1000);
        if (!done && (tl <= 0 || (left <= 0 && !fx.some(f => f.kind === "arrow" && now - f.at < 200)))) { done = true; endAt = now; finish(); }
        if (!done && now >= nextAt && live.filter(a => !a.dead).length < 3) { spawn(now); nextAt = now + rnd(550, 1050) * (tl < 12 ? 0.8 : 1); }
        for (let i = live.length - 1; i >= 0; i--) { const a = live[i]; if ((a.dead && now - a.dead > 700) || now - a.at > a.life) live.splice(i, 1); }
        scenery(ctx, now);
        // çalı arkasından çıkanlar önce, sonra çalılar, sonra öbürleri
        for (const a of live) if (a.g.from === "bush") animal(ctx, a, pos(a, now), now);
        for (const [bx, by] of BUSH) bush(ctx, bx * w, by * h);
        for (const a of live) if (a.g.from !== "bush") animal(ctx, a, pos(a, now), now);
        // oklar, toz, puan yazıları
        for (let i = fx.length - 1; i >= 0; i--) {
          const f = fx[i], d = (now - f.at) / 1000;
          if (f.kind === "arrow") { if (d > 0.5) { fx.splice(i, 1); continue; } const k = Math.min(1, d / 0.11), sx = w * 0.5, sy = h * 1.02, x = sx + (f.x - sx) * k, y = sy + (f.y - sy) * k; ctx.strokeStyle = "#3a2414"; ctx.lineWidth = Math.max(2, Z * 0.006); ctx.beginPath(); ctx.moveTo(x - (f.x - sx) * 0.08, y - (f.y - sy) * 0.08); ctx.lineTo(x, y); ctx.stroke(); }
          else if (f.kind === "dust") { if (d > 0.5) { fx.splice(i, 1); continue; } for (let j = 0; j < 5; j++) E(ctx, `rgba(200,180,130,${0.6 * (1 - d * 2)})`, f.x + Math.cos(j) * d * Z * 0.08, f.y - d * Z * 0.04 * (j % 2 + 1), Z * 0.01, Z * 0.008); }
          else if (f.kind === "txt") { if (d > 1.1) { fx.splice(i, 1); continue; } ctx.save(); ctx.globalAlpha = 1 - d / 1.1; ctx.font = `700 ${Math.round(Z * 0.05)}px Georgia, serif`; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.strokeText(f.t, f.x, f.y - d * Z * 0.08); ctx.fillStyle = f.bad ? "#ff8a7a" : "#ffe9a8"; ctx.fillText(f.t, f.x, f.y - d * Z * 0.08); ctx.restore(); }
        }
        // üst şerit: kalan süre, ok, puan
        ctx.fillStyle = "rgba(20,6,10,.55)"; ctx.fillRect(0, 0, w, Z * 0.085);
        ctx.font = `600 ${Math.round(Z * 0.045)}px Georgia, serif`; ctx.textBaseline = "middle"; ctx.fillStyle = "#f2dfb0";
        ctx.textAlign = "left"; ctx.fillText("⏳ " + Math.ceil(tl) + "   ➶ " + left, Z * 0.03, Z * 0.043);
        ctx.textAlign = "right"; ctx.fillText(score + _t(" puan") + (combo > 1 ? "  ×" + Math.min(1.5, 1 + (combo - 1) * 0.1).toFixed(1) : ""), w - Z * 0.03, Z * 0.043);
        if (done) { ctx.fillStyle = `rgba(20,6,10,${Math.min(0.6, (now - endAt) / 800)})`; ctx.fillRect(0, 0, w, h); ctx.textAlign = "center"; ctx.fillStyle = "#ffe9a8"; ctx.font = `700 ${Math.round(Z * 0.08)}px Georgia, serif`; ctx.fillText(_t("Av bitti"), w / 2, h * 0.45); ctx.font = `500 ${Math.round(Z * 0.05)}px Georgia, serif`; ctx.fillText(score + _t(" puan"), w / 2, h * 0.56); }
      });
      if (!done || now - endAt < 1800) raf = requestAnimationFrame(frame);
    }
    const onDown = e => {
      e.preventDefault();
      const r = cv.getBoundingClientRect();
      shoot((e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height), performance.now());
    };
    function finish() {
      cv.removeEventListener("pointerdown", onDown);
      setTimeout(() => { cancelAnimationFrame(raf); R.hold = false; resolve({ score, bag, bad, shots, hits }); }, 1900);
    }
    cv.addEventListener("pointerdown", onDown);
    if (typeof window !== "undefined") window.__hunt = { get live() { return live.map(a => ({ id: a.id, dead: !!a.dead, ...pos(a, performance.now()) })); }, shootAt: (x, y) => shoot(x, y, performance.now()), get score() { return score; } };
    raf = requestAnimationFrame(frame);
  });
}

// ============================================================ ahırda: ava çık
import { S, mod, flag, setFlag, journal, dayIndex } from "./state.js";
import { sceneExtras } from "./scenes.js";
import { changeRel, fatherAway } from "./sim.js";
import { addItibar } from "./horse.js";
import { earn, has } from "./shop.js";

const AV_FROM = 360, AV_TO = 930;   // 06:00 – 15:30 arası çıkılır, iki saat sürer
const AV = () => S.w.av ||= { n: 0, best: 0, tot: {} };
const bagText = bag => Object.entries(bag).map(([id, n]) => isEN ? GAME[id].name.toLowerCase() + " ×" + n : n + " " + GAME[id].name.toLocaleLowerCase()).join(", ");

sceneExtras.push((sc, place) => {
  if (place !== "ahir") return null;
  const m = mod(), why = flag("av") ? _t("Bugün ava çıktın. Atın da sen de yorgunsunuz; yarın yine.") : m < AV_FROM ? _t("Av sabah 06:00'da başlar.") : m > AV_TO ? _t("Hava kararmadan dönemezsin; av için geç oldu. Yarın sabah.") : "";
  return { text: _t("🏹 Ava çık (2 saat)"), disabled: !!why, reason: why || _t("Murat Dağı'nın eteğindeki koruya. Ne çıkarsa vur; köylüye ve keçiye dikkat."), fn: () => intro(sc) };
});

function intro(sc) {
  const A = AV();
  sc.setText(_t("Seyis Hasan atını eyerliyor, yanına bir sadak ok koyuyor. Murat Dağı'nın eteğindeki koruya varıyorsun: çalılar, bir gölcük, uzakta Kütahya kalesi.\n\nAv kısa görünür: çalıdan tavşan, sazlıktan ördek, gökten turna geçer. Dokunduğun yere ok gider. Yaban domuzu iki ok ister.\n\nDikkat: patikadan köylüler geçer, çalılarda çobanın keçileri otlar. Onlara ok atarsan puanın da itibarın da gider.")
    + (A.n ? "\n\n" + _t("En iyi avın: ") + A.best + _t(" puan.") : ""));
  sc.setChoices([
    { text: _t("🏹 Ava başla"), main: true, fn: () => go(sc) },
    { text: _t("Vazgeç"), small: true, fn: () => sc.menu() },
  ]);
}

async function go(sc) {
  setFlag("av");
  const T = S.p.traits, skill = T.gozlem * 0.5 + T.kuvvet * 0.3 + T.binicilik * 0.2 + (has("yay_kemankes") ? 20 : has("yay") ? 10 : 0);
  sc.busy = true;
  sc.setText(_t("Dokun: ok oraya gider. Kırk saniye, bir sadak ok."));
  sc.setChoices([]);
  const scn = document.getElementById("scene"); scn && scn.classList.add("hunting");
  const res = await hunt(document.getElementById("art"), { skill, arrows: 14 + (has("oklar") ? 4 : 0) });
  sc.busy = false; scn && scn.classList.remove("hunting");
  const A = AV(), first = !A.n, best0 = A.best;
  A.n++; if (res.score > A.best) A.best = res.score;
  for (const [id, n] of Object.entries(res.bag)) A.tot[id] = (A.tot[id] || 0) + n;
  const big = (res.bag.domuz || 0) + (res.bag.ceylan || 0);
  const r = await sc.run({ title: _t("Avdan dönüyorsun"), minutes: 120, kind: "bedensel", mental: 2, physical: 6,
    traits: { gozlem: 0.2 + res.score / 400, kuvvet: 0.15 + res.hits * 0.02, binicilik: 0.3, cesaret: res.bag.domuz ? 0.5 : 0.1, sabir: 0.1 } });
  let t = res.hits ? _t("Heybende: ") + bagText(res.bag) + ". " + res.score + _t(" puan.") : _t("Bugün av yüzüne gülmedi; heybe boş döndü. Seyis Hasan omuz silkiyor: \"Av bugün sizi değil, siz avı tanıdınız.\"");
  if (res.score > best0 && !first) t += _t(" Bu senin en iyi avın!");
  const meat = res.hits - (res.bag.tilki || 0);
  if (meat > 0) { t += "\n\n" + _t("Avın mutfağa gitti. Hüseyin Usta ellerini ovuşturuyor: \"Akşama keklik kızartması, şehzadem!\""); if (meat >= 2) changeRel("anne", "sevgi", 1); }
  if (res.bag.tilki) { const p = res.bag.tilki * 8; earn(p, _t("Tilki postu:")); t += " " + _t("Kürkçü tilki postlarını aldı: +") + p + _t(" akçe."); }
  if (big && !fatherAway()) { changeRel("baba", "saygi", 2); t += "\n\n" + _t("Baban avını duymuş: \"Babam Sultan Süleyman da ava düşkündür; Edirne'de günlerce avlanır. Kan çeker demek.\""); }
  if (res.score >= 150) addItibar(1, _t("Kütahya'da avını konuşuyorlar:"));
  if (res.bad) {
    addItibar(-Math.min(3, res.bad), _t("Avda yanlış yere ok attın:"));
    const fee = Math.min(S.w.akce, res.bad * 8); S.w.akce -= fee;
    t += "\n\n" + _t("Oklarından biri yanlış yere gitti. Köylüye ve çobana ") + fee + _t(" akçe gönül parası verdin; ama bu konuşulur.");
  }
  journal(_t("Murat Dağı'nın eteğinde ava çıktın: ") + (res.hits ? bagText(res.bag) : _t("heybe boş")) + ".", "olay", ["av"]);
  sc.after(t, r);
}
