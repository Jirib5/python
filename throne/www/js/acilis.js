// Eser açılışları (1.45; resimleri 2.71'de baştan çizildi): biten her büyük yapı kendi sahnesiyle açılır, işareti padişah verir.
//  kubbe kilit taşı · suyun gelişi · geminin inişi · top dökümü · kapının açılışı. Kareler filmacilis.js ile filmacilis2.js'te.
import { _t } from "./i18n.js";
import { courtFx as fx } from "./court.js";
import { clamp } from "./util.js";
import { kubbeFilm, suFilm } from "./filmacilis.js";
import { kizakFilm, dokumFilm, ilkTopFilm, kapiFilm } from "./filmacilis2.js";

const TUR = { selimiye: "kubbe", yenicami: "kubbe", selatin: "kubbe", kirkcesme: "su", kasimpasa: "kizak", tophane: "dokum" };
const adl = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
// ad ve soz padisah.js PROJ tablosundan gelir
export const acilisScene = (id, ad, soz) => ({
  bg: "sehir", film: "acilis", eser: id, t: ad, who: ["hasoda"], x: _t("Kapının üstündeki kitabe boş. Ne yazılsın?") + " " + soz,
  ch: [
    { t: _t("Halka aş ve bahşiş dağıtılsın"), cost: 12, main: true, fx: g => { fx.unrest(g, -0.05); adl(g, "reaya", 6); return _t("Kazanlar akşama kadar kaynadı. Kitabeye halkın duası yazıldı."); } },
    { t: _t("Mimarın adı da yazılsın"), fx: g => { fx.pres(g, 3); adl(g, "esnaf", 7); g.court.nizam = clamp((g.court.nizam || 50) + 1, 0, 100); return _t("Mimarbaşı elini öptü. Ustalar bunu unutmayacak."); } },
    { t: _t("Yalnız benim adım yazılsın"), fx: g => { fx.pres(g, 8); adl(g, "esnaf", -4); return _t("Altın harfler güneşte parladı. Ustalar başını eğdi."); } },
  ],
});

const bekle = (dugme, soz, ciz) => ({ len: 1.1, yazi: [[0.15, soz]], ses: [[0.1, "kalabalik"]], sec: () => [{ t: dugme, fn: () => null }], ciz: ciz(false) });
const oyna = (len, at, soz, ses, ciz) => ({ len, yazi: [[at, soz]], ses, ciz: ciz(true) });
export const FILM3 = {
  acilis: (g, s) => {
    const id = s.eser, T = TUR[id] || "kapi", K = f => basla => (c, w, h, t) => f(c, w, h, t, g, { id, basla });
    if (T === "kubbe") return [bekle(_t("Kilit taşını koy"), _t("Son taş kaldı."), K(kubbeFilm)), oyna(5, 1.8, _t("Kubbe kapandı."), [[0.2, "wood"], [1.45, "stone"], [1.8, "alkis"], [2.1, "wood"]], K(kubbeFilm))];
    if (T === "su") return [bekle(_t("Suyu aç"), _t("Şehir susuz bekliyor."), K(suFilm)), oyna(5, 2.3, _t("Su geldi!"), [[0, "kapi"], [0.3, "water"], [1.8, "water"], [2.4, "alkis"]], K(suFilm))];
    if (T === "kizak") return [bekle(_t("Takozu çek"), _t("Kadırga kızakta."), K(kizakFilm)), oyna(5, 2, _t("Denize indi!"), [[0.1, "wood"], [0.6, "tasi"], [1.6, "water"], [2.1, "alkis"]], K(kizakFilm))];
    if (T === "dokum") return [bekle(_t("Tuncu akıt"), _t("Ocak üç gündür yanıyor."), K(dokumFilm)), oyna(3.6, 1.2, _t("Kalıp doldu."), [[0, "kapi"], [0.3, "ates"], [1.6, "ates"]], K(dokumFilm)), { len: 3.6, yazi: [[1.3, _t("İlk top Tophane'den.")]], ses: [[0.9, "gok"], [1.9, "water"], [2.1, "alkis"]], ciz: (c, w, h, t) => ilkTopFilm(c, w, h, t, g) }];
    return [bekle(_t("Kapıyı aç"), _t("Herkes kapıda."), K(kapiFilm)), oyna(4.4, 1.2, _t("Kapılar açıldı."), [[0.1, "kapi"], [1.2, "alkis"], [1.6, "water"]], K(kapiFilm))];
  },
};
