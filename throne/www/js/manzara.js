// Yıllar akarken görülen yerlerin sözleri. Her yer bir göstergenin durumunu anlatır:
// halk → çarşı, ordu → kışla, şan → saray bahçesi, hazine → liman (resimleri yolfilm.js'te).
import { _t } from "./i18n.js";

// v: 0…100 → 0 kötü, 1 orta, 2 iyi
export const hal = v => v < 32 ? 0 : v < 66 ? 1 : 2;
const SOZ = {
  h: [_t("Çarşı suskun, kepenkler kapalı."), _t("Çarşıda işler yolunda."), _t("Çarşıda şenlik var!")],
  o: [_t("Kazan devrildi, asker homurdanıyor."), _t("Kışlada düzen var."), _t("Yeniçeriler coşkuyla talimde!")],
  s: [_t("Elçiler artık uğramıyor."), _t("Sarayda sakin bir gün."), _t("Dört yandan elçi geliyor!")],
  p: [_t("Liman boş, gümrük suskun."), _t("Limana birkaç gemi yanaştı."), _t("Liman gemi dolu!")],
};
export const yolSoz = (o, v) => SOZ[o][hal(v)];
