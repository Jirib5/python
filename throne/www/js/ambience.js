// Ortam sesi (1.79): bulunulan yere, saate, mevsime ve havaya göre katmanlı arka plan. Sürekli dokular (su, rüzgâr, yağmur,
// ocak, kalabalık) ve ara sıra duyulan olaylar (kuş, martı, at, çekiç, damla, satıcı…) doku.js'ten gelir; içeride dışarının
// sesi boğuk duyulur. Biri konuşurken arka plan kendiliğinden kısılır (miks.js).
import { audioCore, settings } from "./audio.js";
import { cal, dongu, caldir } from "./seslendir.js";
import { miksYer } from "./miks.js";
import { sesUret } from "./sesuret.js";
import { taksim } from "./calgi.js";
import { isEN } from "./i18n.js";

let key = "", yer_ = "", D_ = new Map(), T_ = [], M_ = null;
const r_ = (a, b) => a + Math.random() * (b - a);
const AC = ["bahce", "avlu", "talim", "okmeydani", "harita", "baslik", "taht", "taht_harita", "koru", "cayir", "meydan", "mahya", "kusatma", "ordugah", "gokte", "damlar", "bogaz", "gemi", "kir", "yangin"];

// çarşıdaki satıcılar kendi sesleriyle bağırır; [söz, ezgi: yarım ses ve süre]
const SATICI = [
  ["Taze ekmek! Sıcak ekmek!", "Fresh bread! Hot bread!"], ["Şerbet, buz gibi şerbet!", "Sherbet! Ice cold sherbet!"], ["İpek var, kadife var!", "Silk here! Fine velvet!"],
  ["Yol verin! Yol verin!", "Make way! Make way!"], ["Tatlı kavun, bal kavun!", "Sweet melons! Honey melons!"], ["Baharat geldi, Mısır'dan geldi!", "Spices! Straight from Egypt!"],
];
function satici() {
  const [t, e] = SATICI[Math.floor(Math.random() * SATICI.length)], kadin = Math.random() < .12; let r = null;
  try { r = sesUret(isEN ? e : t, { f0: kadin ? 235 : r_(135, 185), boy: kadin ? 1.13 : r_(.94, 1.03), cizi: .25, hiz: .82, oynak: 1.9, parlak: .95 }, { en: isEN, duygu: "neseli", enCok: 4 }); } catch (_) { r = null; }
  if (r) caldir(r.d, r.sr, { v: 1.6, yan: r_(-.9, .9), uzak: r_(.35, .62), kanal: "ortam" });
}

// yere göre ne çalar: don = dönen dokular, ol = ara sıra gelenler [ses, en az sn, en çok sn, seçenek]
export function plan(y, m, mo, wx) {
  const gun = m >= 330 && m < 1170, gece = m < 300 || m >= 1230, safak = m >= 285 && m < 440, sicak = mo >= 5 && mo <= 9, soguk = mo >= 11 || mo <= 3, bahar = mo >= 4 && mo <= 6;
  const yag = wx === "yagmur", kar = wx === "kar", ruz = wx === "ruzgar", acik = AC.includes(y) || y.startsWith("sehir_"), don = [], ol = [];
  const D = (ad, v, o = {}) => don.push([ad, v, o]), O = (ad, a, b, o = {}) => ol.push([ad, a, b, o]);
  if (acik) {
    if (yag) { D("yagmur", .8); D("yel", .14); O("gok", 26, 80, { uzak: .55, v: .9 }); } else if (ruz) { D("yel", .6); D("yaprak", .42); } else if (kar) D("yel", .38, { alcak: 900 }); else D("yel", .2);
    if (gun && !yag) { O("serce", 3, 9, { uzak: .22 }); O("marti", 12, 36, { uzak: .55 }); if (soguk) O("karga", 11, 32, { uzak: .4 }); else O("kumru", 10, 26, { uzak: .3 }); }
    if (safak && !yag) { O("horoz", 12, 32, { uzak: .62 }); O("ispinoz", 4, 10, { uzak: .3 }); }
    if (gece) { if (sicak && !yag) D("circir", .24); O("baykus", 16, 44, { uzak: .4 }); O("kopek", 20, 60, { uzak: .78 }); }
  } else if (!["mahzen", "hazine", "dehliz", "sarnic", "lagim"].includes(y)) {   // yerin altına dışarının sesi inmez
    if (yag) D("yagmur", .42, { alcak: 900 }); else if (ruz || kar) D("yel", .34, { alcak: 520 });
    if (gun && !yag) O("serce", 8, 22, { uzak: .62 }); if (safak && !yag) O("horoz", 22, 60, { uzak: .85 });
    if (gece) { if (sicak) D("circir", .06, { alcak: 5200 }); O("kopek", 36, 90, { uzak: .92 }); O("baykus", 36, 90, { uzak: .78 }); }
    D("sessiz", .055);   // odanın kendi sessizliği
    if (soguk && ["oda", "anne", "ders", "kutuphane", "baba", "sifahane", "yemek"].includes(y)) D("ates", .34);
  }
  switch (y) {
    case "bahce": D("su", .45); if (gun && !yag) { D("yaprak", .16); O("serce", 2, 6); O("ispinoz", 6, 15); O("bulbul", bahar ? 8 : 24, bahar ? 20 : 60, { uzak: .1 }); } else if (gece && bahar && !yag) O("bulbul", 9, 24, { uzak: .3 }); break;
    case "avlu": O("guvercin", 6, 16, { uzak: .2 }); if (gun) { D("kalabalik", .26, { alcak: 1100 }); O("toynak", 14, 32, { uzak: .45 }); O("cekic", 18, 45, { uzak: .74 }); } break;
    case "talim": case "okmeydani": if (gun) { O("clang", 5, 13, { uzak: .6 }); O("bow", 7, 18, { uzak: .4 }); O("kisneme", 30, 70, { uzak: .6 }); } break;
    case "ahir": O("soluma", 3, 9, { v: 1.5 }); O("toynak", 2.5, 7, { v: 1.5 }); O("saman", 4, 10, { v: 1.5 }); O("kisneme", 16, 44, { uzak: .15 }); break;
    case "hamam": D("kurna", .5); O("damla", .8, 2.8); O("tabak", 9, 24, { uzak: .3, hiz: .62 }); break;
    case "mutfak": if (m >= 300 && m < 1260) { D("ates", .5); D("kaynar", .3); D("kalabalik", .13, { alcak: 1200 }); O("bicak", 6, 15); O("tabak", 4, 12); O("havan", 16, 36, { uzak: .3 }); } else D("ates", .22); break;
    case "sifahane": D("su", .22); O("havan", 16, 38, { uzak: .35 }); break;
    case "kutuphane": O("page", 8, 20, { v: 1.2 }); O("kalem", 9, 22, { v: 1.2 }); break;
    case "ders": O("kalem", 4, 11, { v: 1.3 }); O("page", 10, 24, { v: 1.2 }); break;
    case "oda": O("gicirti", 50, 130, { uzak: .5, v: .6 }); break;
    case "anne": O("kedi", 36, 110, { uzak: .15, v: .7 }); break;
    case "yemek": D("kalabalik", .26, { alcak: 1600 }); O("tabak", 2, 7); break;
    case "karagoz": D("kalabalik", .22, { alcak: 2200 }); break;
    case "dehliz": D("yel", .14, { yuksek: 420, alcak: 1800 }); D("su", .13, { yuksek: 500 }); O("damla", .8, 3, { uzak: .2, v: 1.4 }); O("damla", 4, 11, { uzak: .7, v: 1.6 }); O("gicirti", 24, 70, { uzak: .85 }); break;   // kale altı: su damlar, taşların arasından hava eser
    case "gozlemevi": D("yel", .3); break;
    case "mahzen": case "hazine": D("sessiz", .14); O("damla", 3, 9, { uzak: .25 }); break;
    case "sehir_carsi": if (m >= 420 && m < 1110) { D("kalabalik", .85); O("satici", 6, 15); O("cekic", 4, 11, { uzak: .42 }); O("tabak", 8, 20, { uzak: .3 }); O("toynak", 9, 22, { uzak: .3 }); } break;
    case "sehir_cami": D("su", .4); O("guvercin", 4, 11); O("kumru", 8, 18); if (gun) D("kalabalik", .18, { alcak: 1100 }); break;
    case "sehir_han": D("kalabalik", .4, { alcak: 2600 }); O("can", 8, 20, { uzak: .3 }); O("soluma", 9, 20); O("kisneme", 24, 60, { uzak: .3 }); O("tabak", 9, 20, { uzak: .3 }); break;
    case "sehir_sokak": D("yel", .36, { alcak: 1500 }); O("kopek", 9, 26, { uzak: .5 }); O("baykus", 8, 22, { uzak: .3 }); O("kapikapan", 20, 50, { uzak: .8 }); break;   // gece vakti Kütahya sokakları
    // tam ekran sahneler
    case "koru": D("yaprak", .3); D("su", .14, { alcak: 2400 }); O("ispinoz", 4, 12, { uzak: .2 }); O("karga", 12, 30, { uzak: .5 }); O("kopek", 9, 24, { uzak: .55 }); O("kisneme", 26, 60, { uzak: .6 }); break;   // av: orman eteği, dere kenarı
    case "cayir": D("kalabalik", .42, { alcak: 2200 }); O("kisneme", 7, 18, { uzak: .35 }); O("toynak", 6, 15, { uzak: .4 }); break;   // koşu ve cirit: çayırın kenarında seyirciler
    case "golge": O("gicirti", 10, 28, { uzak: .5 }); O("baykus", 14, 36, { uzak: .6 }); break;   // herkes uykuda, saray karanlık
    case "huzur": D("su", .13, { alcak: 1500 }); O("guvercin", 12, 30, { uzak: .5 }); O("gicirti", 36, 80, { uzak: .6 }); break;   // padişahın önü: çeşme fısıltısı, sessiz divanhane
    case "sarnic": D("su", .24, { yuksek: 300, alcak: 4200 }); O("damla", .7, 2.4, { uzak: .25, v: 1.4 }); O("damla", 3, 8, { uzak: .75, v: 1.5 }); break;   // Yerebatan
    case "meydan": D("kalabalik", .46, { alcak: 2600 }); O("kopek", 9, 24, { uzak: .6 }); O("karga", 8, 20, { uzak: .4 }); break;
    case "mahya": D("kalabalik", .3, { alcak: 1700 }); D("deniz", .16); O("satici", 14, 30); break;   // Ramazan gecesi, Süleymaniye önü
    case "kusatma": D("kalabalik", .34, { alcak: 1100 }); D("ates", .2); O("clang", 4, 11, { uzak: .7 }); O("kisneme", 10, 28, { uzak: .6 }); O("top", 10, 26, { uzak: .92, v: .6 }); break;
    case "ordugah": D("kalabalik", .2, { alcak: 1000 }); D("ates", .26); O("kisneme", 12, 34, { uzak: .5 }); O("soluma", 8, 20, { uzak: .4 }); if (gun) O("cekic", 8, 22, { uzak: .6 }); break;
    case "gokte": D("yel", .4); D("deniz", .2); O("marti", 4, 12, { uzak: .3 }); break;   // Galata'dan uçuş
    case "damlar": D("yel", .16); D("kalabalik", .3, { alcak: 1000 }); O("kopek", 5, 14, { uzak: .5 }); O("clang", 6, 16, { uzak: .7 }); break;   // aşağıda isyan, sen kubbelerin üstünde
    case "bogaz": D("yel", .3, { alcak: 1500 }); O("uluma", 7, 19, { uzak: .5 }); break;   // dağ geçidi, peşinde kurtlar
    case "kir": O("ispinoz", 5, 13, { uzak: .3 }); O("karga", 10, 26, { uzak: .5 }); break;   // şahin uçan ova
    case "gemi": D("deniz", .4); O("gicirti", 3, 9, { uzak: .15 }); O("marti", 5, 14, { uzak: .3 }); break;   // kadırganın güvertesi
    case "lagim": D("sessiz", .14); O("damla", 4, 11, { uzak: .3 }); O("cekic", 6, 15, { uzak: .75 }); O("top", 11, 28, { uzak: .9 }); break;   // surun altı
    case "yangin": D("ates", .5); D("kalabalik", .4, { alcak: 2200 }); O("kopek", 7, 18, { uzak: .5 }); break;
    case "baslik": D("deniz", .19); break;
    case "taht": O("guvercin", 7, 18, { uzak: .2 }); if (gun) D("kalabalik", .1, { alcak: 900 }); break;
    case "taht_harita": D("deniz", .34); break;
  }
  // şifahanede hastalara ney dinletilir; ana menüde ut, saltanat sarayında kanun uzaktan gelir
  const mz = { sifahane: ["ney", "ussak", .34], baslik: ["ut", "hicaz", .36], taht: ["kanun", "rast", .3], anne: gun ? 0 : ["ut", "ussak", .28] }[y];
  return { don, ol, mz: mz || null };
}

const every = (a, b, fn) => { const k = {}; const go = () => { if (!document.hidden) fn(); k.t = setTimeout(go, r_(a, b) * 1000); }; k.t = setTimeout(go, r_(.15, 1) * a * 1000 + 300); T_.push(k); };
// place: yerin kimliği (oda, bahce, sehir_carsi, baslik, taht…) ya da boş; m: günün dakikası; mo: ay; wx: hava kimliği; kisik: 0–1
export function ambience(place, m, mo, wx, kisik = 1) {
  if (!audioCore()) return;
  const p = place && settings.sound ? plan(place, m, mo, wx) : { don: [], ol: [], mz: null }, k = JSON.stringify([place, p, kisik]); if (k === key) return; key = k;
  if (place && place !== yer_) miksYer(place); yer_ = place || "";
  for (const z of T_) clearTimeout(z.t); T_ = [];
  // değişmeyen doku kesilmeden sürer, gürlüğü kayar
  const yeni = new Map(); for (const [ad, v, o] of p.don) { const a = ad + "|" + (o.alcak || 0), e = D_.get(a) || yeni.get(a); if (e) { e.kis(v * kisik); yeni.set(a, e); D_.delete(a); } else yeni.set(a, dongu(ad, { v: v * kisik, ...o })); }
  for (const e of D_.values()) e.dur(1.6); D_ = yeni;
  for (const [ad, a, b, o] of p.ol) every(a, b, ad === "satici" ? satici : () => cal(ad, { v: kisik, ...o, uzak: Math.min(1, (o.uzak || 0) * r_(.8, 1.25)), yan: r_(-.85, .85), kanal: "ortam", oyn: .06 }));
  const mk = p.mz ? p.mz.join() + kisik : ""; if (M_ && M_.k !== mk) { M_.dur(); M_ = null; } if (mk && !M_) { M_ = taksim(p.mz[0], p.mz[1], p.mz[2] * kisik); M_.k = mk; }
}
export const ortamYeri = () => yer_;   // şu an hangi yerin arka planı çalıyor (sınamalar bakar)
