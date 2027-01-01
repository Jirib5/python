// Ocak yoklaması ve yeni kanunlar (1.03.0). Kerem Kaya'nın 100 fikrinden 9, 37, 40, 65, 66, 69 ve 77.
//  Esame: yeniçeri defterine yazılan sahte neferler (C.yk.esame, yüzde). Rüşvet ve gevşek disiplinle büyür;
//   defterdeki mevcudu şişirir, ulufe boşa gider. Yoklama sahnesi: Atmeydanı'nda yoklama, ağayla pazarlık ya da göz yumma.
//  Kanunnameye dört yeni kanun: derbend teşkilatı (geçit köyleri yolu korur), şehit yetimleri, ebniye nizamı
//   (kâgir yapı ve deprem tedbiri; yangın ve deprem felaketi seyrekleşir), asesbaşı ve gece bekçileri.
//  Su yolu bakımı: Kırkçeşme yapıldıysa birkaç yılda bir kemerler bakım ister; bakılmazsa çeşmeler kurur.
// Durum G.court.yk; aylık işler yoklamaMonth, kart yoklamaHtml.
import { kis } from "./meclikis.js";
import { _t, yuzde } from "./i18n.js";
import { monthIdx, logEv, fmtN } from "./realm.js";
import { courtFx as fx, scaledCost, grow } from "./court.js";
import { esc, clamp } from "./util.js";
import { usAdd } from "./kriz.js";
import { _knScenes } from "./kanun.js";

const roll = p => Math.random() < p;
const adlK = (g, k, v) => { const A = g.court.adl; if (A && A.k && A.k[k] != null) A.k[k] = clamp(A.k[k] + v, 0, 100); };
const nizam = (g, v) => { g.court.nizam = clamp((g.court.nizam ?? 50) + v, 0, 100); };
const rusvet = (g, v) => { g.court.rusvet = clamp((g.court.rusvet ?? 20) + v, 0, 100); };
const disip = (g, v) => { g.court.disiplin = clamp((g.court.disiplin ?? 55) + v, 0, 100); };
const lawOn = (g, id) => !!(g.court.kn && g.court.kn.law && g.court.kn.law[id] != null);

// ---------- kanunnameye yeni kanunlar (kanun.js LAW tablosuna eklenir)
const NEW_LAWS = {
  derbend: { n: _t("Derbend teşkilatı"), d: _t("Dağ geçitlerindeki köyler vergiden muaf tutulur; karşılığında yolu korur, kervana bekçilik eder. Eşkıya yolları zor bulur, hazine biraz kaybeder."), cost: 5,
    mo: g => { fx.gold(g, -0.25); adlK(g, "reaya", 0.15); const E = g.court.cel; if (E && E.g > 0) E.g = Math.max(0, E.g - 0.06); } },
  yetim: { n: _t("Şehit yetimleri kanunu"), d: _t("Seferde düşen askerin dul ve yetimlerine ölünceye dek aylık bağlanır. Asker gönül rahatlığıyla savaşır; hazine her ay öder."), cost: 4,
    mo: g => { fx.gold(g, -0.35); disip(g, 0.1); adlK(g, "asker", 0.3); const O = g.court.ocak; if (O) O.moral = clamp(O.moral + 0.1, 0, 100); } },
  ebniye: { n: _t("Yapı düzeni"), d: _t("Şehirlerde ahşap ev yan yana yapılmaz; kâgir duvar, geniş sokak, depreme karşı hatıl zorunlu. Yangın ve deprem felaketi seyrekleşir; esnaf pahalılıktan söylenir."), cost: 8,
    mo: g => { adlK(g, "esnaf", -0.15); nizam(g, 0.05); g.court.flags = g.court.flags || {}; g.court.flags.kagir = 1; } },
  ases: { n: _t("Asesbaşı ve gece bekçileri"), d: _t("Her mahalleye gece bekçisi, çarşıya asesbaşı. Hırsız ve kabadayı sinir, esnaf geceleri rahat uyur."), cost: 4,
    mo: g => { fx.gold(g, -0.2); rusvet(g, -0.05); nizam(g, 0.08); fx.unrest(g, -0.001); adlK(g, "esnaf", 0.1); } },
};
Object.assign(_knScenes.LAW, NEW_LAWS);
export const ebniyeOn = g => lawOn(g, "ebniye");

export function ensureYk(g) {
  const C = g.court; if (!C) return null;
  if (!C.yk) C.yk = { esame: 6, next: monthIdx(g) + 18, yokAt: -99, su: null, suNext: monthIdx(g) + 30, suBoz: 0 };
  return C.yk;
}

// ---------- sahneler
function yoklamaScene(g, Y) {
  const O = g.court.ocak, ghost = Math.round(O.mevcud * Y.esame / 100);
  return { bg: "divan", t: _t("Asker defteri"), who: ["yeniceri"],
    x: _t`Defterdar ulufe defterini açtı: ocakta ${fmtN(O.mevcud)} nefer yazılı. Ama kâtipler fısıldıyor: ölenlerin adı silinmemiş, maaş kâğıtları çarşıda alınıp satılıyor. Tahmine göre her yüz neferden ${Math.round(Y.esame)} tanesi yalnızca kâğıtta var; yaklaşık ${fmtN(ghost)} kişilik ulufe boşa gidiyor.`,
    ch: [
      { t: _t("At Meydanı'nda tek tek yoklama yap"), main: true, fx: g => { const cut = Math.round(O.mevcud * Y.esame / 100); O.mevcud = Math.max(4000, O.mevcud - cut); Y.esame = 2; O.moral = clamp(O.moral - 10, 0, 100); adlK(g, "asker", -3); disip(g, 4); usAdd(g, "sert", 2); grow(g, "cesaret", 0.4);
        if (O.moral < 35 && roll(0.4)) { rusvet(g, -2); fx.unrest(g, 0.02, 6); return _t`Neferler sıraya dizildi, adları tek tek okundu. ${fmtN(cut)} isim defterden silindi. Ortalarda homurtu büyüdü; çorbacılar "padişah bize hırsız diyor" diye bağırıyor.`; }
        return _t`Neferler sıraya dizildi, adları tek tek okundu. ${fmtN(cut)} isim defterden silindi; ulufe bundan sonra yalnızca gerçek askere gidecek.`; } },
      { t: _t("Ağa ile pazarlık: yarısını sessizce sil"), cost: 4, fx: g => { const cut = Math.round(O.mevcud * Y.esame / 200); O.mevcud = Math.max(4000, O.mevcud - cut); Y.esame = Y.esame / 2; O.moral = clamp(O.moral - 2, 0, 100); usAdd(g, "uzlas", 1); return _t`Yeniçeri ağası bir kese aldı, kâtiplerine işaret verdi. ${fmtN(cut)} isim gürültüsüz silindi; gerisine kimse dokunmadı.`; } },
      { t: _t("Defteri karıştırma"), fx: g => { Y.esame = clamp(Y.esame + 3, 0, 40); rusvet(g, 2); O.moral = clamp(O.moral + 3, 0, 100); return _t("Defter kapandı. Ocak memnun; maaş kâğıtları çarşıda daha da pahalı satılıyor."); } },
    ] };
}
function suScene(g, Y) {
  return { bg: "sehir", t: _t("Su yolları bakım istiyor"), ...kis(g, "suyolu"), nes: "cesme",
    x: _t("Su yolları ağası geldi: Belgrad ormanından gelen kemerlerin taşları gevşemiş, su borularını kök sarmış. Bu yaz bakılmazsa çeşmelerin yarısı kuruyacak."),
    ch: [
      { t: _t("Kemerleri onart"), cost: 5, main: true, fx: g => { Y.suBoz = 0; nizam(g, 0.5); return _t("Suyolcular su borularını temizledi, kemerlerin taşları yeniden harçlandı. Çeşmelerden su gürül gürül akıyor."); } },
      { t: _t("Gelecek yıla bırak"), fx: g => { Y.suBoz = 1; return _t("Bakım ertelendi. Su yolları ağası başını salladı: \"Su beklemez, efendim.\""); } },
    ] };
}
function kurakScene(g, Y) {
  return { bg: "sehir", hava: "", t: _t("Çeşmeler kurudu"), ...kis(g, "cesme"), nes: "cesme",
    x: _t("Temmuz sıcağında İstanbul çeşmelerinin önünde kavga var. Sakalar suyu üç katına satıyor; mahallelerde salgın korkusu. Su yolları bakımsızlıktan tıkandı."),
    ch: [
      { t: _t("Su yollarını baştan onart"), cost: 10, main: true, fx: g => { Y.suBoz = 0; fx.unrest(g, -0.02); return _t("Yüzlerce suyolcu kemerlere yayıldı. Bir ay içinde çeşmelere su geldi; halk padişaha dua ediyor."); } },
      { t: _t("Sakaları denetle, narhı koy"), fx: g => { fx.unrest(g, 0.015, 6); adlK(g, "esnaf", -2); return _t("Muhtesip sakaların fiyatını bağladı. Su yine az; ama en azından herkes aynı fiyattan susuz."); } },
    ] };
}

// ---------- aylık işler
export function yoklamaMonth(g, R) {
  const C = g.court; if (!C || g.player !== "osm" || C.collapsed || !C.ocak) return;
  const Y = ensureYk(g), O = C.ocak, now = monthIdx(g);
  // esame büyür: rüşvet ve gevşek disiplin defteri şişirir
  const grow_ = 0.04 + (C.rusvet ?? 20) / 900 + Math.max(0, 50 - (C.disiplin ?? 55)) / 800 - (lawOn(g, "ases") ? 0.02 : 0);
  const prev = Y.esame;
  Y.esame = clamp(Y.esame + grow_, 0, 40);
  O.mevcud = Math.round(O.mevcud * (100 + (Y.esame - prev)) / 100);   // hayalet isimler defteri şişirir
  // su yolları (Kırkçeşme yapıldıysa)
  const P = C.pad, su = P && P.done && P.done.kirkcesme;
  if (su && Y.suBoz && g.m >= 5 && g.m <= 7) fx.unrest(g, 0.004);
  if (!R || !R.events) return;
  if (R.events.length > 2) return;
  if (su && now >= Y.suNext && g.m >= 3 && g.m <= 5) { Y.suNext = now + 36 + Math.floor(Math.random() * 12); R.events.push({ court: suScene(g, Y) }); return; }
  if (su && Y.suBoz && g.m === 6 && roll(0.5)) { R.events.push({ court: kurakScene(g, Y) }); return; }
  if (now >= Y.next && Y.esame >= 10 && now - Y.yokAt >= 24) { Y.next = now + 12; Y.yokAt = now; R.events.push({ court: yoklamaScene(g, Y) }); return; }
}

export function yoklamaHtml(g) {
  const Y = g.court && g.court.yk, O = g.court && g.court.ocak; if (!Y || !O) return "";
  const e = Math.round(Y.esame), col = e < 8 ? "#9db37a" : e < 16 ? "#d9a04a" : "#d0574a";
  return `<div class="rw-pal"><b>📜 ${esc(_t("Sahte nefer (tahmini)"))}</b><small>${esc(_t("Defterde adı var, kışlada kendisi yok. Maaşı yine hazineden çıkar."))}</small><p class="ik-l"><span class="pn-mb" style="flex:1"><i style="width:${Math.min(100, e * 2.5)}%;background:${col}"></i></span> <em>${yuzde(e)}</em>${Y.suBoz ? " · 🚰 " + esc(_t("su yolları bakımsız")) : ""}</p></div>`;
}
export const _ykScenes = { yoklamaScene, suScene, kurakScene, NEW_LAWS };
