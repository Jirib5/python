// Padişahlıkta her sayfanın kendi arka planı (2.3.1). Önceden bütün sayfalarda aynı güvercin sesi ve kanun çalıyordu; şimdi resimde
// ne varsa kulakta o var: tersanede deniz, çekiç ve martı, tophanede ocak ve örs, ambarda deve çanı, kışlada kazan ve talim.
// Mevsim de duyulur: kışın kar yeli, güzün esinti ve yaprak, yazın böcek. ambience.js `plan` içinden, main.js yer sorarken çağırır.
import { ensurePad } from "./padisah.js";
import { havaBul } from "./sahnehava.js";

const SAYFA = { bugun: "taht", gorev: "taht", saray: "taht", devlet: "taht", imar: "t_yapi", harem: "t_harem", hazine: "t_kasa", ocak: "t_kisla", ordu: "t_kisla", divan: "t_divan", ist: "t_gizli",
  ambar: "t_ambar", vaka: "t_kitap", kazi: "t_yapi", kul: "t_yapi", eser: "t_yapi", arz: "t_kitap", elci: "t_elci", halk: "t_halk", enderun: "t_mektep", tersane: "t_tersane", eyalet: "t_vali", taraf: "t_divan", tophane: "t_tophane", otag: "t_cadir" };
export const TAHT_ACIK = ["t_yapi", "t_kisla", "t_ambar", "t_elci", "t_halk", "t_mektep", "t_tersane"];   // açık havadakiler: kuş, rüzgâr, yağış doğrudan duyulur
export const TAHT_YANKI = { t_yapi: "acik", t_harem: "oda", t_kasa: "mahzen", t_kisla: "avlu", t_divan: "kubbe", t_gizli: "oda", t_ambar: "avlu", t_elci: "avlu", t_halk: "avlu", t_mektep: "avlu", t_tersane: "acik", t_vali: "salon", t_tophane: "mahzen", t_cadir: "oda", t_kitap: "oda", t_deniz: "acik" };
export const TAHT_MUSIKI = { t_harem: ["ut", "ussak", .28] };

// divan sahnesinin arka planı kulakta da olsun: sokakta kalabalık, limanda deniz, ordugâhta ateş ve atlar; yağmur ve kar da duyulur
const SAHNE = { divan: ["t_divan"], harem: ["t_harem"], sehir: ["t_halk"], sokakgece: ["sehir_sokak", 1400], sefer: ["ordugah"], liman: ["t_tersane"], gece: ["t_gizli", 1380], tabut: ["sehir_cami", 720, "kar"], kardes: ["t_gizli", 1380], kuyruk: ["damlar", 1380] };
// hangi sayfadayız → ambience'ın istediği sıra: yer, günün dakikası, ay, hava, kısıklık
export function tahtYeri({ g, sahne, sek, oyun, savas, dk = 720 }, harita) {
  const q = sahne && SAHNE[sahne.bg]; if (q && g) return [q[0], q[1] || 720, g.m + 1, q[2] || havaBul(sahne, g) || (g.m === 11 || g.m <= 1 ? "kar" : "acik"), .85];
  if (savas) return [savas === "naval" ? "t_deniz" : "kusatma", 720, 5, "acik", 1];
  if (!oyun || !g || harita) return ["taht_harita", 720, 5, "acik", .8];   // film ve harita: deniz
  let y = SAYFA[sek] || "taht"; const S = y === "t_cadir" && ensurePad(g).sefer, k = S && g.siege && g.siege[S.p];
  if (S) y = k && k.by === g.player ? "kusatma" : "ordugah";   // sefere çıkınca çadırın yerini yol ve ordugâh alır
  return [y, y === "t_gizli" ? 1380 : dk, g.m + 1, g.m === 11 || g.m <= 1 ? "kar" : g.m >= 8 ? "ruzgar" : "acik", .8];
}

// D: dönen doku (ad, güç, süzgeç) · O: ara sıra gelen ses (ad, en az sn, en çok sn, seçenek)
export function tahtPlan(y, D, O, { soguk, gun }) {
  const k = gun ? 1 : .45, is = (...a) => { if (gun) O(...a); };   // akşam olunca iş paydos eder, kalabalık dağılır
  switch (y) {
    case "t_yapi": D("kalabalik", .2 * k, { alcak: 1100 }); is("cekic", 2.5, 8, { uzak: .32 }); is("gicirti", 9, 26, { uzak: .45 }); O("toynak", 12, 32, { uzak: .45 }); O("kopek", 26, 70, { uzak: .7 }); break;   // kurulan mahalle
    case "t_harem": if (soguk) D("ates", .28); O("kedi", 24, 80, { uzak: .15, v: .7 }); O("tabak", 12, 32, { uzak: .4 }); break;
    case "t_kasa": D("sessiz", .18); O("kalem", 4, 11, { uzak: .1 }); O("coin", 8, 22, { uzak: .55, v: .5 }); O("page", 11, 28, { uzak: .15 }); break;   // kâtip yazar, uzakta akçe sayılır
    case "t_kisla": D("kalabalik", .3 * k, { alcak: 1400 }); D("ates", .2); D("kaynar", .13); is("clang", 6, 16, { uzak: .55 }); O("kisneme", 26, 66, { uzak: .6 }); break;   // kazan kaynar, meydanda talim var
    case "t_divan": D("kalabalik", .15, { alcak: 1000 }); O("kalem", 5, 14, { uzak: .25 }); O("page", 9, 22, { uzak: .25 }); O("guvercin", 18, 46, { uzak: .6 }); break;   // kubbenin altında fısıltı
    case "t_gizli": D("ates", .17); D("yel", .12, { alcak: 700 }); O("gicirti", 16, 46, { uzak: .55 }); O("kalem", 9, 24, { uzak: .15 }); break;   // gece, tek mum
    case "t_ambar": D("deniz", .15); D("kalabalik", .1 * k, { alcak: 1000 }); O("can", 7, 18, { uzak: .3 }); O("toynak", 11, 28, { uzak: .4 }); break;   // iskele başı, deve çanı
    case "t_elci": D("kalabalik", .14 * k, { alcak: 1000 }); O("toynak", 5, 14, { uzak: .3 }); O("guvercin", 8, 20, { uzak: .3 }); O("kapikapan", 20, 52, { uzak: .65 }); O("kisneme", 22, 56, { uzak: .45 }); break;
    case "t_halk": D("kalabalik", .4 * k, { alcak: 2200 }); O("guvercin", 7, 18, { uzak: .2 }); is("cekic", 15, 38, { uzak: .72 }); O("kopek", 20, 50, { uzak: .6 }); break;
    case "t_mektep": if (!soguk) D("su", .2); D("kalabalik", .08 * k, { alcak: 900 }); O("page", 6, 16, { v: 1.1 }); O("kalem", 5, 13, { v: 1.1 }); is("clang", 13, 32, { uzak: .7 }); break;   // havuzlu avlu, oğlanlar derste
    case "t_tersane": D("deniz", .36); D("kalabalik", .1 * k, { alcak: 1100 }); is("cekic", 2.4, 8, { uzak: .28 }); O("gicirti", 5, 14, { uzak: .25 }); O("marti", 5, 15, { uzak: .3 }); O("kurek", 10, 26, { uzak: .4 }); break;
    case "t_vali": D("sessiz", .08); O("page", 6, 16, { v: 1.1 }); O("kalem", 6, 16, { v: 1.1 }); O("can", 16, 40, { uzak: .72 }); O("toynak", 16, 42, { uzak: .75 }); break;   // haritanın başında, uzaktan kervan geçer
    case "t_tophane": D("ates", .5); D("kaynar", .12); is("cekic", 2.4, 7, { uzak: .15 }); O("gicirti", 12, 30, { uzak: .4 }); is("top", 30, 80, { uzak: .95, v: .5 }); break;   // ocak, örs, uzakta deneme atışı
    case "t_cadir": D("yel", .2, { alcak: 900 }); D("kalabalik", .18, { alcak: 900 }); O("page", 8, 20); O("kisneme", 12, 34, { uzak: .5 }); O("toynak", 11, 28, { uzak: .5 }); break;
    case "t_kitap": D("ates", .16); O("page", 7, 18, { v: 1.1 }); O("kalem", 4, 11, { v: 1.2 }); break;   // vakanüvis yazar
    case "t_deniz": D("deniz", .5); D("ates", .16); O("gicirti", 3, 9, { uzak: .2 }); O("kurek", 4, 11, { uzak: .3 }); O("top", 5, 14, { uzak: .8, v: .7 }); break;   // deniz savaşı
  }
}
