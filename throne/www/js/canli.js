// Canlı hareket (1.17): bütün sahnelerin ortak hareket dili.
// Yumuşak geçişler, düzensiz göz kırpma, bakışın sıçraması, hecelere uyan ağız ve kumaşın gövdeyi geriden izlemesi.
// Hepsi zamana bağlı saf hesaptır (durum tutmaz): aynı an her zaman aynı kareyi verir.
const mq = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
export const azHareket = () => !!(mq && mq.matches);
export const k01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
export const yumusak = v => { v = k01(v); return v * v * (3 - 2 * v); };
export const cik = v => 1 - Math.pow(1 - k01(v), 3);                                             // hızlı başlar, yavaş oturur
export const yay = v => { v = k01(v); const c = 1.4; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };   // hafifçe aşıp yerine oturur
export const has = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Göz açıklığı (1 açık, 0,1 kapalı): kişiye göre 2,6–5,8 sn'de bir, arada çift kırpma
export function goz(t, seed = 0) {
  const per = 2.6 + has(seed + 1) * 1.4, T = t + seed * 1.3 + 50, n = Math.floor(T / per), at = has(n + seed * 7) * (per - 0.6);
  const one = d => d > 0 && d < 0.17 ? Math.sin(d / 0.17 * Math.PI) : 0;
  const d = T - n * per - at, k = Math.max(one(d), has(n * 3 + seed) > 0.8 ? one(d - 0.26) : 0);
  return 1 - k * 0.9;
}
// Bakış (-1…1): bir noktada durur, sonra çabucak başka yere kayar; sürekli salınmaz
export function bakis(t, seed = 0, per = 1.9) {
  const T = t / per + seed * 0.37 + 40, n = Math.floor(T), f = T - n, h = i => { const v = has(i * 1.7 + seed); return v < 0.45 ? 0 : (v - 0.725) * 3.4; };
  const a = h(n - 1), b = h(n); return a + (b - a) * yumusak(f / 0.09);
}
// Ağız (0…1): heceler, kısa duraklar ve cümle sonu susuşu. Kişi gerçekten sesli konuşuyorsa ağız sesi izler (konus.js bağlar)
export const AGIZ = { f: null };
export function agiz(t, seed = 0) {
  const v = AGIZ.f ? AGIZ.f() : null; if (v != null) return v;
  const T = t * 6.4 + seed * 3, n = Math.floor(T), f = T - n, cumle = Math.sin(t * 0.83 + seed) < -0.82, h = has(n + seed * 11);
  if (cumle || h < 0.14) return 0;
  return Math.sin(f * Math.PI) * (0.35 + h * 0.65);
}
// Sarkan kumaşın açısı: yürüyüşü geriden izler, dururken esintiyle kıpırdar
export const kumas = (t, seed, ph, amp) => ph == null ? Math.sin(t * 1.1 + seed) * 0.05 + Math.sin(t * 2.7 + seed * 2) * 0.02 : (0.2 + Math.sin(ph - 0.9) * 0.24) * amp;
