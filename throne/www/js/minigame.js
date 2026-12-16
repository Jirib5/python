// Ok atma mini oyunu: nişangâh salınır, rüzgâr sürükler; dokun ya da boşluğa bas, oku bırak.
import { _t } from "./i18n.js";
import { R } from "./state.js";
import { paint, shade } from "./art.js";
import { drawTraining, target } from "./art2.js";
import { drawFlat } from "./flat.js";

export function archery(cv, { skill = 10, m = 720, arrows = 5, wind: windMul = 1, onShot } = {}) {
  return new Promise(resolve => {
    R.hold = true;
    const shots = [];
    let t0 = performance.now(), flying = null, done = false, raf = 0, doneAt = 0;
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
        const bg = drawFlat(ctx, w, h, m, "okmeydani", { fy: 0.7, noTalk: true });
        if (!bg) drawTraining(ctx, w, h, m, { noTargets: true });
        const r = Math.min(w, h) * 0.26, tx = w * 0.62, ty = h * 0.55;
        geo = { tx, ty, r };
        // nişan tahtasının ayakları ve gölgesi
        ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(tx, ty + r * 1.55, r * 0.9, r * 0.12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = Math.max(3, r * 0.07); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(tx - r * 0.45, ty + r * 0.6); ctx.lineTo(tx - r * 0.7, ty + r * 1.55); ctx.moveTo(tx + r * 0.45, ty + r * 0.6); ctx.lineTo(tx + r * 0.7, ty + r * 1.55); ctx.moveTo(tx, ty + r * 0.8); ctx.lineTo(tx + r * 0.15, ty + r * 1.5); ctx.stroke();
        // rüzgârda dalgalanan sancak: yönü gösterir
        const fx = w * 0.12, fy = h * 0.22, wd = wind * windMul, tt = now / 1000;
        ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, h * 0.62); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = "#b0222e"; ctx.beginPath(); ctx.moveTo(fx, fy);
        for (let i = 0; i <= 8; i++) ctx.lineTo(fx + i * 7 * (wd >= 0 ? 1 : -1) * (0.4 + Math.abs(wd)), fy + Math.sin(tt * 7 - i * 0.7) * 3);
        for (let i = 8; i >= 0; i--) ctx.lineTo(fx + i * 7 * (wd >= 0 ? 1 : -1) * (0.4 + Math.abs(wd)), fy + 22 + Math.sin(tt * 7 - i * 0.7) * 3);
        ctx.fill();
        target(ctx, tx, ty, r);
        // vurulan oklar
        for (const s of shots) arrowAt(ctx, tx + s.x * r, ty + s.y * r, r);
        if (flying) {
          const k = Math.min(1, (now - flying.at) / 260);
          const sx = w * 0.05, sy = h * 0.9, ex = tx + flying.x * r, ey = ty + flying.y * r;
          const x = sx + (ex - sx) * k, y = sy + (ey - sy) * k - Math.sin(k * Math.PI) * h * 0.12;
          ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 18, y + 6); ctx.lineTo(x, y); ctx.stroke();
          if (k >= 1) { flying.hitAt = now; shots.push(flying); onShot && onShot(flying); flying = null; if (shots.length >= arrows) finish(); }
        } else if (!done) {
          const [ax, ay] = aim(now);
          const x = tx + (ax + wind * 0.25 * windMul) * r, y = ty + ay * r;
          ctx.strokeStyle = "#ecd08c"; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(x, y, r * 0.12, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - r * 0.2, y); ctx.lineTo(x + r * 0.2, y); ctx.moveTo(x, y - r * 0.2); ctx.lineTo(x, y + r * 0.2); ctx.stroke();
        }
        // bilgi şeridi
        ctx.fillStyle = "rgba(18,4,7,.8)"; ctx.fillRect(0, 0, w, 40); ctx.fillStyle = "rgba(232,194,122,.45)"; ctx.fillRect(0, 40, w, 1);
        const fsz = w < 520 ? 13 : 16;
        ctx.fillStyle = "#f4e8cc"; ctx.font = _t`600 ${fsz}px Spectral, Georgia, serif`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
        ctx.fillText(_t("Ok ") + Math.min(shots.length + 1, arrows) + "/" + arrows + _t(" · Puan ") + total(), 12, 20);
        ctx.textAlign = "right";
        ctx.fillText(_t("Rüzgâr ") + (wind > 0.15 ? "→" : wind < -0.15 ? "←" : "yok"), w - 12, 20);
        if (!shots.length && !flying) { ctx.textAlign = "center"; ctx.font = _t`italic ${fsz}px Spectral, Georgia, serif`; ctx.fillStyle = "rgba(18,4,7,.7)"; ctx.fillRect(w / 2 - 130, h - 34, 260, 26); ctx.fillStyle = "#f4e8cc"; ctx.fillText(_t("Dokun ya da boşluk: oku bırak"), w / 2, h - 21); }
        // her isabetin puanı, okun üstünde büyükçe belirip yükselir
        const big = Math.max(26, Math.min(w, h) * 0.11);
        for (const sh of shots) {
          const a = (now - sh.hitAt) / 1100; if (a > 1) continue;
          const px = tx + sh.x * r, py = ty + sh.y * r - r * 0.25 - a * r * 0.5;
          ctx.save(); ctx.globalAlpha = 1 - a * a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = _t`600 ${Math.round(big * (1 + 0.25 * (1 - a)))}px "Cormorant Garamond", Georgia, serif`;
          ctx.lineWidth = 5; ctx.strokeStyle = "rgba(18,4,7,.85)"; const txt = sh.score ? "+" + sh.score : _t("Iska");
          ctx.strokeText(txt, px, py); ctx.fillStyle = sh.score >= 8 ? "#E8C27A" : sh.score ? "#F4E7CC" : "#D9695A"; ctx.fillText(txt, px, py);
          ctx.restore();
        }
        // oyun bitti: toplam puan ekranın ortasında
        if (done) {
          const a = Math.min(1, (now - doneAt) / 300);
          ctx.fillStyle = `rgba(18,4,7,${0.6 * a})`; ctx.fillRect(0, 0, w, h);
          ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = "#CDB894"; ctx.font = _t`italic ${Math.round(big * 0.45)}px Spectral, Georgia, serif`; ctx.fillText(_t("Toplam puan"), w / 2, h / 2 - big * 0.95);
          ctx.font = _t`600 ${Math.round(big * 1.9 * (1 + 0.15 * (1 - a)))}px "Cormorant Garamond", Georgia, serif`;
          ctx.shadowColor = "rgba(232,194,122,.6)"; ctx.shadowBlur = 24; ctx.fillStyle = "#E8C27A"; ctx.fillText(String(total()), w / 2, h / 2 + big * 0.15);
          ctx.shadowBlur = 0; ctx.fillStyle = "#F4E7CC"; ctx.font = _t`500 ${Math.round(big * 0.42)}px Spectral, Georgia, serif`;
          const tt = total(), word = tt >= 40 ? _t("Usta işi!") : tt >= 28 ? _t("Çok iyi") : tt >= 16 ? _t("Fena değil") : _t("Daha çok talim gerek");
          ctx.fillText(word + " · " + shots.filter(x => x.score).length + "/" + arrows + " isabet", w / 2, h / 2 + big * 1.25);
          ctx.restore();
        }
      });
      if (!done || now - doneAt < 2300) raf = requestAnimationFrame(frame);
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
      done = true; doneAt = performance.now() + 250;
      cv.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey, true);
      R.hold = false;
      setTimeout(() => resolve({ score: total(), shots }), 2500);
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
