// İlk gece gelen gizli ulak: nal sesiyle uyanırsın, avluya meşaleli atlılar girer.
// Pencereden izle, babanın kapısına sokul (nöbetçi başını çevirince ilerle) ya da yatağa dön.
// Sabah 06:00: "Baban yok" sahnesi; ikinci bölüm bundan sonra açılır.
// Resimler gecefilm.js'te; burada yazılar, düğmeler ve kapıya sokulma oyunu var.
import { _t } from "./i18n.js";
import { S, R, hooks, isteMi, journal } from "./state.js";
import { minuteListeners, wakeEarly, growTrait, sleep, sleepOptions, sleepBlock, setLoc } from "./sim.js";
import { calloutOpen } from "./callout.js";
import { sound } from "./audio.js";
import { bicim, kare, AVLU_GECE, ODA_GECE, KORIDOR, ARALIK, SABAH } from "./gecefilm.js";

// ---- tam ekran perde
function perde(ilk, ilkSt = {}) {
  const ov = document.createElement("div"); ov.className = "ulak"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", _t("Gece gelen ulak"));
  ov.innerHTML = `<canvas aria-hidden="true"></canvas><div class="ulk"><small></small><h2></h2><p></p><div class="ulb"></div></div>`; document.body.appendChild(ov);
  const cv = ov.querySelector("canvas"), pano = ov.querySelector(".ulk"); let alive = true, t0 = performance.now(), sahne = ilk, st = ilkSt, last = 0, pn = 0, eski = null; R.hold = true;
  // resim, yazının kapatmadığı yere sığar: yatay telefonda soluna, öbür ekranlarda üstüne
  const loop = now => {
    if (!alive) return; requestAnimationFrame(loop); if (now - last < 30) return; last = now; const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (cv.width !== Math.round(w * d)) cv.width = Math.round(w * d); if (cv.height !== Math.round(h * d)) cv.height = Math.round(h * d);
    const c = cv.getContext("2d"), yan = bicim(w, h) === "yan", t = Math.max(0, (now - t0) / 1000), P1 = pano.offsetHeight; pn = pn && Math.abs(P1 - pn) > 1 ? pn + (P1 - pn) * 0.2 : P1; c.setTransform(d, 0, 0, d, 0, 0); kare(c, w, h, sahne, t, st, yan ? { x: 0, y: 0, w: Math.max(200, pano.offsetLeft - 8), h } : { x: 0, y: 0, w, h: Math.max(180, h - pn - 26) });
    const kr = eski && t < 0.45 ? 1 - t / 0.45 : 0; if (kr) { c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = `rgba(6,6,16,${kr})`; c.fillRect(0, 0, w, h); }   // sahne değişirken kısa karartma
  };
  const P = { ov,
    sahne(yeni, yst = {}) { eski = sahne; sahne = yeni; st = yst; t0 = performance.now(); },
    yaz(k, h, p, btn) { ov.querySelector("small").textContent = k; ov.querySelector("h2").textContent = h; ov.querySelector("p").textContent = p; const b = ov.querySelector(".ulb"); b.innerHTML = ""; btn.forEach(([tx, fn], i) => { const e = document.createElement("button"); e.type = "button"; e.className = "b" + (i ? "" : " main"); e.textContent = tx; e.onclick = () => { sound("click"); fn(); }; b.appendChild(e); }); const f = b.querySelector("button"); if (f) f.focus({ preventScroll: true }); },
    kapat() { ov.classList.add("out"); setTimeout(() => { alive = false; ov.remove(); R.hold = false; hooks.render(); }, 450); } };
  requestAnimationFrame(loop); return P;
}
const nallar = n => { for (let i = 0; i < n; i++) setTimeout(() => sound("nal"), i * 330); };

export function ulakGecesi(uyuyordu) {
  const c = S.w.counters; c.ulak = 2; R.ulakAcik = true;
  const disari = !uyuyordu && S.p.loc !== "oda";   // dışarıdaysan yorgan da pencere de yok: avluda karşılaşırsın
  const P = perde(disari ? AVLU_GECE : ODA_GECE, disari ? { disari } : { uyku: uyuyordu }), kic = _t("Saat 22:45");
  nallar(9);
  const bitir = yatak => { P.kapat(); R.ulakAcik = false; if (yatak) setTimeout(() => { if (sleepBlock()) return; const o = sleepOptions()[0]; if (o) sleep(o.minutes); }, 520); };
  const yat = disari ? _t("Odana dön, yat") : _t("Yatağına dön");
  const son = () => [[yat, () => bitir(true)], ...(uyuyordu ? [] : [[_t("Ayakta kal"), () => bitir(false)]])];
  const izle = () => {
    if (!disari) { P.sahne(AVLU_GECE); nallar(14); } c.ulak_izledi = 1; const g = growTrait("gozlem", 0.6);
    P.yaz(kic, _t("Avluya üç atlı girdi"), _t("Üstleri toz içinde; atların ağzı köpürmüş. En öndeki, göğsünden katlanmış bir kâğıt çıkarıp muhafıza gösterdi. Muhafız tek söz etmeden yol verdi."), [[_t("Babanın kapısına sokul"), kapi], [yat, () => { journal(_t("Gece avluya üç tozlu atlı girdi. Birinin elinde mühürlü bir kâğıt vardı; muhafız sormadan yol verdi."), "gozlem", ["ulak"]); bitir(true); }]]); return g;
  };
  const kapi = () => {
    const st = { adim: 0, bak: false, don: false, giyik: disari }; let hak = S.p.traits.cesaret >= 12 ? 2 : 1, dur = false, tm = 0;
    P.sahne(KORIDOR, st);
    const goz = Math.min(1, S.p.traits.gozlem / 40);
    const dongu = () => { if (dur) return; st.bak = !st.bak; st.don = false; const ms = st.bak ? 1300 : 1500 + goz * 1100 + Math.random() * 700; tm = setTimeout(() => { if (dur) return; st.don = true; tm = setTimeout(dongu, 420); }, ms); };
    st.bak = true; dongu();
    const yakala = () => { dur = true; clearTimeout(tm); st.bak = true; st.don = st.gordu = true; growTrait("cesaret", 0.3); if (disari) setLoc("oda"); P.yaz(kic, _t("Muhafız seni gördü"), _t("\"Şehzadem, bu saatte ayakta kalmayın.\" Sesi yumuşaktı ama yolunu kesti. Seni odana kadar götürdü; arkanda kapı kapandı."), son()); journal(_t("Gece ulak gelince babanın kapısına sokuldun; muhafız seni görüp odana götürdü. Kapının ardında kimse yüksek sesle konuşmuyordu."), "gozlem", ["ulak"]); };
    const adim = () => {
      if (dur) return;
      if (st.bak) { if (--hak <= 0) return yakala(); P.ov.querySelector("p").textContent = _t("Muhafız başını kaldırdı! Sütunun arkasında nefesini tuttun; bir daha olursa görülürsün."); return; }
      st.adim++; sound("step", "tas"); if (st.adim < 3) return;
      dur = true; clearTimeout(tm); st.bak = false; st.don = false; P.sahne(ARALIK, { giyik: disari }); c.ulak_gordu = 1; growTrait("gozlem", 1.2); growTrait("cesaret", 1.2);
      P.yaz(kic, _t("Kapı aralık"), _t("Baban minderinde, elinde mühürlü bir mektup. Mühür kırmızı mumdan ve Kütahya'da hiç görmediğin türden. Baban başını kaldırmadan konuştu: \"Atları hazırlayın. Kimse bilmeyecek.\""), son());
      journal(_t("Gece babanın kapısına kadar sokuldun. Elinde kırmızı mumla mühürlenmiş, yabancı bir mektup vardı. \"Atları hazırlayın, kimse bilmeyecek\" dedi."), "gozlem", ["ulak"]);
    };
    P.yaz(kic, _t("Babanın kapısı"), _t("Muhafız arkasını döndüğünde bir sütun ilerle. Sana bakarken kıpırdama."), [[_t("İlerle"), adim], [_t("Vazgeç, dön"), () => { dur = true; clearTimeout(tm); bitir(true); }]]);
  };
  if (disari) {
    nallar(14);
    return P.yaz(kic, _t("Avluda nal sesleri"), S.p.loc === "avlu" ? _t("Büyük kapı bu saatte açılmaz. Şimdi açıldı; meşaleli üç atlı tek sıra içeri giriyor. Seni henüz görmediler.") : _t("Nal seslerine kulak verip avluya çıktın. Bu saatte açılmayan büyük kapı açık; meşaleli üç atlı tek sıra içeri giriyor."),
      [[_t("Kenara çekil, izle"), izle], [_t("Babanın kapısına sokul"), kapi], [_t("Görmezden gel, yürü"), () => { journal(_t("Gece avluya meşaleli üç atlı girdi. Başını çevirip yoluna gittin; arkandan kapı kapandı."), "gozlem", ["ulak"]); bitir(false); }]]);
  }
  P.yaz(kic, uyuyordu ? _t("Nal sesleriyle uyandın") : _t("Avluda nal sesleri"), _t("Gecenin bu vaktinde saraya kimse gelmez. Kafesin ardında meşale ışığı oynuyor."), [[_t("Pencereden bak"), izle], [_t("Babanın kapısına sokul"), kapi],
    [uyuyordu ? _t("Yorganı başına çek") : _t("Kandili söndür, yat"), () => { journal(_t("Gece avludan nal sesleri geldi, pencerende meşale ışığı oynadı. Kalkıp bakmadın."), "gozlem", ["ulak"]); bitir(true); }]]);
}
export function babaYok() {
  const c = S.w.counters; c.sabah = 2; R.ulakAcik = true; const P = perde(SABAH, { sir: !!c.ulak_gordu });
  P.yaz(_t("Saat 06:00"), _t("Baban yok"), c.ulak_gordu ? _t("Gece birkaç adamıyla çıkıp gitmiş. O mühürlü mektubu bir sen gördün; bunu kimseye söylemedin.") : _t("Gece birkaç adamıyla çıkıp gitmiş. Taşların üstünde nal izleri kalmış. Nereye gittiğini sorduğunda herkes susuyor."), [[_t("Devam"), () => { P.kapat(); R.ulakAcik = false; }]]);
}
// sahneler oyuncu boşa çıkınca açılır: oyun ya da ders yarıda kesilmez
export const ulakBekler = () => !!S && !R.ulakAcik && S.p.state === "uyanik" && (S.w.counters.ulak === 1 || S.w.counters.sabah === 1);
export function ulakAc() { if (!ulakBekler()) return false; const c = S.w.counters; if (c.sabah === 1) { if (c.ulak === 1) c.ulak = 2; babaYok(); } else ulakGecesi(!!R.ulakUyku); R.ulakUyku = false; return true; }
hooks.ulakGel = () => { S.w.counters.ulak = 1; if (S.p.state === "uyuyor") { R.ulakUyku = true; wakeEarly(); } };
hooks.ulakAc = ulakAc;
minuteListeners.push(() => { if (ulakBekler() && !R.scene && !R.travelling && !isteMi() && !R.hold && !calloutOpen()) ulakAc(); });
