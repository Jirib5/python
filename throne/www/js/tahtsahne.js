// Yaşayan taht odası (1.40): "Bugün" sayfasındaki oda. İşi olan kapıdan girer, tahtın önünde bekler; dokununca huzura alınır.
// Odadaki eşya da dokunulur: kapılar, rahle, sandık, pencere kendi dairesini açar.
import { _t } from "./i18n.js";
import { person } from "./life.js";
import { PASHA_LOOK, whoName } from "./court.js";
import { bekleyen, yer } from "./sade.js";
import { tahtCiz, SPOTS } from "./tahtodasi.js";
import { fmtN, monthIdx } from "./realm.js";
import { azHareket, k01, yumusak } from "./canli.js";
import { sound } from "./audio.js";
import { anCiz, anTut, anUstu, anYut } from "./anlar.js";

const TAU = Math.PI * 2, YER = [400, 600, 255, 745, 500], ZEMIN = 648, BOY = 200;
const S = { g: null, A: [], v: { s: 1, ox: 0, oy: 0 }, t: 0, son: 0, altin: null, ay: 0, para: null, ac: null, is: null };
const SAPKA = { kulah: "takke", orfi: "kavuk", hotoz: "yasmak" };
function kilik(id) {
  const L = PASHA_LOOK(id) || {}, hat = id === "yeniceri" ? "bork" : L.woman ? "yasmak" : SAPKA[L.hat] || L.hat || "sarik";
  return { robe: L.robe || "#5a3a2a", inner: L.inner, skin: L.skin, hat, beard: L.woman ? null : L.beard, beardLen: L.beardLen, sash: L.trim, trim: L.trim };
}
const kimi = it => it.s.dead ? "cavus" :   // ölüm haberini çavuşbaşı getirir; ölen kendisi kapıda beklemez
  (it.s.adv && it.s.adv[0] && it.s.adv[0][0]) || (it.s.who || [])[0] || "bostanci";
// ---------- yankı: önemli kararın üç dört ay sonra kapıya gelen izi. Kayda yazılır.
export function yankiKur(g, t, puan) { if (puan && !g.court.yanki) g.court.yanki = { ay: monthIdx(g) + 3 + (puan > 0 ? 0 : 1), t, iyi: puan > 0 }; }
export function yankiVar(g) {
  const Y = g.court.yanki; if (!Y || monthIdx(g) < Y.ay) return null;
  if (monthIdx(g) > Y.ay + 3) { g.court.yanki = null; if (!Y.iyi) g.court.nizam = Math.max(1, g.court.nizam - 1); return null; }
  return Y;
}
export function yankiAl(g) {
  const Y = yankiVar(g); if (!Y) return ""; g.court.yanki = null;
  if (Y.iyi) { g.c.osm.gold += 12; g.c.osm.unrest = Math.max(0, g.c.osm.unrest - 0.02); return _t`"${Y.t}" kararın unutulmadı: halk hediye getirdi.`; }
  g.court.nizam = Math.min(100, g.court.nizam + 1); return _t`"${Y.t}" kararından dertliydi. Dinledin, içi ferahladı.`;
}

function kadro(g) {
  if (S.g !== g) { S.g = g; S.A = []; S.altin = null; S.para = null; }
  const L = bekleyen(g).l.map(it => ({ k: it, kim: kimi(it), i: it.y ? "★" : yer(it.k)[0], y: it.y })), Y = yankiVar(g);
  if (Y) L.push({ k: Y, kim: "yoruk", i: Y.iyi ? "🎁" : "💬", yanki: Y });
  for (const a of S.A) if (!a.cik && !L.some(x => x.k === a.k)) { a.cik = true; a.eg = 0; }
  for (const x of L) if (!S.A.some(a => a.k === x.k)) {
    const dolu = S.A.filter(a => !a.cik).map(a => a.yr), yr = [0, 1, 2, 3, 4].find(i => !dolu.includes(i)); if (yr == null) continue;
    S.A.push({ ...x, yr, x: azHareket() ? YER[yr] : 20 - S.A.length * 60, eg: 0, sd: S.A.length * 3 + yr, look: kilik(x.kim), ad: x.yanki ? "" : whoName(g, x.kim) });
  }
}
function balon(c, a, t) {
  const y = ZEMIN - BOY - 34 - Math.abs(Math.sin(t * 2.4 + a.sd)) * (a.y ? 9 : 3), r = a.y ? 27 : 21;
  c.save(); c.translate(a.x, y);
  if (a.y) { const g = c.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 2.3); g.addColorStop(0, `rgba(255,214,110,${0.5 + 0.2 * Math.sin(t * 3)})`); g.addColorStop(1, "rgba(255,214,110,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 2.3, 0, TAU); c.fill(); }
  c.fillStyle = a.y ? "#ffe39a" : "#f6ead0"; c.strokeStyle = "#6a3a14"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r, Math.PI * 0.62, Math.PI * 2.38); c.lineTo(0, r + 13); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#8a1f22"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `700 ${r * 1.15}px Spectral, Georgia, serif`; c.fillText(a.i, 0, 2); c.restore();
}
function yazi(c, tx, x, y, fs, renk) { c.font = `600 ${fs}px Spectral, Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineWidth = fs * 0.28; c.lineJoin = "round"; c.strokeStyle = "rgba(20,4,8,.85)"; c.strokeText(tx, x, y); c.fillStyle = renk; c.fillText(tx, x, y); }
// gelir: ay dönünce keseler Divan kapısından sandığa uçar
function gelir(c, t, fs) {
  const u = t - S.para.t0; if (u > 2.2) { S.para = null; return; }
  for (let i = 0; i < 12; i++) { const k = k01((u - i * 0.06) / 0.95); if (k <= 0 || k >= 1) continue; const q = yumusak(k), x = 130 + (765 - 130) * q, y = 420 + 70 * q - Math.sin(Math.PI * k) * (170 + (i % 4) * 18); c.save(); c.translate(x, y); c.scale(Math.cos(u * 12 + i), 1); c.fillStyle = "#f2c14e"; c.strokeStyle = "#8a5a16"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.stroke(); c.restore(); }
  const k = k01((u - 0.8) / 1.4); if (k > 0) { c.globalAlpha = 1 - k * k; yazi(c, "+" + fmtN(S.para.n), 765, 440 - 50 * yumusak(k), fs * 1.35, "#ffe08a"); c.globalAlpha = 1; }
}
export function sahneCiz(cv, ctx, w, h, t, g, o) {
  S.ac = o.ac; S.is = o.is; S.an = o.an; bagla(cv);
  const s = Math.min(h / 560, Math.max(w / 820, h / 760)), v = S.v = { s, ox: w / 2 - 500 * s, oy: h - 700 * s }, dt = Math.min(0.05, Math.max(0, t - S.son)); S.son = t; S.t = t;
  kadro(g); tahtCiz(ctx, w, h, t, g, v, o.dk);
  const m = monthIdx(g), gold = Math.round(g.c.osm.gold); if (S.altin != null && m !== S.ay && gold > S.altin && !azHareket()) S.para = { t0: t, n: gold - S.altin }; if (m !== S.ay || S.altin == null) { S.ay = m; S.altin = gold; } else if (!S.para) S.altin = gold;
  const c = ctx, fs = Math.max(17, 11.5 / s); c.save(); c.translate(v.ox, v.oy); c.scale(s, s);
  if (S.para) gelir(c, t, fs);
  for (const a of S.A) {
    const hx = a.cik ? -60 : YER[a.yr], d = hx - a.x, adim = (a.cik ? 330 : 270) * dt, yur = Math.abs(d) > 2; a.x += azHareket() ? d : Math.sign(d) * Math.min(Math.abs(d), adim);
    if (a.eg && t > a.eg + 0.5 && !a.cik) { a.eg = 0; const f = a; setTimeout(() => S.is && S.is(f.k, !!f.yanki), 0); }
    if (a.y && !a.cik && !yur) { c.fillStyle = `rgba(255,214,110,${0.2 + 0.1 * Math.sin(t * 3)})`; c.beginPath(); c.ellipse(a.x, ZEMIN, 66, 13, 0, 0, TAU); c.fill(); }
    const yol = k01((a.x - 40) / 200), y = ZEMIN - (1 - yol) * 60, dir = yur ? Math.sign(d) : a.x > 500 ? -1 : 1;
    person(c, a.x, y, BOY * (0.9 + 0.1 * yol), { ...a.look, t: t + a.sd, seed: a.sd, dir, act: yur ? (a.yanki && a.yanki.iyi && !a.cik ? "carry" : "walk") : a.eg ? "bend" : a.yanki ? (a.yanki.iyi ? "carry" : "talk") : "stand", yuk: a.yanki && a.yanki.iyi ? "bohca" : null, amp: yur ? 1 : 0 });
  }
  for (const a of S.A) if (!a.cik && Math.abs(YER[a.yr] - a.x) <= 2) { balon(c, a, t); if (a.ad) yazi(c, a.ad, a.x, ZEMIN + 26, fs, "#fbeecb"); }
  S.A = S.A.filter(a => !(a.cik && a.x <= -55)); anCiz(c, t, g, o.dk, o.akis, yazi, fs); c.restore();
}
const nokta = (cv, e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - S.v.ox) / S.v.s, (e.clientY - r.top - S.v.oy) / S.v.s]; };
function neVar(cv, e) {
  const [x, y] = nokta(cv, e);
  let en = null, u = 75; for (const a of S.A) { const d = Math.abs(a.x - x); if (!a.cik && d < u && y > ZEMIN - BOY - 80) { u = d; en = a; } }
  return en ? { a: en } : { s: SPOTS.find(q => (!q.ok || q.ok(S.g)) && x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) };
}
function bagla(cv) {
  if (cv.dataset.on) return; cv.dataset.on = 1;
  cv.addEventListener("pointermove", e => { const n = neVar(cv, e); cv.style.cursor = anUstu(...nokta(cv, e)) || n.a || n.s ? "pointer" : ""; });
  cv.addEventListener("click", e => {
    if (S.g && anTut(S.g, ...nokta(cv, e), S.t, S.an)) return;
    const n = neVar(cv, e);
    if (n.a) { if (!n.a.eg) { n.a.x = YER[n.a.yr]; n.a.eg = S.t; sound("tap"); } return; }
    if (anYut(S.t)) return;
    if (n.s && S.ac) { sound("click"); S.ac(n.s.id); }
  });
}
export const SAHNE_TEST = S;
