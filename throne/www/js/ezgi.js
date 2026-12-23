// Ezgiler (1.58): sahneye yakışan küçük makam ezgileri. ezgi(ad) → durdur(). Çalgılar calgi.js'te, vurmalılar tini.js'te hesaplanır; dosya yoktur.
// Notalar ses saatine göre biraz önden dizilir: telefon meşgul olsa da usul bozulmaz.
import { audioCore, settings } from "./audio.js";
import { cal } from "./seslendir.js";
import { nota } from "./calgi.js";
// perdeler: hicaz (re) ve uşşak (la); sayı = ses derecesi
const HZ = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25, 587.33, 622.25, 739.99], US = [220, 240, 261.63, 293.66, 329.63, 349.23, 392, 440, 480];
const PARCA = {
  // oyun havası: ut ve darbuka, elin işe uysun
  mutfak: { d: .2, s: HZ, dizi: [4, 3, 4, 5, 4, 3, 2, 3, 4, 4, 3, 2, 1, 2, 0, -1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 3, 2, 1, 0, 1, 0, -1, 7, 6, 5, 4, 5, 6, 5, 4, 3, 4, 3, 2, 1, 2, 1, 0], vur: "D.tTD.t.", ut: .34 },
  // huzur: ağır ney ve uzaktan kudüm
  huzur: { d: .62, s: US, dizi: [0, -1, 3, -1, 2, 1, -1, 0, -1, -1, 4, -1, 3, 2, -1, 1, 3, -1, 2, -1, 1, 0, -1, -1], vur: "D.......t.......", ney: .36 },
};
// boş vuruşlar (-1) önceki notayı uzatır: nefes kesilmez
const uzun = (P, i) => { let n = 1; while (n < 4 && P.dizi[(i + n) % P.dizi.length] < 0) n++; return n; };
export function ezgi(ad) {
  const P = PARCA[ad]; if (!P || !settings.sound) return () => {}; let i = 0, t = 0, bitti = false; const L = [];
  const diz = () => {
    const C = audioCore(); if (bitti || document.hidden || !C) return; const an = C.ac.currentTime; if (t < an) t = an + .12;
    while (t < an + .75) {
      const w = t - an, k = P.dizi[i % P.dizi.length], v = P.vur[i % P.vur.length]; let n = null;
      if (k >= 0) {
        const f = P.s[k]; if (P.ut) { n = nota("ut", f, .9, P.ut * (i % 4 ? .8 : 1), w); if (i % 16 === 0) L.push(nota("ut", f / 2, 1.3, P.ut * .7, w)); } else n = nota("ney", f * 2, P.d * uzun(P, i) + .25, P.ney, w);
      }
      if (n) L.push(n); while (L.length > 10) L.shift();
      const g = P.ut ? 1 : .55; if (v === "D") cal("dum", { v: .34 * g, when: w, kanal: "muzik", hiz: P.ut ? 1 : .8 }); else if (v === "T") cal("tek", { v: .34 * g, when: w, kanal: "muzik" }); else if (v === "t") cal("tek", { v: .18 * g, when: w, kanal: "muzik", hiz: 1.2 });
      i++; t += P.d;
    }
  };
  const z = setInterval(diz, 300); diz(); return () => { bitti = true; clearInterval(z); for (const n of L) if (n) n.sus(.4); };
}
