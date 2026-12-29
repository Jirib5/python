// Sarayın dört avlusu (2.15): bütün saray tek resme sığdırılmaz; her avluda en çok altı büyük yapı durur, altında adı ve ne işe yaradığı yazar.
//  Sekmeye dokun ya da parmağınla yana kaydır: avlu değişir. Bir kez dokun: yapı seçilir. Seçiliye dokun: içeri girilir.
//  Yapıların resmi yapiart.js'ten, duran arka plan (gök, ufuk, revak, çimen, taş yol, su) avluzemin.js'ten, gemiler gemi.js'ten gelir.
import { _t } from "./i18n.js";
import { HALLS, osmFlag, smoke, rider, crane, ayGecisi } from "./sarayview.js";
import { tugCiz } from "./cadirart.js";
import { yapiResim } from "./yapiart.js";
import { avluZemin, olcuZemin } from "./avluzemin.js";
import { kadirga, kalyon, kayik } from "./gemi.js";
import { banner } from "./worldmap.js";
import { person } from "./life.js";
import { halkYuru } from "./sarayhalki.js";
import { simgeCiz, simgeSvg } from "./simge.js";
import { azHareket, has, k01 } from "./canli.js";

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), esc = s => String(s).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
// arka: arkadaki sıra, on: öndeki sıra
export const AVLU = [
  { id: "divan", sm: "divan", ad: () => _t("Divan Avlusu"), arka: ["matbah", "adalet", "defter"], on: ["hazine", "divan", "selam"] },
  { id: "ic", sm: "tac", ad: () => _t("İç Saray"), arka: ["enderun", "arz", "nakkas"], on: ["harem", "saadet", "hasoda"] },
  { id: "dis", sm: "kalkan", ad: () => _t("Dış Avlu"), arka: ["hassa", "darphane"], on: ["cebehane", "humayun", "ocak"] },
  { id: "halic", sm: "gemi", ad: () => _t("Haliç Kıyısı"), arka: ["rasat", "imar"], on: ["tersane", "yali"] },
];
// yapının tek bakışta anlaşılan işi: simge ve birkaç kelime
const IS = {
  tersane: ["gemi", () => _t("Gemi yap")], arz: ["mektup", () => _t("Yabancı ülkeler")], enderun: ["kitap", () => _t("Genç yetiştir")], harem: ["lale", () => _t("Ailen")], saadet: ["hediye", () => _t("Elçi kabul et")], adalet: ["terazi", () => _t("Halkı dinle")],
  divan: ["divan", () => _t("Vezirlerle toplan")], hazine: ["kese", () => _t("Para ve vergi")], matbah: ["kazan", () => _t("Yemek ve ambar")], selam: ["kilic", () => _t("Ordularını gör")], cebehane: ["kalkan", () => _t("Silah geliştir")], ocak: ["ok", () => _t("Yeniçeriler")],
  hassa: ["cami", () => _t("Büyük yapılar")], humayun: ["goz", () => _t("Casus ve ticaret")], hasoda: ["tac", () => _t("Tahtın ve odan")], imar: ["cekic", () => _t("Şehir kur")], darphane: ["sandik", () => _t("Para bas")], defter: ["kalem", () => _t("Toprak kayıtları")],
  yali: ["fener", () => _t("Boğaz'ı koru")], nakkas: ["firca", () => _t("Resim ve kitap")], rasat: ["yildiz", () => _t("Yıldızlara bak")],
};
export const isAdi = id => IS[id] ? IS[id][1]() : "";
export const avluNo = id => Math.max(0, AVLU.findIndex(a => a.arka.includes(id) || a.on.includes(id)));

// ------------------------------------------------------------ görünüm: yakınlaşma ve avlular arası kayma
const Y = { z: 1, x: 0, y: 0, w: 1, h: 1, git: null, hiz: null, el: 0, son: 0 }, EN = 3, A = { i: 0, pos: 0, kay: 0, kutu: [], ilk: true, kilit: new Set() };
const sinir = () => { Y.z = clamp(Y.z, 1, EN); Y.x = Math.min(0, Math.max(Y.w * (1 - Y.z), Y.x)); Y.y = Math.min(0, Math.max(Y.h * (1 - Y.z), Y.y)); };
export const yakOran = () => Y.git ? Y.git.z : Y.z;
export function yakinlas(kat, px = Y.w / 2, py = Y.h / 2, yumusak = false) {
  const g = yumusak && Y.git ? Y.git : Y, z = clamp(g.z * kat, 1, EN), k = z / g.z, N = { z, x: px - (px - g.x) * k, y: py - (py - g.y) * k }; Y.hiz = null; Y.el = performance.now();
  if (yumusak) Y.git = N; else { Y.git = null; Object.assign(Y, N); sinir(); }
}
export function yakKaydir(dx, dy) { Y.git = null; Y.hiz = null; Y.el = performance.now(); if (Y.z < 1.02) { A.kay += dx; return; } Y.x += dx; Y.y += dy; sinir(); }
export function yakSavur(vx, vy) { if (Y.z > 1.01 && Math.hypot(vx, vy) > 80) Y.hiz = [vx, vy]; }
export function yakDur() { Y.git = null; Y.hiz = null; }
export function yakOdak() { if (Y.z > 1.02) Y.git = { z: 1, x: 0, y: 0 }; }
// parmak kalkınca: yeterince kaydıysa yandaki avlunun ilk açık yapısını döndürür
export function avluBirak(vx = 0) {
  const k = A.kay; if (!k) return null; const y = Math.abs(k) > Y.w * 0.2 || (Math.abs(k) > 24 && Math.abs(vx) > 420) ? -Math.sign(k) : 0, i = clamp(A.i + y, 0, AVLU.length - 1); A.pos = A.i - k / Y.w; A.kay = 0; return i === A.i ? null : avluIlk(i, A.kilit);
}
export const avluIlk = i => AVLU[i].on[1] || AVLU[i].on[0];
function adim(sec) {
  const now = performance.now(), dt = Math.min(0.05, (now - Y.son) / 1000); Y.son = now; A.i = avluNo(sec); if (A.ilk || azHareket()) { A.pos = A.i; A.ilk = false; } if (!A.kay) { A.pos += (A.i - A.pos) * (1 - Math.exp(-dt * 9)); if (Math.abs(A.i - A.pos) < 0.002) A.pos = A.i; }
  if (Y.git) { const G = Y.git, k = 1 - Math.exp(-dt * 11); for (const q of ["z", "x", "y"]) Y[q] += (G[q] - Y[q]) * k; if (Math.abs(G.z - Y.z) < 0.004 && Math.abs(G.x - Y.x) + Math.abs(G.y - Y.y) < 1) { Object.assign(Y, G); Y.git = null; } }
  else if (Y.hiz) { const v = Y.hiz, f = Math.exp(-dt * 4.5); Y.x += v[0] * dt; Y.y += v[1] * dt; v[0] *= f; v[1] *= f; if (Math.hypot(v[0], v[1]) < 12) Y.hiz = null; } sinir();
}
export const avluIci = (sx, sy) => icine(sx, sy);
const icine = (sx, sy) => [(sx - Y.x) / Y.z, (sy - Y.y) / Y.z];
export function hallAt(sx, sy) { const [x, y] = icine(sx, sy), k = A.kutu.find(k => x >= k.x && x < k.x + k.w && y >= k.y && y < k.y + k.h); return k ? HALLS.find(h => h.id === k.id) : null; }
export function hallCenter(id) { const k = A.kutu.find(k => k.id === id); return k ? [(k.x + k.w / 2) * Y.z + Y.x, (k.f - k.b * 0.45) * Y.z + Y.y] : null; }
// gece ışıkları için: ekrandaki yapıların yeri
export const yapiYerleri = () => Math.abs(A.pos - A.i) > 0.01 ? [] : A.kutu.filter(k => k.r2).map(k => ({ id: k.id, kapali: A.kilit.has(k.id), x: (k.x + k.w / 2) * Y.z + Y.x, y: k.f * Y.z + Y.y, w: k.im[0] * Y.z, h: k.im[1] * Y.z, isik: isikKat(k.r2), ix: k.yer[0] * Y.z + Y.x, iy: k.yer[1] * Y.z + Y.y, iw: k.yer[2] * Y.z, ih: k.yer[3] * Y.z }));
const GECE = new WeakMap();   // yanan pencereler: yapının gerçek pencerelerinin üçte ikisi, çevresinde sıcak ışık
function isikKat(r) {
  let v = GECE.get(r); if (v) return v; v = document.createElement("canvas"); v.width = r.cv.width; v.height = r.cv.height; const x = v.getContext("2d");
  r.pen.forEach((p, i) => { if (has(i * 7 + r.pen.length) < 0.32) return; const X = r.ox + p[0] * r.w, Y2 = r.oy + p[1] * r.h, W = Math.max(p[2] * r.w, 1.6), H = Math.max(p[3] * r.h, 2.4), q = Math.max(W, H) * 1.9, g = x.createRadialGradient(X, Y2, 0, X, Y2, q); g.addColorStop(0, "rgba(255,186,90,.6)"); g.addColorStop(1, "rgba(255,150,50,0)"); x.fillStyle = g; x.fillRect(X - q, Y2 - q, q * 2, q * 2); x.fillStyle = "rgba(255,226,150,.92)"; x.fillRect(X - W * 0.4, Y2 - H * 0.42, W * 0.8, H * 0.84); });
  GECE.set(r, v); return v;
}
export const sokak = () => ({ y: A.sokak * Y.z + Y.y, w: Y.w, boy: A.kisi * Y.z });

// ------------------------------------------------------------ yerleşim
// iki sıra; her yapı kendi hücresinin ortasında, altında levhası. f: taban çizgisi, e/b: resmin sığacağı en ve boy
function dizi(a, w, h) {
  const fs = clamp(Math.min(w / 40, h / 23), 11.5, 16), lv = fs * 2.75, ust = Math.max(10, h * 0.06), sat = (h - ust) / 2, L = []; A.fs = fs; A.kisi = clamp(h * 0.073, 19, 36);
  [a.arka, a.on].forEach((S, r) => { const n = S.length, cw = w / n; S.forEach((id, i) => { const y = ust + r * sat, f = y + sat - lv - 5; L.push({ id, r, x: i * cw, y: r ? y : 0, w: cw, h: r ? sat : sat + ust, f, e: Math.min(cw * 0.86, sat * 1.75), b: sat - lv - 12, lv }); }); });
  A.sokak = ust + sat + (sat - lv) - 5; return L;
}

// ------------------------------------------------------------ arka plan: her avlu, mevsim ve ölçek için bir kez boyanır (avluzemin.js)
const ARKA = new Map();
function arka(a, S, w, h, PD, q) {
  const key = [a.id, S, w | 0, h | 0, q.toFixed(2), Object.keys(PD).join()].join("|"); let v = ARKA.get(key); if (v) { ARKA.delete(key); ARKA.set(key, v); return v; } if (ARKA.size > 5) ARKA.delete(ARKA.keys().next().value);
  v = document.createElement("canvas"); v.width = Math.ceil(w * q); v.height = Math.ceil(h * q); const c = v.getContext("2d"); c.scale(q, q); avluZemin(c, a, S, w, h, PD, dizi(a, w, h)); ARKA.set(key, v); return v;
}

const suBoyu = (L, h) => Math.min(h - 6, L[L.length - 1].f + L[0].lv * 0.86);   // öndeki suyun kayık çizgisi (Haliç)
// bir avlunun duran resmi iki katta: arka plan ve yapılar. "Sarayın anları" defteri bunun bir köşesini gösterir (avluan.js)
export function avluResim(id, w, h) {
  const a = AVLU.find(x => x.id === id), fs = A.fs, kisi = A.kisi, sk = A.sokak, L = dizi(a, w, h), Z = olcuZemin(a, h, L), q = 2, on = document.createElement("canvas"); on.width = w * q; on.height = h * q; const c = on.getContext("2d"); c.scale(q, q);
  for (const k of L) { const r = yapiResim(k.id, k.e * q, k.b * q, { S: "yaz", PD: {}, dr: {} }); k.im = [r.w / q, r.h / q]; c.drawImage(r.cv, k.x + k.w / 2 - (r.w / 2 + r.ox) / q, k.f - (r.h + r.oy) / q, r.cv.width / q, r.cv.height / q); }
  const W = { w, h, L, boy: A.kisi, fs: A.fs, deniz: [Z.ys, Z.zy], su: suBoyu(L, h) }; A.fs = fs; A.kisi = kisi; A.sokak = sk; return { arka: arka(a, "yaz", w, h, {}, q), on, W };
}

// ------------------------------------------------------------ sahne
const LOS = new WeakMap(), los = r => { let v = LOS.get(r); if (!v) { v = document.createElement("canvas"); v.width = r.cv.width; v.height = r.cv.height; const x = v.getContext("2d"); x.drawImage(r.cv, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(48,46,78,.5)"; x.fillRect(0, 0, v.width, v.height); LOS.set(r, v); } return v; };
// seçili yapının çevresini saran altın ışık: yapının kendi biçiminden
const HALE = new WeakMap(), hale = (r, renk) => { let v = HALE.get(r) || {}; if (v[renk]) return v[renk]; const m = Math.ceil(r.h * 0.2), cv = document.createElement("canvas"); cv.width = r.cv.width + m * 2; cv.height = r.cv.height + m * 2; const x = cv.getContext("2d"); x.shadowColor = renk; x.shadowOffsetX = 4000; for (const b of [0.03, 0.03, 0.07, 0.16]) { x.shadowBlur = r.h * b; x.drawImage(r.cv, m - 4000, m); } cv.pay = m; v[renk] = cv; HALE.set(r, v); return cv; };
// kızakta yapılan gemi: omurga ve kaburgalar, iş ilerledikçe yükselir
function kaburga(c, x, y, s, k) { const H = s * (0.3 + 0.7 * k); c.lineCap = "round"; for (const [d, r] of [[0.8, "#8a5a2c"], [0, "#d0a060"]]) { c.strokeStyle = r; c.lineWidth = Math.max(1, s * 0.07); c.beginPath(); for (const e of [0.34, 0.62, 0.9]) { const e2 = e * s * 0.62; c.moveTo(x - e2 + d, y - H * (0.4 + e * 0.6)); c.quadraticCurveTo(x - e2 * 0.8 + d, y - H * 0.1, x + d, y - 1); c.quadraticCurveTo(x + e2 * 0.8 + d, y - H * 0.1, x + e2 + d, y - H * (0.4 + e * 0.6)); } c.moveTo(x + d, y); c.lineTo(x + d, y - H * 1.08); c.stroke(); } }
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const YAZI = "Spectral, Georgia, serif";
// levha: simge, ad, altında işi; seçiliyse altın
function levha(c, k, w, o, kp, sec) {
  const Ha = HALLS.find(x => x.id === k.id), fs = A.fs, alt = kp ? k.yap ? _t("Yapılıyor") : _t("Kurulabilir") : isAdi(k.id); let f1 = fs, f2 = Math.max(10.5, fs * 0.82); const en = k.w - 6; let ic = fs * 1.9;
  c.font = `700 ${f1}px ${YAZI}`; let w1 = c.measureText(Ha.n()).width; c.font = `600 ${f2}px ${YAZI}`; let w2 = c.measureText(alt).width; let yer = en - ic - 14; const dar = Math.max(w1, w2) * 0.86 > yer; if (dar) { ic = 0; yer = en - 8; } if (w1 > yer) { f1 *= yer / w1; w1 = yer; } if (w2 > yer) { f2 *= yer / w2; w2 = yer; }
  const lw = ic + Math.max(w1, w2) + (dar ? 8 : 14), tx = dar ? 4 : ic + 7, lh = k.lv - 2, x = clamp(k.x + k.w / 2 - lw / 2, 3, w - lw - 3), y = k.f + 5;
  c.fillStyle = sec ? "#f0c868" : kp ? "rgba(38,28,44,.9)" : "rgba(44,10,18,.94)"; rr(c, x, y, lw, lh, 9); c.fill(); c.strokeStyle = sec ? "#fff0c0" : kp ? "#8a7a90" : "#d8a848"; c.lineWidth = 1.4; c.stroke();
  const kl = sec ? "#3a0c12" : kp ? "#b8aec0" : "#ffe9b0"; if (sec && !dar) { c.fillStyle = "#5a1420"; c.beginPath(); c.arc(x + ic / 2 + 3, y + lh / 2, ic * 0.46, 0, TAU); c.fill(); } if (!dar) simgeCiz(c, kp ? "cekic" : IS[k.id][0], x + ic / 2 + 3, y + lh / 2, ic * (sec ? 0.62 : 0.78), kp ? "#d8cce0" : "#ffe9b0");
  c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = kl; c.font = `700 ${f1}px ${YAZI}`; c.fillText(Ha.n(), x + tx, y + lh * 0.32); c.font = `600 ${f2}px ${YAZI}`; c.fillStyle = sec ? "#5a1420" : kp ? "#a89cb4" : "#eebf6a"; c.fillText(alt, x + tx, y + lh * 0.73);
}
function uyariCiz(c, k, B, t) {
  const f = A.fs * 0.86, y = Math.max(k.f - k.b - 1, 15), x0 = k.x + k.w / 2; c.font = `700 ${f}px ${YAZI}`; const l = B.l || "", tw = Math.min(k.w - f * 2.6, c.measureText(l).width), W = f * 1.9 + (l ? tw + f * 0.7 : 0), hh = f * 1.8, x = x0 - W / 2, z = 1 + 0.05 * Math.sin(t * 4);
  c.fillStyle = "rgba(30,6,10,.95)"; rr(c, x, y - hh / 2, W, hh, hh / 2); c.fill(); c.strokeStyle = B.c || "#e0a040"; c.lineWidth = 1.5; c.stroke(); c.fillStyle = B.c || "#c0392b"; c.beginPath(); c.arc(x + hh / 2, y, hh * 0.36 * z, 0, TAU); c.fill(); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(B.t, x + hh / 2, y + 0.5); if (l) { c.textAlign = "left"; c.fillStyle = "#ffe9bc"; c.fillText(l, x + hh + 1, y + 0.5, tw); }
}
function tablo(c, a, w, h, o, L, ac) {
  const { t } = o, S = o.season || "yaz", P = o.pad || {}, PD = P.done || {}, PW = P.work || [], DR = o.dr || {}, q = Math.min(2, window.devicePixelRatio || 1) * (Y.z > 1.25 ? 1.8 : 1), boy = A.kisi, kis = S === "kis", Z = olcuZemin(a, h, L), uf = Z.zy - Z.hh;
  c.drawImage(arka(a, S, w, h, PD, q), 0, 0, w, h);
  const W = { w, h, L, boy, fs: A.fs, deniz: [Z.ys, Z.zy], su: suBoyu(L, h) }, anlar = ac && o.an && !A.kay && Math.abs(A.pos - A.i) < 0.01; let an = "";
  if (a.id === "halic") {   // donanma karşı kıyının önünde, dalga pırıltısı
    const n = Math.min(6, Math.ceil((o.ships || 0) / 25)), F = P.fmix || {}, sy = i => Z.ys + (Z.zy - Z.ys) * (0.3 + (i % 3) * 0.24); for (const i of [0, 3, 1, 4, 2, 5]) { if (i >= n) continue; const u = (t * 0.006 * (1 + i * 0.13) + i / n) % 1, d = i % 2 ? -1 : 1, x = d > 0 ? -40 + u * (w + 80) : w + 40 - u * (w + 80), s = L[0].b * (0.26 + (i % 3) * 0.08); (F.kal || 0) > 0.05 && i % 3 === 0 ? kalyon(c, x, sy(i), s, t, d) : kadirga(c, x, sy(i), s, t + i, d); }
    c.strokeStyle = "rgba(255,255,255,.34)"; c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 18; i++) { const x = (has(i) * w + t * 6) % (w + 40) - 20, u = has(i + 3), y = i % 2 ? Z.ys + 3 + u * (Z.zy - Z.ys - 6) : h - 2 - u * L[L.length - 1].lv * 0.5; c.moveTo(x, y); c.lineTo(x + 6 + u * 7, y); } c.stroke();
  }
  if (anlar) an = o.an(c, t, { ...W, arka: 1 }, a.id);   // denizdeki yunuslar yapıların ardından geçer
  // gökte kuş
  c.strokeStyle = kis ? "rgba(90,104,124,.7)" : "rgba(70,84,100,.75)"; c.lineWidth = 1.1; for (let i = 0; i < 4; i++) { const x = (t * (9 + i * 3) + i * 170) % (w + 60) - 30, y = 9 + i * 5 + Math.sin(t * 0.9 + i) * 3, f = Math.sin(t * 6 + i * 2) * 2.2, s = 3.6 + (i % 2); c.beginPath(); c.moveTo(x - s, y - f - 1); c.quadraticCurveTo(x - s * 0.4, y - 1.6, x, y); c.quadraticCurveTo(x + s * 0.4, y - 1.6, x + s, y - f - 1); c.stroke(); }
  if (o.nizam != null && o.nizam < 35 && a.id === "dis") { smoke(c, w * 0.22, uf - 4, 6, t, "rgba(70,60,55,A)"); smoke(c, w * 0.72, uf - 4, 5, t + 1.3, "rgba(70,60,55,A)"); }
  for (const r of [0, 1]) {
    for (const k of L) if (k.r === r) {
      const kp = A.kilit.has(k.id), sec = ac && o.sec === k.id, hov = ac && o.hover === k.id, im = yapiResim(k.id, k.e * q, k.b * q, { S, PD, dr: DR }), W = im.w / q, Hh = im.h / q, cx = k.x + k.w / 2, y = k.f; k.im = [W, Hh]; k.r2 = im; k.yap = kp && DR[k.id] != null;
      const dk = o.dokunus && o.dokunus.id === k.id ? k01((performance.now() - o.dokunus.t) / 420) : 1, z = 1 + Math.sin(dk * Math.PI) * 0.05, X0 = cx - (W / 2 + im.ox / q) * z, Y0 = y - (Hh + im.oy / q) * z, res = v => c.drawImage(v, X0, Y0, v.width / q * z, v.height / q * z); k.yer = [X0, Y0, im.cv.width / q * z, im.cv.height / q * z];
      if (sec || hov) { const v = hale(im, sec ? "#ffd45c" : "#fff2c8"), m = v.pay / q * z; c.globalAlpha = sec ? 0.86 + 0.14 * Math.sin(t * 3) : 0.7; c.drawImage(v, X0 - m, Y0 - m, v.width / q * z, v.height / q * z); c.globalAlpha = 1; } res(kp && !k.yap ? los(im) : im.cv);
      if (kp) continue; const U = p => [cx - W / 2 + p[0] * W, y - Hh + p[1] * Hh], uc = im.uc;
      if (uc.duman) uc.duman.forEach((p, i) => { const [x, y2] = U(p); smoke(c, x, y2, Math.max(2.4, Hh * 0.04), t + i * 1.7, k.id === "matbah" ? "rgba(236,234,230,A)" : k.id === "tersane" ? "rgba(70,62,60,A)" : "rgba(104,94,88,A)"); });
      if (k.id === "hazine" && (o.gold || 0) > 400) isik(c, ...U(uc.kapi), Hh * 0.34, "255,214,90", 0.34 + 0.12 * Math.sin(t * 2));
      if (uc.bayrak) for (const p of uc.bayrak) { const s = Math.max(6, Hh * 0.1), [x, y2] = U(p); osmFlag(c, x, y2 - s * 1.4, s, t + p[0]); }
      if (k.id === "hassa" && PW.length) crane(c, ...U(uc.vinc), Hh * 0.95, t, PW.some(x => x.stall));
      if (k.id === "selam" && P.sefer) for (let i = 0; i < 3; i++) tugCiz(c, cx + W * (-0.36 + i * 0.36), y + 2, Hh * 0.62, t + i);
      if (k.id === "tersane" && uc.kizak) (P.yard || []).slice(0, 3).forEach((g, i) => { const [x, y2] = U(uc.kizak[(i * 2 + 1) % uc.kizak.length]); kaburga(c, x, y2, Hh * 0.3, clamp(g.k, 0, 1)); });
      if (k.id === "humayun" && P.veba) { const [x, y2] = U(uc.gonder), s = Hh * 0.16; c.strokeStyle = "#3a2a1a"; c.lineWidth = Math.max(1.2, s * 0.1); c.beginPath(); c.moveTo(x, y2 + s * 0.4); c.lineTo(x, y2 - s * 1.5); c.stroke(); c.fillStyle = "#121212"; c.beginPath(); c.moveTo(x, y2 - s * 1.5); c.quadraticCurveTo(x + s * 0.7, y2 - s * 1.4, x + s * 1.4, y2 - s * 1.1 + Math.sin(t * 2.4) * s * 0.16); c.lineTo(x, y2 - s * 0.7); c.fill(); }
    }
    if (r && a.id === "halic" && an !== "balikci") kayik(c, w * 0.5 + Math.sin(t * 0.16) * w * 0.07, W.su - boy * 0.12, boy * 3.2, t, Math.cos(t * 0.16) > 0 ? 1 : -1, { n: 1, renk: "#8a5a34" });
    // o avlunun insanları yapıların önündeki kaldırımda
    const y = L.find(k => k.r === r).f + 3, M = Math.min(5, Math.round((o.men || 0) / 26000));
    halkYuru(c, w, y, boy * (r ? 1 : 0.9), t, a.id, r);   // saray halkı (sarayhalki.js)
    if (a.id === "dis" && r) { const u = (t * 0.022) % 1; for (let i = 0; i < M; i++) person(c, w * (1.12 - u * 1.3) + i * boy * 0.62, y, boy, { t: t + i * 0.2, act: "walk", dir: -1, robe: "#2f4f8a", hat: "bork", sash: "#d8ab3c", seed: i, beard: ["#2a1a10", "#5a3a20", "#1a100a"][i % 3], beardLen: 0.3, kal: 1 }); if (P.crowd) for (let i = 0; i < 6; i++) person(c, w * 0.39 + i * boy * 0.62, y + 3 + (i % 2) * 3, boy * 0.96, { t: t + i, act: "stand", dir: i % 2 ? 1 : -1, robe: ["#7a6a4a", "#5a4a3a", "#8a5a3a"][i % 3], hat: "takke", seed: i, kal: 1 }); } else if (a.id === "dis" && P.mix && P.mix.sip > 0.1) rider(c, (t * 11) % (w + 60) - 30, y, boy * 0.72, o.col, t);
    if (o.war && a.id === "dis" && r) for (const d of [0.335, 0.665]) banner(c, w * d, y, boy * 0.7, o.col, t, o.cult);
  }
  if (kis) { c.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 46; i++) { const y = (has(i + 50) * h + t * (20 + has(i) * 18)) % h, x = (has(i) * w + Math.sin(t * 0.7 + i) * 14 + w) % w; c.beginPath(); c.arc(x, y, 1 + has(i + 9) * 1.2, 0, TAU); c.fill(); } }
  if (S === "guz") for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#e09a3a" : "#c05a24"; c.beginPath(); c.ellipse((has(i) * w + t * 18 * (0.5 + has(i + 2))) % w, (has(i + 7) * h + t * 16) % h, 3, 1.6, t + i, 0, TAU); c.fill(); }
  if (anlar) o.an(c, t, W, a.id);   // avlunun anları (avluan.js)
  // levhalar ve uyarılar hep en üstte
  for (const k of L) levha(c, k, w, o, A.kilit.has(k.id), ac && o.sec === k.id); if (o.badges) for (const k of L) if (o.badges[k.id]) uyariCiz(c, k, o.badges[k.id], t);
  if (ac && o.soz) o.soz(c, t, { w, h, fs: A.fs });
}
// o: { t, k, hover, sec, badges, season, war, men, ships, gold, nizam, col, cult, pad, dr, nightText, mevsimYeni, savrul, yuru }
export function avluCiz(c, w, h, o) {
  Y.w = w; Y.h = h; adim(o.sec); if (azHareket()) o = { ...o, t: 1.7 }; const DR = o.dr || {}; A.kilit = new Set(HALLS.filter(x => x.lock && DR[x.id] !== 1).map(x => x.id));
  const pos = clamp(A.kay ? A.i - A.kay / w : A.pos, -0.12, AVLU.length - 0.88); c.fillStyle = "#1c0810"; c.fillRect(0, 0, w, h); c.save(); c.translate(Y.x, Y.y); c.scale(Y.z, Y.z);
  for (let i = 0; i < AVLU.length; i++) { const d = i - pos; if (Math.abs(d) > 0.997 && d) continue; const L = dizi(AVLU[i], w, h); if (i === A.i) A.kutu = L; c.save(); c.translate(d * w, 0); c.beginPath(); c.rect(0, 0, w, h); c.clip(); tablo(c, AVLU[i], w, h, o, L, i === A.i); c.restore(); } c.restore();
  ayGecisi(c, w, h, o);
}
// üstteki dört sekme; uyarısı olan avluda kırmızı nokta
export const avluSekme = (sec, uyar = {}) => AVLU.map((a, i) => { const L = [...a.arka, ...a.on], n = L.filter(id => uyar[id]).length, on = avluNo(sec) === i; return `<button type="button" role="tab" aria-selected="${on}" class="${on ? "on" : ""}" data-sec="${on ? sec : avluIlk(i)}">${simgeSvg(a.sm)}<span>${esc(a.ad())}</span>${n ? `<em>${n}</em>` : ""}</button>`; }).join("");
