// Ordugâh kuralları (2.79): ocaklar, eğitim sırası, beş kademe, silah ve zırh, yaralılar, komutan seviyesi ve hünerleri, yardımcı beyler, devletin gücü.
// Kayıt g.court.g88.ordu'da durur. Resim çizmez; ekran ordugahsayfa.js'te, sahne uc/ordugah3.js'te.
import { _t, yuzde } from "./i18n.js";
import { d88 } from "./harita88.js";
import { addArmy, monthIdx, hooksR, orduGuc, logEv } from "./realm.js";
import { UNITS, UNIT, DEF_MIX } from "./padisah.js";
import { PASHAS } from "./court.js";
import { sehir } from "./payitaht.js";
import { padGuc } from "./kusam.js";

export const BIR = ["yen", "sip", "top", "aza"], ROMA = ["I", "II", "III", "IV", "V"], KADEME = () => [_t("Acemi"), _t("Talimli"), _t("Usta"), _t("Seçkin"), _t("Has")];
const KAD_GUC = 0.06, ZAR_KAYIP = 0.07;
// silahlar: m meydan, k kuşatma, y kayıp (oran); ilk silah baştan vardır
export const SILAH = {
  yen: [{ id: "yay", ad: () => _t("Yay"), m: 0, k: 0, y: 0 }, { id: "tufek", ad: () => _t("Tüfek"), m: 0.07, k: 0.02, y: 0, d: 90, a: 30 }, { id: "metris", ad: () => _t("Metris tüfeği"), m: 0.03, k: 0.14, y: -0.03, d: 160, a: 60 }],
  sip: [{ id: "kilic", ad: () => _t("Kılıç"), m: 0, k: 0, y: 0 }, { id: "kargi", ad: () => _t("Kargı"), m: 0.08, k: 0, y: 0.02, d: 70, a: 25 }, { id: "atliyay", ad: () => _t("Atlı yayı"), m: 0.05, k: 0, y: -0.06, d: 50, a: 40 }],
  top: [{ id: "sahi", ad: () => _t("Şahi top"), m: 0, k: 0, y: 0 }, { id: "balyemez", ad: () => _t("Balyemez"), m: 0.02, k: 0.3, y: 0, d: 220, a: 80 }, { id: "havan", ad: () => _t("Havan"), m: 0.06, k: 0.16, y: -0.02, d: 180, a: 70 }],
  aza: [{ id: "mizrak", ad: () => _t("Mızrak"), m: 0, k: 0, y: 0 }, { id: "balta", ad: () => _t("Balta"), m: 0.08, k: 0.04, y: 0.02, d: 40, a: 15 }, { id: "ok", ad: () => _t("Ok ve yay"), m: 0.05, k: 0, y: -0.05, d: 30, a: 20 }],
};
export const ZIRH = () => [_t("Bez"), _t("Deri"), _t("Örme zırh"), _t("Levha zırh")];
export const zirhBedel = z => ({ demir: [0, 50, 110, 200][z], altin: [0, 15, 40, 80][z] });

// yardımcı beyler: görevle orduya katılır (adları uydurmadır)
export const BEY = {
  turahan: { ad: () => _t("Akıncı Beyi Turahan"), ne: () => _t`Atlının gücü ${yuzde(8)} artar.`, sart: () => _t("3 meydan savaşı kazan"), say: (g) => [g.stats.won || 0, 3], b: { sip: 0.08 }, look: { robe: "#3f5a7a", beard: "#3a2a1c", beardLen: 0.5, hat: "kallavi", fur: "#8a6a42" }, kil: "akinci" },
  cafer: { ad: () => _t("Yeniçeri Ağası Cafer"), ne: () => _t`Yeniçerinin gücü ${yuzde(8)} artar.`, sart: () => _t("Ocakta 8.000 yeniçeri yetiştir"), say: (g, O) => [O.say.yen, 8000], b: { yen: 0.08 }, look: { robe: "#a82b28", beard: "#4a3524", beardLen: 0.6, hat: "kallavi", fur: "#5a3a22" }, kil: "aga" },
  haydar: { ad: () => _t("Topçubaşı Haydar"), ne: () => _t`Kuşatma ${yuzde(10)} hızlanır.`, sart: () => _t("Demirhaneyi 3. seviyeye çıkar"), say: (g) => [enSv(g, "demirhane"), 3], b: { kus: 0.1 }, look: { robe: "#4d5f3a", beard: "#1f1712", beardLen: 0.7, hat: "kallavi", fur: "#4a3a2a" }, kil: "topcu" },
  kasim: { ad: () => _t("Deliler Başı Kasım"), ne: () => _t`Bütün ordunun meydan gücü ${yuzde(5)} artar.`, sart: () => _t("Bir komutanı 5. seviyeye çıkar"), say: (g, O) => [Math.max(1, ...Object.values(O.kom).map(k => sevK(k))), 5], b: { m: 0.05 }, look: { robe: "#6a4a7a", beard: "#1f1712", beardLen: 0.9, hat: "kallavi", fur: "#c9913f" }, kil: "deli" },
  omer: { ad: () => _t("Hekimbaşı Ömer"), ne: () => _t`Savaşta kayıp ${yuzde(10)} azalır.`, sart: () => _t("Darüşşifayı 2. seviyeye çıkar"), say: (g) => [enSv(g, "sifahane"), 2], b: { y: -0.1 }, look: { robe: "#2f6a6a", beard: "#d8d4cc", beardLen: 1, hat: "kallavi", fur: "#e8e0cc" }, kil: "hekim" },
  yahya: { ad: () => _t("Lağımcıbaşı Yahya"), ne: () => _t`Kuşatma ${yuzde(12)} hızlanır.`, sart: () => _t("Surları 4. seviyeye çıkar"), say: (g) => [enSv(g, "sur"), 4], b: { kus: 0.12 }, look: { robe: "#7a5a34", beard: "#3a2a1c", beardLen: 0.6, hat: "kallavi", fur: "#6a5a4a" }, kil: "usta" },
  selman: { ad: () => _t("Azap Ağası Selman"), ne: () => _t`Azabın gücü ${yuzde(12)} artar.`, sart: () => _t("Ocakta 8.000 azap yetiştir"), say: (g, O) => [O.say.aza, 8000], b: { aza: 0.12 }, look: { robe: "#8c5a34", beard: "#2c1d14", beardLen: 0.4, hat: "kallavi", fur: "#3a2a1c" }, kil: "aga" },
  ilyas: { ad: () => _t("Mehterbaşı İlyas"), ne: () => _t("Ordunun morali her ay yükselir."), sart: () => _t("Devletin gücünü 9.000 yap"), say: (g) => [guc(g).top, 9000], b: { mor: 0.03 }, look: { robe: "#b8862e", beard: "#6a4a2a", beardLen: 0.5, hat: "kallavi", fur: "#a33b2c" }, kil: "mehter" },
};

// hünerler: üç dal, dalda dört basamak; bir basamak dolmadan sonraki açılmaz
export const DAL = [
  { id: "mey", ad: () => _t("Meydan"), ic: "kilic", L: [{ id: "hucum", ad: () => _t("Hücum"), n: 3, ne: p => _t`Meydan gücü +${yuzde(p * 2)}`, b: p => ({ m: p * 0.02 }) }, { id: "kanat", ad: () => _t("Atlı kanat"), n: 3, ne: p => _t`Sipahinin gücü +${yuzde(p * 4)}`, b: p => ({ sip: p * 0.04 }) }, { id: "ates", ad: () => _t("Ateş hattı"), n: 3, ne: p => _t`Yeniçerinin gücü +${yuzde(p * 4)}`, b: p => ({ yen: p * 0.04 }) }, { id: "cenk", ad: () => _t("Cenk ustası"), n: 1, ne: p => _t`Meydan gücü +${yuzde(p * 8)}`, b: p => ({ m: p * 0.08 }) }] },
  { id: "kus", ad: () => _t("Kuşatma"), ic: "kalkan", L: [{ id: "metris", ad: () => _t("Metris"), n: 3, ne: p => _t`Kuşatma +${yuzde(p * 4)}`, b: p => ({ kus: p * 0.04 }) }, { id: "topbas", ad: () => _t("Top başında"), n: 3, ne: p => _t`Topçunun gücü +${yuzde(p * 6)}`, b: p => ({ top: p * 0.06 }) }, { id: "lagim", ad: () => _t("Lağım"), n: 3, ne: p => _t`Kuşatma +${yuzde(p * 5)}`, b: p => ({ kus: p * 0.05 }) }, { id: "burc", ad: () => _t("Burçta sancak"), n: 1, ne: p => _t`Kuşatma +${yuzde(p * 15)}`, b: p => ({ kus: p * 0.15 }) }] },
  { id: "ted", ad: () => _t("Tedbir"), ic: "sir", L: [{ id: "yara", ad: () => _t("Yara sarma"), n: 3, ne: p => _t`Kayıp −${yuzde(p * 3)}`, b: p => ({ y: -p * 0.03 }) }, { id: "nutuk", ad: () => _t("Nutuk"), n: 3, ne: p => _t`Her ay moral +${yuzde(p)}`, b: p => ({ mor: p * 0.01 }) }, { id: "gazi", ad: () => _t("Gaziler"), n: 3, ne: p => _t`Azabın gücü +${yuzde(p * 5)}`, b: p => ({ aza: p * 0.05 }) }, { id: "kale", ad: () => _t("Sağlam ordugâh"), n: 1, ne: p => _t`Kayıp −${yuzde(p * 10)}`, b: p => ({ y: -p * 0.1 }) }] },
];

export const enSv = (g, t) => { const s = g.court && g.court.g88 && g.court.g88.sehir; return s ? s.b.reduce((m, b) => b.t === t ? Math.max(m, b.sv) : m, 0) : 0; };
const topSv = (g, t) => { const s = g.court && g.court.g88 && g.court.g88.sehir; return s ? s.b.reduce((m, b) => b.t === t ? m + b.sv : m, 0) : 0; };
export const ocakSay = (O, u) => O.oc[u].reduce((t, n) => t + n, 0);
export function ordugah(g) {
  const d = d88(g); if (d.ordu) return d.ordu;
  const bos = f => Object.fromEntries(BIR.map(u => [u, f(u)]));
  return d.ordu = { oc: { yen: [1000, 0, 0, 0, 0], sip: [1000, 0, 0, 0, 0], top: [300, 0, 0, 0, 0], aza: [2000, 0, 0, 0, 0] }, kuy: [], no: 1, sil: bos(() => 0), al: bos(() => [1, 0, 0]), zir: bos(() => 0), yar: bos(() => 0), say: bos(() => 0), kom: {}, bey: {}, yeni: [] };
}
const var_ = g => g && g.court && g.court.g88 && g.court.g88.ordu;

// ---- ocaklar
export const ocakSinir = (g, u) => u === "yen" ? 3000 + topSv(g, "kisla") * 900 : u === "aza" ? 5000 + topSv(g, "kisla") * 900 : u === "sip" ? 3000 + topSv(g, "ahir") * 1200 : 1000 + topSv(g, "demirhane") * 350;
export const kadAcik = g => { const t = enSv(g, "talimhane"); return t >= 9 ? 5 : t >= 7 ? 4 : t >= 4 ? 3 : t >= 1 ? 2 : 1; };
export const kadSart = k => [0, 0, 1, 4, 7, 9][k];
export const AZ = { yen: 1000, sip: 1000, top: 200, aza: 1000 };   // bir bölük
export const egitBedel = (u, k, n) => ({ altin: Math.ceil(UNIT[u].cost * n / 1000 * (0.55 + k * 0.25)), zahire: Math.ceil(n / 1000 * (4 + k * 3)), demir: Math.ceil(n / 1000 * (u === "top" ? 26 : u === "aza" ? 2 : 5) * k) });
export const yukBedel = (u, k, n) => ({ altin: Math.ceil(UNIT[u].cost * n / 1000 * 0.3 * (k + 1)), zahire: Math.ceil(n / 1000 * 4), demir: Math.ceil(n / 1000 * (u === "top" ? 20 : 4) * (k + 1) * 0.6) });
export const egitSure = (g, u, k, n) => Math.max(1, Math.round((0.6 + k * 0.5) * Math.sqrt(n / AZ[u]) / (1 + enSv(g, "talimhane") * 0.08)));
const kasa = g => g.c[g.player], yeter = (g, B) => kasa(g).gold >= (B.altin || 0) && ["zahire", "demir"].every(k => sehir(g).kay[k] >= (B[k] || 0));
export const eksik = (g, B) => [...(kasa(g).gold < (B.altin || 0) ? ["altin"] : []), ...["zahire", "demir"].filter(k => sehir(g).kay[k] < (B[k] || 0))];
const ode = (g, B) => { kasa(g).gold -= B.altin || 0; for (const k of ["zahire", "demir"]) if (B[k]) sehir(g).kay[k] -= B[k]; };
const yolda = (O, u) => O.kuy.reduce((t, x) => t + (x.u === u && !x.yuk ? x.n : 0), 0);
// yuk: eldeki k. kademe askeri bir üst kademeye çıkarır
export function egitEngel(g, u, k, n, yuk) {
  const O = ordugah(g); if (O.kuy.length >= 3) return _t("Eğitim sırası dolu."); const h = yuk ? k + 1 : k; if (h > 5) return _t("En yüksek kademede.");
  if (h > kadAcik(g)) return _t`Talimhane ${kadSart(h)}. seviyede açılır.`; if (yuk) { if (O.oc[u][k - 1] < n) return _t("Ocakta bu kadar asker yok."); return yeter(g, yukBedel(u, k, n)) ? null : _t("Kaynak yetmiyor."); }
  if (ocakSay(O, u) + yolda(O, u) + n > ocakSinir(g, u)) return _t("Ocak dolu. Kışlayı büyüt ya da ordu kur."); if (kasa(g).mp < n) return _t("Yeterli asker kaynağı yok."); return yeter(g, egitBedel(u, k, n)) ? null : _t("Kaynak yetmiyor.");
}
export function egit(g, u, k, n, yuk) {
  const e = egitEngel(g, u, k, n, yuk); if (e) return e; const O = ordugah(g); ode(g, yuk ? yukBedel(u, k, n) : egitBedel(u, k, n)); if (yuk) O.oc[u][k - 1] -= n; else kasa(g).mp -= n;
  O.kuy.push({ no: O.no++, u, k: yuk ? k + 1 : k, n, yuk: yuk ? 1 : 0, sure: egitSure(g, u, yuk ? k + 1 : k, n) * (yuk ? 0.7 : 1) }); baslat(g, O); return null;
}
function baslat(g, O) { const x = O.kuy[0]; if (x && x.b == null) { x.b = monthIdx(g); x.e = x.b + Math.max(1, Math.round(x.sure)); } }

// ---- silah ve zırh: bütün birlik aynı kuşamı kullanır
export function silahSec(g, u, i) {
  const O = ordugah(g), S = SILAH[u][i]; if (!S || O.sil[u] === i) return null; if (!O.al[u][i]) { const B = { demir: S.d, altin: S.a }; if (enSv(g, "demirhane") < 1) return _t("Önce Payitaht'ta demirhane kur."); if (!yeter(g, B)) return _t("Kaynak yetmiyor."); ode(g, B); O.al[u][i] = 1; } O.sil[u] = i; return null;
}
export function zirhEngel(g, u) { const O = ordugah(g), z = O.zir[u] + 1; if (z > 3) return _t("En iyi zırh giyildi."); if (enSv(g, "demirhane") < z * 2 - 1) return _t`Demirhane ${z * 2 - 1}. seviyede yapılır.`; return yeter(g, zirhBedel(z)) ? null : _t("Kaynak yetmiyor."); }
export function zirhYap(g, u) { const e = zirhEngel(g, u); if (e) return e; const O = ordugah(g); ode(g, zirhBedel(O.zir[u] + 1)); O.zir[u]++; return null; }
// birliğin gücü: 100 = kuşamsız yeniçeri bölüğü
export function birGuc(g, u, k = 1) { const O = ordugah(g), S = SILAH[u][O.sil[u]], w = UNIT[u].w / 1.4 * 100; return { mey: Math.round(w * (1 + KAD_GUC * (k - 1)) * (1 + S.m)), kus: Math.round((u === "top" ? 180 : u === "sip" ? 30 : 60) * (1 + S.k)), day: Math.round(100 / (1 + S.y - O.zir[u] * ZAR_KAYIP) * (1 + KAD_GUC * (k - 1))), hiz: u === "sip" ? 100 : u === "top" ? 35 : u === "aza" ? 70 : 60 }; }

// ---- komutanlar
export const NADIR = () => [_t("Tecrübeli"), _t("Seçkin"), _t("Namlı"), _t("Efsane")], NRENK = ["#7f9a6a", "#4f8fc0", "#a06ac8", "#e0a030"];
export const nadir = id => { const s = PASHAS[id] ? PASHAS[id].sevk : 5; return s >= 9 ? 3 : s >= 7 ? 2 : s >= 6 ? 1 : 0; };
export const XP = s => 40 + s * 30;   // s. seviyeden sonrakine
const sevK = k => { let s = 1, x = k.xp; while (s < 25 && x >= XP(s)) { x -= XP(s); s++; } return Math.min(s, k.yl * 5); };
export const kom = (g, id) => { const O = ordugah(g); return O.kom[id] || (O.kom[id] = { xp: 0, yl: nadir(id) >= 3 ? 2 : 1, ni: 0, h: {} }); };
export const komSv = (g, id) => sevK(kom(g, id));
export const komXp = (g, id) => { const k = kom(g, id), s = sevK(k); let x = k.xp; for (let i = 1; i < s; i++) x -= XP(i); return { sv: s, x: Math.min(x, XP(s)), n: XP(s), tavan: s >= k.yl * 5 }; };
export const hunerPuan = (g, id) => komSv(g, id) - 1 - Object.values(kom(g, id).h).reduce((t, n) => t + n, 0);
export const yilBedel = yl => ({ ni: [0, 2, 4, 7, 11][yl], altin: [0, 60, 120, 220, 360][yl] });
export function yilEngel(g, id) { const k = kom(g, id); if (k.yl >= 5) return _t("Beş yıldızı da var."); const B = yilBedel(k.yl); if (k.ni < B.ni) return _t("Zafer nişanı yetmiyor."); return kasa(g).gold < B.altin ? _t("Hazine yetmiyor.") : null; }
export function yilVer(g, id) { const e = yilEngel(g, id); if (e) return e; const k = kom(g, id), B = yilBedel(k.yl); k.ni -= B.ni; kasa(g).gold -= B.altin; k.yl++; return null; }
const HUN = Object.fromEntries(DAL.flatMap(d => d.L.map((h, i) => [h.id, { ...h, d, i }])));
export function hunerEngel(g, id, h) { const k = kom(g, id), H = HUN[h], v = k.h[h] || 0; if (v >= H.n) return _t("Bu hüner tamam."); if (H.i) { const o = H.d.L[H.i - 1]; if ((k.h[o.id] || 0) < o.n) return _t`Önce ${o.ad()} hünerini tamamla.`; } return hunerPuan(g, id) < 1 ? _t("Hüner puanı yok. Komutan savaşta seviye kazanır.") : null; }
export function hunerVer(g, id, h) { const e = hunerEngel(g, id, h); if (e) return e; const k = kom(g, id); k.h[h] = (k.h[h] || 0) + 1; return null; }
export const hunerSil = (g, id) => { if (kasa(g).gold < 40) return _t("Hazine yetmiyor."); kasa(g).gold -= 40; kom(g, id).h = {}; return null; };
// ordunun başındakilerin toplam etkisi
const kat = (A, b) => { for (const k in b) A[k] = (A[k] || 0) + b[k]; return A; };
export function komEtki(g, a) {
  const O = var_(g), E = {}; if (!O || a.o !== g.player) return E; const k = a.gen && O.kom[a.gen], P = a.gen && g.court.p[a.gen];
  if (k && P && P.alive) { kat(E, { m: (sevK(k) - 1) * 0.004 + (k.yl - 1) * 0.01 }); for (const h in k.h) if (HUN[h]) kat(E, HUN[h].b(k.h[h])); }
  if (a.yrd && BEY[a.yrd] && O.bey[a.yrd]) kat(E, BEY[a.yrd].b); return E;
}
export const beyVar = g => Object.keys(BEY).filter(b => ordugah(g).bey[b]);
export function beyVer(g, aid, b) { for (const a of g.armies) if (a.yrd === b) a.yrd = null; const a = g.armies.find(x => x.id === aid); if (a) a.yrd = b; }

// ---- savaşa etkisi (padisah.js ve realm.js buradan sorar)
export function ordMul(g, a) {
  const O = var_(g); if (!O || a.o !== g.player) return 1; const mix = a.mix || DEF_MIX, E = komEtki(g, a); let t = 0, n = 0;
  for (const u of BIR) { const v = mix[u] || 0; n += v; t += v * (1 + SILAH[u][O.sil[u]].m + (E[u] || 0)); } return (n ? t / n : 1) * (1 + KAD_GUC * (a.kg || 0)) * (1 + (E.m || 0));
}
export function kusMul(g, L) {
  const O = var_(g), B = L.filter(a => a.o === g.player); if (!O || !B.length) return 1; let t = 0, n = 0, e = 0;
  for (const a of B) { const mix = a.mix || DEF_MIX; n += a.n; t += a.n * BIR.reduce((s, u) => s + (mix[u] || 0) * SILAH[u][O.sil[u]].k, 0); e = Math.max(e, komEtki(g, a).kus || 0); } return (1 + t / Math.max(1, n)) * (1 + e);
}
hooksR.kayip = (g, a) => { const O = var_(g); if (!O || a.o !== g.player) return 1; const mix = a.mix || DEF_MIX; return Math.max(0.5, 1 + BIR.reduce((s, u) => s + (mix[u] || 0) * (SILAH[u][O.sil[u]].y - O.zir[u] * ZAR_KAYIP), 0) + (komEtki(g, a).y || 0)); };
// savaş bitince: yaralılar ayrılır, komutan tecrübe kazanır. Meydanda oynanan savaş sonucu değiştirirse eski hesap geri alınır.
function savasYaz(g, b) {
  const O = ordugah(g), ben = b.A && b.A.o === g.player ? "A" : b.B && b.B.o === g.player ? "B" : null; if (!ben || b.kind !== "land") return;
  if (b._og) { for (const u of BIR) O.yar[u] = Math.max(0, O.yar[u] - (b._og.y[u] || 0)); for (const id in b._og.x) { const k = kom(g, id); k.xp = Math.max(0, k.xp - b._og.x[id]); k.ni = Math.max(0, k.ni - b._og.n); } }
  const T = b[ben], R = b[ben === "A" ? "B" : "A"], kay = Math.max(0, T.n0 - T.n1), yz = b.win === ben, a = g.armies.find(x => b.ids && b.ids[ben].includes(x.id)), mix = (a && a.mix) || DEF_MIX, y = {}, yer = Math.max(0, yaraliYer(g) - BIR.reduce((t, u) => t + O.yar[u], 0)), n = Math.min(yer, Math.round(kay * 0.4));
  for (const u of BIR) { y[u] = Math.round(n * (mix[u] || 0)); O.yar[u] += y[u]; }
  const x = {}, px = Math.round((yz ? 45 : 18) + Math.min(60, R.n0 / 700)), ni = yz ? 1 : 0; for (const id of (b.gens && b.gens[ben]) || []) if (PASHAS[id]) { const k = kom(g, id), e = sevK(k); k.xp += px; k.ni += ni; x[id] = px; if (sevK(k) > e) O.yeni.push(["kom", id]); } b._og = { y, x, n: ni };
}
hooksR.savasSonu = (g, b) => { if (g.court && g.player === "osm") savasYaz(g, b); };

// ---- yaralılar
export const yaraliYer = g => 600 + topSv(g, "sifahane") * 900;
export const yaraliSay = g => BIR.reduce((t, u) => t + ordugah(g).yar[u], 0);
export const iyilesen = g => Math.min(yaraliSay(g), 200 + topSv(g, "sifahane") * 250);
function iyiles(g, O, n) { const t = yaraliSay(g); if (!t) return 0; let d = 0; for (const u of BIR) { const v = Math.min(O.yar[u], Math.ceil(n * O.yar[u] / t)); O.yar[u] -= v; const s = Math.min(v, Math.max(0, ocakSinir(g, u) - ocakSay(O, u))); O.oc[u][Math.min(1, kadAcik(g) - 1)] += s; kasa(g).mp += v - s; d += v; } return d; }
export const sarBedel = g => ({ altin: Math.ceil(yaraliSay(g) / 1000 * 6), zahire: Math.ceil(yaraliSay(g) / 1000 * 12) });
export function hemenSar(g) { const B = sarBedel(g); if (!yaraliSay(g)) return _t("Yaralı yok."); if (!yeter(g, B)) return _t("Kaynak yetmiyor."); ode(g, B); iyiles(g, ordugah(g), yaraliSay(g)); return null; }

// ---- ordu kurma: S = { yen: [..5], ... } alınan asker
export const secToplam = S => BIR.reduce((t, u) => t + S[u].reduce((a, b) => a + b, 0), 0);
export function enIyi(g, u, n) { const o = ordugah(g).oc[u], L = [0, 0, 0, 0, 0]; for (let i = 4; i >= 0 && n > 0; i--) { const v = Math.min(o[i], n); L[i] = v; n -= v; } return L; }   // önce yüksek kademe
function terkip(S) { const n = Math.max(1, secToplam(S)), mix = {}; let kg = 0; for (const u of BIR) { mix[u] = S[u].reduce((a, b) => a + b, 0) / n; S[u].forEach((v, i) => { kg += v * i; }); } return { mix, kg: kg / n }; }
export function onGuc(g, S, gen, yrd) { const n = secToplam(S); if (!n) return 0; return Math.round(orduGuc(g, [{ o: g.player, n, mor: 0.75, gen, yrd, p: "istanbul", path: [], ...terkip(S) }], false, "istanbul") / 10); }
export const evdeki = g => g.armies.find(a => a.o === g.player && a.p === "istanbul" && !a.path.length && !a.ship);
export function orduKur(g, S, gen, yrd, kat_) {
  const n = secToplam(S), O = ordugah(g); if (n < 1000) return _t("En az 1.000 asker seç."); if (g.owner.istanbul !== g.player || g.siege.istanbul) return _t("İstanbul kuşatma altında."); for (const u of BIR) if (S[u].some((v, i) => v > O.oc[u][i])) return _t("Ocakta bu kadar asker yok.");
  const t = terkip(S), ev = kat_ && evdeki(g); for (const u of BIR) S[u].forEach((v, i) => { O.oc[u][i] -= v; }); let a = ev;
  if (ev) { ev.mix = hooksR.blend(ev.mix, ev.n, t.mix, n); ev.kg = ((ev.kg || 0) * ev.n + t.kg * n) / (ev.n + n); ev.mor = (ev.mor * ev.n + 0.75 * n) / (ev.n + n); ev.n += n; } else a = addArmy(g, g.player, "istanbul", n, { mor: 0.75, ...t });
  if (gen) { for (const x of g.armies) if (x.gen === gen) x.gen = null; a.gen = gen; } if (yrd) beyVer(g, a.id, yrd); return a;
}

// ---- devletin gücü (46): parçalarıyla
export function guc(g) {
  const O = ordugah(g), pl = g.player, s = g.court.g88.sehir, L = g.armies.filter(a => a.o === pl && a.n > 0), C = g.court;
  const P = { ordu: L.reduce((t, a) => t + orduGuc(g, [a], false, a.p), 0) / 25, ocak: BIR.reduce((t, u) => t + O.oc[u].reduce((q, n, i) => q + n * UNIT[u].w * (1 + KAD_GUC * i), 0), 0) / 25, donanma: g.fleets.filter(f => f.o === pl).reduce((t, f) => t + f.n, 0) * 8, sehir: s ? s.b.reduce((t, b) => t + b.sv * 15, 0) + Object.values(s.es || {}).reduce((t, e) => t + (e.a || 0) * 60, 0) : 0, komutan: Object.values(O.kom).reduce((t, k) => t + sevK(k) * 12 + k.yl * 25, 0) + Object.keys(O.bey).length * 40, ilim: Object.values(C.tech || {}).reduce((t, v) => t + (+v || 0) * 30, 0) };
  P.padisah = padGuc(g).top || 0; let top = 0; for (const k in P) { P[k] = Math.round(P[k]); top += P[k]; } return { top, P };
}

// ---- her ay
export function ordugahAy(g, res) {
  if (!g.court || g.player !== "osm") return; const O = ordugah(g), ay = monthIdx(g);
  while (O.kuy[0] && O.kuy[0].b != null && O.kuy[0].e <= ay) { const x = O.kuy.shift(); O.oc[x.u][x.k - 1] += x.n; if (!x.yuk) O.say[x.u] += x.n; O.yeni.push(["egit", x.u, x.k, x.n]); baslat(g, O); }
  for (const u of BIR) { const S = ocakSinir(g, u), bos = S * 0.5 - ocakSay(O, u), n = Math.min(Math.round(S * 0.02 / 10) * 10, Math.max(0, bos), Math.max(0, kasa(g).mp)); if (n >= 10) { O.oc[u][0] += Math.round(n); O.say[u] += Math.round(n); kasa(g).mp -= Math.round(n); } }   // ocak yarısına kadar kendi çoğalır
  iyiles(g, O, iyilesen(g)); for (const b of (res && res.battles) || []) savasYaz(g, b);
  for (const a of g.armies) { if (a.o !== g.player) continue; if (a.gen && PASHAS[a.gen]) { const k = kom(g, a.gen), e = sevK(k); k.xp += a.path && a.path.length ? 4 : 2; if (sevK(k) > e) O.yeni.push(["kom", a.gen]); } const m = komEtki(g, a).mor; if (m) a.mor = Math.min(1, a.mor + m); }
  for (const b in BEY) if (!O.bey[b]) { const [v, n] = BEY[b].say(g, O); if (v >= n) { O.bey[b] = 1; O.yeni.push(["bey", b]); logEv(g, BEY[b].ad(), _t`${BEY[b].ad()} orduya katıldı. ${BEY[b].ne()}`, "olay", ["osm"]); } }
  if (O.yeni.length > 10) O.yeni.splice(0, O.yeni.length - 10);
}
