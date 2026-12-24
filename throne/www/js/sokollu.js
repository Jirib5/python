// Kâtip Mehmed Efendi'nin kalemi (selamlık):
//  50) Baban Kütahya'da değilken Ferhad Ağa'nın ricası mektupla iletilir.
//  55) Enişten Sokollu Paşa'yla arayı düzeltmenin yolları: hediye, sancak hesabı, açık söz.
import { _t } from "./i18n.js";
import { S, dayIndex, isBetween, journal } from "./state.js";
import { changeRel, growTrait, placeNow } from "./sim.js";
import { arc as ARC } from "./arcs.js";
import { sceneExtras, withGains } from "./scenes.js";
import { meets, needWord } from "./util.js";
import { kendiSoz, kendiSec, kendiEtki, kendiSonuc } from "./huysoz.js";

const T = k => Math.floor(S.p.traits[k] || 0), C = () => S.w.counters;
const rel = (a, k) => ((S.w.rels[a] || {})[k]) || 0;
const word = p => p >= .6 ? _t("şansı yüksek") : p >= .4 ? _t("şansı orta") : _t("şansı düşük");

sceneExtras.push((sc, place) => {
  if (place !== "baba" || ARC("husrev").st !== 1 || placeNow("baba") === "baba" || !isBetween(480, 1080)) return null;
  const tried = C()["husrev_arz_" + dayIndex()];
  return { text: _t("Baban yolda: Ferhad Ağa'nın ricasını kâtibe yazdır (15 dk)"), fn: () => mektupArz(sc), main: !tried, disabled: !!tried, reason: tried ? _t("Mektup yola çıktı. Yarın yeniden yazabilirsin.") : _t("Atlı ulak babana yetişir.") };
});
async function mektupArz(sc) {
  const r = await sc.run({ title: _t("Kâtibe mektup yazdırıyorsun"), minutes: 15, kind: "sosyal", mental: 2, physical: 0, traits: { ikna: .2, siyasi: .2 } });
  C()["husrev_arz_" + dayIndex()] = 1;
  const pS = Math.min(.85, .3 + (T("siyasi") - 6) * .05), pG = Math.min(.85, .15 + rel("baba", "sevgi") * .007);
  sc.setText(withGains(_t("Kâtip Mehmed Efendi kamış kalemini yontuyor, kâğıdı dizine alıyor. \"Pederiniz atın üstünde okur, şehzadem. Kısa olsun. Nasıl başlayayım?\""), r));
  const bitir = (ok, kendi) => {
    if (ok) {
      Object.assign(ARC("husrev"), { st: 2, day: dayIndex() });
      changeRel("baba", "saygi", 3);
      journal(_t("Baban yoldayken Ferhad Ağa'nın ricasını mektupla ilettin. Baban Zigetvar'a tezkere yolladı: Deli Hüsrev Kütahya'ya çağrılıyor."), "olay", ["baba", "ferhad", "gorev"]);
      if (kendi) return kendiSonuc(sc, kendi.r);
      sc.after(_t("Akşama doğru ulak döndü. Kâğıdın arkasına babanın eliyle iki satır yazılmış: \"Hüsrev'i istettim. Sarayı ben yokken de düşünüyorsun; iyi.\""));
    } else sc.after(_t("Akşama doğru ulak döndü. Mektubun mührü açılmış ama cevap yok. Kâtip boynunu büküyor: \"Yolu uzun, derdi çok, şehzadem. Yarın bir daha yazarız.\""));
  };
  // kendi cevabı kendi özelliğine dayanır: başlangıç değerinde şansı yarı yarıya
  const kn = kendiSec("mektupArz"), pK = kn ? Math.max(.35, Math.min(.85, .5 + (T(kn.k) - (kn.k === "zeka" ? 18 : 13)) * .04)) : 0;
  sc.setChoices(kendiSoz("mektupArz", sc, [
    { text: _t("\"Sarayın talimine usta bir gazi lazım\" diye yazdır (siyaset, ") + word(pS) + ")", fn: () => bitir(Math.random() < pS) },
    { text: _t("\"Sizden ilk kez bir şey istiyorum, baba\" diye yazdır (babanın sevgisi, ") + word(pG) + ")", fn: () => bitir(Math.random() < pG) },
  ], { ek: kn ? " (" + kn.ad + ", " + word(pK) + ")" : "", yap: o => bitir(Math.random() < pK, o) }));
}

// ---------- Sokollu Paşa'nın gönlü
const ARA = 3;
sceneExtras.push((sc, place) => {
  if (place !== "baba" || dayIndex() < 1 || !isBetween(480, 1080) || !S.w.rels.sokollu) return null;
  const son = C().sokollu_gun, bek = son != null && dayIndex() - son < ARA;
  return { text: _t("Kâtiple Sokollu Paşa'ya bir şey yolla (15 dk)"), fn: () => pasayaYolla(sc), small: true, disabled: bek,
    reason: bek ? _t`Ulak daha dönmedi. ${ARA - (dayIndex() - son)} gün sonra yine yollayabilirsin.` : _t("Eniştenin gönlü, taht yolunda işine yarar.") };
});
async function pasayaYolla(sc) {
  const r = await sc.run({ title: _t("Kâtiple Paşa'ya paket hazırlıyorsun"), minutes: 15, kind: "sosyal", mental: 2, physical: 0, traits: { siyasi: .3 } });
  sc.setText(withGains(_t("Kâtip Mehmed Efendi sesini alçaltıyor: \"Paşa altına bakmaz, şehzadem; altını çok gördü. Ona işe yarar bir şey yollayın. Ya da doğru bir söz.\""), r));
  const yol = (sev, guv, metin, anı) => { C().sokollu_gun = dayIndex(); changeRel("sokollu", "sevgi", sev); changeRel("sokollu", "guven", guv); journal(anı, "olay", ["sokollu"]); sc.after(metin); };
  const p = 30, az = (S.w.akce || 0) < p, hs = meets(T("siyasi"), 14), ds = meets(T("cesaret"), 18);
  sc.setChoices(kendiSoz(C().kendi_sokollu ? "" : "sokollu", sc, [
    { text: _t`Kütahya işi çini divit yolla (${p} akçe)`, disabled: az, reason: az ? _t("Akçen yetmiyor.") : "", fn: () => { S.w.akce -= p; yol(5, 2, _t("Divit, samana sarılıp yola çıktı. Üç gün sonra bir satır geldi: \"Fermanları bununla yazıyorum.\""), _t("Sokollu Paşa'ya Kütahya işi bir çini divit yolladın.")); } },
    { text: _t("Sancağın hesabını düzgün bir deftere geçirip yolla"), disabled: !hs, reason: hs ? "" : needWord(_t("Siyasi bilgi"), 14, T("siyasi")), fn: () => { growTrait("siyasi", .4); yol(3, 7, _t("Defterde ne eksik ne fazla vardı. Paşa kenarına küçük bir not düşmüş: \"Bu sancakta sayı saymayı bilen biri var.\""), _t("Sokollu Paşa'ya sancağın hesabını kendi elinle yazıp yolladın.")); } },
    { text: _t("Ona açık bir soru sor: \"Sefer ne zaman biter, enişte?\""), disabled: !ds, reason: ds ? "" : needWord(_t("Cesaret"), 18, T("cesaret")), fn: () => { growTrait("cesaret", .3); yol(4, 4, _t("Cevap kısa geldi: \"Padişah ne zaman derse.\" Altında, daha küçük bir yazıyla: \"Sorduğun iyi. Kimse sormuyor.\""), _t("Sokollu Paşa'ya açıkça seferi sordun; kızmadı.")); } },
    { text: _t("Ablana yaz, selamını o iletsin"), fn: () => { changeRel("ismihan", "sevgi", 3); yol(2, 2, _t("İsmihan'ın cevabı şen: \"Selamını sofrada söyledim. Paşa kaşığını bıraktı, 'Akıllı çocuk' dedi. Bunu ondan her gün duymam.\""), _t("Ablan İsmihan, Sokollu Paşa'ya selamını iletti.")); } },
  ], { yap: o => { C().kendi_sokollu = 1; kendiEtki({ tr: o.tr }); const eski = sc.after; sc.after = m => { sc.after = eski; kendiSonuc(sc, m); }; yol(o.sev, o.guv, o.r, o.ani); } }));
}
