// Kubbealtı sayfası (1.90): divan odası. Mührü, sancağı, keseyi ya da kemendi bir paşanın üstüne sürüklersin. Kurallar court.js'te. Odanın resmi kubbeart.js'te.
import { seyrek } from "./katman.js";
import { sabit, kandil } from "./mimari.js";
import { divanDur, kafesCita, masaDur, masaYol, KANDIL, KAFES } from "./kubbeart.js";
import { seated } from "./oturan.js";
import { kisi as figur } from "./hareket.js";
import { _t } from "./i18n.js";
import { sozSure } from "./sozsure.js";
import { esc, clamp, sayi } from "./util.js";
import { monthIdx } from "./realm.js";
import { PROV } from "./world.js";
import { PASHAS, PASHA_LOOK, alivePashas, armyOfPasha, pashaAge, scaledCost, plotSuspect } from "./court.js";
import { pasaLock } from "./ikna.js";
import { drawTalker } from "./talker.js";
import { bubble } from "./life.js";
import { simgeSvg } from "./simge.js";
import { sound } from "./audio.js";
import { azHareket, k01, cik, has } from "./canli.js";
import { kaCiz, kaSoz, kaTut, kaKim } from "./kubbean.js";

const TAU = Math.PI * 2, W = 400, H = 300, U = { m: null, sec: null, soz: null, el: null, geri: null, P: [], n: 0, bas: {}, ogr: 0 };
const oval = (c, r, x, y, a, b, q = 0) => { c.fillStyle = r; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), q, 0, TAU); c.fill(); };
const ciz = (c, r, w, L) => { c.strokeStyle = r; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); L.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
const kutu = (c, r, x, y, w, h, q) => { c.fillStyle = r; c.beginPath(); c.roundRect(x, y, w, h, q); c.fill(); };
const isik = (c, x, y, r, col, a) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const duygu = s => s >= 72 ? "mutlu" : s >= 48 ? "sakin" : s >= 28 ? "supheli" : "ofkeli";
const gorev = (g, id) => g.court.sadr === id ? _t("Sadrazam") : g.court.kaptan === id ? _t("Kaptan Paşa") : _t("Vezir");
const burada = g => alivePashas(g).filter(id => !armyOfPasha(g, id));
const YUZ = {};
function yuz(id, sad) {
  const e = duygu(sad), a = id + e; if (YUZ[a]) return YUZ[a]; const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), q = x.createRadialGradient(64, 48, 4, 64, 64, 82), R = { mutlu: ["#7ab87a", "#1e4a34"], sakin: ["#b8683a", "#4a1220"], supheli: ["#d8843a", "#5a2010"], ofkeli: ["#e0503a", "#5a0c10"] }[e];
  q.addColorStop(0, R[0]); q.addColorStop(1, R[1]); x.fillStyle = q; x.fillRect(0, 0, 128, 128); const s = 212; drawTalker(x, 64, 76 + s * 0.605, s, "sen", { t: 0.4, expr: e, look: PASHA_LOOK(id) }); return (YUZ[a] = c.toDataURL("image/jpeg", 0.92));
}
const SOZ = [[() => _t("Ferman padişahımındır."), () => _t("Devlet sağ olsun, biz çalışırız."), () => _t("Bu divan sizinle nur buldu.")], [() => _t("Emriniz ne ise odur."), () => _t("Hazine biraz nefes almalı."), () => _t("Askerin gözü sınırda.")], [() => _t("Hizmetimiz unutuldu galiba."), () => _t("Kimi paşa kayırılıyor."), () => _t("Sabrın da bir sonu var.")]];
// herkesin kendi sözü: ilk dokunuşta söylenir; sonra ortak sözler sırayla, yan yana oturan iki paşa aynı şeyi söylemez
const KENDI = { sokollu: () => _t("Dedenize de hizmet ettim, hünkârım. Masa aynı masa."), lala: () => _t("Ordu yürür, hünkârım. Yeter ki yol olsun."), piyale: () => _t("Rüzgâr poyraza döndü. Donanma hazır, hünkârım."), kilicali: () => _t("Karada başım döner, hünkârım. Bana deniz verin."), sinan: () => _t("Kısa keseyim: iş çok, para az."), ferhad: () => _t("Atım kapıda, kılıcım belimde. Nereye, hünkârım?") };
function konus(g, id) {
  const s = g.court.p[id].sad, k = s >= 62 ? 0 : s >= 38 ? 1 : 2, L = k < 2 && KENDI[id] ? [KENDI[id], ...SOZ[k]] : SOZ[k], y = U.soyledi ||= {}, n = y[id] = (y[id] ?? -1) + 1, i = Math.max(0, U.P.findIndex(q => q.id === id)); U.sec = id;
  U.soz = { id, x: L[n === 0 && L.length > 3 ? 0 : (n + i) % L.length](), t0: performance.now() }; U.soz.n = sozSure(U.soz.x); }

// ---------- eşyalar: masada ya da makam sahibinin göğsünde durur
const ESYA = { sadr: { x: 128, ad: () => _t("Mühür") }, kaptan: { x: 176, ad: () => _t("Çapa") }, bahsis: { x: 224, ad: () => _t("Kese") }, katl: { x: 272, ad: () => _t("Kement") } }, MY = 264;
// mühür: altın mühür, zinciriyle · çapa: demir · kese: al kadife, ağzı sırma ipli · kement: üç kez dolanmış ibrişim, ucu püsküllü
function altin(c, x, y, r) { const q = c.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r * 1.1); q.addColorStop(0, "#fff0b4"); q.addColorStop(0.45, "#e6b74a"); q.addColorStop(1, "#8a5a16"); return q; }
function esya(c, k, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (k === "sadr") {
    c.strokeStyle = "#8a5a16"; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -13.2, 3.1, 0, TAU); c.stroke(); c.strokeStyle = "#f0cc66"; c.lineWidth = 1.3; c.stroke();
    oval(c, "#6a430e", 0, 1.5, 12, 12); oval(c, altin(c, 0, 0, 12), 0, 0, 12, 12); c.strokeStyle = "#7a5012"; c.lineWidth = 0.7; c.beginPath(); c.arc(0, 0, 10.2, 0, TAU); c.stroke(); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; oval(c, "#fff0b8", Math.cos(a) * 11.1, Math.sin(a) * 11.1, 0.55, 0.55); } oval(c, "#d9a63a", 0, 0, 9, 9); c.strokeStyle = "rgba(255,240,190,.8)"; c.lineWidth = 0.6; c.beginPath(); c.arc(0, 0, 9, 0.2, 2.6); c.stroke();
    c.lineCap = "round"; for (const [r, l, d] of [["#fff0b8", 1.1, 0.5], ["#6a430e", 1.1, 0]]) { c.strokeStyle = r; c.lineWidth = l; c.beginPath(); for (const q of [-2.4, 0, 2.4]) { c.moveTo(q, 2.4 + d); c.lineTo(q, -5.6 + d); } c.moveTo(-6.6, 1.2 + d); c.bezierCurveTo(-7, -4 + d, -2.6, -4.6 + d, -2.4, 0 + d); c.moveTo(-6.6, 1.2 + d); c.bezierCurveTo(-5, 5.6 + d, 2, 5.4 + d, 6.6, 1.6 + d); c.moveTo(2.4, -1 + d); c.quadraticCurveTo(5, -2.6 + d, 7, -1.4 + d); c.stroke(); }
  } else if (k === "kaptan") {
    for (const [r, l] of [["#0e2234", 5.4], ["#8fa6b6", 3.1]]) { ciz(c, r, l, [[0, -8], [0, 10]]); ciz(c, r === "#0e2234" ? r : "#8a5a30", l, [[-7, -4.6], [7, -4.6]]); c.strokeStyle = r; c.lineWidth = l; c.beginPath(); c.arc(0, 0.6, 9.6, 0.32, Math.PI - 0.32); c.stroke(); c.beginPath(); c.arc(0, -11, 2.8, 0, TAU); c.stroke(); c.fillStyle = r; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * (l > 4 ? 12.6 : 11.4), -1.6 - (l > 4 ? 1.4 : 0)); c.lineTo(d * (l > 4 ? 13.4 : 11.8), 6.4); c.lineTo(d * (l > 4 ? 5 : 6.2), 4.4); c.closePath(); c.fill(); } }
    ciz(c, "rgba(240,250,255,.75)", 0.9, [[-0.8, -7], [-0.8, 8.4]]); c.strokeStyle = "rgba(240,250,255,.6)"; c.lineWidth = 0.8; c.beginPath(); c.arc(0, -0.4, 9.6, 0.7, Math.PI - 0.9); c.stroke();
  } else if (k === "bahsis") {
    const q = c.createRadialGradient(-4, 0, 1, 0, 3, 13); q.addColorStop(0, "#d8505a"); q.addColorStop(0.5, "#a3222e"); q.addColorStop(1, "#5a0e18"); oval(c, "rgba(20,4,8,.35)", 0, 11.6, 12, 3);
    c.fillStyle = q; c.strokeStyle = "#4a0a14"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-3.6, -6); c.bezierCurveTo(-12, -2, -14.500, 11, -8, 12); c.quadraticCurveTo(0, 13.4, 8, 12); c.bezierCurveTo(14.5, 11, 12, -2, 3.6, -6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#b8303c"; c.beginPath(); c.moveTo(-3.4, -6.4); c.quadraticCurveTo(-8.4, -13, -6.4, -14.4); c.quadraticCurveTo(-4.4, -12.6, -3, -14.8); c.quadraticCurveTo(-1, -12.8, 0.6, -15); c.quadraticCurveTo(2.2, -12.8, 4, -14.6); c.quadraticCurveTo(5, -12.8, 6.800, -13.8); c.quadraticCurveTo(7.6, -12, 3.4, -6.4); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "rgba(70,8,18,.55)"; c.lineWidth = 0.8; for (const d of [-6, -2.4, 1.6, 5.6]) { c.beginPath(); c.moveTo(d * 0.34, -5.4); c.quadraticCurveTo(d * 1.1, 0, d * 1.2, 6); c.stroke(); }
    for (const [r, l] of [["#8a5a16", 3], ["#f0cc66", 1.7]]) { ciz(c, r, l, [[-3.8, -6.2], [3.8, -6.2]]); c.strokeStyle = r; c.lineWidth = l * 0.6; c.beginPath(); c.moveTo(3, -6); c.bezierCurveTo(8, -5, 8, 0, 11, 1.4); c.moveTo(3, -6); c.bezierCurveTo(5.4, -2, 4.6, 2, 7, 4.6); c.stroke(); } oval(c, "#f0cc66", 11.2, 2.4, 1.3, 2); oval(c, "#f0cc66", 7.2, 5.6, 1.3, 2);
    c.fillStyle = "rgba(240,204,102,.85)"; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 1.6 : 3.9; c[i ? "lineTo" : "moveTo"](-2.6 + Math.cos(a) * r, 4 + Math.sin(a) * r); } c.fill();
  } else {
    oval(c, "rgba(20,4,8,.35)", 0, 9.6, 13, 3.4); for (const [ex, ey, a, b] of [[0, 3.4, 12, 6.2], [0.8, 1, 10.8, 5.6], [-0.4, -1.2, 9.6, 5]]) { for (const [r, l] of [["#4a0a12", 4], ["#c02434", 2.8]]) { c.strokeStyle = r; c.lineWidth = l; c.beginPath(); c.ellipse(ex, ey, a, b, -0.06, 0, TAU); c.stroke(); } c.strokeStyle = "rgba(255,190,180,.75)"; c.lineWidth = 0.7; for (let i = 0; i < 22; i++) { const q = i / 22 * TAU, X = ex + Math.cos(q) * a, Y = ey + Math.sin(q) * b; c.beginPath(); c.moveTo(X - 0.9, Y + 0.9); c.lineTo(X + 0.9, Y - 0.9); c.stroke(); } }
    for (const [r, l] of [["#4a0a12", 3.8], ["#c02434", 2.6]]) { c.strokeStyle = r; c.lineWidth = l; c.beginPath(); c.moveTo(-7, -5); c.bezierCurveTo(-12, -13, 2, -15, 5, -9.6); c.bezierCurveTo(7, -5, 14, -4, 14.6, 4); c.stroke(); } oval(c, "#e0b858", 14.7, 5, 2, 1.5); for (const d of [-1.6, 0, 1.6]) ciz(c, "#c02434", 1, [[14.7 + d * 0.5, 6], [14.7 + d, 10.6]]);
  }
  c.restore();
}
// ---------- kim nerede, nasıl oturur: sadrazam kafesin altında, ötekiler kıdemle iki yanında; yer kalmayınca yan sedirlere
const TEPE = { kallavi: 0.93, selimi: 0.92, mucevveze: 0.94 };   // kavuğun tepesi (boyun katı)
const DURUS = {   // oturuş, el · herkesin alışkanlığı başka
  sokollu: ["bagdas", "tesbih"], lala: ["bagdas", "diz"], piyale: ["dik", "diz"], kilicali: ["bagdas", "sakal"], sinan: ["diz", "kavus"], ozdemir: ["dik", "diz"], ferhad: ["bagdas", "kusak"], siyavus: ["diz", "diz"], cigala: ["dik", "diz"],
  tiryaki: ["bagdas", "tesbih"], kuyucu: ["diz", "sakal"], nasuh: ["bagdas", "kusak"], halil: ["diz", "kavus"], okuz: ["bagdas", "diz"],
};
const durus = id => DURUS[id] || (DURUS[id] = (h => [["bagdas", "diz", "dik"][h % 3], ["diz", "kavus", "kusak", "tesbih", "sakal"][(h >> 3) % 5]])([...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)));
const ARKA = { 3: [200, 144, 256], 5: [200, 150, 250, 100, 300], 7: [200, 159, 241, 118, 282, 78, 322] };
function yerler(n) {
  const yan = n <= 3 || n === 0 ? [] : n <= 9 ? [[38, 201, 120], [362, 201, 120]] : [[54, 191, 110], [346, 191, 110], [17, 217, 134], [383, 217, 134]], k = n <= 5 ? 3 : n <= 7 ? 5 : 7, sira = (ARKA[k]).slice(0, Math.max(1, n - yan.length < k ? k : n - yan.length)).map(x => [x, 183, k === 7 ? 94 : k === 5 ? 104 : 112]);
  const L = sira.concat(yan); for (let i = L.length; i < n; i++) L.push([60 + (i * 47) % 280, 236, 112]); return n === 2 ? [[172, 183, 112], [236, 183, 112]] : L.slice(0, n);
}
function otur(g) {
  const L = burada(g), s = g.court.sadr; L.sort((a, b) => (b === s) - (a === s)); const Y = yerler(L.length);
  return L.map((id, i) => { const [x, y, b] = Y[i], K = PASHA_LOOK(id); return { id, x, y, s: b, L: K, tepe: b * (TEPE[K.hat] || 0.86) }; }).sort((a, b) => a.y - b.y || Math.abs(b.x - 200) - Math.abs(a.x - 200));
}
const sahibi = (g, k) => k === "sadr" ? g.court.sadr : k === "kaptan" ? g.court.kaptan : null;
const fisilti = g => (g.court.plot || 0) >= 22 && g.court.kulakAt !== monthIdx(g) && burada(g).length > 1;
export function kubbeCiz(cv, c, w, h, t, g, ac) {
  const now = performance.now(), C = g.court; if (azHareket()) t = 1.4; const s = Math.max(w / W, h / H), ox = (w - W * s) / 2, oy = h - H * s; U.m = { s, ox, oy, g }; c.save(); c.translate(ox, oy); c.scale(s, s); sabit(c, "divansayfa", W, H, divanDur);
  kafesCita(c, t, Math.sin(t * 0.6) > 0.2 && (Math.sin(t * 2.3) > 0.96 ? 0.1 : 1)); for (const [x, y] of KANDIL) kandil(c, x + Math.sin(t * 0.7 + x) * 0.6, y, 7, t + x, 0);
  const P = U.P = otur(g), E = U.el, fs = fisilti(g), sus = fs ? plotSuspect(g) : null; let hed = null; if (E && E.mov) hed = kim(E.x, E.y); const ids = P.map(p => p.id); if (sus && ids.includes(sus)) { const a = P.find(q => q.id === sus), A = P.filter(p => p.id !== sus).sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0]; U.fs = A ? { a, b: A } : null; } else U.fs = null;
  const sozlu = U.soz && now - U.soz.t0 < U.soz.n - 400 ? P.find(p => p.id === U.soz.id) : null;
  for (const p of P) { const o = C.p[p.id], sec = U.sec === p.id, kn = sozlu === p, z = 1 - cik(k01((now - (U.bas[p.id] || -9e9)) / 450)), f = U.fs && (U.fs.a === p || U.fs.b === p), oteki = f ? (U.fs.a === p ? U.fs.b : U.fs.a) : sozlu && !kn ? sozlu : null, yon = oteki ? Math.sign(oteki.x - p.x) : Math.abs(p.x - 200) < 12 ? 0 : p.x < 200 ? 1 : -1, eg = f ? yon * (0.055 + Math.sin(t * 2) * 0.012) : 0;
    if (hed === p.id || sec) isik(c, p.x, p.y - p.s * 0.5, p.s * 0.62, hed === p.id && E.k === "katl" ? "255,60,50" : "255,220,130", hed === p.id ? 0.85 : 0.42);
    const bo = p.s * (hed === p.id ? 1.05 : 1), yz = hed === p.id ? { sadr: "gururlu", kaptan: "gururlu", bahsis: "mutlu", katl: "saskin" }[E.k] : duygu(o.sad), ka = kaKim(p.id), [oturus, el] = durus(p.id);
    // üç kat büyük çizilip küçültülür: kumaş deseni ve ince çizgiler böyle görünür
    const kisi = c => { c.save(); c.rotate(eg + z * (yon || 1) * 0.05); c.scale(1 / 3, 1 / 3); seated(c, 0, 0, bo * 3, { ...figur(p.L, p.id), kim: p.id, kal: 1, cushion: false, oturus, el: f ? "sakal" : el, dir: yon, t: t + p.x, seed: p.x * 0.7, pose: kn ? "talk" : "lap", say: kn ? true : false, expr: ka === "uyku" ? "uyku" : yz, ...(ka && ka.tut ? ka : null) }); c.restore(); };
    if (kn || ka) { c.save(); c.translate(p.x, p.y); kisi(c); c.restore(); } else seyrek(c, "kb" + p.id, p.x, p.y, [bo * 0.44, bo * 1.02, bo * 0.44, bo * 0.07], [Math.round(bo), yon, yz, f].join(), kisi);
  }
  if (U.fs) { const x = (U.fs.a.x + U.fs.b.x) / 2, y = Math.min(U.fs.a.y - U.fs.a.tepe, U.fs.b.y - U.fs.b.tepe) - 8 + Math.sin(t * 2) * 2; U.fs.x = x; U.fs.y = y; isik(c, x, y, 26, "255,90,70", 0.5 + 0.2 * Math.sin(t * 4)); kutu(c, "#2a0c12", x - 17, y - 10, 34, 20, 10); c.strokeStyle = "#ff8a6a"; c.lineWidth = 1.4; c.stroke(); for (let i = 0; i < 3; i++) oval(c, "#ffd0b0", x - 8 + i * 8, y + Math.sin(t * 6 - i) * 2, 2.4, 2.4); }
  // masa ve eşyalar
  sabit(c, "divanmasa", W, H, masaDur); c.font = "700 9.5px Cormorant Garamond, Georgia, serif"; c.textAlign = "center"; c.textBaseline = "alphabetic";
  for (const k in ESYA) { const e = ESYA[k], sh = sahibi(g, k), p = sh && P.find(q => q.id === sh), tas = E && E.k === k && E.mov; let x = e.x, y = MY, bz = 1; oval(c, "rgba(30,4,8,.42)", e.x, MY + 5, 14, 6.5); c.fillStyle = "#ffe8b8"; c.fillText(e.ad(), e.x, 293.5); if (p) { x = p.x + p.s * 0.125; y = p.y - p.s * 0.36; bz = p.s / 170; } e.X = x; e.Y = y; e.uzak = sh && !p; if (e.uzak) { c.globalAlpha = 0.35; esya(c, k, e.x, MY, 0.9, t); c.globalAlpha = 1; continue; } if (tas) continue;
    const G = U.geri; if (G && G.k === k) { const u = cik(k01((now - G.t) / 300)); if (u >= 1) U.geri = null; else { x = G.x + (x - G.x) * u; y = G.y + (y - G.y) * u; } } if (!sh && k !== "bahsis" && k !== "katl") isik(c, x, y, 24, "255,230,140", 0.5 + 0.3 * Math.sin(t * 4)); esya(c, k, x, y, bz, t); }
  kaCiz(c, t, g, P, !E && !U.fs);
  if (E && E.mov) { isik(c, E.x, E.y - 8, 34, E.k === "katl" ? "255,70,60" : "255,230,150", 0.6); esya(c, E.k, E.x, E.y - 8, 1.5, t); if (!hed && (E.k === "sadr" || E.k === "kaptan") && sahibi(g, E.k) && E.y > 246) { c.strokeStyle = "#ffe48a"; c.lineWidth = 2; masaYol(c); c.stroke(); } }
  if (!U.ogr && !E && P.length) { const u = (t * 0.32) % 1, a = ESYA.bahsis, p = P[P.length > 1 ? 1 : 0], q = cik(k01(u / 0.8)), x = a.X + (p.x - a.X) * q, y = a.Y + (p.y - p.s * 0.5 - a.Y) * q; c.globalAlpha = Math.sin(u * Math.PI) * 0.85; esya(c, "bahsis", x, y, 1.1, t); oval(c, "rgba(255,250,230,.5)", x + 4, y + 10, 9, 9); c.globalAlpha = 1; }
  if (U.soz && now - U.soz.t0 < U.soz.n) { const p = P.find(q => q.id === U.soz.id); if (p) { const a = (now - U.soz.t0) / U.soz.n; bubble(c, clamp(p.x, 92, 308), p.y - p.tepe - 5, U.soz.x, Math.min(1, a * 12, (1 - a) * 8), Math.max(12, 13.5 / s)); } } kaSoz(c, t, s);
  c.restore();
  if (!cv.dataset.kb) { cv.dataset.kb = 1; const yer = e => { const r = cv.getBoundingClientRect(), M = U.m; return [(e.clientX - r.left - M.ox) / M.s, (e.clientY - r.top - M.oy) / M.s]; };
    cv.addEventListener("pointerdown", e => { const [x, y] = yer(e); let en = null, m = 21; for (const k in ESYA) { const q = ESYA[k]; if (q.uzak) continue; const d = Math.hypot(q.X - x, q.Y - y); if (d < m) { m = d; en = k; } } U.el = { k: en, x, y, x0: x, y0: y, mov: false }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* yok */ } });
    cv.addEventListener("pointermove", e => { const E = U.el; if (!E) return; [E.x, E.y] = yer(e); if (E.k && !E.mov && Math.hypot(E.x - E.x0, E.y - E.y0) > 7) { E.mov = true; U.ogr = 1; sound(E.k === "bahsis" ? "coin" : "tik"); } });
    cv.addEventListener("pointercancel", () => { U.el = null; });
    cv.addEventListener("pointerup", e => { const E = U.el; U.el = null; if (!E) return; [E.x, E.y] = yer(e); const g = U.m.g;
      if (E.mov) { const id = kim(E.x, E.y), sh = sahibi(g, E.k); if (id && id !== sh) { U.sec = id; U.bas[id] = performance.now(); return ac("kb-ver", E.k + ":" + id); } if (!id && sh && E.y > 240) return ac("kb-ver", "azl:" + sh); U.geri = { k: E.k, x: E.x, y: E.y - 8, t: performance.now() }; return sound("tap"); }
      if (U.fs && Math.hypot(U.fs.x - E.x, U.fs.y - E.y) < 26) return ac("kb-kulak"); const ka = !E.mov && kaTut(g, E.x, E.y); if (ka) { U.soz = null; return ac("kb-an", ka); } const id = kim(E.x, E.y); if (id) { konus(g, id); U.bas[id] = performance.now(); sound("tap"); return ac("kb-sec", id); } if (Math.abs(E.x - 200) < 38 && E.y > KAFES.y - 8 && E.y < KAFES.y + KAFES.h + 8) sound("tik"); }); }
}
function kim(x, y) { let en = null, m = 1e9; for (const p of U.P) { const d = Math.hypot(p.x - x, (p.y - p.s * 0.5 - y) * 0.8); if (d < p.s * 0.46 && d < m) { m = d; en = p.id; } } return en; }
export const kubbeTut = () => !!(U.el && U.el.mov);
export const kubbeBirak = () => { U.el = null; U.soz = null; };
export function kubbeIs(g, name, arg) {   // sayfanın kendi işleri; dönüş: söylenecek söz
  if (name === "kb-sec") { if (arg && g.court.p[arg]) { if (U.sec !== arg) konus(g, arg); U.sec = arg; } return ""; }
  if (name === "kb-an") return arg.hep ? _t`Divanın ${arg.n} anı tamam! Şan +6, altın +${arg.altin}` : arg.ilk ? _t`Divanda yeni an: ${arg.n}/8` : "";
  if (name === "kb-kulak") { const C = g.court, s = plotSuspect(g); if (!fisilti(g) || !s) return ""; C.kulakAt = monthIdx(g); C.plot = clamp((C.plot || 0) - 5, 0, 100); U.sec = s; return _t`Kulak kabarttın: ${PASHAS[s].short} arkandan konuşuyor. Fısıltı kesildi.`; }
  return null;
}
export function kubbeSayfa(g) {
  const C = g.court, L = alivePashas(g); if (!L.length) return ""; if (!L.includes(U.sec)) U.sec = L.includes(C.sadr) ? C.sadr : L[0];
  const id = U.sec, P = C.p[id], A = armyOfPasha(g, id), c = scaledCost(g, 10), gm = C.sadr === id || C.kaptan === id;
  const d = (k, ic, ad, z = {}) => `<button type="button" class="al-d${z.s || ""}" data-rwp="${k}:${id}"${z.k ? ` disabled title="${esc(z.k)}"` : ""}>${simgeSvg(ic)}<b>${esc(ad)}</b>${z.c ? `<u>${sayi(z.c)}</u>` : ""}</button>`;
  const o = (ic, ad, v, kir) => `<div class="al-o${kir ? " kirik" : ""}">${simgeSvg(ic)}<span>${esc(ad)}</span><i style="--k:${Math.round(v)}%"></i></div>`, b = (ic, ad, v) => `<span title="${esc(ad)}">${simgeSvg(ic)}<b>${v}</b><small>${esc(ad)}</small></span>`;
  const t = (tab, ic, ad) => `<button type="button" class="al-d" data-rw="court-tam" data-arg="${tab}">${simgeSvg(ic)}<b>${esc(ad)}</b></button>`;
  return `<div class="im al kb"><div class="im-l"><canvas id="kb-cv" aria-label="${esc(_t("Kubbealtı"))}"></canvas></div><div class="im-r">
    <div class="al-yz" data-bl="${esc(_t("Vezirler"))}" data-bi="konus">${L.map(q => `<button type="button" class="${q === id ? "on" : ""}" data-rw="kb-sec" data-arg="${q}" aria-label="${esc(PASHAS[q].name)}"><img src="${yuz(q, C.p[q].sad)}" alt=""></button>`).join("")}</div>
    <div class="al-k" data-bl="${esc(_t("Vezirler"))}" data-bi="tac"><div class="al-b"><img src="${yuz(id, P.sad)}" alt=""><div><b>${esc(PASHAS[id].name)}</b><small>${esc(gorev(g, id))} · ${esc(_t`${pashaAge(g, id)} yaşında`)}${A ? " · " + esc(PROV[A.p].name) : ""}</small></div></div>
      <div class="al-os">${o("hediye", _t("Sadakat"), P.sad, P.sad < 30)}</div><div class="kb-b">${b("kilic", _t("Sevk"), P.sevk)}${b("divan", _t("Siyaset"), P.siyaset)}${b("gemi", _t("Deniz"), P.deniz)}</div>
      <div class="al-ds">${d("konus", "konus", _t("Baş başa konuş"), { s: " ana", k: pasaLock(g, id) })}${d("bahsis", "kese", _t("Bahşiş"), { c, k: g.c.osm.gold < c && _t("Hazine yetmiyor.") })}${C.sadr !== id ? d("sadr", "terazi", _t("Sadrazam yap")) : ""}${C.kaptan !== id ? d("kaptan", "gemi", _t("Kaptan yap")) : ""}${gm ? d("azl", "geri", _t("Görevden al")) : ""}${d("katl", "kilic", _t("İdam ettir"), { s: " kb-kan" })}</div></div>
    <div class="al-m" data-bl="${esc(_t("Meclis"))}" data-bi="divan">${C.plot != null ? o("kulak", _t("Fesat"), C.plot, C.plot >= 30) : ""}<div class="al-ds">${t("pad", "tac", _t("Padişah"))}${t("tas", "harita", _t("Taşra"))}${t("mec", "cami", _t("Meclis"))}${t("sar", "kapi", _t("Saray"))}</div></div></div></div>`;
}
window.__kb = { U, ESYA, MY };
