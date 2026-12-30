// Geçmişe dönüş (1.39): önemli bir karar verilirken öteki cevabın dünyası da hesaplanıp saklanır.
// Saltanat bitince bir an seçilir, yıllar geri sarar ve hayat öteki kararla oradan sürer.
import { _t } from "./i18n.js";
import { esc } from "./util.js";
import { resolveChoice, choiceLock, scaledCost } from "./court.js";
import { vezirSec, yer } from "./sade.js";
import { oynat } from "./gerilim.js";
import { k01, yumusak } from "./canli.js";
import { sound } from "./audio.js";

const EN = 14, ONEK = "throne_gecmis_", anahtar = g => ONEK + (g.cag || 0), ay = x => x.y * 12 + x.m;

// ---------- dünyayı bozmadan deneme: her nesnenin içi not edilir, iş bitince aynı nesneler eski hâline döner
function notAl(kok) {
  const M = new Map(), gez = o => { if (!o || typeof o !== "object" || M.has(o)) return; if (Array.isArray(o)) { M.set(o, o.slice()); o.forEach(gez); } else { M.set(o, { ...o }); Object.values(o).forEach(gez); } };
  gez(kok);
  return () => { for (const [o, k] of M) { if (Array.isArray(o)) { o.length = k.length; for (let i = 0; i < k.length; i++) o[i] = k[i]; } else { for (const a of Object.keys(o)) if (!(a in k)) delete o[a]; Object.assign(o, k); } } };
}
const bos = c => !c.fx && !c.cost && c.chance == null;
const acik = (g, c) => !c.cikis && !choiceLock(g, c) && !(c.cost && g.c.osm.gold < scaledCost(g, c.cost));
function oteki(g, s, c) { const L = (s.ch || []).filter(x => x !== c && acik(g, x)); return L.find(x => x.main && !bos(x)) || L.find(x => !bos(x)) || L[0]; }

// ---------- saklama: sıkıştırılmış kayıt, saltanat başına en çok on dört an
const oku = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v && Array.isArray(v.L) ? v.L : []; } catch (e) { return []; } };
const b64 = u => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const sikistir = async raw => typeof CompressionStream === "undefined" ? "j" + raw : "g" + b64(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer()));
const ac = async z => z[0] === "j" ? z.slice(1) : new Response(new Blob([Uint8Array.from(atob(z.slice(1)), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
// yer açmak için birbirine en yakın iki andan biri düşer: ilk an ve son üç an kalır
function seyrelt(L, en) {
  while (L.length > en) { let j = 1, k = Infinity; for (let i = 1; i < L.length - 3; i++) { const d = ay(L[i + 1]) - ay(L[i - 1]); if (d < k) { k = d; j = i; } } L.splice(Math.min(j, L.length - 1), 1); }
  return L;
}
function yaz(k, L) {
  for (let en = Math.min(L.length, EN); en >= 0; en -= 3) { try { localStorage.setItem(k, JSON.stringify({ at: Date.now(), L: seyrelt(L, en) })); break; } catch (e) { if (en < 3) try { localStorage.removeItem(k); } catch (x) { /* kayıt yeri yok */ } } }
  // eski saltanatların anıları yer kaplamasın: en yeni üçü kalır
  try { const D = Object.keys(localStorage).filter(x => x.startsWith(ONEK) && x !== k).map(x => { let at = 0; try { at = JSON.parse(localStorage.getItem(x)).at || 0; } catch (e) { /* bozuk */ } return [x, at]; }).sort((a, b) => b[1] - a[1]); for (const [x] of D.slice(3)) localStorage.removeItem(x); } catch (e) { /* kayıt yeri yok */ }
}
let sira = Promise.resolve();
export const gecmisBitti = () => sira;
const kisa = t => { const i = t.indexOf(": "); return (i > 6 && i < t.length - 4 ? t.slice(0, i) : t).replace(/\s*\([^)]*\d[^)]*\)/g, ""); };
function sakla(g, o, dene) {
  let raw = null; const geri = notAl(g);
  try { if (dene() !== false && !(g.court && g.court.collapsed)) raw = JSON.stringify(g); } catch (e) { console.error(e); } finally { geri(); }
  if (!raw) return;
  const k = anahtar(g), an = { y: g.y, m: g.m, ...o };
  sira = sira.then(async () => { an.z = await sikistir(raw); const L = oku(k).filter(x => ay(x) <= ay(an)); L.push(an); yaz(k, L); }).catch(() => {});
}
// Divandaki ★ karar
export function kararAni(g, it, s, c) {
  if (!it.y || !g.court || g.court.dead || s.dead || s.over || s.rescue || s.t === _t("Yılın niyeti")) return; const d = oteki(g, s, c); if (!d) return;
  sakla(g, { i: yer(it.k)[0], t: s.t, a: kisa(c.t), b: kisa(d.t) }, () => {
    let sah = s, x = d; for (let i = 0; sah && x && i < 6; i++) { if (bos(x)) return; const r = resolveChoice(g, sah, x); if (r.died || r.gameover) return false; sah = r.next; x = sah && vezirSec(g, sah, 1); }
  });
}
// Tarihin sorduğu savaş ve barış
export const tarihAni = (g, o, dene) => { if (g.court) sakla(g, o, dene); };
export const anlar = g => oku(anahtar(g)).filter(x => ay(x) <= g.y * 12 + g.m);

// ---------- seçim ekranı
export function gecmisEkran(g, sec, vazgec) {
  const L = anlar(g), d = document.createElement("div"); d.className = "gcm"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", _t("Geçmişe dön"));
  d.innerHTML = `<div class="gcm-b"><h2>⏳ ${esc(_t("Geçmişe dön"))}</h2><p>${esc(_t("Bir an seç. Bu kez öteki kararı vermiş olacaksın."))}</p><button type="button" class="b s" data-v>${esc(_t("Vazgeç"))}</button></div><div class="gcm-y">${L.map((x, i) => `<button type="button" class="gcm-k" data-i="${i}"><b>${x.y}</b><i>${x.i}</i><strong>${esc(x.t)}</strong><s>${esc(x.a)}</s><em>${esc(x.b)}</em></button>`).join("")}</div>`;
  document.body.appendChild(d); const y = d.querySelector(".gcm-y"); y.scrollLeft = y.scrollWidth; sound("page");
  y.addEventListener("wheel", e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); y.scrollLeft += e.deltaY; } }, { passive: false });
  const kapat = () => { removeEventListener("keydown", tus, true); d.remove(); }, tus = e => { if (e.key === "Escape") { e.stopPropagation(); kapat(); vazgec(); } }; addEventListener("keydown", tus, true);
  d.addEventListener("click", async e => {
    if (e.target.closest("[data-v]")) { sound("click"); kapat(); return vazgec(); }
    const b = e.target.closest("[data-i]"); if (!b || d.dataset.s) return; d.dataset.s = 1; const x = L[+b.dataset.i];
    try { const raw = JSON.parse(await ac(x.z)); raw.over = 0; raw.donus = (g.donus || 0) + 1; kapat(); await geriSar(g, x); yaz(anahtar(g), L.slice(0, +b.dataset.i)); sec(JSON.stringify(raw), x); }
    catch (err) { console.error(err); kapat(); vazgec(); }
  });
}

// ---------- geri sarma: kum yukarı akar, yıllar geriye döner, seçilen karar söner, öteki parlar
const TAU = Math.PI * 2;
function saat(c, s, t, dol) {
  c.lineJoin = "round"; const cam = () => { c.beginPath(); c.moveTo(-s * 0.42, -s * 0.8); c.bezierCurveTo(-s * 0.42, -s * 0.3, -s * 0.05, -s * 0.16, -s * 0.05, 0); c.bezierCurveTo(-s * 0.05, s * 0.16, -s * 0.42, s * 0.3, -s * 0.42, s * 0.8); c.lineTo(s * 0.42, s * 0.8); c.bezierCurveTo(s * 0.42, s * 0.3, s * 0.05, s * 0.16, s * 0.05, 0); c.bezierCurveTo(s * 0.05, -s * 0.16, s * 0.42, -s * 0.3, s * 0.42, -s * 0.8); c.closePath(); };
  c.save(); cam(); c.fillStyle = "rgba(190,220,235,.2)"; c.fill(); c.clip();
  c.fillStyle = "#f0c060"; const ust = s * 0.66 * dol; c.beginPath(); c.moveTo(-s, -s * 0.06 - ust); c.quadraticCurveTo(0, -s * 0.02 - ust, s, -s * 0.06 - ust); c.lineTo(s, 0); c.lineTo(-s, 0); c.fill();
  const alt = s * 0.66 * (1 - dol); c.beginPath(); c.moveTo(-s, s * 0.8); c.lineTo(-s, s * 0.84 - alt); c.quadraticCurveTo(0, s * 0.7 - alt, s, s * 0.84 - alt); c.lineTo(s, s * 0.8); c.fill();
  c.fillStyle = "#ffe09a"; for (let i = 0; i < 16; i++) { const u = (t * 1.5 + i / 16) % 1; c.fillRect(Math.sin(i * 9) * s * 0.018 - s * 0.012, s * 0.66 - u * s * 0.86, s * 0.024, s * 0.04); }
  c.restore(); cam(); c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = s * 0.022; c.stroke();
  for (const k of [-1, 1]) { c.fillStyle = "#8a5426"; c.fillRect(-s * 0.56, k * s * 0.86 - s * 0.07, s * 1.12, s * 0.14); c.fillStyle = "#e8c27a"; c.fillRect(-s * 0.56, k * s * 0.86 - s * 0.07, s * 1.12, s * 0.03); c.fillStyle = "#a86a34"; c.fillRect(k * s * 0.5 - s * 0.03, -s * 0.82, s * 0.06, s * 1.64); }
}
function sar(c, tx, x, y, en, lh) { const S = []; let l = ""; for (const k of tx.split(" ")) { const q = l ? l + " " + k : k; if (l && c.measureText(q).width > en) { S.push(l); l = k; } else l = q; } S.push(l); S.forEach((z, i) => c.fillText(z, x, y + (i - (S.length - 1) / 2) * lh)); }
const YAPI = ["cami", "kule"];
export async function geriSar(g, x) {
  const { sehirSahne } = await import("./sehirfilm.js");
  const son = g.y + g.m / 12, bas = x.y + x.m / 12;
  return oynat([
    { len: 5.4, yazi: [[0.3, _t("Zaman geri sarıyor…")]], ses: [[0.2, "yel"]],
      ciz(c, w, h, t) {
        const u = yumusak(k01((t - 0.9) / 3.9)), z = son + (bas - son) * u, hiz = Math.sin(Math.PI * k01((t - 0.9) / 3.9)), gece = 0.5 - 0.5 * Math.cos(t * 0.55 * TAU);   // yavaş ve sabit: uzun dönüşte ekran yanıp sönmesin
        sehirSahne(c, w, h, -t * (1 + hiz * 9), YAPI, { kis: yumusak(k01((t - 2.2) / 1.1)), iki: true }); c.fillStyle = `rgba(12,10,40,${0.35 + 0.45 * gece * Math.min(1, hiz * 1.4)})`; c.fillRect(0, 0, w, h);
        // geriye akan ışık çizgileri
        c.save(); c.globalCompositeOperation = "screen"; c.lineWidth = 2; for (let i = 0; i < 34; i++) { const r = Math.min(w, h) * (0.3 + (i * 0.618 % 1) * 0.75), a = i * 2.4 - t * (0.5 + hiz * 2.2); c.strokeStyle = `rgba(255,214,130,${0.1 + 0.4 * hiz})`; c.beginPath(); c.arc(w / 2, h * 0.42, r, a, a + 0.12 + hiz * 0.6); c.stroke(); } c.restore();
        const s = Math.min(w * 0.2, h * 0.27); c.save(); c.translate(w / 2 - s * 1.5, h * 0.42); c.rotate(Math.PI * yumusak(k01(t / 0.9))); c.rotate(-Math.PI * (t > 0.9 ? 1 : 0)); saat(c, s, t, t < 0.9 ? 0.06 : 0.06 + 0.9 * u); c.restore();
        c.textAlign = "center"; c.textBaseline = "middle"; const yl = Math.floor(z + 1e-6), f = z - yl, fs = s * 0.95; c.save(); c.beginPath(); c.rect(w / 2 - s * 0.6, h * 0.42 - fs * 0.62, s * 3.2, fs * 1.24); c.clip(); c.font = `700 ${fs}px Cormorant Garamond, Georgia, serif`; const kay = hiz > 0.05 ? f : 0;
        for (const d of [0, 1]) { c.fillStyle = `rgba(255,230,170,${d ? kay : 1 - kay})`; c.shadowColor = "#000"; c.shadowBlur = 12; c.fillText(String(yl + d), w / 2 + s * 1.0, h * 0.42 + (d - kay) * fs * 1.1); } c.restore();
      } },
    { len: 4.2, yazi: [[0.4, _t("Bu kez öteki karar verildi."), String(x.y)]], ses: [[1.1, "kilitdon"]],
      ciz(c, w, h, t) {
        const g0 = c.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, w * 0.7); g0.addColorStop(0, "#4a1420"); g0.addColorStop(1, "#0c0306"); c.fillStyle = g0; c.fillRect(0, 0, w, h);
        const k = yumusak(k01((t - 0.9) / 1.3)), W = Math.min(w * 0.36, 330), H = Math.min(h * 0.46, W * 0.8);
        [[x.a, -1], [x.b, 1]].forEach(([tx, d]) => {
          const ote = d > 0, par = ote ? k : 1 - k, X = w / 2 + d * W * 0.56, Y = h * 0.4 + (1 - k01(t / 0.6)) * h * 0.12 + (ote ? -k : k) * h * 0.025; c.save(); c.translate(X, Y); c.rotate(d * 0.025 + (ote ? 0 : k * -0.05)); c.scale(0.92 + par * 0.1, 0.92 + par * 0.1); c.globalAlpha = k01(t / 0.6);
          if (ote) { c.shadowColor = `rgba(255,200,90,${k})`; c.shadowBlur = 50 * k; }
          c.fillStyle = "#ead3a0"; c.fillRect(-W / 2, -H / 2, W, H); c.shadowBlur = 0; c.fillStyle = "#c79f5c"; c.fillRect(-W / 2 - 8, -H / 2 - 9, W + 16, 14); c.fillRect(-W / 2 - 8, H / 2 - 5, W + 16, 14); c.strokeStyle = "rgba(120,70,20,.5)"; c.strokeRect(-W / 2 + 9, -H / 2 + 14, W - 18, H - 28);
          c.fillStyle = "#3a1a10"; c.textAlign = "center"; c.textBaseline = "middle"; const fs = Math.max(15, W * 0.082); c.font = `600 ${fs}px Cormorant Garamond, Georgia, serif`; sar(c, tx, 0, 0, W - 40, fs * 1.25);
          c.fillStyle = `rgba(14,4,8,${0.72 * (1 - par)})`; c.fillRect(-W / 2 - 8, -H / 2 - 9, W + 16, H + 18);
          if (!ote && k > 0) { c.globalAlpha = 1; c.strokeStyle = "#c22a3a"; c.lineWidth = 5; c.lineCap = "round"; const q = W * 0.4; c.beginPath(); c.moveTo(-q, -H * 0.28); c.lineTo(-q + 2 * q * k, -H * 0.28 + H * 0.56 * k); c.stroke(); }
          c.restore();
        });
        if (k > 0.2) for (let i = 0; i < 26; i++) { const u = (t * 0.5 + i * 0.13) % 1; c.fillStyle = `rgba(255,222,140,${(1 - u) * k})`; c.beginPath(); c.arc(w / 2 + W * 0.56 + Math.sin(i * 7) * W * 0.6, h * 0.4 + H * 0.5 - u * H * 1.3, 1.4 + (i % 3), 0, TAU); c.fill(); }
      } }]);
}
