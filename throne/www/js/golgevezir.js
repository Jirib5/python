// Gölge (2.62): altın düğme çoğu zaman sadrazamın öğüdüdür. Hep ona uyarsan devleti o yönetmeye başlar.
//  G.court.gv = { s: gölge 0–100, e: evre 0 sakin · 1 gölge görüldü · 2 ikinci mühür bulundu, son: son sahnenin ayı, kim: sadrazam, dur: bu aya kadar gölge uzamaz (oyundan sonra) }.
//  Öğüde uyan her karar gölgeyi uzatır, kendi yolun kısaltır. 45: kapıda uzayan gölge · 70: iki mühür · 95: tahtta biri oturuyor (oyun: karanlık taht odasında fenerle gölge avı).
//  50'nin üstünde nizam her ay biraz erir. Sadrazam değişince gölge kısalır.
import { _t } from "./i18n.js";
import { donusKapi, courtFx as fx } from "./court.js";
import { monthIdx, logEv } from "./realm.js";
import { kis } from "./meclikis.js";
import { clamp } from "./util.js";
import { masaOyunu, oval, ciz, cokgen, kutu, dusey, isik } from "./elmasa.js";
import { person } from "./life.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import { k01, has } from "./canli.js";

export const golgeV = g => g.court.gv || (g.court.gv = { s: 0, e: 0, son: -99, kim: g.court.sadr || "" });
const ekle = (g, n) => { const v = golgeV(g); v.s = clamp(v.s + n, 0, 100); };
const kus = (g, n) => { const id = g.court.sadr; if (id && g.court.p[id]) fx.sad(g, id, n); };
donusKapi.golge = (g, s, c) => { if (!g || !g.court || !s || s.golge || (s.ch || []).length < 2 || !g.court.sadr) return; if (golgeV(g).dur > monthIdx(g)) return; if (c.vezir) return ekle(g, 0.06); if (s.ogut === null) return; ekle(g, (s.ogut ? s.ogut === c : c.main) ? 0.22 : -0.6); };

const uzar = g0 => ({ golge: 1, bg: "divan", sor: 1, tam: 1, t: _t("Uzayan gölge"), ...kis(g0, "golge1"), nes: "mum", x: _t("Arzlar artık önce sadrazamın konağına gidiyor. Çarşıda ona “küçük sultan” diyorlar."),
  ch: [{ t: _t("O baksın, ben dinleneyim"), main: true, fx: g => { ekle(g, 8); fx.gold(g, 6); return _t("Sadrazam yerlere kadar eğildi. Kalkarken gözü tahttaydı."); } },
    { t: _t("Bu ay her arzı kendim okurum"), fx: g => { ekle(g, -32); kus(g, -6); g.court.nizam = clamp(g.court.nizam + 2, 0, 100); return _t("Kandilin sabaha kadar yandı. Ertesi gün divanda herkes önce sana baktı."); } },
    { t: _t("Konağını gizlice gözet"), chance: 0.6, fx: (g, ok) => { ekle(g, ok ? -20 : 6); if (!ok) kus(g, -8); return ok ? _t("Gece yarısı konaktan çıkan üç zarf ele geçti. Hepsinde “bizim” yazıyor, “padişahın” değil.") : _t("Gözcün sabah kapına bırakıldı. Cebinde bir not: “Merak ettiyseniz sorsaydınız.”"); } }] });
const ikiMuhur = g0 => ({ golge: 1, bg: "gece", sor: 1, tam: 1, t: _t("İki mühür"), ...kis(g0, "golge2"), nes: "muhur", x: _t("Mührün kemerinde duruyor. Ama bu sabah, senin basmadığın bir fermanda aynı mühür vardı."),
  ch: [{ t: _t("Bir yanlışlık olmuştur"), main: true, fx: g => { ekle(g, 14); fx.pres(g, -4); return _t("Ferman yürürlüğe girdi. İçinde ne yazdığını kimse sana söylemedi."); } },
    { t: _t("Eskisini kır, yenisini kazdır"), cost: 20, fx: g => { ekle(g, -45); return _t("Eski mühür örste üç parçaya ayrıldı. O gece bir konakta bir kasa boşuna açıldı."); } },
    { t: _t("Sadrazamı gece huzura çağır"), chance: clamp(0.35 + g0.court.disiplin / 200, 0.35, 0.8), fx: (g, ok) => { if (ok) { ekle(g, -60); kus(g, -12); g.court.nizam = clamp(g.court.nizam + 3, 0, 100); return _t("Avucunu açtırdın. İkinci mühür oradaydı, hâlâ sıcaktı."); } ekle(g, 6); g.court.plot = clamp(g.court.plot + 15, 0, 100); return _t("Ellerini açtı, bomboştu. Gülümsedi. Kapıdaki muhafız sana değil, ona baktı."); } }] });
const tahtta = g0 => ({ golge: 2, bg: "gece", sor: 1, tam: 1, t: _t("Tahtta biri oturuyor"), ...kis(g0, "golge3"), nes: "fener", x: _t("Gece yarısı taht odasından ışık sızıyordu. Kapıyı araladın. Tahtta biri oturuyor ve senin sesinle konuşuyor."),
  ch: [{ t: _t("Feneri al, içeri gir"), oyun: "golgev", fx: () => _t("Mumlar bir nefeste söndü. Karanlıkta bir kaftan hışırdadı.") },
    { t: _t("Kapıyı sessizce kapat"), fx: g => { golgeYenik(g); return _t("Geri döndün. Sabah divanda iki kişi aynı anda “ben” dedi."); } }] });
function golgeYenik(g) { const v = golgeV(g), k = g.c.osm; v.s = 30; v.e = 0; v.dur = monthIdx(g) + 48; g.court.nizam = clamp(g.court.nizam - 12, 0, 100); g.court.plot = clamp(g.court.plot + 28, 0, 100); if (k.gold > 0) k.gold = Math.round(k.gold * 0.85); fx.pres(g, -8); }

export function golgeMonth(g, R) {
  const C = g.court; if (!C || !R || !R.events || C.dead || g.player !== "osm") return; const v = golgeV(g), now = monthIdx(g);
  if (v.kim !== (C.sadr || "")) { v.kim = C.sadr || ""; v.s *= 0.35; v.e = 0; }
  if (v.s > 50) C.nizam = clamp(C.nizam - (v.s - 50) * 0.014, 0, 100);
  if (v.s < 25) v.e = 0;
  if (!C.sadr || now - v.son < 8 || R.events.some(e => e.court && e.court.sor)) return;
  const s = v.e === 0 && v.s >= 45 ? uzar : v.e === 1 && v.s >= 70 ? ikiMuhur : v.e === 2 && v.s >= 95 ? tahtta : null; if (!s) return;
  v.son = now; v.e = Math.min(2, v.e + 1); R.events.push({ court: s(g) });
}
export const golgeAcil = g => { const v = g.court && g.court.gv; return v && v.s >= 60 && g.court.sadr ? _t("Sadrazamın gölgesi uzuyor: kararları kendin ver") : ""; };

// ---------- oyun: karanlık taht odası. Feneri sürükle; gölge karanlıkta bir an gözünü açar. Işıkta bir nefes tut: yakalandı. Üç kez.
export const HEDEF = 3, TUT = 0.75;
const YAT = { p: [[74, 262], [176, 226], [262, 286], [378, 286], [464, 226], [566, 262], [320, 176]], b: 118, taht: [320, 190, 1], r: 66 };
const DIK = { p: [[62, 300], [180, 250], [298, 300], [76, 420], [284, 420], [120, 530], [246, 530]], b: 112, taht: [180, 262, 1.05], r: 60 };
const Y = {
  kur(O) { const M = O.b[1] > O.b[0] ? DIK : YAT; O.M = M; O.n = O.n || 0; O.i = O.i ?? 6; O.a = M.p[O.i].slice(); O.f = M === DIK ? [180, 470] : [320, 282]; O.git = null; O.tut = O.tut || 0; O.bek = O.bek ?? 3.4; O.kedi = O.kedi ?? 2; O.sn = O.sn || 0; O.goz = O.goz ?? 0.4; },
  bas(O, x, y) { O.git = [x, y]; }, oyna(O, x, y) { O.git = [x, y]; }, birak() { /* fener olduğu yerde kalır */ },
  ipucu: O => [O.f, [O.a[0], O.a[1] - 60]],
  kac(O) { const P = O.M.p, [x, y] = O.a; let L = P.map((p, i) => [i, Math.hypot(p[0] - x, p[1] - y)]).filter(q => q[0] !== O.i && q[1] > 90); if (!L.length) L = [[(O.i + 1) % P.length, 0]]; O.i = L[Math.floor(Math.random() * L.length)][0]; O.kos = O.sn; O.tut = 0; O.bek = 3.3 - O.n * 0.45 + Math.random() * 0.8; O.goz = 0.55; sound("step"); if (O.n) O.kedi = P.map((p, i) => i).filter(i => i !== O.i)[Math.floor(Math.random() * (P.length - 1))]; },
  adim(O, dt) {
    O.sn += dt; const h = O.M.b, r = O.M.r; if (O.git) { const dx = O.git[0] - O.f[0], dy = O.git[1] - O.f[1], d = Math.hypot(dx, dy), s = Math.min(d, 430 * dt); if (d > 1) { O.f[0] += dx / d * s; O.f[1] += dy / d * s; } }
    const [hx, hy] = O.M.p[O.i], dx = hx - O.a[0], dy = hy - O.a[1], d = Math.hypot(dx, dy), s = Math.min(d, (260 + O.n * 50) * dt); if (d > 1) { O.a[0] += dx / d * s; O.a[1] += dy / d * s; O.yon = dx > 0 ? 1 : -1; } O.yur = d > 2;
    O.goz -= dt; if (O.goz < -0.42) O.goz = 1.05 + O.n * 0.2;
    O.isikta = !O.yur && Math.hypot(O.f[0] - O.a[0], O.f[1] - (O.a[1] - h * 0.55)) < r;
    if (O.isikta) { O.tut += dt; if (!O.ses) { O.ses = 1; sound("nefes"); } if (O.tut >= TUT) { O.n++; O.yak = O.t; sound("clang"); titre([40, 30, 80]); if (O.n >= HEDEF) { O.isikta = 0; O.bit(true); return; } O.mesaj = [O.n === 1 ? _t("Kaftanı elinde kaldı!") : _t("Kavuğu düştü!"), O.t]; Y.kac(O); } } else { O.ses = 0; O.tut = Math.max(0, O.tut - dt * 0.6); }
    O.bek -= dt; if (O.bek <= 0 && !O.yur) Y.kac(O);
  },
  ciz(c, O, t) {
    t = Math.max(0, t); const dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; if (O.dok && !O.son) Y.adim(O, dt); const [W, H] = O.b, M = O.M, [fx0, fy0] = O.f, h = M.b, acik = O.son ? (O.ok ? k01((O.t - O.son) * 1.5) : 0) : 0;
    salon(c, W, H, M, t); taht(c, ...M.taht);
    const K = M.p[O.kedi], L = [[O.a[1], () => vezir(c, O, t, h)]]; if (O.n) L.push([K[1] - 1, () => kedi(c, K[0] + 26, K[1], t)]); L.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
    // karanlık: yalnız fenerin çevresi görünür
    const q = Math.max(0, 1 - acik), R = M.r * 1.45 * (1 + 0.02 * Math.sin(t * 9)), g = c.createRadialGradient(fx0, fy0, M.r * 0.35, fx0, fy0, R); g.addColorStop(0, "rgba(20,8,20,0)"); g.addColorStop(0.62, `rgba(8,5,18,${0.5 * q})`); g.addColorStop(1, `rgba(4,3,12,${0.955 * q})`); c.fillStyle = g; c.fillRect(-900, -900, W + 1800, H + 1800);
    isik(c, fx0, fy0, M.r * 1.2, "255,190,100", 0.3); gozler(c, O, t, h, K); fener(c, fx0, fy0, t);
    if (O.isikta) { c.strokeStyle = "#ffe2a0"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.arc(fx0, fy0, M.r + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k01(O.tut / TUT)); c.stroke(); }
    if (O.yak && O.t - O.yak < 0.35) { c.fillStyle = `rgba(255,236,190,${0.5 * (1 - Math.max(0, O.t - O.yak) / 0.35)})`; c.fillRect(-900, -900, W + 1800, H + 1800); }
    for (let i = 0; i < HEDEF; i++) { const x = W / 2 + (i - 1) * 30, y = 74, v = i < O.n; oval(c, v ? "#e8c27a" : "rgba(255,240,210,.16)", x, y, 10); if (v) { oval(c, "#7a1f2a", x, y, 6.5); ciz(c, "#ffe6b0", 1.8, [[x - 3, y], [x - 0.5, y + 3], [x + 4, y - 3]]); } }
  },
};
function salon(c, W, H, M, t) {
  const y = M === DIK ? 232 : 168; c.fillStyle = dusey(c, ["#4a2434", "#6a3440", "#8a4a48"], 0, y); c.fillRect(-900, -900, W + 1800, y + 900); for (let x = -300; x < W + 300; x += 44) for (let j = 0; j < 6; j++) { const yy = 20 + j * 40; if (yy < y - 14) { cokgen(c, "rgba(240,200,120,.13)", [[x + (j % 2) * 22, yy - 12], [x + (j % 2) * 22 + 9, yy], [x + (j % 2) * 22, yy + 12], [x + (j % 2) * 22 - 9, yy]]); } }
  c.fillStyle = dusey(c, ["#7a2430", "#4a1420"], y, H); c.fillRect(-900, y, W + 1800, H - y + 900); for (let i = 0; i < 9; i++) { const u = i / 9; c.strokeStyle = `rgba(240,200,120,${0.12 + u * 0.12})`; c.lineWidth = 2; c.beginPath(); c.moveTo(-900, y + u * u * (H - y)); c.lineTo(W + 900, y + u * u * (H - y)); c.stroke(); } kutu(c, "#c9a24a", -900, y - 4, W + 1800, 5, 0);
  for (const x of M === DIK ? [-6, 366] : [122, 518, -40, 680]) { kutu(c, dusey(c, ["#d8ccb8", "#a8987e"], 0, y + 40), x - 15, -60, 30, y + 104, 4); kutu(c, "#c9a24a", x - 20, y + 30, 40, 12, 3); kutu(c, "#c9a24a", x - 19, 26, 38, 9, 3); }
  for (const x of M === DIK ? [70, 290] : [220, 420]) { c.fillStyle = "#16204a"; c.beginPath(); c.moveTo(x - 22, y - 34); c.lineTo(x - 22, y - 96); c.quadraticCurveTo(x, y - 134, x + 22, y - 96); c.lineTo(x + 22, y - 34); c.fill(); for (let i = 0; i < 5; i++) oval(c, "#dfe8ff", x - 14 + has(i + x) * 28, y - 100 + has(i * 3 + x) * 56, 1.1 + 0.4 * Math.sin(t * 2 + i)); c.strokeStyle = "#c9a24a"; c.lineWidth = 3; c.stroke(); }
}
function taht(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); cokgen(c, "#c9a24a", [[-62, -30], [-48, -112], [0, -142], [48, -112], [62, -30]]); cokgen(c, "#7a1f2a", [[-50, -30], [-39, -104], [0, -128], [39, -104], [50, -30]]); for (const [a, b] of [[-24, -76], [0, -98], [24, -76], [0, -58]]) { oval(c, "#e8c27a", a, b, 6); oval(c, "#2f7a5a", a, b, 3.4); } kutu(c, "#a87a2e", -72, -34, 144, 22, 5); kutu(c, "#9a2a38", -62, -44, 124, 16, 7); for (const q of [-66, 54]) kutu(c, "#8a6222", q, -14, 12, 22, 2); oval(c, "#ffe6a8", 0, -146, 7); c.restore(); }
function vezir(c, O, t, h) { const n = O.n, [x, y] = O.a; oval(c, "rgba(0,0,0,.4)", x, y, h * 0.22, h * 0.05); person(c, x, y, h, { t: t * (O.yur ? 2.6 : 1), act: O.yur ? "walk" : "stand", dir: O.yon || 1, robe: n ? "#d8ccb4" : "#241c30", sash: n ? "#7a5a3a" : "#c9a24a", hat: n > 1 ? "takke" : "kavuk", hatColor: "#efe6d2", beard: "#4a3a30", beardLen: 0.8, seed: 7 }); }
function kedi(c, x, y, t) { oval(c, "#191420", x, y - 11, 13, 10); oval(c, "#191420", x + 11, y - 23, 7.5); cokgen(c, "#191420", [[x + 5, y - 27], [x + 7, y - 37], [x + 11, y - 29]]); cokgen(c, "#191420", [[x + 12, y - 29], [x + 16, y - 36], [x + 18, y - 26]]); ciz(c, "#191420", 4, [[x - 11, y - 8], [x - 21, y - 15 + Math.sin(t * 3) * 4], [x - 19, y - 26]]); }
function gozler(c, O, t, h, K) {
  if (O.son && O.ok) return; if (O.goz < 0 && !O.isikta) { const x = O.a[0] + (O.yon || 1) * h * 0.02, y = O.a[1] - h * 0.9; for (const q of [-4.4, 4.4]) { isik(c, x + q, y, 13, "255,90,60", 0.9); oval(c, "#ffd0a0", x + q, y, 2.6, 1.9); } }
  if (O.n && Math.sin(t * 1.7) > 0.1) for (const q of [-2.8, 2.8]) { isik(c, K[0] + 38 + q, K[1] - 24, 8, "150,255,120", 0.8); oval(c, "#e6ffc0", K[0] + 38 + q, K[1] - 24, 1.8, 2.4); }
}
function fener(c, x, y, t) { const Yy = y + 34; c.strokeStyle = "#c9a24a"; c.lineWidth = 2.4; c.beginPath(); c.arc(x, Yy - 9, 8, Math.PI, 0); c.stroke(); kutu(c, "#8a6222", x - 9, Yy - 9, 18, 4, 1); kutu(c, "rgba(255,214,130,.9)", x - 7, Yy - 5, 14, 17, 2); cokgen(c, "#ff8a2a", [[x - 3, Yy + 9], [x + Math.sin(t * 9), Yy - 3], [x + 3, Yy + 9]]); kutu(c, "#8a6222", x - 9, Yy + 12, 18, 4, 1); }
export const golgevAc = g => masaOyunu(g, { tur: "golgev", Y, bas: _t("Feneri gölgenin üstünde tut"), iyi: _t("Taht yine senin"), kotu: _t("Gölge duvara karıştı"), cik: _t("Geri çekil"), sure: 42 });
export function golgevYaz(g, r) {
  if (!r) { golgeYenik(g); return _t("Mumlar yanınca taht boştu, minderi hâlâ sıcaktı. Divan sabah iki ses duydu."); }
  const v = golgeV(g); v.s = 0; v.e = 0; v.dur = monthIdx(g) + 72; g.court.golgev = (g.court.golgev || 0) + 1; g.court.nizam = clamp(g.court.nizam + 6, 0, 100); g.court.plot = Math.max(0, g.court.plot - 20); fx.pres(g, 14); kus(g, -20); logEv(g, _t("Tahttaki gölge"), _t("Sadrazam gece yarısı tahtta yakalandı. Sabah divanda en arkada, ayakta durdu."), "saray", ["osm"]);
  return _t("Sadrazam dizlerinin üstüne çöktü. O günden sonra kapını çalmadan gölgesi bile girmedi.");
}
