// Ezgiler (1.58): sahneye yakışan küçük makam ezgileri; hepsi anında üretilir, dosya yoktur. ezgi(ad) → durdur()
import { tone, sound, settings } from "./audio.js";
// perdeler: hicaz (re) ve uşşak (la); sayı = ses derecesi
const HZ = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25, 587.33, 622.25, 739.99], US = [220, 240, 261.63, 293.66, 329.63, 349.23, 392, 440, 480];
const PARCA = {
  // oyun havası: ut ve darbuka, elin işe uysun
  mutfak: { d: 0.2, s: HZ, dizi: [4, 3, 4, 5, 4, 3, 2, 3, 4, 4, 3, 2, 1, 2, 0, -1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 3, 2, 1, 0, 1, 0, -1, 7, 6, 5, 4, 5, 6, 5, 4, 3, 4, 3, 2, 1, 2, 1, 0], vur: "D.tTD.t.", ut: 0.05 },
  // huzur: ağır ney ve uzaktan kudüm
  huzur: { d: 0.62, s: US, dizi: [0, -1, 3, -1, 2, 1, -1, 0, -1, -1, 4, -1, 3, 2, -1, 1, 3, -1, 2, -1, 1, 0, -1, -1], vur: "D.......t.......", ney: 0.05 },
};
export function ezgi(ad) {
  const P = PARCA[ad]; if (!P || !settings.sound) return () => {}; let i = 0, bitti = false;
  const cal = () => {
    if (bitti || document.hidden) return; const k = P.dizi[i % P.dizi.length], v = P.vur[i % P.vur.length];
    if (k >= 0) { const f = P.s[k]; if (P.ut) { tone(f, 0.34, "triangle", P.ut); tone(f * 2, 0.16, "sine", P.ut * 0.35); if (i % 16 === 0) tone(f / 2, 0.6, "triangle", P.ut * 0.8); } else { tone(f * 0.985, P.d * 2.1, "sine", P.ney, 0, 1.015); tone(f * 2, P.d * 1.5, "sine", P.ney * 0.22, 0.05); } }
    if (v === "D") tone(92, 0.2, "sine", P.ut ? 0.13 : 0.1, 0, 0.6); else if (v === "T") tone(300, 0.05, "triangle", 0.05, 0, 0.7); else if (v === "t") sound("tik");
    i++;
  };
  const t = setInterval(cal, P.d * 1000); cal(); return () => { bitti = true; clearInterval(t); };
}
