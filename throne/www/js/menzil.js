// Saltanat yolu (2.83; 88 listesinin 82–87. maddeleri): on bölümlük hikâye, tek görev satırı, günlük işler ve üç sandık, mevsim şenlikleri, zafer alayı.
// Kayıt g.court.g88.men altında ve isteğe bağlıdır. Ekranı menzilsayfa.js, sahneleri uc/menzil3.js ve uc/alay3.js çizer.
import { _t } from "./i18n.js";
import { PROV, COUNTRIES, PIDS } from "./world.js";
import { monthIdx, logEv } from "./realm.js";
import { scaledCost } from "./court.js";
import { d88, bilinir } from "./harita88.js";
import { sehir, saraySv, enUst } from "./payitaht.js";
import { ordugah, komSv } from "./ordugah.js";
import { dev, kacAr, anlasma, CAG } from "./cihan.js";
import { pad, padGuc } from "./kusam.js";
import { seasonOf } from "./mevsim.js";
import { rehberAdim, GOREN } from "./sarayrehber.js";

export function men(g) {
  const d = d88(g), m = d.men || (d.men = {});
  m.al = m.al || {}; m.gor = m.gor || {}; m.sen = m.sen || {}; m.zaf = m.zaf || []; m.hat = m.hat || {}; if (m.bol == null) m.bol = 0;
  return m;
}
const ode = (g, o) => { const c = g.c[g.player], k = sehir(g).kay; c.gold += o.altin || 0; c.pres += o.itibar || 0; if (o.halk) c.unrest = Math.max(0, c.unrest - o.halk / 100); if (o.duzen && g.court.nizam != null) g.court.nizam = Math.min(100, g.court.nizam + o.duzen); for (const t of ["odun", "tas", "demir", "zahire"]) if (o[t]) k[t] += o[t]; };

// ---------- 82: bölümler. Hedef: [simge, yazı, şimdiki değer, gereken, götüren komut]
const silahSv = g => { const s = pad(g); return Math.max(0, ...["kilic", "gurz", "yay"].map(y => s.giy[y] ? s.al[s.giy[y]] : 0)); };
const atSv = g => { const s = pad(g); return s.atl[s.at].sv; };
const komEn = g => Math.max(1, ...Object.keys(ordugah(g).kom).map(id => komSv(g, id)));
const eserBit = g => Object.values(sehir(g).es || {}).filter(e => e.a >= 4).length;
const bilSay = g => PIDS.filter(p => bilinir(g, p) && g.owner[p] !== g.player).length;
const yapi = (t, ad, n) => ["cekic", () => ad(n), g => enUst(sehir(g), t), n, "payitaht"];
const sarayH = n => ["saray", () => _t`Payitaht sarayını ${n}. seviyeye çıkar`, g => saraySv(sehir(g)), n, "payitaht"];
const rehH = n => ["kitap", () => _t`Saray rehberinde ${n} adım tamamla`, g => rehberAdim(g)[0], n, "rehber"];
export const BOLUM = [
  { id: "culus", ad: () => _t("Cülus"), soz: () => _t("Taht senin. Şimdi yüzünü göster, sesini duyur."), h: [["tac", () => _t("Padişahın yüzünü seç"), g => pad(g).gor ? 1 : 0, 1, "kusam:yuz"], rehH(3), sarayH(2)], o: { altin: 60, odun: 60, tas: 60 } },
  { id: "payitaht", ad: () => _t("Payitaht uyanıyor"), soz: () => _t("Şehir büyürse devlet büyür. Önce evler, önce ekmek."), h: [sarayH(3), yapi("ev", n => _t`Bir evi ${n}. seviyeye çıkar`, 3), yapi("ciftlik", n => _t`Çiftliği ${n}. seviyeye çıkar`, 3)], o: { altin: 90, tas: 90, zahire: 80 } },
  { id: "ocak", ad: () => _t("Ocağın sesi"), soz: () => _t("Kazan kaynıyor. Asker seni görmek, sana inanmak istiyor."), h: [yapi("kisla", n => _t`Kışlayı ${n}. seviyeye çıkar`, 3), yapi("talimhane", n => _t`Talimhaneyi ${n}. seviyeye çıkar`, 2), rehH(7)], o: { altin: 110, demir: 70, zahire: 90 } },
  { id: "kilic", ad: () => _t("Kılıç kuşanma"), soz: () => _t("Kılıcı kuşanan padişah, sözünün arkasında durur."), h: [["kilic", () => _t("Silahını üçüncü seviyeye dövdür"), silahSv, 3, "kusam:silah"], ["at", () => _t("Atını ikinci seviyeye çıkar"), atSv, 2, "kusam:ahir"], ["tac", () => _t`Padişahın gücü ${150} olsun`, g => padGuc(g).top, 150, "kusam:giy"]], o: { altin: 130, demir: 90, itibar: 3 } },
  { id: "zafer", ad: () => _t("İlk zafer"), soz: () => _t("Hudutta toz kalktı. Şimdi sıra sende."), h: [["kalkan", () => _t("Bir komutanı üçüncü seviyeye çıkar"), komEn, 3, "ordugah"], ["kilic", () => _t("Bir savaş kazan"), g => g.stats.won || 0, 1, "harita"], yapi("demirhane", n => _t`Demirhaneyi ${n}. seviyeye çıkar`, 4)], o: { altin: 160, demir: 120, itibar: 4 } },
  { id: "kalem", ad: () => _t("Kalem ve kanun"), soz: () => _t("Kılıçla alınan toprak, kalemle tutulur."), h: [["kitap", () => _t`${4} ilim öğren`, kacAr, 4, "cihan:ilim"], ["mektup", () => _t`${2} anlaşma yap`, anlasma, 2, "cihan"], ["kumsaati", () => _t("Kanun çağına geç"), g => dev(g).cag, 2, "cihan:cag"]], o: { altin: 180, tas: 120, duzen: 6 } },
  { id: "ufuk", ad: () => _t("Uzak ufuklar"), soz: () => _t("Haritanın boş yerleri seni çağırıyor."), h: [["harita", () => _t("Uzak bir yere heyet yolla, keşfini bitir"), g => Object.keys(dev(g).gez || {}).length, 1, "cihan:kesif"], ["goz", () => _t`Haritada ${40} yabancı şehir tanı`, bilSay, 40, "harita"], yapi("ahir", n => _t`Has Ahırı ${n}. seviyeye çıkar`, 3)], o: { altin: 210, odun: 160, zahire: 140 } },
  { id: "kubbe", ad: () => _t("Taş ve kubbe"), soz: () => _t("Padişah gider, kubbe kalır."), h: [["cami", () => _t("Payitahtta bir büyük eser bitir"), eserBit, 1, "payitaht"], sarayH(5), yapi("medrese", n => _t`Medreseyi ${n}. seviyeye çıkar`, 4)], o: { altin: 260, tas: 240, itibar: 6 } },
  { id: "cihan", ad: () => _t("Cihan devleti"), soz: () => _t("Üç kıtada adın okunuyor. Dost da düşman da seni tartıyor."), h: [["bayrak", () => _t`${3} şehir fethet`, g => g.stats.taken || 0, 3, "harita"], ["kitap", () => _t`${12} ilim öğren`, kacAr, 12, "cihan:ilim"], ["tac", () => _t`Padişahın gücü ${560} olsun`, g => padGuc(g).top, 560, "kusam:giy"]], o: { altin: 340, demir: 200, itibar: 8 } },
  { id: "zirve", ad: () => _t("Saltanatın zirvesi"), soz: () => _t("Arkana bak: bu şehir, bu ordu, bu ad senin eserin."), h: [sarayH(8), ["kumsaati", () => _t`${CAG[CAG.length - 1].ad()}na ulaş`, g => dev(g).cag, CAG.length, "cihan:cag"], ["cami", () => _t`${3} büyük eser bitir`, eserBit, 3, "payitaht"]], o: { altin: 500, itibar: 15, duzen: 10 } },
];
export const hedefler = (g, b) => b.h.map(([ic, ad, f, n, git]) => { let v = 0; try { v = Math.min(n, Math.floor(f(g) || 0)); } catch (e) { console.error("bölüm hedefi:", b.id, e); } return { ic, ad: ad(), v, n, git, ok: v >= n }; });
export const bolumu = g => BOLUM[men(g).bol] || null;
export const bolumHazir = g => { const b = bolumu(g); return !!b && hedefler(g, b).every(h => h.ok); };
export function bolumAl(g) { const b = bolumu(g); if (!b || !bolumHazir(g)) return null; ode(g, b.o); men(g).al[b.id] = monthIdx(g); men(g).bol++; logEv(g, _t("Yeni bölüm"), _t`"${b.ad()}" bölümü tamamlandı.`, "olay", [g.player]); return b; }

// ---------- 84: günlük işler. Oyunda bir ay, saatte bir gündür; her ay dört iş çıkar, üç sandık vardır.
// t(g, baz): oldu mu · baz: ay başındaki sayı
const insa = g => { const s = sehir(g); return s.b.reduce((t, b) => t + b.sv * 2 + (b.p != null || b.is || b.e ? 1 : 0), 0) + (s.is ? (Array.isArray(s.is) ? s.is.length : 1) : 0); };
const GUN = {
  karar: { ic: "mektup", ad: () => _t("Bir karar ver"), git: "bugun", t: g => !!gordu(g, "karar") },
  insa: { ic: "cekic", ad: () => _t("Payitahtta bir yapı başlat"), git: "payitaht", s: insa, t: (g, b) => insa(g) > b },
  idman: { ic: "at", ad: () => _t("Atına idman yaptır"), git: "kusam:ahir", ok: g => atSv(g) < 10, t: g => { const s = pad(g); return s.atl[s.at].ay === monthIdx(g); } },
  kos: { ic: "yildiz", ad: () => _t("Çayırda koşuya çık"), git: "kusam:gez", t: g => pad(g).gez.ay === monthIdx(g) },
  besle: { ic: "kalp", ad: () => _t("Yoldaşını besle"), git: "kusam:yoldas", ok: g => Object.values(pad(g).yl).some(t => t.sv < 10), t: g => Object.values(pad(g).yl).some(t => t.ay === monthIdx(g)) },
  egit: { ic: "kilic", ad: () => _t("Asker eğitmeye başla"), git: "ordugah", s: g => ordugah(g).no || 0, t: (g, b) => (ordugah(g).no || 0) > b },
  vergi: { ic: "kese", ad: () => _t("Hazineye uğra"), git: "s-hazine", t: g => !!gordu(g, "hazine") },
  harem: { ic: "lale", ad: () => _t("Ailene uğra"), git: "s-harem", t: g => !!gordu(g, "harem") },
  divan: { ic: "divan", ad: () => _t("Paşalarınla görüş"), git: "s-divan", t: g => !!gordu(g, "divan") },
  halk: { ic: "terazi", ad: () => _t("Halkın derdine bak"), git: "s-halk", t: g => !!gordu(g, "halk") },
  harita: { ic: "harita", ad: () => _t("Haritada hududa göz at"), git: "harita", t: g => !!gordu(g, "harita") },
};
const gordu = (g, k) => men(g).gor[k] === monthIdx(g);
// oyuncunun yaptığı işler buraya düşer (sarayrehber.js rehberGor'dan)
export function menzilGor(g, ad) { if (!g || !g.court || g.player !== "osm") return; const k = { finance: "hazine", "s-harita": "harita" }[ad] || String(ad).replace(/^s-/, ""); if (/^(karar|hazine|harem|divan|halk|harita|dava)$/.test(k)) men(g).gor[k] = monthIdx(g); }
GOREN.push(menzilGor);
export const SANDIK = [{ n: 1, ad: () => _t("Tunç sandık"), r: "#b5763a" }, { n: 3, ad: () => _t("Gümüş sandık"), r: "#b9c4cc" }, { n: 4, ad: () => _t("Altın sandık"), r: "#e8b848" }];
const AGIR = ["insa", "egit", "idman", "besle", "kos"], HAFIF = ["vergi", "harem", "divan", "halk", "harita"];
export function gunluk(g) {
  const m = men(g), ay = monthIdx(g); if (m.gun && m.gun.ay === ay) return m.gun;
  if (m.gun) for (let i = 0; i < 3; i++) if (!m.gun.al[i] && m.gun.top >= SANDIK[i].n) { ode(g, sandikIc(g, i, m.gun.ay)); m.gun.al[i] = 1; m.gun.ken = 1; }   // açılmayan sandık kaybolmaz, hazineye girer
  const uy = L => L.filter(k => !GUN[k].ok || GUN[k].ok(g)), don = (L, n) => Array.from({ length: n }, (_, i) => L[(ay * n + i) % L.length]).filter((x, i, a) => a.indexOf(x) === i);
  const L = ["karar", ...don(uy(AGIR), 2), ...don(uy(HAFIF), 1)], baz = {}; for (const k of L) if (GUN[k].s) baz[k] = GUN[k].s(g);
  return m.gun = { ay, L, baz, ok: {}, al: [0, 0, 0], top: 0 };
}
export function gunBak(g) { const G = gunluk(g); let yeni = null; for (const k of G.L) if (!G.ok[k] && GUN[k] && GUN[k].t(g, G.baz[k])) { G.ok[k] = 1; G.top++; puan(g, 10); yeni = GUN[k].ad(); } return yeni; }
export const gunIs = g => { const G = gunluk(g); return G.L.map(k => ({ k, ic: GUN[k].ic, ad: GUN[k].ad(), git: GUN[k].git, ok: !!G.ok[k] })); };
// ödüller hazinenin aylık artısını geçmesin: altın az, şehrin asıl aradığı kereste ve taş çok
export function sandikIc(g, i, ay = monthIdx(g)) { const k = ["demir", "zahire"], a = k[ay % 2], b = k[(ay + 1) % 2], c = a; return [{ altin: scaledCost(g, 0.7), odun: 20, [a]: 15 }, { altin: scaledCost(g, 1.3), odun: 25, tas: 25, [b]: 20 }, { altin: scaledCost(g, 2), odun: 35, tas: 35, [c]: 35, itibar: 1 }][i]; }
export const sandikHazir = (g, i) => { const G = gunluk(g); return !G.al[i] && G.top >= SANDIK[i].n; };
export function sandikAc(g, i) { if (!sandikHazir(g, i)) return null; const o = sandikIc(g, i); ode(g, o); gunluk(g).al[i] = 1; puan(g, 5); return o; }

// ---------- 85: mevsim şenlikleri. Üç ay sürer; günlük işler, sandıklar ve halka dağıtılan ikram şenliği büyütür.
export const SENLIK = {
  bahar: { ad: () => _t("Bahar Şenliği"), soz: () => _t("Erguvanlar açtı. Halk çayıra, kırlara iniyor."), hat: () => _t("Mine lale"), ne: () => _t("Her yıl halkın huzuru artar."), r: "#d8688a", ic: "lale" },
  yaz: { ad: () => _t("Donanma Alayı"), soz: () => _t("Kadırgalar kandillerle süslendi, Haliç ışıl ışıl."), hat: () => _t("Altın çapa"), ne: () => _t("Her yıl itibarın artar."), r: "#2f8f9f", ic: "gemi" },
  guz: { ad: () => _t("Hasat Şenliği"), soz: () => _t("Harman kalktı. Kazanlar meydana kuruldu."), hat: () => _t("Gümüş başak"), ne: () => _t("Her yıl ambara zahire girer."), r: "#d98a2b", ic: "basak" },
  kis: { ad: () => _t("Helva Geceleri"), soz: () => _t("Dışarıda kar var, içeride ateş, helva ve hikâye."), hat: () => _t("Sedef kandil"), ne: () => _t("Her yıl düzen artar."), r: "#6f8fc0", ic: "mum" },
};
export const PAY = [30, 70, 120];
const mevsimId = g => { const k = seasonOf(g.m).id; return SENLIK[k] ? k : "yaz"; }, kalanAy = m => 3 - (m + 1) % 12 % 3;
export function senlik(g) { const m = men(g), k = mevsimId(g), y = g.y + (g.m === 11 ? 1 : 0), no = k + y; if (m.sen.no !== no) { if (m.sen.no) for (let i = 0; i < 3; i++) if (!m.sen.al[i] && m.sen.p >= PAY[i]) payVer(g, i, m.sen.k); m.sen = { no, k, p: 0, al: [0, 0, 0], ik: -1 }; } return { ...m.sen, kalan: kalanAy(g.m), S: SENLIK[k] }; }
function puan(g, n) { senlik(g); men(g).sen.p += n; }
export const payOdul = (g, i) => [{ altin: scaledCost(g, 2), odun: 50, zahire: 40 }, { altin: scaledCost(g, 3), odun: 80, tas: 80, halk: 1 }, { altin: scaledCost(g, 5), tas: 100, itibar: 3, halk: 2 }][i];
function payVer(g, i, k) { const o = payOdul(g, i), m = men(g); ode(g, o); m.sen.al[i] = 1; let hat = 0; if (i === 2 && !m.hat[k]) { m.hat[k] = monthIdx(g); hat = 1; } return { o, hat }; }
export const payHazir = (g, i) => { const s = senlik(g); return !s.al[i] && s.p >= PAY[i]; };
export function payAl(g, i) { return payHazir(g, i) ? payVer(g, i, men(g).sen.k) : null; }
export const ikramB = g => ({ altin: scaledCost(g, 3), zahire: 20 });
export function ikram(g) { const s = senlik(g), B = ikramB(g), c = g.c[g.player], k = sehir(g).kay; if (s.ik === monthIdx(g)) return _t("Bu ay ikram dağıtıldı."); if (c.gold < B.altin || k.zahire < B.zahire) return _t("Kaynak yetmiyor."); c.gold -= B.altin; k.zahire -= B.zahire; men(g).sen.ik = monthIdx(g); puan(g, 15); c.unrest = Math.max(0, c.unrest - 0.005); return ""; }

// ---------- 87: zafer alayı. Kazanılan meydan, deniz savaşı ve fetih burada bekler; zorla açılmaz.
export const TUR = { meydan: [() => _t("Meydan zaferi"), "kilic"], deniz: [() => _t("Deniz zaferi"), "gemi"], fetih: [() => _t("Fetih"), "bayrak"] };
export const zaferAd = z => `${z.t === "deniz" && !PROV[z.p] ? _t("Açık deniz") : (PROV[z.p] || { name: z.p }).name}`;
export const zaferOdul = (g, z) => ({ altin: scaledCost(g, z.t === "fetih" ? 30 : 14 + Math.min(14, Math.round(z.n / 2500))), itibar: z.t === "fetih" ? 4 : 2, halk: z.t === "fetih" ? 2 : 1 });
export const zaferBek = g => men(g).zaf.filter(z => !z.al);
export function zaferAl(g, id) { const z = men(g).zaf.find(x => x.id === id); if (!z || z.al) return null; const o = zaferOdul(g, z); ode(g, o); z.al = 1; puan(g, 20); return o; }
function zaferYaz(g, res) {
  const m = men(g), ay = monthIdx(g), pl = g.player, ek = (t, p, n, d) => { if (m.zaf.some(z => z.t === t && z.p === p && z.ay === ay)) return; m.zno = (m.zno || 0) + 1; m.zaf.unshift({ id: m.zno, t, p, n: Math.round(n), d, ay, al: 0 }); };
  for (const b of res.battles || []) { const q = b.win === "A" ? [b.A, b.B] : [b.B, b.A]; if (!q[0] || q[0].o !== pl || !q[1]) continue; if (b.kind === "naval") ek("deniz", b.p, q[1].n0, q[1].o); else if (b.kind === "land" && q[1].n0 >= 2500) ek("meydan", b.p, q[1].n0, q[1].o); }
  for (const c of res.conquests || []) if (c.to === pl) ek("fetih", c.p, 0, c.from);
  while (m.zaf.length > 6) { let i = m.zaf.length - 1; while (i > 0 && !m.zaf[i].al) i--; if (!m.zaf[i].al) { ode(g, zaferOdul(g, m.zaf[m.zaf.length - 1])); i = m.zaf.length - 1; } m.zaf.splice(i, 1); }
}
export const zaferSoz = z => z.d && COUNTRIES[z.d] ? COUNTRIES[z.d].short : "";

// ---------- 83: tek görev satırı ve 86: düğmelerdeki sayılar
// Sıra: alınacak bölüm ödülü, bölümün ilk eksik hedefi. Rehber adımı hedefse rehberin sıradaki adımı yazılır (ad dışarıdan gelir).
export function satir(g, rehberAd) {
  if (bolumHazir(g)) return { ic: "hediye", ad: _t("Bölüm ödülün hazır"), git: "menzil:bolum", hazir: 1 };
  const b = bolumu(g); if (!b) { const s = gunIs(g).find(x => !x.ok); return s ? { ic: s.ic, ad: s.ad, git: s.git } : { ic: "sandik", ad: _t("Günün işleri tamam"), git: "menzil:gun" }; }
  const h = hedefler(g, b).find(x => !x.ok); return h.git === "rehber" && rehberAd ? { ic: h.ic, ad: rehberAd, git: "rehber", v: h.v, n: h.n } : { ic: h.ic, ad: h.ad, git: h.git, v: h.v, n: h.n };
}
export function sayilar(g) { const s = senlik(g); return { bolum: bolumHazir(g) ? 1 : 0, gun: [0, 1, 2].filter(i => sandikHazir(g, i)).length, senlik: [0, 1, 2].filter(i => !s.al[i] && s.p >= PAY[i]).length, zafer: zaferBek(g).length }; }

export function menzilAy(g, res) {
  if (!g.court || g.player !== "osm") return; senlik(g); gunluk(g); zaferYaz(g, res); const m = men(g), c = g.c[g.player];
  if (g.m === 0) { if (m.hat.bahar) c.unrest = Math.max(0, c.unrest - 0.02); if (m.hat.yaz) c.pres += 3; if (m.hat.guz) sehir(g).kay.zahire += 120; if (m.hat.kis && g.court.nizam != null) g.court.nizam = Math.min(100, g.court.nizam + 3); }
}
