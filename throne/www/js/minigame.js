// Ok atma mini oyunu: nişangâh salınır, rüzgâr sürükler; dokun ya da boşluğa bas, oku bırak.
import { _t } from "./i18n.js";
import { R } from "./state.js";
import { paint, shade } from "./art.js";
import { drawTraining, target } from "./art2.js";
import { drawFlat } from "./flat.js";

// Seviyeler: 1 yakın hedef · 2 uzak · 3 küçük · 4 hareketli · 5 atlı okçuluk · 6 elma · 7 mum
export const ARCH_LV = [
  null,
  { r: 0.26, wind: 0.8, move: 0 },
  { r: 0.21, wind: 1.25, move: 0 },
  { r: 0.16, wind: 1.2, move: 0 },
  { r: 0.20, wind: 1, move: 0.32 },
  { r: 0.20, wind: 0.8, move: 0.42, mounted: true },
  { r: 0.045, wind: 0.9, move: 0, kind: "elma" },   // 6: direk üstünde elma: vur ya da ıska
  { r: 0.034, wind: 0.7, move: 0, kind: "mum" },    // 7: mumun alevi: söndür ya da ıska
];

export function archery(cv, { skill = 10, m = 720, arrows = 5, wind: windMul = 1, onShot, level = 1, title = "" } = {}) {
  return new Promise(resolve => {
    R.hold = true;
    const L = ARCH_LV[level] || ARCH_LV[1];
    windMul *= L.wind;
    const shots = [];
    let t0 = performance.now(), flying = null, done = false, raf = 0, doneAt = 0;
    let wind = (Math.random() * 2 - 1);
    const amp = Math.max(0.20, 0.9 - skill / 50);     // beceri arttıkça salınım daralır
    const speed = 1.0 + Math.max(0, 40 - skill) / 45;  // ve yavaşlar
    let ready = performance.now(), holdAt = 0, bonusHits = 0;
    let bonus = null; // { x, y, from, to }: kısa süre beliren altın halka
    let geo = { tx: 0, ty: 0, r: 1, cx: 0, u: 1 };

    // nefes: basılı tutunca nişan durulur (2,5 sn), sonra kol titrer
    const breath = now => {
      if (!holdAt) return { k: 1, left: 1 };
      const d = (now - holdAt) / 1000;
      if (d < 2.5) return { k: 1 - 0.5 * Math.min(1, d / 0.25), left: 1 - d / 2.5 };
      return { k: 1.7 + Math.sin(now / 40) * 0.25, left: 0 };
    };
    // her oktan sonra 2 sn: yay yeniden gerilir, nişan geniş başlar ve durulur
    const settle = now => 1 + 0.9 * Math.max(0, 1 - (now - ready) / 2000);
    const targetX = now => L.move ? Math.sin((now - t0) / 1000 * (L.mounted ? 1.25 : 0.8)) * L.move : 0;
    const aim = now => {
      const t = (now - t0) / 1000 * speed, k = settle(now) * breath(now).k, a = amp * k;
      let x = Math.sin(t * 1.7) * a * 0.9 + Math.sin(t * 0.6) * 0.2 * Math.min(1, k), y = Math.cos(t * 2.3) * a * 0.75;
      if (L.mounted) y += Math.sin((now - t0) / 1000 * 9) * 0.18 * (holdAt ? 0.75 : 1); // at sırtında sarsıntı
      return [x, y];
    };
    const ringScore = d => L.kind ? (d < 1 ? 10 : 0) : d < 0.2 ? 10 : d < 0.4 ? 8 : d < 0.6 ? 6 : d < 0.8 ? 4 : d < 1 ? 2 : 0;
    let lastHit = -9999;   // elma düşer / mum söner, sonra yenisi konur
    const total = () => shots.reduce((a, s) => a + s.score + (s.bonus || 0), 0);

    // elma: direğin tepesinde; vurulunca düşer, yenisi konur · mum: alevi vurulunca söner, duman çıkar, yeniden yakılır
    function special(ctx, w, h, tx, ty, r, u, now) {
      const Z = Math.min(w, h), gone = now - lastHit < 1100, k = Math.min(1, (now - lastHit) / 1100);
      const night = m >= 1140 || m < 330, foot = ty + Z * 0.3;
      if (L.kind === "mum" && night) { ctx.fillStyle = "rgba(6,4,16,.5)"; ctx.fillRect(0, 0, w, h); }
      ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(tx, foot, Z * 0.05, Z * 0.01, 0, 0, Math.PI * 2); ctx.fill();
      if (L.kind === "elma") {
        ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = Math.max(4, Z * 0.014); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(tx, ty + r); ctx.lineTo(tx, foot); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tx - Z * 0.03, foot); ctx.lineTo(tx, foot - Z * 0.04); ctx.lineTo(tx + Z * 0.03, foot); ctx.stroke();
        if (!gone || k < 1) {
          const ay = gone ? ty + k * k * (foot - ty - r) : ty;   // vurulan elma düşer
          ctx.fillStyle = "#b8282a"; ctx.beginPath(); ctx.arc(tx, ay, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.arc(tx - r * 0.35, ay - r * 0.35, r * 0.25, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#3a2a14"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ay - r); ctx.lineTo(tx + r * 0.2, ay - r * 1.4); ctx.stroke();
          ctx.fillStyle = "#4a7a2a"; ctx.beginPath(); ctx.ellipse(tx + r * 0.45, ay - r * 1.25, r * 0.35, r * 0.15, -0.4, 0, Math.PI * 2); ctx.fill();
          if (gone) arrowAt(ctx, tx, ay, Z * 0.05);
        }
      } else {
        const top = ty + r * 1.3, cw = Z * 0.022, ch = Z * 0.09, table = top + ch;
        ctx.fillStyle = "#5a3a22"; ctx.fillRect(tx - Z * 0.07, table, Z * 0.14, Z * 0.018);   // sehpa
        ctx.fillRect(tx - Z * 0.055, table, Z * 0.012, foot - table); ctx.fillRect(tx + Z * 0.043, table, Z * 0.012, foot - table);
        ctx.fillStyle = "#c9a24a"; ctx.beginPath(); ctx.ellipse(tx, table, Z * 0.035, Z * 0.008, 0, 0, Math.PI * 2); ctx.fill();   // şamdan
        ctx.fillStyle = "#efe4c8"; ctx.fillRect(tx - cw / 2, top, cw, ch);   // mum
        ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, top); ctx.lineTo(tx, top - r * 0.5); ctx.stroke();
        if (gone) {   // duman
          for (let i = 0; i < 5; i++) { ctx.fillStyle = `rgba(210,210,210,${0.4 * (1 - k)})`; ctx.beginPath(); ctx.arc(tx + Math.sin(i + now / 200) * 4, ty - i * r * 1.2 - k * r * 3, r * (0.5 + i * 0.25), 0, Math.PI * 2); ctx.fill(); }
        } else {
          const f = 1 + 0.12 * Math.sin(now / 70), R0 = r * (night ? 10 : 5), gl = ctx.createRadialGradient(tx, ty, 1, tx, ty, R0);
          gl.addColorStop(0, `rgba(255,200,100,${night ? 0.55 : 0.3})`); gl.addColorStop(1, "rgba(255,200,100,0)");
          ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(tx, ty, R0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#ffb43a"; ctx.beginPath(); ctx.ellipse(tx, ty, r * 0.6, r * f, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#fff4c0"; ctx.beginPath(); ctx.ellipse(tx, ty + r * 0.25, r * 0.28, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    function frame(now) {
      // bonus halka: ok yokken arada bir belirir
      if (!L.kind && !done && !flying && !bonus && now - ready > 900 && Math.random() < 0.004) {
        const an = Math.random() * Math.PI * 2, rr = 0.35 + Math.random() * 0.75;
        bonus = { x: Math.cos(an) * rr, y: Math.sin(an) * rr * 0.8, from: now, to: now + 1700 };
      }
      if (bonus && now > bonus.to && !flying) bonus = null;
      paint(cv, (ctx, w, h) => {
        const bg = drawFlat(ctx, w, h, m, "okmeydani", { fy: 0.7, noTalk: true });
        if (!bg) drawTraining(ctx, w, h, m, { noTargets: true });
        const u = Math.min(w, h) * 0.26, r = Math.min(w, h) * L.r, cx = w * 0.62, tx = cx + targetX(now) * w * 0.3, ty = h * 0.55;
        geo = { tx, ty, r, cx, u };
        if (L.mounted) { // akan çayır çizgileri: at dörtnala
          ctx.strokeStyle = "rgba(244,232,204,.25)"; ctx.lineWidth = 2;
          for (let i = 0; i < 9; i++) { const x = (w - ((now / 2.2 + i * 137) % (w + 80))); const y = h * (0.78 + (i % 3) * 0.06); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y); ctx.stroke(); }
        }
        if (L.kind) special(ctx, w, h, tx, ty, r, u, now); else {
        // nişan tahtasının ayakları ve gölgesi
        ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(tx, ty + r * 1.55, r * 0.9, r * 0.12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = Math.max(3, r * 0.07); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(tx - r * 0.45, ty + r * 0.6); ctx.lineTo(tx - r * 0.7, ty + r * 1.55); ctx.moveTo(tx + r * 0.45, ty + r * 0.6); ctx.lineTo(tx + r * 0.7, ty + r * 1.55); ctx.moveTo(tx, ty + r * 0.8); ctx.lineTo(tx + r * 0.15, ty + r * 1.5); ctx.stroke();
        }
        // rüzgârda dalgalanan sancak: yönü gösterir
        const fx = w * 0.12, fy = h * 0.22, wd = wind * windMul, tt = now / 1000;
        ctx.strokeStyle = "#2a1a10"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, h * 0.62); ctx.lineTo(fx, fy); ctx.stroke();
        ctx.fillStyle = "#b0222e"; ctx.beginPath(); ctx.moveTo(fx, fy);
        for (let i = 0; i <= 8; i++) ctx.lineTo(fx + i * 7 * (wd >= 0 ? 1 : -1) * (0.4 + Math.abs(wd)), fy + Math.sin(tt * 7 - i * 0.7) * 3);
        for (let i = 8; i >= 0; i--) ctx.lineTo(fx + i * 7 * (wd >= 0 ? 1 : -1) * (0.4 + Math.abs(wd)), fy + 22 + Math.sin(tt * 7 - i * 0.7) * 3);
        ctx.fill();
        if (!L.kind) target(ctx, tx, ty, r);
        // bonus altın halka
        if (bonus) {
          const life = Math.min(1, (bonus.to - now) / 300), bx = tx + bonus.x * r, by = ty + bonus.y * r, br = r * 0.16;
          ctx.save(); ctx.globalAlpha = Math.max(0.2, life);
          ctx.shadowColor = "rgba(232,194,122,.9)"; ctx.shadowBlur = 14;
          ctx.strokeStyle = "#E8C27A"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bx, by, br * (1 + Math.sin(now / 90) * 0.08), 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = "rgba(232,194,122,.35)"; ctx.fill(); ctx.restore();
        }
        // vurulan oklar (hedefle birlikte kayar)
        for (const s of shots) if (!L.kind || !s.score) arrowAt(ctx, tx + s.x * r, ty + s.y * r, L.kind ? u * 0.2 : r);
        if (flying) {
          const k = Math.min(1, (now - flying.at) / 260);
          const sx = w * 0.05, sy = h * 0.9, ex = tx + flying.x * r, ey = ty + flying.y * r;
          const x = sx + (ex - sx) * k, y = sy + (ey - sy) * k - Math.sin(k * Math.PI) * h * 0.12;
          ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 18, y + 6); ctx.lineTo(x, y); ctx.stroke();
          if (k >= 1) {
            if (bonus && Math.hypot(flying.x - bonus.x, flying.y - bonus.y) < 0.2) { flying.bonus = 5; bonusHits++; }
            bonus = null;
            flying.hitAt = now; shots.push(flying); onShot && onShot(flying); if (flying.score) lastHit = now; flying = null; ready = now;
            if (shots.length >= arrows) finish();
            else if (pend) { const p = pend; pend = 0; holdAt = now; if (p === 2) shoot(); }
          }
        } else if (!done) {
          const [ax, ay] = aim(now);
          const x = cx + (ax + wind * 0.25 * windMul) * u, y = ty + ay * u;
          const steady = holdAt && breath(now).left > 0;
          ctx.strokeStyle = steady ? "#bfe3a0" : "#ecd08c"; ctx.lineWidth = 2.5;
          const rr = L.kind ? u * 0.6 : r;   // küçük hedefte de nişangâh görünsün
          ctx.beginPath(); ctx.arc(x, y, rr * 0.12, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - rr * 0.2, y); ctx.lineTo(x + rr * 0.2, y); ctx.moveTo(x, y - rr * 0.2); ctx.lineTo(x, y + rr * 0.2); ctx.stroke();
        }
        // bilgi şeridi
        ctx.fillStyle = "rgba(18,4,7,.8)"; ctx.fillRect(0, 0, w, 40); ctx.fillStyle = "rgba(232,194,122,.45)"; ctx.fillRect(0, 40, w, 1);
        const fsz = w < 520 ? 13 : 16;
        ctx.fillStyle = "#f4e8cc"; ctx.font = _t`600 ${fsz}px Spectral, Georgia, serif`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
        ctx.fillText(_t("Ok ") + Math.min(shots.length + 1, arrows) + "/" + arrows + _t(" · Puan ") + total(), 12, 20);
        if (title && w >= 520) { ctx.textAlign = "center"; ctx.fillStyle = "#E8C27A"; ctx.fillText(title, w / 2, 20); ctx.fillStyle = "#f4e8cc"; }
        ctx.textAlign = "right";
        ctx.fillText(_t("Rüzgâr ") + (wind > 0.15 ? "→" : wind < -0.15 ? "←" : _t("yok")), w - 12, 20);
        // nefes çubuğu
        if (!done && !flying) {
          const bw = Math.min(180, w * 0.35), bx = 12, by = h - 22, br = breath(now);
          ctx.fillStyle = "rgba(18,4,7,.75)"; ctx.fillRect(bx - 4, by - 18, bw + 8, 30);
          ctx.fillStyle = "rgba(244,232,204,.2)"; ctx.fillRect(bx, by, bw, 7);
          ctx.fillStyle = !holdAt ? "rgba(191,227,160,.6)" : br.left > 0 ? "#bfe3a0" : "#D9695A";
          ctx.fillRect(bx, by, bw * (holdAt ? Math.max(0.03, br.left) : 1), 7);
          ctx.font = _t`italic ${fsz - 2}px Spectral, Georgia, serif`; ctx.textAlign = "left"; ctx.fillStyle = "#f4e8cc";
          ctx.fillText(!holdAt ? (settle(now) > 1.05 ? _t("Yay geriliyor…") : _t("Nefes")) : br.left > 0 ? _t("Nefesini tutuyorsun") : _t("Kolun titriyor, bırak!"), bx, by - 8);
        }
        if (!shots.length && !flying && !holdAt) { ctx.textAlign = "center"; ctx.font = _t`italic ${fsz}px Spectral, Georgia, serif`; const tw = Math.min(w - 20, 380); ctx.fillStyle = "rgba(18,4,7,.7)"; ctx.fillRect(w / 2 - tw / 2, h - 62, tw, 26); ctx.fillStyle = "#f4e8cc"; ctx.fillText(_t("Basılı tut: nefes tut · bırak: ok çıkar"), w / 2, h - 49); }
        // her isabetin puanı, okun üstünde büyükçe belirip yükselir
        const big = Math.max(26, Math.min(w, h) * 0.11);
        for (const sh of shots) {
          const a = (now - sh.hitAt) / 1100; if (a > 1) continue;
          const px = tx + sh.x * r, py = ty + sh.y * r - r * 0.25 - a * r * 0.5;
          ctx.save(); ctx.globalAlpha = 1 - a * a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = _t`600 ${Math.round(big * (1 + 0.25 * (1 - a)))}px "Cormorant Garamond", Georgia, serif`;
          ctx.lineWidth = 5; ctx.strokeStyle = "rgba(18,4,7,.85)"; const txt = L.kind && sh.score ? (L.kind === "elma" ? _t("Elma!") : _t("Söndü!")) : sh.score || sh.bonus ? "+" + (sh.score + (sh.bonus || 0)) + (sh.bonus ? " ★" : "") : _t("Iska");
          ctx.strokeText(txt, px, py); ctx.fillStyle = sh.bonus || sh.score >= 8 ? "#E8C27A" : sh.score ? "#F4E7CC" : "#D9695A"; ctx.fillText(txt, px, py);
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
          const tt = total(), hn = shots.filter(x => x.score).length, word = L.kind ? (hn >= 4 ? _t("Usta işi!") : hn >= 3 ? _t("Çok iyi") : hn >= 2 ? _t("Fena değil") : _t("Daha çok talim gerek")) : tt >= 45 ? _t("Mükemmel!") : tt >= 40 ? _t("Çok iyi") : tt >= 35 ? _t("İyi") : tt >= 20 ? _t("Fena değil") : _t("Daha çok talim gerek");
          ctx.fillText(word + " · " + shots.filter(x => x.score).length + "/" + arrows + _t(" isabet") + (bonusHits ? " · ★" + bonusHits : ""), w / 2, h / 2 + big * 1.25);
          ctx.restore();
        }
      });
      if (!done || now - doneAt < 2300) raf = requestAnimationFrame(frame);
    }
    let pend = 0; // ok uçarken basılırsa kaybolmasın: 1 basılı, 2 bırakıldı
    function hold() { if (done || holdAt) return; if (flying) { pend = 1; return; } holdAt = performance.now(); }
    function shoot() {
      if (flying || done) return;
      const now = performance.now(), [ax, ay] = aim(now), g = geo;
      holdAt = 0;
      // nişan sahada salınır; hedef küçükse ya da kayıyorsa isabet zorlaşır
      const x = ((g.cx + (ax + wind * 0.25 * windMul + (Math.random() - 0.5) * 0.06) * g.u) - g.tx) / g.r, y = (ay + (Math.random() - 0.5) * 0.06) * g.u / g.r;
      const d = Math.hypot(x, y);
      flying = { x, y, score: ringScore(d), at: now };
      wind = Math.max(-1, Math.min(1, wind + (Math.random() - 0.5) * 0.6));
    }
    const onDown = e => { e.preventDefault(); hold(); };
    const onUp = e => { if (pend === 1) { pend = 2; return; } if (!holdAt) return; e.preventDefault(); shoot(); };
    const onKey = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) hold(); } };
    const onKeyUp = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); e.stopImmediatePropagation(); if (pend === 1) pend = 2; else if (holdAt) shoot(); } };
    function finish() {
      done = true; doneAt = performance.now() + 250;
      cv.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("keyup", onKeyUp, true);
      R.hold = false;
      setTimeout(() => resolve({ score: total(), shots, bonus: bonusHits }), 2500);
    }
    cv.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("keyup", onKeyUp, true);
    raf = requestAnimationFrame(frame);
  });
}

function arrowAt(ctx, x, y, r) {
  ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - r * 0.22, y + r * 0.1); ctx.stroke();
  ctx.fillStyle = shade("#f2ead6", 1); ctx.beginPath(); ctx.moveTo(x - r * 0.22, y + r * 0.1); ctx.lineTo(x - r * 0.3, y + r * 0.06); ctx.lineTo(x - r * 0.27, y + r * 0.15); ctx.fill();
  ctx.fillStyle = "#1a0a06"; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
}
