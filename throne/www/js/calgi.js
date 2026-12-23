// Çalgılar (1.79): ney, ut ve kanun. Tek nota (nota) ya da kendiliğinden gezinen ağır bir taksim. Müzik kanalından çalar.
import { SR, CALGI, perde } from "./tini.js";
import { miks } from "./miks.js";
import { dongu } from "./seslendir.js";

const N = new Map();
function tampon(c, f, s) { const M = miks(), an = c + Math.round(f * 10) + "|" + s; if (N.has(an)) return N.get(an); const d = CALGI[c](f, s), b = M.ac.createBuffer(1, d.length, SR); b.getChannelData(0).set(d); if (N.size > 60) N.delete(N.keys().next().value); N.set(an, b); return b; }
export function nota(c, f, s = 1, v = .3, when = 0, kanal = "muzik") {
  const M = miks(); if (!M || !CALGI[c] || M.ana.gain.value < .01 || M.ac.state !== "running") return null; const src = M.ac.createBufferSource(), g = M.ac.createGain(), t = M.ac.currentTime + when;
  src.buffer = tampon(c, f, Math.round(s * 10) / 10); g.gain.value = v; src.connect(g); g.connect(M[kanal]); src.start(t); return { sus: (q = .3) => { g.gain.setTargetAtTime(0, M.ac.currentTime, q / 3); try { src.stop(M.ac.currentTime + q + .1); } catch (e) { /* bitmiş */ } } };
}
// taksim: makamın perdelerinde ağır ağır gezinir, arada durur. Her cümle karar perdesine ya da güçlüsüne iner.
// Ney taksiminde ikinci bir neyzen dem tutar (Mevlevî usulü); cümle bitince o da susar.
export function taksim(c = "ney", makam = "ussak", v = .4) {
  let bitti = false, z = 0, i = 4, kalan = 5, son = null; const kok = c === "ney" ? 293.66 : 146.83, uz = c === "ney" ? 1 : .62, dem = c === "ney" ? dongu("dem", { v: 0, kanal: "muzik", ayri: .0009 }) : null;
  const adim = () => {
    if (bitti) return; if (document.hidden) { z = setTimeout(adim, 1500); return; }
    if (kalan <= 0) { kalan = 4 + Math.floor(Math.random() * 5); i = [4, 5, 7, 3][Math.floor(Math.random() * 4)]; if (dem) dem.kis(0); z = setTimeout(adim, 2600 + Math.random() * 4200); return; }
    if (dem) dem.kis(v * .9); kalan--; const bit = kalan === 0; if (bit) i = Math.random() < .65 ? 0 : 4; else i = Math.max(-1, Math.min(9, i + [-2, -1, -1, -1, 1, 1, 2][Math.floor(Math.random() * 7)]));
    const s = (bit ? 2.9 : [.55, .8, 1.2, 1.7][Math.floor(Math.random() * 4)]) * uz; son = nota(c, perde(kok, makam, i), s + (c === "ney" ? .15 : 1.2), v * (.75 + Math.random() * .3)); z = setTimeout(adim, s * 1000);
  };
  z = setTimeout(adim, 900); return { dur() { bitti = true; clearTimeout(z); if (son) son.sus(.8); if (dem) dem.dur(1.2); } };
}
