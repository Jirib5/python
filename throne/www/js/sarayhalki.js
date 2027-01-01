// Saray halkı (2.68): sarayda kim yaşar, ne iş yapar. Avlularda gerçekten bu insanlar dolaşır (avlu.js); saray rehberinin "İnsanlar" sayfası da
// aynı listeyi okur, böylece avluda gördüğün kişiyi orada adıyla bulursun. Yer: divan (orta avlu), ic (iç saray), dis (dış avlu), halic (kıyı).
import { person } from "./life.js";
import { _t } from "./i18n.js";

const K = (robe, hat, k) => ({ robe, hat, sade: true, ...k });
export const HALK = [
  { id: "vezir", av: "divan", ad: () => _t("Vezir"), is: () => _t("Divanda senden sonra söz söyler. Paşaları göreve o hazırlar."), k: K("#6a1f2b", "kavuk", { rank: "vezir", beard: "#8a8078", beardLen: 1.1, trim: "#d9b25a", skin: "#dcae88", gen: 1.06 }) },
  { id: "kapici", av: "divan", ad: () => _t("Kapıcıbaşı"), is: () => _t("Gelenleri karşılar, gümüş değneğiyle önden yürür. Elçileri huzura o sokar."), k: K("#7a1f2b", "bork", { asa: true, asaR: "#d8dce4", biyik: "#2a1a10", skin: "#cf9870", sash: "#d9b25a", trim: "#d9b25a" }) },
  { id: "kadi", av: "divan", ad: () => _t("Kazasker"), is: () => _t("Ordunun ve taşranın kadılarını seçer, davaları dinler."), k: K("#efe6d2", "sarik", { rank: "alim", beard: "#e8e4dc", beardLen: 1.3, skin: "#e6bd98", kilik: "cubbe", ustRenk: "#2f4a3a", inner: "#efe3c8" }) },
  { id: "katip", av: "divan", ad: () => _t("Divan kâtibi"), is: () => _t("Verdiğin hükmü yazar, temize çeker, deftere geçirir."), k: K("#3a4a72", "sarik", { act: "carry", kitap: ["#7a1f2b", "#2f5a4a", "#8a6a3a"], beard: "#3a2414", beardLen: 0.6, skin: "#dba886", sr: { w: 0.96, h: 0.8, cap: "#2f5a4a" }, gen: 0.94 }) },
  { id: "cesnigir", av: "divan", ad: () => _t("Çeşnigir"), is: () => _t("Yemeği senden önce tadar. Zehir ihtimali varken en cesur kişi odur."), k: K("#8a2a3a", "sarik", { act: "carry", yuk: "tepsi", biyik: "#3a2414", skin: "#d3a078", kilik: "onluk", sash: "#c9a24a" }) },
  { id: "asci", av: "divan", ad: () => _t("Aşçı"), is: () => _t("Saray Mutfağı'nda binlerce kişiye kazan kaynatır."), k: K("#e4dccc", "takke", { hatColor: "#efe8dc", act: "carry", yuk: "sandik", item: "#a87c44", biyik: "#2a1a10", kilik: "onluk", gen: 1.16, skin: "#cf9870", sash: "#a8323c" }) },
  { id: "saka", av: "divan", ad: () => _t("Saka"), is: () => _t("Çeşmeden su çeker, kırbasıyla mutfağa ve askere taşır."), k: K("#5a6a4a", "keceli", { act: "carry", yuk: "kirba", hatColor: "#8a6a40", kilik: "cepken", salvar: "#4a4a5a", beard: "#5a3a20", beardLen: 0.4, skin: "#b97c54" }) },
  { id: "cavus", av: "divan", ad: () => _t("Divan çavuşu"), is: () => _t("Sırası geleni içeri çağırır, buyruğu yerine ulaştırır."), k: K("#2f5a7a", "sarik", { asa: true, asaR: "#c9a24a", sr: { w: 1.02, h: 1.1, cap: "#a8202a" }, beard: "#2a1a10", beardLen: 0.7, skin: "#c98f66", kilik: "yelek", ustRenk: "#3a2a4a", sash: "#a8602a" }) },
  { id: "muneccim", av: "divan", ad: () => _t("Müneccimbaşı"), is: () => _t("Yıldızlara bakıp uğurlu saati söyler. Ne kadarı doğrudur, sen karar ver."), k: K("#24325a", "sarik", { rank: "alim", asa: true, beard: "#cfcac0", beardLen: 1.4, skin: "#dcae88", kilik: "yollu", gen: 0.92 }) },

  { id: "karaaga", av: "ic", ad: () => _t("Harem ağası"), is: () => _t("Haremin kapısını tutar. İçeri kimin gireceğini o bilir."), k: K("#2f6a4a", "sivri", { skin: "#4a2e20", kilik: "cubbe", ustRenk: "#a8323c", inner: "#e8d49a", gen: 1.05, boy: 1.05 }) },
  { id: "akaga", av: "ic", ad: () => _t("Kapı ağası"), is: () => _t("Saadet Kapısı'nın bekçisi. İç sarayın düzeni ondan sorulur."), k: K("#5a3a6a", "sivri", { skin: "#e6bd98", kilik: "cubbe", ustRenk: "#24405a", inner: "#efe3c8", asa: true, asaR: "#d8dce4" }) },
  { id: "icoglan", av: "ic", ad: () => _t("İç oğlanı"), is: () => _t("Enderun'da okur. Bir gün paşa olmayı düşler."), k: K("#2f5a8a", "takke", { hatColor: "#b0222e", skin: "#e6bd98", boy: 0.86, gen: 0.94, sash: "#c9a24a", act: "carry", kitap: ["#7a1f2b", "#c9973c"] }) },
  { id: "hasoda", av: "ic", ad: () => _t("Has odabaşı"), is: () => _t("Kaftanını giydirir, kılıcını taşır; gün boyu yanındadır."), k: K("#7a2a5a", "sarik", { sr: { w: 1.06, h: 0.95, cap: "#c9a24a" }, biyik: "#2a1a10", skin: "#dba886", trim: "#e8c27a", act: "carry", yuk: "kumas" }) },
  { id: "kalfa", av: "ic", ad: () => _t("Kalfa"), is: () => _t("Haremin düzenini kurar, yeni gelen cariyelere yol yordam öğretir."), k: K("#7a5a34", "yasmak", { skin: "#e6bd98", kilik: "ferace", ustRenk: "#5a3a4a", inner: "#e0c4b8", veil: "#efe6d6", act: "carry", yuk: "bohca" }) },
  { id: "cariye", av: "ic", ad: () => _t("Cariye"), is: () => _t("Nakış işler, müzik öğrenir, sultanların hizmetine bakar."), k: K("#3a7a7a", "yasmak", { skin: "#dcae88", kilik: "yollu", inner: "#f0dcc8", veil: "#f4eee0", sash: "#c98a3a", boy: 0.96, act: "carry", yuk: "sepet" }) },
  { id: "cuce", av: "ic", ad: () => _t("Saray cücesi"), is: () => _t("Nüktedandır. Kimsenin sana diyemediğini şakayla o söyler."), k: K("#c8703a", "dolama", { boy: 0.64, gen: 1.25, skin: "#d3a078", beard: "#5a3a20", beardLen: 0.8, kilik: "cepken", salvar: "#3a4a72", sash: "#a8323c" }) },
  { id: "dilsiz", av: "ic", ad: () => _t("Dilsiz"), is: () => _t("Konuşmaz, el işaretiyle anlaşır. Gizli işlerde en güvenilen odur."), k: K("#4a4a52", "keceli", { hatColor: "#2a2a32", skin: "#c98f66", kilik: "yelek", ustRenk: "#1e1e28", biyik: "#1e140e", gen: 1.1 }) },
  { id: "hekim", av: "ic", ad: () => _t("Hekimbaşı"), is: () => _t("Nabzına bakar, macununu karar. Hasekinin doğumunda da o çağrılır."), k: K("#2f5a4a", "sarik", { sr: { w: 1.14, h: 1.0, cap: "#e8dcc0", color: "#f2ecd8" }, beard: "#8a8078", beardLen: 1.2, skin: "#dcae88", kilik: "cubbe", ustRenk: "#5a3a22", act: "carry", yuk: "sandik", item: "#5a3a22" }) },
  { id: "baltaci", av: "ic", ad: () => _t("Baltacı"), is: () => _t("Odun keser, haremin ocaklarına taşır. Yangında ilk o koşar."), k: K("#8a3a2a", "sivri", { hatColor: "#8a6a40", act: "carry", yuk: "odun", kilik: "cepken", salvar: "#3a4a3a", skin: "#c98f66", biyik: "#3a2414", gen: 1.12, boy: 1.04 }) },

  { id: "bostanci", av: "dis", ad: () => _t("Bostancı"), is: () => _t("Bahçeyi beller, kıyıyı bekler, saltanat kayığının küreğini çeker."), k: K("#a8323c", "barata", { act: "carry", yuk: "kufe", biyik: "#2a1a10", skin: "#cf9870", kilik: "cepken", salvar: "#2f4a72", sash: "#e8dcc0" }) },
  { id: "peyk", av: "dis", ad: () => _t("Peyk"), is: () => _t("Koşarak haber götürür. Atın giremediği yere o yetişir."), k: K("#c9973c", "altinbas", { kilik: "cepken", salvar: "#a8323c", skin: "#d3a078", sash: "#2f5a4a", trim: "#fbe9b0", gen: 0.92, run: true, hiz: 2 }) },
  { id: "solak", av: "dis", ad: () => _t("Solak okçu"), is: () => _t("Alayda atının yanında yürür. Yayını sol eliyle çeker ki sana sırtını dönmesin."), k: K("#2f4f8a", "bork", { plume: "#f4efe4", skin: "#b97c54", biyik: "#1e140e", sash: "#d8ab3c", trim: "#e8d6a0" }) },
  { id: "acemi", av: "dis", ad: () => _t("Acemi oğlan"), is: () => _t("Devşirmedir. Önce taş taşır, sonra ocağa yazılır."), k: K("#4a6a8a", "keceli", { hatColor: "#d8a83a", skin: "#e6bd98", boy: 0.9, gen: 0.95, act: "carry", yuk: "cuval", kilik: "cepken", salvar: "#6a4a34" }) },
  { id: "mehter", av: "dis", ad: () => _t("Mehter"), is: () => _t("Davul vurur, zurna çalar. Sesi duyulunca herkes ayağa kalkar."), k: K("#a8282e", "sarik", { sr: { w: 0.96, h: 1.0, cap: "#a8202a" }, act: "carry", yuk: "davul", biyik: "#2a1a10", skin: "#c98f66", kilik: "cubbe", ustRenk: "#24405a" }) },
  { id: "hamal", av: "dis", ad: () => _t("Hamal"), is: () => _t("Ambarın unu, darphanenin gümüşü onun sırtından geçer."), k: K("#7a6a4a", "dolama", { act: "carry", yuk: "cuval", kilik: "cepken", salvar: "#5a4a3a", skin: "#a56a46", beard: "#3a2414", beardLen: 0.5, gen: 1.1 }) },
  { id: "koylu", av: "dis", ad: () => _t("Dilekçeci köylü"), is: () => _t("Uzak bir köyden derdini anlatmaya geldi. Kâğıdını sana uzatmak ister."), k: K("#8a6a4a", "kulah", { hatColor: "#b89a68", asa: true, kilik: "aba", ustRenk: "#6a5030", skin: "#b97c54", beard: "#8a8078", beardLen: 0.9 }) },
  { id: "elci", av: "dis", ad: () => _t("Frenk elçisi"), is: () => _t("Venedik'ten, Fransa'dan gelir. Gördüğü her şeyi kendi kralına yazar."), k: K("#1e1e28", "frenk", { kilik: "cepken", salvar: "#4a2a3a", skin: "#ecc8a6", beard: "#8a5a30", beardLen: 0.5, trim: "#d8d0c0", inner: "#6a1f2b", sash: "#1e1e28" }) },
  { id: "kadin", av: "dis", ad: () => _t("Dilekçi kadın"), is: () => _t("Hakkını aramaya kapına kadar gelir. Kapı ona da açıktır."), k: K("#6a5a34", "yasmak", { skin: "#d3a078", kilik: "ferace", ustRenk: "#2f5a5a", inner: "#efe3c8", veil: "#e6ddcc", act: "carry", yuk: "sepet" }) },

  { id: "levent", av: "halic", ad: () => _t("Levent"), is: () => _t("Donanmanın askeri. Karada iki adım atsa denizi özler."), k: K("#2a4a6a", "dolama", { hatColor: "#a8282e", kilik: "cepken", salvar: "#c8b48a", skin: "#b97c54", biyik: "#1e140e", sash: "#a8282e" }) },
  { id: "kalafatci", av: "halic", ad: () => _t("Kalafatçı"), is: () => _t("Geminin aralıklarını üstüpü ve ziftle kapatır."), k: K("#5a4a3a", "takke", { hatColor: "#3a4a5a", act: "carry", yuk: "kova", item: "#3a2a20", kilik: "onluk", skin: "#a56a46", beard: "#2a1a10", beardLen: 0.4 }) },
  { id: "marangoz", av: "halic", ad: () => _t("Gemi marangozu"), is: () => _t("Meşeyi eğer, kadırganın kaburgasını çatar."), k: K("#7a6a3a", "sarik", { sr: { w: 0.9, h: 0.75, cap: "#6a4a2a", color: "#e6dcc6" }, act: "carry", yuk: "odun", kilik: "yelek", ustRenk: "#5a2a2a", skin: "#cf9870", beard: "#7a4a24", beardLen: 0.8 }) },
  { id: "reis", av: "halic", ad: () => _t("Reis"), is: () => _t("Kadırgayı yürütür. Rüzgârı herkesten önce o duyar."), k: K("#24405a", "sarik", { sr: { w: 1.1, h: 0.9, cap: "#2f5a4a", uc: true }, beard: "#6a625a", beardLen: 1, skin: "#b97c54", kilik: "cubbe", ustRenk: "#6a1f2b", gen: 1.08 }) },
  { id: "sucu", av: "halic", ad: () => _t("Sırıkçı"), is: () => _t("Omuz sırığıyla gemilere tatlı su taşır."), k: K("#8a5a3a", "keceli", { act: "carry", yuk: "sirik", hatColor: "#b89a68", kilik: "cepken", salvar: "#3a4a3a", skin: "#d3a078", biyik: "#5a3a20" }) },
];
const AV = {}; for (const h of HALK) (AV[h.av] ||= []).push(h);
// Şeritteki yürüyen: karşıya geçip çıkan kişinin yerine başka biri girer; aynı avluda herkes sırayla görünür.
export function halkYuru(c, w, y, boy, t, av, r) {
  const L = AV[av]; if (!L) return; const n = w > 330 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const T = 38 + i * 9 + r * 5, q = t / T + i * 0.37 + r * 0.19, no = Math.floor(q), u0 = q - no, h = L[(no * 5 + i * 3 + r * 4) % L.length], hz = h.k.hiz || 1, u = Math.min(1, u0 * hz), d = (no + i + r) % 2 ? 1 : -1; if (u >= 1) continue;
    const x = (d > 0 ? u : 1 - u) * w * 1.16 - w * 0.08; person(c, x, y + (i % 3) * boy * 0.05, boy, { act: "walk", ...h.k, t: t * (h.k.run ? 1.5 : 1) + i * 0.7, dir: d, seed: i + no * 3, kal: 1 });
  }
}
// rehberdeki küçük resim
const RESIM = {};
export function halkResim(id) {
  if (RESIM[id]) return RESIM[id]; const h = HALK.find(x => x.id === id), v = document.createElement("canvas"); v.width = 132; v.height = 176; const c = v.getContext("2d"); if (!h || !c) return "";
  person(c, h.k.yuk === "cuval" || h.k.yuk === "odun" || h.k.yuk === "kufe" || h.k.yuk === "kirba" ? 74 : 62, 168, 132, { act: "walk", ...h.k, run: false, t: 0.16, dir: 1, seed: 3, kal: 1 }); return RESIM[id] = v.toDataURL();
}
