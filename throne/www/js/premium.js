// Premium ve reklam iskeleti.
// Bu web sürümünde gerçek ödeme ve gerçek reklam YOKTUR. Mağaza sürümünde (Google Play)
// isPremium() Play Billing'deki tek seferlik "premium" ürününe, rewardedAd() AdMob'un
// ödüllü reklamına bağlanır (ayrıntılar: PREMIUM.md).
// İlke: ücretsiz oyuncu hikâyenin ve saltanatın tamamını oynar. Premium yalnızca rahatlık
// ve zaman kazandırır; güç satmaz. Reklam hiçbir zaman zorla gösterilmez, hep oyuncu ister.
import { _t } from "./i18n.js";
import { R } from "./state.js";

const KEY = "throne-premium";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } };
const write = o => { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), ...o })); } catch (e) {} };

export const isPremium = () => !!read().on;
// Mağaza sürümünde satın alma doğrulanınca çağrılır. Burada yalnızca deneme anahtarıdır.
export const setPremium = v => write({ on: !!v, since: v ? Date.now() : 0 });

// ---------- ödüllü reklam (yer tutucu)
// Premium oyuncu reklam görmeden ödülü alır. Ücretsiz oyuncu isterse 5 saniyelik bir reklam
// izler (burada taklit edilir). Günlük üst sınır, oyuncuyu reklama boğmamak içindir.
export const AD_DAILY_CAP = 8;
const realDay = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
export function adsLeftToday() {
  const a = read().ads || {};
  return a.day === realDay() ? Math.max(0, AD_DAILY_CAP - a.n) : AD_DAILY_CAP;
}
let adBusy = false;
export function rewardedAd(placement) {
  if (isPremium()) return Promise.resolve(true);
  if (adBusy || adsLeftToday() <= 0) return Promise.resolve(false);
  adBusy = true;
  const held = R.hold; R.hold = true;
  return new Promise(resolve => {
    const ov = document.createElement("div");
    ov.id = "adov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", _t("Reklam"));
    ov.innerHTML = _t`<div class="ad-box"><small>Reklam · örnek alan</small><b>Burada kısa bir video reklam oynar.</b>`
      + _t`<p>Mağaza sürümünde bu alana gerçek, ödüllü bir reklam gelir. Reklamı sonuna kadar izlersen ödülünü alırsın; kapatırsan hiçbir şey kaybetmezsin.</p>`
      + `<div class="ad-count" aria-live="polite">5</div>`
      + _t`<div class="ad-acts"><button type="button" class="b s" data-ad="close">Vazgeç</button><button type="button" class="b main" data-ad="take" disabled>Ödülü al</button></div></div>`;
    document.body.appendChild(ov);
    let n = 5;
    const cnt = ov.querySelector(".ad-count"), take = ov.querySelector("[data-ad=take]");
    const iv = setInterval(() => { n--; cnt.textContent = n > 0 ? n : "✓"; if (n <= 0) { clearInterval(iv); take.disabled = false; take.focus({ preventScroll: true }); } }, 1000);
    const end = ok => {
      clearInterval(iv); ov.remove(); adBusy = false; R.hold = held;
      if (ok) { const a = read().ads || {}; write({ ads: a.day === realDay() ? { day: a.day, n: a.n + 1 } : { day: realDay(), n: 1 } }); }
      resolve(ok);
    };
    ov.addEventListener("click", e => { const b = e.target.closest("[data-ad]"); if (!b || b.disabled) return; end(b.dataset.ad === "take"); });
    void placement;
  });
}

// ---------- zaman: duraklatma yok
// Konuşma, sahne, çarşı ya da bir pencere açıkken saat kendiliğinden durur; bir iş yaparken akar.
// Uygulamadan çıkınca da durur. Bu yüzden duraklatma düğmesi ve hakkı kalktı.

// ---------- hız (Premium): 2× herkese açık; 3× ve 5× Premium
export const SPEEDS = [1, 2, 3, 5];
const hizlar = () => isPremium() ? SPEEDS : SPEEDS.slice(0, 2);
export const speedMult = () => { const v = read().speed; return hizlar().includes(v) ? v : 1; };
export const nextSpeed = () => { const L = hizlar(), i = L.indexOf(speedMult()); write({ speed: L[(i + 1) % L.length] }); return speedMult(); };

// ---------- destekçi paketi (tek seferlik; mağaza sürümünde ayrı ürün)
// Bütün kozmetikler ve bütün atlar (hepsine hemen binilir). Güç ya da akçe vermez.
// Yalnız destekçilere: kurucu kaftanı, kurucu çulu, odana kurucu sancağı; "Kurucu destekçi" mührü;
// oyun sonunda destekçiler listesinde adın; sıradaki içeriğe oy.
export const isSupporter = () => !!read().sup;
export const setSupporter = v => write({ sup: !!v });
export const VOTE_OPTS = [["cirit", _t("Cirit: atlı takım oyunu")], ["sancak", _t("Sancak işleri")], ["kutahya", _t("Kütahya şehri")]];
export const myVote = () => read().vote || "";
export const castVote = id => write({ vote: id });

// ---------- premium kozmetikleri: premium oyuncu her günlük ihsanda bir tane daha açar
export const premiumCos = () => read().cos || [];
export const addPremiumCos = id => { const c = premiumCos(); if (!c.includes(id)) write({ cos: [...c, id] }); };

// ---------- dokununca hızlandırma (Premium)
// Premium: animasyonlu bir işte resme dokununca iş neredeyse anında biter.
// Ücretsiz: dokunmak işi hızlandırmaz; işlerin olağan süresi zaten kısadır. İsteyen kısa bir
// reklamla o tek işi hızlandırabilir (günlük reklam sınırına sayılır). Hiçbir iş bunun için uzatılmaz.
export function hurryRate(sp) {
  if (isPremium() || sp.adHurry) return Math.max(sp.rate, 120);
  return sp.rate;
}
