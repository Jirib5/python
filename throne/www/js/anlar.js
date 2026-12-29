// Has Oda'nın anları (2.13.0): taht odasında saate, mevsime ve devletin hâline göre kendiliğinden olan on iki küçük olay.
//  Ekranı kesmez, karar istemez: görürsen dokunursun, küçük bir şey olur. Görülenler g.court.anl'da birikir; hepsi bitince şan gelir.
import { _t } from "./i18n.js";
import { azHareket, k01, cik, yumusak, has as rnd } from "./canli.js";
import { oval, cizgi, yol, sacil, isik, nota } from "./dokun.js";
import { person } from "./life.js";
import { seated } from "./oturan.js";
import { drawHand } from "./el.js";
import { kedi, guvercin, serce } from "./hayvanart.js";
import { boyu, demir, tahtOdasi, askiKandil, PEN, SAMDAN, ASKI, SONUK, KAPI, HAREM, ESIK } from "./tahtart.js";
import { ageOf } from "./harem.js";
import { courtFx as fx, grow, alivePashas, whoName, scaledCost } from "./court.js";
import { sound } from "./audio.js";
import { cal } from "./seslendir.js";
import { DOKU, OLAY } from "./doku.js";
import { esc, clamp } from "./util.js";

const TAU = Math.PI * 2, YR = 676;   // odanın ön şeridi
const A = { g: null, M: null, son: 0, ilk: 0, soz: null, id: "" };
export const anDefter = g => g.court.anl || (g.court.anl = {});
const huzur = (g, v) => { const H = g.court.harem; if (H && H.huzur != null) H.huzur = clamp(H.huzur + v, 0, 100); };
const nizam = (g, v) => { g.court.nizam = clamp((g.court.nizam || 0) + v, 0, 100); };
const altin = (g, v) => { const n = scaledCost(g, v); g.c.osm.gold += n; return n; };
const cocuk = g => { const H = g.court.harem; return H && (H.kids || []).find(k => k.alive && ageOf(g, k) >= 3 && ageOf(g, k) <= 11); };
const gir = (u, x0, x1, sn) => x0 + (x1 - x0) * yumusak(u / sn);
// kapıdan öne yürüyen: eşikten (y 551) ön şeride iner; soldaki Divan kapısı, sağdaki harem kapısı
const onde = x => YR - (YR - ESIK) * (1 - k01((x < 500 ? x - KAPI : HAREM - x) / 110)), olc = y => (y - 100) / (YR - 100);
const BOY = boyu(YR), KUS = [PEN.x + 48, PEN.y + PEN.h - 2], KUCAK = [470, 470];
const sonukYer = i => i < 2 ? SAMDAN[i] : [ASKI[i - 2][0], ASKI[i - 2][1] + 10];
// ---------- küçük çizimler (kedi, güvercin, serçe: hayvanart.js)
const kediCiz = (c, x, y, t, yur, dir = 1, q = 1) => kedi(c, x, y, 1.35 * q, t, { poz: yur ? "yur" : "otur", dir });
function kagitCiz(c, x, y, a, muhur = 1) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = "#f6ecd2"; c.fillRect(-17, -11, 34, 22); c.strokeStyle = "#c9b489"; c.lineWidth = 1; c.strokeRect(-17, -11, 34, 22); for (let i = 0; i < 3; i++) cizgi(c, "#8a7352", 1.4, [[-12, -5 + i * 5], [i === 2 ? 0 : 11, -5 + i * 5]]); if (muhur) oval(c, "#a8262c", 9, 5, 4, 4); c.restore(); }
const parla = (c, x, y, t, r = 44) => { const g = c.createRadialGradient(x, y, 2, x, y, r), a = 0.34 + 0.16 * Math.sin(t * 3.2); g.addColorStop(0, `rgba(255,226,140,${a})`); g.addColorStop(1, "rgba(255,226,140,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
// ---------- anlar: ad, ne zaman, kaç saniye, nerede, çizim, dokununca. dok true dönerse bitti
const gece = dk => dk >= 1170 || dk < 330, gunduz = dk => dk >= 400 && dk < 1080, her = () => true;
const L = {
  kedi: { n: () => _t("Tahtın kedisi"), ip: () => _t("Gündüz, kapı açıkken"), sa: gunduz, sn: 15,
    yer: M => { const x = gir(M.u, KAPI, 330, 3.2); return [x, onde(x) - 26, 60]; }, ses: "kedi",
    ciz(c, t, M) { const y = M.u < 3.2, x = gir(M.u, KAPI, 330, 3.2); if (M.b != null) { M.bx ??= x; const v = t - M.b, q = cik(v / 0.7), X = M.bx + (KUCAK[0] - M.bx) * q, Y0 = onde(M.bx), Y = Y0 + (KUCAK[1] - Y0) * q - Math.sin(Math.PI * k01(v / 0.7)) * 50; kediCiz(c, X, Y, t, v < 0.6, 1, 1 - 0.3 * q); for (let i = 0; i < 4; i++) { const w = v - 0.6 - i * 0.25; if (w > 0 && w < 1.5) { c.globalAlpha = 1 - w / 1.5; kalp(c, X + (i - 1.5) * 18, Y - 70 - w * 50, 8); c.globalAlpha = 1; } } } else kediCiz(c, x, onde(x), t, y, 1, olc(onde(x))); },
    dok: g => { huzur(g, 1.5); grow(g, "sabir", 0.2); return _t("Kedi kucağına kuruldu. Huzur +1"); } },
  guvercin: { n: () => _t("Haberci güvercin"), ip: () => _t("Sabah, pencerede"), sa: dk => dk >= 360 && dk < 720, sn: 15, ses: "guvercin",
    yer: () => [KUS[0], KUS[1] - 14, 70],
    ciz(c, t, M) {   // kuş parmaklığın dışındaki söveye konar; pusula içeri düşer
      const v = M.b != null ? t - M.b : -1, k = v < 0 ? cik(M.u / 1.4) : 1, [X, Y] = KUS; if (v < 0) parla(c, X, Y - 14, t, 50);
      if (v < 1) { c.save(); c.beginPath(); c.rect(PEN.x, PEN.y, PEN.w, PEN.h); c.clip(); guvercin(c, v < 0 ? X - 70 * (1 - k) : X - v * 110, v < 0 ? Y - 90 * (1 - k) : Y - v * 130, 1.35, t, { uc: v >= 0 || M.u < 1.4, dir: v >= 0 ? -1 : 1 }); c.restore(); demir(c, PEN); }
      if (v < 0) { if (M.u > 1.4) { c.save(); c.translate(X - 4, Y - 1); c.scale(0.5, 0.5); kagitCiz(c, 0, 0, 0.1, 1); c.restore(); } } else { const q = k01(v / 1.1); c.save(); c.translate(X - 4 + 96 * q, Y + 190 * yumusak(q) + Math.sin(q * 9) * 14); c.scale(0.5 + 0.5 * q, 0.5 + 0.5 * q); kagitCiz(c, 0, 0, Math.sin(v * 5) * 0.4); c.restore(); } },
    dok: g => _t`Mısır'dan pusula: surre yolda. Altın +${altin(g, 3)}` },
  cocuk: { n: () => _t("Odaya kaçan çocuk"), ip: () => _t("Gündüz, haremde çocuk varken"), sa: gunduz, ok: g => !!cocuk(g), sn: 12, ses: "kos",
    yer: M => [M.x, YR - 60, 76],
    ciz(c, t, M) { const p = (M.u * 0.16) % 1, d = p < 0.5 ? 1 : -1; M.x = M.b != null ? M.x : 180 + 640 * (p < 0.5 ? p * 2 : 2 - p * 2); const v = M.b != null ? t - M.b : 0, y = YR - (M.b != null ? Math.abs(Math.sin(v * 7)) * 22 * k01(2 - v) : 0); person(c, M.x, y, BOY * 0.62, { t, dir: d, act: M.b != null ? "stand" : "walk", robe: "#3f7a8a", inner: "#f0e2c0", hat: "takke", hatColor: "#b8432e", sash: "#c9a24a", beard: null, biyik: "", brow: "#7a5638", skin: "#e6be9a", seed: 4, cocuk: true, sade: true }); if (M.b == null) { const bx = M.x + d * 56, by = YR - 12 - Math.abs(Math.sin(t * 6)) * 26; oval(c, "#b8302c", bx, by, 9, 9); cizgi(c, "#f0d9a0", 2, [[bx - 8, by], [bx + 8, by]]); } else { sacil(c, M.x, y - 80, v, 18, 110, ["#ffd25a", "#e86a8a", "#8fd0e8"], 110); } },
    dok: (g, M) => { huzur(g, 2); const k = cocuk(g); return k ? _t`${k.name} gülerek boynuna atladı. Huzur +2` : _t("Çocuk gülerek boynuna atladı. Huzur +2"); } },
  serbet: { n: () => _t("Demirhindi şerbeti"), ip: () => _t("Öğleden sonra"), sa: dk => dk >= 700 && dk < 1080, sn: 15, ses: "tabak",
    yer: M => { const x = gir(M.u, HAREM, 690, 2.4); return [x - 40, onde(x) - 100, 84]; },
    ciz(c, t, M) {
      const x = gir(M.u, HAREM, 690, 2.4), y = onde(x), q = olc(y), s = BOY * q, yur = M.u < 2.4, v = M.b != null ? t - M.b : -1, tx = x - s * 0.2, ty = y - s * 0.6, k = v < 0 ? 1 : 1 - k01(v / 1);
      person(c, x, y, s, { t, dir: -1, act: yur ? "walk" : "stand", robe: "#2f6a72", inner: "#efe2c0", hat: "takke", sash: "#e3b54a", beard: null, biyik: "", skin: "#dcae86", seed: 9, sade: true, armTo: [0.21, -0.58], backTo: [0.13, -0.57] });
      c.save(); c.translate(tx, ty); c.scale(q, q); oval(c, "#8a6222", 0, 3, 31, 6); oval(c, "#c9a24a", 0, 0, 31, 6); oval(c, "#f0d480", 0, -1.2, 26, 4.2);
      c.fillStyle = "#a8322c"; c.fillRect(-6, -3 - 21 * k, 12, 21 * k); c.fillStyle = "rgba(230,244,250,.42)"; c.fillRect(-8, -30, 16, 28); c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(-6, -28, 2.2, 23); oval(c, "rgba(255,255,255,.7)", 0, -30, 8, 2); c.restore();
      c.save(); c.translate(x, y); c.scale(-1, 1); drawHand(c, s * 0.215, -s * 0.578, 0.1, s * 0.1, "rest", { skin: "#dcae86", side: 1 }); c.restore(); if (v < 0 && !yur) parla(c, tx, ty - 16, t, 46); },
    dok: g => { grow(g, "dayaniklilik", 0.3); return _t("Buz gibi! İçin ferahladı. Dayanıklılık arttı"); } },
  mum: { n: () => _t("Sönen mumlar"), ip: () => _t("Akşam, rüzgâr esince"), sa: dk => dk >= 1080 && dk < 1320, sn: 18, ses: "yel", adet: 4,
    yer: M => { const i = [0, 1, 2, 3].find(i => !(M.y || [])[i]); return [...sonukYer(i ?? 3), 0]; },
    vur: (M, x, y) => { M.y = M.y || []; const i = [0, 1, 2, 3].findIndex(i => { const [X, Y] = sonukYer(i); return !M.y[i] && Math.abs(X - x) < 56 && Math.abs(Y - y) < 66; }); if (i < 0) return 0; M.y[i] = 1; return M.y.filter(Boolean).length >= 4 ? 2 : 1; },
    ciz(c, t, M) {   // rüzgâr odanın iki şamdanını, iki asma kandilini söndürdü: söneni duman tüttürür, dokununca yeniden yanar
      SONUK.v = M.y || [];
      for (let i = 0; i < 4; i++) { const [x, y] = sonukYer(i), on = (M.y || [])[i], asma = i > 1; if (M.kare && asma) continue;
        if (on) { isik(c, x, y - 10, 0.5, asma ? 96 : 74); if (M.kare || !asma) { oval(c, "#ffb43c", x, y - 11 - Math.sin(t * 9 + i) * 1.2, 4, 9); oval(c, "#fff2c0", x, y - 8, 2, 5); } continue; }
        cizgi(c, "#3a2a1a", 2, [[x, y], [x + 2, y - 7]]); for (let k = 0; k < 3; k++) { const v = (t * 0.5 + k / 3 + i * 0.2) % 1; oval(c, `rgba(214,208,198,${0.5 * (1 - v) * k01(M.u / 0.6)})`, x + Math.sin(v * 7 + i) * 7, y - 10 - v * 52, 4 + v * 8, 4 + v * 6); } parla(c, x, y - 2, t + i, asma ? 46 : 36); } },
    dok: g => { nizam(g, 1); return _t("Oda yeniden aydınlandı. Nizam +1"); } },
  sikke: { n: () => _t("Yuvarlanan sikke"), ip: () => _t("Hazine doluyken"), sa: her, ok: g => g.c.osm.gold > 600, sn: 9, ses: "coin",
    yer: M => [M.x || 700, sikkeY(M.x || 700) - 14, 74],
    ciz(c, t, M) { if (M.b == null) M.x = 742 - 542 * k01(M.u / 8); const v = M.b != null ? t - M.b : -1, y = sikkeY(M.x) - 15 - (v > 0 ? Math.sin(Math.PI * k01(v / 1)) * 150 : 0), w = Math.abs(Math.cos(v > 0 ? v * 14 : 0)); if (v < 0) parla(c, M.x, y, t, 40); oval(c, "rgba(16,4,6,.28)", M.x, sikkeY(M.x), 12, 3); c.save(); c.translate(M.x, y); c.rotate(v < 0 ? -M.x / 15 : 0); c.scale(Math.max(0.1, w), 1); oval(c, "#a8741c", 0, 0, 16, 16); oval(c, "#f2c14e", 0, 0, 14, 14); cizgi(c, "#a8741c", 2, [[-6, 4], [-2, -6], [2, 5], [7, -5]]); c.restore(); if (v > 0) sacil(c, M.x, YR - 40, v, 10, 80, ["#ffd25a", "#fff2b8"], 100); },
    dok: g => _t`Yakaladın! Altın +${altin(g, 2)}` },
  kagit: { n: () => _t("Uçuşan evrak"), ip: () => _t("Güz ya da kış, pencere açılınca"), sa: her, ok: g => g.m >= 8 || g.m < 3, sn: 16, ses: "page", adet: 5,
    vur: (M, x, y) => { M.y = M.y || []; const P = kagitYer(M); let en = -1, u = 60; P.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (!M.y[i] && d < u) { u = d; en = i; } }); if (en < 0) return 0; M.y[en] = 1; return M.y.filter(Boolean).length >= 5 ? 2 : 1; },
    yer: () => [500, 400, 0],
    ciz(c, t, M) { kagitYer(M).forEach(([x, y, a], i) => { if ((M.y || [])[i]) return; parla(c, x, y, t + i, 32); kagitCiz(c, x, y, a, i % 2); }); const n = (M.y || []).filter(Boolean).length; for (let i = 0; i < n; i++) kagitCiz(c, 500, YR - 6 - i * 5, (i % 3 - 1) * 0.07, 0); for (let i = 0; i < 4; i++) { const v = (M.u * 0.5 + i / 4) % 1; cizgi(c, `rgba(255,255,255,${0.22 * Math.sin(v * Math.PI)})`, 2, [[260 + v * 520, 240 + i * 70 + Math.sin(v * 6) * 20], [330 + v * 520, 236 + i * 70 + Math.sin(v * 6 + 1) * 20]]); } },
    dok: g => { nizam(g, 1); g.court.rusvet = clamp((g.court.rusvet || 0) - 1, 0, 100); return _t("Evrak tamam, tek yaprak eksilmedi. Nizam +1"); } },
  serce: { n: () => _t("İçeri giren serçe"), ip: () => _t("Bahar ya da yaz"), sa: gunduz, ok: g => g.m >= 3 && g.m < 9, sn: 16, ses: "ispinoz", adet: 3,
    yer: M => [...serceYer(M), 66],
    vur: (M, x, y) => { const [a, b] = serceYer(M); if (Math.hypot(a - x, b - y) > 74) return 0; M.k = (M.k || 0) + 1; M.kt = M.u; return M.k >= 3 ? 2 : 1; },
    ciz(c, t, M) { const v = M.b != null ? t - M.b : -1, [x, y] = v > 0 ? [mix(SR[2][0], KUS[0], k01(v / 0.9)), mix(SR[2][1], 372, k01(v / 0.9))] : serceYer(M); if (v < 0) parla(c, x, y - 8, t, 38); if (v < 1.1) serce(c, x, y, 2.1 * (v > 0 ? 1 - 0.5 * k01(v) : 1), t, { uc: v > 0 || M.u - (M.kt ?? -9) < 0.7 || M.u < 1, dir: v > 0 ? -1 : 1 }); if (v < 0 && M.u > 0.8) nota(c, x + 18, y - 26, (M.u * 1.1) % 2, 2); },
    dok: g => { fx.pres(g, 1); return _t("Serçe pencereyi buldu. Şan +1"); } },
  ney: { n: () => _t("Köşedeki neyzen"), ip: () => _t("Gece yarısına doğru"), sa: dk => dk >= 1140, sn: 20, ses: "", adet: 5,
    yer: () => [790, YR - 60, 0],
    vur: (M, x, y) => { const P = neyNota(M); M.y = M.y || {}; let en = null, u = 62; for (const p of P) { const d = Math.hypot(p.x - x, p.y - y); if (!M.y[p.i] && d < u) { u = d; en = p; } } if (!en) return 0; M.y[en.i] = M.u; return Object.keys(M.y).length >= 5 ? 2 : 1; },
    ciz(c, t, M) { c.globalAlpha = k01(M.u / 0.8); neyzenCiz(c, 790, YR - 8, BOY * 0.82, t); c.globalAlpha = 1; for (const p of neyNota(M)) { const b = (M.y || {})[p.i]; if (b != null) { const v = M.u - b; if (v < 0.7) { isik(c, p.x, p.y, v + 0.2, 50); } continue; } parla(c, p.x, p.y, t + p.i, 34); oval(c, "#ffe6a8", p.x - 4, p.y + 8, 9, 7, -0.4); cizgi(c, "#ffe6a8", 3.4, [[p.x + 4, p.y + 6], [p.x + 4, p.y - 20], [p.x + 15, p.y - 13]]); } },
    vurSes: M => { const n = Object.keys(M.y || {}).length; cal("chime", { v: 0.55, hiz: [1, 1.125, 1.19, 1.335, 1.5][Math.min(4, n - 1)], oyn: 0 }); },
    dok: g => { grow(g, "zeka", 0.3); huzur(g, 1); return _t("Ezgi tamamlandı. Zekâ arttı"); } },
  golge: { n: () => _t("Perdedeki gölge"), ip: () => _t("Gece, herkes çekilince"), sa: gece, sn: 13, ses: "gicirti",
    yer: () => [134, 440, 92],
    ciz(c, t, M) {   // Divan kapısının perdesi ardında duran karaltı; dokununca muhafız koşar
      const v = M.b != null ? t - M.b : -1, k = k01((M.u - 0.6) / 2.4), q0 = k01(M.u) * (v < 0 ? 1 : k01(1 - v * 2)), X0 = 176 - 34 * k + Math.sin(t * 0.9) * 2, g = c.createRadialGradient(134, 440, 24, 134, 440, 190); g.addColorStop(0, `rgba(6,4,14,${0.62 * q0})`); g.addColorStop(0.55, `rgba(6,4,14,${0.36 * q0})`); g.addColorStop(1, "rgba(6,4,14,0)"); c.fillStyle = g; c.fillRect(-60, 240, 390, 390);
      const kapida = (x, r, a) => { c.save(); c.beginPath(); c.moveTo(91, 566); c.lineTo(91, 300); c.lineTo(176, 300); c.lineTo(176, 545); c.closePath(); c.clip(); c.globalAlpha = a; govde(c, x, 548, r); c.restore(); };
      if (v < 0) { kapida(X0, "#08060c", 0.92 * k); if (M.u > 2.4 && Math.sin(t * 2.1) > -0.7) { oval(c, "#ffdf80", X0 - 9, 548 - 151, 3, 2.2); oval(c, "#ffdf80", X0 + 2, 548 - 151, 3, 2.2); } cizgi(c, `rgba(200,212,224,${k})`, 3, [[X0 - 26, 482], [X0 - 40, 459]]); }
      else { isik(c, 134, 430, Math.min(0.9, v + 0.2), 170); const q = cik(v / 0.9); kapida(X0 - 90 * q, "#2a1a20", 1 - k01(v - 1)); const x = mix(330, 212, q), y = onde(x); person(c, x, y, boyu(y), { t, dir: -1, act: v < 0.95 ? "walk" : "stand", robe: "#a8262c", hat: "bork", sash: "#e3b54a", beard: null, biyik: "#2a1a10", seed: 3, sade: true, armTo: [0.23, -0.6] }); } },
    dok: g => { g.court.plot = clamp((g.court.plot || 0) - 4, 0, 100); return _t("Muhafız gölgeyi kovaladı. Tertip −4"); } },
  damla: { n: () => _t("Damlayan kubbe"), ip: () => _t("Kış ya da bahar, yağmurda"), sa: her, ok: g => g.m >= 10 || g.m < 5, sn: 15, ses: "damla",
    yer: () => [690, 640, 90],
    ciz(c, t, M) { const v = M.b != null ? t - M.b : -1, p = (t * 0.8) % 1, tas = v > 0 ? cik(v / 0.6) : 0, X = 690; oval(c, "rgba(140,170,190,.4)", X, YR - 6, 40 + 4 * Math.sin(t), 9); if (p < 0.75) { const y = 60 + (YR - 90 * tas - 70) * Math.pow(p / 0.75, 2); oval(c, "#a8d8ea", X, y, 4, 7); } else for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.2 + i * 0.15), r = (p - 0.75) * 90; oval(c, "#cfeaf4", X + Math.cos(a) * r, YR - 10 - 30 * tas + Math.sin(a) * r, 2.6, 2.6); } if (v < 0) parla(c, X, YR - 14, t, 52); const bx = mix(900, X, tas); if (v >= 0) { c.fillStyle = "#b87a34"; c.beginPath(); c.moveTo(bx - 40, YR - 38); c.quadraticCurveTo(bx - 32, YR, bx, YR); c.quadraticCurveTo(bx + 32, YR, bx + 40, YR - 38); c.closePath(); c.fill(); oval(c, "#e0a85a", bx, YR - 38, 40, 9); oval(c, "#6aa8c0", bx, YR - 37, 34, 6.5); } },
    dok: g => { nizam(g, 0.5); g.court.damla = (g.court.damla || 0) + 1; return _t("Tası altına sürdün. Tın, tın, tın!"); } },
  mektup: { n: () => _t("Kapı altından mektup"), ip: () => _t("Gece ya da şafakta"), sa: dk => gece(dk) || dk < 480, sn: 14, ses: "page",
    yer: M => { const x = gir(M.u, 112, 206, 1.2); return [x, mektupY(x), 74]; },
    ciz(c, t, M) { const v = M.b != null ? t - M.b : -1, x = gir(M.u, 112, 206, 1.2), y = mektupY(x), q = v > 0 ? cik(v / 0.6) : 0; if (v < 0) parla(c, x, y, t, 46); c.save(); c.translate(x + 60 * q, y - 150 * q); c.scale(0.95 + 1.3 * q, (0.95 + 1.3 * q) * (0.62 + 0.38 * q)); kagitCiz(c, 0, 0, v < 0 ? -0.12 : -0.04, 1); if (v < 0.3) yol(c, "#e2d3ac", [[-17, -11], [0, 2], [17, -11]]); c.restore(); },
    dok: g => { const P = alivePashas(g), k = P.sort((a, b) => g.court.p[a].sad - g.court.p[b].sad)[0]; return k && g.court.p[k].sad < 45 ? _t`İmzasız: "Gözün ${whoName(g, k)} üstünde olsun."` : _t("İmzasız: \"Divanda sana kötü bakan yok.\""); } },
};
const mektupY = x => 556 + 58 * k01((x - 112) / 94), sikkeY = x => 582 + (YR - 582) * k01((742 - x) / 90);
const SR = [[640, 254], [372, 254], [590, 254]], mix = (a, b, k) => a + (b - a) * yumusak(k);
const kalp = (c, x, y, r) => { c.fillStyle = "#e8566a"; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.7, y - r * 1.2, x, y - r * 0.4); c.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.6, y - r * 0.2, x, y + r); c.fill(); };
function govde(c, x, y, r) { oval(c, r, x - 3, y - 148, 17, 19); yol(c, r, [[x - 22, y - 150], [x - 4, y - 178], [x + 16, y - 150]]); c.fillStyle = r; c.beginPath(); c.moveTo(x - 20, y - 132); c.quadraticCurveTo(x - 42, y - 80, x - 34, y); c.lineTo(x + 34, y); c.quadraticCurveTo(x + 36, y - 80, x + 14, y - 132); c.closePath(); c.fill(); }
const kagitYer = M => [0, 1, 2, 3, 4].map(i => { const u = M.u; return [230 + rnd(i + 3) * 540 + Math.sin(u * 0.8 + i * 2) * 60, 330 + rnd(i + 9) * 230 + Math.sin(u * 1.3 + i) * 46, Math.sin(u * 1.7 + i * 1.3) * 0.7]; });
const serceYer = M => { const k = M.k || 0, a = SR[Math.max(0, k - 1)], b = SR[k] || SR[2], u = k ? k01((M.u - M.kt) / 0.7) : 1; return [mix(a[0], b[0], u), mix(a[1], b[1], u) - Math.sin(Math.PI * u) * (k ? 50 : 0)]; };
// yere bağdaş kurmuş neyzen: ney dudağının kenarından sağına iner, iki eli deliklerin üstünde
function neyzenCiz(c, x, y, s, t) {
  const a = Math.sin(t * 0.8) * 0.006, A = [0.018, -0.648 + a], B = [-0.215, -0.3 + a], N = k => [A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k], e1 = N(0.42), e2 = N(0.74); oval(c, "rgba(16,4,6,.3)", x, y + 6, s * 0.36, 8);
  seated(c, x, y, s, { robe: "#4a5a7a", inner: "#efe2c0", trim: "#c9b07a", sash: "#8a6a3a", hat: "kulah", hatColor: "#b89a6a", beard: "#b8b0a0", beardLen: 0.45, dir: 0, t, seed: 12, pose: "lap", cushion: "#7a2430", kal: true, tut: [[e2[0] - 0.012, e2[1]], [e1[0] + 0.02, e1[1]], "open", "open"], agzina: 1 });
  c.lineCap = "round"; const cz = (r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.beginPath(); L.forEach(([p, q], i) => c[i ? "lineTo" : "moveTo"](x + p * s, y + q * s)); c.stroke(); }; cz("#7a5424", s * 0.022, [A, B]); cz("#dcb872", s * 0.015, [A, B]); for (const k of [0.16, 0.34, 0.52, 0.7, 0.88]) { const [p, q] = N(k); oval(c, "#8a5a24", x + p * s, y + q * s, s * 0.01, s * 0.0045, 0.6); } oval(c, "#1a0e08", x + A[0] * s, y + A[1] * s, s * 0.013, s * 0.01);
  for (const [[p, q], d] of [[e2, -1], [e1, 1]]) for (let i = 0; i < 3; i++) { c.strokeStyle = "#c89a72"; c.lineWidth = s * 0.014; c.beginPath(); const X = x + (p + (i - 1) * 0.016) * s, Y = y + (q - (i - 1) * 0.024) * s; c.moveTo(X + d * s * 0.018, Y + s * 0.004); c.lineTo(X - d * s * 0.006, Y - s * 0.002); c.stroke(); }
}
const neyNota = M => { const P = []; for (let i = 0; i < 9; i++) { const v = M.u - 1.2 - i * 1.5; if (v < 0 || v > 6) continue; P.push({ i, x: 716 - v * 70 - rnd(i) * 40, y: YR - 96 - v * 38 + Math.sin(v * 2 + i) * 26 }); } return P; };
export const anOdul = g => scaledCost(g, 30);
export const AN = L, AN_SAY = Object.keys(L).length;
export const anSay = g => Object.keys(anDefter(g)).filter(k => L[k]).length;

function sec(g, dk) {
  const D = anDefter(g), K = Object.keys(L).filter(k => k !== A.id && L[k].sa(dk) && (!L[k].ok || L[k].ok(g))); if (!K.length) return null;
  const y = K.filter(k => !D[k]), H = y.length && (Math.random() < 0.8 || !D[A.id]) ? y : K; return H[Math.floor(Math.random() * H.length)];
}
export function anBasla(g, id, t) { A.g = g; A.id = id; A.M = { id, t0: t, u: 0, b: null }; const s = L[id].ses; if (s) (DOKU[s] || OLAY[s]) ? cal(s, { v: 0.7 }) : sound(s); }
// Odanın tasarım koordinatında çizilir (tahtsahne.js). akis: saat işliyor mu
export function anCiz(c, t, g, dk, akis, yazi, fs) {
  if (A.g !== g) { A.g = g; A.M = null; A.soz = null; A.son = t - 14; }
  if (t < A.son - 60 || t - A.gor > 3) { A.M = null; SONUK.v = null; A.son = t - 14; } A.gor = t;   // sayfaya yeni dönüldü: biraz sonra bir şey olur
  if (!A.M && akis && !azHareket() && t - A.son > (anSay(g) < AN_SAY ? 22 : 45)) { A.son = t; const id = sec(g, dk); if (id) anBasla(g, id, t); }
  const M = A.M;
  if (M) {
    const D = L[M.id]; M.u = t - M.t0; const bitis = M.b != null ? t - M.b > 2.4 : M.u > D.sn;
    if (bitis) { A.M = null; A.son = t; SONUK.v = null; } else { const a = M.b != null ? k01((2.4 - (t - M.b)) * 3) : k01((D.sn - M.u) * 1.6); c.save(); if (a < 1) c.globalAlpha = a; if (a === 1 || M.b == null) D.ciz(c, t, M); else { c.globalAlpha = 1; D.ciz(c, t, M); } c.restore(); }
  }
  if (A.soz) { const v = t - A.soz.t; if (v > 3.2 || v < 0) A.soz = null; else { c.globalAlpha = k01(v * 5) * k01((3.2 - v) * 2); const m = satirla(c, A.soz.m, fs * 1.2, 720), en = Math.max(...m.map(s => c.measureText(s).width)) / 2 + fs * 1.4, y0 = 232 - 10 * cik(v) - fs * 1.35, y1 = y0 + fs * (1.1 + m.length * 1.5); c.fillStyle = "rgba(26,6,10,.82)"; c.strokeStyle = "rgba(230,196,112,.85)"; c.lineWidth = 2; c.beginPath(); c.roundRect(500 - en, y0, en * 2, y1 - y0, fs * 0.7); c.fill(); c.stroke(); m.forEach((s, i) => yazi(c, s, 500, 232 - 10 * cik(v) + i * fs * 1.5, fs * 1.2, "#ffe9a8")); c.globalAlpha = 1; } }
}
const satirla = (c, m, fs, en) => { c.font = `600 ${fs}px Spectral, Georgia, serif`; const K = m.split(" "), S = [""]; for (const k of K) { const y = S[S.length - 1] ? S[S.length - 1] + " " + k : k; if (c.measureText(y).width > en && S[S.length - 1]) S.push(k); else S[S.length - 1] = y; } return S; };
// dokunuş: an yakaladıysa true. bitti(ilk mi): hepsi tamamlandıysa çağıran kutlar
export function anTut(g, x, y, t, bitti) {
  const M = A.M; if (!M || M.b != null) return false; const D = L[M.id];
  if (D.vur) { const r = D.vur(M, x, y); if (!r) return false; if (D.vurSes) D.vurSes(M); else sound("tik"); if (r < 2) return true; }
  else { const [X, Y, R] = D.yer(M); if (Math.hypot(X - x, (Y - y) * 0.8) > R) return false; }
  M.b = t; const S = anDefter(g), ilk = !S[M.id]; S[M.id] = (S[M.id] || 0) + 1; A.soz = { m: D.dok(g, M), t }; sound(M.id === "golge" ? "kilit" : "chime");
  const hep = ilk && anSay(g) === AN_SAY; if (hep) { fx.pres(g, 8); altin(g, 30); } if (bitti) bitti(ilk, hep); return true;
}
// çok dokunuşlu an sürerken ıskalanan dokunuş odadaki eşyayı açmaz; an biter bitmez gelen fazladan dokunuş da
export const anYut = t => { const M = A.M; return !!M && (M.b == null ? !!L[M.id].vur : t - M.b < 0.7); };
export const anUstu = (x, y) => { const M = A.M; if (!M || M.b != null) return false; const D = L[M.id]; if (D.vur) return true; const [X, Y, R] = D.yer(M); return Math.hypot(X - x, (Y - y) * 0.8) <= R; };
// defter: görülen anlar resmiyle, görülmeyenler ne zaman çıkacağının ipucuyla
export function anlarHtml(g) {
  const D = anDefter(g);
  return `<div class="an-g">${Object.entries(L).map(([k, a]) => `<div class="an-k${D[k] ? "" : " yok"}"><canvas data-an="${k}" aria-hidden="true"></canvas><b>${D[k] ? esc(a.n()) : "?"}</b><small>${D[k] ? (D[k] > 1 ? "×" + D[k] : "✓") : esc(a.ip())}</small></div>`).join("")}</div>`;
}
const KARE = { kedi: [330, 620, 6, 190], guvercin: [270, 420, 4, 150], cocuk: [0, 600, 1, 250], serbet: [676, 566, 4, 330], mum: [338, 520, 2, 190], sikke: [690, 640, 1, 150], kagit: [500, 440, 2, 460], serce: [640, 236, 3, 150], ney: [740, 590, 4, 270], golge: [150, 450, 5, 250], damla: [690, 620, 2, 200], mektup: [190, 590, 4, 170] };
const ARKA = { c: null };
// anların defteri: her kare odanın o köşesinden bir parçadır
export function anlarCiz(kok, g) {
  const D = anDefter(g), O = [0, 85, 1000, 615], Q = 1.3; if (!ARKA.c) { const cv = ARKA.c = document.createElement("canvas"); cv.width = O[2] * Q; cv.height = O[3] * Q; const c = cv.getContext("2d"); c.scale(Q, Q); c.translate(-O[0], -O[1]); tahtOdasi(c, O[0], O[0] + O[2], O[1], O[1] + O[3], { mv: "", dert: 3, dolu: 0.7, sir: -1 }); }
  for (const cv of kok.querySelectorAll("[data-an]")) {
    const id = cv.dataset.an, [x0, y0, u, en] = KARE[id], r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = r.width || 120, h = r.height || 72; cv.width = Math.round(w * q); cv.height = Math.round(h * q);
    const c = cv.getContext("2d"), s = w * q / en, M = { id, u, b: null, kare: 1, y: id === "mum" ? [1, 1] : null }, x = id === "cocuk" ? 180 + 640 * 0.32 : x0, y1 = Math.min(y0, O[1] + O[3] - cv.height / 2 / s);
    c.fillStyle = "#4a1418"; c.fillRect(0, 0, cv.width, cv.height); c.save(); c.translate(cv.width / 2 - x * s, cv.height / 2 - y1 * s); c.scale(s, s); c.drawImage(ARKA.c, ...O); L[id].ciz(c, 1.3, M); c.restore(); SONUK.v = null;
    if (!D[id]) { c.globalCompositeOperation = "saturation"; c.fillStyle = "#777"; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(20,4,8,.72)"; c.fillRect(0, 0, cv.width, cv.height); }
  }
}
export const AN_TEST = { A, L };
if (typeof window !== "undefined") window.__an = AN_TEST;
