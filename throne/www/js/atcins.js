// Atın soyu, donu ve nişanı (2.71): duran at (flat.js), yürüyen ve koşan at (anim.js) aynı tarifi okur; hepsi saf çizimdir.
// Çarşıda satılan ve şehzadenin bindiği atlar (CINS) soyludur: ince baş, kuğu boyun, havada kuyruk, kendi donu. Yolda, ahırda, meydanda görünenler
// (siradan) menzil ve yük beygirleridir: bodur, kalın bacaklı, dağınık yeleli; her biri ayrı don ve nişanda. Sarayın has atları (has) ikisinin arası.
//   by boyun boyu · kv boynun kavisi · kl boynun kalınlığı · bs baş boyu · pr burun kemiği (− çukur, + koç) · gz gözün iriliği · ag ağzın kalınlığı
//   ky bacak kalınlığı · kr karın · sb sırt çukuru · yk boy (bodur 0.9) · en gövde uzunluğu
//   don: benek | cil | alaca | kula | bakla | yok · uc koyu bacak ucu · seki [yakın ön, uzak ön, yakın arka, uzak arka] 0–1 · ak: yildiz | akitma | sis
//   yl yele: kisa | dik | uzun | orgu | daginik · kq kuyruk: dik | bagli | kisa · pa tüyün parlaklığı · bn burnun rengi
import { smoothPath } from "./flat.js";
import { shadeHex as dk } from "./life.js";
import { sifir } from "./atciz.js";

const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const DUZ = { by: 1, kv: 0, kl: 1, bs: 1, pr: 0, gz: 1, ag: 1, ky: 1, kr: 0, sb: 0, yk: 1, en: 1 };
export const cinsOf = C => C ? (C.tam ? C : Object.assign(C, { ...DUZ, ...C, tam: 1 })) : DUZ;

// ---------- şehzadenin kendi atları
export const CINS = {
  // annesinin verdiği yaşlıca kır: yumuşak benekli, tombul, uysal yüzlü
  kirat: { by: 0.98, kv: 0.2, kr: 0.02, bs: 1.0, gz: 1.06, don: "benek", bn: "#8a7a78", yl: "kisa", seki: [0, 0, 0, 0], uc: "#8d867c" },
  // Türkmen: uzun ince boyun, kuru baş, seyrek yele, altın gibi parlayan doru; iki ayağı sekili, alnı yıldızlı
  at_turkmen: { by: 1.14, kv: 0.1, kl: 0.84, bs: 1.03, pr: 0.35, ky: 0.9, kr: -0.022, en: 1.03, yl: "kisa", uc: "#2a1a10", seki: [0, 0, 0.55, 0.3], ak: "yildiz", pa: ["255,206,120", 0.34], bn: "#4a2c1e" },
  // Arap kırı: çukur burun, iri göz, kuğu boyun, havada kuyruk, ipek gibi uzun yele, kumral çiller
  at_arap: { by: 1.05, kv: 1, kl: 0.95, bs: 0.92, pr: -1, gz: 1.28, ag: 0.88, ky: 0.88, kr: -0.018, yl: "uzun", kq: "dik", don: "cil", uc: "#a59c94", pa: ["255,255,255", 0.3], bn: "#5a4a50" },
  // Necd küheylanı: mavi parlayan yağız, dört ayağı sekili, alnında yıldız, uzun dalgalı yele, havada kuyruk
  at_kuheylan: { by: 1.09, kv: 0.85, kl: 1.02, bs: 0.94, pr: -0.7, gz: 1.2, ag: 0.9, ky: 0.92, kr: -0.012, yl: "uzun", kq: "dik", seki: [0.5, 0.35, 0.6, 0.5], ak: "yildiz", pa: ["150,176,230", 0.32], bn: "#1c1416" },
};

// ---------- arka plandaki sıradan atlar: [tüy, yele, tarif]
const BODUR = { yk: 0.92, by: 0.94, kl: 1.14, ky: 1.16, kr: 0.03, pr: 0.5, bs: 1.05 };
const SIRADAN = [
  ["#7d4a28", "#20140e", { ...BODUR, uc: "#24160e", yl: "daginik", ak: "akitma" }],                                   // doru beygir
  ["#b98d55", "#3a2614", { ...BODUR, yk: 0.94, don: "kula", uc: "#4a3018", yl: "dik", bn: "#6a4a34" }],                // kula: sırtında kara çizgi
  ["#a4562c", "#c99a62", { yk: 0.96, kl: 1.06, ky: 1.06, kr: 0.012, seki: [0.7, 0, 0.8, 0.6], ak: "akitma", yl: "kisa" }],   // al, sarı yeleli, sekili
  ["#7f7c7a", "#3b3836", { yk: 0.96, kl: 1.08, ky: 1.08, don: "benek", uc: "#3a3634", yl: "daginik", bn: "#3e3638" }], // demirkır
  ["#8a5a36", "#4a2f1c", { ...BODUR, don: "alaca", seki: [1, 1, 1, 1], ak: "akitma", yl: "daginik" }],                 // alaca
  ["#b3a184", "#6a5a48", { yk: 0.93, by: 0.96, kl: 1.1, ky: 1.1, kr: 0.024, sb: 0.02, uc: "#74644e", yl: "kisa" }],    // boz, sırtı çökük
  ["#4c3022", "#2a1a12", { yk: 0.95, kl: 1.08, ky: 1.06, kr: 0.014, ak: "sis", yl: "daginik", seki: [0, 0, 0.4, 0] }], // kestane
  ["#d9cfbb", "#b8a98a", { ...BODUR, yk: 0.95, sb: 0.026, kr: 0.036, don: "cil", yl: "kisa", bn: "#8a7468" }],         // sararmış ihtiyar kır
  ["#35291f", "#1a120d", { yk: 0.96, kl: 1.1, ky: 1.12, ak: "yildiz", yl: "kisa", kq: "kisa" }],                       // donuk yağız
  ["#94683c", "#5c3d22", { yk: 0.94, kl: 1.04, ky: 1.04, ak: "sis", seki: [0, 0.5, 0, 0], yl: "dik" }],                // konur
  ["#c9b59a", "#8a7558", { yk: 0.95, kl: 1.02, don: "bakla", uc: "#8d7a60", yl: "daginik" }],                          // bakla kırı
  ["#6e3d24", "#6a3a20", { yk: 0.97, kl: 1.0, ky: 1.0, yl: "kisa", kq: "bagli", seki: [0.4, 0.4, 0, 0] }],             // koyu al, kuyruğu düğümlü
];
// sarayın has atları: bakımlı, kuyruğu düğümlü ya da yelesi örgülü; padişahın alayında ve Has Ahır'da
const HAS = [
  ["#6b3a1e", "#1c100a", { by: 1.05, kv: 0.6, bs: 0.96, ky: 0.95, uc: "#20120c", yl: "orgu", kq: "bagli", ak: "yildiz", seki: [0, 0, 0.5, 0.5], pa: ["255,214,150", 0.22] }],
  ["#eee7da", "#cfc4ae", { by: 1.03, kv: 0.7, bs: 0.95, pr: -0.4, ky: 0.95, yl: "orgu", kq: "bagli", bn: "#7a6a6a", pa: ["255,255,255", 0.26] }],
  ["#9c4a22", "#7e3818", { by: 1.05, kv: 0.55, bs: 0.96, ky: 0.95, yl: "orgu", kq: "uzun", ak: "akitma", seki: [0.6, 0.6, 0.7, 0.7], pa: ["255,206,140", 0.24] }],
  ["#231d1e", "#0e0a0a", { by: 1.05, kv: 0.7, bs: 0.95, pr: -0.3, ky: 0.95, yl: "uzun", kq: "bagli", pa: ["160,180,226", 0.26], bn: "#171112" }],
  ["#a59f98", "#4e4946", { by: 1.03, kv: 0.6, bs: 0.96, ky: 0.96, don: "benek", yl: "orgu", kq: "bagli", uc: "#4a4542", pa: ["255,255,255", 0.2] }],
];
const at = ([coat, mane, cins]) => ({ coat, mane, cins });
export const siradan = n => at(SIRADAN[((n % SIRADAN.length) + SIRADAN.length) % SIRADAN.length]);
export const hasAt = n => at(HAS[((n % HAS.length) + HAS.length) % HAS.length]);
// Koşu ve cirit atları: adı ve donu bellidir (Doru kısrak, Boz Yel…); boynu, yelesi, nişanı ata göre değişir
const KOSU = {
  acik: [{ by: 1.03, kv: 0.35, bs: 0.96, don: "cil", yl: "daginik", bn: "#7a6a66" }, { by: 1.05, kv: 0.5, ky: 0.95, don: "benek", yl: "kisa", kq: "bagli", bn: "#6a5e5c" }, { by: 1.02, kv: 0.2, pr: 0.3, yl: "dik", uc: "#9a9084", bn: "#8a7470" }],
  orta: [{ by: 1.04, kv: 0.3, uc: "#24150c", yl: "kisa", ak: "akitma", seki: [0, 0.5, 0.5, 0] }, { by: 1.02, kv: 0.15, pr: 0.4, yl: "daginik", ak: "sis", seki: [0, 0, 0.6, 0.6] }, { by: 1.05, kv: 0.45, ky: 0.95, yl: "dik", kq: "bagli", ak: "yildiz" }, { by: 1.03, kv: 0.3, yl: "orgu", seki: [0.5, 0.5, 0.6, 0.6], ak: "akitma" }],
  koyu: [{ by: 1.03, kv: 0.3, yl: "daginik", ak: "akitma", seki: [0, 0, 0, 0.5] }, { by: 1.05, kv: 0.5, ky: 0.96, yl: "kisa", kq: "bagli", ak: "sis" }, { by: 1.02, kv: 0.2, pr: 0.4, yl: "dik", seki: [0.4, 0, 0.4, 0] }],
};
export function kosuAti(coat, mane, n = 0) { const v = parseInt(coat.slice(1), 16), L = ((v >> 16) * 0.3 + ((v >> 8) & 255) * 0.59 + (v & 255) * 0.11) / 255, K = L > 0.52 ? KOSU.acik : L > 0.22 ? KOSU.orta : KOSU.koyu; return { coat, mane, cins: K[((n % K.length) + K.length) % K.length] }; }
const adNo = a => { let n = 0; for (const ch of a || "") n = (n * 7 + ch.charCodeAt(0)) % 997; return n; };
export const binekAti = P => kosuAti(P.coat, P.mane, adNo(P.short || P.name));
export const AT_DON = { n: SIRADAN.length, h: HAS.length };

// ---------- biçim: boyun noktaları kökten uzaklaştıkça uzar, sırta doğru kavislenir
export function boyunla(P, kok, uc, C) {
  if (C.by === 1 && !C.kv && C.kl === 1) return P;
  const ux = uc[0] - kok[0], uy = uc[1] - kok[1], L = Math.hypot(ux, uy), ex = ux / L, ey = uy / L, nx = ey, ny = -ex;   // n: yelenin yanı
  return P.map(([x, y, e]) => {
    const dx = x - kok[0], dy = y - kok[1], u = Math.max(0, Math.min(1.15, (dx * ex + dy * ey) / L)), v = dx * nx + dy * ny, k = Math.sin(Math.min(1, u) * Math.PI);
    const a = (C.by - 1) * L * u, b = C.kv * 0.045 * k * (v > 0 ? 1 : 0.55) + v * (C.kl - 1) * (0.35 + 0.65 * k);
    return e ? [x + ex * a + nx * b, y + ey * a + ny * b, e] : [x + ex * a + nx * b, y + ey * a + ny * b];
  });
}

// ---------- tüy: gövdenin kırpılmış yolu içinde çağrılır. G: { x0, x1, ust, alt } gövdenin kutusu (s'nin katı)
const parca = (c, s, P, renk) => { c.fillStyle = renk; smoothPath(c, P, s); c.fill(); };
export function donCiz(c, s, C, coat, mane, G, detay) {
  const { x0, x1, ust, alt } = G, W = x1 - x0, H = alt - ust, X = u => x0 + W * u, Y = v => ust + H * v;
  if (C.don === "alaca") {   // ak parçalar: omuz, böğür, sağrı
    const ak = "#efe6d6"; parca(c, s, [[X(0.3), Y(-0.15)], [X(0.5), Y(-0.1)], [X(0.56), Y(0.25)], [X(0.47), Y(0.55)], [X(0.52), Y(0.86)], [X(0.38), Y(1.2)], [X(0.27), Y(0.8)], [X(0.32), Y(0.45)], [X(0.25), Y(0.2)]], ak);
    parca(c, s, [[X(0.78), Y(-0.9)], [X(0.94), Y(-0.8)], [X(0.99), Y(0.1)], [X(0.93), Y(0.7)], [X(0.8), Y(0.62)], [X(0.76), Y(0.1)], [X(0.84), Y(-0.3)]], ak);
    parca(c, s, [[X(-0.02), Y(0.35)], [X(0.09), Y(0.3)], [X(0.16), Y(0.6)], [X(0.1), Y(1.1)], [X(-0.02), Y(1.0)]], ak);
  } else if (C.don === "kula") {   // sırt boyu kara çizgi, omuzda gölge, karın açık
    c.strokeStyle = mane; c.lineCap = "round"; c.lineWidth = Math.max(1, s * 0.022); c.globalAlpha = 0.85; smoothPath(c, [[X(0.02), Y(0.03)], [X(0.2), Y(-0.02)], [X(0.45), Y(0.06)], [X(0.62), Y(0.05)], [X(0.68), Y(0.02)]], s, false); c.stroke(); c.globalAlpha = 1;
    const g = c.createLinearGradient(0, Y(0.5) * s, 0, Y(1) * s); g.addColorStop(0, "rgba(240,214,166,0)"); g.addColorStop(1, "rgba(240,214,166,.4)"); c.fillStyle = g; c.fillRect(x0 * s, Y(0.5) * s, W * s, H * 0.6 * s);
  } else if (C.don === "benek" || C.don === "bakla") {   // elma beneği: sağrı, böğür ve omuzda soluk halkalar
    const acik = C.don === "benek", n = detay ? 78 : 22;
    if (acik) { const g = c.createLinearGradient(X(-0.02) * s, 0, X(1.02) * s, 0); g.addColorStop(0, "rgba(64,60,66,.26)"); g.addColorStop(0.45, "rgba(64,60,66,.07)"); g.addColorStop(0.78, "rgba(64,60,66,.16)"); g.addColorStop(1, "rgba(64,60,66,.06)"); c.fillStyle = g; c.fillRect(X(-0.1) * s, Y(-1.3) * s, W * 1.3 * s, H * 2.6 * s); }
    c.fillStyle = acik ? "rgba(252,250,246,.25)" : "rgba(120,96,70,.2)"; c.beginPath(); for (let i = 0; i < n; i++) { const u = rnd(i) * 0.98, v = 0.1 + rnd(i + 60) * 0.78, r = (0.009 + rnd(i + 120) * 0.0095) * (detay ? 1 : 1.7) * (u > 0.42 && u < 0.64 ? 0.65 : 1), a = X(u) * s, b = Y(v) * s; c.moveTo(a + r * s, b); c.ellipse(a, b, r * s * 1.15, r * s * 0.86, 0, 0, 7); } c.fill();
  } else if (C.don === "cil") {   // kumral çiller
    const n = detay ? 90 : 26; c.fillStyle = "rgba(142,88,54,.42)"; c.beginPath(); for (let i = 0; i < n; i++) { const a = X(rnd(i + 7)) * s, b = Y(-0.6 + rnd(i + 90) * 1.5) * s, r = Math.max(0.5, s * (0.0022 + rnd(i + 200) * 0.0022)); c.moveTo(a + r, b); c.arc(a, b, r, 0, 7); } c.fill();
  }
  if (C.pa) {   // soylu atın tüyü: sırtta, sağrıda ve boyunda ipek gibi ışık
    const [r, a] = C.pa, isik = (u, v, ru, rv, q) => { c.save(); c.translate(X(u) * s, Y(v) * s); c.scale(W * ru * s, H * rv * s); c.rotate(q || 0); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${r},${a})`); g.addColorStop(0.5, `rgba(${r},${(a * 0.4).toFixed(3)})`); g.addColorStop(1, `rgba(${r},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
    isik(0.14, 0.24, 0.17, 0.26); isik(0.46, 0.2, 0.3, 0.13); isik(0.8, 0.34, 0.12, 0.3); isik(0.9, -0.5, 0.1, 0.5);
  }
}
// Bacak: koyu uç ve seki. yol() bacağın çizgisini kurar; h bacağın ortası, k ışık
export function bacakNisan(c, s, yol, C, h, sek, k, ust = -0.3) {
  if (!C.uc && !sek) return; c.save(); yol(); c.clip();
  if (C.uc) { const g = c.createLinearGradient(0, ust * s, 0, (ust + 0.13) * s), u = dk(C.uc, k); g.addColorStop(0, sifir(u)); g.addColorStop(1, u); c.fillStyle = g; c.fillRect((h - 0.12) * s, ust * s, 0.24 * s, -ust * s); }
  if (sek) { const y = -(0.05 + 0.15 * sek); c.fillStyle = dk("#f3ece0", 0.72 + k * 0.28); c.beginPath(); c.moveTo((h - 0.12) * s, 0); c.lineTo((h - 0.12) * s, y * s); c.quadraticCurveTo((h - 0.02) * s, (y - 0.03) * s, (h + 0.02) * s, (y + 0.008) * s); c.lineTo((h + 0.12) * s, (y - 0.018) * s); c.lineTo((h + 0.12) * s, 0); c.closePath(); c.fill(); }
  c.restore();
}

// Duran atın kuyruğu (s'nin katı); sw: sallanış
export function kuyrukYolu(C, sw) {
  if (C.kq === "dik") return [[-0.45, -0.79], [-0.52, -0.87], [-0.6, -0.875], [-0.675, -0.78], [-0.71 + sw * 0.4, -0.6], [-0.72 + sw, -0.4], [-0.69 + sw * 1.2, -0.22, 1], [-0.655 + sw, -0.36], [-0.63 + sw * 0.4, -0.55], [-0.585, -0.7], [-0.53, -0.755], [-0.47, -0.73]];
  if (C.kq === "bagli") return [[-0.45, -0.79], [-0.52, -0.79], [-0.565, -0.7], [-0.585, -0.6], [-0.61 + sw * 0.3, -0.545], [-0.6 + sw * 0.4, -0.48], [-0.565 + sw * 0.4, -0.47, 1], [-0.54 + sw * 0.3, -0.52], [-0.545, -0.6], [-0.51, -0.68], [-0.47, -0.73]];
  const b = C.kq === "kisa" ? 0.14 : 0; return [[-0.45, -0.79], [-0.53, -0.79], [-0.585, -0.68], [-0.6 + sw * 0.5, -0.52 - b * 0.4], [-0.6 + sw, -0.36 - b * 0.8], [-0.575 + sw, -0.28 - b, 1], [-0.55 + sw, -0.36 - b * 0.8], [-0.54 + sw * 0.5, -0.52 - b * 0.3], [-0.51, -0.66], [-0.47, -0.73]];
}
