// Haritadaki kaynak yatakları (2.80, 21–22): orman, taş ocağı, demir madeni, tarla, altın madeni. Toplama kolu gider, yükler, döner.
import { _t } from "./i18n.js";
import { esc, sayi } from "./util.js";
import { simgeSvg } from "./simge.js";
import { monthIdx, logEv, atWar, GEO, pxy } from "./realm.js";
import { PROV, PIDS, COUNTRIES } from "./world.js";
import { d88, bilinir, eskiyalar } from "./harita88.js";
import { sehir, sinir } from "./payitaht.js";
import { ayYaz } from "./imar.js";

export const TUR = { odun: () => _t("Sık orman"), tas: () => _t("Taş ocağı"), demir: () => _t("Demir madeni"), zahire: () => _t("Bereketli tarla"), altin: () => _t("Altın madeni") };
const AD = { odun: () => _t("Kereste"), tas: () => _t("Taş"), demir: () => _t("Demir"), zahire: () => _t("Zahire"), altin: () => _t("Altın") }, SIRA = ["odun", "zahire", "tas", "demir", "odun", "zahire", "altin", "tas", "demir"], ADET = 9;
const dol = (t, sv) => Math.round(t === "altin" ? 20 + sv * 22 : t === "demir" ? 90 + sv * 75 : 150 + sv * 130);
const ambarSv = g => sehir(g).b.reduce((n, b) => n + (b.t === "ambar" ? b.sv : 0), 0);
export const kolSinir = g => Math.min(4, 2 + Math.floor(ambarSv(g) / 6));
export const yuk = (g, t) => Math.round((140 + ambarSv(g) * 22) * (t === "altin" ? 0.16 : t === "demir" ? 0.6 : 1));
function yol(g, p) { const b = COUNTRIES[g.player].cap; let L = [b], n = 0; const on = { [b]: null }; while (L.length && !(p in on)) { const y = []; for (const q of L) for (const k of GEO.adj[q] || []) if (!(k in on)) { on[k] = q; y.push(k); } L = y; n++; } if (!(p in on)) return null; const r = [p]; while (on[r[0]] != null) r.unshift(on[r[0]]); return r; }
const uz = (a, b) => { const [x, y] = pxy(a), [u, v] = pxy(b); return Math.hypot(u - x, v - y); }, yolAy = Y => Math.max(1, Math.ceil(Y.reduce((t, p, i) => t + (i ? uz(Y[i - 1], p) : 0), 0) / 260));
const TOPLA = 2;
export function yataklar(g) { const d = d88(g); if (!d || g.player !== "osm") return []; if (!d.yat) { d.yat = []; d.kol = []; d.yatNo = 0; while (d.yat.length < ADET && yeni(g, d)); } return d.yat; }
function yeni(g, d) {
  const me = g.player, L = PIDS.filter(p => p !== COUNTRIES[me].cap && !d.yat.some(y => y.p === p || (GEO.adj[p] || []).includes(y.p) && Math.random() < 0.7) && bilinir(g, p) && (g.owner[p] === me || (GEO.adj[p] || []).some(q => g.owner[q] === me)) && yol(g, p)); if (!L.length) return false;
  const a = L.map(p => ({ p, v: uz(p, COUNTRIES[me].cap) * (0.4 + Math.random()) })).sort((x, y) => x.v - y.v)[0], no = d.yatNo++, t = SIRA[no % SIRA.length], dis = g.owner[a.p] !== me, sv = Math.min(5, 1 + Math.floor(Math.random() * 3) + (dis ? 1 : 0) + Math.floor(uz(a.p, COUNTRIES[me].cap) / 300)), n = dol(t, sv); d.yat.push({ id: no, t, p: a.p, sv, n, top: n }); return true;
}
export const yatakBul = (g, p) => yataklar(g).find(y => y.p === p);
export const kollar = g => (yataklar(g), (d88(g) || {}).kol || []);
export const kolAy = (g, y) => { const Y = yol(g, y.p); return Y ? yolAy(Y) * 2 + TOPLA : null; };
export function kolEngel(g, y) {
  const me = g.player, K = kollar(g), c = g.owner[y.p], ord = g.armies.some(a => a.o === me && a.p === y.p && !a.ship);
  if (K.some(k => k.y === y.id)) return _t("Toplama kolu burada."); if (K.length >= kolSinir(g)) return _t("Bütün kollar yolda. Ambarı büyüt, yenisi açılsın.");
  if (c !== me && atWar(g, me, c) && !ord) return _t("Düşman toprağı. Önce buraya ordu gönder."); return null;
}
export function kolGonder(g, id) {
  const y = yataklar(g).find(x => x.id === id); if (!y) return _t("Yatak tükendi."); const e = kolEngel(g, y); if (e) return e; const Y = yol(g, y.p), a = yolAy(Y), b = monthIdx(g); d88(g).kol.push({ y: id, t: y.t, p: y.p, Y, b, v: b + a, d: b + a + TOPLA, e: b + a * 2 + TOPLA, n: 0 }); return null;
}
export const kolCagir = (g, id) => { const d = d88(g), k = d.kol.find(x => x.y === id), ay = monthIdx(g); if (!k || ay >= k.d) return; const git = Math.min(ay, k.v) - k.b; k.erken = k.v > k.b ? git / (k.v - k.b) : 1; k.d = ay; k.e = ay + Math.max(1, git); k.v = Math.min(k.v, ay); };
// kolun yeri: [yolun payı 0–1, geri dönüyor mu, çalışıyor mu]; oran: ayın geçen payı
export const kolYer = (g, k, oran) => { const t = monthIdx(g) + oran, u = k.erken == null ? 1 : k.erken; if (t < k.v) return [(t - k.b) / (k.v - k.b), 0, 0]; if (t < k.d) return [1, 0, 1]; return [u * Math.max(0, 1 - (t - k.d) / (k.e - k.d)), 1, 0]; };
export function yatakAy(g) {
  if (!g.court || g.player !== "osm") return; const d = d88(g); yataklar(g); const ay = monthIdx(g), me = g.player;
  for (const k of [...d.kol]) {
    const y = d.yat.find(x => x.id === k.y);
    if (k.erken == null && y && ay > k.v && ay <= k.d) { const al = Math.min(y.n, Math.ceil(yuk(g, k.t) / TOPLA), yuk(g, k.t) - k.n); k.n += al; y.n -= al; if (y.n <= 0) { d.yat.splice(d.yat.indexOf(y), 1); d.yatB = ay + 2; } }
    if (ay >= k.v && ay <= k.d && !k.soy && eskiyalar(g).some(e => e.p === k.p) && !g.armies.some(a => a.o === me && a.p === k.p)) { k.soy = 1; k.n = Math.round(k.n * 0.5); logEv(g, _t`${PROV[k.p].name}: kol soyuldu`, _t("Eşkıya toplama kolunun yükünün yarısını aldı. Oraya bir ordu gönder."), "olay", [me]); }
    if (ay >= k.e) { d.kol.splice(d.kol.indexOf(k), 1); if (k.n <= 0) continue; const s = sehir(g); let n = k.n; if (k.t === "altin") g.c[me].gold += n; else { n = Math.max(0, Math.min(n, sinir(s) - s.kay[k.t])); s.kay[k.t] += n; } (d.yatH = d.yatH || []).push([k.t, n, k.n]); logEv(g, _t("Toplama kolu döndü"), n < k.n ? _t`${sayi(n)} ${AD[k.t]()} ambara girdi; gerisine yer yoktu.` : _t`${sayi(n)} ${AD[k.t]()} getirildi.`, "olay", [me]); }
  }
  for (const y of [...d.yat]) if (!PIDS.some(q => q === y.p) || (g.owner[y.p] !== me && !(GEO.adj[y.p] || []).some(q => g.owner[q] === me) && !d.kol.some(k => k.y === y.id))) d.yat.splice(d.yat.indexOf(y), 1);
  if (d.yat.length < ADET && ay >= (d.yatB || 0)) { yeni(g, d); d.yatB = ay + 2; }
}
export const gelenler = g => { const d = d88(g), L = (d && d.yatH) || []; if (d) d.yatH = []; return L.map(([t, n]) => `${sayi(n)} ${AD[t]()}`); };

// ---- şehir kartındaki bölüm
export function yatakHtml(g, p) {
  const y = yatakBul(g, p), k = kollar(g).find(x => x.p === p); if (!y && !k) return ""; const t = (y || k).t, e = y && kolEngel(g, y), ay = monthIdx(g), soyul = y && !k && eskiyalar(g).some(x => x.p === p);
  return `<div class="yt-k"><div class="yt-b"><b>${esc(TUR[t]())}</b>${y ? `<s class="yt-sv">${"◆".repeat(y.sv)}</s>` : ""}</div>${y ? `<div class="yt-c"><i style="width:${Math.round(y.n / y.top * 100)}%"></i><span>${sayi(y.n)} ${esc(AD[t]())}</span></div>` : ""}${k ? `<div class="yt-y">${simgeSvg(ay < k.v ? "ayak" : ay < k.d ? "cekic" : "geri")}<span>${esc(ay < k.v ? _t("Yolda") : ay < k.d ? _t("Topluyor") : _t("Dönüyor"))} · ${esc(ayYaz(Math.max(1, k.e - ay)))}</span>${k.n ? `<b>${sayi(k.n)}</b>` : ""}</div>${ay < k.d ? `<button type="button" class="atl-d t" data-ord="kolgeri" data-arg="${k.y}">${simgeSvg("geri")}<span>${esc(_t("Geri çağır"))}</span></button>` : ""}` : `<div class="yt-y">${simgeSvg("kumsaati")}<span>${esc(ayYaz(kolAy(g, y)))}</span>${simgeSvg("kese")}<b>${sayi(Math.min(y.n, yuk(g, t)))}</b></div>${soyul ? `<p class="ord-not">${esc(_t("Yakında eşkıya var; yükün yarısını alabilir."))}</p>` : ""}${e ? `<p class="ord-not">${esc(e)}</p>` : ""}<button type="button" class="atl-d t" data-ord="kol" data-arg="${y.id}"${e ? " disabled" : ""}>${simgeSvg("ayak")}<span>${esc(_t("Toplama kolu gönder"))}</span></button>`}</div>`;
}
