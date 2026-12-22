// Söylentiler: şehzadenin itibarı ve başardıkları arka plandaki insanların ağzına düşer.
// "Duydun mu, şehzademiz cirit atmada birinci olmuş!" — "Duydum duydum, duymaz olur muyum hiç!"
import { _t } from "./i18n.js";
import { S } from "./state.js";
import { minuteListeners } from "./sim.js";
import { fame } from "./life.js";
import { itibar } from "./horse.js";

const won = o => Object.values(o || {}).reduce((a, b) => a + (b || 0), 0);
function build() {
  if (!S || !S.w) return [];
  const it = itibar(), c = S.w.counters || {}, out = [];
  const races = Object.keys((S.w.race && S.w.race.won) || {}).length;
  const cirit = won(S.w.cirit && S.w.cirit.won), arch = (S.w.okcu && S.w.okcu.wins) || 0;
  if (races) out.push([_t("Duydun mu? Şehzademiz at koşusunda birinci gelmiş!"), _t("Duydum duydum, duymaz olur muyum hiç!")]);
  if (cirit) out.push([_t("Şehzademiz cirit meydanında herkesi geçmiş, öyle mi?"), _t("Gözümle gördüm! Atın üstünde kuş gibiydi.")]);
  if (arch) out.push([_t("Okmeydanında birinci şehzademizmiş!"), _t("Kemankeşler bile parmak ısırmış, derler.")]);
  if ((c.kilic_zafer || 0) >= 1) out.push([_t("Zırhlı Bali'yi kılıçta yenmiş, şehzademiz!"), _t("Bali hâlâ sırtını ovuyormuş.")]);
  if ((c.adalet || 0) >= 2) out.push([_t("Şehzade divanda adil karar vermiş."), _t("Allah razı olsun, garibin hakkını gözetmiş.")]);
  if ((c.tarif || 0) >= 2) out.push([_t("Şehzade mutfağa girip kendi eliyle yemek pişiriyormuş."), _t("Hüseyin Usta övüp duruyor, vallahi.")]);
  if (it >= 30) out.push([_t("Şehzademizin adı çarşıda da duyulur oldu."), _t("Hayırlı bir evlat, maşallah.")]);
  if (it >= 50) out.push([_t("Sancak beyi bile şehzadeyi soruyormuş."), _t("Sözü dinlenir oldu artık.")]);
  if (it >= 70) out.push([_t("Kütahya'da şehzadeyi tanımayan kalmadı."), _t("İstanbul'a kadar gitmiş namı.")]);
  return out;
}
let last = -1;
minuteListeners.push(m => {
  if (m % 30 && last >= 0) return;
  last = m; fame.pairs = build();
});
