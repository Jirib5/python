// katman.js (2.13.0): resmin kıpırdamayan kısmı bir kez boyanır, sonraki karelerde hazır resim basılır.
//  katman(yuva, ctx, w, h, anahtar, ciz): yuva çağıranın sakladığı boş nesne; anahtar ya da tuvalin boyu değişince yeniden boyanır.
export function katman(yuva, ctx, w, h, anahtar, ciz) {
  const cv = ctx.canvas, q = Math.max(1, Math.min(2, cv.width / w)), W = Math.max(1, Math.round(w * q)), H = Math.max(1, Math.round(h * q)), a = W + "x" + H + "|" + anahtar;
  if (yuva.a !== a) {
    const k = yuva.cv || (yuva.cv = document.createElement("canvas")); k.width = W; k.height = H; const c = k.getContext("2d");
    c.setTransform(q, 0, 0, q, 0, 0); ciz(c); yuva.a = a;
  }
  ctx.drawImage(yuva.cv, 0, 0, w, h);
}
// Parmak ya da fare son 1,2 saniyede ekrandaysa resimler tam hızda akar; kimse dokunmuyorsa saniyede 30 kare yeter (göz ayırt etmez, telefon ısınmaz).
let dokunus = -9e9; const isaret = () => { dokunus = performance.now(); };
if (typeof window !== "undefined") for (const e of ["pointerdown", "pointermove", "wheel", "keydown"]) window.addEventListener(e, isaret, { capture: true, passive: true });
export const sakin = now => now - dokunus > 1200;
