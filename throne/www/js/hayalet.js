// Hayalet satranç (2.50): gece avludaki taş masada satranç kuruludur, karşı iskemle boştur ama siyah taşlar kendi yürür.
//  Taşına dokun, gideceği yere dokun. Birinci gece bir hamlede mat, sonraki geceler iki hamlede. Yanlış hamlede taş geri kayar, mum erir, iskemledeki karaltı koyulaşır.
//  Bir süre bulamazsan önce doğru taş, sonra gideceği kare parlar. Kurallar satranc.js'ten; konumların tek çözümü bilgisayarla sınandı. Kayıt: S.w.hsat = { n, son, bitti }
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, cagriDinle } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen, sahneBos } from "./callout.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";
import * as MM from "./mimari.js";
import { dongu } from "./katman.js";
import { drawTalker } from "./talker.js";
import { arkaYer, GENISAVLU, golgeAdam, iskemle, hayaletArt, hayaletSon } from "./geceart.js";
import { k01, has, yumusak, azHareket } from "./canli.js";
import { masaOyunu, oval, ciz, kutu, dusey, isik } from "./elmasa.js";
import { PIECE, legal, apply, inCheck } from "./satranc.js";

// konum 64 harf (büyük harf senin), c: ilk hamle [nereden, nereye]
const kare = s => "abcdefgh".indexOf(s[0]) + (8 - +s[1]) * 8;
export const GECE = [
  { b: ["......R....k...p......p....K..Q.pP...r...P...........N..........", "k...........Q.N.p.........pp....P......R........r.P............K"], c: ["g5d8", "h4h8"], n: 1, sure: 150 },
  { b: ["....k......p...............N......p............r.R...K...Q......"], c: ["b1g6"], n: 2, sure: 170 },
  { b: ["......k.........Q..........p...p...rR.........N......K.........."], c: ["a6g6"], n: 2, sure: 190 },
];
export const mat = b => legal(b, 1).filter(m => { const n = apply(b, m); return inCheck(n, -1) && !legal(n, -1).length; });
export const ikiMat = b => legal(b, 1).filter(m => { const n = apply(b, m), Q = legal(n, -1); return Q.length && Q.every(r => mat(apply(n, r)).length); });
const tahta = s => s.split("").concat("", "-");

const K = () => S && S.w.hsat;
export function hayaletVar() {
  if (!S || S.w.taht || S.p.state !== "uyanik" || dayIndex() < 7 || S.w.chapter >= 3) return false; const m = mod(), g = dayIndex(); if (m < 1200 || m > 1395) return false;
  const k = K(); if (!k && g < 12 && !(S.w.kuyu && S.w.kuyu.bitti != null)) return false;   // geceler üst üste binmesin
  if (k && (k.bitti != null || k.son === g)) return false; return ![S.w.kuyu, S.w.zirh, S.w.gozcu, S.w.kukla, S.w.buz, S.w.isik].some(q => q && q.son === g);   // bir gecede tek sır
}
let acik = 0;
export const hayaletOn = () => !!acik;

// taş resimleri: satranç penceresindeki çizimler, tuvale resim olarak
const RES = {};
const STIL = w => `path,circle{stroke-width:1.25;stroke-linejoin:round;stroke-linecap:round;fill:${w ? "#f9efd6" : "#33201d"};stroke:${w ? "#5e3a12" : "#dcb670"}}.ln{fill:none;stroke-width:1}.ey{fill:${w ? "#5e3a12" : "#dcb670"};stroke:none}.al{fill:#c22a30;stroke:#6e1216;stroke-width:.8}.fz{fill:#1f97a0;stroke:#0b4a50;stroke-width:.8}.gd{fill:#e6b23c;stroke:#7a5010;stroke-width:.7}`;
function resim(h) { if (RES[h]) return RES[h]; const w = h === h.toUpperCase(), i = RES[h] = new Image(); i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -2 40 42" width="160" height="168"><style>${STIL(w)}</style>${PIECE[h.toLowerCase()]}</svg>`); return i; }

const Y = {
  kur(O) {
    const dik = O.b[1] > O.b[0]; O.dik = dik; O.C = dik ? 39 : 34; O.ox = dik ? 24 : 96; O.oy = dik ? 262 : 62; O.kar = dik ? [188, 268, 190] : [520, 350, 262];
    if (O.B) return; O.G = O.esya; O.el = 0; O.kor = O.kor0 = 0; O.mum = 1; O.son1 = 0; Y.yeni(O, 0);
  },
  yeni(O, i) { O.sira = i; O.B = tahta(O.G.b[i]); O.ad = 0; O.sec = -1; O.yol = []; O.anim = null; O.bek = 0; O.dus = 0; O.alk = O.t; },
  kare: (O, i) => [O.ox + ((i & 7) + 0.5) * O.C, O.oy + ((i >> 3) + 0.5) * O.C],
  hangi(O, x, y) { const f = Math.floor((x - O.ox) / O.C), r = Math.floor((y - O.oy) / O.C); return f < 0 || r < 0 || f > 7 || r > 7 ? -1 : r * 8 + f; },
  dogru(O) { return O.G.n === 2 && !O.ad ? ikiMat(O.B) : mat(O.B); },
  bas(O, x, y) {
    if (O.anim || O.bek) return; const i = Y.hangi(O, x, y); if (i < 0) { O.sec = -1; return; } const h = O.B[i];
    if (h !== "." && h === h.toUpperCase()) { O.sec = i; O.yol = legal(O.B, 1).filter(m => m[0] === i).map(m => m[1]); sound("wood2"); titre(8); return; }
    if (O.sec < 0 || !O.yol.includes(i)) { O.sec = -1; sound("tik"); return; }
    const m = [O.sec, i], ok = Y.dogru(O).some(q => q[0] === m[0] && q[1] === m[1]); O.sec = -1; O.anim = { m, t: O.t, s: 0.34, ok, kim: 1, al: O.B[i] }; sound("wood");
  },
  oyna() { /* dokunuş yeter */ }, birak() { /* dokunuş yeter */ },
  ipucu: O => { if (O.G.n > 1) return null; const c = O.G.c[0]; return [Y.kare(O, kare(c.slice(0, 2))), Y.kare(O, kare(c.slice(2)))]; },
  adim(O, dt) {
    O.kor += (O.kor0 - O.kor) * Math.min(1, dt * 2); O.dus += dt; const A = O.anim;
    if (A && O.t - A.t >= A.s) {
      O.anim = null;
      if (A.geri) return;
      if (A.kim === 1 && !A.ok) { O.anim = { m: [A.m[1], A.m[0]], h: O.B[A.m[0]], t: O.t + 0.25, s: 0.4, geri: 1 }; O.kalan -= 12; O.kor0 = Math.min(1, O.kor0 + 0.25); O.ofke = O.t; sound("kalp"); titre([40, 40, 40]); O.mesaj = [[_t("Taş geri kaydı"), _t("Mum titredi"), _t("Biri güldü")][O.son1++ % 3], O.t]; return; }
      O.B = apply(O.B, A.m); if (A.al !== ".") { sound("clang"); titre(20); } else sound("wood"); O.iz = A.m;
      if (A.kim === 1) {
        const Q = legal(O.B, -1); O.dus = 0;
        if (!Q.length) { sound("tamam"); O.yat = O.t; titre([60, 40, 120]); if (O.sira + 1 < O.G.b.length) { O.bek = 1; O.mesaj = [_t("Mat! Taşlar yeniden diziliyor"), O.t]; setTimeout(() => { if (!O.son) { O.yat = 0; Y.yeni(O, O.sira + 1); O.iz = null; } }, 1500); } else { O.bek = 1; setTimeout(() => O.bit(true), 700); } return; }
        O.ad = 1; O.bek = 1; O.mesaj = [_t("Karşı taş kıpırdıyor…"), O.t]; setTimeout(() => { if (O.son) return; O.bek = 0; Q.sort((a, b) => mat(apply(O.B, a)).length - mat(apply(O.B, b)).length); const m = Q[0]; O.anim = { m, t: O.t, s: 0.95, kim: -1, al: O.B[m[1]] }; sound("gicirti"); }, 1000);
      }
    }
  },
  ciz(c, O, t) {
    const dt = Math.min(0.05, t - (O.son0 ?? t)); O.son0 = t; if (O.dok && !O.son) Y.adim(O, dt); const { C, ox, oy } = O, [W, H] = O.b, T = C * 8, az = azHareket();
    arkaYer(c, "avlu", 1300, O.dik ? [900, 470, 420] : [840, 560, 760], GENISAVLU); MM.kut(c, "rgba(10,12,34,.34)", -900, -900, W + 1800, H + 1800);
    karalti(c, ...O.kar, t, O.kor, O.son && O.ok ? k01((t - O.son) * 1.4) : 0, O.ofke ? k01(1 - (t - O.ofke) / 0.8) : 0);
    dongu(c, "satranctahta|" + C, 1, 0, ox, oy, [40, 40, T + 40, T + 60], g => tahtaCiz(g, C, T));   // taş masa ve tahta
    const boya = (i, r) => { c.fillStyle = r; c.fillRect(ox + (i & 7) * C, oy + (i >> 3) * C, C, C); };
    if (O.iz) for (const i of O.iz) boya(i, "rgba(120,160,255,.3)"); if (O.sec >= 0) boya(O.sec, "rgba(255,214,90,.55)");
    // ipucu: önce taş, sonra kare
    if (O.dok && !O.son && !O.anim && !O.bek && O.dus > 14) { const m = Y.dogru(O)[0]; if (m) { const n = 0.35 + 0.25 * Math.sin(t * 4); if (O.sec !== m[0]) boya(m[0], `rgba(120,255,170,${n})`); if (O.dus > 26) boya(m[1], `rgba(120,255,170,${n})`); } }
    const ciztas = (h, x, y, k = 1, a = 1) => { const r = resim(h); if (!r.complete || !r.naturalWidth) return; c.globalAlpha = 0.3 * a; oval(c, "#000", x + 2, y + C * 0.36, C * 0.34, C * 0.11); c.globalAlpha = a; const s = C * 0.96 * k; c.drawImage(r, x - s / 2, y - s * 0.55, s, s * 1.05); c.globalAlpha = 1; };
    const A = O.anim, sah = O.yat ? O.B.indexOf("k") : -1;
    for (let i = 0; i < 64; i++) { const h = O.B[i]; if (h === "." || A && !A.geri && A.m[0] === i || A && A.geri && A.m[1] === i) continue; if (A && A.m[1] === i && !A.geri && O.t - A.t > A.s * 0.7) continue; const [x, y] = Y.kare(O, i), g = k01((t - O.alk) * 3 - has(i) * 0.8);
      if (i === sah) { c.save(); c.translate(x, y); c.rotate(yumusak(k01((t - O.yat) * 1.6)) * 1.45); ciztas(h, 0, 0); c.restore(); } else ciztas(h, x, y - (1 - g) * 26, 1, g); }
    if (O.sec >= 0) for (const i of O.yol) { const [x, y] = Y.kare(O, i); if (O.B[i] !== ".") { c.strokeStyle = "rgba(200,40,40,.85)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, C * 0.42, 0, 7); c.stroke(); } else oval(c, "rgba(30,90,60,.6)", x, y, C * 0.15); }
    if (A) { const q = yumusak(k01((O.t - A.t) / A.s)), a = Y.kare(O, A.m[0]), b = Y.kare(O, A.m[1]), x = a[0] + (b[0] - a[0]) * q, y = a[1] + (b[1] - a[1]) * q, z = Math.sin(q * Math.PI) * (A.kim === -1 ? 12 : 7), h = A.h || O.B[A.m[0]]; if (A.kim === -1) { isik(c, x, y - z, C * 1.3, "150,170,255", 0.7); el(c, x, y - z - C * 0.3, C, O.kar, t); } if (h && h !== ".") ciztas(h, x, y - z, 1.06); }
    // mum: kalan süreyle kısalır
    const mx = O.dik ? 40 : 58, my = O.dik ? 232 : 330, b = 8 + 46 * k01(O.kalan / O.G.sure), tit = 1 + (az ? 0 : 0.12 * Math.sin(t * 13) * Math.sin(t * 7)); isik(c, mx, my - b - 8, 120 * tit, "255,190,100", 0.5); oval(c, "#8a6a34", mx, my + 2, 17, 6); kutu(c, "#f2e4c4", mx - 6, my - b, 12, b + 2, 3); oval(c, "#fff6da", mx, my - b, 6, 2.4); oval(c, "#ffb648", mx, my - b - 8 * tit, 4, 8 * tit); oval(c, "#fff2b8", mx, my - b - 6, 2, 4.6);
    if (O.G.n === 2 || O.G.b.length > 1) { const x = O.dik ? W / 2 : 506, y = O.dik ? 231 : 86, n = O.G.n === 2 ? 2 - O.ad : 1; c.font = '600 17px "Cormorant Garamond", Georgia, serif'; c.textAlign = "center"; c.fillStyle = "#dfe8ff"; c.strokeStyle = "rgba(0,0,0,.7)"; c.lineWidth = 4; const s = n === 2 ? _t("İki hamlede mat") : _t("Bir hamlede mat"); c.strokeText(s, x, y); c.fillText(s, x, y); }
  },
};
// taş masanın üstü, içine kakılmış ceviz tahta: (0, 0) ilk karenin köşesi
function tahtaCiz(g, C, T) {
  oval(g, "rgba(0,0,0,.45)", T / 2, T + 30, T * 0.62, 20); kutu(g, "#6f6a66", -24, -20, T + 48, T + 46, 12); g.save(); g.beginPath(); g.roundRect(-24, -20, T + 48, T + 36, 12); g.clip(); MM.mermer(g, -24, -20, T + 48, T + 36, "#bdb6b2", 1.6, 5); MM.kut(g, dusey(g, ["rgba(20,20,54,.42)", "rgba(20,20,54,.2)"], -20, T + 16), -24, -20, T + 48, T + 36); g.restore(); MM.cizgi(g, "rgba(255,255,255,.35)", 1.4, [-14, -19], [T + 14, -19]);
  MM.tahta(g, -11, -11, T + 22, T + 22, "#5a3418", 11, { uzun: 1, toh: 4 }); g.strokeStyle = "#caa04c"; g.lineWidth = 1.6; g.strokeRect(-4, -4, T + 8, T + 8); g.strokeRect(-9.5, -9.5, T + 19, T + 19);
  for (let i = 0; i < 64; i++) { const a = (i + (i >> 3)) & 1, x = (i & 7) * C, y = (i >> 3) * C; MM.tahta(g, x, y, C, C, a ? "#8a5a34" : "#dcc296", C, { uzun: 1, toh: i * 3 + 1 }); MM.kut(g, a ? "rgba(40,20,20,.12)" : "rgba(40,30,60,.1)", x, y, C, C); }
}
// boş iskemle ve içinde koyulaşan karaltı; çözülünce yüzü belirir
const BEKIR = { robe: "#26304e", inner: "#cfc6b2", trim: "#5a648c", sash: "#8a7a5c", skin: "#cf9f78", hat: "takke", hatColor: "#d8d0bc", beard: "#e8e4dc", beardLen: 0.55, brow: "#d8d4cc", full: true };
function karalti(c, x, y, h, t, k, son, ofke) {
  iskemle(c, x, y, h * 0.2, h * 0.3); if (son < 1) { c.save(); c.globalAlpha = 1 - son; golgeAdam(c, x, y - 2, h, t, 0.16 + k * 0.84, ofke); c.restore(); }
  if (son) { c.save(); c.globalAlpha = son; drawTalker(c, x, y + 8, h * 1.08, "sen", { look: BEKIR, expr: "mutlu", exprT: 9, t, seed: 6, talk: 0, dir: -1 }); c.restore(); }
}
function el(c, x, y, C, kar, t) {   // karşıdan uzanan saydam el
  const kx = kar[0], ky = kar[1] - kar[2] * 0.42; c.save(); c.globalAlpha = 0.5; c.lineCap = "round"; c.strokeStyle = "#8ea6e8"; c.lineWidth = C * 0.4; c.beginPath(); c.moveTo(kx, ky); c.quadraticCurveTo((kx + x) / 2, Math.min(ky, y) - 26, x + 6, y - 5); c.stroke(); c.globalAlpha = 0.85; oval(c, "#c8d6ff", x + 4, y - 4, C * 0.24, C * 0.2, 0.5); for (let i = 0; i < 4; i++) ciz(c, "#c8d6ff", 4, [[x + 6 - i * 4, y - 2], [x + 3 - i * 5, y + C * 0.24 + Math.sin(t * 5 + i)]]); c.restore();
}
export const hayaletOyna = n => masaOyunu(null, { tur: "hayalet", esya: GECE[n], Y, bas: n ? _t("Görünmez rakibi iki hamlede mat et") : _t("Taşına, sonra kareye dokun: mat et"), iyi: n < 2 ? _t("Şah mat!") : _t("Yüzünü gösterdi"), kotu: _t("Mum söndü"), cik: _t("Kalk"), sure: GECE[n].sure });

// ---- hikâye
const cagriArt = (c, w, h, t, n = K() ? Math.min(2, K().n) : 0) => hayaletArt(c, w, h, t, { k: [0, 0.4, 0.9][n], resim });
const sonArt = (c, w, h, t) => hayaletSon(c, w, h, t, BEKIR, resim);
async function gir() {
  acik = 1; let r; const k0 = K() || { n: 0, son: -1 }, n = k0.n; try { r = await hayaletOyna(n); } finally { acik = 0; } if (!r) return r === false ? _t("Mum söndü. Işık gelince tahta ilk hâline dönmüştü; seni bekliyor.") : null;
  const k = S.w.hsat ||= k0; k.n = n + 1; k.son = dayIndex(); addCounter("hayalet"); growTrait("zeka", 1.4); growTrait("sabir", 0.8); let s;
  if (n === 0) { earn(12, _t("Gece satrancı")); journal(_t("Gece avluda, karşımda kimse yokken satranç oynadım. Siyah taşlar kendi yürüdü."), "olay", ["sir"]); s = _t("Devrilen şahın altında bir kâğıt: \"Güzel. Yarın bana iki hamle ver.\"\n\nKarşı iskemle hâlâ sıcaktı."); }
  else if (n === 1) { earn(16, _t("Gece satrancı")); journal(_t("Görünmez rakip bir at bıraktı. Altına küçük bir yüzük resmi kazınmış."), "gozlem", ["sir"]); s = _t("Siyah at tahtada kaldı. Altına bir yüzük kazınmış.\n\nBu oyun değil. Biri sana bir şey anlatıyor."); }
  else s = await sonu(k); save(); return s;
}
function sonu(k) {
  k.bitti = dayIndex(); addCounter("hayalet_bitti"); earn(30, _t("Gece satrancı")); growTrait("zeka", 1.5); journal(_t("Gece satrancının görünmez oyuncusu, sarayın dilsizi Bekir Ağa'ymış. Taşları mıknatısla masanın altından yürütüyormuş."), "dogrulanmis", ["sir"]);
  return new Promise(ver => callout({ key: "hayalet_son", kind: "gold", kicker: _t("Sır çözüldü"), title: _t("Kırk yıldır konuşmayan adam"), text: _t("Sarayın dilsizi Bekir Ağa kukuletasını indirdi. Taşları masanın altından mıknatısla yürütüyormuş. Anlatacağı şeyi yalnız iyi bakan biri görsün istemiş."), art: sonArt, buttons: [
    { text: _t("İşaret dilini öğret bana"), main: true, fn: () => { growTrait("sosyal", 2.5); ver(_t("Bekir Ağa iki parmağını kalbine koydu, sonra seni gösterdi. İlk kelimen \"dost\" oldu.")); } },
    { text: _t("Yüzüğü kimde gördün?"), fn: () => { growTrait("gozlem", 2.5); ver(_t("Siyah veziri aldı, şahın hemen yanına koydu. Sonra parmağını dudağına götürdü.")); } },
    { text: _t("Bir oyun daha"), fn: () => { growTrait("sabir", 2.5); ver(_t("Sabaha kadar oynadınız. Bir kez yendi, bir kez yenildi. İkisinde de aynı şekilde gülümsedi.")); } },
  ] }));
}
async function ac(sc) { const s = await gir(); if (!s) return sc.menu(); const r = await sc.run({ title: _t("Gece satrancı"), minutes: 25, kind: "zihinsel", mental: 2, physical: 0, traits: {} }); sc.after(s, r); }
sceneExtras.push((sc, yer) => { if (yer === "avlu" && R.hayalet) { R.hayalet = 0; if (hayaletVar()) sahneBos(sc, () => !acik && ac(sc)); } return null; });
sceneExtras.push((sc, yer) => yer !== "avlu" || !hayaletVar() ? null : { sir: ["hayalet", K() && K().n], text: "★ " + (K() && K().n ? _t("Görünmez rakibin karşısına otur") : _t("Taş masadaki satranca bak")), fn: () => ac(sc) });
let soylendi = -1;
cagriDinle(() => {   // gece bir kez haber verir
  if (!hayaletVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex(); const n = K() ? K().n : 0;
  callout({ key: "hayalet", kind: "call", kicker: _t("Dış avlu"), title: [_t("Avluda bir satranç taşı kendi kendine yürüdü"), _t("Taşlar yeniden dizilmiş, iskemle boş"), _t("Bu gece iskemlede biri oturuyor")][n], art: cagriArt, buttons: [{ text: _t("Karşısına otur"), main: true, fn: () => { R.hayalet = 1; hooks.goPlace && hooks.goPlace("avlu"); } }, { text: _t("Şimdi değil"), fn: () => {} }] });
});
