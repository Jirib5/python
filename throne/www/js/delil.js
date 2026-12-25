// Delil (2.21): Divan-ı Mezalim'de gerçeği artık zar değil padişahın eli bulur. Dört kısa iş, dava türüne göre:
//  yirtik (yırtık mektubu birleştir) · defter (mum ışığında üç bozuk satır) · sahit (sözü farklı şahit) · terazi (tartıyı dengele).
//  delilAc(g, tur) → true gerçek bulundu, false bulunamadı, null "kâtiplere bırak" (eski usul: zar atılır).
import { _t } from "./i18n.js";
import { T } from "./court.js";
import { clamp } from "./util.js";
import { sound } from "./audio.js";
import { masaOyunu, masa, masaOn, masaKapat, yaziCiz } from "./elmasa.js";
import { titre } from "./titresim.js";
import { drawTalker } from "./talker.js";
import { simgeCiz } from "./simge.js";
import { oval, ciz, cokgen, kutu, dusey, isik } from "./mektepsayfa.js";
import { azHareket, k01, cik, has } from "./canli.js";

export { masaOyunu, masa, yaziCiz, masaOn as delilOn, masaKapat as delilKapat };
const TAU = Math.PI * 2, KAGIT = "#ead9b0", MUR = "#3a2416";
export const DELIL = { toprak: "defter", vergi: "defter", vakif: "defter", tefeci: "defter", kilise: "defter", cinayet: "sahit", hirsiz: "sahit", kadi: "sahit", derbent: "sahit", yolsuz: "yirtik", miras: "yirtik", su: "yirtik", narh: "terazi", zorba: "terazi", gedik: "terazi", define: "defter", at: "sahit", cocuk: "sahit", gemi: "yirtik", tas: "terazi", kopru: "defter" };
const BAS = { yirtik: () => _t("Yırtık kâğıdı birleştir"), defter: () => _t("Üç bozuk satırı bul"), sahit: () => _t("Farklı konuşanı bul"), terazi: () => _t("Teraziyi dengele") };
const OYUN = {
  // ---------------------------------------------------------------- yırtık kâğıt: 3×2 parça
  yirtik: {
    kur(O) {
      const [w, h] = O.b, dik = h > w; O.pw = 264; O.ph = 212; O.px = dik ? (w - O.pw) / 2 : 40; O.py = dik ? 74 : 92; const V = (i, j) => [i * O.pw / 3, j * O.ph / 2], ken = (a, b, n) => { const L = []; for (let k = 1; k < 5; k++) { const u = k / 5, d = (has(n * 9 + k) - 0.5) * 20; L.push([a[0] + (b[0] - a[0]) * u + (b[1] - a[1] ? d : 0), a[1] + (b[1] - a[1]) * u + (b[0] - a[0] ? d : 0)]); } return L; }, yat = (i, j) => j === 0 || j === 2 ? [] : ken(V(i, j), V(i + 1, j), 3 + i + j * 5), dus = (i, j) => i === 0 || i === 3 ? [] : ken(V(i, j), V(i, j + 1), 40 + i * 3 + j);
      const S = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5); O.P = [];
      for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const n = S[j * 3 + i], kx = n % 3, ky = Math.floor(n / 3), m = [(i + 0.5) * O.pw / 3, (j + 0.5) * O.ph / 2], hx = dik ? 66 + kx * 114 : 372 + kx * 98, hy = dik ? 372 + ky * 126 : 130 + ky * 132; O.P.push({ m, L: [V(i, j), ...yat(i, j), V(i + 1, j), ...dus(i + 1, j), V(i + 1, j + 1), ...yat(i, j + 1).reverse(), V(i, j + 1), ...dus(i, j).reverse()], x: hx - m[0], y: hy - m[1] }); }
      const cv = O.kg = document.createElement("canvas"); cv.width = O.pw * 3; cv.height = O.ph * 3; const c = cv.getContext("2d"); c.scale(3, 3); c.fillStyle = dusey(c, ["#f2e4c0", "#dcc48e"], 0, O.ph); c.fillRect(0, 0, O.pw, O.ph); for (let i = 0; i < 40; i++) oval(c, "rgba(150,100,40,.12)", has(i) * O.pw, has(i * 3) * O.ph, 3 + has(i + 5) * 8, 3); ciz(c, "#b8862e", 2, [[10, 10], [O.pw - 10, 10], [O.pw - 10, O.ph - 10], [10, O.ph - 10], [10, 10]]);
      c.strokeStyle = "#a8781c"; c.lineWidth = 3; c.beginPath(); c.arc(132, 34, 15, 2.6, 6.9); c.moveTo(120, 48); c.lineTo(120, 16); c.moveTo(128, 48); c.lineTo(128, 13); c.moveTo(136, 48); c.lineTo(136, 16); c.stroke(); for (let i = 0; i < 5; i++) yaziCiz(c, 26, 70 + i * 21, 210 - (i === 4 ? 90 : 0), 7 + i, MUR, 1.25); oval(c, "#8a1620", 50, 172, 21, 21); oval(c, "#c0303a", 50, 172, 17, 17); c.strokeStyle = "#ffd0a0"; c.lineWidth = 2; c.beginPath(); c.arc(48, 172, 9, 0.6, 5.7); c.stroke(); oval(c, "#ffd0a0", 58, 172, 2, 2);
    },
    ciz(c, O, t) {
      c.save(); c.translate(O.px, O.py); kutu(c, "rgba(0,0,0,.3)", -6, -6, O.pw + 12, O.ph + 12, 6); c.setLineDash([6, 5]); c.strokeStyle = "rgba(255,226,160,.5)"; c.lineWidth = 1.6; c.strokeRect(0, 0, O.pw, O.ph); c.restore();
      for (const p of O.P.slice().sort((a, b) => (b.tam ? 1 : 0) - (a.tam ? 1 : 0) || (a === O.el ? 1 : 0) - (b === O.el ? 1 : 0))) { const e = p === O.el; c.save(); c.translate(p.tam ? O.px : p.x, p.tam ? O.py : p.y); const yol = () => { c.beginPath(); p.L.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); }; if (!p.tam) { c.save(); c.translate(e ? 5 : 2, e ? 9 : 4); yol(); c.fillStyle = "rgba(0,0,0,.42)"; c.fill(); c.restore(); } yol(); c.save(); c.clip(); c.drawImage(O.kg, 0, 0, O.pw, O.ph); c.restore(); c.strokeStyle = p.tam ? "rgba(140,96,40,.35)" : e ? "#fff2c8" : "#fbf0d0"; c.lineWidth = p.tam ? 1 : 2; c.stroke(); if (p.tam && t - p.tam < 0.4) { c.fillStyle = `rgba(255,240,180,${0.7 * (1 - (t - p.tam) / 0.4)})`; c.fill(); } c.restore(); }
    },
    bas(O, x, y) { let b = null, en = 62; for (const p of O.P) if (!p.tam) { const d = Math.hypot(x - p.x - p.m[0], (y - p.y - p.m[1]) * 0.9); if (d < en) { en = d; b = p; } } if (b) { O.el = b; O.ex = x - b.x; O.ey = y - b.y; O.P.push(O.P.splice(O.P.indexOf(b), 1)[0]); sound("page"); } },
    oyna(O, x, y) { if (O.el) { O.el.x = x - O.ex; O.el.y = y - O.ey; } },
    birak(O) { const p = O.el; O.el = null; if (!p) return; if (Math.hypot(p.x - O.px, p.y - O.py) < 34) { p.tam = O.t; sound("wood2"); titre(14); if (O.P.every(q => q.tam)) O.bit(true); } else { p.x = clamp(p.x, 24 - p.m[0], O.b[0] - 24 - p.m[0]); p.y = clamp(p.y, 40 - p.m[1], O.b[1] - 30 - p.m[1]); } },
    ipucu: O => { const p = O.P.find(q => !q.tam); return p && [[p.x + p.m[0], p.y + p.m[1]], [O.px + p.m[0], O.py + p.m[1]]]; },
  },
  // ---------------------------------------------------------------- defter: ışık gezdir, bozuk satıra dokun
  defter: {
    kur(O) {
      const [w, h] = O.b, dik = h > w, n = dik ? 9 : 12, K = [...Array(n).keys()].sort(() => Math.random() - 0.5).slice(0, 3); O.x = w / 2; O.y = h / 2; O.dik = dik; const ic = ["basak", "at", "kese", "sandik", "agac", "kazan"], w1 = dik ? w - 48 : (w - 84) / 2, sh = dik ? (h - 120) / 9 : (h - 100) / 6;
      O.S = [...Array(n).keys()].map(i => ({ x: dik ? 24 : 32 + Math.floor(i / 6) * (w1 + 20), y: (dik ? 74 : 72) + (dik ? i : i % 6) * sh, w: w1, h: sh, n: i * 13 + Math.floor(Math.random() * 60), s: ic[Math.floor(Math.random() * 6)], v: 10 + Math.floor(Math.random() * 89), k: K.indexOf(i) })); O.R = 74 + T(O.g, "gozlem") * 0.3;
    },
    ciz(c, O, t) {
      const [w, h] = O.b; kutu(c, "#5a2a16", 12, 54, w - 24, h - 72, 8); if (O.dik) { c.fillStyle = dusey(c, ["#f0e2bc", "#dcc692"], 60, h - 24); c.fillRect(19, 61, w - 38, h - 86); } else for (const k of [0, 1]) { const x = k ? w / 2 + 1 : 20, W2 = w / 2 - 21, q = c.createLinearGradient(x, 0, x + W2, 0); q.addColorStop(k ? 0 : 1, "#b89a62"); q.addColorStop(k ? 0.16 : 0.84, "#eddcb2"); q.addColorStop(k ? 1 : 0, "#f0e2bc"); c.fillStyle = q; c.fillRect(x, 60, W2, h - 84); }
      for (const s of O.S) { const m = s.y + s.h / 2 + (s.k === 1 ? -s.h * 0.24 : 0), r = s.k === 0 ? "#a8483a" : MUR; ciz(c, "rgba(120,80,40,.35)", 1, [[s.x, s.y + s.h], [s.x + s.w, s.y + s.h]]); simgeCiz(c, s.s, s.x + 15, m, 21, r); if (s.k === 2) { oval(c, "rgba(130,120,104,.6)", s.x + s.w - 24, m, 26, s.h * 0.34); oval(c, "rgba(240,226,188,.65)", s.x + s.w - 30, m - 2, 15, s.h * 0.2); } yaziCiz(c, s.x + 34, m + 1, s.w - 92, s.n, r, s.k === 1 ? 0.75 : 1); c.font = `700 ${s.k === 1 ? 14 : 18}px "Cormorant Garamond", Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = s.k === 2 ? "#5a1018" : r; c.fillText(String(s.v), s.x + s.w - 24, m); if (s.k === 1) ciz(c, "rgba(120,80,40,.35)", 1, [[s.x, s.y + s.h * 0.56], [s.x + s.w, s.y + s.h * 0.56]]);
        if (s.ok) { const u = cik(k01((t - s.ok) * 3)); c.strokeStyle = "#c0202c"; c.lineWidth = 3; c.beginPath(); c.ellipse(s.x + s.w / 2, s.y + s.h / 2, s.w * 0.52, s.h * 0.52, -0.02, -1.2, -1.2 + TAU * u); c.stroke(); } if (s.yok && t - s.yok < 0.8) { c.globalAlpha = 1 - (t - s.yok) / 0.8; ciz(c, "#4a3a30", 3, [[s.x + s.w / 2 - 9, m - 9], [s.x + s.w / 2 + 9, m + 9]]); ciz(c, "#4a3a30", 3, [[s.x + s.w / 2 + 9, m - 9], [s.x + s.w / 2 - 9, m + 9]]); c.globalAlpha = 1; } }
      const f = azHareket() ? 1 : 1 + 0.025 * Math.sin(t * 9) + 0.015 * Math.sin(t * 21), R = O.R * f, q = c.createRadialGradient(O.x, O.y, R * 0.45, O.x, O.y, R * 1.35), a = O.son ? 0.25 : 0.86; q.addColorStop(0, "rgba(20,8,4,0)"); q.addColorStop(1, `rgba(14,6,4,${a})`); c.fillStyle = q; c.fillRect(-900, -900, w + 1800, h + 1800); isik(c, O.x, O.y, R * 1.2, "255,190,90", 0.2);
      const mx = O.x + R * 0.8 * (O.x + R > w ? -1 : 1), my = Math.min(h - 16, O.y + R * 0.5); kutu(c, "#c89a3a", mx - 12, my + 13, 24, 5, 2); kutu(c, "#f4e8c8", mx - 5, my - 9, 10, 23, 2); oval(c, "#ffb040", mx, my - 17, 4.4 * f, 9 * f); oval(c, "#fff4c4", mx, my - 15, 2, 5);
    },
    bas(O, x, y) { O.bx = x; O.by = y; O.mov = 0; const d = Math.hypot(x - O.x, y - O.y); O.yakin = d < O.R * 1.15; if (!O.yakin) { O.x = x; O.y = y; } O.ox = O.x; O.oy = O.y; },
    oyna(O, x, y) { if (Math.hypot(x - O.bx, y - O.by) > 9) O.mov = 1; if (O.mov) { O.x = clamp(O.ox + x - O.bx, 10, O.b[0] - 10); O.y = clamp(O.oy + y - O.by, 60, O.b[1] - 14); } },
    birak(O, x, y) { if (O.mov || !O.yakin) return; const s = O.S.find(q => x > q.x - 8 && x < q.x + q.w + 8 && y > q.y && y < q.y + q.h); if (!s || s.ok) return; if (s.k >= 0) { s.ok = O.t; sound("tik"); titre(16); if (O.S.filter(q => q.ok).length > 2) O.bit(true); } else { s.yok = O.t; O.kalan -= 5; sound("wood"); } },
    ipucu: O => { const s = O.S.find(q => q.k >= 0 && !q.ok); return O.t < 6 && [[O.x, O.y], [O.x + (O.x < O.b[0] / 2 ? 90 : -90), O.y + 10], s]; },
  },
  // ---------------------------------------------------------------- şahitler: üç kişi anlatır, birinin sözü farklı
  sahit: {
    kur(O) { O.el2 = O.el2 || 0; const H = [["fener", "lale"], ["kapi", "agac"], ["at", "gemi"], ["kilic", "sandik"], ["kese", "sofra"]].sort(() => Math.random() - 0.5).slice(0, O.el2 ? 4 : 3).map(p => Math.random() < 0.5 ? p : p.slice().reverse()), f = Math.floor(Math.random() * H.length); O.far = Math.floor(Math.random() * 3); O.K = [0, 1, 2].map(i => ({ s: H.map((p, k) => p[i === O.far && k === f ? 1 : 0]), t0: -99, dn: 0 })); O.kn = O.K[0]; O.sec = -1; },
    ciz(c, O, t) {
      const [w, h] = O.b, dik = h > w, n = 3, sz = dik ? 236 : 212, y0 = h - (dik ? 118 : 66); c.fillStyle = dusey(c, ["#3a4a4e", "#6a5a44"], 0, h); c.fillRect(-900, -900, w + 1800, h + 1800); for (let i = -6; i < 16; i++) { c.fillStyle = "rgba(240,220,170,.08)"; c.beginPath(); c.arc(i * 80 + 40, y0 - 180, 36, Math.PI, 0); c.lineTo(i * 80 + 76, y0); c.lineTo(i * 80 + 4, y0); c.fill(); }
      O.K.forEach((k, i) => { const x = w * (i + 0.5) / n, a = t - k.t0, L = k.s.length, kn = a < L * 0.62; if (a < L * 0.62 + 1.6) isik(c, x, y0 - 120, 100, "255,230,160", 0.3); c.save(); c.beginPath(); c.rect(x - w / n / 2, 0, w / n, y0); c.clip(); drawTalker(c, x, y0 + 26, sz, "sen", { look: LOOK[(O.el2 * 3 + i) % LOOK.length], t: t + i, seed: i * 3 + 1, talk: kn ? 1 : 0, expr: O.son && i === O.far ? "saskin" : k.yok ? "uzgun" : kn ? "sakin" : "dusunceli" }); c.restore(); });
      c.fillStyle = "#4a2a16"; c.fillRect(-900, y0, w + 1800, h - y0 + 900); c.fillStyle = "#b87a42"; c.fillRect(-900, y0, w + 1800, 4);
      O.K.forEach((k, i) => { const x = w * (i + 0.5) / n, a = t - k.t0, L = k.s.length, son = L * 0.62 + 1.6, bw = Math.min(w / n - 8, L * 31 + 14); if (a < son) { const z = cik(k01(a * 6)) * k01((son - a) * 4), y = dik ? 256 : 72; c.save(); c.translate(x, y); c.scale(z, z); c.translate(-x, -y); kutu(c, "#fff6e2", x - bw / 2, y - 22, bw, 44, 12); cokgen(c, "#fff6e2", [[x - 7, y + 20], [x + 7, y + 20], [x, y + 32]]); k.s.forEach((s, j) => { if (a > j * 0.62) simgeCiz(c, s, x + (j - (L - 1) / 2) * (bw - 12) / L, y, 27 * cik(k01((a - j * 0.62) * 6)), "#5a1a24"); }); c.restore(); }
        else if (!k.dn) { const z = 1 + 0.06 * Math.sin(t * 4 + i); kutu(c, "#fff6e2", x - 22 * z, (dik ? 256 : 72) - 18 * z, 44 * z, 34 * z, 12); for (const d of [-9, 0, 9]) oval(c, "#5a1a24", x + d, dik ? 255 : 71, 3, 3); }
        const hz = O.K.every(q => q.dn), by = y0 + (dik ? 60 : 35), W2 = Math.min(150, w / n - 14); kutu(c, hz && !k.yok ? "#8a1e28" : !hz && !k.dn ? "#2f5a4a" : "rgba(60,30,26,.8)", x - W2 / 2, by - 21, W2, 42, 13); if ((hz && !k.yok) || (!hz && !k.dn)) { c.strokeStyle = "#e8c27a"; c.lineWidth = 1.6; c.beginPath(); c.roundRect(x - W2 / 2, by - 21, W2, 42, 13); c.stroke(); } c.font = '700 18px "Cormorant Garamond", Georgia, serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = (hz && !k.yok) || (!hz && !k.dn) ? "#fff0d0" : "rgba(255,236,200,.4)"; c.fillText(k.yok ? "✕" : hz ? _t("Bu farklı") : k.dn ? "✓" : _t("Dinle"), x, by + 1); });
      for (const i of [0, 1]) oval(c, i < O.el2 || (O.son && O.ok) ? "#e8c05a" : "rgba(255,240,200,.35)", (dik ? w / 2 - 9 : w / 2 + 122) + i * 17, dik ? 196 : 24, 5, 5);
    },
    bas(O, x, y) { const [w, h] = O.b, i = clamp(Math.floor(x / w * 3), 0, 2), k = O.K[i], y0 = h - (h > w ? 118 : 66); if (y > y0 && O.K.every(q => q.dn) && !k.yok) { if (i === O.far) { sound("clang"); titre(20); if (O.el2) return O.bit(true); O.el2 = 1; OYUN.sahit.kur(O); } else { k.yok = 1; O.kalan -= 8; sound("hit"); O.mesaj = [_t("Onun sözü aynıydı."), O.t]; } return; } if (O.K.some(q => O.t - q.t0 < q.s.length * 0.62)) return; k.t0 = O.t; k.dn = 1; sound("tap"); },
    oyna() {}, birak() {}, ipucu: () => null,
  },
  // ---------------------------------------------------------------- terazi: ağırlık koy, kefeler eşitlensin
  terazi: {
    kur(O) { const G = [1, 2, 3, 5, 8]; let S = 0; while (S < 6 || S > 16 || G.includes(S)) S = G.reduce((a, b) => a + (Math.random() < 0.5 ? b : 0), 0); O.S = S; O.G = G.map((v, i) => ({ v, i, u: 0, x: 0, y: 0 })); O.aci = -0.3; O.hiz = 0; O.den = 0; },
    ciz(c, O, t) {
      const [w, h] = O.b, dik = h > w, X = w / 2, Y = dik ? 150 : 114, K = dik ? 112 : 168, R = O.G.reduce((a, q) => a + (q.u && q !== O.el ? q.v : 0), 0), fark = clamp((R - O.S) / 9, -1, 1) * 0.3; masa(c, w, h); isik(c, X, Y + 60, 260, "255,190,90", 0.22);
      const dt = Math.min(0.05, t - (O.ct || t)); O.ct = t; O.hiz += ((fark - O.aci) * 30 - O.hiz * 4.6) * dt; O.aci = clamp(O.aci + O.hiz * dt, -0.36, 0.36); const denk = R === O.S; O.den = denk && !O.el ? O.den + dt : 0; if (O.den > 1.1 && !O.son) O.bit(true); const a = O.aci, dy = dik ? 128 : 102;
      kutu(c, "#8a5a1c", X - 5, Y - 4, 10, h - Y - (dik ? 190 : 92), 3); oval(c, "#6a4010", X, h - (dik ? 192 : 92), 52, 9); oval(c, "#c8922c", X, h - (dik ? 196 : 96), 52, 9); const ux = Math.cos(a) * K, uy = Math.sin(a) * K; ciz(c, "#7a4e14", 9, [[X - ux, Y - uy], [X + ux, Y + uy]]); ciz(c, "#e8bc50", 5, [[X - ux, Y - uy], [X + ux, Y + uy]]); oval(c, "#ffe08a", X, Y, 9, 9); c.save(); c.translate(X, Y); c.rotate(a); cokgen(c, denk ? "#7ad070" : "#ffe08a", [[-4, 0], [0, -34], [4, 0]]); c.restore(); c.strokeStyle = "rgba(255,230,170,.7)"; c.lineWidth = 2; c.beginPath(); c.arc(X, Y, 42, -Math.PI / 2 - 0.36, -Math.PI / 2 + 0.36); c.stroke(); oval(c, denk ? "#7ad070" : "#ffe6ae", X, Y - 46, 3.4, 3.4);
      const kefe = (x, y) => { for (const d of [-46, 0, 46]) ciz(c, "#d8b060", 1.6, [[x, y], [x + d, y + dy]]); c.fillStyle = dusey(c, ["#f0cc6a", "#9a6a1c"], y + dy, y + dy + 22); c.beginPath(); c.moveTo(x - 54, y + dy); c.quadraticCurveTo(x, y + dy + 34, x + 54, y + dy); c.fill(); oval(c, "#ffe49a", x, y + dy, 54, 6); }; const L = [X - ux, Y - uy], S = [X + ux, Y + uy]; O.kef = [S[0], S[1] + dy]; esya(c, O.esya, L[0], L[1] + dy + 2); kefe(...L); const top = O.G.filter(q => q.u && q !== O.el), en = q => (13 + q.v * 1.5) * 1.7, tw = top.reduce((a, q) => a + en(q), 0), z = Math.min(1, 100 / (tw || 1)); let n = -tw / 2; for (const q of top) { q.x = S[0] + (n + en(q) / 2) * z; q.y = S[1] + dy + 2; n += en(q); } for (const q of top) dirhem(c, q, 0.84); kefe(...S);
      O.G.forEach((q, i) => { const hx = w / 2 + (i - 2) * (dik ? 66 : 92), hy = h - (dik ? 100 : 28); oval(c, "rgba(0,0,0,.35)", hx, hy + 2, 27, 6); q.hx = hx; q.hy = hy; if (!q.u && q !== O.el) { q.x = hx; q.y = hy; dirhem(c, q, 1); } }); if (O.el) { isik(c, O.kef[0], O.kef[1], 70, "255,230,150", 0.4); dirhem(c, O.el, 1.15); }
      if (O.den > 0.1) { c.strokeStyle = "#7ad070"; c.lineWidth = 5; c.beginPath(); c.arc(X, Y - 46, 12, -Math.PI / 2, -Math.PI / 2 + TAU * k01(O.den / 1.1)); c.stroke(); }
    },
    bas(O, x, y) { let b = null, en = 40; for (const q of O.G) { const d = Math.hypot(x - q.x, y - q.y + 16); if (d < en) { en = d; b = q; } } if (b) { O.el = b; O.yu = b.u; O.bx = x; O.by = y; O.mov = 0; b.x = x; b.y = y + 14; sound("tap"); } },
    oyna(O, x, y) { if (O.el) { if (Math.hypot(x - O.bx, y - O.by) > 9) O.mov = 1; O.el.x = x; O.el.y = y + 14; } },
    birak(O, x, y) { const q = O.el; O.el = null; if (!q) return; q.u = O.mov ? (x > O.b[0] / 2 - 10 && y < q.hy - 34 ? 1 : 0) : O.yu ? 0 : 1; sound(q.u ? "clang" : "wood"); titre(8); },
    ipucu: O => O.t < 7 && !O.G.some(q => q.u) && O.kef && [[O.G[3].hx, O.G[3].hy - 14], O.kef],
  },
};
const LOOK = [["#c98f62", "#6a5a3a", "takke", "#4a3a2c", 45], ["#e0b48c", "#2a5560", "orfi", "#8a7a6a", 58], ["#cf9a70", "#6a2a3a", "kulah", "#2a1a10", 30], ["#d9a57c", "#3f6a4a", "takke", "#cfc8bc", 66], ["#c08a62", "#5a4a86", "kulah", "#1a1410", 36], ["#e6bd98", "#7a4a22", "orfi", "#5a4a3a", 50]].map(([skin, robe, hat, beard, age]) => ({ full: true, age, skin, robe, trim: "#c9a24a", inner: "#ece0c4", hat, cap: "#efe6d0", beard, beardLen: 0.5, mustache: true, plume: false }));
function dirhem(c, q, z) { const r = 11 + q.v * 1.5; c.save(); c.translate(q.x, q.y); c.scale(z, z); c.fillStyle = "#6a4a1c"; c.beginPath(); c.moveTo(-r - 2, 2); c.lineTo(-r * 0.72, -r * 1.7); c.lineTo(r * 0.72, -r * 1.7); c.lineTo(r + 2, 2); c.fill(); cokgen(c, "#d8a83c", [[-r, 0], [-r * 0.68, -r * 1.6], [r * 0.68, -r * 1.6], [r, 0]]); kutu(c, "#ffdc7a", -r * 0.3, -r * 1.6 - 6, r * 0.6, 7, 2); c.font = `700 ${Math.round(r * 0.95)}px "Cormorant Garamond", Georgia, serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#4a2a08"; c.fillText(String(q.v), 0, -r * 0.72); c.restore(); }
function esya(c, k, x, y) {
  if (k === "gedik") { oval(c, "#5a2a14", x, y - 4, 32, 9); c.fillStyle = dusey(c, ["#e08a4a", "#8a3e18"], y - 50, y); c.beginPath(); c.moveTo(x - 30, y - 48); c.bezierCurveTo(x - 44, y - 16, x - 22, y, x, y); c.bezierCurveTo(x + 22, y, x + 44, y - 16, x + 30, y - 48); c.fill(); oval(c, "#ffb87a", x, y - 48, 31, 7); oval(c, "#4a1c0c", x, y - 48, 26, 5); return; }
  if (k === "zorba") { for (const [a, b] of [[-17, 0], [17, 0], [0, -17]]) { cokgen(c, "#d8b684", [[x + a - 17, y + b], [x + a - 15, y + b - 24], [x + a + 15, y + b - 24], [x + a + 17, y + b]]); ciz(c, "#9a6a34", 2, [[x + a - 9, y + b - 24], [x + a + 9, y + b - 24]]); } return; }
  if (k === "tas") { oval(c, "#4a1a24", x, y - 5, 36, 9); oval(c, "#8a2a3a", x, y - 8, 34, 8); cokgen(c, "#d8203c", [[x - 24, y - 34], [x - 13, y - 48], [x + 13, y - 48], [x + 24, y - 34], [x, y - 7]]); cokgen(c, "#ff8a94", [[x - 13, y - 48], [x + 13, y - 48], [x + 8, y - 34], [x - 8, y - 34]]); cokgen(c, "#f04a60", [[x - 8, y - 34], [x + 8, y - 34], [x, y - 7]]); return; }
  oval(c, "#8a4e1c", x, y - 9, 40, 15); oval(c, "#d8923e", x, y - 14, 39, 16); oval(c, "#efb868", x - 5, y - 19, 28, 9); for (const d of [-16, -2, 12]) ciz(c, "#9a5a20", 2.4, [[x + d, y - 26], [x + d + 8, y - 8]]);
}

export function delilAc(g, id) {
  const tur = DELIL[id] || "defter";
  return masaOyunu(g, { tur, esya: id, Y: OYUN[tur], bas: BAS[tur](), iyi: _t("Gerçek ortada!"), kotu: _t("Mum bitti, iz kayboldu."), cik: _t("Kâtiplere bırak"), sure: 42 + T(g, "gozlem") * 0.2, zemin: tur === "yirtik" || tur === "defter" });
}
