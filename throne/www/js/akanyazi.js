// Akan yazı (oyunun açılış hikâyesi): okuma hızında yukarı süzülür. Parmak basılıyken durur, kaydırınca ileri geri gider,
// bırakınca kaldığı yerden sürer. Kısa dokunuş bir paragraf ileri kaydırır. Son satır ortaya gelince durur, okunacak kadar bekler, biter.
// Eskiden 34 saniyelik sabit bir animasyondu: yatay telefonda yazı okunandan üç kat hızlı geçiyordu.
import { azHareket } from "./canli.js";
const HIZ = 18, BEKLE = 2800;   // saniyede harf; son satırdan sonra bekleme (ms)
export function akit(kap, yazi, bitti) {
  const az = azHareket(); let y = null, tut = null, ivme = 0, on = 0, son = 0, bas, sonu, hiz, W = 0, bitik = false;
  const olc = () => { const H = kap.clientHeight, l = yazi.lastElementChild, eski = y == null ? 0 : (bas - y) / (bas - sonu || 1);
    bas = H * (az ? .24 : .6); sonu = H * .46 - l.offsetTop - l.offsetHeight / 2; hiz = (bas - sonu) / (yazi.textContent.length / HIZ); W = kap.clientWidth; y = bas - eski * (bas - sonu); };
  const kare = t => {
    if (bitik || !yazi.isConnected) return; requestAnimationFrame(kare);
    if (y == null || kap.clientWidth !== W) olc();
    const dt = Math.min(.05, (t - (on || t)) / 1000); on = t;
    if (tut == null) { y += ivme * dt - (az ? 0 : hiz * dt); ivme *= Math.pow(.05, dt); if (Math.abs(ivme) < 4) ivme = 0; }
    y = Math.max(sonu, Math.min(bas, y)); yazi.style.transform = `translate3d(-50%,${y.toFixed(2)}px,0)`;
    if (y > sonu + .5 || tut != null) son = 0; else if (!son) { son = t; bitti.geldi && bitti.geldi(); } else if (!az && t - son > BEKLE) dur(), bitti();
  };
  const dur = () => { bitik = true; };
  kap.addEventListener("pointerdown", e => { tut = { y: e.clientY, t: performance.now(), t0: performance.now(), y0: e.clientY }; ivme = 0; try { kap.setPointerCapture(e.pointerId); } catch (_) {} });
  kap.addEventListener("pointermove", e => { if (!tut) return; const d = e.clientY - tut.y, n = performance.now(); y += d; ivme = d / Math.max(.008, (n - tut.t) / 1000); tut = { y: e.clientY, t: n, t0: tut.t0, y0: tut.y0, git: tut.git || Math.abs(e.clientY - tut.y0) > 8 }; });
  const birak = e => { if (tut && e.type === "pointerup" && !tut.git && performance.now() - tut.t0 < 280) { ivme = -kap.clientHeight * .75; tut = null; return; }   // sürtünmeyle ekranın dörtte biri kadar gider
    if (tut && performance.now() - tut.t > 90) ivme = 0; ivme = Math.max(-1600, Math.min(1600, ivme)); tut = null; };
  kap.addEventListener("pointerup", birak); kap.addEventListener("pointercancel", birak);
  kap.addEventListener("wheel", e => { y -= e.deltaY; }, { passive: true });
  requestAnimationFrame(kare); return dur;
}
