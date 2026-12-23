// Yükleme ekranı: oyun inerken çubuğu ilerletir; bağlantı koparsa ya da oyun açılamazsa "Yeniden dene" düğmesini koyar.
// Klasik betiktir: modüllerden önce çalışır, hiçbirini çağırmaz (bu yüzden _t kullanamaz). Ekranı kaldıran main.js'tir;
// bu dosya hiç inmese de oyun açılır. data-kb: açılışta inen js'nin kB'ı, data-en: İngilizce sözlüğün kB'ı (paket.mjs kendi sayısını yazar).
(() => {
  // Yazı tipleri burada istenir: Google'ın sunucusu ağır kalırsa oyunun açılışını bekletmesin.
  const f = document.createElement("link"); f.rel = "stylesheet";
  f.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Spectral:ital,wght@0,400;0,500;1,400&family=Amiri:wght@400;700&display=swap";
  document.head.appendChild(f);

  const kok = document.getElementById("yukle"); if (!kok) return;
  // Dil: i18n.js'deki kuralın aynısı (seçilen dil → kayıt varsa Türkçe → tarayıcının dili)
  let dil = ""; try { dil = JSON.parse(localStorage.getItem("throne_settings") || "{}").lang || (Object.keys(localStorage).some(k => k.startsWith("throne_save")) ? "tr" : ""); } catch (e) { /* özel gezinme */ }
  const en = dil ? dil === "en" : !(navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]).some(x => /^(tr|az)\b/i.test(x || ""));
  const SOZ = en
    ? { yuk: "Preparing the palace", yavas: "Your connection is slow. The palace is still loading.", kop: "The connection dropped.", ters: "The game could not open.", eski: "This browser is too old for the game. Update it, then try again.", dene: "Try again" }
    : { yuk: "Saray hazırlanıyor", yavas: "Bağlantın yavaş. Saray hâlâ yükleniyor.", kop: "Bağlantı koptu.", ters: "Oyun açılamadı.", eski: "Tarayıcın bu oyun için eski. Güncelleyip yeniden dene.", dene: "Yeniden dene" };
  const cubuk = kok.querySelector("i"), yazi = kok.querySelector("p"), TOPLAM = (+kok.dataset.kb + (en ? +kok.dataset.en : 0)) * 1000, bas = performance.now();
  let inen = 0, oran = 0, durdu = false;
  const yaz = s => { if (yazi.textContent !== s) yazi.textContent = s; };
  const dugme = () => { if (kok.querySelector("button")) return; const b = document.createElement("button"); b.type = "button"; b.textContent = SOZ.dene; b.onclick = () => location.reload(); kok.appendChild(b); };
  const bitti = () => !kok.isConnected || kok.classList.contains("yu-git");
  const dur = s => { if (bitti()) return; durdu = true; kok.classList.add("yu-dur"); yaz(s); dugme(); };
  yaz(SOZ.yuk);
  try { new PerformanceObserver(l => { for (const e of l.getEntries()) if (/\.js(\?|$)/.test(e.name)) inen += e.decodedBodySize || 0; }).observe({ type: "resource", buffered: true }); } catch (e) { /* eski tarayıcı: yalnız tahminle ilerler */ }
  const adim = () => {
    if (bitti() || durdu) return; const t = performance.now() - bas;
    oran = Math.max(oran, Math.min(.97, inen / TOPLAM || 0), .88 * (1 - Math.exp(-t / 7000)));   // inen dosyalar; tek parça pakette dosya bitene kadar süreye göre ilerler
    cubuk.style.transform = `scaleX(${oran.toFixed(3)})`;
    if (t > 14000) yaz(SOZ.yavas); if (t > 45000) dugme();
    setTimeout(adim, 200);
  };
  adim();
  // Oyunun kendisi inmezse (script) ya da açılırken hata verirse (window) ekranda kalınmaz
  window.addEventListener("error", e => {
    if (bitti()) return; const h = e.target;
    if (h && h.tagName === "SCRIPT") return dur(SOZ.kop);
    if (h && h !== window) return;   // resim, yazı tipi
    dur(e.error instanceof SyntaxError ? SOZ.eski : /import|fetch|load/i.test(e.message || "") ? SOZ.kop : SOZ.ters);
  }, true);
})();
