// Sahne resminin üstünde oynanan küçük oyunlar (tımar, ok, kılıç, yarış, cirit, av) sahne kapanınca dursun.
// Yoksa döngü #art'a çizmeye devam eder: yeni oyuna başlayan oyuncu annesinin odasında eski atı görür.
import { R } from "./state.js";

// dur(): döngüyü ve dinleyicileri kapatır. Dönen işlev resolve yerine kullanılır; bırakılan oyun sonuç vermez.
export function birakilir(resolve, dur) {
  let iptal = false;
  const birak = () => { iptal = true; if (R.birak === birak) R.birak = null; dur(); R.hold = false; };
  R.birak = birak;
  return v => { if (iptal) return; if (R.birak === birak) R.birak = null; resolve(v); };
}
// closeScene çağırır
export function oyunuBirak() {
  if (R.birak) R.birak();
  const s = document.getElementById("scene"); if (s) s.classList.remove("mg", "hunting");
}
