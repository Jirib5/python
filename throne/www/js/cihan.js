// Cihan (2.81, 71–81): tehdit, barışta haraç, devletler meclisi, araştırma ağacı, çağ, takvim, keşif heyeti. Kayıt g.court.g88.dev; ekran cihansayfa.js.
import { _t } from "./i18n.js";
import { clamp } from "./util.js";
import { COUNTRIES, CID, PIDS } from "./world.js";
import { GEO, monthIdx, power, incomeBase, atWar, allied, tradeWith, declare, logEv, fmtN } from "./realm.js";
import { scaledCost } from "./court.js";
import { d88 } from "./harita88.js";
import { sehir, saraySv, aylik, sinir, YAPI } from "./payitaht.js";
import { bayramlar, BAYRAM } from "./elci.js";
import { UNIT } from "./padisah.js";
const zar = p => Math.random() < p, sec = L => L[Math.floor(Math.random() * L.length)], kisa = b => COUNTRIES[b].short;
export function dev(g) { const d = d88(g); return d.dev || (d.dev = { ar: {}, is: null, cag: 1, har: {}, mec: { ay: monthIdx(g) + 6, oy: null, kar: [] }, kes: null, gez: {}, yeni: [], b: {} }); }

// ---- devletler: güç, tehdit, haraç
export const devletler = g => CID.filter(c => c !== g.player && c !== "reb" && g.c[c] && g.c[c].alive && PIDS.some(p => g.owner[p] === c));
export const komsu = (g, b) => PIDS.some(p => g.owner[p] === b && (GEO.adj[p] || []).some(q => g.owner[q] === g.player));
export const oran = (g, b) => power(g, b) / Math.max(1, power(g, g.player));
export function tehdit(g, b) {
  const a = g.player, r = g.c[b].rel[a] || 0, t = (atWar(g, a, b) ? 45 : 0) + Math.max(0, -r) * 0.35 - Math.max(0, r) * 0.25 + Math.min(32, oran(g, b) * 30) + (komsu(g, b) ? 14 : 0) - (allied(g, a, b) ? 40 : 0) - ((g.c[a].truce[b] || 0) > monthIdx(g) ? 14 : 0) - (!atWar(g, a, b) && g.c[b].wars.length ? 8 : 0); return Math.round(clamp(t, 0, 100));
}
export const tehditAd = t => t >= 60 ? _t("Tehlikeli") : t >= 35 ? _t("Gergin") : t >= 15 ? _t("Sakin") : _t("Dost");
export const tehditRenk = t => t >= 60 ? "#d0473a" : t >= 35 ? "#d98a2b" : t >= 15 ? "#c9b45a" : "#5fa86a";
export const haracMik = (g, b) => Math.max(6, Math.round(incomeBase(g, b) * 1.1));
export const haracSans = (g, b) => clamp(0.85 - oran(g, b) * 1.8 - (komsu(g, b) ? 0 : 0.45) - g.tributes.filter(x => x.to === g.player && !x.once).length * 0.09 + (g.c[b].wars.length ? 0.08 : 0), 0.02, 0.85);
export function haracEngel(g, b) { const a = g.player, t = monthIdx(g); if (atWar(g, a, b)) return _t("Savaştasınız: önce barış gerekir."); if (allied(g, a, b)) return _t("Müttefikten haraç istenmez."); if (g.tributes.some(x => x.from === b && x.to === a && !x.once)) return _t("Zaten haraç ödüyor."); const k = 24 - (t - (dev(g).har[b] ?? -99)); return k > 0 ? _t`Yeniden istemek için ${k} ay bekle.` : null; }
export function haracIste(g, b) {
  const a = g.player, D = dev(g), e = haracEngel(g, b); if (e) return { ok: false, text: e }; D.har[b] = monthIdx(g); const s = haracSans(g, b), m = haracMik(g, b), R = g.c[b].rel, tam = COUNTRIES[b].name;
  if (zar(s)) { g.tributes.push({ from: b, to: a, amt: m, until: monthIdx(g) + 120 }); R[a] = Math.max(-100, (R[a] || 0) - 15); logEv(g, _t("Haraç"), _t`${tam} on yıl boyunca yılda ${fmtN(m)} bin altın ödemeyi kabul etti.`, "olay", [a, b]); return { ok: true, text: _t`Kabul ettiler: yılda ${fmtN(m)} bin altın.` }; }
  R[a] = Math.max(-100, (R[a] || 0) - 25); if (oran(g, b) > 0.7 && zar(0.3)) { declare(g, b, a); return { ok: false, sav: true, text: _t`${kisa(b)} isteğini hakaret saydı ve savaş ilan etti!` }; } return { ok: false, text: _t("Reddettiler, araları soğudu.") };
}

// ---- araştırma ağacı: üç dal, dört basamak; basamağı çağ açar
export const DAL = [["harp", "kilic", () => _t("Harp")], ["nizam", "terazi", () => _t("Nizam")], ["ilim", "kitap", () => _t("İlim")]], BAS = [[3, 12], [5, 22], [8, 38], [12, 60]];
export const AGAC = [
  { id: "barut", d: "harp", s: 1, ic: "fener", ad: () => _t("Barut ocakları"), ne: () => _t("Toplar güçlenir"), b: { top: 0.5 } }, { id: "talim", d: "harp", s: 1, ic: "ok", ad: () => _t("Yeni talimname"), ne: () => _t("Tüfekliler güçlenir"), b: { tufek: 0.5 } },
  { id: "derbent", d: "harp", s: 2, ic: "kalkan", ad: () => _t("Derbent ocağı"), ne: () => _t("Her ay daha çok asker yazılır"), b: { mp: 0.15 } }, { id: "tersane", d: "harp", s: 2, ic: "gemi", ad: () => _t("Tersane mektebi"), ne: () => _t("Donanma güçlenir"), b: { tersane: 0.5 } },
  { id: "lagimci", d: "harp", s: 3, ic: "cekic", ad: () => _t("Lağımcı ocağı"), ne: () => _t("Kuşatma kısalır"), b: { top: 0.8 } }, { id: "nizamiye", d: "harp", s: 4, ic: "kilic", ad: () => _t("Daimî ordu"), ne: () => _t("Bütün ordu güçlenir"), b: { tufek: 1, top: 0.5 } },
  { id: "tahrir", d: "nizam", s: 1, ic: "kitap", ad: () => _t("Tahrir defterleri"), ne: () => _t("Gelir artar"), b: { altin: 0.01 } }, { id: "menzil", d: "nizam", s: 1, ic: "at", ad: () => _t("Menzil yolları"), ne: () => _t("Payitahta daha çok kaynak gelir"), b: { kay: 0.1 } },
  { id: "lonca", d: "nizam", s: 2, ic: "terazi", ad: () => _t("Lonca düzeni"), ne: () => _t("Gelir artar"), b: { altin: 0.015 } }, { id: "vakif", d: "nizam", s: 2, ic: "cami", ad: () => _t("Vakıf ağı"), ne: () => _t("Halk huzurlu olur"), b: { huzur: 0.25 } },
  { id: "gumruk", d: "nizam", s: 3, ic: "kese", ad: () => _t("Gümrük kanunu"), ne: () => _t("Gelir artar"), b: { altin: 0.02 } }, { id: "kanunname", d: "nizam", s: 4, ic: "tac", ad: () => _t("Büyük kanunname"), ne: () => _t("Gelir ve huzur artar"), b: { altin: 0.025, huzur: 0.25 } },
  { id: "kagit", d: "ilim", s: 1, ic: "mektup", ad: () => _t("Kâğıthane"), ne: () => _t("Araştırma hızlanır"), b: { hiz: 0.12 } }, { id: "bostan", d: "ilim", s: 1, ic: "basak", ad: () => _t("Tohum bahçesi"), ne: () => _t("Zahire artar"), b: { zahire: 0.25 } },
  { id: "suterazi", d: "ilim", s: 2, ic: "kumsaati", ad: () => _t("Su terazileri"), ne: () => _t("Payitahta daha çok kaynak gelir"), b: { kay: 0.12 } }, { id: "portolan", d: "ilim", s: 2, ic: "harita", ad: () => _t("Deniz haritaları"), ne: () => _t("Keşif heyetleri çabuk döner"), b: { kesif: 0.2 } },
  { id: "rasat", d: "ilim", s: 3, ic: "yildiz", ad: () => _t("Rasathane"), ne: () => _t("Araştırma hızlanır"), b: { hiz: 0.2 } }, { id: "cihannuma", d: "ilim", s: 4, ic: "goz", ad: () => _t("Cihannüma"), ne: () => _t("Her ay itibar gelir"), b: { itibar: 0.25 } },
];
export const DUGUM = Object.fromEntries(AGAC.map(x => [x.id, x])), kacAr = g => Object.keys(dev(g).ar).length;
export const arSure = (g, x) => Math.max(2, Math.round(BAS[x.s - 1][0] / (1 + (dev(g).b.hiz || 0)))), arBedel = (g, x) => scaledCost(g, BAS[x.s - 1][1]);
export function arEngel(g, id) { const D = dev(g), x = DUGUM[id]; if (D.ar[id]) return _t("Bitti."); if (D.is) return D.is.id === id ? _t("Araştırılıyor.") : _t("Önce süren araştırma bitsin."); if (x.s > D.cag) return _t`${CAG[x.s - 1].ad()} gerekir.`; if (x.s > 1 && !AGAC.some(y => y.d === x.d && y.s === x.s - 1 && D.ar[y.id])) return _t("Önce alttaki basamaktan birini bitir."); return g.c[g.player].gold < arBedel(g, x) ? _t("Hazine yetmiyor.") : null; }
export function arBasla(g, id) { const e = arEngel(g, id); if (e) return e; const x = DUGUM[id], t = monthIdx(g); g.c[g.player].gold -= arBedel(g, x); dev(g).is = { id, b: t, e: t + arSure(g, x) }; return null; }
export function bonus(g) { const D = dev(g), b = {}; for (const id in D.ar) for (const k in DUGUM[id].b) b[k] = (b[k] || 0) + DUGUM[id].b[k]; b.altin = (b.altin || 0) + (D.cag - 1) * 0.015; b.kay = (b.kay || 0) + (D.cag - 1) * 0.08; for (const k of D.mec.kar) if (k.k === "liman") b.altin += 0.02; return D.b = b; }

// ---- çağ
export const CAG = [{ ad: () => _t("Kılıç çağı"), s: 1 }, { ad: () => _t("Kanun çağı"), s: 3, ar: 4, an: 1 }, { ad: () => _t("Kalem çağı"), s: 5, ar: 9, an: 2 }, { ad: () => _t("Cihan çağı"), s: 8, ar: 14, an: 3 }];
export const anlasma = g => g.c[g.player].allies.length + (g.trade || []).filter(t => t.a === g.player || t.b === g.player).length;
export function cagSart(g) { const C = CAG[dev(g).cag]; if (!C) return null; return [["tac", _t("Saray seviyesi"), saraySv(sehir(g)), C.s], ["kitap", _t("Biten araştırma"), kacAr(g), C.ar], ["el", _t("İttifak ve ticaret"), anlasma(g), C.an]]; }
export function cagAtla(g) { const S = cagSart(g); if (!S) return _t("Son çağdasın."); if (S.some(x => x[2] < x[3])) return _t("Şartlar tamam değil."); const D = dev(g); D.cag++; bonus(g); g.c[g.player].pres += 4; logEv(g, CAG[D.cag - 1].ad(), _t`Devlet ${CAG[D.cag - 1].ad()} ile yeni bir döneme girdi.`, "olay", [g.player]); return null; }

// ---- devletler meclisi: iki yılda bir; kararı oy çokluğu verir
export const KONU = [
  { id: "liman", ic: "gemi", ad: () => _t("Açık limanlar"), ne: () => _t("İki yıl ticaret gelirin artar."), e: (g, b) => tradeWith(g, g.player, b) ? 25 : 5 }, { id: "sulh", ic: "el", ad: () => _t("Genel sulh"), ne: () => _t("Bütün devletlerle aran düzelir."), e: (g, b) => g.c[b].wars.length ? 20 : 0 },
  { id: "yol", ic: "at", ad: () => _t("Yolların güvenliği"), ne: () => _t("İtibarın artar."), e: () => 10 }, { id: "ambargo", ic: "kilit", h: 1, ad: () => _t("Ambargo"), ne: () => _t("En tehlikeli devletin geliri düşer, dostları azalır."), e: (g, b, h) => b === h ? -200 : -(g.c[b].rel[h] || 0) * 0.7 - (allied(g, b, h) ? 60 : 0) },
];
export const hedefi = g => devletler(g).sort((x, y) => tehdit(g, y) - tehdit(g, x))[0];
export const mecUye = g => devletler(g).sort((a, b) => power(g, b) - power(g, a)).slice(0, 8);
const egilim = (g, k, b, h) => (g.c[b].rel[g.player] || 0) * 0.6 + KONU.find(x => x.id === k).e(g, b, h) + (Math.random() - 0.5) * 24;
export const oyu = v => v > 12 ? 1 : v < -12 ? -1 : 0;
export function mecAc(g, k) { const M = dev(g).mec; if (M.oy || monthIdx(g) < M.ay) return; const h = k === "ambargo" ? hedefi(g) : null; M.oy = { k, h, v: Object.fromEntries(mecUye(g).map(b => [b, Math.round(egilim(g, k, b, h))])), ik: [] }; }
export const ikBedel = g => scaledCost(g, 5);
export function ikna(g, b) { const O = dev(g).mec.oy; if (!O || O.v[b] == null) return _t("Oylama yok."); if (O.ik.includes(b)) return _t("Elçisiyle zaten görüştün."); if (b === O.h) return _t("Kendi aleyhine oy vermez."); const c = ikBedel(g); if (g.c[g.player].gold < c) return _t("Hazine yetmiyor."); g.c[g.player].gold -= c; O.ik.push(b); O.v[b] += 26; return null; }
export const sayim = O => { const L = Object.values(O.v).map(oyu); return { e: 1 + L.filter(x => x > 0).length, h: L.filter(x => x < 0).length }; };
export function mecBitir(g) {
  const D = dev(g), M = D.mec, O = M.oy; if (!O) return null; const S = sayim(O), ok = S.e > S.h, t = monthIdx(g), K = KONU.find(x => x.id === O.k), a = g.player; M.oy = null; M.ay = t + 24;
  if (ok) { if (O.k === "sulh") for (const b of devletler(g)) g.c[b].rel[a] = Math.min(100, (g.c[b].rel[a] || 0) + 12); else if (O.k === "yol") g.c[a].pres += 5; else M.kar.push({ k: O.k, h: O.h, until: t + 24 }); if (O.k === "ambargo") { for (const b of devletler(g)) if (b !== O.h) g.c[b].rel[O.h] = Math.max(-100, (g.c[b].rel[O.h] || 0) - 12); g.c[O.h].rel[a] = Math.max(-100, (g.c[O.h].rel[a] || 0) - 15); } bonus(g); } else g.c[a].pres = Math.max(0, g.c[a].pres - 1);
  logEv(g, _t("Devletler meclisi"), ok ? _t`${K.ad()} kararı kabul edildi.` : _t`${K.ad()} kararı reddedildi.`, "olay", [a]); return { ok, ...S, k: O.k };
}

// ---- keşif heyeti
export const YER = [
  { id: "habes", yol: "kara", ay: 8, bed: 8, r: 0.14, x: 0.56, y: 0.72, ad: () => _t("Habeş dağları"), es: () => _t("Fildişi taht"), od: { altin: 18, demir: 60 } }, { id: "magrip", yol: "deniz", ay: 8, bed: 9, r: 0.14, x: 0.12, y: 0.42, ad: () => _t("Atlas kıyısı"), es: () => _t("Sedir sandık"), od: { altin: 20, odun: 90 } },
  { id: "semerkant", yol: "kara", ay: 12, bed: 12, r: 0.18, x: 0.74, y: 0.3, ad: () => _t("Semerkant"), es: () => _t("Uluğ Bey'in yıldız cetveli"), od: { altin: 30, zahire: 60 } }, { id: "gucerat", yol: "deniz", ay: 12, bed: 14, r: 0.2, x: 0.76, y: 0.56, ad: () => _t("Gücerat limanları"), es: () => _t("Sedef kakma dolap"), od: { altin: 42 } },
  { id: "ace", yol: "deniz", ay: 18, bed: 20, r: 0.26, c: 2, x: 0.9, y: 0.74, ad: () => _t("Açe Sultanlığı"), es: () => _t("Açe sultanının mektubu"), od: { altin: 48, itibar: 5 } }, { id: "hitay", yol: "kara", ay: 22, bed: 24, r: 0.28, c: 2, x: 0.94, y: 0.34, ad: () => _t("Hıtay yolu"), es: () => _t("Mavi beyaz çini küp"), od: { altin: 70, itibar: 3 } },
  { id: "yeni", yol: "deniz", ay: 26, bed: 34, r: 0.36, c: 3, x: 0.03, y: 0.56, ad: () => _t("Yeni Dünya kıyıları"), es: () => _t("Uzak kıyıların haritası"), od: { altin: 95, itibar: 8 } },
];
export const YERI = Object.fromEntries(YER.map(y => [y.id, y]));
export const OLAY = {
  firtina: { yol: "deniz", s: () => _t("Ufukta fırtına var."), a: [[() => _t("Limana sığın"), { ay: 2, r: -0.1 }], [() => _t("Yola devam"), { r: 0.1, od: 0.25 }]] }, korsan: { yol: "deniz", s: () => _t("Korsanlar yolu kesti."), a: [[() => _t("Yük ver, geç"), { r: -0.1, od: -0.25 }], [() => _t("Savaş"), { r: 0.08, od: 0.3 }]] },
  col: { yol: "kara", s: () => _t("Çölde su azaldı."), a: [[() => _t("Geri dön, kuyu ara"), { ay: 2, r: -0.1 }], [() => _t("Gece yürü"), { r: 0.1, od: 0.2 }]] }, bey: { yol: "kara", s: () => _t("Dağ beyi geçiş parası istiyor."), a: [[() => _t("Parayı öde"), { r: -0.1, od: -0.2 }], [() => _t("Pazarlık et"), { r: 0.06, od: 0.2 }]] },
};
export const kesAy = (g, y) => Math.max(4, Math.round(y.ay * (1 - (dev(g).b.kesif || 0)))), kesBedel = (g, y) => scaledCost(g, y.bed);
export function kesEngel(g, id) { const D = dev(g), y = YERI[id]; if (D.kes) return _t("Bir heyet zaten yolda."); if ((y.c || 1) > D.cag) return _t`${CAG[y.c - 1].ad()} gerekir.`; return g.c[g.player].gold < kesBedel(g, y) ? _t("Hazine yetmiyor.") : null; }
export function kesYolla(g, id) { const e = kesEngel(g, id); if (e) return e; const y = YERI[id], t = monthIdx(g), n = kesAy(g, y); g.c[g.player].gold -= kesBedel(g, y); dev(g).kes = { id, b: t, e: t + n, or: t + Math.floor(n / 2), ol: null, r: y.r, od: 1 }; return null; }
export function kesKarar(g, i) { const K = dev(g).kes; if (!K || !K.ol) return; const f = OLAY[K.ol].a[i][1]; K.r = clamp(K.r + (f.r || 0), 0.03, 0.8); K.od += f.od || 0; K.e += f.ay || 0; K.ol = null; K.ok = 1; }
function kesDon(g, D) {
  const K = D.kes, y = YERI[K.id], c = g.c[g.player], iyi = !zar(K.r), o = {}, s = sehir(g), ilk = iyi && !D.gez[y.id]; D.kes = null; const k = iyi ? K.od : 0.25;
  for (const q in y.od) { if (q === "altin") c.gold += o.altin = Math.round(scaledCost(g, y.od.altin) * k); else if (q === "itibar") { if (iyi) c.pres += o.itibar = y.od.itibar; } else { o[q] = Math.round(y.od[q] * k); s.kay[q] = Math.min(Math.max(s.kay[q], sinir(s)), s.kay[q] + o[q]); } }
  if (ilk) { D.gez[y.id] = 1; c.pres += 2; } D.yeni.push({ t: "kesif", id: y.id, iyi, o, ilk }); logEv(g, _t("Keşif heyeti"), iyi ? _t`${y.ad()} yolundan dönenler Divan'a çıktı.` : _t`${y.ad()} yolunda heyet ağır kayıp verdi, pek azı döndü.`, "olay", [g.player]);
}

// ---- yaklaşan tarihler
export function takvim(g) {
  const t = monthIdx(g), a = g.player, D = dev(g), s = sehir(g), L = [], ek = (ay, ic, ad) => { if (ay >= t && ay - t <= 60) L.push({ ay, n: ay - t, ic, ad }); }, O = g.court.g88.ordu;
  if (D.is) ek(D.is.e, "kitap", DUGUM[D.is.id].ad()); if (D.kes) ek(D.kes.e, YERI[D.kes.id].yol === "deniz" ? "gemi" : "at", _t`Heyet döner: ${YERI[D.kes.id].ad()}`); ek(Math.max(t, D.mec.ay), "terazi", _t("Devletler meclisi"));
  for (const b of s.b) if (b.is && b.is.e) ek(b.is.e, "cekic", `${YAPI[b.t] ? YAPI[b.t].ad() : ""} ${b.sv + 1}`); if (O) for (const q of O.kuy) if (q.e) ek(q.e, "kilic", _t`Eğitim biter: ${UNIT[q.u].n()}`);
  for (const b in g.c[a].truce) if (g.c[b] && g.c[b].alive && !atWar(g, a, b)) ek(g.c[a].truce[b], "kalkan", _t`Ateşkes biter: ${kisa(b)}`); for (const x of g.trade || []) if (x.a === a || x.b === a) ek(x.until, "terazi", _t`Ticaret biter: ${kisa(x.a === a ? x.b : x.a)}`); for (const x of g.tributes) if (x.until && !x.once && (x.to === a || x.from === a)) ek(x.until, "kese", _t`Haraç biter: ${kisa(x.to === a ? x.from : x.to)}`);
  const y0 = t - g.m; for (let i = 0; i < 2; i++) { for (const b of bayramlar(g.y + i)) ek(y0 + i * 12 + b.m, "cami", BAYRAM[b.id]); ek(y0 + i * 12 + 3, "gemi", _t("Deniz mevsimi açılır")); } return L.sort((x, y) => x.ay - y.ay).slice(0, 14);
}
export const cihanNokta = g => { const D = dev(g); return { ilim: !D.is && AGAC.some(x => !arEngel(g, x.id)), cag: !!cagSart(g) && cagSart(g).every(x => x[2] >= x[3]), mec: monthIdx(g) >= D.mec.ay || !!D.mec.oy, kes: !!(D.kes && D.kes.ol) }; };

export function cihanAy(g) {
  if (!g.court || g.player !== "osm") return; const D = dev(g), t = monthIdx(g), c = g.c[g.player], B = bonus(g), s = sehir(g), A = aylik(s), gl = incomeBase(g, g.player);
  if (D.is && t >= D.is.e) { const id = D.is.id; D.ar[id] = t; D.is = null; D.yeni.push({ t: "ar", id }); bonus(g); logEv(g, _t("Araştırma bitti"), `${DUGUM[id].ad()}: ${DUGUM[id].ne()}.`, "olay", [g.player]); }
  if (B.mp) c.mp += Math.round(gl * 15 * B.mp); if (B.itibar) c.pres += B.itibar; if (B.huzur && g.court.nizam != null) g.court.nizam = Math.min(100, g.court.nizam + B.huzur); for (const k in A) { const n = A[k] * ((B.kay || 0) + (B[k] || 0)); if (n && s.kay[k] < sinir(s)) s.kay[k] = Math.min(sinir(s), s.kay[k] + n); }
  const K = D.kes; if (K) { if (!K.ok && !K.ol && t >= K.or) K.ol = sec(Object.keys(OLAY).filter(k => OLAY[k].yol === YERI[K.id].yol)); if (t >= K.e) { if (K.ol) kesKarar(g, 0); if (t >= D.kes.e) kesDon(g, D); } }
  D.mec.kar = D.mec.kar.filter(k => { if (k.h && g.c[k.h]) g.c[k.h].gold = Math.max(0, g.c[k.h].gold - incomeBase(g, k.h) * 0.08); return k.until > t; });
}
