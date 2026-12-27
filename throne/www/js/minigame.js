// Ok atma mini oyunu: nişangâh salınır, rüzgâr sürükler; dokun ya da boşluğa bas, oku bırak.
import { _t } from "./i18n.js";
import { birakilir } from "./birak.js";
import { R } from "./state.js";
import { paint, shade } from "./art.js";
import { drawTraining, target } from "./art2.js";
import { drawFlat } from "./flat.js";
import { k01, yumusak, azHareket, has } from "./canli.js";
import { sound, sfx } from "./audio.js";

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
  return new Promise(coz => {
    const resolve = birakilir(coz, () => { done = true; cancelAnimationFrame(raf); cv.removeEventListener("pointerdown", onDown); window.removeEventListener("pointerup", onUp); window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKeyUp, true); });
    R.hold = true;
    document.querySelectorAll("#toasts > *").forEach(e => e.remove());   // bildirimler puan şeridini örtmesin
    const L = ARCH_LV[level] || ARCH_LV[1];
    windMul *= L.wind;
    const shots = [];
    let t0 = performance.now(), flying = null, done = false, raf = 0, doneAt = 0;
    let wind = (Math.random() * 2 - 1);
    const amp = Math.max(0.22, 1.3 - skill / 28);     // beceri arttıkça salınım daralır (acemi el çok titrer)
    const speed = 1.0 + Math.max(0, 40 - skill) / 45;  // ve yavaşlar
    let ready = performance.now(), holdAt = 0, bonusHits = 0;
    let bonus = null; // { x, y, from, to }: kısa süre beliren altın halka
    let geo = { tx: 0, ty: 0, r: 1, cx: 0, u: 1 };
    // kamera (1.73): nefes tutunca hedefe sokulur, ok uçarken peşinden gider, isabette sarsılır
    const az = azHareket(); let kam = 1, inik = 0, son = performance.now(), kalp = 0, seri = 0, vur = null;
    const ucus = f => az ? 260 : f.score >= 10 ? 760 : f.score >= 8 ? 520 : 400;

    // nefes: basılı tutunca nişan durulur (2,5 sn), sonra kol titrer
    const breath = now => {
      if (!holdAt) return { k: 1, left: 1 };
      const d = (now - holdAt) / 1000;
      if (d < 2.5) return { k: 1 - 0.28 * Math.min(1, d / 0.25), left: 1 - d / 2.5 };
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
    const ringScore = d => L.kind ? (d < 1 ? 10 : 0) : d < 0.24 ? 10 : d < 0.43 ? 8 : d < 0.62 ? 6 : d < 0.81 ? 4 : d < 1 ? 2 : 0;   // halkalar art2.target ile aynı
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
      // bonus halka (kapalı)
      if (false) {   // 1.12: hedefin üstünde beliren altın halkalar kaldırıldı (kafa karıştırıyordu)
        const an = Math.random() * Math.PI * 2, rr = 0.35 + Math.random() * 0.75;
        bonus = { x: Math.cos(an) * rr, y: Math.sin(an) * rr * 0.8, from: now, to: now + 1700 };
      }
      if (bonus && now > bonus.to && !flying) bonus = null;
      paint(cv, (ctx, w, h) => {
        const dt = Math.min(0.1, (now - son) / 1000); son = now;
        const tutma = holdAt && !flying && !done ? yumusak((now - holdAt) / 700) : 0, hk = vur && now - vur.at < 620 ? 1 : 0, uk = flying ? k01((now - flying.at) / ucus(flying)) : 0;
        if (tutma && now - kalp > 620) { kalp = now; if (breath(now).left < 0.55) sound("kalp"); }
        const hedef = az || done ? 1 : flying ? 1.18 + 0.95 * yumusak(uk) : hk ? 2.05 : 1 + 0.2 * tutma; kam += (hedef - kam) * Math.min(1, dt * (flying || hk ? 9 : 5));
        ctx.save();
        { const u0 = Math.min(w, h), F = [w * 0.62 + targetX(now) * w * 0.3, h * 0.55], sr = hk && !az ? Math.max(0, 1 - (now - vur.at) / 260) * u0 * (vur.s ? 0.016 : 0.005) : 0; ctx.translate(F[0] * (1 - kam) + (w / 2 - F[0]) * k01((kam - 1.25) / 0.8) + Math.sin(now / 13) * sr, F[1] * (1 - kam) + Math.cos(now / 17) * sr); ctx.scale(kam, kam); }
        const bg = drawFlat(ctx, w, h, m, "okmeydani", { fy: 0.7, noTalk: true });
        if (!bg) drawTraining(ctx, w, h, m, { noTargets: true });
        const u = Math.min(w, h) * 0.26, r = Math.min(w, h) * L.r, cx = w * 0.62, tx = cx + targetX(now) * w * 0.3, ty = h * 0.55;
        geo = { tx, ty, r, cx, u };
        if (L.mounted) { // akan çayır çizgileri: at dörtnala
          ctx.strokeStyle = "rgba(244,232,204,.25)"; ctx.lineWidth = 2;
          for (let i = 0; i < 9; i++) { const x = (w - ((now / 2.2 + i * 137) % (w + 80))); const y = h * (0.78 + (i % 3) * 0.06); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40, y); ctx.stroke(); }
        }
        if (L.kind) special(ctx, w, h, tx, ty, r, u, now); else {
        // putanın gölgesi (toprak yığınını target() çizer)
        ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.beginPath(); ctx.ellipse(tx, ty + r * 1.22, r * 1.35, r * 0.12, 0, 0, Math.PI * 2); ctx.fill();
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
        for (const s of shots) if (!L.kind && s.score) arrowAt(ctx, tx + s.x * r, ty + s.y * r, L.kind ? u * 0.2 : r);
        if (flying) {
          const k = Math.min(1, (now - flying.at) / ucus(flying)), kk = 1 - Math.pow(1 - k, 1.7);
          const sx = w * 0.4, sy = h * 0.8, ex = tx + flying.x * r, ey = ty + flying.y * r, L0 = q => [sx + (ex - sx) * q, sy + (ey - sy) * q - Math.sin(q * Math.PI) * h * 0.1];
          const [x, y] = L0(kk), [x1, y1] = L0(Math.max(0, kk - 0.05)), a = Math.atan2(y - y1, x - x1) || 0, b = Math.min(w, h) * (0.34 - 0.24 * kk);
          if (!az) for (let i = 0; i < 14; i++) { const g = has(i * 3) * Math.PI * 2, q = (has(i) + now / 260) % 1, d = u * (0.7 + q * 1.8); ctx.strokeStyle = `rgba(255,250,230,${0.34 * Math.sin(q * Math.PI)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ex + Math.cos(g) * d, ey + Math.sin(g) * d); ctx.lineTo(ex + Math.cos(g) * (d + u * 0.35), ey + Math.sin(g) * (d + u * 0.35)); ctx.stroke(); }   // hız çizgileri
          ctx.save(); ctx.translate(x, y); ctx.rotate(a); okCiz(ctx, b, now / 60); ctx.restore();
          if (k >= 1) {
            if (bonus && Math.hypot(flying.x - bonus.x, flying.y - bonus.y) < 0.2) { flying.bonus = 5; bonusHits++; }
            bonus = null;
            flying.hitAt = now; vur = { at: now, s: flying.score }; seri = flying.score >= 8 ? seri + 1 : 0; flying.seri = seri; if (flying.score >= 10) sfx("zafer"); shots.push(flying); onShot && onShot(flying); if (flying.score) lastHit = now; flying = null; ready = now;
            if (shots.length >= arrows) finish();
            else if (pend) { const p = pend; pend = 0; holdAt = now; if (p === 2) shoot(); }
          }
        } else if (!done && !hk) {
          const [ax, ay] = aim(now);
          const x = cx + (ax + wind * 0.25 * windMul) * u, y = ty + ay * u;
          const steady = holdAt && breath(now).left > 0;
          ctx.strokeStyle = steady ? "#bfe3a0" : "#ecd08c"; ctx.lineWidth = 2.5;
          const rr = L.kind ? u * 0.6 : r;   // küçük hedefte de nişangâh görünsün
          ctx.beginPath(); ctx.arc(x, y, rr * 0.12, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - rr * 0.2, y); ctx.lineTo(x + rr * 0.2, y); ctx.moveTo(x, y - rr * 0.2); ctx.lineTo(x, y + rr * 0.2); ctx.stroke();
        }
        // isabet kıymıkları ve altın halka
        if (vur && now - vur.at < 700 && shots.length) { const q = (now - vur.at) / 700, sh = shots[shots.length - 1], x = tx + sh.x * r, y = ty + sh.y * r, n = sh.score >= 10 ? 22 : sh.score ? 11 : 6; for (let i = 0; i < n; i++) { const g = has(i + shots.length * 7) * Math.PI * 2, d = u * (0.1 + has(i + 40) * 0.55) * (1 - (1 - q) * (1 - q)); ctx.fillStyle = sh.score >= 10 ? `rgba(255,${200 + (i % 3) * 20},90,${1 - q})` : sh.score ? `rgba(226,196,140,${1 - q})` : `rgba(150,120,80,${0.8 * (1 - q)})`; ctx.beginPath(); ctx.arc(x + Math.cos(g) * d, y + Math.sin(g) * d + q * q * u * 0.2, u * 0.016 * (1.2 - q), 0, Math.PI * 2); ctx.fill(); } if (sh.score >= 8) { ctx.strokeStyle = `rgba(255,220,120,${0.9 * (1 - q)})`; ctx.lineWidth = u * 0.03 * (1 - q); ctx.beginPath(); ctx.arc(x, y, u * (0.08 + q * 0.75), 0, Math.PI * 2); ctx.stroke(); } }
        const [nx, ny] = aim(now), nis = [(cx + (nx + wind * 0.25 * windMul) * u) , ty + ny * u]; ctx.restore();
        // elindeki yay: tuttukça gerilir, bırakınca kiriş titrer
        inik += ((flying && now - flying.at > 90 || hk ? 1 : 0) - inik) * Math.min(1, dt * 9);
        if (!done) yay(ctx, w, h + inik * h * 0.62, tutma, nis, flying ? (now - flying.at) / 1000 : 9, !flying && !hk, now);
        if (tutma || flying) { const g = ctx.createRadialGradient(w * 0.6, h * 0.55, Math.min(w, h) * 0.35, w * 0.6, h * 0.55, Math.max(w, h) * 0.75), a = flying ? 0.62 : 0.55 * tutma; g.addColorStop(0, "rgba(10,3,6,0)"); g.addColorStop(1, `rgba(10,3,6,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
        if (vur && shots.length && !done) { const sh = shots[shots.length - 1], q = (now - vur.at) / 1000; if (q < 1.1 && (sh.score >= 10 && !L.kind || sh.seri > 1)) { const b = Math.min(w, h) * (0.13 + 0.07 * Math.max(0, 1 - q * 5)); ctx.save(); ctx.globalAlpha = Math.min(1, (1.1 - q) * 3); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `700 ${Math.round(b)}px "Cormorant Garamond", Georgia, serif`; ctx.lineWidth = b * 0.16; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(40,8,6,.92)"; const T = sh.score >= 10 && !L.kind ? _t("KRİTİK!") : _t("Seri ×{}").replace("{}", sh.seri); ctx.strokeText(T, w / 2, h * 0.24); ctx.fillStyle = "#ffe06a"; ctx.fillText(T, w / 2, h * 0.24); if (sh.score >= 10 && !L.kind && sh.seri > 1) { ctx.font = `700 ${Math.round(b * 0.5)}px "Cormorant Garamond", Georgia, serif`; const T2 = _t("Seri ×{}").replace("{}", sh.seri); ctx.strokeText(T2, w / 2, h * 0.24 + b * 0.75); ctx.fillText(T2, w / 2, h * 0.24 + b * 0.75); } ctx.restore(); } }
        // bilgi şeridi
        ctx.fillStyle = "rgba(18,4,7,.8)"; ctx.fillRect(0, 0, w, 40); ctx.fillStyle = "rgba(232,194,122,.45)"; ctx.fillRect(0, 40, w, 1);
        const fsz = w < 520 ? 15 : 17;
        ctx.fillStyle = "#f4e8cc"; ctx.font = _t`600 ${fsz}px Spectral, Georgia, serif`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
        ctx.fillText(_t("Ok ") + Math.min(shots.length + 1, arrows) + "/" + arrows + _t(" · Puan ") + total(), 12, 20);
        if (title && w >= 520) { ctx.textAlign = "center"; ctx.fillStyle = "#E8C27A"; ctx.fillText(title, w / 2, 20); ctx.fillStyle = "#f4e8cc"; }
        ctx.textAlign = "right";
        ctx.fillText(_t("Rüzgâr ") + (wind > 0.15 ? "→" : wind < -0.15 ? "←" : _t("yok")), w - 12, 20);
        // nefes çubuğu
        if (!done && !flying) {
          const bw = Math.min(180, w * 0.35), bx = 12, by = h - 22, br = breath(now);
          ctx.fillStyle = "rgba(18,4,7,.6)"; ctx.fillRect(bx - 5, by - 5, bw + 10, 17);
          ctx.fillStyle = "rgba(244,232,204,.2)"; ctx.fillRect(bx, by, bw, 7);
          ctx.fillStyle = !holdAt ? "rgba(191,227,160,.6)" : br.left > 0 ? "#bfe3a0" : "#D9695A";
          ctx.fillRect(bx, by, bw * (holdAt ? Math.max(0.03, br.left) : 1), 7);
        }
        // her isabetin puanı, okun üstünde büyükçe belirip yükselir
        const big = Math.max(26, Math.min(w, h) * 0.11);
        for (const sh of shots) {
          const a = (now - sh.hitAt) / 1100; if (a > 1) continue;
          const px0 = tx + sh.x * r, py0 = ty + sh.y * r - r * 0.25 - a * r * 0.5, px = px0 * kam + tx * (1 - kam) + (w / 2 - tx) * k01((kam - 1.25) / 0.8), py = py0 * kam + ty * (1 - kam);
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
      holdAt = 0; sound("bow");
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

// uçan ok: ucu sağda, tüyleri döner
export function okCiz(c, b, d) {
  c.lineCap = "round"; c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = b * 0.05; c.beginPath(); c.moveTo(-b, b * 0.05); c.lineTo(0, b * 0.05); c.stroke();
  c.strokeStyle = "#5a3418"; c.lineWidth = b * 0.045; c.beginPath(); c.moveTo(-b, 0); c.lineTo(-b * 0.08, 0); c.stroke(); c.strokeStyle = "#c08a50"; c.lineWidth = b * 0.016; c.beginPath(); c.moveTo(-b, -b * 0.008); c.lineTo(-b * 0.08, -b * 0.008); c.stroke();
  c.fillStyle = "#dfe6ee"; c.beginPath(); c.moveTo(b * 0.05, 0); c.lineTo(-b * 0.11, -b * 0.045); c.lineTo(-b * 0.08, 0); c.lineTo(-b * 0.11, b * 0.045); c.fill();
  for (let i = 0; i < 3; i++) { const k = Math.sin(d + i * 2.094) * b * 0.085; c.fillStyle = i ? "#f4ead2" : "#c0212e"; c.beginPath(); c.moveTo(-b * 0.76, 0); c.lineTo(-b * 0.84, k); c.lineTo(-b * 1.02, k); c.lineTo(-b * 0.97, 0); c.fill(); }
}
// Kendi elindeki kavisli Türk yayı. g: gerilme 0..1 · nis: nişan noktası · tit: bırakalı kaç sn · ok: kirişte ok var mı
export function yay(c, w, h, g, nis, tit, ok, now) {
  const H = c.canvas.clientHeight || h, b = Math.min(w * 0.75, H), x = w * 0.385 + (nis[0] - w * 0.6) * 0.12, y = H * 0.8 + (h - H) * 1.1 + (nis[1] - H * 0.55) * 0.12 + Math.sin(now / 900) * b * 0.006, bk = g * b * 0.045; c.save(); c.translate(x, y); c.rotate(-0.2); c.lineCap = "round"; c.lineJoin = "round";
  const U = [[-b * 0.115 - bk, -b * 0.5 + bk * 0.9], [-b * 0.115 - bk, b * 0.5 - bk * 0.9]], ti = tit < 0.4 ? Math.sin(tit * 95) * b * 0.03 * (1 - tit / 0.4) : 0, el = [-b * 0.12 - g * b * 0.2 + ti, b * 0.03 + g * b * 0.02];
  // kiriş
  c.strokeStyle = "#f2e6c8"; c.lineWidth = Math.max(1.4, b * 0.005); c.beginPath(); c.moveTo(...U[0]); c.lineTo(...el); c.lineTo(...U[1]); c.stroke();
  for (const s of [-1, 1]) for (const [r, k] of [["#2a120a", 0.042], ["#7a2418", 0.031], ["#d9a53c", 0.007]]) { c.strokeStyle = r; c.lineWidth = b * k; c.beginPath(); c.moveTo(0, s * b * 0.06); c.bezierCurveTo(b * 0.075, s * b * 0.2, b * 0.05 - bk, s * b * 0.36, -b * 0.05 - bk, s * (b * 0.43 - bk * 0.6)); c.quadraticCurveTo(-b * 0.1 - bk, s * (b * 0.455 - bk * 0.7), -b * 0.115 - bk, s * (b * 0.5 - bk * 0.9)); c.stroke(); }
  // ok
  if (ok) { const a = Math.atan2(-b * 0.02 - el[1], b * 0.1 - el[0]); c.save(); c.translate(el[0] + Math.cos(a) * b * 0.43, el[1] + Math.sin(a) * b * 0.43); c.rotate(a); okCiz(c, b * 0.42, 0.6); c.restore(); }
  // yayı tutan el ve kol
  c.strokeStyle = "#1f4a3b"; c.lineWidth = b * 0.12; c.beginPath(); c.moveTo(b * 0.02, b * 0.14); c.lineTo(b * 0.0, b * 0.5); c.stroke(); c.strokeStyle = "#e3b84c"; c.lineWidth = b * 0.022; c.beginPath(); c.moveTo(-b * 0.045, b * 0.095); c.lineTo(b * 0.085, b * 0.105); c.stroke();
  c.strokeStyle = "#2a120a"; c.lineWidth = b * 0.046; c.beginPath(); c.moveTo(0, -b * 0.075); c.lineTo(0, b * 0.075); c.stroke(); for (let i = 0; i < 4; i++) { const yy = -b * 0.045 + i * b * 0.032; c.fillStyle = "#93603f"; c.beginPath(); c.roundRect(-b * 0.036, yy - b * 0.016, b * 0.08, b * 0.034, b * 0.016); c.fill(); c.fillStyle = "#dca87f"; c.beginPath(); c.roundRect(-b * 0.034, yy - b * 0.016, b * 0.075, b * 0.027, b * 0.013); c.fill(); }
  // kirişi çeken el
  if (ok) { c.save(); c.translate(...el); c.strokeStyle = "#1f4a3b"; c.lineWidth = b * 0.11; c.beginPath(); c.moveTo(-b * 0.1, b * 0.07); c.lineTo(-b * 0.28, b * 0.3); c.stroke(); c.strokeStyle = "#e3b84c"; c.lineWidth = b * 0.02; c.beginPath(); c.moveTo(-b * 0.115, b * 0.015); c.lineTo(-b * 0.045, b * 0.1); c.stroke(); c.fillStyle = "#dca87f"; c.beginPath(); c.ellipse(-b * 0.045, b * 0.03, b * 0.052, b * 0.04, 0.5, 0, 7); c.fill(); for (let i = 0; i < 3; i++) { c.fillStyle = i % 2 ? "#cf9a72" : "#dca87f"; c.beginPath(); c.ellipse(-b * 0.008, b * (0.002 + i * 0.022), b * 0.03, b * 0.012, 0.15, 0, 7); c.fill(); } c.strokeStyle = "#e8dcc0"; c.lineWidth = b * 0.013; c.beginPath(); c.ellipse(-b * 0.03, -b * 0.006, b * 0.017, b * 0.012, 0.3, 0, 7); c.stroke(); c.restore(); }
  c.restore();
}

function arrowAt(ctx, x, y, r) {
  ctx.strokeStyle = "#3a2414"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - r * 0.22, y + r * 0.1); ctx.stroke();
  ctx.fillStyle = shade("#f2ead6", 1); ctx.beginPath(); ctx.moveTo(x - r * 0.22, y + r * 0.1); ctx.lineTo(x - r * 0.3, y + r * 0.06); ctx.lineTo(x - r * 0.27, y + r * 0.15); ctx.fill();
  ctx.fillStyle = "#1a0a06"; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
}
