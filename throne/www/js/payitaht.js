// Payitaht kuralları (2.78; 88 özelliğin A ve B grupları): yükseltilen yapılar, usta ekipleri, kaynaklar, semtler, sur ve büyük eserler.
// Kayıt g.court.g88.sehir altında ve isteğe bağlıdır. Çizim uc/payitaht3.js'te, ekran payitahtsayfa.js'te; burada yalnız kural vardır.
import { _t } from "./i18n.js";
import { monthIdx, logEv } from "./realm.js";
import { d88 } from "./harita88.js";

export const EN = 18, BOY = 15, AZAMI = 10;   // kare sayısı ve en yüksek seviye
export const KAY = [["odun", () => _t("Kereste")], ["tas", () => _t("Taş")], ["demir", () => _t("Demir")], ["zahire", () => _t("Zahire")]];
const sik = (v, a, b) => Math.min(b, Math.max(a, v)), yv = v => Math.round(v * 10) / 10;

// w,d: kare; say(s): saray seviyesine göre kaç tane; b: bedel (altın bin, kaynak yük); ay: süre; ur: [kaynak, ilk, artış]
export const YAPI = {
  saray: { ad: () => _t("Saray"), w: 5, d: 4, say: () => 1, b: { altin: 22, odun: 60, tas: 60 }, ay: 2, ne: () => _t("Öteki yapılar sarayın seviyesini geçemez."), fx: n => [[_t("Yapı sınırı"), n], [_t("Usta ekibi"), n >= 5 ? 3 : 2]] },
  ev: { ad: () => _t("Mahalle"), w: 2, d: 2, say: s => 2 + s, b: { altin: 5, odun: 26, tas: 8 }, ay: 1, ne: () => _t("Halk burada oturur, vergi verir."), fx: n => [[_t("Aylık altın"), yv(n * 0.4)], [_t("Nüfus"), n * 900]] },
  carsi: { ad: () => _t("Çarşı"), w: 2, d: 2, say: s => 1 + Math.floor(s / 3), b: { altin: 9, odun: 30, tas: 22 }, ay: 1, ne: () => _t("Dükkânlar açılır, hazine dolar."), fx: n => [[_t("Aylık altın"), yv(n * 0.8)]] },
  kereste: { ad: () => _t("Bıçkıhane"), w: 2, d: 2, say: s => 1 + Math.floor(s / 4), b: { altin: 4, odun: 14, tas: 12 }, ay: 1, ur: ["odun", 12, 7], ne: () => _t("Tomruk biçer.") },
  tasocagi: { ad: () => _t("Taş ocağı"), w: 2, d: 2, say: s => 1 + Math.floor(s / 4), b: { altin: 4, odun: 20, tas: 6 }, ay: 1, ur: ["tas", 11, 6], ne: () => _t("Taş çıkarır.") },
  demirhane: { ad: () => _t("Demirhane"), w: 2, d: 2, say: s => 1 + Math.floor(s / 5), sar: 2, b: { altin: 7, odun: 24, tas: 20 }, ay: 1, ur: ["demir", 7, 4], ne: () => _t("Demir döver. Kışla, talimhane ve liman için gerekir.") },
  ciftlik: { ad: () => _t("Çiftlik"), w: 3, d: 2, say: s => 1 + Math.floor(s / 2), b: { altin: 4, odun: 18, tas: 4 }, ay: 1, ur: ["zahire", 15, 8], ne: () => _t("Buğday ve sebze yetiştirir.") },
  ambar: { ad: () => _t("Ambar"), w: 2, d: 2, say: s => 1 + Math.floor(s / 5), b: { altin: 6, odun: 34, tas: 16 }, ay: 1, ne: () => _t("Kaynakların saklanır. Üçüncü seviyede kâhya kendisi toplar."), fx: n => [[_t("Saklama"), 260 * n], [_t("Kâhya toplar"), n >= 3 ? _t("Evet") : _t("Hayır")]] },
  kisla: { ad: () => _t("Kışla"), w: 3, d: 2, say: s => 1 + Math.floor(s / 5), sar: 2, b: { altin: 10, odun: 36, tas: 30, demir: 8 }, ay: 2, ne: () => _t("Asker kaynağını artırır."), fx: n => [[_t("Aylık asker kaynağı"), n * 120]] },
  talimhane: { ad: () => _t("Talimhane"), w: 2, d: 2, say: () => 1, sar: 3, b: { altin: 9, odun: 40, tas: 18, demir: 10 }, ay: 2, ne: () => _t("Ok meydanı ve pehlivan alanı. Ordunun moralini yükseltir."), fx: n => [[_t("Aylık moral"), "+" + yv(n * 0.3)]] },
  cami: { ad: () => _t("Cami"), w: 3, d: 3, say: s => 1 + Math.floor(s / 6), sar: 2, b: { altin: 12, odun: 26, tas: 46 }, ay: 2, ne: () => _t("Huzur verir, şan getirir."), fx: n => [[_t("Huzur"), "+" + n], [_t("Aylık şan"), "+" + yv(n * 0.06)]] },
  medrese: { ad: () => _t("Medrese"), w: 2, d: 2, say: () => 1, sar: 3, b: { altin: 10, odun: 24, tas: 40 }, ay: 2, ne: () => _t("Âlim yetiştirir, huzur getirir."), fx: n => [[_t("Huzur"), "+" + yv(n * 0.5)]] },
  sifahane: { ad: () => _t("Darüşşifa"), w: 2, d: 2, say: () => 1, sar: 4, b: { altin: 11, odun: 24, tas: 40, demir: 6 }, ay: 2, ne: () => _t("Savaşta yaralananlar burada iyileşir."), fx: n => [[_t("Ayda iyileşen"), 200 + n * 250]] },
  ahir: { ad: () => _t("Has ahır"), w: 2, d: 2, say: () => 1, sar: 3, b: { altin: 8, odun: 42, tas: 12 }, ay: 1, ne: () => _t("Atlar burada bakılır."), fx: n => [[_t("Atlı gücü"), n, "%"]] },
  sur: { ad: () => _t("Surlar"), cevre: 1, say: () => 1, b: { altin: 12, odun: 20, tas: 70 }, ay: 2, ne: () => _t("Şehri çevirir. Dördüncü ve sekizinci seviyede İstanbul'un kalesi güçlenir."), fx: n => [[_t("Kale"), "◆".repeat(3 + (n >= 4) + (n >= 8))]] },
};
// süs: seviyesi yoktur, hemen kurulur
export const SUS = {
  cesme: { ad: () => _t("Çeşme"), w: 1, d: 1, b: { altin: 2, tas: 12 } }, cinar: { ad: () => _t("Çınar"), w: 1, d: 1, b: { altin: 1 } }, lale: { ad: () => _t("Lale bahçesi"), w: 1, d: 1, b: { altin: 2 } },
  havuz: { ad: () => _t("Havuz"), w: 2, d: 1, b: { altin: 4, tas: 20 } }, selvi: { ad: () => _t("Selvi"), w: 1, d: 1, b: { altin: 1 } }, yol: { ad: () => _t("Taş yol"), w: 1, d: 1, b: { tas: 4 } },
};
// büyük eserler: dört basamak, her basamakta iskele yükselir; bitince kalıcı fayda
export const ESERLER = {
  kemer: { ad: () => _t("Su kemeri"), sar: 3, b: { altin: 30, tas: 120, odun: 40 }, ay: 3, ne: () => _t("Mahallelerin vergisi dörtte bir artar.") },
  kopru: { ad: () => _t("Taş köprü"), sar: 4, b: { altin: 36, tas: 150, odun: 60 }, ay: 3, ne: () => _t("Çarşıların kazancı dörtte bir artar.") },
  liman: { ad: () => _t("Liman"), sar: 5, b: { altin: 46, tas: 130, odun: 160, demir: 20 }, ay: 4, ne: () => _t("Her ay her kaynaktan on beş yük gelir.") },
  kule: { ad: () => _t("Kız Kulesi"), sar: 6, b: { altin: 60, tas: 220, odun: 60, demir: 40 }, ay: 4, ne: () => _t("Gemilere yol gösterir; her ay şan ve huzur getirir.") },
};
// semtler: 3 × 3; orta üçlü ve alt orta baştan açık
export const SEMT = [[_t("Boğaz sırtı"), 5, 26], [_t("Saray burnu"), 1, 0], [_t("Liman yamacı"), 4, 22], [_t("Bağlar"), 2, 10], [_t("Divan meydanı"), 1, 0], [_t("At meydanı"), 2, 10], [_t("Eski bahçeler"), 6, 32], [_t("Büyük kapı"), 1, 0], [_t("Tepe mahallesi"), 3, 16]].map(([ad, sar, altin]) => ({ ad, sar, altin }));
export const anaYol = (x, z) => x === 9 && z >= 5;   // büyük kapıdan saraya giden cadde boş kalır
export const semtNo = (x, z) => Math.floor(z / 5) * 3 + Math.floor(x / 6);

// sarayın sonraki seviyesi için öteki yapılar: [tür, seviye] ya da [tür, 0, kaç tane]
const SART = [null, [["ev", 0, 3], ["ambar", 1]], [["kereste", 2], ["tasocagi", 2]], [["ambar", 3], ["cami", 2]], [["sur", 3], ["kisla", 3]], [["carsi", 4], ["demirhane", 4]], [["ev", 0, 7], ["medrese", 4]], [["sur", 6], ["talimhane", 5]], [["cami", 7], ["ciftlik", 7]], [["kisla", 8], ["carsi", 8]]];
export const YENI = [["saray", 7, 1], ["ev", 4, 6], ["ev", 12, 6], ["kereste", 14, 8], ["tasocagi", 2, 8], ["ciftlik", 6, 12]];

export function sehir(g) {
  const d = d88(g); if (!d) return null; if (d.sehir) return d.sehir;
  const s = d.sehir = { no: 1, b: [], kuy: [], semt: { 1: 1, 3: 1, 4: 1, 5: 1, 7: 1 }, kay: { odun: 130, tas: 100, demir: 20, zahire: 110 }, kapi: 1, es: {}, yeni: [] };
  for (const [t, x, z] of YENI) s.b.push({ id: s.no++, t, x, z, r: 0, sv: 1 }); s.b.push({ id: s.no++, t: "sur", x: 0, z: 0, r: 0, sv: 1 }); return s;
}
export const olcu = b => { const Y = YAPI[b.t] || SUS[b.t], w = Y.w || 0, d = Y.d || 0; return b.r % 2 ? [d, w] : [w, d]; };
export const saraySv = s => (s.b.find(b => b.t === "saray") || { sv: 1 }).sv;
export const enUst = (s, t) => s.b.reduce((m, b) => b.t === t ? Math.max(m, b.sv) : m, 0);
export const kacTane = (s, t) => s.b.reduce((n, b) => n + (b.t === t), 0);
export const ekip = s => saraySv(s) >= 5 ? 3 : 2;
export const isler = s => s.b.filter(b => b.is).length + Object.values(s.es).filter(e => e.is).length;
export const sinir = s => 220 + s.b.reduce((n, b) => n + (b.t === "ambar" ? 260 * b.sv : 0), 0);
export const bedel = (t, sv) => { const B = (YAPI[t] || SUS[t]).b, k = Math.pow(1.43, sv), o = {}; for (const q in B) o[q] = Math.round(B[q] * (SUS[t] ? 1 : k)); return o; };   // sv: şimdiki seviye (0: yeni)
export const sure = (t, sv) => YAPI[t].ay + Math.floor(sv / 2);
export const uretim = b => { const u = YAPI[b.t] && YAPI[b.t].ur; return u && b.sv ? [u[0], u[1] + u[2] * (b.sv - 1)] : null; };
export const yeterMi = (g, s, B) => Object.keys(B).filter(k => (k === "altin" ? g.c[g.player].gold : s.kay[k]) < B[k]);
function ode(g, s, B) { for (const k in B) if (k === "altin") g.c[g.player].gold -= B[k]; else s.kay[k] -= B[k]; }

// sarayın önündeki işler: [{t, sv, kac, var, olur}]
export function saraySart(s) { const n = saraySv(s); if (n >= AZAMI) return []; return SART[n].map(([t, sv, kac]) => { const v = kac ? kacTane(s, t) : enUst(s, t); return { t, sv, kac, var: v, hedef: kac || sv, olur: v >= (kac || sv) }; }); }
// neden yükselmez? null: yükselir
export function engel(g, s, b) {
  if (b.is) return _t("Ustalar iş başında."); if (s.kuy.includes(b.id)) return _t("Sırada bekliyor."); if (b.sv >= AZAMI) return _t("En yüksek seviyede."); if (!YAPI[b.t]) return _t("Süs yapılarının seviyesi yoktur.");
  if (b.t === "saray") { const q = saraySart(s).find(x => !x.olur); if (q) return q.kac ? _t`Önce ${q.kac} tane ${YAPI[q.t].ad()} kur.` : _t`Önce ${YAPI[q.t].ad()} ${q.sv}. seviyeye çıksın.`; } else if (b.sv >= saraySv(s)) return _t`Önce saray ${b.sv + 1}. seviyeye çıksın.`;
  if (yeterMi(g, s, bedel(b.t, b.sv)).length) return _t("Kaynak yetmiyor."); if (isler(s) >= ekip(s) && s.kuy.length >= 3) return _t("Sıra dolu."); return null;
}
function basla(g, b) { const n = monthIdx(g); b.is = { b: n, e: n + sure(b.t, b.sv) }; }
export function yukselt(g, id) {
  const s = sehir(g), b = s.b.find(x => x.id === id); if (!b) return _t("Yapı bulunamadı."); const e = engel(g, s, b); if (e) return e;
  ode(g, s, bedel(b.t, b.sv)); if (isler(s) < ekip(s)) basla(g, b); else s.kuy.push(b.id); return null;
}
export function vazgecSira(g, id) { const s = sehir(g), i = s.kuy.indexOf(id), b = s.b.find(x => x.id === id); if (i < 0 || !b) return; s.kuy.splice(i, 1); const B = bedel(b.t, b.sv); for (const k in B) if (k === "altin") g.c[g.player].gold += B[k]; else s.kay[k] += B[k]; if (!b.sv) s.b.splice(s.b.indexOf(b), 1); }

// yer uygun mu? (id: taşınan yapı kendisiyle çakışmaz)
export function uygun(s, t, x, z, r, id) {
  const [w, d] = olcu({ t, r }); if (x < 0 || z < 0 || x + w > EN || z + d > BOY) return false;
  for (let i = x; i < x + w; i++) for (let j = z; j < z + d; j++) if (!s.semt[semtNo(i, j)] || anaYol(i, j)) return false;
  return !s.b.some(b => { if (b.id === id || b.t === "sur") return false; const [u, v] = olcu(b); return x < b.x + u && b.x < x + w && z < b.z + v && b.z < z + d; });
}
export function bosYer(s, t, cx = 9, cz = 8) { let en = null, u = 1e9; for (let x = 0; x < EN; x++) for (let z = 0; z < BOY; z++) { const k = Math.hypot(x - cx, z - cz); if (k < u && uygun(s, t, x, z, 0)) { u = k; en = [x, z]; } } return en; }
export function kurEngel(g, s, t) {
  const Y = YAPI[t]; if (Y) { const sv = saraySv(s); if (Y.sar && sv < Y.sar) return _t`Saray ${Y.sar}. seviyede açılır.`; if (kacTane(s, t) >= Y.say(sv)) return Y.say(10) > Y.say(sv) ? _t("Saray büyüyünce bir tane daha kurulur.") : _t("Bundan bir tane olur."); if (isler(s) >= ekip(s) && s.kuy.length >= 3) return _t("Sıra dolu."); }
  else if (s.b.filter(b => SUS[b.t]).length >= 60) return _t("Şehir süsle doldu."); return yeterMi(g, s, bedel(t, 0)).length ? _t("Kaynak yetmiyor.") : null;
}
export function kur(g, t, x, z, r) {
  const s = sehir(g), e = kurEngel(g, s, t); if (e) return e; if (!uygun(s, t, x, z, r)) return _t("Burası uygun değil."); ode(g, s, bedel(t, 0));
  const b = { id: s.no++, t, x, z, r, sv: SUS[t] ? 1 : 0 }; s.b.push(b); if (!SUS[t]) { if (isler(s) < ekip(s)) basla(g, b); else s.kuy.push(b.id); } return null;
}
export function tasi(g, id, x, z, r) { const s = sehir(g), b = s.b.find(q => q.id === id); if (!b || b.t === "sur") return _t("Bu yapı taşınmaz."); if (!uygun(s, b.t, x, z, r, id)) return _t("Burası uygun değil."); Object.assign(b, { x, z, r }); return null; }
export function kaldir(g, id) { const s = sehir(g), b = s.b.find(q => q.id === id); if (!b || !SUS[b.t]) return false; s.b.splice(s.b.indexOf(b), 1); return true; }

export const semtEngel = (g, s, n) => s.semt[n] ? _t("Zaten açık.") : saraySv(s) < SEMT[n].sar ? _t`Saray ${SEMT[n].sar}. seviyede açılır.` : g.c[g.player].gold < SEMT[n].altin ? _t("Hazine yetmiyor.") : null;
export function semtAc(g, n) { const s = sehir(g), e = semtEngel(g, s, n); if (e) return e; g.c[g.player].gold -= SEMT[n].altin; s.semt[n] = 1; return null; }

// ---- büyük eser
export const eserBas = (s, k) => (s.es[k] || { a: 0 }).a;
export const eserBedel = (k, a) => { const o = {}; for (const q in ESERLER[k].b) o[q] = Math.round(ESERLER[k].b[q] * (0.5 + a * 0.25)); return o; };
export function eserEngel(g, s, k) { const e = s.es[k] || { a: 0 }; if (e.a >= 4) return _t("Eser tamam."); if (e.is) return _t("Ustalar iş başında."); if (saraySv(s) < ESERLER[k].sar) return _t`Saray ${ESERLER[k].sar}. seviyede açılır.`; if (isler(s) >= ekip(s)) return _t("Bütün ustalar meşgul."); return yeterMi(g, s, eserBedel(k, e.a)).length ? _t("Kaynak yetmiyor.") : null; }
export function eserBasla(g, k) { const s = sehir(g), h = eserEngel(g, s, k); if (h) return h; const e = s.es[k] || (s.es[k] = { a: 0 }), n = monthIdx(g); ode(g, s, eserBedel(k, e.a)); e.is = { b: n, e: n + ESERLER[k].ay }; return null; }
export const eserTamam = (s, k) => eserBas(s, k) >= 4;

// ---- toplama
export const birikenSinir = b => { const u = uretim(b); return u ? u[1] * 4 : 0; };
export function topla(g, id) { const s = sehir(g), b = s.b.find(q => q.id === id), u = b && uretim(b); if (!u || !b.bk) return 0; const n = Math.min(b.bk, sinir(s) - s.kay[u[0]]); if (n <= 0) return 0; s.kay[u[0]] += n; b.bk -= n; return Math.round(n); }
export const aylik = s => { const o = { odun: 0, tas: 0, demir: 0, zahire: 0 }; for (const b of s.b) { const u = uretim(b); if (u) o[u[0]] += u[1]; } if (eserTamam(s, "liman")) for (const k in o) o[k] += 15; return o; };
export const altinAy = s => { let n = 0; for (const b of s.b) n += b.t === "ev" ? b.sv * 0.4 * (eserTamam(s, "kemer") ? 1.25 : 1) : b.t === "carsi" ? b.sv * 0.8 * (eserTamam(s, "kopru") ? 1.25 : 1) * (s.kapi ? 1 : 0.5) : 0; return yv(n); };
export const nufus = s => 6000 + s.b.reduce((n, b) => n + (b.t === "ev" ? b.sv * 900 : 0), 0);
export const huzur = s => enUst(s, "cami") + enUst(s, "medrese") * 0.5 + Math.min(3, s.b.filter(b => SUS[b.t] && b.t !== "yol").length * 0.15) + (eserTamam(s, "kule") ? 3 : 0);

// ---- ay sonu. Şehre hiç girilmediyse kayıt açılmaz.
export const onarBedel = s => Math.ceil((s.hasar || 0) * 1.6);
export function onar(g) { const s = sehir(g), n = onarBedel(s); if (!n) return _t("Surlar sağlam."); if (s.kay.tas < n) return _t("Kaynak yetmiyor."); s.kay.tas -= n; s.hasar = 0; return null; }
export function payitahtAy(g) {
  const d = g.court && g.court.g88, s = d && d.sehir; if (!s) return; const n = monthIdx(g), k = g.c[g.player], S = sinir(s), kahya = enUst(s, "ambar") >= 3;
  for (const b of s.b) { if (b.is && n >= b.is.e) { delete b.is; b.sv++; s.yeni.push(b.id); if (b.t === "saray") k.pres += 3; if (b.t === "sur" && (b.sv === 4 || b.sv === 8) && g.owner.istanbul === g.player) g.fort.istanbul = Math.min(6, (g.fort.istanbul || 0) + 1); logEv(g, _t("Payitaht"), _t`${YAPI[b.t].ad()} ${b.sv}. seviyeye çıktı.`, "olay", [g.player]); } }
  for (const q in s.es) { const e = s.es[q]; if (e.is && n >= e.is.e) { delete e.is; e.a++; s.yeni.push(q); if (e.a >= 4) { k.pres += 5; logEv(g, ESERLER[q].ad(), _t`${ESERLER[q].ad()} tamamlandı. ${ESERLER[q].ne()}`, "olay", [g.player]); } } }
  while (s.kuy.length && isler(s) < ekip(s)) { const b = s.b.find(x => x.id === s.kuy.shift()); if (b) basla(g, b); }
  for (const b of s.b) { const u = uretim(b); if (!u) continue; b.bk = Math.min(birikenSinir(b), (b.bk || 0) + u[1]); if (kahya) { const q = Math.min(b.bk, Math.max(0, S - s.kay[u[0]])); s.kay[u[0]] += q; b.bk -= q; } }
  if (eserTamam(s, "liman")) for (const q in s.kay) s.kay[q] = Math.min(Math.max(S, s.kay[q]), s.kay[q] + 15);
  k.gold += altinAy(s); k.mp += s.b.reduce((t, b) => t + (b.t === "kisla" ? b.sv * 120 : 0), 0); k.pres += enUst(s, "cami") * 0.06 + (eserTamam(s, "kule") ? 0.3 : 0); k.unrest = Math.max(0, (k.unrest || 0) - huzur(s) * 0.0006);
  const tl = enUst(s, "talimhane"); if (tl) for (const a of g.armies) if (a.o === g.player) a.mor = sik(a.mor + tl * 0.003, 0, 1);
  const ku = g.siege.istanbul; if (ku && ku.by !== g.player && g.owner.istanbul === g.player) s.hasar = Math.min(100, (s.hasar || 0) + 22);   // kuşatan top surları döver
  if (s.yeni.length > 12) s.yeni = s.yeni.slice(-12);
}
// ekranda tek görev satırı: sıradaki en anlamlı iş
export function siradaki(g, s) {
  const dolu = s.b.find(b => b.bk && b.bk >= birikenSinir(b) * 0.99); if (dolu && enUst(s, "ambar") < 3) return { soz: _t`${YAPI[dolu.t].ad()} doldu, topla`, id: dolu.id };
  const q = saraySart(s).find(x => !x.olur); if (!q) return saraySv(s) >= AZAMI ? null : { soz: _t("Sarayı yükselt"), id: s.b.find(b => b.t === "saray").id };
  if (q.kac || !q.var) return { soz: `${_t`${YAPI[q.t].ad()} kur`} ${q.var}/${q.kac || 1}`, kur: q.t }; const b = s.b.filter(x => x.t === q.t).sort((a, c) => c.sv - a.sv)[0]; return { soz: `${_t`${YAPI[q.t].ad()} yükselt`} ${q.var}/${q.sv}`, id: b.id };
}

// ---- 2.84 Kapan: toptan mal pazarı. Eksik mal altınla alınır, fazlası satılır; her ay sınırlı yük gelir ve aldıkça pahalanır
export const KFIY = { odun: 0.32, tas: 0.38, demir: 0.7, zahire: 0.22 }, LOT = 50;
const kapan = g => { const s = sehir(g), n = monthIdx(g); if (!s.kap || s.kap.ay !== n) s.kap = { ay: n, al: 0, sat: 0 }; return s.kap; };
export const kapanYuk = g => 130 + saraySv(sehir(g)) * 30 + s_carsi(sehir(g)) * 60;
const s_carsi = s => s.b.reduce((t, b) => t + (b.t === "carsi" ? b.sv : 0), 0);
export const kapanKalan = (g, y = "al") => Math.max(0, kapanYuk(g) - kapan(g)[y]);
export function alisFiyat(g, L) { let u = kapan(g).al, t = 0; const Y = kapanYuk(g); for (const k in L) { const n = L[k]; t += KFIY[k] * n * (1 + (u + n / 2) / Y); u += n; } return Math.ceil(t); }   // ay içinde alınan her yük fiyatı yükseltir
export const satisFiyat = (k, n) => Math.floor(KFIY[k] * 0.4 * n);
export const eksikMal = (s, B) => { const L = {}; for (const k in KFIY) if ((B[k] || 0) > s.kay[k]) L[k] = Math.ceil(B[k] - s.kay[k]); return L; };
// eksiği almanın önündeki engel; null: alınır. Alınan mal doğrudan işe gider, o yüzden ambar sınırına bakılmaz
export function eksikEngel(g, B) {
  const L = eksikMal(sehir(g), B), n = Object.values(L).reduce((a, b) => a + b, 0); if (!n) return _t("Mal eksiği yok."); if (n > kapanKalan(g)) return _t`Kapana bu ay ${kapanKalan(g)} yük daha gelir.`;
  return g.c[g.player].gold < alisFiyat(g, L) + (B.altin || 0) ? _t("Hazine yetmiyor.") : null;
}
function malAl(g, L) { g.c[g.player].gold -= alisFiyat(g, L); for (const k in L) { sehir(g).kay[k] += L[k]; kapan(g).al += L[k]; } }
export function eksikAl(g, B) { const e = eksikEngel(g, B); if (e) return e; malAl(g, eksikMal(sehir(g), B)); return null; }
export function kapanAl(g, k) { const s = sehir(g); if (kapanKalan(g) < LOT) return _t("Bu ayın malı bitti."); if (s.kay[k] + LOT > sinir(s)) return _t("Ambar dolu. Ambarı büyüt ya da kaynağı harca."); if (g.c[g.player].gold < alisFiyat(g, { [k]: LOT })) return _t("Hazine yetmiyor."); malAl(g, { [k]: LOT }); return null; }
export function kapanSat(g, k) { const s = sehir(g); if (kapanKalan(g, "sat") < LOT) return _t("Bu ay daha fazla alıcı yok."); if (s.kay[k] < LOT) return _t("Satacak kadar mal yok."); s.kay[k] -= LOT; kapan(g).sat += LOT; g.c[g.player].gold += satisFiyat(k, LOT); return null; }
