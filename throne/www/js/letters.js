// Mektuplaşma: yazılan mektuba birkaç gün sonra cevap gelir.
import { _t, LOC } from "./i18n.js";
import { S, hooks, dayIndex, journal } from "./state.js";
import { minuteListeners, changeRel } from "./sim.js";

export const RECIPIENTS = { murad: _t("Ağabeyin Murad (Manisa)"), ismihan: _t("Ablan İsmihan (İstanbul)") };
export const TONES = { sicak: _t("Sıcak, kardeşçe"), saygili: _t("Saygılı, ağırbaşlı"), merak: _t("Haber sor") };

const REPLIES = {
  murad: {
    sicak: _t("Kardeşim, mektubun Manisa'ya güz yağmurlarıyla geldi. Oğlum Mehmed büyüyor; ağlayınca bütün saray ayağa kalkıyor. Sen ata binmeyi ihmal etme, bir gün geldiğimde yarışırız."),
    saygili: _t("Mektubunu aldım. Kalemin güzelleşmiş; hocana selamımı söyle. Babamızdan haber geldikçe bana yaz."),
    merak: _t("Sorduğun şeyleri yazamam, kardeşim. Mektuplar yolda çok el değiştirir. Yalnız şunu bil: bu günlerde sözünü tart, dilini tut."),
    taht: _t("Kardeşim, haberi aldın. Babamız artık padişah; ben de onun büyük oğlu olarak Manisa'da kalıyorum. Bu yeni düzende hepimize düşen, ona sadık kalmak. Anneme benden el öp."),
  },
  ismihan: {
    sicak: _t("Canım kardeşim, mektubunu okurken güldüm; hâlâ o yaramaz çocuksun. İstanbul'a güz geldi, Boğaz'dan serin rüzgâr esiyor. Annemizi üzme."),
    saygili: _t("Mektubun ne kadar ağırbaşlı! Büyümüşsün. Paşa seferde; ben de konakta onun dönüşünü bekliyorum."),
    merak: _t("Bana Paşa'yı soruyorsun. Ondan haber az geliyor, gelen de kısa. Ordunun dönüşü uzun sürecek galiba."),
    taht: _t("Kardeşim! İstanbul baştan başa babamızın adıyla çalkalanıyor. Ben de annemizin yanına gelmeyi umuyorum. Sen kendine iyi bak."),
  },
};

export function writeLetter(to, tone, fast = false) {
  const delay = fast ? 1 + Math.floor(Math.random() * 2) : 3 + Math.floor(Math.random() * 3);
  S.w.letters.out.push({ to, tone, day: dayIndex(), due: dayIndex() + delay, answered: false, after: !!S.w.counters.taht });
  journal((to === "murad" ? _t("Ağabeyin Murad'a") : _t("Ablan İsmihan'a")) + _t(" bir mektup yazdın (") + TONES[tone].toLocaleLowerCase(LOC) + "). " + (fast ? _t("Atlı ulakla, menzil menzil gönderildi.") : _t("Ulakla gönderildi.")), "aile", ["mektup"]);
  changeRel(to, "sevgi", 1);
}

export const unread = () => S.w.letters.inbox.filter(l => !l.read).length;

// Her sabah 09:00'da vadesi gelen mektuplar ulaşır.
minuteListeners.push(m => {
  if (m !== 540) return;
  for (const l of S.w.letters.out) {
    if (l.answered || l.due > dayIndex()) continue;
    l.answered = true;
    const key = l.after || S.w.counters.taht ? "taht" : l.tone;
    const text = REPLIES[l.to][key];
    S.w.letters.inbox.push({ from: l.to, day: dayIndex(), text, read: false });
    changeRel(l.to, "sevgi", 2); changeRel(l.to, "guven", 1);
    journal((l.to === "murad" ? _t("Murad'dan") : _t("İsmihan'dan")) + _t(" mektup geldi."), "aile", ["mektup"]);
    hooks.toast((l.to === "murad" ? _t("Ağabeyin Murad'dan") : _t("Ablan İsmihan'dan")) + _t(" mühürlü bir mektup geldi. Günlük sekmesinde açabilirsin."));
    hooks.sound("chime");
    if (hooks.letter) setTimeout(() => hooks.letter(S.w.letters.inbox.length - 1), 400);
  }
});
