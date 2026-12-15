// Ok atma mini oyunu: nişangâh salınır, rüzgâr sürükler; dokun ya da boşluğa bas, oku bırak.
import { R } from "./state.js";
import { paint, shade } from "./art.js";
import { drawTraining, target } from "./art2.js";

export function archery(cv, { skill = 10, m = 720, arrows = 5, wind: windMul = 1, onShot } = {}) {
  return new Promise(resolve => {
    R.hold = true;
    const shots = [];
    let t0 = performance.now(), flying = null, done = false, raf = 0;
    let wind = (Math.random() * 2 - 1);
    const amp = Math.max(0.25, 1.1 - skill / 60);     // beceri arttıkça salınım daralır
    const speed = 1.1 + Math.max(0, 40 - skill) / 40;  // ve yavaşlar
    let geo = { tx: 0, ty: 0, r: 1 };

    const aim = now => {
      const t = (now - t0) / 1000 * speed;
      return [Math.sin(t * 1.7) * amp * 0.9 + Math.sin(t * 0.6) * 0.2, Math.cos(t * 2.3) * amp * 0.75];
    };
    const ringScore = d => d < 0.2 ? 10 : d < 0.4 ? 8 : d < 0.6 ? 6 : d < 0.8 ? 4 : d < 1 ? 2 : 0;
    const total = () => shots.reduce((a, s) => a + s.score, 0);

    function frame(now) {
      paint(cv, (ctx, w, h) => {
        drawTraining(ctx, w, h, m, { noTargets: true });
        const r = Math.min(w, h) * 0.26, tx = w * 0.62, ty = h * 0.55;
        geo = { tx, ty, r };
        target(ctx, tx, ty, r);
        // vurulan oklar
        for (const s of shots) arrowAt(ctx, tx + s.x * r, ty + s.y * r, r);
        if (flying) {
          const k = Math.min(1, (now - flying.at) / 260);
          const sx = w * 0.05, sy = h * 0.9, ex = tx + flying.x * r, ey = ty + flying.y * r;
          const x = sx + (ex - sx) * k, y = sy + (ey - sy) * k - Math.sin(k * Math.PI) * h * 0.12;
          ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 18, y + 6); ctx.lineTo(x, y); ctx.stroke();
          if (k >= 1) { shots.push(flying); onShot && onShot(flying); flying = null; if (shots.length >= arrows) finish(); }
        } else if (!done) {
          const [ax, ay] = aim(now);
          const x = tx + (ax + wind * 0.25 * windMul) * r, y = ty + ay * r;
          ctx.strokeStyle = "#ecd08c"; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(x, y, r * 0.12, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - r * 0.2, y); ctx.lineTo(x + r * 0.2, y); ctx.moveTo(x, y - r * 0.2); ctx.lineTo(x, y + r * 0.2); ctx.stroke();
        }
        // bilgi şeridi
        ctx.fillStyle = "rgba(20,5,9,.78)"; ctx.fillRect(0, 0, w, 40);
        ctx.fillStyle = "#f4e8cc"; ctx.font = "600 16px 'Source Sans 3', sans-serif"; ctx.textBaseline = "middle"; ctx.textAlign = "left";
        ctx.fillText("Ok " + Math.min(shots.length + 1, arrows) + "/" + arrows + "   Puan " + total(), 12, 20);
        ctx.textAlign = "right";
        ctx.fillText("Rüzgâr " + (wind > 0.15 ? "→" : wind < -0.15 ? "←" : "·") + "   Dokun ya da boşluk: bırak", w - 12, 20);
      });
      if (!done) raf = requestAnimationFrame(frame);
    }
    function shoot() {
      if (flying || done) return;
      const [ax, ay] = aim(performance.now());
      const x = ax + wind * 0.25 * windMul + (Math.random() - 0.5) * 0.06, y = ay + (Math.random() - 0.5) * 0.06;
      const d = Math.hypot(x, y);
      flying = { x, y, score: ringScore(d), at: performance.now() };
      wind = Math.max(-1, Math.min(1, wind + (Math.random() - 0.5) * 0.6));
    }
    const onPointer = e => { e.preventDefault(); shoot(); };
    const onKey = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); shoot(); } };
    function finish() {
      done = true;
      cancelAnimationFrame(raf);
      cv.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey, true);
      R.hold = false;
      setTimeout(() => resolve({ score: total(), shots }), 350);
    }
    cv.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey, true);
    raf = requestAnimationFrame(frame);
  });
}

function arrowAt(ctx, x, y, r) {
  ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - r * 0.22, y + r * 0.1); ctx.stroke();
  ctx.fillStyle = shade("#f2ead6", 1); ctx.beginPath(); ctx.moveTo(x - r * 0.22, y + r * 0.1); ctx.lineTo(x - r * 0.3, y + r * 0.06); ctx.lineTo(x - r * 0.27, y + r * 0.15); ctx.fill();
  ctx.fillStyle = "#1a0a06"; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
}
