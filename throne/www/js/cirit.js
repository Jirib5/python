// Cirit: atlı takım oyunu. Dört tur; her turda önce sen hücum edersin, sonra sana atılır.
// Hücum: rakibin peşinde dörtnala gidersin. Nişan çizgisi rakibin üstünde iner çıkar:
//   yeşil (binici) = isabet, kırmızı (at) = ayıp, hakem puan siler. Yaklaştıkça yeşil genişler,
//   ama çok beklersen rakip döner ve fırsat kaçar.
// Savunma: arkandaki rakip ciridini fırlatır. Halka daralıp sana gelince bas:
//   tam anında = ciridi havada yakalarsın (2 puan), biraz önce/sonra = eğilip savuşturursun,
//   kaçırırsan = vurulursun (rakibe 1 puan).
import { _t, isEN } from "./i18n.js";
import { R } from "./state.js";
import { paint } from "./art.js";
import { sky, hills, cypress } from "./flat.js";
import { gallopHorse } from "./anim.js";
import { crowd, rail, weatherFx } from "./race.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ROUNDS = 4, ATK_T = 3.4, FAR = 44, NEAR = 9;

export function ciritGame(cv, o) {
  const { horse, rider, foes, mates = [], m = 600, onEvent = () => {}, weather = { id: "acik", slip: 1 }, teamName = _t("Sizin takım"), foeName = _t("Karşı takım") } = o;
  const B = rider.binicilik || 0, C = rider.cesaret || 0, G = rider.gozlem || 0, K = rider.kuvvet || 0, bond = rider.bond ?? 30;
  const slip = weather.slip || 1, wet = weather.id === "yagmur" || weather.id === "kar";
  const st = {
    round: 1, phase: "intro", t: 0, t0: performance.now(), us: 0, them: 0, msgs: [], done: false, endAt: 0,
    hits: 0, fouls: 0, misses: 0, catches: 0, dodges: 0, hitBy: 0, log: [],
    foe: foes[0], jav: null, thrown: false, pressed: false, throwAt: 0, arrive: 0, side: "atk", camX: 0,
  };
  let raf = 0, last = performance.now();

  return new Promise(resolve => {
    R.hold = true;
    const say = (text, col = "#F4E7CC", big = 1) => { if (st.msgs.some(q => q.text === text && Math.abs(st.t - q.at) < 1)) return; st.msgs.push({ text, col, big, at: st.t }); };
    // nişan: -1 (baş üstü) .. +1 (yere); bölgeler
    const greenW = () => clamp((0.26 + B / 220 + K / 400) * (0.6 + 0.9 * closeness()) * (rider.javelin ? 1.1 : 1) / slip, 0.16, 0.66);
    const closeness = () => clamp(1 - (dist() - NEAR) / (FAR - NEAR), 0, 1);
    const dist = () => st.phase === "atk" ? FAR - (FAR - NEAR) * clamp(st.t / ATK_T, 0, 1) : FAR;
    const aimSpeed = () => (3.4 - B / 45) * (wet ? 1.12 : 1);
    const aim = () => Math.sin(st.t * aimSpeed() + st.round * 1.3) * 0.92 + Math.sin(st.t * 1.1) * 0.08;
    const zone = u => { const g = greenW(), top = -0.62; if (u < top) return "ust"; if (u < top + g) return "binici"; if (u < top + g + 0.42) return "at"; return "alt"; };
    // savunma penceresi: gözlem ve cesaret genişletir
    const winCatch = () => (0.055 + G / 2200 + C / 3000) / slip, winDodge = () => (0.2 + B / 900 + C / 1200) / slip;

    function begin(phase) {
      st.phase = phase; st.t = 0; st.thrown = false; st.pressed = false; st.jav = null;
      st.foe = foes[(st.round - 1) % foes.length];
      if (phase === "atk") say(isEN ? "Round " + st.round + ": attack!" : st.round + _t(". tur: hücum!"), "#E8C27A", 1.1);
      if (phase === "def") { st.throwAt = 0.9 + Math.random() * 1.1; st.arrive = st.throwAt + 1.05; say(_t("Şimdi sana atılacak!"), "#F4E7CC", 1); }
    }
    function teamRound() {
      // diğer biniciler de atar: takım arkadaşlarının ve rakiplerin bu turdaki puanı
      const mk = list => list.reduce((a, p) => a + (Math.random() < p.skill * 0.42 ? 1 : 0), 0);
      const a = mk(mates), b = mk(foes);
      st.us += a; st.them += b;
      if (a || b) st.log.push({ a, b });
      if (a) say(isEN ? "Teammates: +" + a : _t("Takım arkadaşların: +") + a, "#BFE3A0", 0.8);
    }
    // ---------- girdi: tek düğme
    function press() {
      if (st.phase === "atk" && !st.thrown) {
        st.thrown = true;
        const u = aim(), z = zone(u), d = dist();
        st.jav = { from: 0, t: 0, z, u, d };
        onEvent("throw");
        return;
      }
      if (st.phase === "def" && !st.pressed && st.t > 0.25) {
        st.pressed = true;
        const e = st.t - st.arrive;
        if (!st.jav && st.t < st.throwAt) { st.pressed = "early"; say(_t("Çok erken eğildin!"), "#D9695A"); st.early = true; return; }
        const ae = Math.abs(e);
        if (ae <= winCatch()) { st.catchRes = "catch"; }
        else if (ae <= winDodge()) { st.catchRes = "dodge"; }
        else { st.catchRes = e < 0 ? "early" : "late"; }
      }
    }
    function resolveAtk() {
      const j = st.jav, f = st.foe;
      // rakip savuşturabilir: uzaktan atış daha kolay savuşturulur
      const dodgeP = f.dodge * (0.25 + 0.75 * (j.d - NEAR) / (FAR - NEAR));
      if (j.z === "binici") {
        if (Math.random() < dodgeP) { st.misses++; say(f.short + _t(" eğilip savuşturdu!"), "#CDB894", 1.1); onEvent("miss"); }
        else { st.hits++; st.us++; say(_t("İsabet! +1"), "#E8C27A", 1.3); onEvent("hit"); }
      } else if (j.z === "at") { st.fouls++; st.us = Math.max(0, st.us - 1); say(_t("Atı vurdun! Ayıp, hakem puan sildi"), "#D9695A", 1.1); onEvent("foul"); }
      else { st.misses++; say(j.z === "ust" ? _t("Başının üstünden geçti") : _t("Cirit yere saplandı"), "#CDB894"); onEvent("miss"); }
    }
    function resolveDef() {
      const r = st.early ? "early" : st.pressed ? st.catchRes : "none";
      if (r === "catch") { st.catches++; st.us += 2; say(_t("Havada yakaladın! +2"), "#E8C27A", 1.4); onEvent("catch"); }
      else if (r === "dodge") { st.dodges++; say(_t("Eğilip savuşturdun"), "#BFE3A0", 1.1); onEvent("dodge"); }
      else {
        // bazen rakip ıskalar
        if (Math.random() > st.foe.skill * 0.9) { st.dodges++; say(st.foe.short + _t(" ıskaladı"), "#BFE3A0"); onEvent("dodge"); }
        else { st.hitBy++; st.them++; say(r === "early" ? _t("Erken eğildin, cirit sırtına çarptı") : r === "late" ? _t("Geç kaldın, cirit omzuna çarptı") : _t("Vuruldun!"), "#D9695A", 1.1); onEvent("struck"); }
      }
    }

    // ---------- simülasyon
    function step(dt) {
      st.t += dt;
      const sp = 22 + B / 6;  // atların hızı (görsel kaydırma)
      st.camX += sp * dt;
      if (st.phase === "intro") { if (st.t > 2.4) begin("atk"); return; }
      if (st.phase === "atk") {
        if (st.jav) {
          st.jav.t += dt;
          if (st.jav.t >= 0.42 && !st.jav.done) { st.jav.done = true; resolveAtk(); }
          if (st.jav.t >= 1.5) begin("def");
        } else if (st.t >= ATK_T) {
          if (!st.lost) { st.lost = true; st.misses++; say(st.foe.short + _t(" atını çevirdi; fırsat kaçtı"), "#CDB894"); onEvent("miss"); }
          if (st.t >= ATK_T + 1.2) { st.lost = false; begin("def"); }
        }
        return;
      }
      if (st.phase === "def") {
        if (!st.jav && st.t >= st.throwAt) { st.jav = { t: 0 }; onEvent("incoming"); }
        if (st.jav) st.jav.t += dt;
        if (st.jav && !st.jav.done && st.t >= st.arrive + winDodge() + 0.02) {
          st.jav.done = true; resolveDef();
        }
        if (st.jav && st.jav.done && st.t >= st.arrive + 1.4) {
          teamRound(); st.early = false;
          if (st.round >= ROUNDS) { st.phase = "end"; st.t = 0; return; }
          st.round++; begin("atk");
        }
        return;
      }
      if (st.phase === "end" && st.t > 1.6) finish();
    }

    // ---------- çizim
    function draw(ctx, w, h) {
      const t = (performance.now() - st.t0) / 1000, s0 = Math.min(w, h), narrow = w < 560;
      const px = w / (narrow ? 70 : 95), cam = st.camX * px;
      sky(ctx, m, 0, 0, w, h * 0.6, t);
      hills(ctx, "#9aaab2", 0, h * 0.44, w, h * 0.05, 1, cam * 0.04);
      hills(ctx, "#86a07c", 0, h * 0.53, w, h * 0.04, 2.4, cam * 0.2);
      const gap = w * 0.3;
      for (let i = 0; i < 6; i++) cypress(ctx, ((i * gap - cam * 0.35) % (w + gap) + w + gap) % (w + gap) - gap * 0.4, h * 0.575, s0 * 0.16, t);
      ctx.fillStyle = "#a7b46a"; ctx.fillRect(0, h * 0.565, w, h * 0.44);
      ctx.fillStyle = "#c9b383"; ctx.fillRect(0, h * 0.6, w, h * 0.27);
      rail(ctx, w, h * 0.6, px, st.camX, 0.75);
      // seyirci otağları ara ara geçer
      const cx = ((w * 1.6 - cam * 0.9) % (w * 2.2) + w * 2.2) % (w * 2.2) - w * 0.4;
      crowd(ctx, cx, h * 0.595, px, t, "#7a1f2b");
      // biniciler
      const y = h * 0.78, s = Math.min(h * 0.22, w * (narrow ? 0.22 : 0.15));
      const me = { robe: rider.look.robe, trim: rider.look.trim, plume: rider.look.plume };
      const foe = st.foe;
      let meX, foeX;
      if (st.phase === "def") { meX = w * 0.66; foeX = w * 0.66 - (FAR * 0.55) * px; }
      else { meX = w * (narrow ? 0.24 : 0.26); foeX = meX + dist() * px * (narrow ? 0.9 : 0.75); }
      const ph = t * 1.6;
      const drawRider = (x, col, you, k) => gallopHorse(ctx, x, y, s, ph + k, { coat: you ? horse.coat : col.coat, mane: you ? horse.mane : col.mane, tack: you ? horse.tack : { cul: { col: col.robe, trim: "#e8dcc0" }, yular: { col: "#5a3420", metal: "#c0c4c8" } }, speed: 1,
        rider: you ? { robe: me.robe, trim: me.trim, plume: me.plume } : { robe: col.robe, trim: "#e3c06a", head: "takke" } });
      E(ctx, "rgba(0,0,0,.18)", foeX, y + s * 0.18, s * 0.5, s * 0.05); E(ctx, "rgba(0,0,0,.18)", meX, y + s * 0.18, s * 0.5, s * 0.05);
      if (st.phase === "def") { drawRider(foeX, foe, false, 0.7); drawRider(meX, null, true, 0); }
      else { drawRider(meX, null, true, 0); drawRider(foeX, foe, false, 0.7); }
      // elde cirit
      const hand = (x, dir) => { ctx.strokeStyle = "#e8d6a8"; ctx.lineWidth = Math.max(2, s * 0.025); ctx.beginPath(); ctx.moveTo(x - dir * s * 0.1, y - s * 0.95); ctx.lineTo(x + dir * s * 0.32, y - s * 1.18); ctx.stroke(); };
      if (st.phase === "atk" && !st.thrown) hand(meX, 1);
      if (st.phase === "def" && !st.jav) hand(foeX, 1);
      // ad etiketi
      tag(ctx, foe.short, foeX, y - s * 1.35, h);
      ctx.fillStyle = "#E8C27A"; ctx.beginPath(); ctx.moveTo(meX, y - s * 1.3); ctx.lineTo(meX - 7, y - s * 1.43); ctx.lineTo(meX + 7, y - s * 1.43); ctx.fill();
      // hücum: nişan çizelgesi rakibin üstünde
      if (st.phase === "atk" && !st.jav && st.t < ATK_T) {
        const top = y - s * 1.25, bot = y + s * 0.12, H = bot - top, bx = foeX + s * 0.62, bw = Math.max(10, s * 0.08);
        const map = u => top + (u + 1) / 2 * H, g = greenW();
        ctx.fillStyle = "rgba(18,4,7,.55)"; ctx.fillRect(bx - 3, top - 3, bw + 6, H + 6);
        ctx.fillStyle = "rgba(205,184,148,.5)"; ctx.fillRect(bx, map(-1), bw, map(-0.62) - map(-1));
        ctx.fillStyle = "rgba(110,200,100,.9)"; ctx.fillRect(bx, map(-0.62), bw, map(-0.62 + g) - map(-0.62));
        ctx.fillStyle = "rgba(210,80,70,.9)"; ctx.fillRect(bx, map(-0.62 + g), bw, map(-0.2 + g) - map(-0.62 + g));
        ctx.fillStyle = "rgba(205,184,148,.5)"; ctx.fillRect(bx, map(-0.2 + g), bw, map(1) - map(-0.2 + g));
        const ay = map(aim());
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 8, ay); ctx.lineTo(bx + bw + 8, ay); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(bx - 8, ay - 6); ctx.lineTo(bx - 1, ay); ctx.lineTo(bx - 8, ay + 6); ctx.fill();
        // fırsat süresi
        const k = 1 - st.t / ATK_T;
        ctx.fillStyle = "rgba(18,4,7,.55)"; ctx.fillRect(meX - s * 0.5, y + s * 0.28, s, 6);
        ctx.fillStyle = k < 0.25 ? "#D9695A" : "#E8C27A"; ctx.fillRect(meX - s * 0.5, y + s * 0.28, s * k, 6);
      }
      // uçan cirit (hücum)
      if (st.phase === "atk" && st.jav) {
        const j = st.jav, k = clamp(j.t / 0.42, 0, 1);
        const top = y - s * 1.25, bot = y + s * 0.12, ty = top + (j.u + 1) / 2 * (bot - top) + (j.z === "alt" ? s * 0.2 : 0);
        const x0 = meX + s * 0.2, y0 = y - s * 1.15, x1 = foeX + (j.z === "ust" ? s * 0.6 : 0), y1 = j.z === "ust" ? top - s * 0.25 : ty;
        const x = x0 + (x1 - x0) * k, yy = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * s * 0.35;
        javelin(ctx, x, yy, Math.atan2(y1 - y0, x1 - x0) + (0.5 - k) * 0.6, s);
      }
      // savunma: gelen cirit ve daralan halka
      if (st.phase === "def") {
        const cx2 = meX - s * 0.05, cy2 = y - s * 0.95;
        if (st.jav && !st.jav.done) {
          const k = clamp(st.jav.t / (st.arrive - st.throwAt), 0, 1.2);
          const x0 = foeX + s * 0.3, y0 = y - s * 1.2, x = x0 + (cx2 - x0) * k, yy = y0 + (cy2 - y0) * k - Math.sin(Math.min(1, k) * Math.PI) * s * 0.3;
          javelin(ctx, x, yy, -0.12 + k * 0.2, s);
        }
        if (!(st.jav && st.jav.done)) {
          const left = st.arrive - st.t, rr = s * 0.22 + Math.max(0, left) * s * 0.9;
          const inCatch = Math.abs(left) <= winCatch(), inDodge = Math.abs(left) <= winDodge();
          ctx.strokeStyle = inCatch ? "#E8C27A" : inDodge ? "#9fe08a" : "rgba(255,255,255,.75)"; ctx.lineWidth = inCatch ? 5 : 3;
          ctx.beginPath(); ctx.arc(cx2, cy2, rr, 0, TAU); ctx.stroke();
          ctx.strokeStyle = "rgba(232,194,122,.9)"; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
          ctx.beginPath(); ctx.arc(cx2, cy2, s * 0.22, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        }
      }
      if (wet) weatherFx(ctx, w, h, t, weather.id === "kar");
      hud(ctx, w, h);
    }
    function hud(ctx, w, h) {
      const narrow = w < 560, fs = narrow ? 12 : 15, ph = fs * 4.4;
      ctx.fillStyle = "rgba(18,4,7,.78)"; ctx.fillRect(0, 0, w, ph);
      ctx.fillStyle = "rgba(232,194,122,.55)"; ctx.fillRect(0, ph, w, 1.5);
      ctx.textBaseline = "middle";
      // sol: tur
      ctx.textAlign = "left"; ctx.fillStyle = "#f4e8cc"; ctx.font = `700 ${Math.round(fs * 1.3)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText((isEN ? "Round " : _t("Tur ")) + Math.min(st.round, ROUNDS) + "/" + ROUNDS, 10, ph * 0.36);
      ctx.font = `600 ${Math.round(fs * 0.85)}px Spectral, Georgia, serif`; ctx.fillStyle = "#CDB894";
      ctx.fillText(st.phase === "atk" ? _t("Hücum: sen atıyorsun") : st.phase === "def" ? _t("Savunma: sana atılıyor") : st.phase === "end" ? _t("Oyun bitti") : _t("Hazırlan"), 10, ph * 0.76);
      // orta: skor
      ctx.textAlign = "center"; ctx.font = `700 ${Math.round(fs * 2)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillStyle = st.us > st.them ? "#E8C27A" : "#f4e8cc"; ctx.fillText(st.us + " – " + st.them, w / 2, ph * 0.4);
      ctx.font = `600 ${Math.round(fs * 0.8)}px Spectral, Georgia, serif`; ctx.fillStyle = "#CDB894";
      ctx.fillText(teamName + " · " + foeName, w / 2, ph * 0.8);
      // sağ: senin isabetlerin
      ctx.textAlign = "right"; ctx.fillStyle = "#f4e8cc"; ctx.font = `600 ${Math.round(fs * 0.85)}px Spectral, Georgia, serif`;
      if (!narrow) ctx.fillText(_t("İsabet ") + st.hits + _t(" · yakalama ") + st.catches, w - 10, ph * 0.36);
      ctx.fillText(_t("Vurulma ") + st.hitBy + (st.fouls ? _t(" · ayıp ") + st.fouls : ""), w - 10, narrow ? ph * 0.5 : ph * 0.76);
      // düğme
      if (st.phase === "atk" || st.phase === "def") {
        const hb = Math.max(40, h * 0.085), yb = h - hb - 8, bw = Math.min(w - 20, 420), bx = (w - bw) / 2;
        const lbl = st.phase === "atk" ? (st.thrown ? _t("Cirit uçuyor…") : _t("Ciridi at!")) : (st.pressed ? _t("…") : _t("Eğil / yakala!"));
        ctx.fillStyle = "rgba(18,4,7,.78)"; ctx.strokeStyle = "rgba(232,194,122,.8)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, yb, bw, hb, 10) : ctx.rect(bx, yb, bw, hb); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f4e8cc"; ctx.textAlign = "center"; ctx.font = `700 ${Math.round(fs * 1.15)}px Spectral, Georgia, serif`; ctx.fillText(lbl, w / 2, yb + hb / 2);
        const tip = st.phase === "atk" ? _t("Beyaz çizgi yeşildeyken at. Kırmızı = atı vurursun. Yaklaştıkça yeşil büyür ama süre azalır.")
          : _t("Halka kesik çizgiye oturduğu an bas: altın = yakala, yeşil = eğil.");
        ctx.font = `italic ${fs - 1}px Spectral, Georgia, serif`;
        const lines = narrow ? wrap(ctx, tip, w - 24) : [tip];
        lines.forEach((ln, i) => {
          const tw = ctx.measureText(ln).width + 14, ly = yb - fs * 1.1 - (lines.length - 1 - i) * fs * 1.35;
          ctx.fillStyle = "rgba(18,4,7,.55)"; ctx.fillRect(w / 2 - tw / 2, ly - fs * 0.68, tw, fs * 1.36);
          ctx.fillStyle = "#f4e8cc"; ctx.fillText(ln, w / 2, ly);
        });
      }
      if (st.phase === "intro") {
        ctx.fillStyle = "rgba(18,4,7,.4)"; ctx.fillRect(0, ph, w, h - ph);
        ctx.textAlign = "center"; ctx.fillStyle = "#E8C27A"; ctx.font = `600 ${Math.round(Math.min(w, h) * 0.08)}px "Cormorant Garamond", Georgia, serif`;
        ctx.fillText(_t("Cirit!"), w / 2, h * 0.36);
        ctx.font = `italic ${fs + 1}px Spectral, Georgia, serif`; ctx.fillStyle = "#f4e8cc";
        const ls = wrap(ctx, _t("Dört tur. Her turda önce sen atarsın, sonra sana atılır. Atı vurmak ayıptır."), w - 40);
        ls.forEach((l, i) => ctx.fillText(l, w / 2, h * 0.48 + i * fs * 1.5));
      }
      // uçan yazılar: panelin hemen altında
      const big = Math.max(18, Math.min(w, h) * 0.05);
      st.msgs = st.msgs.filter(mm => st.t - mm.at < 1.5 || mm.at > st.t);
      let off = 0;
      st.msgs.slice(-2).forEach((mm, i) => {
        const a = clamp((st.t - mm.at) / 1.5, 0, 1);
        ctx.save(); ctx.globalAlpha = 1 - a * a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = `700 ${Math.round(big * mm.big)}px "Cormorant Garamond", Georgia, serif`; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(18,4,7,.85)";
        const yy = ph + big * 1.1 + off - a * h * 0.02; off += big * mm.big * 1.2; void i;
        ctx.strokeText(mm.text, w / 2, yy); ctx.fillStyle = mm.col; ctx.fillText(mm.text, w / 2, yy); ctx.restore();
      });
      if (st.done) {
        const a = clamp((performance.now() - st.endAt) / 400, 0, 1), res = st.result, fsz = Math.max(14, Math.min(w, h) * 0.04);
        ctx.fillStyle = `rgba(18,4,7,${0.74 * a})`; ctx.fillRect(0, 0, w, h);
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = `600 ${Math.round(fsz * 2.2)}px "Cormorant Garamond", Georgia, serif`; ctx.fillStyle = res.win ? "#E8C27A" : "#F4E7CC";
        ctx.fillText(res.win ? _t("Takımın kazandı!") : res.draw ? _t("Berabere") : _t("Takımın yenildi"), w / 2, h * 0.28);
        ctx.font = `600 ${Math.round(fsz * 1.4)}px Spectral, Georgia, serif`; ctx.fillStyle = "#F4E7CC";
        ctx.fillText(res.us + " – " + res.them, w / 2, h * 0.4);
        ctx.font = `italic ${Math.round(fsz * 0.9)}px Spectral, Georgia, serif`; ctx.fillStyle = "#CDB894";
        ctx.fillText(_t("İsabet ") + res.hits + _t(" · yakalama ") + res.catches + _t(" · savuşturma ") + res.dodges + _t(" · vurulma ") + res.hitBy + (res.fouls ? _t(" · ayıp ") + res.fouls : ""), w / 2, h * 0.5);
        ctx.restore();
      }
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!st.done) step(dt);
      paint(cv, draw);
      if (!st.done || performance.now() - st.endAt < 2600) raf = requestAnimationFrame(frame);
    }
    function finish() {
      if (st.done) return;
      st.done = true; st.endAt = performance.now();
      st.result = { us: st.us, them: st.them, win: st.us > st.them, draw: st.us === st.them, hits: st.hits, catches: st.catches, dodges: st.dodges, hitBy: st.hitBy, fouls: st.fouls, misses: st.misses, weather: weather.id };
      cleanup();
      setTimeout(() => resolve(st.result), 2800);
    }
    const onDown = e => { e.preventDefault(); press(); };
    const onKey = e => {
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowUp" || e.key === "j" || e.key === "J") { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) press(); }
    };
    function cleanup() { cv.removeEventListener("pointerdown", onDown); window.removeEventListener("keydown", onKey, true); R.hold = false; }
    cv.addEventListener("pointerdown", onDown); window.addEventListener("keydown", onKey, true);
    if (typeof window !== "undefined") window.__cirit = { st, press, aim, zone, greenW, winCatch, winDodge };
    raf = requestAnimationFrame(frame);
  });
}

function javelin(ctx, x, y, ang, s) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.strokeStyle = "#e8d6a8"; ctx.lineWidth = Math.max(2, s * 0.025); ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-s * 0.3, 0); ctx.lineTo(s * 0.3, 0); ctx.stroke();
  ctx.strokeStyle = "#7a1f2b"; ctx.beginPath(); ctx.moveTo(-s * 0.3, 0); ctx.lineTo(-s * 0.22, 0); ctx.stroke();
  ctx.restore();
}
function tag(ctx, text, x, y, h) {
  const fs = Math.max(10, Math.round(h * 0.024));
  ctx.font = `600 ${fs}px Spectral, Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const tw = ctx.measureText(text).width + 10;
  ctx.fillStyle = "rgba(18,4,7,.6)"; ctx.fillRect(x - tw / 2, y - fs * 0.7, tw, fs * 1.4);
  ctx.fillStyle = "#f4e8cc"; ctx.fillText(text, x, y);
}
function wrap(ctx, text, maxW) {
  const words = text.split(" "), out = []; let line = "";
  for (const wd of words) { const tst = line ? line + " " + wd : wd; if (ctx.measureText(tst).width > maxW && line) { out.push(line); line = wd; } else line = tst; }
  if (line) out.push(line);
  return out;
}

// Cirit takımları: Kütahya sipahileri. Kademe: çırak (talim maçı) → sancak takımı → bayram oyunu.
const P = (name, short, robe, coat, mane, skill, dodge) => ({ name, short, robe, coat, mane, skill, dodge });
export const CIRIT = [
  { id: "talim", tier: 1, name: _t("Talim ciridi"), entry: 0, prize: [0, 0], itibar: [2, 1], need: 12,
    info: _t("Ferhad Ağa'nın sipahi çocuklarıyla oynattığı talim maçı. Uçları yuvarlak, hafif ciritler."),
    mates: [P(_t("Bali'nin oğlu Mustafa"), "Mustafa", "#5a6a2a", "#8a5a34", "#2a1a10", .55, .3)],
    foes: [P(_t("Seyis'in yeğeni Hızır"), "Hızır", "#6a3a2a", "#3a2a22", "#120a06", .5, .3), P(_t("Kethüda oğlu Ahmed"), "Ahmed", "#2a4a7a", "#a0522d", "#3a1a0a", .55, .35)] },
  { id: "sancak", tier: 2, name: _t("Sancak ciridi"), entry: 10, prize: [80, 20], itibar: [7, 3], need: 20, after: "talim",
    info: _t("Kütahya sipahileri iki takım olup oynar. Seyirci çoktur; iyi oynayanın adı yayılır."),
    mates: [P(_t("Sipahi Bali"), "Bali", "#6a2a2a", "#2a201a", "#0a0604", .7, .45), P(_t("Türkmen beyinin oğlu Durmuş"), "Durmuş", "#7a5a2a", "#9a9488", "#4a4640", .62, .4)],
    foes: [P(_t("Kadı'nın oğlu Mehmed"), "Mehmed", "#2a2a5a", "#efe8dc", "#a8a090", .62, .45), P(_t("Sipahi Kara Osman"), "Osman", "#3a3a3a", "#3a2a22", "#100806", .7, .5), P(_t("Germiyanlı Ömer"), "Ömer", "#5a2a5a", "#8a3a1a", "#2a0a04", .66, .45)] },
  { id: "bayram", tier: 3, name: _t("Sancakbeyi'nin büyük ciridi"), entry: 30, prize: [300, 60], itibar: [14, 5], need: 30, after: "sancak",
    info: _t("Sancakbeyinin huzurunda, en iyi sipahilerle oynanan büyük oyun. Kazanan takımın adı yıllarca anılır."),
    mates: [P(_t("Sipahi Bali"), "Bali", "#6a2a2a", "#2a201a", "#0a0604", .74, .5), P(_t("Yörük Ali"), "Ali", "#3a5a3a", "#d8d2c6", "#7a7468", .74, .5)],
    foes: [P(_t("Çuhadar Hüsrev"), "Hüsrev", "#7a1f2b", "#6a3a22", "#1a0a04", .8, .6), P(_t("Dulkadirli Murtaza Bey"), "Murtaza", "#4a2a6a", "#8a3a1a", "#2a0a04", .82, .62), P(_t("Akıncı Turhan"), "Turhan", "#2a3a2a", "#4a3a2a", "#1a1008", .78, .55)] },
];
