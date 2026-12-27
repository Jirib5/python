// Kılıç düellosu: zırhlı sipahi kılıcını kaldırır; alttaki çubukta çizgi kayar.
// Çizgi altın kritik bölgedeyken dokun ya da boşluğa bas: karşı vuruş. Kenar bölge: savuşturma. Iska: darbe yersin.
import { _t } from "./i18n.js";
import { birakilir } from "./birak.js";
import { R } from "./state.js";
import { paint } from "./art.js";
import { drawTraining } from "./art2.js";
import { drawFlat } from "./flat.js";
import { kol, kapsul, kumas } from "./insan.js";
import { drawSarik } from "./sarik.js";
import { shadeHex } from "./life.js";

const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

export function swordDuel(cv, { skill = 10, courage = 10, endurance = 10, m = 720, look, foeHp = 5, lives = 3, onEvent } = {}) {
  return new Promise(coz => {
    const resolve = birakilir(coz, () => { done = true; cancelAnimationFrame(raf); cv.removeEventListener("pointerdown", onPointer); window.removeEventListener("keydown", onKey, true); });
    R.hold = true;
    const st = { foe: foeHp, me: lives, round: 0, crits: 0, parries: 0, hits: 0 };
    let raf = 0, done = false, phase = "intro", t0 = performance.now(), res = null, line = 0, dir = 1;
    const PASSES = 3;   // ok üç kez gider gelir; o sürede basamazsan sipahinin kılıcı iner
    // Savuşturma bandı dayanıklılığa bağlı: yorulmayan kol kılıcı daha geniş bir aralıkta karşılar.
    const PAD = Math.max(0.02, Math.min(0.12, 0.015 + Math.max(0, endurance) / 330));
    let zone = { c: 0.7, w: 0.12 }, passMs = 1500, shake = 0, flash = null, sparks = [], banner = null;
    const baseMs = Math.max(620, 1150 - skill * 6);

    function newRound() {
      st.round++;
      // kritik bölgenin yeri her turda değişir; boyu kuvvetine (ve kılıcına) bağlıdır: güçlendikçe genişler
      // cesaret de biraz genişletir: korkmayan göz açığı daha iyi görür
      const brave = 1 + Math.min(0.3, Math.max(0, courage - 10) / 200);
      // Kuvvet azsa ortadaki altın çizgi kısa: zayıf kol ancak tam anında vurursa işler.
      const zw = Math.max(0.06, Math.min(0.24, 0.04 + Math.max(0, skill) / 220)) * brave;
      zone = { c: 0.12 + zw / 2 + Math.random() * (0.76 - zw), w: zw };
      passMs = Math.max(480, baseMs - st.round * 30) * (0.85 + Math.random() * 0.3);
      phase = "windup"; t0 = performance.now(); line = 0; dir = 1; res = null;
    }
    function press() {
      if (phase !== "windup") return;
      const d = Math.abs(line - zone.c);
      if (d <= zone.w / 2) resolveRound("crit");
      else if (d <= zone.w / 2 + PAD) resolveRound("parry");
      else resolveRound("miss");
    }
    function resolveRound(kind) {
      res = kind; phase = "strike"; t0 = performance.now();
      if (kind === "crit") { st.foe--; st.crits++; banner = { text: _t("Kritik vuruş!"), col: "#ecd08c" }; burst(0.62, 0.42, "#ffe9a8", 26); }
      else if (kind === "parry") {   // iki savuşturma bir karşı vuruş eder
        st.parries++; const counter = st.parries % 2 === 0; if (counter) st.foe--;
        banner = { text: counter ? _t("Savuşturup karşı vurdun") : _t("Savuşturdun"), col: "#cfd6de" }; burst(0.47, 0.5, "#ffffff", 18); }
      else { st.me--; st.hits++; banner = { text: _t("Darbe aldın"), col: "#f08a6a" }; shake = 1; flash = { col: "rgba(190,20,30,", a: 0.45 }; }
      onEvent && onEvent(kind);
    }
    function burst(x, y, col, n) {
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 0.2 + Math.random() * 0.6; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.2, life: 1, col }); }
    }

    function frame(now) {
      const dt = now - t0;
      if (phase === "intro" && dt > 900) newRound();
      if (phase === "windup") {
        // ileri geri giden ok (ping-pong); her geçişte biraz hızlanır
        const p = dt / passMs, q = p % 2;
        line = q < 1 ? q : 2 - q; dir = q < 1 ? 1 : -1;
        if (p >= PASSES) { resolveRound("miss"); }
      }
      if (phase === "strike" && dt > 750) {
        if (st.foe <= 0 || st.me <= 0) { phase = "end"; t0 = now; banner = st.foe <= 0 ? { text: _t("Sipahiyi yendin!"), col: "#ecd08c" } : { text: _t("Yenildin"), col: "#f08a6a" }; }
        else { phase = "rest"; t0 = now; }
      }
      if (phase === "rest" && dt > 350) newRound();
      if (phase === "end" && dt > 1300) return finish();
      draw(now);
      raf = requestAnimationFrame(frame);
    }

    function draw(now) {
      paint(cv, (ctx, w, h) => {
        const dt = now - t0, u = Math.min(w, h);
        ctx.save();
        if (shake > 0) { ctx.translate((Math.random() - 0.5) * 14 * shake, (Math.random() - 0.5) * 10 * shake); shake = Math.max(0, shake - 0.06); }
        if (!drawFlat(ctx, w, h, m, "talim", { quiet: true, noTalk: true })) drawTraining(ctx, w, h, m, { noTargets: true });
        // zemin gölgesi ve toz
        ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(w * 0.66, h * 0.86, u * 0.16, u * 0.035, 0, 0, Math.PI * 2); ctx.fill();

        // sipahinin kılıç açısı: bekleme → kaldırış → iniş
        let raise = 0, swing = 0, recoil = 0, lunge = 0;
        if (phase === "windup") raise = ease(Math.min(1, (now - t0) / passMs / PASSES * 1.6));
        else if (phase === "strike") {
          const k = Math.min(1, dt / 260);
          if (res === "miss") { raise = 1 - k; swing = ease(k); }
          else if (res === "parry") { raise = lerp(1, 0.35, ease(k)); swing = 0.4 * ease(k); lunge = 0.3 * Math.sin(Math.min(1, dt / 400) * Math.PI); }
          else { raise = lerp(1, 0.2, ease(k)); recoil = Math.sin(Math.min(1, dt / 500) * Math.PI); lunge = Math.sin(Math.min(1, dt / 420) * Math.PI); }
        } else if (phase === "end") { recoil = st.foe <= 0 ? Math.min(1, dt / 500) * 1.4 : 0; raise = st.foe <= 0 ? 0 : 0.2; }
        const breathe = Math.sin(now / 380) * 0.012;
        armoredSoldier(ctx, w * 0.66 + recoil * u * 0.06, h * 0.86, u * 0.5 * (1 + breathe), raise, swing, recoil);
        player(ctx, w * 0.2 + lunge * u * 0.18, h * 1.02, u * 0.36, look, lunge, res === "crit" && phase === "strike" ? Math.min(1, dt / 220) : 0);

        // kıvılcımlar
        for (const s of sparks) {
          s.x += s.vx * 0.016; s.y += s.vy * 0.016; s.vy += 0.02; s.life -= 0.03;
          if (s.life <= 0) continue;
          ctx.globalAlpha = s.life; ctx.fillStyle = s.col;
          ctx.beginPath(); ctx.arc(s.x * w, s.y * h, 2 + 3 * s.life, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1; sparks = sparks.filter(s => s.life > 0);
        // kritikte altın kesik izi
        if (res === "crit" && phase === "strike" && dt < 420) {
          const k = dt / 420;
          ctx.strokeStyle = `rgba(255,233,168,${1 - k})`; ctx.lineWidth = u * 0.02 * (1 - k) + 2; ctx.lineCap = "round";
          ctx.beginPath(); ctx.arc(w * 0.62, h * 0.5, u * 0.22, -2.4 + k * 0.4, -0.6 + k * 0.6); ctx.stroke();
        }
        ctx.restore();
        if (flash) { ctx.fillStyle = flash.col + flash.a + ")"; ctx.fillRect(0, 0, w, h); flash.a -= 0.02; if (flash.a <= 0) flash = null; }

        hud(ctx, w, h, u);
        // zamanlama çubuğu
        const bx = w * 0.08, bw = w * 0.84, bh = Math.max(18, u * 0.06), by = h - bh - Math.max(12, u * 0.04);
        ctx.fillStyle = "rgba(15,3,6,.78)"; rr(ctx, bx - 6, by - 6, bw + 12, bh + 12, 12); ctx.fill();
        const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
        g.addColorStop(0, "#3a1018"); g.addColorStop(1, "#5a1a26");
        ctx.fillStyle = g; rr(ctx, bx, by, bw, bh, 8); ctx.fill();
        // savuşturma bandı ve kritik bölge
        const zx = bx + bw * (zone.c - zone.w / 2), zw = bw * zone.w, pad = bw * PAD;
        ctx.fillStyle = "rgba(207,214,222,.28)"; ctx.fillRect(zx - pad, by, zw + pad * 2, bh);
        const zg = ctx.createLinearGradient(0, by, 0, by + bh); zg.addColorStop(0, "#fff0b8"); zg.addColorStop(1, "#c9a24a");
        ctx.fillStyle = zg; ctx.fillRect(zx, by, zw, bh);
        const pulse = 0.5 + 0.5 * Math.sin(now / 120);
        ctx.strokeStyle = `rgba(255,240,184,${0.4 + 0.5 * pulse})`; ctx.lineWidth = 2; ctx.strokeRect(zx - 1, by - 3, zw + 2, bh + 6);
        // ileri geri giden ok
        if (phase === "windup" || phase === "strike") {
          const lx = bx + bw * line, as = Math.max(9, bh * 0.55);
          // iz
          const tg = ctx.createLinearGradient(lx - dir * bw * 0.12, 0, lx, 0);
          tg.addColorStop(0, "rgba(255,255,255,0)"); tg.addColorStop(1, "rgba(255,255,255,.35)");
          ctx.fillStyle = tg; ctx.fillRect(Math.min(lx, lx - dir * bw * 0.12), by + 2, bw * 0.12, bh - 4);
          ctx.shadowColor = "#fff"; ctx.shadowBlur = 14;
          ctx.fillStyle = "#ffffff"; ctx.fillRect(lx - 2, by - 6, 4, bh + 12);
          ctx.shadowBlur = 0;
          // kalan geçiş: küçük noktalar
          if (phase === "windup") {
            const left = Math.max(0, PASSES - (now - t0) / passMs);
            for (let i = 0; i < PASSES; i++) { ctx.fillStyle = i < Math.ceil(left) ? "rgba(255,240,184,.9)" : "rgba(255,240,184,.2)"; ctx.beginPath(); ctx.arc(bx + bw - i * 12 - 6, by - 14, 3.5, 0, Math.PI * 2); ctx.fill(); }
          }
        }
        ctx.strokeStyle = "#8f6d2e"; ctx.lineWidth = 2; rr(ctx, bx, by, bw, bh, 8); ctx.stroke();
        // başlık yazısı
        if (banner && (phase === "strike" || phase === "end")) {
          const k = Math.min(1, dt / 160);
          ctx.save(); ctx.translate(w / 2, h * 0.3); ctx.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k);
          ctx.font = _t`${Math.round(u * 0.09)}px Cormorant Garamond, Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.lineWidth = 6; ctx.strokeStyle = "rgba(20,4,8,.85)"; ctx.strokeText(banner.text, 0, 0);
          ctx.fillStyle = banner.col; ctx.fillText(banner.text, 0, 0); ctx.restore();
        } else if (phase === "intro") {
          ctx.font = _t`${Math.round(u * 0.07)}px Cormorant Garamond, Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.lineWidth = 6; ctx.strokeStyle = "rgba(20,4,8,.85)"; ctx.strokeText(_t("Hazır ol!"), w / 2, h * 0.3);
          ctx.fillStyle = "#ecd08c"; ctx.fillText(_t("Hazır ol!"), w / 2, h * 0.3);
        }
      });
    }
    function hud(ctx, w, h, u) {
      const pad = Math.max(10, u * 0.03), f = Math.max(13, Math.round(u * 0.04));
      ctx.fillStyle = "rgba(15,3,6,.72)"; ctx.fillRect(0, 0, w, f * 2.3);
      ctx.font = _t`700 ${f}px Spectral, Georgia, serif`; ctx.textBaseline = "middle";
      const cy = f * 1.15;
      // oyuncu canı: kalpler yerine kalkanlar
      ctx.fillStyle = "#f4e8cc"; ctx.textAlign = "left"; ctx.fillText(_t("Sen"), pad, cy);
      for (let i = 0; i < lives; i++) shield(ctx, pad + f * 2.6 + i * f * 1.3, cy, f * 0.5, i < st.me);
      // sipahinin canı
      ctx.fillStyle = "#f4e8cc"; ctx.textAlign = "right"; ctx.fillText(_t("Zırhlı sipahi"), w - pad, cy);
      const tw = ctx.measureText(_t("Zırhlı sipahi")).width, bw = Math.min(w * 0.25, f * 8), bx = w - pad - tw - f * 0.8 - bw;
      ctx.fillStyle = "#2a0810"; rr(ctx, bx, cy - f * 0.35, bw, f * 0.7, 4); ctx.fill();
      for (let i = 0; i < foeHp; i++) if (i < st.foe) { ctx.fillStyle = "#c33a3a"; ctx.fillRect(bx + 2 + i * (bw - 4) / foeHp, cy - f * 0.3, (bw - 4) / foeHp - 2, f * 0.6); }
    }
    function finish() {
      if (done) return; done = true;
      cancelAnimationFrame(raf);
      cv.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey, true);
      R.hold = false;
      resolve({ won: st.foe <= 0, ...st });
    }
    const onPointer = e => { e.preventDefault(); press(); };
    const onKey = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); press(); } };
    cv.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey, true);
    raf = requestAnimationFrame(frame);
  });
}

// ---------- çizim yardımcıları
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function shield(ctx, x, y, r, full) {
  ctx.fillStyle = full ? "#c9a24a" : "rgba(201,162,74,.2)";
  ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.8); ctx.lineTo(x + r, y - r * 0.8); ctx.lineTo(x + r, y); ctx.quadraticCurveTo(x + r, y + r, x, y + r * 1.2); ctx.quadraticCurveTo(x - r, y + r, x - r, y); ctx.closePath(); ctx.fill();
}
function steel(ctx, x0, y0, x1, y1) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  g.addColorStop(0, "#5a6470"); g.addColorStop(0.45, "#d8dee6"); g.addColorStop(0.6, "#9aa4b0"); g.addColorStop(1, "#4a525c");
  return g;
}
// Kılıç (pala): kabza noktası (x,y), açı a (radyan), boy L
function blade(ctx, x, y, a, L, gold = "#c9a24a") {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  ctx.fillStyle = steel(ctx, 0, -L * 0.03, 0, L * 0.03);
  ctx.beginPath(); ctx.moveTo(0, -L * 0.025); ctx.quadraticCurveTo(L * 0.6, -L * 0.07, L, -L * 0.14); ctx.quadraticCurveTo(L * 0.6, L * 0.01, 0, L * 0.03); ctx.closePath(); ctx.fill();
  ctx.fillStyle = gold; ctx.fillRect(-L * 0.02, -L * 0.07, L * 0.03, L * 0.14);
  ctx.fillStyle = "#3a2414"; ctx.fillRect(-L * 0.17, -L * 0.022, L * 0.15, L * 0.044);
  ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(-L * 0.18, 0, L * 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// Zırhlı sipahi: yüzü sola dönük; s = boy birimi
function armoredSoldier(ctx, x, y, s, raise, swing, recoil) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(recoil * 0.08);
  // bacaklar: dolgun şalvar, dizde kıvrım, sivri burunlu çizme (sola basar)
  for (const [k, col] of [[1, "#4a141c"], [-1, "#5a1a22"]]) {
    ctx.beginPath(); kapsul(ctx, k * s * 0.075, -s * 0.38, s * 0.066, k * s * 0.085, -s * 0.21, s * 0.05); ctx.strokeStyle = "#2a0a10"; ctx.lineWidth = s * 0.014; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath(); ctx.moveTo(k * s * 0.085 - s * 0.045, -s * 0.2); ctx.lineTo(k * s * 0.085 + s * 0.045, -s * 0.2); ctx.lineTo(k * s * 0.085 + s * 0.036, 0); ctx.lineTo(k * s * 0.085 - s * 0.075, 0); ctx.quadraticCurveTo(k * s * 0.085 - s * 0.11, -s * 0.004, k * s * 0.085 - s * 0.105, -s * 0.026); ctx.quadraticCurveTo(k * s * 0.085 - s * 0.05, -s * 0.034, k * s * 0.085 - s * 0.036, -s * 0.07); ctx.closePath(); ctx.fillStyle = "#2f1d12"; ctx.fill(); ctx.strokeStyle = "#140a06"; ctx.lineWidth = s * 0.008; ctx.stroke();
  }
  // zincir zırh eteği
  ctx.fillStyle = "#7d8792"; ctx.beginPath(); ctx.moveTo(-s * 0.17, -s * 0.62); ctx.lineTo(s * 0.17, -s * 0.62); ctx.lineTo(s * 0.21, -s * 0.33); ctx.lineTo(-s * 0.21, -s * 0.33); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(30,36,44,.35)";
  for (let r = 0; r < 6; r++) for (let c = 0; c < 9; c++) { ctx.beginPath(); ctx.arc(-s * 0.18 + c * s * 0.045 + (r % 2) * s * 0.022, -s * 0.6 + r * s * 0.045, s * 0.012, 0, Math.PI * 2); ctx.fill(); }
  // göğüs zırhı (çeltik plakalar)
  ctx.fillStyle = steel(ctx, -s * 0.18, 0, s * 0.18, 0);
  rr(ctx, -s * 0.17, -s * 0.9, s * 0.34, s * 0.32, s * 0.05); ctx.fill();
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = Math.max(1, s * 0.01);
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-s * 0.16, -s * 0.9 + i * s * 0.08); ctx.lineTo(s * 0.16, -s * 0.9 + i * s * 0.08); ctx.stroke(); }
  ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.arc(0, -s * 0.78, s * 0.035, 0, Math.PI * 2); ctx.fill();
  kol(ctx, [s * 0.145, -s * 0.85, s * 0.22, -s * 0.74, s * 0.2, -s * 0.64], [s * 0.05, s * 0.042, s * 0.038], { fill: "#6a1f28", line: "#2a0a10", lw: s * 0.008 });
  ctx.beginPath(); ctx.ellipse(s * 0.15, -s * 0.864, s * 0.06, s * 0.05, 0.3, 0, Math.PI * 2); ctx.fillStyle = steel(ctx, s * 0.09, 0, s * 0.21, 0); ctx.fill(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = s * 0.01; ctx.stroke();
  // kalkan (sağ kolunda)
  ctx.fillStyle = "#7a1f2b"; ctx.beginPath(); ctx.arc(s * 0.2, -s * 0.66, s * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = s * 0.015; ctx.stroke();
  ctx.fillStyle = steel(ctx, s * 0.15, -s * 0.7, s * 0.25, -s * 0.6); ctx.beginPath(); ctx.arc(s * 0.2, -s * 0.66, s * 0.05, 0, Math.PI * 2); ctx.fill();
  // baş: yüz, miğfer, zincir yakalık
  ctx.fillStyle = "#7d8792"; ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.9); ctx.lineTo(s * 0.1, -s * 0.9); ctx.lineTo(s * 0.08, -s * 1.0); ctx.lineTo(-s * 0.08, -s * 1.0); ctx.fill();
  ctx.fillStyle = "#c99a74"; ctx.beginPath(); ctx.arc(-s * 0.01, -s * 1.03, s * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2a1a12"; ctx.beginPath(); ctx.ellipse(-s * 0.03, -s * 0.985, s * 0.05, s * 0.025, 0, 0, Math.PI); ctx.fill();   // bıyık
  ctx.fillStyle = "#1a1410"; ctx.fillRect(-s * 0.055, -s * 1.045, s * 0.02, s * 0.01);
  ctx.fillStyle = steel(ctx, -s * 0.1, 0, s * 0.1, 0);
  ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 1.06); ctx.quadraticCurveTo(-s * 0.09, -s * 1.2, 0, -s * 1.27); ctx.quadraticCurveTo(s * 0.09, -s * 1.2, s * 0.1, -s * 1.06); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c9a24a"; ctx.fillRect(-s * 0.1, -s * 1.08, s * 0.2, s * 0.025);
  ctx.strokeStyle = "#9aa4b0"; ctx.lineWidth = s * 0.012; ctx.beginPath(); ctx.moveTo(0, -s * 1.27); ctx.lineTo(0, -s * 1.34); ctx.stroke();   // tepelik
  ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.arc(0, -s * 1.345, s * 0.012, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#9aa4b0"; ctx.fillRect(-s * 0.015, -s * 1.07, s * 0.012, s * 0.08);   // burunluk
  // kılıç kolu: omuzdan; açı: dinlenmede öne-aşağı, kalkınca yukarı-arkaya, inişte oyuncuya
  const sx = -s * 0.14, sy = -s * 0.86;
  const a = lerp(lerp(2.6, 4.4, raise), 2.2, swing);   // 2.6: öne aşağı · 4.4: yukarı · 2.2: ileri vuruş
  const hx = sx + Math.cos(a) * s * 0.29, hy = sy + Math.sin(a) * s * 0.29, ex = sx + Math.cos(a - 0.4) * s * 0.155, ey = sy + Math.sin(a - 0.4) * s * 0.155;
  blade(ctx, hx, hy, a - 0.35 + swing * 0.3, s * 0.62);
  kol(ctx, [sx, sy, ex, ey, hx, hy], [s * 0.052, s * 0.042, s * 0.038], { fill: "#6a1f28", line: "#2a0a10", lw: s * 0.008, trim: "#c9a24a", hand: { skin: "#c99a74", len: s * 0.09, pose: "fist" } });
  ctx.beginPath(); ctx.ellipse(sx - s * 0.004, sy - s * 0.004, s * 0.066, s * 0.058, -0.3, 0, Math.PI * 2); ctx.fillStyle = steel(ctx, sx - s * 0.06, sy, sx + s * 0.06, sy); ctx.fill(); ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = s * 0.01; ctx.stroke();   // omuzluk kolu zırha bağlar
  ctx.restore();
}

// Oyuncu: ön planda, sırtı dönük; kaftan rengi oyuncunun kıyafetinden
function player(ctx, x, y, s, look, lunge, slash) {
  const robe = (look && look.robe) || "#2f6b55", trim = (look && look.trim) || "#e3c06a", dk = k => shadeHex(robe, k), line = dk(0.5), SK = "#dcae86";
  ctx.save(); ctx.translate(x, y); ctx.rotate(-lunge * 0.06); ctx.lineJoin = "round"; ctx.lineCap = "round";
  const lw = Math.max(1.4, s * 0.012), P = (col, d, st = line) => { ctx.beginPath(); d(); ctx.fillStyle = col; ctx.fill(); if (st) { ctx.strokeStyle = st; ctx.lineWidth = lw; ctx.stroke(); } };
  // kaftan: omuzdan bele daralır, etek kıvrımlı açılır
  const govde = () => { ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 1.13); ctx.quadraticCurveTo(-s * 0.24, -s * 1.12, -s * 0.255, -s * 1.0); ctx.quadraticCurveTo(-s * 0.22, -s * 0.78, -s * 0.175, -s * 0.6); ctx.quadraticCurveTo(-s * 0.25, -s * 0.3, -s * 0.36, s * 0.04); ctx.lineTo(s * 0.36, s * 0.04); ctx.quadraticCurveTo(s * 0.25, -s * 0.3, s * 0.175, -s * 0.6); ctx.quadraticCurveTo(s * 0.22, -s * 0.78, s * 0.255, -s * 1.0); ctx.quadraticCurveTo(s * 0.24, -s * 1.12, s * 0.1, -s * 1.13); ctx.closePath(); }, fill = kumas(ctx, robe, -s * 0.3, s * 0.34);
  govde(); ctx.strokeStyle = line; ctx.lineWidth = lw * 1.6; ctx.stroke(); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = dk(0.68); ctx.lineWidth = lw * 0.9; for (const [a, b] of [[-0.12, -0.24], [-0.05, -0.1], [0.05, 0.11], [0.12, 0.25]]) { ctx.beginPath(); ctx.moveTo(a * s, -s * 0.55); ctx.quadraticCurveTo(a * s * 1.1, -s * 0.3, b * s, s * 0.02); ctx.stroke(); }
  for (const [a, b] of [[-0.05, -0.08], [0.05, 0.08]]) { ctx.beginPath(); ctx.moveTo(a * s, -s * 0.62); ctx.quadraticCurveTo(b * s, -s * 0.78, b * s * 1.5, -s * 0.94); ctx.stroke(); }
  // sırtta işlemeli şemse, etek yırtmacında şerit
  ctx.strokeStyle = trim; ctx.lineWidth = lw * 1.2; ctx.beginPath(); ctx.ellipse(0, -s * 0.9, s * 0.07, s * 0.1, 0, 0, Math.PI * 2); ctx.stroke(); ctx.fillStyle = trim; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.52; ctx.beginPath(); ctx.ellipse(Math.cos(a) * s * 0.034, -s * 0.9 + Math.sin(a) * s * 0.05, s * 0.014, s * 0.02, a + 1.57, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-s * 0.02, s * 0.04); ctx.lineTo(0, -s * 0.52); ctx.lineTo(s * 0.02, s * 0.04); ctx.stroke();
  // ipek kuşak, düğümü ve sarkan ucu; belde kın
  ctx.save(); ctx.translate(-s * 0.17, -s * 0.56); ctx.rotate(0.55); ctx.fillStyle = "#4a2414"; ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = lw; ctx.beginPath(); ctx.roundRect(-s * 0.03, 0, s * 0.06, s * 0.52, s * 0.03); ctx.fill(); ctx.stroke(); ctx.fillStyle = "#e3c06a"; for (const v of [0.02, 0.22, 0.46]) ctx.fillRect(-s * 0.034, s * v, s * 0.068, s * 0.03); ctx.restore();
  P("#8a1f2b", () => { ctx.moveTo(-s * 0.18, -s * 0.655); ctx.quadraticCurveTo(0, -s * 0.62, s * 0.18, -s * 0.655); ctx.lineTo(s * 0.18, -s * 0.55); ctx.quadraticCurveTo(0, -s * 0.515, -s * 0.18, -s * 0.55); ctx.closePath(); }, "#4a0a14");
  ctx.strokeStyle = "#e3c06a"; ctx.lineWidth = lw * 0.8; for (const v of [-0.62, -0.585]) { ctx.beginPath(); ctx.moveTo(-s * 0.175, s * v); ctx.quadraticCurveTo(0, s * (v + 0.035), s * 0.175, s * v); ctx.stroke(); }
  P("#8a1f2b", () => { ctx.moveTo(s * 0.04, -s * 0.56); ctx.lineTo(s * 0.12, -s * 0.56); ctx.lineTo(s * 0.13, -s * 0.3); ctx.lineTo(s * 0.05, -s * 0.3); ctx.closePath(); }, "#4a0a14"); ctx.strokeStyle = "#e3c06a"; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(s * (0.055 + i * 0.017), -s * 0.3); ctx.lineTo(s * (0.055 + i * 0.017), -s * 0.265); ctx.stroke(); }
  // sol kol: denge için yana açık
  kol(ctx, [-s * 0.185, -s * 1.03, -s * 0.33, -s * 0.84, -s * 0.36, -s * 0.62], [s * 0.078, s * 0.066, s * 0.06], { fill, line, trim, lw: lw * 0.8, fuse: govde, hand: { skin: SK, len: s * 0.15, pose: "rest", side: -1 } });
  // ense, kürk yaka, sarığın arkası
  P(SK, () => { ctx.moveTo(-s * 0.055, -s * 1.22); ctx.lineTo(s * 0.055, -s * 1.22); ctx.lineTo(s * 0.065, -s * 1.1); ctx.lineTo(-s * 0.065, -s * 1.1); ctx.closePath(); }, null); P("#efe4cc", () => { ctx.moveTo(-s * 0.115, -s * 1.1); ctx.quadraticCurveTo(0, -s * 1.19, s * 0.115, -s * 1.1); ctx.quadraticCurveTo(0, -s * 1.06, -s * 0.115, -s * 1.1); }, "#b8a888");
  P(SK, () => { ctx.ellipse(0, -s * 1.28, s * 0.098, s * 0.115, 0, 0, Math.PI * 2); }, shadeHex("#dcae86", 0.7)); P("#3a2414", () => { ctx.moveTo(-s * 0.092, -s * 1.27); ctx.quadraticCurveTo(0, -s * 1.17, s * 0.092, -s * 1.27); ctx.lineTo(s * 0.09, -s * 1.34); ctx.lineTo(-s * 0.09, -s * 1.34); ctx.closePath(); }, null);
  for (const d of [-1, 1]) P(SK, () => ctx.ellipse(d * s * 0.1, -s * 1.27, s * 0.018, s * 0.03, 0, 0, Math.PI * 2), shadeHex("#dcae86", 0.7));
  drawSarik(ctx, 0, -s * 1.3, s * 0.118, { cap: "#a8202e", w: 1.02, h: 1.05, ry: s * 0.125, plume: look && look.plume ? "#fbf7ee" : null, back: true });
  // kılıç kolu: sağ omuzdan sipahiye doğru; kritikte yukarıdan aşağı savurma
  const sx = s * 0.185, sy = -s * 1.03, a = slash ? lerp(-1.9, 0.2, ease(slash)) : lerp(-0.5, -0.3, lunge), hx = sx + Math.cos(a) * s * 0.42, hy = sy + Math.sin(a) * s * 0.42;
  blade(ctx, hx, hy, a - 0.25, s * 0.95, trim);
  kol(ctx, [sx, sy, sx + Math.cos(a + 0.35) * s * 0.22, sy + Math.sin(a + 0.35) * s * 0.22, hx, hy], [s * 0.078, s * 0.066, s * 0.06], { fill, line, trim, lw: lw * 0.8, fuse: govde, hand: { skin: SK, len: s * 0.15, pose: "fist" } });
  ctx.restore();
}
