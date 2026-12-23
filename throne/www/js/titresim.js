// Titreşim: destekleyen telefonlarda (Android) kısa titreşim. Ayarlardan kapatılabilir.
// iPhone tarayıcıları sayfaların titreşimine izin vermez; orada ekran sallanması ve ses aynı işi görür.
import { settings } from "./audio.js";
export const titrerMi = () => typeof navigator !== "undefined" && typeof navigator.vibrate === "function";
export function titre(desen) {
  if (settings.titresim === false) return false;
  try {
    const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;   // uygulama olarak paketlenirse
    if (H && H.vibrate) { H.vibrate({ duration: Array.isArray(desen) ? desen.reduce((a, b) => a + b, 0) : desen }); return true; }
    return titrerMi() ? navigator.vibrate(desen) : false;
  } catch (e) { return false; }
}
