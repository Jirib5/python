// Kışlanın anları (2.33, resimleri 2.71): Yeniçeri Ocağı sayfasında kendiliğinden olan sekiz küçük olay. kubbean.js ile aynı düzen: görürsen dokunursun, küçük bir şey olur.
//  Ölçü kislaart.js'in 400×300 sahnesidir (göz 1.65 m, ufuk 143). Adamların yeri kislanefer.js NEF'te; kazan (200, 208), davulun derisi (57, 191).
//  Görülenler g.court.kls'de birikir; sekizi bitince moral, şan ve altın gelir. Kartopu yalnız kışın olur. on: 1 kazanın ve öndeki adamların önünde çizilir.
import { _t } from "./i18n.js";
import { azHareket, k01, cik } from "./canli.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { ensureOcak } from "./ocak.js";
import { disari } from "./sahnehava.js";
import { sound } from "./audio.js";
import { clamp } from "./util.js";
import { drawBork } from "./basliklar.js";
import { NEF } from "./kislanefer.js";
import { kedi, kopek, tavuk } from "./hayvanart.js";
import { flatHorse } from "./flat.js";
import { siradan } from "./atcins.js";
import { seated } from "./oturan.js";
import { oval, cizgi, cokgen, kut, yatay } from "./mimari.js";

const TAU = Math.PI * 2, A = { g: null, M: null, son: 0, gor: -99, soz: null, id: "" };
const ciz = (c, r, w, Q) => { c.lineCap = c.lineJoin = "round"; cizgi(c, r, w, ...Q); };
const kutu = (c, r, x, y, w, h, q = 3) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const defter = g => g.court.kls || (g.court.kls = {});
const mor = (g, v) => { const O = ensureOcak(g); O.moral = clamp(O.moral + v, 0, 100); };
const dis = (g, v) => { if (g.court.disiplin != null) g.court.disiplin = clamp(g.court.disiplin + v, 0, 100); };
const bork = (c, x, y, s, q, d = 1) => { c.save(); c.translate(x, y); c.rotate(q); c.scale(d, 1); drawBork(c, 0, 0, 0.072 * s, {}); c.restore(); };   // adamın başındakiyle aynı börk; (x, y) baş ortası, s adamın boyu
const tuy = (c, x, y, u, n = 6) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.4; c.save(); c.translate(x + Math.cos(a) * u * 34, y + Math.sin(a) * u * 20 + u * u * 26); c.rotate(a + u * 5); oval(c, `rgba(250,245,232,${1 - u})`, 0, 0, 4.4, 1.5); c.restore(); } };
const kemik = c => { kut(c, "#efe4c8", -9, -1.6, 18, 3.2); for (const [a, b] of [[-9, -1.8], [-9, 1.8], [9, -1.8], [9, 1.8]]) oval(c, "#efe4c8", a, b, 2.4); kut(c, "rgba(120,90,50,.25)", -9, 0.7, 18, 0.9); };
const zz = (c, t, a, x, y) => { c.fillStyle = "#fff6dc"; c.strokeStyle = "rgba(40,8,12,.8)"; c.lineWidth = 2.4; for (let i = 0; i < 2; i++) { const u = (t * 0.32 + i / 2) % 1; c.globalAlpha = Math.sin(u * Math.PI) * a; c.font = `700 ${8 + u * 7}px Spectral, Georgia, serif`; c.strokeText("z", x + u * 8, y - u * 22); c.fillText("z", x + u * 8, y - u * 22); } c.globalAlpha = a; };

// her biri: n ad, sn süre, ok koşul, kur, yer → [x, y, yarıçap], ciz, dok → söz
const L = {
  kartopu: { n: () => _t("Kartopu"), sn: 12, ok: g => disari(g) === "kis", kur: M => { M.d = Math.random() < 0.5 ? 1 : -1; }, p: (M, u) => { const x = 104 + 226 * u; return [M.d > 0 ? x : 434 - x, 152 - Math.sin(u * Math.PI) * 60]; }, yer(M) { return [...this.p(M, (M.u * 0.42) % 1), 27]; },
    ciz(c, t, M) { const [x, y] = this.yer(M); if (M.b != null) { const v = k01((t - M.b) / 0.8); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; oval(c, `rgba(250,253,255,${1 - v})`, x + Math.cos(a) * v * 34, y + Math.sin(a) * v * 26 + v * v * 34, 2.6 * (1 - v) + 0.8); } return; } const u = (M.u * 0.42) % 1, e = u > 0.92 ? (u - 0.92) / 0.08 : 0; if (!e) { for (let i = 1; i < 5; i++) { const w = u - i * 0.018; if (w > 0) oval(c, `rgba(255,255,255,${0.4 - i * 0.08})`, ...this.p(M, w), 4.4 - i * 0.7); } oval(c, "#a9bdd0", x + 0.6, y + 0.9, 4.8); oval(c, "#fbfdff", x, y, 4.5); oval(c, "#fff", x - 1.5, y - 1.5, 1.5); } else for (let i = 0; i < 8; i++) oval(c, `rgba(250,253,255,${1 - e})`, x + Math.cos(i * 0.8) * e * 13, y + Math.sin(i * 0.8) * e * 10, 2.4 * (1 - e) + 0.6); },
    dok: g => { mor(g, 1.5); return _t("Kartopunu havada yakaladın. Avlu sustu; sonra herkes sana baktı: \"Atsın mı?\""); } },
  bork: { n: () => _t("Hapşıran nefer"), sn: 11, ok: () => true, kur: M => { M.i = [1, 2, 5, 6][Math.floor(Math.random() * 4)]; }, yer: M => { const N = NEF[M.i], u = (M.u % 3.6) / 3.6, z = u > 0.35 && u < 0.85 ? Math.sin((u - 0.35) / 0.5 * Math.PI) : 0; return [N.x + N.dir * (N.s * 0.01 + z * 5), N.y - N.s * 0.905 - z * 42, 28]; },
    ciz(c, t, M) { const [x, y] = this.yer(M), N = NEF[M.i], u = (M.u % 3.6) / 3.6, d = N.dir; if (M.b != null) { const v = k01((t - M.b) / 0.5); bork(c, x, y - Math.sin(v * Math.PI) * 8, N.s * (1 + 0.2 * Math.sin(v * Math.PI)), v * TAU, d); for (let i = 0; i < 6; i++) { const a = -Math.PI * (i + 0.5) / 6; ciz(c, "#ffe48a", 1.8, [[x + Math.cos(a) * 18, y - 8 + Math.sin(a) * 16], [x + Math.cos(a) * 25, y - 8 + Math.sin(a) * 23]]); } return; }
      if (u > 0.3 && u < 0.6) { const v = (u - 0.3) / 0.3; for (let i = 0; i < 9; i++) oval(c, `rgba(255,255,255,${0.6 * (1 - v)})`, N.x + d * (N.s * 0.09 + v * (16 + i * 3)), N.y - N.s * 0.865 + (i - 4) * v * 4, 0.9 + v * 1.8); } bork(c, x, y, N.s, u > 0.35 && u < 0.85 ? (u - 0.35) * d * 5 : u < 0.35 ? Math.sin(t * 26) * 0.09 * k01(u * 5) : 0, d); },
    dok: g => { dis(g, 1); return _t("Börkü havada kaptın, başına geri koydun. \"Çok yaşa!\" dedin; bütün ocak \"Sen de gör!\" diye bağırdı."); } },
  tavuk: { on: 1, n: () => _t("Kazandan kaçan tavuk"), sn: 10, ok: () => true, kur: M => { M.d = Math.random() < 0.5 ? 1 : -1; }, p: M => { const u = M.u; if (u < 0.9) { const k = u / 0.9; return [200 + M.d * k * 72, 208 - Math.sin(k * Math.PI) * 40 + k * k * 85]; } const k = (u - 0.9) / 9.1; return [200 + M.d * (72 + 92 * Math.sin(k * Math.PI * 2.5)), 293 + 3 * Math.sin(k * 14)]; }, yer(M) { const [x, y] = this.p(M); return [x, y - 18, 28]; },
    ciz(c, t, M) { const [x, y] = this.p(M); if (M.b != null) { const v = k01((t - M.b) / 1.4); tuy(c, x, y - 18, v, 9); tavuk(c, x, y - Math.sin(v * Math.PI) * 50 - v * 26, 0.9, t, { uc: 1, dir: M.d, renk: "ak" }); return; } const k = (M.u - 0.9) / 9.1, y2 = M.u > 0.9 ? Math.cos(k * Math.PI * 2.5) * M.d : M.d; tavuk(c, x, y, 0.9, t, { uc: M.u < 0.9, kos: M.u >= 0.9, dir: y2 >= 0 ? 1 : -1, renk: "ak" }); if (M.u < 1.5) tuy(c, 200 + M.d * 24, 178, k01(M.u / 1.5), 6); },
    dok: g => { mor(g, 1); return _t("Tavuğu yakaladın. Aşçı kepçesini kaldırdı, sen başını salladın: bu tavuk bundan sonra ocağın neferi."); } },
  kopek: { on: 1, n: () => _t("Kemiği kapan köpek"), sn: 9, ok: () => true, kur: M => { M.d = Math.random() < 0.5 ? 1 : -1; }, yer: M => [200 + M.d * (-230 + 460 * k01(M.u / 9)), 258, 36],
    ciz(c, t, M) { let [x] = this.yer(M); const v = M.b != null ? k01((t - M.b) / 1.2) : 0; if (v) x += M.d * v * v * 220; kopek(c, x, 295, 0.84, t, { poz: v ? "kos" : "yur", dir: M.d, renk: "karakulak", agizda: kemik }); if (v) ciz(c, `rgba(214,60,60,${1 - v})`, 2, [[x + M.d * 30, 218], [x + M.d * 34, 208]]); },
    dok: g => { mor(g, 1); return _t("Köpek kemiği ayağının dibine bıraktı, sonra vazgeçip geri aldı. Adı Karakulak'mış; on iki yıllık yeniçeri."); } },
  cocuk: { n: () => _t("Damdaki çocuk"), sn: 12, ok: () => true, kur: M => { M.d = Math.random() < 0.5 ? 1 : -1; }, yer: M => [M.d > 0 ? 30 : 370, 40, 28],
    ciz(c, t, M) { const v = M.b != null ? k01((t - M.b - 0.9) / 0.7) : 0, k = cik(k01(M.u / 0.7)) * (1 - v), x = this.yer(M)[0], y = 54 + (1 - k) * 14, s = 34, sal = Math.sin(t * 3); c.globalAlpha *= k; for (const q of [-1, 1]) { const X = x + q * 3.4 + M.d * 2, a = q * sal * 0.22; ciz(c, "#4a3a5a", 4, [[X, y - 1], [X + Math.sin(a) * 4, y + 9]]); ciz(c, "#7a2a1e", 3.6, [[X + Math.sin(a) * 4, y + 10], [X + Math.sin(a) * 4 + M.d * 2.6, y + 11]]); }
      seated(c, x, y, s, { robe: "#2f6a4a", sash: "#e8c050", skin: "#e6b48c", oturus: "diz", genc: true, hat: "takke", beard: null, dir: M.d, cushion: false, t: M.u, seed: 5, kal: 1, talk: M.b != null, el: "diz" }); bork(c, x + M.d * 1.2, y - 0.7 * s, 54, 0.1 * M.d + Math.sin(M.u * 2.4) * 0.05, M.d); },
    dok: g => { fx.pres(g, 0.5); return _t("Börkü başından büyüktü, yine de selam durdu. \"Yedi yıl sonra kapındayım, hünkârım!\""); } },
  kedi: { on: 1, n: () => _t("Davulun üstündeki kedi"), sn: 13, ok: () => true, kur: () => {}, yer: () => [57, 182, 30],
    ciz(c, t, M) { const v = M.b != null ? k01((t - M.b) / 1) : 0, k = k01(M.u / 0.5); if (!v) { kedi(c, 57, 192 - (1 - k) * (1 - k) * 40, 0.72, t, { poz: k < 1 ? "yur" : "yat", renk: "tekir", dir: 1 }); if (k >= 1) zz(c, t, M.a, 74, 178); } else kedi(c, 57 + v * 74, 192 - Math.sin(Math.min(1, v * 1.3) * Math.PI) * 34 + v * v * 66, 0.76, t, { poz: "yur", kos: 1, renk: "tekir", dir: 1 }); },
    dok: g => { mor(g, 1); sound("davul"); return _t("Kedi fırladı, davul kendi kendine gümledi. Bütün ocak sefere gidiyoruz sandı."); } },
  ok: { on: 1, n: () => _t("Oka bağlı kâğıt"), sn: 12, ok: () => true, kur: () => {}, yer: () => [128, 228, 30],
    ciz(c, t, M) { const u = k01(M.u / 0.3), x = -24 + 168 * u, y = 58 + 188 * u, tit = M.u > 0.3 && M.u < 1.5 ? Math.sin(M.u * 60) * (1.5 - M.u) * 0.06 : 0, v = M.b != null ? cik(k01((t - M.b) / 0.6)) : 0; if (u >= 1) oval(c, "rgba(30,14,8,.3)", 142, 247, 9, 2); c.save(); c.translate(x, y); c.rotate(-Math.PI + 0.84 + tit); ciz(c, "#8a5a2c", 1.8, [[-3, 0], [43, 0]]); ciz(c, "rgba(255,226,170,.5)", 0.5, [[0, -0.5], [42, -0.5]]); for (const q of [-1, 1]) cokgen(c, q > 0 ? "#c8303a" : "#e8dcc0", [[32, 0], [35, q * 3.6], [43, q * 3.6], [41, 0]]); if (!v) { kutu(c, "#efe0b8", 12, -4, 13, 8, 3.4); kutu(c, "#fbf2d4", 12, -4, 13, 4, 3); ciz(c, "#b8202c", 1.3, [[18.4, -4.2], [18.4, 4.2]]); } c.restore();
      if (v) { c.save(); c.translate(128, 224 - v * 26); c.scale(0.4 + v * 0.8, 0.4 + v * 0.8); kutu(c, "rgba(20,6,8,.5)", -14, -17, 31, 38, 2); kutu(c, "#fbf0d0", -16, -19, 31, 38, 2); for (let i = 0; i < 4; i++) ciz(c, "#5a3a20", 1.2, [[10, -11 + i * 7], [-11 + (i % 2) * 6, -11 + i * 7]]); oval(c, "#b8202c", -6, 14, 3.4); c.restore(); } },
    dok: g => { if (g.court.plot != null) g.court.plot = clamp(g.court.plot - 4, 0, 100); return _t("Kâğıtta bir ad vardı, bir de saat. O saatte kapıya iki kat nöbetçi kondu; gelen olmadı."); } },
  at: { n: () => _t("Börk yiyen at"), sn: 11, ok: () => true, kur: () => {}, x: M => 540 - 104 * cik(k01(M.u / 1.6)), yer(M) { return [this.x(M) - 78, 154, 34]; },
    ciz(c, t, M) { const v = M.b != null ? k01((t - M.b) / 1.2) : 0, x = this.x(M) + v * v * 120, y = 240, s = 112, D = siradan(4), cig = Math.sin(t * 8) * 1.6 * (1 - v); flatHorse(c, x, y, s, 2, { ...D, dir: -1, tack: { yular: { col: "#6a3a22", metal: "#c9a24a" } } }); const X = x - s * 0.775, Y = y - s * 0.79; if (!v) bork(c, X - 3, Y + 10 + cig, 92, -1.35 + Math.sin(t * 8) * 0.07, -1); else bork(c, X - 3 - v * 16, Y + 10 - Math.sin(v * Math.PI) * 16 + v * v * 78, 92, -1.35 - v * 3, -1); },
    dok: g => { dis(g, 1); return _t("At börkü bıraktı, kişnedi ve çekildi. Neferin maaşından bir börk parası kesilecekti; sen ödedin."); } },
};
export const KLA = L, KLA_SAY = Object.keys(L).length;
export const klaBassiz = i => !!(A.M && (A.M.id === "bork" && A.M.i === i || A.M.id === "at" && i === 6));   // börkü uçan ya da ata kaptıran neferin başı takkeli kalır
export const klaVar = id => !!(A.M && A.M.id === id && A.M.b == null);
const say = g => Object.keys(defter(g)).filter(k => L[k]).length;
export function klaBasla(id, t, g) { A.id = id; A.M = { id, t0: t, u: 0, a: 0, b: null }; L[id].kur(A.M, g); }
// kisla.js her karede iki kez çağırır (kat 0: arkada olanlar, kat 1: kazanın önünde olanlar); bos: çorba karıştırılmıyor, "çok yaşa" sahnesi yok
export function klaCiz(c, t, g, bos, kat = 0) {
  if (kat) return klaResim(c, t, 1);
  if (A.g !== g) { A.g = g; A.M = null; A.soz = null; A.son = t - 9; } if (t - A.gor > 3 || t < A.gor) { A.M = null; A.soz = null; A.son = t - 10; } A.gor = t;
  if (!A.M && bos && !azHareket() && t - A.son > (say(g) < KLA_SAY ? 13 : 32)) { const D = defter(g), y = Object.keys(L).filter(k => !D[k] && L[k].ok(g)), H = y.length > 1 ? y.filter(k => k !== A.id) : y; A.son = t; if (H.length) klaBasla(H[Math.floor(Math.random() * H.length)], t, g); }
  const M = A.M; if (!M) return; const N = L[M.id]; M.u = M.b != null ? M.bu : t - M.t0; if (M.b != null ? t - M.b > 1.8 : M.u > N.sn) { A.M = null; A.son = t; return; }
  klaResim(c, t, 0);
}
function klaResim(c, t, kat) {
  const M = A.M; if (!M) return; const N = L[M.id]; if ((N.on || 0) !== kat) return; const Y = N.yer(M); M.a = M.b != null ? k01((1.8 - (t - M.b)) * 3) : k01(M.u * 4) * k01((N.sn - M.u) * 1.6);
  if (M.b == null) { const r = Y[2] * (1.35 + 0.1 * Math.sin(t * 4)), q = c.createRadialGradient(Y[0], Y[1], 2, Y[0], Y[1], r); q.addColorStop(0, `rgba(255,236,150,${0.55 * M.a})`); q.addColorStop(1, "rgba(255,236,150,0)"); c.fillStyle = q; c.fillRect(Y[0] - r, Y[1] - r, r * 2, r * 2); }
  c.save(); c.globalAlpha = M.a; N.ciz(c, t, M); c.restore();
}
export function klaSoz(c, t, s) {
  const S = A.soz; if (!S) return; const v = t - S.t; if (v > 4.8 || v < 0) { A.soz = null; return; }
  const f = Math.max(12, 13 / s); c.save(); c.globalAlpha = Math.min(1, v * 6, (4.8 - v) * 3); c.font = `600 ${f}px "Cormorant Garamond", Georgia, serif`; const R = [""]; for (const k of S.m.split(" ")) { const y = (R[R.length - 1] + " " + k).trim(); if (c.measureText(y).width > 340 && R[R.length - 1]) R.push(k); else R[R.length - 1] = y; }
  const w = Math.max(...R.map(r => c.measureText(r).width)) + f * 1.8, h = R.length * f * 1.2 + f * 0.8, y0 = S.ust ? 88 : 294 - h; c.fillStyle = "rgba(40,8,16,.95)"; c.strokeStyle = "#e8c06a"; c.lineWidth = 1.4; c.beginPath(); c.roundRect(200 - w / 2, y0, w, h, f * 0.8); c.fill(); c.stroke(); c.fillStyle = "#ffe9b0"; c.textAlign = "center"; c.textBaseline = "middle"; R.forEach((r, i) => c.fillText(r, 200, y0 + f * 0.4 + f * 1.2 * (i + 0.5))); c.restore();
}
// yakaladıysa { ilk, hep, n, altin }
export function klaTut(g, x, y) {
  const M = A.M; if (!M || M.b != null) return null; const Y = L[M.id].yer(M); if (Math.hypot(Y[0] - x, Y[1] - y) > Y[2]) return null;
  M.bu = M.u; M.b = A.gor; const D = defter(g), ilk = !D[M.id]; D[M.id] = (D[M.id] || 0) + 1; A.soz = { m: L[M.id].dok(g), t: A.gor, ust: Y[1] > 225 }; sound(M.id === "ok" ? "page" : "chime");
  const hep = ilk && say(g) === KLA_SAY; if (hep) { fx.pres(g, 4); mor(g, 6); g.c.osm.gold += scaledCost(g, 25); } return { ilk, hep, n: say(g), altin: scaledCost(g, 25) };
}
if (typeof window !== "undefined") window.__kla = { A, L, klaBasla };
