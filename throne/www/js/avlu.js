// Sarayın dört avlusu (2.15): bütün saray tek resme sığdırılmaz; her avluda en çok altı büyük yapı durur, altında adı ve ne işe yaradığı yazar.
//  Sekmeye dokun ya da parmağınla yana kaydır: avlu değişir. Bir kez dokun: yapı seçilir. Seçiliye dokun: içeri girilir.
//  Yapıların resmi sarayart.js'ten (yapiResmi), gemi ve asker çizimleri sarayview.js'ten gelir.
import { _t } from "./i18n.js";
import { HALLS, osmFlag, smoke, rider, tug, galleon, crane, ayGecisi } from "./sarayview.js";
import { yapiResmi, kadirga2 } from "./sarayart.js";
import { banner } from "./worldmap.js";
import { H } from "./flat.js";
import { person } from "./life.js";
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
export const avluIlk = (i, kilit) => { const L = [...AVLU[i].on.slice(1), AVLU[i].on[0], ...AVLU[i].arka]; return L.find(id => !kilit || !kilit.has(id)) || L[0]; };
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
export const yapiYerleri = () => Math.abs(A.pos - A.i) > 0.01 ? [] : A.kutu.map(k => ({ id: k.id, kapali: A.kilit.has(k.id), x: (k.x + k.w / 2) * Y.z + Y.x, y: k.f * Y.z + Y.y, w: k.e * Y.z, h: k.b * Y.z }));
export const sokak = () => ({ y: A.sokak * Y.z + Y.y, w: Y.w, boy: A.kisi * Y.z });

// ------------------------------------------------------------ yerleşim
// iki sıra; her yapı kendi hücresinin ortasında, altında levhası. f: taban çizgisi, e/b: resmin sığacağı en ve boy
function dizi(a, w, h) {
  const fs = clamp(Math.min(w / 40, h / 23), 11.5, 16), lv = fs * 2.75, ust = Math.max(10, h * 0.06), sat = (h - ust) / 2, L = []; A.fs = fs; A.kisi = clamp(h * 0.085, 22, 42);
  [a.arka, a.on].forEach((S, r) => { const n = S.length, cw = w / n; S.forEach((id, i) => { const y = ust + r * sat, f = y + sat - lv - 5; L.push({ id, r, x: i * cw, y: r ? y : 0, w: cw, h: r ? sat : sat + ust, f, e: Math.min(cw * 0.86, sat * 1.75), b: sat - lv - 12, lv }); }); });
  A.sokak = ust + sat + (sat - lv) - 5; return L;
}

// ------------------------------------------------------------ arka plan: bir kez boyanır
const GOK = { yaz: ["#2f86b4", "#a9d6de", "#ffe6ae"], bahar: ["#4a97c4", "#bfe0e4", "#ffe3d8"], guz: ["#5c4f86", "#c98a78", "#ffd08a"], kis: ["#2f4a72", "#6f8db2", "#d9cfe0"] };
const YERR = { yaz: ["#7fae50", "#4c7c38"], bahar: ["#8cbd5a", "#568c42"], guz: ["#b39246", "#7a5c30"], kis: ["#7d9abb", "#4d6d92"] }, TASR = { yaz: ["#e2cd9c", "#bb9c66"], bahar: ["#e4d0a4", "#bd9f6c"], guz: ["#dcc08c", "#a9834e"], kis: ["#a9bfd8", "#7690b2"] };
const ARKA = new Map();
function arka(a, S, w, h, PD) {
  const q = Math.min(2, window.devicePixelRatio || 1), key = [a.id, S, w | 0, h | 0, q, Object.keys(PD).join()].join("|"), v = ARKA.get(key); if (v) return v; if (ARKA.size > 9) ARKA.clear();
  const cv = document.createElement("canvas"); cv.width = Math.ceil(w * q); cv.height = Math.ceil(h * q); const c = cv.getContext("2d"); c.scale(q, q); ARKA.set(key, cv); const uf = h * 0.27, kis = S === "kis", R = (f, x, y, W, Hh) => { c.fillStyle = f; c.fillRect(x, y, W, Hh); };
  { const g = c.createLinearGradient(0, 0, 0, uf); GOK[S].forEach((r, i) => g.addColorStop(i / 2, r)); R(g, 0, 0, w, uf + 2); }
  { const g = c.createRadialGradient(w * 0.78, uf * 0.62, 2, w * 0.78, uf * 0.62, w * 0.3); g.addColorStop(0, "rgba(255,240,190,.75)"); g.addColorStop(1, "rgba(255,240,190,0)"); R(g, 0, 0, w, uf); }
  // ufukta şehir: kubbeler, minareler
  c.fillStyle = kis ? "rgba(70,92,132,.55)" : S === "guz" ? "rgba(110,64,84,.5)" : "rgba(60,104,122,.45)"; c.beginPath(); c.moveTo(0, uf); for (let i = 0; i < 9; i++) { const x = (i + 0.2 + has(i + a.id.length) * 0.5) * w / 8.6, r = h * (0.025 + has(i * 3) * 0.035); c.moveTo(x - r, uf); c.arc(x, uf - r * 0.4, r, Math.PI, 0); c.lineTo(x + r, uf); for (const d of [-1.5, 1.6]) if (has(i * 7 + d) > 0.35) { c.rect(x + d * r, uf - r * 3, 2.2, r * 3); c.moveTo(x + d * r - 1, uf - r * 3); c.lineTo(x + d * r + 1.1, uf - r * 3.7); c.lineTo(x + d * r + 3.2, uf - r * 3); } } c.fill();
  const deniz = a.id === "halic";
  if (deniz) { const g = c.createLinearGradient(0, uf - 1, 0, uf + h * 0.13); g.addColorStop(0, kis ? "#48688e" : "#3a86a2"); g.addColorStop(1, kis ? "#365478" : "#2a6c8c"); R(g, 0, uf - 1, w, h * 0.14); }
  else {   // avlunun arka duvarı: mazgallı, kemerli
    const dy = uf - h * 0.045, dh = h * 0.1, r1 = kis ? "#8493b4" : S === "guz" ? "#b08a62" : "#c0a478", r2 = kis ? "#6a7a9e" : S === "guz" ? "#8e6a48" : "#9c8258"; for (let x = 0; x < w; x += 13) R(r1, x, dy - 6, 8, 7); R(r1, 0, dy, w, dh); R(r2, 0, dy + dh - 4, w, 4); c.fillStyle = r2; const n = Math.round(w / 34); for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n; c.beginPath(); c.moveTo(x - 7, dy + dh); c.lineTo(x - 7, dy + dh * 0.5); c.quadraticCurveTo(x, dy + dh * 0.12, x + 7, dy + dh * 0.5); c.lineTo(x + 7, dy + dh); c.fill(); }
    if (kis) for (let x = 0; x < w; x += 13) R("#eaf2fc", x, dy - 7, 8, 2.4);
  }
  // büyük yapılar şehrin ufkunda
  if (a.id === "dis") [["selimiye", 0.08], ["selatin", 0.52], ["yenicami", 0.93]].forEach(([id, k]) => { if (!PD[id]) return; const r = yapiResmi(id, w * 0.2 * q, h * 0.2 * q, { S, PD, dr: {} }); c.drawImage(r.cv, w * k - r.w / q / 2, uf - r.h / q + 4, r.w / q, r.h / q); });
  const y0 = deniz ? uf + h * 0.11 : uf + h * 0.05; { const g = c.createLinearGradient(0, y0, 0, h); g.addColorStop(0, YERR[S][0]); g.addColorStop(1, YERR[S][1]); R(g, 0, y0, w, h - y0); }
  for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,.07)" : "rgba(10,20,30,.07)"; c.beginPath(); c.ellipse(has(i) * w, y0 + 6 + has(i + 40) * (h - y0), 5 + has(i + 9) * 16, 1.4 + has(i + 5) * 2.2, 0, 0, TAU); c.fill(); }
  const L = dizi(a, w, h), T = TASR[S];
  // ortadan geçen yol ve her sıranın önünde taş kaldırım
  { const g = c.createLinearGradient(0, y0, 0, h); g.addColorStop(0, T[1]); g.addColorStop(1, T[0]); c.fillStyle = g; const x1 = a.arka.length === 2 ? w / 2 : w / 3, U = [x1, ...(a.arka.length === 2 ? [] : [w * 2 / 3])]; for (const x of U) { const X = w / 2 + (x - w / 2) * 1.02, d = w * 0.016; c.beginPath(); c.moveTo(x - d * 0.7, y0); c.lineTo(x + d * 0.7, y0); c.lineTo(X + d * 1.5, h); c.lineTo(X - d * 1.5, h); c.fill(); } }
  for (const r of [0, 1]) { const k = L.find(q => q.r === r), y = k.f - 7, hh = k.lv + 9 + (r ? 14 : 0); const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, T[0]); g.addColorStop(1, T[1]); R(g, 0, y, w, hh); R("rgba(255,255,255,.28)", 0, y, w, 1.6); R("rgba(20,14,30,.22)", 0, y + hh - 2.5, w, 2.5); c.strokeStyle = "rgba(60,40,40,.12)"; c.lineWidth = 1; for (let j = 1; j < 3; j++) { c.beginPath(); c.moveTo(0, y + hh * j / 3); c.lineTo(w, y + hh * j / 3); c.stroke(); } for (let x = 0, i = 0; x < w; x += 22, i++) { const j = i % 3; c.beginPath(); c.moveTo(x, y + hh * j / 3); c.lineTo(x, y + hh * (j + 1) / 3); c.stroke(); } }
  if (deniz) { const k = L.find(q => q.r === 1), y = k.f + 6, g = c.createLinearGradient(0, y, 0, h); g.addColorStop(0, kis ? "#3f618a" : "#3688a6"); g.addColorStop(1, kis ? "#28446a" : "#1f5c7c"); R(g, 0, y, w, h - y); R(kis ? "#dfeaf6" : "#e9dcb8", 0, y - 2, w, 3); }
  // ağaçlar hücrelerin arasında, yapının önüne geçmez
  for (const k of L) for (const d of [0, 1]) { const x = k.x + k.w * d; if (x > 4 && x < w - 4 && d) continue; const X = d ? w - 7 : 7; H.cypress(c, X, k.f - 2, k.b * 0.62, 0); if (kis) { c.fillStyle = "rgba(240,247,255,.8)"; c.beginPath(); c.ellipse(X, k.f - 2 - k.b * 0.5, 3, k.b * 0.07, 0, 0, TAU); c.fill(); } }
  if (a.arka.length === 2 && !deniz) for (const x of [w * 0.475, w * 0.525]) H.cypress(c, x, L[0].f - 2, L[0].b * 0.55, 0);
  return cv;
}

// ------------------------------------------------------------ sahne
const LOS = new Map(), los = r => { let v = LOS.get(r); if (!v) { if (LOS.size > 40) LOS.clear(); v = document.createElement("canvas"); v.width = r.w; v.height = r.h; const x = v.getContext("2d"); x.drawImage(r.cv, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(44,42,74,.46)"; x.fillRect(0, 0, r.w, r.h); LOS.set(r, v); } return v; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const YAZI = "Spectral, Georgia, serif";
// levha: simge, ad, altında işi; seçiliyse altın
function levha(c, k, w, o, kp, sec) {
  const Ha = HALLS.find(x => x.id === k.id), fs = A.fs, ay = kp && o.kilit && o.kilit.has(k.id) && o.ay ? o.ay(k.id) : 0, alt = kp ? ay ? _t`${ay} ay sonra` : _t("Kurulabilir") : isAdi(k.id); let f1 = fs, f2 = Math.max(10.5, fs * 0.82); const en = k.w - 6; let ic = fs * 1.9;
  c.font = `700 ${f1}px ${YAZI}`; let w1 = c.measureText(Ha.n()).width; c.font = `600 ${f2}px ${YAZI}`; let w2 = c.measureText(alt).width; let yer = en - ic - 14; const dar = Math.max(w1, w2) * 0.86 > yer; if (dar) { ic = 0; yer = en - 8; } if (w1 > yer) { f1 *= yer / w1; w1 = yer; } if (w2 > yer) { f2 *= yer / w2; w2 = yer; }
  const lw = ic + Math.max(w1, w2) + (dar ? 8 : 14), tx = dar ? 4 : ic + 7, lh = k.lv - 2, x = clamp(k.x + k.w / 2 - lw / 2, 3, w - lw - 3), y = k.f + 5;
  c.fillStyle = sec ? "#f0c868" : kp ? "rgba(38,28,44,.9)" : "rgba(44,10,18,.94)"; rr(c, x, y, lw, lh, 9); c.fill(); c.strokeStyle = sec ? "#fff0c0" : kp ? "#8a7a90" : "#d8a848"; c.lineWidth = 1.4; c.stroke();
  const kl = sec ? "#3a0c12" : kp ? "#b8aec0" : "#ffe9b0"; if (sec && !dar) { c.fillStyle = "#5a1420"; c.beginPath(); c.arc(x + ic / 2 + 3, y + lh / 2, ic * 0.46, 0, TAU); c.fill(); } if (!dar) simgeCiz(c, kp && ay ? "kilit" : kp ? "cekic" : IS[k.id][0], x + ic / 2 + 3, y + lh / 2, ic * (sec ? 0.62 : 0.78), kp ? "#d8cce0" : "#ffe9b0");
  c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = kl; c.font = `700 ${f1}px ${YAZI}`; c.fillText(Ha.n(), x + tx, y + lh * 0.32); c.font = `600 ${f2}px ${YAZI}`; c.fillStyle = sec ? "#5a1420" : kp ? "#a89cb4" : "#eebf6a"; c.fillText(alt, x + tx, y + lh * 0.73);
}
function uyariCiz(c, k, B, t) {
  const f = A.fs * 0.86, y = Math.max(k.f - k.b - 1, 15), x0 = k.x + k.w / 2; c.font = `700 ${f}px ${YAZI}`; const l = B.l || "", tw = Math.min(k.w - f * 2.6, c.measureText(l).width), W = f * 1.9 + (l ? tw + f * 0.7 : 0), hh = f * 1.8, x = x0 - W / 2, z = 1 + 0.05 * Math.sin(t * 4);
  c.fillStyle = "rgba(30,6,10,.95)"; rr(c, x, y - hh / 2, W, hh, hh / 2); c.fill(); c.strokeStyle = B.c || "#e0a040"; c.lineWidth = 1.5; c.stroke(); c.fillStyle = B.c || "#c0392b"; c.beginPath(); c.arc(x + hh / 2, y, hh * 0.36 * z, 0, TAU); c.fill(); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(B.t, x + hh / 2, y + 0.5); if (l) { c.textAlign = "left"; c.fillStyle = "#ffe9bc"; c.fillText(l, x + hh + 1, y + 0.5, tw); }
}
const yuru = (c, w, i, y, boy, t, hiz, k) => { const u = (t * hiz + i * 0.37) % 2, f = u < 1 ? u : 2 - u; person(c, w * (0.04 + 0.92 * f), y, boy, { t: t + i, act: "walk", dir: u < 1 ? 1 : -1, seed: i, kal: 1, ...k }); };
function tablo(c, a, w, h, o, L, ac) {
  const { t } = o, S = o.season || "yaz", P = o.pad || {}, PD = P.done || {}, PW = P.work || [], DR = o.dr || {}, q = Math.min(2, window.devicePixelRatio || 1) * (Y.z > 1.25 ? 1.8 : 1), boy = A.kisi, kis = S === "kis", uf = h * 0.27;
  c.drawImage(arka(a, S, w, h, PD), 0, 0, w, h);
  if (a.id === "halic") {   // donanma ufukta, dalga pırıltısı
    const n = Math.min(6, Math.ceil((o.ships || 0) / 25)), F = P.fmix || {}; for (let i = 0; i < n; i++) { const u = (t * 0.008 * (1 + i * 0.13) + i / n) % 1, d = i % 2 ? -1 : 1, x = d > 0 ? -40 + u * (w + 80) : w + 40 - u * (w + 80), y = uf + h * (0.045 + (i % 3) * 0.018), s = h * (0.1 + (i % 3) * 0.012); if ((F.kal || 0) > 0.05 && i % 3 === 0) galleon(c, x, y, s * 0.6, o.col, t, d); else kadirga2(c, x, y, s, t + i, d); }
    c.strokeStyle = "rgba(255,255,255,.32)"; c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < 16; i++) { const x = (has(i) * w + t * 9) % (w + 40) - 20, y = i % 2 ? uf + h * 0.02 + has(i + 3) * h * 0.08 : h - 4 - has(i + 3) * h * 0.1; c.moveTo(x, y); c.lineTo(x + 14, y); } c.stroke();
  }
  // gökte kuş
  c.strokeStyle = kis ? "rgba(230,238,250,.8)" : "rgba(255,255,255,.9)"; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const x = (t * (14 + i * 4) + i * 190) % (w + 60) - 30, y = 14 + i * 8 + Math.sin(t * 1.3 + i) * 4, f = Math.sin(t * 7 + i) * 3; c.beginPath(); c.moveTo(x - 6, y - f); c.quadraticCurveTo(x - 2, y - 3, x, y); c.quadraticCurveTo(x + 2, y - 3, x + 6, y - f); c.stroke(); }
  if (o.nizam != null && o.nizam < 35 && a.id === "dis") { smoke(c, w * 0.12, uf - 4, 9, t, "rgba(70,60,55,A)"); smoke(c, w * 0.86, uf - 4, 8, t + 1.3, "rgba(70,60,55,A)"); }
  for (const r of [0, 1]) {
    for (const k of L) if (k.r === r) {
      const kp = A.kilit.has(k.id), sec = ac && o.sec === k.id, hov = ac && o.hover === k.id, im = yapiResmi(k.id, k.e * q, k.b * q, { S, PD, dr: DR }), W = im.w / q, Hh = im.h / q, cx = k.x + k.w / 2; k.im = [W, Hh];
      const y = k.f; if (sec) { isik(c, cx, y - Hh * 0.45, Math.max(W, Hh) * 0.78, "255,226,130", 0.85); c.strokeStyle = "#ffe08a"; c.lineWidth = 3; c.beginPath(); c.ellipse(cx, y - 2, W * 0.55 + 2 * Math.sin(t * 3), k.b * 0.075, 0, 0, TAU); c.stroke(); } else if (hov) isik(c, cx, y - Hh * 0.45, Math.max(W, Hh) * 0.7, "255,240,190", 0.55);
      c.fillStyle = "rgba(16,14,34,.26)"; c.beginPath(); c.ellipse(cx + W * 0.03, y - 1, W * 0.53, k.b * 0.05, 0, 0, TAU); c.fill();
      const dk = o.dokunus && o.dokunus.id === k.id ? k01((performance.now() - o.dokunus.t) / 420) : 1, z = 1 + Math.sin(dk * Math.PI) * 0.06; c.drawImage(kp ? los(im) : im.cv, cx - W * z / 2, y - Hh * z, W * z, Hh * z);
      if (kp) continue; const X = d => cx + W * d, YY = d => y - Hh * d;
      if (k.id === "matbah") { smoke(c, X(-0.2), YY(0.98), Math.max(3, Hh * 0.06), t, "rgba(236,236,236,A)"); smoke(c, X(0.22), YY(0.98), Math.max(3, Hh * 0.06), t + 2, "rgba(236,236,236,A)"); }
      if (k.id === "darphane") smoke(c, X(0.3), YY(0.98), Math.max(3, Hh * 0.05), t, "rgba(96,86,78,A)");
      if (k.id === "hazine" && (o.gold || 0) > 400) isik(c, cx, YY(0.3), Hh * 0.5, "255,214,90", 0.4 + 0.14 * Math.sin(t * 2));
      if (k.id === "humayun" || k.id === "selam") { const s = Math.max(7, Hh * 0.13); for (const d of [-0.36, 0.36]) osmFlag(c, X(d), YY(k.id === "selam" ? 1.08 : 1) - s * 1.3, s, t + d); }
      if (k.id === "hassa" && PW.length) crane(c, X(0.42), y, Hh * 0.9, t, PW.some(x => x.stall));
      if (k.id === "selam" && P.sefer) for (let i = 0; i < 3; i++) tug(c, X(-0.3 + i * 0.3), y + 2, Hh * 0.5, t + i);
      if (k.id === "tersane") (P.yard || []).slice(0, 3).forEach((g, i) => { const x = X(-0.34 + i * 0.2), hh = Hh * 0.55 * Math.max(0.25, g.k); c.strokeStyle = "#f0c888"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x, y - hh); for (let j = 0; j < 5; j++) { const yy = y - 4 - j * hh / 5; c.moveTo(x - 8, yy - 4); c.quadraticCurveTo(x, yy + 3, x + 8, yy - 4); } c.stroke(); });
      if (k.id === "yali") { const bx = X(-0.1) + Math.sin(t * 0.6) * 9, by = Math.min(h - 5, y + 9), s = W / 70; c.fillStyle = "#f4ead2"; c.beginPath(); c.moveTo(bx - 26 * s, by - 3 * s); c.quadraticCurveTo(bx, by + 8 * s, bx + 28 * s, by - 4 * s); c.lineTo(bx + 20 * s, by + 4 * s); c.lineTo(bx - 20 * s, by + 4 * s); c.fill(); }
      if (k.id === "humayun" && P.veba) { const x = X(0.02), yy = YY(1); c.strokeStyle = "#3a2a1a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, yy + 4); c.lineTo(x, yy - 24); c.stroke(); c.fillStyle = "#121212"; c.beginPath(); c.moveTo(x, yy - 24); c.quadraticCurveTo(x + 11, yy - 22, x + 22, yy - 17 + Math.sin(t * 2.4) * 3); c.lineTo(x, yy - 11); c.fill(); }
    }
    // o avlunun insanları yapıların önündeki kaldırımda
    const y = L.find(k => k.r === r).f + 3, M = Math.min(5, Math.round((o.men || 0) / 26000));
    if (a.id === "divan" && r) { yuru(c, w, 1, y, boy, t, 0.03, { robe: "#7a1f2b", hat: "kavuk", rank: "vezir", beard: "#8a8078", beardLen: 1 }); yuru(c, w, 4, y, boy, t, 0.036, { robe: "#efe6d2", hat: "sarik", rank: "alim", beard: "#e8e4dc", beardLen: 1.2 }); } else if (a.id === "divan") yuru(c, w, 2, y, boy * 0.9, t, 0.05, { robe: "#8a6a3a", hat: "takke", act: "carry", beard: "#3a2414", item: "#d9c290" });
    if (a.id === "ic") yuru(c, w, r ? 3 : 6, y, boy * (r ? 1 : 0.9), t, 0.04, r ? { robe: "#2a2a32", hat: "sarik", skin: "#5a3a28", beard: null } : { robe: "#2f5a8a", hat: "takke", hatColor: "#b0222e", beard: null });
    if (a.id === "dis" && r) { const u = (t * 0.022) % 1; for (let i = 0; i < M; i++) person(c, w * (1.12 - u * 1.3) + i * boy * 0.62, y, boy, { t: t + i * 0.2, act: "walk", dir: -1, robe: "#2f4f8a", hat: "bork", sash: "#d8ab3c", seed: i, beard: ["#2a1a10", "#5a3a20", "#1a100a"][i % 3], beardLen: 0.3, kal: 1 }); if (P.crowd) for (let i = 0; i < 6; i++) person(c, w * 0.39 + i * boy * 0.5, y + 3 + (i % 2) * 3, boy * 0.92, { t: t + i, act: "stand", dir: i % 2 ? 1 : -1, robe: ["#7a6a4a", "#5a4a3a", "#8a5a3a"][i % 3], hat: "takke", seed: i, kal: 1 }); } else if (a.id === "dis" && P.mix && P.mix.sip > 0.1) rider(c, (t * 11) % (w + 60) - 30, y, boy * 0.72, o.col, t);
    if (a.id === "halic" && !r) yuru(c, w, 5, y, boy * 0.9, t, 0.045, { robe: "#5a4a2a", hat: "sarik", beard: "#4a3018" });
    if (o.war && a.id === "dis" && r) for (const d of [0.335, 0.665]) banner(c, w * d, y, boy * 0.7, o.col, t, o.cult);
  }
  if (kis) { c.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 46; i++) { const y = (has(i + 50) * h + t * (20 + has(i) * 18)) % h, x = (has(i) * w + Math.sin(t * 0.7 + i) * 14 + w) % w; c.beginPath(); c.arc(x, y, 1 + has(i + 9) * 1.2, 0, TAU); c.fill(); } }
  if (S === "guz") for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#e09a3a" : "#c05a24"; c.beginPath(); c.ellipse((has(i) * w + t * 18 * (0.5 + has(i + 2))) % w, (has(i + 7) * h + t * 16) % h, 3, 1.6, t + i, 0, TAU); c.fill(); }
  if (ac && o.an && !A.kay && Math.abs(A.pos - A.i) < 0.01) o.an(c, t, { w, h, L, boy, fs: A.fs }, a.id);   // avlunun anları (avluan.js)
  // levhalar ve uyarılar hep en üstte
  for (const k of L) levha(c, k, w, o, A.kilit.has(k.id), ac && o.sec === k.id); if (o.badges) for (const k of L) if (o.badges[k.id]) uyariCiz(c, k, o.badges[k.id], t);
  if (ac && o.soz) o.soz(c, t, { w, h, fs: A.fs });
}
// o: { t, k, hover, sec, badges, season, war, men, ships, gold, nizam, col, cult, pad, dr, kilit, ay, nightText, mevsimYeni, savrul, yuru }
export function avluCiz(c, w, h, o) {
  Y.w = w; Y.h = h; adim(o.sec); if (azHareket()) o = { ...o, t: 1.7 }; const DR = o.dr || {}; A.kilit = new Set(HALLS.filter(x => (x.lock && DR[x.id] !== 1) || (o.kilit && o.kilit.has(x.id))).map(x => x.id));
  const pos = clamp(A.kay ? A.i - A.kay / w : A.pos, -0.12, AVLU.length - 0.88); c.fillStyle = "#1c0810"; c.fillRect(0, 0, w, h); c.save(); c.translate(Y.x, Y.y); c.scale(Y.z, Y.z);
  for (let i = 0; i < AVLU.length; i++) { const d = i - pos; if (Math.abs(d) > 0.997 && d) continue; const L = dizi(AVLU[i], w, h); if (i === A.i) A.kutu = L; c.save(); c.translate(d * w, 0); c.beginPath(); c.rect(0, 0, w, h); c.clip(); tablo(c, AVLU[i], w, h, o, L, i === A.i); c.restore(); } c.restore();
  ayGecisi(c, w, h, o);
}
// üstteki dört sekme; uyarısı olan avluda kırmızı nokta
export const avluSekme = (sec, kilit, uyar = {}) => AVLU.map((a, i) => { const L = [...a.arka, ...a.on], n = L.filter(id => uyar[id]).length, on = avluNo(sec) === i; return `<button type="button" role="tab" aria-selected="${on}" class="${on ? "on" : ""}" data-sec="${on ? sec : avluIlk(i, kilit)}">${simgeSvg(a.sm)}<span>${esc(a.ad())}</span>${n ? `<em>${n}</em>` : ""}</button>`; }).join("");
