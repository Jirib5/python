// hanhalk.js (2.71): kervansarayın insanları: revaktaki yolcular, yükü inen develer, ocak başında sohbet, seyyah derviş, şehzade; yazıda anlatılan olay (sehiran.js) ve dumanda beliren hikâye (hanhikaye.js).
import { _t, isEN } from "./i18n.js";
import { person, SAHNE, ME } from "./life.js";
import { seated } from "./oturan.js";
import { MEWALK } from "./flat.js";
import * as M from "./mimari.js";
import { speaker } from "./face.js";
import { halktan, sirtOturan, elKaldir } from "./filmkit.js";
import { dongu, seyrek } from "./katman.js";
import { kilic } from "./talimart.js";
import { kedi, serce } from "./hayvanart.js";
import { deveCiz, DEVE_TUY } from "./deve.js";
import { sacayak } from "./cadirart.js";
import { kisi as gorunum } from "./hareket.js";
import { yabYuz } from "./yabanci.js";
import { gez } from "./sehzadebahce.js";
import { hooks, flag } from "./state.js";
import { SEHIR } from "./sehiran.js";
import { hikaye } from "./hanhikaye.js";
import { GOZ, OCAK, denk } from "./sehirhan.js";

const { kut, oval, cokgen, cizgi, dusey, yatay, isik, koyu, acik } = M, TAU = Math.PI * 2;
const boy = y => (y - 424) * 0.5625, golge = (c, x, y, a, b = a * 0.17, k = 0.28) => oval(c, `rgba(26,14,6,${k})`, x, y, a, b);
const k01 = v => Math.max(0, Math.min(1, v)), yum = v => (v = k01(v), v * v * (3 - 2 * v)), ara = (a, b, u) => a + (b - a) * u;
const adi = c => "hn" + (c.no = (c.no || 0) + 1), duran = (c, o) => { if (!o.kare && !/walk|carry/.test(o.act)) o.yav = adi(c); return o; };
const kisi = (c, x, y, o = {}) => person(c.ctx, x, y, o.s || boy(y) * (o.k || 1), duran(c, { act: "stand", t: c.t, ...o }));
const otur = (c, x, y, o = {}, k = 0.82) => { const s = boy(y) * k; seyrek(c.ctx, adi(c), x, y - (o.yuk || 0), [s * 0.66, s * 1.16, s * 0.66, s * 0.22], (o.robe || "") + o.expr + SEHIR.an + SAHNE.bos + SAHNE.kim, z => seated(z, 0, 0, s, { t: c.t, cushion: false, ...o })); };
const sirt = (c, x, y, o = {}, k = 0.82) => { if (!SAHNE.bos) sirtOturan(c, x, y, boy(y) * k, o); };
const bak = id => hooks.kucuk ? hooks.kucuk(id) : {}, ben = () => ({ ...ME, plume: hooks.playerLook ? hooks.playerLook().plume : undefined });
const KAVUS = { armTo: [0.035, -0.5], backTo: [-0.03, -0.495] }, GOGUS = { armTo: [0.02, -0.665], backTo: [-0.03, -0.495] };
const alkis = (t, i) => { const q = Math.abs(Math.sin(t * 5.6 + i)) * 0.045; return { armTo: [0.085 + q, -0.64], backTo: [0.05 - q, -0.635], frontPose: "open", expr: "mutlu" }; };

export const HAN_TALK = [
  [_t("Bursa yolu açık mı?"), _t("Açık, eşkıya yok.")],
  [_t("Develer yoruldu."), _t("Sabah yola çıkarız.")],
  [_t("Hancı, arpa var mı?"), _t("Var, parası peşin.")],
];
const SES_TALK = [[_t("Ehlen ve sehlen!"), _t("Hoş geldiniz!")], [_t("Hoş amedid, birader!"), _t("Yolunuz açık olsun.")], [_t("Kalimera, usta!"), _t("Hoş geldin, Yorgi.")]];

// ============================================================ revaklar: üst katta yolcular, alt katta yük taşıyan hamal
const D1 = { robe: "#5a4a34", hat: "dolama", beard: "#2a1a10", beardLen: 0.6, skin: "#a8704a", seed: 17, sade: true, kilik: "aba", ustRenk: "#8a7348" }, D2 = { robe: "#7a3a30", hat: "takke", hatColor: "#c9b48a", beard: null, biyik: "#1e140e", skin: "#b87e56", seed: 23, sade: true, kilik: "yelek", ustRenk: "#3a4a42" }, D3 = { robe: "#4a5f6a", hat: "sarik", beard: "#6a5a48", beardLen: 0.5, skin: "#b9805a", seed: 31, sade: true };
const ust = (c, x, o) => { const z = c.ctx; z.save(); z.beginPath(); z.rect(x - 56, 216, 112, 107.4); z.clip(); kisi(c, x, 365.8, { s: 95, ...o }); z.restore(); };
function revakta(c) {
  if (SAHNE.bos || !c.awake && !SEHIR.an) return; const { ctx, t } = c, sp = speaker(t, 4), ses = !SEHIR.an && t % 44 > 22, a = GOZ[0] + 52, b = GOZ[0] + 100, d = GOZ[2] + 44;
  ust(c, a, { robe: "#d8c8a0", hat: "dolama", beard: "#2a1a10", beardLen: 0.8, skin: "#a8704a", sade: true, seed: 6, dir: 1, ...(ses && sp === 0 ? { armTo: [0.24, -0.72], frontPose: "open", say: true } : GOGUS) });
  ust(c, b, { robe: "#5a2a4a", hat: "sarik", beard: "#8a8078", beardLen: 0.7, sade: true, seed: 9, dir: -1, say: ses && sp === 1, ...GOGUS });
  ust(c, d, { robe: "#2f5a5a", hat: "kalpak", hatColor: "#3a2a20", beard: null, biyik: "#4a3018", skin: "#dcae88", sade: true, seed: 12, dir: 1, ...KAVUS, look: 0.5 }); if (ses) c.talk.push([SES_TALK, [a, 268], [b, 268], 4]);
  // hamal ayakların ardından geçer
  if (c.yk) return; const [x, yon, amp] = gez(t, GOZ[1] - 1, GOZ[3] + 1, 0.476 * 93 * 0.82, 3); ctx.save(); ctx.beginPath(); for (let i = 0; i < 4; i++) M.kemerYol(ctx, GOZ[i] + 17, GOZ[i] + 131, 407, 479, 601, 1); ctx.clip(); person(ctx, x, 589, 93, { ...D3, act: amp > 0.05 ? yon > 0 ? "carry" : "walk" : "stand", yuk: "cuval", kare: 1, t: t * 0.82, dir: yon }); ctx.restore();
}

// ============================================================ develer ve denkler
const DEVE = { x: 236, y: 706, s: 180 };
function yigin(c) {   // revağın önünde istiflenmiş denkler, tepesinde uyuyan kedi
  dongu(c.ctx, "hanyigin", 1, 0, 460, 625, [116, 104, 116, 14], z => { z.translate(-460, -625); denk(z, 382, 622, 52, 38, "#b9a06a", 3); denk(z, 436, 625, 50, 40, "#8a4a34", 5); denk(z, 406, 585, 50, 36, "#5a6a4a", 7); M.cuval(z, 508, 629, 40, "#c8ae7c", 4); z.fillStyle = dusey(z, 535, 549, "#a83a44", "#5a1a22"); z.fillRect(362, 535, 92, 14); for (const u of [10, 26, 64, 80]) kut(z, "rgba(236,214,160,.75)", 362 + u, 535, 3, 14); oval(z, "#e6d2a0", 362, 542, 3, 7); oval(z, "#7a2430", 362, 542, 1.6, 4); kedi(z, 422, 535, 0.62, 0, { poz: "yat", renk: "sarman", dir: 1 }); });
}
function deve(c, cok, yuk, o = {}) {   // dönen: burnunun yeri (yular oraya bağlanır)
  const { x, y, s } = DEVE; golge(c.ctx, x + s * 0.06, y + 1, s * (0.56 + cok * 0.1), s * 0.05, 0.3); seyrek(c.ctx, "handeve" + (c.yk || ""), x, y, [s * 0.66, s * 1.16, s * 1.04, s * 0.08], `${yuk}|${Math.round(cok * 60)}`, z => { DEVE.burun = deveCiz(z, 0, 0, s, c.t, { cok, dur: 1, walk: 0, dir: 1, coat: DEVE_TUY[0], load: yuk, bale: "#7a3a2e", bale2: "#a88a56", cloth: "#2f5f4a", bell: 1, ...o }); });
  const N = DEVE.burun || [s * 0.79, -s * 0.9]; return [x + N[0], y + N[1]];
}
const yeniYuk = c => { for (const [x, y, w, h, r, i] of [[404, 744, 62, 44, "#8a4a34", 3], [350, 750, 58, 42, "#a88a56", 6]]) denk(c.ctx, x, y, w, h, r, i); };
const agirDenk = (c, x, y, s, d) => { const z = c.ctx; z.save(); z.translate(x - d * s * 0.2, y - s * 0.62); z.rotate(d * 0.2); denk(z, -s * 0.23, s * 0.2, s * 0.46, s * 0.4, "#8a4a34", 3); z.restore(); };
function yukIner(c) {   // iki deveci yükü indirir: biri devenin ardında ipleri çözer, öteki denkleri istife taşır; iş bitince dinlenirler
  const { ctx, t } = c, bitti = flag("sehir_yuk"), cok = yum((c.T - 0.6) / 2.6), yuk = bitti ? 0 : c.T < 16 ? 3 : 2; void ctx;
  if (cok < 0.98) { deve(c, cok, yuk); yeniYuk(c); kisi(c, 420, 716, { ...D1, dir: -1, armTo: [0.2, -0.62 - 0.02 * Math.sin(t * 2)], backTo: [0.05, -0.52] }); return; }
  if (bitti) { deve(c, 1, 0); yeniYuk(c); otur(c, 432, 744, { ...D2, yuk: 44, dir: -1, oturus: "dik", expr: "mutlu", tut: [[-0.13, -0.2], [0.1, -0.24], "rest", "rest"] }, 0.8); kisi(c, 372, 700, { ...D1, dir: -1, armTo: [0.2, -0.6], backTo: [-0.03, -0.495] }); return; }
  const y = 662, v = 0.476 * boy(y) * 0.62, [x, d, amp] = gez(c.T, 268, 372, v, 2.4), yakin = x < 300;
  if (amp < 0.06) kisi(c, x, y, { ...D2, ...(yakin ? { dir: -1, armTo: [0.24, -0.66 + 0.012 * Math.sin(t * 2)], backTo: [0.16, -0.62] } : { act: "bend", t: t * 0.4, dir: 1, armTo: [0.3, -0.36], backTo: [0.2, -0.42] }) }); else { if (d > 0 && !SAHNE.bos) agirDenk(c, x, y, boy(y) * 0.8, 1); kisi(c, x, y, { ...D2, act: d > 0 ? "carry" : "walk", yuk: d > 0 ? "cuval" : undefined, item: "#8a4a34", kare: 1, t: c.T * 0.62, dir: d }); }
  kisi(c, 196, 690, { ...D1, dir: 1, armTo: [0.17, -0.65 + 0.014 * Math.sin(t * 2.2)], backTo: [0.06, -0.655 - 0.012 * Math.sin(t * 2.2)], expr: "dusunceli" }); deve(c, 1, yuk); yeniYuk(c);
}

// ============================================================ ocak başı
function tente(c, x0 = 616, x1 = 926) {   // yağmurda ve karda gerilen kıl çadır bezi: arka direkler, sonra öndekiler ve bez
  const z = c.ctx, a = x0 + 32, b = x1 - 34, o = (x0 + x1) / 2, en = x1 - x0, dir = (x, y0, y1) => { cizgi(z, "#3a2616", 7, [x, y0], [x, y1]); cizgi(z, "#7a5430", 4, [x - 1, y0], [x - 1, y1]); };
  return { arka: () => { for (const x of [a, b]) dir(x, 664, 520); }, on: () => {
    for (const x of [x0 + 8, x1 - 8]) dir(x, 728, 556); z.fillStyle = dusey(z, 506, 566, "#6a5238", "#46341f"); z.beginPath(); z.moveTo(a, 512); z.quadraticCurveTo(o, 528, b, 512); z.lineTo(x1, 552); z.quadraticCurveTo(o + en * 0.24, 574, o, 562); z.quadraticCurveTo(o - en * 0.23, 576, x0, 552); z.closePath(); z.fill();
    for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7; z.strokeStyle = i % 2 ? "rgba(214,186,130,.5)" : "rgba(20,10,4,.3)"; z.lineWidth = i % 2 ? 3 : 1.4; z.beginPath(); z.moveTo(a + (b - a) * u, 512 + 9 * Math.sin(u * Math.PI)); z.lineTo(x0 + en * u, 553 + 11 * Math.sin(u * Math.PI)); z.stroke(); }
    if (c.s === "kis") { z.fillStyle = "#f3f6f9"; z.beginPath(); z.moveTo(a - 2, 511); z.quadraticCurveTo(o, 520, b + 2, 511); z.lineTo(b + 12, 526); z.quadraticCurveTo(o + en * 0.22, 536, o, 533); z.quadraticCurveTo(o - en * 0.22, 538, a - 10, 526); z.closePath(); z.fill(); }
  } };
}
function ates(c) {
  const { ctx, t } = c, { x, y } = OCAK; dongu(ctx, "hansac", 1, 0, x, y, [44, 66, 44, 12], z => sacayak(z, 0, 2, 46)); M.alev(ctx, x, y + 2, 17, t, { odun: false, isik: 3 }); M.kivilcimlar(ctx, x, y - 6, 16, t, 4); M.buhar(ctx, x, y - 40, 40, t, "ak", 0.45, 3); M.buhar(ctx, x + 4, y - 62, 92, t * 0.8, "tas", 0.62, 6); c.lamps.push([x, y - 12, 150]);
}
const SOL = [682, 717], ARKA = [770, 678], SAG = [858, 717];
// anlatan: eli ve yüzü anlattığına uyar; dinleyen şehzadenin yüzü de
const HB = [
  { el: q => [[-0.13, -0.2], [0.27, -0.57 + q * 0.02], "rest", "open"], yuz: "sogukkanli", ben: "dusunceli" },
  { el: q => [[0.0 + q * 0.012, -0.43], [0.1 - q * 0.012, -0.45], "open", "fist"], yuz: "gururlu", ben: "sakin" },
  { el: q => [[-0.13, -0.2], [0.22 + q * 0.07, -0.5], "rest", "open"], yuz: "uzgun", ben: "uzgun" },
  { el: () => [[-0.13, -0.2], [0.03, -0.41], "rest", "open"], yuz: "mutlu", ben: "mutlu" },
  { el: q => [[-0.27, -0.46 - q * 0.02], [0.27, -0.46 + q * 0.02], "open", "open"], yuz: "mutlu", ben: "saskin" },
  { el: q => [[-0.13, -0.2], [0.28, -0.46 + q * 0.02], "rest", "open"], yuz: "endiseli", ben: "endiseli" },
];
const ADSIZ = isEN ? ["", "Merchant", "", "Merchant", "", "Camel driver"] : ["", "Bursalı tüccar", "", "Tüccar", "", "Deveci"], AK = {};
const anlatan = no => ADSIZ[no] ? AK[no] ||= { ...gorunum(yabYuz(ADSIZ[no]), ""), kim: "?" } : { ...bak("kervanci"), kim: "kervanci" };
function ocakBasi(c) {
  const { ctx, t, T } = c, an = SEHIR.an, no = /^haber/.test(an) ? +an.slice(5) : -1, q = Math.sin(t * 1.7), ort = c.yagmur || c.s === "kis" ? tente(c) : null; if (ort) ort.arka();
  if (no >= 0) {
    const h = HB[no], sp = Math.sin(t * 0.7) > -0.5; otur(c, ...ARKA, { ...D3, sade: undefined, dir: 0, oturus: "bagdas", expr: ["dusunceli", "sakin", "uzgun", "mutlu", "saskin", "endiseli"][no], el: "diz", kal: true }); ates(c);
    otur(c, ...SOL, { ...anlatan(no), dir: 1, oturus: "bagdas", say: sp, talk: sp, expr: h.yuz, tut: h.el(q) }); otur(c, ...SAG, { ...ben(), dir: -1, say: false, oturus: "bagdas", expr: h.ben, el: "diz" }); if (ort) ort.on(); duman(c, an, SAHNE.bos ? [700, SEHIR.yatay ? 646 : 566] : [SAHNE.kim ? 806 : 770, 490]); return;
  }
  const f = /^fikra/.test(an), sp = !SEHIR.an && t % 44 < 22 ? speaker(t, 2) : -1; if (f) { ates(c); if (ort) ort.on(); return; }   // herkes dervişin başında
  otur(c, ...ARKA, { ...bak("kervanci"), kim: "kervanci", dir: 0, oturus: "bagdas", expr: "sakin", tut: [[-0.13, -0.2], [0.1, -0.36 + 0.02 * q], "rest", "fist"] }); ates(c); { const s = boy(ARKA[1]) * 0.82; if (!SAHNE.bos && SAHNE.kim !== "kervanci") cizgi(ctx, "#8a5a30", 3, [ARKA[0] + s * 0.1, ARKA[1] - s * 0.36 + s * 0.02 * q], [OCAK.x + 7, OCAK.y - 36]); }   // kepçeyle kazanı karıştırır
  otur(c, ...SOL, { ...halktan(4, t), dir: 1, oturus: "bagdas", say: sp === 0, talk: sp === 0, expr: "sakin", tut: [[-0.13, -0.2], [0.2, -0.42 + 0.02 * q], "rest", "open"] }); otur(c, ...SAG, { ...halktan(10, t + 2), dir: -1, oturus: "bagdas", say: sp === 1, talk: sp === 1, expr: "mutlu", tut: [[-0.03, -0.41], [0.13, -0.2], "open", "rest"] }); if (ort) ort.on();
  if (sp >= -1 && !SEHIR.an && t % 44 < 22 && !SAHNE.bos) c.talk.push([HAN_TALK, [SOL[0], SOL[1] - 118], [SAG[0], SAG[1] - 118], 2]); void T;
}
function duman(c, ad, [x, y]) {   // ocağın dumanı açılır, içinde anlatılan görünür
  const a = yum((c.T - 1.1) / 1.3); if (a <= 0) return; const { ctx, t } = c, f = /^fikra/.test(ad), X = f ? 990 : OCAK.x, Y = f ? 566 : 640, k = 1; if (!SAHNE.bos) for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4, r = 7 + u * 13, px = ara(X, x, u) + Math.sin(t * 0.9 + i) * 3, py = ara(Y, y, u); const g = ctx.createRadialGradient(px, py, 1, px, py, r); g.addColorStop(0, `rgba(252,247,236,${0.8 * a})`); g.addColorStop(1, "rgba(240,232,214,0)"); ctx.fillStyle = g; ctx.fillRect(px - r, py - r, r * 2, r * 2); }
  hikaye(ctx, ad, x, y + Math.sin(t * 0.8) * 1.6, k * (0.86 + 0.14 * a), a, t);
}

// ============================================================ seyyah derviş: post üstünde, asası yanında
const DV = [1010, 694];
const post = c => dongu(c.ctx, "hanpost", 1, 0, DV[0], DV[1], [84, 24, 84, 20], z => { oval(z, "rgba(30,16,8,.3)", 0, 5, 72, 12); z.fillStyle = dusey(z, -12, 14, "#f1e8d2", "#c8b890"); z.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU, r = 1 + 0.07 * Math.sin(a * 11) + (Math.abs(Math.cos(a)) > 0.86 ? 0.12 : 0); z.lineTo(Math.cos(a) * 66 * r, Math.sin(a) * 12 * r + 1); } z.fill(); for (let i = 0; i < 40; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / 40); cizgi(z, i % 2 ? "rgba(255,252,240,.7)" : "rgba(150,128,90,.35)", 1.4, [Math.cos(a) * 60 * r, Math.sin(a) * 10 * r], [Math.cos(a) * 60 * r + 4, Math.sin(a) * 10 * r + 2.4]); } });
const asa = c => { if (SAHNE.bos || SAHNE.kim === "dervis") { cizgi(c.ctx, "#4a3018", 6, [DV[0] + 62, DV[1] + 8], [DV[0] - 30, DV[1] + 16]); cizgi(c.ctx, "#8a6236", 3, [DV[0] + 62, DV[1] + 7], [DV[0] - 30, DV[1] + 15]); return; } cizgi(c.ctx, "#4a3018", 6, [DV[0] + 52, DV[1] + 10], [DV[0] + 40, DV[1] - 118]); cizgi(c.ctx, "#8a6236", 3, [DV[0] + 51, DV[1] + 9], [DV[0] + 39, DV[1] - 117]); oval(c.ctx, "#8a6236", DV[0] + 39, DV[1] - 119, 5, 5); };
const cocuk = (c, x, y, o = {}) => kisi(c, x, y, { cocuk: true, sade: true, beard: null, biyik: null, k: 0.64, ...o });
function dervis(c) {
  const ort = c.yagmur || c.s === "kis" ? tente(c, 934, 1190) : null; if (ort) ort.arka(); dervisBasi(c); if (ort) ort.on();
}
function dervisBasi(c) {
  const { t } = c, an = SEHIR.an, no = /^fikra/.test(an) ? +an.slice(5) : -1, uyur = no < 0 && flag("sehir_fikra"), L = { ...bak("dervis"), kim: "dervis" }, q = Math.sin(t * 1.5); post(c); asa(c);
  if (no < 0) {
    otur(c, ...DV, { ...L, dir: -1, oturus: "bagdas", expr: uyur ? "uyku" : "sakin", el: uyur ? "kavus" : "tesbih" });
    if (!uyur && !SEHIR.an) { cocuk(c, 926, 706, { robe: "#3f6a7a", hat: "takke", hatColor: "#b8402a", seed: 41, dir: 1, ...KAVUS, look: 0.6 }); }
    if (uyur && !SAHNE.bos) for (let i = 0; i < 3; i++) { const u = (t * 0.3 + i / 3) % 1; c.ctx.globalAlpha = Math.sin(u * Math.PI) * 0.8; c.ctx.fillStyle = "#4a3a28"; c.ctx.font = `700 ${12 + u * 12}px "Cormorant Garamond", Georgia, serif`; c.ctx.fillText("z", DV[0] - 34 - u * 26, DV[1] - 116 - u * 40); c.ctx.globalAlpha = 1; } return;
  }
  // çevresi dolu: hikâye bitince herkes güler, dervişin yalnız gözleri güler
  const gul = !SAHNE.bos && c.T > 5, G = gul ? "mutlu" : "saskin", s = (x, y, i, d, o) => otur(c, x, y, { ...halktan(i, t + i), dir: d, oturus: "bagdas", expr: G, say: gul && Math.sin(t * 3 + i) > -0.2, ...o });
  s(948, 674, 7, 1, { tut: gul ? [[-0.13, -0.2], [0.03, -0.41], "rest", "open"] : undefined, el: "diz", kal: false }); s(1092, 706, 1, -1, { tut: gul ? [[-0.19, -0.47 + 0.02 * q], [0.13, -0.2], "open", "rest"] : undefined, el: "diz" });
  otur(c, ...DV, { ...L, dir: -1, oturus: "bagdas", expr: "sogukkanli", say: !gul && q > -0.5, talk: !gul, tut: [[-0.25, [-0.52, -0.42, -0.5, -0.38, -0.46][no] + q * 0.02], [0.13, -0.2], "open", "rest"] });
  otur(c, 890, 716, { ...ben(), dir: 1, say: false, oturus: "bagdas", expr: gul ? "mutlu" : "sakin", el: "diz" }); sirt(c.ctx, 1156, 764, halktan(8, 0));
  c.duman = () => duman(c, an, SAHNE.bos ? [892, SEHIR.yatay ? 646 : 566] : SAHNE.kim ? [940, 490] : SEHIR.yatay ? [716, 652] : [880, 490]);
}

// ============================================================ şehzade: muhafızıyla gelir; yük indirir; inatçı deveyi kaldırır
function muhafiz(c, x, y, d, act, n, o = {}) { const s = boy(y); kisi(c, x, y, { ...bak("muhafiz"), act, dir: d, seed: 5 + n * 3, rank: undefined, sade: true, kim: undefined, ...(act === "stand" ? n % 2 ? { armTo: [0.1, -0.49] } : KAVUS : {}), ...o }); if (!SAHNE.bos) kilic(c.ctx, x - d * s * 0.05, y - s * 0.485, d > 0 ? 2.55 : 0.59, s * 0.4, true); }
function heyet(c, X, o = {}) {
  if (MEWALK.on || c.o.meWalk || SAHNE.bos) return; const y = o.y || 756, s = boy(y), yol = Math.max(0, (o.yol ?? 170) - 0.476 * s * c.T), yur = yol > 0.5, act = yur ? "walk" : "stand", x = X - yol, uy = SEHIR.an === "uyari"; if (uy) { if (SAHNE.kim !== "muhafiz") muhafiz(c, x - 86, y - 4, 1, "stand", 2, { say: Math.sin(c.t * 2) > -0.6, ...GOGUS, expr: "endiseli" }); kisi(c, x, y, { ...ben(), dir: -1, look: 0.7, ...KAVUS }); return; }
  muhafiz(c, x - 98, y - 10, 1, act, 2); kisi(c, x, y, { ...ben(), act, dir: 1, look: yur ? undefined : 0.5, ...(yur ? {} : KAVUS) });
}
const AN = {
  // ağır denk: sırtında titreyerek taşır, yere bırakır, alnını siler; deveciler "Yiğidim!" der
  yuk0(c) {
    const { ctx, t, T } = c, u = T % 11, y = 744, s = boy(y), x0 = 268, x1 = 430, git = k01((u - 1) / 4.6), x = u < 5.6 ? ara(x0, x1, git) : u < 8.6 ? x1 : ara(x1, x0, k01((u - 8.6) / 1.9)), tit = u > 1 && u < 5.6 ? Math.sin(t * 34) * 1.1 : 0, saskin = T < 3.4, bagir = !saskin && u > 2.6 && u < 9;
    deve(c, 1, T < 6 ? 3 : 2); yeniYuk(c); if (T > 5.9) denk(ctx, 462, 752, 66, 46, "#8a4a34", 3);
    kisi(c, 150, 734, { ...D1, dir: 1, expr: saskin ? "saskin" : "mutlu", say: bagir && Math.sin(t * 5) > 0, ...(saskin ? { armTo: [0.02, -0.665], backTo: [-0.03, -0.495] } : { armTo: elKaldir(t, 0), backTo: [-0.03, -0.495] }) });
    kisi(c, 566, 742, { ...D2, dir: -1, expr: saskin ? "saskin" : "mutlu", say: bagir && Math.sin(t * 5 + 2) > 0, ...(saskin ? GOGUS : alkis(t, 1)) }); muhafiz(c, 640, 728, -1, "stand", 1, { expr: "saskin" });
    if (SAHNE.bos) return; if (u < 1) kisi(c, x0, y, { ...ben(), arka: true, armTo: [0.13, -0.8], backTo: [-0.13, -0.8] });
    else if (u < 5.6) { agirDenk(c, x + tit, y, s, 1); person(ctx, x + tit, y + Math.abs(tit) * 0.4, s, { ...ben(), act: "carry", yuk: "cuval", item: "#8a4a34", t: (x - x0) / (0.476 * s), dir: 1, expr: "endiseli" }); }
    else if (u < 6.5) kisi(c, x, y, { ...ben(), act: "bend", t: 0, dir: 1, armTo: [0.32, -0.34], backTo: [0.22, -0.4] }); else if (u < 8.6) kisi(c, x, y, { ...ben(), dir: 1, sil: "ter", expr: "mutlu" }); else person(ctx, x, y, s, { ...ben(), act: "walk", t: (x1 - x) / (0.476 * s), dir: -1 });
    if (bagir) c.talk.push([[[_t("Yiğidim!"), _t("Aslan şehzadem!")]], [150, 734 - boy(734) * 1.06], [566, 742 - boy(742) * 1.06], 0]);
  },
  // çöküp kalmış deve: şehzade başını okşar, yularını yavaşça çeker, deve homurdanarak kalkar
  yuk1(c) {
    const { ctx, t, T } = c, kalk = yum((T - 5) / 3.6), cok = 1 - kalk, y = 742, s = boy(y), bitti = T > 8.8; const [bx, by] = deve(c, cok, 3); yeniYuk(c);
    kisi(c, 128, 736, { ...D1, dir: 1, expr: bitti ? "mutlu" : "saskin", ...(bitti ? alkis(t, 0) : T < 4 ? { armTo: [0.28, -0.6 + 0.03 * Math.sin(t * 3)], backTo: [0.2, -0.56], expr: "ofkeli" } : { armTo: [0.02, -0.665], backTo: [-0.03, -0.495] }) });
    kisi(c, 596, 722, { ...D2, dir: -1, expr: bitti ? "mutlu" : "saskin", ...(bitti ? alkis(t, 1) : KAVUS) }); kisi(c, 662, 734, { ...halktan(10, t), dir: -1, expr: bitti ? "mutlu" : "dusunceli", ...(bitti ? alkis(t, 2) : KAVUS) }); muhafiz(c, 528, 726, -1, "stand", 1);
    if (SAHNE.bos) return; const X = bx + s * 0.36, oks = T < 4.4, el = oks ? [(X - bx - 8) / s, (by - y) / s - 0.03 + 0.02 * Math.sin(t * 2.2)] : [0.28, -0.58 - kalk * 0.12], H = [X - s * el[0], y + s * el[1]]; ctx.strokeStyle = "#7a1f22"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx - 13, by + 5); ctx.quadraticCurveTo((bx + H[0]) / 2, Math.max(by, H[1]) + (oks ? 34 : 10), oks ? X - s * 0.16 : H[0], oks ? y - s * 0.5 : H[1]); ctx.stroke();
    kisi(c, X, y, { ...ben(), dir: -1, expr: bitti ? "mutlu" : "sakin", armTo: el, frontPose: oks ? "open" : "fist", backTo: [0.16, -0.5] }); if (kalk > 0.05 && T < 9.6) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3) % 1; oval(ctx, `rgba(250,246,236,${0.5 * (1 - u)})`, bx + 8 + u * 20, by + 4 - u * 8, 4 + u * 8, 3 + u * 5); }
    if (bitti) c.talk.push([[[_t("Dilinden anlıyor!"), _t("Aferin, şehzadem!")]], [596, 722 - boy(722) * 1.06], [128, 736 - boy(736) * 1.06], 0]);
  },
};

// ============================================================ gece: bekçi, kandiller, uyuyan develer
function gece(c) {
  const { ctx, t } = c, y = 740, s = boy(y), v = 0.476 * s * 0.6, L = 520, u = ((t * v) % (2 * L) + 2 * L) % (2 * L), d = u < L ? 1 : -1, x = 460 + (u < L ? u : 2 * L - u); deve(c, 1, 0); yeniYuk(c); ates(c); kisi(c, x, y, { act: "carry", kare: 1, t: t * 0.6, dir: d, robe: "#4a4034", hat: "takke", hatColor: "#6a2f26", beard: "#8a8078", seed: 77, yuk: "fener", sade: true, kilik: "aba" }); if (!SAHNE.bos) c.lamps.push([x + d * s * 0.19, y - s * 0.42, 110]); void ctx;
}
export function hancilar(c, yk) {
  const { ctx, t } = c, an = SEHIR.an, yurur = MEWALK.on || c.o.meWalk; c.yk = yk;
  if (c.day < 0.45) for (let i = 0; i < 6; i++) { const X = GOZ[i] + 74; if (i < 5) M.kandil(ctx, X, 452, 7, t, 409); M.kandil(ctx, X, 262, 6, t, 217); c.lamps.push([X, 455, 92], [X, 264, 70]); }
  revakta(c); if (yk !== "dervis") yigin(c); if (!c.awake && !yurur && !an) { gece(c); return; }
  if (yk === "ocak") { ocakBasi(c); return; } if (yk === "deve") { AN[an](c); return; } if (yk === "dervis") { ocakBasi(c); dervis(c); if (c.duman) c.duman(); return; }
  if (c.s !== "kis" && !c.yagmur) for (let i = 0; i < 5; i++) serce(ctx, 566 + i * 23 + Math.sin(t * 0.5 + i) * 4, 664 + (i * 37) % 17, 0.8, t * (i % 2 ? 1.3 : 0.7) + i, { dir: i % 2 ? 1 : -1 });
  ocakBasi(c); dervis(c); if (c.duman) c.duman(); const f = !yurur && AN[an]; if (f) f(c); else { yukIner(c); if (!yurur && !/^(haber|fikra)/.test(an)) heyet(c, 566, an === "uyari" ? { yol: 0 } : {}); }
}
