// Padişahın kuşamı (2.82, 63–69): giydiği, taşıdığı, bindiği, yanındaki hayvan, yüzü ve çayır gezintisi. Kayıt g.court.g88.pad; ekran kusamsayfa.js.
import { _t } from "./i18n.js";
import { monthIdx, logEv, hooksR } from "./realm.js";
import "./padisah.js";   // armyMul kancası önce orada kurulur
import { d88 } from "./harita88.js";
import { sehir, enUst, yeterMi, KAY } from "./payitaht.js";
import { ATOLYE, kademe } from "./atolye.js";
export const ESV = 10, AT_SV = 10, YOL_SV = 10;

// ---- eşyalar. y: yuva, r: nadirlik 1-4, b: alma bedeli, g: 3B çizimin okuduğu tarif
export const YUVA = { bas: [() => _t("Başlık"), "tac"], kaftan: [() => _t("Kaftan"), "kaftan"], kurk: [() => _t("Kürk"), "kaftan"], sorguc: [() => _t("Sorguç"), "yildiz"], zirh: [() => _t("Zırh"), "kalkan"], kilic: [() => _t("Kılıç"), "kilic"], gurz: [() => _t("Gürz"), "cekic"], yay: [() => _t("Yay"), "ok"] };
export const GIY = ["bas", "kaftan", "kurk", "sorguc", "zirh"], SIL = ["kilic", "gurz", "yay"];
export const ESYA = [
  { id: "burma", y: "bas", r: 1, ad: () => _t("Burma sarık"), g: { bas: "sarik" } },
  { id: "kallavi", y: "bas", r: 2, b: { altin: 24 }, ad: () => _t("Mücevveze kavuk"), g: { bas: "kallavi" } },
  { id: "selimi", y: "bas", r: 3, b: { altin: 60 }, ad: () => _t("Selimî kavuk"), g: { bas: "selimi" } },
  { id: "migfer", y: "bas", r: 4, b: { altin: 110, demir: 60 }, ad: () => _t("Altın kakma miğfer"), g: { bas: "migfer" } },
  { id: "cuha", y: "kaftan", r: 1, ad: () => _t("Al çuha kaftan"), g: { renk: "#8a1f3c", desen: 0 } },
  { id: "atlas", y: "kaftan", r: 2, b: { altin: 30 }, ad: () => _t("Mavi atlas kaftan"), g: { renk: "#274f86", desen: "lale" } },
  { id: "kadife", y: "kaftan", r: 3, b: { altin: 70 }, ad: () => _t("Yeşil kadife kaftan"), g: { renk: "#1f5f4c", desen: "bulut" } },
  { id: "serenk", y: "kaftan", r: 4, b: { altin: 130 }, ad: () => _t("Çintemani kaftan"), g: { renk: "#a3262c", desen: "cinte" } },
  { id: "tilki", y: "kurk", r: 1, ad: () => _t("Tilki kürk"), g: { kurk: "#b9774a" } },
  { id: "vasak", y: "kurk", r: 2, b: { altin: 28 }, ad: () => _t("Vaşak kürk"), g: { kurk: "#cfb591" } },
  { id: "samur", y: "kurk", r: 3, b: { altin: 65 }, ad: () => _t("Samur kürk"), g: { kurk: "#3b281c" } },
  { id: "kakum", y: "kurk", r: 4, b: { altin: 120 }, ad: () => _t("Kakum kürk"), g: { kurk: "#f4efe2" } },
  { id: "turna", y: "sorguc", r: 1, ad: () => _t("Turna telli sorguç"), g: { tuy: "#f5efe0", tas: "#c8323c", n: 1 } },
  { id: "balikcil", y: "sorguc", r: 2, b: { altin: 26 }, ad: () => _t("Balıkçıl sorguç"), g: { tuy: "#2b2f3a", tas: "#3f9f98", n: 2 } },
  { id: "zumrut", y: "sorguc", r: 3, b: { altin: 75 }, ad: () => _t("Zümrüt sorguç"), g: { tuy: "#f5efe0", tas: "#1e8a5a", n: 3 } },
  { id: "elmas", y: "sorguc", r: 4, b: { altin: 140 }, ad: () => _t("Elmas sorguç"), g: { tuy: "#c8323c", tas: "#dff2fa", n: 3 } },
  { id: "deri", y: "zirh", r: 1, ad: () => _t("Deri göğüslük"), g: { zirh: 1 } },
  { id: "orme", y: "zirh", r: 2, b: { altin: 30, demir: 40 }, ad: () => _t("Örme zırh"), g: { zirh: 2 } },
  { id: "levha", y: "zirh", r: 3, b: { altin: 80, demir: 90 }, ad: () => _t("Levhalı zırh"), g: { zirh: 3 } },
  { id: "saltanat", y: "zirh", r: 4, b: { altin: 150, demir: 140 }, ad: () => _t("Saltanat zırhı"), g: { zirh: 3, altin: 1 } },
  { id: "kilic1", y: "kilic", r: 1, ad: () => _t("Çelik kılıç"), g: { kin: "#2c1a10", tas: 0 } },
  { id: "kilic2", y: "kilic", r: 2, b: { altin: 30, demir: 40 }, ad: () => _t("Şam kılıcı"), g: { kin: "#1f5a5c", tas: 1 } },
  { id: "kilic3", y: "kilic", r: 3, b: { altin: 80, demir: 80 }, ad: () => _t("Yakutlu kılıç"), g: { kin: "#8a1f3c", tas: 2 } },
  { id: "kilic4", y: "kilic", r: 4, b: { altin: 150, demir: 120 }, ad: () => _t("Ata yadigârı kılıç"), g: { kin: "#e2b04a", tas: 3 } },
  { id: "gurz1", y: "gurz", r: 1, b: { altin: 12, demir: 30 }, ad: () => _t("Demir gürz"), g: { dilim: 6, tas: 0 } },
  { id: "gurz2", y: "gurz", r: 3, b: { altin: 70, demir: 90 }, ad: () => _t("Altı dilimli gürz"), g: { dilim: 8, tas: 1 } },
  { id: "gurz3", y: "gurz", r: 4, b: { altin: 130, demir: 130 }, ad: () => _t("Altın gürz"), g: { dilim: 10, tas: 2 } },
  { id: "yay1", y: "yay", r: 1, b: { altin: 10, odun: 40 }, ad: () => _t("Talim yayı"), g: { sir: "#7a4a24", tas: 0 } },
  { id: "yay2", y: "yay", r: 3, b: { altin: 65, odun: 100 }, ad: () => _t("Menzil yayı"), g: { sir: "#1f6c67", tas: 1 } },
  { id: "yay3", y: "yay", r: 4, b: { altin: 125, odun: 160 }, ad: () => _t("Tuğralı yay"), g: { sir: "#8a1f3c", tas: 2 } },
];
export const EBY = Object.fromEntries(ESYA.map(e => [e.id, e]));
export const NAD = [() => _t("Sade"), () => _t("Değerli"), () => _t("Nadir"), () => _t("Eşsiz")], NADR = ["#8f8a7a", "#2f8f86", "#4a78c4", "#c98a24"];

// ---- atlar. h: hız, d: dayanıklılık, c: cesaret (her biri 10 üzerinden); ahir: gereken Has Ahır seviyesi
export const ATLAR = [
  { id: "rumeli", ad: () => _t("Rumeli doru"), r: 1, h: 5, d: 6, c: 5, g: { renk: "#7a4526", yele: "#1d140e", seki: 1, sakar: 1 } },
  { id: "turkmen", ad: () => _t("Türkmen altını"), r: 2, ahir: 1, b: { altin: 40, zahire: 60 }, h: 7, d: 7, c: 5, g: { renk: "#c08a3c", yele: "#3a2414", seki: 1 } },
  { id: "nogay", ad: () => _t("Nogay yağızı"), r: 2, ahir: 2, b: { altin: 55, zahire: 80 }, h: 6, d: 9, c: 6, g: { renk: "#2b2220", yele: "#120d0b", sakar: 1 } },
  { id: "cerkez", ad: () => _t("Çerkez alası"), r: 3, ahir: 3, b: { altin: 85, zahire: 120 }, h: 8, d: 7, c: 8, g: { renk: "#8f3f1e", yele: "#e2d2b0", seki: 1, sakar: 1 } },
  { id: "arap", ad: () => _t("Arap kırı"), r: 3, ahir: 4, b: { altin: 110, zahire: 150 }, h: 9, d: 8, c: 7, g: { renk: "#eee8da", yele: "#d8cfbc", seki: 0 } },
  { id: "kuheylan", ad: () => _t("Küheylan"), r: 4, ahir: 6, b: { altin: 170, zahire: 220 }, h: 10, d: 9, c: 10, g: { renk: "#3b3f4c", yele: "#e9e4d8", seki: 1, sakar: 1 } },
];
export const ABY = Object.fromEntries(ATLAR.map(a => [a.id, a]));
export const HASA = [["#a2263f", 0], ["#1f5a5c", 0], ["#274f86", 2], ["#4b2a66", 3], ["#e9dcc0", 4], ["#1d1a22", 5]];   // renk, gereken at seviyesi

// ---- yoldaşlar: her ay küçük bir fayda
export const YOLDAS = [
  { id: "kedi", ad: () => _t("Saray kedisi"), r: 1, b: { altin: 8 }, ne: n => _t`Her yıl düzen ${n} artar.`, fx: l => 2 + l },
  { id: "tazi", ad: () => _t("Tazı"), r: 2, b: { altin: 25, zahire: 40 }, ne: n => _t`Her ay ${n} yük zahire getirir.`, fx: l => 4 + l * 2 },
  { id: "sahin", ad: () => _t("Şahin"), r: 3, b: { altin: 50 }, ne: n => _t`Her yıl ${n} bin altın değerinde av getirir.`, fx: l => 8 + l * 4 },
  { id: "pars", ad: () => _t("Pars"), r: 4, b: { altin: 120, zahire: 120 }, ne: n => _t`Ordunun başındayken savaş gücün yüzde ${n} artar.`, fx: l => 1 + Math.floor(l / 2) },
];
export const YBY = Object.fromEntries(YOLDAS.map(y => [y.id, y]));

// ---- yüz
export const TENLER = ["#e3b48c", "#d09a70", "#b67c52", "#94603c"], SAKAL = ["#1c1410", "#3a2416", "#6b4a2c", "#8f3f1e", "#c9a66a", "#cfcac0"], GOZ = ["#3a2414", "#6b4a1e", "#3f6b4a", "#3f6a8c"], BOYLAR = [0, 0.25, 0.55, 0.9, 1.3];

for (const L of [ESYA, ATLAR, YOLDAS]) for (const x of L) if (x.b) x.b.altin = Math.round(x.b.altin * 0.5) * 5;   // saray işi pahalıdır

// ---- kayıt
export function pad(g) {
  const d = d88(g); if (d.pad) return d.pad; const s = { al: {}, giy: {}, at: "rumeli", atl: { rumeli: { sv: 1, xp: 0 } }, hasa: 0, yol: null, yl: {}, yuz: { ten: 1, sakal: 1, boy: 2, goz: 0, biyik: 0 }, is: null, gez: { en: 0, ay: -1, top: 0 }, yeni: [], sev: 0 };
  for (const e of ESYA) if (e.r === 1 && !e.b) { s.al[e.id] = 1; s.giy[e.y] = e.id; } s.giy.bas = "burma"; return d.pad = s;
}
export const takili = (g, y) => EBY[pad(g).giy[y]] || null;
const od = (g, B) => { const s = sehir(g); for (const k in B) if (k === "altin") g.c[g.player].gold -= B[k]; else s.kay[k] -= B[k]; };
export const eksikler = (g, B) => yeterMi(g, sehir(g), B);
const yokSoz = L => _t`Yetmiyor: ${L.map(k => k === "altin" ? _t("altın") : KAY.find(x => x[0] === k)[1]()).join(", ")}`;

// ---- eşya: al, tak, yükselt. Silahlar dökümhanede bir iki ay dövülür, sırası tektir.
export const svBedel = (e, l) => { const k = Math.round((9 + e.r * 7) * Math.pow(1.34, l - 1)); return SIL.includes(e.y) || e.y === "zirh" || e.id === "migfer" ? { altin: k, demir: Math.round(k * 0.7) } : { altin: Math.round(k * 1.4) }; };
export const svSinir = (g, e) => SIL.includes(e.y) ? Math.min(ESV, 2 + kademe(g, "firin") * 2) : ESV;
export const dovme = e => 1 + Math.floor(e.r / 2);
export function alE(g, id) { const e = EBY[id], s = pad(g); if (s.al[id]) return takE(g, id); const x = eksikler(g, e.b); if (x.length) return yokSoz(x); od(g, e.b); s.al[id] = 1; s.giy[e.y] = id; logEv(g, _t("Padişahın kuşamı"), e.ad(), "olay", [g.player]); return ""; }
export function takE(g, id) { const e = EBY[id], s = pad(g); if (!s.al[id]) return _t("Önce hazineden yaptır."); s.giy[e.y] = id; return ""; }
export function svE(g, id) {
  const e = EBY[id], s = pad(g), l = s.al[id]; if (!l) return _t("Önce hazineden yaptır."); if (l >= ESV) return _t("En yüksek seviyede."); if (l >= svSinir(g, e)) return _t`${ATOLYE.firin.n()} büyümeden daha iyisi dövülemez.`;
  if (SIL.includes(e.y) && s.is) return _t("Ustalar başka bir silah dövüyor."); const B = svBedel(e, l), x = eksikler(g, B); if (x.length) return yokSoz(x); od(g, B);
  if (SIL.includes(e.y)) { s.is = { id, b: monthIdx(g), e: monthIdx(g) + dovme(e) }; return ""; } s.al[id]++; return "";
}

// ---- at
export const ahirSv = g => enUst(sehir(g), "ahir");
export const atGuc = (a, l) => Math.round((a.h + a.d + a.c) * (1 + (l - 1) * 0.12)), atXp = l => 30 + l * 20, idmanB = l => ({ altin: 6 + l * 3, zahire: 12 + l * 6 });
export function alAt(g, id) { const a = ABY[id], s = pad(g); if (s.atl[id]) { s.at = id; return ""; } if (ahirSv(g) < (a.ahir || 0)) return _t`Payitahtta Has Ahır ${a.ahir}. seviye olmalı.`; const x = eksikler(g, a.b); if (x.length) return yokSoz(x); od(g, a.b); s.atl[id] = { sv: 1, xp: 0 }; s.at = id; return ""; }
const atKat = (g, n) => { const s = pad(g), t = s.atl[s.at]; if (t.sv >= AT_SV) return 0; t.xp += n; let u = 0; while (t.sv < AT_SV && t.xp >= atXp(t.sv)) { t.xp -= atXp(t.sv); t.sv++; u++; } if (t.sv >= AT_SV) t.xp = 0; return u; };
export function idman(g) { const s = pad(g), t = s.atl[s.at]; if (t.sv >= AT_SV) return _t("En yüksek seviyede."); if (t.ay === monthIdx(g)) return _t("Atın bu ay idmanını yaptı."); const B = idmanB(t.sv), x = eksikler(g, B); if (x.length) return yokSoz(x); od(g, B); t.ay = monthIdx(g); atKat(g, 40); return ""; }
export const hasaSec = (g, i) => { const s = pad(g); if (s.atl[s.at].sv < HASA[i][1]) return _t`Atın ${HASA[i][1]}. seviye olmalı.`; s.hasa = i; return ""; };

// ---- yoldaş
export const besB = (y, l) => ({ altin: 3 + y.r * l * 2, zahire: 6 + y.r * 4 + l * 2 });
export function alYol(g, id) { const y = YBY[id], s = pad(g); if (!s.yl[id]) { const x = eksikler(g, y.b); if (x.length) return yokSoz(x); od(g, y.b); s.yl[id] = { sv: 1, sev: 0 }; } s.yol = s.yol === id && s.yl[id] ? null : id; return ""; }
export function besle(g, id) { const y = YBY[id], s = pad(g), t = s.yl[id]; if (!t) return _t("Önce yanına al."); if (t.sv >= YOL_SV) return _t("En yüksek seviyede."); if (t.ay === monthIdx(g)) return _t("Bu ay karnı tok."); const B = besB(y, t.sv), x = eksikler(g, B); if (x.length) return yokSoz(x); od(g, B); t.ay = monthIdx(g); t.sev += 50; if (t.sev >= 100) { t.sev = 0; t.sv++; } return ""; }

// ---- güç. heybet: itibar getirir; savaş: padişahın başında durduğu orduyu güçlendirir
export const eGuc = (e, l) => Math.round(e.r * 10 * (1 + (l - 1) * 0.2));
export function padGuc(g) {
  const s = pad(g), P = { giy: 0, silah: 0, at: 0, yol: 0 }; for (const y in s.giy) { const e = EBY[s.giy[y]]; if (e) P[SIL.includes(y) ? "silah" : "giy"] += eGuc(e, s.al[e.id] || 1); }
  P.at = atGuc(ABY[s.at], s.atl[s.at].sv) * 2; if (s.yol) P.yol = YBY[s.yol].r * 8 + s.yl[s.yol].sv * 4; return { ...P, top: P.giy + P.silah + P.at + P.yol };
}
// yüzde: kuşam tamken en çok yüzde yirmi
export const savasYuz = g => { const s = pad(g), P = padGuc(g), z = takili(g, "zirh"); return Math.min(20, Math.round((P.silah + P.at + (z ? eGuc(z, s.al[z.id] || 1) : 0)) / 30) + (s.yol === "pars" ? YBY.pars.fx(s.yl.pars.sv) : 0)); };
export const itibarYil = g => Math.max(1, Math.round(padGuc(g).giy / 40));
export const RUTBE = [[0, () => _t("Genç hükümdar")], [150, () => _t("Cülus sahibi")], [320, () => _t("Heybetli sultan")], [560, () => _t("Cihangir")], [850, () => _t("Cihan padişahı")]];
export const rutbe = t => { let i = 0; while (RUTBE[i + 1] && t >= RUTBE[i + 1][0]) i++; return i; };

// ---- gezinti: çayırda altın halkalar
export const GEZ = { sure: 45, halka: 12 };
export function gezBitir(g, n, bes) {
  const s = pad(g), ay = monthIdx(g), ilk = s.gez.ay !== ay, R = { n, ilk, rekor: n > s.gez.en, altin: 0, pres: 0, sv: 0 }; s.gez.en = Math.max(s.gez.en, n); s.gez.top += n;
  if (ilk && n > 0) { s.gez.ay = ay; R.altin = Math.round(n * 0.8) + (bes || 0); R.pres = n >= GEZ.halka ? 1 : 0; g.c[g.player].gold += R.altin; g.c[g.player].pres += R.pres; R.sv = atKat(g, n * 4); } return R;
}

// ---- 3B sahnelerin okuduğu görünüş
export function padGor(g) {
  if (!g || !g.court || g.player !== "osm") return null; const s = pad(g), e = y => (EBY[s.giy[y]] || { g: {} }).g, l = y => s.al[s.giy[y]] || 1, Y = s.yuz;
  return { bas: e("bas").bas || "kallavi", renk: e("kaftan").renk || "#8a1f3c", desen: e("kaftan").desen || 0, ksv: l("kaftan"), kurk: e("kurk").kurk, sor: { ...e("sorguc"), sv: l("sorguc") }, zirh: e("zirh").zirh || 0, zal: e("zirh").altin || 0, kil: s.giy.kilic ? { ...e("kilic"), sv: l("kilic") } : null, gurz: s.giy.gurz ? { ...e("gurz"), sv: l("gurz") } : null, yay: s.giy.yay ? { ...e("yay"), sv: l("yay") } : null, ten: TENLER[Y.ten], sakal: SAKAL[Y.sakal], boy: BOYLAR[Y.boy], goz: GOZ[Y.goz], biyik: Y.biyik, at: { ...ABY[s.at].g, hasa: HASA[s.hasa][0], zirh: s.atl[s.at].sv >= 6 ? 2 : 1 }, yol: s.yol };
}
export const kusamNokta = g => { const s = pad(g), ay = monthIdx(g), t = s.atl[s.at]; return { yuz: !s.gor, ahir: t.sv < AT_SV && t.ay !== ay && !eksikler(g, idmanB(t.sv)).length, yoldas: !!(s.yol && s.yl[s.yol].sv < YOL_SV && s.yl[s.yol].ay !== ay && !eksikler(g, besB(YBY[s.yol], s.yl[s.yol].sv)).length), gez: s.gez.ay !== ay }; };

// ---- her ay
export function kusamAy(g) {
  if (!g.court || g.player !== "osm") return; const s = pad(g), t = monthIdx(g), c = g.c[g.player];
  if (s.is && t >= s.is.e) { const id = s.is.id; s.is = null; if (s.al[id] < ESV) s.al[id]++; s.yeni.push(id); logEv(g, _t("Silah hazır"), EBY[id].ad(), "olay", [g.player]); }
  s.sev = (s.sev || 0) + itibarYil(g) / 12; if (s.sev >= 1) { const n = Math.floor(s.sev); c.pres += n; s.sev -= n; } if (s.yol && s.yl[s.yol]) { const n = YBY[s.yol].fx(s.yl[s.yol].sv); if (s.yol === "kedi" && g.court.nizam != null) g.court.nizam = Math.min(100, g.court.nizam + n / 12); else if (s.yol === "tazi") sehir(g).kay.zahire += n; else if (s.yol === "sahin") c.gold += n / 12; }
}
// padişahın başında durduğu ordu
const eski = hooksR.armyMul; hooksR.armyMul = (g, a) => (eski ? eski(g, a) : 1) * (a.gen === "sultan" && a.o === "osm" && g.court && g.court.g88 && g.court.g88.pad ? 1 + savasYuz(g) / 100 : 1);
