// Gece gezen (2.19): haritada ağaçların arasından geçen gölgenin izi sürülür. Her gece fenerle karanlık avluda bir ipucu aranır;
// ipuçları sekiz şüpheliyi eler (boy, sakal, el, kaftan). En az iki ipucuyla biriyle yüzleşilir, kukuletayı oyuncu eliyle indirir.
// Kayıt: S.w.geceIzi = { kim, sira: [ipucu sırası], iz: kaç ipucu bulundu, son: gün, ele: [elenen], temiz: [yanlış suçlanan], bitti: gün, yol: af|yan|ver }
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, save } from "./state.js";
import { growTrait, changeRel, addFatigue } from "./sim.js";
import { earn } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { sound, sfx } from "./audio.js";
import { person } from "./life.js";
import { simgeSvg } from "./simge.js";
import { esc } from "./util.js";
import { k01, azHareket, has, yumusak as yum } from "./canli.js";
import { oval, cizgi, yol } from "./dokun.js";

const TAU = Math.PI * 2, W = 900, H = 420;
const isik = (c, x, y, r, a, k = "255,180,90") => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const RENK = { y: ["#3f7a4a", () => _t("yeşil")], k: ["#a02a30", () => _t("kırmızı")], m: ["#2f5a96", () => _t("mavi")], s: ["#c8922e", () => _t("sarı")] };
const KIM = [   // u: uzun, b: sakallı, l: solak, r: kaftan
  { n: "İlyas", i: () => _t("bahçıvan"), u: 1, b: 1, l: 1, r: "y", h: "takke" }, { n: "Cafer", i: () => _t("aşçı"), u: 0, b: 1, l: 0, r: "k", h: "kavuk" },
  { n: "Nureddin", i: () => _t("kâtip"), u: 1, b: 0, l: 0, r: "m", h: "sarik" }, { n: "Musa", i: () => _t("seyis"), u: 0, b: 0, l: 1, r: "y", h: "bork" },
  { n: "Salih", i: () => _t("berber"), u: 0, b: 1, l: 1, r: "m", h: "sarik" }, { n: "Tahir", i: () => _t("kilerci"), u: 1, b: 1, l: 0, r: "s", h: "kavuk" },
  { n: "Rüstem", i: () => _t("çuhadar"), u: 1, b: 0, l: 1, r: "k", h: "bork" }, { n: "Haydar", i: () => _t("kapıcı"), u: 0, b: 0, l: 0, r: "s", h: "takke" }];
const IPUCU = {
  boy: { ad: () => _t("Ayak izi"), s: k => k.u ? _t("Kocaman. Uzun boylu biri.") : _t("Küçücük. Kısa boylu biri."), uy: (a, b) => a.u === b.u },
  sakal: { ad: () => _t("Kırık ayna"), s: k => k.b ? _t("Camda sakal kılı kalmış.") : _t("Yanında ustura var. Sakalı yok."), uy: (a, b) => a.b === b.b },
  el: { ad: () => _t("Sönmüş fener"), s: k => k.l ? _t("Kulpu soldan aşınmış. Solak biri.") : _t("Kulpu sağdan aşınmış. Sağ elli biri."), uy: (a, b) => a.l === b.l },
  renk: { ad: () => _t("Yırtık kumaş"), s: k => _t`Kaftanından bir parça: ${RENK[k.r][1]()}.`, uy: (a, b) => a.r === b.r },
};
const NIYE = [   // sır: çalan baba, casus, gizli koruyucu
  { s: () => _t("\"Kızım hasta, şehzadem. Geceleri mutfaktan ekmek götürüyordum.\""), g: () => _t("Aç bir evin babası") },
  { s: () => _t("\"Ne yediğini, kiminle konuştuğunu İstanbul'a yazıyordum.\""), g: () => _t("İstanbul'un gözü") },
  { s: () => _t("\"Baban emretti. Sen uyurken pencerenin altında ben duruyorum.\""), g: () => _t("Babanın gizli nöbetçisi") },
];
const D = () => S && S.w.geceIzi, niye = d => NIYE[d.kim % 3];
function kur() { if (S.w.geceIzi) return S.w.geceIzi; const q = Object.keys(IPUCU); for (let i = 3; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } return S.w.geceIzi = { kim: Math.floor(Math.random() * 8), sira: q, iz: 0, son: -1, ele: [], temiz: [] }; }
export const izBitti = () => !!(D() && D().bitti != null);
export const izVar = () => !!S && !S.w.taht && S.p.state === "uyanik" && S.w.chapter < 3 && dayIndex() >= 2 && (mod() >= 1230 || mod() < 200) && !izBitti() && !(D() && D().son === dayIndex()) && (!D() || D().iz < 4);
export const izDefter = () => !!D() && D().iz > 0 && !izBitti();
export const izAdi = () => { const d = D(); return d && d.bitti != null && d.yol === "yan" ? KIM[d.kim].n : null; };

let cur = null;
export const izOn = () => !!cur;
export function izKapat() { if (!cur) return; const m = cur; cur = null; cancelAnimationFrame(m.raf); m.zil.forEach(clearTimeout); removeEventListener("keydown", m.kd, true); m.kok.remove(); }

const CSS = `#iy{position:fixed;inset:0;z-index:2147480440;background:#05060d;color:#F4E7CC;font-family:var(--serif);-webkit-user-select:none;user-select:none;overflow:hidden;outline:none}
#iy>canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}#iy .iy-y{position:absolute;left:12px;right:64px;top:max(12px,env(safe-area-inset-top));margin:0;text-align:center;font:700 clamp(19px,5vw,24px)/1.15 var(--serif);color:#ffe2a6;text-shadow:0 2px 6px #000,0 0 14px #000;pointer-events:none;text-wrap:balance}
#iy.iy-yz .iy-y{top:auto;bottom:max(14px,env(safe-area-inset-bottom));right:12px}#iy button{font-family:var(--serif);cursor:pointer}#iy button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#iy .iy-k{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));width:48px;height:48px;border-radius:50%;padding:0;background:rgba(20,10,12,.75);color:#f0d8a0;border:1px solid rgba(230,190,110,.5);font-size:20px;z-index:2}
#iy .iy-kart{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(330px,86vw);padding:14px;border-radius:16px;background:#efe0bc;color:#3a2412;text-align:center;box-shadow:0 14px 50px #000}#iy .iy-kart canvas{width:200px;height:120px;display:block;margin:0 auto 6px}#iy .iy-kart b{display:block;font-size:22px}#iy .iy-kart p{margin:3px 0 10px;font-size:18px;line-height:1.2}
#iy .iy-d{min-height:46px;padding:6px 18px;border-radius:23px;border:1px solid #c9973c;background:linear-gradient(#a8352c,#7a1c1c);color:#fff2d0;font-size:18px;font-weight:700}#iy .iy-d.iy-sa{background:rgba(255,236,200,.1);color:#f4e7cc}#iy .iy-d:disabled{opacity:.45}
#iy .iy-df{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr) 250px;grid-template-rows:auto minmax(0,1fr);gap:12px;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 10px max(12px,env(safe-area-inset-left));background:radial-gradient(circle at 40% 30%,#3a2418,#140a08)}
#iy .iy-iz{grid-column:1/3;display:flex;gap:8px;padding-right:58px}#iy .iy-iz span{flex:1;display:flex;align-items:center;gap:8px;min-width:0;min-height:48px;padding:3px 8px;border-radius:12px;background:#e8d6ac;color:#3a2412;font:600 14px/1.1 var(--serif)}#iy .iy-iz span.iy-bos{background:rgba(255,236,200,.08);color:#a89878;justify-content:center;font-size:22px}#iy .iy-iz canvas{width:60px;height:36px;flex:none}
#iy .iy-ks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:1fr 1fr;gap:7px;min-height:0}#iy .iy-ks button{position:relative;min-height:0;padding:0;border:2px solid rgba(232,194,122,.35);border-radius:12px;background:#4a3426;overflow:hidden;color:#fff2d0}#iy .iy-ks canvas{position:absolute;inset:0;width:100%;height:100%}#iy .iy-ks b{position:absolute;left:0;right:0;bottom:0;padding:2px;font-size:14px;background:rgba(20,8,6,.72)}
#iy .iy-ks .on{border-color:#ffe08a;box-shadow:0 0 14px rgba(255,210,110,.6)}#iy .iy-ks .iy-x canvas{filter:grayscale(1) brightness(.45)}#iy .iy-ks .iy-x::after{content:"";position:absolute;inset:0;background:linear-gradient(to top right,transparent 48%,#d0342c 48%,#d0342c 52%,transparent 52%)}
#iy .iy-s{display:flex;flex-direction:column;gap:8px;justify-content:center;min-height:0}#iy .iy-s h2{margin:0;font-size:23px;color:#ffe2a6}#iy .iy-s p{margin:0;font-size:17px;line-height:1.25}#iy .iy-s ul{margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:5px}#iy .iy-s li{padding:3px 10px;border-radius:11px;background:rgba(255,236,200,.12);font-size:15px}
#iy .iy-son{position:absolute;left:0;right:0;bottom:0;padding:34px 12px max(12px,env(safe-area-inset-bottom));display:flex;flex-wrap:wrap;gap:8px;justify-content:center;background:linear-gradient(transparent,rgba(5,3,10,.92) 34%)}#iy .iy-son p{flex:1 1 100%;margin:0;text-align:center;font-size:19px;line-height:1.25;text-wrap:balance}
@media (max-height:400px) and (orientation:landscape){#iy .iy-df{gap:7px;grid-template-columns:minmax(0,1fr) 220px}#iy .iy-iz span{min-height:42px;font-size:13px}#iy .iy-s h2{font-size:20px}#iy .iy-s p{font-size:15px}#iy .iy-s{gap:6px}#iy .iy-d{min-height:42px;font-size:16px}}
@media (max-width:640px) and (orientation:landscape){#iy .iy-iz{gap:5px}#iy .iy-iz span{font-size:12px;padding:2px 5px;gap:4px;line-height:1}#iy .iy-iz canvas{width:40px;height:24px}}@media (orientation:portrait){#iy .iy-df{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr) auto}#iy .iy-iz{grid-column:1;display:grid;grid-template-columns:1fr 1fr}#iy .iy-ks{grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,1fr)}#iy .iy-s{min-height:190px}}`;

// ---- resimler
const fener = (c, x, y, k, yan) => { if (yan) isik(c, x, y, 46 * k, 0.55); cizgi(c, "#3a2614", 2 * k, [[x - 6 * k, y - 9 * k], [x, y - 17 * k], [x + 6 * k, y - 9 * k]]); yol(c, "#6a4a22", [[x - 8 * k, y - 9 * k], [x + 8 * k, y - 9 * k], [x + 6 * k, y - 13 * k], [x - 6 * k, y - 13 * k]]); c.fillStyle = yan ? "#ffd880" : "#4a4238"; c.fillRect(x - 6 * k, y - 9 * k, 12 * k, 17 * k); cizgi(c, "#6a4a22", 1.6 * k, [[x, y - 9 * k], [x, y + 8 * k]]); c.fillStyle = "#6a4a22"; c.fillRect(x - 8 * k, y + 8 * k, 16 * k, 4 * k); };
function sahis(c, k, x, y, s, t, kara) {   // fener, solaksa resimde sağda görünür (yüzü bize dönük)
  const b = s * (k.u ? 1.08 : 0.84), d = k.l ? 1 : -1; person(c, x, y, b, { t, robe: kara || RENK[k.r][0], inner: kara ? "#0c0a14" : "#efe3c8", hat: k.h, hatColor: kara ? "#0a0812" : undefined, beard: k.b ? "#3a2414" : null, beardLen: 0.9, seed: k.n.length * 3, dir: d, armTo: [0.24, -0.52], kal: 1 }); fener(c, x + d * b * 0.25, y - b * 0.4, b / 130, !kara);
}
function izResim(c, id, k) {   // 200×120
  c.fillStyle = "#d8c496"; c.fillRect(0, 0, 200, 120);
  if (id === "boy") { const ayak = (x, s, r) => { c.save(); c.translate(x, 62); c.scale(s, s); oval(c, r, 0, -17, 12, 20); oval(c, r, 0, 18, 9, 11); for (let i = 0; i < 4; i++) cizgi(c, "rgba(255,240,200,.35)", 1.5, [[-8, -27 + i * 7], [8, -27 + i * 7]]); c.restore(); }; ayak(62, 0.92, "#b08a5a"); ayak(138, k.u ? 1.5 : 0.62, "#4a2e18"); cizgi(c, "#8a6a40", 1.5, [[100, 14], [100, 106]]); }
  if (id === "sakal") { for (const [r, s] of [["#7a5426", 1], ["#a9c4d0", 0.86], ["#d6e8ee", 0.6]]) yol(c, r, [[-44, -30], [6, -44], [48, -12], [36, 34], [-20, 40], [-50, 8]].map(([x, y]) => [92 + x * s, 60 + y * s])); cizgi(c, "#5a7480", 2, [[62, 30], [94, 58], [84, 96]]); cizgi(c, "#5a7480", 2, [[94, 58], [134, 48]]); if (k.b) for (let i = 0; i < 9; i++) { const x = 66 + i * 7, y = 50 + has(i) * 30; c.strokeStyle = "#2a180c"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9, 0.4 + has(i + 9), 2.6 + has(i + 9)); c.stroke(); } else { cizgi(c, "#4a2c14", 9, [[150, 104], [168, 66]]); yol(c, "#eef4f6", [[164, 64], [178, 26], [188, 30], [172, 70]]); cizgi(c, "#8a9aa2", 1.5, [[188, 30], [172, 70]]); } }
  if (id === "el") { const d = k.l ? -1 : 1; fener(c, 100, 66, 3, 0); cizgi(c, "#f2dca0", 7, [[100, 15], [100 + d * 18, 39]]); for (let i = 0; i < 3; i++) cizgi(c, "#c23a2a", 2.5, [[100 + d * (32 + i * 9), 18 + i * 4], [100 + d * (24 + i * 9), 30 + i * 4]]); c.fillStyle = "#6a4a28"; c.font = "700 17px serif"; c.textAlign = "center"; c.fillText(_t("SOL"), 30, 66); c.fillText(_t("SAĞ"), 170, 66); }
  if (id === "renk") { cizgi(c, "#5a3a1c", 7, [[14, 100], [90, 62], [186, 20]]); for (const [x, y] of [[50, 82], [120, 48], [156, 32]]) yol(c, "#5a3a1c", [[x - 5, y], [x + 2, y - 18], [x + 6, y - 2]]); const r = RENK[k.r][0]; yol(c, r, [[84, 58], [120, 42], [132, 68], [122, 74], [128, 96], [108, 88], [96, 104], [88, 82], [74, 84]]); yol(c, "rgba(255,255,255,.18)", [[88, 60], [118, 46], [122, 58], [92, 72]]); for (let i = 0; i < 5; i++) cizgi(c, r, 1.6, [[88 + i * 8, 92], [86 + i * 9, 108 + has(i) * 6]]); }
}
const mini = (cv, w, h, f) => { const q = Math.min(2, window.devicePixelRatio || 1); cv.width = w * q; cv.height = h * q; const c = cv.getContext("2d"); c.scale(q, q); f(c); };
// arama yerleri: her gece başka; x, y saklanan şeylerin durduğu noktalar
const NOKTA = [[132, 330], [268, 372], [352, 300], [470, 352], [566, 296], [648, 372], [790, 326]];
function avlu(c, no) {
  const g = c.createLinearGradient(0, 0, 0, 230); g.addColorStop(0, "#1c2c56"); g.addColorStop(1, "#4a5c8a"); c.fillStyle = g; c.fillRect(0, 0, W, 240); for (let i = 0; i < 60; i++) oval(c, "rgba(255,255,255,.8)", has(i) * W, has(i + 70) * 120, 0.6 + has(i + 9), 0.6 + has(i + 9)); isik(c, 720, 56, 120, 0.4, "210,226,255"); oval(c, "#f0f4ff", 720, 56, 22, 22); oval(c, "#c8d4ee", 712, 50, 5, 4);
  for (let i = 0; i < 9; i++) { const x = i * 112 - 20, h = 60 + has(i + no) * 50; c.fillStyle = "#26304e"; c.fillRect(x, 190 - h, 84, h + 10); oval(c, "#2e3a5c", x + 42, 190 - h, 34, 22); }
  c.fillStyle = "#565e78"; c.fillRect(0, 150, W, 92); for (let j = 0; j < 5; j++) for (let i = 0; i < 24; i++) { c.fillStyle = `rgba(20,26,48,${0.08 + has(i * 5 + j) * 0.16})`; c.fillRect(i * 40 - (j % 2) * 20 + 1, 151 + j * 18, 38, 16); } for (let i = 0; i < 26; i++) { c.fillStyle = "#565e78"; c.fillRect(i * 36, 138, 22, 14); }
  c.fillStyle = "#6e6a5e"; c.fillRect(0, 240, W, H - 240); for (let j = 0; j < 7; j++) for (let i = 0; i < 22; i++) { const y = 242 + j * j * 4 + j * 6, h = 8 + j * 4; oval(c, `rgba(${j % 2 ? "40,40,52" : "150,146,132"},${0.18 + has(i + j * 31) * 0.2})`, i * 46 + (j % 2) * 23, y + h / 2, 20, h * 0.44); }
  const servi = (x, y, h) => { c.fillStyle = "#4a3420"; c.fillRect(x - 4, y - 14, 8, 16); c.fillStyle = "#1e3a34"; c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + h * 0.2, y - h * 0.5, x + h * 0.15, y - 8, x, y - 6); c.bezierCurveTo(x - h * 0.15, y - 8, x - h * 0.2, y - h * 0.5, x, y - h); c.fill(); c.fillStyle = "rgba(120,170,160,.25)"; c.beginPath(); c.ellipse(x - h * 0.05, y - h * 0.4, h * 0.04, h * 0.3, 0, 0, TAU); c.fill(); };
  const fici = (x, y) => { oval(c, "rgba(0,0,0,.35)", x, y, 26, 6); yol(c, "#6a4526", [[x - 18, y], [x - 23, y - 24], [x - 18, y - 48], [x + 18, y - 48], [x + 23, y - 24], [x + 18, y]]); for (const q of [-10, -38]) cizgi(c, "#2e2a30", 4, [[x - 21, y + q], [x + 21, y + q]]); oval(c, "#4a2e18", x, y - 48, 18, 5); };
  if (no % 3 === 0) { servi(60, 300, 190); servi(850, 296, 200); servi(420, 262, 130); c.fillStyle = "#8a8474"; c.fillRect(500, 214, 96, 54); oval(c, "#a09a88", 548, 214, 48, 12); oval(c, "#0a0c14", 548, 214, 36, 8); for (const x of [506, 584]) { c.fillStyle = "#5a3a20"; c.fillRect(x, 150, 6, 66); } cizgi(c, "#5a3a20", 7, [[502, 152], [594, 152]]); cizgi(c, "#c8b080", 2, [[548, 154], [548, 206]]); fici(200, 300); }
  if (no % 3 === 1) { c.fillStyle = "#4a3222"; c.fillRect(90, 168, 330, 110); yol(c, "#5e2c20", [[74, 172], [104, 118], [406, 118], [436, 172]]); for (let i = 0; i < 4; i++) { c.fillStyle = "#120c0c"; c.fillRect(108 + i * 78, 192, 60, 84); cizgi(c, "#7a5430", 5, [[106 + i * 78, 236], [170 + i * 78, 236]]); } for (let i = 0; i < 26; i++) cizgi(c, "#b8954a", 2.4, [[440 + has(i) * 90, 292 - has(i + 5) * 40], [450 + has(i + 3) * 90, 296 - has(i + 8) * 14]]); servi(860, 300, 190); fici(720, 296); fici(766, 304); }
  if (no % 3 === 2) { for (const [x, y, h] of [[70, 290, 200], [330, 262, 150], [610, 262, 160], [830, 300, 210]]) servi(x, y, h); for (const [x, y, h] of [[180, 280, 74], [250, 268, 58], [440, 280, 80], [520, 270, 60], [720, 284, 78]]) { oval(c, "rgba(0,0,0,.35)", x, y, 20, 5); c.fillStyle = "#9a9a9e"; c.fillRect(x - 11, y - h, 22, h); oval(c, "#b4b4ba", x, y - h - 6, 15, 12); for (let i = 0; i < 3; i++) cizgi(c, "#6a6a72", 1.5, [[x - 7, y - h + 16 + i * 8], [x + 7, y - h + 14 + i * 8]]); } }
}
const YEM = {   // yanıltıcılar
  kedi: (c, t, a) => { oval(c, "rgba(0,0,0,.4)", 0, 0, 20, 4); oval(c, "#2a2630", 0, -11, 17, 11); oval(c, "#2a2630", 14, -22, 9, 8); yol(c, "#2a2630", [[8, -26], [9, -37], [14, -29]]); yol(c, "#2a2630", [[15, -29], [20, -37], [22, -26]]); cizgi(c, "#2a2630", 4, [[-15, -10], [-26, -20], [-24 + Math.sin(t * 2) * 5, -34]]); if (a > 0) for (const x of [11, 18]) { oval(c, "#d8ff70", x, -23, 2.8, 3.4); oval(c, "#0a0a0a", x, -23, 0.9, 3); } },
  caput: (c, t) => { cizgi(c, "#6a4a2a", 5, [[-26, 2], [-26, -78]]); cizgi(c, "#6a4a2a", 4, [[-36, -72], [30, -72]]); const q = Math.sin(t * 1.8) * 5; yol(c, "#d8dcea", [[-22, -71], [26, -71], [30 + q, -34], [24 + q, -6], [10 + q, -13], [-2 + q, -4], [-14 + q, -12], [-22, -8]]); cizgi(c, "rgba(90,100,140,.5)", 2, [[-4, -66], [2 + q, -18]]); },
  fare: (c, t) => { const x = Math.sin(t * 5) * 3; oval(c, "#6a5a52", x, -6, 11, 6); oval(c, "#d89a92", x + 9, -9, 3, 3); oval(c, "#0a0808", x + 7, -6, 1, 1); cizgi(c, "#b88078", 2, [[x - 10, -4], [x - 22, -8], [x - 28, -3]]); },
};
const YEMSOZ = { kedi: () => _t("Yalnız bir kedi. Sana gözünü kırptı."), caput: () => _t("Çamaşır ipi! Yüreğin ağzına geldi."), fare: () => _t("Bir fare ekmek kaçırıyor.") };
const BUL = (c, id, k, t) => { const p = 1 + 0.06 * Math.sin(t * 4); isik(c, 0, -8, 34 * p, 0.4, "255,230,150"); c.save(); c.translate(-30, -36); c.scale(0.3, 0.3); c.beginPath(); c.ellipse(100, 72, 92, 58, 0, 0, TAU); c.clip(); izResim(c, id, k); c.restore(); c.strokeStyle = "rgba(255,226,140,.8)"; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -14.4, 27.6, 17.4, 0, 0, TAU); c.stroke(); };

export function izAc(kip = "ara") {
  izKapat(); const d = kur(), k = KIM[d.kim], az = azHareket(), kok = document.createElement("div"), me = cur = { kok, zil: [] }; let ver; kok.id = "iy"; kok.tabIndex = -1; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Gece gezen"));
  kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="iy-y" role="status"></p><button type="button" class="iy-k" aria-label="${esc(_t("Kapat"))}">✕</button><div class="iy-o"></div>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), c = cv.getContext("2d"), yz = kok.querySelector(".iy-y"), kat = kok.querySelector(".iy-o"), bas = performance.now(), no = d.iz + d.kim; let w = 1, h = 1, m = { s: 1, ox: 0, oy: 0 }, acik = null, kara = null;
  const id = d.sira[Math.min(3, d.iz)], O = me.O = { kip, x: 0.5, y: 0.55, hx: 0.5, hy: 0.55, bul: 0, yem: 0, sure: 50, sec: null, cek: 0, ac: 0, ters: 0 };
  const soz = s => { yz.textContent = s; }, sonra = (sn, f) => me.zil.push(setTimeout(() => cur === me && f(), sn * 1000)), kapa = r => { if (cur !== me) return; izKapat(); ver(r); };
  kok.querySelector(".iy-k").onclick = () => kapa(O.sonuc || { kapat: 1 });
  function olc() { const q = Math.min(2, window.devicePixelRatio || 1), r = kok.getBoundingClientRect(); w = r.width; h = r.height; cv.width = w * q; cv.height = h * q; const hh = Math.min(h, w * 1.05), s = Math.max(w / W, hh / H); m = { s, ox: (w - W * s) / 2, oy: (h - hh) / 2 + (hh - H * s), q, hh, ust: (h - hh) / 2 }; acik = document.createElement("canvas"); acik.width = cv.width; acik.height = cv.height; const a = acik.getContext("2d"); a.scale(q, q); a.translate(m.ox, m.oy); a.scale(s, s); avlu(a, no); kara = document.createElement("canvas"); kara.width = Math.ceil(w / 3); kara.height = Math.ceil(h / 3); }
  olc(); const go = () => olc(); addEventListener("resize", go); me.zil.push(0);
  // saklananlar: bir ipucu, üç yanıltıcı; hepsi ekranda görünen noktalara konur
  const G = NOKTA.filter(([x]) => { const X = m.ox + x * m.s; return X > 44 && X < w - 44; }).sort((a, b) => has(a[0] + no * 7 + dayIndex()) - has(b[0] + no * 7 + dayIndex())), ES = G.slice(0, 4).map((p, i) => ({ x: p[0], y: p[1], ip: i === 0, tur: ["", "kedi", "caput", "fare"][i], gor: 0, soy: 0 })); O.ES = ES;
  if (kip === "ara") { soz(_t("Fenerini gezdir. Gölge bir şey düşürdü.")); sound("nefes"); }
  const T = () => (performance.now() - bas) / 1000; let once = 0;
  function dong() {
    if (cur !== me) return; me.raf = requestAnimationFrame(dong); const t = az && kip === "ara" ? T() * 0.4 : T(), dt = Math.min(0.05, T() - once); once = T(); c.setTransform(m.q, 0, 0, m.q, 0, 0);
    if (O.kip === "ara") ara(t, dt); else if (O.kip === "yuz") yuzles(t, dt);
  }
  function ara(t, dt) {
    O.x += (O.hx - O.x) * Math.min(1, dt * 11); O.y += (O.hy - O.y) * Math.min(1, dt * 11); const fx = O.x * w, fy = O.y * h, R = Math.min(w, m.hh) * 0.3, kalan = Math.max(0, O.sure - t); c.fillStyle = "#04050a"; c.fillRect(0, 0, w, h); c.drawImage(acik, 0, 0, w, h);
    c.save(); c.beginPath(); c.rect(0, m.ust, w, m.hh); c.clip(); c.translate(m.ox, m.oy); c.scale(m.s, m.s);
    for (const e of ES) { const X = m.ox + e.x * m.s, Y = m.oy + e.y * m.s - 14 * m.s, icte = Math.hypot(X - fx, Y - fy) < R * 0.52; if (!O.bitti) e.gor = k01(e.gor + (icte ? dt : -dt) / 0.55); c.save(); c.translate(e.x, e.y); if (e.ip) { if (!O.bitti || O.bitti === 2) BUL(c, id, k, t); } else YEM[e.tur](c, t, e.gor); c.restore();
      if (e.gor >= 1 && !O.bitti && T() > 1.2) { if (e.ip) bulundu(); else if (!e.soy) { e.soy = 1; soz(YEMSOZ[e.tur]()); sound(e.tur === "caput" ? "kalp" : "tik"); titre(e.tur === "caput" ? 60 : 12); } } }
    // gölge: fenerin değmediği tarafta durur, ışık gelince kaybolur
    const yan = O.x < 0.5 ? 0.8 : 0.2, gx = (yan * w - m.ox) / m.s, u = k01(1 - Math.abs(((t % 9) - 5) / 3)), ya = (kalan < 14 ? 1.5 : 1) * 1.1; if (u > 0) { O.gol = [gx, u]; }
    c.restore();
    const kc = kara.getContext("2d"), z = kara.width / w; kc.globalCompositeOperation = "source-over"; kc.clearRect(0, 0, kara.width, kara.height); kc.fillStyle = "rgba(3,5,16,.9)"; kc.fillRect(0, 0, kara.width, kara.height); kc.globalCompositeOperation = "destination-out"; const tit = 1 + 0.03 * Math.sin(t * 11) * Math.sin(t * 5.3), rr = R * z * tit * (O.bitti === 1 ? 2 : kalan < 10 ? 0.72 + kalan * 0.028 : 1), g = kc.createRadialGradient(fx * z, fy * z, rr * 0.1, fx * z, fy * z, rr); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.55, "rgba(0,0,0,.82)"); g.addColorStop(1, "rgba(0,0,0,0)"); kc.fillStyle = g; kc.fillRect(0, 0, kara.width, kara.height); c.drawImage(kara, 0, 0, w, h); isik(c, fx, fy, R * 0.9, 0.2, "255,170,70");
    if (u > 0 && !O.bitti) { c.save(); c.translate(m.ox + gx * m.s, m.oy + 262 * m.s); c.scale(m.s * ya * 2.1, m.s * ya * 2.1); c.globalAlpha = yum(u) * 0.95; isik(c, 0, -30, 44, 0.3, "120,150,220"); c.fillStyle = "#020208"; c.beginPath(); c.moveTo(0, -56); c.quadraticCurveTo(14, -48, 12, -34); c.quadraticCurveTo(20, -14, 17, 2); c.lineTo(-17, 2); c.quadraticCurveTo(-20, -14, -12, -34); c.quadraticCurveTo(-14, -48, 0, -56); c.fill(); for (const x of [-4, 4]) oval(c, "#cfe0ff", x, -42, 1.5, 1); c.restore(); if (O.gs !== Math.floor(t / 9)) { O.gs = Math.floor(t / 9); sound(kalan < 20 ? "kalp" : "nefes"); } }
    if (kalan <= 0 && !O.bitti) { O.bitti = 3; O.sonuc = { kacti: 1 }; sound("nefes"); titre(80); soz(_t("Biri fenerini üfledi. Bu gece kaçtı.")); O.hy = 3; sonra(2.8, () => kapa({ kacti: 1 })); }
  }
  function bulundu() {
    O.bitti = 1; d.iz++; d.son = dayIndex(); save(); addCounter("gece_ipucu"); growTrait("gozlem", 0.8); O.sonuc = { bul: 1 }; sfx("altin"); titre([20, 40, 60]); soz(""); const P = IPUCU[id];
    kat.innerHTML = `<div class="iy-kart"><canvas></canvas><b>${esc(P.ad())}</b><p>${esc(P.s(k))}</p><button type="button" class="iy-d">${esc(_t("Deftere bak"))}</button></div>`; mini(kat.querySelector("canvas"), 200, 120, q => izResim(q, id, k)); kat.querySelector("button").onclick = () => { sound("page"); defter(); }; kat.querySelector("button").focus({ preventScroll: true });
  }
  // --- şüpheliler defteri
  function defter() {
    O.kip = "defter"; soz(""); c.setTransform(1, 0, 0, 1, 0, 0); const B = d.sira.slice(0, d.iz), s = O.sec, K = s == null ? null : KIM[s], x = s != null && (d.ele.includes(s) || d.temiz.includes(s)), kalir = KIM.filter((a, i) => !d.ele.includes(i) && !d.temiz.includes(i)).length;
    kat.innerHTML = `<div class="iy-df"><div class="iy-iz">${[0, 1, 2, 3].map(i => B[i] ? `<span><canvas data-i="${B[i]}"></canvas>${esc(IPUCU[B[i]].s(k))}</span>` : `<span class="iy-bos">?</span>`).join("")}</div>
      <div class="iy-ks">${KIM.map((a, i) => `<button type="button" data-k="${i}" class="${i === s ? "on" : ""}${d.ele.includes(i) || d.temiz.includes(i) ? " iy-x" : ""}" aria-label="${esc(a.n + ", " + a.i())}"><canvas></canvas><b>${esc(a.n)}</b></button>`).join("")}</div>
      <div class="iy-s">${K ? `<h2>${esc(K.n)}</h2><ul>${[K.i(), K.u ? _t("uzun") : _t("kısa"), K.b ? _t("sakallı") : _t("sakalsız"), K.l ? _t("solak") : _t("sağ elli"), RENK[K.r][1]()].map(q => `<li>${esc(q)}</li>`).join("")}</ul>${d.temiz.includes(s) ? `<p>${esc(_t("Onunla yüzleştin. Suçsuz çıktı."))}</p>` : `<button type="button" class="iy-d iy-sa" data-e="1">${esc(x ? _t("Geri al") : _t("Üstünü çiz"))}</button><button type="button" class="iy-d" data-y="1"${d.iz < 2 || x || d.sus === dayIndex() ? " disabled" : ""}>${esc(_t("Yüzleş"))}</button>${d.iz < 2 ? `<p>${esc(_t("Yüzleşmek için iki ipucu gerek."))}</p>` : ""}`}` : `<h2>${esc(_t("Gölge kim?"))}</h2><p>${esc(_t("İpuçlarına uymayanın üstünü çiz."))}</p><p>${esc(_t`${kalir} şüpheli kaldı.`)}</p>`}</div></div>`;
    kat.querySelectorAll(".iy-iz canvas").forEach(q => mini(q, 200, 120, z => izResim(z, q.dataset.i, k)));
    kat.querySelectorAll(".iy-ks button").forEach(b => { const i = +b.dataset.k, q = b.querySelector("canvas"), r = b.getBoundingClientRect(), bw = Math.max(40, r.width), bh = Math.max(40, r.height); mini(q, bw, bh, z => { z.fillStyle = "#6a4c36"; z.fillRect(0, 0, bw, bh); const yk = (bh - 20) * 0.9; for (let n = 0; n < 5; n++) cizgi(z, "rgba(255,230,180,.2)", 1, [[0, bh - 18 - n * yk / 4], [bw, bh - 18 - n * yk / 4]]); isik(z, bw / 2, bh * 0.4, bh * 0.7, 0.35); sahis(z, KIM[i], bw / 2, bh - 18, yk * 0.86, 1); z.font = `700 ${bh > 100 ? 12 : 10}px serif`; z.textAlign = KIM[i].l ? "right" : "left"; z.fillStyle = "#ffe9b0"; z.fillText(KIM[i].l ? _t("SOL") : _t("SAĞ"), KIM[i].l ? bw - 5 : 5, bh * 0.2); }); b.onclick = () => { O.sec = O.sec === i ? null : i; sound("page"); defter(); }; });
    const e = kat.querySelector("[data-e]"), y = kat.querySelector("[data-y]"); if (e) e.onclick = () => { d.ele = d.ele.includes(s) ? d.ele.filter(q => q !== s) : [...d.ele, s]; sound(x ? "tap" : "wood"); titre(12); O.sec = null; save(); defter(); }; if (y) y.onclick = yuzAc;
  }
  // --- yüzleşme: kukuletayı yukarı çek
  function yuzAc() { O.kip = "yuz"; kok.classList.add("iy-yz"); O.t0 = T(); O.cek = 0; O.ac = 0; kat.innerHTML = ""; d.son = dayIndex(); sound("dron"); sound("kalp"); soz(_t("Kukuletasını yukarı çek.")); }
  function yuzles(t, dt) {
    const v = T() - O.t0, K = KIM[O.sec], X = w / 2, Y = h * 1.02, s = Math.min(h * 0.8, w * 1.4); c.drawImage(acik, 0, 0, w, h); c.fillStyle = "rgba(3,5,16,.72)"; c.fillRect(0, 0, w, h); isik(c, X, h * 0.45, h * 0.8, 0.34 + 0.05 * Math.sin(t * 9));
    if (O.ac) O.ac = Math.min(1, O.ac + dt * 1.6); const u = Math.max(O.cek, O.ac), b = s * (K.u ? 1.08 : 0.84); c.save(); if (v < 1 && !az) c.globalAlpha = yum(v); sahis(c, K, X, Y, s, t);
    if (u < 1) { const by = Y - b * 0.96, hr = b * 0.13; c.save(); c.globalAlpha *= 1 - k01((u - 0.7) / 0.3); c.fillStyle = "#0a0a14"; c.beginPath(); c.moveTo(X, by - hr * 1.5 - u * hr * 2); c.bezierCurveTo(X + hr * 1.9, by - hr * 1.2 - u * hr * 2, X + hr * 1.7, by + hr * 1.2 - u * hr * 2.4, X + hr * 2.3, by + hr * 2); c.lineTo(X + b * 0.27, Y); c.lineTo(X - b * 0.27, Y); c.lineTo(X - hr * 2.3, by + hr * 2); c.bezierCurveTo(X - hr * 1.7, by + hr * 1.2 - u * hr * 2.4, X - hr * 1.9, by - hr * 1.2 - u * hr * 2, X, by - hr * 1.5 - u * hr * 2); c.fill(); oval(c, "#010106", X, by + hr * 0.25 - u * hr * 2.2, hr * 1.02, hr * 1.2 * (1 - u * 0.5)); if (u < 0.35) for (const q of [-1, 1]) oval(c, "#d8e4ff", X + q * hr * 0.36, by + hr * 0.1, hr * 0.1, hr * (Math.sin(t * 1.4) > 0.96 ? 0.01 : 0.06)); cizgi(c, "rgba(130,150,210,.35)", 2, [[X - hr * 1.7, by + hr * 1.1], [X - b * 0.24, Y]]); c.restore(); }
    c.restore(); if (!O.ac && v > 0.8) { const a = (t * 0.9) % 1; c.globalAlpha = 1 - a; cizgi(c, "#ffe2a6", 4, [[X + b * 0.3 - 10, h * 0.42 - a * 40], [X + b * 0.3, h * 0.42 - 12 - a * 40], [X + b * 0.3 + 10, h * 0.42 - a * 40]]); c.globalAlpha = 1; }
  }
  function indir() { if (O.ac) return; O.ac = Math.max(0.05, O.cek); sound("clang"); titre([40, 60, 120]); const dogru = O.sec === d.kim; soz(""); sonra(1, () => dogru ? itiraf() : yanlis()); }
  function yanlis() { d.temiz.push(O.sec); d.sus = dayIndex(); addFatigue(1, 3); growTrait("sabir", 0.4); sound("tek"); O.sonuc = { yanlis: KIM[O.sec].n }; save(); kat.innerHTML = `<div class="iy-son"><p>${esc(_t("\"Ben yalnız su almaya çıkmıştım, şehzadem!\""))}<br>${esc(_t("Suçsuz. Gerçek gölge uzaktan güldü."))}</p><button type="button" class="iy-d">${esc(_t("Özür dile"))}</button></div>`; kat.querySelector("button").onclick = () => kapa(O.sonuc); }
  function itiraf() {
    const N = niye(d); sfx("altin"); sound("gorev"); O.sonuc = { bitti: 1 };
    kat.innerHTML = `<div class="iy-son"><p><b>${esc(K0())}: ${esc(N.g())}</b><br>${esc(N.s())}</p>${[["af", _t("Affet")], ["yan", _t("Yanına al")], ["ver", _t("Subaşına ver")]].map(([a, b]) => `<button type="button" class="iy-d${a === "ver" ? "" : " iy-sa"}" data-a="${a}">${esc(b)}</button>`).join("")}</div>`;
    kat.querySelectorAll("button").forEach(b => { b.onclick = () => kapa({ bitti: 1, yol: b.dataset.a }); });
  }
  const K0 = () => k.n;
  const konum = e => [(e.clientX) / w, (e.clientY) / h]; let tut = null;
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } const [x, y] = konum(e); if (O.kip === "ara") { O.hx = x; O.hy = y; } else tut = e.clientY; };
  cv.onpointermove = e => { const [x, y] = konum(e); if (O.kip === "ara") { if (e.pointerType === "mouse" || e.buttons) { if (!O.bitti) { O.hx = x; O.hy = y; } } } else if (tut != null && O.kip === "yuz" && !O.ac) { const q = k01((tut - e.clientY) / (h * 0.32)); if (q > O.cek + 0.12) titre(8); O.cek = q; if (q > 0.85) indir(); } };
  cv.onpointerup = cv.onpointercancel = () => { tut = null; if (!O.ac) O.cek = 0; };
  me.kd = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); kapa(O.sonuc || { kapat: 1 }); } else if (O.kip === "ara" && !O.bitti && /^Arrow/.test(e.key)) { e.preventDefault(); O.hx = Math.min(0.97, Math.max(0.03, O.hx + (e.key === "ArrowRight" ? 0.06 : e.key === "ArrowLeft" ? -0.06 : 0))); O.hy = Math.min(0.97, Math.max(0.03, O.hy + (e.key === "ArrowDown" ? 0.08 : e.key === "ArrowUp" ? -0.08 : 0))); } else if (O.kip === "yuz" && !O.ac && (e.key === "ArrowUp" || e.key === "Enter")) { e.preventDefault(); O.cek = Math.min(1, O.cek + 0.3); if (O.cek > 0.85) indir(); } }; addEventListener("keydown", me.kd, true);
  if (kip === "defter") defter(); kok.focus(); window.__iy = { O, KIM, d, m: () => m, kapa, wh: () => [w, h] }; me.raf = requestAnimationFrame(dong); return new Promise(r => { ver = q => { removeEventListener("resize", go); r(q); }; });
}

// ---- sonuç: söz ve ödül
function sonuc(r) {
  const d = D(), k = KIM[d.kim], n = d.kim % 3; if (r.kacti) { d.son = dayIndex(); save(); return _t("Fenerin söndü. Uzakta biri güldü.\n\nYarın gece yine geçecek."); }
  if (r.yanlis) return _t`${r.yanlis} suçsuzdu. Ondan özür diledin.\n\nGölge hâlâ dışarıda.`;
  if (!r.yol) { save(); return r.bul ? _t("İpucunu defterine çizdin. Odandan yine bakabilirsin.") : null; }
  d.bitti = dayIndex(); d.yol = r.yol; addCounter("gece_gezen_bitti"); growTrait("gozlem", 2.5); growTrait("zeka", 1.5); journal(_t`Geceleri gezen gölgeyi buldum: ${k.n}, ${k.i()}.`, "dogrulanmis", ["sir", "gece"]);
  let s; if (r.yol === "af") { growTrait("sosyal", 2.5); if (n === 2) changeRel("baba", "sevgi", 6); s = n === 1 ? _t("Mektupları gözünün önünde yaktı. Bir daha senin hakkında tek satır yazmadı.") : n === 0 ? _t("Ertesi sabah kapına bir sepet ekmek bırakılmıştı. Hâlâ sıcaktı.") : _t("Dizini öptü. \"Babanız görmesin, şehzadem. Ben hiç burada değildim.\""); }
  else if (r.yol === "yan") { growTrait("siyasi", 2.5); s = _t`${k.n} artık senin adamın. Geceleri haritadaki gölgeye dokun: sana haber getirir.`; }
  else { growTrait("cesaret", 1.5); changeRel("subasi", "saygi", 8); earn(80, _t("Subaşının ödülü")); s = n === 2 ? _t("Subaşı onu tanıdı ve sustu. Baban ertesi gün yüzüne uzun uzun baktı.") : _t("Subaşı onu götürdü. Sarayın geceleri artık sessiz."); if (n === 2) changeRel("baba", "guven", -3); }
  save(); return s;
}
async function basla(sc, kip) {
  const r = await izAc(kip), s = sonuc(r); if (!s) return sc.menu(); const o = await sc.run({ title: _t("Gece gezen"), minutes: kip === "ara" || r.yol || r.yanlis ? 25 : 5, kind: "zihinsel", mental: 1, physical: 1, traits: {} }); sc.after(s, o);
}
// haritadan: gölgeye dokununca avluya inilir ve arama başlar
export function izGit() { R.geceIzi = 1; hooks.goPlace && hooks.goPlace("avlu"); }
sceneExtras.push((sc, yer) => {
  if (yer === "avlu" && R.geceIzi && sc.run) { R.geceIzi = 0; if (izVar()) setTimeout(() => R.scene && !izOn() && basla(sc, "ara"), 350); }
  if (yer === "avlu" && izVar()) return { text: "★ " + _t("Fenerini al, gölgenin izini sür"), fn: () => basla(sc, "ara") };
  return yer === "oda" && izDefter() ? { text: (D().iz > 2 ? "★ " : "") + _t("Gece gezenin defterine bak"), fn: () => basla(sc, "defter") } : null;
});
