// aksam.js (2.5.1): saltanat saati akşama dönünce sayfanın resmi de döner. Dışarıdaki sayfalar laciverde, içeridekiler mum ışığına (oyunlar.css: --ak, --gc).
import { k01 } from "./canli.js";
// a: akşam kızıllığı, g: gece; saray haritasındaki aksamIsigi ile aynı saatler
export const aksamKat = dk => ({ a: k01((dk - 1020) / 120) * k01((1290 - dk) / 90), g: k01((dk - 1140) / 180) });
export function aksamYaz(kok, dk, solma = 1) {
  const e = kok && (kok.id === "rw-taht" ? kok : kok.querySelector(".im-l, .hero")); if (!e) return;
  const { a, g } = aksamKat(dk), A = a.toFixed(2), B = (g * solma).toFixed(2), k = A + " " + B; if (e.dataset.isik === k) return;
  e.dataset.isik = k; e.style.setProperty("--ak", A); e.style.setProperty("--gc", B);
}
