// THRONE — Hayal perdesi: her akşam yemekten sonra avluda Karagöz ile Hacivat oynatılır.
// Gösterinin kendisi perde.js'te, sözleri perdesoz.js'tedir. Burada sahne, ödül ve davetler durur.
import { _t } from "./i18n.js";
import { S, R, hooks, dayIndex, mod, isBetween, flag, setFlag, journal, addCounter, counter } from "./state.js";
import { changeRel } from "./sim.js";
import { SCENES, makeScene, sceneExtras, openScene } from "./scenes.js";
import { weatherOf } from "./calendar.js";
import { perdeAc, perdeUzak, oyunAdi, OYUN_SAYI } from "./perde.js";

export const PERDE_FROM = 1170, PERDE_TO = 1350;     // 19:30 – 22:30
const seen = () => flag("karagoz");
export const perdeOpen = () => isBetween(PERDE_FROM, PERDE_TO) && !seen();
const no = () => dayIndex() % OYUN_SAYI, ad = () => oyunAdi(no());

SCENES.karagoz = () => {
  const oyun = no(), isim = oyunAdi(oyun);
  const sc = makeScene({ title: _t("Karagöz oyunu · ") + isim, life: "karagoz", draw: (ctx, w, h) => perdeUzak(ctx, w, h) });
  sc.canLeave = () => !sc.busy; let basladi = false;
  async function oyna() {
    if (basladi) return; basladi = true;   // perde bir kez açılır
    const o = await perdeAc({ no: oyun, yagis: ["yagmur", "kar"].includes(weatherOf().id) }); if (R.scene !== sc) return; if (!o.bitti) return sc.leave();
    // Satırlar arasında saat akmaz; oyun bitince toplam yarım saat geçmiş olur.
    await sc.run({ title: _t("Oyun bitiyor, seyirciler alkışlıyor"), minutes: 30, kind: "sakin", mental: -12, physical: -2, traits: { sosyal: .6, zeka: .2, sabir: .2 }, live: false, real: 1.5, hemen: true });
    setFlag("karagoz"); addCounter("karagoz");
    if (counter("karagoz") === 1) journal(_t("İlk kez Karagöz oyununu izledin: ") + isim + ".", "eglence", ["karagoz"]);
    changeRel("anne", "sevgi", 1);
    sc.setText(_t`Perdenin arkasından hayalî çıkıp eğiliyor. Seyirciler gülüyor, alkışlıyor; muhafızlardan biri hâlâ Karagöz'ün sözünü tekrarlıyor: "${o.soz}"\n\nHayalî sana dönüp göz kırpıyor: "Perde bir aynadır, şehzadem. Gülen kendine güler."\n\nYarım saat su gibi geçti. Gülmek iyi geldi; zihnin dinlendi.`);
    sc.setChoices([{ text: _t("Avludan ayrıl"), fn: sc.leave }]);
  }
  sc.enter = () => { S.p.loc = "avlu"; sc.setText(["yagmur", "kar"].includes(weatherOf().id) ? _t("Yağış yüzünden Karagöz perdesi avlunun revakları altına kuruldu. Kandiller sönüyor.") : _t("Avluda kandiller sönüyor, perdenin arkasında bir ışık yanıyor.")); sc.setChoices([]); oyna(); };   // oyun kendiliğinden başlar; perdenin köşesindeki düğmeyle kalkılır
  return sc;
};

// Avluda seçenek ve sofradan sonra davet
sceneExtras.push((sc, place) => {
  if (place !== "avlu" || !isBetween(PERDE_FROM, PERDE_TO)) return null;
  if (seen()) return { text: _t("Karagöz oyunu"), disabled: true, reason: _t("Bu akşamkini izledin. Yarın yeni bir oyun var.") };
  return { text: _t("Karagöz oyununu izle: ") + ad() + _t(" (30 dk)"), gun: "perde", main: true, fn: () => { sc.leave(); if (!R.scene) openScene("karagoz"); } };
});
(hooks.dailyMore = hooks.dailyMore || []).push(() => !seen() && mod() < PERDE_TO ? { id: "perde", title: _t("Karagöz oyunu: ") + ad(), place: "avlu", from: PERDE_FROM, to: PERDE_TO } : null);
hooks.afterDinner = () => perdeOpen() ? { text: _t("Avluya, Karagöz oyununa geç (") + ad() + ")", main: true } : null;
