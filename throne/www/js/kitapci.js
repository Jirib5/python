// Gerçek kitap (1.57): raftan uçan ciltli yazma önünde açılır. Sayfalar kıvrılarak döner, parmakla da çevrilir;
// yazma satırları mürekkeple sağdan sola yazılır, öğrendiğin söz kenara Türkçe düşülür. Kitabın üstünde düğme yoktur.
import { bookEmblem, BOOK_INFO } from "./books.js";
import { has as rnd, k01, azHareket } from "./canli.js";
import { sound } from "./audio.js";

const TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k, yum = k => { k = k01(k); return k * k * (3 - 2 * k); };
const SERIF = `"Cormorant Garamond", Georgia, serif`, GOV = `"Spectral", Georgia, serif`;
const tuval = (w, h, q) => { const c = document.createElement("canvas"); c.width = Math.round(w * q); c.height = Math.round(h * q); const x = c.getContext("2d"); x.scale(q, q); return [c, x]; };
const koyu = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k))); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

// ---- yazma satırı: bağlı harfler, dik çekişler, noktalar; sağdan sola. k: satırın ne kadarı yazıldı
function satir(c, xSag, y, en, s, tohum, renk, k = 1) {
  c.save(); c.beginPath(); c.rect(xSag - en * k, y - s * 2, en * k + 2, s * 3.2); c.clip(); c.strokeStyle = c.fillStyle = renk; c.lineCap = "round"; c.lineJoin = "round";
  let x = xSag, i = 0; const son = xSag - en;
  while (x > son + s * 1.4) {
    const n = 2 + Math.floor(rnd(tohum + i * 7) * 4), kel = Math.min(x - son, s * (n * 0.62 + 0.5)); c.lineWidth = Math.max(0.8, s * 0.15); c.beginPath(); c.moveTo(x, y - s * 0.1); let px = x;
    for (let j = 0; j < n; j++) { const nx = x - kel * (j + 1) / n, r = rnd(tohum + i * 13 + j * 3); if (r < 0.28) { c.lineTo(px - s * 0.12, y - s * (0.95 + r)); c.moveTo(px - s * 0.12, y - s * 0.05); c.lineTo(nx, y); } else if (r < 0.55) c.quadraticCurveTo((px + nx) / 2, y - s * 0.62, nx, y); else if (r < 0.8) c.quadraticCurveTo((px + nx) / 2, y + s * 0.42, nx, y - s * 0.06); else { c.quadraticCurveTo(px - s * 0.1, y + s * 0.95, nx - s * 0.14, y + s * 0.4); c.moveTo(nx, y); } px = nx; }
    c.stroke(); for (let j = 0; j < n; j++) { const r = rnd(tohum + i * 17 + j); if (r > 0.45) { const nx = x - kel * (j + 0.5) / n, yy = r > 0.72 ? y - s * 0.72 : y + s * 0.52; c.save(); c.translate(nx, yy); c.rotate(0.78); c.fillRect(-s * 0.09, -s * 0.09, s * 0.18, s * 0.18); c.restore(); } }
    x -= kel + s * 0.42; i++;
  }
  c.restore();
}
function gul(c, x, y, r) { c.fillStyle = "#c9962e"; c.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * TAU, q = r * (1 + 0.16 * Math.cos(a * 8)); c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); c.fillStyle = "#1f4a8a"; c.beginPath(); c.arc(x, y, r * 0.55, 0, TAU); c.fill(); c.fillStyle = "#b8322c"; c.beginPath(); c.arc(x, y, r * 0.24, 0, TAU); c.fill(); }
// tezhip başlığı: lacivert zeminde altın rumi
function unvan(c, x, y, w, h) {
  c.fillStyle = "#c9962e"; c.fillRect(x, y, w, h); c.fillStyle = "#173a72"; c.fillRect(x + 2, y + 2, w - 4, h - 4); c.fillStyle = "#c9962e"; c.beginPath(); c.moveTo(x, y); for (let i = 0; i <= 12; i++) c.lineTo(x + w * i / 12, y - (i % 2 ? h * 0.42 : h * 0.12)); c.lineTo(x + w, y); c.fill(); c.strokeStyle = "#e8c464"; c.lineWidth = 1.1;
  for (let i = 0; i < 7; i++) { const a = x + w * (i + 0.5) / 7, m = y + h / 2, r = h * 0.3, d = i % 2 ? 1 : -1; c.beginPath(); c.arc(a, m, r, d * 0.4, d * 0.4 + 4.4, d < 0); c.stroke(); c.fillStyle = i % 2 ? "#d8584a" : "#f2e2b4"; c.beginPath(); c.arc(a, m, r * 0.34, 0, TAU); c.fill(); }
}
function kagit(c, W, H, sol, tohum) {
  const g = c.createLinearGradient(0, 0, W, 0), ic = sol ? 1 : 0; g.addColorStop(ic, "#b99a63"); g.addColorStop(ic ? 0.93 : 0.07, "#dfcb9c"); g.addColorStop(ic ? 0.75 : 0.25, "#f1e2bd"); g.addColorStop(1 - ic, "#e6d3a4"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(120,80,30,${0.03 + rnd(tohum + i) * 0.05})`; c.beginPath(); c.arc(rnd(tohum + i * 3) * W, rnd(tohum + i * 5) * H, 0.6 + rnd(i + tohum) * 2, 0, TAU); c.fill(); }
  for (let i = 0; i < 3; i++) { const x = rnd(tohum + i * 11) < 0.5 ? (sol ? 0 : W) : rnd(tohum + i) * W, y = rnd(tohum + i * 9) < 0.5 ? 0 : H, r = W * (0.12 + rnd(tohum + i * 2) * 0.2), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(110,64,20,.3)"); q.addColorStop(0.8, "rgba(130,84,30,.14)"); q.addColorStop(1, "rgba(130,84,30,0)"); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
}
function sarM(c, m, en) { const L = []; let s = ""; for (const k of String(m).split(/\s+/)) { const d = s ? s + " " + k : k; if (c.measureText(d).width > en && s) { L.push(s); s = k; } else s = d; } if (s) L.push(s); return L; }
// Sayfa: { tur: "levha" | "soz" | "yazma", ... } — k: mürekkebin ilerlemesi
function sayfaCiz(W, H, q, sol, P, b, renk, k = 1) {
  const [cv, c] = tuval(W, H, q), t = (P.no || 0) * 97 + 13; kagit(c, W, H, sol, t); const m = W * 0.1, x0 = sol ? m * 0.85 : m * 1.15, en = W - m * 2, y0 = H * 0.075, y1 = H * 0.925;
  c.strokeStyle = "#c9962e"; c.lineWidth = 2.2; c.strokeRect(x0 - 5, y0, en + 10, y1 - y0); c.strokeStyle = "#a8281e"; c.lineWidth = 0.9; c.strokeRect(x0 - 2, y0 + 3, en + 4, y1 - y0 - 6); c.strokeStyle = "#1f4a8a"; c.strokeRect(x0 - 8, y0 - 3, en + 16, y1 - y0 + 6); c.textAlign = "center";
  if (P.tur === "levha") {
    const cx = W / 2, cy = H * 0.385, r = Math.min(W * 0.31, H * 0.205); c.save(); c.translate(cx, cy); for (const [a, col] of [[1.28, "#c9962e"], [1.2, "#173a72"], [0.98, "#c9962e"], [0.92, "#7a1a1c"]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 96; i++) { const o = i / 96 * TAU, z = r * a * (1 + 0.055 * Math.cos(o * 16)); c[i ? "lineTo" : "moveTo"](Math.cos(o) * z * 0.9, Math.sin(o) * z); } c.fill(); } for (let i = 0; i < 16; i++) { const o = i / 16 * TAU; c.fillStyle = i % 2 ? "#e8c464" : "#d8584a"; c.beginPath(); c.arc(Math.cos(o) * r * 0.98, Math.sin(o) * r * 1.09, r * 0.05, 0, TAU); c.fill(); } bookEmblem(c, 0, 0, r * 0.62, b.id); c.restore();
    let p = Math.min(24, W * 0.105); c.fillStyle = "#7a1712"; do c.font = `700 ${p}px ${SERIF}`; while (sarM(c, b.name, en * 0.94).length > 2 && p-- > 11); const L = sarM(c, b.name, en * 0.94); L.forEach((l, i) => c.fillText(l, cx, H * 0.755 + i * p * 1.02)); const y = (BOOK_INFO[b.id] || {}).author; if (y) { c.font = `italic ${Math.max(10.5, p * 0.6)}px ${GOV}`; c.fillStyle = "#5a3a1a"; sarM(c, y, en).slice(0, 2).forEach((l, i) => c.fillText(l, cx, H * 0.755 + L.length * p * 1.02 + i * p * 0.68)); }
  } else {
    let y = y0 + H * 0.05, alt = y1 - H * 0.035; const s = Math.max(6.2, Math.min(9.5, W * 0.04)), ara = s * 2.55; if (P.bas) { unvan(c, x0, y, en, H * 0.075); y += H * 0.105; }
    if (P.tur === "soz") {   // önce söz ölçülür, kalan yer yazmayla dolar
      let p = Math.min(17.5, W * 0.078), L; const yer = (alt - y) * 0.86; do { c.font = `600 ${p}px ${GOV}`; L = sarM(c, P.soz, en - 6); } while (L.length * p * 1.32 > yer && (p -= 0.5) > 8); const hS = L.length * p * 1.32, bas = alt - hS + p * 0.8; const n = Math.max(0, Math.floor((bas - p * 1.6 - y) / ara)); for (let i = 0; i < n; i++) satir(c, x0 + en - 3, y + s * 1.4 + i * ara, en - 6, s, t + i * 31, i % 5 === 3 ? "#a8281e" : "#2a1a10");
      gul(c, W / 2, bas - p * 1.35, p * 0.36); c.strokeStyle = "rgba(168,40,30,.5)"; c.lineWidth = 0.8; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(W / 2 + d * p * 0.7, bas - p * 1.35); c.lineTo(W / 2 + d * en * 0.42, bas - p * 1.35); c.stroke(); }
      const gor = Math.ceil(P.soz.length * k); let sy = 0; c.textAlign = "left"; L.forEach((l, i) => { const z = l.slice(0, Math.max(0, gor - sy)); sy += l.length + 1; c.fillStyle = i ? "#2e1a0a" : "#8a1a14"; c.fillText(z, x0 + 3, bas + i * p * 1.32); });
    } else { const n = Math.floor((alt - y) / ara); for (let i = 0; i < n; i++) { const kk = k01(k * n - i); if (kk > 0) satir(c, x0 + en - 3, y + s * 1.4 + i * ara, en - 6, s, t + i * 31, i % 6 === 4 ? "#a8281e" : "#2a1a10", kk); if (k * n > i + 0.9 && i % 4 === 2) gul(c, x0 + en * (0.2 + 0.6 * rnd(t + i)), y + s * 1.1 + i * ara, s * 0.5); } }
  }
  c.fillStyle = "rgba(90,50,20,.7)"; c.font = `${Math.max(8, W * 0.045)}px ${SERIF}`; c.textAlign = "center"; if (P.no != null && P.tur !== "levha") c.fillText(String(P.no), W / 2, H * 0.972);
  return cv;
}
function kapakCiz(W, H, q, b, renk) {
  const [cv, c] = tuval(W, H, q), g = c.createRadialGradient(W * 0.45, H * 0.35, 0, W / 2, H / 2, H * 0.75); g.addColorStop(0, koyu(renk, 1.25)); g.addColorStop(1, koyu(renk, 0.55)); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(0,0,0,${0.05 + rnd(i) * 0.08})`; c.beginPath(); c.arc(rnd(i * 3) * W, rnd(i * 7) * H, 0.5 + rnd(i) * 1.3, 0, TAU); c.fill(); }
  const alt = "#e3bd5c"; c.strokeStyle = alt; for (const [d, l] of [[W * 0.05, 2.4], [W * 0.085, 1]]) { c.lineWidth = l; c.strokeRect(d, d, W - 2 * d, H - 2 * d); }
  for (const [x, y, a, d] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) { c.save(); c.translate(x + a * W * 0.1, y + d * W * 0.1); c.scale(a, d); c.fillStyle = alt; c.beginPath(); c.moveTo(0, 0); c.lineTo(W * 0.27, 0); c.quadraticCurveTo(W * 0.17, W * 0.06, W * 0.14, W * 0.14); c.quadraticCurveTo(W * 0.06, W * 0.17, 0, W * 0.27); c.fill(); c.strokeStyle = koyu(renk, 0.6); c.lineWidth = 1; c.beginPath(); c.arc(W * 0.075, W * 0.075, W * 0.035, 0, TAU); c.moveTo(W * 0.02, W * 0.18); c.quadraticCurveTo(W * 0.1, W * 0.12, W * 0.18, W * 0.02); c.stroke(); c.restore(); }
  c.save(); c.translate(W / 2, H * 0.4); for (const [z, col] of [[1, alt], [0.92, koyu(renk, 0.62)]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 80; i++) { const o = i / 80 * TAU, r = W * 0.29 * z * (1 + 0.07 * Math.cos(o * 12)); c[i ? "lineTo" : "moveTo"](Math.cos(o) * r, Math.sin(o) * r * 1.22); } c.fill(); } bookEmblem(c, 0, 0, W * 0.19, b.id); c.restore();
  let p = Math.min(26, W * 0.11); c.textAlign = "center"; c.fillStyle = "#f4d98e"; c.shadowColor = "#000"; c.shadowBlur = 3; do c.font = `700 ${p}px ${SERIF}`; while (sarM(c, b.name, W * 0.74).length > 2 && p-- > 11); sarM(c, b.name, W * 0.74).forEach((l, i) => c.fillText(l, W / 2, H * 0.77 + i * p)); return cv;
}

// kur: { host, b, renk, r (sırtın yeri), sozler: [..] } → denetçi
export function kitapAc({ host, b, renk, r, sozler }) {
  const cv = document.createElement("canvas"); cv.className = "kt-tuval"; cv.setAttribute("aria-hidden", "true"); host.appendChild(cv); const K = { cv, ac: 0, uc: 0, y: 0, cev: null, hedef: 1, bitti: false }; let G, S, on = performance.now(), okuT = 0, okuyor = false, murek = 1, el = null;
  const kur = () => { const w = cv.clientWidth || innerWidth, h = cv.clientHeight || innerHeight, dik = w < h * 0.9, alan = h - (dik ? 190 : 78); let H = dik ? Math.min(alan * 0.86, w * 0.98) : alan, W = Math.min(H * 0.74, (w - (dik ? 22 : 60)) / 2); H = Math.min(H, W * (dik ? 1.75 : 1.5)); const q = Math.min(2.5, (devicePixelRatio || 1) * 1.15); G = { w, h, W, H, q, cx: w / 2, y: dik ? Math.max(14, (alan - H) / 2) : Math.max(8, (alan - H) / 2 + 4), dik }; cv.width = Math.round(w * Math.min(2, devicePixelRatio || 1)); cv.height = Math.round(h * Math.min(2, devicePixelRatio || 1)); K.bel = {}; K.kapak = kapakCiz(W, H, q, b, renk); };
  const P = i => i === 0 ? { tur: "levha" } : i <= S.length ? { tur: "soz", soz: S[i - 1], no: i, bas: i === 1 } : { tur: "yazma", no: i, bas: i === 1 };
  const sf = (i, k = 1) => { if (k < 1) return sayfaCiz(G.W, G.H, G.q * 0.8, i % 2 === 0, P(i), b, renk, k); return K.bel[i] || (K.bel[i] = sayfaCiz(G.W, G.H, G.q, i % 2 === 0, P(i), b, renk)); };
  S = [...sozler]; kur(); K.y = Math.floor(S.length / 2); const son = () => Math.floor(S.length / 2);   // K.y: açık çift; sayfalar 2y ve 2y+1
  const cevir = (d, el0) => { if (K.cev || K.ac < 1 || (d < 0 && K.y <= 0)) return false; K.cev = { d, u: 0, el: !!el0 }; if (!el0) sound("page"); return true; };
  K.sonraki = () => cevir(1); K.oku = v => { okuyor = v; okuT = 0; if (v) murek = 0; };
  K.soz = yeni => { S = [...yeni]; K.bel = {}; const h = son(); if (K.y > h + 1) K.y = h + 1; K.git = h; murek = 0; };
  K.kapat = () => new Promise(v => { K.hedef = 0; K.son = v; }); K.yok = () => { K.bitti = true; cv.remove(); };
  const yer = e => { const z = cv.getBoundingClientRect(); return [e.clientX - z.left, e.clientY - z.top]; };
  cv.addEventListener("pointerdown", e => { if (okuyor || K.cev || K.ac < 1) return; const [x, y] = yer(e); if (y < G.y - 10 || y > G.y + G.H + 14 || Math.abs(x - G.cx) > G.W + 12) return; const d = x > G.cx ? 1 : -1; if ((d > 0 && K.y >= son()) || !cevir(d, true)) { K.sal = performance.now(); return; } el = { x, d, t: performance.now(), en: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (q) { /* olmazsa olmasın */ } });
  cv.addEventListener("pointermove", e => { if (!el || !K.cev) return; const [x] = yer(e); el.en = Math.max(el.en, Math.abs(x - el.x)); K.cev.u = k01((el.x - x) * el.d / (G.W * 1.7)); });
  const birak = () => { if (!el) return; if (K.cev) { const vaz = el.en > 12 && K.cev.u < 0.22; K.cev.el = false; K.cev.geri = vaz; if (!vaz) sound("page"); } el = null; }; cv.addEventListener("pointerup", birak); cv.addEventListener("pointercancel", birak);
  // kıvrılan yaprak: açı şerit şerit değişir, kalkan kenar büyür ve ışık alır
  const yaprak = (c, u, on_, arka, sert) => { const N = sert ? 14 : 36, th = Math.PI * u, bk = sert ? 0 : Math.sin(Math.PI * u) * 0.95, dw = G.W / N; let x = 0, z = 0; for (let i = 0; i < N; i++) { const a = Math.max(0, Math.min(Math.PI, th + bk * (0.5 - (i + 0.5) / N) * -1.1)), dx = Math.cos(a) * dw, nz = z + Math.sin(a) * dw, s = 1 + (z + nz) / 2 / G.H * 0.22, on1 = a < Math.PI / 2, im = on1 ? on_ : arka, sx = on1 ? i / N : 1 - (i + 1) / N, X = G.cx + Math.min(x, x + dx), en = Math.abs(dx) + 0.8, hh = G.H * s, yy = G.y + G.H / 2 - hh / 2 - z * 0.05; if (im) c.drawImage(im, sx * im.width, 0, im.width / N, im.height, X, yy, en, hh); const g = Math.sin(a), l = on1 ? -0.32 * g : 0.1 - 0.3 * g; c.fillStyle = l < 0 ? `rgba(40,16,0,${-l})` : `rgba(255,240,200,${l})`; c.fillRect(X, yy, en, hh); x += dx; z = nz; } };
  const ciz = (c, t) => {
    const { w, h, W, H, cx, y } = G, az = azHareket(); c.clearRect(0, 0, w, h); const uc = yum(K.uc), ac = yum(K.ac);
    // mum ışığı
    const ti = az ? 1 : 0.92 + 0.08 * Math.sin(t * 9) * Math.sin(t * 5.3), is = c.createRadialGradient(cx, y + H * 0.45, 0, cx, y + H * 0.45, W * 2.1); is.addColorStop(0, `rgba(255,190,90,${0.34 * uc * ti})`); is.addColorStop(1, "rgba(255,150,50,0)"); c.fillStyle = is; c.fillRect(0, 0, w, h);
    if (K.uc < 1) { // raftan önüne süzülür
      const x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, bx = lerp(x0, cx, uc), by = lerp(y0, y + H / 2, uc) - Math.sin(uc * Math.PI) * 46, bw = lerp(r.width, W, yum(k01(K.uc * 1.25 - 0.1))), bh = lerp(r.height, H, uc); c.save(); c.translate(bx, by); c.rotate(Math.sin(uc * Math.PI) * -0.13); c.shadowColor = "rgba(0,0,0,.7)"; c.shadowBlur = 26 * uc; c.shadowOffsetY = 16 * uc; const sr = bw * 0.1 + r.width * 0.4 * (1 - uc); c.fillStyle = koyu(renk, 0.5); c.fillRect(-bw / 2 - sr * 0.4, -bh / 2, sr, bh); c.drawImage(K.kapak, -bw / 2, -bh / 2, bw, bh); c.restore(); return;
    }
    c.save(); c.translate((1 - ac) * -W / 2, 0); if (K.sal && !az) { const q = (performance.now() - K.sal) / 300; if (q < 1) c.translate(Math.sin(q * 14) * 3 * (1 - q), 0); }
    // cilt, sayfa tomarı
    const cl = 7; c.save(); c.shadowColor = "rgba(0,0,0,.75)"; c.shadowBlur = 34; c.shadowOffsetY = 20; c.fillStyle = koyu(renk, 0.62); const solK = ac > 0.5; c.beginPath(); c.roundRect(cx - (solK ? W + cl : 5), y - cl, (solK ? W + cl : 5) + W + cl, H + cl * 2, 7); c.fill(); c.restore(); c.strokeStyle = "#c9962e"; c.lineWidth = 1.4; c.beginPath(); c.roundRect(cx - (solK ? W + cl - 3 : 2), y - cl + 3, (solK ? W + cl - 3 : 2) + W + cl - 3, H + cl * 2 - 6, 5); c.stroke();
    for (let i = 5; i > 0; i--) { c.fillStyle = i % 2 ? "#cdb582" : "#efe0b8"; c.fillRect(cx, y + i * 0.5, W + i * 1.1, H + i * 0.5); if (solK) c.fillRect(cx - W - i * 1.1, y + i * 0.5, W + i * 1.1, H + i * 0.5); }
    const v = K.cev, A = K.y, B = v ? A + v.d : A, u = v ? (v.d > 0 ? v.u : 1 - v.u) : 0, sol = v ? Math.min(A, B) : A, sag = v ? Math.max(A, B) : A, mk = !v && murek < 1; const son1 = K.git == null && okuyor ? null : S.length;   // en yeni sözün sayfası mürekkeple belirir
    const al = i => mk && (okuyor || i === son1) ? sf(i, murek) : sf(i); if (solK) c.drawImage(al(sol * 2), cx - W, y, W, H); c.drawImage(al(sag * 2 + 1), cx, y, W, H);
    if (v) { const gl = Math.sin(Math.PI * k01(u)); for (const d of [1, -1]) { const g = c.createLinearGradient(cx, 0, cx + d * W, 0), a = d > 0 ? gl * (1 - u) : gl * u; g.addColorStop(0, `rgba(40,16,0,${0.5 * a})`); g.addColorStop(1, "rgba(40,16,0,0)"); c.fillStyle = g; c.fillRect(d > 0 ? cx : cx - W, y, W, H); } yaprak(c, u, sf(sol * 2 + 1), sf(sag * 2)); }
    if (ac < 1) yaprak(c, ac, K.kapak, sf(K.y * 2), true);
    if (solK) { const g = c.createLinearGradient(cx - W * 0.12, 0, cx + W * 0.12, 0); g.addColorStop(0, "rgba(60,28,4,0)"); g.addColorStop(0.5, "rgba(50,22,0,.55)"); g.addColorStop(1, "rgba(60,28,4,0)"); c.fillStyle = g; c.fillRect(cx - W * 0.12, y, W * 0.24, H); c.fillStyle = "#a81e22"; const s = az ? 0 : Math.sin(t * 1.3) * 3; c.beginPath(); c.moveTo(cx + 4, y - 3); c.lineTo(cx + 12, y - 3); c.lineTo(cx + 13 + s * 0.3, y + H + 14); c.lineTo(cx + 8 + s * 0.3, y + H + 9); c.lineTo(cx + 3 + s * 0.3, y + H + 14); c.fill(); }
    if (okuyor && !v) { const n = 9, q = (okuT * 1.5) % n, yy = y + H * (0.16 + 0.7 * (Math.floor(q) / n)), sx = okuT % 3 < 1.5 ? cx + W : cx, xx = sx - W * (0.1 + 0.8 * (q % 1)), g = c.createRadialGradient(xx, yy, 0, xx, yy, W * 0.24); g.addColorStop(0, "rgba(255,214,110,.5)"); g.addColorStop(1, "rgba(255,200,90,0)"); c.fillStyle = g; c.fillRect(xx - W * 0.3, yy - W * 0.3, W * 0.6, W * 0.6); }
    c.restore();
    if (!az) for (let i = 0; i < 26; i++) { const k = (t * (0.03 + rnd(i) * 0.04) + rnd(i + 4)) % 1, x = cx + (rnd(i + 8) - 0.5) * W * 2.8 + Math.sin(t + i) * 12; c.fillStyle = `rgba(255,220,150,${Math.sin(k * Math.PI) * 0.6 * uc})`; c.beginPath(); c.arc(x, y + H * (1.1 - k * 1.2), 0.7 + rnd(i) * 1.2, 0, TAU); c.fill(); }
    // köşede yanan mum
    if (!G.dik && w > cx + W + 90) { const x = cx + W + (w - cx - W) / 2, yy = y + H + 2; c.fillStyle = "#c9962e"; c.beginPath(); c.ellipse(x, yy, 26, 7, 0, 0, TAU); c.fill(); c.fillStyle = "#efe2c4"; c.fillRect(x - 8, yy - 74, 16, 72); c.beginPath(); c.ellipse(x, yy - 74, 8, 3, 0, 0, TAU); c.fill(); c.fillStyle = "#dccba4"; c.fillRect(x + 3, yy - 72, 5, 34); const f = az ? 0 : Math.sin(t * 11) * 1.6, gg = c.createRadialGradient(x, yy - 92, 0, x, yy - 92, 60); gg.addColorStop(0, "rgba(255,200,90,.55)"); gg.addColorStop(1, "rgba(255,160,50,0)"); c.fillStyle = gg; c.fillRect(x - 60, yy - 152, 120, 120); c.fillStyle = "#ffb43a"; c.beginPath(); c.moveTo(x - 6, yy - 82); c.quadraticCurveTo(x - 7, yy - 94, x + f, yy - 108); c.quadraticCurveTo(x + 7, yy - 94, x + 6, yy - 82); c.quadraticCurveTo(x, yy - 77, x - 6, yy - 82); c.fill(); c.fillStyle = "#fff2c0"; c.beginPath(); c.ellipse(x + f * 0.3, yy - 86, 2.6, 6, 0, 0, TAU); c.fill(); }
  };
  const don = now => {
    if (K.bitti) return; requestAnimationFrame(don); const dt = Math.min(0.05, (now - on) / 1000), hz = azHareket() ? 4 : 1; on = now;
    if (cv.clientWidth && (cv.clientWidth !== G.w || cv.clientHeight !== G.h)) kur();
    if (K.hedef) { if (K.uc < 1) { K.uc = Math.min(1, K.uc + dt / 0.8 * hz); if (K.uc >= 1) sound("page"); } else if (K.ac < 1) { K.ac = Math.min(1, K.ac + dt / 0.95 * hz); if (K.ac >= 1 && K.hazir) K.hazir(); } } else if (!K.cev) { if (K.ac > 0) K.ac = Math.max(0, K.ac - dt / 0.6 * hz); else if (K.uc > 0) K.uc = Math.max(0, K.uc - dt / 0.55 * hz); else if (K.son) { const f = K.son; K.son = null; f(); } }
    const v = K.cev; if (v && !v.el) { v.u += (v.geri ? -1 : 1) * dt / (okuyor ? 0.75 : 0.85) * hz; if (v.u <= 0) K.cev = null; else if (v.u >= 1) { K.y += v.d; K.cev = null; if (okuyor || K.git != null) murek = 0; } }
    if (K.git != null && !K.cev && !okuyor) { if (K.y !== K.git) cevir(Math.sign(K.git - K.y)); else K.git = null; }
    if (!K.cev) murek = Math.min(1, murek + dt / (okuyor ? 1.1 : 1.6) * hz); if (okuyor) { okuT += dt; if (murek >= 1 && !K.cev && okuT > 0.3) cevir(1); }
    const c = cv.getContext("2d"), q = cv.width / G.w; c.setTransform(q, 0, 0, q, 0, 0); ciz(c, now / 1000);
  };
  requestAnimationFrame(don); K.acildi = new Promise(v => { K.hazir = v; }); K.sayfa = () => [K.y, son(), S.length]; if (typeof window !== "undefined") window.__kitap = K; return K;
}
