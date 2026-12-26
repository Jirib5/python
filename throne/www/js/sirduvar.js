// Sır Duvarı (1.94): odadaki perdenin ardında gizli bir duvar. Çözülen sırların eşyaları buraya asılır; mumu yaklaştırınca gizli işaretler kızarır.
// Aynı işareti taşıyan iki eşya arasına ip gerilir. Bütün ipler Mühürdar'a varınca o bir gece odaya gelir: önce karanlıkta yüzüğü yakala, sonra kılıç.
// Kayıt: S.w.sirduvar = { bag: [bulunan bağlar], son: gün, bitti: gün }
import { titre } from "./titresim.js";
import { _t } from "./i18n.js";
import { S, R, hooks, journal, dayIndex, mod, addCounter, counter, save } from "./state.js";
import { growTrait, addFatigue, changeRel, fatherAway, minuteListeners, cagriDinle } from "./sim.js";
import { earn, playerLook, swordPower } from "./shop.js";
import { sceneExtras } from "./scenes.js";
import { callout, calloutOpen } from "./callout.js";
import { sound, sfx } from "./audio.js";
import { drawTalker } from "./talker.js";
import { EXTRA_LOOKS } from "./court.js";
import { swordDuel } from "./duello.js";
import { kurtYuz } from "./kurt.js";
import { kuklaCiz, kuklaPoz } from "./kukla.js";
import { kalip } from "./buz.js";
import { tuncAyna } from "./isikyolu.js";
import { baykus } from "./gozcu.js";
import { zirhCiz } from "./zirh.js";
import { esc } from "./util.js";
import { k01, azHareket, has } from "./canli.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k;
const oval = (c, r, x, y, a, b = a, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const cizgi = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const yol = (c, r, L) => { c.fillStyle = r; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); };
const isik = (c, x, y, r, a, k = "255,180,90") => { if (!(r > 0) || a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
EXTRA_LOOKS.muhurdar = { full: true, skin: "#d8b090", robe: "#1c1a26", trim: "#8a7030", inner: "#8a8490", hat: "kavuk", beard: "#1a1418", plume: null, gem: null, beardLen: 0.35, mustache: true, age: 46, brow: "#120c10" };

// ---- eşyalar: y = yatay ekrandaki yer, d = dik ekrandaki yer, i = taşıdığı gizli işaretler
export const ESYA = [
  { id: "golge", say: "golge_bitti", y: [0.27, 0.27], d: [0.3, 0.17], i: ["muhur", "anahtar"], ad: () => _t("Dedenin mührü"), ne: () => _t("Gölge bu mührü arıyordu. Ona anahtarı kim verdi?"), yer: () => _t("Gece, odanda: kapının dışını dinle") },
  { id: "sandik", say: "sandik_bitti", y: [0.1, 0.42], d: [0.17, 0.37], i: ["muhur"], ad: () => _t("Hürrem'in aynası"), ne: () => _t("Tahta oturacak torun için saklanmış. Altında mühür izi var."), yer: () => _t("Odanda: yatağının altına bak") },
  { id: "kuyu", say: "kuyu_bitti", y: [0.48, 0.47], d: [0.5, 0.42], i: ["anahtar", "yuzuk", "kapi", "kalem"], ad: () => _t("Altı isimlik liste"), ne: () => _t("Beş isim çizilmiş. Altıncısı sensin."), yer: () => _t("Gece, avludaki kör kuyuda") },
  { id: "ayna", say: "ayna_bitti", y: [0.3, 0.72], d: [0.31, 0.61], i: ["yuzuk", "kase"], ad: () => _t("Yunus'un maskesi"), ne: () => _t("Suya zehir koyanın yüzüğü vardı: taşı siyah."), yer: () => _t("Öğleden sonra, hamamda") },
  { id: "takip", say: "takip_bitti", y: [0.12, 0.8], d: [0.15, 0.78], i: ["kase"], ad: () => _t("Yetimlerin pidesi"), ne: () => _t("Aşçıbaşı temiz. Peki kâseye kim dokundu?"), yer: () => _t("Gece, avluda: kukuletalı adam") },
  { id: "dehliz", say: "dehliz_bitti", y: [0.58, 0.8], d: [0.55, 0.74], i: ["kapi"], ad: () => _t("Dervişin meşalesi"), ne: () => _t("Dehlizde bir kapı daha vardı. Derviş onu hiç açmadı."), yer: () => _t("Akşama doğru, kütüphanede") },
  { id: "sahin", say: "sahin_bitti", y: [0.7, 0.5], d: [0.82, 0.45], i: ["kalem", "yildiz", "kagit"], ad: () => _t("Kuzgunun mektubu"), ne: () => _t("Biri her gününü İstanbul'a yazıyor. El yazısı çok düzgün."), yer: () => _t("Gündüz, iç bahçede") },
  { id: "gok", say: "yildizname_bitti", y: [0.83, 0.27], d: [0.72, 0.22], i: ["yildiz"], ad: () => _t("Yıldızname"), ne: () => _t("Boşalacak bir taht. İstanbul bunu senden önce biliyordu."), yer: () => _t("Açık bir gece, avluda") },
  { id: "kurt", say: "kurt_bitti", y: [0.88, 0.7], d: [0.84, 0.68], i: ["kagit", "kilic"], ad: () => _t("Ak Kurt'un tasması"), ne: () => _t("Mektup ikiye yırtılmıştı. Kâğıdın kenarı mavi."), yer: () => _t("Gece, avluda: atına bin") },
  { id: "kukla", say: "kukla_bitti", y: [0.592, 0.26], d: [0.51, 0.295], i: ["yuzuk", "cark"], ad: () => _t("Senin kuklan"), ne: () => _t("Yürüyüşünü öğrenip yerine birini koyacaklardı. İpler bir yüzüğe bağlıydı."), yer: () => _t("Gece, avluda: sahipsiz araba") },
  { id: "gozcu", say: "gozcu_bitti", y: [0.44, 0.79], d: [0.57, 0.585], i: ["cark"], ad: () => _t("Demir baykuş"), ne: () => _t("Yakub Usta'nın çarkları on yıl önce çalınmış. Kim aldı?"), yer: () => _t("Gece, avluda: saat kulesi") },
  { id: "zirh", say: "zirh_bitti", y: [0.74, 0.8], d: [0.84, 0.84], i: ["kilic"], ad: () => _t("Boş zırh"), ne: () => _t("Salondan geceleri kılıç kaçırılıyordu. Nereye gittiler?"), yer: () => _t("Gece, avluda: silah salonu") },
  { id: "buz", say: "buz_bitti", y: [0.935, 0.455], d: [0.14, 0.515], i: ["muhur"], ad: () => _t("Mühür kalıbı"), ne: () => _t("Dedenin mührünün sahtesi bununla dökülmüş. Kim döktürdü?"), yer: () => _t("Kış akşamı, iç bahçede: donmuş havuz") },
  { id: "isik", say: "isik_bitti", y: [0.425, 0.245], d: [0.57, 0.085], i: ["yildiz", "yuzuk"], ad: () => _t("Tunç ayna"), ne: () => _t("Kör müneccim ayak seslerini tanıyor. Birinin yüzüğü taşa değince ses çıkarıyormuş."), yer: () => _t("Gece, avluda: eski medresenin altı") },
];
const BAG = [
  ["ayna", "kuyu", () => _t("Siyah taşlı yüzük! Zehri koyan da, listeyi tutan da aynı el.")],
  ["dehliz", "kuyu", () => _t("Aynı kapı! Saraya dehlizden girip çıkıyor.")],
  ["sahin", "kuyu", () => _t("Aynı kalem! Seni İstanbul'a yazan, listeyi de yazdı.")],
  ["golge", "kuyu", () => _t("Aynı anahtar! Gölgeyi saraya o soktu.")],
  ["golge", "sandik", () => _t("Aynı mühür! Mühür kimdeyse, taht onu tanıyacak.")],
  ["takip", "ayna", () => _t("Aynı kâse! Zehir, ustanın mutfağından çalınmış.")],
  ["gok", "sahin", () => _t("Aynı yıldız! Kuzgun, boşalacak tahtı bekleyenlere uçuyor.")],
  ["kurt", "sahin", () => _t("Aynı mavi kâğıt! Boğazdaki ulağı da o vurdurdu.")],
  ["kukla", "kuyu", () => _t("Aynı yüzük! Listedeki altıncı adın yerine kuklanı koyacaktı.")],
  ["kukla", "ayna", () => _t("Aynı yüzük! Hem zehri koydu, hem iplerini tuttu.")],
  ["gozcu", "kukla", () => _t("Aynı çark! Kuklanı yürüten çarklar, saat kulesinden çalınmış.")],
  ["zirh", "kurt", () => _t("Aynı kılıç! Boğazdaki pusu, saraydan çalınan kılıçlarla kurulmuş.")],
  ["buz", "golge", () => _t("Aynı mühür! Gerçeğini gölge aradı, bulamayınca sahtesini döktüler.")],
  ["buz", "sandik", () => _t("Aynı mühür! Hürrem sahteyi biliyordu, gerçeğin izini aynaya bıraktı.")],
  ["isik", "gok", () => _t("Aynı yıldız! Kör müneccim onu senden otuz yıl önce hesaplamış.")],
  ["isik", "kuyu", () => _t("Aynı yüzük! Mahzende duyulan adam, listeyi yazanmış.")],
];
const acik = e => counter(e.say) > 0, bul = id => ESYA.find(e => e.id === id), K = () => S && S.w.sirduvar, bagli = () => (K() && K().bag) || [];
const olur = () => BAG.map((b, i) => i).filter(i => acik(bul(BAG[i][0])) && acik(bul(BAG[i][1])));
export const duvarVar = () => !!S && !S.w.taht && S.p.state === "uyanik" && dayIndex() >= 3 && S.w.chapter < 3;
const tamam = () => { const L = olur(), b = bagli(); return counter("kuyu_bitti") > 0 && b.length >= 4 && L.every(i => b.includes(i)); };
export const baskinVar = () => duvarVar() && tamam() && !(K() && (K().bitti != null || K().son === dayIndex())) && mod() >= 1230 && mod() <= 1400;

let cur = null;
export const duvarOn = () => !!cur;
export function duvarKapat() { if (!cur) return; const m = cur; cur = null; cancelAnimationFrame(m.raf); m.zil.forEach(clearTimeout); removeEventListener("keydown", m.kd, true); m.kok.remove(); }

const CSS = `#sd{position:fixed;inset:0;z-index:2147480440;background:#070406;color:#F4E7CC;font-family:var(--serif);-webkit-user-select:none;user-select:none;touch-action:none;overflow:hidden;outline:none}
#sd canvas{position:absolute;inset:0;width:100%;height:100%;display:block}#sd .sd-y{position:absolute;left:12px;right:12px;bottom:max(3%,env(safe-area-inset-bottom));margin:0;text-align:center;font-size:clamp(20px,5.2vw,25px);font-weight:700;line-height:1.15;color:#ffe2a6;text-shadow:0 2px 6px #000,0 0 14px #000;pointer-events:none;text-wrap:balance}#sd .sd-y b{display:block;color:#ff9a7a;font-size:.86em}
#sd button{font:700 20px var(--serif);cursor:pointer}#sd button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#sd .sd-k{position:absolute;right:max(10px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));min-width:48px;min-height:48px;border-radius:50%;padding:0;background:rgba(20,10,12,.75);color:#f0d8a0;border:1px solid rgba(230,190,110,.5)}
@media (orientation:landscape) and (max-height:560px){#sd .sd-y{left:36%;right:24%;bottom:auto;top:max(8px,env(safe-area-inset-top));font-size:21px}}`;

// ---- çizim: eşyalar (−1..1 birim)
export const RESIM = {
  golge(c) { c.lineWidth = 0.17; c.strokeStyle = "#a8782a"; c.beginPath(); c.arc(0, 0.3, 0.42, 0, TAU); c.stroke(); c.lineWidth = 0.06; c.strokeStyle = "#f2d27a"; c.beginPath(); c.arc(-0.02, 0.28, 0.43, 2.4, 5); c.stroke(); oval(c, "#8a5f1e", 0, -0.24, 0.5, 0.36); oval(c, "#2f7a5a", 0, -0.27, 0.4, 0.28); oval(c, "rgba(200,255,225,.45)", -0.14, -0.36, 0.14, 0.07, -0.4); cizgi(c, "#f2e2a8", 0.04, [[-0.2, -0.2], [-0.06, -0.3], [0.04, -0.18], [0.2, -0.3]]); },
  sandik(c) { cizgi(c, "#8a5c20", 0.16, [[0, 0.4], [0, 0.86]]); oval(c, "#a8782a", 0, -0.12, 0.54, 0.62); oval(c, "#e8c878", 0, -0.12, 0.48, 0.56); oval(c, "#3a5a70", 0, -0.12, 0.42, 0.5); oval(c, "#9fc4d4", -0.1, -0.24, 0.24, 0.3); cizgi(c, "rgba(255,255,255,.75)", 0.03, [[-0.3, -0.36], [0.02, -0.08], [-0.08, 0.1], [0.24, 0.3]]); cizgi(c, "rgba(255,255,255,.6)", 0.025, [[0.02, -0.08], [0.34, -0.28]]); oval(c, "#c0392b", 0, -0.76, 0.08); },
  kuyu(c) { yol(c, "#e8d6ac", [[-0.6, -0.8], [0.62, -0.76], [0.58, 0.8], [0.2, 0.74], [-0.56, 0.82]]); for (let i = 0; i < 6; i++) { const y = -0.52 + i * 0.22; cizgi(c, i === 5 ? "#8a1a1a" : "#4a3626", 0.055, [[-0.38, y], [-0.16, y - 0.03], [0.06, y + 0.02], [0.32 - has(i) * 0.14, y]]); if (i < 5) cizgi(c, "#b0281e", 0.035, [[-0.46, y + 0.03], [0.42, y - 0.03]]); } c.lineWidth = 0.07; c.strokeStyle = "#d8a848"; c.beginPath(); c.arc(0.44, 0.62, 0.18, 0, TAU); c.stroke(); oval(c, "#08060c", 0.44, 0.4, 0.13, 0.1); oval(c, "#fff", 0.4, 0.37, 0.03); },
  ayna(c, t) { c.save(); c.scale(0.92, 0.92); yol(c, "#eee6d6", [[-0.5, -0.56], [0, -0.76], [0.5, -0.56], [0.52, 0.1], [0.24, 0.64], [0, 0.78], [-0.24, 0.64], [-0.52, 0.1]]); yol(c, "rgba(90,70,80,.3)", [[0, -0.76], [0.5, -0.56], [0.52, 0.1], [0.24, 0.64], [0, 0.78]]); for (const s of [-1, 1]) oval(c, "#0a0608", s * 0.22, -0.12, 0.14, 0.09, s * 0.25); cizgi(c, "#8a7a70", 0.03, [[0, -0.02], [-0.04, 0.2], [0.05, 0.22]]); cizgi(c, "#5a3a38", 0.03, [[-0.16, 0.42], [0, 0.4], [0.16, 0.42]]); cizgi(c, "#6a5a58", 0.022, [[0.3, -0.62], [0.2, -0.4], [0.32, -0.26]]); c.restore(); },
  takip(c) { oval(c, "#8a5422", 0, 0.05, 0.8, 0.6); oval(c, "#d8963e", 0, 0, 0.78, 0.57); oval(c, "#eeb860", -0.04, -0.05, 0.62, 0.43); for (let i = -2; i < 3; i++) { cizgi(c, "#b8742c", 0.045, [[i * 0.24 - 0.14, -0.36], [i * 0.24 + 0.14, 0.3]]); cizgi(c, "#b8742c", 0.045, [[i * 0.24 + 0.14, -0.36], [i * 0.24 - 0.14, 0.3]]); } for (let i = 0; i < 22; i++) oval(c, "#fff0c8", (has(i) - 0.5) * 1.05, (has(i + 30) - 0.5) * 0.7, 0.028, 0.018, i); },
  dehliz(c, t) { cizgi(c, "#5a3818", 0.17, [[0.08, 0.9], [-0.02, -0.06]]); cizgi(c, "#8a5c2c", 0.06, [[0.04, 0.86], [-0.05, 0]]); yol(c, "#3a3038", [[-0.24, -0.16], [0.2, -0.18], [0.12, 0.12], [-0.12, 0.13]]); for (const [r, k] of [["#d8481c", 1], ["#ffa02e", 0.68], ["#fff0a0", 0.36]]) { const u = Math.sin(t * 9 + k * 4) * 0.06; c.fillStyle = r; c.beginPath(); c.moveTo(-0.24 * k - 0.02, -0.16); c.bezierCurveTo(-0.44 * k, -0.5, -0.1 * k + u, -0.6 * k - 0.1, u * 1.6, -0.2 - 0.72 * k); c.bezierCurveTo(0.12 * k, -0.62 * k, 0.42 * k, -0.42, 0.22 * k - 0.02, -0.16); c.fill(); } },
  sahin(c) { yol(c, "#ead9b0", [[-0.72, -0.44], [0.66, -0.52], [0.74, 0.46], [-0.66, 0.54]]); cizgi(c, "#b89c68", 0.03, [[-0.72, -0.44], [0.02, 0.1], [0.66, -0.52]]); oval(c, "#9a1f1c", 0.02, 0.1, 0.17, 0.16); oval(c, "#c8403a", -0.02, 0.06, 0.09, 0.08); c.save(); c.rotate(-0.6); c.fillStyle = "#12141e"; c.beginPath(); c.moveTo(-0.95, 0.3); c.quadraticCurveTo(-0.2, 0.06, 0.62, 0.34); c.quadraticCurveTo(-0.2, 0.56, -0.95, 0.3); c.fill(); cizgi(c, "#5a6488", 0.025, [[-0.95, 0.3], [0.8, 0.38]]); for (let i = 0; i < 6; i++) cizgi(c, "#2c3450", 0.02, [[-0.6 + i * 0.18, 0.31], [-0.72 + i * 0.18, 0.2]]); c.restore(); },
  gok(c, t) { yol(c, "#1c2c5a", [[-0.66, -0.7], [0.66, -0.7], [0.66, 0.72], [-0.66, 0.72]]); c.strokeStyle = "#d8a848"; c.lineWidth = 0.05; c.strokeRect(-0.58, -0.62, 1.16, 1.26); const Y = [[-0.36, 0.38], [-0.1, 0.16], [0.18, 0.3], [0.38, 0.02]]; cizgi(c, "rgba(200,220,255,.6)", 0.02, Y); for (const [x, y] of Y) oval(c, "#fff", x, y, 0.045); yol(c, "rgba(255,226,150,.75)", [[-0.46, -0.5], [0.2, -0.24], [0.14, -0.12]]); oval(c, "#fff4c8", 0.18, -0.17, 0.1 + 0.015 * Math.sin(t * 3)); },
  kurt(c, t) { kurtYuz(c, 0, 0.02, 0.78, 0, ["#8c94a6", "#ccd4e0", "#fff"], "120,200,255"); },
  kukla(c, t) { const p = kuklaPoz(t); for (const e of ["bas", "elL", "elR"]) cizgi(c, "#e8dcc8", 0.03, [[p[e].x * 0.7, -0.92], [p[e].x * 1.45, 0.86 + p[e].y * 1.45]]); cizgi(c, "#5a3818", 0.09, [[-0.5, -0.9], [0.5, -0.9]]); c.save(); c.scale(0.01, 0.01); kuklaCiz(c, 0, 86, 145, p, "sen"); c.restore(); },
  gozcu(c, t) { baykus(c, 0, 0.86, 1.72, t, 1, { goz: 0.55 + 0.35 * Math.sin(t * 1.3) }); },
  zirh(c, t) { zirhCiz(c, 0, 0.88, 1.66, t, { i: 1 }); },
  buz(c, t) { kalip(c, t); },
  isik(c, t) { tuncAyna(c, t); },
};
// ---- gizli işaretler: 1 birimlik küçük damgalar
const ISARET = {
  muhur: c => { c.beginPath(); c.arc(0, 0, 0.7, 0, TAU); c.moveTo(0.34, 0); c.arc(0, 0, 0.34, 0, TAU); c.stroke(); cizgiS(c, [[-0.2, 0.05], [0, -0.14], [0.2, 0.05]]); },
  anahtar: c => { c.beginPath(); c.arc(-0.45, 0, 0.32, 0, TAU); c.moveTo(-0.13, 0); c.lineTo(0.8, 0); c.moveTo(0.5, 0); c.lineTo(0.5, 0.34); c.moveTo(0.78, 0); c.lineTo(0.78, 0.4); c.stroke(); },
  yuzuk: c => { c.beginPath(); c.arc(0, 0.26, 0.5, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(-0.32, -0.42); c.lineTo(0, -0.84); c.lineTo(0.32, -0.42); c.lineTo(0, -0.14); c.closePath(); c.fill(); },
  kapi: c => { c.beginPath(); c.moveTo(-0.5, 0.75); c.lineTo(-0.5, -0.2); c.quadraticCurveTo(-0.4, -0.7, 0, -0.85); c.quadraticCurveTo(0.4, -0.7, 0.5, -0.2); c.lineTo(0.5, 0.75); c.closePath(); c.moveTo(0, -0.8); c.lineTo(0, 0.75); c.stroke(); },
  kalem: c => { c.beginPath(); c.moveTo(-0.7, 0.75); c.lineTo(-0.44, 0.2); c.lineTo(0.5, -0.8); c.lineTo(0.78, -0.54); c.lineTo(-0.16, 0.46); c.closePath(); c.moveTo(-0.44, 0.2); c.lineTo(-0.16, 0.46); c.stroke(); },
  kase: c => { c.beginPath(); c.moveTo(-0.78, -0.12); c.lineTo(0.78, -0.12); c.quadraticCurveTo(0.62, 0.62, 0, 0.62); c.quadraticCurveTo(-0.62, 0.62, -0.78, -0.12); c.moveTo(-0.2, -0.36); c.quadraticCurveTo(-0.36, -0.56, -0.2, -0.8); c.moveTo(0.2, -0.36); c.quadraticCurveTo(0.04, -0.56, 0.2, -0.8); c.stroke(); },
  yildiz: c => { c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16 - Math.PI / 2, r = i % 2 ? 0.4 : 0.82; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(0, -r); } c.closePath(); c.stroke(); },
  kagit: c => { c.beginPath(); c.moveTo(-0.5, -0.75); c.lineTo(0.2, -0.75); c.lineTo(0.02, -0.36); c.lineTo(0.3, 0); c.lineTo(0.02, 0.38); c.lineTo(0.24, 0.75); c.lineTo(-0.5, 0.75); c.closePath(); c.moveTo(0.56, -0.7); c.lineTo(0.4, -0.36); c.lineTo(0.66, 0); c.lineTo(0.4, 0.38); c.lineTo(0.6, 0.7); c.stroke(); },
  cark: c => { c.beginPath(); for (let i = 0; i < 32; i++) { const a = (i + 0.5) * TAU / 32, r = i % 4 < 2 ? 0.86 : 0.6; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.moveTo(0.24, 0); c.arc(0, 0, 0.24, 0, TAU); c.stroke(); },
  kilic: c => { c.beginPath(); c.moveTo(-0.5, 0.5); c.quadraticCurveTo(0.5, 0.16, 0.72, -0.82); c.quadraticCurveTo(0.16, -0.1, -0.5, 0.5); c.moveTo(-0.72, 0.2); c.lineTo(-0.2, 0.74); c.moveTo(-0.5, 0.5); c.lineTo(-0.8, 0.82); c.stroke(); },
};
const cizgiS = (c, L) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const damga = (c, ad, x, y, s, renk, o) => { if (o <= 0.01) return; c.save(); c.globalAlpha = o; c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = renk; c.lineWidth = 0.17; c.lineJoin = c.lineCap = "round"; ISARET[ad](c); c.restore(); };

function duvarZemin(w, h, q) {   // ıslak taş, aralıkları koyu; iki yanda ağır perde
  const cv = document.createElement("canvas"); cv.width = Math.round(w * q); cv.height = Math.round(h * q); const c = cv.getContext("2d"); c.scale(q, q); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3a3034"); g.addColorStop(1, "#241a1e"); c.fillStyle = "#120c10"; c.fillRect(0, 0, w, h);
  const T = Math.max(44, h * 0.135); let i = 0; for (let y = -4, j = 0; y < h; y += T, j++) for (let x = -T * (j % 2 ? 1.1 : 0.4); x < w; i++) { const g2 = T * (1.3 + has(i) * 1.1), v = has(i + 200); c.fillStyle = g; c.beginPath(); c.roundRect(x + 1.5, y + 1.5, g2 - 3, T - 3, 5); c.fill(); c.fillStyle = v < 0.5 ? `rgba(0,0,0,${0.3 - v * 0.5})` : `rgba(190,150,130,${(v - 0.5) * 0.24})`; c.fill(); cizgi(c, "rgba(230,200,180,.1)", 1.4, [[x + 6, y + 3], [x + g2 - 6, y + 3]]); for (let k = 0; k < 3; k++) oval(c, "rgba(0,0,0,.16)", x + has(i * 5 + k) * g2, y + has(i * 7 + k) * T, 1.5 + has(i + k) * 4, 1.5); x += g2; }
  for (let k = 0; k < 7; k++) { const x = w * (0.1 + 0.8 * has(k + 60)), y = h * has(k + 70) * 0.9; let X = x, Y = y; const L = [[X, Y]]; for (let n = 0; n < 6; n++) { X += (has(k * 9 + n) - 0.5) * 34; Y += 10 + has(k + n * 3) * 16; L.push([X, Y]); } cizgi(c, "rgba(0,0,0,.45)", 1.4, L); }
  c.strokeStyle = "rgba(220,220,230,.13)"; c.lineWidth = 1; for (let a = 0; a < 6; a++) { const q2 = a * Math.PI / 10; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(q2) * h * 0.34, Math.sin(q2) * h * 0.34); c.stroke(); } for (let r = 1; r < 6; r++) { c.beginPath(); for (let a = 0; a < 6; a++) { const q2 = a * Math.PI / 10, R2 = r * h * 0.062; a ? c.quadraticCurveTo(Math.cos(q2 - 0.157) * R2 * 0.88, Math.sin(q2 - 0.157) * R2 * 0.88, Math.cos(q2) * R2, Math.sin(q2) * R2) : c.moveTo(R2, 0); } c.stroke(); }
  return cv;
}

// kip: "duvar" (ip germe) ya da "baskin" (Mühürdar odada). Duvar → {bag: kaç yeni bağ}, baskın → {yara} ya da null (kaçtı)
export function duvarAc(kip = "duvar") {
  duvarKapat(); const az = azHareket(), kok = document.createElement("div"), me = cur = { kok, zil: [] }; let ver, sonuc = null; kok.id = "sd"; kok.tabIndex = -1; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", _t("Sır duvarı"));
  kok.innerHTML = `<style>${CSS}</style><canvas></canvas><p class="sd-y" role="status"></p><button type="button" class="sd-k" aria-label="${esc(_t("Kapat"))}">✕</button>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), yz = kok.querySelector(".sd-y"), E = ESYA.map(e => ({ ...e, a: acik(e), x: 0, y_: 0, bas: 0 })), al = id => E.find(e => e.id === id);
  const O = me.O = { kip, t: 0, E, bag: [...bagli()], yeni: 0, mum: [0.5, 0.6], hedef: null, ip: null, kop: null, sar: {}, son: kip === "baskin" ? 1 : 0, evre: kip === "baskin" ? "son" : "duvar", sonuk: 0, par: null, yara: 0, tut: 0, simsek: 0, sec: -1, yan: 1 };
  const soz = (b, a) => { yz.innerHTML = (a ? `<b>${esc(a)}</b>` : "") + esc(b); }, sonra = (sn, f) => me.zil.push(setTimeout(() => cur === me && f(), sn * 1000));
  const kapa = r => { if (cur !== me) return; duvarKapat(); ver(r); }; kok.querySelector(".sd-k").onclick = () => kapa(kip === "duvar" ? { bag: O.yeni } : null);
  const say = E.filter(e => e.a).length; let W = 1, H = 1, B = 60, zemin = null, golge = null;
  const olc = (w, h, q) => { W = w; H = h; const yat = w > h; B = yat ? Math.min(w * 0.058, h * 0.125) : Math.min(w * 0.115, h * 0.062); E.forEach(e => { const p = yat ? e.y : e.d; e.x = p[0] * w; e.y_ = p[1] * h; }); zemin = duvarZemin(w, h, q); golge = document.createElement("canvas"); golge.width = Math.ceil(w / 2); golge.height = Math.ceil(h / 2); };
  const yakin = (x, y, r = 1.35) => { let b = null, m = B * r; for (const e of E) { const d = Math.hypot(e.x - x, e.y_ + B * 0.2 - y); if (d < m) { m = d; b = e; } } return b; };
  const bilgi = e => { e.bas = O.t; if (!e.a) { sound("tap"); soz(e.yer(), _t("Çözülmemiş sır")); return; } sound("page"); soz(e.ne(), e.ad()); };
  // iki eşya arasına ip
  function bagla(a, b) {
    if (a === b) return; const i = BAG.findIndex(q => q[0] === a.id && q[1] === b.id || q[0] === b.id && q[1] === a.id); if (!b.a) { bilgi(b); return; }
    if (i < 0) { O.kop = { a: [a.x, a.y_], b: [b.x, b.y_], t: O.t }; sound("tek"); sound("bow"); titre(25); soz(_t("İp koptu. Aynı işareti taşıyan iki eşyayı bul.")); return; }
    if (O.bag.includes(i)) { soz(BAG[i][2]()); return; }
    O.bag.push(i); O.yeni++; O.sar[i] = O.t; const k = S.w.sirduvar ||= { bag: [], son: -1 }; if (!k.bag.includes(i)) k.bag.push(i); addCounter("sir_bagi"); growTrait("gozlem", 0.6); growTrait("zeka", 0.3); sfx("altin"); titre([20, 40, 60]); soz(BAG[i][2]()); save();
    if (tamam() && k.bitti == null) sonra(4.6, () => { O.evre = "ad"; O.adT = O.t; sound("dron"); sound("kalp"); soz(_t("Bütün ipler ona varıyor: Mühürdar.")); titre([60, 80, 160]); });
    else if (!olur().some(q => !O.bag.includes(q))) sonra(4.6, () => soz(_t("Bu eşyalar bu kadarını söylüyor. Yeni bir sır gerek.")));
  }
  // --- baskın: mum söner, karanlıkta yüzük parlar
  const LAF = [() => _t("Beş isim çizdim, şehzadem."), () => _t("Altıncısı çok direndi."), () => _t("Mumun söndü. Sıra sende.")];
  function parla() { if (O.evre !== "karanlik") return; const x = 0.12 + Math.random() * 0.76, y = 0.3 + Math.random() * 0.48; O.par = { x, y, t: O.t, s: [2.6, 2.2, 1.9][Math.min(2, O.tut)] }; sound("gicirti"); if (!O.laf || O.laf <= O.tut) { soz(LAF[O.tut % 3]()); O.laf = O.tut + 1; } }
  function yakala(x, y) {
    const p = O.par; if (!p) return; const d = Math.hypot(p.x * W - x, p.y * H - y); if (d > Math.max(54, B * 1.1)) return isk(); O.par = null; O.tut++; O.simsek = 1; sound("clang"); sfx("altin"); titre(40);
    if (O.tut >= 3) { O.evre = "goz"; O.gozT = O.t; soz(_t("Demek gördün.")); sound("gok"); return sonra(2.4, () => kapa({ yara: O.yara })); }
    soz(_t("Yakaladın! Yine karanlığa karıştı.")); sonra(1.3, parla);
  }
  const isk = () => { const p = O.par; O.par = null; O.yara++; O.kan = 1; sound("yel"); sound("hit"); titre([80, 50, 80]); soz(_t("Hançer kolunu sıyırdı! Yüzüğün parıltısına dokun")); sonra(1.2, parla); return p; };
  if (kip === "baskin") { soz(_t("Mum titriyor. Odada biri daha var.")); sound("kapi"); sonra(2.2, () => { O.evre = "karanlik"; sound("yel"); sound("kalp"); soz(_t("Karanlıkta yüzük parlayınca dokun!")); sonra(1.3, parla); }); }
  else { soz(say ? tamam() && !(K() && K().bitti != null) ? _t("Hepsi ona varıyor. Geceyi bekle: o da seni bekliyor.") : _t("Mumu gezdir: gizli işaretler kızarsın. Eşleri iple bağla.") : _t("Duvar boş. Çözdüğün her sır buraya asılacak.")); sound("page"); }

  function esya(c, e, t) {
    const s = B, sal = az ? 0 : Math.sin(t * 0.9 + e.x) * 0.02 + (t - e.bas < 0.6 && e.bas ? Math.sin((t - e.bas) * 26) * 0.09 * (1 - (t - e.bas) / 0.6) : 0); c.save(); c.translate(e.x, e.y_ - s * 1.05); c.rotate(sal); c.translate(0, s * 1.05);
    c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.roundRect(-s * 0.94, -s * 0.94, s * 2, s * 2.06, s * 0.08); c.fill();
    if (e.a) { const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, "#8a6a48"); g.addColorStop(1, "#5a4030"); c.fillStyle = g; c.beginPath(); c.roundRect(-s, -s, s * 2, s * 2, s * 0.08); c.fill(); c.strokeStyle = "rgba(240,200,130,.35)"; c.lineWidth = 1.2; c.strokeRect(-s * 0.9, -s * 0.9, s * 1.8, s * 1.8); c.save(); c.scale(s * 0.92, s * 0.92); RESIM[e.id](c, t); c.restore(); }
    else { c.fillStyle = "#1a1216"; c.beginPath(); c.roundRect(-s, -s, s * 2, s * 2, s * 0.08); c.fill(); c.setLineDash([6, 6]); c.strokeStyle = "rgba(230,190,130,.4)"; c.lineWidth = 1.4; c.strokeRect(-s * 0.88, -s * 0.88, s * 1.76, s * 1.76); c.setLineDash([]); c.fillStyle = "rgba(230,190,130,.55)"; c.font = `700 ${s * 1.15}px "Cormorant Garamond",Georgia,serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("?", 0, s * 0.06); }
    oval(c, "#2a1a10", 0, -s * 1.0, s * 0.12); oval(c, "#d8a848", -s * 0.02, -s * 1.03, s * 0.09); oval(c, "#fff0c0", -s * 0.05, -s * 1.06, s * 0.03); c.restore();
  }
  const uc = e => [e.x, e.y_ - B * 1.02];
  function ip(c, a, b, t, sark, o = 1, altin = 0) { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sark; for (const [r, w, d] of [["rgba(0,0,0,.45)", 4, 5], [altin ? "#d89a30" : "#8a1218", 3.4, 0], [altin ? "#ffe08a" : "#e0444a", 1.3, -0.8]]) { c.globalAlpha = o; c.strokeStyle = r; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(a[0], a[1] + d); c.quadraticCurveTo(mx, my + d, b[0], b[1] + d); c.stroke(); } c.globalAlpha = 1; }
  function ciz() {
    const q = Math.min(1.75, devicePixelRatio || 1), w = kok.clientWidth, h = kok.clientHeight; if (!w || !h) return; if (!zemin || W !== w || H !== h || cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); olc(w, h, q); }
    const c = cv.getContext("2d"), t = O.t; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(zemin, 0, 0); c.setTransform(q, 0, 0, q, 0, 0); const mx = O.mum[0] * w, my = O.mum[1] * h, tit = az ? 1 : 1 + 0.05 * Math.sin(t * 11) + 0.04 * Math.sin(t * 17.3), bitmis = K() && K().bitti != null;
    for (const e of E) esya(c, e, t);
    // ısınan işaretler: mum yaklaştıkça kızarır
    for (const e of E) if (e.a) { const n = e.i.length, d = Math.hypot(e.x - mx, e.y_ - my), o = k01(1.5 - d / (B * 2.6)), g = B * 0.6, x0 = e.x - (n - 1) * g / 2; e.i.forEach((ad, k) => { const bg = O.bag.some(i => BAG[i].includes(e.id) && al(BAG[i][0]).i.includes(ad) && al(BAG[i][1]).i.includes(ad)), v = Math.max(o, bg ? 0.85 : 0.1), X = x0 + k * g, Y = e.y_ + B * 1.34; oval(c, `rgba(20,8,8,${0.75 * v})`, X, Y, B * 0.29); if (o > 0.3 && !bg) isik(c, X, Y, B * 0.6, 0.5 * o, "255,80,30"); damga(c, ad, X, Y, B * 0.2, bg ? "#ffd76a" : "#ff7040", v); }); }
    for (const i of O.bag) { const a = uc(al(BAG[i][0])), b = uc(al(BAG[i][1])), z = t - (O.sar[i] ?? -9), s = 12 + (z < 1.4 && !az ? Math.sin(z * 22) * 16 * (1 - z / 1.4) : 0); ip(c, a, b, t, s, 1, bitmis || O.evre === "ad" ? 1 : 0); if (z < 1.2) isik(c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, B * 2.4 * (0.4 + z), 0.7 * (1 - z / 1.2)); }
    if (O.ip) ip(c, uc(O.ip.e), [O.ip.x, O.ip.y], t, 16, 1); else if (O.sec >= 0 && O.basla != null) ip(c, uc(E[O.basla]), uc(E[O.sec]), t, 16, 0.6);
    if (O.kop) { const z = t - O.kop.t, { a, b } = O.kop; if (z > 0.7) O.kop = null; else for (const [p, y] of [[a, b], [b, a]]) ip(c, p, [lerp((p[0] + y[0]) / 2, p[0], k01(z * 1.6)), (p[1] + y[1]) / 2 + z * z * h * 0.9], t, 30 * z, 1 - z / 0.7); }
    if (O.sec >= 0) { const e = E[O.sec]; c.strokeStyle = "#fff"; c.lineWidth = 3; c.strokeRect(e.x - B * 1.08, e.y_ - B * 1.08, B * 2.16, B * 2.16); }
    // karanlık: mumun çevresi açık
    const G = golge.getContext("2d"), kr = O.sonuk; G.setTransform(0.5, 0, 0, 0.5, 0, 0); G.globalCompositeOperation = "source-over"; G.clearRect(0, 0, w, h); G.fillStyle = `rgba(8,3,8,${lerp(0.72, 0.975, kr)})`; G.fillRect(0, 0, w, h); G.globalCompositeOperation = "destination-out"; const R2 = Math.max(w, h) * 0.4 * tit * (1 - kr);
    if (R2 > 4) { const g = G.createRadialGradient(mx, my, 0, mx, my, R2); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.35, "rgba(0,0,0,.8)"); g.addColorStop(1, "rgba(0,0,0,0)"); G.fillStyle = g; G.fillRect(0, 0, w, h); } if (O.simsek > 0.02) { G.fillStyle = `rgba(0,0,0,${O.simsek * 0.8})`; G.fillRect(0, 0, w, h); } c.drawImage(golge, 0, 0, w, h);
    if (O.evre === "ad") { const u = k01((t - O.adT) / 1.2), e = al("kuyu"); isik(c, e.x, e.y_, B * 5 * u, 0.5 * u, "255,60,40"); }
    if (kip === "baskin") baskinCiz(c, w, h, t);
    if (kr < 0.96) { c.save(); c.globalAlpha = 1 - kr; c.globalCompositeOperation = "lighter"; isik(c, mx, my, Math.max(w, h) * 0.24 * tit, 0.2); c.globalCompositeOperation = "source-over"; const s = Math.max(15, B * 0.42), y0 = my + s * 0.9, mum = mx + O.yan * B * 1.3; c.fillStyle = "#efe0bc"; c.beginPath(); c.roundRect(mum - s * 0.32, y0, s * 0.64, s * 2.1, s * 0.14); c.fill(); c.fillStyle = "rgba(150,100,60,.35)"; c.fillRect(mum + s * 0.08, y0 + 2, s * 0.24, s * 2); oval(c, "#a8782a", mum, y0 + s * 2.1, s * 0.86, s * 0.24); oval(c, "#e8c060", mum, y0 + s * 2.04, s * 0.7, s * 0.16); cizgi(c, "#2a1810", 2, [[mum, y0], [mum, y0 - s * 0.24]]); const u = az ? 0 : Math.sin(t * 9) * s * 0.07 + (O.evre === "son" ? Math.sin(t * 31) * s * 0.3 : 0); for (const [r, k] of [["#ff9a2e", 1], ["#ffe79a", 0.62], ["#fffdf0", 0.3]]) { c.fillStyle = r; c.beginPath(); c.moveTo(mum + u, y0 - s * (0.3 + 1.25 * k)); c.quadraticCurveTo(mum + s * 0.42 * k, y0 - s * 0.45, mum, y0 - s * 0.12); c.quadraticCurveTo(mum - s * 0.42 * k, y0 - s * 0.45, mum + u, y0 - s * (0.3 + 1.25 * k)); c.fill(); } c.restore(); }
    if (O.kan > 0.02) { const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.6); g.addColorStop(0, "rgba(170,10,20,0)"); g.addColorStop(1, `rgba(180,10,20,${0.9 * O.kan})`); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  }
  function baskinCiz(c, w, h, t) {
    const boy = Math.min(h * 1.05, w * 0.95);
    if (O.evre === "goz") { const u = k01((t - O.gozT) / 0.5); isik(c, w / 2, h * 0.4, h * 0.9, 0.35 * u, "150,170,230"); c.save(); c.globalAlpha = u; const k = 1 + 0.12 * k01((t - O.gozT) / 2.4); c.translate(w / 2, h * 1.06); c.scale(k, k); drawTalker(c, 0, 0, boy, "muhurdar", { look: EXTRA_LOOKS.muhurdar, expr: "ofkeli", exprT: t - O.gozT, t, seed: 5, talk: 0.7, dir: -1 }); c.restore(); return; }
    if (O.evre !== "karanlik" || !O.par) return; const p = O.par, z = t - p.t, u = Math.sin(k01(z / p.s) * Math.PI), X = p.x * w, Y = p.y * h, r = Math.max(13, B * 0.34);
    c.save(); c.globalAlpha = 0.5 * u; const cx = X + boy * 0.13, T = Y - boy * 0.3, b = boy; c.fillStyle = "#1e1b2c"; c.beginPath(); c.moveTo(cx - b * 0.24, Y + b * 0.5); c.bezierCurveTo(cx - b * 0.25, T + b * 0.2, cx - b * 0.2, T + b * 0.13, cx - b * 0.05, T + b * 0.1); c.lineTo(cx + b * 0.05, T + b * 0.1); c.bezierCurveTo(cx + b * 0.2, T + b * 0.13, cx + b * 0.25, T + b * 0.2, cx + b * 0.24, Y + b * 0.5); c.fill(); oval(c, "#28233a", cx, T + b * 0.02, b * 0.07, b * 0.09); c.beginPath(); c.moveTo(cx - b * 0.06, T + b * 0.05); c.quadraticCurveTo(cx, T + b * 0.2, cx + b * 0.06, T + b * 0.05); c.fill(); oval(c, "#3a3450", cx, T - b * 0.07, b * 0.105, b * 0.075); cizgi(c, "#28233a", b * 0.06, [[cx - b * 0.16, T + b * 0.22], [X, Y + b * 0.02]]); for (const s of [-1, 1]) oval(c, "#ff7a4a", cx + s * boy * 0.028, T + boy * 0.01, boy * 0.009, boy * 0.006); c.restore();
    isik(c, X, Y, r * 5, 0.75 * u, "150,190,255"); c.save(); c.globalAlpha = u; c.lineWidth = r * 0.34; c.strokeStyle = "#e0b050"; c.beginPath(); c.arc(X, Y + r * 0.5, r * 0.62, 0, TAU); c.stroke(); oval(c, "#05040a", X, Y - r * 0.34, r * 0.56, r * 0.46); oval(c, "#fff", X - r * 0.18, Y - r * 0.48, r * 0.14); const L = r * (1.4 + u * 1.4); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; cizgi(c, "rgba(230,240,255,.8)", 1.6, [[X + Math.cos(a) * r * 0.7, Y - r * 0.3 + Math.sin(a) * r * 0.7], [X + Math.cos(a) * L, Y - r * 0.3 + Math.sin(a) * L]]); } c.restore();
    c.strokeStyle = `rgba(255,255,255,${0.5 * u})`; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, r * 2.4, -Math.PI / 2, -Math.PI / 2 + TAU * k01(1 - z / p.s)); c.stroke();
  }
  let on = performance.now(); const dong = z => { if (cur !== me) return; me.raf = requestAnimationFrame(dong); const dt = Math.min(0.06, Math.max(0, (z - on) / 1000)); on = z; O.t += dt; O.yan = lerp(O.yan, O.mum[0] * W + B * 2 > W || O.mum[0] > 0.76 && O.mum[1] < 0.3 ? -1 : 1, Math.min(1, dt * 7)); if (O.hedef) for (const i of [0, 1]) O.mum[i] = lerp(O.mum[i], O.hedef[i], Math.min(1, dt * 12));
    O.sonuk = lerp(O.sonuk, O.evre === "karanlik" || O.evre === "goz" ? 1 : 0, Math.min(1, dt * 6)); O.simsek = Math.max(0, O.simsek - dt * (O.evre === "goz" ? 0.5 : 1.8)); O.kan = Math.max(0, (O.kan || 0) - dt * 1.2); if (O.par && O.t - O.par.t > O.par.s) isk(); if (O.evre === "ad" && O.t - O.adT > 3.4) O.evre = "duvar"; if (cur === me) ciz(); };
  // --- el
  const yer = e => { const b = kok.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }, mumla = (x, y) => { O.hedef = [k01(x / W), k01((y + (O.dok ? -B * 0.5 : 0)) / H)]; };
  kok.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; e.preventDefault(); const [x, y] = yer(e); O.sec = -1; O.basla = null; if (O.evre === "karanlik") return yakala(x, y); if (O.evre !== "duvar") return; O.dok = e.pointerType === "touch"; try { kok.setPointerCapture(e.pointerId); } catch (_) { /* sentetik */ } O.el = { x, y, e: yakin(x, y), uz: 0 }; mumla(x, y); });
  kok.addEventListener("pointermove", e => { const [x, y] = yer(e); if (O.evre !== "duvar") return; if (!O.el) { if (e.pointerType === "mouse") mumla(x, y); return; } O.el.uz = Math.max(O.el.uz, Math.hypot(x - O.el.x, y - O.el.y)); mumla(x, y); if (O.el.e && O.el.e.a && O.el.uz > 14) { if (!O.ip) sound("tik"); O.ip = { e: O.el.e, x, y }; } });
  kok.addEventListener("pointerup", e => { const l = O.el, p = O.ip; O.el = O.ip = null; if (!l || O.evre !== "duvar") return; const [x, y] = yer(e); if (p) { const b = yakin(x, y, 1.7); if (b && b !== p.e) bagla(p.e, b); } else if (l.e && l.uz < 14) bilgi(l.e); }); kok.addEventListener("pointercancel", () => { O.el = O.ip = null; }); kok.addEventListener("contextmenu", e => e.preventDefault());
  me.kd = e => { if (e.key === "Escape") { e.preventDefault(); e.stopImmediatePropagation(); return kok.querySelector(".sd-k").click(); } const bos = e.key === "Enter" || e.key === " ", y = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!bos && !y || bos && e.target.closest && e.target.closest("button")) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat && bos) return;
    if (O.evre === "karanlik") { if (bos && O.par) yakala(O.par.x * W, O.par.y * H); return; } if (O.evre !== "duvar") return; if (y) { if (O.sec < 0) O.sec = 2; else { const s = E[O.sec]; let m = 1e9, b = O.sec; E.forEach((q, i) => { const dx = q.x - s.x, dy = q.y_ - s.y_, il = dx * y[0] + dy * y[1], ya = Math.abs(dx * y[1]) + Math.abs(dy * y[0]); if (i !== O.sec && il > 8 && il + ya * 2 < m) { m = il + ya * 2; b = i; } }); O.sec = b; } mumla(E[O.sec].x, E[O.sec].y_); O.dok = 0; return bilgi(E[O.sec]); }
    if (O.sec < 0) return; if (O.basla == null) { if (E[O.sec].a) { O.basla = O.sec; sound("tik"); } } else { const a = E[O.basla], b = E[O.sec]; O.basla = null; if (a !== b) bagla(a, b); } }; addEventListener("keydown", me.kd, true);
  kok.focus(); window.__sd = { O, BAG, bagla: (a, b) => bagla(al(a), al(b)), kapa }; me.raf = requestAnimationFrame(dong); return new Promise(r => { ver = r; });
}

// ---- hikâye
async function hesap(sc) {   // baskın → kılıç → son söz
  const r = await duvarAc("baskin"); if (!r) return sc.menu(); const k = S.w.sirduvar; k.son = dayIndex();
  const T = S.p.traits, d = await swordDuel(null, { skill: T.kuvvet + swordPower(), courage: T.cesaret, endurance: T.dayaniklilik, m: 1400, look: playerLook(), foeHp: 9, lives: Math.max(2, 5 - Math.min(3, r.yara)), rakip: "muhurdar", rakipLook: EXTRA_LOOKS.muhurdar, ad: _t("Mühürdar"), oda: true,
    laf: { 1: _t("Kılıcın baban kadar ağır mı?"), 3: _t("Mührü ver, adın çizilmesin."), 6: _t("Yeter artık!") } });
  let s; if (d.won) s = await sonu(k); else { addFatigue(2, 10); s = _t("Kılıcın düştü. Kapı kırıldı, Lala içeri daldı!\n\nMühürdar pencereden atladı. Yine gelecek."); } save();
  const o = await sc.run({ title: _t("Sır duvarı"), minutes: 20, kind: "bedensel", mental: 1, physical: 4, traits: d.won ? { cesaret: 1.5, kuvvet: 1 } : { cesaret: 0.5 } }); sc.after(s, o);
}
function sonu(k) {
  const yok = fatherAway();
  k.bitti = dayIndex(); addCounter("muhurdar_bitti"); earn(120, _t("Mühürdar'ın kesesi")); growTrait("cesaret", 3); growTrait("gozlem", 2); journal(_t("Mühürdar'ı kendi odamda yendim. Listedeki altıncı isim hâlâ yaşıyor."), "dogrulanmis", ["sir", "gece"]);
  return new Promise(ver => callout({ key: "duvar_son", kind: "gold", kicker: _t("Büyük sır çözüldü"), title: _t("Altıncı isim yaşıyor"), text: _t("\"Beni bir çift göz gönderdi, şehzadem. O gözler tahtın hemen yanında oturuyor.\""), art: sonArt, buttons: [
    { text: yok ? _t("Annene teslim et") : _t("Babana teslim et"), main: true, fn: () => { const kim = yok ? "anne" : "baba"; changeRel(kim, "guven", 12); changeRel(kim, "saygi", 10); growTrait("sosyal", 2); ver(yok ? _t("Annen yüzüğü mumun alevine tuttu. Taş çatladı.\n\nO gece kapındaki nöbetçi sayısı üçe çıktı.") : _t("Baban yüzüğü avucuna aldı ve uzun süre sustu.\n\nO gece kapındaki nöbetçi sayısı üçe çıktı.")); } },
    { text: _t("Siyah yüzüğü tak"), fn: () => { growTrait("siyasi", 5); addCounter("siyah_yuzuk"); ver(_t("Yüzük parmağına tam oturdu.\n\nArtık kuzgunlar mektuplarını sana getiriyor.")); } },
    { text: _t("Listeyi yak, onu affet"), fn: () => { growTrait("sosyal", 3); growTrait("sabir", 4); changeRel("hoca", "saygi", 8); ver(_t("Altı isim birden kül oldu. Mühürdar dizinin dibinde ağladı.\n\nBir can borcu, bir ordudan sadıktır.")); } },
  ] }));
}
function sonArt(c, w, h, t) {
  c.fillStyle = "#120a10"; c.fillRect(0, 0, w, h); for (let j = 0; j < 7; j++) for (let i = -1; i < 11; i++) { c.fillStyle = `rgba(170,130,110,${0.05 + has(i * 7 + j * 3) * 0.09})`; c.fillRect((i + (j % 2) * 0.5) * w * 0.11 + 1, j * h * 0.145 + 1, w * 0.11 - 2, h * 0.145 - 2); }
  isik(c, w * 0.5, h * 0.75, h, 0.55); const M = [w * 0.5, h * 0.42]; for (const [x, y] of [[0.05, 0.1], [0.24, 0.05], [0.95, 0.12], [0.78, 0.04], [0.5, -0.05]]) cizgi(c, "#c0343a", 2.4, [[x * w, y * h], M]);
  drawTalker(c, w * 0.2, h * 1.12, h * 0.98, "sen", { look: playerLook(), expr: "gururlu", exprT: 9, t, seed: 2, talk: 0, dir: 1 }); drawTalker(c, w * 0.8, h * 1.2, h * 0.94, "muhurdar", { look: EXTRA_LOOKS.muhurdar, expr: "endiseli", exprT: 9, t, seed: 5, talk: 0.6, dir: -1 });
  const r = h * 0.13, X = M[0], Y = M[1]; isik(c, X, Y, r * 3.4, 0.6, "150,190,255"); c.lineWidth = r * 0.3; c.strokeStyle = "#e0b050"; c.beginPath(); c.arc(X, Y + r * 0.6, r * 0.7, 0, TAU); c.stroke(); oval(c, "#a8782a", X, Y - r * 0.4, r * 0.72, r * 0.58); oval(c, "#05040a", X, Y - r * 0.42, r * 0.58, r * 0.46); oval(c, "#fff", X - r * 0.2, Y - r * 0.56, r * (0.1 + 0.05 * Math.sin(t * 3)));
}
function gelisArt(c, w, h, t) {   // yatak odası, sönmekte olan mum, duvarda uzayan gölge
  c.fillStyle = "#140c14"; c.fillRect(0, 0, w, h); const f = 0.7 + 0.3 * Math.sin(t * 9) * Math.sin(t * 5.3); isik(c, w * 0.24, h * 0.66, h * 1.1, 0.6 * f); c.save(); c.globalAlpha = 0.8; const X = w * 0.68, u = 1 + 0.05 * Math.sin(t * 1.3); c.fillStyle = "#050306"; c.beginPath(); c.ellipse(X, h * 0.3, h * 0.13 * u, h * 0.17 * u, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(X - h * 0.36, h); c.quadraticCurveTo(X - h * 0.32, h * 0.42, X, h * 0.4); c.quadraticCurveTo(X + h * 0.32, h * 0.42, X + h * 0.4, h); c.fill(); c.restore();
  const r = h * 0.05; isik(c, X - h * 0.28, h * 0.72, r * 5, 0.6 + 0.3 * Math.sin(t * 2.4), "150,190,255"); c.lineWidth = 3; c.strokeStyle = "#e0b050"; c.beginPath(); c.arc(X - h * 0.28, h * 0.74, r, 0, TAU); c.stroke(); oval(c, "#fff", X - h * 0.28, h * 0.68, 3);
  c.fillStyle = "#efe0bc"; c.fillRect(w * 0.24 - 8, h * 0.68, 16, h * 0.22); oval(c, "#a8782a", w * 0.24, h * 0.9, 32, 8); oval(c, "#ffd27a", w * 0.24 + Math.sin(t * 21) * 3, h * 0.62, 6, 14 * f);
}
async function bak(sc) { const r = await duvarAc("duvar"); if (!r || !r.bag) return sc.menu(); const o = await sc.run({ title: _t("Sır duvarı"), minutes: 10, kind: "zihinsel", mental: 1, physical: 0, traits: {} }); sc.after(tamam() ? _t("Bütün ipler tek adama vardı: Mühürdar.\n\nBu gece uyuma. Kılıcını yastığının altına koy.") : _t("Perdeyi çektin. İpler karanlıkta da gerili duruyor."), o); }
sceneExtras.push((sc, yer) => { if (yer === "oda" && R.duvar) { R.duvar = 0; if (baskinVar()) setTimeout(() => R.scene && !duvarOn() && hesap(sc), 350); } return null; });
sceneExtras.push((sc, yer) => { if (yer !== "oda" || !duvarVar()) return null; if (baskinVar()) return { text: "★ " + _t("Kılıcını al, Mühürdar'ı bekle"), fn: () => hesap(sc) }; const b = bagli(); return { text: (olur().some(i => !b.includes(i)) ? "★ " : "") + _t("Perdenin ardındaki sır duvarına bak"), fn: () => bak(sc) }; });
// siyah yüzüğü taktıysan: beş günde bir kuzgun, saraydan bir sır getirir
const KUZGUN = [
  [() => _t("\"Lala'n her gece adını dualarında anıyor.\""), () => changeRel("ferhad", "sevgi", 4)], [() => _t("\"Çarşıda gömülü bir kese var. Yerini yazdım.\""), () => earn(60, _t("Kuzgunun mektubu"))],
  [() => _t("\"Ağabeyin Murad bu gece de uyumadı. Senden korkuyor.\""), () => growTrait("siyasi", 1.2)], [() => _t("\"Hocan sana yarın zor soracak. Cevabı: sabır.\""), () => growTrait("sabir", 1.2)]];
minuteListeners.push(m => {
  const k = K(); if (m < 500 || m > 1080 || !k || !counter("siyah_yuzuk") || S.w.taht || dayIndex() < (k.kuz || k.bitti) + 5 || S.p.state !== "uyanik" || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; k.kuz = dayIndex(); const n = k.kn || 0, [s, f] = KUZGUN[n % KUZGUN.length]; k.kn = n + 1; f(); save();
  callout({ key: "kuzgun", kind: "gold", kicker: _t("Siyah yüzük"), title: _t("Kuzgun bir mektup getirdi"), text: s(), art: kuzgunArt });
});
function kuzgunArt(c, w, h, t) {   // pencere pervazında kuzgun, gagasında mektup
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#4a5a86"); g.addColorStop(1, "#d8a888"); c.fillStyle = g; c.fillRect(0, 0, w, h); isik(c, w * 0.72, h * 0.62, h * 0.7, 0.7, "255,214,150"); for (let i = 0; i < 9; i++) { const x = w * (i / 8), y = h * (0.62 + has(i) * 0.14); c.fillStyle = "#4a3a56"; c.fillRect(x - w * 0.07, y, w * 0.14, h); if (i % 3 === 1) { c.fillRect(x - 4, y - h * 0.3, 8, h * 0.3); yol(c, "#4a3a56", [[x - 7, y - h * 0.3], [x, y - h * 0.44], [x + 7, y - h * 0.3]]); } }
  c.fillStyle = "#2a1a1c"; c.fillRect(0, h * 0.86, w, h * 0.14); c.fillRect(0, 0, w * 0.06, h); c.fillRect(w * 0.94, 0, w * 0.06, h); c.fillStyle = "#5a3a2e"; c.fillRect(0, h * 0.84, w, h * 0.03);
  const s = h * 0.36, b = Math.max(0, Math.sin(t * 2.2)) * 0.12; c.save(); c.translate(w * 0.46, h * 0.52); c.scale(s, s); for (const x of [-0.12, 0.12]) cizgi(c, "#14121a", 0.06, [[x, 0.5], [x + 0.03, 0.92]]); yol(c, "#0c0e18", [[-0.5, 0.2], [-1.16, 0.7], [-0.96, 0.78], [-0.3, 0.5]]); c.fillStyle = "#141828"; c.beginPath(); c.moveTo(-0.66, 0.36); c.bezierCurveTo(-0.5, -0.34, 0.1, -0.5, 0.42, -0.42); c.bezierCurveTo(0.62, 0.1, 0.3, 0.7, -0.12, 0.64); c.bezierCurveTo(-0.4, 0.62, -0.58, 0.5, -0.66, 0.36); c.fill(); c.fillStyle = "#222a44"; c.beginPath(); c.moveTo(-0.84, 0.5); c.bezierCurveTo(-0.5, -0.2, 0, -0.26, 0.22, -0.1); c.bezierCurveTo(0.12, 0.34, -0.3, 0.5, -0.84, 0.5); c.fill(); for (let i = 0; i < 4; i++) cizgi(c, "#3a4670", 0.025, [[-0.62 + i * 0.16, 0.42 - i * 0.03], [-0.1 + i * 0.08, 0.02]]);
  c.save(); c.translate(0.4, -0.5); c.rotate(b); oval(c, "#141828", 0, 0, 0.32, 0.28); yol(c, "#2e2c34", [[0.2, -0.13], [0.74, 0.04], [0.22, 0.13]]); yol(c, "#4c4a54", [[0.2, -0.13], [0.74, 0.04], [0.26, 0]]); oval(c, "#ffd76a", 0.1, -0.06, 0.055); oval(c, "#0a0810", 0.115, -0.06, 0.03); yol(c, "#f0e2c0", [[0.42, 0], [0.98, 0.1], [0.92, 0.46], [0.36, 0.36]]); cizgi(c, "#b89c68", 0.025, [[0.42, 0], [0.66, 0.24], [0.98, 0.1]]); oval(c, "#b0281e", 0.65, 0.25, 0.07); c.restore(); c.restore();
}
let soylendi = -1;
cagriDinle(m => {
  if (m < 1240 || m > 1390 || !baskinVar() || soylendi === dayIndex() || R.scene || hooks.mesgul && hooks.mesgul() || calloutOpen()) return; soylendi = dayIndex();
  callout({ key: "duvar", kind: "call", kicker: _t("Odan"), title: _t("Kapını kilitlemiştin. Şimdi açık."), art: gelisArt, buttons: [{ text: _t("Kılıcını çek, gir"), main: true, fn: () => { R.duvar = 1; hooks.goPlace && hooks.goPlace("oda"); } }, { text: _t("Bu gece değil"), fn: () => {} }] });
}, true);

// tahta geçerken: çözülen sırların adları (eskisir.js okur)
export const cozulenler = () => S ? [...ESYA.filter(acik).map(e => e.id), ...(K() && K().bitti != null ? ["muhurdar"] : [])] : [];
