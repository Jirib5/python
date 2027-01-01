// Elçiler Yokuşu (1.97): Haliç'in karşısında, Galata sırtında yabancı elçilerin konakları. Atlı elçini bir konağa sürükler, rıhtımda bekleyen yabancı elçiyi köşkün kapısına bırakırsın.
// Kurallar elci.js'te, resim elciart.js'te (1200 × 900); burası sayfa ve dokunma, 400 × 300 birimle konuşur.
import { ipucuEl } from "./el.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { tekKisi } from "./ek.js";
import { monthIdx, atWar } from "./realm.js";
import { COUNTRIES, MONTHS_TR } from "./world.js";
import { scaledCost, EXTRA_LOOKS } from "./court.js";
import { fisekNiye, fisekBedel } from "./fisek.js";
import { ensureElc, bayramlar, BAYRAM, UNVAN } from "./elci.js";
import { seasonOf } from "./mevsim.js";
import { bubble } from "./life.js";
import { drawTalker } from "./talker.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik, has } from "./canli.js";
import { katman } from "./katman.js";
import { yagis } from "./sahnehava.js";
import * as R from "./elciart.js";

const TAU = Math.PI * 2, W = 400, H = 300;
const U = { m: null, el: null, soz: null, sayfa: 0, yol: null, cag: -9e9, ogr: 0 };
const SIRA = ["ven", "fra", "hab", "saf", "ing", "leh", "isp", "mos", "por", "kir", "fas", "pap"];
const u3 = ([x, y]) => [x / 3, y / 3], YER = R.KONUM.map(u3), ATLI = u3(R.ATLI), ELCI = u3(R.ELCI), KAPI = u3(R.KAPI), VARIS = 3.8, BITIS = 9.6;   // VARIS: heyetin konağa vardığı an (sn), BITIS: boş kayığın döndüğü an
const DOGU = ["saf", "kir", "fas", "ozb"], LOOK = c => c === "osm" ? { full: true, age: 40, skin: "#d2a07a", robe: "#7a1f2b", trim: "#e0b85a", inner: "#efe4cc", hat: "sarik", beard: "#3a2414", beardLen: 0.5, plume: null } : DOGU.includes(c) ? { ...EXTRA_LOOKS.elcidogu, plume: null } : { full: true, age: 38, skin: "#e8c4a8", robe: "#2a2a34", trim: COUNTRIES[c].col, inner: "#f4ecdc", hat: "takke", cap: "#1a1a22", beard: "#6a4a2a", beardLen: 0.3, mustache: true, plume: null };
const hepsi = g => { const L = Object.keys(COUNTRIES).filter(c => c !== "osm" && g.c[c] && g.c[c].alive); return [...SIRA.filter(c => L.includes(c)), ...L.filter(c => !SIRA.includes(c))]; };
const sayfalar = g => Math.max(1, Math.ceil(hepsi(g).length / 6));
const goster = g => { const n = sayfalar(g); U.sayfa = ((U.sayfa % n) + n) % n; return hepsi(g).slice(U.sayfa * 6, U.sayfa * 6 + 6); };
const REL = (g, c) => Math.round(g.c.osm.rel[c] || 0);
const kalan = g => Math.max(0, 6 - (monthIdx(g) - (ensureElc(g).gonder ?? -99))), bekler = g => monthIdx(g) - ensureElc(g).cagir >= 6;
const bay = g => { const L = [...bayramlar(g.y).map(x => [x, g.y]), ...bayramlar(g.y + 1).map(x => [x, g.y + 1])].map(([x, y]) => [x, y, (y - g.y) * 12 + x.m - g.m]).filter(q => q[2] >= 0); return L[0]; };
const cocuk = g => { const H = g.court.harem; return H ? H.kids.filter(k => k.alive && k.g === "e" && !k.sunnet && (g.y * 12 + g.m - k.born) >= 84).length : 0; };

const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const cokgen = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const pul = (c, yz, x, y, ek = 16) => { c.font = "700 11.5px Mulish, system-ui, sans-serif"; const w = c.measureText(yz).width + ek; kutu(c, "rgba(44,8,18,.93)", x - w / 2, y - 8.5, w, 17, 8.5); c.fillStyle = "#ffe6b0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, x, y + 0.9); };
function ay(c, x, y, k) {   // hilal bayrama doğru büyür (k 0..1)
  isik(c, x, y, 30, "255,246,214", 0.16 + k * 0.34); c.save(); c.beginPath(); c.arc(x, y, 9, 0, TAU); c.clip(); oval(c, "rgba(255,252,236,.16)", x, y, 9); c.fillStyle = "rgba(255,250,228,.94)"; c.beginPath(); c.arc(x, y, 9, -Math.PI / 2, Math.PI / 2); c.ellipse(x, y, Math.abs(9 * (1 - k * 1.5)), 9, 0, Math.PI / 2, -Math.PI / 2, k < 0.67); c.fill(); for (const [a, b, r] of [[3.4, -3, 1.6], [5.4, 1.6, 1.1], [2, 3.8, 1.4]]) if (a > 9 * (1 - k * 1.5) * 0.6) oval(c, "rgba(150,150,160,.2)", x + a, y + b, r, r * 0.8); c.restore();
}
function yazi(c, k, x, y, v, sv, mut) {   // ad ve bakış
  const ad = COUNTRIES[k].short; c.font = "700 11.5px Mulish, system-ui, sans-serif"; const n = sv ? "" : (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v), a = c.measureText(ad).width, b = sv ? 11 : c.measureText(n).width, w = a + b + 17; c.textBaseline = "middle"; c.textAlign = "left"; kutu(c, mut ? "rgba(232,194,122,.95)" : "rgba(30,6,12,.5)", x - w / 2 - 1, y - 8.5, w + 2, 17, 8.5); kutu(c, "rgba(44,8,18,.93)", x - w / 2, y - 7.5, w, 15, 7.5); c.fillStyle = "#fff0d0"; c.fillText(ad, x - w / 2 + 6, y + 0.8); if (sv) for (const d of [-1, 1]) { ciz(c, "#ff9a86", 1.7, [[x + w / 2 - 10 - d * 4, y - 4], [x + w / 2 - 10 + d * 4, y + 4]]); } else { c.fillStyle = v > 15 ? "#a8e08a" : v < -15 ? "#ff9a86" : "#f0d090"; c.fillText(n, x + w / 2 - 6 - b, y + 0.8); }
}
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const ARKA = {}, ON = {};

export function elciCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), s = seasonOf(g.m).id, az = azHareket(); if (az) t = 1.7; const o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o; U.m = { s: o, ox, oy, g, ac, w, h }; const L = goster(g), E = U.el, sur = E && E.mov ? E.k : null, B = bay(g);
  if (U.yol && (U.yol.g !== g || now - U.yol.t > BITIS * 1000 || !L.includes(U.yol.c))) U.yol = null; const Y = U.yol, yk = Y ? (now - Y.t) / 1000 : 0, yi = Y ? L.indexOf(Y.c) : -1, ust = i => sur === "atli" && Math.hypot(E.x - YER[i][0], E.y - YER[i][1] + 22) < 46;
  const kur = f => { f.save(); f.translate(ox, oy); f.scale(o / 3, o / 3); }, kat = (Y2, ciz) => katman(Y2, c, w, h, s, f => { kur(f); ciz(f, s); f.restore(); });
  kat(ARKA, R.arkaCiz); c.save(); c.translate(ox, oy); c.scale(o, o); if (B) ay(c, 150, 25, 1 - Math.min(11, B[2]) / 11); c.restore();
  kur(c); L.forEach((k, i) => { const sv = atWar(g, "osm", k); R.konakGoster(c, i, k, REL(g, k), sv, s, t, sur === "atli" && !sv ? ust(i) ? 1 : 0.25 : 0, az); }); R.canliCiz(c, t, s, az);
  // giden heyet: rıhtımdan kayığa, karşı kıyıdan yokuşa; konağın kapısında karşılanır
  let kay = R.kayikBekle(t), at = null; if (Y) { const u = yk / VARIS, q = R.yolcu(yi, Math.min(1, u)); if (u < 1) kay = q.kay; else kay = yk > 6.4 ? R.kayikDon(yi, (yk - 6.4) / 2.8) : { ...q.kay, yol: 0 }; if (q.binik) at = R.teknedeAt(t); R.atKayigi(c, kay.x, kay.y, kay.m, t, kay.dir, at, kay.yol); if (!q.binik && u > 0.5 && yk < 6.9) { c.globalAlpha = yk > 6.2 ? (6.9 - yk) / 0.7 : 1; R.atliCiz(c, q.x, q.y, q.s, t, q.dir, u < 1); c.globalAlpha = 1; } if (Y.ok && yk > VARIS && yk < 6.9) R.karsilayan(c, yi, Y.c, t, Math.min(1, (yk - VARIS) * 3, (6.9 - yk) * 2)); } else R.atKayigi(c, kay.x, kay.y, kay.m, t, kay.dir, null, 0); c.restore(); kat(ON, R.onCiz);
  c.save(); c.translate(ox, oy); c.scale(o, o); L.forEach((k, i) => { const a = i === yi ? 1 - k01((yk - VARIS + 0.6) / 0.4) + k01((yk - 6.5) / 0.4) : 1; if (a <= 0) return; c.globalAlpha = a; yazi(c, k, YER[i][0], YER[i][1] + 10, REL(g, k), atWar(g, "osm", k), ust(i)); c.globalAlpha = 1; }); c.restore(); kur(c); if (B && !B[2]) R.kandiller(c, t);   // heyet kapıdayken konağın adı çekilir, yeni sayıyla döner
  // kapı, bekleyen elçi, kendi elçin
  const cg = (now - U.cag) / 1000, yakin = sur === "elci" && Math.hypot(E.x - KAPI[0], E.y - KAPI[1] + 30) < 56, ka = yakin ? 1 : sur === "elci" ? 0.5 : cg < 2 ? 1 : 0; U.ka = (U.ka || 0) + (ka - (U.ka || 0)) * 0.15; if (sur === "elci") isik(c, 1000, 760, 210, "255,226,140", 0.3 + (yakin ? 0.3 : 0)); R.kanatCiz(c, U.ka < 0.004 ? 0 : U.ka, t, s); R.muhafiz(c, t);
  const kl = kalan(g), bk = bekler(g); if (bk) { if (sur !== "elci") isik(c, R.ELCI[0], R.ELCI[1] - 90, 120, "255,232,160", 0.14 + 0.16 * (0.5 + 0.5 * Math.sin(t * 3))); R.bekleyenler(c, t, s, sur !== "elci"); }
  if (kl && !Y) R.bosYer(c, s); if (Y && yk / VARIS < 0.24) { const q = R.yolcu(yi, yk / VARIS); R.atliCiz(c, q.x, q.y, q.s, t, q.dir, true); } else if (!kl && sur !== "atli" && !Y) { isik(c, R.ATLI[0], R.ATLI[1] - 80, 130, "255,232,160", 0.16 + 0.18 * (0.5 + 0.5 * Math.sin(t * 3))); R.atliCiz(c, ...R.ATLI, R.atliBoy(R.ATLI[1]), t, 1, false); }
  if (sur === "atli") R.atliCiz(c, E.x * 3, (E.y + 24) * 3, 92 + 72 * k01((E.y - 176) / 80), t, E.x < E.x0 - 4 ? -1 : 1, true); else if (sur === "elci") R.elciCiz2(c, E.x * 3, (E.y + 26) * 3, t, true, E.x < E.x0 - 4 ? -1 : 1); c.restore();
  c.save(); c.translate(ox, oy); c.scale(o, o);
  if (Y && yk > VARIS) { const [x, y] = YER[yi], u0 = yk - VARIS; if (!Y.ses) { Y.ses = 1; sound(Y.ok ? "davul" : "kapi"); de(clamp(x, 86, 314), y - 66, Y.ok ? _t("Hoş geldiniz! Padişahın dostluğu başımız üstüne.") : _t("Efendim bugün kimseyi kabul etmiyor.")); } if (u0 < 3) { c.globalAlpha = Math.min(1, 3 - u0); c.font = "800 20px Mulish, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeStyle = "rgba(40,8,16,.9)"; const f = (Y.f > 0 ? "+" : "−") + Math.abs(Y.f); c.strokeText(f, x, y - 24 - u0 * 9); c.fillStyle = Y.ok ? "#c4f0a0" : "#ff9a86"; c.fillText(f, x, y - 24 - u0 * 9); c.globalAlpha = 1; } for (let j = 0; j < 12; j++) { const u = k01((u0 - j * 0.12) / 2.4); if (u > 0 && u < 1) Y.ok ? oval(c, `rgba(255,${200 + j * 4},110,${1 - u})`, x + (has(j) - 0.5) * 80, y - 14 - u * 56, 2.2) : oval(c, `rgba(226,240,255,${1 - u})`, x + (has(j) - 0.5) * 70, y - 60 + u * 52, 1.8); } }
  // sayfa okları
  if (sayfalar(g) > 1) for (const d of [-1, 1]) { const x = 200 + d * (Math.min(200, w / o / 2) - 17), y = 157; oval(c, "rgba(232,194,122,.9)", x, y, 13); oval(c, "rgba(60,12,22,.95)", x, y, 11.6); ciz(c, "#ffe6a8", 2.4, [[x - d * 2.6, y - 5], [x + d * 2.8, y], [x - d * 2.6, y + 5]]); }
  if (bk && sur !== "elci" && !U.soz && Math.sin(t * 0.7) > 0) { const x = ELCI[0] + 27, y = ELCI[1] - 62 + Math.sin(t * 2) * 1.2; oval(c, "rgba(255,248,230,.96)", x, y, 13, 10); cokgen(c, "rgba(255,248,230,.96)", [[x - 9, y + 2], [x - 3, y + 8], [x - 16, y + 13]]); kutu(c, "#e8d4a4", x - 7, y - 5, 14, 9, 1.4); ciz(c, "#9a7040", 1, [[x - 7, y - 4], [x, y + 1], [x + 7, y - 4]]); oval(c, "#c8283a", x, y + 2, 2); }
  if (kl && !Y) pul(c, _t`${kl} ay sonra`, ATLI[0], 245); if (!U.ogr && !kl && !Y && !sur) { const u = (t * 0.35) % 1, q = cik(u), x = ATLI[0] + 8 + q * 4, y = ATLI[1] - 34 - q * 64; c.globalAlpha = Math.sin(u * Math.PI); ipucuEl(c, x, y); oval(c, "rgba(255,230,150,.5)", x - 3, y - 7, 8); c.globalAlpha = 1; }
  if (s === "kis" && !az) yagis(c, W, H, t, "kar");
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, Z.x, Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.ey) { cv.dataset.ey = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e), G = U.m.g; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, k: !kalan(G) && Math.hypot(x - ATLI[0], y - ATLI[1] + 28) < 36 ? "atli" : bekler(G) && Math.hypot(x - ELCI[0], y - ELCI[1] + 30) < 34 ? "elci" : null }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 6) { E.mov = 1; U.ogr = 1; sound(E.k === "atli" ? "nal" : "step"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { g: G, ac: A } = U.m; if (!E.mov) { if (Math.abs(x - E.x0) > 40) { U.sayfa += x < E.x0 ? 1 : -1; return sound("page"); } return dokun(x, y); } if (E.k === "atli") { const L = goster(G), i = YER.findIndex((p, i) => L[i] && Math.hypot(x - p[0], y - p[1] + 22) < 46); return i < 0 ? sound("nal") : A("el-ver", "gonder:" + L[i]); } if (Math.hypot(x - KAPI[0], y - KAPI[1] + 30) < 56) { U.cag = performance.now(); sound("kapi"); return A("el-ver", "cagir"); } sound("step"); }); }
}
const LAF = {
  ven: () => _t("Venedik ticaret ister, hünkârım. Savaş kötü alışveriştir."), fra: () => _t("Kralım, padişahın eski dostudur."), hab: () => _t("Viyana barışı sever… şimdilik."), saf: () => _t("Şahım selam eder. Dağlar aramızda, söz ortada."), ing: g => /Elizabeth|Mary/.test(g.c.ing.ruler[0]) ? _t("Kraliçem size bir org göndermek istiyor!") : _t("Kralım ticareti savaştan çok sever, hünkârım."), leh: () => _t("Bozkırda komşuyuz, sofrada dost olalım."),
  isp: () => _t("Akdeniz ikimize dar geliyor, hünkârım."), mos: () => _t("Çarım size samur kürk yolladı."), por: () => _t("Hint yolu uzun, hünkârım. Paylaşmak zor."), kir: () => _t("Atlarımız hazır, hünkârım. Bir haber yeter."), fas: () => _t("Fas'tan hurma ve altın getirdim."), pap: () => _t("Papa hazretleri… şey, selam söylemedi."),
};
const SOGUK = [() => _t("Efendim size güvenmiyor, hünkârım."), () => _t("Kapımız açık, hünkârım; gönlümüz henüz değil."), () => _t("Önce sınırlar sussun, sonra biz konuşalım."), () => _t("Güzel söz çok, hünkârım. Efendim iş görmek ister."), () => _t("Hoş geldiniz demem beklenir. Dedim sayın.")];
function dokun(x, y) {
  const { g, ac, w, s: o } = U.m, L = goster(g); if (sayfalar(g) > 1 && Math.abs(y - 157) < 20 && Math.abs(Math.abs(x - 200) - (Math.min(200, w / o / 2) - 17)) < 20) { U.sayfa += x > 200 ? 1 : -1; return sound("page"); }
  if (bekler(g) && Math.hypot(x - ELCI[0], y - ELCI[1] + 30) < 34) return de(ELCI[0] - 16, 222, _t("Efendimin mektubunu sunmak isterim. Kapı açılır mı?"));
  if (!kalan(g) && Math.hypot(x - ATLI[0], y - ATLI[1] + 28) < 36) return de(104, 208, _t("Hangi konağa gideyim, hünkârım?"));
  if (Math.hypot(x - KAPI[0], y - KAPI[1] + 30) < 50) { U.cag = performance.now(); return sound("kapi"); }
  const i = YER.findIndex((p, i) => L[i] && Math.abs(x - p[0]) < 46 && y > p[1] - 62 && y < p[1] + 18); if (i >= 0) { const k = L[i], v = REL(g, k), sv = atWar(g, "osm", k); return de(clamp(YER[i][0], 86, 314), YER[i][1] - 66, sv ? _t("Savaştayız! Kapı kapalı.") : v < -15 ? SOGUK[(i + (U.tk = (U.tk || 0) + 1)) % SOGUK.length]() : !tekKisi(g.c[k].ruler[0]) ? _t("Tahtımız boş, hünkârım. Yeni efendimi ben de bekliyorum.") : (LAF[k] || (() => _t("Efendim size selam söyler, hünkârım.")))(g)); }
  if (y < 50 && x > 128 && x < 172) { const B = bay(g); if (B) return de(160, 66, B[2] ? _t`${BAYRAM[B[0].id]}: ${B[2]} ay kaldı.` : _t("Bayramımız mübarek olsun!")); }
  if (x > 252 && x < 282 && y < 92) return de(266, 62, _t("Galata Kulesi. Tepesinden bütün liman görünür.")); if (!U.yol && x > 112 && x < 204 && y > 206 && y < 246) { sound("pour"); return de(160, 206, _t("At kayığı hazır, hünkârım. Atı ürkütmeden karşıya geçiririz.")); }
  if (y > 246) sound("step"); else if (y > 206) sound("pour");
}

// ============================================================ sağ taraf
const YUZ = {};
const yuz = (k, e) => { const n = k + e; if (YUZ[n]) return YUZ[n]; const c = document.createElement("canvas"); c.width = c.height = 112; const x = c.getContext("2d"), q = x.createRadialGradient(56, 42, 4, 56, 56, 72); q.addColorStop(0, "#c8a45a"); q.addColorStop(1, "#4a2418"); x.fillStyle = q; x.fillRect(0, 0, 112, 112); drawTalker(x, 56, 63 + 196 * 0.605, 196, "sen", { t: 0.4, expr: e, look: LOOK(k) }); return (YUZ[n] = c.toDataURL("image/jpeg", 0.92)); };
const SIM = { gazi: "kilic", fatih: "harita", sahibkiran: "tac", kanuni: "kitap", adil: "terazi", bani: "cami", comert: "kese", dost: "konus", imar: "cekic", bahr: "gemi", zalim: "kalkan", kalpazan: "kazan" };
const ilerle = (g, U0) => { const E = ensureElc(g); if (E.unv[U0.id] != null) return 1; if (!U0.n) return 0; const [v, h] = U0.n(g, E); return clamp(v / h, 0, 0.99); };
export const unvanSoz = (g, id) => { const V = UNVAN.find(q => q.id === id); if (!V) return ""; const E = ensureElc(g), n = V.n && E.unv[id] == null ? V.n(g, E) : null; return `${V.t}: ${E.unv[id] != null ? _t("kazanıldı!") : V.x}${n ? ` ${Math.min(...n)}/${n[1]}` : ""}`; };
export function elciSayfa(g) {
  const E = ensureElc(g), bk = bekler(g), B = bay(g), n = cocuk(g), sr = E.sur && monthIdx(g) - E.sur < 60, SV = hepsi(g).filter(c => atWar(g, "osm", c)), DS = g.c.osm.allies.filter(c => COUNTRIES[c]);
  const d = (k, ic, ad, o = {}) => `<button type="button" class="al-d${o.ana ? " ana" : ""}" data-elc="${k}" title="${esc(o.k || o.x || "")}"${o.k ? " disabled" : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${o.c ? `<u>${sayi(o.c)}</u>` : ""}</button>`;
  const L = UNVAN.filter(q => q.good || E.unv[q.id] != null), sir = L.filter(q => q.good && E.unv[q.id] == null && q.n).sort((a, b) => ilerle(g, b) - ilerle(g, a))[0], son = E.log[0];
  const pul = (a, r) => a.map(c => `<i class="ey-p" style="--r:${COUNTRIES[c].col}">${esc(COUNTRIES[c].short)}</i>`).join("");
  return `<div class="im al ey"><div class="im-l"><canvas id="ey-cv" aria-label="${esc(_t("Elçiler Yokuşu"))}"></canvas></div><div class="im-r">
    <div class="al-k" data-bl="${esc(_t("Elçiler"))}" data-bi="mektup"><div class="am-k"><img src="${yuz(bk ? "ven" : "osm", "sakin")}" alt=""><div><b class="al-b">${esc(bk ? _t("Kapıda elçi var") : _t("Kapı sakin"))}</b><p class="cz-r">${esc(bk ? _t("Bir mektup getirdi. Onu kapıya sürükle.") : son ? son.t + "." : _t("Yeni elçiler yolda."))}</p></div></div><div class="al-ds">${d("cagir", "kapi", _t("Divana al"), { ana: bk, k: bk ? "" : _t`Elçiler yeni dinlendi. ${6 - (monthIdx(g) - E.cagir)} ay sonra yeniden çağırabilirsin.` })}<button type="button" class="al-d ey-df" data-rw="elci-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
    <div class="al-k" data-bl="${esc(_t("Elçiler"))}" data-bi="at"><div class="ey-s">${simgeSvg("at")}<span>${esc(kalan(g) ? _t`Heyetin ${kalan(g)} ay sonra hazır` : _t("Atlıyı bir konağa sürükle"))}</span><u>${sayi(scaledCost(g, 5))}</u></div>${DS.length ? `<div class="ey-s">${simgeSvg("kalkan")}<span>${pul(DS)}</span></div>` : ""}${SV.length ? `<div class="ey-s sav">${simgeSvg("kilic")}<span>${pul(SV)}</span></div>` : ""}</div>
    <div class="al-k" data-bl="${esc(_t("Bayram"))}" data-bi="lale"><div class="ey-s">${simgeSvg("yildiz")}<span>${B ? esc(B[2] ? `${BAYRAM[B[0].id]}, ${MONTHS_TR[B[0].m]}` : _t("Bugün bayram!")) : ""}</span></div><div class="al-ds">${d("sur", "lale", _t("Sünnet şenliği"), { ana: n && !sr, k: !n ? _t("Sur-i hümayun, şehzadeler yedi yaşını geçince yapılabilir.") : sr ? _t("Yakın zamanda bir sur-i hümayun yapıldı.") : "", x: _t("Halkın gönlünü kazanır, yabancı elçileri etkiler. Ne kadar harcayacağını sonra seçersin.") })}<button type="button" class="al-d${fisekNiye(g) ? "" : " ana"}" data-rw="fisek" title="${esc(fisekNiye(g) || _t("Yılda bir, yaz gecesi. Fitili sen yakarsın."))}"${fisekNiye(g) ? " disabled" : ""}>${simgeSvg("yildiz")}<b>${esc(_t("Fişek gecesi"))}</b><u>${sayi(fisekBedel(g))}</u></button></div></div>
    <div class="al-k" data-bl="${esc(_t("Bayram"))}" data-bi="tac"><b class="al-b">${esc(_t("Unvanlar"))}</b><div class="ey-m">${L.map(q => `<button type="button" data-rw="el-un" data-arg="${q.id}" class="${E.unv[q.id] != null ? q.good ? "on" : "kot" : ""}" style="--k:${Math.round(ilerle(g, q) * 100)}%" aria-label="${esc(q.t)}">${simgeSvg(SIM[q.id])}</button>`).join("")}</div>${sir ? `<p class="cz-r">${esc(unvanSoz(g, sir.id))}</p>` : ""}</div>
  </div></div>`;
}
export const elciTut = () => !!(U.el && U.el.mov);
export const elciBirak = () => { U.el = null; U.soz = null; };
// düğme ya da sürükleme sonucu sahnede görünsün
export function elciOldu(g, k, f) { if (k.startsWith("gonder:")) { const c = k.slice(7), i = hepsi(g).indexOf(c); if (i >= 0) U.sayfa = Math.floor(i / 6); U.yol = { g, c, f, ok: f >= 0, t: performance.now() }; } }
window.__ey = { U, YER, ATLI, ELCI, KAPI, goster };
