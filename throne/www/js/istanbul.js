// Ortak küçük parçalar: sayıdan rastgele değer, 0–1 sınırı, yürüyen askerin hazır kareleri.
// (Yıllar akarken görülen İstanbul artık sehirfilm.js'te.)
import { asker } from "./asker.js";

const TAU = Math.PI * 2;
export const rs = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const k01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

const AK = new Map();   // yürüyen askerin hazır kareleri
export function askerR(c, s, renk, o) {
  const d = Math.min(3, c.getTransform().d || 1), f = Math.floor(o.t * 9 / TAU * 8) & 7, k = [Math.round(s * 2), renk, o.cult, o.walk, o.silah, f, d].join(); let r = AK.get(k);
  if (!r) { if (AK.size > 260) AK.clear(); r = document.createElement("canvas"); r.width = Math.ceil(s * 1.7 * d); r.height = Math.ceil(s * 2 * d); const g = r.getContext("2d"); g.scale(d, d); g.translate(s * 0.85, s * 1.7); asker(g, 0, 0, s, renk, { ...o, t: f / 8 * TAU / 9 }); AK.set(k, r); }
  c.drawImage(r, -s * 0.85, -s * 1.7, r.width / d, r.height / d);
}
