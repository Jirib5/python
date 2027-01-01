// Ara sahneler 2 (1.44, resimleri 2.71): kuşatma (hücum, lağım, aman), kazan kaldırma, çöküş. toren.js FILM tablosuna eklenir.
// Kuşatmada işareti oyuncu verir: hücum düğmesi mehteri, fitil düğmesi patlamayı başlatır. Resimler filmkale.js ve filmisyan.js'te; burada sıra, yazı ve ses.
import { _t } from "./i18n.js";
import { tahtCiz, TAHT_BOS } from "./tahtodasi.js";
import { kusatmaTop, hucumBekle, hucumKos, lagimKaz, lagimPatla, amanVer, amanYirt } from "./filmkale.js";
import { kazanKaldir, kapiZorla } from "./filmisyan.js";
import { kenar, rs } from "./filmkit.js";
import { isik } from "./mimari.js";

// boş taht: dışarıdaki yangının kızıllığı odaya vurur, közler uçuşur
function bosTaht(c, w, h, t, g) {
  const z = 1.04 + t * 0.015; c.save(); c.translate(w / 2, h / 2); c.scale(z, z); c.translate(-w / 2, -h / 2); TAHT_BOS.v = true; try { tahtCiz(c, w, h, t, g, undefined, 1250); } finally { TAHT_BOS.v = false; } c.restore();
  c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = "#4a4468"; c.fillRect(0, 0, w, h); c.globalCompositeOperation = "lighter"; isik(c, w * 0.05, h * 0.6, h * 0.9, "255,110,40", 0.4 + 0.12 * Math.sin(t * 8)); c.restore();
  for (let i = 0; i < 24; i++) { const u = (t * 0.12 + rs(i)) % 1; c.fillStyle = `rgba(255,170,80,${0.7 * (1 - u)})`; c.fillRect(rs(i + 4) * w + Math.sin(t + i) * 8, h * (1 - u), 2.5, 2.5); } kenar(c, w, h);
}
const kare = (f, g, ek) => (c, w, h, t) => f(c, w, h, t, g, ek);
export const FILM2 = {
  kus: g => [{ len: 5, yazi: [[0.4, _t("Toplar surları dövüyor.")]], ses: [[0.1, "gok"], [1.9, "gok"], [3.5, "gok"]], ciz: kare(kusatmaTop, g) }],
  hucum: g => [
    { len: 0.9, ses: [[0.1, "davul"]], sec: () => [{ t: _t("⚔ Hücum!"), fn: () => null }], ciz: kare(hucumBekle, g) },
    { len: 5, yazi: [[0.6, _t("Gedikten içeri!")]], ses: [[0, "davul"], [0.9, "clang"], [1.8, "clang"], [2.6, "davul"], [3.6, "clang"]], kes: true, ciz: kare(hucumKos, g) }],
  lagim: g => [
    { len: 1.4, yazi: [[0.2, _t("Barut surun tam altında.")]], ses: [[0.2, "nefes"]], sec: () => [{ t: _t("🔥 Fitili yak"), fn: () => null }], ciz: kare(lagimKaz, g, -1) },
    { len: 2.4, ses: [[0, "nefes"], [0.8, "kalp"], [1.6, "kalp"]], kes: true, ciz: (c, w, h, t) => lagimKaz(c, w, h, t, g, t / 2.3) },
    { len: 4.2, yazi: [[1.6, _t("Sur çöktü.")]], ses: [[0.25, "gok"], [1.3, "kalabalik"]], ciz: kare(lagimPatla, g) }],
  amanok: g => [{ len: 4.6, yazi: [[0.8, _t("Anahtarlar gümüş tepside.")]], ses: [[0.3, "kapi"], [1.6, "chime"]], ciz: kare(amanVer, g) }],
  amanyok: g => [{ len: 4, yazi: [[0.8, _t("“Gelin de alın!”")]], ses: [[0.6, "page"], [1.4, "davul"]], ciz: kare(amanYirt, g) }],
  kazan: g => [{ len: 5, yazi: [[0.3, _t("At Meydanı. Gece.")], [2.4, _t("Yeniçeri çorbanı içmiyor.")]], ses: [[0.1, "kalabalik"], [0.9, "clang"], [1.4, "clang"], [2, "clang"], [3.2, "davul"]], ciz: kare(kazanKaldir, g) }],
  coktu: g => [
    { len: 4.4, yazi: [[0.3, _t("Kapı dayanmayacak.")]], ses: [[0.4, "stone"], [1, "stone"], [1.6, "kapi"], [2.2, "kalabalik"]], ciz: kare(kapiZorla, g) },
    { len: 4.2, yazi: [[0.6, _t("Taht boş kaldı.")]], ses: [[0.4, "nefes"], [2.2, "kalp"]], ciz: kare(bosTaht, g) }],
};
