// İlk gece (2.61): yeni oyunun oynanan açılışı. Şehzade seçilir seçilmez karanlık oda: tıkırtı → mumu yak → kapının altından kara mühürlü mektup → anahtar deliği → göz.
//  Ertesi sabah gelen gerçek mektubun (karamektup.js) habercisidir. Yaklaşık yirmi saniye; "Geç" ile atlanır. Kayda hiçbir şey yazmaz.
//  Evre O.e: 0 karanlık (muma dokun) · 1 aydınlık (mektuba dokun) · 2 (anahtar deliğine dokun) · 3 delikten bakış · 4 bitiş. O.et = evrenin başladığı an.
import { _t } from "./i18n.js";
import { isik } from "./elmasa.js";
import { SEHZADE } from "./sehzadeler.js";
import { duzen, odaKare, yakin, delikKare, ilkBosalt } from "./ilkgeceart.js";
import { sound } from "./audio.js";
import { titre } from "./titresim.js";

export function ilkGece(bitti, ad) {
  const kok = document.createElement("div"); kok.id = "igc"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-label", _t("İlk gece"));
  kok.innerHTML = `<canvas></canvas><p class="igc-s" aria-live="polite"></p><button type="button" class="b s" id="igc-gec">${_t("Geç")} ▸</button>`; document.body.appendChild(kok);
  const cv = kok.querySelector("canvas"), c = cv.getContext("2d"), yazi = kok.querySelector(".igc-s"), O = { e: 0, et: 0, t: 0, ses: {} }; let raf = 0, bas = 0, son = false; const P = SEHZADE[ad] || {}, kol = { skin: P.skin, trim: P.robe };   // elin teni ve gecelik yeninin biyesi seçilen şehzadenin
  const soz = m => { if (O.m === m) return; O.m = m; yazi.classList.remove("on"); void yazi.offsetWidth; yazi.textContent = m; if (m) yazi.classList.add("on"); }, birkez = (k, f) => { if (!O.ses[k]) { O.ses[k] = 1; f(); } };
  const cik = () => { if (son) return; son = true; cancelAnimationFrame(raf); document.removeEventListener("keydown", tus, true); bitti(); kok.classList.add("out"); setTimeout(() => { kok.remove(); ilkBosalt(); }, 700); };
  const evre = e => { O.e = e; O.et = O.t; }, ileri = () => { if (O.e === 0 && O.t > 1.2) { evre(1); sound("ates"); titre(15); } else if (O.e === 1 && O.t - O.et > 2.2) { evre(2); sound("page"); titre(20); } else if (O.e === 2 && O.t - O.et > 1.6) { evre(3); sound("step"); } };
  const tus = e => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cik(); } else if (e.key === "Enter" || e.key === " ") { if (e.target && e.target.id === "igc-gec") return; e.preventDefault(); ileri(); } };
  kok.querySelector("#igc-gec").onclick = () => { sound("click"); cik(); }; cv.addEventListener("pointerdown", ileri); document.addEventListener("keydown", tus, true);
  const kare = z => {
    if (son) return; raf = requestAnimationFrame(kare); if (!bas) bas = z; O.t = Math.max(0, (z - bas) / 1000); const vw = kok.clientWidth || 640, vh = kok.clientHeight || 360, d = Math.min(2, window.devicePixelRatio || 1), dik = vh > vw, W = dik ? 360 : 360 * vw / vh, H = dik ? 360 * vh / vw : 360;
    if (cv.width !== Math.round(vw * d) || cv.height !== Math.round(vh * d)) { cv.width = Math.round(vw * d); cv.height = Math.round(vh * d); } const k = cv.width / W; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); const u = O.t - O.et;
    if (O.e === 0) { soz(O.t < 1.1 ? "" : _t("Karanlıkta bir tıkırtı…")); if (O.t > 0.5) birkez("a", () => sound("step")); if (O.t > 1.3) birkez("b", () => sound("wood")); if (O.t > 3) birkez("c", () => sound("kalp")); }
    if (O.e === 1) { soz(u < 1 ? "" : _t("Kapının altından bir mektup süzüldü.")); if (u > 0.9) birkez("d", () => sound("page")); }
    if (O.e === 2) { soz(u < 0.5 ? "" : _t("Elin değmeden geri çekildi. Dışarıda biri var.")); if (u > 0.8) birkez("e", () => sound("kalp")); }
    if (O.e < 3) { odaKare(c, W, H, O, u, kol); const D = duzen(W, H); if (O.e === 0 && O.t > 1.2) dokun(c, D.mx, D.my - 2, O.t); if (O.e === 1 && u > 2.2) dokun(c, D.zy, D.my1, O.t); if (O.e === 2 && u > 1.6) dokun(c, D.kx, D.ky, O.t); return; }
    if (u < 1.1) { soz(""); yakin(c, W, H, u / 1.1, O); return; }
    const v = u - 1.1; delikKare(c, W, H, O, v); if (v > 1 && v < 2) birkez("h", () => sound("step")); if (v > 2.3) birkez("g", () => { sound("clang"); titre([80, 40, 160]); }); if (v > 3.4) soz(_t("“Daha değil, şehzadem.”")); if (v > 5.2) birkez("i", () => sound("kilitdon")); if (v > 6.1) cik();
  };
  raf = requestAnimationFrame(kare); setTimeout(() => sound("nefes"), 200);
}
function dokun(c, x, y, t) { const q = 6 * Math.abs(Math.sin(t * 3)); isik(c, x, y, 30 + q, "255,226,150", 0.34); c.strokeStyle = `rgba(255,232,170,${0.9 - q / 9})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 15 + q * 1.6, 0, 7); c.stroke(); }   // dokunulacak yer
