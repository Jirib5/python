// Mektuplaşma: yazılan mektuba birkaç gün sonra cevap gelir.
import { _t, LOC, isEN } from "./i18n.js";
import { S, hooks, dayIndex, journal } from "./state.js";
import { minuteListeners, changeRel } from "./sim.js";

export const RECIPIENTS = { murad: _t("Ağabeyin Murad (Manisa)"), ismihan: _t("Ablan İsmihan (İstanbul)"), sokollu: _t("Enişten Sokollu Mehmed Paşa (sadrazam)"), baba: _t("Baban Sultan Selim (İstanbul)") };
// Baban Kütahya'dayken ona mektup yazılmaz; tahta çıkıp İstanbul'a gidince yazılır.
export const recipients = () => Object.keys(RECIPIENTS).filter(k => k !== "baba" || S.w.counters.taht);
const TO = { murad: _t("Ağabeyin Murad'a"), ismihan: _t("Ablan İsmihan'a"), sokollu: _t("Sokollu Paşa'ya"), baba: _t("Babana") };
const FROM = { murad: _t("Murad'dan"), ismihan: _t("İsmihan'dan"), sokollu: _t("Sokollu Paşa'dan"), baba: _t("Babandan") };
const FROM_LONG = { murad: _t("Ağabeyin Murad'dan"), ismihan: _t("Ablan İsmihan'dan"), sokollu: _t("Sadrazam Sokollu Paşa'dan"), baba: _t("Baban Sultan Selim'den") };
const KIME = { murad: "your brother Murad", ismihan: "your sister İsmihan", sokollu: "Sokollu Pasha", baba: "your father" }, kime = to => isEN ? KIME[to] : TO[to];   // İngilizce cümle içinde
// Sokollu ağırbaşlı mektubu sever, laubaliliği ve soru sormayı sevmez.
const GAIN = { sokollu: { sicak: [1, 0], saygili: [1, 4], merak: [0, -1] }, baba: { sicak: [3, 1], saygili: [1, 2], merak: [0, 0] } };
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
  sokollu: {
    sicak: _t("Şehzadem, mektubunuz ulaştı. Ablanız sizi sık sık anar. Yalnız şunu bilin: bir sadrazamın mektubu herkesin gözü önündedir. Kısa yazarsam gücenmeyin."),
    saygili: _t("Şehzadem, mektubunuzu dikkatle okudum. Sancağın işlerini sorup öğrenmeniz devlete hizmettir. Kütahya'nın kadısından ve defterdarından sizin hakkınızda iyi sözler duyuyorum. Böyle devam edin."),
    merak: _t("Şehzadem, sorduklarınız mektuba yazılacak şeyler değil. Devletin işleri divanda konuşulur. Size öğüdüm: az sorun, çok dinleyin."),
    taht: _t("Şehzadem, devlet yeni padişahımıza emanet. Ben de onun kuluyum. Sizden ricam, sancağınızda adaletle hükmetmeniz. Kulağıma iyi haberler gelsin."),
  },
  baba: {
    sicak: _t("Oğlum, mektubunu okurken Kütahya'nın bahçesi geldi gözümün önüne. Burada her şey mermer ve tören; orada sen vardın. Annene benden selam söyle."),
    saygili: _t("Mektubunu aldım. Yazın düzelmiş, sözün yerinde. Hocanı dinle, ata binmeyi bırakma. Seni unutmadım."),
    merak: _t("Bana İstanbul'u soruyorsun. Kalabalık, yorucu, gürültülü. Paşalar her gün başka bir şey ister. Sen sancağına bak."),
    taht: _t("Oğlum, mektubunu aldım. Saltanat ağır bir yük; seni burada görmek isterdim. Sancağında iyi işler yap ki adın bana kadar gelsin."),
  },
};

export function writeLetter(to, tone, fast = false) {
  const delay = fast ? 1 + Math.floor(Math.random() * 2) : 3 + Math.floor(Math.random() * 3);
  S.w.letters.out.push({ to, tone, day: dayIndex(), due: dayIndex() + delay, answered: false, after: !!S.w.counters.taht });
  journal(_t`${kime(to)} mektup yazdın (${TONES[tone].toLocaleLowerCase(LOC)}). ` + (fast ? _t("Atlı ulakla, menzil menzil gönderildi.") : _t("Ulakla gönderildi.")), "aile", ["mektup"]);
  changeRel(to, "sevgi", 1);
  const gn = (GAIN[to] || {})[tone]; if (gn) { changeRel(to, "sevgi", gn[0]); changeRel(to, "guven", gn[1]); }
}

const TITLE = { sokollu: _t("Sadrazam Sokollu Paşa'dan mektup"), baba: _t("Baban Sultan Selim'den mektup") };
export const letterTitle = from => TITLE[from] || from;
export const unread = () => S.w.letters.inbox.filter(l => !l.read).length;

// Her sabah 09:00'da vadesi gelen mektuplar ulaşır.
minuteListeners.push(m => {
  if (m !== 540) return;
  for (const l of S.w.letters.out) {
    if (l.answered || l.due > dayIndex()) continue;
    l.answered = true;
    const key = (l.after || S.w.counters.taht) && l.to !== "baba" ? "taht" : l.tone;
    const text = (l.to === "sokollu" && !S.w.counters.taht ? _t("Zigetvar ordugâhından.") + "\n\n" : "") + REPLIES[l.to][key];
    S.w.letters.inbox.push({ from: l.to, day: dayIndex(), text, read: false });
    changeRel(l.to, "sevgi", 2); changeRel(l.to, "guven", 1);
    journal(_t`${isEN ? KIME[l.to] : FROM[l.to]} mektup geldi.`, "aile", ["mektup"]);
    hooks.toast("✉ " + _t`${isEN ? KIME[l.to] : FROM_LONG[l.to]} mektup`);
    hooks.sound("chime");
    if (hooks.letter) setTimeout(() => hooks.letter(S.w.letters.inbox.length - 1), 400);
  }
});
