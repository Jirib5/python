// Haritanın yeni kuralları (2.77; 88 özelliğin C grubu): keşif kolu ve bilinen yerler, eşkıya, orduların aynı ayda buluşması, kazanma ihtimali, yaklaşan haberler.
// Kayıt g.court.g88 altında ve isteğe bağlıdır; eski kayıtta boş açılır. Ekranı ordek.js çizer.
import { _t } from "./i18n.js";
import { PROV, PIDS, COUNTRIES, CID } from "./world.js";
import { GEO, pxy, landPath, atWar, allied, monthIdx, orderMove, orduGuc, logEv, hooksR, techG, genSevk, fmtN, spied } from "./realm.js";

const sik = (v, a, b) => Math.min(b, Math.max(a, v)), uz = (a, b) => { const [x, y] = pxy(a), [u, v] = pxy(b); return Math.hypot(u - x, v - y); };
// g88: bil {şehir: 1} bilinen yerler · kes [{p, ay}] yoldaki keşif kolları · esk [{id, p, n, ay}] eşkıya · bul {ordu: {p, ay}} bekleyen buluşma
export function d88(g) {
  if (!g.court) return null; const d = g.court.g88 || (g.court.g88 = {});
  d.kes = d.kes || []; d.esk = d.esk || []; d.bul = d.bul || {};
  if (!d.bil) { d.bil = {}; yakinBil(g, d, 3); for (const c of CID) if (COUNTRIES[c].cap && (g.c[c] || {}).alive && (atWar(g, g.player, c) || allied(g, g.player, c))) ac(d, COUNTRIES[c].cap, 2); }
  return d;
}
function ac(d, p, adim) { let L = [p], n = 0; const g = new Set(L); while (n++ < adim) { const y = []; for (const q of L) for (const k of GEO.adj[q] || []) if (!g.has(k)) { g.add(k); y.push(k); } L = y; } let yeni = 0; for (const q of g) if (!d.bil[q]) { d.bil[q] = 1; yeni++; } return yeni; }
function yakinBil(g, d, adim) { for (const p of PIDS) if (g.owner[p] === g.player) ac(d, p, adim); }
export const bilinir = (g, p) => { const d = d88(g); return !d || !!d.bil[p] || g.owner[p] === g.player; };

// ---- keşif kolu: 6 bin altın; uzaklığa göre bir ile altı ay
export const KESIF = 6;
export const kesifAy = (g, p) => { let u = Infinity; for (const q of PIDS) if (g.owner[q] === g.player) u = Math.min(u, uz(p, q)); return sik(Math.ceil(u / 190), 1, 6); };
export function kesifGonder(g, p) {
  const d = d88(g), k = g.c[g.player]; if (!d || d.bil[p]) return _t("Burası zaten biliniyor."); if (d.kes.some(x => x.p === p)) return _t("Keşif kolu yolda.");
  if (d.kes.length >= 2) return _t("Aynı anda en çok iki keşif kolu çıkar."); if (k.gold < KESIF) return _t("Hazine yetmiyor.");
  k.gold -= KESIF; d.kes.push({ p, ay: monthIdx(g) + kesifAy(g, p) }); return null;
}

// ---- kazanma ihtimali: realm.js'teki meydan kuralının zar payı (0,8–1,2) iki yanda da düz dağılır
export function kazanma(a, b) {
  if (b <= 0) return 1; if (a <= 0) return 0; let k = 0; const N = 40;
  for (let i = 0; i < N; i++) { const x = a * (0.8 + 0.4 * (i + 0.5) / N); k += sik((x / b - 0.8) / 0.4, 0, 1); } return k / N;
}
// { t: "yol" } karşı koyan yok · { t: "savas", k } meydan savaşı · { t: "kusatma", ay, k } kale; k: önce karşılanacak ordu varsa kazanma payı
export function ihtimal(g, L, p) {
  const me = g.player, own = g.owner[p], sav = atWar(g, me, own), kars = g.armies.filter(a => a.p === p && !a.ship && atWar(g, me, a.o)), biz = g.armies.filter(a => a.p === p && !a.ship && !L.includes(a) && (a.o === me || allied(g, a.o, me)));
  const A = orduGuc(g, [...L, ...biz], own === me, p), B = orduGuc(g, kars, sav, p), k = kars.length ? kazanma(A, B) : null; if (!sav) return k == null ? { t: "yol" } : { t: "savas", k };
  const n = L.reduce((t, a) => t + a.n, 0), fort = g.fort[p] + (PROV[p].cap ? 1 : 0), hiz = Math.min(0.55 - fort * 0.08, n / (6000 + fort * fort * 9000)) * 0.8 * (1 + 0.04 * genSevk(g, L[0]) + 0.12 * techG(g, me, "top")) * (hooksR.siegeMul ? hooksR.siegeMul(g, L) : 1) + (fort === 0 ? 0.25 : 0);
  return { t: "kusatma", k, ay: n < 1000 ? null : Math.max(1, Math.ceil(1 / Math.max(0.01, hiz))) };
}
// Savaştaysan: en büyük ordun için en kolay sınır şehri
export function ehven(g) {
  const me = g.player, O = g.armies.filter(a => a.o === me && !a.ship && !a.path.length).sort((a, b) => b.n - a.n)[0]; if (!O) return null; let en = null;
  for (const p of PIDS) {
    if (!atWar(g, me, g.owner[p]) || !bilinir(g, p) || !(GEO.adj[p] || []).some(q => g.owner[q] === me)) continue; const yol = landPath(g, O.p, p, me); if (!yol) continue;
    const r = ihtimal(g, [O], p); if (r.ay == null) continue; let u = 0; for (let i = 1; i < yol.length; i++) u += uz(yol[i - 1], yol[i]); const ay = Math.max(1, Math.ceil(u / 210)), puan = (r.k == null ? 1 : r.k) - r.ay * 0.035 - ay * 0.03 + PROV[p].inc * 0.004;
    if (!en || puan > en.puan) en = { p, id: O.id, k: r.k == null ? 1 : r.k, ay: r.ay, yol: ay, puan };
  } return en;
}

// ---- eşkıya: küçük hedef, ganimet ve talim. Ordu aynı şehirde ay sonunu bulunca vuruşur.
export const eskiyalar = g => { const d = d88(g); return d ? d.esk : []; };
const ESK = [_t("Dağ eşkıyası"), _t("Yol kesenler"), _t("Kaçak sekbanlar"), _t("Firarî leventler")];
export const eskAd = e => ESK[e.id % ESK.length];
export const ganimet = e => Math.round(3 + e.n / 700);
function eskiyaAy(g, d, R) {
  const me = g.player, now = monthIdx(g);
  for (const e of [...d.esk]) {
    if (g.owner[e.p] !== me) { d.esk.splice(d.esk.indexOf(e), 1); continue; }
    const L = g.armies.filter(a => a.o === me && a.p === e.p && !a.ship); if (L.length && !g.siege[e.p]) {
      const A = orduGuc(g, L, true, e.p), B = e.n * 0.8, kaz = A * (0.85 + Math.random() * 0.3) >= B, oran = Math.min(1, B / Math.max(1, A));
      for (const a of L) { a.n = Math.round(a.n * (1 - (kaz ? 0.05 * oran : 0.14))); a.mor = sik(a.mor + (kaz ? 0.06 : -0.15), 0.1, 1); }
      if (kaz) { const al = ganimet(e); g.c[me].gold += al; g.c[me].pres += 1; d.esk.splice(d.esk.indexOf(e), 1); d.eskYen = (d.eskYen || 0) + 1; logEv(g, _t`${PROV[e.p].name}: eşkıya dağıtıldı`, _t`${eskAd(e)} ${PROV[e.p].name} yakınında bozuldu. Ganimet ${al} bin altın.`, "savas", [me]); }
      else { e.n = Math.round(e.n * 0.8); logEv(g, _t`${PROV[e.p].name}: eşkıya dayandı`, _t`${eskAd(e)} askerini pusuya düşürdü. Daha kalabalık git.`, "savas", [me]); }
      (d.hab = d.hab || []).push({ ay: now, p: e.p, k: kaz ? "esk+" : "esk-", v: kaz ? ganimet(e) : 0 }); continue;
    }
    if (now - e.ay >= 9) { d.esk.splice(d.esk.indexOf(e), 1); continue; } e.n = Math.min(9000, Math.round(e.n * 1.04)); g.c[me].gold = Math.max(0, g.c[me].gold - 0.4);
  }
  if (d.esk.length < 2 && Math.random() < 0.14) {
    const L = PIDS.filter(p => g.owner[p] === me && !PROV[p].cap && p !== COUNTRIES[me].cap && !g.siege[p] && !d.esk.some(e => e.p === p) && !g.armies.some(a => a.p === p)); if (!L.length) return;
    const p = L[Math.floor(Math.random() * L.length)], e = { id: d.eskNo = (d.eskNo || 0) + 1, p, n: 1400 + Math.round(Math.random() * 3200), ay: now }; d.esk.push(e); logEv(g, _t`${PROV[p].name} yakınında eşkıya`, _t`${eskAd(e)}, ${fmtN(e.n)} kişi, yolları kesti. Haritada görünür; oraya ordu yürütürsen dağılır.`, "olay", [me]);
  }
}

// ---- buluşma: yakın ordu, uzaktaki yetişsin diye bekler; hepsi aynı ay varır
export function bulusma(g, L, p) {   // L: [{id, ay}] ay: yolun süresi
  const d = d88(g), en = Math.max(...L.map(x => x.ay)); let e = null, n = 0;
  for (const x of L) { const bek = en - x.ay; if (d) delete d.bul[x.id]; if (bek > 0 && d) { const a = g.armies.find(q => q.id === x.id); if (a) { a.path = []; d.bul[x.id] = { p, ay: monthIdx(g) + bek }; n++; } } else { const h = orderMove(g, x.id, p); if (h) e = h; else n++; } }
  return n ? null : e;
}
export const bekleyen = (g, a) => { const d = d88(g), b = d && d.bul[a.id]; return b ? { p: b.p, kalan: Math.max(1, b.ay - monthIdx(g)) } : null; };
export const bulusmaSil = (g, id) => { const d = d88(g); if (d) delete d.bul[id]; };

// ---- haber şeridi: [{ k, p, ay, ulke }] önemliden önemsize
export function haberler(g) {
  const d = d88(g), me = g.player, H = []; if (!d) return H;
  for (const p of PIDS) { const s = g.siege[p]; if (s && g.owner[p] === me && s.by !== me) H.push({ k: "kusatma", p, ulke: s.by }); }
  for (const a of g.armies) { if (a.ship || !a.path.length || !atWar(g, me, a.o) || !(d.bil[a.p] || spied(g, a.o))) continue; const i = a.path.findIndex(q => g.owner[q] === me); if (i < 0) continue; let u = 0, b = a.p; for (const q of a.path.slice(0, i + 1)) { u += uz(b, q); b = q; } H.push({ k: "dusman", p: b, ulke: a.o, n: a.n, ay: Math.max(1, Math.ceil(u / (210 * (a.o === "kir" || a.o === "ozb" ? 1.5 : 1)))) }); }
  for (const e of d.esk) H.push({ k: "eskiya", p: e.p, n: e.n });
  const now = monthIdx(g); for (const h of d.hab || []) if (now - h.ay <= 1) H.push(h);
  const t = {}; return H.filter(h => { const a = h.k + h.p; return t[a] ? 0 : t[a] = 1; });
}

export function harita88Ay(g, R) {
  const d = d88(g); if (!d) return; const now = monthIdx(g); yakinBil(g, d, 2); for (const a of g.armies) if (a.o === g.player && !a.ship) ac(d, a.p, 1);
  d.hab = (d.hab || []).filter(h => now - h.ay <= 1);
  for (const k of [...d.kes]) if (now >= k.ay) { d.kes.splice(d.kes.indexOf(k), 1); const n = ac(d, k.p, 2); d.hab.push({ ay: now, p: k.p, k: "kesif", v: n }); logEv(g, _t("Keşif kolu döndü"), _t`${PROV[k.p].name} ve çevresi haritaya işlendi: ${n} şehir.`, "olay", [g.player]); }
  for (const id in d.bul) { const b = d.bul[id], a = g.armies.find(q => q.id === +id); if (!a || a.path.length) { delete d.bul[id]; continue; } if (now >= b.ay) { delete d.bul[id]; if (a.p !== b.p) orderMove(g, a.id, b.p); } }
  eskiyaAy(g, d, R);
}
