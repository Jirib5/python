// Ok atma mini oyunu: nişangâh salınır, rüzgâr sürükler; dokun ya da boşluğa bas, oku bırak.
import { _t } from "./i18n.js";
import { birakilir } from "./birak.js";
import { R } from "./state.js";
import { paint } from "./art.js";
import { drawFlat } from "./flat.js";
import { okCiz, yay, atBoynu } from "./yayel.js";
import { nisan, kabak, rayli, elmaDiregi, elma, mumDiregi } from "./talimart.js";
import { saplanik } from "./sehzadeok.js";
import { horseDraw } from "./horse.js";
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

export function archery(cv, { skill = 10, m = 720, arrows = 5, wind: windMul = 1, onShot, level = 1, title = "", halk = false } = {}) {
  return new Promise(coz => {
    const resolve = birakilir(coz, () => { done = true; cancelAnimationFrame(raf); cv.removeEventListener("pointerdown", onDown); window.removeEventListener("pointerup", onUp); window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKeyUp, true); });
    R.hold = true;
    document.querySelectorAll("#toasts > *").forEach(e => e.remove());   // bildirimler puan şeridini örtmesin
    const L = ARCH_LV[level] || ARCH_LV[1], at = L.mounted ? horseDraw() : null;
    windMul *= L.wind;
    const shots = [];
    let t0 = performance.now(), flying = null, done = false, raf = 0, doneAt = 0;
    let wind = (Math.random() * 2 - 1);
    const amp = Math.max(0.22, 1.3 - skill / 28);     // beceri arttıkça salınım daralır (acemi el çok titrer)
    const speed = 1.0 + Math.max(0, 40 - skill) / 45;  // ve yavaşlar
    let ready = performance.now(), holdAt = 0;
    let geo = { tx: 0, ty: 0, r: 1, cx: 0, u: 1 };
    // kamera (1.73): nefes tutunca hedefe sokulur, ok uçarken peşinden gider, isabette sarsılır
    const az = azHareket(); let kam = L.mounted ? 1.06 : 1, inik = 0, son = performance.now(), kalp = 0, seri = 0, vur = null;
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
    const ringScore = d => L.kind ? (d < 1 ? 10 : 0) : d < 0.24 ? 10 : d < 0.43 ? 8 : d < 0.62 ? 6 : d < 0.81 ? 4 : d < 1 ? 2 : 0;   // halkalar talimart.halkalar ile aynı
    let lastHit = -9999;   // elma düşer / mum söner, sonra yenisi konur
    const yaziAlt = () => { const y = document.getElementById("story"), a = y && y.getBoundingClientRect(), b = cv.getBoundingClientRect(); return a && a.height && a.left < b.right - 20 && a.right > b.left + 20 && a.top < b.top + b.height * 0.5 && a.bottom > b.top ? a.bottom - b.top : 0; };   // telefonda resmin üstüne gelen yazının altı
    const total = () => shots.reduce((a, s) => a + s.score, 0);

    // nişan: meydanın içinde, sahnenin ölçüsüyle (1200 × 800) çizilir; ayakları yere basar, ışığı sahneyle aynıdır
    const kacan = (g, X, Y) => { if (X > 372 && X < 840 && Y > 298 && Y < 388) return 8; return 0; };   // ıskalayan ok geriden sete saplanır: görünen boyu
    function nisanCiz(g, V, now) {
      const { x, y, r } = V, yer = 320 + 1.65 * r / (L.r >= 0.26 ? 1 : L.r >= 0.2 ? 0.86 : L.r >= 0.1 ? 0.6 : 0.075), t = now / 1000, gone = now - lastHit < 1300, k = Math.min(1, (now - lastHit) / 1100);
      const tit = s => { const d = (now - s.hitAt) / 1000; return d < 0.8 ? Math.sin(d * 70) * 0.16 * Math.exp(-d * 6) : 0; };
      for (const [i, s] of shots.entries()) if (!s.score && L.kind !== "mum") { const X = x + s.x * r, Y = y + s.y * r, b = kacan(g, X, Y); if (b) saplanik(g, X, Y, b, i, tit(s)); }
      if (L.kind === "elma") {
        elmaDiregi(g, x, y, r, 860);
        if (!gone) { const b = Math.min(1, (now - lastHit - 1300) / 200); g.save(); g.translate(x, y + r * 0.9); g.scale(b, b); elma(g, 0, -r * 0.9, r); g.restore(); }
        else { g.save(); g.translate(x + k * r * 5, y - Math.sin(Math.min(1, k * 2.4) * Math.PI) * r * 0.8 + k * k * 620); g.rotate(k * 2.6); elma(g, 0, 0, r); okCizgi(g, r); g.restore(); }   // vurulan elma okla birlikte direğin ardına düşer
      } else if (L.kind === "mum") { mumDiregi(g, x, y, r, 860); for (const [i, s] of shots.entries()) if (!s.score && Math.abs(s.x) < 7 && s.y > -5.8) saplanik(g, x + s.x * r, y + s.y * r, Math.max(15, r * 1.3), i, tit(s)); }
      else if (L.move && !L.mounted) rayli(g, x, y, r, yer, { cx: V.cx, amp: V.amp, a: -Math.cos((now - t0) / 1000 * 0.8) * 0.05 + Math.sin(t * 2.1) * 0.012 });
      else if (L.r < 0.2) kabak(g, x, y, r, yer); else nisan(g, x, y, r, yer);
      if (!L.kind) for (const [i, s] of shots.entries()) if (s.score) saplanik(g, x + s.x * r, y + s.y * r, Math.max(20, r * 0.27), i, tit(s));
    }
    const okCizgi = (g, r) => { g.save(); g.translate(r * 1.7, r * 0.5); g.rotate(0.28); okCiz(g, r * 4.6, 0.7); g.restore(); };
    // mumun alevi: geceye karışmasın diye sahnenin karanlığından sonra çizilir; sönünce duman
    function alev(ctx, tx, ty, r, now) {
      const gone = now - lastHit < 1300, k = Math.min(1, (now - lastHit) / 1300);
      if (gone) { for (let i = 0; i < 7; i++) { const q = (k * 1.6 + i / 7) % 1; ctx.fillStyle = `rgba(214,214,208,${0.42 * (1 - q) * (1 - k * 0.7)})`; ctx.beginPath(); ctx.arc(tx + Math.sin(i * 1.7 + now / 260 + q * 3) * r * (0.2 + q * 0.7), ty + r * 0.6 - q * r * 5.4, r * (0.16 + q * 0.5), 0, 7); ctx.fill(); } return; }
      const es = wind * windMul, f = 1 + 0.09 * Math.sin(now / 73) + 0.05 * Math.sin(now / 31), e = Math.sin(now / 190) * 0.1 + es * 0.26, R0 = r * 7, gl = ctx.createRadialGradient(tx, ty, r * 0.4, tx, ty, R0); gl.addColorStop(0, "rgba(255,206,110,.5)"); gl.addColorStop(0.35, "rgba(255,180,80,.2)"); gl.addColorStop(1, "rgba(255,170,70,0)"); ctx.fillStyle = gl; ctx.fillRect(tx - R0, ty - R0, R0 * 2, R0 * 2);
      const dil = (renk, w, u, d) => { ctx.fillStyle = renk; ctx.beginPath(); ctx.moveTo(tx, ty + r * d); ctx.bezierCurveTo(tx - r * w, ty + r * d * 0.9, tx - r * w * 0.86, ty - r * 0.1, tx + e * r * u, ty - r * u * f); ctx.bezierCurveTo(tx + r * w * 0.86, ty - r * 0.1, tx + r * w, ty + r * d * 0.9, tx, ty + r * d); ctx.fill(); };
      dil("rgba(255,140,40,.85)", 0.78, 1.42, 0.96); dil("#ffc244", 0.6, 1.16, 0.92); dil("#fff0b4", 0.36, 0.72, 0.86); const mv = ctx.createLinearGradient(0, ty + r * 0.4, 0, ty + r * 0.96); mv.addColorStop(0, "rgba(110,140,220,0)"); mv.addColorStop(1, "rgba(80,110,210,.5)"); ctx.fillStyle = mv; ctx.beginPath(); ctx.ellipse(tx, ty + r * 0.66, r * 0.3, r * 0.28, 0, 0, 7); ctx.fill();
    }
    function frame(now) {
      paint(cv, (ctx, w, h) => {
        const dt = Math.min(0.1, (now - son) / 1000); son = now;
        const tutma = holdAt && !flying && !done ? yumusak((now - holdAt) / 700) : 0, hk = vur && now - vur.at < 620 ? 1 : 0, uk = flying ? k01((now - flying.at) / ucus(flying)) : 0;
        if (tutma && now - kalp > 620) { kalp = now; if (breath(now).left < 0.55) sound("kalp"); }
        const taban = L.mounted ? 1.06 : 1, hedef = az || done ? taban : flying ? 1.18 + 0.95 * yumusak(uk) : hk ? 2.05 : taban + 0.2 * tutma; kam += (hedef - kam) * Math.min(1, dt * (flying || hk ? 9 : 5));
        ctx.save();
        { const u0 = Math.min(w, h), F = [w * 0.62 + targetX(now) * w * 0.3, h * 0.55], sr = hk && !az ? Math.max(0, 1 - (now - vur.at) / 260) * u0 * (vur.s ? 0.016 : 0.005) : 0; ctx.translate(F[0] * (1 - kam) + (w / 2 - F[0]) * k01((kam - 1.25) / 0.8) + Math.sin(now / 13) * sr, F[1] * (1 - kam) + Math.cos(now / 17) * sr + (L.mounted && !az ? Math.sin(now / 1000 * 9 + 1.2) * h * 0.014 : 0)); ctx.scale(kam, kam); }
        const u = Math.min(w, h) * 0.26, r = Math.min(w, h) * L.r, cx = w * 0.62, tx = cx + targetX(now) * w * 0.3, ty = h * 0.55, wd = wind * windMul; geo = { tx, ty, r, cx, u };
        const s0 = Math.max(w / 1200, h / 800), yan = L.mounted ? -targetX(now) * w * 0.3 / s0 / (r / s0 / 0.86) : 0;   // at üstünde: hedefin kaydığı kadar meydan da kayar
        drawFlat(ctx, w, h, m, "okmeydani", { noTalk: true, ruzgar: wd, yan, halk, alkis: vur && vur.s >= 6 ? (now - vur.at) / 1000 : 99, hedef: g => { const a = (w - 1200 * s0) * 0.5, b = (h - 800 * s0) * 0.25; nisanCiz(g, { x: (tx - a) / s0, y: (ty - b) / s0, r: r / s0, cx: (cx - a) / s0, amp: L.move * w * 0.3 / s0 }, now); } });
        if (L.kind === "mum") alev(ctx, tx, ty, r, now);
        if (flying) {
          const k = Math.min(1, (now - flying.at) / ucus(flying)), kk = 1 - Math.pow(1 - k, 1.7);
          const sx = w * 0.4, sy = h * 0.8, ex = tx + flying.x * r, ey = ty + flying.y * r, L0 = q => [sx + (ex - sx) * q, sy + (ey - sy) * q - Math.sin(q * Math.PI) * h * 0.1];
          const [x, y] = L0(kk), [x1, y1] = L0(Math.max(0, kk - 0.05)), a = Math.atan2(y - y1, x - x1) || 0, b = Math.min(w, h) * (0.34 - 0.24 * kk);
          if (!az) for (let i = 0; i < 14; i++) { const g = has(i * 3) * Math.PI * 2, q = (has(i) + now / 260) % 1, d = u * (0.7 + q * 1.8); ctx.strokeStyle = `rgba(255,250,230,${0.34 * Math.sin(q * Math.PI)})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ex + Math.cos(g) * d, ey + Math.sin(g) * d); ctx.lineTo(ex + Math.cos(g) * (d + u * 0.35), ey + Math.sin(g) * (d + u * 0.35)); ctx.stroke(); }   // hız çizgileri
          ctx.save(); ctx.translate(x, y); ctx.rotate(a); okCiz(ctx, b, now / 60); ctx.restore();
          if (k >= 1) {
            flying.hitAt = now; vur = { at: now, s: flying.score, ust: yaziAlt() }; seri = flying.score >= 8 ? seri + 1 : 0; flying.seri = seri; if (flying.score >= 10) sfx("zafer"); shots.push(flying); onShot && onShot(flying); if (flying.score) lastHit = now; flying = null; ready = now;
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
        if (at && !done) atBoynu(ctx, w * 0.55, h * (0.81 + inik * 0.3) + (az ? 0 : Math.sin(now / 1000 * 9) * h * 0.016), Math.min(w, h) * 0.48, at, az ? 0 : now / 1000 * 9 / (Math.PI * 2));
        if (!done) yay(ctx, w, h + inik * h * 0.62, tutma, nis, flying ? (now - flying.at) / 1000 : 9, !flying && !hk, now);
        if (tutma || flying) { const g = ctx.createRadialGradient(w * 0.6, h * 0.55, Math.min(w, h) * 0.35, w * 0.6, h * 0.55, Math.max(w, h) * 0.75), a = flying ? 0.62 : 0.55 * tutma; g.addColorStop(0, "rgba(10,3,6,0)"); g.addColorStop(1, `rgba(10,3,6,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
        if (vur && shots.length && !done) { const sh = shots[shots.length - 1], q = (now - vur.at) / 1000; if (q < 1.1 && (sh.score >= 10 && !L.kind || sh.seri > 1)) { const b = Math.min(w, h) * (0.13 + 0.07 * Math.max(0, 1 - q * 5)), KY = Math.max(h * 0.24, vur.ust + Math.min(w, h) * 0.09); ctx.save(); ctx.globalAlpha = Math.min(1, (1.1 - q) * 3); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `700 ${Math.round(b)}px "Cormorant Garamond", Georgia, serif`; ctx.lineWidth = b * 0.16; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(40,8,6,.92)"; const T = sh.score >= 10 && !L.kind ? _t("KRİTİK!") : _t("Seri ×{}").replace("{}", sh.seri); ctx.strokeText(T, w / 2, KY); ctx.fillStyle = "#ffe06a"; ctx.fillText(T, w / 2, KY); if (sh.score >= 10 && !L.kind && sh.seri > 1) { ctx.font = `700 ${Math.round(b * 0.5)}px "Cormorant Garamond", Georgia, serif`; const T2 = _t("Seri ×{}").replace("{}", sh.seri); ctx.strokeText(T2, w / 2, KY + b * 0.75); ctx.fillText(T2, w / 2, KY + b * 0.75); } ctx.restore(); } }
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
          const px0 = tx + Math.max(-1.2, Math.min(1.2, sh.x)) * r, py0 = ty + Math.max(-1.2, Math.min(1.2, sh.y)) * r - a * u * 0.4; let px = px0 * kam + tx * (1 - kam) + (w / 2 - tx) * k01((kam - 1.25) / 0.8), py = py0 * kam + ty * (1 - kam);
          ctx.save(); ctx.globalAlpha = 1 - a * a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.font = _t`600 ${Math.round(big * (1 + 0.25 * (1 - a)))}px "Cormorant Garamond", Georgia, serif`;
          ctx.lineWidth = 5; ctx.strokeStyle = "rgba(18,4,7,.85)"; const txt = L.kind && sh.score ? (L.kind === "elma" ? _t("Elma!") : _t("Söndü!")) : sh.score ? "+" + sh.score : _t("Iska");
          const en = ctx.measureText(txt).width; px = Math.min(w - en / 2 - 8, px + en / 2 + u * 0.3); py = Math.max(40 + big, py);   // isabetin sağında: "KRİTİK!" yazısını örtmesin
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
          const tt = total(), hn = shots.filter(x => x.score).length, word = L.kind ? (hn >= 4 ? _t("Usta işi!") : hn >= 3 ? _t("Çok iyi") : hn >= 2 ? _t("Fena değil") : _t("Daha çok talim gerek")) : tt >= 45 ? _t("Mükemmel!") : tt >= 40 ? _t("Çok iyi") : tt >= 35 ? _t("İyi") : tt >= 20 ? _t("Fena değil") : _t("Daha çok talim gerek");
          ctx.fillText(word + " · " + shots.filter(x => x.score).length + "/" + arrows + _t(" isabet"), w / 2, h / 2 + big * 1.25);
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
      setTimeout(() => resolve({ score: total(), shots }), 2500);
    }
    cv.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("keyup", onKeyUp, true);
    raf = requestAnimationFrame(frame);
  });
}
