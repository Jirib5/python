// Tersâne-i Amire (2.1): Kasımpaşa kıyısı. Tezgâhtaki gemi modelini boş kızağa bırakınca yapımı başlar; suda bekleyen donanmayı zincire çekince
// Akdeniz'e açılır. Kereste istifine ve zift ocağına dokunulur, yıldızlı kızağa çekiç vurulur. Resmi tersaneart.js çizer; kurallar padisah.js ve donanma.js'te.
import { ipucuEl } from "./el.js";
import { katman, seyrek } from "./katman.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx, ownedBy, fleetTotal } from "./realm.js";
import { PROV } from "./world.js";
import { PASHAS, PASHA_LOOK, scaledCost } from "./court.js";
import { SHIPS, SHIP, ensurePad, isYard, slipways, shipOrderCost, shipMonths, shipLock, cruiseCost, cruiseSeason, cekicVar } from "./padisah.js";
import { ensureDn, avgGov, KUR } from "./donanma.js";
import { seasonOf } from "./mevsim.js";
import { bubble, birds } from "./life.js";
import { drawTalker } from "./talker.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { azHareket, k01, has } from "./canli.js";
import { oval, isik, cizgi, kut } from "./mimari.js";
import { yildiz } from "./mektepsayfa.js";
import * as R from "./tersaneart.js";

const W = 400, H = 300, uc = p => [p[0] / 3, p[1] / 3];   // sayfa ölçüsü: resim bunun üç katı
const U = { m: null, el: null, soz: null, at: {}, p: null, ogr: 0, son: null, in: [], fil: {}, git: null }, ARKA = {};
const TEZ = { kad: [104, 272], bas: [184, 272], mav: [264, 272], kal: [344, 272] }, KERESTE = [R.KERESTE[0] / 3, R.KERESTE[1] / 3 - 14], KAZAN = [R.KAZAN[0] / 3, R.KAZAN[1] / 3 - 12], KAPTAN = [R.KAPTAN[0] / 3, 234], ZINCIR = [46, 128], DEMIR = [[197, 131], [274, 112], [140, 115]];
const yerler = n => Array.from({ length: n }, (_, i) => uc(R.kizakYer(n, i))), eksen = (p, y) => W / 2 + (p[0] - W / 2) * (y - 87.3) / (p[1] - 87.3);   // kızak uzaklaştıkça ortaya yaklaşır: y yüksekliğindeki yeri
export const tersaneler = g => ownedBy(g, g.player).filter(p => isYard(g, p));
const liman = g => { const L = tersaneler(g); if (!L.includes(U.p)) U.p = L.includes("istanbul") ? "istanbul" : L[0]; return U.p; };
const demirli = (g, p) => g.fleets.filter(f => f.o === g.player && f.p === p && !f.path).sort((a, b) => b.n - a.n).slice(0, 3);
export const gemiCiz = (c, x, y, s, t, id, dir = 1) => R.gemiCiz(c, x, y, s, t, id, dir);   // tophanedeki model de bunu kullanır
function ad(c, yz, x, y, o = {}) { let f = o.f || 11; const yaz = () => { c.font = `700 ${f}px Mulish, system-ui, sans-serif`; }, kutu = (r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); }; yaz(); if (o.en) while (f > 7 && c.measureText(yz).width + 13 > o.en) { f -= 0.5; yaz(); } const w = c.measureText(yz).width + 13; x = clamp(x, w / 2 + U.m.sol + 3, U.m.sag - w / 2 - 3); if (o.on) kutu("#ffe08a", x - w / 2 - 1.5, y - 9, w + 3, 18, 9); kutu(o.bg || "rgba(44,8,18,.9)", x - w / 2, y - 7.4, w, 14.8, 7.4); c.fillStyle = o.r || "#fff0d0"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yz, x, y + 0.8); }
const de = (x, y, s) => { U.soz = { x, y, s, t: performance.now(), n: sozSure(s) }; };
const zincirde = (x, y) => x < 94 && y > 84 && y < 168;
const kizakNo = (n, x, y) => { let b = -1, m = n > 4 ? 17 : 32; yerler(n).forEach((p, i) => { const r = Math.abs(x - eksen(p, y)); if (r < m) { m = r; b = i; } }); return b; };
const kizakAt = (g, x, y) => { const p = liman(g), n = slipways(g, p), q = ensurePad(g).yard.filter(o => o.p === p).length, Y = yerler(n); return y < 138 || y > 246 || x < Y[0][0] - 44 || x > Y[n - 1][0] + 44 ? null : { dolu: q >= n }; };

export function tersaneCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), p = liman(g), P = ensurePad(g), D = ensureDn(g), s = seasonOf(g.m).id, kis = s === "kis", az = azHareket(), n = slipways(g, p), Y = yerler(n), Q = P.yard.filter(o => o.p === p), o = Math.max(w / W, h / H), ox = (w - W * o) / 2, oy = h - H * o, gec = k => (now - (U.at[k] || -9e9)) / 1000, altin = g.c[g.player].gold, acik = cruiseSeason(g); if (az) t = 1.3;
  U.m = { s: o, ox, oy, g, ac, sol: Math.max(0, -ox / o), sag: Math.min(W, (w - ox) / o) }; const E = U.el, sm = E && E.mov ? E.model : null, sf = E && E.mov ? E.filo : null, kur = (f, k) => { f.save(); f.translate(ox, oy); f.scale(o / k, o / k); };
  const F = demirli(g, p), hz = sf && zincirde(E.x, E.y), hk = sm ? kizakAt(g, E.x, E.y) : null, yl = cekicVar(g), bosta = D.ted < 8, kn = Math.round(D.ted / 100 * 9), ay = monthIdx(g);
  const kO = D.ted < 80 && ay - (D.kerAt ?? -99) >= 6 && altin >= scaledCost(g, 7), zO = avgGov(g) < 85 && ay - (D.kalAt ?? -99) >= 12 && altin >= scaledCost(g, 6) && F.length;
  // biten gemi kızaktan suya iner
  if (U.son && U.son.g === g && U.son.p === p && U.son.n === n) U.son.L.forEach((q, i) => { if (!P.yard.includes(q)) { U.in.push({ t: now, id: q.id, i, n }); sound("pour"); } }); U.son = { g, p, L: Q.slice(), n }; U.in = U.in.filter(q => now - q.t < 3000);
  katman(ARKA, c, w, h, s + n + (p === "istanbul"), f => { kur(f, 3); R.tersaneDur(f, s, n, p === "istanbul"); f.restore(); });

  kur(c, 3);   // resmin ölçüsünde: su, zincir, gemiler, kızaklar, ustalar
  R.suCanli(c, t); R.kayiklar(c, t); birds(c, 560 + (t * 22) % 900, 150, 4, 11, t, 1); if (acik) isik(c, ZINCIR[0] * 3, ZINCIR[1] * 3, 150, "255,236,170", hz ? 0.8 : sf ? 0.55 : 0.18 + 0.07 * Math.sin(t * 2));
  if (P.cruise) { const x = 92 + Math.sin(t * 0.3) * 12; R.gemiCiz(c, x + 46, 288, 36, t + 2, "kad", -1); R.gemiCiz(c, x, 294, 46, t, "kad", -1); }
  R.kuleler(c, kis); R.zincir(c, acik, t); if (acik && !P.cruise && F.some(f => f.n >= 20)) for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1, x = 300 - u * 180, y = 372 + u * 26; c.globalAlpha = Math.sin(u * Math.PI) * 0.85; cizgi(c, "#fff0b8", 7, [x + 12, y - 15], [x - 6, y], [x + 12, y + 15]); c.globalAlpha = 1; }
  U.fil = {}; F.map((f, i) => [f, i]).sort((a, b) => DEMIR[a[1]][1] - DEMIR[b[1]][1]).forEach(([f, i]) => { let [x, y] = DEMIR[i]; x += Math.sin(t * 0.4 + i * 2) * 2; const bu = sf === f.id, S = [60, 35, 39][i] * clamp(0.86 + f.n * 0.0016, 0.86, 1.14); if (bu) { x = E.x; y = E.y + 10; } U.fil[f.id] = [x, y, S]; const yan = bu ? 0 : Math.min(3, Math.floor(f.n / 40)), gv = f.gov == null ? 90 : f.gov, M = f.mix || {}, bas = (M.kal || 0) > 0.12 ? "kal" : (M.bas || 0) > 0.02 ? "bas" : (M.mav || 0) > 0.15 ? "mav" : "kad";
    for (let k = yan; k >= 1; k--) { const Yk = y - [0, 12, 15, 20][k] * (y - 87) / 44, q = (Yk - 87.3) / (y - 87.3); R.gemiCiz(c, (x + [0, 62, -56, 104][k] * S / 60) * 3, Yk * 3, S * 3 * q * 0.96, t + k * 1.7, "kad", -1, { sarili: true }); }
    R.gemiCiz(c, x * 3, y * 3, S * 3, t + i, bas, -1, bu ? {} : { sarili: true }); if (gv < 50) for (let k = 0; k < 3; k++) { const u = (t * 0.5 + k / 3) % 1; oval(c, `rgba(70,60,56,${0.35 * (1 - u)})`, x * 3 - 24 + k * 27, y * 3 - 30 - u * 78, 12 + u * 18, 12 + u * 18); } if (gec("kalafat") < 2.4) for (let k = 0; k < 6; k++) { const u = k01(gec("kalafat") / 1.8 - k * 0.08); if (u > 0 && u < 1) yildiz(c, x * 3 - 90 + k * 36, y * 3 - 12 - u * 66, 12 * (1 - u), t * 3 + k, "#ffe27a"); } });
  if (U.git) { const u = (now - U.git.t) / 2000; if (u > 1) U.git = null; else { c.globalAlpha = 1 - k01((u - 0.7) / 0.3); R.gemiCiz(c, (U.git.x + (8 - U.git.x) * u) * 3, (U.git.y + (100 - U.git.y) * u) * 3, 150 - 108 * u, t * 1.6, "kad", -1); c.globalAlpha = 1; } }
  for (const q of U.in) { const u = (now - q.t) / 3000, k = Math.pow(k01(u / 0.72), 1.9), X = R.kizakX(q.n, q.i), dz = 46 * k; c.globalAlpha = 1 - k01((u - 0.82) / 0.18); R.govde(c, X, 1, q.id, { k: R.dar(q.n), dz, dy: -1.7 * k01((dz - 14) / 12), payandasiz: true, su: dz > 20 ? -1 : undefined }); c.globalAlpha = 1; const [x, y] = R.B.P(X, 0, 79); R.sicrama(c, x, y, k01((u - 0.34) / 0.4)); R.sicrama(c, x + 26, y + 6, k01((u - 0.46) / 0.4)); }
  // kızaklar: ortadakiler geride kalmasın diye dıştan içe çizilir
  Y.map((_, i) => i).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2)).forEach(i => { const q = Q[i], [x, y] = R.kizakYer(n, i), X = R.B.P(R.kizakX(n, i), 0, 58)[0]; if (!q) { if (sm && i === Q.length) { isik(c, X, 590, 130, "255,232,140", hk ? 0.85 : 0.45 + 0.15 * Math.sin(t * 5)); if (hk) { c.globalAlpha = 0.6; R.kizakta(c, n, i, sm, 1); c.globalAlpha = 1; } } return; }
    if (q === yl) isik(c, X, 590, 130, "255,232,140", 0.4 + 0.2 * Math.sin(t * 5)); R.kizakta(c, n, i, q.id, 0.08 + (1 - q.left / q.tot) * 0.92); if (!bosta) R.marangoz(c, n, i, t, az); if (q === yl) { const z = Math.sin(t * 3) * 6; yildiz(c, x, y - 142 + z, 30, t * 0.8, "#8a4a10"); yildiz(c, x, y - 142 + z, 25, t * 0.8, "#ffdf5a"); } });
  { const a = gec("cekic"), q = U.cek; if (a < 1.2 && q) { const r = -0.9 + Math.abs(Math.sin(a * 8)) * 1.3, x = q[0] * 3, y = q[1] * 3; c.save(); c.translate(x + 46, y - 30); c.rotate(r); cizgi(c, "#8a5a30", 11, [0, 0], [0, -70]); kut(c, "#3f4248", -27, -97, 54, 28); kut(c, "#7d828c", -27, -97, 54, 10); c.restore(); for (let i = 0; i < 10; i++) { const b = i / 10 * Math.PI * 2, r = 18 + (a % 0.4) * 180, e = 5.4 * (1 - (a % 0.4) / 0.4); oval(c, "#ffdf7a", x + Math.cos(b) * r, y - 30 + Math.sin(b) * r * 0.7, e, e); } } }
  // kıyı: kereste istifi, zift ocağı, hızarcılar, taşıyanlar
  if (kO) isik(c, R.KERESTE[0], R.KERESTE[1] - 36, 130, "255,226,140", 0.35 + 0.2 * Math.sin(t * 3)); R.keresteCiz(c, kn, i => gec("kereste") < 0.9 ? (1 - k01(gec("kereste") / 0.6 - i * 0.05)) * 180 : 0); if (zO) isik(c, R.KAZAN[0], R.KAZAN[1] - 30, 150, "255,170,80", 0.45 + 0.15 * Math.sin(t * 4)); R.ocakCiz(c, t, gec("kalafat") < 2.4);
  if (n < 8 && !bosta) R.hizarci(c, t, az); if (!bosta && (Q.length || sm)) R.tasiyanlar(c, t, az);
  // kaptan paşanın köşkü: tezgâhın arkasında kendisi, önünde modeller
  const kap = PASHAS[g.court.kaptan] ? g.court.kaptan : "ktersane", K = R.KAPTAN; seyrek(c, "tnkaptan", K[0], K[1], [90, 250, 90, 4], kap, z => drawTalker(z, 0, 0, 236, kap, { t, look: PASHA_LOOK(kap), seed: 11, talk: U.soz && U.soz.k ? 1 : 0 })); R.masaDur(c);
  for (const S of SHIPS) { const x = TEZ[S.id][0] * 3, yok = shipLock(g, S.id) || altin < shipOrderCost(g, p, S.id) || Q.length >= n; c.globalAlpha = yok ? 0.5 : 1; R.model(c, S.id, x, sm === S.id); c.globalAlpha = 1; if (shipLock(g, S.id)) R.kilit(c, x, 786, 15); } c.restore();

  kur(c, 1);   // sayfa ölçüsünde: levhalar, sürüklenen model, ipucu, söz
  ad(c, acik ? _t("Akdeniz") : _t("Zincir kapalı"), 50, 74, { f: 10, on: hz }); if (P.cruise) ad(c, _t`${P.cruise.f.n} gemi · ${P.cruise.left} ay`, 50, 109, { f: 10 }); F.forEach(f => { const [x, y] = U.fil[f.id]; ad(c, _t`${sayi(f.n)} gemi`, x, y + 15, { f: 10.5, on: sf === f.id }); }); if (!F.length && !P.cruise) ad(c, _t("Limanda gemi yok"), 190, 124, { f: 11 });
  if (bosta && Q.length) ad(c, _t("Kereste yok"), 200, 234, { f: 12, bg: "rgba(150,30,30,.95)" }); else Q.forEach((q, i) => { if (i < n) ad(c, _t`${q.left} ay`, Y[i][0], Y[i][1] + (n > 4 ? 9 + i % 2 * 13 : 12), { f: n > 4 ? 8.5 : 10 }); }); if (!kn) ad(c, _t("Ambar boş"), KERESTE[0], KERESTE[1], { f: 10 });
  for (const S of SHIPS) { const lk = shipLock(g, S.id), cost = shipOrderCost(g, p, S.id); ad(c, lk ? S.n() : `${S.n()} · ${sayi(cost)}`, TEZ[S.id][0], 289.500, { f: 10, en: 77, r: lk ? "#b8a48c" : altin < cost ? "#ff9a8a" : "#ffe6a8" }); }
  if (!U.ogr && !E && Q.length < n) { const S = SHIPS.find(q => !shipLock(g, q.id) && altin >= shipOrderCost(g, p, q.id)); if (S) { const [ax, ay] = TEZ[S.id], [bx, by] = Y[Q.length], u = (t * 0.35) % 1, k = k01(u * 1.3), x = ax + (bx - ax) * k, y = ay - 6 + (by - 16 - ay) * k; c.globalAlpha = Math.sin(u * Math.PI); ipucuEl(c, x, y); oval(c, "rgba(255,230,150,.5)", x - 3, y - 7, 8, 8); c.globalAlpha = 1; } }
  if (sm) { oval(c, "rgba(40,18,8,.28)", E.x, E.y + 17, 24, 4); R.gemiCiz(c, E.x, E.y, 58, t, sm, 1, { kara: true, model: true }); }
  if (kis && !az) for (let i = 0; i < 36; i++) { const u = (t * (0.07 + has(i) * 0.05) + has(i * 3)) % 1, r = 1 + has(i + 2) * 1.4; oval(c, "rgba(255,255,255,.9)", (has(i * 5) * 430 + Math.sin(t + i) * 9 - u * 24 + 400) % 400, u * 300, r, r); }
  const Z = U.soz; if (Z) { const u = now - Z.t; if (u > Z.n) U.soz = null; else bubble(c, clamp(Z.x, U.m.sol + 16, U.m.sag - 16), Math.max(-oy / o + 40, Z.y), Z.s, Math.min(1, u / 160, (Z.n - u) / 300), 12.5); } c.restore();
  if (!cv.dataset.tn) { cv.dataset.tn = 1; const q = e => { const r = cv.getBoundingClientRect(), m = U.m; return [(e.clientX - r.left - m.ox) / m.s, (e.clientY - r.top - m.oy) / m.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = q(e), model = y > 250 ? Object.keys(TEZ).find(k => Math.abs(x - TEZ[k][0]) < 38) : null, fl = !model && Object.entries(U.fil).find(([, [X, Y, S]]) => Math.abs(x - X) < S * 0.7 && y > Y - S * 0.75 && y < Y + 24); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } U.el = { x, y, x0: x, y0: y, model, filo: fl ? +fl[0] : null }; });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = q(e); if ((E.model || E.filo != null) && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { if (E.model && shipLock(U.m.g, E.model)) { U.el = null; return dokun(E.x0, E.y0, E.model); } E.mov = 1; U.ogr = 1; sound(E.model ? "wood" : "pour"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; const [x, y] = q(e), { g: G, ac: B } = U.m; if (!E.mov) return dokun(x, y, E.model, E.filo); if (E.model) { const k = kizakAt(G, x, y); if (k) return B("tn-ver", "yap:" + E.model); return sound("wood"); } if (zincirde(x, y)) { if (!cruiseSeason(G)) { sound("clang"); return de(96, 92, _t("Zincir Nisan'da açılır, hünkârım.")); } return B("tn-ver", "sefer:" + E.filo); } sound("pour"); }); }
}
function dokun(x, y, model, filo) {
  const { g, ac } = U.m, p = liman(g), P = ensurePad(g), D = ensureDn(g), now = performance.now(); if (model) { const l = shipLock(g, model); sound(l ? "wood" : "tap"); return de(TEZ[model][0], 226, l ? _t("Bunu yapmayı henüz bilmiyoruz.") : _t`${SHIP[model].batch} gemi, ${shipMonths(g, model)} ay sürer`); }
  if (Math.abs(x - KERESTE[0]) < 32 && Math.abs(y - KERESTE[1]) < 20) return ac("tn-ver", "kereste"); if (Math.abs(x - KAZAN[0]) < 32 && Math.abs(y - KAZAN[1]) < 20) return ac("tn-ver", "kalafat");
  if (Math.abs(x - KAPTAN[0]) < 24 && y > 198 && y < 264) { de(KAPTAN[0] + 4, 194, avgGov(g) < 55 ? _t("Gemiler su alıyor, hünkârım. Kazana bir emir!") : D.ted < 25 ? _t("Kereste bitiyor. Yığına bir bakın.") : D.kur < 45 ? _t("Kürek sıraları boş, hünkârım.") : cruiseSeason(g) && !P.cruise && demirli(g, p).some(f => f.n >= 20) ? _t("Rüzgâr uygun! Donanmayı zincire doğru çekin.") : P.yard.filter(o => o.p === p).length < slipways(g, p) ? _t("Boş kızak yas tutar, hünkârım.") : _t("Tersane arı kovanı gibi, hünkârım!")); U.soz.k = 1; return; }
  const vur = () => { const n = slipways(g, p), i = kizakNo(n, x, y), q = P.yard.filter(o => o.p === p)[i]; if (!q) return false; U.cek = [eksen(yerler(n)[i], 200), 200]; U.at.cekic = now; sound("wood2"); titre(18); if (cekicVar(g) === q) ac("tn-ver", "cekic:" + P.yard.indexOf(q)); return true; }; if (y > 168 && y < 240 && vur()) return;
  if (filo != null) { const f = g.fleets.find(q => q.id === filo); if (f) { sound("pour"); const X = U.fil[filo]; return de(X[0], X[1] - 34, f.n < 20 ? _t("Sefere en az yirmi gemi ister.") : cruiseSeason(g) ? _t("Zinciri aç, denizi göreyim!") : _t("Kışı limanda geçiriyoruz.")); } } if (zincirde(x, y)) { sound("clang"); return de(96, 92, cruiseSeason(g) ? _t("Donanmayı buraya çek: Akdeniz seferi üç ay sürer.") : _t("Zincir Nisan'da açılır, hünkârım.")); } if (y > 146 && y <= 168 && vur()) return; if (y > 88 && y < 170) sound("pour");
}

// ============================================================ sağ taraf
export function tersaneSayfa(g) {
  const p = liman(g), P = ensurePad(g), D = ensureDn(g), L = tersaneler(g), gold = g.c[g.player].gold, ay = monthIdx(g), av = Math.round(avgGov(g)), k1 = 12 - (ay - (D.kalAt ?? -99)), k2 = 6 - (ay - (D.kerAt ?? -99)), F = g.fleets.filter(f => f.o === g.player), kap = g.court.kaptan, cs = P.cruise, son = P.lastCruise, cc = cruiseCost(g), hz = !cs && cruiseSeason(g) ? demirli(g, p).find(f => f.n >= 20 && !(f.carry && f.carry.length)) : null;
  const cub = (s, ad, v, dug) => `<div class="al-o${v < 35 ? " az" : ""}">${simgeSvg(s)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i>${dug || ""}</div>`, d = (arg, s, ad, u, kap, ana) => `<button type="button" class="al-d${ana ? " ana" : ""}" data-rw="tn-ver" data-arg="${arg}"${kap ? " disabled" : ""}>${simgeSvg(s)}<b>${esc(ad)}</b>${u != null ? `<u>${sayi(u)}</u>` : ""}</button>`;
  return `<div class="im al tn"><div class="im-l"><canvas id="ts-cv" aria-label="${esc(_t("Tersâne-i Amire"))}"></canvas></div><div class="im-r">
    ${L.length > 1 ? `<div class="tn-l" role="group" aria-label="${esc(_t("Tersaneler"))}">${L.map(q => `<button type="button" class="${q === p ? "on" : ""}" aria-pressed="${q === p}" data-rw="tn-ver" data-arg="git:${q}">${esc(PROV[q].name)}</button>`).join("")}</div>` : ""}
    <div class="al-k" data-bl="${esc(_t("Gemiler"))}" data-bi="gemi"><b class="al-b">${esc(_t`${sayi(fleetTotal(g, g.player) + (cs ? cs.f.n : 0))} gemi`)}${PASHAS[kap] ? ` <small>${esc(PASHAS[kap].short)}</small>` : ""}</b>
      ${cub("gemi", _t("Gövdeler"), av)}${cub("agac", _t("Kereste"), D.ted)}${cub("kos", _t("Kürekçi"), D.kur)}
      <div class="al-ds">${d("kalafat", "kazan", k1 > 0 ? _t`${k1} ay sonra` : _t("Kalafatla"), scaledCost(g, 6), k1 > 0 || av >= 85 || gold < scaledCost(g, 6), av < 55)}${d("kereste", "agac", k2 > 0 ? _t`${k2} ay sonra` : _t("Kereste al"), scaledCost(g, 7), k2 > 0 || D.ted >= 80 || gold < scaledCost(g, 7), D.ted < 25)}</div></div>
    <div class="al-k" data-bl="${esc(_t("Kürekçi"))}" data-bi="ayak"><b class="al-b">${esc(_t("Küreğe kim otursun?"))}</b><div class="nd-d" role="group" aria-label="${esc(_t("Kürekçi"))}">${[["esir", "kilit", _t("Esir")], ["mahkum", "terazi", _t("Suçlu")], ["ucretli", "kese", _t("Ücretli")]].map(([k, s, a]) => `<button type="button" class="${D.us === k ? "on" : ""}" aria-pressed="${D.us === k}" title="${esc(KUR[k].d())}" data-rw="tn-ver" data-arg="kur:${k}">${simgeSvg(s)}<b>${esc(a)}</b></button>`).join("")}</div></div>
    <div class="al-k" data-bl="${esc(_t("Sefer"))}" data-bi="harita"><b class="al-b">${esc(_t("Akdeniz seferi"))}</b>${cs ? `<p class="cz-r">${esc(_t`${cs.f.n} gemi denizde · ${cs.left} ay kaldı`)}</p>` : ""}${cs || son ? `<div class="ey-s">${simgeSvg("kese")}<span>${esc(_t("Ganimet"))}</span><u>${sayi((cs || son).loot)}</u></div><div class="ey-s">${simgeSvg("gemi")}<span>${esc(_t("Esir gemi"))}</span><u>${(cs || son).took}</u></div>` : ""}${cs ? "" : hz ? `<div class="al-ds">${d("sefer:" + hz.id, "gemi", _t("Denize aç"), cc, gold < cc, 1)}</div>` : `<p class="cz-r">${esc(cruiseSeason(g) ? _t("Limanda yirmi gemi gerek.") : _t("Zincir Nisan'da açılır."))}</p>`}</div>
    ${F.length ? `<div class="al-k" data-bl="${esc(_t("Sefer"))}" data-bi="gemi"><b class="al-b">${esc(_t("Donanmalar"))}</b>${F.map(f => `<div class="ey-s">${simgeSvg("gemi")}<span>${esc(PROV[f.p].name)}</span><u>${f.n}</u></div>`).join("")}</div>` : ""}
    <div class="al-k"><div class="al-ds"><button type="button" class="al-d ey-df" data-rw="fleet-tam">${simgeSvg("kitap")}<b>${esc(_t("Defter"))}</b></button></div></div>
  </div></div>`;
}
export const tersaneTut = () => !!(U.el && U.el.mov);
export const tersaneBirak = () => { U.el = null; U.soz = null; };
export const tersaneGit = p => { U.p = p; U.son = null; U.in = []; };
export const tersaneLiman = g => liman(g);
export function tersaneOldu(k, id) { U.at[k] = performance.now(); if (k === "sefer") { const X = U.fil[id] || [200, 140]; U.git = { t: performance.now(), x: U.el ? U.el.x : X[0], y: X[1] }; } }
window.__tn = { U, TEZ, KERESTE, KAZAN, KAPTAN, ZINCIR, yerler };
