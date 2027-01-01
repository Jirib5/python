// Ekran yönü (2.72): oyun dik de yatay da oynanır; ana ekrandan açılınca telefon nasıl tutuluyorsa öyle açılır.
// Tam ekran düğmesi yönü yalnız yatay tutulan telefonda kilitler. Telefonu ilk kez dik tutana bir kez kısa bilgi verilir.
const kok = document.documentElement;
const dik = typeof matchMedia === "function" ? matchMedia("(orientation: portrait) and (max-width: 760px) and (pointer: coarse)") : null;

export const tamEkranVar = () => !!(kok.requestFullscreen && document.fullscreenEnabled);
export const tamEkranda = () => !!document.fullscreenElement;
// Sonuç: false = tam ekran açılamadı
export async function tamEkranAc() {
  const yatay = !(dik && dik.matches) && innerWidth > innerHeight;
  try { await kok.requestFullscreen({ navigationUI: "hide" }); } catch (e) { return false; }
  if (yatay) { try { await screen.orientation.lock("landscape"); } catch (e) { /* bu tarayıcıda kilit yok */ } }
  return true;
}
export function tamEkranKapat() { try { document.exitFullscreen().catch(() => {}); } catch (e) { /* zaten kapalı */ } }

// uygun(): oyun açık ve önünde pencere yok · soyle(): bilgiyi göster
export function yonBaslat(uygun, soyle) {
  const AD = "empeira.yon"; let gordu = false; try { gordu = localStorage.getItem(AD) === "1"; } catch (e) { /* özel gezinme */ }
  if (!dik || gordu) return;
  const n = setInterval(() => {
    if (!dik.matches || !uygun()) return;
    clearInterval(n); try { localStorage.setItem(AD, "1"); } catch (e) { /* özel gezinme */ } soyle();
  }, 1500);
}
