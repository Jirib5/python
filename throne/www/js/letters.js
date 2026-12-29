// Mektuplaşma: yazılan mektuba birkaç gün sonra cevap gelir. Konular ve metinler mektupkonu.js'tedir.
import { _t, isEN } from "./i18n.js";
import { S, R, hooks, dayIndex, journal } from "./state.js";
import { minuteListeners, changeRel, growTrait } from "./sim.js";
import { KONU, konuBul, acikKonular, konuAcik, yakinlik } from "./mektupkonu.js";

export const RECIPIENTS = { murad: _t("Ağabeyin Murad (Manisa)"), ismihan: _t("Ablan İsmihan (İstanbul)"), sokollu: _t("Enişten Sokollu Mehmed Paşa (sadrazam)"), baba: _t("Baban Sultan Selim (İstanbul)") };
// Baban Kütahya'dayken ona mektup yazılmaz; tahta çıkıp İstanbul'a gidince yazılır.
export const recipients = () => Object.keys(RECIPIENTS).filter(k => k !== "baba" || S.w.counters.taht);
const TO = { murad: _t("Ağabeyin Murad'a"), ismihan: _t("Ablan İsmihan'a"), sokollu: _t("Sokollu Paşa'ya"), baba: _t("Babana") };
const FROM = { murad: _t("Murad'dan"), ismihan: _t("İsmihan'dan"), sokollu: _t("Sokollu Paşa'dan"), baba: _t("Babandan") };
const FROM_LONG = { murad: _t("Ağabeyin Murad'dan"), ismihan: _t("Ablan İsmihan'dan"), sokollu: _t("Sadrazam Sokollu Paşa'dan"), baba: _t("Baban Sultan Selim'den") };
const KIME = { murad: "your brother Murad", ismihan: "your sister İsmihan", sokollu: "Sokollu Pasha", baba: "your father" }, kime = to => isEN ? KIME[to] : TO[to];   // İngilizce cümle içinde

// Aynı kişiye günde bir mektup: ulak her sabah bir kez yola çıkar
export const bugunYazildi = to => S.w.letters.out.some(l => l.to === to && l.day === dayIndex());
export function writeLetter(to, konu, fast = false) {
  const delay = fast ? 1 + Math.floor(Math.random() * 2) : 3 + Math.floor(Math.random() * 3), k = konuBul(to, konu);
  S.w.letters.out.push({ to, konu, day: dayIndex(), due: dayIndex() + delay, answered: false });
  journal(_t`${kime(to)} mektup yazdın (${k.ad}). ` + (fast ? _t("Atlı ulakla, menzil menzil gönderildi.") : _t("Ulakla gönderildi.")), "aile", ["mektup"]);
  changeRel(to, "sevgi", 1);
}

const TITLE = { sokollu: _t("Sadrazam Sokollu Paşa'dan mektup"), baba: _t("Baban Sultan Selim'den mektup") };
export const letterTitle = from => TITLE[from] || from;
export const unread = () => S.w.letters.inbox.filter(l => !l.read).length;

// Yeni açılan konular: yakınlık arttıkça ve bir şey öğrendikçe haber verilir (ilk bakışta açık olanlar için değil)
function yeniKonular() {
  const L = S.w.letters, ilk = !L.ac, ac = L.ac ||= {}; let yeni = null;
  for (const to of recipients()) { const l = ac[to] ||= []; for (const k of KONU[to]) if (!l.includes(k.id) && konuAcik(to, k)) { l.push(k.id); if (!ilk && !k.gizli) yeni = [to, k]; } }
  if (yeni) hooks.toast("✉ " + _t`Yeni mektup konusu: ${yeni[1].ad} (${{ murad: _t("Murad"), ismihan: _t("İsmihan"), sokollu: _t("Sokollu Paşa"), baba: _t("Baban") }[yeni[0]]})`, 4200);
}

// Her sabah 09:00'da vadesi gelen mektuplar ulaşır.
minuteListeners.push(m => {
  if (m % 20 === 0 && !R.scene) yeniKonular();
  if (m !== 540) return;
  for (const l of S.w.letters.out) {
    if (l.answered || l.due > dayIndex()) continue;
    l.answered = true;
    const k = konuBul(l.to, l.konu) || konuBul(l.to, "hal"), n = Array.isArray(k.c) ? S.w.letters.inbox.filter(x => x.from === l.to && x.konu === k.id).length : 0, once = yakinlik(l.to);
    const text = Array.isArray(k.c) ? k.c[n % k.c.length] : k.c;
    changeRel(l.to, "sevgi", k.fx[0]); changeRel(l.to, "guven", k.fx[1]); if (k.fx[2]) changeRel(l.to, "saygi", k.fx[2]);
    for (const t in k.tr || {}) growTrait(t, k.tr[t]);
    if (k.ek) k.ek();
    S.w.letters.inbox.push({ from: l.to, day: dayIndex(), text, konu: k.id, yk: [once, yakinlik(l.to)], read: false });
    journal(_t`${isEN ? KIME[l.to] : FROM[l.to]} mektup geldi.`, "aile", ["mektup"]);
    hooks.toast("✉ " + _t`${isEN ? KIME[l.to] : FROM_LONG[l.to]} mektup`);
    hooks.sound("chime");
    if (hooks.letter) setTimeout(() => hooks.letter(S.w.letters.inbox.length - 1), 400);
  }
});
export { acikKonular };
