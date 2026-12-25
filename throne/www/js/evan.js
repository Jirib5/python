// Aile anları (2.20): harem odasında kendiliğinden olan sekiz küçük olay. Görürsen dokunursun; görülenler g.court.evl'da birikir, sekizi bitince ev şenlenir.
//  Koordinat aile.js sahnesinin kendisi: 400×300. yer(M, i) → [x, y, yarıçap]; M.u: başlayalı kaç saniye, M.b: dokunulduğu an
import { _t } from "./i18n.js";
import { esc, clamp } from "./util.js";
import { azHareket, k01 } from "./canli.js";
import { person } from "./life.js";
import { ensureHarem } from "./harem.js";
import { courtFx as fx, scaledCost } from "./court.js";
import { oval, ciz, cokgen, kutu, isik } from "./mektepsayfa.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";

const TAU = Math.PI * 2, A = { M: null, son: 0, gor: -99, g: null, soz: null, id: "" };
const defter = g => g.court.evl || (g.court.evl = {});
const huz = (g, n) => { const H = ensureHarem(g); if (H) H.huzur = clamp(H.huzur + n, 0, 100); }, H1 = (g, k, n) => { const H = ensureHarem(g), p = H && H[k]; if (p && p.alive !== false && p.sev != null) p.sev = clamp(p.sev + n, 0, 100); };
const cocuk = (g, n) => { const H = ensureHarem(g); if (H) for (const k of H.kids) if (k.alive && k.sad != null) k.sad = clamp(k.sad + n, 0, 100); };
const v = (M, t, s) => M.b == null ? 0 : k01((t - M.b) / s);
const L = {
  kelebek: { n: () => _t("Odaya giren kelebek"), sn: 13, yer: M => { const u = M.u; return [70 + u * 22, 96 + Math.sin(u * 1.7) * 34, 24]; },
    ciz(c, t, M) { let [x, y] = L.kelebek.yer(M); const q = v(M, t, 0.9); x += (200 - x) * q; y += (74 - y) * q; const k = Math.abs(Math.sin(t * (q >= 1 ? 2.4 : 13))) * 0.85 + 0.15, B = 1 + q; c.save(); c.translate(x, y); c.scale(B, B); c.translate(-x, -y); for (const s of [-1, 1]) { oval(c, "#e8842a", x + s * 7 * k, y - 4, 7.5 * k, 8, s * 0.4); oval(c, "#ffd27a", x + s * 7 * k, y - 4, 3.6 * k, 4.4, s * 0.4); oval(c, "#c85a1c", x + s * 5 * k, y + 5, 5 * k, 5.4, -s * 0.4); } ciz(c, "#2a1410", 2.4, [[x, y - 7], [x, y + 8]]); for (const s of [-1, 1]) ciz(c, "#2a1410", 0.9, [[x, y - 7], [x + s * 4, y - 14]]); c.restore(); },
    dok: g => { huz(g, 2); return _t("Avucuna kondu. Kimse nefes almadı."); } },
  ucurtma: { n: () => _t("Pencerede bir uçurtma"), sn: 14, yer: M => [254 + Math.sin(M.u * 0.9) * 13, 54 + Math.cos(M.u * 1.3) * 12, 26],
    ciz(c, t, M) { const [x, y] = L.ucurtma.yer(M), q = v(M, t, 0.6); c.save(); c.beginPath(); c.rect(226, 14, 56, 94); c.clip(); ciz(c, "#fff6dc", 1, [[x, y + 11], [x - 8, y + 34], [250, 112]]); c.translate(x, y - q * 6); c.rotate(Math.sin(t * 2.4) * 0.2 + q * Math.sin(t * 16) * 0.3); cokgen(c, "#d8303a", [[0, -14], [10, 0], [0, 14], [-10, 0]]); cokgen(c, "#ffd24a", [[0, -14], [10, 0], [0, 0]]); cokgen(c, "#2a8ac0", [[0, 14], [-10, 0], [0, 0]]); for (let i = 0; i < 4; i++) oval(c, i % 2 ? "#ffd24a" : "#d8303a", Math.sin(t * 5 + i) * 4, 18 + i * 5, 2.4, 1.6); c.restore(); },
    dok: g => { cocuk(g, 3); return _t("İpi pencereden çektin. Bahçede çocuklar bağırdı: \"Baba yakaladı!\""); } },
  top: { n: () => _t("Halıdaki top"), sn: 12, yer: M => [20 + (M.sag ? 360 - M.u * 34 : M.u * 34), 268 - Math.abs(Math.sin(M.u * 2.6)) * 12, 26],
    ciz(c, t, M) { let [x, y] = L.top.yer(M); const q = v(M, t, 0.9); y -= Math.sin(q * Math.PI) * 110; oval(c, "rgba(20,4,8,.35)", x, 280, 13, 3.4); c.save(); c.translate(x, y); c.rotate((M.sag ? -1 : 1) * M.u * 2.6); oval(c, "#e8b03a", 0, 0, 12, 12); for (let i = 0; i < 3; i++) { c.fillStyle = i ? i > 1 ? "#2a8a6a" : "#2a5a9a" : "#c0303a"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 12, i * 2.1, i * 2.1 + 1.05); c.fill(); } oval(c, "#fff4d0", 0, 0, 3, 3); c.restore(); oval(c, "rgba(255,255,255,.5)", x - 4, y - 5, 3, 2); },
    dok: g => { cocuk(g, 2); huz(g, 1); return _t("Topa bir vuruş! Tavandaki kandil sallandı. Kimse gördü mü?"); } },
  yavru: { n: () => _t("Yumağa dolanan yavru"), sn: 13, yer: M => [170 + Math.sin(M.u * 0.8) * 34, 274, 26],
    ciz(c, t, M) { const [x, y] = L.yavru.yer(M), q = v(M, t, 0.5), d = Math.cos(M.u * 0.8) > 0 ? 1 : -1, zi = Math.abs(Math.sin(t * 6)) * 5 * (1 - q); c.strokeStyle = "#d8304a"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + d * 28, y + 4); c.bezierCurveTo(x, y + 14, x - d * 24, y - 6, x - d * 52, y + 8); c.stroke(); oval(c, "#d8304a", x + d * 30, y, 8, 8); for (const k of [-3, 0, 3]) ciz(c, "#ff7a8a", 1, [[x + d * 30 - 6, y + k], [x + d * 30 + 6, y - k * 0.6]]); c.save(); c.translate(x, y - zi); c.scale(d, 1); oval(c, "rgba(20,4,8,.3)", 0, 7 + zi, 15, 3); ciz(c, "#e8e2da", 3.4, [[-10, 0], [-18, -8], [-16 + Math.sin(t * 5) * 3, -17]]); oval(c, "#f4efe8", 0, 0, 12, 7.5); for (const k of [-6, 6]) ciz(c, "#f4efe8", 3.4, [[k, 2], [k + 2, 7]]); oval(c, "#f4efe8", 11, -7, 7.5, 6.8); for (const k of [7, 14]) cokgen(c, "#f4efe8", [[k - 3, -11], [k, -18], [k + 3, -11]]); oval(c, "#8a8a94", -3, -3, 5, 3); if (q) for (const k of [9, 14]) { c.strokeStyle = "#2a2020"; c.lineWidth = 1.2; c.beginPath(); c.arc(k, -7, 1.7, Math.PI, TAU); c.stroke(); } else for (const k of [9, 14]) oval(c, "#2a6a8a", k, -8, 1.3, 1.7); oval(c, "#e08a8a", 12, -5, 1.1, 0.8); c.restore(); },
    dok: g => { huz(g, 2); H1(g, "haseki", 2); return _t("Yavruyu ipten kurtardın. Kucağında uyudu."); } },
  kanarya: { n: () => _t("Kandile konan kanarya"), sn: 13, yer: M => { const q = k01(M.u / 1.6); return [180 + (1 - q) * 90, 78 - (1 - q) * 40, 24]; },
    ciz(c, t, M) { const [x, y] = L.kanarya.yer(M), uc = M.u < 1.6, q = v(M, t, 2.2); c.save(); c.translate(x, y); if (!uc) { ciz(c, "#d8b060", 2, [[-22, 9], [22, 9]]); ciz(c, "#d8b060", 1, [[-20, 9], [0, -78]]); ciz(c, "#d8b060", 1, [[20, 9], [0, -78]]); } c.rotate(uc ? -0.2 : Math.sin(t * 3) * 0.06); cokgen(c, "#d89a1c", [[8, -1], [24, 5], [9, 5]]); oval(c, "#ffd43a", 0, 0, 11, 8, -0.2); oval(c, "#ffd43a", -8, -8, 6.4, 6); cokgen(c, "#e8762a", [[-13, -9], [-20, -7 - (q && Math.sin(t * 20) > 0 ? 2 : 0)], [-13, -5]]); oval(c, "#1a1010", -9, -9, 1.2, 1.4); oval(c, "#eab51e", 3, 0 - (uc ? Math.sin(t * 28) * 7 : 0), 8, 4.6, 0.3); if (!uc) for (const k of [-2, 3]) ciz(c, "#c8742a", 1.4, [[k, 6], [k, 10]]); c.restore(); if (M.b != null) for (let i = 0; i < 4; i++) { const u = ((t - M.b) * 0.7 + i * 0.25) % 1; c.fillStyle = `rgba(255,236,170,${1 - u})`; c.font = "18px serif"; c.fillText(i % 2 ? "♪" : "♫", x - 24 - u * 34, y - 12 - u * 30 + Math.sin(u * 7 + i) * 6); } },
    dok: g => { huz(g, 3); return _t("Öyle bir öttü ki nöbetçiler bile kapıda durup dinledi."); } },
  lokum: { n: () => _t("Lokum tepsisi"), sn: 14, yer: M => { const x = M.sag ? 420 - Math.min(M.u, 5) * 34 : -20 + Math.min(M.u, 5) * 34; return [x + (M.sag ? -14 : 14), 236, 32]; },
    ciz(c, t, M) { const d = M.sag ? -1 : 1, x = M.sag ? 420 - Math.min(M.u, 5) * 34 : -20 + Math.min(M.u, 5) * 34, q = v(M, t, 0.7); person(c, x, 290, 88, { t, act: M.u < 5 ? "carry" : "stand", armTo: [0.24, -0.6], dir: d, robe: "#2f7a5e", inner: "#f4ead0", hat: "yasmak", seed: 11, kal: 1 }); const X = x + d * 22, Y = 236; oval(c, "#b8782a", X, Y + 2, 20, 5); oval(c, "#f0c05a", X, Y, 20, 5); for (let i = 0; i < 7; i++) { if (q > 0.4 && i === 6) continue; kutu(c, ["#f08aa8", "#f6e2b8", "#8ac08a"][i % 3], X - 14 + (i % 4) * 7, Y - 6 - (i > 3 ? 5 : 0), 6.4, 5.4, 1.4); } if (q > 0.4 && q < 1) kutu(c, "#f08aa8", X - 3, Y - 12 - q * 50, 7, 6, 1.5); },
    dok: g => { H1(g, "valide", 2); H1(g, "haseki", 2); return _t("Gülsuyulu bir lokum. Cariye güldü: \"Bir tane daha, hünkârım.\""); } },
  inci: { n: () => _t("Dağılan inciler"), sn: 16, coklu: 3, yer: (M, i = 0) => [[92, 262], [214, 252], [322, 266]][i].map((q, k) => k ? q : q + Math.sin(k01(M.u / 2) * 3 + i) * 10).concat(24),
    ciz(c, t, M) { for (let i = 0; i < 3; i++) { if (M.al[i] && M.b == null) continue; let [x, y] = L.inci.yer(M, i); const q = v(M, t, 1); x += (200 - x) * q; y += (190 - y) * q; const n = q ? 1 : 3; for (let k = 0; k < n; k++) { const X = x + (k - 1) * 9 * (1 - q), Y = y + (k % 2) * 5; oval(c, "rgba(20,4,8,.35)", X, Y + 5, 5, 1.6); oval(c, "#d8d0d8", X, Y, 5, 5); oval(c, "#fffafc", X - 1.4, Y - 1.6, 2.6, 2.4); } } if (M.b != null) { const q = v(M, t, 1.2); c.strokeStyle = "#e8bc5a"; c.lineWidth = 1.4; c.beginPath(); c.arc(200, 176, 22, 0.2, Math.PI - 0.2); c.stroke(); for (let i = 0; i < 9; i++) { if (i / 9 > q) break; const a = 0.2 + (Math.PI - 0.4) * i / 8; oval(c, "#fffafc", 200 + Math.cos(a) * 22, 176 + Math.sin(a) * 22, 4, 4); } } },
    dok: g => { H1(g, "haseki", 6); const H = ensureHarem(g); return H && H.haseki && H.haseki.alive ? _t("Üç avuç inciyi topladın. Gerdanlığı hasekinin boynuna sen taktın.") : _t("Üç avuç inciyi topladın. Gerdanlık yeniden sandığa kondu."); } },
  kulak: { n: () => _t("Perdenin ardındaki kulak"), sn: 13, yer: () => [44, 176, 34],
    ciz(c, t, M) { const q = M.b != null, kac = q ? Math.max(0, t - M.b - 0.8) * 150 : 0, u = q ? 1 : 0.5 + 0.5 * Math.sin(M.u * 1.4), x = q ? 58 + kac : 26 + u * 14; c.save(); if (!q) { c.beginPath(); c.moveTo(30, 60); c.lineTo(120, 60); c.lineTo(120, 252); c.lineTo(36, 252); c.lineTo(28, 130); c.closePath(); c.clip(); } person(c, x, 282, 132, { t, act: kac ? "walk" : "stand", run: 1, dir: 1, robe: "#5a4a86", hat: "takke", beard: "#2a1a10", beardLen: 0.3, seed: 8, kal: 1, backTo: kac ? null : [0.16, -0.78] }); c.restore(); },
    dok: g => { fx.pres(g, 1); if (g.court.plot != null) g.court.plot = clamp(g.court.plot - 4, 0, 100); return _t("Bir uşak dinliyordu! Kaçarken pabucunun tekini bıraktı."); } },
};
export const EV_SAY = Object.keys(L).length;
export const evSay = g => Object.keys(defter(g)).filter(k => L[k]).length;
export const evOdul = g => scaledCost(g, 25);
export function evBasla(id, t) { A.id = id; A.M = { id, t0: t, u: 0, b: null, sag: Math.random() < 0.5, al: [] }; }
const sec = g => { const D = defter(g), K = Object.keys(L).filter(k => k !== A.id), y = K.filter(k => !D[k]), H = y.length && Math.random() < 0.8 ? y : K; return H[Math.floor(Math.random() * H.length)]; };
// aile.js her karede çağırır; akis: saat işliyor ve saklambaç yok
export function evCiz(c, t, g, akis) {
  if (A.g !== g) { A.g = g; A.M = null; A.soz = null; } if (t - A.gor > 3 || t < A.gor) { A.M = null; A.son = t - 7; } A.gor = t; if (!akis) A.M = null;
  if (!A.M && akis && !azHareket() && t - A.son > (evSay(g) < EV_SAY ? 14 : 34)) { A.son = t; evBasla(sec(g), t); }
  const M = A.M; if (!M) return; const D = L[M.id]; M.u = M.b != null ? M.bu : t - M.t0; if (M.b != null ? t - M.b > 2.4 : M.u > D.sn) { A.M = null; A.son = t; return; }
  const a = M.b != null ? k01((2.4 - (t - M.b)) * 3) : k01((D.sn - M.u) * 1.6) * k01(M.u * 3 + 0.2);
  if (M.b == null) for (let i = 0; i < (D.coklu || 1); i++) if (!M.al[i]) { const [X, Y, R] = D.yer(M, i); isik(c, X, Y, R * (1.15 + 0.1 * Math.sin(t * 4)), "255,236,150", 0.6 * a); }
  c.save(); c.globalAlpha = a; D.ciz(c, t, M); c.restore();
}
export function evSoz(c, t) { const S = A.soz; if (!S) return; const q = t - S.t; if (q > 3.8 || q < 0) { A.soz = null; return; } c.save(); c.globalAlpha = k01(q * 5) * k01((3.8 - q) * 2); c.font = "600 14.5px Spectral, Georgia, serif"; const R = [""]; for (const w of S.m.split(" ")) { const y = (R[R.length - 1] + " " + w).trim(); if (c.measureText(y).width > 300 && R[R.length - 1]) R.push(w); else R[R.length - 1] = y; }
  const w = Math.max(...R.map(r => c.measureText(r).width)) + 26, h = R.length * 18 + 12, y0 = 290 - h; c.fillStyle = "rgba(40,8,16,.94)"; c.strokeStyle = "#e8c06a"; c.lineWidth = 1.5; c.beginPath(); c.roundRect(200 - w / 2, y0, w, h, 11); c.fill(); c.stroke(); c.fillStyle = "#ffe9b0"; c.textAlign = "center"; c.textBaseline = "middle"; R.forEach((r, i) => c.fillText(r, 200, y0 + 6 + 18 * (i + 0.5))); c.restore(); }
export function evTut(g, x, y, bitti) {
  const M = A.M; if (!M || M.b != null) return false; const D = L[M.id], vur = i => { const [X, Y, R] = D.yer(M, i); return Math.hypot(X - x, (Y - y) * 0.9) <= R; };
  if (D.coklu) { let i = -1; for (let j = 0; j < D.coklu; j++) if (!M.al[j] && vur(j)) { i = j; break; } if (i < 0) return false; M.al[i] = 1; titre(12); if (M.al.filter(Boolean).length < D.coklu) { sound("tik"); return true; } } else if (!vur(0)) return false;
  M.bu = M.u; M.b = A.gor; titre(20); const S = defter(g), ilk = !S[M.id]; S[M.id] = (S[M.id] || 0) + 1; A.soz = { m: D.dok(g), t: A.gor }; sound(M.id === "kulak" ? "kos" : M.id === "kanarya" ? "sahver" : "chime"); const hep = ilk && evSay(g) === EV_SAY; if (hep) { huz(g, 12); cocuk(g, 10); g.c.osm.gold += evOdul(g); } bitti(ilk, hep); return true;
}
export const evlerHtml = g => { const D = defter(g); return `<div class="an-g">${Object.entries(L).map(([k, a]) => `<div class="an-k${D[k] ? "" : " yok"}"><canvas data-evn="${k}" aria-hidden="true"></canvas><b>${D[k] ? esc(a.n()) : "?"}</b><small>${D[k] ? (D[k] > 1 ? "×" + D[k] : "✓") : esc(_t("Aile odası"))}</small></div>`).join("")}</div>`; };
export function evlerCiz(kok, g) {
  const D = defter(g); for (const cv of kok.querySelectorAll("[data-evn]")) { const id = cv.dataset.evn, r = cv.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1), w = r.width || 120, h = r.height || 72; cv.width = Math.round(w * q); cv.height = Math.round(h * q); const c = cv.getContext("2d"); c.scale(q, q);
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#8a3a34"); gr.addColorStop(1, "#5a1f2c"); c.fillStyle = gr; c.fillRect(0, 0, w, h); const M = { id, u: 3.4, b: null, sag: false, al: [] }, [X, Y] = L[id].yer(M, 1), s = h / (id === "lokum" || id === "kulak" ? 100 : 62); c.save(); c.translate(w / 2 - X * s, h * 0.54 - Y * s); c.scale(s, s); L[id].ciz(c, 4.2, M); c.restore();
    if (!D[id]) { c.globalCompositeOperation = "saturation"; c.fillStyle = "#777"; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(20,4,8,.72)"; c.fillRect(0, 0, w, h); } }
}
if (typeof window !== "undefined") window.__ev = { A, L, evBasla };
