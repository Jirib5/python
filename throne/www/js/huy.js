// Dört şehzadenin huyu: seçme ekranındaki tanıtım, başlangıçta biraz iyi olduğu yan ve açılış yazısındaki kendi satırı.
// Konuşmalardaki kendi sözleri: huysoz.js
import { _t } from "./i18n.js";
import { benKim } from "./sehzadeler.js";

// ad: lakabı · im: simgesi (kendi sözlerinin yanında da durur) · huy: nasıl biri · soz: kendi sözü · ilk: başlangıçta artı · acilis: açılış yazısındaki satır · ifade: seçilince yüzü · ses: seçilince duyulan
export const HUY = {
  Korkud: { ad: _t("Kalem ehli"), im: "🪶", ilk: { zeka: 3 }, ifade: "sakin", ses: "page",
    huy: _t("Önce okursun, sonra konuşursun. Cevabı kitapta ararsın, çoğu zaman da bulursun."),
    soz: _t("Kılıç bir gün keser, söz bin yıl."),
    acilis: _t("Adın Korkud. Kitapların arasında büyüdün. Sarayda bir şey bilinmek istenince önce sana bakarlar.") },
  Ahmed: { ad: _t("Gönül ehli"), im: "❤", ilk: { sosyal: 3 }, ifade: "mutlu", ses: "chime",
    huy: _t("Sarayda adını bilmediğin kimse yok. Güldürdüğün insan sana kapısını açar."),
    soz: _t("Bir gönül almak, bir kale almaktan zordur."),
    acilis: _t("Adın Ahmed. Aşçının çırağından muhafıza kadar herkes seni görünce gülümser. Saray da insanlardan yapılır.") },
  Orhan: { ad: _t("Kılıç ehli"), im: "⚔", ilk: { cesaret: 3 }, ifade: "gururlu", ses: "clang",
    huy: _t("Aklına geleni söylersin, söylediğini yaparsın. Kaşındaki iz talim meydanından kalma."),
    soz: _t("Söz uzarsa kılıç paslanır."),
    acilis: _t("Adın Orhan. Yürümeyi talim meydanında öğrendin. Önüne kapı çıkınca beklemezsin, itersin.") },
  Yakub: { ad: _t("Sır ehli"), im: "👁", ilk: { gozlem: 3 }, ifade: "sakin", ses: "stone",
    huy: _t("Az konuşur, çok görürsün. Herkes birbirini dinlerken sen kapıya bakarsın."),
    soz: _t("Duvarın kulağı vardır. Ben de duvarı dinlerim."),
    acilis: _t("Adın Yakub. Herkes konuşurken sen susar, bakarsın. Bu sarayda en çok susanlar bilir.") },
};
export const huy = (ad = benKim()) => HUY[ad] || HUY.Korkud;
