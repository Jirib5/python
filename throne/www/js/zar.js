// Kâtiple zar: kemik zarları avucunda sallar, bırakınca atarsın. Koridorda ayak sesi duyulunca zarları minderin
// altına saklamazsan yakalanırsın. Oyun sırasında dünya saati durur. Sonuç: { net, caught, hands }.
import { _t } from "./i18n.js";
import { overlay } from "./boards.js";
import { sound } from "./audio.js";
import { S } from "./state.js";
import { rug } from "./zengin.js";

const TAU = Math.PI * 2, MAXH = 5;
const PIP = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function die(c, x, y, s, n, rot, up = 0) {
  c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(x + 4 + up * 0.3, y + s * 0.5 + up * 0.4, s * 0.62, s * 0.24, 0, 0, TAU); c.fill();
  c.save(); c.translate(x, y - up); c.rotate(rot);
  const h = s / 2; c.fillStyle = "#b99f6c"; c.beginPath(); c.roundRect(-h, -h + s * 0.14, s, s, s * 0.2); c.fill();   // kemik zar: yan yüzü koyu
  const g = c.createLinearGradient(-h, -h, h, h); g.addColorStop(0, "#fffaf0"); g.addColorStop(1, "#e4d3ab"); c.fillStyle = g; c.beginPath(); c.roundRect(-h, -h, s, s, s * 0.2); c.fill(); c.strokeStyle = "#8a7040"; c.lineWidth = 1.2; c.stroke();
  for (const [a, b] of PIP[n]) { c.fillStyle = n === 1 ? "#a81e1e" : "#2a1a10"; c.beginPath(); c.arc(a * s * 0.26, b * s * 0.26, s * (n === 1 ? 0.13 : 0.085), 0, TAU); c.fill(); }
  c.restore();
}
const d6 = () => 1 + Math.floor(Math.random() * 6);

export function playZar({ purse = 0, risk = 0.3 } = {}) {
  return new Promise(done => {
    const o = overlay("zar", "katip", _t("Kâtip Mehmed Efendi"), _t("Zar"));
    o.board.innerHTML = `<canvas class="zcv" tabindex="0" aria-label="${_t("Zar minderi")}"></canvas><div class="zbtn"></div>`;
    const cv = o.board.querySelector(".zcv"), bt = o.board.querySelector(".zbtn");
    const G = { st: "bahis", stake: 5, hand: 0, net: 0, me: [3, 4], him: [2, 5], meA: null, himA: null, shake: 0, alarm: 0, hid: 0, over: false, shown: false };
    const buttons = list => { bt.innerHTML = ""; for (const [t, fn, k] of list) { const b = document.createElement("button"); b.type = "button"; b.className = "b s " + (k || ""); b.textContent = t; b.onclick = fn; bt.appendChild(b); } };
    const left = () => purse + G.net;
    const end = caught => { if (G.over) return; G.over = true; clearTimeout(G.tm); clearTimeout(G.tm2); setTimeout(() => { cancelAnimationFrame(raf); o.close(); done({ net: G.net, caught, hands: G.hand }); }, caught ? 1700 : 500); };
    const bets = () => {
      G.st = "bahis";
      if (left() < 5 || G.hand >= MAXH) { o.say(G.hand >= MAXH ? _t("Bu kadar yeter, şehzadem. Mühür kurumadan işime döneyim.") : _t("Keseniz boşaldı, şehzadem. Burada bırakalım."), "sakin"); buttons([[_t("Kalk"), () => end(false)]]); return; }
      o.status(_t("Ortaya kaç akçe koyacaksın?") + ` ${G.hand + 1}/${MAXH}`);
      buttons([5, 10, 20].filter(v => v <= left()).map(v => [v + " " + _t("akçe"), () => { G.stake = v; ready(); }]).concat([[_t("Kalk"), () => end(false)]]));
    };
    const ready = () => { G.st = "hazir"; G.meA = G.himA = null; o.status(_t("Mindere basılı tut: zarlar avucunda döner. Bırakınca atarsın.")); buttons([]); };
    const roll = who => { const a = { t0: performance.now(), r: [d6(), d6()], sx: who === "me" ? 0.5 : 0.5, sp: [Math.random() * 6 + 9, Math.random() * 6 + 9], e: [[0.36 + Math.random() * 0.08, Math.random() * 0.06], [0.56 + Math.random() * 0.08, Math.random() * 0.06]] }; G[who + "A"] = a; for (let i = 0; i < 4; i++) setTimeout(() => sound("click"), 260 + i * 150); return a; };
    const throwMe = () => {
      if (G.st !== "salla") return;
      G.st = "at"; G.me = roll("me").r; o.status("");
      // ayak sesi: eldeki risk; saklamak için göz kırpma payı Gözlemle uzar
      const al = Math.random() < risk;
      G.tm = setTimeout(() => {
        if (al) return alarm();
        hisTurn();
      }, 1200);
    };
    const hisTurn = () => { G.st = "o"; o.say(_t("Şimdi sıra bende…"), "sakin"); G.him = roll("him").r; G.tm = setTimeout(score, 1300); };
    const alarm = () => {
      G.st = "alarm"; G.alarm = performance.now(); const ms = 1700 + Math.min(900, ((S && S.p && S.p.traits.gozlem) || 0) * 25); G.alMs = ms;
      sound("hit"); G.tm2 = setInterval(() => sound("hit"), 420);
      o.say(_t("Ayak sesi! Çabuk, saklayın!"), "saskin"); o.status(_t("Koridordan biri geliyor!"));
      buttons([[_t("Zarları sakla"), () => { if (G.st !== "alarm") return; clearInterval(G.tm2); clearTimeout(G.tm); G.st = "sakli"; G.hid = performance.now(); buttons([]); o.status(_t("Bayram Ağa kapıdan bakıyor… Siz deftere eğilmişsiniz.")); G.tm = setTimeout(() => { G.hid = 0; o.say(_t("Gitti. Yüreğim ağzıma geldi, şehzadem."), "gulumser"); hisTurn(); }, 2200); }, "z-al"]]);
      G.tm = setTimeout(() => { clearInterval(G.tm2); G.st = "yakalandi"; buttons([]); o.say(_t("Eyvah…"), "endiseli"); o.status(_t("Bayram Ağa kapıda. Zarları gördü.")); end(true); }, ms);
    };
    const score = () => {
      const a = G.me[0] + G.me[1], b = G.him[0] + G.him[1]; G.hand++; G.st = "sonuc";
      const dbl = G.me[0] === G.me[1] && a > b;   // çift atıp kazanan iki katını alır
      if (a > b) { G.net += G.stake * (dbl ? 2 : 1); sound("chime"); o.say(dbl ? _t("Bir de çift! Talih sizi seviyor, şehzadem.") : _t("Bu el sizin, şehzadem."), "saskin"); }
      else if (a < b) { G.net -= G.stake; sound("hit"); o.say(_t("Bu el benim. Kızmaca yok."), "gulumser"); }
      else o.say(_t("Berabere. Akçeler yerinde."), "sakin");
      o.status(`${a} – ${b}`);
      G.tm = setTimeout(bets, 1500);
    };
    cv.onpointerdown = e => { e.preventDefault(); if (G.st !== "hazir") return; G.st = "salla"; G.sh0 = performance.now(); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* yapay olay */ } };
    cv.onpointerup = cv.onpointercancel = throwMe;
    cv.onkeydown = e => { if ((e.key === " " || e.key === "Enter") && G.st === "hazir") { e.preventDefault(); G.st = "salla"; G.sh0 = performance.now(); setTimeout(throwMe, 500); } };
    o.onQuit(() => { if (G.st === "bahis" || G.st === "hazir") end(false); });
    o.ov.querySelector(".bquit").textContent = _t("Kalk");
    let raf = 0;
    const draw = now => {
      raf = requestAnimationFrame(draw);
      const dpr = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(), W = r.width, H = r.height; if (!W) return;
      if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const c = cv.getContext("2d"); c.setTransform(W * dpr / 520, 0, 0, H * dpr / 270, 0, 0);
      c.fillStyle = "#3a1c10"; c.fillRect(0, 0, 520, 270); rug(c, 14, 12, 492, 246, "#6e1a26");
      // yeşil çuha minder, ortasında bakır sini gibi altın halka
      c.fillStyle = "#1f4a38"; c.beginPath(); c.roundRect(60, 40, 400, 190, 22); c.fill(); c.strokeStyle = "#c9a24a"; c.lineWidth = 3; c.stroke(); c.strokeStyle = "rgba(201,162,74,.4)"; c.lineWidth = 1; c.beginPath(); c.roundRect(70, 50, 380, 170, 16); c.stroke();
      c.beginPath(); c.moveTo(80, 135); c.lineTo(440, 135); c.stroke();
      c.fillStyle = "#e8d2a0"; c.font = "600 13px Georgia, serif"; c.textAlign = "left"; c.fillText(_t("Kâtip"), 82, 70); c.fillText(_t("Sen"), 82, 212);
      // ortadaki akçeler
      for (let i = 0; i < Math.min(12, G.stake / 5 * 3); i++) { const x = 398 + (i % 4) * 9, y = 142 - Math.floor(i / 4) * 5; c.fillStyle = "#c8ccd2"; c.beginPath(); c.ellipse(x, y, 8, 5, 0, 0, TAU); c.fill(); c.strokeStyle = "#7c828a"; c.lineWidth = 1; c.stroke(); }
      const throwDraw = (A, yy, from) => { if (!A) return; const u = Math.min(1, (now - A.t0) / 1000), k = 1 - Math.pow(1 - u, 3);
        A.r.forEach((n, i) => { const [ex, ey] = A.e[i], x = (260 + (i ? 20 : -20)) * (1 - k) + ex * 520 * k, y = from * (1 - k) + (yy + ey * 270 - 8) * k, hop = Math.abs(Math.sin(u * Math.PI * 3)) * 34 * (1 - u); die(c, x, y, 34, u < 0.85 ? 1 + Math.floor(now / 60 + i * 3) % 6 : n, (1 - k) * A.sp[i] + (i ? 0.2 : -0.15), hop); }); };
      if (G.st !== "sakli" && G.st !== "yakalandi" || G.st === "yakalandi") {
        throwDraw(G.himA, 92, -30); throwDraw(G.meA, 180, 290);
        if (G.st === "hazir" || G.st === "salla") { const s = G.st === "salla"; for (const i of [0, 1]) die(c, 240 + i * 42 + (s ? Math.sin(now / 28 + i * 2) * 9 : 0), 184 + (s ? Math.cos(now / 23 + i) * 7 : 0), 34, s ? 1 + Math.floor(now / 55 + i * 2) % 6 : 5 - i, s ? Math.sin(now / 40 + i) * 0.7 : i ? 0.12 : -0.1); }
      }
      if (G.st === "sakli") {   // defter açılmış, zarlar minderin altında
        c.fillStyle = "#6a3a1a"; c.fillRect(170, 84, 180, 110); c.fillStyle = "#f4ead0"; c.fillRect(176, 88, 82, 100); c.fillRect(262, 88, 82, 100); c.strokeStyle = "rgba(60,40,20,.55)"; c.lineWidth = 1.4;
        for (const x of [184, 270]) for (let i = 0; i < 7; i++) { c.beginPath(); for (let q = 0; q <= 66; q += 4) c.lineTo(x + q, 102 + i * 12 + Math.sin(q * 0.9 + i * 2) * 2); c.stroke(); }
      }
      if (G.st === "alarm") { const u = Math.min(1, (now - G.alarm) / G.alMs); c.fillStyle = `rgba(160,20,20,${0.18 + 0.14 * Math.sin(now / 70)})`; c.fillRect(0, 0, 520, 270); c.fillStyle = "rgba(20,4,6,.8)"; c.fillRect(110, 124, 300, 14); c.fillStyle = "#e8533a"; c.fillRect(112, 126, 296 * (1 - u), 10); }
      if (G.st === "yakalandi") { c.fillStyle = "rgba(10,2,4,.45)"; c.fillRect(0, 0, 520, 270); }
      c.textAlign = "right"; c.fillStyle = G.net < 0 ? "#f0a090" : "#ffe6a0"; c.font = "700 15px Georgia, serif"; c.fillText((G.net > 0 ? "+" : "") + G.net + " " + _t("akçe"), 440, 70);
    };
    raf = requestAnimationFrame(draw);
    o.say(_t("Babanız duyarsa ikimizin de başı yanar, şehzadem. Kulağınız koridorda olsun."), "supheli");
    bets();
    if (typeof window !== "undefined") window.__zar = G;
  });
}
