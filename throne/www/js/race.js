// At koşusu mini oyunu.
// Sol taraf (ya da boşluk tuşu) basılı tutulunca at zorlanır: hızlanır ama nefesi tükenir.
// Orta düğme (ya da K) kamçı: koşu başına 3 kez, 2 saniyelik ani hız; fazlası atı küstürür.
// Sağ taraf (ya da yukarı ok) atlar: engelin önündeki yeşil şeritte basarsan temiz atlarsın.
// Yağmurlu ve karlı havada zemin kaygandır: atlama şeridi daralır, düşmek kolaylaşır.
import { _t, isEN, ord } from "./i18n.js";
import { R } from "./state.js";
import { paint } from "./art.js";
import { sky, hills, castleHill, cypress } from "./flat.js";
import { gallopHorse } from "./anim.js";

const TAU = Math.PI * 2;
const E = (ctx, c, x, y, rx, ry) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, TAU); ctx.fill(); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const topOf = hiz => 28 + hiz * 0.26;
const LEAP = 0.56;   // havada kalma süresi (sn)

export function horseRace(cv, o) {
  const { race, horse, rider, fx = {}, m = 960, onEvent = () => {}, weather = { id: "acik", slip: 1 } } = o;
  const slip = weather.slip || 1, wet = weather.id === "yagmur" || weather.id === "kar";
  const B = rider.binicilik || 0, C = rider.cesaret || 0, D = rider.dayaniklilik || 0, bond = rider.bond ?? 30;
  const len = race.len;
  // engeller: çit ve hendek sırayla
  const obs = [];
  for (let i = 0; i < race.jumps; i++) {
    const u = 0.2 + (0.66 * (i + 0.5)) / race.jumps + (Math.random() - 0.5) * 0.06;
    obs.push({ x: Math.round(len * u), kind: i % 2 ? "hendek" : "cit" });
  }
  const mk = (r, lane, you) => ({
    name: r.name, short: r.short, horse: r.horse, coat: r.coat, mane: r.mane, robe: r.robe, lane, you,
    top: you ? topOf(horse.hiz) * (fx.speed || 1) * (0.94 + B / 1250) * (0.94 + bond / 1250) : topOf(r.hiz) * 0.93 * (0.97 + Math.random() * 0.05),
    dayan: you ? horse.dayan : r.dayan, skill: r.skill ?? 1, style: r.style || "dengeli",
    pos: 0, v: 0, boost: 0, nefes: 100, winded: false, push: false, air: 0, down: 0, ph: Math.random() * 6, cleared: new Set(), decided: {}, fin: null, wob: 0,
  });
  const me = mk({ name: _t("Sen"), horse: horse.name, coat: horse.coat, mane: horse.mane, robe: rider.look.robe }, 2, true);
  const rivals = race.rivals.map((r, i) => mk(r, [0, 1, 3][i], false));
  const all = [...rivals, me].sort((a, b) => a.lane - b.lane);
  const st = { whips: 3, whipped: 0, drops: [], phase: "count", t: 0, t0: performance.now(), hold: false, msgs: [], dust: [], finAt: 0, done: false, falls: 0, clean: 0, perfect: 0, stumbles: 0, endAt: 0 };
  let raf = 0, last = performance.now();

  return new Promise(resolve => {
    R.hold = true;
    const say = (text, col = "#F4E7CC", big = 1) => { if (st.msgs.some(q => q.text === text && Math.abs(st.t - q.at) < 1)) return; st.msgs.push({ text, col, big, at: st.t }); };
    const nextObs = r => obs.find(q => !r.cleared.has(q.x) && q.x > r.pos - 4);
    const winW = v => v * (0.14 + B / 500) * (fx.jump || 1) * (0.8 + horse.uysal / 250) * (0.9 + bond / 500) / slip;
    // ---------- kamçı: üç hak, iki saniyelik ani hız
    function whip() {
      if (st.phase !== "run" || me.fin != null || me.down > 0) return;
      if (st.whips <= 0) { say(_t("Kamçı hakkın bitti"), "#CDB894"); return; }
      st.whips--; st.whipped++; me.boost = 2; me.nefes = Math.max(0, me.nefes - 4);
      say(_t("Şak! Kamçı"), "#E8C27A", 1.1); onEvent("whip");
    }

    // ---------- oyuncunun atlayışı
    function jump() {
      if (st.phase !== "run" || me.air > 0 || me.down > 0 || me.fin != null) return;
      me.pendingHit = null;
      const q = nextObs(me), v = Math.max(me.v, 8);
      const ideal = v * LEAP / 2;
      const w = winW(v);
      me.air = LEAP;
      if (!q || q.x - me.pos > ideal + w + v * 0.6) { me.v *= 0.93; me.nefes = Math.max(0, me.nefes - 3); say(_t("Boş atlayış"), "#CDB894"); return; }
      const d = q.x - me.pos, err = d - ideal;
      if (Math.abs(err) <= w) {
        me.cleared.add(q.x); st.clean++;
        if (Math.abs(err) <= w * 0.35) { st.perfect++; me.v *= 1.06; me.nefes = Math.min(100, me.nefes + 4); say(_t("Kusursuz!"), "#E8C27A", 1.2); onEvent("perfect"); }
        else { say(_t("Temiz atlayış"), "#BFE3A0"); onEvent("jump"); }
      } else { me.pendingHit = err > 0 ? _t("Erken!") : _t("Geç!"); me.pendingObs = q.x; }
    }
    function stumble(r, kind) {
      const nal = r.you && o.nal;
      r.v *= nal ? 0.55 : 0.38; r.nefes = Math.max(0, r.nefes - 8);
      const pFall = (r.you ? 0.42 * (1 - B / 130) * (fx.fall || 1) * (nal ? 0.7 : 1) : 0.15) * slip;
      if (Math.random() < pFall) {
        r.down = r.you ? 1.8 : 1.4; r.v = 0;
        if (r.you) { st.falls++; say(_t("Düştün! Hemen atına atla!"), "#D9695A", 1.2); onEvent("fall"); }
      } else if (r.you) { st.stumbles++; say(kind || _t("Tökezledi!"), "#D9695A"); onEvent("stumble"); }
    }

    // ---------- simülasyon
    function step(dt) {
      st.t += dt;
      if (st.phase === "count") { if (st.t >= 3) { st.phase = "run"; st.t = 0; say(_t("Haydi!"), "#E8C27A", 1.6); onEvent("start"); } return; }
      if (st.phase === "run") st.raceT = st.t;
      for (const r of all) {
        if (r.fin != null) { r.v = Math.max(r.top * 0.35, r.v - 10 * dt); r.pos += r.v * dt; r.ph += dt * r.v / 4.5; continue; }
        if (r.down > 0) { r.down -= dt; r.v = 0; r.nefes = Math.min(100, r.nefes + 10 * dt); if (r.down <= 0 && r.you) say(_t("Yeniden eyerde!"), "#CDB894"); continue; }
        const prog = r.pos / len;
        // kamçı kararı
        if (r.you) r.push = st.hold;
        else {
          if (r.style === "erken") r.push = (prog < 0.45 && r.nefes > 22) || (prog > 0.8 && r.nefes > 0);
          else if (r.style === "son") r.push = prog > 0.62 && r.nefes > (prog > 0.85 ? 0 : 18);
          else { if (r.nefes > 72) r.push = true; else if (r.nefes < 34) r.push = false; if (prog > 0.82 && r.nefes > 0) r.push = true; }
        }
        if (r.winded && r.nefes >= 30) r.winded = false;
        let target = r.top * 0.8;
        if (r.push && !r.winded) target = r.top * (r.you && prog > 0.75 ? 1 + C / 900 : 1);
        if (r.winded) target = Math.min(target, r.top * 0.62);
        if (r.boost > 0) { r.boost -= dt; target = Math.max(target, r.top * 1.2); }
        if (r.you && horse.uysal < 50) { r.wob += dt; target *= 1 + Math.sin(r.wob * 1.7) * (50 - horse.uysal) / 900; }
        const acc = target > r.v ? 14 : 18;
        r.v += clamp(target - r.v, -acc * dt, acc * dt);
        // nefes
        if (r.push && !r.winded) {
          r.nefes -= 15 * (1.5 - r.dayan / 100) * (r.you ? (fx.drain || 1) * (1 - D / 600) : 1) * dt;
          if (r.nefes <= 0) { r.nefes = 0; r.winded = true; if (r.you) { say(_t("Atın soluksuz kaldı!"), "#D9695A"); onEvent("winded"); } }
        } else r.nefes = Math.min(100, r.nefes + (6 + r.dayan / 12) * dt);
        // hareket ve havada kalma
        r.pos += r.v * dt; r.ph += dt * r.v / 4.5;
        if (r.air > 0) {
          r.air -= dt;
          if (r.you && r.pendingHit && r.pos >= r.pendingObs - 1) { stumble(r, r.pendingHit); r.cleared.add(r.pendingObs); r.pendingHit = null; r.air = 0; }
        }
        // engeller
        const q = nextObs(r);
        if (q) {
          if (!r.you) {
            const ideal = r.v * LEAP / 2;
            if (r.pos >= q.x - ideal && !r.decided[q.x]) {
              r.decided[q.x] = 1; r.cleared.add(q.x);
              if (Math.random() < r.skill) r.air = LEAP; else { r.air = LEAP * 0.5; r.hitAt = q.x; }
            }
            if (r.hitAt && r.pos >= r.hitAt) { r.hitAt = 0; stumble(r); }
          } else if (r.pos >= q.x + 2 && r.air <= 0) { r.cleared.add(q.x); stumble(r, r.pendingHit || _t("Engele çarptın!")); r.pendingHit = null; }
        }
        if (r.pos >= len && r.fin == null) {
          r.fin = st.t;
          if (r.you) { st.finAt = st.t; st.phase = "end"; onEvent("finish"); }
        }
        // toz
        if (r.v > 12 && r.air <= 0 && Math.random() < dt * 30) st.dust.push({ x: r.pos - 4, lane: r.lane, at: st.t, s: 0.6 + Math.random() * 0.6 });
      }
      st.dust = st.dust.filter(d => st.t - d.at < 0.9);
      if (st.phase === "end") {
        const allIn = all.every(r => r.fin != null);
        if ((allIn && st.t - st.finAt > 1.2) || st.t - st.finAt > 7) finish();
      }
    }

    // ---------- çizim
    function draw(ctx, w, h) {
      // kamera yumuşak izler: atın ani hızlanması arka planı sarsmasın
      const px = w / (w < 560 ? 130 : 170), camT = me.pos - (w * 0.34) / px;
      st.cam = st.cam == null || Math.abs(camT - st.cam) > 60 ? camT : st.cam + (camT - st.cam) * 0.2;
      const camX = st.cam, sx = x => (x - camX) * px;
      const t = (performance.now() - st.t0) / 1000;
      const laneY = i => h * (0.615 + i * 0.062), laneS = i => Math.min(h * 0.19, w * (w < 560 ? 0.19 : 0.14)) * (0.8 + i * 0.07);
      // gökyüzü, dağlar, kale
      sky(ctx, m, 0, 0, w, h * 0.6, t, wet ? 1 : 0);
      hills(ctx, "#9aaab2", 0, h * 0.44, w, h * 0.05, 1, camX * px * 0.04);
      const kx = w * 0.85 - (camX * px) * 0.06, s0 = Math.min(w, h);
      if (kx > -w * 0.5 && kx < w * 1.5) { castleHill(ctx, kx, h * 0.43, s0 * 0.26, h * 0.56, "#8aa07e"); kale(ctx, kx, h * 0.43, s0 * 0.26, t); }
      // uzakta Osmanlı kasabası: kubbeler, minareler, kiremit damlı evler (çok yavaş kayar)
      skyline(ctx, w, h * 0.5, s0, camX * px * 0.08);
      hills(ctx, "#86a07c", 0, h * 0.53, w, h * 0.04, 2.4, camX * px * 0.2);
      // serviler tepelerin eteğinde, koşu yolundan uzakta: tepelerle birlikte, aynı hızda kayar
      const gap = w * 0.26, sh = camX * px * 0.2;
      for (let i = 0; i < 7; i++) cypress(ctx, ((i * gap - sh) % (w + gap) + w + gap) % (w + gap) - gap * 0.4, h * 0.556, s0 * 0.1, 0);
      // çayır ve koşu yolu
      ctx.fillStyle = "#a7b46a"; ctx.fillRect(0, h * 0.565, w, h * 0.44);
      ctx.fillStyle = "#cdb489"; ctx.fillRect(0, h * 0.59, w, h * 0.29);
      ctx.fillStyle = "rgba(120,90,50,.16)";
      for (let i = 0; i < 4; i++) ctx.fillRect(0, laneY(i) + 2, w, 2);
      // arka parmaklık
      rail(ctx, w, h * 0.59, px, camX, 0.75);
      // başlangıç ve bitiş: otağlar, seyirci, tuğ
      crowd(ctx, sx(-40), h * 0.585, px, t, "#7a1f2b");
      crowd(ctx, sx(len + 10), h * 0.585, px, t, "#24406e");
      line(ctx, sx(0), h, "#f4efe4");
      line(ctx, sx(len), h, "#c3263a");
      finishFlag(ctx, sx(len), h * 0.585, px, t);
      // mesafe taşları
      ctx.font = _t`600 ${Math.max(10, Math.round(h * 0.022))}px Spectral, Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let d = 250; d < len; d += 250) { const x = sx(d); if (x < -30 || x > w + 30) continue; ctx.fillStyle = "#e8dcc0"; ctx.fillRect(x - 7, h * 0.56, 14, h * 0.03); ctx.fillStyle = "#4a3a24"; ctx.fillText(String(len - d), x, h * 0.575); }
      // atlama şeridi (yalnız senin şeridinde)
      const q = st.phase === "run" && me.fin == null ? nextObs(me) : null;
      if (q) {
        const v = Math.max(me.v, 8), ideal = v * LEAP / 2, ww = winW(v);
        const a = sx(q.x - ideal - ww), b = sx(q.x - ideal + ww), inZone = me.pos >= q.x - ideal - ww && me.pos <= q.x - ideal + ww;
        if (b > 0 && a < w) {
          const y = laneY(2);
          ctx.fillStyle = inZone ? "rgba(120,220,120,.5)" : "rgba(120,220,120,.25)"; ctx.fillRect(a, y - h * 0.03, b - a, h * 0.05);
          ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(sx(q.x - ideal) - 1, y - h * 0.03, 2, h * 0.05);
          if (q.x - me.pos < 140) { ctx.font = _t`700 ${Math.round(h * 0.03)}px Spectral, Georgia, serif`; ctx.fillStyle = inZone ? "#2f7a2a" : "rgba(40,60,30,.7)"; ctx.fillText(_t("ATLA"), (a + b) / 2, y - h * 0.05); }
        }
      }
      // engeller
      for (const ob of obs) { const x = sx(ob.x); if (x < -80 || x > w + 80) continue; obstacle(ctx, x, h, laneY, px, ob.kind); }
      // toz
      for (const d of st.dust) { const k = (st.t - d.at) / 0.9, x = sx(d.x) - k * px * 6; E(ctx, `rgba(210,186,140,${0.45 * (1 - k)})`, x, laneY(d.lane) - k * h * 0.02, laneS(d.lane) * 0.09 * d.s * (1 + k), laneS(d.lane) * 0.04 * d.s * (1 + k)); }
      // atlar: arkadan öne
      for (const r of all) {
        const x = sx(r.pos), y = laneY(r.lane), s = laneS(r.lane);
        if (x < -s * 1.2 || x > w + s * 1.2) continue;
        E(ctx, "rgba(0,0,0,.18)", x, y + s * 0.18, s * 0.5, s * 0.05);
        const air = r.air > 0 ? Math.sin(clamp(1 - r.air / LEAP, 0, 1) * Math.PI) : 0;
        const tack = r.you ? horse.tack : { cul: { col: r.robe, trim: "#e8dcc0" }, yular: { col: "#5a3420", metal: "#c0c4c8" } };
        if (r.down > 0) {
          gallopHorse(ctx, x, y, s, 0.3, { coat: r.coat, mane: r.mane, tack, speed: 0.4 });
          E(ctx, "#5a3a24", x - s * 0.5, y + s * 0.12, s * 0.22, s * 0.06); E(ctx, r.robe, x - s * 0.55, y + s * 0.08, s * 0.16, s * 0.07); E(ctx, "#d9b48f", x - s * 0.72, y + s * 0.06, s * 0.06, s * 0.06);
        } else {
          gallopHorse(ctx, x, y - air * s * 0.5, s, r.air > 0 ? 0.15 : r.ph, { coat: r.coat, mane: r.mane, tack, speed: 1,
            rider: { robe: r.robe, trim: r.you ? rider.look.trim : "#e3c06a", plume: r.you ? rider.look.plume : null, head: r.you ? null : "takke" } });
        }
        if (!r.you && st.phase !== "count") { tag(ctx, r.short || r.name.split(" ").pop(), x, y - s * 1.3, h); }
        if (r.you) { ctx.fillStyle = "#E8C27A"; ctx.beginPath(); ctx.moveTo(x, y - s * 1.32 - air * s * 0.5); ctx.lineTo(x - 7, y - s * 1.45 - air * s * 0.5); ctx.lineTo(x + 7, y - s * 1.45 - air * s * 0.5); ctx.fill(); }
      }
      rail(ctx, w, h * 0.885, px, camX, 1);
      if (wet) weatherFx(ctx, w, h, t, weather.id === "kar");
      hud(ctx, w, h);
    }
    function hud(ctx, w, h) {
      const narrow = w < 560, fs = narrow ? 12 : 15, ph = fs * 4.4;
      // üst panel: yarı saydam koyu zemin, altın motifli alt kenar
      ctx.fillStyle = "rgba(18,4,7,.78)"; ctx.fillRect(0, 0, w, ph);
      ctx.fillStyle = "rgba(232,194,122,.55)"; ctx.fillRect(0, ph, w, 1.5);
      ctx.fillStyle = "rgba(232,194,122,.35)";
      for (let x = 8; x < w; x += 18) { ctx.beginPath(); ctx.moveTo(x, ph + 1); ctx.lineTo(x + 4, ph + 5); ctx.lineTo(x + 8, ph + 1); ctx.fill(); }
      ctx.textBaseline = "middle";
      const order = [...all].sort((a, b) => (a.fin ?? 1e9) - (b.fin ?? 1e9) || b.pos - a.pos), place = order.indexOf(me) + 1;
      // sol üst: sıralama, büyük ve hemen görülür
      ctx.textAlign = "left"; ctx.fillStyle = place === 1 ? "#E8C27A" : "#f4e8cc";
      ctx.font = `700 ${Math.round(fs * 2)}px "Cormorant Garamond", Georgia, serif`;
      ctx.fillText(place + "/" + all.length, 10, ph * 0.38);
      ctx.font = `600 ${Math.round(fs * 0.85)}px Spectral, Georgia, serif`; ctx.fillStyle = "#CDB894";
      ctx.fillText(isEN ? ord(place) + " place" : _t("sıradasın"), 10, ph * 0.78);
      // orta üst: mesafe çubuğu, herkesin yeri
      const lx = narrow ? w * 0.24 : w * 0.3, lw = narrow ? w * 0.44 : w * 0.4, ly = ph * 0.36;
      ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(lx, ly - 3, lw, 6);
      ctx.fillStyle = "rgba(232,194,122,.8)"; ctx.fillRect(lx, ly - 3, lw * clamp(me.pos / len, 0, 1), 6);
      ctx.fillStyle = "#c3263a"; ctx.fillRect(lx + lw - 2, ly - fs * 0.6, 4, fs * 1.2);
      for (const ob of obs) { ctx.fillStyle = "rgba(244,232,204,.6)"; ctx.fillRect(lx + lw * ob.x / len - 1, ly - 6, 2, 12); }
      for (const r of all) E(ctx, r.you ? "#E8C27A" : r.robe, lx + lw * clamp(r.pos / len, 0, 1), ly, r.you ? 6 : 4.5, r.you ? 6 : 4.5);
      ctx.textAlign = "center"; ctx.font = `600 ${Math.round(fs * 0.85)}px Spectral, Georgia, serif`; ctx.fillStyle = "#f4e8cc";
      ctx.fillText(me.fin != null ? _t("Bitirdin") : _t("Kalan ") + Math.max(0, Math.ceil(len - me.pos)) + _t(" arşın") + (narrow ? "" : " · " + race.name), lx + lw / 2, ph * 0.78);
      // sağ üst: hız (at simgesi + çubuk) ve nefes
      const bw = narrow ? w * 0.2 : Math.min(150, w * 0.16), bx = w - bw - 10, bh = fs * 0.62;
      const bar = (y, k, col, label) => {
        ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(bx, y - bh / 2, bw, bh);
        ctx.fillStyle = col; ctx.fillRect(bx, y - bh / 2, bw * clamp(k, 0, 1), bh);
        ctx.textAlign = "right"; ctx.fillStyle = "#f4e8cc"; ctx.font = `600 ${Math.round(fs * 0.8)}px Spectral, Georgia, serif`; ctx.fillText(label, bx - 5, y);
      };
      bar(ph * 0.3, me.v / (me.top * 1.2), me.boost > 0 ? "#E8C27A" : "#d8c8a0", narrow ? "🐎" : "🐎 " + _t("Hız"));
      bar(ph * 0.7, me.nefes / 100, me.winded ? "#D9695A" : me.nefes < 30 ? "#e0a040" : "#7fc06a", me.winded ? _t("Soluksuz") : _t("Nefes"));
      // düğmeler
      if (st.phase !== "end") {
        const hb = Math.max(36, h * 0.08), yb = h - hb - 6, split = w * 0.62, mid = w * 0.4;
        const btnr = (x, wd, label, on, glow) => {
          ctx.fillStyle = on ? "rgba(160,40,40,.88)" : glow ? "rgba(60,120,50,.85)" : "rgba(18,4,7,.72)";
          ctx.strokeStyle = glow ? "#bfe3a0" : "rgba(232,194,122,.7)"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, yb, wd, hb, 10) : ctx.rect(x, yb, wd, hb); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#f4e8cc"; ctx.textAlign = "center"; ctx.font = _t`700 ${Math.round(fs * 1.1)}px Spectral, Georgia, serif`; ctx.fillText(label, x + wd / 2, yb + hb / 2);
        };
        const q = nextObs(me), v = Math.max(me.v, 8);
        const near = q && st.phase === "run" && Math.abs(q.x - me.pos - v * LEAP / 2) <= winW(v);
        btnr(10, mid - 16, st.hold ? (narrow ? _t("Sürüyorsun") : _t("Sürüyorsun · bırak, nefeslensin")) : (narrow ? _t("Sür") : _t("Sür · basılı tut")), st.hold, false);
        btnr(mid, split - mid - 8, _t("Kamçı") + " (" + st.whips + ")", me.boost > 0, false);
        btnr(split, w - split - 10, _t("Atla!"), false, near);
        // alt şerit: kontrol ipuçları
        ctx.font = `italic ${fs - 1}px Spectral, Georgia, serif`; ctx.textAlign = "center";
        const tip = narrow ? _t("Sür: basılı tut · Kamçı: 3 hak · Atla: yeşilde") : _t("Klavye: boşluk = sür · K = kamçı (3 hak) · ↑ = atla") + (wet ? " · " + weather.name + _t(" zemin kaygan") : "");
        const tw = ctx.measureText(tip).width + 16;
        ctx.fillStyle = "rgba(18,4,7,.55)"; ctx.fillRect(w / 2 - tw / 2, yb - fs * 1.7, tw, fs * 1.4);
        ctx.fillStyle = "#f4e8cc"; ctx.fillText(tip, w / 2, yb - fs * 1.0);
      }
      // geri sayım
      if (st.phase === "count") {
        const n = 3 - Math.floor(st.t), k = st.t % 1;
        ctx.fillStyle = "rgba(18,4,7,.35)"; ctx.fillRect(0, 0, w, h);
        ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.globalAlpha = 1 - k * 0.6;
        ctx.font = _t`600 ${Math.round(Math.min(w, h) * 0.22 * (1 + 0.3 * (1 - k)))}px "Cormorant Garamond", Georgia, serif`;
        ctx.lineWidth = 6; ctx.strokeStyle = "rgba(18,4,7,.85)"; ctx.strokeText(String(n), w / 2, h * 0.45); ctx.fillStyle = "#E8C27A"; ctx.fillText(String(n), w / 2, h * 0.45);
        ctx.globalAlpha = 1; ctx.font = _t`italic ${fs + 2}px Spectral, Georgia, serif`; ctx.fillStyle = "#f4e8cc";
        ctx.fillText(_t("Nefesi idareli kullan: hep zorlarsan atın soluksuz kalır."), w / 2, h * 0.62);
        ctx.restore();
      }
      // uçan yazılar
      const big = Math.max(20, Math.min(w, h) * 0.055);
      st.msgs = st.msgs.filter(mm => st.t - mm.at < 1.4 || mm.at > st.t);
      let off = 0;   // satırlar yazı boyuna göre alt alta dizilir
      st.msgs.slice(-3).forEach((mm, i) => {
        const a = clamp((st.t - mm.at) / 1.4, 0, 1);
        ctx.save(); ctx.globalAlpha = 1 - a * a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = _t`700 ${Math.round(big * mm.big)}px "Cormorant Garamond", Georgia, serif`; ctx.lineWidth = 5; ctx.strokeStyle = "rgba(18,4,7,.85)";
        const y = fs * 4.4 + big * 0.9 + h * 0.04 - a * h * 0.04 + off; off += big * mm.big * 1.3; void i;
        ctx.strokeText(mm.text, w / 2, y); ctx.fillStyle = mm.col; ctx.fillText(mm.text, w / 2, y); ctx.restore();
      });
      // sonuç
      if (st.done) {
        const a = clamp((performance.now() - st.endAt) / 400, 0, 1);
        ctx.fillStyle = `rgba(18,4,7,${0.72 * a})`; ctx.fillRect(0, 0, w, h);
        ctx.save(); ctx.globalAlpha = a; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const res = st.result, fsz = Math.max(14, Math.min(w, h) * 0.04);
        ctx.font = _t`600 ${Math.round(fsz * 2.2)}px "Cormorant Garamond", Georgia, serif`; ctx.fillStyle = res.place === 1 ? "#E8C27A" : "#F4E7CC";
        ctx.shadowColor = "rgba(232,194,122,.5)"; ctx.shadowBlur = res.place === 1 ? 24 : 0;
        ctx.fillText(res.place === 1 ? _t("Birinci geldin!") : isEN ? "You came " + ord(res.place) + "!" : res.place + _t(". oldun"), w / 2, h * 0.24); ctx.shadowBlur = 0;
        res.order.forEach((r, i) => {
          const y = h * 0.38 + i * fsz * 1.6;
          ctx.font = _t`${r.you ? 700 : 500} ${Math.round(fsz)}px Spectral, Georgia, serif`; ctx.fillStyle = r.you ? "#E8C27A" : "#F4E7CC";
          ctx.fillText((i + 1) + ". " + r.name + " · " + r.horse + " · " + (r.time != null ? r.time.toFixed(1) + _t(" sn") : _t("yolda")), w / 2, y);
        });
        ctx.font = _t`italic ${Math.round(fsz * 0.85)}px Spectral, Georgia, serif`; ctx.fillStyle = "#CDB894";
        ctx.fillText(_t("Temiz atlayış ") + st.clean + "/" + obs.length + (st.perfect ? _t(" · kusursuz ") + st.perfect : "") + (st.falls ? _t(" · düşüş ") + st.falls : "") + (st.whipped ? _t(" · kamçı ") + st.whipped : ""), w / 2, h * 0.38 + 4 * fsz * 1.6 + fsz * 0.4);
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
      const order = [...all].sort((a, b) => (a.fin ?? 1e9) - (b.fin ?? 1e9) || b.pos - a.pos)
        .map(r => ({ name: r.name, horse: r.horse, time: r.fin, you: r.you }));
      st.result = { whipped: st.whipped, weather: weather.id, place: order.findIndex(r => r.you) + 1, order, time: me.fin, falls: st.falls, clean: st.clean, perfect: st.perfect, stumbles: st.stumbles, jumps: obs.length };
      cleanup();
      setTimeout(() => resolve(st.result), 2800);
    }
    // ---------- girdi
    const split = () => cv.getBoundingClientRect().width * 0.62, midX = () => cv.getBoundingClientRect().width * 0.4;
    let holdId = null;
    const onDown = e => {
      e.preventDefault();
      const x = e.clientX - cv.getBoundingClientRect().left;
      if (x > split()) jump(); else if (x > midX()) whip(); else { st.hold = true; holdId = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (_) {} }
    };
    const onUp = e => { if (e.pointerId === holdId) { st.hold = false; holdId = null; } };
    const isHold = k => k === " " || k === "ArrowRight" || k === "d" || k === "D";
    const isJump = k => k === "ArrowUp" || k === "w" || k === "W" || k === "j" || k === "J" || k === "Enter";
    const onKey = e => {
      if (isHold(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); st.hold = true; }
      else if (e.key === "k" || e.key === "K" || e.key === "Shift") { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) whip(); }
      else if (isJump(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) jump(); }
    };
    const onKeyUp = e => { if (isHold(e.key)) { e.preventDefault(); st.hold = false; } };
    function cleanup() {
      cv.removeEventListener("pointerdown", onDown); cv.removeEventListener("pointerup", onUp); cv.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey, true); window.removeEventListener("keyup", onKeyUp, true);
      st.hold = false; R.hold = false;
    }
    cv.addEventListener("pointerdown", onDown); cv.addEventListener("pointerup", onUp); cv.addEventListener("pointercancel", onUp);
    window.addEventListener("keydown", onKey, true); window.addEventListener("keyup", onKeyUp, true);
    // test kancası
    if (typeof window !== "undefined") window.__race = { st, me, all, obs, jump, whip, setHold: v => { st.hold = v; } };
    raf = requestAnimationFrame(frame);
  });
}

// ---------- sahne parçaları
function rail(ctx, w, y, px, camX, k) {
  const step = 24 * px, off = -((camX * px) % step);
  ctx.strokeStyle = `rgba(250,244,230,${0.9 * k})`; ctx.lineWidth = Math.max(2, 3 * k);
  ctx.beginPath(); ctx.moveTo(0, y - 18 * k); ctx.lineTo(w, y - 18 * k); ctx.stroke();
  ctx.fillStyle = `rgba(240,232,214,${k})`;
  for (let x = off; x < w + step; x += step) ctx.fillRect(x - 2, y - 24 * k, 4, 26 * k);
}
function line(ctx, x, h, col) {
  if (x < -10 || x > ctx.canvas.width + 10) return;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 3, h * 0.59); ctx.lineTo(x + 3, h * 0.59); ctx.lineTo(x + 3 + h * 0.07, h * 0.88); ctx.lineTo(x - 3 + h * 0.07, h * 0.88); ctx.fill();
}
function finishFlag(ctx, x, y, px, t) {
  ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 90); ctx.stroke();
  E(ctx, "#e3c06a", x, y - 92, 5, 5);
  ctx.fillStyle = "#c3263a"; ctx.beginPath(); ctx.moveTo(x, y - 88);
  for (let i = 0; i <= 6; i++) ctx.lineTo(x + i * 8, y - 88 + Math.sin(t * 6 - i * 0.7) * 3);
  for (let i = 6; i >= 0; i--) ctx.lineTo(x + i * 8, y - 64 + Math.sin(t * 6 - i * 0.7) * 3);
  ctx.fill();
}
function crowd(ctx, x, y, px, t, col) {
  if (x < -400 || x > ctx.canvas.width + 400) return;
  for (let i = 0; i < 3; i++) {
    const tx = x + i * 70 - 70, th = 60 + (i % 2) * 14;
    ctx.fillStyle = i % 2 ? "#efe6d2" : col; ctx.beginPath(); ctx.moveTo(tx - 32, y - 4); ctx.lineTo(tx, y - th); ctx.lineTo(tx + 32, y - 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(tx - 6, y - 26, 12, 22);
    ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, y - th); ctx.lineTo(tx, y - th - 16); ctx.stroke();
    ctx.fillStyle = "#c3263a"; ctx.beginPath(); ctx.moveTo(tx, y - th - 16); ctx.lineTo(tx + 12 + Math.sin(t * 5 + i) * 2, y - th - 12); ctx.lineTo(tx, y - th - 8); ctx.fill();
  }
  const robes = ["#7a1f2b", "#2f4a6e", "#5a3a2a", "#2f6b55", "#8a6a2a", "#efe6d2"];
  for (let i = 0; i < 16; i++) {
    const hx = x - 110 + i * 15, b = Math.abs(Math.sin(t * 4 + i * 1.3)) * 4;
    E(ctx, robes[i % robes.length], hx, y - 6 - b * 0.4, 6, 9); E(ctx, "#d9b48f", hx, y - 18 - b, 4, 4); E(ctx, "#f2ead8", hx, y - 22 - b, 5, 3.5);
  }
}
// Engeller açıkça görünsün: çit kırmızı-beyaz boyalı çift sırıklı, dibinde çalı; hendekte su ve iki yanında taş kenar.
// Engelin önünde, yolun kenarında üçgen bir uyarı bayrağı durur.
function obstacle(ctx, x, h, laneY, px, kind) {
  const top = laneY(0) - h * 0.03, bot = laneY(3) + h * 0.03, sk = h * 0.08;
  const X = y => x + (y - top) / (bot - top) * sk;
  // uyarı bayrağı (yolun üst kenarında, engelin hemen önünde)
  const fx = X(top) - h * 0.05, fy = top - h * 0.005;
  ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - h * 0.085); ctx.stroke();
  ctx.fillStyle = kind === "hendek" ? "#2f6aa0" : "#c3263a"; ctx.beginPath(); ctx.moveTo(fx, fy - h * 0.085); ctx.lineTo(fx + h * 0.04, fy - h * 0.07); ctx.lineTo(fx, fy - h * 0.055); ctx.fill();
  if (kind === "hendek") {
    const wd = Math.max(16, h * 0.035);
    ctx.fillStyle = "#5a3e22"; ctx.beginPath(); ctx.moveTo(X(top) - wd, top); ctx.lineTo(X(top) + wd, top); ctx.lineTo(X(bot) + wd * 1.3, bot); ctx.lineTo(X(bot) - wd * 1.3, bot); ctx.fill();
    ctx.fillStyle = "#4f86b8"; ctx.beginPath(); ctx.moveTo(X(top) - wd * 0.72, top + 3); ctx.lineTo(X(top) + wd * 0.72, top + 3); ctx.lineTo(X(bot) + wd * 0.95, bot - 3); ctx.lineTo(X(bot) - wd * 0.95, bot - 3); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1.5; for (const k of [0.3, 0.65]) { const y = top + (bot - top) * k; ctx.beginPath(); ctx.moveTo(X(y) - wd * 0.4, y); ctx.lineTo(X(y) + wd * 0.3, y + 3); ctx.stroke(); }
    // taş kenarlar
    for (let i = 0; i <= 6; i++) { const y = top + (bot - top) * i / 6; for (const sgn of [-1, 1]) E(ctx, i % 2 ? "#b8ad98" : "#a09682", X(y) + sgn * wd * (1 + i * 0.05), y, h * 0.012, h * 0.008); }
  } else {
    const ph = h * 0.075;
    // dipte yeşil çalı
    for (let i = 0; i <= 8; i++) { const y = top + (bot - top) * i / 8; E(ctx, i % 2 ? "#4a7a36" : "#3f6a2e", X(y), y - h * 0.008, h * 0.022, h * 0.016); }
    // dikmeler
    ctx.strokeStyle = "#5a3a20"; ctx.lineCap = "round";
    for (let i = 0; i <= 3; i++) { const y = top + (bot - top) * i / 3; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X(y), y); ctx.lineTo(X(y), y - ph * 1.1); ctx.stroke(); }
    // kırmızı-beyaz boyalı iki sırık
    for (const dy of [0.55, 0.95]) {
      const seg = 6;
      for (let k = 0; k < seg; k++) {
        const y0 = top + (bot - top) * k / seg, y1 = top + (bot - top) * (k + 1) / seg;
        ctx.strokeStyle = k % 2 ? "#f4efe4" : "#c3263a"; ctx.lineWidth = 6; ctx.lineCap = "butt";
        ctx.beginPath(); ctx.moveTo(X(y0), y0 - ph * dy); ctx.lineTo(X(y1), y1 - ph * dy); ctx.stroke();
      }
    }
    ctx.lineCap = "round";
  }
}
// Kütahya kalesi gibi: tepeyi saran mazgallı sur, yuvarlak burçlar (külahsız), ortada kare iç kale, burçta Osmanlı sancağı
function kale(ctx, x, y, s, t) {
  const st = "#c8b48c", sd = "#a8936a", w = s * 1.3, wt = y - s * 0.32;
  ctx.fillStyle = st; ctx.fillRect(x - w / 2, wt, w, y - wt);
  ctx.fillStyle = sd; ctx.fillRect(x - w / 2, y - s * 0.04, w, s * 0.04);
  const mer = (x0, x1, yy, m) => { ctx.fillStyle = st; for (let mx = x0; mx < x1 - m * 0.5; mx += m * 1.8) ctx.fillRect(mx, yy - m, m, m); };
  mer(x - w / 2, x + w / 2, wt, s * 0.045);
  // yuvarlak burçlar
  for (const k of [-0.5, -0.17, 0.17, 0.5]) {
    const bx = x + k * w, bw = s * 0.17, bt = wt - s * 0.12;
    ctx.fillStyle = st; ctx.fillRect(bx - bw / 2, bt, bw, y - bt);
    ctx.fillStyle = "rgba(90,70,40,.18)"; ctx.fillRect(bx + bw * 0.15, bt, bw * 0.35, y - bt);
    mer(bx - bw / 2, bx + bw / 2, bt, s * 0.04);
    ctx.fillStyle = "#4a3a2a"; ctx.fillRect(bx - s * 0.012, bt + s * 0.08, s * 0.024, s * 0.05);
  }
  // iç kale (kare, yüksek)
  const ik = s * 0.3, it = wt - s * 0.32;
  ctx.fillStyle = "#d2bf98"; ctx.fillRect(x - ik / 2, it, ik, wt - it + s * 0.02);
  mer(x - ik / 2, x + ik / 2, it, s * 0.045);
  ctx.fillStyle = "#4a3a2a"; for (const k of [-0.2, 0.2]) ctx.fillRect(x + k * ik - s * 0.012, it + s * 0.1, s * 0.024, s * 0.06);
  // kemerli kapı
  ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.moveTo(x - s * 0.06, y); ctx.lineTo(x - s * 0.06, y - s * 0.1); ctx.arc(x, y - s * 0.1, s * 0.06, Math.PI, 0); ctx.lineTo(x + s * 0.06, y); ctx.fill();
  // sancak: kırmızı zemin, beyaz hilal
  const px = x, pt = it - s * 0.05;
  ctx.strokeStyle = "#4a2e18"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, it); ctx.lineTo(px, pt - s * 0.28); ctx.stroke();
  ctx.fillStyle = "#c3263a"; ctx.beginPath(); ctx.moveTo(px, pt - s * 0.28);
  for (let i = 0; i <= 6; i++) ctx.lineTo(px + i * s * 0.04, pt - s * 0.28 + Math.sin(t * 4 - i * 0.7) * s * 0.012);
  for (let i = 6; i >= 0; i--) ctx.lineTo(px + i * s * 0.04, pt - s * 0.14 + Math.sin(t * 4 - i * 0.7) * s * 0.012);
  ctx.fill();
  const fx = px + s * 0.1, fy = pt - s * 0.21 + Math.sin(t * 4 - 2) * s * 0.012;
  ctx.fillStyle = "#f4efe4"; ctx.beginPath(); ctx.arc(fx, fy, s * 0.04, 0, TAU); ctx.arc(fx + s * 0.015, fy, s * 0.032, 0, TAU, true); ctx.fill("evenodd");
}
// Uzak kasaba silueti: tepe üstünde kubbeli cami, iki minare, kiremit damlı evler
function skyline(ctx, w, y, s0, off) {
  const span = w * 1.6, base = ((-off % span) + span) % span - w * 0.3;
  for (const ox of [base, base - span, base + span]) {
    if (ox > w + 40 || ox + w * 1.2 < -40) continue;
    const u = s0 * 0.05;
    for (let i = 0; i < 9; i++) { const hx = ox + i * u * 2.2, hh = u * (0.9 + (i % 3) * 0.25); ctx.fillStyle = "#b8b0a0"; ctx.fillRect(hx, y - hh, u * 1.9, hh); ctx.fillStyle = "#a8735a"; ctx.beginPath(); ctx.moveTo(hx - u * 0.15, y - hh); ctx.lineTo(hx + u * 0.95, y - hh - u * 0.55); ctx.lineTo(hx + u * 2.05, y - hh); ctx.fill(); }
    const cx = ox + u * 11, ct = y - u * 1.6;
    ctx.fillStyle = "#c4bcaa"; ctx.fillRect(cx - u * 2, ct, u * 4, u * 1.6);
    ctx.fillStyle = "#9aa2aa"; ctx.beginPath(); ctx.arc(cx, ct, u * 1.5, Math.PI, 0); ctx.fill();
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + k * u * 1.6, ct + u * 0.2, u * 0.55, Math.PI, 0); ctx.fill(); }
    for (const mx of [cx - u * 2.6, cx + u * 2.6]) { ctx.fillStyle = "#cfc8b6"; ctx.fillRect(mx - u * 0.13, ct - u * 2.4, u * 0.26, u * 4); ctx.fillStyle = "#9aa2aa"; ctx.beginPath(); ctx.moveTo(mx - u * 0.18, ct - u * 2.4); ctx.lineTo(mx, ct - u * 3.2); ctx.lineTo(mx + u * 0.18, ct - u * 2.4); ctx.fill(); }
  }
}
function tag(ctx, text, x, y, h) {
  const fs = Math.max(10, Math.round(h * 0.024));
  ctx.font = _t`600 ${fs}px Spectral, Georgia, serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const tw = ctx.measureText(text).width + 10;
  ctx.fillStyle = "rgba(18,4,7,.6)"; ctx.fillRect(x - tw / 2, y - fs * 0.7, tw, fs * 1.4);
  ctx.fillStyle = "#f4e8cc"; ctx.fillText(text, x, y);
}

// yağmur ya da kar
function weatherFx(ctx, w, h, t, snow) {
  ctx.save();
  ctx.fillStyle = snow ? "rgba(230,236,245,.10)" : "rgba(60,70,90,.16)"; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = snow ? "rgba(255,255,255,.85)" : "rgba(200,215,235,.55)"; ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.2;
  const n = Math.round(w * h / 9000);
  for (let i = 0; i < n; i++) {
    const sp = snow ? 60 : 900, x0 = (i * 97.13) % w, y0 = (i * 53.7) % h;
    const y = (y0 + t * sp * (0.7 + (i % 5) / 10)) % h, x = (x0 - (snow ? Math.sin(t + i) * 10 : t * 260) % w + w) % w;
    if (snow) { ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 12); ctx.stroke(); }
  }
  ctx.restore();
}
export { crowd, rail, weatherFx };
